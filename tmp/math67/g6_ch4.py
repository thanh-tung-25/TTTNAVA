from common import Guide, register

def nwrong(ans):
    return [str(ans + 1), str(ans - 1), str(ans + 2)]

def register_all():
    # ---------------- Bài 18: Hình tam giác đều. Hình vuông. Hình lục giác đều ----------------
    g = Guide('toan-6-b18')
    g.s('Tam giác đều', 'Tam giác đều là tam giác có ba cạnh bằng nhau và ba góc bằng nhau, mỗi góc bằng 60°. Tam giác đều có ba trục đối xứng. Chu vi tam giác đều cạnh a là 3a.')
    g.s('Hình vuông và hình lục giác đều', 'Hình vuông có bốn cạnh bằng nhau, bốn góc vuông (bằng 90°), hai đường chéo bằng nhau, vuông góc với nhau và cắt nhau tại trung điểm mỗi đường. Hình lục giác đều có sáu cạnh bằng nhau, sáu góc bằng nhau (bằng 120°), sáu trục đối xứng; nối tâm với sáu đỉnh được sáu tam giác đều.')
    g.f('Chu vi các hình đều', 'Tam giác đều: C = 3a; hình vuông: C = 4a; lục giác đều: C = 6a', 'a là độ dài cạnh của hình.')
    g.f('Góc của hình đều', 'Tam giác đều: mỗi góc 60°; lục giác đều: mỗi góc 120°', 'Hình vuông có 4 góc vuông, mỗi góc 90°.')
    g.m('Cho rằng tam giác đều chỉ có hai cạnh bằng nhau; tam giác đều phải có ba cạnh bằng nhau.')
    g.m('Nghĩ rằng hình lục giác đều có sáu góc không bằng nhau; sáu góc của lục giác đều đều bằng 120°.')
    g.ex('Một tam giác đều có cạnh 7 cm. Tính chu vi của tam giác đó.', 'Chu vi tam giác đều cạnh 7 cm là 3 · 7 = 21 (cm).')
    g.ex('Một hình vuông có cạnh 9 cm. Tính chu vi hình vuông đó.', 'Chu vi hình vuông cạnh 9 cm là 4 · 9 = 36 (cm).')
    g.q('Tam giác đều có đặc điểm nào về các cạnh?', 'Ba cạnh bằng nhau', ['Hai cạnh bằng nhau', 'Bốn cạnh bằng nhau', 'Không có hai cạnh nào bằng nhau'], 'Tam giác đều có ba cạnh bằng nhau.', 'easy')
    g.q('Mỗi góc của tam giác đều bằng bao nhiêu độ?', '60°', ['45°', '90°', '120°'], 'Ba góc của tam giác đều bằng nhau và tổng bằng 180°, nên mỗi góc bằng 60°.', 'easy')
    g.q('Hình vuông có bao nhiêu góc vuông?', '4', ['2', '3', '6'], 'Hình vuông có bốn góc, tất cả đều là góc vuông.', 'easy')
    g.q('Mỗi góc của hình lục giác đều bằng bao nhiêu độ?', '120°', ['60°', '90°', '108°'], 'Hình lục giác đều có sáu góc bằng nhau; tổng sáu góc là 720°, mỗi góc bằng 120°.', 'medium')
    g.q('Hình lục giác đều có bao nhiêu cạnh?', '6', ['4', '5', '8'], 'Hình lục giác là đa giác có sáu cạnh; hình lục giác đều có sáu cạnh bằng nhau.', 'easy')
    g.q('Hình nào có bốn cạnh bằng nhau và bốn góc vuông?', 'Hình vuông', ['Hình chữ nhật', 'Hình thoi', 'Hình bình hành'], 'Hình vuông có bốn cạnh bằng nhau và bốn góc vuông; hình chữ nhật có bốn góc vuông nhưng không bắt buộc bốn cạnh bằng nhau.', 'easy')
    g.q('Hình nào có ba cạnh bằng nhau?', 'Tam giác đều', ['Tam giác vuông', 'Hình vuông', 'Hình thoi'], 'Tam giác đều là tam giác có ba cạnh bằng nhau.', 'easy')
    g.q('Hình nào có sáu cạnh bằng nhau và sáu góc bằng nhau?', 'Hình lục giác đều', ['Hình ngũ giác đều', 'Hình vuông', 'Hình thoi'], 'Hình lục giác đều có sáu cạnh bằng nhau và sáu góc bằng nhau.', 'easy')
    g.q('Nối tâm của một hình lục giác đều với sáu đỉnh, ta được bao nhiêu tam giác đều?', '6', ['3', '4', '12'], 'Sáu tam giác tạo thành đều là tam giác đều và có chung đỉnh tại tâm.', 'medium')
    g.q('Tam giác đều có bao nhiêu trục đối xứng?', '3', ['1', '2', '6'], 'Trong tam giác đều, mỗi đường thẳng đi qua một đỉnh và trung điểm cạnh đối diện là một trục đối xứng, có 3 trục.', 'medium')
    g.q('Hình vuông có bao nhiêu trục đối xứng?', '4', ['2', '3', '6'], 'Hình vuông có hai đường chéo và hai đường thẳng đi qua trung điểm các cặp cạnh đối diện làm trục đối xứng: 4 trục.', 'medium')
    g.q('Hình lục giác đều có bao nhiêu trục đối xứng?', '6', ['3', '4', '8'], 'Hình lục giác đều có 6 trục đối xứng: 3 đường thẳng qua các cặp đỉnh đối diện và 3 đường thẳng qua trung điểm các cặp cạnh đối diện.', 'hard')
    g.q('Hai đường chéo của hình vuông có tính chất nào?', 'Bằng nhau, vuông góc với nhau và cắt nhau tại trung điểm mỗi đường', ['Bằng nhau và không vuông góc', 'Vuông góc nhưng không bằng nhau', 'Không cắt nhau'], 'Trong hình vuông, hai đường chéo bằng nhau, vuông góc với nhau và cắt nhau tại trung điểm mỗi đường.', 'medium')
    g.q('Hình lục giác đều có bao nhiêu đường chéo nối hai đỉnh đối diện?', '3', ['2', '4', '6'], 'Có 6 đỉnh tạo thành 3 cặp đỉnh đối diện, nên có 3 đường chéo chính nối các cặp đỉnh đối diện.', 'medium')
    for side, shape, mult in [(7, 'tam giác đều', 3), (9, 'hình vuông', 4), (5, 'hình lục giác đều', 6), (11, 'tam giác đều', 3), (8, 'hình vuông', 4), (6, 'hình lục giác đều', 6)]:
        ans = side * mult
        g.q(f'Một {shape} có độ dài cạnh là {side} cm. Chu vi của hình đó là bao nhiêu?', f'{ans} cm', [f'{ans + 1} cm', f'{ans - 1} cm', f'{ans + side} cm'], f'Chu vi {shape} cạnh {side} cm là {mult} · {side} = {ans} (cm).', 'easy')
    for per, mult, shape in [(24, 3, 'tam giác đều'), (36, 4, 'hình vuông'), (42, 6, 'hình lục giác đều'), (27, 3, 'tam giác đều'), (48, 6, 'hình lục giác đều'), (64, 4, 'hình vuông')]:
        ans = per // mult
        g.q(f'Một {shape} có chu vi {per} cm. Độ dài mỗi cạnh của hình đó là bao nhiêu?', f'{ans} cm', [f'{ans + 1} cm', f'{ans - 1} cm', f'{ans + 2} cm'], f'Vì chu vi bằng số cạnh nhân độ dài cạnh, cạnh dài {per} : {mult} = {ans} (cm).', 'medium')
    g.q('Khẳng định nào đúng về tam giác đều?', 'Ba góc bằng nhau và mỗi góc bằng 60°', ['Ba góc bằng nhau và mỗi góc bằng 90°', 'Chỉ có hai góc bằng nhau', 'Tổng ba góc bằng 90°'], 'Tam giác đều có ba góc bằng nhau và tổng ba góc bằng 180°, nên mỗi góc bằng 60°.', 'easy')
    g.q('Khẳng định nào đúng về hình lục giác đều?', 'Sáu cạnh bằng nhau và sáu góc bằng nhau', ['Sáu cạnh bằng nhau nhưng sáu góc không bằng nhau', 'Bốn cạnh bằng nhau và bốn góc vuông', 'Sáu góc đều là góc vuông'], 'Theo định nghĩa, hình lục giác đều có sáu cạnh bằng nhau và sáu góc bằng nhau.', 'easy')
    g.q('Trong hình vuông, giao điểm của hai đường chéo là gì?', 'Trung điểm của mỗi đường chéo', ['Một đỉnh của hình vuông', 'Trung điểm của một cạnh', 'Điểm nằm ngoài hình vuông'], 'Hai đường chéo hình vuông cắt nhau tại trung điểm của mỗi đường.', 'easy')
    register(g)

    # ---------------- Bài 19: Hình chữ nhật. Hình thoi. Hình bình hành. Hình thang cân ----------------
    g = Guide('toan-6-b19')
    g.s('Hình chữ nhật và hình bình hành', 'Hình chữ nhật có bốn góc vuông, các cạnh đối song song và bằng nhau, hai đường chéo bằng nhau và cắt nhau tại trung điểm mỗi đường. Hình bình hành có các cạnh đối song song và bằng nhau, các góc đối bằng nhau, hai đường chéo cắt nhau tại trung điểm mỗi đường.')
    g.s('Hình thoi và hình thang cân', 'Hình thoi có bốn cạnh bằng nhau, các cạnh đối song song, các góc đối bằng nhau, hai đường chéo vuông góc với nhau và cắt nhau tại trung điểm mỗi đường. Hình thang cân có hai cạnh đáy song song, hai cạnh bên bằng nhau, hai góc kề một đáy bằng nhau và hai đường chéo bằng nhau.')
    g.f('Các góc đối và đường chéo', 'Hình bình hành, hình chữ nhật, hình thoi: hai đường chéo cắt nhau tại trung điểm mỗi đường', 'Hình chữ nhật có hai đường chéo bằng nhau; hình thoi có hai đường chéo vuông góc.')
    g.f('Hình thang cân', 'Hai cạnh bên bằng nhau; hai góc kề một đáy bằng nhau; hai đường chéo bằng nhau', 'Hai cạnh đáy song song với nhau.')
    g.m('Cho rằng hình thoi là hình vuông; chỉ khi hình thoi có thêm một góc vuông mới là hình vuông.')
    g.m('Nghĩ hình bình hành có hai đường chéo bằng nhau; điều đó chỉ đặc trưng cho hình chữ nhật (và hình vuông).')
    g.ex('Hình bình hành ABCD có góc A bằng 70°. Tính góc C.', 'Trong hình bình hành, hai góc đối bằng nhau nên góc C bằng góc A và bằng 70°.')
    g.ex('Một hình thang cân có đáy lớn 12 cm, đáy nhỏ 8 cm, hai cạnh bên mỗi cạnh 5 cm. Tính chu vi hình thang cân đó.', 'Chu vi bằng tổng bốn cạnh: 12 + 8 + 5 + 5 = 30 (cm).')
    g.q('Hình chữ nhật có đặc điểm nào sau đây?', 'Bốn góc vuông', ['Bốn cạnh bằng nhau', 'Hai đường chéo vuông góc với nhau', 'Chỉ có hai góc vuông'], 'Hình chữ nhật có bốn góc vuông; bốn cạnh bằng nhau là đặc điểm của hình vuông.', 'easy')
    g.q('Trong hình bình hành, hai góc đối có tính chất gì?', 'Bằng nhau', ['Bù nhau và tổng bằng 180°', 'Không có quan hệ', 'Đều là góc vuông'], 'Hình bình hành có các góc đối bằng nhau.', 'easy')
    g.q('Hình thoi có đặc điểm nào về bốn cạnh?', 'Bốn cạnh bằng nhau', ['Hai cạnh đối không bằng nhau', 'Chỉ có một cặp cạnh bằng nhau', 'Bốn cạnh bằng nhau và bốn góc vuông'], 'Hình thoi có bốn cạnh bằng nhau; bốn góc vuông là đặc điểm thêm của hình vuông.', 'easy')
    g.q('Hai đường chéo của hình thoi có tính chất gì?', 'Vuông góc với nhau và cắt nhau tại trung điểm mỗi đường', ['Bằng nhau và vuông góc', 'Bằng nhau và không vuông góc', 'Không cắt nhau'], 'Trong hình thoi, hai đường chéo vuông góc với nhau và cắt nhau tại trung điểm mỗi đường; chúng không bắt buộc bằng nhau.', 'medium')
    g.q('Hình thang cân có đặc điểm nào về hai cạnh bên?', 'Bằng nhau', ['Song song với nhau', 'Vuông góc với nhau', 'Không có quan hệ'], 'Hình thang cân có hai cạnh bên bằng nhau.', 'easy')
    g.q('Trong hình thang cân, hai góc kề một đáy có tính chất gì?', 'Bằng nhau', ['Bù nhau', 'Đều là góc nhọn', 'Không bằng nhau'], 'Hình thang cân có hai góc kề một đáy bằng nhau.', 'medium')
    g.q('Hai đường chéo của hình thang cân có tính chất gì?', 'Bằng nhau', ['Vuông góc với nhau', 'Song song với nhau', 'Không cắt nhau'], 'Hình thang cân có hai đường chéo bằng nhau.', 'medium')
    g.q('Hai đường chéo của hình bình hành có tính chất gì?', 'Cắt nhau tại trung điểm mỗi đường', ['Bằng nhau', 'Vuông góc với nhau', 'Không cắt nhau'], 'Trong hình bình hành, hai đường chéo cắt nhau tại trung điểm mỗi đường.', 'easy')
    g.q('Hình nào có bốn góc vuông và hai đường chéo bằng nhau?', 'Hình chữ nhật', ['Hình thoi', 'Hình bình hành', 'Hình thang cân'], 'Hình chữ nhật có bốn góc vuông và hai đường chéo bằng nhau; hình thoi có đường chéo vuông góc nhưng không bắt buộc bằng nhau.', 'easy')
    g.q('Hình nào có bốn cạnh bằng nhau nhưng không bắt buộc có góc vuông?', 'Hình thoi', ['Hình chữ nhật', 'Hình thang cân', 'Hình bình hành'], 'Hình thoi có bốn cạnh bằng nhau; nếu có thêm một góc vuông thì trở thành hình vuông.', 'easy')
    g.q('Hình thang cân có bao nhiêu trục đối xứng?', '1', ['2', '3', '4'], 'Đường thẳng đi qua trung điểm hai đáy là trục đối xứng duy nhất của hình thang cân.', 'medium')
    g.q('Hình chữ nhật không phải hình vuông có bao nhiêu trục đối xứng?', '2', ['1', '3', '4'], 'Hai đường thẳng đi qua trung điểm các cặp cạnh đối diện là hai trục đối xứng của hình chữ nhật không phải hình vuông.', 'medium')
    g.q('Hình thoi không phải hình vuông có bao nhiêu trục đối xứng?', '2', ['1', '3', '4'], 'Hai đường chéo của hình thoi là hai trục đối xứng (khi không phải hình vuông).', 'medium')
    for angle in [65, 75, 110, 40]:
        g.q(f'Hình bình hành ABCD có góc A bằng {angle}°. Góc C (đối diện góc A) bằng bao nhiêu độ?', f'{angle}°', [f'{180 - angle}°', f'{angle + 10}°', f'{angle + 20}°'], 'Hai góc đối của hình bình hành bằng nhau nên góc C bằng góc A.', 'medium')
    for angle in [60, 70, 55, 80]:
        g.q(f'Hình thang cân ABCD có góc ở đáy lớn bằng {angle}°. Góc kề bên còn lại tại đáy lớn bằng bao nhiêu độ?', f'{angle}°', [f'{180 - angle}°', f'{90 - angle}°', f'{angle + 10}°'], 'Hai góc kề một đáy của hình thang cân bằng nhau.', 'medium')
    for a, b, c in [(12, 8, 5), (15, 9, 6), (10, 6, 4)]:
        per = a + b + 2 * c
        g.q(f'Một hình thang cân có đáy lớn {a} cm, đáy nhỏ {b} cm và mỗi cạnh bên {c} cm. Chu vi của hình thang cân là bao nhiêu?', f'{per} cm', [f'{per + 1} cm', f'{per - 1} cm', f'{a + b + c} cm'], f'Chu vi = {a} + {b} + {c} + {c} = {per} (cm).', 'medium')
    for a, b in [(10, 6), (12, 8), (15, 9), (14, 7)]:
        per = 2 * (a + b)
        g.q(f'Hình bình hành có hai cạnh liên tiếp dài {a} cm và {b} cm. Chu vi hình bình hành là bao nhiêu?', f'{per} cm', [f'{per + 2} cm', f'{per - 2} cm', f'{a + b} cm'], f'Chu vi hình bình hành = 2 · ({a} + {b}) = {per} (cm).', 'medium')
    for side in [6, 8, 9, 12]:
        g.q(f'Một hình thoi có cạnh dài {side} cm. Chu vi của hình thoi là bao nhiêu?', f'{side * 4} cm', [f'{side * 4 + 2} cm', f'{side * 4 - 2} cm', f'{side + 4} cm'], f'Chu vi hình thoi = {side} · 4 = {side * 4} (cm).', 'easy')
    g.q('Trong hình bình hành ABCD, cạnh AB bằng cạnh nào?', 'CD', ['BC', 'AD', 'AC'], 'Các cạnh đối của hình bình hành bằng nhau nên AB = CD.', 'easy')
    g.q('Trong hình thang cân ABCD có AB // CD, hai góc nào bằng nhau?', 'Góc A và góc B', ['Góc A và góc C', 'Góc A và góc D', 'Góc C và góc D'], 'Hai góc kề đáy lớn AB của hình thang cân bằng nhau: góc A = góc B.', 'medium')
    g.q('Khẳng định nào đúng?', 'Hình vuông là một hình chữ nhật và cũng là một hình thoi', ['Hình thoi nào cũng là hình vuông', 'Hình chữ nhật nào cũng là hình thoi', 'Hình bình hành nào cũng có bốn góc vuông'], 'Hình vuông có bốn góc vuông nên là hình chữ nhật; có bốn cạnh bằng nhau nên là hình thoi.', 'hard')
    g.q('Tứ giác nào có hai cạnh đối song song và hai cạnh bên bằng nhau?', 'Hình thang cân', ['Hình bình hành', 'Hình thoi', 'Hình chữ nhật'], 'Hình thang cân có hai đáy song song và hai cạnh bên bằng nhau.', 'medium')
    register(g)

    # ---------------- Bài 20: Chu vi và diện tích của một số tứ giác đã học ----------------
    g = Guide('toan-6-b20')
    g.s('Chu vi, diện tích hình chữ nhật và hình vuông', 'Hình chữ nhật có chiều dài a, chiều rộng b: chu vi C = 2(a + b), diện tích S = a · b. Hình vuông có cạnh a: chu vi C = 4a, diện tích S = a². Đơn vị diện tích thường dùng là cm², m².')
    g.s('Chu vi, diện tích hình bình hành, hình thoi, hình thang cân', 'Hình bình hành có hai cạnh a, b và chiều cao h ứng với cạnh a: C = 2(a + b), S = a · h. Hình thoi có cạnh a và hai đường chéo m, n: C = 4a, S = (m · n)/2. Hình thang cân có hai đáy a, b, hai cạnh bên c, chiều cao h: C = a + b + 2c, S = (a + b) · h / 2.')
    g.f('Diện tích các tứ giác đã học', 'S_chữ nhật = a · b; S_vuông = a²; S_bình hành = a · h; S_thoi = m · n / 2; S_thang cân = (a + b) · h / 2', 'h là chiều cao; m, n là độ dài hai đường chéo; a, b là hai đáy của hình thang.')
    g.f('Chu vi các tứ giác đã học', 'C_chữ nhật = 2(a + b); C_vuông = 4a; C_bình hành = 2(a + b); C_thoi = 4a; C_thang cân = a + b + 2c', 'Chu vi là tổng độ dài các cạnh của hình.')
    g.m('Tính diện tích hình thoi bằng tích hai đường chéo; công thức đúng là nửa tích hai đường chéo.')
    g.m('Tính diện tích hình thang cân bằng tổng hai đáy nhân chiều cao mà quên chia 2; công thức đúng có chia 2.')
    g.ex('Một hình chữ nhật có chiều dài 8 cm, chiều rộng 5 cm. Tính chu vi và diện tích.', 'Chu vi = 2 · (8 + 5) = 26 (cm). Diện tích = 8 · 5 = 40 (cm²).')
    g.ex('Một hình thoi có hai đường chéo dài 6 cm và 10 cm. Tính diện tích hình thoi.', 'Diện tích = (6 · 10) : 2 = 30 (cm²).')
    rect_cases = [(8, 5), (12, 7), (15, 6), (9, 4), (20, 12)]
    for a, b in rect_cases:
        g.q(f'Hình chữ nhật có chiều dài {a} cm, chiều rộng {b} cm. Diện tích hình chữ nhật là bao nhiêu?', f'{a * b} cm²', [f'{2 * (a + b)} cm²', f'{a * b + 10} cm²', f'{a * b - 5} cm²'], f'Diện tích = {a} · {b} = {a * b} (cm²).', 'easy')
        g.q(f'Hình chữ nhật có chiều dài {a} cm, chiều rộng {b} cm. Chu vi hình chữ nhật là bao nhiêu?', f'{2 * (a + b)} cm', [f'{a + b} cm', f'{a * b} cm', f'{2 * (a + b) + 4} cm'], f'Chu vi = 2 · ({a} + {b}) = {2 * (a + b)} (cm).', 'easy')
    for side in [5, 7, 9, 12]:
        g.q(f'Hình vuông có cạnh {side} cm. Diện tích hình vuông là bao nhiêu?', f'{side * side} cm²', [f'{side * 4} cm²', f'{side * side + 10} cm²', f'{side * side + 20} cm²'], f'Diện tích hình vuông = {side}² = {side * side} (cm²).', 'easy')
        g.q(f'Hình vuông có cạnh {side} cm. Chu vi hình vuông là bao nhiêu?', f'{side * 4} cm', [f'{side * side} cm', f'{side * 2} cm', f'{side * 4 + 4} cm'], f'Chu vi hình vuông = 4 · {side} = {side * 4} (cm).', 'easy')
    for base, h in [(8, 5), (12, 7), (10, 6), (15, 4), (9, 8)]:
        g.q(f'Hình bình hành có độ dài một cạnh là {base} cm và chiều cao ứng với cạnh đó là {h} cm. Diện tích hình bình hành là bao nhiêu?', f'{base * h} cm²', [f'{base * h * 2} cm²', f'{base + h} cm²', f'{base * h - 10} cm²'], f'Diện tích hình bình hành = {base} · {h} = {base * h} (cm²).', 'medium')
    for d1, d2 in [(6, 10), (8, 12), (10, 14), (5, 8), (9, 6)]:
        area = d1 * d2 // 2 if (d1 * d2) % 2 == 0 else d1 * d2 / 2
        ans = str(area).replace('.0', '')
        g.q(f'Hình thoi có hai đường chéo dài {d1} cm và {d2} cm. Diện tích hình thoi là bao nhiêu?', f'{ans} cm²', [f'{d1 * d2} cm²', f'{d1 + d2} cm²', f'{area} cm'], f'Diện tích hình thoi = ({d1} · {d2}) : 2 = {ans} (cm²).', 'medium')
    for a, b, h in [(12, 8, 5), (15, 9, 6), (10, 6, 4), (14, 8, 7)]:
        area = (a + b) * h / 2
        ans = str(int(area)) if area == int(area) else str(area)
        g.q(f'Hình thang cân có hai đáy dài {a} cm và {b} cm, chiều cao {h} cm. Diện tích hình thang cân là bao nhiêu?', f'{ans} cm²', [f'{(a + b) * h} cm²', f'{a + b + h} cm²', f'{int(area) + 5 if area == int(area) else area + 5} cm²'], f'Diện tích = ({a} + {b}) · {h} : 2 = {ans} (cm²).', 'medium')
    g.q('Một hình chữ nhật có diện tích 48 cm² và chiều dài 8 cm. Chiều rộng của hình chữ nhật là bao nhiêu?', '6 cm', ['5 cm', '7 cm', '40 cm'], 'Chiều rộng = diện tích : chiều dài = 48 : 8 = 6 (cm).', 'medium')
    g.q('Một hình vuông có chu vi 36 cm. Diện tích hình vuông là bao nhiêu?', '81 cm²', ['36 cm²', '18 cm²', '72 cm²'], 'Cạnh hình vuông = 36 : 4 = 9 (cm); diện tích = 9² = 81 (cm²).', 'medium')
    g.q('Một hình vuông có diện tích 64 cm². Chu vi hình vuông là bao nhiêu?', '32 cm', ['16 cm', '64 cm', '8 cm'], 'Cạnh hình vuông là 8 cm vì 8² = 64; chu vi = 4 · 8 = 32 (cm).', 'medium')
    g.q('Một hình bình hành có diện tích 60 cm² và chiều cao ứng với cạnh đáy là 5 cm. Độ dài cạnh đáy là bao nhiêu?', '12 cm', ['10 cm', '300 cm', '55 cm'], 'Cạnh đáy = diện tích : chiều cao = 60 : 5 = 12 (cm).', 'medium')
    g.q('Một hình thoi có diện tích 24 cm² và một đường chéo dài 6 cm. Đường chéo còn lại dài bao nhiêu?', '8 cm', ['4 cm', '12 cm', '18 cm'], 'Gọi đường chéo còn lại là x; (6 · x) : 2 = 24 nên 6 · x = 48, x = 8 (cm).', 'hard')
    g.q('Một hình thang cân có diện tích 40 cm², chiều cao 5 cm và đáy nhỏ 6 cm. Đáy lớn dài bao nhiêu?', '10 cm', ['8 cm', '16 cm', '14 cm'], 'Ta có (a + 6) · 5 : 2 = 40 nên (a + 6) · 5 = 80, a + 6 = 16, a = 10 (cm).', 'hard')
    g.q('Một mảnh vườn hình chữ nhật dài 12 m, rộng 8 m. Người ta trồng rau trên toàn bộ mảnh vườn. Diện tích trồng rau là bao nhiêu?', '96 m²', ['40 m²', '20 m²', '108 m²'], 'Diện tích = 12 · 8 = 96 (m²).', 'easy')
    g.q('Một khung tranh hình vuông cạnh 30 cm. Người ta viền quanh khung tranh một dải dây. Cần dùng bao nhiêu xăng-ti-mét dây?', '120 cm', ['90 cm', '60 cm', '900 cm'], 'Độ dài dây cần dùng là chu vi hình vuông: 4 · 30 = 120 (cm).', 'easy')
    g.q('Công thức tính diện tích hình thang cân với hai đáy a, b và chiều cao h là gì?', '(a + b) · h : 2', ['(a + b) · h', '(a + b) : 2', 'a · b · h'], 'Diện tích hình thang cân bằng tổng hai đáy nhân chiều cao rồi chia 2.', 'medium')
    g.q('Công thức tính diện tích hình thoi với hai đường chéo m, n là gì?', '(m · n) : 2', ['m · n', '2 · m · n', '(m + n) : 2'], 'Diện tích hình thoi bằng nửa tích hai đường chéo.', 'medium')
    g.q('Một hình chữ nhật có chu vi 30 cm và chiều dài 10 cm. Chiều rộng là bao nhiêu?', '5 cm', ['10 cm', '15 cm', '20 cm'], 'Nửa chu vi = 30 : 2 = 15 cm; chiều rộng = 15 − 10 = 5 cm.', 'medium')
    register(g)
