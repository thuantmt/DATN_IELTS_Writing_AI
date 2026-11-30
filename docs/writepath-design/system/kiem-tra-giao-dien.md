# Nghiệm thu giao diện WritePath

Đã kiểm tra 45 tổ hợp vai trò và đường dẫn trong Edge với API và cơ sở dữ liệu kiểm thử. Mỗi dấu ✓ xác nhận trang đã mở và chiều rộng tài liệu nằm trong viewport. Cột ghi chú xác định những thao tác đã thực hiện. Ở 768 × 1024, trình duyệt bật chế độ giảm chuyển động.

## Ảnh trước và sau

| Vai trò | Trước | Sau |
|---|---|---|
| Khách | [Ảnh trước](before-guest.png) | [Ảnh sau](after-guest.png) |
| Học viên | [Ảnh trước](before-learner.png) | [Ảnh sau](after-learner.png) |
| Giảng viên | [Ảnh trước](before-teacher.png) | [Ảnh sau](after-teacher.png) |
| Quản trị viên | [Ảnh trước](before-admin.png) | [Ảnh sau](after-admin.png) |

Ảnh chụp ở 1366 × 768. Dữ liệu tài khoản thử nghiệm có thể khác giữa hai lượt chụp. [GIF thao tác menu và thông báo](workspace-motion.gif)

## Kiểm tra theo đường dẫn

| Vai trò | Đường dẫn | 1366 × 768 | 768 × 1024 | 390 × 844 | Phạm vi kiểm tra |
|---|---|---|---|---|---|
| Khách | `/welcome` | ✓ | ✓ | ✓ | Mở kho đề từ banner. |
| Khách | `/` | ✓ | ✓ | ✓ | Trang giới thiệu cho khách. |
| Khách | `/login` | ✓ | ✓ | ✓ | Đăng nhập và chuyển đến trang theo vai trò. |
| Khách | `/register` | ✓ | ✓ | ✓ | Đăng ký tài khoản thử nghiệm qua giao diện. |
| Khách | `/forgot-password` | ✓ | ✓ | ✓ | Đã mở biểu mẫu. Chưa xác minh email ngoài hệ thống. |
| Khách | `/reset-password` | ✓ | ✓ | ✓ | Đã mở biểu mẫu. Chưa thực hiện đổi mật khẩu bằng liên kết trong email. |
| Khách | `/practice` | ✓ | ✓ | ✓ | Mở đề và lọc theo kỹ năng. |
| Khách | `/courses` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Học viên | `/` | ✓ | ✓ | ✓ | Đã thấy nút viết tiếp khi có bài nháp. |
| Học viên | `/assessment` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Học viên | `/history` | ✓ | ✓ | ✓ | Mở lại bài đã lưu. |
| Học viên | `/progress` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Học viên | `/group` | ✓ | ✓ | ✓ | Đã kiểm tra trạng thái chưa ghi danh và điều hướng vào khóa sau khi mua. |
| Học viên | `/reviews` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Học viên | `/account/orders` | ✓ | ✓ | ✓ | Mở đơn từ lịch sử. |
| Học viên | `/practice` | ✓ | ✓ | ✓ | Lọc kỹ năng, mở chi tiết đề và bắt đầu viết. |
| Học viên | `/courses` | ✓ | ✓ | ✓ | Chọn mua khóa hoặc lượt chấm. |
| Học viên | `/account` | ✓ | ✓ | ✓ | Xem thông tin cá nhân và lịch sử mua. |
| Học viên | `/notifications` | ✓ | ✓ | ✓ | Đọc thông báo, mở biên nhận hoặc phản hồi liên quan. |
| Học viên | `/support` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Học viên | `/write/:id` | ✓ | ✓ | ✓ | Nhập bài, lưu nháp và mở lại bằng phiên đăng nhập khác. |
| Học viên | `/checkout/:productId` | ✓ | ✓ | ✓ | Kiểm tra lỗi họ tên/email, sửa thông tin và xác nhận thanh toán mô phỏng. |
| Học viên | `/orders/:orderId` | ✓ | ✓ | ✓ | Đọc biên nhận, tải lại và mở từ thông báo. |
| Giảng viên | `/teacher` | ✓ | ✓ | ✓ | Đã mở hàng chờ. Việc công bố kết quả phục vụ ca thông báo được thực hiện qua API kiểm thử. |
| Giảng viên | `/teacher/group` | ✓ | ✓ | ✓ | Đã mở trạng thái chưa có nhóm được phân công. |
| Giảng viên | `/teacher/content` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Giảng viên | `/account` | ✓ | ✓ | ✓ | Xem quyền soạn đề vừa được cấp. |
| Giảng viên | `/notifications` | ✓ | ✓ | ✓ | Kiểm tra luồng thông báo cho nhóm trong bộ kiểm thử trình duyệt. |
| Giảng viên | `/support` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Giảng viên | `/practice` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Giảng viên | `/courses` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/admin` | ✓ | ✓ | ✓ | Đối soát một đơn trong cơ sở dữ liệu kiểm thử. Menu và bảng thông báo được thử bằng Enter/Escape. |
| Quản trị viên | `/admin/users` | ✓ | ✓ | ✓ | Kiểm tra chuyển hướng tới danh sách học viên. |
| Quản trị viên | `/admin/users/learners` | ✓ | ✓ | ✓ | Lọc theo email, mở chi tiết và cấp vai trò giảng viên. |
| Quản trị viên | `/admin/users/teachers` | ✓ | ✓ | ✓ | Lọc theo trạng thái, cập nhật quyền chuyên môn, khóa và mở lại tài khoản. |
| Quản trị viên | `/admin/users/admins` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/admin/reviews` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/admin/content` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/admin/settings` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/admin/support` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/account` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/notifications` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/support` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/practice` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |
| Quản trị viên | `/courses` | ✓ | ✓ | ✓ | Đã mở và kiểm tra bố cục. |

## Kiểm thử bổ sung

- Frontend đạt 10/10 ca kiểm thử và build production thành công.
- Bộ kiểm thử Edge của dự án đạt 3/3 ca. Các ca gồm đăng ký, đăng nhập, khôi phục bản nháp, phân quyền, thanh toán mô phỏng và luồng thông báo của lớp.
- Trên viewport điện thoại, thử mở và đóng menu, bảng thông báo bằng bàn phím. Focus quay về nút đã mở. Bảng thông báo sử dụng chuyển động khi được phép và mở tức thì khi bật giảm chuyển động.
- Các trang đánh giá, cài đặt và biên soạn được kiểm tra về hiển thị. Chưa nghiệm thu toàn bộ thao tác ghi tại từng trang, gửi email khôi phục thực tế hoặc gọi nhà cung cấp AI.
