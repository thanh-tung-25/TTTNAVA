import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import request from 'supertest';
import { createTestUser, loginStudent, app } from './helpers/index.js';
import { query } from '../src/config/db.js';

const base = '/api/v1/courses';
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3XkAAAAASUVORK5CYII=',
  'base64',
);
const price = 200000;

let admin, adminUser, chineseAdmin, primaryAdmin, student, otherStudent, thirdStudent, fourthStudent, fifthStudent, sixthStudent;
const users = [];
let saved;
let orderId, orderCode, secondOrderId, secondOrderCode;

const submit = (agent, id, body) => agent.post(`${base}/orders/qr/${id}/submit`).send(body);
const confirm = (agent, id, body) => agent.post(`${base}/admin/qr-orders/${id}/confirm`).send(body);
const reject = (agent, id, body) => agent.post(`${base}/admin/qr-orders/${id}/reject`).send(body);

async function createOrder(agent, body = { course_id: 'hsk-1' }) {
  const response = await agent.post(`${base}/orders/qr`).send(body);
  expect(response.status).toBe(200);
  return response.body.data;
}

describe('MoMo personal QR manual flow', () => {
  beforeAll(async () => {
    adminUser = await createTestUser({ role: 'admin', adminScope: 'super' });
    const chineseUser = await createTestUser({ role: 'admin', adminScope: 'chinese' });
    const primaryUser = await createTestUser({ role: 'admin', adminScope: 'primary' });
    const s1 = await createTestUser({ enrolled: false });
    const s2 = await createTestUser({ enrolled: false });
    const s3 = await createTestUser({ enrolled: false });
    const s4 = await createTestUser({ enrolled: false });
    const s5 = await createTestUser({ enrolled: false });
    const s6 = await createTestUser({ enrolled: false });
    users.push(adminUser, chineseUser, primaryUser, s1, s2, s3, s4, s5, s6);
    admin = await loginStudent(adminUser);
    chineseAdmin = await loginStudent(chineseUser);
    primaryAdmin = await loginStudent(primaryUser);
    student = await loginStudent(s1);
    otherStudent = await loginStudent(s2);
    thirdStudent = await loginStudent(s3);
    fourthStudent = await loginStudent(s4);
    fifthStudent = await loginStudent(s5);
    sixthStudent = await loginStudent(s6);
    saved = (await query("SELECT id,price_vnd,duration_days,active FROM courses WHERE id='hsk-1'"))[0];
    await query("UPDATE courses SET price_vnd=?,duration_days=30,active=1 WHERE id='hsk-1'", [price]);
    await query("DELETE FROM course_payment_qr WHERE course_key='default'");
  });

  afterAll(async () => {
    await query("DELETE FROM course_payment_qr WHERE course_key='default'");
    if (saved)
      await query('UPDATE courses SET price_vnd=?,duration_days=?,active=? WHERE id=?', [
        saved.price_vnd,
        saved.duration_days,
        saved.active,
        saved.id,
      ]);
    for (const user of [...users].reverse()) {
      if (user) await query('DELETE FROM profiles WHERE id=?', [user.id]);
    }
  });

  it('lets only super admin upload QR config and shows public config without secrets', async () => {
    expect((await request(app).get(`${base}/payment-qr/image`)).status).toBe(401);
    expect((await student.get(`${base}/admin/payment-qr`)).status).toBe(403);
    expect((await chineseAdmin.get(`${base}/admin/payment-qr`)).status).toBe(403);
    expect(
      (
        await chineseAdmin
          .put(`${base}/admin/payment-qr`)
          .field('receiver_name', 'X')
          .field('enabled', 'true')
          .attach('qr', png, 'qr.png')
      ).status,
    ).toBe(403);
    expect(
      (
        await admin
          .put(`${base}/admin/payment-qr`)
          .field('receiver_name', 'NGUYEN VAN TEST')
          .field('enabled', 'true')
          .attach('qr', Buffer.from('<svg>fake</svg>'), 'qr.png')
      ).status,
    ).toBe(415);
    const response = await admin
      .put(`${base}/admin/payment-qr`)
      .field('receiver_name', 'NGUYEN VAN TEST')
      .field('phone', '0900000000')
      .field('instructions', 'Chuyen khoan dung so tien va ma don.')
      .field('enabled', 'true')
      .attach('qr', png, 'qr.png');
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ has_image: true, enabled: true, ready: true, receiver_name: 'NGUYEN VAN TEST' });
    const status = await student.get(`${base}/payment-status`);
    expect(status.body.data.momo_qr_manual).toMatchObject({
      ready: true,
      receiver_name: 'NGUYEN VAN TEST',
      phone: '0900000000',
      instructions: 'Chuyen khoan dung so tien va ma don.',
    });
    expect(JSON.stringify(status.body.data)).not.toContain('password');
    const image = await student.get(`${base}/payment-qr/image`);
    expect(image.status).toBe(200);
    expect(image.headers['content-type']).toContain('image/png');
    expect(image.headers['cache-control']).toContain('no-store');
    expect(image.body.equals(png)).toBe(true);
  });

  it('creates a QR order using the server price and a unique order code', async () => {
    const order = await createOrder(student);
    orderId = order.id;
    orderCode = order.order_code;
    expect(order).toMatchObject({
      payment_method: 'momo_qr_manual',
      course_id: 'hsk-1',
      amount_vnd: price,
      status: 'pending',
      state: 'pending',
      order_code: orderCode,
    });
    expect(orderCode).toMatch(/^MQR[A-F0-9]{10}$/u);
    const [row] = await query('SELECT * FROM course_momo_qr_payments WHERE order_id=?', [orderId]);
    expect(row.state).toBe('pending');
    expect(row.expires_at.getTime()).toBeGreaterThan(Date.now());
    const repeated = await createOrder(student);
    expect(repeated.id).toBe(orderId);
    expect(repeated.order_code).toBe(orderCode);
  });

  it('rejects wrong order code at submission and never trusts client amount', async () => {
    const wrongCode = await submit(student, orderId, { order_code: 'MQRWRONGCODE', payer_name: 'Nguyen Van A' });
    expect(wrongCode.status).toBe(400);
    expect(wrongCode.body.error.code).toBe('QR_ORDER_CODE_MISMATCH');
    const [before] = await query('SELECT state FROM course_momo_qr_payments WHERE order_id=?', [orderId]);
    expect(before.state).toBe('pending');
    const tampered = await student.post(`${base}/orders/qr`).send({ course_id: 'hsk-1', amount_vnd: 1 });
    expect(tampered.status).toBe(400);
    const submitted = await submit(student, orderId, { order_code: orderCode.toLowerCase(), payer_name: 'Nguyen Van A' });
    expect(submitted.status).toBe(200);
    expect(submitted.body.data).toMatchObject({ state: 'submitted', qr_state: 'submitted', payer_name: 'Nguyen Van A' });
    const [order] = await query('SELECT amount_vnd,status,payer_name FROM course_orders WHERE id=?', [orderId]);
    expect(order).toMatchObject({ amount_vnd: price, status: 'pending', payer_name: 'Nguyen Van A' });
  });

  it('blocks wrong amount, wrong order code and unauthorised reviewers before granting access', async () => {
    const wrongAmount = await confirm(admin, orderId, {
      order_code: orderCode,
      transaction_id: 'BANK-TXN-0001',
      received_amount_vnd: price - 1,
    });
    expect(wrongAmount.status).toBe(400);
    expect(wrongAmount.body.error.code).toBe('QR_AMOUNT_MISMATCH');
    const wrongCode = await confirm(admin, orderId, {
      order_code: 'MQRWRONGCODE',
      transaction_id: 'BANK-TXN-0001',
      received_amount_vnd: price,
    });
    expect(wrongCode.status).toBe(400);
    expect(wrongCode.body.error.code).toBe('QR_ORDER_CODE_MISMATCH');
    expect(
      (
        await confirm(student, orderId, {
          order_code: orderCode,
          transaction_id: 'BANK-TXN-0001',
          received_amount_vnd: price,
        })
      ).status,
    ).toBe(403);
    expect(
      (
        await confirm(primaryAdmin, orderId, {
          order_code: orderCode,
          transaction_id: 'BANK-TXN-0001',
          received_amount_vnd: price,
        })
      ).status,
    ).toBe(403);
    const [qr] = await query('SELECT state,transaction_id FROM course_momo_qr_payments WHERE order_id=?', [orderId]);
    expect(qr).toMatchObject({ state: 'submitted', transaction_id: null });
    expect((await student.get(`${base}/hsk-1/access`)).status).toBe(403);
    const audit = await query("SELECT * FROM course_access_audit WHERE student_id=? AND action='momo_qr_paid'", [users[3].id]);
    expect(audit).toHaveLength(0);
  });

  it('confirms once in a transaction, grants access once and writes full audit history', async () => {
    const response = await confirm(admin, orderId, {
      order_code: orderCode,
      transaction_id: 'BANK-TXN-0001',
      received_amount_vnd: price,
      note: 'Doi soat sao ke',
    });
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ state: 'approved', late_confirmed: false, order_status: 'approved' });
    const [qr] = await query('SELECT * FROM course_momo_qr_payments WHERE order_id=?', [orderId]);
    expect(qr).toMatchObject({
      state: 'approved',
      transaction_id: 'BANK-TXN-0001',
      received_amount_vnd: price,
      confirmed_by: adminUser.id,
    });
    const [order] = await query('SELECT status,reviewed_by FROM course_orders WHERE id=?', [orderId]);
    expect(order).toMatchObject({ status: 'approved', reviewed_by: adminUser.id });
    const access = await query('SELECT * FROM course_paid_access WHERE student_id=? AND course_id=?', [users[3].id, 'hsk-1']);
    expect(access).toHaveLength(1);
    expect(access[0]).toMatchObject({ origin: 'momo', order_id: orderId });
    const enrollments = await query('SELECT * FROM course_enrollments WHERE student_id=? AND course_id=?', [users[3].id, 'hsk-1']);
    expect(enrollments).toHaveLength(1);
    expect(enrollments[0]).toMatchObject({ source: 'order', revoked_at: null });
    expect(Math.round((enrollments[0].expires_at - enrollments[0].starts_at) / 86400000)).toBe(30);
    const audit = await query("SELECT * FROM course_access_audit WHERE student_id=? AND action='momo_qr_paid'", [users[3].id]);
    expect(audit).toHaveLength(1);
    expect(audit[0].actor_id).toBe(adminUser.id);
    expect(audit[0].note).toContain('BANK-TXN-0001');
    const events = await query('SELECT action FROM course_momo_qr_events WHERE order_id=? ORDER BY id', [orderId]);
    expect(events.map(event => event.action)).toEqual(['created', 'submitted', 'confirmed']);
    expect((await student.get(`${base}/hsk-1/access`)).status).toBe(200);
    const detail = await student.get(`${base}/orders/${orderId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data).toMatchObject({ payment_method: 'momo_qr_manual', status: 'approved', order_code: orderCode });
    const history = (await student.get(`${base}/orders`)).body.data.find(order => order.id === orderId);
    expect(history).toMatchObject({ status: 'approved', qr_state: 'approved', qr_transaction_id: 'BANK-TXN-0001' });
  });

  it('rejects confirming twice and does not extend or audit access again', async () => {
    const [before] = await query('SELECT starts_at,expires_at FROM course_enrollments WHERE student_id=? AND course_id=?', [users[3].id, 'hsk-1']);
    const response = await confirm(admin, orderId, {
      order_code: orderCode,
      transaction_id: 'BANK-TXN-0001',
      received_amount_vnd: price,
    });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('ORDER_ALREADY_CONFIRMED');
    const [after] = await query('SELECT starts_at,expires_at FROM course_enrollments WHERE student_id=? AND course_id=?', [users[3].id, 'hsk-1']);
    expect(after).toEqual(before);
    const access = await query('SELECT * FROM course_paid_access WHERE student_id=? AND course_id=?', [users[3].id, 'hsk-1']);
    expect(access).toHaveLength(1);
    const audit = await query("SELECT * FROM course_access_audit WHERE student_id=? AND action='momo_qr_paid'", [users[3].id]);
    expect(audit).toHaveLength(1);
  });

  it('prevents reusing one bank transaction for another order', async () => {
    const second = await createOrder(otherStudent);
    secondOrderId = second.id;
    secondOrderCode = second.order_code;
    expect(secondOrderCode).not.toBe(orderCode);
    expect((await submit(otherStudent, secondOrderId, { order_code: secondOrderCode, payer_name: 'Tran Van B' })).status).toBe(200);
    const duplicate = await confirm(admin, secondOrderId, {
      order_code: secondOrderCode,
      transaction_id: 'BANK-TXN-0001',
      received_amount_vnd: price,
    });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe('QR_TRANSACTION_DUPLICATE');
    const [qr] = await query('SELECT state,transaction_id FROM course_momo_qr_payments WHERE order_id=?', [secondOrderId]);
    expect(qr).toMatchObject({ state: 'submitted', transaction_id: null });
    expect((await otherStudent.get(`${base}/hsk-1/access`)).status).toBe(403);
    const [order] = await query('SELECT status FROM course_orders WHERE id=?', [secondOrderId]);
    expect(order.status).toBe('pending');
    expect((await admin.get(`${base}/admin/qr-orders`)).body.data.some(order => order.id === secondOrderId && order.state === 'submitted')).toBe(true);
  });

  it('allows students to cancel pending orders and stops them from being confirmed', async () => {
    const order = await createOrder(thirdStudent);
    expect((await submit(thirdStudent, order.id, { order_code: order.order_code, payer_name: 'Le Van C' })).status).toBe(200);
    const cancelled = await thirdStudent.post(`${base}/orders/qr/${order.id}/cancel`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.state).toBe('cancelled');
    const [row] = await query('SELECT o.status,q.state FROM course_orders o JOIN course_momo_qr_payments q ON q.order_id=o.id WHERE o.id=?', [order.id]);
    expect(row).toMatchObject({ status: 'cancelled', state: 'cancelled' });
    expect((await submit(thirdStudent, order.id, { order_code: order.order_code, payer_name: 'Le Van C' })).status).toBe(409);
    expect(
      (
        await confirm(admin, order.id, {
          order_code: order.order_code,
          transaction_id: 'BANK-TXN-CANCEL',
          received_amount_vnd: price,
        })
      ).status,
    ).toBe(409);
    const events = await query('SELECT action FROM course_momo_qr_events WHERE order_id=? ORDER BY id', [order.id]);
    expect(events.map(event => event.action)).toEqual(['created', 'submitted', 'cancelled']);
    expect((await thirdStudent.get(`${base}/hsk-1/access`)).status).toBe(403);
  });

  it('requires a reason to reject and keeps rejected orders closed', async () => {
    const order = await createOrder(fourthStudent);
    expect((await submit(fourthStudent, order.id, { order_code: order.order_code, payer_name: 'Pham Van D' })).status).toBe(200);
    expect((await reject(admin, order.id, { reason: '' })).status).toBe(400);
    const rejected = await reject(admin, order.id, { reason: 'Không thấy giao dịch trong sao kê' });
    expect(rejected.status).toBe(200);
    expect(rejected.body.data).toMatchObject({ state: 'rejected', rejection_reason: 'Không thấy giao dịch trong sao kê' });
    const [row] = await query('SELECT o.status,o.review_note,q.state,q.rejection_reason FROM course_orders o JOIN course_momo_qr_payments q ON q.order_id=o.id WHERE o.id=?', [order.id]);
    expect(row).toMatchObject({ status: 'rejected', state: 'rejected', rejection_reason: 'Không thấy giao dịch trong sao kê' });
    expect(row.review_note).toContain('Không thấy giao dịch trong sao kê');
    expect((await reject(admin, order.id, { reason: 'Lần hai' })).status).toBe(409);
    expect(
      (
        await confirm(admin, order.id, {
          order_code: order.order_code,
          transaction_id: 'BANK-TXN-REJECT',
          received_amount_vnd: price,
        })
      ).status,
    ).toBe(409);
    const detail = await fourthStudent.get(`${base}/orders/${order.id}`);
    expect(detail.body.data.rejection_reason).toBe('Không thấy giao dịch trong sao kê');
    const events = await query('SELECT action FROM course_momo_qr_events WHERE order_id=? ORDER BY id', [order.id]);
    expect(events.map(event => event.action)).toEqual(['created', 'submitted', 'rejected']);
    expect((await fourthStudent.get(`${base}/hsk-1/access`)).status).toBe(403);
  });

  it('expires unpaid QR orders and flags a late confirmation allowed only for a submitted order', async () => {
    const expired = await createOrder(fifthStudent);
    await query('UPDATE course_momo_qr_payments SET expires_at=DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 MINUTE) WHERE order_id=?', [expired.id]);
    const lateSubmit = await submit(fifthStudent, expired.id, { order_code: expired.order_code, payer_name: 'Ho Van E' });
    expect(lateSubmit.status).toBe(409);
    expect(lateSubmit.body.error.code).toBe('ORDER_EXPIRED');
    const [expiredRow] = await query('SELECT o.status,q.state FROM course_orders o JOIN course_momo_qr_payments q ON q.order_id=o.id WHERE o.id=?', [expired.id]);
    expect(expiredRow).toMatchObject({ status: 'cancelled', state: 'expired' });
    expect(
      (
        await confirm(admin, expired.id, {
          order_code: expired.order_code,
          transaction_id: 'BANK-TXN-EXPIRED',
          received_amount_vnd: price,
        })
      ).status,
    ).toBe(409);
    expect((await fifthStudent.get(`${base}/hsk-1/access`)).status).toBe(403);

    const late = await createOrder(sixthStudent);
    expect((await submit(sixthStudent, late.id, { order_code: late.order_code, payer_name: 'Vu Van F' })).status).toBe(200);
    await query('UPDATE course_momo_qr_payments SET expires_at=DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 1 MINUTE) WHERE order_id=?', [late.id]);
    const confirmed = await confirm(admin, late.id, {
      order_code: late.order_code,
      transaction_id: 'BANK-TXN-LATE',
      received_amount_vnd: price,
    });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.data.late_confirmed).toBe(true);
    expect((await sixthStudent.get(`${base}/hsk-1/access`)).status).toBe(200);
    const audit = await query("SELECT note FROM course_access_audit WHERE student_id=? AND action='momo_qr_paid'", [users[8].id]);
    expect(audit[0].note).toContain('xác nhận muộn sau hạn');
  });

  it('keeps MoMo Business API intact and separate from personal QR orders', async () => {
    const [momoPayments] = await query('SELECT COUNT(*) total FROM course_momo_payments WHERE order_id=?', [orderId]);
    expect(Number(momoPayments.total)).toBe(0);
    const ipn = await request(app).post('/api/v1/payments/momo/ipn').send({});
    expect(ipn.status).toBe(400);
    const [settings] = await query('SELECT id FROM course_momo_settings WHERE active=1 AND enabled=1 AND environment=\'production\'');
    if (!settings) {
      const response = await submit(otherStudent, secondOrderId, { order_code: secondOrderCode, payer_name: 'Tran Van B' });
      expect(response.status).toBe(200);
      const momoCheckout = await otherStudent.post(`${base}/orders`).send({ course_id: 'hsk-1' });
      expect(momoCheckout.status).toBe(503);
      expect(momoCheckout.body.error.code).toBe('MOMO_NOT_READY');
    }
    const list = await admin.get(`${base}/admin/qr-orders`);
    expect(list.status).toBe(200);
    const row = list.body.data.find(item => item.id === orderId);
    expect(row).toMatchObject({ state: 'approved', order_code: orderCode, transaction_id: 'BANK-TXN-0001', received_amount_vnd: price });
    expect(row.events.map(event => event.action)).toEqual(['created', 'submitted', 'confirmed']);
    const pending = await admin.get(`${base}/admin/pending-count`);
    expect(pending.status).toBe(200);
    expect(typeof pending.body.data.qr_manual_pending).toBe('number');
    expect((await chineseAdmin.get(`${base}/admin/qr-orders`)).status).toBe(200);
  });
});
