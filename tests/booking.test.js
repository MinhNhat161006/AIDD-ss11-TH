import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('đặt chồng giờ cùng phòng bị từ chối, lịch cũ còn nguyên', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00')).status, 201);
  assert.equal((await app.book('2030-01-16', '09:30', '10:30')).status, 409);
  assert.equal((await app.list()).length, 1);
});

test('hai lịch liền kề được nhận', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00')).status, 201);
  assert.equal((await app.book('2030-01-16', '10:00', '11:00')).status, 201);
});

test('hai phòng khác nhau cùng giờ được nhận', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00', 'A')).status, 201);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00', 'B')).status, 201);
});

test('đặt giờ kết thúc nhỏ hơn hoặc bằng giờ bắt đầu bị từ chối', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '10:00', '09:00')).status, 400);
  assert.equal((await app.book('2030-01-16', '10:00', '10:00')).status, 400);
});

test('đặt lịch trong quá khứ bị từ chối dựa theo đồng hồ now', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  assert.equal((await app.book('2030-01-15', '09:00', '10:00')).status, 400);
  assert.equal((await app.book('2030-01-14', '14:00', '15:00')).status, 400);
});

test('hủy lịch giải phóng khung giờ cho người khác đặt', async (t) => {
  const app = await startApp(t);
  const first = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal(first.status, 201);

  const cancelled = await app.cancel(first.body.id);
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.body.status, 'Đã hủy');

  const second = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal(second.status, 201);
});

test('hủy lịch không tồn tại trả về 404', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.cancel(999)).status, 404);
});
