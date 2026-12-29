/* Curated, lesson-specific vocabulary used to build the six Korean books.
 * Each record is [Hangul, simple romanization, Vietnamese meaning]. */
import { koreanTextbookQuestions } from './korean-textbook-questions.js';
import { koreanTextbookVocabulary } from './korean-textbook-vocab.js';
import { buildBook2LessonContent } from './korean-book2/index.js';
import { buildBook3LessonContent } from './korean-book3/index.js';

const words = [
// Book 1 — Sơ cấp 1
`이름|ireum|tên; 학생|haksaeng|học sinh, sinh viên; 나라|nara|đất nước; 직업|jigeop|nghề nghiệp`,
`학교|hakgyo|trường học; 교실|gyosil|phòng học; 수업|sueop|tiết học; 숙제|sukje|bài tập về nhà`,
`일어나다|ireonada|thức dậy; 씻다|ssitda|rửa, tắm; 먹다|meokda|ăn; 자다|jada|ngủ`,
`오늘|oneul|hôm nay; 내일|naeil|ngày mai; 월요일|woryoil|thứ Hai; 주말|jumal|cuối tuần`,
`아침|achim|buổi sáng; 점심|jeomsim|buổi trưa; 저녁|jeonyeok|buổi tối; 퇴근하다|toegeunhada|tan làm`,
`쉬다|swida|nghỉ ngơi; 산책하다|sanchaekhada|đi dạo; 친구를 만나다|chingureul mannada|gặp bạn; 영화를 보다|yeonghwareul boda|xem phim`,
`가격|gagyeok|giá cả; 얼마|eolma|bao nhiêu; 싸다|ssada|rẻ; 비싸다|bissada|đắt`,
`음식|eumsik|món ăn; 밥|bap|cơm; 물|mul|nước; 맛있다|masitda|ngon`,
`집|jip|nhà; 방|bang|phòng; 부엌|bueok|nhà bếp; 화장실|hwajangsil|nhà vệ sinh`,
`가족|gajok|gia đình; 부모님|bumonim|bố mẹ; 형제자매|hyeongje-jamae|anh chị em; 함께|hamkke|cùng nhau`,
`날씨|nalssi|thời tiết; 맑다|makda|trời quang; 흐리다|heurida|nhiều mây; 춥다|chupda|lạnh`,
`전화하다|jeonhwahada|gọi điện; 문자|munja|tin nhắn; 받다|batda|nhận; 바쁘다|bappeuda|bận`,
`생일|saengil|sinh nhật; 선물|seonmul|quà; 축하하다|chukhahada|chúc mừng; 케이크|keikeu|bánh kem`,
`취미|chwimi|sở thích; 음악|eumak|âm nhạc; 운동|undong|thể thao; 독서|dokseo|đọc sách`,
`교통|gyotong|giao thông; 버스|beoseu|xe buýt; 지하철|jihacheol|tàu điện ngầm; 타다|tada|đi, lên xe`,
// Book 2 — Sơ cấp 2
`만나다|mannada|gặp; 처음|cheoeum|lần đầu; 반갑다|bangapda|vui được gặp; 인사하다|insahada|chào hỏi`,
`약속|yaksok|cuộc hẹn; 시간|sigan|thời gian; 정하다|jeonghada|quyết định; 늦다|neutda|muộn`,
`사다|sada|mua; 팔다|palda|bán; 입어 보다|ibeo boda|thử mặc; 교환하다|gyohwanhada|đổi hàng`,
`병원|byeongwon|bệnh viện; 아프다|apeuda|đau, ốm; 약|yak|thuốc; 진료|jillyo|khám bệnh`,
`편지|pyeonji|thư; 보내다|bonaeda|gửi; 주소|juso|địa chỉ; 우체국|ucheguk|bưu điện`,
`환승|hwanseung|chuyển tuyến; 정류장|jeongnyujang|trạm xe; 내리다|naerida|xuống xe; 길|gil|đường`,
`통화|tonghwa|cuộc gọi; 연락|yeollak|liên lạc; 번호|beonho|số; 끊다|kkeuntta|ngắt máy`,
`영화|yeonghwa|phim; 배우|baeu|diễn viên; 표|pyo|vé; 재미있다|jaemiitda|thú vị`,
`휴가|hyuga|kỳ nghỉ; 여행|yeohaeng|du lịch; 예약하다|yeyakhada|đặt trước; 쉬는 날|swineun nal|ngày nghỉ`,
`외모|oemo|ngoại hình; 키|ki|chiều cao; 짧다|jjalda|ngắn; 닮다|damtta|giống`,
`여행지|yeohaengji|điểm du lịch; 숙소|sukso|chỗ ở; 짐|jim|hành lý; 구경하다|gugyeonghada|tham quan`,
`공공장소|gonggongjangso|nơi công cộng; 도서관|doseogwan|thư viện; 조용하다|joyonghada|yên tĩnh; 지키다|jikida|tuân thủ`,
`도시|dosi|thành phố; 시골|sigol|nông thôn; 복잡하다|bokjaphada|đông đúc; 편리하다|pyeollihada|tiện lợi`,
`계획|gyehoek|kế hoạch; 준비하다|junbihada|chuẩn bị; 먼저|meonjeo|trước tiên; 나중에|najunge|sau đó`,
`생활|saenghwal|cuộc sống; 문화|munhwa|văn hóa; 익숙하다|iksukhada|quen thuộc; 적응하다|jeogeunghada|thích nghi`,
// Book 3 — Trung cấp 3
`전공|jeongong|chuyên ngành; 과제|gwaje|bài tập lớn; 발표|balpyo|thuyết trình; 동아리|dongari|câu lạc bộ`,
`관계|gwangye|mối quan hệ; 친해지다|chinhaejida|trở nên thân; 배려하다|baeryeohada|quan tâm; 약속을 지키다|yaksogeul jikida|giữ lời hứa`,
`건강|geongang|sức khỏe; 증상|jeungsang|triệu chứng; 예방하다|yebanghada|phòng ngừa; 회복하다|hoebokhada|hồi phục`,
`상품|sangpum|sản phẩm; 품질|pumjil|chất lượng; 할인|harin|giảm giá; 환불|hwanbul|hoàn tiền`,
`재료|jaeryo|nguyên liệu; 요리법|yoribeop|cách nấu; 끓이다|kkeurida|đun sôi; 간을 맞추다|ganeul matchuda|nêm vừa vị`,
`은행|eunhaeng|ngân hàng; 계좌|gyejwa|tài khoản; 송금하다|songgeumhada|chuyển tiền; 수수료|susuryo|phí dịch vụ`,
`성격|seonggyeok|tính cách; 꼼꼼하다|kkomkkomhada|tỉ mỉ; 활발하다|hwalbalhada|năng động; 솔직하다|soljikhada|thật thà`,
`실수|silsu|lỗi sơ suất; 원인|wonin|nguyên nhân; 고치다|gochida|sửa; 사과하다|sagwahada|xin lỗi`,
`이사|isa|chuyển nhà; 계약|gyeyak|hợp đồng; 짐을 싸다|jimeul ssada|đóng gói đồ; 이웃|iut|hàng xóm`,
`일정|iljeong|lịch trình; 관광|gwangwang|tham quan; 숙박|sukbak|lưu trú; 현지|hyeonji|địa phương`,
`걱정|geokjeong|lo lắng; 고민|gomin|trăn trở; 해결책|haegyeolchaek|giải pháp; 상담하다|sangdamhada|trao đổi tư vấn`,
`인터넷|inteonet|Internet; 검색하다|geomsaekhada|tìm kiếm; 게시물|gesimul|bài đăng; 개인정보|gaeinjeongbo|thông tin cá nhân`,
`희망|huimang|hy vọng; 꿈|kkum|ước mơ; 목표|mokpyo|mục tiêu; 이루다|iruda|đạt được`,
`줄거리|julgeori|cốt truyện; 장면|jangmyeon|cảnh phim; 감독|gamdok|đạo diễn; 감상평|gamsangpyeong|cảm nhận`,
`예절|yejeol|lễ nghi; 규칙|gyuchik|quy tắc; 존중하다|jonjunghada|tôn trọng; 지키다|jikida|tuân thủ`,
// Book 4 — Trung cấp 4
`유행|yuhaeng|trào lưu; 인기|ingi|độ phổ biến; 퍼지다|peojida|lan rộng; 따라 하다|ttara hada|làm theo`,
`집안일|jibanil|việc nhà; 청소|cheongso|dọn dẹp; 빨래|ppallae|giặt giũ; 나누다|nanuda|chia sẻ`,
`감정|gamjeong|cảm xúc; 표현하다|pyohyeonhada|bày tỏ; 서운하다|seounhada|chạnh lòng; 위로하다|wirohada|an ủi`,
`생활 정보|saenghwal jeongbo|thông tin đời sống; 안내|annae|hướng dẫn; 신청하다|sincheonghada|đăng ký; 이용 방법|iyong bangbeop|cách sử dụng`,
`구직|gujik|tìm việc; 이력서|iryeokseo|sơ yếu lý lịch; 면접|myeonjeop|phỏng vấn; 경력|gyeongnyeok|kinh nghiệm`,
`고장|gojang|hỏng hóc; 수리|suri|sửa chữa; 점검하다|jeomgeom hada|kiểm tra; 부품|bupum|linh kiện`,
`명절|myeongjeol|ngày lễ truyền thống; 세배|sebae|lễ cúi chào năm mới; 차례|charye|lễ cúng; 귀성|gwiseong|về quê dịp lễ`,
`여가|yeoga|thời gian rảnh; 전시회|jeonsihoe|triển lãm; 공연|gongyeon|buổi biểu diễn; 즐기다|jeulgida|tận hưởng`,
`직장|jikjang|nơi làm việc; 동료|dongnyo|đồng nghiệp; 업무|eommu|công việc; 협력하다|hyeomnyeokhada|hợp tác`,
`저축|jeochuk|tiết kiệm; 지출|jichul|chi tiêu; 예산|yesan|ngân sách; 아끼다|akkida|tiết kiệm, dành dụm`,
`결혼|gyeolhon|kết hôn; 신랑|sinrang|chú rể; 신부|sinbu|cô dâu; 혼례|hollye|lễ cưới`,
`사고|sago|tai nạn; 피해|pihae|thiệt hại; 구조하다|gujohada|cứu hộ; 안전|anjeon|an toàn`,
`교육 제도|gyoyuk jedo|chế độ giáo dục; 입시|ipsi|thi tuyển; 등록금|deungnokgeum|học phí; 장학금|janghakgeum|học bổng`,
`환경|hwangyeong|môi trường; 오염|oyeom|ô nhiễm; 재활용|jaehwalyong|tái chế; 실천하다|silcheonhada|thực hành`,
`옛날이야기|yennal iyagi|truyện cổ; 전래동화|jeollaedonghwa|truyện dân gian; 주인공|juingong|nhân vật chính; 교훈|gyohun|bài học đạo lý`,
// Book 5 — Cao cấp 5
`의사소통|uisasotong|giao tiếp; 맥락|maekrak|ngữ cảnh; 오해|ohae|hiểu lầm; 전달하다|jeondalhada|truyền đạt`,
`식생활|siksaenghwal|văn hóa ăn uống; 발효|balhyo|lên men; 재료|jaeryo|nguyên liệu; 상차림|sangcharim|cách bày mâm`,
`주거|jugeo|nhà ở; 주택|jutaek|nhà ở; 온돌|ondol|sưởi sàn; 공동체|gongdongche|cộng đồng`,
`의복|uibok|trang phục; 한복|hanbok|Hanbok; 차림새|charimsae|cách ăn mặc; 상징|sangjing|biểu tượng`,
`가족 구성|gajok guseong|cấu trúc gia đình; 세대|sedae|thế hệ; 돌봄|dolbom|chăm sóc; 역할|yeokhal|vai trò`,
`직업관|jigeopgwan|quan niệm nghề nghiệp; 경력|gyeongnyeok|sự nghiệp; 균형|gyunhyeong|cân bằng; 보람|boram|ý nghĩa, niềm vui`,
`소비|sobi|tiêu dùng; 물가|mulga|mặt bằng giá; 저축|jeochuk|tiết kiệm; 합리적|hamnijeok|hợp lý`,
`대중매체|daejungmaeche|truyền thông đại chúng; 보도|bodo|tin tức; 여론|yeoron|dư luận; 영향력|yeonghyangnyeok|tầm ảnh hưởng`,
`대중문화|daejungmunhwa|văn hóa đại chúng; 콘텐츠|kontencheu|nội dung; 팬덤|paendeom|cộng đồng người hâm mộ; 확산|hwaksan|sự lan tỏa`,
`체력|cheryeok|thể lực; 운동 습관|undong seupgwan|thói quen tập luyện; 균형|gyunhyeong|cân bằng; 회복|hoebok|hồi phục`,
`과학|gwahak|khoa học; 기술|gisul|công nghệ; 연구|yeongu|nghiên cứu; 활용|hwaryong|ứng dụng`,
`생태계|saengtaegye|hệ sinh thái; 기후 변화|gihu byeonhwa|biến đổi khí hậu; 자원|jawon|tài nguyên; 보전|bojeon|bảo tồn`,
`역사|yeoksa|lịch sử; 전통|jeontong|truyền thống; 유산|yusan|di sản; 계승하다|gyeseunghada|kế thừa`,
`지리|jiri|địa lý; 관광 자원|gwangwang jawon|tài nguyên du lịch; 지역|jiyeok|khu vực; 방문객|bangmungaek|khách tham quan`,
`국제 교류|gukje gyoryu|giao lưu quốc tế; 협력|hyeomnyeok|hợp tác; 다양성|dayangseong|tính đa dạng; 상호 이해|sangho ihae|hiểu biết lẫn nhau`,
// Book 6 — Cao cấp 6
`심리|simni|tâm lý; 성향|seonghyang|khuynh hướng; 동기|donggi|động lực; 공감|gonggam|đồng cảm`,
`교육|gyoyuk|giáo dục; 진로|jinro|định hướng nghề; 역량|yeongnyang|năng lực; 평생 학습|pyeongsaeng hakseup|học tập suốt đời`,
`예술|yesul|nghệ thuật; 창작|changjak|sáng tác; 감상|gamsang|thưởng thức; 표현|pyohyeon|biểu đạt`,
`문학|munhak|văn học; 작품|jakpum|tác phẩm; 작가|jakga|tác giả; 서술|seosul|lối trần thuật`,
`철학|cheolhak|triết học; 사상|sasang|tư tưởng; 가치관|gachigwan|quan niệm giá trị; 성찰|seongchal|suy ngẫm`,
`정치|jeongchi|chính trị; 법률|beomnyul|pháp luật; 권리|gwolli|quyền lợi; 책임|chaegim|trách nhiệm`,
`정보화|jeongbohwa|tin học hóa; 인공지능|ingongjineung|trí tuệ nhân tạo; 개인정보|gaeinjeongbo|dữ liệu cá nhân; 보안|boan|bảo mật`,
`복지|bokji|phúc lợi; 지원|jiwon|hỗ trợ; 취약 계층|chwiyak gyecheung|nhóm yếu thế; 접근성|jeopgeunseong|khả năng tiếp cận`,
`인구|ingu|dân số; 고령화|goryeonghwa|già hóa; 주거 문제|jugeo munje|vấn đề nhà ở; 도시화|dosihwa|đô thị hóa`,
`세계화|segyehwa|toàn cầu hóa; 교류|gyoryu|giao lưu; 이주|iju|di cư; 정체성|jeongcheseong|bản sắc`,
`기업 문화|gieop munhwa|văn hóa doanh nghiệp; 조직|jojik|tổ chức; 의사 결정|uisa gyeoljeong|ra quyết định; 소통|sotong|trao đổi`,
`창업|changeop|khởi nghiệp; 아이디어|aidieo|ý tưởng; 투자|tuja|đầu tư; 성장|seongjang|phát triển`,
`직업윤리|jigeopyunri|đạo đức nghề nghiệp; 원칙|wonchik|nguyên tắc; 공정성|gongjeongseong|tính công bằng; 신뢰|sinroe|niềm tin`,
`문화유산|munhwayusan|di sản văn hóa; 보존|bojon|bảo tồn; 복원|bogwon|phục dựng; 기록|girok|ghi chép`,
`인류|illyu|nhân loại; 미래|mirae|tương lai; 지속 가능성|jisok ganeungseong|tính bền vững; 세대|sedae|thế hệ`,
];

const grammar = {
  1: [
    ['N이에요/예요','Danh từ có phụ âm cuối dùng 이에요; danh từ kết thúc bằng nguyên âm dùng 예요.','저는 학생이에요. / 저는 의사예요.','Tôi là học sinh/sinh viên. / Tôi là bác sĩ.'],
    ['은/는','Đánh dấu chủ đề: 은 sau phụ âm cuối, 는 sau nguyên âm.','학교는 가까워요.','Trường học thì gần.'],
    ['이/가','Đánh dấu chủ ngữ: 이 sau phụ âm cuối, 가 sau nguyên âm.','수업이 재미있어요.','Tiết học thú vị.'],
    ['N에 가요/와요','에 chỉ đích đến với các động từ đi và đến.','월요일에 학교에 가요.','Thứ Hai tôi đi đến trường.'],
    ['을/를','Đánh dấu tân ngữ: 을 sau phụ âm cuối, 를 sau nguyên âm.','저녁을 먹어요.','Tôi ăn tối.'],
    ['V-아요/어요','Đuôi hiện tại lịch sự thân mật; chọn theo nguyên âm cuối của thân động từ.','주말에 쉬어요.','Cuối tuần tôi nghỉ.'],
    ['N하고 / N와/과','Nối danh từ mang nghĩa “và” hoặc “cùng với”; 하고 dùng được trong khẩu ngữ.','친구하고 영화를 봐요.','Tôi xem phim cùng bạn.'],
    ['N이/가 있어요, 없어요','Diễn đạt có hoặc không có người/vật.','집에 방이 있어요.','Ở nhà có phòng.'],
    ['N에 있어요','에 chỉ vị trí tồn tại với 있어요/없어요.','책이 교실에 있어요.','Sách ở trong lớp.'],
    ['N의','Đánh dấu quan hệ sở hữu hoặc liên hệ giữa hai danh từ.','우리 가족의 사진이에요.','Đây là ảnh gia đình tôi.'],
    ['A/V-아요/어요','Dùng đuôi lịch sự hiện tại để miêu tả trạng thái hoặc hành động.','오늘 날씨가 추워요.','Hôm nay thời tiết lạnh.'],
    ['N에게/한테','Chỉ người nhận hoặc đối tượng hướng tới; 한테 thường dùng khi nói.','친구한테 전화해요.','Tôi gọi điện cho bạn.'],
    ['N도','도 thay cho tiểu từ chủ đề/tân ngữ để thêm nghĩa “cũng”.','저도 생일을 축하해요.','Tôi cũng chúc mừng sinh nhật.'],
    ['V-고 싶어요','Diễn đạt mong muốn của người nói: muốn làm gì.','주말에 운동하고 싶어요.','Cuối tuần tôi muốn tập thể thao.'],
    ['N에서','에서 chỉ nơi diễn ra hành động.','버스에서 음악을 들어요.','Tôi nghe nhạc trên xe buýt.'],
  ],
  2: [
    ['V-고','Nối hai hành động hoặc sự việc theo trình tự/liệt kê.','친구를 만나고 인사했어요.','Tôi gặp bạn rồi chào hỏi.'],
    ['V-(으)ㄹ까요?','Đề nghị hoặc hỏi ý định cùng làm việc gì.','몇 시에 만날까요?','Mấy giờ chúng ta gặp nhau?'],
    ['V-아/어 보다','Diễn đạt thử làm một việc để trải nghiệm.','이 옷을 입어 보세요.','Bạn hãy thử mặc bộ đồ này.'],
    ['A/V-아서/어서','Nối nguyên nhân quen thuộc hoặc hai hành động liên tiếp.','몸이 아파서 병원에 가요.','Vì đau nên tôi đi bệnh viện.'],
    ['N에게/한테서','Chỉ người gửi hoặc nguồn nhận thông tin/vật.','친구한테서 편지를 받았어요.','Tôi nhận thư từ bạn.'],
    ['V-(으)러 가다/오다','Nêu mục đích đi/đến: thân động từ + (으)러.','표를 사러 영화관에 가요.','Tôi đến rạp để mua vé.'],
    ['V-기 전에','Diễn đạt việc xảy ra trước một hành động khác.','전화하기 전에 번호를 확인해요.','Trước khi gọi, tôi kiểm tra số.'],
    ['V-(으)ㄴ 후에','Diễn đạt việc xảy ra sau khi hành động đã hoàn tất.','영화를 본 후에 이야기해요.','Sau khi xem phim, chúng ta trò chuyện.'],
    ['N보다','Dùng khi so sánh, thường đi với 더/덜.','기차가 버스보다 빨라요.','Tàu nhanh hơn xe buýt.'],
    ['A-(으)ㄴ 것 같아요','Nêu suy đoán nhẹ dựa trên dấu hiệu/cảm nhận.','그 배우가 키가 큰 것 같아요.','Có vẻ diễn viên đó cao.'],
    ['V-아/어도 돼요?','Xin phép làm việc gì.','여기에서 사진을 찍어도 돼요?','Tôi chụp ảnh ở đây được không?'],
    ['V-(으)면','Diễn đạt điều kiện “nếu/khi”.','시간이 있으면 구경할 거예요.','Nếu có thời gian, tôi sẽ tham quan.'],
    ['V-(으)려고 하다','Nêu dự định hoặc ý định của người nói.','한국 생활에 적응하려고 노력해요.','Tôi cố gắng thích nghi với cuộc sống ở Hàn.'],
    ['A/V-지만','Nối hai ý có quan hệ tương phản.','도시는 복잡하지만 편리해요.','Thành phố đông đúc nhưng tiện lợi.'],
    ['V-(으)ㄹ 거예요','Diễn đạt dự định hoặc phỏng đoán tương lai.','먼저 계획을 준비할 거예요.','Tôi sẽ chuẩn bị kế hoạch trước.'],
  ],
  3: [
    ['V-는 동안','Diễn đạt hành động/sự việc kéo dài trong khoảng thời gian khác.','수업을 듣는 동안 메모해요.','Tôi ghi chép trong khi học.'],
    ['V-(으)ㄴ/는 덕분에','Nêu nguyên nhân tích cực, mang nghĩa “nhờ có”.','서로 배려한 덕분에 관계가 좋아졌어요.','Nhờ biết quan tâm nhau nên quan hệ tốt lên.'],
    ['V-(으)ㄹ 뿐만 아니라','Bổ sung ý cùng chiều: “không những… mà còn…”.','예방할 뿐만 아니라 회복도 도와요.','Không chỉ phòng ngừa mà còn giúp hồi phục.'],
    ['N에 비해(서)','Đặt hai đối tượng lên bàn cân: “so với”.','품질에 비해서 가격이 합리적이에요.','So với chất lượng, giá cả hợp lý.'],
    ['V-도록','Nêu mục đích hoặc mức độ cần đạt: “để/sao cho”.','재료가 타지 않도록 저어 주세요.','Hãy khuấy để nguyên liệu không bị cháy.'],
    ['V-는 대신(에)','Nêu sự thay thế hoặc lựa chọn đổi lại.','현금 대신에 계좌로 송금했어요.','Tôi chuyển khoản thay cho tiền mặt.'],
    ['A/V-(으)ㄴ/는 편이다','Diễn đạt xu hướng tương đối, không khẳng định tuyệt đối.','저는 꼼꼼한 편이에요.','Tôi thuộc kiểu người khá tỉ mỉ.'],
    ['V-는 바람에','Nêu nguyên nhân ngoài ý muốn, thường dẫn đến kết quả không thuận lợi.','길이 막히는 바람에 약속에 늦었어요.','Vì đường tắc nên tôi đến hẹn muộn.'],
    ['V-게 되다','Diễn đạt sự thay đổi/kết quả hình thành theo hoàn cảnh.','새 동네 이웃과 친해지게 됐어요.','Tôi đã trở nên thân với hàng xóm mới.'],
    ['V-(으)ㄴ/는 김에','Nhân tiện một việc, làm thêm việc liên quan.','관광하는 김에 현지 시장도 둘러봤어요.','Nhân tiện tham quan, tôi cũng ghé chợ địa phương.'],
    ['A/V-(으)ㄹ까 봐','Diễn đạt lo ngại rằng một việc có thể xảy ra.','걱정이 더 커질까 봐 상담했어요.','Tôi đã trao đổi vì sợ nỗi lo lớn thêm.'],
    ['V-아/어 놓다','Diễn đạt làm sẵn và để nguyên trạng thái/kết quả.','개인정보를 안전하게 저장해 놓았어요.','Tôi đã lưu thông tin cá nhân an toàn.'],
    ['V-(으)ㄹ수록','Diễn đạt hai xu hướng tăng/giảm cùng nhau: càng… càng…','목표가 분명할수록 희망이 커져요.','Mục tiêu càng rõ, hy vọng càng lớn.'],
    ['A/V-(으)ㄴ/는 데다가','Bổ sung một đặc điểm/lý do khác, “hơn nữa”.','이 작품은 줄거리가 흥미로운 데다가 장면도 인상적이에요.','Tác phẩm có cốt truyện thú vị, hơn nữa cảnh phim cũng ấn tượng.'],
    ['V-도록 하다','Nêu sự hướng dẫn, yêu cầu hoặc quyết tâm thực hiện.','예절과 규칙을 잘 지키도록 해요.','Hãy cố gắng tuân thủ lễ nghi và quy tắc.'],
  ],
};

const parseWords = (record) => record.split('; ').map((part) => {
  const [korean, romanization, meaning] = part.split('|');
  return { korean, romanization, meaning, part_of_speech: 'từ/cụm từ theo chủ đề' };
});
const normalize = (value) => String(value).normalize('NFC').trim().toLocaleLowerCase('vi');
const stableOptions = (answer, pool, seed) => {
  const unique = [...new Map(pool.filter((item) => normalize(item) !== normalize(answer)).map((item) => [normalize(item), item])).values()];
  const start = seed % Math.max(1, unique.length);
  const options = [answer, ...Array.from({ length: Math.min(3, unique.length) }, (_, index) => unique[(start + index) % unique.length])];
  return options.sort((left, right) => left === answer ? -1 : right === answer ? 1 : 0);
};
const lessonDialogue = (level, context, lexicon) => {
  const [first, second, third] = lexicon;
  return level === 1
    ? [{ speaker: 'A', korean: `오늘은 어떤 주제를 배워요?`, vietnamese: `Hôm nay chúng ta học chủ đề nào?` }, { speaker: 'B', korean: `오늘은 ${context}에 대해 배우고 “${second.korean}”도 익혀요.`, vietnamese: `Hôm nay chúng ta học về ${context.toLocaleLowerCase('vi')} và cả từ “${second.meaning}”.` }]
    : [{ speaker: 'A', korean: `${context}에 대해 어떻게 생각해요?`, vietnamese: `Bạn nghĩ thế nào về chủ đề ${context.toLocaleLowerCase('vi')}?` }, { speaker: 'B', korean: `“${first.korean}”과 “${second.korean}”의 뜻을 함께 살펴보면 도움이 돼요.`, vietnamese: `Cùng tìm hiểu ${first.meaning} và ${second.meaning} sẽ có ích.` }, { speaker: 'A', korean: `맞아요. “${third.korean}”도 중요하니까 더 알아봐요.`, vietnamese: `Đúng vậy. ${third.meaning} cũng quan trọng nên chúng ta tìm hiểu thêm nhé.` }];
};

export function buildKoreanCourseContent(lessons) {
  if (words.length !== 90) throw new Error(`Expected 90 lesson vocabularies, received ${words.length}.`);
  const lexicons = words.map(parseWords);
  const allTitles = lessons.map((lesson) => lesson.title).filter(Boolean);
  const availableTitles = allTitles.length >= 4 ? allTitles : [...allTitles, 'Chủ đề khác', 'Giao tiếp hằng ngày', 'Văn hóa Hàn Quốc'];
  const allDialogueTranslations = [];
  for (const [lessonIndex, lesson] of lessons.entries()) {
    const level = Math.ceil(lesson.book / 2);
    const lexicon = lexicons[lessonIndex];
    for (const turn of lessonDialogue(level, lesson.title, lexicon)) allDialogueTranslations.push(turn.vietnamese);
  }
  const allVocabWords = lexicons.flat().map((word) => word.korean);
  const allMeanings = lexicons.flat().map((word) => word.meaning);
  return lessons.map((lesson, index) => {
    const level = Math.ceil(lesson.book / 2);
    const lexicon = lexicons[index];
    const point = grammar[level][lesson.position - 1];
    const id = `ko-b${lesson.book}-l${String(lesson.position).padStart(2, '0')}`;
    if (lesson.book === 2) {
      const authored = buildBook2LessonContent(lesson.position);
      if (!authored) throw new Error(`Missing authored Book 2 content for ${id}.`);
      return { ...authored, lessonId: id };
    }
    if (lesson.book === 3) {
      const authored = buildBook3LessonContent(lesson.position);
      if (!authored) throw new Error(`Missing authored Book 3 content for ${id}.`);
      return { ...authored, lessonId: id };
    }
    const context = lesson.title;
    const example = point[2];
    const translation = point[3];
    const entries = [];
    let position = 1;
    for (const word of lexicon) entries.push({ kind: 'vocabulary', position: position++, data: { ...word, lesson_title: context, example: `${word.korean}: ${word.meaning}`, example_translation: `Từ khóa của bài “${context}”: ${word.meaning}.`, tags: [context, `quyển ${lesson.book}`] } });
    const seenVocab = new Set(lexicon.map((word) => normalize(word.korean)));
    for (const word of koreanTextbookVocabulary[id] || []) {
      if (seenVocab.has(normalize(word.korean))) continue;
      seenVocab.add(normalize(word.korean));
      entries.push({ kind: 'vocabulary', position: position++, data: { ...word, group: 'main', topic: context, difficulty: 'beginner', lesson_title: context, tags: [context, 'quyển 1'] } });
    }
    const vocabularyCount = position - 1;
    entries.push({ kind: 'grammar', position: 1, data: { title: point[0], text: `${point[1]}\n${example}\n${translation}`, explanation: point[1], examples: [{ korean: example, vietnamese: translation }], lesson_title: context, level } });
    const [first, second, third, fourth] = lexicon;
    const dialogue = lessonDialogue(level, context, lexicon);
    entries.push({ kind: 'dialogue', position: 1, data: { title: `Hội thoại: ${context}`, text: dialogue.map((turn) => `${turn.speaker}: ${turn.korean}`).join('\n'), translation: dialogue.map((turn) => `${turn.speaker}: ${turn.vietnamese}`).join('\n'), setting: `Người học cùng trao đổi về ${context.toLocaleLowerCase('vi')}.`, turns: dialogue, practice_tip: 'Đọc từng lượt thành tiếng, đổi vai rồi thay các từ in đậm bằng từ mới trong bài.' } });
    const readingText = level === 1
      ? `오늘은 ${context}에 대해 배워요. “${first.korean}”의 뜻을 알아봐요. “${second.korean}”도 익히고 예문을 연습해요.`
      : level === 2
        ? `${context}는 우리 생활과 관련이 있어요. “${first.korean}”과 “${second.korean}”의 뜻을 살펴보면 주제의 특징을 이해할 수 있어요. 상황에 맞는 표현을 익히고 자신의 경험도 말해 봐요.`
        : `${context}는 개인과 사회를 함께 살펴볼 수 있는 주제예요. “${first.korean}”과 “${second.korean}”의 관계를 이해하고, “${third.korean}”에 미치는 영향도 생각해 볼 필요가 있어요. 다양한 관점을 비교하면서 자신의 의견을 근거와 함께 표현해 봅시다.`;
    const readingTranslation = level === 1
      ? `Hôm nay chúng ta học về ${context.toLocaleLowerCase('vi')}. ${first.meaning} rất quan trọng. Chúng ta cũng tìm hiểu ${second.meaning} và luyện các câu ví dụ.`
      : level === 2
        ? `${context} có liên quan đến cuộc sống của chúng ta. Tìm hiểu ${first.meaning} và ${second.meaning} giúp hiểu đặc điểm của chủ đề. Hãy học cách diễn đạt phù hợp với tình huống và thử nói về trải nghiệm của mình.`
        : `${context} là chủ đề giúp nhìn nhận cả cá nhân lẫn xã hội. Cần hiểu mối liên hệ giữa ${first.meaning} và ${second.meaning}, đồng thời suy nghĩ về ảnh hưởng đến ${third.meaning}. Hãy so sánh nhiều góc nhìn và trình bày ý kiến cùng căn cứ.`;
    entries.push({ kind: 'reading', position: 1, data: { title: `Đọc hiểu: ${context}`, level, text: readingText, passage: readingText, translation: readingTranslation, vocabulary: lexicon.slice(0, 3).map((word) => ({ korean: word.korean, meaning: word.meaning })), questions: [{ prompt: 'Bài đọc tập trung vào chủ đề nào?', accepted: [context], explanation: `Các câu trong bài đều triển khai chủ đề ${context.toLocaleLowerCase('vi')}.` }, { prompt: `Nêu một từ khóa trong bài và nghĩa tiếng Việt.`, accepted: lexicon.slice(0, 3).map((word) => `${word.korean}: ${word.meaning}`), explanation: `Từ khóa gợi ý: ${lexicon.slice(0, 3).map((word) => `${word.korean} (${word.meaning})`).join('; ')}.` }] } });
    entries.push({ kind: 'writing', position: 1, data: { title: `Viết về ${context.toLocaleLowerCase('vi')}`, prompt: `Viết ${level === 1 ? '5–7' : level === 2 ? '8–10' : '10–12'} câu tiếng Hàn về “${context}”. Dùng ít nhất 3 từ mới (${lexicon.slice(0, 3).map((word) => word.korean).join(', ')}) và vận dụng mẫu ngữ pháp “${point[0]}”.`, checklist: ['Bám sát chủ đề bài học.', 'Dùng đúng từ vựng và tiểu từ.', `Vận dụng mẫu ${point[0]}.`, 'Kiểm tra chính tả, khoảng cách giữa các từ và dấu câu.'], sample_answer: `${example} ${readingText}`, sample_translation: `${translation} ${readingTranslation}` } });
    const vocabPoolKo = lexicon.map((word) => word.korean);
    const vocabPoolVi = lexicon.map((word) => word.meaning);
    let qpos = 1;
    for (const [wordIndex, word] of lexicon.entries()) {
      const optsVi = stableOptions(word.meaning, vocabPoolVi, wordIndex + lesson.position);
      entries.push({ kind: 'question', position: qpos++, data: { type: 'choice', category: 'vocabulary', prompt: `Trong bài “${context}”, “${word.korean}” có nghĩa là gì?`, options: optsVi, accepted: [word.meaning], explanation: `“${word.korean}” (${word.romanization}) nghĩa là “${word.meaning}”.`, approved: true, points: 1 } });
      const optsKo = stableOptions(word.korean, vocabPoolKo, wordIndex + lesson.book);
      entries.push({ kind: 'question', position: qpos++, data: { type: 'choice', category: 'vocabulary', prompt: `Chọn từ/cụm từ tiếng Hàn có nghĩa “${word.meaning}”.`, options: optsKo, accepted: [word.korean], explanation: `Đáp án là “${word.korean}” (${word.romanization}).`, approved: true, points: 1 } });
    }
    const grammarDistractors = ['N하고', 'N보다', 'V-기 전에', 'V-(으)면', 'A/V-지만', 'V-고 싶어요', 'V-게 되다', 'V-(으)ㄹ수록'].filter((item) => item !== point[0]);
    const grammarForms = [point[0], ...grammarDistractors.slice((lesson.position + lesson.book) % 4, (lesson.position + lesson.book) % 4 + 3)];
    for (const [variant, prompt] of [
      ['meaning', `Mẫu “${point[0]}” có chức năng nào?`],
      ['example', `Câu nào minh họa đúng mẫu “${point[0]}”?`],
      ['recognition', `Trong ví dụ “${example}”, điểm ngữ pháp được học là gì?`],
      ['translation', `Chọn bản dịch đúng của câu “${example}”.`],
    ]) {
      const answer = variant === 'meaning' ? point[1] : variant === 'example' ? example : variant === 'recognition' ? point[0] : translation;
      const wrong = variant === 'meaning' ? grammarForms.filter((form) => form !== point[0]).map((form) => `Mẫu ${form} được dùng để diễn đạt chức năng “${form === 'V-기 전에' ? 'trước khi làm việc gì' : form === 'N보다' ? 'so sánh hai đối tượng' : form === 'V-(으)면' ? 'nêu điều kiện' : form === 'A/V-지만' ? 'nối hai ý tương phản' : form === 'V-고 싶어요' ? 'nêu mong muốn' : form === 'V-게 되다' ? 'nêu sự thay đổi' : form === 'V-(으)ㄹ수록' ? 'nêu quan hệ càng… càng…' : 'khác'}”.`) : variant === 'example' ? [`${fourth.korean}은/는 ${third.korean}보다 좋아요.`, `${second.korean}에 가기 전에 ${first.korean}을 확인해요.`, `${first.korean}하고 ${second.korean}을 연습해요.`] : variant === 'recognition' ? grammarForms.filter((form) => form !== point[0]).slice(0, 3) : [`Tôi đang học từ vựng của một bài khác.`, `Tôi không hiểu nội dung câu này.`, `Hôm qua tôi đã đi đến trường.`];
      const options = stableOptions(answer, [answer, ...wrong], lesson.position + qpos);
      entries.push({ kind: 'question', position: qpos++, data: { type: 'choice', category: 'grammar', prompt, options, accepted: [answer], explanation: variant === 'translation' ? `“${example}” nghĩa là “${translation}”.` : `Mẫu “${point[0]}”: ${point[1]} Ví dụ: “${example}” — ${translation}`, approved: true, points: 1 } });
    }
    const externalWords = allVocabWords.filter((word) => !lexicon.some((item) => normalize(item.korean) === normalize(word)));
    const extraQuestions = [
      { category: 'conversation', prompt: `Hội thoại “Hội thoại: ${context}” xoay quanh chủ đề nào?`, answer: context, wrong: availableTitles, explanation: `Hội thoại xoay quanh chủ đề “${context}”.` },
      { category: 'conversation', prompt: `Trong hội thoại, câu “${dialogue[0].korean}” có nghĩa là gì?`, answer: dialogue[0].vietnamese, wrong: allDialogueTranslations, explanation: `“${dialogue[0].korean}” nghĩa là “${dialogue[0].vietnamese}”.` },
      { category: 'conversation', prompt: `Trong hội thoại, câu “${dialogue[1].korean}” có nghĩa là gì?`, answer: dialogue[1].vietnamese, wrong: allDialogueTranslations, explanation: `“${dialogue[1].korean}” nghĩa là “${dialogue[1].vietnamese}”.` },
      { category: 'conversation', prompt: `Trong hội thoại, từ “${second.korean}” có nghĩa là gì?`, answer: second.meaning, wrong: allMeanings, explanation: `Trong hội thoại, “${second.korean}” (${second.romanization}) nghĩa là “${second.meaning}”.` },
      { category: 'reading', prompt: `Bài đọc “Đọc hiểu: ${context}” nói về chủ đề nào?`, answer: context, wrong: availableTitles, explanation: `Bài đọc triển khai chủ đề “${context}”.` },
      { category: 'reading', prompt: `Theo bài đọc, từ “${first.korean}” có nghĩa là gì?`, answer: first.meaning, wrong: allMeanings, explanation: `Theo bài đọc, “${first.korean}” (${first.romanization}) nghĩa là “${first.meaning}”.` },
      { category: 'reading', prompt: `Theo bài đọc, từ “${second.korean}” có nghĩa là gì?`, answer: second.meaning, wrong: allMeanings, explanation: `Theo bài đọc, “${second.korean}” (${second.romanization}) nghĩa là “${second.meaning}”.` },
      { category: 'reading', prompt: `Từ nào sau đây xuất hiện trong bài đọc “Đọc hiểu: ${context}”?`, answer: first.korean, wrong: externalWords, explanation: `“${first.korean}” xuất hiện trong bài đọc “Đọc hiểu: ${context}”.` },
    ];
    for (const question of extraQuestions) {
      const options = stableOptions(question.answer, [question.answer, ...question.wrong], lesson.position + lesson.book + qpos);
      entries.push({ kind: 'question', position: qpos++, data: { type: 'choice', category: question.category, prompt: question.prompt, options, accepted: [question.answer], explanation: question.explanation, approved: true, points: 1 } });
    }
    const textbookQuestions = koreanTextbookQuestions[id] || [];
    for (const question of textbookQuestions) {
      entries.push({ kind: 'question', position: qpos++, data: { type: 'choice', category: question.category, prompt: question.prompt, options: question.options, accepted: question.accepted, explanation: question.explanation, approved: true, points: 1, level: 1, book: lesson.book, lesson: lesson.position, topic: context, difficulty: 'beginner' } });
    }
    return { lessonId: id, entries, metadata: { title: context, level, vocabulary: vocabularyCount, questions: qpos - 1 } };
  });
}
