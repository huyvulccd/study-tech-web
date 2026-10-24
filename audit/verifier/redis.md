# Kiểm chứng Redis

Đã tự đọc trọn 13 lesson, 27 concept, 39 knowledge question, 2 case/6 case question của baseline `9017057`; đầy đủ field lý thuyết, quy tắc, ví dụ, workflow, tradeoff, câu hỏi và follow-up. IDs trong `coverage.json`.

## Đối chất

Agent A không thấy lỗi bản chất; tôi đồng ý sau lượt đọc độc lập. Các câu dễ sai đều có giới hạn đúng: command atomic khác workflow; Lua/EXEC không rollback runtime error; TTL khác eviction; token acquire khác fencing; WAIT không tạo strong consistency; SCAN không snapshot; XACK không xóa entry.

## Bằng chứng chính thức

- [EXPIRE](https://redis.io/docs/latest/commands/expire/), đoạn mở đầu và các thao tác tác động TTL: SET ghi đè làm mất TTL, HSET giữ TTL key. Source đã ghi riêng field TTL phụ thuộc phiên bản, không gán config cho dự án.
- [Transactions](https://redis.io/docs/latest/develop/using-commands/transactions/), `Errors inside a transaction`, `What about rollbacks?`: lỗi khi EXEC không đảo các lệnh đã chạy; WATCH là kiểm tra lạc quan. Đã đọc body qua [source chính thức của Redis Docs](https://raw.githubusercontent.com/redis/docs/main/content/develop/using-commands/transactions.md) vì bản HTML công cụ trích được thiếu nội dung chính. Nội dung bài khớp.
- [SCAN](https://redis.io/docs/latest/commands/scan/), `Scan guarantees`, `Number of elements returned`, `The COUNT option`: có lặp, không snapshot; cursor chưa 0 chưa hết; COUNT là gợi ý. Nội dung đúng.
- [WAIT](https://redis.io/docs/latest/commands/wait/), phần giới hạn replication: giảm nguy cơ mất ghi nhưng không biến hệ thành strong consistency. Nội dung đúng.
- [XACK](https://redis.io/docs/latest/commands/xack/), phần PEL: ack loại khỏi pending; không phải xóa record khỏi stream. Nội dung đúng.

Case session giữ actual dựa trên mô tả; cache xe/trạm giữ proposal. Token format, Redis version/topology/TTL/persistence chưa biết được nêu rõ, không điền giả định production.

Kết luận: không patch bắt buộc, không có unresolved finding. Không chạy Redis runtime và không nhận là đã chạy.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| redis-role-types | Redis có thể là dữ liệu gốc nếu thiết kế độ bền; Set/ZSet/List có hợp đồng khác và POP thuần có cửa sổ mất việc. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-ttl-atomic | SET ghi đè thông thường bỏ TTL, HSET giữ TTL key; atomic command khác durable workflow; timeout INCR không retry mù. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-cache-consistency | DB commit rồi invalidate vẫn có reader nạp bản cũ và lỗi xóa; cache key phải đủ scope. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-cache-overload | Jitter nhiều key không tự giải một hot key; negative cache phân biệt không có với DB lỗi; fallback có giới hạn. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-transaction-lua | Pipeline không atomic; EXEC/Lua runtime error không rollback; WATCH cần retry có hạn và Cluster slot phù hợp. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-locks | Lease hết không dừng holder; random release token khác fencing và storage phải thực sự kiểm tra. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-rate-limit | Fixed-window có burst ở biên; ZSet member riêng; token bucket vẫn cho burst; limiter outage theo hậu quả. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-session | JWT offline khác opaque lookup; refresh idle không được vượt absolute timeout; session eviction khác cache miss. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-durability-memory | RDB/AOF không zero-loss vô điều kiện; expiration khác eviction; noeviction vẫn có write errors và RSS overhead. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-replication-ha | Replication bất đồng bộ có lag/mất ghi; WAIT không strong consistency; Sentinel không shard. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-cluster | 16384 slots khác số node; hash tag cùng slot nhưng có thể dồn tải; hot key không tự tách khi thêm shard. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-performance | SCAN không snapshot/có lặp/COUNT là gợi ý; slowlog không đo network; single-thread không bao mọi thành phần. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| redis-messaging | PubSub at-most-once không replay; XACK không xóa entry; Streams cần pending recovery và durability/trim. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
