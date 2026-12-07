# Bằng chứng kiểm thử điểm mô phỏng WritePath

TC-MOCK chạy ngày 07/12/2026 trên MySQL cục bộ, cơ sở dữ liệu `writepath_test`. Tất cả bài viết thuộc tài khoản kiểm thử. Kết quả Gemini được đọc từ lần chạy TC-LAT ngày 06/12/2026. Điểm, nhận xét và gợi ý mô phỏng do AI tạo để kiểm thử chức năng, được công bố bằng tài khoản **Giảng viên kiểm thử – MÔ PHỎNG**. Mỗi nhận xét hiển thị nhãn **DỮ LIỆU MÔ PHỎNG**. [Biên bản TC-LAT và TC-BAND](TC_LAT_TC_BAND_GEMINI.md)

## Kết quả kiểm thử

- 6/6 yêu cầu đi qua luồng gửi bằng lượt lẻ demo, nhận chấm, lưu nháp, công bố rồi tra cứu bằng chính tài khoản đã nộp. Người học chỉ thấy kết quả sau khi công bố.
- 6/6 yêu cầu giữ đúng ID bản nộp TC-LAT, mỗi yêu cầu có một bút toán trừ lượt lẻ và số lượt khóa giữ nguyên.
- 6/6 bản hiển thị đủ bốn điểm, số phiên bản và nhãn mô phỏng trên Edge. API Tiến độ trả về cả hai nguồn điểm với đúng ID phiên bản tương ứng. Nhãn nguồn mặc định «Giảng viên» chỉ vai trò trong ứng dụng. Tên tài khoản và nhận xét trong chi tiết cho biết đây là dữ liệu mô phỏng.
- Đọc lại 6 kết quả Gemini đã lưu và 6 phản hồi mô phỏng đã công bố để xuất 24 dòng tiêu chí. CSV ghi mã đề, mã bản nộp và hàm băm nội dung, nguồn điểm, mã job, mã yêu cầu, thời điểm công bố, điểm và dẫn chứng. [Dữ liệu CSV](TC_MOCK_DIEM_MO_PHONG_L3.csv)

| Mã mẫu | Task | ID bản nộp gốc | ID yêu cầu chấm | Giờ công bố (UTC+7) |
| --- | --- | --- | --- | --- |
| T1-LINE | Task 1 | d84053c3-ced2-434a-beaa-12d6507f2b6a | cmxd3bnre0009vp84cr75dvd5 | 16:51:10 |
| T1-TABLE | Task 1 | a2854aa0-eb31-41d8-b5b7-781b91673989 | cmxd3bzcs0009vp5cw3z8ooe4 | 16:51:25 |
| T1-MAP | Task 1 | e6bcc56d-50e3-4a27-ad36-be3e0ef63af2 | cmxd3bzlr000nvp5cs249b4dr | 16:51:25 |
| T1-PROC | Task 1 | b366888f-2d89-4dd4-99a3-37eb4f68d84e | cmxd3bzw20011vp5cckod1s45 | 16:51:26 |
| T2-OP | Task 2 | fec1cfbc-c5b8-4f1b-9d2c-a67d72a62ba1 | cmxd3c03n001fvp5cusd1lbvb | 16:51:26 |
| T2-AD | Task 2 | 446f43b1-c67b-49fe-a805-7f752e1dd152 | cmxd3c0bq001tvp5cxqz9rmac | 16:51:26 |

## Trạng thái đánh giá học thuật

TC-BAND vẫn **Chờ điểm độc lập**. Số bài có điểm từ giảng viên chuyên môn là **0/6**, tương ứng **0/24 cặp điểm tiêu chí**. Cột chênh lệch trong CSV minh họa phép tính giữa hai nguồn dữ liệu của ca chức năng. MAE và tỷ lệ lệch trong 0,5 band cho nghiệm thu học thuật sẽ được tính khi có điểm độc lập. Mục tiêu M6 vẫn **Đạt một phần**. [Phiếu thu điểm đối chiếu TC-BAND](TC_BAND_PHIEU_CHAM.md)
