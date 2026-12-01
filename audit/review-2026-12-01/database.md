# Rà soát Database — 01/12/2026

## Phạm vi, baseline, cách làm

- **File**: `content/database.js` (13 lesson, 26 concept, 39 câu hỏi, 4 khối `example`). Không sửa file nội dung nào; chỉ ghi báo cáo này.
- **Baseline**: MySQL 8.4 / InnoDB là bối cảnh học (theo `scope` của môn và README). Nhận định về engine khác được gắn nhãn riêng.
- **Quy chuẩn áp dụng** (README "Quy chuẩn nội dung"): tách snapshot read / locking read, local transaction / API ngoài, index được dùng / index hiệu quả; giữ cách nói có điều kiện mà tác giả cố ý dùng.
- **Cách làm**: đọc toàn bộ mọi field (overview, problem, solution, concept, rule, ví dụ, câu phỏng vấn, workflow, tradeoff, example SQL, answer/minimum/middle/deep/deepAnswer/frame/sources). Mọi finding đều được đối chiếu với trang tài liệu gốc đã mở trong lượt này (dev.mysql.com/doc/refman/8.4, postgresql.org/docs/current). Đã đọc `audit/challenger/database.md`, `audit/verifier/database.md`, `audit/RESOLUTIONS.md`. Đợt trước kết luận "không lỗi", và không finding nào dưới đây trùng với mục đã xử lý.
- **Kết luận chung**: không thấy câu sai bản chất, SQL sai hay nội dung lỗi thời so với 8.4. Các finding chủ yếu là **thiếu ý Middle quan trọng của InnoDB**: gap/next-key lock, current read của DML, duplicate-key chỉ rollback statement, giới hạn partition, MDL queue. Một người phỏng vấn MySQL giỏi sẽ hỏi đúng vào các điểm này.

## Tóm tắt

| Mức | Số lượng | ID |
| --- | --- | --- |
| Sai | 0 | — |
| Thiếu điều kiện / thiếu ý Middle | 8 | DB-01, DB-02, DB-03, DB-04, DB-05, DB-07, DB-08, DB-09 |
| Lỗi thời | 0 | — |
| SQL sai | 0 | — |
| Mâu thuẫn | 0 (DB-10 có lệch nhẹ giữa hai chỗ, xếp vào diễn đạt) | — |
| Diễn đạt dễ hiểu sai | 2 | DB-06, DB-10 |
| **Tổng** | **10** | |

Ưu tiên sửa: **Cao**: DB-01, DB-02, DB-03, DB-04, DB-05. **Trung bình**: DB-06, DB-07, DB-08. **Thấp**: DB-09, DB-10.

---

## Findings

### DB-01 — Thiếu điều kiện (Cao): RC và RR trong InnoDB khác nhau cả ở **khóa** (gap/next-key lock), không chỉ ở snapshot

- **Vị trí**:
  - `database-isolation` → concept "Read Committed và Repeatable Read" → `rules[2]`
  - câu `database-isolation-level` → `answer`, `minimum`
  - `database-locking` → concept "Locking read và optimistic version" → `rules[1]`
- **Trích**:
  - "Khóa và hành vi phantom phụ thuộc engine/loại đọc; không dùng bảng định nghĩa SQL như kết luận cho mọi SELECT."
  - "Với consistent read, RC thường có snapshot mới mỗi statement; RR thường dùng snapshot từ consistent read đầu tiên…"
  - "InnoDB khóa theo index record/range…"
- **Vì sao**: Toàn môn không nhắc tên gap lock hay next-key lock. Câu "RC khác RR trong InnoDB?" chỉ trả lời phần snapshot. Với MySQL, người phỏng vấn gần như chắc chắn hỏi tiếp: "RR của InnoDB chống phantom thế nào? Sang RC thì mất gì?" Đáp án chuẩn:
  - RR dùng next-key/gap lock cho locking read, UPDATE và DELETE khi quét range;
  - RC tắt gap lock (chỉ giữ cho kiểm tra FK/duplicate) nên locking read có thể gặp phantom, và RC nhả lock của hàng không khớp WHERE.

  Ngoài ra, vì gap lock của hai transaction **không xung đột nhau** nhưng chặn INSERT, mẫu "SELECT … FOR UPDATE thấy chưa có rồi INSERT" ở RR có thể deadlock **dù lock order đã thống nhất**. Đây là suy luận từ hai trích dẫn bên dưới. Bài deadlock hiện chỉ nêu lock order.
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html
    - (RR) "For other search conditions, InnoDB locks the index range scanned, using gap locks or next-key locks to block insertions by other sessions into the gaps covered by the range."
    - (RC) "Because gap locking is disabled, phantom row problems may occur, as other sessions can insert new rows into the gaps."
    - (RC) "Record locks for nonmatching rows are released after MySQL has evaluated the WHERE condition."
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-locking.html
    - "InnoDB uses next-key locks for searches and index scans, which prevents phantom rows"
    - "Gap locks can co-exist. A gap lock taken by one transaction does not prevent another transaction from taking a gap lock on the same gap."
- **Đề xuất sửa**:
  - Thay `rules[2]` của concept RC/RR: "Trong InnoDB RR (mặc định), locking read/UPDATE/DELETE theo điều kiện range hoặc index không unique dùng next-key/gap lock để chặn INSERT vào khoảng đã quét, nhờ vậy locking read không gặp phantom. Lookup bằng điều kiện unique trên unique index chỉ khóa đúng record. Ở RC, gap lock bị tắt cho search/index scan (chỉ còn khi kiểm tra FK và duplicate key), nên locking read có thể gặp phantom; lock của hàng không khớp WHERE được nhả sớm."
  - Thêm vào `minimum` của `database-isolation-level`: "Ngoài snapshot, RR và RC của InnoDB còn khác ở khóa: RR khóa cả gap khi quét range, RC chỉ khóa record nên ít chặn INSERT hơn nhưng chấp nhận phantom với locking read."
  - Thay `rules[1]` concept locking: "InnoDB khóa mọi index record bị quét, kể cả hàng sau đó bị WHERE loại; ở RR còn khóa gap. Gap lock của hai transaction không chặn nhau nhưng chặn INSERT, nên mẫu 'FOR UPDATE thấy chưa có rồi INSERT' có thể deadlock. Vẫn cần unique constraint và retry."

### DB-02 — Thiếu điều kiện (Cao): snapshot RR chỉ áp dụng cho SELECT thường; UPDATE/DELETE/locking read đọc bản commit mới nhất (lost update)

- **Vị trí**:
  - `database-isolation` → concept "Consistent read, locking read và MVCC" → `rules[1]`
  - câu `database-isolation-level` → `deepAnswer`
  - câu `database-tx-boundary` → `deepAnswer`
- **Trích**:
  - "Trộn snapshot read với locking read có thể thấy dữ liệu khác trong cùng transaction."
  - "Không nếu trộn loại đọc, tự ghi dữ liệu hoặc có hành vi riêng engine."
- **Vì sao**: Bài có ý "trộn loại đọc", nhưng chưa nói cơ chế then chốt: **DML trong InnoDB không đọc theo snapshot**. Hệ quả mà người phỏng vấn hay hỏi: ở RR, nếu đọc số dư (snapshot), tính ở app rồi `UPDATE SET balance = <giá trị đã tính>`, thì vẫn **lost update**. Đây là điểm khác PostgreSQL: RR của PostgreSQL báo lỗi serialization cho transaction thứ hai. Thiếu ý này, người học dễ tin "RR = không mất cập nhật".
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html: "The snapshot of the database state applies to SELECT statements within a transaction, not necessarily to DML statements." Cùng trang có ví dụ `UPDATE … -- Affects 10 rows: another txn just committed 10 rows`.
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html: "A SELECT ... FOR UPDATE reads the latest available data, setting exclusive locks on each row it reads."
  - (Nhãn PostgreSQL) https://www.postgresql.org/docs/current/transaction-iso.html: "a repeatable read transaction cannot modify or lock rows changed by other transactions after the repeatable read transaction began."
- **Đề xuất sửa**: Thêm vào `rules` của concept "Consistent read, locking read và MVCC": "Trong InnoDB, snapshot của RR chỉ áp dụng cho SELECT thường. UPDATE/DELETE và SELECT … FOR UPDATE/FOR SHARE làm việc trên bản commit mới nhất, nên đọc snapshot → tính ở ứng dụng → UPDATE giá trị tuyệt đối vẫn có thể lost update. Dùng `SET balance = balance + ?`, locking read hoặc version. (PostgreSQL RR khác: transaction thứ hai bị lỗi serialization và phải retry; không suy từ engine này sang engine kia.)"

### DB-03 — Thiếu điều kiện (Cao): duplicate key trong InnoDB chỉ rollback **câu lệnh**, transaction vẫn mở

- **Vị trí**:
  - câu `database-duplicate-points` → `answer`, `middle[2]`
  - `database-model` → concept "Primary key, unique và foreign key" → `interviewAnswer`
- **Trích**:
  - "…đặt ghi điểm cùng các cập nhật liên quan trong một transaction, xử lý duplicate như nghiệp vụ đã có."
  - "Không cộng số dư lần nữa khi duplicate."
- **Vì sao**: Bài đúng hướng (unique là trọng tài cuối) nhưng chưa nêu ngữ nghĩa lỗi của InnoDB. Lỗi duplicate key chỉ hoàn tác câu INSERT, **không** hoàn tác các câu trước trong cùng transaction, và lock vẫn giữ. Nếu code cộng số dư trước rồi INSERT lịch sử, sau đó bắt lỗi duplicate, coi là "đã có" và commit, thì số dư bị cộng hai lần. Đây chính là bug mà `middle[2]` muốn tránh, nhưng bài chưa chỉ ra cơ chế gây ra nó. Ý phụ: INSERT trùng unique đồng thời có thể gây deadlock khi có session khác xóa hoặc rollback hàng đó, nên đường xử lý duplicate cũng cần xử lý deadlock.
- **Nguồn**: https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html
  - "A duplicate-key error rolls back the SQL statement, if you have not specified the IGNORE option in your statement."
  - "Locks are not released in a rollback of a single SQL statement."
  - (Ý phụ) https://dev.mysql.com/doc/refman/8.4/en/innodb-locks-set.html: "This use of a shared lock can result in deadlock should there be multiple sessions trying to insert the same row if another session already has an exclusive lock."
- **Đề xuất sửa**: Thêm vào `middle` của `database-duplicate-points`: "Trong InnoDB, lỗi duplicate key chỉ rollback câu INSERT lỗi; transaction vẫn mở, vẫn giữ lock và các thay đổi trước đó. Vì vậy INSERT khóa nghiệp vụ trước khi cộng số dư, hoặc khi gặp duplicate thì rollback cả transaction rồi trả 'đã cấp'. Không bắt lỗi rồi commit tiếp."

### DB-04 — Thiếu điều kiện (Cao): giới hạn partition của InnoDB xung đột trực tiếp với cách dùng unique/FK ở bài đầu

- **Vị trí**:
  - `database-partition-shard` → concept "Partition và pruning" → `rules[2]` và `practicalExample`
  - câu `database-partition-no-gain`
- **Trích**:
  - "MySQL partitioned InnoDB có giới hạn về key/foreign key; kiểm tra version/model trước."
  - "Lịch sử theo tháng có thể thuận lợi cho retention…"
- **Vì sao**: Câu hiện tại đúng nhưng mơ hồ. Cụm "kiểm tra version" còn gợi ý giới hạn có thể biến mất theo phiên bản, trong khi ở 8.4 cả hai giới hạn vẫn còn. Hệ quả thực tế:
  - Bảng lịch sử điểm partition theo tháng thì `UNIQUE(member_id, period, point_id)` (bài `model`, câu `database-duplicate-points`) **phải chứa cột partition**, nên có thể không còn diễn đạt đúng rule chống trùng.
  - Bảng đó cũng không được có hoặc bị tham chiếu bởi FK.

  Người học đọc hai bài tách nhau sẽ không thấy hai giới hạn này va vào nhau.
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/partitioning-limitations-partitioning-keys-unique-keys.html: "every unique key on the table must use every column in the table's partitioning expression." và "(This also includes the table's primary key, since it is by definition a unique key.)"
  - https://dev.mysql.com/doc/refman/8.4/en/partitioning-limitations.html: "Partitioned tables using the InnoDB storage engine do not support foreign keys."
- **Đề xuất sửa**: Thay `rules[2]`: "Với bảng InnoDB partitioned trong MySQL 8.4: mọi unique key, kể cả primary key, phải chứa tất cả cột trong biểu thức partition, và bảng không được có hoặc bị tham chiếu bởi foreign key. Nếu bảng đang dựa vào UNIQUE nghiệp vụ hoặc FK để giữ invariant (ví dụ chống cấp điểm trùng), phải đánh giá lại trước khi partition."

### DB-05 — Thiếu điều kiện (Cao): ALTER đang chờ metadata lock sẽ chặn **mọi query mới** trên bảng; `lock_wait_timeout` mặc định 1 năm

- **Vị trí**:
  - `database-migration` → concept "Online DDL và metadata lock" → `meaning`, `rules`
  - câu `database-online-ddl` → `answer`, `middle`
- **Trích**: "Metadata lock bảo vệ cấu trúc bảng và vẫn có thể gây chờ khi DDL gặp transaction dài."
- **Vì sao**: Bài mới nói **DDL phải chờ**. Sự cố production điển hình nằm ở chiều ngược lại: khi DDL đang xếp hàng xin exclusive MDL, **mọi transaction tới sau trên bảng đó bị chặn**, kể cả SELECT thường, nên bảng trông như "treo". Mặc định `lock_wait_timeout` = 31536000 giây nên DDL có thể đứng chờ rất lâu. Ý này hợp mức Middle backend, vì backend thường tự chạy migration qua Flyway/Liquibase.
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl-performance.html: "Additionally, a pending exclusive metadata lock requested by an online DDL operation blocks subsequent transactions on the table."
  - https://dev.mysql.com/doc/refman/8.4/en/server-system-variables.html#sysvar_lock_wait_timeout: "The permissible values range from 1 to 31536000 (1 year). The default is 31536000." và "This timeout applies to all statements that use metadata locks."
- **Đề xuất sửa**: Thay `meaning` của concept: "Online DDL cho phép một số thay đổi ít cản trở DML hơn, tùy operation và algorithm, nhưng vẫn cần exclusive metadata lock trong thời gian ngắn. Nếu có transaction đang mở trên bảng (kể cả chỉ SELECT chưa commit), ALTER phải chờ, và trong lúc chờ nó chặn luôn các query mới trên bảng đó." Thêm `rules`: "Trước khi chạy DDL production, kiểm tra transaction dài và đặt `lock_wait_timeout` của session ở mức thấp (mặc định 1 năm) để DDL tự bỏ cuộc thay vì làm tắc traffic."

### DB-06 — Diễn đạt dễ hiểu sai (Trung bình): placeholder **không bao giờ** thay cho identifier

- **Vị trí**:
  - `database-operations` → concept "Parameterized query và quan sát DB" → `rules[0]`
  - câu `database-sql-injection` → `minimum`
- **Trích**:
  - "Placeholder không thay được mọi identifier; cột sort động cần allowlist."
  - "Placeholder không thường thay được tên bảng/cột theo cách binding value."
- **Vì sao**: "không… mọi" và "không thường" ngụ ý **một số** identifier vẫn bind được. Thực tế placeholder chỉ đứng ở vị trí giá trị dữ liệu; tên bảng, tên cột, keyword (ASC/DESC) đều không bind được. Người học có thể thử `ORDER BY ?` và nghĩ đã an toàn.
- **Nguồn**: https://dev.mysql.com/doc/refman/8.4/en/prepare.html: "Parameter markers can be used only where data values should appear, not for SQL keywords, identifiers, and so forth."
- **Đề xuất sửa**:
  - `rules[0]`: "Placeholder chỉ bind giá trị dữ liệu, không dùng cho tên bảng/cột hay keyword như ASC/DESC. Cột và chiều sort động phải ánh xạ qua allowlist."
  - `minimum`: "Không tự escape chuỗi để thay binding. Placeholder không thay được tên bảng/cột/keyword; phần cấu trúc động phải chọn từ allowlist."

### DB-07 — Thiếu điều kiện (Trung bình): semi-sync của MySQL không bảo đảm read-your-writes trên replica

- **Vị trí**:
  - `database-replication` → concept "Replica lag và read-your-writes" → `meaning`
  - `tradeoffs[0]`
  - câu `database-missing-new-booking` → `deepAnswer`
- **Trích**:
  - "Read-your-writes yêu cầu người dùng đọc thấy kết quả vừa ghi; replica bất đồng bộ có thể chưa đáp ứng."
  - "Không gọi mọi replication là asynchronous; nêu mô hình đang giả định."
- **Vì sao**: Ghép hai câu lại, người học dễ suy ra "dùng semi-sync thì replica đọc được ngay". Với MySQL thì không đúng: semi-sync chỉ chờ replica **nhận và ghi relay log**, không chờ **apply**, và khi timeout còn tự quay về async. Deep answer nói "cần nguồn hoặc cơ chế xác nhận phù hợp" nhưng chưa nêu cơ chế cụ thể nào.
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html: "it requires only an acknowledgement from the replicas, not that the events have been fully executed and committed on the replica side." và "If a timeout occurs without any replica having acknowledged the transaction, the source reverts to asynchronous replication."
  - https://dev.mysql.com/doc/refman/8.4/en/gtid-functions.html (WAIT_FOR_EXECUTED_GTID_SET): "Wait until the server has applied all of the transactions whose global transaction identifiers are contained in gtid_set".
- **Đề xuất sửa**:
  - `meaning`: "Replica cần nhận **và áp dụng** thay đổi. Read-your-writes yêu cầu người dùng đọc thấy kết quả vừa ghi. Replica async, và cả semi-sync của MySQL (chỉ chờ replica ghi relay log, không chờ apply), đều có thể chưa đáp ứng."
  - `deepAnswer` của `database-missing-new-booking`, thêm: "Nếu bật GTID, có thể lấy GTID của write rồi gọi `WAIT_FOR_EXECUTED_GTID_SET(gtid, timeout)` trên replica trước khi đọc; timeout thì đọc source."

### DB-08 — Thiếu điều kiện (Trung bình): thiếu tín hiệu EXPLAIN cụ thể để tách "index được dùng" với "index hiệu quả"

- **Vị trí**:
  - `database-index` → `tradeoffs[1]`, concept "Clustered và secondary index trong InnoDB" (phần covering)
  - câu `database-index-still-slow` → `answer`
  - câu `database-explain`
- **Trích**:
  - "Index 'có dùng' chưa có nghĩa dùng hiệu quả; có thể vẫn quét rất nhiều entry."
  - "Có key chỉ nói DB chọn một index, chưa nói đọc ít hàng. Em xem range truy cập, rows/loops, filter…"
- **Vì sao**: Ý đúng và đúng quy chuẩn README, nhưng toàn môn không nêu cột `type`, `filtered`, `Extra` nên người học chưa có công cụ để chứng minh ý đó khi phỏng vấn. Hai bẫy kinh điển:
  - `type=index` có `key` khác NULL nhưng thực chất là **quét toàn bộ cây index**;
  - `Using index` (covering) khác `Using index condition` (ICP, vẫn có thể quay về đọc hàng).
- **Nguồn**: https://dev.mysql.com/doc/refman/8.4/en/explain-output.html
  - "The index join type is the same as ALL, except that the index tree is scanned."
  - (Using index) "…using only information in the index tree without having to do an additional seek to read the actual row."
  - (Using index condition) "Tables are read by accessing index tuples and testing them first to determine whether to read full table rows."
  - "rows × filtered shows the number of rows that are joined with the following table."
- **Đề xuất sửa**: Thêm vào `middle` của `database-index-still-slow`: "Đọc `type`: `index` là quét toàn bộ cây index (như ALL nhưng trên index); `range/ref/eq_ref/const` mới là khoanh vùng. Lấy `rows × filtered` để ước lượng số hàng đi tiếp. `Extra: Using index` là covering, còn `Using index condition` là ICP, không phải covering."

### DB-09 — Thiếu điều kiện (Thấp): ý "bỏ cột đầu vẫn có thể dùng index" cần nêu điều kiện, và nguồn trích dẫn đang nói ngược

- **Vị trí**:
  - `database-index` → concept "Composite index và leftmost prefix" → `meaning`
  - câu `database-composite` → `minimum` (sources: `index`, `plan`)
- **Trích**: "…cũng không nên nói tuyệt đối mọi trường hợp bỏ a đều không thể dùng index; optimizer có chiến lược riêng."
- **Vì sao**: Nhận định đúng (skip scan, full index scan khi index phủ), nhưng không nêu điều kiện. Nguồn `index` được trích lại khẳng định theo chiều ngược lại cho lookup, nên người học mở link sẽ thấy hai bên mâu thuẫn. Skip scan có điều kiện rất hẹp.
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html: "MySQL cannot use the index to perform lookups if the columns do not form a leftmost prefix of the index."
  - https://dev.mysql.com/doc/refman/8.4/en/range-optimization.html (Skip Scan): "The query references only one table." / "The query references only columns in the index." / "There must be a range condition on C."
- **Đề xuất sửa**: Thay câu trong `minimum`: "Lookup theo B-tree cần leftmost prefix. Ngoại lệ hẹp: skip scan (một bảng, query chỉ dùng cột trong index, không GROUP BY/DISTINCT, có range trên cột sau; EXPLAIN hiện 'Using index for skip scan'), hoặc full index scan khi index phủ (`type=index`). Index được dùng nhưng không khoanh vùng." Thêm nguồn `range-optimization.html`.

### DB-10 — Diễn đạt dễ hiểu sai (Thấp): "có thể rollback cả victim" làm mờ quy tắc deadlock

- **Vị trí**: câu `database-deadlock` → `minimum`. Lệch nhẹ với concept "Deadlock và lock timeout" `rules[1]` ("Deadlock victim của InnoDB bị rollback transaction").
- **Trích**: "Deadlock InnoDB có thể rollback cả victim; lock timeout có cấu hình và phạm vi rollback khác."
- **Vì sao**: Khi deadlock detection bật (mặc định), victim **luôn** bị rollback toàn bộ transaction. Chữ "có thể" khiến người học không chắc có phải retry cả transaction hay không. Trường hợp duy nhất khác là khi tắt `innodb_deadlock_detect`: lúc đó deadlock chỉ được gỡ qua `innodb_lock_wait_timeout`.
- **Nguồn**:
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html: "A transaction deadlock causes InnoDB to roll back the entire transaction. Retry the entire transaction when this happens."
  - https://dev.mysql.com/doc/refman/8.4/en/innodb-deadlock-detection.html: "…disable deadlock detection and rely on the innodb_lock_wait_timeout setting for transaction rollback when a deadlock occurs."
- **Đề xuất sửa**: "Khi deadlock detection bật (mặc định), InnoDB rollback toàn bộ transaction victim, nên phải retry cả transaction. Lock wait timeout mặc định chỉ rollback câu lệnh đang chờ (trừ khi bật `innodb_rollback_on_timeout`). Nếu tắt `innodb_deadlock_detect`, deadlock chỉ được gỡ qua `innodb_lock_wait_timeout`."

---

## Spot-check nguồn (20 URL)

| Key | URL (8.4) | Claim gần đó | Kết quả |
| --- | --- | --- | --- |
| schema | create-table.html | Unique cho nhiều NULL; một PK; PK NOT NULL | Khớp: "a UNIQUE index permits multiple NULL values…", "A table can have only one PRIMARY KEY." |
| join | join.html | LEFT JOIN bù NULL; ON vs WHERE | Khớp: "a row with all columns set to NULL is used for the right table" |
| nulls | working-with-null.html | IS NULL; COUNT(*) vs COUNT(cột) | IS NULL khớp. **COUNT không có trên trang này**; nên thêm aggregate-functions.html ("COUNT(*) … whether or not they contain NULL values") cho `database-null-count` |
| tx | innodb-autocommit-commit-rollback.html | autocommit mỗi statement một transaction | Khớp: "each SQL statement forms a single transaction on its own." |
| isolation | innodb-transaction-isolation-levels.html | RC/RR snapshot; mặc định RR | Khớp (trang còn chứa phần gap lock mà bài chưa dùng, xem DB-01) |
| mvcc | innodb-multi-versioning.html | transaction dài cản dọn version cũ | Khớp: "commit transactions regularly, including transactions that issue only consistent reads" |
| locks | innodb-locking.html | khóa theo index record/range | Khớp (gap/next-key có trên trang nhưng bài chưa nêu) |
| deadlock | innodb-deadlocks-handling.html | lock order, transaction ngắn, retry, index | Khớp: "do those operations in a consistent order each time" |
| index | multiple-column-indexes.html | leftmost prefix; "không tuyệt đối" | Leftmost khớp; phần "không tuyệt đối" **không được trang này đỡ** (xem DB-09) |
| clustered | innodb-index-types.html | PK là clustered; secondary chứa PK | Khớp |
| plan | explain.html | EXPLAIN ANALYZE chạy query; rows/loops | Khớp: "EXPLAIN ANALYZE runs a statement…" |
| pagination | limit-optimization.html | tie-breaker id | Khớp: "include additional columns in the ORDER BY clause to make the order deterministic". Trang không nói gì về chi phí offset/keyset (bài không gán claim đó cho nguồn này) |
| bulk | insert-optimization.html | multi-row INSERT giảm overhead | Khớp: "use INSERT statements with multiple VALUES lists" |
| replication | replication.html | ghi về source, đọc replica; async mặc định | Khớp |
| partition | partitioning-limitations.html | giới hạn FK | Khớp, nhưng bài diễn đạt mơ hồ (xem DB-04) |
| ddl | innodb-online-ddl-operations.html | INSTANT/INPLACE/COPY; đổi kiểu cột rebuild | Khớp: "Changing the column data type is only supported with ALGORITHM=COPY." Phần MDL nên thêm innodb-online-ddl-performance.html |
| implicit | implicit-commit.html | nhiều DDL implicit commit | Khớp |
| backup | backup-and-recovery.html | PITR cần backup + log | Trang chương chỉ có mục lục; nên trỏ thêm point-in-time-recovery.html |
| security | security.html | binding, quyền tối thiểu | Chỉ nói chung ("preventing SQL injections", "not granting unnecessary privileges"); nên trỏ secure-client-programming.html ("Use a PreparedStatement object and placeholders") và prepare.html |
| optimization | optimization.html | dùng cho câu sharding/pool | Trang chương tối ưu, **không đỡ** nhận định sharding/pool; chấp nhận như nguồn "đo trước", không phải bằng chứng cho sharding |

Ghi chú: các mục "nên thêm nguồn" ở trên không tính là finding nội dung.

## Nghi vấn chưa kiểm chứng

- `database-four-minutes`: số liệu "khoảng 80.000 xuống dưới 1.000 hàng", "4 phút → 0,5 giây" là dữ liệu case người học cung cấp, không có nguồn ngoài để kiểm.
- EXPLAIN ANALYZE với multi-table UPDATE/DELETE: tài liệu 8.4 chỉ nói lệnh "runs a statement", không nói rõ dữ liệu có bị thay đổi thật hay không. Cách nói hiện tại của bài ("phải đánh giá tác động trước khi chạy") là an toàn. Không đề xuất sửa.
- Thứ tự cột `(status, created_at, id)` ở concept composite: trong InnoDB, PK đã ngầm có trong secondary index, nên thêm `id` tường minh không sai nhưng có thể thừa. Chưa kiểm hệ quả đến `key_len` hay plan trong 8.4, nên không đưa thành finding.
- Ngoài phạm vi kỹ thuật DB: id câu hỏi `database-partition-shard` trùng chuỗi với id group/lesson `database-partition-shard` (do `defineStudySubject` sinh id group = `database-` + `chapter.id`). Nếu UI lưu tiến độ chung một không gian key, hai mục có thể đè nhau. Chưa kiểm `app.js`.

## Điểm tốt nên giữ

- Tách đúng deadlock (rollback cả transaction) với lock wait timeout (mặc định chỉ rollback statement), khớp §17.20.5.
- Ví dụ keyset viết dạng `OR`/`AND` thay vì row constructor `(a,b) < (x,y)`. Đây đúng là dạng MySQL khuyên dùng để tận dụng index (row-constructor-optimization.html).
- "Index kém có thể làm lock nhiều hơn dự kiến" khớp innodb-locks-set.html ("every row of the table becomes locked").
- Cảnh báo đổi VARCHAR → DATETIME là "lock/rebuild" đúng với 8.4 (ALGORITHM=COPY, không cho DML đồng thời). Expand–migrate–contract là hướng đúng.
- Giữ nhất quán ranh giới local transaction / API ngoài, snapshot / locking read, và các câu có điều kiện ("thường", "có thể") đúng chỗ.

## Coverage

**Lesson (13)**: database-model, database-sql, database-transaction, database-isolation, database-locking, database-index, database-query-plan, database-pagination, database-batch-pool, database-replication, database-partition-shard, database-migration, database-operations. Mỗi lesson đã đọc overview, problem, solution, 2 concept (đủ field), workflow, tradeoffs, sources; đọc cả 4 khối `example` (sql, locking, query-plan, pagination).

**Câu hỏi (39)**:
- model: database-keys, database-normalization, database-duplicate-points
- sql: database-left-join, database-null-count, database-report-wrong
- transaction: database-acid, database-tx-boundary, database-commit-timeout
- isolation: database-isolation-level, database-mvcc, database-rr-doublebooking
- locking: database-lock-choice, database-deadlock, database-lock-pool
- index: database-index-why, database-composite, database-index-still-slow
- query-plan: database-explain, database-sargable, database-four-minutes
- pagination: database-keyset, database-nplusone, database-page-missing
- batch-pool: database-bulk-size, database-pool-size, database-csv-params
- replication: database-read-replica, database-replica-backup, database-missing-new-booking
- partition-shard: database-partition-shard, database-shard-key, database-partition-no-gain
- migration: database-expand-contract, database-online-ddl, database-date-migration
- operations: database-backup-goal, database-sql-injection, database-timeout-triage

Không nằm trong phạm vi lần này: `database-project.js` (case dự án).

## Kết quả sửa (01/12/2026)

Chỉ sửa `content/database.js`. Không đổi chapter, lesson, concept, câu hỏi hay id nào (vẫn 39 câu); mọi concept vẫn có ≥ 3 rule không trùng.

**Đợt 1**

- DB-01 — Đã sửa:
  - `database-isolation`, concept RC/RR, `rules[2]` → nêu next-key/gap lock ở RR, RC tắt gap lock, phantom với locking read, nhả lock hàng không khớp.
  - `database-isolation-level` `minimum` → thêm khác biệt về khóa.
  - `database-locking`, concept locking read, `rules[1]` → khóa mọi record bị quét, gap lock không chặn nhau nhưng chặn INSERT, mẫu "FOR UPDATE rồi INSERT" có thể deadlock.
- DB-02 — Đã sửa:
  - Concept "Consistent read, locking read và MVCC" `rules[1]` → snapshot chỉ cho SELECT thường, DML/locking read thấy bản mới nhất, lost update, cách tránh, kèm nhãn PostgreSQL.
  - `database-isolation-level` `deepAnswer` → thêm cùng ý.
  - Nguồn thêm `consistent`, `lockingreads`, `pgiso`.
- DB-03 — Đã sửa: `database-duplicate-points` `middle[2]` → duplicate key chỉ rollback câu INSERT, transaction vẫn mở; INSERT khóa trước hoặc rollback cả transaction. Nguồn thêm `errors`.
- DB-04 — Đã sửa:
  - Concept "Partition và pruning" `rules[2]` → unique/PK phải chứa cột partition, không FK.
  - `practicalExample` → nêu hệ quả với UNIQUE chống cấp trùng.
  - Nguồn lesson thêm `partitionkeys`.
- DB-05 — Đã sửa:
  - Concept "Online DDL và metadata lock" `meaning` → ALTER chờ MDL chặn mọi query mới.
  - Thêm rule thứ 4 về `lock_wait_timeout` (mặc định 1 năm).
  - `database-online-ddl` `middle[1]` → thêm cùng ý.
  - Nguồn thêm `ddlperf`, `lockwait`.
- Nguồn `nulls` — Đã sửa: thêm key `aggregate` (aggregate-functions.html) vào lesson `sql` và `database-null-count`. Giữ `nulls` cho phần IS NULL.
- Nguồn `index` — Đã sửa: thêm key `skipscan` (range-optimization.html) vào lesson `index` và `database-composite`. Giữ `index` cho leftmost prefix, vì `database-project.js` cũng dùng key này.
- Nguồn `backup` — Đã sửa: thêm key `pitr` (point-in-time-recovery.html) vào lesson `replication`, `operations` và `database-replica-backup`.
- Nguồn `security` — Đã sửa: trỏ key `security` sang secure-client-programming.html (placeholder/SQL injection). Thêm key `privileges` (security-guidelines.html, quyền tối thiểu) vào lesson `operations` và `database-sql-injection`.
- Nguồn `optimization` — Sửa một phần:
  - Đã sửa phần pool: thêm key `poolsizing` (HikariCP wiki "About Pool Sizing") vào lesson `batch-pool`, và thay `optimization` bằng `poolsizing` ở `database-pool-size`.
  - Bỏ qua phần sharding: refman MySQL không có trang về sharding. `optimization` được giữ ở lesson `partition-shard` và câu `database-partition-shard` chỉ cho ý "đo/tối ưu trước khi scale"; nhận định sharding vẫn là kiến thức kiến trúc chung, chưa có nguồn chính thức.

**Đợt 2**

- DB-06 — Đã sửa: concept "Parameterized query…" `rules[0]` và `database-sql-injection` `minimum` → placeholder không dùng cho tên bảng/cột/keyword. Nguồn thêm `prepare`.
- DB-07 — Đã sửa:
  - Concept "Replica lag và read-your-writes" `meaning` → semi-sync chỉ chờ relay log, không chờ apply.
  - `database-missing-new-booking` `deepAnswer` → thêm cách dùng `WAIT_FOR_EXECUTED_GTID_SET`.
  - Nguồn thêm `semisync`, `gtid`.
- DB-08 — Đã sửa: `database-index-still-slow` `middle` thêm một ý về `type=index`, `rows × filtered`, `Using index` khác `Using index condition`. Nguồn thêm `explainout`.
- DB-09 — Đã sửa:
  - `database-composite` `minimum` → lookup cần leftmost prefix; ngoại lệ là skip scan (có điều kiện) hoặc full index scan khi index phủ.
  - Concept composite `meaning` → chỉnh cho khớp.
- DB-10 — Đã sửa: `database-deadlock` `minimum` → khi detection bật, deadlock luôn rollback cả transaction; tách rõ với lock wait timeout và `innodb_deadlock_detect`. Nguồn thêm `errors`, `deaddetect` cho câu hỏi và lesson `locking`.

**Kiểm thử** (chạy tại `D:\life-os\study-tech`, cả sau đợt 1 và sau đợt 2, đều PASS):

```
PASS: 8 subjects, 139 complete lessons, 327 concepts, 411 questions, 23 project cases / 78 project questions; 12 Fresher lessons / 36 questions only in Web & API, unchanged 24 Middle lessons, safe IDs and valid sources.
PASS: portable debate prompt, level/source preservation, open-ended interview instructions and no AI/network integration in published scripts.
```
