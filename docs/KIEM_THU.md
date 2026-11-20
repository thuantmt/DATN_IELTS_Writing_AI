# Kiểm tra bản frontend — 18/11/2026

## Đã kiểm tra

- TypeScript compile và Vite production build: thành công.
- 10 kiểm tra domain bằng Node test: thành công. Bao gồm đơn thất bại, idempotency success, quyền khóa, idempotency debit, hết lượt, khóa hết hạn, Task scope, refund once, chặn hủy bài đã trả và giữ yêu cầu đã nhận khi khóa hết hạn.
- Browser desktop: mở tổng quan và không gian viết; chốt bản mẫu Task 2 thành V1; xác nhận dùng lượt; chuyển sang giảng viên; nhận bài; nhập đủ bốn điểm, dẫn chứng có trong bài, nhận xét và gợi ý; công bố; người học thấy trạng thái Đã trả bài. Số dư lượt lẻ giảm từ 1 xuống 0.
- Browser desktop: đơn khóa mô phỏng success mở nhóm WF-01, cấp 2 lượt khóa; nộp bản V1 cho bài tuần đổi tiến độ 0/4 → 1/4, số lượt khóa giữ nguyên 2.
- Browser desktop: mở chế độ test Task 2 bắt đầu với bài trống, timer 40:00; giao diện khóa góp ý đoạn và chat trước khi nộp.
- Quan sát screenshot desktop: sidebar, tổng quan, hero, thẻ chỉ số và đường dẫn vào bài viết hiển thị được.

Một lỗi cú pháp được phát hiện khi bổ sung biểu mẫu công khai đã được sửa; production build sau đó thành công. Lỗi hot reload trung gian không được coi là bản đã bàn giao.

## Chưa phải kết quả đã nghiệm thu

- Các unit test là quy tắc trong bộ nhớ, **không chứng minh tính nguyên tử database hay chống race giữa nhiều tab/request**.
- Chưa kiểm thử tải, SLA AI, độ chính xác band, bảo mật auth/API, database recovery hoặc streaming thật.
- Có CSS responsive cho nhiều breakpoint; chưa hoàn tất ma trận Chrome/Edge tại 360/768/1366px. Cần kiểm trước khi nghiệm thu.
- Bộ chuyển vai trò chỉ phục vụ xem thử. Việc ẩn/hiện UI không phải kiểm soát truy cập production.

## Kịch bản nghiệm thu backend tiếp theo

| Kịch bản                              | Kỳ vọng                                          |
| ------------------------------------- | ------------------------------------------------ |
| Hai request dùng cùng lượt cuối       | Tối đa một yêu cầu mới; balance không âm         |
| Callback đơn lặp                      | Một grant/enrollment                             |
| Hủy do hệ thống hai lần               | Một refund và lý do giữ nguyên                   |
| Nộp bài tuần hai lần                  | Không debit; biên nhận đúng version              |
| AI V1 trả muộn khi đang V2            | Hiển thị ở V1; không sửa nội dung V2             |
| Stage 2 lỗi                           | Stage 1 hợp lệ vẫn xem được                      |
| Đề Task 1 mất hình                    | Không kết luận đầy đủ số liệu/band               |
| Khóa hết hạn                          | Chặn lượt/đề mới; vẫn trả review đã nhận         |
| Gọi chat trong test từ tab khác       | Server từ chối                                   |
| Teacher ngoài phân công               | Không đọc/ghi nhận xét                           |
| Tác giả tự phản biện                  | Từ chối                                          |
| Deadline đổi bằng đồng hồ máy cá nhân | Không tăng thời gian server                      |
| Nhiều bản sửa một đề                  | Không tính là nhiều bài độc lập khi thống kê lỗi |

Tập dữ liệu AI dự kiến ít nhất 30 bài gồm cả hai Task; tách tập chỉnh prompt và tập đánh giá; teacher chấm độc lập trước khi xem AI; báo MAE theo tiêu chí, tỷ lệ sai lệch ≤ 0,5, lỗi báo sai và độ ổn định. Chưa có kết quả thực nghiệm trong bản này.
