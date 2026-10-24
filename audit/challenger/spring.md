# Spring — phản biện độc lập

Baseline 901705740922ae06aa38041902f5eaeadcae2178. Đã đọc toàn bộ `spring.js`: 22 lessons/50 concepts/66 câu hỏi, mọi code/comparison/workflow/tradeoff/deep answer; `spring-project.js`: 3 proposal cases/9 câu case.

Kết luận: chưa tìm thấy lỗi bản chất cần patch. Verifier cũng đọc đủ độc lập và đồng ý clean qua message.

Đã phản kiểm các trường hợp thường làm đáp án sai: bean scope khác thread-safety; prototype direct injection không đổi scope; @Lookup phụ thuộc subclass/factory; self-call bỏ advice B nhưng vẫn có transaction ngoài; final implementation qua JDK interface proxy khác subclass; REQUIRED join bỏ local attributes; REQUIRES_NEW giữ tài nguyên ngoài; NESTED/savepoint không tự đồng bộ entity state; readOnly không là authorization/routing; catch không xóa rollback-only; async không có transaction/context/durability mặc định; CacheEvict after-invocation khác physical commit; filter lỗi không tự MVC advice; entity lifecycle không suy chỉ từ ID; merge trả managed copy; fetch plan không cam kết một SQL; save/flush/commit/ID/batch là những cơ chế riêng; bulk làm stale context và cần version policy; DIP khác IoC/DI. Tất cả đã được nội dung giới hạn đúng.

Nguồn primary đã mở đối chiếu:

- Spring transaction propagation, phần REQUIRED/REQUIRES_NEW/NESTED: https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html .
- Spring proxying mechanisms, phần JDK/CGLIB/self-invocation: https://docs.spring.io/spring-framework/reference/core/aop/proxying.html .
- TransactionSynchronization.afterCommit: https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/support/TransactionSynchronization.html#afterCommit() . Callback sau commit không tự tạo commit mới cho mọi DB write.
- Nội dung đã ghi rõ imperative Servlet/JPA, Spring6+/JPA3.1/Hibernate6.6; không mở rộng sang WebFlux/AspectJ hay đoán cấu hình production từ tài liệu latest.

Không đề xuất patch. Không có tranh chấp kỹ thuật còn mở. Chi tiết bean/annotation/fetch/pool trong các case vẫn là proposal.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| spring-ioc-di | DI có thể dùng Java thuần và không tự đạt DIP; constructor dependency bắt buộc khác field injection/new ngoài context. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-bean-wiring | Annotation ngoài scan chưa thành bean; Primary chọn dependency đơn không lọc mọi List candidates. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-bean-scopes | Prototype được inject trực tiếp không đổi scope; provider tôn trọng scope; Lookup cần điều kiện subclass/factory và cleanup. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-bean-lifecycle | Constructor chạy trước field injection; init self-call không qua advice; prototype/crash không bảo đảm mọi destroy callback. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-aop-proxy | JDK interface proxy khác subclass về final/private; không suy default Boot chỉ từ việc có interface. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-self-invocation | Self-call bỏ policy của B nhưng vẫn có transaction ngoài; đổi thành public không làm lời gọi qua proxy. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-transaction-boundary | Service boundary theo invariant; connection có thể lấy lazy; remote HTTP không rollback cùng DB. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-propagation | 7 propagation phân biệt logical/physical; suspend không trả mọi resource; NESTED không commit độc lập hay tự phục hồi JPA state. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-isolation-readonly | 5 isolation phụ thuộc DB; join thường giữ thuộc tính ngoài; readOnly không là security/routing hay cấm mọi ghi. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-rollback | Default với checked exception có thể tùy chỉnh; catch không xóa rollback-only; noRollbackFor không hồi sinh resource. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-async | Async cần proxy/executor; không tự có durability/context/transaction; CallerRuns hoặc get/join có thể vẫn block. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-cache | Cache hit có thể bỏ target; key/quyền cần đủ; after-invocation khác commit, callback trong RAM không durable. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-mvc-request | Filter/mapping/binding có thể chặn trước controller; MVC advice không bắt mọi lỗi filter/security. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-filters-interceptors | Filter có thể là Spring bean/bridge; interceptor không là security boundary duy nhất; postHandle không luôn sửa được JSON. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-boot-application | Boot metaannotation và package rõ; component scanBasePackages không tự đổi entity/repository scan. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-auto-configuration | Auto-config có nhiều condition, back-off theo từng bean; jar/OnClass không chứng minh datasource hợp lệ. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-entity-lifecycle | Entity state không suy từ ID; first-level cache không cache mọi query; merge trả managed copy khác input. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-fetching-n-plus-one | JPA 3.1: LAZY là hint, EAGER không buộc một SQL; Graph/join giảm N+1 vẫn phải giữ cardinality/page/order. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-save-flush | save chọn persist/merge theo new detection; flush cả context khác commit; ID strategy ảnh hưởng SQL timing. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-jpa-batch-bulk | saveAll không tự JDBC batch; clear trước flush có thể mất pending state; bulk có semantics state/callback/version khác. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-solid | SOLID không bắt mỗi class một method hay cấm if; LSP xét behavior, ISP theo vai trò consumer. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| spring-dip-ioc-di | DIP nói hướng phụ thuộc, IoC nói quyền điều khiển, DI nói cách cấp dependency; interface phơi SDK chưa chắc giảm coupling. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
