# Quyết định nghiệp vụ bổ sung

> [!IMPORTANT]
> Toàn bộ các quyết định trong tài liệu này là **quyết định bổ sung do Agent đề xuất** nhằm xử lý các điểm còn bỏ ngỏ mà [change-request.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/change-request.md) chưa quy định rõ, **không phải yêu cầu trực tiếp từ chị Linh**.

## 1. Bảng phân tích yêu cầu mới từ `change-request.md`

| STT | Quy tắc cũ | Yêu cầu mới (`change-request.md`) | Phân loại | Hướng xử lý |
|---|---|---|---|---|
| 1 | Thời lượng tối thiểu mỗi lịch là 15 phút. | Không đề cập thay đổi. | **Giữ nguyên** | Giữ mức tối thiểu 15 phút cho tất cả các phòng. |
| 2 | Mọi phòng đều có thời lượng tối đa 2 giờ (120 phút). | "Phòng Mai hay dùng cho đào tạo, cho đặt tối đa 4 tiếng." | **Thay đổi** | Nâng giới hạn tối đa của `Phòng Mai` lên 4 giờ (240 phút). |
| 3 | Phòng Sen và Phòng Trúc tối đa 2 giờ (120 phút). | "Hai phòng kia vẫn 2 tiếng." | **Giữ nguyên** | Giữ giới hạn tối đa 2 giờ (120 phút) cho `Phòng Sen` và `Phòng Trúc` (và các phòng khác ngoài Phòng Mai). |
| 4 | Giới hạn áp dụng cho cả **đặt mới** và **đổi giờ**. | Tin nhắn chỉ nói "cho đặt tối đa 4 tiếng", không nói rõ việc đổi giờ. | **Giữ nguyên (cần làm rõ)** | Tiếp tục áp dụng giới hạn thời lượng theo từng phòng cho cả **đặt mới** và **đổi giờ**, đồng thời khắc phục lỗi Spec cũ khiến `reschedule` bỏ qua kiểm tra thời lượng. |
| 5 | Không sửa các lịch đã đặt trước đây. | "Mấy lịch đã đặt rồi thì thôi, đừng đụng vào." | **Giữ nguyên** | Không tự động xóa, hủy hay chỉnh sửa các lịch đã có trong CSDL. |
| 6 | Chưa quy định cách xử lý khi người dùng **đổi giờ** một lịch dài đã tồn tại từ trước (ví dụ lịch > 2 giờ ở Phòng Sen do lỗi cũ). | Chưa đề cập. | **Bổ sung (bỏ ngỏ)** | Agent đề xuất quyết định bổ sung ở Mục 2 dưới đây. |

---

## 2. Quyết định bổ sung 1: Xử lý lịch dài đã tồn tại khi người dùng đổi giờ

### 2.1. Vấn đề chưa được yêu cầu mới quy định
Tin nhắn của chị Linh yêu cầu *"Mấy lịch đã đặt rồi thì thôi, đừng đụng vào"*, tức là không sửa hay hủy các lịch đang tồn tại. Tuy nhiên, tin nhắn chưa nói rõ: nếu một lịch dài đã tồn tại trước khi quy tắc/bản vá có hiệu lực (ví dụ một lịch 4 giờ ở Phòng Sen được tạo ra do lỗi bỏ sót kiểm tra thời lượng ở API đổi giờ trước đây), thì khi người dùng **chủ động bấm Đổi giờ** cho lịch đó, hệ thống sẽ áp dụng quy tắc nào?

### 2.2. Các phương án cân nhắc

| Phương án | Mô tả | Ưu điểm | Rủi ro |
|---|---|---|---|
| **Phương án A** | Giữ nguyên lịch cũ, chỉ áp dụng quy tắc mới cho lịch tạo mới (không kiểm tra thời lượng khi đổi giờ). | Không làm người dùng đang giữ lịch cũ bị từ chối khi đổi giờ. | Lặp lại đúng lỗi của Spec cũ: ai cũng có thể đặt lịch 15 phút rồi đổi giờ thành 4–8 tiếng ở Phòng Sen/Trúc để lách giới hạn. Phá vỡ tính nhất quán nghiệp vụ. |
| **Phương án B (Được chọn)** | **Giữ nguyên các lịch đã tồn tại trong CSDL (không tự ý xóa/hủy/sửa). Khi người dùng chủ động thao tác đổi giờ (`PATCH /api/bookings/:id/reschedule`), hệ thống áp dụng quy tắc thời lượng mới theo từng phòng (2 giờ cho Phòng Sen/Trúc, 4 giờ cho Phòng Mai). Nếu bị từ chối, lịch cũ vẫn được giữ nguyên hoàn toàn.** | Bảo toàn 100% dữ liệu lịch cũ đúng tinh thần "đừng đụng vào"; chặn triệt để lỗ hổng lách giới hạn qua đổi giờ; nhất quán giữa đặt mới và đổi giờ; tương thích ngược tốt. | Nếu một lịch cũ > 2 giờ ở Phòng Sen muốn đổi sang khung giờ mới vẫn > 2 giờ thì sẽ bị từ chối (người dùng chỉ có thể giữ nguyên lịch cũ, đổi về khung giờ `<= 2 giờ`, hoặc hủy lịch). |
| **Phương án C** | Áp dụng quy tắc mới cho toàn bộ lịch hiện có bằng cách tự động hủy hoặc cắt ngắn các lịch > 2 giờ ở Phòng Sen/Trúc. | Dữ liệu trong DB sạch sẽ theo quy tắc mới ngay lập tức. | Vi phạm trực tiếp yêu cầu "Mấy lịch đã đặt rồi thì thôi, đừng đụng vào", làm mất dữ liệu đặt phòng hợp lệ/đã xác nhận của người dùng. |

### 2.3. Phương án được chọn & Lý do
- **Chọn Phương án B.**
- **Lý do:** Phương án B cân bằng tốt nhất giữa bảo toàn dữ liệu hiện có (không tự ý chạm vào các dòng đã lưu trong `bookings`), tính nhất quán nghiệp vụ (mọi thao tác tạo mới hoặc tạo phiên bản mới qua `reschedule` đều phải tuân thủ giới hạn hiện hành của phòng), và an toàn khi từ chối (nếu đổi giờ không hợp lệ thì transaction không chạy, dòng lịch cũ giữ nguyên `id`, `room_id`, `date`, `start_time`, `end_time`, `cancelled_at = NULL`).
- **Giới hạn của quyết định:** Các lịch dài bất hợp lệ đã tồn tại trước thời điểm cập nhật vẫn tiếp tục tồn tại và giữ chỗ cho đến khi diễn ra, bị hủy hoặc được người dùng đổi lại về thời lượng hợp lệ.

---

## 3. Quyết định bổ sung 2: Cách xác định giới hạn thời lượng theo phòng ở Backend

### 3.1. Vấn đề
`change-request.md` chỉ nêu tên phòng (`Phòng Mai` tối đa 4 tiếng, hai phòng kia vẫn 2 tiếng), không yêu cầu thay đổi database schema.

### 3.2. Các phương án
- **Phương án 1:** Hardcode `roomId === 3` trong `server/duration.js`. (Rủi ro: phụ thuộc vào ID tự tăng, dễ sai nếu dữ liệu seed thay đổi).
- **Phương án 2 (Được chọn):** Backend truy vấn tên phòng từ bảng `rooms` theo `roomId` (`POST /api/bookings` kiểm tra room tồn tại; `PATCH /api/bookings/:id/reschedule` lấy `r.name` qua `JOIN rooms`), sau đó truyền `roomName` vào hàm kiểm tra thời lượng: nếu `roomName === 'Phòng Mai'` thì tối đa `240` phút (4 giờ), ngược lại tối đa `120` phút (2 giờ). Thông báo lỗi nêu rõ giới hạn áp dụng (ví dụ: `"Phòng Mai dài tối đa 4 giờ"` hoặc `"Mỗi lịch dài tối đa 2 giờ"`).
- **Lý do:** Không cần thay đổi schema `rooms` (tránh migration không cần thiết), đọc rõ ràng theo tên nghiệp vụ `Phòng Mai`, và xử lý an toàn trường hợp `roomId` không tồn tại (trả về lỗi `400`/`404` thay vì lỗi SQLite foreign key `500`).

---

## 4. Ảnh hưởng tới Spec, Plan, Code và Kiểm thử
- **Spec (`docs/specs/duration-limit.md`):** Cập nhật giới hạn tối đa theo phòng (4 giờ cho Phòng Mai, 2 giờ cho các phòng khác), bổ sung quy định bảo toàn lịch cũ và hành vi khi đổi giờ lịch dài tồn tại.
- **Plan (`docs/plans/duration-limit.md`):** Bổ sung task sửa lỗi `reschedule` thiếu kiểm tra thời lượng từ Spec cũ, cập nhật `server/duration.js` nhận thông tin phòng, cập nhật `server/index.js` cho cả `POST` và `PATCH /reschedule`, kiểm thử hồi quy.
- **Code:** Chỉ sửa `server/duration.js` và `server/index.js` (không cần sửa DB schema; kiểm tra xem frontend có cần điều chỉnh thông báo hay giữ hiển thị lỗi từ backend).
- **Kiểm thử:** Bổ sung test case cho Phòng Mai 4 giờ (đặt mới & đổi giờ), Phòng Sen 2 giờ 1 phút (đặt mới & đổi giờ từ chối và giữ nguyên lịch cũ), và kiểm tra lịch dài đã tồn tại.
