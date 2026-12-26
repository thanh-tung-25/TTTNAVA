import { randomUUID, createHash } from 'node:crypto';
import mammoth from 'mammoth';
import { query, withTransaction, dialectSql } from '../config/db.js';
import { AppError, badRequest, notFound } from '../utils/errors.js';
import { koreanBooks, koreanLessons } from '../data/korean-curriculum.js';
import {insertLedger} from './ledger-service.js';
import {generatePilot,checkQuestion} from './korean-question-generator.js';

const parseJson=value=>typeof value==='string'?JSON.parse(value):value;
const cleanAnswer=value=>String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');
export function evaluateKoreanAnswer(data,answer){
 const accepted=(data.accepted||[]).map(cleanAnswer),multi=['multi','multiple','multiple_choice','match'].includes(data.type);let correct;
 if(multi){const actual=(Array.isArray(answer)?answer:[answer]).map(cleanAnswer).filter(Boolean),expected=[...accepted].sort();actual.sort();correct=actual.length===expected.length&&actual.every((value,index)=>value===expected[index]);}
 else correct=accepted.includes(cleanAnswer(answer));
 return {correct,explanation:data.explanation||'',correct_answer:(data.accepted||[]).map(String).join(' / ')};
}
const lessonStatuses=['outline','draft','review','published','archived'];
const itemStatuses=['draft','review','pending_review','approved','published','rejected','archived'];
const kinds=['vocabulary','grammar','dialogue','reading','question','writing'];
const itemData=(value,kind)=>{
 if(!value||typeof value!=='object'||Array.isArray(value))throw badRequest('Dữ liệu mục học không hợp lệ.');
 if(kind==='vocabulary'&&(!String(value.korean||'').trim()||!String(value.meaning||'').trim()))throw badRequest('Từ vựng cần có từ tiếng Hàn và nghĩa tiếng Việt.');
 if(kind==='question'){
  if(!String(value.prompt||'').trim()||!Array.isArray(value.accepted)||!value.accepted.length)throw badRequest('Câu hỏi cần đề và đáp án.');
  if(value.type==='match'){if(!Array.isArray(value.pairs)||value.pairs.length!==value.accepted.length||value.pairs.some(pair=>!pair.left||!Array.isArray(pair.options)||!pair.options.length))throw badRequest('Câu nối cần các cặp và lựa chọn hợp lệ.');}
  else if(!['fill','input','short_answer','arrange','written'].includes(value.type)&&(!Array.isArray(value.options)||value.options.length<2))throw badRequest('Câu hỏi trắc nghiệm cần ít nhất hai lựa chọn.');
 }
 return value;
};

export function hangeulCourse(){return {title:'Nhập môn Hangeul',status:'published',lessons:[
 {id:'vowels',title:'Nguyên âm cơ bản và nguyên âm kép',cards:[['ㅏ','a'],['ㅑ','ya'],['ㅓ','eo'],['ㅕ','yeo'],['ㅗ','o'],['ㅛ','yo'],['ㅜ','u'],['ㅠ','yu'],['ㅡ','eu'],['ㅣ','i'],['ㅐ','ae'],['ㅒ','yae'],['ㅔ','e'],['ㅖ','ye'],['ㅘ','wa'],['ㅙ','wae'],['ㅚ','oe/we'],['ㅝ','wo'],['ㅞ','we'],['ㅟ','wi'],['ㅢ','ui']]},
 {id:'consonants',title:'Phụ âm cơ bản, bật hơi và phụ âm kép',cards:[['ㄱ','g/k'],['ㄴ','n'],['ㄷ','d/t'],['ㄹ','r/l'],['ㅁ','m'],['ㅂ','b/p'],['ㅅ','s'],['ㅇ','ng/âm đầu câm'],['ㅈ','j'],['ㅊ','ch bật hơi'],['ㅋ','k bật hơi'],['ㅌ','t bật hơi'],['ㅍ','p bật hơi'],['ㅎ','h'],['ㄲ','kk'],['ㄸ','tt'],['ㅃ','pp'],['ㅆ','ss'],['ㅉ','jj']]},
 {id:'syllables',title:'Cấu tạo âm tiết và quy tắc ghép chữ',cards:[['가','ㄱ + ㅏ'],['고','ㄱ + ㅗ'],['한','ㅎ + ㅏ + ㄴ'],['글','ㄱ + ㅡ + ㄹ']]},
 {id:'batchim',title:'Patchim và quy tắc phát âm',cards:[['받침','Phụ âm cuối âm tiết'],['ㄱ ㅋ ㄲ','Âm cuối thường quy về [k̚]'],['ㄴ','Âm cuối [n]'],['ㄷ ㅅ ㅈ ㅊ ㅌ ㅎ','Âm cuối thường quy về [t̚]'],['ㄹ','Âm cuối [l]'],['ㅁ','Âm cuối [m]'],['ㅂ ㅍ','Âm cuối thường quy về [p̚]'],['한국어','Nối phụ âm cuối sang nguyên âm đầu của âm tiết sau'],['국물','비음화 · thay đổi âm cuối trước phụ âm mũi'],['좋다','ㅎ có thể làm bật hơi phụ âm kế tiếp'],['같이','구개음화 · ㄷ/ㅌ trước 이']]}]};}
export async function hangeulProgress(studentId){const [row]=await query('SELECT completed_sections,updated_at FROM korean_hangeul_progress WHERE student_id=?',[studentId]);return row?{completed_sections:parseJson(row.completed_sections),updated_at:row.updated_at}:{completed_sections:[]};}
export async function hangeulQuestions(){const rows=await query("SELECT id,data FROM korean_items WHERE lesson_id IS NULL AND hangeul_section IS NOT NULL AND kind='question' AND status='published' ORDER BY position,id");return rows.map(row=>{const data=parseJson(row.data);delete data.accepted;delete data.explanation;return {id:row.id,data};});}
export async function checkHangeulAnswer(questionId,answer){const[ row ]=await query("SELECT data FROM korean_items WHERE id=? AND lesson_id IS NULL AND hangeul_section IS NOT NULL AND kind='question' AND status='published'",[questionId]);if(!row)throw notFound('Không tìm thấy câu Hangeul.');return evaluateKoreanAnswer(parseJson(row.data),answer);}
export async function submitHangeulQuiz(studentId,answers){
 if(!answers||typeof answers!=='object'||Array.isArray(answers))throw badRequest('Câu trả lời không hợp lệ.');
 const rows=await query("SELECT id,data FROM korean_items WHERE lesson_id IS NULL AND hangeul_section IS NOT NULL AND kind='question' AND status='published' ORDER BY position,id");if(!rows.length)throw badRequest('Chưa có câu Hangeul được duyệt và xuất bản.');
 const clean=value=>String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');let correct=0;
 const questions=rows.map(row=>{const data=parseJson(row.data),ok=(data.accepted||[]).some(value=>clean(value)===clean(answers[row.id]));if(ok)correct++;return {id:row.id,data};});
 const score=Math.round(correct/questions.length*10000)/100,id=randomUUID();let delta=0;
 await withTransaction(async c=>{const run=async(sql,p=[]) => (await c.query(sql,p))[0];await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[studentId]);const [balance]=await run('SELECT COALESCE(SUM(amount),0) total FROM diamond_ledger WHERE profile_id=?',[studentId]);delta=score===100?3:score>=70?1:Number(balance.total)>=1?-1:0;await run('INSERT INTO korean_hangeul_attempts(id,student_id,answers,snapshot,score,total,correct,diamonds_delta) VALUES (?,?,?,?,?,?,?,?)',[id,studentId,JSON.stringify(answers),JSON.stringify(questions),score,questions.length,correct,delta]);if(delta)await insertLedger(c,{profileId:studentId,amount:delta,reason:score===100?'korean_perfect':score>=70?'korean_complete':'korean_low',refType:'korean_hangeul',refId:id});});
 return {id,score,total:questions.length,correct,diamonds_delta:delta,results:questions.map(({id,data})=>({id,correct:(data.accepted||[]).some(value=>clean(value)===clean(answers[id])),explanation:data.explanation||''}))};
}
export async function saveHangeulProgress(studentId,body){const allowed=new Set(hangeulCourse().lessons.map(item=>item.id));if(!Array.isArray(body?.completed_sections)||body.completed_sections.some(id=>!allowed.has(id)))throw badRequest('Mục Hangeul không hợp lệ.');await query(dialectSql('INSERT INTO korean_hangeul_progress(student_id,completed_sections) VALUES (?,?) ON DUPLICATE KEY UPDATE completed_sections=VALUES(completed_sections),updated_at=CURRENT_TIMESTAMP(3)','INSERT INTO korean_hangeul_progress(student_id,completed_sections) VALUES (?,?) ON CONFLICT(student_id) DO UPDATE SET completed_sections=EXCLUDED.completed_sections,updated_at=CURRENT_TIMESTAMP'),[studentId,JSON.stringify([...new Set(body.completed_sections)])]);return {saved:true};}

export async function catalog(admin=false,level=null){
 const books=await query('SELECT * FROM korean_books ORDER BY position');
 // Keep the full curriculum visible to students. Lesson content remains protected
 // by lesson(), which still only serves published lessons to non-admin users.
 const conditions=['1=1'];if(!admin&&level)conditions.push(`b.level_id=${Number(level)}`);
 let lessons=await query(`SELECT l.*,b.level_id,b.title book_title FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE ${conditions.join(' AND ')} ORDER BY b.position,l.position`);
 if(!books.length&&!lessons.length){return {levels:[{id:1,title:'Sơ cấp'},{id:2,title:'Trung cấp'},{id:3,title:'Cao cấp'}],books:koreanBooks.filter(b=>admin||b.level_id===level),lessons:koreanLessons.filter(r=>admin||r.level===level).map(r=>({id:`ko-b${r.book}-l${String(r.position).padStart(2,'0')}`,book_id:r.book,level_id:r.level,title:r.title+' ('+r.korean+')',position:r.position,status:'outline'})),hangeul:hangeulCourse(),seed_required:true};}
 return {levels:[{id:1,title:'Sơ cấp'},{id:2,title:'Trung cấp'},{id:3,title:'Cao cấp'}],books,lessons,hangeul:hangeulCourse()};
}
export async function lesson(id,admin=false,studentId=null,includeAnswers=false){
 const [row]=await query('SELECT l.*,b.level_id,b.title book_title FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE l.id=?',[id]);
 if(!row||(!admin&&row.status!=='published'))throw notFound('Không tìm thấy bài học.');
 const items=await query(`SELECT id,kind,position,data,status FROM korean_items WHERE lesson_id=? ${admin?'':'AND status=\'published\''} ORDER BY position,id`,[id]);
 const progress=studentId?(await query('SELECT read_items,updated_at FROM korean_progress WHERE student_id=? AND lesson_id=?',[studentId,id]))[0]||null:null;
 return {lesson:row,items:items.map(i=>{const data=parseJson(i.data);if(!admin&&i.kind==='question'){if(!includeAnswers){delete data.accepted;delete data.explanation;}delete data.audio_text;}return {...i,data};}),progress:progress?{...progress,read_items:parseJson(progress.read_items)}:null};
}
export async function saveLesson(id,body){
 if(!lessonStatuses.includes(body?.status))throw badRequest('Trạng thái bài không hợp lệ.');
 const title=String(body.title||'').trim();if(title.length<1||title.length>255)throw badRequest('Tên bài học cần từ 1 đến 255 ký tự.');
 if(body.status==='published'){
  const [ready]=await query(dialectSql("SELECT COUNT(*) total FROM korean_items WHERE lesson_id=? AND status='published' AND (kind<>'question' OR JSON_EXTRACT(data,'$.approved')=true)","SELECT COUNT(*) total FROM korean_items WHERE lesson_id=? AND status='published' AND (kind<>'question' OR data->>'approved'='true')"),[id]);
  if(Number(ready.total)<1)throw badRequest('Cần ít nhất một mục học đã duyệt và xuất bản trước khi xuất bản bài.');
 }
 const result=await query('UPDATE korean_lessons SET title=?,status=? WHERE id=?',[title,body.status,id]);if(!result.affectedRows)throw notFound('Không tìm thấy bài học.');return {id,status:body.status};
}
export async function saveItems(lessonId,body){
 if(!Array.isArray(body?.items)||body.items.length>500)throw badRequest('Danh sách nội dung không hợp lệ.');
 const [target]=await query('SELECT id FROM korean_lessons WHERE id=?',[lessonId]);if(!target)throw notFound();
 const incoming=body.items.map((item,index)=>{if(!kinds.includes(item.kind)||!itemStatuses.includes(item.status||'draft'))throw badRequest('Loại hoặc trạng thái nội dung không hợp lệ.');const data=itemData(item.data,item.kind);if(item.kind==='question'&&item.status==='published'&&data.approved!==true)throw badRequest('Câu hỏi phải được admin duyệt trước khi xuất bản.');return {...item,data,position:index+1};});
 const ids=incoming.filter(i=>i.id).map(i=>i.id);if(new Set(ids).size!==ids.length)throw badRequest('Có ID nội dung bị lặp.');
 return withTransaction(async c=>{const run=async(sql,p=[]) => (await c.query(sql,p))[0];const old=await run('SELECT id FROM korean_items WHERE lesson_id=?',[lessonId]);const oldIds=new Set(old.map(i=>i.id));if(ids.some(id=>!oldIds.has(id)))throw badRequest('Một mục không thuộc bài đang sửa.');
  for(const item of incoming){const itemId=item.id||randomUUID();await run(dialectSql('INSERT INTO korean_items(id,lesson_id,kind,position,data,status) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE kind=VALUES(kind),position=VALUES(position),data=VALUES(data),status=VALUES(status)','INSERT INTO korean_items(id,lesson_id,kind,position,data,status) VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=EXCLUDED.kind,position=EXCLUDED.position,data=EXCLUDED.data,status=EXCLUDED.status'),[itemId,lessonId,item.kind,item.position,JSON.stringify(item.data),item.status||'draft']);item.id=itemId;}
  const remove=[...oldIds].filter(id=>!ids.includes(id));if(remove.length)await run(`UPDATE korean_items SET status='archived' WHERE lesson_id=? AND id IN (${remove.map(()=>'?').join(',')})`,[lessonId,...remove]);return {items:incoming};
 });
}
export async function markProgress(studentId,lessonId,body){
 if(!Array.isArray(body?.read_items)||body.read_items.length>500)throw badRequest('Tiến độ không hợp lệ.');const doc=await lesson(lessonId,false);
 const ids=new Set(doc.items.map(i=>i.id));if(body.read_items.some(id=>!ids.has(id)))throw badRequest('Nội dung tiến độ không thuộc bài đang học.');
 await query(dialectSql('INSERT INTO korean_progress(student_id,lesson_id,read_items) VALUES (?,?,?) ON DUPLICATE KEY UPDATE read_items=VALUES(read_items),updated_at=CURRENT_TIMESTAMP(3)','INSERT INTO korean_progress(student_id,lesson_id,read_items) VALUES (?,?,?) ON CONFLICT(student_id,lesson_id) DO UPDATE SET read_items=EXCLUDED.read_items,updated_at=CURRENT_TIMESTAMP'),[studentId,lessonId,JSON.stringify([...new Set(body.read_items)])]);return {saved:true};
}
export async function review(studentId,itemId,body){
 if(typeof body?.favorite!=='boolean'&&!['new','review','remembered'].includes(body?.memory))throw badRequest('Chọn trạng thái nhớ hoặc yêu thích.');
 const [item]=await query("SELECT id FROM korean_items WHERE id=? AND kind='vocabulary' AND status='published'",[itemId]);if(!item)throw notFound();
 const current=(await query('SELECT * FROM korean_reviews WHERE student_id=? AND item_id=?',[studentId,itemId]))[0];const memory=body.memory||current?.memory||'new',favorite=body.favorite??current?.favorite??false;
 await query(dialectSql('INSERT INTO korean_reviews(student_id,item_id,memory,favorite,review_count) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE memory=VALUES(memory),favorite=VALUES(favorite),review_count=VALUES(review_count),updated_at=CURRENT_TIMESTAMP(3)','INSERT INTO korean_reviews(student_id,item_id,memory,favorite,review_count) VALUES (?,?,?,?,?) ON CONFLICT(student_id,item_id) DO UPDATE SET memory=EXCLUDED.memory,favorite=EXCLUDED.favorite,review_count=EXCLUDED.review_count,updated_at=CURRENT_TIMESTAMP'),[studentId,itemId,memory,Boolean(favorite),(current?.review_count||0)+(body.memory?1:0)]);return {memory,favorite};
}
export async function notebook(studentId,level=1){const rows=await query("SELECT i.id,i.data,r.memory,r.favorite,r.review_count,r.updated_at,l.title lesson_title,b.title book_title FROM korean_reviews r JOIN korean_items i ON i.id=r.item_id JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE r.student_id=? AND b.level_id=? AND i.kind='vocabulary' AND i.status='published' AND l.status='published' ORDER BY r.favorite DESC,r.updated_at DESC",[studentId,level]);return rows.map(row=>({...row,data:parseJson(row.data)}));}
export async function history(studentId,level=1){return query('SELECT a.id,a.lesson_id,l.title lesson_title,a.score,a.correct,a.total,a.diamonds_delta,a.started_at FROM korean_attempts a JOIN korean_lessons l ON l.id=a.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE a.student_id=? AND b.level_id=? ORDER BY a.started_at DESC LIMIT 200',[studentId,level]);}
export async function submitWriting(studentId,itemId,body){const answer=String(body?.answer||'').trim();if(!answer||answer.length>12000)throw badRequest('Bài viết cần có nội dung, tối đa 12.000 ký tự.');const [item]=await query("SELECT i.id FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id WHERE i.id=? AND i.kind='writing' AND i.status='published' AND l.status='published'",[itemId]);if(!item)throw notFound();const id=randomUUID();await query('INSERT INTO korean_writing_submissions(id,student_id,item_id,answer) VALUES (?,?,?,?)',[id,studentId,itemId,answer]);return {id,status:'submitted'};}
export async function writingSubmissions(){return query("SELECT w.id,w.student_id,p.display_name,w.item_id,i.data,l.title lesson_title,w.answer,w.score,w.feedback,w.submitted_at FROM korean_writing_submissions w JOIN profiles p ON p.id=w.student_id JOIN korean_items i ON i.id=w.item_id JOIN korean_lessons l ON l.id=i.lesson_id WHERE w.score IS NULL ORDER BY w.submitted_at LIMIT 300");}
export async function reviewWriting(adminId,id,body){const score=Number(body?.score),feedback=String(body?.feedback||'').trim();if(!Number.isInteger(score)||score<0||score>100||feedback.length>12000)throw badRequest('Điểm phải từ 0 đến 100 và nhận xét tối đa 12.000 ký tự.');const result=await query('UPDATE korean_writing_submissions SET score=?,feedback=?,reviewed_at=CURRENT_TIMESTAMP(3),reviewed_by=? WHERE id=? AND score IS NULL',[score,feedback,adminId,id]);if(!result.affectedRows)throw notFound('Bài viết không tồn tại hoặc đã được chấm.');return {id,score};}
export async function progressSummary(studentId,level=1){
 const [lessons,items,reviews,reads,attempts]=await Promise.all([
  query('SELECT l.id,l.book_id,l.title,l.position,l.status,b.title book_title,b.position book_position FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE b.level_id=? ORDER BY b.position,l.position',[level]),
  query("SELECT i.lesson_id,i.kind,COUNT(*) total FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE b.level_id=? AND i.status='published' GROUP BY i.lesson_id,i.kind",[level]),
  query("SELECT i.lesson_id,COUNT(*) studied,SUM(CASE WHEN r.memory='remembered' THEN 1 ELSE 0 END) remembered FROM korean_reviews r JOIN korean_items i ON i.id=r.item_id JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE r.student_id=? AND b.level_id=? AND i.kind='vocabulary' AND i.status='published' GROUP BY i.lesson_id",[studentId,level]),
  query(dialectSql('SELECT lesson_id,JSON_LENGTH(read_items) read_count FROM korean_progress WHERE student_id=?','SELECT lesson_id,jsonb_array_length(read_items) read_count FROM korean_progress WHERE student_id=?'),[studentId]),
  query('SELECT lesson_id,COUNT(*) attempts FROM korean_attempts WHERE student_id=? GROUP BY lesson_id',[studentId])
 ]);
 const index=(rows,key)=>new Map(rows.map(row=>[row[key],row]));const itemMap=new Map();for(const row of items){const current=itemMap.get(row.lesson_id)||{};current[row.kind]=Number(row.total);itemMap.set(row.lesson_id,current);}const reviewMap=index(reviews,'lesson_id'),readMap=index(reads,'lesson_id'),attemptMap=index(attempts,'lesson_id');let total=0,done=0;
 const result=lessons.map(row=>{const content=itemMap.get(row.id)||{},review=reviewMap.get(row.id)||{},read=readMap.get(row.id)||{},attempt=attemptMap.get(row.id)||{};const totalWords=content.vocabulary||0,studiedWords=Number(review.studied||0),rememberedWords=Number(review.remembered||0),readTotal=(content.grammar||0)+(content.dialogue||0)+(content.reading||0),readDone=Math.min(Number(read.read_count||0),readTotal),lessonTotal=totalWords+readTotal,lessonDone=Math.min(studiedWords,totalWords)+readDone,pct=lessonTotal?Math.floor(lessonDone*100/lessonTotal):null;total+=lessonTotal;done+=lessonDone;return {id:row.id,book_id:row.book_id,book_title:row.book_title,book_position:row.book_position,title:row.title,position:row.position,status:row.status,total_words:totalWords,studied_words:studiedWords,remembered_words:rememberedWords,read_total:readTotal,read_done:readDone,quiz_attempts:Number(attempt.attempts||0),percent:pct};});
 const books=[...new Map(lessons.map(row=>[row.book_id,{id:row.book_id,title:row.book_title,position:row.book_position,lessons:[]}])).values()];for(const item of result)books.find(book=>book.id===item.book_id)?.lessons.push(item);for(const book of books)book.completed=book.lessons.length===15&&book.lessons.every(row=>row.status==='published'&&row.percent===100);
 return {level,books,lessons:result,words:{studied:result.reduce((n,row)=>n+row.studied_words,0),remembered:result.reduce((n,row)=>n+row.remembered_words,0)},overall_percent:total?Math.floor(done*100/total):null};
}
const pilotScope=scope=>scope==='hangeul'?'hangeul':'ko-b1-l01';
function generationCandidates(scope,category){const all=generatePilot(pilotScope(scope));return category==='all'?all:all.filter(item=>item.data.category===category);}
export async function generationBatches(){
 const rows=await query('SELECT * FROM korean_generation_batches ORDER BY created_at DESC LIMIT 100');
 return rows.map(row=>({...row,requested_count:Number(row.requested_count),generated_count:Number(row.generated_count),duplicate_count:Number(row.duplicate_count),cursor_position:Number(row.cursor_position)}));
}
export async function generationBatchItems(id){
 const [batch]=await query('SELECT * FROM korean_generation_batches WHERE id=?',[id]);if(!batch)throw notFound('Không tìm thấy lô biên soạn.');
 const items=await query('SELECT id,kind,position,data,status,hangeul_section FROM korean_items WHERE batch_id=? ORDER BY position,id',[id]);
 return {batch,items:items.map(item=>({...item,data:parseJson(item.data)}))};
}
export async function createGenerationBatch(adminId,body){
 const scope=body?.scope==='hangeul'?'hangeul':body?.scope==='lesson-1'?'lesson':null;
 const category=String(body?.category||'all'),count=Number(body?.count??100);
 if(!scope||!Number.isInteger(count)||count<1||count>100||!['all','vocabulary','grammar','reading','listening','conversation','mixed','hangeul'].includes(category))throw badRequest('Phạm vi, nhóm câu hỏi hoặc số lượng batch không hợp lệ.');
 if(scope==='hangeul'&&category!=='all'&&category!=='hangeul')throw badRequest('Hangeul chỉ hỗ trợ nhóm câu hỏi Hangeul.');
 if(scope==='lesson'&&category==='hangeul')throw badRequest('Bài 1 không hỗ trợ nhóm Hangeul.');
 const available=generationCandidates(scope,category),id=randomUUID(),wanted=Math.min(count,available.length);
 if(scope==='lesson'&&!await query('SELECT id FROM korean_lessons WHERE id=?',['ko-b1-l01']).then(rows=>rows[0]))throw badRequest('Chưa seed danh mục bài 1 (ko-b1-l01).');
 await query('INSERT INTO korean_generation_batches(id,scope_kind,scope_id,category,requested_count,status,created_by) VALUES (?,?,?,?,?,?,?)',[id,scope,scope==='lesson'?'ko-b1-l01':'hangeul',category,count,'queued',adminId]);
 await query('INSERT INTO korean_generation_events(id,batch_id,actor_id,event_type,details) VALUES (?,?,?,?,?)',[randomUUID(),id,adminId,'created',JSON.stringify({scope,category,requested:count,available:available.length})]);
 return continueGenerationBatch(adminId,id);
}
export async function continueGenerationBatch(adminId,id){
 return withTransaction(async c=>{
  const run=async(sql,p=[]) => (await c.query(sql,p))[0];
  const [batch]=await run('SELECT * FROM korean_generation_batches WHERE id=? FOR UPDATE',[id]);if(!batch)throw notFound('Không tìm thấy lô biên soạn.');
  if(['pending_review','approved','published','rejected'].includes(batch.status))return {batch,created:0,done:true};
  const scope=batch.scope_kind==='hangeul'?'hangeul':'lesson',all=generationCandidates(scope,batch.category),start=Number(batch.cursor_position),wanted=Math.min(Number(batch.requested_count),all.length),portion=all.slice(start,Math.min(wanted,start+25));
  let created=0,duplicates=Number(batch.duplicate_count);
  for(const item of portion){const valid=checkQuestion(item);if(!valid.ok)continue;
   const data={...item.data,approved:false};const itemId=randomUUID();
   const inserted=await run(dialectSql('INSERT IGNORE INTO korean_items(id,lesson_id,kind,position,data,status,hangeul_section,scope_key,content_hash,batch_id) VALUES (?,?,?,?,?,?,?,?,?,?)','INSERT INTO korean_items(id,lesson_id,kind,position,data,status,hangeul_section,scope_key,content_hash,batch_id) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(scope_key,content_hash) DO NOTHING'),[itemId,scope==='lesson'?'ko-b1-l01':null,item.kind,item.position,JSON.stringify(data),'pending_review',item.hangeul_section||null,scope==='lesson'?'ko-b1-l01':'hangeul',item.hash,id]);
   if(Number(inserted.affectedRows||0))created++;else duplicates++;
  }
  const cursor=Math.min(wanted,start+portion.length),done=cursor>=wanted||portion.length===0;
  const ready=all.filter(item=>checkQuestion(item).ok).length,remainder=Math.max(0,Number(batch.requested_count)-ready);
  const status=done?(remainder>0?'partial':'pending_review'):'queued';
  await run('UPDATE korean_generation_batches SET generated_count=generated_count+?,duplicate_count=?,cursor_position=?,status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',[created,duplicates,cursor,status,id]);
  await run('INSERT INTO korean_generation_events(id,batch_id,actor_id,event_type,details) VALUES (?,?,?,?,?)',[randomUUID(),id,adminId,'batch',JSON.stringify({created,duplicates,cursor,status})]);
  const [updated]=await run('SELECT * FROM korean_generation_batches WHERE id=?',[id]);return {batch:updated,created,done:status==='pending_review'||status==='partial',shortage:remainder};
 });
}
export async function reviewGenerationBatch(adminId,id,action){
 if(!['approve','publish','reject'].includes(action))throw badRequest('Thao tác duyệt batch không hợp lệ.');
 return withTransaction(async c=>{const run=async(sql,p=[]) => (await c.query(sql,p))[0];const [batch]=await run('SELECT * FROM korean_generation_batches WHERE id=? FOR UPDATE',[id]);if(!batch)throw notFound('Không tìm thấy lô biên soạn.');
  const from=action==='approve'||action==='reject'?(batch.status==='partial'?'partial':'pending_review'):'approved';if(batch.status!==from)throw badRequest(`Lô phải ở trạng thái ${from} trước thao tác này.`);
  const to=action==='approve'?'approved':action==='publish'?'published':'rejected';
  if(action==='approve')await run(dialectSql("UPDATE korean_items SET status='approved',data=JSON_SET(data,'$.approved',true) WHERE batch_id=? AND status='pending_review'","UPDATE korean_items SET status='approved',data=jsonb_set(data,'{approved}','true'::jsonb) WHERE batch_id=? AND status='pending_review'"),[id]);
  else await run('UPDATE korean_items SET status=? WHERE batch_id=? AND status=?',[to,id,from]);
  await run('UPDATE korean_generation_batches SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',[to,id]);
  await run('INSERT INTO korean_generation_events(id,batch_id,actor_id,event_type,details) VALUES (?,?,?,?,?)',[randomUUID(),id,adminId,action,JSON.stringify({status:to})]);return {id,status:to};
 });
}
export async function submitQuiz(studentId,lessonId,answers,questionIds=null){
 if(!answers||typeof answers!=='object'||Array.isArray(answers))throw badRequest('Câu trả lời không hợp lệ.');const doc=await lesson(lessonId,false,studentId,true),available=doc.items.filter(i=>i.kind==='question'&&i.data.approved===true);let questions=available;
 if(questionIds!==null){if(!Array.isArray(questionIds)||questionIds.length<1||questionIds.length>20)throw badRequest('Bài luyện cần từ 1 đến 20 câu hỏi.');const wanted=new Set(questionIds.map(String));if(wanted.size!==questionIds.length||[...wanted].some(id=>!available.some(item=>item.id===id)))throw badRequest('Danh sách câu hỏi không hợp lệ.');questions=available.filter(item=>wanted.has(item.id));}
 if(!questions.length)throw badRequest('Bài này chưa có câu hỏi đã duyệt.');let correct=0;const clean=value=>String(value??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');const result=questions.map(item=>{const accepted=(item.data.accepted||[]).map(clean),raw=answers[item.id]??'',multi=['multi','multiple','multiple_choice','match'].includes(item.data.type);let ok;if(multi){const values=(Array.isArray(raw)?raw:[raw]).map(clean).filter(Boolean);const target=[...accepted].sort(),actual=[...values].sort();ok=actual.length===target.length&&actual.every((value,index)=>value===target[index]);}else ok=accepted.includes(clean(raw));if(ok)correct++;return {id:item.id,correct:ok,explanation:item.data.explanation||''};});const id=randomUUID(),score=Math.round(correct/questions.length*10000)/100;
 let delta=0;
 await withTransaction(async c=>{const run=async(sql,p=[]) => (await c.query(sql,p))[0];await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[studentId]);const [balance]=await run('SELECT COALESCE(SUM(amount),0) total FROM diamond_ledger WHERE profile_id=?',[studentId]);delta=score===100?3:score>=70?1:Number(balance.total)>=1?-1:0;await run('INSERT INTO korean_attempts(id,student_id,lesson_id,answers,snapshot,score,total,correct,diamonds_delta,finished_at) VALUES (?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP(3))',[id,studentId,lessonId,JSON.stringify(answers),JSON.stringify(questions),score,questions.length,correct,delta]);if(delta)await insertLedger(c,{profileId:studentId,amount:delta,reason:score===100?'korean_perfect':score>=70?'korean_complete':'korean_low',refType:'korean',refId:id});});return {id,score,total:questions.length,correct,diamonds_delta:delta,results:result};
}
export async function checkQuizAnswer(studentId,lessonId,questionId,answer){const doc=await lesson(lessonId,false,studentId,true),item=doc.items.find(row=>row.id===questionId&&row.kind==='question'&&row.data.approved===true);if(!item)throw notFound('Không tìm thấy câu hỏi đã duyệt.');return evaluateKoreanAnswer(item.data,answer);}
export async function importDocx(lessonId,file){
 if(!file?.buffer)throw badRequest('Chưa nhận được tệp Word.');const [target]=await query('SELECT id FROM korean_lessons WHERE id=?',[lessonId]);if(!target)throw notFound();const sha=createHash('sha256').update(file.buffer).digest('hex');if((await query('SELECT id FROM korean_documents WHERE sha256=?',[sha])).length)throw new AppError(409,'DUPLICATE_DOCUMENT','Tài liệu này đã được tải lên.');
 const buffer=file.buffer;if(buffer.length<22||buffer.readUInt16LE(0)!==0x4b50)throw badRequest('Tệp không phải DOCX hợp lệ.');let end=-1;for(let p=buffer.length-22;p>=Math.max(0,buffer.length-65557);p--)if(buffer.readUInt32LE(p)===0x06054b50){end=p;break;}if(end<0)throw badRequest('Cấu trúc DOCX không hợp lệ.');const entries=buffer.readUInt16LE(end+10);let offset=buffer.readUInt32LE(end+16),total=0;if(entries>2000||offset===0xffffffff)throw badRequest('Tệp Word vượt giới hạn cấu trúc.');for(let index=0;index<entries;index++){if(offset+46>buffer.length||buffer.readUInt32LE(offset)!==0x02014b50)throw badRequest('Cấu trúc DOCX không hợp lệ.');total+=buffer.readUInt32LE(offset+24);if(total>80*1024*1024)throw badRequest('Tệp Word giải nén vượt 80 MB.');offset+=46+buffer.readUInt16LE(offset+28)+buffer.readUInt16LE(offset+30)+buffer.readUInt16LE(offset+32);}
 let extracted;try{const html=(await mammoth.convertToHtml({buffer:file.buffer})).value;extracted=html.replace(/<\/(?:td|th)>/gi,'\t').replace(/<\/(?:tr|p|h[1-6]|li)>/gi,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");}catch{throw badRequest('Không đọc được tệp DOCX. Hãy lưu lại thành tài liệu Word .docx rồi thử lại.');}
 if(!extracted.trim())throw badRequest('Tệp Word không có văn bản để nhập.');const lines=extracted.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),sections={'[TU VUNG]':'vocabulary','[TỪ VỰNG]':'vocabulary','[NGU PHAP]':'grammar','[NGỮ PHÁP]':'grammar','[HOI THOAI]':'dialogue','[HỘI THOẠI]':'dialogue','[BAI DOC]':'reading','[BÀI ĐỌC]':'reading','[CAU HOI]':'question','[CÂU HỎI]':'question'},items=[];let kind='reading';
 for(const line of lines){if(sections[line.toLocaleUpperCase('vi')]){kind=sections[line.toLocaleUpperCase('vi')];continue;}const cells=line.split(/\t|\s*\|\s*/);let data;
  if(kind==='vocabulary'&&cells.length>=3){const [korean,romanization,meaning,part_of_speech='',example='',example_meaning='']=cells;data={korean,romanization,meaning,part_of_speech,example,example_meaning};}
  else if(kind==='question'&&cells.length>=4){const [prompt,options,accepted,explanation='']=cells;data={type:'choice',prompt,options:options.split(';;'),accepted:accepted.split(';;'),explanation,approved:false};}
  else data={text:line};items.push({kind,data,status:'draft'});
 }
 if(!items.length)throw badRequest('Không nhận diện được nội dung. Dùng các mục [TU VUNG], [NGU PHAP], [HOI THOAI], [BAI DOC], [CAU HOI] và xem bản nháp trước khi lưu.');
 return {count:items.length,filename:String(file.originalname||'tai-lieu.docx'),preview:items,notice:'Bản xem trước chưa được lưu hoặc xuất bản. Hãy sửa nội dung rồi chọn Lưu nháp.'};
}
export async function stats(){const [progress,attempts]=await Promise.all([query(`SELECT p.student_id,pr.display_name,b.level_id,l.book_id,l.title lesson_title,COUNT(DISTINCT i.id) studied_items,MAX(p.updated_at) updated_at FROM korean_progress p JOIN korean_lessons l ON l.id=p.lesson_id JOIN korean_books b ON b.id=l.book_id JOIN profiles pr ON pr.id=p.student_id LEFT JOIN korean_items i ON i.lesson_id=l.id AND i.status='published' GROUP BY p.student_id,pr.display_name,b.level_id,l.book_id,l.title ORDER BY MAX(p.updated_at) DESC`),query('SELECT a.id,a.student_id,p.display_name,a.lesson_id,l.title lesson_title,a.score,a.correct,a.total,a.diamonds_delta,a.started_at FROM korean_attempts a JOIN profiles p ON p.id=a.student_id JOIN korean_lessons l ON l.id=a.lesson_id ORDER BY a.started_at DESC LIMIT 500')]);return {progress,attempts};}
