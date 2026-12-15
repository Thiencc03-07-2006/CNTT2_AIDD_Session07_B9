# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Tự động hoàn thành bài tập S07 Bài 09 trong workspace: D:\Doanh nghiep\AI_Driven_Software_Development\S7\homework-session-07-bank (ex09/app), thực hiện liên tục từ Giai đoạn 0 đến hết Giai đoạn 7.` | Khảo sát workspace (`docs/workspace-survey.md`), kiểm tra Spec cũ (`docs/old-spec-verification.md`) phát hiện Tiêu chí 3 FAIL; phân tích `change-request.md` và chốt quyết định bổ sung (`docs/business-decisions.md`); cập nhật Spec (`docs/specs/duration-limit.md`), Plan (`docs/plans/duration-limit.md`), sửa `server/duration.js` và `server/index.js`, chạy kiểm thử Spec mới + hồi quy + build, và đóng gói bài nộp. | Chạy lại unit test `server/duration.js`, gửi request HTTP trực tiếp tới `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule`, đối chiếu bảng `bookings` trong SQLite (`server/data.db`), chạy `npm run build` và kiểm tra SHA-256 các file trong gói nộp. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Xử lý lịch dài đã tồn tại trước khi áp dụng quy tắc mới (ví dụ lịch > 2 giờ ở Phòng Sen do lỗi cũ) khi người dùng thao tác **đổi giờ** | **Quyết định bổ sung do Agent đề xuất:** Giữ nguyên hoàn toàn các lịch đã đặt trong CSDL (không tự ý xóa/hủy/sửa); khi người dùng chủ động đổi giờ thì áp dụng giới hạn hiện hành theo phòng (2 giờ cho Phòng Sen/Trúc, 4 giờ cho Phòng Mai), nếu bị từ chối thì giữ nguyên lịch cũ. | Bảo toàn 100% dữ liệu cũ theo đúng tinh thần *"Mấy lịch đã đặt rồi thì thôi, đừng đụng vào"*, đồng thời chặn lỗ hổng lách giới hạn khi đổi giờ và đảm bảo nhất quán nghiệp vụ. |
| Cách xác định phòng được áp dụng giới hạn 4 giờ ở backend | **Quyết định bổ sung do Agent đề xuất:** Tra cứu `room.name` từ bảng `rooms` trong SQLite (`Phòng Mai` -> 240 phút, phòng khác -> 120 phút), trả về `404` nếu `roomId` không tồn tại. | Không phải sửa schema DB, không phụ thuộc cứng vào `roomId`, tránh lỗi `500` khi `roomId` không hợp lệ. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Lệch / thiếu gì:**
  1. Trong môi trường CLI không có công cụ chụp màn hình giao diện trình duyệt và chưa chạy kiểm thử tương tác UI E2E trên trình duyệt (`npm run dev`), nên 6 ảnh minh chứng trong `evidence/` chưa được tạo và kiểm thử UI trình duyệt được ghi nhận là `NOT TESTED`.
  2. Chưa có tên lớp cụ thể nên giữ nguyên `[TenLop]` trong tên thư mục nộp bài, và chưa có Git repository / GitHub remote.
- **Phát hiện bằng cách nào:** Rà soát trực tiếp thư mục `evidence/`, kết quả kiểm thử trong `docs/new-spec-verification.md` và kết quả `git status` / `git remote -v`.
- **Đã xử lý và kiểm lại ra sao:** Ghi rõ trạng thái `NOT TESTED` cho kiểm thử UI trình duyệt trong `docs/new-spec-verification.md` và `docs/final-verification.md`; không tạo ảnh giả trong `evidence/`; liệt kê cụ thể nội dung 6 ảnh người dùng cần tự chụp trong `evidence/README.md` và báo cáo kết thúc.
