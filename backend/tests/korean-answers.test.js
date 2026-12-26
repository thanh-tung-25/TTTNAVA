import {beforeAll,afterAll,it,expect} from 'vitest';
import {randomUUID} from 'node:crypto';
import {query} from '../src/config/db.js';
import {attempt,koreanAnswerCorrect} from '../src/services/korean-learning.js';
import {createTestUser} from './helpers/index.js';

let user,bookId,lessonId;
const attemptIds=[];

async function syntheticAttempt(items){
 const id=randomUUID();attemptIds.push(id);
 await query('INSERT INTO korean_attempts(id,student_id,lesson_id,snapshot,answers) VALUES (?,?,?,?,?)',
  [id,user.id,lessonId,JSON.stringify({title:'Kiểm tra tổng hợp',pass:70,items,selection:'mixed',block:0,diamonds_policy:null}),JSON.stringify({})]);
 return id;
}
const item=(id,type,data)=>({id,set_id:lessonId,lesson_id:lessonId,kind:'question',position:1,data:{type,approved:true,explanation:'Giải thích',...data}});

beforeAll(async()=>{
 user=await createTestUser({enrolled:false});
 const [max]=await query('SELECT COALESCE(MAX(id),0) maxId FROM korean_books');
 bookId=Number(max.maxId)+1;
 await query('INSERT INTO korean_books(id,level_id,title,position) VALUES (?,?,?,?)',[bookId,1,'Synthetic Korean test book',99]);
 lessonId='ko-test-answer-'+randomUUID().slice(0,8);
 await query("INSERT INTO korean_lessons(id,book_id,title,position,status) VALUES (?,?,?,1,'published')",[lessonId,bookId,'Synthetic Korean test lesson']);
});

afterAll(async()=>{
 for(const id of attemptIds)await query('DELETE FROM korean_attempts WHERE id=?',[id]);
 if(lessonId)await query('DELETE FROM korean_lessons WHERE id=?',[lessonId]);
 if(bookId)await query('DELETE FROM korean_books WHERE id=?',[bookId]);
 if(user)await query('DELETE FROM profiles WHERE id=?',[user.id]);
});

it('scores Korean multi and match answers in every supported payload shape',()=>{
 const multi={type:'multi',accepted:['학교','친구']};
 for(const value of [['친구','학교'],[' 학교 ','친구'],'친구|학교','["학교","친구"]'])expect(koreanAnswerCorrect(multi,value)).toBe(true);
 for(const value of [['학교'],['학교','친구','선생님'],'',[],'학교'])expect(koreanAnswerCorrect(multi,value)).toBe(false);

 const match={type:'match',pairs:[{left:'학교',right:'trường học'},{left:'친구',right:'bạn bè'}],accepted:['trường học','bạn bè']};
 for(const value of [
  {학교:'trường học',친구:'bạn bè'},
  ['bạn bè','trường học'],
  '학교=trường học|친구=bạn bè',
  'trường học|bạn bè',
  '["trường học","bạn bè"]',
  '{"학교":"trường học","친구":"bạn bè"}',
 ])expect(koreanAnswerCorrect(match,value)).toBe(true);
 for(const value of [{학교:'trường học',친구:'sai'},['trường học'],'trường học|sai','{}'])expect(koreanAnswerCorrect(match,value)).toBe(false);

 expect(koreanAnswerCorrect({type:'choice',accepted:['의사']},' 의사 ')).toBe(true);
 expect(koreanAnswerCorrect({type:'choice',accepted:['의사']},'학생')).toBe(false);
});

it('accepts multi, match and choice payloads through the Korean attempt endpoint schema',async()=>{
 const choiceId=randomUUID(),multiId=randomUUID(),matchId=randomUUID();
 const items=[
  item(choiceId,'choice',{prompt:'Chọn từ đúng',options:['학교','친구'],accepted:['학교']}),
  item(multiId,'multi',{prompt:'Chọn nhiều đáp án',options:['학교','친구','선생님'],accepted:['학교','친구']}),
  item(matchId,'match',{prompt:'Ghép cặp',pairs:[{left:'학교',right:'trường học'},{left:'친구',right:'bạn bè'}],accepted:['trường học','bạn bè']}),
 ];
 const id=await syntheticAttempt(items);

 let state=await attempt(user.id,id,'answer',{item_id:choiceId,value:'학교',lock:true});
 expect(state.items.find(row=>row.id===choiceId).result.correct).toBe(true);
 expect(state.items.find(row=>row.id===choiceId).result.explanation).toBe('Giải thích');

 state=await attempt(user.id,id,'answer',{item_id:multiId,value:['친구','학교'],lock:true});
 expect(state.items.find(row=>row.id===multiId).result.correct).toBe(true);

 state=await attempt(user.id,id,'answer',{item_id:matchId,value:{학교:'trường học',친구:'bạn bè'},lock:true});
 const matched=state.items.find(row=>row.id===matchId);
 expect(matched.result.correct).toBe(true);
 expect(matched.selection).toEqual({학교:'trường học',친구:'bạn bè'});

 const wrongId=randomUUID();
 const wrongAttempt=await syntheticAttempt([items[2],item(wrongId,'multi',{prompt:'Chọn nhiều',options:['A','B','C'],accepted:['A','B']})]);
 let wrongState=await attempt(user.id,wrongAttempt,'answer',{item_id:wrongId,value:['A'],lock:false});
 expect(wrongState.items.find(row=>row.id===wrongId).result).toBeUndefined();
 wrongState=await attempt(user.id,wrongAttempt,'answer',{item_id:wrongId,value:['A'],lock:true});
 expect(wrongState.items.find(row=>row.id===wrongId).result.correct).toBe(false);
});

it('rejects invalid choice values while still supporting the match record schema',async()=>{
 const choiceId=randomUUID(),matchId=randomUUID();
 const id=await syntheticAttempt([
  item(choiceId,'choice',{prompt:'Chọn',options:['학교','친구'],accepted:['학교']}),
  item(matchId,'match',{prompt:'Ghép',pairs:[{left:'학교',right:'trường học'}],accepted:['trường học']}),
 ]);
 await expect(attempt(user.id,id,'answer',{item_id:choiceId,value:['학교'],lock:true})).rejects.toMatchObject({status:400});
 await expect(attempt(user.id,id,'answer',{item_id:choiceId,value:'선생님',lock:true})).rejects.toMatchObject({status:400});
 await expect(attempt(user.id,id,'answer',{item_id:matchId,value:123,lock:true})).rejects.toThrow();
 const state=await attempt(user.id,id,'answer',{item_id:matchId,value:{학교:'trường học'},lock:true});
 expect(state.items.find(row=>row.id===matchId).result.correct).toBe(true);
});
