// Seed the local Korean curriculum and pilot content for development and UI checks.
// Usage: node scripts/seed-korean-local.mjs --apply
import { randomUUID, createHash } from 'node:crypto';
import { koreanBooks, koreanLessons } from '../src/data/korean-curriculum.js';
import { koreanLessonOneContent } from '../src/data/korean-pilot-content.js';
import { buildKoreanCourseContent } from '../src/data/korean-course-content.js';
import { generatePilot, checkQuestion } from '../src/services/korean-question-generator.js';

const apply = process.argv.includes('--apply');
const lessonQuestions = generatePilot('ko-b1-l01').filter(item => checkQuestion(item).ok);
const hangeulQuestions = generatePilot('hangeul').filter(item => checkQuestion(item).ok);
const curriculum = buildKoreanCourseContent(koreanLessons);
if (curriculum.length !== 90 || curriculum.some(lesson => lesson.entries.length < 28 || lesson.metadata.questions < 20)) {
  throw new Error('The Korean course content is incomplete.');
}
const fullCurriculum = curriculum.filter(lesson => lesson.lessonId !== 'ko-b1-l01');

if (!apply) {
  console.log(JSON.stringify({
    apply: false,
    books: koreanBooks.length,
    lessons: koreanLessons.length,
    lessonContent: koreanLessonOneContent.length,
    lessonQuestions: lessonQuestions.length,
    hangeulQuestions: hangeulQuestions.length,
    fullCurriculumLessons: fullCurriculum.length,
    fullCurriculumItems: fullCurriculum.reduce((sum, lesson) => sum + lesson.entries.length, 0),
    fullCurriculumQuestions: fullCurriculum.reduce((sum, lesson) => sum + lesson.metadata.questions, 0),
    minQuestionsPerLesson: Math.min(...curriculum.map(lesson => lesson.metadata.questions)),
    maxQuestionsPerLesson: Math.max(...curriculum.map(lesson => lesson.metadata.questions)),
  }));
  process.exit(0);
}

const { withTransaction, closePool } = await import('../src/config/db.js');
try {
  const result = await withTransaction(async connection => {
    const run = async (sql, params = []) => (await connection.query(sql, params))[0];
    for (const book of koreanBooks) {
      await run(
        'INSERT INTO korean_books(id,level_id,title,position) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE level_id=VALUES(level_id),title=VALUES(title),position=VALUES(position)',
        [book.id, book.level_id, book.title, book.position],
      );
    }
    for (const row of koreanLessons) {
      const id = `ko-b${row.book}-l${String(row.position).padStart(2, '0')}`;
      await run(
        'INSERT INTO korean_lessons(id,book_id,title,position,status) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),position=VALUES(position)',
        [id, row.book, `${row.title} (${row.korean})`, row.position, 'outline'],
      );
    }
    await run("UPDATE korean_lessons SET status='published' WHERE id='ko-b1-l01'");

    let contentInserted = 0;
    for (const item of koreanLessonOneContent) {
      const hash = createHash('sha256').update(JSON.stringify([item.kind, item.data])).digest('hex');
      const [existing] = await run(
        "SELECT id FROM korean_items WHERE scope_key='ko-b1-l01-content' AND content_hash=?",
        [hash],
      );
      if (existing) continue;
      await run(
        `INSERT INTO korean_items(id,lesson_id,kind,position,data,status,scope_key,content_hash)
         VALUES (?,?,?,?,?,'published','ko-b1-l01-content',?)`,
        [randomUUID(), 'ko-b1-l01', item.kind, item.position, JSON.stringify(item.data), hash],
      );
      contentInserted++;
    }

    const insertQuestion = async (item, lessonId, scopeKey, hangeulSection = null) => {
      const data = { ...item.data, approved: true };
      const [existing] = await run(
        'SELECT id FROM korean_items WHERE scope_key=? AND content_hash=?',
        [scopeKey, item.hash],
      );
      if (existing) {
        await run("UPDATE korean_items SET status='published',data=? WHERE id=?", [
          JSON.stringify(data),
          existing.id,
        ]);
        return false;
      }
      await run(
        `INSERT INTO korean_items(id,lesson_id,kind,position,data,status,hangeul_section,scope_key,content_hash)
         VALUES (?,?,?,?,?,'published',?,?,?)`,
        [randomUUID(), lessonId, item.kind, item.position, JSON.stringify(data), hangeulSection, scopeKey, item.hash],
      );
      return true;
    };

    let lessonQuestionsInserted = 0;
    for (const item of lessonQuestions) {
      if (await insertQuestion(item, 'ko-b1-l01', 'ko-b1-l01-pilot')) lessonQuestionsInserted++;
    }
    let hangeulQuestionsInserted = 0;
    for (const item of hangeulQuestions) {
      if (await insertQuestion(item, null, 'hangeul-pilot', item.hangeul_section || null)) hangeulQuestionsInserted++;
    }

    let curriculumItemsInserted = 0;
    let curriculumItemsExisting = 0;
    let curriculumPublished = 0;
    const scopeKey = 'ko-full-curriculum-v1';
    for (const lesson of fullCurriculum) {
      const [lessonRow] = await run('SELECT status FROM korean_lessons WHERE id=?', [lesson.lessonId]);
      if (!lessonRow) throw new Error(`Missing Korean lesson ${lesson.lessonId}.`);
      const [existing] = await run('SELECT COUNT(*) total FROM korean_items WHERE lesson_id=?', [lesson.lessonId]);
      if (Number(existing?.total || 0) > 0 && lessonRow.status !== 'published') {
        throw new Error(`Refusing to publish ${lesson.lessonId}: it already contains non-published content.`);
      }
      for (const item of lesson.entries) {
        const hash = createHash('sha256').update(JSON.stringify([lesson.lessonId, item.kind, item.data])).digest('hex');
        const [present] = await run('SELECT id FROM korean_items WHERE scope_key=? AND content_hash=?', [scopeKey, hash]);
        if (present) {
          curriculumItemsExisting++;
          continue;
        }
        await run(
          `INSERT INTO korean_items(id,lesson_id,kind,position,data,status,scope_key,content_hash)
           VALUES (?,?,?,?,?,'published',?,?)`,
          [randomUUID(), lesson.lessonId, item.kind, item.position, JSON.stringify(item.data), scopeKey, hash],
        );
        curriculumItemsInserted++;
      }
      const [ready] = await run(
        "SELECT COUNT(*) total FROM korean_items WHERE lesson_id=? AND status='published' AND (kind<>'question' OR JSON_UNQUOTE(JSON_EXTRACT(data,'$.approved'))='true')",
        [lesson.lessonId],
      );
      if (Number(ready?.total || 0) < 20) throw new Error(`Not enough approved learning items for ${lesson.lessonId}.`);
      if (lessonRow.status !== 'published') {
        await run("UPDATE korean_lessons SET status='published' WHERE id=? AND status IN ('outline','draft','review')", [lesson.lessonId]);
        curriculumPublished++;
      }
    }
    return {
      contentInserted,
      lessonQuestionsInserted,
      hangeulQuestionsInserted,
      lessonQuestionsTotal: lessonQuestions.length,
      hangeulQuestionsTotal: hangeulQuestions.length,
      curriculumLessons: fullCurriculum.length,
      curriculumItemsInserted,
      curriculumItemsExisting,
      curriculumPublished,
    };
  });
  console.log(JSON.stringify({ applied: true, ...result }));
} catch (error) {
  console.error(JSON.stringify({ applied: false, code: error.code || 'KOREAN_LOCAL_SEED_FAILED', message: error.message }));
  process.exitCode = 1;
} finally {
  await closePool();
}
