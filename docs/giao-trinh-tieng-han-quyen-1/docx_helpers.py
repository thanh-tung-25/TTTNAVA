# -*- coding: utf-8 -*-
"""Tiện ích dựng DOCX cho giáo trình tiếng Hàn (A4, font Việt + Hangul)."""
import re
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

LATIN_FONT = 'Times New Roman'
EAST_FONT = 'Malgun Gothic'
CONTENT_WIDTH_CM = 16.8

NAVY = '1F3864'
BLUE = '1F4E79'
MID_BLUE = '2E75B6'
DARK = '222222'
GRAY = '595959'
GREEN = '1E6B3A'
LIGHT_BLUE = 'EAF2FB'
LIGHT_YELLOW = 'FFF6D9'
LIGHT_GREEN = 'E8F5E9'
LIGHT_GRAY = 'F5F7FA'
HEADER_FILL = '1F4E79'
ZEBRA_FILL = 'F2F6FB'


def rgb(hexstr):
    return RGBColor.from_string(hexstr)


def _get_or_add_rpr(parent):
    """parent là CT_R hoặc CT_Style; trả về w:rPr."""
    tag = qn('w:rPr')
    if hasattr(parent, 'get_or_add_rPr'):
        return parent.get_or_add_rPr()
    rpr = parent.find(tag)
    if rpr is None:
        rpr = OxmlElement('w:rPr')
        parent.append(rpr)
    return rpr


def _set_rfonts(rpr, latin=LATIN_FONT, east=EAST_FONT):
    tag = qn('w:rFonts')
    rfonts = rpr.find(tag)
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        rpr.insert(0, rfonts)
    rfonts.set(qn('w:ascii'), latin)
    rfonts.set(qn('w:hAnsi'), latin)
    rfonts.set(qn('w:eastAsia'), east)
    rfonts.set(qn('w:cs'), latin)


def set_run_font(run, size=None, bold=None, italic=None, color=None,
                 latin=LATIN_FONT, east=EAST_FONT):
    rpr = _get_or_add_rpr(run._element)
    _set_rfonts(rpr, latin, east)
    if size is not None:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if color:
        run.font.color.rgb = rgb(color)
    return run


def set_style_font(style, size=None, bold=None, italic=None, color=None,
                   latin=LATIN_FONT, east=EAST_FONT):
    rpr = _get_or_add_rpr(style.element)
    _set_rfonts(rpr, latin, east)
    if size is not None:
        style.font.size = Pt(size)
    if bold is not None:
        style.font.bold = bold
    if italic is not None:
        style.font.italic = italic
    if color:
        style.font.color.rgb = rgb(color)


def set_style_fonts(style, size=None, bold=None, italic=None, color=None,
                    latin=LATIN_FONT, east=EAST_FONT):
    return set_style_font(style, size, bold, italic, color, latin, east)


def add_run(paragraph, text, size=11.5, bold=False, italic=False, color=None,
            latin=LATIN_FONT, east=EAST_FONT):
    run = paragraph.add_run()
    run.text = str(text)
    set_run_font(run, size=size, bold=bold, italic=italic, color=color,
                 latin=latin, east=east)
    return run


RICH_PATTERN = re.compile(r'(\{.*?\}|\[\[.*?\]\])')


def add_rich(paragraph, text, size=11.5, bold=False, italic=False, color=None,
             parse='none', bold_color=None, latin=LATIN_FONT, east=EAST_FONT):
    """Thêm text; parse='braces' làm đậm {...}, parse='brackets' làm đậm [[...]]."""
    text = str(text)
    if parse == 'none':
        return add_run(paragraph, text, size, bold, italic, color, latin, east)
    parts = RICH_PATTERN.split(text)
    last_run = None
    for part in parts:
        if not part:
            continue
        if part.startswith('{') and part.endswith('}'):
            inner = part[1:-1]
            last_run = add_run(paragraph, inner, size=size, bold=True, italic=italic,
                               color=bold_color or color, latin=latin, east=east)
        elif part.startswith('[[') and part.endswith(']]'):
            inner = part[2:-2]
            last_run = add_run(paragraph, inner, size=size, bold=True, italic=italic,
                               color=bold_color or color, latin=latin, east=east)
        else:
            last_run = add_run(paragraph, part, size=size, bold=bold, italic=italic,
                               color=color, latin=latin, east=east)
    return last_run


# ---------- Định dạng đoạn ----------
def _set_para(paragraph, size=None, align='left', space_before=0, space_after=3,
              line_spacing=1.22, left_indent=None, first_line_indent=None,
              keep_with_next=False, keep_together=False, right_indent=None):
    pf = paragraph.paragraph_format
    pf.space_before = Pt(space_before)
    pf.space_after = Pt(space_after)
    pf.line_spacing = line_spacing
    pf.keep_with_next = keep_with_next
    pf.keep_together = keep_together
    if left_indent is not None:
        pf.left_indent = Cm(left_indent)
    if first_line_indent is not None:
        pf.first_line_indent = Cm(first_line_indent)
    if right_indent is not None:
        pf.right_indent = Cm(right_indent)
    if align == 'justify':
        pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    elif align == 'center':
        pf.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif align == 'right':
        pf.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    else:
        pf.alignment = WD_ALIGN_PARAGRAPH.LEFT
    return paragraph


def add_paragraph(doc_or_cell, text='', size=11.5, bold=False, italic=False,
                  color=None, align='justify', space_before=0, space_after=3,
                  line_spacing=1.22, left_indent=None, first_line_indent=None,
                  keep_with_next=False, keep_together=False, parse='none',
                  bold_color=None, style=None):
    if hasattr(doc_or_cell, 'add_paragraph'):
        p = doc_or_cell.add_paragraph(style=style) if style else doc_or_cell.add_paragraph()
    else:
        p = doc_or_cell.paragraphs[0]
    _set_para(p, size, align, space_before, space_after, line_spacing,
              left_indent, first_line_indent, keep_with_next, keep_together)
    if text:
        add_rich(p, text, size, bold, italic, color, parse, bold_color)
    return p


def add_heading(doc, text, level=1, color=None, size=None, space_before=None,
                space_after=None, page_break_before=None):
    styles = {
        1: (20, NAVY, 0, 12),
        2: (15, BLUE, 14, 6),
        3: (13, MID_BLUE, 10, 4),
        4: (12, DARK, 8, 2),
    }
    default_size, default_color, sb, sa = styles.get(level, styles[4])
    p = doc.add_paragraph(style=f'Heading {level}')
    if page_break_before is not None:
        p.paragraph_format.page_break_before = page_break_before
    if space_before is not None:
        sb = space_before
    if space_after is not None:
        sa = space_after
    p.paragraph_format.space_before = Pt(sb)
    p.paragraph_format.space_after = Pt(sa)
    p.paragraph_format.keep_with_next = True
    add_run(p, text, size=size or default_size, bold=True,
            color=color or default_color)
    return p


def add_bullet(doc, text, size=11.3, level=0, color=None, italic=False,
               space_after=2, parse='none', bold_color=None):
    p = doc.add_paragraph()
    indent = 0.72 + 0.55 * level
    _set_para(p, size, 'left', 0, space_after, 1.18,
              left_indent=indent, first_line_indent=-0.42)
    marker = '•  ' if level == 0 else '–  '
    add_run(p, marker, size=size, bold=False, color=MID_BLUE)
    add_rich(p, text, size=size, italic=italic, color=color, parse=parse,
             bold_color=bold_color)
    return p


def add_numbered(doc, num, text, size=11.3, space_after=2, parse='none',
                 bold_color=None, indent=0.75):
    p = doc.add_paragraph()
    _set_para(p, size, 'left', 0, space_after, 1.18,
              left_indent=indent, first_line_indent=-0.55)
    add_run(p, f'{num}. ', size=size, bold=True, color=BLUE)
    add_rich(p, text, size=size, parse=parse, bold_color=bold_color)
    return p


def add_caption(doc, text, align='left', space_before=2, space_after=3,
                keep_with_next=False):
    p = doc.add_paragraph()
    _set_para(p, 9.5, align, space_before, space_after, 1.1,
              keep_with_next=keep_with_next)
    add_run(p, text, size=9.5, italic=True, color=GRAY)
    return p


# ---------- Bảng ----------
def set_cell_shading(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    for old in tcPr.findall(qn('w:shd')):
        tcPr.remove(old)
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)


def set_cell_valign(cell, val='center'):
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER if val == 'center' else WD_ALIGN_VERTICAL.TOP


def set_table_borders(table, color='B4C6E7', size=4):
    tbl = table._tbl
    tblPr = tbl.tblPr
    for old in tblPr.findall(qn('w:tblBorders')):
        tblPr.remove(old)
    borders = OxmlElement('w:tblBorders')
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        el = OxmlElement(f'w:{edge}')
        el.set(qn('w:val'), 'single')
        el.set(qn('w:sz'), str(size))
        el.set(qn('w:space'), '0')
        el.set(qn('w:color'), color)
        borders.append(el)
    tblPr.append(borders)


def set_table_cell_margins(table, top=45, left=70, bottom=45, right=70):
    tblPr = table._tbl.tblPr
    for old in tblPr.findall(qn('w:tblCellMar')):
        tblPr.remove(old)
    mar = OxmlElement('w:tblCellMar')
    for edge, val in (('top', top), ('left', left), ('bottom', bottom), ('right', right)):
        el = OxmlElement(f'w:{edge}')
        el.set(qn('w:w'), str(val))
        el.set(qn('w:type'), 'dxa')
        mar.append(el)
    tblPr.append(mar)


def set_table_fixed_layout(table):
    tblPr = table._tbl.tblPr
    for old in tblPr.findall(qn('w:tblLayout')):
        tblPr.remove(old)
    layout = OxmlElement('w:tblLayout')
    layout.set(qn('w:type'), 'fixed')
    tblPr.append(layout)


def set_table_width(table, width_cm):
    tblPr = table._tbl.tblPr
    for old in tblPr.findall(qn('w:tblW')):
        tblPr.remove(old)
    w = OxmlElement('w:tblW')
    w.set(qn('w:w'), str(int(Cm(width_cm).twips)))
    w.set(qn('w:type'), 'dxa')
    tblPr.append(w)


def set_col_widths(table, widths_cm):
    set_table_fixed_layout(table)
    set_table_width(table, sum(widths_cm))
    # gridCol
    tbl = table._tbl
    grid = tbl.tblGrid
    if grid is not None:
        gridcols = grid.findall(qn('w:gridCol'))
        for gc, w in zip(gridcols, widths_cm):
            gc.set(qn('w:w'), str(int(Cm(w).twips)))
    for row in table.rows:
        for cell, w in zip(row.cells, widths_cm):
            cell.width = Cm(w)


def set_repeat_table_header(row):
    trPr = row._tr.get_or_add_trPr()
    for old in trPr.findall(qn('w:tblHeader')):
        trPr.remove(old)
    el = OxmlElement('w:tblHeader')
    el.set(qn('w:val'), 'true')
    trPr.append(el)


def set_row_cant_split(row):
    trPr = row._tr.get_or_add_trPr()
    for old in trPr.findall(qn('w:cantSplit')):
        trPr.remove(old)
    trPr.append(OxmlElement('w:cantSplit'))


def _clear_cell(cell):
    # giữ lại một paragraph, xóa nội dung cũ
    p = cell.paragraphs[0]
    for r in list(p.runs):
        r._r.getparent().remove(r._r)
    for extra in cell.paragraphs[1:]:
        extra._p.getparent().remove(extra._p)
    return cell.paragraphs[0]


def write_cell(cell, value, size=9, header=False, align='left', color=None,
               bold=False, parse='none'):
    """value có thể là str, dict {text, parse, bold, align, color} hoặc tuple (text, parse)."""
    opts = {}
    if isinstance(value, dict):
        opts = dict(value)
        text = opts.pop('text', '')
    elif isinstance(value, tuple) and len(value) == 2 and isinstance(value[1], str):
        text, mode = value
        opts['parse'] = mode
    else:
        text = value
    text = '' if text is None else str(text)
    if 'parse' in opts:
        parse = opts['parse']
    if 'bold' in opts:
        bold = opts['bold']
    if 'align' in opts:
        align = opts['align']
    if 'color' in opts:
        color = opts['color']
    p = _clear_cell(cell)
    _set_para(p, size, align, 0, 0, 1.08)
    if header:
        add_run(p, text, size=size, bold=True, color='FFFFFF')
    else:
        add_rich(p, text, size=size, bold=bold, color=color, parse=parse,
                 bold_color=MID_BLUE)
    return p


def add_table(doc, headers, rows, widths_cm, font_size=9, header_fill=HEADER_FILL,
              zebra=True, align_center_cols=None, bold_first_col=False,
              border_color='B4C6E7', caption=None, header_size=None):
    if caption:
        add_caption(doc, caption, keep_with_next=True)
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table, border_color, 4)
    set_table_cell_margins(table)
    set_col_widths(table, widths_cm)
    align_center_cols = set(align_center_cols or [])
    # header
    hdr = table.rows[0]
    set_row_cant_split(hdr)
    set_repeat_table_header(hdr)
    for i, h in enumerate(headers):
        cell = hdr.cells[i]
        set_cell_shading(cell, header_fill)
        set_cell_valign(cell, 'center')
        write_cell(cell, h, size=header_size or font_size, header=True,
                   align='center' if i in align_center_cols or True else 'left')
    # body
    for ri, row in enumerate(rows):
        tr = table.add_row()
        set_row_cant_split(tr)
        for ci, val in enumerate(row):
            cell = tr.cells[ci]
            if zebra and ri % 2 == 1:
                set_cell_shading(cell, ZEBRA_FILL)
            set_cell_valign(cell, 'center' if ci in align_center_cols else 'top')
            write_cell(cell, val, size=font_size,
                       align='center' if ci in align_center_cols else 'left',
                       bold=(bold_first_col and ci == 0))
    # đảm bảo độ rộng cột
    for row in table.rows:
        for ci, w in enumerate(widths_cm):
            row.cells[ci].width = Cm(w)
    return table


# ---------- Hộp ghi nhớ / hộp thông tin ----------
def set_cell_border(cell, **kwargs):
    """kwargs: top/bottom/left/right = {'sz':..., 'color':..., 'val':'single'}"""
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = tcPr.find(qn('w:tcBorders'))
    if tcBorders is None:
        tcBorders = OxmlElement('w:tcBorders')
        tcPr.append(tcBorders)
    for edge in ('top', 'left', 'bottom', 'right'):
        if edge in kwargs:
            spec = kwargs[edge]
            el = tcBorders.find(qn(f'w:{edge}'))
            if el is None:
                el = OxmlElement(f'w:{edge}')
                tcBorders.append(el)
            el.set(qn('w:val'), spec.get('val', 'single'))
            el.set(qn('w:sz'), str(spec.get('sz', 8)))
            el.set(qn('w:space'), '0')
            el.set(qn('w:color'), spec.get('color', 'BF9000'))


def add_box(doc, title, lines, fill=LIGHT_YELLOW, border='BF9000', title_color='7F6000',
            width_cm=CONTENT_WIDTH_CM, font_size=10.8, bullet_lines=False,
            title_size=10.5, parse='none'):
    """Hộp 1 ô có tiêu đề; lines là list str (có thể chứa \n)."""
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_cell_margins(table, top=85, left=130, bottom=85, right=130)
    set_col_widths(table, [width_cm])
    cell = table.rows[0].cells[0]
    set_row_cant_split(table.rows[0])
    set_cell_shading(cell, fill)
    # viền: trái đậm, các cạnh còn lại mảnh
    set_cell_border(cell,
                    top={'sz': 4, 'color': border},
                    bottom={'sz': 4, 'color': border},
                    right={'sz': 4, 'color': border},
                    left={'sz': 24, 'color': border})
    p0 = _clear_cell(cell)
    _set_para(p0, title_size, 'left', 0, 2, 1.1)
    add_run(p0, title, size=title_size, bold=True, color=title_color)
    for i, line in enumerate(lines):
        p = cell.add_paragraph()
        _set_para(p, font_size, 'left', 0, 2 if i < len(lines) - 1 else 0, 1.18,
                  left_indent=0.35 if bullet_lines else None,
                  first_line_indent=-0.3 if bullet_lines else None)
        if bullet_lines:
            add_run(p, '•  ', size=font_size, color=title_color)
        add_rich(p, line, size=font_size, parse=parse, color=DARK)
    # thêm khoảng cách nhỏ sau bảng
    spacer = doc.add_paragraph()
    _set_para(spacer, 4, 'left', 0, 2, 1.0)
    return table


def add_formula_box(doc, title, text, fill=LIGHT_BLUE, border='5B9BD5',
                    title_color=BLUE, font_size=11.2):
    return add_box(doc, title, [text], fill=fill, border=border,
                   title_color=title_color, font_size=font_size, parse='braces')


def add_learner_notes(doc, lines=8):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_cell_margins(table, top=100, left=140, bottom=100, right=140)
    set_col_widths(table, [CONTENT_WIDTH_CM])
    cell = table.rows[0].cells[0]
    set_cell_shading(cell, 'FBFCFE')
    set_cell_border(cell,
                    top={'sz': 6, 'color': '8EA9DB'},
                    bottom={'sz': 6, 'color': '8EA9DB'},
                    left={'sz': 6, 'color': '8EA9DB'},
                    right={'sz': 6, 'color': '8EA9DB'})
    p0 = _clear_cell(cell)
    _set_para(p0, 10.5, 'left', 0, 4, 1.1)
    add_run(p0, 'GHI CHÉP CỦA NGƯỜI HỌC', size=10.5, bold=True, color=BLUE)
    add_run(p0, '  (từ mới, lỗi cần tránh, câu hỏi còn thắc mắc…)', size=9, italic=True, color=GRAY)
    for i in range(lines):
        p = cell.add_paragraph()
        _set_para(p, 11, 'left', 0, 6, 1.15)
        add_run(p, '……………………………………………………………………………………………………………………………………………………',
                size=11, color='A6A6A6')
    spacer = doc.add_paragraph()
    _set_para(spacer, 4, 'left', 0, 2, 1.0)
    return table


def add_reading_box(doc, text, fill='F4F8FC', border='8EA9DB', font_size=11.4):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_cell_margins(table, top=110, left=150, bottom=110, right=150)
    set_col_widths(table, [CONTENT_WIDTH_CM])
    cell = table.rows[0].cells[0]
    set_row_cant_split(table.rows[0])
    set_cell_shading(cell, fill)
    set_cell_border(cell,
                    top={'sz': 4, 'color': border}, bottom={'sz': 4, 'color': border},
                    left={'sz': 18, 'color': border}, right={'sz': 4, 'color': border})
    p = _clear_cell(cell)
    _set_para(p, font_size, 'justify', 0, 0, 1.32)
    add_run(p, text, size=font_size, color=DARK)
    spacer = doc.add_paragraph()
    _set_para(spacer, 4, 'left', 0, 3, 1.0)
    return table


# ---------- Header / footer / field ----------
def add_field(paragraph, code, placeholder='1', size=8.5, color=GRAY, bold=False):
    run = paragraph.add_run()
    set_run_font(run, size=size, color=color, bold=bold)
    fld_begin = OxmlElement('w:fldChar')
    fld_begin.set(qn('w:fldCharType'), 'begin')
    instr = OxmlElement('w:instrText')
    instr.set(qn('xml:space'), 'preserve')
    instr.text = f' {code} '
    fld_sep = OxmlElement('w:fldChar')
    fld_sep.set(qn('w:fldCharType'), 'separate')
    txt = OxmlElement('w:t')
    txt.text = str(placeholder)
    fld_end = OxmlElement('w:fldChar')
    fld_end.set(qn('w:fldCharType'), 'end')
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(txt)
    run._r.append(fld_end)
    return run


def add_toc_field(doc, levels='1-3'):
    p = doc.add_paragraph()
    _set_para(p, 11.5, 'left', 0, 6, 1.2)
    run = p.add_run()
    fld_begin = OxmlElement('w:fldChar')
    fld_begin.set(qn('w:fldCharType'), 'begin')
    fld_begin.set(qn('w:dirty'), 'true')
    instr = OxmlElement('w:instrText')
    instr.set(qn('xml:space'), 'preserve')
    instr.text = f' TOC \\o "{levels}" \\h \\z \\u '
    fld_sep = OxmlElement('w:fldChar')
    fld_sep.set(qn('w:fldCharType'), 'separate')
    txt = OxmlElement('w:t')
    txt.text = 'Mục lục đang được cập nhật… (Trong Word: Ctrl+A, F9)'
    fld_end = OxmlElement('w:fldChar')
    fld_end.set(qn('w:fldCharType'), 'end')
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(txt)
    run._r.append(fld_end)
    return p


def set_paragraph_bottom_border(paragraph, color='B4C6E7', sz=6):
    pPr = paragraph._p.get_or_add_pPr()
    for old in pPr.findall(qn('w:pBdr')):
        pPr.remove(old)
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), str(sz))
    bottom.set(qn('w:space'), '2')
    bottom.set(qn('w:color'), color)
    pBdr.append(bottom)
    pPr.append(pBdr)
