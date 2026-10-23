# Tự duyệt nội dung

## Ba tiêu chí áp dụng

| Phần | Dễ hiểu và gọn từng ý | Đúng bản chất | Phạm vi Middle/Middle+ |
| --- | --- | --- | --- |
| Redis | Bắt đầu key/value và kiểu dữ liệu, sau đó TTL/cache rồi concurrency/HA; ví dụ member, xe, session | TTL khác eviction; command atomic khác chuỗi lệnh; MULTI/Lua không rollback kiểu SQL; lease không tự dừng holder; replication có lag | Lệnh và failure thường gặp là cốt lõi; fencing/Cluster là phần giải thích lựa chọn, không yêu cầu chứng minh thuật toán |
| Database | Schema → SQL → transaction/isolation/lock → index/plan → batch/scale/operations | RR không tự chống double booking; snapshot khác locking read; key trong EXPLAIN chưa chứng minh nhanh; chunk khác transaction; replica khác backup | Không ép nhớ thuật toán page/undo nội bộ hoặc mọi tham số DBA; có conditional update, plan và failure để bảo vệ thiết kế |
| Design pattern | Mỗi mục đi từ vấn đề rồi cơ chế, ví dụ và bảng lựa chọn | Outbox không loại duplicate; Inbox phải gắn hiệu ứng; Saga không rollback từ xa; cache không atomic với DB; fencing cần nơi ghi kiểm tra | Tập trung DB/Kafka/Redis, có phương án đơn giản hơn và điều kiện không nên dùng; chưa thêm GoF/Event Sourcing chi tiết |

## Những chỗ đã sửa khi rà

- Primary key: tối đa một primary key được khai báo, không nói mọi bảng bắt buộc đã khai báo một khóa.
- InnoDB: khi có primary key, nó được dùng cho clustered index; secondary index không phải bản sao toàn bộ bảng.
- Bổ sung List/FIFO và giới hạn POP mất việc, tránh chỉ học String/Hash/Set rồi tưởng đã đủ kiểu dữ liệu phổ biến.
- Giải thích NULL, COUNT(*)/COUNT(cột), JOIN nhân hàng bằng SQL nhỏ; không dùng DISTINCT che lỗi.
- Định nghĩa invariant và stale trước khi dùng nhiều lần.
- Source links theo môn và prefix group riêng, tránh trỏ nhầm tài liệu Kafka cho Redis/DB.
- Phiên bản học khác phiên bản production; không bịa token format, batch runtime, pool, retry count hoặc topology.
- Case actual vẫn phân biệt chi tiết đã cung cấp với điểm cần đối chiếu code; payment/CQRS/cache mở rộng không biến thành kinh nghiệm đã triển khai.

## Kiểm tra hoàn tất

- Dữ liệu: 48 bài, 118 khái niệm, 138 câu kiến thức, 12 case / 45 câu dự án tính cả Kafka.
- Môn mới: Redis 13/39, Database 13/39, Design pattern 10/30; 8 case / 24 câu dự án mới.
- Kiểm tra JS syntax, ID duy nhất, trường bắt buộc và source reference bằng Node.
- Kiểm tra tương tác qua DOM: giữ các chức năng cũ và mở rộng theo môn, không thêm sidebar/textarea.
- Giới hạn: chưa có kiểm tra trực quan browser hoặc kiểm chứng config/code production của dự án; dữ liệu production chỉ dựa trên mô tả người học.

## Bổ sung Keycloak — 24/10/2026

- 13 bài / 32 khái niệm / 39 câu kiến thức; 2 case đề xuất / 6 câu dự án. Tổng mới: 61 bài / 150 khái niệm / 177 câu / 14 case / 51 câu dự án.
- Dễ đọc: giải thích IAM, OAuth2/OIDC, token và vai trò giao thức trước khi dùng realm/client/scopes. Mỗi khái niệm có lý do, ít nhất ba quy tắc, ví dụ cụ thể và câu nói mẫu. Mỗi bài có hai câu lý thuyết và một tình huống.
- Đúng bản chất: public/confidential theo khả năng giữ credentials; service token không tự đại diện user; PKCE khác state/nonce; JWT ký không che dữ liệu; issuer khác audience; role namespace khác authority Spring; ownership kiểm tra ở service; logout/đổi role không tự sửa JWT đã phát; SSO không chia sẻ một token cho mọi client.
- Middle/Middle+: học flow, validation, phân quyền và failure thường gặp. Câu đào sâu nói về lựa chọn, cache khóa, refresh race và ranh giới trust; không yêu cầu custom SPI/SAML/cluster. Federation chỉ ở mức nhận diện và phân biệt với brokering.
- Ví dụ Spring: Resource Server hiện đại, explicit audience, converter giới hạn đúng API, rule authority khớp tên. Nêu điều kiện tắt CSRF, không áp máy móc cho cookie/BFF; lược imports và không coi đoạn minh họa là ứng dụng hoàn chỉnh.
- Nguồn: đối chiếu Keycloak Admin/Securing Apps/Upgrading, Spring Resource Server/Method Security, OIDC Core/Logout và RFC 6749/7636/7519/9700. Tài liệu latest không dùng để xác nhận config production.
- Dự án: chỉ tái sử dụng bối cảnh Redis/session/Spring Security/mobile-web đã mô tả; Keycloak là proposal có nhãn rõ. Không bịa migration, topology, SLA hoặc số đo mới.
- Kiểm tra: schema/ID/nguồn, prompt và build tĩnh đạt; jsdom xác nhận 13 bài Keycloak có lý thuyết trước câu hỏi, 26 câu lý thuyết / 13 tình huống, tìm kiếm/tiến độ; copy toàn bộ 61 bài / 14 case, fallback và không gọi mạng. Chưa kiểm tra trực quan browser hoặc chạy một ứng dụng Spring/Keycloak thật.
