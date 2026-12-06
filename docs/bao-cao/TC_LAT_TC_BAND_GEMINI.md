# Độ trễ Gemini và đối chiếu band Writing

## TC-LAT · Kết quả chạy thử ngày 06/12/2026

Chạy lúc 14:22 giờ Việt Nam trên Windows 11 Pro, Node.js 24.14.1 và MySQL 8.4 `writepath_test`. Backend WritePath chạy cục bộ và gọi API Google Gemini thật. Bản chạy dựa trên commit `5c36142` cùng các thay đổi trong thư mục làm việc tại thời điểm đo. Model `gemini-3.5-flash-lite`, prompt `writing-feedback-2` và rubric `academic-writing-1`. Không có cấu hình AI đang hoạt động ghi đè model hoặc hướng dẫn của lần chạy này.

Dùng sáu bài tự biên soạn dành cho kiểm thử. Bốn bài mẫu có sẵn của WritePath và hai bài minh họa bổ sung cho Map và Process. Bài được gửi lần lượt, mỗi bài chạy một lần và đi qua cùng API chốt phiên bản, tạo yêu cầu và phát sự kiện mà giao diện sử dụng. Các đề Task 1 đi qua bước kiểm nguồn, gửi hình ở giai đoạn chấm điểm và dùng dữ liệu tham chiếu trong đánh giá. [Mã chạy phép đo](../../backend/scripts/benchmark-writing.cjs) · [Bài mẫu WritePath](../../frontend/src/features/practice/sampleAnswers.ts) · [Xử lý đề và hình](../../backend/src/ai/provider.ts)

### Cách ghi thời gian

- **t0** khi chương trình bắt đầu gửi `POST /ai/evaluations`. **t1** khi đọc xong phản hồi HTTP 202. **t2** khi nhận sự kiện SSE đầu tiên có điểm bốn tiêu chí. **t3** khi nhận SSE `completed`.
- Chờ lượt xử lý tính từ khi DB tạo job tới lúc ghi lần gọi đầu tiên. Mỗi thời lượng giai đoạn dùng `finishedAt − startedAt` của `ai_invocations`. Các mốc SSE đo từ phía gọi API và gồm độ trễ giao sự kiện. Chúng được đo trực tiếp bằng đồng hồ đơn điệu của Node.js.
- p50 trong bảng là trung vị. p95 lấy mẫu ở hạng `ceil(0,95 × n)` khi xếp tăng dần. Với cỡ mẫu này, p95 bằng giá trị lớn nhất quan sát được.

### Kết quả từng bài

| Mã bài | Đề và số từ | t1−t0 (ms) | Chờ xử lý (ms) | Giai đoạn chấm (ms) | Giai đoạn giải thích (ms) | t2−t0 (ms) | t3−t0 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| T1-LINE | Library loans by format · 170 | 49 | 393 | 2 529 | 1 162 | 3 683 | 4 390 |
| T2-OP | Cooking lessons at school · 272 | 29 | 456 | 1 388 | 1 412 | 2 201 | 4 355 |
| T1-TABLE | Regional train services · 174 | 32 | 564 | 4 040 | 964 | 5 065 | 6 511 |
| T2-AD | Tickets on a phone · 281 | 26 | 290 | 1 419 | 1 119 | 2 168 | 3 602 |
| T1-MAP | The redevelopment of Station Square · 168 | 30 | 207 | 2 039 | 927 | 2 913 | 4 341 |
| T1-PROC | Making paper from used notebooks · 163 | 28 | 320 | 2 908 | 1 036 | 3 603 | 5 739 |

| Tập đo | n | Có điểm t2−t0 p50 / p95 (ms) | Hoàn tất t3−t0 p50 / p95 (ms) |
| --- | ---: | ---: | ---: |
| Task 1 | 4 | 3 643 / 5 065 | 5 064,5 / 6 511 |
| Task 2 | 2 | 2 184,5 / 2 201 | 3 978,5 / 4 355 |
| Tổng | 6 | 3 258 / 5 065 | 4 372,5 / 6 511 |

Trên cả sáu bài, p50/p95 của phản hồi HTTP 202 là **29,5/49 ms**, của thời gian chờ lượt xử lý là **356,5/564 ms**, của giai đoạn chấm là **2 284/4 040 ms** và của giai đoạn giải thích là **1 077,5/1 412 ms**.

**6/6 job hoàn tất**, **12/12 lần gọi Gemini trả HTTP 200**, **0 lỗi và 0 lần thử lại**. Hai lần gọi trên mỗi bài tương ứng với hai giai đoạn. API trả tổng cộng 15 732 token đầu vào và 2 679 token đầu ra. Kết quả ghi nhận một lượt chạy tuần tự trên sáu bài, đủ để xác nhận độ trễ quan sát được trong lần này. Tải đồng thời, biến động theo giờ và độ trễ trên môi trường triển khai cần phép đo riêng.

### Chạy lại

Sau khi MySQL test đã có migration và dữ liệu đề mặc định, chạy từ thư mục `backend`.

```powershell
npm run build
node --env-file=.env --experimental-strip-types scripts/benchmark-writing.cjs
```

Script dùng cấu hình Gemini trong `.env`, tạo bài và job riêng trên `writepath_test`, rồi xuất từng dòng JSON có thời điểm, mã bài, ID phiên bản, SHA‑256 văn bản và các mốc đo. Mỗi lần chạy gửi tối đa hai lần gọi Gemini cho một bài, tương ứng hai giai đoạn. Khi gặp lỗi xác thực, quyền, model hoặc HTTP 429, script dừng gửi các bài tiếp theo.

## TC-BAND · Đang chờ điểm độc lập

Đã kiểm tra lại phiếu chấm và `writepath_test` ngày 06/12/2026. Cả sáu bản nộp đều khớp mã đề, phiên bản văn bản và kết quả Gemini của lần đo. Phiếu chấm còn trống và sáu bản nộp chưa có yêu cầu chấm của giảng viên trong DB kiểm thử. Mẫu ghép đủ điều kiện hiện là **0/4 bài Task 1** và **0/2 bài Task 2**, tương đương **0/24 cặp điểm tiêu chí**. MAE và tỷ lệ lệch không quá 0,5 band chưa tính được. [Phiếu chấm độc lập có ID từng bản nộp](TC_BAND_PHIEU_CHAM.md)

| Task | Tiêu chí | Số cặp hợp lệ theo từng tiêu chí | MAE | Tỷ lệ lệch tối đa 0,5 band |
| --- | --- | --- | --- | --- |
| Task 1 | TA, CC, LR, GRA | 0/4 ở cả bốn tiêu chí | Chưa có cặp điểm | Chưa có cặp điểm |
| Task 2 | TR, CC, LR, GRA | 0/2 ở cả bốn tiêu chí | Chưa có cặp điểm | Chưa có cặp điểm |

Sáu bài này là tập chạy thử có nội dung minh họa, với điểm tập trung ở vùng cao. Mốc ít nhất 30 bài trong kế hoạch nghiệm thu vẫn cần các bài có điểm độc lập và độ khó đa dạng. [Kế hoạch nghiệm thu](../KIEM_THU.md#điều-kiện-còn-thiếu-cho-nghiệm-thu-bên-ngoài-ở-mốc-26112026)

| Mã bài | TA / TR của Gemini | CC | LR | GRA |
| --- | ---: | ---: | ---: | ---: |
| T1-LINE | 9 | 9 | 9 | 9 |
| T2-OP | 8 | 8 | 8 | 8 |
| T1-TABLE | 9 | 9 | 9 | 9 |
| T2-AD | 8 | 8 | 7,5 | 8 |
| T1-MAP | 9 | 9 | 8,5 | 9 |
| T1-PROC | 8 | 8,5 | 8 | 8,5 |

Khi có điểm giảng viên, ghép theo **mã bài và ID bản nộp** rồi tính riêng Task 1 và Task 2. Kiểm đủ bốn điểm, đúng tên tiêu chí và miền 0–9 theo bước 0,5. Nếu một bài thiếu điểm hoặc khác phiên bản, ghi rõ lý do. Với mỗi tiêu chí, lấy trung bình `|điểm AI − điểm giảng viên|` để tính MAE và chia số cặp lệch tối đa 0,5 cho tổng số cặp hợp lệ. Ô thiếu điểm được loại khỏi mẫu số và báo số cặp của từng tiêu chí trước khi diễn giải.
