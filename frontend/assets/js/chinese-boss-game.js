import {api,el} from '/assets/js/api.js';
import {questionAudio} from '/assets/js/question-audio.js';

const animals=[
 {id:'panda',name:'Gấu trúc',title:'Bình tĩnh và bền bỉ',image:'/assets/images/mascot-panda.svg',hearts:4},
 {id:'bunny',name:'Thỏ ngọc',title:'Nhanh nhẹn, lanh lợi',image:'/assets/images/mascot-bunny.svg',hearts:3},
 {id:'lion',name:'Sư tử',title:'Dũng cảm ra đòn',image:'/assets/images/mascot-lion.svg',hearts:3},
];
const bosses=['Long Vương Mây Tím','Hỏa Long','Thủ Lĩnh Băng Sơn','Rồng Ngọc Lục Bảo','Ma Vương Hán Tự','Long Vương Thiên Không'];
const normalize=value=>String(value||'').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/giu,'d').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/gu,' ');
function meanings(word){return [...new Set([word.meaning,...String(word.meaning).split(/[,;，；/]/u).map(part=>part.replace(/\([^)]*\)/gu,'').trim())].filter(Boolean).map(normalize))];}
function shuffled(rows){const values=[...rows];for(let i=values.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[values[i],values[j]]=[values[j],values[i]];}return values;}
const button=(label,onclick,primary=false)=>el('button',{type:'button',class:'boss-button'+(primary?' is-primary':''),text:label,onclick});
export async function renderChineseBossGame(host,profile){
 if(!document.querySelector('link[data-chinese-boss-style]'))document.head.append(el('link',{rel:'stylesheet',href:'/assets/css/chinese-boss-game.css','data-chinese-boss-style':''}));
 const app=el('section',{class:'boss-game','aria-label':'Đấu trường HSK'}),level=Number(profile.course?.level)||1,needed=level<=1?5:level<=3?6:7,animalKey=localStorage.getItem('ttnava-boss-animal')||'panda';
 let bank=[],selected=animals.find(a=>a.id===animalKey)||animals[0],questions=[],session=null,index=0,hearts=selected.hearts,wrongTries=0,showHint=false,busy=false,roundDone=false;
 const status=el('p',{class:'boss-live-status',role:'status','aria-live':'polite'});
 host.replaceChildren(app);
 function heading(){return el('header',{class:'boss-heading'},[
  el('div',{class:'boss-heading-copy'},[el('span',{class:'boss-eyebrow',text:'ĐẤU TRƯỜNG · HSK '+level}),el('h2',{text:'Đấu trường thú 3D'}),el('p',{text:'Chọn bạn đồng hành, nhìn chữ Hán và gõ nghĩa tiếng Việt để đánh bại boss.'})]),
  el('img',{class:'boss-hero-art',src:'/assets/images/welcome/chinese-3d.webp',alt:'Các bạn thú cùng khám phá tiếng Trung',loading:'eager'}),
 ]);}
 function renderSetup(){
  app.replaceChildren(heading(),el('section',{class:'boss-arena-preview'},[
   el('div',{class:'boss-preview-copy'},[el('span',{class:'boss-eyebrow',text:'ẢI HSK '+level}),el('h3',{text:bosses[(level-1)%bosses.length]}),el('p',{text:`Trả lời đúng ${needed} từ để phá khiên boss. Con có ${selected.hearts} trái tim.`}),el('div',{class:'boss-reward-pill'},[el('span',{text:'💎'}),el('span',{text:'Thắng trận nhận 1 kim cương mỗi ngày'})])]),
   el('div',{class:'boss-dragon','aria-hidden':'true'},[el('span',{class:'boss-dragon-orb'}),el('span',{class:'boss-dragon-face',text:'🐲'}),el('span',{class:'boss-dragon-name',text:'BOSS'})]),
  ]),el('section',{class:'boss-selection'},[el('div',{class:'boss-section-title'},[el('div',{},[el('span',{class:'boss-eyebrow',text:'CHỌN ĐỒNG ĐỘI'}),el('h3',{text:'Ai sẽ cùng con vào trận?'})]),el('span',{class:'boss-selection-note',text:'Có thể đổi bạn thú trước mỗi trận'})]),
   el('div',{class:'boss-animal-grid'},animals.map(animal=>{
    const card=el('button',{type:'button',class:'boss-animal-card'+(selected.id===animal.id?' is-selected':''),'aria-pressed':String(selected.id===animal.id),onclick:()=>{selected=animal;localStorage.setItem('ttnava-boss-animal',animal.id);renderSetup();}});
    card.append(el('span',{class:'boss-animal-glow'}),el('img',{src:animal.image,alt:'',width:104,height:112}),el('strong',{text:animal.name}),el('span',{class:'boss-animal-title',text:animal.title}),el('span',{class:'boss-animal-hearts',text:'♥'.repeat(animal.hearts)+'♡'.repeat(4-animal.hearts)}));return card;
   }))]),
   el('section',{class:'boss-howto'},[el('span',{text:'⚔'}),el('div',{},[el('strong',{text:'Cách chơi'}),el('p',{text:'Mỗi lượt chỉ cần gõ tiếng Việt. Trả lời sai thì mất một trái tim; có thể xem gợi ý pinyin sau khi kiểm tra.'})])]),
   status,button(busy?'Đang chuẩn bị…':'Bắt đầu trận đấu',startBattle,true),
  ]);
 }
 async function startBattle(){
  if(busy)return;busy=true;renderSetup();
  try{
   if(!bank.length){const response=await api('/api/v1/chinese/dictionary?'+new URLSearchParams({courseId:profile.course.id}));bank=response.data.words.filter(word=>word.hanzi&&word.meaning);}
   if(bank.length<needed)throw Error('Chưa đủ từ vựng cho trận boss ở cấp HSK này.');
   const started=await api('/api/v1/experience/study-sessions',{method:'POST',body:{activity:'lab',source_id:'chinese',unit:'boss'}});session=started.data;
   questions=shuffled(bank).slice(0,needed);index=0;hearts=selected.hearts;wrongTries=0;showHint=false;roundDone=false;busy=false;renderBattle();
  }catch(error){busy=false;status.textContent=error.message;renderSetup();}
 }
 function renderBattle(message=''){
  const remaining=Math.max(0,questions.length-index),hp=Math.round(remaining/questions.length*100),question=questions[index];
  const top=el('header',{class:'boss-round-top'},[el('a',{href:'/pages/student/chinese/?level='+level,class:'boss-back',text:'← Bản đồ HSK'}),el('span',{class:'boss-eyebrow',text:'HSK '+level+' · '+bosses[(level-1)%bosses.length]}),el('span',{class:'boss-turn-count',text:`TỪ ${Math.min(index+1,questions.length)} / ${questions.length}`})]);
  const arena=el('section',{class:'boss-battle-arena'},[el('div',{class:'boss-battle-mascot'},[el('img',{src:selected.image,alt:selected.name}),el('span',{text:selected.name})]),el('div',{class:'boss-battle-enemy'},[el('span',{class:'boss-battle-spark',text:'✦'}),el('span',{class:'boss-battle-emoji',text:'🐲'}),el('strong',{text:bosses[(level-1)%bosses.length]}),el('div',{class:'boss-health-track'},[el('span')]),el('small',{text:`KHIÊN ${hp}%`})])]);
  arena.querySelector('.boss-health-track span').style.width=hp+'%';
  const heartRow=el('div',{class:'boss-heart-row','aria-label':hearts+' trái tim còn lại'},Array.from({length:selected.hearts},(_,n)=>el('span',{class:n<hearts?'is-alive':'is-lost',text:'♥','aria-hidden':'true'})));
  const answerInput=el('input',{class:'boss-answer-input',type:'text',lang:'vi',inputmode:'text',autocapitalize:'sentences',autocomplete:'off',spellcheck:'false',maxlength:160,placeholder:'Gõ nghĩa tiếng Việt…','aria-label':'Gõ nghĩa tiếng Việt',disabled:busy});answerInput.addEventListener('keydown',event=>{if(event.key==='Enter'&&!busy){event.preventDefault();checkAnswer();}});
  const challenge=el('section',{class:'boss-challenge'},[el('div',{class:'boss-challenge-top'},[el('span',{class:'boss-eyebrow',text:'NHÌN CHỮ · GÕ NGHĨA TIẾNG VIỆT'}),heartRow]),el('p',{class:'boss-hanzi',lang:'zh-CN',text:question.hanzi}),questionAudio(question.hanzi,{language:'zh-CN',label:'Nghe chữ Hán'}),el('label',{class:'boss-answer-label'},[el('span',{text:'Nghĩa tiếng Việt'}),answerInput]),
   ...(showHint?[el('p',{class:'boss-hint',text:`Gợi ý sau khi kiểm tra: đọc là ${question.pinyin||'chưa có phiên âm'}.`})]:[]),
   el('p',{class:'boss-feedback'+(message?' is-visible':''),role:'status',text:message}),button(busy?'Đang kiểm tra…':'Đánh',checkAnswer,true)]);
  app.replaceChildren(top,arena,challenge);
  challenge.querySelector('.boss-answer-input')?.focus({preventScroll:true});
 }
 async function checkAnswer(){
  const input=app.querySelector('.boss-answer-input'),value=input?.value?.trim();if(!value||busy)return;
  const question=questions[index],accepted=meanings(question),correct=accepted.includes(normalize(value));
  if(correct){wrongTries=0;showHint=false;index++;if(index>=questions.length){await finishBattle();return;}renderBattle('Đúng rồi! '+selected.name+' ra đòn chính xác!');return;}
  wrongTries++;showHint=true;
  if(selected.id==='bunny'&&wrongTries===1){renderBattle('Thỏ ngọc né đòn giúp con. Thử gõ lại nhé!');return;}
  hearts=Math.max(0,hearts-1);if(hearts===0){roundDone=true;renderLoss();return;}
  renderBattle('Boss phản đòn! Xem gợi ý rồi thử lại nhé.');
 }
 async function finishBattle(){
  busy=true;const feedback=app.querySelector('.boss-feedback');if(feedback)feedback.textContent='Boss đang tan biến…';app.querySelectorAll('input,button').forEach(control=>{control.disabled=true;});
  try{
   const response=await api('/api/v1/experience/study-sessions/'+session.id+'/finish',{method:'POST',body:{actions:questions.map((question,n)=>'boss:'+question.id+':'+n)}});
   const reward=response.data.reward;busy=false;roundDone=true;renderWin(reward);
  }catch(error){busy=false;status.textContent=error.message;renderWin(null,error.message);}
 }
 function resultShell(kind,title,sub){
  const panel=el('section',{class:'boss-result '+kind},[el('div',{class:'boss-result-burst','aria-hidden':'true',text:kind==='is-win'?'✦':'↻'}),el('img',{src:selected.image,alt:'',width:120,height:130}),el('span',{class:'boss-eyebrow',text:kind==='is-win'?'CHIẾN THẮNG':'TRẬN ĐẤU KẾT THÚC'}),el('h3',{text:title}),el('p',{text:sub})]);return panel;
 }
 function renderWin(reward,errorText=''){
  const rewardText=reward?.earned?`+${reward.earned} kim cương đã cộng vào tài khoản.`:reward?.reason==='already_rewarded'?'Hôm nay con đã nhận kim cương từ đấu trường rồi.':reward?.reason==='daily_limit'?'Hôm nay con đã nhận đủ kim cương học tập.':'Boss đã bị đánh bại!';
  const panel=resultShell('is-win','Boss đã bị đánh bại!',errorText?'Trận thắng đã ghi nhận; phần thưởng đang chờ kết nối để lưu.':rewardText);
  if(errorText)panel.append(el('p',{class:'boss-save-error',text:errorText}));
  app.replaceChildren(heading(),panel,el('div',{class:'boss-result-actions'},[button('Đấu lại',()=>renderSetup(),true),el('a',{class:'boss-button',href:'/pages/student/chinese/?level='+level,text:'Về hành trình HSK'})]));
 }
 function renderLoss(){
  const panel=resultShell('is-loss','Boss mạnh quá rồi!','Con đã học thêm từ mới. Chọn bạn đồng hành rồi thử lại nhé.');
  const question=questions[index];if(question)panel.append(el('p',{class:'boss-answer-reveal',text:`${question.hanzi} · ${question.meaning}${question.pinyin?' · '+question.pinyin:''}`}));
  app.replaceChildren(heading(),panel,el('div',{class:'boss-result-actions'},[button('Thử lại',()=>renderSetup(),true),el('a',{class:'boss-button',href:'/pages/student/chinese/?level='+level,text:'Về hành trình HSK'})]));
 }
 app.append(heading());status.textContent='Đang tải từ vựng HSK '+level+'…';
 try{const response=await api('/api/v1/chinese/dictionary?'+new URLSearchParams({courseId:profile.course.id}));bank=response.data.words.filter(word=>word.hanzi&&word.meaning);status.textContent=`${bank.length} từ đã sẵn sàng cho hành trình HSK ${level}.`;renderSetup();}
 catch(error){status.textContent=error.message;renderSetup();}
}
