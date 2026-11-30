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

**Điểm yếu chung:** cơ chế bên trong Spring (proxy, transaction) và công cụ cụ thể của Hibernate. Hay kết bằng “tùy tính năng” mà không nêu tiêu chí.

## Câu đang hỏi dở — bắt đầu từ đây

**Câu 7 (nối tiếp N+1 và open-in-view)** · `Cơ chế` · `Middle`:

> Bạn tắt `spring.jpa.open-in-view=false`. Ngay sau đó API `GET /orders/{id}` lỗi:
>
> ```
> LazyInitializationException: failed to lazily initialize a collection of role: Order.items - could not initialize proxy - no Session
> ```
>
> 1. Vì sao lỗi xảy ra, ở tầng nào?
> 2. Bạn sửa thế nào? Vì sao **không nên** sửa bằng cách đổi `items` sang `FetchType.EAGER`?

## Chủ đề dự kiến tiếp theo

Thứ tự gợi ý, ưu tiên các câu hay gặp ở phỏng vấn middle và các điểm còn yếu:

1. Open-in-view, `LazyInitializationException`, `@Transactional(readOnly = true)`
2. Spring AOP proxy: JDK dynamic proxy và CGLIB, vì sao self-invocation không chạy
3. Bean scope, singleton và thread safety; circular dependency
4. Connection pool (HikariCP): cấu hình, dấu hiệu cạn pool, liên hệ với `REQUIRES_NEW`
5. Isolation level: READ COMMITTED và REPEATABLE READ (PostgreSQL và MySQL khác nhau thế nào)
6. Index và tối ưu truy vấn: `EXPLAIN`, composite index, khi nào index không được dùng
7. Spring Security và JWT: filter chain, refresh token, thu hồi token
8. Cache (`@Cacheable`, Redis): cache invalidation, cache stampede
9. Tình huống: API chậm trên production, chẩn đoán theo trình tự nào

## Cách tiếp tục

Bộ ôn nằm trong repo public `huyvulccd/study-tech-web` (tên cũ `study-tech`), thư mục `interview-java-spring/` (trên máy: `D:\life-os\study-tech\interview-java-spring`). Xem trên điện thoại không cần đăng nhập: https://github.com/huyvulccd/study-tech-web/tree/main/interview-java-spring. Thư mục này không nằm trong website; `scripts/prepare-static.cjs` chỉ build `index.html`, CSS, JS và `content/*.js`.

Mở Claude Code ở `D:\life-os` và nói: **“tiếp tục ôn phỏng vấn”**. Claude sẽ đọc file này và hỏi tiếp từ câu 7.
