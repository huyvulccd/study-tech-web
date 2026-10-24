# Kiểm chứng Keycloak

Đã tự đọc đủ 13 lesson/32 concept/39 knowledge question và 2 case/6 case question, toàn bộ field và Spring Security snippet. IDs trong `coverage.json`; baseline `9017057`.

## Đối chất

Agent A không tìm thấy lỗi bản chất. Tôi đồng ý sau đọc độc lập và thử bác bỏ các chỗ dễ nhầm: OAuth2/OIDC và ba token; PKCE/state/nonce; aud không thay bằng azp; scope/mappers khác gán role; roles Keycloak khác authorities Spring; JWT offline không tự biết logout/role change; SSO không dùng chung access token.

## Bằng chứng chính thức đã mở

- [Keycloak Server Administration](https://www.keycloak.org/docs/latest/server_admin/index.html), `Using a service account`, `Role mappings in the token`, `Client scopes permissions`: token roles là giao của quyền subject và role scope mappings; group/composite có kế thừa. Nội dung không dùng scope để tự cấp quyền subject chưa có.
- [Keycloak JavaScript adapter](https://www.keycloak.org/securing-apps/javascript-adapter), `Keycloak server configuration`, `Using the adapter`, `Modern Browsers with Tracking Protection`: browser là public client, access/refresh token giữ memory; iframe/silent SSO có giới hạn browser. Nội dung khớp.
- [Spring Security Resource Server JWT](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html), `Startup Expectations`, `Runtime Expectations`, `Supplying Audiences`: bản hiện tại deferred discovery ở request đầu; exp/nbf/iss và SCOPE_ mặc định; audience phải khai báo. Source chủ động ghi discovery phụ thuộc version/config, ví dụ Boot audiences yêu cầu bản có hỗ trợ, nên không áp một hành vi cho mọi bản.

Snippet tắt CSRF đã có điều kiện bearer header do client chủ động gửi, không dùng credentials/cookie browser tự gửi. Converter minh họa bỏ SCOPE_ được cảnh báo rõ. Bài còn yêu cầu ownership/tenant gần dữ liệu nghiệp vụ.

Hai case giữ proposal vì chưa xác nhận Keycloak production. Không tự thay Redis session, không nhận có triển khai SSO/token exchange/Saga.

Kết luận: không patch bắt buộc hoặc unresolved finding. Không chạy Keycloak runtime; kiểm source và docs. Parent báo có harness Spring riêng; báo cáo này không nhận là mình chạy harness đó.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| keycloak-iam | IAM phát token/identity không tự enforce ownership; authentication khác authorization và backend có nhiều protocol roles. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-oauth-tokens | Access/ID/refresh token đúng người nhận; JWT format không làm ID token thành credential API. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-code-pkce | PKCE ràng buộc đổi code, không thay TLS/client auth; state/nonce theo flow và callback registered chặt. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-client-credentials | Public/confidential theo khả năng giữ secret; Client Credentials là service identity và role scope phải phù hợp. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-realm-client | Realm khác client/tenant; nhiều issuer phải allowlist trust, không tự tải JWKS URL token tùy ý. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-roles-groups | Role namespaces khác nhau; group/composite inheritance không cập nhật JWT cũ; email không là identity bất biến. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-jwt-validation | Verify chữ ký/iss/exp-nbf/aud trước claims; kid chỉ chọn trong tập khóa tin cậy và phải xét rotation. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-scopes-mappers | Role scope/mappers chỉ lọc/biểu diễn quyền đã có; default/optional có điều kiện, tên scope không luôn vào claim. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-spring-security | issuer-uri không tự đủ audience; default SCOPE_ khác client roles/ROLE_; custom converter mất scopes có cảnh báo; CSRF theo bearer/cookie. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-business-authorization | Gateway không thay service/object policy; propagation cần audience; service token không chứng minh quyền user khởi tạo. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-sessions-logout | Access lifetime khác session idle-max/refresh; logout không tự revoke mọi JWT offline và rotation có race. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-sso-federation | SSO dùng lại IdP session nhưng mỗi client chạy flow riêng; LDAP federation khác brokering; mobile/browser context có thể khác. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| keycloak-security-failures | Memory token JS adapter không localStorage mặc định; key rotation khác compromise; outage phụ thuộc cache/exp/online checks/version. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
