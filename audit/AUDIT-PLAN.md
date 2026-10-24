# Rà soát đối chất toàn bộ kiến thức

Yêu cầu: hai agent lần lượt kiểm tra và phản biện hết nội dung; sửa lỗi được xác nhận. Đây là review nội dung kỹ thuật, không chỉ kiểm tra schema/đủ trường. Giữ ID và tiến độ học, giao diện/nội dung theo cấp độ hiện có; không thêm AI/backend.

## Phạm vi và cách làm

- Baseline: commit `901705740922ae06aa38041902f5eaeadcae2178`.
- 8 môn, 139 bài, 327 khái niệm, 411 câu kiến thức, 23 case và 78 câu dự án. Manifest liệt kê từng ID và nguồn tại `audit/manifest.json`.
- Agent A đọc đầy đủ từng môn, tìm phát biểu sai/thiếu điều kiện/mâu thuẫn hoặc ví dụ sai; đề xuất phản ví dụ và sửa cụ thể.
- Agent B tự đọc đầy đủ cùng môn, kiểm chứng findings và tìm điểm A bỏ sót, phản biện dựa nguồn chính thức/phiên bản hoặc thí nghiệm thực.
- Hai agent trao đổi theo từng finding; kết luận confirmed/qualified/rejected/unresolved phải có lý do. Root quyết định và áp patch cho lỗi có bằng chứng, kiểm tra các chỗ lặp giữa môn/case.
- Báo cáo riêng tại `audit/challenger/` và `audit/verifier/`. Coverage của từng bên phải liệt kê lesson/question/case IDs đã đọc, không suy ra chỉ từ số lượng.
- Lỗi bản chất khác điều kiện cần nói rõ và khác chỉnh văn phong. Không cố tìm đủ số lỗi; không tự gán cấu hình/phiên bản/kinh nghiệm production chưa được cung cấp.

## Tiến độ theo môn

| Môn | Agent A đọc | Agent B đọc | Đối chất/chốt | Sửa/kiểm tra |
| --- | --- | --- | --- | --- |
| Kafka | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |
| Redis | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |
| Database | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |
| Design pattern | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |
| Keycloak | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |
| Java | Đã đọc | Đã đọc | J-V1 confirmed; hai bên chấp nhận bản sửa | Đã sửa rule/đáp án/refs, compiler probe đạt |
| Spring | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |
| Web & API (Fresher + Middle) | Đã đọc | Đã đọc | Đồng ý chưa thấy lỗi trong scope | Không patch |

## Hoàn tất

- [x] Hai bộ coverage khớp toàn bộ manifest, có phản biện và kết luận từng finding.
- [x] Sửa các lỗi xác nhận, rà các chỗ cùng nội dung/case, giữ IDs/số liệu đúng ý nghĩa.
- [x] Kiểm tra nguồn, ví dụ cần thiết và regression schema/prompt/UI.
- [x] Deploy GitHub Pages, xác minh đúng commit/nội dung live; push nguồn, CI thành công.

## Bản phát hành

Public commit `8bd16cd74da1c9339f40282176fef789a96bc485`: latest Pages build đúng commit, trạng thái built. 25 file public HTTP 200, khớp dist sau chuẩn hóa BOM/newline; báo cáo audit không nằm trong các file phát hành. URL: https://huyvulccd.github.io/study-tech-web/.

Giới hạn: review và test chỉ chứng minh phạm vi đã kiểm; không là bảo đảm mọi phát biểu tuyệt đối đúng hoặc xác nhận triển khai production.
