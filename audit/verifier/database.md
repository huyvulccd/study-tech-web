# Kiểm chứng Database

Đã tự đọc đủ 13 lesson/26 concept/39 knowledge question và 3 case/9 case question, mọi field, baseline `9017057`. IDs trong `coverage.json`.

## Đối chất

Agent A kết luận không lỗi bản chất. Tôi thử phản kiểm các điểm hay sai và đồng ý: snapshot RR không phải mọi read cùng thế giới; lock timeout khác deadlock victim; composite index sau range vẫn có vai trò; EXPLAIN ANALYZE thực thi; keyset không phải snapshot; online DDL vẫn có lock/tài nguyên; logical hold khác row lock.

## Bằng chứng đã mở

- [MySQL 8.4 Consistent Nonlocking Reads](https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html), §17.7.2.3: snapshot RR ở consistent read đầu tiên; RC mỗi statement có snapshot mới; query thấy thay đổi của chính transaction nên không thể nói tuyệt đối một thế giới. Nội dung khớp.
- [MySQL 8.4 InnoDB Error Handling](https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html), §17.20.5: deadlock rollback cả transaction, lock wait timeout mặc định rollback statement; tùy innodb-rollback-on-timeout. Bài đã nói rõ khác biệt và yêu cầu kết thúc đúng transaction trước retry.
- [MySQL 8.4 EXPLAIN](https://dev.mysql.com/doc/refman/8.4/en/explain.html), EXPLAIN ANALYZE: actual execution có rows/loops/time. Nội dung không coi đây là thao tác chỉ đọc metadata vô hại.

Ba case actual giữ các số đã cung cấp, phân biệt config chưa biết và phương án minh họa. Không phát minh index, pool size, transaction isolation production hoặc traffic từ số tài khoản.

Kết luận: không patch bắt buộc, không unresolved finding. Đây là kiểm nội dung/tài liệu; không chạy InnoDB đồng thời hay benchmark các số dự án.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| database-model | MySQL unique có nhiều NULL; FK không biết toàn business; unique vehicle_id không giải mọi overlap thời gian. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-sql | WHERE có thể loại NULL của LEFT JOIN; COUNT(*) khác COUNT(id); SUM DISTINCT amount có thể gộp payment khác nhau. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-transaction | SQL xong khác commit; COMMIT timeout chưa rõ kết quả; nhiều DDL implicit commit; DB rollback không HTTP rollback. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-isolation | InnoDB RR snapshot consistent read khác locking read và tự ghi; MVCC không loại mọi lock/race. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-locking | FOR UPDATE cần tx phù hợp; optimistic kiểm affected rows; deadlock rollback tx khác lock-timeout statement. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-index | Covering theo query; range không làm mọi cột sau vô ích; leftmost không thành khẩu quyết mọi trường hợp. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-query-plan | EXPLAIN estimate khác actual; ANALYZE chạy query; filesort không tự chứng minh disk; function/cast có ngoại lệ index. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-pagination | Keyset cần sort duy nhất/filter khớp, không snapshot; JOIN collection có thể phá LIMIT; N+1 không tự cần Redis. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-batch-pool | Batch khác commit/chunk; số parameter theo statement/driver; tăng pool không sửa DB capacity hoặc param limit. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-replication | Replica lag khác snapshot cũ; pin primary theo thời gian là heuristic; replica không thay backup/PITR. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-partition-shard | Partition pruning cần predicate phù hợp; sharding đổi authority/tx; không kết luận scale chỉ từ số hàng. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-migration | Online DDL vẫn có metadata lock/tài nguyên; expand-contract phải xử lý concurrent writes và dữ liệu bẩn. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| database-operations | Bind values không bind identifier tùy ý; allowlist sort; heap/CPU thấp vẫn có pool/lock wait; restore cần đối soát hệ ngoài. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
