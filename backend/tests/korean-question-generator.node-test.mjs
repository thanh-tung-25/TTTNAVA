import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePilot,checkQuestion} from '../src/services/korean-question-generator.js';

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
