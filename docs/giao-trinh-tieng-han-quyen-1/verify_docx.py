# -*- coding: utf-8 -*-
"""Kiểm tra cấu trúc file DOCX sau khi dựng."""
import re
import sys
import zipfile
from pathlib import Path

BASE = Path(__file__).parent
DOCX = BASE / 'GIAO_TRINH_TIENG_HAN_QUYEN_1_SO_CAP_1.docx'

EXPECTED_LESSONS = [
    '소개', '학교', '일상생활', '날짜와 요일', '하루 일과', '주말', '물건 사기 1',
    '음식', '집', '가족', '날씨', '전화', '생일', '취미', '교통',
]


def main():
    with zipfile.ZipFile(DOCX) as z:
        doc = z.read('word/document.xml').decode('utf-8')
        styles = z.read('word/styles.xml').decode('utf-8')
        settings = z.read('word/settings.xml').decode('utf-8')
        names = z.namelist()
        footers = {n: z.read(n).decode('utf-8') for n in names if n.startswith('word/footer')}
        headers = {n: z.read(n).decode('utf-8') for n in names if n.startswith('word/header')}

    sect = re.search(r'<w:sectPr[\s\S]*?</w:sectPr>', doc).group(0)
    print('=== TRANG ===')
    print('pgSz:', re.findall(r'<w:pgSz[^>]*/>', sect))
    print('pgMar:', re.findall(r'<w:pgMar[^>]*/>', sect))
    print('titlePg:', 'titlePg' in sect, '| header refs:', sect.count('headerReference'),
          '| footer refs:', sect.count('footerReference'))

    print('\n=== FONT / STYLE ===')
    print('Malgun Gothic in styles:', 'Malgun Gothic' in styles,
          '| eastAsia Malgun runs:', styles.count('w:eastAsia="Malgun Gothic"'))
    print('Times New Roman in styles:', 'Times New Roman' in styles)
    print('TOC field placeholder:', 'Mục lục đang được cập nhật' in doc)
    toc_instr = re.findall(r'<w:instrText[^>]*>([^<]*TOC[^<]*)</w:instrText>', doc)
    print('TOC instructions:', toc_instr[:2])
    print('updateFields:', re.findall(r'<w:updateFields[^>]*>', settings))
    for n, h in headers.items():
        print(n, 'has text:', bool(re.sub('<[^>]+>', '', h).strip()))
    for n, f in footers.items():
        instr = re.findall(r'<w:instrText[^>]*>([^<]*)</w:instrText>', f)
        print(n, 'field codes:', instr, '| has content:', bool(re.sub('<[^>]+>', '', f).strip()))

    # Tách các đoạn văn để đọc heading
    paras = re.findall(r'<w:p[ >][\s\S]*?</w:p>', doc)
    heads = []
    for p in paras:
        m = re.search(r'<w:pStyle w:val="(Heading[1-4]|Title)"/>', p)
        if not m:
            continue
        txt = ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', p))
        heads.append((m.group(1), txt))
    print('\n=== HEADING ===')
    for lvl in ('Heading1', 'Heading2', 'Heading3', 'Heading4'):
        print(lvl, sum(1 for x in heads if x[0] == lvl))
    h1 = [t for l, t in heads if l == 'Heading1']
    print('H1 list:')
    for t in h1:
        print('  -', t)
    lesson_heads = [t for t in h1 if t.startswith('BÀI ')]
    print('lesson H1 count:', len(lesson_heads))
    for idx, (t, exp) in enumerate(zip(lesson_heads, EXPECTED_LESSONS), 1):
        ok = exp in t
        print(f'  Bài {idx:02d}: {"OK" if ok else "MISSING"} {t}')

    print('\n=== BẢNG / CÂU HỎI ===')
    print('tables:', doc.count('<w:tbl>'), '| rows:', len(re.findall(r'<w:tr[ >]', doc)),
          '| cells:', len(re.findall(r'<w:tc>', doc)))
    print('70 TN + 2 bài viết in doc:', '80 TN + 2 bài viết' in doc)
    print('old 82 câu string in doc:', '82 câu + 2 bài viết' in doc)
    print('header/footer fields:', sum(x.count('fldChar') for x in footers.values()))

    # Đếm số câu hỏi theo nhãn "Câu N." trong toàn văn bản (xấp xỉ)
    all_text = ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', doc))
    print('total chars in w:t:', len(all_text))
    print('Cau labels total:', len(re.findall(r'Câu \d+\.', all_text)))
    print('Dap an lines (✓):', all_text.count('✓'))
    print('Malformed? tables with 0 rows:',
          len(re.findall(r'<w:tbl>\s*</w:tbl>', doc)))

    # Kiểm tra không có ký tự thay thế / lỗi mã hóa
    print('replacement chars:', doc.count('\ufffd'))

    # Kích thước file
    print('\nFile size KB:', round(DOCX.stat().st_size / 1024, 1))


if __name__ == '__main__':
    main()
