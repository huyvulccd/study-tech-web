# Rà soát Java Core — 01/12/2026

- **Phạm vi:** chỉ `content/java.js` (20 lesson, 48 concept, 60 câu hỏi, 5 code example, 1 bảng comparison). Đã đọc toàn bộ từng field: overview/problem/solution, concept (meaning/purpose/rules/practicalExample/interviewAnswer), workflow, tradeoffs, example, comparison, question (answer/minimum/middle/deep/deepAnswer/frame/sources).
- **Baseline:** theo README "Quy chuẩn nội dung": nền Java 8+, API mới ghi phiên bản, nội bộ minh họa theo OpenJDK 21. Tôi giữ nguyên các mệnh đề tác giả cố ý đặt điều kiện (treeify có điều kiện capacity, CHM hiện đại khác Segment, volatile theo JMM, virtual threads cần ngân sách downstream, unmodifiable ≠ immutable, heap leak ≠ resource leak…) và không báo lại J-V1 (instanceof generic, đã sửa).
- **Cách làm:** đọc độc lập trước, sau đó mới đọc `audit/challenger/java.md`, `audit/verifier/java.md`, `audit/RESOLUTIONS.md` để tránh trùng. Mọi finding đều kiểm bằng nguồn primary fetch trong lượt này (javadoc 21/20/8, JLS/JVMS 21, source OpenJDK jdk21u, commit openjdk/jdk) hoặc probe chạy trên `java version "21.0.7"` (Oracle HotSpot). Probe nằm ở `audit/review-2026-12-01/probes-java/`.
- **Kết luận chung:** không tìm thấy mệnh đề sai bản chất, code sai hay mâu thuẫn nội bộ. Cả 5 code example compile và in đúng output đã ghi. Các finding bên dưới chủ yếu là thiếu điều kiện phiên bản và thiếu ý Middle hay bị hỏi.

## Tóm tắt

| Mức | Số finding | ID |
| --- | ---: | --- |
| Sai | 0 | — |
| Thiếu điều kiện (gồm điều kiện phiên bản) | 3 | JV-01, JV-04, JV-07 |
| Lỗi thời | 1 | JV-08 |
| Code sai | 0 | — |
| Mâu thuẫn | 0 | — |
| Diễn đạt dễ hiểu sai | 1 | JV-09 |
| Thiếu ý Middle quan trọng (mục 6 của yêu cầu) | 4 | JV-02, JV-03, JV-05, JV-06 |
| **Tổng** | **9** | Ảnh hưởng trung bình: JV-01, JV-02; còn lại thấp |

Các probe đã chạy:

```text
javac -d out ExamplesProbe.java GapProbe.java
java -cp out ExamplesProbe
java --add-opens java.base/java.util=ALL-UNNAMED -cp out GapProbe
```

```text
values-equality: [A, B]
executors: 42
exceptions-resources lines: 2
streams: 30
optional: cached/cached/1
new HashMap<>(100): table after 1st put=128
new HashMap<>(100) after 100 puts: table=256
HashMap.newHashMap(100): table after 1st put=256, after 100 puts=256
count=4, peek calls=0
List.of(null) -> NPE
List.of(..).contains(null) -> NPE
Stream.toList with null -> [a, null]
List.copyOf(list with null) -> NPE
Collectors.toMap value null -> NPE
execute -> uncaught handler: boom-execute
submit -> nothing printed until get(); isDone=true
submit -> get(): ExecutionException cause=boom-submit
CompletableFuture.cancel(true): isCancelled=true, task saw interrupt=false
Thread.stop -> UnsupportedOperationException
```

---

## Findings

### JV-01 — Thiếu điều kiện (ảnh hưởng trung bình): HashMap thiếu ngưỡng resize; lời khuyên "ước lượng capacity" dễ dẫn tới sizing sai

- **Vị trí:** lesson `java-hashmap`, concept "Capacity, load factor và resize": `meaning`, `rules[1]`, `interviewAnswer`; question `java-hashmap-put` `answer`.
- **Trích:** "Load factor đặt mức tải để quyết định tăng bảng; OpenJDK thường dùng mặc định 0.75." / "ước lượng capacity khi biết quy mô vừa bộ nhớ."
- **Vì sao:**
  1. Bài không nêu công thức resize: số entry vượt `capacity × loadFactor` thì bảng tăng khoảng gấp đôi. Đây là câu hỏi phỏng vấn HashMap kinh điển ("khi nào resize?").
  2. Thiếu công thức này, người học dễ viết `new HashMap<>(n)` vì tưởng đã đủ chỗ cho n entry. Thực tế đối số là capacity chứ không phải số mapping, nên map vẫn resize. Probe: `new HashMap<>(100)` có table 128, sau 100 lần put thành 256.
  3. Mặc định 0.75 (và capacity 16) nằm trong javadoc của API, không chỉ là "OpenJDK thường dùng".
- **Nguồn:** https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html
  > "When the number of entries in the hash table exceeds the product of the load factor and the current capacity, the hash table is rehashed … approximately twice the number of buckets."
  > "Constructs an empty HashMap with the default initial capacity (16) and the default load factor (0.75)."
  > API Note của `HashMap(int)`: "To create a HashMap with an initial capacity that accommodates an expected number of mappings, use newHashMap." (`newHashMap` — Since: 19)
  Source jdk21u `resize()`: `newThr = oldThr << 1; // double threshold`
- **Đề xuất sửa:**
  - `meaning`: "Capacity là số bucket; size là số mappings. Theo javadoc, HashMap mặc định có capacity 16 và load factor 0.75; khi số mapping vượt capacity × load factor thì bảng được rehash lên khoảng gấp đôi số bucket."
  - Thêm vào `rules`: "new HashMap<>(n) nhận capacity chứ không phải số phần tử dự kiến: muốn chứa n mapping mà không resize cần capacity ≥ n/0.75; từ Java 19 dùng HashMap.newHashMap(n)."

### JV-02 — Thiếu ý Middle (ảnh hưởng trung bình): Java Core không có CompletableFuture; câu "cancel(true) có thể interrupt" không đúng với CompletableFuture

- **Vị trí:** lesson `java-threads-tasks` (overview, concept "Future và quan sát thất bại"); lesson `java-cancellation-context`, concept "Interrupt và cooperative cancellation" `meaning`; question `java-cancel-interrupt` `answer`; lesson `java-parallel-streams`, concept "Common pool, blocking và benchmark". `grep` toàn thư mục content: CompletableFuture chỉ xuất hiện trong `spring.js` (bài @Async).
- **Trích:** "cancel(true) trên Future có thể yêu cầu interrupt task đang chạy…"
- **Vì sao:**
  1. CompletableFuture là API concurrency Java 8 mà backend Middle dùng hằng ngày và hay bị hỏi. Bài Java Core chỉ dạy Future/ExecutorService.
  2. Có hai hệ quả kỹ thuật nối thẳng với nội dung hiện có:
     - Các method `*Async` không truyền Executor chạy trên `ForkJoinPool.commonPool()`. Đây chính là pool mà bài parallel stream cảnh báo không nên dùng cho blocking I/O.
     - Với CompletableFuture, `cancel(true)` không interrupt task. Người học áp nguyên bài cancellation sẽ kỳ vọng sai.
- **Nguồn:** https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html
  > "All async methods without an explicit Executor argument are performed using the ForkJoinPool.commonPool() (unless it does not support a parallelism level of at least two…)"
  > `cancel`: "mayInterruptIfRunning - this value has no effect in this implementation because interrupts are not used to control processing."
  Probe: `CompletableFuture.cancel(true): isCancelled=true, task saw interrupt=false`.
- **Đề xuất sửa:**
  - Thêm concept vào `java-threads-tasks`: "CompletableFuture (Java 8) là Future có thể nối bước (thenApply/thenCompose/thenCombine) và xử lý lỗi (exceptionally/handle). Method *Async không truyền Executor chạy trên ForkJoinPool.commonPool(), dùng chung với parallel stream, nên việc blocking I/O cần executor riêng có giới hạn."
  - Sửa `meaning` của concept cancellation: "…cancel(true) trên Future do ExecutorService trả về (FutureTask) có thể interrupt task đang chạy; với CompletableFuture, cancel chỉ hoàn tất future bằng CancellationException và không interrupt task."

### JV-03 — Thiếu ý Middle (thấp–trung bình): chưa phân biệt exception của `execute` và `submit`

- **Vị trí:** lesson `java-threads-tasks`, concept "Future và quan sát thất bại" `meaning`/`rules`; question `java-task-hidden-error` `answer`.
- **Trích:** "Task thất bại qua submit thường được Future.get báo bằng ExecutionException…"
- **Vì sao:**
  - Câu "exception trong thread pool đi đâu, execute khác submit thế nào?" rất hay được hỏi. Bài chỉ mô tả nhánh submit.
  - Với `execute`, exception không bắt kết thúc worker và đi tới UncaughtExceptionHandler, nên có log.
  - Với `submit`, FutureTask giữ exception lại. Nếu không ai gọi `get()` thì lỗi biến mất hoàn toàn. Đây chính là nguyên nhân gốc của scenario `java-task-hidden-error`.
- **Nguồn:** https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html (`afterExecute`)
  > "When actions are enclosed in tasks (such as FutureTask) either explicitly or via methods such as submit, these task objects catch and maintain computational exceptions, and so they do not cause abrupt termination…"
  Probe: `execute -> uncaught handler: boom-execute`; `submit -> nothing printed until get(); isDone=true`; `get(): ExecutionException cause=boom-submit`.
- **Đề xuất sửa:** thêm rule: "execute(Runnable): exception không bắt làm worker kết thúc và đi tới UncaughtExceptionHandler. submit(...): exception được giữ trong Future, sẽ không xuất hiện ở đâu nếu không gọi get(), nên phải get/log hoặc bọc task để ghi lỗi."

### JV-04 — Thiếu điều kiện phiên bản (thấp): `count()` bỏ qua `peek` chỉ được phép từ Java 9

- **Vị trí:** question `java-stream-lazy` `deepAnswer`.
- **Trích:** "count có bắt buộc chạy mọi peek không? — Không. Implementation có thể tối ưu bỏ bước nếu kết quả suy ra mà không cần duyệt."
- **Vì sao:** baseline là Java 8+. Javadoc Java 8 định nghĩa `count()` tương đương `mapToLong(e -> 1L).sum()` và không có điều khoản cho phép bỏ pipeline. Điều khoản đó chỉ có ở javadoc các bản sau (21 có). Trên JDK 21, probe cho `count=4, peek calls=0`. Kết luận "không đặt nghiệp vụ trong peek" vẫn đúng, chỉ thiếu mốc phiên bản.
- **Nguồn:**
  - Java 8: https://docs.oracle.com/javase/8/docs/api/java/util/stream/Stream.html — "This is a special case of a reduction and is equivalent to: return mapToLong(e -> 1L).sum();"
  - Java 21: https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html — "An implementation may choose to not execute the stream pipeline … if it is capable of computing the count directly from the stream source."
- **Đề xuất sửa:** "Không bắt buộc. Từ Java 9, javadoc cho phép count() không chạy pipeline nếu tính được số phần tử từ nguồn, và khi đó peek không được gọi (JDK 21 đã kiểm). Trên Java 8, count được mô tả tương đương mapToLong(e -> 1L).sum(). Dù phiên bản nào, không dùng peek làm bước nghiệp vụ bắt buộc."

### JV-05 — Thiếu ý Middle (thấp): hợp đồng null của List.of/copyOf, Stream.toList và Collectors.toMap

- **Vị trí:**
  - lesson `java-collections-contracts`, concept "Unmodifiable, immutable và backed view" `rules[2]`
  - question `java-unmodifiable` `minimum`
  - lesson `java-streams`, concept "Collectors, reduction và boxing" `rules[0..2]`
  - question `java-stream-tomap-duplicate`
- **Trích:** "List.of (Java 9), List.copyOf (Java 10), Stream.toList (Java 16) không hỗ trợ thay đổi list…"
- **Vì sao:** bài đã nói các API này có "hợp đồng khác nhau" nhưng chỉ nêu mutability. Khác biệt về null là lỗi migrate rất thường gặp:
  - List.of/copyOf ném NPE khi có phần tử null, kể cả `contains(null)`.
  - Stream.toList cho phép null (implementation requirement dựa trên `Arrays.asList(toArray())`).
  - Đổi `collect(toList())` → `toList()` → `List.copyOf` có thể đổi hành vi.
  - Với kịch bản import file, `Collectors.toMap` gặp value null cũng ném NPE trên OpenJDK 21. Javadoc `toMap(Function,Function)` không ghi điều này, nên coi là hành vi implementation.
- **Nguồn:**
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html — "They disallow null elements. Attempts to create them with null elements result in NullPointerException."
  - Stream.toList (javadoc 21) — "Collections.unmodifiableList(new ArrayList<>(Arrays.asList(this.toArray())))"
  - Probe: `List.of(..).contains(null) -> NPE`, `Stream.toList with null -> [a, null]`, `List.copyOf(list with null) -> NPE`, `Collectors.toMap value null -> NPE`.
- **Đề xuất sửa:** thêm rule: "List.of/List.copyOf không nhận phần tử null (NPE, kể cả contains(null)); Stream.toList cho phép null; Collectors.toList không cam kết mutability. Khi đổi giữa các API này phải kiểm cả null lẫn khả năng sửa. Trên OpenJDK, toMap gặp value null cũng ném NPE nên cần xử lý giá trị thiếu trước khi collect."

### JV-06 — Thiếu ý Middle (thấp): volatile vẫn có atomicity cho từng lần đọc/ghi, kể cả long/double

- **Vị trí:** lesson `java-volatile-atomic`, concept "volatile và happens-before"; question `java-volatile` `answer`; question `java-atomic-counter` `answer` ("volatile int bảo vệ visibility truy cập biến").
- **Vì sao:**
  - Bài nhấn đúng ý "volatile không làm count++ atomic", nhưng không nói phần volatile có bảo đảm: mỗi lần đọc/ghi đơn lẻ là atomic.
  - Với `long`/`double` thì đây là khác biệt thật: không volatile có thể bị xé 32-bit.
  - Interviewer mạnh thường hỏi "volatile có atomic không?". Câu trả lời chuẩn là "từng read/write thì có, compound thì không".
- **Nguồn:** https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html §17.7
  > "a single write to a non-volatile long or double value is treated as two separate writes: one to each 32-bit half."
  > "Writes and reads of volatile long and double values are always atomic."
- **Đề xuất sửa:** thêm rule: "Mỗi lần đọc hoặc ghi một biến volatile là atomic, kể cả long/double (JLS §17.7: long/double không volatile có thể bị ghi thành hai nửa 32-bit). Tuy vậy thao tác ghép như count++ hay check-then-act vẫn không atomic."

### JV-07 — Thiếu điều kiện phiên bản (thấp): pinning của virtual thread cần mốc JDK 21 so với JDK 24

- **Vị trí:** lesson `java-executors`, concept "Virtual threads — Java 21" `rules[2]`; question `java-virtual-threads` `deepAnswer`.
- **Trích:** "Hiệu ứng blocking/pinning phụ thuộc phiên bản JVM và thư viện; đối chiếu môi trường…"
- **Vì sao:**
  - Điều kiện đã đúng hướng nhưng còn mơ hồ. Đến 12/2026 câu hỏi "synchronized có pin virtual thread không?" có đáp án cụ thể theo phiên bản.
  - JDK 21: có pin khi chạy trong synchronized hoặc native/foreign.
  - JDK 24 (JEP 491): synchronized không còn pin, chỉ native/foreign còn pin.
  - Không nêu mốc thì người học không trả lời được câu hỏi tiếp theo.
- **Nguồn:**
  - JDK 21: https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html — "A virtual thread is pinned in the following situations: The virtual thread runs code inside a synchronized block or method; The virtual thread runs a native method or a foreign function"
  - JDK 24: https://docs.oracle.com/en/java/javase/24/core/virtual-threads.html — "A virtual thread is pinned when it runs a native method or a foreign function"
  - Commit OpenJDK: https://github.com/openjdk/jdk/commit/78b80150e009745b8f28d36c3836f18ad0ca921f — "8338383: Implement JEP 491: Synchronize Virtual Threads without Pinning". Đã kiểm bằng `gh api …/compare/jdk-24+25...78b80150e0` → `behind`, tức commit đã nằm trong nhánh JDK 24.
- **Đề xuất sửa:** "Trên JDK 21, virtual thread bị pin khi block trong synchronized hoặc khi chạy native/foreign function. Từ JDK 24 (JEP 491), synchronized không còn pin, chỉ native/foreign còn pin. Pinning làm giảm khả năng mở rộng chứ không làm sai kết quả; vẫn cần đối chiếu JDK đang chạy."

### JV-08 — Lỗi thời (thấp): Thread.stop và finalize được mô tả như API còn hoạt động

- **Vị trí:**
  - lesson `java-cancellation-context`, concept "Interrupt và cooperative cancellation" `rules[2]` ("không dùng Thread.stop")
  - question `java-cancel-interrupt` `minimum`: "Interrupt khác Thread.stop: đó là tín hiệu theo hợp đồng, không cưỡng chế kết thúc an toàn ở mọi điểm."
  - question `java-gc-reachability` `deep`/`deepAnswer` (finalize/cleaner)
- **Vì sao:**
  - Câu so sánh ngầm hiểu Thread.stop vẫn "cưỡng chế kết thúc". Thực tế từ JDK 20 method này luôn ném UnsupportedOperationException.
  - finalize đã deprecated for removal (JEP 421).
  - Với nội bộ minh họa theo OpenJDK 21, nên ghi rõ để người học khỏi nói "dùng stop thì nguy hiểm" như thể nó còn chạy.
- **Nguồn:**
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html — stop(): "Throws: UnsupportedOperationException - always". Javadoc JDK 20 (…/javase/20/…/Thread.html) cũng ghi "UnsupportedOperationException - always". Probe JDK 21: `Thread.stop -> UnsupportedOperationException`.
  - https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html — "Finalization is deprecated and subject to removal in a future release… See JEP 421"
- **Đề xuất sửa:**
  - `minimum`: "Interrupt là tín hiệu hợp tác. Thread.stop vốn không an toàn, đã deprecated for removal và từ JDK 20 luôn ném UnsupportedOperationException, nên không còn là lựa chọn."
  - `deepAnswer`: thêm "finalize đã deprecated for removal (JEP 421); cleanup theo GC chỉ là lưới an toàn (Cleaner), không thay close."

### JV-09 — Diễn đạt dễ hiểu sai (thấp): subMap "có thể" backed

- **Vị trí:** lesson `java-sorted-sets`, concept "TreeMap và truy vấn theo key" `rules[1]`.
- **Trích:** "View subMap có thể backed bởi map gốc; hiểu giới hạn và việc sửa dữ liệu."
- **Vì sao:** "có thể" khiến người học nghĩ đôi khi subMap là bản copy. Theo javadoc, view này luôn backed và ghi hai chiều. Ngoài ra put key ngoài range sẽ ném exception, một giới hạn cụ thể nên nêu.
- **Nguồn:** https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html
  > "The returned map is backed by this map, so changes in the returned map are reflected in this map, and vice-versa."
  > "The returned map will throw an IllegalArgumentException on an attempt to insert a key outside of its range…"
- **Đề xuất sửa:** "subMap/headMap/tailMap là view backed bởi map gốc: sửa qua view thì đổi map gốc và ngược lại; put key ngoài range của view ném IllegalArgumentException. Cần snapshot thì copy ra map mới."

---

## Nghi vấn chưa kiểm chứng

- **Hành vi Java 8 thực tế của `count()` với `peek`:** máy chỉ có JDK 21. Compile `--release 8` nhưng chạy trên JDK 21 thì vẫn dùng thư viện 21, nên không chứng minh được gì; probe này đã bị bỏ. JV-04 chỉ dựa vào javadoc Java 8 và 21.
- **Toàn văn trang JEP 491 (openjdk.org trả HTTP 403):** JV-07 dựa trên docs Oracle 21/24 và commit openjdk/jdk, chưa đọc trực tiếp trang JEP.
- **Interrupt có đánh thức blocking read của `java.io` socket/stream cổ điển không** (thường là không, chỉ `InterruptibleChannel` mới phản ứng): chưa fetch nguồn. Nếu đúng, concept volatile ("cần cơ chế timeout/interrupt phù hợp") nên nói rõ "với java.io cổ điển, interrupt thường không đánh thức; dùng timeout/đóng socket".
- **String pool nằm trong heap từ JDK 7 (HotSpot):** là câu phỏng vấn phổ biến nhưng bài không nhắc. Chưa fetch release notes JDK 7 nên không đưa thành finding.
- **"JIT có thể loại bỏ allocation" (escape analysis/scalar replacement):** là chi tiết HotSpot, chưa fetch nguồn HotSpot. Mệnh đề trong bài đã được rào bằng "có thể" và không sai.

## Spot-check nguồn trích dẫn (19 URL)

| Key | Mệnh đề gần đó | Kết quả |
| --- | --- | --- |
| `hashmap` | null key/value, load factor, không thứ tự | Hỗ trợ ("permits null values and the null key") |
| `hashmapCode` (blob jdk21u) | TREEIFY 8, MIN_TREEIFY 64, put xét bin ≥ 8 | Hỗ trợ đúng tới dòng code (`binCount >= TREEIFY_THRESHOLD - 1`, `tab.length < MIN_TREEIFY_CAPACITY → resize()`) |
| `concurrentCode` | CAS + synchronized theo bin, không còn Segment | Hỗ trợ ("CASing it to the bin"; Segment "instantiated … only when serializing") |
| `concurrentMap` | get không block, không có null, size chỉ tạm thời, merge atomic | Hỗ trợ |
| `pool` | core → queue → max, AbortPolicy, CallerRuns | Hỗ trợ |
| `executors` | fixed pool dùng queue không giới hạn | Hỗ trợ ("shared unbounded queue") |
| `virtual` | không pool, dùng semaphore, pinning | Hỗ trợ ("Never Pool Virtual Threads", "the Semaphore class") |
| `lock` | fairness, tryLock không thời hạn chen hàng | Hỗ trợ ("untimed tryLock() … does not honor the fairness setting") |
| `jmm` | happens-before qua volatile/monitor | Hỗ trợ (§17.4.5) |
| `atomic` | hàm update có thể chạy lại khi tranh chấp | Hỗ trợ ("may be re-applied") |
| `streamApi` | count/peek, toList unmodifiable, forEach song song | Hỗ trợ, nhưng xem JV-04 về phiên bản |
| `collectors` | toList không cam kết gì; toMap trùng key → ISE | Hỗ trợ |
| `optional` | dùng làm return type, value-based | Hỗ trợ |
| `object` | hợp đồng equals/hashCode | Hỗ trợ |
| `tasks` | shutdown không chờ; submit(Runnable) trả null | Hỗ trợ |
| `thread` | sleep không nhả monitor; start chỉ một lần | Hỗ trợ ("does not lose ownership of any monitors"; "can be started at most once") |
| `g1` | region có vai trò young/old, humongous object | Hỗ trợ |
| `diagnostics` | OOM không đồng nghĩa leak | Hỗ trợ ("This error does not necessarily imply a memory leak.") |
| `jvm` (JVMS ch.2) | stack/frame/heap | Hỗ trợ phần stack/frame/heap. **Không** định nghĩa reachability/GC roots, trong khi được cite cho `java-gc-reachability`, `java-leak-with-gc`. Đề xuất thêm nguồn JLS §12.6.1 (https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html): "A reachable object is any object that can be accessed in any potential continuing computation from any live thread." |

## Điểm tốt nên giữ

- Phần treeify nêu đủ cả ngưỡng 8/64 lẫn nhánh put, khớp source jdk21u tới từng dòng; nói rõ tree bin không bảo đảm O(log n) với key cùng hash mà không so sánh được.
- ConcurrentHashMap: phân biệt CAS/bin lock với Segment, compound action, size tạm thời, phạm vi một JVM. Tất cả khớp javadoc/source.
- ThreadPoolExecutor: đúng thứ tự core → queue → max, fixed pool có queue không giới hạn, lưu ý CallerRuns. Cả 5 code example compile và chạy đúng output đã ghi.
- Future/cancellation: tách rõ timeout ≠ cancel ≠ rollback; ví dụ Optional orElse/orElseGet chứng minh được bằng probe.
- Memory/GC: tách heap leak, resource leak và live set hợp lệ; young/old phụ thuộc collector, G1 dùng regions/humongous.

## Coverage

**Lesson (20):** java-oop, java-values-equality, java-strings, java-generics, java-collections-contracts, java-array-lists, java-hashmap, java-sorted-sets, java-concurrent-map, java-threads-tasks, java-locks, java-volatile-atomic, java-executors, java-cancellation-context, java-exceptions-resources, java-streams, java-parallel-streams, java-optional, java-memory, java-gc. Đã đọc 48 concept, 5 example (values-equality, executors, exceptions-resources, streams, optional, đều đã chạy probe) và bảng comparison của java-array-lists.

**Question (60):**
- java-abstract-interface, java-polymorphism, java-base-service
- java-pass-by-value, java-equals-hashcode, java-mutated-key
- java-string-pool, java-builders, java-large-csv-string
- java-generics-invariance, java-type-erasure, java-raw-list-cast
- java-list-set-map, java-unmodifiable, java-remove-iteration
- java-array-list-choice, java-locality, java-linkedlist-slow
- java-hashmap-put, java-hashmap-treeify, java-hashmap-slow
- java-hashset-treeset, java-treemap-comparator, java-treeset-lost-booking
- java-concurrent-map-choice, java-map-atomic, java-map-booking-lock
- java-thread-runnable-callable, java-future-result, java-task-hidden-error
- java-sync-lock, java-deadlock, java-lock-not-working
- java-volatile, java-atomic-counter, java-volatile-lost-count
- java-fixed-cached, java-virtual-threads, java-pool-overload
- java-cancel-interrupt, java-threadlocal-cleanup, java-late-task-update
- java-exception-types, java-try-resources, java-connection-exhausted
- java-stream-lazy, java-stream-collectors, java-stream-tomap-duplicate
- java-parallel-when, java-stream-loop-performance, java-parallel-http
- java-optional-purpose, java-optional-orelse, java-optional-cache-load
- java-stack-heap, java-leak-with-gc, java-static-cache-growth
- java-gc-generations, java-gc-reachability, java-gc-spike

**Probe:** `audit/review-2026-12-01/probes-java/ExamplesProbe.java`, `GapProbe.java`. Không sửa file nào khác ngoài báo cáo này và thư mục probe; không chạy lệnh git thay đổi trạng thái.

## Kết quả sửa (01/12/2026)

Chỉ sửa `content/java.js`. Không thêm hoặc bớt chapter/concept/question, không đổi id, không đổi thứ tự chapter (`java-gc` vẫn cuối). Token `MIN_TREEIFY_CAPACITY` vẫn chỉ nằm trong lesson `java-hashmap`. Thêm 4 source key: `completableFuture`, `reachability` (JLS §12.6.1), `list`, `virtual24`; key `object` có sẵn được thêm vào refs của `java-gc-reachability`.

**Đợt 1**
- **JV-01 — Đã sửa:**
  - `meaning` nêu mặc định 16/0.75 theo javadoc và ngưỡng resize gấp đôi.
  - `rules[1]` nêu `new HashMap<>(n)` là capacity, cần ≥ n/0.75, và `HashMap.newHashMap(n)` (Java 19+).
  - Sửa cả `interviewAnswer` và `answer` của `java-hashmap-put`.
- **JV-02 — Đã sửa (không tạo chapter/concept mới):**
  - Lesson `java-executors`: thêm rule CompletableFuture *Async chạy mặc định trên `commonPool()`.
  - Lesson `java-cancellation-context`: `meaning` của concept interrupt và `answer` của `java-cancel-interrupt` nêu `cancel(true)` của CompletableFuture không interrupt.
  - Thêm source `completableFuture` vào hai lesson và câu `java-cancel-interrupt`.
- **JV-03 — Đã sửa:** thêm rule execute/UncaughtExceptionHandler và submit/exception nằm trong Future vào concept "Future và quan sát thất bại"; sửa `answer` của `java-task-hidden-error`; thêm source `pool` (note `afterExecute`).
- **JLS §12.6.1 — Đã thêm:** source `reachability` vào lesson `java-memory`, `java-gc` và câu `java-leak-with-gc`, `java-gc-reachability`.

**Đợt 2**
- **JV-04 — Đã sửa:** `deepAnswer` của `java-stream-lazy` ghi mốc Java 9 và mô tả count của Java 8.
- **JV-05 — Đã sửa:**
  - Thêm rule null cho List.of/copyOf so với Stream.toList (concept Unmodifiable).
  - `minimum` của `java-unmodifiable` nhắc khác biệt null.
  - Rule toMap thêm ý value null gây NPE trên OpenJDK.
  - Thêm source `list`.
- **JV-06 — Đã sửa:** thêm rule volatile read/write atomic, kể cả long/double (JLS §17.7); sửa `answer` của `java-volatile`.
- **JV-07 — Đã sửa:** rule pinning ghi JDK 21 (synchronized còn pin) và JDK 24/JEP 491; sửa `deepAnswer` của `java-virtual-threads`; thêm source `virtual24`.
- **JV-08 — Đã sửa:**
  - Rule cancellation và `minimum` của `java-cancel-interrupt` ghi Thread.stop luôn ném UnsupportedOperationException từ JDK 20.
  - `deepAnswer` của `java-gc-reachability` ghi finalize đã deprecated for removal (JEP 421).
- **JV-09 — Đã sửa:** rule subMap/headMap/tailMap luôn là view backed, put ngoài range ném IllegalArgumentException.
- **Bỏ qua:** không có.

**Kiểm tra cuối (sau đợt 2, chạy tại `D:\life-os\study-tech`):**

```text
node tests/verify-content.cjs
PASS: 8 subjects, 139 complete lessons, 327 concepts, 411 questions, 23 project cases / 78 project questions; 12 Fresher lessons / 36 questions only in Web & API, unchanged 24 Middle lessons, safe IDs and valid sources.
node tests/verify-debate.cjs
PASS: portable debate prompt, level/source preservation, open-ended interview instructions and no AI/network integration in published scripts.
```

Đợt 1 cũng đã chạy hai lệnh trên và đều PASS. Chưa chạy `verify-debate-ui.cjs`/`verify-mechanism-ui.cjs` vì hai test này cần đường dẫn jsdom và không thuộc yêu cầu.
