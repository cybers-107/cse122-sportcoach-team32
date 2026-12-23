# Danh sách Màn hình — SportCoach (Nhóm 32 — CSE122)

Tài liệu thống nhất toàn bộ danh sách màn hình thực tế trong mã nguồn website **SportCoach — Hỗ trợ Giáo dục Thể chất THPT (7 môn • 70 bài 3D • 70 giáo án tuần)**, phân công theo 3 thành viên và bảng đối chiếu với tên màn hình tham chiếu trong đề bài.

## 1. Bảng đối chiếu tên tệp thực tế so với tên tham chiếu trong đề bài

Để đảm bảo toàn bộ đường dẫn liên kết giữa 3 phân hệ (Học sinh – Giáo viên – Quản trị) hoạt động ổn định và không gây xung đột nhánh Git, nhóm giữ nguyên các tên tệp ngắn gọn đã triển khai từ khung gốc và ánh xạ đối chiếu như sau:

| Tên tệp thực tế trong mã nguồn | Tên tham chiếu trong đề bài | Phân hệ |
| :--- | :--- | :--- |
| `pages/student-lesson.html` | `student-lesson-view.html` | Học sinh (SV1) |
| `pages/visitor-sports.html` | `visitor-sport-overview.html` | Khách tham quan (SV1) |
| `pages/visitor-moves.html` | `visitor-clip-preview.html` | Khách tham quan (SV1) |

## 2. Danh sách đầy đủ các màn hình theo nhóm chức năng

### A. Màn hình dùng chung & Xác thực (Nhóm trưởng SV1 chủ trì khung lõi)

| STT | Tệp màn hình | Chức năng chính | Phụ trách |
| :---: | :--- | :--- | :---: |
| 1 | `index.html` | Trang chủ giới thiệu SportCoach, 7 môn GDTC, 3 vai trò và bản đồ sân SVG tương tác | SV1 |
| 2 | `pages/login.html` | Đăng nhập hệ thống bằng Email & Mật khẩu (3 vai trò: Học sinh, Giáo viên, Quản trị viên) | SV1 |
| 3 | `pages/register.html` | Đăng ký tài khoản Học sinh THPT mới | SV1 |
| 4 | `pages/forgot-password.html` | Đặt lại mật khẩu tài khoản theo email đã đăng ký | SV1 |
| 5 | `pages/profile.html` | Hồ sơ cá nhân & đổi mật khẩu dùng chung 3 vai trò | Dùng chung |
| 6 | `pages/notifications.html` | Trung tâm thông báo lịch thi đấu & thông báo hệ thống | SV2 / Dùng chung |
| 7 | `pages/settings.html` | Cài đặt giao diện, cỡ chữ, hiệu ứng thời tiết 4 mùa & đặt lại dữ liệu mẫu | SV3 / Dùng chung |
| 8 | `pages/403.html` | Trang báo lỗi không đủ quyền truy cập (`requireAuth` tự chuyển khi truy cập sai vai trò) | SV1 (Dùng chung) |
| 9 | `pages/404.html` | Trang báo lỗi không tìm thấy đường dẫn & điều hướng nhanh về hệ thống | SV1 (Dùng chung) |

### B. Phân hệ Khách tham quan (SV1 — `cybers-107`)

| STT | Tệp màn hình | Chức năng chính |
| :---: | :--- | :--- |
| 10 | `pages/visitor-sports.html` | Tổng quan 7 môn GDTC THPT, định mức 2 tiết/tuần, dụng cụ và sơ đồ sân bãi SVG |
| 11 | `pages/visitor-moves.html` | Xem trước sân khấu mô phỏng động tác 3D Three.js (70 bài, xoay 360°, tua chậm, 3 pha) |
| 12 | `pages/visitor-sport-feedback.html` | Xem điểm hài lòng theo 7 môn và gửi đánh giá / góp ý công khai (`sportcoach_sport_feedbacks`) |

### C. Phân hệ Học sinh (SV1 — `cybers-107`)

| STT | Tệp màn hình | Chức năng chính |
| :---: | :--- | :--- |
| 13 | `pages/student-dashboard.html` | Tổng quan học tập, thanh tiến trình 7 bước, KPI phong độ và danh sách 7 môn |
| 14 | `pages/student-lesson.html` | Học 70 bài mô phỏng 3D, Doc động tác, Gương AI MediaPipe 33 khớp, chấm điểm & Human-in-the-Loop gửi GV duyệt |
| 15 | `pages/student-progress.html` | Biểu đồ tiến độ 7 môn, lịch sử phiếu chấm điểm (Chờ GV duyệt / GV đã duyệt) & xuất/in báo cáo |
| 16 | `pages/student-training-log.html` | Nhật ký tự tập (quãng chạy, số vòng, thời gian, tốc độ m/s) & AI phân tích so chuẩn khối 10–12 |
| 17 | `pages/student-notifications.html` | Trang thông báo giao diện Đấu trường Siêu xe riêng cho phân hệ Học sinh |
| 18 | `pages/student-settings.html` | Cài đặt riêng cho Học sinh kèm cấu hình AI (JSON giả lập JS / API LLM nâng cao) |

### D. Phân hệ Giáo viên (SV2 — `Taddayy`)

| STT | Tệp màn hình | Chức năng chính |
| :---: | :--- | :--- |
| 19 | `pages/teacher-dashboard.html` | Tổng quan giảng dạy, thống kê học sinh, phiếu chờ chấm, giáo án và giải đấu |
| 20 | `pages/teacher-lesson-plan.html` | Quản lý 70 giáo án tuần (2 tiết / tuần), lộ trình 10 tuần và bảng chiến thuật SVG |
| 21 | `pages/teacher-move-video.html` | Quản lý bài mô phỏng 3D (chỉnh sửa 3 pha kỹ thuật, góc khớp, lỗi thường gặp) |
| 22 | `pages/teacher-skill-grading.html` | Duyệt & chấm điểm thực hành thang 10 theo tiêu chí, nhận xét hoặc trả lại sửa |
| 23 | `pages/teacher-tournament.html` | Quản lý giải đấu thể thao trường, nhánh loại trực tiếp, bảng xếp hạng & phát thông báo |

### E. Phân hệ Quản trị viên (SV3 — `quangphat24`)

| STT | Tệp màn hình | Chức năng chính |
| :---: | :--- | :--- |
| 24 | `pages/admin-dashboard.html` | Tổng quan toàn trường, thống kê tài khoản theo khối lớp, thiết bị sân bãi & kỹ xảo 4 mùa |
| 25 | `pages/admin-user-management.html` | Quản lý tài khoản Học sinh / Giáo viên / Quản trị viên, phân khối lớp & truy cập kiểm thử |
| 26 | `pages/admin-sport-config.html` | Cấu hình 7 môn (2 tiết / tuần) & thiết kế tọa độ dụng cụ trên bản đồ sân bãi SVG |
| 27 | `pages/admin-class-assignment.html` | Phân công lớp giảng dạy & khối lớp (đang phát triển trên nhánh `feature/admin-portal-upgrade`) |

## 3. Kho dữ liệu dùng chung (`db.json` & `localStorage`)

Tệp `db.json` đã được đồng bộ đầy đủ với dữ liệu khởi tạo của hệ thống:
- `users`: 7 tài khoản mẫu (gồm 3 vai trò chính `hs@sportcoach.vn`, `gv@sportcoach.vn`, `admin@sportcoach.vn`, mật khẩu `123`)
- `sports`: 7 môn GDTC THPT kèm sơ đồ sân bãi SVG và dụng cụ
- `lessons`: **70 bài học mô phỏng 3D** (10 bài × 7 môn)
- `lessonPlans`: **70 giáo án tuần chuẩn 2 tiết / tuần** (10 tuần × 7 môn)
- `practiceScores`, `trainingLogs`, `tournaments`, `notifications`, `sportFeedbacks`
