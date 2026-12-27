# -*- coding: utf-8 -*-
import re
import zipfile
from xml.etree import ElementTree as ET

P = r'docs/giao-trinh-tieng-han-quyen-1/GIAO_TRINH_TIENG_HAN_QUYEN_1_SO_CAP_1.docx'
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
with zipfile.ZipFile(P) as z:
    doc = z.read('word/document.xml').decode('utf-8')
    rels = z.read('word/_rels/document.xml.rels').decode('utf-8')
    relmap = dict(re.findall(r'Id="([^"]+)"[^>]*Target="([^"]+)"', rels))
    for tag in ('headerReference', 'footerReference'):
        print(tag)
        for m in re.finditer(r'<w:' + tag + r'[^>]*/>', doc):
            x = m.group(0)
            t = re.search(r'w:type="([^"]+)"', x).group(1)
            rid = re.search(r'r:id="([^"]+)"', x).group(1)
            target = relmap.get(rid)
            print('  type=', t, 'rid=', rid, 'target=', target)
    for n in sorted(x for x in z.namelist() if re.match(r'word/(header|footer)\d*\.xml$', x)):
        c = z.read(n).decode('utf-8')
        text = re.sub(r'<[^>]+>', '', c).strip().replace('\n', ' ')
        instr = re.findall(r'<w:instrText[^>]*>([^<]*)</w:instrText>', c)
        nums = re.findall(r'<w:t[^>]*>(\d+)</w:t>', c)
        print(n, '| instr:', instr, '| nums:', nums, '| text:', text[:110])
    print('titlePg:', 'titlePg' in doc)
