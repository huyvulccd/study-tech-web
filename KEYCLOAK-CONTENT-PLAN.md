# Phạm vi Keycloak — Middle / Middle+

Gợi ý đầu vào: tài liệu người học cung cấp ngày 24/10/2026. Học theo bốn tầng; không bắt đầu bằng việc ghi nhớ Admin Console. Chưa có bằng chứng dự án đã triển khai Keycloak.

## Dàn bài đang triển khai

1. Keycloak, IAM, authentication và authorization: ai làm gì, vì sao tách khỏi ứng dụng.
2. OAuth2/OIDC và access/ID/refresh token: phân biệt người nhận và mục đích.
3. Authorization Code + PKCE: code, verifier/challenge, state/nonce, redirect URI.
4. Public/confidential client và Client Credentials: danh tính ứng dụng khác danh tính người dùng.
5. Realm và client: ranh giới cấu hình, không mặc định một tenant phải một realm.
6. User, role và group: realm/client role, kế thừa và quyền tối thiểu.
7. JWT và kiểm tra token: iss/sub/aud/exp, chữ ký, JWKS; decode không phải validate.
8. Client scope, protocol mapper và audience: role được gán khác role thực sự xuất hiện trong token.
9. Spring Security Resource Server: filter chain, decoder, authority converter, ROLE_/SCOPE_.
10. Quyền nghiệp vụ và microservice: gateway, ownership/tenant, token người dùng và token service.
11. Session, refresh và logout: idle/max, rotation, JWT còn hạn sau logout.
12. SSO và nguồn danh tính ngoài: browser session, mỗi client có token riêng, LDAP khác identity brokering.
13. Bảo mật và xử lý sự cố: bảo vệ token/secret, key rotation, 401/403, Keycloak gián đoạn.

Mỗi bài: định nghĩa → vấn đề → cơ chế → ít nhất hai khái niệm có quy tắc/ví dụ/câu nói mẫu → luồng → giới hạn → hai câu lý thuyết và một tình huống. Middle trả lời cơ chế và điều kiện; Middle+ giải thích failure/lựa chọn trong câu đào sâu. Không yêu cầu SPI, custom authenticator, SAML chi tiết, triển khai cluster hay nhớ toàn bộ tham số quản trị.

## Case dự án

- Đề xuất đăng nhập tập trung cho mobile/web Car Sharing: liên hệ Redis/session đã mô tả, không khẳng định đã thay hệ thống cũ.
- Đề xuất xác thực service-to-service và phân quyền reservation/payment: tách quyền service khỏi quyền người dùng, vẫn kiểm tra nghiệp vụ tại backend.

## Câu hỏi tự duyệt

- Đọc lần đầu có trả lời được “X là gì?” không? Thuật ngữ mới phải được giải thích trước khi dùng.
- Mỗi quy tắc có nói rõ điều kiện không? Đặc biệt audience, role mapping, token sau logout và sự cố JWKS.
- Đáp án ngắn có đủ để nói trong phỏng vấn, còn phần giải thích có giúp hiểu vì sao không?
- Ví dụ có một người gọi, một mục tiêu và một quyết định cụ thể không?
- Không biến proposal thành kinh nghiệm đã làm; không bịa phiên bản/config/SLA production.

## Nguồn đối chiếu

Keycloak Server Administration / Securing Apps / JavaScript adapter; OpenID Connect Core và RP-Initiated Logout; RFC 7636, 7519, 9700; Spring Security Resource Server JWT và Method Security. Gắn liên kết cụ thể vào từng bài/câu hỏi. Tài liệu `latest` là tài liệu tham khảo, không xác nhận phiên bản production.

## Tiến độ

- [x] Đọc gợi ý và kiểm tra cấu trúc website hiện tại.
- [x] Đối chiếu các điểm dễ nhầm với tài liệu chính thức.
- [x] Viết đủ 13 bài / 39 câu và hai case đề xuất.
- [x] Rà nghĩa, phạm vi và ví dụ; kiểm tra nội dung/tương tác/copy.
- [x] Phát hành GitHub Pages và xác nhận bản mới hoạt động; lưu thay đổi vào repo nguồn.

## Kết quả đối chiếu

- Nội dung hoàn tất: 13 bài, 32 khái niệm, 39 câu kiến thức (26 lý thuyết / 13 tình huống), 2 case đề xuất và 6 câu dự án.
- Kiểm tra Node/schema, prompt, build tĩnh và jsdom đạt. Tìm kiếm, phân loại, lưu/đánh dấu tiến độ và copy nội dung mới hoạt động. Không thêm AI/network vào website.
- GitHub Pages đã build thành công commit phát hành `97a1fdecc3364e7e6655c9eef036a82d7c032c87`. Trang chính và hai file Keycloak trả HTTP 200 tại https://huyvulccd.github.io/study-tech-web/.
- Giới hạn: chưa kiểm tra trực quan bằng browser thật hoặc chạy ứng dụng Spring/Keycloak production; đoạn code là minh họa có điều kiện sử dụng ghi kèm.
