import { defineLesson } from './compact.js';

export const lesson15 = defineLesson({
  number: 15,
  viTitle: 'Lễ nghi và quy tắc',
  koTitle: '예절과 규칙',
  topic: 'Phép lịch sự, nội quy nơi công cộng, quy tắc ứng xử và cách nhắc nhở tôn trọng',
  intro: {
    objectives: [
      'Hiểu và sử dụng từ vựng về phép lịch sự, quy tắc, vi phạm và xử lý vi phạm.',
      'Sử dụng A/V-(으)ㄴ/는 이상, V-지 않을 수 없다, N에 어긋나다 và V-(으)려면 để nêu nghĩa vụ, sự bắt buộc, sự trái chuẩn mực và điều kiện cần.',
      'Nghe – đọc thông báo nội quy, bài viết về ý nghĩa của quy tắc; viết bản nội quy và tin nhắn góp ý/xin lỗi lịch sự.',
    ],
    goals: [
      'Giải thích một quy tắc và lý do cần tuân thủ một cách thuyết phục.',
      'Nhắc nhở người khác vi phạm mà vẫn tôn trọng, tránh gây xung đột.',
      'Xin lỗi, nhận trách nhiệm và đề xuất biện pháp khắc phục khi mình vi phạm.',
    ],
    vocab: ['예절', '매너', '규칙', '규정', '질서', '금지하다', '위반하다', '배려하다', '양보하다', '지적하다', '사과하다', '협조하다'],
    grammar: ['A/V-(으)ㄴ/는 이상', 'V-지 않을 수 없다', 'N에 어긋나다', 'V-(으)려면'],
    skills: [
      'Nghe – nói: nghe thông báo nội quy nơi công cộng, nhắc nhở lịch sự, giải thích quy định.',
      'Đọc: thông báo thư viện/tàu điện, bài nghị luận về ý nghĩa và giới hạn của quy tắc.',
      'Viết: bản nội quy ngắn, tin nhắn/email xin lỗi và đề xuất khắc phục vi phạm.',
    ],
    keys: [
      'A/V-(으)ㄴ/는 이상 dùng khi vế trước đã là sự thật/điều kiện được xác lập, vế sau là nghĩa vụ hoặc hệ quả đương nhiên “đã… thì phải…”.',
      'V-지 않을 수 없다 là phủ định kép “không thể không…”, nhấn mạnh sự bắt buộc khách quan hoặc do lương tâm/hoàn cảnh.',
      'N에 어긋나다 nêu sự trái/lệch với chuẩn mực, quy tắc, sự thật; khác N을/를 어기다 (vi phạm trực tiếp quy tắc, lời hứa).',
    ],
  },
  vocab: [
    ['Phép lịch sự cơ bản', [
      ['예절', 'yejeol', 'N', 'phép lịch sự, lễ độ', '어른께 인사하는 것은 기본 예절이에요.', 'Chào người lớn là phép lịch sự cơ bản.', 'Kết hợp: 예절을 지키다/어기다.']
      ,
      ['매너', 'maeneo', 'N', 'cách cư xử lịch sự, phong thái', '대중교통에서 통화할 때는 매너를 지켜야 해요.', 'Khi gọi điện trên phương tiện công cộng phải giữ phép lịch sự.', 'Kết hợp: 매너가 좋다/없다.']
      ,
      ['인사', 'insa', 'N', 'lời chào', '처음 만난 사람에게 먼저 인사를 했어요.', 'Tôi chào người mới gặp trước.', 'Động từ 인사하다; kết hợp: 인사를 나누다.']
      ,
      ['존댓말', 'jondaenmal', 'N', 'kính ngữ, cách nói lịch sự', '처음 만난 어른께는 존댓말을 써야 해요.', 'Với người lớn mới gặp phải dùng kính ngữ.', 'Trái nghĩa 반말; kết hợp: 존댓말을 쓰다.']
      ,
      ['배려하다', 'baeryeohada', 'V', 'quan tâm, nhường nhịn', '다른 사람을 배려하다 보면 분위기가 좋아져요.', 'Quan tâm người khác thì không khí tốt hơn.', 'Danh từ 배려; kết hợp: 상대방을 배려하다.']
      ,
      ['양보하다', 'yangbohada', 'V', 'nhường, nhượng bộ', '지하철에서 자리를 양보하다 보니 기분이 좋았어요.', 'Nhường ghế trên tàu điện xong tôi thấy vui.', 'Danh từ 양보; kết hợp: 자리를 양보하다.']
      ,
      ['지키다', 'jikida', 'V', 'giữ, tuân thủ', '약속 시간을 지키다 보면 신뢰를 얻을 수 있어요.', 'Giữ giờ hẹn thì có thể được tin cậy.', 'Kết hợp: 규칙을 지키다/약속을 지키다.']
      ,
      ['어기다', 'eogida', 'V', 'vi phạm, không giữ', '약속을 어기다 보면 친구를 잃을 수 있어요.', 'Hay không giữ lời hứa có thể mất bạn.', 'Trái nghĩa 지키다; kết hợp: 규칙을 어기다.']
      ,
      ['실례', 'sillye', 'N', 'sự thất lễ', '먼저 가야 해서 실례지만 양해를 구했어요.', 'Tôi phải đi trước nên xin lỗi và xin thông cảm.', 'Kết hợp: 실례지만/실례했습니다.']
    ]],
    ['Quy tắc và cơ quan', [
      ['규칙', 'gyuchik', 'N', 'quy tắc, nội quy', '학교 규칙을 모르면 게시판을 확인하세요.', 'Không biết nội quy trường thì xem bảng thông báo.', 'Kết hợp: 규칙을 정하다/지키다/위반하다.']
      ,
      ['규정', 'gyujeong', 'N', 'quy định', '회사 규정에 따라 휴가를 신청해야 해요.', 'Phải xin nghỉ phép theo quy định công ty.', 'Trang trọng hơn 규칙; kết hợp: 규정에 어긋나다.']
      ,
      ['질서', 'jilseo', 'N', 'trật tự', '줄을 잘 서면 질서가 유지됩니다.', 'Xếp hàng tốt thì trật tự được duy trì.', 'Kết hợp: 질서를 지키다/무너뜨리다.']
      ,
      ['금지하다', 'geumjihada', 'V', 'cấm', '도서관에서 음식물을 먹는 것을 금지하고 있어요.', 'Thư viện đang cấm ăn đồ ăn.', 'Danh từ 금지; kết hợp: 흡연을 금지하다.']
      ,
      ['허락하다', 'heorakhada', 'V', 'cho phép', '선생님께 허락하다 받은 뒤에 들어가세요.', 'Hãy vào sau khi được thầy cô cho phép.', 'Danh từ 허락; kết hợp: 허락을 구하다.']
      ,
      ['신청하다', 'sincheonghada', 'V', 'đăng ký, xin', '시설을 이용하려면 미리 신청해야 합니다.', 'Muốn sử dụng cơ sở vật chất phải đăng ký trước.', 'Danh từ 신청; kết hợp: 신청서를 내다.']
      ,
      ['벌금', 'beolgeum', 'N', 'tiền phạt', '규정을 어겨서 벌금을 내게 되었어요.', 'Vi phạm quy định nên tôi phải nộp phạt.', 'Kết hợp: 벌금을 부과하다/내다.']
      ,
      ['경고', 'gyeonggo', 'N', 'lời cảnh cáo, cảnh báo', '처음 한 번은 경고만 받고 넘어갔어요.', 'Lần đầu chỉ bị cảnh cáo rồi cho qua.', 'Động từ 경고하다; kết hợp: 경고를 받다.']
      ,
      ['준수하다', 'junsuhada', 'V', 'tuân thủ, chấp hành', '모든 학생은 안전 규칙을 준수해야 합니다.', 'Mọi sinh viên phải tuân thủ quy tắc an toàn.', 'Danh từ 준수; trang trọng, gần nghĩa 지키다.']
    ]],
    ['Nơi công cộng và giao tiếp', [
      ['공공장소', 'gonggongjangso', 'N', 'nơi công cộng', '공공장소에서는 큰 소리로 통화하지 마세요.', 'Ở nơi công cộng đừng gọi điện to tiếng.', 'Kết hợp: 공공장소에서의 예절.']
      ,
      ['대중교통', 'daejunggyotong', 'N', 'giao thông công cộng', '대중교통을 이용하면 환경에도 도움이 돼요.', 'Dùng giao thông công cộng cũng có ích cho môi trường.', 'Kết hợp: 대중교통을 이용하다/타다.']
      ,
      ['도서관', 'doseogwan', 'N', 'thư viện', '도서관에서는 조용히 해야 한다는 규칙이 있어요.', 'Thư viện có quy tắc phải giữ yên lặng.', 'Kết hợp: 도서관에 가다/책을 빌리다.']
      ,
      ['줄을 서다', 'jureul seoda', 'V', 'xếp hàng', '사람이 많아도 줄을 서다 보면 차례가 금방 와요.', 'Dù đông nhưng xếp hàng thì đến lượt mau.', 'Cụm cố định; trái nghĩa 새치기하다.']
      ,
      ['소란스럽다', 'soranseureopda', 'A', 'ồn ào, ầm ĩ', '아이들이 소란스럽게 떠드는 바람에 수업이 방해됐어요.', 'Bọn trẻ ồn ào nói chuyện làm gián đoạn lớp.', 'Trạng từ 소란스럽게; danh từ 소란.']
      ,
      ['뛰어다니다', 'ttwieodanida', 'V', 'chạy lung tung', '복도에서 뛰어다니다가 다칠 수 있어요.', 'Chạy lung tung ở hành lang có thể bị thương.', 'Cụm động từ; kết hợp: 뛰어다니지 마세요.']
      ,
      ['쓰레기를 버리다', 'sseuregireul beorida', 'V', 'vứt rác', '쓰레기를 버리다가 벌금을 받을 수도 있어요.', 'Vứt rác có thể bị phạt tiền.', 'Cụm cố định; kết hợp: 쓰레기를 함부로 버리다.']
      ,
      ['금연구역', 'geumyeonguyeok', 'N', 'khu vực cấm hút thuốc', '건물 앞은 금연구역이니까 담배를 피우지 마세요.', 'Trước tòa nhà là khu cấm hút thuốc nên đừng hút.', 'Kết hợp: 금연구역을 지키다.']
      ,
      ['노약자석', 'noyakjaseok', 'N', 'ghế ưu tiên cho người già, người yếu', '노약자석은 필요하신 분에게 비워 두어야 해요.', 'Ghế ưu tiên nên để trống cho người cần.', 'Kết hợp: 노약자석에 앉다/양보하다.']
    ]],
    ['Vi phạm và xử lý', [
      ['위반하다', 'wibanhada', 'V', 'vi phạm', '속도 제한을 위반하다 보니 벌금을 냈어요.', 'Tôi vi phạm giới hạn tốc độ nên đã nộp phạt.', 'Danh từ 위반; kết hợp: 규칙을 위반하다.']
      ,
      ['지적하다', 'jijeokhada', 'V', 'chỉ ra, phê bình', '동료가 제 실수를 지적하다 보니 기분이 상했어요.', 'Đồng nghiệp chỉ ra lỗi làm tôi hơi tự ái.', 'Danh từ 지적; kết hợp: 문제를 지적하다.']
      ,
      ['사과하다', 'sagwahada', 'V', 'xin lỗi', '늦게 도착한 것을 사과하다 보니 분위기가 풀렸어요.', 'Xin lỗi vì đến muộn nên không khí dịu lại.', 'Danh từ 사과; gần nghĩa 미안하다고 말하다.']
      ,
      ['주의를 주다', 'juuireul juda', 'V', 'nhắc nhở, cảnh cáo nhẹ', '직원이 소란을 피우는 손님에게 주의를 주었어요.', 'Nhân viên đã nhắc nhở khách gây ồn.', 'Cụm cố định; kết hợp: 조용히 해 달라고 주의를 주다.']
      ,
      ['벌점', 'beoljeom', 'N', 'điểm phạt', '수업에 늦으면 벌점을 받을 수 있어요.', 'Đi học muộn có thể bị điểm phạt.', 'Trái nghĩa 상점; kết hợp: 벌점을 주다/받다.']
      ,
      ['통제하다', 'tongjehada', 'V', 'kiểm soát, kiểm soát hạn chế', '축제 기간에는 인원을 통제하다 보면 안전해요.', 'Trong lễ hội kiểm soát số người thì an toàn hơn.', 'Danh từ 통제; kết hợp: 출입을 통제하다.']
      ,
      ['협조하다', 'hyeopjohada', 'V', 'hợp tác, phối hợp', '안내 직원의 요청에 협조하다 보면 빠르게 입장할 수 있어요.', 'Hợp tác với yêu cầu nhân viên thì vào nhanh.', 'Danh từ 협조; kết hợp: 협조를 구하다.']
      ,
      ['개선하다', 'gaeseonhada', 'V', 'cải thiện', '불편한 점을 개선하다 보면 이용자가 늘어요.', 'Cải thiện điểm bất tiện thì người dùng tăng.', 'Danh từ 개선; gần nghĩa 고치다.']
    ]],
  ],
  ext: [
    ['민폐', 'minpye', 'N', 'phiền hà cho người khác', '밤늦게 음악을 크게 틀면 이웃에게 민폐가 돼요.', 'Mở nhạc to đêm muộn gây phiền hà cho hàng xóm.', 'Từ mở rộng; kết hợp: 민폐를 끼치다.']
    ,
    ['눈총', 'nunchong', 'N', 'ánh mắt trách móc, phê phán', '공공장소에서 뛰어다니다가 사람들의 눈총을 받았어요.', 'Chạy lung tung nơi công cộng tôi bị người ta nhìn trách.', 'Từ mở rộng; kết hợp: 눈총을 받다/사다.']
    ,
    ['암묵적', 'ammukjeok', 'N/Adj', 'ngầm, không nói ra', '지하철에서 통화는 짧게 한다는 것은 암묵적인 예절이에요.', 'Gọi điện ngắn trên tàu điện là phép lịch sự ngầm.', 'Từ mở rộng; trái nghĩa 명시적.']
    ,
    ['관례', 'gwallye', 'N', 'thông lệ, tập quán', '명절에 가족이 모이는 것은 오래된 관례이지만 요즘은 달라지기도 해요.', 'Gia đình sum họp ngày lễ là thông lệ lâu đời nhưng dạo này cũng khác.', 'Từ mở rộng; kết hợp: 관례를 따르다.']
    ,
    ['에티켓', 'etiket', 'N', 'nghi thức, phép lịch sự xã giao', '이메일을 보낼 때도 기본 에티켓을 지켜야 해요.', 'Gửi email cũng phải giữ phép lịch sự cơ bản.', 'Từ mở rộng; gần nghĩa 예절/매너.']
  ],
  grammar: [
    {
      t: 'A/V-(으)ㄴ/는 이상',
      f: 'V-는 이상 / V-(으)ㄴ 이상 / A-(으)ㄴ 이상 / N인 이상 (đã… thì phải…, một khi đã…)',
      m: 'Nêu một sự thật, trách nhiệm hoặc điều kiện đã được xác lập ở vế trước, từ đó vế sau là nghĩa vụ, quyết tâm hoặc hệ quả đương nhiên phải theo.',
      conj: 'Động từ: 가다 → 가는 이상, 맡다 → 맡은 이상 (đã đảm nhận), 알다 → 아는 이상. Tính từ: 학생답다? → 학생다운 이상 ít dùng; dùng trạng thái như “바쁜 이상” hạn chế. Danh từ: 회원인 이상, 학생인 이상, 약속한 이상 (V-(으)ㄴ 이상).',
      use: 'Nghĩa vụ: 회원인 이상 규칙을 지켜야 합니다. Quyết tâm: 시작한 이상 끝까지 해 보겠어요. Kết luận: 약속한 이상 늦으면 안 돼요.',
      cond: 'Vế trước là điều đã xác lập/đã thừa nhận, không phải giả định chưa biết; vế sau là lời khuyên, nghĩa vụ, quyết tâm hoặc kết luận mạnh. Thường dùng với ngôi thứ nhất/số nhiều hoặc lời nhắc nhở chung; không dùng cho quá khứ đã xảy ra như “갔는 이상” (dùng 갔으니까/갔기 때문에).',
      exc: 'Không nói “비가 오는 이상 우산을 샀어요”. Khác -니까 (vì, nguyên nhân trung tính) và -는 한 (miễn là/chừng nào, điều kiện để duy trì): -(으)ㄴ/는 이상 nhấn mạnh “đã ở vị trí/đã hứa thì tất nhiên phải…”.',
      cmp: 'So với -(으)니까 (vì… nên) và -기 때문에 (do): -(으)ㄴ/는 이상 mang tính chuẩn mực/trách nhiệm, vế sau thường có “phải, nên, sẽ”; không dùng đơn thuần để giải thích nguyên nhân vật lý.',
      ex: [
        ['학생인 이상 학교 규칙을 지켜야 합니다.', 'Đã là sinh viên thì phải tuân thủ nội quy trường.'],
        ['약속한 이상 늦지 않게 도착해야 해요.', 'Đã hứa thì phải đến không muộn.'],
        ['이 일을 맡은 이상 끝까지 책임지겠습니다.', 'Đã đảm nhận việc này thì tôi sẽ chịu trách nhiệm đến cùng.'],
      ],
      mistakes: [
        ['학생인 이상 열심히 공부했어요.', '학생인 이상 열심히 공부해야 해요.', 'Vế sau diễn tả nghĩa vụ/quyết tâm; không chỉ kể quá khứ đã làm.'],
        ['어제 약속한 이상 오늘 늦었어요.', '어제 약속한 이상 오늘 늦으면 안 돼요.', 'Không dùng cấu trúc này để giải thích lỗi đã xảy ra; vế sau là chuẩn mực/hệ quả cần theo.'],
      ],
      drills: [
        ['_________________ 규칙을 지켜야 합니다. (đã là thành viên)', '회원인 이상', ['회원이려면', '회원에 어긋나서', '회원이지 않을 수 없어서'], 'N인 이상: 회원인 이상.'],
        ['_________________ 끝까지 책임질게요. (đã bắt đầu)', '시작한 이상', ['시작하려면', '시작에 어긋나서', '시작하지 않을 수 없어서'], 'V-(으)ㄴ 이상: 시작한 이상.'],
      ],
    },
    {
      t: 'V-지 않을 수 없다',
      f: 'V + -지 않을 수 없다 (không thể không…, buộc phải…)',
      m: 'Phủ định kép nhấn mạnh rằng không thể tránh khỏi hoặc buộc phải làm gì đó vì hoàn cảnh, trách nhiệm, lương tâm hay cảm xúc; trang trọng hơn lời nói thường ngày.',
      conj: 'Bỏ 다 thêm -지 않을 수 없다: 하다 → 하지 않을 수 없다, 가다 → 가지 않을 수 없다, 지적하다 → 지적하지 않을 수 없다, 사과하다 → 사과하지 않을 수 없다. Quá khứ: -지 않을 수 없었다.',
      use: 'Bắt buộc: 규칙을 어긴 사람은 지적하지 않을 수 없어요. Cảm xúc: 그 장면을 보고 눈물이 나지 않을 수 없었어요.',
      cond: 'Hành động/trạng thái không thể tránh khỏi do lý do khách quan hoặc đạo lý; thường trang trọng, văn viết/nói nhấn mạnh. Không dùng cho mệnh lệnh/đề nghị “하지 않을 수 없으세요”; không dùng khi chỉ nêu khả năng đơn thuần.',
      exc: 'Không nói “가지 않을 수 없으세요” (mệnh lệnh). Khác V-(으)ㄹ 수밖에 없다 (không còn cách nào khác, nhấn mạnh lựa chọn duy nhất) và V-아/어야 하다 (phải làm, nghĩa vụ trung tính): -지 않을 수 없다 là phủ định kép, thường mang tính nhấn mạnh/trang trọng hơn.',
      cmp: 'So với -(으)ㄹ 수밖에 없다 (không còn cách khác) và -아/어야 하다 (phải): -지 않을 수 없다 nhấn mạnh “không thể không làm” do tất yếu/đạo lý, hay dùng để giải thích hành động đã làm hoặc sẽ làm.',
      ex: [
        ['친구가 규칙을 어겼다고 해도 그냥 지나치지 않을 수 없었어요.', 'Dù bạn vi phạm quy tắc tôi cũng không thể bỏ qua.'],
        ['어른이 계셔서 자리를 양보하지 않을 수 없었어요.', 'Vì có người lớn nên tôi không thể không nhường ghế.'],
        ['그 영화를 보고 감동하지 않을 수 없었습니다.', 'Xem phim đó tôi không thể không cảm động.'],
      ],
      mistakes: [
        ['규칙을 꼭 지키지 않을 수 없으세요.', '규칙을 꼭 지켜야 해요.', 'Cấu trúc này không dùng cho mệnh lệnh/đề nghị với người nghe.'],
        ['시간이 없어서 학교에 가지 않을 수 없었어요.', '시간이 없어서 학교에 가지 않을 수 없었어요.', 'Câu đúng; cần phân biệt với “갈 수밖에 없었어요” (không còn cách khác) — cả hai gần nghĩa nhưng sắc thái khác.'],
      ],
      drills: [
        ['친구가 실수했지만 _________________. (không thể không chỉ ra)', '지적하지 않을 수 없었어요', ['지적할 수밖에 없으세요', '지적하려면 안 돼요', '지적에 어긋났어요'], 'V-지 않을 수 없다: 지적하지 않을 수 없었어요.'],
        ['어른이 서 계셔서 _________________. (không thể không nhường ghế)', '자리를 양보하지 않을 수 없어요', ['자리를 양보할 수밖에 없으세요', '자리를 양보하려면 안 돼요', '자리를 양보에 어긋나요'], 'V-지 않을 수 없다: 양보하지 않을 수 없어요.'],
      ],
    },
    {
      t: 'N에 어긋나다',
      f: 'N + 에 어긋나다 (trái với, không hợp với, đi ngược chuẩn mực/quy tắc)',
      m: 'Nêu điều gì đó trái, lệch hoặc không phù hợp với chuẩn mực, quy tắc, sự thật, lương tâm; thường dùng để đánh giá hành vi/ý kiến.',
      conj: 'Gắn sau danh từ: 규칙에 어긋나다, 예절에 어긋나다, 규정에 어긋나다, 상식에 어긋나다, 사실에 어긋나다, 약속에 어긋나다. Dạng bổ nghĩa danh từ: 규칙에 어긋나는 행동, 사실에 어긋나는 내용.',
      use: 'Đánh giá: 그런 말은 예절에 어긋나요. Bổ nghĩa: 규정에 어긋나는 행동은 벌점을 받을 수 있어요.',
      cond: 'N thường là chuẩn mực/quy tắc/sự thật/đạo lý; chủ ngữ là hành vi, lời nói, nội dung. Không dùng cho việc vi phạm một quy định cụ thể một cách trung tính? “규칙을 어기다” tự nhiên hơn khi nói hành động cụ thể; “규칙에 어긋나다” nhấn mạnh tính trái chuẩn.',
      exc: 'Không nói “규칙에 어긴 행동” → 규칙에 어긋나는 행동 / 규칙을 어긴 행동. Khác N을/를 어기다 (vi phạm trực tiếp quy tắc, lời hứa) và N에 맞지 않다 (không hợp với, phạm vi rộng, có thể thời trang/kích cỡ): N에 어긋나다 trang trọng, nhấn mạnh trái chuẩn mực/đạo lý.',
      cmp: 'So với N을/를 어기다 (chủ động không theo quy tắc/lời hứa) và N에 맞지 않다 (không vừa/không phù hợp): N에 어긋나다 nhấn mạnh sự lệch chuẩn, thường dùng với 예절/상식/사실/규정.',
      ex: [
        ['그런 행동은 기본 예절에 어긋납니다.', 'Hành vi như vậy trái với phép lịch sự cơ bản.'],
        ['이 기사는 사실에 어긋나는 내용을 담고 있어요.', 'Bài báo này chứa nội dung trái với sự thật.'],
        ['규정에 어긋나는 주차는 벌금 대상입니다.', 'Đỗ xe trái quy định là đối tượng bị phạt.'],
      ],
      mistakes: [
        ['그 말은 예절을 어긋나요.', '그 말은 예절에 어긋나요.', 'Cấu trúc cố định dùng trợ từ 에: 예절에 어긋나다.'],
        ['규칙에 어긴 행동을 했어요.', '규칙에 어긋나는 행동을 했어요.', 'Không dùng 어기다 với 에; dùng 어긋나다 hoặc “규칙을 어긴 행동”.'],
      ],
      drills: [
        ['그런 말은 상대방에게 _________________. (trái với phép lịch sự)', '예절에 어긋나요', ['예절을 어긋나요', '예절이 어긋나요', '예절에 어기세요'], 'N에 어긋나다: 예절에 어긋나요.'],
        ['_________________ 행동은 하지 마세요. (trái với quy định)', '규정에 어긋나는', ['규정을 어긋나는', '규정에 어긴', '규정이 어긋나는'], 'Dạng bổ nghĩa: 규정에 어긋나는 행동.'],
      ],
    },
    {
      t: 'V-(으)려면',
      f: 'V + -(으)려면 (nếu muốn…, muốn… thì…)',
      m: 'Dạng rút gọn của -(으)려고 하면: nêu ý định/nguyện vọng ở vế trước “nếu muốn làm… thì…”, vế sau là điều kiện cần, lời khuyên hoặc khả năng.',
      conj: 'Bỏ 다 thêm -(으)려면: 가다 → 가려면, 하다 → 하려면, 먹다 → 먹으려면, 받다 → 받으려면, 읽다 → 읽으려면; ㄹ: 살다 → 살려면. Dạng đầy đủ: 가려고 하면.',
      use: 'Điều kiện: 도서관에서 책을 빌리려면 학생증이 필요해요. Lời khuyên: 시험에 합격하려면 매일 복습해야 해요.',
      cond: 'Vế trước là ý định của chủ ngữ (thường người nói/người nghe), vế sau là điều kiện cần hoặc lời khuyên; không dùng cho sự việc đã xảy ra trong quá khứ. Chủ ngữ hai vế có thể khác nếu nêu điều kiện khách quan.',
      exc: 'Không nói “어제 규칙을 지키려면 일찍 갔어요” (quá khứ). Khác -(으)려고 (mục đích, cùng chủ ngữ, vế sau là hành động) và -기 위해서는 (để… thì, trang trọng, nhấn mạnh mục đích): -(으)려면 là giả định “nếu muốn… thì phải…”.',
      cmp: 'So với -(으)려고 (định làm… để làm gì) và -기 위해서는 (để… thì): -(으)려면 luôn có vế sau là điều kiện/lời khuyên, thường đi với -아/어야 하다, -는 게 좋다, -(으)세요, -이/가 필요하다.',
      ex: [
        ['도서관에서 책을 빌리려면 학생증이 있어야 해요.', 'Muốn mượn sách ở thư viện thì phải có thẻ sinh viên.'],
        ['규칙을 잘 모르려면 먼저 안내문을 읽어 보세요.', 'Nếu muốn biết rõ quy tắc thì trước tiên hãy đọc tờ hướng dẫn.'],
        ['조용한 곳에서 공부하려면 도서관이 좋아요.', 'Nếu muốn học ở nơi yên tĩnh thì thư viện là tốt.'],
      ],
      mistakes: [
        ['어제 늦게 가려면 택시를 탔어요.', '어제 늦게 가서 택시를 탔어요.', '-(으)려면 dùng cho ý định/điều kiện hiện tại-tương lai, không kể quá khứ.'],
        ['시험에 합격하려면 매일 복습했어요.', '시험에 합격하려면 매일 복습해야 해요.', 'Vế sau là điều kiện/lời khuyên, không dùng quá khứ đơn mô tả việc đã làm.'],
      ],
      drills: [
        ['_________________ 학생증이 필요해요. (nếu muốn mượn sách)', '책을 빌리려면', ['책을 빌리지 않을 수 없어서', '책을 빌린 이상', '책에 어긋나면'], 'V-(으)려면: 빌리려면.'],
        ['_________________ 먼저 안내문을 읽으세요. (nếu muốn biết quy tắc)', '규칙을 알려면', ['규칙을 아는 이상', '규칙에 어긋나려면', '규칙을 알지 않을 수 없어서'], 'V-(으)려면: 알려면.'],
      ],
    },
  ],
  dialogues: [
    {
      title: 'Nhắc bạn giữ trật tự trong thư viện',
      setting: 'Mai và Jihun học cùng nhau ở thư viện. Jihun nghe điện thoại và ăn bim bim, Mai nhắc nhẹ.',
      cast: ['마이 (Mai)', '지훈 (Jihun)'],
      practice: 'Đóng vai Mai và Jihun: Mai nhắc Jihun bằng N에 어긋나다, -는 이상, -지 않을 수 없다; Jihun xin lỗi, giải thích; Mai gợi ý bằng -(으)려면; hai người thống nhất quy tắc và quay lại học.',
      turns: [
        ['마이', '지훈아, 여기 도서관이니까 통화는 밖에서 하는 게 좋겠어.', 'Jihun này, đây là thư viện nên gọi điện ra ngoài thì tốt hơn.'],
        ['지훈', '아, 미안. 급한 전화라서 나도 모르게 받았어. 그런데 배가 고파서 과자도 먹으려고 했는데 괜찮지?', 'À, xin lỗi. Điện gấp quá nên tôi lỡ nghe. Mà tôi đói nên định ăn bim bim, được không?'],
        ['마이', '도서관 규칙에 어긋나는 행동이야. 음식은 1층 카페에서만 먹을 수 있어.', 'Đó là hành vi trái nội quy thư viện. Đồ ăn chỉ được ăn ở quán cà phê tầng một.'],
        ['지훈', '정말? 몰랐어. 그런데 여기 사람이 별로 없는데 조용히 먹으면 안 될까?', 'Thật à? Tôi không biết. Nhưng đây ít người, ăn yên lặng không được sao?'],
        ['마이', '규칙을 지키기로 한 이상 조용히 먹는 것도 안 돼. 나도 지적하지 않을 수 없어서 말하는 거야.', 'Đã thống nhất tuân thủ quy tắc thì ăn yên lặng cũng không được. Tôi cũng không thể không nhắc nên mới nói.'],
        ['지훈', '알겠어. 미안해. 그런데 도서관에서 음식은 왜 금지되어 있어?', 'Hiểu rồi. Xin lỗi. Nhưng vì sao thư viện cấm đồ ăn?'],
        ['마이', '책에 음식물이 묻거나 냄새가 나면 다른 사람이 불편하니까. 간식이 먹고 싶으려면 1층 카페에 가서 먹고 와.', 'Vì đồ ăn dính vào sách hoặc có mùi sẽ làm người khác khó chịu. Nếu muốn ăn nhẹ thì xuống quán tầng một ăn rồi lên.'],
        ['지훈', '좋아. 전화도 다 끝났으니까 이제 조용히 공부하자. 알려 줘서 고마워.', 'Được. Điện cũng xong rồi giờ học yên lặng nhé. Cảm ơn đã nhắc.'],
      ],
      vocab: [
        ['통화', 'cuộc gọi'],
        ['금지되다', 'bị cấm'],
        ['음식물', 'thức ăn, đồ ăn'],
        ['지적하다', 'chỉ ra, nhắc lỗi'],
      ],
      grammar: [
        ['N에 어긋나다', 'Trái với', '“도서관 규칙에 어긋나는 행동이야”.'],
        ['A/V-(으)ㄴ/는 이상', 'Đã… thì', '“규칙을 지키기로 한 이상 조용히 먹는 것도 안 돼”.'],
        ['V-지 않을 수 없다', 'Không thể không', '“나도 지적하지 않을 수 없어서 말하는 거야”.'],
      ],
      qs: [
        ['Jihun làm gì trái nội quy thư viện?', 'Nghe điện thoại trong thư viện và định ăn bim bim', ['Trả sách muộn và làm ồn ở cửa', 'Không mang thẻ sinh viên', 'Ngủ gật trên bàn học'], 'Jihun nghe điện thoại “급한 전화라서 나도 모르게 받았어” và định ăn bim bim; Mai nói “도서관 규칙에 어긋나는 행동이야”.', 'easy'],
        ['Mai khuyên Jihun làm gì nếu muốn ăn nhẹ?', 'Xuống quán cà phê tầng một ăn rồi quay lại', ['Ra ngoài đường ăn rồi không quay lại', 'Ăn trong phòng học và giấu đi', 'Nhịn đến khi về nhà'], 'Mai nói “간식이 먹고 싶으려면 1층 카페에 가서 먹고 와”.', 'easy'],
      ],
    },
    {
      title: 'Đi làm muộn và quy định công ty',
      setting: 'Haneul mới đi làm thêm tại quán cà phê, hôm nay đến muộn. Chị Minji là quản lý ca nhắc nhở và giải thích quy định.',
      cast: ['민지 (Minji)', '하늘 (Haneul)'],
      practice: 'Đóng vai Minji và Haneul: Minji nhắc quy định đi làm đúng giờ, đồng phục, điện thoại; Haneul xin lỗi, giải thích lý do, hỏi cách khắc phục; dùng -(으)ㄴ/는 이상, -지 않을 수 없다, N에 어긋나다, -(으)려면.',
      turns: [
        ['민지', '하늘 씨, 오늘 십 분 늦었어요. 무슨 일 있었어요?', 'Haneul, hôm nay em muộn mười phút. Có chuyện gì à?'],
        ['하늘', '죄송합니다. 버스를 놓쳐서 늦었어요. 다음부터는 시간을 지키겠습니다.', 'Em xin lỗi. Em lỡ xe buýt nên đến muộn. Từ sau em sẽ giữ giờ.'],
        ['민지', '알겠어요. 그런데 아르바이트를 시작한 이상 근무 시간은 꼭 지켜야 해요. 특히 아침 시간에는 손님이 많아요.', 'Hiểu rồi. Nhưng đã bắt đầu làm thêm thì phải giữ giờ làm. Nhất là buổi sáng khách đông.'],
        ['하늘', '네, 명심하겠습니다. 그런데 오늘 복장 규정도 제가 잘못한 것 같아요. 앞치마를 안 가져왔어요.', 'Vâng, em nhớ rồi. Nhưng hôm nay đồng phục em cũng làm sai. Em không mang tạp dề.'],
        ['민지', '복장 규정에 어긋나면 손님에게 실례가 돼요. 이번에는 제가 빌려줄 수 있지만 다음에는 꼭 챙겨 오세요.', 'Nếu trái quy định trang phục thì thất lễ với khách. Lần này chị có thể cho mượn nhưng lần sau nhớ mang.'],
        ['하늘', '감사합니다. 그리고 근무 중에 휴대폰을 보는 것도 안 되는 거죠?', 'Cảm ơn chị. Và trong giờ làm cũng không được xem điện thoại phải không?'],
        ['민지', '네. 꼭 봐야 하려면 잠깐 쉬는 시간에 보거나 관리자에게 먼저 말해요. 규칙을 어기면 저도 지적하지 않을 수 없어요.', 'Vâng. Nếu thật sự cần xem thì xem vào giờ nghỉ hoặc nói trước với quản lý. Vi phạm quy tắc thì chị cũng không thể không nhắc.'],
        ['하늘', '알겠습니다. 오늘 일한 뒤에 규칙을 다시 확인하고, 내일은 십 분 일찍 오겠습니다.', 'Vâng. Làm xong hôm nay em sẽ xem lại quy tắc, mai em đến sớm mười phút.'],
      ],
      vocab: [
        ['근무 시간', 'giờ làm việc'],
        ['복장 규정', 'quy định trang phục'],
        ['앞치마', 'tạp dề'],
        ['관리자', 'người quản lý'],
      ],
      grammar: [
        ['A/V-(으)ㄴ/는 이상', 'Đã… thì', '“아르바이트를 시작한 이상 근무 시간은 꼭 지켜야 해요”.'],
        ['N에 어긋나다', 'Trái với', '“복장 규정에 어긋나면 손님에게 실례가 돼요”.'],
        ['V-(으)려면', 'Nếu muốn', '“꼭 봐야 하려면 잠깐 쉬는 시간에 보거나…”.'],
      ],
      qs: [
        ['Haneul đã vi phạm những gì?', 'Đến muộn mười phút và không mang tạp dề', ['Không mang thẻ nhân viên và nói chuyện điện thoại', 'Nghỉ giữa ca mà không xin phép', 'Làm đổ cà phê của khách'], 'Haneul nói “십 분 늦었어요”, “앞치마를 안 가져왔어요”.', 'easy'],
        ['Minji nói gì về việc dùng điện thoại trong giờ làm?', 'Không được xem, trừ giờ nghỉ hoặc báo trước với quản lý', ['Được xem nếu không có khách', 'Chỉ được xem khi nhắn tin', 'Được xem bất cứ lúc nào nếu giấu đi'], 'Minji nói “꼭 봐야 하려면 잠깐 쉬는 시간에 보거나 관리자에게 먼저 말해요”.', 'medium'],
      ],
    },
  ],
  listening: [
    {
      title: 'Thông báo nội quy thư viện',
      context: 'Thông báo đầu giờ tại thư viện trường về giờ mở cửa, mượn trả sách, đồ ăn, tiếng ồn và phòng học nhóm.',
      difficulty: 'medium',
      script: [
        ['안내', '도서관을 이용하시는 학생 여러분께 안내 말씀 드립니다. 도서관은 오전 아홉 시부터 오후 아홉 시까지 운영합니다.'],
        ['안내', '책을 빌리려면 학생증이 필요하고, 한 번에 다섯 권까지 두 주 동안 빌릴 수 있습니다.'],
        ['안내', '음식물과 음료는 1층 카페에서만 드실 수 있으며, 책을 읽는 공간에서는 먹지 마세요.'],
        ['안내', '통화는 건물 밖이나 1층 로비에서 해 주시고, 공부하는 공간에서는 휴대폰을 무음으로 해 주세요.'],
        ['안내', '반납 날짜를 넘기면 하루에 이백 원씩 연체료가 붙습니다. 빌린 책을 잃어버리면 같은 책으로 변상해야 합니다.'],
        ['학생', '조별 과제 때문에 이야기해야 하는데 어디서 하면 되나요?'],
        ['안내', '2층에 예약제 그룹 스터디룸이 있습니다. 학생증으로 예약하시면 두 시간까지 이용할 수 있습니다.'],
      ],
      translation: 'Thông báo: Gửi sinh viên sử dụng thư viện. Thư viện mở từ chín giờ sáng đến chín giờ tối. / Thông báo: Muốn mượn sách cần thẻ sinh viên, mỗi lần tối đa năm cuốn trong hai tuần. / Thông báo: Đồ ăn và nước chỉ dùng ở quán tầng một, không ăn ở khu vực đọc sách. / Thông báo: Hãy gọi điện ở ngoài tòa nhà hoặc sảnh tầng một, ở khu vực học để điện thoại im lặng. / Thông báo: Quá ngày trả bị phí trễ hạn hai trăm won mỗi ngày. Làm mất sách mượn phải đền bằng sách cùng loại. / Sinh viên: Em cần nói chuyện làm bài nhóm thì làm ở đâu? / Thông báo: Tầng hai có phòng thảo luận nhóm đặt trước. Đặt bằng thẻ sinh viên thì dùng được đến hai tiếng.',
      qs: [
        ['detail', 'Sinh viên có thể mượn bao nhiêu sách và trong bao lâu?', 'Tối đa năm cuốn trong hai tuần', ['Ba cuốn trong một tuần', 'Năm cuốn trong một tháng', 'Không giới hạn số lượng trong hai tuần'], 'Thông báo nói “한 번에 다섯 권까지 두 주 동안 빌릴 수 있습니다”.', 'easy'],
        ['main_idea', 'Muốn làm việc nhóm nói chuyện thì nên làm gì?', 'Đặt phòng thảo luận nhóm ở tầng hai bằng thẻ sinh viên', ['Nói chuyện trong khu vực đọc sách thật nhỏ', 'Ra quán cà phê tầng một và không quay lại', 'Dùng điện thoại trong thư viện'], 'Thông báo nói “2층에 예약제 그룹 스터디룸이 있습니다. 학생증으로 예약하시면…”.', 'easy'],
      ],
    },
    {
      title: 'Định hướng nội quy cho nhân viên mới',
      context: 'Quản lý nói với nhân viên mới về giờ làm, đồng phục, điện thoại, nghỉ phép và quy trình nhắc nhở khi vi phạm.',
      difficulty: 'medium',
      script: [
        ['관리자', '여러분, 입사를 환영합니다. 오늘은 꼭 지켜야 할 규칙 몇 가지를 안내하겠습니다.'],
        ['관리자', '근무 시간은 오전 아홉 시부터 오후 여섯 시까지이고, 점심시간은 한 시간입니다. 출근할 때는 반드시 출입증을 찍어 주세요.'],
        ['관리자', '복장은 단정하게 입어야 하며, 고객을 만날 때는 이름표를 꼭 달아야 합니다.'],
        ['관리자', '업무 중 휴대폰 사용은 긴급한 경우를 제외하고는 삼가 주세요. 대신 쉬는 시간에 자유롭게 사용하실 수 있습니다.'],
        ['직원', '휴가를 신청하려면 언제까지 해야 하나요?'],
        ['관리자', '휴가는 최소 일주일 전에 신청해야 합니다. 갑자기 아플 때는 아침에 바로 연락해 주세요.'],
        ['직원', '규칙을 어기면 어떻게 되나요?'],
        ['관리자', '처음에는 구두로 주의를 드리고, 반복되면 문서로 경고합니다. 중요한 것은 같은 실수를 반복하지 않는 것입니다.'],
      ],
      translation: 'Quản lý: Chào mừng các bạn gia nhập. Hôm nay tôi sẽ thông báo vài quy tắc cần tuân thủ. / Quản lý: Giờ làm từ chín giờ sáng đến sáu giờ chiều, giờ trưa một tiếng. Đi làm nhớ quẹt thẻ ra vào. / Quản lý: Trang phục phải gọn gàng, khi gặp khách phải đeo thẻ tên. / Quản lý: Trong giờ làm tránh dùng điện thoại trừ trường hợp khẩn cấp. Bù lại giờ nghỉ có thể dùng thoải mái. / Nhân viên: Muốn xin nghỉ phép thì phải xin trước bao lâu? / Quản lý: Nghỉ phép phải xin trước ít nhất một tuần. Nếu đột ngột ốm hãy liên lạc ngay buổi sáng. / Nhân viên: Vi phạm quy tắc thì sao? / Quản lý: Lần đầu nhắc bằng lời, lặp lại sẽ cảnh cáo bằng văn bản. Điều quan trọng là không lặp lại cùng lỗi.',
      qs: [
        ['detail', 'Nhân viên nên làm gì khi bị ốm đột ngột?', 'Liên lạc ngay vào buổi sáng', ['Xin phép trước một tuần', 'Gửi email sau khi khỏi bệnh', 'Nhờ đồng nghiệp ký thay'], 'Quản lý nói “갑자기 아플 때는 아침에 바로 연락해 주세요”.', 'easy'],
        ['main_idea', 'Theo quản lý, điều quan trọng nhất khi vi phạm là gì?', 'Không lặp lại cùng lỗi', ['Không bao giờ bị nhắc nhở', 'Luôn phủ nhận lỗi', 'Chỉ chú ý đến hình thức phạt'], 'Quản lý nói “중요한 것은 같은 실수를 반복하지 않는 것입니다”.', 'medium'],
      ],
    },
  ],
  speaking: {
    situation: 'Bạn thấy một người bạn hoặc người quen đang làm ồn/nói to trên tàu điện hoặc xả rác ở nơi công cộng. Hãy nhắc nhở lịch sự: nêu quy tắc, giải thích lý do, đề nghị hợp tác và giữ thái độ tôn trọng.',
    samples: [
      ['실례지만, 여기는 조용히 해야 하는 곳이에요.', 'Xin lỗi, đây là nơi cần giữ yên lặng.'],
      ['다른 사람들도 이용하는 공공장소라서 통화는 짧게 해 주시면 좋겠어요.', 'Vì là nơi công cộng mọi người cùng dùng nên mong anh/chị gọi ngắn thôi.'],
      ['규칙에 어긋나는 것은 아니지만 서로 배려하면 더 편할 것 같아요.', 'Không hẳn trái quy tắc nhưng nếu quan tâm nhau sẽ thoải mái hơn.'],
      ['협조해 주셔서 감사합니다. 좋은 하루 보내세요.', 'Cảm ơn đã hợp tác. Chúc một ngày tốt lành.'],
    ],
    qa: [
      ['도서관에서 지켜야 할 규칙은 무엇이에요?', '음식물을 먹지 말고 조용히 해야 해요. 책을 빌리려면 학생증이 필요해요.'],
      ['친구가 규칙을 어겼을 때 어떻게 말해요?', '화를 내기보다 “여기 규칙이 있어. 우리 같이 지키자”라고 부드럽게 말해요.'],
      ['왜 규칙을 지켜야 할까요?', '규칙이 없으면 다른 사람에게 피해를 줄 수 있기 때문이에요. 하지만 규칙이 불합리하면 개선을 요청할 수도 있어요.'],
      ['내가 규칙을 어겼다는 지적을 들으면 어떻게 해요?', '먼저 변명하지 않고 인정하고 사과해요. 그리고 어떻게 고칠지 말해요.'],
    ],
    role: {
      roles: ['A: Nhân viên mới đi muộn, chưa thuộc quy định', 'B: Quản lý ca kiên nhẫn nhưng nghiêm túc'],
      prompt: 'A xin lỗi vì đi muộn và hỏi quy định; B giải thích bằng -(으)ㄴ/는 이상, N에 어긋나다, -지 않을 수 없다; A hỏi nếu muốn khắc phục thì làm gì bằng -(으)려면; B gợi ý; A cam kết và cảm ơn.',
      turns: [
        ['A', '관리자님, 오늘 버스를 놓쳐서 십 분 늦었습니다. 정말 죄송합니다.', 'Quản lý ơi, hôm nay em lỡ xe buýt nên muộn mười phút. Thành thật xin lỗi.'],
        ['B', '괜찮아요, 하지만 아르바이트를 시작한 이상 근무 시간은 지켜야 해요. 아침에는 손님이 많으니까요.', 'Không sao, nhưng đã bắt đầu làm thêm thì phải giữ giờ làm. Buổi sáng khách đông mà.'],
        ['A', '네, 명심하겠습니다. 그런데 제가 아직 복장 규정을 잘 몰라요. 앞치마는 꼭 써야 하나요?', 'Vâng, em nhớ rồi. Nhưng em chưa nắm rõ quy định trang phục. Có nhất định phải đeo tạp dề không ạ?'],
        ['B', '네, 앞치마를 안 쓰면 복장 규정에 어긋나요. 손님에게도 실례고요.', 'Vâng, không đeo tạp dề là trái quy định trang phục. Cũng thất lễ với khách.'],
        ['A', '알겠습니다. 휴대폰도 근무 중에는 보면 안 되는 거죠?', 'Vâng. Trong giờ làm cũng không được xem điện thoại phải không?'],
        ['B', '맞아요. 급한 연락이 있으면 관리자에게 먼저 말하고 잠깐 보세요. 규칙을 어긴 사람을 보면 저도 지적하지 않을 수 없어요.', 'Đúng. Nếu có liên lạc gấp hãy nói quản lý trước rồi xem chốc lát. Thấy người vi phạm chị cũng không thể không nhắc.'],
        ['A', '네, 오늘 퇴근한 뒤에 규칙을 다시 읽어 볼게요. 늦지 않으려면 몇 시에 집에서 나와야 할까요?', 'Vâng, tan làm hôm nay em sẽ đọc lại quy tắc. Nếu muốn không muộn thì mấy giờ phải ra khỏi nhà?'],
        ['B', '여덟 시 십 분 전에는 나오는 게 좋아요. 오늘 이야기해 줘서 고마워요.', 'Nên ra trước tám giờ mười phút. Cảm ơn em đã trao đổi hôm nay.'],
      ],
    },
    opinions: [
      ['Trình bày ý kiến: “Quy tắc càng nghiêm khắc càng tốt hay nên mềm dẻo?” Nêu quan điểm, ví dụ và điều kiện áp dụng.', 'Mở bài: quy tắc cần rõ ràng nhưng không phải càng nghiêm càng tốt → Thân bài: quy tắc rõ giúp công bằng, an toàn; quá nghiêm/không linh hoạt dễ gây bất mãn, làm người ta tìm cách lách; cần giải thích lý do, cơ chế góp ý, ngoại lệ hợp lý → Kết bài: mục tiêu là bảo vệ mọi người, không phải trừng phạt.', '저는 규칙은 분명해야 하지만 무조건 엄격할수록 좋다고 생각하지는 않습니다. 규칙이 없으면 사람들이 자기 편한 대로 행동해서 다른 사람에게 피해를 줄 수 있습니다. 그래서 학교나 회사에서는 최소한의 규칙이 필요합니다. 그러나 모든 상황을 획일적으로 처벌하면 사람들은 불만을 가지게 되고, 오히려 규칙을 피하려고 할 수 있습니다. 특히 처음 실수한 사람에게는 이유를 설명하고 고칠 기회를 주는 것이 좋습니다. 또한 규칙이 현실과 맞지 않으면 학생이나 직원이 개선을 요청할 수 있어야 합니다. 결국 규칙의 목적은 사람들을 통제하는 것이 아니라 서로 편하고 안전하게 생활하도록 돕는 것입니다.'], 
    ],
    reflex: [
      ['Bạn muốn nói “Đã là thành viên thì phải tuân thủ quy tắc.”', '회원인 이상 규칙을 지켜야 해요.'],
      ['Bạn muốn nói “Tôi không thể không nhắc bạn.”', '친구를 지적하지 않을 수 없었어요.'],
      ['Bạn muốn nói “Hành vi đó trái với phép lịch sự.”', '그 행동은 예절에 어긋나요.'],
      ['Bạn muốn nói “Nếu muốn mượn sách thì cần thẻ sinh viên.”', '책을 빌리려면 학생증이 필요해요.'],
    ],
    self: [
      'Tôi giải thích được quy tắc, lý do và đề nghị hợp tác rõ ràng.',
      'Tôi dùng đúng ít nhất ba cấu trúc của bài khi nêu nghĩa vụ, bắt buộc, trái chuẩn và điều kiện.',
      'Tôi nhắc nhở hoặc xin lỗi đúng mức, không làm người khác mất mặt.',
      'Tôi nói liên tục 5–7 câu, giọng điệu lịch sự, phù hợp vai.',
    ],
    criteria: [
      'Nội dung: nêu quy tắc, lý do, đề nghị hợp tác/xin lỗi, biện pháp khắc phục (30 điểm).',
      'Ngữ pháp: dùng đúng ít nhất ba cấu trúc của bài (25 điểm).',
      'Từ vựng: từ lễ nghi, quy tắc, vi phạm chính xác (20 điểm).',
      'Mạch lạc: trình tự rõ ràng, giọng điệu thuyết phục (15 điểm).',
      'Phát âm, ngữ điệu và thái độ: rõ ràng, tôn trọng, không gay gắt (10 điểm).',
    ],
  },
  readings: [
    {
      title: 'Quy tắc không chỉ để cấm đoán',
      text: '많은 사람들이 규칙을 들으면 ‘자유를 제한하는 것’이라고 생각한다. 그러나 공공장소의 규칙은 다른 사람의 자유를 지키기 위해 필요하다. 예를 들어 도서관에서 음식물을 금지하는 것은 책을 보호하고 다른 사람이 집중할 수 있도록 하기 위해서이다. 지하철에서 통화를 짧게 하라는 것도 마찬가지이다. 또한 규칙은 모든 사람에게 똑같이 적용될 때 공정하다고 느껴진다. 다만 규칙이 현실과 맞지 않거나 설명이 부족하면 사람들은 불만을 가지기 쉽다. 그러므로 좋은 규칙은 금지 사항만 나열하는 것이 아니라 그 이유를 알려 주고, 불편한 점을 말할 수 있는 창구를 마련해야 한다. 규칙을 지키는 것은 참는 일이 아니라 서로의 일상을 존중하는 방법이다.',
      translation: 'Nhiều người nghe đến quy tắc thì nghĩ là “hạn chế tự do”. Nhưng quy tắc nơi công cộng cần để bảo vệ tự do của người khác. Ví dụ cấm đồ ăn ở thư viện là để bảo vệ sách và giúp người khác tập trung. Gọi điện ngắn trên tàu điện cũng vậy. Ngoài ra quy tắc được thấy công bằng khi áp dụng như nhau cho mọi người. Tuy nhiên nếu quy tắc không hợp thực tế hoặc thiếu giải thích, người ta dễ bất mãn. Vì vậy quy tắc tốt không chỉ liệt kê điều cấm mà còn cho biết lý do và tạo kênh để nói điểm bất tiện. Tuân thủ quy tắc không phải việc nhịn nhục mà là cách tôn trọng đời sống của nhau.',
      vocab: [
        ['제한하다', 'hạn chế', 'Danh từ 제한; kết hợp: 자유를 제한하다.'],
        ['보호하다', 'bảo vệ', 'Danh từ 보호; kết hợp: 책을 보호하다.'],
        ['적용되다', 'được áp dụng', 'Danh từ 적용; kết hợp: 모든 사람에게 적용되다.'],
        ['창구', 'kênh, đầu mối tiếp nhận', 'Kết hợp: 의견을 말할 창구를 마련하다.']
      ],
      qs: [
        ['main_idea', 'Theo bài, mục đích của quy tắc nơi công cộng là gì?', 'Bảo vệ tự do và đời sống của người khác, không chỉ để hạn chế', ['Tước bỏ hoàn toàn tự do cá nhân', 'Làm cho mọi người sợ người quản lý', 'Chỉ để trang trí bảng thông báo'], 'Bài nêu “다른 사람의 자유를 지키기 위해 필요하다” và “서로의 일상을 존중하는 방법”.'],
        ['detail', 'Theo bài, khi nào quy tắc dễ gây bất mãn?', 'Khi không phù hợp thực tế hoặc thiếu giải thích', ['Khi áp dụng công bằng cho mọi người', 'Khi có kênh tiếp nhận góp ý', 'Khi quy tắc được viết rõ ràng'], 'Bài ghi “규칙이 현실과 맞지 않거나 설명이 부족하면 사람들은 불만을 가지기 쉽다”.'],
      ],
    },
    {
      title: 'Một lời nhắc nhở tử tế',
      text: '지수 씨는 회사에서 일할 때 이어폰을 끼고 음악을 듣곤 했다. 다른 사람에게 방해가 된다고 생각하지 않았기 때문이다. 어느 날 선배가 조용히 다가와 “지수 씨, 여기 업무 공간이라서 이어폰 소리가 조금 들리네요. 급한 업무가 아니면 작게 해 줄 수 있을까요?”라고 말했다. 지수 씨는 처음에는 기분이 상했지만, 선배가 다른 사람들 앞에서 지적하지 않고 따로 말해 준 것을 고맙게 생각했다. 그래서 “제가 신경 쓰지 못했네요. 죄송합니다. 앞으로는 이어폰을 끼고 업무할 때도 소리를 확인하겠습니다.”라고 대답했다. 그날 이후 지수 씨는 규칙을 지키려고 노력했고, 동료들 사이의 분위기도 더 좋아졌다.',
      translation: 'Jisu hay đeo tai nghe nghe nhạc khi làm việc ở công ty. Vì cô không nghĩ là ảnh hưởng người khác. Một hôm anh khóa trên đến gần nhẹ nhàng nói “Jisu, đây là không gian làm việc nên nghe hơi tiếng tai nghe. Nếu không phải việc gấp thì có thể nhỏ lại được không?”. Jisu lúc đầu hơi tự ái, nhưng biết ơn anh đã không chỉ lỗi trước người khác mà nói riêng. Vì vậy cô trả lời “Em đã không để ý. Xin lỗi. Từ sau em sẽ kiểm tra âm lượng kể cả khi đeo tai nghe làm việc”. Từ hôm đó Jisu cố gắng tuân thủ quy tắc, và không khí giữa đồng nghiệp cũng tốt hơn.',
      vocab: [
        ['이어폰', 'tai nghe', 'Kết hợp: 이어폰을 끼다.'],
        ['방해가 되다', 'gây cản trở, làm phiền', 'Kết hợp: 업무에 방해가 되다.'],
        ['기분이 상하다', 'bị tổn thương, phật lòng', 'Kết hợp: 기분이 상하다/풀리다.'],
        ['따로', 'riêng, tách riêng', 'Trái nghĩa 함께; kết hợp: 따로 말하다.']
      ],
      qs: [
        ['detail', 'Vì sao Jisu thấy biết ơn anh khóa trên?', 'Vì anh nhắc riêng chứ không chỉ lỗi trước mặt người khác', ['Vì anh tặng cô tai nghe mới', 'Vì anh làm hộ công việc cho cô', 'Vì anh xin nghỉ việc thay cô'], 'Bài ghi “다른 사람들 앞에서 지적하지 않고 따로 말해 준 것을 고맙게 생각했다”.'],
        ['inference', 'Bài muốn minh họa điều gì về cách góp ý?', 'Góp ý riêng, nhẹ nhàng và nêu lý do dễ được tiếp nhận hơn', ['Càng nói to trước đông người càng hiệu quả', 'Không bao giờ nên nhắc người khác', 'Chỉ quản lý mới được nhắc nhở'], 'Anh khóa trên nhắc riêng, dùng lời đề nghị lịch sự, giải thích lý do; Jisu nhận lỗi và sửa.'],
      ],
    },
  ],
  writing: [
    {
      title: 'Bản nội quy ngắn cho câu lạc bộ/thư viện',
      prompt: 'Viết bản nội quy 8–10 câu cho câu lạc bộ học tiếng Hàn hoặc phòng tự học: mục đích, giờ sinh hoạt, quy định giữ trật tự, vệ sinh, thiết bị, cách xin phép/nhắc nhở và biện pháp khi vi phạm. Dùng ít nhất ba cấu trúc của bài.',
      guide: [
        'Tiêu đề và mục đích ngắn gọn.',
        'Quy định chung; dùng N에 어긋나다, -(으)ㄴ/는 이상.',
        'Điều kiện sử dụng/đăng ký; dùng -(으)려면.',
        'Vi phạm và xử lý; dùng -지 않을 수 없다 nếu phù hợp; kết thúc lịch sự.',
      ],
      vocab: ['규칙', '규정', '질서', '금지하다', '신청하다', '준수하다', '주의를 주다', '협조하다'],
      grammar: ['A/V-(으)ㄴ/는 이상', 'V-지 않을 수 없다', 'N에 어긋나다', 'V-(으)려면'],
      sample: '한국어 말하기 동아리 “소리” 이용 규칙. 1. 이 동아리는 한국어를 연습하려는 학생 누구나 참여할 수 있습니다. 2. 정기 모임은 매주 수요일 오후 다섯 시부터 육 시 반까지 진행합니다. 3. 회원인 이상 모임 시작 십 분 전에 도착하고, 미리 연락 없이 두 번 빠지면 다음 달 활동에 제한이 있을 수 있습니다. 4. 모임 중에는 다른 사람이 말할 차례를 지켜 주고, 휴대폰은 무음으로 해 주세요. 5. 음식물을 먹으려면 건물 1층 카페를 이용하고, 교실에서 먹는 것은 규칙에 어긋납니다. 6. 장비를 빌리려면 활동 후 반드시 제자리에 돌려놓아야 합니다. 7. 규칙을 어기는 회원에게는 먼저 따로 이야기하고, 같은 문제가 반복되면 운영진이 주의를 줄 수밖에 없습니다. 8. 불편한 규칙은 언제든지 운영진에게 의견을 보내 주세요. 여러분의 협조를 부탁드립니다.',
      translation: 'Nội quy sử dụng câu lạc bộ nói tiếng Hàn “Sori”. 1. CLB mở cho mọi sinh viên muốn luyện tiếng Hàn. 2. Sinh hoạt định kỳ mỗi thứ Tư từ năm giờ đến sáu giờ rưỡi chiều. 3. Đã là thành viên thì phải đến trước mười phút, vắng không báo trước hai lần có thể bị hạn chế hoạt động tháng sau. 4. Trong giờ sinh hoạt tôn trọng lượt nói của người khác, để điện thoại im lặng. 5. Muốn ăn thì dùng quán tầng một, ăn trong lớp là trái quy tắc. 6. Muốn mượn thiết bị phải trả lại đúng chỗ sau hoạt động. 7. Thành viên vi phạm trước tiên được nói riêng, nếu lặp lại ban điều hành buộc phải nhắc nhở. 8. Quy tắc bất tiện hãy gửi ý kiến bất cứ lúc nào. Mong được hợp tác.',
      rubric: [
        ['Có tiêu đề, mục đích, quy định giờ/trật tự/vệ sinh/thiết bị, xử lý vi phạm', 30],
        ['Dùng đúng ít nhất ba cấu trúc của bài, văn phong nội quy rõ ràng', 30],
        ['Câu ngắn gọn, lịch sự, không mơ hồ', 20],
        ['Chính tả, dấu câu, độ dài yêu cầu', 20],
      ],
    },
    {
      title: 'Tin nhắn xin lỗi vì vi phạm quy định',
      prompt: 'Bạn đi làm thêm/đi học muộn hoặc quên giữ quy tắc (ồn ào, không mang đồng phục). Viết tin nhắn 8–10 câu cho quản lý/giáo viên: thừa nhận lỗi, giải thích ngắn, xin lỗi, nêu cách khắc phục và cam kết. Dùng ít nhất ba cấu trúc của bài.',
      guide: [
        'Mở đầu: chào và nêu ngắn việc cần xin lỗi.',
        'Thừa nhận lỗi, giải thích; dùng N에 어긋나다, -(으)ㄴ/는 이상.',
        'Đề xuất khắc phục; dùng -(으)려면, -지 않을 수 없다 nếu phù hợp.',
        'Xin lỗi, cảm ơn và cam kết; kết thúc lịch sự.',
      ],
      vocab: ['사과하다', '규칙', '규정', '위반하다', '주의를 주다', '개선하다', '협조하다', '약속'],
      grammar: ['A/V-(으)ㄴ/는 이상', 'V-지 않을 수 없다', 'N에 어긋나다', 'V-(으)려면'],
      sample: '관리자님, 안녕하세요. 오늘 아침 근무에 십 분 늦게 도착한 하늘입니다. 먼저 규칙을 지키지 못해 죄송합니다. 아르바이트를 시작한 이상 근무 시간을 지켜야 하는데, 버스를 놓쳐서 늦었습니다. 변명처럼 들릴 수 있지만, 그동안 출근 시간을 너무 늦게 잡은 제 잘못도 있었습니다. 손님들이 많은 시간에 자리를 비워 다른 직원에게 부담을 준 점도 반성합니다. 다음부터는 늦지 않으려면 집에서 십오 분 더 일찍 나오고, 버스뿐 아니라 지하철 시간도 함께 확인하겠습니다. 오늘은 퇴근 후에 근무 규칙을 다시 읽고 부족한 부분을 적어 두겠습니다. 같은 실수를 반복하면 관리자님께서 지적하지 않을 수 없으실 거라고 생각합니다. 다시 한번 사과드리며, 앞으로는 협조하는 직원이 되겠습니다. 감사합니다.',
      translation: 'Quản lý, xin chào. Em là Haneul, sáng nay đến làm muộn mười phút. Trước tiên xin lỗi vì không giữ quy tắc. Đã bắt đầu làm thêm thì phải giữ giờ làm nhưng em lỡ xe buýt. Nghe có thể như biện minh, nhưng em cũng có lỗi đặt giờ đi làm quá muộn. Em cũng hối lỗi vì để trống chỗ lúc khách đông gây gánh nặng cho nhân viên khác. Từ sau để không muộn em sẽ ra khỏi nhà sớm hơn mười lăm phút và kiểm tra cả giờ tàu điện chứ không chỉ xe buýt. Hôm nay tan làm em sẽ đọc lại nội quy làm việc và ghi chỗ thiếu. Nếu lặp lại cùng lỗi chắc quản lý cũng không thể không nhắc. Một lần nữa xin lỗi và xin làm nhân viên hợp tác. Cảm ơn.',
      rubric: [
        ['Thừa nhận lỗi, giải thích ngắn, xin lỗi, khắc phục và cam kết rõ ràng', 30],
        ['Dùng đúng ít nhất ba cấu trúc của bài, giọng chân thành, lịch sự', 30],
        ['Không đổ lỗi cho người khác, có hành động cụ thể', 20],
        ['Chính tả, dấu câu, độ dài và văn phong tin nhắn', 20],
      ],
    },
  ],
  pronunciation: {
    title: 'Ngắt nhịp và ngữ điệu trong câu dài',
    rule: 'Khi nói câu tiếng Hàn dài, hãy ngắt hơi ở ranh giới ngữ nghĩa: sau cụm chủ đề/chủ ngữ, sau cụm thời gian/địa điểm, sau mệnh đề phụ (khi, vì, nếu, nhưng), và trước các từ nối như 그러나, 따라서, 하지만. Không ngắt giữa trợ từ và danh từ đứng trước hoặc giữa cụm từ cố định. Ngữ điệu: câu kể thường xuống giọng ở cuối; câu hỏi có/không thường lên giọng cuối; câu hỏi có từ để hỏi (어디, 언제, 왜…) thường xuống hoặc ngang nhẹ ở cuối; khi liệt kê, lên nhẹ sau mỗi mục chưa kết thúc và xuống ở mục cuối. Ngắt nhịp phụ thuộc ý nghĩa và tốc độ nói, không có một cách duy nhất cho mọi câu, nhưng cần tránh ngắt làm mất nghĩa hoặc ngắt quá vụn.',
    examples: [
      ['학생 여러분, / 오늘은 / 도서관 이용 규칙에 대해 / 안내해 드리겠습니다.', 'Ngắt sau lời chào, cụm chủ đề, cụm “về quy tắc…” trước vị ngữ.'],
      ['규칙을 지키려면 / 먼저 안내문을 읽어야 합니다.', 'Ngắt sau mệnh đề điều kiện “nếu muốn…” trước kết luận.'],
      ['도서관에서는 조용히 하고, / 음식은 먹지 말고, / 책은 제자리에 두세요.', 'Liệt kê: ngắt sau mỗi mệnh đề, lên nhẹ ở giữa, xuống cuối.'],
      ['이 규칙을 지켜야 해요? (↗) / 네, 지켜야 해요. (↘)', 'Câu hỏi có/không lên giọng cuối; câu trả lời kể xuống giọng.'],
    ],
    mistakes: [
      'Ngắt giữa “도서관 / 이용 / 규칙에 / 대해” quá vụn khiến người nghe khó theo dõi ý chính.',
      'Nói câu hỏi có/không “지켜야 해요?” với giọng xuống đều như câu kể, dễ bị hiểu là đang khẳng định.',
      'Ngắt sau trợ từ: “학생 / 여러분” hoặc “규칙 / 을 지켜요” làm câu thiếu tự nhiên.',
    ],
    words: ['학생 여러분', '도서관 이용 규칙', '지키려면', '안내해 드리겠습니다', '조용히 하고', '협조해 주세요'],
    sentences: [
      '학생 여러분, 오늘은 도서관 이용 규칙에 대해 안내해 드리겠습니다.',
      '규칙을 지키려면 먼저 안내문을 읽어야 합니다.',
      '도서관에서는 조용히 하고, 음식은 먹지 말고, 책은 제자리에 두세요.',
      '이 규칙을 지켜야 해요? 네, 지켜야 해요.',
    ],
    quiz: [
      ['Cách ngắt nhịp tự nhiên nhất cho câu dài là gì?', '학생 여러분, / 오늘은 도서관 이용 규칙에 대해 / 안내해 드리겠습니다.', ['학생 / 여러분 오늘은 / 도서관 이용 / 규칙에 대해 안내해 / 드리겠습니다.', '학생 여러분 오늘은 / 도서관 / 이용 / 규칙에 / 대해 / 안내해 드리겠습니다.', '학생 여러분, 오늘은 / 도서관 이용 / 규칙에 대해 안내해 / 드리겠습니다.'], 'Ngắt sau lời chào và sau cụm chủ đề/bổ ngữ “về quy tắc sử dụng thư viện”, trước vị ngữ.'],
      ['Câu hỏi có/không “이 규칙을 지켜야 해요?” thường có ngữ điệu thế nào ở cuối?', 'Lên giọng ở cuối', ['Xuống giọng đều như câu kể', 'Không thay đổi giọng', 'Ngắt hơi thật dài ở giữa'], 'Câu hỏi có/không thường lên giọng cuối để phân biệt với câu kể.'],
      ['Khi liệt kê ba điều, ngữ điệu hợp lý là gì?', 'Lên nhẹ sau mỗi mục chưa hết và xuống ở mục cuối', ['Xuống thật mạnh sau mọi mục như đã kết thúc', 'Giữ giọng đều và nói thật nhanh không ngắt', 'Ngắt sau trợ từ trong từng mục'], 'Liệt kê dùng ngắt sau mỗi mệnh đề, lên nhẹ ở giữa để báo còn tiếp, xuống ở cuối.'],
      ['Vì sao không nên ngắt “도서관 / 이용 / 규칙에 / 대해”?', 'Vì ngắt quá vụn giữa cụm từ làm khó theo dõi ý', ['Vì tiếng Hàn không bao giờ ngắt hơi', 'Vì phải ngắt sau mỗi từ', 'Vì câu này là câu hỏi'], 'Cụm “도서관 이용 규칙에 대해” nên đọc liền theo nghĩa; ngắt vụn làm mất mạch.'],
    ],
  },
  culture: {
    title: 'Lễ nghi và quy tắc ứng xử ở Hàn Quốc',
    koTitle: '한국의 예절과 규칙',
    intro: 'Trong đời sống Hàn Quốc, phép lịch sự thể hiện khá rõ qua cách dùng kính ngữ, chào hỏi và quan hệ thứ bậc theo tuổi/tầng lớp trong gia đình, trường học, công ty. Khi gặp người lớn hoặc người trên, người Hàn thường cúi đầu nhẹ, dùng hai tay khi đưa/nhận đồ, và dùng kính ngữ; trong nhà thường cởi giày. Ở nơi công cộng, xếp hàng, giữ yên lặng trên tàu điện, nhường ghế ưu tiên và không quay phim/hút thuốc trái quy định được coi trọng. Tuy nhiên mức độ trang trọng khác nhau theo vùng, thế hệ, hoàn cảnh và mối quan hệ; nhiều người trẻ cũng có xu hướng linh hoạt hơn trong giao tiếp thân mật. Không nên cho rằng mọi người Hàn Quốc đều tuân theo cùng một chuẩn mực hoặc mọi hành vi đều giống nhau. Khi không chắc, cách tốt là quan sát, hỏi lịch sự và dùng kính ngữ an toàn.',
    examples: [
      'Chào người lớn: “안녕하세요, 선생님.” kèm cúi đầu nhẹ.',
      'Đưa/nhận đồ: dùng hai tay, hoặc tay phải đỡ tay trái khi đưa danh thiếp/quà.',
      'Trên tàu điện: nhường ghế ưu tiên “노약자석은 필요하신 분께 양보해 주세요.”',
      'Khi không chắc: “혹시 이렇게 하는 게 실례인가요?” (Không biết làm vậy có thất lễ không ạ?)',
    ],
    tips: [
      'Dùng kính ngữ khi mới gặp hoặc với người lớn tuổi; có thể chuyển sang thân mật nếu đối phương đề nghị.',
      'Trong nhà người Hàn thường cởi giày; nên quan sát hoặc hỏi trước khi bước vào phòng.',
      'Ở nơi công cộng giữ yên lặng, xếp hàng, tôn trọng ghế ưu tiên và quy định cấm hút thuốc/quay phim.',
      'Mức độ trang trọng và quy tắc có khác biệt theo gia đình, vùng, thế hệ; tránh khái quát “tất cả người Hàn đều như vậy”.',
    ],
    quiz: [
      ['Theo phần văn hóa, nhận định nào phù hợp nhất?', 'Kính ngữ, chào hỏi cúi đầu nhẹ, đưa/nhận bằng hai tay khá phổ biến, nhưng mức độ trang trọng khác nhau theo quan hệ, thế hệ, vùng', ['Mọi người Hàn Quốc luôn dùng kính ngữ với tất cả mọi người', 'Ở Hàn Quốc không có quy tắc nào nơi công cộng', 'Người Hàn Quốc không bao giờ cởi giày trong nhà'], 'Bài nêu các biểu hiện lễ nghi phổ biến nhưng nhấn mạnh khác biệt theo vùng, thế hệ, hoàn cảnh và không khái quát hóa.'],
      ['Bạn muốn hỏi lịch sự xem hành vi mình định làm có thất lễ không. Câu nào phù hợp nhất?', '“혹시 이렇게 하는 게 실례인가요?”', ['“이렇게 하는 게 당연하죠.”', '“실례지만 빨리 가 주세요.”', '“아무도 신경 안 써요.”'], 'Câu hỏi “혹시 … 실례인가요?” lịch sự, để ngỏ khả năng vi phạm; các câu còn lại khẳng định hoặc thúc ép.'],
    ],
  },
  extra: [
    ['speaking', 'speaking_response', 'medium', 2, 'Bạn muốn nói: “Đã là thành viên thì phải tuân thủ quy tắc.” Câu nào đúng nhất?', '회원인 이상 규칙을 지켜야 해요.', ['회원이려면 규칙을 지켜야 해요.', '회원에 어긋나서 규칙을 지켜야 해요.', '회원이지 않을 수 없어서 규칙을 지켜야 해요.'], 'N인 이상: đã là thành viên thì phải.'],
    ['speaking', 'speaking_response', 'hard', 3, 'Bạn muốn nói: “Tôi không thể không nhắc bạn vi phạm quy tắc.” Câu nào tự nhiên nhất?', '친구가 규칙을 어겨서 지적하지 않을 수 없었어요.', ['친구가 규칙을 어겨서 지적할 수밖에 없으세요.', '친구가 규칙을 어겨서 지적에 어긋났어요.', '친구가 규칙을 어겨서 지적하려면 안 돼요.'], 'V-지 않을 수 없다: không thể không nhắc, trang trọng/nhấn mạnh.'],
    ['writing', 'writing_task', 'medium', 2, 'Trong bản nội quy, câu nào diễn tả điều kiện “nếu muốn mượn thiết bị” đúng?', '장비를 빌리려면 신청서를 내야 해요.', ['장비를 빌리는 이상 신청서를 냈어요.', '장비를 빌리지 않을 수 없어서 신청서를 내야 해요.', '장비에 어긋나려면 신청서를 내야 해요.'], 'V-(으)려면: 빌리려면 + điều kiện/lời khuyên.'],
    ['writing', 'writing_task', 'hard', 3, 'Câu nào dùng N에 어긋나다 đúng?', '그런 말은 예절에 어긋나요.', ['그런 말은 예절을 어긋나요.', '그런 말은 예절이 어긋나요.', '그런 말은 예절에 어기세요.'], 'Cấu trúc cố định N에 어긋나다: 예절에 어긋나요.'],
    ['translation', 'translation_ko_vi', 'medium', 2, 'Dịch câu “규정에 어긋나는 행동은 하지 마세요.” sang tiếng Việt.', 'Đừng làm hành vi trái quy định.', ['Hãy làm theo quy định thật nghiêm khắc.', 'Đừng phá hủy quy định của công ty.', 'Quy định không cấm hành động đó.'], 'N에 어긋나는 = trái với; 행동 = hành vi.'],
    ['translation', 'translation_vi_ko', 'hard', 3, 'Chọn câu tiếng Hàn đúng cho: “Đã bắt đầu thì phải làm đến cùng.”', '시작한 이상 끝까지 해야 해요.', ['시작하려면 끝까지 해야 해요.', '시작에 어긋나면 끝까지 해야 해요.', '시작하지 않을 수 없어서 끝까지 해야 해요.'], 'V-(으)ㄴ 이상: 시작한 이상 + nghĩa vụ.'],
    ['situation', 'situation', 'medium', 2, 'Bạn muốn nhắc nhẹ một người đang nói to trên tàu điện. Câu nào phù hợp nhất?', '실례지만, 여기는 조용히 해야 하는 곳이에요.', ['실례지만, 여기서 더 크게 말해 주세요.', '당신은 왜 항상 시끄러워요?', '여기서는 말하면 안 돼요. 나가세요.'], 'Nhắc nhở lịch sự: 실례지만 + nêu quy tắc chung, không công kích cá nhân.'],
    ['situation', 'situation', 'hard', 3, 'Bạn nhận ra mình vi phạm quy định đồng phục. Câu nào phản hồi phù hợp nhất?', '제가 규정을 몰랐습니다. 죄송합니다. 내일부터 꼭 지키겠습니다.', ['규정이 이상해서 제 잘못은 아닙니다.', '다른 사람도 안 지켰는데 왜 저만 그래요?', '오늘은 그냥 넘어가 주세요. 다음에는 생각해 볼게요.'], 'Nhận lỗi, xin lỗi, cam kết khắc phục; các câu còn lại đổ lỗi hoặc mặc cả.'],
    ['integrated', 'sentence_order', 'hard', 3, 'Chọn thứ tự đúng: (1) 다른 사람에게 피해를 줄 수 있습니다 / (2) 규칙을 지키지 않으면 / (3) 그러므로 공공장소에서는 / (4) 서로 배려하며 질서를 지켜야 합니다', '규칙을 지키지 않으면 다른 사람에게 피해를 줄 수 있습니다. 그러므로 공공장소에서는 서로 배려하며 질서를 지켜야 합니다.', ['다른 사람에게 피해를 줄 수 있습니다 규칙을 지키지 않으면 그러므로 공공장소에서는 서로 배려하며 질서를 지켜야 합니다.', '그러므로 공공장소에서는 서로 배려하며 질서를 지켜야 합니다 규칙을 지키지 않으면 다른 사람에게 피해를 줄 수 있습니다.', '서로 배려하며 질서를 지켜야 합니다 그러므로 공공장소에서는 규칙을 지키지 않으면 다른 사람에게 피해를 줄 수 있습니다.'], 'Trật tự: điều kiện/nguyên nhân (2) → hệ quả (1) → từ nối kết luận (3) → kết luận (4).'],
    ['integrated', 'fill_blank', 'medium', 2, 'Chọn cụm từ đúng điền vào chỗ trống: “_________________ 학생증이 필요해요.”', '책을 빌리려면', ['책을 빌리는 이상', '책에 어긋나면', '책을 빌리지 않을 수 없어서'], 'V-(으)려면: nếu muốn mượn sách thì cần thẻ sinh viên.'],
  ],
});
