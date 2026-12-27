# -*- coding: utf-8 -*-
"""Dựng nội dung một bài học hoàn chỉnh (8 phần) trong tài liệu Word."""
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
from korean_romanizer.romanizer import Romanizer

from docx_helpers import (
    CONTENT_WIDTH_CM, NAVY, BLUE, MID_BLUE, DARK, GRAY, GREEN,
    LIGHT_BLUE, LIGHT_YELLOW, LIGHT_GREEN, LIGHT_GRAY, HEADER_FILL, ZEBRA_FILL,
    add_run, add_rich, add_paragraph, add_heading, add_bullet, add_numbered,
    add_caption, add_table, add_box, add_formula_box, add_learner_notes,
    add_reading_box, set_paragraph_bottom_border, set_cell_shading, set_cell_border,
    set_col_widths, set_table_cell_margins, set_table_borders, set_repeat_table_header,
    set_row_cant_split, set_cell_valign, write_cell, _set_para, _clear_cell,
)
import question_bank as qb

_ROMAN_CACHE = {}


def romanize(text):
    if text in _ROMAN_CACHE:
        return _ROMAN_CACHE[text]
    try:
        res = Romanizer(text).romanize()
    except Exception:
        res = ''
    _ROMAN_CACHE[text] = res
    return res


def _shade_paragraph(p, fill):
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear'); shd.set(qn('w:color'), 'auto'); shd.set(qn('w:fill'), fill)
    pPr.append(shd)


def _labeled(doc, label, text, size=11.6, label_color=BLUE, space_after=2):
    p = doc.add_paragraph()
    _set_para(p, size, 'justify', 0, space_after, 1.22, left_indent=0.2)
    add_run(p, label + ': ', size=size, bold=True, color=label_color)
    add_rich(p, text, size=size, parse='both', bold_color=BLUE)
    return p


def _multiline(p, text, size, bold=False, italic=False, color=None, prefix=''):
    lines = str(text).split('\n')
    if prefix:
        add_run(p, prefix, size=size, bold=True, color=BLUE)
    for i, line in enumerate(lines):
        if i > 0:
            p.add_run().add_break()
            if prefix:
                # thụt đầu dòng cho các dòng sau của cùng câu hỏi
                add_run(p, ' ' * 0, size=size)
        add_run(p, line, size=size, bold=bold, italic=italic, color=color)


# ------------------------------------------------------------------
# Câu hỏi & khối đáp án
# ------------------------------------------------------------------
def answer_line(q):
    if q['kind'] == 'mc':
        letter = 'ABCD'[q['answer']]
        return f"{letter}. {q['options'][q['answer']]} — {q['explanation']}"
    return f"Đáp án: {q['answer']} — {q['explanation']}"


def render_question(doc, number, q, size=10.8, qid=None):
    p = doc.add_paragraph()
    _set_para(p, size, 'left', 2, 2, 1.16, left_indent=0.72, first_line_indent=-0.72,
              keep_together=True)
    add_run(p, f'Câu {number}. ', size=size, bold=True, color=BLUE)
    if qid:
        add_run(p, f'({qid}) ', size=size - 1.0, bold=True, color=GRAY)
    prompt_lines = str(q['q']).split('\n')
    for i, line in enumerate(prompt_lines):
        if i > 0:
            p.add_run().add_break()
            add_run(p, '        ', size=size)
        add_run(p, line, size=size + 0.2, color=DARK)
    if q['kind'] == 'mc':
        opts = q['options']
        if max(len(str(o)) for o in opts) <= 22:
            p.add_run().add_break()
            add_run(p, '        ', size=size)
            for oi, o in enumerate(opts):
                if oi:
                    add_run(p, '     ', size=size)
                add_run(p, 'ABCD'[oi] + '. ', size=size - 0.2, bold=True, color=GRAY)
                add_run(p, str(o), size=size - 0.2, color=DARK)
        else:
            for oi, o in enumerate(opts):
                p.add_run().add_break()
                add_run(p, '        ', size=size)
                add_run(p, 'ABCD'[oi] + '. ', size=size - 0.2, bold=True, color=GRAY)
                add_run(p, str(o), size=size - 0.2, color=DARK)
    return p


def render_answers(doc, items, start=1, title='ĐÁP ÁN & GIẢI THÍCH', fill='F1F8EE'):
    tp = doc.add_paragraph()
    _set_para(tp, 10.3, 'left', 5, 1, 1.1, keep_with_next=True)
    add_run(tp, '✓ ' + title, size=10.3, bold=True, color=GREEN)
    for i, q in enumerate(items):
        p = doc.add_paragraph()
        _set_para(p, 9.6, 'left', 0, 1.5, 1.14, left_indent=0.72, first_line_indent=-0.72,
                  keep_together=True)
        _shade_paragraph(p, fill)
        add_run(p, f'{start + i}. ', size=9.6, bold=True, color=GREEN)
        text = answer_line(q)
        add_run(p, text, size=9.6, color=DARK)


def render_question_set(doc, questions, start=1, title='ĐÁP ÁN & GIẢI THÍCH'):
    for i, q in enumerate(questions):
        render_question(doc, start + i, q)
    render_answers(doc, questions, start=start, title=title)


# ------------------------------------------------------------------
# Phần 1: Từ vựng
# ------------------------------------------------------------------
def _vocab_example_cell(cell, ex, exvi):
    p = _clear_cell(cell)
    _set_para(p, 8.7, 'left', 0, 1, 1.08)
    add_rich(p, ex, size=8.7, parse='both', bold_color=BLUE)
    p2 = cell.add_paragraph()
    _set_para(p2, 8.0, 'left', 0, 0, 1.05)
    add_run(p2, exvi, size=8.0, italic=True, color=GRAY)


def render_vocab_table(doc, vocab):
    headers = ['#', 'Tiếng Hàn', 'Phiên âm', 'Nghĩa tiếng Việt', 'Từ loại', 'Ví dụ & bản dịch']
    widths = [0.8, 2.0, 2.1, 2.9, 1.9, 7.1]
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table, 'B4C6E7', 4)
    set_table_cell_margins(table, top=38, left=55, bottom=38, right=55)
    set_col_widths(table, widths)
    hdr = table.rows[0]
    set_row_cant_split(hdr); set_repeat_table_header(hdr)
    for i, h in enumerate(headers):
        cell = hdr.cells[i]
        set_cell_shading(cell, HEADER_FILL); set_cell_valign(cell, 'center')
        write_cell(cell, h, size=8.8, header=True, align='center')
    for ri, v in enumerate(vocab):
        k, rom, vi, pos, ex, exvi = v[:6]
        row = table.add_row(); set_row_cant_split(row)
        cells = row.cells
        for ci, val, al in ((0, str(ri + 1), 'center'), (1, k, 'center'), (2, rom, 'center'),
                            (3, vi, 'left'), (4, pos, 'center')):
            if ri % 2 == 1:
                set_cell_shading(cells[ci], ZEBRA_FILL)
            set_cell_valign(cells[ci], 'center')
            write_cell(cells[ci], val, size=8.7, align=al,
                       bold=(ci == 1), color=(BLUE if ci == 1 else None))
        if ri % 2 == 1:
            set_cell_shading(cells[5], ZEBRA_FILL)
        set_cell_valign(cells[5], 'center')
        _vocab_example_cell(cells[5], ex, exvi)
    for row in table.rows:
        for ci, w in enumerate(widths):
            row.cells[ci].width = Cm(w)
    return table


def render_part1(doc, lesson):
    vocab = lesson['vocab']
    add_heading(doc, f'PHẦN 1. TỪ VỰNG CỐT LÕI ({len(vocab)} từ)', level=2)
    add_paragraph(doc, 'Mỗi từ được trình bày cùng phiên âm gợi ý, nghĩa tiếng Việt, từ loại, câu ví dụ và bản dịch. '
                       'Từ/cụm từ trọng tâm trong câu ví dụ được in đậm. Hãy học từ theo cụm và câu, che cột nghĩa để tự kiểm tra.',
                  size=10.6, italic=True, color=GRAY, space_after=4)
    render_vocab_table(doc, vocab)
    add_caption(doc, f'Bảng 1.{lesson["num"]}. Từ vựng cốt lõi Bài {lesson["num"]} – {lesson["title_ko"]} ({lesson["title_vi"]}).')


# ------------------------------------------------------------------
# Phần 2: Ngữ pháp
# ------------------------------------------------------------------
def render_part2(doc, lesson):
    add_heading(doc, 'PHẦN 2. NGỮ PHÁP TRỌNG TÂM (4 CẤU TRÚC)', level=2)
    for gi, g in enumerate(lesson['grammar'], 1):
        add_heading(doc, f'2.{gi}. {g["name"]}', level=3)
        _labeled(doc, 'Giải thích', g['meaning'], size=11.5)
        add_formula_box(doc, f'Công thức 2.{gi}', g['formula'])
        _labeled(doc, 'Cách chia / cách dùng', g['conjugation'], size=11.3)
        _labeled(doc, 'Quy tắc 받침 (batchim)', g['batchim'], size=11.3)
        _labeled(doc, 'Bất quy tắc & lưu ý', g['irregular'], size=11.3)
        p = doc.add_paragraph(); _set_para(p, 11.5, 'left', 3, 1, 1.15, keep_with_next=True)
        add_run(p, 'Ví dụ minh họa:', size=11.5, bold=True, color=BLUE)
        for ex_ko, ex_vi in g['examples']:
            p = doc.add_paragraph()
            _set_para(p, 11.2, 'left', 0, 2, 1.2, left_indent=0.85, first_line_indent=-0.45,
                      keep_together=True)
            add_run(p, '•  ', size=11.2, color=MID_BLUE)
            add_rich(p, ex_ko, size=11.5, parse='both', bold_color=BLUE)
            add_run(p, '  —  ', size=10.5, color=GRAY)
            add_run(p, ex_vi, size=10.6, italic=True, color=GRAY)
        p = doc.add_paragraph(); _set_para(p, 11.3, 'left', 3, 1, 1.15, keep_with_next=True)
        add_run(p, 'Lỗi thường gặp của người Việt:', size=11.3, bold=True, color='9C2F2F')
        for m in g['mistakes']:
            p = doc.add_paragraph()
            _set_para(p, 10.9, 'left', 0, 2, 1.18, left_indent=0.85, first_line_indent=-0.45,
                      keep_together=True)
            add_run(p, '✗  ', size=10.9, bold=True, color='B03A2E')
            add_run(p, m, size=10.9, color='5B2C2C')
        p = doc.add_paragraph(); _set_para(p, 11.3, 'left', 3, 1, 1.15, keep_with_next=True)
        add_run(p, 'Bài tập tự kiểm tra:', size=11.3, bold=True, color=BLUE)
        ex_items = []
        for ei, ex in enumerate(g['exercises'], 1):
            prompt, answer, note = ex[:3]
            ep = doc.add_paragraph()
            _set_para(ep, 10.9, 'left', 0, 1, 1.16, left_indent=0.85, first_line_indent=-0.5,
                      keep_together=True)
            add_run(ep, f'{ei}. ', size=10.9, bold=True, color=BLUE)
            add_run(ep, prompt, size=10.9)
            ex_items.append({'kind': 'fill', 'q': prompt, 'options': [], 'answer': answer,
                             'explanation': note})
        # Đáp án bài tập: dùng khối riêng, không lặp đề
        tp = doc.add_paragraph(); _set_para(tp, 10.0, 'left', 3, 1, 1.1, keep_with_next=True)
        add_run(tp, '✓ Đáp án bài tập 2.' + str(gi), size=10.0, bold=True, color=GREEN)
        for ei, item in enumerate(ex_items, 1):
            ap = doc.add_paragraph()
            _set_para(ap, 9.5, 'left', 0, 1.2, 1.13, left_indent=0.75, first_line_indent=-0.5,
                      keep_together=True)
            _shade_paragraph(ap, 'F1F8EE')
            add_run(ap, f'{ei}. ', size=9.5, bold=True, color=GREEN)
            add_run(ap, f"{item['answer']} — {item['explanation']}", size=9.5)


# ------------------------------------------------------------------
# Phần 3: Hội thoại
# ------------------------------------------------------------------
def render_dialogue_table(doc, dialogue):
    lines = dialogue['lines']
    table = doc.add_table(rows=1, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table, 'B4C6E7', 4)
    set_table_cell_margins(table, top=50, left=75, bottom=50, right=75)
    widths = [2.2, 14.6]
    set_col_widths(table, widths)
    hdr = table.rows[0]
    set_row_cant_split(hdr); set_repeat_table_header(hdr)
    for i, h in enumerate(['Người nói', 'Lời thoại (tiếng Hàn – phiên âm – bản dịch)']):
        c = hdr.cells[i]; set_cell_shading(c, HEADER_FILL)
        write_cell(c, h, size=8.8, header=True, align='center')
    for li, (speaker, ko, vi) in enumerate(lines):
        row = table.add_row(); set_row_cant_split(row)
        c0, c1 = row.cells
        if li % 2 == 1:
            set_cell_shading(c0, ZEBRA_FILL); set_cell_shading(c1, ZEBRA_FILL)
        set_cell_shading(c0, LIGHT_BLUE if li % 2 == 0 else 'E3EEF9')
        p0 = _clear_cell(c0); _set_para(p0, 9.8, 'center', 0, 0, 1.1)
        add_run(p0, speaker, size=9.8, bold=True, color=BLUE)
        p1 = _clear_cell(c1); _set_para(p1, 11.3, 'left', 0, 1, 1.18)
        add_run(p1, ko, size=11.4, color=DARK)
        p2 = c1.add_paragraph(); _set_para(p2, 8.7, 'left', 0, 1, 1.08)
        rom = romanize(ko)
        add_run(p2, 'Phiên âm (Revised Romanization – tham khảo): ', size=8.3, bold=True, color=GRAY)
        add_run(p2, rom, size=8.7, italic=True, color=GRAY)
        p3 = c1.add_paragraph(); _set_para(p3, 10.2, 'left', 0, 0, 1.12)
        add_run(p3, vi, size=10.2, italic=True, color='3B4A5A')
    for row in table.rows:
        for ci, w in enumerate(widths):
            row.cells[ci].width = Cm(w)
    return table


def render_part3(doc, lesson):
    dialogues = lesson['dialogues']
    add_heading(doc, f'PHẦN 3. HỘI THOẠI ({len(dialogues)} HỘI THOẠI)', level=2)
    add_paragraph(doc, 'Đọc to theo vai, chú ý ngữ điệu và kính ngữ. Phần phiên âm hội thoại dùng Revised Romanization để tham khảo; '
                       'khi luyện nói, hãy ưu tiên nghe và bắt chước cách đọc tiếng Hàn. Sau mỗi hội thoại là ghi chú, bài tập thay thế và câu hỏi phản xạ.',
                  size=10.6, italic=True, color=GRAY, space_after=4)
    for di, d in enumerate(dialogues, 1):
        add_heading(doc, f'3.{di}. {d["title"]}', level=3)
        if d.get('context'):
            _labeled(doc, 'Bối cảnh', d['context'], size=10.7, label_color=GRAY, space_after=3)
        render_dialogue_table(doc, d)
        add_caption(doc, f'Bảng 3.{di}. Hội thoại “{d["title"]}” – Bài {lesson["num"]}.')
        if d.get('notes'):
            p = doc.add_paragraph(); _set_para(p, 11.2, 'left', 3, 1, 1.15, keep_with_next=True)
            add_run(p, 'Ghi chú trọng tâm:', size=11.2, bold=True, color=BLUE)
            for n in d['notes']:
                add_bullet(doc, n, size=10.8, parse='both', bold_color=BLUE)
        sub = d.get('substitution') or {}
        if sub:
            box_lines = []
            if sub.get('pattern'):
                box_lines.append('Mẫu câu: ' + sub['pattern'])
            if sub.get('items'):
                box_lines.append('Từ/cụm từ thay thế: ' + '  |  '.join(str(x) for x in sub['items']))
            if sub.get('example'):
                box_lines.append('Ví dụ thay thế: ' + sub['example'])
            add_box(doc, f'Bài tập thay thế 3.{di}', box_lines, fill=LIGHT_BLUE, border='5B9BD5',
                    title_color=BLUE, font_size=10.6)
        if d.get('reflex'):
            p = doc.add_paragraph(); _set_para(p, 11.2, 'left', 2, 1, 1.15, keep_with_next=True)
            add_run(p, 'Câu hỏi phản xạ (trả lời bằng tiếng Hàn):', size=11.2, bold=True, color=BLUE)
            for ri, r in enumerate(d['reflex'], 1):
                add_numbered(doc, ri, r, size=10.8)


# ------------------------------------------------------------------
# Phần 4: Nghe
# ------------------------------------------------------------------
def render_part4(doc, lesson):
    levels = lesson['listening']
    add_heading(doc, f'PHẦN 4. LUYỆN NGHE – 3 CẤP ĐỘ (đọc script)', level=2)
    add_box(doc, 'Lưu ý về âm thanh', [
        'Sách không kèm file thu âm. Giáo viên hoặc một bạn học đọc to script; người tự học có thể tự đọc to script, '
        'ghi âm lại bằng điện thoại rồi nghe lại, hoặc đọc script 2 lần và trả lời câu hỏi trước khi xem bản dịch/đáp án.',
        'Quy trình gợi ý: nghe/đọc script lần 1 để nắm ý chính → trả lời câu hỏi → nghe/đọc lần 2 để kiểm tra → xem đáp án và giải thích.',
    ], fill=LIGHT_YELLOW, border='BF9000', title_color='7F6000', font_size=10.2)
    qno = 1
    for li, lv in enumerate(levels, 1):
        add_heading(doc, f'4.{li}. Cấp độ {lv["level"]} – {lv["title"]}', level=3)
        if lv.get('goal'):
            _labeled(doc, 'Mục tiêu', lv['goal'], size=10.8, label_color=GRAY, space_after=3)
        script_lines = [f'{i}. {line}' for i, line in enumerate(lv['script'], 1)]
        add_box(doc, 'SCRIPT – đọc to', script_lines, fill='F4F8FC', border='8EA9DB',
                title_color=BLUE, font_size=10.6)
        trans_lines = [f'{i}. {line}' for i, line in enumerate(lv['translation'], 1)]
        add_box(doc, 'BẢN DỊCH THAM KHẢO', trans_lines, fill='FAFBFD', border='C9D6E8',
                title_color=GRAY, font_size=9.8)
        p = doc.add_paragraph(); _set_para(p, 11.2, 'left', 3, 1, 1.15, keep_with_next=True)
        add_run(p, f'Câu hỏi nghe hiểu (cấp độ {lv["level"]}):', size=11.2, bold=True, color=BLUE)
        qs = [qb.authored_to_q(q) for q in lv['questions']]
        for q in qs:
            render_question(doc, qno, q)
            qno += 1
        render_answers(doc, qs, start=qno - len(qs), title=f'Đáp án & giải thích – phần nghe cấp độ {lv["level"]}')


# ------------------------------------------------------------------
# Phần 5: Đọc hiểu
# ------------------------------------------------------------------
def render_part5(doc, lesson):
    readings = lesson['reading']
    add_heading(doc, f'PHẦN 5. ĐỌC HIỂU ({len(readings)} BÀI ĐỌC)', level=2)
    add_paragraph(doc, 'Đọc bài khóa một lượt để nắm ý chính, đọc kỹ lần hai để trả lời câu hỏi, sau đó mới đối chiếu đáp án và bản dịch tham khảo. '
                       'Ghi lại các từ/cấu trúc mới vào phần ghi chép của người học.',
                  size=10.6, italic=True, color=GRAY, space_after=4)
    qno = 1
    for ri, rd in enumerate(readings, 1):
        add_heading(doc, f'5.{ri}. {rd["title"]}', level=3)
        add_reading_box(doc, rd['ko'])
        if rd.get('vocab'):
            p = doc.add_paragraph(); _set_para(p, 10.5, 'left', 2, 2, 1.18)
            add_run(p, 'Từ vựng chính: ', size=10.5, bold=True, color=BLUE)
            add_run(p, ' · '.join(f'{k} ({vi})' for k, vi in rd['vocab']), size=10.4, color=DARK)
        p = doc.add_paragraph(); _set_para(p, 11.2, 'left', 3, 1, 1.15, keep_with_next=True)
        add_run(p, f'Câu hỏi đọc hiểu – bài đọc {ri}:', size=11.2, bold=True, color=BLUE)
        qs = [qb.authored_to_q(q) for q in rd['questions']]
        for q in qs:
            q['q'] = f'Bài đọc {ri}: {q["q"]}'
            render_question(doc, qno, q)
            qno += 1
        render_answers(doc, qs, start=qno - len(qs), title=f'Đáp án & giải thích – bài đọc {ri}')
        add_box(doc, 'BẢN DỊCH THAM KHẢO', [rd['vi']], fill='FAFBFD', border='C9D6E8',
                title_color=GRAY, font_size=10.3)


# ------------------------------------------------------------------
# Phần 6: Viết
# ------------------------------------------------------------------
def render_part6(doc, lesson, num):
    w = lesson['writing']
    add_heading(doc, 'PHẦN 6. LUYỆN VIẾT', level=2)
    # 6.1
    add_heading(doc, '6.1. Điền từ/cụm từ còn thiếu vào câu', level=3)
    completes = w['complete']
    for i, item in enumerate(completes, 1):
        prompt, answer, note = item[:3]
        add_numbered(doc, i, prompt, size=10.8, space_after=1)
    tp = doc.add_paragraph(); _set_para(tp, 10.2, 'left', 3, 1, 1.1, keep_with_next=True)
    add_run(tp, '✓ Đáp án phần 6.1', size=10.2, bold=True, color=GREEN)
    for i, item in enumerate(completes, 1):
        prompt, answer, note = item[:3]
        p = doc.add_paragraph()
        _set_para(p, 9.8, 'left', 0, 1.5, 1.14, left_indent=0.75, first_line_indent=-0.5,
                  keep_together=True)
        _shade_paragraph(p, 'F1F8EE')
        add_run(p, f'{i}. ', size=9.8, bold=True, color=GREEN)
        add_run(p, f'{answer} — {note}', size=9.8)
    # 6.2
    add_heading(doc, '6.2. Viết câu theo mẫu', level=3)
    add_paragraph(doc, 'Đọc yêu cầu bằng tiếng Việt, tự viết câu tiếng Hàn vào vở, sau đó đối chiếu câu mẫu và ghi chú. '
                       'Có thể thay từ trong câu mẫu bằng thông tin của bản thân để tạo câu mới.', size=10.6, italic=True, color=GRAY, space_after=3)
    rows = [[f'{i}. {m[0]}', {'text': m[1], 'bold': True, 'color': BLUE}, m[2]] for i, m in enumerate(w['model'], 1)]
    add_table(doc, ['Yêu cầu', 'Câu mẫu tiếng Hàn', 'Ghi chú'], rows, [5.0, 6.2, 5.6],
              font_size=9.4, bold_first_col=False)
    add_caption(doc, f'Bảng 6.{num}. Câu mẫu phần luyện viết.')
    # 6.3
    para = w['paragraph']
    add_heading(doc, '6.3. Viết đoạn văn', level=3)
    add_box(doc, 'ĐỀ BÀI', [para['prompt']], fill=LIGHT_BLUE, border='5B9BD5', title_color=BLUE, font_size=10.8)
    p = doc.add_paragraph(); _set_para(p, 10.8, 'left', 2, 1, 1.18)
    add_run(p, 'Từ vựng gợi ý: ', size=10.8, bold=True, color=BLUE)
    add_run(p, ' · '.join(para.get('suggested_vocab', [])), size=10.7)
    p = doc.add_paragraph(); _set_para(p, 10.8, 'left', 0, 3, 1.18)
    add_run(p, 'Ngữ pháp gợi ý: ', size=10.8, bold=True, color=BLUE)
    add_run(p, ' · '.join(para.get('suggested_grammar', [])), size=10.7)
    add_box(doc, 'BÀI MẪU (tham khảo)', [para['sample_ko'], 'Bản dịch: ' + para['sample_vi']],
            fill='F4F8FC', border='8EA9DB', title_color=BLUE, font_size=10.6)
    p = doc.add_paragraph(); _set_para(p, 10.8, 'left', 2, 1, 1.15, keep_with_next=True)
    add_run(p, 'Tiêu chí chấm điểm (rubric – tổng 10 điểm):', size=10.8, bold=True, color=BLUE)
    for r in para.get('rubric', []):
        add_bullet(doc, r, size=10.4)
    add_learner_notes(doc, lines=4)


# ------------------------------------------------------------------
# Phần 7: Văn hóa
# ------------------------------------------------------------------
def render_part7(doc, lesson):
    c = lesson['culture']
    add_heading(doc, 'PHẦN 7. VĂN HÓA HÀN QUỐC', level=2)
    add_heading(doc, c['title'], level=3)
    add_reading_box(doc, c['content'], fill='FFF9E8', border='E2C56B', font_size=11.2)
    p = doc.add_paragraph(); _set_para(p, 11.0, 'left', 3, 1, 1.15, keep_with_next=True)
    add_run(p, 'Góc suy ngẫm & kết nối văn hóa:', size=11.0, bold=True, color='7F6000')
    for q in [
        'Nội dung trên giúp em hiểu thêm điều gì về văn hóa hoặc đời sống Hàn Quốc? Hãy tóm tắt bằng 2–3 câu.',
        'Em hãy so sánh nội dung này với một phong tục/thói quen tương ứng ở Việt Nam (giống và khác ở điểm nào?).',
        'Nếu gặp người Hàn Quốc trong bối cảnh được nói đến, em sẽ lưu ý điều gì để thể hiện sự tôn trọng?',
    ]:
        add_bullet(doc, q, size=10.6)


# ------------------------------------------------------------------
# Phần 8: Ôn tập + ngân hàng + đề kiểm tra nhanh
# ------------------------------------------------------------------
def render_part8(doc, lesson, sections, mini_test, num):
    add_heading(doc, 'PHẦN 8. ÔN TẬP & NGÂN HÀNG CÂU HỎI', level=2)
    add_heading(doc, '8.1. Tóm tắt kiến thức trọng tâm', level=3)
    p = doc.add_paragraph(); _set_para(p, 11.2, 'left', 1, 2, 1.2)
    add_run(p, 'Ngữ pháp trọng tâm: ', size=11.2, bold=True, color=BLUE)
    add_run(p, ' · '.join(g['name'] for g in lesson['grammar']), size=11.1)
    rows = [[g['name'], g['formula'],
             {'text': f"{qb.strip_all(g['examples'][0][0])} — {g['examples'][0][1]}", 'parse': 'none'}]
            for g in lesson['grammar']]
    add_table(doc, ['Cấu trúc', 'Công thức', 'Ví dụ tiêu biểu'], rows, [3.2, 5.2, 8.4],
              font_size=8.9)
    add_caption(doc, f'Bảng 8.{num}a. Tóm tắt 4 cấu trúc ngữ pháp trọng tâm của bài.')
    add_box(doc, 'Tóm tắt nội dung bài học', [
        f'Chủ đề: {lesson["title_ko"]} – {lesson["title_vi"]}.',
        f'Từ vựng cốt lõi: {len(lesson["vocab"])} từ; ngữ pháp: {len(lesson["grammar"])} cấu trúc; '
        f'hội thoại: {len(lesson["dialogues"])}; luyện nghe: {len(lesson["listening"])} cấp độ; '
        f'đọc hiểu: {len(lesson["reading"])} bài; viết: điền từ – theo mẫu – đoạn văn.',
        'Ngân hàng câu hỏi bên dưới gồm 202 câu thuộc 20 dạng, mỗi câu có đáp án và giải thích tiếng Việt. '
        'Hãy tự làm trước khi xem phần đáp án của từng dạng.',
    ], fill=LIGHT_BLUE, border='5B9BD5', title_color=BLUE, font_size=10.3)

    add_heading(doc, '8.2. Ngân hàng câu hỏi 202 câu – 20 dạng', level=3)
    add_paragraph(doc, 'Mỗi dạng dưới đây gồm các câu hỏi trắc nghiệm hoặc tự luận ngắn, được xây dựng trực tiếp từ từ vựng, '
                       'câu ví dụ, hội thoại, bài nghe, bài đọc và văn hóa của bài. Đáp án kèm giải thích được đặt ngay sau mỗi dạng. '
                       'Với câu tự luận ngắn (Dạng 7, 15), hãy viết câu trả lời ra vở rồi tự chấm theo đáp án.',
                  size=10.4, italic=True, color=GRAY, space_after=3)
    overview = []
    for si, sec in enumerate(sections, 1):
        short = sec['title'].split('. ', 1)[1] if '. ' in sec['title'] else sec['title']
        overview.append([f'{si}', short, f'{len(sec["questions"])}'])
    add_table(doc, ['Dạng', 'Nội dung', 'Số câu'], overview, [1.3, 12.3, 3.2],
              font_size=9.0, align_center_cols=[0, 2])
    add_caption(doc, 'Bảng 8.{0}b. Cấu trúc 20 dạng câu hỏi (tổng 202 câu).'.format(num))
    for si, sec in enumerate(sections, 1):
        add_heading(doc, f'{sec["title"]} ({len(sec["questions"])} câu)', level=4)
        render_question_set(doc, sec['questions'], start=1,
                            title=f'Đáp án & giải thích – {sec["title"].split(".")[0]}')

    add_heading(doc, '8.3. Đề kiểm tra nhanh cuối bài (20 câu)', level=3)
    add_paragraph(doc, 'Đề gồm 20 câu, mỗi câu được chọn từ một trong 20 dạng của ngân hàng câu hỏi phía trên '
                       '(mỗi câu ghi rõ dạng nguồn). Thời gian gợi ý: 25 phút. Hãy làm hết 20 câu rồi mới xem đáp án.',
                  size=10.4, italic=True, color=GRAY, space_after=3)
    for mi, entry in enumerate(mini_test, 1):
        short = entry['section_title'].split('. ', 1)[1] if '. ' in entry['section_title'] else entry['section_title']
        cp = doc.add_paragraph()
        _set_para(cp, 8.8, 'left', 2, 0, 1.05, left_indent=0.72, keep_with_next=True)
        add_run(cp, f'Dạng {entry["section_index"] + 1}: {short}', size=8.8, italic=True, color=GRAY)
        render_question(doc, mi, entry['question'])
    render_answers(doc, [e['question'] for e in mini_test], start=1,
                   title='Đáp án & giải thích – Đề kiểm tra nhanh cuối bài')


# ------------------------------------------------------------------
# Render toàn bộ bài học
# ------------------------------------------------------------------
def render_lesson(doc, lesson, sections, mini_test):
    num = lesson['num']
    add_heading(doc, f'BÀI {num:02d}  ·  {lesson["title_ko"]} – {lesson["title_vi"]}', level=1,
                page_break_before=True)
    # Khung mở đầu bài học
    add_box(doc, 'MỤC TIÊU BÀI HỌC', [lesson['goal']] + ['• ' + o for o in lesson['objectives']],
            fill=LIGHT_BLUE, border='5B9BD5', title_color=BLUE, font_size=10.7)
    info = [[
        f'Bài {num:02d}',
        f'{lesson["title_ko"]} – {lesson["title_vi"]}',
        f'{len(lesson["vocab"])} từ',
        f'{len(lesson["grammar"])} cấu trúc',
        f'{len(lesson["dialogues"])} hội thoại',
        f'{len(lesson["listening"])} cấp độ nghe · {len(lesson["reading"])} bài đọc',
        '202 câu / 20 dạng',
    ]]
    add_table(doc, ['Bài', 'Chủ đề', 'Từ vựng', 'Ngữ pháp', 'Hội thoại', 'Nghe – Đọc', 'Câu hỏi'], info,
              [1.1, 3.2, 1.7, 2.0, 1.9, 3.5, 3.4], font_size=8.5, align_center_cols=[0, 2, 3, 4, 6], zebra=False)
    render_part1(doc, lesson)
    render_part2(doc, lesson)
    render_part3(doc, lesson)
    render_part4(doc, lesson)
    render_part5(doc, lesson)
    render_part6(doc, lesson, num)
    render_part7(doc, lesson)
    render_part8(doc, lesson, sections, mini_test, num)
