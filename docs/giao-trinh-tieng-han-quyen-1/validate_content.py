# -*- coding: utf-8 -*-
import importlib.util, re, sys
from pathlib import Path

ROOT = Path(__file__).parent / 'content'

def load(num):
    path = ROOT / f'lesson_{num:02d}.py'
    spec = importlib.util.spec_from_file_location(f'lesson_{num:02d}', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.LESSON

def norm(s):
    return re.sub(r'\s+', ' ', str(s)).strip().lower()

def normalize_q(q):
    if isinstance(q, dict):
        return (q.get('q'), q.get('options'), q.get('answer'), q.get('explanation'))
    return q

def check_mc(q, where, errors, min_options=4):
    prompt, opts, ans, exp = normalize_q(q)
    if not str(prompt).strip():
        errors.append(f'{where}: empty prompt')
    if not isinstance(opts, list) or len(opts) < min_options:
        errors.append(f'{where}: need {min_options} options, got {len(opts) if isinstance(opts, list) else opts}')
    elif len({norm(x) for x in opts}) != len(opts):
        errors.append(f'{where}: duplicate options {opts}')
    if not isinstance(ans, int) or ans < 0 or ans >= len(opts):
        errors.append(f'{where}: invalid answer index {ans}')
    if not str(exp).strip():
        errors.append(f'{where}: empty explanation')
    for o in opts:
        if re.search(r'không sai|nhưng đáp án|\(cũng|\(nghĩa|\(đúng|\(sai|hãy chọn|đáp án', str(o), re.I):
            errors.append(f'{where}: meta text in option: {o}')
    if str(prompt) in [str(x) for x in opts]:
        errors.append(f'{where}: prompt equals option')

def validate(num, verbose=False):
    d = load(num)
    errors = []
    required = ['num','title_vi','title_ko','goal','objectives','vocab','grammar','dialogues','listening','reading','writing','culture','errors','dialog_questions','response_questions','near_questions','situation_writing','integrated_questions','topik_questions']
    for k in required:
        if k not in d:
            errors.append(f'missing key {k}')
    if errors:
        return d, errors
    if d['num'] != num:
        errors.append(f'num mismatch {d["num"]}')
    vocab = d['vocab']
    if not (45 <= len(vocab) <= 60):
        errors.append(f'vocab count {len(vocab)}')
    seen = {}
    for i, v in enumerate(vocab):
        if len(v) < 6:
            errors.append(f'vocab[{i}] short tuple'); continue
        k, r, vi, pos, ex, exvi = v[:6]
        for name, val in [('korean',k),('roman',r),('meaning',vi),('pos',pos),('example',ex),('example_vi',exvi)]:
            if not str(val).strip(): errors.append(f'vocab[{i}] empty {name}')
        if k in seen: errors.append(f'duplicate vocab headword {k} at {seen[k]} and {i}')
        seen[k] = i
        marks = re.findall(r'\{([^{}]+)\}', ex)
        if len(marks) != 1:
            errors.append(f'vocab[{i}] {k}: expected 1 curly mark, got {len(marks)}: {ex}')
        if ex.count('{') != 1 or ex.count('}') != 1:
            errors.append(f'vocab[{i}] {k}: unbalanced curly braces')
    if len(d['grammar']) != 4:
        errors.append(f'grammar count {len(d["grammar"])}')
    for gi, g in enumerate(d['grammar']):
        for f in ['name','meaning','formula','conjugation','batchim','irregular']:
            if not str(g.get(f,'')).strip(): errors.append(f'grammar[{gi}] empty {f}')
        if len(g.get('examples',[])) < 3: errors.append(f'grammar[{gi}] few examples')
        for ei, ex in enumerate(g.get('examples',[])):
            if len(ex) < 2: errors.append(f'grammar[{gi}].examples[{ei}] short'); continue
            marks = re.findall(r'\[\[(.+?)\]\]', ex[0])
            if len(marks) != 1: errors.append(f'grammar[{gi}].examples[{ei}] expected 1 [[mark]]: {ex[0]}')
            if ex[0].count('[[') != 1: errors.append(f'grammar[{gi}].examples[{ei}] unbalanced [[ ]]')
        if len(g.get('mistakes',[])) < 2: errors.append(f'grammar[{gi}] few mistakes')
        if len(g.get('exercises',[])) < 2: errors.append(f'grammar[{gi}] few exercises')
    if len(d['dialogues']) < 2: errors.append('dialogues < 2')
    for di, dl in enumerate(d['dialogues']):
        for f in ['title','context','lines','notes','substitution','reflex']:
            if not dl.get(f): errors.append(f'dialogue[{di}] missing {f}')
        if len(dl.get('lines',[])) < 5: errors.append(f'dialogue[{di}] few lines')
        for li, line in enumerate(dl.get('lines',[])):
            if len(line) < 3 or not all(str(x).strip() for x in line[:3]): errors.append(f'dialogue[{di}].line[{li}] bad')
        sub = dl.get('substitution',{})
        for f in ['pattern','items','example']:
            if not sub.get(f): errors.append(f'dialogue[{di}] substitution missing {f}')
    if len(d['listening']) != 3: errors.append(f'listening count {len(d["listening"])}')
    for li, lv in enumerate(d['listening']):
        for f in ['title','goal','script','translation','questions']:
            if not lv.get(f): errors.append(f'listening[{li}] missing {f}')
        if len(lv.get('script',[])) != len(lv.get('translation',[])):
            errors.append(f'listening[{li}] script/translation length mismatch')
        for qi, q in enumerate(lv.get('questions',[])):
            check_mc(q, f'listening[{li}].q[{qi}]', errors)
    if len(d['reading']) < 2: errors.append('reading < 2')
    for ri, rd in enumerate(d['reading']):
        for f in ['title','ko','vi','vocab','questions']:
            if not rd.get(f): errors.append(f'reading[{ri}] missing {f}')
        for qi, q in enumerate(rd.get('questions',[])):
            check_mc(q, f'reading[{ri}].q[{qi}]', errors)
    w = d['writing']
    for f in ['complete','model','paragraph']:
        if not w.get(f): errors.append(f'writing missing {f}')
    if len(w.get('complete',[])) < 4: errors.append('writing complete < 4')
    if len(w.get('model',[])) < 3: errors.append('writing model < 3')
    p = w.get('paragraph',{})
    for f in ['prompt','suggested_vocab','suggested_grammar','sample_ko','sample_vi','rubric']:
        if not p.get(f): errors.append(f'paragraph missing {f}')
    if not d['culture'].get('title') or not d['culture'].get('content'):
        errors.append('culture missing')
    errors_list = d['errors']
    if len(errors_list) < 8: errors.append(f'errors < 8 ({len(errors_list)})')
    for ei, er in enumerate(errors_list):
        if len(er) < 3: errors.append(f'errors[{ei}] short'); continue
        if norm(er[0]) == norm(er[1]): errors.append(f'errors[{ei}] wrong == correct')
    for key, min_count in [('dialog_questions',4),('response_questions',4),('near_questions',6),('integrated_questions',4),('topik_questions',6)]:
        qs = d[key]
        if len(qs) < min_count: errors.append(f'{key} count {len(qs)} < {min_count}')
        seen_prompts = set()
        for qi, q in enumerate(qs):
            check_mc(q, f'{key}[{qi}]', errors)
            np = norm(normalize_q(q)[0])
            if np in seen_prompts: errors.append(f'{key}[{qi}] duplicate prompt')
            seen_prompts.add(np)
    sw = d['situation_writing']
    if len(sw) < 6: errors.append(f'situation_writing count {len(sw)} < 6')
    for si, s in enumerate(sw):
        if len(s) < 3 or not all(str(x).strip() for x in s[:3]): errors.append(f'situation_writing[{si}] bad')
    return d, errors

if __name__ == '__main__':
    nums = [int(x) for x in sys.argv[1:]] or list(range(1, 16))
    total_errors = 0
    for num in nums:
        path = ROOT / f'lesson_{num:02d}.py'
        if not path.exists():
            print(f'Lesson {num:02d}: NOT FOUND'); continue
        try:
            d, errors = validate(num)
        except Exception as e:
            print(f'Lesson {num:02d}: LOAD ERROR {type(e).__name__}: {e}')
            total_errors += 1
            continue
        print(f'Lesson {num:02d}: vocab={len(d.get("vocab",[]))} errors={len(errors)}')
        for e in errors[:40]:
            print('  -', e)
        total_errors += len(errors)
    sys.exit(1 if total_errors else 0)
