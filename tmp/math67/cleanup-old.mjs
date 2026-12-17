import fs from 'node:fs/promises';
import {parseEnv} from 'node:util';
const args=process.argv.slice(2);
const apply=args.includes('--apply');
const target=args.find(a=>a.startsWith('--target='))?.slice(9)||(args.includes('--production')?'production':'local');
const envFile=target==='production'?'.env.vercel':'.env';
Object.assign(process.env,parseEnv(await fs.readFile(new URL('../../backend/'+envFile,import.meta.url),'utf8')));
if(target==='production'){
  if(process.env.DB_DRIVER!=='postgres'||process.env.PGSCHEMA!=='ttnava_stage')throw Error('Unexpected production config');
}else if((process.env.DB_DRIVER||'mysql')!=='mysql'){
  throw Error('Unexpected local config');
}
process.env.PGPOOL_SIZE='1';
const db=await import('../../backend/src/config/db.js');
const oldLessonIds=Array.from({length:10},(_,i)=>`school-math-6-l${String(i+1).padStart(2,'0')}`).concat(Array.from({length:10},(_,i)=>`school-math-7-l${String(i+1).padStart(2,'0')}`));
const oldChapterIds=Array.from({length:10},(_,i)=>`school-math-6-c${String(i+1).padStart(2,'0')}`).concat(Array.from({length:10},(_,i)=>`school-math-7-c${String(i+1).padStart(2,'0')}`));
const ph=n=>Array(n).fill('?').join(',');
try{
  const questionRows=await db.query(`SELECT id FROM questions WHERE topic_id IN (${ph(oldLessonIds.length)})`,oldLessonIds);
  const oldQuestionIds=questionRows.map(r=>r.id);
  if(!oldQuestionIds.length)throw Error('No old questions found; refusing to guess');
  const fks=await db.query(db.dialectSql(
    "SELECT TABLE_NAME table_name,COLUMN_NAME column_name,REFERENCED_TABLE_NAME ref_table,REFERENCED_COLUMN_NAME ref_col FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IN ('school_study_guides','questions','question_options','question_answers','topics','curriculum_lessons','curriculum_chapters')",
    "SELECT tc.table_name, kcu.column_name, ccu.table_name AS ref_table, ccu.column_name AS ref_col FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON tc.constraint_name=kcu.constraint_name AND tc.table_schema=kcu.table_schema JOIN information_schema.constraint_column_usage ccu ON ccu.constraint_name=tc.constraint_name AND ccu.table_schema=tc.table_schema WHERE tc.constraint_type='FOREIGN KEY' AND ccu.table_name IN ('school_study_guides','questions','question_options','question_answers','topics','curriculum_lessons','curriculum_chapters')"
  ));
  const targetIds={
    school_study_guides:{key:'group_id',ids:oldLessonIds},
    questions:{key:'id',ids:oldQuestionIds},
    topics:{key:'id',ids:oldLessonIds},
    curriculum_lessons:{key:'id',ids:oldLessonIds},
    curriculum_chapters:{key:'id',ids:oldChapterIds},
  };
  const children=[];
  for(const fk of fks){
    if(fk.ref_table===fk.table_name)continue;
    if(fk.table_name==='question_options'||fk.table_name==='question_answers')continue; // handled with questions below
    if(targetIds[fk.table_name])continue; // other target handled explicitly
    const info=targetIds[fk.ref_table];
    if(!info)continue;
    const col=fk.column_name;
    const rows=await db.query(`SELECT * FROM ${fk.table_name} WHERE ${col} IN (${ph(info.ids.length)})`,info.ids);
    children.push({table:fk.table_name,col,ref_table:fk.ref_table,ids:info.ids,count:rows.length,rows});
  }
  const optionRows=await db.query(`SELECT * FROM question_options WHERE question_id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds);
  const answerRows=await db.query(`SELECT * FROM question_answers WHERE question_id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds);
  const lessonRows=await db.query(`SELECT * FROM curriculum_lessons WHERE id IN (${ph(oldLessonIds.length)}) OR chapter_id IN (${ph(oldChapterIds.length)})`, [...oldLessonIds,...oldChapterIds]);
  const topicRows=await db.query(`SELECT * FROM topics WHERE id IN (${ph(oldLessonIds.length)})`,oldLessonIds);
  const chapterRows=await db.query(`SELECT * FROM curriculum_chapters WHERE id IN (${ph(oldChapterIds.length)})`,oldChapterIds);
  const guideRows=await db.query(`SELECT * FROM school_study_guides WHERE group_id IN (${ph(oldLessonIds.length)})`,oldLessonIds);
  const questionFull=await db.query(`SELECT * FROM questions WHERE id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds);
  const summary={
    target,apply,mode:apply?'apply':'dry-run',
    oldGuides:guideRows.length,oldChapters:chapterRows.length,oldTopics:topicRows.length,oldLessons:lessonRows.length,
    oldQuestions:oldQuestionIds.length,oldQuestionOptions:optionRows.length,oldQuestionAnswers:answerRows.length,
    otherDependentRows:children.map(({table,col,ref_table,count})=>({table,col,ref_table,count})),
  };
  console.log(JSON.stringify(summary,null,2));
  const dependentTotal=children.reduce((n,c)=>n+c.count,0);
  if(!apply){console.log('dry-run only; pass --apply to delete');}
  else{
    const backupDir=new URL('../../backend/backups/school-simple/',import.meta.url);
    await fs.mkdir(backupDir,{recursive:true});
    const backup=new URL(new Date().toISOString().replace(/[:.]/gu,'-')+'-'+target+'-old-math67-delete.json',backupDir);
    await fs.writeFile(backup,JSON.stringify({at:new Date().toISOString(),target,summary,
      school_study_guides:guideRows,curriculum_chapters:chapterRows,topics:topicRows,curriculum_lessons:lessonRows,
      questions:questionFull,question_options:optionRows,question_answers:answerRows,
      dependentTables:children.map(c=>({table:c.table,col:c.col,rows:c.rows})),
    },null,2),'utf8');
    await db.withTransaction(async connection=>{
      const run=async(s,p=[])=>(await connection.query(s,p))[0];
      if(db.isPostgres)await run('SET LOCAL lock_timeout=\'10s\'');
      for(const child of children){
        if(child.count)await run(`DELETE FROM ${child.table} WHERE ${child.col} IN (${ph(child.ids.length)})`,child.ids);
      }
      await run(`DELETE FROM question_options WHERE question_id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds);
      await run(`DELETE FROM question_answers WHERE question_id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds);
      await run(`DELETE FROM questions WHERE id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds);
      await run(`DELETE FROM curriculum_lessons WHERE id IN (${ph(oldLessonIds.length)}) OR chapter_id IN (${ph(oldChapterIds.length)})`,[...oldLessonIds,...oldChapterIds]);
      await run(`DELETE FROM topics WHERE id IN (${ph(oldLessonIds.length)})`,oldLessonIds);
      await run(`DELETE FROM school_study_guides WHERE group_id IN (${ph(oldLessonIds.length)})`,oldLessonIds);
      await run(`DELETE FROM curriculum_chapters WHERE id IN (${ph(oldChapterIds.length)})`,oldChapterIds);
    });
    const verify={
      guides:(await db.query(`SELECT COUNT(*) c FROM school_study_guides WHERE group_id IN (${ph(oldLessonIds.length)})`,oldLessonIds))[0].c,
      topics:(await db.query(`SELECT COUNT(*) c FROM topics WHERE id IN (${ph(oldLessonIds.length)})`,oldLessonIds))[0].c,
      chapters:(await db.query(`SELECT COUNT(*) c FROM curriculum_chapters WHERE id IN (${ph(oldChapterIds.length)})`,oldChapterIds))[0].c,
      lessons:(await db.query(`SELECT COUNT(*) c FROM curriculum_lessons WHERE id IN (${ph(oldLessonIds.length)}) OR chapter_id IN (${ph(oldChapterIds.length)})`,[...oldLessonIds,...oldChapterIds]))[0].c,
      questions:(await db.query(`SELECT COUNT(*) c FROM questions WHERE id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds))[0].c,
      options:(await db.query(`SELECT COUNT(*) c FROM question_options WHERE question_id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds))[0].c,
      answers:(await db.query(`SELECT COUNT(*) c FROM question_answers WHERE question_id IN (${ph(oldQuestionIds.length)})`,oldQuestionIds))[0].c,
    };
    console.log(JSON.stringify({deleted:true,backup:backup.pathname.split('/backups/').at(-1),verify},null,2));
    if(Object.values(verify).some(v=>v!==0))process.exitCode=1;
    if(dependentTotal){/* reported in summary */}
  }
}catch(e){console.error(e);process.exitCode=1;}finally{await db.closePool();}
