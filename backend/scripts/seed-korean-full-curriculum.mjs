import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import dotenv from 'dotenv';
import { koreanLessons } from '../src/data/korean-curriculum.js';
import { buildKoreanCourseContent } from '../src/data/korean-course-content.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendRoot, '.env.vercel'), quiet: true });
process.env.DB_DRIVER = 'postgres';
process.env.PGSCHEMA ||= 'ttnava_stage';
const apply = process.argv.includes('--apply');
if (!process.env.PGHOST?.endsWith('.supabase.com') || process.env.PGSCHEMA !== 'ttnava_stage') {
  throw new Error('Korean curriculum seed is restricted to the configured Supabase ttnava_stage schema.');
}

const curriculum = buildKoreanCourseContent(koreanLessons);
const validChoiceCount = (lesson) => lesson.entries.filter((item) => item.kind === 'question'
  && item.data.approved && item.data.type === 'choice'
  && item.data.options?.length >= 2
  && item.data.accepted?.some((value) => item.data.options.includes(value))).length;
if (curriculum.length !== 90 || curriculum.some((lesson) => lesson.entries.length < 28 || validChoiceCount(lesson) < 20)) {
  throw new Error('The Korean course content is incomplete.');
}
const toSeed = curriculum.filter((lesson) => lesson.lessonId !== 'ko-b1-l01');
if (!apply) {
  console.log(JSON.stringify({ apply: false, books: 6, lessons: curriculum.length, lessonsToPublish: toSeed.length,
    lessonContentItems: toSeed.reduce((sum, lesson) => sum + lesson.entries.length, 0),
    questionItems: toSeed.reduce((sum, lesson) => sum + lesson.metadata.questions, 0),
    minQuestionsPerLesson: Math.min(...curriculum.map((lesson) => lesson.metadata.questions)),
    maxQuestionsPerLesson: Math.max(...curriculum.map((lesson) => lesson.metadata.questions)),
    levels: [...new Set(curriculum.map((lesson) => lesson.metadata.level))] }));
  process.exit(0);
}

const { withTransaction, closePool } = await import('../src/config/db.js');
try {
  const result = await withTransaction(async (connection) => {
    const run = async (sql, params = []) => (await connection.query(sql, params))[0];
    const databaseLessons = await run('SELECT id,status FROM korean_lessons ORDER BY book_id,position');
    if (databaseLessons.length !== 90 || !databaseLessons.some((lesson) => lesson.id === 'ko-b1-l01' && lesson.status === 'published')) {
      throw new Error(`Expected 90 seeded Korean lessons with the pilot preserved; found ${databaseLessons.length}.`);
    }
    const statuses = new Map(databaseLessons.map((lesson) => [lesson.id, lesson.status]));
    let inserted = 0;
    let alreadyPresent = 0;
    let published = 0;
    const scopeKey = 'ko-full-curriculum-v1';
    for (const lesson of toSeed) {
      const status = statuses.get(lesson.lessonId);
      if (!status) throw new Error(`Missing Korean lesson ${lesson.lessonId}.`);
      const existing = await run('SELECT COUNT(*)::int total FROM korean_items WHERE lesson_id=?', [lesson.lessonId]);
      if (Number(existing[0]?.total || 0) > 0 && status !== 'published') {
        throw new Error(`Refusing to publish ${lesson.lessonId}: it already contains non-published content.`);
      }
      const rows = lesson.entries.map((item) => ({
        id: randomUUID(), lessonId: lesson.lessonId, kind: item.kind, position: item.position,
        data: JSON.stringify(item.data), scopeKey,
        hash: createHash('sha256').update(JSON.stringify([lesson.lessonId, item.kind, item.data])).digest('hex'),
      }));
      for (let offset = 0; offset < rows.length; offset += 100) {
        const chunk = rows.slice(offset, offset + 100);
        const placeholders = chunk.map(() => "(?,?,?,?,?::jsonb,'published',?,?)").join(',');
        const params = chunk.flatMap((row) => [row.id, row.lessonId, row.kind, row.position, row.data, row.scopeKey, row.hash]);
        const saved = await run(`INSERT INTO korean_items
          (id,lesson_id,kind,position,data,status,scope_key,content_hash)
          VALUES ${placeholders}
          ON CONFLICT(scope_key,content_hash) DO NOTHING`, params);
        const count = Number(saved.affectedRows || 0);
        inserted += count;
        alreadyPresent += chunk.length - count;
      }
      const ready = await run("SELECT COUNT(*)::int total FROM korean_items WHERE lesson_id=? AND status='published' AND kind='question' AND data->>'approved'='true' AND data->>'type'='choice' AND jsonb_array_length(data->'options')>=2", [lesson.lessonId]);
      if (Number(ready[0]?.total || 0) < 20) throw new Error(`Not enough approved choice questions for ${lesson.lessonId}.`);
      await run("UPDATE korean_lessons SET status='published' WHERE id=? AND status IN ('outline','draft','review')", [lesson.lessonId]);
      published += status === 'published' ? 0 : 1;
    }
    const summary = await run("SELECT l.status,COUNT(*)::int total,COUNT(i.id)::int items,COUNT(i.id) FILTER (WHERE i.kind='question')::int questions FROM korean_lessons l LEFT JOIN korean_items i ON i.lesson_id=l.id AND i.status='published' GROUP BY l.status ORDER BY l.status");
    return { inserted, alreadyPresent, newlyPublished: published, summary };
  });
  console.log(JSON.stringify({ applied: true, schema: process.env.PGSCHEMA, books: 6, lessons: 90,
    lessonsSeeded: toSeed.length, minItemsPerLesson: Math.min(...toSeed.map((lesson) => lesson.entries.length)),
    minQuestionsPerLesson: Math.min(...toSeed.map((lesson) => lesson.metadata.questions)),
    maxQuestionsPerLesson: Math.max(...toSeed.map((lesson) => lesson.metadata.questions)), ...result }));
} catch (error) {
  console.error(JSON.stringify({ applied: false, code: error.code || 'KOREAN_CURRICULUM_SEED_FAILED', message: error.message }));
  process.exitCode = 1;
} finally {
  await closePool();
}
