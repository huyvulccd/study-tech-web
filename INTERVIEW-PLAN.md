# Phạm vi hiện tại: sao chép mục học và prompt debate

Người dùng đã hủy hướng tích hợp AI/debate trực tiếp trong website. Web chỉ chuẩn bị nội dung để dán vào công cụ AI người học chọn.

- Nút Copy mục + prompt debate ở từng bài và case, kèm mức Middle/Middle+.
- Sao chép đúng mục đã chọn: lý thuyết, lý do, quy tắc, ví dụ, câu hỏi/đáp án và nguồn; giữ phân biệt dự án đã triển khai/đề xuất.
- Prompt yêu cầu hỏi từng câu, tự hỏi thêm đến khi người học muốn dừng; chấm theo bốn tiêu chí khi được yêu cầu. Không yêu cầu JSON hoặc gửi kết quả về web.
- Clipboard bị chặn: hiện văn bản đã chọn để sao chép thủ công.
- Gỡ script AI, Gemini bridge, chat/chấm/lịch sử và WebMCP. Không gọi AI hoặc tải model trong luồng này.
- GitHub Pages giữ URL cũ. Build/deploy bỏ asset AI/bridge cũ khỏi bản phát hành hiện tại. Từ 30/11/2026 repo nguồn là public và tự deploy Pages qua GitHub Actions (xem README, mục Hosting).
- Riêng Web & API có thêm 12 bài/36 câu Fresher và bộ lọc mức chỉ hiện ở môn này; prompt/khung trả lời/tiến độ theo nội dung Fresher, không áp level filter sang môn khác.
- Kiểm tra nội dung, prompt, sao chép 139 bài/23 case (có Web & API Fresher/Middle, Spring/Java Core/Keycloak), mức học, nhãn dự án, fallback và không gọi mạng; giữ bộ lọc/tìm kiếm/lưu ôn cũ.
