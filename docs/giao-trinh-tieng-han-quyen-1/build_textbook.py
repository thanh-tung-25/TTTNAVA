# -*- coding: utf-8 -*-
"""Điểm khởi chạy: dựng file DOCX hoàn chỉnh cho giáo trình tiếng Hàn Quyển 1 – Sơ cấp 1."""
import json
import sys
import time
from pathlib import Path

BASE = Path(__file__).parent
sys.path.insert(0, str(BASE))
CONTENT = BASE / 'content'

import question_bank as qb
from build_front import setup_document, render_cover, render_intro, render_guide, render_toc
from build_lesson import render_lesson
from build_final import render_review, render_final_test, render_final_answers
from build_back import render_vocab_summary, render_grammar_summary

OUTPUT_NAME = 'GIAO_TRINH_TIENG_HAN_QUYEN_1_SO_CAP_1.docx'
OUTPUT_PATH = BASE / OUTPUT_NAME
STATS_PATH = BASE / 'build_stats.json'


def load_all():
    lessons = [qb.load_lesson(n) for n in range(1, 16)]
    culture = qb.load_culture_questions()
    import importlib.util
    spec = importlib.util.spec_from_file_location('final_test', CONTENT / 'final_test.py')
    ft = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ft)
    return lessons, culture, ft


def build():
    t0 = time.time()
    lessons, culture, ft = load_all()
    bank_by_lesson = {}
    mini_by_lesson = {}
    bank_counts = {}
    for ls in lessons:
        sections = qb.build_bank(ls, lessons, culture)
        bank_by_lesson[ls['num']] = sections
        mini_by_lesson[ls['num']] = qb.select_mini_test(sections, ls['num'])
        bank_counts[ls['num']] = sum(len(s['questions']) for s in sections)
    print(f'[1/4] Đã sinh ngân hàng câu hỏi: {sum(bank_counts.values())} câu / {len(lessons)} bài ({time.time() - t0:.1f}s)')

    doc = setup_document()
    render_cover(doc, lessons)
    render_intro(doc)
    render_guide(doc)
    render_toc(doc)
    print(f'[2/4] Đã dựng phần đầu sách ({time.time() - t0:.1f}s)')

    for ls in lessons:
        render_lesson(doc, ls, bank_by_lesson[ls['num']], mini_by_lesson[ls['num']])
        print(f'    · Bài {ls["num"]:02d}: {ls["title_ko"]} – xong ({time.time() - t0:.1f}s)')

    render_review(doc, lessons)
    render_final_test(doc, ft, lessons)
    render_final_answers(doc, ft, lessons)
    render_vocab_summary(doc, lessons, bank_counts)
    render_grammar_summary(doc, lessons)
    print(f'[3/4] Đã dựng ôn tập, bài kiểm tra tổng hợp, đáp án và bảng tổng hợp ({time.time() - t0:.1f}s)')

    doc.save(OUTPUT_PATH)
    print(f'[4/4] Đã lưu: {OUTPUT_PATH} ({OUTPUT_PATH.stat().st_size / 1024:.0f} KB, {time.time() - t0:.1f}s)')

    # ---- Thống kê thực tế ----
    bank_total = sum(bank_counts.values())
    bank_answered = sum(1 for ls in lessons for sec in bank_by_lesson[ls['num']]
                        for q in sec['questions'] if q.get('answer') not in (None, ''))
    bank_explained = sum(1 for ls in lessons for sec in bank_by_lesson[ls['num']]
                         for q in sec['questions'] if str(q.get('explanation', '')).strip())
    mini_total = sum(len(v) for v in mini_by_lesson.values())
    vocab_total = sum(len(ls['vocab']) for ls in lessons)
    grammar_total = sum(len(ls['grammar']) for ls in lessons)
    dialogue_total = sum(len(ls['dialogues']) for ls in lessons)
    final_mc = len(ft.all_objective_questions())
    final_writing = len(ft.WRITING_TASKS)
    stats = {
        'lessons_completed': len(lessons),
        'lesson_order': [f"{ls['num']}. {ls['title_ko']} – {ls['title_vi']}" for ls in lessons],
        'vocab_total': vocab_total,
        'vocab_by_lesson': {f"{ls['num']:02d}": len(ls['vocab']) for ls in lessons},
        'grammar_structures_total': grammar_total,
        'grammar_by_lesson': {f"{ls['num']:02d}": len(ls['grammar']) for ls in lessons},
        'dialogues_total': dialogue_total,
        'bank_questions_total': bank_total,
        'bank_questions_by_lesson': {f"{k:02d}": v for k, v in bank_counts.items()},
        'bank_answered': bank_answered,
        'bank_explained': bank_explained,
        'bank_section_count_per_lesson': 20,
        'mini_tests_total': mini_total,
        'mini_tests_per_lesson': 20,
        'final_objective_questions': final_mc,
        'final_writing_tasks': final_writing,
        'final_total_points': sum(s['points'] for s in ft.SECTIONS),
        'culture_questions_in_bank': sum(len(v) for v in culture.values()),
        'output_file': str(OUTPUT_PATH),
        'output_size_kb': round(OUTPUT_PATH.stat().st_size / 1024, 1),
        'build_seconds': round(time.time() - t0, 1),
    }
    STATS_PATH.write_text(json.dumps(stats, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({k: v for k, v in stats.items() if k not in ('lesson_order',)}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    build()
