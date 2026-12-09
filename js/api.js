(function () {
  "use strict";

  const BASE_URL = "http://localhost:3000";
  const DB_STORAGE_KEY = "sportcoach_mock_db_v1";
  const NOTIF_STORAGE_KEY = "sportcoach_notifications_v1";
  const SESSION_KEY = "sportcoach_session";

  const SEED_DB = {
    users: [
      {
        id: "ADM-001",
        name: "Nguyễn Quản Trị",
        email: "admin@sportcoach.edu.vn",
        role: "admin",
        grade: "",
        className: "Ban Giám Hiệu",
        specialty: "Quản lý hệ thống GDTC",
        status: "active",
        createdAt: "2026-09-01T07:00:00",
        updatedAt: "2026-12-08T08:00:00"
      },
      {
        id: "GV-001",
        name: "Trần Minh Quân",
        email: "quan.tm@sportcoach.edu.vn",
        role: "teacher",
        grade: "10",
        className: "Tổ GDTC - Khối 10",
        specialty: "Điền kinh, Bóng đá cơ bản",
        status: "active",
        createdAt: "2026-09-02T07:30:00",
        updatedAt: "2026-12-08T08:15:00"
      },
      {
        id: "GV-002",
        name: "Lê Thị Hồng Nhung",
        email: "nhung.lth@sportcoach.edu.vn",
        role: "teacher",
        grade: "11",
        className: "Tổ GDTC - Khối 11",
        specialty: "Cầu lông, Thể dục nhịp điệu",
        status: "active",
        createdAt: "2026-09-02T07:35:00",
        updatedAt: "2026-12-08T09:30:00"
      },
      {
        id: "GV-003",
        name: "Phạm Quốc Bảo",
        email: "bao.pq@sportcoach.edu.vn",
        role: "teacher",
        grade: "12",
        className: "Tổ GDTC - Khối 12",
        specialty: "Bóng chuyền, Bóng rổ, Đá cầu",
        status: "active",
        createdAt: "2026-09-02T07:40:00",
        updatedAt: "2026-12-07T16:40:00"
      },
      {
        id: "HS-1001",
        name: "Nguyễn Gia Huy",
        email: "huy.ng10a1@sportcoach.edu.vn",
        role: "student",
        grade: "10",
        className: "10A1",
        specialty: "Bóng đá cơ bản",
        status: "active",
        createdAt: "2026-09-05T08:00:00",
        updatedAt: "2026-12-08T07:50:00"
      },
      {
        id: "HS-1002",
        name: "Phạm Khánh Linh",
        email: "linh.pk10a2@sportcoach.edu.vn",
        role: "student",
        grade: "10",
        className: "10A2",
        specialty: "Cầu lông",
        status: "active",
        createdAt: "2026-09-05T08:05:00",
        updatedAt: "2026-12-08T08:10:00"
      },
      {
        id: "HS-1101",
        name: "Lê Đức Anh",
        email: "anh.ld11a1@sportcoach.edu.vn",
        role: "student",
        grade: "11",
        className: "11A1",
        specialty: "Điền kinh",
        status: "active",
        createdAt: "2026-09-05T08:10:00",
        updatedAt: "2026-12-08T09:00:00"
      },
      {
        id: "HS-1102",
        name: "Trần Ngọc Mai",
        email: "mai.tn11a3@sportcoach.edu.vn",
        role: "student",
        grade: "11",
        className: "11A3",
        specialty: "Thể dục nhịp điệu",
        status: "active",
        createdAt: "2026-09-05T08:15:00",
        updatedAt: "2026-12-08T09:15:00"
      },
      {
        id: "HS-1201",
        name: "Hoàng Minh Tuấn",
        email: "tuan.hm12a1@sportcoach.edu.vn",
        role: "student",
        grade: "12",
        className: "12A1",
        specialty: "Bóng rổ",
        status: "active",
        createdAt: "2026-09-05T08:20:00",
        updatedAt: "2026-12-08T10:00:00"
      },
      {
        id: "HS-1202",
        name: "Võ Thị Thanh Trúc",
        email: "truc.vtt12a2@sportcoach.edu.vn",
        role: "student",
        grade: "12",
        className: "12A2",
        specialty: "Bóng chuyền",
        status: "active",
        createdAt: "2026-09-05T08:25:00",
        updatedAt: "2026-12-08T10:20:00"
      }
    ],
    sports: [
      {
        id: "SP-01",
        name: "Cầu lông",
        code: "badminton",
        courtType: "badminton",
        gradeLevels: ["10", "11", "12"],
        description: "Rèn luyện phản xạ nhanh, di chuyển bước đơn/bước chéo và kỹ thuật giao cầu, phông cầu, đập cầu.",
        criteria: ["Tư thế chuẩn bị & cầm vợt", "Điểm tiếp xúc cầu", "Độ chính xác đường cầu", "Bộ chân di chuyển"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      },
      {
        id: "SP-02",
        name: "Bóng đá cơ bản",
        code: "football",
        courtType: "football",
        gradeLevels: ["10", "11", "12"],
        description: "Phát triển sức bền, phối hợp đồng đội và kỹ thuật chuyền bóng lòng bàn chân, khống chế, dẫn bóng.",
        criteria: ["Chân trụ & vung chân", "Điểm chạm bóng", "Khả năng quan sát & phối hợp", "Kiểm soát nhịp dẫn bóng"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      },
      {
        id: "SP-03",
        name: "Điền kinh",
        code: "athletics",
        courtType: "track",
        gradeLevels: ["10", "11", "12"],
        description: "Huấn luyện xuất phát thấp chạy cự ly ngắn 100m, chạy bền và bật nhảy xa.",
        criteria: ["Tư thế đóng bàn đạp", "Phản xạ xuất phát", "Độ dài & tần số bước chạy", "Đánh tay & về đích"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      },
      {
        id: "SP-04",
        name: "Bóng chuyền",
        code: "volleyball",
        courtType: "volleyball",
        gradeLevels: ["10", "11", "12"],
        description: "Kỹ thuật đệm bóng hai tay trước ngực, chuyền bóng cao tay và phát bóng thấp tay an toàn.",
        criteria: ["Tư thế hạ trọng tâm", "Mặt phẳng cẳng tay đệm bóng", "Lực đẩy từ chân và thân", "Độ ổn định hướng bóng"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      },
      {
        id: "SP-05",
        name: "Bóng rổ",
        code: "basketball",
        courtType: "volleyball",
        gradeLevels: ["10", "11", "12"],
        description: "Rèn luyện kỹ thuật nhồi bóng tại chỗ, chuyền bóng trước ngực và ném rổ một tay trên vai.",
        criteria: ["Cầm bóng & đặt tay ném", "Góc khuỷu tay & bật cổ tay", "Nhịp phối hợp chân", "Tỷ lệ bóng vào rổ"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      },
      {
        id: "SP-06",
        name: "Đá cầu",
        code: "shuttlecock",
        courtType: "badminton",
        gradeLevels: ["10", "11", "12"],
        description: "Kỹ thuật tâng cầu bằng mu bàn chân, má trong và phát cầu thấp chân chính diện.",
        criteria: ["Giữ thăng bằng chân trụ", "Điểm tiếp xúc mu bàn chân", "Nhịp độ tâng cầu liên tục", "Kiểm soát độ cao cầu"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      },
      {
        id: "SP-07",
        name: "Thể dục nhịp điệu",
        code: "aerobics",
        courtType: "track",
        gradeLevels: ["10", "11", "12"],
        description: "Phát triển cảm thụ âm nhạc, sự dẻo dai và phối hợp nhịp nhàng qua bài thể dục nhịp điệu 8 nhịp.",
        criteria: ["Đúng nhịp nhạc 8 phách", "Biên độ động tác tay chân", "Tư thế thẳng lưng & biểu cảm", "Chuyển đội hình đồng đều"],
        status: "active",
        updatedAt: "2026-12-01T08:00:00"
      }
    ],
    moves: [
      {
        id: "MV-001",
        title: "Giao cầu thuận tay thấp gần lưới",
        sportId: "SP-01",
        sportName: "Cầu lông",
        difficulty: "Cơ bản",
        duration: "03:45",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Hướng dẫn tư thế đứng chân trước chân sau, cầm vợt số 3 và thả cầu nhẹ lướt sát mép lưới.",
        steps: [
          { time: "00:15", label: "Tư thế chuẩn bị & đặt chân" },
          { time: "01:05", label: "Cầm cầu bằng ngón cái và ngón trỏ" },
          { time: "02:10", label: "Đẩy mặt vợt tiếp xúc cầu sát lưới" }
        ],
        teacherId: "GV-002",
        status: "active",
        createdAt: "2026-11-10T08:00:00",
        updatedAt: "2026-12-05T09:00:00"
      },
      {
        id: "MV-002",
        title: "Kỹ thuật phông cầu cao sâu cuối sân",
        sportId: "SP-01",
        sportName: "Cầu lông",
        difficulty: "Trung bình",
        duration: "04:20",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Xoay hông mở vai, đánh cầu ở điểm cao nhất phía trước trán đưa cầu bay sâu về cuối sân đối phương.",
        steps: [
          { time: "00:20", label: "Di chuyển lùi bước chéo" },
          { time: "01:40", label: "Xoay vai & vung vợt qua đầu" },
          { time: "03:10", label: "Gập cổ tay kết thúc động tác" }
        ],
        teacherId: "GV-002",
        status: "active",
        createdAt: "2026-11-12T08:30:00",
        updatedAt: "2026-12-05T10:15:00"
      },
      {
        id: "MV-003",
        title: "Chuyền bóng bằng lòng bàn chân",
        sportId: "SP-02",
        sportName: "Bóng đá cơ bản",
        difficulty: "Cơ bản",
        duration: "03:30",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Đặt chân trụ ngang bóng cách 15cm, khóa cổ chân lăng chân sút tiếp xúc tâm bóng bằng má trong.",
        steps: [
          { time: "00:25", label: "Đặt chân trụ hướng về mục tiêu" },
          { time: "01:30", label: "Xoay bàn chân lăng vuông góc" },
          { time: "02:45", label: "Tiếp xúc tâm bóng & giữ thăng bằng" }
        ],
        teacherId: "GV-001",
        status: "active",
        createdAt: "2026-11-14T09:00:00",
        updatedAt: "2026-12-06T08:00:00"
      },
      {
        id: "MV-004",
        title: "Xuất phát thấp chạy cự ly 100m",
        sportId: "SP-03",
        sportName: "Điền kinh",
        difficulty: "Nâng cao",
        duration: "05:10",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Thực hiện đúng 3 khẩu lệnh: Vào chỗ - Sẵn sàng - Chạy, đạp mạnh bàn đạp lao người về trước.",
        steps: [
          { time: "00:30", label: "Khẩu lệnh Vào chỗ: đặt tay và gối" },
          { time: "01:50", label: "Khẩu lệnh Sẵn sàng: nâng hông cao hơn vai" },
          { time: "03:20", label: "Đạp bàn đạp & tăng tốc 20m đầu" }
        ],
        teacherId: "GV-001",
        status: "active",
        createdAt: "2026-11-15T10:00:00",
        updatedAt: "2026-12-06T11:20:00"
      },
      {
        id: "MV-005",
        title: "Đệm bóng chuyền hai tay trước ngực",
        sportId: "SP-04",
        sportName: "Bóng chuyền",
        difficulty: "Cơ bản",
        duration: "04:05",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Khóa khuỷu tay thẳng, tạo mặt phẳng cẳng tay đón bóng ở tầm thắt lưng kết hợp đạp duỗi chân.",
        steps: [
          { time: "00:20", label: "Tư thế trung bình thấp đón bóng" },
          { time: "01:35", label: "Nắm hai bàn tay & ép thẳng cẳng tay" },
          { time: "02:55", label: "Nâng gối đẩy bóng hướng mục tiêu" }
        ],
        teacherId: "GV-003",
        status: "active",
        createdAt: "2026-11-18T14:00:00",
        updatedAt: "2026-12-07T09:00:00"
      },
      {
        id: "MV-006",
        title: "Ném rổ tại chỗ một tay trên vai",
        sportId: "SP-05",
        sportName: "Bóng rổ",
        difficulty: "Trung bình",
        duration: "04:40",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Đặt bóng trên các đầu ngón tay thuận, tay phụ đỡ bên hông bóng, khuỷu tay vuông góc hướng rổ.",
        steps: [
          { time: "00:25", label: "Cầm bóng B.E.E.F chuẩn xác" },
          { time: "02:00", label: "Khuỵu gối tạo lực đẩy lên" },
          { time: "03:35", label: "Miết cổ tay tạo độ xoáy bóng" }
        ],
        teacherId: "GV-003",
        status: "active",
        createdAt: "2026-11-20T15:00:00",
        updatedAt: "2026-12-07T14:10:00"
      },
      {
        id: "MV-007",
        title: "Tâng cầu bằng mu bàn chân liên tục",
        sportId: "SP-06",
        sportName: "Đá cầu",
        difficulty: "Cơ bản",
        duration: "03:15",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Giữ cổ chân thẳng, tâng cầu ngang tầm thắt lưng đều nhịp bằng mu bàn chân thuận.",
        steps: [
          { time: "00:15", label: "Thả cầu cách thân 30cm" },
          { time: "01:10", label: "Nâng đùi tiếp xúc đế cầu bằng mu bàn chân" },
          { time: "02:20", label: "Giữ nhịp thở và đổi chân luân phiên" }
        ],
        teacherId: "GV-003",
        status: "disabled",
        createdAt: "2026-11-22T08:00:00",
        updatedAt: "2026-12-04T16:00:00"
      },
      {
        id: "MV-008",
        title: "Tổ hợp bước chữ V & đánh tay nhịp điệu",
        sportId: "SP-07",
        sportName: "Thể dục nhịp điệu",
        difficulty: "Cơ bản",
        duration: "04:50",
        videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
        description: "Thực hiện bước chân chữ V kết hợp đưa tay dứt khoát theo nhịp nhạc 120 BPM.",
        steps: [
          { time: "00:30", label: "Đếm nhịp chuẩn bị 4x8" },
          { time: "02:00", label: "Bước chữ V tiến lên và thu về" },
          { time: "03:45", label: "Phối hợp đánh tay ngang vai" }
        ],
        teacherId: "GV-002",
        status: "active",
        createdAt: "2026-11-25T09:00:00",
        updatedAt: "2026-12-08T08:30:00"
      }
    ],
    lessonPlans: [
      {
        id: "LP-001",
        title: "Tuần 12 - Giao cầu thấp tay & Di chuyển bước đơn",
        sportId: "SP-01",
        sportName: "Cầu lông",
        grade: "11",
        week: 12,
        durationMinutes: 45,
        objectives: "Học sinh nắm vững kỹ thuật giao cầu thuận tay thấp gần lưới và di chuyển 4 góc sân cơ bản.",
        moveIds: ["MV-001", "MV-002"],
        courtType: "badminton",
        courtMarkers: [
          { x: 32, y: 62, label: "Vị trí giao cầu", note: "Đứng cách vạch giao cầu ngắn 20cm, chân trái trước." },
          { x: 68, y: 42, label: "Điểm rơi cầu", note: "Mục tiêu đưa cầu lướt sát mép lưới rơi vào ô giao cầu." }
        ],
        teacherId: "GV-002",
        status: "active",
        createdAt: "2026-12-01T08:00:00",
        updatedAt: "2026-12-08T09:00:00"
      },
      {
        id: "LP-002",
        title: "Tuần 12 - Chuyền bóng lòng bàn chân & Dẫn bóng qua cọc",
        sportId: "SP-02",
        sportName: "Bóng đá cơ bản",
        grade: "10",
        week: 12,
        durationMinutes: 45,
        objectives: "Thực hiện đúng tư thế chân trụ, chuyền bóng chính xác cự ly 8m và dẫn bóng ziczac.",
        moveIds: ["MV-003"],
        courtType: "football",
        courtMarkers: [
          { x: 25, y: 50, label: "Trạm chuyền bóng A", note: "Chuyền bóng sệt bằng lòng bàn chân sang trạm B." },
          { x: 55, y: 35, label: "Cọc dẫn bóng", note: "Dẫn bóng bằng má ngoài qua 5 cọc tiêu cách nhau 2m." }
        ],
        teacherId: "GV-001",
        status: "active",
        createdAt: "2026-12-01T09:00:00",
        updatedAt: "2026-12-08T09:30:00"
      },
      {
        id: "LP-003",
        title: "Tuần 13 - Xuất phát thấp & Chạy lao 30m",
        sportId: "SP-03",
        sportName: "Điền kinh",
        grade: "11",
        week: 13,
        durationMinutes: 45,
        objectives: "Hoàn thiện kỹ thuật đóng bàn đạp, phản xạ theo khẩu lệnh và duy trì góc nghiêng thân khi tăng tốc.",
        moveIds: ["MV-004"],
        courtType: "track",
        courtMarkers: [
          { x: 16, y: 38, label: "Vạch xuất phát", note: "Đặt bàn đạp trước cách vạch 1.5 bàn chân." },
          { x: 52, y: 38, label: "Mốc tăng tốc 30m", note: "Nâng dần thân người và mở rộng biên độ bước." }
        ],
        teacherId: "GV-001",
        status: "active",
        createdAt: "2026-12-02T10:00:00",
        updatedAt: "2026-12-08T10:00:00"
      },
      {
        id: "LP-004",
        title: "Tuần 13 - Đệm bóng chuyền thấp tay theo cặp",
        sportId: "SP-04",
        sportName: "Bóng chuyền",
        grade: "12",
        week: 13,
        durationMinutes: 45,
        objectives: "Phối hợp di chuyển đón bóng và đệm bóng ổn định về vị trí chuyền hai.",
        moveIds: ["MV-005"],
        courtType: "volleyball",
        courtMarkers: [
          { x: 28, y: 65, label: "Vị trí số 6 phòng thủ", note: "Hạ trọng tâm, mở rộng chân bằng vai." },
          { x: 45, y: 35, label: "Vị trí chuyền hai", note: "Đệm bóng bổng ổn định về khu vực gần lưới." }
        ],
        teacherId: "GV-003",
        status: "active",
        createdAt: "2026-12-03T13:00:00",
        updatedAt: "2026-12-08T11:00:00"
      },
      {
        id: "LP-005",
        title: "Tuần 14 - Ném rổ tại chỗ & Nhồi bóng đổi hướng",
        sportId: "SP-05",
        sportName: "Bóng rổ",
        grade: "12",
        week: 14,
        durationMinutes: 45,
        objectives: "Đạt tỷ lệ ném rổ trúng bảng từ vạch ném phạt tối thiểu 5/10 lượt.",
        moveIds: ["MV-006"],
        courtType: "volleyball",
        courtMarkers: [
          { x: 24, y: 50, label: "Vạch ném phạt", note: "Đặt mũi chân hướng thẳng bảng rổ." }
        ],
        teacherId: "GV-003",
        status: "active",
        createdAt: "2026-12-04T08:00:00",
        updatedAt: "2026-12-08T11:30:00"
      },
      {
        id: "LP-006",
        title: "Tuần 10 - Tâng cầu đá cơ bản (Lưu trữ)",
        sportId: "SP-06",
        sportName: "Đá cầu",
        grade: "10",
        week: 10,
        durationMinutes: 45,
        objectives: "Tâng cầu bằng mu bàn chân đạt tối thiểu 15 nhịp liên tục.",
        moveIds: ["MV-007"],
        courtType: "badminton",
        courtMarkers: [
          { x: 35, y: 50, label: "Ô tâng cầu", note: "Giữ khoảng cách an toàn 2m giữa các học sinh." }
        ],
        teacherId: "GV-003",
        status: "archived",
        createdAt: "2026-11-15T08:00:00",
        updatedAt: "2026-12-02T17:00:00"
      },
      {
        id: "LP-007",
        title: "Tuần 14 - Tổ hợp nhịp điệu 8 nhịp nâng cao",
        sportId: "SP-07",
        sportName: "Thể dục nhịp điệu",
        grade: "11",
        week: 14,
        durationMinutes: 45,
        objectives: "Hoàn thành bài nhạc 2 phút đồng đều theo nhóm 6 học sinh.",
        moveIds: ["MV-008"],
        courtType: "track",
        courtMarkers: [
          { x: 50, y: 50, label: "Đội hình chữ V", note: "Sắp xếp hàng so le đảm bảo tầm nhìn gương." }
        ],
        teacherId: "GV-002",
        status: "cancelled",
        createdAt: "2026-12-05T09:00:00",
        updatedAt: "2026-12-07T15:00:00"
      }
    ],
    trainingLogs: [
      {
        id: "TL-001",
        studentId: "HS-1001",
        studentName: "Nguyễn Gia Huy",
        className: "10A1",
        grade: "10",
        sportId: "SP-02",
        sportName: "Bóng đá cơ bản",
        lessonPlanId: "LP-002",
        practiceDate: "2026-12-08",
        durationMinutes: 40,
        summary: "Thực hiện 30 lượt chuyền bóng lòng bàn chân cự ly 8m và dẫn bóng qua cọc 5 vòng.",
        selfNote: "Cần giữ cổ chân chắc hơn khi chuyền bóng bằng chân trái.",
        status: "pending",
        createdAt: "2026-12-08T16:30:00"
      },
      {
        id: "TL-002",
        studentId: "HS-1002",
        studentName: "Phạm Khánh Linh",
        className: "10A2",
        grade: "10",
        sportId: "SP-01",
        sportName: "Cầu lông",
        lessonPlanId: "LP-001",
        practiceDate: "2026-12-08",
        durationMinutes: 35,
        summary: "Tập giao cầu thấp tay 40 quả, 32 quả qua lưới đúng ô quy định.",
        selfNote: "Động tác thả cầu đã ổn định hơn tuần trước.",
        status: "pending",
        createdAt: "2026-12-08T17:10:00"
      },
      {
        id: "TL-003",
        studentId: "HS-1101",
        studentName: "Lê Đức Anh",
        className: "11A1",
        grade: "11",
        sportId: "SP-03",
        sportName: "Điền kinh",
        lessonPlanId: "LP-003",
        practiceDate: "2026-12-07",
        durationMinutes: 45,
        summary: "Thực hiện 6 lần xuất phát thấp chạy 30m, thành tích trung bình 4.4 giây.",
        selfNote: "Nhịp chuyển từ bước chạy lao sang chạy giữa quãng khá mượt.",
        status: "completed",
        createdAt: "2026-12-07T17:45:00"
      },
      {
        id: "TL-004",
        studentId: "HS-1102",
        studentName: "Trần Ngọc Mai",
        className: "11A3",
        grade: "11",
        sportId: "SP-07",
        sportName: "Thể dục nhịp điệu",
        lessonPlanId: "LP-007",
        practiceDate: "2026-12-08",
        durationMinutes: 50,
        summary: "Tập tổ hợp bước chữ V cùng nhóm 6 bạn theo nhạc 120 BPM.",
        selfNote: "Đoạn chuyển đội hình nhịp thứ 3 cần đếm rõ hơn.",
        status: "pending",
        createdAt: "2026-12-08T18:00:00"
      },
      {
        id: "TL-005",
        studentId: "HS-1201",
        studentName: "Hoàng Minh Tuấn",
        className: "12A1",
        grade: "12",
        sportId: "SP-05",
        sportName: "Bóng rổ",
        lessonPlanId: "LP-005",
        practiceDate: "2026-12-07",
        durationMinutes: 45,
        summary: "Ném rổ tại chỗ 20 lượt, vào rổ 13 lượt từ vạch ném phạt.",
        selfNote: "Cần giữ tay theo bóng lâu hơn sau khi rời tay.",
        status: "completed",
        createdAt: "2026-12-07T18:15:00"
      },
      {
        id: "TL-006",
        studentId: "HS-1202",
        studentName: "Võ Thị Thanh Trúc",
        className: "12A2",
        grade: "12",
        sportId: "SP-04",
        sportName: "Bóng chuyền",
        lessonPlanId: "LP-004",
        practiceDate: "2026-12-08",
        durationMinutes: 40,
        summary: "Đệm bóng theo cặp 25 lượt liên tục không rơi bóng.",
        selfNote: "Vai thả lỏng hơn khi tiếp xúc bóng nhanh.",
        status: "pending",
        createdAt: "2026-12-08T18:40:00"
      }
    ],
    skillScores: [
      {
        id: "SC-001",
        trainingLogId: "TL-003",
        studentId: "HS-1101",
        studentName: "Lê Đức Anh",
        className: "11A1",
        grade: "11",
        sportId: "SP-03",
        sportName: "Điền kinh",
        criteriaScores: [
          { name: "Tư thế đóng bàn đạp", score: 9.0 },
          { name: "Phản xạ xuất phát", score: 8.5 },
          { name: "Độ dài & tần số bước chạy", score: 8.5 },
          { name: "Đánh tay & về đích", score: 9.0 }
        ],
        totalScore: 8.8,
        feedback: "Kỹ thuật xuất phát thấp rất tốt, đạp bàn đạp mạnh và giữ được độ ngả thân hợp lý trong 15m đầu.",
        teacherId: "GV-001",
        status: "completed",
        gradedAt: "2026-12-08T08:30:00"
      },
      {
        id: "SC-002",
        trainingLogId: "TL-005",
        studentId: "HS-1201",
        studentName: "Hoàng Minh Tuấn",
        className: "12A1",
        grade: "12",
        sportId: "SP-05",
        sportName: "Bóng rổ",
        criteriaScores: [
          { name: "Cầm bóng & đặt tay ném", score: 8.5 },
          { name: "Góc khuỷu tay & bật cổ tay", score: 8.0 },
          { name: "Nhịp phối hợp chân", score: 8.5 },
          { name: "Tỷ lệ bóng vào rổ", score: 8.0 }
        ],
        totalScore: 8.3,
        feedback: "Động tác ném rổ chuẩn xác, cần giữ cổ tay gập thêm 1 nhịp sau khi bóng rời tay để tăng độ ổn định.",
        teacherId: "GV-003",
        status: "completed",
        gradedAt: "2026-12-08T09:15:00"
      },
      {
        id: "SC-003",
        trainingLogId: "TL-001",
        studentId: "HS-1001",
        studentName: "Nguyễn Gia Huy",
        className: "10A1",
        grade: "10",
        sportId: "SP-02",
        sportName: "Bóng đá cơ bản",
        criteriaScores: [],
        totalScore: null,
        feedback: "",
        teacherId: "GV-001",
        status: "pending",
        gradedAt: ""
      },
      {
        id: "SC-004",
        trainingLogId: "TL-002",
        studentId: "HS-1002",
        studentName: "Phạm Khánh Linh",
        className: "10A2",
        grade: "10",
        sportId: "SP-01",
        sportName: "Cầu lông",
        criteriaScores: [],
        totalScore: null,
        feedback: "",
        teacherId: "GV-002",
        status: "pending",
        gradedAt: ""
      },
      {
        id: "SC-005",
        trainingLogId: "TL-004",
        studentId: "HS-1102",
        studentName: "Trần Ngọc Mai",
        className: "11A3",
        grade: "11",
        sportId: "SP-07",
        sportName: "Thể dục nhịp điệu",
        criteriaScores: [],
        totalScore: null,
        feedback: "",
        teacherId: "GV-002",
        status: "pending",
        gradedAt: ""
      },
      {
        id: "SC-006",
        trainingLogId: "TL-006",
        studentId: "HS-1202",
        studentName: "Võ Thị Thanh Trúc",
        className: "12A2",
        grade: "12",
        sportId: "SP-04",
        sportName: "Bóng chuyền",
        criteriaScores: [],
        totalScore: null,
        feedback: "",
        teacherId: "GV-003",
        status: "pending",
        gradedAt: ""
      }
    ],
    tournaments: [
      {
        id: "TN-001",
        name: "Giải Cầu lông đơn học sinh Khối 11",
        sportId: "SP-01",
        sportName: "Cầu lông",
        format: "Đơn nam / Đơn nữ",
        grade: "11",
        startDate: "2026-12-15",
        location: "Nhà thi đấu đa năng THPT",
        status: "active",
        participants: [
          { studentId: "HS-1101", studentName: "Lê Đức Anh", className: "11A1", played: 3, won: 3, drawn: 0, lost: 0, points: 9, scoreDiff: 42 },
          { studentId: "HS-1102", studentName: "Trần Ngọc Mai", className: "11A3", played: 3, won: 2, drawn: 0, lost: 1, points: 6, scoreDiff: 18 },
          { studentId: "HS-1002", studentName: "Phạm Khánh Linh", className: "10A2", played: 3, won: 1, drawn: 0, lost: 2, points: 3, scoreDiff: -12 }
        ],
        matches: [
          { id: "M-101", teamA: "Lê Đức Anh (11A1)", teamB: "Trần Ngọc Mai (11A3)", scoreA: 21, scoreB: 15, status: "completed" },
          { id: "M-102", teamA: "Phạm Khánh Linh (10A2)", teamB: "Lê Đức Anh (11A1)", scoreA: 12, scoreB: 21, status: "completed" }
        ],
        createdAt: "2026-12-01T10:00:00"
      },
      {
        id: "TN-002",
        name: "Hội khỏe Bóng đá cơ bản 5v5 Khối 10",
        sportId: "SP-02",
        sportName: "Bóng đá cơ bản",
        format: "5v5 vòng tròn",
        grade: "10",
        startDate: "2026-12-20",
        location: "Sân cỏ nhân tạo trường",
        status: "pending",
        participants: [
          { studentId: "HS-1001", studentName: "Đội 10A1", className: "10A1", played: 2, won: 2, drawn: 0, lost: 0, points: 6, scoreDiff: 5 },
          { studentId: "HS-1002", studentName: "Đội 10A2", className: "10A2", played: 2, won: 0, drawn: 1, lost: 1, points: 1, scoreDiff: -2 }
        ],
        matches: [
          { id: "M-201", teamA: "Đội 10A1", teamB: "Đội 10A2", scoreA: 3, scoreB: 1, status: "completed" },
          { id: "M-202", teamA: "Đội 10A2", teamB: "Đội 10A3", scoreA: 1, scoreB: 1, status: "pending" }
        ],
        createdAt: "2026-12-03T11:00:00"
      },
      {
        id: "TN-003",
        name: "Giải Bóng chuyền truyền thống Khối 12",
        sportId: "SP-04",
        sportName: "Bóng chuyền",
        format: "6v6 loại trực tiếp",
        grade: "12",
        startDate: "2026-11-28",
        location: "Sân bóng chuyền ngoài trời",
        status: "completed",
        participants: [
          { studentId: "HS-1202", studentName: "Đội 12A2", className: "12A2", played: 3, won: 3, drawn: 0, lost: 0, points: 9, scoreDiff: 28 },
          { studentId: "HS-1201", studentName: "Đội 12A1", className: "12A1", played: 3, won: 2, drawn: 0, lost: 1, points: 6, scoreDiff: 14 }
        ],
        matches: [
          { id: "M-301", teamA: "Đội 12A2", teamB: "Đội 12A1", scoreA: 25, scoreB: 19, status: "completed" }
        ],
        createdAt: "2026-11-20T09:00:00"
      },
      {
        id: "TN-004",
        name: "Chạy tiếp sức 4x100m Toàn trường",
        sportId: "SP-03",
        sportName: "Điền kinh",
        format: "Tiếp sức 4x100m",
        grade: "11",
        startDate: "2026-12-22",
        location: "Đường chạy 400m",
        status: "active",
        participants: [
          { studentId: "HS-1101", studentName: "Tổ 11A1", className: "11A1", played: 2, won: 2, drawn: 0, lost: 0, points: 6, scoreDiff: 4 },
          { studentId: "HS-1201", studentName: "Tổ 12A1", className: "12A1", played: 2, won: 1, drawn: 0, lost: 1, points: 3, scoreDiff: 1 }
        ],
        matches: [
          { id: "M-401", teamA: "Tổ 11A1", teamB: "Tổ 12A1", scoreA: 52, scoreB: 54, status: "completed" }
        ],
        createdAt: "2026-12-05T14:00:00"
      },
      {
        id: "TN-005",
        name: "Giải Bóng rổ 3x3 Mùa Đông",
        sportId: "SP-05",
        sportName: "Bóng rổ",
        format: "3x3 nửa sân",
        grade: "12",
        startDate: "2026-12-26",
        location: "Sân bóng rổ số 1",
        status: "pending",
        participants: [
          { studentId: "HS-1201", studentName: "Hoàng Minh Tuấn", className: "12A1", played: 1, won: 1, drawn: 0, lost: 0, points: 3, scoreDiff: 6 }
        ],
        matches: [
          { id: "M-501", teamA: "12A1 Tigers", teamB: "12A2 Eagles", scoreA: 15, scoreB: 9, status: "completed" }
        ],
        createdAt: "2026-12-06T15:00:00"
      },
      {
        id: "TN-006",
        name: "Giao lưu Đá cầu đôi nam nữ",
        sportId: "SP-06",
        sportName: "Đá cầu",
        format: "Đôi nam nữ",
        grade: "10",
        startDate: "2026-11-18",
        location: "Sân đa năng khu B",
        status: "archived",
        participants: [
          { studentId: "HS-1001", studentName: "Gia Huy - Khánh Linh", className: "10A1", played: 2, won: 1, drawn: 0, lost: 1, points: 3, scoreDiff: 2 }
        ],
        matches: [
          { id: "M-601", teamA: "10A1", teamB: "10A2", scoreA: 21, scoreB: 19, status: "completed" }
        ],
        createdAt: "2026-11-10T08:00:00"
      }
    ]
  };

  const DEFAULT_NOTIFICATIONS = [
    {
      id: "NF-001",
      title: "Học sinh Nguyễn Gia Huy (10A1) vừa nộp nhật ký luyện tập",
      message: "Bài tập Tuần 12 - Chuyền bóng lòng bàn chân & Dẫn bóng qua cọc đang chờ giáo viên chấm điểm kỹ thuật.",
      category: "grading",
      targetUrl: "teacher-skill-grading.html",
      read: false,
      createdAt: "2026-12-08T16:35:00"
    },
    {
      id: "NF-002",
      title: "Học sinh Phạm Khánh Linh (10A2) nộp nhật ký Cầu lông",
      message: "Hoàn thành 40 lượt giao cầu thấp tay, đạt tỷ lệ 80% qua lưới. Cần nhận xét chi tiết.",
      category: "grading",
      targetUrl: "teacher-skill-grading.html",
      read: false,
      createdAt: "2026-12-08T17:15:00"
    },
    {
      id: "NF-003",
      title: "Cập nhật lịch Hội khỏe Bóng đá 5v5 Khối 10",
      message: "Ban tổ chức đã mở cổng nhập tỷ số trận đấu vòng bảng cho giải đấu khối 10.",
      category: "tournament",
      targetUrl: "teacher-tournament.html",
      read: false,
      createdAt: "2026-12-08T14:20:00"
    },
    {
      id: "NF-004",
      title: "Nhắc nhở hoàn thiện giáo án Tuần 14",
      message: "Tổ chuyên môn GDTC lưu ý rà soát video động tác đính kèm và sơ đồ sân tập trước thứ Hai.",
      category: "lesson",
      targetUrl: "teacher-lesson-plan.html",
      read: true,
      createdAt: "2026-12-07T09:00:00"
    },
    {
      id: "NF-005",
      title: "Video động tác Đá cầu MV-007 đã chuyển sang Vô hiệu hóa",
      message: "Giáo viên Phạm Quốc Bảo đã tạm ẩn video Tâng cầu bằng mu bàn chân để cập nhật góc quay mới.",
      category: "system",
      targetUrl: "teacher-move-video.html",
      read: true,
      createdAt: "2026-12-06T16:10:00"
    }
  ];

  let lastMode = "localStorage";

  function ensureTeacherSessionIfMissing() {
    try {
      if (!document.body || document.body.dataset.roleRequired !== "teacher") {
        return;
      }
      const existing = localStorage.getItem(SESSION_KEY);
      if (!existing) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          id: "GV-001",
          name: "Trần Minh Quân",
          email: "quan.tm@sportcoach.edu.vn",
          role: "teacher",
          grade: "10"
        }));
      }
    } catch (err) {
      return;
    }
  }

  function cloneData(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function readLocalDb() {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        const seeded = cloneData(SEED_DB);
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      Object.keys(SEED_DB).forEach(function (table) {
        if (!Array.isArray(parsed[table])) {
          parsed[table] = cloneData(SEED_DB[table]);
        }
      });
      return parsed;
    } catch (err) {
      return cloneData(SEED_DB);
    }
  }

  function writeLocalDb(db) {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  }

  function buildQueryString(query) {
    if (!query || typeof query !== "object") {
      return "";
    }
    const params = new URLSearchParams();
    Object.keys(query).forEach(function (key) {
      const val = query[key];
      if (val !== undefined && val !== null && val !== "") {
        params.append(key, String(val));
      }
    });
    const str = params.toString();
    return str ? "?" + str : "";
  }

  function filterLocalItems(items, query) {
    if (!query || typeof query !== "object") {
      return items;
    }
    return items.filter(function (item) {
      return Object.keys(query).every(function (key) {
        const val = query[key];
        if (val === undefined || val === null || val === "" || val === "all") {
          return true;
        }
        return String(item[key]) === String(val);
      });
    });
  }

  async function requestServer(path, options) {
    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, 1200);
    try {
      const response = await fetch(BASE_URL + path, Object.assign({
        headers: { "Content-Type": "application/json" },
        signal: controller.signal
      }, options || {}));
      window.clearTimeout(timer);
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      lastMode = "api";
      if (response.status === 204) {
        return null;
      }
      return await response.json();
    } catch (err) {
      window.clearTimeout(timer);
      throw err;
    }
  }

  async function getAll(resource, query) {
    try {
      const qs = buildQueryString(query);
      const data = await requestServer("/" + resource + qs, { method: "GET" });
      return data;
    } catch (err) {
      lastMode = "localStorage";
      const db = readLocalDb();
      const list = Array.isArray(db[resource]) ? db[resource] : [];
      return cloneData(filterLocalItems(list, query));
    }
  }

  async function getById(resource, id) {
    try {
      return await requestServer("/" + resource + "/" + encodeURIComponent(id), { method: "GET" });
    } catch (err) {
      lastMode = "localStorage";
      const db = readLocalDb();
      const list = Array.isArray(db[resource]) ? db[resource] : [];
      const found = list.find(function (item) {
        return String(item.id) === String(id);
      });
      if (!found) {
        throw new Error("Không tìm thấy bản ghi");
      }
      return cloneData(found);
    }
  }

  async function create(resource, data) {
    const now = new Date().toISOString();
    const payload = Object.assign({
      id: resource.slice(0, 2).toUpperCase() + "-" + Date.now(),
      createdAt: now,
      updatedAt: now
    }, data);
    try {
      return await requestServer("/" + resource, {
        method: "POST",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      lastMode = "localStorage";
      const db = readLocalDb();
      if (!Array.isArray(db[resource])) {
        db[resource] = [];
      }
      db[resource].unshift(payload);
      writeLocalDb(db);
      return cloneData(payload);
    }
  }

  async function update(resource, id, data) {
    const payload = Object.assign({}, data, {
      id: id,
      updatedAt: new Date().toISOString()
    });
    try {
      return await requestServer("/" + resource + "/" + encodeURIComponent(id), {
        method: "PUT",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      lastMode = "localStorage";
      const db = readLocalDb();
      const list = Array.isArray(db[resource]) ? db[resource] : [];
      const idx = list.findIndex(function (item) {
        return String(item.id) === String(id);
      });
      if (idx === -1) {
        throw new Error("Không tìm thấy bản ghi để cập nhật");
      }
      list[idx] = payload;
      writeLocalDb(db);
      return cloneData(payload);
    }
  }

  async function patch(resource, id, partialData) {
    const payload = Object.assign({}, partialData, {
      updatedAt: new Date().toISOString()
    });
    try {
      return await requestServer("/" + resource + "/" + encodeURIComponent(id), {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
    } catch (err) {
      lastMode = "localStorage";
      const db = readLocalDb();
      const list = Array.isArray(db[resource]) ? db[resource] : [];
      const idx = list.findIndex(function (item) {
        return String(item.id) === String(id);
      });
      if (idx === -1) {
        throw new Error("Không tìm thấy bản ghi để cập nhật");
      }
      list[idx] = Object.assign({}, list[idx], payload);
      writeLocalDb(db);
      return cloneData(list[idx]);
    }
  }

  async function remove(resource, id) {
    try {
      await requestServer("/" + resource + "/" + encodeURIComponent(id), {
        method: "DELETE"
      });
      return true;
    } catch (err) {
      lastMode = "localStorage";
      const db = readLocalDb();
      const list = Array.isArray(db[resource]) ? db[resource] : [];
      db[resource] = list.filter(function (item) {
        return String(item.id) !== String(id);
      });
      writeLocalDb(db);
      return true;
    }
  }

  function getNotifications() {
    try {
      const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
      if (!raw) {
        const seeded = cloneData(DEFAULT_NOTIFICATIONS);
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneData(DEFAULT_NOTIFICATIONS);
    } catch (err) {
      return cloneData(DEFAULT_NOTIFICATIONS);
    }
  }

  function saveNotifications(list) {
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(list));
    return list;
  }

  function markNotificationRead(id, isRead) {
    const list = getNotifications().map(function (item) {
      if (String(item.id) === String(id)) {
        return Object.assign({}, item, { read: isRead !== false });
      }
      return item;
    });
    return saveNotifications(list);
  }

  function markAllNotificationsRead() {
    const list = getNotifications().map(function (item) {
      return Object.assign({}, item, { read: true });
    });
    return saveNotifications(list);
  }

  function resetLocalDb() {
    const seeded = cloneData(SEED_DB);
    writeLocalDb(seeded);
    saveNotifications(cloneData(DEFAULT_NOTIFICATIONS));
    return seeded;
  }

  ensureTeacherSessionIfMissing();

  window.SportCoachAPI = {
    BASE_URL: BASE_URL,
    getAll: getAll,
    getById: getById,
    create: create,
    update: update,
    patch: patch,
    remove: remove,
    getNotifications: getNotifications,
    markNotificationRead: markNotificationRead,
    markAllNotificationsRead: markAllNotificationsRead,
    resetLocalDb: resetLocalDb,
    getMode: function () {
      return lastMode;
    }
  };
})();
