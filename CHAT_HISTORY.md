# Lịch sử Chat với Agent — Demo TDD 

---

## Bước 1: "Test là cảm biến"

**Học viên:**
> Mình đang có dự án mẫu `demo-dat-phong` với `src/app.js`, `tests/helper.js` và `tests/booking.test.js`. Mình muốn mở rộng test nhưng không muốn test bị phụ thuộc vào mảng `bookings` bên trong `createApp`. Làm sao để test đóng vai trò "cảm biến" chuẩn?

**Agent:**
> Trong `tests/helper.js`, hàm `startApp(t, now)` đã làm rất tốt vai trò tạo "cảm biến" qua giao diện công khai:
> 1. Mỗi test chạy một server độc lập và giao tiếp qua HTTP (`book`, `cancel`, `list`).
> 2. Đồng hồ `now` được tiêm từ ngoài (`createApp({ now: () => now })`), giúp kiểm thử các trường hợp phụ thuộc thời gian một cách tất định.
>
> Vì vậy, chúng ta chỉ assert trên **HTTP status code** và **JSON body** trả về, tuyệt đối không đọc hay mock biến nội bộ.

---

## Bước 2: Red – Green – Refactor

### Pha Red (Viết test fail trước)

**Học viên:**
> Vậy hãy giúp mình viết thêm các test case cho:
> - Hai phòng khác nhau cùng giờ vẫn đặt được (`201`)
> - Giờ kết thúc nhỏ hơn hoặc bằng giờ bắt đầu bị từ chối (`400`)
> - Đặt lịch trong quá khứ dựa theo đồng hồ `now` bị từ chối (`400`)
> - Hủy lịch giải phóng khung giờ cho người khác đặt (`200` rồi `201`)
> - Hủy lịch không tồn tại trả về `404`
>
> Viết test trước rồi chạy `npm test` xem kết quả nhé.

**Agent:**
> Mình đã thêm 5 test case vào `tests/booking.test.js` và chạy `npm test`:
> - **5/7 pass**, **2/7 fail** đúng như kỳ vọng ở pha **Red**:
>   - `đặt giờ kết thúc nhỏ hơn hoặc bằng giờ bắt đầu bị từ chối`: trả về `201` thay vì `400`
>   - `đặt lịch trong quá khứ bị từ chối dựa theo đồng hồ now`: trả về `201` thay vì `400`

### Pha Green (Viết code tối thiểu để pass)

**Học viên:**
> Bây giờ hãy sửa `src/app.js` để 2 test đang fail chuyển sang xanh.

**Agent:**
> Mình đã bổ sung kiểm tra `start >= end` và `` `${date}T${start}` < now() `` trong `POST /bookings` của `src/app.js`.
> Chạy lại `npm test`: **7/7 test pass**.

### Pha Refactor (Làm sạch code, giữ nguyên hành vi)

**Học viên:**
> Code trong `createApp` hơi dài, bạn refactor lại cho gọn rồi chạy test lại giúp mình.

**Agent:**
> Mình đã tách 2 hàm helper `readJson(req)` và `validateBooking(payload, now)` trong `src/app.js` để HTTP handler gọn và rõ ràng hơn.
> Chạy lại `npm test`: **7/7 test pass**, hành vi không đổi.

---

## Bước 3: "Lỗi test của Agent"

**Học viên:**
> Khi dùng AI Agent viết test, có những lỗi nào hay gặp và trong demo này mình đã tránh như thế nào?

**Agent:**
> Có 3 lỗi phổ biến của Agent khi làm TDD mà dự án này đã tránh:
> 1. **Nới lỏng assertion để ép test pass**: Không đổi kỳ vọng `400` thành `201` khi code chưa xử lý validation.
> 2. **Test gắn chặt vào implementation**: Test chỉ gọi API qua `startApp`, nên khi refactor `src/app.js` không có test nào bị gãy.
> 3. **Dùng ngày giờ thực tế (`new Date()`)**: Nếu hardcode ngày hiện tại, test sẽ hỏng theo thời gian. Ở đây mọi test đều cố định mốc `now` qua `startApp(t, '2030-01-15T10:00')`.

---

## Bước 4: Thực thi theo lô 

**Học viên:**
> Chốt lại bằng cách chạy toàn bộ bộ test theo lô, viết `README.md`.

**Agent:**
> Mình đã:
> - Chạy `npm test` (`node --test`) theo lô: **7/7 test pass** trong ~112ms.
> - Tạo `README.md` tổng hợp 4 bài học TDD với Agent.
