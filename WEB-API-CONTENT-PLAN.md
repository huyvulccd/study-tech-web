# Web & API — HTTP/REST và triển khai Controller/Validation cùng một môn

Bổ sung sau: lộ trình Fresher có 12 bài/36 câu riêng và bộ lọc theo môn, xem WEB-API-FRESHER-PLAN.md. Các số liệu/commit bên dưới ghi nhận lần phát hành 24 bài Middle/Middle+ ban đầu.

Yêu cầu ngày 24/10/2026: tạo riêng Web & API, tích hợp phần Controller, binding, validation và xử lý lỗi. Giữ Java Core/Spring hiện có và ID tiến độ cũ; Web & API học liền từ hợp đồng HTTP tới triển khai MVC.

## Dàn bài

1. HTTP request/response, HTTPS và phiên bản giao thức.
2. REST, resource/representation, stateless và các ràng buộc.
3. HTTP methods, safe và idempotent (bảng đủ method thường dùng).
4. Status codes và ý nghĩa kết quả/lỗi (bảng tra theo nhóm).
5. Headers, Content-Type/Accept, JSON/time/number contract.
6. RestController/Controller, RequestMapping và routing.
7. PathVariable, RequestParam, RequestHeader, CookieValue và conversion/default.
8. RequestBody, DTO, Jackson và response serialization.
9. ModelAttribute/form/query, InitBinder và mass assignment.
10. Bean Validation: NotNull/NotEmpty/NotBlank/Size/Positive/Email/Pattern.
11. Valid, Validated, nested/container validation và groups.
12. Method validation, MVC 6.1+ và exception paths.
13. Validation cú pháp/cross-field khác business checks/DB concurrency.
14. RestControllerAdvice, BindingResult, ProblemDetail và error contract.
15. ResponseEntity, ResponseStatus, headers/body và lifecycle response.
16. Pagination/filter/sort, stable order và offset/cursor.
17. Idempotency key, retry và xử lý kết quả chưa rõ.
18. HTTP cache, ETag, If-Match/If-None-Match và lost update.
19. Authentication/authorization và object/tenant access.
20. CORS, CSRF, cookie và browser behavior.
21. Timeout/deadline, retry/backoff, rate limit.
22. Multipart upload/download, streaming và resource limits.
23. 202 Accepted, job resource, polling/cancellation và durability.
24. Contract/versioning/OpenAPI và API testing.

Mỗi bài có lý thuyết trước câu hỏi: định nghĩa → vì sao cần → quy tắc → ví dụ/câu trả lời mẫu → workflow/giới hạn → hai câu lý thuyết, một tình huống. Mục tiêu Middle/Middle+, không học mọi HTTP extension/WebFlux/giao thức TLS hay tự viết validation engine.

## Điều kiện phải giữ đúng

- REST là architectural style, không đồng nghĩa JSON + CRUD; state tài nguyên ở DB không mâu thuẫn stateless request.
- Safe/idempotent nói semantics yêu cầu, không phải response luôn giống nhau hay server không ghi access log. POST có thể có idempotency contract; PATCH có thể hoặc không tùy phép biến đổi.
- GET body không có semantics chung đáng dựa vào; không dùng GET để thay đổi nghiệp vụ. PUT không đơn giản “cập nhật mọi cột DB”; PATCH cần media type/presence/null rõ.
- 202 chưa là hoàn tất; 204 không có response content; 304 khác trả body cached; 401/403/404/409/412/415/422/429 có điều kiện, không một status mặc định cho mọi lỗi.
- Content-Type mô tả representation gửi, Accept mô tả điều client chấp nhận. 400 parse/conversion khác Bean Validation và business conflict.
- @Valid không là constraint, không tự biến null thành invalid; nested cần cascade + null rule khi bắt buộc. @Email không tự bắt non-null và không chứng minh mailbox có thật.
- @Validated chọn groups/hạ tầng method validation theo đường gọi; MVC 6.1 built-in khác class-level AOP validation. Không khẳng định mọi validation failure có cùng exception.
- @ModelAttribute/@InitBinder và Jackson @RequestBody là các đường binding khác nhau. DTO/allowlist/quyền field không được giao cho client tự chọn.
- ControllerAdvice xử lý MVC phù hợp, không tự catch mọi filter/security failure. ProblemDetail/extension không lộ stack/token/rejected sensitive value.
- ETag/If-Match phải gắn atomic version/precondition ở nguồn ghi; ShallowEtag không tự là optimistic DB lock. no-cache khác no-store; cache private không là authorization.
- CORS không chặn mọi request ngoài browser và không thay CSRF/authz. SameSite/HttpOnly/Secure khác nhau; stateless token không tự chứng minh miễn CSRF khi vẫn có credentials tự gửi.
- Idempotency cần scope/key/payload/state atomic/persistence policy; không giữ key trong local map rồi hứa nhiều instance/restart an toàn. API timeout không chứng minh chưa có side effect.
- Pagination cần tie-breaker stable; cursor không là bằng chứng quyền. Upload MIME/filename do client gửi không đáng tin như path/permission.

## Case dự án

Ba case đề xuất từ bối cảnh Car Sharing: tạo booking có validation/idempotency/conflict; tìm member với filter/page/DTO và quyền; CSV upload/export dưới job resource có giới hạn. Chưa xác nhận route, annotation, status hoặc contract production.

## Tiến độ

- [x] Đọc yêu cầu, cấu trúc và nguồn chính thức.
- [x] Viết 24 bài / 55 khái niệm / 72 câu / 3 case đề xuất.
- [x] Tự duyệt dễ hiểu/đúng nghĩa/đủ Middle, kiểm tra MVC/validation và tương tác/copy.
- [x] Push nguồn, deploy GitHub Pages và xác nhận đúng nội dung live.

## Kiểm chứng

- Schema/prompt: 8 môn, 127 bài, 303 khái niệm, 375 câu, 23 case/78 câu dự án; ID môn mới dùng webapi, giữ mọi ID cũ.
- jsdom: theory trước practice, 48 theory/24 scenario, search/filter/save/done giữa các môn, scoped copy và mọi 150 nút copy, fallback và không gọi mạng.
- Runtime với snippet thật: JDK 21/Spring MVC 6.1.13/Hibernate Validator 8.0.1/Jackson 2.17.2. Kiểm tra root/nested/container/groups/null, binding allowlist, parse/conversion/argument/method validation, ProblemDetail, 201/Location và 405/406/415; input lỗi không gọi use case.
- Tự duyệt và giới hạn chi tiết tại CONTENT-REVIEW.md. Không có backend AI; các ví dụ Java là nội dung học trên website tĩnh.
- GitHub Pages: public commit `67b359e230f1c82b1f525a08a53b98b0fa79a96a`, latest build đúng commit và trạng thái built; 24 file public (gồm .nojekyll) HTTP 200, nội dung khớp dist sau chuẩn hóa BOM/newline. URL: https://huyvulccd.github.io/study-tech-web/.
