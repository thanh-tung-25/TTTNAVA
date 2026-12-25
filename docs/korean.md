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

## Quản trị nội dung

Admin tổng hoặc admin Tiếng Hàn mở `/pages/admin/korean/`. Nội dung bài có thể quản lý ở dạng JSON; các loại mục gồm `vocabulary`, `grammar`, `dialogue`, `reading`, `question` và `writing`. Từ vựng dùng `korean`, `romanization`, `meaning`, `part_of_speech`, `example`, `example_meaning`, `audio_url` và `image_url`. Câu hỏi cần `prompt`, `options`, `accepted`, `type`, `explanation`; câu hỏi phải được admin duyệt trước khi xuất bản.

Import DOCX hỗ trợ section `[TU VUNG]`, `[NGU PHAP]`, `[HOI THOAI]`, `[BAI DOC]`, `[CAU HOI]`. Bảng từ dùng cột phân cách tab hoặc `|`; câu hỏi dùng lựa chọn và đáp án phân cách bằng `;;`. Import chỉ trả bản xem trước để admin sửa, sau đó admin chủ động lưu nháp hoặc duyệt/đăng. Bài viết học sinh gửi được lưu riêng và chờ admin chấm điểm/nhận xét. Word dạng scan và nội dung ảnh không được OCR.

## Học sinh

Học sinh mở Tiếng Hàn từ trang Chọn khóa học. Hangeul có thẻ tương tác, quy tắc ghép âm, patchim, bài nhập ký tự và tiến độ theo tài khoản. Nội dung bài đã đăng có từ vựng/flashcard, audio URL hoặc phát âm trình duyệt, bài đọc, ngữ pháp, hội thoại, viết và câu hỏi trắc nghiệm. Sổ từ, tiến độ, lượt kiểm tra và kim cương được lưu riêng trong các bảng Hàn.

Âm đọc tự động dùng giọng `ko-KR` của thiết bị nếu trình duyệt cung cấp. Audio bài học có thể khai báo `audio_url`. Cần bổ sung audio đã được duyệt để có giọng thu âm ổn định trên mọi thiết bị.

## Trạng thái nội dung

`outline` là mục lục; `draft` là nội dung đang soạn; `review` chờ duyệt; `published` học sinh được mở; `archived` đã ẩn. Không nhập nội dung sách chưa được cấp phép và không coi khung 90 bài là nội dung nguyên bản của giáo trình.
