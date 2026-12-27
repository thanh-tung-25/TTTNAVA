# -*- coding: utf-8 -*-
"""Phần đầu sách: thiết lập trang, bìa, lời nói đầu, hướng dẫn sử dụng, mục lục tự động."""
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

from docx_helpers import (
    LATIN_FONT, EAST_FONT, CONTENT_WIDTH_CM, NAVY, BLUE, MID_BLUE, DARK, GRAY,
    GREEN, LIGHT_BLUE, LIGHT_YELLOW, LIGHT_GREEN, LIGHT_GRAY, HEADER_FILL, ZEBRA_FILL,
    set_style_fonts, add_run, add_rich, add_paragraph, add_heading, add_bullet,
    add_numbered, add_caption, add_table, add_box, add_formula_box, add_learner_notes,
    add_reading_box, add_field, add_toc_field, set_paragraph_bottom_border,
    set_cell_shading, set_cell_border, set_col_widths, set_table_cell_margins,
    set_row_cant_split, write_cell, _set_para, _clear_cell, set_style_font,
)

BOOK_TITLE = 'GIÁO TRÌNH TIẾNG HÀN – QUYỂN 1 – SƠ CẤP 1'
BOOK_SHORT = 'Giáo trình tiếng Hàn · Quyển 1 – Sơ cấp 1'


def _clear_header_footer(part):
    for p in list(part.paragraphs):
        p._p.getparent().remove(p._p)
    return part.add_paragraph()


def setup_document():
    from docx import Document
    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Cm(21.0)
    sec.page_height = Cm(29.7)
    sec.top_margin = Cm(2.0)
    sec.bottom_margin = Cm(2.0)
    sec.left_margin = Cm(2.1)
    sec.right_margin = Cm(2.1)
    sec.header_distance = Cm(1.0)
    sec.footer_distance = Cm(1.0)
    sec.different_first_page_header_footer = True

    # --- Style Normal ---
    normal = doc.styles['Normal']
    set_style_font(normal, size=12, color=DARK, latin=LATIN_FONT, east=EAST_FONT)
    pf = normal.paragraph_format
    pf.line_spacing = 1.25
    pf.space_after = Pt(3)
    pf.space_before = Pt(0)

    # --- Heading styles ---
    specs = {
        1: (20, NAVY, 0, 12),
        2: (14.5, BLUE, 12, 6),
        3: (12.5, MID_BLUE, 9, 4),
        4: (11.5, DARK, 6, 2),
    }
    for lvl, (size, color, sb, sa) in specs.items():
        st = doc.styles[f'Heading {lvl}']
        set_style_font(st, size=size, bold=True, color=color, latin=LATIN_FONT, east=EAST_FONT)
        st.paragraph_format.space_before = Pt(sb)
        st.paragraph_format.space_after = Pt(sa)
        st.paragraph_format.keep_with_next = True
        st.paragraph_format.line_spacing = 1.12

    # --- Caption / Quote styles for TOC/index ---
    for name, size, color in (('TOC 1', 12, NAVY), ('TOC 2', 11, DARK), ('TOC 3', 10.5, GRAY)):
        try:
            st = doc.styles[name]
        except KeyError:
            continue
        set_style_font(st, size=size, color=color, latin=LATIN_FONT, east=EAST_FONT)
        st.paragraph_format.space_after = Pt(1)
        st.paragraph_format.space_before = Pt(0)

    # --- Header: mặc định (từ trang 2) ---
    header = sec.header
    hp = _clear_header_footer(header)
    hp.paragraph_format.tab_stops.add_tab_stop(Cm(CONTENT_WIDTH_CM), WD_TAB_ALIGNMENT.RIGHT)
    _set_para(hp, 8.5, 'left', 0, 2, 1.0)
    add_run(hp, BOOK_TITLE, size=8.5, bold=True, color=BLUE)
    add_run(hp, '\t' + '15 bài · Sơ cấp 1', size=8.5, italic=True, color=GRAY)
    set_paragraph_bottom_border(hp, color='B4C6E7', sz=6)
    # Header trang đầu (bìa) để trống
    first_header = sec.first_page_header
    _clear_header_footer(first_header)
    first_header.paragraphs[0]._p.getparent().remove(first_header.paragraphs[0]._p)

    # --- Footer: số trang tự động ---
    footer = sec.footer
    fp = _clear_header_footer(footer)
    _set_para(fp, 8.5, 'center', 0, 0, 1.0)
    set_paragraph_bottom_border(fp, color='FFFFFF', sz=0)
    # đường kẻ trên footer
    pPr = fp._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    top = OxmlElement('w:top')
    top.set(qn('w:val'), 'single'); top.set(qn('w:sz'), '4')
    top.set(qn('w:space'), '4'); top.set(qn('w:color'), 'B4C6E7')
    pBdr.append(top); pPr.append(pBdr)
    add_run(fp, 'Giáo trình tiếng Hàn – Quyển 1 – Sơ cấp 1   ·   Trang ', size=8.5, color=GRAY)
    add_field(fp, 'PAGE', '1', size=8.5, color=BLUE, bold=True)
    add_run(fp, ' / ', size=8.5, color=GRAY)
    add_field(fp, 'NUMPAGES', '1', size=8.5, color=GRAY)
    first_footer = sec.first_page_footer
    _clear_header_footer(first_footer)
    first_footer.paragraphs[0]._p.getparent().remove(first_footer.paragraphs[0]._p)

    # Cập nhật field khi mở Word
    settings = doc.settings.element
    update = settings.find(qn('w:updateFields'))
    if update is None:
        update = OxmlElement('w:updateFields')
        settings.append(update)
    update.set(qn('w:val'), 'false')
    return doc


def _spacer(doc, pts=8):
    p = doc.add_paragraph()
    _set_para(p, pts, 'left', 0, 0, 1.0)
    return p


def render_cover(doc, lessons):
    _spacer(doc, 10)
    # Banner
    banner = doc.add_table(rows=1, cols=1)
    banner.alignment = WD_TABLE_ALIGNMENT.CENTER
    banner.autofit = False
    set_table_cell_margins(banner, top=260, left=260, bottom=260, right=260)
    set_col_widths(banner, [CONTENT_WIDTH_CM])
    cell = banner.rows[0].cells[0]
    set_cell_shading(cell, NAVY)
    set_cell_border(cell, top={'sz': 4, 'color': NAVY}, bottom={'sz': 4, 'color': NAVY},
                    left={'sz': 4, 'color': NAVY}, right={'sz': 4, 'color': NAVY})
    p = _clear_cell(cell)
    _set_para(p, 12, 'center', 0, 4, 1.2)
    add_run(p, 'GIÁO TRÌNH TIẾNG HÀN CHO NGƯỜI VIỆT NAM', size=12, bold=True, color='D6E4F5')
    p = cell.add_paragraph(); _set_para(p, 32, 'center', 16, 2, 1.05)
    add_run(p, 'GIÁO TRÌNH', size=32, bold=True, color='FFFFFF')
    p = cell.add_paragraph(); _set_para(p, 40, 'center', 0, 2, 1.02)
    add_run(p, 'TIẾNG HÀN', size=40, bold=True, color='FFFFFF')
    p = cell.add_paragraph(); _set_para(p, 22, 'center', 10, 2, 1.1)
    add_run(p, 'QUYỂN 1  –  SƠ CẤP 1', size=22, bold=True, color='FFD966')
    p = cell.add_paragraph(); _set_para(p, 14, 'center', 4, 0, 1.2)
    add_run(p, '한국어 교재 1  ·  초급 1', size=14, bold=True, color='D6E4F5')

    _spacer(doc, 8)
    p = add_paragraph(doc, '', align='center', space_after=2)
    add_run(p, '15 bài học · 8 phần/bài · Ngân hàng câu hỏi & đề kiểm tra tổng hợp có đáp án', size=12.5, bold=True, color=BLUE)
    p = add_paragraph(doc, '', align='center', space_after=10)
    add_run(p, 'Từ vựng · Ngữ pháp · Hội thoại · Nghe – Đọc – Viết · Văn hóa · Luyện thi TOPIK I', size=11, italic=True, color=GRAY)

    # Bảng 15 bài học (3 cột × 5 dòng)
    items = [f"Bài {ls['num']:02d} · {ls['title_ko']} – {ls['title_vi']}" for ls in lessons]
    rows = []
    for r in range(5):
        rows.append([items[r], items[r + 5], items[r + 10]])
    tbl = doc.add_table(rows=5, cols=3)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    set_table_cell_margins(tbl, top=70, left=80, bottom=70, right=80)
    set_col_widths(tbl, [5.6, 5.6, 5.6])
    for ri, row in enumerate(rows):
        for ci, text in enumerate(row):
            c = tbl.rows[ri].cells[ci]
            set_cell_shading(c, LIGHT_BLUE if ri % 2 == 0 else 'F7FAFE')
            set_cell_border(c, top={'sz': 4, 'color': 'B4C6E7'}, bottom={'sz': 4, 'color': 'B4C6E7'},
                            left={'sz': 4, 'color': 'B4C6E7'}, right={'sz': 4, 'color': 'B4C6E7'})
            write_cell(c, text, size=9.5, align='center', color=DARK)
            c.paragraphs[0].runs[0].bold = True
            c.paragraphs[0].runs[0].font.color.rgb = None
    _spacer(doc, 10)

    # Khung thông tin cuốn sách
    info = [
        ('Trình độ', 'Sơ cấp 1 – dành cho người mới bắt đầu (tương đương phần đầu TOPIK I)'),
        ('Cấu trúc', '15 bài học × 8 phần + Ôn tập tổng hợp + Bài kiểm tra cuối khóa + Đáp án + Bảng tổng hợp'),
        ('Câu hỏi', '15 × 202 câu ngân hàng bài học (có đáp án, giải thích) + 15 đề kiểm tra nhanh + 80 câu hỏi mới và 2 bài viết cho bài kiểm tra tổng hợp'),
        ('Phương pháp', 'Học từ vựng theo ví dụ → nắm ngữ pháp → luyện hội thoại → nghe – đọc – viết → văn hóa → luyện đề có giải thích'),
    ]
    t = doc.add_table(rows=0, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    set_table_cell_margins(t, top=65, left=110, bottom=65, right=110)
    set_col_widths(t, [3.0, 13.8])
    for k, v in info:
        row = t.add_row()
        set_row_cant_split(row)
        c0, c1 = row.cells
        set_cell_shading(c0, LIGHT_YELLOW)
        set_cell_border(c0, top={'sz': 4, 'color': 'E2C56B'}, bottom={'sz': 4, 'color': 'E2C56B'},
                        left={'sz': 4, 'color': 'E2C56B'}, right={'sz': 4, 'color': 'E2C56B'})
        set_cell_border(c1, top={'sz': 4, 'color': 'E2C56B'}, bottom={'sz': 4, 'color': 'E2C56B'},
                        left={'sz': 4, 'color': 'E2C56B'}, right={'sz': 4, 'color': 'E2C56B'})
        write_cell(c0, k, size=10, header=False, bold=True, color='7F6000')
        write_cell(c1, v, size=9.8)

    _spacer(doc, 12)
    p = add_paragraph(doc, '', align='center', space_after=1)
    add_run(p, 'Dùng để tự học · Dùng trên lớp · Có đáp án và giải thích chi tiết bằng tiếng Việt', size=10.5, bold=True, color=NAVY)
    p = add_paragraph(doc, '', align='center', space_after=0)
    add_run(p, 'Lưu ý: sách không kèm file thu âm; phần nghe cung cấp script để giáo viên/người học đọc to.', size=9, italic=True, color=GRAY)


def render_intro(doc):
    add_heading(doc, 'Lời nói đầu', level=1, page_break_before=True)
    paras = [
        '“Giáo trình tiếng Hàn – Quyển 1 – Sơ cấp 1” được biên soạn cho người Việt Nam mới bắt đầu học tiếng Hàn, '
        'hướng tới mục tiêu xây dựng nền tảng giao tiếp vững chắc và chuẩn bị cho kỳ thi TOPIK I. Giáo trình đi theo '
        'trình tự chủ đề quen thuộc: giới thiệu bản thân, trường học, sinh hoạt hằng ngày, ngày tháng, công việc, cuối tuần, '
        'mua sắm, ẩm thực, nhà ở, gia đình, thời tiết, điện thoại, sinh nhật, sở thích và giao thông.',
        'Điểm đặc trưng của giáo trình là mỗi bài học đều được tổ chức thành 8 phần rõ ràng, giúp người học đi từ tiếp nhận '
        'kiến thức đến vận dụng và tự kiểm tra: (1) từ vựng cốt lõi có phiên âm, nghĩa, từ loại, câu ví dụ và bản dịch; '
        '(2) bốn cấu trúc ngữ pháp trọng tâm với giải thích, công thức, cách chia, quy tắc 받침, bất quy tắc, ví dụ, lỗi thường gặp '
        'và bài tập; (3) hội thoại theo tình huống; (4) luyện nghe ba cấp độ; (5) đọc hiểu; (6) luyện viết; (7) văn hóa Hàn Quốc; '
        '(8) ôn tập và ngân hàng câu hỏi.',
        'Hệ thống ngân hàng câu hỏi được thiết kế đặc biệt đa dạng: mỗi bài có 202 câu hỏi thuộc 20 dạng, bao gồm nhận diện từ vựng, '
        'phiên âm, từ loại, ngữ pháp, sửa lỗi, sắp xếp câu, hội thoại, tình huống, nghe – đọc – viết tích hợp, câu hỏi luyện thi TOPIK I, '
        'văn hóa và ôn tập cuối bài. Mỗi câu đều có đáp án và giải thích bằng tiếng Việt để người học có thể tự học mà không cần giáo viên '
        'đi kèm. Các câu hỏi được xây dựng từ chính từ vựng, ví dụ, hội thoại và bài đọc của bài để bảo đảm tính nhất quán và tránh nội dung '
        'nhiễu, đồng thời vẫn có câu hỏi vận dụng, suy luận ở mức độ phù hợp với trình độ sơ cấp.',
        'Sau 15 bài, người học sẽ gặp phần Ôn tập tổng hợp, Bài kiểm tra tổng hợp cuối khóa với câu hỏi mới hoàn toàn (80 câu trắc nghiệm '
        'và 2 bài viết), kèm bảng đánh giá năng lực, bảng xếp loại, danh sách khắc phục theo từng phần và hướng dẫn tự học. Phần cuối sách '
        'là bảng tổng hợp toàn bộ từ vựng và ngữ pháp của 15 bài, thuận tiện cho việc tra cứu và ôn tập trước kỳ thi.',
        'Giáo trình có thể dùng để tự học theo lộ trình gợi ý hoặc dùng trên lớp với sự hướng dẫn của giáo viên. Khi tự học, người học nên '
        'học đều mỗi ngày, đọc to các câu ví dụ và hội thoại, làm hết bài tập trong bài trước khi mở đáp án, sau đó ghi lại lỗi sai vào phần '
        '“Ghi chép của người học”.',
    ]
    for t in paras:
        add_paragraph(doc, t, size=12, first_line_indent=0.8, space_after=6)
    add_box(doc, 'Lưu ý quan trọng về phiên âm và âm thanh', [
        'Phiên âm trong sách được viết theo cách đọc gần đúng với người Việt, dùng để hỗ trợ ghi nhớ ban đầu. Khi học hội thoại và ngữ pháp, '
        'sách dùng thêm phiên âm Revised Romanization (tham khảo) để người học làm quen với ký hiệu quốc tế.',
        'Sách KHÔNG kèm file thu âm. Phần “Luyện nghe” cung cấp script và bản dịch; giáo viên hoặc một bạn học đọc to script, hoặc người học '
        'tự đọc to rồi kiểm tra bằng câu hỏi và đáp án. Cách làm này giúp luyện phản xạ nghe mà không phụ thuộc vào thiết bị.',
        'Ngôn ngữ trong sách là tiếng Hàn chuẩn dùng trong giao tiếp sơ cấp, có chú ý khác biệt vùng miền và bối cảnh ở phần Văn hóa.',
    ], fill=LIGHT_YELLOW, border='BF9000', title_color='7F6000', font_size=10.8)
    add_learner_notes(doc, lines=4)


def render_guide(doc):
    add_heading(doc, 'Hướng dẫn sử dụng giáo trình', level=1, page_break_before=True)
    add_paragraph(doc, 'Mỗi bài học gồm 8 phần. Người học nên đi theo thứ tự dưới đây, nhưng có thể linh hoạt điều chỉnh thời lượng tùy '
                       'trình độ và mục tiêu. Bảng sau tóm tắt nội dung và cách học từng phần.', size=12, space_after=6)
    rows = [
        ['Phần 1', 'Từ vựng cốt lõi', '45–60 từ: Hàn – phiên âm – nghĩa – từ loại – ví dụ – bản dịch', 'Học theo cụm từ và câu ví dụ, không học từ rời; che cột nghĩa để tự kiểm tra.'],
        ['Phần 2', 'Ngữ pháp trọng tâm', '4 cấu trúc: giải thích, công thức, cách chia, 받침, bất quy tắc, ví dụ, lỗi thường gặp, bài tập', 'Học công thức → đọc ví dụ → làm bài tập → tự đặt 2 câu mới cho mỗi cấu trúc.'],
        ['Phần 3', 'Hội thoại', '2–3 hội thoại: bối cảnh, lời thoại (Hàn – phiên âm – Việt), ghi chú, thay thế, câu hỏi phản xạ', 'Đọc to theo cặp/nhóm, đổi vai, thay từ theo gợi ý và trả lời câu hỏi phản xạ.'],
        ['Phần 4', 'Luyện nghe (3 cấp độ)', 'Cấp độ 1 → 2 → 3: script, bản dịch, câu hỏi 4 lựa chọn, đáp án và giải thích', 'Nghe/đọc script 2 lần, trả lời câu hỏi rồi mới xem đáp án; đọc to lại toàn bộ script.'],
        ['Phần 5', 'Đọc hiểu', '2–3 bài đọc: từ vựng chính, câu hỏi, đáp án, bản dịch tham khảo', 'Đọc lướt để nắm ý, đọc kỹ để trả lời câu hỏi, sau đó mới đối chiếu bản dịch.'],
        ['Phần 6', 'Luyện viết', 'Điền từ, viết theo mẫu, viết đoạn văn có bài mẫu – bản dịch – rubric', 'Tự viết trước khi xem bài mẫu; dùng rubric để tự chấm và viết lại lần 2.'],
        ['Phần 7', 'Văn hóa Hàn Quốc', 'Đoạn đọc văn hóa, câu hỏi suy ngẫm, ghi chép của người học', 'Đọc – tóm tắt – so sánh với văn hóa Việt Nam; ghi chú điều cần lưu ý khi giao tiếp.'],
        ['Phần 8', 'Ôn tập & ngân hàng câu hỏi', 'Tóm tắt bài học, 202 câu/20 dạng có đáp án giải thích, đề kiểm tra nhanh 20 câu', 'Làm từng dạng, đối chiếu đáp án; ghi lỗi sai; sau cùng làm đề kiểm tra nhanh.'],
    ]
    add_table(doc, ['Phần', 'Nội dung', 'Thành phần', 'Cách học hiệu quả'], rows,
              [1.7, 3.0, 5.6, 6.5], font_size=9.2, align_center_cols=[0], bold_first_col=True)
    add_caption(doc, 'Bảng 0.1. Cấu trúc 8 phần của mỗi bài học và gợi ý cách học.')

    add_heading(doc, 'Trình tự học gợi ý cho mỗi bài', level=2)
    steps = [
        'Bước 1 – Làm quen (10 phút): đọc mục tiêu, nghe/đọc to bảng từ vựng một lượt, đánh dấu từ khó.',
        'Bước 2 – Học từ vựng (25 phút): học từ theo câu ví dụ; che cột nghĩa để tự kiểm tra; viết lại các từ sai.',
        'Bước 3 – Học ngữ pháp (35 phút): ghi công thức, so sánh điểm khác biệt với tiếng Việt, làm hết bài tập tự kiểm tra.',
        'Bước 4 – Luyện hội thoại (20 phút): đọc to theo vai, thay thế từ, trả lời câu hỏi phản xạ; ghi chú mẫu câu hay dùng.',
        'Bước 5 – Luyện nghe – đọc – viết (45 phút): làm lần lượt Phần 4, 5, 6; không xem đáp án trước khi hoàn thành.',
        'Bước 6 – Văn hóa & ôn tập (20 phút): đọc phần Văn hóa, tóm tắt 2–3 ý; hoàn thành sơ đồ tóm tắt bài học.',
        'Bước 7 – Luyện đề (45–60 phút): làm ngân hàng câu hỏi theo từng dạng; đối chiếu giải thích; làm đề kiểm tra nhanh cuối bài.',
        'Bước 8 – Phản tư (10 phút): ghi lại 3 lỗi sai chính, 5 từ khó nhớ và 2 cấu trúc cần ôn lại vào phần ghi chép.',
    ]
    for s in steps:
        add_bullet(doc, s, size=11.3, parse='none')

    add_heading(doc, 'Quy ước trình bày và ký hiệu', level=2)
    rows2 = [
        ['{...}', 'Từ/cụm từ trọng tâm trong câu ví dụ từ vựng (in đậm trong sách).'],
        ['[[...]]', 'Cấu trúc ngữ pháp trọng tâm trong câu ví dụ ngữ pháp (in đậm trong sách).'],
        ['A / B / C / D', 'Bốn lựa chọn của câu hỏi trắc nghiệm; chỉ có một phương án đúng.'],
        ['_____', 'Chỗ trống cần điền từ/cấu trúc.'],
        ['(đọc script)', 'Nghe hiểu không dùng file thu âm; giáo viên/người học đọc to script trong sách.'],
        ['Phiên âm', 'Phiên âm gần đúng theo tiếng Việt để ghi nhớ; phiên âm hội thoại dùng Revised Romanization (tham khảo).'],
        ['Đáp án', 'Mỗi câu hỏi và bài tập đều có đáp án kèm giải thích; nên tự làm trước khi xem.'],
        ['Bài 1–15', 'Thứ tự bài cố định: 1 소개, 2 학교, 3 일상생활, 4 날짜와 요일, 5 하루 일과, 6 주말, 7 물건 사기 1, 8 음식, 9 집, 10 가족, 11 날씨, 12 전화, 13 생일, 14 취미, 15 교통.'],
    ]
    add_table(doc, ['Ký hiệu / quy ước', 'Giải thích'], rows2, [3.6, 13.2], font_size=9.5, bold_first_col=True)
    add_caption(doc, 'Bảng 0.2. Quy ước trình bày trong giáo trình.')

    add_heading(doc, 'Lộ trình 15 bài và gợi ý phân bổ thời gian', level=2)
    rows3 = [
        ['1–3', 'Bài 1 소개, Bài 2 학교, Bài 3 일상생활', 'Nền tảng câu cơ bản, tiểu từ, chia động từ thì hiện tại'],
        ['4–6', 'Bài 4 날짜와 요일, Bài 5 하루 일과, Bài 6 주말', 'Thời gian, kế hoạch tương lai, trình tự hành động, rủ rê – đề nghị'],
        ['7–9', 'Bài 7 물건 사기 1, Bài 8 음식, Bài 9 집', 'Mua sắm, gọi món, miêu tả nhà ở, vị trí, hiện tại tiếp diễn'],
        ['10–12', 'Bài 10 가족, Bài 11 날씨, Bài 12 전화', 'Gia đình, kính ngữ, điều kiện – thời điểm, điện thoại'],
        ['13–15', 'Bài 13 생일, Bài 14 취미, Bài 15 교통', 'Khả năng – dự đoán, danh từ hóa, mục đích, phương tiện đi lại'],
        ['Ôn tập', 'Ôn tập tổng hợp + Bài kiểm tra tổng hợp', 'Hệ thống hóa 15 bài, làm bài kiểm tra 100 điểm, đọc bảng đánh giá và khắc phục'],
    ]
    add_table(doc, ['Giai đoạn', 'Bài học', 'Trọng tâm'], rows3, [2.0, 6.4, 8.4], font_size=9.5, align_center_cols=[0], bold_first_col=True)
    add_caption(doc, 'Bảng 0.3. Lộ trình học gợi ý. Mỗi bài nên học từ 2,5 đến 3 giờ, chia thành các buổi 45–60 phút.')

    add_box(doc, 'Cách ghi chép hiệu quả', [
        'Mỗi bài có một ô “Ghi chép của người học”: ghi 3 lỗi sai chính, 5 từ khó và 2 cấu trúc cần ôn lại.',
        'Khi làm câu hỏi, hãy che đáp án, tự chọn phương án rồi mới đối chiếu phần “Đáp án & giải thích”.',
        'Với câu hỏi tự luận ngắn (điền từ, chia dạng), ghi rõ đáp án và tự chấm đúng/sai theo hướng dẫn.',
        'Sau mỗi 3 bài, làm lại “Đề kiểm tra nhanh cuối bài” của cả 3 bài để kiểm tra trí nhớ dài hạn.',
    ], fill=LIGHT_GREEN, border='70AD47', title_color=GREEN, font_size=10.8, bullet_lines=True)


def render_toc(doc):
    add_heading(doc, 'Mục lục', level=1, page_break_before=True)
    add_caption(doc, 'Mục lục được tạo tự động theo Heading 1–2. Trong Word, nếu số trang chưa hiển thị đúng, nhấn Ctrl+A rồi F9 (chọn “Update entire table”).', space_after=6)
    add_toc_field(doc, levels='1-2')
