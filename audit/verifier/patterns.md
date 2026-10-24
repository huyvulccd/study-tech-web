# Kiểm chứng Design pattern

Đã tự đọc đủ 10 lesson/20 concept/30 knowledge question và 3 case/9 case question, mọi field kể cả comparison, baseline `9017057`. IDs trong `coverage.json`.

## Đối chất

Agent A kết luận không có lỗi bản chất; tôi đồng ý sau đọc độc lập. Phạm vi là pattern tích hợp DB/Kafka/Redis đã chọn trong source; không yêu cầu thêm GoF vào một bài đang chủ động loại phạm vi đó.

Các phép phản kiểm: Inbox cùng DB transaction; Redis marker không atomic với DB; Outbox không tự exactly-once; key không sửa thứ tự relay; retry budget khác breaker; Saga khác rollback; lease token khác fencing; holdId/version không được khẳng định tương đương mọi fencing protocol; CQRS không bắt buộc event sourcing/store riêng.

## Bằng chứng đã mở

- [AWS Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), `Issues and considerations` và `Using an outbox table`: business data và Outbox cùng transaction, có duplicate, phải xử lý order và rollback. Bài đúng.
- [Microsoft CQRS](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs), `Separate models in a single data store`: model ghi/đọc tách logic vẫn có thể chung DB. Bài đúng; không gán Event Sourcing cho Outbox.
- [Microsoft Compensating Transaction](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction), `Solution`: bù phụ thuộc nghiệp vụ, không luôn đúng thứ tự ngược, có thể lỗi, cần lưu tiến trình và idempotency. Bài đã nêu đúng.

Loyalty/booking giữ actual; payment giữ proposal, chưa nhận triển khai Saga. Không có patch bắt buộc hoặc unresolved finding. Không chạy runtime distributed protocol; kiểm chứng dựa trên đọc source và tài liệu chính thức.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| pattern-boundary-hold | Hold lưu dữ liệu qua commit khác row lock; finalize kiểm holdId/deadline/state và mọi flow conflict cùng protocol. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-concurrency | Conditional UPDATE cần affected rows; optimistic/version không bảo vệ resource chưa có row hoặc nhiều invariant tùy ý. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-idempotency-inbox | Inbox và effect cùng local transaction; business key khác eventId; Redis marker không atomic với DB. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-outbox | Outbox business+intent cùng tx; poller/CDC vẫn cần ordering/recovery, không đổi poller thành CDC trong actual case. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-retry-resilience | Retry budget/backoff không sửa non-idempotent effect; retry topic đổi order; DLT khác completed; breaker vẫn cần timeout. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-saga | Saga không isolation/rollback ACID chung; compensation có thể lỗi, không luôn chạy ngược hoặc phục hồi y nguyên. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-cache-policy | Write-through/behind là policy có component thực; Redis SET không tự đồng bộ MySQL hoặc bảo đảm durable acceptance. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-stampede | Local single-flight không xuyên instance; soft TTL phải còn value và có hard stale deadline, không gia hạn lỗi vô hạn. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-lease-fencing | Lease token random chỉ bảo vệ release; fencing cần storage kiểm thứ tự bền, holdId/version không tương đương mọi fencing. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| pattern-cqrs | CQRS có thể chung DB, khác Event Sourcing; projection cần nguồn rebuild đủ, Outbox thường cleanup không là event store. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
