# Java Core — kế hoạch và tự duyệt

Đầu vào: năm nhóm người học cung cấp ngày 24/10/2026. Giữ hướng phỏng vấn Backend Middle/Middle+, lý thuyết trước câu hỏi; không chép nguyên các kết luận hiệu năng thiếu điều kiện.

## Trình tự học

1. OOP: đóng gói/đa hình, abstract class/interface và composition.
2. Giá trị, reference, equals/hashCode và truyền tham số.
3. String, string pool, StringBuilder/StringBuffer.
4. Generics và wildcard đủ để đọc Collections/Stream.
5. Collection/List/Set/Map, iterator và tính sửa được của collection.
6. Array, ArrayList, LinkedList và Deque.
7. HashMap: hashing/collision, resize và treeify đúng điều kiện OpenJDK 21.
8. HashSet/TreeSet, TreeMap và Comparator.
9. ConcurrentHashMap, Hashtable, synchronizedMap và thao tác ghép.
10. Thread/Runnable/Callable/Future và kết quả/lỗi của task.
11. synchronized/ReentrantLock, deadlock và fairness.
12. Visibility/happens-before, volatile và atomic update.
13. Thread pool: fixed/cached, bounded queue, rejection và virtual threads (Java 21).
14. Timeout, interrupt/cancellation, ThreadLocal và vòng đời executor.
15. Exception và try-with-resources.
16. Lambda, Stream pipeline và collectors.
17. Parallel Stream và đo hiệu năng theo workload.
18. Optional và xử lý kết quả không tồn tại.
19. Stack/heap, object lifetime và memory/resource leak.
20. GC/young-old và chẩn đoán bộ nhớ — ưu tiên học sau cùng.

Mỗi bài có định nghĩa, vì sao tồn tại, ít nhất hai khái niệm với quy tắc/ví dụ/câu nói mẫu, luồng và đánh đổi; hai câu lý thuyết + một tình huống. Hỏi thêm Middle+ không yêu cầu chứng minh JMM, viết lock-free algorithm, thuộc mã nguồn JDK hoặc tuning mọi collector.

## Những nhận định phải sửa rõ trong nội dung

- ArrayList lưu mảng reference, không bảo đảm các object nằm liên tiếp trong RAM. Locality/memory overhead là lợi thế thường gặp, không đủ chứng minh mọi workload nhanh hơn.
- HashMap có TREEIFY_THRESHOLD=8 nhưng còn điều kiện capacity >=64; nhỏ hơn có thể resize. Không hứa mọi collision tree đều đạt O(log n) cho mọi kiểu key.
- ConcurrentHashMap hiện đại không dùng mô hình Segment cố định của Java 7; đọc thường không khóa, cập nhật phối hợp CAS/đồng bộ theo bin. Không có bảo đảm “luôn cực nhanh” hay atomic toàn bộ chuỗi lệnh.
- volatile mô tả visibility/ordering theo JMM, không phải cam kết mọi lần đọc truy cập RAM vật lý. count++ vẫn là read-modify-write.
- tryLock không tự loại mọi deadlock; fairness không hứa lịch chạy tuyệt đối. synchronized không mặc định chậm hơn ReentrantLock.
- FixedThreadPool có queue không giới hạn; cached có thể tạo quá nhiều platform thread. Bounded ThreadPoolExecutor là một lựa chọn cho kiểm soát tải, không phải quy tắc luôn dùng bất kể virtual threads/framework.
- Primitive có thể là field ở heap; reference không chỉ nằm ở stack. new không phải con đường duy nhất tạo object; JIT có thể loại allocation.
- Không đóng I/O/connection thường là resource leak, không đồng nghĩa mọi trường hợp đều là heap leak. GC không thay close/try-with-resources.
- Stream/parallel không có ngưỡng kích thước hay ưu thế tốc độ tuyệt đối; tránh side effects và blocking I/O trên common pool theo thói quen.
- Eden/Survivor/Old là mô hình generational theo collector; G1 dùng regions, không phải mọi JVM đều có ba vùng vật lý cố định.

## Case dự án

Ba phương án luyện áp dụng vào bối cảnh đã mô tả: xử lý CSV theo lô không giữ toàn bộ dữ liệu; giới hạn task đồng thời với DB/API; quản lý context và resource trong worker. Không gán chi tiết Java, pool size hoặc số đo production chưa được xác nhận.

## Tự duyệt

Mỗi mục phải trả lời được: người mới có định nghĩa để nói không; lý do tồn tại đã rõ chưa; quy tắc có đủ điều kiện không; ví dụ có thực tế không; đáp án có gọn mà không thiếu ý; phần sâu có vượt Middle/Middle+ không?

## Tiến độ

- [x] Đọc gợi ý, cấu trúc app và nguồn chính thức.
- [x] Viết 20 bài / 60 câu kiến thức và 3 case đề xuất.
- [x] Rà nghĩa, ví dụ và phạm vi; kiểm tra snippet Java và tương tác/copy.
- [x] Phát hành GitHub Pages, kiểm tra đúng bản mới và lưu thay đổi vào repo nguồn.

## Kết quả rà nội dung và kiểm tra

- 20 bài / 48 khái niệm / 60 câu kiến thức: 40 lý thuyết, 20 tình huống. Ba case đề xuất có 9 câu dự án. GC đứng cuối, ngoài phần kiến thức bắt buộc học trước.
- Mỗi khái niệm có định nghĩa, lý do, ít nhất ba quy tắc, ví dụ và câu nói mẫu. Đáp án ngắn đi cùng nền tảng, checklist Middle, khung nói và hỏi thêm Middle+.
- Đã sửa các nhận định thiếu điều kiện về locality, treeify, Segment/ConcurrentHashMap, volatile, fairness, thread pool, vùng nhớ, resource leak và hiệu năng Stream/parallel.
- Nguồn đối chiếu: Java SE 21 API, JLS/JVMS, mã OpenJDK 21, tài liệu Oracle GC/troubleshooting/virtual threads và OpenJDK JMH. Phiên bản này là bối cảnh học, không gán cho production.
- Năm đoạn code công bố được trích trực tiếp từ dữ liệu bài, thêm imports/phần bao chạy mẫu rồi biên dịch/chạy bằng javac/java 21.0.7: truyền reference, bounded executor, resource reader, pipeline tổng và Optional fallback đều cho kết quả đã ghi.
- Node/schema và prompt đạt; jsdom đạt lý thuyết trước câu hỏi, thứ tự GC, bộ lọc, tìm kiếm, tiến độ giữa môn và copy đúng bài Java. Toàn bộ 81 bài / 17 case có copy/fallback và không gọi mạng.
- Giới hạn: chưa kiểm tra trực quan bằng browser thật, benchmark hiệu năng hoặc kiểm chứng cấu hình dự án. Không đưa số tốc độ/pool size/collector production chưa có bằng chứng.
- Phát hành GitHub Pages: commit `63e575903ca1c40015eee3884c1a6fca2323569e` đã built; trang chính và hai file Java trả HTTP 200, nội dung live khớp build local tại https://huyvulccd.github.io/study-tech-web/.
