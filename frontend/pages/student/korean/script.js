import {renderChineseLessons} from '/assets/js/chinese-lesson-list.js';
import {initPage,syncDiamondTotal} from '/assets/js/ui-core.js';
import {request,el,root,button,link,card,field,error,notice,isKorean} from '/assets/js/chinese-common.js';
import {writing,recording} from './learning-tools.js';
import {renderHistory} from './history-view.js';
import {mountPractice} from './applied-practice.js';
import {questionAudio,withChoiceAudio} from '/assets/js/question-audio.js';
import {chooseQuiz,wordTable,listeningPractice} from '/assets/js/chinese-study-extras.js';
import {animalPath} from '/assets/js/animal-path.js';
import {chineseQuestionPrompt} from '/assets/js/chinese-question-prompt.js';
import {sessionStudyDeck,uniqueStudyWords} from '/assets/js/chinese-study-variety.js';
import {renderChineseBossGame} from '/assets/js/chinese-boss-game.js';
import {configureChinesePage} from '/assets/js/chinese-student-navigation.js';
import {studyReward} from '/assets/js/study-reward.js';
import {prepareAnswerSound,playAnswerSound} from '/assets/js/answer-sound.js';
const params=new URLSearchParams(location.search);let catalog,timer,learner,activeStudyTimer,activeStudyAttempt,activeStudyNode,activeStudyWeekDays,lastStudyEngagement=Date.now(),activeStudyRequest=false;
const json=v=>typeof v==='string'?JSON.parse(v):v;
const extra=(title,children)=>el('details',{class:'learn-extra'},[el('summary',{text:title}),...children]);
function action(text,fn,primary=false){const b=button(text,async()=>{b.disabled=true;try{await fn();}catch(e){error(e);}finally{b.disabled=false;}});if(primary)b.className='btn btn-primary';return b;}
const displayValue=v=>Array.isArray(v)?v.join(', '):v&&typeof v==='object'?Object.values(v).filter(Boolean).join(' | '):String(v??'');
const hasAnswer=v=>Array.isArray(v)?v.some(x=>String(x??'').trim()):v&&typeof v==='object'?Object.values(v).some(x=>String(x??'').trim()):String(v??'').trim().length>0;
const markStudyEngagement=()=>{lastStudyEngagement=Date.now();};
for(const event of ['pointerdown','keydown','touchstart','input','scroll'])document.addEventListener(event,markStudyEngagement,{passive:true});
function stopActiveStudyClock(){clearInterval(activeStudyTimer);activeStudyTimer=null;activeStudyAttempt=null;activeStudyNode=null;}
function startActiveStudyClock(id,node){
 activeStudyNode=node;
 if(activeStudyAttempt===id&&activeStudyTimer)return;
 stopActiveStudyClock();activeStudyAttempt=id;activeStudyWeekDays=undefined;lastStudyEngagement=Date.now();
 const pulse=async()=>{
  if(activeStudyRequest||document.visibilityState!=='visible'||Date.now()-lastStudyEngagement>45000)return;
  activeStudyRequest=true;
  try{const state=await request('/study-time/activity','POST',{active:true});if(activeStudyAttempt!==id)return;
   if(Number.isFinite(state.week_days))activeStudyWeekDays=state.week_days;
   const minutes=Math.floor((state.daily_seconds||0)/60),earnedLabels=[...(state.earned||[]).map(item=>`${item.minutes} phút +${item.amount}`),...(state.week_earned||[]).map(item=>`${item.days} ngày học +${item.amount}`)];
   activeStudyNode?.replaceChildren(el('span',{text:`⏱ Hôm nay: ${minutes} phút làm bài · Mốc ngày: 10 phút +1, 30 phút tổng +5, 60 phút tổng +10. Chuỗi tuần: ${activeStudyWeekDays||0}/7 ngày · 5 ngày +5, 7 ngày tổng +10 kim cương.`}),...(state.earned_now?[el('strong',{class:'answer-correct',text:` Vừa nhận +${state.earned_now} kim cương${earnedLabels.length?' · '+earnedLabels.join(', '):''}.`})]:[]));
   if(state.earned_now)syncDiamondTotal();
  }catch{}
  finally{activeStudyRequest=false;}
 };
 void pulse();activeStudyTimer=setInterval(pulse,15000);
}
const quiz=async(id,review=false)=>chooseQuiz(id,async body=>{const a=await request('/attempts','POST',body);location.href='?attempt='+a.id;},review);
function studyStreakCard(progress){
 const minutes=Math.floor((progress.daily_seconds||0)/60),days=progress.week_days||0;
 return card('Chuỗi học tuần',[el('p',{class:'quiz-position',text:`🔥 ${days}/7 ngày học có ghi nhận trong tuần này`}),el('p',{text:`Hôm nay đã làm bài ${minutes} phút. Mốc thời gian: 10 phút nhận 1 kim cương, 30 phút tổng 5, 60 phút tổng 10.`}),el('p',{class:'muted',text:'Đạt mục tiêu 5 ngày trong tuần nhận 5 kim cương; đủ 7 ngày nhận thêm 5. Các ngày học đã lưu từ đầu tuần cũng được tính.'}),el('a',{class:'btn btn-ghost',href:'/pages/student/leaderboard/?program=korean&range=week',text:'🏆 Bảng xếp hạng tuần'})]);
}
async function showStudyStreak(){try{const progress=await request('/study-time');root().prepend(studyStreakCard(progress));}catch{}}
async function boot(){
 if(params.get('view')==='practice'){params.delete('view');window.history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));}
 const koreanView=params.get('view');
 document.body.classList.toggle('is-studying',params.has('set')||params.has('attempt')||koreanView==='hangeul');
 document.body.classList.toggle('is-speaking',params.get('mode')==='speak');
 const activeView={tests:'exam',notebook:'notebook',history:'history',game:'game',hangeul:'korean'}[koreanView]||'korean';
 const profile=await initPage('student',activeView);
 learner=profile;
 if(profile.course?.kind!=='korean'){location.replace('/pages/student/courses/?program=korean');return;}
 if(profile.course?.kind==='korean')params.set('level',String(profile.course.level));
 configureChinesePage(profile,params);
 if(koreanView==='ai-chat'||koreanView==='street'){notice('Tính năng này đang được chuẩn bị cho Tiếng Hàn.');return;}
 if(koreanView==='hangeul')return hangeul();
 if(koreanView==='game'){notice('');return renderChineseBossGame(root(),profile);}
 notice('');if(params.has('attempt'))return showAttempt(await request('/attempts/'+params.get('attempt')));
 if(koreanView==='tests')return tests();
 catalog=await request('/catalog');
 if(params.has('set'))return learn(params.get('set'));
 if(koreanView==='notebook')return notebook();
 if(koreanView==='history')return renderHistory(catalog);
 lessons();
}
function lessons(){renderChineseLessons({catalog,params,quiz});void showStudyStreak();}
async function hangeul(){
 notice('');const data=await request('/hangeul'),completed=new Set(data.progress?.completed_sections||[]);
 root().replaceChildren(el('header',{class:'study-bar'},[
  el('a',{class:'study-back',href:'?',text:'←','aria-label':'Về danh sách bài','title':'Về danh sách bài'}),
  el('h1',{text:'Học Hangeul'}),
  el('details',{class:'study-menu'},[el('summary',{text:'⋯','aria-label':'Thêm tùy chọn'}),el('div',{class:'study-menu-content'},[link('Sổ từ',{view:'notebook'}),link('Kết quả',{view:'history'})])]),
 ]));
 root().append(el('p',{class:'learn-intro',text:'Chạm thẻ để xem cách đọc; bấm loa để nghe phát âm Hangeul.'}));
 for(const lesson of data.lessons){
  const cards=lesson.cards.map(([symbol,reading])=>{
   let flipped=false;
   const flip=action(symbol,()=>{flipped=!flipped;flip.querySelector('.hangeul-symbol').textContent=flipped?reading:symbol;flip.setAttribute('aria-pressed',String(flipped));flip.setAttribute('aria-label',symbol+' · '+(flipped?reading:'Chạm để xem cách đọc'));});
   flip.classList.add('learn-document-card');
   flip.style.cssText='display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:96px;gap:6px;border:1px solid #dfd2ee;border-radius:16px;background:linear-gradient(135deg,#fffefa,#f1e8fc);box-shadow:0 4px 0 #e6d9ef;padding:.8rem;cursor:pointer;';
   flip.replaceChildren(el('strong',{class:'hangeul-symbol',style:'font-size:1.7rem;line-height:1.2;color:#61497a',text:symbol}),el('span',{class:'muted',style:'font-size:.78rem',text:'Chạm để xem cách đọc'}));
   return el('div',{style:'display:flex;flex-direction:column;gap:6px;min-width:0'},[flip,questionAudio(symbol,{language:'ko-KR',label:'Nghe '+reading,compact:true})]);
  });
  const done=el('input',{type:'checkbox'});done.checked=completed.has(lesson.id);
  done.onchange=async()=>{if(done.checked)completed.add(lesson.id);else completed.delete(lesson.id);try{await request('/hangeul/progress','PUT',{completed_sections:[...completed]});notice('Đã lưu tiến độ Hangeul.');}catch(e){error(e);done.checked=!done.checked;}};
  root().append(card(lesson.title,[el('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:.7rem;margin:1rem 0'},cards),el('label',{class:'learn-document',style:'display:flex;align-items:center;gap:.6rem;border:0;padding:.5rem 0'},[done,el('span',{text:'Đã hoàn thành phần này'})])]));
 }
 if(data.questions?.length){root().append(renderHangeulQuiz(data.questions));root().append(renderHangeulListening(data));}
}
function renderHangeulQuiz(questions){
 const selected=[...questions].sort(()=>Math.random()-.5),answers=new Map(),states=new Map();let index=0;
 const box=el('div'),counter=el('p',{class:'quiz-position'}),feedback=el('p',{class:'study-explanation',role:'status'}),prev=action('← Câu trước',()=>{index=Math.max(0,index-1);render();}),next=action('Câu tiếp →',()=>{index=Math.min(selected.length-1,index+1);render();}),finish=action('Hoàn thành bài kiểm tra',async()=>{try{const result=await request('/hangeul/quiz','POST',{answers:Object.fromEntries(selected.map(q=>[q.id,answers.get(q.id)||'']))});feedback.textContent=`Hoàn thành: ${result.correct}/${result.total} câu đúng · ${result.score}% · kim cương ${result.diamonds_delta>=0?'+':''}${result.diamonds_delta}`;finish.disabled=true;next.disabled=true;if(result.diamonds_delta)syncDiamondTotal();}catch(e){error(e);}});
 function render(){
  const q=selected[index],state=states.get(q.id);box.replaceChildren();
  const fieldset=el('fieldset',{style:'border:1px solid #e8dcef;border-radius:16px;padding:1rem;background:#fff'},[el('legend',{style:'font-weight:700;color:#60477e;padding:0 6px',text:q.data.prompt})]);
  for(const option of q.data.options||[]){const input=el('input',{type:'radio',name:q.id,value:option});input.checked=answers.get(q.id)===option;input.disabled=Boolean(state?.checked);input.onchange=()=>{answers.set(q.id,option);check.disabled=false;};const label=el('label',{class:'quiz-option'+(answers.get(q.id)===option?' selected':''),style:'margin:.5rem 0'},[input,el('span',{text:option})]);fieldset.append(label);}
  box.append(fieldset);
  const check=action('Kiểm tra câu này',async()=>{if(!answers.get(q.id)){notice('Chọn một đáp án trước nhé.');return;}try{const result=await request('/hangeul/quiz/check','POST',{question_id:q.id,answer:answers.get(q.id)});states.set(q.id,{checked:true,correct:result.correct,correct_answer:result.correct_answer,explanation:result.explanation||''});render();}catch(e){error(e);}},true);
  check.disabled=Boolean(state?.checked)||!answers.get(q.id);
  counter.textContent=`Câu ${index+1} / ${selected.length}`;prev.disabled=index===0;next.disabled=index===selected.length-1||!state?.checked;finish.hidden=index!==selected.length-1;finish.disabled=!selected.every(item=>states.get(item.id)?.checked);
  feedback.textContent=state?.checked?(state.correct?'✅ Đúng rồi! ':'❌ Chưa đúng. ')+(state.correct?'':`Đáp án đúng: ${state.correct_answer}. `)+state.explanation:'';
  box.append(el('div',{class:'learn-actions'},[check]),feedback);
 }
 render();return card(`Quiz Hangeul · ${selected.length} câu`,[counter,box,el('div',{class:'learn-actions'},[prev,next,finish])]);
}
function renderHangeulListening(data){
 const deck=data.lessons.flatMap(lesson=>lesson.cards.map(([symbol,reading])=>({symbol,reading})));if(!deck.length)return el('span');
 let index=0,score=0,checked=false;
 const counter=el('p',{class:'quiz-position'}),input=el('input',{class:'quiz-text',type:'text',autocomplete:'off','aria-label':'Nhập ký tự Hangeul',placeholder:'Nhập ký tự vừa nghe'}),feedback=el('p',{class:'study-explanation',role:'status'}),check=action('Kiểm tra',()=>{if(!input.value.trim()){notice('Nhập ký tự con nghe được trước nhé.');return;}checked=true;input.disabled=true;const ok=input.value.trim().normalize('NFC')===deck[index].symbol.normalize('NFC');if(ok)score++;feedback.textContent=ok?'✅ Chính xác!':`❌ Đáp án đúng: ${deck[index].symbol} · ${deck[index].reading}`;counter.textContent=`Ký tự ${index+1}/${deck.length} · Đúng ${score}`;check.disabled=true;next.disabled=false;}),next=action('Ký tự tiếp →',()=>{index=(index+1)%deck.length;render();},true);
 const render=()=>{counter.textContent=`Ký tự ${index+1}/${deck.length} · Đúng ${score}`;input.value='';input.disabled=false;feedback.textContent='Nghe âm rồi nhập ký tự Hangeul.';check.disabled=false;next.disabled=true;};
 render();
 return card('Nghe và viết Hangeul',[el('p',{text:'Mỗi lượt một ký tự. Kiểm tra xong mới chuyển lượt.'}),counter,el('div',{class:'learn-actions'},[questionAudio(()=>deck[index].symbol,{language:'ko-KR',label:'🔊 Nghe ký tự'})]),input,el('div',{class:'learn-actions'},[check,next]),feedback]);
}
const richList=(items,ordered=false)=>el(ordered?'ol':'ul',{class:'rich-list'},(items||[]).filter(x=>x!==null&&x!==undefined&&String(x).trim()).map(x=>el('li',{text:String(x)})));
const richField=(label,value)=>value?el('p',{class:'rich-field'},[el('strong',{text:label+': '}),el('span',{text:Array.isArray(value)?value.join(', '):String(value)})]):null;
const richExample=ex=>el('div',{class:'rich-example'},[el('p',{class:'read-text',text:ex.korean}),ex.vietnamese?el('p',{class:'muted',text:ex.vietnamese}):null]);
const richTurns=turns=>el('div',{class:'rich-dialogue'},(turns||[]).map(t=>el('div',{class:'rich-turn'},[el('p',{class:'read-text'},[el('strong',{text:t.speaker+': '}),el('span',{text:t.korean})]),t.vietnamese?el('p',{class:'muted',text:t.speaker+': '+t.vietnamese}):null])));
const richQA=(items,{question='prompt',answer='answer'}={})=>items?.length?[el('h3',{class:'rich-heading',text:'Câu hỏi'}),el('ol',{class:'rich-list'},items.map(q=>el('li',{text:q[question]}))),extra('Đáp án và giải thích',items.map((q,idx)=>el('div',{class:'rich-answer'},[el('p',{text:`${idx+1}. Đáp án: ${q[answer]}`}),q.explanation?el('p',{class:'study-explanation',text:q.explanation}):null])))]:[];
function renderRichRead(d){
 const out=[];
 if(d.section==='intro'){
  if(d.topic)out.push(el('p',{class:'muted',text:'Chủ đề: '+d.topic}));
  if(d.korean_title)out.push(el('p',{text:'Tiêu đề tiếng Hàn: '+d.korean_title}));
  out.push(el('h3',{class:'rich-heading',text:'Mục tiêu bài học'}),richList(d.objectives,true));
  out.push(el('h3',{class:'rich-heading',text:'Mục tiêu giao tiếp'}),richList(d.communication_goals));
  out.push(richField('Từ vựng trọng tâm',d.focus_vocabulary),richField('Ngữ pháp trọng tâm',d.focus_grammar));
  out.push(el('h3',{class:'rich-heading',text:'Kỹ năng'}),richList(d.skills));
  out.push(el('h3',{class:'rich-heading',text:'Điểm cần nhớ'}),richList(d.key_points));
 }else if(d.section==='reading'){
  out.push(el('p',{class:'read-text',text:d.text}));
  if(d.translation)out.push(el('p',{class:'muted',text:d.translation}));
  if(d.vocabulary?.length){out.push(el('h3',{class:'rich-heading',text:'Từ mới trong bài'}),el('ul',{class:'rich-list'},d.vocabulary.map(w=>el('li',{},[el('strong',{text:w.korean}),el('span',{text:' — '+w.meaning+(w.note?' ('+w.note+')':'')})]))));}
  out.push(...richQA(d.questions));
 }else if(d.section==='listening'){
  if(d.context)out.push(el('p',{class:'muted',text:d.context}));
  if(d.difficulty)out.push(el('p',{class:'muted',text:'Độ khó: '+d.difficulty}));
  if(d.audio_status)out.push(el('p',{class:'muted',text:'🎧 '+d.audio_status}));
  const script=d.script?.map(s=>({speaker:s.speaker,korean:s.korean})).map(s=>`${s.speaker}: ${s.korean}`).join('\n')||'';
  if(script)out.push(questionAudio(script,{language:'ko-KR',label:'🔊 Nghe bằng giọng đọc của thiết bị'}));
  out.push(el('h3',{class:'rich-heading',text:'Kịch bản'}),richTurns(d.script));
  if(d.translation)out.push(el('h3',{class:'rich-heading',text:'Bản dịch'}),el('p',{class:'muted',text:d.translation}));
  out.push(...richQA(d.questions));
 }else if(d.section==='speaking'){
  out.push(el('h3',{class:'rich-heading',text:'Tình huống'}),el('p',{text:d.situation}));
  if(d.sample_sentences?.length){out.push(el('h3',{class:'rich-heading',text:'Câu mẫu'}));for(const s of d.sample_sentences)out.push(el('div',{class:'rich-example'},[el('p',{class:'read-text',text:s.korean}),el('p',{class:'muted',text:s.vietnamese})]));}
  if(d.qa_practice?.length){out.push(el('h3',{class:'rich-heading',text:'Hỏi – đáp luyện tập'}),el('div',{},d.qa_practice.map(x=>el('div',{class:'rich-example'},[el('p',{text:'Hỏi: '+x.question}),el('p',{class:'muted',text:'Gợi ý: '+x.answer})]))));}
  if(d.role_play){out.push(el('h3',{class:'rich-heading',text:'Đóng vai'}));if(d.role_play.roles?.length)out.push(richList(d.role_play.roles));if(d.role_play.prompt)out.push(el('p',{text:d.role_play.prompt}));if(d.role_play.turns?.length)out.push(richTurns(d.role_play.turns));}
  if(d.reflex_questions?.length){out.push(el('h3',{class:'rich-heading',text:'Phản xạ nhanh'}),el('ol',{class:'rich-list'},d.reflex_questions.map(x=>el('li',{text:x.question}))),extra('Gợi ý trả lời',d.reflex_questions.map(x=>el('p',{},[el('strong',{text:'Đáp án gợi ý: '}),el('span',{text:x.suggested_answer})]))));}
  if(d.self_assessment?.length){out.push(el('h3',{class:'rich-heading',text:'Tự đánh giá'}),richList(d.self_assessment));}
 }else if(d.section==='pronunciation'){
  out.push(el('h3',{class:'rich-heading',text:'Quy tắc'}),el('p',{class:'read-text',text:d.rule}));
  if(d.examples?.length){out.push(el('h3',{class:'rich-heading',text:'Ví dụ'}),el('ul',{class:'rich-list'},d.examples.map(x=>el('li',{},[el('strong',{text:x.written}),el('span',{text:` → ${x.pronounced}${x.note?' · '+x.note:''}`})]))));}
  if(d.common_mistakes?.length){out.push(el('h3',{class:'rich-heading',text:'Lỗi thường gặp'}),richList(d.common_mistakes));}
  if(d.practice){out.push(el('h3',{class:'rich-heading',text:'Luyện tập'}));if(d.practice.words?.length)out.push(richField('Từ luyện đọc',d.practice.words));if(d.practice.sentences?.length)out.push(richList(d.practice.sentences));}
  if(d.quiz?.length)out.push(...richQA(d.quiz));
 }else if(d.section==='culture'){
  if(d.korean_title)out.push(el('p',{text:'Tiêu đề tiếng Hàn: '+d.korean_title}));
  out.push(el('p',{class:'read-text',text:d.introduction}));
  if(d.examples?.length){out.push(el('h3',{class:'rich-heading',text:'Ví dụ'}),richList(d.examples));}
  if(d.communication_tips?.length){out.push(el('h3',{class:'rich-heading',text:'Mẹo giao tiếp'}),richList(d.communication_tips));}
  if(d.quiz?.length)out.push(...richQA(d.quiz));
 }else if(d.turns?.length){
  if(d.setting)out.push(el('p',{class:'muted',text:d.setting}));
  if(d.characters?.length)out.push(richField('Nhân vật',d.characters));
  out.push(richTurns(d.turns));
  if(d.key_vocabulary?.length)out.push(el('h3',{class:'rich-heading',text:'Từ vựng quan trọng'}),richList(d.key_vocabulary.map(x=>`${x.korean}: ${x.meaning}`)));
  if(d.key_grammar?.length)out.push(el('h3',{class:'rich-heading',text:'Ngữ pháp trong hội thoại'}),el('ul',{class:'rich-list'},d.key_grammar.map(x=>el('li',{},[el('strong',{text:x.pattern}),el('span',{text:` — ${x.meaning}. ${x.explanation}`})]))));
  out.push(...richQA(d.comprehension_questions));
 }else if(d.formula||d.meaning){
  if(d.formula)out.push(richField('Công thức',d.formula));
  if(d.meaning)out.push(richField('Ý nghĩa',d.meaning));
  if(d.conjugation)out.push(richField('Chia động từ/tính từ',d.conjugation));
  if(d.usage)out.push(richField('Cách dùng',d.usage));
  if(d.conditions)out.push(richField('Điều kiện',d.conditions));
  if(d.exceptions)out.push(richField('Lưu ý / ngoại lệ',d.exceptions));
  if(d.examples?.length){out.push(el('h3',{class:'rich-heading',text:'Ví dụ'}));for(const ex of d.examples)out.push(richExample(ex));}
  if(d.common_mistakes?.length){out.push(el('h3',{class:'rich-heading',text:'Lỗi thường gặp'}),el('ul',{class:'rich-list'},d.common_mistakes.map(m=>el('li',{text:`❌ ${m.wrong} → ✅ ${m.correct} — ${m.explanation}`}))));}
  if(d.drills?.length){out.push(extra('Bài tập nhanh',d.drills.map((row,idx)=>el('div',{class:'rich-answer'},[el('p',{text:`${idx+1}. ${row[0]}`}),el('p',{class:'study-explanation',text:`Đáp án: ${row[1]} — ${row[5]||''}`})]))));}
 }
 return out.length?out:[el('p',{class:'read-text',text:d.text}),...(d.translation?[el('p',{class:'muted',text:d.translation})]:[])];
}
function renderRichWriting(d){
 const out=[];
 if(d.prompt)out.push(el('p',{text:d.prompt}));
 if(d.guide?.length)out.push(el('h3',{class:'rich-heading',text:'Hướng dẫn'}),richList(d.guide,true));
 if(d.suggested_vocabulary?.length)out.push(richField('Từ vựng gợi ý',d.suggested_vocabulary));
 if(d.suggested_grammar?.length)out.push(richField('Ngữ pháp gợi ý',d.suggested_grammar));
 if(d.rubric?.length)out.push(el('h3',{class:'rich-heading',text:'Tiêu chí đánh giá'}),el('ul',{class:'rich-list'},d.rubric.map(r=>el('li',{text:`${r.criterion}: ${r.points} điểm`}))));
 if(d.sample_answer)out.push(extra('Bài mẫu tham khảo',[el('p',{class:'read-text',text:d.sample_answer}),...(d.sample_translation?[el('p',{class:'muted',text:d.sample_translation})]:[])]));
 return out.length?out:[el('p',{class:'read-text',text:d.text||''})];
}
async function learn(id){
 const {set,items,progress,activities}=await request('/sets/'+id);let read=json(progress?.read_items||[]),last=progress?.last_item||null,displayed=null;
 const save=async item=>{await request('/sets/'+id+'/progress','PUT',{last_item:item,read_items:read});last=item;};
 root().append(el('header',{class:'study-bar'},[
  el('a',{class:'study-back',href:'?lesson='+encodeURIComponent(set.lesson_id),text:'←','aria-label':'Về danh sách bài',title:'Về danh sách bài'}),
  el('h1',{text:set.lesson_title}),
  el('details',{class:'study-menu'},[el('summary',{text:'⋯','aria-label':'Thêm tùy chọn'}),el('div',{class:'study-menu-content'},[
   link('Sổ từ',{view:'notebook'}),link('Kết quả',{view:'history'}),el('p',{class:'study-source',text:set.title})
  ])])
 ]));
 const clock=el('p',{class:'muted',text:'⏱ Thời gian học hôm nay sẽ được ghi nhận khi con đang học.'});root().append(clock);startActiveStudyClock('lesson-'+id,clock);
 const words=uniqueStudyWords(items.filter(i=>i.kind==='vocabulary')),questions=items.filter(i=>i.kind==='question'&&i.data.approved),reads=items.filter(i=>['grammar','reading','dialogue'].includes(i.kind)&&i.data.practice!=='speaking'),spoken=items.some(i=>i.kind==='dialogue'&&i.data.practice==='speaking');
 const mode=params.get('mode')||(words.length||questions.length?'cards':spoken?'speak':'read');
 const applied=activities?.tasks?.length?activities:null;
 if(mode==='speak'){speakKorean(set,items);return;}
 if(mode==='words'){wordTable(root(),words,id,catalog.lesson_progress?.find(row=>row.lessonId===set.lesson_id)?.studiedWordIds||[]);return;}
 if(mode==='listen'){listeningPractice(root(),words,id);return;}
 if(mode==='write'){const attempt=await request('/attempts','POST',{set_id:id,selection:'write'});location.replace('?attempt='+encodeURIComponent(attempt.id));return;}
 if(mode==='review'){root().append(action('Ôn 20 câu đã học',()=>quiz(id,true),true));await quiz(id,true);return;}
 if(mode==='apply'){
  if(applied)mountPractice(root(),applied,id);
  else root().append(el('p',{text:'Bài này chưa có hoạt động vận dụng. Hãy chọn Thẻ lật hoặc Bài đọc để tiếp tục.'}));
  return;
 }
 if(mode==='read'){
  const writings=items.filter(i=>i.kind==='writing'&&i.data.rich);
  const reward=studyReward({activity:'reading',sourceId:id,required:reads.length});
  if(reads.length)reward.begin();
  for(const i of reads)root().append(card(i.data.title||'Bài đọc',[...(i.data.rich?renderRichRead(i.data):[el('p',{class:'read-text',text:i.data.text}),...(i.data.translation?[el('p',{class:'muted',text:i.data.translation})]:[])]),action(read.includes(i.id)?'Đã đọc':'Đánh dấu đã đọc',async()=>{if(!read.includes(i.id))read.push(i.id);await save(i.id);reward.item(i.id);notice('Đã lưu tiến độ đọc.');})]));
  if(reads.length)root().append(reward.node);
  if(writings.length){root().append(el('h2',{text:'Luyện viết'}));for(const i of writings)root().append(card('✍️ '+(i.data.title||'Bài viết'),renderRichWriting(i.data)));}
  if(!reads.length&&!writings.length)root().append(el('p',{text:'Tài liệu này chưa có bài đọc.'}));
 }else if(words.length||questions.length){
  const korean=isKorean();const cardReward=studyReward({activity:'cards',sourceId:id,required:Math.min(5,words.length)});
  if(words.length)cardReward.begin();
  let vocab=words.length>0&&!questions.some(q=>q.id===(params.get('word')||last));
  let deckKey=id+':'+(vocab?'vocabulary':'question'),deck=sessionStudyDeck(vocab?words:questions,deckKey),current=Math.max(0,deck.findIndex(w=>w.id===(params.get('word')||last))),flipped=false,frontMode=korean?'korean':'hanzi';
  const answers=new Map(),area=el('div'),caption=el('p',{class:'learn-caption',text:vocab?'Thẻ từ vựng':'Thẻ câu hỏi'});
  root().append(caption);
  const flip=async()=>{
   const item=deck[current];if(!flipped&&item.kind==='question'&&!answers.has(item.id))answers.set(item.id,await request('/sets/'+id+'/study/'+item.id));
   if(deck[current]?.id===item.id){flipped=!flipped;if(flipped&&item.kind==='vocabulary')cardReward.track(item.id);render();}
  };
  const move=async delta=>{current=(current+delta+deck.length)%deck.length;flipped=false;render();await save(deck[current].id);};
 const render=()=>{
   const focusLabel=area.contains(document.activeElement)?document.activeElement.matches('.flashcard')?'flashcard':document.activeElement.textContent:null;
   area.replaceChildren();if(!deck.length){area.append(el('p',{text:'Nhóm này chưa có từ.'}));return;}
   const item=deck[current],d=item.data,answer=answers.get(item.id);displayed=item.id;
   const face=action('',flip);face.className='flashcard';face.setAttribute('aria-label','Lật thẻ');face.setAttribute('aria-pressed',String(flipped));
   if(vocab){
    if(!flipped)face.append(el('div',{class:'hanzi',text:d[frontMode]||'Chưa có dữ liệu cho mặt thẻ này'}));
    else face.append(el('div',{class:'hanzi',text:d.korean||d.hanzi}),el('div',{class:'pinyin',text:d.romanization||d.pinyin||''}),el('p',{class:'card-meaning',text:d.meaning}),...['example','example_pinyin','example_meaning','mnemonic','radicals'].filter(k=>d[k]).map(k=>el('p',{text:d[k]})),...(d.image_url?[el('img',{src:d.image_url,alt:d.meaning})]:[]));
   }else if(!flipped)face.append(el('p',{class:'study-prompt',text:chineseQuestionPrompt(d.prompt)}));
   else face.append(el('p',{class:'card-meaning',text:answer?.accepted?.join(' / ')||''}),el('p',{class:'study-explanation',text:answer?.explanation||''}));
   area.append(el('p',{class:'card-count',text:`Thẻ ${current+1} / ${deck.length}`}),face,el('div',{class:'card-controls'},[action('← Trước',()=>move(-1)),action('Lật thẻ',flip,true),action('Tiếp →',()=>move(1))]));
   area.append(questionAudio(vocab?(flipped?[d.korean||d.hanzi,d.meaning].filter(Boolean).join('. '):d[frontMode]||d.korean||d.hanzi||''):chineseQuestionPrompt(d.prompt)));
   if(vocab){
    const review=catalog.reviews.find(r=>r.item_id===item.id),tools=el('div',{class:'learn-actions'}),audio=audioButton(d);if(audio)tools.append(audio);else area.append(el('p',{class:'muted',text:'Thẻ này chưa có âm thanh hoặc thiết bị chưa có giọng đọc tiếng Hàn.'}));
    for(const [memory,label]of [['new','Chưa nhớ'],['review','Cần ôn'],['remembered','Đã nhớ']])tools.append(action(label,async()=>{const r=await request('/reviews/'+item.id,'PUT',{event_id:crypto.randomUUID(),memory});upsert(r);await save(item.id);cardReward.item(item.id);notice('Đã lưu tự đánh giá và lịch ôn.');await move(1);}));
    area.append(tools,extra('Yêu thích',[action(review?.favorite?'★ Bỏ yêu thích':'☆ Yêu thích',async()=>{upsert(await request('/reviews/'+item.id,'PUT',{event_id:crypto.randomUUID(),favorite:!review?.favorite}));render();})]));
   }
   if(focusLabel){const target=focusLabel==='flashcard'?face:[...area.querySelectorAll('button:not(.flashcard)')].find(b=>b.textContent===focusLabel);target?.focus({preventScroll:true});}
  };
  const shuffle=action('Trộn thẻ',async()=>{deck=sessionStudyDeck(deck,deckKey,{reshuffle:true});current=0;flipped=false;render();await save(deck[0].id);});
  const settings=[shuffle];
  if(words.length){
   const front=field('Mặt trước','front',frontMode,'text',[[korean?'korean':'hanzi',korean?'Hangul':'Chữ Hán'],['meaning','Nghĩa tiếng Việt'],[korean?'romanization':'pinyin','Phiên âm']]);front.onchange=()=>{frontMode=front.querySelector('select').value;flipped=false;render();};settings.push(front);
   const groups=[...new Set(words.map(w=>w.data.group).filter(Boolean))];
   if(korean&&groups.length>1){
    const group=field('Nhóm từ','group','all','text',[['all','Tất cả'],...groups.map(g=>[g,g])]);group.onchange=()=>{if(!vocab)return;const value=group.querySelector('select').value;deckKey=id+':vocabulary:'+value;deck=sessionStudyDeck(words.filter(w=>value==='all'||w.data.group===value),deckKey);current=0;flipped=false;render();};settings.push(group);
   }else if(words.some(w=>w.data.group==='extended')){
    const group=field('Nhóm từ','group','all','text',[['all','Tất cả'],['main','Từ chính'],['extended','Từ mở rộng']]);group.onchange=()=>{if(!vocab)return;const value=group.querySelector('select').value;deckKey=id+':vocabulary:'+value;deck=sessionStudyDeck(words.filter(w=>value==='all'||(w.data.group||'main')===value),deckKey);current=0;flipped=false;render();};settings.push(group);
   }
  }
  if(words.length&&questions.length){
   const source=field('Loại thẻ','source',vocab?'vocabulary':'question','text',[['vocabulary','Thẻ từ vựng'],['question','Thẻ câu hỏi']]);source.onchange=()=>{vocab=source.querySelector('select').value==='vocabulary';deckKey=id+':'+(vocab?'vocabulary':'question');deck=sessionStudyDeck(vocab?words:questions,deckKey);current=0;flipped=false;caption.textContent=vocab?'Thẻ từ vựng':'Thẻ câu hỏi';render();save(deck[0].id).catch(error);};settings.unshift(source);
  }
  root().append(area,...(words.length?[cardReward.node]:[]),extra('Tùy chọn thẻ',settings));render();
  if(words.length)root().append(extra('Tự luyện viết và đọc theo',[writing(id),recording(id)]));
 }else root().append(el('p',{text:'Tài liệu này chưa có thẻ lật.'}));
 if(items.length)await save(displayed||(last&&items.some(i=>i.id===last)?last:items[0].id));
}
function speakKorean(set,items){
 const prompts=items.filter(item=>item.kind==='dialogue'&&item.data.text).flatMap(item=>String(item.data.text).split('\n').map(line=>line.replace(/^\s*[^:\n]{1,20}:\s*/u,'').trim()).filter(Boolean));
 if(!prompts.length){root().append(card('Luyện nói theo bài',[el('p',{text:'Bài này chưa có hội thoại để luyện nói.'})]));return;}
 let index=0,score=0;
 const prompt=el('blockquote',{class:'read-text'}),counter=el('p',{class:'quiz-position'}),result=el('p',{class:'study-explanation',role:'status','aria-live':'polite',text:'Bấm micro rồi đọc câu mẫu.'});
 const render=()=>{prompt.textContent=prompts[index];counter.textContent=`Câu ${index+1}/${prompts.length} · Đúng ${score}`;};
 const record=action('🎙 Bắt đầu nói',()=>{
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition){notice('Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Hãy đọc to theo câu mẫu.');return;}
  const recognition=new Recognition();recognition.lang='ko-KR';recognition.interimResults=false;
  recognition.onresult=event=>{const heard=event.results[0][0].transcript,normalize=text=>text.normalize('NFC').replace(/[\s.,!?·]/gu,'').toLocaleLowerCase('ko'),correct=normalize(heard)===normalize(prompts[index]);if(correct)score++;result.textContent=(correct?'✅ Đúng câu mẫu · ':'🔁 Nghe lại rồi thử tiếp · ')+'Bạn nói: '+heard;counter.textContent=`Câu ${index+1}/${prompts.length} · Đúng ${score}`;};
  recognition.onerror=()=>notice('Chưa nhận được giọng nói. Kiểm tra quyền micro rồi thử lại.');
  recognition.start();
 });
 render();
 root().append(card('Luyện nói theo bài',[el('p',{text:'Nghe câu mẫu, nói vào micro và xem nhận dạng ngay trên thiết bị.'}),counter,prompt,el('div',{class:'learn-actions'},[questionAudio(()=>prompts[index],{language:'ko-KR',label:'🔊 Nghe câu mẫu'}),record,action('Câu tiếp theo →',()=>{index=(index+1)%prompts.length;render();result.textContent='Bấm micro rồi đọc câu mẫu.';})]),result]));
}
function upsert(r){const n=catalog.reviews.findIndex(v=>v.item_id===r.item_id);if(n>=0)catalog.reviews[n]=r;else catalog.reviews.push(r);}
function audioButton(d){
 if(d.audio_url)return action('▶ Nghe mẫu',()=>new Audio(d.audio_url).play());
 const korean=isKorean(),voice=window.speechSynthesis?.getVoices().find(v=>(korean?/^ko(-|_)/i:/^zh(-|_)/i).test(v.lang));const text=d.korean||d.hanzi;if(!voice||!text)return null;
 return action('▶ Nghe mẫu',()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;speechSynthesis.speak(u);});
}
async function notebook(){
 const f=el('form',{},[field('Từ cần ôn','filter',params.get('filter')||'','text',[['','Tất cả'],['favorite','Yêu thích'],['new','Chưa nhớ'],['wrong','Thường nhầm'],['due','Đến hạn ôn']])]),list=el('div');
 const load=async()=>{const rows=await request('/notebook?'+new URLSearchParams(new FormData(f)));list.replaceChildren(...(rows.length?rows.map(w=>card(w.data.korean||w.data.hanzi,[el('p',{class:'pinyin',text:w.data.romanization||w.data.pinyin||''}),el('p',{text:w.data.meaning}),link('Ôn từ này',{set:w.set_id,word:w.id})])):[el('p',{text:'Chưa có từ trong danh sách này.'})]));animalPath(list,{selector:':scope > .card',title:'Ôn từ',hint:''});};f.onchange=()=>load().catch(error);root().append(f,list);await load();
}
async function tests(){
 const [rows,progress]=await Promise.all([request('/tests'),request('/study-time')]),main=rows.filter(t=>t.reward_policy==='record_best'),daily=rows.filter(t=>t.reward_policy==='daily_3');
 root().append(studyStreakCard(progress));
 const level=learner?.course?.level||1;
 const makeCard=t=>card(t.title,[el('p',{text:`${t.question_count||30} câu trắc nghiệm · Lấy ngẫu nhiên từ các bài Tiếng Hàn cấp ${level}.`}),el('p',{class:'muted',text:t.reward_policy==='daily_3'?'Ba lượt đầu mỗi ngày được thưởng theo điểm, tối đa 10 kim cương mỗi lượt. Các lượt sau vẫn lưu điểm.':'Lần đầu nhận kim cương theo điểm. Làm lại chỉ nhận phần chênh lệch khi vượt kỷ lục; mỗi mốc 10% tương ứng 1 kim cương.'}),action('Bắt đầu',async()=>{const a=await request('/attempts','POST',{test_id:t.id});location.href='?view=tests&attempt='+a.id;},true)]);
 root().append(el('h2',{text:main.length+' đề Tiếng Hàn chính'}),...main.map(makeCard));
 if(daily.length)root().append(el('h2',{text:'Thử thách hằng ngày'}),...daily.map(makeCard));
 const board=el('a',{class:'btn btn-ghost',href:'/pages/student/leaderboard/?program=korean&range=week',text:'🏆 Xem bảng xếp hạng Tiếng Hàn tuần này'});root().append(board);
 animalPath(root(),{selector:':scope > .card',title:'Bài kiểm tra',hint:'Đề chính ghi nhận kỷ lục cá nhân; thử thách hằng ngày giúp con tiếp tục đua top.'});
 if(!rows.length)root().append(el('p',{text:'Chưa có bài kiểm tra. Con có thể làm quiz ngay trong bài học.'}));
}
async function showAttempt(a,index){
 clearInterval(timer);notice('');root().replaceChildren(link('← Bài học',{}),el('h2',{text:a.title}));
 if(a.finished_at)stopActiveStudyClock();
 if(a.source_updated){root().append(card('Bộ câu hỏi đã được cập nhật',[el('p',{text:'Lượt cũ dùng bộ câu hỏi trước khi rút gọn. Mở bản đồ để học đúng chặng và tránh các câu lặp đã bỏ.'}),el('p',{text:'Lượt chưa hoàn thành này không bị tính điểm hay trừ Kim Cương.'}),action('Mở chặng hiện tại →',()=>quiz(a.set_id),true)]));return;}
 if(a.finished_at){
  syncDiamondTotal();
  const correct=a.items.filter(i=>i.result?.correct).length;
  root().append(card('Đã hoàn thành!',[el('p',{class:'quiz-score',text:a.score+'/100'}),el('p',{text:`${correct} / ${a.items.length} câu đúng · ${Math.max(0,Math.round((new Date(a.finished_at)-new Date(a.started_at))/1000))} giây`}),...(a.diamonds_delta!==null&&a.diamonds_delta!==undefined?[el('p',{class:a.diamonds_delta<0?'answer-wrong':'answer-correct',text:a.diamonds_delta>0?`+${a.diamonds_delta} Kim Cương`:a.diamonds_delta<0?`${a.diamonds_delta} Kim Cương`:a.reward_note||'Lượt này không nhận thêm kim cương.'})]:[]),action('Làm lại',async()=>{const body=a.test_id?{test_id:a.test_id}:{set_id:a.set_id,count:20,selection:a.selection==='review'?'review':'sequential',block:a.block};const next=await request('/attempts','POST',body);location.href=(a.test_id?'?view=tests&attempt=':'?attempt=')+next.id;},true)]));
  if(a.set_id&&!a.test_id)root().append(action('Về bản đồ khám phá →',()=>quiz(a.set_id),true));
  const reviews=el('div');const render=wrong=>{reviews.replaceChildren(...a.items.filter(i=>!wrong||!i.result?.correct).map(i=>card((i.result?.correct?'✓ ':'✕ ')+chineseQuestionPrompt(i.data.prompt),[questionAudio(chineseQuestionPrompt(i.data.prompt)),el('p',{text:'Con chọn: '+(displayValue(i.result?.value)||'Chưa trả lời')}),el('p',{class:'answer-correct',text:'Đáp án: '+i.result.accepted.join(' / ')}),el('p',{text:i.result.explanation||''})])));reviews.querySelectorAll('h2').forEach(h=>h.classList.add('study-prompt'));};
  root().append(action('Ôn câu sai',()=>render(true)),action('Xem tất cả',()=>render(false)),reviews);render(true);return;
 }
 if(index===undefined){index=a.items.findIndex(i=>!i.result);if(index<0)index=a.items.length-1;}
 const i=a.items[index],q=i.data,isMulti=['multi','multiple','multiple_choice'].includes(q.type),isMatch=q.type==='match';let selection=i.selection??'';
 if(isMulti&&!Array.isArray(selection))selection=selection?[String(selection)]:[];
 if(isMatch&&(!selection||typeof selection!=='object'||Array.isArray(selection)))selection={};
 const hasSelection=()=>hasAnswer(selection);
 const navigate=async n=>{let current=a;if(!i.result&&hasSelection())current=await request('/attempts/'+a.id+'/answers','POST',{item_id:i.id,value:selection,lock:false});await showAttempt(current,n);};
 const completed=a.items.filter(i=>i.result).length;
 if(!a.finished_at){const clock=el('p',{class:'muted',text:'⏱ Đang tính thời gian làm bài · Mốc ngày: 10 phút +1, 30 phút tổng +5, 60 phút tổng +10 kim cương. Đạt 5 ngày học trong tuần +5, đủ 7 ngày tổng +10.'});root().append(clock);startActiveStudyClock(a.id,clock);}
 const navigation=el('nav',{class:'quiz-jump','aria-label':'Danh sách câu hỏi'});
 const firstOpen=a.items.findIndex(i=>!i.result);
 for(const [n,item]of a.items.entries()){
  const jump=action(String(n+1),()=>navigate(n));jump.disabled=!item.result&&n!==firstOpen;jump.classList.add(...(item.result?[item.result.correct?'done':'incorrect']:[]));jump.setAttribute('aria-label','Câu '+(n+1)+(item.result?' · Đã làm':' · Chưa làm'));if(n===index)jump.setAttribute('aria-current','true');navigation.append(jump);
 }root().append(navigation);
 root().append(el('p',{class:'quiz-position',text:`Câu ${index+1} / ${a.items.length}`}),el('progress',{max:a.items.length,value:completed,'aria-label':'Tiến độ quiz'}));
 if(a.ends_at){const time=el('p',{class:'quiz-time'});root().append(time);const tick=()=>{const seconds=Math.max(0,Math.ceil((new Date(a.ends_at)-Date.now())/1000));time.textContent=`Còn ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;if(!seconds){clearInterval(timer);request('/attempts/'+a.id).then(next=>showAttempt(next,index)).catch(error);}};timer=setInterval(tick,1000);tick();}
 const prompt=chineseQuestionPrompt(q.prompt),box=card('',[el('p',{class:'quiz-prompt',text:prompt})]);
 box.append(questionAudio(prompt));
 if(q.image_url)box.append(el('img',{src:q.image_url,alt:'Hình câu hỏi',width:220}));if(q.audio_url)box.append(el('audio',{src:q.audio_url,controls:true}));
 if(i.result){
  box.append(el('p',{class:i.result.correct?'answer-correct':'answer-wrong',text:i.result.correct?'Đúng rồi!':'Chưa đúng, con xem lại nhé.'}),el('p',{text:'Con đã trả lời: '+(displayValue(i.result.value)||'Chưa trả lời')}),el('p',{class:'answer-correct',text:'Đáp án: '+i.result.accepted.join(' / ')}),el('p',{text:i.result.explanation||''}));
  box.append(index<a.items.length-1?action('Câu tiếp theo →',()=>showAttempt(a,index+1),true):action('Xem kết quả',async()=>showAttempt(await request('/attempts/'+a.id+'/finish','POST')),true));
 }else{
  const controls=el('div',{class:'quiz-choices'});
  if(['choice','listening'].includes(q.type))for(const [n,option]of q.options.entries()){
   const radio=el('input',{type:'radio',name:'answer',value:option});radio.checked=selection===option;
   const label=el('label',{class:'quiz-option'+(radio.checked?' selected':'')},[radio,el('span',{class:'option-letter',text:String.fromCharCode(65+n)}),el('span',{text:option})]);
   radio.onchange=()=>{selection=option;controls.querySelectorAll('.quiz-option').forEach(l=>l.classList.remove('selected'));label.classList.add('selected');};controls.append(withChoiceAudio(label,option,n+1));
  }else if(isMulti){
   for(const [n,option]of q.options.entries()){
    const radio=el('input',{type:'checkbox',name:'answer',value:option});radio.checked=selection.includes(option);
    const label=el('label',{class:'quiz-option'+(radio.checked?' selected':'')},[radio,el('span',{class:'option-letter',text:String.fromCharCode(65+n)}),el('span',{text:option})]);
    radio.onchange=()=>{if(radio.checked){if(!selection.includes(option))selection=[...selection,option];}else selection=selection.filter(v=>v!==option);label.classList.toggle('selected',radio.checked);};controls.append(withChoiceAudio(label,option,n+1));
   }
  }else if(isMatch&&Array.isArray(q.pairs)&&q.pairs.length){
   const pairChoices=pair=>pair.options?.length?pair.options:[...new Set(q.pairs.map(row=>row.right).filter(Boolean))];
   for(const [n,pair]of q.pairs.entries()){
    const select=el('select',{class:'quiz-text'},[el('option',{value:'',text:'Chọn câu nối'}),...pairChoices(pair).map(option=>el('option',{value:option,text:option}))]);
    select.value=selection[pair.left]||'';select.onchange=()=>{selection={...selection,[pair.left]:select.value};};
    controls.append(el('label',{class:'quiz-option'},[el('span',{class:'option-letter',text:String(n+1)}),el('span',{text:pair.left}),select]));
   }
  }else if(q.type==='ordering'&&q.options?.length){let chosen=[];const output=el('p',{text:displayValue(selection)});controls.append(output,...q.options.map((o,n)=>{const b=action(o,()=>{chosen.push(o);selection=chosen.join(' ');output.textContent=selection;row.hidden=true;}),row=withChoiceAudio(b,o,n+1);return row;}),action('Chọn lại',()=>{chosen=[];selection='';output.textContent='';controls.querySelectorAll('.choice-with-audio').forEach(row=>row.hidden=false);}));}
  else if(q.type==='matching'&&q.options?.length){const pairs=new Map();for(const [n,left]of q.options.entries()){const f=field(left,left,'','text',[['','Chọn nghĩa'],...q.targets.map(t=>[t,t])]);f.onchange=()=>{pairs.set(left,f.querySelector('select').value);selection=q.options.map(l=>l+'='+(pairs.get(l)||'')).join(' | ');};controls.append(withChoiceAudio(f,left,n+1));}controls.append(extra('Nghe các lựa chọn',q.targets.map((t,n)=>withChoiceAudio(el('span',{text:t}),t,n+1))));}
  else{const input=el('input',{type:'text',class:'quiz-text','aria-label':'Câu trả lời',value:typeof selection==='string'?selection:''});input.oninput=()=>selection=input.value;controls.append(input);if(q.type==='pinyin')controls.append(el('p',{class:'muted',text:'Nhớ nhập đúng dấu thanh.'}));}
  box.append(controls,action('Kiểm tra',async()=>{if(!hasSelection()){notice('Con chọn hoặc nhập một câu trả lời trước nhé.');return;}prepareAnswerSound();const checked=await request('/attempts/'+a.id+'/answers','POST',{item_id:i.id,value:selection,lock:true});const answerResult=checked.items.find(item=>item.id===i.id)?.result;if(answerResult&&typeof answerResult.correct==='boolean')playAnswerSound(answerResult.correct);await showAttempt(checked,index);},true));
 }
 root().append(box);
 const backActions=el('div',{class:'hub-actions'});if(index>0)backActions.append(action('← Câu trước',()=>navigate(index-1)));if(index<firstOpen)backActions.append(action('Về câu đang làm →',()=>navigate(firstOpen),true));root().append(backActions);
 const tools=[];
 tools.push(action('Nộp bài sớm',async()=>{if(confirm('Nộp bài ngay? Câu chưa kiểm tra sẽ được tính sai.'))await showAttempt(await request('/attempts/'+a.id+'/finish','POST'));}));root().append(extra('Tùy chọn quiz',tools));
}
window.addEventListener('pagehide',()=>{clearInterval(timer);stopActiveStudyClock();});
boot().catch(error);
