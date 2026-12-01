# Tổng hợp rà soát 01/12/2026

**Phạm vi:** Spring, Java Core, Web & API (Middle + Fresher), Database và 23 case dự án (8 file `*-project.js`). Chưa rà Kafka, Redis, Keycloak, Design pattern (phần kiến thức).

**Cách làm:** 7 agent đọc toàn bộ phạm vi được giao, mỗi finding phải kèm nguồn chính thức đã mở và trích nguyên văn. Sau đó Claude (phiên chính) kiểm lại độc lập các finding mức Sai/ưu tiên cao:

| Finding | Cách kiểm lại | Kết quả |
|---|---|---|
| WA-04 | Đọc RFC 9110 §13.1.2 (bản .txt) | Đúng: 304 khi điều kiện **false** |
| SP-01 | Javadoc `Propagation` + source `AbstractPlatformTransactionManager`, `JpaTransactionManager` (6.1.x) | Đúng: mặc định ném `NestedTransactionNotSupportedException` |
| SP-03 | Source `HibernateJpaVendorAdapter` (6.1.x) | Đúng: ép `DELAYED_ACQUISITION_AND_HOLD` |
| CB-S03 | Source `RestrictedTransactionalEventListenerFactory` (`@since 6.1`) | Đúng: chỉ cho `REQUIRES_NEW`/`NOT_SUPPORTED` |
| DB-01…07 | Agent web-fetch riêng đối chiếu 7 câu trích MySQL 8.4 | 7/7 có thật (2 câu đọc qua tóm tắt trang) |
| Link 6.2 trong bộ mentee | `curl` 15 link | 15/15 trả 404 |

Các finding còn lại dựa trên trích dẫn của agent; Claude đối chiếu với kiến thức sẵn có, chưa mở lại từng nguồn.

Báo cáo chi tiết từng môn (vị trí, trích nguyên văn, nguồn, câu sửa đề xuất): `database.md`, `java.md`, `spring.md`, `web-api.md`, `web-api-fresher.md`, `cases-a.md`, `cases-b.md`.

## Kết luận nhanh

- **Kiến thức:** nền tảng tốt, gần như không có câu sai bản chất. 4 chỗ **sai hoặc sai với cấu hình mặc định** cần sửa ngay; phần lớn còn lại là **thiếu điều kiện hoặc thiếu ý Middle** mà interviewer giỏi sẽ hỏi tiếp.
- **Cách kể dự án:** đây là điểm yếu lớn nhất. Câu nói mẫu lẫn giọng người soạn tài liệu, đề xuất dễ bị nghe thành "đã làm", thiếu kết quả/đo lường và "làm lại sẽ đổi gì", có vài dữ kiện mâu thuẫn giữa các case.
- **Công khai thông tin:** mức trung bình. Ghép các chi tiết đang public có thể suy ra khách hàng.

## Số lượng finding

| Môn | Sai | Thiếu điều kiện / ý Middle | Diễn đạt dễ hiểu sai | Lệch cấp độ / mâu thuẫn | Tổng |
|---|---|---|---|---|---|
| Database | 0 | 8 | 2 | 0 | 10 |
| Java Core | 0 | 8 (gồm 1 lỗi thời) | 1 | 0 | 9 |
| Spring | **1** (SP-01, nâng mức) | 5 | 2 | 0 | 8 |
| Web & API Middle | **1** (WA-04) | 8 | 2 | 0 | 11 |
| Web & API Fresher | **1** (WF-01, nâng mức) | 0 | 4 | 9 | 14 |
| Case A (Kafka, Redis, DB, Pattern) | 0 | 10 | 0 | **4 mâu thuẫn** | 14 |
| Case B (Java, Spring, Web, Keycloak) | 0 | 11 | 1 | **2 mâu thuẫn** | 13 (+ "tenant") |
| **Tổng** | **3** | **50** | **12** | **15** | **79** |

## 1. Cần sửa ngay (sai / mâu thuẫn dễ bị bắt)

| ID | Vấn đề | Đề xuất |
|---|---|---|
| **WA-04** | "If-None-Match… trả 304 khi điều kiện thỏa" — đảo nghĩa RFC | 304 khi điều kiện **false** (có ETag khớp) với GET/HEAD; method khác trả 412; If-None-Match dùng weak comparison |
| **SP-01** | Dạy rằng NESTED với JPA vẫn tạo savepoint | Mặc định `JpaTransactionManager` + Hibernate ném `NestedTransactionNotSupportedException` (Spring 6.x: `HibernateJpaDialect` không cấp savepoint dù cờ `nestedTransactionAllowed = true`; Spring 7: cờ mặc định `false`); savepoint, nếu có, chỉ áp cho JDBC connection. Đã sửa 01/12 |
| **WF-01** | Xếp "body JSON hỏng" vào nguyên nhân 415 (mâu thuẫn bộ mentee) | Content-Type sai/thiếu → 415; Content-Type đúng nhưng JSON hỏng → 400 (`HttpMessageNotReadableException`) |
| **CA-K04 / CA-P01** | Idempotency loyalty: chỗ "cần kiểm tra", chỗ kể như đã có, Pattern gắn "Đã áp dụng" | Cần bạn xác nhận thực tế (câu hỏi Q1), rồi thống nhất 3 nơi |
| **CB-S02** | Outbox loyalty: case Spring đặt ở worker, case Kafka (actual) đặt ở phía producer Spring Batch | Theo case actual; case Spring ghi rõ là biến thể đề xuất |
| **CA-D02** | Hold hết hạn: giải phóng ngay hay đợi daily batch — hai case nói khác | Cần bạn xác nhận (Q2) |

## 2. Thiếu điều kiện — ưu tiên cao

| ID | Ý cần bổ sung |
|---|---|
| DB-01 | RR vs RC trong InnoDB khác cả ở **gap/next-key lock**; "FOR UPDATE thấy chưa có rồi INSERT" có thể deadlock dù cùng thứ tự khóa |
| DB-02 | Snapshot RR chỉ cho SELECT thường; UPDATE/DELETE/FOR UPDATE đọc bản mới nhất → đọc-tính-ghi vẫn lost update |
| DB-03 | Duplicate key chỉ rollback **câu lệnh**, transaction vẫn mở và giữ lock |
| DB-04 | Bảng partition InnoDB: không FK, mọi unique key (kể cả PK) phải chứa cột partition — va với `UNIQUE` chống cấp điểm trùng |
| DB-05 | ALTER chờ metadata lock chặn mọi query mới; `lock_wait_timeout` mặc định 1 năm |
| SP-02, SP-03 | Connection lấy ngay khi transaction bắt đầu; OSIV (mặc định bật) giữ connection tới hết request |
| SP-04 | Bulk update Spring Data: `@Modifying`, cần transaction, `clearAutomatically`/`flushAutomatically` |
| WA-02 | Status mặc định của từng exception validation (`HandlerMethodValidationException` 400, `MethodValidationException` 500, `ConstraintViolationException` không được map → 500) |
| WA-03 | Catch-all `Exception` trong advice nuốt `AccessDeniedException` của `@PreAuthorize` thành 500 |
| WA-01 | Built-in MVC method validation cần Spring 6.1 = **Boot 3.2+**, không phải mọi Boot 3 |
| JV-01 | HashMap resize khi vượt capacity × 0.75; `new HashMap<>(n)` không đủ chỗ cho n phần tử; Java 19+ có `HashMap.newHashMap(n)` |
| JV-02, JV-03 | `CompletableFuture` (common pool, `cancel(true)` không interrupt); exception của `execute` khác `submit` |
| CB-S01, CB-S03 | `NOT_SUPPORTED` vẫn giữ connection/lock của transaction ngoài; listener AFTER_COMMIT ghi DB phải `REQUIRES_NEW` (Spring 6.1 bắt buộc) |
| CB-K01, CB-K02 | Kiểm `aud` cần cấu hình cả Spring và Keycloak; role Keycloak cần converter mới thành authority |
| CA-R01…R03 | `SET` không `KEEPTTL` làm mất TTL; `volatile-*` vẫn đuổi key phiên; failover có thể mất lệnh logout đã OK (bản Redis đang sửa dở) |
| CA-K01, K02, K05 | Vượt `max.poll.interval.ms` → rebalance, xử lý trùng; InnoDB lock wait timeout chỉ rollback câu lệnh |

## 3. Ưu tiên trung bình / thấp

DB-06…10, JV-04…09, SP-05…08, WA-05…11, WF-02…14, CA-K03/K06/K07, CA-D01/D03, CB-S04…06, CB-J01/J02, CB-W01…03. Chi tiết và câu sửa đề xuất có sẵn trong báo cáo từng môn.

## 4. Cách kể dự án

### Điểm trình bày (1–5)

| Nhóm | Case (điểm) |
|---|---|
| Kafka | loyalty 4 · reservation-events 3 · reservation-recovery 3 · payment-reconciliation 3 |
| Redis (bản sửa dở) | redis-session **2** · redis-vehicle-cache 3 |
| Database | booking 4 · member-search 4 · csv **2** |
| Pattern | loyalty 4 · booking 4 · payment 3 |
| Java | csv 3 · batch-concurrency **2** · context-resource **2** |
| Spring | booking 4 · member-query 3 · loyalty-outbox **2** |
| Web & API | booking 4 · members 3 · csv 3 |
| Keycloak | central-login 3 · service-auth 3 |

### Vấn đề chung

1. **Giọng người soạn lẫn vào lời ứng viên:** "cần đối chiếu code thực", "chưa xác nhận dùng Keycloak", "Dự án có mô tả…", "phương án luyện", "Khi trình bày sâu, em cần…". Nói ra sẽ nghe như không nắm dự án của mình.
2. **Đề xuất nghe như đã làm:** mở bằng "em dùng / em thiết kế…", câu cuối mới nói "đây là đề xuất".
3. **Thiếu kết quả/đo lường và "làm lại em sẽ đổi gì"** ở gần hết case; khung nói chỉ 35–45 giây.
4. **Không tách vai trò:** "em chọn Kafka…" ngầm nhận mình ra quyết định kiến trúc → câu xoáy "Ai quyết định? Em làm phần nào?".
5. **Dữ kiện lệch nhau:** "tenant" xuất hiện 17 lần dù hệ thống không được mô tả là multi-tenant; "Admin" vs "nhân viên"; bảng member 800.000 hàng vs 700.000 user đăng ký; booking trả trực tiếp vs 202 pending.

### Đề xuất

- Mẫu chuyển từ đã làm sang đề xuất mà không yếu: *"Phần em đã làm là A, kết quả B. Nếu yêu cầu đổi thành C, em đề xuất D vì E, và sẽ đo F để quyết định."*
- Viết lại khung nói 2 phút theo nhịp: bối cảnh + số thật → vấn đề → ràng buộc → quyết định → đánh đổi → đo gì → làm lại sẽ đổi gì.
- Neo case đề xuất vào case thật có số liệu (bảng neo trong `cases-b.md` §4.0).
- Bản viết lại 90 giây cho 6 case yếu nhất đã có trong `cases-a.md` §4.13 và `cases-b.md` §4.12, chỗ chưa biết để `[ĐIỀN]`.

## 5. Rủi ro công khai thông tin

Ghép lại có thể suy ra khách hàng: thị trường Nhật + thuê xe tự lái + ~700.000 user + AWS Batch + tên cột `member_id + period + point_id` + số đo schema (800.000 hàng, cột ngày VARCHAR) + các cụm "tài liệu bạn đưa", "theo mô tả" cho thấy dựng từ tài liệu nội bộ. Không thấy credential, hostname hay URL nội bộ; repo không chứa tài liệu gốc.

Lưu ý: sửa bây giờ chỉ làm sạch bản hiện tại; **lịch sử git đã public vẫn giữ bản cũ**. Muốn xóa hẳn phải viết lại lịch sử và force push.

## 6. Link hỏng

- Bộ mentee `interview-java-spring/restful-api-web-mvc-intern-fresher.md`: 15 link `docs.spring.io/.../reference/6.2/…` trả 404 (Spring đã gỡ docs 6.2). Đề xuất: link bản hiện hành hoặc file `.adoc` trên GitHub theo tag `v6.2.x`.
- Link Spring không ghi version trong content nay trỏ sang Spring 7.x; nội dung vẫn đúng với mốc 6.1+ nhưng nên ghi chú.
- 5 nguồn trong `database.js` chưa đỡ đúng câu bên cạnh (`nulls`, `index`, `backup`, `security`, `optimization`) — xem `database.md`.

## 7. Câu hỏi cần bạn trả lời (chỉ bạn biết dự án thật)

1. **Q1** Chống cấp điểm loyalty trùng: dự án thực tế đã có unique constraint/idempotency chưa, hay mới là đề xuất?
2. **Q2** Hold booking hết hạn: được giải phóng ngay khi hết hạn, hay chờ daily batch?
3. **Q3** Booking API trả kết quả trực tiếp hay trả 202 "đang xử lý"?
4. **Q4** Người tìm kiếm member là Admin hay nhân viên vận hành?
5. **Q5** Hệ thống có multi-tenant không? Nếu không, đổi "tenant" thành "phạm vi dữ liệu theo vai trò/chi nhánh".
6. **Q6** Vai trò của bạn trong từng case actual: bạn tự làm phần nào, phần nào là quyết định của team?
7. **Q7** Có làm mờ thông tin công khai (thị trường, quy mô, tên cột, AWS Batch) không?

## 8. Kế hoạch sửa đề xuất (chờ bạn duyệt)

1. **Đợt 1:** mục 1 + mục 2 (sửa text trong content, không đổi số bài/câu) và thay link 404.
2. **Đợt 2:** mục 3.
3. **Đợt 3:** viết lại khung nói các case theo câu trả lời Q1–Q7.
4. Mỗi đợt chạy `verify-content`, `verify-debate`; chỉ commit file liên quan (không đụng bản Redis đang sửa dở); push khi bạn đồng ý (push = cập nhật web public).
