import fs from 'node:fs/promises';
import {parseEnv} from 'node:util';
const target=process.argv.includes('--production')?'production':'local';
const envFile=target==='production'?'.env.vercel':'.env';
Object.assign(process.env,parseEnv(await fs.readFile(new URL('../../backend/'+envFile,import.meta.url),'utf8')));
process.env.PGPOOL_SIZE='1';
const db=await import('../../backend/src/config/db.js');
const oldLessonIds=Array.from({length:10},(_,i)=>`school-math-6-l${String(i+1).padStart(2,'0')}`).concat(Array.from({length:10},(_,i)=>`school-math-7-l${String(i+1).padStart(2,'0')}`));
const oldChapterIds=Array.from({length:10},(_,i)=>`school-math-6-c${String(i+1).padStart(2,'0')}`).concat(Array.from({length:10},(_,i)=>`school-math-7-c${String(i+1).padStart(2,'0')}`));
const ph=(n)=>Array(n).fill('?').join(',');
try{
 const info=await db.query(db.dialectSql(
  "SELECT TABLE_NAME table_name,COLUMN_NAME column_name,CONSTRAINT_NAME cname,REFERENCED_TABLE_NAME ref_table,REFERENCED_COLUMN_NAME ref_col FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IN ('topics','curriculum_lessons','curriculum_chapters','questions','question_options','question_answers','school_study_guides') ORDER BY TABLE_NAME",
  "SELECT tc.table_name, kcu.column_name, tc.constraint_name cname, ccu.table_name AS ref_table, ccu.column_name AS ref_col FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON tc.constraint_name=kcu.constraint_name AND tc.table_schema=kcu.table_schema JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name=tc.constraint_name AND ccu.table_schema=tc.table_schema WHERE tc.constraint_type='FOREIGN KEY' AND ccu.table_name IN ('topics','curriculum_lessons','curriculum_chapters','questions','question_options','question_answers','school_study_guides') ORDER BY tc.table_name"
 ));
 console.log('FKS', JSON.stringify(info));
 console.log('guides', JSON.stringify(await db.query(`SELECT group_id FROM school_study_guides WHERE group_id IN (${ph(oldLessonIds.length)})`,oldLessonIds)));
 console.log('guides prefix', JSON.stringify(await db.query("SELECT group_id,status FROM school_study_guides WHERE group_id LIKE 'school-math-6-%' OR group_id LIKE 'school-math-7-%' OR group_id LIKE 'toan-6-%' OR group_id LIKE 'toan-7-%'")));
 console.log('topics', (await db.query(`SELECT COUNT(*) c FROM topics WHERE id IN (${ph(oldLessonIds.length)})`,oldLessonIds))[0]);
 console.log('chapters', (await db.query(`SELECT COUNT(*) c FROM curriculum_chapters WHERE id IN (${ph(oldChapterIds.length)})`,oldChapterIds))[0]);
 console.log('lessons', (await db.query(`SELECT COUNT(*) c FROM curriculum_lessons WHERE id IN (${ph(oldLessonIds.length)}) OR chapter_id IN (${ph(oldChapterIds.length)})`, [...oldLessonIds,...oldChapterIds]))[0]);
 const qs=await db.query(`SELECT id FROM questions WHERE topic_id IN (${ph(oldLessonIds.length)})`,oldLessonIds);
 console.log('questions', qs.length);
 let qcount=0;
 for(const q of qs){const [a]=await db.query('SELECT COUNT(*) c FROM question_answers WHERE question_id=?',[q.id]);const [o]=await db.query('SELECT COUNT(*) c FROM question_options WHERE question_id=?',[q.id]);qcount+=a.c+o.c;}
 console.log('answers+options', qcount);
 for(const [tbl,col,ids] of [['school_quiz_links','group_id',oldLessonIds]]) {
  try{console.log(tbl, (await db.query(`SELECT COUNT(*) c FROM ${tbl} WHERE ${col} IN (${ph(ids.length)})`,ids))[0]);}catch(e){console.log(tbl,'ERR',e.message);}
 }
 console.log('other tables count samples:', JSON.stringify(await db.query(db.dialectSql(
  "SELECT TABLE_NAME table_name,TABLE_ROWS rows_approx FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME LIKE '%learn%' OR TABLE_NAME LIKE '%progress%' OR TABLE_NAME LIKE '%study%' OR TABLE_NAME LIKE '%attempt%'",
  "SELECT relname table_name, n_live_tup rows_approx FROM pg_stat_user_tables WHERE relname LIKE '%learn%' OR relname LIKE '%progress%' OR relname LIKE '%study%' OR relname LIKE '%attempt%'"
 ))));
}catch(e){console.error(e);process.exitCode=1;}finally{await db.closePool();}
