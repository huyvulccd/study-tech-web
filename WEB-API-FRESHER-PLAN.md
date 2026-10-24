# Fresher riêng cho Web & API

Yêu cầu: bổ sung một mức học Fresher có nội dung riêng và bộ lọc chỉ xuất hiện khi chọn môn Web & API. Giữ ID/tiến độ và nội dung Middle/Middle+ cũ.

## Nội dung

12 bài / 36 câu (24 lý thuyết, 12 tình huống): API/HTTP; REST/methods; status/headers/JSON; Controller/request flow; path/query/conversion; RequestBody/DTO; field constraints; kích hoạt/nested validation; xử lý lỗi; ResponseEntity/service; authentication/quyền/CORS; gọi và kiểm tra API.

Mỗi bài có lý thuyết trước câu hỏi, định nghĩa → lý do → quy tắc → ví dụ → câu nói phỏng vấn. Dùng câu ngắn và request cụ thể. Fresher cần giải thích và triển khai endpoint cơ bản, nhận ra input/quyền/lỗi; không yêu cầu thiết kế distributed idempotency, cache preconditions, job bền, tuning hoặc phân tích proxy/method-validation internals.

## Tương tác

- Web & API có ba lựa chọn: Tất cả mức, Fresher, Middle / Middle+.
- Ở môn khác hoặc Tất cả môn: ẩn bộ lọc và không áp điều kiện level của Web & API.
- Lọc phối hợp với loại câu hỏi/tìm kiếm/chỉ câu đã lưu, cập nhật số đếm và khung ôn.
- Khi chọn Fresher, ẩn case dự án Middle; bài/question có nhãn và hướng dẫn Fresher đúng nội dung.
- Copy bài Fresher dùng prompt Fresher, scope/câu hỏi tương ứng; môn khác giữ lựa chọn debate hiện có. Không tích hợp AI.
- Tiến độ lưu theo ID riêng, không đổi các ID đã phát hành.

## Hoàn tất

- [x] Nội dung 12 bài/24 khái niệm/36 câu, tự duyệt dễ đọc/đúng nghĩa/đúng mức.
- [x] Bộ lọc/nội dung/hướng dẫn/copy đúng level và đúng môn.
- [x] Kiểm tra schema/prompt/DOM, kết hợp filter/search/save và hồi quy môn khác.
- [x] Deploy GitHub Pages, kiểm tra đúng bản live, push nguồn và CI.

## Kết quả kiểm chứng

- Tổng website: 139 bài / 327 khái niệm / 411 câu; 23 case / 78 câu dự án. Web & API có 36 bài / 108 câu, giữ 24 bài / 72 câu Middle và thêm 12 bài / 36 câu Fresher.
- Bộ lọc mặc định Tất cả mức, nhớ lựa chọn khi đổi môn rồi quay lại. Chỉ áp khi topic là Web & API; nút ẩn ở môn khác/Tất cả môn và không rò điều kiện lọc.
- jsdom kiểm tra counts/ARIA/hướng dẫn/nhãn/case visibility, kết hợp kind/search/saved, tiến độ cũ/mới, copy Fresher và fallback; mọi 162 nút copy hoạt động, không gọi mạng.
- Ba snippet trích từ nội dung compile/run với JDK 21/Spring MVC 6.1.13/Hibernate Validator 8.0.1/Jackson 2.17.2: path/query/default, JSON, constraint/null/range/length, lỗi 400/405/415, input invalid không gọi use case, valid trả 201/Location/DTO.
- Runtime dùng MockMvc và fake use case ở harness tạm, không thêm backend cho website. Chưa kiểm tra trực quan browser, security chain/network/DB production.
- So sánh với bản nguồn trước thay đổi xác nhận giữ nguyên cả 375 câu hỏi cũ (ID, level, đáp án và nguồn).
- Public release `964c18e23f79723cf60153709eafdbefc9ecb4f8`: latest Pages build đúng commit, built; 25 file live HTTP 200, khớp dist sau chuẩn hóa BOM/newline. URL: https://huyvulccd.github.io/study-tech-web/.
