import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('đổi giờ lịch không tồn tại trả 404', async () => {
  const response = await app.api('/api/bookings/999999/reschedule', 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 404);
});

test('đổi giờ với khoảng giờ sai trả 400', async () => {
  await app.book({date: '2099-07-01', title: 'Đổi giờ sai'});
  const target = (await app.listBookings()).find((item) => item.title === 'Đổi giờ sai');

  const sameTime = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '10:00',
    endTime: '10:00',
  });
  assert.equal(sameTime.status, 400);

  const badFormat = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '9:00',
    endTime: '10:00',
  });
  assert.equal(badFormat.status, 400);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('đổi giờ lịch đã hủy trả 409 và giữ nguyên dữ liệu', async () => {
  await app.book({date: '2099-07-02', title: 'Đã hủy không đổi'});
  const target = (await app.listBookings()).find((item) => item.title === 'Đã hủy không đổi');
  assert.equal((await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'})).status, 200);

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 409);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('đổi giờ lịch đã bắt đầu hoặc đã qua trả 409 và giữ nguyên dữ liệu', async () => {
  await app.book({date: '2020-07-03', title: 'Đã qua không đổi'});
  const target = (await app.listBookings()).find((item) => item.title === 'Đã qua không đổi');

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 409);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'booked');
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});

test('đổi giờ lịch hợp lệ tạm trả 501 (chưa làm ở task 2)', async () => {
  await app.book({date: '2099-07-04', title: 'Hợp lệ chờ task 3'});
  const target = (await app.listBookings()).find((item) => item.title === 'Hợp lệ chờ task 3');

  const response = await app.api(`/api/bookings/${target.id}/reschedule`, 'PATCH', {
    startTime: '11:00',
    endTime: '12:00',
  });
  assert.equal(response.status, 501);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
});
