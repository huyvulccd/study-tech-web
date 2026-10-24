# Kiểm chứng Java

Đã tự đọc đủ 20 lesson/48 concept/60 knowledge question và 3 case/9 case question, toàn bộ field và code examples của baseline `9017057`. IDs trong `coverage.json`.

## J-V1 — thiếu điều kiện phiên bản của instanceof generic

Mức: medium, phát biểu kiến thức ngôn ngữ quá tuyệt đối. Tôi tìm độc lập; agent A đã phản kiểm bằng compiler riêng và xác nhận.

Vị trí: `content/java.js:116`, lesson `java-generics`, concept `Type erasure và raw type`, rules[1]; `content/java.js:122`, answer của `java-type-erasure`.

Hai câu đang nói không dùng/không kiểm tra `instanceof List<String>` trực tiếp. Điều đó đúng cho nguồn `Object` hoặc `List<?>` khi cần kiểm tra kiểu phần tử, nhưng không đúng tuyệt đối ở Java 16+: một số phép refinement được compiler cho phép khi kiểu tĩnh đã chứng minh chuyển kiểu an toàn.

[JLS 17 §15.20.2](https://docs.oracle.com/javase/specs/jls/se17/html/jls-15.html#jls-15.20.2), đoạn sau ví dụ Test, giải thích giới hạn reifiable của vế phải instanceof được nới từ Java 16; ví dụ List<Integer> có thể kiểm tra ArrayList<Integer>. Đây không phải kiểm tra kiểu từng phần tử ở runtime.

Runtime/compiler thực đã chạy: Oracle javac 21.0.7 với `--release 17` biên dịch `audit/verifier/GenericInstanceofValid.java` thành công, chạy JVM 21.0.7 in `true`; source dùng Collection<String> → List<String>. `GenericInstanceofInvalid.java` dùng Object → List<String> thất bại đúng dự kiến: `Object cannot be safely cast to List<String>`. Đây là kiểm compiler target Java 17 chạy trên JVM 21, không nhận là đã chạy JVM 17.

Patch đề xuất concept rule: “Với giá trị có kiểu Object hoặc List<?>, không thể dùng instanceof List<String> để xác minh kiểu từng phần tử; thường kiểm tra List<?> rồi validate dữ liệu. Java 16+ cho phép một số refinement tham số hóa an toàn theo kiểu tĩnh, như Collection<String> sang List<String>; vẫn không kiểm tra từng phần tử là String.”

Patch answer: giữ định nghĩa erasure; đổi ví dụ tuyệt đối thành “Không tạo new T() thông thường; từ Object/List<?> không dùng instanceof List<String> để kiểm kiểu phần tử. Java 16+ có ngoại lệ refinement an toàn theo kiểu tĩnh.” Thêm nguồn `expressions` hiện có vào lesson/question để dẫn JLS mới bên cạnh tutorial generics cũ.

## Các điểm không kết luận là lỗi

Đã phản kiểm điều kiện HashMap treeify 8/64 và lookup same-hash không-comparable; CHM không có transaction nhiều key/value mutable; volatile khác atomic; Future timeout khác cancel; fixed queue khác max workers; virtual threads không tăng DB capacity; Stream peek có thể bị elide; Optional.orElse eager; heap/resource leak và collector-specific young/old. Nội dung đã nêu đúng điều kiện cần thiết; không patch để thêm độ phức tạp.

Các case Java giữ proposal; không gán collection/executor/ThreadLocal/JVM/collector vào kinh nghiệm production chưa được cung cấp.

Root đã áp J-V1; tôi đọc lại concept rule, question answer và sources ở source sau patch, chấp nhận. Không còn unresolved finding Java. Không nhận đã chạy các snippet/harness do root chạy riêng.

## Phản kiểm từng lesson

Bảng ghi điều kiện thực đã đối chiếu trong lượt đọc độc lập; không phải transcript giả. Mỗi ID bao toàn bộ field đã đọc, kể cả câu hỏi liên kết và follow-up trong coverage. “Giữ” có nghĩa chưa có finding cần patch trong phạm vi, không phải cam kết đúng tuyệt đối mọi môi trường. Đã đọc bảng challenger tương ứng và xác nhận verdict từng ID qua message.

| Lesson ID | Điều kiện/khẳng định đã thử bác bỏ | Verdict verifier |
| --- | --- | --- |
| java-oop | Interface hiện đại có default/static/private nhưng không instance state; overload/static hiding khác override polymorphism. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-values-equality | Mutate object khác reassign reference pass-by-value; final không deep immutable; hash key cần equality ổn định. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-strings | String pool không chứa mọi String runtime; builder vẫn giữ toàn output; buffer synchronization không atomic cả workflow. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-generics | instanceof generic có ngoại lệ refinement theo kiểu tĩnh từ Java 16; Object/List<?> không kiểm kiểu String của từng phần tử. | J-V1: xác nhận lỗi thiếu điều kiện; patch của root đã đọc lại và chấp nhận. |
| java-collections-contracts | Unmodifiable view khác snapshot/deep immutability; asList fixed size; toList APIs có hợp đồng khác; fail-fast best effort. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-array-lists | LinkedList O(1) sửa node không bao tìm vị trí; ArrayList locality ở slot references, không bảo đảm object liền nhau. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-hashmap | Treeify OpenJDK21 có bin threshold/capacity64 và không universal logarithmic cho mọi same-hash non-comparable key. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-sorted-sets | TreeSet compare=0 quyết định trùng theo order; comparator phải đủ tie-breaker và ổn định, không mutate sort key. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-concurrent-map | CHM get-put/value mutable/nhiều key vẫn cần protocol; không dùng Segment Java7 cho implementation hiện đại. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-threads-tasks | run/call trực tiếp vẫn sync; isDone gồm failed/cancelled; submit chưa completed/durable và Future timeout không tự cancel. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-locks | Cùng monitor mới phối hợp; tryLock/fairness không tự ngăn deadlock hoặc bảo đảm FIFO scheduler; sleep không nhả monitor. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-volatile-atomic | volatile visibility-ordering không làm ++ atomic; atomic fields riêng không làm cả invariant atomic; callbacks có thể retry. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-executors | Fixed pool queue factory không giới hạn; max tăng sau enqueue/full; virtual threads vẫn giới hạn downstream và behavior version. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-cancellation-context | Timeout/cancel không rollback effect; interrupt hợp tác; ThreadLocal theo thread cần finally cleanup; executor theo owner. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-exceptions-resources | Checked/unchecked không quyết định retryable; TWR close/suppressed/ownership không thay transaction commit/rollback. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-streams | Lazy stream có thể elide peek; terminal không bảo đảm constant-memory; collect/toMap/reduce phải đúng contract. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-parallel-streams | Parallel split/combine và associativity cần đúng; common pool/blocking/context và benchmark không tự an toàn/nhanh. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-optional | orElse eager dù present; orElseGet không single-flight/cache; Optional không che dependency error bằng empty. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-memory | Primitive field vẫn thuộc object; frame return không xóa object reachable; capacity/OOM khác heap/resource leak. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
| java-gc | Cycle không tự giữ sống từ roots; Eden/Survivor/promotion tùy collector, G1 regions; GC không thay close. | Giữ: điều kiện đã có trong bài; chưa tìm thấy phản ví dụ làm sai kết luận trong phạm vi. |
