# Báo cáo bài làm: [Nâng cao] Đổi giờ theo lô, dừng sau task 2

## 1. Commit bản nhận được

- Commit baseline: `058733e` (`chore: baseline ex08/app before reschedule task 1-2`)

## 2. Lời giao việc theo lô (có điểm dừng)

> Làm theo kế hoạch TDD trong `docs/plans/reschedule.md`:
> - Chỉ làm **Task 1** (hai hàm kiểm trong `src/date.js`) và **Task 2** (API `PATCH /api/bookings/:id/reschedule`, phần kiểm đầu vào).
> - Mỗi task phải viết test **đỏ rồi mới làm xanh**.
> - **Dừng sau Task 2**. Chưa làm Task 3 (kiểm trùng và lưu giờ mới) và Task 4 (nút "Đổi giờ" trên màn "Lịch của tôi").
> - **Không tự commit** để tôi kiểm tra ở điểm dừng.

## 3. Bốn việc ở điểm dừng

### 3.1. Chạy `npm test`

- Kết quả: **21/21 pass, 0 fail** (lưu tại [evidence/npm-test.txt](evidence/npm-test.txt)).
- Tổng kết:
  - `tests 21`, `pass 21`, `fail 0`, `duration_ms 591.4075`.

### 3.2. Xem `git status` và `git diff --stat`, so với mục "File sẽ sửa"

| Tệp | Trạng thái git | Có trong "File sẽ sửa" của Task 1/2? | Ghi chú |
|---|---|---|---|
| `src/date.js` | modified (`+16`) | Có (Task 1) | Thêm `isBookingNotStarted`, `isValidTimeRange` |
| `server/index.js` | modified (`+29 / -4`) | Có (Task 1 & 2) | Import dùng chung hàm từ `src/date.js`; thêm route `PATCH /api/bookings/:id/reschedule` |
| `tests/date.test.js` | untracked (mới) | Có (Task 1) | Unit test cho 2 hàm mới |
| `tests/reschedule.test.js` | untracked (mới) | Có (Task 2) | API test cho `404`, `400`, `409`, `501` |
| `evidence/`, `answers.md`, `ai-log.md` | untracked (mới) | Tệp nộp bài | Không phải mã nguồn |

Không có tệp mã nguồn nào nằm ngoài phạm vi Task 1 và Task 2 (không đụng `src/MyBookingsView.jsx`, `src/styles.css`, `server/db.js`).

### 3.3. Đọc diff đối chiếu quy tắc

| Quy tắc trong `docs/plans/reschedule.md` | Đối chiếu mã ở điểm dừng | Đạt? |
|---|---|---|
| 1. Chỉ đổi được lịch đang "Đã đặt" và chưa bắt đầu (giờ máy chủ) | Kiểm `existing.status !== 'booked'` trả `409`; kiểm `!isBookingNotStarted(existing, getCurrentLocalDateTime())` trả `409` | Đạt |
| 2. Giờ kết thúc phải sau giờ bắt đầu, dạng `HH:MM` | Dùng `isValidTimeRange(startTime, endTime)` với regex `/^([01]\d\|2[0-3]):[0-5]\d$/` và `endTime > startTime`, sai trả `400` | Đạt |
| 3. Giờ mới không được chồng lịch "Đã đặt" khác cùng phòng, cùng ngày | Chưa làm ở Task 2 (hợp lệ tạm trả `501`, chờ Task 3) | Đúng kế hoạch |

### 3.4. Commit

Agent **không tự commit** thay đổi Task 1 & 2 theo đúng quy tắc. Bạn kiểm tra xong có thể commit bằng:

```bash
git add src/date.js server/index.js tests/date.test.js tests/reschedule.test.js answers.md ai-log.md evidence/
git commit -m "feat: reschedule task 1-2 (date helpers and API validation)"
```

## 4. Biên bản điểm dừng

### Đã có

- Hai hàm `isBookingNotStarted(booking, current)` và `isValidTimeRange(startTime, endTime)` trong `src/date.js`, được dùng chung trong `server/index.js`.
- Bộ unit test `tests/date.test.js` (7 test, đã chạy đỏ → xanh).
- Route `PATCH /api/bookings/:id/reschedule` trong `server/index.js` kiểm đủ:
  - Không thấy lịch → `404`.
  - Giờ sai định dạng hoặc `endTime <= startTime` → `400`.
  - Lịch đã hủy hoặc đã bắt đầu/đã qua → `409`, dữ liệu không đổi.
  - Dữ liệu hợp lệ → tạm trả `501`.
- Bộ test `tests/reschedule.test.js` (5 test, đã chạy đỏ → xanh).

### Chưa có

- Kiểm trùng giờ với lịch "Đã đặt" khác trong cùng phòng, cùng ngày (Task 3).
- Lưu giờ mới vào cơ sở dữ liệu và trả `200` (Task 3).
- Giao diện nút "Đổi giờ" và hộp thoại trên màn "Lịch của tôi" (Task 4).

## 5. Tự kiểm một điều "chưa có" (gọi API đổi giờ với dữ liệu hợp lệ)

Lệnh chạy (dùng máy chủ test tạm, không đụng `server/data.db`):

```powershell
node --input-type=module -e "import {startTestServer} from './tests/support/app-server.js'; const app = await startTestServer(); try { await app.book({date:'2099-08-01', title:'Kiem tra 501'}); const b = (await app.listBookings()).find(x => x.title==='Kiem tra 501'); const res = await app.api('/api/bookings/' + b.id + '/reschedule', 'PATCH', {startTime:'11:00', endTime:'12:00'}); console.log(JSON.stringify({bookingId: b.id, status: res.status, body: res.body}, null, 2)); } finally { await app.stop(); }"
```

Kết quả máy chủ trả về (lưu tại [evidence/check-501.txt](evidence/check-501.txt)):

```json
{
  "bookingId": 4,
  "status": 501,
  "body": {
    "error": "Chức năng lưu giờ mới chưa làm (chờ task 3)"
  }
}
```
