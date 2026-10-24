# Kiểm chứng Spring

Đã tự đọc toàn bộ 22 lesson/50 concept/66 knowledge question và 3 case/9 case question; gồm comparison, tất cả snippet và follow-up. IDs trong `coverage.json`; baseline `9017057`.

## Đối chất

Agent A cũng đọc trọn môn và không thấy lỗi bản chất; tôi đồng ý sau lượt kiểm độc lập. Không có patch bắt buộc.

Đã thử phản kiểm từng nhóm: DI khác DIP; singleton theo definition/context; prototype direct injection/cleanup; lookup subclass/factory; postconstruct/self-call; JDK proxy final implementation khác subclass; transaction mới khác join; đủ 7 propagation/5 isolation; rollback-only khác catch; readOnly không bảo đảm cấm ghi; async thread/context/error; cache after-invocation khác after-commit; filter khác handler interceptor; component/entity/repository scans; persist/merge/dirty checking; EAGER không bảo đảm JOIN; fetch collection+page; saveAll/bulk/version; flush khác commit.

## Bằng chứng chính thức đã mở

- [Spring Proxying Mechanisms](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html), `Proxying Mechanisms` và `Understanding AOP Proxies`: JDK interface proxy khác CGLIB subclass; final/private không override; self-invocation bypass advice. Nội dung đã tách ngoại lệ và proxy mode.
- [Spring Transaction Propagation](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html), REQUIRED/REQUIRES_NEW/NESTED: logical scopes có thể chung physical transaction; join dùng thuộc tính ngoài; rollback-only tác động outer; REQUIRES_NEW có chi phí connection; nested/savepoint không independent commit. Nội dung khớp.
- [JpaRepository API](https://docs.spring.io/spring-data/jpa/docs/current/api/org/springframework/data/jpa/repository/JpaRepository.html), `flush`, `saveAndFlush`, `deleteInBatch`: flush mọi pending changes; bulk có thể làm context và DB lệch. Bài giữ flush khác commit và không gọi saveAll là một SQL batch tự động.

Ba case giữ proposal cho bố trí bean/annotation/JPA/executor cụ thể, dù bối cảnh nghiệp vụ có căn cứ. Không nhận đã kiểm runtime production hoặc đã chạy harness Spring của root. Unresolved: không có.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| spring-ioc-di | DI là cấp dependency khác DIP; new bean ngoài container không tự injection/proxy; constructor bắt buộc có hợp đồng rõ. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-bean-wiring | Scan/@Bean phải được context nạp; Qualifier lọc, Primary chọn dependency đơn không loại mọi collection candidates. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-bean-scopes | Singleton theo definition/context không thread-safe; direct prototype chỉ resolve một lần; provider tôn trọng scope và cleanup riêng. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-bean-lifecycle | PostConstruct không self-call qua advice; prototype destroy không được quản đủ; lite/proxyBeanMethods=false không intercept @Bean calls. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-aop-proxy | JDK proxy interface khác subclass final/private; có proxy không chứng minh mọi advisor/method áp dụng. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-self-invocation | Self-call bỏ B advice không xóa transaction ngoài; REQUIRES_NEW self-call không tự độc lập; sửa boundary hơn mẹo self-proxy. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-transaction-boundary | Service boundary theo invariant; Controller không bị cấm; physical connection có thể lazy; HTTP không rollback cùng DB. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-propagation | Đủ 7 propagation; REQUIRED logical scopes chung physical transaction; REQUIRES_NEW có thể cần thêm connection; NESTED không commit độc lập hoặc tự đồng bộ JPA state. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-isolation-readonly | Đủ 5 isolation theo DB; join không tự nâng outer level; readOnly không là authorization, routing hoặc bảo đảm cấm ghi. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-rollback | Rollback default có thể override; checked cần rule phù hợp; caught Java exception không xóa marker/resource rollback-only. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-async | Async cần proxy/executor; self-call/caller-runs/join có thể cùng/chờ thread; tx/context không tự propagate, accepted chưa durable. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-cache | Cache provider/key/TTL cần config; sync không distributed promise; after-invocation khác physical after-commit và invalidation vẫn race. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-mvc-request | Filter/mapping/binding có thể chặn trước controller; advice MVC không bắt mọi filter/serialization response-committed error. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-filters-interceptors | Filter có thể là Spring bean; Interceptor gắn handler, không sole security; postHandle không universal JSON editor, CORS chain order. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-boot-application | SpringBootApplication meta-annotations đúng; scanBasePackages không tự thay entity/repository scope; entity không service bean. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-auto-configuration | Auto-config candidate+conditions khác scan mọi class; missingBean/backoff khác overriding, properties không runtime refresh tự động. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-entity-lifecycle | Entity ID không quyết managed/new; merge trả managed copy; dirty-checking/identity cache không cache mọi JPQL result hoặc thread-safe. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-fetching-n-plus-one | JPA 3.1 EAGER không chắc JOIN, LAZY là hint; EntityGraph không cam kết 1 SQL; collection fetch+page có thể nhân hàng. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-save-flush | save chọn persist/merge; flush cả context khác commit; IDENTITY/SEQUENCE có timing khác; ID không chứng minh row committed. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-jpa-batch-bulk | saveAll không tự thành 1 SQL hoặc JDBC batch; flush-clear không commit; bulk có semantics khác về context, lifecycle và version cần xử lý tường minh. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-solid | SRP theo lý do thay đổi, OCP không cấm if; LSP theo behavioral contract; ISP theo consumer, không bắt mỗi method thành 1 interface. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| spring-dip-ioc-di | DIP hướng dependency khác IoC/DI; port phơi SDK vẫn coupling; fake/adapter cần giữ result/error semantics và side effects. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
