# Việc đang dở (cập nhật 01/12/2026)

## Đã xong
- Rà soát 7 phạm vi (Spring, Java, Web & API Middle/Fresher, Database, 23 case): xem `SUMMARY.md` và báo cáo từng môn.
- Đã sửa 52 finding kiến thức trong `content/database.js`, `java.js`, `spring.js`, `web-api.js`, `web-api-fresher.js` (mỗi báo cáo có mục "Kết quả sửa"). Test `verify-content` + `verify-debate` PASS.
- Thay 15 link Spring 6.2 bị 404 trong `interview-java-spring/restful-api-web-mvc-intern-fresher.md`.
- Đính chính NESTED + JPA trong `interview-java-spring/on-tap-middle-spring.md` (Spring 6.x: cờ `true` nhưng `HibernateJpaDialect` không cấp savepoint; Spring 7: cờ mặc định `false`).

## Còn dở

### 1. Viết lại case dự án — XONG 02/12 (toàn bộ finding CA-*, CB-*)
Tất cả finding case đã sửa. CA-R01…R03 đã sửa 01/12 trong `content/redis-project.js` (case `redis-session`: SET xóa TTL/KEEPTTL; volatile-* vẫn loại phiên, tách instance, evicted_keys; failover mất lệnh logout đã OK, WAIT không loại bỏ hoàn toàn). Đối soát lại trên redis.io (EXPIRE, eviction, replication) 01/12. File này vẫn là bản người học đang sửa dở nên **chưa commit**, commit cùng phần Redis của người học. CA-K01, K02, K05 đã sửa 02/12 trong `content/kafka-project.js` (case `loyalty`: vượt max.poll.interval.ms → rebalance, xử lý lại; 1 partition/1 consumer là theo assignment, zombie consumer; InnoDB lock wait timeout chỉ rollback câu lệnh). Đối soát Kafka 4.1 consumer config + KafkaConsumer javadoc, MySQL 8.4 InnoDB error handling. CA-K03, K06, K07 đã sửa 02/12 (`kafka-project.js` + `patterns-project.js`: idempotent producer không khử được lần poller gửi lại; MANUAL_IMMEDIATE + ack trong `@Transactional` commit offset trước DB; lập lịch AWS Batch qua EventBridge Scheduler, cần xác nhận). Đính chính báo cáo K06: với `@RetryableTopic`, `ListenerContainerFactoryConfigurer` tự `setCommitRecovered(true)` (đối soát source spring-kafka main + 3.0.x), rủi ro giao lại chỉ khi tự cấu hình DefaultErrorHandler. CA-D01, D03, CB-S01 đã sửa 02/12 (`database-project.js`, `patterns-project.js`, `spring-project.js`, thêm nguồn `lockset`/`typeconv`/`funcindex` vào `database.js`): FOR UPDATE theo PK/unique chỉ khóa bản ghi tìm thấy, không index phù hợp thì khóa mọi record bị quét; so cột chuỗi với số không dùng được index, functional index chỉ dùng khi query cùng biểu thức; NOT_SUPPORTED vẫn giữ connection + row lock của transaction ngoài. Đính chính báo cáo D03: tài liệu MySQL chỉ khẳng định trường hợp chuỗi so với số, không nói về chuỗi so với ngày, nên bài không viết phần đó. CB-S02, S03, S04 đã sửa 02/12 trong case `spring-project-loyalty-outbox`: flow theo luồng thật (outbox ở phía Spring Batch, consumer ghi điểm rồi ack, outbox phía consumer chỉ là đề xuất); AFTER_COMMIT vẫn tham gia transaction cũ nhưng không commit, Spring 6.1+ chỉ cho REQUIRES_NEW/NOT_SUPPORTED trên listener (phase khác BEFORE_COMMIT, lỗi lúc khởi động — đối soát source `RestrictedTransactionalEventListenerFactory`, đăng ký mặc định trong `AbstractTransactionManagementConfiguration`), không có transaction thì listener không chạy trừ `fallbackExecution`; Hibernate tắt insert batching khi dùng IDENTITY. CB-S05, S06, J01, J02, W01…W03, K01, K02 đã sửa 02/12 (4 commit theo môn): JOIN FETCH collection + page → Hibernate cắt trang trong bộ nhớ, `fail_on_pagination_over_collection_fetch`; Boot mặc định `open-in-view=true`; `newFixedThreadPool` dùng queue không giới hạn; song song của loyalty đến từ partition/consumer concurrency; Idempotency-Key là Internet-Draft (draft-09 còn active, 422/409); CSV dưới 10 giây thì giữ đồng bộ; Boot multipart 1MB/10MB; aud phải cấu hình cả Spring lẫn Keycloak; role Keycloak cần JwtAuthenticationConverter. Câu vai trò đã thêm vào `redis-session` (chưa commit, file người học sửa dở).
Người học đã trả lời 02/12 (xem `SUMMARY.md` §7), đã áp dụng vào content:
1. Chống cấp điểm trùng **đã có thật**: unique constraint (member_id, period, point_id); point_id là ID loại điểm trong data master, bảng điểm theo tháng có PK riêng → CA-K04, CA-P01 xong.
2. Hold quá deadline **hết hiệu lực ngay** khi request khác vào T1; daily batch không phải cơ chế nhả hold → CA-D02 xong (`database-booking`, `reservation-recovery`).
3. API đặt xe **trả kết quả ngay**, không 202 (`webapi-project-booking`).
4. Người tìm member là **nhân viên vận hành** (`database-member-search`).
5. **Không** multi-tenant: đã thay hết "tenant" trong các case dự án bằng phạm vi dữ liệu/vai trò.
6. Vai trò: người học **trực tiếp triển khai**, thiết kế chủ yếu do leader (đóng góp ít). Đã thêm vào `spoken` của loyalty, database-booking, member-search, csv. Chưa thêm vào `redis-session` (file người học đang sửa dở).
Đã làm 02/12: làm mờ thông tin công khai ("nền tảng thuê xe ở thị trường nước ngoài, quy mô hàng trăm nghìn tài khoản", bỏ cụm "bạn đưa"). Lịch sử git cũ vẫn còn bản cũ. Khung nói 90 giây viết lại có sẵn ở `cases-a.md` §4.13, `cases-b.md` §4.12.

### 2. Bổ sung chủ đề còn thiếu (chưa viết)

Nguồn đối chiếu (01/12): danh sách chủ đề phỏng vấn người học dán vào chat — Load balancer & routing, JWT/Keycloak/Session, Kafka (kiến trúc, partition, consumer lag, broker, ACK, hot partition, DLQ), Saga & Outbox, Optimistic/Pessimistic lock & Redis lock, Caching, ELK, Docker Compose, N+1, Cloudinary, Index & Partition, K8s, OOP, DSA Stack/Queue/Linked list, Heap/Stack/String pool/tham chiếu, race condition/volatile/transaction, Scaling database & gRPC. Các mục không nằm trong bảng dưới đã có đủ trong app.

**Cách chạy:** mỗi phần dưới đây là **một lượt AI độc lập** (effort medium), chạy được theo bất kỳ thứ tự nào. Ưu tiên: P1 → P2 → P3 → các phần còn lại. Mỗi lượt chỉ làm phần của mình, xong thì đánh dấu `[x]` ở đây.

Quy trình chung mỗi phần:
1. Đọc `content/study-content.js` và một file môn có sẵn cùng loại để theo đúng cấu trúc (lesson + 3 câu/nhóm: lý thuyết + tình huống, đáp án ngắn, ý Middle, khung nói, câu hỏi thêm Middle+, nguồn chính thức cạnh từng phần).
2. Viết nháp `content-drafts/<ten>.js` (`const draft = { target, sources, chapters, cases }`), kiểm bằng `node content-drafts/check-draft.cjs <file>`.
3. Mở nguồn chính thức để đối soát từng nhận định (không viết theo trí nhớ); ghi điều kiện/phiên bản khi nhận định phụ thuộc cấu hình.
4. Ghép vào app; cập nhật số đếm trong `tests/verify-content.cjs` và bảng ở README; chạy `verify-content` + `verify-debate` phải PASS.
5. Commit riêng phần đó (không stage `CONTENT-REVIEW.md`, `content/redis*.js` — thay đổi riêng của người học). Push khi người học đồng ý.

Môn mới "Hạ tầng & Microservice" (P1–P4) dùng chung một file `content/infra.js` (+ `content/infra-project.js`); lượt đầu tiên chạy phần này phải tạo môn: thêm tham số prefix cho `defineStudySubject`, đăng ký trong `app.js` + `index.html`, thêm dòng vào `verify-content.cjs` và README. Các lượt sau chỉ thêm chapter.

| | Phần | Nội dung bắt buộc | Đích | Số đếm thêm |
|---|---|---|---|---|
| [x] | **P1. Docker & Compose** | `docker-image`: Dockerfile, layer/cache, multi-stage build cho Spring Boot, image vs container, volume, env. `docker-compose`: service/network/depends_on + healthcheck, chạy app + MySQL + Redis + Kafka local | infra | 2 nhóm / 6 câu |
| [x] | **P2. Kubernetes** | `k8s-basics`: Pod, Deployment, ReplicaSet, Service (ClusterIP/NodePort/LoadBalancer), Ingress, ConfigMap/Secret. `k8s-operations`: rolling update/rollback, readiness/liveness probe, resource requests/limits, HPA, graceful shutdown Spring Boot. Case đề xuất: deploy service booking lên K8s | infra | 2 nhóm / 6 câu + 1 case |
| [x] | **P3. Load balancer, routing, gateway** | `lb-routing`: L4 vs L7, thuật toán (round robin, least connections, hash), health check, sticky session và vì sao nên tránh, reverse proxy (Nginx). `gateway-discovery`: API Gateway (routing, auth, rate limit), service discovery (client-side vs server-side), so sánh với K8s Service | infra | 2 nhóm / 6 câu |
| [ ] | **P4. Logging, observability, file storage** | `logging-elk`: ELK/EFK, log có cấu trúc (JSON), correlation/trace id qua MDC. `metrics-tracing`: Actuator/Micrometer/Prometheus, distributed tracing. `file-storage-cdn`: object storage (S3/Cloudinary), upload qua signed URL hay qua server, lưu metadata trong DB, CDN cache/invalidate, biến đổi ảnh. Case đề xuất: trace một request booking qua nhiều service | infra | 3 nhóm / 9 câu + 1 case |
| [ ] | **P5. gRPC** | `grpc`: Protobuf, HTTP/2, 4 kiểu RPC (unary/streaming), so với REST (khi nào chọn, khó debug, browser), deadline/retry, backward compatibility của schema | infra | 1 nhóm / 3 câu |
| [ ] | **P6. DSA** | `dsa-stack-queue`, `dsa-linked-list` (chèn trước `java-gc`): tự cài đặt, Big-O, `ArrayDeque` thay `Stack`, `LinkedList` vs `ArrayList` thực tế, bài kinh điển (ngoặc hợp lệ, đảo list, tìm giữa/chu trình). Code mẫu đã chạy thử: `content-drafts/probes/*.java` | java.js | Java 20→22 nhóm, 60→66 câu |
| [ ] | **P7. Scaling database (sharding)** | Bài `database-sharding`: khi nào cần (sau index/cache/replica/partition), chọn shard key, hash vs range, query/JOIN/transaction qua nhiều shard, chia lại dữ liệu khi thêm node, ID toàn cục. Nối với bài partition/replica sẵn có, không lặp lại | database.js | Database 13→14 nhóm, 39→42 câu |
| [ ] | **P8. Kafka hot partition** | 1 câu tình huống: key lệch (ví dụ một khách hàng/chi nhánh quá lớn) → một partition quá tải, lag tăng; cách phát hiện (lag theo partition), cách xử lý (đổi/thêm salt vào key và đánh đổi thứ tự, tăng partition và ảnh hưởng đến mapping key) | kafka.js | Kafka 30→31 câu |

Số đếm môn mới sau P1–P5: 10 nhóm / 30 câu / 2 case — kiểm lại khi ghép.

**Đã làm 01/12: P1–P3** → `content/infra.js` (6 nhóm, 18 câu, 21 khái niệm) + `content/infra-project.js` (1 case K8s đề xuất, 3 câu). `defineStudySubject` nhận tham số `prefix`. `verify-content.cjs` tạm cho môn này < 10 nhóm; xong P4–P5 thì bỏ ngoại lệ đó. Nguồn đã đối soát 01/12: Docker (multi-stage, cache, exec form/PID 1), Compose (`service_healthy`, network), K8s (rolling 25%, Secret không mã hóa mặc định, Ingress frozen, probes, OOM/throttle, DNS Service), Nginx (`max_fails`=1, `fail_timeout`=10s), Spring Boot (graceful shutdown bật mặc định, `timeout-per-shutdown-phase`, probes Actuator). Lưu ý: `tests/verify-debate-ui.cjs` fail ở dòng 143 từ trước (HEAD `d3f4456` cũng fail), chưa sửa.

### 3. Khác
- `CONTENT-REVIEW.md`, `content/redis*.js`: thay đổi riêng của người học, chưa commit.
- Ôn phỏng vấn: câu 8 (proxy) đã hỏi 01/12, chờ trả lời; lịch ôn 1 tuần trước khi rải CV — xem `interview-java-spring/tien-do-on-tap.md`.
