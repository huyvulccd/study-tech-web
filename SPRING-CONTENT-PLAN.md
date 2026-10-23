# Spring — Core, MVC, Boot, Transaction, JPA và SOLID

Đầu vào: bảy nhóm người học cung cấp ngày 24/10/2026. Thêm môn Spring riêng để Java tiếp tục là Java Core. Giữ giao diện note, lý thuyết trước câu hỏi, mức Middle/Middle+ và copy mục + prompt, không tích hợp AI.

## Dàn bài

1. IoC/DI và constructor/setter/field injection.
2. Đăng ký bean, component scan, @Bean, @Qualifier/@Primary.
3. Bean scope và prototype được singleton sử dụng.
4. Bean lifecycle, init/destroy và post-processors.
5. AOP, advice/pointcut, JDK/CGLIB proxy.
6. Self-invocation và ranh giới đi qua proxy.
7. Transaction boundary theo use case, service và tài nguyên DB/API.
8. Đủ bảy propagation, logical/physical transaction, REQUIRES_NEW/NESTED.
9. Đủ năm isolation, readOnly và điều kiện áp dụng.
10. Rollback rules, rollbackFor, caught exception và rollback-only.
11. @Async: executor, Future/lỗi và context.
12. @Cacheable: key, proxy và cập nhật sau commit.
13. Vòng đời request MVC, binding/conversion/validation và exception.
14. Filter/Interceptor, Spring Security và ranh giới authentication/authorization.
15. @SpringBootApplication và các phạm vi scan.
16. Auto-configuration, conditions và back-off/debug.
17. Entity lifecycle, persistence context, dirty checking, persist/merge.
18. LAZY/EAGER, N+1, EntityGraph/JOIN FETCH và pagination.
19. save/saveAndFlush, flush khác commit, strategy sinh ID.
20. saveAll/batch, flush/clear, bulk update và @Version.
21. SRP/OCP/LSP/ISP với quy tắc và ví dụ riêng.
22. DIP, IoC và DI — hướng phụ thuộc khác cách cấp dependency.

Mỗi bài: định nghĩa → vì sao tồn tại → khái niệm/quy tắc/ví dụ/câu nói mẫu → workflow/giới hạn → hai câu lý thuyết, một tình huống. Propagation/isolation có bảng đủ các value. Không yêu cầu thuộc code proxy, custom BeanPostProcessor/auto-configuration framework hoặc tuning Hibernate internals.

## Điểm phải diễn đạt đúng

- Prototype không đổi scope thành singleton; singleton giữ instance đã được cấp một lần. ObjectProvider/ObjectFactory/Provider hoặc @Lookup lấy mới theo lần gọi nếu scope thực sự là prototype; prototype cleanup do người dùng quản lý.
- Spring bean singleton theo bean definition/container, không phải một instance duy nhất cả JVM; không tự thread-safe.
- AOP proxy chặn lời gọi qua proxy, self-invocation bỏ advice của method trong. Nếu đã có transaction ngoài, B vẫn có thể chạy trong transaction đó, chỉ annotation riêng của B không được áp dụng qua proxy.
- JDK proxy theo interface và subclass proxy có giới hạn khác nhau; không nói mọi final method/interface implementation đều bị chặn giống nhau. Constructor/init không phải nơi kỳ vọng proxy advice đã hoạt động đầy đủ.
- Service là ranh giới transaction thường hợp lý, không phải Controller bị framework cấm. Giữ transaction ngắn; gọi network lâu có thể giữ connection/lock sau khi tài nguyên được lấy. Không hứa mọi transaction bắt đầu là đã lấy connection, hoặc rollback DB hoàn tác API ngoài.
- REQUIRES_NEW tách transaction và có thể cần connection bổ sung; NESTED thường cần savepoint/manager hỗ trợ, không tự là transaction độc lập của JPA.
- Default rollback thường là RuntimeException/Error khi chưa tùy chỉnh; checked exception/catch/rollback-only phải xét policy thực. Transaction không mặc định đi sang @Async/thread mới.
- Filter nằm ở Servlet chain, không đồng nghĩa nằm ngoài Spring Context. Security filter có thể là bean. Interceptor không là lớp security duy nhất; dùng Spring Security với method/object checks thích hợp. Filter cũng không tự chống mọi XSS.
- Auto-config xét classpath + beans + properties + environment; starter JPA không tự bảo đảm DataSource production có URL/driver/credentials đúng.
- EAGER không có nghĩa JOIN; LAZY không tự loại N+1. EntityGraph/JOIN FETCH cần đúng query, pagination và collection cardinality.
- save chọn persist/merge; managed dirty checking có thể không cần save. SQL có thể chạy trước commit do flush/query/IDENTITY. saveAndFlush flush persistence context chứ không commit, không chỉ là cách lấy ID; saveAll không mặc định là một batch SQL.
- DIP là chính sách cấp cao/chi tiết phụ thuộc abstraction với hướng dependency phù hợp; dùng @Autowired hoặc inject concrete class có DI chưa tự chứng minh DIP.

## Case

Ba case đề xuất dựa trên bối cảnh Car Sharing đã có: ranh giới hai transaction/hold với validation dài; tối ưu truy vấn member bằng DTO/fetch plan đo được; loyalty/outbox và side effect sau commit. Không xác nhận code Spring/JPA, query, propagation hoặc config production chưa cung cấp.

## Tiến độ

- [x] Đọc gợi ý, kiểm tra cấu trúc và đối chiếu tài liệu chính thức.
- [x] Viết 22 bài / 66 câu / 3 case đề xuất.
- [x] Rà dễ hiểu/đúng nghĩa/phạm vi, kiểm tra ví dụ và tương tác.
- [x] Phát hành GitHub Pages, xác nhận đúng bản và lưu thay đổi vào repo nguồn.

## Kết quả rà và kiểm tra

- 22 bài / 50 khái niệm / 66 câu kiến thức (44 lý thuyết, 22 tình huống); 3 case đề xuất / 9 câu dự án. Mỗi khái niệm có định nghĩa, lý do, ít nhất ba quy tắc, ví dụ và câu nói mẫu. Các câu có nền tảng/checklist Middle/khung nói/hỏi thêm Middle+.
- Đủ 7 propagation, 5 isolation trong bảng; SOLID có khái niệm riêng cho S/O/L/I và một bài sâu về D, phân biệt DIP/IoC/DI. Không học quá sâu thuật toán proxy/container/ORM.
- Tự duyệt đã sửa các khẳng định tuyệt đối: prototype không đổi scope, self-call vẫn có thể thấy transaction ngoài, Filter không ở ngoài Spring theo nghĩa cấm bean, Controller không bị cấm transaction, EAGER không đồng nghĩa JOIN, save không luôn hoãn SQL, flush không commit và ID không chứng minh row đã commit.
- Node/schema/prompt và jsdom đạt. Kiểm tra đủ bảng, theory-before-questions, filter/search/progress liên môn, prompt đúng scope, copy 103 bài/20 case/fallback, không gọi mạng.
- Bốn snippet công bố về constructor/provider/self-call/DIP được trích từ bài, thêm imports/bean config rồi biên dịch/chạy; snippet repository EntityGraph được kiểm tra biên dịch với entity/type bao minh họa, chưa chạy query/fetch plan đó.
- Runtime cục bộ: JDK 21, Spring 6.1.13, Spring Data JPA 3.3.4, Hibernate 6.5.3.Final, H2 2.2.224. Kiểm tra thật singleton/prototype/provider, proxy self-call có/không transaction ngoài, rollback mặc định/checked rule/rollback-only, REQUIRES_NEW độc lập, JDBC NESTED savepoint; JPA saveAndFlush còn rollback được, merge returned identity, dirty checking không save và bulk làm context stale/refresh.
- Phiên bản kiểm tra không phải phiên bản production. Nội dung đối chiếu Jakarta Persistence 3.1, Hibernate 6.6 và tài liệu Spring hiện hành có nêu giả định. Chưa kiểm tra trực quan browser, security/MVC/Boot full app hoặc benchmark/fetch plan production.
- GitHub Pages đã built commit `9a50d0263b6ffb5f4a6eb34dd3b9badb0320f85a`; trang chính nạp hai script Spring và các file live trả HTTP 200, nội dung khớp build local tại https://huyvulccd.github.io/study-tech-web/.
