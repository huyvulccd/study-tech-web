# Database — phản biện độc lập

Baseline 901705740922ae06aa38041902f5eaeadcae2178. Đọc toàn bộ 13 lessons/26 concepts/39 câu hỏi của `database.js` và 3 cases/9 câu case trong `database-project.js`; gồm code SQL, workflow, tradeoff và mọi deep answer.

Chưa thấy lỗi bản chất cần patch. Verifier đọc độc lập và cùng kết luận; các điểm sau được phản biện trực tiếp:

- `database-isolation`: RR chỉ snapshot cho consistent reads, không hứa mọi SELECT cùng thế giới. Nguồn 8.4 §17.7.2.3: https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html .
- `database-locking`: deadlock rollback transaction, lock wait timeout mặc định rollback statement đã được phân biệt. Nguồn §17.20.5: https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html .
- `database-index`: leftmost prefix không được nói cứng thành mọi query bỏ cột đầu đều vô dụng; sau range còn filter/cover; covering phụ thuộc query.
- `database-sql`: LEFT JOIN WHERE/ON, COUNT và SUM(DISTINCT amount) đều giữ đúng cardinality.
- `database-pagination`: keyset đủ timestamp+ID, không hứa snapshot hay hết lặp khi sort mutable.
- `database-migration`: online DDL vẫn metadata lock và chi phí; atomic DDL khác rollback nhiều ALTER. Nguồn §17.12.8: https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl-limitations.html .
- Case booking: T1 commit nhả row lock; holdId/deadline và mọi conflict flow dùng cùng protocol; request retry khác hai user tranh xe. Case search không tự đặt SQL/index production; CSV không tự hứa atomic cả file sau chunk commit.

Không đề xuất patch. Không có tranh chấp còn mở.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| database-model | Unique nullable trong MySQL cho nhiều NULL; FK không bảo vệ mọi business rule; unique vehicle không giải mọi overlap. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-sql | LEFT JOIN filterON/WHERE và COUNT khác nhau; SUM(DISTINCT amount) không chữa nhân entity tổng quát. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-transaction | SQL đã chạy khác commit; timeout COMMIT chưa rõ; DDL MySQL có implicit commit. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-isolation | RC/RR consistent read khác locking read; snapshot ổn định không tự bảo vệ xung đột khi ghi. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-locking | Deadlock victim rollback transaction khác lock timeout mặc định statement; mọi writer cùng protocol. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-index | Secondary index không bản sao bảng; sau range còn filter/cover, bỏ leftmost không tuyệt đối vô dụng. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-query-plan | EXPLAIN ANALYZE chạy query; Using filesort không tự disk; có key không chứng minh đọc ít hàng. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-pagination | Keyset cần tuple đủ và stable order, không snapshot; join collection có thể phá page. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-batch-pool | Batch size khác transaction size; commit chunk mất whole-file atomic; tăng pool không tăng DB capacity. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-replication | Replica/read-your-writes cần lag/snapshot; primary cũng chịu snapshot; replica không thay backup. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-partition-shard | Partition cần pruning/index; sharding đổi authority/local transaction, số hàng không tự là ngưỡng. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-migration | Online DDL vẫn có metadata lock và chi phí tài nguyên; dual write/backfill cần phối hợp; atomic DDL không rollback tùy ý. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| database-operations | RPO khác RTO; restore phải kiểm; placeholder bind value khác allowlist identifier động. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
