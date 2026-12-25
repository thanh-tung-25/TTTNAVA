import { createHash } from 'node:crypto';

const words = [
 ['저','jeo','tôi','pronoun'],['이름','ireum','tên','noun'],['학생','haksaeng','học sinh; sinh viên','noun'],['선생님','seonsaengnim','giáo viên','noun'],['회사원','hoesawon','nhân viên công ty','noun'],['의사','uisa','bác sĩ','noun'],['한국','hanguk','Hàn Quốc','noun'],['베트남','beteunam','Việt Nam','noun'],['사람','saram','người','noun'],['친구','chingu','bạn bè','noun'],['학교','hakgyo','trường học','noun'],['회사','hoesa','công ty','noun'],['대학생','daehaksaeng','sinh viên đại học','noun'],['요리사','yorisa','đầu bếp','noun'],['간호사','ganhosa','y tá','noun'],['만나다','mannada','gặp','verb'],['소개하다','sogaehada','giới thiệu','verb'],['살다','salda','sống','verb'],['반갑다','bangapda','vui được gặp','adjective'],['안녕하세요','annyeonghaseyo','xin chào','expression'],['처음 뵙겠습니다','cheoeum boepgetseumnida','lần đầu được gặp','expression'],['잘 부탁드립니다','jal butakdeurimnida','mong được giúp đỡ','expression'],['어디','eodi','ở đâu','question word'],['무엇','mueot','cái gì','question word'],['나라','nara','đất nước','noun'],['저는','jeoneun','tôi (chủ đề câu)','pronoun + particle'],['이','i','tiểu từ chủ ngữ sau phụ âm','particle'],['가','ga','tiểu từ chủ ngữ sau nguyên âm','particle'],['은','eun','tiểu từ chủ đề sau phụ âm','particle'],['는','neun','tiểu từ chủ đề sau nguyên âm','particle'],['이에요','ieyo','là (sau danh từ có phụ âm cuối)','ending'],['예요','yeyo','là (sau danh từ không có phụ âm cuối)','ending'],['아니에요','anieyo','không phải','ending'],['무슨','museun','nào/loại gì','question word'],['직업','jigeop','nghề nghiệp','noun'],['학생증','haksaengjeung','thẻ học sinh/sinh viên','noun'],['이야기','iyagi','câu chuyện','noun'],['오늘','oneul','hôm nay','noun'],['처음','cheoeum','lần đầu','noun'],['저도','jeodo','tôi cũng','expression'],['네','ne','vâng; đúng','expression'],['아니요','aniyo','không','expression'],['만','man','mỗi/chỉ (tiểu từ)','particle'],['같이','gachi','cùng nhau','adverb'],['우리','uri','chúng tôi/chúng ta','pronoun']
].map(([korean,romanization,meaning,part_of_speech])=>({korean,romanization,meaning,part_of_speech}));

const lessonFacts = [
 {q:'저는 민수예요.',a:'Tôi là Minsu.',why:'저는 là “tôi” được nêu làm chủ đề; 민수예요 giới thiệu tên.'},
 {q:'저는 학생이에요.',a:'Tôi là học sinh/sinh viên.',why:'학생 kết thúc bằng phụ âm nên dùng 이에요.'},
 {q:'저는 의사예요.',a:'Tôi là bác sĩ.',why:'의사 kết thúc bằng nguyên âm nên dùng 예요.'},
 {q:'이름이 뭐예요?',a:'Tên bạn là gì?',why:'이름이 뭐예요? là cách hỏi tên lịch sự thân mật.'},
 {q:'어느 나라 사람이에요?',a:'Bạn là người nước nào?',why:'어느 나라 hỏi “nước nào”; 사람 là người.'},
 {q:'저는 베트남 사람이에요.',a:'Tôi là người Việt Nam.',why:'나라 이름 đứng trước 사람 để chỉ quốc tịch/xuất thân.'},
 {q:'만나서 반가워요.',a:'Rất vui được gặp bạn.',why:'Đây là lời chào khi làm quen.'},
 {q:'저는 회사원이에요.',a:'Tôi là nhân viên công ty.',why:'회사원 kết thúc bằng phụ âm nên dùng 이에요.'},
 {q:'저는 요리사예요.',a:'Tôi là đầu bếp.',why:'요리사 kết thúc bằng nguyên âm nên dùng 예요.'},
 {q:'저는 한국 사람이 아니에요.',a:'Tôi không phải người Hàn Quốc.',why:'아니에요 phủ định danh từ trong mẫu giới thiệu.'},
];
const hangul = [
 ['ㄱ','g/k'],['ㄴ','n'],['ㄷ','d/t'],['ㄹ','r/l'],['ㅁ','m'],['ㅂ','b/p'],['ㅅ','s'],['ㅇ','ng/âm đầu câm'],['ㅈ','j'],['ㅊ','ch bật hơi'],['ㅋ','k bật hơi'],['ㅌ','t bật hơi'],['ㅍ','p bật hơi'],['ㅎ','h'],
 ['ㅏ','a'],['ㅑ','ya'],['ㅓ','eo'],['ㅕ','yeo'],['ㅗ','o'],['ㅛ','yo'],['ㅜ','u'],['ㅠ','yu'],['ㅡ','eu'],['ㅣ','i'],['ㅐ','ae'],['ㅔ','e'],
 ['가','ㄱ + ㅏ'],['너','ㄴ + ㅓ'],['도','ㄷ + ㅗ'],['무','ㅁ + ㅜ'],['한','ㅎ + ㅏ + ㄴ'],['글','ㄱ + ㅡ + ㄹ'],['밥','ㅂ + ㅏ + ㅂ'],['집','ㅈ + ㅣ + ㅂ'],['문','ㅁ + ㅜ + ㄴ'],['강','ㄱ + ㅏ + ㅇ']
];
const norm=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('vi');
const hash=q=>createHash('sha256').update(JSON.stringify([q.type,q.category,q.prompt,q.options,q.accepted])).digest('hex');
function choice({category,prompt,answer,wrong,explanation,type='choice',audio_text}) {
 const options=[answer,...wrong.filter(x=>norm(x)!==norm(answer))].slice(0,4);
 return {kind:'question',data:{type,category,prompt,options,accepted:[answer],explanation,level:'beginner',book:1,lesson:1,topic:'Giới thiệu',difficulty:'easy',points:1,...(audio_text?{audio_text}:{}),approved:false}};
}
function lessonPilot(){
 const out=[];
 // 30 vocabulary checks use the authored lexicon in both direction and context.
 words.slice(0,15).forEach((w,i)=>{
  const others=words.filter(x=>x.korean!==w.korean);
  out.push(choice({category:'vocabulary',prompt:`Từ “${w.korean}” có nghĩa tiếng Việt nào?`,answer:w.meaning,wrong:others.slice(i,i+3).map(x=>x.meaning),explanation:`${w.korean} (${w.romanization}) có nghĩa là “${w.meaning}”.`}));
  out.push(choice({category:'vocabulary',prompt:`Chọn từ tiếng Hàn tương ứng với “${w.meaning}”.`,answer:w.korean,wrong:others.slice(i+3,i+6).map(x=>x.korean),explanation:`Đáp án là ${w.korean} (${w.romanization}).`}));
 });
 // 20 grammar questions assess four lesson rules with distinct examples.
 const grammar=[
  ['학생','이에요','예요','학생이에요','Danh từ 학생 kết thúc bằng phụ âm nên dùng 이에요.'],
  ['의사','예요','이에요','의사예요','Danh từ 의사 kết thúc bằng nguyên âm nên dùng 예요.'],
  ['이름','이','가','이름이','이름 kết thúc bằng phụ âm nên tiểu từ chủ ngữ là 이.'],
  ['저','는','은','저는','저 kết thúc bằng nguyên âm nên tiểu từ chủ đề là 는.']
 ];
 grammar.forEach(([stem,answer,wrong,full,why])=>{
  for(const prompt of [`Điền vào chỗ trống: ${stem} ___ .`,`Chọn cách viết đúng khi giới thiệu: “${stem} + (tiểu từ/đuôi phù hợp)”`,`Trong câu “${full}”, thành phần nối sau ${stem} là gì?`,`Câu nào dùng đúng hình thức sau ${stem}?`,`Quy tắc nào tạo ra dạng “${full}”?`]){
   out.push(choice({category:'grammar',prompt,answer:full,wrong:[`${stem}${wrong}`,`${stem}도`,`${stem}가 아닙니다`],explanation:why}));
  }
 });
 // 15 reading items are tied to two original short passages.
 const passages=[
  {text:'안녕하세요. 저는 린이에요. 베트남 사람이에요. 대학생이에요.',facts:[['린의 나라는 어디예요?','베트남','한국','일본','Đoạn văn nói 린 là người Việt Nam.'],['린의 직업/신분은 무엇이에요?','대학생','선생님','의사','린은 대학생이라고 tự giới thiệu.'],['린은 어느 나라 사람이에요?','베트남 사람','한국 사람','중국 사람','Câu 베트남 사람이에요 cho biết 린 là người Việt Nam.'],['린의 이름은 무엇이에요?','린','민수','수지','Người nói tự giới thiệu là 린.'],['첫 인사말은 무엇이에요?','안녕하세요','잘 부탁드립니다','안녕히 가세요','Đoạn bắt đầu bằng lời chào 안녕하세요.']]},
  {text:'안녕하세요. 저는 준호예요. 한국 사람이에요. 회사원이에요. 만나서 반가워요.',facts:[['준호는 어느 나라 사람이에요?','한국 사람','베트남 사람','미국 사람','Câu 한국 사람이에요 cho biết 준호 là người Hàn Quốc.'],['준호의 직업은 무엇이에요?','회사원','학생','요리사','준호 nói 회사원이에요.'],['준호는 누구를 만난 것이 기뻐요?','대화 상대','선생님','의사','만나서 반가워요 được nói với người đang làm quen.'],['이 글에서 준호의 이름은 무엇이에요?','준호','린','민수','Câu đầu tự giới thiệu tên 준호.'],['회사원 có nghĩa là 무엇이에요?','nhân viên công ty','giáo viên','sinh viên','회사원 có nghĩa là nhân viên công ty.']]}
  ,{text:'안녕하세요. 저는 수진이에요. 선생님이에요. 한국 사람이에요. 잘 부탁드립니다.',facts:[['수진의 직업은 무엇이에요?','선생님','의사','학생','수진 nói 선생님이에요.'],['수진은 어느 나라 사람이에요?','한국 사람','베트남 사람','중국 사람','Câu 한국 사람이에요 cho biết quốc tịch của 수진.'],['수진의 이름은 무엇이에요?','수진','준호','린','Người nói tự giới thiệu là 수진.'],['잘 부탁드립니다 là lời nói trong tình huống nào?','khi bắt đầu làm quen','khi hỏi địa điểm','khi từ chối','Đây là lời nói lịch sự khi bắt đầu quan hệ.'],['선생님 nghĩa là gì?','giáo viên','bác sĩ','đầu bếp','선생님 nghĩa là giáo viên.']]}
 ];
 passages.forEach((p,pi)=>p.facts.forEach(([prompt,answer,a,b,explanation])=>out.push(choice({category:'reading',prompt:`Đọc “${p.text}” rồi trả lời: ${prompt}`,answer,wrong:[a,b],explanation:`${explanation} (Bài đọc ${pi+1}.)`}))));
 // 15 listening items use server-side Korean TTS script; transcript is kept server side.
 const listens=[
  ['저는 민수예요.','Tên người nói là gì?','민수','준호','린','Nghe câu giới thiệu, tên sau 저는 là 민수.'],
  ['저는 학생이에요.','Người nói là ai?','học sinh/sinh viên','giáo viên','bác sĩ','학생이에요 nghĩa là “là học sinh/sinh viên”.'],
  ['저는 베트남 사람이에요.','Người nói đến từ nước nào?','Việt Nam','Hàn Quốc','Nhật Bản','베트남 사람이에요 nghĩa là “là người Việt Nam”.'],
  ['이름이 뭐예요?','Người nói đang hỏi điều gì?','tên','nghề nghiệp','địa chỉ','이름이 뭐예요? là câu hỏi tên.'],
  ['만나서 반가워요.','Người nói thể hiện ý gì?','vui được gặp','xin lỗi','tạm biệt','만나서 반가워요 nghĩa là vui được gặp.'],
  ['저는 선생님이에요.','Người nói làm nghề gì?','giáo viên','đầu bếp','y tá','선생님이에요 nghĩa là “là giáo viên”.'],
  ['저는 회사원이에요.','Người nói làm nghề gì?','nhân viên công ty','sinh viên','bác sĩ','회사원이에요 nghĩa là “là nhân viên công ty”.'],
  ['저는 요리사예요.','Người nói làm nghề gì?','đầu bếp','giáo viên','y tá','요리사예요 nghĩa là “là đầu bếp”.'],
  ['저는 한국 사람이 아니에요.','Người nói khẳng định điều gì?','không phải người Hàn Quốc','là người Hàn Quốc','không biết tiếng Hàn','아니에요 phủ định câu “là người Hàn Quốc”.'],
  ['잘 부탁드립니다.','Đây là lời nói phù hợp khi nào?','lúc bắt đầu làm quen','lúc hỏi tên','lúc hỏi quốc tịch','잘 부탁드립니다 thường dùng như lời kết lịch sự khi làm quen.'],
  ['저는 의사예요.','Người nói làm nghề gì?','bác sĩ','đầu bếp','giáo viên','의사예요 nghĩa là “là bác sĩ”.'],
  ['저는 대학생이에요.','Người nói là gì?','sinh viên đại học','học sinh tiểu học','y tá','대학생이에요 nghĩa là “là sinh viên đại học”.'],
  ['저는 선생님이에요.','Người nói giới thiệu điều gì?','nghề giáo viên','tên riêng','đất nước','선생님이에요 nêu nghề giáo viên.'],
  ['저는 베트남 사람이에요.','Người nói là người nước nào?','Việt Nam','Hàn Quốc','Mỹ','베트남 사람이에요 xác nhận người nói là người Việt Nam.'],
  ['처음 뵙겠습니다.','Đây là lời chào khi nào?','lần đầu gặp','đã thân quen lâu','chia tay','처음 뵙겠습니다 dùng khi lần đầu gặp một người.']
 ];
 listens.forEach(([audio_text,prompt,answer,a,b,explanation])=>out.push(choice({category:'listening',prompt,answer,wrong:[a,b],explanation,audio_text})));
 // 10 conversation choices check appropriate next turns.
 const dialogs=[
  ['A: 안녕하세요.','B đáp lời chào nào phù hợp?','안녕하세요.','학생이에요.','베트남 사람이에요.','Lời chào đáp lại phù hợp là 안녕하세요.'],
  ['A: 이름이 뭐예요?','B giới thiệu tên “민수” bằng câu nào?','저는 민수예요.','저는 학생이에요.','만나서 반가워요.','저는 민수예요 nghĩa là tôi là Minsu.'],
  ['A: 어느 나라 사람이에요?','B là người Việt Nam. B nói gì?','저는 베트남 사람이에요.','저는 베트남이에요.','저는 베트남 학생.','Mẫu trả lời đầy đủ là 저는 베트남 사람이에요.'],
  ['A: 만나서 반가워요.','Đáp lời tự nhiên là gì?','저도 반가워요.','이름이 뭐예요?','저는 회사예요.','저도 반가워요 nghĩa là tôi cũng vui được gặp bạn.'],
  ['A: 저는 선생님이에요.','A đang nói về điều gì?','nghề nghiệp','quốc tịch','tên','선생님이에요 giới thiệu nghề giáo viên.']
  ,['A: 어느 나라 사람이에요?','Câu hỏi này muốn biết gì?','quốc tịch/xuất thân','tên','nghề nghiệp','어느 나라 hỏi người đó thuộc nước nào.']
  ,['A: 저는 학생이에요.','A nói mình là gì?','học sinh/sinh viên','giáo viên','nhân viên công ty','학생이에요 nghĩa là “là học sinh/sinh viên”.']
  ,['A: 이름이 뭐예요? B: 저는 수진이에요.','B đang trả lời câu hỏi nào?','tên','nước xuất thân','nghề nghiệp','B tự giới thiệu tên 수진.']
  ,['A: 저는 한국 사람이 아니에요.','A đang nói điều gì?','không phải người Hàn Quốc','là người Hàn Quốc','là giáo viên','아니에요 tạo câu phủ định.']
  ,['A: 처음 뵙겠습니다.','Câu này hợp với tình huống nào?','lần đầu gặp','chào tạm biệt','hỏi đường','처음 뵙겠습니다 là lời chào trang trọng khi lần đầu gặp.']
 ];
 dialogs.forEach(([audio_text,prompt,answer,a,b,explanation])=>out.push(choice({category:'conversation',prompt,answer,wrong:[a,b],explanation,audio_text})));
 // 10 mixed checks integrate word meaning, endings and short exchanges.
 const mixed=[
  ['“친구” nghĩa là gì?','bạn bè','đất nước','công ty','친구 nghĩa là bạn bè.'],['Chọn câu “Tôi là giáo viên.”','저는 선생님이에요.','저는 선생님예요.','저는 선생님이예요.','선생님 kết thúc bằng phụ âm nên dùng 이에요.'],['“어디” dùng để hỏi gì?','ở đâu','cái gì','ai','어디 là từ để hỏi địa điểm.'],['Chọn câu phủ định “Tôi không phải người Hàn Quốc.”','저는 한국 사람이 아니에요.','저는 한국 사람이에요.','저는 한국 사람 예요.','아니에요 phủ định danh từ.'],['“소개하다” có nghĩa là gì?','giới thiệu','gặp','sống','소개하다 nghĩa là giới thiệu.'],['Chọn cách hỏi tên lịch sự thân mật.','이름이 뭐예요?','이름은 어디예요?','이름이 누구예요?','이름이 뭐예요? là cách hỏi tên.'],['“회사” nghĩa là gì?','công ty','trường học','bạn bè','회사 có nghĩa là công ty.'],['Chọn câu “Tôi là đầu bếp.”','저는 요리사예요.','저는 요리사이에요.','저는 요리사이예요.','요리사 kết thúc bằng nguyên âm nên dùng 예요.'],['“나라” nghĩa là gì?','đất nước','người','tên','나라 nghĩa là đất nước.'],['Chọn lời kết khi làm quen lịch sự.','잘 부탁드립니다.','뭐예요?','어디예요?','잘 부탁드립니다 là lời nói lịch sự khi bắt đầu quan hệ.']
 ];
 mixed.forEach(([prompt,answer,a,b,explanation])=>out.push(choice({category:'mixed',prompt,answer,wrong:[a,b],explanation})));
 return out;
}
function hangeulPilot(){
 const out=[];
 hangul.forEach(([symbol,reading],i)=>{
  const distract=hangul.filter((_,j)=>j!==i).slice(i%4,(i%4)+3).map(x=>x[1]);
  out.push({kind:'question',hangeul_section:i<14?'consonants':i<26?'vowels':'syllables',data:{type:'choice',category:'hangeul',prompt:`Chọn cách đọc/quy tắc ghép phù hợp với “${symbol}”.`,options:[reading,...distract],accepted:[reading],explanation:`${symbol} tương ứng ${reading} trong bảng Hangeul nhập môn.`,level:'beginner',difficulty:'easy',points:1,approved:false}});
 });
 return out;
}
export function generatePilot(scope){
 const items=scope==='hangeul'?hangeulPilot():scope==='ko-b1-l01'?lessonPilot():null;
 if(!items)throw new Error('Pilot scope không được hỗ trợ.');
 const seen=new Set();return items.map((item,index)=>({...item,position:index+1,hash:hash(item.data)})).filter(item=>{if(seen.has(item.hash))return false;seen.add(item.hash);return true;});
}
export function checkQuestion(item){
 const d=item?.data||{};const problems=[];
 if(item?.kind!=='question')problems.push('kind');
 if(!String(d.prompt||'').trim())problems.push('prompt');
 if(!String(d.explanation||'').trim())problems.push('explanation');
 if(!Array.isArray(d.accepted)||d.accepted.length!==1||!String(d.accepted[0]||'').trim())problems.push('single-answer');
 if(!Array.isArray(d.options)||new Set(d.options.map(norm)).size!==d.options.length||!d.options.some(x=>norm(x)===norm(d.accepted?.[0])))problems.push('options');
 if(!String(d.category||'').trim()||!String(d.level||'').trim())problems.push('metadata');
 if(d.category==='listening'&&!String(d.audio_url||'').trim())problems.push('audio-required');
 return {ok:problems.length===0,problems};
}
