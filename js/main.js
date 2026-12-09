(function () {
  "use strict";

  const SESSION_KEY = "sportcoach_session";
  const SETTINGS_KEY = "sportcoach_settings";

  const ROLE_LABELS = {
    guest: "Khách",
    student: "Học sinh",
    teacher: "Giáo viên",
    admin: "Quản trị viên"
  };

  const DEFAULT_SETTINGS = {
    theme: "light",
    fontSize: "medium",
    notifications: {
      email: true,
      trainingReminder: true,
      systemAlert: true,
      weeklyReport: false
    }
  };

  const ICONS = {
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    sports: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M4.93 4.93l14.14 14.14"></path><path d="M19.07 4.93L4.93 19.07"></path></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    video: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>',
    activity: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>',
    chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
    award: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>',
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',
    message: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
    logout: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>',
    login: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>',
    sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>'
  };

  function isInPagesDir() {
    const path = window.location.pathname.replace(/\\/g, "/");
    return path.indexOf("/pages/") !== -1;
  }

  function resolvePath(targetFromRoot) {
    if (isInPagesDir()) {
      if (targetFromRoot.indexOf("pages/") === 0) {
        return targetFromRoot.slice(6);
      }
      return "../" + targetFromRoot;
    }
    return targetFromRoot;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    const cleaned = String(name || "SC").trim();
    if (!cleaned) {
      return "SC";
    }
    const parts = cleaned.split(/\s+/);
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) {
        return Object.assign({}, DEFAULT_SETTINGS, {
          notifications: Object.assign({}, DEFAULT_SETTINGS.notifications)
        });
      }
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === "dark" ? "dark" : "light",
        fontSize: ["small", "medium", "large"].includes(parsed.fontSize) ? parsed.fontSize : "medium",
        notifications: Object.assign({}, DEFAULT_SETTINGS.notifications, parsed.notifications || {})
      };
    } catch (err) {
      return Object.assign({}, DEFAULT_SETTINGS, {
        notifications: Object.assign({}, DEFAULT_SETTINGS.notifications)
      });
    }
  }

  function applySettings(settings) {
    const cfg = settings || getSettings();
    document.documentElement.setAttribute("data-theme", cfg.theme);
    document.documentElement.setAttribute("data-font-size", cfg.fontSize);
    const themeBtn = document.getElementById("quickThemeToggle");
    if (themeBtn) {
      themeBtn.innerHTML = cfg.theme === "dark" ? ICONS.sun : ICONS.moon;
      themeBtn.setAttribute("title", cfg.theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
      themeBtn.setAttribute("aria-label", cfg.theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
    }
  }

  function saveSettings(newSettings) {
    const merged = {
      theme: newSettings.theme === "dark" ? "dark" : "light",
      fontSize: ["small", "medium", "large"].includes(newSettings.fontSize) ? newSettings.fontSize : "medium",
      notifications: Object.assign({}, DEFAULT_SETTINGS.notifications, newSettings.notifications || {})
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    applySettings(merged);
    return merged;
  }

  function getDefaultSessionForPage() {
    const required = document.body ? document.body.dataset.roleRequired : "";
    if (required === "admin") {
      return {
        id: "ADM-001",
        name: "Nguyễn Quản Trị",
        email: "admin@sportcoach.edu.vn",
        role: "admin",
        grade: ""
      };
    }
    return {
      id: "GUEST-000",
      name: "Khách tham quan",
      email: "guest@sportcoach.edu.vn",
      role: "guest",
      grade: ""
    };
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) {
        const fallback = getDefaultSessionForPage();
        if (document.body && document.body.dataset.roleRequired === "admin") {
          localStorage.setItem(SESSION_KEY, JSON.stringify(fallback));
        }
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !ROLE_LABELS[parsed.role]) {
        return getDefaultSessionForPage();
      }
      return parsed;
    } catch (err) {
      return getDefaultSessionForPage();
    }
  }

  function setSession(userObj) {
    const validRole = ROLE_LABELS[userObj && userObj.role] ? userObj.role : "guest";
    const session = {
      id: (userObj && userObj.id) || "USR-" + Date.now(),
      name: (userObj && userObj.name) || ROLE_LABELS[validRole],
      email: (userObj && userObj.email) || "",
      role: validRole,
      grade: (userObj && userObj.grade) || ""
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function getRoleHomeUrl(role) {
    const map = {
      admin: "pages/admin-dashboard.html",
      teacher: "pages/teacher-dashboard.html",
      student: "pages/student-dashboard.html",
      guest: "index.html"
    };
    return resolvePath(map[role] || "index.html");
  }

  function getNavConfigByRole(role) {
    const menus = {
      guest: [
        {
          section: "Khám phá",
          items: [
            { id: "index", label: "Trang chủ", href: "index.html", icon: "home" },
            { id: "visitor-sport-overview", label: "Giới thiệu môn thể chất", href: "pages/visitor-sport-overview.html", icon: "sports" },
            { id: "visitor-clip-preview", label: "Xem thử video động tác", href: "pages/visitor-clip-preview.html", icon: "video" },
            { id: "visitor-sport-feedback", label: "Góp ý môn thể thao", href: "pages/visitor-sport-feedback.html", icon: "message" }
          ]
        },
        {
          section: "Hệ thống",
          items: [
            { id: "settings", label: "Cài đặt hiển thị", href: "pages/settings.html", icon: "settings" }
          ]
        }
      ],
      student: [
        {
          section: "Học tập & Luyện tập",
          items: [
            { id: "student-dashboard", label: "Tổng quan học tập", href: "pages/student-dashboard.html", icon: "dashboard" },
            { id: "student-lesson-view", label: "Giáo án & Video động tác", href: "pages/student-lesson-view.html", icon: "book" },
            { id: "student-training-log", label: "Nhật ký luyện tập", href: "pages/student-training-log.html", icon: "activity" },
            { id: "student-progress", label: "Tiến độ thể lực", href: "pages/student-progress.html", icon: "chart" }
          ]
        },
        {
          section: "Tài khoản",
          items: [
            { id: "settings", label: "Cài đặt", href: "pages/settings.html", icon: "settings" }
          ]
        }
      ],
      teacher: [
        {
          section: "Giảng dạy",
          items: [
            { id: "teacher-dashboard", label: "Tổng quan giảng dạy", href: "pages/teacher-dashboard.html", icon: "dashboard" },
            { id: "teacher-lesson-plan", label: "Soạn giáo án tuần", href: "pages/teacher-lesson-plan.html", icon: "book" },
            { id: "teacher-move-video", label: "Quản lý video động tác", href: "pages/teacher-move-video.html", icon: "video" },
            { id: "teacher-skill-grading", label: "Chấm điểm kỹ thuật", href: "pages/teacher-skill-grading.html", icon: "award" },
            { id: "teacher-tournament", label: "Tổ chức thi đấu", href: "pages/teacher-tournament.html", icon: "sports" }
          ]
        },
        {
          section: "Hệ thống",
          items: [
            { id: "settings", label: "Cài đặt", href: "pages/settings.html", icon: "settings" }
          ]
        }
      ],
      admin: [
        {
          section: "Quản trị hệ thống",
          items: [
            { id: "admin-dashboard", label: "Bảng điều khiển", href: "pages/admin-dashboard.html", icon: "dashboard" },
            { id: "admin-user-management", label: "Quản lý người dùng", href: "pages/admin-user-management.html", icon: "users" },
            { id: "admin-sport-config", label: "Cấu hình 7 môn thể thao", href: "pages/admin-sport-config.html", icon: "sports" }
          ]
        },
        {
          section: "Tùy chỉnh",
          items: [
            { id: "settings", label: "Cài đặt hệ thống", href: "pages/settings.html", icon: "settings" }
          ]
        }
      ]
    };
    return menus[role] || menus.guest;
  }

  function enforceRouteAccess(session) {
    const required = document.body ? document.body.dataset.roleRequired : "";
    if (!required || required === "any") {
      return true;
    }
    const allowedRoles = required.split(",").map(function (item) {
      return item.trim();
    });
    if (!allowedRoles.includes(session.role)) {
      window.location.href = resolvePath("pages/403.html");
      return false;
    }
    return true;
  }

  function renderSidebar(session) {
    const sidebar = document.getElementById("appSidebar");
    if (!sidebar) {
      return;
    }
    const activePage = (document.body && document.body.dataset.page) || "";
    const sections = getNavConfigByRole(session.role);
    const navHtml = sections.map(function (group) {
      const linksHtml = group.items.map(function (item) {
        const isActive = item.id === activePage ? " active" : "";
        return (
          '<a class="nav-link' + isActive + '" href="' + resolvePath(item.href) + '">' +
            '<span class="nav-icon" aria-hidden="true">' + (ICONS[item.icon] || "") + "</span>" +
            "<span>" + escapeHtml(item.label) + "</span>" +
          "</a>"
        );
      }).join("");
      return '<div class="nav-section-title">' + escapeHtml(group.section) + "</div>" + linksHtml;
    }).join("");

    const footerBtnHtml = session.role === "guest"
      ? '<a class="btn btn-primary" style="width:100%" href="' + resolvePath("pages/login.html") + '">' +
          ICONS.login + "<span>Đăng nhập</span></a>"
      : '<button type="button" class="sidebar-logout-btn" id="logoutBtn">' +
          ICONS.logout + "<span>Đăng xuất</span></button>";

    sidebar.innerHTML =
      '<div class="sidebar-header">' +
        '<a class="sidebar-brand" href="' + getRoleHomeUrl(session.role) + '">' +
          '<span class="brand-mark">SC</span>' +
          '<span>SportCoach<span class="brand-sub">GDTC Phổ thông</span></span>' +
        "</a>" +
        '<button type="button" class="sidebar-close" id="sidebarCloseBtn" aria-label="Đóng menu">&times;</button>' +
      "</div>" +
      '<div class="sidebar-role-card">' +
        '<span class="sidebar-avatar">' + escapeHtml(getInitials(session.name)) + "</span>" +
        '<div class="sidebar-user-meta">' +
          '<span class="sidebar-user-name">' + escapeHtml(session.name) + "</span>" +
          '<span class="sidebar-user-role">' + escapeHtml(ROLE_LABELS[session.role]) + "</span>" +
        "</div>" +
      "</div>" +
      '<nav class="sidebar-nav" aria-label="Điều hướng chính">' + navHtml + "</nav>" +
      '<div class="sidebar-footer">' + footerBtnHtml + "</div>";
  }

  function renderTopbar(session) {
    const topbar = document.getElementById("appTopbar");
    if (!topbar) {
      return;
    }
    const pageTitle = (document.body && document.body.dataset.title) || "SportCoach";
    const pageSubtitle = (document.body && document.body.dataset.subtitle) || "Hệ thống hỗ trợ giảng dạy và học tập môn Giáo dục thể chất";
    const settings = getSettings();
    const themeIcon = settings.theme === "dark" ? ICONS.sun : ICONS.moon;

    topbar.innerHTML =
      '<div class="topbar-left">' +
        '<button type="button" class="menu-toggle" id="sidebarToggleBtn" aria-label="Mở menu điều hướng" aria-expanded="false">' +
          ICONS.menu +
        "</button>" +
        '<div class="topbar-breadcrumb">' +
          '<span class="topbar-title">' + escapeHtml(pageTitle) + "</span>" +
          '<span class="topbar-subtitle">' + escapeHtml(pageSubtitle) + "</span>" +
        "</div>" +
      "</div>" +
      '<div class="topbar-actions">' +
        '<button type="button" class="btn btn-outline btn-icon" id="quickThemeToggle" title="Chuyển chế độ sáng/tối" aria-label="Chuyển chế độ sáng/tối">' +
          themeIcon +
        "</button>" +
        '<div class="topbar-user-pill">' +
          '<span class="avatar-sm">' + escapeHtml(getInitials(session.name)) + "</span>" +
          '<span class="topbar-user-text">' + escapeHtml(session.name) + " · " + escapeHtml(ROLE_LABELS[session.role]) + "</span>" +
        "</div>" +
      "</div>";
  }

  function bindNavigationEvents() {
    const sidebar = document.getElementById("appSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const toggleBtn = document.getElementById("sidebarToggleBtn");
    const closeBtn = document.getElementById("sidebarCloseBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const quickThemeBtn = document.getElementById("quickThemeToggle");

    function openSidebar() {
      if (sidebar) {
        sidebar.classList.add("is-open");
      }
      if (overlay) {
        overlay.classList.add("is-open");
      }
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-expanded", "true");
      }
    }

    function closeSidebar() {
      if (sidebar) {
        sidebar.classList.remove("is-open");
      }
      if (overlay) {
        overlay.classList.remove("is-open");
      }
      if (toggleBtn) {
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", openSidebar);
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", closeSidebar);
    }
    if (overlay) {
      overlay.addEventListener("click", closeSidebar);
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeSidebar();
      }
    });

    if (quickThemeBtn) {
      quickThemeBtn.addEventListener("click", function () {
        const current = getSettings();
        const nextTheme = current.theme === "dark" ? "light" : "dark";
        saveSettings(Object.assign({}, current, { theme: nextTheme }));
        showToast(nextTheme === "dark" ? "Đã chuyển sang giao diện tối." : "Đã chuyển sang giao diện sáng.", "info");
        document.dispatchEvent(new CustomEvent("sportcoach:settings-changed", { detail: getSettings() }));
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        logout();
      });
    }
  }

  function logout() {
    setSession({
      id: "GUEST-000",
      name: "Khách tham quan",
      email: "",
      role: "guest",
      grade: ""
    });
    showToast("Bạn đã đăng xuất khỏi hệ thống SportCoach.", "success");
    window.setTimeout(function () {
      window.location.href = resolvePath("pages/settings.html");
    }, 650);
  }

  function ensureToastContainer() {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      container.setAttribute("aria-atomic", "true");
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type, duration) {
    const validTypes = ["success", "error", "warning", "info"];
    const toastType = validTypes.includes(type) ? type : "info";
    const timeout = typeof duration === "number" ? duration : 3400;
    const container = ensureToastContainer();

    const toast = document.createElement("div");
    toast.className = "toast toast-" + toastType;
    toast.setAttribute("role", "status");
    toast.innerHTML =
      '<div class="toast-message">' + escapeHtml(message) + "</div>" +
      '<button type="button" class="toast-close" aria-label="Đóng thông báo">&times;</button>';

    const closeBtn = toast.querySelector(".toast-close");
    function dismiss() {
      if (toast.classList.contains("is-hiding")) {
        return;
      }
      toast.classList.add("is-hiding");
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 220);
    }

    closeBtn.addEventListener("click", dismiss);
    container.appendChild(toast);

    if (timeout > 0) {
      window.setTimeout(dismiss, timeout);
    }
  }

  function renderLoadingState(container, message) {
    if (!container) {
      return;
    }
    const text = message || "Đang tải dữ liệu, vui lòng chờ...";
    container.innerHTML =
      '<div class="state-box state-loading" role="status" aria-live="polite">' +
        '<div class="spinner" aria-hidden="true"></div>' +
        '<span class="badge badge-loading">Đang tải</span>' +
        '<p class="state-desc">' + escapeHtml(text) + "</p>" +
      "</div>";
  }

  function renderEmptyState(container, options) {
    if (!container) {
      return;
    }
    const opts = options || {};
    const title = opts.title || "Chưa có dữ liệu hiển thị";
    const description = opts.description || "Không tìm thấy bản ghi phù hợp với điều kiện hiện tại.";
    const actionHtml = opts.actionText
      ? '<button type="button" class="btn btn-primary btn-sm" id="stateEmptyActionBtn">' + escapeHtml(opts.actionText) + "</button>"
      : "";

    container.innerHTML =
      '<div class="state-box state-empty">' +
        '<div class="state-icon" aria-hidden="true">&#128269;</div>' +
        '<span class="badge badge-empty">Rỗng</span>' +
        '<h3 class="state-title">' + escapeHtml(title) + "</h3>" +
        '<p class="state-desc">' + escapeHtml(description) + "</p>" +
        actionHtml +
      "</div>";

    if (opts.actionText && typeof opts.onAction === "function") {
      const btn = container.querySelector("#stateEmptyActionBtn");
      if (btn) {
        btn.addEventListener("click", opts.onAction);
      }
    }
  }

  function renderErrorState(container, options) {
    if (!container) {
      return;
    }
    const opts = options || {};
    const title = opts.title || "Đã xảy ra lỗi khi tải dữ liệu";
    const description = opts.description || "Không thể đọc dữ liệu hệ thống. Vui lòng kiểm tra lại và thử tải lại.";
    const retryText = opts.retryText || "Thử lại";

    container.innerHTML =
      '<div class="state-box state-error" role="alert">' +
        '<div class="state-icon" aria-hidden="true">!</div>' +
        '<span class="badge badge-error">Lỗi</span>' +
        '<h3 class="state-title">' + escapeHtml(title) + "</h3>" +
        '<p class="state-desc">' + escapeHtml(description) + "</p>" +
        '<button type="button" class="btn btn-danger btn-sm" id="stateErrorRetryBtn">' + escapeHtml(retryText) + "</button>" +
      "</div>";

    if (typeof opts.onRetry === "function") {
      const btn = container.querySelector("#stateErrorRetryBtn");
      if (btn) {
        btn.addEventListener("click", opts.onRetry);
      }
    }
  }

  function initErrorPages(session) {
    const page = document.body ? document.body.dataset.page : "";
    if (page === "error-403") {
      const roleEl = document.getElementById("currentRoleLabel");
      const homeLink = document.getElementById("roleHomeLink");
      if (roleEl) {
        roleEl.textContent = ROLE_LABELS[session.role] || "Khách";
      }
      if (homeLink) {
        homeLink.setAttribute("href", getRoleHomeUrl(session.role));
      }
    }
    if (page === "error-404") {
      const roleHomeBtn = document.getElementById("roleDashboardLink");
      if (roleHomeBtn) {
        roleHomeBtn.setAttribute("href", getRoleHomeUrl(session.role));
      }
    }
  }

  function initFlashcards() {
    document.querySelectorAll(".flashcard").forEach(function (card) {
      card.addEventListener("click", function () {
        card.classList.toggle("is-flipped");
      });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.classList.toggle("is-flipped");
        }
      });
    });
  }

  function initSvgTooltips() {
    document.querySelectorAll(".svg-diagram-wrapper").forEach(function (wrapper) {
      const tooltip = wrapper.querySelector(".svg-tooltip");
      if (!tooltip) {
        return;
      }
      wrapper.querySelectorAll(".svg-hotspot").forEach(function (spot) {
        function showSpot() {
          const title = spot.getAttribute("data-tooltip-title") || "";
          const desc = spot.getAttribute("data-tooltip") || "";
          tooltip.innerHTML =
            (title ? '<span class="svg-tooltip-title">' + escapeHtml(title) + "</span>" : "") +
            escapeHtml(desc);
          const wrapperRect = wrapper.getBoundingClientRect();
          const spotRect = spot.getBoundingClientRect();
          const left = spotRect.left - wrapperRect.left + spotRect.width / 2;
          const top = spotRect.top - wrapperRect.top;
          tooltip.style.left = left + "px";
          tooltip.style.top = top + "px";
          tooltip.classList.add("is-visible");
        }
        function hideSpot() {
          tooltip.classList.remove("is-visible");
        }
        spot.addEventListener("mouseenter", showSpot);
        spot.addEventListener("focus", showSpot);
        spot.addEventListener("mouseleave", hideSpot);
        spot.addEventListener("blur", hideSpot);
      });
    });
  }

  function formatDateTime(isoString) {
    if (!isoString) {
      return "";
    }
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return String(isoString);
    }
    return date.toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }

  applySettings(getSettings());

  window.SportCoach = {
    ROLE_LABELS: ROLE_LABELS,
    getSession: getSession,
    setSession: setSession,
    logout: logout,
    getSettings: getSettings,
    saveSettings: saveSettings,
    applySettings: applySettings,
    getRoleHomeUrl: getRoleHomeUrl,
    resolvePath: resolvePath,
    showToast: showToast,
    renderLoadingState: renderLoadingState,
    renderEmptyState: renderEmptyState,
    renderErrorState: renderErrorState,
    escapeHtml: escapeHtml,
    getInitials: getInitials,
    formatDateTime: formatDateTime,
    renderShell: function () {
      const currentSession = getSession();
      renderSidebar(currentSession);
      renderTopbar(currentSession);
      bindNavigationEvents();
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    applySettings(getSettings());
    const session = getSession();
    if (!enforceRouteAccess(session)) {
      return;
    }
    renderSidebar(session);
    renderTopbar(session);
    bindNavigationEvents();
    initErrorPages(session);
    initFlashcards();
    initSvgTooltips();
  });
})();
