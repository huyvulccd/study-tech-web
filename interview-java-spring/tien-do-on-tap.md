# Tiến độ ôn phỏng vấn middle

Ghi chú chi tiết các câu đã hỏi: [on-tap-middle-spring.md](./on-tap-middle-spring.md).

Bộ [32 câu RESTful/Web MVC](./restful-api-web-mvc-intern-fresher.md) là tài liệu cho mentee (intern/fresher), không phải lộ trình ôn của bạn.

## Đã hỏi

| Buổi | Câu | Chủ đề | Loại | Cấp độ | Kết quả |
|---|---|---|---|---|---|
| 29/11/2026 | 1 | REST, RESTful, JSON | Khái niệm | Nền tảng | Mơ hồ |
| 29/11/2026 | 2 | Safe và idempotent | Khái niệm | Nền tảng | Nhầm khái niệm |
| 29/11/2026 | 3 | Hai người cùng sửa một bản ghi | Thiết kế | Middle | Nắm cơ chế, thiếu tiêu chí chọn |
| 29/11/2026 | 4 | Self-invocation, checked exception | Cơ chế | Middle | Hổng self-invocation; rollback ✅ |
| 29/11/2026 | 5 | `REQUIRED` và rollback-only | Cơ chế + Thiết kế | Middle | Hổng cơ chế; thiết kế tốt |
| 29/11/2026 | 6 | N+1 query | Hiệu năng | Middle | Nhận diện ✅; cách sửa và phân trang còn hổng |
| 30/11/2026 | 7 | Tắt open-in-view, `LazyInitializationException` | Cơ chế | Middle | Chưa biết → đã học; câu kiểm tra ✅ |
| 01/12/2026 | 8 | JDK proxy và CGLIB, inject theo class | Cơ chế | Middle | Ý 1 ✅; ý 2 chưa biết; ý 3 đúng kết luận, thiếu lý do |
| 01/12/2026 | 9 | Race condition, volatile, lock nhiều instance | Cơ chế + Thiết kế | Middle | Ý 1, 3 ✅; chưa biết đánh đổi synchronized/Atomic; nhầm “nhiều shard → distributed lock” |
| 06/12/2026 | 10 | N+1 + Pageable với JOIN FETCH collection | Hiệu năng | Middle | Ý 1 ✅ (đọc hết vào RAM → OOM; chưa nêu cảnh báo HHH90003004); cách batch fetch ✅; tưởng @EntityGraph sửa được → sai, EntityGraph cũng là fetch join → đã dạy cách 2 bước |
| 06/12/2026 | 11 | REQUIRES_NEW cạn pool, readOnly | Cơ chế | Middle | Ý 1: biết cần 20 connection, chưa gọi được là deadlock ở pool (timeout 30s); cách “chung transaction” ✅ nhưng chưa nêu đánh đổi; “nâng pool” thiếu công thức. Ý 2: đúng bỏ dirty checking, nhầm “Spring” với Hibernate; chưa biết setReadOnly làm MySQL từ chối UPDATE |
| 06/12/2026 | 13+14 | String pool, pass-by-value, Integer cache | Cơ chế | Middle | (1)(2)(3) ✅ nhưng giải thích (3) sai cơ chế (nghĩ là tra pool lúc chạy, thực ra compiler gộp hằng số); (4) sai: nghĩ nối với biến vẫn vào pool; (5) bỏ sót; (6)(7)(8) ✅; swap ✅ (nên nói “truyền tham trị bản sao địa chỉ”, không phải “vì là reference”) |
| 06/12/2026 | 15+16 | Stack/ArrayDeque, kiểm tra ngoặc, LinkedList chèn giữa (code review) | Code + Khái niệm | Middle | Ý 1 ✅ (thiếu: Stack lộ method Vector phá LIFO); ý 2 không viết code, O(n) ✅, viết O(2n) (chưa bỏ hằng số); ý 3 hiểu đúng “tìm vị trí mới là O(n)” nhưng tính sai: get(i) trong vòng lặp → O(n³); ListIterator vẫn O(n²), cách đúng là sort O(n log n) hoặc ORDER BY. Góp ý: câu hỏi phải có ngữ cảnh code/tình huống |
| 06/12/2026 | 17 | FOR UPDATE không index; optimistic cho form sửa giá | Thiết kế + Cơ chế | Middle | Ý 1 ✅ (khóa hàng bị quét → nghẽn, timeout; sửa bằng index) — thiếu: nên là UNIQUE index (chỉ khóa 1 bản ghi, không gap), lỗi 1205 sau 50s, kiểm bằng EXPLAIN. Ý 2 ✅ chọn optimistic + 409 — thiếu minh họa @Version và điểm then chốt: version phải đi theo form về client và so khi lưu |
| 06/12/2026 | 18 | Index: DATE() trên cột, thứ tự cột, đọc EXPLAIN | Hiệu năng | Middle | Ý 1 ✅ (ngắn); ý 2 đúng hướng nhưng không viết điều kiện (BETWEEN có bẫy, nên >= và <), không nói thứ tự cột cụ thể (status, pickup_time); functional index ✅ là phương án phụ; ý 3: nhầm type index là tốt (phải là range), nhầm Using index (query không covering), thiếu “không còn Using filesort” |
| 06/12/2026 | 19 | Kafka lag + rebalance lặp do poll quá max.poll.interval | Vận hành + Cơ chế | Middle | Ý 1 đúng cơ chế; không tính được vì dữ kiện nằm rải (500 ở mớm kiến thức, 3s ở đề) — lỗi cách ra đề; ý 2: đề không nêu cơ chế chống trùng, người học đáp event_id (hợp lệ chung), cơ chế thật của dự án là unique (member_id, period, point_id) — cần nhớ khi kể dự án; ý 3 chưa biết (max.poll.records, công thức, thêm consumer quá số partition thì ngồi không). Hổng: concurrency trong Spring Kafka = số KafkaConsumer trong 1 JVM |
| 06/12/2026 | 20 | Dual write, Outbox gửi trùng, 2 poller | Thiết kế + Cơ chế | Middle | Ý 1 ✅ cả hai kịch bản (mất workload, message ma); ý 2: biết gửi lại ✅ nhưng sai: tưởng enable.idempotence chặn được (chỉ trong 1 phiên producer); ý 3 đúng hướng “lock” nhưng chưa nêu FOR UPDATE SKIP LOCKED / claim, chưa nói lock chỉ giữ trong transaction |
| 09/12/2026 | C1 | Batch 80 thread, HikariCP 20 connection, nuốt InterruptedException | Cơ chế + Vận hành | Middle | Công thức core × (1 + W/C) ✅, đặt số thread ≤ pool ✅; sai trạng thái: thread chờ connection là TIMED_WAITING (nói RUNNABLE), queue rỗng ở take() là WAITING (nói NEW); shutdownNow chưa ra nguyên nhân (catch nuốt cờ + while(true) không lối thoát) → đã dạy: khôi phục cờ + return, poll(timeout)/poison pill |
| 09/12/2026 | C2 | wait/notify, `if` thay `while`, sleep trong synchronized | Cơ chế | Middle | A3 BLOCKED ✅; nhầm A1 (trong wait() → WAITING, đã nhả monitor) và B (sleep → TIMED_WAITING, vẫn giữ monitor); thấy hậu quả 2 khách 1 xe ✅ nhưng sửa sai hướng (thêm sync) → đúng là đổi if thành while; tưởng sleep mất monitor → ngược lại, sleep giữ lock nên chặn cả hệ thống |

**Điểm yếu chung:** cơ chế bên trong Spring (proxy, transaction) và công cụ cụ thể của Hibernate. Hay kết bằng “tùy tính năng” mà không nêu tiêu chí. Đi làm ít dùng JPA (30/11): hiểu cơ chế nhanh nhưng chưa quen code `@EntityGraph`, batch fetch.

**Cần hỏi người học:** công ty truy cập DB bằng gì (MyBatis, JDBC, jOOQ…) để chọn câu sát CV.

## Phỏng vấn thật 08/12/2026

Nhà tuyển dụng hỏi mỗi chủ đề 3 câu: SQL tuning, Gateway, đa luồng, Collection, Microservices + pattern, JWT/authentication, Bean lifecycle. Bộ ôn 21 câu dự đoán nằm ở [on-tap-7-chu-de-08-12.md](./on-tap-7-chu-de-08-12.md). Câu thật đã ghi vào bảng cuối file đó; đa luồng là phần không trả lời được. Trang ôn HTML 8 chủ đề của buổi này đã được tách vào các trang theo công nghệ (12/12, xem danh sách bên dưới). Phần Car Sharing của mục Authenticator (nay ở trang JWT, mục 10) còn chỗ `[điền]`.

## Kế hoạch 5 ngày sau phỏng vấn 08/12 (chốt 09/12/2026)

Sau 2 buổi phỏng vấn, người học thấy nhà tuyển dụng kỳ vọng concurrency/parallelism. Ôn đủ mọi chủ đề nhưng nhấn mạnh **concurrency** và **JPA + SQL**. Mỗi ngày 2–3 giờ, tổng khoảng 13,5 giờ. Mỗi ngày: 15 phút quiz bài hôm trước → học → 20 phút nói to bài 2 phút + câu tự kiểm.

Chiến lược trả lời (mentor góp ý, đã chỉnh): họ hỏi thread thì **trả lời thread trước**, rồi mới nối "trong dự án em gặp vấn đề này ở tầng Kafka". Không nói "em mạnh Kafka hơn thread", và không nói quá số năm làm Kafka.

Trang ôn: [on-tap-concurrency/index.html](./on-tap-concurrency/index.html) (10 mục, 63 flashcard, quiz, phần cầu nối Kafka ↔ thread, 5 bài code).

Từ 12/12/2026, mọi bài ôn nằm trong 8 trang theo công nghệ (bài nói, flashcard, quiz). Trang 08-12 và hai tab 1/12, 2/12 của `on-tap.html` đã được tách vào đây; `on-tap.html` giờ chỉ còn danh sách các trang (trang chủ → “Trang ôn phỏng vấn →”):
- [on-tap-java-core/](./on-tap-java-core/index.html): câu 12–16 (OOP, bộ nhớ, tham trị, Stack/Queue, Linked list) + Collection.
- [on-tap-concurrency/](./on-tap-concurrency/index.html): như cũ + câu 9 và 2 thẻ đa luồng của trang 08-12.
- [on-tap-spring/](./on-tap-spring/index.html): Bean và lifecycle + câu 8 (proxy).
- [on-tap-jpa/](./on-tap-jpa/index.html): như cũ + câu 10, 11.
- [on-tap-sql/](./on-tap-sql/index.html): mục 1 là “6 nhóm tối ưu SQL” của trang 08-12, sau đó 9 mục cũ.
- [on-tap-jwt/](./on-tap-jwt/index.html): có đáp án câu 21; mục 10 là Authenticator dự án.
- [on-tap-microservices/](./on-tap-microservices/index.html): API Gateway + Microservices và các pattern.
- [on-tap-redis-kafka/](./on-tap-redis-kafka/index.html): K1–K6, R1–R8.

| Ngày | Giờ | Nội dung | Trạng thái |
|---|---|---|---|
| T4 9/12 | 2,5h | Concurrency nền tảng: race condition, JMM, volatile/synchronized/Atomic, Lock, deadlock, ConcurrentHashMap, BlockingQueue, CountDownLatch, Semaphore (trang concurrency mục 1, 2, 5) | Dở: xong mục 1 (câu C1, C2); chưa học mục 2, 5 → học bù |
| T5 10/12 | 2,5h | ThreadPoolExecutor, @Async, CompletableFuture, ForkJoin/parallel stream, virtual threads; code bài 2, 5 (mục 3, 4, 6, 7, 10) | |
| T6 11/12 | 2,5h | SQL: EXPLAIN, index, keyset; isolation, MVCC, gap lock, FOR UPDATE, optimistic/pessimistic, HikariCP (trang 08-12 mục SQL + web MySQL) | |
| T7 12/12 | 3h | JPA: persistence context, N+1, phân trang, OSIV; transaction (câu 4, 5, 8, 11); cầu nối Kafka ↔ thread (mục 8, 9) | |
| CN 13/12 | 3h | Code bài 1, 3, 4; các chủ đề còn lại (quiz trang 08-12); phỏng vấn thử 45 phút | |

## Câu đang hỏi dở — bắt đầu từ đây

**10/12: đang theo kế hoạch 5 ngày ở trên.** Học tiếp từ **mục 2 trang concurrency** (race condition, JMM, volatile, synchronized/Atomic/Lock, deadlock), rồi mục 5. Cách học: mớm kiến thức → 1 câu có code/tình huống, đủ dữ kiện → chấm + câu trả lời mẫu → dừng chờ hỏi thêm. Phần Redis/Kafka 1:1 bên dưới tạm gác.

**06/12 tối: người học xin học 1:1 sâu Redis + Kafka** (câu 21 JWT tạm gác, quay lại sau). Mỗi bài: dạy một khối → 2–3 câu kiểm tra có ngữ cảnh, đủ dữ kiện trong đề → chấm → dừng chờ hỏi thêm.

| Bài | Nội dung | Trạng thái |
|---|---|---|
| K1 | Log lưu trên đĩa (segment, index, retention) · replication, ISR, high watermark · acks + min.insync.replicas · unclean election · KRaft | Đang học |
| K2 | Producer: batching (linger.ms, batch.size), partitioner & key, retry, idempotence, thứ tự với max.in.flight | |
| K3 | Consumer group: poll loop, heartbeat, rebalance (eager / cooperative / giao thức mới Kafka 4.0), static membership | |
| K4 | Offset & commit, at-least/at-most/exactly-once, transaction Kafka, idempotent consumer | |
| K5 | Spring Kafka: container, concurrency, AckMode, DefaultErrorHandler, retry topic & DLT | |
| K6 | Vận hành: lag, hot partition, chọn số partition, compaction, replay | |
| R1 | Redis single-thread event loop, kiểu dữ liệu & encoding, độ phức tạp lệnh | |
| R2 | TTL & cách xóa key hết hạn, eviction (maxmemory-policy) | |
| R3 | Bền dữ liệu: RDB, AOF, fsync | |
| R4 | Replication, Sentinel, Cluster (hash slot, MOVED/ASK) | |
| R5 | Cache patterns: cache-aside, stampede, penetration, avalanche, nhất quán với DB | |
| R6 | Distributed lock: SET NX PX, token, Lua unlock, fencing, tranh luận Redlock | |
| R7 | Pub/Sub vs Streams, consumer group của Streams | |
| R8 | Hiệu năng: big key, hot key, SCAN, pipeline, slowlog | |

**Câu 21 (JWT mất điện thoại: access token còn hạn, chặn ngay, refresh token rotation)** · `Bảo mật + Thiết kế` · `Middle` — hỏi 06/12; người học quên chủ đề, đang đọc web trước khi trả lời (Keycloak › ba loại token, JWT & kiểm tra token, Session/refresh/logout/thu hồi; Redis › Session đăng nhập, câu redis-jwt-revoke).

**Tiếp theo:** phần còn lại của khối CN (JWT/Keycloak, cache, LB/K8s, kể dự án, mock 45 phút). Chỉ hỏi khi người học bảo “tiếp”.

## Lịch ôn trước khi rải CV (chốt 01/12/2026)

Rải CV tuần 07/12. Ôn **rộng**: mỗi chủ đề phần kiến thức nền gọn (mức Middle) rồi 2–3 câu hay gặp, nhận xét ngắn rồi chuyển. Chủ đề chưa có trên web thì dạy trong chat. Tiếng Anh tạm dừng tuần này.

| Ngày | Chủ đề | Trạng thái |
|---|---|---|
| T3 1/12 | Proxy & `@Transactional` (câu 8), N+1, race condition, volatile, transaction | Đã hỏi câu 8, 9; câu 10, 11 chưa hỏi |
| T4 2/12 | OOP, Heap/Stack, String pool, tham chiếu, DSA Stack/Queue/Linked list | Chưa hỏi (câu 12–16 nay ở trang on-tap-java-core) |
| T5 3/12 | Index, partition, optimistic/pessimistic lock, Redis lock, scaling DB (replica, sharding) | Chưa hỏi |
| T6 4/12 | Kafka (kiến trúc, partition, lag, broker, acks, DLQ, hot partition), Saga & Outbox | Chưa hỏi |
| T7 5/12 | JWT/Keycloak/Session, Caching, Load balancer, Docker Compose, K8s, ELK, Cloudinary, gRPC | Chưa hỏi |
| CN 6/12 | Kể dự án theo CV + phỏng vấn thử tổng hợp 45 phút | |

**Đổi lịch (04/12):** người học chưa phỏng vấn thử được từ T4; chỉ rảnh **tối T7 5/12** và **CN 6/12**. Dồn lại như sau, mỗi chủ đề 1–2 câu cốt lõi, có mớm kiến thức trước, nhận xét ngắn rồi chuyển:

| Buổi | Nội dung |
|---|---|
| Tối T7 5/12 | Câu 10 (N+1 + Pageable) → câu 11 (readOnly / REQUIRES_NEW) → Java core 2 câu (pass-by-value + String pool, ArrayDeque/LinkedList) → lock & index 2 câu (FOR UPDATE khóa gì, optimistic vs pessimistic) → Kafka + Outbox 2 câu (consumer lag/rebalance, Outbox phát trùng) |
| CN 6/12 sáng/chiều | JWT/Keycloak/Session, caching, LB/K8s mỗi chủ đề 1 câu → kể 4 case thật (loyalty, đặt xe, tìm member, CSV) theo bản đã sửa trên web |
| CN 6/12 tối | Phỏng vấn thử tổng hợp 45 phút, không mớm trước; chấm và ghi điểm yếu cần ôn trong tuần rải CV |

6 câu về case dự án: người học đã trả lời 02/12, đã áp dụng vào web.

## Chủ đề dự kiến tiếp theo (lộ trình đào sâu, sau khi rải CV)

Thứ tự gợi ý, ưu tiên các câu hay gặp ở phỏng vấn middle và các điểm còn yếu:

1. ~~Open-in-view, `LazyInitializationException`~~ (câu 7, xong); `@Transactional(readOnly = true)` làm gì thật sự
2. Spring AOP proxy: JDK dynamic proxy và CGLIB (câu 8, đang hỏi)
3. Bean scope, singleton và thread safety; circular dependency
4. Connection pool (HikariCP): cấu hình, dấu hiệu cạn pool, liên hệ với `REQUIRES_NEW`
5. Isolation level: READ COMMITTED và REPEATABLE READ (PostgreSQL và MySQL khác nhau thế nào)
6. Index và tối ưu truy vấn: `EXPLAIN`, composite index, khi nào index không được dùng
7. Spring Security và JWT: filter chain, refresh token, thu hồi token
8. Cache (`@Cacheable`, Redis): cache invalidation, cache stampede
9. Tình huống: API chậm trên production, chẩn đoán theo trình tự nào

## Cách tiếp tục

Bộ ôn nằm trong repo public `huyvulccd/study-tech-web` (tên cũ `study-tech`), thư mục `interview-java-spring/` (trên máy: `D:\life-os\study-tech\interview-java-spring`). Xem trên điện thoại không cần đăng nhập: https://github.com/huyvulccd/study-tech-web/tree/main/interview-java-spring. Các file .md không nằm trong website. Riêng 8 trang ôn `on-tap-*/` được `scripts/prepare-static.cjs` copy lên Pages, ví dụ https://huyvulccd.github.io/study-tech-web/on-tap-concurrency/ (thay tên thư mục cho trang khác).

Mở Claude Code ở `D:\life-os` và nói: **“tiếp tục ôn phỏng vấn”**. Claude sẽ đọc file này và hỏi tiếp từ câu đang dở.
