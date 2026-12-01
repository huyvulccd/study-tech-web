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

**Điểm yếu chung:** cơ chế bên trong Spring (proxy, transaction) và công cụ cụ thể của Hibernate. Hay kết bằng “tùy tính năng” mà không nêu tiêu chí. Đi làm ít dùng JPA (30/11): hiểu cơ chế nhanh nhưng chưa quen code `@EntityGraph`, batch fetch.

**Cần hỏi người học:** công ty truy cập DB bằng gì (MyBatis, JDBC, jOOQ…) để chọn câu sát CV.

## Câu đang hỏi dở — bắt đầu từ đây

**Câu 10 (kiểm tra lại N+1 + phân trang, điểm hổng của câu 6)** · `Hiệu năng` · `Middle` — đã hỏi 01/12, chờ trả lời. Đã mớm lại kiến thức nền (JOIN FETCH, batch fetch, bẫy phân trang).

> `GET /orders?page=0&size=20` trả đơn kèm `items` (`@OneToMany` LAZY). Dev sửa N+1 bằng:
>
> ```java
> @Query("select o from Order o join fetch o.items")
> Page<Order> findAllWithItems(Pageable pageable);
> ```
>
> 1. Bảng có 200.000 đơn. Hibernate 6 làm gì với câu này, nguy hiểm ở đâu?
> 2. Nêu 2 cách sửa vẫn giữ phân trang đúng và không N+1.

Sau câu 10: sang lịch T4 (OOP, Heap/Stack, String pool, tham chiếu, DSA).

## Lịch ôn trước khi rải CV (chốt 01/12/2026)

Rải CV tuần 07/12. Ôn **rộng**: mỗi chủ đề phần kiến thức nền gọn (mức Middle) rồi 2–3 câu hay gặp, nhận xét ngắn rồi chuyển. Chủ đề chưa có trên web thì dạy trong chat. Tiếng Anh tạm dừng tuần này.

| Ngày | Chủ đề | Trạng thái |
|---|---|---|
| T3 1/12 | Proxy & `@Transactional` (câu 8), N+1, race condition, volatile, transaction | |
| T4 2/12 | OOP, Heap/Stack, String pool, tham chiếu, DSA Stack/Queue/Linked list | |
| T5 3/12 | Index, partition, optimistic/pessimistic lock, Redis lock, scaling DB (replica, sharding) | |
| T6 4/12 | Kafka (kiến trúc, partition, lag, broker, acks, DLQ, hot partition), Saga & Outbox | |
| T7 5/12 | JWT/Keycloak/Session, Caching, Load balancer, Docker Compose, K8s, ELK, Cloudinary, gRPC | |
| CN 6/12 | Kể dự án theo CV + phỏng vấn thử tổng hợp 45 phút | |

Song song trước CN: người học trả lời 6 câu về case dự án trong `audit/review-2026-12-01/VIEC-DANG-DO.md` §1.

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
