# Rà soát case dự án (Java, Spring, Web & API, Keycloak) — 01/12/2026

## 1. Phạm vi và cách làm

**Phạm vi.** 11 case `status: proposal` trong 4 file: `content/java-project.js` (3), `content/spring-project.js` (3), `content/web-api-project.js` (3), `content/keycloak-project.js` (2), tổng 33 câu hỏi dự án. Đã đọc toàn bộ các trường của mỗi case: `basis`, `perspective`, `problem`, `why`, `flow`, `roles`, `implementation`, `frame`, `spoken`, `questions`, `exclusions`.

**Đã đọc để đối chiếu.** README (cấu trúc case, `status`, quy tắc số liệu, “Quy chuẩn nội dung” cho Java, Spring, Keycloak, Web & API), `content/study-content.js`, `notes.js` (cách render case và ID câu hỏi), `audit/manifest.json`. Đã đọc 4 file case khác để kiểm tra dữ kiện chung: `kafka-project.js`, `database-project.js`, `redis-project.js`, `patterns-project.js`.

**Cách làm.**
- Lăng kính A, cách kể dự án: đánh giá theo lập luận. Mỗi phần `spoken` dài 86–107 từ, tức khoảng 35–45 giây (tính ở ~150 từ/phút). UI ghi tiêu đề “Tập trả lời trong 30–60 giây” (`notes.js:56`).
- Lăng kính B, tính đúng kỹ thuật: mỗi finding đều có nguồn gốc tải trong lần chạy này (01/12/2026), trích nguyên văn không quá 2 dòng kèm URL. Với mâu thuẫn giữa case, “nguồn” là chính các dòng trong repo.
- ID câu hỏi: case dự án không có ID câu hỏi riêng. UI sinh ID `project-<caseId>-question-<n>` (`notes.js:57`), còn manifest chỉ lưu tiêu đề. Báo cáo này ghi ngắn là `<caseId>#q<n>`.
- Không sửa, stage hay revert file nào ngoài báo cáo này. Không chạy lệnh git.

## 2. Bảng tổng quan

| Case id | Tiêu đề | Status | Điểm trình bày (1–5) | Lý do một dòng | Finding KT |
|---|---|---|:-:|---|:-:|
| java-project-csv | CSV theo lô: collection, duplicate & giới hạn RAM | proposal | 3 | Neo được vào CSV thật nhưng không dùng số liệu thật (3 phút → <10 giây, >10.000 dòng). Lời nói dùng “em dùng”, dễ bị hiểu là đã làm. | 0 |
| java-project-batch-concurrency | Batch loyalty: concurrency có giới hạn & lỗi task | proposal | 2 | Đề xuất executor trong JVM cho luồng vốn đã song song theo Kafka partition. Chưa trả lời “vì sao cần thêm executor”. Lời nói chủ yếu là các câu “không”. | 2 |
| java-project-context-resource | Worker tái sử dụng: context, session & resource | proposal | 2 | Hoàn toàn giả định: chưa có executor hay ThreadLocal thật, không có tình huống kích hoạt. Hợp làm câu hỏi kiến thức, khó kể thành chuyện dự án. | 0 |
| spring-project-booking | Booking: coordinator ngoài transaction và hai ranh giới ghi ngắn | proposal | 4 | Dựa trên booking thật, có quyết định và trade-off rõ, câu hỏi sát. Câu “cần đối chiếu code thực” không hợp với việc người kể là người đã làm booking. | 1 |
| spring-project-member-query | Tìm member: DTO/fetch plan, pagination & persistence lifecycle | proposal | 3 | Dễ kéo câu chuyện sang N+1, trong khi nguyên nhân thật là function trên cột VARCHAR và composite index. Thiếu số liệu 4 phút → 0,5 giây. Tự thêm khái niệm “tenant”. | 2 |
| spring-project-loyalty-outbox | Loyalty/outbox: commit, event & side effect sau DB | proposal | 2 | Chỗ đặt outbox khác case Kafka actual: producer Spring Batch so với worker ghi điểm. Người phỏng vấn đã nghe case Kafka sẽ bắt được ngay. | 3 |
| webapi-project-booking | Tạo booking: DTO, validation, conflict & retry sau timeout | proposal | 4 | HTTP semantics và idempotency chắc. Lại thêm “pending/202” cho booking mà chưa nói luồng thật là đồng bộ hay bất đồng bộ. | 1 |
| webapi-project-members | Tìm member: query DTO, pagination & quyền dữ liệu | proposal | 3 | Contract tốt nhưng không nối với số liệu tối ưu thật. Dùng “tenant”, khái niệm không có trong mô tả dự án. | 0 |
| webapi-project-csv | CSV import/export: file input, job API & kết quả có quyền | proposal | 3 | Thiết kế job 202 tốt, nhưng CSV thật đã còn <10 giây nên cần nói điều kiện nào mới cần job bất đồng bộ. | 2 |
| keycloak-project-central-login | Đăng nhập tập trung cho mobile, web và API | proposal | 3 | Rõ là đề xuất và đúng iss/sub. Thiếu lý do nghiệp vụ để thay Redis session. Câu mở “chưa xác nhận dùng Keycloak” nghe lạ. | 2 |
| keycloak-project-service-auth | Quyền service và quyền người khởi tạo thao tác | proposal | 3 | Tách user và service rõ. Topology gateway, payment hay refund đều giả định. Thiếu cơ chế role → authority cụ thể. | 1 (K02 dùng chung) |

Không thấy chỗ nào dùng sai nghĩa các con số 700.000, 100.000, 400.000 hay 20. Trong 4 file này, chỉ `java-project-batch-concurrency.basis` nhắc 100.000 và 400.000, và đã chặn đúng: “không suy thành RPS hoặc cấu hình production”.

## 3. Findings kỹ thuật

### CB-S01: NOT_SUPPORTED chỉ suspend, connection và row lock của transaction ngoài vẫn bị giữ
- **Mức:** Thiếu điều kiện
- **Vị trí:** `spring-project-booking#q3`
- **Trích:** “Không. Suspend transaction ngoài không đồng nghĩa tài nguyên ngoài đã được trả pool.”
- **Vì sao:** Câu trả lời đúng nhưng nói nhẹ hơn thực tế. Tài nguyên của transaction ngoài vẫn gắn với nó, gồm connection và cả row lock mà T ngoài đã lấy. Vì vậy đặt NOT_SUPPORTED quanh lời gọi HTTP bên trong một transaction booking không giải quyết được giữ lock qua validation dài, và đây chính là điểm của case.
- **Nguồn:**
  - Propagation javadoc: “Execute non-transactionally, suspend the current transaction if one exists.” https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/Propagation.html
  - Reference, phần REQUIRES_NEW (cùng cơ chế suspend): “The resources attached to the outer transaction will remain bound there while the inner transaction acquires its own resources such as a new database connection.” https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html
- **Đề xuất sửa:** “Không. NOT_SUPPORTED chỉ tạm treo transaction ngoài. Connection và row lock mà nó đã lấy vẫn bị giữ tới khi nó commit hoặc rollback. Muốn nhả lock trước bước dài thì T1 phải commit thật, nghĩa là coordinator gọi HTTP phải nằm ngoài mọi transaction.”

### CB-S02: Chỗ đặt outbox mâu thuẫn với case Kafka loyalty (actual)
- **Mức:** Mâu thuẫn giữa case
- **Vị trí:** `spring-project-loyalty-outbox`, các trường `flow[1..3]`, `why`, `spoken`
- **Trích:** flow: “Service qua transaction boundary kiểm tra idempotency/kỳ/member.” → “Ghi dữ liệu nghiệp vụ và outbox intent cùng local transaction phù hợp.”
- **Vì sao:** Trong case actual, outbox nằm ở phía tạo workload, tức Spring Batch. Consumer thì ghi điểm rồi ack sau commit, không ghi outbox, trừ khi cần publish failure. Case Spring lại mô tả worker kiểm tra idempotency theo member/kỳ rồi ghi “dữ liệu nghiệp vụ + outbox intent”, nghe như outbox nằm ở phía cấp điểm. Ứng viên kể cả hai case trong cùng buổi sẽ tự mâu thuẫn về kiến trúc.
- **Nguồn (repo):**
  - `kafka-project.js:27`: “Spring Batch lưu workload vào Outbox; poller lấy các dòng chưa gửi để publish.”
  - `kafka-project.js:31`: “DB transaction commit thành công rồi consumer mới acknowledge message.”
- **Đề xuất sửa:** Viết lại `flow` theo đúng luồng thật:
  1. Spring Batch step ghi workload và dòng outbox trong cùng chunk transaction.
  2. Poller claim dòng, publish, đánh dấu đã gửi.
  3. Consumer gọi service `@Transactional`, ghi điểm cùng khóa nghiệp vụ unique.
  4. Ack sau khi service trả về.

  Nếu muốn giữ ý outbox phía consumer (ví dụ phát event “đã cấp điểm”), ghi rõ đây là đề xuất thêm, không phải outbox hiện có.

### CB-S03: Contract của `@TransactionalEventListener` chưa được gọi tên
- **Mức:** Thiếu điều kiện
- **Vị trí:** `spring-project-loyalty-outbox`, `implementation[1]` (“After-commit event khác outbox bền”)
- **Trích:** “…ghi DB mới trong callback cần transaction mới đúng contract nếu thực sự cần.”
- **Vì sao:** Nội dung đúng hướng nhưng mơ hồ. Đây đúng là chỗ người phỏng vấn hỏi xoáy. Thiếu ba điều:
  - Truy cập dữ liệu trong AFTER_COMMIT vẫn tham gia transaction cũ nhưng không được commit.
  - Từ Spring 6.1, `@Transactional` trên listener chỉ hợp lệ với REQUIRES_NEW hoặc NOT_SUPPORTED.
  - Nếu publish khi không có transaction, listener không chạy, trừ khi bật `fallbackExecution`.
- **Nguồn:**
  - TransactionalEventListener javadoc: “any data access code triggered at this point will still "participate" in the original transaction, but changes will not be committed to the transactional resource.” https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/event/TransactionalEventListener.html
  - RestrictedTransactionalEventListenerFactory (since 6.1): “`Transactional` only supported with `Propagation.REQUIRES_NEW` and `Propagation.NOT_SUPPORTED`.” https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/RestrictedTransactionalEventListenerFactory.html
  - Reference: “If no transaction is running, the listener is not invoked at all” https://docs.spring.io/spring-framework/reference/data-access/transaction/event.html
- **Đề xuất sửa:** Thêm 2 point: “Ghi DB trong listener AFTER_COMMIT phải dùng `@Transactional(propagation = REQUIRES_NEW)` (Spring 6.1+ kiểm tra cấu hình này).” và “Publish ngoài transaction thì listener không chạy, trừ khi `fallbackExecution = true`.”

### CB-S04: `saveAll` và JDBC batch thiếu điều kiện IDENTITY
- **Mức:** Thiếu điều kiện
- **Vị trí:** `spring-project-loyalty-outbox`, `implementation[2]`
- **Trích:** “saveAll không cam kết JDBC batch”
- **Vì sao:** Câu này đúng, nhưng với bối cảnh khoảng 400.000 lượt ghi DB mỗi kỳ, câu hỏi tiếp theo gần như chắc chắn là “vậy làm sao để batch?”. Trên MySQL hay dùng AUTO_INCREMENT (IDENTITY), Hibernate tự tắt insert batching.
- **Nguồn:** Hibernate ORM 6.6 User Guide: “Hibernate disables insert batching at the JDBC level transparently if you use an identity identifier generator.” https://docs.hibernate.org/orm/6.6/userguide/html_single/
- **Đề xuất sửa:** Thêm point: “Insert batching cần `hibernate.jdbc.batch_size`, và bị tắt khi ID dùng IDENTITY. Đo số statement thực, không suy từ saveAll.” Không gán batch size cho production.

### CB-S05: JOIN FETCH collection cộng pagination là xử lý in-memory, không chỉ “có thể”
- **Mức:** Thiếu điều kiện
- **Vị trí:** `spring-project-member-query#q2`; `implementation[1]`
- **Trích:** “Nó có thể nhân hàng và làm pagination phải xử lý đặc biệt/in-memory.”
- **Vì sao:** Với Hibernate, kết hợp fetch join collection và limit thì Hibernate kéo toàn bộ kết quả rồi cắt trong bộ nhớ. Đây là hành vi xác định, không phải “có thể”. Có cả cấu hình để báo lỗi thay vì âm thầm làm việc này.
- **Nguồn:**
  - Hibernate 6.6: “When limits or pagination are combined with a fetch join, Hibernate must retrieve all matching results from the database and apply the limit in memory!”
  - Cùng tài liệu, mục A.17.4: `hibernate.query.fail_on_pagination_over_collection_fetch`. https://docs.hibernate.org/orm/6.6/userguide/html_single/
- **Đề xuất sửa:** “Với Hibernate, JOIN FETCH collection cộng Pageable thì limit bị áp in-memory sau khi đọc mọi hàng khớp. Nên dùng hai bước page ID rồi fetch, và có thể bật `fail_on_pagination_over_collection_fetch` để phát hiện sớm.” Câu về DISTINCT hiện tại đúng: Hibernate 6 ghi rõ “distinct should not be used for this purpose”.

### CB-S06: OSIV mặc định bật trong Spring Boot
- **Mức:** Thiếu điều kiện
- **Vị trí:** `spring-project-member-query`, `implementation[2]`; `#q3`
- **Trích:** “Rà OSIV/lazy timing, mapping JPA và namespace/phiên bản thực.”
- **Vì sao:** Đây là lý do cụ thể khiến việc “serialize entity vô tình chạy thêm SQL” xảy ra âm thầm trong app Boot. Ứng viên nên nói được giá trị mặc định thay vì chỉ “rà”.
- **Nguồn:** Spring Boot application properties: `spring.jpa.open-in-view`, “Register OpenEntityManagerInViewInterceptor. Binds a JPA EntityManager to the thread for the entire processing of the request.”, mặc định `true`. https://docs.spring.io/spring-boot/appendix/application-properties/index.html
- **Đề xuất sửa:** “Spring Boot mặc định `spring.jpa.open-in-view=true`, nên lazy load khi serialize vẫn chạy được và sinh SQL ngoài service. Kiểm tra cấu hình thật, cân nhắc tắt và map DTO trong transaction.”

### CB-J01: “Fixed worker không tự giới hạn queue factory”, câu khó hiểu
- **Mức:** Code-config sai (diễn đạt sai hoặc mơ hồ)
- **Vị trí:** `java-project-batch-concurrency`, `implementation[0].points[1]`
- **Trích:** “Fixed worker không tự giới hạn queue factory.”
- **Vì sao:** Ý đúng là `Executors.newFixedThreadPool` dùng queue không giới hạn, nên task dồn lại làm tăng RAM. Câu hiện tại đọc như “factory của queue”, khó nhắc lại khi phỏng vấn.
- **Nguồn:** Executors javadoc: “Creates a thread pool that reuses a fixed number of threads operating off a shared unbounded queue.” https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html
- **Đề xuất sửa:** “`Executors.newFixedThreadPool(n)` giới hạn thread nhưng queue không giới hạn. Muốn có backpressure thì tạo `ThreadPoolExecutor` với `ArrayBlockingQueue` có sức chứa và `RejectedExecutionHandler` rõ, ví dụ CallerRunsPolicy.”

### CB-J02: Executor trong JVM chưa được đặt vào luồng Kafka actual
- **Mức:** Mâu thuẫn giữa case
- **Vị trí:** `java-project-batch-concurrency`, các trường `flow`, `why`, `spoken`
- **Trích:** flow: “Nhận task với giới hạn inflight/queue và deadline.”; why: “Executor giúp quản lý công việc trong một JVM nếu thực sự có phần độc lập đáng chạy đồng thời.”
- **Vì sao:** Case actual nói mỗi message (khoảng 20 member) được xử lý trong một local DB transaction và ack sau commit. Case Java không nói executor đặt ở đâu: trong listener, trong Spring Batch hay ở chỗ khác. Nó cũng không nói song song hiện tại đến từ partition và concurrency của container. Nếu đặt executor trong listener, ranh giới “một message, một transaction, ack sau commit” bị phá. Q2 chỉ chạm tới ack sớm, chưa nói tới đơn vị song song.
- **Nguồn (repo):**
  - `kafka-project.js:26`: “consumer xử lý workload trong một local database transaction.”
  - `kafka-project.js:37`: “consumer chỉ acknowledge sau khi DB commit.”
- **Đề xuất sửa:** Thêm point vào `implementation[0]`: “Trong thiết kế hiện tại, đơn vị song song là partition và consumer concurrency. Chỉ cân nhắc executor bên trong một message khi có phần I/O độc lập, ví dụ gọi API cho từng member. Khi đó phải chờ đủ kết quả trước khi commit và ack.”

### CB-W01: Idempotency-Key là Internet-Draft, cần nêu semantics trùng key
- **Mức:** Thiếu điều kiện
- **Vị trí:** `webapi-project-booking`, `basis`, `implementation[1]`, `#q2`
- **Trích:** “POST /bookings, DTO, error codes và Idempotency-Key ở đây là phương án API…”; “Test … payload đổi với cùng key.”
- **Vì sao:** Case nói tới fingerprint và việc đổi payload nhưng không nói server trả gì, cũng không nói header này chưa phải RFC. Người phỏng vấn thường hỏi “POST có idempotent không, Idempotency-Key là chuẩn gì”.
- **Nguồn:**
  - RFC 9110 §9.2.2: “Of the request methods defined by this specification, PUT, DELETE, and safe request methods are idempotent.” https://www.rfc-editor.org/rfc/rfc9110.html
  - draft-ietf-httpapi-idempotency-key-header-09 (Internet-Draft, chưa thành RFC): cùng key khác payload thì “the resource SHOULD reply with an HTTP 422 status code”; request gốc đang xử lý thì “SHOULD reply with an HTTP 409 status code”. https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
- **Đề xuất sửa:** Thêm point: “POST không idempotent theo RFC 9110. Idempotency-Key là Internet-Draft (httpapi WG). Bản draft gợi ý 422 khi cùng key khác payload và 409 khi request gốc còn đang xử lý. Contract của dự án tự chốt mã trả.”

### CB-W02: Job API 202 cho CSV thiếu điều kiện kích hoạt so với số liệu thật
- **Mức:** Thiếu điều kiện (mâu thuẫn tiềm ẩn giữa case)
- **Vị trí:** `webapi-project-csv`, `problem`, `why`, `spoken`
- **Trích:** “Nếu xử lý dài thì nhận thành job bền theo contract, trả 202 với status URI thay vì giữ request vô hạn”
- **Vì sao:** Case DB actual nói CSV đã giảm từ khoảng 3 phút xuống dưới 10 giây. Nếu ứng viên đề xuất job bất đồng bộ mà không nêu điều kiện, câu hỏi đầu tiên sẽ là “dưới 10 giây thì cần 202 làm gì?”. RFC chỉ nói 202 dành cho việc xử lý ở tiến trình khác, không bắt buộc với mọi file.
- **Nguồn:**
  - RFC 9110 §15.3.3: “Its purpose is to allow a server to accept a request for some other process (perhaps a batch-oriented process that is only run once per day)” https://www.rfc-editor.org/rfc/rfc9110.html
  - Repo, `database-project.js:49`: “CSV từ khoảng 3 phút xuống dưới 10 giây”
- **Đề xuất sửa:** Thêm vào `why`: “Giữ đồng bộ khi thời gian xử lý nằm trong timeout của gateway hoặc client. Chuyển sang job 202 khi file hoặc export vượt ngưỡng đo được, khi cần retry hay resume, hoặc khi request không được giữ connection.” Không tự đặt ngưỡng cho production.

### CB-W03: Giới hạn upload mặc định của Spring Boot
- **Mức:** Thiếu điều kiện
- **Vị trí:** `webapi-project-csv`, `implementation[0]`
- **Trích:** “Giới hạn byte/request/part ở hạ tầng phù hợp…”
- **Vì sao:** Nên biết giá trị mặc định. Spring Boot giới hạn mỗi file 1MB, nên CSV lớn sẽ bị từ chối trước khi tới controller. Đây là câu “bạn đã gặp lỗi upload chưa” rất hay gặp.
- **Nguồn:** Spring Boot application properties: `spring.servlet.multipart.max-file-size`, “Max file size.”, mặc định `1MB`. https://docs.spring.io/spring-boot/appendix/application-properties/index.html
- **Đề xuất sửa:** Thêm point: “Boot mặc định `spring.servlet.multipart.max-file-size=1MB` (có thêm `max-request-size`). Vượt giới hạn là lỗi multipart trước controller, cần map sang lỗi 4xx rõ ràng.”

### CB-K01: Kiểm audience cần cấu hình cả hai phía
- **Mức:** Thiếu điều kiện
- **Vị trí:** `keycloak-project-central-login`, `flow[3]`, `implementation[1]`; `keycloak-project-service-auth#q1`
- **Trích:** “Reservation API xác minh issuer, chữ ký, thời gian và audience.” / “Backend dùng Resource Server JWT, kiểm tra audience reservation-service…”
- **Vì sao:** Thiếu hai điều kiện:
  1. Spring Resource Server mặc định chỉ kiểm iss, exp và nbf. aud phải tự cấu hình.
  2. Keycloak chỉ đưa `reservation-service` vào aud khi token có client role của client đó (Audience Resolve trong client scope `roles`) hoặc khi có Hardcoded audience mapper. Client frontend không tự nằm trong aud.

  Thiếu một trong hai thì hoặc aud không được kiểm, hoặc mọi token đều bị từ chối.
- **Nguồn:**
  - Spring Security: “Resource Server will default to verifying the `iss` claim as well as the `exp` and `nbf` timestamp claims.”; “Boot also has the `audiences` property for validating the `aud` claim” https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html
  - Keycloak Server Admin: “An Audience Resolve protocol mapper is defined in the default client scope roles. The mapper checks for clients that have at least one client role available for the current token.”; “The frontend client itself is not automatically added to the access token audience” https://www.keycloak.org/docs/latest/server_admin/index.html
- **Đề xuất sửa:** Thêm point: “Phía API cấu hình `spring.security.oauth2.resourceserver.jwt.audiences` hoặc `JwtClaimValidator` cho aud. Phía Keycloak đảm bảo aud có `reservation-service`, qua client role của client đó (Audience Resolve) hoặc Hardcoded audience mapper.”

### CB-K02: Ánh xạ role Keycloak sang authority Spring chưa có cơ chế
- **Mức:** Thiếu điều kiện
- **Vị trí:** `keycloak-project-central-login`, `implementation[1]` (“ánh xạ client roles cần thiết”); `keycloak-project-service-auth`, `implementation[1]` (“converter đúng client namespace”)
- **Trích:** “…kiểm tra audience reservation-service và ánh xạ client roles cần thiết.”
- **Vì sao:** README yêu cầu “role phải ánh xạ thành authority Spring”. Case có nhắc nhưng không nói vì sao cần làm thủ công:
  - Converter mặc định chỉ đọc `scope`/`scp` và thêm tiền tố `SCOPE_`.
  - Keycloak để realm role trong `realm_access` và client role trong `resource_access`.

  Nếu không biết điều này, `hasRole('RESERVATION_READ')` sẽ luôn trả 403.
- **Nguồn:**
  - Spring Security: “Resource Server will attempt to coerce these scopes into a list of granted authorities, prefixing each scope with the string "SCOPE_".” https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html
  - Keycloak: “By default, the Realm roles are added to the access token into the realm_access claim. The Client roles are added by default to the resource_access claim.” https://www.keycloak.org/docs/latest/server_admin/index.html
- **Đề xuất sửa:** Thêm point: “Viết `JwtAuthenticationConverter` với converter riêng đọc `resource_access.<client-id>.roles` (và `realm_access.roles` nếu cần), map thành `ROLE_*` nếu dùng `hasRole`, hoặc giữ tên gốc nếu dùng `hasAuthority`. Role chỉ là quyền chức năng, ownership vẫn kiểm ở service.”

### Các nhận định đã đối chiếu và đúng (không phải finding)

| Vị trí | Nhận định | Nguồn đã tải |
|---|---|---|
| spring-project-booking `implementation[0]`, #q1 | Self-invocation bỏ qua advice | “self invocation via an explicit or implicit `this` reference will bypass the advice.” https://docs.spring.io/spring-framework/reference/core/aop/proxying.html |
| spring-project-booking `implementation[2]` | Checked exception mặc định không rollback | “Checked exceptions that are thrown from a transactional method do not result in a rollback in the default configuration.” https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html |
| spring-project-booking `implementation[2]` | Catch không cứu được rollback-only | “A corresponding `UnexpectedRollbackException` is thrown at that point.” (tx-propagation) |
| spring-project-booking `implementation[2]` | Không mặc định lấy connection vật lý ngay | LazyConnectionDataSourceProxy: “fetching actual JDBC Connections lazily, i.e. not until first creation of a Statement.” (javadoc) |
| spring-project-member-query `implementation[2]` | readOnly chỉ là gợi ý | “it will _not necessarily_ cause failure of write access attempts.” (Transactional javadoc) |
| spring-project-loyalty-outbox #q1 | REQUIRED tham gia transaction ngoài | “a participating transaction joins the characteristics of the outer scope” (tx-propagation) |
| webapi-project-booking #q3 | 201 / 202 | RFC 9110: 201 “has resulted in one or more new resources being created”; 202 “accepted for processing, but the processing has not been completed” |
| webapi-project-booking `implementation[1]` | 409 phản ánh xung đột trạng thái thật | RFC 9110: “a conflict with the current state of the target resource” |
| webapi-project-members `implementation[0]`; keycloak central-login | Không đặt token trong URL | RFC 6750: “Bearer tokens SHOULD NOT be passed in page URLs (for example, as query string parameters).” |
| keycloak-project-central-login `implementation[0]` | Liên kết bằng iss+sub, không dùng email | OIDC Core 5.7: “the only guaranteed unique identifier for a given End-User is the combination of the iss Claim and the sub Claim.” |
| keycloak-project-service-auth `implementation[2]` | Tái dùng access token của Client Credentials | RFC 6749 §4.4.3: “A refresh token SHOULD NOT be included.” Keycloak: “token refresh is automatically disabled during service account authentication” |
| java-project-batch-concurrency | Virtual thread vẫn cần giới hạn | Executors: “The number of threads created by the Executor is unbounded.” Oracle VT guide: “you should use a construct designed specifically for that purpose: the Semaphore class.” |
| java-project-context-resource | Context không tự đi theo sang thread khác | Spring Security: “when work is done on a new `Thread`, the `SecurityContext` is lost.” |

## 4. Góp ý trình bày

### 4.0 Vấn đề chung (áp dụng cho cả 11 case)

1. **Giọng tác giả lẫn vào giọng ứng viên.** Lời nói chứa các câu mà người đã làm dự án không bao giờ nói về dự án của mình: “Dự án có mô tả lock ngắn…” (spring-booking), “chưa xác nhận dùng Keycloak” (keycloak-central-login), “cần đối chiếu code thực”, “cần xem code để xác nhận”, “Đây là phương án luyện thiết kế” (java-csv). Người phỏng vấn sẽ nghe ra là ứng viên không biết code của chính mình. Cần sửa thành: (a) phần thật thì nói thẳng, sau khi đã tự xem lại code; (b) phần đề xuất thì đặt khung một lần ở đầu.
2. **Câu rút lại ở cuối biến phần trước thành overclaim.** Phần lớn lời nói dùng thì hiện tại kiểu “em dùng…”, “em chọn…”, “em thiết kế…”, rồi câu cuối lại nói “đây là đề xuất”. Người nghe đã coi 80% phần đầu là việc đã làm, nên câu cuối nghe như đang chối. Các chỗ dễ bị hiểu là đã ship nhất:
   - java-csv: “Em dùng bộ đệm chunk… Em dùng parser CSV đúng format”
   - java-batch: “Em xem DB/API đang chịu được bao nhiêu”
   - spring-member: “Em chọn DTO hoặc fetch plan”
   - webapi-booking: “em thiết kế idempotency key có scope”
   - webapi-members: “em đề xuất criteria DTO”, chỗ này thì ổn
3. **Quá nhiều câu phủ định.** Các case liệt kê “không…, không mặc định…, chưa đủ…” dày đặc, nghe như một checklist phòng thủ. Một câu chuyện tốt cần một quyết định chính, một trade-off và một con số. Câu “không” để dành cho phần hỏi đáp.
4. **Chỉ dài 35–45 giây, chưa phải câu chuyện 2–3 phút.** Không case nào có kết quả hay phép đo (vì là proposal), cũng không có phần “nếu làm lại em sẽ…”. Nên có bản 2 phút theo nhịp:
   - Bối cảnh thật kèm số liệu thật (20 giây)
   - Vấn đề (20 giây)
   - Ràng buộc (15 giây)
   - Quyết định (25 giây)
   - Trade-off (20 giây)
   - Đo cái gì để biết đúng (15 giây)
   - Bước tiếp theo nếu được làm (15 giây)
5. **Không neo vào case actual có số liệu.** Bảng neo nên dùng:

   | Case proposal | Neo actual | Số liệu dùng đúng nghĩa |
   |---|---|---|
   | java-csv, webapi-csv | database-csv | khoảng 3 phút → dưới 10 giây; lỗi giới hạn tham số khi file trên 10.000 dòng |
   | spring-member, webapi-members | database-member-search | bảng khoảng 800.000 hàng; số hàng xử lý khoảng 80.000 → dưới 1.000; khoảng 4 phút → 0,5 giây |
   | java-batch, spring-loyalty | kafka loyalty | khoảng 100.000 member và 400.000 lượt ghi DB mỗi kỳ; khoảng 20 member/message |
   | spring-booking, webapi-booking | database-booking | hai transaction ngắn, lock User → Vehicle, logical hold |
   | keycloak-* | redis-session | access token và session với Redis, Spring Security, mobile → web |

6. **Nhất quán dữ kiện giữa các case:**
   - **“tenant”** xuất hiện 17 lần trong 4 file (Web & API 11, Spring 2, Java 2, Keycloak 2), nhưng mô tả dự án và các case actual không hề nói hệ thống multi-tenant. Hỏi “hệ thống của bạn multi-tenant à?” sẽ làm ứng viên lúng túng. Nên đổi thành “phạm vi dữ liệu theo vai trò hoặc chi nhánh”, hoặc ghi rõ đó là giả định.
   - **Admin hay nhân viên:** database-member-search viết “Admin nhập điều kiện…”, spring-member và webapi-members viết “Nhân viên…”. Nên thống nhất một vai.
   - **800.000 hàng so với 700.000 user đăng ký:** bảng member khoảng 800.000 hàng (database) lớn hơn 700.000 user đăng ký (kafka, database). Không sai, vì hai số đo hai thứ khác nhau. Nhưng phải chuẩn bị câu giải thích, ví dụ bảng có cả bản ghi đã rút, lịch sử, hoặc số liệu ở hai thời điểm khác nhau, chỉ khi đúng thực tế. Không được tự gộp hai con số.
   - **Booking đồng bộ hay 202 pending:** webapi-booking thêm trạng thái “đang xử lý”, trong khi database-booking hay kafka reservation-events kể như luồng trả kết quả trực tiếp. Phải nói luồng thật là gì trước khi đề xuất 202.
   - **Outbox:** xem CB-S02. **Executor so với Kafka partition:** xem CB-J02.
7. **Mẫu câu chuyển từ actual sang proposal mà không yếu:**
   - “Phần em đã làm là A, kết quả B. Nhìn lại, nếu yêu cầu đổi thành C thì em đề xuất D, vì E. Em sẽ đo F để quyết định.”
   - “Cái này em chưa đưa lên production. Em đã phân tích trade-off như sau…” (chỉ nói “POC” nếu thật sự có POC).
   - Tránh: “chưa xác nhận dự án dùng…”, “cần đối chiếu code thực”, “phương án luyện”, “đây là case đề xuất”.

### 4.1 java-project-csv (3/5)
- **Điểm mạnh:** Duplicate theo phạm vi chunk, file hay hệ thống được phân tích rất đúng; Q3 về split dấu phẩy là câu “bẫy” tốt.
- **Điểm yếu:**
  - Câu mở là meta (“nếu trình bày hướng Java Core, em sẽ…”).
  - Không dùng số liệu thật 3 phút → <10 giây và >10.000 dòng.
  - “Em dùng…” khiến chi tiết proposal nghe như đã làm.
  - Không có kết quả đo.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Chunk size bao nhiêu, chọn thế nào?” → Gắn với giới hạn tham số của statement (số cột × số dòng) và peak heap đo được. Không đọc ra con số production nếu không nhớ chính xác.
  - “Charset/BOM của file từ Excel?” → Xác định encoding theo nguồn file. Test BOM, ký tự đa byte và quoted newline.
  - “Duplicate toàn file mà RAM có hạn?” → Staging table cộng unique constraint hoặc upsert, không dùng một HashSet khổng lồ.
  - “Đo peak heap bằng gì?” → JFR hoặc GC log, chạy với -Xmx giới hạn, heap histogram trước và sau.

### 4.2 java-project-batch-concurrency (2/5)
- **Điểm mạnh:** Tách rõ “submit xong” với “đã commit”, Atomic với ledger bền, timeout với “chưa có side effect”.
- **Điểm yếu:**
  - Không trả lời vì sao cần executor khi Kafka đã chia việc theo partition (CB-J02).
  - Lời nói gồm 6 câu, 4 câu là phủ định.
  - Không có tình huống cụ thể nào làm chậm.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Kafka đã song song theo partition, sao còn thread pool?” → Mặc định thì không cần. Tăng container concurrency tới giới hạn partition và DB budget. Executor chỉ dùng cho I/O độc lập bên trong một message, chờ đủ kết quả rồi mới commit và ack.
  - “Pool size tính thế nào?” → Không vượt DB connection budget. Đo pool wait và lock wait, tăng từng bước.
  - “Virtual threads có giải quyết không?” → Không pool virtual thread, dùng Semaphore để giới hạn. DB pool đã đóng vai semaphore (Oracle VT guide). Ở JDK 21, `synchronized` có thể pin virtual thread.
  - “Rejection policy nào?” → CallerRunsPolicy để tạo backpressure, hoặc Abort kèm retry có kiểm soát.
  - “Shutdown giữa kỳ?” → `shutdown()` + `awaitTermination`, chỉ ack những gì đã commit, phần còn lại được giao lại.

### 4.3 java-project-context-resource (2/5)
- **Điểm mạnh:** Test “hai user trên cùng một worker, task đầu lỗi” là ý thực chiến hay.
- **Điểm yếu:**
  - Không có tình huống kích hoạt thật. Basis tự thừa nhận chưa có ThreadLocal hay executor.
  - Người phỏng vấn sẽ hỏi “ở dự án chỗ nào chạy nền?” và không có câu trả lời.
  - Hợp làm câu hỏi kiến thức hơn là case dự án.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “@Async có mang SecurityContext hay MDC không?” → Không mặc định. Dùng `DelegatingSecurityContextExecutor` (set và clear trong finally) và `TaskDecorator` cho MDC.
  - “MODE_INHERITABLETHREADLOCAL với pool?” → Giá trị chỉ được copy lúc tạo thread, sai khi dùng pool.
  - “Java 21 có gì thay ThreadLocal?” → ScopedValue, nhưng cần nói đúng trạng thái preview hay final theo phiên bản (xem mục 6).

### 4.4 spring-project-booking (4/5)
- **Điểm mạnh:** Proxy boundary, REQUIRED join, logical hold không phải row lock, T2 revalidate: đúng và đủ sâu cho Middle+.
- **Điểm yếu:**
  - Booking là case actual (database-booking), nên ứng viên phải biết code thật: tách bean hay chưa, đặt `@Transactional` ở đâu. Câu “Tên bean và cách đặt annotation ở đây là phương án cần đối chiếu code thực” là điểm trừ lớn.
  - Câu mở “Dự án có mô tả…” là giọng tác giả.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Hold hết hạn thì ai dọn? T2 lỗi thì nhả hold thế nào?” → T2 kiểm deadline. Recovery batch hằng ngày (đã có ở kafka reservation-recovery) xử lý phần còn sót.
  - “Deadlock hoặc lock wait timeout xử lý sao?” → Lock theo thứ tự User → Vehicle, retry lỗi tạm thời có backoff, mỗi lần retry đọc lại state.
  - “`@Transactional` trên method private hay final?” → Proxy không áp advice. Boot mặc định proxy theo class.
  - “Làm sao biết transaction thật sự commit lúc nào?” → Log DEBUG `org.springframework.transaction`, test transaction duration.

### 4.5 spring-project-member-query (3/5)
- **Điểm mạnh:** “Count query không phải N+1”, “EAGER không đảm bảo JOIN”, “readOnly không phải authorization”: đều phân biệt chuẩn.
- **Điểm yếu:**
  - Dễ làm người nghe nghĩ nguyên nhân 4 phút là do JPA. Lời nói nên mở bằng nguyên nhân thật: function trên cột ngày VARCHAR và composite index chưa được tận dụng.
  - Có “tenant”.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Nguyên nhân thật của 4 phút là gì?” → Dùng đúng câu của database-member-search, rồi mới nói phần JPA là các bước kiểm tra thêm.
  - “OSIV đang bật không?” → Boot mặc định bật (CB-S06).
  - “Filter động viết bằng gì?” → Specification hoặc Querydsl, sort theo allowlist.
  - “Page hay Slice?” → Slice không chạy count. Count trên bảng khoảng 800.000 hàng có thể đắt.

### 4.6 spring-project-loyalty-outbox (2/5)
- **Điểm mạnh:** “flush ≠ commit”, “AFTER_COMMIT ≠ outbox bền”, “REQUIRES_NEW cho outbox là sai semantics”: ba ý rất đáng ghi điểm.
- **Điểm yếu:**
  - Chỗ đặt outbox lệch với case actual (CB-S02).
  - Lời nói không nhắc Spring Batch tạo workload hay khoảng 20 member/message.
  - Không có số liệu.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Outbox nằm ở producer hay consumer?” → Theo case actual: producer (Spring Batch).
  - “Nhiều poller thì claim dòng thế nào?” → Claim có hạn hoặc locking read bỏ qua dòng đã bị khóa. Cú pháp cụ thể cần kiểm phiên bản DB (xem mục 6).
  - “Bảng outbox phình to thì sao?” → Đặt retention và dọn dòng đã gửi.
  - “Khoảng 400.000 lượt ghi có batch không?” → CB-S04.
  - “Listener AFTER_COMMIT ghi DB được không?” → CB-S03.

### 4.7 webapi-project-booking (4/5)
- **Điểm mạnh:** Lấy actor từ principal thay vì từ JSON, “@Valid không chứng minh xe còn trống”, timeout sau commit: rất đúng trọng tâm.
- **Điểm yếu:**
  - Trạng thái pending/202 cho booking chưa được nối với luồng thật.
  - Chưa nói hold hết hạn ở T2 thì trả status gì.
  - Idempotency-Key chưa nêu trạng thái chuẩn hóa (CB-W01).
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Validation dài thì client chờ đồng bộ hay nhận 202?” → Nói luồng thật trước. 202 chỉ là phương án khi thời gian vượt timeout của client.
  - “Hold hết hạn ở T2 trả gì?” → 409 kèm problem type riêng (RFC 9457), client chọn lại xe.
  - “Lưu idempotency record ở đâu, bao lâu?” → Bảng DB với unique (actor, key), ghi cùng transaction với booking, retention theo contract.
  - “Cùng key khác body?” → Theo draft là 422, request gốc đang chạy thì 409.

### 4.8 webapi-project-members (3/5)
- **Điểm mạnh:** Áp scope vào cả count và data, sort theo allowlist, “cursor không phải permission”.
- **Điểm yếu:** Không nối với 4 phút → 0,5 giây. Dùng “tenant” dày đặc. Chưa có phần đo kết quả.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Offset trang sâu chậm thế nào? Keyset khi sort nhiều cột?” → Keyset trên (sort columns, id) có index phù hợp.
  - “Tenant lấy từ đâu?” → Bỏ hoặc nói rõ là giả định.
  - “Bỏ total count được không?” → Có thể dùng has-next nếu UX chấp nhận.

### 4.9 webapi-project-csv (3/5)
- **Điểm mạnh:** “Không chèn ProblemDetail vào file đang stream”, “ID khó đoán không thay authorization”, cancel requested khác cancelled.
- **Điểm yếu:** Chưa nói vì sao cần job khi CSV thật đã dưới 10 giây (CB-W02). Thiếu giá trị upload mặc định (CB-W03).
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Export stream có giữ transaction hoặc connection suốt lúc tải không?” → Đọc theo trang hoặc cursor có giới hạn, hoặc tạo file trước rồi mới tải.
  - “Tên file tiếng Nhật trong Content-Disposition?” → Dùng `filename*` với UTF-8 theo RFC 6266.
  - “File quá 1MB bị chặn ở đâu?” → Lỗi multipart của Boot, trước controller.

### 4.10 keycloak-project-central-login (3/5)
- **Điểm mạnh:** iss+sub thay cho email, “không đưa token vào URL”, “SSO không tự xảy ra giữa mobile và web”: đúng chuẩn.
- **Điểm yếu:**
  - Không có lý do nghiệp vụ để thay hệ thống Redis session đang chạy. Câu “Nếu hệ thống hiện tại đáp ứng đủ… chưa có lý do thay” trung thực nhưng làm câu chuyện mất động lực.
  - Câu mở “chưa xác nhận dùng Keycloak” nghe lạ.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Vì sao cần Keycloak?” → Nêu điều kiện kích hoạt: thêm client mới, yêu cầu MFA hoặc SSO, nhiều nhóm phải duy trì logic login.
  - “aud có reservation-service bằng cách nào?” → CB-K01.
  - “Role sang authority thế nào?” → CB-K02.
  - “Logout rồi access token còn dùng được không?” → TTL ngắn, cộng back-channel logout hoặc introspection khi cần thu hồi ngay. Nối với câu tương ứng ở redis-session.

### 4.11 keycloak-project-service-auth (3/5)
- **Điểm mạnh:** Câu “Client Credentials chứng minh service, không chứng minh nhân viên” cùng ý idempotency cho refund rất tốt.
- **Điểm yếu:** Topology (gateway, payment-service, refund) là giả định chồng lên một case payment cũng là proposal. Chưa nói cơ chế cụ thể của Spring client.
- **Câu hỏi xoáy chưa chuẩn bị:**
  - “Token service cache hay refresh thế nào?” → Client Credentials không có refresh token (RFC 6749 §4.4.3; Keycloak mặc định tắt). Hết hạn thì xin token mới. Spring OAuth2 client (`OAuth2AuthorizedClientManager`) lo việc cache.
  - “Gateway đã kiểm rồi, service có cần kiểm lại không?” → Có, vì service vẫn có đường gọi trực tiếp.
  - “Khi nào dùng token exchange?” → Khi downstream cần danh tính user với audience đúng. Cần kiểm hỗ trợ theo phiên bản Keycloak (xem mục 6).

### 4.12 Khung nói 90 giây viết lại cho 3 case yếu nhất

**(a) java-project-batch-concurrency**
> Ở dự án car sharing em làm batch cấp điểm loyalty hàng tháng, khoảng 100.000 member và 400.000 lượt ghi DB mỗi kỳ. Spring Batch tạo workload, mỗi message Kafka chứa khoảng 20 member. Consumer xử lý mỗi message trong một local transaction và chỉ ack sau khi commit.
> Một câu em hay tự hỏi là: nếu kỳ chạy chậm thì có nên thêm thread pool trong consumer không. Hướng em đề xuất là chưa. Song song hiện đã đến từ partition và concurrency của listener. Nếu đẩy message sang executor rồi trả về ngay, offset có thể được ack trước khi DB commit, và tiến trình chết là mất việc. Nên em đo trước: thời gian xử lý mỗi message, thời gian chờ connection pool, lock wait. Nếu nghẽn ở DB thì thêm thread chỉ làm tệ hơn.
> Nếu thật sự cần song song bên trong một message, ví dụ gọi một API chậm cho từng member, em dùng ThreadPoolExecutor với queue có giới hạn và rejection policy rõ ràng, hoặc virtual thread kèm Semaphore. Em chờ đủ kết quả rồi mới commit và ack. AtomicInteger chỉ để quan sát; chống cấp trùng vẫn là khóa nghiệp vụ unique ở DB.
> Phần executor là hướng em đề xuất khi đánh giá mở rộng. Luồng Kafka và các con số là của dự án.

**(b) java-project-context-resource**
> Dự án dùng Spring Security, session lưu Redis, và có xử lý CSV. Giả sử em chuyển export CSV sang chạy nền bằng executor. Đây là phương án em đề xuất, chưa đưa lên production. Khi đó em kiểm ba rủi ro.
> Một là danh tính. SecurityContext mặc định gắn theo thread, sang worker là mất. Còn ThreadLocal tự quản mà không dọn thì worker tái sử dụng có thể mang user của task trước. Em không truyền cả request hay token, chỉ truyền context tối thiểu: userId đã xác minh, phạm vi quyền, traceId. Hoặc em dùng DelegatingSecurityContextExecutor để Spring set context và clear trong finally.
> Hai là tài nguyên. Transaction của thread cha không đi theo task, nên task mở transaction riêng, đóng file và stream bằng try-with-resources, và có timeout cho dependency.
> Ba là cancel không phải rollback. Caller timeout mà task vẫn ghi xong thì trạng thái job phải phản ánh đúng.
> Em kiểm chứng bằng test cho hai user khác nhau chạy liên tiếp trên cùng một worker, task đầu ném exception, và task sau không được thấy context cũ. Em theo dõi cả connection và file đang mở, không chỉ heap.

**(c) spring-project-loyalty-outbox**
> Trong batch loyalty của dự án, Spring Batch tạo workload và ghi vào bảng Outbox. Outbox Poller đọc các dòng chưa gửi và publish lên Kafka. Consumer tính điểm, ghi DB rồi mới ack. Với Spring, em tập trung vào ba ranh giới.
> Một: workload và dòng outbox phải nằm trong cùng một local transaction, cùng transaction manager. Em không đặt REQUIRES_NEW cho outbox, vì nghiệp vụ rollback thì outbox vẫn commit và phát việc sai.
> Hai: flush không phải commit. saveAndFlush chỉ đẩy SQL xuống. Consumer chỉ ack khi service @Transactional đã trả về, tức đã commit xong.
> Ba: vì sao không dùng @TransactionalEventListener AFTER_COMMIT để gửi Kafka cho gọn? Vì callback nằm trong RAM, tiến trình chết sau commit là mất việc. Với outbox, poller chạy lại được. Đổi lại có thể publish trùng, nên consumer cần idempotency theo khóa nghiệp vụ member và kỳ, có unique constraint.
> Với khoảng 400.000 lượt ghi mỗi kỳ, nếu cần tối ưu, em sẽ kiểm tra JDBC batching trước khi tăng concurrency. Lưu ý Hibernate tắt insert batching khi ID dùng IDENTITY.
> Luồng Outbox → Kafka → ack sau commit là thiết kế của dự án. Cách đặt annotation và propagation là cách em sẽ tổ chức trong Spring.

## 5. Rủi ro công khai thông tin

- **Trong 4 file thuộc phạm vi: thấp.** Không có tên công ty, khách hàng hay sản phẩm, không có hostname nội bộ hay config thật. Các tên như `reservation-service`, `payment-service`, `RESERVATION_READ`, `PAYMENT_REFUND`, `HoldService` nhìn giống tên thật. Nên giữ chữ “minh họa” cạnh chúng để không ai hiểu nhầm là naming nội bộ.
- **Ghép dữ kiện từ các file khác cũng public trên site: trung bình.** Ghép lại, các mảnh sau có thể đủ để người cùng ngành nhận ra công ty hoặc khách hàng:
  - `kafka-project.js:5`: “Hệ thống thuê xe tự lái tại Nhật, kiến trúc microservices, khoảng 700.000 người dùng đăng ký”
  - `kafka-project.js:15,19`: AWS Batch
  - Số liệu hiệu năng cụ thể (`database-project.js:28–60`): bảng khoảng 800.000 hàng, 4 phút → 0,5 giây, CSV 3 phút → <10 giây, >10.000 dòng
  - Tên khóa từ tài liệu nội bộ (`kafka-project.js:30`: “member_id + period + point_id … trong tài liệu bạn đưa”)
  - Thứ tự lock User → Vehicle và trạng thái PROCESSING

  Thêm vào đó, site nói rõ “Bối cảnh và số liệu lấy từ mô tả dự án bạn cung cấp” (`notes.js:62`) và repo gắn với GitHub handle cá nhân. Chỉ nêu rủi ro, không đánh giá pháp lý.
- **Rủi ro uy tín, không phải bảo mật:** site công khai cả kịch bản trả lời nguyên văn lẫn danh sách phần “chưa phải kinh nghiệm đã triển khai”. Người phỏng vấn tìm theo handle trên CV có thể đọc được cả hai. Nên tự cân nhắc.

## 6. Nghi vấn chưa kiểm chứng

Những điểm dưới đây chưa tải được nguồn gốc trong lần chạy này. Chỉ dùng làm hướng tìm hiểu, chưa phải finding.

1. Với JpaTransactionManager/DataSourceTransactionManager và không có LazyConnectionDataSourceProxy, connection thường được lấy ngay lúc bắt đầu transaction. Với Hibernate, việc này còn phụ thuộc `hibernate.connection.provider_disables_autocommit`. Nếu đúng, nên thêm “mặc định thường lấy sớm” vào spring-booking `implementation[2]`.
2. `JwtGrantedAuthoritiesConverter.setAuthoritiesClaimName` chỉ nhận một tên claim. Javadoc không nói gì về đường lồng kiểu `resource_access.x.roles`, nên có lẽ phải viết converter riêng (CB-K02 đề xuất làm vậy để an toàn).
3. JDK 24 (JEP 491) bỏ việc pin virtual thread khi dùng `synchronized`. Câu ở 4.2 đã giới hạn là “JDK 21”.
4. Trạng thái của ScopedValue: preview ở JDK 21, final ở bản nào thì cần kiểm.
5. Giới hạn placeholder của prepared statement MySQL (thường nhắc là 65.535) và cú pháp `FOR UPDATE SKIP LOCKED` cho poller trên MySQL 8: cần kiểm tài liệu MySQL.
6. Keycloak hỗ trợ standard token exchange từ phiên bản nào, và Keycloak 26 lưu user session bền vào DB theo mặc định.
7. Spring Framework 6.2 thêm `@EnableTransactionManagement(rollbackOn = ALL_EXCEPTIONS)`. Trang rolling-back đã tải (bản 7.1) không nhắc tới. Câu “nếu policy chưa đổi” trong case vẫn an toàn.
8. Claim `act` (RFC 8693) dùng cho audit “on behalf of” ở keycloak-service-auth: chưa tải RFC 8693.

## 7. Coverage

Đã đọc đầy đủ mọi trường, kể cả `exclusions` của từng file.

| Case id | Câu hỏi đã đọc |
|---|---|
| java-project-csv | #q1 “Dùng HashSet của chunk có ngăn duplicate ở mọi chunk không?”; #q2 “Đổi for sang stream là đủ giảm RAM chưa?”; #q3 “Vì sao không dùng split dấu phẩy cho nhanh?” |
| java-project-batch-concurrency | #q1 “AtomicInteger có thay bảng theo dõi member đã cấp điểm không?”; #q2 “Listener submit task rồi ack ngay để Kafka đỡ lag có ổn không?”; #q3 “CPU thấp và queue dài thì tăng max thread chứ?” |
| java-project-context-resource | #q1 “Vì sao test hai request khác user phải dùng lại cùng worker?”; #q2 “Heap ổn có nghĩa resource lifecycle đúng chưa?”; #q3 “Có truyền toàn request object cho task để khỏi thiếu dữ liệu không?” |
| spring-project-booking | #q1 “Tách T1/T2 thành hai method @Transactional đã đủ chưa?”; #q2 “T1 commit rồi có mất lock bảo vệ xe không?”; #q3 “Dùng NOT_SUPPORTED bọc HTTP luôn trả connection ngoài chưa?” |
| spring-project-member-query | #q1 “Bật EAGER mọi association có hết N+1 không?”; #q2 “Một JOIN FETCH collection với Pageable luôn tối ưu hơn hai bước không?”; #q3 “Trả entity trực tiếp ra API có phải bị cấm không?” |
| spring-project-loyalty-outbox | #q1 “Cho outbox REQUIRES_NEW để chắc chắn luôn ghi có an toàn không?”; #q2 “AFTER_COMMIT listener gửi Kafka có thay outbox không?”; #q3 “saveAndFlush xong rồi ack workload luôn được chưa?” |
| webapi-project-booking | #q1 “Positive vehicleId và Valid đã ngăn đặt trùng chưa?”; #q2 “Client timeout có nên tạo key mới rồi gọi lại không?”; #q3 “Khi nào trả 201, khi nào 202?” |
| webapi-project-members | #q1 “Đã ẩn field trên UI thì API có thể trả entity đầy đủ không?”; #q2 “Client gửi tenantId đúng kiểu có đủ scope chưa?”; #q3 “Thêm cursor có tự giải query chậm không?” |
| webapi-project-csv | #q1 “MultipartFile đã kiểm tra MIME/filename an toàn chưa?”; #q2 “Spring Batch đã có thì 202 tự bảo đảm job không mất chưa?”; #q3 “User biết jobId có được tải CSV không?” |
| keycloak-project-central-login | #q1 “Đã có Redis session thì Keycloak thay Redis luôn được không?”; #q2 “Làm sao member cũ vẫn xem đúng booking sau migration?”; #q3 “Mobile đã login thì web chắc chắn không phải login lại chứ?” |
| keycloak-project-service-auth | #q1 “Token của user không có audience payment-service thì cứ forward thử được không?”; #q2 “Client Credentials có chứng minh nhân viên đã được phép hoàn tiền không?”; #q3 “Đã xác thực service rồi cần idempotency nữa không?” |

Tổng: 11 case, 33 câu hỏi. Các case đối chiếu chéo (đọc toàn bộ, không chấm điểm):
- loyalty, reservation-events, reservation-recovery, payment-reconciliation (Kafka)
- database-booking, database-member-search, database-csv
- redis-session, redis-vehicle-cache
- pattern-loyalty, pattern-booking, pattern-payment

Nguồn đã tải trong lần chạy này:
- Spring Framework: tx-propagation, rolling-back, event, aop/proxying; javadoc Propagation, Transactional, TransactionalEventListener, RestrictedTransactionalEventListenerFactory, LazyConnectionDataSourceProxy
- Spring Security: Resource Server JWT, concurrency, JwtGrantedAuthoritiesConverter javadoc
- Spring Boot: application properties
- Hibernate ORM 6.6 User Guide
- Keycloak Server Admin Guide
- RFC 9110, RFC 6749, RFC 6750; OIDC Core 1.0; IETF datatracker draft-ietf-httpapi-idempotency-key-header
- JDK 21: Executors javadoc, Virtual Threads guide
