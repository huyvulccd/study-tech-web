# Bộ câu hỏi phỏng vấn Java Spring: RESTful API và Web MVC

Đối tượng: intern/fresher Java Spring. Ngày biên soạn: 20/11/2026.

Tài liệu gồm **32 câu hỏi**, mỗi câu có **câu trả lời mẫu và 4 ý đào sâu đã giải thích**. Ví dụ tự xây dựng xoay quanh quản lý sản phẩm và đơn hàng. Có thể dùng để tự ôn hoặc hướng dẫn người mới.

**Trạng thái:** đã qua một lượt AI phản biện độc lập; hai nhận xét cần làm rõ đã được sửa. Xem [báo cáo phản biện và kết quả xử lý](./phan-bien-ai.md).

**Mốc kỹ thuật:** Java 17, Spring Boot 3.x, Spring Framework 6.x, Servlet stack; ví dụ validation dùng `jakarta.validation`. Đây là mốc để học nhất quán, không phải khẳng định phiên bản mới nhất. Phần method validation có ghi riêng hành vi từ Spring Framework 6.1. Các đoạn code là trích đoạn minh họa, không phải ứng dụng hoàn chỉnh đã chạy kiểm thử.

**Liên kết Spring Framework:** trỏ tới tài liệu hiện hành (không ghi version) vì Spring đã gỡ bộ tài liệu 6.2 có version (kiểm tra ngày 01/12/2026). Trang hiện hành có thể mô tả bản mới hơn mốc 6.x; khi đối chiếu, chú ý ghi chú phiên bản trong trang.

## Cách sử dụng

- Đọc câu hỏi, tự trả lời trong 45–90 giây rồi đối chiếu câu trả lời mẫu.
- Với câu đánh dấu **Cốt lõi**, cần giải thích được khái niệm và một ví dụ; không cần thuộc nguyên văn.
- Với câu đánh dấu **Mở rộng**, hiểu mục đích và cách xử lý cơ bản. Không lấy các chi tiết này làm điều kiện loại intern.
- Bốn ý đào sâu là câu hỏi nối tiếp kèm đáp án. Ưu tiên hiểu nguyên nhân thay vì chỉ nhớ annotation hoặc status code.
- Một buổi phỏng vấn 45–60 phút chỉ nên chọn khoảng 8–12 câu, có ít nhất một tình huống thực hành.

## Mục lục

| Phần | Câu | Nội dung |
|---|---|---|
| A | 01–14 | REST, HTTP, thiết kế API, bảo mật ở mức nền tảng |
| B | 15–28 | MVC, luồng Spring MVC, binding, validation, xử lý lỗi và kiểm thử |
| C | 29–32 | Thiết kế, retry, cập nhật đồng thời và chẩn đoán lỗi |
| D | — | Lộ trình ôn nhanh và tiêu chí tự đánh giá |

## A. RESTful API và HTTP

### Câu 01. REST là gì? API trả JSON có tự động là RESTful không?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** REST là một phong cách kiến trúc cho hệ thống phân tán, không phải thư viện hay giao thức. Trong API dùng HTTP, ta thường biểu diễn tài nguyên bằng URI và thao tác qua ý nghĩa của HTTP method. JSON chỉ là một định dạng biểu diễn dữ liệu. REST có các ràng buộc client–server, stateless, cache, giao diện thống nhất, hệ thống phân lớp và code-on-demand tùy chọn. Vì thế, có endpoint trả JSON chưa đủ để kết luận tuân thủ REST. [Đối chiếu định nghĩa gốc của REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm).

**Đào sâu — 4 ý:**

1. **Resource khác representation thế nào?** Sản phẩm số 42 là tài nguyên; JSON chứa tên và giá là một biểu diễn của tài nguyên đó. Không bắt buộc mỗi tài nguyên trùng một bảng database.
2. **Uniform interface cần hiểu đến đâu?** Các bên dùng cách tương tác nhất quán. Định nghĩa REST còn bao gồm nhận diện tài nguyên, thao tác qua biểu diễn, thông điệp tự mô tả và hypermedia điều khiển trạng thái ứng dụng.
3. **HATEOAS là gì?** Response cung cấp link hoặc hành động mà client có thể đi tiếp. Fresher chỉ cần hiểu ý tưởng; nhiều API được gọi là REST trong thực tế chưa triển khai đầy đủ phần này.
4. **REST có bắt buộc JSON không?** Không. Một tài nguyên có thể có biểu diễn JSON, XML hoặc định dạng khác phù hợp với client và server.

**Dễ trả lời sai:** “REST là dùng GET/POST và trả JSON.”

### Câu 02. Stateless nghĩa là gì? Một HTTP request và response gồm những gì?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Request có method, đích đến, header và có thể có body; response có status, header và có thể có body. Stateless theo REST nghĩa là mỗi request mang đủ ngữ cảnh cần thiết để server hiểu nó, không dựa vào trạng thái hội thoại của các request trước được giữ riêng cho client. Server vẫn lưu sản phẩm, đơn hàng và dữ liệu nghiệp vụ. Ví dụ, mỗi lần gọi API bảo vệ, client gửi thông tin xác thực theo cơ chế đã chọn.

```http
GET /api/products/42 HTTP/1.1
Host: api.example.test
Accept: application/json
```

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"id":42,"name":"Keyboard","price":500000}
```

**Đào sâu — 4 ý:**

1. **Stateless có cấm database hoặc cache không?** Không. Trạng thái tài nguyên và cache khác với ngữ cảnh hội thoại mà server phải nhớ để hiểu request tiếp theo.
2. **Server giữ session đăng nhập thì sao?** HTTP vẫn là giao thức stateless, nhưng ứng dụng có thể bổ sung session và trở thành stateful ở tầng ứng dụng; cách đó không thỏa ràng buộc stateless nghiêm ngặt của REST.
3. **Có bắt buộc JWT để stateless không?** Không. JWT chỉ là một cách biểu diễn token. Dùng JWT cũng không chứng minh toàn bộ ứng dụng không còn session hoặc trạng thái hội thoại.
4. **Stateless giúp mở rộng thế nào?** Request bớt phụ thuộc vào một server đã xử lý request trước. Tuy nhiên, database, khóa đồng thời và các dịch vụ dùng chung vẫn cần thiết kế phù hợp.

**Dễ trả lời sai:** “Stateless là server không lưu bất cứ dữ liệu gì.”

### Câu 03. Thiết kế URI cho API như thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Tôi đặt URI theo tài nguyên và dùng method để thể hiện thao tác. Ví dụ: `GET /api/products` lấy danh sách, `POST /api/products` tạo sản phẩm và `GET /api/products/42` lấy một sản phẩm. Tên số nhiều, chữ thường và cách viết nhất quán là quy ước dễ dùng, không phải luật cú pháp bắt buộc của REST. Query parameter phù hợp cho lọc, sắp xếp hoặc phân trang.

**Đào sâu — 4 ý:**

1. **Path và query khác nhau ở mục đích nào?** `/products/42` nhận diện một sản phẩm; `/products?category=book` lựa chọn danh sách theo điều kiện. Query cũng là một phần của URI.
2. **Khi nào dùng đường dẫn lồng nhau?** `/orders/10/items` thể hiện các dòng hàng thuộc đơn 10. Tránh lồng quá sâu nếu `/order-items/99` đã đủ rõ và có kiểm tra quyền.
3. **Hủy đơn hàng biểu diễn ra sao?** Có thể dùng `POST /orders/10/cancellations` để tạo yêu cầu hủy hoặc một endpoint hành động được mô tả rõ. Không nên ép nghiệp vụ phức tạp thành cập nhật field tùy ý.
4. **Có được đưa email hoặc token vào URL không?** Tránh dữ liệu nhạy cảm trong URL vì có thể xuất hiện trong log, lịch sử hoặc hệ thống trung gian. Token xác thực thường đi qua header thích hợp.

**Dễ trả lời sai:** Dùng `GET /deleteProduct?id=42` cho thao tác xóa.

### Câu 04. GET, POST, PUT, PATCH, DELETE, HEAD và OPTIONS dùng khi nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Tôi chọn method theo ý nghĩa thao tác, không chỉ theo việc có body hay không. Bảng dưới dùng tài nguyên sản phẩm làm ví dụ.

| Method | Mục đích | Ví dụ |
|---|---|---|
| GET | Đọc biểu diễn tài nguyên | Đọc sản phẩm 42 |
| POST | Yêu cầu tài nguyên đích xử lý nội dung; thường dùng tạo mới | Tạo sản phẩm trong collection |
| PUT | Tạo hoặc thay thế trạng thái tại URI đích theo hợp đồng | Thay thế dữ liệu có thể sửa của sản phẩm 42 |
| PATCH | Áp dụng tập thay đổi | Đổi giá sản phẩm 42 |
| DELETE | Xóa liên kết giữa URI và chức năng/tài nguyên hiện tại | Xóa sản phẩm 42 khỏi API |
| HEAD | Tương tự GET nhưng response không có body | Kiểm tra metadata của file |
| OPTIONS | Hỏi các khả năng giao tiếp với đích | Một phần của CORS preflight |

Ý nghĩa method được quy định trong [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html#section-9); PATCH có [đặc tả riêng](https://www.rfc-editor.org/rfc/rfc5789.html).

**Đào sâu — 4 ý:**

1. **POST có chỉ dùng để tạo không?** Không. Ví dụ tính báo giá phức tạp có thể dùng `POST /quotes`. Cần mô tả rõ kết quả và tác động nghiệp vụ.
2. **GET có nên nhận JSON body không?** Không nên thiết kế API công khai phụ thuộc vào GET body: nó không có ngữ nghĩa chung được định nghĩa và khả năng hỗ trợ qua client/proxy không nhất quán.
3. **DELETE có bắt buộc xóa vật lý trong database không?** Không. Có thể soft delete nếu hành vi nhìn từ API phù hợp hợp đồng, chẳng hạn tài nguyên không còn truy cập được qua endpoint thông thường.
4. **Gắn `@GetMapping` có bảo đảm chỉ đọc không?** Không. Nếu code trong method thay đổi đơn hàng thì chính code vi phạm ý nghĩa GET; annotation không ngăn hành vi đó.

**Dễ trả lời sai:** “Method nào cũng như nhau, miễn backend xử lý được.”

### Câu 05. Safe và idempotent khác nhau như thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Safe nghĩa là client không yêu cầu thay đổi trạng thái nghiệp vụ. Idempotent nghĩa là lặp lại cùng yêu cầu có tác động dự kiến lên server như thực hiện một lần. Theo ngữ nghĩa HTTP, GET/HEAD/OPTIONS là safe và idempotent; PUT/DELETE idempotent nhưng không safe; POST/PATCH không được bảo đảm idempotent. Đặc tính này giúp quyết định có thể retry thế nào khi mất response. [HTTP: safe và idempotent](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2).

**Đào sâu — 4 ý:**

1. **Xóa lần đầu trả 204, lần sau trả 404 có mất idempotent không?** Không. Tác động cuối vẫn là tài nguyên đã bị xóa. Idempotent không đòi status và body giống hệt nhau.
2. **GET có ghi access log thì còn safe không?** Có. Log hoặc thống kê phụ trợ không phải thay đổi nghiệp vụ mà client yêu cầu. Nhưng GET để thanh toán hoặc hủy đơn là sai ngữ nghĩa.
3. **PATCH có thể idempotent không?** Có. “Đặt giá bằng 100” có thể idempotent; “cộng giá thêm 100” thường không. Phải xét nội dung patch và cách triển khai.
4. **POST có thể hỗ trợ retry an toàn không?** Có thể dùng idempotency key theo hợp đồng API, lưu kết quả và chống xử lý trùng một cách nguyên tử. Chỉ đặt tên header mà không triển khai cơ chế lưu/kiểm tra thì chưa đủ.

**Dễ trả lời sai:** “Idempotent nghĩa là gọi nhiều lần luôn nhận cùng response.”

### Câu 06. PUT khác PATCH thế nào? Field bị thiếu hoặc null được xử lý ra sao?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** PUT thể hiện việc thay thế trạng thái tài nguyên đích theo biểu diễn và hợp đồng API; PATCH mô tả các thay đổi cần áp dụng. Khi sửa một field của hồ sơ, PATCH thường phù hợp hơn. Với PUT, không nên âm thầm coi tất cả field thiếu là “giữ nguyên” như một partial update. Các field do server quản lý như ID hoặc thời điểm tạo cần được mô tả riêng trong hợp đồng. [Đối chiếu PATCH và PUT](https://www.rfc-editor.org/rfc/rfc5789.html#section-2).

**Đào sâu — 4 ý:**

1. **Thiếu field khác gửi null không?** Có thể khác: thiếu nghĩa là không sửa, còn null là yêu cầu xóa giá trị. Đây phải là quy tắc được định nghĩa; DTO chỉ có field nullable thường không đủ để phân biệt hai trường hợp.
2. **JSON Merge Patch và JSON Patch là gì?** Merge Patch mô tả dữ liệu cần thay đổi, null có ý nghĩa loại bỏ member; JSON Patch là danh sách thao tác như `add`, `remove`, `replace`. Fresher chỉ cần phân biệt ý tưởng, không cần thuộc toàn bộ đặc tả.
3. **PUT vào ID chưa tồn tại thì sao?** Có thể tạo mới nếu API cho phép; hoặc từ chối theo hợp đồng cập nhật. Không phải mọi `@PutMapping` đều tự động tạo hoặc tự động báo 404.
4. **Một PATCH thay đổi nhiều field, có được cập nhật nửa chừng không?** Không nên để client thấy một phần patch đã thành công rồi phần còn lại lỗi. Đặc tả PATCH yêu cầu áp dụng toàn bộ tập thay đổi một cách nguyên tử; cập nhật DB thường cần transaction phù hợp.

**Dễ trả lời sai:** “PATCH luôn idempotent” hoặc “PUT bắt buộc gửi mọi cột database”.

### Câu 07. Nên chọn HTTP status code như thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Status phải phản ánh kết quả xử lý để client có hành động phù hợp. Trong API minh họa, tôi dùng các lựa chọn sau và công bố chúng trong hợp đồng. Một vài tình huống nghiệp vụ có nhiều lựa chọn hợp lý, cần nhất quán.

| Tình huống của API minh họa | Status lựa chọn |
|---|---|
| Đọc thành công hoặc cập nhật có trả dữ liệu | `200 OK` |
| Tạo xong sản phẩm | `201 Created`, thường kèm `Location` |
| Chấp nhận job nhưng chưa xử lý xong | `202 Accepted` |
| Xóa thành công, không gửi body | `204 No Content` |
| JSON hỏng hoặc input validation không đạt theo hợp đồng này | `400 Bad Request` |
| Thiếu/không hợp lệ thông tin xác thực cho API bảo vệ | `401 Unauthorized` |
| Danh tính đã được nhận diện nhưng không có quyền | `403 Forbidden` |
| Không có tài nguyên cần tìm | `404 Not Found` |
| Method không được hỗ trợ trên đích này | `405 Method Not Allowed` |
| Không có biểu diễn phù hợp `Accept` | `406 Not Acceptable` |
| SKU trùng hoặc trạng thái nghiệp vụ xung đột | `409 Conflict` |
| Điều kiện `If-Match` không đạt | `412 Precondition Failed` |
| Kiểu dữ liệu request không được hỗ trợ | `415 Unsupported Media Type` |
| Request vượt giới hạn tốc độ | `429 Too Many Requests` |
| Lỗi server ngoài dự kiến | `500 Internal Server Error` |

**Đào sâu — 4 ý:**

1. **Danh sách rỗng là 200 hay 404?** Với collection tồn tại nhưng không có phần tử phù hợp, chọn `200` và `[]` hoặc cấu trúc phân trang rỗng. Tìm một sản phẩm không tồn tại thường là `404`.
2. **Validation dùng 400 hay 422?** `400` phổ biến với Spring MVC; `422 Unprocessable Content` có thể dùng cho nội dung đúng cú pháp nhưng không xử lý được về mặt ngữ nghĩa. Đây là lựa chọn hợp đồng, không phải mọi lỗi nghiệp vụ đều phải 422.
3. **401 và 403 cần nhớ gì ngoài tên?** 401 gắn với yêu cầu xác thực và cần `WWW-Authenticate` phù hợp; 403 là từ chối thực hiện. Ứng dụng có thể dùng 404 để tránh lộ tài nguyên bảo vệ. Cấu hình form login có thể redirect thay vì trả 401.
4. **Có nên trả 200 rồi để `success:false` không?** Không nên cho lỗi HTTP thông thường: client, monitoring và cơ chế retry dễ hiểu sai. `204` cũng không được chứa JSON body; `202` chưa khẳng định nghiệp vụ đã hoàn tất.

**Dễ trả lời sai:** Bắt mọi exception rồi trả 200 hoặc trả tất cả lỗi thành 500.

### Câu 08. Content-Type và Accept khác nhau thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** `Content-Type` mô tả định dạng của body trong chính thông điệp đang gửi. `Accept` trong request mô tả các định dạng response mà client chấp nhận. Ví dụ, client gửi JSON với `Content-Type: application/json` và muốn nhận JSON với `Accept: application/json`. Trong Spring MVC, `consumes` giới hạn media type đầu vào, còn `produces` giới hạn media type đầu ra của mapping. [Spring MVC: request mapping](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html).

**Đào sâu — 4 ý:**

1. **Gửi XML tới endpoint chỉ nhận JSON thì sao?** Thường là `415`. Nếu `Content-Type` đã là JSON nhưng cú pháp JSON bị hỏng thì thường là `400`, không phải cùng một lỗi.
2. **Client chỉ chấp nhận XML, server chỉ trả JSON thì sao?** Có thể nhận `406`. Cần phân biệt không đọc được request với không tạo được response theo yêu cầu.
3. **Ai chuyển Java object thành JSON?** `HttpMessageConverter` phù hợp đảm nhiệm việc đọc/ghi body; trong Spring Boot 3, JSON thường được xử lý qua Jackson. `produces` không tự cài một converter chưa có.
4. **Có phải request nào cũng cần Content-Type?** Không. Khi không có body, thường không cần header mô tả body. `Content-Type` của response có body giúp client biết cách đọc dữ liệu nhận về.

**Dễ trả lời sai:** “Accept là kiểu dữ liệu client đang gửi lên.”

### Câu 09. Một response lỗi tốt nên có những thông tin gì?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Response lỗi cần status phù hợp, mô tả dễ hiểu và mã lỗi ổn định để client xử lý. Với lỗi input, nên chỉ ra field nào sai; với lỗi hệ thống, có thể thêm trace ID để tra log. Có thể dùng Problem Details, có các trường như `type`, `title`, `status`, `detail`, `instance` và cho phép mở rộng. Không gửi stack trace, câu SQL hoặc bí mật nội bộ cho client. [Problem Details — RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html).

Ví dụ minh họa, trả với `Content-Type: application/problem+json` và HTTP status 400:

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Dữ liệu sản phẩm chưa hợp lệ.",
  "instance": "/api/products",
  "code": "VALIDATION_FAILED",
  "errors": [{"field": "price", "message": "Phải lớn hơn 0"}]
}
```

**Đào sâu — 4 ý:**

1. **Tại sao cần mã lỗi riêng nếu đã có status?** `409` là nhóm kết quả chung; `SKU_ALREADY_EXISTS` giúp client chọn thông báo hoặc cách xử lý cụ thể. `code` trong ví dụ là phần mở rộng tự định nghĩa.
2. **Có nên dùng message làm điều kiện trong frontend không?** Tránh so sánh chuỗi mô tả vì nội dung có thể thay đổi hoặc được dịch. Dùng status và mã lỗi đã công bố.
3. **Lỗi kỹ thuật có cần chi tiết để sửa không?** Có, nhưng chi tiết nên nằm trong log được kiểm soát. Client nhận thông báo phù hợp và trace ID không chứa dữ liệu nhạy cảm.
4. **Nếu body ghi status 400 nhưng HTTP trả 200?** Đó là hợp đồng không nhất quán. Client và hạ tầng nhìn HTTP status nên không thể chỉ sửa một field trong JSON.

**Dễ trả lời sai:** Trả trực tiếp `exception.getMessage()` cho mọi lỗi.

### Câu 10. Thiết kế phân trang, lọc và sắp xếp như thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Ví dụ `GET /api/products?page=0&size=20&sort=name,asc&category=book`. API phải công bố page bắt đầu từ 0 hay 1, giới hạn size và các field được phép lọc/sort. Response có danh sách cùng thông tin giúp client biết còn dữ liệu hay không. Không nên trả toàn bộ bảng chỉ vì lúc phát triển mới có ít bản ghi.

**Đào sâu — 4 ý:**

1. **Vì sao phải có giới hạn size?** `size=1000000` có thể tiêu tốn bộ nhớ và thời gian truy vấn. Ví dụ quy định `1 <= size <= 100`, dữ liệu ngoài miền trả lỗi 400 theo hợp đồng.
2. **Sort chỉ theo tên có đủ ổn định không?** Nếu nhiều sản phẩm cùng tên, thêm khóa phân biệt như ID. Thứ tự rõ ràng giúp hạn chế dữ liệu lặp hoặc bỏ sót do thứ tự không xác định.
3. **Offset/page và cursor khác nhau thế nào?** Page dễ nhảy đến số trang; cursor tiếp tục từ một mốc như `(createdAt,id)`. Cursor hữu ích với tập lớn nhưng cần thứ tự và quy tắc cursor rõ ràng; không cần tự triển khai ở mức intern.
4. **Có bắt buộc trả tổng số bản ghi không?** Không. Tổng số có thể cần truy vấn count tốn chi phí. Nếu màn hình chỉ cần “còn trang sau”, cấu trúc có `hasNext` có thể đủ.

**Dễ trả lời sai:** Nhận trực tiếp mọi tên cột và ghép chúng vào SQL.

### Câu 11. HTTP cache và ETag dùng để làm gì?

**Mức độ:** Mở rộng.

**Trả lời mẫu:** Cache cho phép tái sử dụng response theo quy tắc, giúp giảm tải và thời gian chờ. `Cache-Control` mô tả chính sách; `ETag` là giá trị đại diện cho một phiên bản biểu diễn. Với GET/HEAD có điều kiện, client có thể gửi `If-None-Match`; nếu ETag khớp, server trả `304` để tái sử dụng bản đã cache. Với method khác, điều kiện này không đạt dẫn đến `412`, không phải 304. [HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html), [ngữ nghĩa If-None-Match](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2).

**Đào sâu — 4 ý:**

1. **`no-cache` có phải cấm lưu không?** Không. Có thể lưu nhưng phải kiểm tra lại trước khi tái sử dụng theo quy tắc. `no-store` yêu cầu không lưu response này.
2. **`private` và `public` khác nhau thế nào?** `private` giới hạn việc lưu ở cache riêng như trình duyệt; `public` có thể cho phép cache dùng chung. Không đánh dấu public tùy tiện cho dữ liệu từng người dùng.
3. **`max-age=60` có nghĩa dữ liệu luôn mới không?** Không. Response có thể được tái sử dụng khi còn fresh theo thời hạn. Nếu sản phẩm đổi giá sau 5 giây, client có thể vẫn đọc bản cũ nếu chưa có cơ chế khác.
4. **HTTP cache có giống `@Cacheable` không?** Không. `@Cacheable` cache kết quả gọi method ở phía ứng dụng. HTTP cache là cơ chế trao đổi giữa client, intermediary và server qua giao thức.

**Dễ trả lời sai:** Trả 304 rồi vẫn kèm lại toàn bộ JSON body.

### Câu 12. Authentication khác authorization thế nào? JWT có vai trò gì?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Authentication xác minh danh tính; authorization quyết định danh tính đó được làm gì. Ví dụ, đăng nhập thành công không có nghĩa được xem mọi đơn hàng. JWT là một định dạng token; API dùng JWT phải kiểm tra token hợp lệ rồi vẫn kiểm tra quyền. Ở mức fresher, tôi ưu tiên dùng Spring Security và cơ chế đã được cấu hình đúng thay vì tự viết bộ kiểm tra token. [OWASP: bảo vệ REST API](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).

**Đào sâu — 4 ý:**

1. **JWT có mặc nhiên mã hóa dữ liệu không?** Không. JWT dạng ký thường dùng chỉ bảo vệ tính toàn vẹn; payload có thể đọc được. Không đặt mật khẩu hay bí mật vào payload chỉ vì có chữ ký.
2. **Kiểm tra token cần chú ý gì?** Kiểm tra chữ ký bằng khóa và thuật toán được tin cậy, thời hạn, issuer/audience theo hệ thống. Chỉ decode rồi tin `role` là chưa xác thực.
3. **Kiểm tra role USER đã đủ cho `/orders/42` chưa?** Chưa. Cần kiểm tra quyền trên chính đơn 42, ví dụ chủ sở hữu hoặc người được phân quyền. Đây là kiểm tra ở cấp tài nguyên.
4. **Có HTTPS rồi thì không cần kiểm tra quyền?** Sai. HTTPS bảo vệ đường truyền; quyền truy cập và giới hạn dữ liệu response vẫn là trách nhiệm ứng dụng.

**Dễ trả lời sai:** “Có token hợp lệ là được truy cập mọi endpoint.”

### Câu 13. CORS khác CSRF thế nào? Vì sao Postman chạy nhưng trình duyệt lỗi?

**Mức độ:** Cốt lõi; chi tiết cấu hình là mở rộng.

**Trả lời mẫu:** CORS là cơ chế trình duyệt dùng để quyết định JavaScript ở origin khác có được truy cập response hay không, và với một số request có bước preflight. Origin xét scheme, host và port. Postman không bị ràng buộc như JavaScript trong trình duyệt nên có thể gọi thành công. CSRF là nguy cơ trang khác khiến trình duyệt gửi request ngoài ý muốn kèm thông tin xác thực tự động như cookie. CORS không thay thế biện pháp chống CSRF. [Spring MVC: CORS](https://docs.spring.io/spring-framework/reference/web/webmvc-cors.html), [Spring Security: CSRF](https://docs.spring.io/spring-security/reference/6.5/servlet/exploits/csrf.html).

**Đào sâu — 4 ý:**

1. **Preflight là gì?** Trình duyệt có thể gửi OPTIONS hỏi server có cho phép origin, method và header dự định dùng không. Request cross-origin dùng `Authorization` hoặc `Content-Type: application/json` thường cần preflight.
2. **CORS chặn được mọi request từ bên ngoài không?** Không. Một số request có thể được gửi trước khi browser chặn quyền đọc response; client ngoài trình duyệt cũng không bị chính sách này kiểm soát. Backend vẫn cần xác thực và phân quyền.
3. **Dùng JWT thì có thể tắt CSRF luôn không?** Không kết luận chỉ từ định dạng token. JWT trong cookie tự gửi vẫn có nguy cơ CSRF; bearer token chỉ gắn thủ công vào Authorization và không có cơ chế xác thực tự gửi khác thường có mô hình rủi ro khác.
4. **Cấu hình CORS cần tránh gì?** Với request có credentials, không dùng `Access-Control-Allow-Origin: *`. Chọn origin tin cậy và cấu hình nhất quán với Spring Security; không mở mọi origin chỉ để hết thông báo lỗi.

**Dễ trả lời sai:** “CORS là cơ chế xác thực” hoặc “REST API luôn được tắt CSRF”.

### Câu 14. API contract, OpenAPI và versioning có tác dụng gì?

**Mức độ:** Mở rộng.

**Trả lời mẫu:** API contract mô tả endpoint, method, input, output, lỗi và điều kiện sử dụng để các bên triển khai nhất quán. OpenAPI là cách mô tả HTTP API bằng định dạng có thể đọc bằng máy; các công cụ Swagger có thể hỗ trợ hiển thị hoặc làm việc với mô tả đó. Versioning giúp quản lý những thay đổi không tương thích, nhưng không thay thế việc giữ hợp đồng ổn định. [OpenAPI Specification](https://spec.openapis.org/oas/v3.1.1.html).

**Đào sâu — 4 ý:**

1. **Thay đổi nào thường làm hỏng client?** Đổi tên/xóa field, đổi kiểu dữ liệu, thêm input bắt buộc hoặc đổi ý nghĩa status mà không phối hợp. Thêm field output thường ít rủi ro hơn nhưng vẫn cần xét client parse nghiêm ngặt.
2. **Nên đặt version ở đâu?** Có thể dùng đường dẫn `/api/v1/products` hoặc header/media type. Với bài thực hành fresher, path dễ nhìn và dễ thử; không phải quy định bắt buộc của REST.
3. **Có Swagger UI là tài liệu đã đúng chưa?** Chưa. Ví dụ, lỗi 409 hoặc điều kiện phân quyền có thể chưa được mô tả. Cần đối chiếu mô tả với hành vi và test thực tế.
4. **Khi thay hợp đồng nên làm gì?** Xác định client chịu ảnh hưởng, công bố thay đổi, có thời gian chuyển đổi khi cần và kiểm thử tương thích. Không tự đổi ý nghĩa field cũ chỉ vì tên field giữ nguyên.

**Dễ trả lời sai:** “Mỗi lần thêm field đều phải nâng major version.”

## B. Web MVC và Spring MVC

### Câu 15. MVC là gì? Spring MVC, Spring Boot và REST liên quan thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** MVC tách trách nhiệm thành Model chứa dữ liệu/trạng thái phục vụ xử lý và hiển thị, View trình bày kết quả, Controller tiếp nhận input và điều phối. Spring MVC là web framework dựa trên Servlet, có thể phục vụ HTML lẫn API trả dữ liệu. Spring Boot hỗ trợ cấu hình và khởi chạy ứng dụng Spring thuận tiện hơn. REST là phong cách kiến trúc API; không nằm cùng cấp khái niệm với Spring Boot. [Spring Web MVC](https://docs.spring.io/spring-framework/reference/web/webmvc.html).

**Đào sâu — 4 ý:**

1. **Model có phải luôn là JPA Entity không?** Không. Đối tượng `Model` trong Spring MVC thường chứa dữ liệu truyền cho view; dữ liệu đó có thể là DTO. Khái niệm Model trong mẫu MVC cũng rộng hơn một class entity.
2. **Controller–Service–Repository có chính là MVC không?** Không. Đây là cách phân lớp xử lý bên trong ứng dụng; MVC phân tách tương tác và trình bày. Hai cách tổ chức có thể cùng tồn tại.
3. **API JSON có cần ViewResolver không?** Luồng `@ResponseBody` thường dùng message converter để ghi body, không tìm template qua ViewResolver. Spring MVC vẫn là framework xử lý request.
4. **Spring WebFlux có phải tên khác của Spring MVC không?** Không. WebFlux là stack reactive khác. Fresher học MVC cần nắm Servlet và luồng MVC trước; không mặc định reactive luôn nhanh hơn.

**Dễ trả lời sai:** “Dùng REST thì không còn dùng Spring MVC.”

### Câu 16. Một request đi qua Spring MVC như thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Servlet container nhận request; filter chain xử lý trước khi request đến `DispatcherServlet`. DispatcherServlet đóng vai trò front controller, dùng `HandlerMapping` để tìm handler và `HandlerAdapter` để thực thi handler tương ứng. Spring chuẩn bị tham số, chuyển đổi/validate dữ liệu rồi gọi controller khi phù hợp. Kết quả được ghi ra body hoặc render qua view tùy kiểu trả về. Khi có lỗi, cơ chế exception resolver có thể chuyển lỗi thành response. [DispatcherServlet](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html).

Sơ đồ rút gọn cho request đồng bộ thành công; các bước có thể kết thúc sớm hoặc chuyển sang xử lý lỗi:

```mermaid
flowchart TD
    A[Client] --> B[Servlet container và Filter chain]
    B --> C[DispatcherServlet]
    C --> D[HandlerMapping tìm handler và interceptor]
    D --> E[Interceptor preHandle]
    E --> F[HandlerAdapter: binding và validation]
    F --> G[Controller gọi Service và Repository]
    G --> H{Kiểu kết quả}
    H -->|ResponseBody hoặc ResponseEntity| I[HttpMessageConverter ghi body]
    H -->|Tên view và Model| J[ViewResolver tìm View rồi render]
    I --> K[HTTP response về Client]
    J --> K
```

**Đào sâu — 4 ý:**

1. **DispatcherServlet có tự làm toàn bộ nghiệp vụ không?** Không. Nó điều phối các thành phần chuyên trách. Controller/service mới chứa logic của ứng dụng theo phân công trách nhiệm.
2. **HandlerMapping khác HandlerAdapter thế nào?** Mapping tìm “ai xử lý”; adapter biết “gọi handler đó theo cách nào”. Fresher chỉ cần hiểu hai vai trò, không cần thuộc danh sách implementation.
3. **JSON sai thì controller có được gọi không?** Thường không. Đọc body hoặc validation có thể thất bại ngay trong bước chuẩn bị tham số, trước khi vào method controller.
4. **Filter hoặc interceptor có thể chặn sớm không?** Có. Filter có thể không gọi tiếp chain; interceptor `preHandle` có thể trả false. Vì vậy đặt breakpoint ở controller không đủ để kết luận request chưa tới ứng dụng.

**Dễ trả lời sai:** “Request luôn đi thẳng vào controller rồi mới được validate.”

### Câu 17. @Controller khác @RestController thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** `@Controller` đánh dấu controller; với method trả String trong luồng MVC thông thường, String có thể là tên view. `@RestController` kết hợp `@Controller` và `@ResponseBody`, nên giá trị trả về được xử lý thành response body. Nó không có nghĩa mọi response chắc chắn là JSON: định dạng còn phụ thuộc kiểu dữ liệu, converter và content negotiation. [Spring: @ResponseBody](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responsebody.html).

```java
// Bên trong class @Controller:
@GetMapping("/products-page")
public String page() {
    return "products"; // Tên view, nếu cấu hình view phù hợp.
}

// Bên trong class @RestController:
@GetMapping(value = "/ping", produces = "text/plain")
public String ping() {
    return "pong"; // Nội dung response.
}
```

**Đào sâu — 4 ý:**

1. **@Controller có trả JSON được không?** Có. Thêm `@ResponseBody` cho method hoặc dùng kiểu trả về như `ResponseEntity` để điều khiển response.
2. **@RestController trả DTO thì ai tạo JSON?** Converter JSON phù hợp, thường dựa trên Jackson trong Boot 3. Annotation chỉ đưa kết quả vào luồng ghi body.
3. **Có nên ghép chuỗi JSON bằng tay không?** Thường không. Trả DTO giúp kiểm soát cấu trúc và để thư viện xử lý escaping, kiểu dữ liệu và serialization.
4. **Trả `"redirect:/products"` từ REST controller có redirect không?** Trong luồng trả String có `@ResponseBody`, đó thường là nội dung body. Redirect HTTP cần status 3xx và `Location` hoặc cơ chế redirect phù hợp.

**Dễ trả lời sai:** “@RestController chỉ dùng để trả JSON và tự thêm toàn bộ logic REST.”

### Câu 18. @RequestMapping và các annotation mapping cụ thể hoạt động ra sao?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** `@RequestMapping` khai báo điều kiện chọn handler, có thể gồm path, method, parameter, header và media type. Các annotation như `@GetMapping`, `@PostMapping` là dạng chuyên biệt cho HTTP method. Tôi thường khai báo prefix ở class và path chi tiết ở method để API dễ đọc. [Spring MVC: mapping requests](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html).

```java
@RestController
@RequestMapping("/api/products")
class ProductLookupController {
    @GetMapping("/{id}")
    public String find(@PathVariable("id") long id) {
        return "Product " + id; // Chỉ minh họa routing, không phải API sản phẩm đầy đủ.
    }
}
```

**Đào sâu — 4 ý:**

1. **URL hoàn chỉnh của method trên là gì?** `GET /api/products/{id}`, cộng thêm context path nếu ứng dụng có cấu hình. URL trong code chưa chắc bao gồm prefix do gateway đưa vào.
2. **@RequestMapping không ghi method có nghĩa GET không?** Không. Nó không tự giới hạn vào GET. Nên khai báo method rõ khi endpoint có một hành vi cụ thể.
3. **Hai method có cùng mapping thì sao?** Mapping trùng hoặc không phân biệt được có thể gây lỗi ambiguous mapping khi khởi động hoặc khi chọn handler tùy trường hợp. Đổi tên Java method không giải quyết được điều kiện HTTP bị trùng.
4. **`/products/search` có bị coi là ID không?** Mapping literal thường cụ thể hơn `/{id}`. Dù vậy cần thiết kế đường dẫn rõ và kiểm thử, không dựa vào thứ tự khai báo method.

**Dễ trả lời sai:** Cho rằng tên Java method quyết định URL hoặc HTTP method.

### Câu 19. @PathVariable, @RequestParam, @RequestBody và @ModelAttribute khác nhau thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Chọn annotation theo nguồn dữ liệu. Ví dụ tìm sản phẩm dùng path variable, phân trang dùng query parameter, tạo sản phẩm từ JSON dùng request body, còn form HTML thường bind vào model attribute.

| Annotation | Cách dùng điển hình |
|---|---|
| `@PathVariable("id")` | Đọc `42` trong `/products/42` |
| `@RequestParam("page")` | Đọc query parameter hoặc form parameter |
| `@RequestBody` | Đọc body qua message converter, ví dụ JSON thành DTO |
| `@ModelAttribute` | Bind request values vào object, thường dùng cho form/query |
| `@RequestHeader("X-Request-ID")` | Đọc một HTTP header |
| `@RequestPart` | Đọc một phần của multipart, có thể chuyển JSON part thành DTO |

Đối chiếu cơ chế [@RequestBody](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/requestbody.html) và [@ModelAttribute](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/modelattrib-method-args.html).

**Đào sâu — 4 ý:**

1. **Có thể dùng hai @RequestBody để đọc hai object không?** Không thiết kế như vậy. Một request có một body; tạo DTO bao chứa hai object, hoặc dùng multipart với các part rõ ràng.
2. **Query parameter có bắt buộc không?** `@RequestParam` mặc định thường là required; có thể cấu hình `required=false`, dùng `Optional` hoặc `defaultValue`. Khi có default, cần kiểm tra cả miền giá trị hợp lệ.
3. **`/products/abc` nhưng id là long thì sao?** Đường dẫn có thể match `/{id}` nhưng chuyển kiểu thất bại, thường dẫn đến 400. Đây khác trường hợp ID hợp lệ về cú pháp nhưng không có trong DB.
4. **Upload file làm thế nào?** Thường dùng `multipart/form-data`, `MultipartFile` qua `@RequestParam`/`@RequestPart`. Giới hạn dung lượng và kiểm tra nội dung; không tin hoàn toàn tên file hoặc Content-Type do client khai báo.

**Dễ trả lời sai:** “@RequestParam chỉ đọc URL, không đọc form data.”

### Câu 20. Vì sao API nên dùng DTO thay vì nhận và trả thẳng Entity?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** DTO mô tả dữ liệu vào/ra theo hợp đồng API; Entity mô tả dữ liệu lưu trữ và quan hệ persistence. Tách hai loại giúp kiểm soát field client được sửa, field được trả và giảm phụ thuộc giữa API với cấu trúc database. Ví dụ tạo user chỉ nhận tên/email, không nhận tùy ý `role`, `enabled` hoặc `balance` từ client. Với dự án nhỏ có thể đơn giản hóa, nhưng phải hiểu rủi ro.

**Đào sâu — 4 ý:**

1. **Trả Entity có thể lộ gì?** Mật khẩu băm, cờ quản trị hoặc dữ liệu quan hệ ngoài nhu cầu. Không nên coi việc thêm vài annotation ẩn field là thay thế hoàn toàn việc thiết kế response.
2. **Lazy loading ảnh hưởng ra sao?** Serialize quan hệ chưa tải có thể phát sinh query ngoài dự kiến hoặc lỗi khi không còn persistence context phù hợp. Quan hệ hai chiều còn có nguy cơ vòng lặp serialization.
3. **Request DTO và response DTO có cần giống nhau không?** Không. Request tạo sản phẩm không cần ID do server sinh; response có thể gồm ID và các thông tin đã được tính toán.
4. **DTO có tự bảo đảm an toàn không?** Không. Vẫn cần validation, phân quyền và mapping có chủ đích. DTO có field `role` rồi copy mọi field vào Entity vẫn có thể tạo lỗ hổng.

**Dễ trả lời sai:** “Entity có sẵn rồi, trả luôn sẽ không có tác dụng phụ.”

### Câu 21. Validation trong Spring MVC dùng thế nào? @Valid và @Validated khác gì?

**Mức độ:** Cốt lõi; validation groups và method validation là mở rộng.

**Trả lời mẫu:** Tôi đặt constraint trên request DTO, rồi dùng `@Valid @RequestBody` để yêu cầu kiểm tra khi Spring đọc input; ứng dụng cần Bean Validation provider, thường qua starter validation. `@Valid` thuộc Jakarta Validation và hỗ trợ validate object lồng nhau. `@Validated` là annotation của Spring, có thể chỉ định nhóm validation và tham gia method validation tùy vị trí/cấu hình. [Spring MVC: validation](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html).

```java
// Các import: jakarta.validation.constraints.* và java.math.BigDecimal.
public record CreateProductRequest(
    @NotBlank String name,
    @NotBlank String sku,
    @NotNull @Positive BigDecimal price
) {}
```

**Đào sâu — 4 ý:**

1. **@NotNull, @NotEmpty và @NotBlank khác nhau thế nào?** NotNull chỉ cấm null; NotEmpty còn cấm rỗng trên kiểu được hỗ trợ; NotBlank dành cho chuỗi và cấm chuỗi chỉ có khoảng trắng. Chọn constraint đúng kiểu dữ liệu.
2. **Vì sao price có cả @NotNull lẫn @Positive?** `@Positive` không thay thế yêu cầu bắt buộc có giá trị: null được coi hợp lệ với constraint này. Kết hợp hai annotation để giá phải có và lớn hơn 0. [Jakarta Validation: Positive](https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/Positive.html).
3. **SKU không trùng có kiểm tra bằng annotation đơn giản là đủ không?** Không. Kiểm tra nghiệp vụ có thể cần DB; hai request vẫn có thể cùng vượt qua bước kiểm tra. Cần unique constraint ở DB và xử lý xung đột phù hợp.
4. **Lỗi validation luôn là một exception duy nhất?** Không. DTO body thường phát sinh `MethodArgumentNotValidException`; từ Spring 6.1, constraint trực tiếp trên tham số có thể đi qua `HandlerMethodValidationException`. `@Validated` ở cấp class có thể đưa xử lý qua AOP; không thêm máy móc khi muốn dùng cơ chế MVC tích hợp.

**Dễ trả lời sai:** Chỉ thêm annotation trên DTO mà không có provider/điểm kích hoạt validation, hoặc coi validation input đã thay thế mọi luật nghiệp vụ.

### Câu 22. Xử lý exception tập trung trong Spring MVC như thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Tôi dùng `@ExceptionHandler` để ánh xạ exception sang response và `@RestControllerAdvice` để chia sẻ cách xử lý cho nhiều controller. Ví dụ `ProductNotFoundException` thành 404, xung đột SKU thành 409, input không hợp lệ thành 400. Spring có `ProblemDetail` và `ResponseEntityExceptionHandler` hỗ trợ xây dựng response lỗi nhất quán. [Spring: error responses](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html).

**Đào sâu — 4 ý:**

1. **@ControllerAdvice khác @RestControllerAdvice thế nào?** Bản Rest kết hợp advice với `@ResponseBody`, thuận tiện để trả dữ liệu lỗi. Advice thông thường còn có thể phục vụ luồng view.
2. **Có nên catch Exception trong mọi controller?** Không nên lặp lại cùng một logic. Bắt ở nơi có thể xử lý hoặc chuyển thành lỗi có ý nghĩa; để advice thống nhất phần HTTP. Handler tổng quát vẫn cần log và giữ đúng ý nghĩa lỗi.
3. **Advice có tự bắt mọi lỗi trong filter không?** Không. Lỗi trong filter chain trước DispatcherServlet thường cần xử lý tại filter hoặc cơ chế Spring Security như authentication entry point/access denied handler.
4. **Có thể viết `@ExceptionHandler(Exception.class)` rồi trả 500 cho tất cả không?** Có thể gây sai status cho lỗi đọc JSON, validation hoặc lỗi request khác. Nên xử lý lỗi dự kiến cụ thể; nếu dùng base `ResponseEntityExceptionHandler`, mở rộng đúng method thay vì tạo handler trùng.

**Dễ trả lời sai:** “Global exception handler bảo đảm bắt được mọi lỗi ở mọi thread và mọi tầng.”

### Câu 23. Khi nào nên dùng ResponseEntity?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** `ResponseEntity<T>` biểu diễn body cùng status và header của HTTP response. Tôi dùng khi cần điều khiển những phần đó, chẳng hạn tạo sản phẩm trả 201 cùng `Location`, hoặc xóa trả 204. Nếu endpoint GET chỉ trả DTO với 200 thì trả trực tiếp DTO cũng đủ, không bắt buộc bọc mọi response. [Spring: ResponseEntity](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html).

```java
// product là ProductResponse đã được service tạo thành công.
return ResponseEntity
    .created(URI.create("/api/products/" + product.id()))
    .body(product);
```

**Đào sâu — 4 ý:**

1. **ResponseEntity có phải một wrapper xuất hiện trong JSON không?** Không. Status/header trở thành metadata HTTP; chỉ body được chuyển đổi thành nội dung response theo converter.
2. **Muốn trả 204 thì viết thế nào?** `ResponseEntity.noContent().build()`. Không thêm thông báo JSON vào body của 204.
3. **@ResponseStatus có thay được ResponseEntity không?** Với status cố định, có thể dùng `@ResponseStatus`. Khi status hoặc header phụ thuộc kết quả xử lý, ResponseEntity thường rõ hơn.
4. **Service có nên trả ResponseEntity không?** Thông thường service trả dữ liệu hoặc kết quả nghiệp vụ; controller quyết định HTTP. Điều này giúp service dùng lại trong job hoặc luồng không có HTTP.

**Dễ trả lời sai:** “Không dùng ResponseEntity thì không viết được REST API.”

### Câu 24. Controller, Service, Repository và dependency injection nên phân trách nhiệm thế nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Controller tiếp nhận input và ánh xạ kết quả sang HTTP; service thực hiện nghiệp vụ; repository chịu trách nhiệm truy cập dữ liệu. Tôi thường inject dependency qua constructor để khai báo rõ những thành phần cần có và dễ thay bằng mock khi test. Transaction cho một thao tác nghiệp vụ nhiều bước thường được đặt ở service. Đây là cách tổ chức phổ biến, không phải số tầng bắt buộc cho mọi ứng dụng.

**Đào sâu — 4 ý:**

1. **Controller gọi thẳng repository có luôn sai không?** Không phải luật cấm tuyệt đối. Nhưng khi có kiểm tra quyền, tính tiền, transaction hoặc logic dùng lại, service là chỗ phù hợp hơn để tập trung nghiệp vụ.
2. **Có cần interface cho mọi service không?** Không. Dùng interface khi có lợi ích như nhiều implementation hoặc ranh giới cần tách rõ. Tạo interface chỉ để đủ bộ tên không tự cải thiện thiết kế.
3. **Một constructor có cần @Autowired không?** Với bean Spring chỉ có một constructor, thường không cần thêm annotation. Các dependency vẫn phải được Spring quản lý hoặc cung cấp phù hợp.
4. **@Transactional có bảo đảm mọi thao tác bên ngoài cũng rollback không?** Không. Transaction DB không tự thu hồi email đã gửi hoặc API thanh toán đã gọi. Với proxy mặc định, self-invocation cũng là điểm cần lưu ý; fresher chỉ cần nhận biết giới hạn. [Spring: @Transactional và proxy](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html).

**Dễ trả lời sai:** Đưa toàn bộ tính tiền, SQL và xử lý HTTP vào một method controller dài.

### Câu 25. Filter, Interceptor và AOP khác nhau ở đâu?

**Mức độ:** Mở rộng.

**Trả lời mẫu:** Filter thuộc Servlet, bao quanh phần xử lý downstream theo mapping; interceptor thuộc Spring MVC, làm việc với handler đã được chọn; Spring AOP can thiệp lời gọi method của bean qua proxy. Chọn công cụ theo vị trí cần can thiệp. Ví dụ filter cho xử lý HTTP xuyên suốt, interceptor cho thông tin gắn với handler và AOP cho logging hoặc transaction ở service. [Spring MVC: interception](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/handlermapping-interceptor.html).

**Đào sâu — 4 ý:**

1. **Spring Security nằm ở đâu?** Servlet security dựa trên filter chain. Không nên tự thay bằng interceptor kiểm tra token sơ sài; cấu hình bảo mật cần bao phủ đúng các request. [Spring Security architecture](https://docs.spring.io/spring-security/reference/6.5/servlet/architecture.html).
2. **Interceptor có những hook nào?** `preHandle` trước handler, `postHandle` sau xử lý handler thành công, `afterCompletion` khi quá trình xử lý hoàn tất. Luồng exception/async có khác biệt, không giả định mọi hook luôn chạy.
3. **Sửa body JSON ở postHandle có phù hợp không?** Không đáng tin vì với ResponseBody/ResponseEntity, response có thể đã được ghi/commit trước đó. Cân nhắc `ResponseBodyAdvice` nếu cần can thiệp body theo cơ chế MVC.
4. **AOP có tự chặn mọi lời gọi method không?** Không. Spring AOP dựa vào proxy và phạm vi join point của nó; lời gọi nội bộ trong cùng object thường không đi qua proxy. Không nhầm với filter bắt request HTTP.

**Dễ trả lời sai:** “Filter, interceptor và AOP là ba tên cho cùng một cơ chế.”

### Câu 26. Controller có được tạo mới cho mỗi request không? Thread safety cần chú ý gì?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Spring bean mặc định có scope singleton, nghĩa là một instance cho một bean definition trong một container; controller thường cũng vậy. Nhiều request có thể đồng thời sử dụng cùng instance. Vì thế tôi không lưu dữ liệu của request hiện tại, như `currentUserId`, trong field mutable của controller. Dữ liệu riêng từng request nên nằm ở tham số, biến cục bộ hoặc cơ chế scope phù hợp. [Spring: bean scopes](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html).

**Đào sâu — 4 ý:**

1. **Field `private final ProductService service` có nguy hiểm không?** Đây là dependency dùng chung bình thường. Tuy nhiên `final` chỉ cố định reference, không tự làm mọi trạng thái bên trong service trở nên thread-safe.
2. **Biến local có tự an toàn tuyệt đối không?** Reference local riêng từng lần gọi, nhưng có thể trỏ tới object dùng chung. Cần xét object được chia sẻ và thao tác thay đổi nó.
3. **Đặt `synchronized` lên controller có giải quyết hết không?** Không. Nó có thể hạn chế throughput và chỉ khóa trong một instance/JVM; không giải quyết nhiều server cùng cập nhật một DB.
4. **Có thể dùng scope request không?** Có, nhưng chỉ dùng khi cần trạng thái theo request và hiểu vòng đời. Controller không giữ trạng thái request vẫn là cách đơn giản, dễ kiểm thử cho đa số API.

**Dễ trả lời sai:** “Spring tự làm mọi bean thread-safe.”

### Câu 27. Model, ViewResolver, form validation, forward và redirect dùng thế nào trong web MVC?

**Mức độ:** Cốt lõi với web render HTML; PRG là mở rộng.

**Trả lời mẫu:** Với trang HTML, controller đưa dữ liệu vào `Model` và trả tên view; ViewResolver tìm view phù hợp, chẳng hạn template Thymeleaf. Form thường bind vào DTO qua `@ModelAttribute`; khi validation lỗi, trả lại form và thông tin lỗi. Forward tiếp tục xử lý phía server bằng cùng request; redirect gửi response để client tạo request mới. Sau submit thành công, mô hình Post/Redirect/Get giúp refresh trang không gửi lại POST vừa thực hiện. [Spring: redirect attributes](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/redirecting-passing-data.html).

```java
// Bên trong @Controller; ProductForm là DTO của form.
@PostMapping("/products/new")
public String submit(
        @Valid @ModelAttribute("form") ProductForm form,
        BindingResult errors,
        RedirectAttributes redirectAttributes) {
    if (errors.hasErrors()) {
        return "products/new";
    }
    productService.createFromForm(form);
    redirectAttributes.addFlashAttribute("message", "Đã tạo sản phẩm");
    return "redirect:/products";
}
```

**Đào sâu — 4 ý:**

1. **BindingResult phải nằm ở đâu?** Ngay sau model attribute cần nhận kết quả binding/validation. Nó giúp controller xử lý lỗi form và render lại thay vì luôn trả lỗi API.
2. **Model có tự đi theo redirect không?** Không nên dựa vào nó như một object giữ nguyên xuyên request; một số model attribute có thể bị đưa vào URL tùy cấu hình. Dùng `RedirectAttributes` và flash attribute có chủ đích.
3. **PRG có ngăn mọi đơn hàng trùng không?** Không. Nó giảm việc resubmit do refresh trang đích, nhưng không thay thế kiểm soát double click, retry mạng hoặc idempotency ở server.
4. **Redirect nào phù hợp sau POST?** `303 See Other` biểu đạt rõ việc chuyển sang đọc URI khác bằng GET; redirect mặc định của framework có thể là 302. `307/308` giữ nguyên method/body, nên không dùng như thể chúng luôn biến POST thành GET.

**Dễ trả lời sai:** “Forward đổi URL trên trình duyệt” hoặc “redirect giữ nguyên toàn bộ request cũ”.

### Câu 28. Kiểm thử controller bằng MockMvc khác gọi method trực tiếp thế nào?

**Mức độ:** Cốt lõi; lựa chọn test slice là mở rộng.

**Trả lời mẫu:** Gọi trực tiếp Java method hữu ích cho logic thuần nhưng bỏ qua nhiều bước của web framework. MockMvc kiểm thử qua luồng Spring MVC bằng request/response giả lập, nên có thể kiểm tra routing, binding, validation, status, header và JSON. MockMvc không cần mở HTTP server thật, vì vậy không chứng minh cấu hình mạng hoặc reverse proxy hoạt động đúng. [Spring: MockMvc](https://docs.spring.io/spring-framework/reference/testing/mockmvc.html).

**Đào sâu — 4 ý:**

1. **@WebMvcTest và @SpringBootTest khác nhau thế nào?** WebMvcTest tập trung vào lát cắt web, thường thay dependency service bằng mock; SpringBootTest tải context rộng hơn. Muốn kiểm tra HTTP qua server thật cần chọn web environment phù hợp, không phải chỉ có annotation là đủ. [Spring Boot: testing applications](https://docs.spring.io/spring-boot/3.5/reference/testing/spring-boot-applications.html).
2. **Tối thiểu nên test gì cho POST sản phẩm?** Input hợp lệ trả 201 và Location; input sai trả 400; SKU trùng trả 409; response không lộ field nội bộ. Test những hành vi client quan sát được.
3. **Test POST bị 403 trước khi vào controller vì sao?** Có thể do Security filter hoặc CSRF nếu chúng được đưa vào test. Cung cấp authentication/CSRF phù hợp với cấu hình; không tắt toàn bộ filter chỉ để test xanh mà không hiểu nguyên nhân.
4. **Mock service rồi test controller có chứng minh DB đúng không?** Không. Cần test repository hoặc integration test riêng cho unique constraint, transaction và dữ liệu thực. Không gọi test slice là kiểm thử end-to-end.

**Dễ trả lời sai:** Chỉ assert method Java trả object khác null rồi kết luận endpoint hoạt động đúng.

## C. Tình huống thực hành

### Câu 29. Hãy thiết kế API tạo sản phẩm và đọc lại sản phẩm vừa tạo.

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Tôi dùng `POST /api/products` nhận DTO gồm name, sku, price. Input được validate; service xử lý nghiệp vụ và lưu dữ liệu; SKU có unique constraint trong DB. Khi tạo xong, API trả 201, body là response DTO và Location trỏ đến sản phẩm. `GET /api/products/{id}` trả dữ liệu hoặc 404 nếu không có. Client không được tự gán ID hay field quản trị.

Hợp đồng minh họa:

```http
POST /api/products HTTP/1.1
Host: api.example.test
Content-Type: application/json
Accept: application/json

{"name":"Keyboard","sku":"KB-001","price":500000}
```

```http
HTTP/1.1 201 Created
Location: /api/products/42
Content-Type: application/json

{"id":42,"name":"Keyboard","sku":"KB-001","price":500000}
```

Trích đoạn controller dùng `CreateProductRequest` ở câu 21. Giả định `ProductService` là bean có `create(request)` và `getById(id)` trả `ProductResponse`; `getById` ném `ProductNotFoundException` khi không thấy. Phần service, repository, security và ứng dụng khởi động không nằm trong đoạn minh họa này. Đặt từng public type vào file Java tương ứng.

```java
// ProductResponse.java
import java.math.BigDecimal;

public record ProductResponse(long id, String name, String sku, BigDecimal price) {}
```

```java
// ProductController.java
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping(consumes = "application/json", produces = "application/json")
    public ResponseEntity<ProductResponse> create(
            @Valid @RequestBody CreateProductRequest request) {
        ProductResponse product = productService.create(request);
        URI location = URI.create("/api/products/" + product.id());
        return ResponseEntity.created(location).body(product);
    }

    @GetMapping(value = "/{id}", produces = "application/json")
    public ProductResponse getById(@PathVariable("id") long id) {
        return productService.getById(id);
    }
}
```

Ví dụ xử lý riêng lỗi không tìm thấy. `ProductNotFoundException` là exception nghiệp vụ do ứng dụng tự định nghĩa; đoạn advice này chưa phải bộ xử lý tất cả các loại lỗi:

```java
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(ProductNotFoundException.class)
    public ProblemDetail notFound(ProductNotFoundException exception) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(
            HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm.");
        problem.setProperty("code", "PRODUCT_NOT_FOUND");
        return problem;
    }
}
```

**Đào sâu — 4 ý:**

1. **Service đã kiểm tra SKU tồn tại thì cần unique constraint nữa không?** Có. Hai request có thể cùng kiểm tra thấy chưa tồn tại. Unique constraint là hàng rào cuối; chỉ chuyển đúng lỗi vi phạm SKU thành 409, không coi mọi lỗi DB là trùng SKU.
2. **Tại sao dùng BigDecimal cho giá?** Để biểu diễn số thập phân chính xác theo quy tắc tiền tệ. Cần thống nhất đơn vị tiền, scale và cách làm tròn; dùng BigDecimal không tự quyết định các quy tắc đó.
3. **Nếu ứng dụng chạy sau gateway thì Location cần lưu ý gì?** Ví dụ dùng đường dẫn gốc của ứng dụng để dễ học. Khi deploy có prefix/context path, cần tạo Location đúng URL client nhìn thấy và xử lý forwarded headers từ proxy tin cậy.
4. **Những test nào chứng minh hợp đồng này?** POST hợp lệ nhận 201/Location; GET URL đó trả đúng dữ liệu; input thiếu tên hoặc giá không hợp lệ nhận 400; SKU trùng nhận 409; ID không có nhận 404. Lỗi DB ngoài dự kiến không bị đổi thành thành công.

**Dễ trả lời sai:** Trả 201 trước khi thao tác tạo thực sự thành công hoặc để client gửi field `id` rồi tin luôn.

### Câu 30. Client gọi tạo đơn hàng bị timeout rồi retry; làm sao tránh tạo hai đơn?

**Mức độ:** Mở rộng.

**Trả lời mẫu:** Timeout chỉ cho biết client chưa nhận được kết quả, không chứng minh server chưa tạo đơn. Với POST có tác động nghiệp vụ, API có thể nhận idempotency key cho một ý định tạo đơn. Server kiểm tra key trong phạm vi người dùng và thao tác, liên kết nó với payload/kết quả, và chỉ cho một lần thực hiện nghiệp vụ. Retry cùng key và cùng nội dung nhận lại kết quả theo hợp đồng. Đây là cơ chế phải triển khai ở server.

**Đào sâu — 4 ý:**

1. **Hai retry tới cùng lúc thì sao?** Bước kiểm tra rồi lưu key phải chống race, ví dụ dùng unique constraint và transaction phù hợp. Bản ghi idempotency và kết quả tạo đơn phải nhất quán cả khi server crash; với cùng một DB có thể ghi chúng trong cùng transaction. `if (!exists) create()` đơn thuần vẫn có thể tạo trùng.
2. **Cùng key nhưng payload khác thì xử lý thế nào?** Từ chối theo hợp đồng, chẳng hạn 409. Lưu dấu vết nội dung yêu cầu giúp phát hiện việc dùng lại key cho một ý định khác.
3. **Key đang xử lý hoặc đã hết hạn thì sao?** Cần chính sách rõ: trạng thái đang xử lý, cách client chờ/tra cứu và thời gian lưu key. Hết thời gian lưu thì bảo đảm chống trùng có thể không còn; không hứa “exactly once” vô hạn.
4. **Disable nút gửi ở frontend có đủ không?** Không. Nó cải thiện UX nhưng retry có thể đến từ mạng, app khác hoặc nhiều tab. Nếu có gọi cổng thanh toán, phải xét cơ chế chống trùng của cả tác động bên ngoài, không chỉ hàng trong DB.

**Dễ trả lời sai:** “Timeout nghĩa là thất bại chắc chắn nên cứ gửi POST lại.”

### Câu 31. Hai người cùng sửa một sản phẩm có thể làm mất dữ liệu không?

**Mức độ:** Mở rộng.

**Trả lời mẫu:** Có. Nếu cả hai đọc cùng bản rồi lần lượt ghi, người ghi sau có thể đè thay đổi của người trước, gọi là lost update. Có thể dùng optimistic locking bằng version ở tầng lưu trữ và/hoặc điều kiện HTTP như ETag với `If-Match`. Khi phiên bản không còn phù hợp, server từ chối thay vì âm thầm ghi đè. Điều quan trọng là việc kiểm tra và cập nhật phải bảo đảm tính nguyên tử.

Ví dụ về hợp đồng có điều kiện: A và B cùng đọc sản phẩm với ETag `"v7"`; A cập nhật với `If-Match: "v7"` thành công, phiên bản thành `"v8"`; B vẫn gửi `If-Match: "v7"` nên nhận 412 và cần đọc lại. Đây là minh họa thiết kế, không phải chức năng tự xuất hiện chỉ nhờ trả header ETag.

**Đào sâu — 4 ý:**

1. **Optimistic locking bằng @Version giúp gì?** JPA dùng version để phát hiện thay đổi xung đột khi ghi theo cơ chế provider. Nếu DTO mang phiên bản cũ, service phải xử lý nó đúng; chỉ đọc Entity mới nhất rồi ghi payload cũ có thể vẫn mất thay đổi.
2. **409 khác 412 trong tình huống này thế nào?** Không thỏa điều kiện HTTP `If-Match` thì dùng 412. Xung đột phiên bản ở tầng nghiệp vụ không biểu đạt bằng HTTP precondition có thể ánh xạ 409 theo hợp đồng.
3. **Có thể so ETag rồi UPDATE vô điều kiện không?** Không đủ. Dữ liệu có thể đổi giữa hai bước. Cần thao tác ghi có điều kiện theo version/khóa phù hợp; ETag cho `If-Match` cần phép so sánh mạnh, không dùng weak ETag như thể tương đương.
4. **Client nên tự retry ghi đè không?** Không nên tự ghi lại payload cũ bất chấp xung đột. Thường cần đọc bản mới, hòa giải thay đổi hoặc để người dùng xác nhận ý định cập nhật.

**Dễ trả lời sai:** “PUT idempotent nên chắc chắn không có lỗi cập nhật đồng thời.”

### Câu 32. API không vào controller hoặc trả lỗi: bạn chẩn đoán theo trình tự nào?

**Mức độ:** Cốt lõi.

**Trả lời mẫu:** Tôi tái hiện request bằng method, URL, header và body cụ thể; kiểm tra status cùng response thực tế, rồi đối chiếu log có request/trace ID. Sau đó đi theo luồng: kết nối và gateway → filter/security → mapping → đọc input/validation → service/DB → ghi response. Tôi dùng mã lỗi để khoanh vùng, không đoán tất cả là lỗi controller hoặc CORS.

| Dấu hiệu | Điểm cần kiểm tra trước |
|---|---|
| 400 | JSON hỏng, kiểu dữ liệu không chuyển được, thiếu parameter, validation |
| 401/403 | Authentication, quyền, CSRF, cấu hình filter; có thể chưa vào controller |
| 404 | URL/context path, mapping hoặc tài nguyên nghiệp vụ không tồn tại |
| 405 | URL có đích xử lý nhưng HTTP method không được hỗ trợ |
| 406 | Accept, produces và converter đầu ra |
| 415 | Content-Type, consumes và converter đầu vào |
| 500 | Log exception phía server; có thể lỗi nghiệp vụ triển khai, DB hoặc serialization |
| Chỉ trình duyệt lỗi | Network tab, CORS/preflight, credentials; đồng thời kiểm tra lỗi server thật |

**Đào sâu — 4 ý:**

1. **POST đúng JSON nhưng 415 thì kiểm tra gì?** Kiểm tra header có thật là application/json không, endpoint khai báo consumes gì, converter có hỗ trợ không. Nhìn nội dung body giống JSON chưa đủ.
2. **Breakpoint controller không chạy mà có 400 thì sao?** Kiểm tra binding, đọc JSON và validation trước khi gọi handler. Nếu chưa có log request, kiểm tra thêm tầng gateway hoặc filter.
3. **Controller trả object rồi mới 500 thì sao?** Có thể lỗi serialization, quan hệ entity vòng lặp, lazy loading hoặc dữ liệu không ghi được. Việc method return thành công chưa chứng minh response đã gửi thành công.
4. **Có nên log toàn bộ request/response để dễ tìm lỗi?** Không mặc định làm vậy. Log đủ method, route, status, thời gian và trace ID; che token, cookie và dữ liệu cá nhân. Không biến chẩn đoán lỗi thành nguồn rò rỉ dữ liệu.

**Dễ trả lời sai:** Sửa ngẫu nhiên annotation hoặc tắt security cho đến khi request chạy.

## D. Ôn tập và tự đánh giá

### Lộ trình gợi ý trong ba buổi

| Buổi | Nội dung | Sản phẩm tự kiểm tra |
|---|---|---|
| 1 | Câu 01–10, 12–13 | Tự thiết kế bảng method/URI/status cho sản phẩm; giải thích PUT/PATCH và 401/403 |
| 2 | Câu 15–24, 26–29 | Vẽ luồng request; viết DTO/controller/advice; phân biệt JSON API với form MVC |
| 3 | Câu 11, 14, 25, 30–32; ôn câu còn yếu | Phỏng vấn thử 45 phút và phân tích một request lỗi từ đầu đến cuối |

### Thang tự đánh giá cho từng câu

- **0 — Chưa nắm:** nhầm khái niệm chính hoặc chỉ nhắc lại tên annotation.
- **1 — Nắm nền tảng:** giải thích đúng ý chính bằng lời của mình.
- **2 — Vận dụng được:** đưa ví dụ đúng và lý giải lựa chọn thiết kế.
- **3 — Hiểu giới hạn:** xử lý được ít nhất hai ý đào sâu hoặc chỉ ra khi nào câu trả lời thay đổi theo hợp đồng/cấu hình.

Với intern, ưu tiên nền tảng đúng và khả năng suy luận. Với fresher, nên đạt mức 2 ở phần lớn câu cốt lõi và xử lý được tình huống 29, 32. Đây là khung tự học gợi ý, không phải chuẩn tuyển dụng chung. Các câu mở rộng giúp chuẩn bị khi được hỏi tiếp, không yêu cầu triển khai hệ phân tán hoàn chỉnh.

### Các cặp khái niệm cần tự phân biệt được

| Cặp | Điểm cần nói rõ |
|---|---|
| REST và JSON | Phong cách kiến trúc và định dạng dữ liệu |
| Stateless và không có database | Ngữ cảnh hội thoại và trạng thái tài nguyên |
| Safe và idempotent | Không yêu cầu đổi nghiệp vụ và tác động dự kiến khi lặp lại |
| PUT và PATCH | Thay thế theo hợp đồng và áp dụng thay đổi |
| Content-Type và Accept | Định dạng body hiện tại và định dạng response mong muốn |
| Authentication và authorization | Danh tính và quyền thực hiện |
| CORS và CSRF | Chính sách đọc response cross-origin và request ngoài ý muốn kèm credentials |
| MVC và Controller–Service–Repository | Mẫu tương tác/trình bày và phân lớp xử lý |
| Entity và DTO | Mô hình persistence và hợp đồng dữ liệu |
| Validation và business rules | Kiểm tra ràng buộc input và điều kiện nghiệp vụ |
| Redirect và forward | Request mới từ client và chuyển xử lý cùng request ở server |
| MockMvc và HTTP end-to-end | Luồng MVC giả lập và kiểm tra qua server thật |

### Tài liệu chính thức để đọc thêm

Nguồn được dẫn ngay tại các đoạn cần đối chiếu. Những ví dụ thiết kế, tiêu chí ôn và tình huống sản phẩm/đơn hàng là ví dụ tự xây dựng, không phải yêu cầu bắt buộc của Spring hay REST.

- Định dạng patch: [JSON Merge Patch — RFC 7396](https://www.rfc-editor.org/rfc/rfc7396.html) và [JSON Patch — RFC 6902](https://www.rfc-editor.org/rfc/rfc6902.html).
- Chi tiết controller: [Spring MVC request mapping](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-requestmapping.html), [validation](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html) và [MockMvc](https://docs.spring.io/spring-framework/reference/testing/mockmvc.html).
- Cách dùng file: sau khi tự trả lời, đọc thêm [báo cáo AI phản biện](./phan-bien-ai.md) để thấy các điểm dễ bị diễn đạt quá mức và những điều đã được hiệu chỉnh.
