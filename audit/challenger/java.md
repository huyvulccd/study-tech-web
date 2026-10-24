# Java — phản biện độc lập

Baseline 901705740922ae06aa38041902f5eaeadcae2178. Đã đọc toàn bộ `java.js`: 20 lessons/48 concepts/60 câu hỏi, mọi code/rules/workflow/tradeoff/deep answer; `java-project.js`: 3 proposal cases/9 câu case.

## J-V1 — confirmed, medium: giới hạn instanceof generic thiếu điều kiện Java 16+

Finding do verifier đề xuất, challenger kiểm nguồn và tái hiện độc lập rồi xác nhận.

- File/ID: `content/java.js`, lesson `java-generics`, concept `Type erasure và raw type`, rules[1]: “Không dùng instanceof List<String>; có thể kiểm tra List<?> rồi kiểm tra dữ liệu theo nhu cầu.”
- File/ID: cùng file, câu `java-type-erasure`, answer: “Vì vậy không kiểm tra instanceof List<String> trực tiếp hoặc tạo new T() thông thường.”
- Lỗi: đây đúng cho Object/List<?> muốn xác minh element type, nhưng không đúng như luật tuyệt đối trên scope Java 8+ có JDK 21 đối chiếu. Từ Java 16, một số refinement parameterized type an toàn theo static type được chấp nhận.
- Counterexample: `Collection<String> values = new ArrayList<String>(); values instanceof List<String>` biên dịch bằng javac 21 `--release 17` và chạy `true`. Cùng source với `--release 8` lỗi, compiler nêu cần source 16+. File thực nghiệm độc lập: `audit/challenger/GenericInstanceofProbe.java`. Vẫn không có runtime kiểm mọi phần tử là String; không mở rộng ví dụ này sang Object input.
- Nguồn primary: JLS 21 §15.20.2, đoạn “Prior to Java SE 16”: https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.20.2 .
- Patch cụ thể cho rule: “Từ Object hoặc List<?> không thể dùng instanceof List<String> để xác minh kiểu phần tử; có thể kiểm tra List<?> rồi kiểm tra dữ liệu. Java 16+ cho phép một số refinement an toàn như Collection<String> sang List<String> khi static type đã đủ, không phải kiểm tra String cho từng phần tử lúc chạy.”
- Patch answer: thay mệnh đề tuyệt đối bằng “Không thể dùng instanceof List<String> từ Object/List<?> để kiểm chứng kiểu từng phần tử; Java 16+ vẫn cho một số refinement generic an toàn theo static type. new T() thông thường vẫn không hợp lệ.” Giữ câu giải thích erasure còn đúng. Dùng source `expressions` sẵn có.

Các vùng còn lại chưa tìm lỗi bản chất. Đã phản kiểm HashMap treeify 8/64 và lookup same-hash không Comparable; CHM compound/value mutable; Future timeout/cancel không rollback; fixed/cached queue và max growth; ThreadLocal worker reuse; stream peek elision/reduction contract/toList versions; Optional eager fallback; heap leak khác resource leak/GC collector assumptions. Verifier đọc độc lập cùng kết luận chỉ J-V1.

## Từng lesson đã phản kiểm

| Lesson ID | Điều kiện/phản ví dụ đã kiểm | Verdict |
| --- | --- | --- |
| java-oop | Interface hiện đại có default/static/private nhưng không instance state; override khác overload/static hiding. | Giữ |
| java-values-equality | Mutate object khác reassign reference; final không immutable; mutable hash key có thể mất lookup. | Giữ |
| java-strings | Literal/intern không là mọi String runtime; builder vẫn giữ toàn bộ output. | Giữ |
| java-generics | Parameterized instanceof có ngoại lệ an toàn từ Java 16+, không kiểm element type từ Object. | J-V1 đã xác nhận và sửa |
| java-collections-contracts | Unmodifiable view không snapshot/deep immutable; fail-fast chỉ best effort. | Giữ |
| java-array-lists | LinkedList O(1) chèn không bao tìm vị trí; ArrayList locality chỉ slots/reference. | Giữ |
| java-hashmap | Treeify cần bin/capacity và không universal O(log n) với mọi key cùng hash. | Giữ |
| java-sorted-sets | TreeSet compare=0 gộp phần tử dù equals khác; tie-breaker cần nghiệp vụ ổn định. | Giữ |
| java-concurrent-map | Thread-safe map không atomic get-put/mutable values/nhiều JVM. | Giữ |
| java-threads-tasks | run/call trực tiếp vẫn đồng bộ; Future isDone gồm failure/cancel. | Giữ |
| java-locks | JDK monitors cùng object; timed tryLock không tự loại vòng chờ, untimed tryLock có thể barging. | Giữ |
| java-volatile-atomic | volatile++ không RMW atomic; nhiều atomic fields không làm một invariant atomic. | Giữ |
| java-executors | Fixed queue không giới hạn; max threads thường tăng sau queue đầy; virtual threads vẫn giới hạn DB. | Giữ |
| java-cancellation-context | Timeout không cancel, cancel không rollback; ThreadLocal theo thread cần cleanup task. | Giữ |
| java-exceptions-resources | Checked không đồng nghĩa retryable; close/suppressed/owner không thay commit. | Giữ |
| java-streams | count có thể bỏ peek; terminal/collector không tự memory constant hay mutable list. | Giữ |
| java-parallel-streams | Blocking I/O/common pool/context không tự an toàn; cần associative reduction và benchmark. | Giữ |
| java-optional | orElse tính đối số dù present; orElseGet không single-flight hay cache. | Giữ |
| java-memory | Primitive field vẫn trong object; reachable retention/capacity/resource đều có thể cạn khác nhau. | Giữ |
| java-gc | Cycle không tự giữ sống; Eden/Survivor/promotion tùy collector; G1 regions. | Giữ |

Không có tranh chấp kỹ thuật còn mở. Root đã sửa rule, answer và thêm source expressions; challenger đã đọc lại git diff và accepted fix qua message. Không còn mệnh đề cấm tuyệt đối, vẫn giữ rõ erasure không xác minh từng phần tử. Challenger không sửa content/UI.
