# Báo cáo Khai báo Sử dụng Công cụ AI (AI Usage Disclosure) — SportCoach (Nhóm 32)

> Tài liệu tuân thủ **Mục 14 & Mục 21** trong đề bài CSE122. Nhóm cam kết sử dụng AI có trách nhiệm như công cụ hỗ trợ thiết kế, tra cứu, sinh bản nháp và gỡ lỗi; mọi đoạn mã đưa vào sản phẩm đều được sinh viên đọc hiểu, kiểm thử, chỉnh sửa và có thể tự làm lại khi bảo vệ.

---

## 1. Công cụ hỗ trợ đã sử dụng

| Công cụ | Mục đích sử dụng chính | Phạm vi hỗ trợ |
| :--- | :--- | :--- |
| **Google Antigravity (Gemini)** | Thiết kế cấu trúc hệ thống, sinh bản nháp HTML/CSS/JS, gỡ lỗi WebGL Three.js & MediaPipe Pose, tối ưu hiệu năng và kiểm thử tự động bằng Node.js | Hỗ trợ theo từng phân hệ SV1, SV2, SV3 (không tự nộp mã chưa kiểm chứng) |
| **Chrome DevTools & Node.js CLI** | Kiểm tra cú pháp (`node --check`), chạy kịch bản kiểm thử logic (`vm`), đo hiệu năng FPS và kiểm tra responsive đa màn hình | Kiểm chứng 100% cục bộ trước khi commit/PR |
| **Git & GitHub** | Quản lý nhánh `main` / `dev` / `feature/*`, tạo Pull Request và review chéo giữa 3 thành viên | Kiểm soát chất lượng mã nguồn nhóm |

---

## 2. Khai báo chi tiết theo từng thành viên

### Phần 1 — SV1: Nguyễn Viết Thạch (`2551271217` • `@cybers-107` — Phân hệ Khách, Học sinh & Khung lõi)

- **Các nhóm prompt chính đã sử dụng:**
  1. Thiết kế khung hệ thống đa vai trò, Mock API `localStorage` + `db.json` và 70 bài học mô phỏng động tác 3D Three.js (10 bài × 7 môn GDTC THPT theo chuẩn 2 tiết/tuần).
  2. Xây dựng chủ đề Đấu trường Siêu xe (Dark Obsidian – Cam lửa – Vàng Volt) cho phân hệ Học sinh và màn hình Đăng nhập/Đăng ký/Lỗi 403–404, gỡ bỏ nút đăng nhập nhanh 1 chạm để bắt buộc xác thực bằng tài khoản.
  3. Thiết kế luồng Học sinh 7 bước kèm AI chấm động tác từ Doc, phân tích nhật ký luyện tập (quãng chạy, số vòng, thời gian, tốc độ m/s) so chuẩn khối 10–12 theo mô hình JSON giả lập JS (có tùy chọn API LLM nâng cao) và Human-in-the-Loop (Chấp nhận / Sửa / Từ chối / Lưu gửi GV duyệt).
  4. Nâng cấp Gương tập luyện từ kiểm tra thủ công sang Google MediaPipe Pose 33 điểm khớp có kiểm soát khung hình chặt chẽ.
  5. Chẩn đoán và xử lý triệt để tình trạng giật lag trên giao diện chung & phân hệ Học sinh.

- **Phần AI sinh bản nháp:**
  - Bộ dữ liệu động học 3D cho 70 bài tập trong `js/modules/motion-player.js`.
  - Khung tính toán góc vector 33 điểm khớp trong `js/modules/ai-pose-coach.js` và bộ quy tắc chấm điểm/SWOT trong `js/modules/student-ai-engine.js`.
  - Cấu trúc giao diện HTML/CSS cho các trang `student-*`, `visitor-sport-feedback.html`, `403.html`, `404.html`.

- **Phần sinh viên tự định hướng, chỉnh sửa & các lỗi thực tế đã phát hiện – khắc phục:**
  1. **Lỗi chỉ hiện 2 bài/môn sau khi đặt lại dữ liệu:** Cờ `sportcoach_*_10_v1` còn lưu `"1"` dù `resetAllData()` đã đưa `sportcoach_lessons` về 14 bài. Đã tự phát hiện khi test và sửa cơ chế tự phục hồi kiểm tra trực tiếp số bài `>= 10` cho từng môn.
  2. **Lỗi lệch tên Học sinh giữa trang Học sinh và Giáo viên:** Đổi tên ở `profile.html` chỉ cập nhật bảng `users` mà chưa cập nhật tên lưu sẵn trong `practiceScores`. Đã bổ sung hàm `syncStudentIdentityToScores(user)` đồng bộ theo `user.id`.
  3. **Lỗi AI Gương Camera nhận diện quá dễ (chỉ quét mặt hoặc giơ tay bừa vẫn tích đúng):** Đã yêu cầu và kiểm chứng loại bỏ thuật toán so pixel đơn giản, thay bằng MediaPipe Pose 33 điểm khớp với 4 lớp khóa khung hình (chặn chỉ có mặt, đứng quá sát, thiếu khuỷu/cổ tay/hông/gối) và cổng giữ tư thế tuần tự Pha 1 → Pha 2 → Pha 3.
  4. **Lỗi giật lag nặng khi cuộn trang & mở đồng thời 3D + Camera:** Phân tích CSS/JS phát hiện 27 lớp `backdrop-filter: blur`, 37 lớp `clip-path: polygon`, hạt thời tiết chạy full-screen 60 FPS ở `dpr=2`, sự kiện `pointermove` gọi `getBoundingClientRect()` và hai luồng WebGL (Three.js + MediaPipe) chạy song song. Đã gỡ toàn bộ blur/clip-path dư, mặc định tắt VFX hạt mùa, hạ Three.js xuống `pixelRatio <= 1.25` + `IntersectionObserver` tự dừng khi khuất màn hình, và tự tạm dừng 3D khi bật AI Camera.

- **Cách kiểm chứng:**
  - Chạy `node --check` cho toàn bộ tệp JS (0 lỗi cú pháp).
  - Viết kịch bản kiểm thử Node `vm` kiểm tra 70 bài / 70 giáo án, đồng bộ tên học sinh, và kiểm thử kịch bản chống gian lận MediaPipe Pose (`face_only`, `too_close`, vung tay ngẫu nhiên bị chặn, động tác chuẩn 3 pha đạt).
  - Kiểm thử trực tiếp trên trình duyệt Chrome với đầy đủ 3 tài khoản và các trường hợp nhập sai/thiếu trường.

- **Điều học được:**
  - Hiểu sâu cơ chế lưu trữ & đồng bộ dữ liệu đa vai trò qua `localStorage` và `db.json`.
  - Hiểu nguyên lý tối ưu hiệu năng trình duyệt (Compositor layers, `backdrop-filter`, `clip-path`, WebGL shadow map, `IntersectionObserver`).
  - Nắm vững quy trình Git Flow nhóm (tách nhánh `feature/*`, kiểm tra xung đột bằng `git merge-tree`, tạo PR & review chéo).

---

### Phần 2 — SV2: Lê Thành Đạt (`2551271130` • `@Taddayy` — Phân hệ Giáo viên)

*(SV2 rà soát và bổ sung thêm chi tiết cá nhân trước khi ký duyệt PR)*

- **Các nhóm prompt chính đã sử dụng:**
  - Thiết kế chủ đề Đường đua F1 cho phân hệ Giáo viên (`css/teacher.css`) tách phạm vi theo `body[data-role="teacher"]` để không ảnh hưởng SV1 và SV3.
  - Xây dựng lộ trình 70 giáo án 10 tuần, tích hợp AI-2 gợi ý giáo án theo khối/tuần, bảng chiến thuật SVG tương tác, quy trình chấm điểm có trạng thái *Bị từ chối / Trả lại sửa*, và kết nối nhánh giải đấu loại trực tiếp với bảng xếp hạng.
- **Phần tự chỉnh sửa & kiểm chứng:**
  - Kiểm tra ngữ nghĩa heading (`h1`–`h3`), thuộc tính `aria-label` cho ô tìm kiếm và bộ lọc trên các trang Giáo viên và Thông báo.
  - Rà soát liên kết tệp dùng chung (`db.json`, `403.html`, `404.html`, `visitor-sport-feedback.html`) và phản hồi lại nhóm trưởng để đồng bộ.
  - Review PR của SV1 & kiểm thử luồng Học sinh nộp bài → Giáo viên chấm / trả lại → Học sinh nhận kết quả.
- **Điều học được:** Nắm vững cách tổ chức CSS tách phạm vi theo `data-role="teacher"` để giao diện F1 không xung đột với phân hệ khác; thành thạo thao tác CRUD nhiều trạng thái (*Đang chờ / Bị từ chối / Đã chấm*) gắn với `localStorage`, dựng sơ đồ chiến thuật SVG tương tác, đồng bộ nhánh giải đấu loại trực tiếp với bảng xếp hạng và áp dụng thuộc tính trợ năng (`aria-label`, heading ngữ nghĩa) cũng như quy trình review chéo PR trên GitHub.

---

### Phần 3 — SV3: Phạm Quang Phát (`2551271197` • `@quangphat24` — Phân hệ Quản trị viên)

*(SV3 rà soát và bổ sung thêm chi tiết cá nhân trước khi ký duyệt PR)*

- **Các nhóm prompt chính đã sử dụng:**
  - Thiết kế chủ đề Bugatti Cockpit cho phân hệ Quản trị viên (`css/admin.css`), nâng cấp Dashboard KPI dock và trang quản lý người dùng (thêm luồng Vô hiệu hóa / Lưu trữ tài khoản).
  - Xây dựng trang mới `pages/admin-class-assignment.html` (phân công lớp bằng class chips & ma trận bao phủ khối lớp) và bộ xem sân 3D cho 7 môn trên `admin-sport-config.html`.
- **Phần tự chỉnh sửa & kiểm chứng:**
  - Đảm bảo nạp CSS riêng `css/admin.css` an toàn trên các trang dùng chung (`profile.html`, `notifications.html`, `settings.html`) mà không đè hỏng giao diện của SV1 và SV2.
  - Kiểm thử luồng Admin tạo tài khoản / gán khối lớp / chỉnh tọa độ thiết bị sân SVG → đồng bộ sang các phân hệ khác.
- **Điều học được:** Hiểu rõ cơ chế phân quyền đa vai trò, quản lý vòng đời tài khoản (*Hoạt động / Vô hiệu hóa / Lưu trữ*), thiết kế ma trận phân công lớp giảng dạy bằng class chips và đồng bộ dữ liệu cấu hình 7 môn / bản đồ sân bãi SVG–3D sang toàn hệ thống; biết cách tích hợp CSS riêng `admin.css` an toàn trên các trang dùng chung (`profile`, `notifications`, `settings`) và phối hợp merge nhánh không xung đột.

---

## 3. Phân định rõ Tính năng Thật (Client-side) vs Mô phỏng (Mock)

| Hạng mục | Thực tế triển khai | Ghi chú minh bạch |
| :--- | :--- | :--- |
| **Mô phỏng động tác 3D (70 bài)** | **Chạy thật trên trình duyệt (Real WebGL)** | Dựng bằng Three.js r128, tính toán góc khớp & quỹ đạo thời gian thực. |
| **Gương AI quét tư thế 33 khớp** | **Chạy thật trên trình duyệt (Real CV)** | Dùng Google MediaPipe Pose CDN + Webcam thật (`getUserMedia`); có thêm nút *Demo 1 hiệp mẫu* mô phỏng khi máy không có webcam. |
| **Biểu đồ tiến độ & Sơ đồ sân** | **Chạy thật trên trình duyệt (Real Canvas 2D / SVG)** | Tự vẽ trực tiếp từ dữ liệu hiện hành bằng HTML5 Canvas & SVG DOM. |
| **Cơ sở dữ liệu & Xác thực** | **Mô phỏng (Mock API)** | Dùng tệp `db.json` và `localStorage` (`window.SportAPI`), không có server backend hay CSDL từ xa. |
| **AI-1 / AI-2 / AI-3 (Phân tích & Gợi ý)** | **Mô phỏng theo quy tắc JSON + Tùy chọn API LLM** | Mặc định chạy offline bằng bộ quy tắc JSON đối chiếu chuẩn Khối 10–12; hỗ trợ cấu hình Endpoint/API Key OpenAI-compatible và tự dự phòng về JSON nếu lỗi mạng. |
