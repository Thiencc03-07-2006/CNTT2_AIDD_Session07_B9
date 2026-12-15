# Kiểm tra phiên bản hiện tại theo Spec cũ

- **Spec tham chiếu:** [duration-limit.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/specs/duration-limit.md)
- **Thời điểm kiểm tra:** Trước khi chỉnh sửa bất kỳ mã nguồn nào.
- **Môi trường kiểm tra:** Backend Node.js (`node server/index.js` trên `http://localhost:5191`), kiểm tra trực tiếp qua HTTP API (`POST /api/bookings`, `PATCH /api/bookings/:id/reschedule`, `GET /api/bookings`).

## 1. Bảng kết quả kiểm tra 3 tiêu chí Spec cũ

| STT | Tiêu chí Spec cũ | Cách kiểm tra | Kết quả thực tế | PASS/FAIL | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Đặt `09:00-11:00` thì thành công; đặt `09:00-11:01` thì bị từ chối. | Gửi `POST /api/bookings` cho Phòng Sen (`roomId=1`): (a) `09:00-11:00` (120 phút) ngày `2026-12-20`; (b) `09:00-11:01` (121 phút) ngày `2026-12-21`. | (a) Trả về `201` `{"ok":true}`; (b) Trả về `400` `{"error":"Mỗi lịch dài tối đa 2 giờ"}`. | **PASS** | Output API thực tế: `Status: 201 \| Body: {"ok":true}` và `Status: 400 \| Body: {"error":"Mỗi lịch dài tối đa 2 giờ"}`. |
| 2 | Đặt `09:00-09:15` thì thành công; đặt `09:00-09:14` thì bị từ chối. | Gửi `POST /api/bookings` cho Phòng Sen (`roomId=1`): (a) `09:00-09:15` (15 phút) ngày `2026-12-22`; (b) `09:00-09:14` (14 phút) ngày `2026-12-23`. | (a) Trả về `201` `{"ok":true}`; (b) Trả về `400` `{"error":"Mỗi lịch cần dài ít nhất 15 phút"}`. | **PASS** | Output API thực tế: `Status: 201 \| Body: {"ok":true}` và `Status: 400 \| Body: {"error":"Mỗi lịch cần dài ít nhất 15 phút"}`. |
| 3 | Đổi giờ một lịch thành `08:00-12:00` thì bị từ chối, lịch cũ giữ nguyên. | Tạo lịch hợp lệ `id=6` (`09:00-10:00`, ngày `2026-12-24`), sau đó gửi `PATCH /api/bookings/6/reschedule` với `startTime="08:00"`, `endTime="12:00"` (240 phút). | Hệ thống **chấp nhận** đổi giờ: trả về `200`, hủy `id=6` và tạo lịch mới `id=7` với `08:00-12:00`. Lịch cũ không được giữ nguyên. | **FAIL** | Output API thực tế: `Reschedule Status: 200 \| Body: {"ok":true,"booking":{"id":7,"roomId":1,"roomName":"Phòng Sen","owner":"TestOld","title":"TC3 target","date":"2026-12-24","startTime":"08:00","endTime":"12:00"}}`. |

## 2. Phân tích lỗi và phạm vi bảo toàn

- **Tiêu chí đạt:** Tiêu chí 1 và Tiêu chí 2 (`POST /api/bookings` kiểm tra biên 15 phút và 120 phút).
- **Tiêu chí không đạt:** Tiêu chí 3 (`PATCH /api/bookings/:id/reschedule` cho phép đổi giờ thành 4 giờ dù Spec cũ chỉ cho tối đa 2 giờ).
- **Vị trí lỗi:** Nằm ở **backend** ([server/index.js](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/server/index.js#L69-L115)). Frontend ([src/MyBookings.jsx](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/src/MyBookings.jsx#L81-L114)) chỉ kiểm tra trường rỗng và `editEndTime <= editStartTime`, sau đó phụ thuộc vào phản hồi lỗi từ backend.
- **Nguyên nhân sơ bộ:** Route `PATCH /api/bookings/:id/reschedule` trong `server/index.js` chỉ kiểm tra `startTime`, `endTime`, `endTime <= startTime`, tồn tại của booking và trùng lịch (`clash`), nhưng **không gọi `checkDuration(startTime, endTime)`**.
- **Chức năng đang đúng cần bảo toàn:**
  - Kiểm tra thời lượng tối thiểu 15 phút và tối đa 120 phút khi đặt mới (`POST /api/bookings`).
  - Kiểm tra trùng lịch (`clash`) cho cả đặt mới và đổi giờ (bỏ qua lịch đã hủy `cancelled_at IS NOT NULL`, và bỏ qua chính lịch đang đổi `id != ?`).
  - Cơ chế soft-cancel (`cancelled_at`) và transaction khi đổi giờ (chỉ hủy dòng cũ và tạo dòng mới khi mọi kiểm tra đều hợp lệ).
  - Các API `GET /api/rooms`, `GET /api/bookings`, `PATCH /api/bookings/:id/cancel`.
