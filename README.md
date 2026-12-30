# Demo TDD với Agent — Hệ thống Đặt phòng (`demo-dat-phong`)

Dự án mẫu minh họa quy trình **TDD (Test-Driven Development) với AI Agent** dựa trên 4 bài học cốt lõi:

## 1. Test là cảm biến (Tests as Sensors)
- Test chỉ giao tiếp qua **hợp đồng HTTP công khai** (`POST /bookings`, `POST /bookings/:id/cancel`, `GET /bookings`) thông qua `tests/helper.js`.
- Đồng hồ `now` được tiêm từ ngoài (`createApp({ now })`) giúp kiểm thử hành vi phụ thuộc thời gian (đặt lịch trong quá khứ) một cách tất định, không phụ thuộc giờ hệ thống.

## 2. Red - Green - Refactor
- **Red**: Viết các test case mới trước khi sửa code (`tests/booking.test.js`), chạy `npm test` để xác nhận test fail đúng lý do (ví dụ: trả về `201` thay vì `400` khi đặt giờ không hợp lệ hoặc đặt trong quá khứ).
- **Green**: Viết code tối thiểu trong `src/app.js` để toàn bộ test pass.
- **Refactor**: Tách `readJson` và `validateBooking` trong `src/app.js` cho gọn và dễ đọc, sau đó chạy lại `npm test` để đảm bảo không làm hỏng hành vi.

## 3. Lỗi test của Agent (Những bẫy đã tránh)
- **Không sửa assertion cho dễ pass**: Giữ nguyên kỳ vọng `400` cho dữ liệu sai và `409` cho trùng lịch.
- **Không phụ thuộc dữ liệu nội bộ**: Test không đọc trực tiếp mảng `bookings` bên trong `createApp`, nên việc refactor bên trong không làm gãy test.
- **Không dùng ngày cứng theo thời gian thực**: Mọi test đều dùng mốc `now` cố định trong `startApp(t, now)`.

## 4. Thực thi theo lô (Batch Execution)
- Chạy toàn bộ bộ test bằng một lệnh duy nhất sau mỗi pha:
```bash
npm test
```
- Kết quả hiện tại: **7/7 test pass** (`node --test`).
