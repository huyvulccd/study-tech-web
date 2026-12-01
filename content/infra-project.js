// Case đề xuất: chưa xác nhận dự án đã chạy trên Docker/Kubernetes.
const infraProject = {
  topic: 'Hạ tầng & Microservice', name: 'Đề xuất đưa dịch vụ đặt xe lên Kubernetes',
  context: 'Bối cảnh: nền tảng thuê xe có API đặt xe viết bằng Spring Boot, dùng MySQL và Redis. Chưa có thông tin xác nhận dự án đã chạy bằng Docker, Kubernetes hay cách deploy cụ thể trên production.',
  introduction: 'Case dưới đây là phương án đề xuất để luyện trả lời câu hỏi hạ tầng ở mức Middle, không phải kinh nghiệm đã triển khai. Khi kể trong phỏng vấn phải nói rõ là đề xuất/tự học, trừ khi đã thật sự làm.',
  proposalLabel: 'Đề xuất',
  sources: infraSubject.sources,
  cases: [
    {
      id: 'infra-project-k8s-reservation', status: 'proposal', title: 'Deploy reservation-service lên Kubernetes không downtime',
      basis: 'Dựa trên bối cảnh API đặt xe Spring Boot + MySQL + Redis. Toàn bộ cấu hình (số replica, resource, probe, thời gian tắt) là minh họa đề xuất; chưa khẳng định dự án dùng K8s hay có số đo production.',
      perspective: 'Khách đang đặt xe không được gặp lỗi khi team deploy bản mới vào giờ cao điểm; nếu bản mới lỗi thì phải quay lại nhanh.',
      problem: 'Deploy kiểu dừng app → chạy bản mới gây gián đoạn vài chục giây đến vài phút. Chạy nhiều instance mà không có probe và graceful shutdown thì vẫn có request lỗi khi đổi version; bản mới và cũ chạy song song nên thay đổi DB không tương thích sẽ làm hỏng dữ liệu.',
      why: 'Kubernetes có sẵn rolling update, readiness/liveness probe, tự thay Pod chết và HPA. Phù hợp khi đã có nhiều service và cần deploy thường xuyên; nếu chỉ một service nhỏ trên một máy thì Compose hoặc dịch vụ PaaS có thể đơn giản hơn.',
      flow: ['Đóng gói image multi-stage có version, đẩy lên registry.', 'Deployment 3 replica với startup/readiness/liveness trỏ Actuator, requests/limits và heap theo % limit.', 'Service ClusterIP + Ingress route /api/reservations; cấu hình qua ConfigMap, mật khẩu qua Secret.', 'Rolling update: Pod mới ready mới nhận traffic; Pod cũ preStop + graceful shutdown rồi mới tắt.', 'Theo dõi rollout và tỷ lệ lỗi; lỗi thì kubectl rollout undo; HPA scale theo CPU giờ cao điểm.'],
      roles: ['Deployment giữ số Pod và thay version từng phần.', 'Readiness quyết định Pod nhận traffic; liveness chỉ cứu Pod treo, không phụ thuộc DB.', 'Spring Boot graceful shutdown chờ request đang chạy; preStop cho Service kịp ngừng gửi traffic.', 'MySQL/Redis là dịch vụ ngoài cụm hoặc dịch vụ quản lý; migration DB tách thành các bước tương thích ngược.'],
      implementation: [
        { title: 'Image và cấu hình', text: 'Dockerfile multi-stage, chạy user thường, ENTRYPOINT dạng exec. Cùng một image cho mọi môi trường, khác nhau ở ConfigMap/Secret.', points: ['Tag image theo version/commit, không dùng latest.', 'Secret không commit Git; bật mã hóa etcd và RBAC theo chính sách cụm.', 'JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=70, memory requests = limits.'] },
        { title: 'Deploy không lỗi', text: 'Probe đúng vai trò, graceful shutdown và thời gian tắt khớp nhau, thay đổi DB theo kiểu mở rộng rồi thu gọn.', points: ['startupProbe cho thời gian khởi động; readinessProbe /actuator/health/readiness; livenessProbe /actuator/health/liveness.', 'preStop sleep 5s, timeout-per-shutdown-phase 20s, terminationGracePeriodSeconds 40s.', 'Thêm cột mới (nullable) ở bản N, code dùng cột mới ở bản N+1, xóa cột cũ ở bản sau đó.'] },
        { title: 'Kiểm chứng và quay lại', text: 'Đo trước/sau bằng tỷ lệ lỗi 5xx và latency trong lúc deploy; có quy trình rollback.', points: ['Chạy thử deploy trên staging với tải giả lập để xem có 502/503 không.', 'kubectl rollout status theo dõi; lỗi thì rollout undo.', 'Không nói có số liệu cải thiện nếu chưa đo thật.'] },
      ],
      frame: ['Vấn đề khi deploy', 'Image và cấu hình', 'Probe + graceful shutdown', 'DB tương thích ngược', 'Đo và rollback'],
      spoken: 'Đây là phương án em đề xuất và tự thực hành, chưa phải hệ thống production em đã vận hành. Với reservation-service, em đóng gói image multi-stage, chạy 3 replica bằng Deployment. Pod mới chỉ nhận traffic khi readiness của Actuator đạt; Pod cũ có preStop ngắn và graceful shutdown của Spring Boot để request đang chạy xử lý xong. Liveness không kiểm tra DB để tránh restart dây chuyền. Vì bản cũ và mới chạy song song, thay đổi DB em chia thành các bước tương thích ngược. Em đo tỷ lệ 5xx trong lúc deploy trên staging và có rollout undo khi lỗi.',
      questions: [
        { title: 'Vì sao liveness không kiểm tra MySQL?', answer: 'Nếu MySQL chậm, mọi Pod cùng fail liveness và bị restart cùng lúc, khiến hệ thống không phục vụ được cả các request không cần DB và khởi động lại dồn tải vào DB. Liveness chỉ phản ánh app tự treo; tình trạng dependency xử lý bằng timeout, circuit breaker hoặc cân nhắc ở readiness.' },
        { title: 'Đổi tên cột trong bảng booking khi đang rolling update thì làm sao?', answer: 'Không đổi tên trong một lần. Thêm cột mới và ghi cả hai cột (bản N), chuyển đọc sang cột mới và backfill dữ liệu (bản N+1), sau khi không còn bản cũ thì xóa cột cũ. Mỗi bước tương thích với version đang chạy song song.' },
        { title: 'HPA scale theo CPU có đủ cho API đặt xe không?', answer: 'Đủ để bắt đầu nếu tải chủ yếu là CPU. Nhưng nếu nghẽn ở DB hoặc chờ I/O thì thêm Pod không giúp, thậm chí tăng kết nối DB. Cần xem latency, connection pool, và có thể scale theo metric khác (request/giây) khi có hệ thống metric phù hợp.' },
      ], sources: ['k8sDeployment', 'k8sProbes', 'k8sResources', 'k8sHpa', 'bootShutdown', 'bootProbes', 'multistage'],
    },
  ],
  exclusions: [
    { title: 'Xác nhận dự án đã chạy Docker/K8s', reason: 'Chưa có thông tin; không đổi case đề xuất thành kinh nghiệm đã làm hoặc thêm số liệu production.' },
    { title: 'Helm, GitOps, service mesh, quản trị cluster', reason: 'Ngoài trọng tâm Backend Middle; chỉ học khi vị trí yêu cầu.' },
    { title: 'Observability, lưu file/CDN, gRPC', reason: 'Thuộc P4–P5 của môn này, sẽ bổ sung sau.' },
  ],
};
