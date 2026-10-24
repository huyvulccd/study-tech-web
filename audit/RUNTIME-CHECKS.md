# Kiểm chứng thực thi và nguồn

Các kết quả sau là kiểm chứng local trong đợt audit, không xác nhận cấu hình/code production và không thêm backend vào website.

## Liên kết nguồn

188 URL duy nhất trong mọi môn/case đều trả HTTP 200 khi GET lúc audit. Kết quả/status/redirect và nơi sử dụng: `audit/source-links.json`. HTTP 200 chỉ xác nhận truy cập được, không chứng minh một claim được nguồn đó hỗ trợ; hai agent đối chiếu nội dung/phiên bản riêng.

## Ví dụ và cơ chế Java/Spring/MVC

Chạy lại các harness kiểm chứng đã có ở thư mục tạm của môi trường. Harness lấy snippet trực tiếp từ content, thêm imports/type bao và hạ tầng cần thiết. Phiên bản JDK 21, Spring 6.1.13, Spring Data JPA 3.3.4, Hibernate 6.5.3/H2, Hibernate Validator 8.0.1, Jackson 2.17.2 theo từng test.

- `study-tech-java-qa/verify-examples.cjs`: cả 5 snippet Java đã publish compile và chạy với kết quả kỳ vọng.
- `study-tech-spring-qa/verify-runtime.cjs`: snippets DI/provider/proxy/DIP, prototype/singleton, self-invocation khi có/không có transaction ngoài; rollback checked/default/rollback-only, REQUIRES_NEW/JDBC NESTED. JPA thực xác nhận saveAndFlush vẫn rollback, merge trả managed copy, dirty checking và bulk khiến persistence context stale. Snippet repository graph chỉ compile trong type bao; không nhận đã chứng minh query plan/N+1 production.
- `study-tech-web-api-qa/verify-mvc.cjs`: 6 snippets Middle, routing/JSON/DTO validation, nested/container/null/groups, property allowlist, ProblemDetail, 201/Location, 405/406/415, built-in method validation khác conversion; input invalid không gọi fake use case.
- `study-tech-web-api-qa/verify-fresher.cjs`: 3 snippets Fresher, path/query/default/JSON, constraints/null/range/length, 400/405/415, validation trước fake use case, 201/Location/DTO.

Mọi lệnh trên kết thúc exit code 0. Các harness tạm không được publish và không nằm trong CI; kết quả phản ánh môi trường ghi ở đây. `audit/examples.json` liệt kê thêm mọi example, gồm JSON/SQL/flow không phải Java program hoàn chỉnh; không suy mọi example đã thực thi chỉ từ các harness trên.

Không chạy Kafka/Redis/Keycloak server hoặc MySQL production. Claim chưa có runtime được kiểm bằng nguồn primary/version và đối chất, ghi riêng trong từng report.

## Phản ví dụ J-V1 do root chạy lại

`GenericInstanceofProbe.java` từ agent A được compile với `javac --release 17 -d <temp-dir>` và chạy in `true`. Cùng file với `--release 8` bị compiler từ chối. `GenericInstanceofInvalid.java` của agent B (Object → instanceof List<String>) cũng bị từ chối ở `--release 17` như kỳ vọng. Class output của lượt root được đặt ở thư mục tạm ngoài repo.
