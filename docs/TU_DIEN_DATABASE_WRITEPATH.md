# Từ điển database WritePath

**Tra nhanh trên MySQL Workbench:** Nếu muốn đọc đề, mở `question_versions.prompt`. Nếu muốn đọc bài học viên đã chốt, mở `essay_versions.text`. Nếu muốn biết tuần nào đã nộp, mở `assignment_submissions`. Điểm do AI và giảng viên chấm nằm ở hai bảng khác nhau.

Đối chiếu information_schema của MySQL 8.4.13 trên schema writepath_test ngày 06/12/2026, với 7 migration đã áp dụng. Có **38 bảng ứng dụng, 289 cột, 65 khóa ngoại và 6 CHECK**. MySQL còn có 1 bảng lịch sử migration do Prisma quản lý. Ví dụ trong các bảng dùng dữ liệu minh họa.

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

**Cách đọc.** PK là khóa chính. FK chỉ quan hệ MySQL thực thi. UNIQUE ghi theo cột hoặc cả tổ hợp. NULL và NOT NULL mô tả khả năng để trống. DEFAULT ghi giá trị mặc định có trong metadata MySQL. Khóa ngoại ở mốc này đều có ON UPDATE CASCADE. Hành vi ON DELETE ghi ở từng cột. Các kiểm tra riêng của backend được chú thích ở từng bảng. UUID và CUID có thể do Prisma Client hoặc mã sinh khi tạo bản ghi.

<a id="bang-users"></a>

### Tài khoản · `users`

Một người đăng nhập vào WritePath, với tên, email và vai trò. Sử dụng tại Đăng nhập, /account, /admin/users.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã tài khoản dùng để liên kết phiên đăng nhập, bài viết, quyền và giao dịch. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `email` | Địa chỉ dùng đăng nhập, đã chuẩn hóa | hocvien@example.invalid | `varchar(254)`. NOT NULL. UNIQUE |
| `displayName` | Tên dùng trên giao diện | Học viên A | `varchar(191)`. NOT NULL |
| `passwordHash` | Bản băm dùng kiểm tra mật khẩu | chuỗi băm minh họa | `varchar(191)`. NOT NULL |
| `role` | Vai trò truy cập hệ thống | learner | `varchar(191)`. NOT NULL. DEFAULT 'learner' |
| `active` | Đang hoạt động hoặc được phép sử dụng | 1 | `tinyint(1)`. NOT NULL. DEFAULT 1 |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

CHECK normalized_email yêu cầu email đã bỏ khoảng trắng hai đầu và viết thường. CHECK supported_role giới hạn role trong learner, teacher và admin.

<a id="bang-sessions"></a>

### Phiên đăng nhập · `sessions`

Một lần đăng nhập còn có thể được máy chủ xác thực qua cookie. Sử dụng tại Đăng nhập, đăng xuất, khôi phục phiên khi tải trang.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã phiên đăng nhập dùng để quản lý và thu hồi quyền truy cập của phiên. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `tokenHash` | Bản băm của mã xác thực | chuỗi băm minh họa | `varchar(191)`. NOT NULL. UNIQUE |
| `csrfHash` | Bản băm mã kiểm tra khi gửi yêu cầu thay đổi dữ liệu trong phiên | chuỗi băm minh họa | `varchar(191)`. NOT NULL |
| `userId` | Tài khoản gắn với bản ghi | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa CASCADE) |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | `datetime(3)`. NOT NULL |

<a id="bang-password-resets"></a>

### Liên kết đặt lại mật khẩu · `password_resets`

Một mã dùng để xác nhận yêu cầu đặt mật khẩu mới trước hạn. Tra ở /forgot-password, /reset-password.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `tokenHash` | Bản băm của mã xác thực | chuỗi băm minh họa | `varchar(191)`. NOT NULL. PK |
| `userId` | Tài khoản gắn với bản ghi | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa CASCADE) |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | `datetime(3)`. NOT NULL |

<a id="bang-teacher-permissions"></a>

### Quyền giảng viên theo Task · `teacher_permissions`

Bộ ba quyền soạn đề, phản biện đề và chấm bài của một giảng viên cho một Task. Tra ở /admin/users/teachers, /teacher, /teacher/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `userId` | Tài khoản giảng viên được cấu hình quyền | U-GV | `varchar(191)`. NOT NULL. thuộc PK ghép. FK → users.id (xóa CASCADE) |
| `task` | Loại bài viết IELTS | Task 2 | `varchar(191)`. NOT NULL. thuộc PK ghép |
| `author` | Được soạn đề cho Task này | 1 | `tinyint(1)`. NOT NULL. DEFAULT 0 |
| `review` | Được phản biện đề của tác giả khác cho Task này | 1 | `tinyint(1)`. NOT NULL. DEFAULT 0 |
| `mark` | Được chấm bài người học cho Task này | 1 | `tinyint(1)`. NOT NULL. DEFAULT 0 |

PK ghép (userId, task).

Backend kiểm quyền author, review hoặc mark theo từng Task và vai trò của tài khoản.

Ba cờ quyền độc lập. Một giảng viên có thể được chấm Task 2 mà chưa được phản biện đề Task 2.

<a id="bang-learner-preferences"></a>

### Tùy chọn học tập · `learner_preferences`

Band mục tiêu và ngôn ngữ phản hồi của một người học. Tra ở /progress, /account, góp ý AI.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. PK. FK → users.id (xóa RESTRICT) |
| `targetBand` | Band người học đặt làm mục tiêu | 6.5 | `double`. NOT NULL. DEFAULT 7 |
| `feedbackLanguage` | Ngôn ngữ mong muốn khi nhận góp ý | vi | `varchar(191)`. NOT NULL. DEFAULT 'vi' |

<a id="bang-account-events"></a>

### Nhật ký quản lý tài khoản · `account_events`

Một hành động quản trị, kèm người thực hiện, người bị tác động và lý do. Sử dụng tại Tạo, sửa, xóa tài khoản hoặc cấp quyền ở /admin/users.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã sự kiện lưu dấu hành động quản trị tài khoản hoặc quyền. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `actorId` | Người thực hiện hành động | U-admin | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `subjectId` | Mã tài khoản chịu tác động, giữ được cả sau khi xóa tài khoản | U-01 | `varchar(191)`. NOT NULL |
| `reason` | Lý do đổi tài khoản hoặc nội dung quyền đã cấp | Cấp quyền chấm Task 2 | `longtext`. NOT NULL |
| `action` | Thao tác quản trị trên tài khoản đích | teacher_permissions | `longtext`. NOT NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

<a id="bang-questions"></a>

### Đầu đề trong kho · `questions`

Một mã đề ổn định qua các lần chỉnh sửa. Bảng này chỉ có cột id. Tra ở /practice, /teacher/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã đề ổn định để nhóm các phiên bản của cùng một đề. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |

Muốn đọc đề, lấy `questions.id` để tìm các dòng `question_versions.questionId`, rồi xem `status`, `versionNo` và `prompt`.

<a id="bang-question-versions"></a>

### Nội dung từng phiên bản đề · `question_versions`

Một bản đề có tiêu đề, yêu cầu viết, kỹ năng, nguồn và trạng thái duyệt. Tra ở /practice, /write/:id, /teacher/content, /admin/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã của một phiên bản đề để bài viết và bài tuần tham chiếu đúng nội dung. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `questionId` | Đầu đề ổn định trong kho | Q-01 | `varchar(191)`. NOT NULL. FK → questions.id (xóa RESTRICT) |
| `versionNo` | Số thứ tự phiên bản trong cùng đề hoặc lần làm | 2 | `int`. NOT NULL |
| `title` | Tiêu đề của phiên bản đề | Public transport | `longtext`. NOT NULL |
| `task` | Loại bài viết IELTS | Task 2 | `varchar(191)`. NOT NULL |
| `type` | Dạng đề trong Task | Opinion | `varchar(191)`. NOT NULL |
| `topic` | Chủ đề nội dung | Giáo dục | `varchar(191)`. NOT NULL |
| `skills` | Các mã kỹ năng viết gắn với bản đề | ["TR","CC"] | `json`. NOT NULL. DEFAULT json_array() |
| `prompt` | Nội dung đề giao cho người viết | Discuss both views… | `longtext`. NOT NULL |
| `source` | Nguồn gốc học liệu | Đề tự biên soạn | `longtext`. NOT NULL |
| `rights` | Căn cứ quyền sử dụng học liệu | Tác giả cho phép sử dụng | `longtext`. NULL |
| `imageUrl` | Địa chỉ hoặc dữ liệu ảnh của đề | data:image/png;base64,… (rút gọn) | `longtext`. NULL |
| `referenceData` | Dữ liệu đối chiếu cho hình hoặc nội dung đề | {"years":[2020,2025]} (minh họa) | `json`. NULL |
| `premium` | Bản đề yêu cầu quyền truy cập khóa học | 1 | `tinyint(1)`. NOT NULL. DEFAULT 0 |
| `status` | Trạng thái nháp, chờ duyệt, đã duyệt hoặc đã xuất bản | published | `varchar(191)`. NOT NULL. DEFAULT 'draft' |
| `authorId` | Giảng viên được giao soạn hoặc tác giả bản đề | U-tác-giả | `varchar(191)`. NULL. FK → users.id (xóa SET NULL) |
| `reviewerId` | Giảng viên phản biện bản đề | U-phản-biện | `varchar(191)`. NULL. FK → users.id (xóa SET NULL) |
| `rationale` | Lý do hoặc kết luận của lần phản biện | Hình và số liệu khớp | `longtext`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

UNIQUE (questionId, versionNo). CHECK question_skills_match_task yêu cầu skills là mảng JSON. Task 1 dùng tập TA, CC, LR, GRA. Các Task khác được so với tập TR, CC, LR, GRA. Tính hợp lệ của tên Task còn do ứng dụng kiểm tra.

Backend kiểm tra nội dung và nguồn khi duyệt, ghi phiên bản mới sau khi xuất bản.

MySQL kiểm `skills` là mảng JSON và chỉ nhận kỹ năng tương thích với Task. Task 1 dùng TA, Task 2 dùng TR. Hai Task đều dùng CC, LR, GRA.

<a id="bang-editorial-assignments"></a>

### Nhiệm vụ soạn đề · `editorial_assignments`

Một yêu cầu của admin giao cho tác giả soạn một đề, có hạn và bản đề đầu ra. Tra ở /admin/content, /teacher/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã nhiệm vụ giao soạn, theo dõi từ khi phân công đến khi có bản đề. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `authorId` | Giảng viên được giao soạn hoặc tác giả bản đề | U-tác-giả | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `assignedById` | Quản trị viên giao nhiệm vụ biên soạn | U-admin | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `task` | Loại bài viết IELTS | Task 2 | `varchar(191)`. NOT NULL |
| `brief` | Nội dung yêu cầu biên soạn | Soạn đề Task 2 về giao thông | `longtext`. NOT NULL |
| `dueAt` | Hạn hoàn thành | 2026-12-07 08:00 | `datetime(3)`. NOT NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | `varchar(191)`. NULL. UNIQUE. FK → question_versions.id (xóa SET NULL) |

<a id="bang-editorial-events"></a>

### Lịch sử duyệt bản đề · `editorial_events`

Một lần tạo, gửi duyệt, phản biện hoặc xuất bản một phiên bản đề. Tra ở /teacher/content, /admin/content.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã lượt xử lý trong lịch sử soạn, duyệt hoặc xuất bản phiên bản đề. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `actorId` | Người thực hiện hành động | U-admin | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | `varchar(191)`. NOT NULL. FK → question_versions.id (xóa RESTRICT) |
| `action` | Thao tác trong vòng đời bản đề | approve | `longtext`. NOT NULL |
| `reason` | Lý do phản biện hoặc căn cứ xuất bản | Nguồn và hình đã được duyệt | `longtext`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

<a id="bang-taxonomy-items"></a>

### Danh mục chủ đề, dạng đề và mã lỗi · `taxonomy_items`

Một mã phân loại có tên hiển thị và trạng thái sử dụng. Tra ở /admin/settings, /teacher/content, chọn mã lỗi cho AI.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã dòng của danh mục kỹ năng, dạng đề, chủ đề hoặc mã lỗi. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `kind` | Nhóm danh mục cho chủ đề, dạng đề hoặc mã lỗi | issue | `varchar(191)`. NOT NULL |
| `code` | Mã ổn định trong một loại danh mục | vocabulary | `varchar(191)`. NOT NULL |
| `label` | Tên dễ đọc để hiển thị | Từ vựng | `longtext`. NOT NULL |
| `active` | Đang hoạt động hoặc được phép sử dụng | 1 | `tinyint(1)`. NOT NULL. DEFAULT 1 |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

UNIQUE (kind, code).

<a id="bang-assessment-sessions"></a>

### Phiên kiểm tra có giờ · `assessment_sessions`

Một lần kiểm tra của người học có mục đích và hạn chung cho các bài thuộc phiên. Tra ở /assessment, /write/:id, bài tuần có giờ.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã phiên kiểm tra để liên kết các Task làm cùng thời hạn. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `purpose` | Loại phiên đầu vào, định kỳ hoặc tuần | entry | `varchar(191)`. NOT NULL |
| `startedAt` | Thời điểm bắt đầu | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `deadline` | Hạn máy chủ chốt phiên kiểm tra | 2026-11-30 09:00 | `datetime(3)`. NOT NULL |
| `submittedAt` | Mốc chốt phiên, được giới hạn bởi hạn thi | 2026-11-30 08:55 | `datetime(3)`. NULL |

<a id="bang-essays"></a>

### Lần làm bài viết · `essays`

Một người học mở một bản đề để viết. Cùng người, cùng đề vẫn có thể có nhiều lần làm. Tra ở /practice, /write/:id, /history.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã lần làm bài để nối bản nháp và các phiên bản đã nộp. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | `varchar(191)`. NOT NULL. FK → question_versions.id (xóa RESTRICT) |
| `assessmentSessionId` | Phiên kiểm tra chứa lần làm bài này, có thể trống khi tự luyện | S-thi-01 | `varchar(191)`. NULL. FK → assessment_sessions.id (xóa SET NULL) |
| `mode` | Chế độ luyện tập hoặc kiểm tra | practice | `varchar(191)`. NOT NULL. DEFAULT 'practice' |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

UNIQUE (assessmentSessionId, questionVersionId).

<a id="bang-drafts"></a>

### Bản nháp đang viết · `drafts`

Nội dung và dàn ý hiện tại của một lần làm, cập nhật sau mỗi lần lưu thành công. Tra ở /write/:id.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `essayId` | Lần làm bài mà dòng này thuộc về | E-01 | `varchar(191)`. NOT NULL. PK. FK → essays.id (xóa RESTRICT) |
| `text` | Nội dung hiện tại, có thể thay đổi sau lần lưu tiếp theo | Public transport should… | `longtext`. NOT NULL. DEFAULT '' |
| `outline` | Dàn ý đang lưu | Mở bài → lý do → ví dụ | `longtext`. NOT NULL. DEFAULT '' |
| `revision` | Số lần lưu dùng để nhận diện bản nháp | 3 | `int`. NOT NULL. DEFAULT 0 |
| `savedAt` | Thời điểm lưu nháp thành công | 2026-11-30 08:20 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

Mỗi lần làm có tối đa một dòng nháp vì `essayId` đồng thời là khóa chính và khóa ngoại. Hai lần ghi dựa trên cùng revision được backend kiểm xung đột.

<a id="bang-essay-versions"></a>

### Phiên bản bài viết đã chốt · `essay_versions`

Một ảnh chụp nội dung tại lần chốt V1, V2… của một lần làm. Tra ở /history, /group, /reviews, chấm AI.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã bản nộp bất biến để nối kết quả AI, điểm giảng viên và biên nhận tuần. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `essayId` | Lần làm bài mà dòng này thuộc về | E-01 | `varchar(191)`. NOT NULL. FK → essays.id (xóa RESTRICT) |
| `versionNo` | Số thứ tự phiên bản trong cùng đề hoặc lần làm | 2 | `int`. NOT NULL |
| `parentVersionId` | Phiên bản bài viết ngay trước bản sửa này | V-01 | `varchar(191)`. NULL. FK → essay_versions.id (xóa SET NULL) |
| `draftRevision` | Số revision của bản nháp đã được chốt | 3 | `int`. NOT NULL |
| `text` | Nội dung cố định của bản đã chốt | Public transport should… | `longtext`. NOT NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `contentHash` | Dấu băm của văn bản đã chốt | chuỗi SHA-256 minh họa | `varchar(191)`. NOT NULL |

UNIQUE (essayId, draftRevision). UNIQUE (essayId, versionNo).

Backend chốt bản viết bất biến và giữ liên kết V1/V2 để đối chiếu.

<a id="bang-version-submission-keys"></a>

### Dấu nhận biết lần chốt bài · `version_submission_keys`

Một mã thao tác gắn với người học, nội dung yêu cầu và phiên bản đã tạo để bấm lại trả đúng bản cũ. Sử dụng tại Nút chốt phiên bản ở /write/:id.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã dòng lưu khóa thao tác chống tạo trùng phiên bản bài viết. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | `varchar(191)`. NOT NULL |
| `fingerprint` | Dấu nhận diện yêu cầu chốt để so sánh khi dùng lại khóa | chuỗi băm minh họa | `varchar(191)`. NOT NULL |
| `versionId` | Phiên bản bài đã trả cho lần chốt này | V-01 | `varchar(191)`. NOT NULL. FK → essay_versions.id (xóa RESTRICT) |

UNIQUE (learnerId, key).

Backend dùng fingerprint để phân biệt gửi lặp cùng nội dung và tái dùng khóa với nội dung khác.

<a id="bang-course-groups"></a>

### Nhóm lớp của khóa · `course_groups`

Một nhóm có tên khóa và có thể có giảng viên phụ trách. Tra ở /group, /teacher/group, /admin/settings.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã nhóm khóa để phân công giảng viên, ghi danh và giao bài tuần. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `name` | Tên hiển thị | WF-01 | `longtext`. NOT NULL |
| `courseTitle` | Tên khóa mà nhóm đang học | Writing Foundation | `longtext`. NOT NULL |
| `teacherId` | Giảng viên phụ trách hoặc thực hiện thao tác | U-GV | `varchar(191)`. NULL. FK → users.id (xóa SET NULL) |

<a id="bang-enrollments"></a>

### Ghi danh vào nhóm · `enrollments`

Quyền của một người học vào một nhóm từ ngày bắt đầu đến ngày hết hạn, do một đơn cấp. Tra ở /group, /account, mở đề của khóa.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã lượt ghi danh của người học vào một nhóm theo đơn cấp quyền. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `groupId` | Nhóm lớp liên quan | wf-01 | `varchar(191)`. NOT NULL. FK → course_groups.id (xóa RESTRICT) |
| `orderId` | Đơn mua đã cấp quyền lợi này | O-01 | `varchar(191)`. NOT NULL. UNIQUE. FK → orders.id (xóa RESTRICT) |
| `startsAt` | Thời điểm bắt đầu quyền vào nhóm | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | `datetime(3)`. NOT NULL |

<a id="bang-assignments"></a>

### Bài giao theo tuần · `assignments`

Đề, chế độ và lịch của một tuần trong một nhóm. Tra ở /teacher/group, /group.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã bài giao theo tuần dùng khi tạo lần làm và ghi nhận biên nhận. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `groupId` | Nhóm lớp liên quan | wf-01 | `varchar(191)`. NOT NULL. FK → course_groups.id (xóa RESTRICT) |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | `varchar(191)`. NOT NULL. FK → question_versions.id (xóa RESTRICT) |
| `title` | Tiêu đề hiển thị | Bài viết tuần 2 | `longtext`. NOT NULL |
| `week` | Số thứ tự tuần trong nhóm | 2 | `int`. NOT NULL |
| `mode` | Chế độ luyện tập hoặc kiểm tra | practice | `varchar(191)`. NOT NULL. DEFAULT 'practice' |
| `opensAt` | Giờ mở bài tuần nếu đặt lịch riêng | 2026-11-30 08:00 | `datetime(3)`. NULL |
| `dueAt` | Hạn nộp theo lịch giảng viên. Khi trống, tính từ ngày ghi danh và số tuần | 2026-12-07 08:00 | `datetime(3)`. NULL |

UNIQUE (groupId, week).

Backend giới hạn tuần 1–4. Nếu lịch riêng bỏ trống, thời hạn mặc định của tuần N là ngày ghi danh + N × 7 ngày, tối đa đến lúc khóa hết hạn.

<a id="bang-assignment-submissions"></a>

### Biên nhận nộp bài tuần · `assignment_submissions`

Một phiên bản bài viết đã được nhận cho một tuần của một lượt ghi danh. Tra ở /group, tiến độ ở /teacher/group.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã biên nhận lưu phiên bản đã nộp cho bài tuần và lượt ghi danh. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `assignmentId` | Bài giao theo tuần có biên nhận này | W-02 | `varchar(191)`. NOT NULL. FK → assignments.id (xóa RESTRICT) |
| `enrollmentId` | Lượt ghi danh xác định học viên và nhóm của họ | EN-01 | `varchar(191)`. NOT NULL. FK → enrollments.id (xóa RESTRICT) |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | `varchar(191)`. NOT NULL. FK → essay_versions.id (xóa RESTRICT) |
| `submittedAt` | Thời điểm cấp biên nhận hoàn thành bài tuần | 2026-11-30 08:55 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

UNIQUE (assignmentId, enrollmentId).

Giao dịch nhận bài tuần tạo hoặc đọc lại biên nhận. Sổ lượt chấm giữ nguyên.

<a id="bang-group-exercises"></a>

### Bài bổ trợ cá nhân · `group_exercises`

Một bài bổ trợ giảng viên giao cho một học viên đã ghi danh, cùng câu trả lời nếu đã nộp. Tra ở /teacher/group, /group.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã bài bổ trợ giao riêng để theo dõi nội dung và lần nộp. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `enrollmentId` | Lượt ghi danh xác định học viên và nhóm của họ | EN-01 | `varchar(191)`. NOT NULL. FK → enrollments.id (xóa NO ACTION) |
| `teacherId` | Giảng viên phụ trách hoặc thực hiện thao tác | U-GV | `varchar(191)`. NOT NULL. FK → users.id (xóa NO ACTION) |
| `questionVersionId` | Bản đề cụ thể được giao hoặc được dùng khi viết | Q-01-V1 | `varchar(191)`. NOT NULL. FK → question_versions.id (xóa NO ACTION) |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | `varchar(191)`. NOT NULL |
| `instruction` | Yêu cầu bổ trợ giao riêng | Viết lại câu nêu luận điểm | `longtext`. NOT NULL |
| `answer` | Câu trả lời của học viên cho bài bổ trợ | The main reason is… | `longtext`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `submittedAt` | Thời điểm ghi nhận đã nộp | 2026-11-30 08:55 | `datetime(3)`. NULL |

UNIQUE (teacherId, key).

<a id="bang-products"></a>

### Gói được bán · `products`

Một loại hàng có giá và quyền lợi hiện hành, như khóa Task 2 hoặc lượt chấm lẻ. Tra ở /courses, /checkout/:productId, /admin/settings.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã gói sản phẩm dùng khi đặt mua khóa hoặc lượt chấm. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `kind` | Loại nghiệp vụ | course | `varchar(191)`. NOT NULL. UNIQUE |
| `title` | Tên gói trên trang mua | Writing Foundation | `longtext`. NOT NULL |
| `credits` | Số lượt chấm đi kèm gói | 2 | `int`. NOT NULL |
| `durationDays` | Số ngày hiệu lực của gói khóa | 28 | `int`. NULL |
| `task` | Loại bài viết IELTS | Task 2 | `varchar(191)`. NULL |
| `groupId` | Nhóm lớp liên quan | wf-01 | `varchar(191)`. NULL. FK → course_groups.id (xóa SET NULL) |
| `priceVnd` | Giá hiện hành của gói, tính bằng đồng | 499000 | `int`. NOT NULL |

<a id="bang-payment-methods"></a>

### Phương thức thanh toán · `payment_methods`

Một phương thức có thể bật để hiển thị khi đặt mua. Hai mã demo được backend hỗ trợ. Tra ở /checkout/:productId.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã phương thức dùng ở checkout | demo_bank | `varchar(191)`. NOT NULL. PK |
| `label` | Tên hiển thị của phương thức | Chuyển khoản (minh họa) | `varchar(191)`. NOT NULL |
| `enabled` | Có hiển thị cho người đặt mua hay không | 1 | `tinyint(1)`. NOT NULL. DEFAULT 1 |

<a id="bang-orders"></a>

### Đơn mua và kết quả xác nhận · `orders`

Một giao dịch đặt mua, giữ bản sao thông tin sản phẩm lúc đặt cùng trạng thái xử lý. Tra ở /checkout/:productId, /orders/:orderId, /account/orders, /admin.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã đơn đặt mua để truy vết cấp ghi danh hoặc nguồn lượt. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `productId` | Gói được chọn trong đơn | P-01 | `varchar(191)`. NOT NULL. FK → products.id (xóa RESTRICT) |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | `varchar(191)`. NOT NULL |
| `status` | Trạng thái hiện tại | pending | `varchar(191)`. NOT NULL. DEFAULT 'pending' |
| `kind` | Loại sản phẩm được sao lại lúc đặt | course | `varchar(191)`. NOT NULL |
| `title` | Tên gói được sao lại lúc đặt | Writing Foundation | `longtext`. NOT NULL |
| `credits` | Số lượt cam kết theo đơn lúc đặt | 2 | `int`. NOT NULL |
| `durationDays` | Số ngày quyền lợi được chụp lúc đặt khóa | 28 | `int`. NULL |
| `task` | Giới hạn Task được chụp lúc đặt | Task 2 | `varchar(191)`. NULL |
| `groupId` | Mã nhóm dự kiến cấp theo cấu hình lúc đặt | wf-01 | `varchar(191)`. NULL |
| `reference` | Mã tham chiếu giao dịch dùng khi admin đối soát | GD-minh-hoa | `longtext`. NULL |
| `reason` | Lý do xác nhận hoặc từ chối đơn | Đã kiểm tra giao dịch | `longtext`. NULL |
| `handledById` | Admin đã quyết định đơn đối soát | U-admin | `varchar(191)`. NULL. FK → users.id (xóa SET NULL) |
| `handledAt` | Thời điểm xử lý đơn | 2026-11-30 08:05 | `datetime(3)`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `amountVnd` | Số tiền của đơn lúc mua, tính bằng đồng | 499000 | `int`. NULL |
| `paymentMethodId` | Phương thức đã chọn ở checkout | demo_bank | `varchar(191)`. NULL. FK → payment_methods.id (xóa RESTRICT) |
| `contactName` | Tên người liên hệ ghi tại lúc đặt | Học viên A | `varchar(191)`. NULL |
| `contactEmail` | Email liên hệ ghi tại lúc đặt | hocvien@example.invalid | `varchar(254)`. NULL |

UNIQUE (learnerId, key).

Backend ghi một bản chụp quyền lợi sản phẩm tại thời điểm đặt đơn và kiểm trạng thái trước cấp quyền.

<a id="bang-credit-grants"></a>

### Nguồn lượt chấm đã cấp · `credit_grants`

Số lượt một đơn cấp cho một người học, số còn lại, giới hạn Task và hạn dùng. Tra ở /reviews, /account, /progress.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã nguồn lượt để theo dõi số cấp, số dư, thời hạn và các bút toán. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `orderId` | Đơn mua đã cấp quyền lợi này | O-01 | `varchar(191)`. NOT NULL. UNIQUE. FK → orders.id (xóa RESTRICT) |
| `kind` | Loại nghiệp vụ | course | `varchar(191)`. NOT NULL |
| `task` | Giới hạn Task của nguồn lượt. Lượt lẻ có thể không giới hạn Task | Task 2 | `varchar(191)`. NULL |
| `issued` | Tổng lượt ban đầu được cấp từ đơn này | 2 | `int`. NOT NULL |
| `remaining` | Số lượt còn lại từ chính nguồn này | 1 | `int`. NOT NULL |
| `expiresAt` | Hạn hiệu lực của bản ghi | 2026-12-28 08:00 | `datetime(3)`. NULL |

CHECK grant_available yêu cầu 0 ≤ remaining ≤ issued.

MySQL giới hạn `remaining` từ 0 đến `issued`. Một nguồn theo một đơn nhờ khóa duy nhất `orderId`.

<a id="bang-credit-ledger"></a>

### Sổ phát sinh lượt chấm · `credit_ledger`

Một lần cộng hoặc trừ vào một nguồn lượt, gắn yêu cầu chấm khi có. Sử dụng tại Xác nhận đơn, gửi giảng viên chấm, hủy yêu cầu.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã bút toán ghi nhận một lần cộng, trừ hoặc hoàn lượt. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `grantId` | Nguồn lượt có biến động | G-01 | `varchar(191)`. NOT NULL. FK → credit_grants.id (xóa RESTRICT) |
| `eventKey` | Khóa sự kiện để ghi đúng một lần | debit:R-01 | `varchar(191)`. NOT NULL. UNIQUE |
| `reviewId` | Yêu cầu giảng viên chấm bài liên quan | R-01 | `varchar(191)`. NULL. FK → review_requests.id (xóa SET NULL) |
| `delta` | Mức thay đổi số lượt có dấu, cộng khi cấp hoặc hoàn, trừ khi gửi chấm | -1 | `int`. NOT NULL |
| `reason` | Mã nghiệp vụ giải thích biến động lượt | review_requested | `longtext`. NOT NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

Backend ghi bút toán cùng giao dịch cập nhật số dư và giữ đúng nguồn lượt khi hoàn.

Tổng `delta` theo `grantId` dùng để đối chiếu với `credit_grants.remaining`. Khi cấp lượt ban đầu, `reviewId` có thể trống.

<a id="bang-review-requests"></a>

### Yêu cầu giảng viên chấm · `review_requests`

Một người học dùng một nguồn lượt để gửi một phiên bản bài viết cho người chấm. Tra ở /reviews, /teacher, /admin/reviews.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã yêu cầu chấm gắn bản nộp, nguồn lượt và giảng viên được phân công. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `learnerId` | Người học sở hữu dữ liệu hoặc thực hiện thao tác | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | `varchar(191)`. NOT NULL. FK → essay_versions.id (xóa RESTRICT) |
| `creditGrantId` | Nguồn lượt được chọn để trả cho lần chấm | G-01 | `varchar(191)`. NOT NULL. FK → credit_grants.id (xóa RESTRICT) |
| `assignedTeacherId` | Giảng viên hiện được giao chấm | U-GV hoặc NULL | `varchar(191)`. NULL. FK → users.id (xóa RESTRICT) |
| `key` | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu | mã thao tác minh họa | `varchar(191)`. NOT NULL |
| `task` | Loại bài viết IELTS | Task 2 | `varchar(191)`. NOT NULL |
| `status` | Trạng thái chờ, đang chấm, đã trả hoặc đã hủy | waiting | `varchar(191)`. NOT NULL. DEFAULT 'waiting' |
| `reason` | Lý do hủy nếu yêu cầu đã hủy | Giảng viên không thể nhận bài | `longtext`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `dueAt` | Hạn trả dự kiến của giảng viên | 2026-12-02 08:00 | `datetime(3)`. NOT NULL |
| `returnedAt` | Thời điểm trả kết quả cho học viên | 2026-12-01 14:00 | `datetime(3)`. NULL |

UNIQUE review_active_version áp dụng theo essayVersionId cho yêu cầu có trạng thái khác cancelled. UNIQUE (learnerId, key).

Backend chọn đúng nguồn lượt và kiểm quyền theo Task trước khi tạo, nhận hoặc phân công yêu cầu.

Yêu cầu đã trả vẫn chiếm vị trí của phiên bản theo chỉ mục này.

<a id="bang-teacher-evaluations"></a>

### Phiếu điểm giảng viên · `teacher_evaluations`

Bốn điểm tiêu chí và lời nhận xét của một yêu cầu chấm, có thể còn là nháp. Tra ở /teacher, /reviews, /progress.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `reviewId` | Yêu cầu giảng viên chấm bài liên quan | R-01 | `varchar(191)`. NOT NULL. PK. FK → review_requests.id (xóa RESTRICT) |
| `scores` | Bốn điểm theo thứ tự TA hoặc TR, CC, LR, GRA | [6.5,6,7,6] | `json`. NOT NULL |
| `evidence` | Trích nguyên văn từ bài viết, có thể để chuỗi rỗng | Public transport should… | `longtext`. NOT NULL |
| `note` | Nhận xét chung của giảng viên | Luận điểm rõ, ví dụ còn ngắn. | `longtext`. NOT NULL |
| `suggestion` | Gợi ý sửa của giảng viên | Thêm một ví dụ cụ thể. | `longtext`. NOT NULL |
| `publishedAt` | Thời điểm công bố phiếu điểm | NULL khi còn nháp | `datetime(3)`. NULL |

Backend kiểm bốn điểm theo Task. Người học đọc kết quả sau khi công bố.

API kiểm đúng bốn điểm từ 0 đến 9, bước 0,5. Chỉ hiển thị cho người học khi yêu cầu đã trả. Thứ tự là TA (Task 1) hoặc TR (Task 2), rồi CC, LR, GRA.

<a id="bang-review-events"></a>

### Nhật ký điều phối chấm · `review_events`

Một lần admin đổi người chấm hoặc hủy yêu cầu, có tác nhân và lý do. Tra ở /admin/reviews.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã sự kiện ghi một lần phân công, đổi người chấm hoặc hủy yêu cầu. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `reviewId` | Yêu cầu giảng viên chấm bài liên quan | R-01 | `varchar(191)`. NOT NULL. FK → review_requests.id (xóa RESTRICT) |
| `actorId` | Người thực hiện hành động | U-admin | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `action` | Hành động đã xảy ra | reassign | `longtext`. NOT NULL |
| `reason` | Lý do xử lý được lưu cùng bản ghi | Điều chỉnh phân công | `longtext`. NOT NULL |
| `teacherId` | Mã giảng viên mới trong lần điều phối lại | U-GV-02 | `varchar(191)`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

<a id="bang-ai-configs"></a>

### Cấu hình chấm và góp ý AI · `ai_configs`

Một cấu hình model và hướng dẫn, có mốc thử và kích hoạt. Tra ở /admin/settings.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã bản cấu hình model và hướng dẫn được chọn cho job AI. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `label` | Tên bộ cấu hình do admin đặt | Góp ý Task 2 | `longtext`. NOT NULL |
| `model` | Mã model được chọn để xử lý | model-demo | `varchar(191)`. NOT NULL |
| `instructions` | Hướng dẫn bổ sung cho model | Giải thích góp ý bằng ví dụ | `longtext`. NOT NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `createdById` | Mã quản trị viên tạo cấu hình | U-admin | `varchar(191)`. NOT NULL |
| `testedAt` | Thời điểm thử cấu hình thành công | 2026-11-30 08:10 | `datetime(3)`. NULL |
| `testedTask` | Task dùng để thử cấu hình | Task 1 | `varchar(191)`. NULL |
| `activatedAt` | Thời điểm kích hoạt cấu hình | 2026-11-30 08:15 | `datetime(3)`. NULL |
| `active` | Đang hoạt động hoặc được phép sử dụng | 1 | `tinyint(1)`. NOT NULL. DEFAULT 0 |

<a id="bang-ai-conversations"></a>

### Ngữ cảnh hội thoại về bài viết · `ai_conversations`

Một cuộc trao đổi gắn với đúng revision nháp hoặc phiên bản bài đã chốt. Tra ở /write/:id, xem lại phản hồi.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã luồng hội thoại gắn với ngữ cảnh bản nháp hoặc bản nộp. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `essayId` | Lần làm bài mà dòng này thuộc về | E-01 | `varchar(191)`. NOT NULL. FK → essays.id (xóa RESTRICT) |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | `varchar(191)`. NULL. FK → essay_versions.id (xóa SET NULL) |
| `revision` | Revision của bản nháp dùng để hỏi, trống khi hỏi trên bản đã chốt | 3 | `int`. NULL |
| `contextKey` | Khóa phân biệt bản nháp hoặc bản chốt làm ngữ cảnh | d:3 | `varchar(220)`. NOT NULL |
| `text` | Bản sao nội dung bài tại mốc dùng để trò chuyện | Public transport should… | `longtext`. NOT NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

UNIQUE (essayId, contextKey).

Backend giữ ngữ cảnh theo revision hoặc phiên bản bài, kiểm đoạn trích trên văn bản nguồn.

<a id="bang-ai-jobs"></a>

### Yêu cầu và kết quả xử lý AI · `ai_jobs`

Một lượt hỏi đáp hoặc một yêu cầu chấm toàn bài. Điểm AI nằm ở đây. Tra ở /write/:id, /history, /progress.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã job truy vết trạng thái, điểm hoặc phản hồi và các lần gọi AI. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `ownerId` | Người học sở hữu yêu cầu AI | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `essayVersionId` | Phiên bản bài viết đã chốt được chọn | V-01 | `varchar(191)`. NULL. FK → essay_versions.id (xóa SET NULL) |
| `conversationId` | Cuộc hội thoại chứa lượt hỏi đáp này | C-01 | `varchar(191)`. NULL. FK → ai_conversations.id (xóa SET NULL) |
| `operationKey` | Khóa nhận biết yêu cầu AI để xử lý gửi lặp | evaluate:V-01 | `varchar(220)`. NOT NULL |
| `requestHash` | Dấu băm dùng để đối chiếu nội dung yêu cầu | chuỗi băm minh họa | `varchar(191)`. NOT NULL |
| `kind` | Loại yêu cầu hỏi đáp hoặc chấm toàn bài | evaluation | `varchar(191)`. NOT NULL |
| `status` | Trạng thái xếp hàng, đang chạy, hoàn tất hoặc lỗi | processing | `varchar(191)`. NOT NULL. DEFAULT 'queued' |
| `stage` | Giai đoạn chat, chấm điểm hoặc giải thích | scoring | `varchar(191)`. NOT NULL |
| `question` | Câu người học hỏi AI | Đoạn này có rõ luận điểm chưa? | `longtext`. NULL |
| `selectedText` | Đoạn bài người học chọn để hỏi | Public transport should… | `longtext`. NULL |
| `input` | Ảnh chụp ngữ cảnh đưa vào job, gồm bài viết và thông tin đề | {"task":"Task 2","text":"…"} (trích) | `json`. NOT NULL |
| `scoring` | Điểm AI theo từng tiêu chí ở giai đoạn chấm | {"criteria":[{"criterion":"TR","score":6.5}]} (trích) | `json`. NULL |
| `explanation` | Giải thích điểm, lỗi ưu tiên và dẫn chứng sửa | {"summary":"…","priorities":[…]} (rút gọn) | `json`. NULL |
| `answer` | Câu trả lời đã hoàn thành | Hãy bổ sung ví dụ ở đoạn hai. | `longtext`. NULL |
| `partialAnswer` | Phần câu trả lời AI đã nhận khi đang truyền | Hãy bổ sung… | `longtext`. NULL |
| `errorCode` | Mã lỗi khi xử lý yêu cầu AI | NULL khi thành công | `varchar(191)`. NULL |
| `model` | Mã model được chọn để xử lý | model-demo | `varchar(191)`. NOT NULL |
| `providerBase` | Địa chỉ gốc dịch vụ AI gắn với job | https://ai.example.invalid/v1 | `longtext`. NOT NULL |
| `promptVersion` | Phiên bản hướng dẫn hệ thống ghim cho job | writing-feedback-2 | `varchar(191)`. NOT NULL |
| `rubricVersion` | Phiên bản bộ tiêu chí ghim cho job | academic-writing-1 | `varchar(191)`. NOT NULL |
| `configId` | Cấu hình AI đã dùng | CFG-01 | `varchar(191)`. NULL. FK → ai_configs.id (xóa SET NULL) |
| `attempts` | Số lần tiến trình xử lý đã nhận job hoặc giai đoạn của job | 2 | `int`. NOT NULL. DEFAULT 0 |
| `lease` | Mã giữ quyền xử lý job của tiến trình hiện tại | mã UUID minh họa | `varchar(191)`. NULL |
| `leaseUntil` | Hạn giữ quyền xử lý trước khi job có thể được nhận lại | 2026-11-30 08:03 | `datetime(3)`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `updatedAt` | Mốc admin và luồng phát kết quả dùng để nhận biết thay đổi. Hiện chỉ được mặc định khi tạo | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `selectedRange` | Vị trí đoạn đã chọn trong bản văn nguồn, dùng để quay lại đúng đoạn khi có câu lặp. | `{"start":0,"end":22,"contextKey":"d:3"}` | `json`. NULL |

UNIQUE (ownerId, operationKey).

Backend giữ kết quả chấm theo essayVersionId và quản lý thử lại phần giải thích theo trạng thái job.

<a id="bang-ai-invocations"></a>

### Lần gọi nhà cung cấp AI · `ai_invocations`

Một lần gọi cho một giai đoạn của job hoặc một lần thử cấu hình, kèm thời gian và mức dùng. Sử dụng tại Thử cấu hình ở /admin/settings, thống kê ở /admin.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã một lần gọi nhà cung cấp để đối chiếu giai đoạn, thời gian và mức dùng. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `jobId` | Yêu cầu xử lý AI liên quan | J-01 | `varchar(191)`. NULL. FK → ai_jobs.id (xóa SET NULL) |
| `configId` | Cấu hình AI đã dùng | CFG-01 | `varchar(191)`. NULL. FK → ai_configs.id (xóa SET NULL) |
| `stage` | Giai đoạn chat, chấm điểm hoặc giải thích | scoring | `varchar(191)`. NOT NULL |
| `model` | Mã model được chọn để xử lý | model-demo | `varchar(191)`. NOT NULL |
| `startedAt` | Thời điểm bắt đầu | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `finishedAt` | Thời điểm kết thúc lần gọi | 2026-11-30 08:01 | `datetime(3)`. NULL |
| `httpStatus` | Mã HTTP từ nhà cung cấp nếu có | 200 | `int`. NULL |
| `inputTokens` | Số token đầu vào nếu được báo cáo | 520 | `int`. NULL |
| `outputTokens` | Số token đầu ra nếu được báo cáo | 180 | `int`. NULL |
| `totalTokens` | Tổng token nếu có số liệu | 700 | `int`. NULL |
| `cost` | Chi phí của lần gọi nếu có | 0.002 | `decimal(65,30)`. NULL |
| `currency` | Đơn vị tiền của chi phí | USD | `varchar(191)`. NULL |

Lần thử cấu hình có thể có `configId` và để trống `jobId`. Chi phí trống có nghĩa là chưa có số liệu.

<a id="bang-support-tickets"></a>

### Phiếu báo lỗi · `support_tickets`

Một vấn đề người dùng gửi, có thể gắn đề, yêu cầu AI và người xử lý. Tra ở /support, /admin/support.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã phiếu hỗ trợ để theo dõi người gửi, nội dung và quá trình xử lý. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `userId` | Người gửi phiếu báo lỗi | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa RESTRICT) |
| `questionId` | Đầu đề ổn định trong kho | Q-01 | `varchar(191)`. NULL. FK → questions.id (xóa SET NULL) |
| `jobId` | Yêu cầu xử lý AI liên quan | J-01 | `varchar(191)`. NULL. FK → ai_jobs.id (xóa SET NULL) |
| `resolvedById` | Admin đã xử lý phiếu | U-admin | `varchar(191)`. NULL. FK → users.id (xóa SET NULL) |
| `text` | Nội dung sự cố mà người gửi mô tả | Ảnh minh họa của đề hiển thị sai. | `longtext`. NOT NULL |
| `status` | Trạng thái phiếu hỗ trợ | open | `varchar(191)`. NOT NULL. DEFAULT 'open' |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |
| `resolvedAt` | Thời điểm xử lý phiếu | 2026-12-01 09:00 | `datetime(3)`. NULL |

<a id="bang-support-attachments"></a>

### Ảnh đính kèm phiếu · `support_attachments`

Dữ liệu của một ảnh đi cùng một phiếu báo lỗi. Sử dụng tại Đính kèm hoặc mở ảnh tại /support, /admin/support.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `ticketId` | Phiếu báo lỗi chứa ảnh | T-01 | `varchar(191)`. NOT NULL. PK. FK → support_tickets.id (xóa CASCADE) |
| `name` | Tên tệp ảnh gửi kèm | anh-loi.png | `longtext`. NOT NULL |
| `mime` | Loại nội dung của ảnh | image/png | `varchar(191)`. NOT NULL |
| `bytes` | Dữ liệu ảnh dạng nhị phân | dãy byte của ảnh PNG | `mediumblob`. NOT NULL |

CHECK support_attachments_chk_1 giới hạn mime trong image/png và image/jpeg. CHECK support_attachments_chk_2 giới hạn bytes từ 1 đến 262.144 byte.

MySQL giới hạn ảnh PNG/JPEG, từ 1 đến 262.144 byte. Xóa phiếu sẽ xóa ảnh đi kèm.

<a id="bang-notifications"></a>

### Nội dung thông báo · `notifications`

Một thông báo chung với nội dung và nơi cần mở, có thể gửi cho nhiều người. Tra ở /notifications, thông báo nhóm và sự kiện đơn hoặc bài chấm.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã nội dung thông báo có thể phát tới nhiều người nhận. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `eventKey` | Khóa của sự kiện phát sinh thông báo | published:R-01 | `varchar(191)`. NOT NULL. UNIQUE |
| `kind` | Loại sự kiện mà thông báo đại diện | feedback | `varchar(191)`. NOT NULL |
| `title` | Tiêu đề người nhận nhìn thấy | Bài Task 2 của bạn đã được chấm | `varchar(191)`. NOT NULL |
| `body` | Nội dung thông báo | Bài viết của bạn đã được chấm | `text`. NOT NULL |
| `target` | Đường dẫn trong ứng dụng để mở từ thông báo | /reviews?review=R-01 | `varchar(191)`. NULL |
| `senderId` | Mã người gửi tại lúc gửi nếu có | U-GV | `varchar(191)`. NULL |
| `senderName` | Tên người gửi được chụp tại lúc gửi | Giảng viên A | `varchar(191)`. NULL |
| `senderRole` | Vai trò người gửi tại lúc gửi | teacher | `varchar(191)`. NULL |
| `createdAt` | Thời điểm tạo bản ghi | 2026-11-30 08:00 | `datetime(3)`. NOT NULL. DEFAULT CURRENT_TIMESTAMP(3) |

<a id="bang-notification-deliveries"></a>

### Hộp thư theo người nhận · `notification_deliveries`

Một thông báo đến một người cụ thể, kèm thời điểm người đó đọc. Sử dụng tại Chuông thông báo, /notifications.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Mã lượt phát thông báo dùng để theo dõi trạng thái đọc của người nhận. | mã minh họa 01 | `varchar(191)`. NOT NULL. PK |
| `notificationId` | Thông báo chung được gửi đến hộp thư | N-01 | `varchar(191)`. NOT NULL. FK → notifications.id (xóa CASCADE) |
| `recipientId` | Người nhận bản thông báo này | U-01 | `varchar(191)`. NOT NULL. FK → users.id (xóa CASCADE) |
| `readAt` | Thời điểm riêng người nhận đánh dấu đã đọc | NULL khi chưa đọc | `datetime(3)`. NULL |

UNIQUE (notificationId, recipientId).

<a id="bang-operation-locks"></a>

### Khóa đồng bộ nghiệp vụ · `operation_locks`

Một dòng có tên cố định để các giao dịch cùng thao tác lần lượt khi cấu hình cần nhất quán. Sử dụng tại Nội bộ khi quản lý admin, cấu hình AI, danh mục.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu và ràng buộc MySQL |
| --- | --- | --- | --- |
| `id` | Tên thao tác dùng để khóa dòng khi nhiều giao dịch cùng thực hiện | ai-config | `varchar(191)`. NOT NULL. PK |

Migration tạo sẵn các khóa `admin-bootstrap`, `ai-config`, `taxonomy`. Backend khóa dòng trong giao dịch bằng SELECT … FOR UPDATE.

<a id="bang--prisma-migrations"></a>

### Lịch sử nâng cấp cấu trúc DB · `_prisma_migrations`

Một lần Prisma ghi nhận việc áp một migration, kèm tên, checksum và kết quả. Sử dụng tại Công cụ triển khai database.

| Tên cột | Ý nghĩa | Ví dụ | Kiểu, khóa và liên kết |
| --- | --- | --- | --- |
| `id` | Mã lượt ghi nhận việc áp dụng migration trong lịch sử của Prisma. | mã minh họa 01 | varchar(36) · PK |
| `checksum` | Dấu kiểm tra nội dung tệp migration | chuỗi băm minh họa | varchar(64) |
| `finished_at` | Thời điểm Prisma ghi nhận áp migration hoàn tất | 2026-11-28 09:01 | datetime(3) · cho phép NULL |
| `migration_name` | Tên thư mục migration | 202611280003_notifications | varchar(255) |
| `logs` | Thông tin chi tiết khi áp migration gặp lỗi | NULL | text · cho phép NULL |
| `rolled_back_at` | Thời điểm đánh dấu lần áp này đã được hoàn tác | NULL | datetime(3) · cho phép NULL |
| `started_at` | Thời điểm Prisma bắt đầu áp migration | 2026-11-28 09:00 | datetime(3) |
| `applied_steps_count` | Số bước áp dụng Prisma ghi nhận | 1 | int unsigned |

Prisma quản lý bảng này ngoài 38 model của ứng dụng. Tra theo `migration_name` để biết bản nâng cấp nào đã áp thành công.
