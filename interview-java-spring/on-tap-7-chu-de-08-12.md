# Ôn 7 chủ đề sau buổi phỏng vấn (08/12/2026)

Buổi phỏng vấn hỏi **mỗi chủ đề 3 câu**. Dưới đây là **3 câu hay gặp nhất** ở mức Middle cho từng chủ đề. Đây là câu dự đoán, chưa phải câu thật bạn bị hỏi. Câu thật thì ghi vào [mục cuối](#câu-thật-đã-bị-hỏi) để ôn đúng chỗ hổng.

Mỗi câu gồm: **Ý chính** (cần nói được), **Câu chốt** (1–2 câu để mở đầu khi trả lời), **Bẫy** (câu thường bị hỏi tiếp), và **CV** (cách nối sang dự án của bạn).

Mục lục: [1. SQL tuning](#1-sql-tuning) · [2. Gateway](#2-api-gateway) · [3. Đa luồng](#3-đa-luồng-java) · [4. Collection](#4-java-collection) · [5. Microservices](#5-microservices-và-các-pattern) · [6. JWT / Auth](#6-jwt-và-xác-thực) · [7. Bean](#7-bean-và-lifecycle)

---

## 1. SQL tuning

### 1.1 Một query chạy chậm, em xử lý thế nào?
**Ý chính — quy trình 5 bước:**
1. **Tìm query chậm**: slow query log (`long_query_time`), APM, log của ứng dụng. Phải đo trước, không đoán.
2. **Xem plan**: `EXPLAIN` (ước lượng) / `EXPLAIN ANALYZE` (MySQL 8.0.18+, chạy thật, có thời gian và số dòng thật).
3. **Đọc các cột chính:**
   - `type`, từ tốt đến tệ: `const` > `eq_ref` > `ref` > `range` > `index` (quét toàn bộ index) > `ALL` (quét toàn bảng)
   - `key`: index thực sự được dùng (khác `possible_keys`)
   - `rows × filtered`: số dòng ước lượng phải đọc
   - `Extra`: `Using filesort`, `Using temporary` là xấu; `Using index` là covering, tốt; `Using index condition` là ICP
4. **Sửa**: thêm hoặc sửa index, viết lại query (bỏ hàm trên cột, tách `OR`, chọn ít cột hơn), hoặc sửa thiết kế (phân trang, bảng tổng hợp, cache).
5. **Kiểm chứng**: chạy lại EXPLAIN ANALYZE trên dữ liệu **cỡ production**, đo trước và sau, xem chi phí ghi của index mới.

**Câu chốt:** "Em không đoán, em đo: tìm query bằng slow log, đọc plan bằng EXPLAIN ANALYZE, sửa đúng nguyên nhân rồi đo lại trên dữ liệu thật."

**CV:** kể vụ search member giảm từ 4 phút xuống 0.5s. Index có key part `DATE(created_at)` nhưng query so sánh `<`, `>` trên cột gốc nên optimizer không dùng được, phải chọn index khác, lọc khoảng 100k dòng rồi filesort. Sửa index về cột gốc: các cột điều kiện bằng đứng trước, cột điều kiện khoảng đứng cuối, khớp với ORDER BY.

**Bẫy:** "100k dòng mà mất 4 phút?" Bạn cần biết thời gian tốn vào đâu: đọc lại bảng chính cho từng dòng, filesort tràn ra đĩa, JOIN, hay COUNT để phân trang.

### 1.2 Composite index: thứ tự cột, khi nào index KHÔNG được dùng?
**Ý chính:**
- **Leftmost prefix**: với `INDEX(a, b, c)`, các điều kiện `a`, `a,b`, `a,b,c` đều dùng được; nếu chỉ có `b` hoặc `c` thì không.
- **Thứ tự cột**: cột điều kiện bằng (`=`) lên trước, cột điều kiện khoảng (`<`, `>`, `BETWEEN`, `LIKE 'x%'`) để cuối. Lý do: sau cột đầu tiên dùng điều kiện khoảng, các cột phía sau không còn dùng để seek được nữa. Nếu cột cuối khớp với `ORDER BY` thì bỏ được filesort.
- **Những trường hợp làm index vô dụng:**
  - Dùng hàm hoặc phép tính trên cột: `DATE(col) = ?`, `col + 1 = ?` → viết lại thành dạng khoảng `col >= '2026-12-08' AND col < '2026-12-09'`
  - `LIKE '%abc'` (wildcard ở đầu)
  - **Ép kiểu ngầm**: cột `VARCHAR` so với số (`phone = 0971...`) → MySQL phải ép kiểu từng dòng
  - `OR` giữa các cột khác nhau (đôi khi MySQL dùng được index_merge, nhưng không chắc chắn)
  - Cột ít giá trị khác nhau (`gender`, `status`) mà điều kiện khớp quá nhiều dòng → optimizer thấy quét bảng còn rẻ hơn
- **Covering index**: index chứa đủ mọi cột query cần → không phải quay lại bảng chính (`Using index`).

**Câu chốt:** "Cột so sánh bằng đặt trước, cột so sánh khoảng đặt cuối; không bọc hàm lên cột trong WHERE."

**Bẫy:** "Index nhiều có tốt không?" Không. Mỗi index làm chậm INSERT/UPDATE/DELETE và tốn chỗ lưu. Index thừa hoặc trùng prefix thì nên xóa.

### 1.3 Phân trang `LIMIT 20 OFFSET 500000` rất chậm, tại sao, sửa thế nào?
**Ý chính:**
- Với OFFSET, MySQL vẫn phải **đọc rồi bỏ đi** 500.000 dòng mới lấy được 20 dòng. Trang càng sâu càng chậm.
- **Keyset (seek) pagination**: `WHERE id < :lastId ORDER BY id DESC LIMIT 20`. Index nhảy thẳng tới vị trí cần lấy nên mọi trang đều nhanh như nhau. Đổi lại: không nhảy thẳng tới "trang 37" được, và cần cột sắp xếp có giá trị duy nhất (hoặc thêm `id` vào để phân định thứ tự).
- **Deferred join**: lấy `id` trước bằng covering index, rồi mới JOIN lấy dữ liệu đầy đủ:
  `SELECT m.* FROM member m JOIN (SELECT id FROM member WHERE ... ORDER BY id LIMIT 20 OFFSET 500000) t USING(id)`
- `COUNT(*)` trên bảng lớn cũng chậm: cache lại tổng số, hiển thị "khoảng X kết quả", hoặc dùng `Slice` thay cho `Page` (không cần đếm tổng).

**CV:** API cấp điểm và tra cứu điểm có phân trang. Hãy nói rõ bạn dùng kiểu phân trang nào.

---

## 2. API Gateway

### 2.1 API Gateway là gì, làm những việc gì? Khác Load Balancer thế nào?
**Ý chính:**
- Là **cổng vào duy nhất** cho client. Nó lo các việc dùng chung để từng service không phải tự làm lại:
  - routing theo path hoặc host
  - xác thực (kiểm tra JWT)
  - rate limiting, CORS
  - logging, tracing (gắn correlation id)
  - circuit breaker, retry
  - load balancing tới các instance
  - sửa header, đổi path
- **Load Balancer** (Nginx, ALB, L4/L7) chủ yếu chia tải tới các bản sao của **cùng một** dịch vụ. Gateway thì hiểu nghiệp vụ API hơn: route tới nhiều service khác nhau và chạy các bộ lọc.
- Gateway có thể thành **điểm lỗi duy nhất** (SPOF): chạy nhiều instance phía sau một LB. Gateway cũng phải **mỏng**, không chứa logic nghiệp vụ.

**Câu chốt:** "Gateway gom các việc dùng chung như route, xác thực, giới hạn tần suất, log về một chỗ; logic nghiệp vụ vẫn nằm ở service."

### 2.2 Spring Cloud Gateway hoạt động thế nào?
**Ý chính:**
- **Route** = `id` + `uri` + **Predicate** (điều kiện khớp: Path, Method, Header...) + **Filter** (sửa request/response).
- `uri: lb://order-service`: tra danh sách instance qua Eureka, rồi Spring Cloud LoadBalancer chọn một (mặc định round-robin).
- **GatewayFilter** gắn vào từng route; **GlobalFilter** áp cho mọi route (ví dụ log, gắn traceId). Thứ tự chạy theo `Ordered`.
- Bản phổ biến chạy trên **WebFlux + Reactor Netty (non-blocking)**: tuyệt đối **không gọi blocking** (JDBC, `RestTemplate`) trong filter, vì sẽ chặn event-loop thread và làm treo cả gateway. (Spring Cloud có thêm bản chạy trên Web MVC, nhưng mặc định người ta hay hỏi bản reactive.)

**Ví dụ:**
```yaml
spring.cloud.gateway.routes:
  - id: order
    uri: lb://order-service
    predicates: [ Path=/api/orders/** ]
    filters: [ StripPrefix=1 ]
```

**CV:** dự án e-commerce dùng Spring Cloud Gateway + Eureka.

### 2.3 Xác thực đặt ở gateway hay ở từng service? Rate limit làm thế nào?
**Ý chính:**
- **Cả hai (defense in depth)**:
  - Gateway chặn sớm token sai hoặc hết hạn, để giảm tải cho phía sau.
  - **Service vẫn kiểm tra lại JWT** (OAuth2 Resource Server), phòng khi bị gọi vòng qua gateway từ mạng nội bộ. Service cũng tự lo **phân quyền nghiệp vụ** (ví dụ chủ sở hữu tài nguyên), vì gateway không biết đơn hàng X thuộc về ai.
- Gateway chuyển tiếp token xuống service (TokenRelay hoặc giữ nguyên header `Authorization`).
- **Rate limit**: filter `RequestRateLimiter` + `RedisRateLimiter` (thuật toán **token bucket**: `replenishRate`, `burstCapacity`). Key giới hạn theo user, IP hoặc API key (`KeyResolver`). Dùng Redis để **nhiều instance gateway đếm chung**. Vượt ngưỡng thì trả **429**.

**CV:** e-commerce kiểm tra signature/issuer/audience ở từng service, phân quyền theo vai trò (RBAC) và theo chủ sở hữu.

---

## 3. Đa luồng Java

### 3.1 ThreadPoolExecutor: các tham số và luồng xử lý task?
**Ý chính:**
- Tham số: `corePoolSize`, `maximumPoolSize`, `keepAliveTime`, `workQueue`, `threadFactory`, `RejectedExecutionHandler`.
- **Thứ tự khi có task mới:**
  1. Số thread < core → tạo thread mới.
  2. Đã đủ core → đưa task vào **queue**.
  3. Queue đầy và số thread < max → tạo thêm thread.
  4. Vẫn không được → **reject** (mặc định `AbortPolicy` ném exception; `CallerRunsPolicy` bắt chính thread gọi chạy task, giúp tự hãm tốc độ gửi).
- **Bẫy của `Executors`**:
  - `newFixedThreadPool` dùng `LinkedBlockingQueue` **không giới hạn** → task dồn mãi → OOM, và maximumPoolSize không bao giờ có tác dụng.
  - `newCachedThreadPool` tạo thread **không giới hạn**.
  - Production nên tự khởi tạo `ThreadPoolExecutor` với queue có giới hạn.
- **Chọn kích thước**: việc nặng CPU ≈ số core (+1). Việc chủ yếu chờ I/O ≈ `cores × (1 + thời gian chờ / thời gian tính)`.
- Java 21: **virtual thread** hợp với tác vụ chờ I/O nhiều. Không cần pool virtual thread, nhưng tài nguyên phía sau (DB connection) vẫn phải giới hạn.

**Câu chốt:** "Đủ core thì đẩy vào queue, queue đầy mới tạo thêm tới max, vượt max thì reject. Vì vậy queue không giới hạn sẽ khiến max vô nghĩa và có nguy cơ OOM."

### 3.2 synchronized, volatile, Atomic, ReentrantLock khác nhau thế nào?
| | Đảm bảo | Dùng khi |
|---|---|---|
| `volatile` | **Visibility** + chống reorder; **không** atomic (`count++` vẫn sai) | Cờ dừng, trạng thái do 1 thread ghi, nhiều thread đọc |
| `synchronized` | Loại trừ lẫn nhau + visibility, reentrant, tự nhả lock khi có exception | Khối code ngắn, đơn giản |
| `AtomicInteger`, `LongAdder` | Atomic bằng **CAS**, không khóa | Bộ đếm; tranh chấp cao thì dùng `LongAdder` |
| `ReentrantLock` | Như synchronized, thêm `tryLock(timeout)`, khóa ngắt được, fair, nhiều `Condition` | Cần timeout, tránh deadlock; **phải `unlock()` trong `finally`** |

**Bẫy:** "Ứng dụng chạy 3 instance thì `synchronized` còn tác dụng không?" Không, vì lock chỉ có hiệu lực trong 1 JVM. Phải dùng lock ở DB (`SELECT ... FOR UPDATE`, optimistic `@Version`) hoặc distributed lock (Redis/Redisson).

**CV:** đặt xe dùng pessimistic lock trong DB vì hệ thống chạy nhiều instance.

### 3.3 Deadlock là gì, phòng tránh và phát hiện thế nào?
**Ý chính:**
- **4 điều kiện** phải xảy ra cùng lúc: loại trừ lẫn nhau, giữ tài nguyên và chờ tài nguyên khác, không bị cướp tài nguyên, **chờ vòng tròn**. Phá được 1 điều kiện là hết deadlock.
- **Phòng tránh**:
  - **Khóa theo thứ tự cố định** (luôn khóa id nhỏ trước): phá điều kiện chờ vòng tròn
  - `tryLock(timeout)`
  - giữ lock ngắn, không gọi ra ngoài (HTTP, I/O) khi đang giữ lock
- **Phát hiện**: `jstack <pid>` hoặc thread dump (JVM tự in "Found one Java-level deadlock"). Phía DB: `SHOW ENGINE INNODB STATUS`. InnoDB tự phát hiện deadlock và rollback một transaction (lỗi 1213); ứng dụng nên **retry**.

**CV:** e-commerce dùng "deterministic lock ordering": sắp xếp productId trước khi `FOR UPDATE` nhiều dòng tồn kho.

---

## 4. Java Collection

### 4.1 HashMap hoạt động bên trong thế nào?
**Ý chính:**
- Mảng các **bucket**. `hash = h ^ (h >>> 16)` (trộn bit cao vào bit thấp), vị trí bucket = `(n - 1) & hash`, với n là lũy thừa của 2.
- **Va chạm** (2 key rơi vào cùng bucket): nối thành linked list. Từ Java 8, khi một bucket có **≥ 8 phần tử và capacity ≥ 64** thì đổi thành **cây đỏ-đen**: tìm kiếm trong bucket từ O(n) xuống O(log n). Nếu capacity < 64 thì resize thay vì đổi sang cây.
- **Load factor 0.75**: khi `size > capacity × 0.75` thì **resize gấp đôi** và chia lại phần tử vào các bucket mới. Chi phí resize lớn, nên biết trước số lượng thì khởi tạo sẵn capacity.
- **Hợp đồng `equals`/`hashCode`**: hai object equals nhau thì bắt buộc cùng hashCode. Nếu override equals mà không override hashCode thì `get` sẽ trả về null.
- **Key bị thay đổi sau khi put** (mutable key): hashCode đổi, nên không tìm lại được entry đó nữa. Key nên là immutable (String, record).
- Cho phép 1 key null; **không thread-safe**.

### 4.2 HashMap trong môi trường đa luồng? ConcurrentHashMap khác Hashtable thế nào?
**Ý chính:**
- HashMap dùng đa luồng thì **mất dữ liệu** khi put đồng thời. Trước Java 8, lúc resize còn có thể tạo vòng lặp vô hạn.
- `Hashtable` và `Collections.synchronizedMap`: **khóa toàn bộ map** cho mọi thao tác, nên chậm.
- `ConcurrentHashMap` (Java 8+): bucket rỗng thì ghi bằng **CAS**; bucket có dữ liệu thì `synchronized` **trên node đầu của bucket đó**. Đọc gần như không khóa. **Không cho key/value null**, vì null sẽ mơ hồ giữa "không có key" và "giá trị là null".
- **Bẫy thao tác ghép**: `if (!map.containsKey(k)) map.put(k, v)` vẫn có race dù đang dùng CHM → dùng `putIfAbsent`, `computeIfAbsent`, `merge` (các method này atomic).
- Iterator của CHM là **weakly consistent** (không ném ConcurrentModificationException). Iterator của HashMap là **fail-fast**.

### 4.3 ArrayList và LinkedList? Xóa phần tử trong vòng lặp?
**Ý chính:**
- `ArrayList`: mảng động, `get(i)` O(1). Thêm cuối O(1) khấu hao (mảng đầy thì grow ×1.5 và copy). Chèn hoặc xóa ở giữa O(n) vì phải dịch phần tử, nhưng việc dịch dùng `System.arraycopy` nên vẫn nhanh.
- `LinkedList`: `get(i)` O(n). Chèn hoặc xóa O(1) **chỉ khi đã đứng sẵn ở node đó** (qua iterator). Tốn bộ nhớ (mỗi node có 2 con trỏ) và không thân thiện với cache CPU. **Thực tế gần như luôn chọn ArrayList**; cần làm queue hoặc stack thì dùng `ArrayDeque`.
- Xóa trong `for-each` → **ConcurrentModificationException** (`modCount` thay đổi giữa chừng) → dùng `iterator.remove()` hoặc `list.removeIf(x -> ...)`.
- Các loại khác: `HashSet` (bên trong là HashMap), `LinkedHashMap` (giữ thứ tự chèn; với `accessOrder=true` + `removeEldestEntry` là thành LRU cache), `TreeMap` (cây đỏ-đen, có sắp xếp, O(log n)).

---

## 5. Microservices và các pattern

### 5.1 Monolith và Microservices: khi nào nên tách?
**Ý chính:**
- **Lợi ích**: deploy và scale riêng từng service, team làm độc lập, lỗi bị cô lập, mỗi service chọn công nghệ riêng.
- **Cái giá**: giao tiếp qua mạng (chậm, có thể lỗi), **transaction phân tán**, dữ liệu chỉ nhất quán sau một thời gian (eventual consistency), vận hành phức tạp (CI/CD, monitoring, tracing), debug khó.
- **Database per service**: không service nào đọc thẳng DB của service khác. Cần dữ liệu thì gọi API hoặc nhận event.
- Tách theo **bounded context** (nghiệp vụ), không tách theo tầng kỹ thuật. Team nhỏ hoặc sản phẩm mới thì bắt đầu bằng **modular monolith** sẽ hợp lý hơn.

**Câu chốt:** "Microservices đổi sự phức tạp trong code lấy sự phức tạp khi vận hành. Chỉ đáng làm khi có nhu cầu scale và deploy độc lập thật sự."

### 5.2 Transaction xuyên nhiều service: Saga và Outbox
**Ý chính:**
- **2PC** không phù hợp: chặn tài nguyên lâu, coordinator là điểm lỗi duy nhất, Kafka/REST không tham gia 2PC được.
- **Saga** = chuỗi transaction cục bộ; nếu một bước lỗi thì chạy **compensating action** (hành động bù) cho các bước đã làm.
  - **Choreography**: các service nghe event của nhau. Ít phụ thuộc, nhưng khó nhìn ra toàn bộ luồng.
  - **Orchestration**: một orchestrator ra lệnh từng bước. Dễ theo dõi, nhưng tập trung logic vào một chỗ.
- **Dual write** (vừa ghi DB vừa gửi Kafka) có thể lệch nhau → **Transactional Outbox**: ghi event vào bảng `outbox` **trong cùng transaction** với dữ liệu nghiệp vụ, rồi một relay/poller gửi sang Kafka. Đảm bảo **at-least-once**, nên **consumer phải idempotent** (lưu event_id đã xử lý, hoặc dùng unique key).
- Nhiều poller chạy song song: `SELECT ... FOR UPDATE SKIP LOCKED` để không gửi trùng.

**CV:** e-commerce dùng Saga choreography Order → Inventory → Payment, có hành động bù khi thanh toán lỗi, cộng thêm Outbox.

### 5.3 Service A gọi B, B chậm hoặc chết, làm sao A không chết theo?
**Ý chính — các pattern chống lỗi dây chuyền (Resilience4j):**
- **Timeout**: luôn đặt connect timeout và read timeout. Không có timeout thì thread của A bị treo dần đến khi hết sạch.
- **Retry + exponential backoff + jitter**: chỉ áp cho lỗi tạm thời và **API idempotent**. Retry bừa sẽ làm B nặng thêm.
- **Circuit Breaker**:
  - CLOSED: chạy bình thường, đếm tỉ lệ lỗi.
  - Tỉ lệ lỗi vượt ngưỡng → **OPEN**: trả lỗi hoặc fallback ngay, không gọi B nữa.
  - Sau một thời gian chờ → **HALF_OPEN**: cho vài request thử qua. Thành công thì về CLOSED.
- **Bulkhead**: giới hạn số thread hoặc lời gọi dành cho B, để B chậm không chiếm hết tài nguyên của A.
- **Fallback**: trả dữ liệu cache hoặc giá trị mặc định.
- Hoặc **chuyển sang bất đồng bộ** qua Kafka nếu nghiệp vụ không cần kết quả ngay.
- Các pattern khác nên kể tên: API Gateway, Service Discovery, Config Server, CQRS, Distributed Tracing (traceId).

---

## 6. JWT và xác thực

### 6.1 Cấu trúc JWT, kiểm tra JWT gồm những gì?
**Ý chính:**
- `header.payload.signature`, mỗi phần mã hóa Base64URL. **Chỉ được ký, không được mã hóa** (JWS): ai cũng đọc được payload → **không nhét dữ liệu nhạy cảm vào**.
- Thuật toán ký:
  - **HS256**: một secret dùng chung cho cả ký và kiểm tra. Mọi service kiểm tra token đều phải biết secret, nên cũng có thể **ký giả token**.
  - **RS256/ES256**: ký bằng private key, kiểm tra bằng public key lấy từ **JWKS** (`/certs` của Keycloak). Phù hợp microservices; xoay vòng key nhờ `kid`.
- **Kiểm tra token**: chữ ký, `exp`/`nbf`, `iss` (đúng nơi phát hành), `aud` (token được cấp cho chính service này), và **chỉ chấp nhận thuật toán đã chỉ định** (chặn tấn công `alg: none` và nhầm lẫn thuật toán).

**CV:** e-commerce kiểm tra signature, issuer, audience.

### 6.2 JWT và Session khác nhau thế nào? Logout hoặc thu hồi JWT ra sao?
**Ý chính:**
- **Session** (stateful): server lưu trạng thái, client chỉ giữ session id. Thu hồi dễ (xóa session). Muốn scale nhiều instance thì cần nơi lưu chung (Redis).
- **JWT** (stateless): service tự kiểm tra, không cần tra DB, hợp microservices. Nhưng **token đã phát ra thì không thu hồi được cho đến khi hết hạn**.
- **Cách xử lý**:
  - **Access token ngắn hạn** (5–15 phút) + **refresh token** dài hạn, lưu ở server nên thu hồi được.
  - **Refresh token rotation**: mỗi lần refresh thì cấp refresh token mới và vô hiệu hóa token cũ. Nếu token cũ bị dùng lại thì coi như đã bị lộ → thu hồi cả chuỗi.
  - Logout hoặc chặn ngay lập tức: lưu **blacklist `jti` trong Redis với TTL = thời gian còn lại của token**. Hoặc lưu `token_version` theo user và tăng lên khi logout tất cả.
- Lưu token ở client: `localStorage` dễ bị đánh cắp qua XSS; **cookie HttpOnly + Secure + SameSite** an toàn hơn (khi đó cần tính tới CSRF).

**CV:** Car Sharing phát Access Token lưu trong Redis (gần với session/opaque token: thu hồi được ngay) và chuyển phiên đăng nhập từ app mobile sang web.

### 6.3 Spring Security xử lý một request mang Bearer token thế nào? 401 khác 403?
**Ý chính:**
- Request đi qua `SecurityFilterChain`. `BearerTokenAuthenticationFilter` lấy token, đưa cho `AuthenticationManager` → `JwtAuthenticationProvider` → `JwtDecoder` (kiểm tra chữ ký và các claim). `JwtAuthenticationConverter` chuyển claim thành quyền (với Keycloak thì thường map `realm_access.roles` thành `ROLE_*`). Kết quả được đặt vào **`SecurityContextHolder`** (mặc định là ThreadLocal).
- Phân quyền: `authorizeHttpRequests` theo URL, hoặc `@PreAuthorize("hasRole('ADMIN')")` ở method (cần `@EnableMethodSecurity`).
- **401 Unauthorized** = chưa xác thực được: thiếu token, sai chữ ký, hết hạn. **403 Forbidden** = đã biết là ai nhưng không có quyền.
- Các luồng OAuth2: **Authorization Code + PKCE** cho mobile/SPA, **Client Credentials** cho service gọi service. (Password grant đã bị khuyến nghị bỏ.)

**CV:** e-commerce có luồng đăng nhập bằng OTP email, viết qua Keycloak Authenticator SPI. Dùng Redis lưu challenge dùng một lần, và Lua script để giới hạn tần suất một cách atomic.

---

## 7. Bean và lifecycle

### 7.1 Bean là gì? IoC/DI? Nên inject kiểu nào?
**Ý chính:**
- **Bean** = object do **Spring IoC container** (`ApplicationContext`) tạo và quản lý. **IoC**: container tạo object và nối các phụ thuộc thay vì code tự `new`. **DI** là cách thực hiện IoC.
- Khai báo bean:
  - `@Component`, `@Service`, `@Repository`, `@Controller` + component scan
  - hoặc `@Bean` trong `@Configuration`, dùng cho class của thư viện mà bạn không sửa được
- **Constructor injection** (nên dùng):
  - field để `final`, object không đổi sau khi tạo
  - thiếu phụ thuộc thì lỗi ngay lúc khởi động
  - test dễ, không cần Spring
  - lộ ra vòng phụ thuộc
- Field injection (`@Autowired` lên field) thì ngược lại các điểm trên.
- Cùng kiểu có nhiều bean → `@Primary` hoặc `@Qualifier`.

### 7.2 Vòng đời của một bean?
**Ý chính — theo thứ tự:**
1. **Khởi tạo** (gọi constructor)
2. **Inject phụ thuộc** (populate properties)
3. **Aware callbacks**: `BeanNameAware`, `ApplicationContextAware`...
4. `BeanPostProcessor.postProcessBeforeInitialization` (`@PostConstruct` chạy ở giai đoạn này)
5. `InitializingBean.afterPropertiesSet()`
6. `init-method` / `@Bean(initMethod=...)`
7. `BeanPostProcessor.postProcessAfterInitialization`: **nơi tạo proxy AOP** (cho `@Transactional`, `@Async`, `@Cacheable`)
8. Bean sẵn sàng sử dụng
9. Khi tắt context: `@PreDestroy` → `DisposableBean.destroy()` → `destroy-method`

**Bẫy:** "Gọi method `@Transactional` trong `@PostConstruct` có transaction không?"
Không đảm bảo. `@PostConstruct` chạy **trước khi proxy được tạo** (bước 7), và lời gọi lại là `this.method()`, tức self-invocation đi vòng qua proxy. Muốn chạy logic có transaction lúc khởi động thì dùng `ApplicationRunner` hoặc `@EventListener(ApplicationReadyEvent.class)`.

### 7.3 Bean scope? Singleton bean có thread-safe không?
**Ý chính:**
- Các scope:
  - **singleton** (mặc định): 1 instance cho mỗi container
  - **prototype**: mỗi lần lấy là tạo mới; **Spring không gọi destroy** cho bean này
  - request, session, application, websocket (chỉ có trong web app)
- **Singleton không tự thread-safe**: mọi request dùng chung một instance. Vì vậy service phải **stateless**, không lưu trạng thái theo request vào field.
- **Inject prototype vào singleton**: prototype chỉ được tạo **một lần** lúc inject → dùng `ObjectProvider<T>.getObject()`, `@Lookup`, hoặc scoped proxy.
- **Circular dependency**: từ Spring Boot 2.6 bị **cấm mặc định** (`spring.main.allow-circular-references=false`). Với constructor injection thì không giải được. Cách sửa đúng là **thiết kế lại** (tách phần dùng chung ra class thứ ba hoặc dùng event). `@Lazy` chỉ là chữa cháy.
- Singleton bean ≠ Singleton pattern: bean là 1 instance **mỗi container**; Singleton pattern là 1 instance **mỗi ClassLoader**.

---

## Câu thật đã bị hỏi

Ghi lại câu thật và mức trả lời (✅ / nửa vời / không biết) để lần ôn sau tập trung vào chỗ hổng.

| Chủ đề | Câu thật | Mức trả lời |
|---|---|---|
| SQL tuning | Có bao nhiêu cách tối ưu SQL? Trình bày chi tiết | |
| Gateway | Trình bày hết về Gateway | |
| Đa luồng | (3 câu) | Không trả lời được |
| Collection | List và Set hoạt động, cấu trúc thế nào | |
| Microservices | Nói chung và các pattern | |
| JWT | Nói chung về JWT | |
| Authenticator | Dự án dùng như thế nào | |
| Bean | Bean, lifecycle | |

Trang ôn đầy đủ (HTML) theo đúng các câu trên: [on-tap-08-12/index.html](./on-tap-08-12/index.html).
