# Đối chiếu bằng chứng và nội dung cần bổ sung

Ngày lập 01/12/2026. Báo cáo sử dụng mẫu Word trong Downloads, SHA-256 c10a0ef7a94195910d20be9e8ad3c2e02d3bd10cdb9124a4c79357a441c56ab2. Mẫu gốc được giữ nguyên.

Kết quả chạy lại và danh sách việc cần chốt sau khi đối chiếu hai lượt góp ý của giảng viên được cập nhật tại [Nghiệm thu theo vai trò ngày 06/12/2026](../KIEM_THU.md#nghiệm-thu-theo-vai-trò-ngày-06122026). Các số liệu dưới đây ghi nhận mốc lập tài liệu ngày 01/12/2026.

Kết quả cập nhật riêng cho TC-LAT và TC-BAND ngày 06/12/2026 ghi nhận sáu job hoàn thành với Gemini thật, p95 hoàn tất 6,51 giây và 0/6 cặp điểm độc lập. [Số liệu chi tiết](TC_LAT_TC_BAND_GEMINI.md) · [Phiếu chấm](TC_BAND_PHIEU_CHAM.md)

Bản Markdown đã đồng bộ các Use Case, backlog, mục tiêu, kịch bản demo và từ điển 38 bảng theo MySQL kiểm thử. Luồng mở bản nộp từ Tiến độ đã qua kiểm hồi quy trên bản build, đạt 13/13 ca Edge trong lần chạy toàn bộ sau sửa. [Báo cáo Markdown](Bao_cao_DATN_WritePath.md) · [Kết quả nghiệm thu mới nhất](../KIEM_THU.md)

## Nguồn và mức xác minh

| Nguồn | Cách dùng | Giới hạn |
| --- | --- | --- |
| Mau_Nội dung BaoCao.docx | Bố cục, styles, footer, khổ trang | Khổ mẫu 21,59 × 27,94 cm, không suy diễn quy định khoa |
| TruongMinhThuan_PhanTichYeuCau.docx | 37 story, Points, sprint, UC và nghiệm thu | Có nội dung yêu cầu, chưa có chứng từ phê duyệt |
| BM02_De_cuong_IELTS_Writing_AI_Hoan_chinh.docx | Kế hoạch 12 tuần, tên sinh viên | Thông tin cá nhân cần sinh viên xác nhận |
| Hai bản phân tích nghiệp vụ chi tiết trong Downloads | Đối chiếu lịch sử phương án và phạm vi | Có phương án cũ khác quy trình hiện hành |
| Repository hiện tại và thay đổi chưa commit | Hiện trạng triển khai | Giữ nguyên các thay đổi của người dùng |
| Test/build ngày 01/12/2026 | 10 frontend, 19 backend, tsc và Vite | Provider/SMTP cục bộ, không gọi dịch vụ trả phí |
| Ảnh giao diện mới | Edge headless, 1440×1000, writepath_test | Dữ liệu minh họa; AI ngoài thiếu cấu hình, worker nền tắt |


## Kết quả kiểm tra

| TC | Kiểm tra | Mong đợi | Thực tế | Trạng thái |
| --- | --- | --- | --- | --- |
| TC-FE | 10 ca quy tắc frontend | 10 ca đạt | npm test đạt 10/10, fail 0 | Đạt |
| TC-BUILD | Build frontend | TypeScript và Vite hoàn tất | Vite 7.3.8, 1644 module | Đạt |
| TC-TYPE | Kiểm tra kiểu backend | Không lỗi kiểu | tsc --noEmit -p tsconfig.json, exit 0 | Đạt |
| TC-BE | 19 ca backend trên MySQL test | 19 ca đạt | npm test đạt 19/19, fail 0, 50,50 giây | Đạt |
| TC-UI | Ảnh giao diện và phiên bản | Mở đúng vai trò, chốt V1/V2 | Ảnh thật, V1/V2 HTTP 201, AI chưa cấu hình HTTP 503 | Đạt trong phạm vi ghi nhận |
| TC-LAT | Độ trễ AI ngoài | Có t0/t1/t2/t3 và phân bố | Chưa có phép đo nhà cung cấp ngoài | Chưa chạy |
| TC-BAND | Band so điểm giảng viên | Có tập bài và cặp điểm độc lập | Chưa có kết quả thực nghiệm | Chưa chạy |


## Ma trận truy vết US01–US37

| US | Vai trò | Màn hình và API | Bảng dữ liệu | Bằng chứng mã/test | Trạng thái | Giới hạn |
| --- | --- | --- | --- | --- | --- | --- |
| US01 | Người học/khách | /register · POST /auth/register | users | backend/test/auth.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US02 | Người học/khách | /login, tổng quan theo vai trò · POST /auth/login, GET /me, POST /auth/logout | users, sessions | backend/test/auth.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US03 | Người học/khách | /forgot-password, /reset-password · POST /auth/password-reset, POST /auth/password-reset/confirm | password_resets, users, sessions | backend/test/auth.test.cjs | Đã có mã nguồn, chưa kiểm chứng | Chưa nghiệm thu chất lượng/khả năng dịch vụ ngoài. |
| US04 | Người học/khách | /progress · PATCH /me/preferences, GET /me/progress | learner_preferences | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US05 | Người học/khách | /practice, /teacher/content · GET /questions?skill=LR, GET /questions/:id, POST /questions | questions, question_versions, assignments, enrollments | backend/test/skill-filter.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US06 | Người học/khách | /assessment, /write/:id · POST /assessment-sessions, GET /me/progress | assessment_sessions, essays, drafts, essay_versions, ai_jobs | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US07 | Người học/khách | /write/:id, /history · POST /essays, PATCH /essays/:id/draft, GET /essays/:id | essays, drafts | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US08 | Người học/khách | /write/:id · POST /conversations, POST /conversations/:id/messages | drafts, ai_conversations, ai_jobs | backend/test/ai.test.cjs | Đã có mã nguồn, chưa kiểm chứng | Chưa nghiệm thu chất lượng/khả năng dịch vụ ngoài. |
| US09 | Người học/khách | /write/:id, /history · POST /ai/evaluations, GET /ai/jobs/:id, POST /ai/jobs/:id/retry | essay_versions, ai_jobs, ai_configs | backend/test/ai.test.cjs | Đã có mã nguồn, chưa kiểm chứng | Chưa nghiệm thu chất lượng/khả năng dịch vụ ngoài. |
| US10 | Người học/khách | /write/:id · POST /conversations/:id/messages, GET /ai/jobs/:id/events, GET /conversations | ai_conversations, ai_jobs | backend/test/ai.test.cjs | Đã có mã nguồn, chưa kiểm chứng | Chưa nghiệm thu chất lượng/khả năng dịch vụ ngoài. |
| US11 | Người học/khách | /write/:id, /history · POST /essays/:id/versions, GET /essays/:id/versions | essay_versions, version_submission_keys | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US12 | Người học/khách | /history, /progress · GET /essays, GET /me/progress | essays, essay_versions, ai_jobs, teacher_evaluations | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. Còn lỗi chọn phiên bản mới nhất ở tiến độ. |
| US13 | Người học/khách | /progress · GET /me/progress | essays, essay_versions, ai_jobs, question_versions | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US14 | Người học/khách | /assessment, /write/:id · POST /assessment-sessions/:id/submit, PATCH /essays/:id/draft | assessment_sessions, essays, drafts, essay_versions | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US15 | Người học/khách | /group · POST /assignments/:id/submissions | assignments, assignment_submissions, enrollments, essay_versions | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US16 | Người học/khách | /group · GET /me/enrollments, GET /groups/:id/assignments | course_groups, enrollments, assignments | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US17 | Giảng viên | /teacher/content · POST /questions, PATCH /question-versions/:id | question_versions, questions, editorial_events, teacher_permissions | backend/test/ai.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US18 | Giảng viên | /teacher/group, /group · POST /groups/:id/assignments, POST /assignments/:id/start | assignments, course_groups, essays, assessment_sessions | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US19 | Giảng viên | /teacher · POST /review-requests/:id/claim, PUT /review-requests/:id/evaluation-draft, POST /review-requests/:id/publish | review_requests, teacher_evaluations, essay_versions | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US20 | Giảng viên | /teacher/group, /group · GET /groups/:id/assignments, POST /groups/:id/exercises, POST /group-exercises/:id/answer | enrollments, assignments, assignment_submissions, group_exercises | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US21 | Người học/khách | /support, /admin/support · GET /support-context, POST /support-tickets, GET /support-tickets/:id/attachment, POST /admin/support-tickets/:id/resolve | support_tickets, support_attachments, questions, ai_jobs, users | backend/test/support.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US22 | Admin | /admin/users · GET /admin/users, PATCH /admin/users/:id | users, sessions, account_events | backend/test/admin-users.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US23 | Admin | /admin/content · POST /question-versions/:id/publish | question_versions, editorial_events | backend/test/ai.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US24 | Admin | /admin/settings · GET /editorial/taxonomy, POST /admin/taxonomy, PATCH /admin/taxonomy/:id | taxonomy_items | backend/test/ai.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US25 | Admin | /admin/settings · POST /admin/ai-configs, POST /admin/ai-configs/:id/test, POST /admin/ai-configs/:id/activate | ai_configs, ai_jobs, question_versions | backend/test/ai.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US26 | Admin | /admin · GET /admin/metrics | users, questions, orders, review_requests, support_tickets, ai_jobs | backend/src/commerce/operations.controller.ts; docs/RA_SOAT_WRITEPATH.md | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US27 | Admin | /admin/reviews · POST /review-requests/:id/reassign, POST /review-requests/:id/cancel | review_requests, review_events, credit_grants, credit_ledger | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US28 | Người học/khách | /assessment, /progress · POST /assessment-sessions, GET /me/progress | assessment_sessions, essays, essay_versions, ai_jobs, teacher_evaluations | backend/test/writing.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. Còn lỗi chọn phiên bản mới nhất ở tiến độ. |
| US29 | Admin | /admin/content, /teacher/content · POST /editorial/assignments, GET /editorial | editorial_assignments, teacher_permissions, question_versions | backend/test/ai.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US30 | Giảng viên | /teacher/content · POST /question-versions/:id/submit-review, POST /question-versions/:id/review | question_versions, editorial_events, teacher_permissions | backend/test/ai.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US31 | Admin | /admin/users · PUT /admin/teachers/:id/permissions | users, teacher_permissions, account_events | backend/test/admin-users.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US32 | Người học/khách | /reviews · GET /me/review-versions, GET /me/credits, POST /review-requests | review_requests, essay_versions, credit_grants, credit_ledger | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US33 | Người học/khách | /courses, /admin · POST /orders, POST /admin/orders/:id/decision | products, orders, enrollments, credit_grants, credit_ledger | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. Đối chiếu nhánh demo và đơn pending. |
| US34 | Người học/khách | /write/:id, /history · POST /conversations/:id/messages, POST /essays/:id/versions, POST /ai/evaluations | drafts, essay_versions, ai_conversations, ai_jobs | backend/test/ai.test.cjs | Đã có mã nguồn, chưa kiểm chứng | Chưa nghiệm thu chất lượng/khả năng dịch vụ ngoài. |
| US35 | Người học/khách | /courses, /admin, /reviews · POST /orders, POST /admin/orders/:id/decision, GET /me/credits | orders, products, credit_grants, credit_ledger | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. Đối chiếu nhánh demo và đơn pending. |
| US36 | Admin | /admin/settings · PUT /admin/products/:id, GET /admin/markers | products, course_groups, teacher_permissions, orders | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |
| US37 | Người học/khách | /reviews · GET /review-requests, GET /review-requests/:id | review_requests, review_events, teacher_evaluations | backend/test/commerce.test.cjs | Đã chạy kiểm chứng | Kiểm phạm vi ca tương ứng. |


## Những mục cần bổ sung hoặc xác nhận

| Nội dung | Lấy ở đâu hoặc cách bổ sung | Ảnh hưởng |
| --- | --- | --- |
| Chứng từ hoặc xác nhận phiên bản yêu cầu đã duyệt | Sinh viên/giảng viên xác nhận bản phân tích và đề cương đang dùng | Phạm vi và trạng thái nguồn toàn báo cáo |
| Thông tin cá nhân và người hướng dẫn | Xác nhận họ tên, MSSV, lớp, tên giảng viên từ hồ sơ trường | Metadata và bìa nếu bổ sung, bản mẫu hiện không có bìa |
| Bộ bài có điểm giảng viên độc lập | Ẩn danh và chấm trước khi xem AI, chốt quy mô 30 hay 40–60 bài | 4.5.4, 5.1, 6.2 |
| Độ trễ và chi phí model ngoài | Cấu hình dịch vụ được phép, ghi t0/t1/t2/t3, model/prompt/rubric | 4.5.3 và nghiệm thu M2/M3/M6 |
| Mốc cập nhật job và điểm V1/V2 | Xử lý trong tác vụ phát triển riêng, kiểm lại API và UI | 3.7, 4.5.5, 5.1 |
| Phạm vi thanh toán demo và đối soát | Chốt giữa phân tích yêu cầu, Checkout và tài liệu vận hành | UC04, US33/35, 5.3 |
| Dẫn chứng chấm tay và hoàn lượt sau hạn | Thống nhất quy tắc giữa chủ đề tài và giảng viên | US19, US27, 6.2 |
| Ảnh AI giải thích rồi sửa và đánh giá lại | Cùng một bài V1/V2, dịch vụ đã cấu hình, ghi trạng thái thật | 5.2, phần demo học thuật |
| Ảnh nhận và trả bài giảng viên với đủ điểm | Tài khoản kiểm thử có phân công, công bố kết quả đúng bản | 5.2, minh họa UC05 |
| Ảnh biên nhận tuần và số dư trước/sau | Tài khoản test trong nhóm, nộp tuần và đối chiếu ledger | 5.2, minh họa UC07 |
| Video 3–5 phút | Quay theo kịch bản 5.4 rồi cung cấp URL | 5.4 |
| Trải nghiệm cá nhân và bài học thực hiện | Sinh viên bổ sung lời kể có căn cứ | 6.4 |
| Gửi khôi phục tới hộp thư ngoài | SMTP nghiệm thu và hộp thư nhận được phép | US03 và nghiệm thu dịch vụ |


## Các quyết định biên tập

Giữ khổ giấy và hệ thống styles của mẫu Downloads. Chữ trong bảng 12 pt theo định dạng trực tiếp đã xác minh từ các bảng trong mẫu. Code 9 pt là lựa chọn biên tập cho các lệnh kỹ thuật. Chú thích hình/bảng dùng 12 pt. Giữ body 13 pt theo DocDefaults mẫu. Các bảng được đánh số theo thứ tự xuất hiện, mở rộng từ điển đủ 38 bảng ứng dụng nên API trọng tâm mang số tiếp theo. Mục so sánh khảo sát dùng bảng không đánh số để giữ Bảng 2.1 cho yêu cầu phi chức năng theo yêu cầu. Mẫu không có bìa nên bản thảo bắt đầu bằng mục lục.

Thông tin tác giả Trương Minh Thuận lấy từ đề cương và cần xác nhận. Các ảnh đều chụp mới trong môi trường test, không sử dụng ảnh lịch sử để chứng minh hiện trạng. Có tạo thêm tài khoản/bài minh họa trên writepath_test. Container MySQL có sẵn đã được khởi động để chạy test. Không đổi mã nguồn ứng dụng.

## Bằng chứng thực thi chi tiết

| TC | Vị trí mã | Kết quả |
| --- | --- | --- |
| TC-BE01 | backend/test/admin-users.test.cjs:6 | Đạt trong lần chạy cuối |
| TC-BE02 | backend/test/ai.test.cjs:10 | Đạt trong lần chạy cuối |
| TC-BE03 | backend/test/ai.test.cjs:53 | Đạt trong lần chạy cuối |
| TC-BE04 | backend/test/ai.test.cjs:85 | Đạt trong lần chạy cuối |
| TC-BE05 | backend/test/ai.test.cjs:99 | Đạt trong lần chạy cuối |
| TC-BE06 | backend/test/ai.test.cjs:124 | Đạt trong lần chạy cuối |
| TC-BE07 | backend/test/ai.test.cjs:199 | Đạt trong lần chạy cuối |
| TC-BE08 | backend/test/ai.test.cjs:227 | Đạt trong lần chạy cuối |
| TC-BE09 | backend/test/ai.test.cjs:287 | Đạt trong lần chạy cuối |
| TC-BE10 | backend/test/auth.test.cjs:9 | Đạt trong lần chạy cuối |
| TC-BE11 | backend/test/auth.test.cjs:32 | Đạt trong lần chạy cuối |
| TC-BE12 | backend/test/auth.test.cjs:57 | Đạt trong lần chạy cuối |
| TC-BE13 | backend/test/commerce.test.cjs:6 | Đạt trong lần chạy cuối |
| TC-BE14 | backend/test/commerce.test.cjs:43 | Đạt trong lần chạy cuối |
| TC-BE15 | backend/test/skill-filter.test.cjs:6 | Đạt trong lần chạy cuối |
| TC-BE16 | backend/test/support.test.cjs:8 | Đạt trong lần chạy cuối |
| TC-BE17 | backend/test/writing.test.cjs:6 | Đạt trong lần chạy cuối |
| TC-BE18 | backend/test/writing.test.cjs:57 | Đạt trong lần chạy cuối |
| TC-BE19 | backend/test/writing.test.cjs:88 | Đạt trong lần chạy cuối |

## Kiểm tra tài liệu trước bàn giao

Bản Word đã cập nhật ba trường mục lục/danh mục. Bản kết xuất kiểm tra có 125 trang, 18 hình và 92 chú thích bảng đánh số duy nhất. Sáu chương, phụ lục A–D và US01–US37 đều hiện diện. Liên kết nội bộ không có đích bị thiếu. Mọi trang có số trang đúng và kiểm tra biên văn bản không phát hiện phần tràn vùng an toàn. Đã xem bố cục qua các trang tổng hợp, kiểm lại ở kích thước trang với những trang chứa sơ đồ, ảnh, bảng kiểm thử và phần cuối.

Word xuất trực tiếp bản nhiều trường bị chậm trong môi trường này. Bản kiểm tra hình thức dùng bản sao đã giữ kết quả hiển thị của các trường nội dung, giữ trường PAGE ở footer và các ảnh cùng kích thước với bản bàn giao. Bản Word bàn giao giữ nguyên trường TOC, SEQ và các liên kết, có thể cập nhật trong Word bằng Ctrl+A rồi F9 sau khi chỉnh sửa. Bản PDF và ảnh kiểm tra nằm ở thư mục tạm nội bộ.

Mẫu gốc được kiểm lại SHA-256 và không thay đổi. Bản mã đối chiếu có HEAD 5c36142 cùng các thay đổi chưa commit của người dùng. Chỉ bổ sung các đầu ra tại docs/bao-cao trong phạm vi tác vụ. Thông tin ảnh được ghi bằng dữ liệu kiểm thử, tránh dùng tổng số tài khoản/đề trên ảnh để tuyên bố số người dùng thật.
