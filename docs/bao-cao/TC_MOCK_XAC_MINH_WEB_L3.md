# Xác minh điểm tham khảo trên WritePath

Kiểm thử thực hiện ngày 07/12/2026 bằng Microsoft Edge trên [giao diện WritePath cục bộ](http://localhost:5173). Cơ sở dữ liệu writepath_l3_review chứa bản sao của sáu bản nộp V1 trong TC-LAT, giữ nguyên mã phiên bản, nội dung, mã băm và điểm Gemini đã lưu. Phản hồi trước đó được lưu trong writepath_test. [Lượt TC-MOCK trước](TC_MOCK_BANG_CHUNG_L3.md)

## Luồng đã xác minh

- Học viên gửi từng V1 từ giao diện bằng lượt lẻ kiểm thử được cấp sẵn. Giảng viên kiểm thử nhận chấm, nhập bốn điểm, lưu nháp rồi công bố.
- Cả sáu bản nháp được ẩn với người học cho tới khi công bố. Sau khi công bố, Edge hiển thị đúng V1, đủ bốn điểm, nhận xét và nhãn “Điểm tham khảo do AI chấm” trong chi tiết phản hồi.
- Sáu yêu cầu đều ở trạng thái đã trả. Mỗi yêu cầu có đúng một bút toán trừ lượt trên cơ sở dữ liệu kiểm thử. API Tiến độ trả về điểm Gemini và điểm nhập qua vai trò giảng viên trên đúng ID phiên bản.
- CSV có 24 dòng tiêu chí đọc từ dữ liệu đã lưu. Band mỗi bài được tính bằng trung bình bốn tiêu chí, làm tròn đến 0,5 theo quy tắc WritePath. [CSV điểm tham khảo](TC_MOCK_DIEM_THAM_KHAO_L3.csv)

| Mã mẫu | ID bản nộp V1 | TA hoặc TR · CC · LR · GRA | Band | ID yêu cầu | Công bố UTC+7 |
| --- | --- | --- | ---: | --- | --- |
| T1-LINE | d84053c3-ced2-434a-beaa-12d6507f2b6a | 8 · 9 · 8 · 9 | 8,5 | cmxd49qjk0001vpv4bkogl90o | 17:17:42 |
| T1-TABLE | a2854aa0-eb31-41d8-b5b7-781b91673989 | 9 · 8 · 8 · 8 | 8,5 | cmxd49tgp0007vpv46shha5af | 17:17:45 |
| T1-MAP | e6bcc56d-50e3-4a27-ad36-be3e0ef63af2 | 8 · 8 · 7 · 8 | 8,0 | cmxd49vi8000dvpv4b7met9t9 | 17:17:47 |
| T1-PROC | b366888f-2d89-4dd4-99a3-37eb4f68d84e | 8 · 8 · 7 · 8 | 8,0 | cmxd49xph000jvpv4ov8z7rww | 17:17:51 |
| T2-OP | fec1cfbc-c5b8-4f1b-9d2c-a67d72a62ba1 | 8 · 8 · 8 · 9 | 8,5 | cmxd4a0ld000pvpv4j17i7ayv | 17:17:54 |
| T2-AD | 446f43b1-c67b-49fe-a805-7f752e1dd152 | 8 · 8 · 8 · 9 | 8,5 | cmxd4a2p8000vvpv40o9znp7s | 17:17:57 |

## Trạng thái TC-BAND

Lượt này xác minh chức năng từ gửi bài đến xem điểm đã công bố. TC-BAND vẫn **Chờ điểm độc lập** với 0/6 bài. M6 vẫn **Đạt một phần**. [Phiếu chấm độc lập](TC_BAND_PHIEU_CHAM.md)
