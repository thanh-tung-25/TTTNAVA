import fs from 'node:fs/promises';
import {parseEnv} from 'node:util';
const target=process.argv.includes('--production')?'production':'local';
const envFile=target==='production'?'.env.vercel':'.env';
Object.assign(process.env,parseEnv(await fs.readFile(new URL('../../backend/'+envFile,import.meta.url),'utf8')));
process.env.PGPOOL_SIZE='1';
const db=await import('../../backend/src/config/db.js');
const queries=[
  ['old guides left', "SELECT COUNT(*) c FROM school_study_guides WHERE group_id LIKE 'school-math-6-%' OR group_id LIKE 'school-math-7-%'"],
  ['old topics left', "SELECT COUNT(*) c FROM topics WHERE id LIKE 'school-math-6-%' OR id LIKE 'school-math-7-%'"],
  ['old lessons left', "SELECT COUNT(*) c FROM curriculum_lessons WHERE id LIKE 'school-math-6-%' OR id LIKE 'school-math-7-%'"],
  ['old chapters left', "SELECT COUNT(*) c FROM curriculum_chapters WHERE id LIKE 'school-math-6-%' OR id LIKE 'school-math-7-%'"],
  ['old questions left', "SELECT COUNT(*) c FROM questions WHERE topic_id LIKE 'school-math-6-%' OR topic_id LIKE 'school-math-7-%'"],
  ['g6 guides', "SELECT COUNT(*) c FROM school_study_guides WHERE group_id LIKE 'toan-6-b%'"],
  ['g7 guides', "SELECT COUNT(*) c FROM school_study_guides WHERE group_id LIKE 'toan-7-b%'"],
  ['g8 guides', "SELECT COUNT(*) c FROM school_study_guides WHERE group_id LIKE 'toan-8-b%'"],
  ['g6 topics', "SELECT COUNT(*) c FROM topics WHERE id LIKE 'toan-6-b%'"],
  ['g7 topics', "SELECT COUNT(*) c FROM topics WHERE id LIKE 'toan-7-b%'"],
  ['g6 chapters', "SELECT COUNT(*) c FROM curriculum_chapters WHERE id LIKE 'toan-6-c%'"],
  ['g7 chapters', "SELECT COUNT(*) c FROM curriculum_chapters WHERE id LIKE 'toan-7-c%'"],
  ['g6 lessons', "SELECT COUNT(*) c FROM curriculum_lessons WHERE chapter_id LIKE 'toan-6-c%'"],
  ['g7 lessons', "SELECT COUNT(*) c FROM curriculum_lessons WHERE chapter_id LIKE 'toan-7-c%'"],
  ['g6 questions', "SELECT COUNT(*) c FROM questions WHERE topic_id LIKE 'toan-6-b%'"],
  ['g7 questions', "SELECT COUNT(*) c FROM questions WHERE topic_id LIKE 'toan-7-b%'"],
  ['g6 semesters', "SELECT semester, COUNT(*) c FROM curriculum_chapters WHERE id LIKE 'toan-6-c%' GROUP BY semester ORDER BY semester"],
  ['g7 semesters', "SELECT semester, COUNT(*) c FROM curriculum_chapters WHERE id LIKE 'toan-7-c%' GROUP BY semester ORDER BY semester"],
  ['new q per guide min/max', "SELECT MIN(c) mn, MAX(c) mx FROM (SELECT COUNT(*) c FROM questions WHERE topic_id LIKE 'toan-6-b%' OR topic_id LIKE 'toan-7-b%' GROUP BY topic_id) t"],
  ['new options', "SELECT COUNT(*) c FROM question_options o JOIN questions q ON q.id=o.question_id WHERE q.topic_id LIKE 'toan-6-b%' OR q.topic_id LIKE 'toan-7-b%'"],
  ['new answers', "SELECT COUNT(*) c FROM question_answers a JOIN questions q ON q.id=a.question_id WHERE q.topic_id LIKE 'toan-6-b%' OR q.topic_id LIKE 'toan-7-b%'"],
  ['g6 chapter list', "SELECT id, name, semester, sort_order FROM curriculum_chapters WHERE id LIKE 'toan-6-c%' ORDER BY id"],
  ['g7 chapter list', "SELECT id, name, semester, sort_order FROM curriculum_chapters WHERE id LIKE 'toan-7-c%' ORDER BY id"],
  ['sample lesson titles', "SELECT id, name FROM curriculum_lessons WHERE id IN ('toan-6-b01','toan-7-b01','toan-7-b37') ORDER BY id"],
];
try{
  console.log('TARGET', target);
  const out={};
  for(const [label,sql] of queries){out[label]=await db.query(sql);}
  console.log(JSON.stringify(out,null,2));
}catch(e){console.error(e);process.exitCode=1;}finally{await db.closePool();}
