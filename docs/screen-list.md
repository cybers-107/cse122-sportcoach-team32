# Bảng Kiểm kê Màn hình — SportCoach (Nhóm 32 — CSE122)

Tài liệu kiểm kê đầy đủ toàn bộ **27 màn hình thực tế** trong mã nguồn **SportCoach**, bao gồm vai trò, mục tiêu nghiệp vụ, CRUD, trạng thái giao diện bao phủ, người phụ trách, quy ước đối chiếu tên tệp so với đề bài và danh mục **Video OBS giảng giải** theo Mục 08 & Mục 18.

---

## 1. Bảng đối chiếu tên tệp thực tế so với tên tham chiếu trong đề bài

Để giữ nguyên sự ổn định của toàn bộ hệ thống điều hướng đã tích hợp xuyên suốt 3 phân hệ (SV1 – SV2 – SV3) và tránh xung đột nhánh Git, nhóm thống nhất giữ nguyên 3 tên tệp ngắn gọn dưới đây và ánh xạ đối chiếu rõ ràng với bảng Mục 08 của đề bài:

| Tên tệp thực tế trong repo | Tên tham chiếu trong `BAITAPLON.docx` | Phân hệ | Người phụ trách |
| :--- | :--- | :--- | :---: |
| `pages/student-lesson.html` | `student-lesson-view.html` | Học sinh | SV1 (`@cybers-107`) |
| `pages/visitor-sports.html` | `visitor-sport-overview.html` | Khách tham quan | SV1 (`@cybers-107`) |
| `pages/visitor-moves.html` | `visitor-clip-preview.html` | Khách tham quan | SV1 (`@cybers-107`) |

---

## 2. Bảng kiểm kê chi tiết 27 màn hình

### A. Màn hình dùng chung & Xác thực (9 màn hình)

| STT | Tệp màn hình | Màn hình & Mục tiêu nghiệp vụ | CRUD | Trạng thái bao phủ | Phụ trách | Video OBS minh chứng |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 1 | `index.html` | Trang chủ: giới thiệu SportCoach, 7 môn GDTC, 3 vai trò, sơ đồ sân SVG tương tác | R | Tải / Tương tác sân / Responsive | SV1 | `SV1-01-index.mp4` `[Chờ gắn link]` |
| 2 | `pages/login.html` | Đăng nhập Email & Mật khẩu cho 3 vai trò (bắt buộc nhập đúng tài khoản) | R | Validation / Lỗi sai tài khoản / Thành công | SV1 | `SV1-02-login.mp4` `[Chờ gắn link]` |
| 3 | `pages/register.html` | Đăng ký tài khoản Học sinh THPT mới theo khối/lớp | C | Validation / Trùng email / Thành công | SV1 | `SV1-03-register.mp4` `[Chờ gắn link]` |
| 4 | `pages/forgot-password.html` | Khôi phục & cập nhật mật khẩu theo email đã đăng ký | U | Lỗi không tồn tại / Validation / Thành công | SV1 | `SV1-04-forgot-password.mp4` `[Chờ gắn link]` |
| 5 | `pages/profile.html` | Hồ sơ cá nhân, đổi tên/lớp (tự đồng bộ sang bảng điểm GV) & đổi mật khẩu | R / U | Validation / Thành công / Lỗi mật khẩu | Dùng chung (SV1/SV2/SV3) | `SV1-05-profile.mp4` `[Chờ gắn link]` |
| 6 | `pages/notifications.html` | Trung tâm thông báo giải đấu & hệ thống (tìm kiếm, lọc, đánh dấu đã đọc) | R / U / D | Rỗng / Chưa đọc / Đã đọc | SV2 / Dùng chung | `SV2-06-notifications.mp4` `[Chờ gắn link]` |
| 7 | `pages/settings.html` | Cài đặt cỡ chữ, thông báo, hiệu ứng thời tiết 4 mùa & đặt lại dữ liệu mẫu | R / U | Đã lưu / Đặt lại dữ liệu | SV3 / Dùng chung | `SV3-05-settings.mp4` `[Chờ gắn link]` |
| 8 | `pages/403.html` | Báo lỗi không đủ quyền truy cập (`requireAuth` tự điều hướng khi sai vai trò) | R | Lỗi phân quyền / Điều hướng quay về phân hệ | SV1 | `SV1-06-403.mp4` `[Chờ gắn link]` |
| 9 | `pages/404.html` | Báo lỗi không tìm thấy trang & liên kết quay về các phân khu chính | R | Lỗi đường dẫn / Điều hướng nhanh | SV1 | `SV1-07-404.mp4` `[Chờ gắn link]` |

### B. Phân hệ Khách tham quan (3 màn hình — SV1 `@cybers-107`)

| STT | Tệp màn hình | Màn hình & Mục tiêu nghiệp vụ | CRUD | Trạng thái bao phủ | Phụ trách | Video OBS minh chứng |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 10 | `pages/visitor-sports.html` | Tổng quan 7 môn GDTC (2 tiết/tuần), tìm kiếm, dụng cụ & sơ đồ sân SVG | R | Tải / Rỗng khi lọc / Chọn sân tương tác | SV1 | `SV1-08-visitor-sports.mp4` `[Chờ gắn link]` |
| 11 | `pages/visitor-moves.html` | Xem trước sân khấu mô phỏng 3D Three.js (70 bài, 3 pha, tua chậm, góc khớp) | R | Tải 3D / Fallback không WebGL / Chuyển pha | SV1 | `SV1-09-visitor-moves.mp4` `[Chờ gắn link]` |
| 12 | `pages/visitor-sport-feedback.html` | Xem điểm hài lòng 7 môn, lọc sao/từ khóa, bình chọn Hữu ích & gửi góp ý mới | C / R / U | Rỗng / Validation / Thành công | SV1 | `SV1-10-visitor-sport-feedback.mp4` `[Chờ gắn link]` |

### C. Phân hệ Học sinh (6 màn hình — SV1 `@cybers-107`)

| STT | Tệp màn hình | Màn hình & Mục tiêu nghiệp vụ | CRUD | Trạng thái bao phủ | Phụ trách | Video OBS minh chứng |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 13 | `pages/student-dashboard.html` | Tổng quan học tập, thanh tiến trình 7 bước, KPI phong độ, 7 môn & thông báo mới | R | Tải / Rỗng / Trạng thái từng bước 1–7 | SV1 | `SV1-11-student-dashboard.mp4` `[Chờ gắn link]` |
| 14 | `pages/student-lesson.html` | Học 70 bài 3D, Doc 3 pha, Gương AI MediaPipe 33 khớp, AI chấm Doc (Accept/Edit/Reject), gửi GV duyệt | C / R | Đang tải AI / Lỗi khung hình / Chờ duyệt / Đã duyệt / Demo offline | SV1 | `SV1-12-student-lesson.mp4` `[Chờ gắn link]` |
| 15 | `pages/student-progress.html` | Biểu đồ Canvas tiến độ 7 môn, bảng phiếu tập (Chờ GV duyệt / GV đã duyệt), AI tổng hợp & xuất/in báo cáo | R | Rỗng / Lọc trạng thái / Xuất `.txt` & In | SV1 | `SV1-13-student-progress.mp4` `[Chờ gắn link]` |
| 16 | `pages/student-training-log.html` | Ghi nhật ký tự tập (quãng chạy, số vòng, thời gian, tự tính tốc độ m/s) & AI so chuẩn Khối 10–12 | C / R / U / D | Rỗng / Validation / Đạt chuẩn – Chưa đạt / Human-in-the-Loop | SV1 | `SV1-14-student-training-log.mp4` `[Chờ gắn link]` |
| 17 | `pages/student-notifications.html` | Thông báo đồng bộ giao diện tối Đấu trường Siêu xe riêng cho Học sinh | R / U / D | Rỗng / Chưa đọc / Đã đọc | SV1 | *(Gộp cùng `SV1-11` hoặc tách video riêng)* |
| 18 | `pages/student-settings.html` | Cài đặt riêng Học sinh: cỡ chữ, VFX mùa, cấu hình AI (JSON giả lập JS / API LLM) | R / U | Đã lưu / Đặt lại mặc định / Lỗi cấu hình | SV1 | *(Gộp cùng `SV1-14` hoặc tách video riêng)* |

### D. Phân hệ Giáo viên (5 màn hình — SV2 `@Taddayy`)

| STT | Tệp màn hình | Màn hình & Mục tiêu nghiệp vụ | CRUD | Trạng thái bao phủ | Phụ trách | Video OBS minh chứng |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 19 | `pages/teacher-dashboard.html` | Tổng quan giảng dạy F1 HUD: sĩ số, phiếu chờ chấm, giáo án, giải đấu & đường đua 7 môn | R | Tải / Rỗng / Chờ chấm / Đã chấm | SV2 | `SV2-01-teacher-dashboard.mp4` `[Chờ gắn link]` |
| 20 | `pages/teacher-lesson-plan.html` | Soạn & quản lý 70 giáo án tuần (lộ trình 10 tuần), AI-2 gợi ý giáo án & bảng chiến thuật SVG | C / R / U / D | Rỗng / Lưu trữ / Đã hủy / Validation | SV2 | `SV2-02-teacher-lesson-plan.mp4` `[Chờ gắn link]` |
| 21 | `pages/teacher-move-video.html` | Quản lý bài mô phỏng 3D theo môn, chỉnh sửa 3 pha kỹ thuật, góc khớp & lỗi sai | C / R / U / D | Rỗng / Vô hiệu hóa / Validation / Đồng bộ 3D | SV2 | `SV2-03-teacher-move-video.mp4` `[Chờ gắn link]` |
| 22 | `pages/teacher-skill-grading.html` | Chấm điểm thực hành theo tiêu chí thang 10, nhận xét hoặc Trả lại yêu cầu tập lại | R / U | Đang chờ / Bị từ chối / Hoàn thành / Lọc & Tìm kiếm | SV2 | `SV2-04-teacher-skill-grading.mp4` `[Chờ gắn link]` |
| 23 | `pages/teacher-tournament.html` | Tổ chức giải đấu trường, nhánh loại trực tiếp đồng bộ bảng xếp hạng & đăng thông báo | C / R / U / D | Sắp diễn ra / Đang thi đấu / Đã hoàn thành | SV2 | `SV2-05-teacher-tournament.mp4` `[Chờ gắn link]` |

### E. Phân hệ Quản trị viên (4 màn hình — SV3 `@quangphat24`)

| STT | Tệp màn hình | Màn hình & Mục tiêu nghiệp vụ | CRUD | Trạng thái bao phủ | Phụ trách | Video OBS minh chứng |
| :---: | :--- | :--- | :---: | :--- | :---: | :--- |
| 24 | `pages/admin-dashboard.html` | Tổng quan toàn trường Bugatti Cockpit: KPI người dùng, thống kê khối 10–12, biểu đồ thiết bị Canvas & kỹ xảo 4 mùa | R | Tải / Thống kê theo khối / Biểu đồ Canvas | SV3 | `SV3-01-admin-dashboard.mp4` `[Chờ gắn link]` |
| 25 | `pages/admin-user-management.html` | Quản lý tài khoản 3 vai trò, gán khối lớp, truy cập kiểm thử, vô hiệu hóa & lưu trữ tài khoản | C / R / U / D | Hoạt động / Vô hiệu hóa / Lưu trữ / Validation trùng email | SV3 | `SV3-02-admin-user-management.mp4` `[Chờ gắn link]` |
| 26 | `pages/admin-class-assignment.html` | Phân công giáo viên phụ trách khối lớp bằng thẻ lớp (class chips) & ma trận bao phủ lớp học | C / R / U | Rỗng / Đã phân công / Chưa phủ lớp | SV3 | `SV3-03-admin-class-assignment.mp4` `[Chờ gắn link]` |
| 27 | `pages/admin-sport-config.html` | Cấu hình 7 môn (2 tiết/tuần), kéo/đặt tọa độ dụng cụ trên bản đồ sân SVG & xem sân 3D 7 môn | C / R / U / D | Hoạt động / Vô hiệu hóa / Validation / Đồng bộ sân | SV3 | `SV3-04-admin-sport-config.mp4` `[Chờ gắn link]` |

---

## 3. Bao phủ trạng thái UI & Dữ liệu Mock API
- **Trạng thái bắt buộc đã triển khai:** Đang tải (3D/MediaPipe), Rỗng (empty state khi chưa có dữ liệu/lọc không khớp), Thành công (toast & badge), Lỗi (validation biểu mẫu, sai tài khoản, lỗi khung hình camera, trang 403/404), Vô hiệu hóa (tài khoản/môn học), Đang chờ (chờ GV duyệt), Bị từ chối (trả lại sửa ở chấm điểm), Hoàn thành (GV đã duyệt), Lưu trữ / Đã hủy (giáo án & tài khoản).
- **Dữ liệu `db.json`:** Đã đồng bộ đủ **70 bài học 3D** (10 bài × 7 môn), **70 giáo án tuần** (10 tuần × 7 môn), `users`, `sports`, `practiceScores`, `trainingLogs`, `tournaments`, `notifications`, `sportFeedbacks`.
