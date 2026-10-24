# Phạm vi hiện tại: sao chép mục học và prompt debate

Người dùng đã hủy hướng tích hợp AI/debate trực tiếp trong website. Web chỉ chuẩn bị nội dung để dán vào công cụ AI người học chọn.

- Nút Copy mục + prompt debate ở từng bài và case, kèm mức Middle/Middle+.
- Sao chép đúng mục đã chọn: lý thuyết, lý do, quy tắc, ví dụ, câu hỏi/đáp án và nguồn; giữ phân biệt dự án đã triển khai/đề xuất.
- Prompt yêu cầu hỏi từng câu, tự hỏi thêm đến khi người học muốn dừng; chấm theo bốn tiêu chí khi được yêu cầu. Không yêu cầu JSON hoặc gửi kết quả về web.
- Clipboard bị chặn: hiện văn bản đã chọn để sao chép thủ công.
- Gỡ script AI, Gemini bridge, chat/chấm/lịch sử và WebMCP. Không gọi AI hoặc tải model trong luồng này.
- GitHub Pages giữ URL cũ. Build/deploy bỏ asset AI/bridge cũ khỏi bản phát hành hiện tại; repo nguồn vẫn private.
- Kiểm tra nội dung, prompt, sao chép 127 bài/23 case (có Web & API/Spring/Java Core/Keycloak), mức học, nhãn dự án, fallback và không gọi mạng; giữ bộ lọc/tìm kiếm/lưu ôn cũ.
