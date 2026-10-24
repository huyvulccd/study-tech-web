# Kafka — phản biện độc lập

Baseline: 901705740922ae06aa38041902f5eaeadcae2178. Đã đọc `kafka.js`, `kafka-lessons.js`, `kafka-project.js`: 12 lessons (mọi concept/rule/ví dụ/workflow/tradeoff), 30 câu hỏi đầy đủ answer/minimum/middle/deep, 4 cases và 21 câu hỏi case.

Kết luận: chưa tìm thấy lỗi bản chất cần patch trong phạm vi Kafka 4.1 Java API/consumer group thông thường. Verifier đã đọc độc lập và đồng ý clean qua message.

Các giả thuyết đã thử bác bỏ:

- `replication`, `kafka-acks`, `kafka-case-isr`: all chờ ISR chứ không chỉ đúng minISR; ví dụ đã nêu ELR tắt nên không đánh sai do bỏ qua ELR. Nguồn: https://kafka.apache.org/41/configuration/producer-configs/#acks ; https://kafka.apache.org/41/configuration/topic-configs/#min.insync.replicas .
- `kafka-idempotent-producer`: đã giới hạn đúng retry cùng lần gửi, không hứa khử hai send độc lập. Điều kiện all/retries/in-flight đúng 4.1. Nguồn: https://kafka.apache.org/41/configuration/producer-configs/#enable.idempotence .
- `consumer`, `kafka-rebalance`, `kafka-poll-timeout`: đã phân biệt group management, classic/consumer, static membership; không mở rộng quy tắc độc quyền partition sang manual assignment/share group. Nguồn: https://kafka.apache.org/41/configuration/consumer-configs/#group.protocol ; https://kafka.apache.org/41/configuration/consumer-configs/#max.poll.interval.ms .
- `delivery`, `kafka-transactions`: phạm vi Kafka-to-Kafka, offset cùng transaction và read_committed cả input khi cần đã rõ; không kéo guarantee qua DB/API. Nguồn: https://kafka.apache.org/41/configuration/consumer-configs/#isolation.level .
- Case `loyalty`: 20 member/payload phân biệt batch listener; RetryableTopic không batch/Kafka container tx nhưng local DB tx khác phạm vi. Nguồn: https://docs.spring.io/spring-kafka/reference/retrytopic.html (Non-Blocking Retries).
- Project giữ `actual` riêng loyalty và `proposal` cho ba phương án mở rộng; không bịa topic/key/config thực tế.

Không đề xuất patch. Unresolved: không có tranh chấp kỹ thuật đang mở; các production config chưa được cung cấp vẫn được tài liệu ghi đúng là chưa biết.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| architecture | Controller quorum quản metadata, khác replication log và không tự có đủ replica cho mọi topic. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| partition-order | Cùng key cần serializer/partitioner/số partition ổn định; log order không tự là business completion order. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| replication | RF khác ISR; all không chỉ đợi minISR; ví dụ nêu ELR tắt trước suy khả năng ghi. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| producer | Timeout có thể đã append; idempotence chỉ retry cùng send, không hai send nghiệp vụ độc lập. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| consumer | Quy tắc một consumer/partition chỉ group thông thường subscribe; poll và heartbeat khác nhau. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| offset | Current position không là completed; commit không vượt phần chưa xong, pause vẫn poll. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| delivery | DB marker và side effect cùng tx; Kafka exactly-once không tự bao DB/API; read_committed cả input khi cần. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| retention | Compaction nền không giữ đủ lịch sử; tombstone có thời hạn, replay không hồi sinh record đã dọn. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| monitoring | Lag metric fetch/commit không chứng minh worker hoàn tất; DLQ chuyển tiếp cần bền và có thể phá order. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| schema | Backward/forward có đúng reader/writer; Avro default phục vụ đọc thiếu field, không làm ghi optional tự động. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| integration | Connect guarantee phụ thuộc connector; outbox local DB tx không làm send Kafka atomic với DB. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| security | TLS khác SASL/mTLS và ACL; xác thực thành công không tự quyền topic/group. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
