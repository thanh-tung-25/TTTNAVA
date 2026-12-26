import {randomUUID,randomInt} from 'node:crypto';
import {z} from 'zod';
import {query,withTransaction,dialectSql} from '../config/db.js';
import {badRequest,AppError,notFound} from '../utils/errors.js';
import {vnDateKey,vnRange} from '../utils/time.js';
import {listCourses,requireCourse} from './course-service.js';
import {insertLedger} from './ledger-service.js';
import {mixStudy,shuffleStudy} from '../../../frontend/assets/js/chinese-study-variety.js';
import {currentQuizProgress,sequentialQuestions,attemptsForSet} from './chinese-quiz-state.js';
import {buildChineseLessonProgress} from './chinese-progress-model.js';

export const koreanLevels=[{id:1,title:'Sơ cấp'},{id:2,title:'Trung cấp'},{id:3,title:'Cao cấp'}];
export const json=value=>typeof value==='string'?JSON.parse(value):value;
const txRun=c=>async(sql,p=[])=>(await c.query(sql,p))[0];
const normalize=value=>String(value??'').normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('vi');
export const cleanKorean=normalize;
const multiTypes=['multi','multiple','multiple_choice'];
export const isMultiQuestion=data=>multiTypes.includes(data?.type);
export const isMatchQuestion=data=>data?.type==='match';

function parseList(value){
 if(Array.isArray(value))return value.map(String);
 const text=String(value??'').trim();
 if(!text)return [];
 if(text.startsWith('[')||text.startsWith('{')){try{const parsed=JSON.parse(text);return Array.isArray(parsed)?parsed.map(String):Object.values(parsed).map(String);}catch{}}
 return text.split(/\s*\|\s*/u).map(s=>s.trim()).filter(Boolean);
}
function matchValues(data,value){
 const parsed=value&&typeof value==='object'?value:null;
 if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))return (data.pairs||[]).map(pair=>String(parsed[pair.left]??parsed[pair.left?.trim?.()]??''));
 if(Array.isArray(parsed))return parsed.map(String);
 const text=String(value??'').trim();
 if(text.startsWith('{')){try{const obj=JSON.parse(text);return (data.pairs||[]).map(pair=>String(obj[pair.left]??''));}catch{}}
 if(text.startsWith('[')){try{const arr=JSON.parse(text);return arr.map(String);}catch{}}
 return (data.pairs||[]).map((pair,index)=>{
  const part=text.split(/\s*\|\s*/u)[index]||'';
  const eq=part.indexOf('=');
  return eq>=0?part.slice(eq+1).trim():part.trim();
 });
}
export function koreanAnswerCorrect(data,answer){
 const raw=answer;
 if(isMultiQuestion(data)){
  const expected=(data.accepted||[]).map(normalize).filter(Boolean).sort();
  const actual=parseList(raw).map(normalize).filter(Boolean).sort();
  return expected.length>0&&expected.length===actual.length&&expected.every((v,i)=>v===actual[i]);
 }
 if(isMatchQuestion(data)){
  const expected=(data.accepted||[]).map(normalize).filter(Boolean).sort();
  const actual=matchValues(data,raw).map(normalize).filter(Boolean).sort();
  return expected.length>0&&expected.length===actual.length&&expected.every((v,i)=>v===actual[i]);
 }
 return (data.accepted||[]).some(value=>normalize(value)===normalize(raw));
}

// Map stored Korean content to the Chinese-compatible study view while keeping
// every original Korean field intact (korean, romanization, example_meaning…).
export function koreanData(kind,data){
 const source=json(data)||{};
 if(kind==='vocabulary'){
  return {...source,hanzi:source.korean??source.hanzi??'',pinyin:source.romanization??source.pinyin??''};
 }
 return source;
}
export function mapKoreanItem(row){
 return {...row,set_id:row.set_id??row.lesson_id,active:1,data:koreanData(row.kind,row.data)};
}
export function publicKoreanItem(item){
 if(item.kind!=='question')return item;
 const {accepted,explanation,...data}=item.data;
 return {...item,data:{...data,accepted:undefined,explanation:undefined,approved:data.approved}};
}
export function synthesizeSet(row){
 return {
  id:row.id,lesson_id:row.id,title:row.title,status:row.status||'published',position:row.position,
  level_id:Number(row.level_id),lesson_title:row.title,lesson_status:row.status||'published',
  book_id:row.book_id,book_title:row.book_title,book_position:row.book_position,
  speaking_settings:null,speaking_count:0,activity_count:0,created_at:row.created_at||null,
 };
}
const setSelect=`SELECT l.id,l.book_id,l.title,l.position,l.status,b.level_id,b.title book_title,b.position book_position
 FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id`;
export async function getSet(id,admin=false,run=query){
 const [row]=await run(`${setSelect} WHERE l.id=?`, [id]);
 if(!row||(!admin&&row.status!=='published'))throw notFound('Không tìm thấy bài học.');
 return synthesizeSet(row);
}
export async function getItems(setId,run=query,admin=false){
 const rows=await run(`SELECT i.* FROM korean_items i WHERE i.lesson_id=? ${admin?'':"AND i.status='published'"} ORDER BY i.position,i.id`,[setId]);
 return rows.map(row=>mapKoreanItem({...row,set_id:setId}));
}
export async function detail(id,admin,user){
 const set=await getSet(id,admin),items=await getItems(id,query,admin);
 const progress=admin?[]:await query('SELECT student_id,lesson_id AS set_id,last_item,read_items,updated_at FROM korean_progress WHERE student_id=? AND lesson_id=?',[user,id]);
 return {set,activities:null,items:admin?items:items.map(publicKoreanItem),progress:progress[0]||null};
}
export async function studyCard(setId,itemId){
 await getSet(setId);
 const [item]=await query("SELECT data FROM korean_items WHERE id=? AND lesson_id=? AND kind='question' AND status='published'",[itemId,setId]);
 if(!item)throw notFound();
 const data=json(item.data);if(!data.approved)throw notFound();
 return {accepted:data.accepted,explanation:data.explanation||''};
}
async function levelsFor(user,selected){
 if(selected){
  const course=await requireCourse(user,selected);if(course.kind!=='korean')throw new AppError(403,'COURSE_LOCKED','Khóa học không khớp.');
  return [Number(course.level)];
 }
 return (await listCourses(user)).filter(c=>c.kind==='korean'&&c.unlocked).map(c=>Number(c.level));
}
const placeholders=rows=>rows.map(()=>'?').join(',');
async function koreanItemsForSets(setIds,run=query){
 if(!setIds.length)return [];
 const rows=await run(`SELECT i.*,l.id AS set_id,l.title lesson_title,l.position lesson_position,b.title book_title,b.position book_position,b.level_id
  FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id
  WHERE i.status='published' AND l.status='published' AND l.id IN (${placeholders(setIds)}) ORDER BY i.position,i.id`,setIds);
 return rows.map(row=>({...row,data:koreanData(row.kind,row.data),active:1}));
}
export async function koreanProgressModels(student,{lessons,sets,items=null,activities=[]},run=query){
 const reviews=await run('SELECT * FROM korean_reviews WHERE student_id=?',[student]);
 const progress=await run('SELECT student_id,lesson_id AS set_id,last_item,read_items,updated_at FROM korean_progress WHERE student_id=?',[student]);
 const attempts=await run("SELECT id,student_id,test_id,COALESCE(set_id,lesson_id) AS set_id,snapshot,answers,score,finished_at,started_at,abandoned_at FROM korean_attempts WHERE student_id=?",[student]);
 const studies=await run("SELECT course_id,activity,source_id,unit_key,snapshot,result,created_at,completed_at FROM study_activity_sessions WHERE profile_id=? AND course_id LIKE 'korean-%'",[student]);
 const sourceItems=items||await koreanItemsForSets(sets.map(set=>set.lesson_id),run);
 return lessons.filter(lesson=>lesson.status==='published').map(lesson=>buildChineseLessonProgress({
  lesson,sets,items:sourceItems,activities,reviews,progress,attempts,studies,
  submissions:[],clips:[],chats:[],chatSettings:[],streetSettings:[],streetProgress:[],runs:[],aiAvailable:false,program:'korean',
 }));
}
export async function koreanLessonProgress(student,id){
 const [lesson]=await query('SELECT l.*,b.level_id,b.title book_title FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE l.id=? AND l.status=\'published\'',[id]);
 if(!lesson)throw notFound('Bài học chưa được mở.');
 await requireCourse(student,'korean-'+lesson.level_id);
 return withTransaction(async connection=>{
  const run=txRun(connection),sets=[synthesizeSet(lesson)],items=await koreanItemsForSets([id],run);
  const [model]=await koreanProgressModels(student,{lessons:[lesson],sets,items},run);
  return model;
 });
}
export async function catalogStudent(user,selected){
 const allowed=await levelsFor(user,selected);
 if(!allowed.length)return {levels:[],lessons:[],sets:[],counts:[],reviews:[],progress:[],completion:[],lesson_progress:[]};
 const levels=koreanLevels.filter(level=>allowed.includes(level.id));
 const lessons=await query(`SELECT l.*,b.level_id,b.title book_title,b.position book_position FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id
  WHERE l.status='published' AND b.level_id IN (${placeholders(allowed)}) ORDER BY b.position,l.position,l.id`,allowed);
 const sets=lessons.map(synthesizeSet);
 const counts=await query(`SELECT i.lesson_id AS set_id,i.kind,COUNT(*) total,0 speaking_total,0 speaking_configured,0 speaking_assigned
  FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id
  WHERE i.status='published' AND l.status='published' AND b.level_id IN (${placeholders(allowed)})
  GROUP BY i.lesson_id,i.kind`,allowed).catch(()=>[]);
 counts.forEach(row=>{row.total=Number(row.total);});
 const reviews=await query('SELECT * FROM korean_reviews WHERE student_id=?',[user]);
 const progress=(await query('SELECT student_id,lesson_id AS set_id,last_item,read_items,updated_at FROM korean_progress WHERE student_id=? ORDER BY updated_at DESC',[user]));
 const attempts=await query("SELECT id,student_id,test_id,COALESCE(set_id,lesson_id) AS set_id,snapshot,answers,score,finished_at,started_at,abandoned_at FROM korean_attempts WHERE student_id=? AND abandoned_at IS NULL ORDER BY started_at DESC",[user]);
 const allItems=await koreanItemsForSets(sets.map(set=>set.lesson_id));
 for(const set of sets)set.speaking_count=allItems.filter(item=>item.set_id===set.id&&item.kind==='dialogue'&&String(item.data?.text||'').trim()).length;
 const completion=[];
 for(const set of sets){
  const content=allItems.filter(item=>item.set_id===set.id),quiz=currentQuizProgress(content.filter(item=>item.kind==='question'&&item.data.approved),attemptsForSet(attempts,set.id));
  const reviewed=new Set(reviews.filter(r=>Number(r.review_count)>0).map(r=>r.item_id));
  const read=new Set(progress.flatMap(row=>json(row.read_items)||[]));
  const words=content.filter(item=>item.kind==='vocabulary'&&reviewed.has(item.id)).length;
  const passages=content.filter(item=>['reading','grammar','dialogue'].includes(item.kind)&&read.has(item.id)).length;
  completion.push({set_id:set.id,done:words+passages+quiz.locked.size,words_done:words,read_done:passages,quiz_answered:quiz.locked.size,quiz_completed:quiz.blocks.filter(block=>block.completed).length,quiz_stages:quiz.blocks.length});
 }
 const lesson_progress=await koreanProgressModels(user,{lessons,sets,items:allItems,activities:[]});
 for(const row of completion){const set=sets.find(s=>s.id===row.set_id);row.percent=lesson_progress.find(lesson=>lesson.lessonId===set?.lesson_id||lesson.lessonId===set?.id)?.percent??0;}
 return {levels,lessons,sets,counts,reviews,progress,completion,lesson_progress};
}
export async function review(user,itemId,body){
 const d=z.object({event_id:z.string().uuid().optional(),memory:z.enum(['new','review','remembered']).optional(),favorite:z.boolean().optional()}).parse(body);
 const eventId=d.event_id||randomUUID();
 return withTransaction(async c=>{
  const run=txRun(c);
  const [item]=await run("SELECT i.*,l.status lesson_status,b.level_id FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE i.id=? AND i.kind='vocabulary' AND i.status='published' AND l.status='published'",[itemId]);
  if(!item)throw notFound();
  await requireCourse(user,'korean-'+item.level_id);
  await run(dialectSql('INSERT INTO korean_reviews(student_id,item_id) VALUES (?,?) ON DUPLICATE KEY UPDATE student_id=VALUES(student_id)',
   'INSERT INTO korean_reviews(student_id,item_id) VALUES (?,?) ON CONFLICT(student_id,item_id) DO NOTHING'),[user,itemId]);
  const [r]=await run('SELECT * FROM korean_reviews WHERE student_id=? AND item_id=? FOR UPDATE',[user,itemId]);
  const event=await run(dialectSql('INSERT IGNORE INTO korean_review_events(id,student_id,item_id) VALUES (?,?,?)',
   'INSERT INTO korean_review_events(id,student_id,item_id) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING'),[eventId,user,itemId]);
  if(!event.affectedRows)return r;
  const count=Number(r.review_count)+(d.memory?1:0),days=d.memory==='remembered'?Math.min(30,2**Math.min(count,5)):d.memory==='review'?1:0;
  const due=new Date(Date.now()+(days?days*86400000:10*60000));
  await run('UPDATE korean_reviews SET memory=?,favorite=?,review_count=?,last_review=?,next_review=?,last_event=?,updated_at=CURRENT_TIMESTAMP(3) WHERE student_id=? AND item_id=?',[d.memory??r.memory,d.favorite??r.favorite,count,d.memory?new Date():r.last_review,d.memory?due:r.next_review,eventId,user,itemId]);
  return (await run('SELECT * FROM korean_reviews WHERE student_id=? AND item_id=?',[user,itemId]))[0];
 });
}
export async function progress(user,id,body){
 const d=z.object({last_item:z.string().max(64).nullable(),read_items:z.array(z.string().max(64)).max(1000)}).parse(body);
 await getSet(id);
 const items=await getItems(id),ids=new Set(items.map(i=>i.id));
 if(d.last_item&&!ids.has(d.last_item)||d.read_items.some(v=>!items.some(i=>i.id===v&&['reading','grammar','dialogue'].includes(i.kind))))throw badRequest('Nội dung không thuộc bộ');
 await withTransaction(async c=>{
  const run=txRun(c);
  await run(dialectSql("INSERT INTO korean_progress(student_id,lesson_id,last_item,read_items) VALUES (?,?,?,'[]') ON DUPLICATE KEY UPDATE student_id=VALUES(student_id)",
   "INSERT INTO korean_progress(student_id,lesson_id,last_item,read_items) VALUES (?,?,?,'[]') ON CONFLICT(student_id,lesson_id) DO NOTHING"),[user,id,d.last_item]);
  const [previous]=await run('SELECT read_items FROM korean_progress WHERE student_id=? AND lesson_id=? FOR UPDATE',[user,id]);
  const merged=[...new Set([...(json(previous?.read_items)||[]),...d.read_items])];
  await run('UPDATE korean_progress SET last_item=?,read_items=?,updated_at=CURRENT_TIMESTAMP(3) WHERE student_id=? AND lesson_id=?',[d.last_item,JSON.stringify(merged),user,id]);
 });
 return {saved:true};
}
export async function notebook(user,filters={}){
 const rows=await query(`SELECT i.id,i.kind,i.position,i.data,i.lesson_id AS set_id,i.lesson_id,l.id AS lesson_id_ref,l.title lesson_title,l.position lesson_position,b.level_id,
   r.memory,r.favorite,r.review_count,r.wrong_count,r.next_review,r.updated_at
  FROM korean_reviews r JOIN korean_items i ON i.id=r.item_id
  JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id
  WHERE r.student_id=? AND i.status='published' AND l.status='published' ORDER BY r.next_review`,[user]);
 return rows.filter(r=>(!filters.level_id||Number(r.level_id)===Number(filters.level_id))&&(!filters.lesson_id||r.lesson_id===filters.lesson_id)&&(!filters.set_id||r.set_id===filters.set_id)&&(!filters.filter||filters.filter==='favorite'&&r.favorite||filters.filter==='new'&&r.memory==='new'||filters.filter==='wrong'&&r.wrong_count>0||filters.filter==='due'&&r.next_review&&new Date(r.next_review)<=new Date())).map(row=>({...row,lesson_id:row.lesson_id,data:koreanData(row.kind,row.data)}));
}
export async function dictionary(user,courseId){
 const course=await requireCourse(user,courseId);if(course.kind!=='korean')throw badRequest('Chọn khóa tiếng Hàn để tra từ.');
 const rows=await query(`SELECT i.id,i.data,l.id AS lesson_id,l.title AS lesson_title,i.lesson_id AS set_id,r.favorite
  FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id
  LEFT JOIN korean_reviews r ON r.item_id=i.id AND r.student_id=?
  WHERE i.kind='vocabulary' AND i.status='published' AND l.status='published' AND b.level_id=?
  ORDER BY l.position,i.position,i.id`,[user,course.level]);
 const words=new Map();
 for(const row of rows){
  const data=json(row.data);if(!data.korean||!data.meaning)continue;
  const key=[data.korean,data.romanization||'',data.meaning].map(s=>String(s).normalize('NFC').trim()).join('\0');
  const lesson={id:row.lesson_id,title:row.lesson_title,set_id:row.lesson_id,word_id:row.id};
  if(words.has(key)){const word=words.get(key);word.favorite||=Boolean(Number(row.favorite));if(!word.lessons.some(l=>l.id===lesson.id))word.lessons.push(lesson);continue;}
  words.set(key,{id:row.id,hanzi:data.korean,korean:data.korean,pinyin:data.romanization||'',romanization:data.romanization||'',meaning:data.meaning,example:data.example||'',example_pinyin:'',example_meaning:data.example_meaning||'',favorite:Boolean(Number(row.favorite)),lessons:[lesson]});
 }
 return {course:{id:course.id,title:course.title,level:course.level},count:words.size,words:[...words.values()]};
}
const testId=n=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const validChoiceQuestion=i=>i.kind==='question'&&i.data.approved&&i.data.type==='choice'&&i.data.options?.length>=2&&i.data.accepted?.some(a=>i.data.options.includes(a));
const uniqueQuestions=items=>{const seen=new Set();return items.filter(i=>{const key=JSON.stringify([i.data.prompt,i.data.options,i.data.accepted]);if(seen.has(key))return false;seen.add(key);return true;});};
async function ensureKoreanTests(){
 const ids=Array.from({length:11},(_,i)=>testId(i+1));
 if((await query(`SELECT id FROM korean_tests WHERE id IN (${placeholders(ids)})`,ids)).length===11)return;
 const sets=await query(`SELECT l.id AS id FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE l.status='published' AND b.level_id=1 ORDER BY b.position,l.position,l.id`);
 if(!sets.length)return;
 const items=await koreanItemsForSets(sets.map(s=>s.id));
 const bank=uniqueQuestions(items.filter(validChoiceQuestion));
 if(bank.length<30)return;
 const sourceIds=[...new Set(items.map(item=>item.set_id))];
 for(let n=1;n<=11;n++){
  const daily=n===11,title=daily?'Tiếng Hàn · Thử thách hằng ngày':`Tiếng Hàn · Kiểm tra ${n}`,policy=daily?'daily_3':'record_best';
  await query(dialectSql(
   "INSERT INTO korean_tests(id,title,set_ids,duration_seconds,pass_percent,status,question_count,reward_policy) VALUES (?,?,?,NULL,70,'published',30,?) ON DUPLICATE KEY UPDATE title=VALUES(title),set_ids=VALUES(set_ids),question_count=VALUES(question_count),reward_policy=VALUES(reward_policy),status=VALUES(status)",
   "INSERT INTO korean_tests(id,title,set_ids,duration_seconds,pass_percent,status,question_count,reward_policy) VALUES (?,?,?,NULL,70,'published',30,?) ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,set_ids=EXCLUDED.set_ids,question_count=EXCLUDED.question_count,reward_policy=EXCLUDED.reward_policy,status=EXCLUDED.status"),
   [testId(n),title,JSON.stringify(sourceIds),policy]);
 }
}
export async function tests(admin=false,selected=null,user=null){
 if(!admin)await ensureKoreanTests();
 const rows=await query(`SELECT * FROM korean_tests ${admin?'':"WHERE status='published'"}`);
 for(const row of rows)row.set_ids=json(row.set_ids);
 if(admin)return rows;
 const allowed=user?await levelsFor(user,selected):[1,2,3];
 if(!allowed.length)return [];
 const ids=[...new Set(rows.flatMap(row=>row.set_ids))];
 if(!ids.length)return [];
 const published=await query(`SELECT l.id FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE l.id IN (${placeholders(ids)}) AND l.status='published' AND b.level_id IN (${placeholders(allowed)})`,[...ids,...allowed]);
 const available=new Set(published.map(row=>row.id));
 return rows.filter(row=>row.set_ids.length&&row.set_ids.every(id=>available.has(id)));
}
async function reviewedQuestions(user,setId,questions){
 const rows=await query('SELECT snapshot,answers,finished_at,score FROM korean_attempts WHERE student_id=? AND set_id=? AND test_id IS NULL AND abandoned_at IS NULL ORDER BY started_at DESC LIMIT 1000',[user,setId]);
 return currentQuizProgress(questions,rows).states;
}
export async function quizPlan(user,id){
 await getSet(id);
 const items=await getItems(id),questions=items.filter(i=>i.kind==='question'&&i.data.approved);
 const attempts=await query('SELECT id,snapshot,answers,score,finished_at,ends_at FROM korean_attempts WHERE student_id=? AND set_id=? AND test_id IS NULL AND abandoned_at IS NULL ORDER BY started_at DESC LIMIT 1000',[user,id]);
 const progress=currentQuizProgress(questions,attempts),active=progress.valid.find(a=>!a.finished_at&&(!a.ends_at||new Date(a.ends_at)>new Date()));
 return {total:questions.length,review_count:progress.locked.size,active:active?{id:active.id,selection:json(active.snapshot).selection||'mixed',block:json(active.snapshot).selection==='sequential'?json(active.snapshot).block:null}:null,blocks:progress.blocks.map(block=>{const chosen=sequentialQuestions(questions,block.block);return {...block,from:questions.indexOf(chosen[0])+1,to:questions.indexOf(chosen.at(-1))+1,questions:chosen.map(publicKoreanItem)};})};
}
export async function start(user,body){
 const d=z.object({test_id:z.string().uuid().optional(),set_id:z.string().min(1).max(64).optional(),count:z.coerce.number().int().min(1).max(20).optional(),selection:z.enum(['mixed','sequential','review','write']).default('mixed'),block:z.coerce.number().int().min(0).max(100).default(0)}).parse(body);
 if(Boolean(d.test_id)===Boolean(d.set_id))throw badRequest('Chọn bài kiểm tra hoặc bộ luyện tập');
 if(d.selection==='write'&&(d.test_id||d.count))throw badRequest('Bài gõ nghĩa cần chọn một bài học riêng.');
 if(d.test_id&&d.count)throw badRequest('Không thay đổi số câu của bài kiểm tra');
 if(d.test_id&&d.selection!=='mixed')throw badRequest('Không thay đổi nguồn của bài kiểm tra.');
 if(d.count&&d.count!==20)throw badRequest('Mỗi quiz phải có đúng 20 câu');
 let sources,duration=null,title='Luyện tập',pass=70,questionCount=null,rewardPolicy=null;
 if(d.test_id){
  const [t]=await query("SELECT * FROM korean_tests WHERE id=? AND status='published'",[d.test_id]);if(!t)throw notFound('Không tìm thấy bài kiểm tra.');
  sources=json(t.set_ids);duration=t.duration_seconds;title=t.title;pass=t.pass_percent;questionCount=t.question_count?Number(t.question_count):null;rewardPolicy=t.reward_policy||null;
 }else sources=[d.set_id];
 const course_ids=[];let items=[];
 for(const source of sources){
  const set=await getSet(source);course_ids.push('korean-'+set.level_id);
  items.push(...(await getItems(source)).filter(i=>i.kind==='question'&&i.data.approved));
 }
 if(d.selection==='write'){
  const words=(await getItems(d.set_id)).filter(i=>i.kind==='vocabulary'&&i.data.korean&&i.data.meaning);
  items=words.map((word,index)=>{
   const meaning=String(word.data.meaning).trim(),variants=[meaning,...meaning.split(/[,;，；\/]/u).map(value=>value.replace(/\([^)]*\)/gu,'').trim())].filter(Boolean);
   return {id:randomUUID(),set_id:d.set_id,kind:'question',position:index+1,data:{type:'text',approved:true,prompt:`Từ tiếng Hàn “${word.data.korean}” có nghĩa tiếng Việt là gì?`,accepted:[...new Set(variants)],explanation:`${word.data.korean}${word.data.romanization?' đọc là '+word.data.romanization:''}, nghĩa là ${meaning}.`,vocabulary_id:word.id}};
  });
  if(!items.length)throw badRequest('Bài này chưa có từ vựng để luyện gõ nghĩa.');
  items=mixStudy(items,{random:()=>randomInt(0x1000000)/0x1000000});title=`Gõ nghĩa tiếng Việt · ${items.length} từ`;
 }
 const sourceItems=[...items];
 if(questionCount){items=uniqueQuestions(items.filter(validChoiceQuestion));if(items.length<questionCount)throw badRequest(`Ngân hàng cần ít nhất ${questionCount} câu trắc nghiệm hợp lệ.`);}
 if(!items.length||(!questionCount&&items.length>1000))throw badRequest('Chưa đủ câu hỏi hợp lệ');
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
  }else items=mixStudy(items,{random:()=>randomInt(0x1000000)/0x1000000}).slice(0,d.count);
  title='Quiz '+items.length+' câu'+(d.selection==='sequential'?' · Chặng '+(d.block+1):d.selection==='review'?' · Ôn câu đã học':'');
 }
 items=items.map(item=>['choice','listening'].includes(item.data.type)?{...item,data:{...item.data,options:shuffleStudy(item.data.options,()=>randomInt(0x1000000)/0x1000000)}}:item);
 let existingId;const id=randomUUID();
 await withTransaction(async c=>{
  const run=txRun(c);
  await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user]);
  const completed=d.count?await run('SELECT snapshot,answers,score,finished_at FROM korean_attempts WHERE student_id=? AND set_id=? AND test_id IS NULL AND abandoned_at IS NULL AND finished_at IS NOT NULL ORDER BY started_at DESC LIMIT 1000',[user,d.set_id]):[];
  const {journeyProgress}=await import('./chinese-quiz-state.js');
  const blocks=d.count?journeyProgress(sourceItems,completed):[];
  if(d.count&&d.selection==='sequential'&&!blocks[d.block]?.unlocked)throw badRequest('Con hoàn thành chặng trước để mở chặng này nhé.');
  const open=await run(`SELECT * FROM korean_attempts WHERE student_id=? AND finished_at IS NULL AND abandoned_at IS NULL AND ${d.test_id?'test_id=?':'set_id=? AND test_id IS NULL'} ORDER BY started_at DESC,id DESC`,[user,d.test_id||d.set_id]);
  const {compatibleQuiz}=await import('./chinese-quiz-state.js');
  for(const a of open){
   if(a.ends_at&&new Date(a.ends_at)<=new Date())await finalize(a,run);
   else if(!d.count){if((json(a.snapshot).selection||'mixed')===d.selection){existingId=a.id;break;}}
   else{
    const snapshot=json(a.snapshot),compatible=snapshot.items.length===20&&compatibleQuiz(snapshot,sourceItems)&&(snapshot.selection!=='sequential'||blocks[snapshot.block]?.unlocked);
    if(!compatible){await run('UPDATE korean_attempts SET abandoned_at=CURRENT_TIMESTAMP(3) WHERE id=?',[a.id]);continue;}
    if((snapshot.selection||'mixed')===d.selection&&(d.selection!=='sequential'||snapshot.block===d.block)){existingId=a.id;break;}
   }
  }
  if(existingId)return;
  const diamonds_policy=rewardPolicy==='record_best'?'korean_record':rewardPolicy==='daily_3'?'korean_daily':rewardPolicy==='step_10_percent'?'korean_steps':d.test_id||d.count===20?'v1':null;
  const lessonId=d.set_id||sources[0];
  await run('INSERT INTO korean_attempts(id,student_id,test_id,set_id,lesson_id,snapshot,answers,ends_at) VALUES (?,?,?,?,?,?,?,?)',[id,user,d.test_id??null,d.set_id??null,lessonId,JSON.stringify({title,pass,items,diamonds_policy,selection:d.selection,block:d.block,course_ids:[...new Set(course_ids)]}),JSON.stringify({}),duration?new Date(Date.now()+duration*1000):null]);
  for(const source of sources)await run(dialectSql("INSERT INTO korean_progress(student_id,lesson_id,last_item,read_items) VALUES (?,?,NULL,'[]') ON DUPLICATE KEY UPDATE updated_at=CURRENT_TIMESTAMP(3)",
   "INSERT INTO korean_progress(student_id,lesson_id,last_item,read_items) VALUES (?,?,NULL,'[]') ON CONFLICT(student_id,lesson_id) DO UPDATE SET updated_at=CURRENT_TIMESTAMP(3)"),[user,source]);
 });
 return attempt(user,existingId||id);
}
function state(a){
 const snapshot=json(a.snapshot),answers=json(a.answers);
 const items=(snapshot.items||[]).map(i=>{
  const answer=answers[i.id];
  return {...publicKoreanItem({...i,data:koreanData(i.kind,i.data)}),result:answer?.locked||a.finished_at?{...answer,accepted:i.data.accepted,explanation:i.data.explanation}:undefined,selection:answer?.value};
 });
 return {id:a.id,set_id:a.set_id,test_id:a.test_id,title:snapshot.selection==='sequential'?'Quiz '+items.length+' câu · Chặng '+((snapshot.block||0)+1):snapshot.title,selection:snapshot.selection||'mixed',block:snapshot.block||0,started_at:a.started_at,ends_at:a.ends_at,finished_at:a.finished_at,score:a.score,pass_percent:snapshot.pass,diamonds_policy:snapshot.diamonds_policy||null,diamonds_delta:a.diamonds_delta,reward_note:snapshot.reward_note||null,items};
}
async function finalize(a,run){
 const snap=json(a.snapshot),answers=json(a.answers);
 for(const i of snap.items){if(!answers[i.id]?.locked)answers[i.id]={value:answers[i.id]?.value??'',locked:true,correct:false};}
 const score=snap.items.length?Math.round(snap.items.filter(i=>answers[i.id].correct).length/snap.items.length*10000)/100:0;
 let delta=null;
 const ledger=(amount,reason)=>run(dialectSql('INSERT IGNORE INTO diamond_ledger(profile_id,amount,reason,ref_type,ref_id) VALUES (?,?,?,?,?)','INSERT INTO diamond_ledger(profile_id,amount,reason,ref_type,ref_id) VALUES (?,?,?,?,?) ON CONFLICT(profile_id,reason,ref_type,ref_id) DO NOTHING'),[a.student_id,amount,reason,'korean',a.id]);
 if(snap.diamonds_policy==='korean_record'||snap.diamonds_policy==='hsk1_record'){
  const correct=snap.items.filter(i=>answers[i.id].correct).length,currentTier=Math.min(10,Math.floor(correct/3));
  const previous=await run('SELECT score FROM korean_attempts WHERE student_id=? AND test_id=? AND finished_at IS NOT NULL AND id<>?',[a.student_id,a.test_id,a.id]);
  const bestTier=previous.reduce((best,row)=>Math.max(best,Math.min(10,Math.floor(Number(row.score||0)/10))),0);
  delta=Math.max(0,currentTier-bestTier);
  snap.reward_note=delta?'Kỷ lục mới! Kim cương được cộng theo các mốc điểm vừa vượt.':currentTier===0?'Cần đạt ít nhất 10% để nhận kim cương.':'Chưa vượt mốc kỷ lục kim cương của đề này.';
  if(delta)await ledger(delta,score===100?'korean_perfect':'korean_complete');
 }else if(snap.diamonds_policy==='korean_daily'||snap.diamonds_policy==='hsk1_daily'){
  const history=await run('SELECT started_at,snapshot FROM korean_attempts WHERE student_id=? AND test_id=? AND finished_at IS NOT NULL AND id<>?',[a.student_id,a.test_id,a.id]);
  const today=vnDateKey(new Date(a.started_at)),dailyCount=history.filter(row=>['korean_daily','hsk1_daily'].includes(json(row.snapshot).diamonds_policy)&&vnDateKey(new Date(row.started_at))===today).length;
  const correct=snap.items.filter(i=>answers[i.id].correct).length;
  delta=dailyCount<3?Math.min(10,Math.floor(correct/3)):0;
  snap.reward_note=dailyCount>=3?'Đã hết 3 lượt nhận thưởng hôm nay. Điểm vẫn được lưu.':delta?'Thử thách được tính vào 3 lượt thưởng hôm nay.':'Cần đạt ít nhất 10% để nhận kim cương.';
  if(delta)await ledger(delta,score===100?'korean_perfect':'korean_complete');
 }else if(snap.diamonds_policy==='korean_steps'||snap.diamonds_policy==='hsk1_steps'){
  const correct=snap.items.filter(i=>answers[i.id].correct).length;delta=Math.min(10,Math.floor(correct/3));
  if(delta)await ledger(delta,score===100?'korean_perfect':'korean_complete');
 }else if(snap.diamonds_policy==='v1'){
  const balance=(await run('SELECT COALESCE(SUM(amount),0) total FROM diamond_ledger WHERE profile_id=?',[a.student_id]))[0].total;
  delta=score===100?3:score>=70?1:Math.max(0,Number(balance))>=1?-1:0;
  if(delta)await ledger(delta,score===100?'korean_perfect':score>=70?'korean_complete':'korean_low');
 }
 await run('UPDATE korean_attempts SET snapshot=?,answers=?,score=?,diamonds_delta=?,finished_at=CURRENT_TIMESTAMP(3) WHERE id=?',[JSON.stringify(snap),JSON.stringify(answers),score,delta??0,a.id]);
 return (await run('SELECT * FROM korean_attempts WHERE id=?',[a.id]))[0];
}
export async function attempt(user,id,action=null,body={}){
 return withTransaction(async c=>{
  const run=txRun(c);
  await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user]);
  let [a]=await run('SELECT * FROM korean_attempts WHERE id=? AND student_id=? FOR UPDATE',[id,user]);
  if(!a)throw notFound();
  if(a.abandoned_at)throw new AppError(409,'ATTEMPT_CLOSED','Lượt cũ đã được đóng. Con mở Quiz 20 câu từ bài học để bắt đầu.');
  const saved=json(a.snapshot);
  if(!a.finished_at&&!a.test_id&&a.set_id&&saved.items?.length===20&&saved.selection!=='write'){
   const current=(await getItems(a.set_id,run)).filter(item=>item.kind==='question'&&item.data.approved);
   const history=await run('SELECT snapshot,answers,score,finished_at FROM korean_attempts WHERE student_id=? AND set_id=? AND test_id IS NULL AND abandoned_at IS NULL AND finished_at IS NOT NULL ORDER BY started_at DESC LIMIT 1000',[user,a.set_id]);
   const {journeyProgress,compatibleQuiz}=await import('./chinese-quiz-state.js');
   const blocks=journeyProgress(current,history),valid=compatibleQuiz(saved,current)&&(saved.selection!=='sequential'||blocks[saved.block]?.unlocked);
   if(!valid){if(action)throw new AppError(409,'QUIZ_SOURCE_UPDATED','Bộ câu hỏi đã đổi. Con mở chặng hiện tại để học nhé.',{set_id:a.set_id});return {...state(a),items:[],source_updated:true};}
  }
  if(!a.finished_at&&a.ends_at&&new Date(a.ends_at)<=new Date())a=await finalize(a,run);
  if(a.finished_at||!action)return state(a);
  if(action==='finish')return state(await finalize(a,run));
  const d=z.object({item_id:z.string().uuid(),value:z.union([z.string().max(20000),z.array(z.string().max(2000)).max(100),z.record(z.string(),z.string().max(2000))]),lock:z.boolean().default(false)}).parse(body);
  const snap=json(a.snapshot),q=snap.items.find(i=>i.id===d.item_id);if(!q)throw notFound();
  const answers=json(a.answers);if(answers[q.id]?.locked)return state(a);
  if(['choice','listening'].includes(q.data.type)&&(typeof d.value!=='string'||!q.data.options.includes(d.value)))throw badRequest('Lựa chọn không hợp lệ');
  const correct=koreanAnswerCorrect(q.data,d.value);
  answers[q.id]={value:d.value,locked:d.lock,...(d.lock?{correct}:{})};
  await run('UPDATE korean_attempts SET answers=? WHERE id=?',[JSON.stringify(answers),id]);a.answers=JSON.stringify(answers);
  if(d.lock&&!correct&&q.data.vocabulary_id){
   const v=await run('SELECT id FROM korean_items WHERE id=? AND lesson_id=? AND kind=\'vocabulary\'',[q.data.vocabulary_id,q.set_id]);
   if(v.length)await run(dialectSql("INSERT INTO korean_reviews(student_id,item_id,memory,wrong_count,next_review) VALUES (?,?,'review',1,CURRENT_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE memory='review',wrong_count=wrong_count+1,next_review=CURRENT_TIMESTAMP(3),updated_at=CURRENT_TIMESTAMP(3)",
    "INSERT INTO korean_reviews(student_id,item_id,memory,wrong_count,next_review) VALUES (?,?,'review',1,CURRENT_TIMESTAMP(3)) ON CONFLICT(student_id,item_id) DO UPDATE SET memory='review',wrong_count=korean_reviews.wrong_count+1,next_review=CURRENT_TIMESTAMP(3),updated_at=CURRENT_TIMESTAMP(3)"),[user,q.data.vocabulary_id]);
  }
  if(['v1','korean_record','korean_daily','hsk1_record','hsk1_daily'].includes(json(a.snapshot).diamonds_policy)&&snap.items.every(i=>answers[i.id]?.locked))return state(await finalize(a,run));
  return state(a);
 });
}
async function qualifyingKoreanStudyDays(run,user,courseId,weekStart,weekEnd,range){
 const sql=dialectSql(
  `SELECT study_day FROM korean_daily_study WHERE profile_id=? AND study_day>=? AND study_day<=? AND active_seconds>=600
   UNION SELECT DATE(DATE_ADD(completed_at,INTERVAL 7 HOUR)) FROM study_activity_sessions WHERE profile_id=? AND course_id=? AND completed_at>=? AND completed_at<=?
   UNION SELECT DATE(DATE_ADD(finished_at,INTERVAL 7 HOUR)) FROM korean_attempts WHERE student_id=? AND finished_at>=? AND finished_at<=? AND abandoned_at IS NULL AND JSON_CONTAINS(snapshot,JSON_QUOTE(?),'$.course_ids')
   UNION SELECT event_day FROM learning_events WHERE profile_id=? AND course_id=? AND event_kind='study_completed' AND event_day>=? AND event_day<=?`,
  `SELECT study_day FROM korean_daily_study WHERE profile_id=? AND study_day>=? AND study_day<=? AND active_seconds>=600
   UNION SELECT (completed_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date FROM study_activity_sessions WHERE profile_id=? AND course_id=? AND completed_at>=? AND completed_at<=?
   UNION SELECT (finished_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date FROM korean_attempts WHERE student_id=? AND finished_at>=? AND finished_at<=? AND abandoned_at IS NULL AND EXISTS(SELECT 1 FROM jsonb_array_elements_text(snapshot->'course_ids') AS item(value) WHERE item.value=?)
   UNION SELECT event_day FROM learning_events WHERE profile_id=? AND course_id=? AND event_kind='study_completed' AND event_day>=? AND event_day<=?`);
 const rows=await run(sql,[user,weekStart,weekEnd,user,courseId,range.start,range.end,user,range.start,range.end,courseId,user,courseId,weekStart,weekEnd]);
 return new Set(rows.map(row=>row.study_day instanceof Date?vnDateKey(row.study_day):/^\d{4}-\d{2}-\d{2}$/.test(String(row.study_day))?String(row.study_day):vnDateKey(new Date(row.study_day))));
}
export async function studyTimeProgress(user,courseId='korean-1'){
 return withTransaction(async c=>{
  const run=txRun(c),now=new Date(),day=vnDateKey(now),range=vnRange('week'),weekStart=vnDateKey(range.start);
  await requireCourse(user,courseId,run);
  const [daily]=await run('SELECT active_seconds FROM korean_daily_study WHERE profile_id=? AND study_day=?',[user,day]);
  const studyDays=await qualifyingKoreanStudyDays(run,user,courseId,weekStart,day,range);
  const dailyClaims=await run("SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN ('studytime:10','studytime:30','studytime:60')",[user,courseId,day]);
  const weekClaims=await run("SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN ('studyweek:5','studyweek:7')",[user,courseId,weekStart]);
  const claimed=new Set(dailyClaims.map(row=>row.task_key)),weeklyClaimed=new Set(weekClaims.map(row=>row.task_key));
  return {daily_seconds:Number(daily?.active_seconds)||0,week_days:studyDays.size,week_start:weekStart,milestones:[{minutes:10,total:1,claimed:claimed.has('studytime:10')},{minutes:30,total:5,claimed:claimed.has('studytime:30')},{minutes:60,total:10,claimed:claimed.has('studytime:60')}],weekly_milestones:[{days:5,total:5,claimed:weeklyClaimed.has('studyweek:5')},{days:7,total:10,claimed:weeklyClaimed.has('studyweek:7')}]};
 });
}
async function awardStudyTimeMilestones(c,run,user,courseId,day,beforeSeconds,seconds,firstPing){
 const milestones=[{minutes:10,seconds:600,total:1},{minutes:30,seconds:1800,total:5},{minutes:60,seconds:3600,total:10}],earned=[],weeklyEarned=[];let weekDays;
 if(firstPing||milestones.some(value=>beforeSeconds<value.seconds&&seconds>=value.seconds)){
  const claims=await run("SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN ('studytime:10','studytime:30','studytime:60')",[user,courseId,day]),claimed=new Set(claims.map(row=>row.task_key));
  for(const milestone of milestones){const key=`studytime:${milestone.minutes}`;if(seconds<milestone.seconds||claimed.has(key))continue;
   const claimId=randomUUID(),amount=milestone.total-(milestones.filter(value=>value.minutes<milestone.minutes).at(-1)?.total||0);
   await run('INSERT INTO student_quest_claims(id,profile_id,course_id,claim_day,task_key) VALUES (?,?,?,?,?)',[claimId,user,courseId,day,key]);
   await insertLedger(c,{profileId:user,amount,reason:'quest_reward',refType:'quest',refId:claimId});earned.push({minutes:milestone.minutes,amount});
  }
 }
 const weekStart=vnDateKey(vnRange('week').start);
 if(firstPing||beforeSeconds<600&&seconds>=600){
  const weekClaims=await run("SELECT task_key FROM student_quest_claims WHERE profile_id=? AND course_id=? AND claim_day=? AND task_key IN ('studyweek:5','studyweek:7')",[user,courseId,weekStart]),weekClaimed=new Set(weekClaims.map(row=>row.task_key));
  weekDays=(await qualifyingKoreanStudyDays(run,user,courseId,weekStart,day,vnRange('week'))).size;
  for(const milestone of [{days:5,key:'studyweek:5',amount:5},{days:7,key:'studyweek:7',amount:5}])if(weekDays>=milestone.days&&!weekClaimed.has(milestone.key)){
   const claimId=randomUUID();await run('INSERT INTO student_quest_claims(id,profile_id,course_id,claim_day,task_key) VALUES (?,?,?,?,?)',[claimId,user,courseId,weekStart,milestone.key]);
   await insertLedger(c,{profileId:user,amount:milestone.amount,reason:'quest_reward',refType:'quest',refId:claimId});weeklyEarned.push({days:milestone.days,amount:milestone.amount});
  }
 }
 return {earned_now:[...earned,...weeklyEarned].reduce((sum,item)=>sum+item.amount,0),earned,week_earned:weeklyEarned,...(weekDays===undefined?{}:{week_days:weekDays})};
}
export async function trackActiveTime(user,id,body={}){
 const d=z.object({active:z.boolean()}).parse(body),day=vnDateKey(new Date());
 return withTransaction(async c=>{
  const run=txRun(c);await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user]);
  const [a]=await run('SELECT * FROM korean_attempts WHERE id=? AND student_id=? FOR UPDATE',[id,user]);if(!a)throw notFound();
  if(a.abandoned_at)throw new AppError(409,'ATTEMPT_CLOSED','Lượt học này đã đóng.');
  if(a.finished_at)return {active_seconds:Number(a.active_seconds)||0,daily_seconds:null,earned_now:0,milestones:[]};
  const firstPing=!a.activity_ping_at,now=new Date(),last=a.activity_ping_at?new Date(a.activity_ping_at):new Date(a.started_at),gap=(now-last)/1000;
  const elapsed=gap>=0&&gap<=25?Math.floor(gap):0;
  await run('UPDATE korean_attempts SET active_seconds=active_seconds+?,activity_ping_at=? WHERE id=?',[elapsed,d.active?now:null,id]);
  let [daily]=await run('SELECT active_seconds FROM korean_daily_study WHERE profile_id=? AND study_day=? FOR UPDATE',[user,day]);
  if(!daily){await run('INSERT INTO korean_daily_study(profile_id,study_day,active_seconds) VALUES (?,?,0)',[user,day]);daily={active_seconds:0};}
  const beforeSeconds=Number(daily.active_seconds)||0;
  if(elapsed){await run('UPDATE korean_daily_study SET active_seconds=active_seconds+?,updated_at=CURRENT_TIMESTAMP(3) WHERE profile_id=? AND study_day=?',[elapsed,user,day]);daily.active_seconds=beforeSeconds+elapsed;}
  const courseId=json(a.snapshot).course_ids?.[0]||'korean-1',seconds=Number(daily.active_seconds)||0,rewards=await awardStudyTimeMilestones(c,run,user,courseId,day,beforeSeconds,seconds,firstPing);
  return {active_seconds:Number(a.active_seconds||0)+elapsed,daily_seconds:seconds,...rewards};
 });
}
export async function trackPageActiveTime(user,courseId='korean-1',body={}){
 const d=z.object({active:z.boolean()}).parse(body),day=vnDateKey(new Date());
 return withTransaction(async c=>{
  const run=txRun(c);await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[user]);await requireCourse(user,courseId,run);
  let [daily]=await run('SELECT active_seconds,activity_ping_at FROM korean_daily_study WHERE profile_id=? AND study_day=? FOR UPDATE',[user,day]);
  const now=new Date(),firstPing=!daily||!daily.activity_ping_at;
  if(!daily){await run('INSERT INTO korean_daily_study(profile_id,study_day,active_seconds,activity_ping_at) VALUES (?,?,0,?)',[user,day,now]);daily={active_seconds:0,activity_ping_at:now};}
  const last=daily.activity_ping_at?new Date(daily.activity_ping_at):now,gap=(now-last)/1000,elapsed=d.active&&gap>=0&&gap<=25?Math.floor(gap):0,beforeSeconds=Number(daily.active_seconds)||0;
  await run('UPDATE korean_daily_study SET active_seconds=active_seconds+?,activity_ping_at=?,updated_at=CURRENT_TIMESTAMP(3) WHERE profile_id=? AND study_day=?',[elapsed,now,user,day]);
  const seconds=beforeSeconds+elapsed,rewards=await awardStudyTimeMilestones(c,run,user,courseId,day,beforeSeconds,seconds,firstPing);
  return {active_seconds:seconds,daily_seconds:seconds,...rewards};
 });
}
export async function history(user){
 return query('SELECT id,test_id,set_id,started_at,ends_at,finished_at,score,diamonds_delta FROM korean_attempts WHERE student_id=? AND abandoned_at IS NULL AND (set_id IS NOT NULL OR test_id IS NOT NULL) ORDER BY started_at DESC LIMIT 200',[user]);
}
