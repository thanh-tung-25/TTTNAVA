import {api,el,formatDate} from './api.js';
import {initPage} from './ui-core.js';
import './admin-course-tabs.js';
import {isSuperAdmin} from './admin-permissions.js';
import {createFreeGrantDialog} from './admin-free-grants.js';
import {courseOrderView} from './course-order-view.js';

const notice=document.querySelector('#admin-course-notice');
let courses=[],orders=[],enrollments=[],qrOrders=[],qrConfigAdmin=null,canConfigure=false,openGrant;
const money=n=>n==null?'Chưa đặt giá':new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}).format(n);
const p=text=>el('p',{text});
const button=(text,onclick,ghost=false)=>el('button',{type:'button',class:'btn '+(ghost?'btn-ghost':''),text,onclick});
const input=(label,name,value='',type='text',extra={})=>el('label',{},[el('span',{text:label}),el('input',{name,type,value,...extra})]);
const submit=text=>el('button',{type:'submit',class:'btn',text});
const qrStateLabels={pending:'Chờ thanh toán QR',submitted:'Chờ quản trị viên xác nhận',approved:'Đã thanh toán',rejected:'Đã từ chối',cancelled:'Đã hủy',expired:'Đã hết hạn'};
const qrEventLabels={created:'Tạo đơn QR',submitted:'Học sinh gửi xác nhận thanh toán',submitted_updated:'Học sinh cập nhật tên người chuyển',confirmed:'Xác nhận đã nhận tiền',rejected:'Từ chối đơn',cancelled:'Học sinh hủy đơn',expired:'Đơn hết hạn'};
function formAction(form,action){form.onsubmit=async event=>{event.preventDefault();const b=form.querySelector('[type=submit]');b.disabled=true;try{await action(Object.fromEntries(new FormData(form)));notice.textContent='Đã lưu thay đổi.';await refresh();}catch(e){notice.textContent=e.message;}finally{b.disabled=false;}};}
const localDate=value=>{const d=new Date(value);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
const accessState=e=>e.revoked_at?'Đã thu hồi':new Date(e.starts_at)>new Date()?'Chưa bắt đầu':e.expires_at&&new Date(e.expires_at)<=new Date()?'Đã hết hạn':'Đang có quyền học';
function renderAccess(){
 const term=document.querySelector('#access-search').value.trim().toLocaleLowerCase('vi'),filter=document.querySelector('#access-filter').value;
 const rows=enrollments.filter(e=>(filter==='all'||e.access_category===filter)&&(!term||[e.username,e.display_name,e.title].join(' ').toLocaleLowerCase('vi').includes(term)));
 const host=document.querySelector('#admin-enrollments'),opened=new Set([...host.querySelectorAll('details[open]')].map(d=>d.dataset.learner));
 const groups=new Map();for(const row of rows){if(!groups.has(row.student_id))groups.set(row.student_id,[]);groups.get(row.student_id).push(row);}
 document.querySelector('#access-heading').textContent=filter==='admin_free'?'Được cấp miễn phí':filter==='paid'?'Đã thanh toán':'Tất cả quyền học';
 document.querySelector('#paid-count').textContent=new Set(rows.map(e=>e.student_id)).size+' học sinh · '+rows.length+' quyền học';
 host.replaceChildren(...[...groups.values()].map(items=>{
  const first=items[0],group=el('details',{class:'learner-enrollments','data-learner':first.student_id,...(opened.has(first.student_id)?{open:''}:{})},[el('summary',{},[el('span',{class:'learner-name',text:first.display_name+' (@'+first.username+')'}),el('span',{class:'learner-course-count',text:items.length+' khóa'})])]);
  for(const e of items){
   const origin=e.paid_origin==='existing'?'Đã thanh toán · Quyền học chuyển tiếp':e.access_category==='paid'?'Đã thanh toán'+(e.paid_origin==='momo'?' · MoMo':''):'Được cấp miễn phí'+(e.granted_by_name?' · '+e.granted_by_name:'');
   const row=el('div',{class:'course-admin-enrollment'},[el('div',{},[el('strong',{text:e.title}),p(origin),p(accessState(e)+' · '+(e.expires_at?'Đến '+formatDate(e.expires_at):'Không giới hạn thời hạn')),...(e.grant_id?[p('Bắt đầu '+formatDate(e.starts_at)),...(e.note?[p(e.note)]:[])]:[])])]);
   if(canConfigure&&e.grant_id)row.append(button('Gia hạn',()=>openGrant({username:e.username,course_id:e.course_id,expires_at:e.expires_at}),true));
   if(canConfigure&&!e.revoked_at)row.append(button('Thu hồi',async event=>{
    if(!confirm('Thu hồi '+(e.grant_id?'quyền miễn phí':'quyền học')+' '+e.title+' của '+e.username+'? Dữ liệu học tập vẫn được giữ.'))return;
    const b=event.currentTarget;b.disabled=true;
    try{await api(e.grant_id?'/api/v1/courses/admin/free-grants/'+e.grant_id+'/revoke':'/api/v1/courses/admin/access',{method:'POST',...(e.grant_id?{}:{body:{username:e.username,course_id:e.course_id,action:'revoke',note:'Admin thu hồi quyền học từ danh sách.'}})});notice.textContent=e.grant_id?'Đã thu hồi quyền miễn phí. Quyền đã thanh toán vẫn giữ nguyên.':'Đã thu hồi quyền học.';await refresh();}catch(error){notice.textContent=error.message;b.disabled=false;}
   },true));
   group.append(row);
  }return group;
 }));
 if(!rows.length)host.append(p('Chưa có quyền học phù hợp với bộ lọc.'));
}
function renderCatalog(){
 const host=document.querySelector('#admin-course-catalog'),opened=new Set([...host.querySelectorAll('details[open]')].map(d=>d.dataset.course));
 host.replaceChildren(...courses.map(c=>{
  const status=c.free_now?'Nhận đăng ký miễn phí đến '+formatDate(c.free_ends_at):c.free_starts_at?'Mở đăng ký miễn phí từ '+formatDate(c.free_starts_at):'Đang bán qua MoMo';
  const paid=el('form',{class:'course-form'},[
   el('h3',{text:'1. Thanh toán MoMo'}),input('Tên khóa học','title',c.title,'text',{required:'',maxlength:120}),
   el('label',{},[el('span',{text:'Giới thiệu'}),el('textarea',{name:'description',maxlength:5000},[c.description])]),
   el('div',{class:'course-form-pair'},[input('Học phí (VNĐ)','price_vnd',c.price_vnd??'','number',{min:1000,max:50000000,step:1000}),input('Số ngày học · để trống nếu vĩnh viễn','duration_days',c.duration_days??'','number',{min:1,max:3650})]),
   el('label',{class:'course-check'},[el('input',{type:'checkbox',name:'active',...(c.active?{checked:''}:{})}),el('span',{text:'Cho phép sử dụng khóa học'})]),submit('Lưu học phí và thời hạn')
  ]);
  formAction(paid,d=>api('/api/v1/courses/admin/catalog/'+c.id,{method:'PATCH',body:{title:d.title,description:d.description,price_vnd:d.price_vnd===''?null:Number(d.price_vnd),duration_days:d.duration_days===''?null:Number(d.duration_days),active:d.active==='on'}}));
  const free=el('form',{class:'course-form free-period-form'},[
   el('h3',{text:'2. Đợt đăng ký miễn phí'}),p('Mọi học sinh, kể cả đã có tài khoản, có thể bấm Đăng ký miễn phí trên khóa trong đợt. Mỗi lượt được học 1 năm từ ngày đăng ký khóa. Kết thúc đợt không cắt thời hạn đã cấp.'),
   el('label',{class:'course-check'},[el('input',{type:'checkbox',name:'enabled',...(c.free_starts_at?{checked:''}:{})}),el('span',{text:'Mở đợt đăng ký miễn phí'})]),
   el('div',{class:'course-form-pair'},[input('Bắt đầu','starts_at',localDate(c.free_starts_at||Date.now()),'datetime-local'),input('Kết thúc','ends_at',localDate(c.free_ends_at||Date.now()+7*86400000),'datetime-local')]),submit('Lưu đợt miễn phí')
  ]);
  formAction(free,d=>api('/api/v1/courses/admin/catalog/'+c.id+'/free-period',{method:'PUT',body:d.enabled==='on'?{enabled:true,starts_at:new Date(d.starts_at).toISOString(),ends_at:new Date(d.ends_at).toISOString()}:{enabled:false}}));
  return el('details',{class:'card course-config-card','data-course':c.id,...(opened.has(c.id)?{open:''}:{})},[el('summary',{},[el('strong',{text:c.title}),el('span',{class:'course-config-caption',text:money(c.price_vnd)+' · '+status})]),paid,free]);
 }));
}
function renderOrders(){
 const filter=document.querySelector('#order-filter').value;
 const rows=orders.filter(o=>filter==='all'||courseOrderView(o).status===filter);
 document.querySelector('#admin-course-orders').replaceChildren(...rows.map(o=>{
  const view=courseOrderView(o);
  const method=o.qr_state?'MoMo QR cá nhân':o.momo_state?'MoMo':'Đăng ký chuyển khoản cũ';
  const box=el('article',{class:'admin-order'},[el('strong',{text:o.title+' · '+money(view.amount)}),p(o.display_name+' (@'+o.username+') · '+view.label),p((view.free?'Đăng ký miễn phí':method)+' · '+formatDate(o.created_at)),...(view.period?[p(view.period)]:[]),el('details',{class:'admin-extra'},[el('summary',{text:view.free?'Thông tin đăng ký cũ':'Chi tiết giao dịch'}),...(view.free?[p('Số tiền trên đăng ký cũ: '+money(o.amount_vnd)),p('Trạng thái bản ghi cũ: '+view.originalLabel)]:[]),...(o.qr_state?[p('Mã đơn QR: '+o.order_code),p('Người chuyển khai báo: '+(o.qr_payer_name||'Chưa khai báo')),p('Mã giao dịch đối soát: '+(o.qr_transaction_id||'Chưa có')),p('Số tiền thực nhận: '+(o.qr_received_amount_vnd==null?'Chưa có':money(o.qr_received_amount_vnd))),...(o.qr_submitted_at?[p('Gửi xác nhận: '+formatDate(o.qr_submitted_at))]:[]),...(o.qr_rejection_reason?[p('Lý do từ chối: '+o.qr_rejection_reason)]:[])]:[p('Mã đơn: '+o.id),p('Mã giao dịch: '+(o.transaction_id||o.payment_reference))]),p(o.review_note||'Chưa có xác nhận thanh toán')])]);
  if(o.status==='pending'&&o.momo_state)box.append(button('Kiểm tra với MoMo',async event=>{const b=event.currentTarget;b.disabled=true;try{const {data}=await api('/api/v1/courses/admin/orders/'+o.id+'/check',{method:'POST'});notice.textContent=data.status==='approved'?'Đã nhận thanh toán và mở khóa.':'MoMo chưa xác nhận thanh toán thành công.';await refresh();}catch(e){notice.textContent=e.message;}finally{b.disabled=false;}},true));
  if(!o.momo_state&&!o.qr_state&&!view.free)box.append(p('Bản ghi thanh toán cũ được giữ để xem lịch sử. Luồng chuyển khoản và duyệt tay đã ngừng sử dụng.'));
  return box;
 }));
 if(!rows.length)document.querySelector('#admin-course-orders').append(p('Chưa có giao dịch phù hợp.'));
}
function qrEventText(e){
 const who=e.actor_name||e.actor_username||'Hệ thống';
 return formatDate(e.created_at)+' · '+who+' · '+(qrEventLabels[e.action]||e.action)+(e.note?' · '+e.note:'');
}
function renderQrOrders(){
 const host=document.querySelector('#admin-qr-orders');if(!host)return;
 const filter=document.querySelector('#qr-order-filter')?.value||'active';
 const rows=qrOrders.filter(o=>{
  if(filter==='all')return true;
  if(filter==='submitted')return o.state==='submitted'&&o.status==='pending';
  return ['pending','submitted'].includes(o.state)&&o.status==='pending';
 });
 host.replaceChildren(...(rows.length?rows.map(o=>{
  const events=Array.isArray(o.events)?o.events:[];
  const reviewable=o.state==='submitted'&&o.status==='pending';
  const box=el('article',{class:'admin-order qr-admin-order'},[
   el('strong',{text:o.title+' · '+money(o.amount_vnd)}),
   p((o.student_display_name||o.student_username||'')+' (@'+o.student_username+') · '+(qrStateLabels[o.state]||o.state)),
   p('Mã đơn QR: '+o.order_code),
   p('Người chuyển khai báo: '+(o.declared_payer_name||'Chưa khai báo')),
   p('Tạo lúc '+formatDate(o.created_at)+(o.submitted_at?' · Gửi xác nhận lúc '+formatDate(o.submitted_at):'')),
   p('Hạn thanh toán: '+formatDate(o.expires_at)),
   ...(o.transaction_id?[p('Mã giao dịch: '+o.transaction_id+' · Thực nhận: '+(o.received_amount_vnd==null?'—':money(o.received_amount_vnd)))]:[]),
   ...(o.rejection_reason?[p('Lý do từ chối: '+o.rejection_reason)]:[]),
   ...(o.late_confirmed?[p('Ghi chú: xác nhận muộn sau hạn thanh toán.')]:[])
  ]);
  if(reviewable){
   const form=el('form',{class:'course-form qr-review-form'});
   const txInput=el('input',{name:'transaction_id',type:'text',required:'',maxlength:100,autocomplete:'off',placeholder:'Mã giao dịch trên MoMo / sao kê'});
   const amountInput=el('input',{name:'received_amount_vnd',type:'number',required:'',min:1,max:1000000000,step:1,placeholder:String(o.amount_vnd),value:''});
   const noteInput=el('input',{name:'note',type:'text',maxlength:500,placeholder:'Ghi chú đối soát (không bắt buộc)'});
   const reasonInput=el('input',{name:'reason',type:'text',maxlength:500,placeholder:'Lý do từ chối (bắt buộc khi từ chối)'});
   const error=p('');error.className='course-form-error';
   const confirmBtn=el('button',{type:'submit',class:'btn',text:'Xác nhận đã nhận tiền'});
   const rejectBtn=el('button',{type:'button',class:'btn btn-ghost',text:'Từ chối'});
   form.append(
    el('strong',{text:'Đối soát giao dịch'}),
    p('Số tiền phải nhận: '+money(o.amount_vnd)+' · Mã đơn: '+o.order_code),
    el('label',{},[el('span',{text:'Mã giao dịch thực tế'}),txInput]),
    el('label',{},[el('span',{text:'Số tiền thực nhận (VNĐ)'}),amountInput]),
    el('label',{},[el('span',{text:'Ghi chú đối soát'}),noteInput]),
    el('label',{},[el('span',{text:'Lý do từ chối (bắt buộc nếu từ chối)'}),reasonInput]),
    error,
    el('div',{class:'order-actions'},[confirmBtn,rejectBtn])
   );
   const run=async action=>{
    error.textContent='';confirmBtn.disabled=true;rejectBtn.disabled=true;
    try{await action();}catch(e){error.textContent=e.message;confirmBtn.disabled=false;rejectBtn.disabled=false;}
   };
   form.onsubmit=event=>{
    event.preventDefault();error.textContent='';
    const transaction_id=txInput.value.trim(),receivedRaw=amountInput.value.trim(),note=noteInput.value.trim();
    if(transaction_id.length<4){error.textContent='Nhập mã giao dịch thực tế (ít nhất 4 ký tự).';return;}
    if(!/^\d+$/u.test(receivedRaw)||Number(receivedRaw)<=0){error.textContent='Nhập số tiền thực nhận là số nguyên dương.';return;}
    if(Number(receivedRaw)!==Number(o.amount_vnd)){error.textContent='Số tiền thực nhận phải bằng đúng '+money(o.amount_vnd)+' của đơn.';return;}
    if(!confirm('Xác nhận đã nhận '+money(Number(receivedRaw))+' cho đơn '+o.order_code+'? Quyền học sẽ được mở ngay.'))return;
    run(async()=>{
     await api('/api/v1/courses/admin/qr-orders/'+o.id+'/confirm',{method:'POST',body:{order_code:o.order_code,transaction_id,received_amount_vnd:Number(receivedRaw),note}});
     notice.textContent='Đã xác nhận thanh toán QR và mở quyền học.';
     await refresh();
    });
   };
   rejectBtn.onclick=()=>{
    error.textContent='';
    const reason=reasonInput.value.trim(),transaction_id=txInput.value.trim(),receivedRaw=amountInput.value.trim();
    if(!reason){error.textContent='Nhập lý do từ chối để học sinh biết.';reasonInput.focus();return;}
    const body={reason};
    if(transaction_id)body.transaction_id=transaction_id;
    if(receivedRaw)body.received_amount_vnd=Number(receivedRaw);
    if(!confirm('Từ chối đơn QR '+o.order_code+'?'))return;
    run(async()=>{
     await api('/api/v1/courses/admin/qr-orders/'+o.id+'/reject',{method:'POST',body});
     notice.textContent='Đã từ chối đơn QR.';
     await refresh();
    });
   };
   box.append(form);
  }
  box.append(el('details',{class:'admin-extra'},[
   el('summary',{text:'Lịch sử thao tác'+(events.length?' ('+events.length+')':'')}),
   ...(events.length?events.map(e=>p(qrEventText(e))):[p('Chưa có lịch sử thao tác.')]),
   p('Mã đơn hệ thống: '+o.id),
   ...(o.review_note?[p('Ghi chú duyệt: '+o.review_note)]:[])
  ]));
  return box;
 }):[p('Chưa có đơn QR phù hợp.')]));
}
function renderQrConfig(cfg){
 const host=document.querySelector('#admin-payment-qr');if(!host||!cfg)return;
 const status=cfg.ready?'Đang bật · Học sinh có thể chọn thanh toán QR MoMo cá nhân.':cfg.has_image?'Đã có ảnh QR nhưng đang tắt hoặc thiếu tên người nhận.':'Chưa cấu hình ảnh QR.';
 const receiverInput=el('input',{name:'receiver_name',type:'text',required:'',maxlength:120,value:cfg.receiver_name||''});
 const phoneInput=el('input',{name:'phone',type:'text',maxlength:32,value:cfg.phone||''});
 const instructionsInput=el('textarea',{name:'instructions',maxlength:1000},[cfg.instructions||'']);
 const enabledInput=el('input',{type:'checkbox',name:'enabled',...(cfg.enabled?{checked:''}:{})});
 const fileInput=el('input',{name:'qr',type:'file',accept:'image/png,image/jpeg,image/webp'});
 const error=p('');error.className='course-form-error';
 const submitBtn=el('button',{type:'submit',class:'btn',text:'Lưu cấu hình QR'});
 const form=el('form',{class:'course-form qr-config-form'},[
  p(status),
  ...(cfg.image_url?[el('figure',{class:'payment-qr-box'},[el('img',{class:'payment-qr-image',src:cfg.image_url,alt:'Ảnh QR MoMo hiện tại',width:260,height:260}),el('figcaption',{text:'Ảnh QR đang hiển thị cho học sinh'})])]:[]),
  el('label',{},[el('span',{text:'Tên người nhận'}),receiverInput]),
  el('label',{},[el('span',{text:'Số điện thoại MoMo (nếu muốn hiển thị)'}),phoneInput]),
  el('label',{},[el('span',{text:'Hướng dẫn thanh toán'}),instructionsInput]),
  el('label',{},[el('span',{text:'Ảnh QR MoMo cá nhân (PNG, JPEG, WebP, tối đa 2 MB)'+(cfg.has_image?' · chọn ảnh mới để thay':'')}),fileInput]),
  el('label',{class:'course-check'},[enabledInput,el('span',{text:'Bật thanh toán bằng QR MoMo cá nhân'})]),
  error,submitBtn
 ]);
 form.onsubmit=async event=>{
  event.preventDefault();error.textContent='';
  const file=fileInput.files[0];
  if(!cfg.has_image&&!file){error.textContent='Vui lòng chọn ảnh QR MoMo cá nhân.';return;}
  if(file&&file.size>2*1024*1024){error.textContent='Ảnh QR tối đa 2 MB.';return;}
  const receiver=receiverInput.value.trim();
  if(!receiver){error.textContent='Nhập tên người nhận.';return;}
  const body=new FormData();
  body.append('receiver_name',receiver);
  body.append('phone',phoneInput.value.trim());
  body.append('instructions',instructionsInput.value.trim());
  body.append('enabled',enabledInput.checked?'true':'false');
  if(file)body.append('qr',file);
  submitBtn.disabled=true;
  try{
   await api('/api/v1/courses/admin/payment-qr',{method:'PUT',body});
   notice.textContent='Đã lưu cấu hình QR MoMo cá nhân.';
   await refresh();
  }catch(e){error.textContent=e.message;submitBtn.disabled=false;}
 };
 host.replaceChildren(form);
}
async function refresh(){
 const paths=['orders','enrollments','audit','qr-orders',...(canConfigure?['catalog','momo','payment-qr']:[])];
 const data=await Promise.all(paths.map(path=>api('/api/v1/courses/admin/'+path).then(r=>r.data)));
 orders=data[0];enrollments=data[1];qrOrders=data[3]||[];
 renderAccess();renderOrders();renderQrOrders();
 document.querySelector('#admin-course-audit').replaceChildren(...data[2].map(a=>p(formatDate(a.created_at)+' · '+(a.actor||'Hệ thống')+' · '+a.username+' · '+a.title+' · '+a.action+' · '+a.note)));
 if(canConfigure){courses=data[4];renderCatalog();renderMomo(data[5]);qrConfigAdmin=data[6];renderQrConfig(qrConfigAdmin);}
 document.dispatchEvent(new Event('courses:orders-changed'));
}
function renderMomo(c){
 const host=document.querySelector('#admin-momo');
 const form=el('form',{class:'course-form'},[
  el('div',{class:'momo-connection-status',text:c.needs_keys?'Cần nhập lại Access Key và Secret Key':c.ready?'Đã bật cấu hình nhận thanh toán MoMo':c.configured?'Đã lưu cấu hình · Chưa bật thanh toán thật':'Chưa kết nối · Bạn có thể thêm MoMo sau'}),
  input('Partner Code','partner_code',c.partner_code,'text',{required:'',autocomplete:'off',maxlength:64}),
  input('Access Key','access_key','','password',{autocomplete:'new-password',maxlength:200,placeholder:c.configured?'Đã lưu · để trống để giữ nguyên':'Nhập Access Key do MoMo cấp'}),
  input('Secret Key','secret_key','','password',{autocomplete:'new-password',maxlength:200,placeholder:c.configured?'Đã lưu · để trống để giữ nguyên':'Nhập Secret Key do MoMo cấp'}),
  el('label',{},[el('span',{text:'Môi trường kết nối'}),el('select',{name:'environment'},['production','sandbox'].map(mode=>el('option',{value:mode,text:mode==='production'?'Thanh toán thật (Production)':'Cấu hình thử (Sandbox)',...(c.environment===mode?{selected:''}:{})})))]),
  el('label',{class:'course-check'},[el('input',{type:'checkbox',name:'enabled',...(c.enabled?{checked:''}:{})}),el('span',{text:'Bật nhận thanh toán sau khi MoMo đã duyệt tài khoản'})]),
  p('Các khóa bí mật chỉ được lưu ở máy chủ dưới dạng mã hóa. Để trống hai ô khóa khi chỉ muốn đổi trạng thái bật/tắt.'),submit('Lưu kết nối MoMo')
 ]);
 formAction(form,d=>api('/api/v1/courses/admin/momo',{method:'PUT',body:{...d,enabled:d.enabled==='on'}}));
 host.replaceChildren(form,el('div',{class:'momo-ipn'},[el('strong',{text:'Địa chỉ nhận kết quả thanh toán (IPN)'}),el('code',{text:c.ipn_url}),button('Sao chép địa chỉ',async()=>{try{await navigator.clipboard.writeText(c.ipn_url);notice.textContent='Đã sao chép địa chỉ IPN.';}catch{notice.textContent='Bạn có thể chọn và sao chép địa chỉ bên trên.';}},true)]));
}
document.querySelector('#access-search').oninput=renderAccess;document.querySelector('#access-filter').onchange=renderAccess;document.querySelector('#order-filter').onchange=renderOrders;
document.querySelector('#qr-order-filter').onchange=renderQrOrders;
document.querySelector('#admin-refresh').onclick=()=>refresh().catch(e=>notice.textContent=e.message);
initPage('admin','courses').then(async profile=>{
 canConfigure=isSuperAdmin(profile);for(const tab of document.querySelectorAll('[data-config-only]'))tab.hidden=!canConfigure;
 if(canConfigure){
  openGrant=createFreeGrantDialog(async result=>{
   document.querySelector('#access-filter').value=result.granted.length?'admin_free':'paid';document.querySelector('#tab-access').click();
   try{await refresh();notice.textContent=(result.granted.length?'Đã cấp miễn phí '+result.granted.length+' khóa. Học sinh đã có trong danh sách Được cấp miễn phí.':'')+(result.skipped.length?' Các khóa đã có quyền trả phí đủ thời hạn được giữ nguyên: '+result.skipped.join(', ')+'.':'');}catch(e){notice.textContent='Đã lưu quyền miễn phí. '+e.message;}
  });
  document.querySelector('#grant-free-open').onclick=()=>openGrant();
 }
 await refresh();
}).catch(e=>notice.textContent=e.message);
