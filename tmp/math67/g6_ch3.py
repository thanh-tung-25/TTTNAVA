from common import Guide, register

def s(v):
    return str(v).replace('-', '−')

def nwrong(ans, extra=None):
    vals = [ans + 1, ans - 1, ans + 2]
    out = [s(v) for v in vals]
    return out

def register_all():
    # ---------------- Bài 13: Tập hợp các số nguyên ----------------
    g = Guide('toan-6-b13')
    g.s('Tập hợp số nguyên', 'Tập hợp các số nguyên gồm các số nguyên âm, số 0 và các số nguyên dương, kí hiệu là ℤ. Các số nguyên dương 1; 2; 3; ... còn được viết là +1; +2; +3; ... Số 0 không là số nguyên dương cũng không là số nguyên âm.')
    g.s('Số đối và giá trị tuyệt đối', 'Hai số nguyên được gọi là số đối của nhau nếu chúng cùng biểu diễn một điểm trên trục số nhưng nằm về hai phía của điểm gốc 0 và cách đều điểm gốc 0. Khoảng cách từ điểm biểu diễn số nguyên a đến điểm gốc 0 trên trục số gọi là giá trị tuyệt đối của a, kí hiệu |a|. Giá trị tuyệt đối của một số nguyên luôn không âm.')
    g.f('Số đối và giá trị tuyệt đối', 'Số đối của a là −a; |a| = a nếu a ≥ 0; |a| = −a nếu a < 0', '|0| = 0; |a| = |−a|; |a| ≥ 0 với mọi số nguyên a.')
    g.f('So sánh trên trục số', 'Trên trục số nằm ngang, điểm biểu diễn số nhỏ hơn nằm bên trái điểm biểu diễn số lớn hơn', 'Mọi số nguyên âm đều nhỏ hơn 0; mọi số nguyên dương đều lớn hơn 0.')
    g.m('Nói 0 là số nguyên dương hoặc 0 là số nguyên âm; thực ra 0 không dương cũng không âm.')
    g.m('Tính |−7| = −7; giá trị tuyệt đối là khoảng cách nên luôn không âm, |−7| = 7.')
    g.ex('Tìm số đối của mỗi số sau: 5; −3; 0.', 'Số đối của 5 là −5; số đối của −3 là 3; số đối của 0 là 0.')
    g.ex('Tính |−8| và |12|.', '|−8| = 8 vì −8 cách 0 tám đơn vị; |12| = 12 vì 12 cách 0 mười hai đơn vị.')
    for n in [5, -3, 8, -11]:
        g.q(f'Số đối của số {s(n)} là số nào?', s(-n), [s(n), s(-n + 1), s(-n - 1)], f'Hai số đối nhau có tổng bằng 0; số đối của {s(n)} là {s(-n)}.', 'easy')
    for n in [-7, 4, -12, 9, 0, -1]:
        ans = abs(n)
        g.q(f'Giá trị tuyệt đối của số {s(n)} bằng bao nhiêu?', s(ans), [s(-ans if ans != 0 else -1), s(ans + 1), s(ans + 2)], f'|{s(n)}| là khoảng cách từ điểm {s(n)} đến 0, bằng {ans}.', 'easy')
    for a, b in [(-3, 2), (-5, -2), (4, -6), (-1, 0), (7, 3)]:
        ans = f'{s(a)} < {s(b)}' if a < b else f'{s(a)} > {s(b)}'
        wrong = f'{s(a)} > {s(b)}' if a < b else f'{s(a)} < {s(b)}'
        g.q(f'So sánh hai số nguyên {s(a)} và {s(b)}.', ans, [wrong, f'{s(a)} = {s(b)}', f'{s(b)} < {s(a)}' if a < b else f'{s(b)} > {s(a)}'], f'Trên trục số, số nằm bên trái nhỏ hơn số nằm bên phải nên {ans}.', 'easy')
    for n, label, wrongs in [
        (-7, 'Số nguyên âm', ['Số nguyên dương', 'Số 0', 'Không phải số nguyên']),
        (0, 'Không phải số nguyên dương cũng không phải số nguyên âm', ['Số nguyên dương', 'Số nguyên âm', 'Không phải số nguyên']),
        (4, 'Số nguyên dương', ['Số nguyên âm', 'Số 0', 'Không phải số nguyên']),
        (-1, 'Số nguyên âm', ['Số nguyên dương', 'Số 0', 'Số tự nhiên']),
    ]:
        g.q(f'Số {s(n)} thuộc loại nào sau đây?', label, wrongs, f'{s(n)} là {label.lower()}.', 'easy')
    g.q('Trên trục số nằm ngang, điểm biểu diễn số −3 nằm ở vị trí nào so với điểm biểu diễn số 0?', 'Bên trái điểm 0', ['Bên phải điểm 0', 'Trùng với điểm 0', 'Cách điểm 0 ba đơn vị về bên phải'], 'Số −3 nhỏ hơn 0 nên điểm biểu diễn nằm bên trái điểm 0 và cách 0 ba đơn vị.', 'easy')
    g.q('Có bao nhiêu số nguyên nằm giữa −5 và 5 trên trục số (không tính hai đầu mút)?', '9', ['8', '10', '11'], 'Các số nguyên lớn hơn −5 và nhỏ hơn 5 là −4; −3; −2; −1; 0; 1; 2; 3; 4, có 9 số.', 'medium')
    g.q('Tập hợp các số nguyên x thỏa mãn −2 < x < 3 là tập hợp nào?', '{−1; 0; 1; 2}', ['{−2; −1; 0; 1; 2}', '{-1; 0; 1}', '{-2; -1; 0; 1; 2; 3}'], 'Liệt kê các số nguyên lớn hơn −2 và nhỏ hơn 3: −1; 0; 1; 2.', 'medium')
    g.q('Tập hợp các số nguyên x thỏa mãn −4 ≤ x ≤ −1 là tập hợp nào?', '{−4; −3; −2; −1}', ['{−3; −2; −1}', '{-4; -3; -2}', '{-4; -3; -2; -1; 0}'], 'Lấy cả hai đầu mút −4 và −1, các số nguyên trong đoạn là −4; −3; −2; −1.', 'medium')
    g.q('Số đối của số 0 là số nào?', '0', ['1', '−1', 'Không có số đối'], 'Số đối của 0 là 0 vì 0 + 0 = 0.', 'easy')
    g.q('Khẳng định nào đúng về giá trị tuyệt đối của một số nguyên?', 'Luôn là một số không âm', ['Luôn là số nguyên âm', 'Có thể âm hoặc dương tùy số', 'Luôn bằng chính số đó'], 'Giá trị tuyệt đối là khoảng cách đến điểm 0 nên luôn lớn hơn hoặc bằng 0.', 'medium')
    for vals, ans in [(['−8', '3', '0', '−1'], '−8'), (['−4', '−9', '2', '5'], '−9'), (['−2', '−7', '−1', '0'], '−7'), (['6', '−3', '9', '−5'], '−5')]:
        g.q(f'Trong các số {"; ".join(vals)}, số nào nhỏ nhất?', ans, [v for v in vals if v != ans], f'Trong các số âm, số có giá trị tuyệt đối lớn nhất là số nhỏ nhất; số âm luôn nhỏ hơn 0 và số dương. Vậy số nhỏ nhất là {ans}.', 'medium')
    g.q('Số nguyên dương nhỏ nhất là số nào?', '1', ['0', '2', 'Không có'], 'Các số nguyên dương là 1; 2; 3; ... nên số nhỏ nhất là 1.', 'easy')
    register(g)

    # ---------------- Bài 14: Phép cộng và phép trừ số nguyên ----------------
    g = Guide('toan-6-b14')
    g.s('Cộng hai số nguyên cùng dấu', 'Muốn cộng hai số nguyên cùng dấu, ta cộng phần số tự nhiên của chúng rồi đặt dấu chung của chúng trước kết quả. Cộng hai số dương ta được số dương; cộng hai số âm ta được số âm.')
    g.s('Cộng, trừ hai số nguyên khác dấu', 'Muốn cộng hai số nguyên khác dấu (không đối nhau), ta tìm hiệu hai phần số tự nhiên của chúng (số lớn trừ số nhỏ) rồi đặt trước kết quả dấu của số có phần số tự nhiên lớn hơn. Muốn trừ số nguyên a cho số nguyên b, ta cộng a với số đối của b: a − b = a + (−b).')
    g.f('Cộng hai số nguyên cùng dấu', '(−a) + (−b) = −(a + b); a + b = +(a + b)', 'a, b là các số tự nhiên dương.')
    g.f('Trừ hai số nguyên', 'a − b = a + (−b)', 'Đổi dấu số trừ rồi thực hiện phép cộng.')
    g.m('Cộng hai số nguyên âm bằng cách lấy hiệu hai phần số tự nhiên; phải cộng rồi đặt dấu trừ, ví dụ (−4) + (−6) = −10.')
    g.m('Thực hiện a − (−b) = a + (−b) là sai; trừ số âm chính là cộng số dương: a − (−b) = a + b.')
    g.ex('Tính (−7) + (−5).', 'Hai số cùng âm nên cộng phần số tự nhiên: 7 + 5 = 12, đặt dấu trừ trước kết quả. Vậy (−7) + (−5) = −12.')
    g.ex('Tính 8 − (−4).', 'Trừ cho −4 là cộng với 4: 8 − (−4) = 8 + 4 = 12.')
    cases = [(-7, -5), (-12, -8), (-20, -15), (-9, -1), (-30, -25), (-14, -6), (-18, -2), (-11, -19)]
    for a, b in cases:
        ans = a + b
        g.q(f'Tính ({s(a)}) + ({s(b)}).', s(ans), nwrong(ans), f'Hai số cùng âm: cộng {abs(a)} + {abs(b)} = {abs(ans)} rồi đặt dấu trừ, được {s(ans)}.', 'easy')
    for a, b in [(-9, 5), (8, -12), (-15, 20), (14, -20), (-6, 6), (25, -17)]:
        ans = a + b
        if abs(a) == abs(b):
            exp = f'Hai số đối nhau nên tổng bằng 0.'
        else:
            exp = f'Hai số khác dấu: lấy {max(abs(a), abs(b))} − {min(abs(a), abs(b))} = {abs(ans)}, đặt dấu của số có giá trị tuyệt đối lớn hơn nên kết quả {s(ans)}.'
        g.q(f'Tính ({s(a)}) + ({s(b)}).', s(ans), nwrong(ans), exp, 'medium')
    for a, b in [(6, -9), (-4, 7), (10, -3), (-8, -5), (0, -6), (-12, 5)]:
        ans = a - b
        g.q(f'Tính {s(a)} − ({s(b)}).', s(ans), nwrong(ans), f'Đổi dấu số trừ rồi cộng: {s(a)} − ({s(b)}) = {s(a)} + ({s(-b)}) = {s(ans)}.', 'medium')
    for a, b, c in [(-5, 8, -3), (7, -9, 5), (-12, -3, 10), (15, -6, -8), (-4, 4, -7), (-10, -5, -2)]:
        ans = a + b + c
        g.q(f'Tính ({s(a)}) + ({s(b)}) + ({s(c)}).', s(ans), nwrong(ans), f'Thực hiện lần lượt từ trái sang phải: ({s(a)}) + ({s(b)}) = {s(a + b)}; cộng tiếp {s(c)} được {s(ans)}.', 'medium')
    for a, b, c in [(9, -4, -7), (-3, -8, 5), (6, 12, -20), (-15, 7, -2)]:
        ans = a - b + c
        g.q(f'Tính {s(a)} − ({s(b)}) + ({s(c)}).', s(ans), nwrong(ans), f'{s(a)} − ({s(b)}) = {s(a)} + ({s(-b)}) = {s(a - b)}; rồi {s(a - b)} + ({s(c)}) = {s(ans)}.', 'medium')
    g.q('Nhiệt độ ở Sa Pa lúc 6 giờ là −3°C. Đến 12 giờ nhiệt độ tăng thêm 8°C. Nhiệt độ lúc 12 giờ là bao nhiêu?', '5°C', ['−11°C', '11°C', '−5°C'], 'Nhiệt độ tăng thêm 8°C: (−3) + 8 = 5°C.', 'medium')
    g.q('Một tàu ngầm đang ở độ sâu 35 m dưới mực nước biển, biểu diễn là −35 m. Tàu nổi lên 12 m. Vị trí mới của tàu biểu diễn bằng số nguyên nào?', '−23 m', ['−47 m', '23 m', '47 m'], 'Nổi lên 12 m: (−35) + 12 = −23 (m).', 'medium')
    g.q('Tài khoản của bà Lan có 80 000 đồng. Bà chi 110 000 đồng. Số tiền còn lại được biểu diễn bằng số nguyên nào?', '−30 000 đồng', ['30 000 đồng', '−190 000 đồng', '190 000 đồng'], 'Số dư: 80 000 − 110 000 = −30 000 (đồng).', 'medium')
    g.q('Khẳng định nào đúng khi cộng hai số nguyên khác dấu?', 'Lấy hiệu hai giá trị tuyệt đối rồi đặt dấu của số có giá trị tuyệt đối lớn hơn', ['Luôn đặt dấu cộng trước kết quả', 'Cộng hai giá trị tuyệt đối rồi đặt dấu trừ', 'Kết quả luôn là số âm'], 'Quy tắc cộng hai số nguyên khác dấu: tìm hiệu hai phần số tự nhiên, đặt dấu của số có phần số tự nhiên lớn hơn.', 'medium')
    g.q('Phép trừ số nguyên a cho số nguyên b được thực hiện như thế nào?', 'a − b = a + (−b)', ['a − b = a + b', 'a − b = (−a) + b', 'a − b = b − a'], 'Muốn trừ a cho b, ta cộng a với số đối của b: a − b = a + (−b).', 'easy')
    g.q('Tính giá trị biểu thức −(−6) + (−2).', '4', ['−8', '8', '−4'], 'Số đối của −6 là 6, nên 6 + (−2) = 4.', 'medium')
    register(g)

    # ---------------- Bài 15: Quy tắc dấu ngoặc ----------------
    g = Guide('toan-6-b15')
    g.s('Quy tắc dấu ngoặc', 'Khi bỏ dấu ngoặc có dấu "+" đằng trước, ta giữ nguyên dấu của các số hạng trong ngoặc. Khi bỏ dấu ngoặc có dấu "−" đằng trước, ta phải đổi dấu tất cả các số hạng trong ngoặc: dấu "+" đổi thành dấu "−" và dấu "−" đổi thành dấu "+".')
    g.s('Áp dụng tính nhanh', 'Quy tắc dấu ngoặc giúp nhóm các số hạng một cách hợp lí để tính nhanh, chẳng hạn nhóm các số đối nhau hoặc các số có tổng tròn chục, tròn trăm.')
    g.f('Bỏ ngoặc', 'a + (b − c) = a + b − c; a − (b − c) = a − b + c', 'Dấu "+" trước ngoặc giữ nguyên; dấu "−" trước ngoặc đổi dấu mọi số hạng.')
    g.f('Nhóm số hạng', 'a − b − c = a − (b + c)', 'Dùng để tính nhanh khi b, c có tổng đẹp.')
    g.m('Bỏ ngoặc đằng trước có dấu trừ mà chỉ đổi dấu số hạng đầu tiên; phải đổi dấu tất cả các số hạng.')
    g.m('Tính 15 − (8 − 3) = 15 − 8 − 3 = 4; kết quả đúng là 15 − 8 + 3 = 10.')
    g.ex('Tính 25 − (12 − 9).', 'Bỏ ngoặc có dấu trừ đằng trước, đổi dấu cả 12 và −9: 25 − 12 + 9 = 22. Thử lại: 25 − 3 = 22.')
    g.ex('Tính nhanh (−17) + 24 + (−3).', 'Nhóm (−17) và (−3): (−17) + (−3) = −20; rồi −20 + 24 = 4.')
    cases = [
        ('12 + (5 − 9)', 8, '12 + 5 − 9 = 8.'),
        ('20 − (7 + 8)', 5, '20 − 7 − 8 = 5.'),
        ('15 − (6 − 10)', 19, '15 − 6 + 10 = 19.'),
        ('−(4 − 9)', 5, '−4 + 9 = 5.'),
        ('7 − (3 − 12 + 5)', 11, 'Bỏ ngoặc: 7 − 3 + 12 − 5 = 11.'),
        ('−5 + (8 − 12)', -9, '−5 + 8 − 12 = −9.'),
        ('18 − [5 − (3 − 7)]', 9, 'Trong ngoặc vuông: 5 − (3 − 7) = 5 − 3 + 7 = 9; vậy 18 − 9 = 9.'),
        ('10 − [12 − (4 + 3)]', 5, '4 + 3 = 7; 12 − 7 = 5; 10 − 5 = 5.'),
        ('−(−8 + 3 − 1)', 6, '−(−8 + 3 − 1) = 8 − 3 + 1 = 6.'),
        ('(9 − 15) − (4 − 11)', 1, '9 − 15 = −6; 4 − 11 = −7; (−6) − (−7) = 1.'),
        ('−12 + (7 − 15) − (−4)', -16, '−12 + 7 − 15 + 4 = −16.'),
        ('35 − (20 + 15) + (18 − 6)', 12, '35 − 20 − 15 + 12 = 12.'),
        ('− ( − 7 + 2 ) + (5 − 9)', 1, '−(−7 + 2) = 7 − 2 = 5; 5 − 9 = −4; 5 + (−4) = 1.'),
        ('(14 − 27) − ( − 9 + 3 )', -7, '14 − 27 = −13; −9 + 3 = −6; (−13) − (−6) = −7.'),
        ('−9 − (4 − 12) + 3', 2, '−9 − 4 + 12 + 3 = 2.'),
        ('26 − [15 − ( 8 − 3 )]', 0, '8 − 3 = 5; 15 − 5 = 10; 26 − 10 = 16? Hãy tính lại: 26 − 10 = 16.', 16),
        ('40 − (25 − 10) − (15 − 8)', 18, '40 − 25 + 10 − 15 + 8 = 18.'),
        ('−20 + ( − 6 + 14 ) − ( 4 − 9 )', -7, '−20 − 6 + 14 − 4 + 9 = −7.'),
        ('100 − ( 45 − 55 ) + ( 20 − 10 )', 120, '100 − 45 + 55 + 20 − 10 = 120.'),
        ('(3 − 8) + ( 12 − 17 )', -10, '−5 + (−5) = −10.'),
    ]
    # Replace the bogus 16th entry with a consistent answer
    cases[15] = ('26 − [15 − ( 8 − 3 )]', 16, '8 − 3 = 5; 15 − 5 = 10; 26 − 10 = 16.')
    for expr, ans, exp in cases:
        g.q(f'Tính giá trị biểu thức {expr}.', s(ans), nwrong(ans), exp, 'medium')
    g.q('Khi bỏ dấu ngoặc có dấu "+" đằng trước thì ta làm gì?', 'Giữ nguyên dấu của các số hạng trong ngoặc', ['Đổi dấu tất cả các số hạng', 'Chỉ đổi dấu số hạng đầu tiên', 'Bỏ tất cả các dấu của số hạng'], 'Quy tắc: bỏ ngoặc có dấu cộng đằng trước, giữ nguyên dấu các số hạng.', 'easy')
    g.q('Khi bỏ dấu ngoặc có dấu "−" đằng trước thì ta làm gì?', 'Đổi dấu tất cả các số hạng trong ngoặc', ['Giữ nguyên dấu tất cả các số hạng', 'Chỉ đổi dấu số hạng cuối cùng', 'Chỉ đổi dấu số hạng đầu tiên'], 'Quy tắc: bỏ ngoặc có dấu trừ đằng trước, đổi dấu mọi số hạng trong ngoặc.', 'easy')
    g.q('Biểu thức a − (b − c) sau khi bỏ ngoặc bằng biểu thức nào?', 'a − b + c', ['a − b − c', 'a + b − c', 'a + b + c'], 'a − (b − c) = a − b + c vì phải đổi dấu cả b và −c.', 'medium')
    g.q('Giá trị của biểu thức 15 − (8 − 3) bằng bao nhiêu?', '10', ['4', '14', '20'], '15 − (8 − 3) = 15 − 8 + 3 = 10.', 'easy')
    g.q('Bạn Nam tính 20 − (12 + 5) = 20 − 12 + 5 = 13. Kết quả đúng của biểu thức là bao nhiêu?', '3', ['13', '7', '2'], 'Phải đổi dấu cả hai số hạng: 20 − 12 − 5 = 3.', 'medium')
    g.q('Tính nhanh (−25) + 36 + (−5) + 4.', '10', ['0', '20', '−10'], 'Nhóm (−25) + (−5) = −30 và 36 + 4 = 40; −30 + 40 = 10.', 'medium')
    g.q('Tính nhanh 45 − (12 + 13) + (20 − 15).', '25', ['15', '35', '−25'], '45 − 12 − 13 + 20 − 15 = 25.', 'medium')
    register(g)

    # ---------------- Bài 16: Phép nhân số nguyên ----------------
    g = Guide('toan-6-b16')
    g.s('Nhân hai số nguyên', 'Nhân hai số nguyên khác dấu: ta nhân phần số tự nhiên của chúng rồi đặt dấu "−" trước kết quả. Nhân hai số nguyên cùng dấu: ta nhân phần số tự nhiên của chúng, kết quả mang dấu "+" (hai số cùng dương hoặc cùng âm).')
    g.s('Tính chất của phép nhân', 'Phép nhân các số nguyên có tính chất giao hoán, kết hợp, nhân với 1, nhân với 0 và tính chất phân phối đối với phép cộng: a(b + c) = ab + ac. Từ đó ta có thể tính nhanh và thu gọn biểu thức.')
    g.f('Nhân hai số nguyên', 'a · (−b) = −(ab); (−a) · (−b) = ab', 'a, b là các số tự nhiên; dấu của tích phụ thuộc số thừa số âm.')
    g.f('Nhân với 0, với 1, phân phối', 'a · 0 = 0; a · 1 = a; a(b + c) = ab + ac', 'Chú ý (−1) · a = −a.')
    g.m('Nhân hai số nguyên âm ra số âm; quy tắc đúng là âm nhân âm ra dương.')
    g.m('Cho rằng (−a) · 0 = −a; mọi số nhân với 0 đều bằng 0.')
    g.ex('Tính (−7) · (−6).', 'Hai số nguyên cùng âm nên kết quả dương: 7 · 6 = 42. Vậy (−7) · (−6) = 42.')
    g.ex('Tính (−25) · 8 · (−4).', 'Nhóm (−25) · (−4) = 100 rồi nhân với 8: 100 · 8 = 800.')
    prod_cases = [(5, -6), (-8, 7), (-9, -7), (12, -4), (-15, 3), (10, 9), (-14, -5), (-1, 25), (18, 0), (-13, 6), (7, 11), (-16, -4)]
    for a, b in prod_cases:
        ans = a * b
        negs = int(a < 0) + int(b < 0)
        if ans == 0:
            exp = 'Mọi số nhân với 0 đều bằng 0.'
        elif negs % 2 == 0:
            exp = f'Hai thừa số cùng dấu hoặc có số thừa số âm chẵn nên tích dương: |{s(a)}| · |{s(b)}| = {abs(ans)}.'
        else:
            exp = f'Có một thừa số âm nên tích âm: |{s(a)}| · |{s(b)}| = {abs(ans)}, thêm dấu trừ được {s(ans)}.'
        g.q(f'Tính ({s(a)}) · ({s(b)}).', s(ans), nwrong(ans), exp, 'easy')
    for a, b, c in [(-4, 5, -2), (2, -3, -4), (-2, -3, -4), (-5, 6, 2), (-1, 8, -4), (3, -7, 2), (-6, 0, 9)]:
        ans = a * b * c
        g.q(f'Tính ({s(a)}) · ({s(b)}) · ({s(c)}).', s(ans), nwrong(ans), f'Nhân lần lượt: ({s(a)}) · ({s(b)}) = {s(a * b)}; rồi {s(a * b)} · ({s(c)}) = {s(ans)}.', 'medium')
    pow_cases = [(-2, 2), (-2, 3), (-2, 4), (-3, 2), (-3, 3), (-5, 2), (-1, 100), (-1, 101), (-4, 2)]
    for a, n in pow_cases:
        ans = a ** n
        g.q(f'Tính ({s(a)})^{n}.', s(ans), nwrong(ans), f'({s(a)})^{n} là tích của {n} thừa số {s(a)}, bằng {s(ans)}.', 'medium')
    g.q('Tính nhanh (−4) · 15 + (−4) · 5.', '−80', ['−60', '80', '−100'], 'Dùng tính chất phân phối: (−4) · (15 + 5) = (−4) · 20 = −80.', 'medium')
    g.q('Tính nhanh 125 · (−8) · (−1).', '1000', ['−1000', '−125', '999'], 'Nhóm (−8) · (−1) = 8 rồi 125 · 8 = 1000.', 'medium')
    g.q('Khẳng định nào đúng về tích của hai số nguyên khác dấu?', 'Mang dấu âm', ['Mang dấu dương', 'Luôn bằng 0', 'Phụ thuộc số nào lớn hơn'], 'Tích hai số nguyên khác dấu mang dấu âm.', 'easy')
    g.q('Tích của hai số nguyên âm là số như thế nào?', 'Số nguyên dương', ['Số nguyên âm', 'Số 0', 'Vừa âm vừa dương'], 'Hai số nguyên âm nhân với nhau cho kết quả dương.', 'easy')
    g.q('Giá trị của (−1) · a luôn bằng gì?', 'Số đối của a', ['a', '0', 'Số đối của −a'], 'Nhân số nguyên a với −1 ta được số đối của a.', 'medium')
    g.q('Một chiếc tàu ngầm lặn xuống 5 m mỗi phút, biểu diễn bằng −5 m/phút. Sau 6 phút, vị trí của tàu thay đổi bao nhiêu mét so với ban đầu?', '−30 m', ['30 m', '−11 m', '−1 m'], 'Độ thay đổi: 6 · (−5) = −30 m, tức tàu lặn sâu 30 m.', 'medium')
    g.q('Mỗi ngày cửa hàng lỗ 120 000 đồng. Sau 4 ngày, lợi nhuận thay đổi bao nhiêu?', '−480 000 đồng', ['480 000 đồng', '−30 000 đồng', '−124 000 đồng'], 'Lợi nhuận thay đổi: 4 · (−120 000) = −480 000 đồng.', 'medium')
    g.q('Tính giá trị biểu thức 7 · (−3 + 8).', '35', ['−35', '−11', '21'], 'Trong ngoặc −3 + 8 = 5; 7 · 5 = 35. Có thể dùng phân phối: 7 · (−3) + 7 · 8 = −21 + 56 = 35.', 'medium')
    register(g)

    # ---------------- Bài 17: Phép chia hết. Ước và bội của một số nguyên ----------------
    g = Guide('toan-6-b17')
    g.s('Phép chia hết cho số nguyên', 'Cho hai số nguyên a, b với b ≠ 0. Nếu có số nguyên q sao cho a = b · q thì ta nói a chia hết cho b, kí hiệu a ⋮ b. Khi đó a là bội của b, b là ước của a. Số nguyên a khác 0 có hai ước là a và −a nếu tính cả dấu.')
    g.s('Quy tắc dấu của phép chia', 'Nếu a và b cùng dấu thì thương a : b mang dấu "+"; nếu a và b khác dấu thì thương a : b mang dấu "−". Phép chia hết cho 0 không có nghĩa; số 0 chia hết cho mọi số nguyên khác 0.')
    g.f('Điều kiện chia hết', 'a ⋮ b ⇔ ∃q ∈ ℤ: a = b · q', 'b ≠ 0; ước của a gồm cả ước dương và ước âm.')
    g.f('Quy tắc dấu chia', 'a : b = (|a| : |b|) nếu a, b cùng dấu; a : b = −(|a| : |b|) nếu a, b khác dấu', 'b ≠ 0.')
    g.m('Cho rằng ước của 6 chỉ gồm 1; 2; 3; 6; còn có các ước âm −1; −2; −3; −6.')
    g.m('Thực hiện (−36) : (−4) = −9; hai số cùng dấu nên thương dương: (−36) : (−4) = 9.')
    g.ex('Tìm các ước của −6 trong tập hợp số nguyên.', 'Các ước của −6 là ±1; ±2; ±3; ±6, tức là 1; −1; 2; −2; 3; −3; 6; −6 vì 6 chia hết cho mỗi số đó.')
    g.ex('Tính (−48) : 6.', 'Hai số khác dấu nên thương âm: 48 : 6 = 8, thêm dấu trừ được −8.')
    div_cases = [(36, -4), (-42, 6), (-56, -7), (0, -9), (45, -5), (-63, 9), (-72, -8), (-30, 5), (84, -7), (-54, -6), (27, -3), (-90, -10)]
    for a, b in div_cases:
        ans = a // b
        if a == 0:
            exp = '0 chia hết cho mọi số nguyên khác 0, thương bằng 0.'
        elif (a < 0) == (b < 0):
            exp = f'Hai số cùng dấu nên thương dương: {abs(a)} : {abs(b)} = {ans}.'
        else:
            exp = f'Hai số khác dấu nên thương âm: {abs(a)} : {abs(b)} = {abs(ans)}, thêm dấu trừ được {s(ans)}.'
        g.q(f'Tính ({s(a)}) : ({s(b)}).', s(ans), nwrong(ans), exp, 'medium')
    for n, divisors, count in [(6, [1, -1, 2, -2, 3, -3, 6, -6], 8), (8, [1, -1, 2, -2, 4, -4, 8, -8], 8), (9, [1, -1, 3, -3, 9, -9], 6), (12, [1, -1, 2, -2, 3, -3, 4, -4, 6, -6, 12, -12], 12)]:
        g.q(f'Số {n} có bao nhiêu ước trong tập hợp số nguyên?', str(count), [str(count - 2 if count > 6 else count + 2), str(count + 1), str(count // 2)], f'Các ước nguyên của {n} gồm cả dương và âm: {"; ".join(s(d) for d in divisors)}, có {count} ước.', 'hard')
    div_pick = [
        (-12, '-6', ['5', '7', '8']),
        (15, '-5', ['4', '6', '7']),
        (-18, '6', ['5', '7', '8']),
        (20, '-4', ['3', '6', '7']),
        (-24, '-8', ['5', '7', '9']),
    ]
    for n, ans, bad in div_pick:
        g.q(f'Trong các số sau, số nào là ước của {s(n)}?', ans, bad, f'{s(n)} chia hết cho {ans} vì {s(n)} = ({ans}) · {s(n // int(ans))}.', 'medium')
    for n, ans, bad in [(12, '12', ['10', '14', '18']), (-15, '-15', ['10', '12', '20']), (20, '20', ['15', '25', '30']), (-8, '-8', ['6', '10', '12'])]:
        g.q(f'Trong các số sau, số nào là bội của {s(n)}?', ans, bad, f'{ans} = {s(n)} · {n // int(ans) if int(ans) % n == 0 else int(ans) // n} nên {ans} là bội của {s(n)}.', 'medium')
    for a, x, exp in [(3, -5, '3 · (−5) = −15'), (-4, -7, '(−4) · (−7) = 28'), (-6, 7, '(−6) · 7 = −42'), (-5, 0, '(−5) · 0 = 0')]:
        ans = a * x
        eq = exp.split(' = ')[-1]
        wrongs_x = [s(-x), s(x + 1), s(x - 1)] if x != 0 else ['1', '2', '−1']
        g.q(f'Tìm số nguyên x, biết {s(a)} · x = {s(ans)}.', s(x), wrongs_x, f'{exp}, nên x = {s(x)}.', 'medium')
    g.q('Số 0 chia hết cho những số nguyên nào?', 'Mọi số nguyên khác 0', ['Chỉ số 0', 'Chỉ các số nguyên dương', 'Không chia hết cho số nào'], 'Với mọi b ≠ 0 ta có 0 = b · 0 nên 0 chia hết cho mọi số nguyên khác 0.', 'medium')
    g.q('Số nào là bội của mọi số nguyên khác 0?', '0', ['1', '−1', '2'], '0 = b · 0 với mọi số nguyên b khác 0 nên 0 là bội của mọi số nguyên khác 0.', 'medium')
    g.q('Khẳng định nào đúng về ước của số nguyên a khác 0?', 'Nếu b là ước của a thì −b cũng là ước của a', ['a chỉ có một ước duy nhất', 'Ước của a chỉ là số dương', 'Mọi số nguyên đều là ước của a'], 'Nếu a = b · q thì a = (−b) · (−q), nên −b cũng là ước của a.', 'medium')
    g.q('Phép chia số nguyên a cho số nguyên b thực hiện được khi nào?', 'b ≠ 0', ['b = 0', 'a = 0', 'a và b đều bằng 0'], 'Không có phép chia cho 0 nên b phải khác 0.', 'easy')
    g.q('Nếu a ⋮ b và b ⋮ c (b, c ≠ 0) thì điều gì đúng?', 'a ⋮ c', ['c ⋮ a', 'a ⋮̸ c', 'a và c không chia hết cho nhau'], 'a = b · m; b = c · n nên a = c · (m · n), do đó a chia hết cho c.', 'hard')
    g.q('Các ước nguyên của −9 là tập hợp nào?', '{±1; ±3; ±9}', ['{1; 3; 9}', '{±1; ±2; ±3}', '{±3; ±9}'], '9 có các ước dương 1; 3; 9, thêm các ước âm tương ứng: ±1; ±3; ±9.', 'medium')
    g.q('Tính (−1) · (−2) · (−3) · (−4).', '24', ['−24', '10', '−10'], 'Có bốn thừa số âm nên tích dương: 1 · 2 · 3 · 4 = 24.', 'medium')
    g.q('Tìm x biết (−7) · x = 0.', '0', ['−7', '7', '1'], 'Tích bằng 0 nên một thừa số bằng 0; vì −7 ≠ 0 nên x = 0.', 'easy')
    g.q('Liệt kê các ước của 5 trong tập hợp số nguyên.', '{±1; ±5}', ['{1; 5}', '{−1; −5}', '{±1; ±2; ±5}'], '5 là số nguyên tố nên các ước nguyên của 5 là 1; −1; 5; −5.', 'easy')
    register(g)
