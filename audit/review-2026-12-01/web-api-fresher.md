# Rà soát Web & API (Fresher) — 01/12/2026

## 1. Phạm vi và cách làm

- **File rà soát:** `content/web-api-fresher.js`, gồm 12 lesson, 24 concept, 36 câu hỏi (24 lý thuyết, 12 tình huống) và 3 code snippet. Đã đọc toàn bộ các field: overview/problem/solution, concept (meaning, purpose, rules, practicalExample, interviewAnswer), example, workflow, tradeoffs, sources; với mỗi câu hỏi đã đọc answer, minimum, "Fresher cần nêu", follow-up cùng đáp án, frame và sources.
- **Tài liệu đối chiếu:** README mục "Quy chuẩn nội dung" (đoạn Web & API), `WEB-API-FRESHER-PLAN.md`, `content/study-content.js` (để biết field nào hiển thị ra sao) và bộ câu hỏi cho mentee `interview-java-spring/restful-api-web-mvc-intern-fresher.md` (32 câu, cùng đối tượng người học).
- **Mốc kỹ thuật:** Java 17+, Spring Framework 6.1+, Spring Boot 3, Servlet stack.
- **Cách kiểm chứng:** mọi nguồn dưới đây được tải trong lượt này bằng `curl` (ngày 01/12/2026), chuyển sang text rồi trích nguyên văn. RFC dùng bản `.txt` trên rfc-editor.org. Hành vi exception → status được đối chiếu với javadoc **6.1.x** cho khớp mốc kỹ thuật. Lý do: các link Spring không ghi version trong `webApiSubject.sources` hiện đã trỏ sang tài liệu Spring Framework **7.1.0**.
- **Không sửa** file nội dung nào và không chạy lệnh git thay đổi trạng thái repo. File được ghi duy nhất là báo cáo này.

### Kiểm tra mẫu nguồn trích dẫn (19 nguồn)

| Khóa nguồn | URL đã tải | Câu gần đó được nguồn ủng hộ? | Trích nguyên văn |
|---|---|---|---|
| `http` | https://www.rfc-editor.org/rfc/rfc9110.txt | Có: safe/idempotent, 401 có challenge, 204 không có content, 415 | §15.5.2: "The server generating a 401 response MUST send a WWW-Authenticate header field" |
| `rest` | https://roy.gbiv.com/pubs/dissertation/rest_arch_style.htm | Có: định nghĩa stateless | "each request from client to server must contain all of the information necessary to understand the request" |
| `patch` | https://www.rfc-editor.org/rfc/rfc5789.txt | Có | "The PATCH method requests that a set of changes described in the request entity be applied" |
| `json` | https://www.rfc-editor.org/rfc/rfc8259.txt | Có: các kiểu JSON trong overview `fresher-status-json` | "JSON can represent four primitive types (strings, numbers, booleans, and null) and two structured types" |
| `problem` | https://www.rfc-editor.org/rfc/rfc9457.txt | Có: ProblemDetail có extension | §3.2: "Problem type definitions MAY extend the problem details object with additional members" |
| `mapping` | https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html | Có: `consumes` | "You can narrow the request mapping based on the Content-Type of the request" |
| `body` | …/ann-methods/requestbody.html | Có | "By default, validation errors cause a MethodArgumentNotValidException, which is turned into a 400" |
| `param` | …/ann-methods/requestparam.html | Có: đọc query/form | "bind Servlet request parameters (that is, query parameters or form data)" |
| `mvcValidation` | …/mvc-controller/ann-validation.html | Có | "Applications should handle both MethodArgumentNotValidException and HandlerMethodValidationException" |
| `response` | …/ann-methods/responseentity.html | Có | "ResponseEntity is like @ResponseBody but with status and headers." |
| `advice` | …/mvc-controller/ann-exceptionhandler.html | Có | "@Controller and @ControllerAdvice classes can have @ExceptionHandler methods" |
| `errors` | …/webmvc/mvc-ann-rest-exceptions.html | Có | "ProblemDetail — representation for an RFC 9457 problem detail" |
| `cors` | …/web/webmvc-cors.html | Có | "For security reasons, browsers prohibit AJAX calls to resources outside the current origin." |
| `fetch` | https://fetch.spec.whatwg.org/ | Có: credential không dùng `*` | "credentials mode is "include", then `Access-Control-Allow-Origin` cannot be `*`." |
| `csrf` | https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html | Chỉ được cite; nội dung file không giải thích CSRF (xem WF-05) | "Spring Security protects against CSRF attacks by default for unsafe HTTP methods" |
| `security` | …/spring-security/reference/servlet/architecture.html | Có: security chặn từ filter, trước controller | "Spring Security's Servlet support is based on Servlet Filters" |
| `authorization` | …/servlet/authorization/method-security.html | Có: kiểm tra quyền sở hữu | `@PostAuthorize("returnObject.owner == authentication.name")` |
| `testing` | https://docs.spring.io/spring-framework/reference/testing/mockmvc.html | Có | "via mock request and response objects instead of a running server" |
| `openapi` | https://spec.openapis.org/oas/v3.1.1.html | Có | "a standard, programming language-agnostic interface description for HTTP APIs" |

Không có link nào trong file trích dẫn sai nội dung.

## 2. Tóm tắt

| Mức | Số finding | ID |
|---|---|---|
| Sai | 0 | — |
| Đơn giản hóa thành sai | 0 | — |
| Code sai | 0 | — |
| Mâu thuẫn | 2 | WF-05, WF-06 |
| Lệch cấp độ | 7 | WF-02, WF-03, WF-04, WF-11, WF-12, WF-13, WF-14 |
| Diễn đạt dễ hiểu sai | 5 | WF-01, WF-07, WF-08, WF-09, WF-10 |
| **Tổng** | **14** | |

**Nhận xét chung:** không tìm thấy câu nào sai hẳn về kỹ thuật. Ba snippet đọc tĩnh không thấy lỗi annotation, kiểu dữ liệu hay API. Vấn đề chính nằm ở mức Fresher:

1. Track chủ động tránh nêu tên cụ thể: tên exception, starter validation, tên thành phần của DispatcherServlet, CSRF. Hậu quả là fresher hiểu nguyên lý nhưng không trả lời được các câu phỏng vấn phổ biến và không tự viết được advice.
2. Một số câu viết vắn tắt dễ khiến người học suy ra điều sai (415 do body, GET không idempotent, NotBlank cho phép null).

ID được xếp theo mức ưu tiên sửa.

## 3. Chi tiết finding

### WF-01 — Diễn đạt dễ hiểu sai (và mâu thuẫn với bộ mentee): coi body JSON hỏng là một nguyên nhân của 415

- **Vị trí:** `webapi-fresher-415` → `answer` (và `frame`).
- **Trích:** "Em xem Content-Type thực, consumes của mapping và converter hỗ trợ, đồng thời kiểm tra body có đúng JSON không."
- **Vì sao:**
  - Spring trả 415 khi Content-Type không khớp `consumes` hoặc không có converter (`HttpMediaTypeNotSupportedException`).
  - Nếu Content-Type đúng `application/json` mà body sai cú pháp, Spring ném `HttpMessageNotReadableException` và trả **400**.
  - Đặt "kiểm tra body" trong danh sách rà cho 415 khiến fresher gộp hai lỗi làm một. Điều này trái với chính bài trong file ("JSON sai cú pháp khác JSON parse được…") và với bộ mentee, Câu 08 ý 1: "Nếu Content-Type đã là JSON nhưng cú pháp JSON bị hỏng thì thường là 400".
- **Nguồn:**
  - https://docs.spring.io/spring-framework/docs/6.1.x/javadoc-api/org/springframework/web/servlet/mvc/support/DefaultHandlerExceptionResolver.html — "HttpMediaTypeNotSupportedException 415 (SC_UNSUPPORTED_MEDIA_TYPE) … HttpMessageNotReadableException 400 (SC_BAD_REQUEST)"
  - RFC 9110 §15.5.16 (https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.16) — "refusing to service the request because the content is in a format not supported by this method on the target resource."
- **Đề xuất sửa:**
  - `answer`: "Em xem Content-Type client thật sự gửi (thiếu, gõ sai hay đang là text/plain), `consumes` của mapping và converter hỗ trợ. 415 nghĩa là server không nhận *định dạng được khai báo*. Nếu header đúng application/json mà body hỏng cú pháp thì Spring thường trả 400, không phải 415. Thêm Accept không chữa được Content-Type gửi sai."
  - `frame`: "Content-Type → consumes/converter → retest; body hỏng là nhánh 400 riêng."

### WF-02 — Lệch cấp độ: không nêu tên exception mặc định, status tương ứng và việc RequestParam bắt buộc theo mặc định

- **Vị trí:**
  - Lesson `webapi-fresher-errors`: concept "Xử lý tại chỗ và advice dùng chung" và `tradeoffs[1]`.
  - Lesson `webapi-fresher-valid`.
  - Lesson `webapi-fresher-parameters`: concept "Conversion, missing và default".
  - Câu hỏi `webapi-fresher-advice` và `webapi-fresher-default-conversion`.
- **Trích:** "Fresher chưa cần thuộc mọi exception class/version; cần đọc nguyên nhân và test output thực tế." Toàn file không có tên exception nào (đã đếm: `MethodArgumentNotValid` xuất hiện 0 lần, `HttpMessageNotReadable` 0 lần) và cũng không nói `@RequestParam` mặc định là bắt buộc.
- **Vì sao:**
  - Mục tiêu của bài lỗi là viết `@RestControllerAdvice`/`@ExceptionHandler`, mà muốn viết thì phải biết tên lớp exception.
  - "@Valid không đạt thì Spring ném gì, trả status mấy?" và "RequestParam có bắt buộc không?" là hai câu fresher rất hay bị hỏi.
  - Bộ mentee (Câu 21, Câu 19 ý 2) đã nêu cả hai ý này, nên hai bộ đang lệch nhau.
  - Không cần thuộc hết các lớp, nhưng khoảng 6 lớp mặc định là nền tảng.
- **Nguồn:**
  - Trang requestbody — "By default, validation errors cause a MethodArgumentNotValidException, which is turned into a 400 (BAD_REQUEST) response."
  - Trang requestparam — "By default, method parameters that use this annotation are required".
  - Javadoc DefaultHandlerExceptionResolver 6.1.x — "MissingServletRequestParameterException 400 … TypeMismatchException 400 … HttpRequestMethodNotSupportedException 405".
- **Đề xuất sửa:**
  - Thêm rule vào concept "Xử lý tại chỗ và advice dùng chung": "Mặc định Spring MVC trả 400 cho JSON hỏng (`HttpMessageNotReadableException`), sai kiểu path/query (`MethodArgumentTypeMismatchException`), thiếu RequestParam bắt buộc (`MissingServletRequestParameterException`) và `@Valid @RequestBody` không đạt (`MethodArgumentNotValidException`). Spring trả 415 cho Content-Type không hỗ trợ (`HttpMediaTypeNotSupportedException`) và 405 cho method không hỗ trợ. Advice nên bắt đúng các lớp này thay vì `Exception` chung."
  - Thêm vào `webapi-fresher-default-conversion`: "`@RequestParam` mặc định là bắt buộc; nếu thiếu mà không khai `defaultValue` hay `required=false` thì client nhận 400."
  - Có thể ghi thêm, đánh dấu là mở rộng: "Từ Spring 6.1, constraint đặt trực tiếp trên tham số có thể ném `HandlerMethodValidationException`."

### WF-03 — Lệch cấp độ: tình huống "ID sai kiểu nhận 500 kèm stack trace" thiếu ý chẩn đoán then chốt

- **Vị trí:** `webapi-fresher-invalid-500` → `answer`.
- **Trích:** "Em xác nhận lỗi conversion đầu vào và handler hiện tại, map vào lỗi input theo contract, bỏ stack nội bộ khỏi response."
- **Vì sao:**
  - Câu trả lời đúng hướng nhưng bỏ qua điều mà fresher nên nói được: với cấu hình mặc định, ID sai kiểu đã ra **400**, và Spring Boot **không** đưa stack trace vào body.
  - Vì vậy "500 kèm stack trace" gần như chắc chắn do code hoặc cấu hình của dự án: một `@ExceptionHandler(Exception.class)` trả `e.toString()`/stack, hoặc `server.error.include-stacktrace` đã bị bật.
  - Thiếu ý này, fresher dễ viết thêm handler mới chồng lên handler đang sai.
- **Nguồn:**
  - Javadoc DefaultHandlerExceptionResolver 6.1.x — "TypeMismatchException 400 (SC_BAD_REQUEST)".
  - Javadoc MethodArgumentTypeMismatchException 6.1.x — "public class MethodArgumentTypeMismatchException extends TypeMismatchException".
  - https://docs.spring.io/spring-boot/3.5/appendix/application-properties/index.html — "server.error.include-stacktrace When to include the "trace" attribute. never".
- **Đề xuất sửa (`answer`):** "Mặc định Spring trả 400 cho ID sai kiểu (`MethodArgumentTypeMismatchException`) và Spring Boot không trả stack trace. Vì vậy em tìm handler đang bắt `Exception` chung hoặc cấu hình `server.error.include-stacktrace` làm đổi kết quả, rồi sửa để lỗi conversion thành 400 với error schema an toàn, stack chỉ nằm trong log. Em test riêng ba trường hợp: ID đúng, sai kiểu và không tồn tại."

### WF-04 — Lệch cấp độ: chỉ nói "cần validation provider", không nêu `spring-boot-starter-validation`

- **Vị trí:**
  - Lesson `webapi-fresher-valid`: concept "Mô tả khác thực thi validation" → `rules[0]`.
  - Câu hỏi `webapi-fresher-validation-not-running` → `answer`.
- **Trích:** "Cần validation provider, không chỉ dependency chứa annotations."
- **Vì sao:**
  - Câu này đúng nhưng trừu tượng. Với Boot 3, lý do hàng đầu khiến `@Valid` "không chạy" ở dự án của fresher là thiếu `spring-boot-starter-validation`: từ Boot 2.3, web starter không còn kéo theo starter validation.
  - Bộ mentee (Câu 21) đã ghi "thường qua starter validation"; bản JS (track trên web) không có từ "starter" nào.
- **Nguồn:**
  - https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.3-Release-Notes — "As of #19550, Web and WebFlux starters do not depend on the validation starter by default anymore."
  - https://docs.spring.io/spring-boot/3.5/reference/using/build-systems.html — "spring-boot-starter-validation Starter for using Java Bean Validation with Hibernate Validator".
  - https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-config/validation.html — "if Bean Validation is present on the classpath (for example, Hibernate Validator), the LocalValidatorFactoryBean is registered as a global Validator".
- **Đề xuất sửa:**
  - `rules[0]`: "Với Spring Boot 3, thêm `spring-boot-starter-validation` (kéo theo Hibernate Validator); `spring-boot-starter-web` không có sẵn provider. Nếu chỉ có `jakarta.validation-api` thì annotation vẫn biên dịch được nhưng không có gì thực thi."
  - Mở đầu `answer` của `webapi-fresher-validation-not-running`: "Em kiểm tra dependency `spring-boot-starter-validation` trước, rồi đến handler có `@Valid` đúng vị trí không…"

### WF-05 — Mâu thuẫn mức độ với bộ mentee: CSRF (và same-origin policy) chưa được định nghĩa nhưng mentee xếp là Cốt lõi

- **Vị trí:**
  - Lesson `webapi-fresher-auth-cors`: `tradeoffs[0]` "Fresher cần nhận diện CORS với lỗi quyền; cookie/CSRF/SSO chi tiết học tiếp theo nhu cầu."
  - Concept "Origin và CORS" → `rules[0]` "CORS không thay authentication, authorization hoặc CSRF."
  - Lesson có cite nguồn `csrf` nhưng không giải thích CSRF.
- **Vì sao:**
  - Bộ mentee Câu 13 ghi rõ "**Mức độ:** Cốt lõi" cho "CORS khác CSRF". Câu 28 ý 3 còn nêu lỗi POST bị 403 do CSRF.
  - Track JS nhắc CSRF hai lần mà không định nghĩa và xếp nó vào phần "học tiếp".
  - Hậu quả thực tế: fresher vừa thêm Spring Security là thấy POST bị 403 trước controller. Không biết CSRF, họ dễ tắt CSRF mù quáng, chính là hành vi mà bài muốn ngăn.
  - File cũng không nêu same-origin policy. Đây là nền để hiểu rằng CORS *nới* giới hạn có kiểm soát, chứ không phải tường chặn.
- **Nguồn:**
  - https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html — "Spring Security protects against CSRF attacks by default for unsafe HTTP methods, such as a POST request"
  - https://docs.spring.io/spring-framework/reference/web/webmvc-cors.html — "For security reasons, browsers prohibit AJAX calls to resources outside the current origin."
- **Đề xuất sửa:** thêm vào concept "Origin và CORS" hai câu sau:
  - "Mặc định browser áp same-origin policy; CORS là cách server khai báo origin nào được đọc response."
  - "CSRF là việc trang khác khiến browser tự gửi request kèm cookie đăng nhập của người dùng; CORS không chống được vì request vẫn có thể tới server. Spring Security bật CSRF mặc định cho POST/PUT/PATCH/DELETE. Vì vậy app dùng cookie session mà POST bị 403 trước controller thì em kiểm tra CSRF token trước khi nghĩ tới việc tắt."

  Sau đó thống nhất mức độ giữa hai bộ: hoặc JS nâng phần định nghĩa CORS/CSRF lên lý thuyết bắt buộc, hoặc mentee Câu 13 hạ CSRF xuống "Mở rộng".

### WF-06 — Mâu thuẫn nội bộ: câu hỏi đòi phân biệt 405 nhưng bài không dạy 405 (và 409)

- **Vị trí:**
  - Lesson `webapi-fresher-status-json`: concept "Status thường dùng", danh sách chỉ có 200/201/204/400/401/403/404/500. Câu hỏi `webapi-fresher-status` cũng vậy.
  - Đối chiếu với: `webapi-fresher-breakpoint` → "Fresher cần nêu" có "Phân biệt 404/405/415 và input errors.", và workflow của `fresher-rest-methods` có "Test method đúng và method không được hỗ trợ."
- **Vì sao:**
  - Người học bị yêu cầu phân biệt 405 nhưng không bài nào định nghĩa 405 hay header `Allow`.
  - 409 Conflict (email đã tồn tại, hủy booking đã hủy) cũng là mã fresher gặp thường xuyên; bộ mentee Câu 07 có cả 405 lẫn 409.
- **Nguồn:**
  - RFC 9110 §15.5.6 — "The origin server MUST generate an Allow header field in a 405 response containing a list of the target resource's currently supported methods."
  - RFC 9110 §15.5.10 — "the request could not be completed due to a conflict with the current state of the target resource."
- **Đề xuất sửa:**
  - Bổ sung vào `meaning`: "405 khi path tồn tại nhưng method không được hỗ trợ (response có header Allow); 409 khi yêu cầu xung đột với trạng thái hiện tại, ví dụ email đã tồn tại hoặc hủy một booking đã hủy."
  - Đổi tiêu đề câu hỏi `webapi-fresher-status` thành "…400, 401, 403, 404, 405, 409 và 500".

### WF-07 — Diễn đạt dễ hiểu sai: liệt kê GET chỉ ở nhóm safe, khiến người học nghĩ GET không idempotent

- **Vị trí:** lesson `webapi-fresher-rest-methods`, concept "Method, safe và idempotent ở mức cơ bản" → `meaning`.
- **Trích:** "GET safe; PUT/DELETE có idempotent semantics; POST/PATCH không được bảo đảm chung như vậy."
- **Vì sao:**
  - Câu chia ba nhóm và chỉ gắn chữ "idempotent" cho PUT/DELETE, nên fresher dễ trả lời "GET không idempotent".
  - Theo RFC, mọi method safe đều idempotent. Bộ mentee Câu 05 ghi đúng: "GET/HEAD/OPTIONS là safe và idempotent".
- **Nguồn:** RFC 9110 §9.2.2 (https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) — "Of the request methods defined by this specification, PUT, DELETE, and safe request methods are idempotent."
- **Đề xuất sửa:** "GET (cùng HEAD, OPTIONS) là safe nên cũng idempotent; PUT/DELETE idempotent nhưng không safe; POST/PATCH không được bảo đảm idempotent."

### WF-08 — Diễn đạt dễ hiểu sai: không nói NotBlank cũng cấm null

- **Vị trí:**
  - Lesson `webapi-fresher-constraints`: concept "Null, empty và blank" → `meaning`.
  - Câu hỏi `webapi-fresher-notblank` → `answer`.
- **Trích:** "NotEmpty cấm null và rỗng trên kiểu hỗ trợ. NotBlank dùng cho chuỗi và yêu cầu có nội dung không chỉ whitespace."
- **Vì sao:**
  - Ngay câu liền trước nói NotEmpty "cấm null", còn câu về NotBlank thì không nhắc null. Bài kế tiếp lại nhấn mạnh "Size/Positive/Email cho null".
  - Đọc liền mạch, fresher dễ suy ra NotBlank cũng cho null. Kết quả là họ thêm `@NotNull @NotBlank` thừa, hoặc tệ hơn, tin rằng field có `@NotBlank` vẫn được phép vắng.
- **Nguồn:** https://jakarta.ee/specifications/bean-validation/3.0/jakarta-bean-validation-spec-3.0.html, mục @NotBlank — "The annotated element must not be {@code null} and must contain at least one non-whitespace character. Accepts {@code CharSequence}."
- **Đề xuất sửa:** "NotBlank dùng cho chuỗi: cấm null, cấm chuỗi rỗng và cấm chuỗi chỉ có khoảng trắng, nên không cần thêm NotNull."

### WF-09 — Diễn đạt dễ hiểu sai: định nghĩa 4xx bỏ mất ý "lỗi phía client"

- **Vị trí:** lesson `webapi-fresher-status-json`, concept "Status thường dùng" → `meaning`.
- **Trích:** "4xx liên quan yêu cầu không được đáp ứng theo ngữ cảnh; 5xx là phía server/gateway lỗi."
- **Vì sao:**
  - "Không được đáp ứng" cũng mô tả đúng 5xx, nên câu này không phân biệt được hai nhóm.
  - Câu bỏ mất tiêu chí cốt lõi: 4xx là client cần sửa request (hoặc credential, quyền), 5xx là server thất bại với một request có vẻ hợp lệ.
- **Nguồn:**
  - RFC 9110 §15.5 — "The 4xx (Client Error) class of status code indicates that the client seems to have erred."
  - RFC 9110 §15.6 — "the server is aware that it has erred or is incapable of performing the requested method."
- **Đề xuất sửa:** "4xx là lỗi phía client: request sai, thiếu xác thực hoặc quyền, hay resource không có, nên client cần sửa request. 5xx là server (hoặc gateway) không xử lý được một request có vẻ hợp lệ."

### WF-10 — Diễn đạt dễ hiểu sai: "Accept nói em nhận được gì"

- **Vị trí:** lesson `webapi-fresher-status-json`, concept "Media type và JSON" → `interviewAnswer`.
- **Trích:** "Content-Type nói em gửi gì, Accept nói em nhận được gì."
- **Vì sao:**
  - "Nhận được gì" dễ hiểu thành "đã nhận về cái gì". Thực ra Accept chỉ là mong muốn của client; kiểu response thực tế nằm ở **Content-Type của response**.
  - File chưa nói response cũng có Content-Type; bộ mentee Câu 08 ý 4 có nói.
- **Nguồn:**
  - RFC 9110 §12.5.1 — "The "Accept" header field can be used by user agents to specify their preferences regarding response media types."
  - RFC 9110 §8.3 — "either the representation enclosed in the message content or the selected representation".
- **Đề xuất sửa:** "Content-Type mô tả định dạng body của chính message đó, request hay response đều có. Accept là các kiểu response mà client chấp nhận. Kiểu response thực tế em đọc ở Content-Type của response."

### WF-11 — Lệch cấp độ: luồng Spring MVC không nêu tên thành phần nào

- **Vị trí:** lesson `webapi-fresher-controller`: overview, concept "Filter, dispatcher và controller" và workflow.
- **Trích:** "DispatcherServlet tìm mapping/handler phù hợp." / "MVC chuẩn bị tham số và gọi controller khi hợp lệ."
- **Vì sao:**
  - "Một request đi qua Spring MVC thế nào?" là câu kinh điển với fresher. Người phỏng vấn thường chờ nghe HandlerMapping, HandlerAdapter, HttpMessageConverter, ViewResolver và HandlerExceptionResolver.
  - Bộ mentee Câu 16 (Cốt lõi) có đủ tên kèm sơ đồ; file JS (0 lần nhắc HandlerMapping/HandlerAdapter/ViewResolver/HttpMessageConverter) không giúp người học trả lời bằng đúng thuật ngữ.
- **Nguồn:** https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/special-bean-types.html — "HandlerMapping Map a request to a handler along with a list of interceptors…"; "HandlerAdapter Help the DispatcherServlet to invoke a handler mapped to a request".
- **Đề xuất sửa (workflow):** "Filter chain (gồm Security) → DispatcherServlet → HandlerMapping chọn handler và interceptor → HandlerAdapter chuẩn bị tham số (binding/conversion/validation) rồi gọi controller → HttpMessageConverter ghi body (API) hoặc ViewResolver render view. Exception đi qua HandlerExceptionResolver, nơi `@ExceptionHandler`/advice được gọi."

### WF-12 — Lệch cấp độ: tình huống GET hủy booking không có phương án thay thế cụ thể

- **Vị trí:** `webapi-fresher-get-delete` → `answer`.
- **Trích:** "Em đổi sang method/hành động phù hợp theo contract, kiểm tra quyền và trạng thái…"
- **Vì sao:** fresher phải tự đề xuất được endpoint thay thế. Cụm "phù hợp theo contract" không cho mẫu nào để học theo. Bộ mentee Câu 03 ý 3 có ví dụ `POST /orders/10/cancellations`.
- **Nguồn (tham khảo):** RFC 9110 §9.3.3 — "The POST method requests that the target resource process the representation enclosed in the request according to the resource's own specific semantics."
- **Đề xuất sửa:** "Ví dụ đổi thành `POST /bookings/42/cancel` (hoặc `POST /bookings/42/cancellations`), hay `PATCH /bookings/42` với `{"status":"CANCELLED"}` tùy contract. Server kiểm tra caller sở hữu booking và trạng thái còn hủy được (ví dụ trả 409 nếu booking đã hủy, nếu contract quy định vậy), rồi cập nhật frontend và test."

### WF-13 — Lệch cấp độ: thuật ngữ, ý vượt mức Fresher hoặc chưa được định nghĩa

- **Vị trí và ví dụ:**
  - `webapi-fresher-validation-not-running` → `answer` có "DTO/group thực nhận", trong khi `tradeoffs[0]` của lesson `webapi-fresher-valid` ghi "groups … có thể học thêm ở Middle". Đáp án mẫu đang đòi một kiến thức mà bài lại xếp vào Middle.
  - `webapi-fresher-response-service` → `tradeoffs[1]` nói về response đã gửi một phần và streaming, là chủ đề Middle.
  - Các thuật ngữ chưa được định nghĩa: "business invariants" (concept "Boundary Controller và Service"), "existence policy" (`webapi-fresher-auth-cors`, concept 1), "credential model" (concept "Origin và CORS"), "correlation" và "envelope" (lesson `webapi-fresher-errors`), "principal" (`webapi-fresher-auth`, `webapi-fresher-booking-ownership`).
- **Vì sao:** plan cam kết "câu ngắn" và thứ tự "định nghĩa → lý do → quy tắc". Fresher gặp các từ trên mà không có định nghĩa sẽ học thuộc cụm từ thay vì hiểu.
- **Đề xuất sửa:**
  - Bỏ "group" khỏi `answer`, hoặc thêm chú thích "(mở rộng)".
  - Chuyển tradeoff streaming sang Middle.
  - Thay "principal" bằng "người dùng đã được xác thực (principal)".
  - Thay "business invariants" bằng "quy tắc nghiệp vụ luôn phải đúng, ví dụ không đặt trùng một xe trong cùng khung giờ".
  - Thay "existence policy" bằng "quy định trả 403 hay 404 để không lộ việc booking có tồn tại".

### WF-14 — Lệch cấp độ: thiếu một số chủ đề mà bộ mentee (cùng đối tượng) xếp là Cốt lõi

- **Vị trí:** lesson `webapi-fresher-rest-methods` và `webapi-fresher-parameters`.
- **Vì sao:**
  - Mentee Câu 10 (phân trang, lọc, sắp xếp: giới hạn size, sort ổn định, danh sách rỗng trả 200) và Câu 04 (HEAD/OPTIONS) đều là Cốt lõi.
  - Track JS chỉ có "size vắng có thể mặc định 20; size=-1 cần kiểm tra range". Không có giới hạn trên cho size, không nói page bắt đầu từ 0 hay 1, sort theo field nào; HEAD không xuất hiện lần nào.
  - Endpoint danh sách là việc đầu tiên fresher thường được giao, nên phần này cần có.
- **Nguồn (tham khảo):** RFC 9110 §9.3.2 — "The HEAD method is identical to GET except that the server MUST NOT send content in the response."
- **Đề xuất sửa:**
  - Thêm rule vào concept "Conversion, missing và default": "Endpoint danh sách cần page/size có mặc định và giới hạn trên (ví dụ 1 ≤ size ≤ 100), chỉ sort theo field được phép, và nói rõ page bắt đầu từ 0 hay 1. Danh sách rỗng trả 200 với []."
  - Thêm vào concept về method: "HEAD giống GET nhưng response không có body; OPTIONS hỏi khả năng giao tiếp và thường thấy trong CORS preflight."

## 4. Nghi vấn chưa kiểm chứng

1. **Ba snippet chưa được chạy lại trong lượt này.** Đọc tĩnh không thấy lỗi: annotation đúng `jakarta.*`, `ResponseEntity.created(..).body(..)` trả đúng kiểu, record component mang constraint. Plan ghi đã compile và chạy với JDK 21, Spring MVC 6.1.13 và Hibernate Validator 8.0.1, nhưng tôi không tái chạy để xác nhận.
2. **Link Spring không ghi version đã trôi sang bản mới.** Trang `mvc-servlet` hiện hiển thị "Version 7.1.0", còn tài liệu Boot hiện hành ghi `spring-boot-starter-web` "deprecated in favor of spring-boot-starter-webmvc" (Boot 4). Những câu tôi kiểm vẫn khớp, nhưng sẽ có độ vênh so với mốc 6.1+/Boot 3. Đề nghị ghim link có version cho các khẳng định phụ thuộc phiên bản. *(Đã kiểm việc trôi version; việc nội dung có lệch thêm ở các trang khác hay không thì chưa kiểm.)*
3. **Ngoài phạm vi, nên kiểm trên trình duyệt:** các link `docs.spring.io/spring-framework/reference/6.2/...` trong bộ mentee trả HTTP 404 khi tải bằng `curl -L` ngày 01/12/2026, ví dụ `…/6.2/web/webmvc/mvc-controller/ann-requestmapping.html`. Có thể tài liệu 6.2 đã bị gỡ hoặc dời chỗ.

## 5. Điểm tốt nên giữ

- Phân tách rất nhất quán giữa parse, conversion, constraint, business và authorization; đúng tinh thần README ("Valid không là NotNull", "Advice không bắt mọi security/filter error").
- Bẫy null được nói đúng và có ví dụ: Size/Positive/Email cho null, `@Valid` cascade bỏ qua null, child bắt buộc cần cả `@NotNull` lẫn `@Valid`.
- Idempotent được định nghĩa theo tác động dự định (intended effect), có ví dụ DELETE trả 204 rồi 404; timeout được giải thích là không chứng minh server chưa xử lý.
- CORS được xác định đúng là chính sách của browser, có nêu không dùng `*` khi request có credentials và "Postman pass chưa chứng minh browser CORS đúng".
- Giới hạn của các tầng test được nói rõ: gọi controller trực tiếp bỏ qua MVC, còn MockMvc không có server thật, security hay DB trừ khi được đưa vào scope.

## 6. Coverage

**Lesson đã đọc đủ (12):**

1. `webapi-fresher-http`
2. `webapi-fresher-rest-methods`
3. `webapi-fresher-status-json`
4. `webapi-fresher-controller`
5. `webapi-fresher-parameters`
6. `webapi-fresher-dto-body`
7. `webapi-fresher-constraints`
8. `webapi-fresher-valid`
9. `webapi-fresher-errors`
10. `webapi-fresher-response-service`
11. `webapi-fresher-auth-cors`
12. `webapi-fresher-api-testing`

**Câu hỏi đã đọc đủ (36), theo lesson:**

| Lesson | Câu hỏi |
|---|---|
| http | `webapi-fresher-api-definition`, `webapi-fresher-request-response`, `webapi-fresher-no-response` |
| rest-methods | `webapi-fresher-rest`, `webapi-fresher-methods`, `webapi-fresher-get-delete` |
| status-json | `webapi-fresher-status`, `webapi-fresher-media`, `webapi-fresher-415` |
| controller | `webapi-fresher-restcontroller`, `webapi-fresher-mapping`, `webapi-fresher-view-error` |
| parameters | `webapi-fresher-path-query`, `webapi-fresher-default-conversion`, `webapi-fresher-wrong-source` |
| dto-body | `webapi-fresher-requestbody`, `webapi-fresher-dto`, `webapi-fresher-extra-role` |
| constraints | `webapi-fresher-notblank`, `webapi-fresher-size-range`, `webapi-fresher-blank-name` |
| valid | `webapi-fresher-valid`, `webapi-fresher-nested`, `webapi-fresher-validation-not-running` |
| errors | `webapi-fresher-advice`, `webapi-fresher-error-schema`, `webapi-fresher-invalid-500` |
| response-service | `webapi-fresher-responseentity`, `webapi-fresher-service`, `webapi-fresher-204-body` |
| auth-cors | `webapi-fresher-auth`, `webapi-fresher-cors`, `webapi-fresher-booking-ownership` |
| api-testing | `webapi-fresher-test-cases`, `webapi-fresher-mockmvc`, `webapi-fresher-breakpoint` |

**Snippet đã đọc (3):** "Một endpoint đọc path và query" (parameters), "DTO tạo booking — constraints đầu vào" (constraints), "Nối RequestBody, Valid và ResponseEntity" (response-service).

**Đối chiếu bộ mentee:** đã đọc đủ 32 câu và phần D của `interview-java-spring/restful-api-web-mvc-intern-fresher.md`. Các điểm lệch nhau đã ghi ở WF-01, WF-02, WF-04, WF-05, WF-06, WF-07, WF-10, WF-11, WF-12 và WF-14.

## Kết quả sửa (01/12/2026)

Người dùng duyệt sửa toàn bộ, chia làm hai đợt. Chỉ sửa `content/web-api-fresher.js`, `interview-java-spring/restful-api-web-mvc-intern-fresher.md` và báo cáo này. Không thêm hoặc bớt chapter, concept hay câu hỏi, không đổi id; mỗi concept vẫn có ít nhất 3 rule không trùng nhau.

### Đợt 1

- **WF-01 — Đã sửa:** viết lại `answer` của `webapi-fresher-415`: 415 là Content-Type thiếu hoặc sai; header đúng `application/json` mà body hỏng thì Spring trả 400 (`HttpMessageNotReadableException`). `frame` đổi thành "Content-Type → consumes/converter → retest; body hỏng là nhánh 400 riêng."
- **WF-02 — Đã sửa:**
  - Thêm rule thứ 4 về exception mặc định → 400/415/405 cho concept "Xử lý tại chỗ và advice dùng chung".
  - Sửa `tradeoffs[1]` của lesson errors, có ghi `HandlerMethodValidationException` là mở rộng.
  - `webapi-fresher-default-conversion` thêm ý `@RequestParam` mặc định là bắt buộc, thiếu thì nhận 400.
  - `webapi-fresher-valid` thêm ý `MethodArgumentNotValidException` → 400.
  - `webapi-fresher-advice` thêm ví dụ bắt `MethodArgumentNotValidException`.
- **WF-03 — Đã sửa:** `answer` của `webapi-fresher-invalid-500` nêu: mặc định trả 400, Boot không trả stack trace, nên tìm handler bắt `Exception` chung hoặc `server.error.include-stacktrace`.
- **WF-04 — Đã sửa:** `rules[0]` của concept "Mô tả khác thực thi validation" nêu `spring-boot-starter-validation`; `webapi-fresher-validation-not-running` kiểm tra dependency này trước tiên.
- **WF-05 — Đã sửa:**
  - Concept "Origin và CORS" thêm same-origin policy vào `meaning` và thêm rule định nghĩa CSRF kèm lỗi POST 403 do Spring Security bật CSRF mặc định.
  - `tradeoffs[0]` yêu cầu hiểu CSRF ở mức định nghĩa (khớp mức Cốt lõi của mentee Câu 13).
  - `webapi-fresher-cors` thêm "không chống CSRF".
- **Link trong bộ mentee — Đã sửa:**
  - 15 URL khác nhau (16 vị trí) dạng `https://docs.spring.io/spring-framework/reference/6.2/…` đổi thành `https://docs.spring.io/spring-framework/reference/…`.
  - Kiểm bằng `curl` không dùng `-L`: cả 15 URL cũ trả **404**, cả 15 URL mới trả **200**, không trang nào bị dời chỗ. Danh sách: `core/beans/factory-scopes.html`, `data-access/transaction/declarative/annotations.html`, `testing/mockmvc.html`, `web/webmvc-cors.html`, `web/webmvc.html`, `web/webmvc/mvc-ann-rest-exceptions.html`, `…/ann-methods/modelattrib-method-args.html`, `…/ann-methods/redirecting-passing-data.html`, `…/ann-methods/requestbody.html`, `…/ann-methods/responsebody.html`, `…/ann-methods/responseentity.html`, `…/mvc-controller/ann-requestmapping.html`, `…/mvc-controller/ann-validation.html`, `web/webmvc/mvc-servlet.html`, `…/mvc-servlet/handlermapping-interceptor.html`.
  - Thêm ghi chú "Liên kết Spring Framework" ngay dưới "Mốc kỹ thuật".
  - Các link có version khác vẫn trả 200 nên giữ nguyên: Boot `3.5/…/spring-boot-applications.html`, Security `6.5/…/architecture.html`, Security `6.5/…/csrf.html`.

### Đợt 2

- **WF-06 — Đã sửa:** `meaning` của concept "Status thường dùng" thêm 405 (kèm header Allow) và 409. Tiêu đề và `answer` của `webapi-fresher-status` thêm 405 và 409; id không đổi.
- **WF-07 — Đã sửa:** concept về method ghi "GET (cùng HEAD, OPTIONS) là safe nên cũng idempotent; PUT/DELETE idempotent nhưng không safe…".
- **WF-08 — Đã sửa:** `meaning` của concept "Null, empty và blank" và `answer` của `webapi-fresher-notblank` ghi rõ NotBlank cấm null, nên không cần thêm NotNull.
- **WF-09 — Đã sửa:** định nghĩa 4xx là lỗi phía client và 5xx là server không xử lý được một request có vẻ hợp lệ (cùng `meaning` với WF-06).
- **WF-10 — Đã sửa:** `interviewAnswer` của concept "Media type và JSON" nói Content-Type có ở cả request lẫn response, còn Accept là kiểu response client chấp nhận.
- **WF-11 — Đã sửa:** workflow của lesson controller có 5 bước nêu tên HandlerMapping, HandlerAdapter, HttpMessageConverter/ViewResolver và HandlerExceptionResolver; `meaning` của concept "Filter, dispatcher và controller" nêu HandlerMapping và HandlerAdapter.
- **WF-12 — Đã sửa:** `answer` của `webapi-fresher-get-delete` đưa ví dụ `POST /bookings/42/cancel` (hoặc `/cancellations`) và `PATCH /bookings/42` với status CANCELLED, kèm kiểm tra quyền sở hữu và trạng thái.
- **WF-13 — Đã sửa:**
  - Bỏ "group" khỏi `answer` của `webapi-fresher-validation-not-running` (làm trong đợt 1).
  - Thay tradeoff về streaming bằng tradeoff "DTO trực tiếp hay ResponseEntity".
  - Diễn giải các thuật ngữ: "business invariants", "existence policy", "credential model", "envelope" (3 chỗ), "correlation" (2 chỗ), "principal" (2 chỗ).
  - Giữ câu "groups … học ở Middle" trong tradeoff của lesson valid vì đó là ghi chú phân mức, không phải yêu cầu.
- **WF-14 — Đã sửa:** không thêm chapter. Thêm một rule về phân trang (page/size có giới hạn, sort theo field được phép, page bắt đầu từ 0 hay 1, danh sách rỗng trả 200 với []) vào concept "Conversion, missing và default", và một rule về HEAD/OPTIONS vào concept method.

**Bỏ qua:** không có finding nào bị bỏ qua.

### Kết quả test (chạy tại `D:\life-os\study-tech` sau mỗi đợt; cả hai đợt đều PASS)

```
PASS: 8 subjects, 139 complete lessons, 327 concepts, 411 questions, 23 project cases / 78 project questions; 12 Fresher lessons / 36 questions only in Web & API, unchanged 24 Middle lessons, safe IDs and valid sources.
PASS: portable debate prompt, level/source preservation, open-ended interview instructions and no AI/network integration in published scripts.
```

Kiểm tra thêm bằng script tạm: Fresher có 24 concept, 36 câu hỏi (24 lý thuyết), không concept nào có dưới 3 rule.
