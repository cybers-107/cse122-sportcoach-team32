# Đề xuất Đề tài — SportCoach (Nhóm 32 — CSE122)

## 1. Thông tin chung
- **Học phần:** Phát triển Ứng dụng Web Cơ bản (`CSE122`)
- **Tên đề tài:** **SportCoach** — Website hỗ trợ giảng dạy và học tập môn Giáo dục Thể chất THPT
- **Lĩnh vực (Mục 01):** Giáo dục phổ thông / Giảng dạy Giáo dục thể chất (thể dục thể thao, rèn luyện thể lực)
- **Quy mô nhóm:** 3 sinh viên — SV1: Nguyễn Viết Thạch (`2551271217`, `@cybers-107`), SV2: Lê Thành Đạt (`2551271130`, `@Taddayy`), SV3: Phạm Quang Phát (`2551271197`, `@quangphat24`)
- **Công nghệ cốt lõi:** HTML5 ngữ nghĩa, CSS3 Responsive, Vanilla JavaScript (DOM/Event/Canvas), Three.js r128 (3D WebGL), Google MediaPipe Pose (33 điểm khớp), Mock API (`db.json` + `localStorage`)

---

## 2. Ngữ cảnh & Phát biểu vấn đề (Mục 03 – 04)

Giáo dục Thể chất (GDTC) là môn học bắt buộc ở bậc THPT (định mức 2 tiết / tuần), nhưng thời lượng thực hành trên sân trường còn hạn chế. Tài liệu kỹ thuật, giáo án và sơ đồ sân bãi thường nằm rải rác trên giấy, khiến cả giáo viên và học sinh gặp 4 vấn đề cốt lõi:

- **P1:** Học sinh thiếu kênh trực quan để ôn lại chính xác động tác kỹ thuật của 7 môn (Cầu lông, Bóng đá cơ bản, Bóng rổ, Bóng chuyền, Điền kinh, Đá cầu, Thể dục nhịp điệu) giữa các buổi lên lớp.
- **P2:** Giáo án tuần, video/hướng dẫn động tác và sơ đồ bố trí sân bãi nằm rời rạc ở nhiều tệp, khó cập nhật thống nhất theo từng khối lớp (Khối 10, 11, 12) và từng tuần học.
- **P3:** Giáo viên chấm điểm thực hành chủ yếu bằng quan sát trực tiếp, khó lưu vết nhận xét chi tiết, khó trả lại yêu cầu sửa và khó theo dõi diễn tiến kỹ thuật khách quan của từng học sinh.
- **P4:** Học sinh chưa có công cụ nhật ký luyện tập để tự ghi nhận chỉ số thể lực (quãng chạy, số vòng, thời gian, tốc độ) và chưa nhận được gợi ý điều chỉnh phù hợp theo chuẩn khối lớp.

---

## 3. Mục tiêu đề tài (Mục 05)

- **O1:** Chuyển hóa trọn vẹn bài toán dạy – học GDTC THPT thành ứng dụng Web Frontend có hành trình người dùng khép kín qua 7 bước.
- **O2:** Xây dựng đầy đủ 4 vai trò (Khách, Học sinh, Giáo viên, Quản trị viên) cùng 9 màn hình dùng chung, tổng cộng **27 màn hình** (vượt xa ngưỡng tối thiểu 3 màn hình/vai trò).
- **O3:** Hiện thực đầy đủ CRUD & vòng đời trạng thái nghiệp vụ (Tạo / Đọc / Sửa / Xóa – Lưu trữ – Vô hiệu hóa – Chờ duyệt – Bị từ chối – Hoàn thành) cho giáo án, bài 3D, nhật ký tự tập, chấm điểm thực hành, giải đấu, tài khoản và môn học.
- **O4:** Ứng dụng JavaScript/DOM chuyên sâu cho sân khấu mô phỏng 3D xoay 360°, biểu đồ tiến độ vẽ bằng Canvas 2D, đồng hồ bấm giờ tập luyện, bộ đếm hiệp và kiểm tra hợp lệ toàn bộ biểu mẫu.
- **O5:** Tổ chức tầng dữ liệu dùng chung qua Mock API (`window.SportAPI`, tệp `db.json` đồng bộ 70 bài học 3D + 70 giáo án tuần và lưu trữ phiên làm việc trên `localStorage`).
- **O6:** Triển khai **4 cách truyền đạt kiến thức trực quan** (Mục 11) kết hợp bộ tính năng **AI tùy chọn nâng cao** (Mục 12: AI-1, AI-2, AI-3 & Gương MediaPipe Pose 33 điểm khớp) có đầy đủ vòng kiểm soát người dùng (Human-in-the-Loop).
- **O7:** Vận hành làm việc nhóm chuẩn Git Flow (`main` / `dev` / `feature/*`), Conventional Commits, Pull Request có review giữa các thành viên, kết hợp bảng công việc Trello/Notion và video OBS giảng giải từng màn hình.

---

## 4. Các vai trò & Hành trình người dùng 7 bước (Mục 06 – 07)

### Vai trò hệ thống
1. **Khách tham quan:** Xem trang chủ, danh mục 7 môn GDTC cùng sơ đồ sân SVG, trải nghiệm trước sân khấu 3D (70 bài) và xem/gửi đánh giá góp ý môn học.
2. **Học sinh (SV1):** Học 70 bài 3D kèm Doc kỹ thuật 3 pha, tự tập cùng Gương Camera AI MediaPipe 33 khớp, ghi nhật ký thể lực (quãng chạy, số vòng, thời gian, tốc độ), nhận phân tích AI so chuẩn khối lớp, gửi phiếu tập cho Giáo viên duyệt và theo dõi biểu đồ Canvas / xuất báo cáo.
3. **Giáo viên (SV2):** Soạn & quản lý 70 giáo án tuần (2 tiết/tuần) kèm bảng chiến thuật SVG & AI-2 gợi ý giáo án, quản lý bài mô phỏng 3D 3 pha, duyệt chấm điểm thực hành thang 10 (hoặc trả lại sửa), tổ chức giải đấu trường (nhánh đấu loại trực tiếp đồng bộ bảng xếp hạng) và phát thông báo.
4. **Quản trị viên (SV3):** Quản lý tài khoản 3 vai trò (tạo/sửa/vô hiệu hóa/lưu trữ/truy cập kiểm thử), phân công lớp giảng dạy theo khối 10–12, cấu hình 7 môn thể thao cùng tọa độ thiết bị trên bản đồ sân SVG/3D và theo dõi thống kê toàn trường.

### Hành trình người dùng tổng quát (7 bước)
```text
1. Khám phá / Đăng nhập (index.html -> login.html)
   ↓
2. Thực hiện nghiệp vụ chính theo vai trò (Học 3D / Ghi nhật ký / Soạn giáo án / Chấm điểm / Quản trị)
   ↓
3. Xem trạng thái / dữ liệu / phản hồi (Tiến độ thể lực Canvas, Điểm kỹ thuật, Trạng thái phiếu tập)
   ↓
4. (Tùy chọn) AI hỗ trợ phân tích, gợi ý hoặc chấm động tác (AI-1 / AI-2 / AI-3 / MediaPipe 33 khớp)
   ↓
5. Người dùng kiểm soát (Human-in-the-Loop): Chấp nhận / Sửa đề xuất / Từ chối / Lưu
   ↓
6. Vai trò vận hành duyệt / xử lý (Giáo viên duyệt chấm điểm / trả lại sửa; Quản trị viên cấu hình)
   ↓
7. Bảng điều khiển / Báo cáo / Hoàn tất (Dashboard, Xuất báo cáo .txt / In ấn)
```

---

## 5. Kiến trúc dữ liệu & Ma trận thực thể CRUD (Mục 10 & 13)

Toàn bộ 3 phân hệ liên kết dữ liệu xuyên suốt thông qua `window.SportAPI` (`js/api.js`), dùng chung tệp `db.json` và 9 khóa `localStorage`:

| Thực thể | Khóa lưu trữ / `db.json` | C | R | U | D / Lưu trữ | Vai trò thao tác chính |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Users** | `sportcoach_users` / `users` | ✓ | ✓ | ✓ | Vô hiệu hóa / Lưu trữ / Xóa | SV3 (Admin), SV1 (Đăng ký/Hồ sơ) |
| **Sports & Courts** | `sportcoach_sports` / `sports` | ✓ | ✓ | ✓ | Vô hiệu hóa / Xóa | SV3 (Cấu hình), SV1 & SV2 (Đọc) |
| **3D Lessons (Moves)** | `sportcoach_lessons` / `lessons` (70 bản ghi) | ✓ | ✓ | ✓ | Vô hiệu hóa / Xóa | SV2 (Quản lý), SV1 (Học 3D) |
| **Weekly Lesson Plans** | `sportcoach_lesson_plans` / `lessonPlans` (70 bản ghi) | ✓ | ✓ | ✓ | Lưu trữ / Đã hủy / Xóa | SV2 (Soạn & AI-2), SV1 (Xem lộ trình) |
| **Practice / Skill Scores** | `sportcoach_practice_scores` / `practiceScores` | ✓ | ✓ | ✓ | Trạng thái: Chờ duyệt / Từ chối / Đã chấm | SV1 (Gửi bài), SV2 (Chấm & Phản hồi) |
| **Training Logs** | `sportcoach_training_logs` / `trainingLogs` | ✓ | ✓ | ✓ | Xóa | SV1 (Ghi & AI phân tích) |
| **Tournaments** | `sportcoach_tournaments` / `tournaments` | ✓ | ✓ | ✓ | Xóa | SV2 (Tổ chức & Phát thông báo) |
| **Notifications** | `sportcoach_notifications` / `notifications` | ✓ | ✓ | ✓ | Đánh dấu đã đọc / Xóa | SV2, SV3 (Phát), SV1 (Nhận) |
| **Sport Feedbacks** | `sportcoach_sport_feedbacks` / `sportFeedbacks` | ✓ | ✓ | ✓ | Bình chọn Hữu ích | Khách & SV1 (Đánh giá 7 môn) |

---

## 6. Điểm nhấn Truyền đạt Kiến thức Trực quan & AI Nâng cao (Mục 11 – 12)

1. **Video mô phỏng 3D điều khiển từng bước:** Sân khấu Three.js có 70 động tác riêng biệt cho 7 môn, tua chậm `0.25x / 0.5x`, xoay 360°, hiển thị góc khớp (°) và chia 3 pha chuẩn.
2. **Sơ đồ sân tập SVG tương tác:** Bản đồ đúng tỷ lệ từng môn kèm đánh số thiết bị, chú thích vị trí và cho phép Admin bấm trực tiếp lên sân để gán tọa độ.
3. **Biểu đồ tiến độ thể lực Canvas 2D:** Tự vẽ bằng HTML5 Canvas không phụ thuộc thư viện nặng, phản ánh trực tiếp điểm 7 môn và số lượng thiết bị sân bãi.
4. **Đồng hồ bấm giờ & Nhật ký phản hồi nhanh:** Đo thời gian tập luyện thực tế, tự động tính tốc độ chạy (`m/s`) và đối chiếu ngưỡng chuẩn Khối 10 / 11 / 12.
5. **Bộ AI tùy chọn có xử lý lỗi & Human-in-the-Loop:** Chạy ổn định offline bằng JSON quy tắc JS, có chế độ kết nối API LLM nâng cao (tự dự phòng về JSON khi mất mạng/sai key), và trạng thái cảnh báo rõ ràng khi Gương AI MediaPipe 33 khớp không đủ khung hình cơ thể.
