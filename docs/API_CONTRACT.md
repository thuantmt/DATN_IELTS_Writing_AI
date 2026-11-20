# Hợp đồng API dự kiến

Thiết kế để nối frontend ở giai đoạn sau. Các endpoint dưới đây **chưa được triển khai**. Prefix `/api/v1`; JSON UTF-8; mọi ID opaque, ngày ISO 8601 UTC, giao diện hiển thị múi giờ người dùng.

## Quy ước

- Xác thực bằng session cookie HttpOnly/Secure; CSRF token cho mutation. Không lưu token nhạy cảm trong LocalStorage.
- Thành công: `{ data, requestId }`; lỗi: `{ error: { code, message, fields? }, requestId }`.
- 400 dữ liệu sai, 401 chưa xác thực, 403 trái quyền, 404 không tồn tại/không được phép tiết lộ, 409 conflict, 422 không đáp ứng nghiệp vụ, 429 giới hạn, 503 AI tạm lỗi.
- Mọi thao tác cấp quyền, nộp bản, gửi/hủy chấm có `Idempotency-Key`; uniqueness theo actor + operation + key. Cùng key khác payload trả 409, không âm thầm áp dụng lần hai.
- List dùng cursor pagination; server quyết định filters hợp lệ. Không trả toàn bài trong list/statistics.

## Endpoint theo module

| Method / path                             | Nội dung                            | Ai / kiểm tra                          |
| ----------------------------------------- | ----------------------------------- | -------------------------------------- |
| POST /auth/register                       | email, password, displayName        | Public; role luôn learner              |
| POST /auth/login                          | email, password                     | Tài khoản hoạt động, rate limit        |
| POST /auth/logout                         | Thu hồi session                     | Người dùng                             |
| POST /auth/password-reset                 | Yêu cầu khôi phục                   | Không tiết lộ email có tồn tại         |
| GET /me                                   | Hồ sơ và quyền lợi                  | Session                                |
| PATCH /me/preferences                     | targetBand, feedbackLanguage        | Chính chủ                              |
| GET /questions                            | Task/type/topic/freeOnly, cursor    | Khách chỉ metadata công khai           |
| GET /questions/:id                        | Published question version, asset   | Đề riêng kiểm enrollment còn hạn       |
| POST /questions                           | Tạo nháp học liệu                   | Teacher đúng Task                      |
| POST /question-versions/:id/submit-review | Gửi học thuật                       | Tác giả; đủ nguồn và asset             |
| POST /question-versions/:id/review        | verdict, rationale                  | Teacher khác tác giả, đúng quyền       |
| POST /question-versions/:id/publish       | Kiểm nguồn, công bố                 | Admin; approved, reviewer != author    |
| POST /essays                              | questionVersionId, mode, sessionId? | Learner; kiểm đề và chế độ             |
| PATCH /essays/:id/draft                   | text, outline, expectedRevision     | Chủ bài; conflict trả 409              |
| POST /essays/:id/versions                 | draftRevision, parentVersionId?     | Chủ bài; chốt bất biến                 |
| GET /essays/:id/versions                  | Lịch sử                             | Chủ bài hoặc quyền giới hạn            |
| POST /assessment-sessions                 | purpose: entry/periodic; tasks      | Chủ bài; server ấn định deadline       |
| POST /assessment-sessions/:id/submit      | Chốt bài đúng hạn                   | Server chặn gia hạn từ client          |
| POST /ai/evaluations                      | essayVersionId                      | Chủ bài; trả 202 jobId                 |
| GET /ai/jobs/:id                          | Trạng thái, phần kết quả hợp lệ     | Chủ job                                |
| GET /ai/jobs/:id/events                   | SSE delta/progress/completed/error  | Session; cùng owner                    |
| POST /ai/jobs/:id/retry                   | failedStage                         | Không chấm lại stage hợp lệ            |
| POST /conversations                       | version/draft context               | Chủ bài; không trong bài kiểm tra      |
| POST /conversations/:id/messages          | text, selectedText, draftRevision?  | Kiểm context, giới hạn, mode           |
| GET /products                             | Snapshot quyền lợi công bố          | Public                                 |
| POST /orders                              | productId                           | Learner; một sản phẩm                  |
| POST /orders/:id/simulate                 | outcome: success/failed             | Chỉ môi trường demo; kiểm chủ đơn      |
| GET /me/credits                           | Nguồn lượt, hạn, Task, số dư        | Chính chủ                              |
| GET /me/enrollments                       | Khóa và quyền hiện tại              | Chính chủ                              |
| GET /groups/:id/assignments               | Đề, version, deadline, mode         | Enrollment hoặc teacher phụ trách      |
| POST /groups/:id/assignments              | Công bố bài tuần                    | Teacher, khóa hoạt động, đề hợp lệ     |
| POST /assignments/:id/submissions         | essayVersionId                      | Member; còn hạn; không debit           |
| POST /review-requests                     | essayVersionId, creditGrantId       | Owner; transaction trừ lượt            |
| GET /review-requests                      | Bài gửi / bài được phân công        | Server lọc theo actor                  |
| POST /review-requests/:id/claim           | Bắt đầu chấm                        | Assigned teacher hoạt động đúng Task   |
| PUT /review-requests/:id/evaluation-draft | scores, feedback                    | Assigned teacher; chưa công bố         |
| POST /review-requests/:id/publish         | Công bố nhận xét                    | Đủ 4 điểm, dẫn chứng, gợi ý            |
| POST /review-requests/:id/reassign        | teacherId, reason                   | Admin; đúng Task; không debit          |
| POST /review-requests/:id/cancel          | reason                              | Admin; refund unique; không returned   |
| GET /me/progress                          | task/mode/source filters            | Owner; không trộn assisted/independent |
| POST /support-tickets                     | text, questionId?, jobId?           | Người dùng; không debit                |
| PATCH /admin/users/:id                    | state, reason                       | Admin; không khóa admin cuối           |
| PUT /admin/teachers/:id/permissions       | Task + author/review/mark           | Admin; audit                           |
| PUT /admin/products/:id                   | quyền lợi tương lai                 | Admin; snapshot cho đơn cũ giữ nguyên  |
| POST /admin/ai-configs/:id/activate       | Cấu hình đã kiểm thử                | Admin; version hóa                     |
| GET /admin/metrics                        | aggregate counts/errors/latency     | Admin; không raw essay/secret          |

## Gửi bài chấm

```http
POST /api/v1/review-requests
Idempotency-Key: <client-generated-id>
Content-Type: application/json
```

```json
{ "essayVersionId": "<version-id>", "creditGrantId": "<grant-id>" }
```

```json
{
  "data": {
    "id": "<request-id>",
    "essayVersionId": "<version-id>",
    "status": "waiting",
    "assignedTeacherId": "<teacher-id>",
    "dueAt": "2026-11-20T10:00:00Z",
    "credit": { "grantId": "<grant-id>", "remaining": 1 }
  },
  "requestId": "<trace-id>"
}
```

Số dư lấy từ server sau commit. Không optimistic debit trên frontend. Khi timeout, truy lại theo idempotency key; không tự gửi key mới vì có thể đã trừ lượt.

## AI job và SSE

POST /ai/evaluations trả 202 + jobId, versionId, aiConfigVersionId. SSE chỉ là kênh cập nhật; GET job luôn phục hồi được kết quả cuối đã lưu.

```text
event: progress
id: 12
data: {"jobId":"j1","essayVersionId":"v1","stage":"scoring","status":"processing"}

event: stage_completed
id: 13
data: {"jobId":"j1","essayVersionId":"v1","stage":"scoring","resultId":"score1"}

event: completed
id: 14
data: {"jobId":"j1","essayVersionId":"v1","evaluationId":"e1"}
```

Frontend kiểm versionId trước khi cập nhật panel. Client lưu lastEventId khi phù hợp, đọc GET job sau reconnect để tránh bỏ sót. SSE dùng cùng-origin session cookie; không đưa access token vào query string.

## Kiểm tra bắt buộc ở backend

1. 2 tab đồng thời dùng 1 lượt: chỉ 1 yêu cầu mới thành công.
2. Đơn báo success lặp: đúng 1 grant/enrollment theo đơn.
3. Stage 2 fail sau Stage 1: điểm Stage 1 còn nguyên.
4. Teacher ngoài phân công không đọc/ghi đánh giá; admin không sửa điểm.
5. Phiên test đang mở bị từ chối chat kể cả gửi thẳng API.
6. Khóa hết hạn không nhận đề/lượt/bài giao mới; yêu cầu hợp lệ cũ vẫn trả được.
7. AssignmentSubmission không ghi CreditLedger.
8. Sửa đồng hồ trình duyệt không kéo dài session; deadline thực thi ở server.
9. Task 1 thiếu hình hoặc reference data: không trả đánh giá toàn bài giả.
