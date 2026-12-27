# -*- coding: utf-8 -*-
"""Cập nhật build_stats.json bằng số liệu thực tế sau khi Word cập nhật mục lục."""
import json
import re
import zipfile
from pathlib import Path

BASE = Path(__file__).parent
DOCX = BASE / 'GIAO_TRINH_TIENG_HAN_QUYEN_1_SO_CAP_1.docx'
STATS = BASE / 'build_stats.json'

with zipfile.ZipFile(DOCX) as z:
    doc = z.read('word/document.xml').decode('utf-8')
    footers = [z.read(n).decode('utf-8') for n in z.namelist()
               if n.startswith('word/footer') and n.endswith('.xml')]

# Tổng số trang = số trang lớn nhất trong mục lục đã cập nhật (PAGE/NUMPAGES là field động)
import docx
d = docx.Document(DOCX)
ps = d.paragraphs
idx = [i for i, x in enumerate(ps) if x.text.strip() == 'Mục lục'][0]
toc = []
for x in ps[idx + 1:]:
    if x.style.name == 'Heading 1':
        break
    if x.style.name.lower().startswith('toc'):
        toc.append(x.text.strip())
pages = [int(t.rsplit('\t', 1)[1]) for t in toc if re.search(r'\t\d+$', t)]
num_pages = max(pages) if pages else None

toc_entries = len(re.findall(r'<w:pStyle w:val="TOC[12]"/>', doc))
toc_entries += len(re.findall(r'<w:pStyle w:val="toc [12]"/>', doc))
tables = doc.count('<w:tbl>')
h1 = len(re.findall(r'<w:pStyle w:val="Heading1"/>', doc))
h2 = len(re.findall(r'<w:pStyle w:val="Heading2"/>', doc))

data = json.loads(STATS.read_text(encoding='utf-8'))
data['output_size_kb'] = round(DOCX.stat().st_size / 1024, 1)
data['page_count'] = num_pages
data['toc_entries_after_update'] = toc_entries
data['tables_total'] = tables
data['heading1_total'] = h1
data['heading2_total'] = h2
STATS.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
print('updated stats:', {k: data.get(k) for k in
      ('output_size_kb', 'page_count', 'toc_entries_after_update', 'tables_total', 'heading1_total', 'heading2_total')})
