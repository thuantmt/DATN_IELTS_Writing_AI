# Đối chiếu 37 user story với bản frontend

**Không có user story nào được tuyên bố hoàn thành end-to-end production ở giai đoạn này.** “Có UI demo” nghĩa là có màn hình hoặc tương tác cục bộ; không bao gồm API, bảo mật, kiểm thử tải, AI thật.

| US                         | Trạng thái giao diện hiện tại                             | Phần còn phải làm                                      |
| -------------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| US01 Đăng ký               | Biểu mẫu demo, validation email/password tối thiểu        | Lưu account, chống trùng, luôn learner                 |
| US02 Đăng nhập/đăng xuất   | Màn hình login demo + chuyển vai trò xem thử              | Session, logout/revoke, route guard thật               |
| US03 Khôi phục mật khẩu    | Form và thông báo mô phỏng không gửi email                | Token dùng 1 lần, expiry, email                        |
| US04 Mục tiêu/ngôn ngữ     | Lưu band mục tiêu cục bộ                                  | Lưu server, tùy chọn ngôn ngữ phản hồi                 |
| US05 Lọc đề                | Task, chủ đề, tên/dạng qua search; khóa đề riêng          | Filter kỹ năng riêng và quyền API                      |
| US06 Đầu vào               | Hai trang Task kiểm tra; khóa AI ở UI                     | Phiên chung 60 phút, hồ sơ đầu vào và tổng hợp hợp lệ  |
| US07 Dàn ý/nháp            | Đếm từ, dàn ý riêng, autosave local, mở lại               | Autosave server 5s, revision conflict, offline status  |
| US08 Góp ý đoạn            | Chọn đoạn và nhận tin nhắn mẫu                            | LLM, range/evidence mapping, SLA thực                  |
| US09 Chấm toàn bài         | Chốt version, xem bốn điểm mẫu rõ nhãn                    | Stage1/Stage2, schema, retry, band có căn cứ           |
| US10 Hội thoại             | Tin nhắn mẫu gắn context bài/bản                          | Streaming thật, prompt/context versioning              |
| US11 Phiên bản             | Chốt V1/V2, so sánh nội dung hai cột                      | Word diff, lỗi đã sửa, lưu bất biến server             |
| US12 Lịch sử/lỗi lặp       | Lịch sử, thống kê số bài; trạng thái thiếu dữ liệu        | Tổng hợp mã lỗi/dẫn chứng thật trên nhiều đề           |
| US13 Gợi ý cá nhân hóa     | Gợi ý đề tĩnh, không tự nhận là cá nhân hóa               | Recommendation từ lỗi có bằng chứng                    |
| US14 Kiểm tra giờ          | Timer và khóa chat cục bộ                                 | Đồng hồ server, nộp đúng hạn, chống bypass             |
| US15 Nộp bài tuần          | Chọn version, tạo biên nhận local, không trừ lượt         | Membership và deadline server                          |
| US16 Nhóm khóa             | Màn nhóm mở sau đơn khóa demo                             | CSDL enrollment/group, nhóm nhiều học viên             |
| US17 Soạn đề               | Tạo nháp Task 2 có nguồn; Task1 mẫu có chart              | Upload/import Task1 và reference data có cấu trúc      |
| US18 Giao bài tuần         | 4 bài mẫu, giảng viên đổi hạn                             | Form tạo bài/giờ mở/mode, kiểm hết khóa                |
| US19 Chấm thủ công         | Nhận bài, bốn điểm, dẫn chứng phải nằm trong bài, công bố | Phân quyền backend và lưu nháp chấm                    |
| US20 Tiến độ nhóm          | Số bài nộp và trạng thái từng tuần                        | Thống kê nhiều học viên, bài bổ trợ                    |
| US21 Báo lỗi               | Tạo phiếu, admin đánh dấu xử lý; không trừ lượt           | Backend, attachment/context và audit                   |
| US22 Quản lý tài khoản     | Danh sách, khóa/mở demo; chặn khóa admin cuối             | Thu hồi session thật, lưu lý do, audit                 |
| US23 Xuất bản đề           | Công bố đề approved có nguồn và reviewer khác tác giả     | Snapshot version, kiểm quyền sử dụng, chống trùng      |
| US24 Danh mục/mã lỗi       | Danh mục cố định trong seed                               | CRUD danh mục, ngừng mã đã dùng                        |
| US25 Cấu hình AI           | Thẻ trạng thái chưa kết nối, mock-v1                      | Version prompt/model/schema, thử và kích hoạt          |
| US26 Thống kê vận hành     | Đếm account/đề/đơn/yêu cầu; AI chưa có dữ liệu            | Latency, lỗi, retry, usage/chi phí thật                |
| US27 Điều phối             | Đổi người chấm; hủy/hoàn once trong local state           | Transaction, permission Task, expiry compensation      |
| US28 Đánh giá định kỳ      | Có điểm vào trang assessment, chưa tính tiến bộ giả       | Đề mới độc lập, tách nguồn và Task                     |
| US29 Giao nhiệm vụ soạn đề | Chưa có giao diện riêng                                   | Form phân công đúng Task, deadline, audit              |
| US30 Phản biện             | Nút theo tác giả; không tự phản biện                      | Form kết luận/return with reason, teacher B identity   |
| US31 Quyền giảng viên      | Hiển thị phạm vi Task 1 + Task 2 mẫu                      | Form author/review/mark riêng theo Task                |
| US32 Gửi giảng viên        | Xác nhận version/source; local rule ngăn trừ lặp          | Idempotency và concurrency transaction trên server     |
| US33 Mua khóa              | Pending/success/fail demo; mở group/đề/lượt               | Transaction quyền lợi và snapshot sản phẩm             |
| US34 Tự luyện với AI       | Vòng lặp giao diện độc lập giảng viên                     | AI thật và giới hạn sử dụng                            |
| US35 Mua lượt lẻ           | Cấp lượt 1 lần theo đơn; không mở nhóm                    | Ledger/transaction và audit server                     |
| US36 Cấu hình sản phẩm     | Ngày khóa và số lượt cho đơn mới; 1 khóa mẫu              | Validation đầy đủ nhóm/teacher/scope; version sản phẩm |
| US37 Theo dõi bài chấm     | Chờ/đang/đã trả/đã hủy; deadline; kết quả riêng           | Notifications tùy chọn, state server đáng tin          |

## Danh sách màn hình

- Công khai: giới thiệu, đăng nhập, đăng ký, khôi phục.
- Người học: tổng quan, kho đề, trình soạn thảo + chat, kiểm tra, lịch sử/so sánh, tiến độ/mục tiêu, sản phẩm/đơn, khóa/nhóm, bài gửi giảng viên, hỗ trợ.
- Giảng viên: hàng chờ/biểu mẫu chấm, nhóm/bài tuần, biên soạn/phản biện.
- Admin: tổng quan, tài khoản, đề, điều phối chấm, cấu hình sản phẩm, phiếu lỗi.

## Các giới hạn có chủ đích

- Dữ liệu chỉ nằm ở một trình duyệt, một hồ sơ người học mẫu. Không đồng bộ tab/máy và không chịu tải đồng thời như server.
- Người chấm hoạt động trong không gian demo là Nguyễn Hà. Admin có thể đổi sang Trần Minh để xem trạng thái phân công, nhưng chưa có bộ chọn tài khoản giảng viên B.
- Hoàn lượt khóa đã hết hạn trả về số dư nguồn cũ nhưng vẫn không dùng được. Chính sách bù quyền cần thống nhất trước khi có thanh toán thật.
- Một bản nháp theo đề trong demo; mô hình server sẽ có essay/session riêng để tránh lẫn nhiều lần làm cùng đề.
- Bản test dùng timer client, không khẳng định chống gian lận. Band mẫu chỉ để xem giao diện.
- Chưa có đánh giá thực nghiệm AI, chưa kiểm tải 20 phiên, chưa kiểm Chrome/Edge đầy đủ theo mọi kích thước.
