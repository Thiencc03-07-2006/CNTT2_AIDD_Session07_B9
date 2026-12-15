# Plan: Giới hạn thời lượng theo từng phòng

Tham chiếu:
- Spec mới: [duration-limit.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/specs/duration-limit.md)
- Kiểm tra Spec cũ: [old-spec-verification.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/old-spec-verification.md)
- Quyết định nghiệp vụ bổ sung: [business-decisions.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/business-decisions.md)
- Nhật ký thay đổi Spec: [spec-change-log.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/spec-change-log.md)

## 1. Danh sách công việc

| STT | Công việc | File/module dự kiến | Lý do | Cách kiểm chứng |
|---|---|---|---|---|
| 1 | Sửa lỗi từ Spec cũ: bổ sung kiểm tra thời lượng vào luồng đổi giờ | `server/index.js` (`PATCH /api/bookings/:id/reschedule`) | Tiêu chí 3 Spec cũ bị **FAIL** do `reschedule` không gọi `checkDuration`. | Gửi `PATCH /reschedule` với thời lượng vượt giới hạn, xác nhận trả về `400` và lịch cũ không đổi. |
| 2 | Cập nhật logic validation thời lượng theo phòng | `server/duration.js` | Spec mới: Phòng Mai tối đa 4 giờ (240 phút), hai phòng kia tối đa 2 giờ (120 phút), tối thiểu 15 phút. | Kiểm thử đơn vị hàm `checkDuration` với 14, 15, 120, 121, 240, 241 phút cho Phòng Mai và Phòng Sen/Trúc. |
| 3 | Cập nhật luồng đặt lịch mới | `server/index.js` (`POST /api/bookings`) | Spec mới: tra cứu phòng từ `rooms` theo `roomId`, báo `404` nếu không tồn tại, truyền tên phòng vào `checkDuration`. | Đặt Phòng Mai 4h (201), 4h1p (400); Phòng Sen 2h (201), 2h1p (400); `roomId` không tồn tại (404). |
| 4 | Cập nhật luồng đổi giờ & bảo toàn lịch cũ | `server/index.js` (`PATCH /api/bookings/:id/reschedule`) | Spec mới: lấy `r.name` khi truy vấn booking đang đổi, gọi `checkDuration` trước khi mở transaction hủy/tạo mới. | Đổi giờ Phòng Sen thành 2h1p -> `400`, đối chiếu DB trước/sau thấy `id`, giờ, trạng thái giữ nguyên. Đổi giờ Phòng Mai thành 4h -> `200`. |
| 5 | Xử lý lịch dài đã tồn tại | `server/db.js`, `server/index.js` (không thêm migration xóa/sửa) | Quyết định bổ sung: không tự ý sửa/xóa lịch đã đặt trước đây; chỉ kiểm tra khi chủ động đổi giờ. | Kiểm tra dữ liệu lịch cũ trong `server/data.db` vẫn nguyên vẹn sau khi cập nhật code và khởi động lại server. |
| 6 | Rà soát UI/API hiển thị thông báo lỗi | `src/BookingForm.jsx`, `src/MyBookings.jsx` | Spec mới yêu cầu hiện lời báo nói rõ giới hạn (cả 2 file hiện đã render `result.error` từ API, chỉ sửa nếu thiếu). | Kiểm tra code và build (`npm run build`) không lỗi; nếu chạy UI thì thông báo lỗi backend hiển thị trực tiếp. |
| 7 | Kiểm thử Spec mới, hồi quy và build | `npm run build`, kiểm thử API & dữ liệu DB | Bảo toàn các chức năng cũ (15 phút, trùng lịch, hủy lịch có xác nhận, xem danh sách phòng/lịch). | `npm run build` thành công; toàn bộ test case Spec mới và hồi quy đạt PASS. |

## 2. Phụ thuộc giữa các công việc
- **Công việc 2** (`server/duration.js`) phải hoàn thành trước **Công việc 1, 3, 4** (`server/index.js`).
- **Công việc 1, 3, 4** phụ thuộc lẫn nhau trong `server/index.js` và phải hoàn thành trước **Công việc 7** (kiểm thử tích hợp/hồi quy).
- **Công việc 5** là ràng buộc xuyên suốt khi triển khai **Công việc 3, 4** (không đụng vào dữ liệu cũ trong `db.js`).

## 3. Rủi ro kỹ thuật & Rủi ro dữ liệu
- **Rủi ro kỹ thuật:**
  - Nếu `POST /api/bookings` nhận `roomId` dạng chuỗi từ form (`"1"`, `"3"`), truy vấn SQLite `WHERE id = ?` vẫn khớp hoặc cần ép/kiểm tra hợp lệ để lấy đúng `room.name`.
  - Nếu `checkDuration` chạy sau khi đã bắt đầu transaction hoặc sau khi `UPDATE cancelled_at`, lỗi validation sẽ làm mất lịch cũ -> Phải đặt `checkDuration` **trước** `BEGIN` transaction.
- **Rủi ro dữ liệu:**
  - `server/data.db` đã có các lịch từ trước (bao gồm cả lịch mẫu và lịch test cũ). Không được xóa file DB hoặc chạy câu lệnh `DELETE`/`UPDATE` lên dữ liệu cũ.
  - Nếu đổi giờ thất bại (`400` hoặc `409`), dòng cũ phải còn `cancelled_at IS NULL` và không được sinh dòng mới.

## 4. Phạm vi không được thay đổi
- Không thay đổi cấu trúc bảng `rooms` và `bookings` trong `server/db.js`.
- Không thêm giới hạn theo người dùng (`owner`).
- Không thay đổi quy tắc hủy lịch (`PATCH /api/bookings/:id/cancel`), định dạng ngày hiển thị, màu nút `#b3121b`, hoặc bố cục thẻ trong `AGENTS.md`.
- Không cài đặt thêm thư viện bên ngoài không cần thiết.

## 5. Bảng truy vết (Traceability Matrix)

| Quy tắc Spec mới | Công việc trong Plan | Kiểm thử tương ứng |
|---|---|---|
| Phòng Mai đặt mới tối đa 4 giờ (240 phút) | Công việc 2, 3 | Đặt Phòng Mai `08:00–12:00` (4h) -> `201`; `08:00–12:01` (4h1p) -> `400`. |
| Phòng Sen & Phòng Trúc đặt mới tối đa 2 giờ (120 phút) | Công việc 2, 3 | Đặt Phòng Sen/Trúc `09:00–11:00` (2h) -> `201`; `09:00–11:01` (2h1p) -> `400`. |
| Thời lượng tối thiểu 15 phút cho mọi phòng | Công việc 2, 3, 4 | Đặt mới & đổi giờ `09:00–09:15` -> thành công; `09:00–09:14` -> `400`. |
| Đổi giờ phải kiểm tra giới hạn theo phòng (sửa lỗi Spec cũ) | Công việc 1, 2, 4 | Phòng Sen đổi giờ thành `2 giờ 1 phút` -> `400`; Phòng Mai đổi giờ thành `4 giờ` -> `200`, `4 giờ 1 phút` -> `400`. |
| Thao tác đổi giờ bị từ chối phải giữ nguyên lịch cũ | Công việc 1, 4 | Đối chiếu `id`, `roomId`, `date`, `startTime`, `endTime`, trạng thái trước và sau khi đổi giờ Phòng Sen `2h1p`. |
| Lịch đã đặt trước đây không bị sửa/xóa; đổi giờ lịch cũ áp dụng quy tắc mới | Công việc 4, 5 | Xác nhận lịch cũ trong DB còn nguyên; thử đổi giờ lịch dài tồn tại sang `> 2h` ở Phòng Sen bị từ chối và giữ nguyên lịch cũ. |
| Bảo toàn chức năng hiện có (trùng lịch, hủy lịch, build) | Công việc 6, 7 | Kiểm thử trùng lịch `409`, hủy lịch `200`, `GET /api/rooms`, `GET /api/bookings`, `npm run build`. |
