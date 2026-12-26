import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendRoot, '.env.vercel'), quiet: true });
process.env.DB_DRIVER = 'postgres';
if (!process.env.PGHOST?.endsWith('.supabase.com') || process.env.PGSCHEMA !== 'ttnava_stage') {
  throw new Error('Korean content report is restricted to the configured Supabase ttnava_stage schema.');
}
const { query, closePool } = await import('../src/config/db.js');
try {
  const books = await query("SELECT b.id,b.title,COUNT(l.id)::int lessons,COUNT(l.id) FILTER (WHERE l.status='published')::int published FROM korean_books b LEFT JOIN korean_lessons l ON l.book_id=b.id GROUP BY b.id,b.title,b.position ORDER BY b.position");
  const items = await query("SELECT kind,status,COUNT(*)::int total,COUNT(*) FILTER (WHERE kind='question' AND data->>'approved'='true')::int approved_questions FROM korean_items WHERE lesson_id IS NOT NULL GROUP BY kind,status ORDER BY kind,status");
  const hangeul = await query("SELECT status,COUNT(*)::int total FROM korean_items WHERE lesson_id IS NULL AND hangeul_section IS NOT NULL GROUP BY status ORDER BY status");
  console.log(JSON.stringify({ books, items, hangeul }));
} finally {
  await closePool();
}
