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
