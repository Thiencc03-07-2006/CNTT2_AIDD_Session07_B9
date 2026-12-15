# S07 Bài 09 — Ứng dụng Đặt phòng họp (`[TenLop]_AIDD_Session07_Ex09`)

## Hướng dẫn chạy ứng dụng từ gói nộp

Mở 2 cửa sổ terminal tại thư mục `app/`:

1. **Cài đặt dependencies (chỉ cần chạy lần đầu):**
   ```bash
   npm ci
   ```
2. **Terminal 1 — Chạy Backend API (cổng `5191`):**
   ```bash
   npm run server
   ```
3. **Terminal 2 — Chạy Frontend Vite (cổng `5190`):**
   ```bash
   npm run dev
   ```
4. Mở trình duyệt truy cập `http://localhost:5190`.

## Kiểm tra build & dữ liệu
- **Build production:** `npm run build`
- **Xem bảng `bookings` trong SQLite:** `npm run show:bookings`
- **Database (`app/server/data.db`):**
  - Hiện giữ lại bản `data.db` chứa 3 lịch mẫu ban đầu (`id=1..3`) cùng các bản ghi kiểm thử (`id=4..12`) làm bằng chứng đối chiếu. Không chứa dữ liệu cá nhân/nhạy cảm.
  - Nếu muốn khởi tạo lại database sạch chỉ với dữ liệu mẫu ban đầu: dừng server, xóa `app/server/data.db`, rồi chạy lại `npm run server` (`server/db.js` sẽ tự tạo lại bảng và 3 phòng + 3 lịch mẫu).
