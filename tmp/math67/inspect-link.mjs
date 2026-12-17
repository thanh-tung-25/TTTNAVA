import fs from 'node:fs/promises';
import {parseEnv} from 'node:util';
Object.assign(process.env,parseEnv(await fs.readFile(new URL('../../backend/.env.vercel',import.meta.url),'utf8')));
process.env.PGPOOL_SIZE='1';
const db=await import('../../backend/src/config/db.js');
try{
  const link=await db.query("SELECT * FROM school_quiz_links WHERE group_id LIKE 'school-math-6-%' OR group_id LIKE 'school-math-7-%'");
  console.log('LINK',JSON.stringify(link));
  for(const row of link){
    const run=await db.query('SELECT * FROM learning_runs WHERE id=?',[row.run_id]);
    console.log('RUN',JSON.stringify(run).slice(0,1200));
  }
}catch(e){console.error(e);process.exitCode=1;}finally{await db.closePool();}
