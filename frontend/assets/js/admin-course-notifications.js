import {api} from './api.js';
export function setupCourseNotifications(){
 const badge=document.querySelector('#course-pending-count');if(!badge)return;
 let loading=false,stopped=false;
 const refresh=async()=>{if(loading||document.hidden||stopped)return;loading=true;try{
  const {data}=await api('/api/v1/courses/admin/pending-count');
  const total=Number(data.total||0)+Number(data.qr_manual_pending||0);
  if(stopped)return;badge.textContent=total?String(total):'';badge.hidden=!total;
  badge.parentElement.title=total+' yêu cầu thanh toán đang chờ xác nhận';
 }catch{/* The counter must not block admin pages. */}finally{loading=false;}};
 refresh();const timer=setInterval(refresh,30000);
 document.addEventListener('visibilitychange',refresh);
 document.addEventListener('courses:orders-changed',refresh);
 window.addEventListener('pagehide',()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh);document.removeEventListener('courses:orders-changed',refresh);},{once:true});
}
