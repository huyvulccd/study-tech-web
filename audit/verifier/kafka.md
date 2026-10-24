# Kiểm chứng Kafka

Baseline đọc: `9017057`. Đã tự đọc đầy đủ mọi field của 12 lesson, 45 concept, 30 knowledge question và 4 case/21 case question. IDs chi tiết ở `coverage.json` (tạo từ manifest sau khi hoàn tất lượt đọc).

## Đối chất và kết luận

Agent A gửi kết luận không có finding bản chất sau khi đọc trọn môn. Tôi đồng ý trong phạm vi đã ghi: Kafka 4.1 Java client, consumer group thông thường; ví dụ ISR giả sử ELR tắt. Không có patch bắt buộc và không mở rộng scope chỉ để thêm lỗi.

Các bẫy đã phản kiểm: all chờ toàn ISR chứ không đúng minISR; idempotence không khử hai lần send nghiệp vụ; assignment không bao quát manual assign/share groups; static membership không lập tức reassign khi quá max poll; read_committed không đưa DB/API vào Kafka transaction; payload 20 member không phải Kafka batch listener.

## Bằng chứng đã mở

- [Kafka 4.1 Producer configs](https://kafka.apache.org/41/configuration/producer-configs/), mục `acks`, `enable.idempotence`, `max.in.flight.requests.per.connection`: điều kiện acks all/retries dương/in-flight tối đa 5 và ConfigException khi bật rõ idempotence với config xung đột khớp nội dung.
- [Kafka 4.1 Consumer configs](https://kafka.apache.org/41/configuration/consumer-configs/), mục `group.protocol`, `heartbeat.interval.ms`, `max.poll.interval.ms`, `isolation.level`: mặc định classic; broker quản timeout ở consumer protocol; static member ngừng heartbeat rồi chờ session timeout; đọc transaction bị giữ ở LSO. Nội dung đã nêu đúng các điều kiện này.
- [Spring Kafka Non-Blocking Retries](https://docs.spring.io/spring-kafka/reference/retrytopic.html), phần đầu: không hỗ trợ Batch Listeners, không kết hợp Container Transactions. Nội dung đã phân biệt local DB transaction với container Kafka transaction, chưa bịa version/AckMode thực tế.

Case loyalty giữ nhãn actual theo mô tả đã cung cấp; 3 case mở rộng giữ proposal. Không có bằng chứng runtime production và không nhận đã chạy Kafka/runtime test. Kiểm chứng ở đây là đọc nội dung và đối chiếu tài liệu chính thức.

Unresolved: không có finding kiến thức chưa chốt; các config dự án chưa được cung cấp vẫn được ghi rõ là chưa biết trong source.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| architecture | Broker phục vụ dữ liệu khác controller/KRaft quản metadata; Kafka 4.x không cần ZooKeeper. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| partition-order | Cùng key chỉ giữ partition khi serialization/partitioner/số partition ổn định; log order khác side-effect order. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| replication | acks=all chờ toàn ISR, minISR là ngưỡng; ví dụ đã ghi giả sử ELR tắt. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| producer | Idempotence không khử hai lần send nghiệp vụ; điều kiện Java client 4.1 và timeout chưa rõ kết quả. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| consumer | Assignment một consumer/partition chỉ trong ordinary subscribe group; static member/max-poll và protocol có điều kiện. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| offset | Commit mốc tiếp theo theo dải hoàn tất liên tục; pause vẫn poll; consumer không thread-safe. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| delivery | Output+offset atomic chỉ trong Kafka; read_committed không kéo DB/API vào transaction. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| retention | Delete retention theo segment khác compaction; tombstone có hạn, replay không phục hồi record đã dọn. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| monitoring | Lag current-position khác committed metric; DLQ bền trước commit, chuyển topic có thể phá thứ tự. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| schema | Backward/forward theo reader mới/cũ; Avro default dùng lúc đọc, không tự cho bỏ field khi ghi. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| integration | Connect không mặc định mọi sink exactly-once; Streams là thư viện; outbox vẫn phát trùng. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| security | TLS/SASL-mTLS/ACL có trách nhiệm khác nhau; consumer cần quyền topic và group. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
