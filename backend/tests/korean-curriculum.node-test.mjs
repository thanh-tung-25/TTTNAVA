import test from 'node:test';
import assert from 'node:assert/strict';
import {koreanBooks,koreanLessons} from '../src/data/korean-curriculum.js';
import {hangeulCourse} from '../src/services/korean.js';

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
