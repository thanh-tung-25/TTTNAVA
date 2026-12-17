from common import Guide, register

def register_all():
    # ---------------- Bài 21: Hình có trục đối xứng ----------------
    g = Guide('toan-6-b21')
    g.s('Hình có trục đối xứng', 'Một đường thẳng là trục đối xứng của một hình nếu khi gấp hình theo đường thẳng đó thì hai phần của hình chồng khít lên nhau. Hình có trục đối xứng là hình có ít nhất một trục đối xứng. Trục đối xứng chia hình thành hai phần đối xứng qua trục.')
    g.s('Một số hình có trục đối xứng', 'Tam giác đều có 3 trục đối xứng; tam giác cân (không đều) có 1 trục; hình vuông có 4 trục; hình chữ nhật không vuông có 2 trục; hình thoi không vuông có 2 trục; hình thang cân có 1 trục; lục giác đều có 6 trục; hình tròn có vô số trục đối xứng (mọi đường kính).')
    g.f('Số trục đối xứng thường gặp', 'Tam giác đều: 3; hình vuông: 4; hình chữ nhật: 2; hình thoi: 2; hình thang cân: 1; lục giác đều: 6', 'Các số này ứng với hình không có thêm tính chất đặc biệt (ví dụ hình chữ nhật không phải hình vuông).')
    g.f('Tính chất đối xứng qua trục', 'Nếu A và A′ đối xứng nhau qua trục d thì d là đường trung trực của đoạn thẳng AA′', 'Hai phần của hình sau khi gấp theo trục d chồng khít lên nhau.')
    g.m('Cho rằng mọi hình bình hành đều có trục đối xứng; hình bình hành thông thường không có trục đối xứng.')
    g.m('Nghĩ hình vuông chỉ có 2 trục đối xứng; hình vuông có 4 trục (2 đường chéo và 2 đường đi qua trung điểm các cạnh đối diện).')
    g.ex('Hình vuông có bao nhiêu trục đối xứng? Hãy kể tên các loại trục đó.', 'Hình vuông có 4 trục đối xứng: hai đường chéo và hai đường thẳng đi qua trung điểm các cặp cạnh đối diện.')
    g.ex('Một tam giác cân (không đều) có bao nhiêu trục đối xứng?', 'Tam giác cân có 1 trục đối xứng: đường thẳng đi qua đỉnh cân và trung điểm của cạnh đáy.')
    g.q('Một đường thẳng được gọi là trục đối xứng của một hình khi nào?', 'Khi gấp hình theo đường thẳng đó, hai phần của hình chồng khít lên nhau', ['Khi đường thẳng đó đi qua một đỉnh của hình', 'Khi đường thẳng đó nằm bên ngoài hình', 'Khi đường thẳng đó chia hình thành hai phần có diện tích khác nhau'], 'Đó là định nghĩa trục đối xứng của một hình.', 'easy')
    g.q('Hình có trục đối xứng là hình như thế nào?', 'Hình có ít nhất một trục đối xứng', ['Hình chỉ có đúng một trục đối xứng', 'Hình có tất cả các cạnh bằng nhau', 'Hình không thể gấp đôi'], 'Hình có trục đối xứng nếu tồn tại ít nhất một đường thẳng là trục đối xứng của hình.', 'easy')
    for shape, n, exp in [
        ('tam giác đều', 3, 'Ba đường qua đỉnh và trung điểm cạnh đối diện là ba trục đối xứng.'),
        ('hình vuông', 4, 'Hai đường chéo và hai đường qua trung điểm các cặp cạnh đối diện tạo thành 4 trục.'),
        ('hình chữ nhật không phải hình vuông', 2, 'Hai đường đi qua trung điểm các cặp cạnh đối diện là hai trục đối xứng.'),
        ('hình thoi không phải hình vuông', 2, 'Hai đường chéo là hai trục đối xứng.'),
        ('hình thang cân', 1, 'Đường thẳng đi qua trung điểm hai đáy là trục đối xứng duy nhất.'),
        ('lục giác đều', 6, 'Ba đường qua các cặp đỉnh đối diện và ba đường qua trung điểm các cặp cạnh đối diện tạo thành 6 trục.'),
        ('ngũ giác đều', 5, 'Có 5 đường thẳng đi qua một đỉnh và trung điểm cạnh đối diện tạo thành 5 trục đối xứng.'),
        ('tam giác cân không đều', 1, 'Đường thẳng đi qua đỉnh cân và trung điểm cạnh đáy là trục đối xứng duy nhất.'),
    ]:
        g.q(f'Hình {shape} có bao nhiêu trục đối xứng?', str(n), [str(n + 1), str(max(0, n - 1)), str(n + 2)], exp, 'medium')
    g.q('Hình tròn có bao nhiêu trục đối xứng?', 'Vô số', ['1', '2', '4'], 'Mọi đường thẳng đi qua tâm hình tròn đều là trục đối xứng, nên có vô số trục.', 'medium')
    for opts, ans, exp in [
        (['hình bình hành thông thường', 'hình thang cân', 'tam giác đều', 'hình chữ nhật'], 'hình bình hành thông thường', 'Hình bình hành thông thường không có trục đối xứng; các hình còn lại đều có.'),
        (['tam giác thường', 'hình vuông', 'hình tròn', 'lục giác đều'], 'tam giác thường', 'Tam giác thường (không cân, không đều) không có trục đối xứng.'),
        (['hình thang thường', 'hình thang cân', 'hình thoi', 'hình chữ nhật'], 'hình thang thường', 'Hình thang thường không có trục đối xứng; hình thang cân, hình thoi, hình chữ nhật đều có.'),
    ]:
        g.q(f'Trong các hình {"; ".join(opts)}, hình nào không có trục đối xứng?', ans, [o for o in opts if o != ans], exp, 'medium')
    for opts, ans in [
        (['A', 'F', 'G', 'L'], 'A'),
        (['M', 'P', 'Q', 'R'], 'M'),
        (['T', 'F', 'G', 'J'], 'T'),
        (['U', 'P', 'Q', 'R'], 'U'),
        (['V', 'F', 'G', 'L'], 'V'),
        (['H', 'F', 'G', 'L'], 'H'),
    ]:
        g.q(f'Trong các chữ cái in hoa {", ".join(opts)}, chữ nào có trục đối xứng thẳng đứng?', ans, [o for o in opts if o != ans], f'Chữ {ans} có trục đối xứng là đường thẳng đứng ở chính giữa; các chữ còn lại không có tính chất này.', 'medium')
    g.q('Khi gấp một hình theo trục đối xứng thì hai nửa của hình như thế nào?', 'Chồng khít lên nhau', ['Rời nhau hoàn toàn', 'Chỉ bằng nhau về chu vi', 'Không thể gấp được'], 'Định nghĩa trục đối xứng: gấp theo trục thì hai phần chồng khít lên nhau.', 'easy')
    g.q('Trục đối xứng của một đoạn thẳng AB là đường nào?', 'Đường trung trực của đoạn thẳng AB', ['Đường thẳng AB', 'Mọi đường thẳng đi qua A', 'Mọi đường thẳng đi qua B'], 'Đường trung trực vuông góc với AB tại trung điểm của AB, gấp theo đó A trùng B.', 'medium')
    g.q('Nếu hai điểm A và A′ đối xứng nhau qua đường thẳng d thì điều gì đúng?', 'd là đường trung trực của đoạn thẳng AA′', ['d song song với AA′', 'A và A′ nằm cùng phía so với d', 'd đi qua trung điểm của AA′ nhưng không vuông góc với AA′'], 'Hai điểm đối xứng qua trục d thì d vuông góc và đi qua trung điểm của đoạn nối hai điểm.', 'medium')
    g.q('Hình thang cân có trục đối xứng là đường thẳng nào?', 'Đường thẳng đi qua trung điểm hai đáy', ['Đường chéo của hình thang', 'Đường thẳng đi qua một cạnh bên', 'Đường thẳng song song với một cạnh bên'], 'Trục đối xứng của hình thang cân là đường thẳng đi qua trung điểm của hai đáy.', 'medium')
    g.q('Hình nào có đúng 4 trục đối xứng?', 'Hình vuông', ['Hình chữ nhật', 'Hình thoi', 'Hình tròn'], 'Hình vuông có 4 trục đối xứng; hình chữ nhật và hình thoi thường có 2, hình tròn có vô số.', 'easy')
    g.q('Hình nào có đúng 6 trục đối xứng?', 'Lục giác đều', ['Ngũ giác đều', 'Hình vuông', 'Tam giác đều'], 'Lục giác đều có 6 trục đối xứng.', 'medium')
    g.q('Chữ cái in hoa nào sau đây có cả trục đối xứng ngang và dọc (theo dạng in hoa thông thường)?', 'H', ['A', 'M', 'T'], 'Chữ H có trục đối xứng ngang ở giữa và trục dọc ở giữa; A, M, T chỉ có trục dọc.', 'hard')
    g.q('Một hình có trục đối xứng có thể có bao nhiêu trục đối xứng?', 'Ít nhất một trục', ['Chỉ đúng một trục', 'Chỉ đúng hai trục', 'Không có trục nào'], 'Định nghĩa chỉ yêu cầu có ít nhất một trục đối xứng.', 'easy')
    register(g)

    # ---------------- Bài 22: Hình có tâm đối xứng ----------------
    g = Guide('toan-6-b22')
    g.s('Hình có tâm đối xứng', 'Một điểm O được gọi là tâm đối xứng của một hình nếu khi quay hình đó nửa vòng (180°) quanh điểm O thì hình trùng khít với chính nó. Với mỗi điểm A thuộc hình, điểm B đối xứng với A qua O (O là trung điểm của AB) cũng thuộc hình.')
    g.s('Một số hình có tâm đối xứng', 'Hình bình hành, hình chữ nhật, hình thoi, hình vuông, hình tròn, lục giác đều và các đa giác đều có số cạnh chẵn đều có tâm đối xứng tại giao điểm các đường chéo hoặc tại tâm hình. Hình tam giác đều, hình thang cân không có tâm đối xứng. Hình bình hành thông thường có tâm đối xứng nhưng không có trục đối xứng.')
    g.f('Tâm đối xứng của các hình quen thuộc', 'Hình bình hành, hình chữ nhật, hình thoi, hình vuông: tâm đối xứng là giao điểm hai đường chéo', 'Hình tròn: tâm hình tròn; lục giác đều: giao điểm các đường chéo chính.')
    g.f('Đối xứng qua tâm', 'O là trung điểm của đoạn thẳng AA′ ⇔ A và A′ đối xứng nhau qua O', 'Quay nửa vòng quanh O biến A thành A′.')
    g.m('Cho rằng mọi hình có trục đối xứng đều có tâm đối xứng; tam giác đều có trục đối xứng nhưng không có tâm đối xứng.')
    g.m('Nghĩ hình bình hành thông thường có trục đối xứng; hình bình hành thông thường chỉ có tâm đối xứng.')
    g.ex('Hình bình hành ABCD có hai đường chéo AC và BD cắt nhau tại O. Điểm O có phải là tâm đối xứng của hình không?', 'Có. O là trung điểm của mỗi đường chéo, quay hình 180° quanh O thì hình bình hành trùng khít với chính nó. Vậy O là tâm đối xứng.')
    g.ex('Đoạn thẳng AB có trung điểm O. Tâm đối xứng của đoạn thẳng AB là điểm nào?', 'Tâm đối xứng của đoạn thẳng AB là trung điểm O của đoạn thẳng đó, vì quay 180° quanh O thì A và B đổi chỗ cho nhau.')
    g.q('Một điểm O là tâm đối xứng của một hình khi nào?', 'Khi quay hình nửa vòng (180°) quanh O thì hình trùng khít với chính nó', ['Khi gấp hình theo một đường thẳng đi qua O thì hai nửa chồng khít lên nhau', 'Khi O là một đỉnh của hình', 'Khi O nằm ngoài hình'], 'Đó là định nghĩa tâm đối xứng của hình.', 'easy')
    g.q('Hai điểm A và B được gọi là đối xứng nhau qua điểm O khi nào?', 'O là trung điểm của đoạn thẳng AB', ['O là một đầu mút của đoạn thẳng AB', 'O nằm trên đường thẳng AB nhưng không là trung điểm', 'A và B trùng nhau'], 'A và B đối xứng qua O nếu O là trung điểm của AB.', 'easy')
    g.q('Tâm đối xứng của một đoạn thẳng AB là điểm nào?', 'Trung điểm của AB', ['Điểm A', 'Điểm B', 'Không có tâm đối xứng'], 'Quay đoạn thẳng 180° quanh trung điểm thì hai đầu mút đổi chỗ cho nhau, đoạn thẳng trùng khít với chính nó.', 'easy')
    g.q('Tâm đối xứng của hình bình hành ABCD là điểm nào?', 'Giao điểm của hai đường chéo AC và BD', ['Đỉnh A', 'Trung điểm của cạnh AB', 'Một điểm tùy ý trên cạnh BC'], 'Hai đường chéo hình bình hành cắt nhau tại trung điểm mỗi đường nên giao điểm là tâm đối xứng.', 'easy')
    g.q('Tâm đối xứng của hình chữ nhật là điểm nào?', 'Giao điểm của hai đường chéo', ['Trung điểm của cạnh dài', 'Một trong bốn đỉnh', 'Trung điểm của một cạnh bất kì'], 'Hình chữ nhật có hai đường chéo cắt nhau tại trung điểm mỗi đường nên giao điểm là tâm đối xứng.', 'easy')
    g.q('Tâm đối xứng của hình vuông là điểm nào?', 'Giao điểm của hai đường chéo', ['Trung điểm của một cạnh', 'Một đỉnh của hình vuông', 'Không có tâm đối xứng'], 'Hình vuông có tâm đối xứng tại giao điểm hai đường chéo.', 'easy')
    g.q('Hình nào sau đây có tâm đối xứng?', 'Hình bình hành', ['Tam giác đều', 'Hình thang cân', 'Tam giác cân'], 'Hình bình hành có tâm đối xứng tại giao điểm hai đường chéo; tam giác đều, tam giác cân và hình thang cân không có tâm đối xứng.', 'medium')
    g.q('Hình nào sau đây không có tâm đối xứng?', 'Hình thang cân', ['Hình chữ nhật', 'Hình thoi', 'Hình bình hành'], 'Hình thang cân có trục đối xứng nhưng không có tâm đối xứng.', 'medium')
    for shape, ans, exp in [
        ('hình chữ nhật', 'Có', 'Hình chữ nhật có tâm đối xứng tại giao điểm hai đường chéo.'),
        ('tam giác đều', 'Không', 'Quay tam giác đều nửa vòng thì đỉnh quay xuống dưới, không trùng khít hình ban đầu.'),
        ('hình thoi', 'Có', 'Hình thoi có tâm đối xứng tại giao điểm hai đường chéo.'),
        ('lục giác đều', 'Có', 'Lục giác đều có tâm đối xứng tại tâm hình.'),
        ('hình tròn', 'Có', 'Hình tròn có tâm đối xứng chính là tâm hình tròn.'),
        ('hình thang cân', 'Không', 'Hình thang cân không có tâm đối xứng.'),
    ]:
        wrong = 'Không' if ans == 'Có' else 'Có'
        g.q(f'Hình {shape} có tâm đối xứng không?', ans, [wrong, 'Chỉ khi là hình vuông', 'Chỉ khi có trục đối xứng'], exp, 'medium')
    for opts, ans in [
        (['H', 'A', 'M', 'T'], 'H'),
        (['N', 'A', 'C', 'T'], 'N'),
        (['S', 'A', 'B', 'M'], 'S'),
        (['X', 'A', 'T', 'V'], 'X'),
        (['Z', 'A', 'M', 'T'], 'Z'),
        (['O', 'A', 'M', 'T'], 'O'),
    ]:
        g.q(f'Trong các chữ cái in hoa {", ".join(opts)}, chữ nào có tâm đối xứng (theo dạng in hoa thông thường)?', ans, [o for o in opts if o != ans], f'Chữ {ans} khi quay 180° quanh tâm của nó vẫn trùng khít với chính nó.', 'medium')
    g.q('Hình nào vừa có trục đối xứng vừa có tâm đối xứng?', 'Hình vuông', ['Hình thang cân', 'Tam giác đều', 'Hình bình hành thông thường'], 'Hình vuông có 4 trục đối xứng và có tâm đối xứng tại giao điểm hai đường chéo.', 'medium')
    g.q('Hình nào có tâm đối xứng nhưng không có trục đối xứng?', 'Hình bình hành thông thường', ['Hình chữ nhật', 'Hình vuông', 'Hình tròn'], 'Hình bình hành thông thường có tâm đối xứng tại giao điểm hai đường chéo nhưng không có trục đối xứng.', 'hard')
    g.q('Hình nào có trục đối xứng nhưng không có tâm đối xứng?', 'Tam giác đều', ['Hình chữ nhật', 'Hình thoi', 'Hình vuông'], 'Tam giác đều có 3 trục đối xứng nhưng quay 180° quanh bất kì điểm nào cũng không trùng khít chính nó.', 'hard')
    g.q('Nếu O là tâm đối xứng của hình và A là một điểm thuộc hình, điểm A′ đối xứng với A qua O có thuộc hình không?', 'Có, vì khi quay 180° quanh O thì A biến thành A′ và hình trùng khít với chính nó', ['Không, A′ luôn nằm ngoài hình', 'Chỉ khi A là tâm O', 'Không xác định được'], 'Tính chất của hình có tâm đối xứng: ảnh của mọi điểm thuộc hình qua phép quay 180° quanh tâm cũng thuộc hình.', 'hard')
    g.q('Tâm đối xứng của hình tròn là điểm nào?', 'Tâm của hình tròn', ['Một điểm bất kì trên đường tròn', 'Một điểm trên bán kính', 'Hình tròn không có tâm đối xứng'], 'Quay hình tròn 180° quanh tâm thì hình tròn trùng khít với chính nó.', 'easy')
    g.q('Có bao nhiêu tâm đối xứng của một hình bình hành không phải hình chữ nhật?', '1', ['0', '2', '4'], 'Hình bình hành chỉ có một tâm đối xứng là giao điểm hai đường chéo.', 'medium')
    register(g)
