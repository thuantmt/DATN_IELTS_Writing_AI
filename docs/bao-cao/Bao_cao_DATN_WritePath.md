# MỤC LỤC

- CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI
  - 1.1. Giới thiệu
  - 1.2. Mục tiêu đề tài
    - 1.2.1. Mục tiêu tổng quát
    - 1.2.2. Mục tiêu cụ thể
  - 1.3. Phạm vi đề tài
  - 1.4. Phương pháp thực hiện
  - 1.5. Kế hoạch thực hiện
- CHƯƠNG 2. PHÂN TÍCH YÊU CẦU
  - 2.1. Khảo sát hiện trạng
  - 2.2. Yêu cầu chức năng
    - 2.2.1. Chức năng của quản trị viên
    - 2.2.2. Chức năng của người học
    - 2.2.3. Chức năng của giảng viên
    - 2.2.4. Điều kiện sử dụng AI
  - 2.3. Yêu cầu phi chức năng
  - 2.4. Product Backlog
  - 2.5. Use Case Diagram
  - 2.6. Đặc tả Use Case
    - 2.6.1. UC01 Chọn chế độ và làm bài
    - 2.6.2. UC02 Nộp bài và nhận đánh giá AI
    - 2.6.3. UC03 Trao đổi với AI và sửa bài
    - 2.6.4. UC04 Mua lượt lẻ hoặc ghi danh khóa mô phỏng
    - 2.6.5. UC05 Gửi giảng viên chấm và nhận kết quả
    - 2.6.6. UC06 Biên soạn phản biện và xuất bản đề
    - 2.6.7. UC07 Giao và nộp bài trong nhóm khóa
- CHƯƠNG 3. THIẾT KẾ HỆ THỐNG
  - 3.1. Kiến trúc hệ thống
  - 3.2. Technology Stack
  - 3.3. Thiết kế Database (ERD)
  - 3.4. Mô tả các bảng dữ liệu
    - 3.4.1. Tài khoản users
    - 3.4.2. Phiên đăng nhập sessions
    - 3.4.3. Liên kết đặt lại mật khẩu password_resets
    - 3.4.4. Quyền giảng viên theo Task teacher_permissions
    - 3.4.5. Tùy chọn học tập learner_preferences
    - 3.4.6. Nhật ký quản lý tài khoản account_events
    - 3.4.7. Đầu đề trong kho questions
    - 3.4.8. Nội dung từng phiên bản đề question_versions
    - 3.4.9. Nhiệm vụ soạn đề editorial_assignments
    - 3.4.10. Lịch sử duyệt bản đề editorial_events
    - 3.4.11. Danh mục chủ đề, dạng đề và mã lỗi taxonomy_items
    - 3.4.12. Phiên kiểm tra có giờ assessment_sessions
    - 3.4.13. Lần làm bài viết essays
    - 3.4.14. Bản nháp đang viết drafts
    - 3.4.15. Phiên bản bài viết đã chốt essay_versions
    - 3.4.16. Dấu nhận biết lần chốt bài version_submission_keys
    - 3.4.17. Nhóm lớp của khóa course_groups
    - 3.4.18. Ghi danh vào nhóm enrollments
    - 3.4.19. Bài giao theo tuần assignments
    - 3.4.20. Biên nhận nộp bài tuần assignment_submissions
    - 3.4.21. Bài bổ trợ cá nhân group_exercises
    - 3.4.22. Gói được bán products
    - 3.4.23. Phương thức thanh toán payment_methods
    - 3.4.24. Đơn mua và kết quả xác nhận orders
    - 3.4.25. Nguồn lượt chấm đã cấp credit_grants
    - 3.4.26. Sổ phát sinh lượt chấm credit_ledger
    - 3.4.27. Yêu cầu giảng viên chấm review_requests
    - 3.4.28. Phiếu điểm giảng viên teacher_evaluations
    - 3.4.29. Nhật ký điều phối chấm review_events
    - 3.4.30. Cấu hình chấm và góp ý AI ai_configs
    - 3.4.31. Ngữ cảnh hội thoại về bài viết ai_conversations
    - 3.4.32. Yêu cầu và kết quả xử lý AI ai_jobs
    - 3.4.33. Lần gọi nhà cung cấp AI ai_invocations
    - 3.4.34. Phiếu báo lỗi support_tickets
    - 3.4.35. Ảnh đính kèm phiếu support_attachments
    - 3.4.36. Nội dung thông báo notifications
    - 3.4.37. Hộp thư theo người nhận notification_deliveries
    - 3.4.38. Khóa đồng bộ nghiệp vụ operation_locks
  - 3.5. Thiết kế API
  - 3.6. Giao diện hệ thống
  - 3.7. Sơ đồ tuần tự
    - 3.7.1. Đăng nhập
    - 3.7.2. Lưu nháp và xử lý xung đột
    - 3.7.3. Hỏi về đoạn đang chọn
    - 3.7.4. Chấm hai giai đoạn
    - 3.7.5. Gửi và trả bài giảng viên
- CHƯƠNG 4. TRIỂN KHAI VÀ KIỂM THỬ
  - 4.1. Môi trường phát triển
  - 4.2. Cấu trúc source code
  - 4.3. Hướng dẫn cài đặt
- Terminal backend, tại thư mục backend
- Terminal frontend, tại thư mục frontend
  - 4.4. Sprint Review
  - 4.5. Kiểm thử
    - 4.5.1. Kết quả kiểm tra trong lượt lập báo cáo
    - 4.5.2. Kiểm thử đúng nghiệp vụ
    - 4.5.3. Đánh giá phản hồi thời gian thực
    - 4.5.4. Đánh giá band AI
    - 4.5.5. Các khác biệt còn mở
  - 4.6. Link Repository
- CHƯƠNG 5. KẾT QUẢ VÀ DEMO
  - 5.1. Kết quả đạt được
  - 5.2. Screenshots sản phẩm
  - 5.3. Hướng dẫn sử dụng
    - 5.3.1. Người học
    - 5.3.2. Giảng viên
    - 5.3.3. Quản trị viên
  - 5.4. Video Demo
- CHƯƠNG 6. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
  - 6.1. Kết luận
  - 6.2. Hạn chế
  - 6.3. Hướng phát triển
  - 6.4. Bài học kinh nghiệm
- TÀI LIỆU THAM KHẢO
- PHỤ LỤC
  - A. Product Backlog đầy đủ
  - B. Sprint Backlog các Sprint
    - B.1. Sprint 1 dự kiến
    - B.2. Sprint 2 dự kiến
    - B.3. Sprint 3 dự kiến
    - B.4. Sprint 4 dự kiến
    - B.5. Sprint 5 dự kiến
    - B.6. Sprint 6 dự kiến
  - C. API Documentation
    - C.1. Hợp đồng chung, viết và AI
    - Phiên và định dạng dữ liệu
    - Tài khoản
    - Kho đề, lần làm bài và tiến độ
    - AI, hội thoại và SSE
    - Biên soạn, phản biện, xuất bản và cấu hình
    - Đơn, lượt, khóa, chấm và hỗ trợ
    - C.2. Khóa, lượt và giảng viên
    - Đối soát ngoài website
    - Bài tuần và tiến độ nhóm
    - Một lượt cho một phiên bản của một Task
    - Kiểm tra
    - Bài bổ trợ cá nhân
    - C.3. Các endpoint bổ sung trong mã hiện tại
  - D. Test Cases chi tiết
    - D.1. Quản trị tài khoản và bảo toàn audit
    - D.2. Payload chấm Gemini đủ bốn tiêu chí
    - D.3. Từ chối đầu ra, dẫn chứng và mã lỗi không hợp lệ
    - D.4. Khóa AI khi thi và giữ bài khi thiếu cấu hình
    - D.5. Giữ mã lỗi đầu ra qua các lần thử lại
    - D.6. Phục hồi scoring và chat đúng revision sau khởi động
    - D.7. Phản biện độc lập, quyền sử dụng và đề bất biến
    - D.8. Thử và kích hoạt đúng cấu hình AI
    - D.9. Ngữ cảnh provider theo Task và điểm phiên bản đang xem
    - D.10. Đặt lại mật khẩu admin cục bộ và thu hồi truy cập
    - D.11. Đăng ký, phiên, quyền, khóa và SMTP thiếu
    - D.12. SMTP cục bộ và liên kết dùng một lần
    - D.13. Đơn thanh toán mô phỏng và cấp quyền một lần
    - D.14. Đối soát, tranh lượt, hoàn lượt, nộp tuần và trả sau hạn
    - D.15. Lọc kỹ năng qua các trang và phiên bản đề
    - D.16. Phiếu hỗ trợ, ảnh riêng và audit xử lý
    - D.17. Lưu MySQL qua khởi động và phiên bản bất biến
    - D.18. Phiên 60 phút và khóa ghi sau hạn/nộp
    - D.19. Gợi ý dựa trên nhiều đề và nguồn điểm riêng
    - D.20. Những ca cần nghiệm thu bổ sung

# DANH MỤC HÌNH ẢNH

- Hình 2.1. Use Case tổng quan WritePath
- Hình 3.1. Kiến trúc triển khai hiện hành
- Hình 3.2. Quan hệ cốt lõi giữa đề, bài viết và kết quả
- Hình 3.3. Quan hệ khóa học, lượt và chấm giảng viên
- Hình 3.4. Màn hình đăng nhập
- Hình 3.5. Bố cục trình viết với đề và phản hồi
- Hình 3.6. Hàng chờ của giảng viên trong môi trường kiểm thử
- Hình 3.7. Trang quản trị trong môi trường kiểm thử
- Hình 3.8. Tuần tự đăng nhập và phân luồng
- Hình 3.9. Tuần tự lưu nháp theo revision
- Hình 3.10. Tuần tự hội thoại gắn ngữ cảnh
- Hình 3.11. Tuần tự chấm điểm và giải thích theo phiên bản
- Hình 3.12. Tuần tự trừ lượt, chấm và công bố
- Hình 5.1. Chọn đề Task 2 trong kho
- Hình 5.2. Chọn đoạn trên bài nháp đã lưu
- Hình 5.3. Gửi câu hỏi và nhận thông báo thiếu cấu hình AI
- Hình 5.4. Lịch sử sau khi lưu bản sửa và chốt V1, V2
- Hình 5.5. Trang theo dõi bài gửi giảng viên

# DANH MỤC BẢNG BIỂU

- Bảng 1.1. Kế hoạch thực hiện 12 tuần theo đề cương
- Bảng 2.1. Yêu cầu phi chức năng và cách kiểm tra
- Bảng 2.2. Product Backlog trích từ bản phân tích
- Bảng 2.3. Đặc tả UC01 Chọn chế độ và làm bài
- Bảng 2.4. Đặc tả UC02 Nộp bài và nhận đánh giá AI
- Bảng 2.5. Đặc tả UC03 Trao đổi với AI và sửa bài
- Bảng 2.6. Đặc tả UC04 Mua lượt lẻ hoặc ghi danh khóa mô phỏng
- Bảng 2.7. Đặc tả UC05 Gửi giảng viên chấm và nhận kết quả
- Bảng 2.8. Đặc tả UC06 Biên soạn phản biện và xuất bản đề
- Bảng 2.9. Đặc tả UC07 Giao và nộp bài trong nhóm khóa
- Bảng 3.1. Công nghệ của bản mã hiện hành
- Bảng 3.2. Từ điển bảng users
- Bảng 3.3. Từ điển bảng sessions
- Bảng 3.4. Từ điển bảng password_resets
- Bảng 3.5. Từ điển bảng teacher_permissions
- Bảng 3.6. Từ điển bảng learner_preferences
- Bảng 3.7. Từ điển bảng account_events
- Bảng 3.8. Từ điển bảng questions
- Bảng 3.9. Từ điển bảng question_versions
- Bảng 3.10. Từ điển bảng editorial_assignments
- Bảng 3.11. Từ điển bảng editorial_events
- Bảng 3.12. Từ điển bảng taxonomy_items
- Bảng 3.13. Từ điển bảng assessment_sessions
- Bảng 3.14. Từ điển bảng essays
- Bảng 3.15. Từ điển bảng drafts
- Bảng 3.16. Từ điển bảng essay_versions
- Bảng 3.17. Từ điển bảng version_submission_keys
- Bảng 3.18. Từ điển bảng course_groups
- Bảng 3.19. Từ điển bảng enrollments
- Bảng 3.20. Từ điển bảng assignments
- Bảng 3.21. Từ điển bảng assignment_submissions
- Bảng 3.22. Từ điển bảng group_exercises
- Bảng 3.23. Từ điển bảng products
- Bảng 3.24. Từ điển bảng payment_methods
- Bảng 3.25. Từ điển bảng orders
- Bảng 3.26. Từ điển bảng credit_grants
- Bảng 3.27. Từ điển bảng credit_ledger
- Bảng 3.28. Từ điển bảng review_requests
- Bảng 3.29. Từ điển bảng teacher_evaluations
- Bảng 3.30. Từ điển bảng review_events
- Bảng 3.31. Từ điển bảng ai_configs
- Bảng 3.32. Từ điển bảng ai_conversations
- Bảng 3.33. Từ điển bảng ai_jobs
- Bảng 3.34. Từ điển bảng ai_invocations
- Bảng 3.35. Từ điển bảng support_tickets
- Bảng 3.36. Từ điển bảng support_attachments
- Bảng 3.37. Từ điển bảng notifications
- Bảng 3.38. Từ điển bảng notification_deliveries
- Bảng 3.39. Từ điển bảng operation_locks
- Bảng 3.40. API trọng tâm
- Bảng 4.1. Môi trường kiểm tra báo cáo
- Bảng 4.2. Kết quả kiểm tra và đo thử từ ngày 01/12 đến 06/12/2026
- Bảng 4.3. Đối chiếu yêu cầu và hiện trạng cần xử lý
- Bảng 5.1. Đối chiếu mục tiêu với kết quả thực tế
- Bảng 5.2. Kịch bản quay demo
- Bảng A.1. Product Backlog đầy đủ theo nguồn yêu cầu
- Bảng A.2. Tiêu chí nghiệm thu và hiện trạng
- Bảng B.1. Phạm vi Sprint 1
- Bảng B.2. Phạm vi Sprint 2
- Bảng B.3. Phạm vi Sprint 3
- Bảng B.4. Phạm vi Sprint 4
- Bảng B.5. Phạm vi Sprint 5
- Bảng B.6. Phạm vi Sprint 6
- Bảng C.1. Tài khoản
- Bảng C.2. Kho đề, lần làm bài và tiến độ
- Bảng C.3. AI, hội thoại và SSE
- Bảng C.4. Biên soạn, phản biện, xuất bản và cấu hình
- Bảng C.5. Đơn, lượt, khóa, chấm và hỗ trợ
- Bảng C.6. Đối soát ngoài website
- Bảng C.7. Bài tuần và tiến độ nhóm
- Bảng C.8. Một lượt cho một phiên bản của một Task
- Bảng C.9. API bổ sung ngoài hợp đồng cũ
- Bảng D.1. Chi tiết TC-BE01
- Bảng D.2. Chi tiết TC-BE02
- Bảng D.3. Chi tiết TC-BE03
- Bảng D.4. Chi tiết TC-BE04
- Bảng D.5. Chi tiết TC-BE05
- Bảng D.6. Chi tiết TC-BE06
- Bảng D.7. Chi tiết TC-BE07
- Bảng D.8. Chi tiết TC-BE08
- Bảng D.9. Chi tiết TC-BE09
- Bảng D.10. Chi tiết TC-BE10
- Bảng D.11. Chi tiết TC-BE11
- Bảng D.12. Chi tiết TC-BE12
- Bảng D.13. Chi tiết TC-BE13
- Bảng D.14. Chi tiết TC-BE14
- Bảng D.15. Chi tiết TC-BE15
- Bảng D.16. Chi tiết TC-BE16
- Bảng D.17. Chi tiết TC-BE17
- Bảng D.18. Chi tiết TC-BE18
- Bảng D.19. Chi tiết TC-BE19
- Bảng D.20. Ca kiểm thử và đánh giá cần theo dõi

# DANH MỤC TỪ VIẾT TẮT

| Từ viết tắt | Giải thích |
| --- | --- |
| IELTS | International English Language Testing System, hệ thống kiểm tra tiếng Anh quốc tế |
| AI | Artificial Intelligence, trí tuệ nhân tạo |
| LLM | Large Language Model, mô hình ngôn ngữ lớn |
| API | Application Programming Interface, giao diện lập trình ứng dụng |
| ERD | Entity Relationship Diagram, sơ đồ thực thể quan hệ |
| PK / FK | Primary Key / Foreign Key, khóa chính / khóa ngoại |
| TA / TR | Task Achievement / Task Response, đáp ứng yêu cầu Task 1 / Task 2 |
| CC | Coherence and Cohesion, mạch lạc và liên kết |
| LR | Lexical Resource, nguồn từ vựng |
| GRA | Grammatical Range and Accuracy, phạm vi và độ chính xác ngữ pháp |
| SSE | Server-Sent Events, luồng sự kiện từ máy chủ |
| SMTP | Simple Mail Transfer Protocol, giao thức gửi thư |
| CSRF | Cross-Site Request Forgery, giả mạo yêu cầu giữa các trang |
| HTTP / HTTPS | Hypertext Transfer Protocol / HTTP bảo vệ bằng TLS |
| JSON | JavaScript Object Notation, định dạng trao đổi dữ liệu |
| MAE | Mean Absolute Error, sai số tuyệt đối trung bình |
| p95 | Phân vị 95 của các giá trị đo |
| US / UC / TC | User Story / Use Case / Test Case, câu chuyện người dùng / ca sử dụng / ca kiểm thử |
| SPA | Single Page Application, ứng dụng một trang |
| UI / UX | User Interface / User Experience, giao diện / trải nghiệm người dùng |
| CRUD | Create, Read, Update, Delete, tạo, đọc, cập nhật, xóa |
| DTO | Data Transfer Object, đối tượng truyền dữ liệu |


# CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI

## 1.1. Giới thiệu

Sau khi hoàn thành một bài IELTS Writing, người học có thể nhận một band ước lượng nhưng vẫn chưa biết câu nào cần sửa trước. Nhận xét như “ý chưa phát triển” cần được liên hệ với luận điểm và phần giải thích cụ thể. Với bài mô tả biểu đồ, một câu đúng ngữ pháp vẫn có thể diễn giải sai số liệu. Nếu phản hồi chỉ xuất hiện ở cuối bài và thiếu ngữ cảnh, người học khó chuyển nhận xét thành hành động chỉnh sửa.

WritePath tổ chức việc luyện viết thành vòng lặp viết, nhận góp ý, hỏi lại, tự sửa và đánh giá lại. Người học chọn đoạn đang gặp khó khăn, đặt câu hỏi và đọc phản hồi ngay trong không gian viết. Mỗi phiên bản đã nộp được lưu riêng để việc sửa V2 vẫn bảo toàn bài V1 và kết quả từng nguồn. Giảng viên tham gia qua yêu cầu chấm một phiên bản cụ thể, cung cấp một nguồn đánh giá chuyên môn độc lập với phản hồi tự động.

Tên đề tài là “Xây dựng nền tảng luyện viết IELTS tích hợp phản hồi bằng trí tuệ nhân tạo theo thời gian thực dựa trên tương tác hội thoại”. Trong phạm vi thiết kế, thời gian thực được hiểu là phản hồi trong cùng buổi luyện sau thao tác chủ động gửi câu hỏi hoặc yêu cầu đánh giá. Mã nguồn hiện có cơ chế Server-Sent Events (SSE) để truyền trạng thái và nội dung, đồng thời lưu kết quả để đọc lại khi kết nối gián đoạn. Việc xác nhận chất lượng học thuật và độ trễ của dịch vụ bên ngoài còn cần thực nghiệm.

IELTS Academic Writing có hai Task với các yêu cầu khác nhau. Task 1 sử dụng tiêu chí Task Achievement, Task 2 sử dụng Task Response. Ba tiêu chí chung là Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. WritePath dùng các tiêu chí này để tổ chức phản hồi và dữ liệu đánh giá. Band trong ứng dụng được gắn với nguồn và mục đích luyện tập. [1], [2]

## 1.2. Mục tiêu đề tài

### 1.2.1. Mục tiêu tổng quát

Xây dựng nền tảng web hỗ trợ luyện IELTS Academic Writing Task 1 và Task 2, trong đó người học có thể lưu quá trình viết, nhận phản hồi theo ngữ cảnh, hỏi lại và theo dõi bản sửa. Nền tảng đồng thời cung cấp các quy trình chấm giảng viên, quản lý học liệu và quyền sử dụng khóa học phù hợp phạm vi đồ án cá nhân.

### 1.2.2. Mục tiêu cụ thể

M1. Bảo toàn quá trình viết. Người học mở một đề, lưu dàn ý và nháp, chốt V1 rồi sửa thành V2. Khi đọc lại, nội dung và kết quả của từng phiên bản phải truy vết được. Hai tab cùng sửa cần nhận biết xung đột thay vì ghi đè im lặng.

M2. Cung cấp góp ý có thể hỏi lại. Câu hỏi về một đoạn phải kèm đúng đoạn, đề và revision hoặc phiên bản đang xem. Khi nhận kết quả muộn, hệ thống vẫn giữ liên kết với ngữ cảnh gốc. Mục tiêu này được đánh giá riêng về giao thức, lưu dữ liệu và mức hữu ích của câu trả lời.

M3. Tổ chức đánh giá hai giai đoạn. Giai đoạn chấm trả bốn điểm cùng dẫn chứng. Giai đoạn giải thích dùng lại điểm đã lưu, đưa thứ tự ưu tiên sửa. Khi phần giải thích lỗi, điểm hợp lệ đã có được bảo toàn để thử lại đúng phần.

M4. Phân biệt luyện tập và kiểm tra độc lập. Hạn nộp được quản lý ở máy chủ. Bài kiểm tra đang diễn ra khóa trợ giúp AI. Tiến độ cần thể hiện đúng Task, nguồn điểm và điều kiện làm bài.

M5. Kiểm soát đúng quyền và lượt chấm. Nộp bài tuần ghi biên nhận. Gửi giảng viên chấm tiêu hao một lượt hợp lệ cho một phiên bản của một Task. Gửi lặp cùng yêu cầu trả lại kết quả cũ. Điểm giảng viên được công bố theo đúng người chấm được phân công.

M6. Cung cấp bằng chứng đánh giá. Kiểm thử chức năng và giao dịch được tách khỏi thực nghiệm học thuật. Chỉ số độ trễ và sai lệch band chỉ trở thành kết quả khi có dữ liệu đo và điều kiện thực nghiệm tương ứng.

## 1.3. Phạm vi đề tài

Đối tượng sử dụng gồm người học, giảng viên và quản trị viên. Khách chưa đăng nhập có thể đọc phần công khai. Dịch vụ trí tuệ nhân tạo (AI) là hệ thống ngoài được backend gọi thông qua bộ chuyển đổi. Các quyền miễn phí, mua lượt lẻ và mua khóa được gắn với tài khoản người học. Một tài khoản có quyền học thay đổi theo đơn hàng và thời hạn ghi danh mà vẫn giữ vai trò learner.

Phạm vi nội dung là IELTS Academic Writing. Task 1 có hình và dữ liệu tham chiếu, Task 2 có đề nghị luận. Mã hiện tại có kho đề, bộ lọc kỹ năng, trình soạn thảo, nháp, phiên bản, hội thoại, lịch sử, kiểm tra đầu vào và định kỳ. Phạm vi thương mại gồm một loại lượt chấm lẻ, khóa Writing Foundation Task 2, nhóm WF-01 và bốn bài tuần theo học liệu khởi tạo. Số bản ghi hiện có trong database có thể khác số lượng do seed ban đầu tạo.

Ứng dụng dùng React, TypeScript và Vite ở frontend, NestJS ở backend, Prisma và MySQL ở tầng dữ liệu. Cấu trúc PostgreSQL cũ vẫn nằm trong repository để giữ lịch sử chuyển đổi. Luồng khởi chạy và cấu hình Prisma hiện hành trỏ đến thư mục mysql. Bài mẫu tham khảo được đóng gói tĩnh ở frontend theo mã phiên bản đề.

Việc sử dụng dịch vụ AI ngoài, xác nhận email tới hộp thư thật, đánh giá độ chính xác band và đối soát tài chính thật cần điều kiện nghiệm thu riêng. Giao diện checkout hiện cung cấp thanh toán demo. Sự khác biệt giữa bản phân tích mô phỏng thanh toán và tài liệu vận hành đơn chờ đối soát được ghi ở chương 4 và chương 6.

## 1.4. Phương pháp thực hiện

Đồ án kết hợp khảo sát tài liệu, phân tích nghiệp vụ, thiết kế mô hình dữ liệu và phát triển theo từng đợt. Tài liệu phân tích yêu cầu cung cấp tác nhân, backlog và tiêu chí nghiệm thu. Đề cương cung cấp kế hoạch 12 tuần. Mã nguồn, migration và kiểm thử được dùng để đối chiếu mức đáp ứng tại thời điểm lập báo cáo ngày 01/12/2026.

Quá trình thiết kế bắt đầu từ sự khác nhau giữa lần làm bài, bản nháp và bản nộp. Từ đó, phản hồi AI, phiếu chấm giảng viên và biên nhận bài tuần đều gắn với đối tượng dữ liệu thích hợp. Việc kiểm tra nghiệp vụ thực hiện ở API và giao dịch database, cùng kiểm tra trạng thái ở giao diện để người dùng hiểu kết quả thao tác.

Tài liệu yêu cầu phân chia sáu sprint dự kiến, mỗi sprint hai tuần. Lịch sử phát triển và tài liệu bàn giao cho phép tổng hợp các mốc kỹ thuật. Chưa có đủ biên bản để xác nhận các cuộc họp Scrum đã diễn ra. Mục Sprint Review vì vậy được trình bày như bản tổng hợp sản phẩm theo mốc, kèm phần còn thiếu.

Kiểm chứng phần mềm dùng các test có sẵn, kiểm tra kiểu và build. Các tình huống tích hợp sử dụng database writepath_test cùng máy chủ AI và SMTP cục bộ do bộ test tạo. Ảnh chụp phục vụ báo cáo phải ghi rõ môi trường, trạng thái dịch vụ và dữ liệu minh họa. Kết quả từ dịch vụ kiểm thử xác nhận cách phần mềm xử lý giao thức và lưu trữ.

Nguồn hiện trạng và phương pháp kiểm chứng của đồ án được đối chiếu từ bản phân tích và repository. [8], [10]

## 1.5. Kế hoạch thực hiện

Kế hoạch 12 tuần được lấy từ đề cương có tên sinh viên Trương Minh Thuận. Mốc thời gian là 14/09/2026–06/12/2026. Tại ngày lập báo cáo, tuần 12 đang diễn ra. Cột sản phẩm dưới đây là sản phẩm dự kiến của kế hoạch. Kết quả thực tế được đối chiếu riêng ở chương 5.

Bảng 1.1. Kế hoạch thực hiện 12 tuần theo đề cương

| Tuần | Giai đoạn | Nội dung chính | Sản phẩm dự kiến |
| --- | --- | --- | --- |
| 1 (14-20/09) | Khởi động | Chốt phạm vi; rà soát prompt Task 1/Task 2; chuẩn hóa schema và hợp đồng AI; chuẩn bị mẫu smoke test. | Đặc tả phạm vi; prompt v0.2; schema; mẫu kiểm thử; báo cáo tuần 1. |
| 2 (21-27/09) | Phân tích | Phân tích yêu cầu, tác nhân, use case; khảo sát công cụ tương tự; hoàn thiện wireframe và tiêu chí chấp nhận. | SRS rút gọn; use case; bảng so sánh; prototype giao diện. |
| 3 (28/09-04/10) | Thiết kế | Thiết kế kiến trúc, cơ sở dữ liệu, phân quyền; khởi tạo dự án và luồng đăng nhập. | Tài liệu kiến trúc; ERD; mã nguồn nền; xác thực người dùng. |
| 4 (05-11/10) | Luồng người học | Xây dựng chức năng người học và quản lý đề, nháp, nộp bài, lịch sử, phiên bản cho Task 1/Task 2. | Luồng luyện viết hoạt động với dữ liệu mẫu. |
| 5 (12-18/10) | Tích hợp AI 1 | Tích hợp AI giai đoạn 1; gửi ảnh Task 1; chấm theo tiêu chí; xác thực JSON và xử lý đầu vào không đủ. | API đánh giá; màn hình band theo tiêu chí; log và lỗi có kiểm soát. |
| 6 (19-25/10) | Tích hợp AI 2 | Tích hợp AI giai đoạn 2; đánh dấu bằng chứng, phân loại lỗi, ưu tiên và gợi ý sửa. | Phản hồi chi tiết liên kết với đoạn văn; kiểm thử prompt. |
| 7 (26/10-01/11) | Hội thoại | Xây dựng Conversational UX, thread theo bài và phiên bản, streaming, sửa bài và đánh giá lại. | Hội thoại nhiều lượt; so sánh phiên bản; chỉ số thời gian phản hồi. |
| 8 (02-08/11) | Giảng viên | Xây dựng chức năng giáo viên: CRUD đề, xem bài, bổ sung nhận xét và điểm tham chiếu. | Trang giáo viên và luồng hybrid human-AI. |
| 9 (09-15/11) | Quản trị | Xây dựng quản trị cơ bản, thống kê lỗi lặp lại và tiến độ; hoàn thiện dashboard. | Trang quản trị; thống kê học tập; kiểm soát lượt AI. |
| 10 (16-22/11) | Kiểm thử | Kiểm thử chức năng, phân quyền, bảo mật, độ trễ, lỗi API và chi phí; sửa lỗi tích hợp. | Bộ test; báo cáo lỗi, hiệu năng và chi phí; bản beta. |
| 11 (23-29/11) | Thực nghiệm dự kiến | Đánh giá 40-60 bài với điểm giáo viên; chạy lặp độ ổn định; tính các chỉ số và phân tích phản hồi. | Bảng dữ liệu ẩn danh; kết quả MAE, bias, tỷ lệ sai lệch; phân tích. |
| 12 (30/11-06/12) | Hoàn thiện | Hiệu chỉnh theo kết quả; hoàn thiện website, tài liệu, khóa luận, slide và kịch bản bảo vệ. | Bản phát hành; báo cáo hoàn chỉnh; slide; video/kịch bản demo. |


Kế hoạch đề cương dự kiến đánh giá 40–60 bài ở tuần 11. Bản phân tích yêu cầu sau đó nêu phương án ít nhất 30 bài. Các tài liệu đã tìm thấy chưa kèm bộ bài có điểm giảng viên độc lập để xác nhận đã thực hiện. Báo cáo giữ cả hai mốc như lịch sử dự kiến và đưa quy mô thực nghiệm cuối cùng vào danh sách cần xác nhận.

# CHƯƠNG 2. PHÂN TÍCH YÊU CẦU

## 2.1. Khảo sát hiện trạng

Khảo sát của đồ án dựa trên tài liệu công khai và tài liệu nghiệp vụ. Chưa có dữ liệu điều tra người dùng để báo số người tham gia hoặc tỷ lệ hài lòng. Vấn đề được phân tích theo khả năng giúp người học hiểu nhận xét và thực hiện lần sửa tiếp theo.

Tự luyện bằng đề và bài mẫu giúp người học có chất liệu tham khảo. Việc nhận ra khoảng cách giữa bài của mình và bài mẫu phụ thuộc khả năng tự đánh giá. Giảng viên có thể liên hệ lập luận, dẫn chứng và mục tiêu bài viết để hướng dẫn, nhưng thời điểm trả bài phụ thuộc quy trình chấm. Phản hồi tự động tạo điều kiện kiểm tra và sửa nhiều lần trong buổi học, còn mức đúng đắn cần được đánh giá bằng bài tham chiếu.

Write & Improve của Cambridge công bố quy trình chọn đề, nộp bài, nhận phản hồi tự động và kiểm tra lại sau khi chỉnh sửa. Đây là cơ sở tham khảo cho vòng lặp luyện viết. Trang giới thiệu công khai được khảo sát chưa đủ để xác nhận chức năng hỏi đáp hội thoại hoặc cách quản lý phiên bản bên trong sản phẩm. [3]

So sánh phương pháp luyện viết từ khảo sát tài liệu

| Phương pháp | Thời điểm phản hồi | Dẫn chứng | Hỏi lại | Theo dõi bản sửa |
| --- | --- | --- | --- | --- |
| Tự luyện với đề, bài mẫu | Khi người học tự đối chiếu | Phải tự xác định đoạn tương ứng | Cần nguồn hỗ trợ khác | Phụ thuộc cách lưu cá nhân |
| Góp ý của giảng viên | Theo lịch nhận và trả bài | Có thể gắn với câu, đoạn | Theo kênh trao đổi và thời gian giảng viên | Cần quy trình lưu bản |
| Write & Improve theo trang giới thiệu | Tự động sau khi nộp | Có phản hồi về chỗ cần cải thiện | Chưa xác minh qua nguồn đã đọc | Cho sửa và kiểm tra lại |
| WritePath theo thiết kế | Sau thao tác gửi trong buổi luyện | Đoạn chọn hoặc dẫn chứng được kiểm tra | Hội thoại theo revision/phiên bản | Lưu V1, V2 và các nguồn kết quả |

Từ khảo sát, WritePath ưu tiên liên kết phản hồi với văn bản và giữ quá trình sửa. Quy trình chấm giảng viên bổ sung một kênh đánh giá riêng khi người học muốn nhận nhận xét chuyên môn. Việc cùng sử dụng hai nguồn phản hồi đòi hỏi giao diện luôn hiển thị đúng nguồn và phiên bản.

## 2.2. Yêu cầu chức năng

### 2.2.1. Chức năng của quản trị viên

Quản trị viên quản lý trạng thái tài khoản, vai trò và ba quyền của giảng viên theo từng Task, gồm soạn, phản biện và chấm. Đầu vào là tài khoản đích, quyền cần đổi và lý do. Kết quả là quyền hiện hành cùng nhật ký thao tác. Khi khóa tài khoản hoặc thay đổi quyền ảnh hưởng phiên đang dùng, hệ thống thu hồi hoặc kiểm lại phiên ở máy chủ.

Trong kho đề, quản trị viên phân công biên soạn, quản lý mã phân loại và công bố phiên bản đã được phản biện. Việc công bố yêu cầu xác nhận nguồn và quyền sử dụng. Người quản trị có thể điều phối người chấm, hủy yêu cầu hợp lệ và hoàn về đúng nguồn lượt theo quy tắc. Chấm điểm chuyên môn thuộc giảng viên được phân công.

Quản trị viên cấu hình quyền lợi sản phẩm cho đơn mới, quản lý phiên bản cấu hình AI, xem thống kê và xử lý phiếu hỗ trợ. Tác vụ thay đổi cấu hình AI phải qua bước thử trước khi kích hoạt. Số liệu thời gian xử lý hiện có giới hạn về mốc updatedAt được phân tích trong phần kiểm thử.

### 2.2.2. Chức năng của người học

Người học đăng ký, đăng nhập, đặt band mục tiêu và ngôn ngữ phản hồi. Kho đề hỗ trợ lọc theo Task, chủ đề, dạng và kỹ năng. Việc mở đề riêng của khóa yêu cầu ghi danh còn hiệu lực. Mở một đề để luyện tạo một lần làm bài, từ đó lưu dàn ý, nháp và các phiên bản đã chốt.

Trong tự luyện, người học chọn một đoạn hoặc gửi câu hỏi với ngữ cảnh hiện hành. Đánh giá toàn bài chỉ thực hiện trên phiên bản đã nộp. Người học xem điểm theo bốn tiêu chí, đọc giải thích, sửa và chốt bản tiếp theo. Lịch sử cần giữ các bản cũ và kết quả gắn với chúng. Gợi ý luyện tiếp dựa trên lỗi có dẫn chứng ở nhiều đề.

Người học có thể làm kiểm tra đầu vào và định kỳ. Máy chủ tạo phiên và quản lý deadline chung. Trợ giúp AI bị chặn khi phiên chưa nộp. Một mốc kiểm tra tổng hợp cần đủ dữ liệu của hai Task theo quy tắc đang dùng. Người học trong khóa mở nhóm, bắt đầu bài tuần và xác nhận một phiên bản để nhận biên nhận hoàn thành.

Khi gửi giảng viên chấm, người học chọn phiên bản và nguồn lượt. API kiểm chủ bài, độ dài, Task, hạn nguồn và số dư trước khi tạo yêu cầu. Lượt lẻ đưa bài vào hàng chờ của Task. Lượt khóa giao bài cho giảng viên phụ trách nhóm có quyền chấm Task đó. Cùng một giao dịch ghi yêu cầu và bút toán trừ. Hạn trả dự kiến là 48 giờ kể từ lúc gửi. Người học thấy tên người chấm khi đã phân công hoặc có giảng viên nhận bài.

### 2.2.3. Chức năng của giảng viên

Giảng viên soạn học liệu trong phạm vi Task được cấp. Bản Task 1 cần hình và dữ liệu đối chiếu. Giảng viên khác tác giả thực hiện phản biện khi có quyền tương ứng. Kết quả phản biện là chấp thuận hoặc trả về sửa với lý do, được lưu vào lịch sử phiên bản đề.

Giảng viên phụ trách nhóm đặt đề, tuần, chế độ và lịch. Hệ thống kiểm quyền nhóm và bảo toàn đề/chế độ đã có biên nhận. Tiến độ nhóm dùng biên nhận nộp và bài bổ trợ, giới hạn người xem theo quan hệ phụ trách.

Trong chấm bài, giảng viên được phân công hoặc có quyền nhận bài lượt lẻ theo Task có thể bắt đầu chấm. Chỉ một giảng viên nhận thành công khi hai người thao tác đồng thời. Giảng viên đã nhận đọc bản nộp được ghim và lưu bốn điểm theo bước 0,5 cùng nhận xét, gợi ý sửa. Ô dẫn chứng nguyên văn là tùy chọn và được kiểm khớp với bài nếu có nội dung. Người học thấy điểm khi giảng viên công bố.

### 2.2.4. Điều kiện sử dụng AI

AI hỗ trợ góp ý đoạn, hội thoại và đánh giá toàn bài. Góp ý đoạn phục vụ câu hỏi cụ thể, giữ toàn bài làm ngữ cảnh và không tự sinh band toàn bài. Chấm toàn bài tạo kết quả theo hai giai đoạn. Nội dung bài viết và lịch sử hội thoại được đưa vào như dữ liệu học tập, có hướng dẫn chống việc coi nội dung đó là lệnh thay chính sách.

Trong bài kiểm tra đang mở, server từ chối yêu cầu trợ giúp. Khi thiếu cấu hình kết nối, API trả lỗi dịch vụ và bài đã lưu vẫn có thể đọc. Bài dưới 50 từ bị chặn trước khi tạo yêu cầu chấm AI hoặc trừ lượt giảng viên. Bài đạt ngưỡng gửi nhưng dưới mốc 150 từ của Task 1 hoặc 250 từ của Task 2 được cảnh báo. Đề Task 1 thiếu hình hợp lệ hoặc dữ liệu đối chiếu bị chặn ở bước đánh giá AI.

Các quy tắc chức năng trên lấy từ tài liệu phân tích, đối chiếu phạm vi và mã hiện hành. [8], [10]

## 2.3. Yêu cầu phi chức năng

Các mục tiêu định lượng dưới đây được trích từ bản phân tích yêu cầu. Đã đo thử độ trễ chấm tuần tự trên sáu bài với Gemini. Cần thống nhất điều kiện đo cuối cho độ trễ hội thoại và tải đồng thời, vì đề cương và bản phân tích từng dùng các mốc khác nhau. [Kết quả chạy thử](TC_LAT_TC_BAND_GEMINI.md)

Bảng 2.1. Yêu cầu phi chức năng và cách kiểm tra

| Nhóm | Yêu cầu và cách kiểm tra | Hiện trạng bằng chứng |
| --- | --- | --- |
| Bảo mật | Thử người học B đọc bài A, giảng viên đọc ngoài phân công, learner gọi API admin | Có ca tích hợp và kiểm quyền theo tài nguyên |
| Toàn vẹn phiên bản | Chốt V1, tạo V2, nhận kết quả V1 muộn và đọc lại từng bản | Có dữ liệu liên kết version và test tương ứng |
| Lưu, khôi phục | Đổi revision cùng lúc, mất kết nối, đọc lại sau khởi động | Có xung đột 409 và bài lưu ở server |
| Toàn vẹn lượt | Cùng key gửi lặp, tranh lượt cuối, xác nhận đơn hoặc hủy đồng thời | Kiểm cả yêu cầu, số dư và sổ lượt trong test |
| Hiệu năng ứng dụng | Mục tiêu 20 phiên, p95 thao tác thường trong 3 giây | Log cũ ghi p95 lưu nháp 137 ms, chưa đo lại tải trong lượt này |
| Độ trễ AI | Mục tiêu p95 15 giây góp ý, 90 giây đánh giá, đo riêng thời gian chờ | Chạy thử chấm bài với Gemini cho p95 6,51 giây trên sáu bài tuần tự. Cần đo độ trễ hội thoại và tải đồng thời riêng. |
| Khả dụng | AI lỗi giữ bài và phần điểm hợp lệ, retry đúng giai đoạn | Có test provider cục bộ, cần nghiệm thu dịch vụ ngoài |
| Tương thích | Chrome, Edge ở 360, 768, 1366 px, điều khiển bàn phím | Tài liệu cũ có 24 tổ hợp, ảnh lượt hiện tại ghi môi trường riêng |
| Chất lượng AI | Bộ bài ẩn danh chấm độc lập, phân Task, tiêu chí và model/prompt | Chưa có bộ điểm đối chiếu cuối cùng |

## 2.4. Product Backlog

Backlog nguồn gồm US01–US37. Bảng trích giữ ưu tiên, Points và Sprint từ bản phân tích, xếp theo mã và cập nhật tình trạng kiểm chứng đến ngày 06/12/2026. Phụ lục A giữ cả kế hoạch gốc và ma trận truy vết hiện trạng. Các chức năng hồ sơ, lịch sử mua và thông báo được ghi riêng vì bộ 37 story chưa cấp mã cho chúng.

Bảng 2.2. Product Backlog trích từ bản phân tích

| ID | User Story | Priority | Points | Sprint | Hiện trạng kiểm chứng |
| --- | --- | --- | --- | --- | --- |
| US01 | Là khách, tôi muốn đăng ký bằng email để lưu bài viết và lịch sử luyện tập của mình. | Must | 3 | 1 | Đã kiểm trên Edge và API |
| US07 | Là người học, tôi muốn lưu dàn ý và bản nháp riêng để tiếp tục đúng chỗ đã viết. | Must | 5 | 2 | Đã kiểm lưu, đọc và xung đột revision |
| US08 | Là người học, tôi muốn chọn một đoạn và xin góp ý ngay khi đang viết để tự sửa trong buổi luyện. | Must | 5 | 3 | Đã kiểm luồng với AI giả lập |
| US09 | Là người học, tôi muốn nộp toàn bài để nhận điểm AI ước lượng và các lỗi có bằng chứng. | Must | 8 | 3 | Đã kiểm chức năng và đo thử Gemini, còn thiếu điểm chuẩn |
| US11 | Là người học, tôi muốn tạo phiên bản sửa và so sánh hai bản để thấy mình đã cải thiện ở đâu. | Must | 5 | 4 | Đã kiểm ghim và so sánh V1/V2 |
| US15 | Là học viên trong khóa, tôi muốn nộp bài theo tuần để ghi nhận tiến độ học của mình. | Must | 3 | 5 | Đã kiểm biên nhận và giữ số lượt |
| US19 | Là giảng viên phụ trách Task, tôi muốn chấm đúng phiên bản trong hàng chờ để trả bài có căn cứ. | Must | 5 | 5 | Đã kiểm nhận, lưu nháp và công bố trên Edge |
| US32 | Là người học, tôi muốn gửi một bản đã chọn bằng lượt chấm để biết điểm và nhận xét riêng của giảng viên. | Must | 5 | 5 | Đã kiểm gửi, định tuyến và sổ lượt |
| US33 | Là người học, tôi muốn ghi danh khóa qua đơn mô phỏng để mở đúng đề riêng, nhóm và số lượt đã công bố. | Must | 5 | 5 | Đã kiểm luồng đơn mô phỏng |
| US34 | Là người học tự do, tôi muốn hoàn thành buổi luyện với AI để tự học mà không cần giảng viên trực tuyến. | Must | 3 | 4 | Đã kiểm với AI giả lập, còn thiếu đánh giá chất lượng |


## 2.5. Use Case Diagram

![Hình 2.1. Use Case tổng quan WritePath](hinh/use-case.png)

Các elip UC01–UC07 dùng mã của phần đặc tả 2.6. UC05 có hai elip thể hiện thao tác gửi và theo dõi của người học, cùng thao tác nhận và trả bài của giảng viên. Elip US27, US31 bổ sung nghiệp vụ điều phối và cấp quyền của quản trị viên. Dịch vụ AI nằm ngoài ranh giới và tham gia UC02, UC03. Đường nối biểu thị sự tham gia của tác nhân.

## 2.6. Đặc tả Use Case

Bảy Use Case giữ mã và nội dung cốt lõi từ bản phân tích yêu cầu. Các đặc tả là hành vi cần đáp ứng. Trạng thái triển khai được đối chiếu qua bảng bằng chứng, kết quả test và các khác biệt ghi trong chương 4. Luồng mua mô phỏng UC04 được trình bày cùng khác biệt của tài liệu đối soát để giảng viên có thể xem xét phạm vi cuối.

### 2.6.1. UC01 Chọn chế độ và làm bài

Bảng 2.3. Đặc tả UC01 Chọn chế độ và làm bài

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC01 |
| Mục tiêu | Chọn đề và viết bản nháp theo chế độ luyện có AI hoặc kiểm tra độc lập. Dùng cho cả bài đầu vào và đánh giá định kỳ. |
| Tên Use Case | UC01 – Chọn chế độ và làm bài |
| Actor | Người học. |
| Mô tả | Chọn đề và viết bản nháp theo chế độ luyện có AI hoặc kiểm tra độc lập. Dùng cho cả bài đầu vào và đánh giá định kỳ. |
| Tiền điều kiện | Đã đăng nhập; đề còn hiệu lực và người học có quyền truy cập. Đề riêng yêu cầu ghi danh còn hiệu lực. |
| Luồng chính | 1. Chọn Task và mở đề. Task 1 hiển thị hình cùng vùng soạn thảo.<br>2. Chọn Luyện có AI hoặc Kiểm tra. Phiên kiểm tra hai Task dùng chung 60 phút và tắt trợ giúp trong lúc làm.<br>3. Nhập dàn ý và bài viết. Hệ thống đếm từ phần bài và tự lưu nháp.<br>4. Khi nộp hoặc hết giờ, máy chủ chốt các bản lưu đúng hạn và tự tạo một yêu cầu UC02 cho mỗi Task đủ điều kiện.<br>5. Khi cùng phiên có điểm AI hợp lệ cho cả hai Task, hiển thị band Writing ước lượng. |
| Luồng ngoại lệ | 1a. Đề bị ẩn hoặc chưa ghi danh: từ chối mở bài mới.<br>2a. Đang kiểm tra: từ chối gọi góp ý hoặc chat dù gửi yêu cầu từ tab khác.<br>3a. Mất mạng: báo chưa lưu, đồng hồ máy chủ vẫn chạy.<br>4a. Task trống, bài quá ngắn hoặc thiếu nguồn: ghi trạng thái riêng.<br>5a. Phiên thiếu điểm của một Task chưa hiển thị band Writing tổng hợp. |
| Hậu điều kiện | Bản nháp có thể mở lại; khi đã nộp, phiên bản bài bất biến và có nhãn chế độ làm. |
| Sự kiện bắt đầu | Người học chọn Bắt đầu luyện hoặc mở phiên kiểm tra. |
| Quy tắc nghiệp vụ | Máy chủ giữ deadline và quyền truy cập. Nháp dùng revision, bản nộp bất biến. Band một Task là trung bình TA hoặc TR, CC, LR, GRA rồi làm tròn nửa band. Band Writing = `RoundHalfBand((Band Task 1 + 2 × Band Task 2) / 3)`. Mốc .25 lên .5 và .75 lên số nguyên kế tiếp. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |

### 2.6.2. UC02 Nộp bài và nhận đánh giá AI

Bảng 2.4. Đặc tả UC02 Nộp bài và nhận đánh giá AI

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC02 |
| Mục tiêu | Đánh giá một Task theo hai giai đoạn: ước lượng điểm, sau đó giải thích và ưu tiên lỗi cần sửa. |
| Tên Use Case | UC02 – Nộp bài và nhận đánh giá AI |
| Actor | Người học; dịch vụ AI. |
| Mô tả | Đánh giá một Task theo hai giai đoạn: ước lượng điểm, sau đó giải thích và ưu tiên lỗi cần sửa. |
| Tiền điều kiện | Bản đã nộp thuộc người học, từ 50 từ trở lên và có cấu hình AI phù hợp. Task 1 cần hình và dữ liệu đối chiếu hợp lệ. |
| Luồng chính | 1. Với bài luyện, người học yêu cầu chấm một phiên bản đã nộp. Với phiên kiểm tra hai Task, UC01 tự gửi mỗi bản đủ điều kiện.<br>2. AI giai đoạn 1 trả bốn điểm tiêu chí và dẫn chứng. Backend kiểm cấu trúc, miền điểm và khớp nguyên văn.<br>3. Giai đoạn 2 dùng kết quả đã kiểm để giải thích và đưa gợi ý.<br>4. Lịch sử hiển thị điểm và gợi ý theo đúng phiên bản. Bấm dẫn chứng có vị trí để mở và tô sáng đoạn gốc. |
| Luồng ngoại lệ | 1a. Dưới 50 từ hoặc Task 1 thiếu nguồn hợp lệ: chưa tạo yêu cầu chấm.<br>1b. Đã đạt 50 từ nhưng dưới 150 từ cho Task 1 hoặc 250 từ cho Task 2: cảnh báo độ dài.<br>1c. Gửi chấm lại cùng phiên bản: trả công việc hiện có.<br>2a. AI lỗi: giữ bản nộp, báo trạng thái.<br>3a. Giai đoạn 2 lỗi: giữ điểm hợp lệ và cho thử lại phần giải thích. |
| Hậu điều kiện | Đánh giá gắn đúng bản nộp và cấu hình AI; không trừ lượt giảng viên, không tạo việc chấm thủ công. |
| Sự kiện bắt đầu | Người học chốt phiên bản và yêu cầu đánh giá. |
| Quy tắc nghiệp vụ | Kết quả gồm bốn tiêu chí. Scoring và explanation lưu riêng. Khi Gemini chọn mã đoạn S1, S2…, backend tự xác định `versionId`, `start`, `end` theo UTF-16 và xác minh đoạn gốc. Với dữ liệu cũ chỉ có trích dẫn, giao diện chỉ tô sáng khi khớp đúng một vị trí. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |

### 2.6.3. UC03 Trao đổi với AI và sửa bài

Bảng 2.5. Đặc tả UC03 Trao đổi với AI và sửa bài

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC03 |
| Mục tiêu | Giải thích một vấn đề ngay trong buổi luyện và cho người học tự kiểm tra câu đã sửa. |
| Tên Use Case | UC03 – Trao đổi với AI và sửa bài |
| Actor | Người học; dịch vụ AI. |
| Mô tả | Giải thích một vấn đề ngay trong buổi luyện và cho người học tự kiểm tra câu đã sửa. |
| Tiền điều kiện | Đang ở chế độ luyện, có quyền với bài, có đoạn được chọn hoặc nhận xét AI hợp lệ. |
| Luồng chính | 1. Chọn đoạn trong bài viết và mở trợ lý, hoặc gửi câu hỏi về bản đang xem.<br>2. Backend kiểm đoạn trích khớp với phần văn bản ở vị trí đã chọn rồi lưu vị trí theo revision hoặc ID bản nộp.<br>3. AI trả lời trong ngữ cảnh đã gửi. Người học bấm Quay lại đoạn này để mở đúng vị trí khi có thể xác định.<br>4. Người học sửa và lưu V2. Để nhận band mới, nộp V2 và đánh giá theo UC02.<br>5. Mở Lịch sử để so sánh V1 và V2. |
| Luồng ngoại lệ | 1a. Trong bài kiểm tra chưa nộp: khóa trợ giúp.<br>2a. Nhận xét thuộc V1: mở V1 hoặc cho chọn lại ngữ cảnh.<br>3a. Không đủ căn cứ: AI nêu giới hạn, không gán lỗi tưởng tượng.<br>4a. Chưa nộp V2: không gán điểm của V1 cho V2. |
| Hậu điều kiện | Hội thoại và góp ý được lưu theo phiên bản. Góp ý đoạn không tạo band toàn bài; điểm bản sửa không thay mốc năng lực độc lập. |
| Sự kiện bắt đầu | Người học chọn đoạn hoặc gửi câu hỏi. |
| Quy tắc nghiệp vụ | Lưu `selectedRange` gồm `start`, `end` và `contextKey`. Khi đoạn đã thay đổi và không xác định được vị trí, giữ trích dẫn và hiển thị bản nguồn. Bài kiểm tra chưa nộp bị chặn trợ giúp. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |

### 2.6.4. UC04 Mua lượt lẻ hoặc ghi danh khóa mô phỏng

Bảng 2.6. Đặc tả UC04 Mua lượt lẻ hoặc ghi danh khóa mô phỏng

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC04 |
| Mục tiêu | Cấp đúng quyền lợi cho một trong hai sản phẩm. Màn hình mua và biên nhận đều ghi “Thanh toán mô phỏng – không thu tiền thật”. |
| Tên Use Case | UC04 – Mua lượt lẻ hoặc ghi danh khóa mô phỏng |
| Actor | Người học. |
| Mô tả | Cấp đúng quyền lợi cho một trong hai sản phẩm. Màn hình mua và biên nhận đều ghi “Thanh toán mô phỏng – không thu tiền thật”. |
| Tiền điều kiện | Đã đăng nhập; sản phẩm hoạt động, quyền lợi và thời hạn đã được công bố. |
| Luồng chính | 1. Chọn lượt lẻ hoặc khóa. Xem Task áp dụng, số lượt, phạm vi một lượt, hạn trả dự kiến; riêng khóa có nhóm, đề và thời hạn.<br>2. Xác nhận tạo đơn Chờ xử lý. Chọn tình huống thanh toán mô phỏng.<br>3. Khi máy chủ ghi nhận thành công, cấp quyền một lần theo mã đơn: lượt lẻ chỉ cộng lượt; khóa tạo ghi danh, mở đúng nhóm/đề riêng và cấp lượt khóa.<br>4. Hiển thị biên nhận và số lượt theo nguồn. |
| Luồng ngoại lệ | 2a. Hủy hoặc thất bại: không cấp lượt và không mở nhóm.<br>3a. Tín hiệu thành công đến hai lần: không cấp trùng.<br>3b. Lỗi ghi dữ liệu: không thông báo đã cấp nếu quyền lợi chưa được lưu đầy đủ. |
| Hậu điều kiện | Tài khoản vẫn mang vai trò người học. Đơn lẻ không làm phát sinh ghi danh. Mua lượt chưa phải là sử dụng lượt. |
| Sự kiện bắt đầu | Người học chọn sản phẩm và xác nhận phương thức mô phỏng. |
| Quy tắc nghiệp vụ | Một đơn cấp quyền một lần. Phân biệt nhánh demo với đơn chờ đối soát. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |

### 2.6.5. UC05 Gửi giảng viên chấm và nhận kết quả

Bảng 2.7. Đặc tả UC05 Gửi giảng viên chấm và nhận kết quả

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC05 |
| Mục tiêu | Một lượt đổi lấy đánh giá của giảng viên cho một phiên bản của một Task. |
| Tên Use Case | UC05 – Gửi giảng viên chấm và nhận kết quả |
| Actor | Người học; giảng viên đúng Task; admin khi xử lý ngoại lệ. |
| Mô tả | Lượt lẻ vào hàng chờ theo Task. Lượt khóa giao thẳng cho giảng viên phụ trách nhóm đủ quyền. |
| Tiền điều kiện | Bản nộp thuộc người học, có ít nhất 50 từ và có lượt hợp lệ. Với lượt khóa, ghi danh còn hạn và giảng viên phụ trách có quyền chấm Task tương ứng. |
| Luồng chính | 1. Người học chọn phiên bản, nguồn lượt và xác nhận. Hạn dự kiến là 48 giờ từ lúc gửi.<br>2. Hệ thống tạo yêu cầu và trừ một lượt trong cùng giao dịch. Bài lượt lẻ chưa có người chấm. Bài lượt khóa hiện ngay giảng viên nhóm.<br>3. Giảng viên đủ quyền nhận bài. Nếu nhiều người nhận cùng lúc, chỉ một người được giao. Người học thấy tên người chấm và trạng thái Đang chấm.<br>4. Giảng viên nhập bốn điểm, nhận xét và gợi ý sửa, có thể kèm dẫn chứng nguyên văn. Công bố chuyển yêu cầu sang Đã trả bài.<br>5. Người học mở đúng phiên bản và xem hai nguồn điểm riêng. |
| Luồng ngoại lệ | 1a. Dưới 50 từ, nguồn lượt sai hoặc hết lượt: từ chối trước khi trừ. Dưới 150 từ Task 1 hoặc 250 từ Task 2: cảnh báo.<br>2a. Gửi lặp cùng yêu cầu: trả mã cũ và giữ số lượt đã trừ.<br>2b. Thiếu giảng viên nhóm đủ quyền: từ chối và giữ lượt khóa.<br>3a. Quản trị viên phân công hoặc chuyển người chấm và giữ mã bài. Hủy hợp lệ hoàn một lượt về nguồn ban đầu.<br>4a. Khóa hết hạn sau khi gửi: bài đã nhận vẫn được chấm và trả. |
| Hậu điều kiện | Bản đã trả được giữ trong lịch sử. Trường hợp hủy hiển thị Đã hủy – đã hoàn lượt. Hỏi AI hoặc tự sửa bài vẫn không tiêu hao lượt giảng viên. |
| Sự kiện bắt đầu | Người học xác nhận gửi bản viết bằng nguồn lượt. |
| Quy tắc nghiệp vụ | Một lượt cho một phiên bản của một Task. Gửi lại cùng key giữ nguyên kết quả. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |

### 2.6.6. UC06 Biên soạn phản biện và xuất bản đề

Bảng 2.8. Đặc tả UC06 Biên soạn phản biện và xuất bản đề

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC06 |
| Mục tiêu | Đưa đề Academic Task 1 hoặc Task 2 có nguồn hợp lệ vào kho chung, tách quyết định học thuật và quyết định xuất bản. |
| Tên Use Case | UC06 – Biên soạn phản biện và xuất bản đề |
| Actor | Giảng viên soạn; giảng viên phản biện; quản trị viên. |
| Mô tả | Đưa đề Academic Task 1 hoặc Task 2 có nguồn hợp lệ vào kho chung, tách quyết định học thuật và quyết định xuất bản. |
| Tiền điều kiện | Người soạn có quyền đúng Task. Có thể nhận phân công hoặc tự đề xuất. Người phản biện được cấp quyền và khác tác giả phiên bản đề. |
| Luồng chính | 1. Người soạn tạo nháp hoặc nhập học liệu được phép sử dụng; ghi nguồn và dạng đề.<br>2. Kiểm tra hình/dữ liệu đối chiếu Task 1 hoặc yêu cầu lập luận Task 2, rồi gửi phản biện.<br>3. Giảng viên khác rà soát định dạng, độ rõ và tính nhất quán; đề đạt chuyển Chờ xuất bản.<br>4. Admin kiểm nguồn, quyền sử dụng, trùng lặp và kết quả phản biện; công bố phiên bản đạt yêu cầu. |
| Luồng ngoại lệ | 2a. Thiếu hình hoặc nguồn: yêu cầu bổ sung.<br>3a. Tự phản biện hoặc ngoài Task được cấp: từ chối.<br>3b. Chưa đạt: trả tác giả cùng lý do để sửa.<br>4a. Đề đã sử dụng phát hiện sai: ẩn khỏi lượt làm mới, tạo phiên bản sửa. |
| Hậu điều kiện | Chỉ phiên bản đã công bố xuất hiện trong kho chung. Đề và hình gắn với bài đã nộp không bị ghi đè. |
| Sự kiện bắt đầu | Tác giả gửi bản nháp để phản biện và admin công bố. |
| Quy tắc nghiệp vụ | Quyền theo Task; người phản biện khác tác giả; xác nhận quyền sử dụng. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |

Dữ liệu chuẩn của Task 1 nằm trong `question_versions.referenceData`. Phiên bản cấu trúc `schemaVersion: 1` có `chartType`, `heading` và `keyFeatures` nếu có. Line, Bar và Pie dùng `unit`, `labels` và `series`. Table dùng `columns` và `rows`. Map ghi `beforeLabel`, `afterLabel` và `changes` theo vị trí. Process dùng danh sách `steps` có thứ tự. Backend kiểm dữ liệu khớp dạng đề và gửi hình cùng nguồn đối chiếu vào giai đoạn chấm TA. [Cấu trúc và bộ kiểm dữ liệu Task 1](../../backend/src/writing/task1-reference.ts)

### 2.6.7. UC07 Giao và nộp bài trong nhóm khóa

Bảng 2.9. Đặc tả UC07 Giao và nộp bài trong nhóm khóa

| Thuộc tính | Nội dung |
| --- | --- |
| Mã | UC07 |
| Mục tiêu | Tổ chức một nhóm theo khóa mẫu, mở bài theo tuần và ghi nhận hoàn thành. |
| Tên Use Case | UC07 – Giao và nộp bài trong nhóm khóa |
| Actor | Giảng viên phụ trách nhóm; học viên đã ghi danh. |
| Mô tả | Tổ chức một nhóm theo khóa mẫu, mở bài theo tuần và ghi nhận hoàn thành. |
| Tiền điều kiện | Khóa còn hạn; đề đúng quyền; giảng viên phụ trách nhóm; học viên đã có ghi danh hợp lệ từ UC04. |
| Luồng chính | 1. Giảng viên chọn đề, ghim phiên bản, đặt chế độ làm, giờ mở và hạn nộp.<br>2. Công bố bài cho đúng nhóm. Học viên vào Khóa của tôi để xem và bắt đầu viết.<br>3. Trong thời gian mở, học viên nộp bài và nhận biên nhận.<br>4. Giảng viên xem tiến độ nộp. Học viên chỉ dùng lượt khi chọn gửi một bản sang UC05. |
| Luồng ngoại lệ | 1a. Khóa hết hạn: không giao bài mới.<br>2a. Người chỉ mua lượt lẻ: từ chối vào nhóm.<br>3a. Nộp sau hạn chưa được gia hạn: không báo đã nộp.<br>4a. Khóa hết hạn: không tạo yêu cầu mới từ lượt khóa; bài và nhận xét cũ vẫn đọc được. |
| Hậu điều kiện | Trạng thái nộp bài nhóm được cập nhật độc lập với trạng thái chấm giảng viên. Không tự trừ lượt, kể cả khi nộp lại bản sửa. |
| Sự kiện bắt đầu | Giảng viên giao bài tuần hoặc học viên xác nhận nộp. |
| Quy tắc nghiệp vụ | Nộp tuần ghi biên nhận và không trừ lượt; kiểm ghi danh và lịch. |
| Nguồn và trạng thái | Đặc tả từ bản phân tích yêu cầu [8]. Kết quả triển khai đối chiếu Phụ lục A và D. |


# CHƯƠNG 3. THIẾT KẾ HỆ THỐNG

## 3.1. Kiến trúc hệ thống

WritePath sử dụng kiến trúc client–server với backend chia module trong một tiến trình. Frontend tổ chức route ở app, màn hình theo features, thành phần và adapter ở shared. HTTP client gọi /api/v1 với cookie phiên. NestJS nạp module tài khoản, viết, thương mại và AI, dùng Prisma Client truy cập MySQL. Worker AI cùng codebase đọc job đã lưu để thực hiện từng giai đoạn.

![Hình 3.1. Kiến trúc triển khai hiện hành](hinh/kien-truc.png)

Ví dụ, người học mở một đề Task 2 và bắt đầu viết. Màn hình gọi API tạo lần làm, backend ghim questionVersionId và tạo nháp. Lưu nháp gửi revision dự kiến, server kiểm quyền sở hữu và cập nhật có điều kiện. Khi chốt V1, nội dung được sao chụp vào essay_versions. Yêu cầu đánh giá sau đó tham chiếu mã V1, đưa vào job cả bản đề, bài viết và cấu hình sử dụng.

Khi worker hoàn tất scoring, phần điểm được lưu trước khi chạy explanation. Trình duyệt nhận snapshot qua SSE hoặc đọc lại GET job. Nếu người học đã sửa nháp mới, kết quả vẫn thuộc V1. Kiến trúc này cho phép phục hồi trạng thái mà người học không cần gửi lại yêu cầu chấm chỉ vì luồng sự kiện bị ngắt.

Xác thực phiên và kiểm vai trò được đặt ở middleware, guard và các điều kiện tài nguyên trong service/controller. Mật khẩu dùng scrypt với salt ngẫu nhiên theo password.ts. Token phiên được băm trước khi lưu. Cookie và CSRF được xử lý theo cấu hình môi trường. Khóa AI và SMTP thuộc backend. Công nghệ cụ thể được xác định từ mã hiện hành, trong khi tài liệu tổng quát của framework chỉ hỗ trợ giải thích cách tổ chức. [4], [5]

Nguồn kiến trúc thực tế là app.module.ts, HTTP client, schema và các service tương ứng trong repository. [10]

## 3.2. Technology Stack

Bảng 3.1. Công nghệ của bản mã hiện hành

| Layer | Công nghệ | Phiên bản | Lý do lựa chọn |
| --- | --- | --- | --- |
| Frontend | React | 19.3.1 | Chia trình viết, phản hồi và không gian vai trò |
| Frontend | TypeScript | 5.9.3 | Kiểu dữ liệu màn hình và hợp đồng adapter |
| Frontend | Vite | 7.3.8 | Máy chủ phát triển, proxy API và build |
| Routing | React Router DOM | 7.18.5 | Đường dẫn thực và bảo vệ luồng điều hướng |
| Backend | NestJS | 11.2.11 | Module, controller và cơ chế kiểm quyền |
| ORM | Prisma Client | 6.19.3 | Schema, migration, truy vấn và transaction |
| Database | MySQL | 8.4 theo Compose, 8.4.13 theo kiểm kê 30/11 | Quan hệ và giao dịch bài viết, lượt và kết quả |
| Auth | Session, scrypt | Mã trong repo, Node 24.14.1 | Thu hồi phiên và băm mật khẩu phía server |
| AI | HTTP provider, JSON Schema, SSE | writing-feedback-2 / academic-writing-1 | Ghim cấu hình, kiểm đầu ra và phản hồi theo phiên bản |


React được dùng để chia trình soạn thảo, bảng phản hồi và các màn hình theo nhiệm vụ. Vite phục vụ phát triển và đóng gói frontend. TypeScript giúp biểu diễn các trạng thái và hợp đồng dữ liệu giữa màn hình với adapter. Các phiên bản chính xác ở bảng được đọc từ lockfile của workspace. [4], [6]

NestJS tập hợp module và cơ chế xử lý HTTP. Prisma giúp thể hiện schema quan hệ, migration và giao dịch nghiệp vụ. Với yêu cầu tạo phiếu và trừ lượt cùng thành công, transaction cùng ràng buộc dữ liệu là phần cần thiết của xử lý. Tài liệu Prisma v6 mô tả transaction, thao tác chống gửi lặp và kiểm soát cạnh tranh tương ứng với dòng phiên bản đang dùng. [5], [7]

## 3.3. Thiết kế Database (ERD)

Schema hiện hành nằm ở backend/prisma/mysql, gồm các nhóm tài khoản, viết, AI, thương mại và thông báo. Mô hình được giữ riêng khỏi schema PostgreSQL cũ. Từ điển database ngày 30/11/2026 ghi nhận 38 bảng ứng dụng và bảng lịch sử migration. Số cột và khóa ngoại trong tài liệu đó là ảnh chụp lịch sử, cần đọc cùng ngày và môi trường kiểm kê.

![Hình 3.2. Quan hệ cốt lõi giữa đề, bài viết và kết quả](hinh/erd-viet.png)

![Hình 3.3. Quan hệ khóa học, lượt và chấm giảng viên](hinh/erd-thuong-mai.png)

Đầu đề ổn định được lưu ở questions, còn nội dung ở question_versions. Một lần làm trong essays tham chiếu chính xác bản đề. drafts biểu diễn trạng thái còn thay đổi và dùng essayId làm khóa. essay_versions chứa bản chốt có số thứ tự, revision nguồn, hash và liên kết cha. Quy tắc này bảo toàn học liệu và bài cũ khi tác giả hoặc người học chỉnh sửa.

Điểm AI thuộc ai_jobs gắn essayVersionId, còn điểm giảng viên thuộc teacher_evaluations nối qua review_requests. Bản nháp và bản nộp vì vậy không phải cùng một thực thể. Biên nhận bài tuần nối phiên bản với assignment và enrollment. Nguồn lượt và sổ phát sinh được tách để vừa đọc số dư, vừa giải thích lịch sử cộng trừ.

Hai hình thể hiện các quan hệ trọng tâm. Mã nguồn ERD đầy đủ trong hinh/erd-day-du.mmd được sinh từ toàn bộ khai báo model và relation của schema MySQL, bao gồm bảng tài khoản, cấu hình, học liệu, hỗ trợ và thông báo. Từ điển ở mục 3.4 bổ sung trường và ràng buộc để kiểm tra các quan hệ xuyên nhóm.

## 3.4. Mô tả các bảng dữ liệu

Từ điển gồm 38 bảng ứng dụng và 289 cột, đối chiếu trực tiếp với MySQL `writepath_test` ngày 06/12/2026. Bảng lịch sử migration thuộc Prisma. PK là khóa chính, FK là khóa ngoại. Các khóa tổ hợp và CHECK được ghi riêng bên dưới bảng liên quan. [Từ điển và ánh xạ màn hình](../TU_DIEN_DATABASE_WRITEPATH.md)

### 3.4.1. Tài khoản users

Một người đăng nhập vào WritePath, với tên, email và vai trò. Sử dụng tại Đăng nhập, /account, /admin/users.


Bảng 3.2. Từ điển bảng users

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã tài khoản dùng để nhận diện bản ghi. |
| email | varchar(254) | NOT NULL · UNIQUE | Địa chỉ dùng đăng nhập, đã chuẩn hóa |
| displayName | varchar(191) | NOT NULL | Tên dùng trên giao diện |
| passwordHash | varchar(191) | NOT NULL | Bản băm dùng kiểm tra mật khẩu |
| role | varchar(191) | NOT NULL · DEFAULT 'learner' | Vai trò truy cập hệ thống |
| active | tinyint(1) | NOT NULL · DEFAULT 1 | Đang hoạt động hoặc được phép sử dụng |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (email).


MySQL kiểm tra CHECK. Email lưu ở dạng đã cắt khoảng trắng và viết thường. Vai trò thuộc learner, teacher hoặc admin.

### 3.4.2. Phiên đăng nhập sessions

Một lần đăng nhập còn có thể được máy chủ xác thực qua cookie. Sử dụng tại Đăng nhập, đăng xuất, khôi phục phiên khi tải trang.


Bảng 3.3. Từ điển bảng sessions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phiên đăng nhập dùng để nhận diện bản ghi. |
| tokenHash | varchar(191) | NOT NULL · UNIQUE | Bản băm của mã xác thực |
| csrfHash | varchar(191) | NOT NULL | Bản băm mã kiểm tra khi gửi yêu cầu thay đổi dữ liệu trong phiên |
| userId | varchar(191) | NOT NULL · FK → users.id | Tài khoản gắn với bản ghi |
| expiresAt | datetime(3) | NOT NULL | Hạn hiệu lực của bản ghi |


Khóa duy nhất: (tokenHash).


### 3.4.3. Liên kết đặt lại mật khẩu password_resets

Một mã dùng để xác nhận yêu cầu đặt mật khẩu mới trước hạn. Tra ở /forgot-password, /reset-password.


Bảng 3.4. Từ điển bảng password_resets

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| tokenHash | varchar(191) | NOT NULL · PK | Bản băm của mã xác thực |
| userId | varchar(191) | NOT NULL · FK → users.id | Tài khoản gắn với bản ghi |
| expiresAt | datetime(3) | NOT NULL | Hạn hiệu lực của bản ghi |


### 3.4.4. Quyền giảng viên theo Task teacher_permissions

Bộ ba quyền soạn đề, phản biện đề và chấm bài của một giảng viên cho một Task. Tra ở /admin/users/teachers, /teacher, /teacher/content.


Bảng 3.5. Từ điển bảng teacher_permissions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| userId | varchar(191) | NOT NULL · PK · FK → users.id | Tài khoản giảng viên được cấu hình quyền |
| task | varchar(191) | NOT NULL · PK | Loại bài viết IELTS |
| author | tinyint(1) | NOT NULL · DEFAULT 0 | Được soạn đề cho Task này |
| review | tinyint(1) | NOT NULL · DEFAULT 0 | Được phản biện đề của tác giả khác cho Task này |
| mark | tinyint(1) | NOT NULL · DEFAULT 0 | Được chấm bài người học cho Task này |


### 3.4.5. Tùy chọn học tập learner_preferences

Band mục tiêu và ngôn ngữ phản hồi của một người học. Tra ở /progress, /account, góp ý AI.


Bảng 3.6. Từ điển bảng learner_preferences

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| learnerId | varchar(191) | NOT NULL · PK · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| targetBand | double | NOT NULL · DEFAULT 7 | Band người học đặt làm mục tiêu |
| feedbackLanguage | varchar(191) | NOT NULL · DEFAULT 'vi' | Ngôn ngữ mong muốn khi nhận góp ý |


### 3.4.6. Nhật ký quản lý tài khoản account_events

Một hành động quản trị, kèm người thực hiện, người bị tác động và lý do. Sử dụng tại Tạo, sửa, xóa tài khoản hoặc cấp quyền ở /admin/users.


Bảng 3.7. Từ điển bảng account_events

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã sự kiện quản lý tài khoản dùng để nhận diện bản ghi. |
| actorId | varchar(191) | NOT NULL · FK → users.id | Người thực hiện hành động |
| subjectId | varchar(191) | NOT NULL | Mã tài khoản chịu tác động, giữ được cả sau khi xóa tài khoản |
| reason | longtext | NOT NULL | Lý do đổi tài khoản hoặc nội dung quyền đã cấp |
| action | longtext | NOT NULL | Thao tác quản trị trên tài khoản đích |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


### 3.4.7. Đầu đề trong kho questions

Một mã đề ổn định qua các lần chỉnh sửa. Bảng này chỉ có cột id. Tra ở /practice, /teacher/content.


Bảng 3.8. Từ điển bảng questions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã đề gốc dùng để nhận diện bản ghi. |


### 3.4.8. Nội dung từng phiên bản đề question_versions

Một bản đề có tiêu đề, yêu cầu viết, kỹ năng, nguồn và trạng thái duyệt. Tra ở /practice, /write/:id, /teacher/content, /admin/content.


Bảng 3.9. Từ điển bảng question_versions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phiên bản đề dùng để nhận diện bản ghi. |
| questionId | varchar(191) | NOT NULL · FK → questions.id | Đầu đề ổn định trong kho |
| versionNo | int | NOT NULL | Số thứ tự phiên bản trong cùng đề hoặc lần làm |
| title | longtext | NOT NULL | Tiêu đề của phiên bản đề |
| task | varchar(191) | NOT NULL | Loại bài viết IELTS |
| type | varchar(191) | NOT NULL | Dạng đề trong Task |
| topic | varchar(191) | NOT NULL | Chủ đề nội dung |
| skills | json | NOT NULL · DEFAULT json_array() | Các mã kỹ năng viết gắn với bản đề |
| prompt | longtext | NOT NULL | Nội dung đề giao cho người viết |
| source | longtext | NOT NULL | Nguồn gốc học liệu |
| rights | longtext | NULL | Căn cứ quyền sử dụng học liệu |
| imageUrl | longtext | NULL | Địa chỉ hoặc dữ liệu ảnh của đề |
| referenceData | json | NULL | Dữ liệu đối chiếu cho hình hoặc nội dung đề |
| premium | tinyint(1) | NOT NULL · DEFAULT 0 | Bản đề yêu cầu quyền truy cập khóa học |
| status | varchar(191) | NOT NULL · DEFAULT 'draft' | Trạng thái nháp, chờ duyệt, đã duyệt hoặc đã xuất bản |
| authorId | varchar(191) | NULL · FK → users.id | Giảng viên được giao soạn hoặc tác giả bản đề |
| reviewerId | varchar(191) | NULL · FK → users.id | Giảng viên phản biện bản đề |
| rationale | longtext | NULL | Lý do hoặc kết luận của lần phản biện |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (questionId, versionNo).


MySQL kiểm tra CHECK. `skills` là mảng JSON. Task 1 chỉ dùng TA, CC, LR, GRA. Task 2 chỉ dùng TR, CC, LR, GRA.

### 3.4.9. Nhiệm vụ soạn đề editorial_assignments

Một yêu cầu của admin giao cho tác giả soạn một đề, có hạn và bản đề đầu ra. Tra ở /admin/content, /teacher/content.


Bảng 3.10. Từ điển bảng editorial_assignments

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã nhiệm vụ soạn đề dùng để nhận diện bản ghi. |
| authorId | varchar(191) | NOT NULL · FK → users.id | Giảng viên được giao soạn hoặc tác giả bản đề |
| assignedById | varchar(191) | NOT NULL · FK → users.id | Quản trị viên giao nhiệm vụ biên soạn |
| task | varchar(191) | NOT NULL | Loại bài viết IELTS |
| brief | longtext | NOT NULL | Nội dung yêu cầu biên soạn |
| dueAt | datetime(3) | NOT NULL | Hạn hoàn thành |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| questionVersionId | varchar(191) | NULL · UNIQUE · FK → question_versions.id | Bản đề cụ thể được giao hoặc được dùng khi viết |


Khóa duy nhất: (questionVersionId).


### 3.4.10. Lịch sử duyệt bản đề editorial_events

Một lần tạo, gửi duyệt, phản biện hoặc xuất bản một phiên bản đề. Tra ở /teacher/content, /admin/content.


Bảng 3.11. Từ điển bảng editorial_events

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã sự kiện duyệt đề dùng để nhận diện bản ghi. |
| actorId | varchar(191) | NOT NULL · FK → users.id | Người thực hiện hành động |
| questionVersionId | varchar(191) | NOT NULL · FK → question_versions.id | Bản đề cụ thể được giao hoặc được dùng khi viết |
| action | longtext | NOT NULL | Thao tác trong vòng đời bản đề |
| reason | longtext | NULL | Lý do phản biện hoặc căn cứ xuất bản |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


### 3.4.11. Danh mục chủ đề, dạng đề và mã lỗi taxonomy_items

Một mã phân loại có tên hiển thị và trạng thái sử dụng. Tra ở /admin/settings, /teacher/content, chọn mã lỗi cho AI.


Bảng 3.12. Từ điển bảng taxonomy_items

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã mục danh mục dùng để nhận diện bản ghi. |
| kind | varchar(191) | NOT NULL | Nhóm danh mục cho chủ đề, dạng đề hoặc mã lỗi |
| code | varchar(191) | NOT NULL | Mã ổn định trong một loại danh mục |
| label | longtext | NOT NULL | Tên dễ đọc để hiển thị |
| active | tinyint(1) | NOT NULL · DEFAULT 1 | Đang hoạt động hoặc được phép sử dụng |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (kind, code).


### 3.4.12. Phiên kiểm tra có giờ assessment_sessions

Một lần kiểm tra của người học có mục đích và hạn chung cho các bài thuộc phiên. Tra ở /assessment, /write/:id, bài tuần có giờ.


Bảng 3.13. Từ điển bảng assessment_sessions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phiên kiểm tra dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| purpose | varchar(191) | NOT NULL | Loại phiên đầu vào, định kỳ hoặc tuần |
| startedAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm bắt đầu |
| deadline | datetime(3) | NOT NULL | Hạn máy chủ chốt phiên kiểm tra |
| submittedAt | datetime(3) | NULL | Mốc chốt phiên, được giới hạn bởi hạn thi |


### 3.4.13. Lần làm bài viết essays

Một người học mở một bản đề để viết. Cùng người, cùng đề vẫn có thể có nhiều lần làm. Tra ở /practice, /write/:id, /history.


Bảng 3.14. Từ điển bảng essays

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã lần làm bài viết dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| questionVersionId | varchar(191) | NOT NULL · FK → question_versions.id | Bản đề cụ thể được giao hoặc được dùng khi viết |
| assessmentSessionId | varchar(191) | NULL · FK → assessment_sessions.id | Phiên kiểm tra chứa lần làm bài này, có thể trống khi tự luyện |
| mode | varchar(191) | NOT NULL · DEFAULT 'practice' | Chế độ luyện tập hoặc kiểm tra |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (assessmentSessionId, questionVersionId).


### 3.4.14. Bản nháp đang viết drafts

Nội dung và dàn ý hiện tại của một lần làm, cập nhật sau mỗi lần lưu thành công. Tra ở /write/:id.


Bảng 3.15. Từ điển bảng drafts

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| essayId | varchar(191) | NOT NULL · PK · FK → essays.id | Lần làm bài mà dòng này thuộc về |
| text | longtext | NOT NULL · DEFAULT '' | Nội dung hiện tại, có thể thay đổi sau lần lưu tiếp theo |
| outline | longtext | NOT NULL · DEFAULT '' | Dàn ý đang lưu |
| revision | int | NOT NULL · DEFAULT 0 | Số lần lưu dùng để nhận diện bản nháp |
| savedAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm lưu nháp thành công |


### 3.4.15. Phiên bản bài viết đã chốt essay_versions

Một ảnh chụp nội dung tại lần chốt V1, V2… của một lần làm. Tra ở /history, /group, /reviews, chấm AI.


Bảng 3.16. Từ điển bảng essay_versions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phiên bản bài nộp dùng để nhận diện bản ghi. |
| essayId | varchar(191) | NOT NULL · FK → essays.id | Lần làm bài mà dòng này thuộc về |
| versionNo | int | NOT NULL | Số thứ tự phiên bản trong cùng đề hoặc lần làm |
| parentVersionId | varchar(191) | NULL · FK → essay_versions.id | Phiên bản bài viết ngay trước bản sửa này |
| draftRevision | int | NOT NULL | Số revision của bản nháp đã được chốt |
| text | longtext | NOT NULL | Nội dung cố định của bản đã chốt |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| contentHash | varchar(191) | NOT NULL | Dấu băm của văn bản đã chốt |


Khóa duy nhất: (essayId, draftRevision) và (essayId, versionNo).


### 3.4.16. Dấu nhận biết lần chốt bài version_submission_keys

Một mã thao tác gắn với người học, nội dung yêu cầu và phiên bản đã tạo để bấm lại trả đúng bản cũ. Sử dụng tại Nút chốt phiên bản ở /write/:id.


Bảng 3.17. Từ điển bảng version_submission_keys

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã lần ghi nhận khóa nộp bài dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| key | varchar(191) | NOT NULL | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu |
| fingerprint | varchar(191) | NOT NULL | Dấu nhận diện yêu cầu chốt để so sánh khi dùng lại khóa |
| versionId | varchar(191) | NOT NULL · FK → essay_versions.id | Phiên bản bài đã trả cho lần chốt này |


Khóa duy nhất: (learnerId, key).


### 3.4.17. Nhóm lớp của khóa course_groups

Một nhóm có tên khóa và có thể có giảng viên phụ trách. Tra ở /group, /teacher/group, /admin/settings.


Bảng 3.18. Từ điển bảng course_groups

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã nhóm khóa dùng để nhận diện bản ghi. |
| name | longtext | NOT NULL | Tên hiển thị |
| courseTitle | longtext | NOT NULL | Tên khóa mà nhóm đang học |
| teacherId | varchar(191) | NULL · FK → users.id | Giảng viên phụ trách hoặc thực hiện thao tác |


### 3.4.18. Ghi danh vào nhóm enrollments

Quyền của một người học vào một nhóm từ ngày bắt đầu đến ngày hết hạn, do một đơn cấp. Tra ở /group, /account, mở đề của khóa.


Bảng 3.19. Từ điển bảng enrollments

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã lần ghi danh dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| groupId | varchar(191) | NOT NULL · FK → course_groups.id | Nhóm lớp liên quan |
| orderId | varchar(191) | NOT NULL · UNIQUE · FK → orders.id | Đơn mua đã cấp quyền lợi này |
| startsAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm bắt đầu quyền vào nhóm |
| expiresAt | datetime(3) | NOT NULL | Hạn hiệu lực của bản ghi |


Khóa duy nhất: (orderId).


### 3.4.19. Bài giao theo tuần assignments

Đề, chế độ và lịch của một tuần trong một nhóm. Tra ở /teacher/group, /group.


Bảng 3.20. Từ điển bảng assignments

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã bài giao theo tuần dùng để nhận diện bản ghi. |
| groupId | varchar(191) | NOT NULL · FK → course_groups.id | Nhóm lớp liên quan |
| questionVersionId | varchar(191) | NOT NULL · FK → question_versions.id | Bản đề cụ thể được giao hoặc được dùng khi viết |
| title | longtext | NOT NULL | Tiêu đề hiển thị |
| week | int | NOT NULL | Số thứ tự tuần trong nhóm |
| mode | varchar(191) | NOT NULL · DEFAULT 'practice' | Chế độ luyện tập hoặc kiểm tra |
| opensAt | datetime(3) | NULL | Giờ mở bài tuần nếu đặt lịch riêng |
| dueAt | datetime(3) | NULL | Hạn nộp theo lịch giảng viên. Khi trống, tính từ ngày ghi danh và số tuần |


Khóa duy nhất: (groupId, week).


### 3.4.20. Biên nhận nộp bài tuần assignment_submissions

Một phiên bản bài viết đã được nhận cho một tuần của một lượt ghi danh. Tra ở /group, tiến độ ở /teacher/group.


Bảng 3.21. Từ điển bảng assignment_submissions

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã biên nhận nộp tuần dùng để nhận diện bản ghi. |
| assignmentId | varchar(191) | NOT NULL · FK → assignments.id | Bài giao theo tuần có biên nhận này |
| enrollmentId | varchar(191) | NOT NULL · FK → enrollments.id | Lượt ghi danh xác định học viên và nhóm của họ |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| essayVersionId | varchar(191) | NOT NULL · FK → essay_versions.id | Phiên bản bài viết đã chốt được chọn |
| submittedAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm cấp biên nhận hoàn thành bài tuần |


Khóa duy nhất: (assignmentId, enrollmentId).


### 3.4.21. Bài bổ trợ cá nhân group_exercises

Một bài bổ trợ giảng viên giao cho một học viên đã ghi danh, cùng câu trả lời nếu đã nộp. Tra ở /teacher/group, /group.


Bảng 3.22. Từ điển bảng group_exercises

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã bài bổ trợ dùng để nhận diện bản ghi. |
| enrollmentId | varchar(191) | NOT NULL · FK → enrollments.id | Lượt ghi danh xác định học viên và nhóm của họ |
| teacherId | varchar(191) | NOT NULL · FK → users.id | Giảng viên phụ trách hoặc thực hiện thao tác |
| questionVersionId | varchar(191) | NOT NULL · FK → question_versions.id | Bản đề cụ thể được giao hoặc được dùng khi viết |
| key | varchar(191) | NOT NULL | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu |
| instruction | longtext | NOT NULL | Yêu cầu bổ trợ giao riêng |
| answer | longtext | NULL | Câu trả lời của học viên cho bài bổ trợ |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| submittedAt | datetime(3) | NULL | Thời điểm ghi nhận đã nộp |


Khóa duy nhất: (teacherId, key).


### 3.4.22. Gói được bán products

Một loại hàng có giá và quyền lợi hiện hành, như khóa Task 2 hoặc lượt chấm lẻ. Tra ở /courses, /checkout/:productId, /admin/settings.


Bảng 3.23. Từ điển bảng products

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã gói bán dùng để nhận diện bản ghi. |
| kind | varchar(191) | NOT NULL · UNIQUE | Loại nghiệp vụ |
| title | longtext | NOT NULL | Tên gói trên trang mua |
| credits | int | NOT NULL | Số lượt chấm đi kèm gói |
| durationDays | int | NULL | Số ngày hiệu lực của gói khóa |
| task | varchar(191) | NULL | Loại bài viết IELTS |
| groupId | varchar(191) | NULL · FK → course_groups.id | Nhóm lớp liên quan |
| priceVnd | int | NOT NULL | Giá hiện hành của gói, tính bằng đồng |


Khóa duy nhất: (kind).


### 3.4.23. Phương thức thanh toán payment_methods

Một phương thức có thể bật để hiển thị khi đặt mua. Hai mã demo được backend hỗ trợ. Tra ở /checkout/:productId.


Bảng 3.24. Từ điển bảng payment_methods

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phương thức dùng ở checkout |
| label | varchar(191) | NOT NULL | Tên hiển thị của phương thức |
| enabled | tinyint(1) | NOT NULL · DEFAULT 1 | Có hiển thị cho người đặt mua hay không |


### 3.4.24. Đơn mua và kết quả xác nhận orders

Một giao dịch đặt mua, giữ bản sao thông tin sản phẩm lúc đặt cùng trạng thái xử lý. Tra ở /checkout/:productId, /orders/:orderId, /account/orders, /admin.


Bảng 3.25. Từ điển bảng orders

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã đơn mua dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| productId | varchar(191) | NOT NULL · FK → products.id | Gói được chọn trong đơn |
| key | varchar(191) | NOT NULL | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu |
| status | varchar(191) | NOT NULL · DEFAULT 'pending' | Trạng thái hiện tại |
| kind | varchar(191) | NOT NULL | Loại sản phẩm được sao lại lúc đặt |
| title | longtext | NOT NULL | Tên gói được sao lại lúc đặt |
| credits | int | NOT NULL | Số lượt cam kết theo đơn lúc đặt |
| durationDays | int | NULL | Số ngày quyền lợi được chụp lúc đặt khóa |
| task | varchar(191) | NULL | Giới hạn Task được chụp lúc đặt |
| groupId | varchar(191) | NULL | Mã nhóm dự kiến cấp theo cấu hình lúc đặt |
| reference | longtext | NULL | Mã tham chiếu giao dịch dùng khi admin đối soát |
| reason | longtext | NULL | Lý do xác nhận hoặc từ chối đơn |
| handledById | varchar(191) | NULL · FK → users.id | Admin đã quyết định đơn đối soát |
| handledAt | datetime(3) | NULL | Thời điểm xử lý đơn |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| amountVnd | int | NULL | Số tiền của đơn lúc mua, tính bằng đồng |
| paymentMethodId | varchar(191) | NULL · FK → payment_methods.id | Phương thức đã chọn ở checkout |
| contactName | varchar(191) | NULL | Tên người liên hệ ghi tại lúc đặt |
| contactEmail | varchar(254) | NULL | Email liên hệ ghi tại lúc đặt |


Khóa duy nhất: (learnerId, key).


### 3.4.25. Nguồn lượt chấm đã cấp credit_grants

Số lượt một đơn cấp cho một người học, số còn lại, giới hạn Task và hạn dùng. Tra ở /reviews, /account, /progress.


Bảng 3.26. Từ điển bảng credit_grants

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã nguồn lượt đã cấp dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| orderId | varchar(191) | NOT NULL · UNIQUE · FK → orders.id | Đơn mua đã cấp quyền lợi này |
| kind | varchar(191) | NOT NULL | Loại nghiệp vụ |
| task | varchar(191) | NULL | Giới hạn Task của nguồn lượt. Lượt lẻ có thể không giới hạn Task |
| issued | int | NOT NULL | Tổng lượt ban đầu được cấp từ đơn này |
| remaining | int | NOT NULL | Số lượt còn lại từ chính nguồn này |
| expiresAt | datetime(3) | NULL | Hạn hiệu lực của bản ghi |


Khóa duy nhất: (orderId).


MySQL kiểm tra CHECK. Số dư `remaining` nằm trong khoảng từ 0 tới `issued`.

### 3.4.26. Sổ phát sinh lượt chấm credit_ledger

Một lần cộng hoặc trừ vào một nguồn lượt, gắn yêu cầu chấm khi có. Sử dụng tại Xác nhận đơn, gửi giảng viên chấm, hủy yêu cầu.


Bảng 3.27. Từ điển bảng credit_ledger

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã bút toán lượt dùng để nhận diện bản ghi. |
| grantId | varchar(191) | NOT NULL · FK → credit_grants.id | Nguồn lượt có biến động |
| eventKey | varchar(191) | NOT NULL · UNIQUE | Khóa sự kiện để ghi đúng một lần |
| reviewId | varchar(191) | NULL · FK → review_requests.id | Yêu cầu giảng viên chấm bài liên quan |
| delta | int | NOT NULL | Mức thay đổi số lượt có dấu, cộng khi cấp hoặc hoàn, trừ khi gửi chấm |
| reason | longtext | NOT NULL | Mã nghiệp vụ giải thích biến động lượt |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (eventKey).


### 3.4.27. Yêu cầu giảng viên chấm review_requests

Một người học dùng một nguồn lượt để gửi một phiên bản bài viết cho người chấm. Tra ở /reviews, /teacher, /admin/reviews.


Bảng 3.28. Từ điển bảng review_requests

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã yêu cầu giảng viên chấm dùng để nhận diện bản ghi. |
| learnerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu dữ liệu hoặc thực hiện thao tác |
| essayVersionId | varchar(191) | NOT NULL · FK → essay_versions.id | Phiên bản bài viết đã chốt được chọn |
| creditGrantId | varchar(191) | NOT NULL · FK → credit_grants.id | Nguồn lượt được chọn để trả cho lần chấm |
| assignedTeacherId | varchar(191) | NULL · FK → users.id | Giảng viên hiện được giao chấm. Giá trị NULL khi bài lượt lẻ còn chờ nhận. |
| key | varchar(191) | NOT NULL | Khóa thao tác để nhận biết người dùng gửi lại cùng yêu cầu |
| task | varchar(191) | NOT NULL | Loại bài viết IELTS |
| status | varchar(191) | NOT NULL · DEFAULT 'waiting' | Trạng thái chờ, đang chấm, đã trả hoặc đã hủy |
| reason | longtext | NULL | Lý do hủy nếu yêu cầu đã hủy |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| dueAt | datetime(3) | NOT NULL | Hạn trả dự kiến của giảng viên |
| returnedAt | datetime(3) | NULL | Thời điểm trả kết quả cho học viên |


Khóa duy nhất: (learnerId, key). Chỉ mục biểu thức `review_active_version` giữ tối đa một yêu cầu chưa hủy trên mỗi bản nộp. Chỉ mục `(assignedTeacherId, status, task)` hỗ trợ lọc hàng chờ.


### 3.4.28. Phiếu điểm giảng viên teacher_evaluations

Bốn điểm tiêu chí và lời nhận xét của một yêu cầu chấm, có thể còn là nháp. Tra ở /teacher, /reviews, /progress.


Bảng 3.29. Từ điển bảng teacher_evaluations

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| reviewId | varchar(191) | NOT NULL · PK · FK → review_requests.id | Yêu cầu giảng viên chấm bài liên quan |
| scores | json | NOT NULL | Bốn điểm theo thứ tự TA hoặc TR, CC, LR, GRA |
| evidence | longtext | NOT NULL | Trích nguyên văn từ bài viết, có thể để chuỗi rỗng |
| note | longtext | NOT NULL | Nhận xét chung của giảng viên |
| suggestion | longtext | NOT NULL | Gợi ý sửa của giảng viên |
| publishedAt | datetime(3) | NULL | Thời điểm công bố phiếu điểm |


### 3.4.29. Nhật ký điều phối chấm review_events

Một lần admin đổi người chấm hoặc hủy yêu cầu, có tác nhân và lý do. Tra ở /admin/reviews.


Bảng 3.30. Từ điển bảng review_events

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã sự kiện điều phối chấm dùng để nhận diện bản ghi. |
| reviewId | varchar(191) | NOT NULL · FK → review_requests.id | Yêu cầu giảng viên chấm bài liên quan |
| actorId | varchar(191) | NOT NULL · FK → users.id | Người thực hiện hành động |
| action | longtext | NOT NULL | Hành động đã xảy ra |
| reason | longtext | NOT NULL | Lý do xử lý được lưu cùng bản ghi |
| teacherId | varchar(191) | NULL | Mã giảng viên mới trong lần điều phối lại |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


### 3.4.30. Cấu hình chấm và góp ý AI ai_configs

Một cấu hình model và hướng dẫn, có mốc thử và kích hoạt. Tra ở /admin/settings.


Bảng 3.31. Từ điển bảng ai_configs

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phiên bản cấu hình AI dùng để nhận diện bản ghi. |
| label | longtext | NOT NULL | Tên bộ cấu hình do admin đặt |
| model | varchar(191) | NOT NULL | Mã model được chọn để xử lý |
| instructions | longtext | NOT NULL | Hướng dẫn bổ sung cho model |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| createdById | varchar(191) | NOT NULL | Mã quản trị viên tạo cấu hình |
| testedAt | datetime(3) | NULL | Thời điểm thử cấu hình thành công |
| testedTask | varchar(191) | NULL | Task dùng để thử cấu hình |
| activatedAt | datetime(3) | NULL | Thời điểm kích hoạt cấu hình |
| active | tinyint(1) | NOT NULL · DEFAULT 0 | Đang hoạt động hoặc được phép sử dụng |


### 3.4.31. Ngữ cảnh hội thoại về bài viết ai_conversations

Một cuộc trao đổi gắn với đúng revision nháp hoặc phiên bản bài đã chốt. Tra ở /write/:id, xem lại phản hồi.


Bảng 3.32. Từ điển bảng ai_conversations

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã ngữ cảnh hội thoại dùng để nhận diện bản ghi. |
| essayId | varchar(191) | NOT NULL · FK → essays.id | Lần làm bài mà dòng này thuộc về |
| essayVersionId | varchar(191) | NULL · FK → essay_versions.id | Phiên bản bài viết đã chốt được chọn |
| revision | int | NULL | Revision của bản nháp dùng để hỏi, trống khi hỏi trên bản đã chốt |
| contextKey | varchar(220) | NOT NULL | Khóa phân biệt bản nháp hoặc bản chốt làm ngữ cảnh |
| text | longtext | NOT NULL | Bản sao nội dung bài tại mốc dùng để trò chuyện |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (essayId, contextKey).


### 3.4.32. Yêu cầu và kết quả xử lý AI ai_jobs

Một lượt hỏi đáp hoặc một yêu cầu chấm toàn bài. Điểm AI nằm ở đây. Tra ở /write/:id, /history, /progress.


Bảng 3.33. Từ điển bảng ai_jobs

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã yêu cầu xử lý AI dùng để nhận diện bản ghi. |
| ownerId | varchar(191) | NOT NULL · FK → users.id | Người học sở hữu yêu cầu AI |
| essayVersionId | varchar(191) | NULL · FK → essay_versions.id | Phiên bản bài viết đã chốt được chọn |
| conversationId | varchar(191) | NULL · FK → ai_conversations.id | Cuộc hội thoại chứa lượt hỏi đáp này |
| operationKey | varchar(220) | NOT NULL | Khóa nhận biết yêu cầu AI để xử lý gửi lặp |
| requestHash | varchar(191) | NOT NULL | Dấu băm dùng để đối chiếu nội dung yêu cầu |
| kind | varchar(191) | NOT NULL | Loại yêu cầu hỏi đáp hoặc chấm toàn bài |
| status | varchar(191) | NOT NULL · DEFAULT 'queued' | Trạng thái xếp hàng, đang chạy, hoàn tất hoặc lỗi |
| stage | varchar(191) | NOT NULL | Giai đoạn chat, chấm điểm hoặc giải thích |
| question | longtext | NULL | Câu người học hỏi AI |
| selectedText | longtext | NULL | Đoạn bài người học chọn để hỏi |
| selectedRange | json | NULL | Vị trí UTF-16 của đoạn đã chọn và mã revision hoặc bản nộp. |
| input | json | NOT NULL | Ảnh chụp ngữ cảnh đưa vào job, gồm bài viết và thông tin đề |
| scoring | json | NULL | Điểm theo từng tiêu chí, kèm evidenceAnchor khi có vị trí dẫn chứng đã xác thực. |
| explanation | json | NULL | Giải thích điểm, lỗi ưu tiên và dẫn chứng sửa |
| answer | longtext | NULL | Câu trả lời đã hoàn thành |
| partialAnswer | longtext | NULL | Phần câu trả lời AI đã nhận khi đang truyền |
| errorCode | varchar(191) | NULL | Mã lỗi khi xử lý yêu cầu AI |
| model | varchar(191) | NOT NULL | Mã model được chọn để xử lý |
| providerBase | longtext | NOT NULL | Địa chỉ gốc dịch vụ AI gắn với job |
| promptVersion | varchar(191) | NOT NULL | Phiên bản hướng dẫn hệ thống ghim cho job |
| rubricVersion | varchar(191) | NOT NULL | Phiên bản bộ tiêu chí ghim cho job |
| configId | varchar(191) | NULL · FK → ai_configs.id | Cấu hình AI đã dùng |
| attempts | int | NOT NULL · DEFAULT 0 | Số lần tiến trình xử lý đã nhận job hoặc giai đoạn của job |
| lease | varchar(191) | NULL | Mã giữ quyền xử lý job của tiến trình hiện tại |
| leaseUntil | datetime(3) | NULL | Hạn giữ quyền xử lý trước khi job có thể được nhận lại |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| updatedAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Mốc admin và luồng phát kết quả dùng để nhận biết thay đổi. Hiện chỉ được mặc định khi tạo |


Khóa duy nhất: (ownerId, operationKey).


### 3.4.33. Lần gọi nhà cung cấp AI ai_invocations

Một lần gọi cho một giai đoạn của job hoặc một lần thử cấu hình, kèm thời gian và mức dùng. Sử dụng tại Thử cấu hình ở /admin/settings, thống kê ở /admin.


Bảng 3.34. Từ điển bảng ai_invocations

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã lần gọi AI dùng để nhận diện bản ghi. |
| jobId | varchar(191) | NULL · FK → ai_jobs.id | Yêu cầu xử lý AI liên quan |
| configId | varchar(191) | NULL · FK → ai_configs.id | Cấu hình AI đã dùng |
| stage | varchar(191) | NOT NULL | Giai đoạn chat, chấm điểm hoặc giải thích |
| model | varchar(191) | NOT NULL | Mã model được chọn để xử lý |
| startedAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm bắt đầu |
| finishedAt | datetime(3) | NULL | Thời điểm kết thúc lần gọi |
| httpStatus | int | NULL | Mã HTTP từ nhà cung cấp nếu có |
| inputTokens | int | NULL | Số token đầu vào nếu được báo cáo |
| outputTokens | int | NULL | Số token đầu ra nếu được báo cáo |
| totalTokens | int | NULL | Tổng token nếu có số liệu |
| cost | decimal(65,30) | NULL | Chi phí của lần gọi nếu có |
| currency | varchar(191) | NULL | Đơn vị tiền của chi phí |


### 3.4.34. Phiếu báo lỗi support_tickets

Một vấn đề người dùng gửi, có thể gắn đề, yêu cầu AI và người xử lý. Tra ở /support, /admin/support.


Bảng 3.35. Từ điển bảng support_tickets

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã phiếu hỗ trợ dùng để nhận diện bản ghi. |
| userId | varchar(191) | NOT NULL · FK → users.id | Người gửi phiếu báo lỗi |
| questionId | varchar(191) | NULL · FK → questions.id | Đầu đề ổn định trong kho |
| jobId | varchar(191) | NULL · FK → ai_jobs.id | Yêu cầu xử lý AI liên quan |
| resolvedById | varchar(191) | NULL · FK → users.id | Admin đã xử lý phiếu |
| text | longtext | NOT NULL | Nội dung sự cố mà người gửi mô tả |
| status | varchar(191) | NOT NULL · DEFAULT 'open' | Trạng thái phiếu hỗ trợ |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |
| resolvedAt | datetime(3) | NULL | Thời điểm xử lý phiếu |


### 3.4.35. Ảnh đính kèm phiếu support_attachments

Dữ liệu của một ảnh đi cùng một phiếu báo lỗi. Sử dụng tại Đính kèm hoặc mở ảnh tại /support, /admin/support.


Bảng 3.36. Từ điển bảng support_attachments

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| ticketId | varchar(191) | NOT NULL · PK · FK → support_tickets.id | Phiếu báo lỗi chứa ảnh |
| name | longtext | NOT NULL | Tên tệp ảnh gửi kèm |
| mime | varchar(191) | NOT NULL | Loại nội dung của ảnh |
| bytes | mediumblob | NOT NULL | Dữ liệu ảnh dạng nhị phân |


MySQL kiểm tra CHECK. MIME thuộc `image/png` hoặc `image/jpeg`. Dữ liệu dài từ 1 đến 262144 byte.

### 3.4.36. Nội dung thông báo notifications

Một thông báo chung với nội dung và nơi cần mở, có thể gửi cho nhiều người. Tra ở /notifications, thông báo nhóm và sự kiện đơn hoặc bài chấm.


Bảng 3.37. Từ điển bảng notifications

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã thông báo dùng để nhận diện bản ghi. |
| eventKey | varchar(191) | NOT NULL · UNIQUE | Khóa của sự kiện phát sinh thông báo |
| kind | varchar(191) | NOT NULL | Loại sự kiện mà thông báo đại diện |
| title | varchar(191) | NOT NULL | Tiêu đề người nhận nhìn thấy |
| body | text | NOT NULL | Nội dung thông báo |
| target | varchar(191) | NULL | Đường dẫn trong ứng dụng để mở từ thông báo |
| senderId | varchar(191) | NULL | Mã người gửi tại lúc gửi nếu có |
| senderName | varchar(191) | NULL | Tên người gửi được chụp tại lúc gửi |
| senderRole | varchar(191) | NULL | Vai trò người gửi tại lúc gửi |
| createdAt | datetime(3) | NOT NULL · DEFAULT CURRENT_TIMESTAMP(3) | Thời điểm tạo bản ghi |


Khóa duy nhất: (eventKey).


### 3.4.37. Hộp thư theo người nhận notification_deliveries

Một thông báo đến một người cụ thể, kèm thời điểm người đó đọc. Sử dụng tại Chuông thông báo, /notifications.


Bảng 3.38. Từ điển bảng notification_deliveries

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Mã lần giao thông báo dùng để nhận diện bản ghi. |
| notificationId | varchar(191) | NOT NULL · FK → notifications.id | Thông báo chung được gửi đến hộp thư |
| recipientId | varchar(191) | NOT NULL · FK → users.id | Người nhận bản thông báo này |
| readAt | datetime(3) | NULL | Thời điểm riêng người nhận đánh dấu đã đọc |


Khóa duy nhất: (notificationId, recipientId).


### 3.4.38. Khóa đồng bộ nghiệp vụ operation_locks

Một dòng có tên cố định để các giao dịch cùng thao tác lần lượt khi cấu hình cần nhất quán. Sử dụng tại Nội bộ khi quản lý admin, cấu hình AI, danh mục.


Bảng 3.39. Từ điển bảng operation_locks

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| id | varchar(191) | NOT NULL · PK | Tên thao tác dùng để khóa dòng khi nhiều giao dịch cùng thực hiện |



## 3.5. Thiết kế API

API hiện hành dùng tiền tố /api/v1. Kết quả thành công được bọc trong data và requestId. Lỗi có code, message, có thể có fields, cùng requestId. Xác thực dùng cookie phiên. Thao tác ghi từ web gửi X-WritePath-Client và token CSRF. Các thao tác cần chống gửi lặp dùng Idempotency-Key.

Bảng 3.40. API trọng tâm

| Method | Endpoint sau /api/v1 | Mô tả | Auth |
| --- | --- | --- | --- |
| POST | /auth/login | Tạo phiên với email, password | Công khai |
| GET | /me | Đọc danh tính hiện hành | Phiên hợp lệ |
| GET | /questions | Lọc và phân trang kho đề | Công khai, lọc theo quyền |
| POST | /essays | Mở lần làm từ questionVersionId | Learner |
| PATCH | /essays/:id/draft | Lưu text, outline, expectedRevision | Chủ bài |
| POST | /essays/:id/versions | Chốt một phiên bản | Chủ bài, key |
| POST | /conversations/:id/messages | Hỏi về ngữ cảnh đã ghim | Chủ hội thoại, key |
| POST | /ai/evaluations | Đánh giá essayVersionId | Chủ phiên bản |
| GET | /ai/jobs/:id/events | Nhận tiến độ và nội dung SSE | Chủ job |
| POST | /assignments/:id/submissions | Tạo biên nhận bài tuần | Ghi danh hợp lệ |
| POST | /review-requests | Tạo yêu cầu, trừ một lượt | Learner, key |
| POST | /review-requests/:id/publish | Công bố điểm giảng viên | Người chấm được giao |

Ví dụ sau minh họa cấu trúc gửi câu hỏi, với ID và nội dung do báo cáo đặt để giải thích hợp đồng. Đây là ví dụ đã loại dữ liệu định danh. Trạng thái thực tế của lời gọi phải dựa trên kết quả chạy tương ứng.

```http
POST /api/v1/conversations/conversation-example/messages
Content-Type: application/json
Idempotency-Key: operation-example
X-WritePath-Client: web
X-CSRF-Token: <token-cua-phien-kiem-thu>

{"text":"Vì sao lập luận này cần giải thích thêm?","selectedText":"Public transport can reduce traffic.","draftRevision":1}
```

```json
{"data":{"jobId":"job-example","essayVersionId":null,"conversationId":"conversation-example"},"requestId":"request-example"}
```

API nhận câu hỏi trả HTTP 202 khi tạo job thành công. Có thể nhận 409 khi revision đã cũ, 403 khi bài kiểm tra chưa kết thúc, hoặc 503 khi kết nối AI chưa được cấu hình. Phụ lục C mô tả các nhóm API, đầu vào, lỗi và khác biệt giữa hợp đồng cũ với mã hiện tại.

## 3.6. Giao diện hệ thống

Kho đề đặt Task, kỹ năng, chủ đề và tìm kiếm gần danh sách để người học lựa chọn bài phù hợp. Phần xem trước cho biết yêu cầu đề và bài mẫu khi có. Quyền truy cập đề khóa được kiểm lại ở backend, đồng thời giao diện thể hiện trạng thái khóa.

Trình viết đặt đề, dàn ý, vùng nhập bài và phản hồi trong cùng không gian. Người học có thể đọc nhận xét trong khi giữ văn bản ở bên cạnh. Revision và trạng thái lưu giúp phân biệt bản đang gõ với nội dung server đã xác nhận. Khi chọn đoạn, thao tác hỏi giữ lại đoạn trích để câu trả lời có điểm tựa trong bài.

![Hình 3.4. Màn hình đăng nhập](hinh/ui-login.png)

Ảnh chụp ngày 01/12/2026 trên Edge headless, viewport 1440 × 1000, dữ liệu writepath_test. Tác vụ nền đã tắt và dịch vụ AI ngoài chưa cấu hình.

![Hình 3.5. Bố cục trình viết với đề và phản hồi](hinh/ui-trinh-viet.png)

Ảnh chụp ngày 01/12/2026 trên Edge headless, viewport 1440 × 1000, dữ liệu writepath_test. Tác vụ nền đã tắt và dịch vụ AI ngoài chưa cấu hình.

![Hình 3.6. Hàng chờ của giảng viên trong môi trường kiểm thử](hinh/ui-giang-vien.png)

Ảnh chụp ngày 01/12/2026 trên Edge headless, viewport 1440 × 1000, dữ liệu writepath_test. Tác vụ nền đã tắt và dịch vụ AI ngoài chưa cấu hình.

![Hình 3.7. Trang quản trị trong môi trường kiểm thử](hinh/ui-quan-tri.png)

Ảnh chụp ngày 01/12/2026 trên Edge headless, viewport 1440 × 1000, dữ liệu writepath_test. Tác vụ nền đã tắt và dịch vụ AI ngoài chưa cấu hình.


Màn hình Bài chấm cho người học chọn một phiên bản và nguồn lượt trước khi xác nhận. Hàng chờ giảng viên tập trung bài được phân công và trạng thái chấm. Trang quản trị hỗ trợ điều phối, quyền giảng viên và thống kê. Chương 5 sử dụng các ảnh thao tác khác để trình bày kết quả của một tình huống cụ thể.

## 3.7. Sơ đồ tuần tự

### 3.7.1. Đăng nhập

![Hình 3.8. Tuần tự đăng nhập và phân luồng](hinh/seq-login.png)

Server xác minh thông tin, tạo phiên rồi trả dữ liệu người dùng. Frontend chọn trang đích theo vai trò. Thông báo sai thông tin được thiết kế tránh xác nhận riêng rằng một email có tồn tại. Sau đăng xuất, session cũ bị thu hồi.

### 3.7.2. Lưu nháp và xử lý xung đột

![Hình 3.9. Tuần tự lưu nháp theo revision](hinh/seq-draft.png)

expectedRevision là điều kiện để cập nhật. Khi hai tab cùng giữ revision cũ, một lần ghi thành công làm revision tăng. Lần còn lại nhận 409 cùng dữ liệu phục vụ xử lý xung đột. Trạng thái “đã lưu” cần dựa trên xác nhận API.

### 3.7.3. Hỏi về đoạn đang chọn

![Hình 3.10. Tuần tự hội thoại gắn ngữ cảnh](hinh/seq-chat.png)

Backend kiểm đoạn trích, chủ bài và chế độ trước khi ghi job. SSE chuyển snapshot về frontend. Khi mất kết nối, GET job phục hồi trạng thái đã lưu. Giao thức có mã hiện hành và ca provider kiểm thử, còn độ hữu ích của lời giải thích cần người có chuyên môn đánh giá.

### 3.7.4. Chấm hai giai đoạn

![Hình 3.11. Tuần tự chấm điểm và giải thích theo phiên bản](hinh/seq-grade.png)

Hai giai đoạn được lưu riêng. Scoring hợp lệ được giữ ngay cả khi explanation lỗi. Retry yêu cầu đúng failedStage để tránh chạy lại một phần đã có kết quả. Job ghim phiên bản prompt, rubric và cấu hình phục vụ truy vết.

### 3.7.5. Gửi và trả bài giảng viên

![Hình 3.12. Tuần tự trừ lượt, chấm và công bố](hinh/seq-review.png)

Tạo review, giảm số dư và ghi ledger nằm trong một transaction. Giảng viên lưu bản nháp trước khi công bố. Người học đọc điểm sau công bố, kết quả vẫn tham chiếu đúng phiên bản đã gửi. Nộp bài tuần sử dụng giao dịch ghi biên nhận riêng như đã phân tích ở mục 2.2.

# CHƯƠNG 4. TRIỂN KHAI VÀ KIỂM THỬ

## 4.1. Môi trường phát triển

Bảng 4.1. Môi trường kiểm tra báo cáo

| Thành phần | Phiên bản hoặc cấu hình | Mục đích |
| --- | --- | --- |
| Hệ điều hành | Windows, PowerShell | Môi trường kiểm tra tại workspace |
| Node.js | 24.14.1 | Chạy backend, frontend và node:test |
| npm | 11.11.0 | Cài phụ thuộc và chạy script dự án |
| MySQL | 8.4 theo container hiện có | writepath_dev và writepath_test tách riêng |
| Git | 2.53.0.windows.2 | Đối chiếu phiên bản và remote |
| Trình duyệt | Microsoft Edge headless qua playwright-core | Ảnh chụp hiện hành, không sử dụng hồ sơ người thật |
| Word | 16.0 | Cập nhật trường và kiểm trang bản thảo |


Các phiên bản công cụ trên là môi trường kiểm tra báo cáo ngày 01/12/2026. Chưa có hồ sơ đầy đủ để khẳng định toàn bộ quá trình phát triển trước đó dùng cùng cấu hình phần cứng và hệ điều hành. README hướng dẫn chạy Windows với PowerShell và Docker Desktop. Backend và frontend sử dụng lockfile riêng.

## 4.2. Cấu trúc source code

```text
WritePath/
  frontend/
    src/app/              Route, khung ứng dụng, điều kiện vào trang
    src/features/         Auth, practice, feedback, learning, courses,
                          reviews, management, accounts, notifications
    src/shared/           HTTP client, session, kiểu dữ liệu, UI dùng chung
    test/domain/          Ca kiểm thử quy tắc độc lập
  backend/
    src/auth/             Tài khoản, session, quyền và khôi phục mật khẩu
    src/writing/          Kho đề, nháp, phiên bản và tiến độ
    src/ai/               Provider, job, SSE, biên soạn và cấu hình
    src/commerce/         Đơn, lượt, nhóm, chấm, hỗ trợ, thông báo
    prisma/mysql/         Schema và migration đang sử dụng
    prisma/schema/        Schema PostgreSQL lưu từ giai đoạn trước
    scripts/              Lệnh migration và kiểm thử
    test/                 Ca HTTP và kịch bản trình duyệt
  scripts/                Thiết lập môi trường và tài khoản quản trị
  docs/                   Phạm vi, kiến trúc, API và nghiệm thu
  compose.yaml            Cấu hình dịch vụ dữ liệu local
```

Ví dụ với lưu nháp, route /write/:id mở Writer trong features/practice. Màn hình gọi client dùng chung với API /essays/:id/draft. WritingModule chuyển đến EssaysService, nơi kiểm người học, quyền đề, hạn bài và revision trước khi ghi drafts. Như vậy một tính năng đi qua các thư mục theo trách nhiệm, và việc kiểm nghiệp vụ cuối cùng nằm phía server.

Trong frontend/test/domain còn các kiểu và quy tắc phục vụ test độc lập. Mười ca ở đây kiểm tra logic dữ liệu của mô hình test. Việc chạy đủ mười ca chưa bao phủ component hoặc giao dịch MySQL, vì vậy báo cáo liệt kê riêng kết quả tích hợp backend.

## 4.3. Hướng dẫn cài đặt

Máy cài mới cần Git, Node 24, npm, Docker Desktop chạy Linux containers hoặc MySQL 8.4 được cấu hình tương đương. Chạy các lệnh từ PowerShell. Các giá trị xác thực chỉ được đặt trên máy chạy theo script và hướng dẫn README.

```powershell
git clone https://github.com/thuantmt/DATN_IELTS_Writing_AI.git
cd DATN_IELTS_Writing_AI
.\scripts\setup-dev.ps1
docker compose --env-file backend/.env up -d --wait mysql
cd backend
npm.cmd ci
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
cd ..
.\scripts\create-admin.ps1 -Email 'admin@writepath.local'
cd frontend
npm.cmd ci
```

Script thiết lập từ chối ghi đè cấu hình đã có. Script tạo admin yêu cầu nhập và xác nhận mật khẩu tại máy. Khi dùng MySQL có sẵn, cấu hình database phát triển và test riêng, dùng utf8mb4 và các tham số theo README. DATABASE_URL và TEST_DATABASE_URL giữ chuỗi kết nối riêng. APP_ORIGIN phải khớp địa chỉ giao diện. Khóa AI không phải điều kiện để mở kho đề, đăng nhập và lưu nháp.

```powershell
# Terminal backend, tại thư mục backend
npm.cmd run build
npm.cmd start
```

```powershell
# Terminal frontend, tại thư mục frontend
npm.cmd run dev
```

Backend mặc định lắng nghe loopback cổng 3001 và in địa chỉ /api/v1. Frontend dùng http://localhost:5173 và Vite proxy chuyển /api. Kiểm tra thành công bằng mở kho đề, đăng ký tài khoản thử, quay lại đăng nhập và lưu một bản nháp. Khi triển khai bản build, máy chủ cần trả index.html cho các route giao diện dùng đường dẫn thực.

AI_BASE_URL, AI_API_KEY và AI_MODEL được cấu hình ở backend khi thực sự nghiệm thu AI. Provider mặc định có base URL tương thích OpenAI và có xử lý nhánh Gemini theo base URL trong mã. Lượt lập báo cáo dùng provider cục bộ trong test. Không xác định model hoặc nhà cung cấp đang dùng ngoài hệ thống chỉ từ URL mặc định. SMTP_HOST và các biến SMTP liên quan phục vụ luồng khôi phục. Khi chưa có dịch vụ, giao diện và API phải báo thiếu cấu hình đúng trạng thái.

## 4.4. Sprint Review

Bảng dưới tổng hợp các đợt theo tài liệu yêu cầu và các mốc kỹ thuật. Mã sprint là kế hoạch nguồn. Sản phẩm hiện có được đối chiếu bằng repository và tài liệu nghiệm thu cuối tháng 11. Chưa có biên bản họp hoặc ngày nghiệm thu cho từng sprint để xác nhận hoàn thành đúng lịch dự kiến.

| Sprint dự kiến | Story theo kế hoạch | Sản phẩm hiện có theo repo | Tồn đọng |
| --- | --- | --- | --- |
| 1 | US01, US02, US04, US22, US24, US31, US03 | Tài khoản, quyền và mục tiêu | SMTP ngoài chưa nghiệm thu |
| 2 | US05, US07, US17, US23, US30, US29 | Kho đề, nháp và biên soạn | Nguồn và quyền học liệu cần xác nhận từng đề |
| 3 | US08, US09, US25 | Góp ý, chấm AI và cấu hình | Đã đo thử độ trễ Gemini, còn thiếu điểm đối chiếu |
| 4 | US06, US10, US11, US14, US34 | Kiểm tra, hội thoại và phiên bản | Đã xác minh ghi và mở đúng phiên bản. Chỉ số vận hành dựa trên updatedAt còn giới hạn. |
| 5 | US12, US13, US15, US16, US18, US19, US32, US33, US35, US36 | Nhóm, lượt, chấm và tiến độ | Kiểm thử đã xác nhận US19 và US32. Cần chốt phạm vi đối soát ngoài demo. |
| 6 | US27, US28, US37, US20, US21, US26 | Điều phối, hỗ trợ và hoàn thiện | Video, bộ bài chuẩn và chính sách hoàn sau hạn |


Ba thay đổi cần được ghi rõ khi đối chiếu tài liệu là chuyển schema hoạt động sang MySQL, chuyển điều hướng sang đường dẫn thực và bổ sung các màn hình hồ sơ/thông báo. Những điểm này cho thấy tài liệu cần theo cùng phiên bản ứng dụng để người nghiệm thu có thể thực hiện lại đúng thao tác.

## 4.5. Kiểm thử

### 4.5.1. Kết quả kiểm tra trong lượt lập báo cáo

Bảng 4.2. Kết quả kiểm tra và đo thử từ ngày 01/12 đến 06/12/2026

| TC | Tên test | Kết quả mong đợi | Kết quả thực tế | Status |
| --- | --- | --- | --- | --- |
| TC-FE | 10 ca quy tắc frontend | 10 ca đạt | npm test đạt 10/10, fail 0 | Đạt |
| TC-BUILD | Build frontend | TypeScript và Vite hoàn tất | Vite 7.3.8, 1644 module | Đạt |
| TC-TYPE | Kiểm tra kiểu backend | Không lỗi kiểu | tsc --noEmit -p tsconfig.json, exit 0 | Đạt |
| TC-BE | Ca tích hợp backend trên MySQL test | Đạt bộ ca hiện hành | Lần chạy nghiệm thu 06/12 đạt 29/29. Số 19/19 thuộc mốc 01/12. | Đạt |
| TC-UI | Edge trên bản build, ba vai trò và điều hướng bài | Mở đúng vai trò, chốt V1/V2 và xem đúng bản đã chấm | Lần chạy bản build sau khi xử lý kết quả thiếu trích dẫn đạt 13/13. | Đạt |
| TC-LAT | Độ trễ AI ngoài | Có t0/t1/t2/t3 và phân bố | Sáu bài trên Gemini, p50 hoàn tất 4,37 giây, p95 6,51 giây, 0 lỗi | Đã chạy thử |
| TC-BAND | Band so điểm giảng viên | Có tập bài và cặp điểm độc lập | Có điểm Gemini, 0/6 bản có điểm giảng viên trong DB kiểm thử | Chờ điểm độc lập |


Lần chạy backend đầu dừng ở bước migration vì container MySQL đang tắt. Sau khi khởi động lại container có sẵn, bộ kiểm thử được chạy lại trên writepath_test. Kết quả cuối cùng và các ca không đạt được ghi đúng ở bảng trên và Phụ lục D. Việc phục hồi môi trường không làm thay đổi mã ứng dụng.

### 4.5.2. Kiểm thử đúng nghiệp vụ

Các kiểm tra cần theo luồng API thực và đối chiếu trạng thái sau giao dịch. Với quyền bài viết, A tạo và lưu bài, B gọi API cùng ID phải nhận từ chối. Với phiên bản, V1 đã chốt cần giữ nguyên khi nháp và V2 thay đổi. Với lượt cuối, hai yêu cầu khác nhau tranh cùng nguồn phải có tối đa một yêu cầu thành công và số dư giữ hợp lệ.

Nộp bài tuần được kiểm bằng số biên nhận và số dòng ledger trước/sau. Sự thành công của biên nhận phải đi cùng việc không có bút toán tiêu hao. Giảng viên chấm kiểm bằng quyền người được giao, khả năng lưu nháp và việc người học chỉ thấy điểm khi công bố. Test bộ nhớ frontend được dùng bổ trợ cho các ca giao dịch HTTP/MySQL.

### 4.5.3. Đánh giá phản hồi thời gian thực

Phép đo đề xuất ghi t0 khi người học gửi, t1 khi nhận tín hiệu xử lý, t2 khi có nội dung học tập hữu ích đầu tiên và t3 khi phản hồi hoàn tất. T1−t0 thể hiện khả năng báo trạng thái. T2−t0 và t3−t0 phản ánh thời gian chờ nội dung và hoàn tất. Cần ghi riêng thời gian xếp hàng, model, mạng, loại Task, độ dài bài và giai đoạn thử lại.

Mã hiện hành phát SSE theo marker gồm updatedAt, stage và status. Schema AiJob đặt updatedAt mặc định now() nhưng chưa có @updatedAt. Các lần worker cập nhật nội dung không luôn thay mốc thời gian này. Vì vậy nội dung từng phần cùng stage/status có thể chưa tạo marker mới. Thống kê trung bình lấy updatedAt−createdAt cũng có thể sai. Đây là hạn chế cần sửa trước khi dùng số thống kê làm kết quả độ trễ AI.

Ngày 06/12/2026, sáu bài chạy lần lượt qua API WritePath với `gemini-3.5-flash-lite` trên MySQL kiểm thử. Tín hiệu xử lý có p95 49 ms, điểm bốn tiêu chí xuất hiện ở p95 5,07 giây và phản hồi hoàn tất ở p95 6,51 giây. Cả 12 lần gọi thành công và không cần thử lại. Mốc được đo từ HTTP/SSE phía chương trình chạy thử, kết hợp `ai_invocations` để đo từng giai đoạn. Cỡ mẫu nhỏ và điều kiện tuần tự giới hạn khả năng suy rộng. [Chi tiết TC-LAT](TC_LAT_TC_BAND_GEMINI.md)

### 4.5.4. Đánh giá band AI

Phép chạy thử đã thu điểm Gemini cho sáu bài. Chưa có bản nào trong sáu bản được giảng viên chấm độc lập nên chưa tính được độ khớp điểm. Khi mở rộng tập đánh giá, ẩn danh bài, phân chia Task, khóa tập chỉnh prompt và tập đánh giá trước lần chấm cuối. Mỗi bài cần mã đề, phiên bản văn bản, hình/dữ liệu Task 1 khi có, bốn điểm giảng viên, thời điểm chấm, model, prompt và rubric của lần AI. [Phiếu chấm độc lập](TC_BAND_PHIEU_CHAM.md)

Với mỗi tiêu chí, sai số tuyệt đối trung bình MAE được tính bằng tổng |điểm AI − điểm tham chiếu| chia số bài hợp lệ. Tỷ lệ lệch không quá 0,5 band bằng số cặp thỏa điều kiện chia số cặp hợp lệ. Báo thêm phân bố sai lệch theo chiều tăng/giảm và độ ổn định giữa các lần chạy nếu có. Quy mô 40–60 bài ở đề cương và ít nhất 30 bài ở bản phân tích cần được thống nhất khi chuẩn bị dữ liệu.

Giảng viên cần chấm trước khi nhìn điểm AI để giảm ảnh hưởng qua lại. Điểm tham chiếu nghiên cứu cũng phải ghi nguồn và điều kiện. Tính đúng cấu trúc JSON, đủ bốn tiêu chí và trích dẫn nguyên văn là điều kiện kiểm tra đầu ra, trong khi mức hợp lý của band và lời khuyên cần đánh giá học thuật riêng.

### 4.5.5. Các khác biệt còn mở

Bảng 4.3. Đối chiếu yêu cầu và hiện trạng cần xử lý

| Nội dung | Yêu cầu hoặc tài liệu | Hiện trạng mã và bằng chứng | Ảnh hưởng |
| --- | --- | --- | --- |
| Thanh toán | Phân tích yêu cầu cho phép mô phỏng, tài liệu vận hành mô tả pending rồi admin xác nhận | Checkout chọn phương thức demo, backend có thể xác nhận và cấp quyền ngay | Cần chốt phạm vi demo và đối soát, ghi rõ trong nghiệm thu |
| Điểm V1 sau khi tạo V2 | Lưu và so sánh đúng phiên bản, nguồn điểm riêng | Tiến độ trả bản nộp mới nhất và bản đã có điểm theo từng nguồn. Edge xác minh V1 còn hiện điểm khi V2 chưa chấm và mở đúng bản kể cả khi kết quả cũ thiếu trích dẫn. | Đã sửa và kiểm hồi quy. [Kịch bản nghiệm thu](../KIEM_THU.md) |
| Thời gian job AI | Đo độ trễ và truyền phần nội dung | updatedAt mặc định lúc tạo, marker và metrics dựa vào mốc này | Có thể thiếu delta và đo thời gian sai |
| Dẫn chứng chấm tay | Yêu cầu nêu kèm dẫn chứng | API cho phép chuỗi rỗng, còn kiểm dẫn chứng có nội dung | Cần thống nhất tiêu chí nghiệm thu |
| Điều hướng | Tài liệu kiến trúc còn ghi HashRouter | main.tsx hiện dùng router đường dẫn thực | Cần fallback index.html khi triển khai |
| Database | Biên bản 26/11 nêu PostgreSQL | package Prisma và migration hiện hành dùng MySQL | Kết quả cũ phải ghi rõ hệ quản trị, ngày |

Nguồn các phát hiện là controller/service và báo cáo rà soát 30/11/2026, đối chiếu mã ngày lập báo cáo. [10]

## 4.6. Link Repository

Repository của đồ án là https://github.com/thuantmt/DATN_IELTS_Writing_AI. Frontend nằm ở frontend/, backend nằm ở backend/. Hai phần cùng được quản lý trong repository này. Bản báo cáo đối chiếu cả các thay đổi chưa commit hiện có tại thời điểm kiểm kê.

# CHƯƠNG 5. KẾT QUẢ VÀ DEMO

## 5.1. Kết quả đạt được

Bảng 5.1. Đối chiếu mục tiêu với kết quả thực tế

| Mục tiêu | Mức đáp ứng | Bằng chứng và giới hạn |
| --- | --- | --- |
| M1 Lưu nháp và phiên bản | Đạt trong kiểm thử | Đọc lại nháp sau khởi động, báo xung đột revision và giữ V1 bất biến. Tiến độ và Lịch sử mở đúng bản có điểm theo nguồn. |
| M2 Góp ý và hỏi lại | Đạt chức năng trong kiểm thử | Hội thoại gắn revision hoặc bản nộp, trả SSE và quay lại đúng đoạn. Ca Edge dùng AI giả lập. Chất lượng góp ý cần đánh giá riêng. |
| M3 Chấm hai giai đoạn | Đạt chức năng trong kiểm thử | Ghim kết quả và dẫn chứng vào bản nộp, giữ điểm khi thử lại phần giải thích. Gemini thật hoàn tất sáu bài thử. Độ khớp với giảng viên chờ TC-BAND. |
| M4 Kiểm tra độc lập | Đạt chức năng trong kiểm thử | Chốt đúng hạn, khóa trợ giúp trong phiên và chỉ tổng hợp band ước lượng khi có điểm AI hợp lệ của hai Task trong cùng phiên. |
| M5 Quyền và lượt chấm | Đạt trong phạm vi demo | Đã kiểm quyền, nhận bài đồng thời, sổ lượt, phân công, hoàn lượt và biên nhận tuần. Chính sách vận hành ngoài demo cần thống nhất. |
| M6 Bằng chứng đánh giá | Đạt một phần | Có test/build, ảnh giao diện và phép đo thử độ trễ Gemini. Còn thiếu bộ điểm giảng viên độc lập và video demo. |

Các mức đáp ứng được xét theo toàn bộ mục tiêu, bao gồm phần chất lượng và trải nghiệm. Báo cáo chưa tính tỷ lệ hoàn thành 37 story vì tiêu chuẩn Done chưa được nghiệm thu thống nhất. Phụ lục A và tệp đối chiếu cho phép xem riêng mức có mã, mức kiểm giao thức và mức còn thiếu của từng story.

## 5.2. Screenshots sản phẩm

Tình huống minh họa dùng tài khoản và bài viết dành cho kiểm thử, tách khỏi dữ liệu người học thật. Ảnh chụp từ ứng dụng hiện hành cần đọc cùng chú thích môi trường. Nội dung tiếng Anh minh họa được tạo phục vụ thao tác và chưa có giá trị điểm chuẩn học thuật.

![Hình 5.1. Chọn đề Task 2 trong kho](hinh/demo-kho-de.png)

Ảnh từ ứng dụng hiện hành với tài khoản minh họa trên writepath_test. Không có phản hồi model ngoài trong tình huống này.

![Hình 5.2. Chọn đoạn trên bài nháp đã lưu](hinh/demo-chon-doan.png)

Ảnh từ ứng dụng hiện hành với tài khoản minh họa trên writepath_test. Không có phản hồi model ngoài trong tình huống này.

![Hình 5.3. Gửi câu hỏi và nhận thông báo thiếu cấu hình AI](hinh/demo-ai-chua-cau-hinh.png)

Ảnh từ ứng dụng hiện hành với tài khoản minh họa trên writepath_test. Không có phản hồi model ngoài trong tình huống này.

![Hình 5.4. Lịch sử sau khi lưu bản sửa và chốt V1, V2](hinh/demo-lich-su.png)

Ảnh từ ứng dụng hiện hành với tài khoản minh họa trên writepath_test. Không có phản hồi model ngoài trong tình huống này.

![Hình 5.5. Trang theo dõi bài gửi giảng viên](hinh/demo-bai-cham.png)

Ảnh từ ứng dụng hiện hành với tài khoản minh họa trên writepath_test. Không có phản hồi model ngoài trong tình huống này.


Để hoàn thiện bằng chứng cho toàn bộ vòng lặp học thuật, cần ảnh cùng một bài và phiên bản cho các bước chọn câu, nhận lời giải thích từ model đã cấu hình, sửa và đánh giá lại. Nếu lượt chạy hiện tại thiếu dịch vụ ngoài, ảnh lỗi thiếu cấu hình thể hiện đúng giới hạn đang gặp. Kết quả AI cục bộ trong test được ghi riêng trong bảng kiểm thử.

## 5.3. Hướng dẫn sử dụng

### 5.3.1. Người học

Tại trang đăng ký, nhập tên, email và hai lần mật khẩu. Sau thông báo thành công, quay lại đăng nhập bằng tài khoản vừa tạo. Trang tổng quan hiển thị theo vai trò. Vào Kho đề luyện viết, chọn Task hoặc kỹ năng, mở chi tiết và bắt đầu một lần làm.

Trong trình soạn thảo, đọc đề rồi viết dàn ý và bài. Theo dõi trạng thái lưu trước khi rời trang. Khi gặp xung đột, xem bản server và quyết định phần cần giữ. Chọn một đoạn để hỏi khi đang tự luyện. Nếu hệ thống báo thiếu cấu hình AI, có thể tiếp tục lưu bài và hoàn thiện văn bản.

Chốt phiên bản để có V1. Sau khi chỉnh sửa, lưu và chốt bản tiếp theo, mở lịch sử để so sánh. Đánh giá AI gắn với phiên bản đã chốt. Việc hỏi về đoạn và sửa bài không sử dụng lượt chấm giảng viên. Điểm hiển thị cần đọc cùng nguồn, Task và phiên bản.

Muốn giảng viên chấm, vào Bài chấm, chọn phiên bản và nguồn lượt, xem thông tin rồi xác nhận. Yêu cầu lượt lẻ hiện Chờ giảng viên nhận. Yêu cầu lượt khóa hiện người phụ trách nhóm nếu đủ quyền. Sau khi giảng viên công bố, mở Chi tiết để xem điểm theo tiêu chí. Nộp bài tuần trong Nhóm khóa học tạo biên nhận và giữ số lượt.

Ở Khóa luyện và lượt chấm, đọc quyền lợi trước khi đặt. Luồng checkout hiện ghi phương thức demo. Người mua lượt lẻ nhận quyền chấm mà không mở nhóm. Người mua khóa nhận ghi danh và quyền lợi theo bản chụp đơn. Sau hết hạn, quyền tạo bài riêng hoặc dùng lượt khóa bị giới hạn, còn yêu cầu hợp lệ đã nhận vẫn được hoàn tất theo quy tắc hiện hành.

### 5.3.2. Giảng viên

Sau đăng nhập, mở hàng chờ chấm. Có thể nhận bài lượt lẻ thuộc Task được quyền chấm hoặc mở bài đã được phân công. Đọc đề và bản nộp, nhập bốn điểm theo Task, nhận xét và gợi ý sửa. Ô dẫn chứng là tùy chọn. Lưu nháp trước khi công bố để trả kết quả cho học viên.

Ở Nhóm phụ trách, chọn nhóm, tuần, đề, chế độ và lịch để giao bài. Xem biên nhận của học viên và giao bài bổ trợ cho người có ghi danh khi cần. Ở Học liệu, soạn bản nháp trong Task được cấp quyền, ghi nguồn và dữ liệu tham chiếu, gửi phản biện. Người phản biện khác tác giả đọc bản được giao và ghi kết luận cùng lý do.

### 5.3.3. Quản trị viên

Đăng nhập rồi mở quản lý tài khoản để cấp vai trò và quyền giảng viên theo Task. Mỗi thao tác thay đổi cần lý do theo yêu cầu API. Trong học liệu, tạo nhiệm vụ, xem kết luận phản biện và xác nhận quyền sử dụng trước khi công bố.

Ở điều phối chấm, chọn bài đang chờ để phân công, chuyển người chấm theo Task hoặc hủy có lý do. Lượt hoàn về nguồn ban đầu. Ở cấu hình sản phẩm, thay quyền lợi cho đơn mới và kiểm giảng viên phụ trách nhóm. Cấu hình AI phải thử trước khi kích hoạt. Khi xem thống kê, lưu ý giới hạn của mốc thời gian job đã phân tích ở chương 4.

## 5.4. Video Demo

Chưa bổ sung liên kết video. Kịch bản dưới đây đã được diễn tập liên tục trên Microsoft Edge với bản build và cơ sở dữ liệu `writepath_test`. Chuẩn bị một hồ sơ trình duyệt cho học viên, một cho giảng viên và một cho quản trị viên. Học viên có 2 lượt lẻ, 2 lượt khóa và một bài tuần đang mở. Hai giảng viên có quyền chấm Task 2. Chuẩn bị văn bản V1, phần chỉnh sửa V2 và một kết quả AI đã lưu để mở lại. Lần diễn tập dùng kết quả AI chuẩn bị trước. Số liệu Gemini thật được ghi riêng trong TC-LAT. [Kiểm thử diễn tập](../../backend/test/browser.e2e.cjs) · [Kết quả TC-LAT](TC_LAT_TC_BAND_GEMINI.md)

Bảng 5.2. Kịch bản quay demo

| Cảnh và thời lượng quay dự kiến | Thao tác đã diễn tập | Trạng thái cần thấy trên màn hình |
| --- | --- | --- |
| 00:00–00:30 · 30 giây | Đăng nhập học viên, mở đề Task 2, bấm **Bắt đầu viết**. | Đúng vai trò học viên, đúng đề và có ô nhập bài. |
| 00:30–01:25 · 55 giây | Nhập V1, bấm **Lưu nháp**, **Nộp bài** rồi **Chốt bản nộp**. Bấm **Sửa thành V2**, lưu và chốt lại. | Lưu nháp thành công. Có hai bản nộp khác nhau. V2 liên kết với V1. |
| 01:25–02:05 · 40 giây | Vào **Tiến độ**, chọn **Tự luyện**. Từ dòng V2 mới nhất, bấm **Xem bản V1** rồi bấm một trích dẫn trong phản hồi AI đã lưu. | V2 vẫn là bản nộp mới nhất. Điểm AI mở đúng V1 và tô sáng nguyên văn đoạn thuộc V1. |
| 02:05–02:35 · 30 giây | Vào **Bài gửi giảng viên**, chọn V1 và **Lượt lẻ**, xác nhận gửi. | Bài hiện **Chờ giảng viên nhận**, hạn dự kiến khoảng 48 giờ. Lượt lẻ giảm từ 2 còn 1. |
| 02:35–03:30 · 55 giây | Chuyển hồ sơ giảng viên, bấm **Nhận chấm**, nhập bốn điểm, nhận xét và gợi ý. Bấm **Lưu nháp chấm** rồi **Công bố nhận xét**. Mở lại chi tiết V1 ở hồ sơ học viên. | Sau khi nhận, hiện tên giảng viên và **Đang chấm**. Điểm giảng viên xuất hiện trên chi tiết V1 sau khi công bố. |
| 03:30–04:25 · 55 giây | Học viên gửi V2 bằng lượt lẻ còn lại. Chuyển hồ sơ quản trị viên, mở **Điều phối chấm**, **Phân công**, **Đổi người chấm**, rồi **Hủy & hoàn lượt** có lý do. | Người chấm đổi giữa hai giảng viên cùng Task. Học viên thấy **Đã hủy · Đã hoàn lượt**. Lượt lẻ tăng từ 0 lên 1. |
| 04:25–05:00 · 35 giây | Ghi số dư ở **Bài gửi giảng viên**. Vào **Khóa của tôi**, làm và chốt bài tuần, rồi chọn **Nộp bản viết**. Mở lại màn hình số lượt. | Bài tuần hiện **Đã nộp** và mã biên nhận. Trước và sau vẫn có **1 lượt lẻ, 2 lượt khóa**. Sổ lượt giữ nguyên số bút toán. |

Lần chạy riêng ca demo trên Edge ngày 06/12/2026 ghi thời gian thao tác tự động theo thứ tự bảy cảnh là **1,84 · 1,12 · 0,56 · 0,68 · 3,44 · 2,64 · 1,68 giây**, tổng khoảng 12 giây. Khi chạy lại cùng toàn bộ bộ kiểm thử bản build, cả **13/13 ca Edge** đều đạt. Kịch bản năm phút dành thời gian trình bày, chuyển hồ sơ và đọc trạng thái trên màn hình. Luồng hỏi đáp AI có thể trình diễn bằng ca riêng nếu cần thêm thời lượng. [Ca Edge hỏi về đoạn đã chọn](../../backend/test/browser.e2e.cjs#L231)

Để chạy lại riêng ca diễn tập, chuẩn bị bản build, backend và MySQL kiểm thử theo [hướng dẫn nghiệm thu](../KIEM_THU.md). Trong thư mục `backend`, chạy hai lệnh sau.

```powershell
$env:WRITEPATH_TEST_PREVIEW = '1'
node --env-file=.env --test --test-name-pattern='demo rehearsal across' test/browser.e2e.cjs
```

# CHƯƠNG 6. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 6.1. Kết luận

Đồ án đã hình thành nền tảng web ba tầng cho việc luyện IELTS Academic Writing. Người học có thể làm bài theo đề, lưu nháp, chốt phiên bản và theo dõi quy trình nhận phản hồi. Mô hình dữ liệu tách bản đề, lần làm và phiên bản bài để giữ căn cứ cho đánh giá. Giảng viên có quy trình nhận, chấm và công bố theo phiên bản được giao, còn quản trị viên quản lý học liệu và quyền sử dụng.

Mã tích hợp AI có kiểm ngữ cảnh, xử lý hai giai đoạn, lưu job và phục hồi kết quả. Bộ test provider cục bộ kiểm các điều kiện giao thức và lỗi. Phép đo Gemini thật ghi nhận p95 hoàn tất 6,51 giây trên sáu bài gửi tuần tự. Đánh giá độ khớp band học thuật còn chờ điểm giảng viên chấm độc lập.

Giá trị kỹ thuật thể hiện ở sự liên kết giữa quá trình viết và kết quả, cùng việc quản lý quyền và lượt bằng giao dịch có truy vết. Mức đáp ứng cuối cùng vẫn phụ thuộc xử lý các khác biệt đã nêu và hoàn thành nghiệm thu học thuật.

## 6.2. Hạn chế

H1. Chưa có bộ bài chấm độc lập cùng kết quả AI để đánh giá sai lệch. Riêng Task 1 còn phụ thuộc chất lượng hình, dữ liệu tham chiếu và khả năng xử lý đa phương thức của model chọn sử dụng.

H2. Mốc updatedAt của job chưa theo sát các lần cập nhật. Điều này ảnh hưởng độ tin cậy của thống kê thời gian và việc phát phần nội dung khi stage/status giữ nguyên.

H3. Kết quả cũ có thể thiếu trích dẫn hoặc thiếu vị trí xác định. Lịch sử vẫn hiện bài và điểm. Việc tô sáng phụ thuộc dẫn chứng có vị trí hợp lệ hoặc câu trích nguyên văn khớp duy nhất.

H4. Tài liệu thanh toán mô phỏng và tài liệu đối soát đơn chờ mô tả hai cách cấp quyền. Checkout hiện ưu tiên phương thức demo. Phạm vi cần được chốt trước khi nghiệm thu hoặc vận hành thu phí.

H5. Chưa có bằng chứng gửi khôi phục thành công tới hộp thư ngoài trong lượt lập báo cáo. Chính sách hoàn lượt khóa sau hạn và tính bắt buộc của dẫn chứng chấm tay còn cần thống nhất.

H6. Bằng chứng demo đầy đủ với model ngoài, video, một số ảnh vai trò và kết quả kiểm tra tải cuối còn thiếu. Các báo cáo lịch sử cần được gắn ngày, hệ quản trị và điều kiện để tránh dùng sai phạm vi.

## 6.3. Hướng phát triển

Ưu tiên 1 là cải thiện cách ghi mốc thời gian nội bộ ở H2. Tiếp tục chạy hồi quy trên liên kết từ Tiến độ đến đúng bản nộp, kể cả bản điểm cũ thiếu trích dẫn hoặc kết quả V1 đến sau V2.

Ưu tiên 2 là hoàn thành H1 bằng bộ dữ liệu ẩn danh và quy trình chấm độc lập. Chốt quy mô thử nghiệm, điều kiện lựa chọn bài và mức chấp nhận trước khi chạy đánh giá cuối. Đo riêng độ trễ, đầu ra không hợp lệ và chi phí theo từng model/prompt.

Ưu tiên 3 là thống nhất H4 và H5 giữa đặc tả, giao diện và API. Cần chỉ rõ chế độ demo, thời điểm cấp quyền, nguồn hoàn lượt, quyền sau hết hạn và yêu cầu dẫn chứng. Các quyết định này phải được phản ánh vào ca nghiệm thu để người học hiểu đúng quyền lợi.

Ưu tiên 4 là hoàn thiện H6 với ảnh cùng một tình huống, video và hướng dẫn cài đặt được làm lại từ máy mới. Sau khi phần cốt lõi được nghiệm thu, có thể mở rộng khả năng quản trị bài mẫu theo phiên bản đề nếu nhu cầu biên tập thường xuyên xuất hiện.

## 6.4. Bài học kinh nghiệm

Thiết kế WritePath cho thấy tên đối tượng dữ liệu cần phản ánh đúng trách nhiệm. Một lần làm, một bản nháp, một phiên bản và một yêu cầu chấm có vòng đời khác nhau. Việc dùng khóa liên kết cụ thể giúp diễn giải tình huống và kiểm thử rõ hơn, nhất là khi kết quả đến muộn hoặc thao tác được gửi lại.

Việc tách điểm AI và điểm giảng viên cần được thực hiện xuyên suốt từ schema đến trang tiến độ. Tương tự, quy tắc nộp tuần không trừ lượt chỉ dễ kiểm chứng khi giao dịch biên nhận tách khỏi giao dịch yêu cầu chấm. Các quyết định này được xác định trực tiếp qua mô hình và mã nghiệp vụ của đồ án.

Tài liệu theo phiên bản có vai trò quan trọng khi thay database, điều hướng hoặc quy trình mua. Một báo cáo có thể giải thích đúng mục tiêu nhưng vẫn gây hiểu nhầm nếu dùng kết quả kiểm thử cũ cho bản đang chạy. Những trải nghiệm cá nhân về khó khăn, thời gian và cách xử lý cần sinh viên xác nhận trước khi đưa vào bản nộp chính thức.

# TÀI LIỆU THAM KHẢO

[1] IELTS. IELTS Academic Writing test format. https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing. Truy cập ngày 01/12/2026.

[2] IELTS. IELTS Writing Band Descriptors, bản cập nhật tháng 5/2023. https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf. Truy cập ngày 01/12/2026.

[3] Cambridge. Write & Improve. https://writeandimprove.com/. Truy cập ngày 01/12/2026.

[4] React. Describing the UI. https://react.dev/learn/describing-the-ui. Truy cập ngày 01/12/2026.

[5] NestJS. Controllers. https://docs.nestjs.com/controllers. Truy cập ngày 01/12/2026. Đối chiếu cách tổ chức controller với dòng NestJS 11 qua mã dự án.

[6] Vite. Getting Started. https://vite.dev/guide/. Truy cập ngày 01/12/2026. Phiên bản ứng dụng được xác định riêng từ lockfile.

[7] Prisma. Transactions and batch queries, Prisma ORM v6. https://www.prisma.io/docs/orm/v6/prisma-client/queries/transactions. Truy cập ngày 01/12/2026.

[8] Trương Minh Thuận. Phân tích yêu cầu WritePath. Tệp TruongMinhThuan_PhanTichYeuCau.docx trong thư mục Downloads, bản được cung cấp trong môi trường làm việc. Chưa có chứng từ phê duyệt đính kèm để xác nhận ngày duyệt.

[9] Trương Minh Thuận. Đề cương đồ án IELTS Writing AI. Tệp BM02_De_cuong_IELTS_Writing_AI_Hoan_chinh.docx. Kế hoạch 14/09/2026–06/12/2026, tra cứu ngày 01/12/2026.

[10] WritePath. Mã nguồn và tài liệu dự án. https://github.com/thuantmt/DATN_IELTS_Writing_AI. Bản làm việc ngày 01/12/2026, bao gồm thay đổi chưa commit. Các tài liệu nội bộ chính gồm PHAM_VI_GIAO_DIEN.md, KIEN_TRUC_HE_THONG.md, API_CONTRACT.md, COMMERCE_API.md, KIEM_THU.md và RA_SOAT_WRITEPATH.md.

# PHỤ LỤC

## A. Product Backlog đầy đủ

Bảng A.1. Product Backlog đầy đủ theo nguồn yêu cầu

Các trạng thái trong Bảng A.1 là trạng thái lúc lập kế hoạch. Bảng 2.2 và Phụ lục A.2 ghi hiện trạng đã kiểm chứng.

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US01 | Là khách, tôi muốn đăng ký bằng email để lưu bài viết và lịch sử luyện tập của mình. | Must | 3 | 1 | Planned |
| US02 | Là người dùng, tôi muốn đăng nhập và đăng xuất để làm việc bằng đúng quyền đã cấp. | Must | 3 | 1 | Planned |
| US04 | Là người học, tôi muốn đặt band mục tiêu và ngôn ngữ giải thích để điều chỉnh cách luyện. | Must | 2 | 1 | Planned |
| US22 | Là admin, tôi muốn quản lý trạng thái tài khoản để kiểm soát truy cập hệ thống. | Must | 3 | 1 | Planned |
| US24 | Là admin, tôi muốn quản lý dạng đề, kỹ năng và mã lỗi để kết quả lọc và thống kê thống nhất. | Must | 2 | 1 | Planned |
| US31 | Là admin, tôi muốn cấp quyền biên soạn và phản biện theo từng Task để phân công đúng chuyên môn. | Must | 3 | 1 | Planned |
| US05 | Là người học, tôi muốn lọc đề theo Task, dạng bài và kỹ năng để chọn đúng nội dung cần luyện. | Must | 3 | 2 | Planned |
| US07 | Là người học, tôi muốn lưu dàn ý và bản nháp riêng để tiếp tục đúng chỗ đã viết. | Must | 5 | 2 | Planned |
| US17 | Là giảng viên, tôi muốn tự soạn hoặc nhập học liệu có nguồn để tạo đề đúng Task được cấp. | Must | 5 | 2 | Planned |
| US23 | Là admin, tôi muốn kiểm tra nguồn và xuất bản đề đã đạt phản biện để kho chung chỉ có đề hợp lệ. | Must | 3 | 2 | Planned |
| US30 | Là giảng viên phản biện, tôi muốn đọc đề của người soạn khác để kiểm tra chất lượng học thuật trước xuất bản. | Must | 3 | 2 | Planned |
| US08 | Là người học, tôi muốn chọn một đoạn và xin góp ý ngay khi đang viết để tự sửa trong buổi luyện. | Must | 5 | 3 | Planned |
| US09 | Là người học, tôi muốn nộp toàn bài để nhận điểm AI ước lượng và các lỗi có bằng chứng. | Must | 8 | 3 | Planned |
| US25 | Là admin, tôi muốn kích hoạt bộ cấu hình AI đã thử nghiệm để truy được cách sinh ra mỗi kết quả. | Must | 5 | 3 | Planned |
| US06 | Là người học, tôi muốn làm bài đầu vào độc lập để biết điểm xuất phát theo từng tiêu chí. | Must | 5 | 4 | Planned |
| US10 | Là người học, tôi muốn hỏi tiếp AI về một nhận xét để hiểu lý do và thử câu sửa của mình. | Must | 5 | 4 | Planned |
| US11 | Là người học, tôi muốn tạo phiên bản sửa và so sánh hai bản để thấy mình đã cải thiện ở đâu. | Must | 5 | 4 | Planned |
| US14 | Là người học, tôi muốn kiểm tra có giới hạn thời gian để đo khả năng viết không có AI hỗ trợ. | Must | 5 | 4 | Planned |
| US34 | Là người học tự do, tôi muốn hoàn thành buổi luyện với AI để tự học mà không cần giảng viên trực tuyến. | Must | 3 | 4 | Planned |
| US12 | Là người học, tôi muốn xem kết quả và lỗi lặp qua nhiều đề để biết kỹ năng cần luyện tiếp. | Must | 5 | 5 | Planned |
| US15 | Là học viên trong khóa, tôi muốn nộp bài theo tuần để ghi nhận tiến độ học của mình. | Must | 3 | 5 | Planned |
| US16 | Là giảng viên, tôi muốn quản lý nhóm của khóa phụ trách để biết ai được giao bài. | Must | 3 | 5 | Planned |
| US18 | Là giảng viên, tôi muốn giao đề theo tuần cho nhóm khóa để tổ chức lộ trình luyện. | Must | 3 | 5 | Planned |
| US19 | Là giảng viên phụ trách Task, tôi muốn chấm đúng phiên bản trong hàng chờ để trả bài có căn cứ. | Must | 5 | 5 | Planned |
| US32 | Là người học, tôi muốn gửi một bản đã chọn bằng lượt chấm để biết điểm và nhận xét riêng của giảng viên. | Must | 5 | 5 | Planned |
| US33 | Là người học, tôi muốn ghi danh khóa qua đơn mô phỏng để mở đúng đề riêng, nhóm và số lượt đã công bố. | Must | 5 | 5 | Planned |
| US35 | Là người học, tôi muốn mua riêng một lượt giảng viên chấm để được góp ý mà không phải mua khóa. | Must | 3 | 5 | Planned |
| US36 | Là admin, tôi muốn cấu hình lượt lẻ và khóa mẫu để quyền lợi được công bố trước lúc người học mua. | Must | 3 | 5 | Planned |
| US27 | Là admin, tôi muốn đổi người chấm hoặc hoàn lượt khi hệ thống buộc hủy để bảo toàn quyền lợi người học. | Must | 3 | 6 | Planned |
| US28 | Là người học, tôi muốn làm một đề mới sau thời gian luyện để so sánh với trình độ đầu vào. | Must | 3 | 6 | Planned |
| US37 | Là người học, tôi muốn theo dõi bài gửi giảng viên để biết trạng thái, hạn trả và kết quả đúng phiên bản. | Must | 3 | 6 | Planned |
| US03 | Là người dùng, tôi muốn đổi hoặc khôi phục mật khẩu để lấy lại quyền truy cập tài khoản. | Should | 3 | 1 | Planned |
| US29 | Là admin, tôi muốn giao nhiệm vụ soạn đề theo Task và hạn để bổ sung phần còn thiếu của kho đề. | Should | 3 | 2 | Planned |
| US13 | Là người học, tôi muốn được gợi ý bài tập ngắn theo điểm yếu để tập trung vào kỹ năng cụ thể. | Should | 3 | 5 | Planned |
| US20 | Là giảng viên, tôi muốn xem tiến độ nhóm để chọn bài bổ trợ cho học viên trong khóa. | Should | 3 | 6 | Planned |
| US21 | Là người học, tôi muốn báo lỗi kỹ thuật hoặc đề sai để hệ thống sửa vấn đề ảnh hưởng đến buổi luyện. | Should | 2 | 6 | Planned |
| US26 | Là admin, tôi muốn xem lượt sử dụng và lỗi AI để phát hiện sự cố vận hành. | Should | 3 | 6 | Planned |

Bảng A.2. Tiêu chí nghiệm thu và hiện trạng

| ID | Khi thực hiện đúng | Tình huống biên | Hiện trạng | Giới hạn bằng chứng |
| --- | --- | --- | --- | --- |
| US01 | Email hợp lệ chưa dùng tạo đúng một tài khoản người học. | Đăng ký trùng email hoặc gửi thêm quyền admin không tạo tài khoản đặc quyền. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US02 | Đăng nhập hợp lệ mở đúng màn hình vai trò; đăng xuất thu hồi phiên. | Tài khoản khóa hoặc phiên hết hạn không được đọc dữ liệu riêng. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US03 | Thông tin xác minh hợp lệ cho phép đặt mật khẩu mới. | Mã khôi phục đã dùng hoặc hết hạn bị từ chối. | Đã có mã nguồn, chưa kiểm chứng | Kiểm giao thức với provider/SMTP cục bộ. Chưa nghiệm thu dịch vụ ngoài. |
| US04 | Lưu mục tiêu hợp lệ; phần giải thích dùng ngôn ngữ đã chọn. | Mục tiêu tự đặt không được hiển thị như điểm đầu vào. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US05 | Lọc Task 1 và dạng biểu đồ chỉ trả kết quả thỏa cả hai điều kiện. | Người chưa mua khóa không mở được đề riêng bằng đường dẫn trực tiếp. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US06 | Khi cả hai Task có kết quả hợp lệ, hiển thị hồ sơ đầu vào và ưu tiên luyện. | Nếu thiếu một Task, chỉ báo kết quả phần đã làm; không tổng hợp band Writing. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US07 | Mở lại bài khôi phục bản gần nhất được máy chủ xác nhận; dàn ý không tính vào bài nộp. | Lỗi kết nối phải báo chưa lưu; bản cũ không được âm thầm ghi đè bản mới. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US08 | Chọn đoạn và bấm Góp ý trả nhận xét gắn đúng đoạn, không cấp band toàn bài. | Yêu cầu từ chế độ kiểm tra đang diễn ra bị từ chối kể cả khi mở tab khác. | Đã có mã nguồn, chưa kiểm chứng | Kiểm giao thức với provider/SMTP cục bộ. Chưa nghiệm thu dịch vụ ngoài. |
| US09 | Stage 1 trả bốn điểm theo Task; Stage 2 giải thích những lỗi có dẫn chứng. | Stage 2 lỗi thì giữ kết quả Stage 1 đã hợp lệ; lỗi dịch vụ không tạo band 0. | Đã có mã nguồn, chưa kiểm chứng | Kiểm giao thức với provider/SMTP cục bộ. Chưa nghiệm thu dịch vụ ngoài. |
| US10 | Hỏi về câu đã chọn trả lời theo đúng đề, phiên bản và nhận xét liên quan. | Đổi sang bài khác không làm phản hồi cũ xuất hiện trong hội thoại mới. | Đã có mã nguồn, chưa kiểm chứng | Kiểm giao thức với provider/SMTP cục bộ. Chưa nghiệm thu dịch vụ ngoài. |
| US11 | Lưu V2 liên kết V1, hiển thị nội dung thay đổi và kết quả của từng bản. | V2 chưa chấm không được hiển thị điểm V1 làm điểm mới. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US12 | Mở một lỗi lặp cho thấy dẫn chứng từ ít nhất hai bài khác đề. | Nhiều bản sửa của một bài không được tính thành nhiều bài độc lập. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. Trang tiến độ còn vấn đề chọn phiên bản mới nhất. |
| US13 | Lỗi phát triển luận điểm dẫn tới bài tập đoạn phù hợp nếu kho có nội dung. | Thiếu dữ liệu thì cho tự chọn kỹ năng; không kết luận người học yếu. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US14 | Nộp hoặc hết giờ sẽ chốt bản được máy chủ lưu đúng hạn, rồi mới chấm. | Đổi đồng hồ máy cá nhân hoặc tải lại trang không kéo dài phiên. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US15 | Nộp khi còn hạn tạo biên nhận có mã bản và thời gian. | Nộp bài nhóm không tự trừ lượt hoặc gửi sang giảng viên chấm. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US16 | Nhóm hiển thị đúng học viên có ghi danh cùng khóa và các bài đã nộp. | Người chỉ mua lượt lẻ không được tham gia nhóm. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US17 | Task 1 có hình rõ và dữ liệu đối chiếu; Task 2 có yêu cầu luận rõ ràng. | Thiếu nguồn hoặc ngoài phạm vi Task thì không được gửi duyệt. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US18 | Bài giao ghi phiên bản đề, chế độ luyện hoặc kiểm tra và hạn nộp. | Khóa hết hạn không nhận bài giao mới; thay đề nguồn không đổi bài giao cũ. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US19 | Công bố đủ bốn điểm, dẫn chứng và gợi ý sửa thì yêu cầu chuyển Đã trả bài. | Không được trả bài ngoài phân công hoặc ghi đè kết quả AI. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US20 | Thống kê tách số bài đã nộp với số yêu cầu chấm đã được gửi. | Không hiển thị bài tự luyện riêng của học viên chỉ vì họ ở trong nhóm. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US21 | Phiếu báo lỗi gắn với đề hoặc sự cố và có mã để tra cứu. | Báo lỗi không trừ lượt và không tạo yêu cầu chấm chuyên môn. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US22 | Khóa tài khoản ngăn truy cập tiếp theo và ghi lý do. | Không khóa tài khoản admin hoạt động cuối cùng; lịch sử bài không bị xóa. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US23 | Quyết định xuất bản gắn đúng phiên bản và người thực hiện. | Chưa đạt phản biện không thể công bố; ẩn đề không xóa lịch sử bài. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US24 | Mỗi mã có tên, mô tả, Task áp dụng và trạng thái. | Mã đã dùng được ngừng cho dữ liệu mới nhưng không xóa khỏi lịch sử. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US25 | Yêu cầu mới lưu phiên bản mô hình, prompt và chuẩn đầu ra đang áp dụng. | Đổi cấu hình không thay đổi kết quả đã công bố. | Đã chạy kiểm chứng | Có kiểm cấu hình/số liệu cục bộ. Độ trễ, chất lượng và chi phí thật chưa xác nhận. |
| US26 | Thống kê theo kỳ tách yêu cầu của người dùng và số lần gọi lại AI. | Dữ liệu chi phí thiếu hiển thị chưa xác định; không lộ toàn văn bài trong nhật ký. | Đã chạy kiểm chứng | Có kiểm cấu hình/số liệu cục bộ. Độ trễ, chất lượng và chi phí thật chưa xác nhận. |
| US27 | Đổi người đúng Task giữ nguyên mã yêu cầu và số lượt đã trừ. | Hủy do không bố trí được người chấm chỉ hoàn một lần, kể cả khi xử lý lặp. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US28 | Bài mới làm độc lập được so sánh theo Task, tiêu chí và nguồn chấm. | Không coi điểm V2 có AI hỗ trợ là bằng chứng tăng trình độ độc lập. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. Trang tiến độ còn vấn đề chọn phiên bản mới nhất. |
| US29 | Phiếu ghi người soạn, dạng đề, số lượng và hạn hoàn thành. | Không giao Task ngoài quyền; thay người hoặc hạn phải lưu lịch sử. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US30 | Kiểm đúng định dạng, dữ liệu hình Task 1 hoặc yêu cầu lập luận Task 2; ghi kết luận. | Tác giả không duyệt đề của mình; đề chưa đạt được trả lại có lý do. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US31 | Một giảng viên có thể nhận một hoặc cả hai Task; quyền soạn và duyệt tách riêng. | Có quyền soạn một Task không tự cấp quyền duyệt hoặc chấm mọi bài. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US32 | Tạo yêu cầu thành công mới trừ một lượt; màn hình hiện Task, phiên bản, nguồn lượt và hạn dự kiến. | Gửi lặp cùng yêu cầu không trừ hai lượt; gửi V2 cần xác nhận mới. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US33 | Đơn thành công cấp ghi danh và lượt khóa đúng một lần. | Đơn thất bại không cấp quyền; hết khóa không hủy yêu cầu đã nhận trước hạn. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US34 | Người không thuộc nhóm vẫn viết, hỏi AI, sửa và chấm lại được. | Không tạo việc giảng viên hoặc trừ lượt khi người học chỉ yêu cầu AI. | Đã có mã nguồn, chưa kiểm chứng | Kiểm giao thức với provider/SMTP cục bộ. Chưa nghiệm thu dịch vụ ngoài. |
| US35 | Giao dịch mô phỏng thành công cộng đúng một lượt lẻ cho tài khoản. | Không mở nhóm hoặc đề riêng; thông báo thành công lặp không cộng lượt lần hai. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US36 | Sản phẩm khóa ghi Task, thời hạn, số lượt, nhóm và giảng viên; sản phẩm lẻ ghi phạm vi một lượt. | Không kích hoạt khóa khi thiếu nhóm, phạm vi hoặc thời hạn. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |
| US37 | Trang Bài gửi giảng viên hiển thị Chờ chấm, Đang chấm hoặc Đã trả bài; có hạn dự kiến. | Quá hạn chưa có kết quả không hiển thị Đã trả bài; nếu hủy, hiện lý do và lượt hoàn. | Đã chạy kiểm chứng | Ca tích hợp theo nhóm tương ứng, xem Phụ lục D. |

Các trạng thái hiện trạng trên xét trong phạm vi kiểm chức năng đã nêu. Trạng thái Planned trong A.1 được giữ nguyên từ tài liệu yêu cầu. Hồ sơ, lịch sử mua và thông báo là chức năng bổ sung có mã, chưa cấp lại mã US.


## B. Sprint Backlog các Sprint

### B.1. Sprint 1 dự kiến


Bảng B.1. Phạm vi Sprint 1

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US01 | Là khách, tôi muốn đăng ký bằng email để lưu bài viết và lịch sử luyện tập của mình. | Must | 3 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US02 | Là người dùng, tôi muốn đăng nhập và đăng xuất để làm việc bằng đúng quyền đã cấp. | Must | 3 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US04 | Là người học, tôi muốn đặt band mục tiêu và ngôn ngữ giải thích để điều chỉnh cách luyện. | Must | 2 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US22 | Là admin, tôi muốn quản lý trạng thái tài khoản để kiểm soát truy cập hệ thống. | Must | 3 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US24 | Là admin, tôi muốn quản lý dạng đề, kỹ năng và mã lỗi để kết quả lọc và thống kê thống nhất. | Must | 2 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US31 | Là admin, tôi muốn cấp quyền biên soạn và phản biện theo từng Task để phân công đúng chuyên môn. | Must | 3 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US03 | Là người dùng, tôi muốn đổi hoặc khôi phục mật khẩu để lấy lại quyền truy cập tài khoản. | Should | 3 | 1 | Planned theo nguồn, xem A.2 để tra hiện trạng |

### B.2. Sprint 2 dự kiến


Bảng B.2. Phạm vi Sprint 2

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US05 | Là người học, tôi muốn lọc đề theo Task, dạng bài và kỹ năng để chọn đúng nội dung cần luyện. | Must | 3 | 2 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US07 | Là người học, tôi muốn lưu dàn ý và bản nháp riêng để tiếp tục đúng chỗ đã viết. | Must | 5 | 2 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US17 | Là giảng viên, tôi muốn tự soạn hoặc nhập học liệu có nguồn để tạo đề đúng Task được cấp. | Must | 5 | 2 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US23 | Là admin, tôi muốn kiểm tra nguồn và xuất bản đề đã đạt phản biện để kho chung chỉ có đề hợp lệ. | Must | 3 | 2 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US30 | Là giảng viên phản biện, tôi muốn đọc đề của người soạn khác để kiểm tra chất lượng học thuật trước xuất bản. | Must | 3 | 2 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US29 | Là admin, tôi muốn giao nhiệm vụ soạn đề theo Task và hạn để bổ sung phần còn thiếu của kho đề. | Should | 3 | 2 | Planned theo nguồn, xem A.2 để tra hiện trạng |

### B.3. Sprint 3 dự kiến


Bảng B.3. Phạm vi Sprint 3

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US08 | Là người học, tôi muốn chọn một đoạn và xin góp ý ngay khi đang viết để tự sửa trong buổi luyện. | Must | 5 | 3 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US09 | Là người học, tôi muốn nộp toàn bài để nhận điểm AI ước lượng và các lỗi có bằng chứng. | Must | 8 | 3 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US25 | Là admin, tôi muốn kích hoạt bộ cấu hình AI đã thử nghiệm để truy được cách sinh ra mỗi kết quả. | Must | 5 | 3 | Planned theo nguồn, xem A.2 để tra hiện trạng |

### B.4. Sprint 4 dự kiến


Bảng B.4. Phạm vi Sprint 4

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US06 | Là người học, tôi muốn làm bài đầu vào độc lập để biết điểm xuất phát theo từng tiêu chí. | Must | 5 | 4 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US10 | Là người học, tôi muốn hỏi tiếp AI về một nhận xét để hiểu lý do và thử câu sửa của mình. | Must | 5 | 4 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US11 | Là người học, tôi muốn tạo phiên bản sửa và so sánh hai bản để thấy mình đã cải thiện ở đâu. | Must | 5 | 4 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US14 | Là người học, tôi muốn kiểm tra có giới hạn thời gian để đo khả năng viết không có AI hỗ trợ. | Must | 5 | 4 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US34 | Là người học tự do, tôi muốn hoàn thành buổi luyện với AI để tự học mà không cần giảng viên trực tuyến. | Must | 3 | 4 | Planned theo nguồn, xem A.2 để tra hiện trạng |

### B.5. Sprint 5 dự kiến


Bảng B.5. Phạm vi Sprint 5

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US12 | Là người học, tôi muốn xem kết quả và lỗi lặp qua nhiều đề để biết kỹ năng cần luyện tiếp. | Must | 5 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US15 | Là học viên trong khóa, tôi muốn nộp bài theo tuần để ghi nhận tiến độ học của mình. | Must | 3 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US16 | Là giảng viên, tôi muốn quản lý nhóm của khóa phụ trách để biết ai được giao bài. | Must | 3 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US18 | Là giảng viên, tôi muốn giao đề theo tuần cho nhóm khóa để tổ chức lộ trình luyện. | Must | 3 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US19 | Là giảng viên phụ trách Task, tôi muốn chấm đúng phiên bản trong hàng chờ để trả bài có căn cứ. | Must | 5 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US32 | Là người học, tôi muốn gửi một bản đã chọn bằng lượt chấm để biết điểm và nhận xét riêng của giảng viên. | Must | 5 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US33 | Là người học, tôi muốn ghi danh khóa qua đơn mô phỏng để mở đúng đề riêng, nhóm và số lượt đã công bố. | Must | 5 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US35 | Là người học, tôi muốn mua riêng một lượt giảng viên chấm để được góp ý mà không phải mua khóa. | Must | 3 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US36 | Là admin, tôi muốn cấu hình lượt lẻ và khóa mẫu để quyền lợi được công bố trước lúc người học mua. | Must | 3 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US13 | Là người học, tôi muốn được gợi ý bài tập ngắn theo điểm yếu để tập trung vào kỹ năng cụ thể. | Should | 3 | 5 | Planned theo nguồn, xem A.2 để tra hiện trạng |

### B.6. Sprint 6 dự kiến


Bảng B.6. Phạm vi Sprint 6

| ID | User Story | Priority | Points | Sprint | Status |
| --- | --- | --- | --- | --- | --- |
| US27 | Là admin, tôi muốn đổi người chấm hoặc hoàn lượt khi hệ thống buộc hủy để bảo toàn quyền lợi người học. | Must | 3 | 6 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US28 | Là người học, tôi muốn làm một đề mới sau thời gian luyện để so sánh với trình độ đầu vào. | Must | 3 | 6 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US37 | Là người học, tôi muốn theo dõi bài gửi giảng viên để biết trạng thái, hạn trả và kết quả đúng phiên bản. | Must | 3 | 6 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US20 | Là giảng viên, tôi muốn xem tiến độ nhóm để chọn bài bổ trợ cho học viên trong khóa. | Should | 3 | 6 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US21 | Là người học, tôi muốn báo lỗi kỹ thuật hoặc đề sai để hệ thống sửa vấn đề ảnh hưởng đến buổi luyện. | Should | 2 | 6 | Planned theo nguồn, xem A.2 để tra hiện trạng |
| US26 | Là admin, tôi muốn xem lượt sử dụng và lỗi AI để phát hiện sự cố vận hành. | Should | 3 | 6 | Planned theo nguồn, xem A.2 để tra hiện trạng |

Các bảng là phân nhóm từ kế hoạch nguồn. Chưa có task log, burndown, giờ thực hiện hoặc biên bản họp để tái dựng Sprint Backlog vận hành đến từng công việc. [8]


## C. API Documentation

Các mô tả sau được biên soạn từ hợp đồng API hiện có và đối chiếu controller. Endpoint có mã được coi là đã triển khai về mặt mã nguồn. Ca chưa có bằng chứng chạy riêng được ghi nhận ở bảng truy vết. Phần mô tả nguồn có nhắc PostgreSQL được hiểu theo mốc lịch sử, schema hoạt động là MySQL. [10]

### C.1. Hợp đồng chung, viết và AI


API local của NestJS có tiền tố `/api/v1`. SPA gọi cùng origin thông qua proxy Vite. Các đường dẫn dưới đây bắt đầu sau tiền tố. ID là chuỗi, thời điểm được trả về theo ISO 8601 UTC. Client lấy vai trò và quyền từ tài khoản hiện tại trên server.

### Phiên và định dạng dữ liệu

- JSON thành công có dạng `{"data":...,"requestId":"..."}`. JSON lỗi có `error.code`, `error.message`, tùy trường hợp có `error.fields`, và `requestId`. Dùng mã yêu cầu khi báo lỗi. SSE có định dạng riêng ở phần hội thoại.
- Đăng nhập thành công đặt hai cookie, `wp_session` HttpOnly và `wp_csrf` để client đọc. Phiên có hạn bảy ngày. Cookie dùng `SameSite=Lax`, cờ `Secure` khi dùng HTTPS. Đăng xuất, khóa tài khoản hoặc đổi mật khẩu thu hồi phiên theo nghiệp vụ.
- Mọi lệnh thay đổi dữ liệu gửi `X-WritePath-Client: web`. Khi đang có phiên, thêm `X-CSRF-Token` bằng giá trị cookie `wp_csrf`. Trình duyệt gửi cookie cùng origin. Header `Origin` phải khớp `APP_ORIGIN`. Với địa chỉ cục bộ, có thể dùng `localhost` hoặc `127.0.0.1` trên cùng giao thức và cổng. Mỗi tên máy có cookie phiên riêng.
- GET, PATCH và PUT thành công thường trả 200. POST tạo dữ liệu trả 201. Đăng nhập, đăng xuất, yêu cầu/hoàn tất đặt lại mật khẩu trả 200. Đưa việc AI vào hàng đợi hoặc thử lại trả 202.
- 400 cho dữ liệu sai, 401 khi thiếu phiên, 403 khi sai quyền hoặc CSRF, 404 khi tài nguyên bị ẩn hoặc không tồn tại. 409 cho xung đột dữ liệu, 422 khi thiếu điều kiện nghiệp vụ, 429 khi đạt giới hạn và 503 khi dịch vụ phụ thuộc chưa khả dụng. Khi provider lỗi sau phản hồi 202, GET job trả 200 với trạng thái `failed` và `errorCode`.
- Với `POST /essays/:id/versions`, `POST /conversations/:id/messages`, `POST /orders` và `POST /review-requests`, gửi header `Idempotency-Key` mới cho một thao tác mới. Thử lại sau mất kết nối dùng chính key và payload ban đầu. Cùng key với payload khác trả 409. Xác nhận đơn, hủy yêu cầu và tạo job đánh giá một bản nộp dùng định danh nghiệp vụ tương ứng.
- Danh sách kho đề và lần làm bài trả `{items,nextCursor}` trong `data`. Truyền `?cursor=...` để lấy tiếp. Các danh sách đơn, nguồn lượt, ghi danh, phiên bản chọn gửi chấm và yêu cầu chấm trả mảng, mỗi trang tối đa 50 phần tử, dùng ID cuối trang làm cursor. Kiểm tra quyền được áp dụng khi đọc từng tài nguyên.

### Tài khoản

Bảng C.1. Tài khoản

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

### Kho đề, lần làm bài và tiến độ

Bảng C.2. Kho đề, lần làm bài và tiến độ

| API | Người gọi và dữ liệu |
| --- | --- |
| GET /questions | Công khai. Lọc `task,type,topic,skill,freeOnly,search,cursor`. Mỗi bản ghi có `questionId`, `id` của bản đề xuất bản mới nhất, danh sách `skills` và `accessible`. Giá trị `skill` hợp lệ là TA, TR, CC, LR hoặc GRA. |
| GET /questions/:id | Dùng `questionId` để đọc nội dung bản đã xuất bản. Đề riêng cần ghi danh đúng nhóm còn hạn. Đề Task 1 có `imageUrl,referenceData,source`. |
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

### AI, hội thoại và SSE

Bảng C.3. AI, hội thoại và SSE

| API | Người gọi và dữ liệu |
| --- | --- |
| POST /conversations | Chủ bài gửi `essayId` và đúng một trong `draftRevision` hoặc `essayVersionId`. Gắn hội thoại với snapshot nội dung. |
| GET /conversations | Query cùng ngữ cảnh như trên. Trả metadata và `jobs` gồm các lượt hỏi đáp đã lưu. |
| GET /essays/:id/conversations | Danh sách ngữ cảnh đã có lượt hỏi, dùng để xem lại hội thoại cũ. |
| POST /conversations/:id/messages | `text,selectedText?,draftRevision?` và `Idempotency-Key`. Nháp cần revision hiện tại. Kiểm đoạn trích thuộc bản đang hỏi. Trả `{jobId,essayVersionId,conversationId}`. |
| POST /ai/evaluations | `essayVersionId`. Tạo hoặc lấy job của bản đã nộp. Thiếu dữ liệu nguồn Task 1 trả 422. |
| GET /ai/evaluations | Query `essayVersionId`. Trả trạng thái/kết quả đã lưu, hoặc `null` khi chưa có job. |
| GET /ai/jobs/:id | Chủ job đọc trạng thái, giai đoạn, phần trả lời/điểm, mã lỗi, thông tin model, rubric và phiên bản prompt. |
| GET /ai/jobs/:id/events | EventSource cùng origin. Stream trạng thái tới khi hoàn thành, lỗi, mất kết nối hoặc phiên bị thu hồi. |
| POST /ai/jobs/:id/retry | `{failedStage:"chat"\|"scoring"\|"explanation"}`. Chỉ thử lại giai đoạn đang lỗi. Trả 202 và cùng jobId. |

Trong bài kiểm tra chưa nộp, server từ chối góp ý và chat. Khi luyện, mỗi câu hỏi gắn đúng revision hoặc phiên bản đã nộp. Người học mở ngữ cảnh cũ để xem lại kết quả đến muộn. Hạn mức theo tài khoản áp dụng khi tạo yêu cầu mới.

Giai đoạn scoring trả `scoring.criteria` gồm TA (Task 1) hoặc TR (Task 2), cùng CC, LR và GRA. Mỗi mục có `criterion,score,evidence,reason`. Giai đoạn explanation trả `summary` và `priorities[]` gồm `code,evidence,suggestion`. Nếu giai đoạn giải thích lỗi, job trả `status:"failed",stage:"explanation"` và giữ phần scoring đã hợp lệ.

SSE phát snapshot JSON của job với `event` là `progress`, `delta`, `stage_completed`, `completed` hoặc `failed`. `delta` mang `partialAnswer` tích lũy để client thay thế nội dung đang hiển thị. ID sự kiện kết hợp `updatedAt`, stage và status. Client lọc đúng job/context, đọc lại GET job khi mất SSE. Ví dụ bên dưới lược bớt trường của snapshot.

```text
id: 2026-11-25T01:01:00.000Z:chat:completed
event: completed
data: {"id":"<job-id>","conversationId":"<conversation-id>","kind":"chat","stage":"chat","status":"completed","answer":"Explain how the bus frequency affects commuters."}
```

### Biên soạn, phản biện, xuất bản và cấu hình

Bảng C.4. Biên soạn, phản biện, xuất bản và cấu hình

| API | Người gọi và dữ liệu |
| --- | --- |
| GET /editorial | Giảng viên/admin xem các phiên bản, nhiệm vụ, quyền và tác giả trong phạm vi phụ trách. |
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

### Đơn, lượt, khóa, chấm và hỗ trợ

Bảng C.5. Đơn, lượt, khóa, chấm và hỗ trợ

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
### C.2. Khóa, lượt và giảng viên


Các đường dẫn dưới đây nối sau `/api/v1`. Dùng cookie phiên và quy ước CSRF trong API_CONTRACT. Lệnh tạo đơn và gửi giảng viên nhận header `Idempotency-Key`. Client giữ cùng key khi thử lại một thao tác sau mất kết nối. Dùng lại key với payload khác trả 409.

### Đối soát ngoài website

Bảng C.6. Đối soát ngoài website

| API | Người thao tác và kết quả |
| --- | --- |
| GET /products | Khách xem quyền lợi đã công bố, số lượt, thời hạn và nhóm. |
| POST /orders | Learner gửi `{productId}`. Server lưu bản chụp quyền lợi và trạng thái pending. Giá trị cấp quyền do server lấy từ sản phẩm. |
| GET /orders | Người học xem đơn của mình. Admin xem đơn cần xử lý cùng lịch sử đối soát. |
| POST /admin/orders/:id/decision | Admin cung cấp status (confirmed hoặc rejected), reason, reference tùy chọn. Khi xác nhận, một transaction ghi quyết định, cấp grant và ledger, tạo enrollment nếu là khóa. Quyết định lặp cùng nội dung trả lại kết quả ban đầu. |
| GET /me/credits, GET /me/enrollments | Đọc nguồn lượt và ghi danh của chính chủ. Lượt lẻ không hết hạn; lượt khóa chỉ dùng cho Task 2 và hết hiệu lực cùng ghi danh. |
| GET /admin/markers, PUT /admin/products/:id | Admin cấu hình giảng viên phụ trách nhóm trong danh sách có quyền chấm Task 2; nhận credits (1–10) và durationDays (28–90) cho các đơn mới. teacherId có thể để trống khi chưa phân công. |

Khóa Writing Foundation có nhóm WF-01, bốn bài tuần. Cấu hình ban đầu là 28 ngày, hai lượt chấm. Người học mở **Khóa luyện & lượt chấm**, đặt sản phẩm và giữ mã đơn. Admin mở **Tổng quan hệ thống**, kiểm tra giao dịch bên ngoài, nhập lý do rồi xác nhận hoặc từ chối. Kết quả và mã tham chiếu xuất hiện trong lịch sử đơn. Website không thu tiền trực tuyến.

### Bài tuần và tiến độ nhóm

Bảng C.7. Bài tuần và tiến độ nhóm

| API | Quyền và dữ liệu |
| --- | --- |
| GET /teacher/groups | Các nhóm giảng viên đăng nhập đang phụ trách. Admin phân công nhóm ở **Sản phẩm & cấu hình**. |
| GET /groups/:id/assignments | Học viên đọc tiến độ của mình. Giảng viên phụ trách đọc tiến độ các thành viên qua biên nhận. |
| GET /teacher/assignment-questions | Danh sách các bản đề Task 2 đã xuất bản để chọn giao bài. |
| POST /groups/:id/assignments | Giảng viên phụ trách nhóm còn ghi danh hoạt động cung cấp week (1–4), title, questionVersionId, mode, opensAt và dueAt. Nếu đã có biên nhận thì giữ nguyên bản đề và chế độ. |
| POST /assignments/:id/start | Thành viên còn hạn mở đúng bản đề, chế độ và thời gian. Trả `{id}` của lần làm mới. Bài kiểm tra tuần có tối đa 40 phút, giới hạn bởi hạn nộp. |
| POST /assignments/:id/submissions | Thành viên gửi `{essayVersionId}` đúng phiên bản đề và chế độ trong thời gian cho phép. Một biên nhận cho mỗi bài tuần và ghi danh. Gửi lại cùng bản trả cùng biên nhận. |

Nếu chưa có lịch do giảng viên công bố, hạn mặc định của tuần N là ngày ghi danh cộng N × 7 ngày và không muộn hơn ngày hết khóa. Nộp bài tuần không ghi sổ lượt hoặc tạo yêu cầu chấm. Giảng viên theo dõi tiến độ nhóm không có quyền mở bài tự luyện riêng.

### Một lượt cho một phiên bản của một Task

Bảng C.8. Một lượt cho một phiên bản của một Task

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

HTTP 201 trả `data.id`, `data.status` (waiting), `data.essayVersionId`, `data.creditGrantId`, `data.assignedTeacherId`, `data.dueAt` cùng requestId. Client đọc lại `GET /me/credits` sau xác nhận để hiển thị số dư đã ghi. Thiếu số dư hiệu lực trả 409, thiếu người chấm đúng Task trả 422.

### Kiểm tra

Trong `backend/`, `npm test` chạy migration và toàn bộ test trên `writepath_test`. Tệp `test/commerce.test.cjs` sử dụng tài khoản test riêng và API HTTP, kiểm tra cả số dư, uniqueness và ledger bằng database test theo cấu hình hiện hành. Các bước đối soát xác minh logic lưu quyết định của admin. Dịch vụ ngân hàng ngoài website vẫn do người vận hành đối chiếu.

### Bài bổ trợ cá nhân

Giảng viên phụ trách gửi `POST /groups/:id/exercises` với Idempotency-Key và `{enrollmentId, questionVersionId, instruction}`. Học viên phải thuộc nhóm còn hạn và đề phải nằm trong các bài tuần của nhóm. `GET /groups/:id/assignments` có thêm `exercises`. Người học chỉ đọc bài bổ trợ của mình. `POST /group-exercises/:id/answer` nhận `{answer}`. Khi đã có biên nhận, gửi lại đúng nội dung trả biên nhận cũ, đổi nội dung trả 409. Thao tác này không trừ lượt chấm.
### C.3. Các endpoint bổ sung trong mã hiện tại

Bảng C.9. API bổ sung ngoài hợp đồng cũ

| Method | Path sau /api/v1 | Quyền | Đầu vào | Đầu ra và lỗi |
| --- | --- | --- | --- | --- |
| GET | /me/profile | Mọi vai trò có phiên | Không có body, đọc hồ sơ chính chủ | data hồ sơ, 401 thiếu phiên |
| GET | /orders/:id | Chủ đơn/admin theo kiểm controller | Path id của đơn | Chi tiết biên nhận, 404 ngoài quyền |
| GET | /payment-methods | Theo quy định sản phẩm | Không có body | Phương thức đang bật, mô phỏng |
| GET | /notifications | Phiên và người nhận | cursor?, unread=1? | rows, next, count; 404 cursor ngoài quyền |
| POST | /notifications/:id/read | Người nhận | Path id bản giao thông báo | Trả id, cập nhật readAt, 404 ngoài quyền |
| POST | /notifications/read-all | Người nhận | Không có body | Số bản giao được đánh dấu đã đọc |
| GET | /notifications/audiences | Teacher/admin | Không có body | users và groups trong phạm vi |
| POST | /notifications/preview | Teacher/admin | scope, ids | count, signature, 400/404 ngoài phạm vi |
| POST | /notifications/send | Teacher/admin | scope, ids, title, body, signature; header Idempotency-Key | count; 400/403/404/409 theo kiểm tra |

Các endpoint bổ sung có mã controller và route. Luồng thông báo chưa có ca riêng trong 19 test tích hợp đã chạy. Hợp đồng chi tiết nên được cập nhật theo notifications.controller.ts trước khi nghiệm thu toàn bộ kịch bản thông báo.


## D. Test Cases chi tiết

Tất cả 19 ca backend dưới đây chạy bằng node:test trên writepath_test vào ngày 01/12/2026. Mỗi ca có nhiều assertion. Dữ liệu là tài khoản/bài thử do harness tạo, provider HTTP và SMTP được mô phỏng cục bộ. Danh sách ca và vị trí nguồn được giữ để thực hiện lại. Kết quả không chứng minh chất lượng phản hồi học thuật ngoài hệ thống.

### D.1. Quản trị tài khoản và bảo toàn audit

Bảng D.1. Chi tiết TC-BE01

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE01 |
| Tên | Quản trị tài khoản và bảo toàn audit |
| Tên trong mã | Admin creates, edits and deletes accounts while preserving linked records and audit history |
| Liên kết | US22, US31; UC06 |
| Nguồn | backend/test/admin-users.test.cjs:6 |
| Tiền điều kiện | Admin và tài khoản test có bản ghi liên kết. |
| Dữ liệu | Tài khoản và audit do admin-users.test.cjs tạo. |
| Bước thực hiện | 1. Tạo tài khoản qua API.<br>2. Đổi thuộc tính và quyền.<br>3. Thử xóa tài khoản có liên kết.<br>4. Đọc lại bản ghi và audit. |
| Mong đợi | Quyền quản trị được áp dụng, liên kết và lịch sử được bảo toàn theo assertion. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.2. Payload chấm Gemini đủ bốn tiêu chí

Bảng D.2. Chi tiết TC-BE02

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE02 |
| Tên | Payload chấm Gemini đủ bốn tiêu chí |
| Tên trong mã | Gemini grading requests four task-specific keyed scores and validates the returned evidence |
| Liên kết | US09; UC02 |
| Nguồn | backend/test/ai.test.cjs:10 |
| Tiền điều kiện | Hàm callProvider/readScoring được import, fetch và kho invocation được mock. |
| Dữ liệu | Task 1 và Task 2, đoạn S2, trường thiếu CC và dẫn chứng S999/Invented. |
| Bước thực hiện | 1. Mock fetch để nhận payload Gemini.<br>2. Gọi scoring và explanation cho hai Task.<br>3. Kiểm bốn khóa tiêu chí.<br>4. Thử dẫn chứng sai và thiếu tiêu chí. |
| Mong đợi | Đúng TA/TR, CC, LR, GRA. S2 được thay bằng trích dẫn. Sai dẫn chứng hoặc tiêu chí bị từ chối. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.3. Từ chối đầu ra, dẫn chứng và mã lỗi không hợp lệ

Bảng D.3. Chi tiết TC-BE03

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE03 |
| Tên | Từ chối đầu ra, dẫn chứng và mã lỗi không hợp lệ |
| Tên trong mã | Invalid scoring fields, quotations and priority codes produce safe diagnostic codes |
| Liên kết | US09; UC02 |
| Nguồn | backend/test/ai.test.cjs:53 |
| Tiền điều kiện | Có readScoring và readExplanation, không cần lời gọi HTTP. |
| Dữ liệu | Bốn điểm 6,5, đoạn nguyên văn và mã development. Biến thể TA sai Task, 6,25, dẫn chứng giả, lý do rỗng và mã unknown. |
| Bước thực hiện | 1. Tạo Context Task 2.<br>2. Thay từng trường đầu ra.<br>3. Gọi hàm kiểm kết quả.<br>4. Đối chiếu mã ProviderOutputError. |
| Mong đợi | Nhận đúng AI_OUTPUT_CRITERIA, SCORE, EVIDENCE, STRUCTURE và ISSUE_CODE tương ứng. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.4. Khóa AI khi thi và giữ bài khi thiếu cấu hình

Bảng D.4. Chi tiết TC-BE04

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE04 |
| Tên | Khóa AI khi thi và giữ bài khi thiếu cấu hình |
| Tên trong mã | AI test session restriction and unconfigured provider leave saved work intact |
| Liên kết | US08, US09, US10, US14, US34; UC01, UC02, UC03 |
| Nguồn | backend/test/ai.test.cjs:85 |
| Tiền điều kiện | API test, bài luyện và phiên kiểm tra, provider chưa cấu hình. |
| Dữ liệu | Người học và bài theo fixture tại ai.test.cjs:85. |
| Bước thực hiện | 1. Gọi trợ giúp khi phiên kiểm tra chưa nộp.<br>2. Gọi AI khi thiếu cấu hình.<br>3. Đọc lại nháp và bản đã lưu. |
| Mong đợi | Trợ giúp bị chặn đúng chế độ. Thiếu dịch vụ có lỗi rõ và dữ liệu bài vẫn còn. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.5. Giữ mã lỗi đầu ra qua các lần thử lại

Bảng D.5. Chi tiết TC-BE05

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE05 |
| Tên | Giữ mã lỗi đầu ra qua các lần thử lại |
| Tên trong mã | HTTP 200 provider output failures retain distinct causes across scoring retries |
| Liên kết | US09; UC02 |
| Nguồn | backend/test/ai.test.cjs:99 |
| Tiền điều kiện | API và provider HTTP cục bộ trả HTTP 200 nhưng nội dung không hợp lệ. |
| Dữ liệu | Các cấu trúc đầu ra sai theo fixture tại ai.test.cjs:99. |
| Bước thực hiện | 1. Yêu cầu chấm.<br>2. Đợi job thất bại.<br>3. Đọc mã lỗi.<br>4. Thử lại và đối chiếu nguyên nhân qua từng lần. |
| Mong đợi | Nguyên nhân đầu ra được giữ thành mã chẩn đoán an toàn qua các lần thử lại scoring. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.6. Phục hồi scoring và chat đúng revision sau khởi động

Bảng D.6. Chi tiết TC-BE06

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE06 |
| Tên | Phục hồi scoring và chat đúng revision sau khởi động |
| Tên trong mã | Persisted AI jobs retain stage 1 across failure and restart; chat stream belongs to the original revision |
| Liên kết | US08, US09, US10, US11, US34; UC02, UC03 |
| Nguồn | backend/test/ai.test.cjs:124 |
| Tiền điều kiện | API, MySQL test và provider HTTP/SSE cục bộ có bộ đếm giai đoạn. |
| Dữ liệu | V1 có bốn điểm giả lập 6,5, explanation lỗi lần đầu, chat trên revision 1 rồi sửa revision 2. |
| Bước thực hiện | 1. Chấm V1 tới khi explanation lỗi.<br>2. Khởi động lại API.<br>3. Thử lại explanation.<br>4. Gửi chat rồi sửa nháp.<br>5. Đọc SSE và hai ngữ cảnh revision. |
| Mong đợi | Scoring chạy một lần, explanation chạy hai lần. Điểm cũ giữ nguyên. Chat thuộc revision gốc. Sai giai đoạn retry nhận 409. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.7. Phản biện độc lập, quyền sử dụng và đề bất biến

Bảng D.7. Chi tiết TC-BE07

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE07 |
| Tên | Phản biện độc lập, quyền sử dụng và đề bất biến |
| Tên trong mã | Editorial assignment, independent review, rights verification and immutable publication |
| Liên kết | US17, US23, US29, US30, US31; UC06 |
| Nguồn | backend/test/ai.test.cjs:199 |
| Tiền điều kiện | Admin, tác giả và người phản biện có quyền theo Task trong DB test. |
| Dữ liệu | Nhiệm vụ, bản đề, kết luận phản biện và xác nhận quyền sử dụng theo fixture. |
| Bước thực hiện | 1. Giao nhiệm vụ.<br>2. Tạo nháp và gửi duyệt.<br>3. Thử tự phản biện.<br>4. Phản biện bằng tài khoản độc lập.<br>5. Kiểm xác nhận quyền và công bố, thử sửa bản đã công bố. |
| Mong đợi | Phân công và quyền được kiểm. Tác giả không tự duyệt. Công bố cần quyền sử dụng và bảo toàn bản đã xuất bản. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.8. Thử và kích hoạt đúng cấu hình AI

Bảng D.8. Chi tiết TC-BE08

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE08 |
| Tên | Thử và kích hoạt đúng cấu hình AI |
| Tên trong mã | Administrator retires a term, tests a model and activates the exact configuration for subsequent jobs |
| Liên kết | US24, US25; UC06 |
| Nguồn | backend/test/ai.test.cjs:227 |
| Tiền điều kiện | Admin và provider cục bộ dùng cho kiểm cấu hình. |
| Dữ liệu | Mục taxonomy và hai giai đoạn chấm tham chiếu trong fixture. |
| Bước thực hiện | 1. Tạo và ngừng mã phân loại.<br>2. Tạo cấu hình model.<br>3. Thử kích hoạt trước khi test.<br>4. Chạy test rồi kích hoạt, tạo job mới. |
| Mong đợi | Mã đã ngừng còn truy vết. Cấu hình chưa thử bị chặn. Job mới ghim đúng cấu hình đã kích hoạt. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.9. Ngữ cảnh provider theo Task và điểm phiên bản đang xem

Bảng D.9. Chi tiết TC-BE09

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE09 |
| Tên | Ngữ cảnh provider theo Task và điểm phiên bản đang xem |
| Tên trong mã | Task-specific provider messages use chart references, the exact essay prompt and only the displayed version's AI scores |
| Liên kết | US08, US09, US10, US25, US34; UC02, UC03 |
| Nguồn | backend/test/ai.test.cjs:287 |
| Tiền điều kiện | Provider HTTP/SSE cục bộ ghi lại payload cho Task 1 và Task 2. |
| Dữ liệu | Task 1 có hình và số liệu 10/30, bài ghi 90%. Task 2 có V1 đã chấm và V2 mới. |
| Bước thực hiện | 1. Thử cấu hình trên Task 1.<br>2. Kiểm hình và referenceData trong scoring.<br>3. Chấm Task 2.<br>4. Hỏi trên V1 và V2, kiểm điểm được đưa vào ngữ cảnh. |
| Mong đợi | Đúng nguồn hình, yêu cầu đề và tiêu chí theo Task. Explanation dùng điểm đã có. Chat chỉ nhận điểm của phiên bản đang xem. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.10. Đặt lại mật khẩu admin cục bộ và thu hồi truy cập

Bảng D.10. Chi tiết TC-BE10

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE10 |
| Tên | Đặt lại mật khẩu admin cục bộ và thu hồi truy cập |
| Tên trong mã | Local admin password reset preserves the account and revokes previous access |
| Liên kết | US02, US22; UC01 |
| Nguồn | backend/test/auth.test.cjs:9 |
| Tiền điều kiện | API test và công cụ bootstrap cục bộ. |
| Dữ liệu | Tài khoản ban đầu learner, sau đó cấp admin, mật khẩu ngẫu nhiên và phiên cũ. |
| Bước thực hiện | 1. Chạy reset với tài khoản chưa là admin.<br>2. Cấp admin rồi reset.<br>3. Đọc phiên cũ và thử mật khẩu cũ.<br>4. Đăng nhập bằng mật khẩu mới. |
| Mong đợi | Lần đầu bị từ chối. Admin reset giữ ID, thu hồi phiên và token reset. Mật khẩu mới đăng nhập đúng admin. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.11. Đăng ký, phiên, quyền, khóa và SMTP thiếu

Bảng D.11. Chi tiết TC-BE11

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE11 |
| Tên | Đăng ký, phiên, quyền, khóa và SMTP thiếu |
| Tên trong mã | Public signup, cookie sessions, permissions, lock, logout and missing SMTP |
| Liên kết | US01, US02, US03, US22; UC01 |
| Nguồn | backend/test/auth.test.cjs:32 |
| Tiền điều kiện | API test và SMTP chưa cấu hình. |
| Dữ liệu | Email viết hoa, đăng ký kèm role admin, email trùng, sai CSRF và tài khoản bị khóa. |
| Bước thực hiện | 1. Đăng ký và kiểm role/email.<br>2. Đăng nhập.<br>3. Gọi API admin bằng learner.<br>4. Thử logout sai/đúng CSRF.<br>5. Khóa tài khoản và gọi khôi phục thiếu SMTP. |
| Mong đợi | Đăng ký chỉ tạo learner và chuẩn hóa email. Lỗi quyền/CSRF đúng mã. Logout/khóa thu hồi phiên, thiếu SMTP trả 503. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.12. SMTP cục bộ và liên kết dùng một lần

Bảng D.12. Chi tiết TC-BE12

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE12 |
| Tên | SMTP cục bộ và liên kết dùng một lần |
| Tên trong mã | SMTP local delivers an expiring single-use link and changing the password revokes other sessions |
| Liên kết | US03; UC01 |
| Nguồn | backend/test/auth.test.cjs:57 |
| Tiền điều kiện | SMTPServer cục bộ và API test. |
| Dữ liệu | Hộp thư thu trong bộ nhớ, token còn hạn/hết hạn/đã dùng và phiên trước đổi mật khẩu. |
| Bước thực hiện | 1. Yêu cầu khôi phục.<br>2. Thu thư cục bộ và đọc liên kết.<br>3. Thử hạn dùng, xác nhận đổi và dùng lại token.<br>4. Kiểm phiên cũ. |
| Mong đợi | Thư có liên kết hợp lệ. Token chỉ dùng một lần trong hạn. Đổi mật khẩu thu hồi truy cập cũ. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.13. Đơn thanh toán mô phỏng và cấp quyền một lần

Bảng D.13. Chi tiết TC-BE13

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE13 |
| Tên | Đơn thanh toán mô phỏng và cấp quyền một lần |
| Tên trong mã | Simulated payments capture prices and issue each purchase once |
| Liên kết | US33, US35, US36; UC04 |
| Nguồn | backend/test/commerce.test.cjs:6 |
| Tiền điều kiện | Sản phẩm và payment method demo trong DB test. |
| Dữ liệu | Đơn mua, bản chụp giá/quyền lợi và khóa thao tác trong fixture. |
| Bước thực hiện | 1. Đặt bằng phương thức demo.<br>2. Gửi lại cùng thao tác.<br>3. Đổi dữ liệu sản phẩm theo ca.<br>4. Đọc đơn, grant, ledger và ghi danh. |
| Mong đợi | Mỗi lần mua hợp lệ cấp quyền một lần, dùng bản chụp và giá trị do server giữ. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.14. Đối soát, tranh lượt, hoàn lượt, nộp tuần và trả sau hạn

Bảng D.14. Chi tiết TC-BE14

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE14 |
| Tên | Đối soát, tranh lượt, hoàn lượt, nộp tuần và trả sau hạn |
| Tên trong mã | Manual orders, concurrent debit and refund, weekly receipts and publication after expiry |
| Liên kết | US15, US16, US18, US19, US20, US27, US32, US33, US35, US36, US37; UC04, UC05, UC07 |
| Nguồn | backend/test/commerce.test.cjs:43 |
| Tiền điều kiện | Learner, admin, giảng viên có quyền Task 2, người ngoài và sản phẩm test. |
| Dữ liệu | Bài chốt từ q1-v1, đơn lượt/khóa, nguồn còn một lượt, bài tuần và nguồn hết hạn. |
| Bước thực hiện | 1. Đặt và quyết định đơn.<br>2. Gửi yêu cầu đồng thời hoặc lặp.<br>3. Đối chiếu số dư và ledger.<br>4. Điều phối/hủy.<br>5. Nộp tuần, giao bài bổ trợ.<br>6. Công bố đánh giá sau hết hạn. |
| Mong đợi | Cấp/trừ/hoàn đúng một lần. Ngoài nhóm bị từ chối. Nộp tuần giữ lượt. Điểm nháp riêng, bài đã nhận được trả sau hạn. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.15. Lọc kỹ năng qua các trang và phiên bản đề

Bảng D.15. Chi tiết TC-BE15

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE15 |
| Tên | Lọc kỹ năng qua các trang và phiên bản đề |
| Tên trong mã | Published question skills follow Task, the latest version and the cursor across pages |
| Liên kết | US05; UC01 |
| Nguồn | backend/test/skill-filter.test.cjs:6 |
| Tiền điều kiện | API và kho đề test có nhiều trang, nhiều phiên bản. |
| Dữ liệu | Các đề gắn kỹ năng theo Task, đề cũ chưa nhãn và mã kỹ năng không hợp lệ. |
| Bước thực hiện | 1. Lọc theo kỹ năng.<br>2. Duyệt cursor qua ranh giới trang.<br>3. Đọc bản công bố mới nhất.<br>4. Thử gán kỹ năng sai Task và đọc đề cũ. |
| Mong đợi | Đủ đề phù hợp trên các trang, đúng phiên bản và Task. Sai kỹ năng bị chặn, đề cũ vẫn đọc được theo quy tắc. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.16. Phiếu hỗ trợ, ảnh riêng và audit xử lý

Bảng D.16. Chi tiết TC-BE16

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE16 |
| Tên | Phiếu hỗ trợ, ảnh riêng và audit xử lý |
| Tên trong mã | Support context, private screenshot download and one-time resolution audit |
| Liên kết | US21; UC05 |
| Nguồn | backend/test/support.test.cjs:8 |
| Tiền điều kiện | Người gửi, admin và người ngoài trên API test. |
| Dữ liệu | Ảnh PNG/JPEG minh họa, đề và job thuộc hoặc ngoài quyền, phiếu chưa xử lý. |
| Bước thực hiện | 1. Gửi phiếu gắn ngữ cảnh.<br>2. Tải ảnh bằng từng tài khoản.<br>3. Thử tệp sai và ngữ cảnh ngoài quyền.<br>4. Xử lý phiếu lặp. |
| Mong đợi | Chỉ người gửi/admin đọc ảnh. Ngoài quyền bị từ chối. Mốc và người xử lý đầu được giữ. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.17. Lưu MySQL qua khởi động và phiên bản bất biến

Bảng D.17. Chi tiết TC-BE17

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE17 |
| Tên | Lưu MySQL qua khởi động và phiên bản bất biến |
| Tên trong mã | MySQL persists separate attempts, drafts, optimistic revisions and immutable versions across restart |
| Liên kết | US07, US11; UC01, UC03 |
| Nguồn | backend/test/writing.test.cjs:6 |
| Tiền điều kiện | MySQL test, người học A/B và đề q1. |
| Dữ liệu | Hai nháp tranh revision 0, cùng key chốt revision 1, V2 từ revision 2. |
| Bước thực hiện | 1. A/B mở cùng đề.<br>2. B thử ghi bài A.<br>3. A lưu đồng thời hai tab.<br>4. Chốt lặp V1.<br>5. Sửa và chốt V2, đọc V1.<br>6. Khởi động lại và đăng nhập bằng cookie mới. |
| Mong đợi | Hai tab nhận 200/409. Chốt lặp trả cùng V1. V1 bất biến và V2 nối đúng cha. A đọc lại, B bị từ chối. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.18. Phiên 60 phút và khóa ghi sau hạn/nộp

Bảng D.18. Chi tiết TC-BE18

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE18 |
| Tên | Phiên 60 phút và khóa ghi sau hạn/nộp |
| Tên trong mã | A shared 60-minute assessment locks server-saved content at expiry and refuses changes after hand-in |
| Liên kết | US06, US14; UC01, UC02 |
| Nguồn | backend/test/writing.test.cjs:57 |
| Tiền điều kiện | Phiên kiểm tra và nháp được lưu trong MySQL test. |
| Dữ liệu | Hai Task cùng deadline 60 phút và các yêu cầu ghi sau hạn/nộp theo fixture. |
| Bước thực hiện | 1. Tạo phiên và đọc deadline.<br>2. Lưu nội dung đúng hạn.<br>3. Cho phiên quá hạn hoặc nộp.<br>4. Gọi ghi lại và nộp lặp, đối chiếu phiên bản. |
| Mong đợi | Giữ deadline máy chủ, chốt nội dung đã lưu đúng hạn, từ chối thay đổi sau khóa và nộp lặp giữ số phiên bản. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.19. Gợi ý dựa trên nhiều đề và nguồn điểm riêng

Bảng D.19. Chi tiết TC-BE19

| Trường | Nội dung |
| --- | --- |
| Mã | TC-BE19 |
| Tên | Gợi ý dựa trên nhiều đề và nguồn điểm riêng |
| Tên trong mã | Practice recommendations require evidence from different questions; comparison keeps score sources and modes separate |
| Liên kết | US04, US12, US13, US28; UC01, UC03 |
| Nguồn | backend/test/writing.test.cjs:88 |
| Tiền điều kiện | Người học, các lần làm và kết quả đã chuẩn bị trong DB test. |
| Dữ liệu | Lỗi có dẫn chứng ở các đề khác nhau, điểm AI/giảng viên và các chế độ làm. |
| Bước thực hiện | 1. Chuẩn bị kết quả theo fixture.<br>2. Đọc tiến độ và gợi ý.<br>3. So sánh dẫn chứng giữa đề, các phiên bản cùng đề và nguồn điểm/chế độ. |
| Mong đợi | Gợi ý cần bằng chứng từ các đề khác nhau. Các nguồn điểm và chế độ được phân biệt trong các tình huống của ca. Luồng V1 có điểm khi V2 chưa chấm được kiểm riêng trong TC-PROGRESS-V2. |
| Thực tế | Ca được node:test ghi đạt trong lần chạy cuối ngày 01/12/2026. |
| Status | Đạt |
| Bằng chứng | Log tổng hợp 19 pass, 0 fail và mã assertion tại vị trí nguồn. |

### D.20. Những ca cần nghiệm thu bổ sung

Bảng D.20. Ca kiểm thử và đánh giá cần theo dõi

| TC | Điều kiện và bước cần làm | Mong đợi | Thực tế | Status |
| --- | --- | --- | --- | --- |
| TC-AI-LAT | Cấu hình model ngoài, chốt bài mẫu, ghi t0/t1/t2/t3 qua nhiều lần | Độ trễ có phân bố và điều kiện đo | Đã đo sáu bài tuần tự với Gemini, còn cần đo lặp và tải đồng thời | Đã chạy thử |
| TC-AI-BAND | Thu bài chấm độc lập theo từng Task, ghim phiên bản/model/prompt, tính MAE | Có chỉ số theo tiêu chí và tỷ lệ trong 0,5 band | Có sáu kết quả AI, chưa có cặp điểm độc lập | Chờ điểm giảng viên |
| TC-SMTP-EXT | Dùng hộp thư nghiệm thu ngoài và liên kết một lần | Thư tới, đổi mật khẩu đúng một lần, phiên cũ thu hồi | Chỉ kiểm SMTP cục bộ | Chưa chạy |
| TC-PROGRESS-V2 | V1 có hai nguồn điểm, thêm V2 chưa chấm, mở tiến độ | Tra được điểm V1 đúng nguồn và bản | Edge và API xác nhận điểm V1 còn đọc được khi V2 chưa chấm. | Đạt |
| TC-NOTIFY | Giảng viên gửi thông báo nhóm, hai học viên đăng nhập từng lượt và mở thông báo | Thông báo đến đúng học viên, trạng thái đã đọc được lưu theo người nhận | Edge xác nhận học viên A đã đọc và học viên B vẫn còn thông báo chưa đọc. | Đạt phạm vi ca nhóm |
