# Web & API — phản biện độc lập

Baseline 901705740922ae06aa38041902f5eaeadcae2178. Đã đọc toàn bộ `web-api.js` (24 lessons Middle/Middle+, 72 Q), `web-api-fresher.js` (12 lessons Fresher, 36 Q) và `web-api-project.js` (3 proposal cases/9 câu case). Tổng 36 lessons/108 Q; mọi concept/rule/example/comparison/workflow/tradeoff/answer/deep answer đã đọc theo chunks không bỏ phần bị cắt.

Kết luận: chưa tìm thấy lỗi bản chất cần patch. Challenger và verifier đều đã đọc đủ 36 bài/108 câu, 3 cases/9 câu case và chốt clean qua message. Bảng từng lesson được gửi verifier để xác nhận theo ID.

Đã thử bác bỏ các điểm sau, nhưng điều kiện trong nội dung giữ đúng:

- HTTP safe/idempotent không bắt status/log giống nhau; PUT/DELETE khác POST/PATCH guarantee chung; GET không làm lệnh nghiệp vụ. PATCH có media type/presence/null/atomic apply rõ.
- Status đúng tầng: 204/304 không representation body, 202 chưa hoàn tất, 401 challenge, 405 Allow; 400/422 là contract chứ không định luật mọi Bean Validation.
- DTO/RequestBody/ModelAttribute/InitBinder có đường riêng; binding không xác thực danh tính; unknown-fields policy, record constraints/new, nested null và Default group đều có điều kiện đúng.
- MVC6.1+ method validation phụ thuộc toàn signature/class-level Validated; MethodArgumentNotValidException, HandlerMethodValidationException, conversion và AOP paths không bị gom một loại. Return validation failure không bị map mọi trường hợp về input400.
- Advice không bắt mọi filter/security/background error; response committed/streaming không tùy ý thay bằng JSON; ResponseEntity không thực hiện business action.
- Cursor không snapshot/quyền; key không tự idempotency protocol; no-cache khác no-store, If-Match strong comparison và atomic version guard.
- CORS khác CSRF/auth; same-site khác same-origin, HttpOnly không ngăn request dùng cookie; pure Bearer header khác ambient credentials.
- File input untrusted, parser/working set/concurrency bounded, job202 cần durability riêng, cancel không rollback và mọi status/download/cancel có ownership.
- OpenAPI mô tả không tự enforcement; MockMvc theo test config, direct Java call không kiểm routing/conversion/validation.

Nguồn primary đã mở để kiểm các điều kiện dễ sai:

- Spring MVC Validation, §§ validation levels, BindingResult, class-level Validated và built-in6.1+: https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html .
- HTTP Semantics RFC9110, §§9.2, 9.3, 13.1 và15: https://www.rfc-editor.org/rfc/rfc9110.html .
- HTTP Caching RFC9111, §5.2 Cache-Control: https://www.rfc-editor.org/rfc/rfc9111.html .

Không đề xuất patch. Contract sản xuất/route/status/idempotency/job đều được case giữ là proposal; không thêm kết quả production.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| webapi-fresher-http | Fresher: HTTPS không tự cấp quyền, API không bắt buộc JSON; timeout chưa chứng minh server chưa xử lý. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-rest-methods | Fresher: REST không chỉ JSON/CRUD; GET safe, idempotency xét tác động thay vì response giống nhau. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-status-json | Fresher: 204 không body, 401 có challenge; Content-Type khác Accept, JSON parse khác constraint validation. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-controller | Fresher: Controller có thể trả body/view; vẫn cần converter/config; controller không là nơi đầu tiên nhận mọi request. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-parameters | Fresher: RequestParam đọc query/form khác JSON; missing/type/range khác nhau; header binding chưa xác minh identity. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-dto-body | Fresher: DTO nhỏ/allowlist khác entity; mapper không tự kiểm tra nghiệp vụ hay authorization. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-constraints | Fresher: Null/empty/blank khác nhau; Size/Positive/Email cho null; ID dương chưa chứng minh tồn tại/khả dụng. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-valid | Fresher: Valid không là NotNull; root activation cần trước cascade; new DTO không tự validate. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-errors | Fresher: MVC advice không bắt mọi lỗi filter/background; BindingResult phải đúng chỗ; không đổi mọi lỗi thành 400. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-response-service | Fresher: ResponseEntity.created không insert DB; 201/204 theo kết quả thật; service boundary cần rõ. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-auth-cors | Fresher: CORS không xác thực API; token decode khác verify, UUID không thay kiểm tra ownership. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-fresher-api-testing | Fresher: Direct call bỏ qua MVC validation; MockMvc chỉ chứng minh security/browser/DB trong scope cấu hình đã chạy. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-http | Middle: HTTP version/TLS không đổi method hay business semantics; stateless không cấm resource state trong DB/cache. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-rest-resources | Middle: REST có uniform interface/hypermedia; resource không map cứng theo table; URL đẹp chưa đủ. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-methods | Middle: POST/PATCH có thể có operation idempotent nhưng không được bảo đảm chung; PATCH cần atomic apply và presence/null rõ. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-status-codes | Middle: 202 chưa completed, 204/304 không body; 401 có challenge, 405 có Allow; 400/422 theo contract. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-headers-json | Middle: Content-Type khác Accept; JSON long precision/date/money cần contract thống nhất giữa các client. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-controller-routing | Middle: Mapping theo conditions, không theo tên Java; filter/preHandle/binding trước controller, postHandle có thể muộn để sửa JSON. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-parameters | Middle: RequestParam có form; DateTimeFormat không tự cấu hình Jackson body; missing/conversion/range khác nhau. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-request-body-dto | Middle: Record constraints không tự validate khi new; DTO vẫn có thể bị mass assignment nếu mapping/quyền sai. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-model-binding | Middle: InitBinder allowedFields áp cho WebDataBinder, không là allowlist chung cho Jackson. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-field-validation | Middle: Constraint cần đúng kiểu và null semantics; Email không xác minh mailbox ownership, Size không kiểm miền số. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-nested-groups | Middle: Valid cascade bỏ qua null; list elements kiểm riêng; Create group không tự gồm Default hay quyền/PATCH presence. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-method-validation | Middle: MVC 6.1 xét toàn signature để chọn argument/method validation; AOP class Validated khác, return errors không là input 400. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-business-validation | Middle: Cross-field input khác DB invariant; validator không giữ request state hay tạo side effect; pre-check vẫn có race. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-error-contract | Middle: BindingResult đúng phạm vi; tránh trùng superclass handlers; ProblemDetail không tự phân loại lỗi hay cho phép lộ secret. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-responses | Middle: ResponseEntity không thực hiện nghiệp vụ; stream đã committed không tùy ý thay bằng JSON; 204 không content. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-pagination | Middle: Tie-breaker ổn định không là snapshot; cursor không là quyền; count/data cùng scope và server giới hạn size. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-idempotency | Middle: Key cần scope/fingerprint/atomic claim/result/recovery; lease hết không chứng minh side effect chưa xảy ra. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-http-cache-preconditions | Middle: no-cache khác no-store; ETag theo variant, If-Match strong comparison cần atomic write; filter tag không tự giảm DB query. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-authorization | Middle: Principal đã verify vẫn cần ownership/tenant/field policy cho detail/list/count/export/job; ID khó đoán không là quyền. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-browser-security | Middle: CORS khác CSRF, site khác origin; HttpOnly vẫn có request dùng cookie, stateless với ambient credentials vẫn có rủi ro CSRF. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-timeouts-rate-limits | Middle: Rate khác concurrency; retry có thể khuếch đại tải và vượt downstream capacity; timeout không tự cancel/rollback. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-files | Middle: Filename/MIME không đáng tin, multipart không tự kiểm file; stream vẫn tốn resource và có giới hạn sau response commit. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-async-jobs | Middle: MVC async khác durable job; 202 không tự persistence; cancel requested khác cancelled; download vẫn cần ownership. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| webapi-contracts-testing | Middle: OpenAPI mô tả không tự enforce; gọi method trực tiếp không chạy MVC; compatibility gồm semantics/status/default/enum. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
