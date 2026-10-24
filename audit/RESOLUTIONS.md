# Kết luận và thay đổi sau đối chất

## J-V1 — Giới hạn instanceof với generic thiếu điều kiện phiên bản

- Trạng thái: confirmed / đã sửa; mức ảnh hưởng medium (phát biểu quá tuyệt đối).
- Agent B tìm thấy; Agent A kiểm chứng độc lập và đồng ý. Root kiểm nguồn và code phản ví dụ trước khi sửa.
- Vị trí: `java-generics`, khái niệm Type erasure và raw type; câu `java-type-erasure`. Hai chỗ đều nói không dùng được instanceof List<String> mà không giới hạn kiểu tĩnh/phiên bản.
- Phản ví dụ: trên Java 16+, biến Collection<String> có thể được thử instanceof List<String> khi chuyển kiểu an toàn; điều này không kiểm tra từng phần tử. Từ Object hoặc List<?> thì phép thử đó không dùng để xác minh phần tử là String và không hợp lệ như cách viết trên.
- Đã sửa rule và đáp án, thêm JLS Expressions vào source refs của bài/câu. Giữ trọng tâm Middle: generics chủ yếu kiểm tại compile time, không dùng unchecked cast để thay validation dữ liệu. Không bắt học mọi quy tắc chuyển kiểu JLS.
- Nguồn: [JLS 21 §15.20.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2), đoạn thay đổi từ Java SE 16; [JLS 17 §15.20.2](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.20.2).
- Bằng chứng: `audit/challenger/GenericInstanceofProbe.java` compile/run ở release17 và compile thất bại ở release8; verifier có valid/invalid probes riêng. Kết quả chi tiết ở reports của hai bên.

## Kết quả toàn bộ phạm vi

Hai agent tự đọc đủ các bài, khái niệm/quy tắc/ví dụ, câu hỏi/đáp án/hỏi thêm và toàn bộ case. Mỗi bên có 139 hàng phản kiểm theo lesson ID; hai bộ coverage khớp manifest, gồm cả 411 câu và 23 case/78 câu dự án. Hai bên đã đọc bảng của nhau và chốt kết luận theo từng ID.

| Môn | Bài | Câu kiến thức | Case / câu dự án | Kết quả đối chất |
| --- | ---: | ---: | ---: | --- |
| Kafka | 12 | 30 | 4 / 21 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Redis | 13 | 39 | 2 / 6 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Database | 13 | 39 | 3 / 9 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Design pattern | 10 | 30 | 3 / 9 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Keycloak | 13 | 39 | 2 / 6 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Java | 20 | 60 | 3 / 9 | J-V1 confirmed, đã sửa; cả hai chấp nhận |
| Spring | 22 | 66 | 3 / 9 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Web & API (Fresher + Middle) | 36 | 108 | 3 / 9 | Chưa phát hiện lỗi cần sửa trong phạm vi |
| Tổng | 139 | 411 | 23 / 78 | Một finding xác nhận, không còn tranh chấp mở |

Chi tiết: [báo cáo challenger](challenger/SUMMARY.md), [báo cáo verifier](verifier/README.md), [phạm vi runtime](RUNTIME-CHECKS.md). Mỗi report từng môn có điều kiện/phản ví dụ cụ thể, nguồn chính thức và giới hạn kiểm chứng.

Giữ nguyên toàn bộ ID, cấp học và case/số liệu dự án; chỉ bài `java-generics` và câu `java-type-erasure` thay nội dung/refs. 188 URL nguồn truy cập được; các harness Java/Spring/JPA/MVC và regression schema/prompt/UI đã đạt. Không coi việc chưa tìm thấy lỗi là bảo đảm đúng tuyệt đối hoặc xác nhận cấu hình production.

Bản sửa đã phát hành tại https://huyvulccd.github.io/study-tech-web/, public commit `8bd16cd74da1c9339f40282176fef789a96bc485`, build Pages đúng commit/built; các file live khớp dist. Báo cáo/probes được lưu riêng trong repo nguồn private.
