# -*- coding: utf-8 -*-
"""Sinh ngân hàng câu hỏi 202 câu/bài từ dữ liệu bài học.

Mỗi câu hỏi là dict:
  kind: 'mc' hoặc 'fill'
  q: đề bài
  options: list 4 phương án (chỉ với mc)
  answer: index đáp án đúng (mc) hoặc chuỗi đáp án (fill)
  explanation: giải thích tiếng Việt
"""
import importlib.util
import random
import re
from pathlib import Path

ROOT = Path(__file__).parent
CONTENT = ROOT / 'content'


# ---------- Chuẩn hóa văn bản ----------
def norm(s):
    return re.sub(r'\s+', ' ', str(s)).strip().casefold()


def strip_braces(text):
    return re.sub(r'\{([^{}]*)\}', r'\1', str(text))


def strip_brackets(text):
    return re.sub(r'\[\[(.*?)\]\]', r'\1', str(text))


def strip_all(text):
    return strip_brackets(strip_braces(text))


def blank_braces(text):
    return re.sub(r'\{[^{}]*\}', '_____', str(text))


def blank_brackets(text):
    return re.sub(r'\[\[.*?\]\]', '_____', str(text))


def marked_surface(text):
    m = re.search(r'\{([^{}]+)\}', str(text))
    return m.group(1) if m else None


def marked_grammar(text):
    m = re.search(r'\[\[(.+?)\]\]', str(text))
    return m.group(1) if m else None


def coalesce_ws(text):
    return re.sub(r'\s+', ' ', str(text)).strip()


# ---------- Tạo câu hỏi ----------
def make_q(prompt, options, answer, explanation, kind='mc'):
    prompt = str(prompt).strip()
    explanation = str(explanation).strip()
    if kind == 'mc':
        options = [str(o).strip() for o in options]
        return {
            'kind': 'mc', 'q': prompt, 'options': options,
            'answer': int(answer), 'explanation': explanation,
        }
    return {
        'kind': 'fill', 'q': prompt, 'options': [],
        'answer': str(answer).strip(), 'explanation': explanation,
    }


def make_fill(prompt, answer, explanation):
    return make_q(prompt, [], answer, explanation, kind='fill')


def authored_to_q(item, shuffle_rng=None):
    if isinstance(item, dict):
        prompt = item.get('q')
        options = item.get('options')
        answer = item.get('answer')
        explanation = item.get('explanation')
    else:
        prompt, options, answer, explanation = item[:4]
    options = list(options)
    if shuffle_rng is not None:
        correct = options[int(answer)]
        shuffle_rng.shuffle(options)
        answer = options.index(correct)
    return make_q(prompt, options, answer, explanation, kind='mc')


def build_mc(prompt, correct, candidates, explanation, rng, option_count=4):
    """Tạo câu MC với 1 đáp án đúng; xáo trộn phương án."""
    correct = str(correct).strip()
    options = [correct]
    seen = {norm(correct)}
    cand = [str(c).strip() for c in candidates if str(c).strip()]
    rng.shuffle(cand)
    for c in cand:
        nc = norm(c)
        if nc in seen:
            continue
        options.append(c)
        seen.add(nc)
        if len(options) >= option_count:
            break
    if len(options) < option_count:
        raise ValueError(f'Không đủ phương án cho câu: {prompt[:80]!r} (có {len(options)})')
    rng.shuffle(options)
    return make_q(prompt, options, options.index(correct), explanation, kind='mc')


# ---------- Nạp dữ liệu ----------
def load_lesson(num):
    path = CONTENT / f'lesson_{num:02d}.py'
    spec = importlib.util.spec_from_file_location(f'lesson_{num:02d}', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.LESSON


def load_all_lessons():
    return [load_lesson(n) for n in range(1, 16)]


def load_culture_questions():
    path = CONTENT / 'culture_questions.py'
    if not path.exists():
        return {}
    spec = importlib.util.spec_from_file_location('culture_questions', path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.CULTURE_QUESTIONS


# ---------- Các hàm sinh từng dạng ----------
def _vocab_with_unique_meaning(vocab):
    counts = {}
    for v in vocab:
        counts[norm(v[2])] = counts.get(norm(v[2]), 0) + 1
    return [v for v in vocab if counts[norm(v[2])] == 1]


def _all_vocab_pool(all_lessons):
    pool = []
    for ls in all_lessons:
        for v in ls['vocab']:
            pool.append((ls['num'], v))
    return pool


def _all_grammar_examples(all_lessons):
    pool = []
    for ls in all_lessons:
        for g in ls['grammar']:
            for ex in g['examples']:
                ko = strip_all(ex[0])
                vi = ex[1]
                pool.append((ls['num'], g['name'], ko, vi))
    return pool


def _all_dialogue_lines(all_lessons):
    pool = []
    for ls in all_lessons:
        for dl in ls['dialogues']:
            for line in dl['lines']:
                if len(line) >= 3:
                    pool.append((ls['num'], dl['title'], line[0], line[1], line[2]))
    return pool


def _all_situations(all_lessons):
    pool = []
    for ls in all_lessons:
        for s in ls['situation_writing']:
            pool.append((ls['num'], s[1]))
    return pool


def _all_model_samples(all_lessons):
    pool = []
    for ls in all_lessons:
        for m in ls['writing']['model']:
            pool.append((ls['num'], m[1], m[2]))
    return pool


def _ensure_count(section_title, got, expected):
    if got != expected:
        raise AssertionError(f'{section_title}: cần {expected} câu, hiện có {got}')


def build_bank(lesson, all_lessons, culture_questions=None, seed=None):
    """Trả về list 20 section, mỗi section {'title', 'questions'}.

    Tổng số câu luôn là 202 nếu dữ liệu bài đủ.
    """
    num = lesson['num']
    if seed is None:
        seed = 7000 + num * 97
    rng = random.Random(seed)
    vocab = lesson['vocab']
    sections = []

    # Chuẩn bị pool dùng chung
    all_vocab = _all_vocab_pool(all_lessons)
    all_grammar = _all_grammar_examples(all_lessons)
    all_lines = _all_dialogue_lines(all_lessons)
    all_situations = _all_situations(all_lessons)
    all_models = _all_model_samples(all_lessons)
    lesson_grammar_examples = []
    for g in lesson['grammar']:
        for ex in g['examples']:
            lesson_grammar_examples.append({
                'grammar': g['name'], 'ko': strip_all(ex[0]),
                'marked': ex[0], 'vi': ex[1],
                'target': marked_grammar(ex[0]) or '',
            })

    # 1. Từ vựng Hàn → Việt (15)
    qs = []
    unique_vocab = _vocab_with_unique_meaning(vocab) or vocab
    sample = rng.sample(unique_vocab, min(15, len(unique_vocab)))
    while len(sample) < 15:
        sample.append(rng.choice(unique_vocab))
    for v in sample[:15]:
        k, rom, vi, pos, ex, exvi = v[:6]
        cands = [x[2] for x in vocab if norm(x[2]) != norm(vi)]
        qs.append(build_mc(
            f"Từ tiếng Hàn “{k}” có nghĩa là gì?",
            vi, cands,
            f"“{k}” ({rom}) nghĩa là “{vi}”. Ví dụ: {strip_braces(ex)} — {exvi}",
            rng))
    _ensure_count('Dạng 1', len(qs), 15)
    sections.append({'title': 'Dạng 1. Từ vựng: Hàn → Việt (nhận diện nghĩa)', 'questions': qs})

    # 2. Từ vựng Việt → Hàn (15)
    qs = []
    sample = rng.sample(unique_vocab, min(15, len(unique_vocab)))
    while len(sample) < 15:
        sample.append(rng.choice(unique_vocab))
    for v in sample[:15]:
        k, rom, vi, pos, ex, exvi = v[:6]
        cands = [x[0] for x in vocab if x[0] != k]
        qs.append(build_mc(
            f"Từ tiếng Hàn nào có nghĩa là “{vi}” ({pos})?",
            k, cands,
            f"“{k}” ({rom}) = “{vi}”. Ví dụ: {strip_braces(ex)} — {exvi}",
            rng))
    _ensure_count('Dạng 2', len(qs), 15)
    sections.append({'title': 'Dạng 2. Từ vựng: Việt → Hàn (chọn từ phù hợp)', 'questions': qs})

    # 3. Điền từ vào câu ví dụ (15)
    qs = []
    surface_pool = [marked_surface(x[4]) for x in vocab if marked_surface(x[4])]
    sample = rng.sample(vocab, min(15, len(vocab)))
    while len(sample) < 15:
        sample.append(rng.choice(vocab))
    for v in sample[:15]:
        k, rom, vi, pos, ex, exvi = v[:6]
        surf = marked_surface(ex)
        if not surf:
            continue
        cands = [s for s in surface_pool if norm(s) != norm(surf)]
        qs.append(build_mc(
            "Chọn từ thích hợp điền vào chỗ trống:\n"
            f"{blank_braces(ex)}\n(Nghĩa: {exvi})",
            surf, cands,
            f"Từ cần điền là “{surf}” (từ gốc “{k}”). Câu đầy đủ: {strip_braces(ex)} — {exvi}",
            rng))
    _ensure_count('Dạng 3', len(qs), 15)
    sections.append({'title': 'Dạng 3. Từ vựng: điền từ vào câu ví dụ', 'questions': qs})

    # 4. Từ loại (12)
    qs = []

    def pos_group(pos):
        p = str(pos).lower()
        if 'danh từ' in p:
            return 'danh từ'
        if 'động từ' in p:
            return 'động từ'
        if 'tính từ' in p:
            return 'tính từ'
        if 'trạng từ' in p:
            return 'trạng từ'
        if 'đại từ' in p:
            return 'đại từ'
        if 'số từ' in p:
            return 'số từ'
        return str(pos)

    pos_groups = {}
    for v in vocab:
        pos_groups.setdefault(pos_group(v[3]), []).append(v)
    groups = [(p, vs) for p, vs in pos_groups.items() if len(vs) >= 1]
    groups.sort(key=lambda x: (-len(x[1]), x[0]))
    # 4.1 + 4.2 xen kẽ: 6 câu khác loại, 6 câu cùng loại
    for i in range(12):
        solved = False
        for attempt in range(80):
            if i % 2 == 0:
                # Từ nào khác từ loại với 3 từ còn lại?
                base_pos, base_vs = rng.choice([g for g in groups if len(g[1]) >= 3])
                other_pos, other_vs = rng.choice([g for g in groups if g[0] != base_pos])
                chosen_base = rng.sample(base_vs, 3)
                odd = rng.choice(other_vs)
                opts = [(v[0], base_pos) for v in chosen_base] + [(odd[0], other_pos)]
                rng.shuffle(opts)
                words = [x[0] for x in opts]
                if len({norm(w) for w in words}) != 4:
                    continue
                prompt = 'Từ nào có từ loại KHÁC với ba từ còn lại?'
                if any(norm(q['q']) == norm(prompt) and set(norm(o) for o in q['options']) == set(norm(w) for w in words) for q in qs):
                    continue
                answer_word = odd[0]
                detail = '; '.join(f'{w} ({p})' for w, p in opts)
                qs.append(build_mc(
                    prompt, answer_word, [w for w in words if w != answer_word],
                    f"{detail}. Từ khác loại là “{answer_word}” ({other_pos}).",
                    rng))
                solved = True
                break
            else:
                # Từ nào cùng từ loại với từ X?
                base_pos, base_vs = rng.choice([g for g in groups if len(g[1]) >= 2])
                target_v = rng.choice(base_vs)
                same_vs = [v for v in base_vs if v[0] != target_v[0]]
                if not same_vs:
                    continue
                correct_v = rng.choice(same_vs)
                other_words = []
                other_groups = [g for g in groups if g[0] != base_pos]
                rng.shuffle(other_groups)
                for _, vs in other_groups:
                    other_words.extend([v[0] for v in vs])
                if len(set(other_words)) < 3:
                    continue
                prompt = f"Từ nào CÙNG từ loại với từ “{target_v[0]}” ({base_pos})?"
                cands = list(dict.fromkeys(other_words))
                if any(norm(q['q']) == norm(prompt) for q in qs):
                    continue
                qobj = build_mc(
                    prompt, correct_v[0], cands,
                    f"“{target_v[0]}” là {base_pos}; “{correct_v[0]}” cũng là {base_pos}. "
                    f"Ba phương án còn lại thuộc từ loại khác.",
                    rng)
                qs.append(qobj)
                solved = True
                break
        if not solved:
            raise AssertionError('Không sinh đủ câu từ loại')
    _ensure_count('Dạng 4', len(qs), 12)
    sections.append({'title': 'Dạng 4. Từ vựng: nhận biết từ loại', 'questions': qs})

    # 5. Phiên âm / chính tả (12): 6 Hàn → phiên âm, 6 phiên âm → Hàn
    qs = []
    rom_map = {}
    for v in vocab:
        rom_map.setdefault(norm(v[1]), []).append(v)
    unique_rom_vocab = [v for v in vocab if len(rom_map[norm(v[1])]) == 1]
    if len(unique_rom_vocab) < 12:
        unique_rom_vocab = vocab
    sample = rng.sample(unique_rom_vocab, min(12, len(unique_rom_vocab)))
    while len(sample) < 12:
        sample.append(rng.choice(unique_rom_vocab))
    for i, v in enumerate(sample[:12]):
        k, rom, vi, pos, ex, exvi = v[:6]
        if i < 6:
            cands = [x[1] for x in vocab if norm(x[1]) != norm(rom)]
            prompt = f"Phiên âm gợi ý nào dưới đây tương ứng với từ “{k}”? (nghĩa: {vi})"
            qs.append(build_mc(
                prompt, rom, cands,
                f"“{k}” được phiên âm gợi ý là “{rom}” (nghĩa: {vi}). "
                f"Đây là phiên âm gần đúng theo cách đọc tiếng Việt, dùng để hỗ trợ ghi nhớ.",
                rng))
        else:
            cands = [x[0] for x in vocab if norm(x[0]) != norm(k) and norm(x[1]) != norm(rom)]
            prompt = f"Từ tiếng Hàn nào dưới đây có phiên âm gợi ý là “{rom}”? (nghĩa: {vi})"
            qs.append(build_mc(
                prompt, k, cands,
                f"“{rom}” là phiên âm gợi ý của “{k}” (nghĩa: {vi}).",
                rng))
    _ensure_count('Dạng 5', len(qs), 12)
    sections.append({'title': 'Dạng 5. Từ vựng: phiên âm và chính tả', 'questions': qs})

    # 6. Phân biệt từ gần nghĩa / tiểu từ (6) - authored
    qs = [authored_to_q(q) for q in lesson['near_questions'][:6]]
    _ensure_count('Dạng 6', len(qs), 6)
    sections.append({'title': 'Dạng 6. Phân biệt từ gần nghĩa / tiểu từ dễ nhầm', 'questions': qs})

    # 7. Ngữ pháp: điền/chia dạng đúng (12) - fill-in authored
    qs = []
    for g in lesson['grammar']:
        for ex in g['exercises']:
            prompt, answer, explanation = ex[:3]
            qs.append(make_fill(
                f"{prompt}", answer,
                f"{explanation} (Cấu trúc: {g['name']})"))
    qs = qs[:12]
    _ensure_count('Dạng 7', len(qs), 12)
    sections.append({'title': 'Dạng 7. Ngữ pháp: điền / chia dạng đúng (tự luận ngắn)', 'questions': qs})

    # 8. Ngữ pháp: chọn câu đúng theo nghĩa (12) - 3 ví dụ đầu mỗi cấu trúc
    qs = []
    selected_for_8 = []
    leftover_for_17 = []
    for g in lesson['grammar']:
        exs = g['examples']
        for ex in exs[:3]:
            selected_for_8.append((g, ex))
        if len(exs) >= 4:
            leftover_for_17.append((g, exs[3]))
        else:
            leftover_for_17.append((g, exs[-1]))
    for g, ex in selected_for_8[:12]:
        ko = strip_all(ex[0])
        vi = ex[1]
        cands = []
        for g2, ex2 in selected_for_8 + leftover_for_17:
            ko2 = strip_all(ex2[0])
            if norm(ko2) != norm(ko) and norm(ex2[1]) != norm(vi):
                cands.append(ko2)
        for lsn, gname, ko2, vi2 in all_grammar:
            if norm(ko2) != norm(ko) and norm(vi2) != norm(vi):
                cands.append(ko2)
        qs.append(build_mc(
            f"Câu tiếng Hàn nào diễn đạt đúng nghĩa: “{vi}”?",
            ko, cands,
            f"“{ko}” = “{vi}”. Câu minh họa cấu trúc {g['name']}.",
            rng))
    _ensure_count('Dạng 8', len(qs), 12)
    sections.append({'title': 'Dạng 8. Ngữ pháp: chọn câu tiếng Hàn đúng theo nghĩa', 'questions': qs})

    # 9. Ngữ pháp: tìm câu sai (8) - từ errors
    qs = []
    correct_sentence_pool = []
    for eg in lesson_grammar_examples:
        correct_sentence_pool.append(eg['ko'])
    for dl in lesson['dialogues']:
        for line in dl['lines']:
            correct_sentence_pool.append(line[1])
    for v in vocab:
        correct_sentence_pool.append(strip_braces(v[4]))
    correct_sentence_pool = list(dict.fromkeys(correct_sentence_pool))
    for i, err in enumerate(lesson['errors'][:8]):
        wrong, correct, explanation = err[:3]
        choices = []
        # chọn 3 câu đúng khác nhau, xoay vòng để đa dạng
        start = (i * 5) % max(1, len(correct_sentence_pool))
        for j in range(len(correct_sentence_pool)):
            s = correct_sentence_pool[(start + j) % len(correct_sentence_pool)]
            if norm(s) in {norm(wrong), norm(correct)}:
                continue
            if norm(s) in {norm(x) for x in choices}:
                continue
            choices.append(s)
            if len(choices) == 3:
                break
        if len(choices) < 3:
            for lsn, gname, ko, vi in all_grammar:
                if norm(ko) in {norm(wrong), norm(correct)} or norm(ko) in {norm(x) for x in choices}:
                    continue
                choices.append(ko)
                if len(choices) == 3:
                    break
        opts = [wrong] + choices
        rng.shuffle(opts)
        qs.append(make_q(
            'Tìm câu viết SAI trong các câu sau:',
            opts, opts.index(wrong),
            f"Câu sai là “{wrong}”. Sửa lại: “{correct}”. {explanation}",
            kind='mc'))
    _ensure_count('Dạng 9', len(qs), 8)
    sections.append({'title': 'Dạng 9. Ngữ pháp: phát hiện câu viết sai', 'questions': qs})

    # 10. Ngữ pháp: sắp xếp trật tự câu (12)
    qs = []
    order_candidates = []
    for eg in lesson_grammar_examples:
        order_candidates.append(eg['ko'])
    for dl in lesson['dialogues']:
        for line in dl['lines']:
            order_candidates.append(line[1])
    used_sentences = set()
    for sent in order_candidates:
        if len(qs) >= 12:
            break
        base = sent.strip().rstrip('.?!').strip()
        if norm(base) in used_sentences:
            continue
        chunks = base.split()
        if not (3 <= len(chunks) <= 6):
            continue
        # bỏ dấu câu dính trong chunk để tránh rối
        chunks = [re.sub(r'[,.?!]+$', '', c) for c in chunks]
        if any(not c for c in chunks):
            continue
        correct = ' '.join(chunks) + '.'
        variants = []
        candidates_orders = []
        # 1) đảo động từ lên đầu
        candidates_orders.append([chunks[-1]] + chunks[:-1])
        # 2) đưa động từ ra trước tân ngữ/cuối
        candidates_orders.append(chunks[:-2] + [chunks[-1], chunks[-2]])
        # 3) đảo ngược toàn bộ
        candidates_orders.append(list(reversed(chunks)))
        # 4) xoay vòng
        candidates_orders.append(chunks[1:] + chunks[:1])
        for order in candidates_orders:
            alt = ' '.join(order) + '.'
            if norm(alt) == norm(correct) or any(norm(alt) == norm(v) for v in variants):
                continue
            variants.append(alt)
            if len(variants) == 3:
                break
        if len(variants) < 3:
            continue
        opts = [correct] + variants
        rng.shuffle(opts)
        qs.append(make_q(
            'Sắp xếp các từ sau thành câu tiếng Hàn đúng theo trật tự cơ bản:\n'
            + ' / '.join(chunks),
            opts, opts.index(correct),
            f"Trật tự đúng: “{correct}”. Trong tiếng Hàn, chủ ngữ và bổ ngữ/thời gian thường đứng trước động từ; "
            f"các phương án còn lại đặt động từ hoặc tân ngữ sai vị trí.",
            kind='mc'))
        used_sentences.add(norm(base))
    _ensure_count('Dạng 10', len(qs), 12)
    sections.append({'title': 'Dạng 10. Ngữ pháp: sắp xếp trật tự câu', 'questions': qs})

    # 11. Hội thoại: chọn câu đáp phù hợp (8) - authored
    qs = [authored_to_q(q) for q in lesson['dialog_questions'][:4]]
    qs += [authored_to_q(q) for q in lesson['response_questions'][:4]]
    _ensure_count('Dạng 11', len(qs), 8)
    sections.append({'title': 'Dạng 11. Hội thoại: chọn câu đáp phù hợp', 'questions': qs})

    # 12. Tình huống: chọn câu phù hợp (6) - từ situation_writing
    qs = []
    global_situation_pool = [s[1] for s in all_situations if s[0] != num]
    for i, s in enumerate(lesson['situation_writing'][:6]):
        prompt, ref, note = s[:3]
        cands = [x for x in global_situation_pool if norm(x) != norm(ref)]
        qs.append(build_mc(
            f"Tình huống: {prompt}\nChọn câu tiếng Hàn phù hợp nhất.",
            ref, cands,
            f"Đáp án đúng: “{ref}”. {note}",
            rng))
    _ensure_count('Dạng 12', len(qs), 6)
    sections.append({'title': 'Dạng 12. Tình huống: chọn câu tiếng Hàn phù hợp', 'questions': qs})

    # 13. Nghe hiểu (9)
    qs = []
    for lv in lesson['listening']:
        for q in lv['questions'][:3]:
            qobj = authored_to_q(q)
            qobj['q'] = f"Nghe cấp độ {lv['level']} – {lv['title']}: {qobj['q']}"
            qs.append(qobj)
    # Nếu một bài nghe có ít hơn 3 câu thì vẫn cố gắng đủ 9
    _ensure_count('Dạng 13', len(qs), 9)
    sections.append({'title': 'Dạng 13. Nghe hiểu: 3 cấp độ (đọc script)', 'questions': qs})

    # 14. Đọc hiểu (6)
    qs = []
    for rd in lesson['reading']:
        for q in rd['questions'][:3]:
            qobj = authored_to_q(q)
            qobj['q'] = f"Bài đọc “{rd['title']}”: {qobj['q']}"
            qs.append(qobj)
    # Nếu có nhiều hơn 2 bài đọc, vẫn lấy đủ 6 đầu tiên (2 bài x 3 câu)
    qs = qs[:6]
    _ensure_count('Dạng 14', len(qs), 6)
    sections.append({'title': 'Dạng 14. Đọc hiểu: 2 bài đọc', 'questions': qs})

    # 15. Viết: điền từ còn thiếu (5) - fill-in authored
    qs = []
    for item in lesson['writing']['complete'][:5]:
        prompt, answer, note = item[:3]
        qs.append(make_fill(
            f"Điền từ/cụm từ còn thiếu vào chỗ trống:\n{prompt}",
            answer, note))
    _ensure_count('Dạng 15', len(qs), 5)
    sections.append({'title': 'Dạng 15. Viết: điền từ còn thiếu vào câu', 'questions': qs})

    # 16. Viết theo mẫu & vận dụng (8): 4 model + 4 integrated
    qs = []
    global_model_pool = [m[1] for m in all_models if m[0] != num]
    for m in lesson['writing']['model'][:4]:
        prompt, sample_ko, sample_vi = m[:3]
        cands = [x for x in global_model_pool if norm(x) != norm(sample_ko)]
        qs.append(build_mc(
            f"Chọn câu tiếng Hàn phù hợp nhất để thực hiện yêu cầu: {prompt}",
            sample_ko, cands,
            f"Mẫu đúng: “{sample_ko}” — {sample_vi}",
            rng))
    qs += [authored_to_q(q) for q in lesson['integrated_questions'][:4]]
    _ensure_count('Dạng 16', len(qs), 8)
    sections.append({'title': 'Dạng 16. Viết theo mẫu & vận dụng tổng hợp', 'questions': qs})

    # 17. TOPIK I (10): 6 authored + 4 câu điền ngữ pháp từ ví dụ còn lại
    qs = [authored_to_q(q) for q in lesson['topik_questions'][:6]]
    target_pool = [eg['target'] for eg in lesson_grammar_examples if eg['target']]
    for g, ex in leftover_for_17[:4]:
        ko_marked = ex[0]
        target = marked_grammar(ko_marked) or ''
        blanked = blank_brackets(ko_marked)
        cands = [t for t in target_pool if norm(t) != norm(target)]
        qs.append(build_mc(
            "다음을 읽고 알맞은 것을 고르십시오.\n"
            f"{blanked}\n(Nghĩa: {ex[1]})",
            target, cands,
            f"Đáp án đúng là “{target}”. Câu đầy đủ: “{strip_all(ko_marked)}” = “{ex[1]}”. "
            f"Cấu trúc: {g['name']}.",
            rng))
    _ensure_count('Dạng 17', len(qs), 10)
    sections.append({'title': 'Dạng 17. Luyện thi TOPIK I: từ vựng – ngữ pháp – đọc ngắn', 'questions': qs})

    # 18. Văn hóa Hàn Quốc (6)
    qs = []
    cq = (culture_questions or {}).get(num, [])
    qs = [authored_to_q(q, rng) for q in cq[:6]]
    _ensure_count('Dạng 18', len(qs), 6)
    sections.append({'title': 'Dạng 18. Văn hóa Hàn Quốc: đọc hiểu và suy ngẫm', 'questions': qs})

    # 19. Tổng hợp: hội thoại & câu ví dụ (10): 4 người nói + 6 Việt → Hàn
    qs = []
    # 4 câu xác định người nói
    all_people = []
    for lsn, title, speaker, ko, vi in all_lines:
        if speaker not in all_people:
            all_people.append(speaker)
    if len(all_people) < 4:
        for p in ['선생님', '친구', '회사원', '학생']:
            if p not in all_people:
                all_people.append(p)
            if len(all_people) >= 4:
                break
    line_candidates = []
    for dl in lesson['dialogues']:
        for line in dl['lines']:
            speaker, ko, vi = line[:3]
            if len(ko.replace(' ', '')) >= 5:
                line_candidates.append((dl['title'], speaker, ko, vi))
    rng.shuffle(line_candidates)
    used_prompts = set()
    for title, speaker, ko, vi in line_candidates:
        if len(qs) >= 4:
            break
        prompt = f"Trong hội thoại “{title}”, câu sau do ai nói?\n“{ko}”"
        if norm(prompt) in used_prompts:
            continue
        cands = [p for p in all_people if p != speaker]
        if len(set(cands)) < 3:
            continue
        qs.append(build_mc(
            prompt, speaker, cands,
            f"Câu “{ko}” do {speaker} nói, nghĩa là: {vi}",
            rng))
        used_prompts.add(norm(prompt))
    if len(qs) < 4:
        # bổ sung từ các dòng ngắn hơn nếu cần
        for dl in lesson['dialogues']:
            for line in dl['lines']:
                if len(qs) >= 4:
                    break
                speaker, ko, vi = line[:3]
                prompt = f"Trong hội thoại “{dl['title']}”, câu sau do ai nói?\n“{ko}”"
                if norm(prompt) in used_prompts:
                    continue
                cands = [p for p in all_people if p != speaker]
                if len(set(cands)) >= 3:
                    qs.append(build_mc(prompt, speaker, cands,
                                       f"Câu “{ko}” do {speaker} nói, nghĩa là: {vi}", rng))
                    used_prompts.add(norm(prompt))
    # 6 câu chọn câu Hàn đúng theo nghĩa tiếng Việt của ví dụ
    sample = rng.sample(vocab, min(6, len(vocab)))
    while len(sample) < 6:
        sample.append(rng.choice(vocab))
    global_example_pool = []
    for lsn, v in all_vocab:
        if lsn != num:
            global_example_pool.append((strip_braces(v[4]), v[5]))
    for v in sample[:6]:
        k, rom, vi, pos, ex, exvi = v[:6]
        cands = [ko2 for ko2, vi2 in global_example_pool if norm(vi2) != norm(exvi)]
        qs.append(build_mc(
            f"Chọn câu tiếng Hàn có nghĩa: “{exvi}”",
            strip_braces(ex), cands,
            f"“{strip_braces(ex)}” = “{exvi}”. Từ trọng tâm: “{k}” ({vi}).",
            rng))
    _ensure_count('Dạng 19', len(qs), 10)
    sections.append({'title': 'Dạng 19. Tổng hợp: người nói trong hội thoại & câu ví dụ', 'questions': qs})

    # 20. Ôn tập cuối bài (15): 5 câu tiếp theo + 5 câu trước đó + 5 nghĩa câu ví dụ
    qs = []
    # Tạo danh sách cặp hội thoại liên tiếp
    pairs = []
    for dl in lesson['dialogues']:
        lines = dl['lines']
        for i in range(len(lines) - 1):
            a, b = lines[i], lines[i + 1]
            if len(a[1].replace(' ', '')) >= 4 and len(b[1].replace(' ', '')) >= 4:
                pairs.append((dl['title'], a, b))
    rng.shuffle(pairs)
    global_line_pool = [line[3] for line in all_lines if line[0] != num]
    if len(global_line_pool) < 20:
        global_line_pool = [line[3] for line in all_lines]
    used_pair_indices = set()
    # 5 câu chọn lời thoại tiếp theo
    count_next = 0
    for idx, (title, a, b) in enumerate(pairs):
        if count_next >= 5:
            break
        if idx in used_pair_indices:
            continue
        prompt = f"Hội thoại “{title}”:\nA: {a[1]}\nB: ___"
        cands = [x for x in global_line_pool if norm(x) != norm(b[1])]
        qs.append(build_mc(
            prompt, b[1], cands,
            f"Lời đáp phù hợp là “{b[1]}” ({b[2]}). Câu trước: “{a[1]}” ({a[2]}).",
            rng))
        used_pair_indices.add(idx)
        count_next += 1
    # 5 câu chọn lời thoại trước đó
    count_prev = 0
    for idx, (title, a, b) in enumerate(pairs):
        if count_prev >= 5:
            break
        if idx in used_pair_indices:
            continue
        prompt = f"Hội thoại “{title}”:\nA: ___\nB: {b[1]}"
        cands = [x for x in global_line_pool if norm(x) != norm(a[1])]
        qs.append(build_mc(
            prompt, a[1], cands,
            f"Câu nói trước phù hợp là “{a[1]}” ({a[2]}). Câu đáp: “{b[1]}” ({b[2]}).",
            rng))
        used_pair_indices.add(idx)
        count_prev += 1
    if count_next < 5 or count_prev < 5:
        raise AssertionError(f'Không đủ cặp hội thoại cho Dạng 20 (next={count_next}, prev={count_prev})')
    # 5 câu chọn nghĩa câu ví dụ Hàn → Việt
    sample = rng.sample(vocab, min(5, len(vocab)))
    while len(sample) < 5:
        sample.append(rng.choice(vocab))
    global_vi_pool = [v[5] for lsn, v in all_vocab if lsn != num]
    for v in sample[:5]:
        k, rom, vi, pos, ex, exvi = v[:6]
        cands = [x for x in global_vi_pool if norm(x) != norm(exvi)]
        qs.append(build_mc(
            f"Câu tiếng Hàn sau có nghĩa là gì?\n“{strip_braces(ex)}”",
            exvi, cands,
            f"“{strip_braces(ex)}” = “{exvi}”. Từ trọng tâm: “{k}” ({vi}).",
            rng))
    _ensure_count('Dạng 20', len(qs), 15)
    sections.append({'title': 'Dạng 20. Ôn tập cuối bài: hội thoại & câu ví dụ', 'questions': qs})

    total = sum(len(s['questions']) for s in sections)
    if total != 202:
        raise AssertionError(f'Bài {num}: tổng câu là {total}, cần 202')
    return sections


def select_mini_test(sections, num, per_section=1, seed=None):
    """Chọn 1 câu từ mỗi dạng (20 câu) làm đề kiểm tra cuối bài."""
    if seed is None:
        seed = 9000 + num * 53
    rng = random.Random(seed)
    out = []
    for si, sec in enumerate(sections):
        qs = sec['questions']
        if not qs:
            raise AssertionError(f'Dạng {si + 1} rỗng')
        chosen = rng.choice(qs)
        out.append({'section_index': si, 'section_title': sec['title'], 'question': chosen})
    return out


if __name__ == '__main__':
    all_lessons = load_all_lessons()
    culture = load_culture_questions()
    for ls in all_lessons:
        sections = build_bank(ls, all_lessons, culture)
        print(f"Bài {ls['num']:02d}: {sum(len(s['questions']) for s in sections)} câu, "
              f"{len(sections)} dạng")
