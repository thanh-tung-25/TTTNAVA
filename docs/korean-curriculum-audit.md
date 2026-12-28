# Báo cáo kiểm toán chương trình tiếng Hàn với bộ 6 cuốn MCBooks

Ngày bắt đầu rà soát: 27/12/2026

Cập nhật hoàn tất biên soạn Quyển 2: 28/12/2026

## 1. Phạm vi và nguyên tắc

- **Chuẩn đối chiếu:** bộ *Tiếng Hàn Tổng Hợp Dành Cho Người Việt Nam* (MCBooks, bản màu/phiên bản 2025), gồm 6 giáo trình và 6 sách bài tập đi kèm.
- **Phạm vi hiện tại:** Quyển 1 – Sơ cấp 1 (giữ nguyên, không sửa) và Quyển 2 – Sơ cấp 2 (đã biên soạn mới hoàn toàn cho TTTNAVA).
- **Trạng thái thay đổi:** đợt 28/12/2026 chỉ cập nhật nội dung Quyển 2 và 3 tiêu đề hiển thị của Quyển 2 trong database local `kids_learning` và Supabase `ttnava_stage`. Quyển 1, Quyển 3–6, Hangeul, Tiếng Trung, tài khoản, phân quyền, tiến độ, kết quả kiểm tra, ví kim cương và bảng xếp hạng không bị sửa/xóa.
- **Hai mức xác minh:**
  - *Khớp mục lục:* tên bài, thứ tự bài, số lượng bài.
  - *Khớp nội dung sách:* từ vựng, ngữ pháp, nghe – nói – đọc – viết, phát âm, văn hóa, dạng bài tập và độ khó.
- **Nguồn công khai MCBooks:** chỉ dùng để xác minh thông tin thực sự truy cập và kiểm chứng được; không suy đoán nội dung sách từ phần giới thiệu. Với Quyển 2, bộ sách chỉ dùng để định hướng trình độ/chủ đề; nội dung bài do TTTNAVA tự biên soạn, không sao chép nguyên văn và không tuyên bố khớp nội dung chính thức khi chưa có ảnh/PDF bản gốc.
- **Ảnh/PDF do người dùng cung cấp:** dùng làm căn cứ đối chiếu chi tiết từng bài, đặc biệt là từ vựng, ngữ pháp và bài tập.
- **Nguyên tắc biên soạn:** không nhồi thêm từ hoặc câu hỏi chỉ để tăng số lượng; nội dung mở rộng phải được đánh dấu riêng; nội dung phải dùng được cho học sinh, không phải placeholder.

## 2. Nguồn đã ghi nhận

| Nguồn | Loại | Dùng để xác minh | Mức độ chắc chắn |
| --- | --- | --- | --- |
| [MCBooks – Giáo trình Sơ cấp 1](https://mcbooks.vn/san-pham/giao-trinh-tieng-han-tong-hop-danh-cho-nguoi-viet-nam-so-cap-1) | Công khai | Giới thiệu chung, cấu trúc bộ sách | Trung bình |
| [MCBooks – Bài giới thiệu/review Sơ cấp 1](https://shopmcbooks.com/blogs/news/review-sach-giao-trinh-tieng-han-tong-hop-so-cap-1) | Công khai | Bảng mục lục 15 bài, mô tả cấu trúc bài, một số ngữ pháp Bài 1 | Trung bình |
| [Trang thông tin bộ sách](https://tienghantonghop.mcbooks.vn/ver1) | Công khai | Cấu trúc bộ 6 quyển, mô tả thành phần bài học; định hướng trình độ/chủ đề Quyển 2 | Trung bình |
| [Tuvung123 – Từ vựng Sơ cấp 1](https://tuvung123.com/hoc-tieng-han/tu-vung-tieng-han-so-cap-1) | Công khai, thứ cấp | Danh sách từ trọng tâm tham khảo (231 từ/15 bài) | Thấp – trung bình; không thay thế bảng từ gốc |
| Ảnh/PDF Quyển 1 do người dùng cung cấp | Tài liệu gốc | Đối chiếu chi tiết từng bài | Chưa có |
| Ảnh/PDF Quyển 2 do người dùng cung cấp | Tài liệu gốc | Đối chiếu chi tiết từng bài Quyển 2 | Chưa có |
| Bộ nội dung biên soạn mới `backend/src/data/korean-book2/` | Nội bộ TTTNAVA | Kiểm tra cấu trúc, số lượng, tính hợp lệ, trùng lặp, tích hợp | Cao (đối với yêu cầu nội bộ) |

## 3. Bảng kiểm toán Quyển 1 – Sơ cấp 1

Trạng thái mỗi hạng mục: **Đúng / Lệch / Thiếu / Chưa xác minh**.

Quyển 1 **không bị thay đổi** trong đợt cập nhật Quyển 2 ngày 28/12/2026 (vẫn 15 bài, 3.586 mục đã xuất bản, 2.829 câu hỏi). Bảng dưới đây giữ nguyên kết quả rà soát lịch sử ngày 27/12/2026 để theo dõi các hạng mục còn cần tài liệu gốc:

| Hạng mục | Nội dung kiểm tra | Hiện trạng website (rà soát 27/12/2026) | Nguồn đối chiếu | Mức độ chắc chắn | Trạng thái |
| --- | --- | --- | --- | --- | --- |
| Mục lục | Tên bài, thứ tự, số lượng bài | 15 bài đúng thứ tự và chủ đề; tên bài 7, 12, 15 chưa có “(1)”; một vài tên diễn đạt khác nhẹ | Bảng mục lục công khai MCBooks | Trung bình (chờ ảnh/PDF để xác nhận tên chính xác) | **Đúng về thứ tự/số bài; Lệch nhỏ tên bài** |
| Từ vựng | Từ mới, nghĩa, phiên âm, phân bố theo bài | 45–49 từ/bài, xuất từ bộ nội dung nội bộ; nhà phát hành mô tả sách khoảng 15–25 từ mới/bài | Giới thiệu MCBooks + bộ nội bộ; chưa có bảng từ gốc | Thấp (chưa có tài liệu gốc) | **Chưa xác minh** (có dấu hiệu lệch số lượng) |
| Ngữ pháp | Cấu trúc, cách dùng, ví dụ | 1 điểm/bài; nguồn công khai cho thấy Bài 1 có nhiều cấu trúc (입니다, 입니까?, 은/는, …) | Review công khai MCBooks + bộ nội bộ; chưa có đủ danh sách gốc | Trung bình | **Chưa xác minh** (có dấu hiệu thiếu) |
| Nghe | Dạng nghe, nội dung, audio | Chưa có file audio/bài nghe hoàn chỉnh theo sách | Cấu trúc bài theo MCBooks + kiểm tra hệ thống | Cao | **Thiếu** |
| Nói | Hội thoại, tình huống giao tiếp | Có hội thoại mẫu nhưng chưa có hoạt động luyện nói theo bài như sách; chưa đối chiếu tình huống gốc | Cấu trúc bài theo MCBooks + kiểm tra hệ thống | Trung bình | **Thiếu** (nội dung luyện nói theo bài) |
| Đọc | Đoạn văn, câu hỏi đọc hiểu | Có 1 bài đọc/bài do hệ thống sinh; chưa đối chiếu nội dung, câu hỏi, độ khó | Bộ nội bộ; chưa có tài liệu gốc | Thấp | **Chưa xác minh** |
| Viết | Dạng bài và yêu cầu viết | Có 1 đề viết/bài; chưa đối chiếu dạng bài, yêu cầu, tiêu chí | Bộ nội bộ; chưa có tài liệu gốc | Thấp | **Chưa xác minh** |
| Phát âm | Âm, quy tắc và bài luyện | Chưa có mục luyện phát âm theo từng bài; chỉ có phần Hangeul nhập môn | Cấu trúc bài theo MCBooks + kiểm tra hệ thống | Trung bình | **Thiếu** (theo bài) |
| Văn hóa | Chủ đề văn hóa trong từng bài | Chưa có mục văn hóa trong nội dung bài | Cấu trúc bài theo MCBooks + kiểm tra hệ thống | Cao | **Thiếu** |
| Bài tập | Dạng câu hỏi, số lượng và độ khó | Có 20–196 câu quiz/bài từ ngân hàng nội bộ; chưa đối chiếu dạng bài, phạm vi, độ khó với sách/bài tập | Bộ nội bộ; chưa có tài liệu gốc | Thấp | **Chưa xác minh** |

## 4. Ghi chú chi tiết phần mục lục Quyển 1

Bảng mục lục tham chiếu công khai của Quyển 1 (giữ nguyên từ đợt rà soát 27/12/2026):

| Bài | Sách | Website hiện tại | Ghi chú |
| --- | --- | --- | --- |
| 1 | 소개 – Giới thiệu | Giới thiệu | Khớp |
| 2 | 학교 – Trường học | Trường học | Khớp |
| 3 | 일상생활 – Sinh hoạt hàng ngày | Sinh hoạt hằng ngày | Khớp chủ đề |
| 4 | 날짜와 요일 – Ngày và thứ | Ngày và thứ | Khớp |
| 5 | 하루 일과 – Công việc trong ngày | Công việc trong ngày | Khớp |
| 6 | 주말 – Cuối tuần | Cuối tuần | Khớp |
| 7 | 물건 사기 (1) – Mua sắm (1) | Mua sắm | Thiếu “(1)” |
| 8 | 음식 – Thức ăn | Thức ăn | Khớp |
| 9 | 집 – Nhà cửa | Nhà cửa | Khớp |
| 10 | 가족 – Gia đình | Gia đình | Khớp |
| 11 | 날씨 – Thời tiết | Thời tiết | Khớp |
| 12 | 전화 (1) – Điện thoại (1) | Điện thoại | Thiếu “(1)” |
| 13 | 생일 – Sinh nhật | Sinh nhật | Khớp |
| 14 | 취미 – Sở thích | Sở thích | Khớp |
| 15 | 교통 (1) – Giao thông (1) | Giao thông | Thiếu “(1)” |

## 5. Kiểm toán Quyển 2 – Sơ cấp 2 (đã hoàn tất biên soạn nội bộ)

### 5.1. Mục lục và tiêu đề

15 bài giữ đúng thứ tự và tiêu đề yêu cầu, mã `ko-b2-l01`–`ko-b2-l15`:

| Bài | Mã | Tiêu đề hiển thị | Ghi chú |
| ---: | --- | --- | --- |
| 1 | `ko-b2-l01` | Gặp gỡ (만남) | Khớp |
| 2 | `ko-b2-l02` | Hẹn gặp (약속) | Khớp |
| 3 | `ko-b2-l03` | Mua sắm (2) (물건 사기 (2)) | Cập nhật thêm “(2)” |
| 4 | `ko-b2-l04` | Bệnh viện (병원) | Khớp |
| 5 | `ko-b2-l05` | Thư tín (편지) | Khớp |
| 6 | `ko-b2-l06` | Giao thông (2) (교통 (2)) | Cập nhật thêm “(2)” |
| 7 | `ko-b2-l07` | Điện thoại (2) (전화 (2)) | Cập nhật thêm “(2)” |
| 8 | `ko-b2-l08` | Phim ảnh (영화) | Khớp |
| 9 | `ko-b2-l09` | Ngày nghỉ (휴일) | Khớp |
| 10 | `ko-b2-l10` | Ngoại hình (외모) | Khớp |
| 11 | `ko-b2-l11` | Du lịch (여행) | Khớp |
| 12 | `ko-b2-l12` | Nơi công cộng (공공장소) | Khớp |
| 13 | `ko-b2-l13` | Đô thị (도시) | Khớp |
| 14 | `ko-b2-l14` | Kế hoạch (계획) | Khớp |
| 15 | `ko-b2-l15` | Cuộc sống tại Hàn Quốc (한국 생활) | Khớp |

Chỉ đúng 3 tiêu đề Quyển 2 được thay đổi so với placeholder cũ; không đổi tên/thứ tự bài khác và không thay đổi tiêu đề Quyển 1.

### 5.2. Bảng kiểm toán hạng mục Quyển 2

| Hạng mục | Yêu cầu | Kết quả nội bộ | Trạng thái so với yêu cầu nội bộ | Đối chiếu sách gốc |
| --- | --- | --- | --- | --- |
| Mục lục | 15 bài đúng thứ tự/tên; chỉ 3 tiêu đề “(2)” | 15/15 bài đúng; 3 tiêu đề cập nhật | **Đạt** | Chưa có bản gốc để đối chiếu chi tiết |
| Giới thiệu bài | 1 phần/bài | 15/15 phần, có mục tiêu, kỹ năng, trọng tâm, điểm cần nhớ | **Đạt** | Tự biên soạn |
| Từ vựng | 25–40 từ trọng tâm + từ mở rộng riêng, đủ trường | 445 từ trọng tâm (25–32/bài) + 76 từ mở rộng (5–6/bài) = 521 mục | **Đạt** | Tự biên soạn; chưa xác minh khớp sách |
| Ngữ pháp | 3–5 điểm/bài; công thức, nghĩa, chia, dùng, điều kiện, ngoại lệ, ví dụ, lỗi, luyện tập | 60 điểm (4/bài), đủ trường; 54 tiêu đề duy nhất | **Đạt** (có ôn xoay vòng 6 tiêu đề) | Tự biên soạn; chưa xác minh khớp sách |
| Hội thoại | ≥2 đoạn/bài | 30 đoạn (2/bài) | **Đạt** | Tự biên soạn |
| Nghe | ≥2 kịch bản/bài; trung thực về audio | 30 kịch bản (2/bài); `audio_url` trống, `audio_status` nêu rõ chưa có bản thu | **Đạt phần kịch bản; thiếu audio thu âm** | Chưa có audio gốc |
| Nói | Tình huống, mẫu, hỏi–đáp, đóng vai, phản xạ, tự đánh giá | 15 khối (1/bài), đủ thành phần + 15 câu nhóm `speaking` | **Đạt** | Tự biên soạn |
| Đọc | ≥2 bài đọc/bài | 30 bài đọc chính (2/bài) + các khối rich khác | **Đạt** | Tự biên soạn |
| Viết | ≥2 đề/bài; hướng dẫn, mẫu, tiêu chí | 30 đề (2/bài), đủ hướng dẫn, bài mẫu, tiêu chí + 15 câu nhóm `writing` | **Đạt** | Tự biên soạn |
| Phát âm | 1 phần/bài: quy tắc, lỗi, luyện tập | 15 phần (1/bài) + 47 câu nhóm `pronunciation` | **Đạt** | Tự biên soạn |
| Văn hóa | 1 phần/bài: kiến thức, mẹo giao tiếp | 15 phần (1/bài) + 45 câu nhóm `culture` | **Đạt** | Tự biên soạn |
| Câu hỏi | ≥100 câu hợp lệ/bài, đủ 12 nhóm, không trùng/placeholder/mơ hồ | 112–125 câu/bài; tổng 1.758 câu; 12/12 nhóm mỗi bài | **Đạt** | Tự biên soạn |
| Audio | Không tuyên bố có audio khi chưa tích hợp | Không có file thu âm; giao diện ghi rõ chỉ dùng giọng đọc thiết bị nếu có | **Trung thực** | **Thiếu audio thu âm** |

### 5.3. Khối lượng theo từng bài

| Bài | Từ trọng tâm | Từ mở rộng | Tổng từ | Ngữ pháp | Hội thoại | Kịch bản nghe | Bài đọc chính | Đề viết | Câu hỏi |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 30 | 6 | 36 | 4 | 2 | 2 | 2 | 2 | 117 |
| 2 | 32 | 5 | 37 | 4 | 2 | 2 | 2 | 2 | 118 |
| 3 | 28 | 5 | 33 | 4 | 2 | 2 | 2 | 2 | 115 |
| 4 | 29 | 5 | 34 | 4 | 2 | 2 | 2 | 2 | 116 |
| 5 | 29 | 5 | 34 | 4 | 2 | 2 | 2 | 2 | 116 |
| 6 | 31 | 5 | 36 | 4 | 2 | 2 | 2 | 2 | 118 |
| 7 | 25 | 5 | 30 | 4 | 2 | 2 | 2 | 2 | 112 |
| 8 | 29 | 5 | 34 | 4 | 2 | 2 | 2 | 2 | 116 |
| 9 | 28 | 5 | 33 | 4 | 2 | 2 | 2 | 2 | 115 |
| 10 | 30 | 5 | 35 | 4 | 2 | 2 | 2 | 2 | 117 |
| 11 | 29 | 5 | 34 | 4 | 2 | 2 | 2 | 2 | 117 |
| 12 | 31 | 5 | 36 | 4 | 2 | 2 | 2 | 2 | 118 |
| 13 | 30 | 5 | 35 | 4 | 2 | 2 | 2 | 2 | 117 |
| 14 | 32 | 5 | 37 | 4 | 2 | 2 | 2 | 2 | 121 |
| 15 | 32 | 5 | 37 | 4 | 2 | 2 | 2 | 2 | 125 |
| **Tổng** | **445** | **76** | **521** | **60** | **30** | **30** | **30** | **30** | **1.758** |

Ngoài ra mỗi bài có 1 phần giới thiệu, 1 khối luyện nói, 1 phần phát âm, 1 phần văn hóa; các mục này được lưu dưới loại `reading` với `section` tương ứng và `rich: true`, nên tổng mục loại `reading` là 120 (8 mục/bài). Tổng mục nội dung Quyển 2 là 2.519.

### 5.4. Phân bố câu hỏi theo nhóm

| Nhóm | Số câu | Nhóm | Số câu |
| --- | ---: | --- | ---: |
| `vocabulary` | 579 | `culture` | 45 |
| `grammar` | 480 | `translation` | 60 |
| `conversation` | 155 | `situation` | 43 |
| `reading` | 122 | `integrated` | 47 |
| `listening` | 150 | `speaking` | 15 |
| `pronunciation` | 47 | `writing` | 15 |

Tất cả 1.758 câu là dạng `choice`, 4 phương án duy nhất, có đúng 1 đáp án `accepted`, có giải thích, nhóm, kỹ năng, độ khó, điểm, `approved: true`, không có câu trùng/placeholder theo bộ kiểm tra tự động. Nhóm `speaking` và `writing` trong ngân hàng quiz dùng dạng chọn phương án/phản hồi đúng (`speaking_response`, `writing_task`), không phải chấm tự luận tự động.

### 5.5. Ghi chú ôn xoay vòng ngữ pháp

Có 60 điểm ngữ pháp nhưng 54 tiêu đề duy nhất. 6 tiêu đề lặp lại ở hai bài:

- `V-(으)ㄹ 때`: bài 1, bài 5
- `V-기로 하다`: bài 2, bài 9
- `V-(으)려고 하다`: bài 2, bài 9
- `N(이)나`: bài 2, bài 11
- `V-아/어 보다`: bài 3, bài 8
- `V-게 되다`: bài 4, bài 9

Đây là chủ ý ôn xoay vòng (spiral review) với ví dụ, ngữ cảnh và câu hỏi khác nhau; không tính là 60 cấu trúc mới hoàn toàn. Cặp gần nhau `V-(으)ㄴ 적이 있다` (bài 3) và `V-(으)ㄴ 적이 있다/없다` (bài 8) được ghi nhận là cùng họ cấu trúc trải nghiệm. Nếu sau này áp dụng chính sách “không lặp tiêu đề ngữ pháp”, cần soạn thay thế riêng và kiểm tra lại ngân hàng câu hỏi.

## 6. Tích hợp, cập nhật dữ liệu và kiểm thử

### 6.1. Tệp và luồng tích hợp

- Nội dung: `backend/src/data/korean-book2/` (`lesson-01.js`–`lesson-15.js`, `shared.js`, `compact.js`, `extras.js`, `index.js`).
- Ghép nội dung: `backend/src/data/korean-course-content.js`; danh mục: `backend/src/data/korean-curriculum.js`.
- Script cập nhật riêng Quyển 2: `backend/scripts/update-korean-book2.mjs` (mặc định dry-run; chỉ ghi khi có `--apply --target=local|stage`; có kiểm tra môi trường, transaction, lưu trữ dòng cũ, idempotent).
- Giao diện: `frontend/pages/student/korean/script.js` (`renderRichRead`, `renderRichWriting`, chỉ dùng khi `data.rich`) và `frontend/pages/student/korean/style.css`.
- Kiểm thử: `backend/tests/korean-curriculum.node-test.mjs` (bổ sung kiểm tra Quyển 2 và cô lập Quyển 1).

### 6.2. Phạm vi dữ liệu đã cập nhật

- **Local `kids_learning`:** lưu trữ 420 mục Quyển 2 placeholder cũ (`archived`), thêm 2.519 mục biên soạn mới (`published`, `scope_key='ko-book2-authored-v1'`), cập nhật 3 tiêu đề; Quyển 1 giữ 3.586 mục.
- **Stage `ttnava_stage`:** tương tự local: 420 mục cũ `archived`, 2.519 mục biên soạn mới `published`, 3 tiêu đề cập nhật. Quyển 1 giữ nguyên 15 bài / 3.586 mục / 2.829 câu; Quyển 3–6 không đổi (mỗi quyển 15 bài / 420 mục / 300 câu).
- **Tổng 6 quyển trên stage sau cập nhật:** 7.785 mục đã xuất bản = 1.452 từ vựng + 138 ngữ pháp + 106 hội thoại + 197 mục đọc + 105 đề viết + 5.787 câu quiz. Hangeul vẫn 36 câu riêng.
- **Tiến độ hiện có trên stage:** dòng `korean_progress` của học sinh `e4b7ea3c-3a75-4b2a-b189-cf08a354cf3d` tại `ko-b2-l09` (với `last_item` là ID placeholder cũ, `read_items=[]`) được giữ nguyên, không xóa/ghi đè. API/UI chịu được ID cũ khi tải bài; lần lưu tiến độ hợp lệ tiếp theo sẽ ghi đè bằng ID hợp lệ (đã mô phỏng và kiểm tra trên local).
- **Rollback:** các mục Quyển 2 cũ vẫn còn trong DB ở trạng thái `archived`; không có lệnh xóa dữ liệu. Có thể khôi phục placeholder cũ và ẩn/mở lại các dòng theo `scope_key` bằng thao tác DB có kiểm soát nếu cần.

### 6.3. Kết quả kiểm thử

- `node --test tests/korean-curriculum.node-test.mjs tests/korean-question-generator.node-test.mjs`: **12/12 đạt** (bao gồm 15 bài Quyển 2 đúng thứ tự/tên, đủ khối nội dung, 12 nhóm câu hỏi, không trùng/placeholder, cô lập Quyển 1).
- `npx vitest run tests/korean-answers.test.js tests/korean-leaderboard.test.js --config vitest.config.js`: **2 tệp / 9 test đạt** trên `kids_learning_test`, không ảnh hưởng DB ứng dụng local.
- Kiểm tra API local (server `http://localhost:3010`, tài khoản kiểm thử tạm đã xóa sau kiểm tra):
  - Danh mục trả 30 bài level 1 = 15 Quyển 1 + 15 Quyển 2 đúng tiêu đề/số lượng.
  - Cả 15 chi tiết Quyển 2 có ≥8 khối rich, 2 đề viết rich, ≥100 câu hỏi, có `audio_status` minh bạch, không lộ `accepted`/`explanation` trước khi làm bài.
  - Quiz plan đủ 12 nhóm, chia khối hợp lệ; luồng bắt đầu/làm câu/kiểm tra/trả lời đúng–sai/kết thúc đạt.
  - Lưu tiến độ đọc hợp lệ đạt; gửi ID từ vựng vào `read_items` bị từ chối HTTP 400 đúng thiết kế; tiến độ lưu được và cập nhật danh mục.
  - Chi tiết Quyển 1 `ko-b1-l02` vẫn 245 mục, 0 mục `rich`, 0 `book:2`, tiêu đề không đổi.
- Kiểm tra trình duyệt Playwright trên local (desktop 1280px và mobile 390px), tài khoản tạm đã xóa:
  - Đọc `ko-b2-l01`: 16 thẻ, hiển thị đủ mục tiêu, kịch bản nghe, luyện nói, phát âm, văn hóa, đề viết rich; 2 nút phát bằng giọng thiết bị; thông báo chưa có tệp thu âm riêng hiển thị đúng; không tràn ngang; không lỗi console/pageerror.
  - Đánh dấu đã đọc: PUT tiến độ trả 200, thông báo “Đã lưu tiến độ đọc.”, nút chuyển trạng thái đã đọc.
  - Danh mục 30 bài hiển thị đủ, có nút Quiz 20 câu và liên kết Bài đọc; mobile 30 hàng, không tràn ngang.
  - Quiz: tải câu 1/20, có audio câu hỏi, chọn đáp án và kiểm tra hiển thị kết quả/giải thích, nộp sớm hiển thị màn hình hoàn thành/điểm/nút xem lại.
  - Quyển 1 fallback: 3 thẻ, 0 nút rich, 3 nội dung đọc dạng cũ, không lỗi.
  - Mô phỏng tiến độ cũ `ko-b2-l09` trên local: mở bài bình thường (flashcard hiển thị), lưu tiến độ hợp lệ thay `last_item` cũ bằng ID hợp lệ.
  - Tài khoản kiểm thử local và toàn bộ dòng liên quan (profile, enrollment, attempts, progress, daily study, activity sessions, access events) đã được xóa sạch; server local trên cổng 3010 đã dừng.

## 7. Trạng thái audio

- **Không có tệp thu âm riêng** cho Quyển 2 (hoặc Quyển 1) trong đợt này. Cả 30 kịch bản nghe Quyển 2 có `audio_url` rỗng và trường `audio_status`: “Chưa có tệp thu âm riêng; chỉ dùng giọng đọc tiếng Hàn sẵn có của thiết bị nếu trình duyệt hỗ trợ.”
- Giao diện có nút phát kịch bản bằng Web Speech API (`ko-KR`) khi thiết bị/trình duyệt hỗ trợ; chất lượng và sự hiện diện giọng Hàn phụ thuộc thiết bị. Đã kiểm tra sự hiện diện của nút và thông báo, không đánh giá chất lượng âm thanh thực tế.
- Không tuyên bố đã có audio cho đến khi có tệp thu âm được duyệt và gắn `audio_url` thật.

## 8. Việc còn lại và giới hạn

1. **Audio thu âm:** cần bổ sung file audio đã duyệt cho 30 kịch bản nghe Quyển 2 (và các quyển khác nếu muốn đồng bộ), sau đó cập nhật `audio_url` và kiểm thử phát trên thiết bị.
2. **Đối chiếu bản gốc:** chưa có ảnh/PDF Quyển 2 (và Quyển 1) để xác minh nội dung khớp sách; hiện chỉ xác nhận đúng thứ tự/tên/chủ đề theo yêu cầu và chất lượng nội bộ. Không tuyên bố “khớp chính thức MCBooks”.
3. **Ngữ pháp lặp:** 6 tiêu đề lặp có chủ đích và 1 cặp gần nhau cần được ghi nhận khi rà soát học thuật; nếu chính sách yêu cầu 60 cấu trúc không trùng, cần biên soạn thay thế.
4. **Chấm nói/viết trong quiz:** câu `speaking`/`writing` trong ngân hàng quiz là dạng chọn phương án đúng; chưa có chấm phát âm tự động hay chấm tự luận bằng AI. Luồng nộp bài viết hiện có của module vẫn tách riêng.
5. **Triển khai:** thay đổi mã nguồn (backend/frontend/docs) chưa commit/đẩy lên kho và chưa triển khai lên môi trường production; DB stage đã cập nhật nhưng giao diện stage chỉ có hiển thị rich sau khi bản mã nguồn mới được deploy.
6. **Quyển 3–6 và Quyển 1:** ngoài phạm vi đợt này, giữ nguyên; Quyển 3–6 vẫn là nội dung nền hiện có, chưa được biên soạn đầy đủ theo chuẩn Quyển 2.

## 9. Kết luận

Quyển 2 đã được biên soạn mới đầy đủ 15 bài cho TTTNAVA với 2.519 mục nội dung, 521 từ vựng, 60 điểm ngữ pháp, 30 hội thoại, 30 kịch bản nghe, 30 bài đọc chính, 30 đề viết, 15 khối luyện nói, 15 phần phát âm, 15 phần văn hóa, 15 phần giới thiệu và 1.758 câu hỏi thuộc 12 nhóm. Nội dung đã được kiểm tra tự động, kiểm thử API và trình duyệt desktop/mobile, cập nhật lên local và stage mà không làm thay đổi Quyển 1 hay dữ liệu học tập hiện có. Giới hạn lớn nhất còn lại là chưa có audio thu âm riêng và chưa có bản gốc sách để đối chiếu nội dung chuyên sâu.
