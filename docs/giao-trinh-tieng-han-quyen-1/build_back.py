# -*- coding: utf-8 -*-
"""Bảng tổng hợp từ vựng và ngữ pháp toàn bộ 15 bài (tra cứu cuối sách)."""
from docx.shared import Cm

from docx_helpers import (
    BLUE, GRAY, NAVY,
    add_run, add_paragraph, add_heading, add_caption, add_table, add_box,
    LIGHT_BLUE,
)
from question_bank import strip_all


def render_vocab_summary(doc, lessons, bank_counts=None):
    add_heading(doc, 'BẢNG TỔNG HỢP TỪ VỰNG 15 BÀI', level=1, page_break_before=True)
    total_vocab = sum(len(ls['vocab']) for ls in lessons)
    total_grammar = sum(len(ls['grammar']) for ls in lessons)
    total_bank = sum(bank_counts.values()) if bank_counts else 0
    add_paragraph(doc, f'Bảng tổng hợp dưới đây gồm toàn bộ {total_vocab} lượt từ vựng cốt lõi của 15 bài (một số từ được ôn tập lại ở bài sau và được ghi chú rõ). '
                       'Mỗi mục gồm tiếng Hàn, phiên âm gợi ý, nghĩa tiếng Việt và từ loại. Người học nên dùng bảng này để tra cứu nhanh, '
                       'che cột nghĩa để tự kiểm tra và đánh dấu các từ còn quên.', size=11.5, first_line_indent=0.8, space_after=5)
    overview = []
    for ls in lessons:
        overview.append([f"{ls['num']:02d}", f"{ls['title_ko']} – {ls['title_vi']}", str(len(ls['vocab'])),
                         str(len(ls['grammar'])), str(bank_counts.get(ls['num'], 0)) if bank_counts else '202'])
    overview.append(['', 'TỔNG CỘNG', str(total_vocab), str(total_grammar), str(total_bank) if bank_counts else str(202 * len(lessons))])
    add_table(doc, ['Bài', 'Chủ đề', 'Số từ vựng', 'Số cấu trúc ngữ pháp', 'Số câu ngân hàng'], overview,
              [1.2, 8.2, 2.3, 2.8, 2.3], font_size=9.4, align_center_cols=[0, 2, 3, 4], bold_first_col=True)
    add_caption(doc, 'Bảng TH.1. Thống kê số lượng từ vựng, ngữ pháp và câu hỏi theo từng bài.')

    for ls in lessons:
        add_heading(doc, f"Bài {ls['num']:02d} · {ls['title_ko']} – {ls['title_vi']} ({len(ls['vocab'])} từ)", level=2)
        rows = []
        for vi_idx, v in enumerate(ls['vocab'], 1):
            rows.append([str(vi_idx), v[0], v[1], v[2], v[3]])
        add_table(doc, ['#', 'Tiếng Hàn', 'Phiên âm', 'Nghĩa tiếng Việt', 'Từ loại'], rows,
                  [0.9, 3.0, 3.2, 7.6, 2.1], font_size=8.7, align_center_cols=[0])
        add_caption(doc, f"Bảng TH.{ls['num'] + 1}. Từ vựng Bài {ls['num']:02d} – {ls['title_ko']} ({ls['title_vi']}).")


def render_grammar_summary(doc, lessons):
    add_heading(doc, 'BẢNG TỔNG HỢP NGỮ PHÁP 15 BÀI', level=1, page_break_before=True)
    total_grammar = sum(len(ls['grammar']) for ls in lessons)
    add_paragraph(doc, f'Bảng tổng hợp ngữ pháp gồm {total_grammar} cấu trúc trọng tâm của 15 bài (4 cấu trúc/bài), trình bày theo Bài – Cấu trúc – Ý nghĩa – Công thức – Ví dụ tiêu biểu. '
                       'Đây là công cụ tra cứu nhanh khi làm bài tập, luyện viết và ôn thi TOPIK I; để hiểu đầy đủ quy tắc chia dạng, quy tắc 받침, '
                       'bất quy tắc và lỗi thường gặp, hãy quay lại Phần 2 của từng bài.', size=11.5, first_line_indent=0.8, space_after=5)
    add_box(doc, 'Gợi ý sử dụng bảng ngữ pháp', [
        'Che cột “Công thức” và “Ví dụ”, nhìn cột “Cấu trúc” để tự nhắc lại công thức và đặt câu mới.',
        'Nhóm các cấu trúc theo chức năng: chỉ tố – nối câu – thời gian – nguyên nhân – điều kiện – kính ngữ – danh từ hóa – mục đích.',
        'Mỗi ngày chọn 5 cấu trúc bất kỳ, viết 2 câu mới cho mỗi cấu trúc và nhờ giáo viên/bạn học kiểm tra.',
    ], fill=LIGHT_BLUE, border='5B9BD5', title_color=BLUE, font_size=10.6, bullet_lines=True)
    for ls in lessons:
        add_heading(doc, f"Bài {ls['num']:02d} · {ls['title_ko']} – {ls['title_vi']} ({len(ls['grammar'])} cấu trúc)", level=2)
        rows = []
        for g in ls['grammar']:
            ex_ko, ex_vi = g['examples'][0]
            rows.append([g['name'], g['meaning'], g['formula'],
                         {'text': f"{strip_all(ex_ko)}\n{ex_vi}", 'parse': 'none'}])
        add_table(doc, ['Cấu trúc', 'Ý nghĩa', 'Công thức', 'Ví dụ tiêu biểu'], rows,
                  [3.1, 4.5, 4.4, 4.8], font_size=8.5)
        add_caption(doc, f"Bảng TH.{ls['num'] + 16}. Ngữ pháp Bài {ls['num']:02d} – {ls['title_ko']} ({ls['title_vi']}).")
