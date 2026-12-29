/* Compact authoring helper for Book 3 lessons. It expands authored tuples into
 * the complete intermediate lesson schema consumed by buildBook3Lesson. */
const q = ([prompt, answer, wrong, explanation, difficulty]) => ({ prompt, answer, wrong, explanation, ...(difficulty ? { difficulty } : {}) });
const turn = ([speaker, korean, vietnamese]) => ({ speaker, korean, vietnamese });
const skillFor = (category) => category === 'speaking' ? 'speaking' : category === 'writing' ? 'writing'
  : category === 'translation' ? 'translation' : category === 'situation' ? 'speaking' : 'integrated';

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
      conditions: g.cond, exceptions: g.exc, comparison: g.cmp,
      examples: g.ex.map(([korean, vietnamese]) => ({ korean, vietnamese })),
      common_mistakes: g.mistakes.map(([wrong, correct, explanation]) => ({ wrong, correct, explanation })),
      drills: g.drills.map(([prompt, answer, wrong, explanation]) => [prompt, answer, ...wrong, explanation]),
    })),
    dialogues: c.dialogues.map((d) => ({
      title: d.title, setting: d.setting, characters: d.cast, practice_situation: d.practice,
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
      opinion_prompts: (c.speaking.opinions || []).map(([prompt, outline, suggested_answer]) => ({ prompt, outline, suggested_answer })),
      reflex_questions: c.speaking.reflex.map(([question, suggested_answer]) => ({ question, suggested_answer })),
      self_assessment: c.speaking.self,
      assessment_criteria: c.speaking.criteria || [],
    },
    readings: c.readings.map((r) => ({
      title: r.title, text: r.text, translation: r.translation,
      vocabulary: r.vocab.map(([korean, meaning, note]) => ({ korean, meaning, ...(note ? { note } : {}) })),
      questions: r.qs.map(([type, prompt, answer, wrong, explanation, difficulty]) => ({
        ...q([prompt, answer, wrong, explanation, difficulty]),
        format: `reading_${type || 'comprehension'}`,
      })),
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
      quiz: c.pronunciation.quiz.map(([prompt, answer, wrong, explanation, difficulty]) => q([prompt, answer, wrong, explanation, difficulty])),
    },
    culture: {
      title: c.culture.title, korean_title: c.culture.koTitle, introduction: c.culture.intro,
      examples: c.culture.examples, communication_tips: c.culture.tips, quiz: c.culture.quiz.map(q),
    },
    extraQuestions: c.extra.map(([category, format, difficulty, points, prompt, answer, wrong, explanation]) => ({
      category, format, skill: skillFor(category), difficulty, points, prompt, answer, wrong, explanation,
    })),
  };
}
