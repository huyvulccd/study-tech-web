const fs = require('node:fs');
const manifest = JSON.parse(fs.readFileSync('audit/manifest.json', 'utf8'));
const checks = {
  Kafka: [
    'Controller quorum quản metadata, khác replication log và không tự có đủ replica cho mọi topic.',
    'Cùng key cần serializer/partitioner/số partition ổn định; log order không tự là business completion order.',
    'RF khác ISR; all không chỉ đợi minISR; ví dụ nêu ELR tắt trước suy khả năng ghi.',
    'Timeout có thể đã append; idempotence chỉ retry cùng send, không hai send nghiệp vụ độc lập.',
    'Quy tắc một consumer/partition chỉ group thông thường subscribe; poll và heartbeat khác nhau.',
    'Current position không là completed; commit không vượt phần chưa xong, pause vẫn poll.',
    'DB marker và side effect cùng tx; Kafka exactly-once không tự bao DB/API; read_committed cả input khi cần.',
    'Compaction nền không giữ đủ lịch sử; tombstone có thời hạn, replay không hồi sinh record đã dọn.',
    'Lag metric fetch/commit không chứng minh worker hoàn tất; DLQ chuyển tiếp cần bền và có thể phá order.',
    'Backward/forward có đúng reader/writer; Avro default phục vụ đọc thiếu field, không làm ghi optional tự động.',
    'Connect guarantee phụ thuộc connector; outbox local DB tx không làm send Kafka atomic với DB.',
    'TLS khác SASL/mTLS và ACL; xác thực thành công không tự quyền topic/group.'
  ],
  Redis: [
    'Redis có thể là primary data theo thiết kế; cache không quyết định booking; List POP có crash window.',
    'SET thông thường có thể bỏ TTL; INCR atomic không làm INCR+EXPIRE tự atomic hay retry idempotent.',
    'DB commit rồi invalidate vẫn reader race và lỗi xóa; TTL không strong consistency.',
    'Jitter nhiều key khác single-flight một hot key; negative cache phải phân biệt không có và DB lỗi.',
    'Pipeline thuần không atomic; EXEC/Lua runtime error không rollback mọi thay đổi trước đó.',
    'Random token bảo vệ release, không fencing; lease hết không dừng holder, failover có thể mất lock.',
    'Fixed window burst ở biên; ZSET member phải riêng từng request; rate khác concurrency/fail policy.',
    'JWT không bắt buộc Redis, logout không tự hủy JWT offline; idle khác absolute timeout.',
    'RDB/AOF/replica không thay backup; noeviction có thể từ chối ghi; TTL không ngăn eviction sớm.',
    'Replication bất đồng bộ có lag/mất ghi; WAIT không tạo strong consistency; Sentinel không chia key thành shard.',
    '16384 slot khác node/shard/replica; hash tag giúp cùng slot nhưng không tự chia hot key.',
    'SCAN không là snapshot, có duplicate; COUNT chỉ là gợi ý, cursor chưa về 0 chưa kết thúc; slowlog không đo toàn request.',
    'Pub/Sub không replay; Streams cần xử lý pending/claim, XACK không mặc định xóa entry hay atomic với DB.'
  ],
  Database: [
    'Unique nullable trong MySQL cho nhiều NULL; FK không bảo vệ mọi business rule; unique vehicle không giải mọi overlap.',
    'LEFT JOIN filterON/WHERE và COUNT khác nhau; SUM(DISTINCT amount) không chữa nhân entity tổng quát.',
    'SQL đã chạy khác commit; timeout COMMIT chưa rõ; DDL MySQL có implicit commit.',
    'RC/RR consistent read khác locking read; snapshot ổn định không tự bảo vệ xung đột khi ghi.',
    'Deadlock victim rollback transaction khác lock timeout mặc định statement; mọi writer cùng protocol.',
    'Secondary index không bản sao bảng; sau range còn filter/cover, bỏ leftmost không tuyệt đối vô dụng.',
    'EXPLAIN ANALYZE chạy query; Using filesort không tự disk; có key không chứng minh đọc ít hàng.',
    'Keyset cần tuple đủ và stable order, không snapshot; join collection có thể phá page.',
    'Batch size khác transaction size; commit chunk mất whole-file atomic; tăng pool không tăng DB capacity.',
    'Replica/read-your-writes cần lag/snapshot; primary cũng chịu snapshot; replica không thay backup.',
    'Partition cần pruning/index; sharding đổi authority/local transaction, số hàng không tự là ngưỡng.',
    'Online DDL vẫn có metadata lock và chi phí tài nguyên; dual write/backfill cần phối hợp; atomic DDL không rollback tùy ý.',
    'RPO khác RTO; restore phải kiểm; placeholder bind value khác allowlist identifier động.'
  ],
  'Design pattern': [
    'Hold không là row lock kéo dài; finalize/recovery phải kiểm tra owner, deadline và trạng thái hiện tại.',
    'Conditional update kiểm affected rows; version/lock cần mọi writer, không tự bảo vệ invariant nhiều resource.',
    'Inbox marker cùng transaction DB với hiệu ứng; Redis NX trước DB có thể mất việc; eventId khác business key.',
    'Outbox chung transaction bảo vệ intent, không khử duplicate; relay/key/partition/retry đều ảnh hưởng thứ tự.',
    'Timeout không thất bại chắc; retry budget nhiều tầng; DLT không completed và breaker không thay timeout.',
    'Saga không có global isolation; compensation mới có thể thất bại và không luôn chạy ngược thứ tự.',
    'Redis thuần không tự write-through tới MySQL; write-behind cần độ bền và contract báo thành công.',
    'Soft TTL cần giữ value tới hard deadline; jitter không tự giải hot key và không trả stale vô hạn.',
    'Fencing cần nơi ghi kiểm token có thứ tự; holdId/version không tương đương mọi fencing protocol.',
    'CQRS không bắt buộc Kafka, hai DB hay Event Sourcing; Outbox có cleanup không tự là event store đủ để rebuild.'
  ],
  Keycloak: [
    'IAM xác thực/phát token không thay kiểm tra ownership và quyền nghiệp vụ tại API.',
    'Access/ID/refresh token có nơi nhận riêng; OAuth không tự là protocol login; access token không bắt buộc dạng JWT.',
    'PKCE không thay TLS/client authentication; state/nonce khác nhau; CORS không thay kiểm tra redirect URI.',
    'Public/confidential theo khả năng giữ credentials; Client Credentials không tự mang quyền user.',
    'Realm issuer khác clientId/tenant; không tự tin issuer lấy từ token chưa verify.',
    'Role namespace khác nhau; group/mapper/inheritance không tự cập nhật JWT đã phát.',
    'Chữ ký/exp đúng vẫn sai aud/issuer/loại token; kid không là lệnh tin khóa tùy ý.',
    'Client scope/mapper lọc/phát claim, không tự cấp role mới; claim cần nguồn kiểm soát.',
    'Issuer không tự cấu hình audience; client roles cần converter, ROLE_/SCOPE_ khác nhau; CSRF tùy credential flow.',
    'Gateway/service identity không tự giữ quyền người khởi tạo; downstream token cần audience và audit tin cậy.',
    'Logout/session expiry khác access JWT expiry; refresh đồng thời có thể race khi rotation; không retry invalid_grant mù.',
    'SSO còn flow/token riêng; browser context/cookie/policy có thể buộc tương tác; federation khác brokering.',
    'Keycloak outage có thể dùng khóa cache và token còn hạn; lấy khóa mới/online checks vẫn có thể lỗi, không bypass.'
  ],
  Spring: [
    'DI có thể dùng Java thuần và không tự đạt DIP; constructor dependency bắt buộc khác field injection/new ngoài context.',
    'Annotation ngoài scan chưa thành bean; Primary chọn dependency đơn không lọc mọi List candidates.',
    'Prototype được inject trực tiếp không đổi scope; provider tôn trọng scope; Lookup cần điều kiện subclass/factory và cleanup.',
    'Constructor chạy trước field injection; init self-call không qua advice; prototype/crash không bảo đảm mọi destroy callback.',
    'JDK interface proxy khác subclass về final/private; không suy default Boot chỉ từ việc có interface.',
    'Self-call bỏ policy của B nhưng vẫn có transaction ngoài; đổi thành public không làm lời gọi qua proxy.',
    'Service boundary theo invariant; connection có thể lấy lazy; remote HTTP không rollback cùng DB.',
    '7 propagation phân biệt logical/physical; suspend không trả mọi resource; NESTED không commit độc lập hay tự phục hồi JPA state.',
    '5 isolation phụ thuộc DB; join thường giữ thuộc tính ngoài; readOnly không là security/routing hay cấm mọi ghi.',
    'Default với checked exception có thể tùy chỉnh; catch không xóa rollback-only; noRollbackFor không hồi sinh resource.',
    'Async cần proxy/executor; không tự có durability/context/transaction; CallerRuns hoặc get/join có thể vẫn block.',
    'Cache hit có thể bỏ target; key/quyền cần đủ; after-invocation khác commit, callback trong RAM không durable.',
    'Filter/mapping/binding có thể chặn trước controller; MVC advice không bắt mọi lỗi filter/security.',
    'Filter có thể là Spring bean/bridge; interceptor không là security boundary duy nhất; postHandle không luôn sửa được JSON.',
    'Boot metaannotation và package rõ; component scanBasePackages không tự đổi entity/repository scan.',
    'Auto-config có nhiều condition, back-off theo từng bean; jar/OnClass không chứng minh datasource hợp lệ.',
    'Entity state không suy từ ID; first-level cache không cache mọi query; merge trả managed copy khác input.',
    'JPA 3.1: LAZY là hint, EAGER không buộc một SQL; Graph/join giảm N+1 vẫn phải giữ cardinality/page/order.',
    'save chọn persist/merge theo new detection; flush cả context khác commit; ID strategy ảnh hưởng SQL timing.',
    'saveAll không tự JDBC batch; clear trước flush có thể mất pending state; bulk có semantics state/callback/version khác.',
    'SOLID không bắt mỗi class một method hay cấm if; LSP xét behavior, ISP theo vai trò consumer.',
    'DIP nói hướng phụ thuộc, IoC nói quyền điều khiển, DI nói cách cấp dependency; interface phơi SDK chưa chắc giảm coupling.'
  ],
  'Web & API': [
    'Fresher: HTTPS không tự cấp quyền, API không bắt buộc JSON; timeout chưa chứng minh server chưa xử lý.',
    'Fresher: REST không chỉ JSON/CRUD; GET safe, idempotency xét tác động thay vì response giống nhau.',
    'Fresher: 204 không body, 401 có challenge; Content-Type khác Accept, JSON parse khác constraint validation.',
    'Fresher: Controller có thể trả body/view; vẫn cần converter/config; controller không là nơi đầu tiên nhận mọi request.',
    'Fresher: RequestParam đọc query/form khác JSON; missing/type/range khác nhau; header binding chưa xác minh identity.',
    'Fresher: DTO nhỏ/allowlist khác entity; mapper không tự kiểm tra nghiệp vụ hay authorization.',
    'Fresher: Null/empty/blank khác nhau; Size/Positive/Email cho null; ID dương chưa chứng minh tồn tại/khả dụng.',
    'Fresher: Valid không là NotNull; root activation cần trước cascade; new DTO không tự validate.',
    'Fresher: MVC advice không bắt mọi lỗi filter/background; BindingResult phải đúng chỗ; không đổi mọi lỗi thành 400.',
    'Fresher: ResponseEntity.created không insert DB; 201/204 theo kết quả thật; service boundary cần rõ.',
    'Fresher: CORS không xác thực API; token decode khác verify, UUID không thay kiểm tra ownership.',
    'Fresher: Direct call bỏ qua MVC validation; MockMvc chỉ chứng minh security/browser/DB trong scope cấu hình đã chạy.',
    'Middle: HTTP version/TLS không đổi method hay business semantics; stateless không cấm resource state trong DB/cache.',
    'Middle: REST có uniform interface/hypermedia; resource không map cứng theo table; URL đẹp chưa đủ.',
    'Middle: POST/PATCH có thể có operation idempotent nhưng không được bảo đảm chung; PATCH cần atomic apply và presence/null rõ.',
    'Middle: 202 chưa completed, 204/304 không body; 401 có challenge, 405 có Allow; 400/422 theo contract.',
    'Middle: Content-Type khác Accept; JSON long precision/date/money cần contract thống nhất giữa các client.',
    'Middle: Mapping theo conditions, không theo tên Java; filter/preHandle/binding trước controller, postHandle có thể muộn để sửa JSON.',
    'Middle: RequestParam có form; DateTimeFormat không tự cấu hình Jackson body; missing/conversion/range khác nhau.',
    'Middle: Record constraints không tự validate khi new; DTO vẫn có thể bị mass assignment nếu mapping/quyền sai.',
    'Middle: InitBinder allowedFields áp cho WebDataBinder, không là allowlist chung cho Jackson.',
    'Middle: Constraint cần đúng kiểu và null semantics; Email không xác minh mailbox ownership, Size không kiểm miền số.',
    'Middle: Valid cascade bỏ qua null; list elements kiểm riêng; Create group không tự gồm Default hay quyền/PATCH presence.',
    'Middle: MVC 6.1 xét toàn signature để chọn argument/method validation; AOP class Validated khác, return errors không là input 400.',
    'Middle: Cross-field input khác DB invariant; validator không giữ request state hay tạo side effect; pre-check vẫn có race.',
    'Middle: BindingResult đúng phạm vi; tránh trùng superclass handlers; ProblemDetail không tự phân loại lỗi hay cho phép lộ secret.',
    'Middle: ResponseEntity không thực hiện nghiệp vụ; stream đã committed không tùy ý thay bằng JSON; 204 không content.',
    'Middle: Tie-breaker ổn định không là snapshot; cursor không là quyền; count/data cùng scope và server giới hạn size.',
    'Middle: Key cần scope/fingerprint/atomic claim/result/recovery; lease hết không chứng minh side effect chưa xảy ra.',
    'Middle: no-cache khác no-store; ETag theo variant, If-Match strong comparison cần atomic write; filter tag không tự giảm DB query.',
    'Middle: Principal đã verify vẫn cần ownership/tenant/field policy cho detail/list/count/export/job; ID khó đoán không là quyền.',
    'Middle: CORS khác CSRF, site khác origin; HttpOnly vẫn có request dùng cookie, stateless với ambient credentials vẫn có rủi ro CSRF.',
    'Middle: Rate khác concurrency; retry có thể khuếch đại tải và vượt downstream capacity; timeout không tự cancel/rollback.',
    'Middle: Filename/MIME không đáng tin, multipart không tự kiểm file; stream vẫn tốn resource và có giới hạn sau response commit.',
    'Middle: MVC async khác durable job; 202 không tự persistence; cancel requested khác cancelled; download vẫn cần ownership.',
    'Middle: OpenAPI mô tả không tự enforce; gọi method trực tiếp không chạy MVC; compatibility gồm semantics/status/default/enum.'
  ]
};
const reportNames = {Kafka:'kafka',Redis:'redis',Database:'database','Design pattern':'patterns',Keycloak:'keycloak',Spring:'spring','Web & API':'web-api'};
for (const [topic, assertions] of Object.entries(checks)) {
  const subject = manifest.subjects.find(s => s.topic === topic);
  if (assertions.length !== subject.lessons.length) throw new Error(`${topic}: ${assertions.length}/${subject.lessons.length}`);
  const report = `audit/challenger/${reportNames[topic]}.md`;
  const marker = '\n## Từng lesson đã phản kiểm\n';
  const existing = fs.readFileSync(report, 'utf8').split(marker)[0];
  const rows = subject.lessons.map((lesson, i) => `| ${lesson.id} | ${assertions[i]} | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |`);
  fs.writeFileSync(report, existing + marker + '\nBảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.\n\n| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |\n| --- | --- | --- |\n' + rows.join('\n') + '\n');
}
console.log('Wrote 119 lesson rows; Java has its separate 20-row table.');
