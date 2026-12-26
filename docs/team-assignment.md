# Phân công Nhóm 3 Sinh viên & Quản trị Dự án — SportCoach (Nhóm 32)

## 1. Thông tin thành viên & Trách nhiệm (Mục 15)

| Mã SV | Họ và tên | MSSV | Tài khoản GitHub | Email Git | Phân hệ phụ trách chính | Trách nhiệm chéo bắt buộc |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| **SV1** *(Nhóm trưởng)* | Nguyễn Viết Thạch | `2551271217` | `@cybers-107` | `thaproch10@gmail.com` | **Khách tham quan + Học sinh** (`index.html`, `login/register/forgot`, `403/404`, `visitor-*`, `student-*`, `motion-player.js`, `student-ai-engine.js`, `ai-pose-coach.js`, `db.json`) | Hệ thống thiết kế dùng chung, Responsive, Tối ưu 60 FPS & Tài liệu tổng hợp |
| **SV2** | Lê Thành Đạt | `2551271130` | `@Taddayy` | `lethanhdat2k777@gmail.com` | **Giáo viên** (`teacher-dashboard.html`, `teacher-lesson-plan.html`, `teacher-move-video.html`, `teacher-skill-grading.html`, `teacher-tournament.html`, `notifications.html`, `css/teacher.css`, `js/modules/teacher.js`) | JavaScript nghiệp vụ, Mock API, AI-2 gợi ý giáo án & Review Pull Request |
| **SV3** | Phạm Quang Phát | `2551271197` | `@quangphat24` | `phatcsdn141@gmail.com` | **Quản trị viên** (`admin-dashboard.html`, `admin-user-management.html`, `admin-class-assignment.html`, `admin-sport-config.html`, `settings.html`, `css/admin.css`, `js/modules/admin.js`) | Tích hợp bố cục đa phân hệ, Nhất quán toàn dự án & Kiểm thử phát hành |

---

## 2. Nguyên tắc lát cắt dọc (Vertical Slice) của mỗi thành viên
Mỗi sinh viên đều tự thực hiện trọn vẹn chuỗi từ đầu đến cuối cho phân hệ của mình:
> **Mockup Figma/Canva → HTML ngữ nghĩa → CSS riêng + Responsive → JavaScript + Mock API → Nhánh `feature/*` → Conventional Commit → Pull Request có Review → Merge `dev` → Video OBS giảng giải & chứng minh "làm lại được"**

---

## 3. Bảng công việc Kanban 5 cột (Trello / Notion — Mục 17)

- **Công cụ quản lý công việc:** Trello (Kanban 5 cột) — đồng bộ trực tiếp với nhánh Git & Pull Request của kho `cybers-107/cse122-sportcoach-team32`.
- **Đường dẫn Board công khai:** `[Dán link Board Trello công khai của nhóm tại đây khi tạo xong]`
- **Cấu trúc 5 cột chuẩn đề bài:** `TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`

### Trạng thái trực quan 5 cột Kanban hiện tại

| TỒN ĐỌNG | CẦN LÀM | ĐANG LÀM | CHỜ DUYỆT | HOÀN THÀNH |
| :--- | :--- | :--- | :--- | :--- |
| *(Không còn đầu việc tồn đọng)* | • `TASK-12`: Quay Video OBS giảng giải từng màn hình (SV1, SV2, SV3) | *(Không còn việc dang dở trước PR)* | • `TASK-10B` & `TASK-11`: PR hồ sơ `README.md`, `docs/*`, bản thiết kế Canva 9 trang (`design/*`) trên nhánh `docs/project-documentation` | • `TASK-01` → `TASK-10A` (PR `#1` → `#9` đã review & merge `dev`) |

### Bảng chi tiết toàn bộ đầu việc (Tasks ↔ Tệp ↔ Nhánh ↔ PR ↔ Video OBS)

| Mã Task | Đầu việc & Tệp chính | Phụ trách | Cột Kanban | Nhánh Git | Link Pull Request | Video OBS |
| :---: | :--- | :---: | :---: | :--- | :--- | :--- |
| `TASK-01` | Khởi tạo khung dự án, `db.json`, `api.js`, `main.js`, trang chủ & xác thực (`index`, `login`, `register`, `forgot-password`) | SV1 (Thạch) | Hoàn thành | `main` / `dev` | Khung gốc | `SV1-01..04` |
| `TASK-02` | Phân hệ Khách & Học sinh (bản MVP nền tảng) | SV1 (Thạch) | Hoàn thành | `feature/student-portal` | [PR #1](https://github.com/cybers-107/cse122-sportcoach-team32/pull/1) | `SV1-08..14` |
| `TASK-03` | Phân hệ Giáo viên (bản MVP nền tảng) | SV2 (Đạt) | Hoàn thành | `feature/teacher-portal` | [PR #2](https://github.com/cybers-107/cse122-sportcoach-team32/pull/2) | `SV2-01..06` |
| `TASK-04` | Phân hệ Quản trị viên (bản MVP nền tảng) | SV3 (Phát) | Hoàn thành | `feature/admin-portal` | [PR #3](https://github.com/cybers-107/cse122-sportcoach-team32/pull/3) | `SV3-01..05` |
| `TASK-05` | Kiểm thử tích hợp & phát hành phiên bản MVP v1.0 lên `main` | SV1 (Thạch) | Hoàn thành | `dev` → `main` | [PR #4](https://github.com/cybers-107/cse122-sportcoach-team32/pull/4) | — |
| `TASK-06` | Nâng cấp 70 bài 3D (10 bài × 7 môn), 70 giáo án tuần & HUD Siêu xe Học sinh (`motion-player.js`, `student.css`, `student-notifications/settings`) | SV1 (Thạch) | Hoàn thành | `feature/student-arena-70-lessons` | [PR #5](https://github.com/cybers-107/cse122-sportcoach-team32/pull/5) | `SV1-11`, `SV1-12` |
| `TASK-07` | Quy trình 7 bước, AI chấm Doc & nhật ký (`student-ai-engine.js`), Gương MediaPipe 33 khớp (`ai-pose-coach.js`), giao diện đăng nhập tối & tối ưu 60 FPS | SV1 (Thạch) | Hoàn thành | `feature/student-workflow-ai-report` | [PR #6](https://github.com/cybers-107/cse122-sportcoach-team32/pull/6) | `SV1-12..14` |
| `TASK-08` | Nâng cấp phân hệ Giáo viên (F1 HUD `teacher.css`, lộ trình 70 giáo án 10 tuần, AI-2, bảng chiến thuật SVG, từ chối chấm điểm, nhánh giải đấu) | SV2 (Đạt) | Hoàn thành | `feature/teacher-portal-upgrade` | [PR #7](https://github.com/cybers-107/cse122-sportcoach-team32/pull/7) | `SV2-01..05` |
| `TASK-09` | Nâng cấp phân hệ Quản trị viên (Bugatti Cockpit `admin.css`, `admin-class-assignment.html`, vô hiệu hóa/lưu trữ tài khoản, xem sân 3D 7 môn) | SV3 (Phát) | Hoàn thành | `feature/admin-portal-upgrade` | [PR #8](https://github.com/cybers-107/cse122-sportcoach-team32/pull/8) | `SV3-01..04` |
| `TASK-10A` | Bổ sung màn hình dùng chung `403.html`, `404.html`, trang góp ý `visitor-sport-feedback.html`, đồng bộ 70 bài vào `db.json` & `docs/screen-list.md` | SV1 (Thạch) | Hoàn thành | `feature/shared-pages-feedback-db` | [PR #9](https://github.com/cybers-107/cse122-sportcoach-team32/pull/9) | `SV1-06`, `SV1-07`, `SV1-10` |
| `TASK-10B` | Hoàn thiện bộ tài liệu `README.md`, `docs/*`, `design/*` & phát hành bản hoàn chỉnh từ `dev` → `main` | SV1 + SV2 + SV3 | Chờ duyệt | `docs/project-documentation` | Tạo sau khi duyệt | Toàn nhóm |
| `TASK-11` | Hoàn thiện bộ thiết kế UI/UX & Mockup 9 trang trên Canva ([Xem bản Canva](https://www.canva.com/d/F4QrVcGQTY4vr8Y)) kèm 9 Artboard + 22 ảnh thật trong `design/mockups/` | SV1 + SV2 + SV3 | Chờ duyệt | `docs/project-documentation` | Đẩy cùng PR tài liệu | Dùng trong OBS |
| `TASK-12` | Quay Video OBS giảng giải từng màn hình (đủ 7 tiêu chí Mục 18) & gắn link Drive vào `docs/screen-list.md` | SV1 + SV2 + SV3 | Cần làm | `docs/project-documentation` | Cập nhật link OBS | `SV1/SV2/SV3-*` |

---

## 4. Quy ước quản lý nhánh Git & Chống xung đột
1. **Tách riêng CSS & JS theo phân hệ:** SV1 dùng `css/student.css` + `js/modules/student*.js`; SV2 dùng `css/teacher.css` + `js/modules/teacher.js`; SV3 dùng `css/admin.css` + `js/modules/admin.js`.
2. **Tệp dùng chung (`db.json`, `js/api.js`, `js/main.js`, `css/style.css`, `pages/profile.html`):** Chỉ chỉnh sửa khi có thống nhất giữa 3 thành viên và luôn `git pull origin dev` trước khi mở PR.
3. **Review chéo:** Mọi PR vào `dev` đều cần tối thiểu 1 thành viên khác kiểm tra `Files changed`, kiểm tra không xung đột và bấm **Approve** trước khi merge.

---

## 5. Checklist Video OBS Giảng giải (Mục 18 — 30% điểm)
Mỗi video bắt buộc đủ 7 yếu tố:
- [ ] Có khuôn mặt + giọng nói rõ ràng của sinh viên phụ trách.
- [ ] Mở bản mockup Figma/Canva giải thích lý do bố cục.
- [ ] Mở đúng tệp HTML / CSS / JS trong IDE.
- [ ] Giải thích cấu trúc giao diện, luồng dữ liệu `SportAPI` và nghiệp vụ chính.
- [ ] Thực hiện trực tiếp 1 chỉnh sửa nhỏ tại chỗ (đổi style / thêm bộ lọc / thêm validation) rồi chạy lại kiểm chứng.
- [ ] Commit thay đổi lên nhánh GitHub theo chuẩn Conventional Commit.
- [ ] Chứng minh khả năng tự làm lại thao tác khi được hỏi.

**Thư mục lưu trữ Video OBS của nhóm:** `[Dán link Google Drive / OneDrive chứa các file SV1-*.mp4, SV2-*.mp4, SV3-*.mp4 tại đây]`
