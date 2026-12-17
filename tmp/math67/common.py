from __future__ import annotations
import json, hashlib, random, re, math
from pathlib import Path
from fractions import Fraction

ROOT = Path(__file__).resolve().parents[2]
FOUNDATIONS = ROOT / 'backend/seed-data/school-simple/math-foundations.json'
CATALOG = ROOT / 'backend/seed-data/school-simple-catalog.json'
MANIFEST = ROOT / 'backend/seed-data/school-simple-manifest.json'


def _chapters(grade, rows):
    out = []
    for i, (title, lessons) in enumerate(rows):
        out.append({
            'id': f'toan-{grade}-c{i + 1:02d}',
            'title': f'Chương {_roman(i + 1)}: {title}',
            'semester': 'hk1' if i < (4 if grade == 6 else 5) else 'hk2',
            'sortOrder': 101 + i,
            'lessons': lessons,
        })
    return out


def _roman(n):
    vals = [(10, 'X'), (9, 'IX'), (5, 'V'), (4, 'IV'), (1, 'I')]
    s = ''
    for v, ch in vals:
        while n >= v:
            s += ch
            n -= v
    return s


RAW_CHAPTERS = {
    6: [
        ('Tập hợp các số tự nhiên', [
            'Tập hợp',
            'Cách ghi số tự nhiên',
            'Thứ tự trong tập hợp các số tự nhiên',
            'Phép cộng và phép trừ số tự nhiên',
            'Phép nhân và phép chia số tự nhiên',
            'Luỹ thừa với số mũ tự nhiên',
            'Thứ tự thực hiện các phép tính',
        ]),
        ('Tính chia hết trong tập hợp các số tự nhiên', [
            'Quan hệ chia hết và tính chất',
            'Dấu hiệu chia hết',
            'Số nguyên tố',
            'Ước chung. Ước chung lớn nhất',
            'Bội chung. Bội chung nhỏ nhất',
        ]),
        ('Số nguyên', [
            'Tập hợp các số nguyên',
            'Phép cộng và phép trừ số nguyên',
            'Quy tắc dấu ngoặc',
            'Phép nhân số nguyên',
            'Phép chia hết. Ước và bội của một số nguyên',
        ]),
        ('Một số hình phẳng trong thực tiễn', [
            'Hình tam giác đều. Hình vuông. Hình lục giác đều',
            'Hình chữ nhật. Hình thoi. Hình bình hành. Hình thang cân',
            'Chu vi và diện tích của một số tứ giác đã học',
        ]),
        ('Tính đối xứng của hình phẳng trong tự nhiên', [
            'Hình có trục đối xứng',
            'Hình có tâm đối xứng',
        ]),
        ('Phân số', [
            'Mở rộng phân số. Phân số bằng nhau',
            'So sánh phân số. Hỗn số dương',
            'Phép cộng và phép trừ phân số',
            'Phép nhân và phép chia phân số',
            'Hai bài toán về phân số',
        ]),
        ('Số thập phân', [
            'Số thập phân',
            'Tính toán với số thập phân',
            'Làm tròn và ước lượng',
            'Một số bài toán về tỉ số và tỉ số phần trăm',
        ]),
        ('Những hình hình học cơ bản', [
            'Điểm và đường thẳng',
            'Điểm nằm giữa hai điểm. Tia',
            'Đoạn thẳng. Độ dài đoạn thẳng',
            'Trung điểm của đoạn thẳng',
            'Góc',
            'Số đo góc',
        ]),
        ('Dữ liệu và xác suất thực nghiệm', [
            'Dữ liệu và thu thập dữ liệu',
            'Bảng thống kê và biểu đồ tranh',
            'Biểu đồ cột',
            'Biểu đồ cột kép',
            'Kết quả có thể và sự kiện trong trò chơi, thí nghiệm',
            'Xác suất thực nghiệm',
        ]),
    ],
    7: [
        ('Số hữu tỉ', [
            'Tập hợp các số hữu tỉ',
            'Cộng, trừ, nhân, chia số hữu tỉ',
            'Luỹ thừa với số mũ tự nhiên của một số hữu tỉ',
            'Thứ tự thực hiện các phép tính. Quy tắc chuyển vế',
        ]),
        ('Số thực', [
            'Làm quen với số thập phân vô hạn tuần hoàn',
            'Số vô tỉ. Căn bậc hai số học',
            'Tập hợp các số thực',
        ]),
        ('Góc và đường thẳng song song', [
            'Góc ở vị trí đặc biệt. Tia phân giác của một góc',
            'Hai đường thẳng song song và dấu hiệu nhận biết',
            'Tiên đề Euclid. Tính chất của hai đường thẳng song song',
            'Định lí và chứng minh định lí',
        ]),
        ('Tam giác bằng nhau', [
            'Tổng các góc trong một tam giác',
            'Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất của tam giác',
            'Trường hợp bằng nhau thứ hai và thứ ba của tam giác',
            'Các trường hợp bằng nhau của tam giác vuông',
            'Tam giác cân. Đường trung trực của đoạn thẳng',
        ]),
        ('Thu thập và biểu diễn dữ liệu', [
            'Thu thập và phân loại dữ liệu',
            'Biểu đồ hình quạt tròn',
            'Biểu đồ đoạn thẳng',
        ]),
        ('Tỉ lệ thức và đại lượng tỉ lệ', [
            'Tỉ lệ thức',
            'Tính chất của dãy tỉ số bằng nhau',
            'Đại lượng tỉ lệ thuận',
            'Đại lượng tỉ lệ nghịch',
        ]),
        ('Biểu thức đại số và đa thức một biến', [
            'Biểu thức đại số',
            'Đa thức một biến',
            'Phép cộng và phép trừ đa thức một biến',
            'Phép nhân đa thức một biến',
            'Phép chia đa thức một biến',
        ]),
        ('Làm quen với biến cố và xác suất của biến cố', [
            'Làm quen với biến cố',
            'Làm quen với xác suất của biến cố',
        ]),
        ('Quan hệ giữa các yếu tố trong một tam giác', [
            'Quan hệ giữa góc và cạnh đối diện trong một tam giác',
            'Quan hệ giữa đường vuông góc và đường xiên',
            'Quan hệ giữa ba cạnh của một tam giác',
            'Sự đồng quy của ba đường trung tuyến, ba đường phân giác trong một tam giác',
            'Sự đồng quy của ba đường trung trực, ba đường cao trong một tam giác',
        ]),
        ('Một số hình khối trong thực tiễn', [
            'Hình hộp chữ nhật và hình lập phương',
            'Hình lăng trụ đứng tam giác và hình lăng trụ đứng tứ giác',
        ]),
    ],
}

CHAPTERS = {g: _chapters(g, rows) for g, rows in RAW_CHAPTERS.items()}
LESSON_META = {}
ORDERED_IDS = []
for grade in (6, 7):
    n = 0
    for ch in CHAPTERS[grade]:
        for title in ch['lessons']:
            n += 1
            lid = f'toan-{grade}-b{n:02d}'
            LESSON_META[lid] = {
                'id': lid, 'grade': grade, 'number': n,
                'lessonTitle': title,
                'title': f'Bài {n}: {title}',
                'chapterId': ch['id'],
                'chapterTitle': ch['title'],
                'chapterName': 'Ôn kiến thức · ' + ch['title'],
                'semester': ch['semester'],
                'chapterSort': ch['sortOrder'],
            }
            ORDERED_IDS.append(lid)

GUIDES = {}


def nstr(x):
    if isinstance(x, Fraction):
        return frac(x)
    if isinstance(x, float):
        s = f'{x:g}'
        return s.replace('.', ',')
    return str(x).replace('-', '−')


def frac(x, d=None):
    f = Fraction(x) if d is None else Fraction(x, d)
    if f.denominator == 1:
        return nstr(f.numerator)
    if f.numerator < 0:
        return f"−{abs(f.numerator)}/{f.denominator}"
    return f"{f.numerator}/{f.denominator}"


def mixed(n, d):
    f = Fraction(n, d)
    if f.denominator == 1:
        return nstr(f.numerator)
    sign = '−' if f < 0 else ''
    a = abs(f.numerator) // f.denominator
    r = abs(f.numerator) % f.denominator
    if a == 0:
        return frac(f)
    return f"{sign}{a} {r}/{f.denominator}"


def dec(x, places=2):
    s = f'{x:.{places}f}'.rstrip('0').rstrip('.')
    if s in ('', '-0'):
        s = '0'
    return s.replace('.', ',')


class Guide:
    def __init__(self, lesson_id):
        assert lesson_id in LESSON_META, lesson_id
        self.lesson_id = lesson_id
        self.summary = []
        self.formulas = []
        self.mistakes = []
        self.examples = []
        self.questions = []
        self._prompts = set()

    def s(self, heading, body):
        self.summary.append({'heading': heading.strip(), 'body': body.strip()})
        return self

    def f(self, name, expression, conditions):
        self.formulas.append({'name': name.strip(), 'expression': expression.strip(), 'conditions': conditions.strip()})
        return self

    def m(self, text):
        self.mistakes.append(text.strip())
        return self

    def ex(self, prompt, solution):
        self.examples.append({'prompt': prompt.strip(), 'solution': solution.strip()})
        return self

    def q(self, prompt, correct, wrongs, explanation, difficulty='medium'):
        prompt = prompt.strip()
        assert prompt not in self._prompts, f'duplicate prompt in {self.lesson_id}: {prompt}'
        assert len(wrongs) == 3, f'need 3 wrongs in {self.lesson_id}: {prompt}'
        correct = str(correct).strip()
        opts = [correct] + [str(w).strip() for w in wrongs]
        assert all(opts), f'empty option in {self.lesson_id}: {prompt}'
        assert len(set(opts)) == 4, f'duplicate option in {self.lesson_id}: {prompt} -> {opts}'
        assert difficulty in ('easy', 'medium', 'hard')
        assert len(prompt) <= 1000 and all(len(o) <= 500 for o in opts) and len(explanation) <= 4000
        seed = int(hashlib.sha256((self.lesson_id + '|' + prompt).encode()).hexdigest()[:16], 16)
        rng = random.Random(seed)
        rng.shuffle(opts)
        keys = ['a', 'b', 'c', 'd']
        options = [{'key': k, 'text': t} for k, t in zip(keys, opts)]
        answer_key = keys[opts.index(correct)]
        self.questions.append({
            'topicId': self.lesson_id,
            'type': 'single_choice',
            'prompt': prompt,
            'options': options,
            'answer': {'key': answer_key},
            'explanation': explanation.strip(),
            'difficulty': difficulty,
        })
        self._prompts.add(prompt)
        return self

    def ensure(self, target=25):
        assert len(self.summary) >= 2, f'{self.lesson_id}: summary < 2'
        assert len(self.formulas) >= 1, f'{self.lesson_id}: formulas < 1'
        assert len(self.mistakes) >= 2, f'{self.lesson_id}: mistakes < 2'
        assert len(self.examples) >= 2, f'{self.lesson_id}: examples < 2'
        assert len(self.questions) >= target, f'{self.lesson_id}: only {len(self.questions)} questions'
        self.questions = self.questions[:30]
        return self

    def data(self):
        return {
            'groupId': self.lesson_id,
            'summary': self.summary,
            'formulas': self.formulas,
            'mistakes': self.mistakes,
            'examples': self.examples,
            'questions': self.questions,
        }


def register(g):
    g.ensure()
    assert g.lesson_id not in GUIDES, g.lesson_id
    GUIDES[g.lesson_id] = g.data()
    return g
