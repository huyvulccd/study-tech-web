# Phản biện AI — RESTful API và Web MVC cho intern/fresher

Ngày thực hiện: **20/11/2026**.

Tài liệu được phản biện: [Bộ câu hỏi RESTful API và Web MVC](./restful-api-web-mvc-intern-fresher.md).

**Kết quả xử lý:** đã tiếp thu và sửa **2/2 nhận xét** trong bản chính. Phần I ghi lại nhận xét của AI reviewer; phần II ghi phản hồi và kiểm tra của lượt soạn tài liệu. Kết luận “không phát hiện lỗi nghiêm trọng” là kết quả của lượt đọc này, không phải bảo đảm tài liệu không thể còn sai sót.

## I. Báo cáo từ AI reviewer độc lập

### Phạm vi và kết luận

Reviewer là một lượt AI riêng với lượt soạn tài liệu, được giao tìm sai kỹ thuật, phát biểu quá mức, chỗ khó hiểu với fresher, vấn đề trong code và mức phù hợp với yêu cầu.

Reviewer đã đọc nội dung đủ 32 câu được cung cấp trực tiếp trong bốn phần. Mỗi câu có trả lời mẫu và bốn ý đào sâu kèm giải thích: tổng cộng 128 ý, đáp ứng yêu cầu 3–5 ý cho mỗi câu. Do lượt reviewer không có công cụ đọc file, nội dung đã được chuyển trực tiếp; các dòng trống và cách trình bày bảng được rút gọn khi chuyển, còn nội dung câu hỏi, đáp án và code được cung cấp để phản biện.

Không phát hiện lỗi kỹ thuật nghiêm trọng qua lượt đọc này. Có hai điểm nên làm rõ: phạm vi áp dụng response `304` và tính nhất quán của cơ chế idempotency khi server gặp sự cố giữa các bước lưu dữ liệu.

Đây là phản biện nội dung, không phải kiểm thử ứng dụng. Reviewer không truy cập trực tiếp các đường dẫn nguồn, không biên dịch hoặc chạy các đoạn Java. Vị trí được ghi bằng số câu vì bản cung cấp không giữ số dòng của file. Lượt soạn tài liệu thực hiện việc tra cứu nguồn chính thức và kiểm tra cấu trúc file riêng.

### PB-01 — Cần giới hạn phát biểu về 304 trong ngữ cảnh GET/HEAD

- **Mức độ:** Thấp — diễn đạt thiếu phạm vi.
- **Vị trí:** Câu 11, trả lời mẫu.
- **Trạng thái khi reviewer gửi:** Đề xuất — chờ tác giả xử lý.

**Nhận xét của reviewer:** Câu “client có thể gửi `If-None-Match`; nếu bản đó vẫn phù hợp, server trả `304`” phù hợp với luồng kiểm tra lại cache cho GET/HEAD, nhưng chưa nói rõ giới hạn này. `If-None-Match` cũng dùng được với method khác; khi tiền điều kiện không thỏa, kết quả trong trường hợp đó là `412`, không phải `304`.

Đây là chỗ dễ bị học thành quy tắc “ETag khớp thì luôn trả 304”, dù phần lớn nội dung đang nói đúng về cache.

**Đề xuất sửa của reviewer:**

> Với GET/HEAD, client có thể gửi `If-None-Match` để kiểm tra lại biểu diễn đã lưu. Khi ETag vẫn khớp, server trả `304 Not Modified` không có body; client dùng lại body đã cache. Với method khác, tiền điều kiện `If-None-Match` không thỏa dẫn đến `412 Precondition Failed`.

Reviewer đề nghị bổ sung nguồn RFC 9110, mục 13.1.2, bên cạnh RFC 9111 đang dùng cho cơ chế cache. Không cần thêm câu hỏi riêng.

### PB-02 — Cần nói rõ tính nhất quán giữa kết quả nghiệp vụ và bản ghi idempotency

- **Mức độ:** Trung bình — thiếu giải thích có thể dẫn đến triển khai không đủ bảo đảm.
- **Vị trí:** Câu 30, trả lời mẫu và ý đào sâu số 1.
- **Trạng thái khi reviewer gửi:** Đề xuất — chờ tác giả xử lý.

**Nhận xét của reviewer:** Bản thảo đã đề cập đúng race condition, unique constraint, transaction và tác động bên ngoài. Tuy nhiên, cụm “transaction phù hợp” chưa giải thích dữ liệu nào phải được bảo đảm nhất quán.

Ví dụ, server đã commit đơn hàng nhưng gặp sự cố trước khi lưu kết quả tương ứng với key. Nếu lần retry không nhận biết được đơn đã tạo và tiếp tục tạo mới, cơ chế vẫn có thể sinh đơn trùng. Chống hai request chạy đồng thời chưa giải thích hết trường hợp server dừng giữa các bước.

**Đề xuất sửa của reviewer:**

> Cũng cần xử lý trường hợp server gặp sự cố giữa các bước. Nếu đơn hàng và bản ghi idempotency cùng nằm trong một DB, có thể ghi đơn hàng và kết quả gắn với key trong cùng transaction, hoặc thiết kế cơ chế khôi phục có bảo đảm tương đương. Không để nghiệp vụ đã commit nhưng lần retry lại coi key như chưa được xử lý.

Giữ nguyên lưu ý về cổng thanh toán ở ý số 4. Không cần mở rộng sang thiết kế hệ phân tán hoặc hứa bảo đảm “exactly once” tuyệt đối ở mức fresher.

### Đánh giá mức phù hợp với intern/fresher

Trả lời mẫu có độ sâu phù hợp với fresher: giải thích khái niệm, có ví dụ và chỉ ra giới hạn. Các ý đào sâu thực sự có đáp án, không chỉ liệt kê câu hỏi phụ.

Những điểm reviewer đánh giá tốt:

- Phân biệt REST với JSON, MVC với phân lớp Controller–Service–Repository.
- Phân biệt safe/idempotent, PUT/PATCH và response giống nhau với tác động giống nhau.
- Trình bày validation theo phiên bản Spring, không coi `@Valid` và `@Validated` là tương đương.
- Không đánh đồng CORS, CSRF, authentication và authorization.
- Nhận diện race condition, lost update và giới hạn của transaction.
- Nêu rõ code là trích đoạn minh họa và MockMvc không thay thế kiểm thử qua server thật.

Các mục ETag, idempotency, optimistic locking và chi tiết method validation thích hợp để đào sâu fresher. Việc đánh dấu nội dung mở rộng và không dùng chúng làm điều kiện loại intern là hợp lý. Không cần tăng số câu hoặc thêm kiến trúc nâng cao để đáp ứng mục tiêu hiện tại.

## II. Phản hồi và chỉnh sửa của lượt soạn tài liệu

| Nhận xét | Quyết định | Thay đổi trong bản chính | Trạng thái |
|---|---|---|---|
| PB-01 | Tiếp thu | Câu 11 ghi rõ conditional GET/HEAD, phân biệt 304 với 412 khi dùng method khác; thêm nguồn HTTP Semantics mục 13.1.2 | Đã sửa |
| PB-02 | Tiếp thu | Câu 30, ý 1 nêu rõ bản ghi idempotency và kết quả tạo đơn phải nhất quán khi server crash; đưa ví dụ ghi trong cùng transaction khi dùng cùng DB | Đã sửa |

Hai điểm này cũng được lượt soạn tài liệu rà soát trong lúc chờ báo cáo; bản cuối đã đối chiếu lại với đề xuất của reviewer.

Các kiểm tra riêng của lượt soạn tài liệu:

- Đủ **32 câu** đánh số liên tiếp từ 01 đến 32.
- Mỗi câu có mức độ, trả lời mẫu, đúng **4 ý đào sâu có giải thích** và mục dễ trả lời sai.
- Tổng **128 ý đào sâu**, nằm trong yêu cầu 3–5 ý/câu.
- Các khối mã Markdown đóng/mở cân bằng; JSON minh họa parse hợp lệ; nội dung tiếng Việt lưu bằng UTF-8.
- Đã đọc tài liệu chính thức của Spring, Jakarta Validation, các RFC liên quan và OpenAPI để đối chiếu những điểm được dẫn nguồn. Các link Spring MVC và Spring Security đã chọn nhánh phù hợp với mốc học Spring 6/Boot 3 khi có thể.
- Không biên dịch hoặc chạy ứng dụng Java. Các đoạn Java được ghi rõ là minh họa và có dependency/phần triển khai được lược bỏ; không có tuyên bố rằng code đã qua integration test.

Nguồn đối chiếu cho PB-01 là [RFC 9110, If-None-Match](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2). PB-02 là phân tích tình huống lỗi của thiết kế ví dụ; nó không hàm ý mọi hệ thống phải dùng cùng một cách lưu idempotency key.
