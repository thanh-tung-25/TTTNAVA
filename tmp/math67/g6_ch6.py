from fractions import Fraction
from common import Guide, register

def fs(x):
    x = Fraction(x)
    if x.denominator == 1:
        return str(x.numerator).replace('-', '−')
    sign = '−' if x < 0 else ''
    return f'{sign}{abs(x.numerator)}/{x.denominator}'

def mx(x):
    x = Fraction(x)
    sign = '−' if x < 0 else ''
    x = abs(x)
    a = x.numerator // x.denominator
    r = x.numerator % x.denominator
    if r == 0:
        return f'{sign}{a}'
    if a == 0:
        return f'{sign}{r}/{x.denominator}'
    return f'{sign}{a} {r}/{x.denominator}'

def fwrong(ans):
    ans = Fraction(ans)
    return [fs(ans + 1), fs(ans - 1), fs(ans + Fraction(1, 2))]

def nwrong(ans):
    return [str(ans + 1), str(ans - 1), str(ans + 2)]

def register_all():
    # ---------------- Bài 23: Mở rộng phân số. Phân số bằng nhau ----------------
    g = Guide('toan-6-b23')
    g.s('Phân số và mở rộng phân số', 'Phân số a/b với a, b là các số nguyên, b khác 0; a là tử số, b là mẫu số. Nếu nhân cả tử số và mẫu số của một phân số với cùng một số nguyên khác 0 thì được một phân số bằng phân số đã cho. Nếu chia cả tử số và mẫu số cho cùng một ước chung của chúng thì được một phân số bằng phân số đã cho.')
    g.s('Phân số bằng nhau và phân số tối giản', 'Hai phân số a/b và c/d được gọi là bằng nhau nếu a · d = b · c. Phân số tối giản là phân số mà tử số và mẫu số chỉ có ước chung là 1 và −1 (không còn rút gọn được nữa). Khi rút gọn phân số, ta chia cả tử và mẫu cho ƯCLN của chúng.')
    g.f('Tính chất cơ bản của phân số', 'a/b = (a · k)/(b · k); a/b = (a : m)/(b : m)', 'b ≠ 0; k là số nguyên khác 0; m là ước chung của a và b.')
    g.f('Hai phân số bằng nhau', 'a/b = c/d ⇔ a · d = b · c', 'b ≠ 0; d ≠ 0.')
    g.m('Cộng cùng một số vào tử và mẫu thì được phân số bằng phân số cũ; phải nhân (hoặc chia) cùng một số khác 0.')
    g.m('Rút gọn 12/18 thành 4/6 rồi dừng lại; 4/6 chưa tối giản, tiếp tục chia cho 2 được 2/3.')
    g.ex('Mở rộng phân số 2/5 để được phân số có mẫu số 15.', 'Vì 15 = 5 · 3 nên nhân cả tử và mẫu với 3: 2/5 = (2 · 3)/(5 · 3) = 6/15.')
    g.ex('Rút gọn phân số 18/24.', 'ƯCLN(18, 24) = 6. Chia cả tử và mẫu cho 6: 18/24 = 3/4.')
    g.q('Trong phân số a/b, a và b lần lượt được gọi là gì?', 'Tử số và mẫu số', ['Mẫu số và tử số', 'Hai mẫu số', 'Hai tử số'], 'Trong phân số a/b, a là tử số, b là mẫu số.', 'easy')
    g.q('Điều kiện của mẫu số b trong phân số a/b là gì?', 'b khác 0', ['b bằng 0', 'b luôn dương', 'b luôn âm'], 'Phân số a/b chỉ có nghĩa khi b ≠ 0.', 'easy')
    for a, b, k in [(2, 3, 4), (3, 5, 2), (4, 7, 3), (5, 6, 5), (1, 4, 6), (7, 10, 3)]:
        correct = f'{a * k}/{b * k}'
        wrongs = [f'{a * k + 1}/{b * k}', f'{a * k}/{b * k + 1}', f'{a + k}/{b + k}']
        g.q(f'Phân số nào sau đây bằng phân số {a}/{b}?', correct, wrongs, f'Nhân cả tử và mẫu của {a}/{b} với {k} được {correct}.', 'medium')
    fills = [
        ('2/5', '?/15', '6', ['3', '5', '10'], 'Mẫu 5 nhân 3 được 15 nên tử cũng nhân 3: 2 · 3 = 6.'),
        ('3/4', '9/?', '12', ['8', '16', '10'], 'Tử 3 nhân 3 được 9 nên mẫu cũng nhân 3: 4 · 3 = 12.'),
        ('?/8', '3/4', '6', ['4', '5', '7'], 'Mẫu 4 nhân 2 được 8 nên tử 3 nhân 2 được 6.'),
        ('7/9', '?/27', '21', ['14', '18', '24'], 'Mẫu 9 nhân 3 được 27 nên tử 7 nhân 3 được 21.'),
        ('4/7', '12/?', '21', ['14', '28', '16'], 'Tử 4 nhân 3 được 12 nên mẫu 7 nhân 3 được 21.'),
        ('?/10', '6/15', '4', ['3', '5', '6'], 'Rút gọn 6/15 = 2/5; mẫu 5 nhân 2 được 10 nên tử 2 nhân 2 được 4.'),
    ]
    for left, right, ans, bad, exp in fills:
        g.q(f'Điền số thích hợp vào dấu ? để {left} = {right}.', ans, bad, exp, 'medium')
    simplify = [
        ('12/18', '2/3', ['4/6', '3/4', '6/9'], 'ƯCLN(12, 18) = 6; chia cả tử và mẫu cho 6 được 2/3.'),
        ('15/20', '3/4', ['5/6', '3/5', '6/8'], 'ƯCLN(15, 20) = 5; chia cả tử và mẫu cho 5 được 3/4.'),
        ('18/24', '3/4', ['2/3', '4/5', '9/12'], 'ƯCLN(18, 24) = 6; chia cả tử và mẫu cho 6 được 3/4.'),
        ('20/35', '4/7', ['2/5', '5/7', '10/15'], 'ƯCLN(20, 35) = 5; chia cả tử và mẫu cho 5 được 4/7.'),
        ('42/56', '3/4', ['6/8', '7/8', '4/6'], 'ƯCLN(42, 56) = 14; chia cả tử và mẫu cho 14 được 3/4.'),
        ('27/36', '3/4', ['9/12', '2/3', '4/5'], 'ƯCLN(27, 36) = 9; chia cả tử và mẫu cho 9 được 3/4.'),
    ]
    for f, ans, bad, exp in simplify:
        g.q(f'Rút gọn phân số {f} đến tối giản được kết quả nào?', ans, bad, exp, 'medium')
    g.q('Phân số tối giản là phân số như thế nào?', 'Tử số và mẫu số chỉ có ước chung là 1 và −1', ['Tử số và mẫu số đều là số nguyên tố', 'Tử số nhỏ hơn mẫu số', 'Tử số và mẫu số đều là số chẵn'], 'Phân số tối giản không thể rút gọn thêm được nữa, tức tử và mẫu chỉ có ước chung là 1 và −1.', 'medium')
    g.q('Trong các phân số sau, phân số nào là phân số tối giản?', '3/4', ['6/8', '4/6', '9/12'], '3/4 có ƯCLN(3, 4) = 1 nên là phân số tối giản; các phân số còn lại đều rút gọn được.', 'easy')
    g.q('Hai phân số a/b và c/d bằng nhau khi nào?', 'a · d = b · c', ['a · c = b · d', 'a + d = b + c', 'a · b = c · d'], 'Hai phân số bằng nhau nếu tích chéo bằng nhau: a · d = b · c.', 'medium')
    g.q('Muốn rút gọn một phân số, ta làm như thế nào?', 'Chia cả tử và mẫu cho cùng một ước chung của chúng', ['Trừ cùng một số vào tử và mẫu', 'Cộng cùng một số vào tử và mẫu', 'Nhân tử với mẫu'], 'Rút gọn phân số là chia cả tử và mẫu cho một ước chung khác 0 của chúng.', 'easy')
    g.q('Điền số thích hợp: 5/7 = 20/?.', '28', ['21', '24', '35'], 'Tử 5 nhân 4 được 20 nên mẫu 7 nhân 4 được 28.', 'medium')
    g.q('Phân số nào sau đây bằng 1?', '5/5', ['5/1', '1/5', '4/5'], 'Phân số a/a với a khác 0 luôn bằng 1.', 'easy')
    g.q('Mở rộng phân số −2/3 bằng cách nhân cả tử và mẫu với −3 được phân số nào?', '6/−9', ['−6/−9', '6/9', '−5/−6'], '(−2) · (−3) = 6 và 3 · (−3) = −9, nên được 6/−9 (bằng −2/3).', 'hard')
    g.q('Rút gọn phân số −18/24 đến tối giản.', '−3/4', ['−3/8', '−6/8', '3/−4'], 'ƯCLN(18, 24) = 6; chia cả tử và mẫu cho 6 được −3/4. Lưu ý −3/4 và 3/−4 cùng giá trị nhưng quy ước mẫu dương.', 'hard')
    g.q('Tìm số nguyên x biết x/7 = 10/14.', '5', ['2', '10', '20'], 'Rút gọn 10/14 = 5/7 nên x = 5.', 'medium')
    g.q('Phân số nào sau đây chưa tối giản?', '8/12', ['2/3', '3/5', '5/7'], '8/12 rút gọn được cho 4 thành 2/3; các phân số còn lại có tử và mẫu nguyên tố cùng nhau.', 'easy')
    register(g)

    # ---------------- Bài 24: So sánh phân số. Hỗn số dương ----------------
    g = Guide('toan-6-b24')
    g.s('So sánh phân số', 'Muốn so sánh hai phân số cùng mẫu số dương, ta so sánh hai tử số. Muốn so sánh hai phân số không cùng mẫu, ta quy đồng mẫu số (hoặc quy đồng tử số) rồi so sánh. Phân số âm luôn nhỏ hơn 0 và nhỏ hơn mọi phân số dương; phân số dương lớn hơn 0.')
    g.s('Hỗn số dương', 'Hỗn số gồm hai phần: phần nguyên và phần phân số. Phần phân số của hỗn số luôn nhỏ hơn 1 và lớn hơn 0. Muốn đổi hỗn số a b/c (c > 0) ra phân số, ta lấy a · c + b làm tử, c làm mẫu. Muốn đổi phân số lớn hơn 1 ra hỗn số, ta lấy tử chia mẫu: thương là phần nguyên, số dư là tử của phần phân số.')
    g.f('Quy đồng mẫu số', 'a/b và c/d quy đồng theo mẫu chung BCNN(b, d)', 'Sau khi quy đồng, so sánh hai tử số.')
    g.f('Đổi hỗn số và phân số', 'a b/c = (a · c + b)/c; p/q (p > q > 0) = (p : q) dư r ⇒ (p : q) r/q', 'Phần phân số của hỗn số dương nhỏ hơn 1.')
    g.m('So sánh 2/3 và 3/4 bằng cách so sánh tử 2 < 3 rồi kết luận 2/3 < 3/4 khi chưa quy đồng mẫu; phải so sánh 2/3 = 8/12 và 3/4 = 9/12, nên 2/3 < 3/4 đúng nhưng lý do phải quy đồng.')
    g.m('Đổi hỗn số 2 3/4 thành 2·3/4 = 6/4; cách đúng là (2 · 4 + 3)/4 = 11/4.')
    g.ex('So sánh 2/3 và 3/4.', 'Quy đồng mẫu 12: 2/3 = 8/12; 3/4 = 9/12. Vì 8 < 9 nên 2/3 < 3/4.')
    g.ex('Đổi hỗn số 2 3/4 thành phân số.', '2 3/4 = (2 · 4 + 3)/4 = 11/4.')
    for a, b, c, d, ans in [
        (2, 5, 4, 5, '2/5 < 4/5'),
        (7, 9, 5, 9, '7/9 > 5/9'),
        (3, 7, 6, 7, '3/7 < 6/7'),
        (8, 11, 2, 11, '8/11 > 2/11'),
    ]:
        wrong = ans.replace('<', '>') if '<' in ans else ans.replace('>', '<')
        g.q(f'So sánh hai phân số {a}/{b} và {c}/{d}.', ans, [wrong, f'{a}/{b} = {c}/{d}', 'Không so sánh được'], 'Hai phân số cùng mẫu dương nên so sánh tử số.', 'easy')
    for a, b, c, d in [(1, 2, 1, 3), (2, 3, 3, 4), (3, 4, 4, 5), (2, 5, 1, 2), (5, 6, 2, 3), (3, 8, 1, 4), (4, 7, 5, 9)]:
        fa, fb = Fraction(a, b), Fraction(c, d)
        ans = f'{a}/{b} < {c}/{d}' if fa < fb else (f'{a}/{b} > {c}/{d}' if fa > fb else f'{a}/{b} = {c}/{d}')
        opts = [f'{a}/{b} < {c}/{d}', f'{a}/{b} > {c}/{d}', f'{a}/{b} = {c}/{d}']
        wrongs = [o for o in opts if o != ans]
        if len(wrongs) < 3:
            wrongs.append('Không so sánh được')
        g.q(f'So sánh hai phân số {a}/{b} và {c}/{d}.', ans, wrongs, f'Quy đồng mẫu rồi so sánh tử số, ta được {ans}.', 'medium')
    for a, b, c, d in [(3, 2, 5, 4), (7, 4, 2, 1), (9, 5, 2, 3), (11, 6, 4, 3)]:
        fa, fb = Fraction(a, b), Fraction(c, d)
        ans = f'{a}/{b} > {c}/{d}' if fa > fb else f'{a}/{b} < {c}/{d}'
        wrong = f'{a}/{b} < {c}/{d}' if fa > fb else f'{a}/{b} > {c}/{d}'
        g.q(f'So sánh hai phân số {a}/{b} và {c}/{d}.', ans, [wrong, f'{a}/{b} = {c}/{d}', 'Không so sánh được'], f'So sánh bằng cách quy đồng hoặc đưa về cùng mẫu: {ans}.', 'hard')
    for a, b, c in [(3, 4, 7), (7, 4, 2), (7, 5, 12), (9, 2, 11)]:
        frac = Fraction(a, b)
        if frac < c:
            ans = f'{a}/{b} < {c}'
            wrong = [f'{a}/{b} > {c}', f'{a}/{b} = {c}', 'Không so sánh được']
            exp = f'{a}/{b} = {fs(frac)} < {c}, nên {a}/{b} < {c}.'
        elif frac > c:
            ans = f'{a}/{b} > {c}'
            wrong = [f'{a}/{b} < {c}', f'{a}/{b} = {c}', 'Không so sánh được']
            exp = f'{a}/{b} = {fs(frac)} > {c}, nên {a}/{b} > {c}.'
        else:
            ans = f'{a}/{b} = {c}'
            wrong = [f'{a}/{b} < {c}', f'{a}/{b} > {c}', 'Không so sánh được']
            exp = f'{a}/{b} = {fs(frac)} = {c}.'
        g.q(f'So sánh phân số {a}/{b} với số {c}.', ans, wrong, exp, 'medium')
    mixed_to_imp = [(2, 1, 3, '7/3'), (3, 2, 5, '17/5'), (4, 3, 4, '19/4'), (1, 5, 6, '11/6'), (5, 1, 2, '11/2')]
    for a, num, den, ans in mixed_to_imp:
        wrongs = [f'{a * den}/{den}', f'{a * den + num + 1}/{den}', f'{a * den + num + 2}/{den}']
        g.q(f'Đổi hỗn số {a} {num}/{den} thành phân số.', ans, wrongs, f'{a} {num}/{den} = ({a} · {den} + {num})/{den} = {ans}.', 'medium')
    imp_to_mixed = [(7, 3, '2 1/3'), (17, 5, '3 2/5'), (19, 4, '4 3/4'), (11, 6, '1 5/6'), (11, 2, '5 1/2')]
    for num, den, ans in imp_to_mixed:
        q = num // den
        r = num % den
        wrongs = [f'{q} {r + 1}/{den}', f'{q - 1} {r}/{den}', f'{r} {q}/{den}']
        g.q(f'Đổi phân số {num}/{den} thành hỗn số.', ans, wrongs, f'{num} : {den} = {q} dư {r}, nên {num}/{den} = {q} {r}/{den}.', 'medium')
    for a1, n1, d1, a2, n2, d2 in [(2, 1, 2, 2, 1, 3), (3, 1, 4, 3, 2, 3), (1, 3, 5, 1, 4, 5), (4, 1, 6, 4, 1, 3)]:
        f1 = Fraction(a1 * d1 + n1, d1)
        f2 = Fraction(a2 * d2 + n2, d2)
        ans = f'{a1} {n1}/{d1} < {a2} {n2}/{d2}' if f1 < f2 else (f'{a1} {n1}/{d1} > {a2} {n2}/{d2}' if f1 > f2 else f'{a1} {n1}/{d1} = {a2} {n2}/{d2}')
        allopts = [f'{a1} {n1}/{d1} < {a2} {n2}/{d2}', f'{a1} {n1}/{d1} > {a2} {n2}/{d2}', f'{a1} {n1}/{d1} = {a2} {n2}/{d2}', 'Không so sánh được']
        g.q(f'So sánh hai hỗn số {a1} {n1}/{d1} và {a2} {n2}/{d2}.', ans, [o for o in allopts if o != ans], f'So sánh phần nguyên trước, nếu bằng nhau thì so sánh phần phân số; kết quả {ans}.', 'hard')
    g.q('Hỗn số gồm những phần nào?', 'Phần nguyên và phần phân số', ['Hai phần nguyên', 'Hai phần phân số', 'Tử số và mẫu số'], 'Hỗn số gồm phần nguyên và phần phân số.', 'easy')
    g.q('Phần phân số của một hỗn số dương có điều kiện gì?', 'Lớn hơn 0 và nhỏ hơn 1', ['Lớn hơn 1', 'Bằng 0', 'Có thể lớn hơn 1'], 'Phần phân số của hỗn số dương luôn nhỏ hơn 1 và lớn hơn 0.', 'easy')
    g.q('Phân số nào lớn nhất trong các phân số 2/3; 3/4; 4/5?', '4/5', ['2/3', '3/4', 'Cả ba bằng nhau'], 'Quy đồng mẫu 60: 2/3 = 40/60; 3/4 = 45/60; 4/5 = 48/60. Vậy 4/5 lớn nhất.', 'medium')
    g.q('Phân số nào nhỏ nhất trong các phân số 3/4; 5/6; 7/12?', '7/12', ['3/4', '5/6', 'Cả ba bằng nhau'], 'Quy đồng mẫu 12: 3/4 = 9/12; 5/6 = 10/12; 7/12 = 7/12. Vậy 7/12 nhỏ nhất.', 'medium')
    g.q('Khẳng định nào đúng?', 'Mọi phân số âm đều nhỏ hơn 0', ['Mọi phân số âm đều lớn hơn 0', 'Phân số âm có thể lớn hơn phân số dương', 'Phân số −1/2 lớn hơn 0'], 'Phân số âm nhỏ hơn 0; phân số dương lớn hơn 0.', 'easy')
    register(g)

    # ---------------- Bài 25: Phép cộng và phép trừ phân số ----------------
    g = Guide('toan-6-b25')
    g.s('Cộng, trừ phân số cùng mẫu', 'Muốn cộng hai phân số cùng mẫu, ta cộng các tử số và giữ nguyên mẫu số. Muốn trừ hai phân số cùng mẫu, ta trừ tử số của phân số bị trừ cho tử số của phân số trừ và giữ nguyên mẫu số.')
    g.s('Cộng, trừ phân số khác mẫu', 'Muốn cộng hoặc trừ hai phân số khác mẫu, ta quy đồng mẫu số của chúng rồi thực hiện cộng hoặc trừ các phân số cùng mẫu vừa nhận được. Kết quả nên được rút gọn về phân số tối giản. Phép cộng phân số có tính chất giao hoán, kết hợp và cộng với 0; số đối của a/b là −a/b.')
    g.f('Cộng, trừ phân số', 'a/b + c/b = (a + c)/b; a/b − c/b = (a − c)/b', 'b ≠ 0; kết quả nên rút gọn.')
    g.f('Quy đồng rồi tính', 'a/b ± c/d = (a · d ± c · b)/(b · d)', 'Có thể dùng mẫu chung nhỏ hơn BCNN(b, d) để tính nhanh.')
    g.m('Cộng hai phân số bằng cách cộng tử với tử và mẫu với mẫu: 1/2 + 1/3 = 2/5 là sai; phải quy đồng rồi cộng tử, giữ mẫu chung.')
    g.m('Quên rút gọn kết quả hoặc rút gọn sai; ví dụ 7/9 − 4/9 = 3/9 phải rút gọn tiếp thành 1/3.')
    g.ex('Tính 1/2 + 1/3.', 'Quy đồng mẫu 6: 1/2 = 3/6; 1/3 = 2/6. Vậy 1/2 + 1/3 = 3/6 + 2/6 = 5/6.')
    g.ex('Tính 3/4 − 2/5.', 'Quy đồng mẫu 20: 3/4 = 15/20; 2/5 = 8/20. Vậy 3/4 − 2/5 = 15/20 − 8/20 = 7/20.')
    same_add = [(1, 5, 2, 5), (3, 7, 2, 7), (4, 9, 1, 9), (5, 11, 3, 11), (7, 12, 5, 12), (2, 13, 4, 13)]
    for a, b, c, d in same_add:
        ans = Fraction(a + c, b)
        g.q(f'Tính {a}/{b} + {c}/{d}.', fs(ans), fwrong(ans), f'Cùng mẫu {b}: {a}/{b} + {c}/{b} = {a + c}/{b} = {fs(ans)}.', 'easy')
    same_sub = [(5, 8, 2, 8), (7, 9, 4, 9), (9, 10, 3, 10), (11, 15, 4, 15), (8, 13, 2, 13), (15, 16, 7, 16)]
    for a, b, c, d in same_sub:
        ans = Fraction(a - c, b)
        g.q(f'Tính {a}/{b} − {c}/{d}.', fs(ans), fwrong(ans), f'Cùng mẫu {b}: {a}/{b} − {c}/{b} = {a - c}/{b} = {fs(ans)}.', 'easy')
    diff_add = [(1, 2, 1, 3), (1, 4, 2, 3), (3, 5, 1, 2), (2, 7, 1, 3), (5, 6, 3, 8), (4, 9, 1, 6), (7, 10, 2, 5)]
    for a, b, c, d in diff_add:
        ans = Fraction(a, b) + Fraction(c, d)
        g.q(f'Tính {a}/{b} + {c}/{d}.', fs(ans), fwrong(ans), f'Quy đồng mẫu rồi cộng: {a}/{b} + {c}/{d} = {fs(ans)}.', 'medium')
    diff_sub = [(2, 3, 1, 4), (3, 4, 2, 5), (5, 6, 1, 3), (7, 8, 3, 4), (4, 5, 1, 3), (9, 10, 2, 5)]
    for a, b, c, d in diff_sub:
        ans = Fraction(a, b) - Fraction(c, d)
        g.q(f'Tính {a}/{b} − {c}/{d}.', fs(ans), fwrong(ans), f'Quy đồng mẫu rồi trừ: {a}/{b} − {c}/{d} = {fs(ans)}.', 'medium')
    g.q('Tính 1/4 + 1/4 + 1/4.', '3/4', ['3/12', '1/2', '1/4'], 'Ba phân số cùng mẫu 4: (1 + 1 + 1)/4 = 3/4.', 'easy')
    g.q('Tính 5/6 − 1/3 (viết kết quả rút gọn).', '1/2', ['4/3', '2/3', '5/9'], '1/3 = 2/6; 5/6 − 2/6 = 3/6 = 1/2.', 'medium')
    g.q('Tính 2 1/2 + 1 1/4 (viết kết quả dưới dạng hỗn số).', '3 3/4', ['3 1/4', '3 2/4', '4 3/4'], '2 1/2 = 10/4; 1 1/4 = 5/4; tổng 15/4 = 3 3/4.', 'hard')
    g.q('Tính 3 1/2 − 1 1/4 (viết kết quả dưới dạng hỗn số).', '2 1/4', ['2 3/4', '1 1/4', '2 1/2'], '3 1/2 = 14/4; 1 1/4 = 5/4; hiệu 9/4 = 2 1/4.', 'hard')
    g.q('Một bình có 5/6 lít nước. Người ta thêm vào bình 1/3 lít nước. Hỏi bình có bao nhiêu lít nước?', '7/6 lít', ['6/9 lít', '1/2 lít', '4/3 lít'], '1/3 = 2/6; 5/6 + 2/6 = 7/6 (lít).', 'medium')
    g.q('Một mảnh vải dài 7/8 m, người ta cắt đi 1/4 m. Phần vải còn lại dài bao nhiêu mét?', '5/8 m', ['6/4 m', '3/4 m', '7/12 m'], '1/4 = 2/8; 7/8 − 2/8 = 5/8 (m).', 'medium')
    g.q('Một người đi xe đạp: giờ thứ nhất đi được 2/5 quãng đường, giờ thứ hai đi được 3/7 quãng đường. Hỏi sau hai giờ người đó đi được bao nhiêu phần quãng đường?', '29/35 quãng đường', ['5/12 quãng đường', '1/2 quãng đường', '6/35 quãng đường'], 'Quy đồng mẫu 35: 2/5 = 14/35; 3/7 = 15/35; tổng = 29/35.', 'medium')
    g.q('Khẳng định nào đúng khi cộng hai phân số khác mẫu?', 'Quy đồng mẫu số rồi cộng các tử số, giữ nguyên mẫu chung', ['Cộng tử với tử và mẫu với mẫu', 'Chỉ cộng các mẫu số', 'Lấy tử số lớn hơn làm kết quả'], 'Muốn cộng hai phân số khác mẫu, phải quy đồng mẫu rồi cộng tử số và giữ mẫu chung.', 'easy')
    g.q('Số đối của phân số −3/5 là phân số nào?', '3/5', ['−3/5', '5/3', '−5/3'], 'Hai phân số đối nhau có tổng bằng 0; số đối của −3/5 là 3/5.', 'easy')
    g.q('Tính giá trị biểu thức 1/2 + 1/3 + 1/6.', '1', ['1/2', '3/6', '2/3'], 'Quy đồng mẫu 6: 3/6 + 2/6 + 1/6 = 6/6 = 1.', 'medium')
    g.q('Tính nhanh 1/7 + 3/5 + 6/7.', '8/5', ['10/19', '1/5', '7/5'], 'Nhóm 1/7 + 6/7 = 1; cộng 3/5 được 8/5.', 'medium')
    g.q('Tìm x biết x + 1/4 = 3/4.', '1/2', ['1/4', '2/4', '1'], 'x = 3/4 − 1/4 = 2/4 = 1/2.', 'easy')
    register(g)

    # ---------------- Bài 26: Phép nhân và phép chia phân số ----------------
    g = Guide('toan-6-b26')
    g.s('Phép nhân phân số', 'Muốn nhân hai phân số, ta nhân các tử số với nhau và các mẫu số với nhau. Phép nhân phân số có tính chất giao hoán, kết hợp, nhân với 1, nhân với 0 và tính chất phân phối đối với phép cộng. Trước khi nhân nên rút gọn các thừa số chung để tính nhanh.')
    g.s('Phép chia phân số', 'Hai phân số được gọi là nghịch đảo của nhau nếu tích của chúng bằng 1. Muốn chia một phân số cho một phân số khác 0, ta nhân phân số bị chia với phân số nghịch đảo của phân số chia: a/b : c/d = a/b · d/c (c ≠ 0).')
    g.f('Nhân, chia phân số', 'a/b · c/d = (a · c)/(b · d); a/b : c/d = (a · d)/(b · c)', 'b, d, c khác 0.')
    g.f('Phân số nghịch đảo', 'a/b · b/a = 1', 'a, b khác 0; số 0 không có phân số nghịch đảo.')
    g.m('Thực hiện phép chia phân số bằng cách lấy tử chia tử, mẫu chia mẫu; phải nhân với phân số nghịch đảo của số chia.')
    g.m('Cho rằng phân số nghịch đảo của 2/3 là −2/3; nghịch đảo phải có tích bằng 1 nên là 3/2.')
    g.ex('Tính 2/5 · 15/8.', 'Rút gọn trước: 2/5 · 15/8 = (2 · 15)/(5 · 8) = 30/40 = 3/4. Hoặc rút gọn 2 với 8, 15 với 5 để được 3/4.')
    g.ex('Tính 3/4 : 9/8.', 'Nhân với phân số nghịch đảo: 3/4 : 9/8 = 3/4 · 8/9 = 24/36 = 2/3.')
    mul_cases = [(1, 2, 2, 3), (2, 5, 3, 4), (3, 7, 14, 9), (4, 9, 3, 8), (5, 6, 12, 25), (7, 10, 5, 14), (8, 15, 9, 16), (3, 4, 8, 9), (5, 12, 6, 25), (2, 7, 7, 8), (9, 10, 5, 18), (11, 12, 6, 22)]
    for a, b, c, d in mul_cases:
        ans = Fraction(a, b) * Fraction(c, d)
        g.q(f'Tính {a}/{b} · {c}/{d}.', fs(ans), fwrong(ans), f'Thực hiện nhân tử với tử, mẫu với mẫu rồi rút gọn: {a}/{b} · {c}/{d} = {fs(ans)}.', 'medium')
    div_cases = [(1, 2, 3, 4), (2, 3, 4, 5), (3, 5, 9, 10), (4, 7, 8, 21), (5, 8, 15, 16), (7, 9, 14, 15), (6, 11, 18, 22), (8, 9, 4, 15), (5, 6, 10, 3), (12, 25, 6, 5)]
    for a, b, c, d in div_cases:
        ans = Fraction(a, b) / Fraction(c, d)
        g.q(f'Tính {a}/{b} : {c}/{d}.', fs(ans), fwrong(ans), f'Chia cho {c}/{d} là nhân với nghịch đảo {d}/{c}: {a}/{b} · {d}/{c} = {fs(ans)}.', 'medium')
    g.q('Phân số nghịch đảo của 3/7 là phân số nào?', '7/3', ['−3/7', '3/7', '7/−3'], 'Hai phân số nghịch đảo có tích bằng 1; 3/7 · 7/3 = 1.', 'easy')
    g.q('Phân số 0 có phân số nghịch đảo không?', 'Không, vì không có phân số nào nhân với 0 bằng 1', ['Có, là 0/1', 'Có, là 1/0', 'Có, là 1'], 'Số 0 nhân với mọi số đều bằng 0, không thể bằng 1, nên 0 không có nghịch đảo.', 'medium')
    g.q('Tính 2/3 · 3/2.', '1', ['6/5', '0', '3/2'], 'Nhân tử với tử, mẫu với mẫu: (2 · 3)/(3 · 2) = 6/6 = 1.', 'easy')
    g.q('Tính 3/4 · 8.', '6', ['3/32', '11/4', '8/12'], '3/4 · 8 = (3 · 8)/4 = 24/4 = 6.', 'easy')
    g.q('Tính 6 : 3/5.', '10', ['18/5', '2/5', '5/18'], '6 : 3/5 = 6 · 5/3 = 30/3 = 10.', 'medium')
    g.q('Tính (2/3 + 1/6) · 3/5.', '1/2', ['3/5', '5/6', '2/5'], '2/3 + 1/6 = 4/6 + 1/6 = 5/6; 5/6 · 3/5 = 15/30 = 1/2.', 'hard')
    g.q('Tính 1 1/2 · 2 2/3.', '4', ['3 2/6', '2', '7/6'], '1 1/2 = 3/2; 2 2/3 = 8/3; tích 24/6 = 4.', 'hard')
    g.q('Tính 2 1/4 : 3/4.', '3', ['27/16', '9/16', '3/4'], '2 1/4 = 9/4; 9/4 : 3/4 = 9/4 · 4/3 = 36/12 = 3.', 'hard')
    g.q('Một hình chữ nhật có chiều dài 4/5 m và chiều rộng 2/3 m. Diện tích hình chữ nhật là bao nhiêu?', '8/15 m²', ['6/8 m²', '8/8 m²', '4/15 m²'], 'Diện tích = 4/5 · 2/3 = 8/15 (m²).', 'medium')
    g.q('Mỗi giờ một người đi bộ được 3/4 km. Trong 2/3 giờ người đó đi được bao nhiêu ki-lô-mét?', '1/2 km', ['5/7 km', '8/9 km', '9/8 km'], 'Quãng đường = 3/4 · 2/3 = 6/12 = 1/2 (km).', 'medium')
    g.q('Một bình chứa 3/4 lít nước. Người ta rót ra 1/2 lượng nước trong bình. Lượng nước rót ra là bao nhiêu?', '3/8 lít', ['2/6 lít', '3/2 lít', '1/4 lít'], 'Lượng nước rót ra = 3/4 · 1/2 = 3/8 (lít).', 'hard')
    g.q('Muốn nhân hai phân số, ta làm như thế nào?', 'Nhân các tử số với nhau và các mẫu số với nhau', ['Cộng các tử số và giữ nguyên mẫu', 'Nhân tử với mẫu và mẫu với tử', 'Lấy tử số lớn hơn nhân mẫu số nhỏ hơn'], 'Quy tắc nhân hai phân số: nhân tử với tử, mẫu với mẫu.', 'easy')
    g.q('Muốn chia một phân số cho một phân số khác 0, ta làm như thế nào?', 'Nhân phân số bị chia với phân số nghịch đảo của phân số chia', ['Chia tử cho tử và mẫu cho mẫu', 'Nhân phân số bị chia với phân số chia', 'Lấy phân số chia chia cho phân số bị chia'], 'Quy tắc chia phân số: nhân với phân số nghịch đảo của số chia.', 'easy')
    register(g)

    # ---------------- Bài 27: Hai bài toán về phân số ----------------
    g = Guide('toan-6-b27')
    g.s('Tìm giá trị phân số của một số', 'Muốn tìm a/b của số X, ta tính X · a/b (với b ≠ 0). Bài toán thường gặp: tìm số học sinh của một loại, tìm chiều dài đã đi, tìm lượng hàng đã bán, ... khi biết phân số chỉ phần đó so với toàn bộ.')
    g.s('Tìm số khi biết giá trị một phân số của nó', 'Muốn tìm số X khi biết a/b của X bằng Y (b ≠ 0, a ≠ 0), ta tính X = Y : a/b = Y · b/a. Phân biệt hai dạng: biết toàn bộ thì nhân với phân số; biết giá trị phần đó thì chia cho phân số.')
    g.f('Hai bài toán cơ bản về phân số', 'Tìm a/b của X: X · a/b; tìm X biết a/b của X bằng Y: X = Y : a/b', 'b ≠ 0; a ≠ 0 ở bài toán thứ hai.')
    g.f('Phân số chỉ phần còn lại', 'Phần còn lại = 1 − a/b = (b − a)/b', 'Dùng khi đã biết một phần và cần tìm phần còn lại.')
    g.m('Lẫn hai dạng: biết 2/3 của một số là 12, đi lấy 12 · 2/3; thực ra số đó = 12 : 2/3 = 18.')
    g.m('Tìm 2/3 của 18 bằng cách lấy 18 : 2/3; đúng ra phải lấy 18 · 2/3 = 12.')
    g.ex('Tìm 3/5 của 40.', '3/5 của 40 là 40 · 3/5 = (40 : 5) · 3 = 8 · 3 = 24.')
    g.ex('Biết 2/3 của một số bằng 18. Tìm số đó.', 'Số đó là 18 : 2/3 = 18 · 3/2 = 27.')
    frac_of_cases = [
        (2, 3, 18, 12), (3, 5, 40, 24), (5, 6, 90, 75), (4, 7, 49, 28), (3, 8, 64, 24), (2, 5, 120, 48), (7, 10, 200, 140),
    ]
    for a, b, total, ans in frac_of_cases:
        g.q(f'Tìm {a}/{b} của {total}.', str(ans), nwrong(ans), f'{a}/{b} của {total} là {total} · {a}/{b} = {ans}.', 'medium')
    find_total = [
        (2, 3, 12, 18), (3, 4, 15, 20), (2, 5, 12, 30), (5, 6, 25, 30), (3, 7, 21, 49), (4, 9, 36, 81), (7, 10, 42, 60),
    ]
    for a, b, part, total in find_total:
        g.q(f'Biết {a}/{b} của một số bằng {part}. Tìm số đó.', str(total), nwrong(total), f'Số đó = {part} : {a}/{b} = {part} · {b}/{a} = {total}.', 'hard')
    g.q('Một lớp có 40 học sinh, trong đó 3/5 số học sinh là học sinh nữ. Hỏi lớp có bao nhiêu học sinh nữ?', '24 học sinh', ['15 học sinh', '25 học sinh', '30 học sinh'], 'Số học sinh nữ = 40 · 3/5 = 24 (học sinh).', 'medium')
    g.q('Một thửa ruộng có diện tích 150 m², người ta trồng rau trên 2/3 diện tích. Diện tích trồng rau là bao nhiêu?', '100 m²', ['50 m²', '75 m²', '120 m²'], 'Diện tích trồng rau = 150 · 2/3 = 100 (m²).', 'medium')
    g.q('Một người có 60 quả cam, đã bán 3/4 số cam. Hỏi còn lại bao nhiêu quả cam?', '15 quả', ['45 quả', '20 quả', '30 quả'], 'Đã bán 60 · 3/4 = 45 quả; còn lại 60 − 45 = 15 quả.', 'medium')
    g.q('Một bể nước có 2/3 thể tích là 120 lít. Thể tích của bể là bao nhiêu lít?', '180 lít', ['80 lít', '160 lít', '240 lít'], 'Thể tích bể = 120 : 2/3 = 120 · 3/2 = 180 (lít).', 'hard')
    g.q('Biết 3/4 chiều dài một đoạn đường là 90 m. Chiều dài cả đoạn đường là bao nhiêu?', '120 m', ['67,5 m', '100 m', '135 m'], 'Chiều dài đoạn đường = 90 : 3/4 = 90 · 4/3 = 120 (m).', 'hard')
    g.q('Một cửa hàng có 240 kg gạo, buổi sáng bán được 1/4 số gạo, buổi chiều bán được 2/5 số gạo còn lại. Hỏi sau hai buổi cửa hàng còn bao nhiêu ki-lô-gam gạo?', '108 kg', ['144 kg', '96 kg', '132 kg'], 'Buổi sáng bán 240 · 1/4 = 60 kg, còn 180 kg. Buổi chiều bán 180 · 2/5 = 72 kg. Còn 180 − 72 = 108 kg.', 'hard')
    g.q('Một người đi xe máy trong 3 giờ. Giờ thứ nhất đi được 1/3 quãng đường, giờ thứ hai đi được 2/5 quãng đường. Hỏi giờ thứ ba người đó đi được bao nhiêu phần quãng đường?', '4/15 quãng đường', ['1/2 quãng đường', '3/8 quãng đường', '1/15 quãng đường'], 'Hai giờ đầu đi: 1/3 + 2/5 = 5/15 + 6/15 = 11/15. Giờ thứ ba đi: 1 − 11/15 = 4/15 quãng đường.', 'hard')
    g.q('Trong vườn có 84 cây ăn quả, trong đó 4/7 là cây cam. Số cây cam là bao nhiêu?', '48 cây', ['36 cây', '42 cây', '28 cây'], 'Số cây cam = 84 · 4/7 = 48 (cây).', 'medium')
    g.q('Biết 5/8 số trang của một quyển sách là 100 trang. Quyển sách có bao nhiêu trang?', '160 trang', ['62,5 trang', '125 trang', '200 trang'], 'Số trang = 100 : 5/8 = 100 · 8/5 = 160 (trang).', 'hard')
    g.q('Một đội công nhân ngày đầu làm được 2/5 công việc. Hỏi còn phải làm bao nhiêu phần công việc nữa?', '3/5 công việc', ['2/5 công việc', '1/5 công việc', '3/10 công việc'], 'Coi cả công việc là 1; phần còn lại = 1 − 2/5 = 3/5 công việc.', 'medium')
    g.q('Muốn tìm a/b của một số X (b khác 0), ta thực hiện phép tính nào?', 'X · a/b', ['X : a/b', 'X + a/b', 'a/b : X'], 'Tìm giá trị phân số của một số, ta nhân số đó với phân số: X · a/b.', 'easy')
    g.q('Biết a/b của một số X bằng Y (a, b khác 0). Muốn tìm X, ta làm thế nào?', 'X = Y : a/b', ['X = Y · a/b', 'X = Y + a/b', 'X = a/b : Y'], 'Muốn tìm số khi biết giá trị một phân số của nó, ta chia giá trị đó cho phân số: Y : a/b.', 'easy')
    g.q('Nếu 2/5 của một số bằng 8 thì số đó là bao nhiêu?', '20', ['16', '10', '3,2'], 'Số đó = 8 : 2/5 = 8 · 5/2 = 20.', 'medium')
    g.q('Tìm 3/4 của 28.', '21', ['37,3', '21,3', '7'], '3/4 của 28 = 28 · 3/4 = 21.', 'easy')
    g.q('Một bình chứa 45 lít nước, người ta đã dùng 2/3 lượng nước. Lượng nước còn lại là bao nhiêu lít?', '15 lít', ['30 lít', '20 lít', '25 lít'], 'Đã dùng 45 · 2/3 = 30 lít; còn 45 − 30 = 15 lít.', 'medium')
    register(g)
