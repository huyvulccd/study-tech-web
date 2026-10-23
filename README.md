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

## Phỏng vấn và debate với AI trên web

Sau mỗi bài lý thuyết có “Phỏng vấn mục này”; từng case có “Phỏng vấn case này”. Chọn Middle/Middle+ và số câu, kết nối nguồn AI, nhập câu trả lời ngay trong dialog. “Gửi trả lời & chấm” tạo đánh giá; “Tranh luận / hỏi thêm” trao đổi với AI về câu đang học, dùng lịch sử gần đây và không ghi đè điểm trước. Có nút dừng, chuyển câu và giữ nội dung đang nhập khi AI lỗi.

Hai nguồn AI:

- **AI Chrome trên máy:** dùng `LanguageModel` (Gemini Nano) và `Translator`. Chrome máy tính phải hỗ trợ model, phần cứng và HTTPS. Website kiểm tra khả năng, hiển thị tiến độ tải và chỉ khởi động sau thao tác người dùng. Prompt API hiện chưa hỗ trợ tiếng Việt trực tiếp, nên dịch Việt → Anh trước khi xử lý và Anh → Việt khi hiển thị. Nhận xét có thể sai do model nhỏ hoặc bản dịch; người học cần đối chiếu nguồn trong bài. Không có API key hoặc API đám mây tự động thay thế khi máy không hỗ trợ. [Prompt API](https://developer.chrome.com/docs/ai/prompt-api), [Translator](https://developer.chrome.com/docs/ai/translator-api).
- **Gemini qua tài khoản Google trên máy:** cài Node.js 22+, chạy `npm install -g @google/gemini-cli`, sau đó `gemini` và chọn **Sign in with Google**. Chạy `node scripts/gemini-bridge.cjs` (hoặc tải file tương ứng từ phần kết nối AI trên web). Giữ terminal mở và dùng link kết nối riêng được in ra. Cầu nối chỉ bind `127.0.0.1:14583`; mã ghép nối ngẫu nhiên giữ trong bộ nhớ và URL fragment được xóa khi web đọc xong. Google login do CLI chính thức quản lý, không gửi credential cho website. Chrome có thể hỏi quyền mạng cục bộ. Gemini cloud có quota và chính sách của tài khoản; lỗi quota/login hiển thị thật. Đăng nhập `gemini.google.com` ở tab khác không tự cấp quyền gọi AI. [Đăng nhập CLI](https://geminicli.com/docs/get-started/authentication/), [headless mode](https://geminicli.com/docs/cli/headless/).

Cầu nối dùng thư mục làm việc tạm riêng, tắt tools/extensions/hooks/skills/MCP và thêm policy deny tool; chỉ chuyển prompt qua stdin cho executable Node cố định. Origin, Host, mã kết nối, kích thước request, thời gian và số request đồng thời được giới hạn. Không lấy cookie trình duyệt, không dùng API key của chủ web. Người dùng có cài đặt CLI ở vị trí khác có thể đặt `GEMINI_CLI_ENTRY` tới file `bundle/gemini.js` hoặc `dist/index.js` của bản cũ. Đã kiểm tra đường dẫn bin và flags với gói CLI 0.65.0 chính thức; chưa chạy inference bằng Google account thực.

Rubric có 4 tiêu chí, mỗi tiêu chí 0–4 với lý do: đúng bản chất 40%, đủ ý theo mức 25%, lập luận 20%, rõ/gọn 15%. Web tự tính điểm trọng số, chỉ rõ lỗi/ý thiếu, giữ nguyên câu trả lời đã chấm và hiển thị câu trả lời tốt hơn. Lỗi bản chất cần trích đoạn thật trong câu trả lời; chưa chắc thì nêu cần đối chiếu thay vì kết luận sai. Điểm phục vụ tự luyện, không phải chứng nhận tuyển dụng.

Report gắn với mã phiên, level và question ID; parser chặn báo cáo nhầm phiên, ID trùng/sai, điểm ngoài 0–4 hoặc trích dẫn không có trong câu trả lời. AI chỉ ra số đoạn bằng chứng; web ánh xạ về nguyên văn tiếng Việt để tránh dựng trích dẫn từ bản dịch. Có thể đánh giá lại từng câu. Dữ liệu được render dưới dạng text an toàn. Lưu tối đa 10 báo cáo riêng trong trình duyệt bằng `devprep-interviews-v1`; chưa đồng bộ theo account. Chat debate giữ trong lần mở trang; câu hỏi kiến thức có thể lưu vào danh sách ôn lại hiện có.

`interview-core.js` xử lý rubric/parser/scoring; `interview-ai.js` kết nối AI, dịch và kiểm tra phản hồi; `interview.js` quản lý dialog, chat và lịch sử. Hooks WebMCP cũ vẫn dùng cùng validation khi có agent tương thích; luồng AI mới không phụ thuộc ChatGPT hoặc WebMCP.

Không cần đăng nhập Sites để dùng bản GitHub Pages. Không tích hợp ChatGPT plan usage hoặc OpenAI API trong luồng mới.

## Hosting

Hosting hiện chuyển sang GitHub Pages tại `https://huyvulccd.github.io/study-tech-web/`. Repo mã nguồn `study-tech` giữ private; repo public `study-tech-web` chỉ chứa các file phát hành đã được người dùng đồng ý công khai, gồm nội dung bài học và case dự án. GitHub Pages dùng nhánh `main`, thư mục gốc và `.nojekyll`.

Chạy `powershell -NoProfile -File scripts/deploy-github-pages.ps1` để build và xuất bản bằng kết nối GitHub đã lưu trong Git Credential Manager. Script chỉ đưa các file allowlist trong `dist/` sang repo public, không đưa `.openai`, tests, tài liệu nội bộ hoặc Git của repo nguồn. Sau khi push, GitHub tự build Pages; kiểm tra trạng thái Pages/HTTP trước khi báo deploy xong. Các đường dẫn asset tương đối hỗ trợ project subpath.

Workflow `.github/workflows/static.yml` của repo private kiểm tra nội dung / AI logic và lưu artifact `dist/`, không cố deploy Pages từ repo private. GitHub đã xác nhận build Pages của repo public và workflow kiểm tra nguồn đều thành công; URL và các asset chính trả HTTP 200.

`.openai/hosting.json` chỉ giữ tham chiếu Site cũ; script deploy mới không gọi Sites. Quyền chia sẻ Site cũ đã được thu hồi, chỉ owner còn truy cập; xóa vĩnh viễn cần thực hiện trong giao diện Sites.

Tiến độ học lưu theo origin trình duyệt. Khi chuyển từ file local sang URL host hoặc đổi thiết bị, dữ liệu localStorage cũ không tự chuyển theo.

## Kiểm tra nội dung

Chạy `node tests/verify-content.cjs`, `node tests/verify-interview.cjs` và `node tests/verify-ai.cjs`. Check dùng Node built-in, kiểm tra dữ liệu, rubric, mapping bằng chứng, phản hồi lỗi, debate và boundary HTTP cục bộ. `tests/verify-ai-ui.cjs <đường-dẫn-jsdom>` kiểm tra UI thật với phản hồi model fixture. Các fixture không chứng minh chất lượng hoặc khả năng inference trên máy thực.

Đã kiểm tra bằng jsdom: kết nối, hỏi/chấm trong web, debate không đổi điểm, dừng, lỗi không mất input, escape nội dung và chuyển câu; regression chuyển môn, lọc, tìm kiếm và lưu tiến độ. Chưa kiểm tra trực quan, model Nano/dịch thực hoặc OAuth/inference Gemini trên máy người dùng. Những máy không hỗ trợ sẽ hiện trạng thái không dùng được, không giả câu trả lời AI.
