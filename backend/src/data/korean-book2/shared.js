/* Shared builder and validators for the original TTTNAVA Korean Book 2 curriculum.
 * Content is authored for TTTNAVA; it follows only the topic/level scope of the
 * MCBooks "Tiếng Hàn tổng hợp" series and is not copied from the book. */
import { lessonExtras } from './extras.js';

export const book2QuestionCategories = [
  'vocabulary', 'grammar', 'conversation', 'reading', 'listening', 'speaking',
  'writing', 'pronunciation', 'culture', 'translation', 'situation', 'integrated',
];

export const normalize = (value) => String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('vi');

const POS_LABELS = {
  N: 'danh từ', V: 'động từ', A: 'tính từ', ADV: 'trạng từ', 'N/V': 'danh từ/động từ',
};
export const posLabel = (value) => POS_LABELS[value] || value;

function hashIndex(seed, length) {
  let hash = 2166136261;
  for (const char of String(seed)) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % Math.max(1, length);
}

function rotateOptions(answer, options, seed) {
  const unique = [];
  const seen = new Set();
  for (const option of options) {
    const text = String(option ?? '').trim();
    const key = normalize(text);
    if (!text || seen.has(key)) continue;
    seen.add(key);
    unique.push(text);
  }
  if (unique.length !== 4 || !unique.some((option) => normalize(option) === normalize(answer))) {
    throw new Error(`Question options must contain exactly four unique choices including the answer: ${answer} / ${unique.join(' | ')}`);
  }
  const answerIndex = unique.findIndex((option) => normalize(option) === normalize(answer));
  const rest = unique.filter((_, index) => index !== answerIndex);
  const start = hashIndex(seed, 3);
  const ordered = [];
  let restIndex = 0;
  for (let slot = 0; slot < 4; slot += 1) {
    if (slot === start) ordered.push(unique[answerIndex]);
    else ordered.push(rest[restIndex++]);
  }
  return ordered;
}

function optionsFrom(answer, wrong, seed) {
  if (!Array.isArray(wrong) || wrong.length !== 3) {
    throw new Error(`Authored question needs exactly three wrong options: ${answer}`);
  }
  return rotateOptions(answer, [answer, ...wrong], seed);
}

function poolOptions(answer, pool, seed) {
  const keys = new Set([normalize(answer)]);
  const choices = [];
  for (let offset = 0; offset < pool.length && choices.length < 3; offset += 1) {
    const candidate = String(pool[(hashIndex(seed, pool.length) + offset) % pool.length] ?? '').trim();
    if (!candidate || keys.has(normalize(candidate))) continue;
    keys.add(normalize(candidate));
    choices.push(candidate);
  }
  if (choices.length < 3) throw new Error(`Not enough distinct distractors for: ${answer}`);
  return rotateOptions(answer, [answer, ...choices], seed);
}

function fillBlank(example, word) {
  const index = example.indexOf(word);
  if (index < 0) return null;
  return `${example.slice(0, index)}____${example.slice(index + word.length)}`;
}

function flattenVocab(lesson, key, extension) {
  const groups = key === 'vocabGroups' ? lesson.vocabGroups || [] : [{ group: 'Từ mở rộng', items: lesson.extensionVocabulary || [] }];
  const output = [];
  for (const group of groups) {
    for (const row of group.items || []) {
      const [korean, romanization, partOfSpeech, meaning, example, exampleTranslation, usage = ''] = row;
      output.push({
        korean, romanization, part_of_speech: posLabel(partOfSpeech), meaning, example,
        example_translation: exampleTranslation, example_meaning: exampleTranslation,
        usage, note: usage, group: group.group, topic: lesson.topic,
        difficulty: extension ? 'beginner-plus' : 'beginner',
        extension: Boolean(extension), is_extension: Boolean(extension),
      });
    }
  }
  return output;
}

function readingSectionEntry(section, data) {
  return { ...data, section, rich: true, book: 2 };
}

function makeQuestion(lesson, q, position) {
  const options = q.wrong?.length
    ? optionsFrom(q.answer, q.wrong, `${lesson.number}-${q.prompt}`)
    : q.options?.length
      ? rotateOptions(q.answer, q.options, `${lesson.number}-${q.prompt}`)
      : poolOptions(q.answer, q.pool || [], `${lesson.number}-${q.prompt}`);
  return {
    kind: 'question',
    position,
    data: {
      type: 'choice', approved: true, prompt: q.prompt, options,
      accepted: [q.answer], explanation: q.explanation || `Đáp án đúng là “${q.answer}”.`,
      category: q.category, skill: q.skill || q.category, format: q.format || q.category,
      difficulty: q.difficulty || 'medium', points: q.points ?? 1,
      book: 2, lesson: lesson.number, topic: lesson.topic, original: true,
    },
  };
}

export function buildBook2Lesson(lesson) {
  const entries = [];
  let position = 0;
  const push = (kind, data) => entries.push({ kind, position: ++position, data });

  push('reading', {
    title: `Giới thiệu bài ${lesson.number}: ${lesson.viTitle}`, section: 'intro', rich: true, book: 2,
    korean_title: lesson.koTitle, topic: lesson.topic,
    objectives: lesson.intro.objectives,
    communication_goals: lesson.intro.communication_goals,
    focus_vocabulary: lesson.intro.focus_vocabulary,
    focus_grammar: lesson.intro.focus_grammar,
    skills: lesson.intro.skills,
    key_points: lesson.intro.key_points,
  });

  const mainVocab = flattenVocab(lesson, 'vocabGroups', false);
  const extraVocab = flattenVocab(lesson, 'extensionVocabulary', true);
  for (const word of [...mainVocab, ...extraVocab]) push('vocabulary', word);

  for (const grammar of lesson.grammar) {
    push('grammar', {
      ...grammar, rich: true, book: 2, lesson: lesson.number, topic: lesson.topic,
      text: `${grammar.formula}. ${grammar.meaning}`,
      examples: grammar.examples || [],
      translation: (grammar.examples || []).map((item) => item.vietnamese).join(' · '),
    });
  }

  for (const dialogue of lesson.dialogues) {
    push('dialogue', {
      ...dialogue, rich: true, book: 2, lesson: lesson.number, topic: lesson.topic,
      text: dialogue.turns.map((turn) => `${turn.speaker}: ${turn.korean}`).join('\n'),
      translation: dialogue.turns.map((turn) => `${turn.speaker}: ${turn.vietnamese}`).join('\n'),
    });
  }

  push('reading', readingSectionEntry('reading', {
    title: lesson.readings[0].title, order: 1, ...lesson.readings[0], book: 2, lesson: lesson.number, topic: lesson.topic,
  }));
  push('reading', readingSectionEntry('reading', {
    title: lesson.readings[1].title, order: 2, ...lesson.readings[1], book: 2, lesson: lesson.number, topic: lesson.topic,
  }));
  for (const [index, item] of lesson.listening.entries()) {
    push('reading', readingSectionEntry('listening', {
      title: item.title, order: 10 + index, ...item, book: 2, lesson: lesson.number, topic: lesson.topic,
      audio_status: 'Chưa có tệp thu âm riêng; chỉ dùng giọng đọc tiếng Hàn sẵn có của thiết bị nếu trình duyệt hỗ trợ.',
      audio_url: '',
    }));
  }
  push('reading', readingSectionEntry('speaking', { title: `Luyện nói: ${lesson.topic}`, order: 20, ...lesson.speaking, book: 2, lesson: lesson.number, topic: lesson.topic }));
  push('reading', readingSectionEntry('pronunciation', { ...lesson.pronunciation, order: 30, book: 2, lesson: lesson.number, topic: lesson.topic }));
  push('reading', readingSectionEntry('culture', { ...lesson.culture, order: 40, book: 2, lesson: lesson.number, topic: lesson.topic }));

  for (const task of lesson.writing) {
    push('writing', {
      ...task, rich: true, book: 2, lesson: lesson.number, topic: lesson.topic,
      checklist: task.guide || [], rubric: task.rubric || [],
    });
  }

  const questionData = [];
  const add = (q) => questionData.push(q);
  const mainWords = mainVocab;
  const allMeanings = [...mainVocab, ...extraVocab].map((word) => word.meaning);
  const allKorean = [...mainVocab, ...extraVocab].map((word) => word.korean);

  // Vocabulary: every main word appears once in recognition or recall, then examples and groups add application.
  mainWords.forEach((word, index) => {
    if (index % 2 === 0) {
      add({
        category: 'vocabulary', format: 'vocabulary', difficulty: 'easy', points: 1,
        prompt: `Từ “${word.korean}” (${word.romanization}) trong bài “${lesson.topic}” có nghĩa là gì?`,
        answer: word.meaning, pool: allMeanings,
        explanation: `“${word.korean}” là ${word.part_of_speech}, nghĩa là “${word.meaning}”. Ví dụ: ${word.example} (${word.example_translation})`,
      });
    } else {
      add({
        category: 'vocabulary', format: 'vocabulary', difficulty: 'easy', points: 1,
        prompt: `Từ hoặc cụm từ tiếng Hàn nào có nghĩa “${word.meaning}”?`,
        answer: word.korean, pool: allKorean,
        explanation: `“${word.korean}” (${word.romanization}) là ${word.part_of_speech}, nghĩa là “${word.meaning}”.`,
      });
    }
  });
  let fillCount = 0;
  for (const word of mainWords) {
    if (fillCount >= 8) break;
    const blanked = fillBlank(word.example, word.korean);
    if (!blanked) continue;
    const samePos = mainWords.filter((item) => item.part_of_speech === word.part_of_speech && normalize(item.korean) !== normalize(word.korean)).map((item) => item.korean);
    if (samePos.length < 3) continue;
    add({
      category: 'vocabulary', format: 'fill_blank', skill: 'vocabulary', difficulty: 'medium', points: 1,
      prompt: `Chọn từ thích hợp điền vào chỗ trống: “${blanked}” (${word.example_translation})`,
      answer: word.korean, pool: samePos,
      explanation: `Câu hoàn chỉnh: “${word.example}” — ${word.example_translation}. Từ cần điền là “${word.korean}” (${word.meaning}).`,
    });
    fillCount += 1;
  }
  const vocabGroups = (lesson.vocabGroups || []).filter((group) => group.items.length >= 3);
  if (vocabGroups.length >= 2) {
    const target = vocabGroups[0];
    const outsider = vocabGroups[1].items[0];
    add({
      category: 'vocabulary', format: 'odd_one_out', skill: 'vocabulary', difficulty: 'medium', points: 1,
      prompt: `Từ nào sau đây KHÔNG cùng nhóm “${target.group}” với ba từ còn lại?`,
      answer: outsider[0], options: [target.items[0][0], target.items[1][0], target.items[2][0], outsider[0]],
      explanation: `“${outsider[0]}” thuộc nhóm “${vocabGroups[1].group}”, còn ba từ kia thuộc nhóm “${target.group}”.`,
    });
  }

  // Grammar: function, example recognition, translation, authored drills and error correction.
  const grammarMeanings = lesson.grammar.map((item) => item.meaning);
  const grammarExamples = lesson.grammar.map((item) => item.examples[0]);
  for (const [index, grammar] of lesson.grammar.entries()) {
    add({
      category: 'grammar', format: 'grammar_concept', skill: 'grammar', difficulty: 'easy', points: 1,
      prompt: `Cấu trúc “${grammar.title}” được dùng chủ yếu để làm gì?`,
      answer: grammar.meaning, pool: grammarMeanings,
      explanation: `“${grammar.title}” (${grammar.formula}): ${grammar.meaning}`,
    });
    add({
      category: 'grammar', format: 'grammar_recognition', skill: 'grammar', difficulty: 'easy', points: 1,
      prompt: `Câu nào minh họa đúng cấu trúc “${grammar.title}”?`,
      answer: grammarExamples[index].korean,
      options: grammarExamples.map((item) => item.korean),
      explanation: `“${grammarExamples[index].korean}” dùng “${grammar.title}” để diễn đạt: ${grammar.examples[0].vietnamese}`,
    });
    add({
      category: 'grammar', format: 'translation_ko_vi', skill: 'grammar', difficulty: 'medium', points: 1,
      prompt: `Chọn bản dịch đúng của câu “${grammarExamples[index].korean}”.`,
      answer: grammarExamples[index].vietnamese,
      options: grammarExamples.map((item) => item.vietnamese),
      explanation: `“${grammarExamples[index].korean}” nghĩa là “${grammarExamples[index].vietnamese}”.`,
    });
    for (const drill of grammar.drills) {
      const [prompt, answer, wrong1, wrong2, wrong3, explanation] = drill;
      add({
        category: 'grammar', format: 'sentence_completion', skill: 'grammar', difficulty: 'medium', points: 1,
        prompt, answer, wrong: [wrong1, wrong2, wrong3],
        explanation: explanation || `Đáp án đúng là “${answer}”. ${grammar.title}: ${grammar.formula}.`,
      });
    }
    for (const [mistakeIndex, mistake] of grammar.common_mistakes.entries()) {
      if (mistakeIndex % 2 === 0) {
        const wrongPool = lesson.grammar.flatMap((item) => item.common_mistakes.map((row) => row.wrong)).filter((text) => normalize(text) !== normalize(mistake.wrong));
        add({
          category: 'grammar', format: 'correct_expression', skill: 'grammar', difficulty: 'medium', points: 2,
          prompt: `Chọn câu viết ĐÚNG về ngữ pháp (${grammar.title}).`,
          answer: mistake.correct, pool: wrongPool,
          explanation: `${mistake.explanation} Câu đúng: “${mistake.correct}”.`,
        });
      } else {
        add({
          category: 'grammar', format: 'error_correction', skill: 'grammar', difficulty: 'medium', points: 2,
          prompt: `Chọn câu viết SAI về ngữ pháp (${grammar.title}).`,
          answer: mistake.wrong, pool: grammarExamples.map((item) => item.korean),
          explanation: `Câu sai là “${mistake.wrong}”. ${mistake.explanation} Câu đúng: “${mistake.correct}”.`,
        });
      }
    }
  }

  // Dialogue comprehension and key language.
  const dialogueAnswersPool = lesson.dialogues.flatMap((dialogue) => dialogue.comprehension_questions.map((q) => q.answer));
  for (const dialogue of lesson.dialogues) {
    for (const q of dialogue.comprehension_questions) {
      add({
        category: 'conversation', format: 'dialogue_comprehension', skill: 'listening', difficulty: q.difficulty || 'medium', points: 1,
        prompt: `Hội thoại “${dialogue.title}”: ${q.prompt}`,
        answer: q.answer, wrong: q.wrong || poolOptions(q.answer, dialogueAnswersPool, q.prompt).filter((item) => normalize(item) !== normalize(q.answer)).slice(0, 3),
        explanation: q.explanation,
      });
    }
    const keyWord = dialogue.key_vocabulary[0];
    add({
      category: 'conversation', format: 'vocabulary', skill: 'vocabulary', difficulty: 'easy', points: 1,
      prompt: `Trong hội thoại “${dialogue.title}”, “${keyWord.korean}” có nghĩa là gì?`,
      answer: keyWord.meaning, pool: allMeanings,
      explanation: `Trong ngữ cảnh hội thoại, “${keyWord.korean}” nghĩa là “${keyWord.meaning}”.`,
    });
    const keyGrammar = dialogue.key_grammar[0];
    add({
      category: 'conversation', format: 'grammar_concept', skill: 'grammar', difficulty: 'medium', points: 1,
      prompt: `Trong hội thoại “${dialogue.title}”, cấu trúc “${keyGrammar.pattern}” được dùng để làm gì?`,
      answer: keyGrammar.meaning,
      pool: [...grammarMeanings, ...lesson.dialogues.flatMap((item) => item.key_grammar.map((row) => row.meaning))],
      explanation: `${keyGrammar.explanation}`,
    });
  }

  // Reading comprehension and vocabulary in context.
  const readingAnswers = lesson.readings.flatMap((reading) => reading.questions.map((q) => q.answer));
  for (const reading of lesson.readings) {
    for (const q of reading.questions) {
      add({
        category: 'reading', format: 'reading_comprehension', skill: 'reading', difficulty: q.difficulty || 'medium', points: 2,
        prompt: `Bài đọc “${reading.title}”: ${q.prompt}`,
        answer: q.answer, wrong: q.wrong || poolOptions(q.answer, readingAnswers, q.prompt).filter((item) => normalize(item) !== normalize(q.answer)).slice(0, 3),
        explanation: q.explanation,
      });
    }
    for (const vocab of reading.vocabulary.slice(0, 1)) {
      const meaningPool = lesson.readings.flatMap((item) => item.vocabulary.map((word) => word.meaning)).concat(allMeanings);
      add({
        category: 'reading', format: 'vocabulary_in_context', skill: 'vocabulary', difficulty: 'medium', points: 1,
        prompt: `Theo bài đọc “${reading.title}”, từ “${vocab.korean}” có nghĩa là gì?`,
        answer: vocab.meaning, pool: meaningPool,
        explanation: `Trong bài, “${vocab.korean}” nghĩa là “${vocab.meaning}”.${vocab.note ? ` ${vocab.note}` : ''}`,
      });
    }
  }

  // Listening: the prompt includes the script because no separate audio file is integrated yet.
  for (const item of lesson.listening) {
    const scriptText = item.script.map((line) => `${line.speaker}: ${line.korean}`).join(' / ');
    const listeningAnswers = lesson.listening.flatMap((entry) => entry.questions.map((q) => q.answer));
    for (const q of item.questions) {
      add({
        category: 'listening', format: `listening_${q.type || 'detail'}`, skill: 'listening', difficulty: q.difficulty || entryDifficulty(item.difficulty), points: 2,
        prompt: `Bài nghe “${item.title}” — kịch bản: ${scriptText} — ${q.prompt}`,
        answer: q.answer, wrong: q.wrong || poolOptions(q.answer, listeningAnswers, q.prompt).filter((entry) => normalize(entry) !== normalize(q.answer)).slice(0, 3),
        explanation: q.explanation,
      });
    }
  }

  for (const q of lesson.pronunciation.quiz || []) {
    add({ category: 'pronunciation', format: 'pronunciation_rule', skill: 'pronunciation', difficulty: q.difficulty || 'medium', points: 1, prompt: q.prompt, answer: q.answer, wrong: q.wrong, explanation: q.explanation });
  }
  for (const q of lesson.culture.quiz || []) {
    add({ category: 'culture', format: 'culture_quiz', skill: 'culture', difficulty: q.difficulty || 'medium', points: 1, prompt: q.prompt, answer: q.answer, wrong: q.wrong, explanation: q.explanation });
  }
  for (const q of lesson.extraQuestions || []) {
    add({
      category: q.category || 'integrated', format: q.format || 'integrated', skill: q.skill || mapSkill(q.format), difficulty: q.difficulty || 'medium', points: q.points ?? 2,
      prompt: q.prompt, answer: q.answer, wrong: q.wrong, explanation: q.explanation,
    });
  }
  for (const q of lessonExtras[lesson.number] || []) add(q);

  const seenPrompts = new Set();
  for (const q of questionData) {
    const key = normalize(q.prompt);
    if (seenPrompts.has(key)) throw new Error(`Duplicate question prompt in lesson ${lesson.number}: ${q.prompt}`);
    seenPrompts.add(key);
    entries.push(makeQuestion(lesson, q, ++position));
  }

  return {
    lessonId: `ko-b2-l${String(lesson.number).padStart(2, '0')}`,
    entries,
    metadata: {
      title: lesson.viTitle, korean: lesson.koTitle, topic: lesson.topic, level: 1, book: 2,
      vocabulary: mainVocab.length, extensionVocabulary: extraVocab.length,
      grammar: lesson.grammar.length, dialogues: lesson.dialogues.length,
      listening: lesson.listening.length, readings: lesson.readings.length, writing: lesson.writing.length,
      questions: questionData.length,
    },
  };
}

function entryDifficulty(value) {
  return value === 'hard' ? 'hard' : value === 'easy' ? 'easy' : 'medium';
}

function mapSkill(format = '') {
  if (format.startsWith('translation')) return 'translation';
  if (format === 'situation') return 'speaking';
  if (format === 'sentence_order') return 'grammar';
  return 'integrated';
}

export function validateBook2LessonContent(lesson, built) {
  const errors = [];
  if (lesson.vocabGroups.reduce((sum, group) => sum + group.items.length, 0) < 25 || lesson.vocabGroups.reduce((sum, group) => sum + group.items.length, 0) > 40) {
    errors.push(`Lesson ${lesson.number}: main vocabulary must be 25–40 items.`);
  }
  if (lesson.grammar.length < 3 || lesson.grammar.length > 5) errors.push(`Lesson ${lesson.number}: grammar must be 3–5 structures.`);
  if (lesson.dialogues.length < 2) errors.push(`Lesson ${lesson.number}: at least two dialogues required.`);
  if (lesson.listening.length < 2) errors.push(`Lesson ${lesson.number}: at least two listening scripts required.`);
  if (lesson.readings.length < 2) errors.push(`Lesson ${lesson.number}: at least two reading passages required.`);
  if (lesson.writing.length < 2) errors.push(`Lesson ${lesson.number}: at least two writing tasks required.`);
  const questions = built.entries.filter((entry) => entry.kind === 'question');
  if (questions.length < 100) errors.push(`Lesson ${lesson.number}: only ${questions.length} questions.`);
  const categories = new Set(questions.map((entry) => entry.data.category));
  for (const category of book2QuestionCategories) {
    if (!categories.has(category)) errors.push(`Lesson ${lesson.number}: missing question category ${category}.`);
  }
  for (const entry of questions) {
    const data = entry.data;
    const optionKeys = new Set(data.options.map(normalize));
    if (data.type !== 'choice' || data.options.length !== 4 || optionKeys.size !== 4 || !data.options.some((option) => normalize(option) === normalize(data.accepted[0]))) {
      errors.push(`Lesson ${lesson.number}: invalid options for “${data.prompt}”.`);
    }
    if (!data.explanation || !data.skill || !data.difficulty || !data.points) errors.push(`Lesson ${lesson.number}: missing metadata for “${data.prompt}”.`);
  }
  const vocab = built.entries.filter((entry) => entry.kind === 'vocabulary');
  if (vocab.some((entry) => !entry.data.example || !entry.data.example_meaning || !entry.data.part_of_speech)) errors.push(`Lesson ${lesson.number}: incomplete vocabulary entry.`);
  return errors;
}
