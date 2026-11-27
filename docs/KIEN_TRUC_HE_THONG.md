# Kiến trúc hệ thống WritePath

**Bản triển khai local · 27/11/2026.** Frontend React gọi NestJS qua Vite proxy. API lưu dữ liệu trong MySQL và xác định danh tính từ session phía server.

## 1. Mục tiêu và phạm vi

Nền tảng web luyện IELTS Academic Writing Task 1 và Task 2, ưu tiên vòng lặp **viết → nhận góp ý có dẫn chứng → hỏi lại → sửa → đánh giá lại**. Người học tự luyện với AI mà không cần giảng viên trực tuyến. Chấm giảng viên là dịch vụ tùy chọn, theo lượt lẻ hoặc quyền lợi trong khóa.

Ba vai trò đăng nhập: learner, teacher, admin. Khách là trạng thái chưa đăng nhập; AI là hệ thống bên ngoài. Người học miễn phí, người mua lượt và người mua khóa vẫn cùng một vai trò, có các entitlement khác nhau.

Giới hạn đồ án: một loại lượt lẻ, một khóa Task 2 mẫu, một nhóm của khóa, bốn bài theo tuần, đơn chờ admin đối soát giao dịch ngoài web. Không cần microservices, Kubernetes, ví tiền, giỏ hàng, livestream, chat nhóm, vector database, RAG hay fine-tuning trong MVP.

## 2. Thành phần đang chạy

| Thành phần | Vị trí | Trách nhiệm |
| --- | --- | --- |
| React, TypeScript, Vite, HashRouter | `frontend/src/app`, `features`, `shared` | Trang công khai, các không gian theo vai trò, HTTP cùng origin và nhận SSE. Form và editor chứa trạng thái tương tác trong bộ nhớ. |
| NestJS modular monolith | `backend/src` | Xác thực, kiểm quyền theo tài nguyên, xử lý nghiệp vụ phía server. |
| Prisma và MySQL 8.4 | `backend/prisma/mysql` | Lược đồ quan hệ, khóa ngoại, ràng buộc unique, migration có lịch sử và transaction. |
| Worker AI trong tiến trình API | `backend/src/ai` | Nhận job đã lưu, chạy từng giai đoạn có thời hạn giữ job, tiếp tục sau khởi động lại. Biến môi trường cấu hình model và nhà cung cấp. |
| Tác vụ chốt bài thi | `backend/src/writing/essays.service.ts` | Đối chiếu hạn trên server; quét phiên quá hạn và kiểm lại ngay khi đọc, lưu hoặc chốt bài. |
| SMTP | `backend/src/auth` | Gửi liên kết đặt lại mật khẩu một lần; lưu hash token và hạn dùng. |
| Môi trường local | `compose.yaml`, `scripts/` | MySQL dùng volume riêng. Dịch vụ PostgreSQL cũ được giữ để quay lại dữ liệu trước chuyển đổi. Vite và API chạy qua Node trên Windows. |

Lockfile ở cả frontend và backend. Khóa AI và thông tin xác thực database, SMTP nằm phía server.

## 3. Kiến trúc tổng thể

```mermaid
flowchart TB
  U["Người học · Giảng viên · Admin"] --> WEB["React SPA"]
  WEB -->|"HTTPS REST"| API["NestJS API · Phân quyền"]
  API --> DB[("MySQL")]
  DB --> ASSET["Phiên bản đề lưu hình hoặc URL cùng dữ liệu đối chiếu"]
  DB --> WORKER["Worker đánh giá · Cùng codebase"]
  WORKER --> LLM["Dịch vụ LLM"]
  WORKER --> DB
  API -->|"SSE: tiến độ và phản hồi"| WEB
```

Một backend chia module, một database. Worker chạy cùng tiến trình API, đọc các job đã ghi vào MySQL. HTTP tạo job và kết thúc trước khi worker xử lý xong. Chưa cần Redis. Nếu phát triển thêm tải lớn mới cân nhắc hàng đợi chuyên dụng.

## 4. Phân lớp và module backend

Controller tiếp nhận HTTP và DTO → guard kiểm tra người dùng/quyền tài nguyên → application service thực thi use case → domain rule → repository/adapter. Controller không tự tính lượt và UI không tự cấp ghi danh.

| Module               | Trách nhiệm                                                       | Ràng buộc chính                                                                                       |
| -------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Auth / Users         | Đăng ký, đăng nhập, đăng xuất, trạng thái tài khoản, quyền Task   | Đăng ký công khai chỉ tạo learner; mật khẩu băm; cookie HttpOnly, Secure; session bị thu hồi khi khóa |
| QuestionBank         | Đề, version, nguồn, hình, dữ liệu Task 1, soạn/phản biện/xuất bản | Người duyệt khác tác giả; bài cũ ghim bản đề cũ                                                       |
| Writing              | Bản nháp, dàn ý, bài viết, phiên bản bất biến                     | Chống ghi đè nháp bằng revision; nộp lặp trả bản đã tạo                                               |
| Assessment           | Đầu vào, định kỳ, timed session                                   | Hạn do server quản lý; AI bị chặn khi phiên chưa kết thúc                                             |
| AI                   | Chấm hai giai đoạn, chat, góp ý đoạn, kiểm schema, job            | Không tự tạo band toàn bài từ đoạn; Stage 2 không đổi Stage 1                                         |
| Courses / Groups     | Khóa, nhóm, ghi danh, bài tuần, biên nhận nộp                     | Bài nhóm độc lập yêu cầu chấm; ngoài nhóm không đọc bài nhóm                                          |
| Orders / Credits     | Sản phẩm, đơn đối soát, quyền lợi, sổ lượt                      | Cấp theo mã đơn một lần; mỗi nguồn lượt có thời hạn/phạm vi                                           |
| TeacherReviews       | Chuyển Task, nhận bài, chấm, công bố, điều phối                   | Một yêu cầu ghim một version; bốn điểm + dẫn chứng + gợi ý                                            |
| Progress             | Lịch sử, lỗi lặp, mốc độc lập, mục tiêu                           | Không trộn Task, nguồn điểm, bài có trợ giúp và bài kiểm tra                                          |
| Support / Operations | Báo lỗi, cấu hình AI, audit log, thống kê                         | Log không chứa toàn bài/khóa bí mật; admin không sửa điểm chuyên môn                                  |

Guard vai trò chỉ là bước đầu. API phải kiểm ownership, enrollment, assigned teacher, Task scope và trạng thái tài nguyên trên mỗi yêu cầu. Ẩn nút ở frontend không đủ phân quyền.

## 5. Mô hình dữ liệu

Lược đồ Prisma chia theo module. `auth.prisma` chứa tài khoản, session, token khôi phục, quyền theo Task và nhật ký. `writing.prisma` chứa đề, bản đề, lần làm, nháp, version, sở thích và phiên kiểm tra. `ai.prisma` chứa hội thoại, job, phiên bản cấu hình, danh mục và lịch sử biên tập. `commerce.prisma` chứa sản phẩm, nhóm, ghi danh, đơn, sổ lượt, bài tuần, yêu cầu chấm, đánh giá của giảng viên và phiếu hỗ trợ. Một khóa Task 2 hiện dùng một nhóm, sản phẩm khóa tham chiếu nhóm đó.

```mermaid
erDiagram
  USER ||--o{ ESSAY : owns
  ESSAY ||--o{ ESSAY_VERSION : contains
  QUESTION_VERSION ||--o{ ESSAY_VERSION : referenced_by
  ESSAY_VERSION ||--o{ AI_JOB : evaluated_by
  ESSAY_VERSION ||--o{ REVIEW_REQUEST : submitted_for
  REVIEW_REQUEST ||--o| TEACHER_EVALUATION : returns
  CREDIT_GRANT ||--o{ CREDIT_LEDGER : changes
  REVIEW_REQUEST ||--o{ CREDIT_LEDGER : debit_or_refund
  USER ||--o{ ORDER : creates
  ORDER ||--o{ CREDIT_GRANT : grants
  ORDER ||--o| ENROLLMENT : activates
  COURSE ||--o{ ENROLLMENT : contains
  PRODUCT }o--o| COURSE_GROUP : opens
  COURSE_GROUP ||--o{ ASSIGNMENT : schedules
  ASSIGNMENT ||--o{ ASSIGNMENT_SUBMISSION : receives
  ESSAY_VERSION ||--o{ ASSIGNMENT_SUBMISSION : pins
```

- Một lần làm liên kết một phiên bản đề và một nháp. Mỗi bản nộp lưu nội dung, hash, số thứ tự, revision nguồn và phiên bản cha. API cập nhật nháp bằng revision dự kiến, trả 409 khi xung đột.
- Hội thoại ghim version đã nộp hoặc ảnh chụp văn bản của revision nháp. Kết quả từng giai đoạn, model, rubric và phiên bản prompt được lưu trong job. Điểm giảng viên thuộc bản đánh giá độc lập.
- Đơn lưu bản chụp sản phẩm. Grant gắn với đơn và ghi nguồn, Task, hạn cùng số dư. Yêu cầu chấm tham chiếu grant, phiên bản bài viết và giảng viên. Biên nhận bài tuần tham chiếu phiên bản bài và ghi danh.

## 6. Luồng AI và hội thoại thời gian thực

1. Người học tự chọn đoạn hoặc gửi câu hỏi. Không gọi LLM mỗi phím gõ.
2. Backend kiểm tra chủ bài, chế độ luyện, quyền đề, phiên bản và giới hạn gọi.
3. Tạo job/context; chỉ đưa đề, nguồn Task 1, đoạn/bản viết, lịch sử liên quan và cấu hình hợp lệ vào prompt. Nội dung bài là dữ liệu không đáng tin, không là lệnh thay chính sách.
4. Trả jobId; SSE trả sự kiện queued, processing, delta và completed/error. Khi ngắt kết nối, client lấy trạng thái persisted qua GET; không khởi tạo job mới một cách mù quáng.
5. Với chấm toàn bài: Stage 1 ước lượng TA/TR, CC, LR, GRA; server validate schema, miền điểm và dẫn chứng. Stage 2 giải thích dựa trên Stage 1; không được sửa điểm.
6. Nếu Stage 2 lỗi, vẫn giữ Stage 1 hợp lệ và chỉ cho retry phần giải thích. Nếu thiếu hình nguồn Task 1, không kết luận đầy đủ về số liệu/band toàn bài.
7. Kết quả luôn gắn version; kết quả V1 đến sau lúc người dùng sửa V2 không được đánh dấu V2.

Mục tiêu p95 của thiết kế là 15 giây cho góp ý ngắn và 90 giây cho đánh giá toàn bài. Việc đo với nhà cung cấp thật còn chờ dịch vụ và bộ bài tham chiếu. Band tổng hợp chỉ khi đủ dữ liệu đúng quy trình; không cộng gộp bài có AI hỗ trợ để kết luận năng lực độc lập.

## 7. Tính toàn vẹn lượt chấm

```mermaid
flowchart TB
  A["Xác nhận Task, version, nguồn lượt"] --> B{"Đã có idempotency key?"}
  B -->|Có| C["Trả lại kết quả cũ"]
  B -->|Chưa| D["Bắt đầu transaction · Khóa grant"]
  D --> E{"Đủ lượt, đúng Task, còn hạn?"}
  E -->|Không| F["Rollback · Báo lý do"]
  E -->|Có| G["Tạo review + debit ledger + trừ 1"]
  G --> H["Commit · Trả mã yêu cầu"]
```

Trong cùng transaction: kiểm số dư/hiệu lực, cập nhật có điều kiện `remaining > 0`, tạo ledger và yêu cầu. Ràng buộc unique theo idempotency key và nghiệp vụ; xử lý race bằng constraint/row lock, không chỉ disable nút. Khi hai request khác nhau tranh một lượt, tối đa một request thành công.

Hủy do hệ thống: chỉ trạng thái waiting/marking; cập nhật cancelled và tạo refund unique trong transaction. Lặp hủy trả kết quả cũ. Đổi giảng viên không trừ thêm. Đã trả bài không tự hoàn.

Quy tắc hiện tại khi hoàn vào lượt khóa đã hết hạn: ghi lại lượt về nguồn cũ nhưng không mở lại quyền sử dụng. Trước khi triển khai bán thật, cần chốt riêng với người dùng chính sách bù quyền cho trường hợp hệ thống hủy sau hạn (ví dụ lượt thay thế chỉ dùng cho bản cũ). Không tự chuyển thành lượt lẻ không hạn vì sẽ mở thêm quyền ngoài gói.

## 8. Trạng thái nghiệp vụ

- Review: waiting → marking → returned; waiting/marking → cancelled + refund. Hiển thị hạn dự kiến; quá hạn không tự thành returned.
- Order: pending → confirmed hoặc rejected. Admin lưu quyết định, lý do và tham chiếu giao dịch. Quyết định xác nhận lặp không cấp thêm quyền. Đơn chứa một sản phẩm, không giỏ hàng.
- QuestionVersion: draft → review → approved → published; phản biện không đạt trả draft với lý do. Ẩn bản đã dùng chỉ ngăn bài làm mới, không xóa lịch sử.
- Course: quyền active theo thời gian ghi danh; hết hạn khóa đề/bài mới và sử dụng lượt khóa. Yêu cầu chấm đã nhận vẫn hoàn tất, bài và nhận xét vẫn đọc được.
- AssignmentSubmission: riêng biệt ReviewRequest, không phát sinh debit.

## 9. Chạy và kiểm chứng

Ứng dụng local dùng Vite ở `localhost:5173`, proxy `/api` đến NestJS ở cổng 3001. Container MySQL mặc định chỉ mở trên loopback tại cổng 53306. Tạo môi trường, chạy migration an toàn, nạp học liệu, tạo admin và khởi động hai tiến trình theo [README](../README.md). `writepath_test` là database dành cho test tích hợp. Học liệu được nạp riêng khỏi tài khoản, thành tích và quyền lợi.

Các ca đã thực thi và giới hạn dịch vụ bên ngoài được ghi trong [biên bản kiểm thử](KIEM_THU.md). Bảng [US01–US37](PHAM_VI_GIAO_DIEN.md) liên kết từng story với UI, API, dữ liệu và ca kiểm tra.
