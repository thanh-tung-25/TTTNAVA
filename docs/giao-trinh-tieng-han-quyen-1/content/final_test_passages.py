# -*- coding: utf-8 -*-
"""Dữ liệu đọc – nghe – viết cho BÀI KIỂM TRA TỔNG HỢP CUỐI GIÁO TRÌNH.

Toàn bộ câu hỏi đều mới, không lấy lại từ ngân hàng câu hỏi 15 bài.
Mỗi câu MC: (prompt_vi, [4 phương án], correct_index, explanation_vi).
"""

READING = [
    {
        "title": "Một ngày của Mai ở Seoul (Bài 1–5)",
        "ko": (
            "안녕하세요? 저는 베트남에서 온 마이예요. 지금 서울에 있어요. "
            "저는 대학교에서 한국어를 공부해요. 학교는 지하철역 옆에 있어요. "
            "아침 일곱 시에 일어나서 아침을 먹고 여덟 시에 학교에 가요. "
            "오전에는 한국어 수업이 있어요. 오후에는 도서관에서 숙제를 해요. "
            "월요일에는 친구 민수 씨를 만나요. 민수 씨는 한국 학생이에요. "
            "우리는 학교 앞 카페에서 커피를 마시고 이야기를 해요. "
            "저녁에는 집에서 한국 음식을 만들어요. 한국 음식은 조금 매워요. "
            "그래서 저는 물을 많이 마셔요. 주말에는 공원에서 운동을 해요. "
            "다음 주 금요일은 제 생일이에요. 그래서 친구들을 집에 초대할 거예요. "
            "한국 생활은 조금 어렵지만 아주 재미있어요."
        ),
        "vi": (
            "Xin chào? Tôi là Mai, đến từ Việt Nam. Hiện tôi đang ở Seoul. "
            "Tôi học tiếng Hàn ở trường đại học. Trường ở cạnh ga tàu điện ngầm. "
            "Bảy giờ sáng tôi thức dậy, ăn sáng rồi tám giờ đi đến trường. "
            "Buổi sáng tôi có tiết tiếng Hàn. Buổi chiều tôi làm bài tập ở thư viện. "
            "Thứ Hai tôi gặp bạn Min-su. Min-su là học sinh Hàn Quốc. "
            "Chúng tôi uống cà phê và trò chuyện ở quán cà phê trước trường. "
            "Buổi tối tôi nấu món ăn Hàn Quốc ở nhà. Món ăn Hàn Quốc hơi cay. "
            "Vì thế tôi uống nhiều nước. Cuối tuần tôi tập thể dục ở công viên. "
            "Thứ Sáu tuần sau là sinh nhật tôi. Vì vậy tôi sẽ mời bạn bè đến nhà. "
            "Cuộc sống ở Hàn Quốc hơi khó khăn nhưng rất thú vị."
        ),
        "questions": [
            ("Mai đến từ quốc gia nào?",
             ["Hàn Quốc", "Việt Nam", "Trung Quốc", "Nhật Bản"], 1,
             "Bài đọc nói: '저는 베트남에서 온 마이예요' — 베트남 là Việt Nam."),
            ("Mai học gì ở trường đại học?",
             ["Tiếng Anh", "Tiếng Hàn", "Kinh tế", "Máy tính"], 1,
             "Bài đọc nói: '저는 대학교에서 한국어를 공부해요' — cô học tiếng Hàn."),
            ("Sáng Mai đến trường lúc mấy giờ?",
             ["Bảy giờ", "Tám giờ", "Chín giờ", "Mười giờ"], 1,
             "Bài đọc nói: '아침 일곱 시에 일어나서 아침을 먹고 여덟 시에 학교에 가요' — tám giờ cô đến trường."),
            ("Buổi chiều Mai làm gì?",
             ["Làm bài tập ở thư viện", "Đi mua sắm với Min-su", "Tập thể dục ở công viên", "Nấu ăn ở nhà"], 0,
             "Bài đọc nói: '오후에는 도서관에서 숙제를 해요' — buổi chiều cô làm bài tập ở thư viện."),
            ("Vì sao Mai uống nhiều nước?",
             ["Vì trời nóng", "Vì cô tập thể dục nhiều", "Vì món ăn Hàn hơi cay", "Vì cô bị ốm"], 2,
             "Bài đọc nói: '한국 음식은 조금 매워요. 그래서 저는 물을 많이 마셔요' — vì món ăn hơi cay nên cô uống nhiều nước."),
        ],
    },
    {
        "title": "Chủ nhật của gia đình Lan (Bài 6–10)",
        "ko": (
            "오늘은 일요일이에요. 저는 가족과 함께 집에서 아침을 먹어요. "
            "우리 가족은 아버지, 어머니, 언니, 남동생, 그리고 저예요. "
            "아침에 어머니께서 김치찌개를 만들어 주세요. 아침을 먹은 후에 우리는 함께 시장에 가요. "
            "시장에서 과일과 생선을 사요. 저는 예쁜 모자를 사고 싶어서 모자 가게에 가요. "
            "모자는 이천 원이에요. 언니는 저보다 키가 크고 아주 다정해요. "
            "언니는 저에게 예쁜 우산을 사 줘요. 시장에 사람이 많아서 조금 피곤해요. "
            "그래서 우리는 집에 와서 짜장면을 먹어요. 오후에는 거실에서 영화를 봐요. "
            "남동생은 소파에서 자요. 저녁에는 가족이 함께 만두를 만들어요. "
            "오늘은 정말 즐거워요."
        ),
        "vi": (
            "Hôm nay là Chủ nhật. Tôi ăn sáng cùng gia đình ở nhà. "
            "Gia đình tôi gồm bố, mẹ, chị gái, em trai và tôi. "
            "Buổi sáng mẹ nấu canh kimchi cho chúng tôi. Sau khi ăn sáng, chúng tôi cùng đi chợ. "
            "Ở chợ chúng tôi mua trái cây và cá. Tôi muốn mua một chiếc mũ đẹp nên đến cửa hàng mũ. "
            "Chiếc mũ giá hai nghìn won. Chị gái cao hơn tôi và rất dịu dàng. "
            "Chị mua cho tôi một chiếc ô đẹp. Chợ có nhiều người nên hơi mệt. "
            "Vì thế chúng tôi về nhà ăn mì tương đen. Buổi chiều chúng tôi xem phim ở phòng khách. "
            "Em trai ngủ trên ghế sofa. Buổi tối cả gia đình cùng làm bánh bao. "
            "Hôm nay thật vui."
        ),
        "questions": [
            ("Gia đình Lan có mấy người?",
             ["Bốn người", "Năm người", "Sáu người", "Bảy người"], 1,
             "Bài đọc liệt kê: bố, mẹ, chị gái, em trai và Lan — tổng cộng năm người."),
            ("Buổi sáng mẹ nấu món gì?",
             ["Canh bánh gạo", "Canh kimchi", "Mì tương đen", "Bánh bao"], 1,
             "Bài đọc nói: '어머니께서 김치찌개를 만들어 주세요' — mẹ nấu canh kimchi (김치찌개)."),
            ("Sau khi ăn sáng, cả nhà đi đâu?",
             ["Đi chợ", "Đi công viên", "Đi xem phim", "Đi thăm ông bà"], 0,
             "Bài đọc nói: '아침을 먹은 후에 우리는 함께 시장에 가요' — sau bữa sáng cả nhà cùng đi chợ."),
            ("Lan mua gì ở chợ?",
             ["Một chiếc mũ", "Một chiếc ô", "Một chiếc áo", "Một đôi giày"], 0,
             "Bài đọc nói Lan muốn mua mũ nên đến cửa hàng mũ: '저는 예쁜 모자를 사고 싶어서 모자 가게에 가요'."),
            ("Buổi chiều gia đình Lan làm gì?",
             ["Đi mua sắm tiếp", "Xem phim ở phòng khách", "Làm bánh bao", "Tập thể dục ở công viên"], 1,
             "Bài đọc nói: '오후에는 거실에서 영화를 봐요' — buổi chiều họ xem phim ở phòng khách."),
        ],
    },
    {
        "title": "Sinh nhật của Ji-su (Bài 11–15)",
        "ko": (
            "오늘은 토요일이에요. 아침에 눈이 와서 날씨가 아주 추워요. "
            "저는 따뜻한 코트를 입고 집을 나와요. 오늘은 친구 지수의 생일이에요. "
            "그래서 저는 지하철을 타고 지수 집에 가요. 지수 집은 역에서 가까워서 걸어서 오 분쯤 걸려요. "
            "지수는 음악 듣는 것을 좋아해요. 그래서 저는 지수에게 음악 CD를 선물해요. "
            "지수 집에는 친구가 다섯 명쯤 있어요. 우리는 케이크를 먹고 생일 축하 노래를 불러요. "
            "그다음에 우리는 같이 노래방에 가요. 저는 노래를 잘 못하지만 노래방에 가는 것이 재미있어요. "
            "오후에 우리는 버스를 타고 영화관에 가요. 비가 와서 사람이 많아요. "
            "그래서 우리는 영화를 보고 집에 일찍 와요. 오늘은 조금 피곤하지만 정말 행복해요."
        ),
        "vi": (
            "Hôm nay là thứ Bảy. Buổi sáng trời có tuyết nên thời tiết rất lạnh. "
            "Tôi mặc áo khoác ấm rồi ra khỏi nhà. Hôm nay là sinh nhật bạn Ji-su. "
            "Vì thế tôi đi tàu điện ngầm đến nhà Ji-su. Nhà Ji-su gần ga nên đi bộ khoảng năm phút là tới. "
            "Ji-su thích nghe nhạc. Vì vậy tôi tặng Ji-su một đĩa nhạc. "
            "Ở nhà Ji-su có khoảng năm người bạn. Chúng tôi ăn bánh kem và hát bài chúc mừng sinh nhật. "
            "Sau đó chúng tôi cùng đi phòng karaoke. Tôi hát không giỏi nhưng đi karaoke rất vui. "
            "Buổi chiều chúng tôi đi xe buýt đến rạp chiếu phim. Vì trời mưa nên có nhiều người. "
            "Vì thế chúng tôi xem phim rồi về nhà sớm. Hôm nay hơi mệt nhưng thật hạnh phúc."
        ),
        "questions": [
            ("Thời tiết buổi sáng hôm đó thế nào?",
             ["Có tuyết và rất lạnh", "Nắng và nóng", "Gió mạnh nhưng ấm", "Mưa và oi bức"], 0,
             "Bài đọc nói: '아침에 눈이 와서 날씨가 아주 추워요' — buổi sáng có tuyết nên rất lạnh."),
            ("Người viết đi đến nhà Ji-su bằng phương tiện gì?",
             ["Xe buýt", "Tàu điện ngầm", "Taxi", "Đi bộ suốt quãng đường"], 1,
             "Bài đọc nói: '저는 지하철을 타고 지수 집에 가요' — cô đi tàu điện ngầm đến nhà Ji-su."),
            ("Người viết tặng Ji-su món quà gì?",
             ["Một chiếc áo khoác", "Một đĩa nhạc", "Một chiếc bánh kem", "Một bó hoa"], 1,
             "Bài đọc nói: '저는 지수에게 음악 CD를 선물해요' — cô tặng Ji-su một đĩa nhạc (CD)."),
            ("Sau khi ăn bánh và hát chúc mừng sinh nhật, họ đi đâu?",
             ["Đi xem phim", "Đi phòng karaoke", "Đi nhà sách", "Đi công viên"], 1,
             "Bài đọc nói: '그다음에 우리는 같이 노래방에 가요' — sau đó họ cùng đi phòng karaoke."),
            ("Buổi chiều họ đi xem phim bằng gì?",
             ["Tàu điện ngầm", "Đi bộ", "Xe buýt", "Xe đạp"], 2,
             "Bài đọc nói: '오후에 우리는 버스를 타고 영화관에 가요' — họ đi xe buýt đến rạp chiếu phim."),
        ],
    },
]

LISTENING = [
    {
        "title": "Làm quen ở trường (Bài 1–5)",
        "script": [
            "남자: 안녕하세요? 저는 응우옌 민이에요.",
            "여자: 안녕하세요? 저는 김소연이에요. 만나서 반가워요.",
            "남자: 소연 씨는 학생이에요?",
            "여자: 아니요, 저는 회사원이에요. 민 씨는 어디에 살아요?",
            "남자: 저는 학교 기숙사에 살아요. 저는 한국어를 공부해요.",
            "여자: 아, 그래요? 수업이 몇 시에 있어요?",
            "남자: 오전 아홉 시에 있어요. 수업 후에 도서관에 가요.",
            "여자: 그럼 내일 학교 앞에서 같이 점심을 먹어요.",
        ],
        "translation": [
            "Nam: Xin chào? Tôi là Nguyễn Minh.",
            "Nữ: Xin chào? Tôi là Kim So-yeon. Rất vui được gặp bạn.",
            "Nam: So-yeon là học sinh à?",
            "Nữ: Không, tôi là nhân viên công ty. Minh sống ở đâu?",
            "Nam: Tôi sống ở ký túc xá của trường. Tôi đang học tiếng Hàn.",
            "Nữ: À, vậy à? Lớp học lúc mấy giờ?",
            "Nam: Chín giờ sáng. Sau giờ học tôi đi thư viện.",
            "Nữ: Vậy ngày mai chúng ta cùng ăn trưa trước trường nhé.",
        ],
        "questions": [
            ("Người nam giới thiệu tên là gì?",
             ["Kim Min-su", "Nguyễn Minh", "Kim So-yeon", "Nguyễn Mai"], 1,
             "Nam nói: '저는 응우옌 민이에요' — Nguyễn Minh."),
            ("Cô Kim So-yeon làm nghề gì?",
             ["Học sinh", "Giáo viên", "Nhân viên công ty", "Bác sĩ"], 2,
             "Cô nói: '아니요, 저는 회사원이에요' — cô là nhân viên công ty, không phải học sinh."),
            ("Người nam sống ở đâu?",
             ["Ký túc xá của trường", "Căn hộ gần ga", "Nhà bố mẹ", "Khách sạn"], 0,
             "Anh nói: '저는 학교 기숙사에 살아요' — anh sống ở ký túc xá của trường."),
            ("Lớp học của người nam bắt đầu lúc mấy giờ?",
             ["Bảy giờ sáng", "Tám giờ sáng", "Chín giờ sáng", "Mười giờ sáng"], 2,
             "Anh nói: '오전 아홉 시에 있어요' — lớp học lúc chín giờ sáng."),
            ("Hai người hẹn nhau làm gì vào ngày mai?",
             ["Đi thư viện cùng nhau", "Ăn tối ở nhà So-yeon", "Ăn trưa trước trường", "Đi mua sách"], 2,
             "Cô nói: '내일 학교 앞에서 같이 점심을 먹어요' — ngày mai cùng ăn trưa trước trường."),
        ],
    },
    {
        "title": "Mua trái cây ở chợ (Bài 6–10)",
        "script": [
            "여자: 어서 오세요. 무엇을 찾으세요?",
            "남자: 사과와 바나나 있어요?",
            "여자: 네, 사과는 한 개에 천 원이고 바나나는 한 다발에 삼천 원이에요.",
            "남자: 그럼 사과 세 개와 바나나 한 다발을 주세요.",
            "여자: 모두 육천 원이에요. 봉투가 필요하세요?",
            "남자: 아니요, 괜찮아요. 집에서 가족과 같이 먹을 거예요.",
            "여자: 감사합니다. 안녕히 가세요.",
            "남자: 안녕히 계세요.",
        ],
        "translation": [
            "Nữ: Chào mừng quý khách. Quý khách tìm gì ạ?",
            "Nam: Có táo và chuối không?",
            "Nữ: Vâng, táo một nghìn won một quả, chuối ba nghìn won một nải.",
            "Nam: Vậy cho tôi ba quả táo và một nải chuối.",
            "Nữ: Tất cả sáu nghìn won ạ. Quý khách có cần túi không?",
            "Nam: Không, không cần đâu. Tôi sẽ mang về ăn cùng gia đình ở nhà.",
            "Nữ: Cảm ơn. Chúc quý khách đi đường vui vẻ.",
            "Nam: Chúc cô ở lại vui vẻ.",
        ],
        "questions": [
            ("Cuộc hội thoại có thể đang diễn ra ở đâu?",
             ["Quầy trái cây ở chợ", "Hiệu sách", "Phòng khám", "Ngân hàng"], 0,
             "Họ hỏi mua táo và chuối, hỏi giá từng loại và tổng tiền — là quầy bán trái cây ở chợ."),
            ("Một quả táo giá bao nhiêu?",
             ["Một nghìn won", "Ba nghìn won", "Sáu nghìn won", "Mười nghìn won"], 0,
             "Người nữ nói: '사과는 한 개에 천 원이고' — một quả táo giá một nghìn won."),
            ("Người nam mua những gì?",
             ["Ba quả táo và một nải chuối", "Một quả táo và ba nải chuối", "Ba quả táo và ba nải chuối", "Hai quả táo và một nải chuối"], 0,
             "Anh nói: '사과 세 개와 바나나 한 다발을 주세요' — ba quả táo và một nải chuối."),
            ("Người nam phải trả bao nhiêu tiền?",
             ["Ba nghìn won", "Bốn nghìn won", "Sáu nghìn won", "Chín nghìn won"], 2,
             "Người nữ nói: '모두 육천 원이에요' — tổng cộng sáu nghìn won."),
            ("Người nam định làm gì với trái cây?",
             ["Tặng bạn", "Mang về ăn cùng gia đình ở nhà", "Bán lại cho người khác", "Để dành đến ngày mai"], 1,
             "Anh nói: '집에서 가족과 같이 먹을 거예요' — anh sẽ ăn cùng gia đình ở nhà."),
        ],
    },
    {
        "title": "Điện thoại mời dự sinh nhật (Bài 11–15)",
        "script": [
            "남자: 여보세요? 지수 씨, 저 민수예요.",
            "여자: 아, 민수 씨! 무슨 일이에요?",
            "남자: 내일 저녁에 시간이 있어요? 내일이 제 생일이에요.",
            "여자: 정말요? 축하해요! 내일 저녁에 시간이 있어요. 파티는 몇 시에 시작해요?",
            "남자: 일곱 시에 우리 집에서 해요. 우리 집에 오려면 지하철 삼 호선을 타고 학교 역에서 내리세요.",
            "여자: 알겠어요. 제가 케이크를 살 거예요. 내일 비가 와요. 그래서 우산도 가지고 갈 거예요.",
            "남자: 좋아요. 그럼 내일 봐요!",
            "여자: 네, 내일 봐요!",
        ],
        "translation": [
            "Nam: Alo? Ji-su, mình là Min-su đây.",
            "Nữ: À, Min-su! Có chuyện gì vậy?",
            "Nam: Tối mai bạn có thời gian không? Mai là sinh nhật mình.",
            "Nữ: Thật à? Chúc mừng nhé! Tối mai mình rảnh. Bữa tiệc bắt đầu lúc mấy giờ?",
            "Nam: Bảy giờ, tại nhà mình. Muốn đến nhà mình thì đi tàu điện ngầm tuyến 3 rồi xuống ga trường học nhé.",
            "Nữ: Mình biết rồi. Mình sẽ mua bánh kem. Ngày mai trời mưa. Vì thế mình cũng sẽ mang theo ô.",
            "Nam: Hay quá. Vậy mai gặp nhé!",
            "Nữ: Vâng, mai gặp nhé!",
        ],
        "questions": [
            ("Người nam gọi điện cho Ji-su để làm gì?",
             ["Rủ đi xem phim", "Mời đến tiệc sinh nhật của mình", "Hỏi bài tập", "Hỏi thời tiết ngày mai"], 1,
             "Anh nói: '내일이 제 생일이에요' và mời cô đến tiệc sinh nhật của mình vào tối mai."),
            ("Bữa tiệc sinh nhật diễn ra khi nào?",
             ["Tối nay lúc bảy giờ", "Tối mai lúc bảy giờ", "Sáng mai lúc bảy giờ", "Tối mai lúc mười giờ"], 1,
             "Anh nói: '내일 저녁에 시간이 있어요?' và '일곱 시에 우리 집에서 해요' — tối mai lúc bảy giờ."),
            ("Bữa tiệc được tổ chức ở đâu?",
             ["Nhà Ji-su", "Nhà Min-su", "Trường học", "Nhà hàng gần ga"], 1,
             "Anh nói: '우리 집에서 해요' — tổ chức tại nhà Min-su (người nam)."),
            ("Muốn đến nhà Min-su thì đi tàu điện ngầm tuyến mấy và xuống ga nào?",
             ["Tuyến 2, xuống ga trường học", "Tuyến 3, xuống ga trường học", "Tuyến 3, xuống ga nhà thờ", "Tuyến 5, xuống ga trung tâm"], 1,
             "Anh nói: '지하철 삼 호선을 타고 학교 역에서 내리세요' — tuyến 3, xuống ga trường học."),
            ("Ji-su nói cô sẽ mang những gì đến?",
             ["Bánh kem và ô", "Nước hoa quả và bánh kem", "Áo khoác và ô", "Hoa và nến"], 0,
             "Cô nói: '제가 케이크를 살 거예요' và '우산도 가지고 갈 거예요' — bánh kem và ô."),
        ],
    },
]

WRITING_TASKS = [
    {
        "prompt": (
            "Viết một đoạn văn tiếng Hàn khoảng 60–80 từ (6–9 câu) giới thiệu bản thân và sinh hoạt hằng ngày "
            "(ôn tập Bài 1–7). Yêu cầu: (1) tên, quốc tịch, nghề nghiệp hoặc trường đang học; "
            "(2) nơi ở và một địa điểm quen thuộc; (3) lịch trình buổi sáng và một hoạt động buổi chiều/tối; "
            "(4) một kế hoạch cuối tuần (mua sắm, ăn uống, gặp bạn…)."
        ),
        "suggested_vocab": ["이름", "베트남", "학생", "회사원", "학교", "아침", "일어나다", "도서관", "시장", "주말", "사다", "먹다"],
        "suggested_grammar": ["N이에요/예요", "N은/는", "N을/를", "N에 가다", "V-아요/어요", "V-고", "V-(으)ㄹ 거예요"],
        "sample_ko": (
            "안녕하세요? 제 이름은 Hoa예요. 저는 베트남에서 왔어요. 저는 학생이에요. "
            "지금 하노이에 살아요. 우리 학교는 시장 옆에 있어요. "
            "아침 일곱 시에 일어나서 밥을 먹고 학교에 가요. 오후에는 도서관에서 친구와 공부해요. "
            "주말에는 언니랑 같이 시장에 가서 과일을 사요. 그리고 카페에서 커피를 마셔요. "
            "다음 주 토요일에는 친구를 만날 거예요."
        ),
        "sample_vi": (
            "Xin chào? Tên tôi là Hoa. Tôi đến từ Việt Nam. Tôi là học sinh. "
            "Hiện tôi sống ở Hà Nội. Trường tôi ở cạnh chợ. "
            "Bảy giờ sáng tôi thức dậy, ăn cơm rồi đi học. Buổi chiều tôi học cùng bạn ở thư viện. "
            "Cuối tuần tôi cùng chị gái đi chợ mua trái cây. Sau đó chúng tôi uống cà phê ở quán cà phê. "
            "Thứ Bảy tuần sau tôi sẽ gặp bạn."
        ),
        "rubric": [
            "Giới thiệu tên, quốc tịch, nghề nghiệp/trường học rõ ràng (2đ)",
            "Nêu nơi ở và ít nhất một địa điểm quen thuộc (1đ)",
            "Trình bày lịch trình buổi sáng và một hoạt động khác (2đ)",
            "Nêu kế hoạch cuối tuần bằng -(으)ㄹ 거예요 hoặc hiện tại phù hợp (2đ)",
            "Dùng đúng tiểu từ, chia động từ; chính tả và trình bày (3đ)",
        ],
        "points": 10,
    },
    {
        "prompt": (
            "Viết một đoạn văn tiếng Hàn khoảng 60–80 từ (6–9 câu) kể kế hoạch cuối tuần của em "
            "(ôn tập Bài 8–15). Yêu cầu: (1) thời tiết cuối tuần và đồ mang theo; "
            "(2) một việc liên quan đến gia đình hoặc sinh nhật (món ăn, quà, lời chúc); "
            "(3) cách di chuyển đến nơi đó; (4) một hoạt động sở thích và kế hoạch gọi điện/nhắn tin cho bạn."
        ),
        "suggested_vocab": ["주말", "날씨", "비", "우산", "가족", "생일", "선물", "지하철", "버스", "취미", "전화하다", "친구"],
        "suggested_grammar": ["V-고 싶다", "V-(으)ㄹ 거예요", "V-(으)ㄹ 때", "V-(으)려고", "N에서 N까지", "V-(으)ㄹ 수 있다"],
        "sample_ko": (
            "이번 주말에는 비가 와요. 그래서 우산을 가지고 갈 거예요. "
            "토요일은 어머니 생신이에요. 저는 가족과 함께 집에서 저녁을 먹을 거예요. "
            "어머니께 드릴 꽃을 사려고 시장에 갈 거예요. 그리고 케이크를 만들 거예요. "
            "저녁에 우리 집에서 학교까지 지하철로 이십 분쯤 걸려요. "
            "저는 음악 듣는 것을 좋아해서 기차 안에서 음악을 들을 거예요. "
            "일요일에는 친구에게 전화해서 같이 영화를 볼 거예요."
        ),
        "sample_vi": (
            "Cuối tuần này trời mưa. Vì thế tôi sẽ mang theo ô. "
            "Thứ Bảy là sinh nhật mẹ. Tôi sẽ ăn tối cùng gia đình ở nhà. "
            "Tôi sẽ đi chợ để mua hoa tặng mẹ. Và tôi sẽ làm bánh kem. "
            "Buổi tối đi từ nhà tôi đến trường bằng tàu điện ngầm mất khoảng hai mươi phút. "
            "Tôi thích nghe nhạc nên sẽ nghe nhạc trên tàu. "
            "Chủ nhật tôi sẽ gọi điện cho bạn rồi cùng đi xem phim."
        ),
        "rubric": [
            "Nêu thời tiết và đồ mang theo phù hợp (1.5đ)",
            "Kể được một việc gia đình/sinh nhật rõ ràng (2đ)",
            "Nêu đúng phương tiện và thời gian di chuyển (2đ)",
            "Nêu một hoạt động sở thích và kế hoạch liên lạc với bạn (2đ)",
            "Đa dạng mẫu câu đã học, đúng ngữ pháp, chính tả và trình bày (2.5đ)",
        ],
        "points": 10,
    },
]


def _validate():
    assert len(READING) == 3
    assert len(LISTENING) == 3
    assert len(WRITING_TASKS) == 2
    for r in READING:
        assert len(r["questions"]) == 5
        for q, opts, ans, exp in r["questions"]:
            assert len(opts) == 4 and len(set(opts)) == 4, q
            assert isinstance(ans, int) and 0 <= ans < 4, q
            assert exp.strip()
    for lv in LISTENING:
        assert len(lv["script"]) == len(lv["translation"])
        assert len(lv["questions"]) == 5
        for q, opts, ans, exp in lv["questions"]:
            assert len(opts) == 4 and len(set(opts)) == 4, q
            assert isinstance(ans, int) and 0 <= ans < 4, q
            assert exp.strip()
    for w in WRITING_TASKS:
        assert w["points"] == 10
        assert len(w["rubric"]) == 5
        total = 0.0
        for item in w["rubric"]:
            total += float(item.rsplit("(", 1)[1].replace("đ)", "").replace(")", ""))
        assert abs(total - 10.0) < 1e-6, (w["prompt"][:30], total)


_validate()
