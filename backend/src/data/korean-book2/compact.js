/* Compact authoring helper for Book 2 lessons. It expands short tuples into the
 * full lesson schema consumed by buildBook2Lesson; all wording stays authored. */
const q = ([prompt, answer, wrong, explanation, difficulty]) => ({ prompt, answer, wrong, explanation, ...(difficulty ? { difficulty } : {}) });
const turn = ([speaker, korean, vietnamese]) => ({ speaker, korean, vietnamese });

function extraCategory(format) {
  if (String(format).startsWith('translation')) return 'translation';
  if (['situation', 'sentence_order', 'integrated'].includes(format)) return format === 'situation' ? 'situation' : 'integrated';
  return 'integrated';
}
function extraSkill(format, category) {
  if (String(format).startsWith('translation')) return 'translation';
  if (format === 'situation') return 'speaking';
  if (format === 'sentence_order') return 'grammar';
  return category === 'situation' ? 'speaking' : 'reading';
}

export function defineLesson(c) {
  return {
    number: c.number, viTitle: c.viTitle, koTitle: c.koTitle, topic: c.topic,
    intro: {
      objectives: c.intro.objectives, communication_goals: c.intro.goals,
      focus_vocabulary: c.intro.vocab, focus_grammar: c.intro.grammar,
      skills: c.intro.skills, key_points: c.intro.keys,
    },
    vocabGroups: c.vocab.map(([group, items]) => ({ group, items })),
    extensionVocabulary: c.ext,
    grammar: c.grammar.map((g) => ({
      title: g.t, formula: g.f, meaning: g.m, conjugation: g.conj, usage: g.use,
      conditions: g.cond, exceptions: g.exc,
      examples: g.ex.map(([korean, vietnamese]) => ({ korean, vietnamese })),
      common_mistakes: g.mistakes.map(([wrong, correct, explanation]) => ({ wrong, correct, explanation })),
      drills: g.drills.map(([prompt, answer, wrong, explanation]) => [prompt, answer, ...wrong, explanation]),
    })),
    dialogues: c.dialogues.map((d) => ({
      title: d.title, setting: d.setting, characters: d.cast,
      turns: d.turns.map(turn),
      key_vocabulary: d.vocab.map(([korean, meaning]) => ({ korean, meaning })),
      key_grammar: d.grammar.map(([pattern, meaning, explanation]) => ({ pattern, meaning, explanation })),
      comprehension_questions: d.qs.map(q),
    })),
    listening: c.listening.map((l) => ({
      title: l.title, context: l.context, difficulty: l.difficulty,
      script: l.script.map(([speaker, korean]) => ({ speaker, korean })),
      translation: l.translation, questions: l.qs.map(([type, ...rest]) => ({ type, ...q(rest) })),
    })),
    speaking: {
      situation: c.speaking.situation,
      sample_sentences: c.speaking.samples.map(([korean, vietnamese]) => ({ korean, vietnamese })),
      qa_practice: c.speaking.qa.map(([question, answer]) => ({ question, answer })),
      role_play: { roles: c.speaking.role.roles, prompt: c.speaking.role.prompt, turns: c.speaking.role.turns.map(turn) },
      reflex_questions: c.speaking.reflex.map(([question, suggested_answer]) => ({ question, suggested_answer })),
      self_assessment: c.speaking.self,
    },
    readings: c.readings.map((r) => ({
      title: r.title, text: r.text, translation: r.translation,
      vocabulary: r.vocab.map(([korean, meaning, note]) => ({ korean, meaning, ...(note ? { note } : {}) })),
      questions: r.qs.map(q),
    })),
    writing: c.writing.map((w) => ({
      title: w.title, prompt: w.prompt, guide: w.guide,
      suggested_vocabulary: w.vocab, suggested_grammar: w.grammar,
      sample_answer: w.sample, sample_translation: w.translation,
      rubric: w.rubric.map(([criterion, points]) => ({ criterion, points })),
    })),
    pronunciation: {
      title: c.pronunciation.title, rule: c.pronunciation.rule,
      examples: c.pronunciation.examples.map(([written, pronounced, note]) => ({ written, pronounced, note })),
      common_mistakes: c.pronunciation.mistakes,
      practice: { words: c.pronunciation.words, sentences: c.pronunciation.sentences },
      quiz: c.pronunciation.quiz.map(([prompt, answer, wrong, explanation]) => ({ prompt, answer, wrong, explanation })),
    },
    culture: {
      title: c.culture.title, korean_title: c.culture.koTitle, introduction: c.culture.intro,
      examples: c.culture.examples, communication_tips: c.culture.tips, quiz: c.culture.quiz.map(q),
    },
    extraQuestions: c.extra.map(([format, skill, difficulty, points, prompt, answer, wrong, explanation]) => {
      const category = extraCategory(format);
      return { format, category, skill: skill || extraSkill(format, category), difficulty, points, prompt, answer, wrong, explanation };
    }),
  };
}
