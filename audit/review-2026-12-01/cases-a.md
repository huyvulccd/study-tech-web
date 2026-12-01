# Rà soát case dự án (Kafka, Redis, Database, Pattern) — 01/12/2026

## 1. Phạm vi và cách làm

**Phạm vi.** 4 file case dự án: `content/kafka-project.js`, `content/redis-project.js`, `content/database-project.js`, `content/patterns-project.js`. Đọc kèm `README.md` (cấu trúc case, `status`, quy tắc về số liệu) và `content/study-content.js`. Mốc: commit `70e7e51` cộng working tree. `content/redis-project.js` có thay đổi **chưa commit** (bản đang sửa dở): đã đọc bản working tree và xem `git diff`. Mọi finding Redis đều ghi **(bản đang sửa dở)**.

Tổng cộng **12 case / 45 câu hỏi dự án**: Kafka 4/21, Redis 2/6, Database 3/9, Pattern 3/9. Số này khớp README. Ba case Pattern dùng spread `...kafkaProject.cases.find(...)` / `...databaseProject.cases.find(...)`, nên chúng kế thừa `status`, `perspective`, `problem`, `flow`, `roles` (và `basis` của `pattern-booking`) từ case gốc. Đã đọc cả phần kế thừa này.

**Cách làm.** Mỗi case được xem qua hai góc:
- **A. Trình bày.** Đối chiếu khung 7 bước: bối cảnh → vấn đề → ràng buộc → quyết định → đánh đổi → kết quả/đo lường → điều sẽ cải thiện. Xét thêm độ trung thực (actual/proposal, nghĩa của số liệu), câu hỏi xoáy chưa chuẩn bị, tính nhất quán giữa các case và rủi ro công khai.
- **B. Đúng kỹ thuật.** Mỗi finding kỹ thuật kèm trích dẫn ≤2 dòng từ tài liệu gốc **đã fetch trong lượt này (01/12/2026)**: kafka.apache.org 4.1 (javadoc/config/design/operations), docs.spring.io (Spring Kafka), redis.io, dev.mysql.com 8.4 (refman, error reference, Connector/J), docs.aws.amazon.com (AWS Batch). Finding về mâu thuẫn nội bộ thì lấy chính hai vị trí trong repo làm nguồn. Điểm nào chưa kiểm chứng được thì đưa vào mục 6.

**Quy ước ID câu hỏi.** Dữ liệu case không có ID câu hỏi. Báo cáo dùng `<caseId>#Q<n>` theo thứ tự trong file, cũng là thứ tự trong `audit/manifest.json`.

Không sửa, stage hay revert file nào ngoài báo cáo này. Chỉ chạy lệnh git đọc (`status`, `diff`, `log`, `ls-files`, `check-ignore`).

---

## 2. Bảng tổng quan

Điểm trình bày: 5 = kể được ngay, khó bị bẻ; 3 = dùng được nhưng có lỗ hổng rõ; 1 = không nên kể.

| Case id | Tiêu đề | status | Điểm | Lý do (1 dòng) | Finding KT |
|---|---|---|:-:|---|:-:|
| `loyalty` | Cấp điểm loyalty hàng tháng | actual | 4 | Cơ chế chắc, nói ngôi thứ nhất tự nhiên; thiếu kết quả đo, vai trò cá nhân, và ranh giới "đã làm / nên làm" ở idempotency mờ | 7 (K01–K07) |
| `reservation-events` | Phát sự kiện sau khi đặt xe thành công | proposal | 3 | Nhãn đề xuất rõ, thiết kế đúng; nhưng vấn đề chỉ là giả định, chưa có tín hiệu thật nào để nói "vì sao cần" | 0 |
| `reservation-recovery` | Phân phối công việc recovery reservation | proposal | 3 | Ý "worker phải đọc lại trạng thái" rất tốt; lý do cần Kafka yếu, cách hết hạn của hold còn mơ hồ | 1 (D02, dùng chung) |
| `payment-reconciliation` | Đối soát và bù trừ payment | proposal | 3 | Đúng khái niệm (timeout ≠ thất bại, void/refund); chung chung, chưa rõ dự án có authorize/capture thật không | 0 |
| `redis-session` (bản đang sửa dở) | Đăng nhập ở A, dùng phiên ở backend B | actual | 2 | Kể "em có làm" nhưng không nêu được loại token, key, TTL; câu nói phỏng vấn chứa câu ghi chú cho bản thân ("em cần đối chiếu…") | 3 (R01–R03) |
| `redis-vehicle-cache` (bản đang sửa dở) | Đề xuất cache thông tin xe và trạm | proposal | 3 | Cache-aside, stampede, fallback đầy đủ; frame ghi "lượt đọc lặp **đã đo**" trong khi đây là đề xuất | 0 |
| `database-booking` | Chống double booking: lock ngắn + logical hold | actual | 4 | Câu chuyện kỹ thuật mạnh nhất: có ràng buộc, quyết định, phản ví dụ; thiếu số đo trước/sau và chi tiết lock/isolation | 2 (D01, D02) |
| `database-member-search` | Tìm member: 4 phút → 0,5 giây | actual | 4 | Có số trước/sau và nguyên nhân; dễ bị hỏi "80.000 hàng sao mất 4 phút?" mà chưa chuẩn bị | 1 (D03) |
| `database-csv` | CSV lớn: chia batch, tránh giới hạn tham số | actual | 2 | Có kết quả (3 phút → <10 giây) nhưng không nói đã thay đổi gì; câu nói phỏng vấn chứa câu ghi chú cho bản thân | 0 (1 nghi vấn) |
| `pattern-loyalty` | Loyalty: Outbox + retry + idempotent consumer | actual (kế thừa) | 4 | Cách kể "ba cửa sổ lỗi" rất hợp phỏng vấn; nhãn "Đã áp dụng" cho idempotent consumer chưa được xác nhận | 1 (P01) |
| `pattern-booking` | Booking: short transaction + logical hold | actual (kế thừa) | 4 | Nêu được vì sao chưa dùng Redis lock hay Kafka command queue; kế thừa D01/D02 | 0 (kế thừa D01, D02) |
| `pattern-payment` | Payment: state machine, idempotency & compensation | proposal (kế thừa) | 3 | Phân biệt Saga và "Kafka + retry" tốt; chung chung, thiếu gắn với dự án | 0 |

**Tổng:** 14 finding kỹ thuật (K 7, R 3, D 3, P 1). Không có finding loại **Sai** hay **Code-config sai**. Không có **Số liệu dùng sai nghĩa**: cả 4 con số trong README đều giữ đúng nghĩa, xem lưu ý về "5.000 message" ở mục 4.0.

---

## 3. Findings kỹ thuật

### Bảng tóm tắt

| ID | Mức | Vị trí | Tóm tắt |
|---|---|---|---|
| CA-K01 | Thiếu điều kiện | `loyalty#Q4` | Sleep trên main consumer: thiếu rủi ro vượt `max.poll.interval.ms` → rebalance, giao lại |
| CA-K02 | Thiếu điều kiện | `loyalty` › "Chọn key…" + "Idempotency…" | "1 partition 1 consumer" chưa nối với tình huống 2 consumer cùng xử lý (zombie sau timeout poll) |
| CA-K03 | Thiếu điều kiện | `loyalty` › "Outbox…", `loyalty#Q6` | Chưa nói idempotent producer không khử trùng được lần gửi lại do poller |
| CA-K04 | Mâu thuẫn giữa case (nội bộ case actual) | `loyalty` › "Idempotency…" vs `loyalty#Q5`, `spoken` | Unique key chống trùng vừa là "cần kiểm tra", vừa được kể như đã có |
| CA-K05 | Thiếu điều kiện | `loyalty` › "Tách business error…", `loyalty#Q3` | Lock wait timeout của InnoDB mặc định chỉ rollback statement |
| CA-K06 | Thiếu điều kiện | `loyalty` › "DB commit và Kafka offset", "Khi dùng tính năng retry" | Ack thủ công + forward sang retry: commit offset của record đã recover phụ thuộc cấu hình |
| CA-K07 | Thiếu điều kiện (thuật ngữ) | `loyalty` › `flow[0]` | "Lịch định kỳ trên AWS Batch": phần lập lịch là EventBridge Scheduler (hoặc cơ chế khác), không phải AWS Batch |
| CA-R01 | Thiếu điều kiện | `redis-session` › "Theo dõi hết hạn…" (bản đang sửa dở) | Ghi đè bằng `SET` xóa TTL, phiên thành vĩnh viễn |
| CA-R02 | Thiếu điều kiện | `redis-session` › "Xử lý mất phiên…" point 3 (bản đang sửa dở) | `volatile-*` vẫn evict phiên vì phiên có TTL; tài liệu khuyên tách instance |
| CA-R03 | Thiếu điều kiện | `redis-session` › "Xử lý mất phiên…" point 1 (bản đang sửa dở) | Failover có thể làm mất lệnh logout/thu hồi đã được xác nhận |
| CA-D01 | Thiếu điều kiện | `database-booking` › "Hai critical section" | `FOR UPDATE` phải đi qua PK/unique index; nếu không sẽ khóa mọi hàng bị quét |
| CA-D02 | Mâu thuẫn giữa case | `database-booking` vs `reservation-recovery` (+`pattern-booking`) | Hold hết hạn được giải phóng ngay ở request sau hay đợi daily batch? |
| CA-D03 | Thiếu điều kiện | `database-member-search#Q2`, "Bảo vệ độ đúng…" | Chưa nêu chuyển kiểu ngầm và functional index như một lựa chọn |
| CA-P01 | Mâu thuẫn giữa case | `pattern-loyalty` (title, `actualLabel`, `basis`, `spoken`) vs `loyalty` | Gắn "Đã áp dụng" cho idempotent consumer trong khi case gốc chưa xác nhận |

---

### CA-K01 — Thiếu điều kiện
- **Vị trí:** `loyalty#Q4` ("Vì sao không sleep rồi retry ngay trên main consumer?").
- **Trích:** "Chờ lâu trên main consumer giữ các message sau của partition phải chờ."
- **Vì sao:** Đúng nhưng mới nói về độ trễ. Rủi ro lớn hơn mà interviewer chờ nghe: sleep hoặc retry chặn lâu hơn `max.poll.interval.ms` thì consumer bị coi là chết, group rebalance, partition sang consumer khác, commit offset thất bại. Kết quả là xử lý trùng cùng workload, chưa kể có thể gây rebalance dây chuyền.
- **Nguồn:**
  - "The maximum delay between invocations of poll() when using consumer group management." (mặc định 300000 ms) — https://kafka.apache.org/41/configuration/consumer-configs/
  - "the client will proactively leave the group so that another consumer can take over its partitions" — https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html
- **Đề xuất sửa:** Thêm vào đáp án Q4: "…Nếu tổng thời gian chờ vượt `max.poll.interval.ms`, consumer bị loại khỏi group, partition được giao cho consumer khác và workload có thể bị xử lý lại; vì vậy em không giữ lỗi tạm thời trên luồng poll."

### CA-K02 — Thiếu điều kiện
- **Vị trí:** `loyalty` › implementation "Chọn key, consumer và giới hạn tải DB" (point 1) và "Idempotency…" (point 1).
- **Trích:** "một partition chỉ có 1 consumer lắng nghe tại 1 thời điểm" và "hai consumer có thể cùng thấy chưa tồn tại".
- **Vì sao:** Hai câu đều đúng nhưng đặt cạnh nhau thì trông như mâu thuẫn, và interviewer sẽ bắt ngay: "vừa nói 1 partition 1 consumer, sao lại có 2 consumer cùng xử lý?". Case chưa nêu cơ chế. Consumer cũ vượt timeout poll (zombie) vẫn đang chạy dở batch, trong khi partition đã được giao cho consumer mới. Ngoài ra Outbox có thể publish trùng và hai bản có thể được xử lý ở hai thời điểm khác nhau, qua rebalance.
- **Nguồn:**
  - "each partition is assigned to exactly one consumer in the group" — KafkaConsumer javadoc (URL như trên)
  - "the client will proactively leave the group so that another consumer can take over its partitions" / "When this happens, you may see an offset commit failure" — cùng trang.
- **Đề xuất sửa:** Thêm 1 point: "Bảo đảm 1 partition / 1 consumer là theo assignment. Khi consumer cũ vượt `max.poll.interval.ms` mà vẫn đang xử lý, partition đã được giao cho consumer mới, nên hai bên có thể cùng chạy một workload; Outbox cũng có thể phát trùng. Vì thế unique constraint ở DB mới là chốt chặn cuối."

### CA-K03 — Thiếu điều kiện
- **Vị trí:** `loyalty` › "Outbox: không bỏ rơi workload…", `loyalty#Q6`, `pattern-loyalty#Q2`.
- **Trích:** "Outbox giải quyết khoảng hở giữa DB và publish, không tự loại bỏ message trùng."
- **Vì sao:** Đúng, nhưng thiếu câu trả lời cho câu hỏi gần như chắc chắn gặp: "Producer bật `enable.idempotence` rồi sao vẫn trùng?". Idempotent producer chỉ khử trùng các lần retry nội bộ của producer trong một session. Poller crash rồi gửi lại là gửi lại ở tầng ứng dụng, Kafka không khử được.
- **Nguồn:** "it is imperative to avoid application level re-sends since these cannot be de-duplicated." và "the producer can only guarantee idempotence for messages sent within a single session." — https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/producer/KafkaProducer.html
- **Đề xuất sửa:** Thêm vào đáp án Q6: "Idempotent producer chỉ chống trùng do producer tự retry trong một session; poller gửi lại sau crash là một lần send mới ở tầng ứng dụng nên vẫn trùng. Consumer phải idempotent."

### CA-K04 — Mâu thuẫn giữa case (nội bộ một case actual)
- **Vị trí:** `loyalty` › "Idempotency: nhận lại vẫn chỉ cấp một lần" so với `loyalty#Q5` và `spoken`.
- **Trích:**
  - implementation: "Ví dụ trong tài liệu bạn đưa là member_id + period + point_id; cần kiểm tra khóa này thực sự khớp rule cấp điểm trước khi chọn constraint."
  - `#Q5`: "Consumer kiểm tra khóa nghiệp vụ và dựa vào ràng buộc DB để không cấp điểm hay cộng số dư thêm lần nữa."
- **Vì sao:** Case `actual` nhưng điểm then chốt chống trùng lúc là "cần kiểm tra trước khi chọn constraint", lúc là đã có. Kể như đã có mà không trả lời được "constraint trên cột nào, đã từng chặn trùng chưa?" thì mất uy tín cả case. Ngược lại, nếu đã có thật thì câu "cần kiểm tra" đang làm yếu case. Thêm một nghi vấn: nếu `point_id` là ID tự sinh cho mỗi lần cấp thì unique `(member_id, period, point_id)` không chặn được trùng.
- **Nguồn:** nội bộ repo, hai vị trí trên (`content/kafka-project.js` dòng 30 và 43).
- **Đề xuất sửa:** Người học xác nhận với code thật, rồi chọn một trong hai:
  - (a) Đã có: ghi rõ "Đã có unique constraint trên … (đã kiểm chứng)", nêu ý nghĩa của `point_id`.
  - (b) Chưa có: đổi Q5 thành "Hiện bảo vệ bằng …; điểm em muốn bổ sung là unique theo business key", và gắn nhãn đề xuất.
  - Áp dụng tương tự cho "failure flow" của business error nếu chưa chắc đã triển khai.

### CA-K05 — Thiếu điều kiện
- **Vị trí:** `loyalty` › "Tách business error khỏi transient error"; `loyalty#Q3`; `pattern-loyalty` › "Ba cửa sổ lỗi…".
- **Trích:** "transient error là lỗi hạ tầng có thể hết sau đó, như deadlock hoặc mất kết nối DB" / "Không catch lỗi DB rồi tiếp tục ghi như thể transaction còn sử dụng được."
- **Vì sao:** Quy tắc đúng, nhưng thiếu ví dụ quan trọng nhất cho câu "member thứ 7 lỗi". Với InnoDB, deadlock rollback cả transaction, còn **lock wait timeout mặc định chỉ rollback statement đang chờ** và transaction vẫn mở. Nếu code catch theo từng member, rồi xếp nhầm lock wait timeout vào nhánh business error, các member khác vẫn được commit trong khi member 7 mất một phần ghi. Kết quả là commit một phần mà không ai biết.
- **Nguồn:** "A transaction deadlock causes InnoDB to roll back the entire transaction." / "A lock wait timeout causes InnoDB to roll back the current statement (the statement that was waiting for the lock and encountered the timeout)." — https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html
- **Đề xuất sửa:** Thêm 1 point: "Mọi lỗi SQL (deadlock, lock wait timeout, mất kết nối) đều là transient và phải ném ra để rollback cả workload. Lock wait timeout mặc định chỉ rollback statement (trừ khi bật `innodb_rollback_on_timeout`), nên tuyệt đối không catch nó như business error." Ghi rõ đây là bối cảnh MySQL 8.4 dùng để học.

### CA-K06 — Thiếu điều kiện
- **Vị trí:** `loyalty` › "DB commit và Kafka offset là hai mốc khác nhau" và "Khi dùng tính năng retry của Spring Kafka".
- **Trích:** "acknowledge() không luôn đồng nghĩa offset đã commit ngay: thời điểm thực tế phụ thuộc AckMode và cách chạy listener."
- **Vì sao:** Đúng hướng nhưng chưa đủ để trả lời câu xoáy "@Transactional đặt ngay trên listener rồi gọi `ack` bên trong thì sao?" hoặc "forward sang retry topic xong, offset nguồn có được commit không?".
  - Với `MANUAL_IMMEDIATE`, gọi `acknowledge()` bên trong method `@Transactional` sẽ commit offset trước khi DB commit. Nếu DB commit sau đó lỗi, workload mất. Case đã gợi ý "listener gọi service có transaction rồi mới ack", nên cần nói thẳng lý do.
  - Với ack thủ công, offset của record đã được recover (forward sang retry/DLT) chỉ được error handler commit nếu bật `commitRecovered`. Nếu không bật, record có thể bị giao lại ở main topic sau restart hoặc rebalance. Đây là suy luận từ tài liệu, cần đối chiếu cấu hình thật: kết quả là trùng chứ không mất.
- **Nguồn:**
  - "MANUAL_IMMEDIATE: Commit the offset immediately when the Acknowledgment.acknowledge() method is called by the listener." — https://docs.spring.io/spring-kafka/reference/kafka/receiving-messages/message-listener-container.html
  - "When the container is configured with AckMode.MANUAL_IMMEDIATE, the error handler can be configured to commit the offset of recovered records; set the commitRecovered property to true." — https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html
- **Đề xuất sửa:** Thêm vào danh sách "cần đối chiếu với code": AckMode (MANUAL hay MANUAL_IMMEDIATE), vị trí của `@Transactional` so với lời gọi `ack`, và `commitRecovered`. Thêm 1 câu: "Không gọi `acknowledge()` bên trong method `@Transactional` khi dùng MANUAL_IMMEDIATE, vì offset sẽ được commit trước DB."

### CA-K07 — Thiếu điều kiện (thuật ngữ)
- **Vị trí:** `loyalty` › `flow[0]` ("Lịch định kỳ trên AWS Batch"). Kế thừa sang `pattern-loyalty`.
- **Trích:** "Lịch định kỳ trên AWS Batch".
- **Vì sao:** AWS Batch chạy job; lịch cron/rate thường do EventBridge Scheduler (hoặc rule cũ, Step Functions…) gửi job vào. Interviewer biết AWS sẽ hỏi "AWS Batch tự cron à?". Chưa biết dự án dùng gì để lập lịch.
- **Nguồn:** "To submit AWS Batch jobs on a schedule, such as at regular intervals using cron or rate expressions, use Amazon EventBridge Scheduler." — https://docs.aws.amazon.com/batch/latest/userguide/batch-cwe-target.html
- **Đề xuất sửa:** "Lịch định kỳ kích hoạt job chạy trên AWS Batch (cơ chế lập lịch cụ thể: cần xác nhận)".

### CA-R01 — Thiếu điều kiện (bản đang sửa dở)
- **Vị trí:** `redis-session` › "Theo dõi hết hạn, gia hạn và đăng xuất" (text + point 1).
- **Trích:** "Lưu giá trị kèm hạn trong cùng thao tác khi có thể. Nếu phiên được kéo dài khi người dùng hoạt động…"
- **Vì sao:** Thiếu bẫy kinh điển. Cập nhật dữ liệu phiên bằng `SET` thường sẽ **xóa TTL**, phiên thành vĩnh viễn và tự vô hiệu hóa chính sách hết hạn. Muốn giữ TTL thì sửa field bằng `HSET`, dùng `SET … KEEPTTL` hoặc đặt lại `EX`.
- **Nguồn:** "The timeout will only be cleared by commands that delete or overwrite the contents of the key, including DEL, SET, GETSET and all the *STORE commands." Ở trang EXPIRE, `HSET` được nêu là "will leave the timeout untouched". — https://redis.io/docs/latest/commands/expire/
- **Đề xuất sửa:** Thêm point: "Ghi đè phiên bằng SET sẽ xóa TTL; cập nhật thuộc tính bằng HSET hoặc giữ TTL (KEEPTTL/EX) và kiểm tra `TTL key` trong test."

### CA-R02 — Thiếu điều kiện (bản đang sửa dở)
- **Vị trí:** `redis-session` › "Xử lý mất phiên và lỗi Redis" point 3.
- **Trích:** "Nếu dùng chung Redis với cache, đánh giá phiên có thể bị loại sớm khi đầy RAM không. noeviction vẫn cần xử lý lệnh ghi bị từ chối."
- **Vì sao:** Thiếu điều kiện then chốt. Nhiều người nghĩ `volatile-lru` "chỉ đuổi key cache". Thực tế nó đuổi **mọi key có TTL**, mà key phiên luôn có TTL, nên phiên vẫn bị đuổi. Ngược lại, `noeviction` sẽ làm lỗi cả lệnh ghi cache lẫn lệnh tạo phiên. Tài liệu Redis khuyên tách instance khi trộn hai loại dữ liệu.
- **Nguồn:**
  - "volatile-lru: Evict the least recently used keys that have an associated expiration (TTL)." — https://redis.io/docs/latest/develop/reference/eviction/
  - "you should consider running two separate Redis instances in a case like this, if possible." — cùng trang.
- **Đề xuất sửa:** "Phiên có TTL nên vẫn là ứng viên của volatile-*. Nếu dùng chung với cache, cân nhắc instance riêng cho phiên. Theo dõi `evicted_keys` và `expired_keys` (INFO stats) để phân biệt phiên bị đuổi với phiên hết hạn."

### CA-R03 — Thiếu điều kiện (bản đang sửa dở)
- **Vị trí:** `redis-session` › "Xử lý mất phiên và lỗi Redis" point 1 ("lúc chuyển primary") và `#Q3`.
- **Trích:** "Đối chiếu TTL, số key bị loại do bộ nhớ, lúc chuyển primary và thời gian chờ kết nối khi khách mất phiên bất thường."
- **Vì sao:** Case mới xét chiều "mất phiên", chưa xét chiều nguy hiểm hơn về bảo mật. Replication bất đồng bộ nên một lệnh `DEL` (logout) hay ghi danh sách thu hồi đã trả OK vẫn có thể mất khi failover. Phiên đã logout sẽ **sống lại** trên primary mới. Đây là câu hỏi Middle+ hay gặp: "Redis mất dữ liệu thì logout có còn hiệu lực?".
- **Nguồn:** "Redis uses by default asynchronous replication" / "acknowledged writes can still be lost during a failover, depending on the exact configuration of the Redis persistence." — https://redis.io/docs/latest/operate/oss_and_stack/management/replication/
- **Đề xuất sửa:** Thêm point: "Failover có thể làm mất lệnh ghi đã được xác nhận, kể cả logout. Nếu yêu cầu thu hồi nghiêm ngặt, cần TTL ngắn cho token/phiên, kiểm tra thêm ở nguồn bền vững, hoặc chấp nhận rủi ro có thời hạn. WAIT chỉ giảm xác suất, không biến Redis thành CP."

### CA-D01 — Thiếu điều kiện
- **Vị trí:** `database-booking` › "Hai critical section" (kế thừa sang `pattern-booking`).
- **Trích:** "T1 lock User → Vehicle, kiểm tra và ghi PROCESSING/deadline rồi commit."
- **Vì sao:** Chưa nói khóa *như thế nào*. Interviewer sẽ hỏi "SELECT FOR UPDATE của em khóa những gì?". Locking read khóa mọi index record bị quét. Nếu điều kiện khóa không đi qua PK/unique index thì khóa cả bảng, kéo theo chặn insert, tăng lock wait và deadlock. Đáp án chuẩn: khóa đúng 1 hàng user và 1 hàng vehicle theo PK.
- **Nguồn:**
  - "A locking read, an UPDATE, or a DELETE generally set record locks on every index record that is scanned in the processing of an SQL statement." — https://dev.mysql.com/doc/refman/8.4/en/innodb-locks-set.html
  - "If you have no indexes suitable for your statement and MySQL must scan the entire table to process the statement, every row of the table becomes locked" — cùng trang.
- **Đề xuất sửa:** Thêm point: "Lock theo PK (`SELECT … FROM user WHERE id=? FOR UPDATE`, rồi vehicle). Điều kiện khóa không có index phù hợp sẽ khóa mọi hàng bị quét. Các kiểm tra ở T2 phải đọc sau khi đã giữ khóa, không dựa vào bản đọc snapshot trước đó." Phần SQL ghi là minh họa.

### CA-D02 — Mâu thuẫn giữa case
- **Vị trí:** `database-booking` (implementation "Crash, request cũ và duplicate": "Hold hết hạn cho phép phục hồi quyền"; roles: "Recovery xử lý trường hợp request không hoàn tất theo rule") so với `reservation-recovery` (`basis`: "daily recovery batch phát hiện và đảo các reservation không hợp lệ"; `#Q1` "Batch thấy hold hết hạn, worker có thể xóa ngay không?"). `pattern-booking` kế thừa.
- **Vì sao:** Hai case kể hai cơ chế giải phóng hold mà không nói cái nào là chính:
  - (1) Request sau thấy hold quá deadline thì coi là hết hiệu lực ngay trong T1 (lazy).
  - (2) Daily batch dọn hold.

  Nếu chỉ có (2), một hold "30 giây" có thể giữ xe tới cả ngày. Interviewer nghe cả hai case sẽ hỏi đúng chỗ này.
- **Nguồn:** nội bộ repo: `content/database-project.js` dòng 13, 16; `content/kafka-project.js` dòng 77, 90.
- **Đề xuất sửa:** Người học xác nhận rồi viết một câu thống nhất cho cả hai case. Ví dụ, nếu đúng với thực tế: "Hold quá deadline được coi là hết hiệu lực ngay khi request khác vào T1; daily recovery chỉ xử lý reservation/trạng thái treo không được request nào chạm tới." Đánh dấu "cần xác nhận" cho tới khi có câu trả lời.

### CA-D03 — Thiếu điều kiện
- **Vị trí:** `database-member-search#Q2` ("Có index mà vì sao vẫn chậm?") và implementation "Bảo vệ độ đúng và phép đo".
- **Trích:** "Có thể chỉ tận dụng một phần và còn đọc nhiều hàng, chuyển kiểu/function hoặc sort." / "không thay bằng so sánh chuỗi hay DATETIME tùy ý … Đổi type là migration riêng".
- **Vì sao:** Chưa nêu hai điểm interviewer thường hỏi tiếp:
  - (a) So sánh cột VARCHAR với số/ngày gây chuyển kiểu ngầm, làm index mất tác dụng ngay cả khi không viết function.
  - (b) Có lựa chọn thứ ba ngoài "sửa điều kiện" và "migration kiểu": functional index hoặc generated column. Lựa chọn này chỉ được dùng khi biểu thức trong query khớp với biểu thức của index.
- **Nguồn:**
  - "For comparisons of a string column with a number, MySQL cannot use an index on the column to look up the value quickly." — https://dev.mysql.com/doc/refman/8.4/en/type-conversion.html
  - "The index is not used because the expressions in the query and the index differ." — https://dev.mysql.com/doc/refman/8.4/en/create-index.html
- **Đề xuất sửa:** Thêm vào Q2: "…kể cả chuyển kiểu ngầm khi so VARCHAR với số/ngày". Thêm point: "Phương án khác: functional index/generated column trên biểu thức ngày, với điều kiện query dùng đúng biểu thức đó. Trong case thực tế em chọn [ĐIỀN] vì …" (không tự nhận đã dùng nếu không có).

### CA-P01 — Mâu thuẫn giữa case
- **Vị trí:** `pattern-loyalty`: `title` "Loyalty: Outbox + retry + idempotent consumer", `status` actual kế thừa và hiển thị nhãn `actualLabel: 'Đã áp dụng'`, `basis` "Các cơ chế đã có trong mô tả loyalty", `spoken` "Idempotency bảo vệ DB khi message được nhận lại…".
- **Vì sao:** `basis` của case gốc `loyalty` chỉ liệt kê "AWS Batch, Spring Batch, Outbox Poller, workload khoảng 20 member/message và Non-Blocking Retry", không có idempotent consumer hay unique constraint. Ngay trong case gốc, phần idempotency còn ghi "cần kiểm tra … trước khi chọn constraint" (xem CA-K04). Môn Pattern đang nâng một phần chưa xác nhận lên "Đã áp dụng".
- **Nguồn:** nội bộ repo: `content/patterns-project.js` dòng 2, 9–10, 17; `content/kafka-project.js` dòng 15, 30.
- **Đề xuất sửa:** Sau khi xử lý CA-K04: nếu đã có thì bổ sung vào `basis` gốc. Nếu chưa có thì đổi title thành "Outbox + retry (đã có) + idempotent consumer (đề xuất)" và sửa `spoken` cho tương ứng.

### Các nhận định đã kiểm chứng là đúng (không cần sửa)

| Vị trí | Nhận định | Trích nguồn (01/12/2026) |
|---|---|---|
| `loyalty` › "Khi dùng tính năng retry…" | @RetryableTopic không dùng với batch listener và container transaction | "Non-blocking retries are not supported with Batch Listeners." / "Non-Blocking Retries cannot combine with Container Transactions." — https://docs.spring.io/spring-kafka/reference/retrytopic.html |
| `loyalty#Q8`, `pattern-loyalty` | Retry topic làm mất thứ tự | "By using this strategy you lose Kafka's ordering guarantees for that topic." — https://docs.spring.io/spring-kafka/reference/retrytopic/how-the-pattern-works.html |
| `loyalty#Q7` | Forward retry/DLT lỗi thì không bỏ qua record nguồn | "If the recoverer fails (throws an exception), the failed record will be included in the seeks." — https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html |
| `reservation-events#Q3` | Hai việc độc lập cần hai group | "Kafka will deliver each message in the subscribed topics to one process in each consumer group." — KafkaConsumer javadoc |
| `reservation-events` › key | Key chỉ giữ thứ tự khi số partition ổn định | "adding partitions doesn't change the partitioning of existing data" — https://kafka.apache.org/41/operations/basic-kafka-operations/ |
| `loyalty` › "DB commit…", `payment#Q2` | Kafka EOS không bao DB/API ngoài | "Exactly-once delivery for other destination systems generally requires cooperation with such systems," — https://kafka.apache.org/41/design/design/ |
| `database-booking#Q1`, `pattern-booking` | Commit T1 là nhả row lock | "All locks set by FOR SHARE and FOR UPDATE queries are released when the transaction is committed or rolled back." — https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html |
| `loyalty` › idempotency | SELECT rồi INSERT chưa đủ | "If you query data and then insert or update related data within the same transaction, the regular SELECT statement does not give enough protection." — cùng trang |
| `redis-session` point 3 (bản đang sửa dở) | noeviction trả lỗi khi ghi | "noeviction: Keys are not evicted but the server will return an error when you try to execute commands that cache new data." — eviction page |
| `database-member-search` | Phân biệt rows ước tính và thực tế | "EXPLAIN ANALYZE runs a statement and produces EXPLAIN output along with timing and additional, iterator-based, information" — https://dev.mysql.com/doc/refman/8.4/en/explain.html |

---

## 4. Góp ý trình bày

### 4.0 Nhận xét chung cho cả bộ

1. **Hầu hết khung nói thiếu "kết quả/đo lường" và "điều sẽ cải thiện".** Đối chiếu với khung 7 bước:

| Case | Bối cảnh | Vấn đề | Ràng buộc | Quyết định | Đánh đổi | Kết quả | Cải thiện |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| loyalty | ✓ | ~ | ~ | ✓ | – (chỉ có ở Q1) | – | – |
| database-booking | ✓ | ✓ | ✓ | ✓ | ~ | – | – |
| database-member-search | ✓ | ✓ | – | ✓ | – | ✓ | – |
| database-csv | ~ | ~ | ~ | – | – | ✓ | – |
| redis-session (bản đang sửa dở) | ✓ | ~ | – | – | – | – | – |
| pattern-loyalty / pattern-booking | ~ | ✓ | ✓ | ✓ | ✓ | – | – |
| 6 case proposal | (giả định) | ~ | ~ | ✓ | ~ | n/a | là chính nó |

   Interviewer gần như luôn chốt bằng "kết quả thế nào?" và "làm lại thì em đổi gì?". Nên thêm 1 câu kết quả (dùng số thật; nếu không có thì nói chỉ số vận hành đang theo dõi) và 1 câu cải thiện cho mỗi case actual.

2. **Câu ghi chú cho bản thân lọt vào câu nói phỏng vấn** (`spoken`). Ví dụ:
   - `redis-session`: "Khi trình bày chi tiết, em cần đối chiếu loại token…"
   - `database-csv`: "Khi trình bày sâu, em cần nêu rõ batch size… Các con số config cần đối chiếu code thật"
   - `database-member-search`: "Khi bảo vệ kết quả em sẽ đối chiếu plan…"

   Nói ra trong phỏng vấn sẽ nghe như "em không nắm dự án của mình". Nên chuyển các câu này sang `basis` hoặc implementation. `spoken` chỉ chứa điều sẽ nói, chỗ chưa biết thì để `[ĐIỀN]`.

3. **Vai trò cá nhân và quyết định của team.** Các câu "Em không chọn Kafka chỉ vì…" (`loyalty#Q1`), "Em dùng resource lock…" (`database-booking`) đều ngầm nhận mình là người ra quyết định kiến trúc. Câu xoáy kiểu: "Ai quyết định? Em tham gia phần nào?". Nên tách rõ: "team chọn X vì…; phần em làm là Y".

4. **Ranh giới actual/proposal bên trong case actual** chưa đủ rõ ở `loyalty` (idempotency, failure flow, xem CA-K04/P01) và `redis-session` (gần như toàn bộ chi tiết đều là "cần kiểm tra"). Gợi ý: trong case actual, đánh dấu từng point là "(đã có)" hay "(đề xuất)".

5. **Số liệu.**
   - 700.000 / 100.000 / 400.000 / 20 được dùng đúng nghĩa ở cả 4 file, không bị suy thành RPS, config hay SLA. Đã kiểm tra thêm `java-project.js`, cũng khớp.
   - **Lưu ý:** "khoảng 5.000 message ban đầu" (`loyalty`) là phép chia có ghi rõ là ước tính và giả định chia đều. Khi nói thì giữ nguyên chữ "ước tính", đừng nói như số đã đo.
   - **Chưa chuẩn bị:** "700.000 user mà mỗi kỳ chỉ 100.000 member?" và "400.000 lượt ghi gồm những ghi gì, tức khoảng 4 ghi mỗi member?" Cần câu trả lời theo rule thật.

6. **Tính nhất quán giữa các case:**

| Dữ kiện | Kafka | Database | Redis (bản đang sửa dở) | Pattern | Đánh giá |
|---|---|---|---|---|---|
| 700.000 user đăng ký | context ✓ | exclusions ✓ | – | – | Nhất quán |
| 100.000 member, 400.000 lượt ghi/kỳ, 20 member/message | loyalty ✓ | – | – | kế thừa ✓ | Nhất quán |
| Lock User → Vehicle + logical hold | reservation-events ✓ | booking ✓ | exclusions ✓ | booking ✓ | Nhất quán |
| Hold hết hạn được giải phóng ở đâu | recovery (daily batch) | booking (T1, "Recovery") | – | kế thừa | **Mơ hồ → CA-D02** |
| Idempotency loyalty | "cần kiểm tra" | – | – | "Đã áp dụng" | **Mâu thuẫn → CA-K04/P01** |
| 4 phút→0,5 giây; 80.000→<1.000; 800.000 hàng | exclusions ✓ | ✓ | cache#Q1 ✓ | – | Nhất quán |
| CSV 3 phút→<10 giây; >10.000 dòng | exclusions ✓ | ✓ | – | – | Nhất quán |
| Tên hệ thống / người dùng | "Car Sharing System" / member | như Kafka | "hệ thống thuê xe" / "khách" | như Kafka | Nhỏ: bản Redis đang sửa đổi từ vựng; nên thống nhất một cách gọi |

### 4.1 `loyalty` (actual) — 4/5
- **Điểm mạnh:** Kể bằng cơ chế thật (Outbox, ack sau commit, non-blocking retry) với phản ví dụ đầy đủ; câu nói tự nhiên, ngôi thứ nhất, khoảng 45 giây.
- **Điểm yếu:** Không có kết quả hay số đo; không rõ em làm phần nào. Idempotency kể lẫn giữa có và chưa có (CA-K04). `why` hay nhưng đánh đổi chỉ xuất hiện ở Q1, chưa có trong `spoken`.
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Em làm phần nào: poller, consumer hay cấu hình retry?"* → Nêu đúng phần mình làm, quyết định kiến trúc thì nói "team".
  2. *"Có Kafka rồi thì kỳ chạy nhanh hơn bao nhiêu?"* → Nếu không có số, nói thẳng là chưa đo trước/sau; nêu các chỉ số đang theo dõi (thành công, business failure, còn ở retry/DLT, tuổi Outbox). Không bịa số.
  3. *"Sao không dùng Spring Batch remote partitioning/remote chunking?"* → Nêu lý do thật của team (ví dụ Kafka đã có sẵn trong hạ tầng microservices, muốn retry tách khỏi job). Nếu không biết thì thừa nhận và nêu đánh đổi.
  4. *"Sao không publish thẳng trong ItemWriter?"* → Send không thuộc DB transaction. Chunk rollback sau khi đã send thì sinh workload "ma"; send lỗi sau khi commit thì mất workload. Outbox gom hai việc này vào cùng một commit.
  5. *"Producer bật idempotence rồi sao còn trùng?"* → CA-K03.
  6. *"Vừa nói 1 partition 1 consumer, sao 2 consumer cùng xử lý được?"* → CA-K02.
  7. *"Bao nhiêu partition, concurrency, max.poll.records?"* → Nói số thật nếu nhớ; nếu không, nói nguyên tắc chọn (giới hạn bởi partition và năng lực DB, đã có ở Q9).
  8. *"Message không deserialize được thì sao?"* → Không retry lỗi không thể tự hết; chuyển thẳng DLT và cảnh báo. Cần xác nhận dự án cấu hình thế nào.
  9. *"Chạy lại cả kỳ có an toàn không?"* → Chỉ an toàn khi đã có unique constraint theo business key (gắn với CA-K04).

### 4.2 `reservation-events` (proposal) — 3/5
- **Điểm mạnh:** Câu "không dùng key để bỏ lock" và việc tách hai consumer group trả lời rất chắc.
- **Điểm yếu:** Vấn đề chỉ là giả định ("Nếu booking phải đợi…"). Interviewer sẽ hỏi hiện trạng. Chưa có tiêu chí đo để biết đề xuất có đáng làm không.
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Hiện thông báo được gửi thế nào, có sự cố gì thật không?"* → Mô tả hiện trạng thật. Nếu chưa có sự cố, nói đây là cải tiến phòng ngừa và nêu tín hiệu sẽ đo.
  2. *"Sao không dùng CDC (Debezium) thay poller?"* → Đánh đổi giữa thêm hạ tầng/connector/đọc binlog và poller đơn giản nhưng có độ trễ polling.
  3. *"Bảng outbox phình to thì dọn thế nào?"* → Xóa hoặc archive sau khi gửi, có index theo trạng thái/thời gian.
  4. *"Nhiều poller có làm đảo thứ tự event của cùng reservation không?"* → Claim theo key hoặc theo thứ tự id. Consumer vẫn kiểm tra version (đã có ở Q4).
  5. *"Schema event đổi thì sao?"* → Thêm field theo hướng tương thích ngược, có version trong payload.

### 4.3 `reservation-recovery` (proposal) — 3/5
- **Điểm mạnh:** "Message chỉ phản ánh lúc quét; worker phải đọc lại và so holdId" là ý Middle+ đúng.
- **Điểm yếu:** Lý do cần Kafka cho một daily batch còn yếu, chưa có số lượng bất thường mỗi ngày. Cách hết hạn của hold mơ hồ (CA-D02).
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Hold hết hạn sau vài chục giây mà recovery chạy hằng ngày, vậy xe bị giữ cả ngày?"* → Cần câu thống nhất (CA-D02).
  2. *"Mỗi ngày có bao nhiêu reservation lỗi?"* → Nếu ít, nói thẳng là batch hiện tại đủ dùng, Kafka chưa đáng (case đã có ý này ở `why`, nên nói ra miệng).
  3. *"Worker recovery chạy cùng lúc với request booking có deadlock không?"* → Dùng cùng thứ tự khóa User → Vehicle; vẫn có thể deadlock nên cần retry cả transaction.

### 4.4 `payment-reconciliation` (proposal) — 3/5
- **Điểm mạnh:** "Timeout ≠ thất bại", không charge mới, void hay refund tùy trạng thái thật: đúng trọng tâm.
- **Điểm yếu:** Chưa rõ dự án có authorize/capture thật không ("Từ các tình huống payment bạn đưa"). Nội dung chung chung, dễ bị hỏi chi tiết provider.
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Provider nào, có idempotency key và void không?"* → Trả lời theo năng lực của provider, **không nêu tên** (site công khai, xem mục 5).
  2. *"User nhìn thấy gì khi payment đang chờ? Hold xe giữ đến bao giờ?"* → Trạng thái chờ có hạn; hết hạn thì void hoặc đối soát.
  3. *"Callback giả hoặc đến trùng thì sao?"* → Xác minh chữ ký/nguồn, chống trùng theo id thao tác.
  4. *"Đã từng bị double charge chưa?"* → Trả lời trung thực; nếu chưa, nói đây là thiết kế phòng ngừa.

### 4.5 `redis-session` (actual, bản đang sửa dở) — 2/5
- **Điểm mạnh:** Đặt vấn đề bằng tình huống "đăng nhập ở A, request tới B" dễ hiểu; nguyên tắc "lỗi kho phiên không được biến thành cho qua" đúng.
- **Điểm yếu:** Kể "em có làm" nhưng toàn bộ chi tiết đều là "cần đối chiếu". Một câu "token của em là JWT hay opaque?" là đủ làm sập case. Không có kết quả, đánh đổi hay cải thiện. `spoken` chứa câu ghi chú cho bản thân.
- **Câu hỏi xoáy chưa chuẩn bị** (phải điền từ code thật trước khi đi phỏng vấn):
  1. *"Token loại gì, Redis lưu gì, key ra sao, TTL bao nhiêu?"* → Điền số thật.
  2. *"Dùng Spring Session Data Redis hay filter tự viết?"* → Điền.
  3. *"Redis standalone, Sentinel, Cluster hay dịch vụ managed?"* → Điền; kết hợp CA-R03.
  4. *"Gia hạn theo hoạt động làm thế nào, có mất TTL không?"* → CA-R01.
  5. *"Đầy RAM thì phiên có bị đuổi không?"* → CA-R02.
  6. *"Mobile chuyển sang web thế nào? Có đưa token lên URL không?"* → Token trên URL dễ lộ qua log và Referer. Nên dùng mã một lần, ngắn hạn (case đã gợi ý nhưng chưa nói lý do).
  7. *"Logout trên mobile có logout web không?"* → Nêu đúng phạm vi thật.

### 4.6 `redis-vehicle-cache` (proposal, bản đang sửa dở) — 3/5
- **Điểm mạnh:** Đủ các vấn đề cache-aside, stampede, jitter, fallback có giới hạn; tách rõ "cache hiển thị" với "kiểm tra lúc booking".
- **Điểm yếu:** `frame[0]` "Nêu lượt đọc lặp **đã đo**" trong khi đây là đề xuất, chưa có số đo nào, nên có nguy cơ nói quá. Nội dung khá chung, chưa nói cache *dữ liệu nào* (tĩnh như thông tin trạm hay động như tình trạng còn xe).
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Có cache tình trạng còn xe không?"* → Không dùng cache để quyết định; nếu hiển thị thì chấp nhận cũ và kiểm tra lại khi đặt.
  2. *"Sao cập nhật DB rồi mới xóa cache, không làm ngược lại?"* → Xóa trước thì request khác có thể nạp lại bản cũ trước khi DB commit.
  3. *"Deploy đổi DTO thì cache cũ đọc lỗi?"* → Thêm version vào key prefix.
- **Đề xuất:** Đổi `frame[0]` thành "Nêu tín hiệu cần đo trước khi thêm cache".

### 4.7 `database-booking` (actual) — 4/5
- **Điểm mạnh:** Có đủ ràng buộc (validation dài, gọi service khác), quyết định (2 transaction ngắn + hold), phản ví dụ (request cũ, holdId); nghe rõ là người đã làm.
- **Điểm yếu:** Chưa có số đo (lock wait trước/sau, có từng có sự cố double booking không). Thiếu chi tiết khóa (CA-D01) và nguồn thời gian của deadline.
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Isolation level gì, FOR UPDATE khóa những gì?"* → Khóa theo PK, đúng 2 hàng; kiểm tra ở T2 sau khi đã giữ khóa (CA-D01).
  2. *"Deadline so theo giờ app hay giờ DB? Nhiều instance lệch giờ thì sao?"* → Dùng một nguồn thời gian (giờ DB) cho cả ghi và kiểm tra.
  3. *"Overlap thời gian thuê được chặn bằng gì?"* → Khóa hàng vehicle làm điểm tuần tự rồi mới query overlap; unique đơn giản không đủ (case đã có ý này).
  4. *"Sao không dùng optimistic locking (version)?"* → Rule chạm cả user và vehicle, tranh chấp cao, và còn bước validation dài ở giữa. Nêu đánh đổi.
  5. *"Có đo được gì sau khi đổi không?"* → Điền số thật hoặc nói chỉ số theo dõi.

### 4.8 `database-member-search` (actual) — 4/5
- **Điểm mạnh:** Kể theo chuỗi "đo → plan → sửa → số trước/sau"; nhấn mạnh "giảm công việc trước rồi mới nói thời gian".
- **Điểm yếu:** Con số dễ bị bẻ. **80.000 hàng mà mất 4 phút** (≈3 ms/hàng) là bất thường với InnoDB, nên interviewer sẽ hỏi thời gian thật sự đi đâu. Chưa nói 0,5 giây đo ở đâu (thời gian DB hay end-to-end) và đo bao nhiêu lần.
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"80.000 hàng sao mất 4 phút?"* → Mở lại plan: actual rows/loops (lặp theo join/subquery), filesort, COUNT cho phân trang, chuyển kiểu từng hàng. Chỉ nói nguyên nhân có trong plan đã lưu.
  2. *"Index mới gồm cột nào, vì sao thứ tự đó?"* → Leftmost prefix, cột lọc bằng trước, cột range/sort sau. Nói theo SQL thật.
  3. *"Sao không tạo functional index?"* → CA-D03.
  4. *"Index mới làm chậm ghi bao nhiêu?"* → Đã có ý "write overhead", cần số hoặc lý do chấp nhận.
  5. *"0,5 giây là p50 hay một lần chạy?"* → Nói đúng cách đã đo.

### 4.9 `database-csv` (actual) — 2/5
- **Điểm mạnh:** Có kết quả cụ thể; câu "pool là số kết nối, params là giới hạn statement" đúng và dễ nhớ.
- **Điểm yếu:** Không nói **đã thay đổi gì** để từ 3 phút xuống dưới 10 giây. Kết quả không có cơ chế là dạng bị bẻ nhanh nhất. `spoken` chứa câu ghi chú cho bản thân. Chưa biết lỗi giới hạn tham số cụ thể (xem mục 6).
- **Câu hỏi xoáy chưa chuẩn bị:**
  1. *"Cụ thể em đã đổi gì?"* → Điền: ghi từng dòng → batch/multi-row? Nạp trước dữ liệu tra cứu? Bỏ N+1?
  2. *"Lỗi giới hạn tham số chính xác là gì, DB và driver nào?"* → Điền mã lỗi thật (mục 6).
  3. *"Batch size bao nhiêu, tính thế nào?"* → Theo giới hạn tham số chia cho số cột, có biên an toàn; không tính theo số dòng file.
  4. *"Lỗi ở dòng 5.000 thì sao?"* → Theo contract (all-or-nothing hay từng phần); trả về dòng lỗi.

### 4.10 `pattern-loyalty` (actual, kế thừa) — 4/5
- **Điểm mạnh:** "Ba cửa sổ lỗi, ba cơ chế" là cách mở đầu rất tốt cho câu "vì sao cần cả Outbox, retry và idempotency".
- **Điểm yếu:** Nhãn "Đã áp dụng" cho idempotent consumer (CA-P01). Không có bối cảnh hay kết quả riêng, nên dùng như phần tiếp nối của `loyalty`, không kể độc lập.
- **Câu hỏi xoáy chưa chuẩn bị:** *"Unique constraint hay inbox table, chọn cái nào?"* → Unique trên business key là đủ khi hiệu ứng nằm trong cùng DB. Inbox theo eventId hữu ích khi cần ghi nhận "đã xử lý" độc lập với nghiệp vụ.

### 4.11 `pattern-booking` (actual, kế thừa) — 4/5
- **Điểm mạnh:** Nêu rõ đánh đổi "vì sao chưa dùng Redis lock hay Kafka command queue". Đây là câu ăn điểm.
- **Điểm yếu:** Kế thừa CA-D01/D02; chưa có số đo.
- **Câu hỏi xoáy chưa chuẩn bị:** *"Khi nào em chuyển sang cơ chế khác?"* → Q3 đã có; thêm tín hiệu cụ thể như lock wait hay tỉ lệ timeout vượt ngưỡng (số thật).

### 4.12 `pattern-payment` (proposal, kế thừa) — 3/5
- **Điểm mạnh:** Tách rõ Saga với "Kafka + retry"; compensation không phải rollback.
- **Điểm yếu:** Giống 4.4, chưa gắn với hiện trạng thật.
- **Câu hỏi xoáy chưa chuẩn bị:** *"Orchestration hay choreography, vì sao?"* → Payment cần trạng thái rõ và người chịu trách nhiệm cuối, nên thường chọn orchestration và lưu state bền vững.

### 4.13 Khung nói 90 giây viết lại (3 case yếu nhất)

`[ĐIỀN: …]` là chỗ người học phải lấy từ code hoặc trí nhớ thật. Không được tự điền số.

**A. `redis-session` (bản đang sửa dở)**
> Ở dự án thuê xe, backend chạy nhiều instance, client gồm mobile và web. Em phụ trách [ĐIỀN: API đăng nhập / filter xác thực / luồng mobile sang web]. Vấn đề là nếu trạng thái đăng nhập chỉ nằm trong RAM của một instance thì request sang instance khác sẽ không nhận ra người dùng, và logout cũng không nhất quán. Bọn em dùng [ĐIỀN: opaque token / session id / JWT kèm danh sách thu hồi]; Redis giữ [ĐIỀN: dữ liệu phiên / tham chiếu token], key dạng [ĐIỀN], TTL [ĐIỀN]. Mỗi request đi qua [ĐIỀN: Spring Session / filter tự viết] để tra Redis trước khi Spring Security cho vào controller. Phiên được gia hạn khi người dùng hoạt động nhưng không vượt tuổi tối đa; khi cập nhật phiên em giữ TTL, vì ghi đè bằng SET thường sẽ xóa TTL. Logout xóa [ĐIỀN: một phiên / mọi phiên]. Không có key thì trả 401 để đăng nhập lại; Redis timeout thì trả lỗi có kiểm soát, không bao giờ cho qua. Đánh đổi là xác thực phụ thuộc thêm Redis, nên bọn em chạy [ĐIỀN: mô hình HA]. Nếu làm lại, em sẽ [ĐIỀN, ví dụ: tách Redis của phiên khỏi cache để phiên không bị đuổi, và theo dõi evicted_keys].

**B. `database-csv`**
> Bọn em có chức năng [ĐIỀN: import/export] CSV cho [ĐIỀN: admin/vận hành]. File lớn từng mất khoảng 3 phút, và file trên 10.000 dòng bị lỗi vì vượt giới hạn tham số của DB. Lỗi cụ thể là [ĐIỀN: mã/nội dung lỗi, DB + driver]. Em đo thấy thời gian chủ yếu nằm ở [ĐIỀN: ghi từng dòng / truy vấn tra cứu từng dòng]. Em đổi sang [ĐIỀN: gom N dòng mỗi statement hoặc JDBC batch; nạp trước dữ liệu tra cứu]. N được tính từ giới hạn tham số chia cho số cột, không theo số dòng file, nên file lớn đến đâu cũng không chạm giới hạn. Kết quả: dưới 10 giây cho [ĐIỀN: cỡ file, môi trường đo]. Đánh đổi là ranh giới commit: bọn em [ĐIỀN: một transaction cả file / commit theo chunk]; nếu theo chunk thì khi lỗi giữa chừng phải biết chunk nào đã commit và chạy lại không tạo trùng, bằng [ĐIỀN: business key / upsert / trạng thái job]. Nếu làm lại, em muốn [ĐIỀN, ví dụ: bảng staging để bảo đảm all-or-nothing, báo lỗi theo dòng].

**C. `reservation-events` (đề xuất)**
> Đây là cải tiến em đề xuất, chưa triển khai. Hiện booking được chốt bằng lock ngắn và logical hold trong DB; các việc sau booking như [ĐIỀN: gửi thông báo, cập nhật màn hình tra cứu] đang [ĐIỀN: chạy thế nào]. Nếu [ĐIỀN tín hiệu thật: booking chậm vì chờ bên phụ / mất thông báo khi crash], em đề xuất ghi thêm một dòng outbox ReservationCreated ngay trong transaction finalize; poller publish lên Kafka sau commit, key là reservationId. Notification và read-model dùng hai consumer group riêng, mỗi bên nhận đủ event và chống trùng bằng eventId. Như vậy booking không phải chờ bên phụ, và không bao giờ có event cho booking đã rollback. Đánh đổi là thông báo có thể trễ hoặc trùng, phải theo dõi tuổi outbox, lag và DLT, và thêm hạ tầng. Em không dùng Kafka để thay lock chống double booking, vì thứ tự chỉ có trong một partition và còn nhiều nguồn ghi khác. Em sẽ đánh giá bằng thời gian phản hồi booking và tỉ lệ thông báo lỗi/trễ trước và sau.

---

## 5. Rủi ro công khai thông tin

README ghi người dùng đã đồng ý công khai toàn bộ. Mục này chỉ **nêu rủi ro**, không đánh giá pháp lý. Repo và site đều public, và lịch sử git giữ lại mọi phiên bản cũ kể cả khi sửa sau này.

| # | Vị trí | Nội dung | Vì sao đáng lưu ý | Hướng giảm |
|---|---|---|---|---|
| 1 | `kafka-project.js` `context`, `name` | "Hệ thống thuê xe tự lái tại Nhật, kiến trúc microservices, khoảng 700.000 người dùng đăng ký", "Car Sharing System" | Thị trường + ngành + quy mô + stack (AWS Batch), cộng với username GitHub công khai, có thể đủ để suy ra khách hàng hoặc công ty | Khái quát hóa: "nền tảng đặt xe ở thị trường nước ngoài, quy mô hàng trăm nghìn tài khoản" |
| 2 | `kafka-project.js` loyalty › Idempotency | "member_id + period + point_id" trích từ "tài liệu bạn đưa" | Tên cột lấy từ tài liệu thiết kế nội bộ | Đổi sang tên minh họa (`memberId + period + grantKey`) |
| 3 | `kafka-project.js` loyalty `basis`/`flow` | AWS Batch + Spring Batch + Outbox Poller + 20 member/message + Non-Blocking Retry | Mô tả kiến trúc batch nội bộ khá chi tiết | Giữ mức cơ chế, bỏ tên dịch vụ cloud nếu không cần |
| 4 | `database-project.js` | "bảng khoảng 800.000 hàng", "cột ngày VARCHAR", ngưỡng 10.000 dòng, các số trước/sau | Kích thước bảng và đặc điểm schema production | Có thể giữ số khi phỏng vấn, nhưng trên site công khai nên làm tròn hoặc khái quát |
| 5 | `database-project.js` booking | Tên trạng thái "PROCESSING", `holdId`/`hold_id`, deadline | Có thể là tên trạng thái production (case không nói là minh họa, khác với PAYMENT_PENDING đã được ghi là minh họa) | Ghi "tên minh họa" |
| 6 | Cả 4 file | Cụm "Theo mô tả", "tài liệu bạn đưa", "bạn cung cấp", "plan lưu trong task" | Cho thấy nội dung được dựng từ tài liệu hoặc ticket nội bộ | Bỏ cụm tham chiếu nguồn khỏi text công khai |
| 7 | `audit/challenger/SUMMARY.md`, `audit/challenger/patterns.md` (ngoài 4 file, có liên quan) | "Đã đối chiếu attachment dự án gốc" | Xác nhận có tài liệu gốc. Đã kiểm tra: **không có** file pdf/docx/txt/csv/xlsx nào của tài liệu gốc trong repo | Không đưa tài liệu gốc vào repo |

Không thấy hostname nội bộ, URL nội bộ, credential hay tên provider thanh toán trong 4 file. Toàn bộ link trỏ tới tài liệu công khai.

---

## 6. Nghi vấn chưa kiểm chứng

1. **CSV "giới hạn tham số" (`database-csv`).**
   - Đã kiểm chứng: MySQL có lỗi `ER_PS_MANY_PARAM` (1390, "Prepared statement contains too many placeholders") — https://dev.mysql.com/doc/mysql-errors/8.4/en/server-error-reference.html. Connector/J mặc định `useServerPrepStmts=false` (prepared statement mô phỏng phía client) — https://dev.mysql.com/doc/connector-j/en/connector-j-connp-props-prepared-statements.html.
   - **Chưa kiểm chứng:** con số giới hạn placeholder cụ thể, và liệu lỗi dự án gặp có phải lỗi này không. Với driver mặc định, lỗi placeholder phía server ít khả năng xảy ra; giới hạn thực tế có thể là kích thước packet, hoặc DB/driver khác MySQL.
   - **Cần người học cung cấp:** mã lỗi, DB và driver thật.
2. **"80.000 → <1.000 hàng" và "4 phút" (`database-member-search`).** Không biết số hàng là rows ước tính (EXPLAIN) hay actual (EXPLAIN ANALYZE), và thời gian 4 phút gồm những gì. Không suy được nguyên nhân thật nếu không có plan.
3. **`DeadLetterPublishingRecoverer` có chờ kết quả gửi mặc định không.** Trang Spring đã fetch chỉ nói "Since 2.7 you can use the setFailIfSendResultIsError method…", không ghi giá trị mặc định. Câu "không commit offset nguồn nếu chuyển chưa xác nhận" (`loyalty`) đúng về nguyên tắc, nhưng hành vi mặc định theo phiên bản Spring Kafka của dự án chưa được kiểm chứng.
4. **Dự án dùng `@RetryableTopic` hay retry topic tự viết.** Case đã ghi là chưa rõ. Mọi trích dẫn Spring Kafka chỉ áp dụng nếu dùng tính năng có sẵn.
5. **Cơ chế lập lịch job loyalty** (EventBridge Scheduler, rule cũ, Step Functions, …). CA-K07 chỉ chứng minh AWS Batch không tự làm cron.
6. **Ý nghĩa của "400.000 lượt ghi DB"** (số hàng hay số statement) và **quan hệ 100.000 member/kỳ với 700.000 user**. Không có dữ kiện; không được suy.
7. **`point_id`** là định danh tự sinh hay khóa nghiệp vụ ổn định (liên quan CA-K04). Nếu tự sinh thì unique `(member_id, period, point_id)` không chống trùng được.
8. **Payment có authorize/capture thật không** (`payment-reconciliation`, `pattern-payment`). `basis` chỉ nói "tình huống bạn đưa".

---

## 7. Coverage

**Field đã đọc ở mỗi case:** `id`, `status`, `title`, `basis`, `perspective`, `problem`, `why`, `flow`, `roles`, `implementation[*].title/text/flow/points`, `frame`, `spoken`, `questions[*].title/answer`, `sources`. Thêm `context`, `introduction`, `sources`, `exclusions` ở cấp project. Với Pattern, đã đọc cả field kế thừa qua spread. Đã giải các key `sources` của từng case ra URL (gộp `subject.sources` + `project.sources` như `app.js`); không có key nào thiếu.

**Kafka — `content/kafka-project.js` (4 case / 21 câu)**
- `loyalty`: #Q1 Spring Batch làm được rồi vì sao dùng Kafka · #Q2 20 member là 1 hay 20 message · #Q3 Member thứ 7 lỗi · #Q4 Không sleep rồi retry trên main · #Q5 DB commit, crash trước khi commit offset · #Q6 Poller gửi xong crash trước khi cập nhật Outbox · #Q7 Gửi retry topic thất bại · #Q8 Key memberId và thứ tự khi retry · #Q9 Thêm consumer có nhanh hơn · #Q10 Main lag = 0
- `reservation-events`: #Q1 key=vehicleId bỏ DB lock · #Q2 Booking commit nhưng Kafka lỗi · #Q3 Vì sao hai group · #Q4 Event hủy đến trước event tạo
- `reservation-recovery`: #Q1 Batch thấy hold hết hạn, xóa ngay? · #Q2 Replay toàn bộ recovery topic · #Q3 Có Kafka rồi bỏ daily scan?
- `payment-reconciliation`: #Q1 Timeout thì retry charge lại? · #Q2 Kafka transaction rollback tiền provider? · #Q3 Hold hết hạn khi chờ authorize · #Q4 Refund xong nhưng crash trước khi lưu DB
- Cấp project: `context`, `introduction`, `sources` (retry, retryPattern, ack), `exclusions` (3 mục).

**Redis — `content/redis-project.js` (2 case / 6 câu; working tree, bản đang sửa dở, đã đọc cả diff so với HEAD)**
- `redis-session`: #Q1 Redis lỗi có cho vào web? · #Q2 Logout mà access token còn hạn · #Q3 Cần xác nhận gì trước khi kể cấu hình production
- `redis-vehicle-cache`: #Q1 Sao không cache mọi kết quả tìm kiếm · #Q2 Tỷ lệ hit cao mà vẫn đặt trùng · #Q3 Đo gì để giữ cache
- Cấp project: `context`, `introduction`, `exclusions` (2 mục).

**Database — `content/database-project.js` (3 case / 9 câu)**
- `database-booking`: #Q1 Commit T1 rồi lấy gì ngăn request khác · #Q2 Hold hết hạn, request cũ chạy xong · #Q3 Nhiều instance có tác dụng?
- `database-member-search`: #Q1 Vì sao không thêm Redis · #Q2 Có index mà vẫn chậm · #Q3 Số đo nào cần giữ
- `database-csv`: #Q1 Một transaction cho cả file? · #Q2 Retry cả file có trùng? · #Q3 Tăng pool có chữa lỗi tham số?
- Cấp project: `context`, `introduction`, `exclusions` (1 mục).

**Pattern — `content/patterns-project.js` (3 case / 9 câu)**
- `pattern-loyalty` (kế thừa `loyalty`): #Q1 Bỏ Outbox giữ retry · #Q2 Có Outbox bỏ idempotency · #Q3 Redis dedup trước DB
- `pattern-booking` (kế thừa `database-booking`): #Q1 Pattern nào quan trọng nhất · #Q2 Kafka có loại deadlock · #Q3 Khi nào thiết kế lại
- `pattern-payment` (kế thừa `payment-reconciliation`): #Q1 Kafka + retry đủ gọi Saga? · #Q2 Saga lỗi giữa chừng, user thấy gì · #Q3 Compensation luôn chạy ngược thứ tự?
- Cấp project: `actualLabel`, `proposalLabel`, `context`, `introduction`, `exclusions` (1 mục).

**Tổng:** 12/12 case, 45/45 câu dự án. Đọc thêm để đối chiếu tính nhất quán (không review): `README.md`, `content/study-content.js`, `app.js` (cách gộp nguồn), dòng `basis` của `java-project.js`, `spring-project.js`, `web-api-project.js`, `keycloak-project.js`, và các ghi chú case trong `audit/challenger|verifier/*.md`.

**Nguồn đã fetch ngày 01/12/2026:**
- kafka.apache.org/41: consumer-configs, KafkaConsumer javadoc, KafkaProducer javadoc, design, basic-kafka-operations
- docs.spring.io/spring-kafka: retrytopic, how-the-pattern-works, message-listener-container, annotation-error-handling
- redis.io: commands/expire, eviction, replication
- dev.mysql.com 8.4: innodb-locks-set, innodb-error-handling, innodb-locking-reads, type-conversion, explain, create-index, server-error-reference; Connector/J prepared-statements properties
- docs.aws.amazon.com: batch-cwe-target
