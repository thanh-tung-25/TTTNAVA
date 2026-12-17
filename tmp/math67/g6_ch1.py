from common import Guide, register

def register_all():
    # ---------------- Bài 1: Tập hợp ----------------
    g = Guide('toan-6-b01')
    g.s('Tập hợp và phần tử', 'Tập hợp là một nhóm các đối tượng được xác định rõ ràng. Mỗi đối tượng trong tập hợp gọi là một phần tử. Mỗi phần tử chỉ được liệt kê một lần, thứ tự liệt kê không ảnh hưởng đến tập hợp.')
    g.s('Kí hiệu và cách viết', 'Ta viết tập hợp bằng cách liệt kê các phần tử trong dấu ngoặc nhọn { }, ngăn cách bởi dấu chấm phẩy hoặc dấu phẩy. Kí hiệu a ∈ A nghĩa là a thuộc A; a ∉ A nghĩa là a không thuộc A; n(A) là số phần tử của tập hợp hữu hạn A.')
    g.f('Kí hiệu thuộc, không thuộc', 'a ∈ A; b ∉ A', 'Phần tử chỉ được tính một lần khi liệt kê tập hợp.')
    g.m('Liệt kê lặp một phần tử hai lần làm sai số phần tử của tập hợp.')
    g.m('Nhầm kí hiệu ∈ (phần tử thuộc tập hợp) với ⊂ (tập hợp con của tập hợp).')
    g.ex('Cho A = {2; 4; 6; 8}. Tập A có bao nhiêu phần tử?', 'Các phần tử được liệt kê là 2; 4; 6; 8 nên A có 4 phần tử.')
    g.ex('Viết tập hợp các số tự nhiên nhỏ hơn 5.', 'Các số tự nhiên nhỏ hơn 5 là 0; 1; 2; 3; 4. Vậy B = {0; 1; 2; 3; 4}.')
    sets = [
        ('A', ['2', '5', '8', '11'], '5', ['3', '7', '10']),
        ('B', ['a', 'c', 'e'], 'c', ['b', 'd', 'f']),
        ('C', ['10', '20', '30', '40', '50'], '30', ['15', '25', '45']),
        ('D', ['cam', 'táo', 'xoài'], 'táo', ['nho', 'dưa', 'ổi']),
    ]
    for name, elems, yes, no in sets:
        g.q(f'Cho tập hợp {name} = {{{"; ".join(elems)}}}. Phần tử nào sau đây thuộc {name}?', yes, no, f'{yes} có trong danh sách phần tử của {name}.', 'easy')
    neg_sets = [
        ('A', ['1', '3', '5', '7'], '9', ['1', '5', '7']),
        ('B', ['2', '4', '6', '8'], '3', ['2', '4', '8']),
        ('C', ['h', 'o', 'c'], 'm', ['h', 'o', 'c']),
        ('D', ['12', '24', '36'], '18', ['12', '24', '36']),
    ]
    for name, elems, noelem, yes in neg_sets:
        g.q(f'Cho {name} = {{{"; ".join(elems)}}}. Phần tử nào sau đây không thuộc {name}?', noelem, yes, f'{noelem} không có trong {name}.', 'easy')
    for vals, cnt in [(['2', '4', '6', '8', '10'], '5'), (['1', '3', '5'], '3'), (['a', 'b', 'c', 'd', 'e', 'f'], '6'), (['0'], '1')]:
        g.q(f'Tập hợp M = {{{"; ".join(vals)}}} có bao nhiêu phần tử?', cnt, [str(len(vals) + 1), str(len(vals) + 2), str(len(vals) + 3)], f'Đếm các phần tử khác nhau trong M được {cnt} phần tử.', 'easy')
    for n, c in [(4, '4'), (6, '6'), (8, '8'), (9, '9'), (12, '12')]:
        g.q(f'Cho A = {{x ∈ ℕ | x < {n}}}. Tập hợp A có bao nhiêu phần tử?', c, [str(n - 1), str(n + 1), str(n - 2)], f'Các số tự nhiên nhỏ hơn {n} là 0; 1; ...; {n - 1}, có {n} số.', 'medium')
    for n, ok in [(7, '6'), (9, '8'), (10, '7')]:
        g.q(f'Cho B = {{x ∈ ℕ | x < {n}}}. Số nào sau đây thuộc B?', ok, [str(n), str(n + 1), str(n + 2)], f'{ok} < {n} nên {ok} ∈ B; các số còn lại đều lớn hơn hoặc bằng {n}.', 'medium')
    g.q('Cách viết nào đúng cho tập hợp các số tự nhiên lớn hơn 2 và nhỏ hơn 6?', '{3; 4; 5}', ['{2; 3; 4; 5}', '{3; 4; 5; 6}', '{2; 3; 4; 5; 6}'], 'Các số tự nhiên lớn hơn 2, nhỏ hơn 6 là 3; 4; 5.', 'medium')
    g.q('Cách viết nào đúng cho tập hợp các số tự nhiên từ 1 đến 4 (kể cả hai đầu)?', '{1; 2; 3; 4}', ['{1; 2; 3}', '{2; 3; 4}', '{1; 2; 3; 4; 5}'], 'Từ 1 đến 4 gồm 1; 2; 3; 4.', 'easy')
    for word, cnt, wrong in [('TOAN', '4', ['3', '5', '6']), ('VIETNAM', '7', ['6', '8', '9']), ('HANOI', '5', ['4', '6', '7'])]:
        g.q(f'Tập hợp các chữ cái khác nhau trong từ "{word}" có bao nhiêu phần tử?', cnt, wrong, f'Liệt kê các chữ cái khác nhau trong "{word}" được {cnt} chữ cái.', 'medium')
    register(g)

    # ---------------- Bài 2: Cách ghi số tự nhiên ----------------
    g = Guide('toan-6-b02')
    g.s('Hệ thập phân và giá trị theo hàng', 'Trong hệ thập phân, cứ 10 đơn vị ở một hàng thì bằng 1 đơn vị ở hàng liền trước nó. Mỗi chữ số trong số tự nhiên có giá trị phụ thuộc vào vị trí (hàng nghìn, trăm, chục, đơn vị).')
    g.s('Số La Mã', 'Các chữ số La Mã thường dùng là I (1), V (5), X (10). Khi viết số La Mã, ta viết các kí hiệu theo thứ tự giá trị giảm dần; nếu kí hiệu nhỏ đứng trước kí hiệu lớn hơn thì ta trừ đi giá trị nhỏ đó.')
    g.f('Giá trị chữ số theo hàng', 'abcd = a × 1000 + b × 100 + c × 10 + d', 'a ≠ 0; các chữ số a, b, c, d trong hệ thập phân.')
    g.f('Chữ số La Mã', 'IV = 4; IX = 9; XIV = 14; XIX = 19', 'Các kí hiệu I, V, X đặt đúng quy tắc.')
    g.m('Giá trị của chữ số 7 trong 4729 là 7 chứ không phải 700: phải xét vị trí hàng trăm.')
    g.m('Viết số La Mã sai thứ tự, chẳng hạn viết 19 là IXX thay vì XIX.')
    g.ex('Trong số 4729, chữ số 7 có giá trị bao nhiêu?', 'Chữ số 7 nằm ở hàng trăm nên có giá trị 7 × 100 = 700.')
    g.ex('Số gồm 3 nghìn, 2 trăm, 0 chục, 5 đơn vị viết là số nào?', 'Viết lần lượt theo các hàng: 3 nghìn 2 trăm 0 chục 5 đơn vị = 3205.')
    for n, d, ans in [('4729', '7', '700'), ('5832', '8', '800'), ('2061', '6', '60'), ('9354', '9', '9000')]:
        g.q(f'Trong số {n}, chữ số {d} có giá trị là bao nhiêu?', ans, [d, str(int(ans) * 10), str(int(ans) + 10)], f'Chữ số {d} ở hàng tương ứng nên có giá trị {ans}.', 'easy')
    for a, b, c, d in [(3, 4, 0, 5), (5, 2, 7, 1), (8, 0, 6, 9), (2, 1, 5, 0)]:
        val = a * 1000 + b * 100 + c * 10 + d
        g.q(f'Giá trị của {a} nghìn + {b} trăm + {c} chục + {d} đơn vị là số nào?', str(val), [str(val + 100), str(val - 10), str(val * 10)], f'{a}·1000 + {b}·100 + {c}·10 + {d} = {val}.', 'easy')
    expanded = [
        ('3405', '3 × 1000 + 4 × 100 + 0 × 10 + 5', ['3 × 1000 + 4 × 100 + 5 × 10', '3 × 100 + 4 × 10 + 5', '3 × 10000 + 4 × 100 + 5']),
        ('2708', '2 × 1000 + 7 × 100 + 0 × 10 + 8', ['2 × 1000 + 7 × 100 + 8 × 10', '2 × 100 + 7 × 10 + 8', '2 × 1000 + 7 × 10 + 8']),
        ('5060', '5 × 1000 + 0 × 100 + 6 × 10 + 0', ['5 × 1000 + 6 × 100 + 0 × 10', '5 × 100 + 6 × 10', '5 × 1000 + 0 × 100 + 6 × 10 + 1']),
    ]
    for num, ok, bad in expanded:
        g.q(f'Số {num} được viết dưới dạng tổng các giá trị theo hàng là gì?', ok, bad, f'Tách {num} theo từng hàng được {ok}.', 'medium')
    for th, h, te, u in [(5, 2, 0, 7), (7, 0, 4, 3), (1, 8, 6, 2), (9, 5, 5, 0)]:
        val = th * 1000 + h * 100 + te * 10 + u
        g.q(f'Số gồm {th} nghìn, {h} trăm, {te} chục và {u} đơn vị là số nào?', str(val), [str(val + 10), str(val - 100), str(val + 1000)], f'Ghép theo các hàng: {th} nghìn {h} trăm {te} chục {u} đơn vị = {val}.', 'easy')
    roman = [('XIV', '14'), ('XIX', '19'), ('XXIV', '24'), ('XXIX', '29')]
    for r, v in roman:
        g.q(f'Số La Mã {r} có giá trị là bao nhiêu?', v, [str(int(v) + 1), str(int(v) - 1), str(int(v) + 5)], f'{r} viết thành {v}.', 'medium')
    roman2 = [('16', 'XVI'), ('18', 'XVIII'), ('21', 'XXI'), ('27', 'XXVII')]
    for v, r in roman2:
        g.q(f'Số {v} được viết bằng chữ số La Mã là gì?', r, [r.replace('X', 'V', 1), r + 'I', r[:-1]], f'{v} viết bằng chữ số La Mã là {r}.', 'medium')
    digits_cases = [
        ('2; 5; 7; 9', 'lớn nhất', '9752', ['9725', '9572', '2579']),
        ('2; 5; 7; 9', 'nhỏ nhất', '2579', ['2597', '2759', '9752']),
        ('1; 0; 6; 8', 'lớn nhất', '8610', ['8601', '8160', '6810']),
        ('1; 0; 6; 8', 'nhỏ nhất', '1068', ['1086', '1608', '0186']),
    ]
    for digs, kind, ans, bad in digits_cases:
        g.q(f'Dùng bốn chữ số {digs}, mỗi chữ số đúng một lần, số tự nhiên {kind} lập được là số nào?', ans, bad, f'Sắp xếp các chữ số theo thứ tự {"giảm" if kind == "lớn nhất" else "tăng"} dần được {ans}.', 'hard')
    g.q('Số tự nhiên nhỏ nhất có ba chữ số khác nhau là số nào?', '102', ['100', '120', '012'], 'Chữ số hàng trăm phải khác 0; chọn 1; hàng chục nhỏ nhất khác 1 là 0; hàng đơn vị là 2. Vậy 102.', 'hard')
    g.q('Số tự nhiên lớn nhất có ba chữ số khác nhau là số nào?', '987', ['999', '978', '897'], 'Dùng ba chữ số 9; 8; 7 theo thứ tự giảm dần được 987.', 'medium')
    register(g)

    # ---------------- Bài 3: Thứ tự trong tập hợp các số tự nhiên ----------------
    g = Guide('toan-6-b03')
    g.s('So sánh số tự nhiên', 'Trên tia số, điểm biểu diễn số nhỏ hơn nằm bên trái điểm biểu diễn số lớn hơn. Trong hai số tự nhiên khác nhau luôn có một số nhỏ hơn số kia.')
    g.s('Số liền trước, số liền sau', 'Hai số tự nhiên liên tiếp hơn kém nhau 1 đơn vị. Số liền sau của a là a + 1 (trừ trường hợp không có số lớn nhất); số liền trước của a (với a > 0) là a − 1. Số 0 không có số liền trước trong tập hợp số tự nhiên.')
    g.f('Liên hệ thứ tự', 'a < b ⇔ b > a', 'Trên tia số, a < b thì điểm a nằm bên trái điểm b.')
    g.f('Số liền trước, liền sau', 'a − 1 < a < a + 1', 'Số liền trước chỉ có khi a > 0.')
    g.m('Cho rằng mọi số tự nhiên đều có số liền trước; số 0 không có số liền trước trong ℕ.')
    g.m('Đếm số tự nhiên x thỏa a < x < b mà tính cả hai đầu a, b.')
    g.ex('Sắp xếp các số 42; 17; 99; 25 theo thứ tự tăng dần.', 'So sánh các số: 17 < 25 < 42 < 99. Vậy thứ tự tăng dần là 17; 25; 42; 99.')
    g.ex('Có bao nhiêu số tự nhiên x thỏa mãn 3 < x < 8?', 'Các số cần tìm là 4; 5; 6; 7 nên có 4 số.')
    for a, b in [(17, 25), (103, 98), (420, 402), (1000, 999)]:
        ans = f'{a} > {b}' if a > b else f'{a} < {b}'
        others = [f'{a} < {b}' if a > b else f'{a} > {b}', f'{a} = {b}', f'{b} > {a}' if a > b else f'{b} < {a}']
        # remove accidental duplicate / false confusion
        g.q(f'Khẳng định nào đúng khi so sánh {a} và {b}?', ans, others, f'So sánh hai số tự nhiên: {ans}.', 'easy')
    for nums, ans, wrong in [
        (['42', '17', '99', '25'], '17; 25; 42; 99', ['99; 42; 25; 17', '17; 42; 25; 99', '25; 17; 42; 99']),
        (['8', '15', '3', '10'], '3; 8; 10; 15', ['15; 10; 8; 3', '3; 10; 8; 15', '8; 3; 10; 15']),
        (['120', '102', '210', '201'], '102; 120; 201; 210', ['210; 201; 120; 102', '102; 201; 120; 210', '120; 102; 201; 210']),
        (['56', '65', '50', '60'], '50; 56; 60; 65', ['65; 60; 56; 50', '50; 60; 56; 65', '56; 50; 60; 65']),
    ]:
        g.q(f'Dãy nào sắp xếp các số {", ".join(nums)} theo thứ tự tăng dần?', ans, wrong, f'So sánh rồi sắp xếp tăng dần: {ans}.', 'easy')
    for lo, hi in [(3, 8), (5, 12), (10, 15), (20, 26)]:
        cnt = hi - lo - 1
        g.q(f'Có bao nhiêu số tự nhiên x thỏa mãn {lo} < x < {hi}?', str(cnt), [str(cnt + 1), str(cnt + 2), str(max(1, cnt - 1))], f'Các số từ {lo + 1} đến {hi - 1} có {hi - lo - 1} số.', 'medium')
    for lo, hi in [(2, 6), (4, 9), (1, 7), (0, 5)]:
        cnt = hi - lo + 1
        g.q(f'Có bao nhiêu số tự nhiên x thỏa mãn {lo} ≤ x ≤ {hi}?', str(cnt), [str(cnt - 1), str(cnt + 1), str(cnt + 2)], f'Các số từ {lo} đến {hi} có {hi} − {lo} + 1 = {cnt} số.', 'medium')
    for a in [499, 999, 1238, 5000]:
        g.q(f'Số liền sau của {a} là số nào?', str(a + 1), [str(a - 1), str(a + 2), str(a + 10)], f'Số liền sau hơn số đã cho 1 đơn vị: {a} + 1 = {a + 1}.', 'easy')
    for a in [501, 1000, 2450, 7000]:
        g.q(f'Số liền trước của {a} là số nào?', str(a - 1), [str(a + 1), str(a - 2), str(a - 10)], f'Số liền trước kém số đã cho 1 đơn vị: {a} − 1 = {a - 1}.', 'easy')
    g.q('Số tự nhiên nhỏ nhất có ba chữ số khác nhau là số nào?', '102', ['100', '120', '103'], 'Hàng trăm nhỏ nhất khác 0 là 1, hàng chục nhỏ nhất khác 1 là 0, hàng đơn vị là 2. Vậy 102.', 'medium')
    g.q('Số tự nhiên lớn nhất có ba chữ số khác nhau là số nào?', '987', ['999', '978', '897'], 'Chọn các chữ số lớn nhất khác nhau 9; 8; 7 theo thứ tự giảm dần được 987.', 'medium')
    g.q('Số tự nhiên nhỏ nhất có hai chữ số là số nào?', '10', ['11', '9', '0'], 'Số có hai chữ số nhỏ nhất có hàng chục là 1, hàng đơn vị là 0: số 10.', 'easy')
    g.q('Số 0 có số liền trước trong tập hợp số tự nhiên không?', 'Không có số liền trước', ['Là −1', 'Là 1', 'Là 0'], 'Số tự nhiên nhỏ nhất là 0 nên 0 không có số liền trước trong ℕ.', 'easy')
    g.q('Khẳng định nào đúng về hai số tự nhiên liên tiếp?', 'Hơn kém nhau 1 đơn vị', ['Hơn kém nhau 2 đơn vị', 'Luôn có một số chẵn và một số lẻ', 'Hiệu của chúng luôn là 0'], 'Hai số tự nhiên liên tiếp hơn kém nhau 1 đơn vị.', 'easy')
    g.q('Trên tia số, điểm biểu diễn số 7 nằm ở vị trí nào so với điểm biểu diễn số 4?', 'Bên phải', ['Bên trái', 'Trùng nhau', 'Không so sánh được'], '7 > 4 nên điểm biểu diễn 7 nằm bên phải điểm biểu diễn 4.', 'easy')
    g.q('Số nào sau đây thỏa mãn 14 < x < 17?', '16', ['14', '17', '18'], 'Các số tự nhiên lớn hơn 14, nhỏ hơn 17 là 15; 16; trong các lựa chọn chỉ có 16.', 'medium')
    register(g)

    # ---------------- Bài 4: Phép cộng và phép trừ số tự nhiên ----------------
    g = Guide('toan-6-b04')
    g.s('Phép cộng, phép trừ', 'Phép cộng hai số tự nhiên cho tổng; phép trừ a − b thực hiện được khi a ≥ b, cho hiệu. Số hạng + số hạng = tổng; số bị trừ − số trừ = hiệu.')
    g.s('Tính chất của phép cộng', 'Phép cộng có tính chất giao hoán (a + b = b + a), kết hợp ((a + b) + c = a + (b + c)) và cộng với 0 (a + 0 = a). Vận dụng các tính chất giúp tính nhẩm nhanh.')
    g.f('Quan hệ giữa các thành phần', 'a + b = c ⇒ a = c − b', 'Trong phép trừ a − b = c (a ≥ b) thì a = b + c.')
    g.f('Tính chất phép cộng', 'a + b = b + a; (a + b) + c = a + (b + c); a + 0 = a', 'Các số a, b, c là số tự nhiên.')
    g.m('Đặt tính sai hàng khi cộng, trừ các số có nhiều chữ số dẫn đến nhớ, mượn sai.')
    g.m('Khi tìm số hạng chưa biết lại lấy tổng cộng số hạng đã biết thay vì lấy tổng trừ đi.')
    g.ex('Tính 2 458 + 1 376.', '2 458 + 1 376 = 3 834. Đặt tính theo hàng, nhớ đúng sang hàng kế tiếp.')
    g.ex('Tìm x biết x + 137 = 500.', 'Muốn tìm số hạng chưa biết, lấy tổng trừ số hạng đã biết: x = 500 − 137 = 363.')
    sums = [(2458, 1376, 3834), (1250, 3765, 5015), (3087, 1295, 4382), (6789, 2222, 9011)]
    for a, b, c in sums:
        g.q(f'Tính {a} + {b}.', str(c), [str(c + 10), str(c - 10), str(c + 100)], f'Đặt tính theo hàng: {a} + {b} = {c}.', 'easy')
    diffs = [(5000, 1236, 3764), (7025, 2418, 4607), (9010, 5678, 3332), (6342, 1257, 5085)]
    for a, b, c in diffs:
        g.q(f'Tính {a} − {b}.', str(c), [str(c + 100), str(c - 100), str(c + 10)], f'Đặt tính rồi trừ theo hàng: {a} − {b} = {c}.', 'easy')
    for x, a, b in [(363, 137, 500), (245, 358, 603), (197, 486, 683), (528, 215, 743)]:
        g.q(f'Tìm số tự nhiên x biết x + {a} = {b}.', str(x), [str(b + a), str(a), str(x + 100)], f'Số hạng chưa biết x = {b} − {a} = {x}.', 'medium')
    for a, b, x in [(1250, 460, 790), (987, 120, 867), (3000, 1460, 1540), (6512, 2280, 4232)]:
        g.q(f'Tìm số trừ x biết {a} − x = {b}.', str(x), [str(a + b), str(x + 10), str(x + 100)], f'Số trừ x = {a} − {b} = {x}.', 'medium')
    for a, b in [(215, 138), (146, 207), (325, 119)]:
        c = a + b
        g.q(f'Một cửa hàng ngày đầu bán được {a} kg gạo, ngày thứ hai bán được {b} kg gạo. Cả hai ngày cửa hàng bán được bao nhiêu ki-lô-gam gạo?', f'{c} kg', [f'{a - b} kg', f'{c + 10} kg', f'{c - 10} kg'], f'Cộng số gạo hai ngày: {a} + {b} = {c} (kg).', 'medium')
    for a, b in [(480, 175), (326, 109), (725, 268)]:
        c = a - b
        g.q(f'Thư viện có {a} quyển sách, sau khi cho mượn {b} quyển thì còn lại bao nhiêu quyển?', f'{c} quyển', [f'{a + b} quyển', f'{c + 10} quyển', f'{c - 10} quyển'], f'Số sách còn lại: {a} − {b} = {c} (quyển).', 'easy')
    for a, b, c in [(47, 198, 53), (25, 137, 75), (68, 149, 32), (124, 89, 76)]:
        total = a + b + c
        g.q(f'Tính nhanh giá trị biểu thức {a} + {b} + {c}.', str(total), [str(total + 10), str(total - 10), str(total + 100)], f'Ghép hai số hợp lí rồi cộng: kết quả là {total}.', 'medium')
    register(g)

    # ---------------- Bài 5: Phép nhân và phép chia số tự nhiên ----------------
    g = Guide('toan-6-b05')
    g.s('Phép nhân, phép chia hết', 'Phép nhân a × b là tổng của b số hạng bằng a (hoặc a số hạng bằng b). Phép chia hết a : b = c khi a = b × c và b ≠ 0. Thừa số × thừa số = tích; số bị chia : số chia = thương.')
    g.s('Phép chia có dư và tính chất', 'Với hai số tự nhiên a, b (b ≠ 0) luôn có hai số q, r duy nhất sao cho a = b × q + r, trong đó 0 ≤ r < b. Phép nhân có tính chất giao hoán, kết hợp, nhân với 1 và phân phối đối với phép cộng.')
    g.f('Phép chia có dư', 'a = b × q + r; 0 ≤ r < b', 'b ≠ 0; q là thương, r là số dư.')
    g.f('Tính chất phân phối', 'a × (b + c) = a × b + a × c', 'Vận dụng để tính nhẩm nhanh.')
    g.m('Trong phép chia có dư, số dư phải nhỏ hơn số chia; không được để r ≥ b.')
    g.m('Tìm thừa số chưa biết bằng cách lấy tích nhân với thừa số đã biết là sai; phải lấy tích chia cho thừa số đã biết.')
    g.ex('Đặt tính rồi tính 1236 : 6.', '1236 : 6 = 206 vì 6 × 206 = 1236.')
    g.ex('Một thùng có 45 quả cam. Hỏi 8 thùng như thế có bao nhiêu quả cam?', 'Số cam là 45 × 8 = 360 (quả).')
    for a, b, p in [(125, 8, 1000), (236, 4, 944), (307, 6, 1842), (48, 25, 1200)]:
        g.q(f'Tính {a} × {b}.', str(p), [str(p + 10), str(p - 10), str(p + 100)], f'{a} × {b} = {p}.', 'easy')
    for a, b, q in [(1848, 8, 231), (1025, 5, 205), (3600, 12, 300), (2880, 9, 320)]:
        g.q(f'Tính {a} : {b}.', str(q), [str(q + 10), str(q - 10), str(q + 5)], f'Vì {b} × {q} = {a} nên {a} : {b} = {q}.', 'easy')
    for x, a, b in [(45, 12, 540), (36, 25, 900), (17, 14, 238), (64, 16, 1024)]:
        g.q(f'Tìm số tự nhiên x biết x × {a} = {b}.', str(x), [str(b * a if b * a < 100000 else b + a), str(b - a), str(x + 10)], f'Thừa số chưa biết x = {b} : {a} = {x}.', 'medium')
    for a, b, q, r in [(47, 6, 7, 5), (95, 8, 11, 7), (128, 9, 14, 2)]:
        g.q(f'Trong phép chia {a} cho {b}, số dư là bao nhiêu?', str(r), [str(q), str(b - r), str(r + 1)], f'{a} = {b} × {q} + {r} với 0 ≤ {r} < {b}, nên số dư là {r}.', 'medium')
    for a, b, q, r in [(135, 8, 16, 7), (207, 9, 23, 0)]:
        g.q(f'Trong phép chia {a} cho {b}, thương là bao nhiêu?', str(q), [str(q + 1), str(q - 1), str(r)], f'{a} = {b} × {q} + {r}, nên thương là {q}.', 'medium')
    for a, b in [(36, 6), (240, 8), (108, 9)]:
        g.q(f'Có {a} quả bóng xếp đều vào {b} chiếc hộp. Hỏi mỗi hộp có bao nhiêu quả bóng?', f'{a // b} quả', [f'{a // b + 2} quả', f'{a // b - 2} quả', f'{a * b} quả'], f'Mỗi hộp có {a} : {b} = {a // b} (quả bóng).', 'medium')
    for price, qty in [(12000, 5), (8500, 4), (15000, 6)]:
        total = price * qty
        g.q(f'Mỗi quyển vở giá {price} đồng. Mua {qty} quyển vở như thế hết bao nhiêu tiền?', f'{total} đồng', [f'{total + 10000} đồng', f'{total - 5000} đồng', f'{price + qty} đồng'], f'Số tiền là {price} × {qty} = {total} (đồng).', 'medium')
    for expr, ans in [('25 × 4 × 17', '1700'), ('125 × 8 × 3', '3000'), ('5 × 26 × 2', '260'), ('50 × 17 × 2', '1700')]:
        g.q(f'Tính nhanh {expr}.', ans, [str(int(ans) + 100), str(int(ans) - 100), str(int(ans) // 10)], f'Ghép các thừa số để được số tròn rồi nhân: kết quả là {ans}.', 'medium')
    # ensure distinct prompt for last duplicated result variant
    register(g)

    # ---------------- Bài 6: Luỹ thừa với số mũ tự nhiên ----------------
    g = Guide('toan-6-b06')
    g.s('Luỹ thừa', 'Luỹ thừa bậc n của a là tích của n thừa số bằng a. Trong aⁿ, a gọi là cơ số, n gọi là số mũ. Quy ước a¹ = a; a⁰ = 1 với a ≠ 0.')
    g.s('Nhân, chia hai luỹ thừa cùng cơ số', 'Khi nhân hai luỹ thừa cùng cơ số, ta giữ nguyên cơ số và cộng các số mũ. Khi chia hai luỹ thừa cùng cơ số khác 0, ta giữ nguyên cơ số và trừ các số mũ.')
    g.f('Định nghĩa luỹ thừa', 'aⁿ = a × a × ... × a (n thừa số)', 'a ∈ ℕ, n ∈ ℕ*; a¹ = a; a⁰ = 1 (a ≠ 0).')
    g.f('Nhân, chia cùng cơ số', 'aᵐ × aⁿ = aᵐ⁺ⁿ; aᵐ : aⁿ = aᵐ⁻ⁿ', 'a ≠ 0; m ≥ n khi chia.')
    g.m('Tính 2³ = 2 × 3 = 6 là sai; phải tính 2 × 2 × 2 = 8.')
    g.m('Khi nhân hai luỹ thừa cùng cơ số lại nhân các số mũ với nhau; phải cộng số mũ.')
    g.ex('Tính 2³.', '2³ = 2 × 2 × 2 = 8.')
    g.ex('Viết tích 3 × 3 × 3 × 3 dưới dạng một luỹ thừa.', 'Có 4 thừa số bằng 3 nên 3 × 3 × 3 × 3 = 3⁴.')
    for a, n, val in [(2, 3, 8), (3, 2, 9), (5, 2, 25), (4, 3, 64), (2, 5, 32), (10, 3, 1000)]:
        g.q(f'Tính {a}^{n}.', str(val), [str(a * n), str(val + a), str(val * a)], f'{a}^{n} = {" × ".join([str(a)] * n)} = {val}.', 'easy')
    for a, n, val in [(3, 4, 81), (2, 6, 64), (5, 3, 125), (7, 2, 49)]:
        prod = ' × '.join([str(a)] * n)
        g.q(f'Viết tích {prod} dưới dạng một luỹ thừa.', f'{a}^{n}', [f'{a * n}', f'{n}^{a}', f'{a}^{n + 1}'], f'Tích có {n} thừa số bằng {a} nên viết là {a}^{n}.', 'easy')
    for a, n in [(7, 5), (4, 3), (9, 2), (6, 4)]:
        g.q(f'Trong luỹ thừa {a}^{n}, cơ số là bao nhiêu?', str(a), [str(n), str(a * n), str(a + n)], f'Trong {a}^{n}, {a} là cơ số, {n} là số mũ.', 'easy')
    for a, n in [(7, 5), (4, 3), (9, 2), (6, 4)]:
        g.q(f'Trong luỹ thừa {a}^{n}, số mũ là bao nhiêu?', str(n), [str(a), str(a * n), str(a + n)], f'Trong {a}^{n}, số mũ là {n}.', 'easy')
    for a, m, n in [(2, 3, 4), (3, 2, 3), (5, 4, 2), (10, 2, 3)]:
        g.q(f'Viết kết quả phép tính {a}^{m} × {a}^{n} dưới dạng một luỹ thừa.', f'{a}^{m + n}', [f'{a}^{m * n}', f'{a * a}^{m + n}', f'{a}^{m - n if m > n else n - m}'], f'Giữ cơ số {a}, cộng số mũ: {m} + {n} = {m + n}, được {a}^{m + n}.', 'medium')
    for a, m, n in [(5, 7, 3), (2, 9, 4), (7, 5, 2), (10, 6, 2)]:
        g.q(f'Viết kết quả phép tính {a}^{m} : {a}^{n} dưới dạng một luỹ thừa.', f'{a}^{m - n}', [f'{a}^{m + n}', f'{a}^{m * n}', f'{a}^{m - n + 1}'], f'Giữ cơ số {a}, trừ số mũ: {m} − {n} = {m - n}, được {a}^{m - n}.', 'medium')
    for expr, ans in [('2³ + 3²', '17'), ('3² + 4²', '25'), ('5² − 2³', '17'), ('2⁴ + 3²', '25')]:
        g.q(f'Tính giá trị biểu thức {expr}.', ans, [str(int(ans) + 2), str(int(ans) - 2), str(int(ans) + 5)], f'Tính từng luỹ thừa rồi thực hiện phép cộng, trừ: kết quả {ans}.', 'medium')
    register(g)

    # ---------------- Bài 7: Thứ tự thực hiện các phép tính ----------------
    g = Guide('toan-6-b07')
    g.s('Quy tắc thực hiện phép tính', 'Đối với biểu thức không có ngoặc: thực hiện luỹ thừa trước, rồi đến nhân và chia (từ trái sang phải), cuối cùng đến cộng và trừ (từ trái sang phải).')
    g.s('Biểu thức có ngoặc', 'Nếu biểu thức có ngoặc, ta thực hiện trong ngoặc trước: ngoặc tròn ( ) rồi ngoặc vuông [ ], cuối cùng ngoặc nhọn { }. Trong mỗi ngoặc vẫn áp dụng đúng thứ tự các phép tính.')
    g.f('Thứ tự các phép tính', 'Ngoặc → luỹ thừa → nhân, chia → cộng, trừ', 'Nhân, chia cùng mức thực hiện từ trái sang phải; cộng, trừ cùng mức từ trái sang phải.')
    g.m('Tính 2 + 3 × 4 = 5 × 4 = 20 là sai; phải nhân trước: 3 × 4 = 12, rồi 2 + 12 = 14.')
    g.m('Bỏ qua dấu ngoặc hoặc tính lần lượt từ trái sang phải mà không xét mức độ ưu tiên.')
    g.ex('Tính 2 + 3 × 4.', 'Thực hiện nhân trước: 3 × 4 = 12; sau đó cộng: 2 + 12 = 14.')
    g.ex('Tính (12 − 4) : 2 + 5.', 'Trong ngoặc trước: 12 − 4 = 8; chia: 8 : 2 = 4; cộng: 4 + 5 = 9.')
    calc_cases = [
        ('2 + 3 × 4', 14, 'Nhân trước: 3 × 4 = 12; rồi cộng: 2 + 12 = 14.'),
        ('5 + 6 × 2', 17, 'Nhân trước: 6 × 2 = 12; rồi cộng: 5 + 12 = 17.'),
        ('7 × 3 − 5', 16, 'Nhân trước: 7 × 3 = 21; rồi trừ: 21 − 5 = 16.'),
        ('36 : 6 + 7', 13, 'Chia trước: 36 : 6 = 6; rồi cộng: 6 + 7 = 13.'),
        ('8 + 27 : 3', 17, 'Chia trước: 27 : 3 = 9; rồi cộng: 8 + 9 = 17.'),
        ('10 + 2² × 3', 22, 'Luỹ thừa: 2² = 4; nhân: 4 × 3 = 12; cộng: 10 + 12 = 22.'),
        ('3² + 4 × 2', 17, 'Luỹ thừa: 3² = 9; nhân: 4 × 2 = 8; cộng: 9 + 8 = 17.'),
        ('20 − 3 × 4', 8, 'Nhân trước: 3 × 4 = 12; trừ: 20 − 12 = 8.'),
    ]
    for expr, v, exp in calc_cases:
        g.q(f'Tính giá trị biểu thức {expr}.', str(v), [str(v + 2), str(v - 2), str(v + 10)], exp, 'easy')
    paren_cases = [
        ('(12 − 4) × 2', 16, 'Trong ngoặc: 12 − 4 = 8; nhân: 8 × 2 = 16.'),
        ('(5 + 7) : 3', 4, 'Trong ngoặc: 5 + 7 = 12; chia: 12 : 3 = 4.'),
        ('(18 + 6) : 4', 6, 'Trong ngoặc: 18 + 6 = 24; chia: 24 : 4 = 6.'),
        ('3 × (20 − 14)', 18, 'Trong ngoặc: 20 − 14 = 6; nhân: 3 × 6 = 18.'),
        ('(2 + 3)²', 25, 'Trong ngoặc: 2 + 3 = 5; bình phương: 5² = 25.'),
        ('(10 − 2)³', 512, 'Trong ngoặc: 10 − 2 = 8; lập phương: 8³ = 512.'),
        ('(6 + 4) × (9 − 5)', 40, 'Hai ngoặc: 6 + 4 = 10; 9 − 5 = 4; nhân: 10 × 4 = 40.'),
        ('7 + (9 − 3) × 2', 19, 'Trong ngoặc: 9 − 3 = 6; nhân: 6 × 2 = 12; cộng: 7 + 12 = 19.'),
    ]
    for expr, v, exp in paren_cases:
        g.q(f'Tính giá trị biểu thức {expr}.', str(v), [str(v + 3), str(v - 3), str(v * 2)], exp, 'medium')
    more_cases = [
        ('12 + 8 : 4 − 3', 11, 'Chia trước: 8 : 4 = 2; tính từ trái sang phải: 12 + 2 − 3 = 11.'),
        ('15 − 12 : 4 + 2', 14, 'Chia trước: 12 : 4 = 3; 15 − 3 + 2 = 14.'),
        ('24 : 3 : 2', 4, 'Cùng mức chia, thực hiện từ trái sang phải: 24 : 3 = 8; 8 : 2 = 4.'),
        ('18 − 2 × 3²', 0, 'Luỹ thừa: 3² = 9; nhân: 2 × 9 = 18; trừ: 18 − 18 = 0.'),
        ('40 − (5 + 3) × 2', 24, 'Ngoặc: 5 + 3 = 8; nhân: 8 × 2 = 16; trừ: 40 − 16 = 24.'),
        ('100 : (25 × 2) + 3', 5, 'Ngoặc: 25 × 2 = 50; chia: 100 : 50 = 2; cộng: 2 + 3 = 5.'),
        ('5 × [12 − (4 + 2)]', 30, 'Trong ngoặc tròn: 4 + 2 = 6; ngoặc vuông: 12 − 6 = 6; nhân: 5 × 6 = 30.'),
        ('(3 + 2)² − 4 × 3', 13, 'Ngoặc: 3 + 2 = 5; bình phương: 25; nhân: 4 × 3 = 12; trừ: 25 − 12 = 13.'),
        ('2 × (3 + 4) + 5²', 39, 'Ngoặc: 7; nhân: 14; luỹ thừa: 25; cộng: 39.'),
        ('90 : 3² + 7', 17, 'Luỹ thừa: 3² = 9; chia: 90 : 9 = 10; cộng: 10 + 7 = 17.'),
    ]
    for expr, v, exp in more_cases:
        g.q(f'Tính giá trị biểu thức {expr}.', str(v), [str(v + 1), str(v - 1), str(v + 5)], exp, 'medium')
    register(g)
