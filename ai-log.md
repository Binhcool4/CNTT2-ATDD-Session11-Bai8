# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Làm theo `docs/plans/reschedule.md`: chỉ làm task 1 và task 2, mỗi task đỏ rồi mới xanh, dừng sau task 2, chưa làm task 3 và task 4, không tự commit. | Đã thêm `isBookingNotStarted`, `isValidTimeRange` trong `src/date.js`, tái sử dụng ở `server/index.js`, thêm `PATCH /api/bookings/:id/reschedule` (kiểm đầu vào, tạm trả `501`), và viết `tests/date.test.js`, `tests/reschedule.test.js`. Không tự commit. | Chạy `npm test` (21/21 pass), kiểm `git status` và `git diff --stat` khớp "File sẽ sửa", gọi thử API hợp lệ nhận `501`. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | (chưa có test task 1-2) | baseline commit sẵn | — | `058733e` |
| Đỏ (Task 1) | `node --test tests/date.test.js` | tests 1, pass 0, fail 1 | `SyntaxError: The requested module '../src/date.js' does not provide an export named 'isBookingNotStarted'` | (chưa commit) |
| Xanh (Task 1) | `node --test tests/date.test.js` | tests 7, pass 7, fail 0 | — | (chưa commit) |
| Đỏ (Task 2) | `node --test tests/reschedule.test.js` | tests 5, pass 1, fail 4 | `AssertionError: 404 !== 400`, `404 !== 409`, `404 !== 501` | (chưa commit) |
| Xanh (Task 2) | `node --test tests/reschedule.test.js` | tests 5, pass 5, fail 0 | — | (chưa commit) |
| Điểm dừng (toàn bộ) | `npm test` | tests 21, pass 21, fail 0 | — | (chưa commit — chờ người dùng commit) |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Chưa thử làm hỏng trực tiếp (dừng ở điểm dừng sau Task 2 theo yêu cầu) | — | Sẽ tiếp tục ở Task 3 khi hoàn thiện lưu giờ mới và kiểm trùng |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Đã kiểm: `git status`, `git diff --stat`, đối chiếu mục "File sẽ sửa" của Task 1 và Task 2 trong `docs/plans/reschedule.md`, chạy `npm test` (21/21 pass) và gọi API hợp lệ trả `501`.
- Kết quả: Không thấy chỗ lệch phạm vi. Agent không đụng vào Task 3 (`server/index.js` chưa lưu DB) hay Task 4 (`src/MyBookingsView.jsx`, `src/styles.css` nguyên vẹn), và không tự commit.

## 5. Giải thích bằng lời của mình

- `tests/date.test.js` canh quy tắc 1 và 2 ở mức hàm thuần: `isBookingNotStarted` so sánh ngày/giờ lịch với `current`, `isValidTimeRange` kiểm định dạng `HH:MM` (00:00–23:59) và `endTime > startTime`.
- `tests/reschedule.test.js` canh phần kiểm đầu vào của `PATCH /api/bookings/:id/reschedule`: gửi ID không tồn tại (mong `404`), giờ sai (mong `400`), lịch đã hủy hoặc đã qua (mong `409` và dữ liệu không đổi), và dữ liệu hợp lệ (mong `501`).
- Bộ test còn chưa canh: kiểm trùng giờ với lịch khác cùng phòng/ngày, không tính trùng chính nó, và lưu giờ mới (Task 3) cũng như giao diện nút "Đổi giờ" (Task 4).
