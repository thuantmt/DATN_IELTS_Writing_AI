# Từ điển database WritePath

**Tra nhanh trên MySQL Workbench:** Nếu muốn đọc đề, mở `question_versions.prompt`. Nếu muốn đọc bài học viên đã chốt, mở `essay_versions.text`. Nếu muốn biết tuần nào đã nộp, mở `assignment_submissions`. Điểm do AI và giảng viên chấm nằm ở hai bảng khác nhau.

Đối chiếu trực tiếp `information_schema` của MySQL 8.4.13, schema `writepath_dev`, ngày 30/11/2026. Có **38 bảng ứng dụng và 1 bảng Prisma**, tổng cộng **296 cột, 65 khóa ngoại**. Tên bảng và cột khớp với 38 model trong Prisma Client đang dùng, ngoài bảng lịch sử migration do Prisma tự quản lý. Tên tiếng Việt dưới đây là nhãn tra cứu. Các ví dụ dùng dữ liệu minh họa, mã ID đã rút ngắn và JSON được trích khi cần.

[Báo cáo rà soát và đề xuất](RA_SOAT_WRITEPATH.md) · [Schema MySQL dùng cho ứng dụng](../backend/prisma/mysql) · [Các migration](../backend/prisma/mysql/migrations)

## Chọn bảng theo câu hỏi

| Tôi muốn biết | Mở bảng và đọc như thế nào |
| --- | --- |
| Người học thực sự viết gì? | Từ `essays.id` sang `drafts.essayId` để đọc nháp. Sang `essay_versions.essayId` để đọc nội dung cố định tại V1 hoặc V2. |
| Đề nào được giao cho tuần 2? | Tìm `assignments` theo `groupId`, `week`. Lấy `questionVersionId` sang `question_versions.id` để đọc đúng đề của tuần đó. |
| Ai đã nộp và đã nộp bản nào? | Trong `assignment_submissions`, lấy `learnerId` để xác định người học và `essayVersionId` để mở nguyên văn bài nộp. |
| Vì sao người học còn một lượt? | Mở `credit_grants.remaining`, rồi đọc các dòng `credit_ledger` cùng `grantId`. Ví dụ được cấp +2 và gửi chấm −1 thì còn 1. |
| Tra điểm và nhận xét ở đâu? | AI dùng `ai_jobs.essayVersionId` với `kind=evaluation`, đọc `scoring` và `explanation`. Giảng viên dùng `review_requests.essayVersionId` → `teacher_evaluations.reviewId`, đọc `scores` và `note` khi đã công bố. |
| Ai đã đọc thông báo nhóm? | `notifications` giữ một bản nội dung. Mỗi người nhận có một dòng `notification_deliveries`, và `readAt` của họ đổi độc lập. |

## Danh mục theo nghiệp vụ

| Nhóm | Tên trong MySQL | Tên dễ nhớ | Một dòng đại diện cho | Màn hình hoặc thao tác |
| --- | --- | --- | --- | --- |
| Tài khoản và quyền | [`users`](#bang-users) | Tài khoản | Một người đăng nhập vào WritePath, với tên, email và vai trò. | Đăng nhập, /account, /admin/users |
| Tài khoản và quyền | [`sessions`](#bang-sessions) | Phiên đăng nhập | Một lần đăng nhập còn có thể được máy chủ xác thực qua cookie. | Đăng nhập, đăng xuất, khôi phục phiên khi tải trang |
| Tài khoản và quyền | [`password_resets`](#bang-password-resets) | Liên kết đặt lại mật khẩu | Một mã dùng để xác nhận yêu cầu đặt mật khẩu mới trước hạn. | /forgot-password, /reset-password |
| Tài khoản và quyền | [`teacher_permissions`](#bang-teacher-permissions) | Quyền giảng viên theo Task | Bộ ba quyền soạn đề, phản biện đề và chấm bài của một giảng viên cho một Task. | /admin/users/teachers, /teacher, /teacher/content |
| Tài khoản và quyền | [`learner_preferences`](#bang-learner-preferences) | Tùy chọn học tập | Band mục tiêu và ngôn ngữ phản hồi của một người học. | /progress, /account, góp ý AI |
| Tài khoản và quyền | [`account_events`](#bang-account-events) | Nhật ký quản lý tài khoản | Một hành động quản trị, kèm người thực hiện, người bị tác động và lý do. | Tạo, sửa, xóa tài khoản hoặc cấp quyền ở /admin/users |
| Kho đề và biên soạn | [`questions`](#bang-questions) | Đầu đề trong kho | Một mã đề ổn định qua các lần chỉnh sửa. Bảng này chỉ có cột id. | /practice, /teacher/content |
| Kho đề và biên soạn | [`question_versions`](#bang-question-versions) | Nội dung từng phiên bản đề | Một bản đề có tiêu đề, yêu cầu viết, kỹ năng, nguồn và trạng thái duyệt. | /practice, /write/:id, /teacher/content, /admin/content |
| Kho đề và biên soạn | [`editorial_assignments`](#bang-editorial-assignments) | Nhiệm vụ soạn đề | Một yêu cầu của admin giao cho tác giả soạn một đề, có hạn và bản đề đầu ra. | /admin/content, /teacher/content |
| Kho đề và biên soạn | [`editorial_events`](#bang-editorial-events) | Lịch sử duyệt bản đề | Một lần tạo, gửi duyệt, phản biện hoặc xuất bản một phiên bản đề. | /teacher/content, /admin/content |
| Kho đề và biên soạn | [`taxonomy_items`](#bang-taxonomy-items) | Danh mục chủ đề, dạng đề và mã lỗi | Một mã phân loại có tên hiển thị và trạng thái sử dụng. | /admin/settings, /teacher/content, chọn mã lỗi cho AI |
| Luyện viết và kiểm tra | [`assessment_sessions`](#bang-assessment-sessions) | Phiên kiểm tra có giờ | Một lần kiểm tra của người học có mục đích và hạn chung cho các bài thuộc phiên. | /assessment, /write/:id, bài tuần có giờ |
| Luyện viết và kiểm tra | [`essays`](#bang-essays) | Lần làm bài viết | Một người học mở một bản đề để viết. Cùng người, cùng đề vẫn có thể có nhiều lần làm. | /practice, /write/:id, /history |
| Luyện viết và kiểm tra | [`drafts`](#bang-drafts) | Bản nháp đang viết | Nội dung và dàn ý hiện tại của một lần làm, cập nhật sau mỗi lần lưu thành công. | /write/:id |
| Luyện viết và kiểm tra | [`essay_versions`](#bang-essay-versions) | Phiên bản bài viết đã chốt | Một ảnh chụp nội dung tại lần chốt V1, V2… của một lần làm. | /history, /group, /reviews, chấm AI |
| Luyện viết và kiểm tra | [`version_submission_keys`](#bang-version-submission-keys) | Dấu nhận biết lần chốt bài | Một mã thao tác gắn với người học, nội dung yêu cầu và phiên bản đã tạo để bấm lại trả đúng bản cũ. | Nút chốt phiên bản ở /write/:id |
| Khóa học và bài tuần | [`course_groups`](#bang-course-groups) | Nhóm lớp của khóa | Một nhóm có tên khóa và có thể có giảng viên phụ trách. | /group, /teacher/group, /admin/settings |
| Khóa học và bài tuần | [`enrollments`](#bang-enrollments) | Ghi danh vào nhóm | Quyền của một người học vào một nhóm từ ngày bắt đầu đến ngày hết hạn, do một đơn cấp. | /group, /account, mở đề của khóa |
| Khóa học và bài tuần | [`assignments`](#bang-assignments) | Bài giao theo tuần | Đề, chế độ và lịch của một tuần trong một nhóm. | /teacher/group, /group |
| Khóa học và bài tuần | [`assignment_submissions`](#bang-assignment-submissions) | Biên nhận nộp bài tuần | Một phiên bản bài viết đã được nhận cho một tuần của một lượt ghi danh. | /group, tiến độ ở /teacher/group |
| Khóa học và bài tuần | [`group_exercises`](#bang-group-exercises) | Bài bổ trợ cá nhân | Một bài bổ trợ giảng viên giao cho một học viên đã ghi danh, cùng câu trả lời nếu đã nộp. | /teacher/group, /group |
| Mua khóa và lượt chấm | [`products`](#bang-products) | Gói được bán | Một loại hàng có giá và quyền lợi hiện hành, như khóa Task 2 hoặc lượt chấm lẻ. | /courses, /checkout/:productId, /admin/settings |
| Mua khóa và lượt chấm | [`payment_methods`](#bang-payment-methods) | Phương thức thanh toán | Một phương thức có thể bật để hiển thị khi đặt mua. Hai mã demo được backend hỗ trợ. | /checkout/:productId |
| Mua khóa và lượt chấm | [`orders`](#bang-orders) | Đơn mua và kết quả xác nhận | Một giao dịch đặt mua, giữ bản sao thông tin sản phẩm lúc đặt cùng trạng thái xử lý. | /checkout/:productId, /orders/:orderId, /account/orders, /admin |
| Mua khóa và lượt chấm | [`credit_grants`](#bang-credit-grants) | Nguồn lượt chấm đã cấp | Số lượt một đơn cấp cho một người học, số còn lại, giới hạn Task và hạn dùng. | /reviews, /account, /progress |
| Mua khóa và lượt chấm | [`credit_ledger`](#bang-credit-ledger) | Sổ phát sinh lượt chấm | Một lần cộng hoặc trừ vào một nguồn lượt, gắn yêu cầu chấm khi có. | Xác nhận đơn, gửi giảng viên chấm, hủy yêu cầu |
| Giảng viên chấm bài | [`review_requests`](#bang-review-requests) | Yêu cầu giảng viên chấm | Một người học dùng một nguồn lượt để gửi một phiên bản bài viết cho người chấm. | /reviews, /teacher, /admin/reviews |
| Giảng viên chấm bài | [`teacher_evaluations`](#bang-teacher-evaluations) | Phiếu điểm giảng viên | Bốn điểm tiêu chí và lời nhận xét của một yêu cầu chấm, có thể còn là nháp. | /teacher, /reviews, /progress |
| Giảng viên chấm bài | [`review_events`](#bang-review-events) | Nhật ký điều phối chấm | Một lần admin đổi người chấm hoặc hủy yêu cầu, có tác nhân và lý do. | /admin/reviews |
| AI chấm và góp ý | [`ai_configs`](#bang-ai-configs) | Cấu hình chấm và góp ý AI | Một cấu hình model và hướng dẫn, có mốc thử và kích hoạt. | /admin/settings |
| AI chấm và góp ý | [`ai_conversations`](#bang-ai-conversations) | Ngữ cảnh hội thoại về bài viết | Một cuộc trao đổi gắn với đúng revision nháp hoặc phiên bản bài đã chốt. | /write/:id, xem lại phản hồi |
| AI chấm và góp ý | [`ai_jobs`](#bang-ai-jobs) | Yêu cầu và kết quả xử lý AI | Một lượt hỏi đáp hoặc một yêu cầu chấm toàn bài. Điểm AI nằm ở đây. | /write/:id, /history, /progress |
| AI chấm và góp ý | [`ai_invocations`](#bang-ai-invocations) | Lần gọi nhà cung cấp AI | Một lần gọi cho một giai đoạn của job hoặc một lần thử cấu hình, kèm thời gian và mức dùng. | Thử cấu hình ở /admin/settings, thống kê ở /admin |
| Hỗ trợ và thông báo | [`support_tickets`](#bang-support-tickets) | Phiếu báo lỗi | Một vấn đề người dùng gửi, có thể gắn đề, yêu cầu AI và người xử lý. | /support, /admin/support |
| Hỗ trợ và thông báo | [`support_attachments`](#bang-support-attachments) | Ảnh đính kèm phiếu | Dữ liệu của một ảnh đi cùng một phiếu báo lỗi. | Đính kèm hoặc mở ảnh tại /support, /admin/support |
| Hỗ trợ và thông báo | [`notifications`](#bang-notifications) | Nội dung thông báo | Một thông báo chung với nội dung và nơi cần mở, có thể gửi cho nhiều người. | /notifications, thông báo nhóm và sự kiện đơn hoặc bài chấm |
| Hỗ trợ và thông báo | [`notification_deliveries`](#bang-notification-deliveries) | Hộp thư theo người nhận | Một thông báo đến một người cụ thể, kèm thời điểm người đó đọc. | Chuông thông báo, /notifications |
| Vận hành hệ thống | [`operation_locks`](#bang-operation-locks) | Khóa đồng bộ nghiệp vụ | Một dòng có tên cố định để các giao dịch cùng thao tác lần lượt khi cấu hình cần nhất quán. | Nội bộ khi quản lý admin, cấu hình AI, danh mục |
| Vận hành hệ thống | [`_prisma_migrations`](#bang--prisma-migrations) | Lịch sử nâng cấp cấu trúc DB | Một lần Prisma ghi nhận việc áp một migration, kèm tên, checksum và kết quả. | Công cụ triển khai database |

## Chi tiết từng cột

**Cách đọc.** Khóa chính (PK) nhận diện duy nhất một dòng. Khóa ngoại (FK) là liên kết MySQL thực sự kiểm tra. “Theo mã ứng dụng” và “bản chụp” chỉ các liên hệ do backend sử dụng. Dấu “cho phép NULL” chỉ cột có thể để trống trong MySQL. Ràng buộc duy nhất theo nhiều cột được ghi ở cuối bảng và áp dụng cho cả tổ hợp.

<a id="bang-users"></a>

### Tài khoản · `users`

Một người đăng nhập vào WritePath, với tên, email và vai trò. Sử dụng tại Đăng nhập, /account, /admin/users.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `email` | Địa chỉ dùng đăng nhập, đã chuẩn hóa | hocvien@example.invalid | varchar(254) |
| `displayName` | Tên dùng trên giao diện | Học viên A | varchar(191) |
| `passwordHash` | Bản băm dùng kiểm tra mật khẩu | chuỗi băm minh họa | varchar(191) |
| `role` | Vai trò truy cập hệ thống | learner | varchar(191) |
| `active` | Đang hoạt động hoặc được phép sử dụng | 1 | tinyint(1) |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`email`).

MySQL kiểm email viết thường, bỏ khoảng trắng hai đầu và vai trò thuộc learner, teacher, admin.

<a id="bang-sessions"></a>

### Phiên đăng nhập · `sessions`

Một lần đăng nhập còn có thể được máy chủ xác thực qua cookie. Sử dụng tại Đăng nhập, đăng xuất, khôi phục phiên khi tải trang.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `tokenHash` | Bản băm của mã xác thực | chuỗi băm minh họa | varchar(191) |
| `csrfHash` | Bản băm mã kiểm tra khi gửi yêu cầu thay đổi dữ liệu trong phiên | chuỗi băm minh họa | varchar(191) |
| `userId` | Tài khoản gắn với bản ghi | U-01 | varchar(191) · FK → `users.id` |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | datetime(3) |

Khóa duy nhất: (`tokenHash`).

<a id="bang-password-resets"></a>

### Liên kết đặt lại mật khẩu · `password_resets`

Một mã dùng để xác nhận yêu cầu đặt mật khẩu mới trước hạn. Tra ở /forgot-password, /reset-password.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `tokenHash` | Bản băm của mã xác thực | chuỗi băm minh họa | varchar(191) · PK |
| `userId` | Tài khoản gắn với bản ghi | U-01 | varchar(191) · FK → `users.id` |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | datetime(3) |

<a id="bang-teacher-permissions"></a>

### Quyền giảng viên theo Task · `teacher_permissions`

Bộ ba quyền soạn đề, phản biện đề và chấm bài của một giảng viên cho một Task. Tra ở /admin/users/teachers, /teacher, /teacher/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `userId` | Tài khoản giảng viên được cấu hình quyền | U-GV | varchar(191) · thành phần PK · FK → `users.id` |
| `task` | Loại bài viết IELTS | Task 2 | varchar(191) · thành phần PK |
| `author` | Được soạn đề cho Task này | 1 | tinyint(1) |
| `review` | Được phản biện đề của tác giả khác cho Task này | 1 | tinyint(1) |
| `mark` | Được chấm bài người học cho Task này | 1 | tinyint(1) |

Khóa chính ghép: `userId` + `task`.

Ba cờ quyền độc lập. Một giảng viên có thể được chấm Task 2 mà chưa được phản biện đề Task 2.

<a id="bang-learner-preferences"></a>

### Tùy chọn học tập · `learner_preferences`

Band mục tiêu và ngôn ngữ phản hồi của một người học. Tra ở /progress, /account, góp ý AI.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · PK · FK → `users.id` |
| `targetBand` | Band người học đặt làm mục tiêu | 6.5 | double |
| `feedbackLanguage` | Ngôn ngữ mong muốn khi nhận góp ý | vi | varchar(191) |

<a id="bang-account-events"></a>

### Nhật ký quản lý tài khoản · `account_events`

Một hành động quản trị, kèm người thực hiện, người bị tác động và lý do. Sử dụng tại Tạo, sửa, xóa tài khoản hoặc cấp quyền ở /admin/users.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `actorId` | Người thực hiện hành động | U-admin | varchar(191) · FK → `users.id` |
| `subjectId` | Mã tài khoản chịu tác động, giữ được cả sau khi xóa tài khoản | U-01 | varchar(191) · Theo mã ứng dụng → users.id, có thể giữ mã tài khoản đã xóa. |
| `reason` | Lý do đổi tài khoản hoặc nội dung quyền đã cấp | Cấp quyền chấm Task 2 | longtext |
| `action` | Thao tác quản trị trên tài khoản đích | teacher_permissions | longtext |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

<a id="bang-questions"></a>

### Đầu đề trong kho · `questions`

Một mã đề ổn định qua các lần chỉnh sửa. Bảng này chỉ có cột id. Tra ở /practice, /teacher/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |

Muốn đọc đề, lấy `questions.id` để tìm các dòng `question_versions.questionId`, rồi xem `status`, `versionNo` và `prompt`.

<a id="bang-question-versions"></a>

### Nội dung từng phiên bản đề · `question_versions`

Một bản đề có tiêu đề, yêu cầu viết, kỹ năng, nguồn và trạng thái duyệt. Tra ở /practice, /write/:id, /teacher/content, /admin/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `questionId` | Đầu đề ổn định trong kho | Q-01 | varchar(191) · FK → `questions.id` |
| `versionNo` | Số thứ tự phiên bản trong cùng đề hoặc lần làm | 2 | int |
| `title` | Tiêu đề của phiên bản đề | Public transport | longtext |
| `task` | Loại bài viết IELTS | Task 2 | varchar(191) |
| `type` | Dạng đề trong Task | Opinion | varchar(191) · Đối chiếu danh mục type trong mã. |
| `topic` | Chủ đề nội dung | Giáo dục | varchar(191) · Đối chiếu danh mục topic trong mã. |
| `skills` | Các mã kỹ năng viết gắn với bản đề | ["TR","CC"] | json |
| `prompt` | Nội dung đề giao cho người viết | Discuss both views… | longtext |
| `source` | Nguồn gốc học liệu | Đề tự biên soạn | longtext |
| `rights` | Căn cứ quyền sử dụng học liệu | Tác giả cho phép sử dụng | longtext · cho phép NULL |
| `imageUrl` | Địa chỉ hoặc dữ liệu ảnh của đề | data:image/png;base64,… (rút gọn) | longtext · cho phép NULL |
| `referenceData` | Dữ liệu đối chiếu cho hình hoặc nội dung đề | {"years":[2020,2025]} (minh họa) | json · cho phép NULL |
| `premium` | Bản đề yêu cầu quyền truy cập khóa học | 1 | tinyint(1) |
| `status` | Trạng thái nháp, chờ duyệt, đã duyệt hoặc đã xuất bản | published | varchar(191) |
| `authorId` | Giảng viên được giao soạn hoặc tác giả bản đề | U-tác-giả | varchar(191) · cho phép NULL · FK → `users.id` |
| `reviewerId` | Giảng viên phản biện bản đề | U-phản-biện | varchar(191) · cho phép NULL · FK → `users.id` |
| `rationale` | Lý do hoặc kết luận của lần phản biện | Hình và số liệu khớp | longtext · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`questionId`, `versionNo`).

MySQL kiểm `skills` là mảng JSON và chỉ nhận kỹ năng tương thích với Task. Task 1 dùng TA, Task 2 dùng TR. Hai Task đều dùng CC, LR, GRA.

<a id="bang-editorial-assignments"></a>

### Nhiệm vụ soạn đề · `editorial_assignments`

Một yêu cầu của admin giao cho tác giả soạn một đề, có hạn và bản đề đầu ra. Tra ở /admin/content, /teacher/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `authorId` | Giảng viên được giao soạn hoặc tác giả bản đề | U-tác-giả | varchar(191) · FK → `users.id` |
| `assignedById` | Quản trị viên giao nhiệm vụ biên soạn | U-admin | varchar(191) · FK → `users.id` |
| `task` | Loại bài viết IELTS | Task 2 | varchar(191) |
| `brief` | Nội dung yêu cầu biên soạn | Soạn đề Task 2 về giao thông | longtext |
| `dueAt` | Hạn hoàn thành | 2026-12-07 08:00 | datetime(3) |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | varchar(191) · cho phép NULL · FK → `question_versions.id` |

Khóa duy nhất: (`questionVersionId`).

<a id="bang-editorial-events"></a>

### Lịch sử duyệt bản đề · `editorial_events`

Một lần tạo, gửi duyệt, phản biện hoặc xuất bản một phiên bản đề. Tra ở /teacher/content, /admin/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `actorId` | Người thực hiện hành động | U-admin | varchar(191) · FK → `users.id` |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | varchar(191) · FK → `question_versions.id` |
| `action` | Thao tác trong vòng đời bản đề | approve | longtext |
| `reason` | Lý do phản biện hoặc căn cứ xuất bản | Nguồn và hình đã được duyệt | longtext · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

<a id="bang-taxonomy-items"></a>

### Danh mục chủ đề, dạng đề và mã lỗi · `taxonomy_items`

Một mã phân loại có tên hiển thị và trạng thái sử dụng. Tra ở /admin/settings, /teacher/content, chọn mã lỗi cho AI.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `kind` | Nhóm danh mục cho chủ đề, dạng đề hoặc mã lỗi | issue | varchar(191) |
| `code` | Mã ổn định trong một loại danh mục | vocabulary | varchar(191) |
| `label` | Tên dễ đọc để hiển thị | Từ vựng | longtext |
| `active` | Đang hoạt động hoặc được phép sử dụng | 1 | tinyint(1) |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`kind`, `code`).

<a id="bang-assessment-sessions"></a>

### Phiên kiểm tra có giờ · `assessment_sessions`

Một lần kiểm tra của người học có mục đích và hạn chung cho các bài thuộc phiên. Tra ở /assessment, /write/:id, bài tuần có giờ.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `purpose` | Loại phiên đầu vào, định kỳ hoặc tuần | entry | varchar(191) |
| `startedAt` | Thời điểm bắt đầu | 2026-11-30 08:00 | datetime(3) |
| `deadline` | Hạn máy chủ chốt phiên kiểm tra | 2026-11-30 09:00 | datetime(3) |
| `submittedAt` | Mốc chốt phiên, được giới hạn bởi hạn thi | 2026-11-30 08:55 | datetime(3) · cho phép NULL |

<a id="bang-essays"></a>

### Lần làm bài viết · `essays`

Một người học mở một bản đề để viết. Cùng người, cùng đề vẫn có thể có nhiều lần làm. Tra ở /practice, /write/:id, /history.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | varchar(191) · FK → `question_versions.id` |
| `assessmentSessionId` | Phiên kiểm tra chứa lần làm bài này, có thể trống khi tự luyện | S-thi-01 | varchar(191) · cho phép NULL · FK → `assessment_sessions.id` |
| `mode` | Chế độ luyện tập hoặc kiểm tra | practice | varchar(191) |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`assessmentSessionId`, `questionVersionId`).

<a id="bang-drafts"></a>

### Bản nháp đang viết · `drafts`

Nội dung và dàn ý hiện tại của một lần làm, cập nhật sau mỗi lần lưu thành công. Tra ở /write/:id.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `essayId` | Lần làm bài mà dòng này thuộc về | E-01 | varchar(191) · PK · FK → `essays.id` |
| `text` | Nội dung hiện tại, có thể thay đổi sau lần lưu tiếp theo | Public transport should… | longtext |
| `outline` | Dàn ý đang lưu | Mở bài → lý do → ví dụ | longtext |
| `revision` | Số lần lưu dùng để nhận diện bản nháp | 3 | int |
| `savedAt` | Thời điểm lưu nháp thành công | 2026-11-30 08:20 | datetime(3) |

Mỗi lần làm có tối đa một dòng nháp vì `essayId` đồng thời là khóa chính và khóa ngoại. Hai lần ghi dựa trên cùng revision được backend kiểm xung đột.

<a id="bang-essay-versions"></a>

### Phiên bản bài viết đã chốt · `essay_versions`

Một ảnh chụp nội dung tại lần chốt V1, V2… của một lần làm. Tra ở /history, /group, /reviews, chấm AI.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `essayId` | Lần làm bài mà dòng này thuộc về | E-01 | varchar(191) · FK → `essays.id` |
| `versionNo` | Số thứ tự phiên bản trong cùng đề hoặc lần làm | 2 | int |
| `parentVersionId` | Phiên bản bài viết ngay trước bản sửa này | V-01 | varchar(191) · cho phép NULL · FK → `essay_versions.id` |
| `draftRevision` | Số revision của bản nháp đã được chốt | 3 | int |
| `text` | Nội dung cố định của bản đã chốt | Public transport should… | longtext |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `contentHash` | Dấu băm của văn bản đã chốt | chuỗi SHA-256 minh họa | varchar(191) |

Khóa duy nhất: (`essayId`, `draftRevision`) và (`essayId`, `versionNo`).

<a id="bang-version-submission-keys"></a>

### Dấu nhận biết lần chốt bài · `version_submission_keys`

Một mã thao tác gắn với người học, nội dung yêu cầu và phiên bản đã tạo để bấm lại trả đúng bản cũ. Sử dụng tại Nút chốt phiên bản ở /write/:id.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · Theo mã ứng dụng → users.id (người chốt). |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | varchar(191) |
| `fingerprint` | Dấu nhận diện yêu cầu chốt để so sánh khi dùng lại khóa | chuỗi băm minh họa | varchar(191) |
| `versionId` | Phiên bản bài đã trả cho lần chốt này | V-01 | varchar(191) · FK → `essay_versions.id` |

Khóa duy nhất: (`learnerId`, `key`).

<a id="bang-course-groups"></a>

### Nhóm lớp của khóa · `course_groups`

Một nhóm có tên khóa và có thể có giảng viên phụ trách. Tra ở /group, /teacher/group, /admin/settings.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `name` | Tên hiển thị | WF-01 | longtext |
| `courseTitle` | Tên khóa mà nhóm đang học | Writing Foundation | longtext |
| `teacherId` | Giảng viên phụ trách hoặc thực hiện thao tác | U-GV | varchar(191) · cho phép NULL · FK → `users.id` |

<a id="bang-enrollments"></a>

### Ghi danh vào nhóm · `enrollments`

Quyền của một người học vào một nhóm từ ngày bắt đầu đến ngày hết hạn, do một đơn cấp. Tra ở /group, /account, mở đề của khóa.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `groupId` | Nhóm lớp liên quan | wf-01 | varchar(191) · FK → `course_groups.id` |
| `orderId` | Đơn mua đã cấp quyền lợi này | O-01 | varchar(191) · FK → `orders.id` |
| `startsAt` | Thời điểm bắt đầu quyền vào nhóm | 2026-11-30 08:00 | datetime(3) |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | datetime(3) |

Khóa duy nhất: (`orderId`).

<a id="bang-assignments"></a>

### Bài giao theo tuần · `assignments`

Đề, chế độ và lịch của một tuần trong một nhóm. Tra ở /teacher/group, /group.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `groupId` | Nhóm lớp liên quan | wf-01 | varchar(191) · FK → `course_groups.id` |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | varchar(191) · FK → `question_versions.id` |
| `title` | Tiêu đề hiển thị | Bài viết tuần 2 | longtext |
| `week` | Số thứ tự tuần trong nhóm | 2 | int |
| `mode` | Chế độ luyện tập hoặc kiểm tra | practice | varchar(191) |
| `opensAt` | Giờ mở bài tuần nếu đặt lịch riêng | 2026-11-30 08:00 | datetime(3) · cho phép NULL |
| `dueAt` | Hạn nộp theo lịch giảng viên. Khi trống, tính từ ngày ghi danh và số tuần | 2026-12-07 08:00 | datetime(3) · cho phép NULL |

Khóa duy nhất: (`groupId`, `week`).

Backend giới hạn tuần 1–4. Nếu lịch riêng bỏ trống, thời hạn mặc định của tuần N là ngày ghi danh + N × 7 ngày, tối đa đến lúc khóa hết hạn.

<a id="bang-assignment-submissions"></a>

### Biên nhận nộp bài tuần · `assignment_submissions`

Một phiên bản bài viết đã được nhận cho một tuần của một lượt ghi danh. Tra ở /group, tiến độ ở /teacher/group.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `assignmentId` | Bài giao theo tuần có biên nhận này | W-02 | varchar(191) · FK → `assignments.id` |
| `enrollmentId` | Lượt ghi danh xác định học viên và nhóm của họ | EN-01 | varchar(191) · FK → `enrollments.id` |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | varchar(191) · FK → `essay_versions.id` |
| `submittedAt` | Thời điểm cấp biên nhận hoàn thành bài tuần | 2026-11-30 08:55 | datetime(3) |

Khóa duy nhất: (`assignmentId`, `enrollmentId`).

<a id="bang-group-exercises"></a>

### Bài bổ trợ cá nhân · `group_exercises`

Một bài bổ trợ giảng viên giao cho một học viên đã ghi danh, cùng câu trả lời nếu đã nộp. Tra ở /teacher/group, /group.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `enrollmentId` | Lượt ghi danh xác định học viên và nhóm của họ | EN-01 | varchar(191) · FK → `enrollments.id` |
| `teacherId` | Giảng viên phụ trách hoặc thực hiện thao tác | U-GV | varchar(191) · FK → `users.id` |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | varchar(191) · FK → `question_versions.id` |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | varchar(191) |
| `instruction` | Yêu cầu bổ trợ giao riêng | Viết lại câu nêu luận điểm | longtext |
| `answer` | Câu trả lời của học viên cho bài bổ trợ | The main reason is… | longtext · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `submittedAt` | Thời điểm ghi nhận đã nộp | 2026-11-30 08:55 | datetime(3) · cho phép NULL |

Khóa duy nhất: (`teacherId`, `key`).

<a id="bang-products"></a>

### Gói được bán · `products`

Một loại hàng có giá và quyền lợi hiện hành, như khóa Task 2 hoặc lượt chấm lẻ. Tra ở /courses, /checkout/:productId, /admin/settings.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `kind` | Loại nghiệp vụ | course | varchar(191) |
| `title` | Tên gói trên trang mua | Writing Foundation | longtext |
| `credits` | Số lượt chấm đi kèm gói | 2 | int |
| `durationDays` | Số ngày hiệu lực của gói khóa | 28 | int · cho phép NULL |
| `task` | Loại bài viết IELTS | Task 2 | varchar(191) · cho phép NULL |
| `groupId` | Nhóm lớp liên quan | wf-01 | varchar(191) · cho phép NULL · FK → `course_groups.id` |
| `priceVnd` | Giá hiện hành của gói, tính bằng đồng | 499000 | int |

Khóa duy nhất: (`kind`).

<a id="bang-payment-methods"></a>

### Phương thức thanh toán · `payment_methods`

Một phương thức có thể bật để hiển thị khi đặt mua. Hai mã demo được backend hỗ trợ. Tra ở /checkout/:productId.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã phương thức dùng ở checkout | demo_bank | varchar(191) · PK |
| `label` | Tên hiển thị của phương thức | Chuyển khoản (minh họa) | varchar(191) |
| `enabled` | Có hiển thị cho người đặt mua hay không | 1 | tinyint(1) |

<a id="bang-orders"></a>

### Đơn mua và kết quả xác nhận · `orders`

Một giao dịch đặt mua, giữ bản sao thông tin sản phẩm lúc đặt cùng trạng thái xử lý. Tra ở /checkout/:productId, /orders/:orderId, /account/orders, /admin.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `productId` | Gói được chọn trong đơn | P-01 | varchar(191) · FK → `products.id` |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | varchar(191) |
| `status` | Trạng thái hiện tại | pending | varchar(191) |
| `kind` | Loại sản phẩm được sao lại lúc đặt | course | varchar(191) |
| `title` | Tên gói được sao lại lúc đặt | Writing Foundation | longtext |
| `credits` | Số lượt cam kết theo đơn lúc đặt | 2 | int |
| `durationDays` | Số ngày quyền lợi được chụp lúc đặt khóa | 28 | int · cho phép NULL |
| `task` | Giới hạn Task được chụp lúc đặt | Task 2 | varchar(191) · cho phép NULL |
| `groupId` | Mã nhóm dự kiến cấp theo cấu hình lúc đặt | wf-01 | varchar(191) · cho phép NULL · Bản chụp từ products.groupId → course_groups.id. |
| `reference` | Mã tham chiếu giao dịch dùng khi admin đối soát | GD-minh-hoa | longtext · cho phép NULL |
| `reason` | Lý do xác nhận hoặc từ chối đơn | Đã kiểm tra giao dịch | longtext · cho phép NULL |
| `handledById` | Admin đã quyết định đơn đối soát | U-admin | varchar(191) · cho phép NULL · FK → `users.id` |
| `handledAt` | Thời điểm xử lý đơn | 2026-11-30 08:05 | datetime(3) · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `amountVnd` | Số tiền của đơn lúc mua, tính bằng đồng | 499000 | int · cho phép NULL |
| `paymentMethodId` | Phương thức đã chọn ở checkout | demo_bank | varchar(191) · cho phép NULL · FK → `payment_methods.id` |
| `contactName` | Tên người liên hệ ghi tại lúc đặt | Học viên A | varchar(191) · cho phép NULL |
| `contactEmail` | Email liên hệ ghi tại lúc đặt | hocvien@example.invalid | varchar(254) · cho phép NULL |

Khóa duy nhất: (`learnerId`, `key`).

<a id="bang-credit-grants"></a>

### Nguồn lượt chấm đã cấp · `credit_grants`

Số lượt một đơn cấp cho một người học, số còn lại, giới hạn Task và hạn dùng. Tra ở /reviews, /account, /progress.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `orderId` | Đơn mua đã cấp quyền lợi này | O-01 | varchar(191) · FK → `orders.id` |
| `kind` | Loại nghiệp vụ | course | varchar(191) |
| `task` | Giới hạn Task của nguồn lượt. Lượt lẻ có thể không giới hạn Task | Task 2 | varchar(191) · cho phép NULL |
| `issued` | Tổng lượt ban đầu được cấp từ đơn này | 2 | int |
| `remaining` | Số lượt còn lại từ chính nguồn này | 1 | int |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | datetime(3) · cho phép NULL |

Khóa duy nhất: (`orderId`).

MySQL giới hạn `remaining` từ 0 đến `issued`. Một nguồn theo một đơn nhờ khóa duy nhất `orderId`.

<a id="bang-credit-ledger"></a>

### Sổ phát sinh lượt chấm · `credit_ledger`

Một lần cộng hoặc trừ vào một nguồn lượt, gắn yêu cầu chấm khi có. Sử dụng tại Xác nhận đơn, gửi giảng viên chấm, hủy yêu cầu.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `grantId` | Nguồn lượt có biến động | G-01 | varchar(191) · FK → `credit_grants.id` |
| `eventKey` | Khóa sự kiện để ghi đúng một lần | debit:R-01 | varchar(191) |
| `reviewId` | Yêu cầu giảng viên chấm bài liên quan | R-01 | varchar(191) · cho phép NULL · FK → `review_requests.id` |
| `delta` | Mức thay đổi số lượt có dấu, cộng khi cấp hoặc hoàn, trừ khi gửi chấm | -1 | int |
| `reason` | Mã nghiệp vụ giải thích biến động lượt | review_requested | longtext |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`eventKey`).

Tổng `delta` theo `grantId` dùng để đối chiếu với `credit_grants.remaining`. Khi cấp lượt ban đầu, `reviewId` có thể trống.

<a id="bang-review-requests"></a>

### Yêu cầu giảng viên chấm · `review_requests`

Một người học dùng một nguồn lượt để gửi một phiên bản bài viết cho người chấm. Tra ở /reviews, /teacher, /admin/reviews.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | varchar(191) · FK → `users.id` |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | varchar(191) · FK → `essay_versions.id` |
| `creditGrantId` | Nguồn lượt được chọn để trả cho lần chấm | G-01 | varchar(191) · FK → `credit_grants.id` |
| `assignedTeacherId` | Giảng viên hiện được giao chấm. Bài lượt lẻ đang chờ nhận có thể chưa có người chấm. | U-GV hoặc NULL | varchar(191) · NULL · FK → `users.id` · ON DELETE RESTRICT |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | varchar(191) |
| `task` | Loại bài viết IELTS | Task 2 | varchar(191) |
| `status` | Trạng thái chờ, đang chấm, đã trả hoặc đã hủy | waiting | varchar(191) |
| `reason` | Lý do hủy nếu yêu cầu đã hủy | Giảng viên không thể nhận bài | longtext · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `dueAt` | Hạn trả dự kiến của giảng viên | 2026-12-02 08:00 | datetime(3) |
| `returnedAt` | Thời điểm trả kết quả cho học viên | 2026-12-01 14:00 | datetime(3) · cho phép NULL |

Khóa duy nhất: (`learnerId`, `key`).

Chỉ mục biểu thức `review_active_version` giới hạn mỗi phiên bản còn tối đa một yêu cầu có trạng thái khác `cancelled`. Yêu cầu đã trả vẫn giữ chỗ.

<a id="bang-teacher-evaluations"></a>

### Phiếu điểm giảng viên · `teacher_evaluations`

Bốn điểm tiêu chí và lời nhận xét của một yêu cầu chấm, có thể còn là nháp. Tra ở /teacher, /reviews, /progress.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `reviewId` | Yêu cầu giảng viên chấm bài liên quan | R-01 | varchar(191) · PK · FK → `review_requests.id` |
| `scores` | Bốn điểm theo thứ tự TA hoặc TR, CC, LR, GRA | [6.5,6,7,6] | json |
| `evidence` | Trích nguyên văn từ bài viết, có thể để chuỗi rỗng | Public transport should… | longtext |
| `note` | Nhận xét chung của giảng viên | Luận điểm rõ, ví dụ còn ngắn. | longtext |
| `suggestion` | Gợi ý sửa của giảng viên | Thêm một ví dụ cụ thể. | longtext |
| `publishedAt` | Thời điểm công bố phiếu điểm | NULL khi còn nháp | datetime(3) · cho phép NULL |

API kiểm đúng bốn điểm từ 0 đến 9, bước 0,5. Chỉ hiển thị cho người học khi yêu cầu đã trả. Thứ tự là TA (Task 1) hoặc TR (Task 2), rồi CC, LR, GRA.

<a id="bang-review-events"></a>

### Nhật ký điều phối chấm · `review_events`

Một lần admin đổi người chấm hoặc hủy yêu cầu, có tác nhân và lý do. Tra ở /admin/reviews.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `reviewId` | Yêu cầu giảng viên chấm bài liên quan | R-01 | varchar(191) · FK → `review_requests.id` |
| `actorId` | Người thực hiện hành động | U-admin | varchar(191) · FK → `users.id` |
| `action` | Hành động đã xảy ra | reassign | longtext |
| `reason` | Lý do xử lý được lưu cùng bản ghi | Điều chỉnh phân công | longtext |
| `teacherId` | Mã giảng viên mới trong lần điều phối lại | U-GV-02 | varchar(191) · cho phép NULL · Theo mã ứng dụng → users.id (người mới nhận bài). |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

<a id="bang-ai-configs"></a>

### Cấu hình chấm và góp ý AI · `ai_configs`

Một cấu hình model và hướng dẫn, có mốc thử và kích hoạt. Tra ở /admin/settings.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `label` | Tên bộ cấu hình do admin đặt | Góp ý Task 2 | longtext |
| `model` | Mã model được chọn để xử lý | model-demo | varchar(191) |
| `instructions` | Hướng dẫn bổ sung cho model | Giải thích góp ý bằng ví dụ | longtext |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `createdById` | Mã quản trị viên tạo cấu hình | U-admin | varchar(191) · Theo mã ứng dụng → users.id (admin tạo). |
| `testedAt` | Thời điểm thử cấu hình thành công | 2026-11-30 08:10 | datetime(3) · cho phép NULL |
| `testedTask` | Task dùng để thử cấu hình | Task 1 | varchar(191) · cho phép NULL |
| `activatedAt` | Thời điểm kích hoạt cấu hình | 2026-11-30 08:15 | datetime(3) · cho phép NULL |
| `active` | Đang hoạt động hoặc được phép sử dụng | 1 | tinyint(1) |

<a id="bang-ai-conversations"></a>

### Ngữ cảnh hội thoại về bài viết · `ai_conversations`

Một cuộc trao đổi gắn với đúng revision nháp hoặc phiên bản bài đã chốt. Tra ở /write/:id, xem lại phản hồi.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `essayId` | Lần làm bài mà dòng này thuộc về | E-01 | varchar(191) · FK → `essays.id` |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | varchar(191) · cho phép NULL · FK → `essay_versions.id` |
| `revision` | Revision của bản nháp dùng để hỏi, trống khi hỏi trên bản đã chốt | 3 | int · cho phép NULL |
| `contextKey` | Khóa phân biệt bản nháp hoặc bản chốt làm ngữ cảnh | d:3 | varchar(220) |
| `text` | Bản sao nội dung bài tại mốc dùng để trò chuyện | Public transport should… | longtext |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`essayId`, `contextKey`).

<a id="bang-ai-jobs"></a>

### Yêu cầu và kết quả xử lý AI · `ai_jobs`

Một lượt hỏi đáp hoặc một yêu cầu chấm toàn bài. Điểm AI nằm ở đây. Tra ở /write/:id, /history, /progress.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `ownerId` | Người học sở hữu yêu cầu AI | U-01 | varchar(191) · FK → `users.id` |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | varchar(191) · cho phép NULL · FK → `essay_versions.id` |
| `conversationId` | Cuộc hội thoại chứa lượt hỏi đáp này | C-01 | varchar(191) · cho phép NULL · FK → `ai_conversations.id` |
| `operationKey` | Khóa nhận biết yêu cầu AI để xử lý gửi lặp | evaluate:V-01 | varchar(220) |
| `requestHash` | Dấu băm dùng để đối chiếu nội dung yêu cầu | chuỗi băm minh họa | varchar(191) |
| `kind` | Loại yêu cầu hỏi đáp hoặc chấm toàn bài | evaluation | varchar(191) |
| `status` | Trạng thái xếp hàng, đang chạy, hoàn tất hoặc lỗi | processing | varchar(191) |
| `stage` | Giai đoạn chat, chấm điểm hoặc giải thích | scoring | varchar(191) |
| `question` | Câu người học hỏi AI | Đoạn này có rõ luận điểm chưa? | longtext · cho phép NULL |
| `selectedText` | Đoạn bài người học chọn để hỏi | Public transport should… | longtext · cho phép NULL |
| `selectedRange` | Vị trí UTF-16 của đoạn hỏi trên revision hoặc bản nộp được lưu | `{"start":0,"end":22,"contextKey":"d:3"}` | json · NULL |
| `input` | Ảnh chụp ngữ cảnh đưa vào job, gồm bài viết và thông tin đề | {"task":"Task 2","text":"…"} (trích) | json |
| `scoring` | Điểm AI theo từng tiêu chí ở giai đoạn chấm, có `evidenceAnchor` khi xác định được vị trí dẫn chứng | {"criteria":[{"criterion":"TR","score":6.5}]} (trích) | json · cho phép NULL |
| `explanation` | Giải thích điểm, lỗi ưu tiên và dẫn chứng sửa | {"summary":"…","priorities":[…]} (rút gọn) | json · cho phép NULL |
| `answer` | Câu trả lời đã hoàn thành | Hãy bổ sung ví dụ ở đoạn hai. | longtext · cho phép NULL |
| `partialAnswer` | Phần câu trả lời AI đã nhận khi đang truyền | Hãy bổ sung… | longtext · cho phép NULL |
| `errorCode` | Mã lỗi khi xử lý yêu cầu AI | NULL khi thành công | varchar(191) · cho phép NULL |
| `model` | Mã model được chọn để xử lý | model-demo | varchar(191) |
| `providerBase` | Địa chỉ gốc dịch vụ AI gắn với job | https://ai.example.invalid/v1 | longtext |
| `promptVersion` | Phiên bản hướng dẫn hệ thống ghim cho job | writing-feedback-2 | varchar(191) |
| `rubricVersion` | Phiên bản bộ tiêu chí ghim cho job | academic-writing-1 | varchar(191) |
| `configId` | Cấu hình AI đã dùng | CFG-01 | varchar(191) · cho phép NULL · FK → `ai_configs.id` |
| `attempts` | Số lần tiến trình xử lý đã nhận job hoặc giai đoạn của job | 2 | int |
| `lease` | Mã giữ quyền xử lý job của tiến trình hiện tại | mã UUID minh họa | varchar(191) · cho phép NULL |
| `leaseUntil` | Hạn giữ quyền xử lý trước khi job có thể được nhận lại | 2026-11-30 08:03 | datetime(3) · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `updatedAt` | Mốc admin và luồng phát kết quả dùng để nhận biết thay đổi. Hiện chỉ được mặc định khi tạo | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`ownerId`, `operationKey`).

<a id="bang-ai-invocations"></a>

### Lần gọi nhà cung cấp AI · `ai_invocations`

Một lần gọi cho một giai đoạn của job hoặc một lần thử cấu hình, kèm thời gian và mức dùng. Sử dụng tại Thử cấu hình ở /admin/settings, thống kê ở /admin.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `jobId` | Yêu cầu xử lý AI liên quan | J-01 | varchar(191) · cho phép NULL · FK → `ai_jobs.id` |
| `configId` | Cấu hình AI đã dùng | CFG-01 | varchar(191) · cho phép NULL · FK → `ai_configs.id` |
| `stage` | Giai đoạn chat, chấm điểm hoặc giải thích | scoring | varchar(191) |
| `model` | Mã model được chọn để xử lý | model-demo | varchar(191) |
| `startedAt` | Thời điểm bắt đầu | 2026-11-30 08:00 | datetime(3) |
| `finishedAt` | Thời điểm kết thúc lần gọi | 2026-11-30 08:01 | datetime(3) · cho phép NULL |
| `httpStatus` | Mã HTTP từ nhà cung cấp nếu có | 200 | int · cho phép NULL |
| `inputTokens` | Số token đầu vào nếu được báo cáo | 520 | int · cho phép NULL |
| `outputTokens` | Số token đầu ra nếu được báo cáo | 180 | int · cho phép NULL |
| `totalTokens` | Tổng token nếu có số liệu | 700 | int · cho phép NULL |
| `cost` | Chi phí của lần gọi nếu có | 0.002 | decimal(65,30) · cho phép NULL |
| `currency` | Đơn vị tiền của chi phí | USD | varchar(191) · cho phép NULL |

Lần thử cấu hình có thể có `configId` và để trống `jobId`. Chi phí trống có nghĩa là chưa có số liệu.

<a id="bang-support-tickets"></a>

### Phiếu báo lỗi · `support_tickets`

Một vấn đề người dùng gửi, có thể gắn đề, yêu cầu AI và người xử lý. Tra ở /support, /admin/support.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `userId` | Người gửi phiếu báo lỗi | U-01 | varchar(191) · FK → `users.id` |
| `questionId` | Đầu đề ổn định trong kho | Q-01 | varchar(191) · cho phép NULL · FK → `questions.id` |
| `jobId` | Yêu cầu xử lý AI liên quan | J-01 | varchar(191) · cho phép NULL · FK → `ai_jobs.id` |
| `resolvedById` | Admin đã xử lý phiếu | U-admin | varchar(191) · cho phép NULL · FK → `users.id` |
| `text` | Nội dung sự cố mà người gửi mô tả | Ảnh minh họa của đề hiển thị sai. | longtext |
| `status` | Trạng thái phiếu hỗ trợ | open | varchar(191) |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |
| `resolvedAt` | Thời điểm xử lý phiếu | 2026-12-01 09:00 | datetime(3) · cho phép NULL |

<a id="bang-support-attachments"></a>

### Ảnh đính kèm phiếu · `support_attachments`

Dữ liệu của một ảnh đi cùng một phiếu báo lỗi. Sử dụng tại Đính kèm hoặc mở ảnh tại /support, /admin/support.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `ticketId` | Phiếu báo lỗi chứa ảnh | T-01 | varchar(191) · PK · FK → `support_tickets.id` |
| `name` | Tên tệp ảnh gửi kèm | anh-loi.png | longtext |
| `mime` | Loại nội dung của ảnh | image/png | varchar(191) |
| `bytes` | Dữ liệu ảnh dạng nhị phân | dãy byte của ảnh PNG | mediumblob |

MySQL giới hạn ảnh PNG/JPEG, từ 1 đến 262.144 byte. Xóa phiếu sẽ xóa ảnh đi kèm.

<a id="bang-notifications"></a>

### Nội dung thông báo · `notifications`

Một thông báo chung với nội dung và nơi cần mở, có thể gửi cho nhiều người. Tra ở /notifications, thông báo nhóm và sự kiện đơn hoặc bài chấm.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `eventKey` | Khóa của sự kiện phát sinh thông báo | published:R-01 | varchar(191) |
| `kind` | Loại sự kiện mà thông báo đại diện | feedback | varchar(191) |
| `title` | Tiêu đề người nhận nhìn thấy | Bài Task 2 của bạn đã được chấm | varchar(191) |
| `body` | Nội dung thông báo | Bài viết của bạn đã được chấm | text |
| `target` | Đường dẫn trong ứng dụng để mở từ thông báo | /reviews?review=R-01 | varchar(191) · cho phép NULL |
| `senderId` | Mã người gửi tại lúc gửi nếu có | U-GV | varchar(191) · cho phép NULL · Bản chụp từ users.id khi có người gửi. |
| `senderName` | Tên người gửi được chụp tại lúc gửi | Giảng viên A | varchar(191) · cho phép NULL |
| `senderRole` | Vai trò người gửi tại lúc gửi | teacher | varchar(191) · cho phép NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | datetime(3) |

Khóa duy nhất: (`eventKey`).

<a id="bang-notification-deliveries"></a>

### Hộp thư theo người nhận · `notification_deliveries`

Một thông báo đến một người cụ thể, kèm thời điểm người đó đọc. Sử dụng tại Chuông thông báo, /notifications.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(191) · PK |
| `notificationId` | Thông báo chung được gửi đến hộp thư | N-01 | varchar(191) · FK → `notifications.id` |
| `recipientId` | Người nhận bản thông báo này | U-01 | varchar(191) · FK → `users.id` |
| `readAt` | Thời điểm riêng người nhận đánh dấu đã đọc | NULL khi chưa đọc | datetime(3) · cho phép NULL |

Khóa duy nhất: (`notificationId`, `recipientId`).

<a id="bang-operation-locks"></a>

### Khóa đồng bộ nghiệp vụ · `operation_locks`

Một dòng có tên cố định để các giao dịch cùng thao tác lần lượt khi cấu hình cần nhất quán. Sử dụng tại Nội bộ khi quản lý admin, cấu hình AI, danh mục.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Tên thao tác dùng để khóa dòng khi nhiều giao dịch cùng thực hiện | ai-config | varchar(191) · PK |

Migration tạo sẵn các khóa `admin-bootstrap`, `ai-config`, `taxonomy`. Backend khóa dòng trong giao dịch bằng SELECT … FOR UPDATE.

<a id="bang--prisma-migrations"></a>

### Lịch sử nâng cấp cấu trúc DB · `_prisma_migrations`

Một lần Prisma ghi nhận việc áp một migration, kèm tên, checksum và kết quả. Sử dụng tại Công cụ triển khai database.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã định danh của dòng này | mã minh họa 01 | varchar(36) · PK |
| `checksum` | Dấu kiểm tra nội dung tệp migration | chuỗi băm minh họa | varchar(64) |
| `finished_at` | Thời điểm Prisma ghi nhận áp migration hoàn tất | 2026-11-28 09:01 | datetime(3) · cho phép NULL |
| `migration_name` | Tên thư mục migration | 202611280003_notifications | varchar(255) |
| `logs` | Thông tin chi tiết khi áp migration gặp lỗi | NULL | text · cho phép NULL |
| `rolled_back_at` | Thời điểm đánh dấu lần áp này đã được hoàn tác | NULL | datetime(3) · cho phép NULL |
| `started_at` | Thời điểm Prisma bắt đầu áp migration | 2026-11-28 09:00 | datetime(3) |
| `applied_steps_count` | Số bước áp dụng Prisma ghi nhận | 1 | int unsigned |

Prisma quản lý bảng này ngoài 38 model của ứng dụng. Tra theo `migration_name` để biết bản nâng cấp nào đã áp thành công.
