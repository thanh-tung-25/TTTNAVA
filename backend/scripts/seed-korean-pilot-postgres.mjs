import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import dotenv from 'dotenv';
import { koreanBooks, koreanLessons } from '../src/data/korean-curriculum.js';
import { generatePilot, checkQuestion } from '../src/services/korean-question-generator.js';
import { koreanLessonOneContent } from '../src/data/korean-pilot-content.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendRoot, '.env.vercel'), quiet: true });
process.env.DB_DRIVER = 'postgres';
process.env.PGSCHEMA ||= 'ttnava_stage';
const apply = process.argv.includes('--apply');
const safeTarget = process.env.PGHOST?.endsWith('.supabase.com') && process.env.PGSCHEMA === 'ttnava_stage';
if (!safeTarget) throw new Error('Pilot seed is restricted to the configured Supabase ttnava_stage schema.');

const pilotItems = [
 { scope: 'lesson', scopeId: 'ko-b1-l01', category: 'all', requested: 100, candidates: generatePilot('ko-b1-l01'), shortage: 15,
  shortageNote: '15 listening candidates skipped: approved audio is required.' },
 { scope: 'hangeul', scopeId: 'hangeul', category: 'hangeul', requested: 100, candidates: generatePilot('hangeul'), shortage: 64,
  shortageNote: 'Only 36 distinct Hangeul candidates are authored; no repetitive padding.' },
];
for (const batch of pilotItems) {
 batch.ready = batch.candidates.filter(item => checkQuestion(item).ok).length;
 if (batch.ready + batch.shortage !== batch.requested) throw new Error(`Pilot count mismatch: ${batch.scopeId}`);
}

if (!apply) {
 console.log(JSON.stringify({ apply: false, books: koreanBooks.length, lessons: koreanLessons.length, lessonContent: koreanLessonOneContent.length,
  batches: pilotItems.map(({ scopeId, requested, ready, shortage }) => ({ scopeId, requested, ready, shortage })) }));
 process.exit(0);
}

const { withTransaction, closePool } = await import('../src/config/db.js');
try {
 const result = await withTransaction(async connection => {
  const run = async (sql, params = []) => (await connection.query(sql, params))[0];
  for (const book of koreanBooks) await run('INSERT INTO korean_books(id,level_id,title,position) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING', [book.id, book.level_id, book.title, book.position]);
  for (const row of koreanLessons) {
   const id = `ko-b${row.book}-l${String(row.position).padStart(2, '0')}`;
   await run('INSERT INTO korean_lessons(id,book_id,title,position,status) VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING', [id, row.book, `${row.title} (${row.korean})`, row.position, 'outline']);
  }
  let contentInserted = 0;
  for (const item of koreanLessonOneContent) {
   const hash = createHash('sha256').update(JSON.stringify([item.kind,item.data])).digest('hex');
   const inserted = await run(`INSERT INTO korean_items
    (id,lesson_id,kind,position,data,status,scope_key,content_hash)
    VALUES (?,?,?, ?,?::jsonb,'published','ko-b1-l01-content',?) ON CONFLICT(scope_key,content_hash) DO NOTHING`,
    [randomUUID(),'ko-b1-l01',item.kind,item.position,JSON.stringify(item.data),hash]);
   contentInserted += Number(inserted.affectedRows||0);
  }
  const saved = [];
  for (const batch of pilotItems) {
   const readyItems = batch.candidates.filter(item => checkQuestion(item).ok);
   const scopeKey = batch.scopeId;
   const existing = await run('SELECT content_hash FROM korean_items WHERE scope_key=? AND content_hash IS NOT NULL', [scopeKey]);
   const existingHashes = new Set(existing.map(row => row.content_hash));
   const fresh = readyItems.filter(item => !existingHashes.has(item.hash));
   if (!fresh.length) {
    saved.push({ scopeId: batch.scopeId, inserted: 0, alreadyPresent: readyItems.length, shortage: batch.shortage, batch: null });
    continue;
   }
   const batchId = randomUUID();
   await run(`INSERT INTO korean_generation_batches
    (id,scope_kind,scope_id,category,requested_count,generated_count,duplicate_count,cursor_position,status,provider,error_text)
    VALUES (?,?,?,?,?,0,?,?, 'partial','curated_local',?)`,
    [batchId, batch.scope, batch.scopeId, batch.category, batch.requested, readyItems.length - fresh.length, batch.candidates.length,
     [batch.shortageNote, readyItems.length !== fresh.length ? `${readyItems.length - fresh.length} matching questions already existed.` : ''].filter(Boolean).join(' ')]);
   let inserted = 0;
   for (const item of fresh) {
    const data = { ...item.data, approved: false };
    const result = await run(`INSERT INTO korean_items
     (id,lesson_id,kind,position,data,status,hangeul_section,scope_key,content_hash,batch_id)
     VALUES (?,?,?,?,?::jsonb,'pending_review',?,?,?,?) ON CONFLICT(scope_key,content_hash) DO NOTHING`,
     [randomUUID(), batch.scope === 'lesson' ? 'ko-b1-l01' : null, item.kind, item.position, JSON.stringify(data),
      item.hangeul_section || null, scopeKey, item.hash, batchId]);
    inserted += Number(result.affectedRows || 0);
   }
   const actualShortage = Math.max(0, batch.requested - inserted);
   const status = actualShortage ? 'partial' : 'pending_review';
   await run('UPDATE korean_generation_batches SET generated_count=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?', [inserted, status, batchId]);
   await run('INSERT INTO korean_generation_events(id,batch_id,event_type,details) VALUES (?,?,?,?::jsonb)',
    [randomUUID(), batchId, 'pilot_seeded', JSON.stringify({ inserted, readyCandidates: readyItems.length, shortage: actualShortage })]);
   saved.push({ scopeId: batch.scopeId, inserted, alreadyPresent: readyItems.length - inserted, shortage: actualShortage, status, batch: batchId });
  }
  return { lessonContentInserted: contentInserted, batches: saved };
 });
 console.log(JSON.stringify({ applied: true, schema: process.env.PGSCHEMA, books: koreanBooks.length, lessons: koreanLessons.length, lessonContentInserted: result.lessonContentInserted, batches: result.batches }));
} catch (error) {
 console.error(JSON.stringify({ applied: false, code: error.code || 'KOREAN_PILOT_SEED_FAILED', message: error.message }));
 process.exitCode = 1;
} finally { await closePool(); }
