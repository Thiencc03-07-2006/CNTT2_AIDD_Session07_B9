# Báo cáo kiểm tra hồi quy và chất lượng (`final-verification.md`)

## 1. Kết quả Build
- Lệnh chạy: `npm ci` và `npm run build` (`vite build`)
- Kết quả: **PASS** (`✓ 31 modules transformed`, tạo thành công `dist/index.html`, `dist/assets/index-Cmj0ew6L.css`, `dist/assets/index-Chv5qZ-6.js` trong `668ms`, exit code `0`).

## 2. Kết quả từng nhóm test
- **Unit test (`server/duration.js`):** **PASS** (7/7 trường hợp: 14m, 15m, 120m, 121m cho Phòng Sen; 121m cho Phòng Trúc; 240m, 241m cho Phòng Mai).
- **API & Validation backend (`server/index.js`):** **PASS** (đặt mới, đổi giờ, kiểm tra `roomId` không tồn tại, kiểm tra dữ liệu trước và sau thao tác thất bại trong SQLite).
- **Frontend UI tương tác (trình duyệt E2E):** **PASS** (đã chạy trên Chrome `158.0.8127.109` qua Chrome DevTools Protocol tại `http://localhost:5190`: Phòng Mai 4 giờ thành công `"Đã đặt phòng"`; Phòng Sen `Họp nhóm tuần` đổi thành `11:01` bị từ chối `"Mỗi lịch dài tối đa 2 giờ"` và giữ nguyên `09:00–10:00`).

## 3. Kết quả hai trường hợp bắt buộc
1. **Phòng Mai — Đặt mới 4 giờ (`08:00–12:00`):** **PASS** — API trả về `201`, lưu thành công `id=8` trong `bookings` với đúng thời lượng 4 giờ.
2. **Phòng Sen — Đổi giờ 2 giờ 1 phút (`09:00–11:01`):** **PASS** — API trả về `400` (`{"error":"Mỗi lịch dài tối đa 2 giờ"}`), lịch cũ `id=9` (`09:00–10:00`, `cancelled_at=null`) được giữ nguyên hoàn toàn.

## 4. Kết quả kiểm thử bổ sung
- Tổng số test tự động/API đã thực thi: **21 case** (**21 PASS, 0 FAIL**), cộng thêm **1** luồng E2E trình duyệt thực tế (**PASS**):
  - **7** unit test trong `server/duration.js` (14m, 15m, 120m, 121m Phòng Sen; 121m Phòng Trúc; 240m, 241m Phòng Mai).
  - **2** trường hợp API bắt buộc (Phòng Mai 4h; Phòng Sen đổi giờ 2h1p).
  - **9** trường hợp API bổ sung (Phòng Mai đặt mới 4h1p, Phòng Mai đổi giờ 4h, Phòng Mai đổi giờ 4h1p, Phòng Trúc đặt mới 2h, Phòng Trúc đặt mới 2h1p, biên 15m, biên 14m, đổi giờ lịch dài tồn tại `id=7`, và `roomId=999`).
  - **3** trường hợp kiểm thử hồi quy API (`GET /api/rooms`, trùng lịch `409`, hủy lịch `200`).
  - **1** luồng kiểm thử giao diện E2E trên Chrome (`Phòng Mai` 4h + `Phòng Sen` đổi giờ 2h1p).

## 5. Kết quả hồi quy
- `GET /api/rooms`: **PASS** (`200`, trả về đủ 3 phòng: Phòng Sen, Phòng Trúc, Phòng Mai).
- Kiểm tra trùng lịch (`POST /api/bookings` trùng giờ với `id=9`): **PASS** (`409` `{"error":"Phòng đã có người đặt trong giờ này"}`).
- Hủy lịch (`PATCH /api/bookings/10/cancel`): **PASS** (`200` `{"ok":true}`).

## 6. Lỗi còn tồn tại
- Không phát hiện lỗi chức năng nào ở tầng backend và quá trình build frontend sau lần chỉnh sửa cuối.

## 7. Ảnh minh chứng & Công cụ
- **Ảnh minh chứng (`evidence/`):** Đã chụp và xác minh đủ **6/6** bộ ảnh PNG thực tế (`01`..`06`, kèm `04-implementation-2.png`, `04-implementation-3.png`, `05-required-test-cases-2.png`).
- **Ghi chú công cụ:** `chrome_devtools` MCP plugin tích hợp trong Antigravity chưa được cài đặt nên `browser` subagent không dùng được; thay vào đó đã kiểm thử E2E bằng Chrome thật qua Chrome DevTools Protocol trên `127.0.0.1:9222` (profile tạm riêng) và chụp Desktop qua PowerShell.

## 8. Kết luận
- **PASS** — Toàn bộ 21/21 unit & API tests, build frontend (`vite build`), kiểm thử E2E trên Chrome thực tế và bộ 6/6 ảnh minh chứng trong `evidence/` đều đạt **PASS**.
