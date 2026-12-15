# Danh sách ảnh minh chứng thực tế (`evidence/`)

Tất cả ảnh dưới đây đều được chụp trực tiếp từ ứng dụng, trình duyệt Chrome (qua Chrome DevTools Protocol trên profile kiểm thử riêng `127.0.0.1:9222`), VS Code và Windows PowerShell (qua `System.Windows.Forms` / `System.Drawing`), và đã được mở kiểm tra lại bằng công cụ đọc ảnh.

## 1. Bộ 6 ảnh minh chứng bắt buộc

| STT | Tên file | Kích thước (bytes) | Công cụ chụp | Nội dung đã xác minh |
|---|---|---|---|---|
| 1 | `01-old-spec-verification.png` | `151,279` | PowerShell Desktop Screenshot + VS Code | Bảng 3 tiêu chí Spec cũ, Tiêu chí 3 `FAIL` và output API lỗi `reschedule`. |
| 2 | `02-change-request-and-spec.png` | `121,235` | PowerShell Desktop Screenshot + VS Code | Spec mới (`app/docs/specs/duration-limit.md`): Phòng Mai tối đa 4 giờ, Phòng Sen/Trúc 2 giờ, quyết định bổ sung của Agent. |
| 3 | `03-new-plan.png` | `155,450` | PowerShell Desktop Screenshot + VS Code | Plan mới (`app/docs/plans/duration-limit.md`) với các bước sửa lỗi cũ, cập nhật validation và kiểm thử. |
| 4a | `04-implementation.png` | `116,770` | PowerShell Desktop Screenshot + VS Code | `app/server/duration.js` với `getMaxMinutes` và `checkDuration` theo tên phòng. |
| 4b | `04-implementation-2.png` | `101,962` | PowerShell Desktop Screenshot + VS Code | `app/server/index.js` với validation trong `POST /api/bookings`. |
| 4c | `04-implementation-3.png` | `83,592` | PowerShell Desktop Screenshot + VS Code | `app/server/index.js` với validation trong `PATCH /api/bookings/:id/reschedule`. |
| 5a | `05-required-test-cases.png` | `39,148` | Chrome CDP `Page.captureScreenshot` | Trường hợp A trên trình duyệt: đặt `Phòng Mai` `08:00–12:00` hiển thị `"Đã đặt phòng"`. |
| 5b | `05-required-test-cases-2.png` | `47,586` | Chrome CDP `Page.captureScreenshot` | Trường hợp B trên trình duyệt: `Họp nhóm tuần` (`Phòng Sen`, `09:00–10:00`) đổi thành `11:01` bị từ chối với `"Mỗi lịch dài tối đa 2 giờ"`, lịch cũ giữ nguyên và lịch `Phòng Mai` 4 giờ hiển thị bên dưới. |
| 6 | `06-final-verification.png` | `50,094` | PowerShell Desktop Screenshot + Windows Terminal | `npm run build` thành công (`717ms`), `7/7` unit test PASS, kiểm tra `node_modules` và `dist` trong gói nộp đều `False`. |
