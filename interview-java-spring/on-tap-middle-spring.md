# Ôn phỏng vấn middle: REST, Spring Transaction, JPA

| | |
|---|---|
| **Buổi ôn** | 29/11/2026 — 6 câu, hỏi đáp như phỏng vấn thật |
| **Mốc kỹ thuật** | Spring Boot 3.x, Spring Framework 6.x, Hibernate ORM 6.x. Điểm nào phụ thuộc phiên bản đều ghi rõ |
| **Đối soát** | Mọi phát biểu kỹ thuật đã đối chiếu với RFC, tài liệu hoặc mã nguồn chính thức ngày 29/11/2026. Xem [Phụ lục B](#phụ-lục-b-nhật-ký-đối-soát) |
| **Tiến độ, câu đang dở** | [tien-do-on-tap.md](./tien-do-on-tap.md) |
| **Bộ cho mentee** | [32 câu intern/fresher](./restful-api-web-mvc-intern-fresher.md). Liên hệ giữa hai bộ: [Phụ lục C](#phụ-lục-c-liên-hệ-với-bộ-fresher) |

## Cách dùng file

1. Mở [Đề tự luyện](#đề-tự-luyện). Tự trả lời từng câu thành tiếng trong 60–120 giây, **chưa xem đáp án**.
2. Đối chiếu với bảng **Fresher đạt / Middle đạt** của câu đó để tự chấm.
3. Đọc phần đáp án theo cấu trúc của loại kiến thức tương ứng.

### Bốn loại kiến thức

Mỗi loại được interviewer hỏi để kiểm tra một năng lực khác nhau, nên đáp án được trình bày theo cấu trúc khác nhau.

| Loại | Interviewer kiểm tra gì | Cấu trúc đáp án |
|---|---|---|
| **Khái niệm** | Định nghĩa chính xác, phân biệt các khái niệm gần nhau | Định nghĩa → Hiểu sai thường gặp → Ví dụ phân biệt → Hỏi nối tiếp |
| **Cơ chế** | Hiểu framework chạy bên trong, đoán đúng kết quả của code | Đề code → Dự đoán sai thường gặp → Diễn biến từng bước → Kết quả thực tế → Cách sửa → Biến thể |
| **Thiết kế** | Hỏi lại dữ kiện, chọn giải pháp theo ngữ cảnh, nói được đánh đổi | Tình huống → Câu hỏi làm rõ → Phân tích theo giả định → Ma trận lựa chọn → Bẫy triển khai |
| **Hiệu năng** | Nhận ra triệu chứng, đo được, sửa đúng chỗ | Triệu chứng → Nguyên nhân → Cách phát hiện → Cách sửa → Bẫy → Checklist |

### Nhãn cấp độ

| Nhãn | Ý nghĩa |
|---|---|
| **Nền tảng** | Fresher phải trả lời được. Middle vẫn bị hỏi để kiểm tra nền; trả lời sai ở đây mất điểm nặng hơn câu khó |
| **Middle** | Câu dùng để phân loại middle với fresher |
| **Đọc thêm** | Ít khi bị hỏi; đưa vào phụ lục |

## Tổng hợp

| # | Câu | Loại | Cấp độ | Kết quả 29/11 | Chỗ cần ôn |
|---|---|---|---|---|---|
| 1 | REST, RESTful, JSON | Khái niệm | Nền tảng | Mơ hồ | REST là kiến trúc; JSON chỉ là định dạng; HTTP không có method UPDATE |
| 2 | Safe và idempotent | Khái niệm | Nền tảng | Nhầm khái niệm | Idempotent là **tính chất**; idempotency key là **cơ chế** |
| 3 | Hai người cùng sửa một bản ghi | Thiết kế | Middle | Nắm cơ chế, thiếu tiêu chí chọn | Hỏi lại dữ kiện; khi nào dùng loại lock nào |
| 4 | Self-invocation, checked exception | Cơ chế | Middle | Hổng self-invocation; rollback ✅ | Spring AOP proxy |
| 5 | `REQUIRED` và rollback-only | Cơ chế + Thiết kế | Middle | Hổng cơ chế; thiết kế tốt | `UnexpectedRollbackException`, `REQUIRES_NEW` |
| 6 | N+1 query | Hiệu năng | Middle | Nhận diện ✅; cách sửa còn hổng | Batch fetch, bẫy phân trang |
| 7 | Tắt open-in-view, `LazyInitializationException` | Cơ chế | Middle | Chưa biết → đã học; câu kiểm tra ✅ | Code `@EntityGraph`, `default_batch_fetch_size` |
| 8 | JDK proxy và CGLIB, inject theo class | Cơ chế | Middle | Ý 1 ✅; ý 2 chưa biết; ý 3 đúng kết luận, thiếu lý do | Kiểu của JDK proxy; lỗi lúc khởi động; vì sao CGLIB không cứu self-invocation |
| 9 | Race condition, volatile, lock nhiều instance | Cơ chế + Thiết kế | Middle | Ý 1, 3 ✅; chưa biết đánh đổi synchronized/Atomic; nhầm “nhiều shard → distributed lock” | Bẫy check-then-act với Atomic; khi nào cần distributed lock |

**Thói quen cần sửa:** kết câu bằng “tùy tính năng”. Câu đó chỉ được điểm khi đi kèm tiêu chí: “A khi X, B khi Y”.

## Đề tự luyện

1. REST là gì? API trả JSON có tự động là RESTful không? REST khác RESTful thế nào? Endpoint `POST /api/updateProductPrice` sai ở đâu?
2. Safe và idempotent khác nhau thế nào? Method nào safe, method nào idempotent? DELETE lần 2 trả 404 thì còn idempotent không? Cho ví dụ PATCH không idempotent.
3. Hai người cùng mở trang sửa sản phẩm 42: A sửa giá, B sửa tên, cùng bấm Lưu gần như một lúc. Chuyện gì có thể xảy ra, xử lý thế nào trong Spring Boot + JPA?
4. `placeOrder()` (không `@Transactional`) gọi `this.saveOrder()` (có `@Transactional`), bên trong ném `IOException`. Transaction có được tạo không? Nếu có thì có rollback không?
5. `placeOrder()` (`@Transactional`) gọi `paymentService.charge()` (bean khác, `REQUIRED`) trong `try/catch`; `charge()` ném `RuntimeException`. Đơn hàng có được lưu không? Muốn lỗi thanh toán không làm mất đơn thì sửa thế nào?
6. `GET /orders` trả 50 đơn kèm `items`, log có 51 câu SQL. Vấn đề gì? Sửa thế nào, đánh đổi gì, đặc biệt khi có phân trang?
7. Tắt `spring.jpa.open-in-view`, API trả thẳng entity `Order` (có `items` LAZY) bị `LazyInitializationException`. Lỗi ở tầng nào, vì sao trước đây không lỗi? Sửa thế nào, vì sao không đổi sang EAGER?
8. Spring Boot 3 mặc định: `PaymentServiceImpl implements PaymentService` có `@Transactional`, controller inject theo class `PaymentServiceImpl`. Proxy loại gì, vì sao chạy? Đặt `spring.aop.proxy-target-class=false` thì sao? `retry()` gọi `this.charge()` có transaction không, đổi loại proxy có khác không?
9. `TicketService` singleton giữ `int remaining = 100` và `volatile boolean soldOut`; 200 request đặt vé cùng lúc. Lỗi gì, volatile giúp gì? Sửa trong một JVM (2 cách, đánh đổi)? 3 instance, số vé ở DB thì sửa thế nào, chỉ `@Transactional` có đủ không?

---

## Phần A. HTTP và REST

### Câu 1. REST, RESTful và JSON

`Khái niệm` · `Nền tảng`

> REST là gì? API trả JSON có tự động là RESTful không? REST khác RESTful thế nào?
> Nối tiếp: `POST /api/updateProductPrice` với body `{"id": 42, "price": 600000}` sai ở đâu, sửa thế nào?

#### Định nghĩa

- **REST** (Representational State Transfer) là một **phong cách kiến trúc** cho hệ phân tán, do Roy Fielding định nghĩa năm 2000. Gồm các ràng buộc: client–server, stateless, cacheable, uniform interface, layered system, code-on-demand (tùy chọn).
- **RESTful** là tính từ, chỉ một API tuân theo các ràng buộc đó. Trong ngành, “REST API” và “RESTful API” gần như dùng lẫn nhau.
- **JSON** chỉ là một **biểu diễn** (representation) của tài nguyên. Cùng một tài nguyên có thể có biểu diễn JSON, XML…

#### Hiểu sai thường gặp

| Hiểu sai | Đúng |
|---|---|
| REST là chuẩn hoặc giao thức | Phong cách kiến trúc; không có đặc tả bắt buộc như HTTP |
| API trả JSON là RESTful | JSON chưa đủ. Phải đặt URI theo tài nguyên, dùng đúng ngữ nghĩa method… |
| API trả JSON thì không RESTful | REST không quy định định dạng dữ liệu |
| Cập nhật thì dùng method UPDATE | HTTP **không có method UPDATE**. Thay thế toàn bộ dùng `PUT`, sửa một phần dùng `PATCH` |
| Dùng POST vì HTML không hỗ trợ PUT | Chỉ đúng với `<form>` HTML. REST API được gọi bằng `fetch`, `axios`, app mobile, service khác; các client này gửi được mọi method |

#### Ví dụ phân biệt

Cả hai cột đều trả JSON:

| Không RESTful | RESTful | Lỗi ở cột trái |
|---|---|---|
| `GET /getProductById?id=42` | `GET /api/products/42` | Động từ trong URI |
| `GET /deleteProduct?id=42` | `DELETE /api/products/42` | Dùng GET (safe) để xóa |
| `POST /api/updateProductPrice` | `PATCH /api/products/42` `{"price":600000}` | Động từ trong URI; sai method |
| `POST /api` `{"action":"getProduct"}` | `GET /api/products/42` | Một endpoint cho mọi thao tác (kiểu RPC) |

#### Hỏi nối tiếp

1. **Đổi giá cần lưu lịch sử, duyệt, audit thì thiết kế sao?**
   Mô hình hóa thành tài nguyên riêng: `POST /api/products/42/price-changes`. Vẫn RESTful, vì ta đang **tạo** một bản ghi thay đổi giá.
2. **Khi nào dùng POST thay PUT/PATCH là đánh đổi hợp lý?**
   - Web MVC render HTML: form chỉ gửi GET/POST. Spring có `HiddenHttpMethodFilter` đọc field ẩn `_method` để chuyển POST thành PUT, DELETE hoặc PATCH.
   - Proxy hoặc firewall cũ chặn PUT/DELETE: gửi POST kèm header `X-HTTP-Method-Override`. Đây là quy ước, không phải chuẩn, nên server phải tự hỗ trợ.
   - Lệnh nghiệp vụ không phải sửa field: `POST /orders/10/cancellation`.
3. **API ở dự án của bạn có RESTful hoàn toàn không?**
   Trả lời thật: phần lớn API thực tế dùng tài nguyên + method + status code đúng, nhưng không có hypermedia (HATEOAS), nên chưa đạt REST theo định nghĩa chặt của Fielding. Xem [Phụ lục A](#phụ-lục-a-đọc-thêm-richardson-maturity-model).

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| REST là kiến trúc, JSON là định dạng; URI là danh từ, method thể hiện hành động; sửa được `updateProductPrice` thành `PATCH` | Nói được ràng buộc nào hay bị vi phạm trong thực tế (session phía server làm mất tính stateless); biết khi nào lệch chuẩn là hợp lý và cách xử lý (`_method`, header override); tự đánh giá thẳng thắn API của dự án mình |

#### Trả lời mẫu

> “REST là phong cách kiến trúc, không phải giao thức hay thư viện. Tài nguyên được nhận diện bằng URI, thao tác bằng ngữ nghĩa HTTP method, kèm các ràng buộc như stateless và cache. RESTful là tính từ chỉ API tuân theo các ràng buộc đó. JSON chỉ là định dạng biểu diễn, nên trả JSON chưa đủ để là RESTful: `POST /updateProductPrice` trả JSON nhưng có động từ trong URI và sai method; tôi sửa thành `PATCH /products/42`.”

#### Lần trả lời 29/11

> “REST là quy chuẩn thiết kế API, gồm HTTP method và resource; API trả JSON thì không được coi là RESTful.” Nối tiếp: “update thì phải dùng update… công ty thường dùng POST vì HTML không hỗ trợ.”

Chỗ hổng: nhầm REST là chuẩn; kết luận ngược về JSON; nói có method UPDATE; lý do HTML không áp dụng cho REST API.

**Nguồn:** [Fielding, luận án chương 5](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm) · [Spring `HiddenHttpMethodFilter`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/web/filter/HiddenHttpMethodFilter.html)

---

### Câu 2. Safe và idempotent

`Khái niệm` · `Nền tảng`

> Safe và idempotent khác nhau thế nào? Trong GET, POST, PUT, PATCH, DELETE, method nào safe, method nào idempotent?
> Nối tiếp: DELETE lần 1 trả 204, lần 2 trả 404 thì còn idempotent không? PATCH không idempotent khi nào?

#### Định nghĩa (theo RFC 9110)

- **Safe** (§9.2.1): ngữ nghĩa về cơ bản là chỉ đọc; *“the client does not request, and does not expect, any state change on the origin server”*. Gồm **GET, HEAD, OPTIONS, TRACE**.
- **Idempotent** (§9.2.2): tác động dự kiến lên server của nhiều request giống hệt nhau bằng tác động của một request. Gồm **PUT, DELETE** và các method safe.
- Safe ⇒ idempotent. Chiều ngược lại không đúng.

#### Hiểu sai thường gặp

| Hiểu sai | Đúng |
|---|---|
| Idempotent là cơ chế chống trùng khi gửi lại | Idempotent là **tính chất ngữ nghĩa** của method. **Idempotency key** mới là **cơ chế** bạn tự xây để POST có được tính chất đó |
| Idempotent nghĩa là response giống nhau | Xét **tác động lên server**. RFC ghi rõ khi retry *“the response might differ”* |
| GET có ghi log thì không còn safe | Vẫn safe: client không yêu cầu hành vi phụ đó |
| PUT idempotent nên không lo cập nhật đồng thời | Idempotent chỉ nói về **cùng một request lặp lại**. Hai request khác nhau vẫn đè nhau (→ Câu 3) |
| PATCH luôn idempotent, hoặc không bao giờ idempotent | Tùy nội dung patch |

#### Bảng method

| Method | Safe | Idempotent | Ví dụ |
|---|---|---|---|
| GET, HEAD, OPTIONS, TRACE | ✅ | ✅ | Đọc sản phẩm 42 |
| PUT | ❌ | ✅ | Gán sản phẩm 42 = `{name, price}`; gọi 3 lần kết quả như 1 lần |
| DELETE | ❌ | ✅ | Xóa 42; gọi 3 lần thì 42 vẫn là “đã xóa” |
| POST | ❌ | ❌ | Tạo đơn; gọi 3 lần ra 3 đơn |
| PATCH | ❌ | Không đảm bảo | `{"price": 600000}` idempotent; `{"stockDelta": 5}` thì không |

#### Vì sao quan trọng trong thực tế

- **Safe, vì có máy tự gọi GET:** RFC 9110 lấy ví dụ `page?do=delete` và yêu cầu chủ tài nguyên phải chặn hành động không an toàn khi bị gọi bằng method safe. Nếu không, các tiến trình tự động (kiểm tra link, pre-fetch, crawler…) gọi GET sẽ gây tác dụng phụ. `GET /orders/10/cancel` có thể bị bot hủy đơn.
- **Idempotent, vì quyết định chuyện retry:** khi kết nối đóng trước khi nhận response, client không biết server đã xử lý chưa. RFC cho phép retry request idempotent. Client **không nên** tự retry request không idempotent, còn proxy thì **MUST NOT**. POST tạo đơn mà tự retry có thể ra 2 đơn.

#### Hỏi nối tiếp

1. **DELETE lần 1 trả 204, lần 2 trả 404?** Vẫn idempotent. Sau 1 hay 2 lần, sản phẩm 42 đều đã bị xóa; response khác nhau không ảnh hưởng.
2. **PATCH không idempotent khi nào?** Khi patch là thay đổi tương đối (`stockDelta: +5`, thêm phần tử vào mảng). RFC 5789 ghi PATCH *“neither safe nor idempotent”* và gợi ý dùng **conditional request** (ví dụ `If-Match`) để tránh hai PATCH áp lên cùng một trạng thái.
3. **Làm POST tạo đơn retry an toàn thế nào?** Client gửi `Idempotency-Key` (UUID cho một ý định tạo đơn). Server có unique constraint trên key; key trùng thì trả lại kết quả cũ. Ghi key và đơn hàng trong **cùng transaction**, để server crash giữa chừng không dẫn đến tạo trùng. Bộ fresher, câu 30 có phân tích chi tiết.
4. **Retry tự động nằm ở đâu trong hệ thống của bạn?** HTTP client, Feign/Resilience4j, API gateway, service mesh. Phải kiểm tra cấu hình xem có retry POST không.

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Định nghĩa đúng hai khái niệm; bảng method; DELETE trả 404 vẫn idempotent | Liên hệ được với retry ở client, gateway, proxy; thiết kế idempotency key xử lý race và crash; tách bạch idempotent với cập nhật đồng thời |

#### Trả lời mẫu

> “Safe là method chỉ đọc như GET, HEAD: client không yêu cầu thay đổi trạng thái. Idempotent là gọi một hay nhiều lần thì tác động lên server như nhau: GET, PUT, DELETE idempotent; POST không; PATCH tùy cách thiết kế. Thực tế nó quyết định chuyện retry: request idempotent retry an toàn, còn POST tạo đơn thì tôi dùng Idempotency-Key kèm unique constraint, ghi cùng transaction với đơn hàng.”

#### Lần trả lời 29/11

> “Idempotent là cơ chế chống trùng khi gửi lại request; PUT và DELETE có cơ chế idempotent; safe thì chưa biết.”

Chỗ hổng: gộp tính chất với cơ chế; chưa biết khái niệm safe.

**Nguồn:** [RFC 9110 §9.2.1 Safe Methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.1) · [RFC 9110 §9.2.2 Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) · [RFC 5789 (PATCH)](https://www.rfc-editor.org/rfc/rfc5789.html)

---

## Phần B. Cập nhật đồng thời

### Câu 3. Hai người cùng sửa một bản ghi

`Thiết kế` · `Middle`

> Hai người cùng mở trang sửa sản phẩm 42. A sửa giá, B sửa tên, cả hai bấm Lưu gần như cùng lúc. Chuyện gì có thể xảy ra, và bạn xử lý thế nào trong Spring Boot + JPA?

#### Câu hỏi làm rõ nên hỏi lại interviewer

Với câu thiết kế, middle được chấm điểm ngay từ bước hỏi lại dữ kiện, trước khi trả lời. Đề này cố ý thiếu dữ kiện:

1. Client gửi **nguyên object** (PUT) hay **chỉ field thay đổi** (PATCH)?
2. Hai người có thể sửa **cùng một field** không? Nghiệp vụ muốn “người lưu sau thắng” hay muốn “báo xung đột”?
3. Xung đột xảy ra thường xuyên hay hiếm? Chỉ một DB hay trải qua nhiều service?

#### Diễn biến

```
t0  A: GET /products/42   → form: price=500k, name="Keyboard"
t0  B: GET /products/42   → form giống A
      ... cả hai sửa form 1–2 phút ...
t1  A: lưu
t2  B: lưu  → nếu B gửi nguyên object: price bị đè về 500k (lost update)
```

Lần đọc (GET) và lần ghi nằm ở **hai request, hai transaction** khác nhau. Không thể giữ DB lock suốt thời gian người dùng sửa form.

#### Phân tích theo giả định

| Giả định | Pessimistic lock lúc lưu (`SELECT … FOR UPDATE`) | Optimistic lock (`@Version`) |
|---|---|---|
| Gửi **nguyên object** (PUT) | ❌ Chỉ xếp hàng hai lần ghi; B vẫn ghi giá cũ đè lên A | ✅ B bị từ chối (409), tải lại rồi sửa |
| Gửi **chỉ field thay đổi** (PATCH), sửa **field khác nhau** | ✅ B chờ khóa, đọc giá mới của A, chỉ set name | ✅ An toàn, nhưng B bị từ chối dù không thực sự xung đột |
| Sửa **cùng một field** | ❌ B đè A mà **không ai biết** có xung đột | ✅ Phát hiện B đang sửa trên dữ liệu cũ |

Tóm lại: **PATCH + pessimistic** tránh được việc field khác nhau bị đè nhau. **Optimistic + version** phát hiện được người dùng đang thao tác trên dữ liệu cũ.

#### Ma trận lựa chọn

| Cách | Dùng khi | Ví dụ | Đánh đổi |
|---|---|---|---|
| Optimistic (`@Version`) | Xung đột hiếm; có khoảng “suy nghĩ” giữa đọc và ghi | Sửa sản phẩm, hồ sơ | Người dùng phải làm lại khi xung đột |
| Pessimistic (`@Lock(LockModeType.PESSIMISTIC_WRITE)`) | Đọc, tính rồi ghi trong **một transaction ngắn**; tranh chấp cao | Trừ tồn kho, trừ số dư | Giữ khóa làm giảm throughput; nguy cơ deadlock; cần lock timeout |
| Atomic UPDATE | Thay đổi tính được bằng một câu SQL | `UPDATE product SET stock = stock - :q WHERE id = :id AND stock >= :q` | Logic nằm trong SQL; phải kiểm tra số dòng bị ảnh hưởng |
| Distributed lock (Redisson) | Tài nguyên trải qua nhiều service, API ngoài, job chỉ chạy ở một instance | Cron chạy trên nhiều pod | Không đảm bảo đúng dữ liệu nếu dùng một mình (xem bẫy 3) |

#### Bẫy triển khai

**Bẫy 1 — `@Version` không có tác dụng nếu version không đi theo client.**

```java
@Entity
class Product {
    @Id Long id;
    String name;
    BigDecimal price;
    @Version Long version;   // Hibernate thêm điều kiện version vào WHERE khi UPDATE
}

@Transactional
public ProductDto update(Long id, UpdateProductRequest req) {
    Product p = repo.findById(id).orElseThrow(NotFoundException::new);
    // Entity vừa load luôn mang version mới nhất. Nếu không so với version client đã xem,
    // Hibernate không bao giờ phát hiện được xung đột.
    if (!p.getVersion().equals(req.version())) {
        throw new ConflictException("Sản phẩm đã bị người khác sửa"); // → 409
    }
    p.setName(req.name());
    p.setPrice(req.price());
    return mapper.toDto(p);
}
```

Version được trả cho client trong DTO, hoặc qua `ETag` / `If-Match` ở tầng HTTP. Khi Hibernate phát hiện xung đột, Spring ném `ObjectOptimisticLockingFailureException` (lớp con `JpaOptimisticLockingFailureException` chuyển từ `OptimisticLockException` của JPA); xử lý tập trung thành **409 Conflict**.

**Bẫy 2 — Hibernate mặc định UPDATE tất cả cột.** Tài liệu Hibernate gọi đây là *“the default UPDATE statement containing all columns”*. Hai transaction load gần như cùng lúc thì bên ghi sau đè cả cột mà nó không sửa. `@DynamicUpdate` chỉ UPDATE các cột thay đổi, đổi lại mất lợi thế cache statement và batch update.

**Bẫy 3 — Distributed lock không thay được ràng buộc ở DB.**

- Redisson: khi không truyền `leaseTime`, **watchdog** tự gia hạn lock trong lúc instance còn sống (mặc định `lockWatchdogTimeout` 30 giây). Instance crash thì lock tự hết hạn. Truyền `leaseTime` thì lock tự nhả sau thời gian đó, kể cả khi việc chưa xong.
- Kleppmann chỉ ra: tiến trình giữ lock có thể bị dừng (ví dụ GC pause) quá thời hạn lock; tiến trình khác lấy được lock trong khi tiến trình cũ vẫn tưởng mình đang giữ. Cách bảo vệ là **fencing token** do tầng lưu trữ kiểm tra.
- Ông tách hai mục đích: lock cho **hiệu quả** (thỉnh thoảng chạy trùng cũng chấp nhận được) và lock cho **đúng dữ liệu**. Redlock không phù hợp khi tính đúng phụ thuộc vào lock.
- Tài liệu Redisson hiện tại mô tả lock của Redisson là *advisory* và cung cấp `RFencedLock` có fencing token.

→ Dùng Redisson để tránh chạy trùng; vẫn giữ unique constraint hoặc version ở DB để đảm bảo đúng dữ liệu.

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Nhận ra lost update; biết `@Version` và trả lỗi khi version lệch | Hỏi lại dữ kiện trước khi trả lời; chọn cách theo ngữ cảnh kèm đánh đổi; biết bẫy version phải đi theo client; biết giới hạn của distributed lock |

#### Trả lời mẫu

> “Trước hết tôi hỏi client gửi nguyên object hay chỉ field thay đổi. Nếu gửi nguyên object qua form thì có lost update: B lưu sau và đè giá của A. Lần đọc và lần ghi ở hai request nên không giữ DB lock được; tôi dùng optimistic locking: `@Version`, trả version cho client, version lệch thì trả 409. Nếu chỉ PATCH field thay đổi, pessimistic lock hoặc `@DynamicUpdate` tránh được việc field khác nhau bị đè, nhưng không phát hiện được hai người cùng sửa một field trên dữ liệu cũ.
> Pessimistic lock tôi dùng cho đọc, tính rồi ghi trong transaction ngắn và tranh chấp cao như trừ tồn kho; tính được bằng một câu UPDATE atomic thì ưu tiên cách đó. Redisson chỉ dùng khi tài nguyên trải qua nhiều service, và không thay cho ràng buộc ở DB.”

#### Lần trả lời 29/11

> “Có thể xảy ra miss update nếu không có cơ chế khóa… xử lý bằng pessimistic lock, optimistic lock hoặc Redisson; thường dùng pessimistic lock cho JPA.” Bổ sung: “nếu chỉ gửi thông tin update thì pessimistic vẫn update được.”

Chỗ hổng: thiếu tiêu chí chọn. Ghi nhận: phần bổ sung về PATCH là **đúng**. Đề ban đầu thiếu dữ kiện, và đó cũng là lý do mục “Câu hỏi làm rõ” được thêm vào.

**Nguồn:** [Hibernate User Guide 6.6 — §6.10 Dynamic updates](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html) · [Spring `JpaOptimisticLockingFailureException`](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/orm/jpa/JpaOptimisticLockingFailureException.html) · [Redisson — Locks and synchronizers](https://redisson.pro/docs/data-and-services/locks-and-synchronizers/) · [Kleppmann — How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)

---

## Phần C. Spring Transaction

### Câu 4. Self-invocation và checked exception

`Cơ chế` · `Middle` (ý 2 là `Nền tảng`)

```java
@Service
public class OrderService {

    public void placeOrder(OrderRequest req) {      // không có @Transactional
        validate(req);
        this.saveOrder(req);
    }

    @Transactional
    public void saveOrder(OrderRequest req) throws IOException {
        orderRepo.save(order);
        itemRepo.saveAll(items);
        writeInvoiceFile(order);                     // ném IOException
    }
}
```

> 1. Khi controller gọi `placeOrder()`, transaction có được tạo không?
> 2. Nếu có, `IOException` có làm rollback không?

#### Dự đoán sai thường gặp

“Có tạo, vì `saveOrder()` có `@Transactional`. Trừ khi propagation là `SUPPORTS` hoặc `NOT_SUPPORTED`.”

#### Diễn biến

```
Controller ──► [Proxy của OrderService] ──► placeOrder()     (không annotation → proxy không mở tx)
                                                │
                                                └── this.saveOrder()   (gọi thẳng object gốc, KHÔNG qua proxy)
```

1. `@Transactional` hoạt động qua **Spring AOP proxy**. Ở proxy mode (mặc định), chỉ lời gọi từ bên ngoài đi qua proxy mới bị chặn.
2. `this.saveOrder()` gọi trên object gốc, nên annotation **không có tác dụng**, bất kể propagation là gì.
3. Bên trong, `orderRepo.save()` và `itemRepo.saveAll()` là method của `SimpleJpaRepository`, mỗi method có `@Transactional` riêng. Vì không có transaction bên ngoài, mỗi lời gọi mở một transaction riêng và commit ngay.

#### Kết quả thực tế

- Order và items **đã commit** trước khi `writeInvoiceFile()` ném `IOException`.
- Không có gì để rollback: dữ liệu nửa vời (có đơn, không có hóa đơn).

#### Ý 2: checked exception

Giả sử transaction có được tạo (gọi qua proxy):

- Mặc định chỉ `RuntimeException` và `Error` gây rollback. Checked exception như `IOException` thì transaction **vẫn commit**.
- Sửa: `@Transactional(rollbackFor = Exception.class)`, hoặc chỉ định `IOException.class`.
- Từ Spring 6.2 có thể đổi mặc định toàn cục: `@EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)`. Javadoc của Spring khuyên dùng tùy chọn này để rollback nhất quán, kể cả khi lỡ ném checked exception.

#### Cách sửa self-invocation

| Cách | Ghi chú |
|---|---|
| Tách `saveOrder()` sang **bean khác** | Sạch nhất, nên dùng |
| `TransactionTemplate` | Quản lý transaction bằng code, rõ phạm vi |
| Tự inject chính mình (`@Lazy`) rồi gọi `self.saveOrder()` | Chạy được nhưng code xấu, dễ gây khó hiểu |
| AspectJ mode | Weaving lúc biên dịch/nạp class; ít dùng |

#### Biến thể interviewer hay hỏi tiếp

| Biến thể | Kết quả |
|---|---|
| `saveOrder()` là `private` hoặc `final` | Không có transaction. Tài liệu Spring AOP: *“private methods cannot be advised… final methods cannot be advised, because they cannot be overridden”* |
| `saveOrder()` là `protected` hoặc package-private | Từ Spring 6.0 **chạy được** với class-based proxy (CGLIB). Interface-based proxy thì method phải `public` và khai báo trong interface |
| Tự `new OrderService()` | Không phải Spring bean, không có proxy, không có transaction |
| Đặt `@Transactional` lên `placeOrder()` | Transaction mở ở `placeOrder()`; toàn bộ chạy trong đó. `IOException` vẫn commit nếu không có `rollbackFor` |
| `try/catch` bên trong method rồi không ném lại | Spring không thấy exception, nên commit |

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Biết checked exception không rollback mặc định và dùng `rollbackFor` | Giải thích được proxy và self-invocation; nêu hệ quả repository tự commit; biết các biến thể visibility, `final`, `new` |

#### Trả lời mẫu

> “Không có transaction, vì `this.saveOrder()` là self-invocation, đi vòng qua Spring proxy nên `@Transactional` không có tác dụng. Mỗi lời gọi repository tự mở transaction và commit riêng, nên lỗi giữa chừng để lại dữ liệu nửa vời. Tôi tách method sang bean khác hoặc dùng `TransactionTemplate`. Nếu transaction có được tạo thì `IOException` là checked nên mặc định vẫn commit; cần `rollbackFor`, hoặc từ Spring 6.2 đặt `rollbackOn = ALL_EXCEPTIONS` toàn cục.”

#### Lần trả lời 29/11

> “1. Transaction vẫn được tạo, trừ propagation supports và not supported. 2. IO là checked exception, muốn rollback thì phải khai báo rollbackFor.”

Chỗ hổng: ý 1 sai (không nhận ra self-invocation); ý về propagation đúng nhưng lạc đề. Ý 2 ✅.

**Nguồn:** [Spring — Using @Transactional](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html) · [Spring AOP — Proxying mechanisms](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html) · [`@EnableTransactionManagement` javadoc](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/annotation/EnableTransactionManagement.html) · [`SimpleJpaRepository` source](https://github.com/spring-projects/spring-data-jpa/blob/main/spring-data-jpa/src/main/java/org/springframework/data/jpa/repository/support/SimpleJpaRepository.java)

---

### Câu 5. `REQUIRED` và rollback-only

`Cơ chế` + `Thiết kế` · `Middle`

```java
@Service
class OrderService {
    @Transactional
    public void placeOrder() {
        orderRepo.save(order);
        try {
            paymentService.charge();   // bean khác, @Transactional (REQUIRED), ném RuntimeException
        } catch (RuntimeException e) {
            log.warn("Thanh toán lỗi, vẫn giữ đơn");
        }
    }
}
```

> 1. Đơn hàng có được lưu không? Khi `placeOrder()` kết thúc thì chuyện gì xảy ra?
> 2. Muốn lỗi thanh toán không làm mất đơn hàng thì sửa thế nào?

#### Dự đoán sai thường gặp

“Đơn hàng vẫn được lưu, vì exception đã bị catch.”

#### Diễn biến

1. `charge()` dùng `REQUIRED` nên **tham gia** transaction của `placeOrder()`. Hai method dùng chung một transaction vật lý.
2. `RuntimeException` ném ra khỏi proxy của `paymentService`. Scope này không tạo transaction, nên Spring **đánh dấu rollback-only** cho transaction chung thay vì rollback ngay.
3. `placeOrder()` catch lỗi rồi chạy đến cuối; Spring thử commit.
4. Spring thấy cờ rollback-only, **rollback toàn bộ** (kể cả đơn hàng) và ném exception cho caller.

#### Kết quả thực tế

```
org.springframework.transaction.UnexpectedRollbackException:
Transaction silently rolled back because it has been marked as rollback-only
```

Đơn hàng mất, caller nhận exception, còn log ghi “vẫn giữ đơn”, tức là sai sự thật. Catch ở method ngoài **không cứu được** transaction đã bị scope trong đánh dấu rollback-only.

#### Cách sửa kỹ thuật

| Cách | Cơ chế | Đánh đổi |
|---|---|---|
| `REQUIRES_NEW` trên `charge()` | Transaction vật lý riêng, connection riêng; lỗi không ảnh hưởng đơn hàng | Tài liệu Spring cảnh báo có thể **cạn connection pool và deadlock**; pool phải lớn hơn số thread đồng thời ít nhất 1. Inner đã commit thì không rollback theo outer |
| `NESTED` | Savepoint: lỗi thì rollback về savepoint | Out-of-the-box chỉ `DataSourceTransactionManager` (JDBC) hỗ trợ. Với `JpaTransactionManager` + Hibernate, gọi NESTED khi đã có transaction sẽ ném `NestedTransactionNotSupportedException`: Spring 6.x (Boot 3) vì `HibernateJpaDialect` không cấp savepoint (*"JpaDialect does not support savepoints"*), Spring 7 vì `nestedTransactionAllowed` mặc định `false`. Kể cả khi chạy được, savepoint chỉ áp cho JDBC connection, **không** cho EntityManager và entity đã cache |
| `noRollbackFor` | Không đánh dấu rollback-only với exception đó | Che lỗi; hiếm khi đúng |

#### Thiết kế đúng ngoài thực tế

Không gọi cổng thanh toán **bên trong** DB transaction:

- Làm vậy giữ connection suốt thời gian gọi HTTP.
- DB rollback không thu hồi được tiền đã trừ ở phía cổng thanh toán. Phía ngoài cần **compensation** (gọi API hoàn tiền), không phải rollback.

```
1. Transaction 1: lưu order (status = PENDING_PAYMENT) → commit
2. Gọi payment gateway (ngoài transaction, idempotency key = orderId)
3. Transaction 2: cập nhật PAID / PAYMENT_FAILED
4. Webhook hoặc job đối soát xử lý đơn kẹt ở PENDING (timeout, crash giữa bước 2 và 3)
```

Hệ thống lớn hơn dùng Outbox pattern hoặc Saga.

#### Biến thể interviewer hay hỏi tiếp

| Biến thể | Kết quả |
|---|---|
| `charge()` ném **checked** exception (không có `rollbackFor`) | Không đánh dấu rollback-only; outer commit, đơn được lưu |
| `charge()` có `REQUIRES_NEW` nhưng nằm **cùng class**, gọi `this.charge()` | Self-invocation (→ Câu 4): `REQUIRES_NEW` không có tác dụng |
| Catch exception ném ra từ **repository** (ví dụ `DataIntegrityViolationException`) bên trong transaction | Cùng cơ chế: method của `SimpleJpaRepository` cũng có `@Transactional` và tham gia transaction hiện tại, nên exception đi qua proxy repository cũng đánh dấu rollback-only |

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Biết transaction DB không thu hồi được tác động ra hệ thống ngoài (bộ fresher, câu 24 ý 4) | Giải thích được rollback-only và `UnexpectedRollbackException`; biết đánh đổi của `REQUIRES_NEW`; thiết kế luồng thanh toán ngoài transaction kèm đối soát |

#### Trả lời mẫu

> “Đơn hàng không được lưu. `charge()` dùng `REQUIRED` nên chung transaction; khi nó ném RuntimeException, Spring đánh dấu rollback-only. Catch ở ngoài cũng vô ích: lúc commit Spring rollback hết và ném `UnexpectedRollbackException`. Về kỹ thuật có thể dùng `REQUIRES_NEW`, nhưng phải để ý connection pool. Về thiết kế, tôi không gọi payment gateway trong DB transaction: lưu đơn PENDING_PAYMENT và commit trước, gọi thanh toán kèm idempotency key, cập nhật trạng thái sau, và có job đối soát cho đơn bị kẹt.”

#### Lần trả lời 29/11

> “1. Đơn hàng vẫn được lưu… khả năng tạo đơn không có thanh toán. 2. Cần cơ chế check thanh toán và retry; không retry được thì rollback đầy đủ; không thể catch rồi nuốt lỗi.”

Chỗ hổng: ý 1 sai cơ chế. Ý 2 có tư duy thiết kế tốt (không nuốt lỗi; kiểm tra và retry, chính là bước 4 ở trên), nhưng thiếu đáp án kỹ thuật. “Rollback đầy đủ” không áp dụng được với hệ thống bên ngoài.

**Nguồn:** [Spring — Transaction Propagation](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html) · [`AbstractPlatformTransactionManager` source](https://github.com/spring-projects/spring-framework/blob/main/spring-tx/src/main/java/org/springframework/transaction/support/AbstractPlatformTransactionManager.java) · [`JpaTransactionManager` javadoc](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/orm/jpa/JpaTransactionManager.html)

---

## Phần D. JPA và hiệu năng

### Câu 6. N+1 query

`Hiệu năng` · `Middle`

> API `GET /orders` trả 50 đơn, mỗi đơn kèm danh sách `items`. Log thấy Hibernate chạy 51 câu SQL.
> 1. Đây là vấn đề gì, vì sao xảy ra?
> 2. Có những cách nào để sửa, mỗi cách đánh đổi gì? Đặc biệt khi kết hợp với phân trang.

#### Triệu chứng

- Số câu SQL tăng theo số bản ghi trả về.
- Dev ít dữ liệu thì nhanh, lên production chậm dần.
- Log lặp lại cùng một câu: `select … from order_item where order_id = ?`

#### Nguyên nhân

- 1 query lấy 50 order. Mỗi lần code truy cập `order.getItems()` (thường khi map DTO hoặc Jackson serialize), Hibernate lazy load thêm 1 query. Tổng cộng 1 + 50.
- **EAGER cũng không cứu được:** với query JPQL hoặc Criteria (gồm cả `findAll()` của Spring Data), Hibernate không tự JOIN mà bắn **secondary select** cho từng association EAGER. Chỉ `EntityManager.find()` mới có thể JOIN.
- Theo mặc định của JPA, `@ManyToOne` và `@OneToOne` là **EAGER** (còn `@OneToMany`, `@ManyToMany` là LAZY). Đây là nguồn N+1 hay bị bỏ sót.

#### Cách phát hiện

- `spring.jpa.show-sql=true`, Hibernate statistics, hoặc `datasource-proxy` để đếm số query trên mỗi request.
- Viết test assert số query cho các API danh sách.
- `spring.jpa.open-in-view` mặc định bật, làm N+1 xảy ra âm thầm lúc serialize ở controller. Spring Boot cảnh báo khi khởi động: *“spring.jpa.open-in-view is enabled by default. Therefore, database queries may be performed during view rendering.”*

#### Cách sửa

| Cách | Số query | Đánh đổi |
|---|---|---|
| `JOIN FETCH` / `@EntityGraph` | 1 | Dòng trùng lặp (mỗi item một dòng); **hỏng khi phân trang** (bẫy 1); fetch hai `List` cùng lúc lỗi (bẫy 2) |
| `@BatchSize` hoặc `hibernate.default_batch_fetch_size` | 1 + ⌈N/size⌉ | Hibernate nạp collection theo lô bằng `WHERE order_id IN (…)`. Chạy được với phân trang. Mặc định Hibernate chỉ batch với entity/collection có `@BatchSize`; muốn áp dụng cho cả app thì đặt `default_batch_fetch_size` |
| Hai bước: phân trang lấy ID → `JOIN FETCH … WHERE o.id IN :ids` | 2 | Cách chuẩn khi vừa phân trang vừa cần collection |
| DTO projection | 1–2 | Nhanh nhất cho API chỉ đọc; collection phải query riêng rồi gom nhóm trong Java |
| `@Fetch(FetchMode.SUBSELECT)` | 2 | Hibernate chạy lại query gốc làm subquery: `WHERE order_id IN (SELECT …)`. Query gốc nặng thì chạy lại cũng nặng |

“Chuyển sang LAZY” **không phải** cách sửa. LAZY là cấu hình mặc định nên dùng, nhưng API cần items thì 50 query chỉ bị dời sang lúc truy cập.

#### Bẫy

**Bẫy 1 — Phân trang kết hợp với fetch collection.**

```java
@Query("SELECT o FROM Order o JOIN FETCH o.items")
Page<Order> findAll(Pageable pageable);   // ❌
```

`LIMIT` áp lên các dòng sau khi JOIN, không áp lên order. Vì vậy Hibernate bỏ `LIMIT`, nạp toàn bộ vào RAM rồi mới cắt trang, kèm cảnh báo:

```
HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory
```

(Đó là mã của Hibernate 6. Hibernate 5 dùng mã `HHH000104`.) Dev chạy ổn, production có thể OutOfMemory. Đặt `spring.jpa.properties.hibernate.query.fail_on_pagination_over_collection_fetch=true` (có từ Hibernate 5.2.13, mặc định `false`) để biến cảnh báo thành exception khi test.

**Bẫy 2 — Fetch hai collection kiểu `List` cùng lúc.** Hibernate ném `MultipleBagFetchException: cannot simultaneously fetch multiple bags`. Cách xử lý: fetch từng collection bằng query riêng, hoặc dùng batch fetch. Đổi sang `Set` thì hết lỗi nhưng sinh tích Descartes (số dòng = items × payments…).

#### Checklist khi review code

- [ ] Có vòng lặp gọi getter của quan hệ trong service hoặc mapper không?
- [ ] Entity có bị trả thẳng ra JSON không? (Bộ fresher, câu 20 ý 2)
- [ ] `@ManyToOne` / `@OneToOne` đã đặt `fetch = LAZY` chưa?
- [ ] Query có `Pageable` có `JOIN FETCH` collection không?
- [ ] API danh sách đã có test hoặc statistics đếm số query chưa?
- [ ] `open-in-view` đã được cấu hình tường minh chưa?

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Nhận ra N+1; biết dùng `JOIN FETCH` | Biết EAGER không cứu được; biết bẫy phân trang và cách xử lý (hai bước, batch fetch); biết `MultipleBagFetchException`; biết cách phát hiện và vai trò của open-in-view |

#### Trả lời mẫu

> “Đây là N+1: 1 query lấy 50 order, mỗi lần `getItems()` lazy load thêm 1 query. EAGER cũng không cứu được, vì với JPQL nó vẫn bắn secondary select. Không phân trang thì tôi dùng `JOIN FETCH` hoặc `@EntityGraph`. Có phân trang thì không JOIN FETCH collection, vì Hibernate sẽ phân trang trong RAM; tôi lấy ID theo trang rồi fetch bằng `IN`, hoặc bật `default_batch_fetch_size`. API chỉ đọc thì ưu tiên DTO projection. Để phát hiện, tôi đếm query bằng Hibernate statistics hoặc datasource-proxy trong test.”

#### Lần trả lời 29/11

> “Đây là N+1, vì khi load danh sách thì tải kèm items dẫn tới thêm 50 query. Sửa: set lazy để load khi cần, hoặc dùng IN nếu cần load tất cả; tùy tính năng.”

Chỗ hổng: “set lazy” không phải cách sửa; “dùng IN” đúng hướng nhưng chưa gọi tên công cụ; chưa nói đến phân trang; kết bằng “tùy tính năng” mà không nêu tiêu chí.

**Nguồn:** [Hibernate User Guide 6.6 — §12.8 Batch fetching, §12.11 SUBSELECT](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html) · [Hibernate `QueryLogging` (HHH90003004)](https://github.com/hibernate/hibernate-orm/blob/6.6/hibernate-core/src/main/java/org/hibernate/query/QueryLogging.java) · [Hibernate `QuerySettings`](https://github.com/hibernate/hibernate-orm/blob/6.6/hibernate-core/src/main/java/org/hibernate/cfg/QuerySettings.java) · [Vlad Mihalcea — N+1 query problem](https://vladmihalcea.com/n-plus-1-query-problem/) · [Vlad Mihalcea — EAGER fetching is a code smell](https://vladmihalcea.com/eager-fetching-is-a-code-smell/) · [Vlad Mihalcea — JOIN FETCH và phân trang](https://vladmihalcea.com/join-fetch-pagination-spring/)

---

### Câu 7. Tắt open-in-view và `LazyInitializationException`

`Cơ chế` · `Middle` · Buổi 30/11/2026

```java
@Entity
class Order {
    @Id Long id;
    @OneToMany(mappedBy = "order")        // mặc định LAZY
    private List<OrderItem> items;
}

@Service
class OrderService {
    @Transactional(readOnly = true)
    public Order findById(Long id) { return orderRepo.findById(id).orElseThrow(); }
}

@RestController
class OrderController {
    @GetMapping("/orders/{id}")
    public Order get(@PathVariable Long id) { return orderService.findById(id); }  // trả thẳng entity
}
```

> Thêm `spring.jpa.open-in-view=false`, gọi `GET /orders/1` thì lỗi `LazyInitializationException: failed to lazily initialize a collection of role: Order.items - could not initialize proxy - no Session`.
> 1. Vì sao lỗi, ở tầng nào? Vì sao trước khi tắt không lỗi?
> 2. Sửa thế nào? Vì sao không nên đổi `items` sang `FetchType.EAGER`?

#### Dự đoán sai thường gặp

“Lỗi ở repository hoặc service, vì query thiếu dữ liệu.” Thực tế service và controller đều chạy xong không lỗi.

#### Diễn biến

**Bật open-in-view (mặc định của Spring Boot):** Spring Boot đăng ký `OpenEntityManagerInViewInterceptor`, giữ EntityManager mở từ đầu đến cuối request.

```
Request vào ─► [mở EntityManager]
   Service @Transactional ─► SELECT order          (items chưa nạp, chỉ là proxy)
              ◄─ commit, EntityManager VẪN MỞ
   Controller return Order
   Jackson serialize ─► getItems() ─► SELECT items ← chạy ngoài transaction (auto-commit)
Response ra ─► [đóng EntityManager, nhả connection]
```

**Tắt open-in-view:** EntityManager chỉ sống trong phạm vi `@Transactional`.

```
Request vào
   Service @Transactional ─► SELECT order          (items chưa nạp)
              ◄─ commit ─► EntityManager ĐÓNG, Order thành detached
   Controller return Order
   Jackson serialize ─► getItems() ─► không còn phiên ─► LazyInitializationException
```

#### Kết quả thực tế

- Lỗi xảy ra **lúc serialize JSON**, sau khi controller đã `return`. Đặt breakpoint trong controller sẽ thấy mọi thứ bình thường.
- Trước khi tắt không lỗi vì open-in-view **che** vấn đề: query nạp items vẫn chạy, nhưng chạy ở tầng view, ngoài transaction, ở chế độ auto-commit, và giữ connection đến hết lúc render. Với API danh sách, chính chỗ này sinh N+1 (→ Câu 6). Spring Boot cảnh báo lúc khởi động: *“database queries may be performed during view rendering”*.

#### Cách sửa

| Cách | Làm thế nào | Ghi chú |
|---|---|---|
| Fetch ngay trong query | `@EntityGraph(attributePaths = "items")` trên method repository, hoặc `JOIN FETCH` | API chi tiết: 1 câu SQL |
| Map sang DTO trong service | Trong method `@Transactional`, chuyển entity thành DTO; controller trả DTO | Luôn nên làm. Với danh sách phải kết hợp fetch hoặc batch, nếu không sẽ N+1 |
| DTO projection | Query chọn thẳng cột cần | API chỉ đọc |

```java
interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = "items")
    Optional<Order> findWithItemsById(Long id);
}

@Transactional(readOnly = true)
public OrderDto findById(Long id) {
    return OrderDto.from(orderRepo.findWithItemsById(id).orElseThrow());
}
```

**Không nên:**

- Bật lại open-in-view chỉ để hết lỗi: vấn đề vẫn còn, chỉ bị giấu đi.
- `hibernate.enable_lazy_load_no_trans=true`: Hibernate mở một Session tạm (kèm connection và transaction mới) cho **mỗi** lần lazy load. Vlad Mihalcea gọi đây là anti-pattern vì nó chỉ chữa triệu chứng.

#### Vì sao không đổi sang EAGER

1. EAGER nằm ở mapping, nên áp cho **mọi** chỗ load `Order`, kể cả chỗ không cần items.
2. Với JPQL hay `findAll()`, EAGER vẫn bắn secondary select, tức vẫn N+1 (→ Câu 6).
3. Thêm collection EAGER thứ hai dễ gặp `MultipleBagFetchException` hoặc tích Descartes. Nếu `OrderItem` trỏ ngược `@ManyToOne Order` mà vẫn trả entity ra JSON, Jackson lặp vô hạn.
4. Gốc vấn đề (trả entity, không khai báo cần nạp gì) không được sửa; lỗi lúc chạy chỉ biến thành chậm âm thầm.

#### Biến thể interviewer hay hỏi tiếp

| Biến thể | Kết quả |
|---|---|
| Map sang DTO **trong** method `@Transactional`, trả 50 đơn | Không còn `LazyInitializationException` (phiên còn mở), nhưng **N+1**: 1 + 50 câu SQL |
| Sửa biến thể trên, không phân trang | `@EntityGraph(attributePaths = "items")` trên method danh sách: còn 1 câu SQL |
| Sửa biến thể trên, có phân trang | `hibernate.default_batch_fetch_size=50`: còn 2 câu SQL (`… WHERE order_id IN (…)`) |
| Gọi `getItems()` trong **controller** | Vẫn lỗi: controller nằm ngoài `@Transactional` |

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Biết lỗi do lazy load khi phiên đã đóng; biết dùng `JOIN FETCH` | Chỉ đúng tầng serialize; giải thích open-in-view che lỗi và gây N+1; sửa bằng fetch + DTO; nói được vì sao EAGER và `enable_lazy_load_no_trans` là sai hướng |

#### Trả lời mẫu

> “Lỗi xảy ra lúc Jackson serialize, sau khi controller return. `items` là LAZY; khi service kết thúc transaction thì EntityManager đóng, Order bị detached, Jackson gọi `getItems()` thì không còn phiên để query. Trước đây không lỗi vì open-in-view giữ EntityManager suốt request: query nạp items vẫn chạy nhưng chạy ngầm ở tầng view, ngoài transaction, và gây N+1 với API danh sách. Tôi nạp đủ dữ liệu trong transaction bằng `@EntityGraph` hoặc `JOIN FETCH`, map sang DTO trong service, không trả entity ra controller. Không đổi sang EAGER vì nó áp cho mọi query, vẫn N+1 với JPQL, và chỉ che đi việc API không khai báo cần nạp gì.”

#### Lần trả lời 30/11

Câu chính: “Tôi không biết về cái này” → đã học qua giải thích.
Câu kiểm tra (biến thể map DTO trong transaction, 50 đơn): “Không lỗi vì vẫn chạy trong transaction, nhưng N+1 vì `from` load 50 lần items. Sửa bằng fetch graph hoặc batch.” → ✅ đúng cả hai ý; còn thiếu cách viết code cụ thể (ghi chú: đi làm ít dùng JPA).

**Nguồn:** [Spring Boot `JpaBaseConfiguration` (3.4.x)](https://github.com/spring-projects/spring-boot/blob/3.4.x/spring-boot-project/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure/orm/jpa/JpaBaseConfiguration.java) · [Vlad Mihalcea — The Open Session in View anti-pattern](https://vladmihalcea.com/the-open-session-in-view-anti-pattern/) · [Vlad Mihalcea — enable_lazy_load_no_trans anti-pattern](https://vladmihalcea.com/the-hibernate-enable_lazy_load_no_trans-anti-pattern/) · [Hibernate User Guide 6.6 — §12.8 Batch fetching](https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html)

---

### Câu 8. JDK proxy, CGLIB và inject theo class

`Cơ chế` · `Middle` · Buổi 01/12/2026

```java
public interface PaymentService { void charge(Long orderId); }

@Service
public class PaymentServiceImpl implements PaymentService {
    @Transactional
    public void charge(Long orderId) { /* ... */ }

    public void retry(Long id) { this.charge(id); }
}

@RestController
class PaymentController {
    private final PaymentServiceImpl paymentService;   // inject theo CLASS
    PaymentController(PaymentServiceImpl paymentService) { this.paymentService = paymentService; }
}
```

1. Spring Boot 3 mặc định tạo proxy loại gì? Vì sao inject theo class vẫn chạy?
2. Đặt `spring.aop.proxy-target-class=false` thì khi khởi động chuyện gì xảy ra?
3. Controller gọi `retry(1L)`: `charge()` có chạy trong transaction không? Đổi loại proxy có thay đổi kết quả không?

#### Kiến thức nền

| | JDK dynamic proxy | CGLIB proxy |
|---|---|---|
| Cách tạo | Class mới implement các interface của target | Subclass của class target |
| Kiểu của proxy | Chỉ các interface (`PaymentService`), **không** phải `PaymentServiceImpl` | Cả class gốc lẫn interface |
| Giới hạn | Chỉ chặn method khai báo trong interface | Không proxy được class `final`; không advise được method `final`/`private` |

- Spring Framework thuần: có interface → JDK proxy; không có → CGLIB.
- Spring Boot: `spring.aop.proxy-target-class` mặc định `true` → luôn CGLIB, kể cả khi có interface.

#### Đáp án

1. CGLIB, vì Boot mặc định `proxy-target-class=true`. Proxy là subclass của `PaymentServiceImpl` nên gán được vào biến kiểu `PaymentServiceImpl`.
2. Boot chuyển sang JDK proxy cho bean có interface. Bean trong context là một `jdk.proxy…$ProxyNN implements PaymentService`, không phải `PaymentServiceImpl`. Inject vào constructor kiểu `PaymentServiceImpl` thất bại **ngay lúc khởi động** (`UnsatisfiedDependencyException`, nguyên nhân `BeanNotOfRequiredTypeException`: bean “expected to be of type PaymentServiceImpl but was actually of type jdk.proxy…”). App không chạy lên. Sửa: inject theo interface.
3. `charge()` không tự mở transaction: `retry()` không có `@Transactional`, proxy chuyển lời gọi vào target; trong target `this` là object gốc nên `this.charge()` gọi thẳng, không qua interceptor. Đổi loại proxy **không** thay đổi kết quả: proxy nào cũng chỉ chặn lời gọi từ ngoài vào proxy; CGLIB proxy của Spring chuyển lời gọi sang object target riêng chứ không gọi `super`. Nếu caller đã có transaction sẵn thì `charge()` chạy trong transaction đó, nhưng không nhờ annotation của nó. Thêm nữa, với JDK proxy thì `retry()` không có trong interface, inject theo interface sẽ không gọi được `retry()`.
   Cách sửa: tách `charge()` sang bean khác; đặt `@Transactional` ở `retry()` nếu đúng ranh giới nghiệp vụ; hoặc dùng `TransactionTemplate`.

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Biết Spring dùng proxy cho `@Transactional`; biết self-invocation bỏ qua transaction | Nêu mặc định của Boot; giải thích kiểu của JDK proxy và lỗi lúc khởi động; giải thích vì sao CGLIB cũng không cứu self-invocation; nên inject theo interface |

#### Trả lời mẫu

> “Boot mặc định `proxy-target-class=true` nên dùng CGLIB: proxy là subclass của `PaymentServiceImpl`, nên inject theo class vẫn được. Nếu đặt `false`, Boot dùng JDK proxy vì class có interface; proxy chỉ là một `PaymentService`, không phải `PaymentServiceImpl`, nên lúc khởi động Spring báo `BeanNotOfRequiredTypeException` và app không lên. Vì vậy tôi inject theo interface. Với `retry()` gọi `this.charge()`, lời gọi đã vào target nên `this` là object gốc, không qua proxy, nên `charge()` không tự mở transaction. Đổi loại proxy cũng vậy, vì proxy nào cũng chỉ chặn lời gọi từ bên ngoài. Tôi sửa bằng cách tách `charge()` ra bean khác hoặc đặt transaction ở `retry()`.”

#### Lần trả lời 01/12

- Ý 1: “CGLIB, tạo sub-class kế thừa class nên vẫn chạy” → ✅; chưa nêu lý do Boot chọn CGLIB (`proxy-target-class` mặc định `true`).
- Ý 2: “Không rõ” → ❌, đã học qua đáp án.
- Ý 3: “Không, gọi trực tiếp không qua proxy” → ✅ kết luận; ❌ chưa giải thích vì sao đổi loại proxy cũng không cứu được.

**Nguồn:** [Spring Boot — AOP](https://docs.spring.io/spring-boot/reference/features/aop.html) · [Spring — Proxying Mechanisms](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html)

---

## Phần E. Đồng thời trong Java và DB

### Câu 9. Race condition, volatile và lock

`Cơ chế + Thiết kế` · `Middle` · Buổi 01/12/2026

```java
@Service
class TicketService {
    private int remaining = 100;
    private volatile boolean soldOut = false;

    public boolean book() {
        if (soldOut) return false;
        if (remaining > 0) {
            remaining--;
            if (remaining == 0) soldOut = true;
            return true;
        }
        return false;
    }
}
```

1. 1 instance, 200 request cùng lúc: lỗi gì? `volatile` giúp gì, không giúp gì?
2. Sửa trong một JVM: 2 cách và đánh đổi.
3. 3 instance sau load balancer, số vé ở cột `event.remaining`. Sửa thế nào? Chỉ `@Transactional` có đủ không?

#### Kiến thức nền

- Bean Spring mặc định singleton → field của service dùng chung giữa mọi request thread.
- `remaining--` gồm đọc → trừ → ghi; `if (remaining > 0)` rồi mới trừ là **check-then-act**. Hai thread chen nhau → bán quá số vé (`remaining` về âm) hoặc mất lần trừ (lost update).
- **Visibility** (thread khác có thấy giá trị mới không) khác **atomicity** (chuỗi thao tác có chạy liền một khối không). `volatile` chỉ cho visibility và thứ tự (happens-before: ghi volatile xảy ra trước mọi lần đọc sau đó), **không** cho atomicity.
- Lock JVM (`synchronized`, `ReentrantLock`, Atomic) chỉ có tác dụng trong một process.

#### Đáp án

1. Race condition ở check-then-act và ở `remaining--` → bán quá 100 vé hoặc đếm sai. `volatile soldOut` chỉ đảm bảo khi một thread đặt `true` thì thread khác thấy; nó không làm khối kiểm tra + trừ thành nguyên tử, và `remaining` thậm chí không volatile.
2. Hai cách trong một JVM:

| | `synchronized` (hoặc `ReentrantLock`) | `AtomicInteger` |
|---|---|---|
| Cơ chế | Khóa: mỗi lúc một thread vào khối, thread khác **chờ** (block) | Không khóa, dùng **CAS** (compare-and-set): thử ghi, nếu giá trị đã bị đổi thì đọc lại và **thử lại** |
| Ưu | Đơn giản; bảo vệ được **nhiều biến cùng lúc** (`remaining` và `soldOut` là một bất biến); dễ đọc | Nhanh khi tranh chấp thấp/vừa; không có thread bị block |
| Nhược | Tranh chấp cao → thread xếp hàng, giảm throughput; tuyệt đối không giữ lock khi gọi DB/HTTP | Chỉ nguyên tử cho **một biến**; nhiều biến thì không đủ. Tranh chấp rất cao → retry nhiều |
| Bẫy | Khóa trên object khác nhau thì không chặn nhau | `if (counter.get() > 0) counter.decrementAndGet()` **vẫn race** (vẫn là check-then-act). Phải dùng thao tác có điều kiện: vòng `compareAndSet`, hoặc `getAndUpdate(x -> x > 0 ? x - 1 : x)` rồi kiểm tra giá trị cũ `> 0` (hàm truyền vào phải không có side effect vì có thể chạy lại) |

   Cả hai: dữ liệu nằm trong RAM của một instance, mất khi restart, vô dụng khi chạy nhiều instance.
3. Nhiều instance dùng chung DB → khóa ở DB, **không cần distributed lock**:
   - **Ưu tiên: UPDATE nguyên tử có điều kiện:** `UPDATE event SET remaining = remaining - 1 WHERE id = ? AND remaining > 0`, kiểm tra số dòng bị ảnh hưởng = 1 thì đặt được. DB khóa dòng trong lúc UPDATE và kiểm tra điều kiện trên giá trị mới nhất. Một câu SQL, không giữ lock lâu.
   - **Đọc rồi ghi (khi logic phức tạp hơn một phép trừ):** pessimistic (`SELECT … FOR UPDATE` / `@Lock(PESSIMISTIC_WRITE)`) khi tranh chấp cao; optimistic (`@Version`, bắt exception rồi retry hoặc báo lỗi) khi tranh chấp thấp.
   - **Chỉ `@Transactional` không đủ:** transaction cho tính all-or-nothing, nhưng ở mức isolation mặc định (MySQL InnoDB: REPEATABLE READ; PostgreSQL: READ COMMITTED), `SELECT` thường không khóa dòng. Hai transaction cùng đọc `remaining = 1`, cùng ghi `0` → lost update.
   - **Distributed lock (Redis)** dùng khi tài nguyên cần bảo vệ **không** nằm gọn trong một DB có transaction (ví dụ gọi API bên ngoài, file), hoặc muốn chặn trước để giảm tải DB. Có rủi ro lease hết hạn khi GC pause → cần fencing token (xem câu 3). Sharding không đổi kết luận: dòng `event` vẫn nằm trên một shard nên row lock vẫn dùng được.
   - Middle+: vé “cháy” (flash sale) thì một dòng thành điểm nóng → trừ trước bằng Redis `DECR` hoặc xếp hàng, rồi ghi DB.

#### Tự chấm

| Fresher đạt | Middle đạt (thêm) |
|---|---|
| Nhận ra race condition; biết `synchronized` | Tách visibility với atomicity; nêu bẫy check-then-act với Atomic; nói được lock JVM vô dụng khi nhiều instance; chọn UPDATE có điều kiện trước, biết khi nào dùng pessimistic/optimistic; giải thích vì sao `@Transactional` không đủ |

#### Trả lời mẫu

> “Service là singleton nên `remaining` dùng chung. Kiểm tra rồi trừ là check-then-act, hai thread chen nhau sẽ bán quá vé. `volatile` chỉ giúp thread khác thấy giá trị mới, không làm kiểm tra + trừ thành nguyên tử. Trong một JVM tôi dùng `synchronized` nếu bảo vệ nhiều biến, hoặc `AtomicInteger` với thao tác có điều kiện nếu chỉ một biến, nhanh hơn khi tranh chấp vừa. Nhưng chạy 3 instance thì lock JVM vô dụng, tôi đẩy về DB: `UPDATE … SET remaining = remaining - 1 WHERE id = ? AND remaining > 0` rồi kiểm tra số dòng. Chỉ thêm `@Transactional` không đủ vì `SELECT` thường không khóa, vẫn lost update. Logic phức tạp hơn thì dùng `SELECT … FOR UPDATE` hoặc `@Version`.”

#### Lần trả lời 01/12

- Ý 1: race condition do kiểm tra và trừ rời rạc; volatile “ghi vào RAM ngay”, không chặn race → ✅. Diễn đạt chuẩn hơn: volatile đảm bảo **visibility/happens-before**, không nói “ghi RAM” (đó là hình dung phần cứng, dễ bị hỏi vặn).
- Ý 2: `synchronized`, `AtomicInteger` → ✅ hai cách; ❌ chưa biết đánh đổi; chưa nêu bẫy check-then-act với Atomic.
- Ý 3: UPDATE thẳng có điều kiện / đọc rồi ghi; `@Transactional` không đủ → ✅. ❌ “nhiều shard thì dùng distributed lock”: số instance hay số shard không quyết định; các instance dùng chung DB nên row lock đủ.

**Nguồn:** [JLS 21 §17.4 Memory Model](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4) · [Java 21 — `java.util.concurrent.atomic` package](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/package-summary.html) · [Java 21 — `AtomicInteger`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html) · [MySQL 8.4 — Consistent Nonlocking Reads](https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html) · [PostgreSQL — Read Committed](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED)

---

## Phụ lục A. Đọc thêm: Richardson Maturity Model

`Đọc thêm` — ít khi bị hỏi trong phỏng vấn. Hữu ích khi cần đánh giá mức độ REST của một API.

| Level | Ý chính (theo Fowler) |
|---|---|
| 0 | HTTP chỉ là đường ống cho lời gọi từ xa: một endpoint, một method (kiểu RPC/SOAP) |
| 1 | Có nhiều tài nguyên riêng, nhưng vẫn dùng POST cho mọi thao tác |
| 2 | Dùng HTTP method và status code đúng ngữ nghĩa |
| 3 | Hypermedia controls (HATEOAS) |

- Mô hình do Leonard Richardson đưa ra trong một bài nói ở QCon và được Martin Fowler phổ biến. Bài của Fowler không ghi năm; đường dẫn tài liệu gốc trong bài cho thấy là QCon 2008.
- Đây là mô hình để đánh giá, **không phải** định nghĩa của REST.
- Fielding (20/10/2008): *“if the engine of application state (and hence the API) is not being driven by hypertext, then it cannot be RESTful and cannot be a REST API. Period.”*
- Phần lớn API thực tế dừng ở level 2.

**Nguồn:** [Fowler — Richardson Maturity Model](https://martinfowler.com/articles/richardsonMaturityModel.html) · [Fielding — REST APIs must be hypertext-driven](https://roy.gbiv.com/untangled/2008/rest-apis-must-be-hypertext-driven)

---

## Phụ lục B. Nhật ký đối soát

Đối soát ngày 29/11/2026. Trạng thái:

- **Nguyên văn:** đã đọc đúng câu chữ trong RFC, tài liệu hoặc mã nguồn chính thức.
- **Thứ cấp:** xác nhận qua nguồn uy tín không chính thức (Vlad Mihalcea, Kleppmann).
- **Suy luận:** suy ra từ cơ chế đã xác nhận, không có câu chữ trực tiếp.

| Câu | Phát biểu | Trạng thái | Nguồn đã đọc |
|---|---|---|---|
| 1 | Level 1 của RMM vẫn dùng POST cho mọi thao tác | Nguyên văn | Fowler |
| 1 | Fielding: không hypertext-driven thì không phải REST API | Nguyên văn | Fielding, 20/10/2008 |
| 1 | `HiddenHttpMethodFilter` dùng tham số `_method`; Spring 6.x cho phép PUT, DELETE, PATCH | Nguyên văn | Javadoc (bản hiện hành 7.x có thêm QUERY) |
| 2 | Safe methods: GET, HEAD, OPTIONS, TRACE | Nguyên văn | RFC 9110 §9.2.1 |
| 2 | Ví dụ `page?do=delete`; tiến trình tự động gọi GET | Nguyên văn | RFC 9110 §9.2.1 |
| 2 | Idempotent: PUT, DELETE và safe methods; *“the response might differ”* | Nguyên văn | RFC 9110 §9.2.2 |
| 2 | Client không nên tự retry request không idempotent; proxy MUST NOT | Nguyên văn | RFC 9110 §9.2.2 |
| 2 | PATCH *“neither safe nor idempotent”*; nên dùng conditional request | Nguyên văn | RFC 5789 |
| 3 | Hibernate mặc định UPDATE tất cả cột; `@DynamicUpdate` chỉ UPDATE cột thay đổi | Nguyên văn | Hibernate User Guide 6.6 §6.10 |
| 3 | `JpaOptimisticLockingFailureException` là lớp con của `ObjectOptimisticLockingFailureException`, chuyển từ `OptimisticLockException` | Nguyên văn | Spring javadoc |
| 3 | Redisson watchdog 30 giây, chỉ áp dụng khi không truyền lease time; instance crash thì lock hết hạn | Nguyên văn | Redisson docs, trang Locks và Configuration |
| 3 | GC pause làm lock hết hạn; fencing token; Redlock không hợp khi cần đúng dữ liệu | Thứ cấp | Kleppmann |
| 4 | Proxy mode chỉ chặn lời gọi từ bên ngoài; self-invocation không có transaction | Nguyên văn | Spring docs: Using @Transactional |
| 4 | Từ 6.0, `protected`/package-private chạy được với class-based proxy | Nguyên văn | Spring docs: Using @Transactional |
| 4 | Method `private`, `final` không thể được advise | Nguyên văn | Spring docs: AOP Proxying |
| 4 | Mặc định chỉ `RuntimeException`, `Error` gây rollback | Nguyên văn | Spring docs: @Transactional Settings |
| 4 | `rollbackOn` trong `@EnableTransactionManagement`, từ 6.2 | Nguyên văn | Javadoc |
| 4 | `SimpleJpaRepository`: class `@Transactional(readOnly = true)`, `save`/`saveAll`/`delete…` có `@Transactional` | Nguyên văn | Source Spring Data JPA |
| 4 | Ngoài transaction, mỗi lời gọi repository commit riêng | Suy luận | Từ annotation trên + propagation mặc định `REQUIRED` |
| 5 | `REQUIRED`: rollback-only ở scope trong ảnh hưởng scope ngoài; ném `UnexpectedRollbackException` | Nguyên văn | Spring docs: Transaction Propagation |
| 5 | Thông điệp *“Transaction silently rolled back because it has been marked as rollback-only”* | Nguyên văn | `AbstractPlatformTransactionManager.processCommit()` |
| 5 | `REQUIRES_NEW` dùng connection riêng; có thể cạn pool và deadlock; pool ≥ số thread + 1 | Nguyên văn | Spring docs: Transaction Propagation |
| 5 | NESTED với `JpaTransactionManager` + Hibernate mặc định ném `NestedTransactionNotSupportedException`: Spring 6.x vì `HibernateJpaDialect` không cấp savepoint (constructor đặt `nestedTransactionAllowed = true`, trái javadoc 6.1), Spring 7 vì cờ mặc định `false`; savepoint không áp dụng cho EntityManager | Nguyên văn | Source `JpaTransactionManager` nhánh 6.1.x, 6.2.x, main; `HibernateJpaDialect` (đối chiếu lại 01/12/2026) |
| 5 | Exception từ repository bên trong transaction cũng đánh dấu rollback-only | Suy luận | Cùng cơ chế với `REQUIRED`, vì method repository có `@Transactional` |
| 6 | JPQL/Criteria không tự JOIN association EAGER; dùng secondary select | Thứ cấp | Vlad Mihalcea |
| 6 | `@ManyToOne`, `@OneToOne` mặc định EAGER | Thứ cấp | Vlad Mihalcea (chưa đọc đặc tả JPA) |
| 6 | `@BatchSize` nạp bằng `IN (…)`; mặc định chỉ batch khi có `@BatchSize` | Nguyên văn | Hibernate User Guide 6.6 §12.8, Phụ lục A.8.2 |
| 6 | `FetchMode.SUBSELECT` chạy lại query gốc | Nguyên văn | Hibernate User Guide 6.6 §12.11 |
| 6 | `MultipleBagFetchException`: *“cannot simultaneously fetch multiple bags”* | Nguyên văn | Source Hibernate 6.6 |
| 6 | `HHH90003004 … applying in memory` (Hibernate 6) | Nguyên văn | Source `QueryLogging` Hibernate 6.6 |
| 6 | `HHH000104` là mã Hibernate 5 | Thứ cấp | Vlad Mihalcea, Thorben Janssen |
| 6 | `fail_on_pagination_over_collection_fetch` có từ 5.2.13, mặc định `false` | Nguyên văn | Source `QuerySettings` Hibernate 6.6 |
| 6 | Cảnh báo open-in-view lúc khởi động | Nguyên văn | Source `JpaBaseConfiguration` Spring Boot 3.4.x |
| 7 | open-in-view mặc định bật (`matchIfMissing = true`), đăng ký `OpenEntityManagerInViewInterceptor` | Nguyên văn | Source `JpaBaseConfiguration` Spring Boot 3.4.x |
| 7 | Với OSIV, câu lệnh ở pha render chạy auto-commit, giữ connection suốt pha render, dễ gây N+1 | Thứ cấp | Vlad Mihalcea (bài 2016, ví dụ dùng `OpenSessionInViewFilter`) |
| 7 | `enable_lazy_load_no_trans` mở Session tạm kèm connection và transaction mới cho mỗi lần lazy load; là anti-pattern | Thứ cấp | Vlad Mihalcea (bài 2016) |
| 7 | Lỗi xảy ra lúc Jackson serialize sau khi controller return | Suy luận | Từ phạm vi EntityManager theo transaction khi tắt OSIV |
| 8 | Boot mặc định CGLIB; đặt `spring.aop.proxy-target-class=false` để dùng JDK proxy | Nguyên văn | Spring Boot docs: AOP (đọc 01/12/2026) |
| 8 | Có interface → JDK proxy, không có → CGLIB; khi lời gọi đã tới target, `this.bar()` gọi trên `this`, không qua proxy | Nguyên văn | Spring docs: Proxying Mechanisms (đọc 01/12/2026) |
| 8 | Inject theo class khi bean là JDK proxy → `BeanNotOfRequiredTypeException` lúc khởi động | Suy luận | Từ kiểu của JDK proxy; tên exception chưa chạy thử để xác nhận |

### Điểm đã sửa so với lúc trao đổi và bản trước của file

| # | Trước | Sau đối soát |
|---|---|---|
| 1 | Ví dụ RMM level 1 là `GET /products/42/delete` | Level 1 vẫn dùng POST cho mọi thao tác |
| 2 | “Level 3 mới là REST đầy đủ” | Fielding chặt hơn: không hypertext-driven thì không phải REST |
| 3 | Safe methods: GET, HEAD, OPTIONS | Thêm TRACE |
| 4 | Đề lost update không nêu client gửi gì | Thêm mục câu hỏi làm rõ và phân tích theo từng giả định |
| 5 | Redisson: lock hết hạn khi GC pause | Thêm watchdog, lease time, `RFencedLock`; tách lock cho hiệu quả và lock cho đúng dữ liệu |
| 6 | `private`/`final` “suy ra từ CGLIB” | Tài liệu Spring AOP ghi trực tiếp |
| 7 | `REQUIRES_NEW` chỉ nói cạn pool | Thêm deadlock và khuyến nghị kích thước pool |
| 8 | `NESTED` với JPA “thường không dùng được” | Ghi chính xác theo source. Bản 29/11 ghi “`nestedTransactionAllowed` mặc định `false`” theo javadoc bản hiện hành (Spring 7); 01/12 sửa: ở Spring 6.x cờ này là `true`, lỗi đến từ `HibernateJpaDialect` không cấp savepoint |
| 9 | Cảnh báo `HHH000104` | Hibernate 6 là `HHH90003004` |
| 10 | Exception optimistic lock | Ghi rõ quan hệ `ObjectOptimisticLockingFailureException` / `JpaOptimisticLockingFailureException` |
| 11 | Đổi `List` sang `Set` để tránh `MultipleBagFetchException` (ngầm hiểu là cách sửa) | Ghi rõ đánh đổi: sinh tích Descartes |
| 12 | `@DynamicUpdate` không có đánh đổi | Thêm: mất lợi thế cache statement và batch update (theo Hibernate guide) |

---

## Phụ lục C. Liên hệ với bộ fresher

| File này | Bộ fresher | Khác biệt |
|---|---|---|
| Câu 1 | Câu 01 | Cùng nội dung nền; file này thêm đánh đổi khi lệch chuẩn |
| Câu 2 | Câu 05, câu 30 | Cùng kết luận. Bộ fresher ghi safe là GET/HEAD/OPTIONS, chưa có TRACE: không sai, nhưng chưa đủ |
| Câu 3 | Câu 31 (Mở rộng) | Cùng bẫy `@Version`; file này thêm pessimistic, atomic update, distributed lock và tiêu chí chọn |
| Câu 4, 5 | Câu 24 ý 4 | Bộ fresher chỉ yêu cầu biết self-invocation là giới hạn; file này giải thích cơ chế |
| Câu 6 | Câu 20 ý 2 | Bộ fresher chỉ nhắc lazy loading khi serialize; file này đi vào cách sửa và phân trang |

Lost update và idempotency là **Mở rộng** ở bộ fresher (không dùng để loại intern) nhưng là **Middle** ở file này. Hai file phân tầng nhất quán.
