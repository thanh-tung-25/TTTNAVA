import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePilot,checkQuestion} from '../src/services/korean-question-generator.js';
import {koreanLessonOneContent} from '../src/data/korean-pilot-content.js';

test('Hangeul pilot produces distinct reviewable questions',()=>{
 const items=generatePilot('hangeul');
 assert.equal(items.length,36);
 assert.ok(items.every(item=>checkQuestion(item).ok));
 assert.equal(new Set(items.map(item=>item.hash)).size,items.length);
 assert.ok(items.every(item=>item.hangeul_section));
});

test('Lesson 1 pilot reports unavailable listening audio instead of publishing placeholders',()=>{
 const items=generatePilot('ko-b1-l01');
 assert.equal(items.length,100);
 assert.deepEqual(Object.fromEntries(['vocabulary','grammar','reading','listening','conversation','mixed'].map(group=>[group,items.filter(item=>item.data.category===group).length])),{vocabulary:30,grammar:20,reading:15,listening:15,conversation:10,mixed:10});
 assert.equal(items.filter(item=>checkQuestion(item).ok).length,85);
 assert.equal(new Set(items.map(item=>item.hash)).size,items.length);
 assert.ok(items.filter(item=>item.data.category==='listening').every(item=>checkQuestion(item).problems.includes('audio-required')));
});

test('Lesson 1 contains authored vocabulary, grammar, dialogues, readings and writing rubric',()=>{
 const count=kind=>koreanLessonOneContent.filter(item=>item.kind===kind).length;
 assert.deepEqual({vocabulary:count('vocabulary'),grammar:count('grammar'),dialogue:count('dialogue'),reading:count('reading'),writing:count('writing')},{vocabulary:45,grammar:4,dialogue:2,reading:3,writing:1});
 assert.ok(koreanLessonOneContent.filter(item=>item.kind==='vocabulary').every(item=>item.data.korean&&item.data.romanization&&item.data.meaning&&item.data.part_of_speech&&item.data.usage&&item.data.example&&item.data.example_meaning));
 assert.ok(koreanLessonOneContent.find(item=>item.kind==='writing').data.rubric.length>=3);
});
