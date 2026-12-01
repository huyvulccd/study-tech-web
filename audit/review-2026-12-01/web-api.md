# Rà soát Web & API (Middle) — 01/12/2026

**Phạm vi:** chỉ `content/web-api.js` (track Middle/Middle+): 24 bài, 55 concept, 6 ví dụ code, 3 bảng so sánh, 72 câu hỏi. Không xét `web-api-fresher.js` và `web-api-project.js`.

**Baseline:** Java 17+, Spring Framework 6.1+ (có built-in MVC method validation), Spring Boot 3, Servlet stack. Đã tôn trọng các câu được README cố ý viết có điều kiện ("Web & API": idempotent nói intended effects, Valid ≠ NotNull, 6.1 built-in khác AOP, InitBinder không bảo vệ Jackson body, Advice không bắt mọi lỗi filter/security, CORS ≠ authz/CSRF, ETag cần atomic write, 202 không bảo đảm job bền).

**Cách làm:**
- Đọc trọn 507 dòng `web-api.js`: mọi overview, problem, solution, concept, rule, example, comparison, workflow, tradeoff, answer, minimum, middle, deep/deepAnswer, frame và sources.
- Đọc `audit/challenger/web-api.md`, `audit/verifier/web-api.md`, `audit/RESOLUTIONS.md`. Hai báo cáo trước không có finding nào cho Web & API, nên không có mục đã resolved cần tránh lặp.
- Chỉ giữ finding nào có bằng chứng từ nguồn primary đã tải trong lượt này:
  - RFC 9110/9111/9457/6585/5789/7396/8259/6265, bản `.txt` trên rfc-editor.org, tìm bằng grep.
  - Tài liệu tham chiếu docs.spring.io (bản hiện hành là 7.1) và javadoc 6.1.x.
  - Mã nguồn Spring Framework nhánh `6.1.x` trên raw.githubusercontent.com.
  - Spec Jakarta Bean Validation 3.0, release notes Spring Boot, OWASP, WHATWG Fetch, Stripe, Google AIP.

## Tóm tắt

| Mức | Số finding | ID |
| --- | ---: | --- |
| Sai | 1 | WA-04 |
| Thiếu điều kiện | 8 | WA-01, WA-02, WA-03, WA-05, WA-08, WA-09, WA-10, WA-11 |
| Lỗi thời | 0 | — |
| Code sai | 0 | — |
| Mâu thuẫn | 0 | — |
| Diễn đạt dễ hiểu sai | 2 | WA-06, WA-07 |
| **Tổng** | **11** | |

Nhìn chung bài viết được rào điều kiện cẩn thận và không có lỗi bản chất nặng. Các finding chủ yếu là điểm Middle/Middle+ mà người phỏng vấn mạnh sẽ hỏi tiếp: status mặc định của từng exception validation, catch-all nuốt AccessDeniedException, phiên bản Boot đi kèm Spring 6.1. Ngoài ra có một chỗ đảo nghĩa thuật ngữ RFC (If-None-Match) và một nguồn trích không hỗ trợ claim (SameSite trích RFC 6265).

Thứ tự ưu tiên sửa: WA-02 → WA-03 → WA-01 → WA-04 → WA-08 → các mục còn lại.

---

## Findings

### WA-01 — Thiếu điều kiện (phiên bản): "Boot 3" chưa đủ để có Spring 6.1

- **Vị trí:** `scope` của subject (dòng 4); bài `webapi-method-validation` (`overview`, `solution`).
- **Trích:** "Ví dụ Java 17+/Spring 6.1+/Boot 3 dùng jakarta.*"
- **Vì sao:** Boot 3.0/3.1 đi kèm Spring Framework 6.0, chưa có built-in MVC method validation. Spring 6.1 (từ Boot 3.2) cũng bỏ việc đoán tên tham số từ bytecode. Người học dùng Boot 3.1 sẽ thấy hành vi khác hẳn ví dụ `@RequestParam @Min` không có class-level `@Validated`: controller không được validate, nên lỗi không ra 400.
- **Nguồn:**
  - https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.2-Release-Notes — "Spring Boot 3.2.0 moves to new versions of the following Spring projects:" … "Spring Framework 6.1"
  - https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.1-Release-Notes — "Spring Boot 3.1.0 moves to new versions of several Spring projects:" … "Spring Framework 6.0.9"
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html — "the Spring MVC built-in support for method validation added in Spring Framework 6.1"
- **Đề xuất sửa (scope):** "Ví dụ Java 17+/Spring Framework 6.1+ (tức Spring Boot 3.2+; Boot 3.0/3.1 đi kèm Spring 6.0, chưa có built-in MVC method validation) dùng jakarta.*."

### WA-02 — Thiếu điều kiện: chưa nêu status mặc định của từng exception validation, nên tình huống "query Min → 500" thiếu nguyên nhân cụ thể

- **Vị trí:**
  - `webapi-method-validation`, concept "Class-level Validated và proxy", `meaning`.
  - Câu `webapi-query-500`, `answer`.
  - Câu `webapi-validation-exceptions`, `minimum`.
- **Trích:**
  - "ConstraintViolationException là đường phổ biến mặc định; cấu hình adaptation có thể cho exception khác."
  - "bổ sung xử lý đường built-in method validation hoặc AOP đúng cấu hình."
- **Vì sao:** Middle cần biết mapping mặc định để chẩn đoán được ngay:
  - `HandlerMethodValidationException`: 400 khi lỗi input, 500 khi lỗi return value.
  - `MethodValidationException`: 500.
  - `ConstraintViolationException` (đường AOP qua class-level `@Validated`): không có trong bảng của `DefaultHandlerExceptionResolver`, nên rơi thành 500 nếu app không tự map.

  Đây chính là hai nguyên nhân điển hình của tình huống `webapi-query-500`: (a) controller còn class-level `@Validated` mà không có handler cho `ConstraintViolationException`; (b) đã bỏ `@Validated` nhưng `HandlerMethodValidationException` bị một catch-all `@ExceptionHandler(Exception.class)` nuốt thành 500.
- **Nguồn:**
  - https://docs.spring.io/spring-framework/docs/6.1.x/javadoc-api/org/springframework/web/servlet/mvc/support/DefaultHandlerExceptionResolver.html — "HandlerMethodValidationException | 400 (SC_BAD_REQUEST)"; "MethodValidationException | 500 (SC_INTERNAL_SERVER_ERROR)". Bảng không có `ConstraintViolationException`.
  - https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-web/src/main/java/org/springframework/web/method/annotation/HandlerMethodValidationException.java — "The {@link #getStatusCode()} is 400 for input validation errors, and 500 / for validation errors on a return value."
  - https://docs.spring.io/spring-framework/reference/core/validation/beanvalidation.html — "By default, `jakarta.validation.ConstraintViolationException` is raised with the set of `ConstraintViolation`s"
- **Đề xuất sửa (thêm vào `answer` của `webapi-query-500`):** "Mặc định MVC trả 400 cho HandlerMethodValidationException (500 nếu lỗi nằm ở return value) và 500 cho MethodValidationException. ConstraintViolationException của đường AOP (class-level @Validated + MethodValidationPostProcessor) không được resolver mặc định map nên thành 500 nếu app không xử lý. Vì vậy em kiểm tra: controller còn @Validated ở class không; nếu đã bỏ thì có catch-all Exception nào nuốt HandlerMethodValidationException không."

### WA-03 — Thiếu điều kiện: catch-all trong advice có thể nuốt AccessDeniedException/AuthenticationException của method security

- **Vị trí:**
  - `webapi-error-contract`: `tradeoffs[0]` và concept "BindingResult và exception handlers", rule thứ 3.
  - `webapi-authorization`: concept "Authentication và authorization là hai câu hỏi", rule thứ 2.
  - Câu `webapi-advice-scope`, `deepAnswer`.
- **Trích:**
  - "Một catch-all có ích để tránh lộ lỗi nhưng không được biến bug server thành lỗi input."
  - "Advice không mặc định bắt mọi lỗi filter, security hoặc async work ngoài request MVC."
- **Vì sao:** Bài mới nêu một chiều: lỗi ở filter không vào advice. Chiều ngược lại cũng hay bị hỏi và là bug thực tế. `@PreAuthorize` trên controller/service ném `AccessDeniedException` bên trong lời gọi handler. Exception này đi qua `HandlerExceptionResolver` trước. Nếu advice có `@ExceptionHandler(Exception.class)` thì exception bị xử lý ở đó (thường thành 500), không truyền ngược về `ExceptionTranslationFilter` để thành 403/401 theo security contract. (Đây là suy luận ghép hai đoạn tài liệu bên dưới.)
- **Nguồn:**
  - https://docs.spring.io/spring-security/reference/servlet/architecture.html — "if another part of the application, (AuthorizationFilter or method security) throws an AuthenticationException or AccessDeniedException it is caught and handled here."
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-exceptionhandler.html — "A rethrown exception is propagated through the remaining resolution chain, as though the given `@ExceptionHandler` method would not have matched"
- **Đề xuất sửa (thêm rule vào concept "BindingResult và exception handlers"):** "Ngược lại, AccessDeniedException/AuthenticationException từ method security (@PreAuthorize) được ném trong lúc gọi handler nên đi qua advice trước. Catch-all Exception có thể nuốt chúng thành 500. Hãy rethrow hai loại này hoặc map rõ sang 403/401 cùng error contract với security."

### WA-04 — Sai (thuật ngữ RFC bị đảo): "trả 304 khi điều kiện thỏa"

- **Vị trí:** `webapi-http-cache-preconditions`, concept "ETag và conditional GET", `meaning`.
- **Trích:** "If-None-Match cho phép server trả 304 khi điều kiện theo HTTP thỏa."
- **Vì sao:** Theo RFC 9110, điều kiện If-None-Match là *false* khi có tag khớp. Khi đó server không thực hiện method và trả 304 (với GET/HEAD) hoặc 412 (với các method khác). Câu hiện tại đảo nghĩa, và còn thiếu hai ý:
  - nhánh 412 cho method không phải GET/HEAD, ví dụ `If-None-Match: *` để tạo resource chỉ khi chưa tồn tại;
  - If-None-Match dùng weak comparison, còn If-Match dùng strong comparison (bài đã nói đúng phần If-Match).
- **Nguồn:** https://www.rfc-editor.org/rfc/rfc9110.txt
  - §13.1.2: "the condition is / false if one of the listed tags matches the entity tag of the selected representation."
  - "MUST respond with either a) the 304 (Not / Modified) status code if the request method is GET or HEAD or b) the / 412 (Precondition Failed) status code for all other request methods."
  - "A recipient MUST use the weak comparison function when comparing / entity tags for If-None-Match"
- **Đề xuất sửa:** "If-None-Match (so sánh weak): nếu một tag khớp, điều kiện là false. Khi đó server không thực hiện method mà trả 304 với GET/HEAD, hoặc 412 với method khác (ví dụ PUT kèm If-None-Match: * để chỉ tạo khi chưa có)."

### WA-05 — Thiếu điều kiện: advice ví dụ có thể không chạy nếu bật ProblemDetail của Spring Boot

- **Vị trí:** `webapi-error-contract`, `example` ("Advice đơn giản…") và `explanation`.
- **Trích:** "Không extends ResponseEntityExceptionHandler trong ví dụ này."
- **Vì sao:** Khi `spring.mvc.problemdetails.enabled=true`, Boot đăng ký một `ResponseEntityExceptionHandler` có order 0. Handler này cũng xử lý `MethodArgumentNotValidException`. Class `ApiErrors` trong ví dụ không có `@Order`, nên đứng sau handler của Boot và handler `invalidBody` sẽ không được gọi. Người học sẽ thấy body khác với ví dụ (không có `code`).
- **Nguồn:** https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html — "In Spring Boot, the `spring.mvc.problemdetails.enabled` property autoconfigures a `ResponseEntityExceptionHandler`" … "You'll need to ensure your handler is ordered ahead of the one configured by Spring Boot whose order is 0."
- **Đề xuất sửa (thêm vào `explanation`):** "Nếu bật spring.mvc.problemdetails.enabled, Boot đã có một ResponseEntityExceptionHandler với order 0. Khi đó cần extends ResponseEntityExceptionHandler và override hook, hoặc đặt @Order ưu tiên hơn cho advice này."

### WA-06 — Diễn đạt dễ hiểu sai: "WebDataBinder… là đường khác với Jackson RequestBody"

- **Vị trí:** `webapi-model-binding`, `overview`; câu `webapi-initbinder`, `answer`.
- **Trích:** "WebDataBinder thực hiện binding/conversion và có thể áp validation. Đây là đường khác với Jackson đọc JSON qua RequestBody."
- **Vì sao:** Phần *binding* thì đúng là khác: allowedFields và formatter của binder không áp vào Jackson. Nhưng *validation* của `@Valid @RequestBody` vẫn chạy qua một `WebDataBinder` do binder factory tạo, và factory này gọi các method `@InitBinder`. Nghĩa là Validator thêm bằng `binder.addValidators(...)` trong `@InitBinder` vẫn áp cho body JSON, trong phạm vi tên object khớp `@InitBinder(value)` nếu có khai báo. Người học dễ suy sai thành "@InitBinder không ảnh hưởng gì tới @RequestBody".
- **Nguồn:**
  - https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-webmvc/src/main/java/org/springframework/web/servlet/mvc/method/annotation/RequestResponseBodyMethodProcessor.java (dòng 140–142) — "WebDataBinder binder = binderFactory.createBinder(webRequest, arg, name, type);" … "validateIfApplicable(binder, parameter);"
  - https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-web/src/main/java/org/springframework/web/method/annotation/InitBinderDataBinderFactory.java (dòng 65–68) — "public void initBinder(WebDataBinder dataBinder, NativeWebRequest request)" … "binderMethod.invokeForRequest(request, null, dataBinder);"
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-config/validation.html — "you can also register `Validator` implementations locally" (ví dụ `binder.addValidators(new FooValidator())` trong `@InitBinder`).
- **Đề xuất sửa (overview):** "WebDataBinder bind/convert request parameters cho ModelAttribute. Jackson tự đọc JSON của RequestBody nên allowedFields/formatter của binder không áp vào body. Tuy vậy, validation của @Valid RequestBody vẫn chạy qua một WebDataBinder, nên Validator đăng ký trong @InitBinder vẫn có thể áp cho body."

### WA-07 — Diễn đạt dễ hiểu sai: `/vehicles/{id}` với `/vehicles/search` "cần cấu hình"

- **Vị trí:** `webapi-controller-routing`, concept "Mapping conditions và route ambiguity", `practicalExample`.
- **Trích:** "/vehicles/{id} và /vehicles/search cần cấu hình/matching rõ"
- **Vì sao:** Spring MVC tự chọn pattern cụ thể hơn: literal `/vehicles/search` thắng `/vehicles/{id}`, không cần cấu hình thêm. Rủi ro thật nằm ở chỗ khác: khi *chỉ có* `/{id}` (kiểu Long), request `GET /vehicles/search` rơi vào `{id}` và báo lỗi conversion 400. Còn ambiguity thật là hai pattern có cùng độ cụ thể và cùng điều kiện. Câu hiện tại khiến người học tưởng hai route này xung đột.
- **Nguồn:** https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html — "When multiple patterns match a URL, the best match must be selected." / "A pattern is more specific if it has a lower count of URI variables (counted as 1)…"
- **Đề xuất sửa:** "Có cả /vehicles/search và /vehicles/{id} thì Spring chọn pattern literal cụ thể hơn. Nếu chỉ có /{id} kiểu Long thì 'search' sẽ thành lỗi conversion 400. Còn hai POST cùng path/conditions thì không phân biệt được chỉ vì tên method createA/createB khác nhau."

### WA-08 — Thiếu điều kiện (nguồn): claim về SameSite được trích RFC 6265, nhưng RFC này không định nghĩa SameSite

- **Vị trí:**
  - `webapi-browser-security`, concept "Secure, HttpOnly và SameSite" (meaning và rules).
  - `tradeoffs[1]` của bài.
  - `sources` của bài: `['cors','fetch','csrf','cookies','security']`.
  - Câu `webapi-csrf-cookies`, sources `['csrf','cookies','fetch']`.
- **Trích:** "SameSite dùng khái niệm site, không giống origin; Lax/Strict/None có tradeoff, None thường cần Secure theo browser hiện đại."
- **Vì sao:** Nội dung về SameSite đúng, nhưng không nguồn nào được gắn ủng hộ nó:
  - `cookies` = RFC 6265 không hề chứa từ "SameSite" (grep bản .txt cho 0 kết quả). SameSite nằm trong draft rfc6265bis, đến hôm nay vẫn chưa thành RFC.
  - Trang Spring Security CSRF đã kiểm cũng không nói về SameSite.

  Người học tra nguồn sẽ không tìm thấy căn cứ.
- **Nguồn:**
  - https://www.rfc-editor.org/rfc/rfc6265.txt — 0 kết quả cho "samesite". RFC chỉ có "The Secure attribute limits the scope of the cookie to "secure" / channels" và "The HttpOnly attribute limits the scope of the cookie to HTTP / requests."
  - https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/ — trạng thái "Active Internet-Draft (httpbis WG)", bản draft-22, RFC Editor "blocked: Final Approval Pending".
  - https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html — "SameSite is useful as a defense-in-depth control but it does not replace a proper CSRF defense in most deployments." / "None permits cookies in cross-site contexts and requires the Secure attribute."
- **Đề xuất sửa:** Thêm source `samesite: { title: 'IETF draft · Cookies (rfc6265bis), chưa là RFC', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/' }` và `csrfOwasp` (OWASP CSRF Cheat Sheet), gắn vào bài và câu `webapi-csrf-cookies`. Câu đề xuất thêm vào rule: "SameSite là lớp phòng thủ bổ sung, không thay CSRF token khi dùng cookie/session (OWASP)."

### WA-09 — Thiếu điều kiện (ý Middle còn thiếu): 413 Content Too Large cho upload vượt giới hạn

- **Vị trí:**
  - `webapi-status-codes`, `comparison`: không có hàng 413.
  - `webapi-files`, concept "Multipart binding và file input", rule "Giới hạn size, số part…".
  - Câu `webapi-upload-memory`.
- **Trích:** "Giới hạn size, số part, thời gian và parsing; tránh getBytes toàn file khi không phù hợp bộ nhớ."
- **Vì sao:** Bài nhấn mạnh giới hạn upload nhưng không nêu status/exception khi vượt giới hạn. Đây là câu hỏi phỏng vấn phổ biến ("upload quá lớn trả gì?"). Từ Spring 6.1, `MaxUploadSizeExceededException` là `ErrorResponse` với status 413.
- **Nguồn:**
  - https://www.rfc-editor.org/rfc/rfc9110.txt §15.5.14 — "The 413 (Content Too Large) status code indicates that the server is / refusing to process a request because the request content is larger"
  - https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-web/src/main/java/org/springframework/web/multipart/MaxUploadSizeExceededException.java — "ProblemDetail.forStatusAndDetail(HttpStatus.PAYLOAD_TOO_LARGE, "Maximum upload size exceeded");"
  - Javadoc 6.1.x: "public class MaxUploadSizeExceededException extends MultipartException implements ErrorResponse"
- **Đề xuất sửa:**
  - Thêm vào rule: "Vượt giới hạn kích thước nên trả 413 Content Too Large theo error contract. Với Spring MVC 6.1+, MaxUploadSizeExceededException là ErrorResponse với status 413. Giới hạn ở proxy/container có thể chặn trước khi tới MVC."
  - Thêm "413" vào hàng 400/422 hoặc thêm một hàng riêng trong `comparison`.

### WA-10 — Thiếu điều kiện: retry PUT kèm If-Match sau khi mất response có thể nhận 412 dù lần đầu đã thành công

- **Vị trí:**
  - `webapi-http-cache-preconditions`, concept "If-Match và atomic version check", rule đầu.
  - Câu `webapi-lost-update`, `answer`.
- **Trích:** "Precondition không thỏa thường trả 412"
- **Vì sao:** Đây là chỗ nối giữa bài idempotency/timeout và precondition. Kịch bản: client PUT kèm `If-Match: v7`, server commit lên v8 nhưng response bị mất, client retry cùng `v7` và nhận 412. Nếu client hiểu 412 là "bị người khác ghi đè" thì sai. RFC cho phép server trả 2xx khi thấy thay đổi đã được áp dụng. Còn client nên GET lại và so representation, không tự ghi đè bằng version mới.
- **Nguồn:** https://www.rfc-editor.org/rfc/rfc9110.txt §13.1.1 — "if the request is a state-changing operation that / appears to have already been applied to the selected representation," … "the origin server MAY respond with a 2xx (Successful) status code"
- **Đề xuất sửa (thêm rule):** "Retry một update có If-Match sau timeout có thể nhận 412 dù lần đầu đã commit. RFC cho phép server trả 2xx nếu nhận ra thay đổi đã được áp. Phía client nên GET lại và so sánh trước khi quyết định, không tự lấy version mới để ghi đè."

### WA-11 — Thiếu điều kiện: groups trong built-in MVC method validation lấy từ `@Validated` trên method, không phải từ annotation trên parameter

- **Vị trí:**
  - `webapi-nested-groups`, concept "Groups là tập constraint được chọn", `meaning`.
  - Câu `webapi-groups`, `deepAnswer`.
  - Liên quan: `webapi-method-validation`.
- **Trích:**
  - "Validated(Create.class) yêu cầu tập group đó…"
  - "Cần validate với đúng groups hoặc đi qua endpoint có Validated tương ứng."
- **Vì sao:** Bài chưa nói *đặt @Validated(groups) ở đâu* trên 6.1+. Khi method validation áp dụng (ví dụ có thêm `@RequestParam @Min`):
  - Groups được lấy từ `@Validated` trên *method* (class-level thì tắt built-in).
  - Tham số `@Valid` bị loại khỏi Bean Validation ở mức argument để nhường cho method validation.
  - Tham số dùng `@Validated(Create.class)` thay cho `@Valid` thì vẫn theo đường argument (`MethodArgumentNotValidException`).

  Nếu không biết điều này, người học khó giải thích vì sao group "không chạy" hoặc vì sao xuất hiện hai loại exception trong cùng một endpoint.
- **Nguồn:**
  - https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-context/src/main/java/org/springframework/validation/beanvalidation/MethodValidationAdapter.java (dòng 216–231) — "Validated validatedAnn = AnnotationUtils.findAnnotation(method, Validated.class);" … "return (validatedAnn != null ? validatedAnn.value() : new Class<?>[0]);"
  - https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-web/src/main/java/org/springframework/web/bind/support/DefaultDataBinderFactory.java (dòng 79–80, 151–152) — "By default, if the parameter has {@code @Valid}, Bean Validation is / excluded, deferring to method validation."
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html — "method validation covers both method parameter constraints and nested constraints via `@Valid`."
- **Đề xuất sửa (thêm rule vào concept Groups):** "Với MVC 6.1+ built-in method validation, groups lấy từ @Validated đặt trên handler method; class-level @Validated sẽ chuyển sang đường AOP. Tham số dùng @Validated(groups) thay cho @Valid vẫn đi đường argument validation. Test đúng chữ ký thực tế."

---

## Nghi vấn chưa kiểm chứng

- **Spring Boot 4/Jackson 3:** Boot 4 mặc định dùng Jackson 3, một số default deserialization có thể đã đổi (ví dụ null cho primitive, unknown properties). Các câu "primitive có default 0", "unknown properties tùy config" vẫn được rào điều kiện nên chưa sai với baseline Boot 3, nhưng chưa kiểm chứng trên Jackson 3.
- **Spring Security 7 + CORS cấu hình ở MVC:** chưa kiểm chứng `http.cors()` của Security 7 còn tự lấy cấu hình từ `CorsRegistry` của MVC như Security 6 hay không. Bài chỉ nói "phối hợp security chain" nên chưa thành lỗi.
- **Upload vượt giới hạn trên Tomcat:** chưa kiểm chứng `MaxUploadSizeExceededException` phát sinh lúc parse multipart (trước khi chọn handler) có luôn tới được `@ControllerAdvice` hay không, hay bị container/proxy chặn trước. WA-09 vì vậy chỉ đề xuất câu có điều kiện.
- **Idempotency-Key:** chưa kiểm chứng trạng thái hiện tại của IETF draft "The Idempotency-Key HTTP Header Field". Bài gọi Idempotency-Key là "một cách triển khai" và dẫn Stripe làm ví dụ provider là phù hợp. Bản thân Stripe hiện cũng phân biệt hành vi giữa API v1 và v2.
- **OpenAPI:** source đang trỏ OAS 3.1.1. Chưa kiểm chứng toolchain của dự án đã hỗ trợ OAS 3.2 chưa; không coi đây là lỗi.

## Spot-check nguồn (≥ 10)

| Key trong file | URL | Claim gần đó | Kết quả |
| --- | --- | --- | --- |
| http | rfc-editor.org/rfc/rfc9110 (.txt) | PUT/DELETE/safe idempotent; GET body không có semantics; 401 MUST WWW-Authenticate; 405 MUST Allow; 422; If-Match strong; 403 MAY ẩn bằng 404 | Khớp (trừ WA-04) |
| caching | rfc9111 | no-cache phải validate trước khi reuse; no-store MUST NOT store; private: shared cache MUST NOT store | Khớp |
| problem | rfc9457 | "Generators MUST use the same status code in the actual HTTP response" | Khớp |
| limits | rfc6585 | 429 "MAY include a Retry-After"; 428 | Khớp |
| patch | rfc5789 | "MUST apply the entire set of changes atomically" | Khớp |
| mergePatch | rfc7396 | "Null values in the merge patch are given special meaning to indicate the removal" | Khớp |
| json | rfc8259 | integer trong [-(2**53)+1, (2**53)-1] mới interoperable | Khớp |
| cookies | rfc6265 | Secure/HttpOnly | Khớp; **SameSite không có** (WA-08) |
| mvcValidation | docs.spring.io …/ann-validation.html | MANVE vs HMVE; bỏ class-level @Validated; BindingResult khi có method validation | Khớp |
| methodValidation | …/core/validation/beanvalidation.html | ConstraintViolationException mặc định; adaptConstraintViolations | Khớp |
| errors | …/mvc-ann-rest-exceptions.html | ProblemDetail status quyết định HTTP status; application/problem+json | Khớp |
| interception | …/handlermapping-interceptor.html | postHandle quá muộn với @ResponseBody; interceptor không phải security layer | Khớp |
| mapping | …/ann-requestmapping.html | consumes ↔ Content-Type, produces ↔ Accept; RequestMapping khớp mọi method | Khớp |
| advice | …/ann-exceptionhandler.html | ExceptionHandler xử lý exception từ controller | Khớp |
| binder | …/ann-initbinder.html | InitBinder khởi tạo WebDataBinder | Khớp |
| multipart | …/multipart-forms.html | RequestParam MultipartFile; RequestPart qua HttpMessageConverter | Khớp |
| async | …/mvc-ann-async.html | container thread được giải phóng; không có thông báo khi client ngắt kết nối | Khớp |
| security | spring-security …/architecture.html | ExceptionTranslationFilter | Khớp (dùng cho WA-03) |
| csrf | spring-security …/csrf.html | bảo vệ CSRF mặc định cho unsafe methods | Khớp; không nói SameSite |
| fetch | fetch.spec.whatwg.org | "If credentials mode is "include", then `Access-Control-Allow-Origin` cannot be `*`." | Khớp |
| validation | jakarta-bean-validation-spec-3.0 | "Null references are ignored."; constraint không khai group thuộc Default; UnexpectedTypeException; isValid thread-safe | Khớp |
| idempotency | docs.stripe.com/api/idempotent_requests | so sánh tham số, giữ key ≥ 24h, lưu cả 500 | Khớp (contract riêng của provider) |
| paging | google.aip.dev/158 | page token opaque; tham số khác thì báo INVALID_ARGUMENT; total_size tùy chọn | Khớp |
| uploads | OWASP File Upload CS | Content-Type "cannot be trusted"; filename do ứng dụng sinh | Khớp |

## Điểm tốt nên giữ

- Định nghĩa safe/idempotent theo intended effect, PATCH atomic, Merge Patch null, cùng các header bắt buộc của 401/405 đều đúng nguyên văn RFC 9110/5789/7396.
- Phân biệt các đường MethodArgumentNotValidException, HandlerMethodValidationException, AOP và conversion; hướng dẫn bỏ class-level `@Validated` đúng tài liệu Spring 6.1.
- Interceptor không phải security layer và postHandle quá muộn với `@ResponseBody`: khớp đúng cảnh báo trong Spring docs.
- Khai báo tên `@PathVariable`/`@RequestParam` tường minh: đúng với thay đổi `-parameters` từ Spring 6.1/Boot 3.2.
- Ưu tiên DTO/allowlist hơn denylist: phù hợp hướng của Spring (từ 7.1, `disallowedFields` đã deprecated).

## Coverage

**Bài (24, group id `webapi-<id>`):** http, rest-resources, methods, status-codes, headers-json, controller-routing, parameters, request-body-dto, model-binding, field-validation, nested-groups, method-validation, business-validation, error-contract, responses, pagination, idempotency, http-cache-preconditions, authorization, browser-security, timeouts-rate-limits, files, async-jobs, contracts-testing. Đã đọc toàn bộ 55 concept, 6 example, 3 comparison, workflow, tradeoffs và sources của mỗi bài.

**Câu hỏi (72):** webapi-http-parts, webapi-https-stateless, webapi-timeout-outcome, webapi-rest-definition, webapi-resource-uri, webapi-get-cancel, webapi-safe-idempotent, webapi-put-patch, webapi-patch-null, webapi-success-status, webapi-client-errors, webapi-all-200, webapi-content-accept, webapi-json-contract, webapi-long-id-changed, webapi-restcontroller, webapi-request-mapping, webapi-string-view, webapi-bind-sources, webapi-conversion-validation, webapi-query-not-number, webapi-requestbody-dto, webapi-body-defaults, webapi-entity-overposting, webapi-modelattribute, webapi-initbinder, webapi-form-overposting, webapi-null-empty-blank, webapi-format-not-business, webapi-email-null, webapi-valid-validated, webapi-groups, webapi-nested-skipped, webapi-validation-exceptions, webapi-controller-validated, webapi-query-500, webapi-cross-field, webapi-validation-race, webapi-double-booking, webapi-advice-scope, webapi-problem-detail, webapi-errors-all-200, webapi-responseentity, webapi-response-committed, webapi-created-but-empty, webapi-list-contract, webapi-offset-cursor, webapi-pages-duplicates, webapi-idempotency-key, webapi-idempotency-atomicity, webapi-post-timeout, webapi-cache-control, webapi-etag-conditions, webapi-lost-update, webapi-authn-authz, webapi-object-permission, webapi-id-tampering, webapi-cors, webapi-csrf-cookies, webapi-browser-only-failure, webapi-timeout-retry, webapi-rate-concurrency, webapi-retry-storm, webapi-multipart, webapi-file-response, webapi-upload-memory, webapi-202-job, webapi-job-cancel, webapi-job-lost-restart, webapi-breaking-contract, webapi-openapi-tests, webapi-direct-test-missed.

Không sửa file nội dung nào. Chỉ tạo báo cáo này.

## Kết quả sửa (01/12/2026)

Đã sửa trong `content/web-api.js` theo hai đợt. Không thêm hoặc bớt chapter, concept, câu hỏi; không đổi id (vẫn 24 bài / 72 câu Middle). Các concept được thêm rule vẫn có ≥ 3 rule không trùng. Source key mới: `bootVersions`, `exceptionResolver`, `binderValidator`, `samesite`, `csrfOwasp`.

**Đợt 1**
- **WA-04 — Đã sửa:**
  - Concept "ETag và conditional GET" giờ nêu: tag khớp (so sánh weak) thì điều kiện là false; GET/HEAD nhận 304, method khác nhận 412, kèm ví dụ `If-None-Match: *`.
  - Câu `webapi-etag-conditions` được sửa tương ứng.
- **WA-01 — Đã sửa:** `scope` ghi "Spring Framework 6.1+ (tức Spring Boot 3.2+; Boot 3.0/3.1 đi kèm Spring 6.0…)". Overview của bài method-validation thêm "(Spring Boot 3.2+)". Thêm source `bootVersions`.
- **WA-02 — Đã sửa:**
  - Rule trong concept "Argument validation và method validation" nêu status mặc định: HandlerMethodValidationException 400/500, MethodValidationException 500.
  - Meaning của concept "Class-level Validated và proxy" nêu ConstraintViolationException thành 500 nếu app không tự map.
  - Answer `webapi-query-500` nêu hai nguyên nhân điển hình.
  - Thêm source `exceptionResolver` vào bài và câu.
- **WA-03 — Đã sửa:**
  - Thêm rule thứ 4 cho concept "BindingResult và exception handlers": catch-all có thể nuốt AccessDeniedException/AuthenticationException của method security.
  - Sửa `tradeoffs[0]` và deepAnswer của `webapi-advice-scope`.
  - Thêm source `authorization` vào bài và câu.

**Đợt 2**
- **WA-05 — Đã sửa:** `explanation` của ví dụ advice thêm điều kiện về `spring.mvc.problemdetails.enabled` / order 0: cần extends hoặc đặt `@Order`.
- **WA-06 — Đã sửa:**
  - Overview bài model-binding tách binding (allowedFields/formatter không áp vào Jackson body) khỏi validation: Validator đăng ký trong InitBinder vẫn có thể áp cho `@Valid` RequestBody.
  - Thêm source `binderValidator`.
- **WA-07 — Đã sửa:** practicalExample của concept "Mapping conditions và route ambiguity": Spring chọn pattern literal cụ thể hơn; nếu chỉ có `/{id}` kiểu Long thì request tới `/vehicles/search` thành lỗi conversion 400.
- **WA-08 — Đã sửa:**
  - Title `cookies` ghi rõ RFC 6265 không định nghĩa SameSite.
  - Thêm source `samesite` (draft rfc6265bis) và `csrfOwasp`, gắn vào bài browser-security và câu `webapi-csrf-cookies`.
  - Thêm rule: SameSite là lớp phòng thủ bổ sung, không thay CSRF token.
- **WA-09 — Đã sửa:**
  - Thêm rule 413 / MaxUploadSizeExceededException vào concept "Multipart binding và file input".
  - Thêm hàng `413` vào bảng comparison của bài status-codes.
  - Thêm source `http` vào bài files.
- **WA-10 — Đã sửa:** Thêm rule về retry có If-Match sau timeout (412 dù đã commit; RFC cho phép trả 2xx) vào concept "If-Match và atomic version check". Bổ sung câu tương ứng trong answer `webapi-lost-update`.
- **WA-11 — Đã sửa:** Thêm rule thứ 4 cho concept "Groups là tập constraint được chọn": với built-in method validation, groups lấy từ `@Validated` trên handler method. Sửa deepAnswer `webapi-groups` tương ứng.

**Bỏ qua:** không có.

**Test (chạy tại `D:\life-os\study-tech` sau mỗi đợt; cả hai đợt đều PASS):**
```
PASS: 8 subjects, 139 complete lessons, 327 concepts, 411 questions, 23 project cases / 78 project questions; 12 Fresher lessons / 36 questions only in Web & API, unchanged 24 Middle lessons, safe IDs and valid sources.
PASS: portable debate prompt, level/source preservation, open-ended interview instructions and no AI/network integration in published scripts.
```
