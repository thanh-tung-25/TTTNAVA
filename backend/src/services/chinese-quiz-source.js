import {createHash} from 'node:crypto';
import {q1QuizVocabulary} from '../data/chinese-q1-quiz-vocabulary.js';
import {q1QuizApplication} from '../data/chinese-q1-quiz-application.js';
import {basicVocabularyQuestion} from './chinese-content-curation.js';
import {segmentLearnedChinese} from './chinese-quiz-language.js';

const clean=value=>String(value??'').normalize('NFC').trim().replace(/\s+/gu,' ');
const digest=value=>createHash('sha256').update(value).digest('hex');
function stableId(seed){const s=digest(seed);return `${s.slice(0,8)}-${s.slice(8,12)}-4${s.slice(13,16)}-a${s.slice(17,20)}-${s.slice(20,32)}`;}
const enabled=item=>item.active!==0&&item.active!==false;
const optionsFor=(target,pool,seed)=>{
 const wrong=[...new Set(pool)].filter(v=>v!==target).sort((a,b)=>digest(seed+':'+a).localeCompare(digest(seed+':'+b))).slice(0,3);
 if(wrong.length!==3)throw Error('Chưa đủ đáp án phân biệt trong danh sách nguồn.');
 return [target,...wrong].sort((a,b)=>digest(seed+':options:'+a).localeCompare(digest(seed+':options:'+b)));
};
const confusable={
 '妈':['吗','码','骂'],'吗':['妈','码','骂'],'码':['妈','吗','骂'],'骂':['妈','吗','码'],
 '特':['待','持','恃'],'别':['列','到','利'],'列':['别','例','烈'],'待':['特','持','侍'],
 '未':['末','朱','味'],'末':['未','朱','抹'],'土':['士','干','十'],'日':['目','曰','白'],
 '人':['入','八','大'],'大':['太','犬','天'],'口':['日','曰','回'],'己':['已','巳','巴'],
 '木':['本','术','禾'],'王':['玉','主','丰'],'千':['干','于','午'],'牛':['午','生','年'],
 '问':['间','闻','闪'],'门':['们','问','闪'],'他':['地','她','池'],'她':['他','地','池'],
 '请':['情','清','晴'],'晴':['睛','情','清'],'喝':['渴','揭','竭'],'候':['侯','喉','厚'],
};
function similarHanziOptions(target,pool,seed){
 const chars=[...target],score=value=>{const other=[...value];let same=0,related=0;for(let i=0;i<Math.min(chars.length,other.length);i++){if(chars[i]===other[i])same++;else if(confusable[chars[i]]?.includes(other[i]))related++;}return (other.length===chars.length?100:0)+same*20+related*8-Math.abs(other.length-chars.length)*12;};
 const ranked=[...new Set(pool)].filter(value=>value!==target).sort((a,b)=>score(b)-score(a)||digest(seed+':shape:'+a).localeCompare(digest(seed+':shape:'+b)));
 const variants=new Set();
 for(let i=0;i<chars.length;i++)for(const replacement of confusable[chars[i]]||[]){const changed=[...chars];changed[i]=replacement;const value=changed.join('');if(value!==target)variants.add(value);}
 const selected=[];for(const value of [[...variants].sort((a,b)=>digest(seed+':shape:'+a).localeCompare(digest(seed+':shape:'+b))),ranked].flat())if(!selected.includes(value)){selected.push(value);if(selected.length===3)break;}
 if(selected.length<3)for(const value of optionsFor(target,pool,seed).filter(value=>value!==target))if(!selected.includes(value)){selected.push(value);if(selected.length===3)break;}
 return [target,...selected].sort((a,b)=>digest(seed+':options:'+a).localeCompare(digest(seed+':options:'+b)));
}
function meaningOptions(target,pool,seed){
 const features=value=>{
  const normalized=clean(value).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('vi').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/gu,' ').trim();
  const tokens=new Set(normalized.split(' ').filter(Boolean)),padded=`  ${normalized}  `,grams=new Set();
  for(let i=0;i<padded.length-2;i++)grams.add(padded.slice(i,i+3));
  return {tokens,grams};
 };
 const targetFeatures=features(target),ranked=[...new Set(pool)].filter(value=>value!==target).map(value=>{
  const other=features(value),shared=[...targetFeatures.tokens].filter(token=>other.tokens.has(token)).length;
  const tokenScore=shared/Math.sqrt(Math.max(1,targetFeatures.tokens.size*other.tokens.size));
  const common=[...targetFeatures.grams].filter(gram=>other.grams.has(gram)).length;
  const characterScore=2*common/Math.max(1,targetFeatures.grams.size+other.grams.size);
  return {value,score:tokenScore*.65+characterScore*.35};
 }).sort((a,b)=>b.score-a.score||digest(seed+':meaning:'+a.value).localeCompare(digest(seed+':meaning:'+b.value))).slice(0,3).map(row=>row.value);
 if(ranked.length!==3)throw Error('Chưa đủ đáp án gần nghĩa trong danh sách câu vận dụng.');
 return [target,...ranked].sort((a,b)=>digest(seed+':options:'+a).localeCompare(digest(seed+':options:'+b)));
}

export function planSourceQuiz({number,setId,items}){
 const source=q1QuizVocabulary.find(s=>s.number===number),sentences=q1QuizApplication[number];
 if(!source||!setId||!sentences)throw Error('Chưa có danh sách từ nguồn đã đối chiếu.');
 const original=items.map(i=>({...i,data:typeof i.data==='string'?JSON.parse(i.data):i.data}));
 const words=source.words.map(word=>{
  if(!word.pinyin||!word.meaning)throw Error(`Thiếu định nghĩa nguồn: ${word.hanzi}`);
  const old=original.find(i=>i.kind==='vocabulary'&&enabled(i)&&clean(i.data.hanzi)===word.hanzi);
  return {...word,id:old?.id,data:{hanzi:word.hanzi,pinyin:word.pinyin,meaning:word.meaning}};
 });
 const recognized=new Map(),allQuestions=original.filter(i=>i.kind==='question');
 for(const item of allQuestions){const match=basicVocabularyQuestion(item,words);if(match)recognized.set(item.id,match);}
 const used=new Set(),questions=[],base=Math.max(0,...original.filter(i=>i.kind!=='question').map(i=>Number(i.position)||0));
 function add(id,data,meta){
  const old=allQuestions.find(q=>q.id===id);used.add(id);
  questions.push({id,set_id:setId,kind:'question',active:1,position:base+questions.length+1,data,existing:Boolean(old),...meta});
 }
 function vocabularyQuestion(word,form){
  const candidates=allQuestions.filter(q=>!used.has(q.id)&&recognized.get(q.id)?.word===word);
  const previous=candidates.find(q=>enabled(q)&&recognized.get(q.id).form===form)||candidates.find(q=>recognized.get(q.id).form===form);
  const id=previous?.id||stableId(`${setId}:user-vocabulary-v2:${word.hanzi}:${form}`),target=word.data[form];
  const pool=form==='hanzi'?q1QuizVocabulary.filter(lesson=>lesson.number<=number).flatMap(lesson=>lesson.words.map(other=>other.hanzi).filter(value=>value!==word.hanzi)):words.filter(other=>other.hanzi!==word.hanzi&&other.data.meaning!==word.data.meaning).map(other=>other.data[form]);
  const prompt=form==='meaning'?`Trong bài học, “${word.hanzi}” có nghĩa là gì?`:form==='hanzi'?`Chọn Hán tự có phiên âm “${word.pinyin}” và nghĩa “${word.meaning}”.`:`Chọn phiên âm đúng của “${word.hanzi}” với nghĩa “${word.meaning}”.`;
  add(id,{type:'choice',title:`Từ mới bài ${number}`,prompt,options:form==='hanzi'?similarHanziOptions(target,pool,id):optionsFor(target,pool,id),accepted:[target],explanation:`${word.hanzi} đọc là ${word.pinyin}, nghĩa là ${word.meaning}. Nguồn: danh sách đầy đủ người dùng gửi, bài ${number}, dòng ${word.source_line}.`,difficulty:'medium',approved:true,...(word.id?{vocabulary_id:word.id}:{})},{phase:'vocabulary',source_word:word.hanzi,source_line:word.source_line,form});
 }
 // Ask each vocabulary item once. The former meaning + Hanzi pair tested the
 // same word and answer twice in adjacent questions.
 for(const word of words)vocabularyQuestion(word,'hanzi');
 const vocabularyQuestions=questions.length;
 if(sentences.length!==20||new Set(sentences.map(s=>s.hanzi)).size!==20||new Set(sentences.map(s=>s.meaning)).size!==20)throw Error('Cần 20 tình huống khác nhau cho mỗi bài.');
 for(const [index,sentence]of sentences.entries()){
  const segments=segmentLearnedChinese(sentence.hanzi,number);
  if(!segments.length||!sentence.meaning)throw Error('Thiếu câu vận dụng hoặc bản dịch.');
  const form='meaning',id=stableId(`${setId}:cumulative-application-v3:${sentence.hanzi}:${form}`),target=sentence.meaning;
  const pool=sentences.map(s=>s.meaning),options=meaningOptions(target,pool,id);
  add(id,{type:'choice',title:`Vận dụng từ bài 1–${number}`,prompt:`Vận dụng: Câu “${sentence.hanzi}” có nghĩa là gì?`,options,accepted:[target],explanation:`${sentence.hanzi} — ${sentence.meaning} Câu dùng từ trong danh sách bài ${number===1?'1':`1–${number}`}.`,difficulty:'medium',approved:true},{phase:'application',source_word:null,form,application_index:index,cumulative_through:number});
 }
 const hidden=allQuestions.filter(q=>enabled(q)&&!used.has(q.id));
 return {number,set_id:setId,source:source.source,sha256:source.sha256,words,questions,hidden,
  report:{lesson:number,entries:source.entries.length,words:words.length,questions_before:allQuestions.filter(enabled).length,questions_after:questions.length,vocabulary_questions:vocabularyQuestions,vocabulary_stages:Math.ceil(vocabularyQuestions/20),application_questions:questions.length-vocabularyQuestions,application_stages:Math.ceil((questions.length-vocabularyQuestions)/20),stages:Math.ceil(questions.length/20),hidden:hidden.length,added:questions.filter(q=>!q.existing).length},
 };
}
