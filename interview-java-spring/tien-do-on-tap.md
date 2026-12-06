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

**Điểm yếu chung:** cơ chế bên trong Spring (proxy, transaction) và công cụ cụ thể của Hibernate. Hay kết bằng “tùy tính năng” mà không nêu tiêu chí. Đi làm ít dùng JPA (30/11): hiểu cơ chế nhanh nhưng chưa quen code `@EntityGraph`, batch fetch.

**Cần hỏi người học:** công ty truy cập DB bằng gì (MyBatis, JDBC, jOOQ…) để chọn câu sát CV.

## Câu đang hỏi dở — bắt đầu từ đây

**Câu 13+14 (String pool, pass-by-value)** · `Cơ chế` · `Middle` — hỏi 06/12, chờ trả lời. Đề và đáp án: `on-tap.html` tab T4. Sau đó: ArrayDeque/LinkedList → lock & index 2 câu → Kafka + Outbox 2 câu.

## Lịch ôn trước khi rải CV (chốt 01/12/2026)

Rải CV tuần 07/12. Ôn **rộng**: mỗi chủ đề phần kiến thức nền gọn (mức Middle) rồi 2–3 câu hay gặp, nhận xét ngắn rồi chuyển. Chủ đề chưa có trên web thì dạy trong chat. Tiếng Anh tạm dừng tuần này.

| Ngày | Chủ đề | Trạng thái |
|---|---|---|
| T3 1/12 | Proxy & `@Transactional` (câu 8), N+1, race condition, volatile, transaction | Đã hỏi câu 8, 9; câu 10, 11 chưa hỏi |
| T4 2/12 | OOP, Heap/Stack, String pool, tham chiếu, DSA Stack/Queue/Linked list | Chưa hỏi (câu 12–16 có trên `on-tap.html`) |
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

Bộ ôn nằm trong repo public `huyvulccd/study-tech-web` (tên cũ `study-tech`), thư mục `interview-java-spring/` (trên máy: `D:\life-os\study-tech\interview-java-spring`). Xem trên điện thoại không cần đăng nhập: https://github.com/huyvulccd/study-tech-web/tree/main/interview-java-spring. Thư mục này không nằm trong website; `scripts/prepare-static.cjs` chỉ build `index.html`, CSS, JS và `content/*.js`.

Mở Claude Code ở `D:\life-os` và nói: **“tiếp tục ôn phỏng vấn”**. Claude sẽ đọc file này và hỏi tiếp từ câu đang dở.
