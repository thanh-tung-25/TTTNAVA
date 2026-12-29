import {api,el,formatDate} from './api.js';
import {initPage,setDiamondProgram} from './ui-core.js';
import {enterCourse} from './course-context.js';
import {courseOrderView} from './course-order-view.js';

const grid=document.querySelector('#course-grid'),orders=document.querySelector('#course-orders'),dialog=document.querySelector('#course-dialog'),detail=document.querySelector('#course-detail'),notice=document.querySelector('#course-notice');
let courses=[],historyRows=[],filter='',momoReady=false,qrConfig={ready:false},watchId=null,watchTimer,freeTimer,watchBusy=false,lastCheck=0,watchUntil=0,qrWatchId=null,qrWatchTimer=null,qrWatchUntil=0,qrActive=null;
const registeringFree=new Set();
const money=value=>value==null?'Đang cập nhật học phí':new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}).format(value);
const p=(text,className='')=>el('p',{text,class:className});
const button=(text,fn,primary=false)=>el('button',{type:'button',class:'btn '+(primary?'btn-primary':'btn-ghost'),text,onclick:fn});
const qrStateLabels={pending:'Chờ thanh toán QR',submitted:'Chờ quản trị viên xác nhận',approved:'Đã thanh toán',rejected:'Đã từ chối',cancelled:'Đã hủy',expired:'Đã hết hạn'};
const paidRight=c=>Boolean(c.paid_origin||c.source==='order')&&!c.revoked_at;
const paidScheduled=c=>paidRight(c)&&new Date(c.starts_at)>new Date()&&(!c.expires_at||new Date(c.expires_at)>new Date());
function continuousAccessEnd(c){
 if(!c.unlocked)return null;
 let end=c.access_expires_at?new Date(c.access_expires_at).getTime():Infinity;
 const now=Date.now();
 if(c.grant_id&&!c.grant_revoked_at&&new Date(c.grant_starts_at).getTime()<=now&&new Date(c.grant_ends_at).getTime()>now)end=Math.max(end,new Date(c.grant_ends_at).getTime());
 if(paidRight(c)&&new Date(c.starts_at).getTime()<=end&&(!c.expires_at||new Date(c.expires_at).getTime()>now))end=Math.max(end,c.expires_at?new Date(c.expires_at).getTime():Infinity);
 return Number.isFinite(end)?end:null;
}
function estimatedPaidPeriod(c){
 const now=Date.now(),freeEnd=c.grant_id&&!c.grant_revoked_at&&new Date(c.grant_starts_at).getTime()<=now?new Date(c.grant_ends_at).getTime():now;
 const paidEnd=paidRight(c)&&c.expires_at?new Date(c.expires_at).getTime():now;
 const starts=Math.max(now,freeEnd,paidEnd);
 return {starts,ends:c.duration_days==null?null:starts+Number(c.duration_days)*86400000};
}
function renderCourses(){
 grid.replaceChildren(...courses.filter(c=>!filter||c.kind===filter).map(c=>{
  const free=Boolean(c.free_now&&!c.revoked_at&&!c.grant_revoked_at),individual=c.access_category==='admin_free',label=c.access_category==='paid'?'✓ Đã thanh toán':individual?'🎁 Được cấp miễn phí':c.unlocked?'✓ Đã mở khóa':free?'🎁 Đang nhận miễn phí':c.grant_revoked_at?'Đã thu hồi miễn phí':c.grant_ends_at&&new Date(c.grant_ends_at)<=new Date()?'Hết hạn miễn phí':c.revoked_at?'Đã thu hồi':c.expires_at&&new Date(c.expires_at)<=new Date()?'Hết hạn':'Chưa mở khóa';
  const action=button(c.unlocked?'Vào học':free?registeringFree.has(c.id)?'Đang đăng ký…':'Đăng ký miễn phí':'Xem khóa học',event=>c.unlocked?enterCourse(c):free?registerFree(c,event):showCourse(c),Boolean(c.unlocked||free));
  action.disabled=!c.unlocked&&registeringFree.has(c.id);
  const card=el('article',{class:'course-tile'},[
   el('span',{class:'course-lock'+(c.unlocked?' open':''),text:label}),el('img',{src:'/assets/images/mascot-'+(['chinese','korean'].includes(c.kind)?'bunny':'lion')+'.svg',alt:'',width:86,height:92}),
  el('h3',{text:c.title}),p(c.description),p(individual?'Được cấp miễn phí':c.access_category==='paid'?money(c.price_vnd):free?'Miễn phí · 0đ':money(c.price_vnd),'course-price'),
   p(c.access_category==='paid'||individual?(c.access_expires_at?'Quyền học đến '+formatDate(c.access_expires_at,false):'Quyền học không giới hạn thời hạn'):free?'Học miễn phí 1 năm từ ngày đăng ký khóa học':c.duration_days?c.duration_days+' ngày kể từ khi thanh toán thành công':'Thanh toán một lần · Học không giới hạn thời hạn'),
   ...(free?[p('Nhận đăng ký miễn phí đến '+formatDate(c.free_ends_at)+' · 1 năm từ ngày đăng ký khóa học','course-free-tag')]:c.free_starts_at?[p('Mở đăng ký miễn phí từ '+formatDate(c.free_starts_at),'course-free-tag')]:[]),
   ...(c.grant_id&&!c.grant_revoked_at&&new Date(c.grant_starts_at)>new Date()?[p('Được cấp miễn phí từ '+formatDate(c.grant_starts_at)+' đến '+formatDate(c.grant_ends_at),'course-free-tag')]:[]),
   action
  ]);
  if(paidScheduled(c))card.append(p('Đã mua gói tiếp theo · Bắt đầu '+formatDate(c.starts_at)+(c.expires_at?' · Học đến '+formatDate(c.expires_at):' · Không giới hạn thời hạn'),'course-paid-scheduled'));
  const end=continuousAccessEnd(c),remaining=end==null?null:end-Date.now();
  if(remaining>0&&remaining<=7*86400000)card.append(p('⏳ Quyền học còn '+Math.max(1,Math.ceil(remaining/86400000))+' ngày · Hết hạn '+formatDate(end),'course-expiring'));
  if((c.access_category==='campaign'||individual)&&!paidScheduled(c))card.append(el('button',{type:'button',class:'btn btn-ghost course-buy-extra',text:'Mua quyền học sau thời gian miễn phí',onclick:()=>showCourse(c)}));
  return card;
 }));
}
async function registerFree(c,event){
 if(registeringFree.has(c.id))return;
 const trigger=event?.currentTarget,originalText=trigger?.textContent;registeringFree.add(c.id);
 if(trigger){trigger.disabled=true;trigger.textContent='Đang đăng ký…';}
 notice.textContent='Đang đăng ký miễn phí '+c.title+'…';
 const status=detail.querySelector('.course-free-registration-status');if(status)status.textContent='Đang đăng ký…';
 try{
  const {data}=await api('/api/v1/courses/'+encodeURIComponent(c.id)+'/register-free',{method:'POST'});
  if(dialog.open)dialog.close();
  const until=data.course.access_expires_at;
  notice.replaceChildren(p((data.registered?'Đăng ký miễn phí thành công. ':'Bạn đã có quyền học. ')+c.title+(until?' · Học đến '+formatDate(until):'')),button('Vào học',()=>enterCourse(data.course),true));
  try{await refresh();}catch{notice.append(p('Quyền học đã được lưu. Bạn có thể bấm Vào học hoặc tải lại danh sách khóa.'));}
 }catch(e){
  notice.textContent=e.message;if(status)status.textContent=e.message;
  if(e.code==='FREE_PERIOD_CLOSED')await refresh().catch(()=>{});
 }finally{registeringFree.delete(c.id);if(trigger){trigger.disabled=false;trigger.textContent=originalText;}renderCourses();}
}
function showCourse(c){
 if(c.free_now&&!c.unlocked&&!c.revoked_at&&!c.grant_revoked_at){
  detail.replaceChildren(el('header',{class:'checkout-heading'},[el('div',{},[p('ĐĂNG KÝ MIỄN PHÍ','checkout-eyebrow'),el('h2',{id:'checkout-title',text:c.title}),p(c.description)]),el('div',{class:'checkout-price'},[el('strong',{text:'0đ'}),el('span',{text:'1 năm từ ngày đăng ký khóa học'})])]),p('Nhận đăng ký đến '+formatDate(c.free_ends_at)+'. Quyền đã nhận vẫn giữ đủ thời hạn sau khi đợt kết thúc.'),button('Đăng ký miễn phí',event=>registerFree(c,event),true),p('','course-free-registration-status'));
  dialog.setAttribute('aria-labelledby','checkout-title');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return;
 }
 const period=estimatedPaidPeriod(c),continues=period.starts>Date.now()+1000;
 const validPrice=c.active&&c.price_vnd!=null&&Number(c.price_vnd)>=1000&&Number(c.price_vnd)<=50000000;
 const methods=el('div',{class:'checkout-methods'});
 detail.replaceChildren(el('header',{class:'checkout-heading'},[
  el('div',{},[p('ĐĂNG KÝ KHÓA HỌC','checkout-eyebrow'),el('h2',{id:'checkout-title',text:c.title}),p(c.description,'checkout-description')]),
  el('div',{class:'checkout-price'},[el('strong',{text:money(c.price_vnd)}),el('span',{text:c.duration_days?c.duration_days+' ngày · '+(continues?'Nối tiếp quyền đang có':'Từ khi thanh toán thành công'):'Thanh toán một lần · Không giới hạn thời hạn'})])
 ]),methods);
 if(c.free_now)methods.append(p('Đợt nhận đăng ký miễn phí kết thúc '+formatDate(c.free_ends_at)+'. Học sinh đăng ký khóa trong đợt được cấp 1 năm từ ngày đăng ký khóa học.'));
 if(c.access_category==='admin_free')methods.append(p('Bạn được cấp miễn phí'+(c.access_expires_at?' đến '+formatDate(c.access_expires_at):'')+'. Gói mua thêm nối tiếp sau thời gian miễn phí còn lại.'));
 if(continues)methods.append(p('Dự kiến gói mới bắt đầu '+formatDate(period.starts)+(period.ends?' và học đến '+formatDate(period.ends):', không giới hạn thời hạn')+'.','course-paid-scheduled'));
 if(!momoReady&&!qrConfig.ready)methods.append(el('p',{class:'momo-checkout checkout-message',text:'Thanh toán MoMo đang chờ quản trị viên kết nối. Bạn vui lòng quay lại sau.'}));
 else if(!validPrice)methods.append(el('p',{class:'momo-checkout checkout-message',text:'Khóa học đang chờ cập nhật học phí.'}));
 else{
  if(momoReady){
   const error=p('','course-form-error'),box=el('section',{class:'momo-checkout'},[el('h3',{text:'Thanh toán qua MoMo for Business'}),p('Mỗi lượt thanh toán có mã đơn riêng. Khóa học tự mở sau khi MoMo xác nhận giao dịch thành công.')]);
   const pay=button('Tiếp tục thanh toán MoMo',async()=>{
    pay.disabled=true;error.textContent='Đang tạo phiên thanh toán…';
    try{const {data}=await api('/api/v1/courses/orders',{method:'POST',body:{course_id:c.id}});
     if(data.status==='approved'){dialog.close();await refresh();notice.textContent='Khóa học đã được mở.';return;}
     if(data.pay_url){location.assign(data.pay_url);return;}
     error.textContent='Phiên thanh toán đang được tạo. Bạn đợi một chút rồi thử lại.';
    }catch(e){error.textContent=e.message;}finally{pay.disabled=false;}
   },!qrConfig.ready);
   box.append(pay,error,p('Bạn sẽ chuyển đến trang thanh toán MoMo để mở ứng dụng hoặc quét mã QR.'));
   methods.append(box);
  }
  if(qrConfig.ready){
   const error=p('','course-form-error'),box=el('section',{class:'momo-checkout momo-qr-manual'},[
    el('h3',{text:'Thanh toán bằng QR MoMo cá nhân'}),
    p('Quét mã QR bằng ứng dụng MoMo, chuyển đúng số tiền và ghi mã đơn vào nội dung chuyển khoản. Quản trị viên sẽ đối soát và xác nhận thủ công.')
   ]);
   const qrPay=button('Tạo mã QR thanh toán',()=>startQrOrder(c,methods),!momoReady);
   box.append(qrPay,error,p('Mã đơn có hiệu lực 24 giờ. Khóa học chỉ mở sau khi quản trị viên đối soát giao dịch thành công.'));
   methods.append(box);
  }
 }
 dialog.setAttribute('aria-labelledby','checkout-title');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
async function startQrOrder(c,host){
 host.replaceChildren(p('Đang tạo đơn QR MoMo…','checkout-message'));
 try{
  const {data}=await api('/api/v1/courses/orders/qr',{method:'POST',body:{course_id:c.id}});
  await refresh().catch(()=>{});
  renderQrOrder(c,data,host);
  watchQrOrder(data.id);
 }catch(e){
  host.replaceChildren(el('section',{class:'momo-checkout'},[el('h3',{text:'Chưa thể tạo đơn QR'}),p(e.message),button('Quay lại',()=>showCourse(c),true)]));
 }
}
function renderQrOrder(c,order,host){
 qrActive={order,course:c,host};
 const active=order.status==='pending'&&['pending','submitted'].includes(order.state);
 const error=p('','course-form-error');
 const scan=el('section',{class:'checkout-scan'},[
  el('span',{class:'checkout-step',text:'1 · QUÉT MÃ MOMO'}),
  el('h3',{text:qrStateLabels[order.state]||'Thanh toán QR MoMo'}),
  qrConfig.image_url
   ?el('figure',{class:'payment-qr-box'},[el('img',{class:'payment-qr-image',src:qrConfig.image_url,alt:'QR MoMo cá nhân của người nhận',width:260,height:260}),el('figcaption',{text:'Mở ứng dụng MoMo và quét mã để chuyển tiền'})])
   :p('Ảnh QR MoMo đang được quản trị viên cập nhật.','checkout-message'),
  ...(qrConfig.receiver_name?[p('Người nhận: '+qrConfig.receiver_name+(qrConfig.phone?' · '+qrConfig.phone:''),'qr-recipient')]:[]),
  p('Kiểm tra đúng người nhận, số tiền và nội dung chuyển khoản trước khi xác nhận trên ứng dụng MoMo.','checkout-scan-note')
 ]);
 const copy=button('Sao chép',async()=>{try{await navigator.clipboard.writeText(order.order_code);copy.textContent='Đã sao chép';setTimeout(()=>{if(copy.isConnected)copy.textContent='Sao chép';},1800);}catch{error.textContent='Bạn có thể chọn và sao chép mã đơn bên cạnh.';}},true);
 const recipient=el('section',{class:'checkout-recipient'},[
  el('span',{class:'checkout-label',text:'THÔNG TIN CHUYỂN KHOẢN'}),
  ...(qrConfig.instructions?[el('div',{class:'payment-instructions',text:qrConfig.instructions})]:[]),
  el('div',{class:'payment-summary'},[
   el('div',{class:'checkout-amount'},[el('span',{text:'Số tiền cần chuyển'}),el('strong',{text:money(order.amount_vnd)})]),
   el('span',{class:'checkout-label',text:'NỘI DUNG CHUYỂN KHOẢN (BẮT BUỘC)'}),
   el('div',{class:'checkout-reference'},[el('code',{text:order.order_code}),copy]),
   el('span',{class:'checkout-label',text:'HẠN THANH TOÁN'}),
   p(formatDate(order.expires_at))
  ])
 ]);
 const right=el('div',{class:'checkout-information'});
 if(active&&order.state==='pending'){
  const form=el('form',{class:'course-form checkout-confirm'});
  const submitBtn=el('button',{type:'submit',class:'btn btn-primary',text:'Tôi đã chuyển khoản · Gửi xác nhận'});
  form.append(
   el('span',{class:'checkout-step',text:'2 · SAU KHI CHUYỂN KHOẢN'}),
   el('h3',{text:'Gửi xác nhận thanh toán'}),
   p('Nhập họ tên người chuyển tiền đúng như trên ứng dụng MoMo hoặc sao kê ngân hàng để quản trị viên đối soát.','checkout-note'),
   el('label',{},[el('span',{text:'Tên người chuyển khoản'}),el('input',{name:'payer_name',type:'text',maxlength:120,minlength:2,required:'',autocomplete:'name',placeholder:'Họ và tên chủ tài khoản / ví MoMo'})]),
   error,submitBtn,
   p('Sau khi gửi, đơn ở trạng thái chờ quản trị viên xác nhận. Bạn có thể đóng cửa sổ này và theo dõi trong mục Quyền học & lịch sử đăng ký.','checkout-approval')
  );
  form.onsubmit=async event=>{
   event.preventDefault();error.textContent='';
   const payer_name=form.elements.payer_name.value.trim();
   if(payer_name.length<2){error.textContent='Vui lòng nhập tên người chuyển khoản (ít nhất 2 ký tự).';return;}
   submitBtn.disabled=true;
   try{
    const {data}=await api('/api/v1/courses/orders/qr/'+encodeURIComponent(order.id)+'/submit',{method:'POST',body:{order_code:order.order_code,payer_name}});
    await refresh().catch(()=>{});
    renderQrOrder(c,data,host);
    watchQrOrder(data.id);
    notice.textContent='Đã gửi yêu cầu xác nhận thanh toán. Vui lòng chờ quản trị viên đối soát.';
   }catch(e){error.textContent=e.message;submitBtn.disabled=false;}
  };
  right.append(recipient,form);
 }else if(active&&order.state==='submitted'){
  const statusBox=el('section',{class:'checkout-confirm checkout-qr-status'},[
   el('span',{class:'checkout-step',text:'2 · ĐÃ GỬI XÁC NHẬN'}),
   el('h3',{text:'Đang chờ quản trị viên xác nhận'}),
   p('Người chuyển: '+(order.payer_name||'—')),
   p('Gửi lúc: '+formatDate(order.submitted_at)),
   p('Quản trị viên sẽ kiểm tra giao dịch MoMo hoặc sao kê và mở khóa khóa học. Trạng thái tự cập nhật khi được xác nhận.')
  ]);
  const check=button('Kiểm tra trạng thái',()=>checkQrStatus(order.id,true),true);
  const cancel=button('Hủy đơn',()=>cancelQrOrder(c,order,host),true);
  statusBox.append(el('div',{class:'checkout-actions'},[check,cancel]));
  right.append(recipient,statusBox);
 }else if(order.state==='approved'){
  const box=el('section',{class:'checkout-confirm'},[
   el('span',{class:'checkout-step',text:'HOÀN TẤT'}),
   el('h3',{text:'Đã xác nhận thanh toán'}),
   p('Quyền học khóa '+c.title+' đã được ghi nhận.'),
   button('Vào học',async()=>{dialog.close();await refresh().catch(()=>{});const target=courses.find(item=>item.id===c.id);if(target)enterCourse(target);},true)
  ]);
  right.append(recipient,box);
 }else{
  const rejected=order.state==='rejected',expired=order.state==='expired';
  const box=el('section',{class:'checkout-confirm'},[
   el('span',{class:'checkout-step',text:'KHÔNG THỂ TIẾP TỤC'}),
   el('h3',{text:qrStateLabels[order.state]||'Đơn đã đóng'}),
   p(rejected?'Lý do: '+(order.rejection_reason||order.review_note||'Quản trị viên từ chối đơn này.'):expired?'Đơn QR đã hết hạn sau 24 giờ. Vui lòng tạo đơn mới nếu bạn chưa chuyển khoản.':'Đơn đã bị hủy.'),
   button('Tạo đơn QR mới',()=>startQrOrder(c,host),true)
  ]);
  right.append(recipient,box);
 }
 host.replaceChildren(el('div',{class:'checkout-layout'},[scan,right]));
}
async function cancelQrOrder(c,order,host){
 if(!confirm('Hủy đơn QR '+order.order_code+'? Nếu bạn đã chuyển khoản, hãy để quản trị viên đối soát thay vì hủy.'))return;
 try{
  const {data}=await api('/api/v1/courses/orders/qr/'+encodeURIComponent(order.id)+'/cancel',{method:'POST'});
  stopQrWatch(order.id);
  await refresh();
  if(host&&qrActive?.order?.id===order.id&&dialog.open)renderQrOrder(c,data,host);
  notice.textContent='Đã hủy đơn QR.';
 }catch(e){notice.textContent=e.message;}
}
function stopQrWatch(id){
 if(id&&qrWatchId!==id)return;
 clearInterval(qrWatchTimer);qrWatchTimer=null;qrWatchId=null;
}
function watchQrOrder(id){
 if(!id)return;
 if(qrWatchId===id&&qrWatchTimer)return;
 stopQrWatch();
 qrWatchId=id;qrWatchUntil=Date.now()+10*60000;
 qrWatchTimer=setInterval(async()=>{
  if(Date.now()>qrWatchUntil){stopQrWatch(id);return;}
  if(document.hidden)return;
  try{
   const {data}=await api('/api/v1/courses/orders/'+encodeURIComponent(id));
   if(data.payment_method!=='momo_qr_manual'){stopQrWatch(id);return;}
   if(data.status!=='pending'||!['pending','submitted'].includes(data.state)){
    stopQrWatch(id);
    await refresh().catch(()=>{});
    if(data.state==='approved')notice.replaceChildren(p('Thanh toán thành công. Quyền học đã được ghi nhận.'),button('Vào học '+data.title,()=>enterCourse(courses.find(c=>c.id===data.course_id)),true));
    else notice.textContent='Đơn QR '+data.order_code+': '+(qrStateLabels[data.state]||data.state)+(data.rejection_reason?' · '+data.rejection_reason:'');
    if(qrActive&&qrActive.order.id===id&&dialog.open)renderQrOrder(qrActive.course,data,qrActive.host);
   }
  }catch{/* Keep polling quietly until timeout or manual refresh. */}
 },5000);
}
async function checkQrStatus(id,manual=false){
 try{
  const {data}=await api('/api/v1/courses/orders/'+encodeURIComponent(id));
  if(!['pending','submitted'].includes(data.state)||data.status!=='pending'){
   stopQrWatch(id);
   await refresh();
   if(data.state==='approved')notice.replaceChildren(p('Thanh toán thành công. Quyền học đã được ghi nhận.'),button('Vào học '+data.title,()=>enterCourse(courses.find(c=>c.id===data.course_id)),true));
   else if(manual)notice.textContent='Đơn QR '+data.order_code+': '+(qrStateLabels[data.state]||data.state)+(data.rejection_reason?' · '+data.rejection_reason:'');
  }else if(manual)notice.textContent='Đơn QR đang ở trạng thái: '+(qrStateLabels[data.state]||data.state)+'.';
  if(qrActive&&qrActive.order.id===id&&dialog.open)renderQrOrder(qrActive.course,data,qrActive.host);
  return data;
 }catch(e){if(manual)notice.textContent=e.message;return null;}
}
async function checkPayment(id,manual=false){
 if(watchBusy)return;watchBusy=true;
 try{
  const query=manual||Date.now()-lastCheck>=30000;
  if(query)lastCheck=Date.now();
  const {data}=await api('/api/v1/courses/orders/'+encodeURIComponent(id)+(query?'/check':''),query?{method:'POST'}:{});
  if(data.status==='approved'){
   stopWatch();await refresh();notice.replaceChildren(p('Thanh toán thành công. Quyền học đã được ghi nhận.'),button('Vào học '+data.title,()=>enterCourse(courses.find(c=>c.id===data.course_id)),true));
  }else if(manual)notice.textContent='MoMo chưa xác nhận thanh toán thành công. Nếu bạn vừa thanh toán, hãy chờ một chút rồi kiểm tra lại.';
 }catch(e){if(manual)notice.textContent=e.message;}finally{watchBusy=false;}
}
function stopWatch(){clearInterval(watchTimer);watchId=null;}
function watchPayment(id){stopWatch();watchId=id;watchUntil=Date.now()+10*60000;lastCheck=0;checkPayment(id,true);watchTimer=setInterval(()=>{if(Date.now()>watchUntil){stopWatch();return;}if(!document.hidden)checkPayment(id);},5000);}
function renderHistory(){
 const paid=courses.filter(c=>c.paid_origin||c.source==='order');
 const free=courses.filter(c=>c.access_category==='admin_free'&&!historyRows.some(o=>o.course_id===c.id&&o.display_status==='admin_free'));
 orders.replaceChildren(...paid.map(c=>el('article',{class:'course-order'},[
  el('div',{},[el('strong',{text:c.title}),p(c.paid_origin==='existing'?'Quyền học chuyển tiếp · Giữ nguyên các khóa và thời hạn đang có':'Quyền học đã thanh toán'),...(paidScheduled(c)?[p('Gói mua tiếp bắt đầu '+formatDate(c.starts_at))]:[]),p(c.revoked_at?'Quyền học đã thu hồi':c.expires_at?'Thời hạn đến '+formatDate(c.expires_at):'Không giới hạn thời hạn')]),el('span',{class:'course-status',text:'✓ Đã thanh toán'}),...(c.unlocked?[button('Vào học',()=>enterCourse(c))]:[])
 ])),...free.map(c=>el('article',{class:'course-order'},[el('div',{},[el('strong',{text:c.title}),p('Miễn phí · 0đ'),p(c.access_expires_at?'Quyền học đến '+formatDate(c.access_expires_at):'Được cấp miễn phí')]),el('span',{class:'course-status',text:'Được cấp miễn phí'}),...(c.unlocked?[button('Vào học',()=>enterCourse(c))]:[])])),...historyRows.map(o=>{
  const view=courseOrderView(o);
  const details=view.free?el('details',{},[el('summary',{text:'Thông tin đăng ký cũ'}),p('Số tiền trên đăng ký cũ: '+money(o.amount_vnd)),p('Trạng thái bản ghi cũ: '+view.originalLabel),p('Mã đơn: '+o.id),...(o.review_note?[p(o.review_note)]:[])]) : view.qr?el('details',{},[el('summary',{text:'Thông tin đơn QR'}),p('Mã đơn QR: '+o.order_code),p('Hạn thanh toán: '+formatDate(o.qr_expires_at)),...(o.qr_payer_name?[p('Người chuyển khai báo: '+o.qr_payer_name)]:[]),...(o.qr_submitted_at?[p('Gửi xác nhận: '+formatDate(o.qr_submitted_at))]:[]),...(o.qr_rejection_reason?[p('Lý do từ chối: '+o.qr_rejection_reason)]:[]),...(o.qr_transaction_id?[p('Mã giao dịch: '+o.qr_transaction_id)]:[]),...(o.review_note?[p(o.review_note)]:[]),p('Mã đơn hệ thống: '+o.id)]) : null;
  const actions=el('div',{class:'checkout-actions'}),box=el('article',{class:'course-order'},[el('div',{},[el('strong',{text:o.title}),p(money(view.amount)+' · '+formatDate(o.created_at)),...(view.period?[p(view.period)]:[]),...(details?[details]:[p('Mã đơn: '+o.id),...(o.review_note?[p(o.review_note)]:[])])]),el('span',{class:'course-status',text:view.label}),actions]);
  if(o.status==='pending'&&o.momo_state){
   if(o.pay_url)actions.append(el('a',{class:'btn btn-primary',href:o.pay_url,text:'Tiếp tục MoMo'}));
   else actions.append(button('Tạo lại phiên',()=>showCourse(courses.find(c=>c.id===o.course_id))));
   actions.append(button('Kiểm tra kết quả',()=>{watchPayment(o.id);notice.textContent='Đang kiểm tra thanh toán MoMo…';}));
  }else if(o.status==='pending'&&o.qr_state){
   actions.append(button('Xem QR / thanh toán',()=>{
    const course=courses.find(item=>item.id===o.course_id);
    if(!course){notice.textContent='Không tìm thấy thông tin khóa học.';return;}
    showCourse(course);
    const host=detail.querySelector('.checkout-methods');
    if(host)renderQrOrder(course,{
     id:o.id,course_id:o.course_id,title:o.title,amount_vnd:o.amount_vnd,duration_days:o.duration_days,status:o.status,state:o.qr_state,qr_state:o.qr_state,
     order_code:o.order_code,payer_name:o.qr_payer_name||o.payer_name||'',expires_at:o.qr_expires_at,submitted_at:o.qr_submitted_at,transaction_id:o.qr_transaction_id,
     received_amount_vnd:o.qr_received_amount_vnd,late_confirmed:Boolean(Number(o.qr_late_confirmed)),rejection_reason:o.qr_rejection_reason||o.review_note||'',
     review_note:o.review_note||'',created_at:o.created_at,confirmed_at:o.qr_confirmed_at,rejected_at:o.qr_rejected_at,reviewed_at:o.reviewed_at
    },host);
   },true));
   actions.append(button('Kiểm tra trạng thái',()=>checkQrStatus(o.id,true)));
  }else if(!o.momo_state&&!o.qr_state&&!view.free)box.querySelector('div').append(p('Bản ghi trước đây được giữ trong lịch sử. Thanh toán mới sử dụng MoMo.'));
  if(o.status==='pending'&&o.momo_state)actions.append(button('Hủy đơn',async event=>{
   if(!confirm('Hủy đơn này? Nếu đã thanh toán, hãy chọn Kiểm tra kết quả trước.'))return;
   const b=event.currentTarget;b.disabled=true;try{await api('/api/v1/courses/orders/'+o.id+'/cancel',{method:'POST'});if(watchId===o.id)stopWatch();await refresh();}catch(e){notice.textContent=e.message;b.disabled=false;}
  }));
  if(o.status==='pending'&&o.qr_state)actions.append(button('Hủy đơn',async event=>{
   if(!confirm('Hủy đơn QR '+o.order_code+'? Nếu đã chuyển khoản, hãy đợi quản trị viên đối soát.'))return;
   const b=event.currentTarget;b.disabled=true;try{await api('/api/v1/courses/orders/qr/'+o.id+'/cancel',{method:'POST'});stopQrWatch(o.id);await refresh();}catch(e){notice.textContent=e.message;b.disabled=false;}
  }));
  return box;
 }));
 if(!paid.length&&!free.length&&!historyRows.length)orders.append(p('Chưa có đăng ký. Chọn một khóa để nhận miễn phí hoặc xem học phí.'));
 const pendingQr=historyRows.find(o=>o.status==='pending'&&['pending','submitted'].includes(o.qr_state));
 if(pendingQr){if(qrWatchId!==pendingQr.id)watchQrOrder(pendingQr.id);}else if(qrWatchId)stopQrWatch();
}
async function refresh(){
 const [catalog,history,payment]=await Promise.all([api('/api/v1/courses'),api('/api/v1/courses/orders'),api('/api/v1/courses/payment-status')]);
 courses=catalog.data;historyRows=history.data;momoReady=payment.data.ready;qrConfig=payment.data.momo_qr_manual||{ready:false};renderCourses();renderHistory();
 clearTimeout(freeTimer);
 const deadlines=courses.map(continuousAccessEnd).filter(end=>end!=null).flatMap(end=>[end-7*86400000,end-3*86400000,end-86400000,end]);
 const next=[...courses.flatMap(c=>[c.free_starts_at,c.free_ends_at,c.grant_starts_at,c.grant_ends_at,c.access_expires_at,c.starts_at]).filter(Boolean).map(v=>new Date(v).getTime()),...deadlines].map(time=>time-Date.now()).filter(ms=>ms>0).sort((a,b)=>a-b)[0];
 if(next!=null)freeTimer=setTimeout(()=>refresh().catch(e=>notice.textContent=e.message),Math.min(next+500,2147483000));
}
function syncProgram(){setDiamondProgram(filter);const url=new URL(location.href);if(filter)url.searchParams.set('program',filter);else url.searchParams.delete('program');history.replaceState(null,'',url.pathname+url.search+url.hash);}
document.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{filter=b.dataset.kind;syncProgram();document.querySelectorAll('[data-kind]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));document.querySelector('#course-heading').textContent='Khóa học '+({primary:'Tiểu học',secondary:'THCS',highschool:'THPT',chinese:'Tiếng Trung',korean:'Tiếng Hàn'}[filter]);renderCourses();});
document.querySelector('#all-courses').onclick=()=>{filter='';syncProgram();document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed','false'));document.querySelector('#course-heading').textContent='Tất cả khóa học';renderCourses();};
document.querySelector('.dialog-close').onclick=()=>dialog.close();document.querySelector('#refresh-orders').onclick=()=>refresh().catch(e=>notice.textContent=e.message);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(watchId)checkPayment(watchId);if(qrWatchId)checkQrStatus(qrWatchId);refresh().catch(()=>{});}});
window.addEventListener('pagehide',()=>{stopWatch();stopQrWatch();clearTimeout(freeTimer);},{once:true});
initPage('student','courses').then(async()=>{
 const params=new URLSearchParams(location.search);if(params.has('locked'))notice.textContent='Quyền học đã hết hạn hoặc khóa học chưa được mở. Bạn có thể xem lịch miễn phí và học phí bên dưới.';
 await refresh();const kind=params.get('program');if(['primary','secondary','highschool','chinese','korean'].includes(kind))document.querySelector('[data-kind='+kind+']')?.click();
 const id=params.get('payment');if(id&&/^[0-9a-f-]{36}$/iu.test(id)){notice.textContent='Đang xác nhận kết quả thanh toán MoMo…';watchPayment(id);}
}).catch(e=>notice.textContent=e.message);
