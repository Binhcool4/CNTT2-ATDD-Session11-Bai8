import assert from 'node:assert/strict';
import {test} from 'node:test';
import {isBookingNotStarted, isValidTimeRange} from '../src/date.js';

test('isBookingNotStarted: ngày tương lai thì chưa bắt đầu', () => {
  const booking = {date: '2026-12-30', startTime: '08:00'};
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted(booking, current), true);
});

test('isBookingNotStarted: cùng ngày nhưng giờ bắt đầu sau giờ hiện tại thì chưa bắt đầu', () => {
  const booking = {date: '2026-12-28', startTime: '11:00'};
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted(booking, current), true);
});

test('isBookingNotStarted: cùng ngày và đúng giờ bắt đầu thì đã bắt đầu', () => {
  const booking = {date: '2026-12-28', startTime: '10:00'};
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted(booking, current), false);
});

test('isBookingNotStarted: ngày quá khứ thì đã bắt đầu', () => {
  const booking = {date: '2026-12-27', startTime: '18:00'};
  const current = {date: '2026-12-28', time: '10:00'};
  assert.equal(isBookingNotStarted(booking, current), false);
});

test('isValidTimeRange: giờ hợp lệ HH:MM và kết thúc sau bắt đầu', () => {
  assert.equal(isValidTimeRange('09:00', '10:30'), true);
  assert.equal(isValidTimeRange('00:00', '23:59'), true);
});

test('isValidTimeRange: giờ kết thúc bằng hoặc trước giờ bắt đầu thì sai', () => {
  assert.equal(isValidTimeRange('10:00', '10:00'), false);
  assert.equal(isValidTimeRange('11:00', '10:00'), false);
});

test('isValidTimeRange: sai định dạng HH:MM hoặc ngoài khoảng 00:00-23:59 thì sai', () => {
  assert.equal(isValidTimeRange('9:00', '10:00'), false);
  assert.equal(isValidTimeRange('09:00', '24:00'), false);
  assert.equal(isValidTimeRange('09:60', '10:00'), false);
  assert.equal(isValidTimeRange('', '10:00'), false);
  assert.equal(isValidTimeRange(null, '10:00'), false);
});
