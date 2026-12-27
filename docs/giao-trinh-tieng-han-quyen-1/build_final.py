# -*- coding: utf-8 -*-
"""Ôn tập tổng hợp, bài kiểm tra tổng hợp cuối khóa, đáp án – đánh giá – khắc phục."""
from docx.shared import Pt, Cm
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

from docx_helpers import (
    CONTENT_WIDTH_CM, NAVY, BLUE, MID_BLUE, DARK, GRAY, GREEN,
    LIGHT_BLUE, LIGHT_YELLOW, LIGHT_GREEN, LIGHT_GRAY,
    add_run, add_rich, add_paragraph, add_heading, add_bullet, add_numbered,
    add_caption, add_table, add_box, add_learner_notes, add_reading_box,
    set_cell_shading, set_cell_border, set_col_widths, set_table_cell_margins,
    set_row_cant_split, write_cell, _set_para, _clear_cell,
)
from build_lesson import render_question, render_answers, _shade_paragraph, _labeled
from question_bank import strip_all, strip_braces


# ------------------------------------------------------------------
# ÔN TẬP TỔNG HỢP
# ------------------------------------------------------------------
def render_review(doc, lessons):
    add_heading(doc, 'ÔN TẬP TỔNG HỢP 15 BÀI', level=1, page_break_before=True)
    add_paragraph(doc, 'Phần ôn tập tổng hợp giúp người học nhìn lại toàn bộ chương trình trước khi làm bài kiểm tra cuối khóa. '
                       'Hãy dùng bảng bản đồ kiến thức để kiểm tra trí nhớ, đánh dấu các bài còn yếu, rồi thực hiện lộ trình ôn tập 7 ngày '
                       'và bảng tự đánh giá năng lực trước khi chuyển sang bài kiểm tra tổng hợp.', size=12, first_line_indent=0.8, space_after=6)
    add_heading(doc, '1. Bản đồ kiến thức 15 bài', level=2)
    rows = []
    for ls in lessons:
        grams = '; '.join(f"{g['name']} ({g['formula']})" for g in ls['grammar'])
        rows.append([f"{ls['num']:02d}", f"{ls['title_ko']}\n{ls['title_vi']}", ls['goal'], grams])
    add_table(doc, ['Bài', 'Chủ đề', 'Mục tiêu chính', '4 cấu trúc ngữ pháp & công thức'], rows,
              [1.0, 2.4, 5.0, 8.4], font_size=8.2, align_center_cols=[0])
    add_caption(doc, 'Bảng ÔT.1. Bản đồ kiến thức 15 bài: chủ đề – mục tiêu – ngữ pháp trọng tâm.')

    add_heading(doc, '2. Lộ trình ôn tập 7 ngày trước bài kiểm tra tổng hợp', level=2)
    rows2 = [
        ['Ngày 1', 'Bài 1–3: 소개, 학교, 일상생활', 'Đọc lại bảng từ vựng và 12 cấu trúc ngữ pháp; làm lại Đề kiểm tra nhanh cuối bài 1, 2, 3; ghi chú lỗi sai.'],
        ['Ngày 2', 'Bài 4–6: 날짜와 요일, 하루 일과, 주말', 'Ôn cách nói ngày/thời gian, kế hoạch tương lai, trình tự hành động; làm lại 3 đề kiểm tra nhanh.'],
        ['Ngày 3', 'Bài 7–9: 물건 사기 1, 음식, 집', 'Ôn mua sắm, gọi món, vị trí, hiện tại tiếp diễn; luyện viết 2 đoạn văn ngắn theo mẫu.'],
        ['Ngày 4', 'Bài 10–12: 가족, 날씨, 전화', 'Ôn kính ngữ, nối nguyên nhân, điều kiện/thời điểm, điện thoại; đọc to hội thoại và nghe script.'],
        ['Ngày 5', 'Bài 13–15: 생일, 취미, 교통', 'Ôn khả năng – dự đoán, danh từ hóa, mục đích, phương tiện đi lại; làm lại 3 đề kiểm tra nhanh.'],
        ['Ngày 6', 'Tổng ôn theo bảng', 'Rà lại toàn bộ câu sai ở 15 bài; đọc bảng tổng hợp từ vựng và ngữ pháp; viết lại 2 bài viết mẫu (không nhìn bài mẫu).'],
        ['Ngày 7', 'Làm bài kiểm tra tổng hợp', 'Làm bài trong 90 phút, không xem đáp án; chấm theo hướng dẫn, ghi kết quả vào bảng đánh giá và thực hiện phần khắc phục.'],
    ]
    add_table(doc, ['Ngày', 'Nội dung ôn tập', 'Nhiệm vụ cụ thể'], rows2, [1.4, 4.4, 11.0],
              font_size=8.9, align_center_cols=[0], bold_first_col=True)
    add_caption(doc, 'Bảng ÔT.2. Lộ trình ôn tập 7 ngày (mỗi ngày khoảng 60–90 phút).')

    add_heading(doc, '3. Chiến lược làm bài kiểm tra tổng hợp', level=2)
    for s in [
        'Phân bổ thời gian hợp lý: 90 phút cho 80 câu trắc nghiệm và 2 bài viết. Nên làm phần mình chắc chắn trước (thường là Từ vựng, Ngữ pháp), sau đó Đọc hiểu, Nghe hiểu, Văn hóa và cuối cùng là Viết.',
        'Với câu hỏi trắc nghiệm: đọc kỹ đề, gạch chân từ khóa; loại phương án sai rõ ràng trước khi chọn. Không để trống câu nào vì không bị trừ điểm cho câu sai khác câu đúng.',
        'Với câu hỏi đọc hiểu: đọc câu hỏi trước để biết cần tìm thông tin gì, sau đó mới đọc bài khóa; câu hỏi về ý chính nên đọc lướt toàn bài trước.',
        'Với phần nghe: đọc nhanh các lựa chọn trước khi nghe/đọc script, ghi chú từ khóa (tên, số, giờ, địa điểm, hoạt động) trong lúc nghe.',
        'Với phần viết: lập dàn ý 3 phần (mở – thân – kết) trong 2–3 phút; kiểm tra lại tiểu từ, chia động từ, kính ngữ và độ dài 60–80 từ trước khi nộp.',
        'Khi làm xong: dành 5–10 phút rà soát phiếu trả lời, đối chiếu số câu đã làm và kiểm tra lại các câu đánh dấu phân vân.',
    ]:
        add_bullet(doc, s, size=11.2)

    add_heading(doc, '4. Bảng tự đánh giá trước khi làm bài kiểm tra tổng hợp', level=2)
    rows3 = [
        ['Tôi có thể giới thiệu bản thân, nghề nghiệp, quốc tịch bằng câu lịch sự.', 'Bài 1', '[  ]'],
        ['Tôi có thể hỏi và trả lời về địa điểm, đồ vật trong trường học.', 'Bài 2', '[  ]'],
        ['Tôi có thể kể lại sinh hoạt hằng ngày với trạng từ tần suất và giờ giấc.', 'Bài 3', '[  ]'],
        ['Tôi có thể nói ngày, thứ, tháng và kế hoạch tương lai.', 'Bài 4', '[  ]'],
        ['Tôi có thể kể trình tự công việc trong ngày và dùng -기 전에 / -(으)ㄴ 후에.', 'Bài 5', '[  ]'],
        ['Tôi có thể rủ rê, đề nghị, diễn tả mong muốn và trải nghiệm cuối tuần.', 'Bài 6', '[  ]'],
        ['Tôi có thể mua sắm, hỏi giá, xin đổi/trả hàng và nói so sánh hơn.', 'Bài 7', '[  ]'],
        ['Tôi có thể gọi món, miêu tả món ăn, nối lựa chọn/tương phản và đưa ra lời khuyên.', 'Bài 8', '[  ]'],
        ['Tôi có thể miêu tả nhà cửa, vị trí đồ vật và hành động đang diễn ra.', 'Bài 9', '[  ]'],
        ['Tôi có thể giới thiệu gia đình, dùng kính ngữ và mệnh đề bổ nghĩa danh từ.', 'Bài 10', '[  ]'],
        ['Tôi có thể nói về thời tiết, điều kiện, thời điểm và sự thay đổi.', 'Bài 11', '[  ]'],
        ['Tôi có thể gọi điện, nhắn tin, xin gặp ai và nói hành động đang diễn ra.', 'Bài 12', '[  ]'],
        ['Tôi có thể nói sinh nhật, khả năng, dự đoán, lời hứa và tặng quà.', 'Bài 13', '[  ]'],
        ['Tôi có thể nói về sở thích, danh từ hóa động từ và so sánh lựa chọn.', 'Bài 14', '[  ]'],
        ['Tôi có thể hỏi đường, nói phương tiện, mục đích và bổn phận khi đi lại.', 'Bài 15', '[  ]'],
        ['Tôi có thể viết đoạn 60–80 từ về bản thân, gia đình, sinh hoạt và kế hoạch.', 'Bài 1–15', '[  ]'],
        ['Tôi hiểu các nét văn hóa Hàn Quốc cơ bản và biết ứng xử phù hợp.', 'Bài 1–15', '[  ]'],
    ]
    add_table(doc, ['Năng lực tự kiểm tra', 'Bài', 'Tự đánh giá\n(✓ / ? / ✗)'], rows3, [11.8, 2.2, 2.8],
              font_size=8.9, align_center_cols=[1, 2])
    add_caption(doc, 'Bảng ÔT.3. Đánh dấu ✓ nếu làm tốt, ? nếu còn phân vân, ✗ nếu chưa làm được. Ô ? và ✗ là những mục cần ôn trước.')
    add_box(doc, 'Khi nào nên chuyển sang bài kiểm tra tổng hợp?', [
        'Khi có từ 80% mục trở lên được đánh dấu ✓ và không còn quá 2 mục ✗.',
        'Nếu còn nhiều mục ?, hãy quay lại bài học tương ứng, xem lại mục “Ghi chép của người học” và làm lại đề kiểm tra nhanh cuối bài.',
        'Dù kết quả tự đánh giá thế nào, bạn vẫn có thể làm bài kiểm tra tổng hợp để biết chính xác mình cần khắc phục phần nào.',
    ], fill=LIGHT_GREEN, border='70AD47', title_color=GREEN, font_size=10.6, bullet_lines=True)


# ------------------------------------------------------------------
# BÀI KIỂM TRA TỔNG HỢP
# ------------------------------------------------------------------
def _id_question(doc, num, q, qid):
    if 'kind' not in q:
        q = dict(q)
        q['kind'] = 'mc'
    render_question(doc, num, q, qid=qid)


def _writing_area(doc, lines=13):
    add_box(doc, 'BÀI LÀM (viết 60–80 từ tiếng Hàn)', [''] + ['……………………………………………………………………………………………………………………………………………………'] * lines,
            fill='FBFCFE', border='8EA9DB', title_color=BLUE, font_size=10.5)


def render_final_test(doc, ft, lessons):
    add_heading(doc, 'BÀI KIỂM TRA TỔNG HỢP CUỐI GIÁO TRÌNH', level=1, page_break_before=True)
    add_paragraph(doc, 'Bài kiểm tra tổng hợp gồm 80 câu trắc nghiệm (80 điểm) và 2 bài viết (20 điểm), tổng cộng 100 điểm, '
                       'thời gian gợi ý 90 phút. Toàn bộ câu hỏi và đoạn đọc/nghe đều MỚI, không lấy lại từ ngân hàng câu hỏi của 15 bài. '
                       'Hãy hoàn thành bài kiểm tra trước khi mở chương “Đáp án, giải thích & đánh giá”.',
                  size=12, first_line_indent=0.8, space_after=5)
    rows = []
    for sec in ft.SECTIONS:
        rows.append([sec['roman'], sec['title'], str(len(sec['question_ids'])), str(sec['points']), sec['note'] + ' · ' + sec['lessons']])
    rows.append(['', 'Tổng cộng', '80 TN + 2 bài viết', '100', '80 câu trắc nghiệm × 1 điểm + 2 bài viết × 10 điểm'])
    add_table(doc, ['Phần', 'Nội dung', 'Số câu', 'Điểm', 'Ghi chú & phạm vi'], rows,
              [1.2, 3.2, 2.2, 1.4, 8.8], font_size=8.8, align_center_cols=[0, 2, 3], bold_first_col=True)
    add_caption(doc, 'Bảng KT.1. Cấu trúc bài kiểm tra tổng hợp cuối giáo trình.')
    add_box(doc, 'HƯỚNG DẪN LÀM BÀI', [
        ft.TIME_SUGGESTION,
        'Phần I, II, III, VI: chọn một phương án đúng nhất cho mỗi câu; ghi đáp án vào phiếu làm bài hoặc vở.',
        'Phần IV (Nghe hiểu): sách không kèm file thu âm. Giáo viên/người học đọc to script 2 lần; học sinh nghe và chọn đáp án.',
        'Phần V (Viết): viết trực tiếp vào phần “Bài làm” hoặc vở; bài viết cần đủ 6–9 câu, khoảng 60–80 từ, rõ ràng và sạch đẹp.',
        'Không xem đáp án, bản dịch hay giải thích trong khi làm bài. Sau khi làm xong mới chuyển sang chương đáp án.',
    ], fill=LIGHT_YELLOW, border='BF9000', title_color='7F6000', font_size=10.5, bullet_lines=True)

    # I. Từ vựng
    add_heading(doc, 'PHẦN I. TỪ VỰNG (20 câu × 1 điểm = 20 điểm)', level=2, page_break_before=True)
    add_paragraph(doc, 'Chọn phương án đúng nhất cho mỗi câu sau.', size=10.6, italic=True, color=GRAY, space_after=3)
    for n, q in enumerate(ft.VOCAB, 1):
        _id_question(doc, n, q, q['id'])

    # II. Ngữ pháp
    add_heading(doc, 'PHẦN II. NGỮ PHÁP (20 câu × 1 điểm = 20 điểm)', level=2, page_break_before=True)
    add_paragraph(doc, 'Chọn phương án đúng nhất để điền vào chỗ trống hoặc hoàn thành câu.', size=10.6, italic=True, color=GRAY, space_after=3)
    for n, q in enumerate(ft.GRAMMAR, 21):
        _id_question(doc, n, q, q['id'])

    # III. Đọc hiểu
    add_heading(doc, 'PHẦN III. ĐỌC HIỂU (15 câu × 1 điểm = 15 điểm)', level=2, page_break_before=True)
    add_paragraph(doc, 'Đọc ba bài khóa sau và chọn phương án đúng nhất cho mỗi câu hỏi. Bản dịch tham khảo được đặt trong chương đáp án; '
                       'không nên xem trước khi trả lời câu hỏi.', size=10.6, italic=True, color=GRAY, space_after=3)
    qno = 41
    for ri, rd in enumerate(ft.READING, 1):
        add_heading(doc, f'Bài đọc {ri}. {rd["title"]}', level=3)
        add_reading_box(doc, rd['ko'])
        p = doc.add_paragraph(); _set_para(p, 11.0, 'left', 2, 1, 1.15, keep_with_next=True)
        add_run(p, f'Câu hỏi bài đọc {ri}:', size=11.0, bold=True, color=BLUE)
        for qi, (prompt, opts, ans, exp) in enumerate(rd['questions']):
            qid = 'R%02d' % ((ri - 1) * 5 + qi + 1)
            q = {'kind': 'mc', 'q': prompt, 'options': list(opts), 'answer': ans, 'explanation': exp}
            _id_question(doc, qno, q, qid)
            qno += 1

    # IV. Nghe hiểu
    add_heading(doc, 'PHẦN IV. NGHE HIỂU (15 câu × 1 điểm = 15 điểm)', level=2, page_break_before=True)
    add_paragraph(doc, 'Giáo viên hoặc người học đọc to mỗi script 2 lần. Học sinh nghe kỹ và chọn phương án đúng nhất cho mỗi câu hỏi. '
                       'Không xem bản dịch (trong chương đáp án) khi đang làm bài.', size=10.6, italic=True, color=GRAY, space_after=3)
    qno = 56
    for li, lv in enumerate(ft.LISTENING, 1):
        add_heading(doc, f'Đoạn nghe {li}. {lv["title"]}', level=3)
        add_box(doc, f'SCRIPT {li} – đọc to (2 lần)', [f'{i}. {line}' for i, line in enumerate(lv['script'], 1)],
                fill='F4F8FC', border='8EA9DB', title_color=BLUE, font_size=10.5)
        p = doc.add_paragraph(); _set_para(p, 11.0, 'left', 2, 1, 1.15, keep_with_next=True)
        add_run(p, f'Câu hỏi đoạn nghe {li}:', size=11.0, bold=True, color=BLUE)
        for qi, (prompt, opts, ans, exp) in enumerate(lv['questions']):
            qid = 'L%02d' % ((li - 1) * 5 + qi + 1)
            q = {'kind': 'mc', 'q': prompt, 'options': list(opts), 'answer': ans, 'explanation': exp}
            _id_question(doc, qno, q, qid)
            qno += 1

    # V. Viết
    add_heading(doc, 'PHẦN V. VIẾT (2 bài × 10 điểm = 20 điểm)', level=2, page_break_before=True)
    add_paragraph(doc, 'Hoàn thành cả hai bài viết. Mỗi bài cần 6–9 câu, khoảng 60–80 từ tiếng Hàn; chấm theo rubric 10 điểm ở chương đáp án.',
                  size=10.6, italic=True, color=GRAY, space_after=3)
    for wi, task in enumerate(ft.WRITING_TASKS, 1):
        add_heading(doc, f'Bài viết {wi} (W0{wi}) – 10 điểm', level=3)
        add_box(doc, f'ĐỀ BÀI VIẾT {wi}', [task['prompt']], fill=LIGHT_BLUE, border='5B9BD5', title_color=BLUE, font_size=10.7)
        p = doc.add_paragraph(); _set_para(p, 10.5, 'left', 1, 1, 1.16)
        add_run(p, 'Từ vựng gợi ý: ', size=10.5, bold=True, color=BLUE)
        add_run(p, ' · '.join(task['suggested_vocab']), size=10.4)
        p = doc.add_paragraph(); _set_para(p, 10.5, 'left', 0, 3, 1.16)
        add_run(p, 'Ngữ pháp gợi ý: ', size=10.5, bold=True, color=BLUE)
        add_run(p, ' · '.join(task['suggested_grammar']), size=10.4)
        _writing_area(doc, lines=13)

    # VI. Văn hóa
    add_heading(doc, 'PHẦN VI. VĂN HÓA (10 câu × 1 điểm = 10 điểm)', level=2, page_break_before=True)
    add_paragraph(doc, 'Chọn phương án đúng nhất theo nội dung các bài Văn hóa Hàn Quốc đã học.', size=10.6, italic=True, color=GRAY, space_after=3)
    for n, q in enumerate(ft.CULTURE, 73):
        _id_question(doc, n, q, q['id'])

    add_box(doc, 'ĐÃ LÀM XONG BÀI KIỂM TRA?', [
        'Hãy kiểm tra lại phiếu trả lời (đủ 80 câu trắc nghiệm) và đọc lại 2 bài viết trước khi chấm.',
        'Chuyển sang chương tiếp theo: “Đáp án, giải thích & đánh giá bài kiểm tra tổng hợp”.',
        'Tự chấm trung thực, ghi lại các câu sai theo mã (V01, G01, R01, L01, C01, W01/W02) và thực hiện đúng phần khắc phục.',
    ], fill=LIGHT_GREEN, border='70AD47', title_color=GREEN, font_size=10.6, bullet_lines=True)


# ------------------------------------------------------------------
# ĐÁP ÁN – GIẢI THÍCH – ĐÁNH GIÁ – KHẮC PHỤC
# ------------------------------------------------------------------
def _answer_lines_with_ids(doc, items, title, start_num):
    tp = doc.add_paragraph(); _set_para(tp, 10.4, 'left', 5, 1, 1.1, keep_with_next=True)
    add_run(tp, '✓ ' + title, size=10.4, bold=True, color=GREEN)
    for i, q in enumerate(items):
        num = start_num + i
        p = doc.add_paragraph()
        _set_para(p, 9.8, 'left', 0, 1.6, 1.15, left_indent=0.95, first_line_indent=-0.95, keep_together=True)
        _shade_paragraph(p, 'F1F8EE')
        add_run(p, f'{num}. ', size=9.8, bold=True, color=GREEN)
        add_run(p, f'({q["id"]}) ', size=9.0, bold=True, color=GRAY)
        letter = 'ABCD'[q['answer']]
        add_run(p, f'{letter}. {q["options"][q["answer"]]} — ', size=9.8, bold=True, color=DARK)
        add_run(p, q['explanation'], size=9.8, color=DARK)


def render_final_answers(doc, ft, lessons):
    lesson_by_num = {ls['num']: ls for ls in lessons}
    add_heading(doc, 'ĐÁP ÁN, GIẢI THÍCH & ĐÁNH GIÁ BÀI KIỂM TRA TỔNG HỢP', level=1, page_break_before=True)
    add_paragraph(doc, 'Chương này cung cấp đáp án và giải thích chi tiết cho toàn bộ 80 câu trắc nghiệm, bài mẫu và rubric chấm hai bài viết, '
                       'bảng đánh giá năng lực theo từng phần, bảng xếp loại tổng điểm và danh sách khắc phục chi tiết theo từng câu hỏi. '
                       'Hãy dùng kết quả bài làm của mình để đối chiếu và lập kế hoạch ôn tập cá nhân.', size=12, first_line_indent=0.8, space_after=6)
    add_heading(doc, '1. Hướng dẫn chấm điểm', level=2)
    rows = [
        ['I', 'Từ vựng', '20 câu', '20 điểm', 'Mỗi câu trắc nghiệm đúng: 1 điểm; không trừ điểm câu sai; không có điểm từng phần.'],
        ['II', 'Ngữ pháp', '20 câu', '20 điểm', 'Mỗi câu trắc nghiệm đúng: 1 điểm.'],
        ['III', 'Đọc hiểu', '15 câu', '15 điểm', 'Mỗi câu trắc nghiệm đúng: 1 điểm (3 bài đọc × 5 câu).'],
        ['IV', 'Nghe hiểu', '15 câu', '15 điểm', 'Mỗi câu trắc nghiệm đúng: 1 điểm (3 đoạn nghe × 5 câu).'],
        ['V', 'Viết', '2 bài', '20 điểm', 'Mỗi bài chấm theo rubric 10 điểm; tổng 2 bài = 20 điểm.'],
        ['VI', 'Văn hóa', '10 câu', '10 điểm', 'Mỗi câu trắc nghiệm đúng: 1 điểm.'],
    ]
    add_table(doc, ['Phần', 'Nội dung', 'Số câu', 'Điểm', 'Cách tính điểm'], rows, [1.1, 2.4, 1.7, 1.9, 9.7],
              font_size=9.0, align_center_cols=[0, 2, 3], bold_first_col=True)
    add_caption(doc, 'Bảng ĐA.1. Cách tính điểm bài kiểm tra tổng hợp (tổng 100 điểm).')
    add_bullet(doc, 'Điểm trắc nghiệm = số câu đúng ở Phần I + II + III + IV + VI (tối đa 80 điểm).', size=10.9)
    add_bullet(doc, 'Điểm viết = điểm Bài viết 1 + điểm Bài viết 2 (tối đa 20 điểm), chấm theo 5 tiêu chí của mỗi bài.', size=10.9)
    add_bullet(doc, 'Tổng điểm = điểm trắc nghiệm + điểm viết (tối đa 100 điểm). Không làm tròn lên; có thể dùng điểm lẻ 0,5 cho phần Viết theo rubric.', size=10.9)

    add_heading(doc, '2. Đáp án & giải thích Phần I – Từ vựng (câu 1–20)', level=2)
    _answer_lines_with_ids(doc, ft.VOCAB, 'ĐÁP ÁN & GIẢI THÍCH – TỪ VỰNG', 1)
    add_heading(doc, '3. Đáp án & giải thích Phần II – Ngữ pháp (câu 21–40)', level=2)
    _answer_lines_with_ids(doc, ft.GRAMMAR, 'ĐÁP ÁN & GIẢI THÍCH – NGỮ PHÁP', 21)

    add_heading(doc, '4. Đáp án & giải thích Phần III – Đọc hiểu (câu 41–55)', level=2)
    r_items = []
    for ri, rd in enumerate(ft.READING, 1):
        for qi, (prompt, opts, ans, exp) in enumerate(rd['questions']):
            r_items.append({'id': 'R%02d' % ((ri - 1) * 5 + qi + 1), 'q': prompt, 'options': list(opts),
                            'answer': ans, 'explanation': exp})
    _answer_lines_with_ids(doc, r_items, 'ĐÁP ÁN & GIẢI THÍCH – ĐỌC HIỂU', 41)
    add_heading(doc, '4.1. Bản dịch tham khảo 3 bài đọc', level=3)
    for ri, rd in enumerate(ft.READING, 1):
        add_heading(doc, f'Bài đọc {ri}: {rd["title"]}', level=4)
        add_box(doc, 'BẢN DỊCH THAM KHẢO', [rd['vi']], fill='FAFBFD', border='C9D6E8', title_color=GRAY, font_size=10.1)

    add_heading(doc, '5. Đáp án & giải thích Phần IV – Nghe hiểu (câu 56–70)', level=2)
    l_items = []
    for li, lv in enumerate(ft.LISTENING, 1):
        for qi, (prompt, opts, ans, exp) in enumerate(lv['questions']):
            l_items.append({'id': 'L%02d' % ((li - 1) * 5 + qi + 1), 'q': prompt, 'options': list(opts),
                            'answer': ans, 'explanation': exp})
    _answer_lines_with_ids(doc, l_items, 'ĐÁP ÁN & GIẢI THÍCH – NGHE HIỂU', 56)
    add_heading(doc, '5.1. Script – bản dịch tham khảo 3 đoạn nghe', level=3)
    for li, lv in enumerate(ft.LISTENING, 1):
        add_heading(doc, f'Đoạn nghe {li}: {lv["title"]}', level=4)
        rows_l = [[str(i), ko, vi] for i, (ko, vi) in enumerate(zip(lv['script'], lv['translation']), 1)]
        add_table(doc, ['#', 'Script tiếng Hàn', 'Bản dịch tiếng Việt'], rows_l, [0.8, 7.4, 8.6], font_size=9.0,
                  align_center_cols=[0])

    add_heading(doc, '6. Đáp án & giải thích Phần VI – Văn hóa (câu 73–80)', level=2)
    _answer_lines_with_ids(doc, ft.CULTURE, 'ĐÁP ÁN & GIẢI THÍCH – VĂN HÓA', 73)

    add_heading(doc, '7. Đáp án, bài mẫu & rubric chấm Phần V – Viết (câu 71–72)', level=2)
    add_paragraph(doc, 'Hai bài viết được chấm theo 5 tiêu chí, tổng 10 điểm/bài. Bài mẫu dưới đây chỉ mang tính tham khảo: học sinh có thể dùng thông tin '
                       'cá nhân khác miễn là đáp ứng đúng yêu cầu đề bài, dùng đúng ngữ pháp và từ vựng đã học.', size=11.0, space_after=4)
    for wi, task in enumerate(ft.WRITING_TASKS, 1):
        add_heading(doc, f'Bài viết {wi} (W0{wi}) – 10 điểm', level=3)
        _labeled(doc, 'Đề bài', task['prompt'], size=10.7)
        add_box(doc, 'BÀI MẪU THAM KHẢO', [task['sample_ko']], fill='F4F8FC', border='8EA9DB', title_color=BLUE, font_size=10.6)
        add_box(doc, 'BẢN DỊCH BÀI MẪU', [task['sample_vi']], fill='FAFBFD', border='C9D6E8', title_color=GRAY, font_size=10.2)
        rr = []
        for item in task['rubric']:
            crit, pts = item.rsplit('(', 1)
            rr.append([crit.strip(), pts.replace('đ)', '').strip() + ' điểm'])
        rr.append(['Tổng cộng', '10 điểm'])
        add_table(doc, ['Tiêu chí chấm bài viết', 'Điểm tối đa'], rr, [13.6, 3.2], font_size=9.2,
                  align_center_cols=[1])
        add_caption(doc, f'Bảng ĐA.2.{wi}. Rubric chấm Bài viết {wi}.')
        add_bullet(doc, 'Lưu ý chấm: không trừ điểm nếu học sinh dùng thông tin cá nhân khác bài mẫu nhưng đúng yêu cầu, đúng ngữ pháp và ngữ nghĩa.', size=10.2)
        add_bullet(doc, 'Lỗi ngữ pháp/tiểu từ/chia động từ: trừ theo tiêu chí ngữ pháp; lỗi chính tả lặp lại trừ theo tiêu chí chính tả – trình bày.', size=10.2)
        add_bullet(doc, 'Bài viết quá ngắn (dưới 40 từ) hoặc lạc đề: không cho quá 50% điểm tối đa của bài.', size=10.2)

    add_heading(doc, '8. Bảng đánh giá năng lực theo phần', level=2)
    add_paragraph(doc, 'Ghi điểm từng phần vào bảng dưới đây, sau đó đối chiếu với các mốc để xác định phần mạnh, phần cần củng cố và phần phải học lại.', size=11.0, space_after=3)
    ev_rows = []
    for name, pct, good, mid, low in ft.EVALUATION:
        ev_rows.append([name, pct, '', good, mid, low])
    add_table(doc, ['Phần', 'Điểm tối đa', 'Điểm của em', 'Tốt (≥ 80%)', 'Cần củng cố (50–79%)', 'Học lại (< 50%)'],
              ev_rows, [2.3, 1.5, 1.8, 3.3, 3.9, 4.0], font_size=8.5, align_center_cols=[1, 2])
    add_caption(doc, 'Bảng ĐA.3. Đánh giá năng lực theo 6 phần của bài kiểm tra. Với Phần V – Viết, dùng điểm đã quy đổi trên thang 20.')
    add_paragraph(doc, 'Tổng điểm trắc nghiệm (I + II + III + IV + VI): ______ / 80     ·     Tổng điểm Viết (V): ______ / 20     ·     '
                       'TỔNG ĐIỂM: ______ / 100', size=11.2, bold=True, color=NAVY, space_before=3, space_after=5)

    add_heading(doc, '9. Xếp loại tổng điểm và định hướng học tiếp', level=2)
    add_table(doc, ['Khoảng điểm', 'Xếp loại', 'Định hướng học tiếp'], [list(x) for x in ft.CLASSIFICATION],
              [2.4, 2.2, 12.2], font_size=9.4, align_center_cols=[0, 1], bold_first_col=False)
    add_caption(doc, 'Bảng ĐA.4. Xếp loại tổng điểm bài kiểm tra tổng hợp.')

    add_heading(doc, '10. Danh sách khắc phục theo phần', level=2)
    add_paragraph(doc, 'Sau khi đã có điểm từng phần và các câu làm sai, hãy thực hiện các hoạt động khắc phục theo thứ tự ưu tiên: phần có tỉ lệ đúng thấp nhất làm trước.', size=11.0, space_after=3)
    rows_g = [[title, action] for title, action in ft.REMEDIATION_GUIDE]
    add_table(doc, ['Phần / câu hỏi', 'Hoạt động khắc phục'], rows_g, [4.4, 12.4], font_size=9.0, bold_first_col=True)
    add_caption(doc, 'Bảng ĐA.5. Danh sách khắc phục theo phần.')

    add_heading(doc, '10.1. Khắc phục chi tiết Từ vựng – Ngữ pháp – Văn hóa theo từng câu', level=3)
    add_paragraph(doc, 'Với mỗi câu làm sai ở Phần I, II, VI, tra mã câu trong bảng dưới đây để biết cần quay lại bài nào và ôn nội dung gì.', size=10.6, italic=True, color=GRAY, space_after=3)

    def grammar_index(lesson, gname):
        for gi, g in enumerate(lesson['grammar'], 1):
            if g['name'] == gname:
                return gi
        return None

    rows_vgc = []
    for i, q in enumerate(ft.VOCAB, 1):
        ls = lesson_by_num[q['lesson']]
        rows_vgc.append([f'{i} (V{i:02d})', f"{ls['num']:02d}", f"Từ vựng Bài {ls['num']:02d} – {ls['title_ko']}: học lại bảng từ vựng và câu ví dụ, đặc biệt các từ cùng chủ đề."])
    for i, q in enumerate(ft.GRAMMAR, 21):
        ls = lesson_by_num[q['lesson']]
        gname = None
        # xác định cấu trúc ngữ pháp liên quan theo nội dung câu hỏi/giải thích
        for g in ls['grammar']:
            if g['name'] in q['explanation'] or g['name'].split(' ')[0] in q['explanation']:
                gname = g['name']; break
        if gname is None:
            gname = 'các cấu trúc trọng tâm'
        gi = grammar_index(ls, gname)
        where = f" (mục 2.{gi})" if gi else ''
        rows_vgc.append([f'{i} (G{i - 20:02d})', f"{ls['num']:02d}", f"Ngữ pháp Bài {ls['num']:02d} – {ls['title_ko']}: ôn “{gname}”{where}."])
    for i, q in enumerate(ft.CULTURE, 73):
        ls = lesson_by_num[q['lesson']]
        rows_vgc.append([f'{i} (C{i - 72:02d})', f"{ls['num']:02d}", f"Văn hóa Bài {ls['num']:02d}: đọc lại mục “{ls['culture']['title']}”."])
    add_table(doc, ['Câu', 'Bài', 'Nội dung cần ôn'], rows_vgc, [1.9, 1.0, 13.9], font_size=8.5, align_center_cols=[0, 1])
    add_caption(doc, 'Bảng ĐA.6. Khắc phục chi tiết theo từng câu Từ vựng, Ngữ pháp, Văn hóa.')
    add_paragraph(doc, 'Với phần Đọc hiểu (R01–R15), Nghe hiểu (L01–L15): R01–R05 và L01–L05 ôn Bài 1–5; R06–R10 và L06–L10 ôn Bài 6–10; '
                       'R11–R15 và L11–L15 ôn Bài 11–15. Với phần Viết: W01 ôn Bài 1–7, W02 ôn Bài 8–15.', size=10.4, space_before=3)

    add_heading(doc, '11. Hướng dẫn tự học sau bài kiểm tra', level=2)
    for s in [
        'Ghi kết quả từng phần vào bảng ĐA.3, xác định phần yếu nhất và thực hiện hoạt động khắc phục tương ứng trước.',
        'Với mỗi câu trắc nghiệm sai: viết lại câu hỏi, phương án đúng, lý do sai và quy tắc/kiến thức liên quan vào sổ tay lỗi.',
        'Với hai bài viết: sửa theo rubric, viết lại lần 2 (không nhìn bài mẫu), sau đó so sánh với bài mẫu để rút kinh nghiệm.',
        'Làm lại toàn bộ bài kiểm tra sau 3–5 ngày để kiểm tra mức độ ghi nhớ dài hạn; mục tiêu là tăng ít nhất 10–15 điểm so với lần đầu.',
        'Sau khi đã khắc phục xong, có thể chuyển sang luyện các dạng đề TOPIK I và học tiếp chương trình sơ cấp 2.',
    ]:
        add_bullet(doc, s, size=10.9)
    add_learner_notes(doc, lines=5)
