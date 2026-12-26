# SportCoach — Hệ thống Hỗ trợ Giảng dạy & Học tập Giáo dục Thể chất THPT

> **Học phần:** Phát triển Ứng dụng Web Cơ bản (`CSE122`)  
> **Nhóm thực hiện:** Nhóm 32 (3 sinh viên)  
> **Kho mã nguồn:** [cybers-107/cse122-sportcoach-team32](https://github.com/cybers-107/cse122-sportcoach-team32)  
> **Loại sản phẩm:** Ứng dụng Web Frontend đa vai trò (HTML5, CSS3, Vanilla JavaScript, Three.js, Canvas 2D, Google MediaPipe Pose, Mock API `db.json` + `localStorage`)

---

## 1. Giới thiệu sản phẩm

**SportCoach** là nền tảng Web hỗ trợ dạy và học môn **Giáo dục Thể chất (GDTC) bậc THPT** theo định mức **2 tiết / tuần** cho **7 bộ môn**: **Cầu lông, Bóng đá cơ bản, Bóng rổ, Bóng chuyền, Điền kinh, Đá cầu, Thể dục nhịp điệu (Aerobic)**.

Hệ thống giải quyết các vấn đề thực tiễn trong dạy học GDTC phổ thông:
- **Học sinh** có sân khấu mô phỏng động tác **3D Three.js** (70 bài học, 10 bài/môn) để ôn tập đúng kỹ thuật từng pha, luyện tập cùng **Gương AI MediaPipe 33 điểm khớp**, ghi **Nhật ký luyện tập** (quãng chạy, số vòng, thời gian, tốc độ m/s) và theo dõi tiến bộ qua **Biểu đồ Canvas 2D**.
- **Giáo viên** quản lý trọn bộ **70 giáo án tuần** (lộ trình 10 tuần/môn kèm bảng chiến thuật SVG), quản lý bài mô phỏng 3D, **chấm điểm thực hành** (Duyệt / Trả lại sửa) và tổ chức **Giải đấu trường** (nhánh loại trực tiếp đồng bộ bảng xếp hạng).
- **Quản trị viên** quản lý tài khoản (kích hoạt / vô hiệu hóa / lưu trữ), **phân công lớp giảng dạy**, cấu hình **7 môn học & sơ đồ sân bãi SVG/3D** và điều khiển chủ đề trực quan toàn trường.

---

## 2. Thành viên Nhóm 32 & Phân công

| Vai trò | Thành viên | GitHub | Phân hệ chính | Trách nhiệm chéo |
| :---: | :--- | :--- | :--- | :--- |
| **SV1** *(Nhóm trưởng)* | Nguyễn Viết Thạch *(MSSV: `2551271217`)* | `@cybers-107` | Khách tham quan + Học sinh + Khung lõi & Màn hình dùng chung | Hệ thống thiết kế dùng chung, Responsive, Tối ưu 60 FPS |
| **SV2** | Lê Thành Đạt *(MSSV: `2551271130`)* | `@Taddayy` | Giáo viên (Giáo án, Video 3D, Chấm điểm, Giải đấu) | JavaScript nghiệp vụ, Mock API, Review PR |
| **SV3** | Phạm Quang Phát *(MSSV: `2551271197`)* | `@quangphat24` | Quản trị viên (Tài khoản, Phân công lớp, Cấu hình sân 7 môn) | Tích hợp bố cục, Nhất quán toàn dự án, Phát hành |

Chi tiết bảng công việc, trách nhiệm chéo và lịch sử PR xem tại [`docs/team-assignment.md`](docs/team-assignment.md).

---

## 3. Tính năng nổi bật theo chuẩn đề bài CSE122

### A. 4 phân hệ & 27 màn hình đầy đủ
- **Dùng chung & Xác thực (9 màn hình):** `index.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `notifications.html`, `settings.html`, `403.html`, `404.html`.
- **Khách tham quan (3 màn hình):** `visitor-sports.html`, `visitor-moves.html`, `visitor-sport-feedback.html`.
- **Học sinh — SV1 (6 màn hình):** `student-dashboard.html`, `student-lesson.html`, `student-progress.html`, `student-training-log.html`, `student-notifications.html`, `student-settings.html`.
- **Giáo viên — SV2 (5 màn hình):** `teacher-dashboard.html`, `teacher-lesson-plan.html`, `teacher-move-video.html`, `teacher-skill-grading.html`, `teacher-tournament.html`.
- **Quản trị viên — SV3 (4 màn hình):** `admin-dashboard.html`, `admin-user-management.html`, `admin-class-assignment.html`, `admin-sport-config.html`.

### B. 4 cách truyền đạt kiến thức trực quan (Mục 11 — vượt ngưỡng tối thiểu 3 cách)
1. **Sân khấu mô phỏng động tác 3D điều khiển từng bước (`student-lesson.html`, `visitor-moves.html`):** Xoay 360°, phóng to/thu nhỏ, chọn 3 góc máy, tua chậm `0.25x / 0.5x / 1x`, chia 3 pha kèm hiển thị góc khớp trực tiếp và phụ đề kỹ thuật.
2. **Sơ đồ sân bãi SVG tương tác (`index.html`, `visitor-sports.html`, `student-lesson.html`, `teacher-lesson-plan.html`, `admin-sport-config.html`):** Bản đồ chuẩn kích thước cho 7 bộ môn kèm đánh số thiết bị, chú thích vị trí và kéo/đặt tọa độ dụng cụ.
3. **Đồ thị tiến độ thể lực vẽ bằng HTML5 Canvas (`student-progress.html`, `admin-dashboard.html`):** Trực quan hóa điểm thực hành 7 môn, diễn biến tiến độ và thống kê thiết bị toàn trường.
4. **Đồng hồ bấm giờ + Nhật ký luyện tập có phản hồi ngay (`student-lesson.html`, `student-training-log.html`):** Bấm giờ tập luyện, ghi nhận quãng chạy, số vòng, thời gian, tự tính tốc độ `m/s` và kiểm tra hợp lệ dữ liệu.

### C. Tính năng AI nâng cao tùy chọn (Mục 12 — đầy đủ Human-in-the-Loop)
- **AI-1 (Move Analyzer & MediaPipe 33 điểm khớp):** Chấm động tác từ Doc & Gương Camera MediaPipe Pose 33 khớp (chặn 4 lớp lỗi khung hình: chỉ thấy mặt, quá sát, thiếu tay/hông/gối), phân tích nhật ký so chuẩn Khối 10–12 (Điểm mạnh / Điểm yếu / Điều chỉnh). Hỗ trợ chế độ **JSON giả lập JS (mặc định offline)** và tùy chọn **API LLM chuẩn OpenAI** có tự dự phòng.
- **AI-2 (Lesson Planner):** Gợi ý giáo án theo khối lớp, tuần học và môn thể thao trên phân hệ Giáo viên.
- **AI-3 (Adaptive Training):** Tự động đề xuất tăng/giảm cường độ và bài tập bổ trợ dựa trên nhật ký thể lực, cho phép người dùng **Chấp nhận / Sửa / Từ chối / Lưu**.

---

## 4. Cấu trúc kho mã nguồn

```text
sportcoach/
├── README.md
├── db.json                            # Dữ liệu mẫu Mock API (70 bài 3D, 70 giáo án, 7 môn, users, scores, logs...)
├── index.html                         # Trang chủ toàn màn hình chủ đề Siêu xe & 7 sân thi đấu
├── docs/
│   ├── project-proposal.md            # Đề xuất đề tài (Ngữ cảnh, P1-P4, O1-O7, kiến trúc)
│   ├── screen-list.md                 # Bảng kiểm kê 27 màn hình, CRUD, đối chiếu tên file & Video OBS
│   ├── team-assignment.md             # Phân công SV1-SV2-SV3, trách nhiệm chéo, Trello & lịch sử PR
│   └── ai-usage-report.md             # Khai báo công cụ AI, prompt, phần tự sửa & kiểm chứng
├── design/
│   ├── figma-link.txt                 # Liên kết Figma/Canva thiết kế của nhóm
│   └── mockups/                       # Ảnh xuất wireframe & mockup desktop/responsive
├── assets/                            # Hình ảnh chủ đề các phân hệ (Supercar, F1, Bugatti)
├── css/
│   ├── style.css                      # Hệ thống design token, trang chủ, xác thực & trang lỗi
│   ├── responsive.css                 # Responsive đa kích thước (Desktop / Tablet / Mobile)
│   ├── student.css                    # Chủ đề Đấu trường Siêu xe (Học sinh & Khách 3D/Góp ý)
│   ├── teacher.css                    # Chủ đề Đường đua F1 (Giáo viên)
│   └── admin.css                      # Chủ đề Cockpit Bugatti (Quản trị viên)
├── js/
│   ├── api.js                         # Lớp Mock API quản lý localStorage & nạp db.json
│   ├── main.js                        # Shell điều hướng, phân quyền 403, thông báo, cài đặt
│   └── modules/
│       ├── auth.js                    # Đăng nhập, đăng ký, quên mật khẩu
│       ├── visitor.js                 # Trang chủ, 7 môn, xem 3D & góp ý cộng đồng
│       ├── motion-player.js           # Động cơ mô phỏng 3D Three.js & 70 bài học
│       ├── student.js                 # Nghiệp vụ Học sinh, quy trình 7 bước & báo cáo
│       ├── student-ai-engine.js       # Bộ máy AI-1/AI-3 (JSON theo quy tắc + API LLM tùy chọn)
│       ├── ai-pose-coach.js           # Gương AI Google MediaPipe Pose 33 điểm khớp
│       ├── teacher.js                 # Nghiệp vụ Giáo viên (Giáo án, 3D, Chấm điểm, Giải đấu)
│       └── admin.js                   # Nghiệp vụ Quản trị viên (Users, Phân công lớp, Sân bãi)
└── pages/                             # 26 tệp giao diện phân hệ & dùng chung (gồm 403.html, 404.html)
```

---

## 5. Hướng dẫn chạy & Kiểm thử

### Cách 1: Chạy bằng VS Code Live Server (Khuyến nghị)
1. Clone kho mã nguồn:
   ```bash
   git clone https://github.com/cybers-107/cse122-sportcoach-team32.git
   cd cse122-sportcoach-team32
   ```
2. Mở thư mục trong **VS Code** → chuột phải vào `index.html` → chọn **Open with Live Server**.
3. Hoặc dùng Python/Node HTTP server cục bộ:
   ```bash
   npx serve .
   ```

### Cách 2: Mở trực tiếp tệp tĩnh
- Mở trực tiếp `index.html` bằng Chrome/Edge (dữ liệu tự động khởi tạo trong `localStorage` qua `js/api.js` và `js/modules/motion-player.js`).  
  *Lưu ý: Tính năng Gương Camera AI cần chạy qua `http://localhost` (Live Server) hoặc `https://` để trình duyệt cấp quyền Webcam và tải mô hình MediaPipe Pose.*

### Cách 3: Dùng `db.json` với JSON Server (Tùy chọn)
```bash
npx json-server --watch db.json --port 3000
```

### Tài khoản đăng nhập kiểm thử (mật khẩu chung: `123`)

| Vai trò | Email đăng nhập | Mật khẩu | Trang đích sau đăng nhập |
| :--- | :--- | :---: | :--- |
| **Học sinh (SV1)** | `hs@sportcoach.vn` | `123` | `pages/student-dashboard.html` |
| **Giáo viên (SV2)** | `gv@sportcoach.vn` | `123` | `pages/teacher-dashboard.html` |
| **Quản trị viên (SV3)** | `admin@sportcoach.vn` | `123` | `pages/admin-dashboard.html` |

*(Nhập sai email/mật khẩu sẽ hiển thị thông báo: `"Không có tài khoản như vậy"`. Truy cập sai vai trò sẽ tự chuyển về `pages/403.html`.)*

---

## 6. Quy trình Git Flow của Nhóm

- **Nhánh chính:** `main` (bản phát hành ổn định) ← `dev` (tích hợp nhóm) ← `feature/*` / `docs/*` (từng tính năng).
- **Quy ước commit (Conventional Commits):** `feat:`, `fix:`, `style:`, `perf:`, `refactor:`, `docs:`.
- Mọi tính năng đều được tạo Pull Request vào `dev`, có thành viên cùng nhóm review & Approve trước khi merge.

---

## 7. Hồ sơ & Tài liệu đi kèm

- Đề xuất đề tài: [`docs/project-proposal.md`](docs/project-proposal.md)
- Bảng kiểm kê màn hình & đối chiếu tên tệp: [`docs/screen-list.md`](docs/screen-list.md)
- Phân công nhóm, Trello & lịch sử PR: [`docs/team-assignment.md`](docs/team-assignment.md)
- Khai báo sử dụng công cụ AI: [`docs/ai-usage-report.md`](docs/ai-usage-report.md)
- Bản thiết kế UI/UX & Mockup 9 trang trên Canva (đủ 8/8 Mục 19): [Xem trên Canva (`DAHey-jAssw`)](https://www.canva.com/d/F4QrVcGQTY4vr8Y) • [`design/figma-link.txt`](design/figma-link.txt) • [`design/mockups/README.md`](design/mockups/README.md)
