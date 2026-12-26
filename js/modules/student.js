(function () {
  "use strict";

  let activeStream = null;
  let timerInterval = null;
  let elapsedSeconds = 0;

  function stopCameraStream() {
    if (activeStream) {
      activeStream.getTracks().forEach(function (t) { t.stop(); });
      activeStream = null;
    }
  }

  let shellObserver = null;
  let patchingShell = false;

  function rewriteStudentNavLinks() {
    document.querySelectorAll(".sidebar-nav a, .page-content a, .topbar a").forEach(function (link) {
      const href = link.getAttribute("href");
      if (!href) return;
      if (href === "notifications.html" || href.endsWith("/notifications.html")) {
        link.setAttribute("href", href.slice(0, href.length - "notifications.html".length) + "student-notifications.html");
      } else if (href === "settings.html" || href.endsWith("/settings.html")) {
        link.setAttribute("href", href.slice(0, href.length - "settings.html".length) + "student-settings.html");
      }
    });
  }

  function applyStudentArenaBranding() {
    if (patchingShell) return;
    patchingShell = true;
    try {
      const page = document.body ? document.body.getAttribute("data-page") : "";
      const mottoEl = document.querySelector(".sidebar-role-motto");
      if (mottoEl && mottoEl.textContent !== "Đấu Trường Siêu Xe") mottoEl.textContent = "Đấu Trường Siêu Xe";
      const chipEl = document.querySelector(".topbar-theme-chip");
      if (chipEl && chipEl.textContent !== "Đấu Trường Siêu Xe") chipEl.textContent = "Đấu Trường Siêu Xe";
      const kickerEl = document.querySelector(".role-sub-banner-kicker");
      if (kickerEl && kickerEl.textContent !== "SPORTCOACH TURBO • ĐẤU TRƯỜNG HỌC SINH") {
        kickerEl.textContent = "SPORTCOACH TURBO • ĐẤU TRƯỜNG HỌC SINH";
      }
      const subEl = document.querySelector(".role-sub-banner p");
      if (subEl) {
        const subMap = {
          notifications: "Cập nhật nhanh lịch kiểm tra thực hành, giải đấu trường và thông báo mới nhất từ giáo viên thể dục.",
          settings: "Tùy chỉnh cỡ chữ, nhắc lịch tập luyện, hiệu ứng thời tiết 4 mùa và chế độ AI JSON / API LLM nâng cao.",
          profile: "Quản lý thông tin tài khoản học sinh, lớp học và bảo mật mật khẩu đăng nhập hệ thống."
        };
        const nextSub = subMap[page] || "Không gian rèn luyện thể thao tốc độ chuẩn game, theo dõi phong độ và bứt phá thành tích 7 môn THPT.";
        if (subEl.textContent !== nextSub) subEl.textContent = nextSub;
      }
      rewriteStudentNavLinks();
    } finally {
      patchingShell = false;
    }
    watchStudentShell();
  }

  function watchStudentShell() {
    if (shellObserver || typeof MutationObserver === "undefined") return;
    shellObserver = new MutationObserver(function () {
      const sess = window.SportApp && window.SportApp.getSession ? window.SportApp.getSession() : null;
      if (sess && sess.role === "student") applyStudentArenaBranding();
    });
    const sidebarEl = document.getElementById("app-sidebar");
    const topbarEl = document.getElementById("app-topbar");
    const bannerEl = document.getElementById("role-sub-banner");
    if (sidebarEl) shellObserver.observe(sidebarEl, { childList: true });
    if (topbarEl) shellObserver.observe(topbarEl, { childList: true });
    if (bannerEl) shellObserver.observe(bannerEl, { childList: true });
  }

  function renderLlmConfigForm(hostEl, onSaved) {
    if (!hostEl || !window.StudentAIEngine) return;
    const cfg = window.StudentAIEngine.getConfig();
    const uidPrefix = "llm_" + Math.random().toString(36).slice(2, 7) + "_";
    hostEl.innerHTML =
      '<div class="form-row">' +
      '<div class="form-group">' +
      '<label class="form-label" for="' + uidPrefix + 'mode">Chế độ xử lý AI</label>' +
      '<select id="' + uidPrefix + 'mode" class="form-control">' +
      '<option value="simulated"' + (cfg.mode !== "live_api" ? " selected" : "") + '>JSON giả lập JS theo quy tắc (Mặc định • Chạy offline)</option>' +
      '<option value="live_api"' + (cfg.mode === "live_api" ? " selected" : "") + '>API LLM nâng cao (OpenAI-compatible JSON • Tự dự phòng)</option>' +
      '</select>' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="' + uidPrefix + 'model">Tên mô hình LLM</label>' +
      '<input type="text" id="' + uidPrefix + 'model" class="form-control" value="' + window.SportApp.escapeHtml(cfg.model || "gpt-4o-mini") + '" placeholder="gpt-4o-mini">' +
      '</div>' +
      '</div>' +
      '<div class="form-row">' +
      '<div class="form-group">' +
      '<label class="form-label" for="' + uidPrefix + 'endpoint">Endpoint API LLM (tùy chọn nâng cao)</label>' +
      '<input type="text" id="' + uidPrefix + 'endpoint" class="form-control" value="' + window.SportApp.escapeHtml(cfg.endpoint || "") + '" placeholder="https://api.openai.com/v1/chat/completions">' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="' + uidPrefix + 'key">API Key (chỉ lưu cục bộ trình duyệt)</label>' +
      '<input type="password" id="' + uidPrefix + 'key" class="form-control" value="' + window.SportApp.escapeHtml(cfg.apiKey || "") + '" placeholder="Để trống nếu dùng JSON giả lập JS">' +
      '</div>' +
      '</div>' +
      '<div class="table-actions" style="flex-wrap:wrap;">' +
      '<button type="button" class="btn btn-primary btn-sm" id="' + uidPrefix + 'save">Lưu cấu hình AI</button>' +
      '<button type="button" class="btn btn-glass btn-sm" id="' + uidPrefix + 'reset">Về mặc định (JSON giả lập)</button>' +
      '</div>';

    document.getElementById(uidPrefix + "save").addEventListener("click", function () {
      const next = window.StudentAIEngine.saveConfig({
        mode: document.getElementById(uidPrefix + "mode").value,
        model: document.getElementById(uidPrefix + "model").value.trim() || "gpt-4o-mini",
        endpoint: document.getElementById(uidPrefix + "endpoint").value.trim(),
        apiKey: document.getElementById(uidPrefix + "key").value.trim()
      });
      window.SportApp.toast(next.mode === "live_api" ? "Đã lưu chế độ API LLM nâng cao (có tự dự phòng JSON giả lập)." : "Đã lưu chế độ JSON giả lập JS theo quy tắc.");
      if (typeof onSaved === "function") onSaved(next);
    });

    document.getElementById(uidPrefix + "reset").addEventListener("click", function () {
      const next = window.StudentAIEngine.saveConfig({
        mode: "simulated",
        endpoint: "https://api.openai.com/v1/chat/completions",
        model: "gpt-4o-mini",
        apiKey: ""
      });
      renderLlmConfigForm(hostEl, onSaved);
      window.SportApp.toast("Đã đặt lại chế độ JSON giả lập JS mặc định.");
      if (typeof onSaved === "function") onSaved(next);
    });
  }

  function renderSwotGridHtml(strengths, weaknesses, adjustments) {
    const mkList = function (arr) {
      return (arr || []).map(function (item) {
        return '<li>' + window.SportApp.escapeHtml(item) + '</li>';
      }).join("");
    };
    return (
      '<div class="stu-swot-grid">' +
      '<div class="stu-swot-col is-strong"><h5>Điểm mạnh</h5><ul>' + mkList(strengths) + '</ul></div>' +
      '<div class="stu-swot-col is-weak"><h5>Điểm yếu</h5><ul>' + mkList(weaknesses) + '</ul></div>' +
      '<div class="stu-swot-col is-adjust"><h5>Gợi ý điều chỉnh</h5><ul>' + mkList(adjustments) + '</ul></div>' +
      '</div>'
    );
  }

  function renderBenchmarkGridHtml(cmpObj) {
    if (!cmpObj) return "";
    const keys = ["distanceM", "laps", "durationMin", "speedMs"];
    return keys.map(function (k) {
      const c = cmpObj[k];
      if (!c) return "";
      const bCls = c.status === "exceeded" ? "badge-green" : (c.status === "met" ? "badge-blue" : "badge-orange");
      const diffTxt = (c.diff > 0 ? "+" : "") + c.diff;
      return (
        '<div class="stu-bench-card ' + c.status + '">' +
        '<div class="flex-between" style="gap:6px;">' +
        '<span class="text-sm text-muted">' + window.SportApp.escapeHtml(c.label) + '</span>' +
        '<span class="badge ' + bCls + '">' + window.SportApp.escapeHtml(c.statusLabel) + ' (' + c.ratioPct + '%)</span>' +
        '</div>' +
        '<div class="bench-val">' + c.actual + ' ' + window.SportApp.escapeHtml(c.unit) + '</div>' +
        '<div class="text-sm text-muted" style="margin-top:4px;">Chuẩn khối: ' + c.standard + ' ' + window.SportApp.escapeHtml(c.unit) + ' (' + diffTxt + ')</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderJsonViewerHtml(requestJson, responseJson, fallbackNotice) {
    const noticeHtml = fallbackNotice
      ? '<div class="mistake-box" style="margin-top:8px;margin-bottom:8px;">' + window.SportApp.escapeHtml(fallbackNotice) + '</div>'
      : "";
    const combined = {
      requestPayload: requestJson,
      llmJsonResponse: responseJson
    };
    return (
      noticeHtml +
      '<details class="stu-json-details">' +
      '<summary>Xem dữ liệu JSON mô phỏng / API LLM (Request &amp; Response)</summary>' +
      '<pre class="stu-json-pre">' + window.SportApp.escapeHtml(JSON.stringify(combined, null, 2)) + '</pre>' +
      '</details>'
    );
  }

  function syncStudentIdentityToScores(user) {
    if (!user || user.role !== "student" || !window.SportAPI) return;
    const scores = window.SportAPI.getPracticeScores();
    let changed = false;
    const updated = scores.map(function (sc) {
      if (sc.studentId === user.id) {
        const nextName = user.name || sc.studentName;
        const nextClass = user.className || sc.className;
        if (sc.studentName !== nextName || sc.className !== nextClass) {
          changed = true;
          return Object.assign({}, sc, { studentName: nextName, className: nextClass });
        }
      }
      return sc;
    });
    if (changed) window.SportAPI.savePracticeScores(updated);
  }

  function initStudentSharedPage() {
    const sess = window.SportApp && window.SportApp.getSession ? window.SportApp.getSession() : null;
    if (!sess) return;
    const path = (window.location && window.location.pathname) ? window.location.pathname : "";
    if (sess.role !== "student") {
      if (path.endsWith("/student-notifications.html") || path === "student-notifications.html") {
        window.location.replace(window.SportApp.pageUrl("notifications.html"));
      } else if (path.endsWith("/student-settings.html") || path === "student-settings.html") {
        window.location.replace(window.SportApp.pageUrl("settings.html"));
      }
      return;
    }
    syncStudentIdentityToScores(sess);
    applyStudentArenaBranding();
    const profileForm = document.getElementById("profile-info-form");
    if (profileForm) {
      profileForm.addEventListener("submit", function () {
        setTimeout(function () {
          const latest = window.SportApp && window.SportApp.getSession ? window.SportApp.getSession() : null;
          if (latest) syncStudentIdentityToScores(latest);
        }, 0);
      });
    }
    const llmHost = document.getElementById("stu-llm-settings-host");
    const llmBadge = document.getElementById("stu-llm-mode-badge");
    if (llmHost && window.StudentAIEngine) {
      const syncBadge = function (cfg) {
        if (!llmBadge) return;
        if (cfg.mode === "live_api") {
          llmBadge.className = "badge badge-green";
          llmBadge.textContent = "API LLM nâng cao (" + (cfg.model || "LLM") + ")";
        } else {
          llmBadge.className = "badge badge-blue";
          llmBadge.textContent = "JSON giả lập JS (Mặc định)";
        }
      };
      syncBadge(window.StudentAIEngine.getConfig());
      renderLlmConfigForm(llmHost, syncBadge);
    }
    const resetDemoBtn = document.getElementById("btn-reset-demo-data");
    if (resetDemoBtn) {
      resetDemoBtn.addEventListener("click", function () {
        [
          "sportcoach_badminton_10_v1",
          "sportcoach_football_10_v1",
          "sportcoach_basketball_10_v1",
          "sportcoach_volleyball_10_v1",
          "sportcoach_athletics_10_v1",
          "sportcoach_shuttlecock_10_v1",
          "sportcoach_aerobics_10_v1",
          "sportcoach_log_metrics_v1"
        ].forEach(function (k) {
          try { localStorage.removeItem(k); } catch (e) {}
        });
      });
    }
  }

  function getPracticeRank(score) {
    if (score >= 8.5) return { letter: "S", cls: "rank-s", label: "HẠNG S • XUẤT SẮC" };
    if (score >= 7.0) return { letter: "A", cls: "rank-a", label: "HẠNG A • TỐT" };
    if (score >= 5.0) return { letter: "B", cls: "rank-b", label: "HẠNG B • ĐẠT YÊU CẦU" };
    return { letter: "C", cls: "rank-c", label: "HẠNG C • CẦN LUYỆN THÊM" };
  }

  function getStudentGoalKey(userId) {
    return "sportcoach_student_goal_" + (userId || "student");
  }

  function readStudentGoal(userId) {
    try {
      const raw = localStorage.getItem(getStudentGoalKey(userId));
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveStudentGoal(userId, data) {
    try {
      localStorage.setItem(getStudentGoalKey(userId), JSON.stringify(data));
    } catch (e) {
      return;
    }
  }

  function getDecisionBadgeHtml(decision) {
    if (decision === "accepted") return '<span class="badge badge-green">Chấp nhận AI</span>';
    if (decision === "edited") return '<span class="badge badge-orange">Sửa đề xuất AI</span>';
    if (decision === "rejected") return '<span class="badge badge-gray">Từ chối AI</span>';
    return '<span class="badge badge-blue">Tự chấm</span>';
  }

  function getDecisionLabel(decision) {
    if (decision === "accepted") return "Chấp nhận đề xuất AI";
    if (decision === "edited") return "Đã sửa đề xuất AI";
    if (decision === "rejected") return "Đã từ chối AI (tự nhập)";
    return "Tự chấm không dùng AI";
  }

  function getLogSourceBadgeHtml(source) {
    if (source === "accepted") return '<span class="badge badge-green">Chấp nhận AI</span>';
    if (source === "edited") return '<span class="badge badge-orange">Sửa đề xuất AI</span>';
    if (source === "rejected") return '<span class="badge badge-gray">Từ chối AI</span>';
    if (source === "lesson-ai") return '<span class="badge badge-brand">Từ AI Doc</span>';
    return '<span class="badge badge-blue">Tự nhập</span>';
  }

  function computeFitnessMetrics(logs, goalTargetMin) {
    const target = Number(goalTargetMin) || 90;
    const totalMin = logs.reduce(function (a, b) { return a + (Number(b.durationMin) || 0); }, 0);
    const pct = Math.min(100, Math.round((totalMin / target) * 100));
    let levelText = "Chưa ghi nhật ký";
    if (pct >= 100) levelText = "Sung sức • Đạt chỉ tiêu tuần";
    else if (pct >= 65) levelText = "Ổn định • Sắp cán mốc tuần";
    else if (pct > 0) levelText = "Đang khởi động • Cần thêm buổi";
    return { totalMin: totalMin, targetMin: target, pct: pct, levelText: levelText };
  }

  function renderWorkflowStepper(hostEl, states, hrefs) {
    if (!hostEl) return;
    const defs = [
      { n: 1, title: "Khám phá / Đăng nhập", desc: "Phiên Học sinh đã xác thực", href: "student-dashboard.html" },
      { n: 2, title: "Học Doc & Video 3D", desc: "Ôn 3 pha, tập HUD & nhật ký", href: "student-lesson.html" },
      { n: 3, title: "Trạng thái & Phản hồi", desc: "Tiến độ thể lực & điểm kỹ thuật", href: "student-progress.html" },
      { n: 4, title: "AI Chấm & Phân tích", desc: "JSON quy tắc / LLM theo chuẩn khối", href: (hrefs && hrefs.ai) || "student-lesson.html" },
      { n: 5, title: "Chấp nhận / Sửa / Từ chối", desc: "Xác nhận & Lưu phiếu tập", href: (hrefs && hrefs.decide) || "student-lesson.html" },
      { n: 6, title: "Giáo viên duyệt / xử lý", desc: "Đồng bộ phiếu chấm thực hành", href: "student-progress.html" },
      { n: 7, title: "Báo cáo & Hoàn tất", desc: "Tổng hợp 7 môn & xuất báo cáo", href: "student-progress.html" }
    ];
    hostEl.innerHTML = defs.map(function (st, idx) {
      const mode = states[idx] || "pending";
      const stateLabel = mode === "done" ? "Xong" : (mode === "active" ? "Đang làm" : "Chờ");
      const numContent = mode === "done" ? "✓" : String(st.n);
      return (
        '<a class="stu-flow-node ' + mode + '" href="' + st.href + '">' +
        '<div class="stu-flow-head">' +
        '<span class="stu-flow-num">' + numContent + '</span>' +
        '<span class="stu-flow-state">' + stateLabel + '</span>' +
        '</div>' +
        '<div class="stu-flow-label">' + st.title + '</div>' +
        '<div class="stu-flow-desc">' + st.desc + '</div>' +
        '</a>'
      );
    }).join("");
  }

  function initStudentDashboard() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-dashboard", "Tổng quan học tập");
    syncStudentIdentityToScores(user);
    applyStudentArenaBranding();

    const sports = window.SportAPI.getSports();
    const scores = window.SportAPI.getPracticeScores().filter(function (s) { return s.studentId === user.id; });
    const logs = window.SportAPI.getTrainingLogs().filter(function (l) { return l.studentId === user.id; });
    const notifs = window.SportAPI.getNotifications().slice(0, 3);
    const savedGoal = readStudentGoal(user.id);

    const welcomeEl = document.getElementById("stu-welcome-title");
    if (welcomeEl) welcomeEl.textContent = "Chào " + user.name + " — Sẵn sàng bứt phá sân đấu!";

    const avgPractice = scores.length
      ? (scores.reduce(function (sum, s) { return sum + (s.teacherScore != null ? Number(s.teacherScore) : Number(s.selfScore)); }, 0) / scores.length).toFixed(1)
      : "0.0";
    const gradedCount = scores.filter(function (s) { return s.status === "graded"; }).length;
    const pendingCount = scores.filter(function (s) { return s.status !== "graded"; }).length;
    const fit = computeFitnessMetrics(logs, savedGoal ? savedGoal.targetMin : 90);

    document.getElementById("stu-stat-sessions").textContent = scores.length;
    document.getElementById("stu-stat-avg").textContent = avgPractice + " / 10";
    document.getElementById("stu-stat-graded").textContent = gradedCount + " bài";
    document.getElementById("stu-stat-minutes").textContent = fit.totalMin + " phút";

    const hasPractice = scores.length > 0 || logs.length > 0;
    const hasAiAction = scores.some(function (s) { return s.aiDecision === "accepted" || s.aiDecision === "edited" || s.aiDecision === "rejected"; }) ||
      logs.some(function (l) { return l.aiSource && l.aiSource !== "manual"; }) ||
      !!savedGoal;
    const hasPendingOrGraded = scores.length > 0;
    const hasGraded = gradedCount > 0;

    const states = [
      "done",
      hasPractice ? "done" : "active",
      hasPractice ? "done" : "pending",
      hasAiAction ? "done" : (hasPractice ? "active" : "pending"),
      hasAiAction ? "done" : "pending",
      hasGraded ? "done" : (hasPendingOrGraded ? "active" : "pending"),
      hasGraded && hasAiAction ? "done" : (hasGraded ? "active" : "pending")
    ];
    const doneSteps = states.filter(function (x) { return x === "done"; }).length;

    const badgeEl = document.getElementById("stu-flow-progress-badge");
    if (badgeEl) badgeEl.textContent = "Hoàn thành " + doneSteps + " / 7 chặng";
    renderWorkflowStepper(document.getElementById("stu-workflow-stepper"), states);

    const summaryEl = document.getElementById("stu-flow-summary");
    if (summaryEl) {
      const goalPill = savedGoal
        ? '<span class="badge badge-green">Mục tiêu tuần: ' + window.SportApp.escapeHtml(savedGoal.targetMin + " phút • " + savedGoal.focusSportName) + '</span>'
        : '<span class="badge badge-gray">Chưa chốt mục tiêu tuần từ AI</span>';
      summaryEl.innerHTML =
        '<div class="stu-flow-pills">' +
        '<span class="badge badge-orange">Chờ GV duyệt: ' + pendingCount + ' phiếu</span>' +
        '<span class="badge badge-green">GV đã duyệt: ' + gradedCount + ' phiếu</span>' +
        '<span class="badge badge-blue">Thể lực tuần: ' + fit.pct + '% (' + fit.totalMin + '/' + fit.targetMin + ' phút)</span>' +
        goalPill +
        '</div>' +
        '<div class="table-actions">' +
        '<a class="btn btn-accent btn-sm" href="student-lesson.html">AI chấm theo Doc 3D</a>' +
        '<a class="btn btn-soft btn-sm" href="student-training-log.html">Phân tích Nhật ký vs Chuẩn khối</a>' +
        '</div>';
    }

    const sportGrid = document.getElementById("stu-sports-grid");
    if (sportGrid) {
      sportGrid.innerHTML = sports.map(function (sp) {
        const spScores = scores.filter(function (sc) { return sc.sportId === sp.id; });
        const latest = spScores[0];
        const latestVal = latest ? (latest.teacherScore != null ? latest.teacherScore : latest.selfScore) : null;
        const pct = latestVal != null ? Math.min(100, Math.round(latestVal * 10)) : 0;
        return window.SportApp.renderScenicCard(sp, {
          rightBadge: latestVal != null ? latestVal + " / 10 điểm" : "Chưa tập",
          progressPct: pct,
          hideDesc: true,
          metaText: "Tiết 1: Mô phỏng 3D • Tiết 2: Thực hành & Chấm điểm",
          actionsHtml: '<a class="btn btn-accent btn-sm" href="student-lesson.html?sport=' + encodeURIComponent(sp.id) + '">Vào sân 3D &amp; Tập ngay</a>'
        });
      }).join("");
    }

    const notifBox = document.getElementById("stu-recent-notifs");
    if (notifBox) {
      notifBox.innerHTML = notifs.map(function (n) {
        return (
          '<div style="padding:12px 0;border-bottom:1px solid var(--border);">' +
          '<div class="flex-between"><strong>' + window.SportApp.escapeHtml(n.title) + '</strong><span class="badge badge-orange">' + window.SportApp.escapeHtml(n.category) + '</span></div>' +
          '<p class="text-sm text-muted mt-12">' + window.SportApp.escapeHtml(n.message) + '</p>' +
          '</div>'
        );
      }).join("");
    }
  }

  function initStudentLesson() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-lesson", "Sân khấu 3D & Tập luyện trực tiếp");
    syncStudentIdentityToScores(user);
    applyStudentArenaBranding();

    if (window.MotionPlayer && typeof window.MotionPlayer.syncAllCurricula === "function") {
      window.MotionPlayer.syncAllCurricula();
    }
    const sports = window.SportAPI.getSports();
    const params = new URLSearchParams(window.location.search);
    let activeSportId = params.get("sport") || (sports[0] ? sports[0].id : "badminton");
    if (!sports.some(function (s) { return s.id === activeSportId; }) && sports[0]) {
      activeSportId = sports[0].id;
    }
    let activeLessonId = null;
    let activeStepIdx = 0;
    let repCount = 0;
    let showGuide = true;
    let aiResultBundle = null;
    let aiDecision = null;
    let savedInSession = false;
    let aiScanning = false;
    let scanRafId = null;
    let lastScanTs = 0;
    let lastUiSyncTs = 0;
    let quickRepGoal = 0;
    let poseDetector = null;
    let poseLoading = false;
    let poseBusy = false;
    let lastPoseMetrics = null;
    let mirrorState = null;

    const worldShell = document.getElementById("stu-world-shell");
    const worldVista = document.getElementById("stu-world-vista");
    const worldTitle = document.getElementById("stu-world-sport-title");
    const worldDesc = document.getElementById("stu-world-sport-desc");
    const sportTabs = document.getElementById("stu-sport-tabs");
    const lessonSelect = document.getElementById("stu-lesson-select");
    const lessonStrip = document.getElementById("stu-lesson-strip");
    const lessonCounter = document.getElementById("stu-lesson-counter");
    const btnPrevLesson = document.getElementById("btn-prev-lesson");
    const btnNextLesson = document.getElementById("btn-next-lesson");
    const lessonPlanBox = document.getElementById("stu-lesson-plan-box");
    const playerHost = document.getElementById("stu-motion-player");
    const lessonTitle = document.getElementById("stu-lesson-title");
    const lessonSummary = document.getElementById("stu-lesson-summary");
    const lessonLevel = document.getElementById("stu-lesson-level");
    const stepListEl = document.getElementById("stu-step-list");
    const stepDetailEl = document.getElementById("stu-step-detail");
    const mistakesEl = document.getElementById("stu-mistakes-list");
    const courtSvgWrap = document.getElementById("stu-court-svg-wrap");
    const courtMeta = document.getElementById("stu-court-meta");
    const courtLegend = document.getElementById("stu-court-legend");
    const liveCriteriaEl = document.getElementById("stu-ai-live-criteria");
    const sensorBadgeEl = document.getElementById("stu-ai-sensor-badge");
    const liveScoreEl = document.getElementById("stu-live-score-preview");
    const resultCardEl = document.getElementById("stu-practice-result");
    const aiCoachPanel = document.getElementById("stu-ai-coach-panel");
    const llmConfigBox = document.getElementById("stu-llm-config-box");
    const submissionBox = document.getElementById("stu-lesson-submission-status");
    const lessonStepperEl = document.getElementById("stu-lesson-stepper");

    const camVideo = document.getElementById("practice-camera-video");
    const mirrorCanvas = document.getElementById("practice-ai-canvas");
    const mirrorCtx = mirrorCanvas ? mirrorCanvas.getContext("2d") : null;
    const simLayer = document.getElementById("practice-sim-layer");
    const overlaySvg = document.getElementById("practice-overlay-svg");
    const camStatusText = document.getElementById("camera-status-text");
    const camStatusDot = document.getElementById("camera-status-dot");
    const phasePillEl = document.getElementById("practice-ai-phase-pill");
    const liveCueEl = document.getElementById("practice-ai-live-cue");
    const timerDisplay = document.getElementById("practice-timer-display");
    const repDisplay = document.getElementById("practice-rep-count");
    const accDisplay = document.getElementById("practice-ai-accuracy");
    const btnAiScan = document.getElementById("btn-ai-scan-toggle");
    const btnQuickRep = document.getElementById("btn-ai-quick-rep");
    const framingSel = document.getElementById("practice-framing-mode");
    const hudFramingEl = document.getElementById("hud-framing-status");
    const hudShoulderEl = document.getElementById("hud-shoulder-val");
    const hudElbowEl = document.getElementById("hud-elbow-val");
    const hudKneeEl = document.getElementById("hud-knee-val");
    const hudTorsoEl = document.getElementById("hud-torso-val");

    if (mirrorCanvas) {
      mirrorCanvas.width = 480;
      mirrorCanvas.height = 300;
    }

    function applySportWorld() {
      const sp = window.SportAPI.getSportById(activeSportId) || sports[0];
      if (!sp) return;
      if (worldShell) worldShell.setAttribute("data-sport", sp.id);
      if (worldVista) worldVista.innerHTML = window.SportAPI.renderSportSceneSVG(sp.id, "vista");
      if (worldTitle) worldTitle.textContent = sp.name + " • 2 tiết / tuần";
      if (worldDesc) worldDesc.textContent = sp.description;
    }

    applySportWorld();

    const player = new window.MotionPlayer(playerHost);
    player.onPhaseChange(function (phaseIdx) {
      activeStepIdx = phaseIdx;
      renderStepCards();
    });

    function getCurrentLesson() {
      const allLessons = window.SportAPI.getLessons();
      return allLessons.find(function (l) { return l.id === activeLessonId; }) || null;
    }

    function updateLessonStepper() {
      if (!lessonStepperEl) return;
      const lesson = getCurrentLesson();
      const myScores = window.SportAPI.getPracticeScores().filter(function (s) {
        return s.studentId === user.id && (!lesson || s.lessonId === lesson.id);
      });
      const hasGradedLesson = myScores.some(function (s) { return s.status === "graded"; });
      const hasAnySubmission = myScores.length > 0 || savedInSession;
      const practicedNow = (mirrorState && mirrorState.scannedSamples > 0) || elapsedSeconds > 0 || repCount > 0;

      const states = [
        "done",
        practicedNow || hasAnySubmission ? "done" : "active",
        hasAnySubmission || practicedNow ? "done" : "pending",
        aiResultBundle ? "done" : (practicedNow ? "active" : "pending"),
        savedInSession ? "done" : (aiResultBundle ? "active" : "pending"),
        hasGradedLesson ? "done" : (hasAnySubmission ? "active" : "pending"),
        hasGradedLesson ? "done" : "pending"
      ];
      renderWorkflowStepper(lessonStepperEl, states, {
        ai: "#btn-ai-scan-toggle",
        decide: aiResultBundle ? "#stu-ai-coach-panel" : "#btn-ai-analyze-practice"
      });
    }

    function renderLessonSubmissionStatus(lesson) {
      if (!submissionBox || !lesson) return;
      const list = window.SportAPI.getPracticeScores().filter(function (s) {
        return s.studentId === user.id && s.lessonId === lesson.id;
      }).slice(0, 3);
      if (!list.length) {
        submissionBox.innerHTML =
          '<div class="stu-submission-box">' +
          '<div class="flex-between" style="gap:8px;flex-wrap:wrap;">' +
          '<strong>Trạng thái gửi Giáo viên duyệt cho bài này</strong>' +
          '<span class="badge badge-gray">Chưa có phiếu nộp</span>' +
          '</div>' +
          '<p class="text-sm text-muted mt-12">Sau khi xem Doc động tác, bấm AI chấm động tác và chọn Chấp nhận / Sửa / Từ chối rồi Lưu, phiếu tập sẽ tự động chuyển sang hàng đợi chấm điểm của Giáo viên.</p>' +
          '</div>';
        return;
      }
      submissionBox.innerHTML =
        '<div class="stu-submission-box">' +
        '<div class="flex-between" style="gap:8px;flex-wrap:wrap;">' +
        '<strong>Lịch sử gửi duyệt &amp; Phản hồi Giáo viên cho bài này (' + list.length + ' phiếu gần nhất)</strong>' +
        '<a class="btn btn-glass btn-sm" href="student-progress.html">Xem toàn bộ báo cáo</a>' +
        '</div>' +
        '<div class="stu-submission-list">' +
        list.map(function (sc) {
          const isGraded = sc.status === "graded";
          const stBadge = isGraded
            ? '<span class="badge badge-green">Hoàn tất • GV đã duyệt (' + Number(sc.teacherScore).toFixed(1) + '/10)</span>'
            : '<span class="badge badge-orange">Bước 6 • Đang chờ Giáo viên duyệt</span>';
          const feedbackLine = isGraded
            ? '<div class="text-sm mt-12" style="color:#86efac;"><strong>Phản hồi của Giáo viên:</strong> ' + window.SportApp.escapeHtml(sc.teacherComment || "Đạt yêu cầu kỹ thuật.") + '</div>'
            : '<div class="text-sm text-muted mt-12"><strong>Tự đánh giá đã gửi:</strong> ' + window.SportApp.escapeHtml(sc.autoFeedback || "") + '</div>';
          return (
            '<div class="stu-submission-item ' + (isGraded ? "is-graded" : "") + '">' +
            '<div class="flex-between" style="gap:8px;flex-wrap:wrap;">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<strong>' + window.SportApp.escapeHtml(sc.date) + '</strong>' +
            '<span class="badge badge-brand">Tự chấm: ' + Number(sc.selfScore).toFixed(1) + '/10</span>' +
            getDecisionBadgeHtml(sc.aiDecision) +
            '</div>' +
            stBadge +
            '</div>' +
            feedbackLine +
            '</div>'
          );
        }).join("") +
        '</div>' +
        '</div>';
    }

    function renderSportTabs() {
      sportTabs.innerHTML = sports.map(function (sp) {
        return '<button type="button" class="pill-tab ' + (sp.id === activeSportId ? "active" : "") + '" data-sp="' + sp.id + '">' + window.SportApp.escapeHtml(sp.name) + ' • 2 tiết/tuần</button>';
      }).join("");
      sportTabs.querySelectorAll("[data-sp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeSportId = btn.getAttribute("data-sp");
          activeLessonId = null;
          activeStepIdx = 0;
          applySportWorld();
          renderSportTabs();
          renderCourt();
          renderLessonsDropdown();
        });
      });
    }

    function renderCourt() {
      const sport = window.SportAPI.getSportById(activeSportId);
      if (!sport || !courtSvgWrap) return;
      const court = sport.court || { type: "badminton", length: 13.4, width: 6.1, surface: "Sân học tập", equipment: [] };
      courtMeta.textContent = sport.name + " • " + window.SportAPI.getCourtTypeLabel(court.type) + " (" + court.length + "m × " + court.width + "m) • " + (court.surface || "");
      courtSvgWrap.innerHTML = window.SportAPI.renderCourtSVG(court, sport.name);
      const eqList = court.equipment || [];
      courtLegend.innerHTML = eqList.length
        ? eqList.map(function (eq, idx) {
            return (
              '<div class="eq-chip">' +
              '<span class="eq-num">' + (idx + 1) + '</span>' +
              '<div><strong>' + window.SportApp.escapeHtml(eq.name) + '</strong><div class="text-sm text-muted">Số lượng: ' + eq.qty + ' • ' + window.SportApp.escapeHtml(eq.zone) + '</div></div>' +
              '</div>'
            );
          }).join("")
        : '<div class="text-sm text-muted">Chưa khai báo thiết bị sân bãi cho môn này.</div>';
    }

    function renderLessonsDropdown() {
      const list = window.SportAPI.getLessonsBySport(activeSportId);
      if (!list.length) {
        lessonSelect.innerHTML = '<option value="">Chưa có bài học cho môn này</option>';
        if (lessonStrip) lessonStrip.innerHTML = "";
        if (lessonCounter) lessonCounter.textContent = "0 bài";
        if (lessonPlanBox) lessonPlanBox.innerHTML = "";
        lessonTitle.textContent = "Chưa có bài kỹ thuật";
        lessonSummary.textContent = "Giáo viên có thể tạo bài hướng dẫn 3D 3 pha mới trong trang Quản lý động tác.";
        stepListEl.innerHTML = "";
        stepDetailEl.innerHTML = "";
        mistakesEl.innerHTML = "";
        if (liveCriteriaEl) liveCriteriaEl.innerHTML = "";
        return;
      }
      if (!activeLessonId || !list.some(function (l) { return l.id === activeLessonId; })) {
        activeLessonId = list[0].id;
      }
      lessonSelect.innerHTML = list.map(function (l) {
        return '<option value="' + l.id + '"' + (l.id === activeLessonId ? " selected" : "") + '>' + window.SportApp.escapeHtml(l.title) + '</option>';
      }).join("");
      renderLessonStrip(list);
      loadLessonData();
    }

    function renderLessonStrip(list) {
      const curIdx = Math.max(0, list.findIndex(function (l) { return l.id === activeLessonId; }));
      if (lessonCounter) lessonCounter.textContent = "Bài " + (curIdx + 1) + " / " + list.length;
      if (btnPrevLesson) btnPrevLesson.disabled = curIdx <= 0;
      if (btnNextLesson) btnNextLesson.disabled = curIdx >= list.length - 1;
      if (!lessonStrip) return;
      lessonStrip.innerHTML = list.map(function (l, idx) {
        const cleanTitle = l.title.replace(new RegExp("^Bài\\s+\\d+\\s*:\\s*", "i"), "");
        const shortLabel = cleanTitle.length > 24 ? cleanTitle.slice(0, 23) + "…" : cleanTitle;
        const numText = (idx + 1 < 10 ? "0" : "") + (idx + 1);
        return (
          '<button type="button" class="stu-stage-chip' + (l.id === activeLessonId ? " active" : "") + '" data-ls="' + l.id + '" title="' + window.SportApp.escapeHtml(l.title) + '">' +
          '<span class="stu-stage-num">' + numText + '</span>' +
          '<span>' + window.SportApp.escapeHtml(shortLabel) + '</span>' +
          '</button>'
        );
      }).join("");
      lessonStrip.querySelectorAll("[data-ls]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeLessonId = btn.getAttribute("data-ls");
          activeStepIdx = 0;
          lessonSelect.value = activeLessonId;
          renderLessonStrip(window.SportAPI.getLessonsBySport(activeSportId));
          loadLessonData();
        });
      });
    }

    function renderLessonPlanBox(lesson) {
      if (!lessonPlanBox) return;
      const plans = window.SportAPI.getLessonPlans().filter(function (p) { return p.sportId === activeSportId; });
      if (!plans.length) {
        lessonPlanBox.innerHTML = "";
        return;
      }
      const list = window.SportAPI.getLessonsBySport(activeSportId);
      const curIdx = list.findIndex(function (l) { return l.id === lesson.id; });
      let matched = plans.find(function (p) { return lesson.id && p.id === lesson.id.replace(/^ls_/, "lp_"); });
      if (!matched && curIdx >= 0 && plans[curIdx]) matched = plans[curIdx];
      if (!matched) matched = plans[0];
      lessonPlanBox.innerHTML =
        '<div class="stu-plan-card">' +
        '<div class="flex-between" style="gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<h3 style="font-size:0.98rem;margin:0;">Doc động tác &amp; Giáo án: ' + window.SportApp.escapeHtml(matched.title) + '</h3>' +
        '<span class="scenic-pill gold">' + window.SportApp.escapeHtml(matched.week || "2 tiết / tuần") + '</span>' +
        '</div>' +
        '<p class="text-sm" style="margin-bottom:12px;"><strong>Mục tiêu:</strong> ' + window.SportApp.escapeHtml(matched.objectives || "") + '</p>' +
        '<div class="stu-plan-grid">' +
        '<div class="stu-plan-col"><span>Tiết 1 • Kỹ thuật &amp; 3D</span><p class="text-sm">' + window.SportApp.escapeHtml(matched.session1 || "") + '</p></div>' +
        '<div class="stu-plan-col"><span>Tiết 2 • Thực hành &amp; AI chấm động tác</span><p class="text-sm">' + window.SportApp.escapeHtml(matched.session2 || "") + '</p></div>' +
        '</div>' +
        '</div>';
    }

    function resetAiDraftUi() {
      aiResultBundle = null;
      aiDecision = null;
      savedInSession = false;
      if (aiCoachPanel) {
        aiCoachPanel.style.display = "none";
        aiCoachPanel.innerHTML = "";
      }
    }

    function loadLessonData() {
      const lesson = getCurrentLesson();
      if (!lesson) return;
      lessonTitle.textContent = lesson.title;
      lessonSummary.textContent = lesson.summary || "";
      lessonLevel.textContent = (lesson.level || "Cơ bản") + " • 2 tiết / tuần";
      player.loadLesson(lesson);

      const mistakes = lesson.mistakes || [];
      mistakesEl.innerHTML = mistakes.map(function (m) {
        return (
          '<div class="mistake-box" style="margin-top:0;margin-bottom:8px;">' +
          '<div style="font-weight:800;color:#fde047;">Lỗi hay gặp: ' + window.SportApp.escapeHtml(m.mistake) + '</div>' +
          '<div class="text-sm" style="margin-top:4px;">Khắc phục: ' + window.SportApp.escapeHtml(m.fix) + '</div>' +
          '</div>'
        );
      }).join("");

      resetAiDraftUi();
      renderStepCards();
      resetMirrorSession(lesson);
      renderLessonPlanBox(lesson);
      renderLessonSubmissionStatus(lesson);
      updateLessonStepper();
    }

    function renderStepCards() {
      const lesson = getCurrentLesson();
      if (!lesson) return;
      const steps = lesson.steps || [];
      if (activeStepIdx >= steps.length) activeStepIdx = 0;

      stepListEl.innerHTML = steps.map(function (st, idx) {
        return (
          '<button type="button" class="step-btn ' + (idx === activeStepIdx ? "active" : "") + '" data-idx="' + idx + '">' +
          '<span class="step-num">' + (idx + 1) + '</span>' +
          '<div><strong>' + window.SportApp.escapeHtml(st.title) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(st.jointAngle || "") + '</div></div>' +
          '</button>'
        );
      }).join("");

      stepListEl.querySelectorAll("[data-idx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeStepIdx = Number(btn.getAttribute("data-idx"));
          player.seekPhase(activeStepIdx);
          renderStepCards();
        });
      });

      const cur = steps[activeStepIdx];
      if (cur) {
        stepDetailEl.innerHTML =
          '<h4>' + window.SportApp.escapeHtml(cur.title) + '</h4>' +
          '<p class="mt-12">' + window.SportApp.escapeHtml(cur.detail) + '</p>' +
          '<div class="biomech-grid">' +
          '<div class="biomech-item"><span>Góc độ khớp</span><strong>' + window.SportApp.escapeHtml(cur.jointAngle) + '</strong></div>' +
          '<div class="biomech-item"><span>Trọng tâm</span><strong>' + window.SportApp.escapeHtml(cur.centerOfGravity) + '</strong></div>' +
          '<div class="biomech-item"><span>Nhịp thở</span><strong>' + window.SportApp.escapeHtml(cur.breathing) + '</strong></div>' +
          '</div>' +
          '<div class="mistake-box">' +
          '<div><strong>Lỗi sai cần tránh:</strong> ' + window.SportApp.escapeHtml(cur.commonMistake) + '</div>' +
          '<div style="margin-top:4px;"><strong>Cách khắc phục:</strong> ' + window.SportApp.escapeHtml(cur.fix) + '</div>' +
          '</div>';
      }
    }

    function extractAngleDeg(text, fallback) {
      const m = String(text || "").match(/(\d{2,3})\s*°/);
      return m ? Number(m[1]) : fallback;
    }

    function setLiveCue(text, tone) {
      if (!liveCueEl) return;
      liveCueEl.textContent = text;
      liveCueEl.className = "stu-mirror-coach-ticker" + (tone === "error" ? " is-error" : (tone === "ok" ? " is-ok" : ""));
    }

    function resetJointHud() {
      if (hudFramingEl) hudFramingEl.textContent = "Chưa quét";
      if (hudShoulderEl) hudShoulderEl.textContent = "-- / --";
      if (hudElbowEl) hudElbowEl.textContent = "-- / --";
      if (hudKneeEl) hudKneeEl.textContent = "--°";
      if (hudTorsoEl) hudTorsoEl.textContent = "--°";
    }

    function updateJointHud(framing, metrics) {
      if (hudFramingEl) {
        hudFramingEl.textContent = framing && framing.ok ? framing.reason : (framing && framing.code === "face_only" ? "⛔ Chỉ thấy mặt" : "⛔ Thiếu thân/khớp");
        hudFramingEl.style.color = framing && framing.ok ? "#4ade80" : "#f87171";
      }
      if (!metrics || !framing || !framing.ok) {
        if (hudShoulderEl) hudShoulderEl.textContent = "-- / --";
        if (hudElbowEl) hudElbowEl.textContent = "-- / --";
        if (hudKneeEl) hudKneeEl.textContent = "--°";
        if (hudTorsoEl) hudTorsoEl.textContent = "--°";
        return;
      }
      if (hudShoulderEl) hudShoulderEl.textContent = metrics.lShoulder + "° / " + metrics.rShoulder + "°";
      if (hudElbowEl) hudElbowEl.textContent = metrics.lElbow + "° / " + metrics.rElbow + "°";
      if (hudKneeEl) hudKneeEl.textContent = metrics.hasLegs ? (metrics.avgKneeFlex + "°") : "Nửa thân";
      if (hudTorsoEl) hudTorsoEl.textContent = metrics.torsoLean + "°";
    }

    function stopAiScan() {
      aiScanning = false;
      quickRepGoal = 0;
      poseBusy = false;
      if (scanRafId) {
        cancelAnimationFrame(scanRafId);
        scanRafId = null;
      }
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      if (btnAiScan) {
        btnAiScan.textContent = (mirrorState && mirrorState.scannedSamples > 0)
          ? "▶ Tiếp tục AI quét & chấm"
          : "▶ Bắt đầu AI quét & chấm";
      }
      if (camStatusDot && !activeStream) camStatusDot.classList.remove("live");
      if (camStatusText) {
        camStatusText.textContent = activeStream
          ? "Gương Camera sẵn sàng"
          : (mirrorState && mirrorState.scannedSamples > 0 ? "AI Đã tạm dừng quét" : "AI Chờ quét tư thế");
      }
    }

    function resetMirrorSession(lesson) {
      stopAiScan();
      elapsedSeconds = 0;
      repCount = 0;
      lastPoseMetrics = null;
      if (timerDisplay) timerDisplay.textContent = "00:00";
      if (repDisplay) repDisplay.textContent = "0";
      if (accDisplay) accDisplay.textContent = "0%";
      if (phasePillEl) phasePillEl.textContent = "Sẵn sàng • 0%";
      setLiveCue("Bật Gương Camera và lùi xa 1.5–2.5m (đủ Vai–Tay–Hông–Gối), sau đó bấm \"Bắt đầu AI quét & chấm\".", "");
      resetJointHud();
      if (simLayer && !activeStream) simLayer.style.display = "flex";
      if (mirrorCtx && mirrorCanvas) mirrorCtx.clearRect(0, 0, mirrorCanvas.width, mirrorCanvas.height);

      const steps = (lesson && lesson.steps) ? lesson.steps : [];
      const criteria = (lesson && lesson.criteria) ? lesson.criteria : [];
      const profile = window.AIPoseCoach ? window.AIPoseCoach.buildProfile(lesson, activeSportId) : null;
      const seedBase = (lesson && lesson.id ? lesson.id.split("").reduce(function (a, ch) { return a + ch.charCodeAt(0); }, 0) : 7) % 9;
      const defaultAngles = [95, 138, 42];

      mirrorState = {
        cycleSec: 0,
        activePhaseIdx: 0,
        scannedSamples: 0,
        validFrames: 0,
        blockedFrames: 0,
        holdSec: 0,
        prevPhaseSnap: null,
        profile: profile,
        sensorSource: activeStream ? "mediapipe-pose-33pt" : "demo-pose-simulator",
        liveScore: 0,
        avgAccuracy: 0,
        lastFrameTs: 0,
        phases: steps.map(function (st, idx) {
          const deg = extractAngleDeg(st.jointAngle, defaultAngles[idx % 3]);
          const simTarget = idx === 1 ? (78 + (seedBase % 8)) : (86 + ((seedBase + idx * 3) % 8));
          return {
            id: "st_" + idx,
            title: st.title,
            jointAngle: st.jointAngle || "Chuẩn trục khớp",
            targetDeg: deg,
            measuredDeg: deg,
            measuredAngle: "",
            simTargetPct: simTarget,
            livePct: 0,
            matchPct: 0,
            passed: false,
            samples: 0,
            fix: st.fix || "Cân bằng trọng tâm và thực hiện đúng nhịp 3 pha."
          };
        }),
        criteria: criteria.map(function (cr, idx) {
          const simTarget = 81 + ((seedBase + idx * 5) % 12);
          return {
            id: "cr_" + idx,
            label: cr.label,
            maxPoints: cr.maxPoints || 3,
            simTargetPct: simTarget,
            matchPct: 0
          };
        })
      };

      if (resultCardEl) resultCardEl.style.display = "none";
      renderLiveCriteriaList();
      updateLiveScorePreview();
    }

    function renderLiveCriteriaList() {
      if (!liveCriteriaEl || !mirrorState) return;
      const rows = [];
      mirrorState.phases.forEach(function (ph, idx) {
        const isCurrent = aiScanning && mirrorState.activePhaseIdx === idx;
        const shownPct = ph.passed ? Math.round(ph.matchPct) : Math.round(isCurrent ? ph.livePct : ph.matchPct);
        let cls = "";
        let badgeHtml = '<span class="badge badge-gray">Chờ quét</span>';
        if (ph.passed) {
          cls = "passed";
          badgeHtml = '<span class="badge badge-green">✓ AI Đạt • ' + Math.round(ph.matchPct) + '%</span>';
        } else if (isCurrent && shownPct >= 75) {
          cls = "scanning";
          badgeHtml = '<span class="badge badge-green">Đang giữ chuẩn • ' + shownPct + '%</span>';
        } else if (isCurrent) {
          cls = shownPct > 0 && shownPct < 55 ? "warn" : "scanning";
          badgeHtml = '<span class="badge badge-blue">Đang chấm Pha ' + (idx + 1) + ' • ' + shownPct + '%</span>';
        } else if (shownPct > 0) {
          cls = "warn";
          badgeHtml = '<span class="badge badge-orange">Chưa đạt • ' + shownPct + '%</span>';
        }
        const subText = ph.measuredAngle
          ? ("AI đo thật: " + ph.measuredAngle + " • Chuẩn Doc: " + ph.jointAngle)
          : ("Chuẩn Doc: " + ph.jointAngle);
        rows.push(
          '<div class="stu-live-crit-row ' + cls + '">' +
          '<div class="stu-live-crit-top">' +
          '<span class="stu-live-crit-title">' + window.SportApp.escapeHtml(ph.title) + '</span>' +
          badgeHtml +
          '</div>' +
          '<div class="stu-phase-bar"><div class="stu-phase-bar-fill" style="width:' + Math.min(100, shownPct) + '%;"></div></div>' +
          '<div class="stu-live-crit-sub">' + window.SportApp.escapeHtml(subText) + '</div>' +
          '</div>'
        );
      });

      mirrorState.criteria.forEach(function (cr) {
        const pct = Math.round(cr.matchPct);
        let cls = "";
        let badgeHtml = '<span class="badge badge-gray">Chờ hoàn thành pha</span>';
        if (pct >= 78) {
          cls = "passed";
          badgeHtml = '<span class="badge badge-green">✓ ' + pct + '%</span>';
        } else if (pct > 0) {
          cls = "warn";
          badgeHtml = '<span class="badge badge-orange">⚠ ' + pct + '%</span>';
        }
        rows.push(
          '<div class="stu-live-crit-row ' + cls + '">' +
          '<div class="stu-live-crit-top">' +
          '<span class="stu-live-crit-title">Tiêu chí: ' + window.SportApp.escapeHtml(cr.label) + '</span>' +
          badgeHtml +
          '</div>' +
          '<div class="stu-phase-bar"><div class="stu-phase-bar-fill" style="width:' + Math.min(100, pct) + '%;"></div></div>' +
          '</div>'
        );
      });

      liveCriteriaEl.innerHTML = rows.join("");
    }

    function updateLiveScorePreview() {
      const score = mirrorState ? mirrorState.liveScore : 0;
      const acc = mirrorState ? Math.round(mirrorState.avgAccuracy) : 0;
      if (liveScoreEl) liveScoreEl.textContent = score.toFixed(1) + " / 10";
      if (accDisplay) accDisplay.textContent = acc + "%";
      const rankEl = document.getElementById("stu-live-rank-emblem");
      if (rankEl) {
        const rk = getPracticeRank(score);
        rankEl.textContent = rk.letter;
        rankEl.className = "stu-rank-emblem " + rk.cls;
      }
      if (sensorBadgeEl) {
        if (poseLoading) {
          sensorBadgeEl.className = "badge badge-orange";
          sensorBadgeEl.textContent = "Đang tải AI MediaPipe 33 khớp...";
        } else if (aiScanning && quickRepGoal > 0) {
          sensorBadgeEl.className = "badge badge-blue";
          sensorBadgeEl.textContent = "● DEMO MÔ PHỎNG 1 HIỆP";
        } else if (aiScanning) {
          sensorBadgeEl.className = "badge badge-green";
          sensorBadgeEl.textContent = "● AI MediaPipe 33 khớp (Thật)";
        } else if (mirrorState && mirrorState.scannedSamples > 0) {
          sensorBadgeEl.className = "badge badge-orange";
          sensorBadgeEl.textContent = mirrorState.sensorSource === "mediapipe-pose-33pt"
            ? ("Đã đo " + mirrorState.validFrames + " khung hình thật")
            : "Đã chạy Demo 1 hiệp mẫu";
        } else {
          sensorBadgeEl.className = "badge badge-blue";
          sensorBadgeEl.textContent = "AI MediaPipe Pose 33 khớp";
        }
      }
    }

    function recomputeLiveMirrorMetrics() {
      if (!mirrorState) return;
      const phases = mirrorState.phases || [];
      if (!phases.length) {
        mirrorState.avgAccuracy = 0;
        mirrorState.liveScore = 0;
        return;
      }
      const pSum = phases.reduce(function (a, p) {
        const val = p.passed ? p.matchPct : (p.matchPct * 0.55);
        return a + val;
      }, 0);
      const pAvg = pSum / phases.length;
      const crList = mirrorState.criteria || [];
      const cAvg = crList.length
        ? (crList.reduce(function (a, c) { return a + c.matchPct; }, 0) / crList.length)
        : pAvg;
      const blended = pAvg * 0.65 + cAvg * 0.35;
      const repBonus = repCount > 0 ? Math.min(0.4, repCount * 0.15) : 0;
      mirrorState.avgAccuracy = Math.min(98, Math.max(0, blended));
      mirrorState.liveScore = blended < 5
        ? 0
        : Math.min(10, Math.max(0, Math.round(((blended / 100) * 9.6 + repBonus) * 10) / 10));
    }

    function handleMediaPipeResults(results) {
      if (!aiScanning || !mirrorState || !window.AIPoseCoach || quickRepGoal > 0) return;
      const now = performance.now();
      const dt = mirrorState.lastFrameTs ? Math.min(0.2, (now - mirrorState.lastFrameTs) / 1000) : 0.05;
      mirrorState.lastFrameTs = now;
      mirrorState.scannedSamples += 1;

      const lm = results && results.poseLandmarks ? results.poseLandmarks : null;
      const modeVal = framingSel ? framingSel.value : "auto";
      const profile = mirrorState.profile;
      const requireLegs = modeVal === "full" ? true : (modeVal === "upper" ? false : Boolean(profile && profile.requireLegs));

      const framing = window.AIPoseCoach.checkBodyFraming(lm, requireLegs);
      if (!framing.ok) {
        mirrorState.blockedFrames += 1;
        mirrorState.holdSec = Math.max(0, mirrorState.holdSec - dt * 2.5);
        updateJointHud(framing, null);
        if (mirrorCtx && mirrorCanvas) {
          window.AIPoseCoach.drawMediaPipeSkeleton(mirrorCtx, mirrorCanvas.width, mirrorCanvas.height, lm, false, 0, null, 0);
        }
        if (phasePillEl) phasePillEl.textContent = "⛔ Khung hình chưa đủ";
        setLiveCue("⛔ " + framing.reason, "error");
        if (now - lastUiSyncTs >= 250) {
          lastUiSyncTs = now;
          renderLiveCriteriaList();
          updateLiveScorePreview();
        }
        return;
      }

      mirrorState.validFrames += 1;
      const metrics = window.AIPoseCoach.extractPoseMetrics(lm, lastPoseMetrics);
      lastPoseMetrics = metrics;
      updateJointHud(framing, metrics);

      const phaseCount = Math.max(1, mirrorState.phases.length);
      const pIdx = Math.min(phaseCount - 1, mirrorState.activePhaseIdx);
      const ph = mirrorState.phases[pIdx];
      const evalFn = profile && profile.phases && profile.phases[pIdx] ? profile.phases[pIdx] : null;
      const res = evalFn ? evalFn(metrics, mirrorState.prevPhaseSnap) : { pct: 0, cue: "Không có luật kiểm tra.", passed: false, measuredAngle: "" };

      const holdTarget = pIdx === 0 ? 0.45 : 0.30;
      if (ph) {
        ph.samples += 1;
        ph.livePct = res.pct;
        ph.measuredAngle = res.measuredAngle;
        if (!ph.passed) {
          ph.matchPct = Math.max(ph.matchPct, res.pct);
        }
        if (res.passed) {
          mirrorState.holdSec += dt;
          const holdPct = Math.min(100, Math.round((mirrorState.holdSec / holdTarget) * 100));
          setLiveCue("✓ Khớp " + ph.title + " (" + res.pct + "%) — Giữ ổn định " + holdPct + "% để qua pha!", "ok");
          if (mirrorState.holdSec >= holdTarget) {
            ph.passed = true;
            ph.matchPct = Math.max(ph.matchPct, res.pct);
            mirrorState.prevPhaseSnap = metrics;
            mirrorState.holdSec = 0;
            mirrorState.activePhaseIdx += 1;
            if (mirrorState.activePhaseIdx >= phaseCount) {
              repCount += 1;
              if (repDisplay) repDisplay.textContent = String(repCount);
              const avgRep = mirrorState.phases.reduce(function (a, b) { return a + b.matchPct; }, 0) / phaseCount;
              mirrorState.criteria.forEach(function (cr, ci) {
                const cVal = Math.min(98, Math.max(60, avgRep + (ci === 0 ? 2 : (ci === 1 ? 0 : -2))));
                cr.matchPct = Math.max(cr.matchPct, cVal);
              });
              mirrorState.activePhaseIdx = 0;
              mirrorState.prevPhaseSnap = null;
              setLiveCue("★ HOÀN THÀNH HIỆP #" + repCount + " chuẩn đủ 3 pha (" + Math.round(avgRep) + "%)! Tiếp tục hiệp mới hoặc bấm Chốt điểm.", "ok");
              window.SportApp.toast("AI MediaPipe xác nhận hoàn thành hiệp #" + repCount + " chuẩn 3 pha!");
            } else {
              const nextPh = mirrorState.phases[mirrorState.activePhaseIdx];
              setLiveCue("✓ Đạt " + ph.title + "! Chuyển sang " + (nextPh ? nextPh.title : "Pha tiếp theo") + " ngay!", "ok");
            }
          }
        } else {
          mirrorState.holdSec = Math.max(0, mirrorState.holdSec - dt * 2.2);
          setLiveCue("❌ " + ph.title + " (" + res.pct + "%): " + (res.cue || "Chưa đúng góc khớp theo Doc động tác!"), "error");
        }
      }

      recomputeLiveMirrorMetrics();
      if (mirrorCtx && mirrorCanvas) {
        window.AIPoseCoach.drawMediaPipeSkeleton(
          mirrorCtx,
          mirrorCanvas.width,
          mirrorCanvas.height,
          lm,
          true,
          res.pct,
          metrics,
          mirrorState.holdSec / holdTarget
        );
      }
      if (phasePillEl) {
        phasePillEl.textContent = "Pha " + (Math.min(phaseCount - 1, mirrorState.activePhaseIdx) + 1) + " • " + res.pct + "%";
      }
      if (now - lastUiSyncTs >= 200) {
        lastUiSyncTs = now;
        renderLiveCriteriaList();
        updateLiveScorePreview();
        updateLessonStepper();
      }
    }

    function drawDemoSkeleton(phaseIdx, phaseProg, nowMs) {
      if (!mirrorCtx || !mirrorCanvas) return;
      const ctx = mirrorCtx;
      const W = mirrorCanvas.width;
      const H = mirrorCanvas.height;
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 16, W * 0.5, H * 0.5, W * 0.65);
      bg.addColorStop(0, "rgba(14, 165, 233, 0.22)");
      bg.addColorStop(1, "rgba(4, 8, 20, 0.94)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const cx = W * 0.5;
      const wave = Math.sin(phaseProg * Math.PI);
      const crouch = phaseIdx === 0 ? 10 : (phaseIdx === 1 ? -6 * wave : 4);
      const reach = phaseIdx === 1 ? (24 * wave) : (phaseIdx === 2 ? 12 * (1 - phaseProg) : 0);
      const liftY = phaseIdx === 1 ? (-34 * wave) : (phaseIdx === 2 ? -14 : -4);
      const baseY = H * 0.46 + crouch;

      const pts = {
        head: { x: cx, y: baseY - 68 },
        neck: { x: cx, y: baseY - 46 },
        lSh: { x: cx - 34, y: baseY - 38 },
        rSh: { x: cx + 34, y: baseY - 38 },
        lEl: { x: cx - 54 - reach * 0.3, y: baseY - 8 + liftY * 0.4 },
        rEl: { x: cx + 52 + reach * 0.5, y: baseY - 12 + liftY * 0.7 },
        lWr: { x: cx - 46 - reach * 0.4, y: baseY + 20 + liftY * 0.5 },
        rWr: { x: cx + 64 + reach * 0.9, y: baseY - 24 + liftY * 1.1 },
        hip: { x: cx, y: baseY + 18 },
        lHip: { x: cx - 18, y: baseY + 20 },
        rHip: { x: cx + 18, y: baseY + 20 },
        lKn: { x: cx - 28, y: baseY + 62 },
        rKn: { x: cx + 28, y: baseY + 60 },
        lAn: { x: cx - 32, y: baseY + 106 },
        rAn: { x: cx + 34, y: baseY + 106 }
      };

      const bones = [
        ["neck", "lSh"], ["neck", "rSh"], ["lSh", "lEl"], ["lEl", "lWr"],
        ["rSh", "rEl"], ["rEl", "rWr"], ["neck", "hip"], ["hip", "lHip"],
        ["hip", "rHip"], ["lHip", "lKn"], ["lKn", "lAn"], ["rHip", "rKn"], ["rKn", "rAn"]
      ];
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#38bdf8";
      bones.forEach(function (pair) {
        ctx.beginPath();
        ctx.moveTo(pts[pair[0]].x, pts[pair[0]].y);
        ctx.lineTo(pts[pair[1]].x, pts[pair[1]].y);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(pts.head.x, pts.head.y, 16, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#4ade80";
      ctx.stroke();
      ["lSh", "rSh", "lEl", "rEl", "lWr", "rWr", "hip", "lKn", "rKn", "lAn", "rAn"].forEach(function (k) {
        ctx.beginPath();
        ctx.arc(pts[k].x, pts[k].y, 5, 0, Math.PI * 2);
        ctx.fillStyle = (k === "rEl" || k === "rKn") ? "#ffd400" : "#4ade80";
        ctx.fill();
      });
      ctx.font = "800 11px Lexend, sans-serif";
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText("DEMO MÔ PHỎNG (KHÔNG DÙNG CAMERA)", 16, H - 56);
      ctx.restore();
    }

    function stepAiMirror(now) {
      if (!aiScanning || !mirrorState) return;
      if (document.hidden) {
        lastScanTs = 0;
        scanRafId = requestAnimationFrame(stepAiMirror);
        return;
      }
      if (!lastScanTs) lastScanTs = now;
      const dt = Math.min(0.16, (now - lastScanTs) / 1000);
      const minStep = quickRepGoal > 0 ? 0.05 : 0.085;
      if (dt < minStep) {
        scanRafId = requestAnimationFrame(stepAiMirror);
        return;
      }
      lastScanTs = now;

      if (quickRepGoal > 0) {
        const phaseCount = Math.max(1, mirrorState.phases.length);
        const cycleDur = 3.6;
        const prevReps = Math.floor(mirrorState.cycleSec / cycleDur);
        mirrorState.cycleSec += dt * 1.15;
        const newReps = Math.floor(mirrorState.cycleSec / cycleDur);
        const modSec = mirrorState.cycleSec % cycleDur;
        const pIdx = Math.min(phaseCount - 1, Math.floor((modSec / cycleDur) * phaseCount));
        const phaseProg = ((modSec / cycleDur) * phaseCount) - pIdx;
        mirrorState.activePhaseIdx = pIdx;
        mirrorState.scannedSamples += 1;
        mirrorState.sensorSource = "demo-pose-simulator";

        const ph = mirrorState.phases[pIdx];
        if (ph) {
          ph.samples += 1;
          ph.livePct = ph.simTargetPct;
          ph.matchPct = ph.simTargetPct;
          ph.passed = ph.simTargetPct >= 75;
          ph.measuredAngle = ph.targetDeg + "° (Demo)";
          setLiveCue("DEMO " + ph.title + ": Mô phỏng góc " + ph.targetDeg + "° (" + ph.simTargetPct + "%)", "ok");
        }
        mirrorState.criteria.forEach(function (cr) {
          cr.matchPct = Math.min(cr.simTargetPct, cr.matchPct + dt * 55);
        });
        recomputeLiveMirrorMetrics();
        drawDemoSkeleton(pIdx, phaseProg, now);
        if (phasePillEl) phasePillEl.textContent = "DEMO Pha " + (pIdx + 1) + " • " + (ph ? ph.simTargetPct : 0) + "%";
        if (now - lastUiSyncTs >= 200) {
          lastUiSyncTs = now;
          renderLiveCriteriaList();
          updateLiveScorePreview();
        }
        if (newReps > prevReps) {
          repCount += 1;
          if (repDisplay) repDisplay.textContent = String(repCount);
          mirrorState.phases.forEach(function (p) {
            p.matchPct = p.simTargetPct;
            p.passed = p.simTargetPct >= 75;
          });
          mirrorState.criteria.forEach(function (c) { c.matchPct = c.simTargetPct; });
          recomputeLiveMirrorMetrics();
          stopAiScan();
          renderLiveCriteriaList();
          updateLiveScorePreview();
          updateLessonStepper();
          setLiveCue("✓ Đã chạy xong Demo 1 hiệp mẫu (" + mirrorState.liveScore.toFixed(1) + "/10). Muốn AI chấm thật hãy bật Gương Camera!", "ok");
          return;
        }
        scanRafId = requestAnimationFrame(stepAiMirror);
        return;
      }

      if (activeStream && camVideo && camVideo.readyState >= 2 && poseDetector && !poseBusy) {
        poseBusy = true;
        poseDetector.send({ image: camVideo }).catch(function () {
          return;
        }).finally(function () {
          poseBusy = false;
        });
      }
      scanRafId = requestAnimationFrame(stepAiMirror);
    }

    function ensurePoseDetectorReady() {
      if (poseDetector) return Promise.resolve(poseDetector);
      if (!window.AIPoseCoach) return Promise.reject(new Error("missing_pose_coach"));
      poseLoading = true;
      updateLiveScorePreview();
      setLiveCue("Đang tải mô hình AI MediaPipe Pose (33 điểm khớp) từ CDN...", "");
      return window.AIPoseCoach.createDetector(handleMediaPipeResults)
        .then(function (det) {
          poseDetector = det;
          poseLoading = false;
          updateLiveScorePreview();
          return det;
        })
        .catch(function (err) {
          poseLoading = false;
          updateLiveScorePreview();
          throw err;
        });
    }

    function startAiScan(demoMode) {
      const lesson = getCurrentLesson();
      if (!lesson) return;
      if (!mirrorState) resetMirrorSession(lesson);
      if (aiScanning) return;

      if (!demoMode && !activeStream) {
        setLiveCue("⛔ Hãy bấm \"Bật Gương Camera\" trước để AI MediaPipe 33 khớp chấm động tác thật! (Hoặc bấm \"Demo 1 hiệp mẫu\" nếu không có webcam)", "error");
        window.SportApp.toast("Cần bật Gương Camera để AI chấm động tác thật (hoặc bấm Demo 1 hiệp mẫu).", "warning");
        return;
      }

      const beginLoop = function () {
        if (!demoMode && player && typeof player.setPlaying === "function") {
          player.setPlaying(false);
        }
        aiScanning = true;
        quickRepGoal = demoMode ? (repCount + 1) : 0;
        mirrorState.sensorSource = demoMode ? "demo-pose-simulator" : "mediapipe-pose-33pt";
        lastScanTs = 0;
        lastUiSyncTs = 0;
        mirrorState.lastFrameTs = 0;
        if (simLayer) simLayer.style.display = "none";
        if (camStatusDot) camStatusDot.classList.add("live");
        if (camStatusText) {
          camStatusText.textContent = demoMode ? "DEMO Mô phỏng 3 pha" : "AI MediaPipe 33 khớp (LIVE)";
        }
        if (btnAiScan) btnAiScan.textContent = "⏸ Tạm dừng AI quét";
        if (!timerInterval) {
          timerInterval = setInterval(function () {
            elapsedSeconds += 1;
            if (timerDisplay) timerDisplay.textContent = window.SportApp.formatDuration(elapsedSeconds);
          }, 1000);
        }
        updateLiveScorePreview();
        updateLessonStepper();
        scanRafId = requestAnimationFrame(stepAiMirror);
      };

      if (demoMode) {
        beginLoop();
        return;
      }

      ensurePoseDetectorReady()
        .then(function () {
          setLiveCue("AI MediaPipe 33 khớp đã sẵn sàng! Lùi xa 1.5–2.5m và thực hiện Pha 1 theo Doc động tác.", "");
          beginLoop();
        })
        .catch(function () {
          setLiveCue("⛔ Không tải được mô hình AI MediaPipe Pose (kiểm tra kết nối Internet) — hãy dùng nút \"Demo 1 hiệp mẫu\".", "error");
          window.SportApp.toast("Không tải được MediaPipe Pose (cần mạng lần đầu để nạp mô hình AI 33 khớp).", "warning");
        });
    }

    function buildMirrorTelemetry() {
      if (!mirrorState) return null;
      return {
        sensorSource: mirrorState.sensorSource,
        scannedSamples: mirrorState.scannedSamples,
        validFrames: mirrorState.validFrames,
        blockedFrames: mirrorState.blockedFrames,
        avgAccuracyPct: Math.round(mirrorState.avgAccuracy),
        liveScore: mirrorState.liveScore,
        phases: mirrorState.phases.map(function (p) {
          return {
            title: p.title,
            targetDeg: p.targetDeg,
            measuredDeg: p.measuredDeg,
            measuredAngle: p.measuredAngle || "Chưa đo đạt",
            matchPct: Math.round(p.passed ? p.matchPct : (p.matchPct * 0.6)),
            passed: Boolean(p.passed)
          };
        }),
        criteria: mirrorState.criteria.map(function (c) {
          return {
            label: c.label,
            matchPct: Math.round(c.matchPct)
          };
        })
      };
    }

    function showSavedPracticeResult(saved, syncedLog) {
      const rk = getPracticeRank(saved.selfScore);
      resultCardEl.style.display = "block";
      resultCardEl.innerHTML =
        '<div class="score-result-card">' +
        '<div class="flex-between" style="gap:10px;flex-wrap:wrap;">' +
        '<div style="display:flex;align-items:center;gap:14px;">' +
        '<div class="stu-rank-emblem ' + rk.cls + '">' + rk.letter + '</div>' +
        '<div><div class="text-sm">' + rk.label + ' • ' + window.SportApp.escapeHtml(saved.date) + '</div><div class="score-big">' + saved.selfScore.toFixed(1) + ' / 10 điểm</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        getDecisionBadgeHtml(saved.aiDecision) +
        '<span class="scenic-pill gold">Bước 6 • Đã gửi Giáo viên duyệt</span>' +
        '</div>' +
        '</div>' +
        '<p class="mt-12"><strong>Nội dung gửi Giáo viên:</strong> ' + window.SportApp.escapeHtml(saved.autoFeedback) + '</p>' +
        (syncedLog ? '<p class="text-sm mt-12" style="color:#86efac;"><strong>Đã đồng bộ Nhật ký tự tập:</strong> ' + window.SportApp.escapeHtml(syncedLog.focus) + ' (' + syncedLog.distanceM + 'm • ' + syncedLog.laps + ' vòng • ' + syncedLog.durationMin + ' phút • ' + syncedLog.speedMs + ' m/s).</p>' : '') +
        '<div class="table-actions mt-12">' +
        '<a class="btn btn-accent btn-sm" href="student-progress.html">Xem trạng thái duyệt &amp; Báo cáo</a>' +
        '<a class="btn btn-glass btn-sm" href="student-training-log.html">Mở sổ nhật ký tự tập</a>' +
        '</div>' +
        '</div>';
    }

    function renderAiCoachPanel() {
      if (!aiCoachPanel || !aiResultBundle) return;
      const res = aiResultBundle.responseJson;
      const editState = aiResultBundle.editState;
      const rk = getPracticeRank(res.score);
      const statusText = aiDecision === "accepted"
        ? "Đã chấp nhận kết quả AI"
        : (aiDecision === "edited" ? "Đang chỉnh sửa đề xuất AI" : (aiDecision === "rejected" ? "Đã từ chối AI — Tự nhập thủ công" : "Bước 5 • Chọn Chấp nhận / Sửa / Từ chối"));
      const statusCls = aiDecision === "accepted" ? "badge-green" : (aiDecision === "edited" ? "badge-orange" : (aiDecision === "rejected" ? "badge-gray" : "badge-blue"));
      const modeBadge = res.mode === "live-llm-api"
        ? '<span class="badge badge-green">API LLM: ' + window.SportApp.escapeHtml(res.provider) + '</span>'
        : '<span class="badge badge-blue">JSON giả lập JS: ' + window.SportApp.escapeHtml(res.provider) + '</span>';

      const phasesHtml = (res.phaseBreakdown || []).map(function (pb) {
        const pBadge = pb.angleMatchPct >= 82 ? "badge-green" : "badge-orange";
        return (
          '<div class="stu-phase-score-row">' +
          '<div class="flex-between" style="gap:8px;flex-wrap:wrap;">' +
          '<strong>' + window.SportApp.escapeHtml(pb.phase) + '</strong>' +
          '<span class="badge ' + pBadge + '">' + pb.score.toFixed(1) + '/10 • Khớp ' + pb.angleMatchPct + '% (' + window.SportApp.escapeHtml(pb.status) + ')</span>' +
          '</div>' +
          '<div class="stu-phase-bar"><div class="stu-phase-bar-fill" style="width:' + Math.min(100, pb.angleMatchPct) + '%;"></div></div>' +
          '<div class="text-sm text-muted">' + window.SportApp.escapeHtml(pb.note) + '</div>' +
          '</div>'
        );
      }).join("");

      let extraFormHtml = "";
      if (aiDecision === "edited") {
        extraFormHtml =
          '<div class="stu-ai-edit-box">' +
          '<div class="form-row">' +
          '<div class="form-group">' +
          '<label class="form-label" for="ai-edit-score">Điểm động tác sau chỉnh sửa (0–10)</label>' +
          '<input type="number" id="ai-edit-score" class="form-control" min="0" max="10" step="0.1" value="' + editState.editedScore + '">' +
          '</div>' +
          '<div class="form-group">' +
          '<label class="form-label" for="ai-edit-dur">Thời lượng buổi tập bổ trợ (phút)</label>' +
          '<input type="number" id="ai-edit-dur" class="form-control" min="5" max="120" value="' + editState.editedPlanDuration + '">' +
          '</div>' +
          '</div>' +
          '<div class="form-group">' +
          '<label class="form-label" for="ai-edit-feedback">Nội dung nhận xét gửi Giáo viên</label>' +
          '<textarea id="ai-edit-feedback" class="form-control" rows="2">' + window.SportApp.escapeHtml(editState.editedFeedback) + '</textarea>' +
          '</div>' +
          '<div class="form-group" style="margin-bottom:0;">' +
          '<label class="form-label" for="ai-edit-plan">Trọng tâm bổ trợ lưu sang Nhật ký</label>' +
          '<input type="text" id="ai-edit-plan" class="form-control" value="' + window.SportApp.escapeHtml(editState.editedPlanFocus) + '">' +
          '</div>' +
          '</div>';
      } else if (aiDecision === "rejected") {
        extraFormHtml =
          '<div class="stu-ai-edit-box" style="border-color:rgba(248,113,113,0.48);">' +
          '<div class="form-row">' +
          '<div class="form-group">' +
          '<label class="form-label" for="ai-manual-score">Điểm em tự chấm (0–10)</label>' +
          '<input type="number" id="ai-manual-score" class="form-control" min="0" max="10" step="0.1" value="' + editState.manualScore + '">' +
          '</div>' +
          '<div class="form-group">' +
          '<label class="form-label" for="ai-reject-reason">Lý do từ chối gợi ý AI (tùy chọn)</label>' +
          '<input type="text" id="ai-reject-reason" class="form-control" placeholder="Ví dụ: Em muốn tự chấm theo cảm nhận thực tế" value="' + window.SportApp.escapeHtml(editState.rejectReason) + '">' +
          '</div>' +
          '</div>' +
          '<div class="form-group" style="margin-bottom:0;">' +
          '<label class="form-label" for="ai-manual-feedback">Nhận xét tự viết gửi Giáo viên</label>' +
          '<textarea id="ai-manual-feedback" class="form-control" rows="2">' + window.SportApp.escapeHtml(editState.manualFeedback) + '</textarea>' +
          '</div>' +
          '</div>';
      }

      const syncChecked = aiDecision !== "rejected" ? " checked" : "";

      aiCoachPanel.style.display = "block";
      aiCoachPanel.innerHTML =
        '<div class="stu-ai-header">' +
        '<div class="stu-ai-title">Bước 4 • AI Chấm động tác theo Doc kỹ thuật</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + modeBadge + '<span class="badge ' + statusCls + '">' + statusText + '</span></div>' +
        '</div>' +
        '<div class="stu-ai-metrics">' +
        '<div class="stu-ai-metric"><span>Điểm AI chấm (Chuẩn ≥ ' + res.gradeTechTarget + ')</span><strong>' + res.score.toFixed(1) + ' / 10 (Hạng ' + rk.letter + ')</strong></div>' +
        '<div class="stu-ai-metric"><span>Độ tin cậy chấm Doc</span><strong>' + Math.round((res.confidence || 0.9) * 100) + '% • ' + window.SportApp.escapeHtml(res.gradeStandard) + '</strong></div>' +
        '<div class="stu-ai-metric"><span>Tiêu hao thể lực</span><strong>~' + res.kcalEst + ' kcal • ' + res.reps + ' hiệp</strong></div>' +
        '</div>' +
        '<div class="stu-ai-block"><strong>Tóm tắt chấm động tác:</strong> ' + window.SportApp.escapeHtml(res.summary) + '</div>' +
        '<div class="stu-phase-score-list">' + phasesHtml + '</div>' +
        renderSwotGridHtml(res.strengths, res.weaknesses, res.adjustments) +
        '<div class="stu-ai-block"><strong>Nhận xét đề xuất gửi Giáo viên:</strong> ' + window.SportApp.escapeHtml(res.recommendedFeedback) + '</div>' +
        '<div class="stu-ai-block"><strong>Kế hoạch bổ trợ đề xuất sang Nhật ký:</strong> ' + window.SportApp.escapeHtml(res.followupPlan.focus) + ' (' + res.followupPlan.distanceM + 'm • ' + res.followupPlan.laps + ' vòng • ' + res.followupPlan.durationMin + ' phút • ' + res.followupPlan.speedMs + ' m/s)</div>' +
        renderJsonViewerHtml(aiResultBundle.requestJson, res, aiResultBundle.fallbackNotice) +
        '<div class="stu-ai-decisions">' +
        '<button type="button" class="stu-ai-decision-btn is-accept ' + (aiDecision === "accepted" ? "active" : "") + '" id="btn-ai-accept">✓ Chấp nhận</button>' +
        '<button type="button" class="stu-ai-decision-btn is-edit ' + (aiDecision === "edited" ? "active" : "") + '" id="btn-ai-edit">✎ Sửa đề xuất</button>' +
        '<button type="button" class="stu-ai-decision-btn is-reject ' + (aiDecision === "rejected" ? "active" : "") + '" id="btn-ai-reject">✕ Từ chối</button>' +
        '</div>' +
        extraFormHtml +
        '<label class="checklist-item mt-12" style="margin-bottom:10px;">' +
        '<input type="checkbox" id="chk-ai-sync-log"' + syncChecked + '>' +
        '<span>Đồng thời lưu kế hoạch tự tập bổ trợ (có quãng chạy &amp; tốc độ) sang Sổ nhật ký</span>' +
        '</label>' +
        '<button type="button" class="btn btn-accent btn-block" id="btn-ai-save">Lưu kết quả &amp; Gửi Giáo viên duyệt</button>';

      document.getElementById("btn-ai-accept").addEventListener("click", function () {
        aiDecision = "accepted";
        renderAiCoachPanel();
        window.SportApp.toast("Đã chọn Chấp nhận điểm AI chấm — bấm Lưu để gửi Giáo viên duyệt.");
      });

      document.getElementById("btn-ai-edit").addEventListener("click", function () {
        aiDecision = "edited";
        renderAiCoachPanel();
      });

      document.getElementById("btn-ai-reject").addEventListener("click", function () {
        aiDecision = "rejected";
        renderAiCoachPanel();
        window.SportApp.toast("Đã từ chối kết quả AI — bạn có thể tự nhập điểm và nhận xét trước khi lưu.", "warning");
      });

      document.getElementById("btn-ai-save").addEventListener("click", function () {
        const lesson = getCurrentLesson();
        if (!lesson || !aiResultBundle) return;
        if (!aiDecision) {
          window.SportApp.toast("Hãy chọn Chấp nhận, Sửa hoặc Từ chối đề xuất AI trước khi Lưu.", "warning");
          return;
        }
        stopAiScan();

        const r = aiResultBundle.responseJson;
        const es = aiResultBundle.editState;
        let finalScore = r.score;
        let finalFeedback = r.recommendedFeedback;
        let planFocus = r.followupPlan.focus;
        let planDur = r.followupPlan.durationMin;
        let rejectReason = "";

        if (aiDecision === "edited") {
          const scInput = document.getElementById("ai-edit-score");
          const fbInput = document.getElementById("ai-edit-feedback");
          const plInput = document.getElementById("ai-edit-plan");
          const drInput = document.getElementById("ai-edit-dur");
          finalScore = Math.min(10, Math.max(0, Math.round((Number(scInput ? scInput.value : finalScore) || 0) * 10) / 10));
          finalFeedback = (fbInput && fbInput.value.trim()) ? fbInput.value.trim() : finalFeedback;
          planFocus = (plInput && plInput.value.trim()) ? plInput.value.trim() : planFocus;
          planDur = Math.min(180, Math.max(5, Number(drInput ? drInput.value : planDur) || 20));
          es.editedScore = finalScore;
          es.editedFeedback = finalFeedback;
          es.editedPlanFocus = planFocus;
          es.editedPlanDuration = planDur;
        } else if (aiDecision === "rejected") {
          const msInput = document.getElementById("ai-manual-score");
          const mfInput = document.getElementById("ai-manual-feedback");
          const rrInput = document.getElementById("ai-reject-reason");
          finalScore = Math.min(10, Math.max(0, Math.round((Number(msInput ? msInput.value : es.manualScore) || 0) * 10) / 10));
          finalFeedback = (mfInput && mfInput.value.trim()) ? mfInput.value.trim() : es.manualFeedback;
          rejectReason = rrInput ? rrInput.value.trim() : "";
          es.manualScore = finalScore;
          es.manualFeedback = finalFeedback;
          es.rejectReason = rejectReason;
        }

        const saved = window.SportAPI.addPracticeScore({
          studentId: user.id,
          studentName: user.name,
          className: user.className || "11A1",
          sportId: activeSportId,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          durationSec: elapsedSeconds || 60,
          selfScore: finalScore,
          autoFeedback: finalFeedback,
          criteriaScores: [],
          aiDecision: aiDecision,
          aiMode: r.mode,
          aiSuggestedScore: r.score,
          aiPhaseBreakdown: r.phaseBreakdown,
          aiAnalysis: r.summary,
          aiRejectReason: rejectReason,
          reps: repCount,
          kcalEst: r.kcalEst
        });

        let syncedLog = null;
        const syncBox = document.getElementById("chk-ai-sync-log");
        if (syncBox && syncBox.checked && aiDecision !== "rejected") {
          syncedLog = window.SportAPI.addTrainingLog({
            studentId: user.id,
            sportId: activeSportId,
            date: window.SportAPI.todayStr(),
            durationMin: planDur,
            distanceM: r.followupPlan.distanceM,
            laps: r.followupPlan.laps,
            runSeconds: r.followupPlan.runSeconds,
            speedMs: r.followupPlan.speedMs,
            focus: planFocus,
            feeling: r.followupPlan.feeling,
            notes: r.followupPlan.notes,
            aiSource: aiDecision === "edited" ? "edited" : "lesson-ai"
          });
        }

        savedInSession = true;
        showSavedPracticeResult(saved, syncedLog);
        renderLessonSubmissionStatus(lesson);
        updateLessonStepper();
        window.SportApp.toast("Đã lưu (" + getDecisionLabel(aiDecision) + ") và gửi phiếu " + saved.selfScore.toFixed(1) + "/10 tới Giáo viên duyệt!");
      });
    }

    const btnLlmLesson = document.getElementById("btn-open-llm-config-lesson");
    if (btnLlmLesson && llmConfigBox) {
      btnLlmLesson.addEventListener("click", function () {
        const isHidden = llmConfigBox.style.display === "none";
        if (isHidden) {
          renderLlmConfigForm(llmConfigBox, function () {
            llmConfigBox.style.display = "none";
          });
          llmConfigBox.style.display = "block";
        } else {
          llmConfigBox.style.display = "none";
        }
      });
    }

    document.getElementById("btn-toggle-camera").addEventListener("click", function () {
      if (activeStream) {
        stopAiScan();
        stopCameraStream();
        camVideo.style.display = "none";
        if (simLayer) simLayer.style.display = "flex";
        if (mirrorCtx && mirrorCanvas) mirrorCtx.clearRect(0, 0, mirrorCanvas.width, mirrorCanvas.height);
        camStatusText.textContent = "AI Chờ quét tư thế";
        camStatusDot.classList.remove("live");
        document.getElementById("btn-toggle-camera").textContent = "Bật Gương Camera";
        resetJointHud();
        updateLiveScorePreview();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        window.SportApp.toast("Thiết bị không hỗ trợ webcam — bạn có thể dùng nút Demo 1 hiệp mẫu.", "warning");
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 24, max: 30 } }, audio: false })
        .then(function (stream) {
          activeStream = stream;
          camVideo.srcObject = stream;
          camVideo.style.display = "block";
          simLayer.style.display = "none";
          camStatusText.textContent = "Gương Camera AI sẵn sàng";
          camStatusDot.classList.add("live");
          document.getElementById("btn-toggle-camera").textContent = "Tắt Camera";
          setLiveCue("Đã bật Camera! Lùi xa 1.5–2.5m cho thấy rõ Vai–Tay–Hông–Gối rồi bấm \"Bắt đầu AI quét & chấm\".", "");
          updateLiveScorePreview();
          window.SportApp.toast("Đã bật Gương Camera — lùi xa đủ thân người rồi bấm Bắt đầu AI quét & chấm!");
        })
        .catch(function () {
          camVideo.style.display = "none";
          simLayer.style.display = "flex";
          camStatusText.textContent = "Không truy cập được Camera";
          camStatusDot.classList.remove("live");
          window.SportApp.toast("Không truy cập được camera — bạn có thể dùng nút Demo 1 hiệp mẫu.", "warning");
        });
    });

    document.getElementById("btn-toggle-guide").addEventListener("click", function () {
      showGuide = !showGuide;
      overlaySvg.style.display = showGuide ? "block" : "none";
      document.getElementById("btn-toggle-guide").textContent = showGuide ? "Ẩn lưới HUD" : "Hiện lưới HUD";
    });

    if (btnAiScan) {
      btnAiScan.addEventListener("click", function () {
        if (aiScanning) {
          stopAiScan();
          renderLiveCriteriaList();
          updateLiveScorePreview();
          window.SportApp.toast("Đã tạm dừng AI MediaPipe — bạn có thể bấm Chốt điểm chi tiết.");
        } else {
          startAiScan(false);
        }
      });
    }

    if (btnQuickRep) {
      btnQuickRep.addEventListener("click", function () {
        if (aiScanning) stopAiScan();
        startAiScan(true);
        window.SportApp.toast("Đang chạy chế độ Demo mô phỏng 1 hiệp mẫu...");
      });
    }

    document.getElementById("btn-timer-reset").addEventListener("click", function () {
      resetMirrorSession(getCurrentLesson());
      resetAiDraftUi();
      updateLessonStepper();
      window.SportApp.toast("Đã đặt lại gương tập và điểm AI quét.");
    });

    const btnAiAnalyze = document.getElementById("btn-ai-analyze-practice");
    if (btnAiAnalyze) {
      btnAiAnalyze.addEventListener("click", function () {
        const lesson = getCurrentLesson();
        if (!lesson || !window.StudentAIEngine) return;
        if (aiScanning) stopAiScan();
        if (!mirrorState || mirrorState.scannedSamples === 0) {
          window.SportApp.toast("Hãy bật Camera và bấm \"Bắt đầu AI quét & chấm\" (hoặc \"Demo 1 hiệp mẫu\") trước khi chốt điểm!", "warning");
          return;
        }
        if (mirrorState.sensorSource === "mediapipe-pose-33pt" && mirrorState.validFrames === 0) {
          window.SportApp.toast("⛔ Camera chỉ thấy mặt hoặc thiếu thân người suốt buổi tập — lùi xa 1.5–2.5m và quét lại trước khi chốt điểm!", "error");
          return;
        }
        const sp = window.SportAPI.getSportById(activeSportId);
        const telemetry = buildMirrorTelemetry();
        const passedIds = [];
        const missedLabels = [];
        telemetry.phases.forEach(function (p, idx) {
          if (p.passed || p.matchPct >= 75) passedIds.push("st_" + idx);
          else missedLabels.push(p.title);
        });
        telemetry.criteria.forEach(function (c, idx) {
          if (c.matchPct >= 75) passedIds.push("cr_" + idx);
          else missedLabels.push(c.label);
        });

        const prevScores = window.SportAPI.getPracticeScores().filter(function (s) {
          return s.studentId === user.id && s.sportId === activeSportId;
        });
        const prevAvg = prevScores.length
          ? prevScores.reduce(function (a, b) { return a + Number(b.teacherScore != null ? b.teacherScore : b.selfScore); }, 0) / prevScores.length
          : null;

        btnAiAnalyze.disabled = true;
        btnAiAnalyze.textContent = "AI đang tổng hợp báo cáo JSON / LLM...";

        window.StudentAIEngine.scoreMotionFromDoc({
          grade: user.grade || "11",
          sportId: activeSportId,
          sportName: sp ? sp.name : activeSportId,
          lesson: lesson,
          mirrorTelemetry: telemetry,
          checkedIds: passedIds,
          missedLabels: missedLabels,
          checklistScore: telemetry.liveScore,
          elapsedSeconds: elapsedSeconds || 12,
          reps: repCount,
          feelBonus: 0,
          prevSportAvg: prevAvg
        }).then(function (bundle) {
          btnAiAnalyze.disabled = false;
          btnAiAnalyze.textContent = "Dừng & AI chốt điểm chi tiết (JSON / LLM)";
          const r = bundle.responseJson;
          bundle.editState = {
            editedScore: r.score,
            editedFeedback: r.recommendedFeedback,
            editedPlanFocus: r.followupPlan.focus,
            editedPlanDuration: r.followupPlan.durationMin,
            manualScore: telemetry.liveScore || r.score,
            manualFeedback: "Em đã thực hành bài \"" + lesson.title + "\" trước Gương Camera AI MediaPipe (" + repCount + " hiệp) và muốn tự bổ sung đánh giá thực tế.",
            rejectReason: ""
          };
          aiResultBundle = bundle;
          aiDecision = null;
          renderAiCoachPanel();
          updateLessonStepper();
          window.SportApp.toast("AI đã chốt điểm (" + r.score.toFixed(1) + "/10) — chọn Chấp nhận, Sửa hoặc Từ chối để lưu!");
        });
      });
    }

    lessonSelect.addEventListener("change", function () {
      activeLessonId = lessonSelect.value;
      activeStepIdx = 0;
      renderLessonStrip(window.SportAPI.getLessonsBySport(activeSportId));
      loadLessonData();
    });

    if (btnPrevLesson) {
      btnPrevLesson.addEventListener("click", function () {
        const list = window.SportAPI.getLessonsBySport(activeSportId);
        const curIdx = list.findIndex(function (l) { return l.id === activeLessonId; });
        if (curIdx > 0) {
          activeLessonId = list[curIdx - 1].id;
          activeStepIdx = 0;
          lessonSelect.value = activeLessonId;
          renderLessonStrip(list);
          loadLessonData();
        }
      });
    }

    if (btnNextLesson) {
      btnNextLesson.addEventListener("click", function () {
        const list = window.SportAPI.getLessonsBySport(activeSportId);
        const curIdx = list.findIndex(function (l) { return l.id === activeLessonId; });
        if (curIdx >= 0 && curIdx < list.length - 1) {
          activeLessonId = list[curIdx + 1].id;
          activeStepIdx = 0;
          lessonSelect.value = activeLessonId;
          renderLessonStrip(list);
          loadLessonData();
        }
      });
    }

    window.addEventListener("beforeunload", function () {
      stopAiScan();
      stopCameraStream();
    });

    renderSportTabs();
    renderCourt();
    renderLessonsDropdown();
  }

  function drawProgressCanvas(canvas, sports, scores) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement.clientWidth || 720;
    const height = 300;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.height = height + "px";
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);
    const styles = getComputedStyle(document.body);
    const colA = styles.getPropertyValue("--brand").trim() || "#ff4d00";
    const colB = styles.getPropertyValue("--accent").trim() || "#ffd400";

    const padL = 44;
    const padR = 20;
    const padT = 26;
    const padB = 64;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    ctx.font = "600 12px 'Be Vietnam Pro', sans-serif";
    ctx.fillStyle = "#cbd5e1";

    for (let v = 0; v <= 10; v += 2) {
      const y = padT + plotH - (v / 10) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
      ctx.fillText(String(v), 14, y + 4);
    }

    const count = sports.length || 1;
    const groupW = plotW / count;
    const barW = Math.min(26, groupW * 0.28);

    sports.forEach(function (sp, idx) {
      const spScores = scores.filter(function (s) { return s.sportId === sp.id; });
      const selfAvg = spScores.length
        ? spScores.reduce(function (a, b) { return a + Number(b.selfScore || 0); }, 0) / spScores.length
        : 0;
      const graded = spScores.filter(function (s) { return s.teacherScore != null; });
      const teacherAvg = graded.length
        ? graded.reduce(function (a, b) { return a + Number(b.teacherScore || 0); }, 0) / graded.length
        : 0;

      const cx = padL + groupW * idx + groupW / 2;

      const h1 = (selfAvg / 10) * plotH;
      const gradA = ctx.createLinearGradient(0, padT + plotH - h1, 0, padT + plotH);
      gradA.addColorStop(0, "#ff8a00");
      gradA.addColorStop(1, colA);
      ctx.fillStyle = gradA;
      ctx.fillRect(cx - barW - 3, padT + plotH - h1, barW, h1);
      if (selfAvg > 0) {
        ctx.fillStyle = "#ffffff";
        ctx.fillText(selfAvg.toFixed(1), cx - barW - 2, padT + plotH - h1 - 6);
      }

      const h2 = (teacherAvg / 10) * plotH;
      const gradB = ctx.createLinearGradient(0, padT + plotH - h2, 0, padT + plotH);
      gradB.addColorStop(0, "#fff066");
      gradB.addColorStop(1, colB);
      ctx.fillStyle = gradB;
      ctx.fillRect(cx + 3, padT + plotH - h2, barW, h2);
      if (teacherAvg > 0) {
        ctx.fillStyle = "#ffd400";
        ctx.fillText(teacherAvg.toFixed(1), cx + 4, padT + plotH - h2 - 6);
      }

      ctx.fillStyle = "#e2e8f0";
      ctx.textAlign = "center";
      const shortName = sp.name.length > 13 ? sp.name.slice(0, 12) + "…" : sp.name;
      ctx.fillText(shortName, cx, height - 28);
      ctx.textAlign = "left";
    });
  }

  function initStudentProgress() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-progress", "Tiến độ 7 môn & Báo cáo hoàn tất");
    syncStudentIdentityToScores(user);
    applyStudentArenaBranding();

    const sports = window.SportAPI.getSports();
    const filterEl = document.getElementById("stu-history-filter");
    const canvas = document.getElementById("stu-progress-canvas");
    const tbody = document.getElementById("stu-practice-history-body");
    const goalBannerEl = document.getElementById("stu-saved-goal-banner");
    const progAiBox = document.getElementById("stu-progress-ai-box");
    const reportCardEl = document.getElementById("stu-final-report-card");

    let goalBundle = null;
    let goalDecision = null;

    function getUserData() {
      const scores = window.SportAPI.getPracticeScores().filter(function (s) { return s.studentId === user.id; });
      const rawLogs = window.SportAPI.getTrainingLogs().filter(function (l) { return l.studentId === user.id; });
      const logs = window.StudentAIEngine ? rawLogs.map(window.StudentAIEngine.enrichLogMetrics) : rawLogs;
      const savedGoal = readStudentGoal(user.id);
      return { scores: scores, logs: logs, savedGoal: savedGoal };
    }

    function renderKpisAndBanner() {
      const data = getUserData();
      const scores = data.scores;
      const logs = data.logs;
      const savedGoal = data.savedGoal;
      const bench = window.StudentAIEngine ? window.StudentAIEngine.getGradeBenchmark(user.grade || "11") : { weeklyMin: 90, grade: "11" };

      const avgVal = scores.length
        ? scores.reduce(function (a, s) { return a + Number(s.teacherScore != null ? s.teacherScore : s.selfScore); }, 0) / scores.length
        : 0;
      const rk = getPracticeRank(avgVal);
      const fit = computeFitnessMetrics(logs, savedGoal ? savedGoal.targetMin : bench.weeklyMin);
      const gradedCount = scores.filter(function (s) { return s.status === "graded"; }).length;
      const pendingCount = scores.length - gradedCount;

      const accCnt = scores.filter(function (s) { return s.aiDecision === "accepted"; }).length + logs.filter(function (l) { return l.aiSource === "accepted" || l.aiSource === "lesson-ai"; }).length;
      const edtCnt = scores.filter(function (s) { return s.aiDecision === "edited"; }).length + logs.filter(function (l) { return l.aiSource === "edited"; }).length;
      const rejCnt = scores.filter(function (s) { return s.aiDecision === "rejected"; }).length + logs.filter(function (l) { return l.aiSource === "rejected"; }).length;
      const totalAi = accCnt + edtCnt + rejCnt + (savedGoal ? 1 : 0);

      const techEl = document.getElementById("prog-stat-tech");
      const rankEl = document.getElementById("prog-stat-rank");
      const fitEl = document.getElementById("prog-stat-fitness");
      const fitSubEl = document.getElementById("prog-stat-fitness-sub");
      const appEl = document.getElementById("prog-stat-approval");
      const penEl = document.getElementById("prog-stat-pending");
      const aiEl = document.getElementById("prog-stat-ai");
      const aiSubEl = document.getElementById("prog-stat-ai-sub");

      if (techEl) techEl.textContent = avgVal.toFixed(1) + " / 10";
      if (rankEl) rankEl.textContent = rk.label;
      if (fitEl) fitEl.textContent = fit.totalMin + " phút";
      if (fitSubEl) fitSubEl.textContent = fit.pct + "% chuẩn Khối " + bench.grade + " (" + fit.targetMin + "p) • " + fit.levelText;
      if (appEl) appEl.textContent = gradedCount + " / " + scores.length;
      if (penEl) penEl.textContent = pendingCount + " phiếu đang chờ Giáo viên duyệt";
      if (aiEl) aiEl.textContent = totalAi + " lượt";
      if (aiSubEl) aiSubEl.textContent = "Chấp nhận: " + accCnt + " • Sửa: " + edtCnt + " • Từ chối: " + rejCnt;

      if (goalBannerEl) {
        if (savedGoal) {
          goalBannerEl.innerHTML =
            '<div class="stu-goal-banner">' +
            '<div class="flex-between" style="gap:8px;flex-wrap:wrap;">' +
            '<strong>Mục tiêu tuần đã lưu (' + window.SportApp.escapeHtml(savedGoal.savedAt) + '):</strong>' +
            getDecisionBadgeHtml(savedGoal.decision) +
            '</div>' +
            '<div class="mt-12">Ưu tiên môn <strong>' + window.SportApp.escapeHtml(savedGoal.focusSportName) + '</strong> • Chỉ tiêu thể lực <strong>' + savedGoal.targetMin + ' phút/tuần</strong> — ' + window.SportApp.escapeHtml(savedGoal.planText) + '</div>' +
            '</div>';
        } else {
          goalBannerEl.innerHTML = "";
        }
      }

      drawProgressCanvas(canvas, sports, scores);
    }

    function renderHistoryTable() {
      if (!tbody) return;
      const data = getUserData();
      const filterVal = filterEl ? filterEl.value : "all";
      const rows = data.scores.filter(function (sc) {
        if (filterVal === "graded") return sc.status === "graded";
        if (filterVal === "pending") return sc.status !== "graded";
        return true;
      });

      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Chưa có phiếu tập nào khớp bộ lọc trạng thái hiện tại.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map(function (sc) {
        const sp = sports.find(function (x) { return x.id === sc.sportId; });
        const statusBadge = sc.status === "graded"
          ? '<span class="badge badge-green">Hoàn tất • GV đã duyệt</span>'
          : '<span class="badge badge-orange">Chờ GV duyệt</span>';
        const teacherNote = sc.status === "graded" && sc.teacherComment
          ? '<div class="text-sm" style="margin-top:4px;color:#86efac;"><strong>GV:</strong> ' + window.SportApp.escapeHtml(sc.teacherComment) + '</div>'
          : '';
        const selfNote = sc.autoFeedback
          ? '<div class="text-sm text-muted" style="margin-top:4px;">' + window.SportApp.escapeHtml(sc.autoFeedback) + '</div>'
          : '';
        return (
          '<tr>' +
          '<td>' + window.SportApp.escapeHtml(sc.date) + '</td>' +
          '<td><strong>' + window.SportApp.escapeHtml(sp ? sp.name : sc.sportId) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(sc.lessonTitle) + '</div></td>' +
          '<td>' + window.SportApp.formatDuration(sc.durationSec) + '</td>' +
          '<td><strong>' + Number(sc.selfScore).toFixed(1) + '</strong></td>' +
          '<td>' + (sc.teacherScore != null ? '<strong style="color:var(--accent);">' + Number(sc.teacherScore).toFixed(1) + '</strong>' : '<span class="text-muted">--</span>') + '</td>' +
          '<td>' + getDecisionBadgeHtml(sc.aiDecision) + '</td>' +
          '<td>' + statusBadge + teacherNote + selfNote + '</td>' +
          '</tr>'
        );
      }).join("");
    }

    function renderProgAiBox() {
      if (!progAiBox || !goalBundle) return;
      const res = goalBundle.responseJson;
      const meta = goalBundle.meta;
      const statusLabel = goalDecision === "accepted"
        ? "Đã chấp nhận đề xuất AI"
        : (goalDecision === "edited" ? "Đang chỉnh sửa mục tiêu tuần" : (goalDecision === "rejected" ? "Đã từ chối gợi ý AI — Tự đặt mục tiêu" : "Chọn Chấp nhận / Sửa / Từ chối"));
      const badgeCls = goalDecision === "accepted" ? "badge-green" : (goalDecision === "edited" ? "badge-orange" : (goalDecision === "rejected" ? "badge-gray" : "badge-blue"));
      const modeBadge = res.mode === "live-llm-api"
        ? '<span class="badge badge-green">API LLM: ' + window.SportApp.escapeHtml(res.provider) + '</span>'
        : '<span class="badge badge-blue">JSON giả lập JS</span>';

      let editHtml = "";
      if (goalDecision === "edited" || goalDecision === "rejected") {
        editHtml =
          '<div class="stu-ai-edit-box">' +
          '<div class="form-row">' +
          '<div class="form-group">' +
          '<label class="form-label" for="prog-goal-min">Chỉ tiêu thể lực tuần (phút)</label>' +
          '<input type="number" id="prog-goal-min" class="form-control" min="30" max="300" value="' + meta.editedTargetMin + '">' +
          '</div>' +
          '<div class="form-group">' +
          '<label class="form-label" for="prog-goal-sport">Môn ưu tiên tuần tới</label>' +
          '<select id="prog-goal-sport" class="form-control">' +
          sports.map(function (sp) {
            return '<option value="' + sp.id + '"' + (sp.id === meta.focusSportId ? " selected" : "") + '>' + window.SportApp.escapeHtml(sp.name) + '</option>';
          }).join("") +
          '</select>' +
          '</div>' +
          '</div>' +
          '<div class="form-group" style="margin-bottom:0;">' +
          '<label class="form-label" for="prog-goal-text">Nội dung kế hoạch tuần của em</label>' +
          '<textarea id="prog-goal-text" class="form-control" rows="2">' + window.SportApp.escapeHtml(meta.editedPlanText) + '</textarea>' +
          '</div>' +
          '</div>';
      }

      progAiBox.style.display = "block";
      progAiBox.innerHTML =
        '<div class="stu-ai-panel" style="margin-top:0;">' +
        '<div class="stu-ai-header">' +
        '<div class="stu-ai-title">AI Phân tích 7 môn &amp; So chuẩn ' + window.SportApp.escapeHtml(res.gradeStandard) + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + modeBadge + '<span class="badge ' + badgeCls + '">' + statusLabel + '</span></div>' +
        '</div>' +
        '<div class="stu-ai-metrics">' +
        '<div class="stu-ai-metric"><span>Môn mạnh nhất</span><strong>' + window.SportApp.escapeHtml(meta.strongestText) + '</strong></div>' +
        '<div class="stu-ai-metric"><span>Môn cần ưu tiên</span><strong>' + window.SportApp.escapeHtml(meta.weakestText) + '</strong></div>' +
        '<div class="stu-ai-metric"><span>Điểm thể lực so chuẩn khối</span><strong>' + res.fitnessScore.toFixed(1) + ' / 10 (Hạng ' + res.rank + ')</strong></div>' +
        '</div>' +
        '<div class="stu-bench-grid mb-16">' + renderBenchmarkGridHtml(res.benchmarkComparison) + '</div>' +
        renderSwotGridHtml(res.strengths, res.weaknesses, res.adjustments) +
        '<div class="stu-ai-block"><strong>So sánh tự chấm vs Giáo viên:</strong> ' + window.SportApp.escapeHtml(meta.gapText) + '</div>' +
        '<div class="stu-ai-block"><strong>Kế hoạch tuần AI gợi ý:</strong> ' + window.SportApp.escapeHtml(meta.planText) + '</div>' +
        renderJsonViewerHtml(goalBundle.requestJson, res, goalBundle.fallbackNotice) +
        '<div class="stu-ai-decisions">' +
        '<button type="button" class="stu-ai-decision-btn is-accept ' + (goalDecision === "accepted" ? "active" : "") + '" id="btn-prog-accept">✓ Chấp nhận</button>' +
        '<button type="button" class="stu-ai-decision-btn is-edit ' + (goalDecision === "edited" ? "active" : "") + '" id="btn-prog-edit">✎ Sửa mục tiêu</button>' +
        '<button type="button" class="stu-ai-decision-btn is-reject ' + (goalDecision === "rejected" ? "active" : "") + '" id="btn-prog-reject">✕ Từ chối</button>' +
        '<button type="button" class="btn btn-accent btn-sm" id="btn-prog-save-goal" style="margin-left:auto;">Lưu mục tiêu tuần</button>' +
        '</div>' +
        editHtml +
        '</div>';

      document.getElementById("btn-prog-accept").addEventListener("click", function () {
        goalDecision = "accepted";
        renderProgAiBox();
      });

      document.getElementById("btn-prog-edit").addEventListener("click", function () {
        goalDecision = "edited";
        renderProgAiBox();
      });

      document.getElementById("btn-prog-reject").addEventListener("click", function () {
        goalDecision = "rejected";
        renderProgAiBox();
      });

      document.getElementById("btn-prog-save-goal").addEventListener("click", function () {
        if (!goalDecision) {
          window.SportApp.toast("Hãy chọn Chấp nhận, Sửa hoặc Từ chối trước khi lưu mục tiêu tuần.", "warning");
          return;
        }
        let targetMin = meta.targetMin;
        let planText = meta.planText;
        let spId = meta.focusSportId;
        if (goalDecision === "edited" || goalDecision === "rejected") {
          const minIn = document.getElementById("prog-goal-min");
          const spIn = document.getElementById("prog-goal-sport");
          const txtIn = document.getElementById("prog-goal-text");
          targetMin = Math.min(300, Math.max(30, Number(minIn ? minIn.value : targetMin) || 90));
          spId = spIn ? spIn.value : spId;
          planText = (txtIn && txtIn.value.trim()) ? txtIn.value.trim() : planText;
        }
        const spObj = sports.find(function (s) { return s.id === spId; });
        saveStudentGoal(user.id, {
          decision: goalDecision,
          targetMin: targetMin,
          focusSportId: spId,
          focusSportName: spObj ? spObj.name : spId,
          planText: planText,
          savedAt: window.SportAPI.todayStr()
        });
        progAiBox.style.display = "none";
        renderKpisAndBanner();
        if (reportCardEl && reportCardEl.style.display !== "none") renderFinalReportCard();
        window.SportApp.toast("Đã lưu mục tiêu tuần (" + getDecisionLabel(goalDecision) + ") vào hồ sơ tiến độ!");
      });
    }

    function buildReportData() {
      const data = getUserData();
      const scores = data.scores;
      const logs = data.logs;
      const savedGoal = data.savedGoal;
      const bench = window.StudentAIEngine ? window.StudentAIEngine.getGradeBenchmark(user.grade || "11") : { weeklyMin: 90, distanceM: 1200, laps: 4, speedMs: 3.7, grade: "11" };
      const fit = computeFitnessMetrics(logs, savedGoal ? savedGoal.targetMin : bench.weeklyMin);
      const graded = scores.filter(function (s) { return s.status === "graded"; });
      const pending = scores.filter(function (s) { return s.status !== "graded"; });
      const avgVal = scores.length
        ? scores.reduce(function (a, s) { return a + Number(s.teacherScore != null ? s.teacherScore : s.selfScore); }, 0) / scores.length
        : 0;
      const avgDist = logs.length
        ? Math.round(logs.reduce(function (a, l) { return a + (Number(l.distanceM) || 0); }, 0) / logs.length)
        : 0;
      const avgSpeed = logs.length
        ? (logs.reduce(function (a, l) { return a + (Number(l.speedMs) || 0); }, 0) / logs.length).toFixed(2)
        : "0.00";
      const rk = getPracticeRank(avgVal);
      const perSport = sports.map(function (sp) {
        const spSc = scores.filter(function (s) { return s.sportId === sp.id; });
        const selfAvg = spSc.length ? (spSc.reduce(function (a, b) { return a + Number(b.selfScore || 0); }, 0) / spSc.length).toFixed(1) : "--";
        const spGr = spSc.filter(function (s) { return s.teacherScore != null; });
        const gvAvg = spGr.length ? (spGr.reduce(function (a, b) { return a + Number(b.teacherScore || 0); }, 0) / spGr.length).toFixed(1) : "--";
        return { name: sp.name, count: spSc.length, selfAvg: selfAvg, gvAvg: gvAvg };
      });
      return {
        date: window.SportAPI.todayStr(),
        bench: bench,
        scores: scores,
        logs: logs,
        savedGoal: savedGoal,
        fit: fit,
        avgDist: avgDist,
        avgSpeed: avgSpeed,
        gradedCount: graded.length,
        pendingCount: pending.length,
        avgVal: avgVal,
        rank: rk,
        perSport: perSport
      };
    }

    function renderFinalReportCard() {
      if (!reportCardEl) return;
      const rep = buildReportData();
      const conclusion = rep.gradedCount > 0 && rep.fit.pct >= 60
        ? "Hoàn tất tốt lộ trình GDTC • Đã có điểm Giáo viên duyệt và tiến độ thể lực ổn định theo chuẩn Khối " + rep.bench.grade + "."
        : (rep.scores.length > 0 ? "Đang trong quy trình duyệt • Tiếp tục tập luyện và chờ Giáo viên hoàn tất chấm điểm." : "Chưa có phiếu tập — Hãy vào Sân khấu 3D để bắt đầu buổi tập đầu tiên.");

      reportCardEl.innerHTML =
        '<div class="card-header">' +
        '<div>' +
        '<h2 class="card-title">Bước 7 • Báo cáo tổng hợp &amp; Hoàn tất rèn luyện GDTC</h2>' +
        '<p class="text-sm text-muted">Học sinh: <strong>' + window.SportApp.escapeHtml(user.name) + '</strong> • Khối ' + window.SportApp.escapeHtml(rep.bench.grade) + ' (' + window.SportApp.escapeHtml(user.className || "11A1") + ') • Ngày lập: ' + window.SportApp.escapeHtml(rep.date) + '</p>' +
        '</div>' +
        '<span class="badge ' + (rep.gradedCount > 0 ? "badge-green" : "badge-orange") + '">' + rep.rank.label + '</span>' +
        '</div>' +
        '<div class="stu-report-grid">' +
        '<div class="stu-report-section">' +
        '<h4>Tổng hợp kỹ thuật 7 môn (Thang 10)</h4>' +
        '<ul class="stu-report-list">' +
        rep.perSport.map(function (sp) {
          return '<li><strong>' + window.SportApp.escapeHtml(sp.name) + ':</strong> ' + sp.count + ' buổi • Tự chấm ' + sp.selfAvg + ' • GV duyệt ' + sp.gvAvg + '</li>';
        }).join("") +
        '</ul>' +
        '</div>' +
        '<div class="stu-report-section">' +
        '<h4>Thể lực vs Chuẩn Khối ' + window.SportApp.escapeHtml(rep.bench.grade) + ', AI &amp; Duyệt GV</h4>' +
        '<ul class="stu-report-list">' +
        '<li><strong>Điểm trung bình chung:</strong> ' + rep.avgVal.toFixed(1) + ' / 10 (' + rep.rank.label + ')</li>' +
        '<li><strong>Chỉ số chạy TB:</strong> ' + rep.avgDist + 'm/buổi (Chuẩn ' + rep.bench.distanceM + 'm) • Tốc độ ' + rep.avgSpeed + ' m/s (Chuẩn ' + rep.bench.speedMs + ' m/s)</li>' +
        '<li><strong>Thời lượng tuần:</strong> ' + rep.fit.totalMin + ' / ' + rep.fit.targetMin + ' phút (' + rep.fit.pct + '% — ' + rep.logs.length + ' buổi nhật ký)</li>' +
        '<li><strong>Trạng thái vận hành:</strong> ' + rep.gradedCount + ' phiếu GV đã duyệt • ' + rep.pendingCount + ' phiếu chờ duyệt</li>' +
        '<li><strong>Mục tiêu tuần đã lưu:</strong> ' + (rep.savedGoal ? window.SportApp.escapeHtml(rep.savedGoal.focusSportName + " • " + rep.savedGoal.targetMin + " phút (" + getDecisionLabel(rep.savedGoal.decision) + ")") : "Chưa thiết lập") + '</li>' +
        '<li><strong>Kết luận:</strong> ' + window.SportApp.escapeHtml(conclusion) + '</li>' +
        '</ul>' +
        '</div>' +
        '</div>';
    }

    function downloadTextReport() {
      const rep = buildReportData();
      const lines = [
        "====================================================",
        "BAO CAO TONG HOP REN LUYEN GDTC THPT — SPORTCOACH",
        "====================================================",
        "Hoc sinh: " + user.name + " | Khoi " + rep.bench.grade + " - Lop " + (user.className || "11A1"),
        "Ngay lap bao cao: " + rep.date,
        "Diem ky thuat TB: " + rep.avgVal.toFixed(1) + " / 10 (" + rep.rank.label + ")",
        "Quang chay TB: " + rep.avgDist + "m (Chuan Khoi " + rep.bench.grade + ": " + rep.bench.distanceM + "m)",
        "Toc do TB: " + rep.avgSpeed + " m/s (Chuan Khoi " + rep.bench.grade + ": " + rep.bench.speedMs + " m/s)",
        "Tien do the luc: " + rep.fit.totalMin + " phut / " + rep.fit.targetMin + " phut (" + rep.fit.pct + "%)",
        "Trang thai duyet GV: " + rep.gradedCount + " da duyet | " + rep.pendingCount + " cho duyet",
        "",
        "--- KET QUA CHI TIET 7 MON ---"
      ];
      rep.perSport.forEach(function (sp, idx) {
        lines.push((idx + 1) + ". " + sp.name + ": " + sp.count + " buoi | Tu cham: " + sp.selfAvg + " | GV cham: " + sp.gvAvg);
      });
      lines.push("");
      lines.push("--- LICH SU PHIEU TAP & QUYET DINH AI ---");
      if (!rep.scores.length) {
        lines.push("(Chua co phieu tap nao)");
      } else {
        rep.scores.forEach(function (sc) {
          const sp = sports.find(function (x) { return x.id === sc.sportId; });
          lines.push("- [" + sc.date + "] " + (sp ? sp.name : sc.sportId) + " | " + sc.lessonTitle + " | Tu cham: " + Number(sc.selfScore).toFixed(1) + " | GV: " + (sc.teacherScore != null ? Number(sc.teacherScore).toFixed(1) : "Cho duyet") + " | AI: " + getDecisionLabel(sc.aiDecision));
        });
      }
      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "bao-cao-sportcoach-" + rep.date + ".txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      window.SportApp.toast("Đã tải xuống tệp báo cáo tổng hợp (.txt).");
    }

    const btnProgAi = document.getElementById("btn-prog-ai-analyze");
    if (btnProgAi) {
      btnProgAi.addEventListener("click", function () {
        if (!window.StudentAIEngine) return;
        const data = getUserData();
        const scores = data.scores;
        btnProgAi.disabled = true;
        btnProgAi.textContent = "AI đang phân tích 7 môn...";

        let strongest = null;
        let weakest = null;
        sports.forEach(function (sp) {
          const spSc = scores.filter(function (s) { return s.sportId === sp.id; });
          const avg = spSc.length
            ? spSc.reduce(function (a, b) { return a + Number(b.teacherScore != null ? b.teacherScore : b.selfScore); }, 0) / spSc.length
            : 0;
          const item = { sport: sp, avg: avg, count: spSc.length };
          if (!strongest || item.avg > strongest.avg) strongest = item;
          if (!weakest || item.avg < weakest.avg) weakest = item;
        });

        const graded = scores.filter(function (s) { return s.status === "graded" && s.teacherScore != null; });
        let gapText = "Chưa có bài được Giáo viên chấm để so sánh độ lệch tự chấm.";
        if (graded.length) {
          const avgDiff = graded.reduce(function (a, b) { return a + (Number(b.selfScore) - Number(b.teacherScore)); }, 0) / graded.length;
          if (Math.abs(avgDiff) <= 0.4) gapText = "Tự đánh giá rất sát điểm Giáo viên chấm (độ lệch " + avgDiff.toFixed(1) + "đ).";
          else if (avgDiff > 0) gapText = "Điểm tự chấm đang cao hơn Giáo viên TB +" + avgDiff.toFixed(1) + "đ — cần soi kỹ lỗi sai theo Doc động tác.";
          else gapText = "Điểm Giáo viên chấm cao hơn tự chấm +" + Math.abs(avgDiff).toFixed(1) + "đ — phong độ thực tế rất tốt!";
        }

        window.StudentAIEngine.analyzeTrainingLogs({
          grade: user.grade || "11",
          sports: sports,
          logs: data.logs,
          scores: scores
        }).then(function (bundle) {
          btnProgAi.disabled = false;
          btnProgAi.textContent = "AI phân tích toàn diện 7 môn";
          const bench = window.StudentAIEngine.getGradeBenchmark(user.grade || "11");
          const focusSport = weakest ? weakest.sport : sports[0];
          const targetMin = bundle.responseJson.totals.totalDurationMin >= bench.weeklyMin ? bench.weeklyMin + 20 : bench.weeklyMin;
          const planText = "Ưu tiên hoàn thành 2 buổi " + focusSport.name + " theo Doc động tác 3D + đạt " + targetMin + " phút/tuần (mục tiêu " + bench.distanceM + "m / " + bench.laps + " vòng / " + bench.speedMs + " m/s chuẩn Khối " + bench.grade + ").";

          bundle.meta = {
            strongestText: strongest && strongest.count > 0 ? (strongest.sport.name + " (" + strongest.avg.toFixed(1) + "/10)") : "Chưa có dữ liệu nổi bật",
            weakestText: focusSport.name + (weakest && weakest.count > 0 ? (" (" + weakest.avg.toFixed(1) + "/10)") : " (Chưa có buổi tập)"),
            gapText: gapText,
            focusSportId: focusSport.id,
            focusSportName: focusSport.name,
            targetMin: targetMin,
            planText: planText,
            editedTargetMin: targetMin,
            editedPlanText: planText
          };
          goalBundle = bundle;
          goalDecision = null;
          renderProgAiBox();
          window.SportApp.toast("AI đã phân tích toàn diện 7 môn & so chuẩn Khối " + bench.grade + ".");
        });
      });
    }

    if (filterEl) filterEl.addEventListener("change", renderHistoryTable);

    const btnToggleReport = document.getElementById("btn-toggle-report");
    if (btnToggleReport && reportCardEl) {
      btnToggleReport.addEventListener("click", function () {
        const isHidden = reportCardEl.style.display === "none";
        if (isHidden) {
          renderFinalReportCard();
          reportCardEl.style.display = "block";
          btnToggleReport.textContent = "Ẩn báo cáo hoàn tất";
        } else {
          reportCardEl.style.display = "none";
          btnToggleReport.textContent = "Xem báo cáo hoàn tất";
        }
      });
    }

    const btnDownloadReport = document.getElementById("btn-download-report");
    if (btnDownloadReport) btnDownloadReport.addEventListener("click", downloadTextReport);

    const btnPrintReport = document.getElementById("btn-print-report");
    if (btnPrintReport) {
      btnPrintReport.addEventListener("click", function () {
        if (reportCardEl && reportCardEl.style.display === "none") {
          renderFinalReportCard();
          reportCardEl.style.display = "block";
          if (btnToggleReport) btnToggleReport.textContent = "Ẩn báo cáo hoàn tất";
        }
        window.print();
      });
    }

    window.addEventListener("resize", function () {
      const data = getUserData();
      drawProgressCanvas(canvas, sports, data.scores);
    });

    renderKpisAndBanner();
    renderHistoryTable();
  }

  function initStudentTrainingLog() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-training-log", "Sổ nhật ký tự tập luyện");
    syncStudentIdentityToScores(user);
    applyStudentArenaBranding();

    const sports = window.SportAPI.getSports();
    const sportSel = document.getElementById("log-sport");
    const filterSel = document.getElementById("log-filter-sport");
    const gradeSel = document.getElementById("log-grade-benchmark");
    const dateInput = document.getElementById("log-date");
    const durInput = document.getElementById("log-duration");
    const distInput = document.getElementById("log-distance");
    const lapsInput = document.getElementById("log-laps");
    const runSecInput = document.getElementById("log-run-seconds");
    const speedInput = document.getElementById("log-speed");
    const focusInput = document.getElementById("log-focus");
    const feelInput = document.getElementById("log-feeling");
    const notesInput = document.getElementById("log-notes");
    const listEl = document.getElementById("log-list-body");
    const benchStripEl = document.getElementById("log-benchmark-strip");
    const aiBoxEl = document.getElementById("log-ai-box");
    const llmConfigBox = document.getElementById("log-llm-config-box");
    const aiStatusTag = document.getElementById("log-ai-status-tag");

    let currentAiSource = "manual";
    let logAiBundle = null;

    sportSel.innerHTML = sports.map(function (s) {
      return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
    }).join("");
    filterSel.innerHTML = '<option value="all">Tất cả môn học</option>' + sportSel.innerHTML;
    if (dateInput) dateInput.value = window.SportAPI.todayStr();
    if (gradeSel) gradeSel.value = String(user.grade || "11");

    function recalcSpeedField() {
      if (!window.StudentAIEngine || !distInput || !speedInput) return;
      const spd = window.StudentAIEngine.computeSpeedMs(distInput.value, durInput ? durInput.value : 30, runSecInput ? runSecInput.value : 0);
      if (spd > 0) speedInput.value = spd.toFixed(2);
    }

    if (distInput) distInput.addEventListener("input", recalcSpeedField);
    if (runSecInput) runSecInput.addEventListener("input", recalcSpeedField);
    if (durInput) durInput.addEventListener("input", recalcSpeedField);

    function setLogAiTag(source) {
      currentAiSource = source;
      if (!aiStatusTag) return;
      if (source === "accepted") {
        aiStatusTag.className = "badge badge-green";
        aiStatusTag.textContent = "Đã chấp nhận đề xuất AI • Sẵn sàng lưu";
      } else if (source === "edited") {
        aiStatusTag.className = "badge badge-orange";
        aiStatusTag.textContent = "Đang sửa đề xuất AI • Chỉnh rồi bấm Lưu";
      } else if (source === "rejected") {
        aiStatusTag.className = "badge badge-gray";
        aiStatusTag.textContent = "Đã từ chối AI • Tự nhập thủ công";
      } else {
        aiStatusTag.className = "badge badge-gray";
        aiStatusTag.textContent = "Chế độ: Tự nhập";
      }
    }

    function renderLogBenchmarkStrip(myAllLogs) {
      if (!benchStripEl || !window.StudentAIEngine) return;
      const grade = gradeSel ? gradeSel.value : (user.grade || "11");
      const bench = window.StudentAIEngine.getGradeBenchmark(grade);
      const count = myAllLogs.length;
      const avgDist = count ? Math.round(myAllLogs.reduce(function (a, l) { return a + (Number(l.distanceM) || 0); }, 0) / count) : 0;
      const avgLaps = count ? Math.round((myAllLogs.reduce(function (a, l) { return a + (Number(l.laps) || 0); }, 0) / count) * 10) / 10 : 0;
      const avgDur = count ? Math.round(myAllLogs.reduce(function (a, l) { return a + (Number(l.durationMin) || 0); }, 0) / count) : 0;
      const avgSpd = count ? Math.round((myAllLogs.reduce(function (a, l) { return a + (Number(l.speedMs) || 0); }, 0) / count) * 100) / 100 : 0;

      const mk = function (label, actual, std, unit) {
        const pct = std > 0 ? Math.round((actual / std) * 100) : 0;
        const diff = Math.round((actual - std) * 100) / 100;
        const status = pct >= 105 ? "exceeded" : (pct >= 95 ? "met" : "below");
        const statusLabel = pct >= 105 ? "Vượt chuẩn" : (pct >= 95 ? "Đạt chuẩn" : "Dưới chuẩn");
        return { label: label, actual: actual, standard: std, unit: unit, ratioPct: pct, diff: diff, status: status, statusLabel: statusLabel };
      };

      benchStripEl.innerHTML = renderBenchmarkGridHtml({
        distanceM: mk("Quãng chạy TB", avgDist, bench.distanceM, "m"),
        laps: mk("Số vòng TB", avgLaps, bench.laps, "vòng"),
        durationMin: mk("Thời gian TB", avgDur, bench.durationMin, "phút"),
        speedMs: mk("Tốc độ TB", avgSpd, bench.speedMs, "m/s")
      });
    }

    function renderLogAiBox() {
      if (!aiBoxEl || !logAiBundle) return;
      const res = logAiBundle.responseJson;
      const rec = res.recommendedLog;
      const modeBadge = res.mode === "live-llm-api"
        ? '<span class="badge badge-green">API LLM: ' + window.SportApp.escapeHtml(res.provider) + '</span>'
        : '<span class="badge badge-blue">JSON giả lập JS: ' + window.SportApp.escapeHtml(res.provider) + '</span>';

      aiBoxEl.style.display = "block";
      aiBoxEl.innerHTML =
        '<div class="stu-ai-panel" style="margin-top:0;">' +
        '<div class="stu-ai-header">' +
        '<div class="stu-ai-title">Kết quả AI phân tích nhật ký vs ' + window.SportApp.escapeHtml(res.gradeStandard) + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + modeBadge + '<span class="badge badge-orange">Điểm thể lực: ' + res.fitnessScore.toFixed(1) + '/10 (Hạng ' + res.rank + ')</span></div>' +
        '</div>' +
        '<div class="stu-ai-block"><strong>Tóm tắt so sánh chuẩn khối lớp:</strong> ' + window.SportApp.escapeHtml(res.summary) + '</div>' +
        renderSwotGridHtml(res.strengths, res.weaknesses, res.adjustments) +
        '<div class="stu-ai-block">' +
        '<strong>Buổi tập điều chỉnh AI tạo sẵn (' + window.SportApp.escapeHtml(rec.sportName) + '):</strong> ' +
        window.SportApp.escapeHtml(rec.focus) +
        '<div class="text-sm text-muted mt-12">Thông số mục tiêu: <strong>' + rec.distanceM + 'm</strong> • <strong>' + rec.laps + ' vòng</strong> • <strong>' + rec.durationMin + ' phút</strong> (' + rec.runSeconds + 's chạy) • Tốc độ <strong>' + rec.speedMs + ' m/s</strong></div>' +
        '<div class="text-sm text-muted" style="margin-top:4px;">' + window.SportApp.escapeHtml(rec.notes) + '</div>' +
        '</div>' +
        renderJsonViewerHtml(logAiBundle.requestJson, res, logAiBundle.fallbackNotice) +
        '<div class="stu-ai-decisions">' +
        '<button type="button" class="stu-ai-decision-btn is-accept ' + (currentAiSource === "accepted" ? "active" : "") + '" id="btn-log-ai-accept">✓ Chấp nhận &amp; Điền form</button>' +
        '<button type="button" class="stu-ai-decision-btn is-edit ' + (currentAiSource === "edited" ? "active" : "") + '" id="btn-log-ai-edit">✎ Sửa đề xuất</button>' +
        '<button type="button" class="stu-ai-decision-btn is-reject ' + (currentAiSource === "rejected" ? "active" : "") + '" id="btn-log-ai-reject">✕ Từ chối</button>' +
        '</div>' +
        '</div>';

      function fillFormFromRec() {
        sportSel.value = rec.sportId;
        durInput.value = rec.durationMin;
        if (distInput) distInput.value = rec.distanceM;
        if (lapsInput) lapsInput.value = rec.laps;
        if (runSecInput) runSecInput.value = rec.runSeconds;
        if (speedInput) speedInput.value = Number(rec.speedMs).toFixed(2);
        focusInput.value = rec.focus;
        feelInput.value = rec.feeling;
        notesInput.value = rec.notes;
      }

      document.getElementById("btn-log-ai-accept").addEventListener("click", function () {
        fillFormFromRec();
        setLogAiTag("accepted");
        renderLogAiBox();
        window.SportApp.toast("Đã chấp nhận và điền đầy đủ thông số buổi tập AI vào form — bấm Lưu!");
      });

      document.getElementById("btn-log-ai-edit").addEventListener("click", function () {
        fillFormFromRec();
        setLogAiTag("edited");
        renderLogAiBox();
        if (distInput) distInput.focus();
        window.SportApp.toast("Bạn có thể chỉnh sửa quãng chạy, số vòng, thời gian, tốc độ trong form rồi bấm Lưu.");
      });

      document.getElementById("btn-log-ai-reject").addEventListener("click", function () {
        setLogAiTag("rejected");
        aiBoxEl.style.display = "none";
        window.SportApp.toast("Đã từ chối đề xuất AI — hãy tự nhập thông số buổi tập của bạn.", "warning");
      });
    }

    const btnLlmLog = document.getElementById("btn-open-llm-config-log");
    if (btnLlmLog && llmConfigBox) {
      btnLlmLog.addEventListener("click", function () {
        const isHidden = llmConfigBox.style.display === "none";
        if (isHidden) {
          renderLlmConfigForm(llmConfigBox, function () {
            llmConfigBox.style.display = "none";
          });
          llmConfigBox.style.display = "block";
        } else {
          llmConfigBox.style.display = "none";
        }
      });
    }

    const btnSuggest = document.getElementById("btn-log-ai-suggest");
    if (btnSuggest) {
      btnSuggest.addEventListener("click", function () {
        if (!window.StudentAIEngine) return;
        const grade = gradeSel ? gradeSel.value : (user.grade || "11");
        const myLogs = window.SportAPI.getTrainingLogs().filter(function (l) { return l.studentId === user.id; });
        const myScores = window.SportAPI.getPracticeScores().filter(function (s) { return s.studentId === user.id; });
        btnSuggest.disabled = true;
        btnSuggest.textContent = "AI đang phân tích...";

        window.StudentAIEngine.analyzeTrainingLogs({
          grade: grade,
          sports: sports,
          logs: myLogs,
          scores: myScores
        }).then(function (bundle) {
          btnSuggest.disabled = false;
          btnSuggest.textContent = "AI phân tích vs Chuẩn khối";
          logAiBundle = bundle;
          renderLogAiBox();
          window.SportApp.toast("AI đã hoàn tất phân tích nhật ký so với chuẩn Khối " + grade + "!");
        });
      });
    }

    function renderLogs() {
      const filterVal = filterSel.value;
      const rawAllLogs = window.SportAPI.getTrainingLogs().filter(function (l) { return l.studentId === user.id; });
      const myAllLogs = window.StudentAIEngine ? rawAllLogs.map(window.StudentAIEngine.enrichLogMetrics) : rawAllLogs;
      const filteredLogs = myAllLogs.filter(function (l) {
        return filterVal === "all" || l.sportId === filterVal;
      });
      const grade = gradeSel ? gradeSel.value : (user.grade || "11");
      const bench = window.StudentAIEngine ? window.StudentAIEngine.getGradeBenchmark(grade) : { weeklyMin: 90, grade: "11" };
      const savedGoal = readStudentGoal(user.id);
      const fit = computeFitnessMetrics(myAllLogs, savedGoal ? savedGoal.targetMin : bench.weeklyMin);

      const totDist = filteredLogs.reduce(function (a, l) { return a + (Number(l.distanceM) || 0); }, 0);
      const avgDist = filteredLogs.length ? Math.round(totDist / filteredLogs.length) : 0;
      const totLaps = filteredLogs.reduce(function (a, l) { return a + (Number(l.laps) || 0); }, 0);
      const avgSpd = filteredLogs.length
        ? (filteredLogs.reduce(function (a, l) { return a + (Number(l.speedMs) || 0); }, 0) / filteredLogs.length)
        : 0;
      const bestSpd = filteredLogs.length
        ? Math.max.apply(null, filteredLogs.map(function (l) { return Number(l.speedMs) || 0; }))
        : 0;

      const distEl = document.getElementById("log-total-distance");
      const distSubEl = document.getElementById("log-avg-distance-sub");
      const lapsEl = document.getElementById("log-total-laps");
      const sessSubEl = document.getElementById("log-total-sessions-sub");
      const spdEl = document.getElementById("log-avg-speed");
      const spdSubEl = document.getElementById("log-best-speed-sub");
      const fitEl = document.getElementById("log-fitness-level");
      const fitSubEl = document.getElementById("log-fitness-sub");

      if (distEl) distEl.textContent = totDist + " m";
      if (distSubEl) distSubEl.textContent = "TB " + avgDist + " m / buổi";
      if (lapsEl) lapsEl.textContent = totLaps + " vòng";
      if (sessSubEl) sessSubEl.textContent = filteredLogs.length + " buổi đã ghi";
      if (spdEl) spdEl.textContent = avgSpd.toFixed(2) + " m/s";
      if (spdSubEl) spdSubEl.textContent = (avgSpd * 3.6).toFixed(1) + " km/h • Đỉnh " + bestSpd.toFixed(2) + " m/s";
      if (fitEl) fitEl.textContent = fit.pct + "%";
      if (fitSubEl) fitSubEl.textContent = fit.totalMin + " / " + fit.targetMin + " phút (Khối " + bench.grade + ")";

      renderLogBenchmarkStrip(myAllLogs);

      if (!filteredLogs.length) {
        listEl.innerHTML = '<tr><td colspan="8" class="empty-state">Chưa có dòng nhật ký nào. Hãy ghi buổi tập có quãng chạy, số vòng, tốc độ hoặc bấm AI phân tích!</td></tr>';
        return;
      }
      listEl.innerHTML = filteredLogs.map(function (l) {
        const sp = sports.find(function (x) { return x.id === l.sportId; });
        const kmh = ((Number(l.speedMs) || 0) * 3.6).toFixed(1);
        return (
          '<tr>' +
          '<td>' + window.SportApp.escapeHtml(l.date) + '</td>' +
          '<td><strong>' + window.SportApp.escapeHtml(sp ? sp.name : l.sportId) + '</strong></td>' +
          '<td><strong>' + (Number(l.distanceM) || 0) + ' m</strong><div class="text-sm text-muted">' + (Number(l.laps) || 0) + ' vòng / hiệp</div></td>' +
          '<td><strong>' + (Number(l.durationMin) || 0) + ' phút</strong><div class="text-sm text-muted">' + (Number(l.speedMs) || 0).toFixed(2) + ' m/s (' + kmh + ' km/h)</div></td>' +
          '<td>' + window.SportApp.escapeHtml(l.focus) + '<div class="text-sm text-muted">' + window.SportApp.escapeHtml(l.notes) + '</div></td>' +
          '<td><span class="badge badge-brand">' + window.SportApp.escapeHtml(l.feeling) + '</span></td>' +
          '<td>' + getLogSourceBadgeHtml(l.aiSource) + '</td>' +
          '<td><button type="button" class="btn btn-danger btn-sm" data-del-log="' + l.id + '">Xóa</button></td>' +
          '</tr>'
        );
      }).join("");

      listEl.querySelectorAll("[data-del-log]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteTrainingLog(btn.getAttribute("data-del-log"));
          window.SportApp.toast("Đã xóa dòng nhật ký tự tập.");
          renderLogs();
        });
      });
    }

    document.getElementById("training-log-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const dVal = Number(distInput ? distInput.value : 0) || 0;
      const lVal = Number(lapsInput ? lapsInput.value : 0) || 0;
      const mVal = Number(durInput ? durInput.value : 20) || 20;
      const rsVal = Number(runSecInput ? runSecInput.value : 0) || 0;
      const sVal = Number(speedInput ? speedInput.value : 0) || (window.StudentAIEngine ? window.StudentAIEngine.computeSpeedMs(dVal, mVal, rsVal) : 0);

      window.SportAPI.addTrainingLog({
        studentId: user.id,
        sportId: sportSel.value,
        date: dateInput.value || window.SportAPI.todayStr(),
        durationMin: mVal,
        distanceM: dVal,
        laps: lVal,
        runSeconds: rsVal,
        speedMs: Math.round(sVal * 100) / 100,
        focus: focusInput.value.trim(),
        feeling: feelInput.value,
        notes: notesInput.value.trim(),
        aiSource: currentAiSource
      });
      e.target.reset();
      if (dateInput) dateInput.value = window.SportAPI.todayStr();
      if (distInput) distInput.value = "1200";
      if (lapsInput) lapsInput.value = "3";
      if (runSecInput) runSecInput.value = "320";
      if (speedInput) speedInput.value = "3.75";
      if (aiBoxEl) aiBoxEl.style.display = "none";
      setLogAiTag("manual");
      window.SportApp.toast("Đã lưu nhật ký (quãng chạy, số vòng, tốc độ) và cập nhật so sánh chuẩn Khối lớp!");
      renderLogs();
    });

    if (gradeSel) gradeSel.addEventListener("change", renderLogs);
    filterSel.addEventListener("change", renderLogs);
    renderLogs();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "student-dashboard") initStudentDashboard();
    if (page === "student-lesson") initStudentLesson();
    if (page === "student-progress") initStudentProgress();
    if (page === "student-training-log") initStudentTrainingLog();
    if (page === "profile" || page === "notifications" || page === "settings") initStudentSharedPage();
  });
})();
