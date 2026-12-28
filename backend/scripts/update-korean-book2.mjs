import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import dotenv from 'dotenv';
import { koreanLessons } from '../src/data/korean-curriculum.js';
import { buildKoreanCourseContent } from '../src/data/korean-course-content.js';

/*
 * Targeted, non-destructive Book 2 refresh.
 * - Dry run by default; changes require --apply and --target=stage|local.
 * - Only touches korean_items for ko-b2-l01..ko-b2-l15 and the three renamed
 *   Book 2 lesson titles in korean_lessons.
 * - Archives superseded Book 2 item rows (never deletes them) and upserts the
 *   authored Book 2 rows under a dedicated scope key.
 * - Leaves Book 1, Hangeul, other books, accounts, progress, attempts, wallet,
 *   leaderboard and every other table untouched.
 * - Idempotent: re-running keeps current authored rows and does not create
 *   duplicate live rows if Book 2 content changes later.
 */

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv.find((arg) => arg.startsWith('--target='))?.split('=')[1] || 'stage';
if (!['stage', 'local'].includes(target)) throw new Error(`Unknown target: ${target}`);
if (target === 'stage') {
  dotenv.config({ path: path.join(backendRoot, '.env.vercel'), quiet: true });
  process.env.DB_DRIVER = 'postgres';
  process.env.PGSCHEMA ||= 'ttnava_stage';
} else {
  dotenv.config({ path: path.join(backendRoot, '.env'), quiet: true });
}
const apply = process.argv.includes('--apply');
const isStage = target === 'stage';
const SCOPE_KEY = 'ko-book2-authored-v1';
const BOOK2_PREFIX = 'ko-b2-l';

const curriculum = buildKoreanCourseContent(koreanLessons);
const book2 = curriculum.filter((lesson) => lesson.lessonId.startsWith(BOOK2_PREFIX));
// The catalogue/UI stores each lesson as "Vietnamese title (Korean title)".
const expectedTitles = new Map(koreanLessons
  .filter((lesson) => lesson.book === 2)
  .map((lesson) => [`ko-b2-l${String(lesson.position).padStart(2, '0')}`, `${lesson.title} (${lesson.korean})`]));
const validQuestions = (lesson) => lesson.entries.filter((entry) => entry.kind === 'question'
  && entry.data.approved && entry.data.type === 'choice'
  && entry.data.options?.length === 4 && entry.data.accepted?.length === 1
  && entry.data.options.includes(entry.data.accepted[0])).length;

if (book2.length !== 15) throw new Error(`Expected 15 authored Book 2 lessons, found ${book2.length}.`);
for (const lesson of book2) {
  const questionCount = validQuestions(lesson);
  if (lesson.entries.filter((entry) => entry.kind === 'vocabulary').length < 25) throw new Error(`${lesson.lessonId}: incomplete vocabulary.`);
  if (lesson.entries.filter((entry) => entry.kind === 'grammar').length < 3) throw new Error(`${lesson.lessonId}: incomplete grammar.`);
  if (questionCount < 100) throw new Error(`${lesson.lessonId}: only ${questionCount} valid questions.`);
  if (!expectedTitles.has(lesson.lessonId)) throw new Error(`${lesson.lessonId}: title mapping missing.`);
}

const summary = {
  apply,
  target,
  scopeKey: SCOPE_KEY,
  lessons: book2.length,
  items: book2.reduce((sum, lesson) => sum + lesson.entries.length, 0),
  questions: book2.reduce((sum, lesson) => sum + lesson.metadata.questions, 0),
  minQuestionsPerLesson: Math.min(...book2.map((lesson) => lesson.metadata.questions)),
  maxQuestionsPerLesson: Math.max(...book2.map((lesson) => lesson.metadata.questions)),
  changedTitles: book2.filter((lesson) => {
    const id = lesson.lessonId;
    const row = koreanLessons.find((item) => `ko-b2-l${String(item.position).padStart(2, '0')}` === id);
    const previous = id === 'ko-b2-l03' ? 'Mua sắm 2 (물건 사기 2)'
      : id === 'ko-b2-l06' ? 'Giao thông 2 (교통 2)'
        : id === 'ko-b2-l07' ? 'Điện thoại 2 (전화 2)' : null;
    return previous && previous !== expectedTitles.get(id);
  }).map((lesson) => lesson.lessonId),
  titles: Object.fromEntries(book2.map((lesson) => [lesson.lessonId, expectedTitles.get(lesson.lessonId)])),
};
if (!apply) {
  console.log(JSON.stringify(summary, null, 2));
  process.exit(0);
}

if (isStage && (!process.env.PGHOST?.endsWith('.supabase.com') || process.env.PGSCHEMA !== 'ttnava_stage')) {
  throw new Error('Book 2 refresh is restricted to the configured Supabase ttnava_stage schema.');
}
if (!isStage && (!['127.0.0.1', 'localhost'].includes(process.env.DB_HOST) || process.env.DB_NAME !== 'kids_learning' || process.env.DB_DRIVER === 'postgres')) {
  throw new Error('Local Book 2 refresh is restricted to the local kids_learning MySQL database.');
}

const { withTransaction, closePool } = await import('../src/config/db.js');
try {
  const result = await withTransaction(async (connection) => {
    const run = async (sql, params = []) => (await connection.query(sql, params))[0];
    const rows = await run('SELECT id,book_id,position,title,status FROM korean_lessons WHERE id LIKE ? ORDER BY position', [`${BOOK2_PREFIX}%`]);
    if (rows.length !== 15) throw new Error(`Expected 15 Book 2 lessons, found ${rows.length}.`);
    const byId = new Map(rows.map((row) => [row.id, row]));
    for (const lesson of book2) {
      const row = byId.get(lesson.lessonId);
      if (!row) throw new Error(`Missing Book 2 lesson ${lesson.lessonId}.`);
      if (Number(row.book_id) !== 2) throw new Error(`${lesson.lessonId} is not in book 2.`);
      if (Number(row.position) !== Number(lesson.lessonId.slice(-2))) throw new Error(`${lesson.lessonId} has unexpected position ${row.position}.`);
    }

    const book1Sql = "SELECT COUNT(*) lessons, (SELECT COUNT(*) FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id WHERE l.book_id=1 AND i.status='published') items FROM korean_lessons WHERE book_id=1 AND status='published'";
    const book1Before = await run(book1Sql);
    const book1BeforeClean = { lessons: Number(book1Before[0]?.lessons || 0), items: Number(book1Before[0]?.items || 0) };
    const jsonPlaceholder = isStage ? '?::jsonb' : '?';
    const upsertSuffix = isStage
      ? 'ON CONFLICT(scope_key,content_hash) DO UPDATE SET kind=EXCLUDED.kind,position=EXCLUDED.position,data=EXCLUDED.data,status=\'published\''
      : 'ON DUPLICATE KEY UPDATE kind=VALUES(kind),position=VALUES(position),data=VALUES(data),status=\'published\'';
    const approvedExpr = isStage ? "data->>'approved'='true'" : "JSON_UNQUOTE(JSON_EXTRACT(data,'$.approved'))='true'";
    const optionsLengthExpr = isStage ? "jsonb_array_length(data->'options')" : "JSON_LENGTH(JSON_EXTRACT(data,'$.options'))";

    let archived = 0;
    let inserted = 0;
    let alreadyPresent = 0;
    let titlesUpdated = 0;
    const titleChanges = [];
    const perLesson = [];
    for (const lesson of book2) {
      const previousPublished = await run(`SELECT COUNT(*) total FROM korean_items WHERE lesson_id=? AND status='published' AND (scope_key IS NULL OR scope_key<>?)`, [lesson.lessonId, SCOPE_KEY]);

      const items = lesson.entries.map((entry) => ({
        id: randomUUID(), lessonId: lesson.lessonId, kind: entry.kind, position: entry.position,
        data: JSON.stringify(entry.data), scopeKey: SCOPE_KEY,
        hash: createHash('sha256').update(JSON.stringify([lesson.lessonId, entry.kind, entry.data])).digest('hex'),
      }));
      const hashes = items.map((item) => item.hash);
      const existingAuthored = await run(`SELECT content_hash FROM korean_items WHERE lesson_id=? AND scope_key=?`, [lesson.lessonId, SCOPE_KEY]);
      const existingHashes = new Set(existingAuthored.map((row) => row.content_hash));

      // Upsert current authored rows. Existing rows keep their IDs so progress or
      // reviews tied to an unchanged row stay valid; superseded rows are archived
      // below instead of being deleted.
      let lessonInserted = 0;
      for (let offset = 0; offset < items.length; offset += 80) {
        const chunk = items.slice(offset, offset + 80);
        const placeholders = chunk.map(() => `(?,?,?,?,${jsonPlaceholder},'published',?,?)`).join(',');
        const params = chunk.flatMap((item) => [item.id, item.lessonId, item.kind, item.position, item.data, item.scopeKey, item.hash]);
        const saved = await run(`INSERT INTO korean_items
          (id,lesson_id,kind,position,data,status,scope_key,content_hash)
          VALUES ${placeholders}
          ${upsertSuffix}`, params);
        const count = Number(saved.affectedRows || 0);
        const fresh = chunk.filter((item) => !existingHashes.has(item.hash)).length;
        lessonInserted += fresh;
        inserted += fresh;
        alreadyPresent += count - fresh;
      }

      const hashPlaceholders = hashes.map(() => '?').join(',');
      const archivedResult = await run(`UPDATE korean_items SET status='archived'
        WHERE lesson_id=? AND status<>'archived'
          AND NOT (scope_key=? AND content_hash IN (${hashPlaceholders}))`, [lesson.lessonId, SCOPE_KEY, ...hashes]);
      const archivedCount = Number(archivedResult.affectedRows || 0);
      archived += archivedCount;

      const ready = await run(`SELECT
        SUM(CASE WHEN status='published' AND scope_key=? THEN 1 ELSE 0 END) total,
        SUM(CASE WHEN status='published' AND scope_key=? AND kind='question' AND ${approvedExpr} AND ${optionsLengthExpr}=4 THEN 1 ELSE 0 END) questions
        FROM korean_items WHERE lesson_id=?`, [SCOPE_KEY, SCOPE_KEY, lesson.lessonId]);
      const total = Number(ready[0]?.total || 0);
      const questions = Number(ready[0]?.questions || 0);
      if (total !== lesson.entries.length) throw new Error(`${lesson.lessonId}: expected ${lesson.entries.length} authored rows, found ${total}.`);
      if (questions !== lesson.metadata.questions || questions < 100) throw new Error(`${lesson.lessonId}: expected ${lesson.metadata.questions} valid questions, found ${questions}.`);
      const otherPublished = await run(`SELECT COUNT(*) total FROM korean_items WHERE lesson_id=? AND status='published' AND (scope_key IS NULL OR scope_key<>?)`, [lesson.lessonId, SCOPE_KEY]);
      if (Number(otherPublished[0]?.total || 0) !== 0) throw new Error(`${lesson.lessonId}: old published rows are still visible.`);

      const title = expectedTitles.get(lesson.lessonId);
      const currentRow = byId.get(lesson.lessonId);
      if (currentRow.title !== title) {
        await run('UPDATE korean_lessons SET title=? WHERE id=?', [title, lesson.lessonId]);
        titleChanges.push({ lessonId: lesson.lessonId, from: currentRow.title, to: title });
        titlesUpdated += 1;
      }
      await run("UPDATE korean_lessons SET status='published' WHERE id=? AND status<>'published'", [lesson.lessonId]);
      perLesson.push({
        lessonId: lesson.lessonId, previousPublished: Number(previousPublished[0]?.total || 0),
        archived: archivedCount, inserted: lessonInserted, publishedTotal: total,
        validQuestions: questions, title,
      });
    }

    const book1After = await run(book1Sql);
    const book1AfterClean = { lessons: Number(book1After[0]?.lessons || 0), items: Number(book1After[0]?.items || 0) };
    if (book1BeforeClean.lessons !== book1AfterClean.lessons || book1BeforeClean.items !== book1AfterClean.items) {
      throw new Error('Book 1 changed during the Book 2 refresh; transaction rolled back.');
    }
    return { archived, inserted, alreadyPresent, titlesUpdated, titleChanges, perLesson, book1Preserved: book1AfterClean, book2Lessons: rows.length };
  });
  console.log(JSON.stringify({ applied: true, schema: isStage ? process.env.PGSCHEMA : process.env.DB_NAME, ...summary, ...result }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ applied: false, target, code: error.code || 'KOREAN_BOOK2_REFRESH_FAILED', message: error.message }));
  process.exitCode = 1;
} finally {
  await closePool();
}
