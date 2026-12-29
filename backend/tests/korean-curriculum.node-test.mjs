import test from 'node:test';
import assert from 'node:assert/strict';
import {koreanBooks,koreanLessons} from '../src/data/korean-curriculum.js';
import {buildKoreanCourseContent} from '../src/data/korean-course-content.js';
import {koreanTextbookVocabulary} from '../src/data/korean-textbook-vocab.js';
import {hangeulCourse,evaluateKoreanAnswer} from '../src/services/korean.js';

const koreanCourse=buildKoreanCourseContent(koreanLessons);

test('Korean curriculum has six ordered books and 90 lessons, 15 per book',()=>{
 assert.equal(koreanBooks.length,6);
 assert.equal(koreanLessons.length,90);
 for(let book=1;book<=6;book++)assert.equal(koreanLessons.filter(row=>row.book===book).length,15);
 assert.equal(koreanLessons[0].title,'Giới thiệu');
 assert.equal(koreanLessons[89].title,'Tương lai của nhân loại');
});

test('Hangeul introduction covers vowels, consonants, syllable building and batchim',()=>{
 const course=hangeulCourse();
 assert.equal(course.lessons.length,4);
 assert.ok(course.lessons.some(row=>row.cards.some(([letter])=>letter==='ㅢ')));
 assert.ok(course.lessons.some(row=>row.cards.some(([letter])=>letter==='ㅉ')));
 assert.ok(course.lessons.some(row=>row.title.includes('Patchim')));
});

test('Korean quiz checks each answer and returns the correction immediately',()=>{
 const right=evaluateKoreanAnswer({type:'choice',accepted:['학교'],explanation:'Đây là từ trường học.'},'학교');
 const wrong=evaluateKoreanAnswer({type:'choice',accepted:['학교']},'친구');
 const multiple=evaluateKoreanAnswer({type:'multiple_choice',accepted:['학교','친구']},['친구','학교']);
 assert.equal(right.correct,true);assert.equal(right.explanation,'Đây là từ trường học.');
 assert.equal(wrong.correct,false);assert.equal(wrong.correct_answer,'학교');assert.equal(multiple.correct,true);
});

test('Every Korean lesson has at least 20 valid approved choice questions',()=>{
 assert.equal(koreanCourse.length,90);
 for(const lesson of koreanCourse){
  const questions=lesson.entries.filter(entry=>entry.kind==='question');
  const valid=questions.filter(({data})=>data.approved&&data.type==='choice'
   &&Array.isArray(data.options)&&data.options.length>=2
   &&Array.isArray(data.accepted)&&data.accepted.length===1&&data.options.includes(data.accepted[0])
   &&typeof data.prompt==='string'&&data.prompt.trim()&&typeof data.explanation==='string'&&data.explanation.trim()
   &&new Set(data.options.map(option=>String(option).normalize('NFC').trim().toLocaleLowerCase('vi'))).size===data.options.length);
  assert.ok(valid.length>=20,`${lesson.lessonId} has only ${valid.length} valid questions`);
  if(lesson.lessonId.startsWith('ko-b1-l')&&lesson.lessonId!=='ko-b1-l01')assert.ok(valid.length>=176,`${lesson.lessonId} is missing textbook questions`);
 }
});

test('Book 1 lessons include the full textbook vocabulary',()=>{
 const book1=koreanCourse.filter(lesson=>lesson.lessonId.startsWith('ko-b1-l'));
 assert.equal(book1.length,15);
 const normalize=value=>String(value).normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('vi');
 for(const lesson of book1){
  const vocab=lesson.entries.filter(entry=>entry.kind==='vocabulary');
  assert.ok(vocab.length>=45,`${lesson.lessonId} has only ${vocab.length} vocabulary entries`);
  assert.equal(lesson.metadata.vocabulary,vocab.length);
  const keys=vocab.map(entry=>normalize(entry.data.korean));
  assert.equal(new Set(keys).size,keys.length,`${lesson.lessonId} has duplicate vocabulary`);
  for(const word of koreanTextbookVocabulary[lesson.lessonId]){
   assert.ok(keys.includes(normalize(word.korean)),`${lesson.lessonId} is missing ${word.korean}`);
   assert.ok(word.example&&word.example_meaning&&!/[{}]/.test(word.example),`${lesson.lessonId} has an invalid example for ${word.korean}`);
  }
 }
});

const book2=koreanCourse.filter(lesson=>lesson.lessonId.startsWith('ko-b2-l'));
const normalize=value=>String(value).normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('vi');

test('Book 2 has 15 authored lessons in the required order and titles',()=>{
 const rows=koreanLessons.filter(lesson=>lesson.book===2);
 assert.equal(rows.length,15);
 assert.deepEqual(rows.map(lesson=>lesson.title),[
  'Gặp gỡ','Hẹn gặp','Mua sắm (2)','Bệnh viện','Thư tín','Giao thông (2)',
  'Điện thoại (2)','Phim ảnh','Ngày nghỉ','Ngoại hình','Du lịch','Nơi công cộng',
  'Đô thị','Kế hoạch','Cuộc sống tại Hàn Quốc',
 ]);
 assert.deepEqual(rows.map(lesson=>lesson.korean),[
  '만남','약속','물건 사기 (2)','병원','편지','교통 (2)','전화 (2)','영화','휴일',
  '외모','여행','공공장소','도시','계획','한국 생활',
 ]);
 assert.equal(book2.length,15);
 for(const lesson of book2)assert.equal(lesson.metadata.book,2);
});

test('Book 2 lessons contain all authored sections with complete beginner-2 content',()=>{
 const placeholder=/(placeholder|todo|lorem ipsum|đang cập nhật|nội dung mẫu|demo content)/iu;
 for(const lesson of book2){
  const {entries,metadata}=lesson;
  assert.ok(metadata.vocabulary>=25&&metadata.vocabulary<=40,`${lesson.lessonId}: main vocabulary must be 25-40`);
  assert.ok(metadata.extensionVocabulary>=1,`${lesson.lessonId}: extension vocabulary missing`);
  assert.ok(metadata.grammar>=3&&metadata.grammar<=5,`${lesson.lessonId}: grammar must be 3-5`);
  assert.ok(metadata.dialogues>=2&&metadata.listening>=2&&metadata.readings>=2&&metadata.writing>=2,`${lesson.lessonId}: missing sections`);
  assert.ok(metadata.questions>=100,`${lesson.lessonId}: fewer than 100 questions`);
  const rich=entries.filter(entry=>entry.data.rich&&entry.kind==='reading');
  const sections=new Set(rich.map(entry=>entry.data.section));
  for(const section of ['intro','listening','speaking','pronunciation','culture'])assert.ok(sections.has(section),`${lesson.lessonId}: missing ${section}`);
  const grammar=entries.filter(entry=>entry.kind==='grammar');
  assert.equal(grammar.length,metadata.grammar);
  for(const {data} of grammar){
   assert.ok(typeof data.title==='string'&&data.title.trim().length>1,`${lesson.lessonId}: grammar title missing`);
   assert.ok(typeof data.formula==='string'&&data.formula.trim().length>2,`${lesson.lessonId}: grammar formula missing`);
   for(const key of ['meaning','conjugation','usage','conditions','exceptions'])assert.ok(typeof data[key]==='string'&&data[key].trim().length>10,`${lesson.lessonId}: grammar ${key} incomplete`);
   assert.ok(data.examples.length>=2&&data.common_mistakes.length>=2&&data.drills.length>=2,`${lesson.lessonId}: grammar practice incomplete for ${data.title}`);
  }
  const dialogues=entries.filter(entry=>entry.kind==='dialogue');
  assert.ok(dialogues.length>=2);
  for(const {data} of dialogues){
   assert.ok(data.setting&&data.characters.length>=2&&data.turns.length>=7&&data.key_vocabulary.length>=2&&data.key_grammar.length>=2&&data.comprehension_questions.length>=3,`${lesson.lessonId}: dialogue incomplete`);
  }
  const writings=entries.filter(entry=>entry.kind==='writing');
  assert.ok(writings.length>=2);
  for(const {data} of writings){
   assert.ok(data.prompt&&data.guide.length>=3&&data.suggested_vocabulary.length>=3&&data.suggested_grammar.length>=2&&data.sample_answer&&data.sample_translation&&data.rubric.length>=3,`${lesson.lessonId}: writing incomplete`);
  }
  const vocab=entries.filter(entry=>entry.kind==='vocabulary');
  for(const {data} of vocab){
   assert.ok(data.korean&&data.romanization&&data.part_of_speech&&data.meaning&&data.example&&data.example_translation&&data.usage,`${lesson.lessonId}: incomplete vocabulary entry ${data.korean}`);
   assert.ok(!placeholder.test(data.example),`${lesson.lessonId}: placeholder vocabulary example`);
  }
  const vocabKeys=vocab.map(entry=>normalize(entry.data.korean));
  assert.equal(new Set(vocabKeys).size,vocabKeys.length,`${lesson.lessonId}: duplicate vocabulary`);
  const textFields=entries.filter(entry=>entry.kind!=='question').map(entry=>JSON.stringify(entry.data));
  assert.ok(textFields.every(text=>!placeholder.test(text)),`${lesson.lessonId}: placeholder found in authored content`);
 }
});

test('Book 2 question banks are valid, varied, unique and cover all lesson areas',()=>{
 for(const lesson of book2){
  const questions=lesson.entries.filter(entry=>entry.kind==='question').map(entry=>entry.data);
  assert.ok(questions.length>=100,`${lesson.lessonId}: only ${questions.length} questions`);
  const prompts=new Set();
  const categories=new Set();
  const formats=new Set();
  for(const q of questions){
   assert.equal(q.approved,true,`${lesson.lessonId}: unapproved question`);
   assert.equal(q.type,'choice');
   assert.ok(q.prompt?.trim()&&q.explanation?.trim(),`${lesson.lessonId}: blank prompt/explanation`);
   assert.ok(q.skill&&q.difficulty&&Number(q.points)>0,`${lesson.lessonId}: missing question metadata`);
   assert.equal(q.options.length,4,`${lesson.lessonId}: expected 4 options for ${q.prompt}`);
   const keys=q.options.map(normalize);
   assert.equal(new Set(keys).size,4,`${lesson.lessonId}: duplicate options for ${q.prompt}`);
   assert.ok(keys.includes(normalize(q.accepted[0])),`${lesson.lessonId}: correct answer missing from options`);
   assert.equal(q.accepted.length,1);
   const promptKey=normalize(q.prompt);
   assert.ok(!prompts.has(promptKey),`${lesson.lessonId}: duplicate prompt ${q.prompt}`);
   prompts.add(promptKey);
   categories.add(q.category);
   formats.add(q.format);
  }
  for(const category of ['vocabulary','grammar','conversation','reading','listening','speaking','writing','pronunciation','culture','translation','situation','integrated'])assert.ok(categories.has(category),`${lesson.lessonId}: missing question category ${category}`);
  assert.ok(categories.size>=12,`${lesson.lessonId}: only ${categories.size} scoring categories`);
  assert.ok(formats.size>=20,`${lesson.lessonId}: only ${formats.size} question formats`);
 }
});

const book3=koreanCourse.filter(lesson=>lesson.lessonId.startsWith('ko-b3-l'));

test('Book 3 has 15 authored lessons in the required order and titles',()=>{
 const rows=koreanLessons.filter(lesson=>lesson.book===3);
 assert.equal(rows.length,15);
 assert.deepEqual(rows.map(lesson=>lesson.title),[
  'Sinh hoạt trường học','Quan hệ xã hội','Sức khỏe','Mua sắm','Nấu ăn','Ngân hàng',
  'Tính cách','Sai sót và lỗi lầm','Chuyển nhà','Du lịch','Nỗi lo và trăn trở','Internet',
  'Hy vọng và ước mơ','Phim ảnh và truyền hình','Lễ nghi và quy tắc',
 ]);
 assert.deepEqual(rows.map(lesson=>lesson.korean),[
  '학교생활','대인 관계','건강','쇼핑','요리','은행','성격','실수','이사','여행','고민','인터넷',
  '희망','영화와 드라마','예절과 규칙',
 ]);
 assert.equal(book3.length,15);
 for(const lesson of book3)assert.equal(lesson.metadata.book,3);
});

test('Book 3 lessons contain all intermediate authored sections and honest listening metadata',()=>{
 for(const lesson of book3){
  const {entries,metadata}=lesson;
  assert.ok(metadata.vocabulary>=35&&metadata.vocabulary<=50,`${lesson.lessonId}: core vocabulary must be 35-50`);
  assert.ok(metadata.extensionVocabulary>=4,`${lesson.lessonId}: extension vocabulary missing`);
  assert.ok(metadata.grammar>=4&&metadata.grammar<=6,`${lesson.lessonId}: grammar must be 4-6`);
  assert.ok(metadata.dialogues>=2&&metadata.listening>=2&&metadata.readings>=2&&metadata.writing>=2,`${lesson.lessonId}: missing sections`);
  assert.ok(metadata.questions>=100,`${lesson.lessonId}: fewer than 100 questions`);
  const rich=entries.filter(entry=>entry.data.rich&&entry.kind==='reading');
  const sections=new Set(rich.map(entry=>entry.data.section));
  for(const section of ['intro','listening','speaking','pronunciation','culture'])assert.ok(sections.has(section),`${lesson.lessonId}: missing ${section}`);
  for(const entry of entries.filter(entry=>entry.kind==='reading'&&entry.data.section==='listening')){
   assert.equal(entry.data.audio_url,'',`${lesson.lessonId}: listening must not claim a recorded audio file`);
   assert.match(entry.data.audio_status,/Chưa có tệp thu âm riêng/);
  }
  const grammar=entries.filter(entry=>entry.kind==='grammar');
  assert.equal(grammar.length,metadata.grammar);
  for(const {data} of grammar){
   for(const key of ['title','formula','meaning','conjugation','usage','conditions','exceptions','comparison'])assert.ok(typeof data[key]==='string'&&data[key].trim().length>1,`${lesson.lessonId}: grammar ${key} incomplete`);
   assert.ok(data.examples.length>=2&&data.common_mistakes.length>=2&&data.drills.length>=2,`${lesson.lessonId}: grammar practice incomplete for ${data.title}`);
  }
  const dialogues=entries.filter(entry=>entry.kind==='dialogue');
  for(const {data} of dialogues){
   assert.ok(data.setting&&data.characters.length>=2&&data.turns.length>=7&&data.key_vocabulary.length>=2&&data.key_grammar.length>=2&&data.comprehension_questions.length>=2,`${lesson.lessonId}: dialogue incomplete`);
  }
  const readings=entries.filter(entry=>entry.kind==='reading'&&entry.data.section==='reading');
  assert.ok(readings.length>=2);
  for(const {data} of readings)assert.ok(data.text&&data.translation&&data.vocabulary.length>=3&&data.questions.length>=2,`${lesson.lessonId}: reading ${data.title} incomplete`);
  const writings=entries.filter(entry=>entry.kind==='writing');
  assert.ok(writings.length>=2);
  for(const {data} of writings){
   assert.ok(data.prompt&&data.guide.length>=3&&data.suggested_vocabulary.length>=3&&data.suggested_grammar.length>=2&&data.sample_answer&&data.sample_translation&&data.rubric.length>=3,`${lesson.lessonId}: writing incomplete`);
  }
  const vocab=entries.filter(entry=>entry.kind==='vocabulary');
  for(const {data} of vocab){
   assert.ok(data.korean&&data.romanization&&data.part_of_speech&&data.meaning&&data.example&&data.example_translation&&data.usage,`${lesson.lessonId}: incomplete vocabulary entry ${data.korean}`);
  }
  const vocabKeys=vocab.map(entry=>normalize(entry.data.korean));
  assert.equal(new Set(vocabKeys).size,vocabKeys.length,`${lesson.lessonId}: duplicate vocabulary`);
 }
});

test('Book 3 question banks are valid, unique per lesson and cover all 12 categories',()=>{
 for(const lesson of book3){
  const questions=lesson.entries.filter(entry=>entry.kind==='question').map(entry=>entry.data);
  assert.ok(questions.length>=100,`${lesson.lessonId}: only ${questions.length} questions`);
  const prompts=new Set();
  const categories=new Set();
  const difficulties=new Set();
  for(const q of questions){
   assert.equal(q.approved,true,`${lesson.lessonId}: unapproved question`);
   assert.equal(q.type,'choice');
   assert.ok(q.prompt?.trim()&&q.explanation?.trim(),`${lesson.lessonId}: blank prompt/explanation`);
   assert.ok(q.skill&&q.difficulty&&Number(q.points)>0,`${lesson.lessonId}: missing question metadata`);
   assert.equal(q.options.length,4,`${lesson.lessonId}: expected 4 options for ${q.prompt}`);
   const keys=q.options.map(normalize);
   assert.equal(new Set(keys).size,4,`${lesson.lessonId}: duplicate options for ${q.prompt}`);
   assert.ok(keys.includes(normalize(q.accepted[0])),`${lesson.lessonId}: correct answer missing from options`);
   assert.equal(q.accepted.length,1);
   const promptKey=normalize(q.prompt);
   assert.ok(!prompts.has(promptKey),`${lesson.lessonId}: duplicate prompt ${q.prompt}`);
   prompts.add(promptKey);
   categories.add(q.category);
   difficulties.add(q.difficulty);
  }
  for(const category of ['vocabulary','grammar','conversation','reading','listening','speaking','writing','pronunciation','culture','translation','situation','integrated'])assert.ok(categories.has(category),`${lesson.lessonId}: missing question category ${category}`);
  assert.ok(categories.size>=12,`${lesson.lessonId}: only ${categories.size} scoring categories`);
  for(const difficulty of ['easy','medium','hard'])assert.ok(difficulties.has(difficulty),`${lesson.lessonId}: missing ${difficulty} questions`);
 }
});

test('Book 1 and Book 2 data remain isolated from Book 3 authored enrichment',()=>{
 for(const lesson of koreanCourse.filter(lesson=>!lesson.lessonId.startsWith('ko-b3-l'))){
  assert.ok(lesson.entries.every(entry=>entry.data.book!==3),`${lesson.lessonId}: Book 3 data leaked into another book`);
 }
});

test('Book 1 data remains isolated from Book 2 authored enrichment',()=>{
 const book1=koreanCourse.filter(lesson=>lesson.lessonId.startsWith('ko-b1-l'));
 for(const lesson of book1){
  assert.ok(lesson.entries.every(entry=>entry.data.book!==2),`${lesson.lessonId}: Book 2 data leaked into Book 1`);
  assert.ok(lesson.entries.every(entry=>!entry.data.rich),`${lesson.lessonId}: rich Book 2 payload leaked into Book 1`);
 }
 assert.equal(koreanLessons[0].title,'Giới thiệu');
 assert.equal(koreanLessons[15].title,'Gặp gỡ');
});
