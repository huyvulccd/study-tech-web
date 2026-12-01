# Rà soát Spring — 01/12/2026

**Phạm vi:** chỉ `content/spring.js`: 22 lesson, 50 concept, 5 ví dụ code, 3 bảng so sánh, 66 câu hỏi kiến thức gồm đáp án, `minimum`, ý Middle, câu hỏi sâu và khung nói. Không sửa file nội dung nào.

**Baseline theo nội dung:** Java 17+, Spring Framework 6.1+/Spring Boot 3.x, Jakarta Persistence 3.1, Hibernate 6.6, imperative Servlet, proxy mode (không xét WebFlux hay AspectJ weaving). Đã tôn trọng các câu có điều kiện trong README, mục "Quy chuẩn nội dung" (scope, self-invocation, filter/interceptor, propagation, save/flush/commit, EAGER/LAZY, DIP).

**Cách làm:**
- Đọc toàn bộ file.
- Đối chiếu từng nhận định có rủi ro với nguồn primary tải về trong lần chạy này: docs.spring.io (reference và javadoc), mã nguồn Spring Framework nhánh `6.1.x`/`6.2.x`/`main`, Spring Boot `3.4.x`, Hibernate ORM `6.6` trên GitHub raw, Hibernate 6.6 User Guide và Jakarta Persistence 3.1 spec.
- Không chạy runtime probe vì môi trường không có dependency Spring/Hibernate. Các kết luận về hành vi rút ra từ việc đọc mã nguồn, có ghi rõ ở từng mục.
- Đã đọc `audit/challenger/spring.md` để tránh báo trùng. Đợt audit trước kết luận "không lỗi" và không có mục nào đã được xử lý trùng với các finding dưới đây.

## Bảng tóm tắt

| Mức | Số finding | ID |
| --- | --- | --- |
| Sai | 0 | — |
| Thiếu điều kiện | 6 | SP-01, SP-02, SP-03, SP-04, SP-05, SP-06 |
| Lỗi thời | 0 | — |
| Code sai | 0 | — |
| Mâu thuẫn | 0 | — |
| Diễn đạt dễ hiểu sai | 2 | SP-07, SP-08 |
| **Tổng** | **8** | |

Mức ưu tiên sửa: SP-01, SP-03, SP-02 (cao) → SP-04, SP-05 (trung bình) → SP-06, SP-07, SP-08 (thấp).

---

## Findings

### SP-01 — Thiếu điều kiện (ưu tiên cao): NESTED với JpaTransactionManager + Hibernate báo lỗi ngay, không tạo được savepoint

**Vị trí:**
- Lesson `spring-propagation`, concept "NESTED và savepoint": `rules[1]` và `practicalExample`.
- Bảng `comparison`, dòng `NESTED`, trường `cost`.
- `tradeoffs[1]`.
- Câu `spring-new-nested`: `answer` và `minimum`.

**Trích nội dung:**
- "JDBC savepoint là ví dụ điển hình; JpaTransactionManager/JPA persistence context không tự có nested transaction hoàn chỉnh cho entity state."
- "Với entity đã đổi trong persistence context, phải xét consistency khi rollback savepoint."
- `spring-new-nested`: "NESTED thường dùng savepoint trong transaction vật lý ngoài … không mặc định hỗ trợ đầy đủ JPA state."

**Vì sao thiếu:** Nội dung dạy rằng với JPA thì NESTED vẫn tạo savepoint, chỉ có entity state là "không hoàn chỉnh". Với stack baseline (Boot + Spring Data JPA, tức `JpaTransactionManager` + `HibernateJpaDialect`), điều đó không xảy ra:
- Khi đã có transaction, lời gọi NESTED ném `NestedTransactionNotSupportedException` và không tạo savepoint nào.
- Lý do: `HibernateJpaDialect.beginTransaction` trả về `SessionTransactionData`, class này không implement `SavepointManager`. Vì vậy `EntityManagerHolder` không có savepoint manager, và `JpaTransactionObject.createSavepoint()` báo lỗi.
- Ở nhánh `main` (Spring 7.x), constructor không còn bật `nestedTransactionAllowed`, nên lỗi xảy ra còn sớm hơn ("does not allow nested transactions by default").
- Khi chưa có transaction, NESTED chạy như REQUIRED nên vẫn chạy bình thường.

Phỏng vấn viên hỏi "dùng NESTED trong service JPA được không?" sẽ chấm câu "được, chỉ cần lưu ý entity state" là sai.

**Nguồn:**
- https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/Propagation.html
  > "Actual creation of a nested transaction will only work on specific transaction managers. Out of the box, this only applies to the JDBC DataSourceTransactionManager."
- https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-orm/src/main/java/org/springframework/orm/jpa/JpaTransactionManager.java (`setTransactionData` và `getSavepointManager`)
  > `if (transactionData instanceof SavepointManager savepointManager) {` … `"JpaDialect does not support savepoints - check your JPA provider's capabilities"`
- https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-orm/src/main/java/org/springframework/orm/jpa/vendor/HibernateJpaDialect.java
  > `private static class SessionTransactionData {` (không implement `SavepointManager`; nhánh `main` cũng vậy)
- Javadoc của JpaTransactionManager:
  > "Note that JPA itself does not support nested transactions! Hence, do not expect JPA access code to semantically participate in a nested transaction."

**Đề xuất sửa:**
- `rules[1]`: "Out-of-the-box chỉ `DataSourceTransactionManager` (JDBC/JdbcTemplate) tạo savepoint cho NESTED. Với `JpaTransactionManager` + Hibernate (mặc định của Boot JPA), gọi NESTED khi đã có transaction sẽ ném `NestedTransactionNotSupportedException` vì dialect không cung cấp savepoint. Kể cả khi có savepoint JDBC, code JPA không tham gia nested về ngữ nghĩa."
- `practicalExample`: "Bước tùy chọn trong luồng JDBC thuần có thể rollback về savepoint. Trong service JPA/Hibernate mặc định, NESTED sẽ lỗi; muốn bước phụ thất bại độc lập thì xét REQUIRES_NEW (commit độc lập) hoặc tách bước, không trông vào savepoint."
- `comparison` NESTED `cost`: "Out-of-the-box chỉ JDBC DataSourceTransactionManager; với JpaTransactionManager + Hibernate thường ném NestedTransactionNotSupportedException; không là independent commit."
- `spring-new-nested.answer`, thay vế cuối bằng: "…và chỉ chạy với manager hỗ trợ savepoint (out-of-the-box là DataSourceTransactionManager); với JpaTransactionManager + Hibernate, NESTED trong transaction có sẵn sẽ báo lỗi."

---

### SP-02 — Thiếu điều kiện (ưu tiên cao): mặc định, connection được lấy ngay khi transaction bắt đầu

**Vị trí:**
- Lesson `spring-transaction-boundary`, concept "Connection/lock lifetime và external side effect", `rules[0]`.
- Câu `spring-tx-http`, trường `minimum`.

**Trích nội dung:**
- "Không khẳng định mọi @Transactional vừa vào đã lấy physical connection; acquisition có thể lazy theo cấu hình."
- "Connection có thể được lấy lazy, nên nói rõ cơ chế/thời điểm thực thay vì khẳng định annotation vừa chạy là luôn giữ connection."

**Vì sao thiếu:** Câu chữ đúng về mặt hình thức, nhưng đặt trọng tâm ngược với mặc định. Người học dễ hiểu là "thường thì lazy".

Thực tế, connection được lấy ngay ở các trường hợp sau:
- `DataSourceTransactionManager.doBegin` gọi `getConnection()` ngay khi bắt đầu transaction.
- Với JPA/Hibernate, Hibernate lấy connection ngay ở `begin()` để tắt autocommit. Chỉ hoãn được khi có `hibernate.connection.provider_disables_autocommit=true`. Boot chỉ tự đặt cờ này khi pool có `auto-commit=false`, mà Hikari mặc định là `true`.
- Khi `readOnly=true` hoặc isolation khác DEFAULT, `HibernateJpaDialect` lấy physical connection ngay để chuẩn bị connection.

Lazy thật chỉ có khi cấu hình chủ động, ví dụ `LazyConnectionDataSourceProxy` hoặc pool tắt autocommit. Câu trả lời phỏng vấn mong đợi ở Middle là "mặc định lấy connection ngay khi vào transaction".

**Nguồn:**
- https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-jdbc/src/main/java/org/springframework/jdbc/datasource/DataSourceTransactionManager.java (`doBegin`)
  > `Connection newCon = obtainDataSource().getConnection();`
- https://docs.hibernate.org/orm/6.6/userguide/html_single/
  > "because Hibernate needs to make sure that the default autocommit mode is disabled on the JDBC Connection when starting a new transaction, the Connection is acquired and the autocommit mode is set to false."
- https://raw.githubusercontent.com/spring-projects/spring-boot/3.4.x/spring-boot-project/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure/orm/jpa/HibernateJpaConfiguration.java
  > `if (isDataSourceAutoCommitDisabled() && !isJta()) { vendorProperties.put(PROVIDER_DISABLES_AUTOCOMMIT, "true");`
- https://raw.githubusercontent.com/hibernate/hibernate-orm/6.6/hibernate-core/src/main/java/org/hibernate/resource/jdbc/internal/LogicalConnectionManagedImpl.java (`begin()`)
  > `initiallyAutoCommit = !doConnectionsFromProviderHaveAutoCommitDisabled() && determineInitialAutoCommitMode( getConnectionForTransactionManagement() );`
- https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jdbc/datasource/LazyConnectionDataSourceProxy.html
  > "Proxy for a target DataSource, fetching actual JDBC Connections lazily, i.e. not until first creation of a Statement."

**Đề xuất sửa:**
- `rules[0]`: "Mặc định (DataSourceTransactionManager, hoặc JPA/Hibernate với pool auto-commit=true như Hikari mặc định) connection được lấy ngay khi transaction bắt đầu. Chỉ hoãn tới câu SQL đầu khi cấu hình chủ động như `LazyConnectionDataSourceProxy` hoặc pool tắt auto-commit để Boot bật `provider_disables_autocommit`; readOnly/isolation tùy chỉnh vẫn khiến HibernateJpaDialect lấy connection sớm."
- `spring-tx-http.minimum`: "Mặc định connection bị giữ từ lúc vào transaction, nên gọi API chậm bên trong @Transactional chiếm connection suốt thời gian chờ. Chỉ nói 'lazy' khi đã cấu hình và kiểm chứng."

---

### SP-03 — Thiếu điều kiện (ưu tiên cao): Boot bật OSIV mặc định, connection có thể bị giữ tới hết request

**Vị trí:**
- Lesson `spring-transaction-boundary`: `solution`, `workflow[2]`, concept 2.
- Câu `spring-tx-pool-timeout`: `answer`.
- Lesson `spring-fetching-n-plus-one`, concept "LAZY/EAGER và thời điểm truy cập": `rules[2]` và `practicalExample`.
- Câu `spring-lazy-eager`: câu hỏi sâu.

**Trích nội dung:**
- "Đưa I/O dài ra ngoài transaction khi thiết kế cho phép, bảo vệ khoảng giữa."
- "OSIV có thể giữ context qua request giúp lazy load…"
- "Controller serialize member … có thể phát sinh SQL nếu context còn mở, hoặc lỗi lazy nếu đã đóng."

**Vì sao thiếu:** Nội dung nói về OSIV như một tùy chọn, không nêu rằng Boot web + JPA bật OSIV sẵn. Chuỗi cơ chế như sau:
- Boot mặc định đăng ký `OpenEntityManagerInViewInterceptor` (`spring.jpa.open-in-view` có `matchIfMissing = true` và log WARN).
- Khi có OSIV, `JpaTransactionManager` không đóng EntityManager sau commit.
- `HibernateJpaVendorAdapter` ép chế độ `DELAYED_ACQUISITION_AND_HOLD` cho persistence unit không phải JTA, tức là connection giữ tới khi Session đóng, nghĩa là tới hết request.

Hệ quả thực tế:
- Ở kịch bản "Payment API chậm làm cạn pool", chỉ đưa lời gọi API ra ngoài `@Transactional` có thể **không** trả connection, nếu request đã chạm DB trước đó.
- Trong cấu hình mặc định, lazy load ở Controller **không** ném `LazyInitializationException` mà âm thầm chạy SQL ngoài service.

Kiểm tra `spring.jpa.open-in-view` là bước Middle cần nêu khi điều tra cạn pool hoặc N+1 ở tầng web.

**Nguồn:**
- https://docs.spring.io/spring-boot/reference/data/sql.html
  > "If you are running a web application, Spring Boot by default registers OpenEntityManagerInViewInterceptor to apply the "Open EntityManager in View" pattern"
- https://raw.githubusercontent.com/spring-projects/spring-boot/3.4.x/spring-boot-project/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure/orm/jpa/JpaBaseConfiguration.java
  > `@ConditionalOnProperty(prefix = "spring.jpa", name = "open-in-view", havingValue = "true", matchIfMissing = true)`
- https://raw.githubusercontent.com/spring-projects/spring-framework/6.1.x/spring-orm/src/main/java/org/springframework/orm/jpa/vendor/HibernateJpaVendorAdapter.java
  > `jpaProperties.put(AvailableSettings.CONNECTION_HANDLING, PhysicalConnectionHandlingMode.DELAYED_ACQUISITION_AND_HOLD);`
- https://raw.githubusercontent.com/hibernate/hibernate-orm/6.6/hibernate-core/src/main/java/org/hibernate/resource/jdbc/spi/PhysicalConnectionHandlingMode.java
  > "The Connection will be acquired as soon as it is needed and then held until the session is closed."
- JpaTransactionManager 6.1.x (`doCleanupAfterCompletion`):
  > `logger.debug("Not closing pre-bound JPA EntityManager after transaction");`

**Đề xuất sửa:**
- Thêm vào `rules` của concept 2 trong `spring-transaction-boundary`: "Spring Boot web + JPA bật open-in-view mặc định; EntityManager sống tới hết request và connection đã lấy thường bị giữ tới lúc đó. Tách API chậm ra ngoài @Transactional chỉ trả connection khi OSIV tắt hoặc request chưa chạm DB, nên kiểm tra `spring.jpa.open-in-view`."
- Thêm vào `spring-tx-pool-timeout.answer`: "…và kiểm tra open-in-view (mặc định bật ở Boot) vì nó có thể giữ connection suốt request."
- `spring-fetching-n-plus-one` `rules[2]`: "Boot bật OSIV mặc định (có cảnh báo khi khởi động). OSIV cho lazy load chạy SQL ở Controller/serialize thay vì ném LazyInitializationException; nó không giảm số query và có thể giữ connection lâu. Nhiều team đặt `spring.jpa.open-in-view=false` và nạp dữ liệu trong service."
- `practicalExample`: "…có thể phát sinh SQL (mặc định ở Boot vì OSIV bật), hoặc lỗi lazy nếu tắt OSIV và context đã đóng."

---

### SP-04 — Thiếu điều kiện (ưu tiên trung bình): bulk update trong Spring Data cần `@Modifying` và transaction; thiếu `clearAutomatically`/`flushAutomatically`

**Vị trí:**
- Lesson `spring-jpa-batch-bulk`, concept "Bulk operation, context stale và optimistic version": `rules[0]`.
- Câu `spring-bulk-stale`: `answer`.
- Câu `spring-bulk-version`: `answer`.

**Trích nội dung:** "Bulk không tự cập nhật mọi managed instance đã load; cân nhắc flush rồi clear/refresh đúng scope."

**Vì sao thiếu:** Phần JPA chung đúng. Nhưng bài thuộc môn Spring, lại đặt tên "saveAll, batch, flush/clear & bulk update", mà bỏ qua ba điểm cụ thể của Spring Data JPA mà phỏng vấn Middle thường hỏi:
1. `@Query` update/delete phải có `@Modifying`, nếu không thì bị coi là câu SELECT.
2. Query method tự khai báo không có transaction mặc định. Bulk cần `@Transactional`, nếu không `executeUpdate` ném `TransactionRequiredException`.
3. `@Modifying(flushAutomatically = true, clearAutomatically = true)` là cách chuẩn để tránh state cũ. Cả hai mặc định `false`, và clear không có flush trước sẽ bỏ thay đổi chưa flush.

**Nguồn:**
- https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html
  > "Doing so triggers the query annotated to the method as an updating query instead of a selecting one." … "you can set the @Modifying annotation's clearAutomatically attribute to true."
- https://docs.spring.io/spring-data/jpa/docs/current/api/org/springframework/data/jpa/repository/Modifying.html
  > "flushAutomatically … Defines whether we should flush the underlying persistence context before executing the modifying query. Default: false"
- https://docs.spring.io/spring-data/jpa/reference/jpa/transactions.html
  > "Declared query methods (including default methods) do not get any transaction configuration applied by default."
- https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1.html (`Query.executeUpdate`)
  > "@throws TransactionRequiredException if there is no transaction or the persistence context has not been joined to the transaction"

**Đề xuất sửa:**
- Thêm vào `rules`: "Với Spring Data, `@Query` update/delete cần `@Modifying` và chạy trong transaction (`@Transactional` ở repository/service). Dùng `@Modifying(flushAutomatically = true, clearAutomatically = true)` khi cần đẩy pending changes trước bulk và bỏ state cũ sau bulk; cả hai mặc định false."
- `spring-bulk-stale.answer`, thêm: "Trong Spring Data, em xem method có `@Modifying(clearAutomatically = true)` (kèm flushAutomatically nếu còn pending changes) hoặc tự clear/refresh đúng boundary."

---

### SP-05 — Thiếu điều kiện (ưu tiên trung bình): chưa nêu hook khởi tạo đúng; TransactionTemplate trong `@PostConstruct` đi ngược khuyến nghị của tài liệu

**Vị trí:**
- Lesson `spring-bean-lifecycle`: `solution` và concept 2 (`practicalExample`).
- Câu `spring-init-transaction`: `answer` và câu hỏi sâu.

**Trích nội dung:** "Em tách việc khởi động sang coordinator/giai đoạn phù hợp rồi gọi bean transactional đã sẵn sàng, hoặc dùng TransactionTemplate rõ ràng khi hợp nhu cầu."

**Vì sao thiếu:**
- "Giai đoạn phù hợp" chưa được gọi tên. Tài liệu Spring chỉ rõ hai lựa chọn: `SmartInitializingSingleton.afterSingletonsInstantiated()`, hoặc listener `ContextRefreshedEvent`. Trong Boot còn có thể dùng `ApplicationReadyEvent` / `ApplicationRunner`; phần Boot này chưa đối chiếu trong lần chạy này.
- Phương án "TransactionTemplate" đặt cạnh ngữ cảnh `@PostConstruct` dễ bị hiểu là chạy transaction DB ngay trong `@PostConstruct`. Tài liệu nói init method chạy trong singleton creation lock và chỉ nên dùng để validate cấu hình, không truy cập bean bên ngoài vì có nguy cơ deadlock khi khởi tạo.

**Nguồn:**
- https://docs.spring.io/spring-framework/reference/core/beans/factory-nature.html
  > "@PostConstruct and initialization methods in general are executed within the container's singleton creation lock." … "no further activity with external bean access. Otherwise there is a risk for an initialization deadlock."
  > "your bean should either implement SmartInitializingSingleton.afterSingletonsInstantiated() or rely on the context refresh event"
- https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html
  > "the proxy must be fully initialized … you should not rely on this feature in your initialization code — for example, in a @PostConstruct method."

**Đề xuất sửa:**
- `spring-init-transaction.answer`: "Trong proxy mode, self-call lúc init không qua transaction interceptor; tài liệu cũng khuyên không làm việc truy cập bean/DB trong @PostConstruct vì chạy trong singleton creation lock. Em chuyển warm-up sang `SmartInitializingSingleton.afterSingletonsInstantiated()` hoặc listener `ContextRefreshedEvent` (Boot: `ApplicationReadyEvent`/`ApplicationRunner`) rồi gọi bean transactional qua proxy hoặc dùng TransactionTemplate tại đó; đặt timeout và startup failure policy."

---

### SP-06 — Thiếu điều kiện (ưu tiên thấp): IDENTITY tắt hẳn insert batching; JDBC batching của Hibernate mặc định không bật

**Vị trí:**
- Lesson `spring-jpa-batch-bulk`, concept "Chunk, JDBC batch và flush/clear": `rules[0]`.
- Câu `spring-saveall-batch`: `answer`.

**Trích nội dung:** "saveAll không tự bật mọi batching; IDENTITY và config/SQL shape có thể hạn chế batch."

**Vì sao thiếu:** Chữ "có thể hạn chế" nhẹ hơn thực tế. Hibernate tự tắt insert batching cho entity dùng IDENTITY, và batching chỉ bật khi đặt `hibernate.jdbc.batch_size` (mặc định 0). Hai ý này là câu trả lời Middle được mong đợi cho câu "vì sao saveAll vẫn N câu INSERT".

**Nguồn:** https://docs.hibernate.org/orm/6.6/userguide/html_single/
> "JDBC batching is not enabled by default … Hibernate disables insert batching at the JDBC level transparently if you use an identity identifier generator."
> "hibernate.jdbc.batch_size … Default Value: 0 … A nonzero value enables batching"

**Đề xuất sửa:** "saveAll không tự bật batching: Hibernate chỉ batch khi đặt `hibernate.jdbc.batch_size` (Boot: `spring.jpa.properties.hibernate.jdbc.batch_size`), và với ID `IDENTITY` thì INSERT không được batch; muốn batch insert thường dùng SEQUENCE (có allocation phù hợp)."

---

### SP-07 — Diễn đạt dễ hiểu sai (ưu tiên thấp): đảo chiều quan hệ meta-annotation

**Vị trí:** Lesson `spring-boot-application`: `overview`.

**Trích nội dung:** "configuration thực hiện qua @SpringBootConfiguration là meta-annotation của @Configuration."

**Vì sao sai:** `@Configuration` mới là meta-annotation được gắn trên `@SpringBootConfiguration`. `@SpringBootConfiguration` là annotation chuyên biệt hóa `@Configuration`, đúng như concept bên dưới đã viết. Câu ở overview nói ngược chiều.

**Nguồn:**
- https://raw.githubusercontent.com/spring-projects/spring-boot/3.4.x/spring-boot-project/spring-boot/src/main/java/org/springframework/boot/SpringBootConfiguration.java
  > `@Configuration` `@Indexed` `public @interface SpringBootConfiguration {`
- https://docs.spring.io/spring-boot/reference/using/using-the-springbootapplication-annotation.html
  > "An alternative to Spring's standard @Configuration that aids configuration detection in your integration tests."

**Đề xuất sửa:** "…configuration thực hiện qua @SpringBootConfiguration — annotation được meta-annotate bằng @Configuration (một dạng chuyên biệt của @Configuration)."

---

### SP-08 — Diễn đạt dễ hiểu sai (ưu tiên thấp): diễn giải tài liệu HandlerInterceptor mềm hơn bản gốc

**Vị trí:**
- Lesson `spring-filters-interceptors`, concept "HandlerInterceptor và giới hạn security": `rules[1]` và `rules[2]`.
- Câu `spring-interceptor-security`: `answer`.
- Lesson `spring-mvc-request`: `tradeoffs[0]`.

**Trích nội dung:**
- "Tài liệu Spring không khuyến nghị interceptor làm lớp security duy nhất do nguy cơ lệch path matching"
- "body @ResponseBody có thể đã được xử lý"
- "không dùng postHandle như nơi sửa body JSON cho mọi trường hợp"

**Vì sao dễ hiểu sai:**
- Tài liệu không nói "duy nhất". Nó nói interceptor không phù hợp làm security layer, và khuyên dùng Spring Security hoặc filter chain áp dụng càng sớm càng tốt.
- Với `@ResponseBody`/`ResponseEntity`, response **luôn** đã được ghi và commit trước `postHandle`, không chỉ "có thể". Ngay cả thêm header cũng đã muộn, và tài liệu chỉ ra `ResponseBodyAdvice`.
- Viết "có thể" hay "cho mọi trường hợp" khiến người học tưởng postHandle vẫn sửa được response REST trong một số trường hợp.

**Nguồn:** https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/handlermapping-interceptor.html
> "Interceptors are not ideally suited as a security layer due to the potential for a mismatch with annotated controller path matching."
> "For @ResponseBody and ResponseEntity controller methods, the response is written and committed within the HandlerAdapter, before postHandle is called."

**Đề xuất sửa:**
- `rules[2]`: "Tài liệu Spring nói interceptor không phù hợp làm security layer vì có thể lệch path matching; dùng Spring Security/filter chain cho HTTP và kiểm tra quyền đối tượng ở service."
- `rules[1]`: "Với @ResponseBody/ResponseEntity, response đã được ghi và commit trước postHandle nên không sửa body/header ở đó; dùng ResponseBodyAdvice. postHandle chỉ còn ý nghĩa với view/model."

---

## Nghi vấn chưa kiểm chứng

1. **Chưa chạy runtime cho SP-01 và SP-03.** Hai finding được kết luận từ việc đọc mã nguồn Spring `6.1.x` (đối chiếu thêm `6.2.x`/`main`), Boot `3.4.x` và Hibernate `6.6`. Nên viết một probe `@SpringBootTest` nhỏ để xác nhận:
   - NESTED trong transaction JPA ném `NestedTransactionNotSupportedException`.
   - Với OSIV bật, connection Hikari active vẫn giữ sau khi method `@Transactional` return, cho tới hết request.
2. **Javadoc và code của `JpaTransactionManager` 6.x không khớp nhau.** Javadoc ghi `nestedTransactionAllowed` mặc định `false`, nhưng constructor ở `5.3.x`→`6.2.x` gọi `setNestedTransactionAllowed(true)`. Nhánh `main` đã bỏ dòng này. Điểm này không đổi kết luận SP-01 với Hibernate vì lỗi vẫn xảy ra ở bước savepoint.
3. **Nguồn `solid` (PDF trên ycpcs.github.io).** Link trả HTTP 200 và là PDF-1.2 hợp lệ, nhưng không trích được text (thiếu công cụ PDF) nên chưa xác nhận nội dung. Đây là bản mirror khóa học, không phải domain gốc của tác giả.
4. **Độ lệch tài liệu "current".** Tại 12/2026, link `current`/`reference` đã trỏ tới Spring 7.x/Boot 4.x. Chưa rà có hệ thống mọi claim theo bản mới; README đã ghi rõ tài liệu latest không chứng minh dự án đã nâng phiên bản.

## Điểm tốt nên giữ

- Self-invocation tách rõ hai trường hợp có/không có transaction ngoài; đúng với tài liệu proxy và tx.
- REQUIRES_NEW giữ tài nguyên ngoài và gây cạn pool/deadlock khớp gần nguyên văn tài liệu propagation, kể cả lưu ý pool > số thread.
- Rollback mặc định (RuntimeException/Error), rollback-only và UnexpectedRollbackException, "join bỏ qua isolation/readOnly cục bộ" đều chuẩn và có điều kiện.
- EAGER là yêu cầu, LAZY là hint; bulk JPQL bỏ qua optimistic lock và không đồng bộ persistence context; đều khớp Jakarta Persistence 3.1.
- Prototype không gọi destroy callback; @Lookup không chạy với @Bean hay final; lite mode của @Bean: khớp tài liệu Core.

## Coverage

**Lesson đã đọc (22, group id `spring-<id>`):** ioc-di, bean-wiring, bean-scopes, bean-lifecycle, aop-proxy, self-invocation, transaction-boundary, propagation, isolation-readonly, rollback, async, cache, mvc-request, filters-interceptors, boot-application, auto-configuration, entity-lifecycle, fetching-n-plus-one, save-flush, jpa-batch-bulk, solid, dip-ioc-di.
- Gồm 50 concept, 5 ví dụ code (ioc-di, bean-scopes, self-invocation, fetching-n-plus-one, dip-ioc-di), 3 bảng so sánh (propagation, isolation-readonly, filters-interceptors), cùng toàn bộ workflow và tradeoffs.
- Ví dụ code: không thấy lỗi biên dịch hay sai tên API (`ObjectProvider`, `TransactionSynchronizationManager.isActualTransactionActive`, `@EntityGraph(attributePaths = "member")` + `@Query` + `@Param`, lambda cho functional interface).

**Câu hỏi đã đọc (66):** spring-ioc-di, spring-constructor-injection, spring-circular-dependency, spring-component-bean, spring-qualifier-primary, spring-missing-bean, spring-singleton-prototype, spring-provider-lookup, spring-shared-request-state, spring-lifecycle-order, spring-postprocessor-proxy, spring-init-transaction, spring-aop-proxy, spring-proxy-types, spring-annotation-no-effect, spring-self-call, spring-self-fix, spring-self-requires-new, spring-tx-service, spring-tx-http, spring-tx-pool-timeout, spring-propagation-values, spring-new-nested, spring-new-pool-starvation, spring-isolation-values, spring-readonly, spring-repeatable-booking, spring-rollbackfor, spring-rollbackonly, spring-checked-committed, spring-async-how, spring-async-errors, spring-async-still-blocks, spring-cacheable, spring-cache-transaction, spring-cache-stale, spring-mvc-flow, spring-mvc-errors, spring-controller-not-hit, spring-filter-interceptor, spring-interceptor-security, spring-preflight-blocked, spring-boot-annotation, spring-scan-boundaries, spring-boot-not-managed, spring-autoconfig-how, spring-autoconfig-backoff, spring-jpa-starter-fails, spring-entity-states, spring-dirty-merge, spring-detached-no-update, spring-lazy-eager, spring-nplusone-fix, spring-fetch-page, spring-save-saveandflush, spring-flush-id, spring-flush-rollback, spring-saveall-batch, spring-bulk-version, spring-bulk-stale, spring-solid-letters, spring-lsp-isp, spring-solid-overdesign, spring-dip-definition, spring-dip-vs-di, spring-di-sdk-coupling.

**Kiểm tra nguồn trích dẫn:** cả 34 URL trong `sources` đều trả HTTP 200. Các nguồn dưới đây đã đọc nội dung và đối chiếu với claim gần đó:

| Key | Claim gần đó | Kết quả |
| --- | --- | --- |
| propagation | REQUIRES_NEW cạn pool; join bỏ qua isolation/readOnly | Hỗ trợ đúng |
| propagationApi | 7 giá trị, SUPPORTS khác "không transaction" | Hỗ trợ; ghi chú NESTED ủng hộ SP-01 |
| isolation | DEFAULT theo data store | Hỗ trợ |
| rollback | Mặc định RuntimeException/Error; rule theo type/pattern | Hỗ trợ |
| tx | @PostConstruct, visibility, proxy-target-class | Hỗ trợ; dùng cho SP-05 |
| proxy | final/private không advise với CGLIB; JDK khi có interface | Hỗ trợ |
| scopes | Prototype không gọi destroy callback | Hỗ trợ |
| lookup | @Lookup không chạy với @Bean/final | Hỗ trợ |
| lifecycle | Init/destroy | Hỗ trợ; dùng cho SP-05 |
| config | Lite mode / proxyBeanMethods=false | Hỗ trợ |
| di | Constructor cho dependency bắt buộc | Hỗ trợ |
| async | void cần AsyncUncaughtExceptionHandler | Hỗ trợ |
| cache | sync tùy provider; self-invocation không cache | Hỗ trợ |
| events | AFTER_COMMIT không chạy nếu không có transaction (fallbackExecution) | Hỗ trợ |
| mvc | DispatcherServlet front controller | Hỗ trợ |
| interceptor | Không phù hợp làm security layer; postHandle | Hỗ trợ nhưng diễn giải mềm hơn (SP-08) |
| filters | DelegatingFilterProxy bridge | Hỗ trợ |
| boot | 3 annotation thành phần | Hỗ trợ |
| autoconfig | --debug, conditions report, back off | Hỗ trợ |
| conditions | OnClass/OnMissingBean/havingValue/matchIfMissing | Hỗ trợ |
| persist | New detection theo version/id/Persistable | Hỗ trợ |
| jpaTx | readOnly không phải check; declared query không có tx | Hỗ trợ; dùng cho SP-04 |
| queries | EntityGraph, @Modifying | Hỗ trợ; dùng cho SP-04 |
| repository | saveAndFlush | Hỗ trợ |
| jpa | LAZY hint; bulk bỏ qua version | Hỗ trợ |
| hibernate | IDENTITY/batching | Hỗ trợ; dùng cho SP-06 |
| srp / ocp / dip | Lý do thay đổi; OCP; "Low level policies should depend upon high level policies" | Hỗ trợ |
| solid | PDF Design Principles | Truy cập được, chưa trích được text |

## Kết quả sửa (01/12/2026)

Chỉ sửa `content/spring.js` (đợt 1: SP-01→SP-04, đợt 2: SP-05→SP-08). Không thêm/bớt chapter, concept, câu hỏi, ID; bảng propagation vẫn 7 dòng cùng thứ tự. Thêm 4 source key: `jpaTm`, `lazyConn`, `bootSql`, `bootApp` (đều HTTP 200 khi kiểm tra trong lần chạy này).

- **SP-01 — Đã sửa.** Concept NESTED (rule 2, ví dụ, câu phỏng vấn), dòng NESTED trong bảng `comparison` (`cost`), `tradeoffs[1]`, câu `spring-new-nested` (answer, minimum, ý Middle).
  - Nội dung mới nêu rõ: JpaTransactionManager + Hibernate ném `NestedTransactionNotSupportedException` khi đã có transaction; savepoint JDBC không bao EntityManager.
  - Lệch so với gợi ý của coordinator: không ghi "nestedTransactionAllowed mặc định false" cho mọi phiên bản. Mã nguồn 6.1.x/6.2.x có constructor `setNestedTransactionAllowed(true)`, và lỗi đến từ HibernateJpaDialect không cấp savepoint; chỉ Spring 7 (`main`) mới mặc định false. Câu đã ghi đúng cả hai trường hợp.
- **SP-02 — Đã sửa.** Rule 1 concept 2 của `spring-transaction-boundary`, `minimum` câu `spring-tx-http`: mặc định lấy connection ngay khi transaction bắt đầu; lazy chỉ khi cấu hình chủ động.
- **SP-03 — Đã sửa.** Thêm rule OSIV vào concept 2 của `spring-transaction-boundary`, bổ sung `spring-tx-pool-timeout.answer`; sửa rule 3 và ví dụ của concept 1 trong `spring-fetching-n-plus-one`, câu hỏi sâu của `spring-lazy-eager`.
- **SP-04 — Đã sửa.** Thêm rule `@Modifying` + transaction + `flushAutomatically`/`clearAutomatically` vào concept bulk; bổ sung `spring-bulk-stale.answer`. Không sửa `spring-bulk-version` vì câu này về version, không cần thêm.
- **SP-05 — Đã sửa.** `solution` và ví dụ concept 2 của `spring-bean-lifecycle`, `spring-init-transaction.answer` và khung nói: chuyển sang SmartInitializingSingleton / ContextRefreshedEvent (Boot: ApplicationReadyEvent/ApplicationRunner, đã đối chiếu tại https://docs.spring.io/spring-boot/reference/features/spring-application.html).
- **SP-06 — Đã sửa.** Rule 1 concept chunk/batch, `spring-saveall-batch.answer`: `hibernate.jdbc.batch_size` mặc định 0; IDENTITY không batch được INSERT.
- **SP-07 — Đã sửa.** `overview` của `spring-boot-application`: `@SpringBootConfiguration` được meta-annotate bằng `@Configuration`.
- **SP-08 — Đã sửa.** Rule 2 và rule 3 concept HandlerInterceptor, dòng HandlerInterceptor trong bảng `comparison` (`cost`), `spring-interceptor-security.answer`, `tradeoffs[0]` của `spring-mvc-request`.

Kết quả test sau đợt 2 (chạy tại `D:\life-os\study-tech`):

```
PASS: 8 subjects, 139 complete lessons, 327 concepts, 411 questions, 23 project cases / 78 project questions; 12 Fresher lessons / 36 questions only in Web & API, unchanged 24 Middle lessons, safe IDs and valid sources.
PASS: portable debate prompt, level/source preservation, open-ended interview instructions and no AI/network integration in published scripts.
```

Kiểm tra thêm: Spring vẫn có 22 group, 66 câu hỏi, 50 concept; mọi source key được dùng đều đã khai báo và không có key thừa. Sau đợt 1 hai test cũng đều PASS.
