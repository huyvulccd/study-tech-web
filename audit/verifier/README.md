# Kết quả kiểm chứng độc lập

Đã tự đọc trọn 8 môn: 139 lesson, 327 concept, 411 knowledge question cùng mọi answer/follow-up và 23 project case/78 câu case. Mỗi lesson gồm mọi quy tắc, ví dụ, comparison, workflow và tradeoff; các đoạn output bị cắt đều đã đọc lại. Baseline nội dung là `901705740922ae06aa38041902f5eaeadcae2178`; riêng J-V1 còn được đọc lại sau patch của root.

| Môn | Lesson | Concept | Knowledge Q | Case / case Q | Báo cáo |
| --- | ---: | ---: | ---: | ---: | --- |
| Kafka | 12 | 45 | 30 | 4 / 21 | [kafka.md](kafka.md) |
| Redis | 13 | 27 | 39 | 2 / 6 | [redis.md](redis.md) |
| Database | 13 | 26 | 39 | 3 / 9 | [database.md](database.md) |
| Design pattern | 10 | 20 | 30 | 3 / 9 | [patterns.md](patterns.md) |
| Keycloak | 13 | 32 | 39 | 2 / 6 | [keycloak.md](keycloak.md) |
| Java | 20 | 48 | 60 | 3 / 9 | [java.md](java.md) |
| Spring | 22 | 50 | 66 | 3 / 9 | [spring.md](spring.md) |
| Web & API | 36 | 79 | 108 | 3 / 9 | [web-api.md](web-api.md) |

Web & API gồm 12 bài Fresher riêng và 24 bài Middle/Middle+. Các môn còn lại giữ phạm vi Middle/Middle+. Danh sách ID đầy đủ ở [coverage.json](coverage.json); mỗi báo cáo có hàng phản kiểm riêng cho từng lesson.

## Đối chất và kết luận

Đã đọc toàn bộ 8 bảng challenger, đối chiếu đủ 139 ID và xác nhận verdict từng hàng qua message. Challenger cũng đọc đủ bảng counterpart và xác nhận. Không giả transcript hội thoại trong các bảng.

Một finding cần sửa: J-V1, mức medium, bài `java-generics`/câu `java-type-erasure` phát biểu quá tuyệt đối về `instanceof List<String>`. Từ Java 16, một số refinement generic an toàn theo kiểu tĩnh hợp lệ; điều đó không kiểm kiểu từng phần tử. Tôi tìm phản ví dụ, chạy compiler/runtime cục bộ; challenger tái hiện độc lập và đồng ý. Root đã sửa rule, answer và source; cả hai agent đã đọc lại và chấp nhận. Chi tiết nguồn JLS và kết quả thực nghiệm ở báo cáo Java.

138 lesson còn lại chưa có finding bắt buộc patch trong các điều kiện nêu tại báo cáo. Không có tranh chấp kỹ thuật hoặc finding chưa xử lý. Những chi tiết production chưa được cung cấp vẫn giữ là chưa biết; nhãn actual/proposal được kiểm trong nội dung case, không tự gán thiết kế proposal thành việc đã làm.

## Giới hạn bằng chứng

Nguồn chính thức và section hỗ trợ các điều kiện quan trọng nằm gần kết luận trong từng báo cáo. Kiểm Kafka theo scope 4.1/ordinary group và giả định ELR nêu trong bài; SQL đối chiếu MySQL 8.4; Java phân biệt đặc tả/ngôn ngữ với chi tiết OpenJDK và collector; Spring/MVC phân biệt proxy, imperative Servlet/JPA và mốc MVC 6.1+. Tài liệu latest dùng để kiểm điều kiện tương ứng, không đoán phiên bản hay cấu hình production.

Thực nghiệm của verifier chỉ gồm hai probe generic `instanceof`: target Java 17 bằng javac 21.0.7, chạy trường hợp hợp lệ trên JVM 21.0.7 và kiểm lỗi compile từ Object. Không nhận đã chạy Kafka/Redis/DB/Keycloak/Spring/browser/production hoặc các harness do root chạy. Việc đối chiếu coverage bằng script chứng minh danh sách ID khớp manifest; nó không tự chứng minh độ đúng của nội dung. Kết quả rà không phải bảo đảm tuyệt đối cho mọi môi trường.
