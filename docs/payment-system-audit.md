# Báo cáo kiểm toán hệ thống thanh toán TTTNAVA

- **Ngày lập báo cáo kiểm toán ban đầu:** 29/12/2026
- **Cập nhật triển khai:** 29/12/2026 — đã bổ sung **QR MoMo cá nhân thủ công (`momo_qr_manual`)** song song MoMo Business API theo Phương án C; chi tiết file/migration/test/việc còn lại ở **mục 9**.
- **Phạm vi:** toàn bộ mã nguồn backend/frontend, migration SQL, tài liệu và trạng thái dữ liệu thanh toán liên quan đến khóa học.
- **Nguyên tắc thực hiện:** phần kiểm toán ban đầu chỉ đọc mã nguồn và truy vấn chỉ đọc; sau đó đã triển khai bổ sung QR MoMo cá nhân theo yêu cầu (không xóa/làm hỏng MoMo Business API). Hướng dẫn triển khai/vận hành QR: [momo-qr-manual.md](momo-qr-manual.md).
- **Giới hạn kiểm tra:**
  - Không gọi API thật của MoMo (không có credentials và không phát sinh giao dịch tiền thật).
  - Tại thời điểm kiểm toán ban đầu, MySQL local chưa chạy; trong đợt triển khai QR MoMo cá nhân, MySQL local/test (`127.0.0.1:3306`) đã chạy migration 060 và test tự động.
  - Có truy vấn **chỉ đọc** tới PostgreSQL production (`ttnava_stage` trên Supabase) để kiểm tra sự tồn tại của bảng và đếm bản ghi; không đọc/không in thông tin bí mật. **Migration 060 đã áp dụng trên PostgreSQL production ngày 29/12/2026** (`deploymentCheck` `ready=true`); **chưa cấu hình ảnh QR MoMo/người nhận/bật** và chưa chạy E2E UI/giao dịch thật.

---

## 0. Kết luận nhanh (Executive Summary)

| Hạng mục | Kết luận |
| --- | --- |
| Luồng thanh toán hiện tại | **MoMo for Business API** (`captureWallet`) + **IPN** + **đối chiếu query** được giữ nguyên; **bổ sung QR MoMo cá nhân thủ công (`momo_qr_manual`)** tách riêng service/bảng/UI, không tự động xác nhận. Luồng QR ngân hàng/chuyển khoản cũ đã bị gỡ khỏi code/UI hiện tại (dữ liệu cũ giữ lại). |
| Mức độ hoàn thiện code | MoMo Business: backend/schema/frontend/cấu hình mã hóa/cấp quyền/chống trùng đã có. QR MoMo cá nhân: backend, schema, frontend học sinh/admin, chống gian lận/trùng, audit và test tự động đã có trên MySQL; chưa kiểm thử E2E UI/PostgreSQL thực tế. |
| Cấu hình thực tế | Trên production (trước khi chạy migration 060): `course_momo_settings` **0 bản ghi**, `course_momo_payments` **0 bản ghi**, `course_orders` chỉ có **27 đơn `approved` cũ**. Migration `060_momo_qr_manual.sql` đã chạy trên MySQL local/test và **đã áp dụng trên PostgreSQL production (`ttnava_stage`) ngày 29/12/2026** (bảng `course_momo_qr_payments`/`course_momo_qr_events` và 4 cột mới tồn tại, `deploymentCheck` `ready=true`). QR cá nhân vẫn `enabled=0`, `receiver_name` trống (chưa cấu hình); DB đang có sẵn 1 dòng `course_payment_qr` khóa `default` chứa ảnh QR ngân hàng cũ (~165 KB) cần được thay bằng ảnh QR MoMo mới trước khi bật. |
| Hệ quả vận hành | MoMo Business vẫn chưa sẵn sàng (`503 MOMO_NOT_READY`) cho tới khi có credentials. QR MoMo cá nhân sẽ sẵn sàng sau khi admin tổng tải ảnh QR MoMo, nhập tên người nhận và bật trong tab **QR MoMo**; trước đó `momo_qr_manual.ready=false`. Deploy `d886a1a` ngày 29/12/2026 đã thất bại ở bước build Vercel vì `deploymentCheck()` chạy trước khi migration 060 được áp dụng; cần redeploy lại. |
| Kiểm thử | Đã thêm `backend/tests/course-momo-qr.test.js` gồm **11 test pass** trên MySQL test (`kids_learning_test`) sau migration 060. Chạy cùng `admin-scopes`, `learning-support`, `page-local-assets`: **26 test pass**. Hai bộ cũ `course-payment.test.js`, `chinese-enrollment-review.test.js` vẫn stale/fail từ HEAD do gọi route/payload cũ, không do thay đổi QR mới. |
| Chuyển sang QR MoMo cá nhân | **Đã triển khai Phương án C (song song):** giữ nguyên MoMo Business API, thêm provider/luồng `momo_qr_manual` với mã đơn duy nhất, hạn 24 giờ, học sinh gửi xác nhận + admin đối soát thủ công, chống gian lận/trùng, audit đầy đủ. Việc còn lại là chạy migration PostgreSQL production, cấu hình QR trong Admin, kiểm thử thực tế và cân nhắc điều khoản/hạn mức ví MoMo cá nhân. |

---

## 1. Kiểm tra toàn bộ code MoMo hiện có

### 1.1. Các file lõi

| File | Vai trò |
| --- | --- |
| `backend/src/services/momo-provider.js` | Ký HMAC-SHA256, xác minh chữ ký, gọi API MoMo (`create`, `query`), kiểm tra `payUrl` hợp lệ. |
| `backend/src/services/course-momo.js` | `checkoutMomo`, `settle`, `receiveMomoIpn`, `checkMomoOrder`, `ownedMomoOrder`, `publicMomoOrder`. Chứa toàn bộ nghiệp vụ tạo đơn, xác nhận và cấp quyền. |
| `backend/src/services/momo-settings.js` | Mã hóa/giải mã AES-256-GCM credentials, `momoConfig`, `momoLive`, `momoStatus`, `saveMomoSettings`. |
| `backend/src/services/course-paid-period.js` | Tính thời hạn gói trả phí mới nối tiếp quyền miễn phí/trả phí còn lại. |
| `backend/src/services/course-order-history.js` | Đọc lịch sử đơn cho học sinh/admin, join `course_momo_payments`. |
| `backend/src/services/course-access-policy.js` | Điều kiện quyền học hiệu lực dùng chung cho mọi API nội dung. |
| `backend/src/services/course-service.js` | `createOrder = checkoutMomo`; `requireCourse`/`listCourses` xác định quyền truy cập khóa. |
| `backend/src/services/course-free-periods.js` | Cấu hình đợt miễn phí theo khóa (liên quan trực tiếp đến nối tiếp thời hạn trả phí). |
| `backend/src/services/course-free-grants.js` | Cấp/gia hạn/thu hồi quyền miễn phí riêng; kiểm tra để không ghi đè quyền trả phí. |
| `backend/src/services/course-free-registration.js` | Học sinh tự đăng ký khóa trong đợt miễn phí; không phụ thuộc MoMo. |
| `backend/src/services/deployment-check.js` | Yêu cầu các bảng `course_momo_settings`, `course_momo_payments`, `course_paid_access`, `course_payment_migrations`… tồn tại. |
| `backend/src/app.js` | Đăng ký route IPN công khai trước middleware same-origin. |
| `backend/src/routes/courses.js` | Toàn bộ route học sinh/admin cho khóa học, đơn hàng và cấu hình MoMo. |

### 1.2. Chi tiết logic quan trọng

#### `momo-provider.js`
- Hàm ký: `momoSignature` lấy các key của object, sắp xếp alphabet, nối `key=value` bằng `&`, ký HMAC-SHA256 bằng `secret_key`.
- `verifyMomoSignature`: kiểm tra định dạng 64 ký tự hex và dùng `timingSafeEqual`.
- `createMomoPayment`:
  - Tạo payload `captureWallet` với `orderId = order.id`, `requestId = order.request_id`, `amount = order.amount_vnd`, `ipnUrl = ${APP_ORIGIN}/api/v1/payments/momo/ipn`, `redirectUrl = ${APP_ORIGIN}/pages/student/courses/?payment=${order.id}`, `orderInfo = "Thanh toan khoa hoc <course_id>"`, `extraData = ""`.
  - Gửi `autoCapture: true`, `lang: "vi"` ngoài phần ký.
  - Kiểm tra phản hồi khớp `orderId`, `requestId`, `partnerCode`, `amount`.
  - Chỉ xác minh `signature` của phản hồi **nếu** MoMo trả về trường này (`if (result.signature && !verifyMomoSignature(...))`).
  - Yêu cầu `resultCode === 0`; kiểm tra `payUrl` đúng origin MoMo (`https://payment.momo.vn` hoặc `https://test-payment.momo.vn`) và path bắt đầu `/v2/gateway/`.
- `queryMomoPayment`:
  - Gọi API `query` với `partnerCode`, `orderId`, `requestId` mới.
  - Chỉ kiểm tra `partnerCode`, `orderId`, `requestId` của phản hồi; **không xác minh chữ ký phản hồi query**.
- Lỗi mạng/timeout 30 giây được đổi thành `502 MOMO_UNAVAILABLE`.

#### `course-momo.js`
- `checkoutMomo(student, body)`:
  - Validate `course_id`; yêu cầu `momoLive(config)` (bật + production + đủ partner/access/secret).
  - Trong transaction: khóa profile, khóa course, kiểm tra `active`, giá trong khoảng **1.000–50.000.000đ**, kiểm tra học sinh chưa có quyền học còn hiệu lực hoặc vĩnh viễn.
  - Nếu đã có đơn `pending` gắn MoMo cho cùng khóa thì dùng lại; nếu không tạo mới `course_orders` + `course_momo_payments` (`state='creating'`, `request_id` UUID).
  - Ngoài transaction: chiếm quyền tạo phiên bằng cách cập nhật `last_checked_at` (cửa sổ 35 giây) để tránh tạo trùng giữa nhiều process.
  - Gọi `createMomoPayment`; thành công lưu `state='ready'`, `pay_url`; lỗi lưu `state='unknown'` rồi ném lỗi.
- `settle(orderId, amount, transactionId)`:
  - Kiểm tra `amount` là số nguyên an toàn và `transactionId` là chuỗi số 1–30 ký tự, > 0.
  - Trong transaction: khóa profile → khóa order → khóa payment; kiểm tra số tiền khớp `course_orders.amount_vnd`; kiểm tra setting là `production`.
  - Khóa giao dịch logic: `partner_code + ':' + transactionId`, lưu vào `course_momo_payments.transaction_id` (UNIQUE).
  - Idempotent: nếu payment đã `paid` cùng giao dịch thì bỏ qua; nếu khác giao dịch thì `409 MOMO_TRANSACTION_CONFLICT`.
  - Cập nhật payment `paid`, order `approved`, ghi `payment_reference`, `review_note`, `reviewed_at`.
  - Nếu profile không tồn tại hoặc đã xóa: vẫn giữ biên nhận nhưng không cấp quyền.
  - Tính `continuedPaidPeriod` dựa trên enrollment cũ + `course_free_grants`, rồi upsert `course_enrollments` (`source='order'`) và `course_paid_access` (`origin='momo'`), ghi `course_access_audit` (`momo_paid`).
- `receiveMomoIpn(body)`:
  - Validate schema zod đầy đủ các trường IPN.
  - Tìm payment theo `orderId`; lấy đúng `settings_id` đã dùng khi tạo đơn để giải mã credentials.
  - Từ chối nếu không phải `production`, sai `partnerCode`, sai `requestId`, hoặc sai chữ ký HMAC trên bộ trường IPN.
  - Nếu `resultCode === 0` gọi `settle`; ngược lại chỉ lưu `result_code` (không cấp quyền).
- `checkMomoOrder(student, id)`:
  - Trả ngay nếu đã `paid`.
  - Chiếm quyền kiểm tra 30 giây/lần/đơn bằng `last_checked_at`.
  - Gọi `queryMomoPayment`; nếu `resultCode === 0` và không có hoàn tiền thành công thì `settle(id, result.amount, result.transId)`.
  - Nếu phát hiện `refundTrans` có `resultCode === 0` thì ném `409 MOMO_REFUNDED` để admin đối soát.
- `ownedMomoOrder`/`publicMomoOrder`: chỉ chủ đơn xem được; ẩn `settings_id`, `request_id`, `last_checked_at`, `student_id`.

#### `momo-settings.js`
- Khóa mã hóa lấy từ `PAYMENT_CONFIG_ENCRYPTION_KEY`, nếu không có thì dẫn xuất HKDF-SHA256 từ `JWT_SECRET` với domain `ttnava-payments-v1` / `momo-credentials`.
- Credentials (`access_key`, `secret_key`) được mã hóa AES-256-GCM (IV 12 byte, auth tag) và lưu trong `course_momo_settings.credentials`; không bao giờ trả về trình duyệt.
- `momoLive(config)` yêu cầu đồng thời: `enabled = 1`, `environment = production`, có `partner_code`, `access_key`, `secret_key`.
- `momoStatus()` trả `configured`, `enabled`, `environment`, `partner_code`, `ready`, `needs_keys`, `ipn_url`. Lưu ý `ready` chỉ kiểm tra `configured && readable && enabled && production`, **không kiểm tra lại giá trị 3 khóa rỗng** như `momoLive`.
- `saveMomoSettings`:
  - Validate `partner_code`, keys, environment; bắt buộc HTTPS (`APP_ORIGIN`) khi bật production.
  - Cho phép để trống 2 ô khóa để giữ nguyên khóa cũ nếu cùng `partner_code` và `environment`.
  - Trong transaction khóa profile admin, set toàn bộ settings cũ `active=0`, tạo bản ghi settings mới `active=1`. Nhờ vậy đơn cũ vẫn giữ `settings_id` cũ để xác thực IPN.

### 1.3. Các điểm cần lưu ý trong code MoMo

1. **Chữ ký phản hồi query chưa được kiểm tra** (`queryMomoPayment` chỉ đối chiếu `partnerCode/orderId/requestId`). Kết nối TLS tới domain cố định giảm rủi ro, nhưng nên xác minh chữ ký phản hồi nếu MoMo trả về.
2. **Chữ ký phản hồi create chỉ kiểm tra khi có trường `signature`**; nếu phản hồi thiếu signature vẫn được chấp nhận nếu các trường ID/amount khớp. Nên bắt buộc signature trong môi trường production.
3. **Cấu trúc trường dùng để verify signature create/query cần được đối chiếu với tài liệu MoMo thực tế** (đặc biệt bộ field của response create). Chưa có test với MoMo thật nên đây là rủi ro tích hợp cần xác minh ở sandbox/production.
4. **Chế độ Sandbox trong UI/schema không thể chạy thử end-to-end**: `checkoutMomo` yêu cầu `momoLive` (production), `momoStatus().ready` yêu cầu production, `receiveMomoIpn` và `settle` đều từ chối non-production. Sandbox chỉ lưu cấu hình, không tạo được phiên/không nhận IPN.
5. **Test tự động**: báo cáo ban đầu ghi nhận chưa có test cho MoMo Business và nhiều test cũ còn gọi route đã xóa (`backend/tests/course-payment.test.js`, `backend/tests/chinese-enrollment-review.test.js`, `e2e/courses.spec.js`, `e2e/chinese-enrollment-review.spec.js`). Sau triển khai QR MoMo cá nhân đã có `backend/tests/course-momo-qr.test.js` (11 test pass, gồm hồi quy MoMo Business cơ bản); hai bộ `course-payment.test.js` và `chinese-enrollment-review.test.js` vẫn stale/fail từ HEAD, chưa được sửa trong phạm vi này.
6. **Biến môi trường**: `backend/.env.example` chưa tài liệu hóa `PAYMENT_CONFIG_ENCRYPTION_KEY`; các file `.env`/`.env.vercel` hiện tại không khai báo biến này nên production đang dùng fallback `JWT_SECRET`. Nếu đổi `JWT_SECRET`, credentials MoMo đã lưu sẽ không giải mã được (`needs_keys = true`).
7. **`APP_ORIGIN` không có trong `.env.vercel`** (dù trên Vercel có thể có biến môi trường dashboard hoặc fallback `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL`). IPN URL và redirect URL được sinh từ `APP_ORIGIN`; nếu chạy ở preview/deploy khác domain thì callback có thể trỏ sai domain.
8. **Phạm vi admin**: router `/api/v1/courses` gắn `router.use("/admin", requireAdminScope("chinese"))`, nên admin scope `korean` (dù `adminPageScope` cho vào trang `/pages/admin/courses/` và `courseReviewCondition` có nhánh `korean`) sẽ bị **403** khi gọi API đơn hàng/quản trị khóa học. Đây là điểm lệch phân quyền cần rà soát khi mở rộng chương trình Hàn.
9. **Trạng thái trước/sau triển khai QR MoMo cá nhân**: audit ban đầu ghi nhận không còn API/UI duyệt thủ công/upload QR cũ. Từ 29/12/2026 đã bổ sung lại **API/UI QR MoMo cá nhân thủ công** (`momo_qr_manual`) với route riêng (`/payment-qr/image`, `/orders/qr...`, `/admin/payment-qr`, `/admin/qr-orders...`) và bảng riêng; route `review` cũ và `courses.payment_instructions` vẫn không được dùng. Chi tiết ở mục 9.

---

## 2. Danh sách API, routes, controllers, services, database tables và frontend liên quan thanh toán

### 2.1. API / Routes

> Không có file controller riêng cho thanh toán; handler nằm trực tiếp trong `backend/src/routes/courses.js` và `backend/src/app.js`, gọi service tương ứng.

| Method & Path | Quyền / Middleware | Chức năng |
| --- | --- | --- |
| `POST /api/v1/payments/momo/ipn` | Công khai, không cookie/same-origin; rate limit 120/phút; xác thực bằng HMAC trong payload | Nhận IPN từ MoMo, gọi `receiveMomoIpn`, trả `204`. Đăng ký trước `requireSameOrigin` trong `app.js`. |
| `GET /api/v1/courses/payment-status` | `authenticateToken` + `requireStudent` | Trả `{ ready: momoStatus().ready }` để frontend biết MoMo đã sẵn sàng. |
| `POST /api/v1/courses/orders` | Student; rate limit 10/phút | `createOrder` → `checkoutMomo`: tạo/tiếp tục đơn và trả `pay_url`. Body `{ course_id }`. |
| `GET /api/v1/courses/orders` | Student | Lịch sử đơn của chính học sinh (`course-order-history.js`). |
| `GET /api/v1/courses/orders/:id` | Student | Xem trạng thái đơn MoMo của chính mình (`ownedMomoOrder` + `publicMomoOrder`). |
| `POST /api/v1/courses/orders/:id/check` | Student; rate limit 10/phút | `checkMomoOrder`: đối chiếu với MoMo qua API query (tối đa 1 lần/30 giây/đơn), có thể settle và mở khóa. |
| `POST /api/v1/courses/orders/:id/cancel` | Student | Hủy đơn `pending` nếu có bản ghi `course_momo_payments`. (Nếu tiền vẫn về sau đó, `settle` vẫn có thể chuyển đơn sang `approved`.) |
| `GET /api/v1/courses/admin/orders` | Admin (qua router scope `chinese`/super) | Danh sách đơn theo phạm vi quản lý (`adminCourseOrders`). |
| `GET /api/v1/courses/admin/pending-count` | Admin | Đếm đơn `pending` có bản ghi MoMo. |
| `POST /api/v1/courses/admin/orders/:id/check` | Admin; rate limit 20/phút | Admin chủ động kiểm tra giao dịch với MoMo (`checkMomoOrder`). |
| `GET /api/v1/courses/admin/momo` | `requireSuperAdmin` | Trạng thái cấu hình MoMo (`momoStatus`). |
| `PUT /api/v1/courses/admin/momo` | `requireSuperAdmin` | Lưu cấu hình MoMo (`saveMomoSettings`): partner_code, access_key, secret_key, environment, enabled. |
| `GET /api/v1/courses/admin/catalog` | `requireSuperAdmin` | Danh mục khóa học kèm trường đợt miễn phí để admin cấu hình giá/thời hạn. |
| `PATCH /api/v1/courses/admin/catalog/:id` | `requireSuperAdmin` | Cập nhật `title`, `description`, `price_vnd`, `duration_days`, `active` (giá 0–100.000.000đ ở schema; checkout chỉ chấp nhận 1.000–50.000.000đ). |
| `GET /api/v1/courses` | Student | Danh sách khóa học kèm `unlocked`, `access_category`, hạn dùng, `free_*`, `order_status`. |
| `GET /api/v1/courses/:id/access` | Student | Kiểm tra quyền vào khóa qua `requireCourse`. |
| `POST /api/v1/courses/:id/register-free` | Student; rate limit 15/phút | Đăng ký khóa trong đợt miễn phí (không qua MoMo). |
| `GET /api/v1/courses/admin/enrollments`, `GET /api/v1/courses/admin/audit`, `POST /api/v1/courses/admin/access`, `GET/POST/PUT...` free-grants | Admin/SuperAdmin | Quản lý quyền học, lịch sử, cấp/thu hồi quyền miễn phí (liên quan trực tiếp đến hiển thị/settlement quyền học). |
| `PATCH /api/v1/courses/admin/catalog/:id/free-period` | SuperAdmin | Cấu hình đợt miễn phí. |

### 2.2. Services

| Service | Nội dung liên quan thanh toán |
| --- | --- |
| `momo-provider.js` | Ký/xác minh HMAC, gọi API tạo thanh toán và query MoMo. |
| `course-momo.js` | Toàn bộ state machine đơn MoMo, IPN, query, settlement, cấp quyền. |
| `momo-settings.js` | Mã hóa credentials, đọc/ghi cấu hình, xác định `momoLive`/`ready`. |
| `course-paid-period.js` | Tính thời hạn gói mới nối tiếp quyền hiện có. |
| `course-service.js` | `createOrder`, `listCourses`, `requireCourse`, `updateCourse`, `courseReviewCondition`. |
| `course-order-history.js` | Truy vấn lịch sử đơn học sinh/admin, gộp dữ liệu MoMo và trạng thái miễn phí cũ. |
| `course-access-policy.js` | Predicate quyền học hiệu lực dùng cho nội dung, danh sách, thống kê. |
| `course-free-periods.js`, `course-free-grants.js`, `course-free-registration.js` | Chính sách miễn phí song song, ảnh hưởng trực tiếp đến việc tính thời hạn nối tiếp và quyền học. |
| `deployment-check.js` | Kiểm tra bảng thanh toán bắt buộc khi deploy. |
| `admin-account-deletion.js` / các service khác | Không trực tiếp xử lý thanh toán; settle có xử lý trường hợp profile bị xóa/khóa. |

### 2.3. Database tables

#### Bảng cốt lõi của thanh toán MoMo (migration `040_course_momo.sql`, có bản PostgreSQL tương ứng `postgres/040_course_momo.sql`)

| Bảng | Cột chính | Vai trò |
| --- | --- | --- |
| `course_momo_settings` | `id`, `active`, `enabled`, `environment` (`production`/`sandbox`), `partner_code`, `credentials` (AES-GCM), `created_by`, `created_at` | Cấu hình MoMo theo phiên bản; chỉ 1 bản ghi `active=1`. Bản ghi cũ được giữ để xác thực đơn cũ. |
| `course_momo_payments` | `order_id` (PK/FK `course_orders`), `settings_id`, `request_id` (UNIQUE), `state` (`creating`/`ready`/`unknown`/`paid`), `pay_url`, `transaction_id` (UNIQUE), `result_code`, `last_checked_at`, `created_at`, `paid_at` | Trạng thái phiên MoMo và chống trùng theo từng đơn. |
| `course_paid_access` | `student_id`, `course_id` (PK), `origin` (`existing`/`momo`), `order_id`, `created_at` | Đánh dấu nguồn quyền trả phí; dùng để phân biệt với quyền miễn phí/chuyển tiếp. |
| `course_payment_migrations` | `name` (PK), `applied_at` | Mốc migration logic một lần (đánh dấu `existing-paid-20261118`). |
| `course_free_periods` | `id`, `course_id`, `starts_at`, `ends_at`, `cancelled_at`, `created_by`, `created_at` | Đợt đăng ký miễn phí của khóa (tạo trong cùng migration 040). |

#### Bảng nền có sẵn (migration `014_courses.sql`) và liên quan luồng thanh toán

| Bảng | Cột liên quan | Vai trò |
| --- | --- | --- |
| `courses` | `price_vnd`, `duration_days`, `active`, `payment_instructions` (legacy) | Cấu hình học phí/thời hạn; `payment_instructions` không còn dùng trong luồng hiện tại (bị strip khỏi API học sinh). |
| `course_orders` | `id`, `student_id`, `course_id`, `amount_vnd`, `duration_days`, `payer_name`, `payment_reference`, `note`, `status` (`pending`/`approved`/`rejected`/`cancelled`), `review_note`, `reviewed_by`, `created_at`, `reviewed_at` | Bảng đơn gốc dùng chung; MoMo dùng `id` làm `orderId` và `payment_reference` lưu `transId`. |
| `course_enrollments` | `student_id`, `course_id` (PK), `source` (`legacy`/`order`/`admin`), `starts_at`, `expires_at`, `revoked_at` | Quyền học thực tế; settle upsert với `source='order'`. |
| `course_access_audit` | `id`, `student_id`, `course_id`, `actor_id`, `action`, `note`, `created_at` | Nhật ký cấp/thu hồi; settle ghi action `momo_paid`. |

#### Bảng miễn phí bổ sung (liên quan tính nối tiếp thời hạn/quyền học)

- `course_free_grants` (041): quyền tặng riêng của admin.
- `course_registration_free` (042): metadata chính sách miễn phí 1 năm cho nhóm chuyển tiếp.
- `course_free_registrations` (044): biên nhận ĐK miễn phí theo học sinh/đợt.

#### Bảng/cột legacy và việc tái sử dụng cho QR MoMo cá nhân

- `course_payment_qr` (015) và cột `crop_json` (019): trước đây là ảnh QR ngân hàng cũ + tọa độ cắt. Từ migration `060_momo_qr_manual.sql`, bảng được **mở rộng thêm** `receiver_name`, `phone`, `enabled`, `instructions` và dùng lại cho cấu hình QR MoMo cá nhân với khóa `course_key='default'`. Cột `crop_json` cũ vẫn giữ nhưng giao diện QR MoMo cá nhân không dùng tọa độ cắt.
- `courses.payment_instructions` vẫn còn cột/giá trị cũ trong DB, không được luồng QR MoMo cá nhân sử dụng (hướng dẫn nằm ở `course_payment_qr.instructions`).

#### Trạng thái thực tế trên production (truy vấn chỉ đọc ngày 29/12/2026)

- Tất cả các bảng thanh toán đều tồn tại: `course_orders`, `course_momo_settings`, `course_momo_payments`, `course_paid_access`, `course_payment_qr`, `course_free_grants`, `course_registration_free`, `course_free_periods`, `course_free_registrations`, `course_payment_migrations`.
- `course_momo_settings`: **0 bản ghi**.
- `course_momo_payments`: **0 bản ghi** (chưa từng tạo đơn MoMo).
- `course_orders`: **27 bản ghi, tất cả `approved`** (đơn cũ từ luồng chuyển khoản/duyệt tay trước đây), không có đơn `pending`.
- Ghi chú: trong `schema_migrations`, nhóm `04x` chỉ thấy tên `045`–`049`; các bảng của `040`–`044` vẫn tồn tại (được áp dụng qua script deploy riêng hoặc cơ chế khác, không ghi vào `schema_migrations`).

### 2.4. Frontend

| File | Vai trò |
| --- | --- |
| `frontend/pages/student/courses/index.html` | Trang chọn khóa học; nạp `course-payments.css`, `course-checkout.js`. |
| `frontend/assets/js/course-checkout.js` | MoMo Business: tải catalog/lịch sử/payment-status; dialog thanh toán MoMo, `POST /orders`, chuyển hướng `pay_url`, poll `?payment=<orderId>`, nút “Tiếp tục MoMo”/“Tạo lại phiên”/“Kiểm tra kết quả”/“Hủy đơn”. Bổ sung QR MoMo cá nhân: chọn QR từ `/payment-status`, tạo đơn `POST /orders/qr`, hiển thị QR/số tiền/mã đơn/người nhận/hướng dẫn, form tên người chuyển `submit`, màn chờ xác nhận + polling 5 giây, hủy đơn QR, xử lý approved/rejected/cancelled/expired và lịch sử đơn QR. |
| `frontend/assets/js/course-order-view.js` | Map trạng thái đơn sang nhãn tiếng Việt, phân biệt `admin_free`, quyền trả phí và trạng thái đơn QR (`qr_state`). |
| `frontend/assets/css/course-payments.css` | Style cho khu vực checkout MoMo, form cấu hình/trạng thái kết nối, IPN, nút thao tác; bổ sung layout đối soát QR và form cấu hình QR. |
| `frontend/pages/admin/courses/index.html` | Trang admin 5 tab: Quyền học, Khóa học, Giao dịch, **QR MoMo** (danh sách đơn + cấu hình QR cho super admin), Kết nối MoMo. |
| `frontend/assets/js/admin-course-payments.js` | Tải đơn/quyền học/audit và đơn QR/cấu hình QR; hiển thị danh sách giao dịch; kiểm tra với MoMo; cấu hình giá/thời hạn/đợt miễn phí; cấu hình Partner/Access/Secret Key/environment/enabled + IPN URL. Bổ sung tab QR MoMo: lọc đơn active/submitted/all, hiển thị đủ thông tin đối soát, nhập mã giao dịch thực tế/số tiền thực nhận/ghi chú, nút xác nhận/từ chối, lý do từ chối, lịch sử sự kiện; form cấu hình QR upload `FormData` (chỉ super admin). |
| `frontend/assets/js/admin-course-tabs.js` | Điều khiển chuyển tab admin. |
| `frontend/assets/js/admin-free-grants.js` | Hộp thoại cấp quyền miễn phí riêng (không phải MoMo nhưng thuộc quản lý quyền học). |
| `frontend/assets/css/courses.css` | Còn tồn tại CSS cũ `.payment-qr-*` / `.checkout-layout`… không còn được JS hiện tại dùng (dead CSS). |

---

## 3. Luồng thanh toán hiện tại đang hoạt động như thế nào

### 3.1. Luồng thành công (happy path)

1. **Admin cấu hình MoMo**
   - Vào `/pages/admin/courses/` → tab **Kết nối MoMo** (chỉ `super` admin).
   - Gửi `PUT /api/v1/courses/admin/momo` với `partner_code`, `access_key`, `secret_key`, `environment=production`, `enabled=true`.
   - Server mã hóa keys và lưu `course_momo_settings` mới (`active=1`), vô hiệu hóa bản ghi cũ; `APP_ORIGIN` phải là HTTPS.
   - Khi đó `GET /api/v1/courses/payment-status` trả `ready: true`.

2. **Học sinh chọn khóa và tạo phiên**
   - Trang `/pages/student/courses/` gọi `GET /api/v1/courses`, `GET /api/v1/courses/orders`, `GET /api/v1/courses/payment-status`.
   - Nếu khóa chưa mở và `momoReady` + giá hợp lệ, nút **Tiếp tục thanh toán MoMo** gọi `POST /api/v1/courses/orders` với `{ course_id }`.
   - Server tạo `course_orders` (`pending`) + `course_momo_payments` (`creating`), gọi API MoMo `create` với `requestType=captureWallet`, nhận `payUrl`, lưu `state='ready'`, `pay_url`, trả về đơn cho client.
   - Client `location.assign(data.pay_url)` chuyển sang trang thanh toán MoMo (app MoMo hoặc quét QR do MoMo cung cấp).

3. **Học sinh thanh toán trên MoMo**
   - MoMo xử lý thanh toán; sau đó gửi IPN đến `POST /api/v1/payments/momo/ipn` và chuyển trình duyệt về `https://<APP_ORIGIN>/pages/student/courses/?payment=<orderId>`.

4. **Xác nhận và mở khóa**
   - **Kênh chính (IPN):** MoMo gọi IPN → server xác thực HMAC + partner/request/order/số tiền → nếu `resultCode=0` gọi `settle` → cập nhật payment `paid`, order `approved`, cấp `course_enrollments` (`source='order'`), ghi `course_paid_access` (`origin='momo'`), ghi audit `momo_paid` — tất cả trong một transaction.
   - **Kênh dự phòng (polling/query):** Trang quay về chỉ dùng `?payment=<orderId>` để bắt đầu `watchPayment` (poll tối đa 10 phút). Client gọi `GET /orders/:id` mỗi 5 giây và `POST /orders/:id/check` tối đa mỗi 30 giây (server cũng giới hạn 30 giây/đơn). Nếu IPN chưa tới, `checkMomoOrder` gọi API query MoMo và tự `settle` khi `resultCode=0`.
   - **Trang quay về không tự mở khóa bằng query string**; chỉ trạng thái server đã settle mới mở khóa.

5. **Sau khi mở khóa**
   - Frontend nhận `status === 'approved'`, gọi refresh; khóa xuất hiện trong “Quyền học & lịch sử đăng ký” và có nút **Vào học**.
   - Các API nội dung kiểm tra quyền qua `requireCourse` dùng `course-access-policy.js`; quyền MoMo (origin `momo`) được ưu tiên hơn chính sách miễn phí chuyển tiếp.

### 3.2. Các nhánh trạng thái khác

- **Đơn đang chờ:** học sinh có thể mở lại trang thanh toán từ lịch sử (“Tiếp tục MoMo” nếu đã có `pay_url`; “Tạo lại phiên” nếu chưa có; “Kiểm tra kết quả”; “Hủy đơn”).
- **Hủy đơn:** `course_orders.status='cancelled'`; nếu sau đó MoMo vẫn xác nhận thanh toán thành công, `settle` vẫn ghi nhận `approved` và cấp quyền (tránh mất tiền của người học).
- **Thanh toán thất bại/không đủ tiền:** IPN/query trả `resultCode != 0` → chỉ lưu `result_code`, không cấp quyền.
- **Hoàn tiền:** query phát hiện `refundTrans` có `resultCode=0` → `409 MOMO_REFUNDED`, yêu cầu admin đối soát; không tự thu hồi quyền.
- **Gói mua tiếp:** `continuedPaidPeriod` tính từ mốc muộn nhất giữa thời điểm xác nhận, ngày hết hạn quyền trả phí hiện có và ngày hết hạn quyền miễn phí hiện có; gói vĩnh viễn vẫn vĩnh viễn.
- **Tài khoản bị xóa/khóa:** vẫn lưu biên nhận thanh toán nhưng không cấp/khôi phục quyền học.

---

## 4. Cơ chế xác nhận giao dịch, webhook/IPN và cấp quyền khóa học

### 4.1. IPN

- Endpoint: `POST /api/v1/payments/momo/ipn`, đăng ký trong `app.js` **trước** `requireSameOrigin` và không yêu cầu cookie/JWT.
- Rate limit: 120 request/phút/IP (`keyPrefix: 'momo-ipn'`).
- Xác thực:
  - Tìm payment theo `orderId` trong `course_momo_payments`.
  - Giải mã cấu hình theo đúng `settings_id` của đơn (không dùng cấu hình active hiện tại) → hỗ trợ đổi tài khoản MoMo mà không phá đơn cũ.
  - Bắt buộc setting `environment === 'production'`, `partnerCode` khớp, `requestId` khớp, chữ ký HMAC-SHA256 hợp lệ trên bộ trường IPN + `accessKey`.
  - Validate đầy đủ schema zod (orderId UUID, amount nguyên dương, transId số/chuỗi số, signature 64 hex…).
- Kết quả:
  - `resultCode === 0`: `settle(orderId, amount, transId)`.
  - Ngược lại: cập nhật `result_code` (chỉ khi chưa `paid`).
- Trả `204 No Content` khi thành công. Lỗi xác thực/validate trả lỗi HTTP để MoMo có thể retry theo cơ chế của họ.
- Chống replay/trùng: cùng đơn + cùng `transactionId` là idempotent; khác `transactionId` bị chặn `409`; `transaction_id` có UNIQUE constraint; `request_id` có UNIQUE constraint.

### 4.2. Đối chiếu chủ động (query)

- Học sinh hoặc admin gọi `POST .../orders/:id/check`; server chiếm `last_checked_at` (30 giây/đơn) rồi gọi API `query` của MoMo.
- Nếu `resultCode === 0` → kiểm tra hoàn tiền → `settle` với `result.amount`, `result.transId`.
- Nếu khác 0 → lưu `result_code`.
- Đây là kênh bù khi IPN thất lạc hoặc người dùng quay lại trang; không có cron/job nền tự động quét toàn bộ đơn pending.

### 4.3. Cấp quyền khóa học (settlement)

`settle` thực hiện tuần tự trong **một transaction DB** với khóa dòng (`FOR UPDATE`):
1. Khóa `profiles` của học sinh.
2. Khóa `course_orders` và `course_momo_payments`.
3. Đối chiếu số tiền, môi trường production, trạng thái paid/idempotency.
4. Cập nhật `course_momo_payments` (`state='paid'`, `transaction_id=partner_code:transId`, `result_code=0`, `paid_at`).
5. Cập nhật `course_orders` (`status='approved'`, `payment_reference=transId`, `review_note`, `reviewed_at`).
6. Nếu profile còn hợp lệ:
   - Tính thời hạn bằng `continuedPaidPeriod` từ `course_enrollments` hiện tại + `course_free_grants`.
   - Upsert `course_enrollments` với `source='order'`, `starts_at`, `expires_at`, `revoked_at=NULL`.
   - Upsert `course_paid_access` với `origin='momo'`, `order_id`.
   - Ghi `course_access_audit` action `momo_paid`.

Cơ chế phân quyền đọc:
- `course-access-policy.js` định nghĩa `effectiveEnrollment = activeEnrollment AND (không thuộc diện registration_free hoặc paid origin là momo)`, nên quyền MoMo mới luôn thắng chính sách miễn phí chuyển tiếp.
- `courseAccessCondition` kết hợp khóa `active=1`, enrollment còn hiệu lực, hoặc quyền tặng miễn phí riêng còn hiệu lực.
- Các API nội dung (tiểu học, Trung, Hàn, worksheet, exam…) dùng `requireCourse`/guard tương ứng để chặn truy cập khi hết hạn/thu hồi.

### 4.4. Điểm cần lưu ý về xác nhận/cấp quyền

- Trang redirect chỉ là tín hiệu để poll; không có tham số URL nào trực tiếp cấp quyền.
- Không có cơ chế hoàn tiền tự động; hoàn tiền phải admin xử lý ngoài hệ thống.
- Không có thông báo email/push khi thanh toán thành công.
- Không có job nền tự động kiểm tra các đơn pending bị bỏ quên (chỉ kiểm tra khi người dùng/admin bấm hoặc khi trang học sinh poll trong 10 phút).
- `settle` không kiểm tra `course_orders.status` trước khi duyệt (cố ý để không mất tiền nếu đơn đã bị hủy nhưng MoMo vẫn thu tiền).
- Chưa xác minh chữ ký phản hồi query như đã nêu ở mục 1.3.

---

## 5. Các phần đã hoàn thành, chưa hoàn thành và chưa được cấu hình

### 5.1. Đã hoàn thành (về code/schema/UI)

- Tích hợp MoMo API `captureWallet`: tạo payment, lưu `pay_url`, kiểm tra URL hợp lệ, redirect người dùng.
- Cấu hình MoMo trong admin: nhập Partner Code/Access Key/Secret Key, chuyển production/sandbox, bật/tắt, mã hóa credentials AES-256-GCM, lịch sử phiên bản cấu hình theo từng đơn.
- IPN công khai có xác thực HMAC, chống giả mạo, chống trùng, xử lý idempotent.
- Đối chiếu chủ động qua API query, rate limit theo đơn.
- Transaction settlement đầy đủ: cập nhật payment/order, cấp `course_enrollments`, `course_paid_access`, ghi audit.
- Tính thời hạn nối tiếp quyền miễn phí/trả phí; xử lý quyền vĩnh viễn; ưu tiên quyền MoMo so với chính sách miễn phí chuyển tiếp.
- Giao diện học sinh: checkout, hiển thị trạng thái chờ/đã thanh toán, lịch sử, tiếp tục thanh toán, tạo lại phiên, kiểm tra kết quả, hủy đơn, cảnh báo hết hạn/gói nối tiếp.
- Giao diện admin: danh sách giao dịch, đếm đơn chờ, nút kiểm tra với MoMo, cấu hình giá/thời hạn, cấu hình MoMo, sao chép IPN URL.
- Các bảng DB và migration 040 (MySQL + PostgreSQL), deployment-check nhận diện bảng thanh toán.
- Luồng đăng ký miễn phí, cấp quyền miễn phí riêng, thu hồi, audit hoạt động song song và không ghi đè quyền trả phí.
- Đã gỡ code/API/UI QR ngân hàng/chuyển khoản và duyệt tay cũ khỏi luồng hiện tại; dữ liệu cũ được giữ để xem lịch sử.
- **Đã bổ sung QR MoMo cá nhân thủ công (`momo_qr_manual`)** song song MoMo Business: migration 060 (MySQL + PostgreSQL), service/route/UI học sinh + admin, cấu hình QR trong Admin (super admin), xác nhận/từ chối thủ công có transaction/khóa dòng, chống trùng giao dịch/cấp quyền hai lần, xử lý hết hạn/xác nhận muộn, audit/lịch sử thao tác, 11 test pass trên MySQL test. Chi tiết mục 9.

### 5.2. Chưa hoàn thành / còn thiếu / rủi ro

- **Test MoMo Business vẫn còn thiếu** (unit/integration mock `fetch`/HMAC/IPN/query/settle, E2E UI). Đã có test QR MoMo cá nhân (11 test, gồm một test hồi quy MoMo Business cơ bản). Hai bộ cũ `course-payment.test.js`, `chinese-enrollment-review.test.js` vẫn tham chiếu route/payload cũ và fail từ HEAD → cần cập nhật hoặc loại bỏ khỏi bộ test hiện hành.
- **Chưa kiểm chứng thực tế với MoMo** (create, response signature, IPN payload, query, redirect, refund) vì chưa có credentials.
- **QR MoMo cá nhân chưa kiểm thử E2E UI thật/giao dịch tiền thật** và **chưa được cấu hình ảnh QR/người nhận/bật trên production**; migration 060 đã áp dụng trên PostgreSQL production ngày 29/12/2026 và `deploymentCheck` đã `ready=true`, nhưng cần **redeploy Vercel** (lần deploy `d886a1a` fail do DB chưa migrate lúc build).
- **Chữ ký phản hồi query chưa được verify**; create response signature không bắt buộc phải có.
- **Không có chế độ test end-to-end**: sandbox bị chặn ở mọi bước tạo đơn/IPN/settle.
- **Chưa có job nền đối soát/đóng đơn pending**; phụ thuộc IPN hoặc người dùng/admin bấm kiểm tra.
- **Chưa có thông báo** (email/push) cho học sinh/admin khi thanh toán thành công.
- **Phân quyền admin chưa đồng nhất** cho scope `korean` ở router `/api/v1/courses` (xem mục 1.3).
- **Tài liệu biến môi trường chưa đầy đủ** (`PAYMENT_CONFIG_ENCRYPTION_KEY` không có trong `.env.example`; `APP_ORIGIN` không có trong `.env.vercel`).
- CSS cũ `.payment-qr-*` còn trong `courses.css` (không ảnh hưởng chức năng nhưng là code chết).
- Bảng `course_payment_qr`, cột `courses.payment_instructions` và các bản ghi cũ vẫn tồn tại nhưng không có UI/API quản trị hiện tại.

### 5.3. Chưa được cấu hình (theo kiểm tra thực tế)

- **Tài khoản MoMo for Business chưa được nhập** trên production: `course_momo_settings` rỗng; `momoStatus().ready = false`; chưa có `partner_code`/`access_key`/`secret_key` trong hệ thống.
- **Chưa có giao dịch MoMo nào**: `course_momo_payments` rỗng; 27 đơn `course_orders` đều là đơn `approved` cũ từ luồng thủ công.
- **Chưa có `PAYMENT_CONFIG_ENCRYPTION_KEY` riêng** trong các file env hiện có → dùng fallback `JWT_SECRET`. Khuyến nghị đặt biến riêng và giữ cố định. Biến này đã được chú thích trong `backend/.env.example`; không bắt buộc cho QR MoMo cá nhân.
- **Chưa có `APP_ORIGIN` tường minh trong `.env.vercel`** (cần xác nhận biến môi trường trên Vercel dashboard đang là domain HTTPS chính xác; nếu không, fallback `VERCEL_PROJECT_PRODUCTION_URL`/`VERCEL_URL` được dùng). Không bắt buộc cho QR MoMo cá nhân.
- **QR MoMo cá nhân trên production chưa được cấu hình:** migration `060_momo_qr_manual.sql` đã chạy trên PostgreSQL production ngày 29/12/2026, nhưng chưa upload ảnh QR MoMo mới (đang là ảnh QR ngân hàng cũ), chưa nhập tên người nhận/SĐT/hướng dẫn, `enabled=0`. Cần redeploy Vercel rồi admin tổng cấu hình trong tab **QR MoMo**.
- **Chưa cấu hình IPN URL trong MoMo Business** (chỉ có URL hiển thị ở admin: `https://<domain>/api/v1/payments/momo/ipn`; cần khai báo/đối chiếu trên cổng MoMo khi có tài khoản).
- **Chưa cấu hình giá/thời hạn cho mọi khóa?** Code kiểm tra runtime: khóa có `price_vnd` null hoặc ngoài 1.000–50.000.000đ sẽ không checkout được; cần rà soát dữ liệu `courses` trên production trước khi bật MoMo (không nằm trong phạm vi truy vấn đếm đã thực hiện, nên kiểm tra lại khi cấu hình).

---

## 6. Đánh giá khả năng chuyển từ MoMo API sang QR MoMo cá nhân

### 6.1. Bản chất khác biệt

| Tiêu chí | MoMo API (hiện tại, MoMo for Business) | QR MoMo cá nhân |
| --- | --- | --- |
| Tạo mã thanh toán động | Có (`captureWallet`, `payUrl`, gắn `orderId`/`requestId`) | Không; QR cá nhân thường là mã tĩnh của ví cá nhân |
| Xác nhận tự động | Có IPN + API query + chữ ký HMAC | **Không có webhook/IPN chính thức** cho QR ví cá nhân |
| Cấp quyền tự động | Có, ngay khi IPN/query `resultCode=0` | **Không**; phải admin kiểm tra app MoMo và duyệt tay |
| Chống giả mạo | Cao (chữ ký + đối chiếu server-to-server + idempotency) | Thấp hơn: học sinh có thể gửi ảnh chụp/claim giả; admin phải đối soát |
| Đối chiếu giao dịch | Tự động qua `transId`/`amount` | Thủ công theo tên người gửi, số tiền, thời gian, nội dung chuyển tiền; dễ trùng nếu không có mã đơn duy nhất |
| Vận hành | Phụ thuộc duyệt hồ sơ MoMo Business, credentials, IPN công khai | Không cần tích hợp API; nhưng tốn công admin, không scale tốt |
| Rủi ro/pháp lý | Theo điều khoản MoMo Business | Cần kiểm tra điều khoản sử dụng ví cá nhân cho mục đích thu tiền khóa học; hạn mức giao dịch/doanh thu có thể bị giới hạn |

### 6.2. Đánh giá khả thi cho TTTNAVA

**Kết luận: khả thi về kỹ thuật, nhưng là thay đổi bản chất vận hành từ “tự động” sang “bán tự động/thủ công”.**

Thuận lợi:
- **Chưa có dữ liệu MoMo thật cần migrate**: production có 0 `course_momo_settings`, 0 `course_momo_payments`; chỉ có 27 đơn cũ `approved`. Chuyển đổi không phải xử lý giao dịch đang dở/đối soát lịch sử MoMo API.
- Hệ thống đã có sẵn nền tảng để tái sử dụng:
  - `course_orders` đã có trạng thái `pending/approved/rejected/cancelled`, `payment_reference`, `payer_name`, `note`, `review_note`, `reviewed_by`, `reviewed_at`.
  - `course_enrollments`, `course_paid_access`, `course_access_audit` và logic tính thời hạn nối tiếp (`course-paid-period.js`) không phụ thuộc cứng vào MoMo API; có thể dùng cho nguồn thanh toán thủ công/QR.
  - Bảng `course_payment_qr` + `crop_json` và cột `courses.payment_instructions` vẫn còn trong DB (dù code cũ đã gỡ), có thể tận dụng hoặc thay bằng bảng cấu hình QR mới.
  - UI học sinh/admin, lịch sử đơn, audit, phân quyền khóa học đã có sẵn để mở rộng.
- Không cần xóa code MoMo API: có thể giữ nguyên làm provider dự phòng/tương lai nếu sau này có tài khoản MoMo Business.

Khó khăn/rủi ro chính:
1. **Mất xác nhận tự động/IPN/query**: MoMo cá nhân không cung cấp API/webhook cho bên thứ ba xác nhận giao dịch. Không thể dùng `course-momo.js` hiện tại để tự `settle` từ QR cá nhân.
2. **Cần quy trình đối soát thủ công có kiểm soát**:
   - Mỗi đơn phải có **mã chuyển khoản/nội dung duy nhất** (ví dụ `TTNAVA <username> <orderCode>`) và **số tiền chính xác** (có thể cộng/trừ mã đối chiếu nếu cần).
   - Học sinh gửi xác nhận: tên người chuyển, mã giao dịch/thời gian, ghi chú, có thể ảnh chụp (tùy chọn). **Không tự động cấp quyền chỉ vì học sinh bấm gửi.**
   - Admin kiểm tra sao kê/app MoMo, đối chiếu số tiền + nội dung + thời gian, bấm Duyệt hoặc Từ chối; lưu `reviewed_by`, `review_note`, audit.
   - Cần chống trùng: một mã giao dịch MoMo chỉ được gán cho một đơn; chặn 2 đơn cùng mã; giới hạn thời gian chờ; xử lý hoàn/hủy.
3. **Gian lận và lạm dụng**: ảnh chụp chuyển khoản có thể bị làm giả/chỉnh sửa; cần thông báo rõ “chỉ mở khóa sau khi admin đối soát”, và admin phải kiểm tra trực tiếp trong app MoMo, không tin ảnh chụp.
4. **Hạn mức và điều khoản MoMo cá nhân**: ví cá nhân có thể có hạn mức nhận tiền/ngày, không có hóa đơn/đối soát doanh nghiệp, có thể vi phạm điều khoản nếu dùng cho hoạt động kinh doanh khóa học quy mô lớn. Cần kiểm tra với MoMo hoặc dùng MoMo Business nếu muốn tự động.
5. **Không có tự động hoàn tiền/refund**: xử lý ngoài hệ thống như hiện tại.
6. **Không có test end-to-end tự động với MoMo thật**; nếu chuyển QR cá nhân, cần test kỹ luồng claim/duyệt/từ chối/trùng.

### 6.3. Các phương án

- **Phương án A — Giữ MoMo API (khuyến nghị nếu xin được tài khoản MoMo Business):**
  - Hoàn thiện xác minh chữ ký response, test sandbox/production thật, cấu hình credentials, chạy 1 giao dịch thật nhỏ để nghiệm thu.
  - Không phải làm lại luồng cấp quyền.
- **Phương án B — Chuyển hẳn sang QR MoMo cá nhân + admin duyệt tay:**
  - Giữ nguyên `course_orders`, quyền học, audit, lịch sử, công thức nối tiếp thời hạn.
  - Tắt/ẩn luồng MoMo API hoặc để config `payment_method = momo_qr_manual`.
  - Bổ sung màn hình QR + hướng dẫn chuyển tiền; tạo mã đơn duy nhất; form học sinh gửi xác nhận; API admin duyệt/từ chối; chống trùng mã giao dịch; audit.
  - Không dùng API MoMo/IPN cho QR cá nhân; không tự động `settle`.
- **Phương án C — Song song cả hai (đã chọn và triển khai ngày 29/12/2026):**
  - Cho phép dùng cả MoMo Business API (`momo_api`) và QR MoMo cá nhân thủ công (`momo_qr_manual`); học sinh thấy lựa chọn QR khi cấu hình QR sẵn sàng, MoMo Business hoạt động độc lập như cũ.
  - Tách “phương thức thanh toán” khỏi “quyền học”: đơn QR dùng chung `course_orders` + bảng riêng `course_momo_qr_payments`; khi admin xác nhận dùng chung logic tính thời hạn nối tiếp/cấp quyền (`course_enrollments` source `order`, `course_paid_access` origin `momo`, audit `momo_qr_paid`).
  - Giữ nguyên code MoMo API (`momo-provider.js`, `course-momo.js`, `momo-settings.js`) để bật khi có tài khoản Business.

---

## 7. Đề xuất: giữ nguyên, thay đổi, bổ sung

### 7.1. Giữ nguyên (không nên phá)

1. **Mô hình đơn hàng và cấp quyền**: `course_orders` → `course_enrollments` + `course_paid_access` + `course_access_audit`, cùng `course-paid-period.js` và `course-access-policy.js`. Đây là phần dùng chung tốt, không phụ thuộc cứng vào MoMo API.
2. **Nguyên tắc bảo mật**:
   - Không tin tham số URL redirect để mở khóa.
   - Giá và thời hạn chốt trong đơn ở server.
   - Thanh toán xác nhận bằng transaction DB, khóa dòng, idempotent theo `order_id`/`transaction_id`.
   - Không trả credentials MoMo ra client; mã hóa AES-256-GCM.
   - Cấu hình MoMo chỉ `super` admin.
3. **Toàn bộ code MoMo API hiện có** (`momo-provider.js`, `course-momo.js`, `momo-settings.js`) nếu còn khả năng dùng MoMo Business; nếu chuyển QR cá nhân, chỉ nên đặt sau feature flag/provider chứ không xóa.
4. **Các luồng miễn phí và quyền học hiện tại**: đợt miễn phí, cấp miễn phí riêng, gia hạn/thu hồi, hiển thị lịch sử; đã được kiểm soát và không ghi đè quyền trả phí.
5. **Dữ liệu lịch sử cũ**: 27 đơn cũ, bảng `course_payment_qr`, `payment_instructions` — không xóa; nếu cần có thể ẩn hoàn toàn hoặc dùng lại cho QR cá nhân.

### 7.2. Thay đổi / sửa (nên làm trước khi bật thanh toán thật)

1. **Bổ sung và tài liệu hóa `PAYMENT_CONFIG_ENCRYPTION_KEY`** trong `.env.example`, `.env`, `.env.vercel`/Vercel env; đặt giá trị ngẫu nhiên cố định, không phụ thuộc `JWT_SECRET` để tránh mất khả năng giải mã khi xoay JWT secret.
2. **Đặt `APP_ORIGIN` tường minh** trên production (HTTPS, domain chính thức) để IPN/redirect URL ổn định; xác nhận URL IPN trên cổng MoMo.
3. **Siết xác minh phản hồi MoMo**:
   - Bắt buộc có `signature` hợp lệ ở response `create` (production).
   - Xác minh `signature` ở response `query` nếu MoMo trả về; ít nhất đối chiếu thêm `amount`, `transId`, `responseTime` hợp lệ.
   - Đối chiếu bộ trường ký với tài liệu MoMo thực tế bằng giao dịch thử.
4. **Cập nhật bộ test**:
   - Sửa/xóa các test còn gọi route/UI QR cũ (`course-payment.test.js`, `courses.test.js`, `chinese-enrollment-review.test.js`, `admin-scopes.test.js`, `e2e/courses.spec.js`, `e2e/chinese-enrollment-review.spec.js`).
   - Thêm test mock `fetch`/HMAC cho `momo-provider`, IPN (hợp lệ/sai chữ ký/sai amount/trùng giao dịch/refund), `settle` (idempotent, cấp quyền, nối tiếp thời hạn, profile bị xóa), `checkoutMomo` (giá, pending reuse, lỗi provider).
5. **Đồng bộ phân quyền admin** cho `/api/v1/courses/admin/*` để admin scope `korean` truy cập được đúng phạm vi như `courseReviewCondition` và `adminPageScope` dự kiến (nếu chương trình Hàn có bán khóa).
6. **Làm rõ/đồng nhất `momoStatus().ready` với `momoLive`**: kiểm tra đủ 3 khóa không rỗng để tránh trạng thái ready sai.
7. **Quyết định chính sách sandbox**: hoặc tài liệu hóa rõ sandbox chỉ lưu cấu hình không chạy được, hoặc bổ sung chế độ test an toàn (môi trường test riêng, không cấp quyền thật) để kiểm thử tích hợp.
8. **Bổ sung cơ chế đối soát/đóng đơn pending** (cron/job hoặc admin chủ động lọc đơn quá hạn; tránh đơn treo vô thời hạn). Có thể thêm hiển thị cảnh báo đơn pending lâu.
9. **Dọn code CSS cũ** `.payment-qr-*`/`.checkout-layout` nếu không dùng lại cho QR cá nhân (không bắt buộc, chỉ dọn dẹp).

### 7.3. Bổ sung QR MoMo cá nhân — đã triển khai (xem chi tiết mục 9; còn lại bước cấu hình production)

> Trạng thái: các mục 1–7 bên dưới đã được triển khai ở mức code/schema/UI/tài liệu và test MySQL; các việc còn lại là chạy migration PostgreSQL production, cấu hình QR trong Admin, kiểm thử thực tế/E2E và cân nhắc điều khoản ví cá nhân.

1. **Cấu hình phương thức thanh toán**: không cần cột `payment_method` toàn cục; QR cá nhân có feature flag riêng là `course_payment_qr.enabled` + điều kiện `receiver_name`/ảnh, MoMo Business giữ `enabled`/`environment` riêng; học sinh chọn phương thức nào sẵn sàng.
2. **Quản lý QR và hướng dẫn chuyển tiền**:
   - Tái sử dụng `course_payment_qr` (khóa `default`), mở rộng thêm `receiver_name`, `phone`, `enabled`, `instructions`; giữ cột `crop_json` cũ không dùng.
   - Đã bổ sung `GET/PUT /api/v1/courses/admin/payment-qr` (super admin, upload PNG/JPEG/WebP tối đa 2 MB, từ chối SVG) và `GET /api/v1/courses/payment-qr/image` (yêu cầu đăng nhập, `private, no-store`).
3. **Sinh mã đối chiếu duy nhất cho từng đơn**:
   - Đã dùng `order_code` = `MQR` + 10 ký tự hex ngẫu nhiên (UNIQUE), hạn thanh toán 24 giờ; số tiền/thời hạn khóa lấy từ DB và chốt vào `course_orders`.
   - Giao diện hiển thị ảnh QR, đúng số tiền, mã đơn, tên người nhận/SĐT/hướng dẫn; học sinh nhập mã đơn làm nội dung chuyển tiền.
4. **Luồng học sinh gửi xác nhận chuyển khoản**:
   - Form chỉ gửi `order_code` + tên người chuyển (`payer_name`); backend kiểm tra mã đơn, quyền sở hữu, hạn 24 giờ; không tin số tiền/trạng thái từ trình duyệt.
   - Trạng thái QR: `pending` → `submitted` → `approved`/`rejected`/`cancelled`/`expired`; không tự mở khóa, chỉ hiển thị “Chờ quản trị viên xác nhận” và polling `GET /orders/:id` mỗi 5 giây.
   - Học sinh có thể hủy đơn `pending`/`submitted`; đơn `pending` quá hạn tự chuyển `expired` + `cancelled`, đơn `submitted` quá hạn vẫn có thể được admin xác nhận muộn (`late_confirmed`).
5. **Luồng admin duyệt/từ chối**:
   - Tab **QR MoMo** có lọc `active`/`submitted`/`all`, hiển thị mã đơn, học sinh, khóa học, số tiền phải nhận, tên người chuyển khai báo, mã giao dịch thực tế, số tiền thực nhận, thời gian tạo/gửi và lịch sử sự kiện.
   - Xác nhận yêu cầu `order_code`, `transaction_id` thực tế, `received_amount_vnd` bằng đúng tổng tiền đơn (không hỗ trợ sửa số tiền đơn); từ chối bắt buộc lý do; dùng transaction + khóa dòng để chống duyệt trùng.
   - Ghi `confirmed_by`/`confirmed_at`/`rejected_by`/`rejected_at`, bảng sự kiện `course_momo_qr_events`, audit quyền học `momo_qr_paid`; ràng buộc UNIQUE `order_code` và `transaction_id` để **mỗi mã giao dịch chỉ dùng một lần**.
   - Tái sử dụng `continuedPaidPeriod` và logic cấp quyền hiện tại: `course_enrollments` (`source='order'`), `course_paid_access` (`origin='momo'`, `order_id`), chống cấp quyền hai lần; tài khoản đã xóa vẫn giữ biên nhận nhưng không cấp quyền.
6. **Chống gian lận & vận hành**:
   - Không tự xác nhận QR cá nhân; admin phải đối soát ứng dụng MoMo/sao kê, không dùng ảnh chụp học sinh làm bằng chứng duy nhất.
   - Rate limit tạo đơn/gửi xác nhận/xác nhận/từ chối; upload ảnh kiểm tra magic bytes, tối đa 2 MB, từ chối SVG; ảnh phục vụ sau đăng nhập với `Cache-Control: private, no-store`.
   - Đối soát định kỳ, xử lý hoàn/hủy ngoài hệ thống; cần kiểm tra điều khoản/hạn mức ví MoMo cá nhân trước khi dùng chính thức.
7. **Cập nhật tài liệu**: đã tạo `docs/momo-qr-manual.md` và cập nhật `docs/courses.md`, `README.md`, `TIEN_DO_DU_AN.md`, `backend/.env.example`, chính báo cáo này. Còn lại: chạy migration PostgreSQL production, cấu hình QR trong Admin, kiểm thử E2E UI/giao dịch thật.

---

## 8. Phụ lục: danh sách file liên quan đã rà soát

### Backend
- `backend/src/app.js` (IPN route, middleware order)
- `backend/src/routes/courses.js`
- `backend/src/services/momo-provider.js`
- `backend/src/services/course-momo.js`
- `backend/src/services/course-momo-qr.js` (bổ sung cho QR MoMo cá nhân)
- `backend/src/services/momo-settings.js`
- `backend/src/services/course-paid-period.js`
- `backend/src/services/course-order-history.js`
- `backend/src/services/course-access-policy.js`
- `backend/src/services/course-service.js`
- `backend/src/services/course-free-periods.js`
- `backend/src/services/course-free-grants.js`
- `backend/src/services/course-free-registration.js`
- `backend/src/services/deployment-check.js`
- `backend/src/config/env.js`, `backend/src/config/db.js`
- `backend/src/middlewares/course-access.js`, `backend/src/middlewares/course-page.js`, `backend/src/middlewares/auth.js`
- `backend/src/utils/admin-permissions.js`
- `backend/sql/migrations/014_courses.sql`
- `backend/sql/migrations/015_payment_qr.sql`, `019_payment_qr_crop.sql`
- `backend/sql/migrations/040_course_momo.sql`
- `backend/sql/migrations/041_course_free_grants.sql`
- `backend/sql/migrations/042_registration_free_year.sql`
- `backend/sql/migrations/044_course_free_registrations.sql`
- `backend/sql/migrations/060_momo_qr_manual.sql`, `backend/sql/postgres/060_momo_qr_manual.sql` (bổ sung cho QR MoMo cá nhân)
- `backend/sql/postgres/040_course_momo.sql` (và các file postgres tương ứng khác)
- `backend/scripts/deploy-course-momo.mjs`
- `backend/tests/course-momo-qr.test.js` (11 test QR MoMo cá nhân, đã pass)
- `backend/tests/course-payment.test.js`, `courses.test.js`, `chinese-enrollment-review.test.js`, `admin-scopes.test.js` (test cũ/liên quan)
- `backend/package.json`, `.env.example`, `.env`, `.env.vercel`

### Frontend
- `frontend/pages/student/courses/index.html`
- `frontend/assets/js/course-checkout.js`
- `frontend/assets/js/course-order-view.js`
- `frontend/pages/admin/courses/index.html`
- `frontend/assets/js/admin-course-payments.js`
- `frontend/assets/js/admin-course-tabs.js`
- `frontend/assets/js/admin-course-notifications.js` (badge cộng `qr_manual_pending`)
- `frontend/assets/js/admin-free-grants.js`
- `frontend/assets/css/course-payments.css`, `courses.css` (CSS cũ còn sót)

### Tài liệu
- `docs/momo-qr-manual.md` (hướng dẫn triển khai/cấu hình/vận hành QR MoMo cá nhân)
- `docs/courses.md` (phần đầu mô tả QR MoMo cá nhân + MoMo hiện tại; phần sau là lịch sử QR ngân hàng/duyệt tay)
- `README.md` (mục 10, 14, 16, 17, 18)
- `TIEN_DO_DU_AN.md` (mục 3.5, 4)
- `docs/payment-system-audit.md` (báo cáo này)
- `docs/vercel-supabase-migration.md` (liên quan dữ liệu cũ/QR)

### Kiểm tra dữ liệu chỉ đọc production
- Nguồn cấu hình: `backend/.env.vercel` (PostgreSQL/Supabase, schema `ttnava_stage`).
- Kết quả: tất cả bảng thanh toán tồn tại; `course_momo_settings` 0 dòng; `course_momo_payments` 0 dòng; `course_orders` 27 dòng đều `approved`; không có đơn `pending`.

---

## 9. Cập nhật sau triển khai QR MoMo cá nhân thủ công (29/12/2026)

### 9.1. Phạm vi đã triển khai

Đã bổ sung phương thức **`momo_qr_manual`** song song MoMo Business API theo Phương án C:

- **Giữ nguyên** `momo-provider.js`, `course-momo.js`, `momo-settings.js`, route IPN `POST /api/v1/payments/momo/ipn`, checkout MoMo Business `POST /api/v1/courses/orders`, logic `settle`, bảng `course_momo_settings`/`course_momo_payments` và cơ chế xác nhận tự động.
- **Thêm mới** service `backend/src/services/course-momo-qr.js`, migration `backend/sql/migrations/060_momo_qr_manual.sql` + bản PostgreSQL `backend/sql/postgres/060_momo_qr_manual.sql`, test `backend/tests/course-momo-qr.test.js`.
- **Mở rộng** `backend/src/routes/courses.js`, `course-order-history.js`, `deployment-check.js`, frontend học sinh/admin, CSS và badge thông báo.
- **Tài liệu** chi tiết: [momo-qr-manual.md](momo-qr-manual.md).

### 9.2. Schema và migration 060

- `course_payment_qr`: mở rộng thêm `receiver_name` (bắt buộc khi cấu hình), `phone`, `enabled` (mặc định `0`), `instructions`; dùng `course_key='default'`. Cột `image`, `mime_type`, `crop_json` cũ được giữ nguyên.
- `course_momo_qr_payments`: `order_id` PK/FK `course_orders`, `order_code` UNIQUE, `state` (`pending`/`submitted`/`approved`/`rejected`/`cancelled`/`expired`), `payer_name`, `expires_at`, `submitted_at`, `transaction_id` UNIQUE, `received_amount_vnd`, `confirmed_by`/`confirmed_at`, `rejected_by`/`rejected_at`/`rejection_reason`, `late_confirmed`, `created_at`/`updated_at`.
- `course_momo_qr_events`: lịch sử thao tác theo đơn (`order_id`, `actor_id`, `action`, `note`, `created_at`).
- **MySQL:** migration 060 đã chạy thành công trên `kids_learning_test` và DB local `kids_learning`; `schema_migrations` có 60 file.
- **PostgreSQL production:** đã áp dụng `backend/sql/postgres/060_momo_qr_manual.sql` vào schema `ttnava_stage` ngày 29/12/2026 (trong transaction, có ghi `schema_migrations`). Đã xác nhận đủ 2 bảng mới, 4 cột mới của `course_payment_qr`, `deploymentCheck()` `ready=true`/`missing=[]`, và mô phỏng `build-vercel.mjs` với `VERCEL=1` trên DB production thành công. Lần deploy `d886a1a` trước đó thất bại ở bước build Vercel do `deploymentCheck()` chạy khi DB chưa migrate; cần redeploy. Quy trình và câu lệnh kiểm tra nằm ở mục 2 của [momo-qr-manual.md](momo-qr-manual.md).

### 9.3. Route/API bổ sung

- Học sinh: `POST /api/v1/courses/orders/qr`, `POST /api/v1/courses/orders/qr/:id/submit`, `POST /api/v1/courses/orders/qr/:id/cancel`; `GET /api/v1/courses/payment-status` trả thêm `momo_qr_manual`; `GET /api/v1/courses/payment-qr/image` (yêu cầu đăng nhập, ảnh `private, no-store`); `GET /api/v1/courses/orders` và `GET /api/v1/courses/orders/:id` nhận diện đơn QR.
- Admin: `GET/PUT /api/v1/courses/admin/payment-qr` (chỉ super admin, upload PNG/JPEG/WebP tối đa 2 MB, từ chối SVG); `GET /api/v1/courses/admin/qr-orders`; `POST /api/v1/courses/admin/qr-orders/:id/confirm`; `POST /api/v1/courses/admin/qr-orders/:id/reject` (router scope `chinese`/super + `requireAdmin` + `courseReviewCondition(admin)`); `GET /api/v1/courses/admin/pending-count` trả thêm `qr_manual_pending`.
- Rate limit: tạo đơn QR 10/phút, gửi xác nhận 20/phút, xác nhận/từ chối 30/phút.

### 9.4. Luồng nghiệp vụ, chống gian lận và cấp quyền

- **Tạo đơn:** backend khóa profile + khóa học, kiểm tra khóa active, giá 1.000–50.000.000đ, chưa có quyền học hiệu lực/vĩnh viễn; chốt `amount_vnd`/`duration_days` từ DB; tạo `order_code` = `MQR` + 10 hex, hạn 24 giờ; tái sử dụng đơn QR đang mở cùng học sinh/khóa nếu còn hạn; body strict từ chối `amount_vnd` do client gửi.
- **Gửi xác nhận:** chỉ chủ đơn, `order_code` khớp (không phân biệt hoa/thường), `payer_name` 2–120 ký tự; `pending` → `submitted`; không cấp quyền. Đơn `pending` quá hạn tự `expired` + order `cancelled`; đơn `submitted` không bị auto-expire.
- **Hủy đơn:** học sinh hủy được đơn `pending`/`submitted`; đơn đã hủy không thể gửi xác nhận/duyệt/từ chối.
- **Xác nhận của admin:** trong transaction + khóa dòng (`FOR UPDATE`), bắt buộc `order_code`, `transaction_id` (4–100 ký tự), `received_amount_vnd` **bằng đúng** `course_orders.amount_vnd`; kiểm tra mã đơn, trạng thái `submitted`, chống xác nhận hai lần, chống trùng `transaction_id` giữa các đơn (kiểm tra trước + UNIQUE + map lỗi `409 QR_TRANSACTION_DUPLICATE`); cập nhật QR `approved` + order `approved` + sự kiện `confirmed`; `late_confirmed=1` nếu xác nhận sau hạn. Không có API sửa số tiền đơn.
- **Cấp quyền:** trong cùng transaction, dùng `continuedPaidPeriod(previous, gift, duration_days)`; upsert `course_enrollments` (`source='order'`), upsert `course_paid_access` (`origin='momo'`, `order_id`), ghi `course_access_audit` action `momo_qr_paid` kèm mã đơn/mã giao dịch/ghi chú muộn. Profile đã xóa/khóa vẫn giữ biên nhận/order nhưng không cấp quyền mới. Enrollment diện `course_registration_free` không tính là quyền trả phí hiệu lực trừ khi đã có `origin='momo'`.
- **Từ chối:** bắt buộc lý do 1–500 ký tự; lưu người/thời gian/lý do, cập nhật order `rejected`, ghi sự kiện; đơn đóng, không duyệt lại được.
- **Hết hạn:** `expirePendingQrOrders()` chuyển tối đa 200 đơn `pending` quá hạn/lần thành `expired` + order `cancelled` + sự kiện `expired`; được gọi khi học sinh xem/tạo/gửi/hủy đơn và khi admin mở danh sách QR.
- **Phân quyền:** cấu hình QR chỉ `super`; duyệt/từ chối chỉ admin có phạm vi khóa tương ứng (super thấy tất cả; `chinese` chỉ khóa `kind='chinese'`; admin ngoài router/scope nhận 403/404). Test xác nhận học sinh và admin không đủ quyền không thể duyệt.

### 9.5. Frontend

- `course-checkout.js`: giữ box MoMo Business; thêm lựa chọn QR cá nhân khi `momo_qr_manual.ready=true`, tạo đơn QR, hiển thị ảnh QR/số tiền/mã đơn/người nhận/hướng dẫn, form tên người chuyển, màn chờ xác nhận + polling 5 giây, hủy đơn QR, xử lý approved/rejected/cancelled/expired và lịch sử đơn QR.
- `admin-course-payments.js` + `pages/admin/courses/index.html`: thêm tab **QR MoMo** với lọc `active`/`submitted`/`all`, danh sách đơn đầy đủ thông tin đối soát + lịch sử sự kiện, form xác nhận (mã giao dịch/số tiền thực nhận/ghi chú) và từ chối (lý do), form cấu hình QR upload `FormData` chỉ hiện với super admin.
- `course-order-view.js`: thêm nhãn trạng thái QR; `admin-course-notifications.js`: badge cộng thêm `qr_manual_pending`.
- `course-payments.css`: bổ sung CSS tối thiểu cho layout đối soát/cấu hình QR. Version query CSS/JS trang học sinh/admin đã tăng để tránh cache cũ.
- Đã kiểm tra cú pháp `node --check` cho `course-checkout.js`, `admin-course-payments.js`, `admin-course-notifications.js`, `course-order-view.js`: pass. **Chưa chạy kiểm thử trình duyệt/E2E UI thực tế.**

### 9.6. Kiểm thử đã chạy

| Lệnh / bộ test | Kết quả |
| --- | --- |
| `npm --prefix backend test -- --run tests/course-momo-qr.test.js` | **11/11 pass** (trên MySQL test `kids_learning_test` đã migrate 060). Bao phủ: cấu hình/phân quyền super admin; upload ảnh lỗi SVG; tạo đơn + giá DB + mã duy nhất + tái sử dụng; sai mã đơn/sai số tiền; admin không có quyền; xác nhận một lần + cấp quyền một lần + audit; chống trùng giao dịch; hủy đơn; từ chối + lý do; hết hạn + xác nhận muộn; hồi quy MoMo Business/IPN/pending-count. |
| `npm --prefix backend test -- --run tests/course-momo-qr.test.js tests/admin-scopes.test.js tests/learning-support.test.js tests/page-local-assets.test.js` | **4 file, 26 test pass**. |
| `node --check` các file JS frontend đã sửa | **pass**. |
| `tests/course-payment.test.js`, `tests/chinese-enrollment-review.test.js` | Vẫn fail/stale từ HEAD (gọi route `payment-qr` cũ đã gỡ hoặc payload cũ không khớp schema strict hiện tại); không phải hồi quy do QR cá nhân. |

### 9.7. Việc còn cần làm thủ công / rủi ro còn lại

1. **Chạy migration PostgreSQL `060_momo_qr_manual.sql` trên production** (chưa thực hiện). Không chạy file MySQL trên PostgreSQL.
2. **Cấu hình QR trong Admin production:** admin tổng vào tab **QR MoMo**, tải ảnh QR MoMo cá nhân thật (PNG/JPEG/WebP ≤ 2 MB), nhập tên người nhận, SĐT, hướng dẫn và tích **Bật**; mặc định hiện `enabled=0`. Không hardcode thông tin vào frontend.
3. **Kiểm thử thực tế/E2E UI:** luồng học sinh tạo đơn → quét QR → gửi tên người chuyển → admin thấy đơn → đối soát → xác nhận/từ chối → quyền học/lịch sử hiển thị đúng trên trình duyệt/điện thoại thật; kiểm tra xác nhận muộn và trùng giao dịch trên dữ liệu test trước khi dùng tiền thật.
4. **Giao dịch thật nhỏ** sau khi cấu hình để nghiệm thu quy trình đối soát; không dùng giao dịch giả để mở quyền production.
5. **Rủi ro vận hành:** QR MoMo cá nhân là mã tĩnh, không có webhook/IPN, không tự xác nhận/hoàn tiền; phụ thuộc đối soát thủ công và cần kiểm tra điều khoản/hạn mức ví MoMo cá nhân.
6. **MoMo Business API** vẫn cần credentials thật, siết xác minh chữ ký response/query, bổ sung test mock như khuyến nghị mục 1.3/7.2 nếu tiếp tục dùng.
