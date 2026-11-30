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
 '我':['俄','饿','鹅'],'你':['伱','您','他'],'好':['妇','如','妈'],'们':['问','门','闪'],
 '爸':['爹','爷','斧'],'哥':['歌','呵','可'],'弟':['第','剃','梯'],'妹':['味','昧','沫'],
 '姐':['组','租','祖'],'特':['待','持','恃'],'妈':['吗','码','骂'],'请':['情','清','晴'],
 '他':['她','地','池'],'她':['他','地','池'],'快':['块','决','诀'],'喝':['渴','揭','竭'],
 '问':['间','闻','闪'],'包':['抱','跑','泡'],'交':['校','较','饺'],'可':['河','呵','何'],
 '呢':['吧','吗','呗'],'马':['妈','吗','码'],'棵':['颗','课','果'],'朵':['设','没','机'],
 '条':['休','杂','亲'],'幅':['福','蝠','富'],'属':['嘱','瞩','屠'],'接':['捷','挤','授'],
 '是':['早','昰','旦'],'他':['她','地','池'],'她':['他','地','池'],'它':['宅','佗','安'],
 '女':['好','如','妈'],'男':['甥','勇','界'],'难':['谁','堆','准'],'新':['亲','薪','斩'],
 '旧':['目','日','白'],'叫':['叩','扣','叶'],'不':['木','下','个'],'谁':['难','准','堆'],
 '哪':['那','阿','啊'],'国':['困','园','囯'],'美':['姜','羔','羊'],'帅':['师','吊','币'],
 '很':['跟','根','恨'],'字':['学','季','孚'],'贵':['费','遗','贺'],'姓':['性','牲','胜'],
 '零':['雪','雷','需'],'一':['丨','二','十'],'二':['三','土','干'],'三':['王','丰','兰'],
 '四':['西','回','囚'],'五':['互','王','玉'],'六':['文','交','立'],'七':['匕','切','化'],
 '八':['人','入','公'],'九':['丸','凡','几'],'十':['干','千','土'],'这':['这','过','达'],
 '那':['哪','邢','邦'],'的':['勺','约','灼'],'有':['月','朋','肴'],'也':['他','她','地'],
 '小':['少','尘','尖'],'都':['者','猪','诸'],'忙':['忘','忌','快'],'贵姓':['贵姓','费性','遗牲'],
 '请':['情','清','晴'],'问':['间','闻','闪'],'进':['讲','井','并'],'坐':['座','挫','做'],
 '还':['坏','怀','环'],'大':['太','犬','天'],'去':['丢','云','支'],'了':['子','孑','予'],
 '远':['运','园','达'],'近':['听','所','斤'],'离':['璃','漓','禽'],'找':['我','戒','戎'],
 '钱':['线','浅','残'],'块':['快','决','诀'],'多':['夕','名','外'],'少':['小','沙','炒'],
 '再':['在','冉','两'],'来':['未','末','米'],'到':['倒','致','至'],'要':['耍','票','腰'],
 '想':['箱','霜','湘'],'吃':['气','乞','叱'],'茶':['荼','余','涂'],'喝':['渴','揭','竭'],
 '杯':['怀','坏','环'],'买':['卖','实','头'],'卖':['买','读','续'],'个':['介','人','大'],
 '斤':['斥','所','近'],'碗':['腕','豌','惋'],'饿':['俄','鹅','峨'],'快':['块','决','诀'],
 '几':['儿','九','凡'],'第':['弟','笛','梯'],'种':['和','钟','冲'],'树':['对','村','权'],
 '菜':['彩','采','菜'],'饭':['饮','饱','板'],'饱':['抱','跑','泡'],'慢':['漫','馒','曼'],
 '两':['雨','再','而'],'张':['涨','帐','账'],'只':['叹','叽','织'],'面':['而','西','百'],
 '本':['木','末','未'],'在':['左','存','圭'],'看':['着','者','省'],'做':['作','昨','故'],
 '干':['千','于','土'],'当':['挡','党','尝'],'办':['为','力','劝'],'弄':['开','并','井'],
 '搞':['稿','高','敲'],'坏':['怀','块','杯'],'对':['村','时','讨'],'教':['孝','考','者'],
 '能':['熊','態','態'],'会':['合','全','云'],'正':['止','歪','王'],'半':['羊','伴','拌'],
 '学':['字','觉','党'],'听':['近','所','折'],'说':['悦','脱','阅'],'读':['续','卖','赎'],
 '写':['与','军','冖'],'寄':['奇','骑','倚'],'收':['放','改','攻'],'取':['最','聚','敢'],
 '家':['冢','逐','逐'],'店':['站','点','占'],'就':['京','凉','惊'],'送':['关','美','达'],
 '给':['结','绘','级'],'住':['往','柱','注'],'跟':['很','根','恨'],'从':['丛','纵','众'],
 '往':['住','注','柱'],'前':['剪','箭','煎'],'后':['石','右','司'],'拐':['别','叧','另'],
 '米':['来','木','未'],'东':['冻','陈','练'],'西':['四','洒','晒'],'南':['献','喃','楠'],
 '北':['此','比','兆'],'边':['功','力','劝'],'上':['止','土','正'],'下':['不','个','卡'],
 '手':['毛','看','掌'],'走':['起','赶','超'],'左':['在','存','圭'],'右':['石','后','古'],
 '号':['口','亏','叶'],'月':['用','目','朋'],'年':['午','牛','生'],'每':['海','梅','悔'],
 '点':['占','店','站'],'分':['公','盆','贫'],'差':['着','羞','羊'],'真':['直','具','慎'],
 '最':['取','聚','敢'],'事':['吏','使','便'],'见':['贝','现','舰'],'尝':['党','常','掌'],
 '过':['这','达','运'],'天':['夫','大','太'],'牛':['午','生','年'],'龙':['尤','尤','尤'],
 '蛇':['它','池','驰'],'羊':['半','美','姜'],'鸡':['鸟','鸣','鸭'],'狗':['拘','够','句'],
 '猪':['诸','者','都'],'爱':['受','爰','暖'],'玩':['环','完','远'],'穿':['空','突','窜'],
 '热':['执','势','熟'],'冰':['水','永','决'],'吧':['吗','把','肥'],'打':['丁','订','灯'],
 '球':['救','求','珠'],'等':['寺','待','诗'],'开':['井','并','刑'],'骑':['奇','椅','崎'],
 '冷':['令','铃','邻'],'洗':['先','选','冼'],'和':['知','种','利'],'猫':['描','锚','苗'],
 '唱':['昌','倡','晶'],'歌':['哥','可','欠'],'常':['党','尝','掌'],'岁':['多','夕','名'],
 '口':['日','曰','回'],'救':['球','求','教'],'才':['寸','于','千'],
 '妈':['吗','码','骂'],'吗':['妈','码','骂'],'码':['妈','吗','骂'],'骂':['妈','吗','码'],
 '特':['待','持','恃'],'别':['列','到','利'],'列':['别','例','烈'],'待':['特','持','侍'],
 '未':['末','朱','味'],'末':['未','朱','抹'],'土':['士','干','十'],'日':['目','曰','白'],
 '人':['入','八','大'],'大':['太','犬','天'],'口':['日','曰','回'],'己':['已','巳','巴'],
 '木':['本','术','禾'],'王':['玉','主','丰'],'千':['干','于','午'],'牛':['午','生','年'],
 '门':['们','问','闪'],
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
  const form='hanzi',id=stableId(`${setId}:cumulative-application-v3:${sentence.hanzi}:meaning`),target=sentence.hanzi;
  const pool=sentences.map(s=>s.hanzi),options=similarHanziOptions(target,pool,id);
  add(id,{type:'choice',title:`Vận dụng từ bài 1–${number}`,prompt:`Vận dụng: Chọn câu Hán tự có nghĩa “${sentence.meaning}”.`,options,accepted:[target],explanation:`${sentence.hanzi} — ${sentence.meaning} Câu dùng từ trong danh sách bài ${number===1?'1':`1–${number}`}.`,difficulty:'medium',approved:true},{phase:'application',source_word:null,form,application_index:index,cumulative_through:number});
 }
 const hidden=allQuestions.filter(q=>enabled(q)&&!used.has(q.id));
 return {number,set_id:setId,source:source.source,sha256:source.sha256,words,questions,hidden,
  report:{lesson:number,entries:source.entries.length,words:words.length,questions_before:allQuestions.filter(enabled).length,questions_after:questions.length,vocabulary_questions:vocabularyQuestions,vocabulary_stages:Math.ceil(vocabularyQuestions/20),application_questions:questions.length-vocabularyQuestions,application_stages:Math.ceil((questions.length-vocabularyQuestions)/20),stages:Math.ceil(questions.length/20),hidden:hidden.length,added:questions.filter(q=>!q.existing).length},
 };
}
