# Kiến trúc hệ thống WritePath

**Phiên bản 1.0 — 18/11/2026.** Đây là thiết kế cho toàn hệ thống; repository hiện thực frontend giai đoạn đầu. Không coi thiết kế backend là backend đã hoàn thành.

## 1. Mục tiêu và phạm vi

Nền tảng web luyện IELTS Academic Writing Task 1 và Task 2, ưu tiên vòng lặp **viết → nhận góp ý có dẫn chứng → hỏi lại → sửa → đánh giá lại**. Người học tự luyện với AI mà không cần giảng viên trực tuyến. Chấm giảng viên là dịch vụ tùy chọn, theo lượt lẻ hoặc quyền lợi trong khóa.

Ba vai trò đăng nhập: learner, teacher, admin. Khách là trạng thái chưa đăng nhập; AI là hệ thống bên ngoài. Người học miễn phí, người mua lượt và người mua khóa vẫn cùng một vai trò, có các entitlement khác nhau.

Giới hạn đồ án: một loại lượt lẻ, một khóa Task 2 mẫu, một nhóm của khóa, bốn bài theo tuần, thanh toán mô phỏng. Không cần microservices, Kubernetes, ví tiền, giỏ hàng, livestream, chat nhóm, vector database, RAG hay fine-tuning trong MVP.

## 2. Quyết định công nghệ

| Thành phần           | Công nghệ chọn                                                      | Lý do / phạm vi                                                                                                     |
| -------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Frontend             | React + TypeScript + Vite                                           | SPA tương tác nhiều, có kiểu dữ liệu, build độc lập; dùng chung TypeScript với backend                              |
| Routing              | React Router                                                        | Chia màn hình người học, giảng viên, admin; demo dùng hash, production có thể dùng history khi host hỗ trợ fallback |
| Giao diện            | CSS theo token và component, Lucide icons                           | Giảm phụ thuộc; responsive; dễ chỉnh theo đồ án                                                                     |
| State hiện tại       | React Context + LocalStorage adapter                                | Thử nghiệp vụ và giao diện trước khi có API; không phải cơ chế bảo mật                                              |
| State sau tích hợp   | HTTP service + TanStack Query khi cần                               | Cache/refetch dữ liệu server; không đưa các quyết định nghiệp vụ vào client                                         |
| Backend dự kiến      | NestJS + TypeScript, modular monolith                               | Một ứng dụng backend chia module; DI, validation, guards; ít công vận hành hơn hệ phân tán                          |
| Database             | PostgreSQL                                                          | Quan hệ rõ, transaction, khóa và ràng buộc unique cho đơn/lượt/phiên bản                                            |
| ORM                  | Prisma, phiên bản cố định khi khởi tạo backend                      | Schema, migration; không phụ thuộc API của phiên bản chưa cài                                                       |
| AI                   | LLM API qua adapter server                                          | Chọn nhà cung cấp/mô hình sau khi kiểm thử bộ bài tham chiếu; không khóa thiết kế vào một model                     |
| Phản hồi trong phiên | REST để gửi yêu cầu + SSE để nhận tiến độ/đoạn trả lời              | Hội thoại không đòi hỏi WebSocket hai chiều liên tục; SSE đủ cho dữ liệu server đẩy về                              |
| Hình đề Task 1       | Volume có backup khi chạy local; object storage khi triển khai thật | Lưu file và metadata, dữ liệu đối chiếu có cấu trúc; không nhét ảnh vào bảng bài viết                               |
| Kiểm thử             | Node test hiện tại; Vitest/React Testing Library và E2E sau         | Tập trung ràng buộc quan trọng; không viết test chỉ để lặp lại markup                                               |
| Vận hành đầy đủ      | Docker Compose: reverse proxy + API + worker + PostgreSQL           | Chạy một máy cho demo bảo vệ; worker dùng cùng codebase backend                                                     |

Các package frontend thực tế được khóa bằng lockfile. Không đưa API key vào biến `VITE_*` hay bundle trình duyệt. Chọn phiên bản backend theo môi trường lúc triển khai, dùng lockfile và migration trong Git.

Nguồn công nghệ chính thức: [React — Build from scratch](https://react.dev/learn/build-a-react-app-from-scratch), [Vite — Getting started](https://vite.dev/guide/), [NestJS — SSE](https://docs.nestjs.com/techniques/server-sent-events), [Prisma — PostgreSQL](https://docs.prisma.io/docs/orm/core-concepts/supported-databases/postgresql). Lựa chọn trên là quyết định thiết kế cho đồ án, không phải tuyên bố đây là phương án duy nhất.

## 3. Kiến trúc tổng thể

```mermaid
flowchart TB
  U["Người học · Giảng viên · Admin"] --> WEB["React SPA"]
  WEB -->|"HTTPS REST"| API["NestJS API · Phân quyền"]
  API --> DB[("PostgreSQL")]
  API --> FILE["Kho hình đề Task 1"]
  DB --> WORKER["Worker đánh giá · Cùng codebase"]
  WORKER --> LLM["Dịch vụ LLM"]
  WORKER --> DB
  API -->|"SSE: tiến độ và phản hồi"| WEB
```

Một backend chia module, một database; worker chỉ tách tiến trình để tác vụ AI dài không giữ request và có khả năng khôi phục. Giai đoạn nhỏ có thể chạy worker cùng ứng dụng; job vẫn được ghi database trước khi thực thi. Chưa cần Redis. Nếu phát triển thêm tải lớn mới cân nhắc hàng đợi chuyên dụng.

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
| Orders / Credits     | Sản phẩm, đơn mô phỏng, entitlement, sổ lượt                      | Cấp theo mã đơn một lần; mỗi nguồn lượt có thời hạn/phạm vi                                           |
| TeacherReviews       | Chuyển Task, nhận bài, chấm, công bố, điều phối                   | Một yêu cầu ghim một version; bốn điểm + dẫn chứng + gợi ý                                            |
| Progress             | Lịch sử, lỗi lặp, mốc độc lập, mục tiêu                           | Không trộn Task, nguồn điểm, bài có trợ giúp và bài kiểm tra                                          |
| Support / Operations | Báo lỗi, cấu hình AI, audit log, thống kê                         | Log không chứa toàn bài/khóa bí mật; admin không sửa điểm chuyên môn                                  |

Guard vai trò chỉ là bước đầu. API phải kiểm ownership, enrollment, assigned teacher, Task scope và trạng thái tài nguyên trên mỗi yêu cầu. Ẩn nút ở frontend không đủ phân quyền.

## 5. Mô hình dữ liệu cốt lõi

| Nhóm       | Bảng / thực thể                                                                   |
| ---------- | --------------------------------------------------------------------------------- |
| Danh tính  | User, Session, TeacherPermission                                                  |
| Đề         | Question, QuestionVersion, QuestionReview, Asset                                  |
| Viết       | Essay, Draft, EssayVersion, AssessmentSession, AssessmentTask                     |
| AI         | AIConfigVersion, EvaluationJob, AIEvaluation, FeedbackItem, Conversation, Message |
| Khóa       | Course, Group, Enrollment, Assignment, AssignmentSubmission                       |
| Quyền lợi  | Product, Order, CreditGrant, CreditLedger                                         |
| Giảng viên | ReviewRequest, TeacherEvaluation                                                  |
| Vận hành   | SupportTicket, AuditEvent, IdempotencyRecord                                      |

```mermaid
erDiagram
  USER ||--o{ ESSAY : owns
  ESSAY ||--o{ ESSAY_VERSION : contains
  QUESTION_VERSION ||--o{ ESSAY_VERSION : referenced_by
  ESSAY_VERSION ||--o{ AI_EVALUATION : evaluated_by
  ESSAY_VERSION ||--o{ REVIEW_REQUEST : submitted_for
  REVIEW_REQUEST ||--o| TEACHER_EVALUATION : returns
  CREDIT_GRANT ||--o{ CREDIT_LEDGER : changes
  REVIEW_REQUEST ||--o{ CREDIT_LEDGER : debit_or_refund
  USER ||--o{ ORDER : creates
  ORDER ||--o{ CREDIT_GRANT : grants
  ORDER ||--o| ENROLLMENT : activates
  COURSE ||--o{ ENROLLMENT : contains
  COURSE ||--|| GROUP : has
  GROUP ||--o{ ASSIGNMENT : schedules
  ASSIGNMENT ||--o{ ASSIGNMENT_SUBMISSION : receives
  ESSAY_VERSION ||--o{ ASSIGNMENT_SUBMISSION : pins
```

Các trường cần chú ý:

- `EssayVersion`: essayId, questionVersionId, parentVersionId, versionNo, content, mode, submittedAt, contentHash. Nội dung đã nộp không bị ghi đè.
- `Draft`: content, outline, revision, savedAt. Gửi revision cũ trả 409 để người học quyết định, không âm thầm mất dữ liệu.
- `AIEvaluation`: essayVersionId, aiConfigVersionId, stage1Status, stage2Status, bốn scores, evidence, error codes. Lỗi hệ thống không thành điểm 0.
- `Conversation`: contextType, essayVersionId hoặc draftRevisionId, selectedText/range. Khi đổi bản phải đổi ngữ cảnh.
- `CreditGrant`: ownerId, sourceOrderId, sourceType, taskScope, issued, remaining, expiresAt; quyền khóa không suy ra chỉ từ số dư.
- `CreditLedger`: grantId, requestId/orderId, delta, reason, createdAt; unique key ngăn debit/refund lặp.
- `Order`: productId + snapshot quyền lợi tại lúc mua. Đổi cấu hình sản phẩm không thay quyền đã mua.
- `ReviewRequest`: learnerId, versionId, creditGrantId, assignedTeacherId, status, dueAt, cancelledReason. Điểm AI và giảng viên nằm ở bảng riêng.

## 6. Luồng AI và hội thoại thời gian thực

1. Người học tự chọn đoạn hoặc gửi câu hỏi. Không gọi LLM mỗi phím gõ.
2. Backend kiểm tra chủ bài, chế độ luyện, quyền đề, phiên bản và giới hạn gọi.
3. Tạo job/context; chỉ đưa đề, nguồn Task 1, đoạn/bản viết, lịch sử liên quan và cấu hình hợp lệ vào prompt. Nội dung bài là dữ liệu không đáng tin, không là lệnh thay chính sách.
4. Trả jobId; SSE trả sự kiện queued, processing, delta và completed/error. Khi ngắt kết nối, client lấy trạng thái persisted qua GET; không khởi tạo job mới một cách mù quáng.
5. Với chấm toàn bài: Stage 1 ước lượng TA/TR, CC, LR, GRA; server validate schema, miền điểm và dẫn chứng. Stage 2 giải thích dựa trên Stage 1; không được sửa điểm.
6. Nếu Stage 2 lỗi, vẫn giữ Stage 1 hợp lệ và chỉ cho retry phần giải thích. Nếu thiếu hình nguồn Task 1, không kết luận đầy đủ về số liệu/band toàn bài.
7. Kết quả luôn gắn version; kết quả V1 đến sau lúc người dùng sửa V2 không được đánh dấu V2.

Mục tiêu p95 từ tài liệu: 15 giây góp ý ngắn, 90 giây đánh giá toàn bài, đo thời gian chờ riêng. Đây là mục tiêu cần kiểm thử; bản UI mô phỏng không chứng minh SLA. Band tổng hợp chỉ khi đủ dữ liệu đúng quy trình; không cộng gộp bài có AI hỗ trợ để kết luận năng lực độc lập.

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

Chính sách demo khi hoàn vào lượt khóa đã hết hạn: ghi lại lượt về nguồn cũ nhưng không mở lại quyền sử dụng. Trước khi triển khai bán thật, cần chốt riêng với người dùng chính sách bù quyền cho trường hợp hệ thống hủy sau hạn (ví dụ lượt thay thế chỉ dùng cho bản cũ). Không tự chuyển thành lượt lẻ không hạn vì sẽ mở thêm quyền ngoài gói.

## 8. Trạng thái nghiệp vụ

- Review: waiting → marking → returned; waiting/marking → cancelled + refund. Hiển thị hạn dự kiến; quá hạn không tự thành returned.
- Order: pending → success hoặc failed. Callback lặp không cấp lại. Đơn chứa một sản phẩm, không giỏ hàng.
- QuestionVersion: draft → review → approved → published; phản biện không đạt trả draft với lý do. Ẩn bản đã dùng chỉ ngăn bài làm mới, không xóa lịch sử.
- Course: quyền active theo thời gian ghi danh; hết hạn khóa đề/bài mới và sử dụng lượt khóa. Yêu cầu chấm đã nhận vẫn hoàn tất, bài và nhận xét vẫn đọc được.
- AssignmentSubmission: riêng biệt ReviewRequest, không phát sinh debit.

## 9. Triển khai

**Hiện tại:** frontend static, build bằng Vite, phục vụ `dist/`; bản xem thử riêng tư. Không có API/NestJS/PostgreSQL đang chạy. Mọi thao tác trong demo là dữ liệu cục bộ trên trình duyệt.

**Khi làm đầy đủ:** frontend static + NestJS API/worker chạy Node.js trong container + PostgreSQL + volume/object storage. Reverse proxy cùng origin định tuyến `/api`, `/events`; HTTPS; backup database và hình; tắt buffering SSE; cấu hình CORS allowlist nếu tách origin. Cookie HttpOnly và chống CSRF cho lệnh thay đổi dữ liệu; rate limit auth/AI; secrets ở môi trường server.

Không đưa backend NestJS nguyên dạng lên static hosting. Link frontend hiện tại không đại diện cho backend tương lai. Nếu dùng nền tảng Worker thì phải đánh giá lại runtime/adapter, không giả định tương thích NestJS mặc định.

## 10. Lộ trình tiếp theo

| Bước         | Sản phẩm                                  | Điều kiện hoàn thành                                                                 |
| ------------ | ----------------------------------------- | ------------------------------------------------------------------------------------ |
| 1 — hiện tại | Kiến trúc + frontend demo                 | Luồng chính có thể bấm thử; build và các quy tắc lượt cơ bản qua kiểm tra            |
| 2            | API, auth, PostgreSQL, đề và version      | Kiểm truy cập sai chủ, autosave conflict, snapshot bất biến                          |
| 3            | AI adapter, jobs, SSE, hội thoại          | Stage 1/2 tách biệt, retry, validation và version isolation                          |
| 4            | Orders, credits, groups, teacher reviews  | Kiểm đồng thời một lượt, callback lặp, expiry, refund, không trừ lượt nộp nhóm       |
| 5            | Progress, đầu vào 60 phút, bộ đánh giá AI | Đủ hai Task mới tổng hợp; so sánh đề mới độc lập; báo metric trên dữ liệu tham chiếu |
| 6            | Kiểm thử, backup, triển khai bảo vệ       | Kiểm quyền, responsive và hiệu năng theo ngưỡng; công bố giới hạn kết quả            |

Không đặt trạng thái 37 user story là Done chỉ vì đã có màn hình. Đối chiếu chi tiết tại PHAM_VI_GIAO_DIEN.md.
