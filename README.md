# WritePath · IELTS Academic Writing

WritePath chạy trên Windows với React, TypeScript, Vite, NestJS và MySQL 8.4. Người học đăng ký, mở đề và lưu bài bằng tài khoản riêng. Đơn mua khóa/lượt chờ admin đối soát giao dịch bên ngoài. Khóa AI và cấu hình SMTP là tùy chọn cho hai dịch vụ tương ứng.

## Chạy trên máy đã thiết lập

Từ thư mục gốc, khởi động Docker Desktop và database. Volume `writepath_mysqldata` giữ dữ liệu khi dừng container.

```powershell
docker desktop start
docker compose --env-file backend/.env up -d --wait mysql
```

Chạy hai terminal PowerShell. Terminal thứ nhất:

```powershell
cd backend
npm.cmd run build
npm.cmd start
```

Terminal thứ hai:

```powershell
cd frontend
npm.cmd run dev
```

Mở [WritePath trên máy này](http://localhost:5173). Vite chuyển `/api` đến API ở cổng 3001. Đăng ký tại [Đăng ký](http://localhost:5173/register). Sau khi đăng ký, chọn **Quay lại đăng nhập**. Nếu đổi cổng hoặc tên host, cập nhật `APP_ORIGIN` trong `backend/.env`. Nếu đổi cổng API, đặt biến `WRITEPATH_API_URL` cho tiến trình Vite.

Khi triển khai bản build, cấu hình máy chủ trả `index.html` cho đường dẫn giao diện như `/practice` và `/admin/users`. Chuyển `/api/` tới backend và phục vụ các tệp tĩnh trực tiếp. Nếu triển khai dưới thư mục con, đặt Vite `base` và đường dẫn giao diện trong `APP_ORIGIN` theo thư mục đó.

## Thiết lập từ đầu

### Xem dữ liệu bằng MySQL Workbench

Trong **MySQL Connections → +**, chọn **Standard TCP/IP**. Đặt tên kết nối `WritePath`, hostname `127.0.0.1`, port `53306` (hoặc `MYSQL_PORT` đã cấu hình), username `writepath` và default schema `writepath_dev`. Dùng giá trị `MYSQL_PASSWORD` từ `backend/.env` cho **Test Connection**. Sau khi mở kết nối, chọn **Schemas → writepath_dev → Tables → users → Select Rows - Limit 1000**. Backend dùng schema này. Bộ kiểm thử dùng riêng `writepath_test`.

### Khởi tạo môi trường phát triển

Cần Node 24, npm và Docker Desktop đang chạy với Linux containers, hoặc MySQL 8.4 sẵn có. Các lệnh sau chạy từ thư mục gốc. Script đầu tạo mật khẩu database ngẫu nhiên trong file riêng của máy và từ chối ghi đè cấu hình đang có.

```powershell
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
cd ..
```

PowerShell yêu cầu nhập mật khẩu 8–128 ký tự rồi nhập lại để xác nhận. Nó chỉ tạo quản trị viên đầu tiên trên database phát triển. Sau đó chạy hai terminal ở phần trên. Bộ nội dung khởi tạo gồm 31 đề tự biên soạn (14 đề Task 1 và 17 đề Task 2), trong đó có 4 đề kèm bài mẫu tham khảo, một nhóm WF-01, bốn bài tuần và hai loại sản phẩm. Chạy lại seed bảo toàn các phiên bản đã dùng. Tài khoản mới bắt đầu với lịch sử trống. Hai tài khoản đã dùng để nghiệm thu A/B trên máy này có thông tin đăng nhập trong `.local/acceptance-learner-A.credential.xml` và `.local/acceptance-learner-B.credential.xml`. Dùng `Import-Clixml` trong PowerShell với tài khoản Windows đã tạo các file này. Thuộc tính `UserName` cho biết email của người học.

**MySQL đã có sẵn.** Dùng utf8mb4, collation utf8mb4_0900_bin và isolation READ-COMMITTED như cấu hình Compose. Tạo hai database riêng `writepath_dev`, `writepath_test` và cấp quyền tạo bảng cho user dự án trên hai database đó. Sao chép `backend/.env.example` sang `backend/.env`, điền `DATABASE_URL` và `TEST_DATABASE_URL` theo mẫu `mysql://USER:PASSWORD@HOST:PORT/DB_NAME`. Mã hóa URL các ký tự đặc biệt trong mật khẩu. Bỏ qua Docker và script sinh cấu hình. Nếu database phát triển có tên khác, khai báo đúng tên trong `WRITEPATH_DEV_DB`. Test runner kiểm tra tên `writepath_test` trước mỗi lần chạy.

**Đăng nhập Admin.** Sau khi tạo Admin lần đầu bằng lệnh ở trên, mở trang đăng nhập và nhập `admin@writepath.local` cùng mật khẩu vừa đặt.

**Đặt lại mật khẩu cho Admin hiện có.** Từ thư mục gốc trên máy chủ, chạy lệnh sau rồi nhập mật khẩu mới hai lần. Lệnh cũng áp dụng cho bản cài cũ dùng file `.local/admin.credential.xml`.

```powershell
.\scripts\create-admin.ps1 -Email 'admin@writepath.local' -ResetPassword
```

Sau khi lệnh thành công, đăng nhập lại bằng mật khẩu mới. Các phiên đăng nhập và liên kết khôi phục cũ của Admin hết hiệu lực. Cơ sở dữ liệu lưu bản băm của mật khẩu.

## Kiểm tra theo vai trò

- **Khách** mở giới thiệu và kho đề. Chọn đề công khai để đọc, đăng nhập để viết.
- **Người học A** mở Kho đề, chọn **Xem đề → Bắt đầu viết**, nhập một câu nhận biết được và chờ **Đã lưu**. Dừng và chạy lại API. Mở hồ sơ trình duyệt khác, đăng nhập A, chọn **Bài viết của tôi → Tiếp tục viết**. Nội dung và dàn ý phải khớp bản đã lưu.
- **Người học B** đăng nhập tài khoản riêng và làm cùng đề. Lịch sử chỉ hiện lần làm của B. Mở URL bài A hoặc gọi API bài ấy bằng cookie B sẽ bị từ chối. Mở cùng bài bằng hai tab của A để kiểm tra cách xử lý bản nháp xung đột.
- **Giảng viên** đăng ký bằng form công khai trước. Admin vào **Người dùng & quyền**, nhập lý do, cấp vai trò giảng viên rồi chọn các quyền soạn, phản biện và chấm cho từng Task. Giảng viên đăng nhập lại để vào hàng chờ. Admin có thể gán giảng viên có quyền chấm Task 2 cho nhóm ở trang cấu hình sản phẩm.
- **Admin** vào tổng quan để xác nhận hoặc từ chối đơn sau khi đối soát, hoặc mở điều phối chấm để đổi người và hủy có lý do. Nộp bài tuần tạo biên nhận riêng. Lượt chấm chỉ bị trừ khi người học xác nhận gửi một phiên bản cụ thể cho giảng viên.

## AI và email

Cấu hình phía server trong `backend/.env`, sau đó khởi động lại backend. AI dùng `AI_BASE_URL` theo giao thức Chat Completions, `AI_MODEL`, `AI_API_KEY`, `AI_TIMEOUT_MS` và `AI_MAX_REQUESTS_PER_HOUR`. Nhận xét Task 1 cần một model đọc được hình. Nút thử cấu hình AI trong admin sẽ gọi nhà cung cấp đã cấu hình. SMTP dùng `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_FROM` và thông tin xác thực nếu máy chủ yêu cầu. Liên kết đặt lại mật khẩu dùng `APP_ORIGIN` và hết hạn sau 15 phút.

## Kiểm thử

```powershell
cd backend
npm.cmd run build
npm.cmd test
npm.cmd run test:ui
cd ../frontend
npm.cmd test
npm.cmd run build
```

`npm test` phía backend áp migration trên database test riêng, nạp học liệu và chạy các ca tích hợp qua HTTP. `test:ui` chạy Edge/Chrome headless với các hồ sơ trình duyệt riêng và cùng database test. Nếu trình duyệt nằm ngoài đường dẫn mặc định, đặt `WRITEPATH_BROWSER` thành đường dẫn tệp thực thi. Cần cài dependency của cả backend lẫn frontend trước khi chạy.

Xem [hợp đồng API](docs/API_CONTRACT.md), [các ca kiểm thử và giới hạn](docs/KIEM_THU.md), [đối chiếu US01–US37](docs/PHAM_VI_GIAO_DIEN.md) và [kiến trúc](docs/KIEN_TRUC_HE_THONG.md).
