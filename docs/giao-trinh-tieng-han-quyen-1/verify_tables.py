# -*- coding: utf-8 -*-
"""Kiểm tra kích thước bảng, số dòng/cột và cấu trúc cơ bản trong DOCX."""
import zipfile
from collections import Counter
from xml.etree import ElementTree as ET

P = r'docs/giao-trinh-tieng-han-quyen-1/GIAO_TRINH_TIENG_HAN_QUYEN_1_SO_CAP_1.docx'
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'

with zipfile.ZipFile(P) as z:
    root = ET.fromstring(z.read('word/document.xml'))

tables = root.findall('.//w:tbl', NS)
print('tables:', len(tables))
sums = []
over = []
zero_rows = 0
empty_cells = 0
no_grid = 0
row_counts = []
cant_split_rows = 0
repeat_headers = 0
for idx, t in enumerate(tables):
    grid = t.find('./w:tblGrid', NS)
    cols = []
    if grid is not None:
        cols = [int(gc.get(W + 'w')) for gc in grid.findall('./w:gridCol', NS) if gc.get(W + 'w')]
    if not cols:
        no_grid += 1
    else:
        s = sum(cols)
        sums.append((s, idx, cols))
        if s > 9532:
            over.append((s, idx, cols))
    rows = t.findall('./w:tr', NS)
    row_counts.append(len(rows))
    if not rows:
        zero_rows += 1
    for ri, tr in enumerate(rows):
        trPr = tr.find('./w:trPr', NS)
        if trPr is not None:
            if trPr.find('./w:cantSplit', NS) is not None:
                cant_split_rows += 1
            if trPr.find('./w:tblHeader', NS) is not None:
                repeat_headers += 1
        for tc in tr.findall('./w:tc', NS):
            txt = ''.join(x.text or '' for x in tc.findall('.//w:t', NS))
            if not txt.strip():
                empty_cells += 1

print('tables without tblGrid:', no_grid)
print('tables with 0 rows:', zero_rows)
print('grid sum min/max:', min(s for s, _, _ in sums), max(s for s, _, _ in sums))
print('tables wider than 9532 twips:', len(over))
for s, i, cols in over[:15]:
    print('  OVER', i, s, cols, 'sum', sum(cols))
print('row count min/max/total:', min(row_counts), max(row_counts), sum(row_counts))
print('rows with cantSplit:', cant_split_rows, '| repeated header rows:', repeat_headers)
print('empty cells:', empty_cells)
print('most common table widths:', Counter(s for s, _, _ in sums).most_common(8))
