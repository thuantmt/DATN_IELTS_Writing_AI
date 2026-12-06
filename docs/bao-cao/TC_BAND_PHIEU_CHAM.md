# Phiếu chấm độc lập IELTS Academic Writing

Phiếu dành cho giảng viên chấm sáu bài thử của WritePath. Người điều phối gửi kèm đề gốc, hình và dữ liệu đối chiếu của Task 1, cùng văn bản bài nộp tương ứng. Chấm trước khi xem điểm hoặc góp ý AI. Các dòng trống dùng để nhập điểm.

Điền bốn điểm từ 0 đến 9 theo bước 0,5. Cột đầu dùng TA cho Task 1 hoặc TR cho Task 2. Dùng cùng hướng dẫn chấm cho các bài trong một Task. Nếu bài hoặc hình thiếu nguồn cần thiết, để trống điểm và ghi lý do.

| Mã bài | Task | Đề gốc | ID bản nộp WritePath | TA / TR | CC | LR | GRA | Mã người chấm | Ngày chấm | Ghi chú |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| T1-LINE | 1 | Library loans by format | `d84053c3-ced2-434a-beaa-12d6507f2b6a` | | | | | | | |
| T1-TABLE | 1 | Regional train services | `a2854aa0-eb31-41d8-b5b7-781b91673989` | | | | | | | |
| T1-MAP | 1 | The redevelopment of Station Square | `e6bcc56d-50e3-4a27-ad36-be3e0ef63af2` | | | | | | | |
| T1-PROC | 1 | Making paper from used notebooks | `b366888f-2d89-4dd4-99a3-37eb4f68d84e` | | | | | | | |
| T2-OP | 2 | Cooking lessons at school | `fec1cfbc-c5b8-4f1b-9d2c-a67d72a62ba1` | | | | | | | |
| T2-AD | 2 | Tickets on a phone | `446f43b1-c67b-49fe-a805-7f752e1dd152` | | | | | | | |

Giữ nguyên mã bài và ID bản nộp khi trả phiếu. Nếu nhận được văn bản đã sửa hoặc đề khác, ghi rõ trong cột Ghi chú để người điều phối xác minh trước khi ghép điểm.

### Nguồn để người điều phối chuẩn bị bài

| Mã bài | ID đề đã xuất bản trong WritePath | Văn bản bài nộp |
| --- | --- | --- |
| T1-LINE | `wp-library-loans-v1` | [Bài mẫu WritePath](../../frontend/src/features/practice/sampleAnswers.ts) |
| T1-TABLE | `wp-rail-services-v1` | [Bài mẫu WritePath](../../frontend/src/features/practice/sampleAnswers.ts) |
| T1-MAP | `wp-station-square-v1` | [Bài Map trong bộ chạy thử](../../backend/scripts/benchmark-writing.cjs) |
| T1-PROC | `wp-paper-cycle-v1` | [Bài Process trong bộ chạy thử](../../backend/scripts/benchmark-writing.cjs) |
| T2-OP | `wp-school-kitchen-v1` | [Bài mẫu WritePath](../../frontend/src/features/practice/sampleAnswers.ts) |
| T2-AD | `wp-digital-tickets-v1` | [Bài mẫu WritePath](../../frontend/src/features/practice/sampleAnswers.ts) |

Khi bổ sung bài, cấp mã mới cho mỗi văn bản. Lưu mã đề, phiên bản hoặc mã băm văn bản và thông tin người chấm đã ẩn danh. Nếu một bài có nhiều người chấm, giữ điểm riêng của từng người để có thể đối chiếu cách tổng hợp sau đó.
