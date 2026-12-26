# -*- coding: utf-8 -*-
from pathlib import Path
ROOT = Path(__file__).parent / 'content'

def patch(name, pairs):
    p = ROOT / name
    s = p.read_text(encoding='utf-8')
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'NOT FOUND in {name}: {old[:80]!r}')
        s = s.replace(old, new, 1)
    p.write_text(s, encoding='utf-8')
    print('patched', name)

patch('lesson_02.py', [
    ('"공책에 이름을 쓰세요."', '"{공책}에 이름을 쓰세요."'),
])

patch('lesson_03.py', [
    ('("벗다", "bơt-đa", "cởi, tháo", "động từ", "모자를 {벗어요}.", "Tôi tháo mũ."),',
     '("양말", "yang-mal", "tất, vớ", "danh từ", "새 {양말}을 신어요.", "Tôi mang tất mới."),\n        ("모자", "mô-cha", "mũ, nón", "danh từ", "새 {모자}를 샀어요.", "Tôi đã mua mũ mới."),\n        ("우산", "u-xan", "ô, dù", "danh từ", "비가 와서 {우산}을 써요.", "Trời mưa nên tôi dùng ô."),'),
    ('"저는 한국어도 배워요? (không sai nhưng nhấn mạnh tiếng Hàn)"', '"저를 한국어를 배워요."'),
    ('"약을 먹어요? (đúng với thuốc) - nhưng câu trên sai rõ ràng"', '"빵을 마시고 우유를 먹어요."'),
    ('"아침에 씻어요? (có thể hiểu tắm)"', '"아침에 씻다해요."'),
    ('"저는 일찍 자요?", "저는 늦게 일어나요? (nghĩa dậy muộn)"', '"저는 일찍 자요.", "저는 밤에 일어나요."'),
    ('"오전에 밥을 먹어요? (cũng được nhưng ít tự nhiên hơn cho bữa sáng)"', '"오전에서 밥을 먹어요."'),
])

patch('lesson_04.py', [
    ('("일", "il", "một (số Hán Hàn)", "số từ", "{일}월 {일}일이에요.", "Là ngày 1 tháng 1."),',
     '("이십", "i-xíp", "hai mươi (số Hán Hàn)", "số từ", "학교까지 {이십}분 걸려요.", "Đến trường mất 20 phút."),'),
    ('("삼", "xam", "ba (số Hán Hàn)", "số từ", "{삼}월 {삼}일이에요.", "Là ngày 3 tháng 3."),',
     '("삼", "xam", "ba (số Hán Hàn)", "số từ", "오늘은 {삼}월 삼일이에요.", "Hôm nay là ngày 3 tháng 3."),'),
    ('("Phân biệt 며칠 và 몇 일. Trong câu hỏi ngày trong tháng, cách viết đúng là:", ["오늘은 며칠이에요?", "오늘은 몇 일이에요?", "오늘은 몇일이에요?", "오늘은 몇일이에요?"], 0, "며칠 viết liền là cách viết chuẩn khi hỏi ngày/mấy ngày."),',
     '("Phân biệt 며칠 và 몇 시. Câu nào hỏi ngày trong tháng?", ["오늘은 며칠이에요?", "지금 몇 시예요?", "오늘은 무슨 요일이에요?", "지금 몇 월이에요?"], 0, "며칠 hỏi ngày trong tháng; 몇 시 hỏi giờ, 몇 월 hỏi tháng, 무슨 요일 hỏi thứ."),'),
])
