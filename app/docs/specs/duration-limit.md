# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng. Tuy nhiên, Phòng Mai thường dùng cho đào tạo nên cần thời lượng dài hơn các phòng họp thông thường.

## Phạm vi
- **Làm:**
  - Áp dụng giới hạn thời lượng cho mọi thao tác **đặt mới** (`POST /api/bookings`) và **đổi giờ** (`PATCH /api/bookings/:id/reschedule`).
  - Giới hạn tối thiểu: **15 phút** cho tất cả các phòng.
  - Giới hạn tối đa theo phòng:
    - **Phòng Mai:** tối đa **4 giờ** (240 phút).
    - **Các phòng còn lại (Phòng Sen, Phòng Trúc):** tối đa **2 giờ** (120 phút).
- **Không làm:**
  - Hạn mức theo người dùng.
  - Tự động sửa, hủy hoặc xóa các lịch đã đặt trước đây.

## Hành vi

### 1. Đặt lịch mới
- Hệ thống kiểm tra thông tin đầu vào hợp lệ (`roomId`, `owner`, `title`, `date`, `startTime`, `endTime`, và `endTime > startTime`) và kiểm tra phòng có tồn tại trong hệ thống.
- Hệ thống tính thời lượng (`endTime - startTime`) và đối chiếu với giới hạn của phòng được chọn:
  - Nếu `< 15 phút`: từ chối lưu, trả về lỗi rõ ràng (`Mỗi lịch cần dài ít nhất 15 phút`).
  - Nếu `> 240 phút` đối với **Phòng Mai**: từ chối lưu, trả về lỗi nói rõ giới hạn (`Phòng Mai dài tối đa 4 giờ`).
  - Nếu `> 120 phút` đối với **Phòng Sen / Phòng Trúc**: từ chối lưu, trả về lỗi nói rõ giới hạn (`Mỗi lịch dài tối đa 2 giờ`).
- Kiểm tra trùng lịch (`clash`) với các lịch chưa bị hủy; nếu trùng thì từ chối (`409`).
- Chỉ khi hợp lệ mới lưu vào cơ sở dữ liệu.

### 2. Đổi giờ (`reschedule`)
- Backend thực hiện kiểm tra thời lượng theo **đúng giới hạn của phòng gắn với lịch đang đổi** (4 giờ với Phòng Mai, 2 giờ với Phòng Sen/Phòng Trúc, tối thiểu 15 phút cho mọi phòng).
- Nếu thời lượng mới không hợp lệ hoặc trùng lịch:
  - Hệ thống từ chối thao tác (trả về mã lỗi HTTP `400` hoặc `409` cùng thông báo lỗi tiếng Việt).
  - **Không thực hiện hủy dòng lịch cũ và không tạo dòng lịch mới.** Lịch cũ phải được giữ nguyên hoàn toàn (`id`, `room_id`, `owner`, `title`, `date`, `start_time`, `end_time`, `cancelled_at = NULL`).
- Chỉ khi tất cả kiểm tra đều đạt mới thực hiện transaction: đánh dấu `cancelled_at` cho dòng cũ và thêm dòng mới với giờ đã cập nhật.

### 3. Xử lý lịch dài đã tồn tại *(Quyết định bổ sung do Agent đề xuất)*
- Các lịch đã đặt trước khi quy tắc mới hoặc bản vá có hiệu lực được **giữ nguyên hoàn toàn** trong cơ sở dữ liệu (không tự động hủy, xóa hay cắt ngắn).
- Khi người dùng chủ động thực hiện thao tác **đổi giờ** cho một lịch đã tồn tại, khung giờ mới phải tuân thủ giới hạn thời lượng hiện hành của phòng đó. Nếu khung giờ mới vượt giới hạn, thao tác đổi giờ bị từ chối và lịch cũ vẫn giữ nguyên.

### 4. Trường hợp biên
- `15 phút` (`09:00–09:15`): hợp lệ ở mọi phòng; `14 phút` (`09:00–09:14`): bị từ chối ở mọi phòng.
- **Phòng Mai:** `4 giờ` (`08:00–12:00`, 240 phút) hợp lệ; `4 giờ 1 phút` (`08:00–12:01`, 241 phút) bị từ chối.
- **Phòng Sen / Phòng Trúc:** `2 giờ` (`09:00–11:00`, 120 phút) hợp lệ; `2 giờ 1 phút` (`09:00–11:01`, 121 phút) bị từ chối (cả đặt mới lẫn đổi giờ).
- `endTime <= startTime` hoặc thiếu thông tin: bị từ chối (`400`).
- `roomId` không tồn tại: bị từ chối (`404` hoặc `400`), không để phát sinh lỗi máy chủ `500`.

## Tiêu chí nghiệm thu
1. **Phòng Mai — Đặt mới 4 giờ:** Đặt lịch Phòng Mai từ `08:00–12:00` (4 giờ) thành công; đặt `08:00–12:01` (4 giờ 1 phút) bị từ chối.
2. **Phòng Sen / Phòng Trúc — Đặt mới 2 giờ:** Đặt lịch `09:00–11:00` (2 giờ) thành công; đặt `09:00–11:01` (2 giờ 1 phút) bị từ chối.
3. **Biên tối thiểu:** Đặt lịch `09:00–09:15` (15 phút) thành công; đặt `09:00–09:14` (14 phút) bị từ chối ở mọi phòng.
4. **Phòng Sen — Đổi giờ vượt quá 2 giờ:** Đổi giờ một lịch hợp lệ ở Phòng Sen thành thời lượng `2 giờ 1 phút` (ví dụ `09:00–11:01`) bị từ chối, **lịch cũ giữ nguyên** toàn bộ thông tin (`id`, phòng, ngày, giờ bắt đầu, giờ kết thúc, trạng thái chưa hủy).
5. **Phòng Mai — Đổi giờ hợp lệ đến 4 giờ:** Đổi giờ một lịch ở Phòng Mai thành `08:00–12:00` (4 giờ) thành công; đổi thành `08:00–12:01` bị từ chối và giữ nguyên lịch cũ.
6. **Lịch đã tồn tại:** Các lịch đã đặt trước khi cập nhật vẫn hiển thị và giữ chỗ bình thường, không bị chỉnh sửa hay xóa tự động.
