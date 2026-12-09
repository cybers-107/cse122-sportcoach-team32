(function () {
  "use strict";

  const USERS_KEY = "sportcoach_users";
  const SPORTS_KEY = "sportcoach_sports";
  const LOGS_KEY = "sportcoach_activity_logs";

  const DEFAULT_USERS = [
    {
      id: "GV-001",
      name: "Trần Minh Quân",
      email: "quan.tm@sportcoach.edu.vn",
      role: "teacher",
      grade: "10",
      className: "Tổ GDTC - Khối 10",
      specialty: "Điền kinh, Bóng đá cơ bản",
      status: "active",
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
      updatedAt: "2026-12-08T09:30:00"
    },
    {
      id: "GV-003",
      name: "Phạm Quốc Bảo",
      email: "bao.pq@sportcoach.edu.vn",
      role: "teacher",
      grade: "12",
      className: "Tổ GDTC - Khối 12",
      specialty: "Bóng chuyền, Bóng rổ",
      status: "active",
      updatedAt: "2026-12-07T16:40:00"
    },
    {
      id: "GV-004",
      name: "Vũ Hoàng Nam",
      email: "nam.vh@sportcoach.edu.vn",
      role: "teacher",
      grade: "10",
      className: "Tổ GDTC - Khối 10",
      specialty: "Đá cầu, Bóng đá cơ bản",
      status: "pending",
      updatedAt: "2026-12-06T14:20:00"
    },
    {
      id: "GV-005",
      name: "Đặng Thu Hà",
      email: "ha.dt@sportcoach.edu.vn",
      role: "teacher",
      grade: "11",
      className: "Tổ GDTC - Khối 11",
      specialty: "Thể dục nhịp điệu",
      status: "archived",
      updatedAt: "2026-11-28T10:00:00"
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
      updatedAt: "2026-12-08T08:05:00"
    },
    {
      id: "HS-1003",
      name: "Hoàng Đức Anh",
      email: "anh.hd10a3@sportcoach.edu.vn",
      role: "student",
      grade: "10",
      className: "10A3",
      specialty: "Điền kinh",
      status: "pending",
      updatedAt: "2026-12-07T15:10:00"
    },
    {
      id: "HS-1101",
      name: "Võ Thanh Trúc",
      email: "truc.vt11a1@sportcoach.edu.vn",
      role: "student",
      grade: "11",
      className: "11A1",
      specialty: "Thể dục nhịp điệu",
      status: "active",
      updatedAt: "2026-12-08T10:12:00"
    },
    {
      id: "HS-1102",
      name: "Bùi Tuấn Kiệt",
      email: "kiet.bt11a2@sportcoach.edu.vn",
      role: "student",
      grade: "11",
      className: "11A2",
      specialty: "Bóng rổ",
      status: "active",
      updatedAt: "2026-12-08T11:05:00"
    },
    {
      id: "HS-1103",
      name: "Đỗ Minh Châu",
      email: "chau.dm11a4@sportcoach.edu.vn",
      role: "student",
      grade: "11",
      className: "11A4",
      specialty: "Đá cầu",
      status: "disabled",
      updatedAt: "2026-12-05T17:30:00"
    },
    {
      id: "HS-1201",
      name: "Ngô Thành Đạt",
      email: "dat.nt12a1@sportcoach.edu.vn",
      role: "student",
      grade: "12",
      className: "12A1",
      specialty: "Bóng chuyền",
      status: "active",
      updatedAt: "2026-12-08T13:25:00"
    },
    {
      id: "HS-1202",
      name: "Trương Ngọc Ánh",
      email: "anh.tn12a2@sportcoach.edu.vn",
      role: "student",
      grade: "12",
      className: "12A2",
      specialty: "Cầu lông",
      status: "active",
      updatedAt: "2026-12-08T14:40:00"
    },
    {
      id: "HS-1203",
      name: "Lý Hoàng Phúc",
      email: "phuc.lh12a3@sportcoach.edu.vn",
      role: "student",
      grade: "12",
      className: "12A3",
      specialty: "Điền kinh",
      status: "archived",
      updatedAt: "2026-11-30T09:15:00"
    }
  ];

  const DEFAULT_SPORTS = [
    {
      id: "badminton",
      code: "CL",
      name: "Cầu lông",
      periodsPerWeek: 2,
      weeksPerYear: 18,
      grades: ["10", "11", "12"],
      venue: "Nhà thi đấu đa năng (4 sân tiêu chuẩn 13.4m x 6.1m)",
      notes: "Rèn luyện kỹ thuật phát cầu, đánh cầu cao sâu, đập cầu và di chuyển bước đơn, bước chéo.",
      lessonCount: 16,
      weeklySessions: 148,
      disabled: false,
      equipment: [
        { name: "Vợt cầu lông", qty: 24, unit: "cây" },
        { name: "Ống cầu lông", qty: 6, unit: "ống" },
        { name: "Lưới cầu lông", qty: 4, unit: "tấm" },
        { name: "Còi", qty: 2, unit: "cái" }
      ]
    },
    {
      id: "football",
      code: "BD",
      name: "Bóng đá cơ bản",
      periodsPerWeek: 2,
      weeksPerYear: 18,
      grades: ["10", "11", "12"],
      venue: "Sân bóng đá mini cỏ nhân tạo (40m x 20m)",
      notes: "Kỹ thuật dẫn bóng, chuyền bóng bằng lòng bàn chân, khống chế bóng và phối hợp nhóm nhỏ.",
      lessonCount: 18,
      weeklySessions: 215,
      disabled: false,
      equipment: [
        { name: "Bóng đá", qty: 15, unit: "quả" },
        { name: "Cọc tiêu", qty: 30, unit: "cái" },
        { name: "Lưới khung thành", qty: 2, unit: "bộ" },
        { name: "Còi", qty: 2, unit: "cái" },
        { name: "Đồng hồ bấm giờ", qty: 2, unit: "cái" }
      ]
    },
    {
      id: "athletics",
      code: "DK",
      name: "Điền kinh",
      periodsPerWeek: 2,
      weeksPerYear: 16,
      grades: ["10", "11", "12"],
      venue: "Đường chạy 400m và hố nhảy xa sân vận động trường",
      notes: "Chạy cự ly ngắn 100m, chạy bền trung bình, kỹ thuật xuất phát thấp và chạy tiếp sức.",
      lessonCount: 15,
      weeklySessions: 176,
      disabled: false,
      equipment: [
        { name: "Đồng hồ bấm giờ", qty: 6, unit: "cái" },
        { name: "Cọc tiêu", qty: 20, unit: "cái" },
        { name: "Còi", qty: 3, unit: "cái" },
        { name: "Bàn đạp xuất phát", qty: 6, unit: "bộ" },
        { name: "Thước dây đo cự ly", qty: 2, unit: "cuộn" }
      ]
    },
    {
      id: "volleyball",
      code: "BC",
      name: "Bóng chuyền",
      periodsPerWeek: 2,
      weeksPerYear: 18,
      grades: ["10", "11", "12"],
      venue: "Sân bóng chuyền ngoài trời tiêu chuẩn (18m x 9m)",
      notes: "Đệm bóng bằng hai tay, chuyền bóng cao tay, phát bóng thấp tay và phối hợp đội hình 6 người.",
      lessonCount: 14,
      weeklySessions: 132,
      disabled: false,
      equipment: [
        { name: "Bóng chuyền", qty: 16, unit: "quả" },
        { name: "Lưới bóng chuyền", qty: 2, unit: "tấm" },
        { name: "Cột lưới di động", qty: 2, unit: "bộ" },
        { name: "Còi", qty: 2, unit: "cái" }
      ]
    },
    {
      id: "basketball",
      code: "BR",
      name: "Bóng rổ",
      periodsPerWeek: 2,
      weeksPerYear: 18,
      grades: ["10", "11", "12"],
      venue: "Sân bóng rổ tiêu chuẩn (28m x 15m)",
      notes: "Dẫn bóng đổi tay, chuyền bóng hai tay trước ngực, ném rổ tại chỗ và lên rổ hai bước.",
      lessonCount: 13,
      weeklySessions: 164,
      disabled: false,
      equipment: [
        { name: "Bóng rổ", qty: 16, unit: "quả" },
        { name: "Lưới rổ", qty: 4, unit: "bộ" },
        { name: "Cọc tiêu", qty: 20, unit: "cái" },
        { name: "Đồng hồ bấm giờ", qty: 2, unit: "cái" },
        { name: "Còi", qty: 2, unit: "cái" }
      ]
    },
    {
      id: "shuttlecock",
      code: "DC",
      name: "Đá cầu",
      periodsPerWeek: 2,
      weeksPerYear: 14,
      grades: ["10", "11", "12"],
      venue: "Sân tập thể chất trung tâm (6 sân đá cầu 11.88m x 6.1m)",
      notes: "Tâng cầu bằng mu bàn chân, phát cầu thấp chân chính diện và chuyền cầu theo cặp.",
      lessonCount: 11,
      weeklySessions: 95,
      disabled: false,
      equipment: [
        { name: "Quả cầu đá", qty: 40, unit: "quả" },
        { name: "Lưới đá cầu", qty: 4, unit: "tấm" },
        { name: "Còi", qty: 2, unit: "cái" }
      ]
    },
    {
      id: "aerobics",
      code: "TD",
      name: "Thể dục nhịp điệu",
      periodsPerWeek: 2,
      weeksPerYear: 14,
      grades: ["10", "11", "12"],
      venue: "Phòng tập đa năng có gương và hệ thống âm thanh",
      notes: "Các bước cơ bản thể dục nhịp điệu, ghép tổ hợp theo nhịp 4/4 và bài đồng diễn toàn khối.",
      lessonCount: 12,
      weeklySessions: 118,
      disabled: false,
      equipment: [
        { name: "Thảm tập thể dục", qty: 30, unit: "tấm" },
        { name: "Loa di động", qty: 2, unit: "bộ" },
        { name: "Đồng hồ bấm giờ", qty: 2, unit: "cái" },
        { name: "Còi", qty: 2, unit: "cái" }
      ]
    }
  ];

  const DEFAULT_LOGS = [
    {
      id: "LOG-101",
      category: "sport",
      level: "info",
      title: "Cập nhật định mức thiết bị môn Cầu lông",
      description: "Điều chỉnh định mức ống cầu lông lên 6 ống/lớp cho học kỳ I.",
      actor: "Nguyễn Quản Trị",
      createdAt: "2026-12-08T15:10:00"
    },
    {
      id: "LOG-102",
      category: "user",
      level: "success",
      title: "Thêm mới tài khoản học sinh Nguyễn Gia Huy (10A1)",
      description: "Đã gán Khối 10 và kích hoạt quyền truy cập thư viện giáo án.",
      actor: "Nguyễn Quản Trị",
      createdAt: "2026-12-08T11:45:00"
    },
    {
      id: "LOG-103",
      category: "user",
      level: "warning",
      title: "Khóa tạm thời tài khoản Đỗ Minh Châu (HS-1103)",
      description: "Tạm khóa theo đề nghị xác minh thông tin lớp 11A4.",
      actor: "Nguyễn Quản Trị",
      createdAt: "2026-12-07T16:20:00"
    },
    {
      id: "LOG-104",
      category: "system",
      level: "accent",
      title: "Đồng bộ tổng hợp lượt tập luyện tuần 14",
      description: "Ghi nhận 1.048 lượt tập luyện hợp lệ trên toàn bộ 7 môn thể thao THPT.",
      actor: "Hệ thống SportCoach",
      createdAt: "2026-12-07T08:00:00"
    },
    {
      id: "LOG-105",
      category: "user",
      level: "danger",
      title: "Lưu trữ tài khoản giáo viên Đặng Thu Hà (GV-005)",
      description: "Chuyển sang trạng thái lưu trữ sau khi hoàn tất học kỳ.",
      actor: "Nguyễn Quản Trị",
      createdAt: "2026-12-05T14:05:00"
    }
  ];

  const STATUS_META = {
    active: { label: "Hoạt động", badgeClass: "badge-success" },
    pending: { label: "Đang chờ", badgeClass: "badge-pending" },
    disabled: { label: "Vô hiệu hóa", badgeClass: "badge-disabled" },
    archived: { label: "Lưu trữ", badgeClass: "badge-archived" }
  };

  function cloneData(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function loadStorageArray(key, fallback) {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = cloneData(fallback);
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Dữ liệu lưu trữ không hợp lệ.");
    }
    return parsed;
  }

  function saveStorageArray(key, list) {
    localStorage.setItem(key, JSON.stringify(list));
  }

  function appendActivityLog(category, level, title, description) {
    try {
      const logs = loadStorageArray(LOGS_KEY, DEFAULT_LOGS);
      const session = window.SportCoach ? window.SportCoach.getSession() : { name: "Quản trị viên" };
      logs.unshift({
        id: "LOG-" + Date.now(),
        category: category || "system",
        level: level || "info",
        title: title,
        description: description,
        actor: session.name || "Quản trị viên",
        createdAt: new Date().toISOString()
      });
      saveStorageArray(LOGS_KEY, logs.slice(0, 40));
    } catch (err) {
      saveStorageArray(LOGS_KEY, cloneData(DEFAULT_LOGS));
    }
  }

  function openModal(modalId) {
    const backdrop = document.getElementById(modalId);
    if (backdrop) {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }
  }

  function closeModal(modalId) {
    const backdrop = document.getElementById(modalId);
    if (backdrop) {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }
  }

  function bindModalCloseHandlers() {
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeModal(btn.getAttribute("data-close-modal"));
      });
    });
    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.is-open").forEach(function (opened) {
          closeModal(opened.id);
        });
      }
    });
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) {
      return;
    }
    const group = inputEl.closest(".form-group");
    if (!group) {
      return;
    }
    const errEl = group.querySelector(".form-error");
    if (message) {
      group.classList.add("has-error");
      if (errEl) {
        errEl.textContent = message;
      }
    } else {
      group.classList.remove("has-error");
      if (errEl) {
        errEl.textContent = "";
      }
    }
  }

  function clearFormErrors(form) {
    if (!form) {
      return;
    }
    form.querySelectorAll(".form-group.has-error").forEach(function (group) {
      group.classList.remove("has-error");
      const errEl = group.querySelector(".form-error");
      if (errEl) {
        errEl.textContent = "";
      }
    });
  }

  function initDashboardPage() {
    const sc = window.SportCoach;
    const statsGrid = document.getElementById("dashboardStatsGrid");
    const sportChartContainer = document.getElementById("sportChartContainer");
    const gradeBreakdownContainer = document.getElementById("gradeBreakdownContainer");
    const activityLogContainer = document.getElementById("activityLogContainer");
    const chartMetricSelect = document.getElementById("chartMetricSelect");
    const logCategoryFilter = document.getElementById("logCategoryFilter");
    const logSearchInput = document.getElementById("logSearchInput");
    const refreshBtn = document.getElementById("refreshDashboardBtn");
    const simulateErrorBtn = document.getElementById("simulateDashboardErrorBtn");

    let currentMetric = "lessons";
    let forceError = false;

    function renderStats(users, sports) {
      const students = users.filter(function (u) { return u.role === "student"; });
      const activeStudents = students.filter(function (u) { return u.status === "active"; }).length;
      const teachers = users.filter(function (u) { return u.role === "teacher"; });
      const activeTeachers = teachers.filter(function (u) { return u.status === "active"; }).length;
      const totalLessons = sports.reduce(function (sum, s) { return sum + (Number(s.lessonCount) || 0); }, 0);
      const activeSports = sports.filter(function (s) { return !s.disabled; }).length;
      const totalWeeklySessions = sports.reduce(function (sum, s) {
        return sum + (s.disabled ? 0 : (Number(s.weeklySessions) || 0));
      }, 0);

      statsGrid.innerHTML =
        '<article class="stat-card">' +
          '<div>' +
            '<div class="stat-label">Tổng số học sinh</div>' +
            '<div class="stat-value">' + students.length + "</div>" +
            '<div class="stat-meta"><span class="badge badge-success">' + activeStudents + " hoạt động</span><span>Khối 10, 11, 12</span></div>" +
          "</div>" +
          '<div class="stat-icon" aria-hidden="true">&#127891;</div>' +
        "</article>" +
        '<article class="stat-card stat-secondary">' +
          '<div>' +
            '<div class="stat-label">Tổng số giáo viên</div>' +
            '<div class="stat-value">' + teachers.length + "</div>" +
            '<div class="stat-meta"><span class="badge badge-info">' + activeTeachers + " giảng dạy</span><span>Tổ GDTC THPT</span></div>" +
          "</div>" +
          '<div class="stat-icon" aria-hidden="true">&#128104;</div>' +
        "</article>" +
        '<article class="stat-card stat-accent">' +
          '<div>' +
            '<div class="stat-label">Giáo án theo 7 môn học</div>' +
            '<div class="stat-value">' + totalLessons + "</div>" +
            '<div class="stat-meta"><span class="badge badge-completed">' + activeSports + "/7 môn mở</span><span>Chương trình GDPT</span></div>" +
          "</div>" +
          '<div class="stat-icon" aria-hidden="true">&#128214;</div>' +
        "</article>" +
        '<article class="stat-card stat-completed">' +
          '<div>' +
            '<div class="stat-label">Lượt tập luyện trong tuần</div>' +
            '<div class="stat-value">' + totalWeeklySessions.toLocaleString("vi-VN") + "</div>" +
            '<div class="stat-meta"><span class="badge badge-success">+12,4%</span><span>So với tuần trước</span></div>' +
          "</div>" +
          '<div class="stat-icon" aria-hidden="true">&#9889;</div>' +
        "</article>";
    }

    function renderSportChart(sports) {
      if (!sports.length) {
        sc.renderEmptyState(sportChartContainer, {
          title: "Chưa có dữ liệu môn thể thao",
          description: "Hệ thống chưa ghi nhận giáo án hoặc lượt tập nào."
        });
        return;
      }

      const values = sports.map(function (s) {
        return currentMetric === "sessions" ? (s.disabled ? 0 : Number(s.weeklySessions) || 0) : (Number(s.lessonCount) || 0);
      });
      const maxVal = Math.max.apply(null, values.concat([1]));

      const rowsHtml = sports.map(function (sport, idx) {
        const val = values[idx];
        const pct = Math.round((val / maxVal) * 100);
        const unitLabel = currentMetric === "sessions" ? "lượt tập" : "giáo án";
        const statusBadge = sport.disabled
          ? '<span class="badge badge-disabled">Vô hiệu hóa</span>'
          : '<span class="badge badge-primary">' + sport.periodsPerWeek + " tiết/tuần</span>";
        const barClass = sport.disabled
          ? "bar-fill bar-disabled"
          : (currentMetric === "sessions" ? "bar-fill bar-accent" : "bar-fill");

        return (
          '<div class="bar-row">' +
            '<div class="bar-row-header">' +
              '<span class="bar-row-label">' + sc.escapeHtml(sport.name) + " " + statusBadge + "</span>" +
              '<span class="bar-row-value">' + val.toLocaleString("vi-VN") + " " + unitLabel + "</span>" +
            "</div>" +
            '<div class="bar-track"><div class="' + barClass + '" style="width:' + pct + '%"></div></div>' +
          "</div>"
        );
      }).join("");

      sportChartContainer.innerHTML = '<div class="bar-chart">' + rowsHtml + "</div>";
    }

    function renderGradeBreakdown(users) {
      const grades = ["10", "11", "12"];
      const html = grades.map(function (g) {
        const stuCount = users.filter(function (u) { return u.role === "student" && u.grade === g; }).length;
        const teaCount = users.filter(function (u) { return u.role === "teacher" && u.grade === g; }).length;
        const archivedCount = users.filter(function (u) { return u.grade === g && u.status === "archived"; }).length;
        return (
          '<div class="grade-summary-item">' +
            '<div>' +
              '<strong>Khối ' + g + "</strong>" +
              '<div class="text-sm text-muted">' + teaCount + " giáo viên phụ trách · " + archivedCount + " lưu trữ</div>" +
            "</div>" +
            '<span class="badge badge-primary">' + stuCount + " học sinh</span>" +
          "</div>"
        );
      }).join("");

      const pendingCount = users.filter(function (u) { return u.status === "pending"; }).length;
      const disabledCount = users.filter(function (u) { return u.status === "disabled"; }).length;
      const archivedTotal = users.filter(function (u) { return u.status === "archived"; }).length;

      gradeBreakdownContainer.innerHTML =
        '<div class="grade-summary-list">' + html + "</div>" +
        '<div class="section-spacer flex-between flex-wrap">' +
          '<span class="badge badge-pending">Đang chờ: ' + pendingCount + "</span>" +
          '<span class="badge badge-disabled">Vô hiệu hóa: ' + disabledCount + "</span>" +
          '<span class="badge badge-archived">Lưu trữ: ' + archivedTotal + "</span>" +
        "</div>";
    }

    function renderLogs(logs) {
      const category = logCategoryFilter ? logCategoryFilter.value : "all";
      const keyword = logSearchInput ? logSearchInput.value.trim().toLowerCase() : "";

      const filtered = logs.filter(function (item) {
        const matchCat = category === "all" || item.category === category;
        const matchKey = !keyword ||
          item.title.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword) ||
          item.actor.toLowerCase().includes(keyword);
        return matchCat && matchKey;
      });

      if (!filtered.length) {
        sc.renderEmptyState(activityLogContainer, {
          title: "Không có nhật ký phù hợp",
          description: "Không tìm thấy hoạt động hệ thống nào khớp bộ lọc hiện tại.",
          actionText: "Xóa bộ lọc nhật ký",
          onAction: function () {
            if (logCategoryFilter) { logCategoryFilter.value = "all"; }
            if (logSearchInput) { logSearchInput.value = ""; }
            renderLogs(logs);
          }
        });
        return;
      }

      const dotMap = {
        success: "activity-dot",
        info: "activity-dot dot-info",
        accent: "activity-dot dot-accent",
        warning: "activity-dot dot-warning",
        danger: "activity-dot dot-danger"
      };

      const itemsHtml = filtered.slice(0, 10).map(function (log) {
        return (
          '<div class="activity-item">' +
            '<span class="' + (dotMap[log.level] || "activity-dot") + '" aria-hidden="true"></span>' +
            '<div class="activity-content">' +
              '<div class="activity-title">' + sc.escapeHtml(log.title) + "</div>" +
              '<div class="activity-desc">' + sc.escapeHtml(log.description) + "</div>" +
              '<div class="activity-time">' + sc.escapeHtml(log.actor) + " · " + sc.escapeHtml(sc.formatDateTime(log.createdAt)) + "</div>" +
            "</div>" +
          "</div>"
        );
      }).join("");

      activityLogContainer.innerHTML = '<div class="activity-list">' + itemsHtml + "</div>";
    }

    function loadDashboard(showLoadingToast) {
      sc.renderLoadingState(sportChartContainer, "Đang tổng hợp thống kê 7 môn thể thao...");
      sc.renderLoadingState(activityLogContainer, "Đang tải nhật ký hoạt động hệ thống...");

      window.setTimeout(function () {
        try {
          if (forceError) {
            throw new Error("Mất kết nối tạm thời tới kho dữ liệu tổng hợp.");
          }
          const users = loadStorageArray(USERS_KEY, DEFAULT_USERS);
          const sports = loadStorageArray(SPORTS_KEY, DEFAULT_SPORTS);
          const logs = loadStorageArray(LOGS_KEY, DEFAULT_LOGS);

          renderStats(users, sports);
          renderSportChart(sports);
          renderGradeBreakdown(users);
          renderLogs(logs);

          if (showLoadingToast) {
            sc.showToast("Đã làm mới dữ liệu bảng điều khiển quản trị.", "success");
          }
        } catch (err) {
          sc.renderErrorState(sportChartContainer, {
            title: "Không thể tải biểu đồ thống kê",
            description: err.message,
            retryText: "Tải lại dữ liệu",
            onRetry: function () {
              forceError = false;
              loadDashboard(true);
            }
          });
          sc.renderErrorState(activityLogContainer, {
            title: "Lỗi tải nhật ký hoạt động",
            description: "Vui lòng nhấn Thử lại để khôi phục kết nối dữ liệu.",
            retryText: "Thử lại",
            onRetry: function () {
              forceError = false;
              loadDashboard(true);
            }
          });
          sc.showToast("Đã xảy ra lỗi khi tải dữ liệu thống kê.", "error");
        }
      }, 280);
    }

    if (chartMetricSelect) {
      chartMetricSelect.addEventListener("change", function () {
        currentMetric = chartMetricSelect.value;
        try {
          const sports = loadStorageArray(SPORTS_KEY, DEFAULT_SPORTS);
          renderSportChart(sports);
        } catch (err) {
          sc.showToast("Không thể chuyển đổi chế độ biểu đồ.", "error");
        }
      });
    }

    if (logCategoryFilter) {
      logCategoryFilter.addEventListener("change", function () {
        renderLogs(loadStorageArray(LOGS_KEY, DEFAULT_LOGS));
      });
    }

    if (logSearchInput) {
      logSearchInput.addEventListener("input", function () {
        renderLogs(loadStorageArray(LOGS_KEY, DEFAULT_LOGS));
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        forceError = false;
        loadDashboard(true);
      });
    }

    if (simulateErrorBtn) {
      simulateErrorBtn.addEventListener("click", function () {
        forceError = true;
        loadDashboard(false);
      });
    }

    loadDashboard(false);
  }

  function initUserManagementPage() {
    const sc = window.SportCoach;
    const tableContainer = document.getElementById("userTableContainer");
    const summaryContainer = document.getElementById("userSummaryBadges");
    const searchInput = document.getElementById("userSearchInput");
    const roleFilter = document.getElementById("userRoleFilter");
    const gradeFilter = document.getElementById("userGradeFilter");
    const statusFilter = document.getElementById("userStatusFilter");
    const resetFilterBtn = document.getElementById("resetUserFilterBtn");
    const refreshBtn = document.getElementById("refreshUsersBtn");
    const openAddBtn = document.getElementById("openAddUserBtn");

    const userForm = document.getElementById("userForm");
    const modalTitle = document.getElementById("userModalTitle");
    const userIdInput = document.getElementById("userIdInput");
    const userNameInput = document.getElementById("userNameInput");
    const userEmailInput = document.getElementById("userEmailInput");
    const userRoleInput = document.getElementById("userRoleInput");
    const userGradeInput = document.getElementById("userGradeInput");
    const userClassInput = document.getElementById("userClassInput");
    const userSpecialtyInput = document.getElementById("userSpecialtyInput");
    const userStatusInput = document.getElementById("userStatusInput");

    const assignGradeForm = document.getElementById("assignGradeForm");
    const assignUserIdInput = document.getElementById("assignUserIdInput");
    const assignUserDisplay = document.getElementById("assignUserDisplay");
    const assignGradeSelect = document.getElementById("assignGradeSelect");
    const assignClassInput = document.getElementById("assignClassInput");

    const confirmMessageEl = document.getElementById("confirmActionMessage");
    const confirmActionBtn = document.getElementById("confirmActionBtn");

    let users = [];
    let pendingAction = null;

    function renderSummary(list) {
      const teachers = list.filter(function (u) { return u.role === "teacher"; }).length;
      const students = list.filter(function (u) { return u.role === "student"; }).length;
      const active = list.filter(function (u) { return u.status === "active"; }).length;
      const archived = list.filter(function (u) { return u.status === "archived"; }).length;
      if (summaryContainer) {
        summaryContainer.innerHTML =
          '<span class="badge badge-primary">Tổng: ' + list.length + " tài khoản</span>" +
          '<span class="badge badge-info">Giáo viên: ' + teachers + "</span>" +
          '<span class="badge badge-accent">Học sinh: ' + students + "</span>" +
          '<span class="badge badge-success">Hoạt động: ' + active + "</span>" +
          '<span class="badge badge-archived">Lưu trữ: ' + archived + "</span>";
      }
    }

    function getFilteredUsers() {
      const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
      const role = roleFilter ? roleFilter.value : "all";
      const grade = gradeFilter ? gradeFilter.value : "all";
      const status = statusFilter ? statusFilter.value : "all";

      return users.filter(function (u) {
        const matchKey = !keyword ||
          u.name.toLowerCase().includes(keyword) ||
          u.email.toLowerCase().includes(keyword) ||
          u.id.toLowerCase().includes(keyword) ||
          (u.className && u.className.toLowerCase().includes(keyword));
        const matchRole = role === "all" || u.role === role;
        const matchGrade = grade === "all" || u.grade === grade;
        const matchStatus = status === "all" || u.status === status;
        return matchKey && matchRole && matchGrade && matchStatus;
      });
    }

    function renderTable() {
      renderSummary(users);
      const filtered = getFilteredUsers();

      if (!filtered.length) {
        sc.renderEmptyState(tableContainer, {
          title: "Không tìm thấy tài khoản phù hợp",
          description: "Thử thay đổi từ khóa tìm kiếm, vai trò hoặc bộ lọc khối lớp 10/11/12.",
          actionText: "Đặt lại bộ lọc",
          onAction: function () {
            resetFilters();
          }
        });
        return;
      }

      const rowsHtml = filtered.map(function (user) {
        const statusInfo = STATUS_META[user.status] || STATUS_META.active;
        const roleBadge = user.role === "teacher"
          ? '<span class="badge badge-info">Giáo viên</span>'
          : '<span class="badge badge-primary">Học sinh</span>';
        const avatarClass = user.role === "teacher" ? "user-cell-avatar avatar-teacher" : "user-cell-avatar";
        const rowClass = user.status === "archived"
          ? "row-archived"
          : (user.status === "disabled" ? "row-disabled" : "");
        const lockLabel = user.status === "disabled" ? "Mở khóa" : "Khóa";
        const archiveBtnHtml = user.status === "archived"
          ? '<button type="button" class="btn btn-success btn-sm" data-action="restore" data-id="' + sc.escapeHtml(user.id) + '">Khôi phục</button>'
          : '<button type="button" class="btn btn-danger btn-sm" data-action="archive" data-id="' + sc.escapeHtml(user.id) + '">Lưu trữ</button>';

        return (
          '<tr class="' + rowClass + '">' +
            '<td>' +
              '<div class="user-cell">' +
                '<span class="' + avatarClass + '">' + sc.escapeHtml(sc.getInitials(user.name)) + "</span>" +
                '<div>' +
                  '<span class="user-cell-name">' + sc.escapeHtml(user.name) + ' <span class="text-light text-sm">(' + sc.escapeHtml(user.id) + ")</span></span>" +
                  '<span class="user-cell-email">' + sc.escapeHtml(user.email) + "</span>" +
                "</div>" +
              "</div>" +
            "</td>" +
            "<td>" + roleBadge + "</td>" +
            '<td><strong>Khối ' + sc.escapeHtml(user.grade) + '</strong><div class="text-sm text-muted">' + sc.escapeHtml(user.className) + "</div></td>" +
            '<td><span class="text-sm">' + sc.escapeHtml(user.specialty || "Chưa gán") + "</span></td>" +
            '<td><span class="badge ' + statusInfo.badgeClass + '">' + statusInfo.label + "</span></td>" +
            '<td class="text-sm text-muted">' + sc.escapeHtml(sc.formatDateTime(user.updatedAt)) + "</td>" +
            '<td>' +
              '<div class="table-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-action="edit" data-id="' + sc.escapeHtml(user.id) + '">Sửa</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-action="grade" data-id="' + sc.escapeHtml(user.id) + '">Gán khối</button>' +
                (user.status !== "archived"
                  ? '<button type="button" class="btn btn-warning btn-sm" data-action="toggle-lock" data-id="' + sc.escapeHtml(user.id) + '">' + lockLabel + "</button>"
                  : "") +
                archiveBtnHtml +
              "</div>" +
            "</td>" +
          "</tr>"
        );
      }).join("");

      tableContainer.innerHTML =
        '<div class="table-responsive">' +
          '<table class="table">' +
            "<thead>" +
              "<tr>" +
                "<th>Tài khoản</th>" +
                "<th>Vai trò</th>" +
                "<th>Khối / Lớp</th>" +
                "<th>Bộ môn quan tâm</th>" +
                "<th>Trạng thái</th>" +
                "<th>Cập nhật</th>" +
                "<th>Thao tác</th>" +
              "</tr>" +
            "</thead>" +
            "<tbody>" + rowsHtml + "</tbody>" +
          "</table>" +
        "</div>";
    }

    function loadUsers(showToastOnDone) {
      sc.renderLoadingState(tableContainer, "Đang tải danh sách tài khoản Giáo viên và Học sinh...");
      window.setTimeout(function () {
        try {
          users = loadStorageArray(USERS_KEY, DEFAULT_USERS);
          renderTable();
          if (showToastOnDone) {
            sc.showToast("Đã đồng bộ danh sách người dùng.", "success");
          }
        } catch (err) {
          sc.renderErrorState(tableContainer, {
            title: "Lỗi tải danh sách tài khoản",
            description: "Dữ liệu người dùng bị lỗi định dạng. Nhấn Thử lại để khôi phục.",
            retryText: "Khôi phục dữ liệu",
            onRetry: function () {
              saveStorageArray(USERS_KEY, cloneData(DEFAULT_USERS));
              loadUsers(true);
            }
          });
        }
      }, 260);
    }

    function resetFilters() {
      if (searchInput) { searchInput.value = ""; }
      if (roleFilter) { roleFilter.value = "all"; }
      if (gradeFilter) { gradeFilter.value = "all"; }
      if (statusFilter) { statusFilter.value = "all"; }
      renderTable();
    }

    function openAddUserModal() {
      clearFormErrors(userForm);
      userForm.reset();
      userIdInput.value = "";
      modalTitle.textContent = "Thêm tài khoản mới";
      userStatusInput.value = "active";
      openModal("userModal");
    }

    function openEditUserModal(userId) {
      const target = users.find(function (u) { return u.id === userId; });
      if (!target) {
        sc.showToast("Không tìm thấy tài khoản cần chỉnh sửa.", "error");
        return;
      }
      clearFormErrors(userForm);
      modalTitle.textContent = "Chỉnh sửa tài khoản (" + target.id + ")";
      userIdInput.value = target.id;
      userNameInput.value = target.name;
      userEmailInput.value = target.email;
      userRoleInput.value = target.role;
      userGradeInput.value = target.grade;
      userClassInput.value = target.className;
      userSpecialtyInput.value = target.specialty || "";
      userStatusInput.value = target.status;
      openModal("userModal");
    }

    function openAssignGradeModal(userId) {
      const target = users.find(function (u) { return u.id === userId; });
      if (!target) {
        return;
      }
      clearFormErrors(assignGradeForm);
      assignUserIdInput.value = target.id;
      assignUserDisplay.textContent = target.name + " (" + target.id + " · " + (target.role === "teacher" ? "Giáo viên" : "Học sinh") + ")";
      assignGradeSelect.value = target.grade;
      assignClassInput.value = target.className;
      openModal("assignGradeModal");
    }

    function validateUserForm() {
      clearFormErrors(userForm);
      let valid = true;
      const editId = userIdInput.value.trim();
      const name = userNameInput.value.trim();
      const email = userEmailInput.value.trim().toLowerCase();
      const role = userRoleInput.value;
      const grade = userGradeInput.value;
      const className = userClassInput.value.trim();

      if (name.length < 3) {
        setFieldError(userNameInput, "Họ và tên phải có ít nhất 3 ký tự.");
        valid = false;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setFieldError(userEmailInput, "Địa chỉ email không đúng định dạng.");
        valid = false;
      } else {
        const duplicated = users.some(function (u) {
          return u.email.toLowerCase() === email && u.id !== editId;
        });
        if (duplicated) {
          setFieldError(userEmailInput, "Email này đã tồn tại trong hệ thống.");
          valid = false;
        }
      }
      if (!["teacher", "student"].includes(role)) {
        setFieldError(userRoleInput, "Vui lòng chọn vai trò hợp lệ.");
        valid = false;
      }
      if (!["10", "11", "12"].includes(grade)) {
        setFieldError(userGradeInput, "Vui lòng chọn khối lớp 10, 11 hoặc 12.");
        valid = false;
      }
      if (className.length < 2) {
        setFieldError(userClassInput, "Vui lòng nhập lớp hoặc tổ phụ trách (VD: 10A1 hoặc Tổ GDTC - Khối 10).");
        valid = false;
      }
      return valid;
    }

    function generateUserCode(role, grade) {
      const prefix = role === "teacher" ? "GV-" : "HS-" + grade;
      const rand = Math.floor(10 + Math.random() * 89);
      return prefix + rand + String(Date.now()).slice(-2);
    }

    if (userForm) {
      userForm.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!validateUserForm()) {
          sc.showToast("Vui lòng kiểm tra lại các trường báo lỗi trên biểu mẫu.", "error");
          return;
        }
        const editId = userIdInput.value.trim();
        const payload = {
          name: userNameInput.value.trim(),
          email: userEmailInput.value.trim().toLowerCase(),
          role: userRoleInput.value,
          grade: userGradeInput.value,
          className: userClassInput.value.trim(),
          specialty: userSpecialtyInput.value.trim() || "Tổng hợp GDTC",
          status: userStatusInput.value,
          updatedAt: new Date().toISOString()
        };

        if (editId) {
          const idx = users.findIndex(function (u) { return u.id === editId; });
          if (idx !== -1) {
            users[idx] = Object.assign({}, users[idx], payload);
            appendActivityLog("user", "info", "Cập nhật tài khoản " + payload.name + " (" + editId + ")", "Khối " + payload.grade + " · " + payload.className);
            sc.showToast("Đã cập nhật thông tin tài khoản thành công.", "success");
          }
        } else {
          const newId = generateUserCode(payload.role, payload.grade);
          users.unshift(Object.assign({ id: newId }, payload));
          appendActivityLog("user", "success", "Tạo mới tài khoản " + payload.name + " (" + newId + ")", (payload.role === "teacher" ? "Giáo viên" : "Học sinh") + " · Khối " + payload.grade);
          sc.showToast("Đã thêm mới tài khoản " + payload.name + ".", "success");
        }

        saveStorageArray(USERS_KEY, users);
        closeModal("userModal");
        renderTable();
      });
    }

    if (assignGradeForm) {
      assignGradeForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearFormErrors(assignGradeForm);
        const targetId = assignUserIdInput.value;
        const newGrade = assignGradeSelect.value;
        const newClass = assignClassInput.value.trim();

        if (!["10", "11", "12"].includes(newGrade)) {
          setFieldError(assignGradeSelect, "Vui lòng chọn khối 10, 11 hoặc 12.");
          return;
        }
        if (newClass.length < 2) {
          setFieldError(assignClassInput, "Vui lòng nhập tên lớp hoặc nhóm phụ trách.");
          return;
        }

        const idx = users.findIndex(function (u) { return u.id === targetId; });
        if (idx !== -1) {
          users[idx].grade = newGrade;
          users[idx].className = newClass;
          users[idx].updatedAt = new Date().toISOString();
          saveStorageArray(USERS_KEY, users);
          appendActivityLog("user", "info", "Gán khối lớp cho " + users[idx].name, "Chuyển sang Khối " + newGrade + " (" + newClass + ").");
          sc.showToast("Đã cập nhật khối lớp cho " + users[idx].name + ".", "success");
          closeModal("assignGradeModal");
          renderTable();
        }
      });
    }

    if (tableContainer) {
      tableContainer.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-action]");
        if (!btn) {
          return;
        }
        const action = btn.getAttribute("data-action");
        const id = btn.getAttribute("data-id");
        const target = users.find(function (u) { return u.id === id; });
        if (!target) {
          return;
        }

        if (action === "edit") {
          openEditUserModal(id);
          return;
        }
        if (action === "grade") {
          openAssignGradeModal(id);
          return;
        }
        if (action === "toggle-lock") {
          const isLocked = target.status === "disabled";
          pendingAction = { type: isLocked ? "unlock" : "lock", id: id };
          confirmMessageEl.textContent = isLocked
            ? 'Mở khóa và kích hoạt lại tài khoản "' + target.name + '" (' + target.id + ")?"
            : 'Khóa tạm thời tài khoản "' + target.name + '" (' + target.id + ")? Người dùng sẽ chuyển sang trạng thái Vô hiệu hóa.";
          confirmActionBtn.textContent = isLocked ? "Xác nhận mở khóa" : "Xác nhận khóa";
          confirmActionBtn.className = isLocked ? "btn btn-success" : "btn btn-warning";
          openModal("confirmUserActionModal");
          return;
        }
        if (action === "archive") {
          pendingAction = { type: "archive", id: id };
          confirmMessageEl.textContent = 'Chuyển tài khoản "' + target.name + '" (' + target.id + ") sang trạng thái Lưu trữ? Dữ liệu lịch sử vẫn được bảo toàn.";
          confirmActionBtn.textContent = "Xác nhận lưu trữ";
          confirmActionBtn.className = "btn btn-danger";
          openModal("confirmUserActionModal");
          return;
        }
        if (action === "restore") {
          target.status = "active";
          target.updatedAt = new Date().toISOString();
          saveStorageArray(USERS_KEY, users);
          appendActivityLog("user", "success", "Khôi phục tài khoản " + target.name, "Khôi phục từ trạng thái Lưu trữ sang Hoạt động.");
          sc.showToast("Đã khôi phục tài khoản " + target.name + ".", "success");
          renderTable();
        }
      });
    }

    if (confirmActionBtn) {
      confirmActionBtn.addEventListener("click", function () {
        if (!pendingAction) {
          return;
        }
        const idx = users.findIndex(function (u) { return u.id === pendingAction.id; });
        if (idx !== -1) {
          const target = users[idx];
          if (pendingAction.type === "lock") {
            target.status = "disabled";
            appendActivityLog("user", "warning", "Khóa tài khoản " + target.name, "Tài khoản chuyển sang trạng thái Vô hiệu hóa.");
            sc.showToast("Đã khóa tài khoản " + target.name + ".", "warning");
          } else if (pendingAction.type === "unlock") {
            target.status = "active";
            appendActivityLog("user", "success", "Mở khóa tài khoản " + target.name, "Tài khoản đã được kích hoạt lại.");
            sc.showToast("Đã mở khóa tài khoản " + target.name + ".", "success");
          } else if (pendingAction.type === "archive") {
            target.status = "archived";
            appendActivityLog("user", "danger", "Lưu trữ tài khoản " + target.name, "Đã đưa vào danh sách lưu trữ dài hạn.");
            sc.showToast("Đã lưu trữ tài khoản " + target.name + ".", "info");
          }
          target.updatedAt = new Date().toISOString();
          saveStorageArray(USERS_KEY, users);
          renderTable();
        }
        pendingAction = null;
        closeModal("confirmUserActionModal");
      });
    }

    if (searchInput) { searchInput.addEventListener("input", renderTable); }
    if (roleFilter) { roleFilter.addEventListener("change", renderTable); }
    if (gradeFilter) { gradeFilter.addEventListener("change", renderTable); }
    if (statusFilter) { statusFilter.addEventListener("change", renderTable); }
    if (resetFilterBtn) { resetFilterBtn.addEventListener("click", resetFilters); }
    if (refreshBtn) { refreshBtn.addEventListener("click", function () { loadUsers(true); }); }
    if (openAddBtn) { openAddBtn.addEventListener("click", openAddUserModal); }

    bindModalCloseHandlers();
    loadUsers(false);
  }

  function initSportConfigPage() {
    const sc = window.SportCoach;
    const gridContainer = document.getElementById("sportConfigGrid");
    const summaryContainer = document.getElementById("sportSummaryStats");
    const searchInput = document.getElementById("sportSearchInput");
    const statusFilter = document.getElementById("sportStatusFilter");
    const gradeFilter = document.getElementById("sportGradeFilter");
    const resetFilterBtn = document.getElementById("resetSportFilterBtn");
    const restoreDefaultBtn = document.getElementById("restoreDefaultSportsBtn");

    const sportForm = document.getElementById("sportConfigForm");
    const sportModalTitle = document.getElementById("sportModalTitle");
    const sportIdInput = document.getElementById("sportIdInput");
    const sportPeriodsInput = document.getElementById("sportPeriodsInput");
    const sportWeeksInput = document.getElementById("sportWeeksInput");
    const sportVenueInput = document.getElementById("sportVenueInput");
    const sportNotesInput = document.getElementById("sportNotesInput");
    const sportGradeError = document.getElementById("sportGradeError");
    const equipmentListEditor = document.getElementById("equipmentListEditor");
    const equipmentError = document.getElementById("equipmentEditorError");
    const addEquipmentRowBtn = document.getElementById("addEquipmentRowBtn");

    let sports = [];

    function renderSummary() {
      if (!summaryContainer) {
        return;
      }
      const activeCount = sports.filter(function (s) { return !s.disabled; }).length;
      const disabledCount = sports.length - activeCount;
      const totalPeriods = sports.reduce(function (sum, s) {
        return sum + (s.disabled ? 0 : (Number(s.periodsPerWeek) || 0));
      }, 0);
      const totalEquipItems = sports.reduce(function (sum, s) {
        return sum + (Array.isArray(s.equipment) ? s.equipment.length : 0);
      }, 0);

      summaryContainer.innerHTML =
        '<article class="stat-card">' +
          '<div><div class="stat-label">Danh mục môn THPT</div><div class="stat-value">' + sports.length + '</div><div class="stat-meta">Chuẩn 7 môn GDTC</div></div>' +
          '<div class="stat-icon" aria-hidden="true">&#127941;</div>' +
        "</article>" +
        '<article class="stat-card stat-completed">' +
          '<div><div class="stat-label">Đang giảng dạy</div><div class="stat-value">' + activeCount + '</div><div class="stat-meta"><span class="badge badge-success">Hoạt động</span></div></div>' +
          '<div class="stat-icon" aria-hidden="true">&#10003;</div>' +
        "</article>" +
        '<article class="stat-card stat-accent">' +
          '<div><div class="stat-label">Đang vô hiệu hóa</div><div class="stat-value">' + disabledCount + '</div><div class="stat-meta"><span class="badge badge-disabled">Tạm ngưng</span></div></div>' +
          '<div class="stat-icon" aria-hidden="true">&#9888;</div>' +
        "</article>" +
        '<article class="stat-card stat-secondary">' +
          '<div><div class="stat-label">Hạng mục thiết bị</div><div class="stat-value">' + totalEquipItems + '</div><div class="stat-meta">' + totalPeriods + " tiết/tuần đang mở</div></div>" +
          '<div class="stat-icon" aria-hidden="true">&#9881;</div>' +
        "</article>";
    }

    function getFilteredSports() {
      const keyword = searchInput ? searchInput.value.trim().toLowerCase() : "";
      const status = statusFilter ? statusFilter.value : "all";
      const grade = gradeFilter ? gradeFilter.value : "all";

      return sports.filter(function (sport) {
        const equipMatch = (sport.equipment || []).some(function (eq) {
          return eq.name.toLowerCase().includes(keyword);
        });
        const matchKey = !keyword ||
          sport.name.toLowerCase().includes(keyword) ||
          sport.venue.toLowerCase().includes(keyword) ||
          equipMatch;
        const matchStatus = status === "all" ||
          (status === "active" && !sport.disabled) ||
          (status === "disabled" && sport.disabled);
        const matchGrade = grade === "all" || (sport.grades || []).includes(grade);
        return matchKey && matchStatus && matchGrade;
      });
    }

    function renderSportsGrid() {
      renderSummary();
      const filtered = getFilteredSports();

      if (!filtered.length) {
        sc.renderEmptyState(gridContainer, {
          title: "Không tìm thấy môn thể thao phù hợp",
          description: "Không có môn học hoặc thiết bị nào khớp với từ khóa và bộ lọc đã chọn.",
          actionText: "Đặt lại bộ lọc",
          onAction: function () {
            if (searchInput) { searchInput.value = ""; }
            if (statusFilter) { statusFilter.value = "all"; }
            if (gradeFilter) { gradeFilter.value = "all"; }
            renderSportsGrid();
          }
        });
        return;
      }

      const cardsHtml = filtered.map(function (sport) {
        const badgeHtml = sport.disabled
          ? '<span class="badge badge-disabled">Vô hiệu hóa</span>'
          : '<span class="badge badge-success">Hoạt động</span>';
        const equipHtml = (sport.equipment || []).map(function (item) {
          return (
            '<li class="equipment-item">' +
              "<span>" + sc.escapeHtml(item.name) + "</span>" +
              '<span class="equipment-qty">' + sc.escapeHtml(item.qty) + " " + sc.escapeHtml(item.unit) + "</span>" +
            "</li>"
          );
        }).join("");

        return (
          '<article class="card' + (sport.disabled ? " is-disabled" : "") + '">' +
            '<div class="card-body">' +
              '<div class="sport-card-top">' +
                '<div class="flex-between" style="justify-content:flex-start;">' +
                  '<span class="sport-icon-badge">' + sc.escapeHtml(sport.code) + "</span>" +
                  '<div>' +
                    '<h3 class="card-title">' + sc.escapeHtml(sport.name) + "</h3>" +
                    '<div class="mt-xs">' + badgeHtml + "</div>" +
                  "</div>" +
                "</div>" +
                '<label class="switch" title="' + (sport.disabled ? "Bật lại môn học" : "Vô hiệu hóa môn học") + '">' +
                  '<input type="checkbox" data-toggle-sport="' + sc.escapeHtml(sport.id) + '"' + (sport.disabled ? "" : " checked") + ' aria-label="Bật hoặc vô hiệu hóa môn ' + sc.escapeHtml(sport.name) + '">' +
                  '<span class="switch-slider"></span>' +
                "</label>" +
              "</div>" +
              '<div class="sport-meta-grid">' +
                '<div class="sport-meta-box">' +
                  '<span class="sport-meta-label">Thời lượng chương trình</span>' +
                  '<span class="sport-meta-value">' + sc.escapeHtml(sport.periodsPerWeek) + " tiết/tuần · " + sc.escapeHtml(sport.weeksPerYear) + " tuần</span>" +
                "</div>" +
                '<div class="sport-meta-box">' +
                  '<span class="sport-meta-label">Khối lớp áp dụng</span>' +
                  '<span class="sport-meta-value">Khối ' + sc.escapeHtml((sport.grades || []).join(", ")) + "</span>" +
                "</div>" +
              "</div>" +
              '<p class="text-sm text-muted" style="margin-bottom:0.75rem;"><strong>Sân bãi:</strong> ' + sc.escapeHtml(sport.venue) + "</p>" +
              '<div>' +
                '<strong class="text-sm">Định mức thiết bị sân bãi / lớp:</strong>' +
                '<ul class="equipment-list">' + equipHtml + "</ul>" +
              "</div>" +
            "</div>" +
            '<div class="card-footer">' +
              '<span class="text-sm text-muted">' + sc.escapeHtml(sport.lessonCount) + " giáo án · " + sc.escapeHtml(sport.weeklySessions) + " lượt/tuần</span>" +
              '<button type="button" class="btn btn-primary btn-sm" data-edit-sport="' + sc.escapeHtml(sport.id) + '">Chỉnh sửa cấu hình</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");

      gridContainer.innerHTML = '<div class="grid grid-2">' + cardsHtml + "</div>";
    }

    function createEquipmentRow(name, qty, unit) {
      const row = document.createElement("div");
      row.className = "equipment-editor-row";
      row.innerHTML =
        '<input type="text" class="form-control equip-name-input" placeholder="Tên thiết bị (VD: Vợt cầu lông)" value="' + sc.escapeHtml(name || "") + '" required>' +
        '<input type="number" class="form-control equip-qty-input" min="1" max="500" placeholder="SL" value="' + sc.escapeHtml(qty || 1) + '" required>' +
        '<input type="text" class="form-control equip-unit-input" placeholder="Đơn vị" value="' + sc.escapeHtml(unit || "cái") + '" required>' +
        '<button type="button" class="btn btn-outline btn-sm" data-remove-equip aria-label="Xóa thiết bị">&times;</button>';
      return row;
    }

    function openEditSportModal(sportId) {
      const sport = sports.find(function (s) { return s.id === sportId; });
      if (!sport) {
        return;
      }
      clearFormErrors(sportForm);
      if (sportGradeError) { sportGradeError.style.display = "none"; }
      if (equipmentError) { equipmentError.style.display = "none"; }

      sportModalTitle.textContent = "Cấu hình môn " + sport.name;
      sportIdInput.value = sport.id;
      sportPeriodsInput.value = sport.periodsPerWeek;
      sportWeeksInput.value = sport.weeksPerYear;
      sportVenueInput.value = sport.venue;
      sportNotesInput.value = sport.notes || "";

      sportForm.querySelectorAll('input[name="sportGrades"]').forEach(function (cb) {
        cb.checked = (sport.grades || []).includes(cb.value);
      });

      equipmentListEditor.innerHTML = "";
      (sport.equipment || []).forEach(function (eq) {
        equipmentListEditor.appendChild(createEquipmentRow(eq.name, eq.qty, eq.unit));
      });

      openModal("sportConfigModal");
    }

    function loadSports(showToastOnDone) {
      sc.renderLoadingState(gridContainer, "Đang tải cấu hình 7 môn thể thao cấp THPT...");
      window.setTimeout(function () {
        try {
          sports = loadStorageArray(SPORTS_KEY, DEFAULT_SPORTS);
          renderSportsGrid();
          if (showToastOnDone) {
            sc.showToast("Đã tải cấu hình 7 môn thể thao.", "success");
          }
        } catch (err) {
          sc.renderErrorState(gridContainer, {
            title: "Lỗi đọc cấu hình môn thể thao",
            description: "Không thể phân tích dữ liệu cấu hình. Nhấn Khôi phục để đặt lại danh mục 7 môn chuẩn.",
            retryText: "Khôi phục danh mục chuẩn",
            onRetry: function () {
              saveStorageArray(SPORTS_KEY, cloneData(DEFAULT_SPORTS));
              loadSports(true);
            }
          });
        }
      }, 260);
    }

    if (gridContainer) {
      gridContainer.addEventListener("click", function (event) {
        const editBtn = event.target.closest("button[data-edit-sport]");
        if (editBtn) {
          openEditSportModal(editBtn.getAttribute("data-edit-sport"));
        }
      });

      gridContainer.addEventListener("change", function (event) {
        const toggle = event.target.closest("input[data-toggle-sport]");
        if (!toggle) {
          return;
        }
        const sportId = toggle.getAttribute("data-toggle-sport");
        const idx = sports.findIndex(function (s) { return s.id === sportId; });
        if (idx === -1) {
          return;
        }
        sports[idx].disabled = !toggle.checked;
        saveStorageArray(SPORTS_KEY, sports);
        appendActivityLog(
          "sport",
          sports[idx].disabled ? "warning" : "success",
          (sports[idx].disabled ? "Vô hiệu hóa môn " : "Kích hoạt lại môn ") + sports[idx].name,
          sports[idx].disabled
            ? "Môn học đã tạm ngưng khỏi danh sách đăng ký tiết dạy."
            : "Môn học đã được mở lại cho chương trình THPT."
        );
        sc.showToast(
          sports[idx].disabled
            ? 'Đã vô hiệu hóa môn "' + sports[idx].name + '".'
            : 'Đã bật lại trạng thái hoạt động cho môn "' + sports[idx].name + '".',
          sports[idx].disabled ? "warning" : "success"
        );
        renderSportsGrid();
      });
    }

    if (addEquipmentRowBtn) {
      addEquipmentRowBtn.addEventListener("click", function () {
        equipmentListEditor.appendChild(createEquipmentRow("", 1, "cái"));
      });
    }

    if (equipmentListEditor) {
      equipmentListEditor.addEventListener("click", function (event) {
        const rmBtn = event.target.closest("button[data-remove-equip]");
        if (!rmBtn) {
          return;
        }
        const row = rmBtn.closest(".equipment-editor-row");
        if (row && equipmentListEditor.children.length > 1) {
          row.remove();
        } else {
          sc.showToast("Mỗi môn thể thao cần ít nhất 1 hạng mục thiết bị sân bãi.", "warning");
        }
      });
    }

    if (sportForm) {
      sportForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearFormErrors(sportForm);
        if (sportGradeError) { sportGradeError.style.display = "none"; }
        if (equipmentError) { equipmentError.style.display = "none"; }

        let valid = true;
        const periods = Number(sportPeriodsInput.value);
        const weeks = Number(sportWeeksInput.value);
        const venue = sportVenueInput.value.trim();

        if (!Number.isInteger(periods) || periods < 1 || periods > 6) {
          setFieldError(sportPeriodsInput, "Số tiết/tuần phải là số nguyên từ 1 đến 6.");
          valid = false;
        }
        if (!Number.isInteger(weeks) || weeks < 4 || weeks > 35) {
          setFieldError(sportWeeksInput, "Số tuần/năm học phải nằm trong khoảng 4 đến 35 tuần.");
          valid = false;
        }
        if (venue.length < 5) {
          setFieldError(sportVenueInput, "Vui lòng mô tả tiêu chuẩn sân bãi tối thiểu 5 ký tự.");
          valid = false;
        }

        const selectedGrades = [];
        sportForm.querySelectorAll('input[name="sportGrades"]:checked').forEach(function (cb) {
          selectedGrades.push(cb.value);
        });
        if (!selectedGrades.length) {
          if (sportGradeError) {
            sportGradeError.textContent = "Phải chọn ít nhất một khối lớp áp dụng (10, 11 hoặc 12).";
            sportGradeError.style.display = "block";
          }
          valid = false;
        }

        const equipmentItems = [];
        const rows = equipmentListEditor.querySelectorAll(".equipment-editor-row");
        rows.forEach(function (row) {
          const nameVal = row.querySelector(".equip-name-input").value.trim();
          const qtyVal = Number(row.querySelector(".equip-qty-input").value);
          const unitVal = row.querySelector(".equip-unit-input").value.trim();
          if (!nameVal || !unitVal || !Number.isFinite(qtyVal) || qtyVal < 1 || qtyVal > 500) {
            valid = false;
            if (equipmentError) {
              equipmentError.textContent = "Tên thiết bị, đơn vị không được rỗng và số lượng phải từ 1 đến 500.";
              equipmentError.style.display = "block";
            }
          } else {
            equipmentItems.push({ name: nameVal, qty: Math.round(qtyVal), unit: unitVal });
          }
        });

        if (!equipmentItems.length) {
          valid = false;
          if (equipmentError) {
            equipmentError.textContent = "Cần khai báo ít nhất 1 thiết bị sân bãi.";
            equipmentError.style.display = "block";
          }
        }

        if (!valid) {
          sc.showToast("Dữ liệu cấu hình chưa hợp lệ. Vui lòng kiểm tra lại.", "error");
          return;
        }

        const sportId = sportIdInput.value;
        const idx = sports.findIndex(function (s) { return s.id === sportId; });
        if (idx !== -1) {
          sports[idx].periodsPerWeek = periods;
          sports[idx].weeksPerYear = weeks;
          sports[idx].grades = selectedGrades;
          sports[idx].venue = venue;
          sports[idx].notes = sportNotesInput.value.trim();
          sports[idx].equipment = equipmentItems;

          saveStorageArray(SPORTS_KEY, sports);
          appendActivityLog(
            "sport",
            "info",
            "Cập nhật cấu hình môn " + sports[idx].name,
            periods + " tiết/tuần · Khối " + selectedGrades.join(", ") + " · " + equipmentItems.length + " hạng mục thiết bị."
          );
          sc.showToast('Đã lưu cấu hình môn "' + sports[idx].name + '" thành công.', "success");
          closeModal("sportConfigModal");
          renderSportsGrid();
        }
      });
    }

    if (searchInput) { searchInput.addEventListener("input", renderSportsGrid); }
    if (statusFilter) { statusFilter.addEventListener("change", renderSportsGrid); }
    if (gradeFilter) { gradeFilter.addEventListener("change", renderSportsGrid); }
    if (resetFilterBtn) {
      resetFilterBtn.addEventListener("click", function () {
        if (searchInput) { searchInput.value = ""; }
        if (statusFilter) { statusFilter.value = "all"; }
        if (gradeFilter) { gradeFilter.value = "all"; }
        renderSportsGrid();
      });
    }
    if (restoreDefaultBtn) {
      restoreDefaultBtn.addEventListener("click", function () {
        sports = cloneData(DEFAULT_SPORTS);
        saveStorageArray(SPORTS_KEY, sports);
        appendActivityLog("sport", "accent", "Khôi phục cấu hình mặc định 7 môn THPT", "Đặt lại số tiết chuẩn và định mức thiết bị ban đầu.");
        sc.showToast("Đã khôi phục cấu hình chuẩn cho 7 môn thể thao THPT.", "success");
        renderSportsGrid();
      });
    }

    bindModalCloseHandlers();
    loadSports(false);
  }

  function initSettingsPage() {
    const sc = window.SportCoach;
    const settingsForm = document.getElementById("settingsForm");
    const themeOptions = document.querySelectorAll("[data-theme-choice]");
    const fontSizeBtns = document.querySelectorAll("[data-fontsize-choice]");
    const notifEmail = document.getElementById("notifEmail");
    const notifReminder = document.getElementById("notifReminder");
    const notifSystem = document.getElementById("notifSystem");
    const notifWeekly = document.getElementById("notifWeekly");
    const resetBtn = document.getElementById("resetSettingsBtn");
    const roleSwitcherBtns = document.querySelectorAll("[data-switch-role]");
    const activeRoleBadge = document.getElementById("settingsCurrentRoleBadge");

    let draft = sc.getSettings();

    function syncControls(cfg) {
      themeOptions.forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-theme-choice") === cfg.theme);
      });
      fontSizeBtns.forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-fontsize-choice") === cfg.fontSize);
      });
      if (notifEmail) { notifEmail.checked = Boolean(cfg.notifications.email); }
      if (notifReminder) { notifReminder.checked = Boolean(cfg.notifications.trainingReminder); }
      if (notifSystem) { notifSystem.checked = Boolean(cfg.notifications.systemAlert); }
      if (notifWeekly) { notifWeekly.checked = Boolean(cfg.notifications.weeklyReport); }
    }

    function syncRoleButtons() {
      const session = sc.getSession();
      if (activeRoleBadge) {
        activeRoleBadge.textContent = sc.ROLE_LABELS[session.role] || "Khách";
      }
      roleSwitcherBtns.forEach(function (btn) {
        btn.classList.toggle("btn-primary", btn.getAttribute("data-switch-role") === session.role);
        btn.classList.toggle("btn-outline", btn.getAttribute("data-switch-role") !== session.role);
      });
    }

    themeOptions.forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.theme = btn.getAttribute("data-theme-choice");
        sc.applySettings(draft);
        syncControls(draft);
      });
    });

    fontSizeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        draft.fontSize = btn.getAttribute("data-fontsize-choice");
        sc.applySettings(draft);
        syncControls(draft);
      });
    });

    if (settingsForm) {
      settingsForm.addEventListener("submit", function (event) {
        event.preventDefault();
        draft.notifications = {
          email: notifEmail ? notifEmail.checked : true,
          trainingReminder: notifReminder ? notifReminder.checked : true,
          systemAlert: notifSystem ? notifSystem.checked : true,
          weeklyReport: notifWeekly ? notifWeekly.checked : false
        };
        sc.saveSettings(draft);
        appendActivityLog("system", "info", "Cập nhật cài đặt hiển thị & thông báo", "Giao diện: " + (draft.theme === "dark" ? "Tối" : "Sáng") + " · Cỡ chữ: " + draft.fontSize);
        sc.showToast("Đã lưu tùy chọn cài đặt thành công.", "success");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        draft = sc.saveSettings({
          theme: "light",
          fontSize: "medium",
          notifications: {
            email: true,
            trainingReminder: true,
            systemAlert: true,
            weeklyReport: false
          }
        });
        syncControls(draft);
        sc.showToast("Đã khôi phục cài đặt mặc định.", "info");
      });
    }

    const demoAccounts = {
      guest: { id: "GUEST-000", name: "Khách tham quan", email: "", role: "guest", grade: "" },
      student: { id: "HS-1001", name: "Nguyễn Gia Huy", email: "huy.ng10a1@sportcoach.edu.vn", role: "student", grade: "10" },
      teacher: { id: "GV-001", name: "Trần Minh Quân", email: "quan.tm@sportcoach.edu.vn", role: "teacher", grade: "10" },
      admin: { id: "ADM-001", name: "Nguyễn Quản Trị", email: "admin@sportcoach.edu.vn", role: "admin", grade: "" }
    };

    roleSwitcherBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetRole = btn.getAttribute("data-switch-role");
        const demoUser = demoAccounts[targetRole];
        if (!demoUser) {
          return;
        }
        sc.setSession(demoUser);
        sc.renderShell();
        syncRoleButtons();
        sc.showToast("Đã chuyển sang phiên vai trò " + sc.ROLE_LABELS[targetRole] + ".", "success");
      });
    });

    document.addEventListener("sportcoach:settings-changed", function (event) {
      if (event.detail) {
        draft = event.detail;
        syncControls(draft);
      }
    });

    syncControls(draft);
    syncRoleButtons();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body ? document.body.dataset.page : "";
    if (page === "admin-dashboard") {
      initDashboardPage();
    } else if (page === "admin-user-management") {
      initUserManagementPage();
    } else if (page === "admin-sport-config") {
      initSportConfigPage();
    } else if (page === "settings") {
      initSettingsPage();
    }
  });
})();
