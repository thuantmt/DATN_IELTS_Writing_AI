# Kiểm thử và nghiệm thu WritePath

## Nghiệm thu theo vai trò ngày 06/12/2026

Đối chiếu hai lượt nhận xét của giảng viên với [phạm vi US01–US37](PHAM_VI_GIAO_DIEN.md) và [từ điển CSDL đã kiểm chứng](TU_DIEN_DATABASE_WRITEPATH.md). Lần chạy này dùng MySQL 8.4, cơ sở dữ liệu `writepath_test`, tài khoản kiểm thử và Microsoft Edge. Các ca AI dùng máy chủ cục bộ, phản hồi giả lập hoặc dữ liệu điểm chuẩn bị trước tùy ca. Các việc chỉnh sửa hồ sơ Word được theo dõi riêng dưới đây.

### Lệnh chạy lại

Các lệnh dưới đây chạy từ thư mục gốc dự án với `backend/.env` đã cấu hình riêng `DATABASE_URL` và `TEST_DATABASE_URL`.

```powershell
docker compose --env-file backend/.env up -d --wait mysql
npm --prefix backend run db:generate
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix backend run test:ui
```

Backend `npm test` áp dụng migration, biên dịch TypeScript và nạp dữ liệu mặc định vào `writepath_test`. Chạy kiểm thử Edge sau bước này. Ca theo vai trò dùng tài khoản và dữ liệu bài viết riêng trong DB kiểm thử.

| Phạm vi | Kết quả ghi nhận ngày 06/12/2026 |
| --- | --- |
| Backend | **29/29 đạt**. Biên dịch TypeScript trên MySQL test thành công. Đã áp dụng đủ 7 migration hiện hành. |
| Frontend | **10/10 đạt**. TypeScript và Vite build thành công. |
| Edge | **13/13 đạt trên bản build** sau khi xử lý kết quả lưu thiếu trích dẫn. Ca mở đúng bản Task 1 đạt thêm **2/2** lần chạy riêng. Trước khi sửa, có thể tái hiện lỗi trên bản build dù URL và API bản nộp đều trả đúng. |

### Học viên, giảng viên và quản trị viên

| Yêu cầu đối chiếu | Bước tái hiện | Kết quả mong đợi | Kết quả thực tế và trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- |
| US07, US11 · Lưu nháp và chốt V1/V2 | Lưu bài và dàn ý, khởi động lại API, đọc từ hồ sơ Edge khác. Chốt V1, sửa nháp và chốt V2, mở cả hai bản. | Nháp đọc lại nguyên văn. V1 giữ nội dung gốc. Hai lần lưu cùng revision chỉ một lần thắng. | **Đạt.** Edge đọc lại nháp sau khởi động. API giữ hai bản và từ chối ghi nháp dựa trên revision cũ. | [Edge](../backend/test/browser.e2e.cjs) · [API viết](../backend/test/writing.test.cjs) |
| US12 · Lỗi ProgressService được nêu ở mục 4.5.5 và Bảng 4.4 | Chấm V1, nộp V2 chưa chấm, mở `/progress` và đổi nguồn điểm. Sau đó thêm điểm AI cho V2. | V2 vẫn là bản nộp mới nhất. Mỗi nguồn mở đúng phiên bản đã có điểm. | **Đạt.** V1 vẫn hiện điểm khi V2 chưa chấm. Khi V2 có điểm AI, bộ lọc AI mở V2 và bộ lọc giảng viên tiếp tục mở V1. Hai bản mở đúng trong Lịch sử. | [Edge tiến độ](../backend/test/browser.e2e.cjs) · [ProgressService](../backend/src/writing/progress.service.ts) |
| UC02, US09 · Chấm hai giai đoạn và ghim dẫn chứng | Giả lập kết quả bốn tiêu chí, cho giai đoạn giải thích lỗi rồi thử lại. Mở V2 khi kết quả V1 đến, sau đó mở lại V1 và bấm dẫn chứng. | Giữ điểm giai đoạn 1. Kết quả dẫn về đúng bản. Câu lặp tô đúng vị trí theo mã đoạn. | **Đạt với dữ liệu kiểm thử.** Giải thích chạy lại trên cùng kết quả điểm. Edge tô đúng lần xuất hiện thứ hai của câu. Trích dẫn cũ chỉ mở khi khớp duy nhất trong bản gốc. | [Ca AI](../backend/test/ai.test.cjs) · [Edge dẫn chứng](../backend/test/browser.e2e.cjs) |
| UC03, US08, US10 · Hỏi về đoạn đã chọn | Chọn lần thứ hai của một câu, gửi hỏi, tải lại trang. Sửa đoạn gốc và lưu revision mới khi AI đang xử lý. Mở lịch sử hội thoại. | Khôi phục đúng đoạn đã chọn. Khi vị trí cũ không còn xác định được, hiện câu trích và tên bản gốc. | **Đạt với AI cục bộ.** Edge kiểm tiếng Việt, màn hình 390 px, bản nộp V1 và phản hồi đến muộn. Hội thoại vẫn thuộc bản nháp 1. Bài kiểm tra chưa nộp khóa hội thoại. | [Edge hội thoại](../backend/test/browser.e2e.cjs) · [Vị trí trong hợp đồng API](API_CONTRACT.md) |
| UC02, UC06 · Dữ liệu tham chiếu Task 1 | Kiểm đề Line, Bar, Pie, Table, Map và Process. Thử soạn với nguồn thiếu và gửi dữ liệu chuẩn vào ca AI cục bộ. | Đề số liệu có mốc, đơn vị và dãy số phù hợp. Map có thay đổi theo địa điểm. Process có các bước. Đề thiếu nguồn hợp lệ bị chặn. | **Đạt về cấu trúc và kiểm tra đầu vào.** Hệ thống giữ nguồn đề gốc của bài đã nộp. Ca AI xác nhận dữ liệu tham chiếu được gửi đúng Task. Khả năng đọc và đối chiếu ảnh của Gemini cần đo riêng. | [Kiểm thử nguồn đề](../backend/test/task1-reference.test.cjs) · [Ca AI](../backend/test/ai.test.cjs) |
| UC01, UC02, US06, US28 · Hai Task, 60 phút và tính band | Nộp đồng thời hoặc để phiên hết hạn. Theo dõi hàng đợi và kết quả từng Task. Kiểm điểm trung bình ở các mốc .25 và .75. | Chốt bản lưu đúng hạn, tạo một job cho mỗi bài đủ điều kiện. Tính band từng Task trước rồi làm tròn kết quả có trọng số Task 1 và Task 2 là 1:2. | **Đạt với điểm kiểm thử.** .25 lên .5, .75 lên band nguyên kế tiếp. Với Task 1 là 6.0 và Task 2 là 7.0, band Writing hiển thị 6.5 khi đủ hai điểm trong cùng phiên. Task thiếu hoặc không đủ điều kiện giữ trạng thái riêng. | [Kiểm thử công thức](../backend/test/writing.test.cjs) · [Hàng đợi AI](../backend/test/ai.test.cjs) · [Edge tiến độ](../backend/test/browser.e2e.cjs) |
| UC02, UC05 · Ngưỡng số từ | Thử gửi 49 và 50 từ cho AI và giảng viên, xem cảnh báo ở các mốc Task 1 và Task 2. | Dưới 50 từ bị chặn trước khi tạo job hoặc trừ lượt. Dưới 150 từ cho Task 1 hoặc 250 từ cho Task 2 hiện cảnh báo. | **Đạt.** 49 từ bị chặn, 50 từ đủ ngưỡng gửi. Cảnh báo bám theo Task và bản đang chọn. Bài đã chấm trước đây vẫn xem được. | [Edge độ dài](../backend/test/browser.e2e.cjs) · [Kiểm thử AI](../backend/test/ai.test.cjs) · [Kiểm thử trừ lượt](../backend/test/commerce.test.cjs) |
| Học viên · UC05, US32, US37 · Gửi và theo dõi lượt lẻ | Tại `/reviews`, chọn bản nộp và nguồn lượt lẻ, xác nhận, mở lại sau khi giảng viên nhận. | Yêu cầu mới chưa có người chấm, có hạn trả 48 giờ và trừ đúng một lượt. Khi nhận bài, hiện tên giảng viên và trạng thái. | **Đạt.** Edge hiển thị từ **Chờ giảng viên nhận** sang **Đang chấm**. API kiểm hạn, khóa chống gửi trùng và số lượt. | [Edge lượt lẻ](../backend/test/browser.e2e.cjs) · [Kiểm thử thương mại](../backend/test/commerce.test.cjs) |
| Giảng viên · US19, US31 · Nhận và trả bài | Hai giảng viên cùng Task thử nhận đồng thời qua API. Trên Edge, mở hàng chờ, nhận bài, lưu bốn điểm và nhận xét, rồi công bố. | Một người nhận. Người còn lại và giảng viên sai Task không được mở để chấm. Học viên chỉ thấy nhận xét đã công bố. | **Đạt.** API cho một lượt nhận thành công và từ chối người còn lại. Edge xác nhận học viên chưa đọc được bản nháp và xem được nhận xét khi công bố. | [Kiểm thử quyền và đồng thời](../backend/test/commerce.test.cjs) · [Edge trả bài](../backend/test/browser.e2e.cjs) |
| Quản trị viên · US27 · Phân công, chuyển và hoàn lượt | Tại `/admin/reviews`, phân công một yêu cầu chưa có người nhận, đổi sang giảng viên khác cùng Task, rồi hủy có lý do. Thử hủy lặp qua API. | Giữ mã yêu cầu qua mỗi lần chuyển, thu hồi quyền người cũ. Hủy hoàn đúng nguồn một lần. | **Đạt.** Edge xác nhận tên từng người được phân công và lý do hủy. DB test ghi một bút toán hoàn vào nguồn ban đầu. API kiểm quyền người cũ và hủy lặp. | [Edge điều phối](../backend/test/browser.e2e.cjs) · [Kiểm thử ledger](../backend/test/commerce.test.cjs) |
| UC05, UC07, US15, US20 · Lượt khóa và bài tuần | Gửi bằng lượt khóa khi nhóm có giảng viên hợp lệ, thử lại khi thiếu người đủ quyền. Nộp bài tuần trong nhóm. | Lượt khóa giao cho giảng viên nhóm đủ quyền. Thiếu người phù hợp thì giữ lượt. Bài tuần tạo biên nhận, số lượt giữ nguyên. | **Đạt.** API kiểm gán đúng người và số dư. Edge hiển thị khi thiếu người chấm và học viên đọc được bài đã trả. | [Kiểm thử khóa và bài tuần](../backend/test/commerce.test.cjs) · [Edge nhóm](../backend/test/browser.e2e.cjs) |

Điểm một Task là `RoundHalfBand((tiêu chí đầu + CC + LR + GRA) / 4)`. Tiêu chí đầu là TA cho Task 1 và TR cho Task 2. Điểm Writing là `RoundHalfBand((Band Task 1 + 2 × Band Task 2) / 3)`. API tiến độ trả `latestSubmittedVersion` trong `submissions[]` và phiên bản có điểm trong `points[].versionId` theo từng nguồn. [Mã tính band và chọn phiên bản](../backend/src/writing/progress.service.ts)

### Các mục đã chốt trong đợt rà soát

- Cửa sổ Lịch sử vẫn hiển thị văn bản và điểm khi kết quả đánh giá cũ thiếu trích dẫn. Ca Edge chờ điểm Task 1 được nạp và đọc lại chính xác bài đã nộp trên bản build. [Ca hồi quy Edge](../backend/test/browser.e2e.cjs)
- Từ điển được đối chiếu trực tiếp từ information_schema của MySQL 8.4.13 trên writepath_test. Có 38 bảng ứng dụng, 289 cột, 65 khóa ngoại và 6 CHECK. Các mục được bổ sung gồm tính cho phép NULL của assignedTeacherId và vị trí trích dẫn selectedRange. [Từ điển MySQL](TU_DIEN_DATABASE_WRITEPATH.md)

### Việc còn mở trước buổi bảo vệ

| Ưu tiên | Việc cần chốt | Điều kiện hoàn thành |
| --- | --- | --- |
| 1 · Minh chứng AI | **TC-LAT đã chạy thử** trên sáu bài với Gemini thật. p50 hoàn tất 4,37 giây và p95 6,51 giây. **TC-BAND còn thiếu 6/6 điểm đối chiếu** cho tập chạy thử. | Để hoàn tất TC-BAND, thu bốn điểm độc lập của giảng viên cho đúng bản nộp và đủ hai Task, rồi tính MAE và tỷ lệ lệch tối đa 0,5 band theo từng tiêu chí. Mở rộng tập bài theo kế hoạch nghiệm thu. [Số liệu TC-LAT](bao-cao/TC_LAT_TC_BAND_GEMINI.md) · [Phiếu chấm](bao-cao/TC_BAND_PHIEU_CHAM.md) |
| 2 · Hồ sơ Word | Dữ liệu để cập nhật Chương 3 đã được đối chiếu với MySQL. | Kiểm tra lại các bảng Word, các mục được chuyển sang phụ lục và các trường mục lục, danh mục sau dàn trang. |
| 3 · Video demo | Đã diễn tập liên tục bảy cảnh trên bản build với ba vai trò. Xác nhận lượt lẻ `2 → 1 → 0 → 1` và nộp bài tuần giữ **1 lượt lẻ, 2 lượt khóa**. | Quay theo kịch bản, lưu video và kiểm tra người xem mở được liên kết. Kịch bản có tại mục 5.4 của bản báo cáo. [Ca diễn tập bảy cảnh](../backend/test/browser.e2e.cjs) |
| 4 · Mã nguồn bàn giao | Các ca kiểm lại chạy với mã ứng dụng tại 5bdae63. | Ghi phiên bản tài liệu bàn giao và phiên bản chạy từng phép đo trong báo cáo. |
| Đề xuất cải tiến | Rút gọn luồng biên soạn và bổ sung chú thích trực tiếp cho nhận xét giảng viên. | Chốt phạm vi với giảng viên. Nếu đưa vào nghiệm thu, quy định người được duyệt xuất bản và cách ghim chú thích vào phiên bản bài viết. Luồng hiện tại vẫn có phản biện riêng và hỗ trợ dẫn chứng nguyên văn trong nhận xét. |

### Xác minh lại trước khi bàn giao ngày 06/12/2026

Mã ứng dụng ở commit 5bdae63. Tất cả kiểm thử sử dụng MySQL 8.4.13 trên writepath_test hoặc bộ ca frontend độc lập. Edge chạy trên bản build với WRITEPATH_TEST_PREVIEW=1. Bản build frontend thành công, Vite 7.3.8 xử lý 1.646 module.

| Phạm vi | Kết quả xác minh lại |
| --- | --- |
| Frontend | 10/10 ca quy tắc. Build thành công. |
| Backend | 29/29 ca. Gồm tách bản nộp mới nhất với nguồn điểm, tính band, xử lý lượt và chấm theo phiên bản. |
| Edge | 13/13 ca. Gồm V1/V2, ngưỡng từ, hiển thị đủ hai Task và diễn tập với ba vai trò. |
| Đối chiếu TC-BAND | Truy vấn đúng sáu ID bản nộp trong phiếu. Có đủ sáu bài với kết quả AI đã lưu và 0/6 bài có điểm giảng viên đã công bố. Có 0/24 cặp điểm tiêu chí hợp lệ. |

## Mốc kiểm thử ngày 26/11/2026

### Kết quả bàn giao tại thời điểm đó

| Phạm vi | Lệnh hoặc môi trường | Kết quả |
| --- | --- | --- |
| Backend | `cd backend`, `npm.cmd run build`, `npm.cmd test` | Build thành công. 12/12 ca tích hợp đạt trên PostgreSQL riêng `writepath_test`. |
| Frontend | `cd frontend`, `npm.cmd test`, `npm.cmd run build` | 10/10 ca quy tắc đạt. TypeScript và Vite build thành công. |
| Trình duyệt | Trong backend chạy `npm.cmd run test:ui` | Edge vượt qua kịch bản đăng ký, phân vai, F5, lưu nháp, khởi động lại API, mở hồ sơ mới, cách ly B, lọc kỹ năng, tạo đơn và admin xác nhận. |
| Migration | PostgreSQL 17 mới hoàn toàn, volume tạm độc lập | Cả 9 migration chạy thành công. Seed lần đầu tạo 7 đề, 4 bài tuần và 0 tài khoản. Prisma diff trên database phát triển không phát hiện chênh lệch. |
| Chạy trên máy người dùng | `writepath_dev`, hai tài khoản tạo qua UI, hai hồ sơ Edge | A đọc lại nguyên văn bài và dàn ý sau khi khởi động lại backend. B làm cùng đề nhưng không thấy bài A trong lịch sử. Gọi API trực tiếp trả 404. Admin đăng nhập được và giữ đúng vai trò khi tải lại. |

### Nghiệm thu theo mốc

1. **Tài khoản.** Migration đầu tạo định danh, phiên và các bảng viết. Kiểm thử đăng ký có role trái phép, chuẩn hóa email, lỗi đăng nhập, CSRF, thu hồi phiên sau logout/khóa tài khoản. SMTP cục bộ nhận được email có liên kết, token hết hạn bị từ chối, hai lần đổi mật khẩu đồng thời chỉ một lần thành công. [Kiểm thử auth](../backend/test/auth.test.cjs)
2. **Luyện viết.** Kiểm quyền giữa A và B, lưu sau khi khởi động lại, hai tab cùng revision, nộp lặp, V1 bất biến sau khi tạo V2, khóa bài kiểm tra theo hạn chung và giữ riêng các nguồn điểm. Kiểm câu hỏi mới ở đợt định kỳ và gợi ý dựa trên lỗi lặp qua nhiều đề. Migration kỹ năng bổ sung lọc theo tiêu chí của từng Task và kiểm qua ranh giới trang. [Luồng viết](../backend/test/writing.test.cjs) · [Lọc kỹ năng](../backend/test/skill-filter.test.cjs)
3. **AI và biên tập.** Migration tạo hội thoại, job, audit biên tập, taxonomy, phiên bản cấu hình và số liệu từng lần gọi. Kiểm với HTTP provider cục bộ có kiểm soát, gồm SSE, mất kết nối, phục hồi đúng revision, Stage 2 lỗi và chạy lại sau khởi động. Đã kiểm 503 khi thiếu khóa, 403 khi gọi AI trong bài thi, cấm tự phản biện và xuất bản bản mới. [Ca AI và biên tập](../backend/test/ai.test.cjs)
4. **Khóa, lượt và giảng viên.** Migration tạo đơn, ghi danh, nguồn lượt, sổ lượt, yêu cầu chấm, bài tuần, bài bổ trợ và phiếu hỗ trợ. Kiểm tranh lượt cuối, lặp quyết định và hoàn lượt, điều phối, nộp tuần, giao và nhận bài bổ trợ, trả bài sau khi khóa hết hạn. Phiếu hỗ trợ gắn đề/job và ảnh riêng, giữ người xử lý đầu tiên. [Kiểm thử nghiệp vụ](../backend/test/commerce.test.cjs) · [Kiểm thử hỗ trợ](../backend/test/support.test.cjs)

### Kiểm tra bổ sung

- Trên `writepath_test`, 20 phiên người học khác nhau gửi PATCH lưu nháp đồng thời và đọc lại nội dung. 20/20 đúng. Trong lần chạy local này p95 của PATCH là 137 ms.
- Trên Chrome và Edge, đăng nhập người học A rồi mở tổng quan, kho đề, lịch sử và trình soạn thảo ở chiều rộng 360, 768 và 1366 px. Cả 24 tổ hợp tải được và không tràn chiều ngang của tài liệu.
- Đối chiếu từng trang, API, dữ liệu và ca từ chối ở [bảng US01–US37](PHAM_VI_GIAO_DIEN.md). Thông số máy, mạng, model và nhà cung cấp sẽ ảnh hưởng đến kết quả khi chạy ở môi trường khác.

### Điều kiện còn thiếu cho nghiệm thu bên ngoài ở mốc 26/11/2026

Chưa cấu hình SMTP gửi tới hộp thư ngoài, khóa AI và model thực. Chưa đo chi phí thực, p95 hội thoại/chấm bài hoặc độ chính xác band trên dịch vụ ngoài. Khi có dịch vụ và bộ bài tham chiếu, dùng ít nhất 30 bài bao phủ hai Task, tách tập chỉnh prompt và tập đánh giá. Giảng viên chấm độc lập trước khi xem điểm AI. Ghi phiên bản ứng dụng, prompt, rubric và model. Báo MAE theo tiêu chí, tỷ lệ sai lệch trong 0,5 band, thời gian chờ, lỗi, tỷ lệ retry và độ ổn định giữa các lần chạy. Không gộp điểm AI với điểm giảng viên.
