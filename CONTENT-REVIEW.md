# Tự duyệt nội dung

## Ba tiêu chí áp dụng

| Phần | Dễ hiểu và gọn từng ý | Đúng bản chất | Phạm vi Middle/Middle+ |
| --- | --- | --- | --- |
| Redis | Bắt đầu key/value và kiểu dữ liệu, sau đó TTL/cache rồi concurrency/HA; ví dụ member, xe, session | TTL khác eviction; command atomic khác chuỗi lệnh; MULTI/Lua không rollback kiểu SQL; lease không tự dừng holder; replication có lag | Lệnh và failure thường gặp là cốt lõi; fencing/Cluster là phần giải thích lựa chọn, không yêu cầu chứng minh thuật toán |
| Database | Schema → SQL → transaction/isolation/lock → index/plan → batch/scale/operations | RR không tự chống double booking; snapshot khác locking read; key trong EXPLAIN chưa chứng minh nhanh; chunk khác transaction; replica khác backup | Không ép nhớ thuật toán page/undo nội bộ hoặc mọi tham số DBA; có conditional update, plan và failure để bảo vệ thiết kế |
| Design pattern | Mỗi mục đi từ vấn đề rồi cơ chế, ví dụ và bảng lựa chọn | Outbox không loại duplicate; Inbox phải gắn hiệu ứng; Saga không rollback từ xa; cache không atomic với DB; fencing cần nơi ghi kiểm tra | Tập trung DB/Kafka/Redis, có phương án đơn giản hơn và điều kiện không nên dùng; chưa thêm GoF/Event Sourcing chi tiết |

## Những chỗ đã sửa khi rà

- Primary key: tối đa một primary key được khai báo, không nói mọi bảng bắt buộc đã khai báo một khóa.
- InnoDB: khi có primary key, nó được dùng cho clustered index; secondary index không phải bản sao toàn bộ bảng.
- Bổ sung List/FIFO và giới hạn POP mất việc, tránh chỉ học String/Hash/Set rồi tưởng đã đủ kiểu dữ liệu phổ biến.
- Giải thích NULL, COUNT(*)/COUNT(cột), JOIN nhân hàng bằng SQL nhỏ; không dùng DISTINCT che lỗi.
- Định nghĩa invariant và stale trước khi dùng nhiều lần.
- Source links theo môn và prefix group riêng, tránh trỏ nhầm tài liệu Kafka cho Redis/DB.
- Phiên bản học khác phiên bản production; không bịa token format, batch runtime, pool, retry count hoặc topology.
- Case actual vẫn phân biệt chi tiết đã cung cấp với điểm cần đối chiếu code; payment/CQRS/cache mở rộng không biến thành kinh nghiệm đã triển khai.

## Kiểm tra hoàn tất

- Dữ liệu: 48 bài, 118 khái niệm, 138 câu kiến thức, 12 case / 45 câu dự án tính cả Kafka.
- Môn mới: Redis 13/39, Database 13/39, Design pattern 10/30; 8 case / 24 câu dự án mới.
- Kiểm tra JS syntax, ID duy nhất, trường bắt buộc và source reference bằng Node.
- Kiểm tra tương tác qua DOM: giữ các chức năng cũ và mở rộng theo môn, không thêm sidebar/textarea.
- Giới hạn: chưa có kiểm tra trực quan browser hoặc kiểm chứng config/code production của dự án; dữ liệu production chỉ dựa trên mô tả người học.
