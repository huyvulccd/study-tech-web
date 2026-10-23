# Kế hoạch nội dung Redis, Database, Design pattern

Yêu cầu: làm tuần tự đến khi hoàn tất; mỗi phần phải dễ hiểu/dễ đọc/ngắn ở từng ý, đúng bản chất, vừa Middle/Middle+. Không rút gọn thành checklist thiếu lời giải thích. Giữ giao diện sổ tay và lý thuyết trước câu hỏi.

## Quy chuẩn biên soạn và tự duyệt

- Mỗi chủ đề: định nghĩa → vấn đề/vì sao tồn tại → cơ chế và quy tắc → ví dụ có bên thực hiện, dữ liệu và kết quả → giới hạn → câu hỏi.
- Mỗi khái niệm: định nghĩa đủ để nói khi phỏng vấn, lý do tồn tại, quy tắc, ví dụ thực tế và câu trả lời mẫu.
- Câu hỏi có nhãn lý thuyết/tình huống, trả lời ngắn, nền tảng giải thích, ý Middle cần nêu, khung nói, câu hỏi sâu Middle+ và nguồn chính thức.
- Middle+ là phần mở thêm; không bắt học thuật toán nội bộ, tuning hạ tầng chi tiết hoặc chứng minh hệ phân tán.
- Tự hỏi sau mỗi phần: (1) người mới đọc có hiểu thuật ngữ trước khi gặp ví dụ không? (2) đảm bảo có nêu phạm vi/điều kiện không? (3) chiều sâu có phục vụ quyết định của backend Middle không?
- Ví dụ bám Car Sharing: member, reservation, vehicle, loyalty, session. Phân biệt việc đã làm với đề xuất. Không suy diễn traffic, config hoặc số đo chưa có.
- Database lấy MySQL 8.4/InnoDB làm bối cảnh rõ ràng; nguyên lý SQL chung được phân biệt với hành vi riêng MySQL. Redis nêu phiên bản/phạm vi khi cần.
- Dùng message, không dùng “bản tin”. Không hứa exactly-once cho DB/API, lock Redis tuyệt đối an toàn, TTL xóa đúng thời điểm hay replica nhất quán tức thì.

## Thứ tự công việc

1. [x] Redis: vai trò và kiểu dữ liệu; TTL/atomic command; cache consistency; stampede và lỗi cache; transaction/Lua; distributed lock; rate limiting; session/security; persistence/eviction; replication/Sentinel/Cluster; performance và Pub/Sub/Streams. Rà nội dung, thêm case dự án có căn cứ.
2. [x] Database: mô hình/constraint; SQL JOIN/NULL; transaction/ACID; isolation/MVCC; locking/deadlock; index; EXPLAIN và tối ưu query; pagination; bulk/batch/connection; replication/consistency; partition/sharding; migration; backup/security/operations. Rà nội dung, thêm case dự án có căn cứ.
3. [x] Design pattern: ưu tiên DB/Kafka/Redis: transaction boundary và logical hold; optimistic/pessimistic concurrency; idempotency/inbox; outbox/CDC; retry/DLT; Saga/compensation; cache-aside và cập nhật cache; chống stampede; lease/fencing; CQRS/read model. So sánh lựa chọn, cửa sổ lỗi, liên kết kiến thức; không thêm GoF lúc này.
4. [x] Dùng chung renderer cho bốn môn có nội dung; giữ nguyên tiến độ Kafka và các bộ lọc; mở rộng tìm kiếm, phần dự án.
5. [x] Kiểm tra dữ liệu/nguồn/thuật ngữ, tìm kiếm và bộ lọc từng môn, lưu/khôi phục, nội dung cũ Kafka. Cập nhật README và tự duyệt ba tiêu chí lần cuối.

## Ghi nhận tiến độ

- Bắt đầu: đã đọc cấu trúc; renderer hiện gắn cứng với Kafka, cần tổng quát hóa sau khi soạn lần lượt các bộ dữ liệu.
- Chưa có thay đổi nội dung Java, Keycloak hoặc GoF; giữ ngoài phạm vi yêu cầu này.
- Redis: đã soạn 13 chủ đề / 39 câu hỏi, 27 khái niệm và 2 case dự án. Tự duyệt: định nghĩa trước ví dụ; TTL/eviction, transaction/Lua, lease/failover và session có phạm vi rõ. Chưa nối UI cho môn mới; tiếp tục Database rồi tổng quát hóa renderer.
- Database: đã soạn 13 chủ đề / 39 câu hỏi, 26 khái niệm, ví dụ SQL và 3 case có căn cứ. Tự duyệt: tách snapshot/locking read, deadlock/timeout, index được dùng/hiệu quả, batch/transaction, replica/backup; không bịa SQL/config thật. Tiếp tục pattern DB/Kafka/Redis.
- Design pattern: đã soạn 10 chủ đề / 30 câu hỏi, 20 khái niệm và 10 bảng lựa chọn. Chỉ DB/Kafka/Redis, chưa có GoF. Tự duyệt: pattern không thay invariant; Outbox khác Inbox, Saga khác rollback, cache policy khác transaction, fencing chỉ có tác dụng khi đích kiểm tra. Tiếp theo nối UI chung và rà dữ liệu toàn bộ.

- Hoàn tất: renderer dùng registry 4 môn, ID có prefix, tìm kiếm cả hỏi sâu/ví dụ/bảng lựa chọn và case. Giữ ID/tiến độ Kafka cũ. Java/Keycloak/GoF vẫn ngoài phạm vi.
- Kiểm tra đã qua: cấu trúc 48 bài, 118 khái niệm, 138 câu kiến thức, 12 case/45 câu dự án; DOM kiểm tra chuyển môn, filter, search, mở/đóng, lưu/khôi phục, storage lỗi, escape nội dung. Tự duyệt chi tiết ở CONTENT-REVIEW.md.
- Giới hạn xác minh: chưa có browser preview để kiểm tra trực quan; không có code/config production để xác nhận thông tin ngoài mô tả dự án. Không còn phần việc phát triển nào trong ba môn này đang chờ duyệt.
