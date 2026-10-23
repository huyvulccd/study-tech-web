# Sổ tay tự học phỏng vấn Backend

HTML, CSS và JavaScript thuần. Mở `index.html` trực tiếp, không cần build hoặc cài dependency để học. Giao diện một cột kiểu sổ tay, không sidebar và không ô ghi chú cá nhân.

## Nội dung hiện có

| Môn | Chủ đề kiến thức | Câu hỏi kiến thức | Case dự án | Câu hỏi dự án |
| --- | ---: | ---: | ---: | ---: |
| Kafka | 12 | 30 | 4 | 21 |
| Redis | 13 | 39 | 2 | 6 |
| Database | 13 | 39 | 3 | 9 |
| Design pattern | 10 | 30 | 3 | 9 |
| Tổng | 48 | 138 | 12 | 45 |

Java và Keycloak mới có nút chủ đề, chưa phát triển nội dung. Design pattern đợt này tập trung DB/Kafka/Redis, chưa thêm GoF.

Mỗi chủ đề đóng mặc định. Bên trong có lý thuyết, lý do tồn tại, khái niệm với định nghĩa/quy tắc/ví dụ/câu trả lời mẫu, luồng xử lý, giới hạn rồi mới đến câu hỏi. Tổng cộng 118 khái niệm. Phần pattern có 10 bảng so sánh khi nào chọn và chi phí phải nhận.

Câu hỏi có nhãn lý thuyết hoặc xử lý tình huống, đáp án ngắn, nền tảng có giải thích, ý Middle cần nêu, khung nói và câu hỏi thêm Middle+. Không yêu cầu học mọi tuning nội bộ ở mức Middle. Nguồn chính thức nằm cạnh từng phần; MySQL 8.4/InnoDB là bối cảnh học rõ ràng, không xác nhận phiên bản production.

## Tương tác

- Chọn môn, lọc loại câu hỏi và câu đã lưu. “Tất cả” gộp các môn có nội dung, ghi rõ môn ở từng chủ đề.
- Tìm trong lý thuyết, quy tắc, ví dụ, đáp án, câu hỏi sâu, bảng lựa chọn và case dự án.
- Đánh dấu đã ôn hoặc lưu câu hỏi kiến thức bằng localStorage `devprep-template`. ID Kafka cũ được giữ; thêm môn không xóa tiến độ cũ hợp lệ.
- Case dự án có 4 phần: người dùng → bài toán → tổng quan → chi tiết kỹ thuật thu gọn; thêm khung nói và hỏi đáp riêng.
- Tìm kiếm mở case và phần chi tiết khớp từ khóa; xóa từ khóa khôi phục trạng thái mở trước đó. Bộ lọc lý thuyết/chỉ câu đã lưu ẩn case dự án vì case chưa có lưu/đánh dấu riêng.

localStorage chưa đồng bộ qua thiết bị; cách lưu khi mở file trực tiếp tùy trình duyệt. Không có backend hay tài khoản.

## Cấu trúc để phát triển tiếp

- `content/study-content.js`: chuẩn hóa dữ liệu qua `studyConcept`, `studyQuestion`, `defineStudySubject`; không sinh nội dung tự động.
- `content/kafka.js`, `content/kafka-lessons.js`, `content/kafka-project.js`: nội dung Kafka đã có.
- `content/redis.js`, `content/database.js`, `content/patterns.js`: mỗi file khai báo chapter gồm `lesson` và `questions`. Group ID được thêm prefix để không trùng giữa môn.
- `content/redis-project.js`, `content/database-project.js`, `content/patterns-project.js`: case dự án tương ứng.
- `app.js`: danh sách môn và registry dùng chung. `notes.js`: render, tìm kiếm, bộ lọc và tiến độ.
- `index.html`: thứ tự nạp script bằng `defer`. `styles.css`: giao diện responsive, bảng lựa chọn và phần dự án.
- `CONTENT-PLAN.md`: phạm vi, tiêu chí tự duyệt và tiến độ. `CONTENT-REVIEW.md`: ghi nhận rà nội dung.

Để thêm môn, khai báo subject, thêm vào `studySubjects`, nạp script trước `app.js`. Mỗi lesson có `overview`, `problem`, `solution`, `concepts`, `workflow`, `tradeoffs`, `sources`; có thể thêm `example` và `comparison`. Concept có định nghĩa, lý do, quy tắc, ví dụ và câu nói phỏng vấn. Question có ID duy nhất, loại, đáp án/ngữ cảnh, ý Middle, hỏi sâu, khung nói và nguồn. Không dùng lại ID giữa môn hoặc case.

Case dùng `status: actual|proposal` để tách việc đã mô tả triển khai với phương án mở rộng. Các số 700.000 user đăng ký, 100.000 member/kỳ, 400.000 lượt ghi DB, 20 member/message giữ đúng ý nghĩa; không suy thành RPS, config hoặc SLA. Không gán tối ưu search/CSV cho Redis/Kafka khi mô tả không nói vậy.

## Quy chuẩn nội dung

Giải thích thuật ngữ trước ví dụ, mỗi ý tập trung một quyết định. Dùng `message`, không dùng “bản tin”. Với Kafka, câu “một partition chỉ có 1 consumer lắng nghe” phải giới hạn trong cùng consumer group thông thường và hiểu là consumer chủ động poll. Với Redis phải phân biệt TTL/eviction, atomic/rollback/durability, lease/quyền ghi. Với DB phải tách snapshot/locking read, local transaction/API ngoài, index được dùng/index hiệu quả.

Không hứa exactly-once cho DB/API, Redis lock tuyệt đối, TTL là scheduler chính xác, replica nhất quán tức thì hoặc Saga là rollback ACID. Khi thiếu schema/config thật, dùng nhãn minh họa hoặc cần xác nhận. Tài liệu `latest` giải thích cơ chế, không chứng minh dự án đã nâng phiên bản tương ứng.

## Phỏng vấn qua ChatGPT

Sau mỗi bài lý thuyết có “Phỏng vấn mục này”; từng case có “Phỏng vấn case này”. Chọn Middle/Middle+ và số câu, tạo phiên rồi sao chép đề và mở ChatGPT. Người học dán đề vào tài khoản ChatGPT của mình, trả lời từng câu và yêu cầu “xuất báo cáo” khi xong. Dán riêng khối JSON về web để xem và lưu đánh giá. Không gọi API trả phí từ web, không lấy token đăng nhập Sites hoặc dùng API key của chủ web.

Rubric có 4 tiêu chí, mỗi tiêu chí 0–4 với lý do: đúng bản chất 40%, đủ ý theo mức 25%, lập luận 20%, rõ/gọn 15%. Web tự tính điểm trọng số, chỉ rõ lỗi/ý thiếu, giữ nguyên câu trả lời đã chấm và hiển thị câu trả lời tốt hơn. Lỗi bản chất cần trích đoạn thật trong câu trả lời; chưa chắc thì nêu cần đối chiếu thay vì kết luận sai. Điểm phục vụ tự luyện, không phải chứng nhận tuyển dụng.

Report gắn với mã phiên, level và question ID; parser chặn báo cáo nhầm phiên, ID trùng/sai, điểm ngoài 0–4 hoặc trích dẫn không có trong câu trả lời. Có thể đưa kết quả về từng phần và cập nhật dần. Dữ liệu được render dưới dạng text an toàn. Lưu tối đa 10 phiên riêng trong trình duyệt bằng `devprep-interviews-v1`; dữ liệu chưa đồng bộ theo account. Câu hỏi kiến thức có thể lưu vào danh sách ôn lại hiện có.

`interview-core.js` xử lý prompt/rubric/parser/scoring; `interview.js` quản lý dialog, clipboard/import và lịch sử. Trình duyệt có WebMCP được đăng ký 2 công cụ `get_interview_session` và `record_interview_feedback` để ChatGPT đọc phiên/gửi báo cáo qua cùng validation. Đây là tiện ích bổ sung; luồng copy–ChatGPT–paste không phụ thuộc WebMCP. Đã kiểm tra hooks bằng mock, chưa xác minh lời gọi agent thực trong browser hỗ trợ.

Quyền xem Sites và quyền dùng AI khác nhau. ChatGPT plan usage cho app host từ xa có điều kiện/duyệt riêng: [SIWC quickstart](https://developers.openai.com/siwc/quickstart), [giới hạn preview](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations), [hướng dẫn chính thức](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt). Cách triển khai hybrid này đã được người dùng chọn; không tuyên bố chỉ cần đăng nhập Sites là web tự dùng được quota AI.

## Hosting

Hosting dùng Sites với quyền riêng tư. `.openai/hosting.json` lưu Site ID để cập nhật đúng website ở lần sau. Chạy `node scripts/prepare-static.cjs` để tạo `dist/` từ các file HTML/CSS/JS; không cần cài thư viện hoặc build framework. `dist/` không đưa vào Git và không chứa tests, tài liệu hay metadata Git. Source và artifact được đồng bộ qua quy trình Sites trước khi deploy; remote GitHub `origin` tiếp tục giữ mã nguồn dự án.

Tiến độ học lưu theo origin trình duyệt. Khi chuyển từ file local sang URL host hoặc đổi thiết bị, dữ liệu localStorage cũ không tự chuyển theo.

## Kiểm tra nội dung

Chạy `node tests/verify-content.cjs` và `node tests/verify-interview.cjs` từ thư mục dự án. Check dùng Node built-in, kiểm tra cấu trúc nội dung/nguồn và logic rubric, parser, bằng chứng trích dẫn, báo cáo từng phần và tính điểm.

Đã kiểm tra thao tác bằng jsdom ngoài repo: chuyển môn, lọc, tìm nội dung sâu/case, mở/đóng, lưu/khôi phục qua các môn, dữ liệu Kafka cũ, storage lỗi và escape nội dung. Chưa kiểm tra trực quan bằng trình duyệt trong môi trường này.
