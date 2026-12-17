(function () {
  "use strict";

  const SCHEMA_KEY = "sportcoach_schema_version";
  const SCHEMA_VERSION = "3.0_shinkai_vfx";

  const KEYS = {
    users: "sportcoach_users",
    sports: "sportcoach_sports",
    lessons: "sportcoach_lessons",
    lessonPlans: "sportcoach_lesson_plans",
    practiceScores: "sportcoach_practice_scores",
    trainingLogs: "sportcoach_training_logs",
    tournaments: "sportcoach_tournaments",
    notifications: "sportcoach_notifications"
  };

  const MOTION_PRESETS = [
    { key: "badminton_serve", sportId: "badminton", label: "Cầu lông — Giao cầu thuận tay thấp tay" },
    { key: "badminton_smash", sportId: "badminton", label: "Cầu lông — Bật nhảy đập cầu (Smash) trên cao" },
    { key: "football_pass", sportId: "football", label: "Bóng đá — Chuyền bóng lòng bàn chân" },
    { key: "football_shoot", sportId: "football", label: "Bóng đá — Vung chân sút bóng mu chính diện" },
    { key: "basketball_shoot", sportId: "basketball", label: "Bóng rổ — Bật nhảy ném rổ một tay (90°)" },
    { key: "basketball_dribble", sportId: "basketball", label: "Bóng rổ — Dẫn bóng nhồi bóng thấp tay" },
    { key: "volleyball_bump", sportId: "volleyball", label: "Bóng chuyền — Hạ trọng tâm đệm bóng thấp tay" },
    { key: "volleyball_spike", sportId: "volleyball", label: "Bóng chuyền — Bật nhảy đập bóng qua lưới 3D" },
    { key: "athletics_start", sportId: "athletics", label: "Điền kinh — Xuất phát thấp (Lao 45°)" },
    { key: "athletics_sprint", sportId: "athletics", label: "Điền kinh — Chạy nước rút nâng cao đùi" },
    { key: "shuttlecock_juggle", sportId: "shuttlecock", label: "Đá cầu — Tâng cầu bằng mu bàn chân" },
    { key: "shuttlecock_kick", sportId: "shuttlecock", label: "Đá cầu — Đá tấn công mu chính diện qua lưới" },
    { key: "aerobics_vstep", sportId: "aerobics", label: "Thể dục nhịp điệu — Bước chữ V đánh tay 4 nhịp" },
    { key: "aerobics_jump", sportId: "aerobics", label: "Thể dục nhịp điệu — Bật nhảy giang tay chân" }
  ];

  const DEFAULT_DB = {
    users: [
      { id: "u_hs_1", name: "Lê Hoàng Nam", email: "hs@sportcoach.vn", password: "123", role: "student", grade: "11", className: "11A1", department: "Học sinh THPT", phone: "0912345678", status: "active", createdAt: "2026-09-05" },
      { id: "u_gv_1", name: "Thầy Nguyễn Minh Tuấn", email: "gv@sportcoach.vn", password: "123", role: "teacher", grade: "11", className: "11A1, 11A2", department: "Tổ Thể dục", phone: "0903456789", status: "active", createdAt: "2026-08-20" },
      { id: "u_admin_1", name: "Trần Quốc Bảo", email: "admin@sportcoach.vn", password: "123", role: "admin", grade: "", className: "Toàn trường", department: "Quản trị hệ thống", phone: "0988112233", status: "active", createdAt: "2026-08-01" },
      { id: "u_hs_2", name: "Nguyễn Thảo Vy", email: "vy.nguyen@sportcoach.vn", password: "123", role: "student", grade: "10", className: "10A2", department: "Học sinh THPT", phone: "0914556677", status: "active", createdAt: "2026-09-06" },
      { id: "u_hs_3", name: "Phạm Đức Anh", email: "anh.pham@sportcoach.vn", password: "123", role: "student", grade: "12", className: "12A3", department: "Học sinh THPT", phone: "0915667788", status: "active", createdAt: "2026-09-06" },
      { id: "u_hs_4", name: "Trần Khánh Linh", email: "linh.tran@sportcoach.vn", password: "123", role: "student", grade: "11", className: "11A1", department: "Học sinh THPT", phone: "0916778899", status: "active", createdAt: "2026-09-07" },
      { id: "u_gv_2", name: "Cô Đặng Thu Hà", email: "ha.dang@sportcoach.vn", password: "123", role: "teacher", grade: "10", className: "10A1, 10A2", department: "Tổ Thể dục", phone: "0907889900", status: "active", createdAt: "2026-08-22" }
    ],
    sports: [
      {
        id: "badminton", name: "Cầu lông", tag: "Tốc độ & Phản xạ", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "badminton_serve",
        description: "Không gian nhà thi đấu thảm xanh lục bảo — rèn phản xạ chớp nhoáng, cầm vợt chữ V và cú bật nhảy đập cầu uy lực qua lưới.",
        equipmentSummary: "Vợt cầu lông, ống cầu thi đấu, lưới 1.55m, cột căng lưới, nón bước chân",
        court: {
          type: "badminton", length: 13.4, width: 6.1, surface: "Nhà thi đấu thảm xanh lục bảo",
          equipment: [
            { id: "eq_b1", name: "Lưới cầu lông 1.55m", qty: 1, zone: "Giữa sân", x: 260, y: 145 },
            { id: "eq_b2", name: "Cột căng lưới tiêu chuẩn", qty: 2, zone: "Biên trái & phải", x: 260, y: 38 },
            { id: "eq_b3", name: "Ống cầu tập luyện", qty: 6, zone: "Biên phải", x: 385, y: 244 },
            { id: "eq_b4", name: "Nón đánh dấu bước di chuyển", qty: 8, zone: "Góc sân", x: 74, y: 54 }
          ]
        }
      },
      {
        id: "football", name: "Bóng đá cơ bản", tag: "Sức bền & Đồng đội", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "football_pass",
        description: "Sân vận động cỏ xanh rực rỡ — làm chủ trục chân trụ, đường chuyền lòng bàn chân chính xác và cú sút mu chính diện xé lưới.",
        equipmentSummary: "Bóng đá số 5, khung thành mini có lưới, nón chiến thuật, thang dây tốc độ",
        court: {
          type: "football", length: 40, width: 20, surface: "Sân cỏ nhân tạo trường học",
          equipment: [
            { id: "eq_f1", name: "Khung thành mini có lưới", qty: 2, zone: "Cuối sân", x: 462, y: 145 },
            { id: "eq_f2", name: "Bóng đá tiêu chuẩn số 5", qty: 10, zone: "Giữa sân", x: 260, y: 145 },
            { id: "eq_f3", name: "Nón chiến thuật dẫn bóng", qty: 16, zone: "Biên trái & phải", x: 165, y: 90 },
            { id: "eq_f4", name: "Thang dây phối hợp tốc độ", qty: 2, zone: "Biên trái", x: 150, y: 42 }
          ]
        }
      },
      {
        id: "basketball", name: "Bóng rổ", tag: "Nhịp điệu & Bật nhảy", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "basketball_shoot",
        description: "Nhà thi đấu sàn gỗ sồi & cam rực lửa — chuẩn hóa góc khuỷu tay 90° bật nhảy ném rổ cầu vồng và dẫn bóng đổi hướng tốc độ.",
        equipmentSummary: "Bóng rổ số 7, trụ bảng rổ 3.05m, cọc dẫn bóng chữ Z, đồng hồ 24s",
        court: {
          type: "basketball", length: 28, width: 15, surface: "Sàn gỗ sồi & sơn Acrylic nhà thi đấu",
          equipment: [
            { id: "eq_bk1", name: "Trụ bảng rổ có lưới", qty: 2, zone: "Cuối sân", x: 458, y: 145 },
            { id: "eq_bk2", name: "Bóng rổ tập luyện số 7", qty: 12, zone: "Biên phải", x: 320, y: 244 },
            { id: "eq_bk3", name: "Nón tập dẫn bóng chữ Z", qty: 10, zone: "Giữa sân", x: 240, y: 145 }
          ]
        }
      },
      {
        id: "volleyball", name: "Bóng chuyền", tag: "Bật cao & Phòng thủ", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "volleyball_bump",
        description: "Sân đấu xanh đại dương & vàng cát — vững vàng đệm bóng thấp tay bắt bước một và bùng nổ bật nhảy đập bóng trên tầm lưới.",
        equipmentSummary: "Bóng chuyền da mềm, lưới bóng chuyền, cột ăng-ten, xe đựng bóng",
        court: {
          type: "volleyball", length: 18, width: 9, surface: "Sân đấu xanh đại dương kẻ vạch 3m",
          equipment: [
            { id: "eq_v1", name: "Lưới bóng chuyền tiêu chuẩn", qty: 1, zone: "Giữa sân", x: 260, y: 145 },
            { id: "eq_v2", name: "Cột căng lưới có đệm bảo vệ", qty: 2, zone: "Biên trái & phải", x: 260, y: 38 },
            { id: "eq_v3", name: "Xe đựng bóng chuyền", qty: 1, zone: "Góc sân", x: 74, y: 236 },
            { id: "eq_v4", name: "Bóng chuyền thi đấu", qty: 12, zone: "Biên phải", x: 360, y: 244 }
          ]
        }
      },
      {
        id: "athletics", name: "Điền kinh", tag: "Bứt tốc & Sức mạnh", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "athletics_start",
        description: "Đường chạy tartan đỏ tốc độ — bùng nổ xuất phát thấp 3 khẩu lệnh, lao góc 45° rời bàn đạp và guồng chân nâng cao đùi nước rút.",
        equipmentSummary: "Bàn đạp xuất phát, đồng hồ bấm giây, cờ lệnh, dây đích, nón mốc 30m",
        court: {
          type: "athletics", length: 100, width: 7.5, surface: "Đường chạy 6 làn phủ Tartan đỏ",
          equipment: [
            { id: "eq_a1", name: "Bàn đạp xuất phát thấp", qty: 6, zone: "Cuối sân", x: 82, y: 145 },
            { id: "eq_a2", name: "Cờ lệnh & còi xuất phát", qty: 2, zone: "Biên trái", x: 120, y: 46 },
            { id: "eq_a3", name: "Dây đích tiêu chuẩn", qty: 1, zone: "Biên phải", x: 440, y: 145 },
            { id: "eq_a4", name: "Nón đánh dấu cự ly 30m - 60m", qty: 8, zone: "Giữa sân", x: 260, y: 238 }
          ]
        }
      },
      {
        id: "shuttlecock", name: "Đá cầu", tag: "Khéo léo & Chính xác", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "shuttlecock_juggle",
        description: "Sân trường nắng vàng & xanh ngọc lam — luyện đôi chân khéo léo qua bài tâng cầu mu bàn chân và cú đá tấn công mu chính diện qua lưới.",
        equipmentSummary: "Cầu đá 3 tầng lông, lưới đá cầu 1.60m, cột lưới di động",
        court: {
          type: "shuttlecock", length: 11.88, width: 6.1, surface: "Sân ngọc lam chống trơn trượt",
          equipment: [
            { id: "eq_s1", name: "Lưới đá cầu 1.60m", qty: 1, zone: "Giữa sân", x: 260, y: 145 },
            { id: "eq_s2", name: "Cột lưới di động", qty: 2, zone: "Biên trái & phải", x: 260, y: 44 },
            { id: "eq_s3", name: "Hộp cầu đá tập luyện", qty: 15, zone: "Góc sân", x: 442, y: 234 }
          ]
        }
      },
      {
        id: "aerobics", name: "Thể dục nhịp điệu", tag: "Năng lượng & Nhịp phách", periodsPerWeek: 2, periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D", session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        gradeRange: "Khối 10 - 12", defaultMotion: "aerobics_vstep",
        description: "Sàn tập nghệ thuật hồng san hô & tím sân khấu — hòa nhịp 4/4 với tổ hợp bước chữ V đánh tay dứt khoát và bật nhảy giang tay chân.",
        equipmentSummary: "Hệ thống loa nhịp, thảm tập chống trượt, gương lớn, nón chia hàng",
        court: {
          type: "aerobics", length: 14, width: 10, surface: "Sàn gỗ sân khấu nghệ thuật có gương",
          equipment: [
            { id: "eq_ae1", name: "Thảm tập cá nhân chống trượt", qty: 20, zone: "Giữa sân", x: 260, y: 155 },
            { id: "eq_ae2", name: "Hệ thống loa phát nhạc nhịp", qty: 2, zone: "Cuối sân", x: 86, y: 64 },
            { id: "eq_ae3", name: "Nón chia đội hình hàng dọc", qty: 6, zone: "Biên trái & phải", x: 430, y: 218 }
          ]
        }
      }
    ],
    lessons: [
      {
        id: "ls_bad_1", sportId: "badminton", motionKey: "badminton_serve", title: "Giao cầu thuận tay thấp tay", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Thực hiện cú giao cầu cao sâu đưa cầu bay qua lưới về cuối sân đối phương bằng kỹ thuật cầm vợt chữ V và xoay cổ tay gọn.",
        steps: [
          { title: "Pha 1: Tư thế chuẩn bị & Cầm vợt chữ V", jointAngle: "Khuỷu tay gập 110°, gối chùng 15°", centerOfGravity: "Dồn 60% trọng lượng lên chân sau", breathing: "Hít sâu đều qua mũi, thả lỏng vai", detail: "Đứng chếch vai không thuận hướng lưới, tay cầm vợt đưa về sau, tay trái cầm lông cầu ngang ngực sẵn sàng thả rơi.", commonMistake: "Nắm chặt vợt như cầm chảo khiến cổ tay cứng.", fix: "Tạo khe chữ V giữa ngón cái và ngón trỏ dọc sống cán vợt." },
          { title: "Pha 2: Thả cầu & Vung vợt phát lực", jointAngle: "Điểm chạm dưới thắt lưng, cổ tay xoay 145°", centerOfGravity: "Chuyển mượt trọng tâm từ chân sau ra chân trước", breathing: "Thở ra dứt khoát đúng khoảnh khắc chạm cầu", detail: "Thả cầu rơi tự do trước mặt, vung vợt vòng cung từ dưới lên trên và xoay cẳng tay đưa cầu bay cao qua lưới.", commonMistake: "Đánh cầu cao quá thắt lưng phạm luật giao cầu.", fix: "Tiếp xúc đáy cầu ở tầm ngang đùi trước thân." },
          { title: "Pha 3: Theo đà & Thu hồi trung tâm", jointAngle: "Đầu vợt vung qua vai trái, gối cân bằng", centerOfGravity: "Đều hai chân, trở về tư thế sẵn sàng", breathing: "Hít nhẹ giữ nhịp thở ổn định đón cầu trả", detail: "Cho đầu vợt đi hết quán tính qua vai trái rồi thu nhanh mặt vợt về trước ngực chuẩn bị di chuyển.", commonMistake: "Dừng vợt đột ngột làm giảm độ sâu đường cầu.", fix: "Hoàn thành trọn vẹn vòng vung vợt trước khi hạ tay." }
        ],
        mistakes: [
          { mistake: "Cầm vợt kiểu chảo làm cầu đi lệch sân", fix: "Kiểm tra sống cán vợt nằm thẳng khe chữ V ngón cái - ngón trỏ." },
          { mistake: "Không chuyển trọng tâm khi phát lực", fix: "Xoay nhẹ hông chuyển lực từ chân sau sang chân trước đồng thời vung tay." }
        ],
        criteria: [
          { label: "Tư thế đứng chếch và cầm vợt chữ V chuẩn", maxPoints: 3 },
          { label: "Phối hợp thả cầu, chuyển trọng tâm và xoay cổ tay", maxPoints: 4 },
          { label: "Quỹ đạo cầu qua lưới sâu và thu hồi nhanh", maxPoints: 3 }
        ]
      },
      {
        id: "ls_bad_2", sportId: "badminton", motionKey: "badminton_smash", title: "Bật nhảy đập cầu (Smash) trên cao qua lưới 3D", level: "Nâng cao", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Tạo pha tấn công uy lực bằng cú bật nhảy trên không, gập thân như cánh cung và gập cổ tay ép cầu cắm thẳng sang sân đối phương.",
        steps: [
          { title: "Pha 1: Xoay ngang & Nhún bật tạo cánh cung", jointAngle: "Gối nhún 105°, tay trái chỉ hướng cầu 45°", centerOfGravity: "Hạ thấp hông tích lực bật nhảy hai chân", breathing: "Hít sâu căng lồng ngực lúc kéo khuỷu tay ra sau", detail: "Di chuyển ra sau điểm rơi cầu, xoay hông vuông góc lưới, nhún sâu hai gối và bật nhảy kéo lưng hơi uốn cánh cung.", commonMistake: "Đứng thẳng mặt lưới bật nhảy khiến thiếu lực xoay hông.", fix: "Luôn xoay vai không thuận về lưới trước khi bật nhảy." },
          { title: "Pha 2: Vươn cao tối đa & Gập cổ tay Smash", jointAngle: "Tay đánh duỗi 172° trên đỉnh đầu, cổ tay gập nhanh", centerOfGravity: "Đỉnh điểm trên không, gập cơ bụng truyền lực", breathing: "Thở mạnh bùng nổ ngay lúc mặt vợt ép cầu", detail: "Đón cầu ở điểm cao nhất phía trước trán, xoay mạnh cẳng tay vào trong và gập cổ tay dứt khoát tạo quỹ đạo cầu cắm dốc qua lưới.", commonMistake: "Đánh cầu phía sau đầu làm cầu bay bổng thay vì cắm xuống.", fix: "Chọn điểm chạm chếch trước trán khoảng 25cm." },
          { title: "Pha 3: Tiếp đất đàn hồi & Bật về giữa sân", jointAngle: "Vợt quét chéo hông trái, gối tiếp đất mềm 135°", centerOfGravity: "Tiếp đất chân không thuận trước, giữ thăng bằng", breathing: "Thở đều, sẵn sàng lao lên bắt lưới", detail: "Tiếp đất nhẹ trên nửa bàn chân trước giảm chấn khớp gối, bước chân phải theo đà tiến vào trung tâm sân.", commonMistake: "Tiếp đất cứng cả bàn chân gây mất đà phòng thủ.", fix: "Hạ người đàn hồi trên mũi chân và nâng vợt sẵn sàng ngay lập tức." }
        ],
        mistakes: [
          { mistake: "Chỉ dùng lực vai mà không gập bụng và cổ tay", fix: "Phối hợp chuỗi động lực từ hông → vai → cẳng tay → cổ tay." },
          { mistake: "Đập cầu khi rơi quá thấp ngang mặt", fix: "Chủ động bật nhảy sớm để chạm cầu ở điểm cao nhất." }
        ],
        criteria: [
          { label: "Tư thế xoay thân cánh cung và độ cao bật nhảy", maxPoints: 3 },
          { label: "Điểm tiếp xúc trước trán và lực gập cổ tay cắm cầu", maxPoints: 4 },
          { label: "Tiếp đất an toàn và thu hồi vị trí trung tâm", maxPoints: 3 }
        ]
      },
      {
        id: "ls_fb_1", sportId: "football", motionKey: "football_pass", title: "Chuyền bóng lòng bàn chân chuẩn xác", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Đặt chân trụ ngang tâm bóng, mở cổ chân 90° và đẩy bóng lăn sệt đúng hướng đồng đội với độ chính xác tối đa.",
        steps: [
          { title: "Pha 1: Chạy đà & Đặt chân trụ chuẩn hướng", jointAngle: "Gối chân trụ gập 20°, mũi chân chỉ thẳng mục tiêu", centerOfGravity: "Ổn định trên chân trụ, thân hơi ngả trước", breathing: "Hít nhẹ khi đặt bước chân trụ cạnh bóng", detail: "Đặt chân trụ cách bóng 15–20cm ngang tâm bóng, hai tay dang tự nhiên giữ cân bằng và mắt liếc nhanh hướng chuyền.", commonMistake: "Đặt chân trụ quá sau bóng làm bóng bị hất bổng.", fix: "Gióng gót chân trụ thẳng hàng tâm bóng." },
          { title: "Pha 2: Mở cổ chân 90° & Tiếp xúc tâm bóng", jointAngle: "Bàn chân lăng xoay mở 90°, cổ chân khóa chắc", centerOfGravity: "Giữ vững trục hông không bị ngả nghiêng", breathing: "Thở ra gọn khi lòng bàn chân chạm bóng", detail: "Vung chân lăng từ sau ra trước, dùng vùng lõm rộng nhất lòng bàn chân đẩy thẳng vào tâm bóng để bóng lăn sệt mượt.", commonMistake: "Thả lỏng cổ chân khiến đường chuyền yếu và lệch.", fix: "Kéo nhẹ mũi chân lên trên và khóa chặt cổ chân suốt cú chạm." },
          { title: "Pha 3: Đẩy theo đà & Di chuyển mở góc", jointAngle: "Chân lăng lướt theo hướng bóng 35cm", centerOfGravity: "Hạ chân nhẹ nhàng chuyển sang tư thế chạy chỗ", breathing: "Thở đều quan sát pha phối hợp tiếp theo", detail: "Không giật chân lại ngay; dẫn chân lướt thẳng về mục tiêu rồi nhanh chóng nhún mũi chân sẵn sàng nhận bóng trả.", commonMistake: "Đứng yên sau khi chuyền mà không di chuyển hỗ trợ.", fix: "Chủ động bước nhanh 2 nhịp sau khi bóng rời chân." }
        ],
        mistakes: [
          { mistake: "Chạm vào nửa dưới bóng làm bóng nảy cao", fix: "Giữ thân hơi đổ trước và chạm đúng đường xích đạo quả bóng." },
          { mistake: "Cúi đầu nhìn bóng liên tục quên vị trí đồng đội", fix: "Quan sát trước khi lấy đà để định vị hướng mũi chân trụ." }
        ],
        criteria: [
          { label: "Vị trí đặt chân trụ và giữ thăng bằng hai tay", maxPoints: 3 },
          { label: "Góc mở cổ chân 90° và điểm tiếp xúc tâm bóng", maxPoints: 4 },
          { label: "Bóng lăn sệt chuẩn hướng, động tác theo đà mượt", maxPoints: 3 }
        ]
      },
      {
        id: "ls_fb_2", sportId: "football", motionKey: "football_shoot", title: "Vung chân sút bóng mu chính diện vào khung thành 3D", level: "Trung bình", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Tạo cú dứt điểm uy lực đưa bóng bay căng thẳng vào khung thành bằng mu chính diện dây giày và lực vung đùi bùng nổ.",
        steps: [
          { title: "Pha 1: Lấy đà chếch & Vung gối tích lực", jointAngle: "Gối chân sút gập sâu 75° ra sau, chân trụ chùng 22°", centerOfGravity: "Đổ nhẹ thân về phía trước trên trục bóng", breathing: "Hít vào nén cơ lõi trước khi vung chân", detail: "Chạy đà chếch 25° so với hướng sút, đặt mạnh chân trụ cạnh bóng đồng thời kéo gót chân sút lên cao phía sau để tích lực.", commonMistake: "Ngả lưng ra sau ngay khi đặt chân trụ làm bóng vọt xà.", fix: "Giữ đầu và ngực hơi đổ lên phía trên quả bóng." },
          { title: "Pha 2: Duỗi mu bàn chân & Sút căng vào tâm bóng", jointAngle: "Cổ chân duỗi thẳng 165°, tiếp xúc đúng phần dây giày", centerOfGravity: "Đầu gối chân sút nằm ngay phía trên tâm bóng", breathing: "Thở mạnh dứt khoát lúc chân chạm bóng", detail: "Quất nhanh cẳng chân ra trước như lò xo, duỗi thẳng mũi giày chúc xuống và đánh thẳng phần mu chính diện vào tâm bóng hướng cầu môn.", commonMistake: "Chích mũi giày khiến bóng đi xoáy loạn thiếu kiểm soát.", fix: "Khóa cứng cổ chân hướng mũi giày xuống mặt cỏ." },
          { title: "Pha 3: Bật bước theo đà & Tiếp đất bằng chân sút", jointAngle: "Chân sút vung cao theo đà rồi đáp nhẹ phía trước", centerOfGravity: "Dồn nhịp tiến thẳng hướng khung thành", breathing: "Thở điều hòa sẵn sàng băng vào đá bồi", detail: "Cho lực quán tính nhấc nhẹ người tiến lên và tiếp đất vững bằng chính chân vừa thực hiện cú sút.", commonMistake: "Hãm chân lại ngay lúc chạm bóng làm mất 40% lực sút.", fix: "Vung xuyên qua vị trí bóng theo hướng mục tiêu." }
        ],
        mistakes: [
          { mistake: "Ngả người ra sau làm bóng bay vọt xà ngang", fix: "Giữ vai và đầu chúi nhẹ phía trên bóng lúc tiếp xúc." },
          { mistake: "Chạm cỏ trước khi chạm bóng do đặt chân trụ quá xa", fix: "Đặt chân trụ sát cách mép bóng 15cm và hơi nâng gót chân trụ." }
        ],
        criteria: [
          { label: "Đà chạy hợp lý và độ nghiêng thân trên bóng", maxPoints: 3 },
          { label: "Khóa mu chính diện và lực quất cẳng chân mạnh", maxPoints: 4 },
          { label: "Quỹ đạo bóng căng vào khung thành, theo đà chuẩn", maxPoints: 3 }
        ]
      },
      {
        id: "ls_bk_1", sportId: "basketball", motionKey: "basketball_shoot", title: "Bật nhảy ném rổ một tay trên vai (Góc khuỷu 90°)", level: "Trung bình", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Hoàn thiện dáng ném Jump Shot chuẩn BEEF với góc khuỷu tay 90°, bật nhảy thẳng đứng và gập cổ tay tạo quỹ đạo cầu vồng vào vành rổ 3D.",
        steps: [
          { title: "Pha 1: Nhún gối cân bằng & Dựng góc khuỷu 90°", jointAngle: "Khuỷu tay ném vuông góc 90°, gối gập 115°", centerOfGravity: "Chân thuận hơi tiến nửa bàn chân, mắt khóa vành rổ", breathing: "Hít vào nhẹ ổn định nhịp tim", detail: "Đặt bóng trên đệm đầu ngón tay thuận, tay phụ đỡ nhẹ bên hông bóng, gióng thẳng gối - khuỷu tay - vành rổ trên một trục dọc.", commonMistake: "Khuỷu tay bành ra ngoài làm bóng bay lệch bảng rổ.", fix: "Kéo khuỷu tay sát thẳng trục vai hướng rổ tạo góc vuông 90°." },
          { title: "Pha 2: Bật nhảy thẳng & Duỗi tay phóng cầu vồng", jointAngle: "Cánh tay vươn thẳng 168° góc phóng 52°", centerOfGravity: "Đạt đỉnh bật nhảy thẳng đứng trước khi rời bóng", breathing: "Thở ra êm ái khi bóng lăn khỏi ngón trỏ và ngón giữa", detail: "Đạp mạnh hai chân bật thẳng lên cao, truyền lực từ chân qua hông lên cánh tay ném, buông tay phụ và đẩy bóng tạo vòng cung cao.", commonMistake: "Cả hai tay cùng đẩy bóng làm bóng bay phẳng cứng.", fix: "Tay không thuận chỉ giữ thăng bằng rồi tách nhẹ lúc rời bóng." },
          { title: "Pha 3: Gập cổ tay cổ thiên nga & Tiếp đất êm", jointAngle: "Cổ tay gập sâu 90° hướng xuống lưới rổ", centerOfGravity: "Tiếp đất đúng vị trí bật nhảy bằng hai mũi chân", breathing: "Giữ dáng tay 1 nhịp để ổn định độ xoáy ngược", detail: "Gập mềm cổ tay tạo xoáy ngược giúp bóng rơi ngọt qua lưới, tiếp đất gối mềm sẵn sàng tranh bóng bật bảng.", commonMistake: "Rút tay về quá nhanh sau khi ném.", fix: "Giữ nguyên dáng cổ tay gập hướng xuống cho tới khi bóng vào rổ." }
        ],
        mistakes: [
          { mistake: "Quỹ đạo ném quá thấp dễ đập mép trước vành rổ", fix: "Nâng khuỷu tay ngang mắt ở cuối pha đẩy để tạo cầu vồng cao." },
          { mistake: "Bật nhảy lao quá xa về trước mất cân bằng", fix: "Bật thẳng lên và đáp xuống cùng một điểm trên mặt sân." }
        ],
        criteria: [
          { label: "Góc khuỷu tay 90° thẳng hàng rổ và tay cầm bóng chuẩn", maxPoints: 3 },
          { label: "Nhịp bật nhảy đồng bộ với lực vươn cánh tay", maxPoints: 4 },
          { label: "Động tác gập cổ tay tạo xoáy ngược và quỹ đạo vòng cung", maxPoints: 3 }
        ]
      },
      {
        id: "ls_bk_2", sportId: "basketball", motionKey: "basketball_dribble", title: "Dẫn bóng nhồi bóng thấp tay chuyển hướng", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Hạ trọng tâm thấp, điều khiển độ nảy bóng bằng đầu ngón tay và chuyển tay chéo (Crossover) gọn gàng mà vẫn ngẩng đầu quan sát.",
        steps: [
          { title: "Pha 1: Tư thế tấn công thấp & Che chắn bóng", jointAngle: "Gối gập 118°, lưng thẳng hơi đổ 15° về trước", centerOfGravity: "Hạ hông thấp, hai chân rộng hơn vai vững chắc", breathing: "Thở đều tự nhiên, vai thả lỏng", detail: "Xòe rộng các đầu ngón tay ôm mặt trên bóng, tay còn lại gập bảo vệ phía trước thân và giữ cằm nâng quan sát sân.", commonMistake: "Vỗ bóng bằng cả lòng bàn tay gây ồn và khó kiểm soát.", fix: "Chỉ ấn và miết bóng bằng phần đệm đầu ngón tay." },
          { title: "Pha 2: Ép cổ tay nhồi thấp & Đổi tay Crossover", jointAngle: "Khuỷu tay gập 95°, độ nảy bóng ngang hông", centerOfGravity: "Nghiêng vai tạo động tác giả rồi đổi trọng tâm nhanh", breathing: "Thở nhịp ngắn theo từng pha đập bóng", detail: "Đẩy bóng chéo nhanh qua trước hai đầu gối ở độ cao thấp sang tay đối diện, đồng thời bước chéo chân bứt tốc vượt đối thủ.", commonMistake: "Nhồi bóng quá cao ngang ngực dễ bị hậu vệ cướp bóng.", fix: "Giữ điểm nảy cao nhất ngang thắt lưng khi đổi hướng." },
          { title: "Pha 3: Tăng tốc thoát kèm & Ngẩng đầu kiến tạo", jointAngle: "Đẩy mạnh mũi chân sau, thân lao về hướng mới", centerOfGravity: "Chuyển mượt trọng tâm theo nhịp chạy dẫn bóng", breathing: "Giữ nhịp thở ổn định sẵn sàng chuyền hoặc lên rổ", detail: "Đẩy bóng chếch trước mũi chân ngoài theo hướng chạy mới, duy trì tầm nhìn bao quát toàn sân.", commonMistake: "Cúi nhìn chằm chằm vào bóng khi chuyển tay.", fix: "Tập nhìn thẳng bảng rổ hoặc đồng đội suốt chuỗi chuyển hướng." }
        ],
        mistakes: [
          { mistake: "Ngửa bàn tay đỡ đáy bóng phạm lỗi mang bóng", fix: "Giữ bàn tay luôn nằm ở nửa trên quả bóng." },
          { mistake: "Đứng thẳng lưng khiến chuyển hướng chậm", fix: "Duy trì tư thế hạ trọng tâm thấp trong suốt quá trình dẫn bóng." }
        ],
        criteria: [
          { label: "Tư thế hạ trọng tâm và ngẩng đầu quan sát sân", maxPoints: 3 },
          { label: "Cảm giác đầu ngón tay và nhịp đổi tay Crossover thấp", maxPoints: 4 },
          { label: "Tốc độ chuyển hướng mượt, không phạm lỗi dẫn bóng", maxPoints: 3 }
        ]
      },
      {
        id: "ls_vb_1", sportId: "volleyball", motionKey: "volleyball_bump", title: "Hạ trọng tâm đệm bóng thấp tay (Bắt bước một)", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Tạo mặt phẳng cẳng tay khóa thẳng vững vàng, hấp thụ lực bóng phát và đẩy bóng êm về vị trí chuyền hai bằng sức nhún đôi chân.",
        steps: [
          { title: "Pha 1: Tư thế phòng thủ thấp & Khóa mặt phẳng tay", jointAngle: "Gối gập 110°, hai khuỷu tay duỗi thẳng 180°", centerOfGravity: "Trọng tâm thấp trên nửa bàn chân trước", breathing: "Hít nhẹ tập trung nhìn quỹ đạo bóng bay tới", detail: "Chồng gọn hai bàn tay, ép hai ngón cái song song hướng xuống sàn và xoay nhẹ mặt trong cẳng tay tạo bề mặt tiếp xúc phẳng rộng.", commonMistake: "Đan chéo các ngón tay làm hai cẳng tay lệch mặt phẳng.", fix: "Đặt lưng bàn tay này nằm gọn trong lòng bàn tay kia." },
          { title: "Pha 2: Tiếp xúc cẳng tay & Đẩy lực từ khớp gối", jointAngle: "Cánh tay giữ góc 45° với thân, gối duỗi lên 150°", centerOfGravity: "Chuyển lực mượt từ chân lên vai hướng chuyền hai", breathing: "Thở ra nhẹ đúng lúc bóng chạm cẳng tay", detail: "Đón bóng tại vùng cẳng tay cách cổ tay 8–10cm. Dùng lực duỗi gối kết hợp nâng nhẹ hai vai đẩy bóng lên cao ổn định.", commonMistake: "Vung tay mạnh cao quá vai làm bóng bay ngược ra sau.", fix: "Khóa thẳng khuỷu tay và dừng tay ngang tầm ngực." },
          { title: "Pha 3: Hướng vai theo bóng & Thu hồi hỗ trợ", jointAngle: "Hai vai mở hướng về vị trí chuyền hai", centerOfGravity: "Tách tay nhanh về tư thế sẵn sàng yểm trợ", breathing: "Thở đều và hô gọi phối hợp đồng đội", detail: "Giữ mặt phẳng tay theo đường bóng 1 nhịp rồi tách hai tay bước vào vị trí sẵn sàng tấn công.", commonMistake: "Gập khuỷu tay khi bóng mạnh lao tới.", fix: "Đẩy nhẹ hai vai về trước để khóa chặt khớp khuỷu." }
        ],
        mistakes: [
          { mistake: "Đón bóng bằng hai nắm đấm làm bóng văng loạn", fix: "Chủ động di chuyển chân vào dưới bóng để bóng rơi đúng cẳng tay." },
          { mistake: "Đứng thẳng chân chỉ vung tay đón bóng", fix: "Luôn hạ gối trước khi bóng tới và đạp gối đẩy bóng lên." }
        ],
        criteria: [
          { label: "Kỹ thuật ghép tay và giữ thẳng khuỷu 180°", maxPoints: 3 },
          { label: "Điểm chạm đúng cẳng tay, phối hợp lực duỗi chân", maxPoints: 4 },
          { label: "Bóng bay cao êm về đúng khu vực chuyền hai", maxPoints: 3 }
        ]
      },
      {
        id: "ls_vb_2", sportId: "volleyball", motionKey: "volleyball_spike", title: "Bật nhảy chuyền và đập bóng qua lưới 3D", level: "Nâng cao", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Thực hiện đà 3 bước bùng nổ, bật nhảy hai chân trên lưới, kéo tay cánh cung và gập cổ tay đập bóng cắm xuống sân đối thủ.",
        steps: [
          { title: "Pha 1: Chạy đà 3 bước & Đánh tay bật nhảy", jointAngle: "Gối nhún sâu 100°, hai tay vung mạnh từ sau lên cao", centerOfGravity: "Chuyển động năng chạy ngang thành lực bật thẳng đứng", breathing: "Hít sâu khi đánh mạnh hai tay lên trên", detail: "Hoàn thành bước giậm nhảy cuối bằng hai gót chân phanh đà, vung mạnh hai tay qua đầu kéo toàn thân bay cao sát mép lưới.", commonMistake: "Nhảy chồm về trước chạm lưới phạm quy.", fix: "Khóa mũi chân hướng hơi chéo lưới để bật thẳng đứng lên trời." },
          { title: "Pha 2: Căng cung trên không & Đập bóng trên lưới", jointAngle: "Tay đánh duỗi cao 170° trên tầm lưới, cổ tay gập mạnh", centerOfGravity: "Đỉnh điểm bật nhảy, gập cơ bụng truyền xung lực", breathing: "Thở mạnh bùng nổ đúng thời điểm chạm bóng", detail: "Tay không thuận chỉ hướng bóng rồi kéo xuống tạo lực xoay vai, tay thuận vung cao tiếp xúc nửa trên sau quả bóng bằng cả bàn tay mở rộng.", commonMistake: "Chạm bóng quá thấp hoặc phía sau đầu làm bóng rúc lưới.", fix: "Đón bóng sớm ở phía trước vai trên đỉnh nhảy." },
          { title: "Pha 3: Tiếp đất bằng hai chân & Tránh chạm lưới", jointAngle: "Hai gối gập mềm 130° hấp thụ lực tiếp đất", centerOfGravity: "Cân bằng trên hai nửa bàn chân trước, không vượt vạch", breathing: "Thở điều hòa và quay lại đội hình chắn bóng", detail: "Tiếp đất êm bằng cả hai chân cách vạch giữa sân an toàn, hạ tay dọc thân không để vung chạm lưới.", commonMistake: "Tiếp đất lệch một chân dễ gây chấn thương cổ chân.", fix: "Chủ động đáp đều bằng cả hai mũi chân kèm chùng gối." }
        ],
        mistakes: [
          { mistake: "Nhảy quá sớm khiến bóng rơi qua khỏi tầm đập", fix: "Đợi bóng rời tay chuyền hai đạt đỉnh rồi mới bước bước đà cuối." },
          { mistake: "Gập khuỷu tay khi đánh làm giảm tầm cao trên lưới", fix: "Vươn thẳng cánh tay hết tầm khi tiếp xúc bóng." }
        ],
        criteria: [
          { label: "Nhịp chạy đà 3 bước và kỹ thuật đánh tay bật cao", maxPoints: 3 },
          { label: "Tư thế căng cung trên không và điểm chạm cao trên lưới", maxPoints: 4 },
          { label: "Quỹ đạo bóng cắm lực và tiếp đất an toàn không chạm lưới", maxPoints: 3 }
        ]
      },
      {
        id: "ls_ath_1", sportId: "athletics", motionKey: "athletics_start", title: "Xuất phát thấp (Vào chỗ → Sẵn sàng → Lao 45°)", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Thực hiện chuẩn xác 3 pha khẩu lệnh xuất phát thấp, tối ưu góc gối 90°/120° và đạp bứt tốc góc nghiêng 45° sau khi rời bàn đạp.",
        steps: [
          { title: "Pha 1: Vào chỗ & Sẵn sàng nâng hông tích lực", jointAngle: "Gối chân trước 90°, gối chân sau 120°, tay chống thẳng", centerOfGravity: "Nâng hông cao hơn vai nhẹ, dồn trọng tâm về trước", breathing: "Hít nửa hơi giữ cơ thể tĩnh hoàn toàn chờ lệnh", detail: "Đặt đầu ngón tay hình vòm sát sau vạch xuất phát, khi có lệnh Sẵn sàng nâng hông cao hơn vai, mắt nhìn xuống đường chạy cách vạch 50cm.", commonMistake: "Ngẩng đầu nhìn thẳng về đích làm căng cổ và mất góc đạp.", fix: "Giữ đầu thẳng hàng cột sống, mắt nhìn chéo xuống mặt đường." },
          { title: "Pha 2: Đạp bùng nổ & Lao xuất phát góc 45°", jointAngle: "Trục thân nghiêng 45° so với mặt đường, chân trước duỗi thẳng", centerOfGravity: "Lao mạnh về phía trước, tay đánh đối nghịch cực đại", breathing: "Thở mạnh dứt khoát ngay nhịp đạp rời bàn đạp", detail: "Đạp đồng thời cả hai bàn đạp tạo phản lực tối đa, đánh mạnh tay trước lên ngang mặt và kéo gối chân sau tiến vút về trước.", commonMistake: "Bật thẳng đứng thân người ngay từ bước chạy đầu tiên.", fix: "Duy trì góc nghiêng thân 45° trong 6 bước chạy lao đầu." },
          { title: "Pha 3: Nâng dần thân & Chuyển sang chạy giữa quãng", jointAngle: "Độ nghiêng thân nâng dần lên 80°, khuỷu tay gập 90°", centerOfGravity: "Tăng dần độ dài bước chạy kết hợp tần số cao", breathing: "Chuyển sang nhịp thở chạy tốc độ đều đặn", detail: "Sau 15–20m, nâng dần cột sống lên tư thế chạy nước rút chuẩn mà không làm gián đoạn guồng chân.", commonMistake: "Vung tay ngang trước ngực làm thân người lắc sang hai bên.", fix: "Đánh tay thẳng theo trục chạy từ sau hông lên ngang cằm." }
        ],
        mistakes: [
          { mistake: "Ngón tay chạm đè vạch xuất phát phạm quy", fix: "Đặt các đầu ngón tay lùi sau mép vạch trắng 2cm." },
          { mistake: "Nâng hông quá thấp ở lệnh Sẵn sàng", fix: "Nâng mông cao hơn vai 5–10cm để chân trước đạt góc vuông 90°." }
        ],
        criteria: [
          { label: "Đúng tư thế Vào chỗ và góc gối 90°/120° khi Sẵn sàng", maxPoints: 4 },
          { label: "Lực đạp rời bàn đạp và góc lao thân 45° chuẩn xác", maxPoints: 3 },
          { label: "Phối hợp đánh tay đối nghịch và nâng thân mượt mà", maxPoints: 3 }
        ]
      },
      {
        id: "ls_ath_2", sportId: "athletics", motionKey: "athletics_sprint", title: "Chạy nước rút nâng cao đùi giữa quãng", level: "Trung bình", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Tối đa hóa tốc độ chạy 100m nhờ kỹ thuật nâng đùi song song mặt sân, tiếp đất bằng nửa bàn chân trước và guồng tay 90° thần tốc.",
        steps: [
          { title: "Pha 1: Đạp sau duỗi thẳng & Giữ trục thân cao", jointAngle: "Thân thẳng hơi ngả 5°, chân đạp sau duỗi thẳng 175°", centerOfGravity: "Hông cao ổn định, chuyển động theo đường thẳng", breathing: "Thở ngắn đều kết hợp thả lỏng cơ vai cổ", detail: "Đạp mạnh bàn chân sau rời mặt đường tạo lực đẩy tiến, giữ hông cao không bị sụp trọng tâm.", commonMistake: "Đạp chưa hết chân sau khiến sải bước bị ngắn.", fix: "Duỗi thẳng hoàn toàn khớp hông - gối - cổ chân ở cuối pha đạp." },
          { title: "Pha 2: Nâng cao đùi song song & Đánh tay 90°", jointAngle: "Đùi chân lăng nâng góc 90°, khuỷu tay giữ 90°", centerOfGravity: "Bay trên không gọn nhẹ, mũi chân lăng kéo lên", breathing: "Không nghiến hàm hay gồng cứng hai vai", detail: "Gấp nhanh gót chân sát mông rồi kéo mạnh đùi trước lên ngang hông, đồng thời đánh khuỷu tay ngược chiều dứt khoát.", commonMistake: "Nâng đùi thấp làm guồng chân bị lê và chậm.", fix: "Kéo đầu gối cao ngang hông với cổ chân gập chủ động." },
          { title: "Pha 3: Miết đáp nửa bàn chân trước & Gập đánh đích", jointAngle: "Tiếp đất đàn hồi ngay dưới trọng tâm, gập ngực 1m cuối", centerOfGravity: "Giảm tối đa lực hãm khi chạm mặt đường", breathing: "Hít sâu phục hồi khi chạy giảm tốc qua đích", detail: "Chủ động miết nhanh nửa bàn chân trước xuống đường ngay dưới hông, giữ tốc độ tới qua vạch đích rồi chạy chậm dần.", commonMistake: "Tiếp đất bằng gót chân trước mặt gây phanh tốc độ.", fix: "Đặt điểm tiếp xúc bằng đệm mũi chân ngay dưới trục hông." }
        ],
        mistakes: [
          { mistake: "Gồng cứng vai ở 20m cuối làm giảm tần số bước", fix: "Mở lỏng bàn tay và tập trung đánh khuỷu tay về phía sau." },
          { mistake: "Giảm tốc ngay trước vạch đích", fix: "Nhìn mục tiêu vượt quá vạch đích 5m rồi mới giảm tốc." }
        ],
        criteria: [
          { label: "Độ cao nâng đùi và góc đạp sau mạnh mẽ", maxPoints: 4 },
          { label: "Tiếp đất nửa bàn chân trước không gây hãm tốc", maxPoints: 3 },
          { label: "Khuỷu tay đánh 90° đồng bộ và thả lỏng vai cổ", maxPoints: 3 }
        ]
      },
      {
        id: "ls_sh_1", sportId: "shuttlecock", motionKey: "shuttlecock_juggle", title: "Tâng cầu bằng mu bàn chân chính diện", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Luyện sự mềm dẻo cổ chân và cảm giác không gian khi tâng cầu thẳng đứng liên tiếp bằng mặt phẳng mu bàn chân.",
        steps: [
          { title: "Pha 1: Đứng vững chân trụ & Thả cầu chuẩn cự ly", jointAngle: "Gối chân trụ chùng 15°, tay cầm cầu ngang bụng", centerOfGravity: "Trọng tâm vững vàng trên chân trụ", breathing: "Thở đều thoải mái, mắt khóa chặt đế cầu", detail: "Đứng vững trên chân trụ, thả cầu rơi thẳng đứng cách thân 30cm để chân thuận có đủ không gian vung lên.", commonMistake: "Thả cầu quá sát người làm vướng đùi.", fix: "Đưa tay thả cầu cách bụng khoảng một gang tay rưỡi." },
          { title: "Pha 2: Nâng đùi & Tiếp xúc phẳng mu bàn chân", jointAngle: "Gối co nâng 85°, mặt mu bàn chân phẳng song song sàn", centerOfGravity: "Thân thẳng, hai tay dang nhẹ giữ thăng bằng", breathing: "Thở nhẹ nhịp nhàng mỗi lần chạm cầu", detail: "Co nhẹ gối nâng đùi, duỗi cổ chân phẳng để đế cầu chạm vuông góc vào mu bàn chân và bật thẳng đứng ngang tầm ngực.", commonMistake: "Bẻ vểnh mũi chân làm cầu bật ngược vào mặt.", fix: "Chủ động duỗi nhẹ mũi chân giữ mặt mu ngang phẳng." },
          { title: "Pha 3: Hạ chân liên hoàn & Di chuyển theo điểm rơi", jointAngle: "Chân tâng hạ nhanh xuống sàn đổi trụ linh hoạt", centerOfGravity: "Bước nhỏ điều chỉnh vị trí dưới quỹ đạo cầu", breathing: "Giữ nhịp thở ổn định qua chuỗi tâng dài", detail: "Hạ chân chạm sàn sau mỗi nhịp tâng để dễ dàng di chuyển bước nhỏ hoặc luân phiên tâng cả hai chân.", commonMistake: "Nhảy lò cò một chân đuổi theo cầu làm mất thăng bằng.", fix: "Đặt chân xuống đất ngay sau mỗi lần chạm cầu." }
        ],
        mistakes: [
          { mistake: "Tâng cầu quá cao vượt đầu khó kiểm soát nhịp kế tiếp", fix: "Giữ độ cao cầu ổn định ngang thắt lưng đến ngực." },
          { mistake: "Khóa cứng gối đá hất thay vì nâng đùi êm", fix: "Co gối mềm nâng đùi và hất nhẹ cẳng chân." }
        ],
        criteria: [
          { label: "Mặt mu bàn chân phẳng ngang khi chạm đế cầu", maxPoints: 4 },
          { label: "Giữ thăng bằng thân người và độ cao cầu ổn định", maxPoints: 3 },
          { label: "Di chuyển bước nhỏ linh hoạt duy trì chuỗi tâng", maxPoints: 3 }
        ]
      },
      {
        id: "ls_sh_2", sportId: "shuttlecock", motionKey: "shuttlecock_kick", title: "Đá tấn công mu chính diện qua lưới", level: "Trung bình", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Thực hiện cú vung chân dứt khoát từ dưới lên trên đưa cầu bay căng qua lưới 1.60m sang ô sân trống đối phương.",
        steps: [
          { title: "Pha 1: Định vị chân trụ & Mở hông chuẩn bị", jointAngle: "Chân trụ bước trước vững, chân đá lùi sau tích lực", centerOfGravity: "Dồn 70% trọng tâm lên chân trụ, mắt ngắm lưới", breathing: "Hít vào nhẹ khi đón điểm rơi của cầu", detail: "Đứng thẳng hướng tấn công qua lưới, quan sát điểm rơi quả cầu ngang tầm đầu gối đến thắt lưng và hơi ngả nhẹ thân giữ trụ.", commonMistake: "Đứng quá sát cầu khiến chân không vung hết biên độ.", fix: "Giữ khoảng cách bước chân thuận lợi cách điểm rơi nửa bước." },
          { title: "Pha 2: Vung mạnh mu chính diện đưa cầu qua lưới", jointAngle: "Chân đá duỗi thẳng 165° hướng chếch 45° qua lưới", centerOfGravity: "Thân ngả nhẹ đối trọng, hai tay mở giữ thăng bằng", breathing: "Thở ra dứt khoát khi mu bàn chân quất vào đế cầu", detail: "Vung nhanh chân đá từ sau lên trước bằng lực khớp hông và cẳng chân, khóa cổ chân đẩy cầu bay căng vút qua đỉnh lưới.", commonMistake: "Đợi cầu rơi sát đất mới đá làm cầu bay vướng lưới.", fix: "Chủ động tiếp xúc cầu sớm ở tầm ngang đầu gối trở lên." },
          { title: "Pha 3: Hạ chân theo đà & Thủ trung tâm ô sân", jointAngle: "Chân đá bước tiến tự nhiên vào tư thế phòng thủ", centerOfGravity: "Hạ thấp trọng tâm sẵn sàng đỡ cầu phản công", breathing: "Thở đều ổn định nhịp tim", detail: "Tiếp đất nhẹ phía trước theo quán tính rồi lùi nhanh một nhịp về tâm ô sân đón đường trả.", commonMistake: "Mất thăng bằng ngã ngửa sau khi đá cao chân.", fix: "Siết cơ bụng và vươn tay trái về trước làm đối trọng." }
        ],
        mistakes: [
          { mistake: "Vung chân xiên ngang khiến cầu bay ra ngoài biên dọc", fix: "Giữ mặt phẳng vung chân thẳng vuông góc với lưới." },
          { mistake: "Cổ chân lỏng làm cú đá thiếu lực", fix: "Duỗi và gồng chắc mu bàn chân tại khoảnh khắc tiếp xúc." }
        ],
        criteria: [
          { label: "Định vị khoảng cách và giữ vững chân trụ", maxPoints: 3 },
          { label: "Tốc độ vung chân và tiếp xúc đúng mu chính diện", maxPoints: 4 },
          { label: "Cầu bay căng qua lưới đúng sân và thu hồi thăng bằng tốt", maxPoints: 3 }
        ]
      },
      {
        id: "ls_ae_1", sportId: "aerobics", motionKey: "aerobics_vstep", title: "Bước chữ V (V-Step) kết hợp đánh tay 4 nhịp", level: "Cơ bản", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Thực hiện tổ hợp bước mở hình chữ V đúng phách nhạc 4/4 kết hợp vươn tay hình chữ V rực rỡ, giữ thẳng trục cột sống.",
        steps: [
          { title: "Pha 1: Nhịp 1–2 Bước mở chếch tạo chữ V rộng", jointAngle: "Gối mềm 155°, hai tay mở vươn chếch lên cao 135°", centerOfGravity: "Chuyển trọng tâm mượt sang phải rồi trái", breathing: "Hít vào đều theo phách 1–2", detail: "Nhịp 1 bước chân phải chếch ra trước phải; nhịp 2 bước chân trái chếch ra trước trái rộng hơn vai đồng thời vươn hai tay tạo hình chữ V dứt khoát.", commonMistake: "Bước quá hẹp và rũ vai làm mất dáng chữ V.", fix: "Mở rộng góc bước 45° và duỗi căng biên độ hai cánh tay." },
          { title: "Pha 2: Nhịp 3–4 Thu chân về tâm & Kéo tay ngang hông", jointAngle: "Khuỷu tay gập 90° kéo gọn sát thân, lưng thẳng đứng", centerOfGravity: "Thu đều trọng tâm về vị trí khép hai chân", breathing: "Thở ra đều theo phách 3–4", detail: "Nhịp 3 thu chân phải về tâm; nhịp 4 thu chân trái sát chân phải đồng thời kéo hai tay dứt khoát về ngang hông tạo lực nhịp.", commonMistake: "Dậm mạnh gót chân gây chấn động khớp gối.", fix: "Tiếp đất đàn hồi từ mũi chân xuống gót chân thật êm." },
          { title: "Pha 3: Lặp tổ hợp đổi chân dẫn & Giữ thần thái", jointAngle: "Cột sống thẳng đứng, mắt nhìn thẳng gương tự tin", centerOfGravity: "Giữ độ nhún nhẹ liên tục theo nhịp 4/4", breathing: "Hít 2 nhịp - thở 2 nhịp đều đặn không nín thở", detail: "Thực hiện liên tiếp 4 lần chân phải dẫn rồi đổi sang chân trái dẫn, giữ nụ cười năng động và chuyển phách mượt.", commonMistake: "Cúi đầu nhìn chân dẫn tới gù lưng và lệch nhịp.", fix: "Giữ cằm song song sàn và đếm thầm phách 1-2-3-4." }
        ],
        mistakes: [
          { mistake: "Chuyển chân trước rồi tay mới vươn làm lệch phách", fix: "Đưa tay vươn cùng khoảnh khắc chân đặt xuống sàn ở nhịp 1–2." },
          { mistake: "Khóa cứng gối khi thu chân về", fix: "Luôn giữ khớp gối đàn hồi mềm mại theo nhịp nhạc." }
        ],
        criteria: [
          { label: "Đúng phách nhạc 4/4 và hình khối bước chữ V rõ nét", maxPoints: 4 },
          { label: "Biên độ đánh tay dứt khoát, trục lưng thẳng đẹp", maxPoints: 3 },
          { label: "Tiếp đất êm bằng mũi chân và thần thái tươi sáng", maxPoints: 3 }
        ]
      },
      {
        id: "ls_ae_2", sportId: "aerobics", motionKey: "aerobics_jump", title: "Bật nhảy giang tay chân theo nhịp (Jumping Jack)", level: "Trung bình", duration: "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: "Tăng cường sức bền tim mạch qua tổ hợp bật tách chân nhịp nhàng kết hợp vươn tay vòng cung trên đầu và tiếp đất đàn hồi an toàn.",
        steps: [
          { title: "Pha 1: Chuẩn bị khép chân & Nhún bật đàn hồi", jointAngle: "Gối hơi chùng 165°, vai mở rộng, tay sát thân", centerOfGravity: "Siết nhẹ cơ bụng giữ thẳng trục cột sống", breathing: "Hít sâu đều sẵn sàng vào phách nhạc", detail: "Đứng thẳng tự nhiên hai chân khép, gối không khóa cứng, tập trung cảm nhận nhịp trống chuẩn bị bật tách.", commonMistake: "Thả lỏng bụng gây võng lưng dưới lúc bật nhảy.", fix: "Hóp nhẹ cơ lõi (core) duy trì cột sống trung tính." },
          { title: "Pha 2: Bật tách chân rộng & Vươn tay vòng cung trên đầu", jointAngle: "Chân tách rộng hơn vai, hai tay vươn cao 165° tạo vòng cung", centerOfGravity: "Tiếp đất êm trên nửa bàn chân trước, gối hướng mũi chân", breathing: "Hít vào khi vươn tay lên cao", detail: "Bật nhẹ tách hai chân sang ngang đồng thời đưa hai tay vòng rộng lên cao quá đầu, kiểm soát đầu gối mở theo hướng mũi chân.", commonMistake: "Hai đầu gối chụm vào trong khi tiếp đất.", fix: "Xoay nhẹ mũi chân ra ngoài 15° và mở gối thẳng hàng mũi chân." },
          { title: "Pha 3: Bật khép thu tay & Điều hòa hồi tĩnh", jointAngle: "Khép chân về tâm, hạ tay dứt khoát dọc hông", centerOfGravity: "Đàn hồi nhịp nhàng liên tiếp rồi giảm tốc đi bộ", breathing: "Thở ra gọn khi khép tay chân, giãn cơ cuối tổ hợp", detail: "Bật khép chân đưa tay về sát thân đúng nhịp 2, duy trì chuỗi 2 tổ x 16 nhịp rồi chuyển dần sang bước chậm hạ nhịp tim.", commonMistake: "Dừng đột ngột ngồi xuống ngay sau khi bật nhảy.", fix: "Đi bộ thả lỏng và hít thở sâu tối thiểu 1 phút sau bài tập." }
        ],
        mistakes: [
          { mistake: "Tiếp đất cứng bằng cả gót chân gây đau cổ chân", fix: "Đáp mềm bằng nửa bàn chân trước kèm chùng gối giảm chấn." },
          { mistake: "Nín thở khi bật nhảy tốc độ nhanh", fix: "Hít vào lúc mở tay - thở ra lúc khép tay đều đặn." }
        ],
        criteria: [
          { label: "Tiếp đất đàn hồi mũi chân, gối mở đúng trục mũi chân", maxPoints: 4 },
          { label: "Phối hợp vòng cung tay và bật tách chân đúng nhịp", maxPoints: 3 },
          { label: "Duy trì nhịp thở đều và hồi tĩnh đúng kỹ thuật", maxPoints: 3 }
        ]
      }
    ],
    lessonPlans: [
      {
        id: "lp_1", sportId: "badminton", grade: "11", week: "Tuần 1", periodsPerWeek: 2,
        title: "Tuần 1 (2 tiết / tuần): Giao cầu thuận tay & Bật nhảy đập cầu qua lưới",
        teacherName: "Thầy Nguyễn Minh Tuấn",
        objectives: "Học sinh nắm vững cầm vợt chữ V, phân tích chuẩn 3 pha động tác trên sân khấu 3D và đạt tối thiểu 7/10 quả giao cầu sâu sân.",
        session1: "Khởi động xoay khớp cổ tay – vai – hông (5 phút). Quan sát mô phỏng 3D tốc độ 0.5x và góc độ khớp ở Pha 1 – Pha 2 – Pha 3 (20 phút). Tập mô phỏng không cầu theo nhịp đếm và sửa lỗi cầm vợt kiểu chảo (20 phút).",
        session2: "Khởi động bước lướt ngang 4 góc sân (5 phút). Thực hành theo cặp giao cầu thuận tay qua lưới 1.55m (20 phút). Học sinh tự tập và chấm điểm thực hành thang 10 đồng bộ về bảng giáo viên (15 phút). Hồi tĩnh giãn cơ vai (5 phút).",
        updatedAt: "2026-12-12"
      },
      {
        id: "lp_2", sportId: "basketball", grade: "10", week: "Tuần 2", periodsPerWeek: 2,
        title: "Tuần 2 (2 tiết / tuần): Bật nhảy ném rổ một tay góc khuỷu 90°",
        teacherName: "Cô Đặng Thu Hà",
        objectives: "Dựng chuẩn góc khuỷu tay 90° thẳng trục vành rổ, kiểm soát độ xoáy ngược khi gập cổ tay và hoàn thành 2 tổ ném phạt thực hành.",
        session1: "Khởi động cảm giác bóng bằng đầu ngón tay (8 phút). Phân tích góc khuỷu 90° và quỹ đạo cầu vồng trên sân khấu 3D Three.js (17 phút). Tập dáng ném tại chỗ một tay trước gương và chỉnh trục gối – khuỷu (20 phút).",
        session2: "Ôn tập nhồi bóng thấp tay chuyển hướng (8 phút). Thực hành ném rổ một tay cự ly trung bình và chấm tiêu chí thực hành trên sân (27 phút). Giãn cơ bắp chân, hít thở hồi tĩnh (10 phút).",
        updatedAt: "2026-12-12"
      },
      {
        id: "lp_3", sportId: "athletics", grade: "12", week: "Tuần 3", periodsPerWeek: 2,
        title: "Tuần 3 (2 tiết / tuần): Xuất phát thấp góc lao 45° & Chạy nước rút",
        teacherName: "Thầy Nguyễn Minh Tuấn",
        objectives: "Thực hiện đúng 3 khẩu lệnh Vào chỗ – Sẵn sàng – Chạy, góc gối 90°/120° và giữ thân nghiêng lao 45° trong 20m đầu.",
        session1: "Khởi động nâng cao đùi, đạp sau (8 phút). Quan sát góc nghiêng thân 45° trên mô phỏng 3D góc ngang và chỉnh bàn đạp phù hợp chiều cao (22 phút). Thực hành lệnh xuất phát tại chỗ không phạm vạch (15 phút).",
        session2: "Chạy lao 20m và 30m theo còi trên đường chạy 6 làn Tartan (25 phút). Bấm giờ kiểm tra kỹ thuật đánh tay 90° và chấm điểm thực hành (15 phút). Đi bộ điều hòa hồi tĩnh (5 phút).",
        updatedAt: "2026-12-13"
      }
    ],
    practiceScores: [
      { id: "ps_1", studentId: "u_hs_1", studentName: "Lê Hoàng Nam", className: "11A1", sportId: "badminton", lessonId: "ls_bad_1", lessonTitle: "Giao cầu thuận tay thấp tay", durationSec: 420, selfScore: 8.6, autoFeedback: "Cầm vợt chữ V đúng tư thế, chuyển trọng tâm khá mượt. Cần chú ý thu hồi vợt nhanh hơn sau khi cầu rời mặt vợt.", teacherScore: 8.8, teacherComment: "Động tác giao cầu ổn định, giữ điểm chạm dưới thắt lưng rất tốt.", criteriaScores: [2.8, 3.5, 2.5], status: "graded", date: "2026-12-10" },
      { id: "ps_2", studentId: "u_hs_1", studentName: "Lê Hoàng Nam", className: "11A1", sportId: "basketball", lessonId: "ls_bk_1", lessonTitle: "Bật nhảy ném rổ một tay trên vai (Góc khuỷu 90°)", durationSec: 480, selfScore: 8.2, autoFeedback: "Dựng góc khuỷu 90° chuẩn trục rổ, quỹ đạo bóng vòng cung tốt. Cần giữ dáng cổ tay lâu hơn sau khi rời bóng.", teacherScore: null, teacherComment: "", criteriaScores: [], status: "pending", date: "2026-12-12" },
      { id: "ps_3", studentId: "u_hs_1", studentName: "Lê Hoàng Nam", className: "11A1", sportId: "football", lessonId: "ls_fb_1", lessonTitle: "Chuyền bóng lòng bàn chân chuẩn xác", durationSec: 390, selfScore: 8.0, autoFeedback: "Đặt chân trụ sát bóng chuẩn xác, đường chuyền sệt tốt.", teacherScore: 8.4, teacherComment: "Khóa cổ chân chắc chắn, bóng đi đúng tâm. Phát huy thêm chân không thuận.", criteriaScores: [2.6, 3.4, 2.4], status: "graded", date: "2026-12-11" },
      { id: "ps_4", studentId: "u_hs_4", studentName: "Trần Khánh Linh", className: "11A1", sportId: "volleyball", lessonId: "ls_vb_1", lessonTitle: "Hạ trọng tâm đệm bóng thấp tay (Bắt bước một)", durationSec: 460, selfScore: 8.5, autoFeedback: "Mặt phẳng cẳng tay khóa thẳng vững vàng, lực đẩy từ gối đều.", teacherScore: null, teacherComment: "", criteriaScores: [], status: "pending", date: "2026-12-12" },
      { id: "ps_5", studentId: "u_hs_2", studentName: "Nguyễn Thảo Vy", className: "10A2", sportId: "aerobics", lessonId: "ls_ae_1", lessonTitle: "Bước chữ V (V-Step) kết hợp đánh tay 4 nhịp", durationSec: 540, selfScore: 9.1, autoFeedback: "Đúng phách nhạc 4/4, biên độ đánh tay rõ và giữ trục lưng rất đẹp.", teacherScore: 9.3, teacherComment: "Thực hiện bài rất năng động, bước chữ V sắc nét.", criteriaScores: [3.8, 2.8, 2.7], status: "graded", date: "2026-12-12" }
    ],
    trainingLogs: [
      { id: "tl_1", studentId: "u_hs_1", sportId: "badminton", date: "2026-12-12", durationMin: 30, focus: "Tập bật nhảy Smash và thu hồi trung tâm sân", feeling: "Sung sức", notes: "Hoàn thành 4 hiệp x 10 pha bật đập cầu, cổ tay phát lực gọn và tiếp đất êm hơn." },
      { id: "tl_2", studentId: "u_hs_1", sportId: "athletics", date: "2026-12-11", durationMin: 25, focus: "Xuất phát thấp và lao góc 45° cự ly 30m", feeling: "Rất tốt", notes: "Giữ góc gối 90° ổn định khi Sẵn sàng, không bị bật đứng sớm ở 5 bước đầu." },
      { id: "tl_3", studentId: "u_hs_1", sportId: "shuttlecock", date: "2026-12-10", durationMin: 20, focus: "Tâng cầu mu bàn chân liên tiếp bằng cả hai chân", feeling: "Bình thường", notes: "Đạt chuỗi 30 nhịp chân phải và 16 nhịp chân trái không rơi cầu." }
    ],
    tournaments: [
      { id: "tn_1", name: "Giải Cầu lông Hội khỏe Phù Đổng cấp trường", sportId: "badminton", date: "2026-12-20", time: "07:30", venue: "Nhà thi đấu thảm xanh lục bảo", teams: "Khối 10 vs Khối 11 (Đơn nam & Đôi nam nữ)", status: "Sắp diễn ra", result: "Chưa thi đấu" },
      { id: "tn_2", name: "Giao hữu Bóng rổ 3x3 Khối 11", sportId: "basketball", date: "2026-12-18", time: "15:30", venue: "Nhà thi đấu sàn gỗ sồi số 1", teams: "11A1 vs 11A2", status: "Đang mở đăng ký", result: "Chưa thi đấu" },
      { id: "tn_3", name: "Tuyển chọn chạy 100m Đội tuyển Điền kinh trường", sportId: "athletics", date: "2026-12-15", time: "08:00", venue: "Đường chạy 6 làn phủ Tartan đỏ", teams: "Đại diện các lớp Khối 10 - 11 - 12", status: "Đã hoàn thành", result: "Top 6 đạt chuẩn dưới 12.5 giây" }
    ],
    notifications: [
      { id: "nt_1", title: "Lịch kiểm tra thực hành Cầu lông tuần tới (2 tiết / tuần)", message: "Các lớp 11A1, 11A2 hoàn thành Tiết 1 mô phỏng 3D và chuẩn bị vợt cho Tiết 2 thực hành giao cầu thuận tay tại Nhà thi đấu.", category: "Kiểm tra", author: "Thầy Nguyễn Minh Tuấn", targetRole: "all", date: "2026-12-12", read: false },
      { id: "nt_2", title: "Nâng cấp sân khấu 3D & Bức tranh 7 môn GDTC THPT", message: "Quản trị viên đã đồng bộ bản đồ sân bãi SVG và hiệu ứng thời tiết 4 mùa cho toàn bộ 7 môn (định mức 2 tiết / tuần).", category: "Hệ thống", author: "Trần Quốc Bảo", targetRole: "all", date: "2026-12-12", read: false },
      { id: "nt_3", title: "Mở đăng ký Giải Bóng rổ 3x3 & Cầu lông cấp trường", message: "Lớp trưởng nộp danh sách đội hình thi đấu về Tổ Thể dục trước 16/12.", category: "Giải đấu", author: "Cô Đặng Thu Hà", targetRole: "all", date: "2026-12-11", read: true }
    ]
  };

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function isPagesPath() {
    return window.location.pathname.replace(/\\/g, "/").indexOf("/pages/") !== -1;
  }

  function readKey(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return clone(fallback);
      }
      return JSON.parse(raw);
    } catch (e) {
      return clone(fallback);
    }
  }

  function writeKey(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      return false;
    }
    return true;
  }

  function ensureSeeded() {
    const currentSchema = localStorage.getItem(SCHEMA_KEY);
    if (currentSchema !== SCHEMA_VERSION) {
      Object.keys(KEYS).forEach(function (name) {
        writeKey(KEYS[name], DEFAULT_DB[name]);
      });
      localStorage.setItem(SCHEMA_KEY, SCHEMA_VERSION);
      return;
    }
    Object.keys(KEYS).forEach(function (name) {
      if (!localStorage.getItem(KEYS[name])) {
        writeKey(KEYS[name], DEFAULT_DB[name]);
      }
    });
  }

  function syncFromDbJson() {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;
    if (localStorage.getItem("sportcoach_db_v3_loaded") === "1") return;
    const url = isPagesPath() ? "../db.json" : "db.json";
    fetch(url)
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (json) {
        if (!json) return;
        Object.keys(KEYS).forEach(function (name) {
          if (json[name] && !localStorage.getItem(KEYS[name])) {
            writeKey(KEYS[name], json[name]);
          }
        });
        localStorage.setItem("sportcoach_db_v3_loaded", "1");
      })
      .catch(function () {});
  }

  function uid(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  const COURT_LABELS = {
    badminton: "Sân cầu lông",
    football: "Sân bóng đá",
    basketball: "Sân bóng rổ",
    volleyball: "Sân bóng chuyền",
    athletics: "Đường chạy điền kinh",
    shuttlecock: "Sân đá cầu",
    aerobics: "Sàn thể dục nhịp điệu"
  };

  function getCourtTypeLabel(type) {
    return COURT_LABELS[type] || "Sân đa năng";
  }

  function escapeXml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getZoneCoords(zone, index) {
    const offset = (index % 4) * 26 - 30;
    if (zone === "Giữa sân") return { x: 260 + (index % 3 - 1) * 32, y: 145 + Math.floor(index / 3) * 28 - 10 };
    if (zone === "Cuối sân") return { x: index % 2 === 0 ? 58 : 462, y: 145 + (index > 1 ? 30 : 0) };
    if (zone === "Biên trái") return { x: 260 + offset, y: 42 };
    if (zone === "Biên phải") return { x: 260 + offset, y: 248 };
    if (zone === "Biên trái & phải") return { x: 260 + (index % 2 === 0 ? -18 : 18), y: index % 2 === 0 ? 44 : 246 };
    if (zone === "Góc sân") {
      const corners = [{ x: 64, y: 50 }, { x: 456, y: 50 }, { x: 64, y: 240 }, { x: 456, y: 240 }];
      return corners[index % 4];
    }
    return { x: 140 + (index % 4) * 80, y: 145 };
  }

  const SCENE_PALETTES = {
    badminton: { sky1: "#022c22", sky2: "#065f46", sky3: "#34d399", sun: "#a7f3d0", floor1: "#064e3b", floor2: "#059669", accent: "#fde047", ray: "rgba(167,243,208,0.22)" },
    football: { sky1: "#0c4a6e", sky2: "#0284c7", sky3: "#fde68a", sun: "#fef08a", floor1: "#14532d", floor2: "#16a34a", accent: "#facc15", ray: "rgba(254,240,138,0.28)" },
    basketball: { sky1: "#431407", sky2: "#9a3412", sky3: "#fb923c", sun: "#fed7aa", floor1: "#7c2d12", floor2: "#ea580c", accent: "#fde047", ray: "rgba(253,186,116,0.28)" },
    volleyball: { sky1: "#082f49", sky2: "#0284c7", sky3: "#bae6fd", sun: "#fef08a", floor1: "#0c4a6e", floor2: "#d97706", accent: "#f59e0b", ray: "rgba(254,240,138,0.26)" },
    athletics: { sky1: "#450a0a", sky2: "#991b1b", sky3: "#fb923c", sun: "#fef08a", floor1: "#7f1d1d", floor2: "#dc2626", accent: "#facc15", ray: "rgba(253,224,71,0.26)" },
    shuttlecock: { sky1: "#134e4a", sky2: "#0d9488", sky3: "#fef08a", sun: "#fef9c3", floor1: "#115e59", floor2: "#0f766e", accent: "#eab308", ray: "rgba(254,249,195,0.28)" },
    aerobics: { sky1: "#500724", sky2: "#9d174d", sky3: "#7c3aed", sun: "#fbcfe8", floor1: "#4c1d95", floor2: "#db2777", accent: "#f472b6", ray: "rgba(244,114,182,0.28)" }
  };

  function renderSportSceneSVG(sportId, mode) {
    const id = SCENE_PALETTES[sportId] ? sportId : "badminton";
    const p = SCENE_PALETTES[id];
    const uidKey = id + "_" + (mode || "bg") + "_" + Math.floor(Math.random() * 9999);

    if (mode === "fg") {
      let fgArt = "";
      if (id === "badminton") {
        fgArt =
          '<path d="M 110 215 Q 290 62 565 162" fill="none" stroke="url(#tr_' + uidKey + ')" stroke-width="5" stroke-linecap="round"></path>' +
          '<path d="M 110 215 Q 290 78 565 162" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="10 8" opacity="0.7"></path>' +
          '<g transform="translate(215,122)" fill="#021812" stroke="#6ee7b7" stroke-width="2">' +
          '<circle cx="14" cy="14" r="11"></circle>' +
          '<path d="M 12 26 L 2 68 L 24 108 M 2 68 L -22 104 M 12 34 L 46 6 M 12 36 L -18 52" fill="none" stroke="#021812" stroke-width="11" stroke-linecap="round"></path>' +
          '<path d="M 12 26 L 2 68 L 24 108 M 2 68 L -22 104 M 12 34 L 46 6 M 12 36 L -18 52" fill="none" stroke="#6ee7b7" stroke-width="2.5" stroke-linecap="round"></path>' +
          '<line x1="46" y1="6" x2="72" y2="-16" stroke="#fde047" stroke-width="3.5"></line>' +
          '<ellipse cx="82" cy="-24" rx="18" ry="11" transform="rotate(-38 82 -24)" fill="rgba(255,255,255,0.22)" stroke="#fde047" stroke-width="2.5"></ellipse>' +
          '</g>' +
          '<g transform="translate(558,158)"><polygon points="-14,-8 6,0 -14,8" fill="#ffffff"></polygon><circle cx="6" cy="0" r="6" fill="#fde047"></circle></g>';
      } else if (id === "football") {
        fgArt =
          '<path d="M 245 274 Q 415 160 572 195" fill="none" stroke="url(#tr_' + uidKey + ')" stroke-width="7" stroke-linecap="round"></path>' +
          '<g transform="translate(178,162)">' +
          '<circle cx="18" cy="14" r="11" fill="#052e16" stroke="#86efac" stroke-width="2"></circle>' +
          '<path d="M 16 26 L 8 70 L -20 112 M 8 70 L 54 96 M 16 36 L 44 52 M 16 36 L -18 48" fill="none" stroke="#052e16" stroke-width="12" stroke-linecap="round"></path>' +
          '<path d="M 16 26 L 8 70 L -20 112 M 8 70 L 54 96 M 16 36 L 44 52 M 16 36 L -18 48" fill="none" stroke="#86efac" stroke-width="2.4" stroke-linecap="round"></path>' +
          '</g>' +
          '<circle cx="568" cy="195" r="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"></circle>' +
          '<circle cx="568" cy="195" r="24" fill="none" stroke="#fde047" stroke-width="2" opacity="0.65"></circle>';
      } else if (id === "basketball") {
        fgArt =
          '<path d="M 238 118 Q 395 28 530 132" fill="none" stroke="url(#tr_' + uidKey + ')" stroke-width="7" stroke-linecap="round"></path>' +
          '<g transform="translate(185,112)">' +
          '<circle cx="18" cy="16" r="11" fill="#290c02" stroke="#fdba74" stroke-width="2"></circle>' +
          '<path d="M 18 28 L 14 78 L 6 128 M 14 78 L 28 124 M 18 36 L 46 8 M 18 38 L 32 16" fill="none" stroke="#290c02" stroke-width="12" stroke-linecap="round"></path>' +
          '<path d="M 18 28 L 14 78 L 6 128 M 14 78 L 28 124 M 18 36 L 46 8" fill="none" stroke="#fdba74" stroke-width="2.4" stroke-linecap="round"></path>' +
          '</g>' +
          '<circle cx="528" cy="132" r="15" fill="#f97316" stroke="#431407" stroke-width="2.5"></circle>' +
          '<circle cx="528" cy="132" r="26" fill="none" stroke="#fde047" stroke-width="2.2" opacity="0.7"></circle>';
      } else if (id === "volleyball") {
        fgArt =
          '<path d="M 280 112 Q 430 148 565 256" fill="none" stroke="url(#tr_' + uidKey + ')" stroke-width="6" stroke-linecap="round"></path>' +
          '<circle cx="282" cy="112" r="26" fill="none" stroke="#fde047" stroke-width="2.6" opacity="0.8"></circle>' +
          '<g transform="translate(218,118)">' +
          '<circle cx="20" cy="14" r="11" fill="#082f49" stroke="#7dd3fc" stroke-width="2"></circle>' +
          '<path d="M 18 26 L 10 72 L -8 114 M 10 72 L 28 112 M 18 34 L 54 0 M 18 36 L -14 54" fill="none" stroke="#082f49" stroke-width="12" stroke-linecap="round"></path>' +
          '<path d="M 18 26 L 10 72 L -8 114 M 10 72 L 28 112 M 18 34 L 54 0" fill="none" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round"></path>' +
          '</g>' +
          '<circle cx="562" cy="252" r="14" fill="#fef08a" stroke="#0284c7" stroke-width="3"></circle>';
      } else if (id === "athletics") {
        fgArt =
          '<line x1="30" y1="150" x2="220" y2="150" stroke="#fde047" stroke-width="3" opacity="0.7"></line>' +
          '<line x1="10" y1="184" x2="250" y2="184" stroke="#ffffff" stroke-width="2.5" opacity="0.55"></line>' +
          '<line x1="50" y1="220" x2="260" y2="220" stroke="#fca5a5" stroke-width="3" opacity="0.7"></line>' +
          '<g transform="translate(265,148)">' +
          '<circle cx="48" cy="14" r="11" fill="#2a0606" stroke="#fca5a5" stroke-width="2"></circle>' +
          '<path d="M 42 26 L 10 68 L -38 112 M 10 68 L 56 84 L 44 126 M 34 36 L 76 24 M 34 36 L -12 52" fill="none" stroke="#2a0606" stroke-width="12" stroke-linecap="round"></path>' +
          '<path d="M 42 26 L 10 68 L -38 112 M 10 68 L 56 84 L 44 126 M 34 36 L 76 24" fill="none" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"></path>' +
          '</g>';
      } else if (id === "shuttlecock") {
        fgArt =
          '<path d="M 278 228 Q 415 80 562 178" fill="none" stroke="url(#tr_' + uidKey + ')" stroke-width="5.5" stroke-linecap="round"></path>' +
          '<g transform="translate(198,150)">' +
          '<circle cx="16" cy="16" r="11" fill="#042f2e" stroke="#5eead4" stroke-width="2"></circle>' +
          '<path d="M 16 28 L 14 78 L 6 128 M 14 78 L 66 56 M 16 40 L -18 56 M 16 40 L 48 28" fill="none" stroke="#042f2e" stroke-width="12" stroke-linecap="round"></path>' +
          '<path d="M 16 28 L 14 78 L 6 128 M 14 78 L 66 56 M 16 40 L 48 28" fill="none" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"></path>' +
          '</g>' +
          '<g transform="translate(558,176)"><polygon points="-14,-9 6,0 -14,9" fill="#fde047"></polygon><circle cx="6" cy="0" r="6" fill="#f43f5e"></circle></g>';
      } else {
        fgArt =
          '<path d="M 40 245 Q 190 165 320 235 T 600 220" fill="none" stroke="url(#tr_' + uidKey + ')" stroke-width="5" opacity="0.85"></path>' +
          '<ellipse cx="320" cy="285" rx="135" ry="26" fill="none" stroke="#f9a8d4" stroke-width="2.5" opacity="0.75"></ellipse>' +
          '<g transform="translate(298,128)">' +
          '<circle cx="22" cy="14" r="11" fill="#2e051a" stroke="#fbcfe8" stroke-width="2"></circle>' +
          '<path d="M 22 26 L 22 76 L -12 126 M 22 76 L 56 126 M 22 36 L -22 -4 M 22 36 L 66 -4" fill="none" stroke="#2e051a" stroke-width="12" stroke-linecap="round"></path>' +
          '<path d="M 22 26 L 22 76 L -12 126 M 22 76 L 56 126 M 22 36 L -22 -4 M 22 36 L 66 -4" fill="none" stroke="#f9a8d4" stroke-width="2.6" stroke-linecap="round"></path>' +
          '</g>';
      }
      return (
        '<svg class="scenic-svg-fg" viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' +
        '<defs><linearGradient id="tr_' + uidKey + '" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="' + p.accent + '" stop-opacity="0.15"></stop><stop offset="60%" stop-color="' + p.accent + '" stop-opacity="0.95"></stop><stop offset="100%" stop-color="#ffffff" stop-opacity="1"></stop></linearGradient></defs>' +
        fgArt +
        '</svg>'
      );
    }

    const isVista = mode === "vista";
    const vw = isVista ? 1440 : 640;
    const vh = isVista ? 460 : 360;
    const hy = isVista ? 250 : 210;

    let landmark = "";
    if (id === "badminton") {
      landmark =
        '<polygon points="' + (vw * 0.14) + ',0 ' + (vw * 0.36) + ',' + vh + ' ' + (vw * 0.02) + ',' + vh + '" fill="' + p.ray + '"></polygon>' +
        '<polygon points="' + (vw * 0.86) + ',0 ' + (vw * 0.98) + ',' + vh + ' ' + (vw * 0.64) + ',' + vh + '" fill="' + p.ray + '"></polygon>' +
        '<line x1="0" y1="' + (hy + 42) + '" x2="' + vw + '" y2="' + (hy + 42) + '" stroke="#ffffff" stroke-width="2.2" opacity="0.65"></line>' +
        '<line x1="' + (vw * 0.12) + '" y1="' + vh + '" x2="' + (vw * 0.34) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2" opacity="0.65"></line>' +
        '<line x1="' + (vw * 0.88) + '" y1="' + vh + '" x2="' + (vw * 0.66) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2" opacity="0.65"></line>' +
        '<rect x="' + (vw * 0.56) + '" y="' + (hy - 48) + '" width="4" height="104" fill="#e2e8f0"></rect>' +
        '<rect x="' + (vw * 0.56) + '" y="' + (hy - 46) + '" width="' + (vw * 0.32) + '" height="48" fill="rgba(255,255,255,0.16)" stroke="#fde047" stroke-width="2"></rect>';
    } else if (id === "football") {
      landmark =
        '<g opacity="0.24">' +
        '<polygon points="0,' + hy + ' ' + vw + ',' + hy + ' ' + vw + ',' + (hy + 28) + ' 0,' + (hy + 28) + '" fill="#ffffff"></polygon>' +
        '<polygon points="0,' + (hy + 60) + ' ' + vw + ',' + (hy + 60) + ' ' + vw + ',' + (hy + 94) + ' 0,' + (hy + 94) + '" fill="#ffffff"></polygon>' +
        '</g>' +
        '<line x1="' + (vw * 0.1) + '" y1="' + vh + '" x2="' + (vw * 0.38) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2.5" opacity="0.7"></line>' +
        '<line x1="' + (vw * 0.9) + '" y1="' + vh + '" x2="' + (vw * 0.62) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2.5" opacity="0.7"></line>' +
        '<rect x="' + (vw * 0.72) + '" y="' + (hy - 62) + '" width="' + (vw * 0.2) + '" height="78" fill="rgba(255,255,255,0.14)" stroke="#ffffff" stroke-width="3.5"></rect>';
    } else if (id === "basketball") {
      landmark =
        '<path d="M ' + (vw * 0.14) + ' ' + vh + ' Q ' + (vw * 0.5) + ' ' + (hy - 18) + ' ' + (vw * 0.86) + ' ' + vh + '" fill="none" stroke="#ffffff" stroke-width="2.6" opacity="0.72"></path>' +
        '<line x1="' + (vw * 0.84) + '" y1="' + (hy - 95) + '" x2="' + (vw * 0.84) + '" y2="' + (hy + 44) + '" stroke="#94a3b8" stroke-width="6"></line>' +
        '<rect x="' + (vw * 0.79) + '" y="' + (hy - 115) + '" width="44" height="62" rx="4" fill="rgba(255,255,255,0.28)" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<ellipse cx="' + (vw * 0.77) + '" cy="' + (hy - 68) + '" rx="22" ry="6" fill="none" stroke="#facc15" stroke-width="3.5"></ellipse>';
    } else if (id === "volleyball") {
      landmark =
        '<line x1="' + (vw * 0.08) + '" y1="' + vh + '" x2="' + (vw * 0.35) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2.4" opacity="0.7"></line>' +
        '<line x1="' + (vw * 0.92) + '" y1="' + vh + '" x2="' + (vw * 0.65) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2.4" opacity="0.7"></line>' +
        '<rect x="' + (vw * 0.48) + '" y="' + (hy - 92) + '" width="5" height="146" fill="#ffffff"></rect>' +
        '<rect x="' + (vw * 0.48) + '" y="' + (hy - 88) + '" width="' + (vw * 0.46) + '" height="54" fill="rgba(255,255,255,0.2)" stroke="#ffffff" stroke-width="2.5"></rect>';
    } else if (id === "athletics") {
      landmark =
        '<line x1="0" y1="' + (hy + 22) + '" x2="' + vw + '" y2="' + (hy + 22) + '" stroke="#ffffff" stroke-width="2" opacity="0.72"></line>' +
        '<line x1="0" y1="' + (hy + 52) + '" x2="' + vw + '" y2="' + (hy + 52) + '" stroke="#ffffff" stroke-width="2" opacity="0.72"></line>' +
        '<line x1="0" y1="' + (hy + 86) + '" x2="' + vw + '" y2="' + (hy + 86) + '" stroke="#ffffff" stroke-width="2.2" opacity="0.78"></line>' +
        '<line x1="0" y1="' + (hy + 122) + '" x2="' + vw + '" y2="' + (hy + 122) + '" stroke="#ffffff" stroke-width="2.4" opacity="0.82"></line>' +
        '<line x1="' + (vw * 0.24) + '" y1="' + hy + '" x2="' + (vw * 0.16) + '" y2="' + vh + '" stroke="#fde047" stroke-width="4.5"></line>';
    } else if (id === "shuttlecock") {
      landmark =
        '<line x1="' + (vw * 0.12) + '" y1="' + vh + '" x2="' + (vw * 0.36) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2.2" opacity="0.7"></line>' +
        '<line x1="' + (vw * 0.88) + '" y1="' + vh + '" x2="' + (vw * 0.64) + '" y2="' + hy + '" stroke="#ffffff" stroke-width="2.2" opacity="0.7"></line>' +
        '<rect x="' + (vw * 0.56) + '" y="' + (hy - 56) + '" width="4.5" height="114" fill="#fef08a"></rect>' +
        '<rect x="' + (vw * 0.56) + '" y="' + (hy - 54) + '" width="' + (vw * 0.36) + '" height="48" fill="rgba(255,255,255,0.18)" stroke="#fde047" stroke-width="2.2"></rect>';
    } else {
      landmark =
        '<polygon points="' + (vw * 0.22) + ',0 ' + (vw * 0.44) + ',' + vh + ' ' + (vw * 0.08) + ',' + vh + '" fill="rgba(244,114,182,0.26)"></polygon>' +
        '<polygon points="' + (vw * 0.78) + ',0 ' + (vw * 0.92) + ',' + vh + ' ' + (vw * 0.56) + ',' + vh + '" fill="rgba(167,139,250,0.28)"></polygon>' +
        '<path d="M 0 ' + (hy + 55) + ' Q ' + (vw * 0.25) + ' ' + (hy + 10) + ' ' + (vw * 0.5) + ' ' + (hy + 55) + ' T ' + vw + ' ' + (hy + 55) + '" fill="none" stroke="#fbcfe8" stroke-width="2.8" opacity="0.75"></path>';
    }

    return (
      '<svg class="scenic-svg-bg" viewBox="0 0 ' + vw + ' ' + vh + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<linearGradient id="sky_' + uidKey + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + p.sky1 + '"></stop>' +
      '<stop offset="56%" stop-color="' + p.sky2 + '"></stop>' +
      '<stop offset="100%" stop-color="' + p.sky3 + '"></stop>' +
      '</linearGradient>' +
      '<linearGradient id="fl_' + uidKey + '" x1="0%" y1="0%" x2="0%" y2="100%">' +
      '<stop offset="0%" stop-color="' + p.floor1 + '"></stop>' +
      '<stop offset="100%" stop-color="' + p.floor2 + '"></stop>' +
      '</linearGradient>' +
      '<radialGradient id="sun_' + uidKey + '" cx="76%" cy="28%" r="34%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"></stop>' +
      '<stop offset="35%" stop-color="' + p.sun + '" stop-opacity="0.55"></stop>' +
      '<stop offset="100%" stop-color="' + p.sun + '" stop-opacity="0"></stop>' +
      '</radialGradient>' +
      '</defs>' +
      '<rect x="0" y="0" width="' + vw + '" height="' + (hy + 12) + '" fill="url(#sky_' + uidKey + ')"></rect>' +
      '<rect x="0" y="0" width="' + vw + '" height="' + (hy + 12) + '" fill="url(#sun_' + uidKey + ')"></rect>' +
      '<polygon points="' + (vw * 0.78) + ',0 ' + (vw * 0.25) + ',' + vh + ' ' + (vw * 0.05) + ',' + vh + '" fill="' + p.ray + '"></polygon>' +
      '<polygon points="' + (vw * 0.84) + ',0 ' + (vw * 0.56) + ',' + vh + ' ' + (vw * 0.42) + ',' + vh + '" fill="' + p.ray + '"></polygon>' +
      '<g fill="#ffffff" opacity="0.24">' +
      '<ellipse cx="' + (vw * 0.22) + '" cy="' + (hy * 0.46) + '" rx="' + (vw * 0.14) + '" ry="26"></ellipse>' +
      '<ellipse cx="' + (vw * 0.30) + '" cy="' + (hy * 0.42) + '" rx="' + (vw * 0.10) + '" ry="22"></ellipse>' +
      '<ellipse cx="' + (vw * 0.68) + '" cy="' + (hy * 0.54) + '" rx="' + (vw * 0.16) + '" ry="24"></ellipse>' +
      '</g>' +
      '<path d="M 0 ' + hy + ' L ' + (vw * 0.18) + ' ' + (hy - 34) + ' L ' + (vw * 0.48) + ' ' + (hy - 22) + ' L ' + (vw * 0.82) + ' ' + (hy - 38) + ' L ' + vw + ' ' + (hy - 12) + ' L ' + vw + ' ' + hy + ' Z" fill="rgba(2,6,23,0.34)"></path>' +
      '<rect x="0" y="' + hy + '" width="' + vw + '" height="' + (vh - hy) + '" fill="url(#fl_' + uidKey + ')"></rect>' +
      landmark +
      '</svg>'
    );
  }

  function renderSeasonMiniSVG(seasonId) {
    if (seasonId === "spring") {
      return (
        '<svg class="season-mini-svg" viewBox="0 0 280 96" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="sp_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#be185d"></stop><stop offset="52%" stop-color="#f43f5e"></stop><stop offset="100%" stop-color="#f59e0b"></stop></linearGradient></defs>' +
        '<rect width="280" height="96" fill="url(#sp_bg)"></rect>' +
        '<circle cx="232" cy="24" r="24" fill="#fef08a" opacity="0.45"></circle>' +
        '<polygon points="232,0 130,96 76,96" fill="rgba(255,241,242,0.22)"></polygon>' +
        '<path d="M0 78 Q72 52 150 74 T280 68 L280 96 L0 96 Z" fill="#881337" opacity="0.55"></path>' +
        '<circle cx="48" cy="28" r="7" fill="#fbcfe8"></circle><circle cx="96" cy="46" r="5" fill="#fde047"></circle><circle cx="154" cy="24" r="6" fill="#fbcfe8"></circle><circle cx="192" cy="52" r="5" fill="#fde047"></circle>' +
        '</svg>'
      );
    }
    if (seasonId === "summer") {
      return (
        '<svg class="season-mini-svg" viewBox="0 0 280 96" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="su_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284c7"></stop><stop offset="56%" stop-color="#059669"></stop><stop offset="100%" stop-color="#eab308"></stop></linearGradient></defs>' +
        '<rect width="280" height="96" fill="url(#su_bg)"></rect>' +
        '<circle cx="38" cy="18" r="26" fill="#fef9c3" opacity="0.6"></circle>' +
        '<polygon points="32,0 156,96 98,96" fill="rgba(254,249,195,0.25)"></polygon>' +
        '<path d="M0 72 L280 68 L280 96 L0 96 Z" fill="#064e3b" opacity="0.65"></path>' +
        '<circle cx="118" cy="30" r="9" fill="#fef08a" opacity="0.5"></circle><circle cx="186" cy="44" r="12" fill="#bae6fd" opacity="0.45"></circle><circle cx="238" cy="24" r="7" fill="#fde047" opacity="0.6"></circle>' +
        '</svg>'
      );
    }
    if (seasonId === "autumn") {
      return (
        '<svg class="season-mini-svg" viewBox="0 0 280 96" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="au_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c2d12"></stop><stop offset="52%" stop-color="#ea580c"></stop><stop offset="100%" stop-color="#f59e0b"></stop></linearGradient></defs>' +
        '<rect width="280" height="96" fill="url(#au_bg)"></rect>' +
        '<circle cx="218" cy="48" r="28" fill="#fde68a" opacity="0.55"></circle>' +
        '<path d="M0 74 Q88 54 176 74 T280 66 L280 96 L0 96 Z" fill="#431407" opacity="0.62"></path>' +
        '<polygon points="62,24 68,36 56,36" fill="#fde047"></polygon><polygon points="132,38 140,52 124,52" fill="#fb923c"></polygon><polygon points="184,22 192,34 176,34" fill="#fde047"></polygon>' +
        '</svg>'
      );
    }
    return (
      '<svg class="season-mini-svg" viewBox="0 0 280 96" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="wi_bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"></stop><stop offset="55%" stop-color="#0284c7"></stop><stop offset="100%" stop-color="#94a3b8"></stop></linearGradient></defs>' +
      '<rect width="280" height="96" fill="url(#wi_bg)"></rect>' +
      '<path d="M0 74 Q74 56 154 74 T280 66 L280 96 L0 96 Z" fill="#e0f2fe" opacity="0.48"></path>' +
      '<circle cx="52" cy="24" r="4" fill="#ffffff"></circle><circle cx="112" cy="42" r="5" fill="#e0f2fe"></circle><circle cx="168" cy="22" r="4" fill="#ffffff"></circle><circle cx="226" cy="36" r="5.5" fill="#ffffff"></circle><circle cx="84" cy="18" r="2.5" fill="#bae6fd"></circle>' +
      '</svg>'
    );
  }

  function renderCourtSVG(court, sportName) {
    const cfg = court || { type: "badminton", length: 13.4, width: 6.1, surface: "Sân chuẩn", equipment: [] };
    const type = cfg.type || "badminton";
    const len = Number(cfg.length) || 13.4;
    const wid = Number(cfg.width) || 6.1;
    const eqList = Array.isArray(cfg.equipment) ? cfg.equipment : [];

    let bgFill = "#065f46";
    let borderFill = "#022c22";
    let courtLines = "";

    if (type === "badminton") {
      bgFill = "#059669";
      borderFill = "#064e3b";
      courtLines =
        '<rect x="44" y="34" width="432" height="222" fill="none" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<rect x="44" y="52" width="432" height="186" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.9"></rect>' +
        '<line x1="74" y1="34" x2="74" y2="256" stroke="#ffffff" stroke-width="1.6"></line>' +
        '<line x1="446" y1="34" x2="446" y2="256" stroke="#ffffff" stroke-width="1.6"></line>' +
        '<line x1="196" y1="34" x2="196" y2="256" stroke="#ffffff" stroke-width="1.8"></line>' +
        '<line x1="324" y1="34" x2="324" y2="256" stroke="#ffffff" stroke-width="1.8"></line>' +
        '<line x1="44" y1="145" x2="196" y2="145" stroke="#ffffff" stroke-width="1.6"></line>' +
        '<line x1="324" y1="145" x2="476" y2="145" stroke="#ffffff" stroke-width="1.6"></line>' +
        '<line x1="260" y1="24" x2="260" y2="266" stroke="#fde047" stroke-width="4" stroke-dasharray="6 4"></line>';
    } else if (type === "football") {
      bgFill = "#16a34a";
      borderFill = "#14532d";
      courtLines =
        '<rect x="44" y="34" width="432" height="222" fill="none" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<line x1="260" y1="34" x2="260" y2="256" stroke="#ffffff" stroke-width="2"></line>' +
        '<circle cx="260" cy="145" r="38" fill="none" stroke="#ffffff" stroke-width="2"></circle>' +
        '<circle cx="260" cy="145" r="4" fill="#ffffff"></circle>' +
        '<rect x="44" y="86" width="62" height="118" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
        '<rect x="414" y="86" width="62" height="118" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
        '<rect x="30" y="114" width="14" height="62" fill="#facc15" fill-opacity="0.3" stroke="#facc15" stroke-width="2.5"></rect>' +
        '<rect x="476" y="114" width="14" height="62" fill="#facc15" fill-opacity="0.3" stroke="#facc15" stroke-width="2.5"></rect>';
    } else if (type === "basketball") {
      bgFill = "#ea580c";
      borderFill = "#7c2d12";
      courtLines =
        '<rect x="44" y="34" width="432" height="222" fill="#d97706" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<line x1="260" y1="34" x2="260" y2="256" stroke="#ffffff" stroke-width="2"></line>' +
        '<circle cx="260" cy="145" r="32" fill="#7c2d12" fill-opacity="0.4" stroke="#ffffff" stroke-width="2"></circle>' +
        '<rect x="44" y="102" width="76" height="86" fill="#7c2d12" fill-opacity="0.4" stroke="#ffffff" stroke-width="2"></rect>' +
        '<rect x="400" y="102" width="76" height="86" fill="#7c2d12" fill-opacity="0.4" stroke="#ffffff" stroke-width="2"></rect>' +
        '<path d="M 44 64 Q 168 145 44 226" fill="none" stroke="#ffffff" stroke-width="2"></path>' +
        '<path d="M 476 64 Q 352 145 476 226" fill="none" stroke="#ffffff" stroke-width="2"></path>' +
        '<circle cx="62" cy="145" r="8" fill="none" stroke="#fde047" stroke-width="3"></circle>' +
        '<circle cx="458" cy="145" r="8" fill="none" stroke="#fde047" stroke-width="3"></circle>';
    } else if (type === "volleyball") {
      bgFill = "#0284c7";
      borderFill = "#0c4a6e";
      courtLines =
        '<rect x="44" y="34" width="432" height="222" fill="#0284c7" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<line x1="188" y1="34" x2="188" y2="256" stroke="#fde047" stroke-width="2" stroke-dasharray="6 4"></line>' +
        '<line x1="332" y1="34" x2="332" y2="256" stroke="#fde047" stroke-width="2" stroke-dasharray="6 4"></line>' +
        '<line x1="260" y1="24" x2="260" y2="266" stroke="#ffffff" stroke-width="4"></line>' +
        '<circle cx="260" cy="24" r="5" fill="#f59e0b"></circle>' +
        '<circle cx="260" cy="266" r="5" fill="#f59e0b"></circle>';
    } else if (type === "athletics") {
      bgFill = "#dc2626";
      borderFill = "#7f1d1d";
      courtLines =
        '<rect x="34" y="42" width="452" height="206" rx="10" fill="#b91c1c" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<line x1="34" y1="76" x2="486" y2="76" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85"></line>' +
        '<line x1="34" y1="110" x2="486" y2="110" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85"></line>' +
        '<line x1="34" y1="145" x2="486" y2="145" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85"></line>' +
        '<line x1="34" y1="180" x2="486" y2="180" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85"></line>' +
        '<line x1="34" y1="214" x2="486" y2="214" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.85"></line>' +
        '<line x1="80" y1="42" x2="80" y2="248" stroke="#ffffff" stroke-width="3"></line>' +
        '<line x1="440" y1="42" x2="440" y2="248" stroke="#facc15" stroke-width="3.5" stroke-dasharray="8 4"></line>' +
        '<text x="80" y="34" text-anchor="middle" fill="#fef08a" font-size="11" font-weight="700">XUẤT PHÁT</text>' +
        '<text x="440" y="34" text-anchor="middle" fill="#fef08a" font-size="11" font-weight="700">VẠCH ĐÍCH</text>';
    } else if (type === "shuttlecock") {
      bgFill = "#0d9488";
      borderFill = "#115e59";
      courtLines =
        '<rect x="54" y="40" width="412" height="210" fill="#0f766e" stroke="#ffffff" stroke-width="2.5"></rect>' +
        '<line x1="176" y1="40" x2="176" y2="250" stroke="#ffffff" stroke-width="1.8"></line>' +
        '<line x1="344" y1="40" x2="344" y2="250" stroke="#ffffff" stroke-width="1.8"></line>' +
        '<line x1="260" y1="30" x2="260" y2="260" stroke="#eab308" stroke-width="4" stroke-dasharray="5 3"></line>';
    } else {
      bgFill = "#831843";
      borderFill = "#500724";
      courtLines =
        '<rect x="44" y="34" width="432" height="222" rx="12" fill="#9d174d" stroke="#f9a8d4" stroke-width="2.5"></rect>' +
        '<rect x="54" y="44" width="412" height="14" rx="4" fill="#7c3aed"></rect>' +
        '<text x="260" y="55" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700">GƯƠNG PHẢN CHIẾU &amp; SÀN NHỊP ĐIỆU</text>' +
        '<circle cx="140" cy="128" r="24" fill="rgba(255,255,255,0.12)" stroke="#fbcfe8" stroke-width="1.8" stroke-dasharray="4 3"></circle>' +
        '<circle cx="260" cy="128" r="24" fill="rgba(255,255,255,0.12)" stroke="#fbcfe8" stroke-width="1.8" stroke-dasharray="4 3"></circle>' +
        '<circle cx="380" cy="128" r="24" fill="rgba(255,255,255,0.12)" stroke="#fbcfe8" stroke-width="1.8" stroke-dasharray="4 3"></circle>' +
        '<circle cx="200" cy="204" r="24" fill="rgba(253,224,71,0.18)" stroke="#fde047" stroke-width="1.8" stroke-dasharray="4 3"></circle>' +
        '<circle cx="320" cy="204" r="24" fill="rgba(253,224,71,0.18)" stroke="#fde047" stroke-width="1.8" stroke-dasharray="4 3"></circle>';
    }

    const markers = eqList.map(function (eq, idx) {
      const pt = (typeof eq.x === "number" && typeof eq.y === "number") ? { x: eq.x, y: eq.y } : getZoneCoords(eq.zone, idx);
      return (
        '<g class="court-marker" data-eq-idx="' + idx + '">' +
        '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="16" fill="#fde047" opacity="0.22"></circle>' +
        '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="11.5" fill="#f97316" stroke="#ffffff" stroke-width="2.2"></circle>' +
        '<text x="' + pt.x + '" y="' + (pt.y + 4) + '" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">' + (idx + 1) + '</text>' +
        '</g>'
      );
    }).join("");

    const titleText = escapeXml(sportName || getCourtTypeLabel(type));
    const dimText = len + "m × " + wid + "m";

    return (
      '<svg class="court-svg" viewBox="0 0 520 306" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ sân ' + titleText + '">' +
      '<rect x="0" y="0" width="520" height="306" rx="14" fill="' + borderFill + '"></rect>' +
      '<rect x="44" y="34" width="432" height="222" fill="' + bgFill + '" opacity="' + (type === "aerobics" || type === "athletics" ? "0" : "1") + '"></rect>' +
      courtLines +
      markers +
      '<line x1="44" y1="278" x2="476" y2="278" stroke="rgba(255,255,255,0.45)" stroke-width="1.4" stroke-dasharray="4 3"></line>' +
      '<rect x="186" y="266" width="148" height="24" rx="12" fill="rgba(15,23,42,0.85)" stroke="rgba(255,255,255,0.35)"></rect>' +
      '<text x="260" y="282" text-anchor="middle" fill="#fde047" font-size="12" font-weight="700">' + dimText + '</text>' +
      '<text x="20" y="148" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700" transform="rotate(-90 20 148)">Rộng ' + wid + 'm</text>' +
      '</svg>'
    );
  }

  ensureSeeded();
  syncFromDbJson();

  window.SportAPI = {
    KEYS: KEYS,
    MOTION_PRESETS: MOTION_PRESETS,
    DEFAULT_DB: DEFAULT_DB,
    uid: uid,
    todayStr: todayStr,
    getCourtTypeLabel: getCourtTypeLabel,
    renderSportSceneSVG: renderSportSceneSVG,
    renderSeasonMiniSVG: renderSeasonMiniSVG,
    renderCourtSVG: renderCourtSVG,

    getUsers: function () { return readKey(KEYS.users, DEFAULT_DB.users); },
    saveUsers: function (list) { return writeKey(KEYS.users, list); },
    findUserByEmail: function (email) {
      const target = String(email || "").trim().toLowerCase();
      return this.getUsers().find(function (u) {
        return String(u.email || "").trim().toLowerCase() === target;
      }) || null;
    },
    addUser: function (user) {
      const list = this.getUsers();
      const item = Object.assign({ id: uid("u"), status: "active", createdAt: todayStr() }, user);
      list.push(item);
      this.saveUsers(list);
      return item;
    },
    updateUser: function (id, patch) {
      const list = this.getUsers();
      const idx = list.findIndex(function (u) { return u.id === id; });
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch);
      this.saveUsers(list);
      return list[idx];
    },
    deleteUser: function (id) {
      const list = this.getUsers().filter(function (u) { return u.id !== id; });
      this.saveUsers(list);
      return list;
    },

    getSports: function () { return readKey(KEYS.sports, DEFAULT_DB.sports); },
    saveSports: function (list) { return writeKey(KEYS.sports, list); },
    getSportById: function (id) {
      return this.getSports().find(function (s) { return s.id === id; }) || null;
    },
    addSport: function (sport) {
      const list = this.getSports();
      const item = Object.assign({
        id: uid("sport"),
        periodsPerWeek: 2,
        periodsLabel: "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D",
        session2: "Tiết 2: Thực hành sân bãi & Chấm điểm"
      }, sport);
      list.push(item);
      this.saveSports(list);
      return item;
    },
    updateSport: function (id, patch) {
      const list = this.getSports();
      const idx = list.findIndex(function (s) { return s.id === id; });
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch);
      this.saveSports(list);
      return list[idx];
    },
    deleteSport: function (id) {
      const list = this.getSports().filter(function (s) { return s.id !== id; });
      this.saveSports(list);
      return list;
    },

    getLessons: function () { return readKey(KEYS.lessons, DEFAULT_DB.lessons); },
    saveLessons: function (list) { return writeKey(KEYS.lessons, list); },
    getLessonsBySport: function (sportId) {
      return this.getLessons().filter(function (l) { return l.sportId === sportId; });
    },
    addLesson: function (lesson) {
      const list = this.getLessons();
      const item = Object.assign({ id: uid("ls") }, lesson);
      list.unshift(item);
      this.saveLessons(list);
      return item;
    },
    updateLesson: function (id, patch) {
      const list = this.getLessons();
      const idx = list.findIndex(function (l) { return l.id === id; });
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch);
      this.saveLessons(list);
      return list[idx];
    },
    deleteLesson: function (id) {
      const list = this.getLessons().filter(function (l) { return l.id !== id; });
      this.saveLessons(list);
      return list;
    },

    getLessonPlans: function () { return readKey(KEYS.lessonPlans, DEFAULT_DB.lessonPlans); },
    saveLessonPlans: function (list) { return writeKey(KEYS.lessonPlans, list); },
    addLessonPlan: function (plan) {
      const list = this.getLessonPlans();
      const item = Object.assign({ id: uid("lp"), periodsPerWeek: 2, updatedAt: todayStr() }, plan);
      list.unshift(item);
      this.saveLessonPlans(list);
      return item;
    },
    updateLessonPlan: function (id, patch) {
      const list = this.getLessonPlans();
      const idx = list.findIndex(function (p) { return p.id === id; });
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch, { updatedAt: todayStr() });
      this.saveLessonPlans(list);
      return list[idx];
    },
    deleteLessonPlan: function (id) {
      const list = this.getLessonPlans().filter(function (p) { return p.id !== id; });
      this.saveLessonPlans(list);
      return list;
    },

    getPracticeScores: function () { return readKey(KEYS.practiceScores, DEFAULT_DB.practiceScores); },
    savePracticeScores: function (list) { return writeKey(KEYS.practiceScores, list); },
    addPracticeScore: function (record) {
      const list = this.getPracticeScores();
      const item = Object.assign({ id: uid("ps"), date: todayStr(), status: "pending", teacherScore: null, teacherComment: "" }, record);
      list.unshift(item);
      this.savePracticeScores(list);
      return item;
    },
    updatePracticeScore: function (id, patch) {
      const list = this.getPracticeScores();
      const idx = list.findIndex(function (r) { return r.id === id; });
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch);
      this.savePracticeScores(list);
      return list[idx];
    },

    getTrainingLogs: function () { return readKey(KEYS.trainingLogs, DEFAULT_DB.trainingLogs); },
    addTrainingLog: function (log) {
      const list = this.getTrainingLogs();
      const item = Object.assign({ id: uid("tl"), date: todayStr() }, log);
      list.unshift(item);
      writeKey(KEYS.trainingLogs, list);
      return item;
    },
    deleteTrainingLog: function (id) {
      const list = this.getTrainingLogs().filter(function (l) { return l.id !== id; });
      writeKey(KEYS.trainingLogs, list);
      return list;
    },

    getTournaments: function () { return readKey(KEYS.tournaments, DEFAULT_DB.tournaments); },
    addTournament: function (item) {
      const list = this.getTournaments();
      const entry = Object.assign({ id: uid("tn") }, item);
      list.unshift(entry);
      writeKey(KEYS.tournaments, list);
      return entry;
    },
    updateTournament: function (id, patch) {
      const list = this.getTournaments();
      const idx = list.findIndex(function (t) { return t.id === id; });
      if (idx === -1) return null;
      list[idx] = Object.assign({}, list[idx], patch);
      writeKey(KEYS.tournaments, list);
      return list[idx];
    },
    deleteTournament: function (id) {
      const list = this.getTournaments().filter(function (t) { return t.id !== id; });
      writeKey(KEYS.tournaments, list);
      return list;
    },

    getNotifications: function () { return readKey(KEYS.notifications, DEFAULT_DB.notifications); },
    addNotification: function (item) {
      const list = this.getNotifications();
      const entry = Object.assign({ id: uid("nt"), date: todayStr(), read: false, targetRole: "all" }, item);
      list.unshift(entry);
      writeKey(KEYS.notifications, list);
      return entry;
    },
    markNotificationRead: function (id) {
      const list = this.getNotifications();
      list.forEach(function (n) {
        if (!id || n.id === id) n.read = true;
      });
      writeKey(KEYS.notifications, list);
      return list;
    },
    deleteNotification: function (id) {
      const list = this.getNotifications().filter(function (n) { return n.id !== id; });
      writeKey(KEYS.notifications, list);
      return list;
    },

    resetAllData: function () {
      Object.keys(KEYS).forEach(function (name) {
        writeKey(KEYS[name], DEFAULT_DB[name]);
      });
      localStorage.setItem(SCHEMA_KEY, SCHEMA_VERSION);
    }
  };
})();
