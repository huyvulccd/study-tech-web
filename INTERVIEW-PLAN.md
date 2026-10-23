# Phỏng vấn theo chủ đề

Yêu cầu: học mục nào có thể phỏng vấn mục đó; đánh giá đúng bản chất, đủ ý, lập luận và cách diễn đạt; chỉ rõ câu cần cải thiện và câu trả lời tốt hơn.

Quyết định đã được người dùng chọn: dùng tài khoản ChatGPT của từng người, phỏng vấn qua ChatGPT kết hợp web. Không dùng API key của chủ web, không trích token đăng nhập Sites, không gọi AI tính phí riêng.

Lý do: Sites sign-in cấp identity/access; ChatGPT plan usage cần quyền inference riêng và app host từ xa cần đủ điều kiện/được duyệt. Tài liệu đã kiểm tra:
- https://developers.openai.com/siwc/quickstart
- https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations
- https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt
- https://learn.chatgpt.com/docs/webmcp

## Luồng thực hiện

1. Nút phỏng vấn trong từng nhóm kiến thức và case dự án; chọn Middle/Middle+.
2. Web chuẩn bị prompt theo bài học/câu hỏi, rubric rõ và mã phiên; sao chép rồi mở ChatGPT.
3. ChatGPT hỏi một câu mỗi lần, nhận câu trả lời rồi phản hồi; cuối phiên xuất JSON có cấu trúc để đưa về web.
4. Web validate report theo mã phiên/câu hỏi, tự tính điểm từ rubric, hiển thị bằng chứng/lỗi/ý thiếu/câu trả lời tốt hơn và câu cần ôn. Không sinh điểm giả tại client.
5. Lưu lịch sử riêng trong trình duyệt. Nếu trình duyệt có WebMCP, cung cấp công cụ đọc phiên và ghi report qua cùng validation; fallback dán JSON dùng được trên trình duyệt thường.
6. Kiểm tra UI/prompt/parser/storage/XSS và dữ liệu cũ, push GitHub và deploy đúng Site, giữ allowlist hiện tại (owner + 2 viewers).

## Ranh giới xác minh

- Không gọi hoặc lấy token ChatGPT qua Sites.
- Không tự xác nhận entitlement/usage của viewer.
- DOM/mocked WebMCP chỉ kiểm tra logic; chỉ coi live WebMCP hoạt động sau khi có browser hỗ trợ và quan sát lời gọi thật.
- Điểm là tự luyện, không chứng nhận tuyển dụng. Nhận xét phải có căn cứ từ câu trả lời; không ép nêu chi tiết quá sâu cho Middle.

## Hoàn tất triển khai và kiểm tra

- Đã thêm entry point cho 48 nhóm kiến thức và 12 case, cấu hình phiên, prompt theo phạm vi và rubric 40/25/20/15.
- Đã có nhập/gộp report, lịch sử tối đa 10 phiên, lưu câu yếu vào danh sách ôn; mọi nội dung feedback được escape.
- Test core đã qua: điểm trọng số, phiên/câu/level sai, quote không có thật, score ngoài giới hạn, report từng phần và chọn câu.
- Test DOM đã qua: tạo đề/copy/fallback, import/merge, hiển thị nhận xét, lịch sử/reload/cap, storage lỗi, XSS và mocked WebMCP. Chưa có browser hỗ trợ để xác minh lời gọi WebMCP thật; copy/paste là luồng chính hoạt động độc lập.
