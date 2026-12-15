import { randomUUID, createHash, randomInt } from 'node:crypto';
import { z } from 'zod';
import { query, withTransaction, dialectSql } from '../config/db.js';
import { badRequest, AppError, notFound } from '../utils/errors.js';
import { json, one, getSet, getItems, publicItem, catalog,assignedSpeakingItems } from '../repositories/chinese.js';
import { parse, lessonSchema, setSchema, testSchema, issues, normalizeAnswer } from '../validators/chinese.js';
import { extractChinese } from './chinese-import.js';
import { archiveFile, readArchive, DOCX_MIME } from './private-storage.js';
import {publishedActivitiesForSet} from './chinese-activities.js';
import {reviewedQuestions,sequentialQuestions,journeyProgress} from './chinese-quiz-plan.js';
import {compatibleQuiz,currentQuizProgress,attemptsForSet} from './chinese-quiz-state.js';
import {studentVisibleCondition} from '../utils/student-visibility.js';
import {mixStudy,shuffleStudy} from '../../../frontend/assets/js/chinese-study-variety.js';
import {vnDateKey,vnRange} from '../utils/time.js';
import {insertLedger} from './ledger-service.js';
import {requireCourse} from './course-service.js';
export { catalog };
const txRun = c => async (sql,p=[]) => (await c.query(sql,p))[0];
export async function saveLesson(id, body) {
 const d=parse(lessonSchema,body); id ||= randomUUID();
 await query(dialectSql(`INSERT INTO chinese_lessons (id,level_id,title,position,description,image_url,status) VALUES (?,?,?,?,?,?,?)
 ON DUPLICATE KEY UPDATE level_id=VALUES(level_id),title=VALUES(title),position=VALUES(position),description=VALUES(description),image_url=VALUES(image_url),status=VALUES(status)`,
 `INSERT INTO chinese_lessons(id,level_id,title,position,description,image_url,status) VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET level_id=EXCLUDED.level_id,title=EXCLUDED.title,position=EXCLUDED.position,description=EXCLUDED.description,image_url=EXCLUDED.image_url,status=EXCLUDED.status`),[id,d.level_id,d.title,d.position,d.description,d.image_url,d.status]); return {id};
}
export async function importWord(body,file) {
 const destination=parse(z.enum(['general','vocabulary','question','reading','speaking']).default('general'),body.destination);
 const lesson=await one('SELECT * FROM chinese_lessons WHERE id=?',[body.lesson_id]);
 if (Number(body.level_id)!==lesson.level_id) throw badRequest('Bài không thuộc HSK đã chọn');
 const title=parse(z.string().trim().min(1).max(255),body.title);
 const sha=createHash('sha256').update(file.buffer).digest('hex');
 const duplicates=await query('SELECT id,filename FROM chinese_documents WHERE sha256=?',[sha]);
 if (duplicates.length && body.allow_duplicate!=='true') throw new AppError(409,'DUPLICATE_DOCUMENT','Tệp đã được nhập. Chọn tạo bộ mới hoặc hủy.',duplicates);
 const extracted=await extractChinese(file.buffer,{destination}), id=randomUUID(), doc=randomUUID();
 const allowed={vocabulary:['vocabulary','unknown'],question:['question','unknown'],reading:['grammar','reading','dialogue','unknown']}[destination];
 if(allowed&&extracted.items.some(i=>!allowed.includes(i.kind)))throw badRequest('Nội dung Word chưa đúng mục đang chọn. Hãy chọn mục phù hợp hoặc nhập tài liệu tổng hợp.');
 await archiveFile('chinese_documents/' + doc, file.buffer, DOCX_MIME, file.originalname);
 // Keep invalid/unrecognized source content for review, rather than silently dropping it.
 await withTransaction(async c => {
  const run=txRun(c);
  await run('INSERT INTO chinese_documents (id,filename,sha256,original,raw_text) VALUES (?,?,?,?,?)',[doc,file.originalname.slice(0,255),sha,file.buffer,extracted.raw]);
  await run('INSERT INTO chinese_sets (id,lesson_id,document_id,title) VALUES (?,?,?,?)',[id,lesson.id,doc,title]);
  for (const [p,i] of extracted.items.entries()) await run('INSERT INTO chinese_items (id,set_id,kind,position,data) VALUES (?,?,?,?,?)',[randomUUID(),id,i.kind,p+1,JSON.stringify(i.data)]);
 }); return {id,destination,warnings:extracted.warnings,issues:issues(extracted.items)};
}
export async function detail(id,admin,user) {
 const set=await getSet(id,admin), items=await getItems(id);
 const progress=admin?[]:await query('SELECT * FROM chinese_progress WHERE student_id=? AND set_id=?',[user,id]);
 const activities=admin?null:await publishedActivitiesForSet(id);
 const assigned=new Set(assignedSpeakingItems(items).map(i=>i.id));
 return {set,activities,items:admin?items:items.filter(i=>i.data.practice!=='speaking'||assigned.has(i.id)).map(publicItem),issues:admin?issues(items):undefined,progress:progress[0]||null};
}
// The learner explicitly flips a study card. Attempt APIs continue to hide uncommitted answers.
export async function studyCard(setId,itemId) {
 await getSet(setId);
 const item=await one("SELECT data FROM chinese_items WHERE id=? AND set_id=? AND kind='question' AND active=1",[itemId,setId]);
 const data=json(item.data);if(!data.approved)throw notFound();
 return {accepted:data.accepted,explanation:data.explanation||''};
}
export async function reparseWord(id,body={}) {
 const set=await getSet(id,true);
 const previous=await getItems(id);
 const inferred=previous.some(i=>i.data.practice==='speaking')&&previous.every(i=>i.data.practice==='speaking'||i.kind==='unknown')?'speaking':'general';
 const destination=parse(z.enum(['general','vocabulary','question','reading','speaking']).default(inferred),body.destination);
 if(!set.document_id)throw badRequest('Bộ không có tài liệu Word nguồn');
 const doc=await one('SELECT original FROM chinese_documents WHERE id=?',[set.document_id]);
 const extracted=await extractChinese(await readArchive('chinese_documents/' + set.document_id, doc.original),{destination});
 return withTransaction(async c=>{
  const run=txRun(c), locked=await one('SELECT status FROM chinese_sets WHERE id=? FOR UPDATE',[id],run);
  if(locked.status!=='draft')throw badRequest('Chỉ phân tích lại bộ đang ở bản nháp');
  const progress=await run('SELECT student_id FROM chinese_progress WHERE set_id=? LIMIT 1',[id]);
  const attempts=await run(dialectSql(`SELECT id FROM chinese_attempts WHERE set_id=? OR JSON_SEARCH(snapshot,'one',?,NULL,'$.items[*].set_id') IS NOT NULL LIMIT 1`,
   `SELECT id FROM chinese_attempts WHERE set_id=? OR EXISTS(SELECT 1 FROM jsonb_array_elements(snapshot->'items') item WHERE item->>'set_id'=?) LIMIT 1`),[id,id]);
  const reviews=await run('SELECT r.item_id FROM chinese_reviews r JOIN chinese_items i ON i.id=r.item_id WHERE i.set_id=? LIMIT 1',[id]);
  if(progress.length||attempts.length||reviews.length)throw badRequest('Bộ đã có lượt học; hãy nhập thành bộ mới để giữ lịch sử');
  await run('UPDATE chinese_items SET active=0 WHERE set_id=?',[id]);
  for(const [p,i]of extracted.items.entries())await run('INSERT INTO chinese_items (id,set_id,kind,position,data) VALUES (?,?,?,?,?)',[randomUUID(),id,i.kind,p+1,JSON.stringify(i.data)]);
  await run("UPDATE chinese_sets SET processing_status='review' WHERE id=?",[id]);
  return {id,count:extracted.items.length,issues:issues(extracted.items)};
 });
}
export async function saveSet(id,body) {
 const d=parse(setSchema,body), errors=issues(d.items);
 for(const i of d.items)if(i.kind==='question'&&i.data.vocabulary_id&&!d.items.some(v=>v.kind==='vocabulary'&&v.id===i.data.vocabulary_id))throw badRequest('Từ vựng liên kết phải thuộc bộ đang mở và chưa bị xóa');
 if(d.status==='published' && errors.length) throw badRequest('Chưa thể xuất bản',errors);
 return withTransaction(async c => {
  const run=txRun(c); await one('SELECT id FROM chinese_sets WHERE id=? FOR UPDATE',[id],run);
  const old=await getItems(id,run), allowed=new Set(old.map(i=>i.id));
  for(const i of d.items) if(i.id && !allowed.has(i.id)) throw badRequest('Mục nội dung không thuộc bộ đang mở');
  if(new Set(d.items.filter(i=>i.id).map(i=>i.id)).size!==d.items.filter(i=>i.id).length) throw badRequest('ID nội dung trùng');
  await run('UPDATE chinese_sets SET title=?,status=?,processing_status=? WHERE id=?',[d.title,d.status,errors.length?'review':'ready',id]);
  if(d.speaking_settings!==undefined)await run('UPDATE chinese_sets SET speaking_settings=? WHERE id=?',[d.speaking_settings===null?null:JSON.stringify(d.speaking_settings),id]);
  await run('UPDATE chinese_items SET active=0 WHERE set_id=?',[id]);
  for(const [p,i] of d.items.entries()) await run(dialectSql(`INSERT INTO chinese_items (id,set_id,kind,position,data) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE kind=VALUES(kind),position=VALUES(position),data=VALUES(data),active=1`,
   `INSERT INTO chinese_items(id,set_id,kind,position,data) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=EXCLUDED.kind,position=EXCLUDED.position,data=EXCLUDED.data,active=1`),[i.id||randomUUID(),id,i.kind,p+1,JSON.stringify(i.data)]);
  return {id,issues:errors};
 });
}
export async function review(user,itemId,body) {
 const d=parse(z.object({event_id:z.string().uuid(),memory:z.enum(['new','review','remembered']).optional(),favorite:z.boolean().optional()}),body);
 return withTransaction(async c=>{
  const run=txRun(c), item=await one("SELECT * FROM chinese_items WHERE id=? AND kind='vocabulary' AND active=1",[itemId],run);
  await getSet(item.set_id,false,run);
  await run(dialectSql('INSERT INTO chinese_reviews (student_id,item_id) VALUES (?,?) ON DUPLICATE KEY UPDATE student_id=VALUES(student_id)',
   'INSERT INTO chinese_reviews(student_id,item_id) VALUES (?,?) ON CONFLICT(student_id,item_id) DO NOTHING'),[user,itemId]);
  const r=await one('SELECT * FROM chinese_reviews WHERE student_id=? AND item_id=? FOR UPDATE',[user,itemId],run);
  const event=await run(dialectSql('INSERT IGNORE INTO chinese_review_events (id,student_id,item_id) VALUES (?,?,?)',
   'INSERT INTO chinese_review_events(id,student_id,item_id) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING'),[d.event_id,user,itemId]);
  if(!event.affectedRows) return r;
  const count=r.review_count+(d.memory?1:0), days=d.memory==='remembered'?Math.min(30,2**Math.min(count,5)):d.memory==='review'?1:0;
  const due=new Date(Date.now()+(days?days*86400000:10*60000));
  await run(`UPDATE chinese_reviews SET memory=?,favorite=?,review_count=?,last_review=?,next_review=?,last_event=? WHERE student_id=? AND item_id=?`,[d.memory??r.memory,d.favorite??r.favorite,count,d.memory?new Date():r.last_review,d.memory?due:r.next_review,d.event_id,user,itemId]);
  return one('SELECT * FROM chinese_reviews WHERE student_id=? AND item_id=?',[user,itemId],run);
 });
}
export async function progress(user,id,body) {
 const d=parse(z.object({last_item:z.string().uuid().nullable(),read_items:z.array(z.string().uuid()).max(1000)}),body);
 await getSet(id); const items=await getItems(id), ids=new Set(items.map(i=>i.id));
 if(d.last_item&&!ids.has(d.last_item) || d.read_items.some(v=>!items.some(i=>i.id===v&&['reading','grammar','dialogue'].includes(i.kind)))) throw badRequest('Nội dung không thuộc bộ');
 await withTransaction(async c=>{
  const run=txRun(c);
  await run(dialectSql(`INSERT INTO chinese_progress (student_id,set_id,last_item,read_items) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE student_id=VALUES(student_id)`,
   `INSERT INTO chinese_progress(student_id,set_id,last_item,read_items) VALUES (?,?,?,?) ON CONFLICT(student_id,set_id) DO NOTHING`),[user,id,d.last_item,'[]']);
  const previous=await one('SELECT read_items FROM chinese_progress WHERE student_id=? AND set_id=? FOR UPDATE',[user,id],run);
  const merged=[...new Set([...json(previous.read_items),...d.read_items])];
  await run('UPDATE chinese_progress SET last_item=?,read_items=?,updated_at=CURRENT_TIMESTAMP(3) WHERE student_id=? AND set_id=?',[d.last_item,JSON.stringify(merged),user,id]);
 });return {saved:true};
}
export async function notebook(user,filters) {
 const rows=await query(`SELECT i.*,s.title set_title,s.lesson_id,l.level_id,r.memory,r.favorite,r.review_count,r.wrong_count,r.next_review FROM chinese_reviews r JOIN chinese_items i ON i.id=r.item_id JOIN chinese_sets s ON s.id=i.set_id JOIN chinese_lessons l ON l.id=s.lesson_id WHERE r.student_id=? AND i.active=1 AND s.status='published' AND l.status='published' ORDER BY r.next_review`,[user]);
 return rows.filter(r=>(!filters.level_id||r.level_id===Number(filters.level_id))&&(!filters.lesson_id||r.lesson_id===filters.lesson_id)&&(!filters.set_id||r.set_id===filters.set_id)&&(!filters.filter||filters.filter==='favorite'&&r.favorite||filters.filter==='new'&&r.memory==='new'||filters.filter==='wrong'&&r.wrong_count>0||filters.filter==='due'&&r.next_review&&new Date(r.next_review)<=new Date())).map(i=>({...i,data:json(i.data)}));
}
export async function saveTest(id,body) {
 const d=parse(testSchema,body); for(const setId of d.set_ids) await getSet(setId,true);
 const all=(await Promise.all(d.set_ids.map(s=>getItems(s)))).flat().filter(i=>i.kind==='question');
 if(d.status==='published' && (!all.length || issues(all).length)) throw badRequest('Bài kiểm tra cần câu hỏi hợp lệ, đã duyệt');
 id ||= randomUUID(); await query(dialectSql(`INSERT INTO chinese_tests (id,title,set_ids,duration_seconds,pass_percent,status,question_count,reward_policy) VALUES (?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title),set_ids=VALUES(set_ids),duration_seconds=VALUES(duration_seconds),pass_percent=VALUES(pass_percent),status=VALUES(status),question_count=VALUES(question_count),reward_policy=VALUES(reward_policy)`,
  `INSERT INTO chinese_tests(id,title,set_ids,duration_seconds,pass_percent,status,question_count,reward_policy) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,set_ids=EXCLUDED.set_ids,duration_seconds=EXCLUDED.duration_seconds,pass_percent=EXCLUDED.pass_percent,status=EXCLUDED.status,question_count=EXCLUDED.question_count,reward_policy=EXCLUDED.reward_policy`),[id,d.title,JSON.stringify([...new Set(d.set_ids)]),d.duration_seconds,d.pass_percent,d.status,d.question_count,d.reward_policy]);return {id};
}
const hsk1TestId=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const hsk1ChoiceQuestion=i=>i.kind==='question'&&i.data.approved&&i.data.type==='choice'&&i.data.options?.length>=2&&i.data.accepted?.some(a=>i.data.options.includes(a))&&!issues([i]).length;
const uniqueHsk1Questions=items=>{const seen=new Set();return items.filter(i=>{const key=JSON.stringify([i.data.prompt,i.data.options,i.data.accepted]);if(seen.has(key))return false;seen.add(key);return true;});};
async function ensureHsk1Tests(){
 const ids=Array.from({length:11},(_,i)=>hsk1TestId(i+1));
 if((await query(`SELECT id FROM chinese_tests WHERE id IN (${ids.map(()=>'?').join(',')})`,ids)).length===11)return;
 const lessons=await query("SELECT id FROM chinese_lessons WHERE level_id=1 AND status='published' ORDER BY position,id LIMIT 10");
 if(lessons.length!==10)return;
 const sets=await query(`SELECT s.id,s.lesson_id FROM chinese_sets s JOIN chinese_lessons l ON l.id=s.lesson_id WHERE s.status='published' AND l.status='published' AND l.level_id=1 ORDER BY l.position,s.position,s.created_at`);
 const lessonIds=new Set(lessons.map(l=>l.id)),sources=sets.filter(s=>lessonIds.has(s.lesson_id));
 if(!sources.length)return;
 const bank=uniqueHsk1Questions((await Promise.all(sources.map(s=>getItems(s.id)))).flat().filter(hsk1ChoiceQuestion));
 if(bank.length<30)return;
 const sourceIds=[...new Set(sources.map(s=>s.id))];
 for(let n=1;n<=11;n++){
  const daily=n===11,title=daily?'HSK1 · Thử thách hằng ngày':`HSK1 · Kiểm tra ${n}`,policy=daily?'daily_3':'record_best';
  await query(dialectSql(
   'INSERT INTO chinese_tests(id,title,set_ids,duration_seconds,pass_percent,status,question_count,reward_policy) VALUES (?,?,?,NULL,70,\'published\',30,?) ON DUPLICATE KEY UPDATE title=VALUES(title),set_ids=VALUES(set_ids),question_count=VALUES(question_count),reward_policy=VALUES(reward_policy),status=VALUES(status)',
   'INSERT INTO chinese_tests(id,title,set_ids,duration_seconds,pass_percent,status,question_count,reward_policy) VALUES (?,?,?,NULL,70,\'published\',30,?) ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,set_ids=EXCLUDED.set_ids,question_count=EXCLUDED.question_count,reward_policy=EXCLUDED.reward_policy,status=EXCLUDED.status'),
   [hsk1TestId(n),title,JSON.stringify(sourceIds),policy]);
 }
}
export async function tests(admin) {
 if(!admin)await ensureHsk1Tests();
 const rows=await query(`SELECT * FROM chinese_tests ${admin?'':"WHERE status='published'"}`);
 for(const row of rows)row.set_ids=json(row.set_ids);
 if(admin)return rows;
 const ids=[...new Set(rows.flatMap(row=>row.set_ids))];if(!ids.length)return [];
 const published=await query(`SELECT s.id FROM chinese_sets s JOIN chinese_lessons l ON l.id=s.lesson_id WHERE s.id IN (${ids.map(()=>'?').join(',')}) AND s.status='published' AND l.status='published'`,ids),available=new Set(published.map(row=>row.id));
 return rows.filter(row=>row.set_ids.every(id=>available.has(id)));
}
export async function start(user,body) {
 const d=parse(z.object({test_id:z.string().uuid().optional(),set_id:z.string().uuid().optional(),count:z.number().int().min(1).max(20).optional(),selection:z.enum(['mixed','sequential','review','write']).default('mixed'),block:z.number().int().min(0).max(100).default(0)}),body);
 if(Boolean(d.test_id)===Boolean(d.set_id)) throw badRequest('Chọn bài kiểm tra hoặc bộ luyện tập');
 if(d.selection==='write'&&(d.test_id||d.count))throw badRequest('Bài gõ nghĩa cần chọn một bài học riêng.');
 if(d.test_id&&d.count)throw badRequest('Không thay đổi số câu của bài kiểm tra');
 if(d.test_id&&d.selection!=='mixed')throw badRequest('Không thay đổi nguồn của bài kiểm tra.');
 if(d.count&&d.count!==20)throw badRequest('Mỗi quiz phải có đúng 20 câu');
 let sources, duration=null, title='Luyện tập', pass=70,questionCount=null,rewardPolicy=null;
 if(d.test_id) { const t=await one("SELECT * FROM chinese_tests WHERE id=? AND status='published'",[d.test_id]); sources=json(t.set_ids);duration=t.duration_seconds;title=t.title;pass=t.pass_percent;questionCount=t.question_count?Number(t.question_count):null;rewardPolicy=t.reward_policy||null; } else sources=[d.set_id];
 const course_ids=[];
 let items=[]; for(const s of sources) {const set=await getSet(s);course_ids.push('hsk-'+set.level_id);items.push(...(await getItems(s)).filter(i=>i.kind==='question'&&i.data.approved));}
 if(d.selection==='write'){
  const words=(await getItems(d.set_id)).filter(i=>i.kind==='vocabulary'&&i.data.hanzi&&i.data.meaning);
  items=words.map((word,index)=>{
   const meaning=String(word.data.meaning).trim(),variants=[meaning,...meaning.split(/[,;，；\/]/u).map(value=>value.replace(/\([^)]*\)/gu,'').trim())].filter(Boolean);
   return {id:randomUUID(),set_id:d.set_id,kind:'question',position:index+1,data:{type:'text',approved:true,prompt:`Chữ Hán “${word.data.hanzi}” có nghĩa tiếng Việt là gì?`,accepted:[...new Set(variants)],explanation:`${word.data.hanzi}${word.data.pinyin?' đọc là '+word.data.pinyin:''}, nghĩa là ${meaning}.`,vocabulary_id:word.id}};
  });
  if(!items.length)throw badRequest('Bài này chưa có từ vựng để luyện gõ nghĩa.');
  items=mixStudy(items,{random:()=>randomInt(0x1000000)/0x1000000});title=`Gõ nghĩa tiếng Việt · ${items.length} từ`;
 }
 const sourceItems=[...items];
 if(questionCount){items=uniqueHsk1Questions(items.filter(hsk1ChoiceQuestion));if(items.length<questionCount)throw badRequest(`Ngân hàng cần ít nhất ${questionCount} câu trắc nghiệm hợp lệ.`);}
 if(!items.length||(!questionCount&&items.length>1000)||issues(items).length) throw badRequest('Chưa đủ câu hỏi hợp lệ');
 if(questionCount){for(let n=items.length-1;n>0;n--){const j=randomInt(n+1);[items[n],items[j]]=[items[j],items[n]];}items=items.slice(0,questionCount);}
 if(d.count){
  if(items.length<20)throw badRequest('Tài liệu chưa đủ 20 câu hỏi để làm quiz. Con có thể học thẻ lật trước.');
  if(d.selection==='sequential')items=sequentialQuestions(items,d.block);
  else if(d.selection==='review'){
   const seen=await reviewedQuestions(user,d.set_id,sourceItems);items=items.filter(i=>seen.has(i.id));
   if(items.length<20)throw badRequest('Cần làm ít nhất 20 câu khác nhau trong bài trước khi ôn 20 câu đã học. Hãy luyện theo phần trước nhé.');
   const wrong=items.filter(i=>!seen.get(i.id).correct),correct=items.filter(i=>seen.get(i.id).correct);
   for(const group of [wrong,correct])for(let n=group.length-1;n>0;n--){const j=randomInt(n+1);[group[n],group[j]]=[group[j],group[n]];}
   items=[...mixStudy(wrong,{random:()=>randomInt(0x1000000)/0x1000000}),...mixStudy(correct,{random:()=>randomInt(0x1000000)/0x1000000})].slice(0,20);
  }else{items=mixStudy(items,{random:()=>randomInt(0x1000000)/0x1000000}).slice(0,d.count);}
  title='Quiz '+items.length+' câu'+(d.selection==='sequential'?' · Chặng '+(d.block+1):d.selection==='review'?' · Ôn câu đã học':'');
 }
 items=items.map(item=>['choice','listening'].includes(item.data.type)?{...item,data:{...item.data,options:shuffleStudy(item.data.options,()=>randomInt(0x1000000)/0x1000000)}}:item);
 let existingId;const id=randomUUID(); await withTransaction(async c=>{
  const run=txRun(c);
  await one('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user],run);
  const completed=d.count?await run('SELECT snapshot,answers,score,finished_at FROM chinese_attempts WHERE student_id=? AND set_id=? AND abandoned_at IS NULL AND finished_at IS NOT NULL ORDER BY started_at DESC LIMIT 1000',[user,d.set_id]):[];
  const blocks=d.count?journeyProgress(sourceItems,completed):[];
  if(d.count&&d.selection==='sequential'&&!blocks[d.block]?.unlocked)throw badRequest('Con hoàn thành chặng trước để mở chặng này nhé.');
  const open=await run(`SELECT * FROM chinese_attempts WHERE student_id=? AND finished_at IS NULL AND abandoned_at IS NULL AND ${d.test_id?'test_id=?':'set_id=? AND test_id IS NULL'} ORDER BY started_at DESC,id DESC`,[user,d.test_id||d.set_id]);
  for(const a of open){
   if(a.ends_at&&new Date(a.ends_at)<=new Date())await finalize(a,run);
   else if(!d.count){if((json(a.snapshot).selection||'mixed')===d.selection){existingId=a.id;break;}}
   else{
    const snapshot=json(a.snapshot),compatible=snapshot.items.length===20&&compatibleQuiz(snapshot,sourceItems)&&(snapshot.selection!=='sequential'||blocks[snapshot.block]?.unlocked);
    if(!compatible){await run('UPDATE chinese_attempts SET abandoned_at=CURRENT_TIMESTAMP(3) WHERE id=?',[a.id]);continue;}
    // A different stage or practice mode must never hijack this selection.
    if((snapshot.selection||'mixed')===d.selection&&(d.selection!=='sequential'||snapshot.block===d.block)){existingId=a.id;break;}
   }
  }
  if(existingId)return;
  const diamonds_policy=rewardPolicy==='record_best'?'hsk1_record':rewardPolicy==='daily_3'?'hsk1_daily':rewardPolicy==='step_10_percent'?'hsk1_steps':d.test_id||d.count===20?'v1':null;
  await run('INSERT INTO chinese_attempts (id,student_id,test_id,set_id,snapshot,answers,ends_at) VALUES (?,?,?,?,?,?,?)',[id,user,d.test_id??null,d.set_id??null,JSON.stringify({title,pass,items,diamonds_policy,selection:d.selection,block:d.block,course_ids:[...new Set(course_ids)]}),JSON.stringify({}),duration?new Date(Date.now()+duration*1000):null]);
  for(const source of sources)await run(dialectSql(`INSERT INTO chinese_progress (student_id,set_id,last_item,read_items) VALUES (?,?,NULL,'[]') ON DUPLICATE KEY UPDATE updated_at=CURRENT_TIMESTAMP(3)`,
   `INSERT INTO chinese_progress(student_id,set_id,last_item,read_items) VALUES (?,?,NULL,'[]') ON CONFLICT(student_id,set_id) DO UPDATE SET updated_at=CURRENT_TIMESTAMP(3)`),[user,source]);
 });return attempt(user,existingId||id);
}
function state(a) {
 const snapshot=json(a.snapshot), answers=json(a.answers), items=snapshot.items.map(i=>{
  const answer=answers[i.id]; return {...publicItem(i),result:answer?.locked||a.finished_at?{...answer,accepted:i.data.accepted,explanation:i.data.explanation}:undefined,selection:answer?.value};
 });
 return {id:a.id,set_id:a.set_id,test_id:a.test_id,title:snapshot.selection==='sequential'?'Quiz '+items.length+' câu · Chặng '+(snapshot.block+1):snapshot.title,selection:snapshot.selection||'mixed',block:snapshot.block||0,started_at:a.started_at,ends_at:a.ends_at,finished_at:a.finished_at,score:a.score,pass_percent:snapshot.pass,diamonds_policy:snapshot.diamonds_policy||null,diamonds_delta:a.diamonds_delta,reward_note:snapshot.reward_note||null,items};
}
async function finalize(a,run) {
 const snap=json(a.snapshot), answers=json(a.answers);
 for(const i of snap.items) { if(!answers[i.id]?.locked) answers[i.id]={value:answers[i.id]?.value??'',locked:true,correct:false}; }
 const score=Math.round(snap.items.filter(i=>answers[i.id].correct).length/snap.items.length*10000)/100;
 let delta=null;
 if(snap.diamonds_policy==='hsk1_record'){
  const correct=snap.items.filter(i=>answers[i.id].correct).length,currentTier=Math.min(10,Math.floor(correct/3));
  const previous=await run('SELECT score FROM chinese_attempts WHERE student_id=? AND test_id=? AND finished_at IS NOT NULL AND id<>?',[a.student_id,a.test_id,a.id]);
  const bestTier=previous.reduce((best,row)=>Math.max(best,Math.min(10,Math.floor(Number(row.score||0)/10))),0);
  delta=Math.max(0,currentTier-bestTier);
  snap.reward_note=delta?'Kỷ lục mới! Kim cương được cộng theo các mốc điểm vừa vượt.':currentTier===0?'Cần đạt ít nhất 10% để nhận kim cương.':'Chưa vượt mốc kỷ lục kim cương của đề này.';
  if(delta)await run('INSERT INTO diamond_ledger (profile_id,amount,reason,ref_type,ref_id) VALUES (?,?,?,?,?)',[a.student_id,delta,score===100?'chinese_perfect':'chinese_complete','chinese',a.id]);
 }else if(snap.diamonds_policy==='hsk1_daily'){
  const history=await run('SELECT started_at,snapshot FROM chinese_attempts WHERE student_id=? AND test_id=? AND finished_at IS NOT NULL AND id<>?',[a.student_id,a.test_id,a.id]);
  const today=vnDateKey(new Date(a.started_at)),dailyCount=history.filter(row=>json(row.snapshot).diamonds_policy==='hsk1_daily'&&vnDateKey(new Date(row.started_at))===today).length;
  const correct=snap.items.filter(i=>answers[i.id].correct).length;
  delta=dailyCount<3?Math.min(10,Math.floor(correct/3)):0;
  snap.reward_note=dailyCount>=3?'Đã hết 3 lượt nhận thưởng hôm nay. Điểm vẫn được lưu.':delta?'Thử thách được tính vào 3 lượt thưởng hôm nay.':'Cần đạt ít nhất 10% để nhận kim cương.';
  if(delta)await run('INSERT INTO diamond_ledger (profile_id,amount,reason,ref_type,ref_id) VALUES (?,?,?,?,?)',[a.student_id,delta,score===100?'chinese_perfect':'chinese_complete','chinese',a.id]);
 }else if(snap.diamonds_policy==='hsk1_steps'){
  const correct=snap.items.filter(i=>answers[i.id].correct).length;
  delta=Math.min(10,Math.floor(correct/3));
  if(delta)await run('INSERT INTO diamond_ledger (profile_id,amount,reason,ref_type,ref_id) VALUES (?,?,?,?,?)',[a.student_id,delta,score===100?'chinese_perfect':'chinese_complete','chinese',a.id]);
 }else if(snap.diamonds_policy==='v1'){
  const balance=(await run('SELECT COALESCE(SUM(amount),0) total FROM diamond_ledger WHERE profile_id=?',[a.student_id]))[0].total;
  delta=score===100?3:score>=70?1:Math.max(0,Number(balance))>=1?-1:0;
  if(delta)await run('INSERT INTO diamond_ledger (profile_id,amount,reason,ref_type,ref_id) VALUES (?,?,?,?,?)',[a.student_id,delta,score===100?'chinese_perfect':score>=70?'chinese_complete':'chinese_low','chinese',a.id]);
 }
 await run('UPDATE chinese_attempts SET snapshot=?,answers=?,score=?,diamonds_delta=?,finished_at=CURRENT_TIMESTAMP(3) WHERE id=?',[JSON.stringify(snap),JSON.stringify(answers),score,delta,a.id]);
 return one('SELECT * FROM chinese_attempts WHERE id=?',[a.id],run);
}
export async function attempt(user,id,action=null,body={}) {
 return withTransaction(async c=>{
  const run=txRun(c);await one('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user],run);
  let a=await one('SELECT * FROM chinese_attempts WHERE id=? AND student_id=? FOR UPDATE',[id,user],run);
  if(a.abandoned_at)throw new AppError(409,'ATTEMPT_CLOSED','Lượt cũ đã được đóng. Con mở Quiz 20 câu từ bài học để bắt đầu.');
  const saved=json(a.snapshot);
  if(!a.finished_at&&!a.test_id&&a.set_id&&saved.items.length===20&&saved.selection!=='write'){
   const current=(await getItems(a.set_id,run)).filter(item=>item.kind==='question'&&item.data.approved),history=await run('SELECT snapshot,answers,score,finished_at FROM chinese_attempts WHERE student_id=? AND set_id=? AND abandoned_at IS NULL AND finished_at IS NOT NULL ORDER BY started_at DESC LIMIT 1000',[user,a.set_id]);
   const blocks=journeyProgress(current,history),valid=compatibleQuiz(saved,current)&&(saved.selection!=='sequential'||blocks[saved.block]?.unlocked);
   if(!valid){if(action)throw new AppError(409,'QUIZ_SOURCE_UPDATED','Bộ câu hỏi đã đổi. Con mở chặng hiện tại để học nhé.',{set_id:a.set_id});return {...state(a),items:[],source_updated:true};}
  }
  if(!a.finished_at&&a.ends_at&&new Date(a.ends_at)<=new Date()) a=await finalize(a,run);
  if(a.finished_at||!action) return state(a);
  if(action==='finish') return state(await finalize(a,run));
  const d=parse(z.object({item_id:z.string().uuid(),value:z.string().max(20000),lock:z.boolean().default(false)}),body);
  const snap=json(a.snapshot), q=snap.items.find(i=>i.id===d.item_id); if(!q) throw notFound();
  const answers=json(a.answers); if(answers[q.id]?.locked) return state(a);
  if(['choice','listening'].includes(q.data.type)&&!q.data.options.includes(d.value)) throw badRequest('Lựa chọn không hợp lệ');
  const correct=q.data.accepted.some(v=>normalizeAnswer(v)===normalizeAnswer(d.value));
  answers[q.id]={value:d.value,locked:d.lock,...(d.lock?{correct}:{})};
  await run('UPDATE chinese_attempts SET answers=? WHERE id=?',[JSON.stringify(answers),id]);a.answers=answers;
  if(d.lock&&!correct&&q.data.vocabulary_id) {
   const v=await run("SELECT id FROM chinese_items WHERE id=? AND set_id=? AND kind='vocabulary'",[q.data.vocabulary_id,q.set_id]);
   if(v.length) await run(dialectSql(`INSERT INTO chinese_reviews (student_id,item_id,memory,wrong_count,next_review) VALUES (?,?,'review',1,CURRENT_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE memory='review',wrong_count=wrong_count+1,next_review=CURRENT_TIMESTAMP(3)`,
    `INSERT INTO chinese_reviews(student_id,item_id,memory,wrong_count,next_review) VALUES (?,?,'review',1,CURRENT_TIMESTAMP(3)) ON CONFLICT(student_id,item_id) DO UPDATE SET memory='review',wrong_count=chinese_reviews.wrong_count+1,next_review=CURRENT_TIMESTAMP(3)`),[user,q.data.vocabulary_id]);
  }
  if(['v1','hsk1_record','hsk1_daily'].includes(json(a.snapshot).diamonds_policy)&&snap.items.every(i=>answers[i.id]?.locked))return state(await finalize(a,run));
  return state(a);
 });
}
async function qualifyingChineseStudyDays(run,user,courseId,weekStart,weekEnd,range){
 const sql=dialectSql(
  `SELECT study_day FROM chinese_daily_study WHERE profile_id=? AND study_day>=? AND study_day<=? AND active_seconds>=600
   UNION SELECT DATE(DATE_ADD(completed_at,INTERVAL 7 HOUR)) FROM study_activity_sessions WHERE profile_id=? AND course_id=? AND completed_at>=? AND completed_at<=?
   UNION SELECT DATE(DATE_ADD(finished_at,INTERVAL 7 HOUR)) FROM chinese_attempts WHERE student_id=? AND finished_at>=? AND finished_at<=? AND abandoned_at IS NULL AND JSON_CONTAINS(snapshot,JSON_QUOTE(?),'$.course_ids')
   UNION SELECT event_day FROM learning_events WHERE profile_id=? AND course_id=? AND event_kind='study_completed' AND event_day>=? AND event_day<=?`,
  `SELECT study_day FROM chinese_daily_study WHERE profile_id=? AND study_day>=? AND study_day<=? AND active_seconds>=600
   UNION SELECT (completed_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date FROM study_activity_sessions WHERE profile_id=? AND course_id=? AND completed_at>=? AND completed_at<=?
   UNION SELECT (finished_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date FROM chinese_attempts WHERE student_id=? AND finished_at>=? AND finished_at<=? AND abandoned_at IS NULL AND EXISTS(SELECT 1 FROM jsonb_array_elements_text(snapshot->'course_ids') AS item(value) WHERE item.value=?)
   UNION SELECT event_day FROM learning_events WHERE profile_id=? AND course_id=? AND event_kind='study_completed' AND event_day>=? AND event_day<=?`);
 const rows=await run(sql,[user,weekStart,weekEnd,user,courseId,range.start,range.end,user,range.start,range.end,courseId,user,courseId,weekStart,weekEnd]);
 return new Set(rows.map(row=>row.study_day instanceof Date?vnDateKey(row.study_day):/^\d{4}-\d{2}-\d{2}$/.test(String(row.study_day))?String(row.study_day):vnDateKey(new Date(row.study_day))));
}
export async function studyTimeProgress(user,courseId='hsk-1'){
 return withTransaction(async c=>{
  const run=txRun(c),now=new Date(),day=vnDateKey(now),range=vnRange('week'),weekStart=vnDateKey(range.start);
  await requireCourse(user,courseId,run);
  const [daily]=await run('SELECT active_seconds FROM chinese_daily_study WHERE profile_id=? AND study_day=?',[user,day]);
  const studyDays=await qualifyingChineseStudyDays(run,user,courseId,weekStart,day,range);
  const dailyClaims=await run("SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN ('studytime:10','studytime:30','studytime:60')",[user,courseId,day]);
  const weekClaims=await run("SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN ('studyweek:5','studyweek:7')",[user,courseId,weekStart]);
  const claimed=new Set(dailyClaims.map(row=>row.task_key)),weeklyClaimed=new Set(weekClaims.map(row=>row.task_key));
  return {daily_seconds:Number(daily?.active_seconds)||0,week_days:studyDays.size,week_start:weekStart,milestones:[{minutes:10,total:1,claimed:claimed.has('studytime:10')},{minutes:30,total:5,claimed:claimed.has('studytime:30')},{minutes:60,total:10,claimed:claimed.has('studytime:60')}],weekly_milestones:[{days:5,total:5,claimed:weeklyClaimed.has('studyweek:5')},{days:7,total:10,claimed:weeklyClaimed.has('studyweek:7')}]};
 });
}
async function awardStudyTimeMilestones(c,run,user,courseId,day,beforeSeconds,seconds,firstPing){
 const milestones=[{minutes:10,seconds:600,total:1},{minutes:30,seconds:1800,total:5},{minutes:60,seconds:3600,total:10}],earned=[],weeklyEarned=[];let weekDays;
 if(firstPing||milestones.some(value=>beforeSeconds<value.seconds&&seconds>=value.seconds)){
  const claims=await run('SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN (\'studytime:10\',\'studytime:30\',\'studytime:60\')',[user,courseId,day]),claimed=new Set(claims.map(row=>row.task_key));
  for(const milestone of milestones){const key=`studytime:${milestone.minutes}`;if(seconds<milestone.seconds||claimed.has(key))continue;
   const claimId=randomUUID(),amount=milestone.total-(milestones.filter(value=>value.minutes<milestone.minutes).at(-1)?.total||0);
   await run('INSERT INTO student_quest_claims(id,profile_id,course_id,claim_day,task_key) VALUES (?,?,?,?,?)',[claimId,user,courseId,day,key]);
   await insertLedger(c,{profileId:user,amount,reason:'quest_reward',refType:'quest',refId:claimId});earned.push({minutes:milestone.minutes,amount});
  }
 }
 const weekStart=vnDateKey(vnRange('week').start);
 if(firstPing||beforeSeconds<600&&seconds>=600){
  const weekClaims=await run('SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN (\'studyweek:5\',\'studyweek:7\')',[user,courseId,weekStart]),weekClaimed=new Set(weekClaims.map(row=>row.task_key));
  weekDays=(await qualifyingChineseStudyDays(run,user,courseId,weekStart,day,vnRange('week'))).size;
  for(const milestone of [{days:5,key:'studyweek:5',amount:5},{days:7,key:'studyweek:7',amount:5}])if(weekDays>=milestone.days&&!weekClaimed.has(milestone.key)){
   const claimId=randomUUID();await run('INSERT INTO student_quest_claims(id,profile_id,course_id,claim_day,task_key) VALUES (?,?,?,?,?)',[claimId,user,courseId,weekStart,milestone.key]);
   await insertLedger(c,{profileId:user,amount:milestone.amount,reason:'quest_reward',refType:'quest',refId:claimId});weeklyEarned.push({days:milestone.days,amount:milestone.amount});
  }
 }
 return {earned_now:[...earned,...weeklyEarned].reduce((sum,item)=>sum+item.amount,0),earned,week_earned:weeklyEarned,...(weekDays===undefined?{}:{week_days:weekDays})};
}
export async function trackActiveTime(user,id,body={}){
 const d=parse(z.object({active:z.boolean()}),body),day=vnDateKey(new Date());
 return withTransaction(async c=>{
  const run=txRun(c);await one('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user],run);
  const a=await one('SELECT * FROM chinese_attempts WHERE id=? AND student_id=? FOR UPDATE',[id,user],run);
  if(a.abandoned_at)throw new AppError(409,'ATTEMPT_CLOSED','Lượt học này đã đóng.');
  if(a.finished_at)return {active_seconds:Number(a.active_seconds)||0,daily_seconds:null,earned_now:0,milestones:[]};
  const firstPing=!a.activity_ping_at,now=new Date(),last=a.activity_ping_at?new Date(a.activity_ping_at):new Date(a.started_at),gap=(now-last)/1000;
  const elapsed=gap>=0&&gap<=25?Math.floor(gap):0;
  await run('UPDATE chinese_attempts SET active_seconds=active_seconds+?,activity_ping_at=? WHERE id=?',[elapsed,d.active?now:null,id]);
  let [daily]=await run('SELECT active_seconds FROM chinese_daily_study WHERE profile_id=? AND study_day=? FOR UPDATE',[user,day]);
  if(!daily){await run('INSERT INTO chinese_daily_study(profile_id,study_day,active_seconds) VALUES (?,?,0)',[user,day]);daily={active_seconds:0};}
  const beforeSeconds=Number(daily.active_seconds)||0;
  if(elapsed){await run('UPDATE chinese_daily_study SET active_seconds=active_seconds+?,updated_at=CURRENT_TIMESTAMP(3) WHERE profile_id=? AND study_day=?',[elapsed,user,day]);daily.active_seconds=beforeSeconds+elapsed;}
  const courseId=json(a.snapshot).course_ids?.[0]||'hsk-1',seconds=Number(daily.active_seconds)||0,rewards=await awardStudyTimeMilestones(c,run,user,courseId,day,beforeSeconds,seconds,firstPing);
  return {active_seconds:Number(a.active_seconds||0)+elapsed,daily_seconds:seconds,...rewards};
 });
}
export async function trackPageActiveTime(user,courseId='hsk-1',body={}){
 const d=parse(z.object({active:z.boolean()}),body),day=vnDateKey(new Date());
 return withTransaction(async c=>{
  const run=txRun(c);await one('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user],run);await requireCourse(user,courseId,run);
  let [daily]=await run('SELECT active_seconds,activity_ping_at FROM chinese_daily_study WHERE profile_id=? AND study_day=? FOR UPDATE',[user,day]);
  const now=new Date(),firstPing=!daily||!daily.activity_ping_at;
  if(!daily){await run('INSERT INTO chinese_daily_study(profile_id,study_day,active_seconds,activity_ping_at) VALUES (?,?,0,?)',[user,day,now]);daily={active_seconds:0,activity_ping_at:now};}
  const last=daily.activity_ping_at?new Date(daily.activity_ping_at):now,gap=(now-last)/1000,elapsed=d.active&&gap>=0&&gap<=25?Math.floor(gap):0,beforeSeconds=Number(daily.active_seconds)||0;
  await run('UPDATE chinese_daily_study SET active_seconds=active_seconds+?,activity_ping_at=?,updated_at=CURRENT_TIMESTAMP(3) WHERE profile_id=? AND study_day=?',[elapsed,now,user,day]);
  const seconds=beforeSeconds+elapsed,rewards=await awardStudyTimeMilestones(c,run,user,courseId,day,beforeSeconds,seconds,firstPing);
  return {active_seconds:seconds,daily_seconds:seconds,...rewards};
 });
}
export async function history(user) {return query('SELECT id,test_id,set_id,started_at,ends_at,finished_at,score,diamonds_delta FROM chinese_attempts WHERE student_id=? AND abandoned_at IS NULL ORDER BY started_at DESC LIMIT 200',[user]);}
export async function stats(filters={},viewer=null) {
 const privacy=studentVisibleCondition(viewer,'u');
 const totals={}; for(const [name,sql] of Object.entries({lessons:'SELECT COUNT(*) n FROM chinese_lessons',sets:'SELECT COUNT(*) n FROM chinese_sets',vocabulary:"SELECT COUNT(*) n FROM chinese_items WHERE active=1 AND kind='vocabulary'",questions:"SELECT COUNT(*) n FROM chinese_items WHERE active=1 AND kind='question'",pending:"SELECT COUNT(*) n FROM chinese_sets WHERE processing_status='review'",attempts:`SELECT COUNT(*) n FROM chinese_attempts a JOIN profiles u ON u.id=a.student_id WHERE ${privacy}`})) totals[name]=(await query(sql))[0].n;
 const where=[privacy],params=[];
 for(const [key,column] of Object.entries({student_id:'p.student_id',level_id:'l.level_id',lesson_id:'l.id',set_id:'s.id'}))if(filters[key]){
  const value=key==='level_id'?Number(filters[key]):filters[key];
  if(key==='level_id'&&(!Number.isInteger(value)||value<1||value>9))throw badRequest('HSK phải từ 1 đến 9');
  where.push(column+'=?');params.push(value);
 }
 const progress=await query(`SELECT p.*,u.display_name,s.title,l.level_id,l.id lesson_id FROM chinese_progress p JOIN profiles u ON u.id=p.student_id JOIN chinese_sets s ON s.id=p.set_id JOIN chinese_lessons l ON l.id=s.lesson_id ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY p.updated_at DESC LIMIT 500`,params);
 const items=(await query('SELECT id,set_id,kind,data FROM chinese_items WHERE active=1')).map(item=>({...item,data:json(item.data)}));
 const reviews=await query(`SELECT r.student_id,r.item_id,r.memory,r.review_count,r.wrong_count FROM chinese_reviews r JOIN profiles u ON u.id=r.student_id WHERE ${privacy}`);
 const attempts=await query(`SELECT a.id,a.set_id,a.student_id,a.snapshot,a.answers,a.score,a.finished_at FROM chinese_attempts a JOIN profiles u ON u.id=a.student_id WHERE ${privacy} AND a.abandoned_at IS NULL ORDER BY a.started_at DESC`);
 for(const p of progress){
  const content=items.filter(i=>i.set_id===p.set_id&&i.kind!=='unknown'&&i.data.practice!=='speaking'), ids=new Set(content.map(i=>i.id));
  const vocabulary=reviews.filter(r=>r.student_id===p.student_id&&ids.has(r.item_id));
  const read=new Set(json(p.read_items)),ownAttempts=attempts.filter(a=>a.student_id===p.student_id),locked=currentQuizProgress(content.filter(i=>i.kind==='question'&&i.data.approved),attemptsForSet(ownAttempts,p.set_id)).locked,scores=[];
  for(const a of ownAttempts){
   if(json(a.snapshot).items.some(i=>i.set_id===p.set_id)&&a.finished_at)scores.push(a.score);
  }
  p.learned_words=vocabulary.filter(r=>r.review_count>0).length;p.remembered_words=vocabulary.filter(r=>r.memory==='remembered').length;
  const completed=content.filter(i=>i.kind==='vocabulary'?vocabulary.some(r=>r.item_id===i.id&&r.review_count>0):i.kind==='question'?locked.has(i.id):read.has(i.id)).length;
  p.percent=content.length?Math.round(completed/content.length*100):0;p.completed=p.percent===100;p.test_scores=scores;
 }
 return {totals,progress};
}
