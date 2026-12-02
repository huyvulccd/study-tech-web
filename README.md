# Sổ tay tự học phỏng vấn Backend

HTML, CSS và JavaScript thuần. Mở `index.html` trực tiếp, không cần build hoặc cài dependency để học. Giao diện một cột kiểu sổ tay, không sidebar và không ô ghi chú cá nhân.

## Nội dung hiện có

| Môn | Chủ đề kiến thức | Câu hỏi kiến thức | Case dự án | Câu hỏi dự án |
| --- | ---: | ---: | ---: | ---: |
| Kafka | 12 | 30 | 4 | 21 |
| Redis | 13 | 39 | 2 | 6 |
| Database | 13 | 39 | 3 | 9 |
| Java Core | 20 | 60 | 3 | 9 |
| Spring | 22 | 66 | 3 | 9 |
| Web & API | 36 | 108 | 3 | 9 |
| Keycloak | 13 | 39 | 2 | 6 |
| Design pattern | 10 | 30 | 3 | 9 |
| Hạ tầng & Microservice | 6 | 18 | 1 | 3 |
| Tổng | 145 | 429 | 24 | 81 |

Java Core đã có đủ các nhóm OOP, Collections, concurrency, Java 8+/Stream/Optional và memory/GC; bổ sung generics, equality, exception/resource để giải thích cơ chế liền mạch. GC là bài cuối để học sau. Design pattern tập trung DB/Kafka/Redis, chưa thêm GoF. Keycloak đi từ OAuth2/OIDC → mô hình realm/client/user/role → token/quyền → Spring Security; hai case Keycloak và ba case Java là đề xuất, chưa xác nhận chi tiết triển khai.

Hạ tầng & Microservice (đang làm dần) đã có Docker image/multi-stage, Docker Compose, Kubernetes cơ bản, vận hành K8s (rolling update, probe, resource/JVM, HPA, graceful shutdown), load balancer L4/L7 và API Gateway/service discovery, kèm một case đề xuất deploy lên K8s. Observability, lưu file/CDN và gRPC (P4–P5) chưa viết; môn này tạm được phép dưới 10 nhóm trong test.

Spring là môn riêng, gồm IoC/DI, bean, AOP/proxy, transaction, MVC, Boot, Data JPA/Hibernate và SOLID (DIP có bài riêng). Có bảng đủ 7 propagation và 5 isolation. Ba case Spring là đề xuất dựa trên bối cảnh booking/member/loyalty, không xác nhận annotation/mapping/config production.

Web & API là môn riêng: HTTP/REST, methods/status/headers nối với Controller, binding, DTO, validation, lỗi và response trong Spring MVC. Có nested/container/groups/method validation, business invariant, pagination, idempotency, cache/preconditions, quyền, CORS/CSRF, timeout, file và job API, OpenAPI/testing. Ba case booking/member/CSV là đề xuất, chưa xác nhận contract production.

Riêng Web & API có thêm lộ trình Fresher: 12 bài / 24 khái niệm / 36 câu (24 lý thuyết, 12 tình huống); phần Middle/Middle+ vẫn là 24 bài / 72 câu. Fresher học định nghĩa, lý do, quy tắc và endpoint cơ bản; đáp án dùng mục “Fresher cần nêu”, phần tự kiểm tra và prompt Fresher. Chưa yêu cầu thiết kế phân tán/tuning.

Mỗi chủ đề đóng mặc định. Bên trong giữ tổng quan và lý do tồn tại ngắn gọn trước câu hỏi. Nút **Chi tiết cơ chế** mở popup chứa khái niệm với định nghĩa/quy tắc/ví dụ/câu trả lời mẫu, luồng xử lý, giới hạn và bảng lựa chọn. Tổng cộng 348 khái niệm; phần pattern có 10 bảng so sánh.

Redis có 13 ví dụ theo từng bước, dùng chung bối cảnh hệ thống thuê xe. Trong popup, chọn bước để xem ứng dụng làm gì → lệnh Redis → Redis xử lý → kết quả và bảng trạng thái dữ liệu. Quy tắc/khái niệm tham khảo thu gọn bên dưới. Ví dụ là diễn biến minh họa có sẵn, không chạy Redis hoặc xác nhận cấu hình production.

Câu hỏi có nhãn lý thuyết hoặc xử lý tình huống, đáp án ngắn, nền tảng có giải thích, ý Middle cần nêu, khung nói và câu hỏi thêm Middle+. Không yêu cầu học mọi tuning nội bộ ở mức Middle. Nguồn chính thức nằm cạnh từng phần; MySQL 8.4/InnoDB là bối cảnh học rõ ràng, không xác nhận phiên bản production.

## Tương tác

- Chọn môn, lọc loại câu hỏi và câu đã lưu. “Tất cả” gộp các môn có nội dung, ghi rõ môn ở từng chủ đề.
- Chỉ khi chọn Web & API mới có bộ lọc với ba lựa chọn: “Tất cả mức”, “Fresher”, “Middle / Middle+”. Mức đã chọn được giữ khi quay lại môn này nhưng không áp vào môn khác/Tất cả môn. Fresher ẩn case dự án Middle; số đếm, khung ôn và bộ lọc khác phối hợp theo mức.
- Tìm trong lý thuyết, quy tắc, ví dụ, đáp án, câu hỏi sâu, bảng lựa chọn và case dự án.
- “Chi tiết cơ chế” có ở mọi bài. Với Redis, tìm kiếm bao gồm cả lệnh/trạng thái trong ví dụ; mở popup tự chọn bước khớp từ khóa. Đóng bằng nút Đóng hoặc Escape, trả focus về nút mở; bước đã chọn được nhớ trong phiên trang.
- Đánh dấu đã ôn hoặc lưu câu hỏi kiến thức bằng localStorage `devprep-template`. ID Kafka cũ được giữ; thêm môn không xóa tiến độ cũ hợp lệ.
- Case dự án có 4 phần: người dùng → bài toán → tổng quan → chi tiết kỹ thuật thu gọn; thêm khung nói và hỏi đáp riêng.
- Tìm kiếm mở case và phần chi tiết khớp từ khóa; xóa từ khóa khôi phục trạng thái mở trước đó. Bộ lọc lý thuyết/chỉ câu đã lưu ẩn case dự án vì case chưa có lưu/đánh dấu riêng.

localStorage chưa đồng bộ qua thiết bị; cách lưu khi mở file trực tiếp tùy trình duyệt. Không có backend hay tài khoản.

## Cấu trúc để phát triển tiếp

- `content/study-content.js`: chuẩn hóa dữ liệu qua `studyConcept`, `studyQuestion`, `defineStudySubject`; không sinh nội dung tự động.
- `content/kafka.js`, `content/kafka-lessons.js`, `content/kafka-project.js`: nội dung Kafka đã có.
- `content/redis.js`, `content/database.js`, `content/java.js`, `content/spring.js`, `content/web-api.js`, `content/keycloak.js`, `content/patterns.js`: mỗi file khai báo chapter gồm `lesson` và `questions`. Group ID được thêm prefix để không trùng giữa môn.
- `content/redis-project.js`, `content/database-project.js`, `content/java-project.js`, `content/spring-project.js`, `content/web-api-project.js`, `content/keycloak-project.js`, `content/patterns-project.js`: case dự án tương ứng.
- `content/redis-walkthroughs.js`: bổ sung `walkthrough` vào 13 bài Redis sau khi nạp `redis.js`, trước registry `app.js`; mỗi ví dụ có bối cảnh, thuật ngữ, các bước/app/lệnh/Redis/kết quả/trạng thái, kết luận, tự kiểm tra và nguồn. Search và prompt copy toàn bộ ví dụ, không chỉ bước đang xem.
- `content/web-api-fresher.js`: nội dung Fresher riêng, dùng ID webapi-fresher để giữ tiến độ tách khỏi bài Middle; app registry gộp cùng môn Web & API.
- `app.js`: danh sách môn và registry dùng chung. `notes.js`: render, tìm kiếm, bộ lọc và tiến độ.
- `index.html`: thứ tự nạp script bằng `defer`. `styles.css`: giao diện responsive, bảng lựa chọn và phần dự án.
- `CONTENT-PLAN.md`: phạm vi, tiêu chí tự duyệt và tiến độ. `CONTENT-REVIEW.md`: ghi nhận rà nội dung.
- `KEYCLOAK-CONTENT-PLAN.md`: dàn bài, tiêu chí và rà nội dung Keycloak theo gợi ý người học.
- `JAVA-CONTENT-PLAN.md`: dàn bài Java Core, các nhận định cần điều kiện và tự duyệt.
- `SPRING-CONTENT-PLAN.md`: dàn bài Spring, các nhận định cần sửa điều kiện, ví dụ và kiểm chứng.
- `WEB-API-CONTENT-PLAN.md`: lộ trình HTTP/REST nối Controller/Validation, phạm vi và tự duyệt.
- `WEB-API-FRESHER-PLAN.md`: phạm vi Fresher, bộ lọc riêng môn và kiểm chứng.

Để thêm môn, khai báo subject, thêm vào `studySubjects`, nạp script trước `app.js`. Mỗi lesson có `overview`, `problem`, `solution`, `concepts`, `workflow`, `tradeoffs`, `sources`; có thể thêm `example` và `comparison`. Concept có định nghĩa, lý do, quy tắc, ví dụ và câu nói phỏng vấn. Question có ID duy nhất, loại, đáp án/ngữ cảnh, ý Middle, hỏi sâu, khung nói và nguồn. Không dùng lại ID giữa môn hoặc case.

Case dùng `status: actual|proposal` để tách việc đã mô tả triển khai với phương án mở rộng. Các số quy mô tài khoản (hàng trăm nghìn user đăng ký), 100.000 member/kỳ, 400.000 lượt ghi DB, 20 member/message giữ đúng ý nghĩa; không suy thành RPS, config hoặc SLA. Không gán tối ưu search/CSV cho Redis/Kafka khi mô tả không nói vậy.

## Quy chuẩn nội dung

Giải thích thuật ngữ trước ví dụ, mỗi ý tập trung một quyết định. Dùng `message`, không dùng “bản tin”. Với Kafka, câu “một partition chỉ có 1 consumer lắng nghe” phải giới hạn trong cùng consumer group thông thường và hiểu là consumer chủ động poll. Với Redis phải phân biệt TTL/eviction, atomic/rollback/durability, lease/quyền ghi. Với DB phải tách snapshot/locking read, local transaction/API ngoài, index được dùng/index hiệu quả.

Không hứa exactly-once cho DB/API, Redis lock tuyệt đối, TTL là scheduler chính xác, replica nhất quán tức thì hoặc Saga là rollback ACID. Khi thiếu schema/config thật, dùng nhãn minh họa hoặc cần xác nhận. Tài liệu `latest` giải thích cơ chế, không chứng minh dự án đã nâng phiên bản tương ứng.

Keycloak: access/ID/refresh token khác mục đích; decode JWT khác validate; issuer không thay audience; role phải ánh xạ thành authority Spring và không thay ownership. Logout/đổi role không tự vô hiệu mọi JWT đã phát. SSO dùng phiên xác thực, mỗi client vẫn có flow/token riêng. Ví dụ Spring dùng Resource Server hiện đại, phân biệt API Bearer với web cookie khi xét CSRF; chưa yêu cầu SPI/SAML/cluster ở Middle.

Java: phân biệt slot reference và object khi nói locality; HashMap treeify có điều kiện capacity; ConcurrentHashMap hiện đại khác Segment cũ và không tự atomic cả chuỗi lệnh. volatile theo JMM không phải cam kết đọc RAM vật lý; atomic field không thay transaction. Fixed pool có queue không giới hạn, virtual threads vẫn cần ngân sách downstream. Stream/parallel phải đo theo workload; unmodifiable khác immutable sâu. Primitive/reference không tự quyết định vùng nhớ; heap leak khác resource leak. Nền tảng Java 8+, API mới có ghi phiên bản, nội bộ minh họa theo OpenJDK 21.

Spring: scope không tự đổi do direct injection; self-invocation bỏ advice riêng nhưng không xóa transaction ngoài. Filter có thể là Spring bean và Interceptor không thay security chain. Service là boundary thường hợp lý, không là luật cấm Controller. Propagation/isolation/rollback phụ thuộc context/manager; async không tự truyền transaction cha. save/flush/commit khác nhau, ID generation có thể làm SQL sớm; EAGER không bắt buộc JOIN, LAZY không tự hết N+1; DIP khác IoC và DI. Mô hình học imperative Servlet/JPA proxy, không áp nguyên trạng cho reactive/weaving.

Web & API: REST không đồng nghĩa JSON/CRUD; idempotent nói intended effects, không hứa response giống nhau. Valid không là NotNull; nhóm constraint, cascade và đường thực thi phải rõ. MVC 6.1+ built-in method validation khác AOP Validated; parse/argument/method/business errors không gộp thành một exception. InitBinder không tự bảo vệ Jackson body. Advice không bắt mọi security/filter error; CORS không là authorization/CSRF. ETag/If-Match cần atomic version write; timeout/202/async không tự rollback hoặc bảo đảm job bền. Ví dụ theo Java 17+/Spring 6.1+, không áp nguyên trạng cho WebFlux.

## Sao chép mục học và prompt debate

Ở mỗi bài lý thuyết và case dự án có nút **Copy mục + prompt debate**, kèm lựa chọn Middle/Middle+. Bấm một lần để sao chép mục đang chọn cùng prompt, rồi dán vào công cụ AI bất kỳ. Website không tích hợp hoặc gọi AI, không yêu cầu tài khoản AI, API key, Gemini CLI hay tải model.

Bài Fresher Web & API có mức debate Fresher, scope và chỉ dẫn tương ứng, không dùng rubric/đáp án “Middle cần nêu”. Các bài/case còn lại giữ Middle/Middle+.

Bản sao gồm lý thuyết, lý do tồn tại, quy tắc, ví dụ, giới hạn, câu hỏi/đáp án tham chiếu và nguồn. Case dự án giữ bối cảnh, kỹ thuật và phân biệt đã triển khai với phương án đề xuất. Không gộp nội dung của những mục khác.

Prompt yêu cầu trao đổi bằng tiếng Việt, hỏi một câu rồi chờ trả lời, phản biện dựa trên cơ chế/điều kiện và tự hỏi thêm đến khi người học muốn dừng. Câu hỏi có sẵn chỉ là gợi ý, không giới hạn số câu. Khi được yêu cầu chấm hoặc kết thúc: đúng bản chất 40%, đủ ý 25%, lập luận 20%, rõ/gọn 15%; nêu phần cần cải thiện và câu trả lời tốt hơn. Không cần JSON hay đưa kết quả về website.

Nếu trình duyệt không cho ghi clipboard, web mở khung có toàn bộ prompt được chọn để người học nhấn Ctrl+C/Cmd+C. `debate.js` tạo prompt và xử lý clipboard; nội dung được đưa vào textarea bằng `value`, không thực thi HTML. Dữ liệu ôn tập đã lưu trước đây vẫn ở trình duyệt.

## Hosting

Web chạy tại `https://huyvulccd.github.io/study-tech-web/`. Từ 30/11/2026 chỉ còn một repo public `huyvulccd/study-tech-web` chứa cả mã nguồn, tài liệu và bộ ôn phỏng vấn (`interview-java-spring/`); người dùng đã đồng ý công khai toàn bộ. Repo cũ chỉ chứa file build được đổi tên thành `study-tech-web-old` và lưu trữ (archive).

Mỗi lần push lên `main`, workflow `.github/workflows/static.yml` chạy `verify-content`/`verify-debate`, build `dist/` bằng `scripts/prepare-static.cjs` rồi deploy GitHub Pages qua GitHub Actions. Website chỉ gồm allowlist file trong `dist/` (`index.html`, CSS, JS, `content/*.js`); tài liệu `.md`, tests và audit xem trực tiếp trên GitHub. Kiểm tra trạng thái workflow và HTTP trước khi báo deploy xong. `.openai/hosting.json` chỉ là tham chiếu Site cũ, không dùng trong quy trình deploy.

Tiến độ học lưu theo origin trình duyệt, chưa đồng bộ qua thiết bị. Chuyển URL không tự chuyển dữ liệu localStorage cũ.

## Kiểm tra

- `node tests/verify-content.cjs`: cấu trúc, ID và nguồn của 139 bài/411 câu hỏi/23 case, đủ bảng propagation/isolation; Fresher chỉ thuộc Web & API.
- `node tests/verify-debate.cjs`: prompt, level, chỉ dẫn hỏi liên tục và không có tích hợp AI/network trong script được nạp.
- `node tests/verify-debate-ui.cjs <đường-dẫn-jsdom>`: sao chép 139 bài và 23 case, mức học, nhãn dự án, xác nhận, fallback và không gọi mạng; lọc Fresher riêng Web & API kết hợp loại/search/saved, scope/copy/hướng dẫn/tiến độ và không rò điều kiện sang môn khác. Giữ hồi quy Spring/Java/Keycloak.
- `node tests/verify-mechanism-ui.cjs <đường-dẫn-jsdom>`: 139 popup, toàn bộ bước/trạng thái của 13 ví dụ Redis, tìm trong nội dung ẩn, copy đủ ví dụ, escape HTML, Escape/Tab/đóng/focus/fallback và giữ tiến độ.

Đã kiểm tra regression bộ lọc, tìm kiếm và lưu/khôi phục dữ liệu ôn tập bằng jsdom. Chưa kiểm tra trực quan trong trình duyệt thật của môi trường này.

## Đối chất nội dung bằng hai agent

Đợt rà toàn bộ từ baseline `9017057` được ghi tại `audit/AUDIT-PLAN.md`; manifest liệt kê 139 bài/411 câu kiến thức và 23 case/78 câu dự án. Hai bên đọc độc lập, phản biện và ghi điều kiện kiểm tra theo từng bài tại `audit/challenger/` và `audit/verifier/`.

`audit/RESOLUTIONS.md` ghi các lỗi được xác nhận và bản sửa; `audit/RUNTIME-CHECKS.md` ghi phạm vi kiểm chứng thực thi và giới hạn. Lỗi J-V1 về instanceof generic đã được sửa ở bài/đáp án Java, có nguồn JLS và compiler probes. Không suy review tài liệu thành xác nhận cấu hình production.

- `node scripts/audit-inventory.cjs`: tạo manifest cho một baseline mới trước khi bắt đầu audit; không dùng để ghi đè lịch sử baseline đang review.
- `node scripts/verify-audit.cjs`: so hai bộ coverage với manifest và yêu cầu từng bài có hàng phản kiểm trong report. Nó kiểm khai báo coverage, không chứng minh tự động mọi claim đều đúng.

Các báo cáo/probes nằm trong repo (public), không được đưa vào bản build website.
