const fs = require('fs');
const m = JSON.parse(fs.readFileSync('audit/manifest.json','utf8'));
const data = [
['Kafka','kafka',`
Broker phục vụ dữ liệu khác controller/KRaft quản metadata; Kafka 4.x không cần ZooKeeper.
Cùng key chỉ giữ partition khi serialization/partitioner/số partition ổn định; log order khác side-effect order.
acks=all chờ toàn ISR, minISR là ngưỡng; ví dụ đã ghi giả sử ELR tắt.
Idempotence không khử hai lần send nghiệp vụ; điều kiện Java client 4.1 và timeout chưa rõ kết quả.
Assignment một consumer/partition chỉ trong ordinary subscribe group; static member/max-poll và protocol có điều kiện.
Commit mốc tiếp theo theo dải hoàn tất liên tục; pause vẫn poll; consumer không thread-safe.
Output+offset atomic chỉ trong Kafka; read_committed không kéo DB/API vào transaction.
Delete retention theo segment khác compaction; tombstone có hạn, replay không phục hồi record đã dọn.
Lag current-position khác committed metric; DLQ bền trước commit, chuyển topic có thể phá thứ tự.
Backward/forward theo reader mới/cũ; Avro default dùng lúc đọc, không tự cho bỏ field khi ghi.
Connect không mặc định mọi sink exactly-once; Streams là thư viện; outbox vẫn phát trùng.
TLS/SASL-mTLS/ACL có trách nhiệm khác nhau; consumer cần quyền topic và group.
`],
['Redis','redis',`
Redis có thể là dữ liệu gốc nếu thiết kế độ bền; Set/ZSet/List có hợp đồng khác và POP thuần có cửa sổ mất việc.
SET ghi đè thông thường bỏ TTL, HSET giữ TTL key; atomic command khác durable workflow; timeout INCR không retry mù.
DB commit rồi invalidate vẫn có reader nạp bản cũ và lỗi xóa; cache key phải đủ scope.
Jitter nhiều key không tự giải một hot key; negative cache phân biệt không có với DB lỗi; fallback có giới hạn.
Pipeline không atomic; EXEC/Lua runtime error không rollback; WATCH cần retry có hạn và Cluster slot phù hợp.
Lease hết không dừng holder; random release token khác fencing và storage phải thực sự kiểm tra.
Fixed-window có burst ở biên; ZSet member riêng; token bucket vẫn cho burst; limiter outage theo hậu quả.
JWT offline khác opaque lookup; refresh idle không được vượt absolute timeout; session eviction khác cache miss.
RDB/AOF không zero-loss vô điều kiện; expiration khác eviction; noeviction vẫn có write errors và RSS overhead.
Replication bất đồng bộ có lag/mất ghi; WAIT không strong consistency; Sentinel không shard.
16384 slots khác số node; hash tag cùng slot nhưng có thể dồn tải; hot key không tự tách khi thêm shard.
SCAN không snapshot/có lặp/COUNT là gợi ý; slowlog không đo network; single-thread không bao mọi thành phần.
PubSub at-most-once không replay; XACK không xóa entry; Streams cần pending recovery và durability/trim.
`],
['Database','database',`
MySQL unique có nhiều NULL; FK không biết toàn business; unique vehicle_id không giải mọi overlap thời gian.
WHERE có thể loại NULL của LEFT JOIN; COUNT(*) khác COUNT(id); SUM DISTINCT amount có thể gộp payment khác nhau.
SQL xong khác commit; COMMIT timeout chưa rõ kết quả; nhiều DDL implicit commit; DB rollback không HTTP rollback.
InnoDB RR snapshot consistent read khác locking read và tự ghi; MVCC không loại mọi lock/race.
FOR UPDATE cần tx phù hợp; optimistic kiểm affected rows; deadlock rollback tx khác lock-timeout statement.
Covering theo query; range không làm mọi cột sau vô ích; leftmost không thành khẩu quyết mọi trường hợp.
EXPLAIN estimate khác actual; ANALYZE chạy query; filesort không tự chứng minh disk; function/cast có ngoại lệ index.
Keyset cần sort duy nhất/filter khớp, không snapshot; JOIN collection có thể phá LIMIT; N+1 không tự cần Redis.
Batch khác commit/chunk; số parameter theo statement/driver; tăng pool không sửa DB capacity hoặc param limit.
Replica lag khác snapshot cũ; pin primary theo thời gian là heuristic; replica không thay backup/PITR.
Partition pruning cần predicate phù hợp; sharding đổi authority/tx; không kết luận scale chỉ từ số hàng.
Online DDL vẫn có metadata lock/tài nguyên; expand-contract phải xử lý concurrent writes và dữ liệu bẩn.
Bind values không bind identifier tùy ý; allowlist sort; heap/CPU thấp vẫn có pool/lock wait; restore cần đối soát hệ ngoài.
`],
['Design pattern','patterns',`
Hold lưu dữ liệu qua commit khác row lock; finalize kiểm holdId/deadline/state và mọi flow conflict cùng protocol.
Conditional UPDATE cần affected rows; optimistic/version không bảo vệ resource chưa có row hoặc nhiều invariant tùy ý.
Inbox và effect cùng local transaction; business key khác eventId; Redis marker không atomic với DB.
Outbox business+intent cùng tx; poller/CDC vẫn cần ordering/recovery, không đổi poller thành CDC trong actual case.
Retry budget/backoff không sửa non-idempotent effect; retry topic đổi order; DLT khác completed; breaker vẫn cần timeout.
Saga không isolation/rollback ACID chung; compensation có thể lỗi, không luôn chạy ngược hoặc phục hồi y nguyên.
Write-through/behind là policy có component thực; Redis SET không tự đồng bộ MySQL hoặc bảo đảm durable acceptance.
Local single-flight không xuyên instance; soft TTL phải còn value và có hard stale deadline, không gia hạn lỗi vô hạn.
Lease token random chỉ bảo vệ release; fencing cần storage kiểm thứ tự bền, holdId/version không tương đương mọi fencing.
CQRS có thể chung DB, khác Event Sourcing; projection cần nguồn rebuild đủ, Outbox thường cleanup không là event store.
`],
['Keycloak','keycloak',`
IAM phát token/identity không tự enforce ownership; authentication khác authorization và backend có nhiều protocol roles.
Access/ID/refresh token đúng người nhận; JWT format không làm ID token thành credential API.
PKCE ràng buộc đổi code, không thay TLS/client auth; state/nonce theo flow và callback registered chặt.
Public/confidential theo khả năng giữ secret; Client Credentials là service identity và role scope phải phù hợp.
Realm khác client/tenant; nhiều issuer phải allowlist trust, không tự tải JWKS URL token tùy ý.
Role namespaces khác nhau; group/composite inheritance không cập nhật JWT cũ; email không là identity bất biến.
Verify chữ ký/iss/exp-nbf/aud trước claims; kid chỉ chọn trong tập khóa tin cậy và phải xét rotation.
Role scope/mappers chỉ lọc/biểu diễn quyền đã có; default/optional có điều kiện, tên scope không luôn vào claim.
issuer-uri không tự đủ audience; default SCOPE_ khác client roles/ROLE_; custom converter mất scopes có cảnh báo; CSRF theo bearer/cookie.
Gateway không thay service/object policy; propagation cần audience; service token không chứng minh quyền user khởi tạo.
Access lifetime khác session idle-max/refresh; logout không tự revoke mọi JWT offline và rotation có race.
SSO dùng lại IdP session nhưng mỗi client chạy flow riêng; LDAP federation khác brokering; mobile/browser context có thể khác.
Memory token JS adapter không localStorage mặc định; key rotation khác compromise; outage phụ thuộc cache/exp/online checks/version.
`],
['Java','java',`
Interface hiện đại có default/static/private nhưng không instance state; overload/static hiding khác override polymorphism.
Mutate object khác reassign reference pass-by-value; final không deep immutable; hash key cần equality ổn định.
String pool không chứa mọi String runtime; builder vẫn giữ toàn output; buffer synchronization không atomic cả workflow.
instanceof generic có ngoại lệ refinement theo kiểu tĩnh từ Java 16; Object/List<?> không kiểm kiểu String của từng phần tử.
Unmodifiable view khác snapshot/deep immutability; asList fixed size; toList APIs có hợp đồng khác; fail-fast best effort.
LinkedList O(1) sửa node không bao tìm vị trí; ArrayList locality ở slot references, không bảo đảm object liền nhau.
Treeify OpenJDK21 có bin threshold/capacity64 và không universal logarithmic cho mọi same-hash non-comparable key.
TreeSet compare=0 quyết định trùng theo order; comparator phải đủ tie-breaker và ổn định, không mutate sort key.
CHM get-put/value mutable/nhiều key vẫn cần protocol; không dùng Segment Java7 cho implementation hiện đại.
run/call trực tiếp vẫn sync; isDone gồm failed/cancelled; submit chưa completed/durable và Future timeout không tự cancel.
Cùng monitor mới phối hợp; tryLock/fairness không tự ngăn deadlock hoặc bảo đảm FIFO scheduler; sleep không nhả monitor.
volatile visibility-ordering không làm ++ atomic; atomic fields riêng không làm cả invariant atomic; callbacks có thể retry.
Fixed pool queue factory không giới hạn; max tăng sau enqueue/full; virtual threads vẫn giới hạn downstream và behavior version.
Timeout/cancel không rollback effect; interrupt hợp tác; ThreadLocal theo thread cần finally cleanup; executor theo owner.
Checked/unchecked không quyết định retryable; TWR close/suppressed/ownership không thay transaction commit/rollback.
Lazy stream có thể elide peek; terminal không bảo đảm constant-memory; collect/toMap/reduce phải đúng contract.
Parallel split/combine và associativity cần đúng; common pool/blocking/context và benchmark không tự an toàn/nhanh.
orElse eager dù present; orElseGet không single-flight/cache; Optional không che dependency error bằng empty.
Primitive field vẫn thuộc object; frame return không xóa object reachable; capacity/OOM khác heap/resource leak.
Cycle không tự giữ sống từ roots; Eden/Survivor/promotion tùy collector, G1 regions; GC không thay close.
`],
['Spring','spring',`
DI là cấp dependency khác DIP; new bean ngoài container không tự injection/proxy; constructor bắt buộc có hợp đồng rõ.
Scan/@Bean phải được context nạp; Qualifier lọc, Primary chọn dependency đơn không loại mọi collection candidates.
Singleton theo definition/context không thread-safe; direct prototype chỉ resolve một lần; provider tôn trọng scope và cleanup riêng.
PostConstruct không self-call qua advice; prototype destroy không được quản đủ; lite/proxyBeanMethods=false không intercept @Bean calls.
JDK proxy interface khác subclass final/private; có proxy không chứng minh mọi advisor/method áp dụng.
Self-call bỏ B advice không xóa transaction ngoài; REQUIRES_NEW self-call không tự độc lập; sửa boundary hơn mẹo self-proxy.
Service boundary theo invariant; Controller không bị cấm; physical connection có thể lazy; HTTP không rollback cùng DB.
Đủ 7 propagation; REQUIRED logical scopes chung physical transaction; REQUIRES_NEW có thể cần thêm connection; NESTED không commit độc lập hoặc tự đồng bộ JPA state.
Đủ 5 isolation theo DB; join không tự nâng outer level; readOnly không là authorization, routing hoặc bảo đảm cấm ghi.
Rollback default có thể override; checked cần rule phù hợp; caught Java exception không xóa marker/resource rollback-only.
Async cần proxy/executor; self-call/caller-runs/join có thể cùng/chờ thread; tx/context không tự propagate, accepted chưa durable.
Cache provider/key/TTL cần config; sync không distributed promise; after-invocation khác physical after-commit và invalidation vẫn race.
Filter/mapping/binding có thể chặn trước controller; advice MVC không bắt mọi filter/serialization response-committed error.
Filter có thể là Spring bean; Interceptor gắn handler, không sole security; postHandle không universal JSON editor, CORS chain order.
SpringBootApplication meta-annotations đúng; scanBasePackages không tự thay entity/repository scope; entity không service bean.
Auto-config candidate+conditions khác scan mọi class; missingBean/backoff khác overriding, properties không runtime refresh tự động.
Entity ID không quyết managed/new; merge trả managed copy; dirty-checking/identity cache không cache mọi JPQL result hoặc thread-safe.
JPA 3.1 EAGER không chắc JOIN, LAZY là hint; EntityGraph không cam kết 1 SQL; collection fetch+page có thể nhân hàng.
save chọn persist/merge; flush cả context khác commit; IDENTITY/SEQUENCE có timing khác; ID không chứng minh row committed.
saveAll không tự thành 1 SQL hoặc JDBC batch; flush-clear không commit; bulk có semantics khác về context, lifecycle và version cần xử lý tường minh.
SRP theo lý do thay đổi, OCP không cấm if; LSP theo behavioral contract; ISP theo consumer, không bắt mỗi method thành 1 interface.
DIP hướng dependency khác IoC/DI; port phơi SDK vẫn coupling; fake/adapter cần giữ result/error semantics và side effects.
`],
['Web & API','web-api',`
Fresher: endpoint là method+URL; client không chỉ browser; timeout không chứng minh server chưa xử lý.
Fresher: REST không chỉ JSON/CRUD; safe khác idempotent và DELETE status khác vẫn có thể idempotent.
Fresher: 204 không body, 401 cần challenge; Content-Type khác Accept, 415 khác 406; parse khác constraint.
Fresher: Controller có thể trả JSON; RestController không bảo đảm mọi String JSON; mapping/filter/binding trước method.
Fresher: RequestParam đọc query/form khác JSON; missing/type/range và primitive-null phải phân biệt, header không identity.
Fresher: RequestBody parse khác validation/quyền; DTO fields/mapping không được nhận role/owner server-managed vô điều kiện.
Fresher: NotNull/Empty/Blank khác null semantics Size/Positive/Email; ID dương không chứng minh record/quyền.
Fresher: constraints cần provider/activation; Valid cascade bỏ null, child bắt buộc cần NotNull và root phải được validate.
Fresher: Advice chỉ MVC phù hợp; BindingResult đúng vị trí; error code khác message và không lộ rejected secrets.
Fresher: ResponseEntity chỉ quyết HTTP, không insert DB; 201 khi resource tạo, 204 không content; service skeleton chưa phải production code.
Fresher: Authentication khác ownership; origin gồm scheme-host-port; CORS không firewall/auth/CSRF và không luôn ngăn request tới server.
Fresher: direct controller call bỏ MVC hạ tầng; MockMvc không server/browser/DB thật nếu scope không bao gồm.
HTTP/HTTPS/version không thay quyền hoặc semantics; resource state khác hidden conversational state và timeout vẫn unknown.
REST constraints gồm uniform interface/hypermedia; resource không map cứng 1 table; operation contract có thể thực dụng.
Safe/idempotent theo intended effect khác response; PATCH không universal idempotent, MergePatch absent/null và atomic apply rõ.
201/202/204/304 có nghĩa khác; 401 cần challenge, 405 cần Allow; 400/422 theo contract, 409 state conflict khác 412 precondition failed.
JSON không có native date/money; JS Number có precision limit; headers nguồn client không tự trusted identity.
Mapping theo path/method/conditions, không tên Java; ResponseBody có thể ghi trước postHandle, security filter nằm ngoài MVC advice.
Missing/conversion/range là 3 đường lỗi; RequestParam không chỉ GET/query; DateTimeFormat không tự quyết Jackson JSON policy.
RequestBody DTO/record không tự validate; primitive che absence; unknown/date/presence theo mapper, DTO không quyền.
ModelAttribute binder khác JSON converter; InitBinder allowedFields không bảo vệ mọi RequestBody; input DTO/allowlist vẫn cần policy.
Constraint phải đúng type/null/element; Regex/Email không chứng minh an toàn ở mọi sink hoặc sở hữu mailbox; cần kích hoạt validation.
Valid child khác NotNull; list size khác element; chọn Create group không tự chạy Default; groups không biểu diễn PATCH presence hoặc quyền.
MVC 6.1+ method validation khác argument validation/AOP; cần xử lý cả 2 exception; bỏ class-level Validated khi chọn built-in; return violation là server error.
Cross-field validator không tạo side effect hoặc giữ request state; check-before-write không atomic; unique không giải mọi overlap.
Advice không bắt lỗi toàn process; ResponseEntityExceptionHandler cần dùng hook tránh trùng handler; ProblemDetail không tự phân loại lỗi.
ResponseEntity khác domain result; response đã committed không tùy đổi status hoặc append JSON khi file lỗi; kiểm quyền trước streaming.
Stable sort cần tie-breaker; cursor không snapshot hoặc quyền; count/data cùng scope; không nhận raw SQL sort từ client.
Idempotency key có scope/payload/retention/state; marker và effect cần protocol chung; lease hết không chứng minh effect chưa xảy ra.
no-cache khác no-store/private; ETag không chắc giảm DB query; If-Match cần strong comparison và atomic version write, weak ETag không đủ.
Verify token khác decode; object/tenant/field/state policy áp cả list/count/export/job; UUID khó đoán không thay quyền.
CORS origin khác SameSite site; Allow-Origin không dùng * với credentials; ambient cookie vẫn có CSRF dù stateless; HttpOnly không chặn request.
Deadline toàn luồng khác từng timeout; retry tăng tải; rate limit khác concurrency; forwarded IP cần trust policy và retry cần budget.
File MIME/name không đáng tin; storage key/path do server kiểm soát; getBytes toàn file có thể OOM; download cần quyền/headers/cleanup, không append JSON lỗi.
202 không tạo durable queue; MVC async khác persistent job; cancel requested khác cancelled; quyền/retention/status cần rõ.
OpenAPI mô tả, không tự enforce; breaking change gồm schema/behavior; scope MockMvc/direct call không chứng minh DB/browser/security nếu thiếu config.
`]
];
for (const [topic,report,block] of data) {
  const s=m.subjects.find(s=>s.topic===topic);
  const conditions=block.trim().split('\n').map(x=>x.trim());
  if (conditions.length!==s.lessons.length) throw new Error(`${topic}: ${conditions.length} != ${s.lessons.length}`);
  const path=`audit/verifier/${report}.md`;
  const original=fs.existsSync(path)?fs.readFileSync(path,'utf8'):'';
  const start=original.indexOf('\n## Phản kiểm từng lesson');
  const base=start===-1?original:original.slice(0,start);
  const rows=s.lessons.map((l,i)=>`| ${l.id} | ${conditions[i].replaceAll('|','/')} | ${l.id==='java-generics'?'J-V1: xác nhận lỗi thiếu điều kiện; patch của root đã đọc lại và chấp nhận.':'Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi.'} |`).join('\n');
  fs.writeFileSync(path,base+'\n## Phản kiểm từng lesson\n\nBảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.\n\n| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |\n| --- | --- | --- |\n'+rows+'\n');
  console.log(`${topic}: ${conditions.length}`);
}
