# Nhật ký thay đổi Spec (`spec-change-log.md`)

Tài liệu đối chiếu giữa Spec cũ, [change-request.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/change-request.md) và [business-decisions.md](file:///D:/Doanh%20nghiep/AI_Driven_Software_Development/S7/homework-session-07-bank/ex09/app/docs/business-decisions.md).

## 1. Bảng đối chiếu thay đổi

| Hạng mục | Nội dung trước thay đổi (Spec cũ) | Nội dung sau thay đổi (Spec mới) | Nguồn yêu cầu | Lý do |
|---|---|---|---|---|
| **Giới hạn tối đa Phòng Mai** | 2 giờ (120 phút) áp dụng chung cho mọi phòng. | **4 giờ (240 phút)** cho riêng `Phòng Mai`. | `change-request.md` | Chị Linh bổ sung: *"Phòng Mai hay dùng cho đào tạo, cho đặt tối đa 4 tiếng."* |
| **Giới hạn tối đa Phòng Sen & Phòng Trúc** | 2 giờ (120 phút). | Giữ nguyên **2 giờ (120 phút)**. | `change-request.md` | Chị Linh xác nhận: *"Hai phòng kia vẫn 2 tiếng."* |
| **Giới hạn tối thiểu** | 15 phút cho mọi phòng. | Giữ nguyên **15 phút** cho mọi phòng. | Spec cũ | Không có yêu cầu thay đổi. |
| **Kiểm tra thời lượng khi đổi giờ** | Spec cũ có ghi áp dụng khi đổi giờ, nhưng code cũ bị thiếu (Tiêu chí 3 FAIL). | Làm rõ hành vi `reschedule`: kiểm tra theo đúng giới hạn phòng của lịch đang đổi; nếu từ chối phải giữ nguyên toàn bộ lịch cũ. | Spec cũ + `old-spec-verification.md` | Khắc phục lỗi Spec cũ và đảm bảo nhất quán nghiệp vụ với quy tắc mới. |
| **Lịch đã đặt trước đây** | Không sửa các lịch đã đặt trước đây. | Giữ nguyên toàn bộ lịch đã đặt; nếu người dùng chủ động đổi giờ lịch cũ thì khung giờ mới phải tuân theo giới hạn phòng hiện hành. | `change-request.md` + **Quyết định bổ sung của Agent** | Chị Linh yêu cầu *"Mấy lịch đã đặt rồi thì thôi, đừng đụng vào"*; Agent đề xuất quy tắc khi đổi giờ để không tạo lỗ hổng lách giới hạn. |
| **Xác định phòng & thông báo lỗi** | Một thông báo chung `"Mỗi lịch dài tối đa 2 giờ"`. | Backend tra cứu tên phòng từ bảng `rooms`; trả về `"Phòng Mai dài tối đa 4 giờ"` cho Phòng Mai và `"Mỗi lịch dài tối đa 2 giờ"` cho các phòng khác. | **Quyết định bổ sung của Agent** | Không sửa DB schema, thông báo lỗi rõ ràng đúng giới hạn từng phòng theo yêu cầu hành vi của Spec. |
| **Tiêu chí nghiệm thu** | 3 tiêu chí cho mức chung 15 phút – 2 giờ. | 6 tiêu chí bao phủ Phòng Mai 4h, Phòng Sen/Trúc 2h, biên 15m/14m, đổi giờ bị từ chối giữ nguyên lịch cũ, đổi giờ Phòng Mai 4h, và bảo toàn lịch cũ. | Spec cũ + `change-request.md` + `business-decisions.md` | Đảm bảo mọi quy tắc mới và lỗi cũ đều có tiêu chí kiểm thử cụ thể. |

## 2. Kiểm tra tính nhất quán
- Không có mâu thuẫn giữa quy tắc giữ nguyên 2 giờ cho Phòng Sen/Trúc và nâng 4 giờ cho Phòng Mai.
- Quy tắc bảo toàn lịch đã đặt và quy tắc kiểm tra khi chủ động đổi giờ nhất quán với nguyên tắc không xóa/không mất dữ liệu của `AGENTS.md`.
- Mọi quyết định bổ sung do Agent đề xuất đều đã được đánh dấu rõ ràng, không gán cho chị Linh.
