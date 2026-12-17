from decimal import Decimal, ROUND_HALF_UP
from common import Guide, register

def D(x):
    return Decimal(str(x))

def ds(x):
    d = D(x)
    s = format(d, 'f')
    if '.' in s:
        s = s.rstrip('0').rstrip('.')
    if s in ('', '-0'):
        s = '0'
    return s.replace('-', '−').replace('.', ',')

def dwrong(ans):
    ans = D(ans)
    return [ds(ans + 1), ds(ans - 1), ds(ans + D('0.1'))]

def nwrong(ans):
    return [str(ans + 1), str(ans - 1), str(ans + 2)]

def register_all():
    # ---------------- Bài 28: Số thập phân ----------------
    g = Guide('toan-6-b28')
    g.s('Số thập phân', 'Số thập phân gồm hai phần: phần số nguyên và phần thập phân, được viết với dấu phẩy ngăn cách. Các chữ số sau dấu phẩy lần lượt chỉ hàng phần mười, phần trăm, phần nghìn, ... Số thập phân âm là số thập phân nhỏ hơn 0, được viết với dấu "−" đằng trước.')
    g.s('So sánh và giá trị tuyệt đối', 'Khi so sánh hai số thập phân, ta so sánh phần số nguyên trước; nếu bằng nhau thì so sánh lần lượt các chữ số ở phần thập phân theo từng hàng. Giá trị tuyệt đối của một số thập phân là khoảng cách từ điểm biểu diễn số đó đến điểm 0 trên trục số, luôn không âm.')
    g.f('Các hàng của số thập phân', 'Số 12,345 có 1 chục, 2 đơn vị, 3 phần mười, 4 phần trăm, 5 phần nghìn', 'Mỗi hàng bên phải dấu phẩy có giá trị bằng 1/10 hàng liền trước nó.')
    g.f('Số đối và giá trị tuyệt đối', 'Số đối của a là −a; |a| = a nếu a ≥ 0; |a| = −a nếu a < 0', '|a| ≥ 0 với mọi số thập phân a.')
    g.m('Đọc 3,45 là "ba phẩy bốn mươi lăm" thay vì đọc từng hàng; cách đọc đúng là "ba phẩy bốn năm" hoặc "ba phẩy bốn mươi lăm" tùy quy ước, nhưng khi xác định hàng phải xét vị trí từng chữ số.')
    g.m('So sánh 3,5 và 3,45 bằng cách thấy 45 > 5 rồi kết luận 3,45 > 3,5; phải so sánh theo hàng: 3,50 > 3,45.')
    g.ex('Xác định hàng của chữ số 7 trong số 12,375.', 'Số 12,375 có chữ số 3 ở hàng phần mười, 7 ở hàng phần trăm, 5 ở hàng phần nghìn. Vậy chữ số 7 thuộc hàng phần trăm.')
    g.ex('So sánh 4,08 và 4,1.', 'Viết 4,1 = 4,10. So sánh phần mười: 0 < 1 nên 4,08 < 4,1.')
    g.q('Số thập phân gồm những phần nào?', 'Phần số nguyên và phần thập phân', ['Hai phần nguyên', 'Hai phần thập phân', 'Tử số và mẫu số'], 'Số thập phân gồm phần số nguyên và phần thập phân, ngăn cách bởi dấu phẩy.', 'easy')
    g.q('Trong số 25,348, chữ số 3 thuộc hàng nào?', 'Hàng phần mười', ['Hàng phần trăm', 'Hàng phần nghìn', 'Hàng chục'], 'Sau dấu phẩy, chữ số đầu tiên là hàng phần mười; chữ số 3 đứng ngay sau dấu phẩy.', 'easy')
    g.q('Trong số 7,062, chữ số 6 thuộc hàng nào?', 'Hàng phần trăm', ['Hàng phần mười', 'Hàng phần nghìn', 'Hàng đơn vị'], 'Sau dấu phẩy: 0 ở hàng phần mười, 6 ở hàng phần trăm, 2 ở hàng phần nghìn.', 'easy')
    g.q('Chữ số 5 trong số 18,579 có giá trị là bao nhiêu?', '5/10', ['5/100', '5/1000', '5'], 'Chữ số 5 đứng ở hàng phần mười nên có giá trị 5/10 = 0,5.', 'medium')
    g.q('Chữ số 8 trong số 3,482 có giá trị là bao nhiêu?', '8/100', ['8/10', '8/1000', '8'], 'Chữ số 8 ở hàng phần trăm nên có giá trị 8/100 = 0,08.', 'medium')
    g.q('Số "bốn phẩy không bảy" được viết là số nào?', '4,07', ['4,7', '4,007', '47'], 'Bốn phẩy không bảy nghĩa là 4 đơn vị, 0 phần mười, 7 phần trăm: 4,07.', 'easy')
    g.q('Số 0,125 đọc là gì?', 'Không phẩy một trăm hai mươi lăm', ['Không phẩy một hai lăm', 'Một trăm hai mươi lăm', 'Mười hai phẩy năm'], 'Phần thập phân 125 gồm 1 phần mười, 2 phần trăm, 5 phần nghìn, đọc là "không phẩy một trăm hai mươi lăm".', 'medium')
    for a, b in [('3,5', '3,45'), ('4,08', '4,1'), ('7,2', '7,19'), ('12,6', '12,60'), ('0,9', '0,89')]:
        fa, fb = D(a.replace(',', '.')), D(b.replace(',', '.'))
        ans = f'{a} < {b}' if fa < fb else (f'{a} > {b}' if fa > fb else f'{a} = {b}')
        opts = [f'{a} < {b}', f'{a} > {b}', f'{a} = {b}', 'Không so sánh được']
        g.q(f'So sánh hai số thập phân {a} và {b}.', ans, [o for o in opts if o != ans], f'So sánh theo từng hàng, ta được {ans}.', 'medium')
    for n in ['2,5', '−3,2', '0,75', '−0,4']:
        val = D(n.replace(',', '.').replace('−', '-'))
        ans = -val
        g.q(f'Số đối của số thập phân {n} là số nào?', ds(ans), [ds(val), ds(ans + D('0.1')), ds(ans - D('0.1'))], f'Hai số đối nhau có tổng bằng 0; số đối của {n} là {ds(ans)}.', 'easy')
    for n in ['−3,2', '2,5', '0,75', '−0,4', '0']:
        val = abs(D(n.replace(',', '.').replace('−', '-')))
        g.q(f'Giá trị tuyệt đối của số thập phân {n} bằng bao nhiêu?', ds(val), [ds(-val if val != 0 else D('-1')), ds(val + D('0.1')), ds(val + 1)], f'|{n}| là khoảng cách từ {n} đến 0, bằng {ds(val)}.', 'easy')
    fracs = [('0,25', '1/4'), ('0,5', '1/2'), ('0,75', '3/4'), ('0,2', '1/5'), ('0,125', '1/8')]
    for dec, ans in fracs:
        g.q(f'Viết số thập phân {dec} thành phân số tối giản.', ans, ['1/3', '2/5', '3/5'], f'{dec} = {ans} sau khi viết thành phân số và rút gọn.', 'medium')
    g.q('Số thập phân nào biểu diễn phân số 3/4?', '0,75', ['0,34', '0,43', '0,75%'], '3/4 = 75/100 = 0,75.', 'easy')
    g.q('Số thập phân nào biểu diễn phân số 1/5?', '0,2', ['0,5', '0,15', '1,5'], '1/5 = 2/10 = 0,2.', 'easy')
    g.q('Trên trục số, điểm biểu diễn số −1,5 nằm ở vị trí nào so với điểm 0?', 'Bên trái điểm 0', ['Bên phải điểm 0', 'Trùng với điểm 0', 'Cách điểm 0 một đơn vị về bên phải'], 'Số −1,5 < 0 nên điểm biểu diễn nằm bên trái điểm 0.', 'easy')
    g.q('Số thập phân nào lớn nhất trong các số 2,7; 2,65; 2,8; 2,09?', '2,8', ['2,7', '2,65', '2,09'], 'So sánh phần nguyên đều bằng 2, rồi so sánh phần mười: 8 > 7 > 6 > 0, nên 2,8 lớn nhất.', 'medium')
    g.q('Số thập phân nào nhỏ nhất trong các số −1,2; −1,02; −1,25; −1,1?', '−1,25', ['−1,2', '−1,02', '−1,1'], 'Trong các số âm, số có giá trị tuyệt đối lớn nhất là số nhỏ nhất; |−1,25| = 1,25 lớn nhất nên −1,25 nhỏ nhất.', 'medium')
    g.q('Khẳng định nào đúng?', 'Mọi số thập phân âm đều nhỏ hơn 0', ['Mọi số thập phân âm đều lớn hơn 0', 'Số 0 là số thập phân âm', 'Số thập phân âm luôn lớn hơn số nguyên dương'], 'Số thập phân âm nhỏ hơn 0; số 0 không âm không dương.', 'easy')
    register(g)

    # ---------------- Bài 29: Tính toán với số thập phân ----------------
    g = Guide('toan-6-b29')
    g.s('Cộng, trừ số thập phân', 'Muốn cộng hoặc trừ hai số thập phân, ta đặt tính sao cho các dấu phẩy thẳng cột (các hàng thẳng nhau), thực hiện như cộng, trừ số tự nhiên rồi đặt dấu phẩy ở kết quả thẳng cột với các dấu phẩy đã cho. Có thể đổi số thập phân thành phân số thập phân rồi tính.')
    g.s('Nhân, chia số thập phân', 'Muốn nhân hai số thập phân, ta nhân như nhân các số tự nhiên (bỏ dấu phẩy), rồi đếm xem phần thập phân của cả hai thừa số có bao nhiêu chữ số để đặt dấu phẩy ở tích. Muốn chia số thập phân cho số thập phân, ta chuyển dấu phẩy ở số chia sang phải để được số tự nhiên, đồng thời chuyển dấu phẩy ở số bị chia sang phải cùng số chữ số rồi chia.')
    g.f('Cộng, trừ số thập phân', 'Đặt tính thẳng hàng, thẳng dấu phẩy rồi cộng, trừ như số tự nhiên', 'Kết quả có dấu phẩy thẳng cột với dấu phẩy của các số hạng.')
    g.f('Nhân, chia số thập phân', 'a · b: đếm tổng số chữ số thập phân của a và b để đặt dấu phẩy; a : b: chuyển dấu phẩy để số chia thành số tự nhiên', 'Chú ý số chữ số cần chuyển ở số bị chia và số chia.')
    g.m('Đặt tính cộng 12,5 và 3,75 mà không thẳng hàng phần thập phân dẫn đến kết quả sai; phải đặt 12,50 + 3,75.')
    g.m('Nhân 1,2 · 0,3 ra 3,6; đếm có hai chữ số thập phân nên kết quả đúng là 0,36.')
    g.ex('Tính 12,5 + 3,75.', 'Đặt 12,50 + 3,75 = 16,25. Vậy 12,5 + 3,75 = 16,25.')
    g.ex('Tính 1,2 · 0,3.', 'Nhân 12 · 3 = 36; cả hai thừa số có hai chữ số ở phần thập phân nên tích có hai chữ số thập phân: 0,36.')
    add_cases = [('12,5', '3,7'), ('7,8', '2,35'), ('15,25', '4,6'), ('9,06', '3,4'), ('20,5', '0,75'), ('6,8', '12,45'), ('18,75', '2,5')]
    for a, b in add_cases:
        ans = D(a.replace(',', '.')) + D(b.replace(',', '.'))
        g.q(f'Tính {a} + {b}.', ds(ans), dwrong(ans), f'Đặt tính thẳng dấu phẩy: {a} + {b} = {ds(ans)}.', 'easy')
    sub_cases = [('9,6', '3,2'), ('15,75', '4,8'), ('20,1', '7,45'), ('8,05', '2,7'), ('12', '0,75'), ('30,4', '15,65'), ('7,1', '0,25')]
    for a, b in sub_cases:
        ans = D(a.replace(',', '.')) - D(b.replace(',', '.'))
        g.q(f'Tính {a} − {b}.', ds(ans), dwrong(ans), f'Đặt tính thẳng dấu phẩy: {a} − {b} = {ds(ans)}.', 'easy')
    mul_cases = [('1,2', '0,3'), ('2,5', '4'), ('3,6', '1,5'), ('0,8', '2,5'), ('12,5', '0,4'), ('1,25', '8'), ('0,15', '6'), ('2,4', '3,5')]
    for a, b in mul_cases:
        ans = D(a.replace(',', '.')) * D(b.replace(',', '.'))
        g.q(f'Tính {a} · {b}.', ds(ans), dwrong(ans), f'Nhân như số tự nhiên rồi đặt dấu phẩy theo tổng số chữ số thập phân: {a} · {b} = {ds(ans)}.', 'medium')
    div_cases = [('9,6', '1,2'), ('7,5', '2,5'), ('12,8', '0,4'), ('4,5', '0,5'), ('18,6', '3'), ('2,4', '0,6'), ('6,25', '2,5')]
    for a, b in div_cases:
        ans = D(a.replace(',', '.')) / D(b.replace(',', '.'))
        g.q(f'Tính {a} : {b}.', ds(ans), dwrong(ans), f'Chuyển dấu phẩy để số chia thành số tự nhiên rồi chia: {a} : {b} = {ds(ans)}.', 'medium')
    g.q('Tính 2,5 + 3,75 + 1,25.', '7,5', ['6,5', '7,05', '8,5'], 'Nhóm 3,75 + 1,25 = 5; rồi 2,5 + 5 = 7,5.', 'medium')
    g.q('Tính 10 − 2,5 − 3,75.', '3,75', ['4,75', '3,25', '5,75'], '10 − 2,5 = 7,5; 7,5 − 3,75 = 3,75.', 'medium')
    g.q('Một chai nước có 1,5 lít. Ba chai như thế có bao nhiêu lít nước?', '4,5 lít', ['3,5 lít', '4,05 lít', '5,5 lít'], '1,5 · 3 = 4,5 (lít).', 'easy')
    g.q('Một đoạn dây dài 7,5 m được cắt thành 3 đoạn bằng nhau. Mỗi đoạn dài bao nhiêu mét?', '2,5 m', ['2,25 m', '3,5 m', '1,5 m'], '7,5 : 3 = 2,5 (m).', 'medium')
    g.q('Một túi gạo nặng 2,4 kg. Hỏi 5 túi gạo như thế nặng bao nhiêu ki-lô-gam?', '12 kg', ['10,4 kg', '1,2 kg', '12,5 kg'], '2,4 · 5 = 12 (kg).', 'medium')
    g.q('Một người mua 2,5 kg táo với giá 45 000 đồng một ki-lô-gam. Người đó phải trả bao nhiêu tiền?', '112 500 đồng', ['90 000 đồng', '110 000 đồng', '125 000 đồng'], 'Số tiền = 2,5 · 45 000 = 112 500 (đồng).', 'hard')
    g.q('Một ô tô đi được 120,5 km trong 2,5 giờ. Trung bình mỗi giờ ô tô đi được bao nhiêu ki-lô-mét?', '48,2 km', ['40,2 km', '60,25 km', '50 km'], 'Vận tốc trung bình = 120,5 : 2,5 = 48,2 (km/giờ).', 'hard')
    g.q('Khi nhân hai số thập phân, dấu phẩy ở tích được đặt như thế nào?', 'Đếm tổng số chữ số ở phần thập phân của hai thừa số rồi đặt dấu phẩy tương ứng', ['Luôn đặt dấu phẩy ở cuối tích', 'Đặt dấu phẩy theo số chữ số của thừa số thứ nhất', 'Không cần đặt dấu phẩy'], 'Quy tắc: tích có số chữ số thập phân bằng tổng số chữ số thập phân của hai thừa số.', 'medium')
    g.q('Khi chia số thập phân cho số thập phân, bước đầu tiên thường làm là gì?', 'Chuyển dấu phẩy ở số chia sang phải để được số tự nhiên, đồng thời chuyển dấu phẩy ở số bị chia sang phải cùng số chữ số', ['Bỏ dấu phẩy ở cả hai số', 'Đặt dấu phẩy ở thương ngay từ đầu', 'Nhân số chia với 10'], 'Để chia cho số thập phân, ta đưa số chia về số tự nhiên bằng cách dịch dấu phẩy, và dịch dấu phẩy ở số bị chia tương ứng.', 'medium')
    g.q('Tính giá trị biểu thức 3,5 · 2 + 1,25.', '8,25', ['7,25', '8,75', '6,25'], '3,5 · 2 = 7; 7 + 1,25 = 8,25.', 'medium')
    g.q('Tính giá trị biểu thức (6,4 + 3,6) : 2.', '5', ['4,5', '6', '10'], '6,4 + 3,6 = 10; 10 : 2 = 5.', 'easy')
    g.q('Tính 0,25 · 4 + 0,5 · 2.', '2', ['1,5', '2,5', '3'], '0,25 · 4 = 1; 0,5 · 2 = 1; tổng = 2.', 'medium')
    g.q('Tính 12,6 : 0,3.', '42', ['4,2', '420', '3,78'], '12,6 : 0,3 = 126 : 3 = 42.', 'medium')
    register(g)

    # ---------------- Bài 30: Làm tròn và ước lượng ----------------
    g = Guide('toan-6-b30')
    g.s('Làm tròn số thập phân', 'Làm tròn một số thập phân đến một hàng nào đó là tìm số thập phân gần số đã cho nhất có chữ số ở hàng làm tròn và các hàng bên phải được thay bằng 0 (hoặc bỏ đi). Nếu chữ số ngay bên phải hàng làm tròn nhỏ hơn 5 thì giữ nguyên chữ số hàng làm tròn; nếu lớn hơn hoặc bằng 5 thì tăng chữ số hàng làm tròn thêm 1.')
    g.s('Ước lượng kết quả', 'Ước lượng kết quả phép tính là làm tròn các số tham gia phép tính đến hàng thích hợp rồi tính nhẩm để có kết quả gần đúng. Ước lượng giúp kiểm tra nhanh kết quả tính chính xác có hợp lí hay không.')
    g.f('Quy tắc làm tròn', 'Chữ số bên phải hàng làm tròn < 5: giữ nguyên; ≥ 5: tăng thêm 1', 'Các chữ số bên phải hàng làm tròn được bỏ đi (hoặc thay bằng 0 ở phần nguyên).')
    g.f('Ước lượng phép tính', 'Ví dụ: 19,8 · 4,1 ≈ 20 · 4 = 80', 'Làm tròn các số đến hàng đơn vị hoặc hàng chục tùy bài toán.')
    g.m('Làm tròn 3,47 đến hàng phần mười thành 3,4 vì thấy 4 < 5; phải xét chữ số hàng phần trăm là 7 ≥ 5 nên kết quả là 3,5.')
    g.m('Làm tròn 12,5 đến hàng đơn vị thành 12 vì chữ số 5; quy tắc thông thường 5 làm tăng thêm 1 nên được 13.')
    g.ex('Làm tròn 3,47 đến hàng phần mười.', 'Chữ số hàng phần mười là 4, chữ số bên phải là 7 ≥ 5 nên tăng 4 thêm 1 thành 5. Vậy 3,47 ≈ 3,5.')
    g.ex('Ước lượng 19,8 · 4,1.', 'Làm tròn 19,8 ≈ 20 và 4,1 ≈ 4; ước lượng tích là 20 · 4 = 80.')
    round_cases = [
        ('3,47', 'phần mười', '3,5', ['3,4', '3,5', '3,6', '3,40'], 'Chữ số phần trăm là 7 ≥ 5 nên tăng 4 thành 5: 3,5.'),
        ('12,638', 'phần trăm', '12,64', ['12,63', '12,64', '12,65', '12,638'], 'Chữ số phần nghìn là 8 ≥ 5 nên tăng 3 thành 4: 12,64.'),
        ('7,82', 'đơn vị', '8', ['7', '8', '9', '7,8'], 'Chữ số phần mười là 8 ≥ 5 nên tăng 7 thành 8: 8.'),
        ('45,39', 'đơn vị', '45', ['44', '45', '46', '45,4'], 'Chữ số phần mười là 3 < 5 nên giữ nguyên 45: 45.'),
        ('123,456', 'phần mười', '123,5', ['123,4', '123,5', '123,6', '124'], 'Chữ số phần trăm là 5 ≥ 5 nên tăng 4 thành 5: 123,5.'),
        ('9,995', 'phần trăm', '10,00', ['9,99', '10,00', '10,01', '9,9'], 'Chữ số phần nghìn là 5 ≥ 5 nên tăng 9 ở hàng phần trăm, nhớ sang hàng đơn vị: 10,00.'),
        ('0,046', 'phần trăm', '0,05', ['0,04', '0,05', '0,06', '0,046'], 'Chữ số phần nghìn là 6 ≥ 5 nên tăng 4 thành 5: 0,05.'),
        ('8,234', 'phần trăm', '8,23', ['8,22', '8,23', '8,24', '8,2'], 'Chữ số phần nghìn là 4 < 5 nên giữ nguyên 3: 8,23.'),
    ]
    for num, place, ans, opts, exp in round_cases:
        g.q(f'Làm tròn số {num} đến hàng {place}.', ans, [o for o in opts if o != ans], exp, 'medium')
    g.q('Làm tròn số 15,67 đến hàng đơn vị.', '16', ['15', '17', '15,7'], 'Chữ số hàng phần mười là 6 ≥ 5 nên tăng 15 thành 16.', 'easy')
    g.q('Làm tròn số 2,349 đến hàng phần mười.', '2,3', ['2,2', '2,4', '2,35'], 'Chữ số hàng phần trăm là 4 < 5 nên giữ nguyên 3 ở hàng phần mười: 2,3.', 'medium')
    g.q('Làm tròn số 99,95 đến hàng đơn vị.', '100', ['99', '100,0', '101'], 'Chữ số hàng phần mười là 9 ≥ 5 nên tăng 99 thêm 1 thành 100.', 'hard')
    g.q('Ước lượng kết quả phép tính 19,8 · 4,1 bằng cách làm tròn mỗi số đến hàng đơn vị.', '80', ['76', '84', '100'], '19,8 ≈ 20; 4,1 ≈ 4; ước lượng 20 · 4 = 80.', 'medium')
    g.q('Ước lượng kết quả phép tính 49,7 + 20,2 bằng cách làm tròn mỗi số đến hàng đơn vị.', '70', ['69', '71', '80'], '49,7 ≈ 50; 20,2 ≈ 20; ước lượng 50 + 20 = 70.', 'easy')
    g.q('Ước lượng kết quả phép tính 98,6 : 9,9 bằng cách làm tròn mỗi số đến hàng đơn vị.', '10', ['9', '11', '100'], '98,6 ≈ 99 ≈ 100; 9,9 ≈ 10; ước lượng 100 : 10 = 10.', 'medium')
    g.q('Ước lượng kết quả phép tính 3,14 · 2,1 bằng cách làm tròn mỗi số đến hàng đơn vị.', '6', ['5', '7', '8'], '3,14 ≈ 3; 2,1 ≈ 2; ước lượng 3 · 2 = 6.', 'easy')
    g.q('Khi làm tròn số đến hàng phần trăm, ta xét chữ số nào?', 'Chữ số ở hàng phần nghìn', ['Chữ số ở hàng phần mười', 'Chữ số ở hàng đơn vị', 'Chữ số đầu tiên của số'], 'Chữ số ngay bên phải hàng làm tròn quyết định việc giữ nguyên hay tăng thêm 1.', 'medium')
    g.q('Khẳng định nào đúng khi làm tròn số 12,5 đến hàng đơn vị?', 'Được 13', ['Được 12', 'Được 12,5', 'Được 10'], 'Chữ số hàng phần mười là 5 nên tăng 12 thêm 1, được 13.', 'easy')
    g.q('Một sản phẩm có giá 49 500 đồng. Làm tròn giá đến hàng nghìn được bao nhiêu?', '50 000 đồng', ['49 000 đồng', '49 500 đồng', '40 000 đồng'], 'Chữ số hàng trăm là 5 nên tăng 49 nghìn thêm 1: 50 000 đồng.', 'medium')
    g.q('Một quãng đường dài 19,8 km. Làm tròn đến hàng đơn vị được bao nhiêu ki-lô-mét?', '20 km', ['19 km', '21 km', '19,8 km'], 'Chữ số hàng phần mười là 8 ≥ 5 nên 19,8 ≈ 20 km.', 'easy')
    g.q('Một túi đường nặng 2,45 kg. Làm tròn đến hàng phần mười được bao nhiêu ki-lô-gam?', '2,5 kg', ['2,4 kg', '2,45 kg', '3 kg'], 'Chữ số hàng phần trăm là 5 nên tăng 4 thành 5: 2,5 kg.', 'medium')
    g.q('Ước lượng tổng 9,8 + 10,2 + 4,9 bằng cách làm tròn mỗi số đến hàng đơn vị.', '25', ['24', '26', '30'], '9,8 ≈ 10; 10,2 ≈ 10; 4,9 ≈ 5; tổng ước lượng 10 + 10 + 5 = 25.', 'medium')
    g.q('Ước lượng tích 5,9 · 4,2 bằng cách làm tròn mỗi số đến hàng đơn vị.', '24', ['20', '25', '30'], '5,9 ≈ 6; 4,2 ≈ 4; ước lượng 6 · 4 = 24.', 'medium')
    g.q('Số 8,999 làm tròn đến hàng phần mười là số nào?', '9,0', ['8,9', '9,1', '9'], 'Chữ số hàng phần trăm là 9 ≥ 5 nên tăng 9 ở hàng phần mười, nhớ sang phần nguyên: 9,0.', 'hard')
    g.q('Làm tròn số 6,78 đến hàng phần mười.', '6,8', ['6,7', '6,9', '7'], 'Chữ số hàng phần trăm là 8 ≥ 5 nên tăng 7 thành 8: 6,8.', 'easy')
    g.q('Làm tròn số 34,562 đến hàng phần trăm.', '34,56', ['34,55', '34,57', '35'], 'Chữ số hàng phần nghìn là 2 < 5 nên giữ nguyên 6 ở hàng phần trăm: 34,56.', 'medium')
    g.q('Ước lượng tổng 7,9 + 8,1 bằng cách làm tròn mỗi số đến hàng đơn vị.', '16', ['15', '17', '18'], '7,9 ≈ 8; 8,1 ≈ 8; ước lượng 8 + 8 = 16.', 'easy')
    g.q('Ước lượng thương 39,6 : 4,1 bằng cách làm tròn mỗi số đến hàng đơn vị.', '10', ['8', '9', '11'], '39,6 ≈ 40; 4,1 ≈ 4; ước lượng 40 : 4 = 10.', 'medium')
    g.q('Số 5,049 làm tròn đến hàng phần mười là số nào?', '5,0', ['5,1', '5,04', '5'], 'Chữ số hàng phần trăm là 4 < 5 nên giữ nguyên 0 ở hàng phần mười: 5,0.', 'hard')
    register(g)

    # ---------------- Bài 31: Một số bài toán về tỉ số và tỉ số phần trăm ----------------
    g = Guide('toan-6-b31')
    g.s('Tỉ số và tỉ số phần trăm', 'Tỉ số của hai số a và b (b ≠ 0) là thương của phép chia a cho b, kí hiệu a : b hoặc a/b. Tỉ số phần trăm của a và b là tỉ số a/b viết dưới dạng phần trăm: a/b · 100%. Muốn tìm a% của một số X, ta tính X · a/100. Muốn tìm số X khi biết a% của X bằng Y, ta tính X = Y : a/100 = Y · 100/a.')
    g.s('Ứng dụng tỉ số phần trăm', 'Tỉ số phần trăm thường dùng để biểu diễn tỉ lệ học sinh, tỉ lệ tăng giảm giá, thành phần phần trăm, hiệu quả công việc. Khi tính phần trăm tăng hoặc giảm, cần xác định đúng giá trị ban đầu làm mốc 100%.')
    g.f('Tỉ số phần trăm', 'a/b = (a/b · 100)%; a% của X = X · a/100', 'b ≠ 0; a, b cùng đơn vị khi tính tỉ số.')
    g.f('Tìm số từ phần trăm', 'a% của X bằng Y ⇒ X = Y : a% = Y · 100/a', 'a ≠ 0; Y là giá trị đã biết của phần trăm.')
    g.m('Tính 20% của 50 bằng 50 : 20 = 2,5; phải lấy 50 · 20/100 = 10.')
    g.m('Tính tỉ số phần trăm của 3 và 5 bằng 3/5 = 0,6 rồi kết luận 0,6%; phải nhân 100 được 60%.')
    g.ex('Tính tỉ số phần trăm của 3 và 5.', 'Tỉ số phần trăm = 3/5 · 100% = 60%.')
    g.ex('Tìm 25% của 80.', '25% của 80 = 80 · 25/100 = 20.')
    pct_cases = [(3, 5, '60%'), (7, 20, '35%'), (18, 24, '75%'), (15, 60, '25%'), (9, 25, '36%'), (12, 30, '40%'), (24, 40, '60%'), (14, 50, '28%')]
    for a, b, ans in pct_cases:
        p = a * 100 / b
        g.q(f'Tính tỉ số phần trăm của {a} và {b}.', ans, [f'{p + 5:g}%', f'{p - 5:g}%', f'{p + 10:g}%'], f'Tỉ số phần trăm = {a}/{b} · 100% = {ans}.', 'medium')
    for frac, ans in [('1/5', '20%'), ('3/4', '75%'), ('3/8', '37,5%'), ('7/10', '70%'), ('5/2', '250%')]:
        g.q(f'Viết phân số {frac} dưới dạng tỉ số phần trăm.', ans, ['25%', '50%', '80%'], f'{frac} = {ans}.', 'medium')
    for pct, ans in [('35%', '7/20'), ('45%', '9/20'), ('12%', '3/25'), ('80%', '4/5'), ('125%', '5/4')]:
        g.q(f'Viết tỉ số phần trăm {pct} dưới dạng phân số tối giản.', ans, ['1/2', '2/5', '3/4'], f'{pct} = {pct.replace("%", "")}/100 = {ans}.', 'medium')
    for p, x, ans in [(20, 80, 16), (25, 120, 30), (15, 200, 30), (40, 150, 60), (75, 80, 60), (5, 300, 15)]:
        g.q(f'Tìm {p}% của {x}.', str(ans), nwrong(ans), f'{p}% của {x} = {x} · {p}/100 = {ans}.', 'medium')
    for p, part, total in [(20, 15, 75), (30, 18, 60), (25, 12, 48), (40, 24, 60), (75, 45, 60)]:
        g.q(f'Biết {p}% của một số bằng {part}. Tìm số đó.', str(total), nwrong(total), f'Số đó = {part} : {p}/100 = {part} · 100/{p} = {total}.', 'hard')
    g.q('Một lớp học có 40 học sinh, trong đó có 24 học sinh nữ. Tỉ số phần trăm của số học sinh nữ so với cả lớp là bao nhiêu?', '60%', ['24%', '40%', '75%'], 'Tỉ số phần trăm = 24/40 · 100% = 60%.', 'medium')
    g.q('Một cửa hàng đặt kế hoạch bán 500 sản phẩm, thực tế bán được 400 sản phẩm. Cửa hàng đã đạt bao nhiêu phần trăm kế hoạch?', '80%', ['20%', '75%', '125%'], 'Tỉ số phần trăm = 400/500 · 100% = 80%.', 'medium')
    g.q('Một chiếc áo giá 200 000 đồng được giảm giá 15%. Giá mới của chiếc áo là bao nhiêu?', '170 000 đồng', ['185 000 đồng', '30 000 đồng', '215 000 đồng'], 'Số tiền giảm = 200 000 · 15% = 30 000 đồng; giá mới = 200 000 − 30 000 = 170 000 đồng.', 'hard')
    g.q('Một chiếc xe đạp giá 1 500 000 đồng, giá tăng 10%. Giá mới là bao nhiêu?', '1 650 000 đồng', ['1 600 000 đồng', '150 000 đồng', '1 350 000 đồng'], 'Số tiền tăng = 1 500 000 · 10% = 150 000 đồng; giá mới = 1 650 000 đồng.', 'medium')
    g.q('Tỉ số của 2 m và 50 cm là bao nhiêu?', '4', ['4 cm', '1/4', '40'], 'Đổi 2 m = 200 cm; tỉ số = 200 : 50 = 4 (không có đơn vị).', 'medium')
    g.q('Tỉ số của 30 phút và 2 giờ là bao nhiêu?', '1/4', ['4', '15', '1/2'], 'Đổi 2 giờ = 120 phút; tỉ số = 30/120 = 1/4.', 'medium')
    g.q('Một bình có 3 lít nước, người ta đã dùng 25% lượng nước. Lượng nước còn lại là bao nhiêu?', '2,25 lít', ['0,75 lít', '2,5 lít', '1,5 lít'], 'Đã dùng 3 · 25% = 0,75 lít; còn 3 − 0,75 = 2,25 lít.', 'hard')
    g.q('Khẳng định nào đúng khi tính tỉ số phần trăm của a và b?', 'Lấy a chia b rồi nhân với 100%', ['Lấy b chia a rồi nhân với 100%', 'Lấy a nhân b rồi chia 100', 'Lấy a cộng b rồi nhân 100'], 'Tỉ số phần trăm của a và b là (a : b) · 100%.', 'easy')
    g.q('Muốn tìm 20% của 150, ta thực hiện phép tính nào?', '150 · 20/100', ['150 : 20/100', '150 + 20/100', '20 : 150 · 100'], 'Tìm a% của X là tính X · a/100.', 'easy')
    g.q('Biết 25% của một số bằng 20. Số đó là bao nhiêu?', '80', ['5', '45', '100'], 'Số đó = 20 : 25% = 20 · 100/25 = 80.', 'medium')
    g.q('Tỉ số phần trăm của 7 và 20 là bao nhiêu?', '35%', ['7%', '20%', '70%'], '7/20 · 100% = 35%.', 'easy')
    g.q('Viết 0,08 dưới dạng tỉ số phần trăm.', '8%', ['0,8%', '80%', '800%'], '0,08 = 8/100 = 8%.', 'easy')
    g.q('Một sản phẩm giá 400 000 đồng được giảm 20%. Giá sau khi giảm là bao nhiêu?', '320 000 đồng', ['380 000 đồng', '80 000 đồng', '420 000 đồng'], 'Giảm 400 000 · 20% = 80 000 đồng; giá mới = 320 000 đồng.', 'medium')
    g.q('Một đội trồng được 120 cây, đạt 80% kế hoạch. Kế hoạch đội đặt ra là bao nhiêu cây?', '150 cây', ['96 cây', '100 cây', '200 cây'], 'Số cây theo kế hoạch = 120 : 80% = 120 · 100/80 = 150 cây.', 'hard')
    register(g)
