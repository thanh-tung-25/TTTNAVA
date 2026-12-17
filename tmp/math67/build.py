from __future__ import annotations
import hashlib
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from common import GUIDES, LESSON_META, ORDERED_IDS, FOUNDATIONS, CATALOG, MANIFEST

import g6_ch1, g6_ch2, g6_ch3, g6_ch4, g6_ch5, g6_ch6, g6_ch7, g6_ch8, g6_ch9
import g7_ch1, g7_ch2, g7_ch3, g7_ch4, g7_ch5, g7_ch6, g7_ch7, g7_ch8, g7_ch9, g7_ch10

G6_MODULES = [g6_ch1, g6_ch2, g6_ch3, g6_ch4, g6_ch5, g6_ch6, g6_ch7, g6_ch8, g6_ch9]
G7_MODULES = [g7_ch1, g7_ch2, g7_ch3, g7_ch4, g7_ch5, g7_ch6, g7_ch7, g7_ch8, g7_ch9, g7_ch10]


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    for module in G6_MODULES + G7_MODULES:
        module.register_all()

    g6_ids = [lid for lid in ORDERED_IDS if lid.startswith('toan-6-')]
    g7_ids = [lid for lid in ORDERED_IDS if lid.startswith('toan-7-')]
    assert len(g6_ids) == 43, len(g6_ids)
    assert len(g7_ids) == 37, len(g7_ids)
    assert set(GUIDES) == set(ORDERED_IDS), (set(ORDERED_IDS) - set(GUIDES), set(GUIDES) - set(ORDERED_IDS))

    for lid in ORDERED_IDS:
        guide = GUIDES[lid]
        assert len(guide['summary']) >= 2, lid
        assert len(guide['formulas']) >= 1, lid
        assert len(guide['mistakes']) >= 2, lid
        assert len(guide['examples']) >= 2, lid
        qs = guide['questions']
        assert 25 <= len(qs) <= 30, (lid, len(qs))
        prompts = set()
        for q in qs:
            assert q['topicId'] == lid, (lid, q['prompt'])
            assert q['type'] == 'single_choice', lid
            assert q['prompt'] and len(q['prompt']) <= 1000, lid
            assert q['prompt'] not in prompts, (lid, q['prompt'])
            prompts.add(q['prompt'])
            opts = q['options']
            assert len(opts) == 4, (lid, q['prompt'])
            assert [o['key'] for o in opts] == ['a', 'b', 'c', 'd'], (lid, q['prompt'])
            texts = [o['text'].strip() for o in opts]
            assert len(set(texts)) == 4 and all(texts), (lid, q['prompt'], texts)
            assert any(o['key'] == q['answer']['key'] for o in opts), (lid, q['prompt'])
            assert q['explanation'] and len(q['explanation']) <= 4000, (lid, q['prompt'])
            assert q['difficulty'] in ('easy', 'medium', 'hard'), (lid, q['prompt'])
        assert len(prompts) == len(qs), lid

    backup_dir = HERE / 'backup_before_build'
    backup_dir.mkdir(exist_ok=True)
    for path in (FOUNDATIONS, CATALOG, MANIFEST):
        if not (backup_dir / path.name).exists():
            shutil.copy2(path, backup_dir / path.name)

    foundations = json.loads(FOUNDATIONS.read_text(encoding='utf-8'))
    old_foundations = foundations['groups']
    old_school = [g for g in old_foundations if g['groupId'].startswith(('school-math-6-', 'school-math-7-'))]
    kept_foundations = [g for g in old_foundations if not g['groupId'].startswith(('school-math-6-', 'school-math-7-'))]
    assert len(old_school) == 20, len(old_school)
    assert len(kept_foundations) == 39, len(kept_foundations)
    assert all(g['groupId'].startswith('toan-8-') for g in kept_foundations)
    old_school_q = sum(len(g['questions']) for g in old_school)
    new_groups = [{'groupId': lid, **GUIDES[lid]} for lid in ORDERED_IDS]
    new_q = sum(len(g['questions']) for g in new_groups)
    foundations['groups'] = new_groups + kept_foundations
    FOUNDATIONS.write_text(json.dumps(foundations, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    old_catalog = catalog['groups']
    first_removed = None
    new_catalog = []
    removed = 0
    for i, group in enumerate(old_catalog):
        if group['id'].startswith(('school-math-6-', 'school-math-7-')):
            assert group.get('foundation') is True, group['id']
            if first_removed is None:
                first_removed = i
            removed += 1
        else:
            new_catalog.append(group)
    assert removed == 20, removed
    assert first_removed is not None
    new_entries = []
    for lid in ORDERED_IDS:
        meta = LESSON_META[lid]
        new_entries.append({
            'id': lid,
            'grade': meta['grade'],
            'subjectId': 'toan',
            'title': meta['title'],
            'chapterId': meta['chapterId'],
            'chapterName': meta['chapterName'],
            'semester': meta['semester'],
            'sortOrder': meta['chapterSort'],
            'foundation': True,
            'parts': [{'id': lid, 'topicId': lid, 'title': meta['title']}],
        })
    # first_removed was index in original list; number of non-removed entries before it is unchanged
    insert_at = sum(1 for g in old_catalog[:first_removed] if not g['id'].startswith(('school-math-6-', 'school-math-7-')))
    assert new_catalog[insert_at]['id'] == 'toan-8-b01', new_catalog[insert_at]['id']
    final_catalog = new_catalog[:insert_at] + new_entries + new_catalog[insert_at:]
    assert len(final_catalog) == len(old_catalog) - 20 + 80
    assert len({g['id'] for g in final_catalog}) == len(final_catalog), 'duplicate catalog ids'
    assert all(g['chapterName'].startswith('Ôn kiến thức · Chương ') for g in new_entries)
    assert not any(g['id'].startswith(('school-math-6-', 'school-math-7-')) for g in final_catalog)
    catalog['groups'] = final_catalog
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
    manifest['guideCount'] = len(final_catalog)
    manifest['newQuestionCount'] = manifest['newQuestionCount'] - old_school_q + new_q
    for entry in manifest['files']:
        if entry['name'] == 'math-foundations.json':
            entry['sha256'] = sha256_file(FOUNDATIONS)
            entry['guides'] = len(foundations['groups'])
            entry['questions'] = sum(len(g['questions']) for g in foundations['groups'])
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    # sanity: every catalog foundation/guide alignment for new ids
    meta_by_id = {g['id']: g for g in final_catalog}
    for lid in ORDERED_IDS:
        assert meta_by_id[lid]['foundation'] is True
    summary = {
        'new_g6_guides': len(g6_ids),
        'new_g7_guides': len(g7_ids),
        'new_questions': new_q,
        'old_school_guides': 20,
        'old_school_questions': old_school_q,
        'foundation_guides_now': len(foundations['groups']),
        'foundation_questions_now': sum(len(g['questions']) for g in foundations['groups']),
        'catalog_groups_now': len(final_catalog),
        'newQuestionCount': manifest['newQuestionCount'],
        'chapters_g6': len({LESSON_META[l]['chapterId'] for l in g6_ids}),
        'chapters_g7': len({LESSON_META[l]['chapterId'] for l in g7_ids}),
        'semesters_g6': {LESSON_META[l]['chapterId']: LESSON_META[l]['semester'] for l in g6_ids},
        'semesters_g7': {LESSON_META[l]['chapterId']: LESSON_META[l]['semester'] for l in g7_ids},
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
