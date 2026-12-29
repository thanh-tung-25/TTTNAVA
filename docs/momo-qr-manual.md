# QR MoMo cá nhân — triển khai và vận hành thủ công

**Cập nhật:** 29/12/2026

Tài liệu này mô tả phương thức thanh toán **QR MoMo cá nhân thủ công (`momo_qr_manual`)** được bổ sung bên cạnh **MoMo Business API (`momo_api`)**. Hai luồng dùng chung bảng đơn/quyền học nhưng tách riêng service, bảng trạng thái và giao diện; việc bổ sung không xóa hoặc thay đổi `momo-provider.js`, `course-momo.js`, `momo-settings.js`, IPN hay cơ chế cấp quyền của MoMo Business.

> QR MoMo cá nhân **không có webhook/IPN**. Học sinh gửi xác nhận chỉ chuyển đơn sang “Chờ quản trị viên xác nhận”; quyền học chỉ được mở sau khi quản trị viên có quyền hợp lệ đối soát sao kê và xác nhận trên máy chủ.

## 1. Thành phần đã triển khai

| Thành phần | Vai trò |
| --- | --- |
| `backend/src/services/course-momo-qr.js` | Toàn bộ nghiệp vụ QR cá nhân: cấu hình QR, tạo/gửi/hủy đơn, hết hạn, đối soát, xác nhận/từ chối, cấp quyền và audit. |
| `backend/src/routes/courses.js` | Route học sinh/admin cho QR, upload ảnh QR, mở rộng `/payment-status`, `/admin/pending-count`, lịch sử đơn. |
| `backend/sql/migrations/060_momo_qr_manual.sql` | Migration MySQL: mở rộng `course_payment_qr`, tạo `course_momo_qr_payments` và `course_momo_qr_events`. |
| `backend/sql/postgres/060_momo_qr_manual.sql` | Migration PostgreSQL tương ứng (đã áp dụng trên production `ttnava_stage` ngày 29/12/2026). |
| `backend/src/services/course-order-history.js` | Join thêm dữ liệu QR (`qr_*`) vào lịch sử đơn học sinh/admin; không đổi cách hiển thị đơn MoMo API hoặc đơn miễn phí cũ. |
| `backend/src/services/deployment-check.js` | Yêu cầu 3 bảng/cột mới khi kiểm tra triển khai. |
| `frontend/assets/js/course-checkout.js` | Checkout chọn MoMo QR cá nhân, hiển thị QR/mã đơn/số tiền/hướng dẫn, gửi tên người chuyển, chờ xác nhận và polling trạng thái. |
| `frontend/assets/js/admin-course-payments.js` | Tab **QR MoMo** cho admin: danh sách đơn, đối soát, xác nhận/từ chối, lịch sử thao tác và form cấu hình QR cho super admin. |
| `frontend/pages/admin/courses/index.html` | Thêm tab/panel `QR MoMo`; giữ nguyên các tab cũ. |
| `frontend/assets/js/admin-course-notifications.js` | Badge chờ xử lý cộng thêm `qr_manual_pending`. |
| `frontend/assets/js/course-order-view.js` | Nhãn trạng thái đơn QR. |
| `backend/tests/course-momo-qr.test.js` | 11 kiểm thử tích hợp cho luồng QR và hồi quy MoMo Business. |

## 2. Migration và cấu trúc dữ liệu

Migration mang tính bổ sung:

- `course_payment_qr`: giữ nguyên ảnh QR/cột cũ; thêm `receiver_name`, `phone`, `enabled` (mặc định `0` — tắt), `instructions`. Cấu hình QR cá nhân dùng khóa `course_key='default'`.
- `course_momo_qr_payments`: một dòng cho mỗi đơn QR.
  - `order_id` khóa chính/FK `course_orders` (`ON DELETE CASCADE`).
  - `order_code` duy nhất (`MQR` + 10 ký tự hex).
  - `state`: `pending`, `submitted`, `approved`, `rejected`, `cancelled`, `expired`.
  - `payer_name`, `expires_at` (24 giờ), `submitted_at`.
  - `transaction_id` duy nhất (mã giao dịch thực tế admin nhập), `received_amount_vnd`.
  - `confirmed_by`, `confirmed_at`, `rejected_by`, `rejected_at`, `rejection_reason`, `late_confirmed`.
- `course_momo_qr_events`: lịch sử thao tác theo đơn (`created`, `submitted`, `submitted_updated`, `confirmed`, `rejected`, `cancelled`, `expired`).

### 2.1. MySQL (local / test)

```powershell
npm --prefix backend run db:migrate
```

Migration `060_momo_qr_manual.sql` đã được áp dụng thành công trên `kids_learning_test` và DB local `kids_learning` (60 migration đã ghi nhận trong `schema_migrations`). Lệnh dùng `CREATE TABLE IF NOT EXISTS` và `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, không tạo lại/xóa bảng cũ.

### 2.2. PostgreSQL / Supabase production

**Trạng thái:** migration `060_momo_qr_manual.sql` **đã được áp dụng thành công trên PostgreSQL production (`ttnava_stage`) ngày 29/12/2026**: đã ghi `schema_migrations`, có đủ 2 bảng `course_momo_qr_payments`/`course_momo_qr_events` và 4 cột mới của `course_payment_qr`; `deploymentCheck()` trả `ready: true`, `missing: []`. Không chạy file MySQL cho PostgreSQL.

> **Lý do lần deploy ngày 29/12/2026 bị lỗi:** bước build Vercel của `backend/scripts/build-vercel.mjs` gọi `deploymentCheck()` và dừng ngay nếu database thiếu bảng/cột. Khi đó production chưa có migration 060 nên deploy thất bại (production vẫn chạy bản cũ `2f19545`, chưa nhận bản `d886a1a`). Sau khi áp dụng migration 060, cần **redeploy** lại trên Vercel (Retry/Redeploy hoặc push commit mới) để bản mới lên production.

Quy trình triển khai an toàn (giữ làm hướng dẫn cho môi trường mới/khôi phục):

1. Sao lưu database theo quy trình hiện hành.
2. Chạy nội dung `backend/sql/postgres/060_momo_qr_manual.sql` vào đúng schema ứng dụng (`ttnava_stage`), tốt nhất trong một transaction với `search_path` đúng schema. Ví dụ với `psql`:

   ```sql
   BEGIN;
   SET LOCAL search_path TO ttnava_stage, pg_catalog;
   -- Dán toàn bộ nội dung backend/sql/postgres/060_momo_qr_manual.sql tại đây.
   -- Nếu quy trình phát hành có ghi schema_migrations:
   INSERT INTO schema_migrations(name)
   VALUES ('060_momo_qr_manual.sql')
   ON CONFLICT (name) DO NOTHING;
   COMMIT;
   ```

   Có thể chạy trực tiếp file bằng công cụ chạy SQL của dự án miễn là đảm bảo đúng `PGSCHEMA`. Không cần thêm biến môi trường mới cho QR cá nhân.

3. Kiểm tra schema sau khi chạy:

   ```sql
   SELECT table_name
   FROM information_schema.tables
   WHERE table_schema = 'ttnava_stage'
     AND table_name IN ('course_momo_qr_payments', 'course_momo_qr_events');

   SELECT column_name
   FROM information_schema.columns
   WHERE table_schema = 'ttnava_stage'
     AND table_name = 'course_payment_qr'
     AND column_name IN ('receiver_name', 'phone', 'enabled', 'instructions');
   ```

   Kỳ vọng thấy đủ 2 bảng và 4 cột. Sau khi deploy code mới, `deployment-check` sẽ yêu cầu các bảng/cột này.

4. Deploy backend/frontend. Migration chỉ thêm cấu trúc; không tự bật QR, không tự tạo đơn, không cấp quyền và không sửa dữ liệu thanh toán cũ.

Không cần rollback schema nếu muốn tắt tính năng: vào Admin bỏ chọn **Bật** và lưu, hoặc cập nhật `enabled=0` cho `course_key='default'`. Dữ liệu ảnh QR và đơn cũ vẫn được giữ.

## 3. Biến môi trường

QR MoMo cá nhân **không cần biến môi trường mới**; toàn bộ ảnh QR, tên người nhận, SĐT, hướng dẫn và bật/tắt lưu trong database và được quản trị từ Admin.

Các biến hiện có cần lưu ý:

| Biến | Dùng cho | Ghi chú |
| --- | --- | --- |
| `APP_ORIGIN` | MoMo Business API | Domain HTTPS chính thức để tạo `ipnUrl`/`redirectUrl`. Không bắt buộc cho QR cá nhân. |
| `PAYMENT_CONFIG_ENCRYPTION_KEY` | MoMo Business API | Mã hóa credentials MoMo Business. Nếu để trống sẽ dẫn xuất từ `JWT_SECRET`; nên đặt khóa riêng cố định và không đổi sau khi đã lưu credentials (nếu đổi phải nhập lại credentials). Không bắt buộc cho QR cá nhân. |
| `SUPABASE_URL` / khóa Storage | Kho tệp riêng tư | Khi bật Storage, ảnh QR cũng được lưu trữ/đối chiếu SHA-256 qua `file_assets` và trả bằng URL ký ngắn hạn sau khi kiểm tra đăng nhập. Nếu chưa bật Storage, ảnh đọc trực tiếp từ cột `course_payment_qr.image`. |

`backend/.env.example` đã bổ sung chú thích cho `PAYMENT_CONFIG_ENCRYPTION_KEY`, `APP_ORIGIN` và ghi rõ QR cá nhân không cần biến mới.

## 4. Cấu hình QR trong Admin

Chỉ **admin tổng (`super`)** được xem/ghi cấu hình QR (`requireSuperAdmin`). Admin Tiếng Trung không được sửa cấu hình QR.

1. Đăng nhập tài khoản admin tổng, mở `/pages/admin/courses/`.
2. Chọn tab **QR MoMo**.
3. Ở thẻ **Cấu hình QR MoMo cá nhân**, nhập:
   - **Ảnh QR**: PNG, JPEG hoặc WebP, tối đa **2 MB**. Hệ thống kiểm tra magic bytes và từ chối SVG/định dạng khác. Nên dùng ảnh QR MoMo cá nhân tải/chụp từ ứng dụng MoMo, rõ mã QR, không chứa thông tin nhạy cảm ngoài mục đích thanh toán.
   - **Tên người nhận** (bắt buộc): tên hiển thị trên ví MoMo nhận tiền.
   - **Số điện thoại MoMo** (tùy chọn): chỉ chữ số và các ký tự `+ ( ) . - khoảng trắng`.
   - **Hướng dẫn thanh toán** (tùy chọn, tối đa 1.000 ký tự).
   - **Bật thanh toán QR MoMo cá nhân**: phải tích mới sẵn sàng; mặc định sau migration là tắt.
4. Bấm lưu. Có thể cập nhật thông tin mà không cần chọn lại ảnh nếu ảnh cũ đã tồn tại.
5. Trạng thái “sẵn sàng” chỉ đạt khi đồng thời: có ảnh QR, `enabled=1`, `receiver_name` không rỗng. Khi sẵn sàng, `GET /api/v1/courses/payment-status` trả `momo_qr_manual.ready=true` kèm tên người nhận, SĐT, hướng dẫn và URL ảnh (yêu cầu đăng nhập).

Lưu ý bảo mật:

- Ảnh QR và thông tin cá nhân không hardcode trong frontend, không nằm trong Git; frontend chỉ đọc từ API đã kiểm tra đăng nhập.
- Ảnh QR được phục vụ với `Cache-Control: private, no-store`; không đặt ảnh trong thư mục public.
- Tắt QR (`enabled=0`) không xóa ảnh/đơn cũ và không chặn admin xử lý các đơn đã gửi xác nhận trước đó.

## 5. Luồng học sinh

1. **Chọn khóa:** trang `/pages/student/courses/` gọi `GET /api/v1/courses/payment-status`. Nếu `momo_qr_manual.ready=true`, khóa đủ điều kiện hiển thị lựa chọn thanh toán QR MoMo cá nhân bên cạnh MoMo Business (nếu MoMo Business cũng sẵn sàng).
2. **Tạo đơn:** `POST /api/v1/courses/orders/qr` với body đúng `{ course_id }` (strict schema, từ chối field lạ như `amount_vnd`). Máy chủ:
   - Khóa profile học sinh và khóa `courses`; yêu cầu khóa `active=1`, `price_vnd` trong khoảng 1.000–50.000.000đ.
   - Kiểm tra học sinh chưa có quyền học còn hiệu lực/vĩnh viễn (bỏ qua enrollment chỉ thuộc diện `course_registration_free` nếu chưa có `course_paid_access.origin='momo'`).
   - Tái sử dụng đơn QR `pending`/`submitted` đang mở của cùng học sinh + khóa nếu còn hạn; tự hết hạn đơn `pending` quá hạn rồi mới tạo đơn mới.
   - Chốt `amount_vnd` và `duration_days` từ database (không nhận từ trình duyệt), tạo `course_orders` (`pending`), `course_momo_qr_payments` (`pending`, `expires_at` = hiện tại + 24 giờ), mã `order_code` = `MQR` + 10 ký tự hex ngẫu nhiên duy nhất, ghi sự kiện `created`.
3. **Thanh toán:** giao diện hiển thị ảnh QR (nếu cần cung cấp nội dung hướng dẫn, nội dung gợi ý nên kèm `order_code` và tên đăng nhập), số tiền đúng, mã đơn, tên người nhận/SĐT/hướng dẫn. Học sinh mở ứng dụng MoMo cá nhân, quét QR/chuyển tiền, **nhập đúng số tiền và ghi mã đơn** trong nội dung chuyển tiền.
4. **Gửi xác nhận:** `POST /api/v1/courses/orders/qr/:id/submit` với body `{ order_code, payer_name }`:
   - Chỉ học sinh sở hữu đơn; mã đơn phải khớp (bỏ khoảng trắng, không phân biệt hoa/thường); `payer_name` 2–120 ký tự, không ký tự điều khiển.
   - Đơn phải đang `pending` hoặc `submitted`; nếu đơn `pending` đã quá hạn thì tự chuyển `expired`/order `cancelled` và trả lỗi `409 ORDER_EXPIRED`.
   - `pending` → `submitted`: lưu `payer_name`, `submitted_at`, ghi sự kiện `submitted`, cập nhật `course_orders.payer_name`. Nếu đang `submitted` và đổi tên người chuyển thì cập nhật tên + ghi `submitted_updated`.
   - **Không cấp quyền học** ở bước này.
5. **Chờ xác nhận:** giao diện polling `GET /api/v1/courses/orders/:id` mỗi 5 giây. Đơn QR trả về `payment_method='momo_qr_manual'` và các trường `order_code`, `state`/`qr_state`, `payer_name`, `expires_at`, `submitted_at`, `transaction_id`, `received_amount_vnd`, `late_confirmed`, `rejection_reason`... Khi admin xác nhận, trạng thái thành `approved` và học sinh vào học được; khi bị từ chối thấy lý do; hết hạn thấy `expired`.
6. **Hủy đơn:** `POST /api/v1/courses/orders/qr/:id/cancel` cho đơn `pending`/`submitted`; đơn pending quá hạn sẽ bị chuyển `expired` trước khi hủy. Đơn đã hủy không thể gửi xác nhận hay được duyệt.
7. **Lịch sử đơn:** `GET /api/v1/courses/orders` trả thêm các trường `qr_state`, `qr_expires_at`, `qr_payer_name`, `qr_transaction_id`, `qr_received_amount_vnd`, `qr_submitted_at`, `qr_confirmed_at`, `qr_rejected_at`, `qr_rejection_reason`, `qr_late_confirmed`. `course-order-view.js` hiển thị nhãn riêng cho đơn QR và không đổi nhãn đơn MoMo API.

Rate limit: tạo đơn QR tối đa 10/phút; gửi xác nhận tối đa 20/phút (theo IP/người dùng theo middleware hiện có).

## 6. Luồng admin đối soát

### 6.1. Quyền

- `GET/PUT /api/v1/courses/admin/payment-qr`: chỉ `requireSuperAdmin`.
- `GET /api/v1/courses/admin/qr-orders`, `GET /api/v1/courses/admin/pending-count`, `POST .../confirm`, `POST .../reject`: router yêu cầu `requireAdminScope('chinese')` (super hoặc chinese) và `requireAdmin`; service lọc theo `courseReviewCondition(admin)` nên admin Tiếng Trung chỉ thấy/duyệt được đơn khóa Tiếng Trung (`c.kind='chinese'`), admin tổng thấy tất cả. Admin ngoài phạm vi nhận `403` hoặc `404` khi thao tác đơn ngoài phạm vi.
- Badge menu admin lấy từ `/admin/pending-count`: `total` là đơn MoMo Business chờ, `qr_manual_pending` là số đơn QR `submitted` đang chờ xác nhận; frontend cộng hai số.

### 6.2. Thao tác trên tab QR MoMo

1. Mở tab **QR MoMo** (`/pages/admin/courses/`).
2. Bộ lọc:
   - **Đơn đang chờ xử lý** (`active`): `pending` + `submitted`.
   - **Chờ xác nhận thanh toán** (`submitted`): đơn học sinh đã gửi tên người chuyển, cần đối soát.
   - **Tất cả đơn QR** (`all`): gồm cả đã duyệt/từ chối/hủy/hết hạn.
3. Mỗi thẻ đơn hiển thị: mã đơn QR, học sinh (username/tên), khóa học, **số tiền phải nhận**, trạng thái, thời gian tạo đơn, hạn thanh toán, tên người chuyển khai báo, thời gian gửi xác nhận, mã giao dịch thực tế (nếu có), số tiền thực nhận (nếu có), lý do từ chối, các nút thao tác và lịch sử sự kiện.
4. **Đối soát ngoài hệ thống:** mở ứng dụng MoMo cá nhân/sao kê, tìm giao dịch khớp **đúng số tiền**, thời gian hợp lý, tên người chuyển và nội dung/mã đơn. Không tin ảnh chụp màn hình học sinh gửi (nếu có) làm bằng chứng duy nhất.
5. **Xác nhận:** nhập mã giao dịch thực tế trên MoMo (`transaction_id`, 4–100 ký tự cho phép chữ/số và `._:/-` cùng khoảng trắng, bắt đầu bằng chữ/số) và số tiền thực nhận, ghi chú tùy chọn; bấm xác nhận. Hệ thống mới ghi nhận nếu:
   - Đơn đang `submitted` (chưa từng duyệt/từ chối/hủy/hết hạn) và mã đơn khớp.
   - `received_amount_vnd` bằng **chính xác** `course_orders.amount_vnd` (không cho thiếu/thừa; không có chức năng sửa số tiền đơn).
   - `transaction_id` chưa được dùng cho bất kỳ đơn QR nào khác (kiểm tra trước + ràng buộc UNIQUE; vi phạm trả `409 QR_TRANSACTION_DUPLICATE`).
   - Cập nhật trạng thái QR → `approved`, lưu người xác nhận/thời gian/mã giao dịch/số tiền thực nhận, `late_confirmed=1` nếu xác nhận sau `expires_at`.
   - Cập nhật `course_orders` → `approved`, `payment_reference=order_code`, `reviewed_by`, `reviewed_at`, ghi chú đối soát.
   - Ghi sự kiện `confirmed` vào `course_momo_qr_events`.
   - Nếu tài khoản học sinh chưa bị xóa: cấp quyền trong cùng transaction bằng `continuedPaidPeriod(previous, gift, duration_days)`, upsert `course_enrollments` (`source='order'`), upsert `course_paid_access` (`origin='momo'`, `order_id`), ghi `course_access_audit` action `momo_qr_paid`. Nếu tài khoản đã xóa/khóa: vẫn giữ biên nhận đơn đã duyệt nhưng không cấp quyền mới (kiểm tra quyền hiện có vẫn áp dụng trạng thái tài khoản).
6. **Từ chối:** bắt buộc nhập lý do (1–500 ký tự); có thể nhập thêm mã giao dịch/số tiền thực nhận nếu đã đối soát. Đơn chuyển `rejected`, lưu `rejected_by`/`rejected_at`/`rejection_reason`, cập nhật `course_orders.status='rejected'` và ghi sự kiện `rejected`. Đơn đã từ chối không thể xác nhận hay từ chối lần nữa.

Rate limit: xác nhận và từ chối mỗi loại tối đa 30 request/phút.

### 6.3. Hết hạn và xác nhận muộn

- Đơn QR `pending` quá `expires_at` (24 giờ kể từ lúc tạo) được tự chuyển `state='expired'` và `course_orders.status='cancelled'`, ghi sự kiện `expired`. Việc quét hết hạn được gọi khi học sinh xem danh sách/chi tiết đơn (`GET /orders`, `GET /orders/:id`), khi admin mở danh sách QR và với đơn đang mở cùng khóa khi học sinh tạo/gửi/hủy đơn QR; mỗi lượt quét tối đa 200 đơn, không cần cron riêng.
- Đơn đã `submitted` trước hạn **không bị auto-expire**. Nếu admin xác nhận sau `expires_at`, đơn vẫn được duyệt nhưng gắn `late_confirmed=1` và ghi chú “xác nhận muộn sau hạn” trong sự kiện, ghi chú đơn và audit quyền học để tiện đối chiếu.
- Học sinh không thể gửi xác nhận cho đơn `pending` đã quá hạn; phải tạo đơn mới (mã đơn mới).

## 7. API tóm tắt

| Method & path | Quyền | Body/ghi chú |
| --- | --- | --- |
| `GET /api/v1/courses/payment-status` | Student | Trả `ready` (MoMo Business) và `momo_qr_manual: { ready, receiver_name, phone, instructions, image_url }`. |
| `GET /api/v1/courses/payment-qr/image` | Đã đăng nhập | Trả ảnh QR của cấu hình `default`; `404 QR_NOT_CONFIGURED` nếu chưa có; `Cache-Control: private, no-store`. |
| `POST /api/v1/courses/orders/qr` | Student, 10/phút | `{ course_id }`. Trả đơn QR công khai; `503 QR_PAYMENT_NOT_READY` nếu chưa cấu hình/bật; `409 ALREADY_ENROLLED`; `409 COURSE_PRICE_INVALID`. |
| `POST /api/v1/courses/orders/qr/:id/submit` | Student, 20/phút | `{ order_code, payer_name }`. `400 QR_ORDER_CODE_MISMATCH`; `409 ORDER_EXPIRED`; `409 ORDER_NOT_PENDING`. |
| `POST /api/v1/courses/orders/qr/:id/cancel` | Student | Hủy đơn `pending`/`submitted`; trả đơn đã hủy; `409 ORDER_EXPIRED`/`ORDER_NOT_PENDING`. |
| `GET /api/v1/courses/orders/:id` | Student | Nếu là đơn QR trả dữ liệu QR; nếu không tìm thấy QR sẽ thử luồng MoMo Business như cũ. |
| `GET /api/v1/courses/orders` | Student | Lịch sử đơn gồm cả đơn QR (`qr_*`). |
| `GET /api/v1/courses/admin/payment-qr` | Super admin | Trả cấu hình QR hiện tại (không trả bytes ảnh, chỉ metadata/URL ảnh). |
| `PUT /api/v1/courses/admin/payment-qr` | Super admin | `multipart/form-data`: `qr` (tệp ảnh, tùy chọn nếu đã có ảnh), `receiver_name`, `phone`, `instructions`, `enabled`. `415 QR_TYPE_INVALID`; `413 QR_UPLOAD_INVALID` nếu quá 2 MB; `400 QR_IMAGE_REQUIRED` nếu chưa từng có ảnh. |
| `GET /api/v1/courses/admin/qr-orders` | Admin (scope chinese/super) | Danh sách tối đa 300 đơn gần nhất trong phạm vi khóa được quản lý, kèm `events`. Tự quét hết hạn trước khi trả. |
| `POST /api/v1/courses/admin/qr-orders/:id/confirm` | Admin (scope chinese/super), 30/phút | `{ order_code, transaction_id, received_amount_vnd, note? }`. Lỗi: `400 QR_ORDER_CODE_MISMATCH`, `400 QR_AMOUNT_MISMATCH`, `409 QR_TRANSACTION_DUPLICATE`, `409 ORDER_ALREADY_CONFIRMED`, `409 ORDER_NOT_SUBMITTED`, `409 ORDER_NOT_PENDING`. |
| `POST /api/v1/courses/admin/qr-orders/:id/reject` | Admin (scope chinese/super), 30/phút | `{ reason, transaction_id?, received_amount_vnd? }`. `409` nếu đã duyệt/không còn chờ. |
| `GET /api/v1/courses/admin/pending-count` | Admin | `{ total, qr_manual_pending }`. |

## 8. Kiểm thử đã chạy

Chạy trên MySQL test `kids_learning_test` (đã migrate 060):

```powershell
npm --prefix backend test -- --run tests/course-momo-qr.test.js
```

Kết quả: **11/11 test pass**. Phạm vi kiểm thử trong `backend/tests/course-momo-qr.test.js`:

- Chỉ super admin được upload/cấu hình QR; admin Tiếng Trung và học sinh bị `403`; từ chối SVG (`415`); ảnh yêu cầu đăng nhập (`401`); `payment-status` chỉ trả cấu hình công khai, không lộ bí mật.
- Tạo đơn QR lấy giá từ DB, mã `MQR` + 10 hex duy nhất, tái sử dụng đơn đang mở cùng khóa, từ chối body có `amount_vnd` giả.
- Sai mã đơn khi gửi xác nhận/xác nhận bị chặn; sai số tiền thực nhận bị chặn (`QR_AMOUNT_MISMATCH`); chưa xác nhận thì chưa có quyền học/audit.
- Học sinh và admin ngoài phạm vi bị `403` khi xác nhận.
- Xác nhận đúng cấp quyền đúng một lần, ghi `course_paid_access.origin='momo'`, enrollment `source='order'`, thời hạn 30 ngày theo đơn, audit `momo_qr_paid`, sự kiện đầy đủ; xác nhận lần hai trả `409 ORDER_ALREADY_CONFIRMED` và không cộng thêm quyền/audit.
- Dùng một mã giao dịch cho đơn khác bị chặn `409 QR_TRANSACTION_DUPLICATE`, đơn thứ hai vẫn chờ và chưa có quyền.
- Hủy đơn: `pending`/`submitted` → `cancelled`, không thể gửi xác nhận/xác nhận nữa, không cấp quyền.
- Từ chối: bắt buộc lý do, đơn đóng, học sinh thấy lý do, không thể duyệt/từ chối lại.
- Hết hạn: đơn `pending` quá hạn tự `expired`/order `cancelled`, không gửi xác nhận được; đơn `submitted` quá hạn vẫn được xác nhận muộn và gắn `late_confirmed=true` + audit.
- MoMo Business không bị ảnh hưởng: không tạo bản ghi `course_momo_payments` cho đơn QR, IPN vẫn hoạt động, checkout MoMo Business vẫn trả `503 MOMO_NOT_READY` khi chưa cấu hình, danh sách/sự kiện QR và `pending-count` đúng.

Các bộ liên quan chạy cùng đợt:

```powershell
npm --prefix backend test -- --run tests/course-momo-qr.test.js tests/admin-scopes.test.js tests/learning-support.test.js tests/page-local-assets.test.js
```

Kết quả: **4 file, 26 test pass**. Một số bộ cũ `tests/course-payment.test.js` và `tests/chinese-enrollment-review.test.js` vẫn lỗi/stale từ trước thay đổi này (gọi route `payment-qr` cũ đã gỡ hoặc gửi payload cũ không còn khớp schema strict của MoMo Business); không phải hồi quy do QR cá nhân.

Đã kiểm tra thêm trên PostgreSQL production: `deploymentCheck()` trả `ready: true` (`missing: []`) và mô phỏng `build-vercel.mjs` với `VERCEL=1` chạy thành công sau migration 060. **Chưa chạy:** kiểm thử trình duyệt/E2E UI thật cho luồng QR học sinh + admin và giao dịch tiền thật. Cần thực hiện các bước thủ công dưới đây sau khi cấu hình.

## 9. Checklist triển khai và vận hành

### 9.1. Việc bắt buộc trước khi dùng thật

- [x] Chạy migration `060_momo_qr_manual.sql` trên PostgreSQL/Supabase production (`ttnava_stage`, ngày 29/12/2026; `deploymentCheck` đã xanh).
- [ ] Redeploy backend + frontend mới lên Vercel (lần deploy `d886a1a` đã fail vì chưa migration); kiểm tra `/api/v1/health` và `/assets/build-info.json` cùng release mới.
- [ ] Đăng nhập admin tổng vào tab **QR MoMo**, **tải ảnh QR MoMo cá nhân mới thay ảnh QR ngân hàng cũ đang có sẵn trong DB** (production hiện có 1 dòng `course_key='default'` với ảnh cũ ~165 KB), nhập tên người nhận, SĐT, hướng dẫn và tích **Bật**, lưu.
- [ ] Kiểm tra học sinh thấy đúng ảnh QR, số tiền, mã đơn, thông tin người nhận trên máy tính và điện thoại.
- [ ] Thực hiện một giao dịch thật nhỏ (hoặc môi trường staging) để kiểm tra quy trình gửi tên người chuyển → admin thấy đơn → nhập đúng mã giao dịch/số tiền → xác nhận → quyền học mở đúng một lần → lịch sử/audit đúng. Không dùng giao dịch giả để mở quyền trên production.
- [ ] Kiểm tra từ chối kèm lý do và hủy đơn ở giao diện thực tế.

### 9.2. Vận hành hằng ngày

- Theo dõi badge/tab **QR MoMo**, đặc biệt nhóm **Chờ xác nhận thanh toán**; đối chiếu ứng dụng MoMo/sao kê trước khi bấm xác nhận.
- Chỉ xác nhận khi **đúng số tiền**, **đúng người chuyển/nội dung**, **đúng mã đơn** và mã giao dịch chưa dùng cho đơn khác.
- Nếu không tìm thấy giao dịch hoặc số tiền sai: từ chối kèm lý do cụ thể để học sinh biết cần liên hệ/tạo đơn mới; không tự sửa số tiền đơn.
- Đơn `submitted` quá hạn 24 giờ vẫn có thể xác nhận muộn; hệ thống gắn cờ `late_confirmed` và ghi chú để rà soát.
- Không tự động hoàn tiền; xử lý hoàn/hủy ngoài hệ thống theo quy trình của bạn.

### 9.3. Rủi ro cần lưu ý

- QR MoMo cá nhân là mã tĩnh, không gắn số tiền/nội dung động; website không thể tự xác nhận giao dịch. Mọi xác nhận phụ thuộc admin đối soát thủ công.
- Ví MoMo cá nhân có thể có hạn mức giao dịch/doanh thu và điều khoản sử dụng riêng; cần kiểm tra trước khi dùng cho thu học phí quy mô lớn. Nếu cần xác nhận tự động, cấu hình MoMo Business API ở tab **Kết nối MoMo** (khi có tài khoản được duyệt) mà không cần xóa dữ liệu QR cá nhân.
- Không đưa ảnh QR/thông tin người nhận vào mã nguồn, bài đăng công khai hoặc thư mục public; luôn quản lý qua tab **QR MoMo** và tài khoản admin tổng.
