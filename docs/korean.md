# Module Tiếng Hàn

Module Tiếng Hàn dùng khóa `korean-1` (Sơ cấp), `korean-2` (Trung cấp) và `korean-3` (Cao cấp). Dữ liệu nằm trong các bảng `korean_*`, tách khỏi Tiếng Trung.

## Cài đặt danh mục

Chạy migration theo database đang dùng:

```powershell
npm run db:migrate
```

Với PostgreSQL, áp dụng migration `backend/sql/postgres/056_korean.sql` qua công cụ migration PostgreSQL của môi trường. Sau khi có schema, xem trước rồi thêm danh mục trên database local:

```powershell
node backend/scripts/seed-korean-curriculum.mjs
node backend/scripts/seed-korean-curriculum.mjs --apply
```

Seed tạo 6 quyển và 90 bài theo danh sách yêu cầu. Bài có trạng thái `outline`, không được tính là đã soạn, đã duyệt hoặc đã xuất bản. Script từ chối ghi khi host database không phải local và không thay đổi các dòng đã tồn tại.

## Nội dung sáu quyển

Nội dung nguyên bản cho 89 bài sau bài pilot được tạo từ `backend/src/data/korean-course-content.js`; riêng 15 bài Quyển 2 lấy từ bộ biên soạn mới trong `backend/src/data/korean-book2/` (xem mục “Quyển 2 – Sơ cấp 2”) và 15 bài Quyển 3 lấy từ bộ biên soạn mới trong `backend/src/data/korean-book3/` (xem mục “Quyển 3 – Trung cấp 1”). Quyển 1 (bài 1–15) dùng đầy đủ từ vựng của giáo trình: bài 1 giữ 45 từ pilot, các bài 2–15 có thêm trọn bộ 45 từ của giáo trình xuất bằng `docs/giao-trinh-tieng-han-quyen-1/export_web_vocab.py` ra `backend/src/data/korean-textbook-vocab.js`, nên mỗi bài có 45–49 từ vựng. Riêng 14 bài từ bài 2 đến bài 15 của Quyển 1 dùng thêm ngân hàng 176 câu trắc nghiệm của giáo trình, xuất bằng `docs/giao-trinh-tieng-han-quyen-1/export_web_questions.py` ra `backend/src/data/korean-textbook-questions.js` (bỏ câu điền từ và câu nghe chưa có audio), nên mỗi bài có 196 câu. Các Quyển 4–6 mỗi bài giữ 4 mục từ vựng theo chủ đề, 20 câu quiz và các mục nội dung nền hiện có. Để xem trước số lượng hoặc nạp vào Supabase `ttnava_stage`:

```powershell
node backend/scripts/seed-korean-full-curriculum.mjs
node backend/scripts/seed-korean-full-curriculum.mjs --apply
```

Lệnh seed giữ nguyên bài 1, không ghi đè nội dung đã có và có thể chạy lại an toàn. Dữ liệu đã xuất bản đủ 6 quyển/90 bài. Sau đợt biên soạn Quyển 2 và Quyển 3, schema `ttnava_stage` có 9.869 mục nội dung đã xuất bản (trong đó 7.142 câu quiz và 2.727 mục còn lại) cho 6 quyển; riêng Quyển 3 có 2.504 mục / 1.655 câu, Quyển 2 có 2.519 mục / 1.758 câu, Quyển 1 giữ nguyên 3.586 mục / 2.829 câu, mỗi Quyển 4–6 có 420 mục / 300 câu. 420 mục Quyển 2 cũ và 420 mục Quyển 3 cũ được lưu ở trạng thái `archived`, không bị xóa. Hangeul có 36 câu riêng, không nằm trong 6 quyển.

## Quyển 2 – Sơ cấp 2 (bản biên soạn đầy đủ)

Ngày 28/12/2026, 15 bài Quyển 2 (`ko-b2-l01`–`ko-b2-l15`) đã được biên soạn mới hoàn toàn cho TTTNAVA và thay thế nội dung placeholder cũ trên local `kids_learning` và stage `ttnava_stage`. Thứ tự và tiêu đề giữ đúng yêu cầu:

1. Gặp gỡ (만남)
2. Hẹn gặp (약속)
3. Mua sắm (2) (물건 사기 (2))
4. Bệnh viện (병원)
5. Thư tín (편지)
6. Giao thông (2) (교통 (2))
7. Điện thoại (2) (전화 (2))
8. Phim ảnh (영화)
9. Ngày nghỉ (휴일)
10. Ngoại hình (외모)
11. Du lịch (여행)
12. Nơi công cộng (공공장소)
13. Đô thị (도시)
14. Kế hoạch (계획)
15. Cuộc sống tại Hàn Quốc (한국 생활)

Chỉ 3 tiêu đề hiển thị được cập nhật thêm chữ `(2)` so với placeholder: `ko-b2-l03` Mua sắm (2), `ko-b2-l06` Giao thông (2), `ko-b2-l07` Điện thoại (2). Không đổi tên hoặc thứ tự các bài khác, không sửa dữ liệu Quyển 1.

### Khối lượng và cấu trúc mỗi bài

- **Từ vựng:** 521 mục toàn Quyển 2 = 445 từ trọng tâm (25–32 từ/bài) + 76 từ mở rộng riêng (5–6 từ/bài). Mỗi mục có đủ các trường hiện hành của module: `korean`, `romanization`, `meaning`, `part_of_speech`, `example`, `example_translation`/`example_meaning`, `usage`/`note`, `topic`, `group`, `difficulty`, `extension`/`is_extension`; mục mở rộng có thêm dấu hiệu nhận biết và nhóm “Từ mở rộng”.
- **Ngữ pháp:** 60 điểm (4 điểm/bài). Mỗi điểm có công thức, nghĩa, cách chia, cách dùng, điều kiện, ngoại lệ, ví dụ, lỗi thường gặp và bài luyện. Có 54 tiêu đề ngữ pháp duy nhất; 6 tiêu đề xuất hiện ở hai bài (`V-(으)ㄹ 때`, `V-기로 하다`, `V-(으)려고 하다`, `N(이)나`, `V-아/어 보다`, `V-게 되다`) được dùng có chủ đích như ôn xoay vòng ở ngữ cảnh/độ khó cao hơn, không tính là 60 cấu trúc mới hoàn toàn. Cặp gần nhau `V-(으)ㄴ 적이 있다` (bài 3) và `V-(으)ㄴ 적이 있다/없다` (bài 8) cũng được ghi nhận để tránh hiểu nhầm là hai điểm tách biệt hoàn toàn.
- **Hội thoại:** 30 đoạn (2 đoạn/bài).
- **Nghe:** 30 kịch bản (2 kịch bản/bài); chưa có file thu âm riêng. Mỗi mục nghe có `audio_status` nói rõ chưa có bản thu âm riêng và chỉ có thể dùng giọng đọc tiếng Hàn sẵn có của thiết bị nếu trình duyệt hỗ trợ; `audio_url` để trống, không tuyên bố đã có audio.
- **Nói:** 15 khối luyện nói (1 khối/bài), gồm tình huống, mẫu câu, hỏi–đáp luyện tập, đóng vai, phản xạ nhanh và tự đánh giá; kèm 15 câu hỏi nhóm `speaking`.
- **Đọc:** 30 bài đọc chính (2 bài/bài).
- **Viết:** 30 đề viết (2 đề/bài), mỗi đề có hướng dẫn, bài mẫu tham khảo và tiêu chí đánh giá; kèm 15 câu hỏi nhóm `writing`.
- **Phát âm:** 15 bài (1 bài/bài) gồm quy tắc, lỗi thường gặp và luyện tập; kèm 47 câu hỏi nhóm `pronunciation`.
- **Văn hóa:** 15 bài (1 bài/bài) gồm kiến thức và mẹo giao tiếp; kèm 45 câu hỏi nhóm `culture`.
- **Giới thiệu bài:** 15 phần giới thiệu (1 phần/bài) gồm mục tiêu bài học, mục tiêu giao tiếp, kỹ năng, điểm cần nhớ, từ vựng/ngữ pháp trọng tâm.

Tổng cộng Quyển 2 có **2.519 mục đã xuất bản**: 521 từ vựng, 60 điểm ngữ pháp, 30 hội thoại, 120 mục đọc (8 mục/bài: giới thiệu + 2 bài đọc + 2 nghe + nói + phát âm + văn hóa), 30 đề viết và 1.758 câu hỏi.

### Ngân hàng câu hỏi Quyển 2

Mỗi bài có 112–125 câu hỏi (tổng 1.758 câu), phủ đủ 12 nhóm:

| Nhóm câu hỏi | Số câu toàn Quyển 2 |
| --- | ---: |
| `vocabulary` | 579 |
| `grammar` | 480 |
| `conversation` | 155 |
| `reading` | 122 |
| `listening` | 150 |
| `pronunciation` | 47 |
| `culture` | 45 |
| `translation` | 60 |
| `situation` | 43 |
| `integrated` | 47 |
| `speaking` | 15 |
| `writing` | 15 |

Tất cả câu hỏi đều là dạng `choice` 4 phương án duy nhất, có `accepted` gồm đúng một đáp án, `explanation`, `category`, `format`, `skill`, `difficulty`, `points`, `approved: true`. Không có câu trùng, câu placeholder hay câu mơ hồ theo bộ kiểm tra tự động. Hai nhóm `speaking` và `writing` trong ngân hàng quiz dùng dạng chọn phản hồi/phương án đúng (`speaking_response`, `writing_task`) và được chấm qua cùng API trắc nghiệm; bài viết tự luận vẫn dùng luồng nộp/chấm riêng hiện có của module.

### Tích hợp giao diện và dữ liệu

Các mục mở rộng (giới thiệu, nghe, nói, phát âm, văn hóa) được lưu trong bảng `korean_items` dưới loại `reading` với `data.section` tương ứng và `data.rich: true`; 30 đề viết cũng có `data.rich: true`. Frontend `frontend/pages/student/korean/script.js` chỉ dùng `renderRichRead`/`renderRichWriting` khi cờ `data.rich` có thật; dữ liệu Quyển 1 không có cờ này nên vẫn render theo giao diện cũ, không thay đổi nội dung Quyển 1.

Script cập nhật riêng cho Quyển 2 là `backend/scripts/update-korean-book2.mjs`:

```powershell
# Xem trước, không ghi DB (mặc định target=stage)
node backend/scripts/update-korean-book2.mjs
# Nạp vào local kids_learning
node backend/scripts/update-korean-book2.mjs --apply --target=local
# Nạp vào Supabase ttnava_stage
node backend/scripts/update-korean-book2.mjs --apply --target=stage
```

Script có chốt chặn môi trường (chỉ local `kids_learning` hoặc Supabase `ttnava_stage`), chạy trong transaction, chỉ tác động 15 bài `ko-b2-*` và đúng 3 tiêu đề nêu trên, đồng thời kiểm tra số lượng Quyển 1 trước/sau để rollback nếu có thay đổi ngoài ý muốn. Mục Quyển 2 cũ được chuyển sang `status='archived'` chứ không bị xóa; mục biên soạn mới dùng `scope_key='ko-book2-authored-v1'`. Script là idempotent: chạy lại giữ nguyên các dòng biên soạn hiện hành theo `scope_key` + `content_hash` và chỉ lưu trữ các dòng không còn khớp. Nếu cần rollback, có thể khôi phục các dòng placeholder đang `archived` và ẩn các dòng `ko-book2-authored-v1` bằng thao tác DB có kiểm soát; không có lệnh tự động xóa dữ liệu.

Đã nạp thành công lên local `kids_learning` và stage `ttnava_stage`: cả 15 bài Quyển 2 đều `published` (169/117, 171/118, 164/115, 166/116, 166/116, 170/118, 158/112, 166/116, 164/115, 168/117, 167/117, 170/118, 168/117, 174/121, 178/125 mục/câu hỏi theo từng bài), 420 mục placeholder cũ đã `archived`, Quyển 1 và các Quyển 3–6 (tại thời điểm nạp Quyển 2) không đổi. Trên stage, dòng tiến độ `ko-b2-l09` hiện có của một học sinh cũ được giữ nguyên (không xóa/không ghi đè) dù `last_item` là ID placeholder cũ; khi học sinh vào bài, UI vẫn tải bình thường và lần lưu tiến độ hợp lệ tiếp theo sẽ thay bằng ID hợp lệ sau khi kiểm tra.

Nội dung Quyển 2 được tự biên soạn cho TTTNAVA; bộ 6 quyển MCBooks chỉ dùng để định hướng trình độ và chủ đề. Không sao chép nguyên văn sách, không tuyên bố đã khớp nội dung chính thức với giáo trình khi chưa có bản gốc đối chiếu.

## Quyển 3 – Trung cấp 1 (bản biên soạn đầy đủ)

Ngày 28/12/2026, 15 bài Quyển 3 (`ko-b3-l01`–`ko-b3-l15`) đã được biên soạn mới hoàn toàn cho TTTNAVA và thay thế nội dung placeholder cũ trên local `kids_learning` và stage `ttnava_stage`. Thứ tự và tiêu đề giữ đúng yêu cầu:

1. Sinh hoạt trường học (학교생활)
2. Quan hệ xã hội (대인 관계)
3. Sức khỏe (건강)
4. Mua sắm (쇼핑)
5. Nấu ăn (요리)
6. Ngân hàng (은행)
7. Tính cách (성격)
8. Sai sót và lỗi lầm (실수)
9. Chuyển nhà (이사)
10. Du lịch (여행)
11. Nỗi lo và trăn trở (고민)
12. Internet (인터넷)
13. Hy vọng và ước mơ (희망)
14. Phim ảnh và truyền hình (영화와 드라마)
15. Lễ nghi và quy tắc (예절과 규칙)

Bốn tiêu đề hiển thị được cập nhật so với placeholder: `ko-b3-l08` Sai sót và lỗi lầm (실수), `ko-b3-l11` Nỗi lo và trăn trở (고민), `ko-b3-l13` Hy vọng và ước mơ (희망), `ko-b3-l14` Phim ảnh và truyền hình (영화와 드라마). Không đổi tên/thứ tự các bài khác, không sửa dữ liệu Quyển 1/Quyển 2.

### Khối lượng và cấu trúc mỗi bài

- **Từ vựng:** 609 mục toàn Quyển 3 = 533 từ trọng tâm (35–39 từ/bài) + 76 từ mở rộng riêng (5–6 từ/bài). Mỗi mục có đủ các trường hiện hành của module: `korean`, `romanization`, `meaning`, `part_of_speech`, `example`, `example_translation`/`example_meaning`, `usage`/`note`, `topic`, `group`, `difficulty`, `extension`/`is_extension`; mục mở rộng có thêm dấu hiệu nhận biết và nhóm “Từ mở rộng”. Không có từ trùng trong cùng một bài.
- **Ngữ pháp:** 60 điểm (4 điểm/bài). Mỗi điểm có công thức, nghĩa, cách chia, cách dùng, điều kiện, ngoại lệ, ví dụ, lỗi thường gặp và bài luyện. Có 59 tiêu đề ngữ pháp duy nhất; 1 tiêu đề xuất hiện ở hai bài (`N에 비해(서)` ở bài 1 và bài 7) được dùng có chủ đích như ôn xoay vòng ở ngữ cảnh/độ khó cao hơn, không tính là 60 cấu trúc mới hoàn toàn.
- **Hội thoại:** 30 đoạn (2 đoạn/bài), mỗi đoạn 7–8 lượt lời.
- **Nghe:** 30 kịch bản (2 kịch bản/bài); chưa có file thu âm riêng. Mỗi mục nghe có `audio_status` nói rõ chưa có bản thu âm riêng và chỉ có thể dùng giọng đọc tiếng Hàn sẵn có của thiết bị nếu trình duyệt hỗ trợ; `audio_url` để trống, không tuyên bố đã có audio.
- **Nói:** 15 khối luyện nói (1 khối/bài), gồm tình huống, mẫu câu, hỏi–đáp luyện tập, đóng vai, phản xạ nhanh và tự đánh giá; kèm 30 câu hỏi nhóm `speaking`.
- **Đọc:** 30 bài đọc chính (2 bài/bài), mỗi bài có bản dịch, từ mới và câu hỏi đọc hiểu/trích xuất/suy luận; kèm 100 câu hỏi nhóm `reading`.
- **Viết:** 30 đề viết (2 đề/bài), mỗi đề có hướng dẫn, bài mẫu tham khảo và tiêu chí đánh giá; kèm 30 câu hỏi nhóm `writing`.
- **Phát âm:** 15 bài (1 bài/bài) gồm quy tắc, lỗi thường gặp và luyện tập; kèm 60 câu hỏi nhóm `pronunciation`. Chủ đề được phân bổ tránh trùng lặp, ví dụ bài 12 dành cho biến âm mũi đặc biệt `ㅂ/ㄱ + ㄹ`, bài 13 cho `의`.
- **Văn hóa:** 15 bài (1 bài/bài) gồm kiến thức và mẹo giao tiếp; kèm 32 câu hỏi nhóm `culture`.
- **Giới thiệu bài:** 15 phần giới thiệu (1 phần/bài) gồm mục tiêu bài học, mục tiêu giao tiếp, kỹ năng, điểm cần nhớ, từ vựng/ngữ pháp trọng tâm.

Tổng cộng Quyển 3 có **2.504 mục đã xuất bản**: 609 từ vựng, 60 điểm ngữ pháp, 30 hội thoại, 120 mục đọc (8 mục/bài: giới thiệu + 2 bài đọc + 2 nghe + nói + phát âm + văn hóa), 30 đề viết và 1.655 câu hỏi.

### Ngân hàng câu hỏi Quyển 3

Mỗi bài có 106–124 câu hỏi (tổng 1.655 câu), phủ đủ 12 nhóm:

| Nhóm câu hỏi | Số câu toàn Quyển 3 |
| --- | ---: |
| `vocabulary` | 665 |
| `grammar` | 436 |
| `conversation` | 126 |
| `reading` | 100 |
| `listening` | 83 |
| `pronunciation` | 60 |
| `speaking` | 30 |
| `writing` | 30 |
| `culture` | 32 |
| `translation` | 30 |
| `situation` | 30 |
| `integrated` | 33 |

Tất cả câu hỏi đều là dạng `choice` 4 phương án duy nhất, có `accepted` gồm đúng một đáp án, `explanation`, `category`, `format`, `skill`, `difficulty`, `points`, `approved: true`; không trùng câu trong cùng bài. Phân bố độ khó: 798 câu `easy`, 782 câu `medium`, 75 câu `hard`; 26 dạng câu hỏi (từ vựng, điền khuyết, loại trừ, nhận diện/khái niệm ngữ pháp, sửa lỗi, hoàn câu, dịch hai chiều, đọc hiểu – ý chính – chi tiết – suy luận, nghe ý chính – chi tiết – suy luận, hội thoại, phát âm, văn hóa, phản hồi nói, nhiệm vụ viết, tình huống, sắp xếp câu, tổng hợp). Hai nhóm `speaking` và `writing` trong ngân hàng quiz dùng dạng chọn phản hồi/phương án đúng (`speaking_response`, `writing_task`) và được chấm qua cùng API trắc nghiệm; bài viết tự luận vẫn dùng luồng nộp/chấm riêng hiện có của module.

### Tích hợp giao diện và dữ liệu

Quyển 3 dùng chung kiến trúc với Quyển 2: các mục mở rộng (giới thiệu, nghe, nói, phát âm, văn hóa) được lưu trong bảng `korean_items` dưới loại `reading` với `data.section` tương ứng, `data.rich: true`, `data.book: 3`, `data.level: 2`; 30 đề viết cũng có `data.rich: true`. Frontend `frontend/pages/student/korean/script.js` chỉ dùng `renderRichRead`/`renderRichWriting` khi cờ `data.rich` có thật; dữ liệu Quyển 1 không có cờ này nên vẫn render theo giao diện cũ, không thay đổi nội dung Quyển 1.

Script cập nhật riêng cho Quyển 3 là `backend/scripts/update-korean-book3.mjs`:

```powershell
# Xem trước, không ghi DB (mặc định dry-run)
node backend/scripts/update-korean-book3.mjs
# Nạp vào local kids_learning
node backend/scripts/update-korean-book3.mjs --apply --target=local
# Nạp vào Supabase ttnava_stage
node backend/scripts/update-korean-book3.mjs --apply --target=stage
```

Script có chốt chặn môi trường (chỉ local `kids_learning` hoặc Supabase `ttnava_stage`), chạy trong transaction, chỉ tác động 15 bài `ko-b3-*` và đúng 4 tiêu đề nêu trên, đồng thời kiểm tra số lượng Quyển 1/Quyển 2 trước/sau để rollback nếu có thay đổi ngoài ý muốn. Mục Quyển 3 cũ được chuyển sang `status='archived'` chứ không bị xóa; mục biên soạn mới dùng `scope_key='ko-book3-authored-v1'`. Script là idempotent: chạy lại giữ nguyên các dòng biên soạn hiện hành theo `scope_key` + `content_hash` và chỉ lưu trữ các dòng không còn khớp. Nếu cần rollback, có thể khôi phục các dòng placeholder đang `archived` và ẩn các dòng `ko-book3-authored-v1` bằng thao tác DB có kiểm soát; không có lệnh tự động xóa dữ liệu.

Đã nạp thành công lên local `kids_learning` và stage `ttnava_stage`: cả 15 bài Quyển 3 đều `published` (185/124, 182/122, 174/118, 171/115, 165/109, 165/109, 164/108, 164/108, 162/106 × 7 mục/câu hỏi theo từng bài), 420 mục placeholder cũ đã `archived`, Quyển 1 và Quyển 2 không đổi (lần lượt 3.586 mục / 2.829 câu và 2.519 mục / 1.758 câu), các Quyển 4–6 không đổi. Chạy lại migration trên local cho kết quả idempotent (`archived: 0`, `inserted: 0`, `alreadyPresent: 2504`, `titlesUpdated: 0`). Trên stage, Quyển 3 có 0 dòng tiến độ và 0 lượt làm bài tại thời điểm nạp; các dòng tiến độ/kết quả hiện có của Quyển 1/Quyển 2 được giữ nguyên (không xóa/không ghi đè).

Nội dung Quyển 3 được tự biên soạn cho TTTNAVA theo định hướng trình độ trung cấp 1 và danh sách chủ đề yêu cầu; không sao chép nguyên văn sách, không tuyên bố đã khớp nội dung chính thức với giáo trình khi chưa có bản gốc đối chiếu. Chưa có tệp thu âm riêng cho 30 kịch bản nghe của Quyển 3; giao diện chỉ dùng giọng đọc thiết bị nếu trình duyệt hỗ trợ.

## Quản trị nội dung

Admin tổng hoặc admin Tiếng Hàn mở `/pages/admin/korean/`. Nội dung bài có thể quản lý ở dạng JSON; các loại mục gồm `vocabulary`, `grammar`, `dialogue`, `reading`, `question` và `writing`. Từ vựng dùng `korean`, `romanization`, `meaning`, `part_of_speech`, `example`, `example_meaning`, `audio_url` và `image_url`. Câu hỏi cần `prompt`, `options`, `accepted`, `type`, `explanation`; câu hỏi phải được admin duyệt trước khi xuất bản.

Import DOCX hỗ trợ section `[TU VUNG]`, `[NGU PHAP]`, `[HOI THOAI]`, `[BAI DOC]`, `[CAU HOI]`. Bảng từ dùng cột phân cách tab hoặc `|`; câu hỏi dùng lựa chọn và đáp án phân cách bằng `;;`. Import chỉ trả bản xem trước để admin sửa, sau đó admin chủ động lưu nháp hoặc duyệt/đăng. Bài viết học sinh gửi được lưu riêng và chờ admin chấm điểm/nhận xét. Word dạng scan và nội dung ảnh không được OCR.

## Học sinh

Học sinh mở Tiếng Hàn từ trang Chọn khóa học. Hangeul có thẻ tương tác, quy tắc ghép âm, patchim, bài nhập ký tự và tiến độ theo tài khoản. Nội dung bài đã đăng có từ vựng/flashcard, audio URL hoặc phát âm trình duyệt, bài đọc, ngữ pháp, hội thoại, viết và câu hỏi trắc nghiệm. Sổ từ, tiến độ, lượt kiểm tra và kim cương được lưu riêng trong các bảng Hàn.

Với Quyển 2 và Quyển 3, giao diện đọc bài hiển thị các khối giàu cấu trúc (mục tiêu, trường thông tin, ví dụ, hội thoại, danh sách, kịch bản nghe, luyện nói, phát âm, văn hóa, đề viết có tiêu chí). Mục nghe có nút phát bằng giọng đọc của thiết bị khi trình duyệt hỗ trợ và hiển thị minh bạch thông báo chưa có tệp thu âm riêng.

Âm đọc tự động dùng giọng `ko-KR` của thiết bị nếu trình duyệt cung cấp. Audio bài học có thể khai báo `audio_url`. Cần bổ sung audio đã được duyệt để có giọng thu âm ổn định trên mọi thiết bị.

## Trạng thái nội dung

`outline` là mục lục; `draft` là nội dung đang soạn; `review` chờ duyệt; `published` học sinh được mở; `archived` đã ẩn. Không nhập nội dung sách chưa được cấp phép và không coi khung 90 bài là nội dung nguyên bản của giáo trình.

## Pilot biên soạn câu hỏi

Sau migration `056_korean`, admin có thể mở phần “Biên soạn câu hỏi theo batch”. Pilot có 36 câu Hangeul. Bài 1 có 100 bản nháp ứng viên theo phân bổ 30 từ vựng, 20 ngữ pháp, 15 đọc, 15 nghe, 10 hội thoại và 10 tổng hợp; hiện 85 câu đủ điều kiện duyệt và 15 câu nghe bị chặn vì chưa có audio. Các câu là nội dung biên soạn mới; không phải câu hỏi TOPIK chính thức.

Batch được lưu cùng con trỏ, số câu trùng, dấu vết thao tác và trạng thái. Lô tối đa 25 câu mỗi lượt; admin có thể tiếp tục lô dở, xem câu/đáp án/giải thích, duyệt, từ chối hoặc xuất bản sau khi duyệt. Câu trùng bị chặn theo hash phạm vi+nội dung. Không có lệnh gọi AI trả phí trong pilot. Yêu cầu 100 câu cho Hangeul chỉ tạo 36 câu hợp lệ và ghi trạng thái `partial` thay vì lặp mẫu để đủ số.

Các câu nghe pilot có kịch bản lời đọc, nhưng chưa có audio được đính kèm và giao diện học sinh chưa phát kịch bản này. Bộ kiểm tra loại 15 câu nghe khỏi batch có thể duyệt; cần bổ sung và duyệt audio trước khi tính chúng là câu nghe hoàn thiện.

Migration, pilot và nội dung sáu quyển đã được nạp vào schema Supabase `ttnava_stage`: cả 6 quyển đều có 15/15 bài xuất bản. Tổng đã xuất bản cho 6 quyển là 9.869 mục: 2.001 mục từ vựng, 183 điểm ngữ pháp, 121 hội thoại, 302 mục đọc, 120 đề viết và 7.142 câu quiz đã duyệt/xuất bản (trong đó Quyển 3 chiếm 2.504 mục / 1.655 câu, Quyển 2 chiếm 2.519 mục / 1.758 câu; 420 mục placeholder cũ của Quyển 2 và 420 mục placeholder cũ của Quyển 3 đang `archived`). Hangeul có 36 câu quiz đã xuất bản. Câu hỏi quiz được chấm ngay từng câu, có đáp án và giải thích sau khi trả lời. Phát âm nghe/nói dùng giọng `ko-KR` của thiết bị; chưa có file thu âm riêng cho từng bài, kể cả 30 kịch bản nghe của Quyển 2 và 30 kịch bản nghe của Quyển 3.
