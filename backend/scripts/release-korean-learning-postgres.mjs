// Apply the additive Korean-learning schema required by Vercel. Preview is read-only.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config({ path: new URL('../.env.vercel', import.meta.url), quiet: true });
dotenv.config({ path: new URL('../.env.supabase', import.meta.url), quiet: true });
process.env.DB_DRIVER = 'postgres';
process.env.PGSCHEMA = 'ttnava_stage';
process.env.PGPORT = process.env.PGPORT || '6543';
process.env.PGPOOL_SIZE = '1';
const apply = process.argv.includes('--apply');
assert(
  process.argv.slice(2).every((arg) => arg === '--apply'),
  'Chỉ hỗ trợ --apply. Mặc định là kiểm tra chỉ đọc.',
);
process.env.PG_READ_ONLY = apply ? 'false' : 'true';
assert.equal(
  new URL(process.env.SUPABASE_URL).hostname,
  'njaasgcfgjismpmzoncb.supabase.co',
);
assert(process.env.PGHOST.endsWith('.pooler.supabase.com'));
assert(process.env.PGUSER.endsWith('.njaasgcfgjismpmzoncb'));
assert.equal(process.env.PGSCHEMA, 'ttnava_stage');

const { withTransaction, closePool } = await import('../src/config/db.js');
const migrations = [
  '057_korean_learning.sql',
  '058_korean_hangeul_ledger.sql',
  '059_korean_focus.sql',
];
const legacyMigration = '056_korean.sql';
const baseTables = [
  'korean_books',
  'korean_lessons',
  'korean_items',
  'korean_progress',
  'korean_hangeul_progress',
  'korean_reviews',
  'korean_attempts',
  'korean_documents',
  'korean_writing_submissions',
  'korean_generation_batches',
  'korean_generation_events',
  'korean_hangeul_attempts',
];
const newTables = ['korean_review_events', 'korean_tests', 'korean_daily_study'];
const requiredColumns = [
  'korean_progress.last_item',
  'korean_reviews.wrong_count',
  'korean_reviews.last_review',
  'korean_reviews.next_review',
  'korean_reviews.last_event',
  'korean_attempts.test_id',
  'korean_attempts.set_id',
  'korean_attempts.ends_at',
  'korean_attempts.abandoned_at',
  'korean_attempts.active_seconds',
  'korean_attempts.activity_ping_at',
  'student_focus.focus_id',
];
const protectedTables = {
  profiles: 'SELECT id,role,display_name,deleted_at FROM profiles ORDER BY id',
  korean_books: 'SELECT * FROM korean_books ORDER BY id',
  korean_lessons: 'SELECT * FROM korean_lessons ORDER BY id',
  korean_items: 'SELECT * FROM korean_items ORDER BY id',
  korean_progress:
    'SELECT student_id,lesson_id,read_items,updated_at FROM korean_progress ORDER BY student_id,lesson_id',
  korean_hangeul_progress:
    'SELECT student_id,completed_sections,updated_at FROM korean_hangeul_progress ORDER BY student_id',
  korean_reviews:
    'SELECT student_id,item_id,memory,favorite,review_count,updated_at FROM korean_reviews ORDER BY student_id,item_id',
  korean_attempts:
    'SELECT id,student_id,lesson_id,answers,snapshot,score,total,correct,started_at,finished_at,diamonds_delta FROM korean_attempts ORDER BY id',
  korean_hangeul_attempts: 'SELECT * FROM korean_hangeul_attempts ORDER BY id',
  diamond_ledger:
    'SELECT id,profile_id,amount,reason,ref_type,ref_id,created_at FROM diamond_ledger ORDER BY id',
  student_focus:
    'SELECT profile_id,course_id,topic_id,set_id FROM student_focus ORDER BY profile_id,course_id',
  course_enrollments:
    'SELECT * FROM course_enrollments ORDER BY student_id,course_id',
};
const digest = (rows) =>
  createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const placeholders = (rows) => rows.map(() => '?').join(',');

async function snapshot(run) {
  const out = {};
  for (const [name, sql] of Object.entries(protectedTables)) {
    const rows = await run(sql);
    out[name] = { count: rows.length, sha256: digest(rows) };
  }
  return out;
}

async function schemaState(run) {
  const tableRows = await run(
    `SELECT table_name FROM information_schema.tables WHERE table_schema=current_schema() AND table_name IN (${placeholders([...newTables, ...baseTables])})`,
    [...newTables, ...baseTables],
  );
  const tables = tableRows.map((row) => row.table_name);
  const columnTables = [...new Set(requiredColumns.map((name) => name.split('.')[0]))];
  const columnRows = await run(
    `SELECT table_name,column_name FROM information_schema.columns WHERE table_schema=current_schema() AND table_name IN (${placeholders(columnTables)})`,
    columnTables,
  );
  const columns = columnRows
    .map((row) => row.table_name + '.' + row.column_name)
    .filter((name) => requiredColumns.includes(name));
  const indexRows = await run(
    "SELECT indexname FROM pg_indexes WHERE schemaname=current_schema() AND tablename='korean_attempts' AND indexname='korean_attempts_set'",
  );
  const ledgerRows = await run(
    "SELECT pg_get_constraintdef(oid) def FROM pg_constraint WHERE conrelid='diamond_ledger'::regclass AND conname='diamond_ledger_ref_type_check'",
  );
  const appliedRows = await run(
    `SELECT name FROM schema_migrations WHERE name IN (${placeholders([legacyMigration, ...migrations])})`,
    [legacyMigration, ...migrations],
  );
  return {
    baseReady: baseTables.every((name) => tables.includes(name)),
    newTables: newTables.filter((name) => tables.includes(name)),
    columns: columns.sort(),
    attemptIndex: indexRows.length === 1,
    ledgerRefTypeReady: ledgerRows.some((row) =>
      String(row.def).includes("'korean_hangeul'"),
    ),
    applied: appliedRows.map((row) => row.name).sort(),
  };
}

function schemaReady(state) {
  return (
    state.baseReady &&
    newTables.every((name) => state.newTables.includes(name)) &&
    requiredColumns.every((name) => state.columns.includes(name)) &&
    state.attemptIndex &&
    state.ledgerRefTypeReady
  );
}

try {
  const before = await withTransaction(async (connection) => {
    const run = async (sql, params = []) => (await connection.query(sql, params))[0];
    return { snapshot: await snapshot(run), state: await schemaState(run) };
  });
  if (!before.state.baseReady)
    throw new Error('Existing Korean 056 tables are missing; apply 056_korean.sql first.');

  if (apply) {
    const result = await withTransaction(async (connection) => {
      const run = async (sql, params = []) => (await connection.query(sql, params))[0];
      await run('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
      await run("SET LOCAL lock_timeout='5s'");
      await run("SELECT pg_advisory_xact_lock(hashtext('ttnava-korean-learning-schema'))");
      await run(
        'LOCK TABLE profiles,korean_books,korean_lessons,korean_items,korean_progress,korean_reviews,korean_attempts,korean_hangeul_progress,korean_hangeul_attempts,diamond_ledger,student_focus,course_enrollments IN SHARE MODE',
      );
      const current = await schemaState(run);
      if (!current.baseReady)
        throw new Error('Existing Korean 056 tables are missing; apply 056_korean.sql first.');
      const protectedBefore = await snapshot(run);
      const directory = new URL('../backups/korean-learning/', import.meta.url);
      await mkdir(directory, { recursive: true });
      await writeFile(
        new URL(
          'before-migration-' +
            new Date().toISOString().replace(/[:.]/g, '-') +
            '.json',
          directory,
        ),
        JSON.stringify(
          { target: 'ttnava_stage', schema: current, protected: protectedBefore },
          null,
          2,
        ),
      );

      const appliedNow = [];
      let recordedLegacy = false;
      for (const name of migrations) {
        if (current.applied.includes(name)) continue;
        const source = await readFile(
          new URL('../sql/postgres/' + name, import.meta.url),
          'utf8',
        );
        await run(source);
        await run(
          'INSERT INTO schema_migrations(name) VALUES (?) ON CONFLICT(name) DO NOTHING',
          [name],
        );
        appliedNow.push(name);
      }
      if (!current.applied.includes(legacyMigration)) {
        await run(
          'INSERT INTO schema_migrations(name) VALUES (?) ON CONFLICT(name) DO NOTHING',
          [legacyMigration],
        );
        recordedLegacy = true;
      }

      const afterState = await schemaState(run);
      const after = await snapshot(run);
      assert(afterState.baseReady, 'Korean 056 base tables are incomplete');
      for (const name of newTables)
        assert(afterState.newTables.includes(name), `${name} was not created`);
      for (const name of requiredColumns)
        assert(afterState.columns.includes(name), `${name} was not created`);
      assert(afterState.attemptIndex, 'korean_attempts_set index was not created');
      assert(afterState.ledgerRefTypeReady, 'korean_hangeul ledger ref_type was not allowed');
      for (const name of [legacyMigration, ...migrations])
        assert(afterState.applied.includes(name), `${name} was not recorded`);
      for (const table of Object.keys(protectedBefore))
        assert.deepEqual(
          after[table],
          protectedBefore[table],
          `Existing ${table} data changed`,
        );
      return {
        applied: appliedNow,
        recordedLegacy,
        schemaReady: schemaReady(afterState),
        protectedDataUnchanged: true,
      };
    });
    console.log(JSON.stringify({ ok: true, mode: 'applied', ...result }));
  } else {
    const { state, snapshot: currentSnapshot } = before;
    console.log(
      JSON.stringify({
        ok: true,
        mode: 'read-only-preview',
        schemaReady: schemaReady(state),
        missingTables: newTables.filter((name) => !state.newTables.includes(name)),
        missingColumns: requiredColumns.filter(
          (name) => !state.columns.includes(name),
        ),
        missingIndex: !state.attemptIndex,
        ledgerRefTypeReady: state.ledgerRefTypeReady,
        applied: state.applied,
        protected: currentSnapshot,
      }),
    );
  }
} catch (error) {
  console.error(
    JSON.stringify({
      ok: false,
      code: error.code || error.name,
      message:
        error.name === 'AssertionError' || !error.code
          ? error.message
          : 'Korean learning schema preparation failed; private connection details omitted.',
    }),
  );
  process.exitCode = 1;
} finally {
  await closePool();
}
