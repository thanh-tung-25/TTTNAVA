# -*- coding: utf-8 -*-
"""BÀI KIỂM TRA TỔNG HỢP CUỐI GIÁO TRÌNH – dữ liệu câu hỏi mới.

Cấu trúc điểm (tổng 100):
  I.  Từ vựng        20 câu × 1đ = 20đ
  II. Ngữ pháp       20 câu × 1đ = 20đ
  III. Đọc hiểu      15 câu × 1đ = 15đ
  IV. Nghe hiểu      15 câu × 1đ = 15đ
  V.  Viết           2 bài × 10đ = 20đ
  VI. Văn hóa        10 câu × 1đ = 10đ

Mỗi câu MC: dict(id, lesson, q, options, answer, explanation).
"""
import importlib.util as _ilu
from pathlib import Path as _Path

_BASE = _Path(__file__).parent


def _load_module(name):
    spec = _ilu.spec_from_file_location(name, _BASE / f'{name}.py')
    mod = _ilu.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_passages = _load_module('final_test_passages')
READING = _passages.READING
LISTENING = _passages.LISTENING
WRITING_TASKS = _passages.WRITING_TASKS

VOCAB = [
    {
        'id': 'V01', 'lesson': 1,
        'q': 'Từ tiếng Hàn “회사원” có nghĩa là gì?',
        'options': ['Bác sĩ', 'Nhân viên công ty', 'Y tá', 'Đầu bếp'],
        'answer': 1,
        'explanation': '“회사원” nghĩa là “nhân viên công ty”. Các từ còn lại: 의사 (bác sĩ), 간호사 (y tá), 요리사 (đầu bếp).',
    },
    {
        'id': 'V02', 'lesson': 2,
        'q': 'Từ nào có nghĩa là “thư viện”?',
        'options': ['교실', '도서관', '식당', '사무실'],
        'answer': 1,
        'explanation': '“도서관” là “thư viện”. 교실 = phòng học, 식당 = nhà ăn/căng tin, 사무실 = văn phòng.',
    },
    {
        'id': 'V03', 'lesson': 2,
        'q': 'Chọn từ đúng điền vào chỗ trống: “수업이 아홉 시에 ___.” (Tiết học bắt đầu lúc 9 giờ.)',
        'options': ['끝나요', '시작해요', '쉬어요', '앉아요'],
        'answer': 1,
        'explanation': '“시작해요” (bắt đầu) phù hợp nghĩa “tiết học bắt đầu lúc 9 giờ”. 끝나요 = kết thúc, 쉬어요 = nghỉ ngơi, 앉아요 = ngồi.',
    },
    {
        'id': 'V04', 'lesson': 3,
        'q': '“항상” có nghĩa là gì?',
        'options': ['Thỉnh thoảng', 'Thường xuyên', 'Luôn luôn', 'Hằng ngày'],
        'answer': 2,
        'explanation': '“항상” = luôn luôn. 가끔 = thỉnh thoảng, 자주 = thường xuyên, 매일 = hằng ngày.',
    },
    {
        'id': 'V05', 'lesson': 3,
        'q': 'Từ nào có nghĩa là “bữa trưa”?',
        'options': ['아침', '점심', '저녁', '오전'],
        'answer': 1,
        'explanation': '“점심” = bữa trưa. 아침 = buổi sáng/bữa sáng, 저녁 = buổi tối/bữa tối, 오전 = buổi sáng (trước 12 giờ).',
    },
    {
        'id': 'V06', 'lesson': 4,
        'q': '“모레” có nghĩa là ngày nào?',
        'options': ['Hôm qua', 'Hôm nay', 'Ngày mai', 'Ngày kia'],
        'answer': 3,
        'explanation': '“모레” = ngày kia. 어제 = hôm qua, 오늘 = hôm nay, 내일 = ngày mai.',
    },
    {
        'id': 'V07', 'lesson': 5,
        'q': '“야근” có nghĩa là gì?',
        'options': ['Chuyến công tác', 'Làm thêm giờ', 'Kỳ nghỉ phép', 'Cuộc họp buổi sáng'],
        'answer': 1,
        'explanation': '“야근” = làm thêm giờ (làm ngoài giờ). 출장 = chuyến công tác, 휴가 = kỳ nghỉ phép, 회의 = cuộc họp.',
    },
    {
        'id': 'V08', 'lesson': 5,
        'q': 'Từ nào có nghĩa là “tài liệu, hồ sơ”?',
        'options': ['서류', '일정', '메모', '목표'],
        'answer': 0,
        'explanation': '“서류” = tài liệu, hồ sơ. 일정 = lịch trình, 메모 = ghi chú, 목표 = mục tiêu.',
    },
    {
        'id': 'V09', 'lesson': 6,
        'q': '“예약하다” có nghĩa là gì?',
        'options': ['Đi tham quan', 'Đặt chỗ trước', 'Tụ tập', 'Chụp ảnh'],
        'answer': 1,
        'explanation': '“예약하다” = đặt chỗ, đặt trước. 관광하다 = đi tham quan, 모이다 = tụ tập, 찍다 = chụp (ảnh).',
    },
    {
        'id': 'V10', 'lesson': 7,
        'q': 'Trong mua sắm, “깎다” có nghĩa là gì?',
        'options': ['Thanh toán', 'Đổi hàng', 'Bớt giá, giảm giá', 'Trả hàng'],
        'answer': 2,
        'explanation': '“깎다” = bớt giá, giảm giá (mặc cả xin bớt). 지불하다/계산하다 = thanh toán, 바꾸다 = đổi, 환불하다 = trả hàng/hoàn tiền.',
    },
    {
        'id': 'V11', 'lesson': 8,
        'q': '“싱겁다” có nghĩa là gì?',
        'options': ['Ngọt', 'Mặn', 'Chua', 'Nhạt'],
        'answer': 3,
        'explanation': '“싱겁다” = nhạt. 달다 = ngọt, 짜다 = mặn, 시다 = chua.',
    },
    {
        'id': 'V12', 'lesson': 8,
        'q': 'Từ nào có nghĩa là “thực đơn”?',
        'options': ['메뉴', '주문', '반찬', '그릇'],
        'answer': 0,
        'explanation': '“메뉴” = thực đơn. 주문 = sự gọi món, 반찬 = món ăn kèm, 그릇 = bát/đĩa.',
    },
    {
        'id': 'V13', 'lesson': 9,
        'q': '“맞은편” có nghĩa là gì?',
        'options': ['Phía trên', 'Phía đối diện', 'Bên trong', 'Ở giữa'],
        'answer': 1,
        'explanation': '“맞은편” = phía đối diện. 위 = phía trên, 안 = bên trong, 가운데 = ở giữa.',
    },
    {
        'id': 'V14', 'lesson': 10,
        'q': 'Một bạn nam muốn nói “chị gái tôi” (chị gái của bạn nam). Từ nào đúng?',
        'options': ['언니', '누나', '오빠', '형'],
        'answer': 1,
        'explanation': 'Nam gọi chị gái là “누나”. 언니 là nữ gọi chị gái; 오빠 là nữ gọi anh trai; 형 là nam gọi anh trai.',
    },
    {
        'id': 'V15', 'lesson': 11,
        'q': '“일기예보” có nghĩa là gì?',
        'options': ['Mùa mưa dầm', 'Nhiệt độ không khí', 'Dự báo thời tiết', 'Mưa rào'],
        'answer': 2,
        'explanation': '“일기예보” = dự báo thời tiết. 장마 = mùa mưa dầm, 기온 = nhiệt độ không khí, 소나기 = mưa rào.',
    },
    {
        'id': 'V16', 'lesson': 12,
        'q': '“전화를 끊다” có nghĩa là gì?',
        'options': ['Gọi điện', 'Nghe điện thoại', 'Cúp máy', 'Nhắn tin'],
        'answer': 2,
        'explanation': '“전화를 끊다” = cúp máy. 전화를 걸다 = gọi điện, 전화를 받다 = nghe điện thoại, 문자를 보내다 = gửi tin nhắn.',
    },
    {
        'id': 'V17', 'lesson': 13,
        'q': 'Trong tiệc sinh nhật, “촛불을 끄다” có nghĩa là gì?',
        'options': ['Hát bài chúc mừng', 'Thổi tắt nến', 'Ước một điều', 'Tặng quà'],
        'answer': 1,
        'explanation': '“촛불을 끄다” = thổi tắt nến. 노래를 부르다 = hát, 소원을 빌다 = ước, 선물하다 = tặng quà.',
    },
    {
        'id': 'V18', 'lesson': 14,
        'q': '“동호회” có nghĩa là gì?',
        'options': ['Buổi hòa nhạc', 'Triển lãm tranh', 'Câu lạc bộ sở thích', 'Phòng tập gym'],
        'answer': 2,
        'explanation': '“동호회” = câu lạc bộ sở thích. 콘서트 = buổi hòa nhạc, 전시회 = triển lãm, 헬스장 = phòng tập gym.',
    },
    {
        'id': 'V19', 'lesson': 15,
        'q': '“갈아타다” có nghĩa là gì?',
        'options': ['Đi bộ', 'Chuyển tuyến, đổi xe', 'Xuống xe', 'Đỗ xe'],
        'answer': 1,
        'explanation': '“갈아타다” = chuyển tuyến, đổi phương tiện. 걷다 = đi bộ, 내리다 = xuống xe, 주차하다 = đỗ xe.',
    },
    {
        'id': 'V20', 'lesson': 15,
        'q': 'Từ nào có nghĩa là “vé” (vé xe, vé tàu)?',
        'options': ['표', '요금', '정류장', '출구'],
        'answer': 0,
        'explanation': '“표” = vé. 요금 = phí/giá vé, 정류장 = trạm dừng, 출구 = lối ra.',
    },
]

GRAMMAR = [
    {
        'id': 'G01', 'lesson': 1,
        'q': 'Chọn đáp án đúng: “저는 베트남 사람___.” (Tôi là người Việt Nam.)',
        'options': ['이에요', '예요', '이', '가'],
        'answer': 0,
        'explanation': '“사람” có 받침 ㅁ nên dùng “이에요”: 사람이에요. “예요” dùng sau danh từ không có 받침.',
    },
    {
        'id': 'G02', 'lesson': 2,
        'q': 'Chọn đáp án đúng: “저는 책___ 읽어요.” (Tôi đọc sách.)',
        'options': ['를', '을', '이', '가'],
        'answer': 1,
        'explanation': '“책” có 받침 ㄱ nên dùng tiểu từ tân ngữ “을”: 책을 읽어요.',
    },
    {
        'id': 'G03', 'lesson': 2,
        'q': 'Chọn đáp án đúng: “학교___ 가요.” (Tôi đi đến trường.)',
        'options': ['에서', '에', '를', '도'],
        'answer': 1,
        'explanation': 'Đích đến với 가다/오다 dùng “에”: 학교에 가요. “에서” chỉ nơi diễn ra hành động.',
    },
    {
        'id': 'G04', 'lesson': 2,
        'q': 'Chọn đáp án đúng: “도서관___ 공부해요.” (Tôi học ở thư viện.)',
        'options': ['에', '에서', '를', '가'],
        'answer': 1,
        'explanation': 'Hành động diễn ra tại nơi chốn dùng “에서”: 도서관에서 공부해요.',
    },
    {
        'id': 'G05', 'lesson': 3,
        'q': 'Chọn đáp án đúng: “저는 빵___ 좋아해요.” (Tôi cũng thích bánh mì.)',
        'options': ['도', '만', '을', '에'],
        'answer': 0,
        'explanation': '“도” gắn sau danh từ nghĩa là “cũng”: 빵도 좋아해요.',
    },
    {
        'id': 'G06', 'lesson': 3,
        'q': 'Câu nào đúng để nói “Tôi không uống cà phê.”?',
        'options': ['저는 커피를 안 마셔요.', '저는 커피를 안 마시어요.', '저는 커피가 안 마셔요.', '저는 커피를 안 먹어요.'],
        'answer': 0,
        'explanation': 'Phủ định “안” đặt trước động từ; 마시다 chia thành 마셔요 (không phải 마시어요). Tân ngữ dùng 을/를, và uống dùng 마시다 (không phải 먹다).',
    },
    {
        'id': 'G07', 'lesson': 4,
        'q': 'Chọn đáp án đúng: “월요일___ 금요일까지 수업이 있어요.” (Từ thứ Hai đến thứ Sáu có tiết học.)',
        'options': ['까지', '부터', '에', '를'],
        'answer': 1,
        'explanation': '“부터 … 까지” nghĩa là “từ … đến …”: 월요일부터 금요일까지.',
    },
    {
        'id': 'G08', 'lesson': 4,
        'q': 'Chọn đáp án đúng: “다음 주에 부산에 ___.” (Tuần sau tôi sẽ đi Busan.)',
        'options': ['갔어요', '갈 거예요', '가고 싶어요', '가요'],
        'answer': 1,
        'explanation': 'Kế hoạch/dự định tương lai dùng “-(으)ㄹ 거예요”: 가다 → 갈 거예요.',
    },
    {
        'id': 'G09', 'lesson': 5,
        'q': 'Chọn đáp án đúng: “아침을 먹___ 학교에 가요.” (Tôi ăn sáng rồi đi học.)',
        'options': ['고', '어서', '기 전에', '은 후에'],
        'answer': 0,
        'explanation': '“-고” nối hai hành động theo trình tự: 먹고 학교에 가요. “-기 전에” nghĩa là trước khi, “-(으)ㄴ 후에” nghĩa là sau khi (dùng dạng danh từ hóa: 먹은 후에).',
    },
    {
        'id': 'G10', 'lesson': 5,
        'q': 'Chọn đáp án đúng: “회의___ 전에 서류를 확인해요.” (Trước cuộc họp, tôi kiểm tra tài liệu.)',
        'options': ['하는', '하기', '한', '하고'],
        'answer': 1,
        'explanation': 'Cấu trúc “V-기 전에”: 회의하다 → 회의하기 전에.',
    },
    {
        'id': 'G11', 'lesson': 6,
        'q': 'Chọn đáp án đúng: “주말에 같이 영화를 ___?” (Cuối tuần chúng ta cùng xem phim nhé?)',
        'options': ['볼까요', '봅시다', '보고 싶어요', '봐요'],
        'answer': 0,
        'explanation': '“-(으)ㄹ까요?” dùng để đề nghị/rủ rê một cách lịch sự: 볼까요? “봅시다” là “cùng làm nhé” (trang trọng hơn, không phù hợp dấu hỏi rủ rê).',
    },
    {
        'id': 'G12', 'lesson': 7,
        'q': 'Chọn đáp án đúng: “이 옷을 ___ 주세요.” (Làm ơn đổi chiếc áo này cho tôi.)',
        'options': ['바꾸', '바꿔', '바꿨', '바꾸고'],
        'answer': 1,
        'explanation': 'Yêu cầu lịch sự “V-아/어 주세요”: 바꾸다 + 어 → 바꿔 주세요 (바꾸어 → 바꿔).',
    },
    {
        'id': 'G13', 'lesson': 8,
        'q': 'Chọn đáp án đúng: “김치가 맵___ 맛있어요.” (Kimchi cay nhưng ngon.)',
        'options': ['지만', '어서', '고', '거나'],
        'answer': 0,
        'explanation': '“-지만” nối hai vế tương phản: 맵다 → 맵지만. “-어서” chỉ nguyên nhân, “-고” chỉ liệt kê/trình tự, “-거나” là hoặc.',
    },
    {
        'id': 'G14', 'lesson': 9,
        'q': 'Chọn đáp án đúng: “지금 동생이 방에서 자고 ___.” (Bây giờ em tôi đang ngủ trong phòng.)',
        'options': ['있어요', '싶어요', '거예요', '먹어요'],
        'answer': 0,
        'explanation': '“-고 있다” diễn tả hành động đang diễn ra: 자고 있어요 (đang ngủ).',
    },
    {
        'id': 'G15', 'lesson': 10,
        'q': 'Chọn đáp án đúng (kính ngữ): “어머니께서 신문을 ___.” (Mẹ đang đọc báo.)',
        'options': ['읽어요', '읽으세요', '읽으시어요', '읽고 싶어요'],
        'answer': 1,
        'explanation': 'Kính ngữ “-(으)시-” với 읽다 (có 받침 ㄱ): 읽으시 + 어요 → 읽으세요. Dạng 읽으시어요 không phải dạng rút gọn tự nhiên trong câu này.',
    },
    {
        'id': 'G16', 'lesson': 11,
        'q': 'Chọn đáp án đúng: “내일 비가 ___ 우산을 가져가세요.” (Nếu ngày mai trời mưa thì hãy mang theo ô.)',
        'options': ['오면', '오고', '와서', '오거나'],
        'answer': 0,
        'explanation': 'Điều kiện “nếu” dùng “-(으)면”: 오다 → 오면. “-아/어서” chỉ nguyên nhân và không dùng trước câu mệnh lệnh -세요.',
    },
    {
        'id': 'G17', 'lesson': 12,
        'q': 'Chọn đáp án đúng (kính ngữ): “선생님___ 전화드렸어요.” (Tôi đã gọi điện cho thầy/cô.)',
        'options': ['에게', '한테', '께', '에서'],
        'answer': 2,
        'explanation': 'Với người cần kính trọng (thầy cô, ông bà, bố mẹ…) dùng “께” thay cho 에게/한테: 선생님께 전화드렸어요.',
    },
    {
        'id': 'G18', 'lesson': 13,
        'q': 'Chọn đáp án đúng: “저는 한국어를 ___.” (Tôi có thể nói tiếng Hàn.)',
        'options': ['말할 수 있어요', '말할 수 없어요', '말해요', '말하고 싶어요'],
        'answer': 0,
        'explanation': '“-(으)ㄹ 수 있다” diễn tả khả năng: 말하다 → 말할 수 있어요 (có thể nói).',
    },
    {
        'id': 'G19', 'lesson': 14,
        'q': 'Chọn đáp án đúng: “저는 음악 듣___ 것을 좋아해요.” (Tôi thích nghe nhạc.)',
        'options': ['기', '는', '은', '을'],
        'answer': 1,
        'explanation': 'Danh từ hóa động từ với “-는 것”: 듣다 → 듣는 것. Câu đầy đủ: 음악 듣는 것을 좋아해요.',
    },
    {
        'id': 'G20', 'lesson': 15,
        'q': 'Chọn đáp án đúng: “학교에 가___ 버스를 탔어요.” (Tôi đi xe buýt để đến trường.)',
        'options': ['고', '서', '려고', '면'],
        'answer': 2,
        'explanation': '“-(으)려고” diễn tả mục đích: 가다 → 가려고 (để đi). “-고” chỉ trình tự, “-아/어서” chỉ nguyên nhân/trình tự, “-(으)면” chỉ điều kiện.',
    },
]

CULTURE = [
    {
        'id': 'C01', 'lesson': 1,
        'q': 'Bạn là khách đến chơi nhà một người Hàn Quốc và chuẩn bị ra về, chủ nhà ở lại. Bạn nói câu nào?',
        'options': ['안녕히 가세요', '안녕히 계세요', '어서 오세요', '잘 먹겠습니다'],
        'answer': 1,
        'explanation': '“안녕히 계세요” nói với người ở lại; “안녕히 가세요” nói với người rời đi. Chủ nhà ở lại nên dùng 안녕히 계세요.',
    },
    {
        'id': 'C02', 'lesson': 2,
        'q': 'Theo bài văn hóa, khi ở căng tin trường Hàn Quốc, học sinh nên làm gì thể hiện phép lịch sự?',
        'options': ['Xếp hàng', 'Chen lên trước', 'Nói chuyện thật to', 'Mang đồ ăn ra sân'],
        'answer': 0,
        'explanation': 'Bài văn hóa bài 2 nêu xếp hàng ở căng tin là một phép lịch sự phổ biến khi đến trường Hàn Quốc.',
    },
    {
        'id': 'C03', 'lesson': 3,
        'q': 'Theo bài văn hóa, vì sao bữa tối của một số người Hàn Quốc có thể muộn hơn?',
        'options': ['Vì họ ngủ trưa lâu', 'Vì làm thêm giờ', 'Vì chờ trời mát', 'Vì phải đi học thêm buổi sáng'],
        'answer': 1,
        'explanation': 'Bài nêu bữa trưa thường vào khoảng 12 giờ, còn bữa tối có thể muộn hơn nếu làm thêm giờ.',
    },
    {
        'id': 'C04', 'lesson': 4,
        'q': 'Từ năm 2023, Hàn Quốc bỏ cách tính tuổi truyền thống ở phạm vi nào theo bài văn hóa?',
        'options': ['Trong nhiều văn bản hành chính', 'Trong mọi câu chuyện hằng ngày', 'Chỉ ở trường học', 'Chỉ ở công ty tư nhân'],
        'answer': 0,
        'explanation': 'Bài viết từ năm 2023 Hàn Quốc bỏ cách tính tuổi truyền thống trong nhiều văn bản hành chính, nhưng giao tiếp thân mật một số người vẫn dùng cách cũ.',
    },
    {
        'id': 'C05', 'lesson': 6,
        'q': 'Theo bài văn hóa bài 6, vì các điểm du lịch nổi tiếng thường rất đông vào ngày lễ nên nhiều người Hàn Quốc làm gì?',
        'options': ['Đặt chỗ trước', 'Đi vào giờ nghỉ trưa', 'Đi bộ đến nơi', 'Không đi đâu vào ngày lễ'],
        'answer': 0,
        'explanation': 'Bài nêu vào ngày lễ các điểm du lịch nổi tiếng thường rất đông, vì vậy nhiều người đặt chỗ trước.',
    },
    {
        'id': 'C06', 'lesson': 8,
        'q': 'Theo bài văn hóa bài 8, khi ăn với người lớn tuổi, người trẻ Hàn Quốc thường rót nước thế nào?',
        'options': ['Bằng một tay', 'Bằng hai tay', 'Để người lớn tự rót', 'Rót thật nhanh'],
        'answer': 1,
        'explanation': 'Bài nêu khi ăn với người lớn tuổi, người trẻ thường chờ người lớn cầm đũa trước và rót nước bằng hai tay.',
    },
    {
        'id': 'C07', 'lesson': 10,
        'q': 'Tết Trung thu của Hàn Quốc được gọi là gì?',
        'options': ['설날', '추석', '돌', '생신'],
        'answer': 1,
        'explanation': '“추석” là Tết Trung thu Hàn Quốc. 설날 = Tết Âm lịch, 돌 = lễ thôi nôi, 생신 = sinh nhật (kính ngữ).',
    },
    {
        'id': 'C08', 'lesson': 11,
        'q': 'Theo bài văn hóa bài 11, mùa nào ở Hàn Quốc lạnh và có tuyết ở nhiều vùng?',
        'options': ['Mùa xuân', 'Mùa hè', 'Mùa thu', 'Mùa đông'],
        'answer': 3,
        'explanation': 'Bài viết mùa đông lạnh, có tuyết ở nhiều vùng. Mùa xuân ấm dần, mùa hè nóng ẩm, mùa thu mát và khô.',
    },
    {
        'id': 'C09', 'lesson': 13,
        'q': 'Với trẻ nhỏ Hàn Quốc, dịp tròn 100 ngày và tròn 1 tuổi lần lượt được gọi là gì?',
        'options': ['백일 và 돌', '돌 và 백일', '설날 và 추석', '생일 và 생신'],
        'answer': 0,
        'explanation': 'Bài văn hóa bài 13 nêu 백일 (tròn 100 ngày) và 돌 (tròn 1 tuổi) thường được tổ chức long trọng, đặc biệt là 돌잔치.',
    },
    {
        'id': 'C10', 'lesson': 15,
        'q': 'Theo bài văn hóa bài 15, trên tàu và xe buýt Hàn Quốc, hành vi nào nhiều người tránh làm để giữ phép lịch sự?',
        'options': ['Nhường ghế cho người lớn tuổi', 'Giữ yên lặng', 'Ăn uống gây mùi', 'Xếp hàng khi lên xe'],
        'answer': 2,
        'explanation': 'Bài nêu nhiều người có thói quen nhường ghế, giữ yên lặng hoặc không ăn uống gây mùi trên tàu và xe buýt.',
    },
]

# ---- Cân bằng vị trí đáp án đúng (A/B/C/D) giữa các phần ----
# Giải thích không nhắc tới chữ cái phương án nên có thể xáo trộn an toàn.
import random as _random


def _balanced_positions(n, seed):
    rng = _random.Random(seed)
    base, rem = divmod(n, 4)
    positions = [i for i in range(4) for _ in range(base)]
    extras = list(range(4))
    rng.shuffle(extras)
    positions += extras[:rem]
    rng.shuffle(positions)
    return positions


def _rebalance_dicts(items, seed):
    positions = _balanced_positions(len(items), seed)
    rng = _random.Random(seed + 101)
    for q, target in zip(items, positions):
        opts = list(q['options'])
        correct = opts.pop(q['answer'])
        rng.shuffle(opts)
        q['options'] = opts[:target] + [correct] + opts[target:]
        q['answer'] = target


def _rebalance_blocks(blocks, seed):
    entries = []
    for block in blocks:
        for i, (prompt, opts, ans, exp) in enumerate(block['questions']):
            entries.append((block, i, prompt, list(opts), ans, exp))
    positions = _balanced_positions(len(entries), seed)
    rng = _random.Random(seed + 101)
    for target, (block, i, prompt, opts, ans, exp) in zip(positions, entries):
        correct = opts.pop(ans)
        rng.shuffle(opts)
        block['questions'][i] = (prompt, opts[:target] + [correct] + opts[target:], target, exp)


_rebalance_dicts(VOCAB, 11)
_rebalance_dicts(GRAMMAR, 23)
_rebalance_blocks(READING, 37)
_rebalance_blocks(LISTENING, 53)
_rebalance_dicts(CULTURE, 71)

# ---- Cấu trúc chấm điểm & đánh giá ----
SECTIONS = [
    {'key': 'vocab', 'roman': 'I', 'title': 'Từ vựng', 'question_ids': [q['id'] for q in VOCAB],
     'points': 20, 'lessons': 'Bài 1–15', 'note': '20 câu trắc nghiệm × 1 điểm'},
    {'key': 'grammar', 'roman': 'II', 'title': 'Ngữ pháp', 'question_ids': [q['id'] for q in GRAMMAR],
     'points': 20, 'lessons': 'Bài 1–15', 'note': '20 câu trắc nghiệm × 1 điểm'},
    {'key': 'reading', 'roman': 'III', 'title': 'Đọc hiểu', 'question_ids': ['R%02d' % i for i in range(1, 16)],
     'points': 15, 'lessons': 'Bài 1–15 (3 bài đọc mới)', 'note': '15 câu trắc nghiệm × 1 điểm'},
    {'key': 'listening', 'roman': 'IV', 'title': 'Nghe hiểu (đọc script)', 'question_ids': ['L%02d' % i for i in range(1, 16)],
     'points': 15, 'lessons': 'Bài 1–15 (3 đoạn script mới)', 'note': '15 câu trắc nghiệm × 1 điểm'},
    {'key': 'writing', 'roman': 'V', 'title': 'Viết', 'question_ids': ['W01', 'W02'],
     'points': 20, 'lessons': 'W01: Bài 1–7; W02: Bài 8–15', 'note': '2 bài viết × 10 điểm (chấm theo rubric)'},
    {'key': 'culture', 'roman': 'VI', 'title': 'Văn hóa', 'question_ids': [q['id'] for q in CULTURE],
     'points': 10, 'lessons': 'Bài 1, 2, 3, 4, 6, 8, 10, 11, 13, 15', 'note': '10 câu trắc nghiệm × 1 điểm'},
]

EVALUATION = [
    ('I. Từ vựng', '/20', '≥ 16 câu (80%)', '10–15 câu (50–79%)', '< 10 câu (< 50%)'),
    ('II. Ngữ pháp', '/20', '≥ 16 câu (80%)', '10–15 câu (50–79%)', '< 10 câu (< 50%)'),
    ('III. Đọc hiểu', '/15', '≥ 12 câu (80%)', '8–11 câu (50–79%)', '< 8 câu (< 50%)'),
    ('IV. Nghe hiểu', '/15', '≥ 12 câu (80%)', '8–11 câu (50–79%)', '< 8 câu (< 50%)'),
    ('V. Viết', '/20', '≥ 16 điểm', '10–15,5 điểm', '< 10 điểm'),
    ('VI. Văn hóa', '/10', '≥ 8 câu (80%)', '5–7 câu (50–79%)', '< 5 câu (< 50%)'),
]

CLASSIFICATION = [
    ('90–100 điểm', 'Xuất sắc', 'Đã nắm vững kiến thức Quyển 1; có thể chuyển sang luyện đề TOPIK I và học tiếp trình độ sơ cấp 2.'),
    ('80–89 điểm', 'Giỏi', 'Nắm tốt phần lớn kiến thức; rà lại các mục sai và luyện thêm phần viết/nghe.'),
    ('65–79 điểm', 'Khá', 'Có nền tảng nhưng còn hổng ở một hoặc vài kỹ năng; cần ôn lại các bài được gợi ý trong bảng khắc phục.'),
    ('50–64 điểm', 'Trung bình', 'Cần học lại có hệ thống các bài còn yếu, làm lại bài tập phần ngữ pháp và từ vựng trước khi làm lại đề.'),
    ('0–49 điểm', 'Yếu', 'Cần học lại từ đầu theo từng bài, bám sát 8 phần của mỗi bài và làm lại ngân hàng câu hỏi trước khi làm lại bài kiểm tra tổng hợp.'),
]

REMEDIATION_GUIDE = [
    ('I. Từ vựng – câu V01–V20', 'Ôn lại bảng từ vựng của từng bài tương ứng với câu làm sai (xem cột “Bài” trong bảng đáp án). Học lại phiên âm, từ loại và câu ví dụ; tự đặt 3 câu mới cho mỗi từ sai.'),
    ('II. Ngữ pháp – câu G01–G20', 'Với mỗi câu sai, mở đúng bài tương ứng, học lại mục “Giải thích – Cấu trúc – Chia dạng – Quy tắc 받침 – Bất quy tắc – Lỗi thường gặp”, sau đó làm lại toàn bộ phần bài tập ngữ pháp của bài đó.'),
    ('III. Đọc hiểu – câu R01–R15', 'R01–R05: ôn Bài 1–5; R06–R10: ôn Bài 6–10; R11–R15: ôn Bài 11–15. Luyện đọc lại các đoạn bài đọc trong 3 bài tương ứng và tự tóm tắt bằng tiếng Hàn 2–3 câu.'),
    ('IV. Nghe hiểu – câu L01–L15', 'L01–L05: ôn Bài 1–5; L06–L10: ôn Bài 6–10; L11–L15: ôn Bài 11–15. Đọc to script 3 lần, nghe/đọc lại câu chứa thông tin, luyện nghe các bài listening 3 cấp độ trong từng bài.'),
    ('V. Viết – W01, W02', 'W01: ôn Bài 1–7; W02: ôn Bài 8–15. Dùng bảng rubric để tự chấm, viết lại bài sau khi sửa lỗi, chú ý tiểu từ, chia động từ và độ dài 60–80 từ.'),
    ('VI. Văn hóa – câu C01–C10', 'Đọc lại mục “Văn hóa Hàn Quốc” của các bài được ghi trong đáp án C01–C10; ghi chú 2–3 điểm khác biệt giữa phong tục Hàn Quốc và Việt Nam.'),
]

TIME_SUGGESTION = 'Thời gian làm bài gợi ý: 90 phút (không kể thời gian nghe/đọc lại script nếu giáo viên cho phép).'


def all_objective_questions():
    """Trả về list (id, lesson, section_key, section_title, q, options, answer, explanation)."""
    out = []
    for key, title, items in (('vocab', 'Từ vựng', VOCAB), ('grammar', 'Ngữ pháp', GRAMMAR), ('culture', 'Văn hóa', CULTURE)):
        for q in items:
            out.append((q['id'], q['lesson'], key, title, q['q'], q['options'], q['answer'], q['explanation']))
    for ri, rd in enumerate(READING):
        for qi, (q, opts, ans, exp) in enumerate(rd['questions']):
            qid = 'R%02d' % (ri * 5 + qi + 1)
            out.append((qid, 'đọc %d' % (ri + 1), 'reading', 'Đọc hiểu', q, opts, ans, exp))
    for li, lv in enumerate(LISTENING):
        for qi, (q, opts, ans, exp) in enumerate(lv['questions']):
            qid = 'L%02d' % (li * 5 + qi + 1)
            out.append((qid, 'nghe %d' % (li + 1), 'listening', 'Nghe hiểu', q, opts, ans, exp))
    return out


def _validate():
    for group in (VOCAB, GRAMMAR, CULTURE):
        for item in group:
            assert len(item['options']) == 4, item['id']
            assert len({o.strip().casefold() for o in item['options']}) == 4, item['id']
            assert isinstance(item['answer'], int) and 0 <= item['answer'] < 4, item['id']
            assert item['explanation'].strip(), item['id']
            assert 1 <= item['lesson'] <= 15, item['id']
    # Đủ 20 câu từ vựng và 20 câu ngữ pháp, bao phủ đủ 15 bài
    for group in (VOCAB, GRAMMAR):
        assert len(group) == 20
        assert {q['lesson'] for q in group} == set(range(1, 16))
    assert len(CULTURE) == 10
    assert {q['lesson'] for q in CULTURE} == {1, 2, 3, 4, 6, 8, 10, 11, 13, 15}
    # Không trùng đề trong cùng nhóm
    for group in (VOCAB, GRAMMAR, CULTURE):
        prompts = [q['q'] for q in group]
        assert len(set(prompts)) == len(prompts)
    assert sum(s['points'] for s in SECTIONS) == 100
    assert len(all_objective_questions()) == 80
    # Điểm rubric viết
    for task in WRITING_TASKS:
        total = sum(float(x.rsplit('(', 1)[1].replace('đ)', '')) for x in task['rubric'])
        assert abs(total - 10.0) < 1e-6
    return True


_validate()
