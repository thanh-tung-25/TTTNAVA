import {mountChineseDictionary} from './chinese-dictionary.js';
export function configureChinesePage(profile,params){
 const korean=document.body.dataset.program==='korean';
 const title=document.querySelector('.chinese-pagebar h1');
 if(title)title.textContent=profile.course.title||(korean?'Tiếng Hàn':'Tiếng Trung HSK '+profile.course.level);
 document.body.classList.toggle('is-studying',params.has('set')||params.has('attempt')||params.get('view')==='hangeul');
 document.body.classList.toggle('is-speaking',params.get('mode')==='speak');
 const labels=korean?{notebook:'Sổ từ',history:'Kết quả học tập',tests:'Bài kiểm tra',game:'Đấu trường thú Tiếng Hàn',hangeul:'Học Hangeul'}:{notebook:'Sổ từ',history:'Kết quả học tập',tests:'Bài kiểm tra',game:'Đấu trường thú HSK','ai-chat':'Giao tiếp với AI',street:'Phố tiếng Trung'};
 document.title=(labels[params.get('view')]||(korean?'Bài học ':'Bài học ')+(profile.course.title||(korean?'Tiếng Hàn':'Tiếng Trung')))+' — TTNAVA';
 for(const a of document.querySelectorAll('.student-account-study-tools a')){
  if(new URL(a.href).searchParams.get('view')===params.get('view')&&params.has('view'))a.setAttribute('aria-current','page');
 }
 mountChineseDictionary(profile);
}
