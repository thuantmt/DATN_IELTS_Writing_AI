# Kiểm thử bản chạy local · 26/11/2026

## Kết quả bàn giao

| Phạm vi | Lệnh hoặc môi trường | Kết quả |
| --- | --- | --- |
| Backend | `cd backend`, `npm.cmd run build`, `npm.cmd test` | Build thành công. 12/12 ca tích hợp đạt trên PostgreSQL riêng `writepath_test`. |
| Frontend | `cd frontend`, `npm.cmd test`, `npm.cmd run build` | 10/10 ca quy tắc đạt. TypeScript và Vite build thành công. |
| Trình duyệt | Trong backend chạy `npm.cmd run test:ui` | Edge vượt qua kịch bản đăng ký, phân vai, F5, lưu nháp, khởi động lại API, mở hồ sơ mới, cách ly B, lọc kỹ năng, tạo đơn và admin xác nhận. |
| Migration | PostgreSQL 17 mới hoàn toàn, volume tạm độc lập | Cả 9 migration chạy thành công. Seed lần đầu tạo 7 đề, 4 bài tuần và 0 tài khoản. Prisma diff trên database phát triển không phát hiện chênh lệch. |
| Chạy trên máy người dùng | `writepath_dev`, hai tài khoản tạo qua UI, hai hồ sơ Edge | A đọc lại nguyên văn bài và dàn ý sau khi khởi động lại backend. B làm cùng đề nhưng không thấy bài A trong lịch sử. Gọi API trực tiếp trả 404. Admin đăng nhập được và giữ đúng vai trò khi tải lại. |

## Nghiệm thu theo mốc

1. **Tài khoản.** Migration đầu tạo định danh, phiên và các bảng viết. Kiểm thử đăng ký có role trái phép, chuẩn hóa email, lỗi đăng nhập, CSRF, thu hồi phiên sau logout/khóa tài khoản. SMTP cục bộ nhận được email có liên kết, token hết hạn bị từ chối, hai lần đổi mật khẩu đồng thời chỉ một lần thành công. [Kiểm thử auth](../backend/test/auth.test.cjs)
2. **Luyện viết.** Kiểm quyền giữa A và B, lưu sau khi khởi động lại, hai tab cùng revision, nộp lặp, V1 bất biến sau khi tạo V2, khóa bài kiểm tra theo hạn chung và giữ riêng các nguồn điểm. Kiểm câu hỏi mới ở đợt định kỳ và gợi ý dựa trên lỗi lặp qua nhiều đề. Migration kỹ năng bổ sung lọc theo tiêu chí của từng Task và kiểm qua ranh giới trang. [Luồng viết](../backend/test/writing.test.cjs) · [Lọc kỹ năng](../backend/test/skill-filter.test.cjs)
3. **AI và biên tập.** Migration tạo hội thoại, job, audit biên tập, taxonomy, phiên bản cấu hình và số liệu từng lần gọi. Kiểm với HTTP provider cục bộ có kiểm soát, gồm SSE, mất kết nối, phục hồi đúng revision, Stage 2 lỗi và chạy lại sau khởi động. Đã kiểm 503 khi thiếu khóa, 403 khi gọi AI trong bài thi, cấm tự phản biện và xuất bản bản mới. [Ca AI và biên tập](../backend/test/ai.test.cjs)
4. **Khóa, lượt và giảng viên.** Migration tạo đơn, ghi danh, nguồn lượt, sổ lượt, yêu cầu chấm, bài tuần, bài bổ trợ và phiếu hỗ trợ. Kiểm tranh lượt cuối, lặp quyết định và hoàn lượt, điều phối, nộp tuần, giao và nhận bài bổ trợ, trả bài sau khi khóa hết hạn. Phiếu hỗ trợ gắn đề/job và ảnh riêng, giữ người xử lý đầu tiên. [Kiểm thử nghiệp vụ](../backend/test/commerce.test.cjs) · [Kiểm thử hỗ trợ](../backend/test/support.test.cjs)

## Kiểm tra bổ sung

- Trên `writepath_test`, 20 phiên người học khác nhau gửi PATCH lưu nháp đồng thời và đọc lại nội dung. 20/20 đúng. Trong lần chạy local này p95 của PATCH là 137 ms.
- Trên Chrome và Edge, đăng nhập người học A rồi mở tổng quan, kho đề, lịch sử và trình soạn thảo ở chiều rộng 360, 768 và 1366 px. Cả 24 tổ hợp tải được và không tràn chiều ngang của tài liệu.
- Đối chiếu từng trang, API, dữ liệu và ca từ chối ở [bảng US01–US37](PHAM_VI_GIAO_DIEN.md). Thông số máy, mạng, model và nhà cung cấp sẽ ảnh hưởng đến kết quả khi chạy ở môi trường khác.

## Điều kiện còn thiếu cho nghiệm thu bên ngoài

Chưa cấu hình SMTP gửi tới hộp thư ngoài, khóa AI và model thực. Chưa đo chi phí thực, p95 hội thoại/chấm bài hoặc độ chính xác band trên dịch vụ ngoài. Khi có dịch vụ và bộ bài tham chiếu, dùng ít nhất 30 bài bao phủ hai Task, tách tập chỉnh prompt và tập đánh giá. Giảng viên chấm độc lập trước khi xem điểm AI. Ghi phiên bản ứng dụng, prompt, rubric và model. Báo MAE theo tiêu chí, tỷ lệ sai lệch trong 0,5 band, thời gian chờ, lỗi, tỷ lệ retry và độ ổn định giữa các lần chạy. Không gộp điểm AI với điểm giảng viên.
