# Redis: học cơ chế qua diễn biến cụ thể

Phản hồi ngày 25/10/2026: người mới hiểu vài thuật ngữ nhưng chưa thấy Redis làm gì. Bổ sung ví dụ xuyên suốt theo Car Sharing, phân biệt việc ứng dụng làm, lệnh Redis và dữ liệu thay đổi. Chi tiết phải nằm trong popup mở bằng nút “Chi tiết cơ chế”, tránh quá nhiều nội dung trên bài chính.

## Cách trình bày

- Bài chính: tổng quan, lý do, bối cảnh ví dụ ngắn, nút mở chi tiết, nguồn và câu hỏi.
- Popup: tình huống, từ cần biết, chọn từng bước để thấy ứng dụng → lệnh → Redis xử lý → kết quả/trạng thái; có câu tự kiểm tra và giải thích.
- Redis dùng chung bối cảnh backend A/B, xe42, member17 và một Redis server; khi chuyển sang HA/Cluster phải chỉ rõ đang đổi mô hình.
- Các số/key/thời gian là minh họa cho cách hoạt động, không xác nhận cấu hình dự án production. UI hiển thị diễn biến có sẵn, không kết nối Redis hay gọi AI.
- Giữ nguyên ID bài/câu, tiến độ, bộ lọc Fresher riêng Web & API và chức năng copy; prompt/search phải bao gồm ví dụ mới.

## Đủ 13 bài

1. Redis/server ứng dụng/key/kiểu dữ liệu: ai lưu gì, ai gửi lệnh gì.
2. TTL/atomic: SET cùng hạn, GET sau hết hạn, INCR khác GET/SET.
3. Cache-aside/invalidation: miss → DB → cache → hit → update DB/delete.
4. Stampede/negative/fallback: nhiều request miss, điều phối nạp lại và giới hạn.
5. Pipeline/MULTI/EXEC/WATCH/Lua: ví dụ rõ queue/chạy/abort, không rollback runtime error.
6. Lease/lock: NX, hết hạn, chủ cũ quay lại và compare-delete không xóa lock người mới.
7. Rate limiting: đếm dùng chung, đặt hạn atomically và API quyết định 429.
8. Session: backend A tạo, backend B tra, logout/expiry và quyền.
9. Persistence/eviction: dữ liệu RAM khác snapshot/log, key còn TTL vẫn có thể bị đẩy.
10. Replication/Sentinel: write-primary, replica lag, failover không bảo đảm giữ mọi write.
11. Cluster: slot/owner, cùng hash tag, CROSSSLOT và hot key.
12. Performance: round trips/pipeline, lệnh nặng và SCAN không snapshot.
13. Pub/Sub/Streams: offline mất message, pending/ack/reclaim khác xóa entry.

## Tiến độ

- [x] Soạn đủ ví dụ và tự duyệt đúng bản chất/dễ hiểu/Middle.
- [x] Popup và nội dung bài chính gọn, truy cập bàn phím/đóng/mở đúng.
- [x] Search/copy gồm dữ liệu mới, kiểm tra tương tác và các chức năng cũ.
- [x] Đối chiếu nguồn, kiểm tra schema/prompt/DOM, build/deploy/push và xác nhận live. Không chạy lệnh trên Redis thật vì không có server sẵn; giới hạn ghi ở CONTENT-REVIEW.md.

Phát hành public `9177896a6621b1cbddb5439a9b12522522cbcd83`: Pages build đúng commit đã `built`; 26 file live khớp `dist/` sau chuẩn hóa BOM/CRLF. Kiểm tra so baseline xác nhận ID, câu hỏi, case và lý thuyết cũ không đổi; thêm walkthrough/nguồn chính thức Redis và cách mở chi tiết.
