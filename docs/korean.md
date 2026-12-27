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

Nội dung nguyên bản cho 89 bài sau bài pilot được tạo từ `backend/src/data/korean-course-content.js`. Mỗi bài có một điểm ngữ pháp có ví dụ dịch nghĩa, hội thoại, bài đọc, đề viết kèm tiêu chí và 20 câu trắc nghiệm đã duyệt. Quyển 1 (bài 1–15) dùng đầy đủ từ vựng của giáo trình: bài 1 giữ 45 từ pilot, các bài 2–15 có thêm trọn bộ 45 từ của giáo trình xuất bằng `docs/giao-trinh-tieng-han-quyen-1/export_web_vocab.py` ra `backend/src/data/korean-textbook-vocab.js`, nên mỗi bài có 45–49 từ vựng. Riêng 14 bài từ bài 2 đến bài 15 của Quyển 1 dùng thêm ngân hàng 176 câu trắc nghiệm của giáo trình, xuất bằng `docs/giao-trinh-tieng-han-quyen-1/export_web_questions.py` ra `backend/src/data/korean-textbook-questions.js` (bỏ câu điền từ và câu nghe chưa có audio), nên mỗi bài có 196 câu. Năm quyển còn lại mỗi bài có 4 mục từ vựng theo chủ đề. Để xem trước số lượng hoặc nạp vào Supabase `ttnava_stage`:

```powershell
node backend/scripts/seed-korean-full-curriculum.mjs
node backend/scripts/seed-korean-full-curriculum.mjs --apply
```

Lệnh seed giữ nguyên bài 1, không ghi đè nội dung đã có và có thể chạy lại an toàn. Dữ liệu hiện tại đã xuất bản đủ 6 quyển/90 bài; 89 bài mới có 5.546 mục nội dung và 4.244 câu quiz. Mọi bài đều có ít nhất 20 câu trắc nghiệm hợp lệ để mở quiz, tối đa 196 câu/bài ở Quyển 1.

## Quản trị nội dung

Admin tổng hoặc admin Tiếng Hàn mở `/pages/admin/korean/`. Nội dung bài có thể quản lý ở dạng JSON; các loại mục gồm `vocabulary`, `grammar`, `dialogue`, `reading`, `question` và `writing`. Từ vựng dùng `korean`, `romanization`, `meaning`, `part_of_speech`, `example`, `example_meaning`, `audio_url` và `image_url`. Câu hỏi cần `prompt`, `options`, `accepted`, `type`, `explanation`; câu hỏi phải được admin duyệt trước khi xuất bản.

Import DOCX hỗ trợ section `[TU VUNG]`, `[NGU PHAP]`, `[HOI THOAI]`, `[BAI DOC]`, `[CAU HOI]`. Bảng từ dùng cột phân cách tab hoặc `|`; câu hỏi dùng lựa chọn và đáp án phân cách bằng `;;`. Import chỉ trả bản xem trước để admin sửa, sau đó admin chủ động lưu nháp hoặc duyệt/đăng. Bài viết học sinh gửi được lưu riêng và chờ admin chấm điểm/nhận xét. Word dạng scan và nội dung ảnh không được OCR.

## Học sinh

Học sinh mở Tiếng Hàn từ trang Chọn khóa học. Hangeul có thẻ tương tác, quy tắc ghép âm, patchim, bài nhập ký tự và tiến độ theo tài khoản. Nội dung bài đã đăng có từ vựng/flashcard, audio URL hoặc phát âm trình duyệt, bài đọc, ngữ pháp, hội thoại, viết và câu hỏi trắc nghiệm. Sổ từ, tiến độ, lượt kiểm tra và kim cương được lưu riêng trong các bảng Hàn.

Âm đọc tự động dùng giọng `ko-KR` của thiết bị nếu trình duyệt cung cấp. Audio bài học có thể khai báo `audio_url`. Cần bổ sung audio đã được duyệt để có giọng thu âm ổn định trên mọi thiết bị.

## Trạng thái nội dung

`outline` là mục lục; `draft` là nội dung đang soạn; `review` chờ duyệt; `published` học sinh được mở; `archived` đã ẩn. Không nhập nội dung sách chưa được cấp phép và không coi khung 90 bài là nội dung nguyên bản của giáo trình.

## Pilot biên soạn câu hỏi

Sau migration `056_korean`, admin có thể mở phần “Biên soạn câu hỏi theo batch”. Pilot có 36 câu Hangeul. Bài 1 có 100 bản nháp ứng viên theo phân bổ 30 từ vựng, 20 ngữ pháp, 15 đọc, 15 nghe, 10 hội thoại và 10 tổng hợp; hiện 85 câu đủ điều kiện duyệt và 15 câu nghe bị chặn vì chưa có audio. Các câu là nội dung biên soạn mới; không phải câu hỏi TOPIK chính thức.

Batch được lưu cùng con trỏ, số câu trùng, dấu vết thao tác và trạng thái. Lô tối đa 25 câu mỗi lượt; admin có thể tiếp tục lô dở, xem câu/đáp án/giải thích, duyệt, từ chối hoặc xuất bản sau khi duyệt. Câu trùng bị chặn theo hash phạm vi+nội dung. Không có lệnh gọi AI trả phí trong pilot. Yêu cầu 100 câu cho Hangeul chỉ tạo 36 câu hợp lệ và ghi trạng thái `partial` thay vì lặp mẫu để đủ số.

Các câu nghe pilot có kịch bản lời đọc, nhưng chưa có audio được đính kèm và giao diện học sinh chưa phát kịch bản này. Bộ kiểm tra loại 15 câu nghe khỏi batch có thể duyệt; cần bổ sung và duyệt audio trước khi tính chúng là câu nghe hoàn thiện.

Migration, pilot và nội dung sáu quyển đã được nạp vào schema Supabase `ttnava_stage`: cả 6 quyển đều có 15/15 bài xuất bản. Toàn bộ ngân hàng có 991 mục từ vựng, 93 điểm ngữ pháp, 91 hội thoại, 92 bài đọc, 90 đề viết và 4.329 câu quiz đã duyệt/xuất bản. Hangeul có 36 câu quiz đã xuất bản. Câu hỏi quiz được chấm ngay từng câu, có đáp án và giải thích sau khi trả lời. Phát âm nghe/nói dùng giọng `ko-KR` của thiết bị; chưa có file thu âm riêng cho từng bài.
