import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { query, withTransaction, dialectSql } from '../config/db.js';
import { AppError } from '../utils/errors.js';
import { archiveFile, sendArchive } from './private-storage.js';
import { continuedPaidPeriod } from './course-paid-period.js';
import { courseReviewCondition } from './course-service.js';

// Personal MoMo QR is reconciled manually by an authorised admin. The Business
// API flow in course-momo.js remains a separate provider and is never called here.
export const MANUAL_QR_KEY = 'default';
export const QR_ORDER_TTL_MS = 24 * 60 * 60 * 1000;
const STATE = { pending:'pending', submitted:'submitted', approved:'approved', rejected:'rejected', cancelled:'cancelled', expired:'expired' };

const activeRow=e=>e&&!e.revoked_at&&new Date(e.starts_at)<=new Date()&&(!e.expires_at||new Date(e.expires_at)>new Date());
const paidEnrollment=async(run,student,course,lock=false)=>{
 const [row]=await run('SELECT * FROM course_enrollments WHERE student_id=? AND course_id=?'+(lock?' FOR UPDATE':''),[student,course]);
 if(!row)return null;
 const [registration]=await run('SELECT r.student_id,a.origin FROM course_registration_free r LEFT JOIN course_paid_access a ON a.student_id=r.student_id AND a.course_id=r.course_id WHERE r.student_id=? AND r.course_id=?',[student,course]);
 return registration&&registration.origin!=='momo'?null:row;
};
const normalizeCode=value=>String(value||'').trim().toUpperCase();
const uniqueError=error=>error?.code==='ER_DUP_ENTRY'||error?.code==='23505'||/duplicate key|duplicate entry/iu.test(error?.message||'');
const publicConfigReady=row=>Boolean(row&&Number(row.enabled)&&String(row.receiver_name||'').trim());
const addEvent=async(run,orderId,actorId,action,note='')=>run(
 'INSERT INTO course_momo_qr_events(order_id,actor_id,action,note) VALUES (?,?,?,?)',
 [orderId,actorId||null,action,String(note).slice(0,1000)]
);
const expireRow=async(run,orderId,actorId=null)=>{
 await run(`UPDATE course_momo_qr_payments SET state='expired',updated_at=CURRENT_TIMESTAMP(3) WHERE order_id=? AND state='pending'`,[orderId]);
 await run(`UPDATE course_orders SET status='cancelled',review_note='Đơn QR hết hạn chờ xác nhận.',reviewed_at=CURRENT_TIMESTAMP(3) WHERE id=? AND status='pending'`,[orderId]);
 await addEvent(run,orderId,actorId,'expired','Đơn hết hạn sau 24 giờ chưa gửi xác nhận thanh toán.');
};

async function configRow(){
 const [row]=await query('SELECT course_key,enabled,receiver_name,phone,instructions,mime_type,updated_at FROM course_payment_qr WHERE course_key=?',[MANUAL_QR_KEY]);
 return row||null;
}
export async function manualQrStatus(){
 const row=await configRow(),ready=publicConfigReady(row);
 return {
  ready,
  receiver_name:row?.receiver_name||'',
  phone:row?.phone||'',
  instructions:row?.instructions||'',
  image_url:ready?'/api/v1/courses/payment-qr/image?v='+new Date(row.updated_at).getTime():null,
 };
}
export async function adminQrConfig(){
 const [row]=await query(
  `SELECT q.course_key,q.enabled,q.receiver_name,q.phone,q.instructions,q.mime_type,q.updated_at,p.username updated_by_name
   FROM course_payment_qr q LEFT JOIN profiles p ON p.id=q.uploaded_by WHERE q.course_key=?`,
  [MANUAL_QR_KEY],
 );
 return {
  key:MANUAL_QR_KEY,
  has_image:Boolean(row),
  enabled:Boolean(Number(row?.enabled)),
  receiver_name:row?.receiver_name||'',
  phone:row?.phone||'',
  instructions:row?.instructions||'',
  mime_type:row?.mime_type||null,
  updated_at:row?.updated_at||null,
  updated_by_name:row?.updated_by_name||null,
  ready:publicConfigReady(row),
  image_url:row?'/api/v1/courses/payment-qr/image?v='+new Date(row.updated_at).getTime():null,
 };
}
export async function sendQrImage(response){
 const [row]=await query('SELECT course_key,image,mime_type FROM course_payment_qr WHERE course_key=?',[MANUAL_QR_KEY]);
 if(!row)throw new AppError(404,'QR_NOT_CONFIGURED','Admin chưa cấu hình ảnh QR MoMo cá nhân.');
 await sendArchive(response,'course_payment_qr/'+row.course_key,row.image,row.mime_type);
}
export async function saveQrConfig(admin,file,body){
 const raw=body||{},enabled=[true,'true','on','1','yes'].includes(raw.enabled);
 const d=z.object({
  receiver_name:z.string().trim().min(1).max(120),
  phone:z.string().trim().max(32).regex(/^[0-9+().\s-]*$/u),
  instructions:z.string().trim().max(1000),
  enabled:z.boolean(),
 }).strict().parse({
  receiver_name:raw.receiver_name??'',
  phone:raw.phone??'',
  instructions:raw.instructions??'',
  enabled,
 });
 await withTransaction(async c=>{
  const run=async(sql,p=[]) => (await c.query(sql,p))[0];
  await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[admin]);
  const [existing]=await run('SELECT course_key FROM course_payment_qr WHERE course_key=?',[MANUAL_QR_KEY]);
  if(!existing&&!file)throw new AppError(400,'QR_IMAGE_REQUIRED','Vui lòng chọn ảnh QR MoMo cá nhân.');
  if(file){
   await run(dialectSql(
    `INSERT INTO course_payment_qr(course_key,image,mime_type,uploaded_by,receiver_name,phone,enabled,instructions)
     VALUES (?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE image=VALUES(image),mime_type=VALUES(mime_type),uploaded_by=VALUES(uploaded_by),receiver_name=VALUES(receiver_name),phone=VALUES(phone),enabled=VALUES(enabled),instructions=VALUES(instructions),updated_at=CURRENT_TIMESTAMP(3)`,
    `INSERT INTO course_payment_qr(course_key,image,mime_type,uploaded_by,receiver_name,phone,enabled,instructions)
     VALUES (?,?,?,?,?,?,?,?)
     ON CONFLICT(course_key) DO UPDATE SET image=EXCLUDED.image,mime_type=EXCLUDED.mime_type,uploaded_by=EXCLUDED.uploaded_by,receiver_name=EXCLUDED.receiver_name,phone=EXCLUDED.phone,enabled=EXCLUDED.enabled,instructions=EXCLUDED.instructions,updated_at=CURRENT_TIMESTAMP`,
   ),[MANUAL_QR_KEY,file.buffer,file.mime,admin,d.receiver_name,d.phone,Number(d.enabled),d.instructions]);
   await archiveFile('course_payment_qr/'+MANUAL_QR_KEY,file.buffer,file.mime,'momo-qr',run);
  }else{
   await run(
    `UPDATE course_payment_qr SET receiver_name=?,phone=?,enabled=?,instructions=?,uploaded_by=?,updated_at=CURRENT_TIMESTAMP(3) WHERE course_key=?`,
    [d.receiver_name,d.phone,Number(d.enabled),d.instructions,admin,MANUAL_QR_KEY],
   );
  }
 });
 return { saved:true,...(await adminQrConfig()) };
}

const orderQuery=`SELECT o.id,o.student_id,o.course_id,o.amount_vnd,o.duration_days,o.status,o.created_at,o.review_note,o.reviewed_at,o.reviewed_by,o.payment_reference,o.payer_name order_payer_name,c.title,q.order_code,q.state,q.payer_name declared_payer_name,q.expires_at,q.submitted_at,q.transaction_id,q.received_amount_vnd,q.confirmed_at,q.rejected_at,q.rejection_reason,q.late_confirmed
 FROM course_orders o JOIN course_momo_qr_payments q ON q.order_id=o.id JOIN courses c ON c.id=o.course_id`;
export async function findOwnedQrOrder(student,id){
 const rows=await query(orderQuery+' WHERE o.id=? AND o.student_id=?',[id,student]);
 return rows[0]||null;
}
export async function ownedQrOrder(student,id){
 const order=await findOwnedQrOrder(student,id);
 if(!order)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
 return order;
}
export function publicQrOrder(order){
 return {
  payment_method:'momo_qr_manual',
  id:order.id,
  course_id:order.course_id,
  title:order.title,
  amount_vnd:Number(order.amount_vnd),
  duration_days:order.duration_days,
  status:order.status,
  state:order.state,
  qr_state:order.state,
  order_code:order.order_code,
  payer_name:order.declared_payer_name||order.order_payer_name||'',
  expires_at:order.expires_at,
  submitted_at:order.submitted_at||null,
  transaction_id:order.transaction_id||null,
  received_amount_vnd:order.received_amount_vnd==null?null:Number(order.received_amount_vnd),
  late_confirmed:Boolean(Number(order.late_confirmed)),
  rejection_reason:order.rejection_reason||'',
  review_note:order.review_note||'',
  created_at:order.created_at,
  confirmed_at:order.confirmed_at||null,
  rejected_at:order.rejected_at||null,
  reviewed_at:order.reviewed_at||null,
 };
}

export async function createQrOrder(student,body){
 const {course_id}=z.object({course_id:z.string().min(1).max(32)}).strict().parse(body);
 const config=await configRow();
 if(!publicConfigReady(config))throw new AppError(503,'QR_PAYMENT_NOT_READY','Thanh toán QR MoMo cá nhân đang chờ quản trị viên cấu hình.');
 const id=await withTransaction(async c=>{
  const run=async(sql,p=[]) => (await c.query(sql,p))[0];
  await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[student]);
  const [course]=await run('SELECT * FROM courses WHERE id=? AND active=1 FOR UPDATE',[course_id]);
  if(!course)throw new AppError(404,'COURSE_NOT_FOUND','Khóa học chưa mở đăng ký.');
  if(course.price_vnd==null||Number(course.price_vnd)<1000||Number(course.price_vnd)>50000000)throw new AppError(409,'COURSE_PRICE_INVALID','Khóa học đang chờ cấu hình học phí phù hợp (1.000–50.000.000đ).');
  const enrollment=await paidEnrollment(run,student,course_id);
  if(activeRow(enrollment)||(enrollment&&!enrollment.revoked_at&&enrollment.expires_at==null))throw new AppError(409,'ALREADY_ENROLLED','Bạn đã có quyền học khóa này.');
  const existing=await run(
   `SELECT q.order_id,q.state,q.expires_at FROM course_momo_qr_payments q JOIN course_orders o ON o.id=q.order_id
    WHERE o.student_id=? AND o.course_id=? AND o.status='pending' AND q.state IN ('pending','submitted') ORDER BY q.created_at DESC`,
   [student,course_id],
  );
  for(const row of existing){
   if(row.state===STATE.pending&&new Date(row.expires_at).getTime()<=Date.now()){
    await expireRow(run,row.order_id,student);
    continue;
   }
   return row.order_id;
  }
  const orderId=randomUUID(),orderCode='MQR'+randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
  await run('INSERT INTO course_orders(id,student_id,course_id,amount_vnd,duration_days,payer_name,payment_reference,note) VALUES (?,?,?,?,?,?,?,?)',[
   orderId,student,course_id,course.price_vnd,course.duration_days,'',orderCode,'Thanh toán MoMo QR cá nhân',
  ]);
  await run('INSERT INTO course_momo_qr_payments(order_id,order_code,expires_at) VALUES (?,?,?)',[
   orderId,orderCode,new Date(Date.now()+QR_ORDER_TTL_MS),
  ]);
  await addEvent(run,orderId,student,'created','Tạo đơn QR MoMo cá nhân · mã '+orderCode);
  return orderId;
 });
 return publicQrOrder(await ownedQrOrder(student,id));
}

export async function submitQrOrder(student,id,body){
 const d=z.object({
  order_code:z.string().trim().min(1).max(32),
  payer_name:z.string().trim().min(2).max(120).refine(value=>!/[\u0000-\u001f\u007f]/u.test(value)),
 }).strict().parse(body);
 const outcome=await withTransaction(async c=>{
  const run=async(sql,p=[]) => (await c.query(sql,p))[0];
  const [initial]=await run('SELECT student_id FROM course_orders WHERE id=?',[id]);
  if(!initial||initial.student_id!==student)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
  await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[student]);
  const [order]=await run('SELECT * FROM course_orders WHERE id=? AND student_id=? FOR UPDATE',[id,student]);
  if(!order)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
  const [qr]=await run('SELECT * FROM course_momo_qr_payments WHERE order_id=? FOR UPDATE',[id]);
  if(!qr)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
  if(normalizeCode(d.order_code)!==normalizeCode(qr.order_code))throw new AppError(400,'QR_ORDER_CODE_MISMATCH','Mã đơn không khớp với đơn cần xác nhận.');
  if(order.status!=='pending'||![STATE.pending,STATE.submitted].includes(qr.state))throw new AppError(409,'ORDER_NOT_PENDING','Đơn không còn ở trạng thái chờ thanh toán.');
  if(qr.state===STATE.pending&&new Date(qr.expires_at).getTime()<=Date.now()){
   await expireRow(run,id,student);
   return {expired:true};
  }
  if(qr.state===STATE.pending){
   await run(`UPDATE course_momo_qr_payments SET state='submitted',payer_name=?,submitted_at=CURRENT_TIMESTAMP(3),updated_at=CURRENT_TIMESTAMP(3) WHERE order_id=? AND state='pending'`,[d.payer_name,id]);
   await run('UPDATE course_orders SET payer_name=? WHERE id=?',[d.payer_name,id]);
   await addEvent(run,id,student,'submitted','Học sinh gửi xác nhận đã chuyển khoản · người chuyển: '+d.payer_name);
  }else if(qr.payer_name!==d.payer_name){
   await run('UPDATE course_momo_qr_payments SET payer_name=?,updated_at=CURRENT_TIMESTAMP(3) WHERE order_id=? AND state=\'submitted\'',[d.payer_name,id]);
   await run('UPDATE course_orders SET payer_name=? WHERE id=?',[d.payer_name,id]);
   await addEvent(run,id,student,'submitted_updated','Cập nhật tên người chuyển: '+d.payer_name);
  }
  return {ok:true};
 });
 if(outcome.expired)throw new AppError(409,'ORDER_EXPIRED','Đơn QR đã hết hạn. Vui lòng tạo đơn mới nếu bạn chưa chuyển khoản.');
 return publicQrOrder(await ownedQrOrder(student,id));
}

export async function cancelQrOrder(student,id){
 const outcome=await withTransaction(async c=>{
  const run=async(sql,p=[]) => (await c.query(sql,p))[0];
  const [initial]=await run('SELECT student_id FROM course_orders WHERE id=?',[id]);
  if(!initial||initial.student_id!==student)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
  await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[student]);
  const [order]=await run('SELECT * FROM course_orders WHERE id=? AND student_id=? FOR UPDATE',[id,student]);
  if(!order)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
  const [qr]=await run('SELECT * FROM course_momo_qr_payments WHERE order_id=? FOR UPDATE',[id]);
  if(!qr)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR MoMo.');
  if(qr.state===STATE.pending&&new Date(qr.expires_at).getTime()<=Date.now()){
   await expireRow(run,id,student);
   return {expired:true};
  }
  if(order.status!=='pending'||![STATE.pending,STATE.submitted].includes(qr.state))throw new AppError(409,'ORDER_NOT_PENDING','Yêu cầu không còn ở trạng thái chờ.');
  await run(`UPDATE course_momo_qr_payments SET state='cancelled',updated_at=CURRENT_TIMESTAMP(3) WHERE order_id=? AND state IN ('pending','submitted')`,[id]);
  await run(`UPDATE course_orders SET status='cancelled',review_note='Học sinh hủy đơn QR.',reviewed_at=CURRENT_TIMESTAMP(3) WHERE id=? AND status='pending'`,[id]);
  await addEvent(run,id,student,'cancelled','Học sinh hủy đơn QR.');
  return {ok:true};
 });
 if(outcome.expired)throw new AppError(409,'ORDER_EXPIRED','Đơn QR đã hết hạn.');
 return publicQrOrder(await ownedQrOrder(student,id));
}

export async function expirePendingQrOrders(){
 return withTransaction(async c=>{
  const run=async(sql,p=[]) => (await c.query(sql,p))[0];
  const rows=await run(
   `SELECT q.order_id FROM course_momo_qr_payments q JOIN course_orders o ON o.id=q.order_id
    WHERE q.state='pending' AND o.status='pending' AND q.expires_at<=CURRENT_TIMESTAMP(3)
    ORDER BY q.created_at LIMIT 200 FOR UPDATE`,
  );
  for(const row of rows)await expireRow(run,row.order_id,null);
  return rows.length;
 });
}

export async function adminQrPendingCount(admin){
 const [row]=await query(
  `SELECT COUNT(*) total FROM course_momo_qr_payments q JOIN course_orders o ON o.id=q.order_id JOIN courses c ON c.id=o.course_id
   WHERE q.state='submitted' AND o.status='pending' AND ${courseReviewCondition(admin)}`,
 );
 return Number(row.total);
}
export async function adminQrOrders(admin){
 await expirePendingQrOrders();
 const rows=await query(
  `SELECT o.id,o.student_id,o.course_id,o.amount_vnd,o.duration_days,o.status,o.created_at,o.review_note,o.reviewed_at,o.reviewed_by,o.payment_reference,o.payer_name order_payer_name,
   c.title,q.order_code,q.state,q.payer_name declared_payer_name,q.expires_at,q.submitted_at,q.transaction_id,q.received_amount_vnd,q.confirmed_at,q.rejected_at,q.rejection_reason,q.late_confirmed,
   p.username student_username,p.display_name student_display_name,cb.username confirmed_by_username,rb.username rejected_by_username
   FROM course_momo_qr_payments q JOIN course_orders o ON o.id=q.order_id JOIN courses c ON c.id=o.course_id JOIN profiles p ON p.id=o.student_id
   LEFT JOIN profiles cb ON cb.id=q.confirmed_by LEFT JOIN profiles rb ON rb.id=q.rejected_by
   WHERE ${courseReviewCondition(admin)}
   ORDER BY CASE WHEN q.state='submitted' THEN 0 ELSE 1 END,o.created_at DESC,o.id DESC LIMIT 300`,
 );
 const ids=rows.map(row=>row.id),byOrder=new Map();
 if(ids.length){
  const events=await query(
   `SELECT e.id,e.order_id,e.actor_id,e.action,e.note,e.created_at,p.username actor_username,p.display_name actor_name
    FROM course_momo_qr_events e LEFT JOIN profiles p ON p.id=e.actor_id WHERE e.order_id IN (${ids.map(()=>'?').join(',')}) ORDER BY e.id`,
   ids,
  );
  for(const event of events){
   if(!byOrder.has(event.order_id))byOrder.set(event.order_id,[]);
   byOrder.get(event.order_id).push(event);
  }
 }
 return rows.map(row=>({
  ...row,
  amount_vnd:Number(row.amount_vnd),
  received_amount_vnd:row.received_amount_vnd==null?null:Number(row.received_amount_vnd),
  late_confirmed:Boolean(Number(row.late_confirmed)),
  events:byOrder.get(row.id)||[],
 }));
}

export async function confirmQrOrder(admin,id,body){
 const adminId=admin.id;
 const d=z.object({
  order_code:z.string().trim().min(1).max(32),
  transaction_id:z.string().trim().min(4).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9 ._:\/-]{3,99}$/u),
  received_amount_vnd:z.coerce.number().int().positive().max(1000000000),
  note:z.string().trim().max(500).default(''),
 }).strict().parse(body);
 try{
  return await withTransaction(async c=>{
   const run=async(sql,p=[]) => (await c.query(sql,p))[0];
   const [target]=await run(
    `SELECT o.student_id,o.course_id FROM course_orders o JOIN courses c ON c.id=o.course_id WHERE o.id=? AND ${courseReviewCondition(admin)}`,
    [id],
   );
   if(!target)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR trong phạm vi quản lý.');
   const [profile]=await run('SELECT id,deleted_at FROM profiles WHERE id=? FOR UPDATE',[target.student_id]);
   const [order]=await run('SELECT * FROM course_orders WHERE id=? FOR UPDATE',[id]);
   const [qr]=await run('SELECT * FROM course_momo_qr_payments WHERE order_id=? FOR UPDATE',[id]);
   if(!order||!qr)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR.');
   if(qr.state===STATE.approved)throw new AppError(409,'ORDER_ALREADY_CONFIRMED','Đơn QR đã được xác nhận trước đó.');
   if(qr.state===STATE.pending)throw new AppError(409,'ORDER_NOT_SUBMITTED','Học sinh chưa gửi yêu cầu xác nhận thanh toán.');
   if(order.status!=='pending'||qr.state!==STATE.submitted)throw new AppError(409,'ORDER_NOT_PENDING','Đơn không còn ở trạng thái chờ xác nhận.');
   if(normalizeCode(d.order_code)!==normalizeCode(qr.order_code))throw new AppError(400,'QR_ORDER_CODE_MISMATCH','Mã đơn không khớp với đơn cần xác nhận.');
   if(Number(d.received_amount_vnd)!==Number(order.amount_vnd))throw new AppError(400,'QR_AMOUNT_MISMATCH','Số tiền thực nhận không khớp với số tiền của đơn.');
   const [duplicate]=await run('SELECT order_id FROM course_momo_qr_payments WHERE transaction_id=? AND order_id<>?',[d.transaction_id,id]);
   if(duplicate)throw new AppError(409,'QR_TRANSACTION_DUPLICATE','Mã giao dịch này đã được dùng cho đơn khác.');
   const late=new Date(qr.expires_at).getTime()<Date.now();
   const updated=await run(
    `UPDATE course_momo_qr_payments SET state='approved',transaction_id=?,received_amount_vnd=?,confirmed_by=?,confirmed_at=CURRENT_TIMESTAMP(3),late_confirmed=?,updated_at=CURRENT_TIMESTAMP(3)
     WHERE order_id=? AND state='submitted'`,
    [d.transaction_id,Number(d.received_amount_vnd),adminId,late?1:0,id],
   );
   if(updated.affectedRows!==1)throw new AppError(409,'ORDER_NOT_PENDING','Đơn không còn ở trạng thái chờ xác nhận.');
   const reviewNote='MoMo QR cá nhân · đã đối soát giao dịch '+d.transaction_id+(late?' · xác nhận muộn sau hạn':'')+(d.note?' · '+d.note:'');
   await run(
    `UPDATE course_orders SET status='approved',payment_reference=?,review_note=?,reviewed_by=?,reviewed_at=CURRENT_TIMESTAMP(3) WHERE id=? AND status='pending'`,
    [qr.order_code,reviewNote.slice(0,1000),adminId,id],
   );
   await addEvent(run,id,adminId,'confirmed','Xác nhận đã nhận '+Number(d.received_amount_vnd)+'đ · giao dịch '+d.transaction_id+(late?' · sau hạn':'')+(d.note?' · '+d.note:''));
   // Keep the receipt even for a subsequently deleted/locked account, without
   // undoing that account's state. Entitlement checks still enforce account locks.
   if(!profile||profile.deleted_at)return {id,state:STATE.approved,transaction_id:d.transaction_id,received_amount_vnd:Number(d.received_amount_vnd),late_confirmed:late,order_status:'approved'};
   const previous=await paidEnrollment(run,order.student_id,order.course_id,true);
   const [gift]=await run('SELECT * FROM course_free_grants WHERE student_id=? AND course_id=? FOR UPDATE',[order.student_id,order.course_id]);
   const period=continuedPaidPeriod(previous,gift,order.duration_days);
   await run(dialectSql(
    "INSERT INTO course_enrollments(student_id,course_id,source,starts_at,expires_at) VALUES (?,?,'order',?,?) ON DUPLICATE KEY UPDATE source='order',starts_at=VALUES(starts_at),expires_at=VALUES(expires_at),revoked_at=NULL",
    "INSERT INTO course_enrollments(student_id,course_id,source,starts_at,expires_at) VALUES (?,?,'order',?,?) ON CONFLICT(student_id,course_id) DO UPDATE SET source='order',starts_at=EXCLUDED.starts_at,expires_at=EXCLUDED.expires_at,revoked_at=NULL",
   ),[order.student_id,order.course_id,period.starts_at,period.expires_at]);
   await run(dialectSql(
    "INSERT INTO course_paid_access(student_id,course_id,origin,order_id) VALUES (?,?,'momo',?) ON DUPLICATE KEY UPDATE origin='momo',order_id=VALUES(order_id)",
    "INSERT INTO course_paid_access(student_id,course_id,origin,order_id) VALUES (?,?,'momo',?) ON CONFLICT(student_id,course_id) DO UPDATE SET origin='momo',order_id=EXCLUDED.order_id",
   ),[order.student_id,order.course_id,id]);
   await run('INSERT INTO course_access_audit(student_id,course_id,actor_id,action,note) VALUES (?,?,?,?,?)',[
    order.student_id,order.course_id,adminId,'momo_qr_paid','MoMo QR cá nhân · '+qr.order_code+' · '+d.transaction_id+' · '+id+(late?' · xác nhận muộn sau hạn':'')+(d.note?' · '+d.note:''),
   ]);
   return {id,state:STATE.approved,transaction_id:d.transaction_id,received_amount_vnd:Number(d.received_amount_vnd),late_confirmed:late,order_status:'approved'};
  });
 }catch(error){
  if(uniqueError(error))throw new AppError(409,'QR_TRANSACTION_DUPLICATE','Mã giao dịch này đã được dùng cho đơn khác.');
  throw error;
 }
}

export async function rejectQrOrder(admin,id,body){
 const adminId=admin.id;
 const raw=body||{};
 const parsed={
  reason:raw.reason??'',
  ...(raw.transaction_id!==undefined&&raw.transaction_id!==''?{transaction_id:raw.transaction_id}:{}),
  ...(raw.received_amount_vnd!==undefined&&raw.received_amount_vnd!==''?{received_amount_vnd:raw.received_amount_vnd}:{}),
 };
 const d=z.object({
  reason:z.string().trim().min(1).max(500),
  transaction_id:z.string().trim().min(4).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9 ._:\/-]{3,99}$/u).optional(),
  received_amount_vnd:z.coerce.number().int().positive().max(1000000000).optional(),
 }).strict().parse(parsed);
 try{
  return await withTransaction(async c=>{
   const run=async(sql,p=[]) => (await c.query(sql,p))[0];
   const [target]=await run(
    `SELECT o.student_id,o.course_id FROM course_orders o JOIN courses c ON c.id=o.course_id WHERE o.id=? AND ${courseReviewCondition(admin)}`,
    [id],
   );
   if(!target)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR trong phạm vi quản lý.');
   await run('SELECT id FROM profiles WHERE id=? FOR UPDATE',[target.student_id]);
   const [order]=await run('SELECT * FROM course_orders WHERE id=? FOR UPDATE',[id]);
   const [qr]=await run('SELECT * FROM course_momo_qr_payments WHERE order_id=? FOR UPDATE',[id]);
   if(!order||!qr)throw new AppError(404,'ORDER_NOT_FOUND','Không tìm thấy đơn QR.');
   if(qr.state===STATE.approved)throw new AppError(409,'ORDER_ALREADY_CONFIRMED','Đơn QR đã được xác nhận trước đó.');
   if(qr.state===STATE.pending)throw new AppError(409,'ORDER_NOT_SUBMITTED','Học sinh chưa gửi yêu cầu xác nhận thanh toán.');
   if(order.status!=='pending'||qr.state!==STATE.submitted)throw new AppError(409,'ORDER_NOT_PENDING','Đơn không còn ở trạng thái chờ xác nhận.');
   if(d.transaction_id){
    const [duplicate]=await run('SELECT order_id FROM course_momo_qr_payments WHERE transaction_id=? AND order_id<>?',[d.transaction_id,id]);
    if(duplicate)throw new AppError(409,'QR_TRANSACTION_DUPLICATE','Mã giao dịch này đã được dùng cho đơn khác.');
   }
   const updated=await run(
    `UPDATE course_momo_qr_payments SET state='rejected',rejected_by=?,rejected_at=CURRENT_TIMESTAMP(3),rejection_reason=?,
     transaction_id=COALESCE(?,transaction_id),received_amount_vnd=COALESCE(?,received_amount_vnd),updated_at=CURRENT_TIMESTAMP(3)
     WHERE order_id=? AND state='submitted'`,
    [adminId,d.reason,d.transaction_id||null,d.received_amount_vnd??null,id],
   );
   if(updated.affectedRows!==1)throw new AppError(409,'ORDER_NOT_PENDING','Đơn không còn ở trạng thái chờ xác nhận.');
   await run(
    `UPDATE course_orders SET status='rejected',review_note=?,reviewed_by=?,reviewed_at=CURRENT_TIMESTAMP(3) WHERE id=? AND status='pending'`,
    [('Từ chối: '+d.reason).slice(0,1000),adminId,id],
   );
   await addEvent(run,id,adminId,'rejected','Từ chối đơn · '+d.reason+(d.transaction_id?' · giao dịch '+d.transaction_id:'')+(d.received_amount_vnd!=null?' · thực nhận '+d.received_amount_vnd+'đ':''));
   return {id,state:STATE.rejected,rejection_reason:d.reason};
  });
 }catch(error){
  if(uniqueError(error))throw new AppError(409,'QR_TRANSACTION_DUPLICATE','Mã giao dịch này đã được dùng cho đơn khác.');
  throw error;
 }
}
