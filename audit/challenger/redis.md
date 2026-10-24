# Redis — phản biện độc lập

Baseline: 901705740922ae06aa38041902f5eaeadcae2178. Đã đọc toàn bộ `redis.js` (13 lessons, 27 concepts, 39 câu với đầy đủ deep answer) và `redis-project.js` (2 cases, 6 câu case).

Kết luận: chưa tìm thấy lỗi bản chất cần patch. Verifier đã đọc độc lập, kiểm nguồn và đồng ý clean qua message.

Các điểm dễ sai đã kiểm:

- `transaction-lua`: MULTI/EXEC và Lua không bị client khác chen vào nhưng không rollback thay đổi trước runtime error; pipeline thuần không atomic. Nguồn: https://redis.io/docs/latest/develop/using-commands/transactions/ (Errors inside a transaction; Redis does not support rollbacks).
- `cache-consistency`: writer commit rồi delete vẫn có reader race, TTL không thành strong consistency. Không có lời hứa sai rằng double-delete giải quyết tuyệt đối.
- `locks`: random release token khác fencing token; lease hết không dừng holder; failover có thể mất lock. Nguồn: https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/ ; https://redis.io/docs/latest/operate/oss_and_stack/management/replication/ .
- `replication-ha`: WAIT chỉ giảm rủi ro, không tạo strong consistency. Nguồn: https://redis.io/docs/latest/operate/oss_and_stack/management/replication/ (WAIT).
- `performance`: SCAN không snapshot, có duplicate, COUNT chỉ hint và cursor chưa 0 chưa kết thúc. Nguồn: https://redis.io/docs/latest/commands/scan/ (Scan guarantees; Number of elements returned at every SCAN call).
- `messaging`: Pub/Sub không lưu/replay, Streams cần pending/claim; XACK không mặc định xóa stream entry. Nguồn: https://redis.io/docs/latest/commands/xack/ .
- `session`, `durability-memory`: không đồng nhất JWT với Redis, không coi noeviction miễn lỗi, không coi replica thay backup.

Không đề xuất patch. Config/version/topology/token format dự án chưa được cung cấp được giữ đúng là chưa biết.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| redis-role-types | Redis có thể là primary data theo thiết kế; cache không quyết định booking; List POP có crash window. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-ttl-atomic | SET thông thường có thể bỏ TTL; INCR atomic không làm INCR+EXPIRE tự atomic hay retry idempotent. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-cache-consistency | DB commit rồi invalidate vẫn reader race và lỗi xóa; TTL không strong consistency. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-cache-overload | Jitter nhiều key khác single-flight một hot key; negative cache phải phân biệt không có và DB lỗi. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-transaction-lua | Pipeline thuần không atomic; EXEC/Lua runtime error không rollback mọi thay đổi trước đó. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-locks | Random token bảo vệ release, không fencing; lease hết không dừng holder, failover có thể mất lock. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-rate-limit | Fixed window burst ở biên; ZSET member phải riêng từng request; rate khác concurrency/fail policy. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-session | JWT không bắt buộc Redis, logout không tự hủy JWT offline; idle khác absolute timeout. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-durability-memory | RDB/AOF/replica không thay backup; noeviction có thể từ chối ghi; TTL không ngăn eviction sớm. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-replication-ha | Replication bất đồng bộ có lag/mất ghi; WAIT không tạo strong consistency; Sentinel không chia key thành shard. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-cluster | 16384 slot khác node/shard/replica; hash tag giúp cùng slot nhưng không tự chia hot key. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-performance | SCAN không là snapshot, có duplicate; COUNT chỉ là gợi ý, cursor chưa về 0 chưa kết thúc; slowlog không đo toàn request. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| redis-messaging | Pub/Sub không replay; Streams cần xử lý pending/claim, XACK không mặc định xóa entry hay atomic với DB. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
