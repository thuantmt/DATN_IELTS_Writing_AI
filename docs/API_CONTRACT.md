# Hợp đồng API WritePath

API local của NestJS có tiền tố `/api/v1`. SPA gọi cùng origin thông qua proxy Vite. Các đường dẫn dưới đây bắt đầu sau tiền tố. ID là chuỗi, thời điểm được trả về theo ISO 8601 UTC. Client lấy vai trò và quyền từ tài khoản hiện tại trên server.

## Phiên và định dạng dữ liệu

- JSON thành công có dạng `{"data":...,"requestId":"..."}`. JSON lỗi có `error.code`, `error.message`, tùy trường hợp có `error.fields`, và `requestId`. Dùng mã yêu cầu khi báo lỗi. SSE có định dạng riêng ở phần hội thoại.
- Đăng nhập thành công đặt hai cookie, `wp_session` HttpOnly và `wp_csrf` để client đọc. Phiên có hạn bảy ngày. Cookie dùng `SameSite=Lax`, cờ `Secure` khi dùng HTTPS. Đăng xuất, khóa tài khoản hoặc đổi mật khẩu thu hồi phiên theo nghiệp vụ.
- Mọi lệnh thay đổi dữ liệu gửi `X-WritePath-Client: web`. Khi đang có phiên, thêm `X-CSRF-Token` bằng giá trị cookie `wp_csrf`. Trình duyệt gửi cookie cùng origin. Header `Origin` phải khớp `APP_ORIGIN`. Với địa chỉ cục bộ, có thể dùng `localhost` hoặc `127.0.0.1` trên cùng giao thức và cổng. Mỗi tên máy có cookie phiên riêng.
- GET, PATCH và PUT thành công thường trả 200. POST tạo dữ liệu trả 201. Đăng nhập, đăng xuất, yêu cầu/hoàn tất đặt lại mật khẩu trả 200. Đưa việc AI vào hàng đợi hoặc thử lại trả 202.
- 400 cho dữ liệu sai, 401 khi thiếu phiên, 403 khi sai quyền hoặc CSRF, 404 khi tài nguyên bị ẩn hoặc không tồn tại. 409 cho xung đột dữ liệu, 422 khi thiếu điều kiện nghiệp vụ, 429 khi đạt giới hạn và 503 khi dịch vụ phụ thuộc chưa khả dụng. Khi provider lỗi sau phản hồi 202, GET job trả 200 với trạng thái `failed` và `errorCode`.
- Với `POST /essays/:id/versions`, `POST /conversations/:id/messages`, `POST /orders` và `POST /review-requests`, gửi header `Idempotency-Key` mới cho một thao tác mới. Thử lại sau mất kết nối dùng chính key và payload ban đầu. Cùng key với payload khác trả 409. Xác nhận đơn, hủy yêu cầu và tạo job đánh giá một bản nộp dùng định danh nghiệp vụ tương ứng.
- Danh sách kho đề và lần làm bài trả `{items,nextCursor}` trong `data`. Truyền `?cursor=...` để lấy tiếp. Các danh sách đơn, nguồn lượt, ghi danh, phiên bản chọn gửi chấm và yêu cầu chấm trả mảng, mỗi trang tối đa 50 phần tử, dùng ID cuối trang làm cursor. Kiểm tra quyền được áp dụng khi đọc từng tài nguyên.

## Tài khoản

| API | Người gọi và dữ liệu |
| --- | --- |
| POST /auth/register | Khách gửi `displayName,email,password,confirmPassword`. Tạo learner và trả hồ sơ công khai. Email chuẩn hóa phải duy nhất. |
| POST /auth/login | `email,password`. Trả ID tài khoản, thiết lập cookie. |
| GET /me | Người có phiên đọc `id,email,displayName,role,active`. |
| POST /auth/logout | Thu hồi phiên, xóa cookie, trả `{revoked:true}`. |
| POST /auth/password-reset | `email`. SMTP đã cấu hình thì gửi link có hạn 15 phút cho tài khoản phù hợp và trả thông báo chung. Thiếu SMTP trả 503. |
| POST /auth/password-reset/confirm | `token,password,confirmPassword`. Tiêu thụ token một lần, thay mật khẩu và thu hồi các phiên. |
| GET /admin/users | Admin đọc danh sách tài khoản và quyền giảng viên theo Task. |
| POST /admin/users | Admin gửi `displayName,email,password,confirmPassword`. Có thể gửi `role` là `learner` (mặc định) hoặc `teacher`. Email trùng trả 409. |
| PATCH /admin/users/:id | Admin gửi `reason` cùng một hoặc nhiều trường `displayName,email,active,role`. Chỉ cấp vai trò learner/teacher. Khóa, đổi vai trò hoặc đổi email thu hồi phiên. Đổi email hủy cả liên kết đặt lại mật khẩu cũ. Giữ ít nhất một admin hoạt động. |
| DELETE /admin/users/:id | Admin xóa tài khoản và nhận `{id}` trong `data`. Trả 409 khi tự xóa hoặc tài khoản có dữ liệu nghiệp vụ liên quan. Phiên, token khôi phục và quyền theo Task của tài khoản bị xóa cùng tài khoản. Nhật ký quản trị giữ ID gốc. |
| PUT /admin/teachers/:id/permissions | Admin gửi `task,author,review,mark` cho giảng viên hoạt động. Ba quyền là các giá trị boolean riêng. |

Ví dụ đăng nhập khi chưa có phiên. Các giá trị trong dấu ngoặc nhọn là dữ liệu thay thế cho ví dụ.

```http
POST /api/v1/auth/login
Origin: http://localhost:5173
X-WritePath-Client: web
Content-Type: application/json

{"email":"learner@example.org","password":"<password>"}
```

```json
{"data":{"id":"<learner-id>"},"requestId":"<trace-id>"}
```

Sau khi nhận cookie, gọi `GET /me` để chọn trang của learner, teacher hoặc admin. Mật khẩu sai và email chưa đăng ký đều nhận 401 với cùng thông báo.

## Kho đề, lần làm bài và tiến độ

| API | Người gọi và dữ liệu |
| --- | --- |
| GET /questions | Công khai. Lọc `task,type,topic,skill,freeOnly,search,cursor`. Mỗi bản ghi có `questionId`, `id` của bản đề xuất bản mới nhất, danh sách `skills` và `accessible`. Giá trị `skill` hợp lệ là TA, TR, CC, LR hoặc GRA. |
| GET /questions/:id | Dùng `questionId` để đọc nội dung bản đã xuất bản. Đề riêng cần ghi danh đúng nhóm còn hạn. Đề Task 1 có `imageUrl,referenceData,source,task1Reference`. |
| POST /essays | Learner gửi `{questionVersionId,mode:"practice"}`, nhận `{id}` của lần làm mới. |
| GET /essays | Danh sách lần làm của chính chủ, metadata nháp và phiên bản, cursor. |
| GET /essays/:id | Nháp, đề được ghim, danh sách phiên bản và trạng thái `writable,serverTime`. Sau hết khóa, chủ bài vẫn đọc lại được nội dung mình đã viết. |
| PATCH /essays/:id/draft | `text,outline,expectedRevision`. Ghi có điều kiện, trả nháp và revision mới. |
| POST /essays/:id/versions | `draftRevision,parentVersionId?`, kèm `Idempotency-Key`. Chốt phiên bản bất biến, trả bản nộp. |
| GET /essays/:id/versions | Các bản nộp của lần làm, mới nhất trước, kèm vấn đề có dẫn chứng nếu đã có đánh giá. |
| GET /essay-versions/:id | Chủ bài đọc một snapshot theo ID phiên bản. |
| POST /assessment-sessions | `purpose` là entry/periodic, `tasks` mặc định gồm cả hai Task. Trả session, deadline, các lần làm. Hai Task dùng chung 60 phút. |
| GET /assessment-sessions | Chính chủ đọc danh sách phiên và Task. |
| POST /assessment-sessions/:id/submit | Chốt các phần có nội dung theo nháp đã lưu. Giờ server quyết định hạn. Nộp lặp trả phiên đã kết thúc. |
| PATCH /me/preferences | `targetBand` 0–9 bước 0,5 và `feedbackLanguage` tùy chọn (vi/en). |
| GET /me/progress | Trả mục tiêu, thống kê bài/lượt, điểm theo Task, phiên và nguồn, lỗi lặp theo đề, gợi ý từ dữ liệu có dẫn chứng. Band AI tổng hợp cần kết quả đủ hai Task cùng phiên phù hợp. |

Với Task 1, `referenceData` lấy từ bản đề đã lưu. `task1Reference` trả `{status:"ready",data}` theo cấu trúc chuẩn hoặc `{status:"needs_review",issues}` khi cần bổ sung. Phiên bản chuẩn của JSON độc lập với số phiên bản của đề. Các trường chung là `schemaVersion:1`, `chartType`, `heading` và `keyFeatures` tùy chọn.

| `chartType` | Các trường theo dạng |
| --- | --- |
| `line`, `bar`, `pie` | `unit`, `labels`, `series[]` với `name` và `values` tương ứng các nhãn. |
| `table` | `columns[]` với `label` và `unit` (`null` cho cột nhãn), cùng `rows[][]` có độ dài đúng số cột. |
| `map` | `beforeLabel`, `afterLabel`, `changes[]` với `location`, `before`, `after`. Dùng `null` ở một phía khi đặc điểm được thêm hoặc bỏ. |
| `process` | `steps[]` theo thứ tự trong hình. |

Ví dụ lưu nháp kèm cookie phiên hiện tại.

```http
PATCH /api/v1/essays/<essay-id>/draft
X-WritePath-Client: web
X-CSRF-Token: <wp_csrf>
Content-Type: application/json

{"text":"Frequent buses improve access to work.","outline":"Cost and frequency","expectedRevision":0}
```

```json
{"data":{"essayId":"<essay-id>","text":"Frequent buses improve access to work.","outline":"Cost and frequency","revision":1,"savedAt":"2026-11-25T01:00:00.000Z"},"requestId":"<trace-id>"}
```

Gửi lại revision 0 sau lần lưu này trả 409. Giữ văn bản cục bộ chưa lưu để người học đối chiếu với `GET /essays/:id` trước khi chọn cách lưu tiếp.

```json
{"error":{"code":"CONFLICT","message":"Bản nháp đã thay đổi ở tab khác."},"requestId":"<trace-id>"}
```

## AI, hội thoại và SSE

| API | Người gọi và dữ liệu |
| --- | --- |
| POST /conversations | Chủ bài gửi `essayId` và đúng một trong `draftRevision` hoặc `essayVersionId`. Gắn hội thoại với snapshot nội dung. |
| GET /conversations | Query cùng ngữ cảnh như trên. Trả metadata và `jobs` gồm các lượt hỏi đáp đã lưu. |
| GET /essays/:id/conversations | Danh sách ngữ cảnh đã có lượt hỏi, dùng để xem lại hội thoại cũ. |
| POST /conversations/:id/messages | `text,selectedText?,selectedRange?:{start,end},draftRevision?` và `Idempotency-Key`. Nháp cần revision hiện tại. Nếu có vị trí, đoạn trích phải khớp chính xác snapshot. Vị trí tính theo UTF-16, `end` không bao gồm ký tự ở cuối mốc. Trả `{jobId,essayVersionId,conversationId}`. |
| POST /ai/evaluations | `essayVersionId`. Tạo hoặc lấy job của bản đã nộp. Thiếu dữ liệu nguồn Task 1 trả 422. |
| GET /ai/evaluations | Query `essayVersionId`. Trả trạng thái/kết quả đã lưu, hoặc `null` khi chưa có job. |
| GET /ai/jobs/:id | Chủ job đọc trạng thái, giai đoạn, phần trả lời/điểm, mã lỗi, thông tin model, rubric và phiên bản prompt. |
| GET /ai/jobs/:id/events | EventSource cùng origin. Stream trạng thái tới khi hoàn thành, lỗi, mất kết nối hoặc phiên bị thu hồi. |
| POST /ai/jobs/:id/retry | `{failedStage:"chat"\|"scoring"\|"explanation"}`. Chỉ thử lại giai đoạn đang lỗi. Trả 202 và cùng jobId. |

Trong bài kiểm tra chưa nộp, server từ chối góp ý và chat. Khi luyện, mỗi câu hỏi gắn đúng revision hoặc phiên bản đã nộp. Người học mở ngữ cảnh cũ để xem lại kết quả đến muộn. Hạn mức theo tài khoản áp dụng khi tạo yêu cầu mới.

Giai đoạn scoring trả `scoring.criteria` gồm TA (Task 1) hoặc TR (Task 2), cùng CC, LR và GRA. Mỗi mục có `criterion,score,evidence,reason`. Giai đoạn explanation trả `summary` và `priorities[]` gồm `code,evidence,suggestion`. Nếu giai đoạn giải thích lỗi, job trả `status:"failed",stage:"explanation"` và giữ phần scoring đã hợp lệ.

Mục có vị trí xác định trên bản nộp kèm `evidenceAnchor: {versionId,start,end}`. Đây là chỉ số UTF-16 tính từ 0, với `end` nằm ngay sau đoạn trích. Backend lưu vị trí khi AI chọn mã đoạn hợp lệ hoặc khi câu trích khớp duy nhất. Kết quả đã lưu chỉ có `evidence` vẫn đọc được. Giao diện chỉ tô sáng kết quả cũ khi tìm thấy một vị trí khớp chính xác trên bản đã chấm.

Job hội thoại lưu `selectedRange: {start,end,contextKey}` nếu yêu cầu có vị trí đã được xác thực. Job, lịch sử hội thoại và sự kiện SSE cùng trả trường này. `contextKey` do server lấy từ hội thoại (`d:<revision>` hoặc `v:<versionId>`). Tin nhắn cũ và câu hỏi không chọn đoạn có `selectedRange: null`.

SSE phát snapshot JSON của job với `event` là `progress`, `delta`, `stage_completed`, `completed` hoặc `failed`. `delta` mang `partialAnswer` tích lũy để client thay thế nội dung đang hiển thị. ID sự kiện kết hợp `updatedAt`, stage và status. Client lọc đúng job/context, đọc lại GET job khi mất SSE. Ví dụ bên dưới lược bớt trường của snapshot.

```text
id: 2026-11-25T01:01:00.000Z:chat:completed
event: completed
data: {"id":"<job-id>","conversationId":"<conversation-id>","kind":"chat","stage":"chat","status":"completed","answer":"Explain how the bus frequency affects commuters."}
```

## Biên soạn, phản biện, xuất bản và cấu hình

| API | Người gọi và dữ liệu |
| --- | --- |
| GET /editorial | Giảng viên/admin xem các phiên bản, nhiệm vụ, quyền và tác giả trong phạm vi phụ trách. Mỗi đề Task 1 kèm kết quả kiểm tra `task1Reference`. |
| POST /editorial/assignments | Admin gửi `authorId,task,brief,dueAt`. Tác giả phải có quyền soạn Task đó. |
| POST /questions | Giảng viên có quyền soạn gửi `task,title,type,topic,prompt,source,rights,premium` và có thể thêm `skills` (mảng tiêu chí, TA thuộc Task 1, TR thuộc Task 2). Task 1 cần `imageUrl,referenceData`. Có thể truyền `assignmentId` hoặc `parentVersionId` khi tạo bản tiếp theo. |
| PATCH /question-versions/:id | Tác giả cập nhật đầy đủ thông tin bản nháp của mình. |
| POST /question-versions/:id/submit-review | Tác giả gửi nháp để phản biện. |
| POST /question-versions/:id/review | Người phản biện khác tác giả gửi `verdict` (approve/return) và `rationale`. |
| POST /question-versions/:id/publish | Admin gửi `rightsConfirmed:true,reason` để xuất bản bản đã được phản biện độc lập. |
| GET /editorial/taxonomy | Teacher/admin đọc mã, tên hiển thị, trạng thái của danh mục. |
| POST /admin/taxonomy | Admin gửi `kind` (topic/type/issue), `code,label`. Trùng mã trong cùng loại trả 409. |
| PATCH /admin/taxonomy/:id | Admin đổi `label` và/hoặc `active`. Ngừng mã giữ lại lịch sử đã dùng. |
| GET /admin/ai-configs | Admin đọc trạng thái đã cấu hình kết nối và danh sách phiên bản. |
| POST /admin/ai-configs | Admin tạo phiên bản bằng `label,model,instructions`. |
| POST /admin/ai-configs/:id/test | Admin gửi `questionVersionId,text` của bài tham chiếu. Backend chạy cả hai giai đoạn với model được chọn và kiểm tra kết quả trước khi đánh dấu đã thử. |
| POST /admin/ai-configs/:id/activate | Admin kích hoạt bản đã thử thành công. Job mới chụp cấu hình tại lúc tạo. |

## Đơn, lượt, khóa, chấm và hỗ trợ

| Nhóm | API |
| --- | --- |
| Sản phẩm và đối soát | GET /products, POST /orders, GET /orders, POST /admin/orders/:id/decision, PUT /admin/products/:id |
| Quyền lợi và giảng viên | GET /me/credits, GET /me/enrollments, GET /admin/markers |
| Nhóm và bài tuần | GET /teacher/groups, GET /teacher/assignment-questions, GET /groups/:id/assignments, POST /groups/:id/assignments, POST /assignments/:id/start, POST /assignments/:id/submissions |
| Yêu cầu chấm | GET /me/review-versions, POST /review-requests, GET /review-requests, GET /review-requests/:id |
| Nhận, chấm và trả bài | POST /review-requests/:id/claim, PUT /review-requests/:id/evaluation-draft, POST /review-requests/:id/publish |
| Điều phối | POST /review-requests/:id/reassign, POST /review-requests/:id/cancel |
| Hỗ trợ và vận hành | GET /support-context, POST /support-tickets, GET /support-tickets, GET /support-tickets/:id/attachment, POST /admin/support-tickets/:id/resolve, GET /admin/metrics |

Người đã đăng nhập dùng `GET /support-context` để chọn đề được phép xem hoặc job AI gần đây của mình. Tạo phiếu bằng `{text,questionId?,jobId?,attachment?}`. Nếu đính kèm ảnh, `attachment` chứa `name,mime,data`, trong đó `data` là base64 của tệp PNG/JPEG tối đa 256 KiB. Người gửi và admin có thể tải ảnh bằng `GET /support-tickets/:id/attachment`. Endpoint này trả dữ liệu nhị phân với `Content-Disposition: attachment`. Khi admin xử lý phiếu, server ghi người xử lý và thời điểm. Tạo phiếu và tải ảnh không dùng lượt chấm.

Ví dụ gửi một bản nộp cho giảng viên bằng nguồn lượt còn hiệu lực, với cookie phiên hiện tại.

```http
POST /api/v1/review-requests
X-WritePath-Client: web
X-CSRF-Token: <wp_csrf>
Idempotency-Key: <key-for-this-submission>
Content-Type: application/json

{"essayVersionId":"<version-id>","creditGrantId":"<grant-id>"}
```

HTTP 201 trả bản ghi yêu cầu. Ví dụ dưới đây liệt kê các trường cần cho màn hình xác nhận.

```json
{"data":{"id":"<review-id>","essayVersionId":"<version-id>","creditGrantId":"<grant-id>","assignedTeacherId":"<teacher-id>","task":"Task 2","status":"waiting","dueAt":"2026-11-27T01:00:00.000Z"},"requestId":"<trace-id>"}
```

Đọc lại `GET /me/credits` để hiển thị số dư sau commit. Đơn theo chu trình pending → confirmed/rejected khi admin đối soát. Nộp bài tuần tạo biên nhận riêng. Điểm giảng viên được lưu và công bố riêng với band AI ước lượng. Chi tiết payload, quyền, giao dịch và các trạng thái của nhóm endpoint này nằm trong [hợp đồng khóa học và chấm bài](COMMERCE_API.md).


Hai thao tác bổ trợ là `POST /groups/:id/exercises` dành cho giảng viên phụ trách và `POST /group-exercises/:id/answer` dành cho người nhận. Xem [quyền và dữ liệu gửi](COMMERCE_API.md). API `GET /admin/metrics` trả thêm `aiUsage` với số token thực nhận, số lần có số liệu và tổng chi phí theo tiền tệ khi provider cung cấp.
