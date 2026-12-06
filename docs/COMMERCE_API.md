# Khóa học, đối soát và chấm bài

Các đường dẫn dưới đây nối sau `/api/v1`. Dùng cookie phiên và quy ước CSRF trong API_CONTRACT. Lệnh tạo đơn và gửi giảng viên nhận header `Idempotency-Key`. Client giữ cùng key khi thử lại một thao tác sau mất kết nối. Dùng lại key với payload khác trả 409.

## Đối soát ngoài website

| API | Người thao tác và kết quả |
| --- | --- |
| GET /products | Khách xem quyền lợi đã công bố, số lượt, thời hạn và nhóm. |
| POST /orders | Learner gửi `{productId}`. Server lưu bản chụp quyền lợi và trạng thái pending. Giá trị cấp quyền do server lấy từ sản phẩm. |
| GET /orders | Người học xem đơn của mình. Admin xem đơn cần xử lý cùng lịch sử đối soát. |
| POST /admin/orders/:id/decision | Admin cung cấp status (confirmed hoặc rejected), reason, reference tùy chọn. Khi xác nhận, một transaction ghi quyết định, cấp grant và ledger, tạo enrollment nếu là khóa. Quyết định lặp cùng nội dung trả lại kết quả ban đầu. |
| GET /me/credits, GET /me/enrollments | Đọc nguồn lượt và ghi danh của chính chủ. Lượt lẻ không hết hạn; lượt khóa chỉ dùng cho Task 2 và hết hiệu lực cùng ghi danh. |
| GET /admin/markers, PUT /admin/products/:id | Admin cấu hình giảng viên phụ trách nhóm trong danh sách có quyền chấm Task 2; nhận credits (1–10) và durationDays (28–90) cho các đơn mới. teacherId có thể để trống khi chưa phân công. |

Khóa Writing Foundation có nhóm WF-01, bốn bài tuần. Cấu hình ban đầu là 28 ngày, hai lượt chấm. Người học mở **Khóa luyện & lượt chấm**, đặt sản phẩm và giữ mã đơn. Admin mở **Tổng quan hệ thống**, kiểm tra giao dịch bên ngoài, nhập lý do rồi xác nhận hoặc từ chối. Kết quả và mã tham chiếu xuất hiện trong lịch sử đơn. Website không thu tiền trực tuyến.

## Bài tuần và tiến độ nhóm

| API | Quyền và dữ liệu |
| --- | --- |
| GET /teacher/groups | Các nhóm giảng viên đăng nhập đang phụ trách. Admin phân công nhóm ở **Sản phẩm & cấu hình**. |
| GET /groups/:id/assignments | Học viên đọc tiến độ của mình. Giảng viên phụ trách đọc tiến độ các thành viên qua biên nhận. |
| GET /teacher/assignment-questions | Danh sách các bản đề Task 2 đã xuất bản để chọn giao bài. |
| POST /groups/:id/assignments | Giảng viên phụ trách nhóm còn ghi danh hoạt động cung cấp week (1–4), title, questionVersionId, mode, opensAt và dueAt. Nếu đã có biên nhận thì giữ nguyên bản đề và chế độ. |
| POST /assignments/:id/start | Thành viên còn hạn mở đúng bản đề, chế độ và thời gian. Trả `{id}` của lần làm mới. Bài kiểm tra tuần có tối đa 40 phút, giới hạn bởi hạn nộp. |
| POST /assignments/:id/submissions | Thành viên gửi `{essayVersionId}` đúng phiên bản đề và chế độ trong thời gian cho phép. Một biên nhận cho mỗi bài tuần và ghi danh. Gửi lại cùng bản trả cùng biên nhận. |

Nếu chưa có lịch do giảng viên công bố, hạn mặc định của tuần N là ngày ghi danh cộng N × 7 ngày và không muộn hơn ngày hết khóa. Nộp bài tuần không ghi sổ lượt hoặc tạo yêu cầu chấm. Giảng viên theo dõi tiến độ nhóm không có quyền mở bài tự luyện riêng.

## Một lượt cho một phiên bản của một Task

| API | Ý nghĩa |
| --- | --- |
| GET /me/review-versions | Các phiên bản đã nộp của learner với đề, Task và số phiên bản để chọn. |
| POST /review-requests | Learner gửi `{essayVersionId,creditGrantId}`. Trong cùng transaction, kiểm quyền sở hữu, Task, hạn nguồn lượt, giảng viên phù hợp, trừ có điều kiện, tạo yêu cầu và ghi ledger. Dự kiến trả trong 48 giờ. Khi chưa có người chấm hoặc không còn lượt, trả lỗi và giữ nguyên dữ liệu. |
| GET /review-requests | Learner thấy bài đã gửi, teacher thấy bài được phân công và có quyền đúng Task, admin thấy dữ liệu điều phối. Danh sách không chứa toàn văn bài. |
| GET /review-requests/:id | Chính chủ hoặc đúng người chấm có quyền Task. Cho learner đọc đánh giá khi đã công bố. |
| POST /review-requests/:id/claim | Giảng viên nhận bài đang chờ. |
| PUT /review-requests/:id/evaluation-draft | Nhận `{scores:[TA hoặc TR,CC,LR,GRA],evidence,note,suggestion}`. Bốn điểm 0–9 theo bước 0,5. Dẫn chứng nằm nguyên văn trong phiên bản đã gửi. |
| POST /review-requests/:id/publish | Giảng viên đã lưu nháp chấm công bố đánh giá, ghi thời điểm trả và khóa chỉnh sửa. Yêu cầu đã nhận vẫn hoàn tất sau khi khóa hết hạn. |
| POST /review-requests/:id/reassign | Admin gửi teacherId và reason. Kiểm quyền đánh giá đúng Task, giữ nguyên ID và nguồn lượt, trả bài về trạng thái chờ; người mới chấm lại nháp chưa công bố. |
| POST /review-requests/:id/cancel | Admin gửi reason. Chỉ hủy yêu cầu đang chờ hoặc đang chấm. Ghi trạng thái, lý do, người xử lý và hoàn đúng một lượt vào nguồn cũ trong một transaction. Hết hạn nguồn khóa vẫn giữ nguyên hạn. |
| GET /admin/metrics | Số liệu tổng hợp từ database, gồm báo lỗi, đơn, yêu cầu và tình trạng xử lý AI. |
| POST /support-tickets, GET /support-tickets | Tạo phiếu bằng `{text}`, xem phiếu của mình. Admin xem danh sách xử lý. |
| POST /admin/support-tickets/:id/resolve | Admin đánh dấu phiếu đã xử lý. Báo lỗi không phát sinh giao dịch lượt. |

Ví dụ learner gửi phiên bản `version-id` bằng nguồn `grant-id`:

```http
POST /api/v1/review-requests
Content-Type: application/json
Idempotency-Key: client-generated-unique-key
X-WritePath-Client: web
X-CSRF-Token: <csrf-cookie-value>
Cookie: <session-and-csrf-cookies>

{"essayVersionId":"version-id","creditGrantId":"grant-id"}
```

HTTP 201 trả `data.id`, `data.status` (waiting), `data.essayVersionId`, `data.creditGrantId`, `data.assignedTeacherId`, `data.dueAt` cùng requestId. Client đọc lại `GET /me/credits` sau xác nhận để hiển thị số dư đã ghi. Thiếu số dư hiệu lực trả 409. Với lượt khóa, giảng viên nhóm không đủ điều kiện chấm trả 422 và giữ nguyên lượt.

Yêu cầu lượt lẻ vào hàng chờ với `assignedTeacherId: null`. Giảng viên có quyền chấm đúng Task thấy thông tin tóm tắt qua `GET /review-requests` và dùng `POST /review-requests/:id/claim` để nhận bài. Một giảng viên được gán khi nhận thành công và yêu cầu chuyển sang `marking`. Nội dung chi tiết của bài chỉ mở cho chủ bài hoặc giảng viên được gán theo quyền. Việc nhận bài và điều phối dùng lại yêu cầu đã ghi, với hạn trả tính từ lúc gửi.

## Kiểm tra

Trong `backend/`, `npm test` chạy migration và toàn bộ test trên MySQL `writepath_test`. Tệp `test/commerce.test.cjs` sử dụng tài khoản test riêng và API HTTP để kiểm số dư, tính duy nhất của yêu cầu và sổ lượt. Các bước đối soát xác minh logic lưu quyết định của admin. Dịch vụ ngân hàng ngoài website vẫn do người vận hành đối chiếu.

## Bài bổ trợ cá nhân

Giảng viên phụ trách gửi `POST /groups/:id/exercises` với Idempotency-Key và `{enrollmentId, questionVersionId, instruction}`. Học viên phải thuộc nhóm còn hạn và đề phải nằm trong các bài tuần của nhóm. `GET /groups/:id/assignments` có thêm `exercises`. Người học chỉ đọc bài bổ trợ của mình. `POST /group-exercises/:id/answer` nhận `{answer}`. Khi đã có biên nhận, gửi lại đúng nội dung trả biên nhận cũ, đổi nội dung trả 409. Thao tác này không trừ lượt chấm.
