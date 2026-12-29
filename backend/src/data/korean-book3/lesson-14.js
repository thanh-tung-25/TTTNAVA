import { defineLesson } from './compact.js';

export const lesson14 = defineLesson({
  number: 14,
  viTitle: 'Phim ảnh và truyền hình',
  koTitle: '영화와 드라마',
  topic: 'Chọn phim, bàn luận về phim truyền hình, diễn xuất và văn hóa xem phim',
  intro: {
    objectives: [
      'Hiểu và sử dụng từ vựng về phim điện ảnh, phim truyền hình, diễn xuất và đánh giá tác phẩm.',
      'Sử dụng A/V-(으)ㄴ/는 척하다, A-아/어 보이다, V-(으)ㄹ 뿐이다 và N에 대한 để nói giả vờ, vẻ ngoài, giới hạn và chủ đề liên quan.',
      'Nghe – đọc thông báo rạp phim, lời bình luận phim; viết bài cảm nhận phim và tin nhắn rủ bạn đi xem.',
    ],
    goals: [
      'Rủ bạn chọn phim, suất chiếu, chỗ ngồi và giải thích lý do chọn.',
      'Bày tỏ ý kiến về nội dung, diễn xuất, kết thúc phim một cách lịch sự.',
      'Cảnh báo spoiler, phân biệt cảm nhận chủ quan và đánh giá dựa trên dẫn chứng.',
    ],
    vocab: ['영화', '영화관', '개봉하다', '예매하다', '드라마', '시청률', '배우', '연기하다', '감동적이다', '결말', '자막', '장면'],
    grammar: ['A/V-(으)ㄴ/는 척하다', 'A-아/어 보이다', 'V-(으)ㄹ 뿐이다', 'N에 대한'],
    skills: [
      'Nghe – nói: nghe thông báo rạp, bàn luận phim, rủ bạn đi xem, tránh spoil.',
      'Đọc: bài giới thiệu phim/đánh giá, bài phân tích sức hút phim truyền hình Hàn Quốc.',
      'Viết: bài cảm nhận phim ngắn, tin nhắn rủ bạn đi xem phim kèm thông tin suất chiếu.',
    ],
    keys: [
      'A/V-(으)ㄴ/는 척하다 diễn tả hành vi giả vờ có chủ ý, khác với vẻ ngoài tự nhiên của A-아/어 보이다.',
      'A-아/어 보이다 nêu ấn tượng bề ngoài/cảm nhận trực quan “trông có vẻ…”, không khẳng định sự thật bên trong.',
      'N에 대한 đứng trước danh từ để nói “về/đối với N”; khi đứng trước động từ dùng N에 대해(서).',
    ],
  },
  vocab: [
    ['Phim điện ảnh', [
      ['영화', 'yeonghwa', 'N', 'phim', '주말에 친구와 영화를 보러 갈 거예요.', 'Cuối tuần tôi sẽ đi xem phim với bạn.', 'Kết hợp: 영화를 보다/만들다.']
      ,
      ['영화관', 'yeonghwagwan', 'N', 'rạp chiếu phim', '영화관에 사람이 많아서 표를 미리 예매했어요.', 'Rạp đông nên tôi đặt vé trước.', 'Kết hợp: 영화관에 가다/들어가다.']
      ,
      ['상영하다', 'sangyeonghada', 'V', 'chiếu (phim)', '이 영화는 다음 주부터 전국에서 상영해요.', 'Phim này từ tuần sau sẽ chiếu toàn quốc.', 'Danh từ 상영; kết hợp: 상영 시간.']
      ,
      ['개봉하다', 'gaebonghada', 'V', 'công chiếu, ra mắt', '새 영화가 내일 개봉한다고 해서 기대돼요.', 'Nghe nói phim mới mai công chiếu nên tôi mong.', 'Danh từ 개봉; kết hợp: 개봉일.']
      ,
      ['예매하다', 'yemaehada', 'V', 'đặt vé trước', '주말 저녁 표는 미리 예매하다 보니 좋은 자리를 잡았어요.', 'Vì đặt vé trước nên tôi có chỗ tốt cho suất tối cuối tuần.', 'Danh từ 예매; kết hợp: 예매창.']
      ,
      ['좌석', 'jwaseok', 'N', 'chỗ ngồi, ghế ngồi', '앞줄 좌석은 목이 아파서 뒤쪽으로 예매했어요.', 'Ghế hàng trước mỏi cổ nên tôi đặt phía sau.', 'Kết hợp: 좌석을 고르다/지정하다.']
      ,
      ['관객', 'gwanggaek', 'N', 'khán giả (rạp, triển lãm)', '그 영화는 관객이 백만 명이나 들었어요.', 'Phim đó thu hút tới một triệu khán giả.', 'Kết hợp: 관객 수; gần nghĩa 손님.']
      ,
      ['팝콘', 'papkon', 'N', 'bắp rang bơ', '팝콘을 먹으면서 영화를 보는 게 좋아요.', 'Tôi thích vừa xem phim vừa ăn bắp rang.', 'Kết hợp: 팝콘을 사다/나눠 먹다.']
      ,
      ['상영 시간', 'sangyeong sigan', 'N', 'giờ chiếu, thời lượng chiếu', '인터넷에서 상영 시간을 확인하고 출발해요.', 'Tôi kiểm tra giờ chiếu trên mạng rồi xuất phát.', 'Cụm danh từ; kết hợp: 상영 시간표.']
    ]],
    ['Truyền hình và chương trình', [
      ['드라마', 'deurama', 'N', 'phim truyền hình, drama', '요즘 보는 드라마가 너무 재미있어서 밤을 새웠어요.', 'Dạo này bộ phim tôi xem hay quá nên thức trắng đêm.', 'Kết hợp: 드라마를 보다/촬영하다.']
      ,
      ['방송', 'bangsong', 'N', 'việc phát sóng, chương trình phát sóng', '그 방송은 매주 금요일 밤에 나와요.', 'Chương trình đó phát mỗi tối thứ Sáu.', 'Động từ 방송하다; kết hợp: 방송을 보다.']
      ,
      ['채널', 'chaeneol', 'N', 'kênh truyền hình', '채널을 돌리다가 재미있는 다큐멘터리를 찾았어요.', 'Tôi chuyển kênh và tìm được phim tài liệu hay.', 'Kết hợp: 채널을 바꾸다/고정하다.']
      ,
      ['시청하다', 'sicheonghada', 'V', 'xem (truyền hình)', '가족과 함께 저녁 뉴스를 시청해요.', 'Tôi xem tin tức buổi tối cùng gia đình.', 'Danh từ 시청; kết hợp: 시청 시간.']
      ,
      ['시청률', 'sicheongnyul', 'N', 'tỷ lệ người xem', '그 드라마는 시청률이 이십 퍼센트를 넘었어요.', 'Bộ phim đó có tỷ lệ người xem vượt hai mươi phần trăm.', 'Kết hợp: 시청률이 높다/오르다.']
      ,
      ['예능 프로그램', 'yeneung peurogeuraem', 'N', 'chương trình giải trí', '예능 프로그램을 보다 보면 스트레스가 풀려요.', 'Xem chương trình giải trí thì tôi hết căng thẳng.', 'Thường nói tắt 예능; trái nghĩa 교양 프로그램.']
      ,
      ['다큐멘터리', 'dakyumenteori', 'N', 'phim tài liệu', '자연을 다룬 다큐멘터리를 보고 환경 문제를 생각했어요.', 'Xem phim tài liệu về thiên nhiên tôi nghĩ về môi trường.', 'Kết hợp: 다큐멘터리를 제작하다.']
      ,
      ['회차', 'hoecha', 'N', 'tập (phim), lần phát sóng', '이 드라마는 모두 열여섯 회차예요.', 'Bộ phim này có tất cả mười sáu tập.', 'Kết hợp: 마지막 회차; gần nghĩa 편.']
      ,
      ['줄거리', 'julgeori', 'N', 'nội dung tóm tắt, cốt truyện', '예고편만 보고 줄거리를 짐작하지 마세요.', 'Đừng chỉ xem trailer mà đoán cốt truyện.', 'Kết hợp: 줄거리를 소개하다/요약하다.']
    ]],
    ['Diễn xuất và sản xuất', [
      ['배우', 'baeu', 'N', 'diễn viên', '그 배우는 표정 연기가 정말 자연스러워요.', 'Diễn viên đó diễn biểu cảm thật tự nhiên.', 'Kết hợp: 주연 배우/조연 배우.']
      ,
      ['감독', 'gamdok', 'N', 'đạo diễn', '감독이 직접 무대에 올라와 관객에게 인사했어요.', 'Đạo diễn tự lên sân khấu chào khán giả.', 'Kết hợp: 영화 감독; động từ 감독하다.']
      ,
      ['주인공', 'ju-in-gong', 'N', 'nhân vật chính', '주인공이 마지막에 어떻게 되는지 궁금해요.', 'Tôi tò mò cuối cùng nhân vật chính thế nào.', 'Kết hợp: 주인공을 맡다.']
      ,
      ['연기하다', 'yeongihada', 'V', 'diễn xuất, đóng vai', '그는 악역을 연기하다 보니 욕을 많이 먹었어요.', 'Vì anh đóng vai phản diện nên bị chửi nhiều.', 'Danh từ 연기; kết hợp: 연기를 잘하다.']
      ,
      ['촬영하다', 'chwalyeonghada', 'V', 'quay phim', '이 장면은 실제 학교에서 촬영했어요.', 'Cảnh này được quay ở trường thật.', 'Danh từ 촬영; kết hợp: 촬영장.']
      ,
      ['장면', 'jangmyeon', 'N', 'cảnh, cảnh quay', '마지막 장면에서 갑자기 음악이 바뀌었어요.', 'Ở cảnh cuối nhạc đột ngột đổi.', 'Kết hợp: 명장면; gần nghĩa 컷.']
      ,
      ['대사', 'daesa', 'N', 'lời thoại', '이 영화의 대사가 너무 어려워서 자막을 봤어요.', 'Lời thoại phim này khó quá nên tôi xem phụ đề.', 'Kết hợp: 대사를 외우다/익히다.']
      ,
      ['자막', 'jamak', 'N', 'phụ đề', '한국어 실력을 키우려고 한국어 자막을 켜고 봐요.', 'Để nâng tiếng Hàn tôi bật phụ đề tiếng Hàn xem.', 'Kết hợp: 자막을 켜다/끄다.']
      ,
      ['제작하다', 'jejakhada', 'V', 'sản xuất, làm ra', '이 드라마는 삼 년 동안 제작했어요.', 'Bộ phim này được sản xuất trong ba năm.', 'Danh từ 제작; kết hợp: 제작 발표회.']
    ]],
    ['Đánh giá và cảm xúc', [
      ['재미있다', 'jaemiitda', 'A', 'thú vị, hay', '그 영화는 예고편만 봐도 재미있어 보여요.', 'Phim đó chỉ xem trailer đã thấy hay.', 'Bất quy tắc: 재미있어요; danh từ 재미.']
      ,
      ['감동적이다', 'gamdongjeogida', 'A', 'cảm động', '마지막 장면이 너무 감동적이라서 눈물이 났어요.', 'Cảnh cuối cảm động quá nên tôi rơi nước mắt.', 'Danh từ 감동; gần nghĩa 감동하다.']
      ,
      ['지루하다', 'jiruhada', 'A', 'nhàm chán, dài dòng', '앞부분은 조금 지루했지만 뒤에는 재미있었어요.', 'Phần đầu hơi chán nhưng phần sau hay.', 'Danh từ 지루함; trái nghĩa 흥미롭다.']
      ,
      ['무섭다', 'museopda', 'A', 'sợ, đáng sợ', '공포 영화는 무섭지만 손을 꼭 잡고 봐요.', 'Phim kinh dị đáng sợ nhưng tôi nắm tay chặt mà xem.', 'Bất quy tắc ㅂ: 무서워요; danh từ 무서움.']
      ,
      ['기대작', 'gidaejak', 'N', 'tác phẩm được mong chờ', '이번 여름 기대작은 바로 이 영화예요.', 'Tác phẩm được mong chờ mùa hè này chính là phim này.', 'Kết hợp: 기대작이 개봉하다.']
      ,
      ['호평', 'hopyeong', 'N', 'lời đánh giá tốt, khen ngợi', '영화가 호평을 받아서 상영 기간이 늘어났어요.', 'Phim được đánh giá tốt nên thời gian chiếu tăng.', 'Trái nghĩa 혹평; kết hợp: 호평을 받다.']
      ,
      ['혹평', 'hokpyeong', 'N', 'lời đánh giá chê bai', '일부 관객은 결말이 어색하다고 혹평했어요.', 'Một số khán giả chê kết thúc gượng.', 'Trái nghĩa 호평; kết hợp: 혹평을 듣다.']
      ,
      ['결말', 'gyeolmal', 'N', 'kết thúc, kết cục', '그 영화의 결말을 미리 말하면 재미없어지니까 조심해.', 'Nói trước kết thúc phim sẽ mất hay nên cẩn thận.', 'Trái nghĩa 시작; kết hợp: 결말이 열려 있다.']
    ]],
  ],
  ext: [
    ['흥행', 'heunghaeng', 'N', 'thành công phòng vé, ăn khách', '저예산 영화가 흥행해서 큰 화제가 되었어요.', 'Phim kinh phí thấp ăn khách nên thành chủ đề lớn.', 'Từ mở rộng; kết hợp: 흥행에 성공하다.']
    ,
    ['명장면', 'myeongjangmyeon', 'N', 'cảnh hay, cảnh kinh điển', '그 배우가 울던 장면은 아직도 명장면으로 기억돼요.', 'Cảnh diễn viên đó khóc vẫn được nhớ là cảnh hay.', 'Từ mở rộng; kết hợp: 명장면을 꼽다.']
    ,
    ['원작', 'wonjak', 'N', 'tác phẩm gốc', '원작 소설을 읽고 영화를 보니 더 이해가 잘 됐어요.', 'Đọc tiểu thuyết gốc rồi xem phim tôi hiểu hơn.', 'Từ mở rộng; kết hợp: 원작을 각색하다.']
    ,
    ['속편', 'sokpyeon', 'N', 'phần tiếp theo, hậu truyện', '속편이 원작보다 더 재미있다는 평가도 있어요.', 'Cũng có đánh giá phần tiếp hay hơn phần gốc.', 'Từ mở rộng; gần nghĩa 후속편.']
    ,
    ['예고편', 'yegopyeon', 'N', 'trailer, đoạn giới thiệu', '예고편을 너무 많이 보면 스포일러를 당할 수 있어요.', 'Xem trailer quá nhiều có thể bị spoil.', 'Từ mở rộng; kết hợp: 예고편을 공개하다.']
  ],
  grammar: [
    {
      t: 'A/V-(으)ㄴ/는 척하다',
      f: 'A-(으)ㄴ 척하다 / V-는 척하다 / N인 척하다 (giả vờ là…, làm như…)',
      m: 'Diễn tả chủ ngữ cố tình giả vờ ở trạng thái/làm hành động nào đó dù thực tế không phải vậy; hàm ý hành vi có chủ ý.',
      conj: 'Tính từ: 바쁘다 → 바쁜 척하다, 아프다 → 아픈 척하다, 예쁘다 → 예쁜 척하다. Động từ: 자다 → 자는 척하다, 알다 → 아는 척하다, 모르다 → 모르는 척하다. Danh từ: 학생인 척하다, 부자인 척하다.',
      use: 'Giả vờ trạng thái: 피곤한 척하지 말고 쉬어요. Giả vờ hành động: 모르는 척했어요. Giả vờ thân phận: 그는 전문가인 척해요.',
      cond: 'Chủ ngữ có ý thức giả vờ; thường mang sắc thái phê phán nhẹ hoặc kể mẹo. Không dùng khi sự việc là hiểu lầm ngoài ý muốn hay ấn tượng tự nhiên.',
      exc: 'Không nói “그 영화가 재미있는 척해요” để nói “trông hay” (không phải giả vờ) → 재미있어 보여요. Khác A-아/어 보이다 (trông có vẻ, không hàm ý cố tình) và -(으)ㄴ/는 것처럼 보이다 (trông như, so sánh bề ngoài).',
      cmp: 'So với A-아/어 보이다 (vẻ ngoài tự nhiên) và -(으)ㄴ/는 체하다 (gần nghĩa giả vờ, trang trọng/văn viết hơn): -는 척하다 phổ biến trong hội thoại và nhấn mạnh hành vi giả vờ có chủ ý.',
      ex: [
        ['그 배우는 실제로는 긴장했는데 괜찮은 척했어요.', 'Diễn viên đó thực ra hồi hộp nhưng giả vờ ổn.'],
        ['친구가 울고 있어서 나는 못 본 척했어요.', 'Bạn đang khóc nên tôi giả vờ không thấy.'],
        ['그는 영화를 다 본 척했지만 사실은 중간에 잤어요.', 'Anh ta giả vờ xem hết phim nhưng thật ra ngủ giữa chừng.'],
      ],
      mistakes: [
        ['그 영화는 재미있는 척해요.', '그 영화는 재미있어 보여요.', 'Phim không “giả vờ hay”; muốn nói vẻ ngoài dùng -아/어 보이다.'],
        ['배우가 실수한 척했어요? 아니요, 실수한 거예요.', '배우가 실수한 것처럼 보였어요.', 'Nếu không có chủ ý giả vờ mà chỉ trông như vậy, dùng -처럼 보이다.'],
      ],
      drills: [
        ['친구가 화가 난 것 같아서 나는 _________________. (giả vờ không biết)', '모르는 척했어요', ['모르는 것처럼 보였어요', '몰라 보였어요', '몰랐을 뿐이에요'], 'A/V-(으)ㄴ/는 척하다: 모르는 척했어요.'],
        ['그는 돈이 없으면서 _________________. (giả vờ giàu)', '부자인 척해요', ['부자여 보여요', '부자일 뿐이에요', '부자에 대한이에요'], 'N인 척하다: 부자인 척해요.'],
      ],
    },
    {
      t: 'A-아/어 보이다',
      f: 'A + -아/어 보이다 (trông có vẻ…, trông…)',
      m: 'Diễn tả cảm nhận/ấn tượng bề ngoài hoặc qua biểu hiện bên ngoài: trông có vẻ…; không khẳng định chắc chắn bản chất bên trong.',
      conj: 'Bỏ 다 thêm -아/어 보이다: 예쁘다 → 예뻐 보이다, 피곤하다 → 피곤해 보이다, 재미있다 → 재미있어 보이다, 멋있다 → 멋있어 보이다, 슬프다 → 슬퍼 보이다. Có thể dùng -게 보이다: 슬프게 보이다.',
      use: 'Đánh giá ngoại hình/trạng thái: 오늘은 피곤해 보여요. Đánh giá phim: 예고편이 재미있어 보여요.',
      cond: 'Dựa trên vẻ ngoài, biểu cảm, thông tin nhìn thấy; thường đi với ngôi thứ hai/ba hoặc đồ vật. Không dùng cho cảm nhận chắc chắn bên trong hay hành vi giả vờ có chủ ý.',
      exc: 'Không nói “그 영화를 재미있어 보여요” (sai trợ từ tân ngữ); dùng “그 영화는 재미있어 보여요” hoặc “그 영화가 재미있어 보여요”. Khác V-(으)ㄴ/는 척하다 (giả vờ có chủ ý) và -(으)ㄴ/는 것 같다 (suy đoán rộng hơn, có thể dựa trên lý do khác).',
      cmp: 'So với -(으)ㄴ/는 것 같다 (có vẻ, phạm vi rộng, dùng cả với hành động/suy luận) và V-(으)ㄴ/는 척하다 (giả vờ): A-아/어 보이다 chỉ dựa trên ấn tượng bề ngoài, thường với tính từ.',
      ex: [
        ['그 배우는 실제 나이보다 젊어 보여요.', 'Diễn viên đó trông trẻ hơn tuổi thật.'],
        ['이 드라마는 예고편을 보니 조금 지루해 보여요.', 'Xem trailer thì phim này trông hơi chán.'],
        ['마지막 장면이 슬퍼 보여서 눈물이 났어요.', 'Cảnh cuối trông buồn nên tôi rơi nước mắt.'],
      ],
      mistakes: [
        ['그 영화를 재미있어 보여요.', '그 영화는 재미있어 보여요.', 'Không dùng trợ từ tân ngữ 를 trước tính từ + 보이다.'],
        ['그는 모르는 척 보여요.', '그는 모르는 것처럼 보여요.', 'Không kết hợp 척 với 보이다; dùng -는 것처럼 보이다 hoặc -는 척하다.'],
      ],
      drills: [
        ['오늘 얼굴이 _________________. (trông mệt)', '피곤해 보여요', ['피곤한 척해요', '피곤할 뿐이에요', '피곤에 대한이에요'], 'A-아/어 보이다: 피곤해 보여요.'],
        ['그 신인 배우는 정말 _________________. (trông tài năng)', '재능 있어 보여요', ['재능 있는 척해요', '재능 있을 뿐이에요', '재능에 대한이에요'], 'A-아/어 보이다: 재능 있어 보여요.'],
      ],
    },
    {
      t: 'V-(으)ㄹ 뿐이다',
      f: 'V + -(으)ㄹ 뿐이다 / N + 일 뿐이다 (chỉ… mà thôi)',
      m: 'Nhấn mạnh rằng chỉ có một hành động/sự việc/trạng thái, không có gì khác hoặc không có ý gì khác; thường dùng để tự bào chữa, giới hạn thông tin.',
      conj: 'Bỏ 다 thêm -(으)ㄹ 뿐이다: 보다 → 볼 뿐이다, 하다 → 할 뿐이다, 먹다 → 먹을 뿐이다, 있다 → 있을 뿐이다; ㄹ: 살다 → 살 뿐이다. Danh từ: 장난일 뿐이다, 소문일 뿐이다. Có thể dùng -(으)ㄹ 뿐만 아니라 (không chỉ… mà còn), khác nghĩa.',
      use: 'Giới hạn: 저는 그 영화를 봤을 뿐이에요, 배우를 만난 적은 없어요. Tự bào chữa: 그냥 농담을 했을 뿐이에요.',
      cond: 'Nêu giới hạn hành động/sự việc, thường vế sau (nếu có) phủ định điều khác. Không dùng cho mệnh lệnh/đề nghị ở dạng -(으)ㄹ 뿐이세요; không dùng để nói mục đích.',
      exc: 'Không nói “그 영화를 보세요 뿐이에요” (mệnh lệnh). Khác N만 (chỉ N, trung tính, phổ biến) và -기만 하다 (chỉ làm mỗi việc, nhấn mạnh lặp lại/hiện tại): -(으)ㄹ 뿐이다 trang trọng/văn viết hơn, thường dùng để giới hạn, giải thích.',
      cmp: 'So với 만 (chỉ) và -기만 하다 (chỉ toàn làm): -(으)ㄹ 뿐이다 nhấn mạnh “chỉ có vậy thôi, không có ý khác”, sắc thái giải thích/phủ định việc khác mạnh hơn; hay dùng với 이다 (뿐이다/뿐이에요).',
      ex: [
        ['저는 영화를 봤을 뿐이에요. 배우에 대해 잘 몰라요.', 'Tôi chỉ xem phim thôi. Tôi không biết rõ về diễn viên.'],
        ['그 말은 농담일 뿐이니까 너무 신경 쓰지 마세요.', 'Câu đó chỉ là đùa thôi nên đừng để ý quá.'],
        ['지금은 결과를 기다릴 뿐이에요.', 'Bây giờ chỉ còn chờ kết quả thôi.'],
      ],
      mistakes: [
        ['그 말은 농담을 뿐이니까 화내지 마세요.', '그 말은 농담일 뿐이니까 화내지 마세요.', 'Danh từ + 일 뿐이다: 농담일 뿐이에요; không dùng 을 뿐 sau danh từ.'],
        ['작년에 그 영화를 볼 뿐이에요.', '작년에 그 영화를 봤을 뿐이에요.', 'Hành động đã xong dùng quá khứ 봤을 뿐; “볼 뿐” diễn tả hiện tại/dự định.'],
      ],
      drills: [
        ['저는 그 드라마를 _________________. 다시는 안 봐요. (chỉ xem một lần)', '한 번 봤을 뿐이에요', ['한 번 보는 척했어요', '한 번 봐 보여요', '한 번 보기에 대한이에요'], 'V-(으)ㄹ 뿐이다: 봤을 뿐이에요.'],
        ['그건 그냥 소문_________________. (chỉ là tin đồn)', '일 뿐이에요', ['일 척했어요', '일해 보여요', '일에 대한이에요'], 'N일 뿐이다: 소문일 뿐이에요.'],
      ],
    },
    {
      t: 'N에 대한',
      f: 'N + 에 대한 + N (về, đối với N) / N + 에 대해(서) + V',
      m: 'Nêu chủ đề/đối tượng liên quan “về, đối với…”; dạng N에 대한 đứng trước danh từ, dạng N에 대해(서) đứng trước động từ.',
      conj: 'Gắn sau danh từ: 영화에 대한, 드라마에 대한, 배우에 대한, 결말에 대한, 그 사건에 대한. Dạng trạng ngữ: 영화에 대해(서) 이야기하다, 배우에 대해(서) 알다. Có thể dùng N에 대한 관심/평가/정보/기사/의견.',
      use: 'Bổ nghĩa danh từ: 이 영화에 대한 평가가 좋아요. Trạng ngữ: 그 드라마에 대해서 어떻게 생각해요?',
      cond: 'Sau N에 대한 phải là danh từ; sau N에 대해(서) là động từ/tính từ. Không dùng N에 대한 đứng một mình cuối câu. N không phải chủ thể hành động mà là chủ đề được nói đến.',
      exc: 'Không nói “그 영화에 대한 봤어요” → 그 영화에 대해 봤어요? Không tự nhiên; dùng “그 영화에 대한 기사를 봤어요” hoặc “그 영화에 대해 이야기했어요”. Khác N을/를 위한 (cho, vì lợi ích của) và N에 관한 (về, trang trọng/văn viết hơn).',
      cmp: 'So với N에 대해(서) (trạng ngữ trước động từ) và N에 관한 (về, trang trọng, thường với tài liệu/sách): N에 대한 phổ biến, đứng trước danh từ như 기사/평가/생각/관심; N에 관한 gần nghĩa nhưng trang trọng hơn.',
      ex: [
        ['그 드라마에 대한 관객들의 반응이 뜨거워요.', 'Phản ứng của khán giả về bộ phim đó rất nóng.'],
        ['이 영화에 대한 리뷰를 읽고 나서 보고 싶어졌어요.', 'Đọc đánh giá về phim này xong tôi muốn xem.'],
        ['배우에 대한 기사를 인터넷에서 찾아봤어요.', 'Tôi tìm bài báo về diễn viên trên mạng.'],
      ],
      mistakes: [
        ['그 영화에 대한 봤어요.', '그 영화에 대한 기사를 봤어요.', 'N에 대한 phải đi với danh từ; muốn dùng với động từ thì dùng N에 대해(서).'],
        ['이 드라마에 대한 어떻게 생각해요?', '이 드라마에 대해 어떻게 생각해요?', 'Trước động từ 생각하다 dùng N에 대해(서), không dùng N에 대한.'],
      ],
      drills: [
        ['_________________ 평가가 정말 좋아요. (về bộ phim mới)', '새 영화에 대한', ['새 영화에 대해', '새 영화에 대한 것은', '새 영화를 대한'], 'N에 대한 + danh từ: 새 영화에 대한 평가.'],
        ['_________________ 이야기 좀 해 주세요. (về vai diễn)', '그 배역에 대해', ['그 배역에 대한', '그 배역에 대한이', '그 배역을 대한'], 'Trước động từ 이야기하다 dùng N에 대해.'],
      ],
    },
  ],
  dialogues: [
    {
      title: 'Chọn phim và suất chiếu cuối tuần',
      setting: 'Mai và Jihun đứng trước rạp, xem lịch chiếu và bàn chọn phim. Mai muốn xem phim kinh dị, Jihun muốn phim hài.',
      cast: ['마이 (Mai)', '지훈 (Jihun)'],
      practice: 'Đóng vai Mai và Jihun: nêu tên phim, giờ chiếu, chỗ ngồi; dùng A-아/어 보이다 để nhận xét, N에 대한 để nói đánh giá, -을 뿐이다 để giới hạn; thương lượng chọn phim và suất chiếu.',
      turns: [
        ['마이', '지훈아, 새로 개봉한 공포 영화 표가 있대. 예고편이 진짜 무서워 보이던데 같이 볼래?', 'Jihun này, nghe nói có vé phim kinh dị mới công chiếu. Trailer trông sợ thật, xem cùng không?'],
        ['지훈', '나는 공포 영화는 무서워서 못 봐. 대신에 저 코미디 영화는 재미있어 보이는데 그거 보자.', 'Tôi sợ phim kinh dị không xem được. Thay vào đó phim hài kia trông hay, mình xem phim đó đi.'],
        ['마이', '그 영화는 전에 본 배우가 나와서 기대돼. 인터넷에 그 영화에 대한 평가가 좋아?', 'Phim đó có diễn viên tôi từng xem nên mong. Trên mạng đánh giá về phim đó tốt không?'],
        ['지훈', '응, 대부분 호평이야. 그런데 나는 이 감독 영화는 한 번도 안 봤을 뿐이야.', 'Ừ, phần lớn khen. Nhưng tôi chỉ là chưa xem phim của đạo diễn này lần nào thôi.'],
        ['마이', '그럼 이번에 봐도 괜찮겠다. 몇 시 표를 예매할까?', 'Vậy lần này xem cũng được. Đặt vé mấy giờ?'],
        ['지훈', '지금 두 시 반 표는 좌석이 별로 없어 보여. 육 시 표가 낫지 않을까?', 'Vé hai giờ rưỡi bây giờ trông còn ít chỗ. Vé sáu giờ có tốt hơn không?'],
        ['마이', '좋아, 육 시 표로 예매하자. 대신에 팝콘은 내가 사 줄게.', 'Được, đặt vé sáu giờ đi. Đổi lại tôi mua bắp rang cho cậu.'],
        ['지훈', '고마워. 영화가 끝나면 우리 그 영화에 대한 이야기를 좀 더 해 보자.', 'Cảm ơn. Xem xong mình nói thêm về phim đó nhé.'],
      ],
      vocab: [
        ['개봉하다', 'công chiếu'],
        ['예매하다', 'đặt vé trước'],
        ['좌석', 'chỗ ngồi'],
        ['호평', 'đánh giá tốt'],
      ],
      grammar: [
        ['A-아/어 보이다', 'Trông có vẻ', '“무서워 보이던데”, “재미있어 보이는데”, “없어 보여”.'],
        ['N에 대한', 'Về', '“그 영화에 대한 평가가 좋아?”, “그 영화에 대한 이야기”.'],
        ['V-(으)ㄹ 뿐이다', 'Chỉ… thôi', '“한 번도 안 봤을 뿐이야” chỉ chưa xem thôi.'],
      ],
      qs: [
        ['Hai người quyết định xem phim gì và vào lúc nào?', 'Phim hài vào suất sáu giờ', ['Phim kinh dị vào suất hai giờ rưỡi', 'Phim hài vào suất hai giờ rưỡi', 'Phim kinh dị vào suất sáu giờ'], 'Jihun chọn phim hài vì phim kinh dị sợ; Mai đồng ý “육 시 표로 예매하자”.', 'easy'],
        ['Vì sao họ không chọn suất hai giờ rưỡi?', 'Vì suất đó trông còn ít chỗ ngồi', ['Vì phim đó không chiếu vào hai giờ rưỡi', 'Vì Mai phải về trước sáu giờ', 'Vì rạp đóng cửa lúc bốn giờ'], 'Jihun nói “지금 두 시 반 표는 좌석이 별로 없어 보여”.', 'easy'],
      ],
    },
    {
      title: 'Bàn luận về kết thúc phim truyền hình',
      setting: 'Haneul và Minji vừa xem tập cuối một bộ phim truyền hình. Haneul muốn kể chi tiết nhưng Minji chưa xem nên nhắc đừng spoil.',
      cast: ['하늘 (Haneul)', '민지 (Minji)'],
      practice: 'Đóng vai Haneul và Minji: Haneul hào hứng kể, suýt spoil; Minji nhắc đừng nói; hai người bàn về diễn xuất, kết thúc, nhân vật; dùng -는 척하다, -아/어 보이다, -을 뿐이다, N에 대한.',
      turns: [
        ['하늘', '민지야, 어제 드라마 마지막 회차 봤어? 나는 너무 감동해서 울었어.', 'Minji ơi, hôm qua cậu xem tập cuối phim chưa? Tôi cảm động quá khóc luôn.'],
        ['민지', '아직 못 봤어! 스포일러하면 화낼 거야. 결말만 말하지 말고 분위기만 알려 줘.', 'Tôi chưa xem! Spoil là tôi giận đấy. Đừng nói kết thúc, chỉ cho biết không khí thôi.'],
        ['하늘', '알았어, 아무 말 안 할게. 그런데 주인공이 마지막에… 아, 참았다. 배우 연기는 정말 좋았어.', 'Biết rồi, tôi không nói gì. Nhưng nhân vật chính cuối cùng… à, nhịn. Diễn xuất thật tốt.'],
        ['민지', '그 배우는 인터뷰에서 실제로는 긴장했는데 괜찮은 척했다고 했대. 정말 프로다운 것 같아.', 'Nghe nói trong phỏng vấn diễn viên đó bảo thực ra hồi hộp nhưng giả vờ ổn. Đúng là chuyên nghiệp.'],
        ['하늘', '맞아. 그런데 이 드라마에 대한 평가가 반반이야. 결말이 너무 열려 있어서 싫다는 사람도 있어.', 'Đúng. Nhưng đánh giá về phim này nửa nửa. Có người ghét vì kết thúc quá mở.'],
        ['민지', '나는 열린 결말도 싫어하지 않아. 다만 이번 드라마는 중간이 조금 지루해 보였어.', 'Tôi không ghét kết thúc mở. Chỉ có điều phim này phần giữa trông hơi chán.'],
        ['하늘', '그래도 마지막 장면은 정말 명장면이었어. 아, 궁금하면 빨리 봐. 나는 너랑 이야기하고 싶을 뿐이야.', 'Nhưng cảnh cuối thật sự hay. À, tò mò thì xem nhanh đi. Tôi chỉ muốn nói chuyện với cậu thôi.'],
        ['민지', '알았어, 오늘 밤에 볼게. 그때까지 꼭 참아 줘!', 'Được, tối nay tôi xem. Đến lúc đó cậu nhịn giúp tôi nhé!'],
      ],
      vocab: [
        ['회차', 'tập phim'],
        ['스포일러', 'tiết lộ nội dung, spoil'],
        ['열린 결말', 'kết thúc mở'],
        ['프로', 'người chuyên nghiệp'],
      ],
      grammar: [
        ['A/V-(으)ㄴ/는 척하다', 'Giả vờ', '“괜찮은 척했다고 했대” giả vờ ổn.'],
        ['A-아/어 보이다', 'Trông có vẻ', '“중간이 조금 지루해 보였어”.'],
        ['V-(으)ㄹ 뿐이다', 'Chỉ… thôi', '“너랑 이야기하고 싶을 뿐이야”.'],
      ],
      qs: [
        ['Vì sao Minji nhắc Haneul đừng kể tiếp?', 'Vì Minji chưa xem tập cuối và không muốn bị spoil', ['Vì Minji không thích bộ phim này', 'Vì Minji đã xem tập cuối rồi', 'Vì Haneul kể sai tên nhân vật'], 'Minji nói “아직 못 봤어! 스포일러하면 화낼 거야”.', 'easy'],
        ['Đánh giá của Haneul về bộ phim thế nào?', 'Diễn xuất và cảnh cuối tốt, nhưng đánh giá chung nửa nửa vì kết thúc mở', ['Phim hoàn toàn dở ở mọi mặt', 'Phim không có cảnh nào đáng nhớ', 'Phim bị cắt hết cảnh cuối'], 'Haneul nói diễn xuất tốt, “평가가 반반”, có người không thích kết thúc mở, và “마지막 장면은 정말 명장면”.', 'medium'],
      ],
    },
  ],
  listening: [
    {
      title: 'Thông báo trước suất chiếu tại rạp',
      context: 'Thông báo tại phòng chiếu trước khi phim bắt đầu: thời lượng, phụ đề, quy định không quay phim, chỗ ngồi và lối thoát.',
      difficulty: 'medium',
      script: [
        ['안내', '관객 여러분, 곧 상영이 시작됩니다. 오늘 상영하는 영화는 총 두 시간 십 분이며, 한국어 대사에 베트남어 자막이 나옵니다.'],
        ['안내', '좌석은 예매하신 번호에 앉아 주시고, 상영 중에는 휴대폰을 꺼 주시기 바랍니다.'],
        ['안내', '영화 장면을 촬영하거나 녹음하는 것은 금지되어 있습니다. 다른 관객을 위해 조용히 관람해 주세요.'],
        ['안내', '영화가 끝난 뒤에는 앞쪽 출입구로 나가시면 되고, 비상구는 화면 양옆에 있습니다.'],
        ['관객', '저기요, 영화가 끝나고 나서 쿠폰을 받을 수 있나요?'],
        ['안내', '네, 나가실 때 직원에게 티켓을 보여 주시면 관람 쿠폰을 드립니다.'],
      ],
      translation: 'Thông báo: Kính gửi quý khán giả, suất chiếu sắp bắt đầu. Phim hôm nay dài tổng cộng hai tiếng mười phút, lời thoại tiếng Hàn có phụ đề tiếng Việt. / Thông báo: Hãy ngồi đúng số ghế đã đặt và tắt điện thoại trong suốt suất chiếu. / Thông báo: Cấm quay hay ghi âm cảnh phim. Vì khán giả khác xin hãy xem yên lặng. / Thông báo: Sau khi phim kết thúc hãy ra bằng cửa phía trước, cửa thoát hiểm ở hai bên màn hình. / Khán giả: Cho hỏi xem xong có nhận được coupon không? / Thông báo: Vâng, khi ra hãy đưa vé cho nhân viên sẽ nhận coupon xem phim.',
      qs: [
        ['detail', 'Phim hôm nay dài bao lâu và có phụ đề gì?', 'Hai tiếng mười phút, phụ đề tiếng Việt', ['Một tiếng rưỡi, phụ đề tiếng Hàn', 'Hai tiếng mười phút, không có phụ đề', 'Ba tiếng, phụ đề tiếng Anh'], 'Thông báo nói “총 두 시간 십 분”, “한국어 대사에 베트남어 자막이 나옵니다”.', 'easy'],
        ['main_idea', 'Khán giả cần làm gì để nhận coupon?', 'Đưa vé cho nhân viên khi ra', ['Gửi tin nhắn trước khi phim bắt đầu', 'Mua thêm bắp rang', 'Quay một cảnh phim để xác nhận'], 'Thông báo nói “나가실 때 직원에게 티켓을 보여 주시면 관람 쿠폰을 드립니다”.', 'easy'],
      ],
    },
    {
      title: 'Lời bình luận về bộ phim truyền hình mới',
      context: 'Chuyên mục giải trí trên radio bình luận về bộ phim truyền hình mới: nội dung, diễn xuất, tỷ lệ người xem và hạn chế.',
      difficulty: 'medium',
      script: [
        ['진행자', '이번 주 화제의 드라마를 이야기해 보겠습니다. 김 기자님, 이 드라마는 왜 이렇게 인기가 많을까요?'],
        ['기자', '우선 배우들의 연기가 자연스럽고, 가족과 이웃의 이야기를 따뜻하게 다뤘기 때문입니다. 또한 매 회차 끝에 다음 내용이 궁금한 장면을 넣어서 시청률이 꾸준히 올랐습니다.'],
        ['진행자', '그렇다면 아쉬운 점은 없나요?'],
        ['기자', '중간 부분이 조금 길어서 지루하다는 혹평도 있습니다. 그리고 원작 소설을 좋아하는 사람들은 결말이 바뀐 것에 대해 아쉬워하기도 합니다.'],
        ['진행자', '그래도 볼 만한 드라마라고 생각하시나요?'],
        ['기자', '네, 모든 사람에게 맞는 것은 아니지만 배우의 연기와 따뜻한 분위기를 좋아한다면 충분히 볼 만합니다.'],
      ],
      translation: 'MC: Chúng ta nói về bộ phim truyền hình gây chú ý tuần này. Phóng viên Kim, vì sao phim này được yêu thích đến vậy? / PV: Trước tiên diễn xuất của diễn viên tự nhiên và nội dung về gia đình, hàng xóm được thể hiện ấm áp. Ngoài ra cuối mỗi tập đều có cảnh khiến tò mò nội dung tiếp theo nên tỷ lệ xem tăng đều. / MC: Vậy có điểm gì đáng tiếc không? / PV: Có lời chê phần giữa hơi dài nên chán. Và người thích tiểu thuyết gốc cũng tiếc vì kết thúc bị thay đổi. / MC: Dù vậy ông có nghĩ đây là phim đáng xem không? / PV: Vâng, không phải hợp với mọi người nhưng nếu thích diễn xuất và không khí ấm áp thì hoàn toàn đáng xem.',
      qs: [
        ['detail', 'Theo phóng viên, vì sao tỷ lệ người xem tăng đều?', 'Vì cuối mỗi tập có cảnh gợi tò mò nội dung tiếp theo', ['Vì phim không có quảng cáo', 'Vì phim chỉ có mười tập', 'Vì diễn viên đều là người mới'], 'Phóng viên nói “매 회차 끝에 다음 내용이 궁금한 장면을 넣어서 시청률이 꾸준히 올랐습니다”.', 'easy'],
        ['main_idea', 'Điểm hạn chế của phim được nêu là gì?', 'Phần giữa hơi dài gây chán và kết thúc khác tiểu thuyết gốc', ['Diễn xuất quá kém và cốt truyện rối', 'Phim không có phụ đề', 'Tỷ lệ người xem quá thấp'], 'Phóng viên nêu “중간 부분이 조금 길어서 지루하다는 혹평” và “원작 소설 … 결말이 바뀐 것에 대해 아쉬워”.', 'medium'],
      ],
    },
  ],
  speaking: {
    situation: 'Bạn vừa xem một bộ phim hoặc tập cuối phim truyền hình. Hãy giới thiệu ngắn gọn cho bạn: thể loại, nội dung không spoil, diễn xuất, cảm nhận và lời khuyên có nên xem.',
    samples: [
      ['어제 본 영화는 가족 이야기를 다룬 드라마였어요.', 'Phim tôi xem hôm qua là phim tâm lý về gia đình.'],
      ['예고편만 봤을 때는 조금 지루해 보였는데 실제로는 감동적이었어요.', 'Xem trailer thì trông hơi chán nhưng thực tế rất cảm động.'],
      ['주인공이 긴장한 척하지 않고 자연스럽게 연기해서 좋았어요.', 'Nhân vật chính không giả vờ hồi hộp mà diễn tự nhiên nên tôi thích.'],
      ['결말에 대한 이야기는 스포일러니까 너가 본 뒤에 하자.', 'Chuyện về kết thúc là spoil nên để cậu xem xong rồi nói.'],
    ],
    qa: [
      ['무슨 영화를 봤어요?', '한국 가족의 이야기를 다룬 드라마 영화를 봤어요. 제목은 말하기 어렵지만 아주 따뜻한 이야기였어요.'],
      ['어떤 점이 가장 좋았어요?', '배우들이 현실감 있게 연기한 점이 좋았어요. 특히 어머니 역할을 맡은 배우의 표정이 인상적이었어요.'],
      ['아쉬운 점도 있었어요?', '중간 부분이 조금 길어서 지루해 보였어요. 그래도 마지막 장면이 좋아서 만족스러웠어요.'],
      ['친구에게 추천하시겠어요?', '네, 감동적인 이야기를 좋아하는 사람에게 추천하고 싶어요. 다만 스포일러는 하지 않을게요.'],
    ],
    role: {
      roles: ['A: Muốn xem phim kinh dị', 'B: Sợ phim kinh dị, thích phim hài'],
      prompt: 'A rủ xem phim kinh dị, nhận xét trailer bằng -아/어 보이다; B từ chối lịch sự, đề xuất phim hài, nêu đánh giá bằng N에 대한; hai người so sánh suất chiếu/chỗ ngồi; A trêu B giả vờ can đảm bằng -는 척하다; B nói chỉ lo vài cảnh thôi bằng -을 뿐이다; thống nhất lựa chọn.',
      turns: [
        ['A', '주말에 새 공포 영화 보러 갈래? 예고편이 진짜 무서워 보이는데 재미있을 것 같아.', 'Cuối tuần đi xem phim kinh dị mới không? Trailer trông sợ thật mà tôi thấy hay.'],
        ['B', '나는 공포 영화는 못 봐. 밤에 혼자 있으면 무서울 것 같아. 대신에 그 코미디 영화는 어때?', 'Tôi không xem được phim kinh dị. Ở một mình buổi đêm chắc sợ. Thay vào đó phim hài kia thì sao?'],
        ['A', '코미디 영화는 좀 유치해 보여. 너는 항상 무서운 척 안 하고 괜찮은 척하잖아.', 'Phim hài trông hơi trẻ con. Cậu lúc nào cũng không chịu nói sợ mà giả vờ ổn.'],
        ['B', '나는 괜찮은 척하는 게 아니야. 그냥 몇 장면이 무서울 뿐이야. 그리고 코미디 영화에 대한 평가도 좋던데?', 'Tôi không giả vờ ổn. Chỉ là vài cảnh thôi mà sợ. Với lại đánh giá về phim hài cũng tốt mà?'],
        ['A', '정말? 그 영화에 대한 리뷰를 좀 보자. 아, 관객 평점이 괜찮네.', 'Thật à? Xem đánh giá về phim đó chút. À, điểm khán giả cũng ổn.'],
        ['B', '그리고 코미디는 무섭지 않으니까 같이 보기에 편할 거야. 육 시 표는 어때?', 'Với phim hài không sợ nên xem cùng thoải mái hơn. Suất sáu giờ thì sao?'],
        ['A', '좋아, 육 시 표로 예매하자. 대신에 다음에는 꼭 공포 영화도 한 번 보자. 눈 감고 있는 척하면 안 돼!', 'Được, đặt suất sáu giờ đi. Đổi lại lần sau phải xem một lần phim kinh dị. Không được giả vờ nhắm mắt đâu!'],
        ['B', '알았어, 알았어. 다음에는 내가 용기를 내 볼게. 지금은 재미있는 코미디부터 보자.', 'Được rồi. Lần sau tôi sẽ thử lấy can đảm. Bây giờ xem phim hài hay trước đã.'],
      ],
    },
    opinions: [
      ['Trình bày ý kiến: “Phim chuyển thể từ tiểu thuyết nên theo sát nguyên tác hay được thay đổi tự do?” Nêu quan điểm và ví dụ.', 'Mở bài: tùy mục đích chuyển thể, không nhất thiết một lựa chọn → Thân bài: theo sát nguyên tác giữ được người hâm mộ, nhưng điện ảnh có thời lượng/ngôn ngữ khác; thay đổi tự do giúp phim hấp dẫn nhưng dễ làm người đọc thất vọng nếu sửa quá nhiều → Kết bài: giữ tinh thần tác phẩm, thay đổi chi tiết để phù hợp phương tiện.', '저는 영화나 드라마가 원작 소설을 모두 그대로 따라야 한다고 생각하지 않습니다. 소설은 인물의 생각을 길게 설명할 수 있지만, 영화는 두 시간 안에 이야기를 보여 주어야 하기 때문입니다. 따라서 세부 사건을 줄이거나 순서를 바꾸는 것은 필요할 수 있습니다. 그러나 인물의 성격이나 이야기의 핵심 메시지까지 바꾸면 원작을 좋아하는 독자들은 실망할 수 있습니다. 그래서 저는 “핵심은 지키고 세부는 매체에 맞게 바꾼다”는 태도가 좋다고 생각합니다. 실제로 원작을 먼저 읽고 영화를 보면 달라진 부분을 비교하는 재미도 있습니다.'], 
    ],
    reflex: [
      ['Bạn muốn nói “Bộ phim đó trông hay.”', '그 영화는 재미있어 보여요.'],
      ['Bạn muốn nói “Anh ấy giả vờ không biết.”', '그는 모르는 척했어요.'],
      ['Bạn muốn nói “Tôi chỉ xem phim thôi, không biết diễn viên.”', '저는 영화를 봤을 뿐이에요, 배우는 몰라요.'],
      ['Bạn muốn nói “Đánh giá về phim này rất tốt.”', '이 영화에 대한 평가가 아주 좋아요.'],
    ],
    self: [
      'Tôi giới thiệu được phim/drama mà không tiết lộ nội dung quan trọng.',
      'Tôi dùng đúng ít nhất ba cấu trúc của bài khi nói giả vờ, vẻ ngoài, giới hạn và chủ đề.',
      'Tôi đưa ra nhận xét có dẫn chứng, tôn trọng sở thích khác.',
      'Tôi nói liên tục 5–7 câu, phản hồi tự nhiên khi đóng vai.',
    ],
    criteria: [
      'Nội dung: giới thiệu phim, nhận xét diễn xuất/nội dung, lời khuyên (30 điểm).',
      'Ngữ pháp: dùng đúng ít nhất ba cấu trúc của bài (25 điểm).',
      'Từ vựng: từ phim ảnh, truyền hình, đánh giá chính xác (20 điểm).',
      'Mạch lạc: trình bày theo trình tự, tránh spoil hợp lý (15 điểm).',
      'Phát âm, ngữ điệu và thái độ: rõ ràng, hào hứng, lịch sự (10 điểm).',
    ],
  },
  readings: [
    {
      title: 'Xem phim ở rạp: điều nên biết',
      text: '영화관에서 영화를 볼 때는 몇 가지 예절을 지켜야 다른 사람도 즐겁게 관람할 수 있다. 먼저 상영 시간 전에 도착해서 화면과 음향을 확인하고, 늦었을 때는 어두운 극장 안에서 뛰지 말고 조용히 자리로 가야 한다. 또한 영화가 시작되면 휴대폰을 끄거나 무음으로 해 두고, 화면을 밝게 켜서 메시지를 보는 것은 삼가야 한다. 특히 영화 장면을 촬영하거나 녹음하는 것은 저작권과 다른 관객의 관람을 방해하므로 금지되어 있다. 영화가 끝난 뒤에는 자막이나 후속 장면이 있는 경우가 있으니, 바로 일어나기보다 마지막까지 확인하는 것도 좋다. 그리고 친구에게 내용을 이야기할 때는 “스포일러”가 될 수 있으므로 상대가 이미 봤는지 먼저 물어보는 배려가 필요하다.',
      translation: 'Khi xem phim ở rạp cần giữ vài phép lịch sự để người khác cũng xem vui. Trước tiên hãy đến trước giờ chiếu để kiểm tra hình ảnh và âm thanh; nếu đến muộn đừng chạy trong rạp tối mà đi yên lặng vào chỗ. Ngoài ra khi phim bắt đầu hãy tắt hoặc để im lặng điện thoại, tránh bật màn hình sáng để xem tin nhắn. Đặc biệt quay hay ghi âm cảnh phim bị cấm vì vi phạm bản quyền và làm phiền khán giả khác. Sau khi phim kết thúc có thể có phụ đề hoặc cảnh tiếp theo nên đừng vội đứng dậy mà kiểm tra đến cuối. Và khi kể nội dung cho bạn, hãy hỏi trước bạn đã xem chưa để tránh spoil.',
      vocab: [
        ['무음', 'chế độ im lặng', 'Kết hợp: 휴대폰을 무음으로 하다.'],
        ['삼가다', 'kiềm chế, tránh', 'Trang trọng; kết hợp: 말을 삼가다.'],
        ['저작권', 'bản quyền', 'Kết hợp: 저작권을 침해하다.'],
        ['배려', 'sự quan tâm, nhường nhịn', 'Kết hợp: 배려가 필요하다/배려하다.']
      ],
      qs: [
        ['main_idea', 'Bài khuyên gì về việc kể nội dung phim cho bạn?', 'Hỏi trước xem bạn đã xem chưa để tránh spoil', ['Kể ngay vì ai cũng muốn biết', 'Chỉ kể khi bạn yêu cầu bằng tin nhắn', 'Không bao giờ kể nội dung phim cho ai'], 'Bài ghi “상대가 이미 봤는지 먼저 물어보는 배려가 필요하다”.'],
        ['detail', 'Theo bài, vì sao không nên quay hoặc ghi âm cảnh phim?', 'Vì có thể vi phạm bản quyền và làm phiền người khác', ['Vì rạp không có điện', 'Vì phim quá dài', 'Vì âm thanh quá nhỏ'], 'Bài nêu “저작권과 다른 관객의 관람을 방해하므로 금지되어 있다”.'],
      ],
    },
    {
      title: 'Vì sao phim truyền hình Hàn Quốc được yêu thích?',
      text: '최근 몇 년 동안 한국 드라마는 세계 여러 나라에서 인기를 얻고 있다. 그 이유로는 먼저 배우들의 섬세한 연기와 세련된 영상 미학을 꼽는다. 또한 가족, 우정, 사랑처럼 누구나 공감할 수 있는 주제를 다루면서도, 매 회차마다 다음 내용이 궁금해지는 구성을 사용한다. 그리고 의상과 음악, 음식 등 한국의 생활 문화가 자연스럽게 등장하는 점도 시청자들에게 새로운 경험을 준다. 그러나 모든 한국 드라마가 인기 있는 것은 아니다. 어떤 작품은 지나친 비현실적인 설정이나 반복되는 이야기 때문에 혹평을 받기도 한다. 또한 해외 시청자들은 번역 과정에서 문화적 표현을 이해하기 어렵다고 느끼기도 한다. 따라서 인기 요인을 이야기할 때는 작품의 다양성과 관객의 취향이 다르다는 점을 함께 생각해야 한다.',
      translation: 'Vài năm gần đây phim truyền hình Hàn Quốc được yêu thích ở nhiều nước. Lý do trước tiên được kể là diễn xuất tinh tế của diễn viên và hình ảnh trau chuốt. Ngoài ra phim xử lý chủ đề ai cũng đồng cảm như gia đình, tình bạn, tình yêu, đồng thời dùng kết cấu khiến mỗi tập đều tò mò nội dung tiếp. Và trang phục, âm nhạc, món ăn... văn hóa đời sống Hàn Quốc xuất hiện tự nhiên cũng mang lại trải nghiệm mới. Tuy nhiên không phải mọi phim Hàn đều nổi tiếng. Có tác phẩm bị chê vì thiết lập quá phi thực tế hoặc câu chuyện lặp lại. Khán giả nước ngoài đôi khi thấy khó hiểu cách diễn đạt văn hóa trong quá trình dịch. Vì vậy khi nói yếu tố nổi tiếng cần nghĩ cả sự đa dạng tác phẩm và sở thích khán giả khác nhau.',
      vocab: [
        ['섬세하다', 'tinh tế, tỉ mỉ', 'Trạng từ 섬세하게; gần nghĩa 세밀하다.'],
        ['미학', 'tính thẩm mỹ, mỹ học', 'Kết hợp: 영상 미학.'],
        ['비현실적', 'phi thực tế', 'Trái nghĩa 현실적.'],
        ['번역', 'biên dịch, dịch', 'Động từ 번역하다; kết hợp: 번역가.']
      ],
      qs: [
        ['detail', 'Theo bài, yếu tố nào KHÔNG được nêu là lý do phim Hàn được yêu thích?', 'Giá vé rạp phim rẻ hơn mọi nơi trên thế giới', ['Diễn xuất tinh tế và hình ảnh trau chuốt', 'Chủ đề gia đình, tình bạn, tình yêu dễ đồng cảm', 'Văn hóa Hàn Quốc như trang phục, âm nhạc, món ăn xuất hiện tự nhiên'], 'Bài nêu diễn xuất/영상 미학, chủ đề đồng cảm, cấu trúc gây tò mò, văn hóa đời sống; không nói giá vé.'],
        ['inference', 'Tác giả muốn người đọc tránh suy nghĩ gì?', 'Tránh cho rằng mọi phim Hàn đều nổi tiếng và mọi khán giả đều thích giống nhau', ['Tránh xem phim Hàn vì luôn có hại', 'Cho rằng chỉ phim Hàn mới có âm nhạc hay', 'Tránh học tiếng Hàn qua phim'], 'Bài nêu “모든 한국 드라마가 인기 있는 것은 아니다”, có phim bị 혹평, khán giả khó hiểu khi dịch, và “작품의 다양성과 관객의 취향이 다르다는 점”.'],
      ],
    },
  ],
  writing: [
    {
      title: 'Bài cảm nhận phim ngắn',
      prompt: 'Viết bài cảm nhận 8–10 câu về một bộ phim hoặc phim truyền hình bạn đã xem: tên phim, thể loại, nội dung tóm tắt ngắn (không spoil), diễn xuất, điểm hay/điểm chưa hay và lời khuyên. Dùng ít nhất ba cấu trúc của bài.',
      guide: [
        'Mở bài: tên phim, thể loại, thời điểm xem; dùng N에 대한.',
        'Thân bài: tóm tắt ngắn, diễn xuất; dùng A-아/어 보이다, V-(으)ㄹ 뿐이다 khi giới hạn thông tin.',
        'Nhận xét điểm hay và hạn chế; dùng -는 척하다 nếu nói về nhân vật/diễn viên phù hợp.',
        'Kết bài: đối tượng nên xem, cảnh báo spoiler, đánh giá chung.',
      ],
      vocab: ['영화', '드라마', '배우', '연기하다', '감동적이다', '결말', '호평', '추천하다'],
      grammar: ['A/V-(으)ㄴ/는 척하다', 'A-아/어 보이다', 'V-(으)ㄹ 뿐이다', 'N에 대한'],
      sample: '지난주에 친구와 함께 “작은 식당”이라는 한국 영화를 봤다. 이 영화는 작은 시골 마을에서 식당을 운영하는 할머니와 손자의 이야기를 다룬 따뜻한 드라마이다. 예고편만 봤을 때는 조금 지루해 보였지만, 실제로는 배우들의 자연스러운 연기 덕분에 끝까지 집중해서 볼 수 있었다. 특히 손자가 힘든 일이 있어도 괜찮은 척하는 장면이 인상적이었다. 영화에 대한 평가도 대부분 좋았지만, 중간 부분이 조금 길다는 의견도 있었다. 나는 이 영화에 대해 이야기할 때 결말은 말하지 않을 뿐이다. 내용을 미리 알면 재미가 줄어들기 때문이다. 감동적인 가족 이야기를 좋아하는 사람에게 추천하고 싶다.',
      translation: 'Tuần trước tôi cùng bạn xem phim Hàn “Quán ăn nhỏ”. Phim là câu chuyện cảm động về bà và cháu trai mở quán ăn ở ngôi làng quê nhỏ. Chỉ xem trailer thì trông hơi chán nhưng thực tế nhờ diễn xuất tự nhiên của diễn viên tôi đã xem tập trung đến cuối. Đặc biệt cảnh cháu trai dù gặp chuyện khó vẫn giả vờ ổn rất ấn tượng. Đánh giá về phim cũng phần lớn tốt nhưng cũng có ý kiến phần giữa hơi dài. Khi nói về phim này tôi chỉ không kể kết thúc. Vì biết trước nội dung sẽ giảm hay. Tôi muốn giới thiệu cho người thích câu chuyện gia đình cảm động.',
      rubric: [
        ['Giới thiệu phim, tóm tắt không spoil, nhận xét diễn xuất/điểm hay/hạn chế, khuyến nghị', 30],
        ['Dùng đúng ít nhất ba cấu trúc của bài, mạch lạc', 30],
        ['Từ vựng phim ảnh chính xác, nhận xét có dẫn chứng', 20],
        ['Chính tả, dấu câu, độ dài yêu cầu', 20],
      ],
    },
    {
      title: 'Tin nhắn rủ bạn đi xem phim',
      prompt: 'Viết tin nhắn 8–10 câu cho bạn thân rủ đi xem phim cuối tuần: tên phim, thể loại, lý do chọn, giờ/rạp, cách đặt vé, lưu ý không spoil và hỏi bạn đồng ý không. Dùng ít nhất ba cấu trúc của bài.',
      guide: [
        'Mở đầu thân mật, nêu lý do nhắn.',
        'Giới thiệu phim, nhận xét trailer bằng A-아/어 보이다.',
        'Đề xuất giờ, rạp, đặt vé; dùng N에 대한 để nói đánh giá.',
        'Hỏi ý bạn, nhắc không spoil, hẹn gặp.',
      ],
      vocab: ['영화', '예매하다', '개봉하다', '상영 시간', '좌석', '팝콘', '자막', '결말'],
      grammar: ['A/V-(으)ㄴ/는 척하다', 'A-아/어 보이다', 'V-(으)ㄹ 뿐이다', 'N에 대한'],
      sample: '지수야, 이번 주말에 시간 있어? 새로 개봉한 영화 “바다의 노래” 같이 보러 가자. 예고편을 보니까 음악이 정말 아름다워 보이고, 배우들 연기도 자연스러워 보여. 인터넷에서 이 영화에 대한 평가를 봤는데 호평이 많았어. 토요일 오후 세 시나 육 시 표가 있는데, 육 시가 편할까? 나는 이미 예매 방법을 알아봤고, 네가 좋다고 하면 바로 예매할게. 자막은 한국어 대사에 베트남어로 나온다고 해. 영화가 끝나면 근처 카페에서 결말에 대한 이야기를 하자. 나는 결말을 얼른 말하고 싶지만 참는 척할게. 토요일까지 답장 줘!',
      translation: 'Jisu này, cuối tuần này cậu rảnh không? Mình đi xem phim mới công chiếu “Khúc ca biển” nhé. Xem trailer thấy nhạc rất hay và diễn xuất tự nhiên. Tôi xem đánh giá về phim trên mạng thì nhiều lời khen. Thứ Bảy có suất ba giờ chiều hoặc sáu giờ, sáu giờ có tiện không? Tôi đã tìm cách đặt vé, cậu đồng ý thì tôi đặt ngay. Nghe nói phụ đề tiếng Việt cho lời thoại tiếng Hàn. Xem xong mình ra quán cà phê gần đó nói về kết thúc nhé. Tôi muốn kể kết thúc ngay nhưng sẽ giả vờ nhịn. Trả lời tôi trước thứ Bảy nhé!',
      rubric: [
        ['Nêu phim, lý do, giờ/rạp, đặt vé, lời mời và lưu ý spoiler', 30],
        ['Dùng đúng ít nhất ba cấu trúc của bài, giọng thân mật', 30],
        ['Nội dung rõ ràng, có câu hỏi xác nhận', 20],
        ['Chính tả, dấu câu, độ dài và văn phong tin nhắn', 20],
      ],
    },
  ],
  pronunciation: {
    title: 'Phân biệt phát âm ㅖ và ㅔ: 계 [계/게], 예 [예]',
    rule: 'Nguyên âm ㅖ thường được phát âm gần [ㅔ] trong nhiều từ thông dụng, nhất là sau phụ âm: 계 [게/계], 시계 [시게/시계], 폐 [페/폐], 혜 [헤/혜]. Tuy nhiên trong một số từ như 예, 례, ㅖ thường được giữ rõ [ㅖ]: 예 [예], 례 [례]. Trong nhiều trường hợp cả [ㅖ] và [ㅔ] đều được chấp nhận, tùy người nói và tốc độ nói; điều quan trọng là không đọc ㅖ thành [ㅣ] hay [ㅐ]. Nguyên âm ㅔ luôn đọc [ㅔ], không có âm đệm [j]; cần phân biệt “예” [예] với “에” [에] và “계” [게] với “게” [게] khi nghe nhanh.',
    examples: [
      ['예', '[예]', 'Giữ âm [ㅖ] rõ: [예].'],
      ['례', '[례]', 'Thường giữ [ㅖ] trong từ Hán Hàn như 례: [례].'],
      ['계', '[계/게]', 'Thường đọc [게], [계] cũng được chấp nhận tùy người nói: [게].'],
      ['시계', '[시계/시게]', 'Thường đọc [시게] trong hội thoại: [시게].'],
      ['폐', '[폐/페]', 'Thường đọc [페], giữ [폐] khi đọc rõ: [페].'],
    ],
    mistakes: [
      'Đọc “계” thành [기] thay vì [게/계].',
      'Đọc “예” thành [에] hoặc [이] khiến mất âm đệm [j].',
      'Đọc “시계” thành [시기] thay vì [시게/시계].',
    ],
    words: ['예', '례', '계', '시계', '폐', '혜', '에', '게'],
    sentences: [
      '예: 내일은 학교에 갈게요.',
      '시계를 보니까 벌써 두 시예요.',
      '그 계획은 폐지되었어요.',
      '혜진 씨는 친절한 학생이에요.',
    ],
    quiz: [
      ['Cách đọc phổ biến của “계” là gì?', '[게] (hoặc [계])', ['[기]', '[개]', '[과]'], 'ㅖ thường đọc gần [ㅔ]: [게]; [계] cũng được chấp nhận tùy người nói.'],
      ['Từ nào thường giữ rõ âm [ㅖ]?', '예', ['계', '시계', '폐'], 'Trong 예, ㅖ thường được giữ [예]; các từ còn lại thường đọc gần [ㅔ].'],
      ['Cách đọc tự nhiên của “시계” trong hội thoại là gì?', '[시게] (hoặc [시계])', ['[시기]', '[시개]', '[시구]'], 'ㅖ thường đọc gần [ㅔ]: [시게]; [시계] cũng được chấp nhận khi đọc rõ.'],
      ['Cách đọc của “에” khác “예” ở điểm nào?', '“에” không có âm đệm [j], “예” có [j]', ['“에” đọc là [이], “예” đọc là [에]', '“에” và “예” luôn đọc giống nhau', '“에” đọc là [여], “예” đọc là [에]'], '에 = [에]; 예 = [예] có âm đệm [j].'],
    ],
  },
  culture: {
    title: 'Văn hóa xem phim và phim truyền hình Hàn Quốc',
    koTitle: '한국의 영화·드라마 문화',
    intro: 'Điện ảnh và truyền hình là một phần quen thuộc của đời sống Hàn Quốc. Phim Hàn Quốc được chiếu rộng rãi trong nước và ngày càng phổ biến ở nước ngoài, đặc biệt qua các dịch vụ phát trực tuyến. Nhiều người Hàn chọn xem phim rạp vào cuối tuần hoặc xem phim truyền hình phát sóng theo lịch; bên cạnh đó cũng có xu hướng xem lại trên nền tảng trực tuyến. Ở rạp, khán giả thường giữ trật tự, tắt tiếng điện thoại và không quay phim; nhiều người còn chờ hết phần phụ đề/cảnh sau để xem thêm. Về nội dung, phim Hàn rất đa dạng: tình cảm, gia đình, lịch sử, hình sự, hài, kinh dị... Không nên cho rằng mọi phim Hàn Quốc đều có cùng phong cách hay mọi người Hàn Quốc đều thích cùng một thể loại. Một số phim nổi tiếng toàn cầu, nhưng cũng có nhiều phim chỉ được yêu thích trong nước hoặc bị đánh giá trái chiều. Việc lồng tiếng và phụ đề ở các nước khác nhau cũng ảnh hưởng đến cách khán giả đón nhận tác phẩm.',
    examples: [
      'Rủ bạn đi xem: “이 영화 같이 보러 갈래? 토요일 저녁 표가 있어.” (Cùng đi xem phim này không? Có vé tối thứ Bảy.)',
      'Nói lịch sự khi không thích: “저는 이 장르를 좋아하지 않아요.” (Tôi không thích thể loại này.)',
      'Cảnh báo: “스포일러하지 말고 결말은 나중에 이야기하자.” (Đừng spoil, kết thúc nói sau nhé.)',
    ],
    tips: [
      'Ở rạp Hàn Quốc cũng có quy định cấm quay phim/ghi âm; số ghế được chỉ định, nên đến đúng giờ và giữ yên lặng.',
      'Một số phim có cảnh sau phần phụ đề cuối; nếu quan tâm có thể ngồi lại đến cuối, nhưng không phải phim nào cũng vậy.',
      'Khi bàn về phim, nên hỏi bạn đã xem chưa trước khi kể chi tiết để tránh spoiler.',
      'Phim truyền hình Hàn Quốc đa dạng thể loại và chất lượng; tránh đánh giá mọi tác phẩm theo một bộ phim nổi tiếng, và nhớ khán giả mỗi nước có thể đón nhận khác nhau.',
    ],
    quiz: [
      ['Theo phần văn hóa, nhận định nào phù hợp nhất?', 'Phim Hàn đa dạng thể loại và không phải mọi tác phẩm đều cùng phong cách; khán giả mỗi nước có thể đón nhận khác nhau', ['Mọi phim Hàn Quốc đều là phim tình cảm lãng mạn', 'Ở rạp Hàn Quốc khán giả được khuyến khích quay phim', 'Chỉ có người Hàn Quốc mới xem phim Hàn'], 'Bài nêu phim đa dạng, một số nổi tiếng toàn cầu nhưng cũng có phim bị đánh giá trái chiều, và lồng tiếng/phụ đề ảnh hưởng cách tiếp nhận.'],
      ['Bạn muốn cảnh báo bạn đừng spoil phim. Câu nào phù hợp nhất?', '“스포일러하지 말고 결말은 나중에 이야기하자.”', ['“결말을 지금 당장 말해 줘.”', '“너는 이미 봤겠지? 결말은 이거야.”', '“영화는 재미없으니까 보지 마.”'], 'Câu đề nghị trì hoãn kể kết thúc, tôn trọng bạn chưa xem; các câu khác spoil hoặc dập tắt sở thích.'],
    ],
  },
  extra: [
    ['speaking', 'speaking_response', 'medium', 2, 'Bạn muốn nói: “Bộ phim đó trông hay.” Câu nào đúng nhất?', '그 영화는 재미있어 보여요.', ['그 영화는 재미있는 척해요.', '그 영화는 재미있을 뿐이에요.', '그 영화에 대한 재미있어요.'], 'A-아/어 보이다: 재미있어 보여요.'],
    ['speaking', 'speaking_response', 'hard', 3, 'Bạn muốn nói: “Anh ấy giả vờ không biết.” Câu nào tự nhiên nhất?', '그는 모르는 척했어요.', ['그는 모르는 것처럼 보였어요.', '그는 몰라 보였어요.', '그는 모를 뿐이에요.'], 'A/V-(으)ㄴ/는 척하다: 모르는 척했어요 (cố tình giả vờ).'],
    ['writing', 'writing_task', 'medium', 2, 'Trong bài cảm nhận phim, câu nào diễn tả giới hạn “chỉ xem phim thôi” đúng?', '저는 그 영화를 봤을 뿐이에요.', ['저는 그 영화를 보는 척했어요.', '저는 그 영화를 봐 보여요.', '저는 그 영화에 대한 봤어요.'], 'V-(으)ㄹ 뿐이다: 봤을 뿐이에요.'],
    ['writing', 'writing_task', 'hard', 3, 'Câu nào dùng N에 대한 đúng?', '이 드라마에 대한 평가가 좋아요.', ['이 드라마에 대한 이야기해요.', '이 드라마에 대한은 좋아요.', '이 드라마를 대한 평가가 좋아요.'], 'N에 대한 + danh từ (평가); trước động từ dùng N에 대해.'],
    ['translation', 'translation_ko_vi', 'medium', 2, 'Dịch câu “그 배우는 실제 나이보다 젊어 보여요.” sang tiếng Việt.', 'Diễn viên đó trông trẻ hơn tuổi thật.', ['Diễn viên đó đã trẻ hơn tuổi thật.', 'Diễn viên đó giả vờ trẻ hơn tuổi.', 'Diễn viên đó trông già hơn tuổi thật.'], 'A-아/어 보이다 = trông có vẻ; 실제 나이보다 = hơn tuổi thật.'],
    ['translation', 'translation_vi_ko', 'hard', 3, 'Chọn câu tiếng Hàn đúng cho: “Tôi chỉ nói đùa thôi, đừng giận.”', '농담일 뿐이니까 화내지 마세요.', ['농담을 뿐이니까 화내지 마세요.', '농담인 척하니까 화내지 마세요.', '농담에 대한이니까 화내지 마세요.'], 'N일 뿐이다: 농담일 뿐이에요.'],
    ['situation', 'situation', 'medium', 2, 'Bạn muốn hỏi lịch sự về suất chiếu và chỗ ngồi còn trống. Câu nào phù hợp nhất?', '저녁 일곱 시 표는 좌석이 남아 있나요?', ['저녁 일곱 시 표를 잃어버렸어요.', '저녁 일곱 시 표는 왜 없어요?', '저녁 일곱 시 표를 꼭 주세요.'], 'Hỏi lịch sự: 남아 있나요?'],
    ['situation', 'situation', 'hard', 3, 'Bạn chưa xem tập cuối, bạn mình sắp kể. Câu nào phù hợp nhất để đề nghị đừng spoil?', '아직 못 봤으니까 결말은 말하지 말아 줘.', ['결말을 빨리 말해 줘.', '결말이 궁금하지 않아.', '결말을 이미 다 알아.'], 'Nêu rõ chưa xem và đề nghị đừng kể kết thúc một cách lịch sự.'],
    ['integrated', 'sentence_order', 'hard', 3, 'Chọn thứ tự đúng: (1) 이 드라마에 대한 평가가 좋아요 / (2) 예고편이 조금 지루해 보이지만 / (3) 실제로는 배우 연기가 훌륭해요 / (4) 친구에게 추천하고 싶어요', '예고편이 조금 지루해 보이지만 실제로는 배우 연기가 훌륭해요. 이 드라마에 대한 평가가 좋아요. 친구에게 추천하고 싶어요.', ['이 드라마에 대한 평가가 좋아요 예고편이 조금 지루해 보이지만 실제로는 배우 연기가 훌륭해요 친구에게 추천하고 싶어요.', '친구에게 추천하고 싶어요 이 드라마에 대한 평가가 좋아요 예고편이 조금 지루해 보이지만 실제로는 배우 연기가 훌륭해요.', '예고편이 조금 지루해 보이지만 친구에게 추천하고 싶어요 이 드라마에 대한 평가가 좋아요 실제로는 배우 연기가 훌륭해요.'], 'Trật tự: nhận xét trailer (2) → thực tế (3) → đánh giá chung (1) → khuyến nghị (4).'],
    ['integrated', 'fill_blank', 'medium', 2, 'Chọn cụm từ đúng điền vào chỗ trống: “친구가 울고 있어서 나는 _________________.”', '못 본 척했어요', ['못 볼 뿐이에요', '못 봐 보여요', '못 본 것에 대한이에요'], 'V-는 척하다: 못 본 척했어요 (giả vờ không thấy).'],
  ],
});
