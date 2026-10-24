# Keycloak — phản biện độc lập

Baseline 901705740922ae06aa38041902f5eaeadcae2178. Đọc toàn bộ `keycloak.js`: 13 lessons/32 concepts/39 câu hỏi (mọi ví dụ Java/YAML, deep answer, workflow/tradeoff); `keycloak-project.js`: 2 proposal cases/6 câu case. Đoạn sessions/SSO bị tool cắt đã được đọc lại riêng.

Chốt cùng verifier: chưa thấy lỗi bản chất cần patch.

Các phản ví dụ đã kiểm:

- Token ký đúng/exp đúng nhưng sai aud, sai realm hoặc ID token: nội dung yêu cầu kiểm đầy đủ và không dùng azp thay aud.
- PKCE không thay client auth/TLS, state/nonce có mục đích riêng; Code+PKCE không ngăn XSS lấy token đã phát. Nguồn RFC 9700 §2.1, 4.5: https://www.rfc-editor.org/rfc/rfc9700.html .
- Browser/native không giữ shared secret, SSO phụ thuộc browser context/cookie và không là chia sẻ access token. Nguồn Keycloak JS: https://www.keycloak.org/securing-apps/javascript-adapter .
- Scope/mappers không tự cấp role, client role có namespace, cần token mới và converter khớp authorities; converter mẫu chủ ý chỉ một authority và có cảnh báo mất SCOPE_.
- issuer-uri không tự audience; custom decoder có thể thay Boot auto config; startup/first-request discovery phụ thuộc phiên bản đã ghi đúng. Nguồn Spring Security JWT hiện hành: https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html (Startup Expectations; Runtime Expectations; Configuring A Trusted Audience).
- CSRF chỉ tắt trong Bearer-header-only API có điều kiện rõ; stateless không tự miễn CSRF. Ownership/tenant vẫn ở service.
- Logout/role removal/rotation không tự vô hiệu JWT offline; cache khóa và token cũ được xét rõ.
- Cases vẫn là proposal, không gán Keycloak hoặc ticket handoff cho kinh nghiệm đã làm; liên kết member không tự qua email giống nhau.

Không đề xuất patch. Không có tranh chấp mở; production config không biết vẫn được ghi là không biết.

## Từng lesson đã phản kiểm

Bảng ghi phản kiểm thật của challenger; xác nhận của verifier được ghi qua trao đổi/báo cáo counterpart riêng, không giả hội thoại.

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict challenger |
| --- | --- | --- |
| keycloak-iam | IAM xác thực/phát token không thay kiểm tra ownership và quyền nghiệp vụ tại API. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-oauth-tokens | Access/ID/refresh token có nơi nhận riêng; OAuth không tự là protocol login; access token không bắt buộc dạng JWT. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-code-pkce | PKCE không thay TLS/client authentication; state/nonce khác nhau; CORS không thay kiểm tra redirect URI. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-client-credentials | Public/confidential theo khả năng giữ credentials; Client Credentials không tự mang quyền user. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-realm-client | Realm issuer khác clientId/tenant; không tự tin issuer lấy từ token chưa verify. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-roles-groups | Role namespace khác nhau; group/mapper/inheritance không tự cập nhật JWT đã phát. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-jwt-validation | Chữ ký/exp đúng vẫn sai aud/issuer/loại token; kid không là lệnh tin khóa tùy ý. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-scopes-mappers | Client scope/mapper lọc/phát claim, không tự cấp role mới; claim cần nguồn kiểm soát. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-spring-security | Issuer không tự cấu hình audience; client roles cần converter, ROLE_/SCOPE_ khác nhau; CSRF tùy credential flow. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-business-authorization | Gateway/service identity không tự giữ quyền người khởi tạo; downstream token cần audience và audit tin cậy. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-sessions-logout | Logout/session expiry khác access JWT expiry; refresh đồng thời có thể race khi rotation; không retry invalid_grant mù. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-sso-federation | SSO còn flow/token riêng; browser context/cookie/policy có thể buộc tương tác; federation khác brokering. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
| keycloak-security-failures | Keycloak outage có thể dùng khóa cache và token còn hạn; lấy khóa mới/online checks vẫn có thể lỗi, không bypass. | Giữ; điều kiện nêu trong bài đủ cho phản ví dụ này |
