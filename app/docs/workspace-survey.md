# Báo cáo khảo sát Workspace (`ex09/app`)

## 1. Thông tin chung
- **Đường dẫn dự án:** `D:\Doanh nghiep\AI_Driven_Software_Development\S7\homework-session-07-bank\ex09\app`
- **Tên package:** `meeting-room-booking` (`type: module`)
- **Runtime & Công cụ:**
  - Node.js: `v22.18.0` (sử dụng `node:http` và `node:sqlite` built-in)
  - npm: `10.9.3`
  - Dependencies: `react` `19.1.1`, `react-dom` `19.1.1`
  - DevDependencies: `vite` `7.1.5`, `@vitejs/plugin-react` `5.0.2`
  - Trạng thái `node_modules`: Chưa cài đặt (`False`) tại thời điểm khảo sát.

## 2. Cấu trúc thư mục
```text
ex09/app/
├── AGENTS.md
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── docs/
│   ├── change-request.md
│   ├── plans/
│   │   └── duration-limit.md
│   └── specs/
│       └── duration-limit.md
├── server/
│   ├── db.js
│   ├── duration.js
│   ├── index.js
│   └── show-bookings.js
└── src/
    ├── BookingForm.jsx
    ├── main.jsx
    ├── MyBookings.jsx
    ├── Rooms.jsx
    └── styles.css
```

## 3. Tài liệu hiện có trong `docs/` và quy ước
- **Spec cũ:** `docs/specs/duration-limit.md`
  - Phạm vi: mỗi lịch dài từ 15 phút đến 2 giờ, áp dụng khi **đặt mới** và **đổi giờ**. Không làm hạn mức theo người; không sửa các lịch đã đặt trước đây.
  - Hành vi: Lịch quá ngắn hoặc quá dài thì không lưu, hiện lời báo nói rõ giới hạn.
  - 3 tiêu chí nghiệm thu:
    1. Đặt 09:00-11:00 thì thành công; đặt 09:00-11:01 thì bị từ chối.
    2. Đặt 09:00-09:15 thì thành công; đặt 09:00-09:14 thì bị từ chối.
    3. Đổi giờ một lịch thành 08:00-12:00 thì bị từ chối, lịch cũ giữ nguyên.
- **Plan cũ:** `docs/plans/duration-limit.md`
  - Task 1: `server/duration.js` — hàm kiểm thời lượng (14, 15, 120, 121 phút).
  - Task 2: `server/index.js` — đặt mới và đổi giờ đều kiểm.
  - Task 3: `npm run build` — build sạch.
- **Yêu cầu thay đổi:** `docs/change-request.md`
  - Tin nhắn mới của chị Linh: *"Phòng Mai hay dùng cho đào tạo, cho đặt tối đa 4 tiếng. Hai phòng kia vẫn 2 tiếng. Mấy lịch đã đặt rồi thì thôi, đừng đụng vào."*
- **Quy ước dự án (`AGENTS.md`):**
  - Giao diện & thông báo lỗi bằng tiếng Việt; tên biến, hàm, file bằng tiếng Anh.
  - Nút chính `#b3121b`, bo góc `8px`.
  - Ngày hiển thị `Thứ Hai, 14/12`; API/DB giữ `YYYY-MM-DD`.
  - Không xóa dòng lịch đặt: hủy ghi `cancelled_at`; đổi lịch thì hủy dòng cũ và thêm dòng mới.
  - Lịch đã hủy không hiện và không giữ chỗ.
  - Hủy lịch phải hỏi xác nhận.
  - Chưa được yêu cầu thì không commit.

## 4. Hướng dẫn chạy và kiểm thử (từ `package.json` & `vite.config.js`)
- Backend API (`node server/index.js` hoặc `npm run server`): chạy HTTP server trên cổng `5191`.
- Frontend (`npm run dev`): chạy Vite dev server trên cổng `5190`, proxy `/api` tới `http://localhost:5191`.
- Build frontend (`npm run build`): chạy `vite build`.
- Xem dữ liệu DB (`npm run show:bookings`): chạy `node server/show-bookings.js`.

## 5. Các module xử lý đặt lịch, đổi giờ và validation
- `server/db.js`: Khởi tạo SQLite (`server/data.db` khi chạy), tạo bảng `rooms` (`Phòng Sen` id=1, `Phòng Trúc` id=2, `Phòng Mai` id=3) và `bookings` cùng 3 lịch mẫu ban đầu.
- `server/duration.js`: Chứa `MIN_MINUTES = 15`, `MAX_MINUTES = 120` và hàm `checkDuration(startTime, endTime)` trả về chuỗi lỗi tiếng Việt hoặc `null`.
- `server/index.js`:
  - `GET /api/rooms`, `GET /api/bookings`
  - `POST /api/bookings`: kiểm tra dữ liệu đầu vào, gọi `checkDuration(startTime, endTime)`, kiểm tra trùng lịch (`clash`), insert vào `bookings`.
  - `PATCH /api/bookings/:id/cancel`: cập nhật `cancelled_at`.
  - `PATCH /api/bookings/:id/reschedule`: kiểm tra `startTime`/`endTime`, tìm lịch tồn tại, kiểm tra trùng lịch, thực hiện transaction hủy dòng cũ (`cancelled_at`) và insert dòng mới. **Ghi nhận ban đầu:** chưa thấy gọi `checkDuration` trong handler này.
- `src/BookingForm.jsx`: Form đặt phòng gửi `POST /api/bookings`, hiển thị `result.error` hoặc `'Đã đặt phòng'`.
- `src/MyBookings.jsx`: Danh sách lịch của `Nam`, hỗ trợ hủy lịch (có xác nhận) và đổi giờ (`PATCH /api/bookings/:id/reschedule`), kiểm tra `editStartTime`/`editEndTime` cơ bản trên client và hiển thị lỗi từ API.

## 6. Trạng thái Git
- Đã kiểm tra `git status`, `git branch -a`, `git remote -v` tại `D:\Doanh nghiep\AI_Driven_Software_Development\S7\homework-session-07-bank`:
  - Kết quả: `fatal: not a git repository (or any of the parent directories): .git`.
  - Không có Git repository, branch hay remote nào được khởi tạo.
