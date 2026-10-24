# Design pattern — phản biện độc lập

Baseline 901705740922ae06aa38041902f5eaeadcae2178. Đã đọc `patterns.js` toàn bộ 10 lessons/20 concepts/30 câu hỏi và `patterns-project.js` 3 cases/9 câu case; gồm comparison, workflow, tradeoff và deep answer. Các field case kế thừa Kafka/Database đã đọc ở hai môn trước.

Chốt với verifier: chưa thấy lỗi bản chất cần patch.

Các điểm đã phản biện:

- `boundary-hold` và `concurrency`: local transaction theo invariant, hold không kéo dài row lock; mọi flow conflict cần cùng protocol, idempotency không thay control hai operation khác nhau.
- `idempotency-inbox` và `outbox`: marker cùng local DB tx; Redis NX không atomic với DB; Outbox không tự exactly-once hoặc đảm bảo order chỉ vì cùng key. Nguồn chính: https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html ; https://microservices.io/patterns/communication-style/idempotent-consumer.html .
- `retry-resilience`: timeout khác thất bại chắc chắn, retry budget nhiều tầng và retry topic phá thứ tự đã nêu; DLT không là hoàn tất nghiệp vụ.
- `saga`: compensation là operation mới, có thể thất bại, không cần luôn ngược thứ tự; Saga không có isolation như global ACID. Nguồn: https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction .
- `cache-policy`, `stampede`: Redis thuần không tự write-through MySQL, write-behind cần độ bền task; soft TTL cần value còn và hard deadline.
- `lease-fencing`: random release token khác fencing, nơi ghi phải kiểm; holdId/version không được gọi tương đương mọi fencing protocol.
- `cqrs`: không bắt buộc hai DB/Kafka/Event Sourcing; Outbox không tự event store và replay còn bị retention. Nguồn: https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs .

Đã đọc attachment dự án gốc do root cung cấp: actual loyalty, booking và số đo search khớp; payment còn proposal. Không đề xuất patch, không còn tranh chấp mở.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| pattern-boundary-hold | Hold không là row lock kéo dài; finalize/recovery phải kiểm tra owner, deadline và trạng thái hiện tại. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-concurrency | Conditional update kiểm affected rows; version/lock cần mọi writer, không tự bảo vệ invariant nhiều resource. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-idempotency-inbox | Inbox marker cùng transaction DB với hiệu ứng; Redis NX trước DB có thể mất việc; eventId khác business key. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-outbox | Outbox chung transaction bảo vệ intent, không khử duplicate; relay/key/partition/retry đều ảnh hưởng thứ tự. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-retry-resilience | Timeout không thất bại chắc; retry budget nhiều tầng; DLT không completed và breaker không thay timeout. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-saga | Saga không có global isolation; compensation mới có thể thất bại và không luôn chạy ngược thứ tự. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-cache-policy | Redis thuần không tự write-through tới MySQL; write-behind cần độ bền và contract báo thành công. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-stampede | Soft TTL cần giữ value tới hard deadline; jitter không tự giải hot key và không trả stale vô hạn. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-lease-fencing | Fencing cần nơi ghi kiểm token có thứ tự; holdId/version không tương đương mọi fencing protocol. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| pattern-cqrs | CQRS không bắt buộc Kafka, hai DB hay Event Sourcing; Outbox có cleanup không tự là event store đủ để rebuild. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
