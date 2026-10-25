# Tự duyệt nội dung

## Ba tiêu chí áp dụng

| Phần | Dễ hiểu và gọn từng ý | Đúng bản chất | Phạm vi Middle/Middle+ |
| --- | --- | --- | --- |
| Redis | Bắt đầu key/value và kiểu dữ liệu, sau đó TTL/cache rồi concurrency/HA; ví dụ member, xe, session | TTL khác eviction; command atomic khác chuỗi lệnh; MULTI/Lua không rollback kiểu SQL; lease không tự dừng holder; replication có lag | Lệnh và failure thường gặp là cốt lõi; fencing/Cluster là phần giải thích lựa chọn, không yêu cầu chứng minh thuật toán |
| Database | Schema → SQL → transaction/isolation/lock → index/plan → batch/scale/operations | RR không tự chống double booking; snapshot khác locking read; key trong EXPLAIN chưa chứng minh nhanh; chunk khác transaction; replica khác backup | Không ép nhớ thuật toán page/undo nội bộ hoặc mọi tham số DBA; có conditional update, plan và failure để bảo vệ thiết kế |
| Design pattern | Mỗi mục đi từ vấn đề rồi cơ chế, ví dụ và bảng lựa chọn | Outbox không loại duplicate; Inbox phải gắn hiệu ứng; Saga không rollback từ xa; cache không atomic với DB; fencing cần nơi ghi kiểm tra | Tập trung DB/Kafka/Redis, có phương án đơn giản hơn và điều kiện không nên dùng; chưa thêm GoF/Event Sourcing chi tiết |

## Những chỗ đã sửa khi rà

- Primary key: tối đa một primary key được khai báo, không nói mọi bảng bắt buộc đã khai báo một khóa.
- InnoDB: khi có primary key, nó được dùng cho clustered index; secondary index không phải bản sao toàn bộ bảng.
- Bổ sung List/FIFO và giới hạn POP mất việc, tránh chỉ học String/Hash/Set rồi tưởng đã đủ kiểu dữ liệu phổ biến.
- Giải thích NULL, COUNT(*)/COUNT(cột), JOIN nhân hàng bằng SQL nhỏ; không dùng DISTINCT che lỗi.
- Định nghĩa invariant và stale trước khi dùng nhiều lần.
- Source links theo môn và prefix group riêng, tránh trỏ nhầm tài liệu Kafka cho Redis/DB.
- Phiên bản học khác phiên bản production; không bịa token format, batch runtime, pool, retry count hoặc topology.
- Case actual vẫn phân biệt chi tiết đã cung cấp với điểm cần đối chiếu code; payment/CQRS/cache mở rộng không biến thành kinh nghiệm đã triển khai.

## Kiểm tra hoàn tất

- Dữ liệu: 48 bài, 118 khái niệm, 138 câu kiến thức, 12 case / 45 câu dự án tính cả Kafka.
- Môn mới: Redis 13/39, Database 13/39, Design pattern 10/30; 8 case / 24 câu dự án mới.
- Kiểm tra JS syntax, ID duy nhất, trường bắt buộc và source reference bằng Node.
- Kiểm tra tương tác qua DOM: giữ các chức năng cũ và mở rộng theo môn, không thêm sidebar/textarea.
- Giới hạn: chưa có kiểm tra trực quan browser hoặc kiểm chứng config/code production của dự án; dữ liệu production chỉ dựa trên mô tả người học.

## Bổ sung Keycloak — 24/10/2026

- 13 bài / 32 khái niệm / 39 câu kiến thức; 2 case đề xuất / 6 câu dự án. Tổng mới: 61 bài / 150 khái niệm / 177 câu / 14 case / 51 câu dự án.
- Dễ đọc: giải thích IAM, OAuth2/OIDC, token và vai trò giao thức trước khi dùng realm/client/scopes. Mỗi khái niệm có lý do, ít nhất ba quy tắc, ví dụ cụ thể và câu nói mẫu. Mỗi bài có hai câu lý thuyết và một tình huống.
- Đúng bản chất: public/confidential theo khả năng giữ credentials; service token không tự đại diện user; PKCE khác state/nonce; JWT ký không che dữ liệu; issuer khác audience; role namespace khác authority Spring; ownership kiểm tra ở service; logout/đổi role không tự sửa JWT đã phát; SSO không chia sẻ một token cho mọi client.
- Middle/Middle+: học flow, validation, phân quyền và failure thường gặp. Câu đào sâu nói về lựa chọn, cache khóa, refresh race và ranh giới trust; không yêu cầu custom SPI/SAML/cluster. Federation chỉ ở mức nhận diện và phân biệt với brokering.
- Ví dụ Spring: Resource Server hiện đại, explicit audience, converter giới hạn đúng API, rule authority khớp tên. Nêu điều kiện tắt CSRF, không áp máy móc cho cookie/BFF; lược imports và không coi đoạn minh họa là ứng dụng hoàn chỉnh.
- Nguồn: đối chiếu Keycloak Admin/Securing Apps/Upgrading, Spring Resource Server/Method Security, OIDC Core/Logout và RFC 6749/7636/7519/9700. Tài liệu latest không dùng để xác nhận config production.
- Dự án: chỉ tái sử dụng bối cảnh Redis/session/Spring Security/mobile-web đã mô tả; Keycloak là proposal có nhãn rõ. Không bịa migration, topology, SLA hoặc số đo mới.
- Kiểm tra: schema/ID/nguồn, prompt và build tĩnh đạt; jsdom xác nhận 13 bài Keycloak có lý thuyết trước câu hỏi, 26 câu lý thuyết / 13 tình huống, tìm kiếm/tiến độ; copy toàn bộ 61 bài / 14 case, fallback và không gọi mạng. Chưa kiểm tra trực quan browser hoặc chạy một ứng dụng Spring/Keycloak thật.

## Bổ sung Java Core — 24/10/2026

- 20 bài / 48 khái niệm / 60 câu kiến thức (40 lý thuyết, 20 tình huống), 3 case đề xuất / 9 câu dự án. Tổng mới: 81 bài / 198 khái niệm / 237 câu / 17 case / 60 câu dự án.
- Trình tự bắt đầu bằng OOP/equality/generics đủ đọc collection; sau đó Collections/concurrency, Stream/Optional, memory và GC cuối cùng. Mỗi bài có khái niệm, lý do, quy tắc, ví dụ, câu nói mẫu, workflow/giới hạn trước câu hỏi.
- Tính đúng: ArrayList chứa reference không bảo đảm object liền nhau; HashMap treeify có capacity 64 và hằng nội bộ; ConcurrentHashMap hiện đại không mô tả bằng Segment cũ; volatile là JMM visibility/ordering chứ không phải quy tắc đọc RAM vật lý. Atomic field không tạo transaction nhiều field/JVM.
- Lựa chọn: synchronized không mặc định chậm; tryLock/fairness có giới hạn; fixed pool có queue factory không giới hạn, cached pool có rủi ro quá nhiều platform thread; virtual threads vẫn cần ngân sách downstream. Không áp một executor hay mốc data lớn cho mọi workload.
- Memory/GC: primitive/reference không quyết định mọi vùng nhớ; lifetime frame khác object; heap leak khác resource leak; dữ liệu hợp lệ quá lớn cũng OOM. Generational layout tùy collector, G1 dùng regions; không bắt Middle nhớ tuning/thuật toán collector.
- Java 8+ có phiên bản API mới ghi rõ. Năm snippet trích trực tiếp từ bài đã compile/run trên JDK 21.0.7 với kết quả kỳ vọng. Kiểm tra schema/prompt và jsdom đạt, bao gồm copy mọi bài/case, filter/search/save và scope bài Java không lẫn môn khác.
- Case dùng bối cảnh CSV/loyalty/session đã cung cấp nhưng các lựa chọn collection/executor/ThreadLocal đều là proposal. Không xác nhận tốc độ, JVM, pool size hay collector production. Chưa benchmark hoặc kiểm tra trực quan browser.

## Bổ sung Spring — 24/10/2026

- Thêm môn Spring riêng, 22 bài / 50 khái niệm / 66 câu (44 lý thuyết, 22 tình huống), 3 case đề xuất / 9 câu dự án. Tổng mới: 103 bài / 248 khái niệm / 303 câu / 20 case / 69 câu dự án.
- Nội dung đủ bảy nhóm đầu vào; thêm wiring, async/cache và batch/context để người mới hiểu đường gọi thật. Theory/reason/rules/example/spoken trước câu hỏi; Middle+ chỉ đào sâu failure/lựa chọn, không yêu cầu viết container/proxy internals.
- Scope/lifecycle: singleton theo definition/context, không tự thread-safe; direct prototype giữ cùng reference không đổi scope; provider tôn trọng scope; @Lookup có giới hạn subclass/factory và prototype cleanup riêng.
- Proxy/transaction: self-call bỏ advice riêng, không tự xóa transaction ngoài; JDK/subclass có giới hạn khác; service boundary là lựa chọn thiết kế, không là framework cấm Controller. Network chậm có thể giữ resource sau acquisition; local rollback không đảo HTTP side effect. Bảng đủ 7 propagation/5 isolation, rollback/catch/rollback-only có điều kiện.
- MVC/Boot: Filter có thể là Spring bean, Interceptor không thay security chain; @ControllerAdvice không bắt mọi lỗi filter. Auto-config kết hợp classpath/bean/property/environment, không có bảo đảm starter tự có DataSource production hợp lệ; các loại scan được phân biệt.
- JPA: bốn state, first-level context khác query cache; merge copy vào returned managed instance; EAGER không bắt buộc JOIN, LAZY vẫn N+1; graph/join cần đo cardinality/pagination. save/flush/commit/ID generation/batching khác nhau, bulk không tự sync context/version như entity update.
- SOLID: từng S/O/L/I có định nghĩa/quy tắc/ví dụ; D có bài riêng về hướng phụ thuộc. DI/IoC không tự chứng minh DIP; port không phơi SDK types và không đơn thuần đổi tên adapter thành interface.
- Kiểm tra schema/prompt/jsdom đạt, gồm 103 bài/20 case copy, scope/level/filter/search/save/fallback, không gọi mạng. Runtime trên Spring 6.1.13/Data JPA 3.3.4/Hibernate 6.5.3/H2 xác nhận các điểm prototype/self-call/rollback/propagation/flush/merge/dirty checking/bulk context. Năm snippet biên dịch, bốn snippet chạy (repository graph chỉ compile trong type bao minh họa).
- Giới hạn: không gán config/mapping/annotation vào production; các case Spring đều proposal. Chưa browser visual, chạy toàn ứng dụng MVC/Security/Boot, benchmark hoặc xác minh query plan/N+1 production.

## Bổ sung Web & API — 24/10/2026

- Môn riêng gồm 24 bài / 55 khái niệm / 72 câu (48 lý thuyết, 24 tình huống), 3 case đề xuất / 9 câu dự án. Tổng: 127 bài / 303 khái niệm / 375 câu / 23 case / 78 câu dự án.
- Dễ hiểu: API/HTTP → REST/resource → methods/status/headers → Controller/request lifecycle → binding/DTO → validation/error → response và integration. Mỗi bài có định nghĩa, lý do, ít nhất ba quy tắc cho mỗi khái niệm, ví dụ và khung nói trước câu hỏi. Không yêu cầu nhớ engine/protocol internals; phần đào sâu tập trung failure và lựa chọn Middle+.
- HTTP: safe/idempotent theo intended effects; DELETE khác status vẫn có thể idempotent. PUT không cho phép ghi mọi cột; PATCH cần media type/presence/null/atomicity. 202 khác hoàn thành, 204/304 không có representation body như 200; 401 cần challenge, 405 cần Allow. REST không đồng nhất JSON/CRUD và stateless không cấm DB.
- MVC: phân biệt Controller/RestController, mappings/negotiation, Filter/DispatcherServlet/Interceptor, argument resolution và response commit. ModelAttribute/WebDataBinder khác Jackson RequestBody; InitBinder allowedFields không tự bảo vệ JSON. DTO/mapping và object/tenant/field authorization giữ boundary.
- Validation: null/empty/blank/range/format khác nhau; Valid không là constraint/non-null. Root activation, cascade/container elements, groups và method validation cần xét riêng. MVC 6.1+ MethodArgumentNotValidException/HandlerMethodValidationException khác parse/conversion và AOP Validated. Business pre-check không tự bảo vệ invariant lúc ghi.
- Lỗi/integration: advice có phạm vi MVC; ProblemDetail không lộ stack/secret. no-cache khác no-store; If-Match phải nối atomic version guard. CORS khác CSRF/auth, cookie flags có mục tiêu riêng. Retry/idempotency cần scope/state/persistence/recovery; timeout không chứng minh rollback. File/job có bounds/quyền/lifecycle; async/202 không tự durable.
- Kiểm tra nội dung/prompt và jsdom đạt: đủ bài, nguồn, ID an toàn; 48/24 filters, search, save/done giữ tiến độ môn cũ, scoped copy, toàn bộ 150 nút copy, fallback, không gọi mạng. 36 URL tham chiếu tải được lúc kiểm tra.
- Runtime: sáu snippet lấy trực tiếp từ nội dung compile/run trên JDK 21, Spring MVC 6.1.13, Hibernate Validator 8.0.1.Final/Jakarta Validation 3.0.2, Jackson 2.17.2. MockMvc xác nhận routing/JSON, DTO invalid không gọi use case, nested/container/null/groups, property-binding allowlist, ProblemDetail, 201/Location, 405/406/415, scalar method validation và conversion error khác đường. Harness dùng dependency cache local và fake use case, không phải backend được deploy.
- Giới hạn: chưa browser visual/CORS thực, SecurityFilterChain đầy đủ, server/network/proxy thật hoặc DB/concurrency/benchmark. Các case booking/member/CSV đều proposal; không xác nhận route/config/status production hay gọi AI trên website.

## Fresher riêng Web & API — 24/10/2026

- Thêm 12 bài / 24 khái niệm / 36 câu (24 theory, 12 scenario), không thêm môn hoặc case. Tổng mới: 139 bài / 327 khái niệm / 411 câu / 23 case / 78 câu dự án.
- Dễ đọc/đúng mức: bắt đầu API/client/server/request/response, rồi methods/status/media/JSON và MVC → binding/DTO → constraints/cascade → errors/response/service → quyền/CORS → test/debug. Mỗi khái niệm có định nghĩa, lý do, ba quy tắc, ví dụ và câu nói phỏng vấn. Fresher không bị yêu cầu distributed idempotency, cache precondition, durable job, tuning hoặc proxy/validator internals.
- Tính đúng: giữ safe/idempotent theo intended effect; REST không bằng JSON/CRUD; parse khác validation; NotNull/NotBlank/NotEmpty/Size khác điều kiện; Email không xác minh mailbox; Valid không tự cấm null/chạy trên new. Path/query/form khác JSON body; DTO không thay quyền; CORS không là API authorization; timeout không chứng minh chưa commit.
- UI: level filter chỉ hiện/áp khi chọn Web & API, phối hợp kind/search/saved và counts. Mỗi bài Web & API có nhãn level; Fresher dùng “Fresher cần nêu”/“Tự kiểm tra” và scope/copy prompt Fresher. Case dự án Middle bị ẩn khi chọn Fresher; về môn khác/Tất cả không chịu bộ lọc này. Nhớ mức Web & API khi quay lại, giữ ID/tiến độ cũ.
- Kiểm tra schema/prompt/DOM đạt, gồm level hợp lệ theo môn, 12/36 Fresh và 24/72 Middle, nguồn/ID an toàn, ARIA, kết hợp các filter, lưu ôn, scoped copy/fallback và toàn bộ 162 nút copy không gọi mạng. Unit prompt không chấp nhận Fresher cho môn khác hoặc bài Middle.
- Ba snippet Fresher lấy trực tiếp từ bài compile/run trên JDK 21/Spring MVC 6.1.13/Validator 8.0.1/Jackson 2.17.2: binding/default/JSON, constraint/null/range/length, 400/405/415, validation trước service, 201/Location/response DTO. Harness MockMvc dùng dependency cache local và fake use case; không deploy backend và không xác nhận security/DB production. Chưa browser visual.

## Đợt đối chất hai agent trên toàn bộ nội dung

- Baseline `9017057`: 139 bài, 327 khái niệm, 411 câu kiến thức, 23 case/78 câu dự án. Manifest và báo cáo theo từng môn/bài tại `audit/`; hai bên tự đọc rồi phản biện, không chỉ kiểm số lượng/schema.
- J-V1 confirmed: phát biểu tuyệt đối “không dùng instanceof List<String>” thiếu điều kiện Java 16+. Đã sửa concept rule và đáp án `java-type-erasure`, thêm JLS Expressions vào sources; từ Object/List<?> vẫn không kiểm kiểu từng phần tử bằng phép thử đó. Một số phép thu hẹp kiểu an toàn theo kiểu tĩnh được cho phép từ Java 16, không có nghĩa runtime kiểm từng phần tử.
- Hai agent chấp nhận bản sửa; cả hai và root có compiler evidence. Probe hợp lệ nhắm release17 compile/run true; cùng source nhắm release8 và probe Object → List<String> nhắm release17 bị từ chối đúng dự kiến. Đây là target compiler trên JDK21, không nhận đã chạy JVM8/JVM17.
- 188 URL nguồn duy nhất truy cập được; HTTP 200 không thay đối chiếu claim/version. Chạy lại harness Java, Spring/JPA, MVC Middle và Fresher đều đạt trong scope ghi ở `audit/RUNTIME-CHECKS.md`.
- Regression schema/prompt/UI đạt: giữ 139 lesson IDs/411 question IDs/23 case và progress keys, Fresher chỉ Web & API, đủ 162 nút copy/fallback, không có AI/network integration. So baseline xác nhận chỉ lesson `java-generics` và câu `java-type-erasure` thay nội dung, các case/nhãn/số liệu khác nguyên trạng.
- Không có kiểm chứng production mới; không chạy Kafka/Redis/Keycloak server hoặc MySQL production. Không nhận mọi claim đúng tuyệt đối chỉ từ việc chưa phát hiện lỗi. Kết luận theo từng môn và các finding còn mở (nếu có) ghi ở `audit/RESOLUTIONS.md`.
## Ví dụ Redis và popup chi tiết cơ chế — 25/10/2026

- Phản hồi người học: lý thuyết còn trừu tượng và thiếu diễn biến cụ thể. Bổ sung 13 walkthrough, phủ toàn bộ 13 bài Redis, không thêm bài/câu hoặc đổi ID. Ví dụ dùng xe42/member17/backend A/B; key/giá/thời hạn là dữ liệu minh họa, không gán vào cấu hình production.
- Dễ đọc: bài chính giữ tổng quan/lý do và nút “Chi tiết cơ chế”. Popup Redis chọn từng bước để thấy ứng dụng → lệnh → Redis xử lý → kết quả/bảng trạng thái; thuật ngữ được giải thích, có câu tự kiểm tra. Khái niệm/quy tắc/khung phỏng vấn cũ thu gọn trong popup. Các môn khác cũng chuyển chi tiết vào popup nhưng giữ nguyên kiến thức. Không tăng yêu cầu Fresher hoặc biến phần Redis thành tài liệu tuning chuyên sâu.
- Đúng bản chất: phân biệt bộ nhớ backend với server Redis; String JSON khác Hash; miss khác DB không tồn tại hoặc lỗi kết nối. TTL không chạy nghiệp vụ DB, SET thường bỏ TTL; atomic INCR không làm retry thành exactly-once. Cache-aside có cửa sổ stale, reload lock không bảo đảm booking invariant. EXEC không rollback lỗi runtime; WATCH có thể abort; Lua không gọi DB/HTTP thay ứng dụng. Lease hết hạn không dừng task, compare-delete không là fencing. Limiter giữ counter, ứng dụng chọn window và quyết định HTTP. Session lookup/logout không tự revoke mọi JWT. RDB/AOF/eviction khác TTL; replica lag/failover có cửa sổ mất ghi. Cluster định tuyến theo slot, hash tag có đánh đổi, CROSSSLOT xét slot. Pipeline giảm chờ mạng, SCAN không snapshot/COUNT không là số lượng chắc chắn. Stream pending/reclaim/ACK khác xóa entry và không tự idempotent tác dụng phụ.
- Đối chiếu nguồn Redis chính thức trong từng bài; bổ sung XAUTOCLAIM. Các lệnh dùng tính năng đã có ở Redis 6.2/7, không dựa vào tính năng mới 8.x. Các slot minh họa dùng CRC16/XMODEM: tag17=12304, tag18=511; fixture user1000=3443.
- Kiểm tra nội dung/prompt đạt; jsdom kiểm đủ 139 popup, mọi bước và bảng trạng thái của 13 walkthrough, tìm nội dung ẩn/mở đúng bước, copy toàn bộ ví dụ, không chèn HTML từ dữ liệu, Escape/Tab/đóng/focus/fallback và giữ progress. Regression cũ kiểm toàn bộ 162 nút copy, Web & API Fresher và các bộ lọc đạt. Không thêm AI/network vào trang.
- Giới hạn: walkthrough là dữ liệu trình bày tĩnh, không phải kết quả chạy Redis thật. Môi trường không có Redis server đang chạy; Docker daemon không sẵn sàng. Chưa kiểm tra trực quan trình duyệt thật, benchmark hay production. Phần mới chưa qua vòng đối chất hai agent; báo cáo audit trước đó vẫn là lịch sử baseline riêng.
