# Việc đang dở (cập nhật 01/12/2026)

## Đã xong
- Rà soát 7 phạm vi (Spring, Java, Web & API Middle/Fresher, Database, 23 case): xem `SUMMARY.md` và báo cáo từng môn.
- Đã sửa 52 finding kiến thức trong `content/database.js`, `java.js`, `spring.js`, `web-api.js`, `web-api-fresher.js` (mỗi báo cáo có mục "Kết quả sửa"). Test `verify-content` + `verify-debate` PASS.
- Thay 15 link Spring 6.2 bị 404 trong `interview-java-spring/restful-api-web-mvc-intern-fresher.md`.
- Đính chính NESTED + JPA trong `interview-java-spring/on-tap-middle-spring.md` (Spring 6.x: cờ `true` nhưng `HibernateJpaDialect` không cấp savepoint; Spring 7: cờ mặc định `false`).

## Còn dở

### 1. Viết lại case dự án (chờ người học trả lời)
Finding: CA-K01…K07, CA-D01…D03, CA-P01, CB-S01…S06, CB-J01/J02, CB-W01…W03, CB-K01/K02; CA-R01…R03 nằm trong file Redis đang sửa dở (chưa đụng).
Câu hỏi cần trả lời trước (xem `SUMMARY.md` §7):
1. Chống cấp điểm loyalty trùng: đã có thật hay đề xuất?
2. Hold hết hạn: giải phóng ngay hay chờ daily batch?
3. API đặt xe: trả ngay hay 202?
4. Tìm member: Admin hay nhân viên?
5. Có multi-tenant không (17 chỗ "tenant")?
6. Vai trò cá nhân trong từng case actual.
Đã chốt: làm mờ thông tin công khai ("nền tảng thuê xe ở thị trường nước ngoài, quy mô hàng trăm nghìn tài khoản", tên cột minh họa, bỏ cụm "tài liệu bạn đưa"). Khung nói 90 giây viết lại có sẵn ở `cases-a.md` §4.13, `cases-b.md` §4.12.

### 2. Bổ sung chủ đề còn thiếu (chưa viết)
- Môn mới "Hạ tầng & Microservice" (10 bài): `lb-routing`, `gateway-discovery`, `grpc`, `docker-image`, `docker-compose`, `k8s-basics`, `k8s-operations`, `logging-elk`, `metrics-tracing`, `file-storage-cdn` + 2 case đề xuất (K8s deploy, trace booking).
- Java: `dsa-stack-queue`, `dsa-linked-list` (chèn trước `java-gc`). Code mẫu đã chạy thử: `content-drafts/probes/*.java`.
- Kafka: 1 câu hot partition.
- Cách làm: viết nháp `content-drafts/<ten>.js` (`const draft = { target, sources, chapters, cases }`), kiểm bằng `node content-drafts/check-draft.cjs <file>`, rồi ghép vào app: thêm tham số prefix cho `defineStudySubject`, đăng ký trong `app.js` + `index.html`, cập nhật số đếm trong `tests/verify-content.cjs` (Java 20→22 nhóm, 60→66 câu; Kafka 30→31) và README.
- Đã chốt: người học tự viết từng nhóm nhỏ, chạy effort medium; ưu tiên Docker/K8s và Load balancer trước.

### 3. Khác
- `CONTENT-REVIEW.md`, `content/redis*.js`: thay đổi riêng của người học, chưa commit.
- Ôn phỏng vấn: câu kiểm tra của câu 8 (proxy) chưa trả lời — xem `interview-java-spring/tien-do-on-tap.md`.
