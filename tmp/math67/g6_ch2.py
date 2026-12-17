from common import Guide, register

def register_all():
    # ---------------- Bài 8: Quan hệ chia hết và tính chất ----------------
    g = Guide('toan-6-b08')
    g.s('Quan hệ chia hết', 'Cho hai số tự nhiên a và b (b ≠ 0). Nếu có số tự nhiên k sao cho a = b · k thì ta nói a chia hết cho b, kí hiệu a ⋮ b. Khi đó a là bội của b, b là ước của a. Nếu a không chia hết cho b ta viết a ⋮̸ b.')
    g.s('Tính chất chia hết của một tổng', 'Nếu mọi số hạng của một tổng đều chia hết cho cùng một số thì tổng chia hết cho số đó. Nếu chỉ có một số hạng không chia hết cho m còn các số hạng khác đều chia hết cho m thì tổng không chia hết cho m.')
    g.f('Tính chất chia hết của tổng', 'a ⋮ m và b ⋮ m ⇒ (a + b) ⋮ m và (a − b) ⋮ m (a ≥ b)', 'Tính chất cũng đúng cho hiệu và cho tổng nhiều số hạng.')
    g.f('Nhân một số với bội', 'a ⋮ m ⇒ (k · a) ⋮ m', 'k là số tự nhiên; m ≠ 0.')
    g.m('Cho rằng nếu a ⋮ m và b ⋮ m thì (a + b) ⋮ m chỉ đúng khi a, b cùng chẵn; thực ra không cần điều kiện đó.')
    g.m('Kết luận tổng chia hết cho m khi có một số hạng không chia hết cho m; nếu các số hạng còn lại đều chia hết thì tổng không chia hết cho m.')
    g.ex('Cho a = 12, b = 18. Hỏi a + b có chia hết cho 3 không?', 'Vì 12 ⋮ 3 và 18 ⋮ 3 nên theo tính chất chia hết của tổng, (12 + 18) = 30 ⋮ 3. Vậy a + b chia hết cho 3.')
    g.ex('Cho 20 ⋮ 4 và 15 ⋮̸ 4. Hỏi 20 + 15 có chia hết cho 4 không?', '20 ⋮ 4 nhưng 15 ⋮̸ 4 nên 35 ⋮̸ 4. Thật vậy 35 : 4 = 8 dư 3.')
    for a, b, m, ans in [(12, 18, 3, 'Có'), (24, 16, 8, 'Có'), (35, 20, 5, 'Có'), (45, 27, 9, 'Có'), (21, 14, 6, 'Không')]:
        other = 'Không' if ans == 'Có' else 'Có'
        if a % m == 0 and b % m == 0:
            exp = f'{a} ⋮ {m} và {b} ⋮ {m} nên ({a} + {b}) = {a + b} ⋮ {m}.'
        else:
            exp = f'{a} ⋮̸ {m} nên không thể kết luận tổng chia hết; thực tế {a + b} : {m} dư {(a + b) % m}.'
        # ensure two plausible non-binary options do not look odd: use yes/no plus numeric options
        correct = ans
        wrongs = [other, f'{a + b}', f'{a + b + m}']
        # numeric wrongs may equal answer? answer is Có/Không so distinct; 3 wrongs distinct unless values collide with strings no
        g.q(f'Cho {a} và {b}. Hỏi tổng {a} + {b} có chia hết cho {m} không?', correct, wrongs, exp, 'medium')
    for n, d in [(48, 6), (63, 7), (72, 8), (85, 5), (96, 12)]:
        g.q(f'Khẳng định nào đúng về phép chia {n} cho {d}?', f'{n} ⋮ {d}', [f'{n} ⋮̸ {d}', f'{d} ⋮ {n}', f'{n} + {d} ⋮ {d} và {n} ⋮̸ {d}'], f'Vì {n} = {d} · {n // d} nên {n} chia hết cho {d}.', 'easy')
    for a, m, k, ans in [(15, 5, 4, '60'), (24, 8, 3, '72'), (36, 9, 5, '180'), (42, 7, 6, '252')]:
        val = a * k
        g.q(f'Biết {a} ⋮ {m}. Hỏi {k} · {a} có chia hết cho {m} không và bằng bao nhiêu?', f'Có, bằng {val}', [f'Không, bằng {val}', f'Có, bằng {val + 1}', f'Không, bằng {val + m}'], f'{a} ⋮ {m} nên bội {k} · {a} = {val} cũng chia hết cho {m}.', 'medium')
    for a, b, m, is_div in [(30, 45, 15, True), (28, 49, 7, True), (50, 22, 10, False), (64, 40, 8, True)]:
        cor = f'({a} + {b}) ⋮ {m}' if is_div else f'({a} + {b}) ⋮̸ {m}'
        wrong = f'({a} + {b}) ⋮̸ {m}' if is_div else f'({a} + {b}) ⋮ {m}'
        g.q(f'Khẳng định nào đúng khi xét tổng {a} + {b} với số {m}?', cor, [wrong, f'{a} + {b} = {m}', f'{a} ⋮ {m} và {b} ⋮̸ {m}'], f'Ta có {a} {"⋮" if a % m == 0 else "⋮̸"} {m} và {b} {"⋮" if b % m == 0 else "⋮̸"} {m}; tổng bằng {a + b}, {"chia hết" if (a + b) % m == 0 else "không chia hết"} cho {m}.', 'medium')
    for n, d, q, r in [(47, 9, 5, 2), (65, 8, 8, 1), (123, 5, 24, 3), (234, 6, 39, 0)]:
        g.q(f'Thực hiện phép chia {n} cho {d} được thương {q} và số dư r. Khẳng định nào đúng?', f'{n} = {d} · {q} + {r}', [f'{n} = {d} · {q} + {r + 1}', f'{n} = {d} · ({q + 1}) + {r}', f'{n} = {d} · {q} + {r + 2}'], f'Trong phép chia có dư ta luôn viết {n} = {d} · {q} + {r} với 0 ≤ r < {d}.', 'medium')
    g.q('Nếu a ⋮ b và b ⋮ c (b, c khác 0) thì khẳng định nào luôn đúng?', 'a ⋮ c', ['c ⋮ a', 'a ⋮̸ c', 'b ⋮̸ a'], 'a = b · m và b = c · n nên a = c · (n · m), do đó a chia hết cho c.', 'hard')
    g.q('Trong các số sau, số nào là bội của 7?', '49', ['34', '45', '52'], '49 = 7 · 7 nên 49 là bội của 7; các số còn lại chia cho 7 đều dư khác 0.', 'easy')
    g.q('Trong các số sau, số nào là ước của 24?', '8', ['5', '9', '14'], '24 = 8 · 3 nên 8 là ước của 24.', 'easy')
    g.q('Nếu a là bội của b (b ≠ 0) thì điều gì đúng?', 'b là ước của a', ['a là ước của b', 'b là bội của a', 'a và b không có quan hệ'], 'a ⋮ b nghĩa là a là bội của b và b là ước của a.', 'easy')
    g.q('Khẳng định nào đúng về tính chất chia hết của một tổng?', 'Nếu mọi số hạng đều chia hết cho m thì tổng chia hết cho m', ['Nếu một số hạng chia hết cho m thì tổng chia hết cho m', 'Nếu tổng chia hết cho m thì mọi số hạng đều chia hết cho m', 'Tổng chia hết cho m khi có ít nhất một số hạng chia hết cho m'], 'Chỉ khi tất cả các số hạng cùng chia hết cho m mới kết luận được tổng chia hết cho m.', 'medium')
    register(g)

    # ---------------- Bài 9: Dấu hiệu chia hết ----------------
    g = Guide('toan-6-b09')
    g.s('Dấu hiệu chia hết cho 2 và 5', 'Các số có chữ số tận cùng là 0; 2; 4; 6; 8 thì chia hết cho 2. Các số có chữ số tận cùng là 0 hoặc 5 thì chia hết cho 5. Các số có chữ số tận cùng là 0 thì chia hết cho cả 2 và 5.')
    g.s('Dấu hiệu chia hết cho 3 và 9', 'Các số có tổng các chữ số chia hết cho 3 thì chia hết cho 3 và chỉ những số đó mới chia hết cho 3. Các số có tổng các chữ số chia hết cho 9 thì chia hết cho 9 và chỉ những số đó mới chia hết cho 9.')
    g.f('Dấu hiệu chia hết cho 2, 5', 'a ⋮ 2 ⇔ chữ số tận cùng ∈ {0; 2; 4; 6; 8}; a ⋮ 5 ⇔ chữ số tận cùng ∈ {0; 5}', 'a ⋮ 10 ⇔ chữ số tận cùng là 0.')
    g.f('Dấu hiệu chia hết cho 3, 9', 'a ⋮ 3 ⇔ tổng các chữ số của a ⋮ 3; a ⋮ 9 ⇔ tổng các chữ số của a ⋮ 9', 'Số chia hết cho 9 thì cũng chia hết cho 3.')
    g.m('Dùng chữ số tận cùng để xét chia hết cho 3 hoặc 9; phải dùng tổng các chữ số.')
    g.m('Cho rằng số chia hết cho 3 thì cũng chia hết cho 9; ví dụ 12 ⋮ 3 nhưng 12 ⋮̸ 9.')
    g.ex('Trong các số 345; 236; 450; 102, số nào chia hết cho cả 2 và 5?', 'Số chia hết cho cả 2 và 5 phải có chữ số tận cùng là 0, nên số 450 thỏa mãn.')
    g.ex('Số 273 có chia hết cho 3 không? Có chia hết cho 9 không?', 'Tổng các chữ số: 2 + 7 + 3 = 12. Vì 12 ⋮ 3 nên 273 ⋮ 3; vì 12 ⋮̸ 9 nên 273 ⋮̸ 9.')
    for d, correct, others in [
        (2, '126', ['125', '231', '417']),
        (5, '340', ['342', '348', '356']),
        (3, '417', ['124', '230', '512']),
        (9, '738', ['456', '372', '645']),
        (2, '508', ['509', '511', '513']),
        (5, '175', ['178', '182', '184']),
        (3, '261', ['125', '407', '520']),
        (9, '405', ['315', '225', '495']),
    ]:
        if d == 2:
            exp = f'Số chia hết cho 2 có chữ số tận cùng chẵn; {correct} có chữ số tận cùng là {correct[-1]} nên chia hết cho 2.'
        elif d == 5:
            exp = f'Số chia hết cho 5 có chữ số tận cùng là 0 hoặc 5; {correct} tận cùng là {correct[-1]}.'
        else:
            exp = f'Tổng các chữ số của {correct} là {sum(int(c) for c in correct)}; tổng này chia hết cho {d} nên {correct} chia hết cho {d}.'
        allnums = others + [correct]
        g.q(f'Trong các số {"; ".join(allnums)}, số nào chia hết cho {d}?', correct, others, exp, 'easy')
    for n, d, ans in [(348, 6, 'Có'), (450, 10, 'Có'), (732, 9, 'Không'), (111, 3, 'Có'), (204, 5, 'Không'), (990, 2, 'Có')]:
        cor = ans
        wrong = 'Không' if ans == 'Có' else 'Có'
        g.q(f'Số {n} có chia hết cho {d} không?', cor, [wrong, f'{n // 2}', f'{n + 1}'], f'{n} {"chia hết" if ans == "Có" else "không chia hết"} cho {d} theo dấu hiệu chia hết.', 'easy')
    for digits, d, missing in [('12*', 3, '0'), ('45*', 9, '0'), ('*34', 2, '1'), ('7*5', 5, '*5'), ('2*6', 3, '1')]:
        if missing in ('0', '1'):
            # only use questions with unique answer
            pass
    # Unique digit-finding questions
    fill = [
        ('1*5', 3, '1', ['2', '3', '4'], 'Tổng các chữ số 1 + * + 5 = 6 + *. Để chia hết cho 3, * phải là 0; 3; 6; 9. Trong bốn lựa chọn chỉ có 3 thỏa mãn.'),
        ('7*2', 9, '8', ['6', '7', '9'], 'Tổng các chữ số 7 + * + 2 = 9 + *. Để chia hết cho 9, * = 0 hoặc 9; trong các lựa chọn chỉ có 9 thỏa mãn.'),
        ('4*6', 3, '2', ['1', '3', '4'], 'Tổng các chữ số 4 + * + 6 = 10 + *. Cần 10 + * chia hết cho 3; trong các lựa chọn * = 2 cho tổng 12 ⋮ 3.'),
        ('*25', 9, '2', ['1', '3', '4'], 'Tổng các chữ số * + 2 + 5 = * + 7. Cần * + 7 chia hết cho 9; trong các lựa chọn * = 2 cho tổng 9.'),
        ('8*0', 3, '1', ['2', '3', '4'], 'Tổng các chữ số 8 + * + 0 = 8 + *. Cần 8 + * chia hết cho 3; trong các lựa chọn * = 1 cho tổng 9.'),
        ('5*4', 9, '9', ['7', '8', '6'], 'Tổng các chữ số 5 + * + 4 = 9 + *. Cần 9 + * chia hết cho 9; trong các lựa chọn * = 9 cho tổng 18.'),
    ]
    # last fill has star value 9 while correct digit to fill is 9; adjust options to avoid ambiguity: 5*4 with * = 9
    fill[-1] = ('5*4', 9, '9', ['7', '8', '6'], 'Tổng các chữ số 5 + * + 4 = 9 + *. Để tổng chia hết cho 9, * = 0 hoặc 9; trong các lựa chọn * = 9 cho tổng 18.')
    # Fix first fill: 1*5 sum 6+* divisible by 3: *=0,3,6,9; among options 2,3,4 only 3. correct digit '3', not '1'
    fill[0] = ('1*5', 3, '3', ['2', '4', '5'], 'Tổng các chữ số 1 + * + 5 = 6 + *. Để chia hết cho 3, * phải là 0; 3; 6; 9. Trong các lựa chọn chỉ có 3 thỏa mãn.')
    fill[1] = ('7*2', 9, '9', ['6', '7', '8'], 'Tổng các chữ số 7 + * + 2 = 9 + *. Để chia hết cho 9, * = 0 hoặc 9; trong các lựa chọn chỉ có 9 thỏa mãn.')
    fill[4] = ('8*0', 3, '1', ['2', '3', '5'], 'Tổng các chữ số 8 + * + 0 = 8 + *. Cần 8 + * chia hết cho 3; trong các lựa chọn * = 1 cho tổng 9.')
    fill[5] = ('5*4', 9, '9', ['7', '8', '6'], 'Tổng các chữ số 5 + * + 4 = 9 + *. Để tổng chia hết cho 9, * = 0 hoặc 9; trong các lựa chọn * = 9 cho tổng 18.')
    for pattern, d, ans, bad, exp in fill:
        g.q(f'Điền chữ số thích hợp vào dấu * trong số {pattern} để số đó chia hết cho {d}.', ans, bad, exp, 'medium')
    for n, d in [(240, 5), (315, 9), (672, 3), (124, 2), (500, 10)]:
        exp = f'{n} {"chia hết" if n % d == 0 else "không chia hết"} cho {d}; dấu hiệu chia hết cho biết nhanh kết luận này.'
        cor = 'Chia hết' if n % d == 0 else 'Không chia hết'
        wrong = 'Không chia hết' if n % d == 0 else 'Chia hết'
        g.q(f'Dùng dấu hiệu chia hết, hãy cho biết {n} có chia hết cho {d} không.', cor, [wrong, f'{n} : {d} = {n // d}', f'{n} ⋮ {d + 1}'], exp, 'easy')
    g.q('Số nào chia hết cho cả 2; 3; 5 và 9?', '270', ['135', '240', '375'], 'Số cần tìm có tận cùng 0 để chia hết cho 2 và 5; 270 có tổng chữ số 9 nên chia hết cho 3 và 9. Các số còn lại đều vi phạm ít nhất một dấu hiệu.', 'hard')
    g.q('Số tự nhiên nhỏ nhất có ba chữ số chia hết cho 2 và 5 là số nào?', '100', ['102', '105', '110'], 'Số chia hết cho cả 2 và 5 có tận cùng 0; số nhỏ nhất có ba chữ số tận cùng 0 là 100.', 'medium')
    g.q('Số tự nhiên nhỏ nhất có ba chữ số chia hết cho 9 là số nào?', '108', ['102', '105', '111'], 'Tổng các chữ số phải chia hết cho 9; số nhỏ nhất có ba chữ số là 100 (tổng 1), 101 (tổng 2), ..., 108 có tổng 9 ⋮ 9.', 'medium')
    g.q('Khẳng định nào đúng?', 'Mọi số chia hết cho 9 đều chia hết cho 3', ['Mọi số chia hết cho 3 đều chia hết cho 9', 'Số tận cùng là 3 thì chia hết cho 3', 'Số tận cùng là 5 thì chia hết cho 2'], 'Vì 9 = 3 · 3, số chia hết cho 9 thì chia hết cho 3; điều ngược lại không đúng (ví dụ 12 ⋮ 3 nhưng không ⋮ 9).', 'medium')
    g.q('Hiệu 4725 − 1278 có chia hết cho 9 không?', 'Có', ['Không', 'Chỉ chia hết cho 2', 'Chỉ chia hết cho 5'], '4725 có tổng chữ số 18 ⋮ 9; 1278 có tổng 18 ⋮ 9 nên hiệu chia hết cho 9. Thực tế 4725 − 1278 = 3447, tổng chữ số 18 ⋮ 9.', 'hard')
    register(g)

    # ---------------- Bài 10: Số nguyên tố ----------------
    g = Guide('toan-6-b10')
    g.s('Số nguyên tố và hợp số', 'Số nguyên tố là số tự nhiên lớn hơn 1, chỉ có hai ước là 1 và chính nó. Hợp số là số tự nhiên lớn hơn 1, có nhiều hơn hai ước. Số 0 và số 1 không phải số nguyên tố và cũng không phải hợp số.')
    g.s('Phân tích một số ra thừa số nguyên tố', 'Mỗi hợp số đều phân tích được ra tích các thừa số nguyên tố theo một cách duy nhất (không kể thứ tự). Ta thường chia lần lượt cho các số nguyên tố 2, 3, 5, 7, ... cho đến khi thương bằng 1.')
    g.f('Ước của số nguyên tố', 'p là số nguyên tố ⇔ p > 1 và các ước của p chỉ là 1 và p', 'Để kiểm tra p có nguyên tố không, chỉ cần thử chia cho các số nguyên tố có bình phương không vượt quá p.')
    g.f('Phân tích ra thừa số nguyên tố', 'a = p₁ᵏ¹ · p₂ᵏ² · ... · pₙᵏⁿ', 'Số ước của a là (k₁ + 1)(k₂ + 1)...(kₙ + 1).')
    g.m('Coi 1 là số nguyên tố; thực tế 1 chỉ có một ước nên không phải nguyên tố hay hợp số.')
    g.m('Coi số lẻ nào cũng là số nguyên tố; ví dụ 9; 15; 21 là hợp số.')
    g.ex('Trong các số 2; 7; 9; 15, số nào là số nguyên tố?', '2 chỉ có ước 1 và 2; 7 chỉ có ước 1 và 7 nên là số nguyên tố. Số 9 có ước 3, số 15 có ước 3 và 5 nên là hợp số.')
    g.ex('Phân tích 60 ra thừa số nguyên tố.', '60 = 2 · 30 = 2 · 2 · 15 = 2 · 2 · 3 · 5 = 2² · 3 · 5.')
    for n, ans, kind in [(11, 'Số nguyên tố', 'số nguyên tố'), (15, 'Hợp số', 'hợp số'), (23, 'Số nguyên tố', 'số nguyên tố'), (29, 'Số nguyên tố', 'số nguyên tố'), (39, 'Hợp số', 'hợp số'), (49, 'Hợp số', 'hợp số'), (1, 'Không phải nguyên tố cũng không phải hợp số', 'đặc biệt'), (0, 'Không phải nguyên tố cũng không phải hợp số', 'đặc biệt')]:
        wrongs = ['Số nguyên tố', 'Hợp số', 'Không phải nguyên tố cũng không phải hợp số']
        wrongs = [w for w in wrongs if w != ans]
        # need 3 wrongs; add numeric distractors if only 2 categories
        wrongs = wrongs + [f'{n} có đúng 3 ước', f'{n} là số chẵn nguyên tố'][:3 - len(wrongs)]
        exp = f'{n} là {kind}.' if kind != 'đặc biệt' else f'{n} không phải số nguyên tố và cũng không phải hợp số vì không lớn hơn 1.'
        g.q(f'Số {n} là số nguyên tố, hợp số hay không phải cả hai?', ans, wrongs, exp, 'easy')
    for n, facs, exp in [
        (18, '2 · 3²', '18 = 2 · 9 = 2 · 3²'),
        (24, '2³ · 3', '24 = 8 · 3 = 2³ · 3'),
        (36, '2² · 3²', '36 = 4 · 9 = 2² · 3²'),
        (45, '3² · 5', '45 = 9 · 5 = 3² · 5'),
        (50, '2 · 5²', '50 = 2 · 25 = 2 · 5²'),
        (72, '2³ · 3²', '72 = 8 · 9 = 2³ · 3²'),
        (84, '2² · 3 · 7', '84 = 4 · 21 = 2² · 3 · 7'),
    ]:
        wrong = [facs.replace('2', '3', 1), f'{n // 2} · 2', facs + ' · 1']
        wrong = [w for w in wrong if w != facs][:3]
        while len(wrong) < 3:
            wrong.append(str(n) + ' · 1')
        g.q(f'Phân tích số {n} ra thừa số nguyên tố được kết quả nào?', facs, wrong, exp, 'medium')
    for n, primes in [(10, '2 và 5'), (14, '2 và 7'), (21, '3 và 7'), (35, '5 và 7'), (22, '2 và 11')]:
        g.q(f'Phân tích {n} ra thừa số nguyên tố. Các thừa số nguyên tố là gì?', primes, ['2 và 3', '3 và 5', str(n) + ' và 1'], f'{n} = {" · ".join([str(int(x)) for x in [2, 3, 5, 7, 11, 13, 17, 19] if n % int(x) == 0][:2])}, nên các thừa số nguyên tố là {primes}.', 'medium')
    for p in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]:
        nums = [str(p * 2), str(p * 3), str(p), str(p * 5)]
        g.q(f'Trong các số {"; ".join(nums)}, số nào là số nguyên tố?', str(p), [str(p * 2), str(p * 3), str(p * 5)], f'{p} chỉ có hai ước là 1 và {p} nên là số nguyên tố; các số còn lại đều là hợp số.', 'easy')
    g.q('Số nguyên tố chẵn duy nhất là số nào?', '2', ['0', '4', '6'], 'Mọi số chẵn lớn hơn 2 đều chia hết cho 2 nên có thêm ước 2; chỉ có 2 là số chẵn nguyên tố.', 'medium')
    g.q('Có bao nhiêu số nguyên tố nhỏ hơn 20?', '8', ['7', '9', '10'], 'Các số nguyên tố nhỏ hơn 20 là 2; 3; 5; 7; 11; 13; 17; 19, có 8 số.', 'medium')
    g.q('Số 17 có bao nhiêu ước?', '2', ['1', '3', '4'], 'Vì 17 là số nguyên tố nên có đúng hai ước là 1 và 17.', 'easy')
    g.q('Số nào sau đây là hợp số?', '27', ['13', '19', '29'], '27 = 3 · 9 nên có ước 3 và 9, là hợp số; các số còn lại là số nguyên tố.', 'easy')
    for n in [16, 25, 36, 49]:
        root = int(n ** 0.5)
        g.q(f'Số {n} là hợp số vì nó chia hết cho số nào dưới đây?', str(root), [str(n - 1), str(root + 1), str(n)], f'{n} = {root} · {root} nên {n} có ước {root} khác 1 và chính nó.', 'easy')
    register(g)

    # ---------------- Bài 11: Ước chung. Ước chung lớn nhất ----------------
    g = Guide('toan-6-b11')
    g.s('Ước chung và ƯCLN', 'Ước chung của hai hay nhiều số là ước của tất cả các số đó. Ước chung lớn nhất (ƯCLN) của hai hay nhiều số là số lớn nhất trong tập hợp các ước chung. Hai số được gọi là nguyên tố cùng nhau nếu ƯCLN của chúng bằng 1.')
    g.s('Cách tìm ƯCLN', 'Muốn tìm ƯCLN của hai hay nhiều số lớn hơn 1, ta phân tích mỗi số ra thừa số nguyên tố, chọn ra các thừa số nguyên tố chung, lập tích các thừa số đó với số mũ nhỏ nhất. Ước chung của các số chính là ước của ƯCLN.')
    g.f('ƯCLN từ phân tích', 'a = 2³ · 3²; b = 2² · 3 · 5 ⇒ ƯCLN(a, b) = 2² · 3 = 12', 'Chọn thừa số chung, số mũ nhỏ nhất.')
    g.f('Rút gọn phân số', 'a/b = (a : ƯCLN(a, b)) / (b : ƯCLN(a, b))', 'b ≠ 0; được phân số tối giản.')
    g.m('Khi tìm ƯCLN lại chọn số mũ lớn nhất; phải chọn số mũ nhỏ nhất của các thừa số chung.')
    g.m('Cho rằng ƯCLN của hai số là tích hai số đó; ví dụ ƯCLN(12, 18) = 6 chứ không phải 216.')
    g.ex('Tìm ƯCLN(24, 36).', '24 = 2³ · 3; 36 = 2² · 3². Thừa số chung là 2 và 3, số mũ nhỏ nhất lần lượt là 2 và 1. Vậy ƯCLN(24, 36) = 2² · 3 = 12.')
    g.ex('Tìm ước chung lớn nhất của 18 và 30.', '18 = 2 · 3²; 30 = 2 · 3 · 5. ƯCLN(18, 30) = 2 · 3 = 6. Các ước chung là 1; 2; 3; 6.')
    for a, b, ans, exp in [
        (12, 18, '6', '12 = 2² · 3; 18 = 2 · 3² nên ƯCLN = 2 · 3 = 6.'),
        (24, 36, '12', '24 = 2³ · 3; 36 = 2² · 3² nên ƯCLN = 2² · 3 = 12.'),
        (15, 25, '5', '15 = 3 · 5; 25 = 5² nên ƯCLN = 5.'),
        (20, 30, '10', '20 = 2² · 5; 30 = 2 · 3 · 5 nên ƯCLN = 2 · 5 = 10.'),
        (16, 24, '8', '16 = 2⁴; 24 = 2³ · 3 nên ƯCLN = 2³ = 8.'),
        (28, 42, '14', '28 = 2² · 7; 42 = 2 · 3 · 7 nên ƯCLN = 2 · 7 = 14.'),
        (45, 60, '15', '45 = 3² · 5; 60 = 2² · 3 · 5 nên ƯCLN = 3 · 5 = 15.'),
        (36, 48, '12', '36 = 2² · 3²; 48 = 2⁴ · 3 nên ƯCLN = 2² · 3 = 12.'),
    ]:
        g.q(f'Tìm ƯCLN({a}, {b}).', ans, [str(a * b), str(a), str(b)], exp, 'medium')
    for a, b, ans, exp in [
        (8, 9, '1', 'ƯCLN(8, 9) = 1 vì 8 = 2³, 9 = 3² không có thừa số chung.'),
        (7, 15, '1', '7 là số nguyên tố, 15 = 3 · 5 nên ƯCLN = 1.'),
        (12, 25, '1', '12 = 2² · 3; 25 = 5² không có thừa số chung nên ƯCLN = 1.'),
        (5, 11, '1', '5 và 11 là hai số nguyên tố khác nhau nên ƯCLN = 1.'),
    ]:
        g.q(f'ƯCLN({a}, {b}) bằng bao nhiêu?', ans, [str(a), str(b), str(a * b)], exp, 'medium')
    for a, b, uc, wrongs in [
        (12, 18, '1; 2; 3; 6', ['1; 2; 3; 4; 6', '1; 2; 4; 8', '1; 3; 5']),
        (8, 12, '1; 2; 4', ['1; 2; 3; 4; 6', '1; 2; 4; 8', '1; 3; 5']),
        (15, 25, '1; 5', ['1; 2; 3; 4; 6', '1; 2; 4; 8', '1; 3; 5']),
        (16, 24, '1; 2; 4; 8', ['1; 2; 3; 4; 6', '1; 2; 3; 4; 8', '1; 3; 5']),
    ]:
        g.q(f'Tập hợp các ước chung của {a} và {b} là gì?', uc, wrongs, f'ƯCLN({a}, {b}) = {int(uc.split("; ")[-1])}, các ước chung là ước của ƯCLN đó: {uc}.', 'hard')
    for a, b, ans in [(12, 18, '6'), (20, 30, '10'), (16, 40, '8'), (45, 60, '15')]:
        g.q(f'Rút gọn phân số {a}/{b} bằng cách chia cả tử và mẫu cho ƯCLN của chúng.', f'{a // int(ans)}/{b // int(ans)}', [f'{a // 2}/{b // 2}', f'{a // int(ans) + 1}/{b // int(ans) + 1}', f'{a}/{b}'], f'ƯCLN({a}, {b}) = {ans}; chia cả tử và mẫu cho {ans} được {a // int(ans)}/{b // int(ans)}.', 'hard')
    g.q('Hai số được gọi là nguyên tố cùng nhau nếu điều gì xảy ra?', 'ƯCLN của chúng bằng 1', ['ƯCLN của chúng bằng 2', 'Chúng đều là số nguyên tố', 'Chúng có ước chung lớn hơn 1'], 'Định nghĩa hai số nguyên tố cùng nhau là hai số có ƯCLN bằng 1.', 'easy')
    g.q('Cách tìm ƯCLN của hai hay nhiều số lớn hơn 1 là gì?', 'Phân tích ra thừa số nguyên tố, chọn thừa số chung với số mũ nhỏ nhất', ['Phân tích ra thừa số nguyên tố, chọn tất cả các thừa số với số mũ lớn nhất', 'Lấy tích của các số đã cho', 'Lấy số lớn nhất trong các số đã cho'], 'Quy tắc: chọn các thừa số nguyên tố chung, mỗi thừa số lấy với số mũ nhỏ nhất.', 'medium')
    g.q('Một lớp có 24 học sinh nam và 18 học sinh nữ. Cô giáo muốn chia lớp thành các nhóm sao cho số nam và số nữ ở mỗi nhóm đều bằng nhau. Có thể chia nhiều nhất thành bao nhiêu nhóm?', '6 nhóm', ['4 nhóm', '8 nhóm', '12 nhóm'], 'Số nhóm nhiều nhất là ƯCLN(24, 18) = 6. Mỗi nhóm có 4 nam và 3 nữ.', 'hard')
    g.q('Có 48 quyển vở và 36 bút bi, chia đều vào các phần thưởng. Hỏi có thể chia được nhiều nhất bao nhiêu phần thưởng?', '12 phần thưởng', ['6 phần thưởng', '9 phần thưởng', '18 phần thưởng'], 'Số phần thưởng nhiều nhất là ƯCLN(48, 36) = 12.', 'hard')
    g.q('ƯCLN(10, 15, 30) bằng bao nhiêu?', '5', ['10', '15', '30'], 'Ước chung lớn nhất của 10; 15; 30 là 5 vì 5 chia hết cả ba số và không có số lớn hơn có tính chất này.', 'medium')
    g.q('Số nào là ước chung của 18 và 24?', '6', ['8', '9', '12'], '18 chia hết cho 6, 24 chia hết cho 6; các số còn lại không chia hết cả hai.', 'easy')
    register(g)

    # ---------------- Bài 12: Bội chung. Bội chung nhỏ nhất ----------------
    g = Guide('toan-6-b12')
    g.s('Bội chung và BCNN', 'Bội chung của hai hay nhiều số là bội của tất cả các số đó. Bội chung nhỏ nhất (BCNN) của hai hay nhiều số là số nhỏ nhất khác 0 trong tập hợp các bội chung. Mọi bội chung đều là bội của BCNN.')
    g.s('Cách tìm BCNN và quy đồng mẫu', 'Muốn tìm BCNN của hai hay nhiều số lớn hơn 1, ta phân tích mỗi số ra thừa số nguyên tố, chọn ra các thừa số nguyên tố chung và riêng, lập tích với số mũ lớn nhất. Muốn quy đồng mẫu các phân số, ta tìm BCNN của các mẫu.')
    g.f('BCNN từ phân tích', 'a = 2² · 3; b = 2 · 3² · 5 ⇒ BCNN(a, b) = 2² · 3² · 5 = 180', 'Chọn cả thừa số chung và riêng, số mũ lớn nhất.')
    g.f('Quy đồng mẫu số', 'a/m và b/n quy đồng theo mẫu chung M = BCNN(m, n)', 'M chia hết cho cả m và n.')
    g.m('Tìm BCNN lại chọn số mũ nhỏ nhất; phải chọn số mũ lớn nhất của mọi thừa số.')
    g.m('Cho rằng BCNN là tích các số đã cho; thực ra BCNN(6, 8) = 24 chứ không phải 48.')
    g.ex('Tìm BCNN(12, 18).', '12 = 2² · 3; 18 = 2 · 3². Chọn thừa số chung và riêng với số mũ lớn nhất: BCNN(12, 18) = 2² · 3² = 36.')
    g.ex('Tìm BCNN(8, 12).', '8 = 2³; 12 = 2² · 3. Vậy BCNN(8, 12) = 2³ · 3 = 24.')
    for a, b, ans, exp in [
        (12, 18, '36', '12 = 2² · 3; 18 = 2 · 3² nên BCNN = 2² · 3² = 36.'),
        (8, 12, '24', '8 = 2³; 12 = 2² · 3 nên BCNN = 2³ · 3 = 24.'),
        (6, 8, '24', '6 = 2 · 3; 8 = 2³ nên BCNN = 2³ · 3 = 24.'),
        (10, 15, '30', '10 = 2 · 5; 15 = 3 · 5 nên BCNN = 2 · 3 · 5 = 30.'),
        (9, 12, '36', '9 = 3²; 12 = 2² · 3 nên BCNN = 2² · 3² = 36.'),
        (15, 25, '75', '15 = 3 · 5; 25 = 5² nên BCNN = 3 · 5² = 75.'),
        (20, 30, '60', '20 = 2² · 5; 30 = 2 · 3 · 5 nên BCNN = 2² · 3 · 5 = 60.'),
        (14, 21, '42', '14 = 2 · 7; 21 = 3 · 7 nên BCNN = 2 · 3 · 7 = 42.'),
    ]:
        g.q(f'Tìm BCNN({a}, {b}).', ans, [str(a * b), str(a), str(b)], exp, 'medium')
    for a, b, ans in [(4, 6, '12'), (6, 10, '30'), (8, 10, '40'), (12, 16, '48'), (20, 25, '100')]:
        g.q(f'Bội chung nhỏ nhất của {a} và {b} bằng bao nhiêu?', ans, [str(a * b), str(int(ans) + a), str(int(ans) + b)], f'Phân tích ra thừa số nguyên tố rồi chọn thừa số chung và riêng với số mũ lớn nhất: BCNN({a}, {b}) = {ans}.', 'medium')
    for m, n, ans in [('1/4', '1/6', '12'), ('2/3', '5/6', '6'), ('3/8', '5/12', '24'), ('1/5', '3/10', '10')]:
        num = int(ans)
        g.q(f'Mẫu số chung nhỏ nhất của hai phân số {m} và {n} là bao nhiêu?', ans, [str(num * 2), str(num + 5), str(num * 3)], f'Mẫu số chung nhỏ nhất là BCNN của các mẫu, bằng {ans}.', 'medium')
    for a, b, ans, why in [
        (12, 18, '0; 36; 72; ...', 'Bội chung là bội của BCNN(12, 18) = 36.'),
        (4, 6, '0; 12; 24; ...', 'BCNN(4, 6) = 12 nên bội chung là 0; 12; 24; ...'),
        (5, 7, '0; 35; 70; ...', 'BCNN(5, 7) = 35 nên bội chung là 0; 35; 70; ...'),
    ]:
        g.q(f'Cho biết một số bội chung của {a} và {b}.', ans, ['1; 2; 3; ...', f'{a + b}; {a + b + 1}; ...', f'{a}; {a * 2}; {a * 3}; ...'], why, 'hard')
    g.q('BCNN(10, 15, 30) bằng bao nhiêu?', '30', ['10', '15', '60'], 'Vì 30 chia hết cho cả 10; 15 và 30 nên BCNN(10, 15, 30) = 30.', 'medium')
    g.q('Cách tìm BCNN của hai hay nhiều số lớn hơn 1 là gì?', 'Phân tích ra thừa số nguyên tố, chọn các thừa số chung và riêng với số mũ lớn nhất', ['Chọn các thừa số chung với số mũ nhỏ nhất', 'Lấy tích các số đã cho', 'Lấy số nhỏ nhất trong các số đã cho'], 'Quy tắc tìm BCNN: chọn thừa số nguyên tố chung và riêng, mỗi thừa số lấy với số mũ lớn nhất.', 'medium')
    g.q('Có một số quyển vở, nếu xếp thành từng bó 6 quyển, 8 quyển hoặc 10 quyển đều vừa đủ. Biết số vở trong khoảng từ 100 đến 200, hỏi có bao nhiêu quyển vở?', '120 quyển', ['80 quyển', '150 quyển', '180 quyển'], 'Số vở là bội chung của 6; 8; 10. BCNN(6, 8, 10) = 120. Trong khoảng 100 đến 200 chỉ có 120 thỏa mãn.', 'hard')
    g.q('Hai bạn An và Bình chạy quanh sân. An chạy một vòng hết 6 phút, Bình chạy một vòng hết 8 phút. Nếu hai bạn xuất phát cùng lúc thì sau bao lâu họ gặp nhau lần đầu tại vị trí xuất phát?', '24 phút', ['12 phút', '14 phút', '48 phút'], 'Thời gian gặp lại là BCNN(6, 8) = 24 phút.', 'hard')
    g.q('Số nào là bội chung của 4 và 6?', '24', ['10', '14', '18'], '24 chia hết cho cả 4 và 6; các số còn lại không chia hết cho cả hai.', 'easy')
    g.q('Mọi bội chung của hai số a và b đều là bội của số nào?', 'BCNN(a, b)', ['ƯCLN(a, b)', 'a + b', 'a · b'], 'Tập hợp bội chung của a và b chính là tập hợp các bội của BCNN(a, b).', 'medium')
    register(g)
