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

  function initStudentDashboard() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-dashboard", "Tổng quan học tập");

    const sports = window.SportAPI.getSports();
    const scores = window.SportAPI.getPracticeScores().filter(function (s) { return s.studentId === user.id; });
    const logs = window.SportAPI.getTrainingLogs().filter(function (l) { return l.studentId === user.id; });
    const notifs = window.SportAPI.getNotifications().slice(0, 3);

    const welcomeEl = document.getElementById("stu-welcome-title");
    const metaEl = document.getElementById("stu-welcome-meta");
    if (welcomeEl) welcomeEl.textContent = "Chào " + user.name + " — Sẵn sàng bứt phá sân đấu!";
    if (metaEl) metaEl.textContent = "Khối " + (user.grade || "11") + " • Lớp " + (user.className || "11A1") + " • Chương trình GDTC THPT chuẩn 2 tiết / tuần";

    const avgPractice = scores.length
      ? (scores.reduce(function (sum, s) { return sum + (s.teacherScore != null ? Number(s.teacherScore) : Number(s.selfScore)); }, 0) / scores.length).toFixed(1)
      : "0.0";
    const gradedCount = scores.filter(function (s) { return s.status === "graded"; }).length;
    const totalMin = logs.reduce(function (sum, l) { return sum + (Number(l.durationMin) || 0); }, 0);

    document.getElementById("stu-stat-sessions").textContent = scores.length;
    document.getElementById("stu-stat-avg").textContent = avgPractice + " / 10";
    document.getElementById("stu-stat-graded").textContent = gradedCount + " bài";
    document.getElementById("stu-stat-minutes").textContent = totalMin + " phút";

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
      window.SportApp.bindTiltCards(sportGrid);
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

    const worldShell = document.getElementById("stu-world-shell");
    const worldVista = document.getElementById("stu-world-vista");
    const worldTitle = document.getElementById("stu-world-sport-title");
    const worldDesc = document.getElementById("stu-world-sport-desc");
    const sportTabs = document.getElementById("stu-sport-tabs");
    const lessonSelect = document.getElementById("stu-lesson-select");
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
    const checklistEl = document.getElementById("stu-practice-checklist");
    const liveScoreEl = document.getElementById("stu-live-score-preview");
    const resultCardEl = document.getElementById("stu-practice-result");

    const camVideo = document.getElementById("practice-camera-video");
    const simLayer = document.getElementById("practice-sim-layer");
    const overlaySvg = document.getElementById("practice-overlay-svg");
    const camStatusText = document.getElementById("camera-status-text");
    const camStatusDot = document.getElementById("camera-status-dot");
    const timerDisplay = document.getElementById("practice-timer-display");
    const repDisplay = document.getElementById("practice-rep-count");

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
        lessonTitle.textContent = "Chưa có bài kỹ thuật";
        lessonSummary.textContent = "Giáo viên có thể tạo bài hướng dẫn 3D 3 pha mới trong trang Quản lý động tác.";
        stepListEl.innerHTML = "";
        stepDetailEl.innerHTML = "";
        mistakesEl.innerHTML = "";
        checklistEl.innerHTML = "";
        return;
      }
      if (!activeLessonId || !list.some(function (l) { return l.id === activeLessonId; })) {
        activeLessonId = list[0].id;
      }
      lessonSelect.innerHTML = list.map(function (l) {
        return '<option value="' + l.id + '"' + (l.id === activeLessonId ? " selected" : "") + '>' + window.SportApp.escapeHtml(l.title) + '</option>';
      }).join("");
      loadLessonData();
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

      renderStepCards();
      renderChecklist(lesson);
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

    function renderChecklist(lesson) {
      const items = [];
      (lesson.steps || []).forEach(function (st, idx) {
        items.push({ id: "st_" + idx, label: "Thực hiện chuẩn " + st.title + " (" + (st.jointAngle || "đúng tư thế") + ")", weight: 2 });
      });
      (lesson.criteria || []).forEach(function (cr, idx) {
        items.push({ id: "cr_" + idx, label: "Đạt tiêu chí: " + cr.label, weight: cr.maxPoints || 3 });
      });

      checklistEl.innerHTML = items.map(function (it) {
        return (
          '<label class="checklist-item">' +
          '<input type="checkbox" class="practice-check" data-weight="' + it.weight + '" value="' + window.SportApp.escapeHtml(it.label) + '">' +
          '<span>' + window.SportApp.escapeHtml(it.label) + '</span>' +
          '</label>'
        );
      }).join("");

      checklistEl.querySelectorAll(".practice-check").forEach(function (cb) {
        cb.addEventListener("change", function () {
          cb.closest(".checklist-item").classList.toggle("checked", cb.checked);
          updateLiveScorePreview();
        });
      });

      resultCardEl.style.display = "none";
      updateLiveScorePreview();
    }

    function computePracticeScore() {
      const checks = Array.from(checklistEl.querySelectorAll(".practice-check"));
      let totalW = 0;
      let earnedW = 0;
      const missed = [];
      checks.forEach(function (cb) {
        const w = Number(cb.getAttribute("data-weight")) || 1;
        totalW += w;
        if (cb.checked) earnedW += w;
        else missed.push(cb.value);
      });
      const baseRatio = totalW > 0 ? earnedW / totalW : 0;
      const feelBonus = Number(document.getElementById("practice-feel-select").value) || 0;
      const durationBonus = elapsedSeconds >= 30 ? 0.5 : (elapsedSeconds >= 10 ? 0.2 : 0);
      let rawScore = baseRatio * 9.0 + feelBonus + durationBonus;
      if (checks.every(function (c) { return !c.checked; })) rawScore = 0;
      const finalScore = Math.min(10, Math.max(0, Math.round(rawScore * 10) / 10));
      return { score: finalScore, checkedCount: checks.length - missed.length, totalCount: checks.length, missed: missed };
    }

    function updateLiveScorePreview() {
      const calc = computePracticeScore();
      liveScoreEl.textContent = calc.score.toFixed(1) + " / 10";
    }

    function buildAutoFeedback(calc) {
      if (calc.score >= 8.5) {
        return "Xuất sắc! Em hoàn thành " + calc.checkedCount + "/" + calc.totalCount + " tiêu chí trong " + window.SportApp.formatDuration(elapsedSeconds) + ". Trục cơ thể và nhịp phát lực rất chuẩn phong độ thi đấu!";
      }
      if (calc.score >= 6.5) {
        const focus = calc.missed[0] ? " Cần tinh chỉnh thêm ở: " + calc.missed[0] + "." : "";
        return "Tư thế nền tảng vững (" + calc.checkedCount + "/" + calc.totalCount + " mục đạt)." + focus;
      }
      return "Hãy bật chế độ quay chậm 0.25x hoặc 0.5x trên sân khấu 3D và căn theo lưới gương HUD để hoàn thiện các pha chưa đạt.";
    }

    document.getElementById("btn-toggle-camera").addEventListener("click", function () {
      if (activeStream) {
        stopCameraStream();
        camVideo.style.display = "none";
        simLayer.style.display = "flex";
        camStatusText.textContent = "HUD Mô phỏng tư thế";
        camStatusDot.classList.remove("live");
        document.getElementById("btn-toggle-camera").textContent = "Bật Gương Camera";
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        window.SportApp.toast("Thiết bị không hỗ trợ webcam — sử dụng khung HUD mô phỏng tư thế.", "warning");
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false })
        .then(function (stream) {
          activeStream = stream;
          camVideo.srcObject = stream;
          camVideo.style.display = "block";
          simLayer.style.display = "none";
          camStatusText.textContent = "Gương Camera HUD trực tiếp";
          camStatusDot.classList.add("live");
          document.getElementById("btn-toggle-camera").textContent = "Tắt Camera";
          window.SportApp.toast("Đã bật Gương Camera HUD kèm lưới căn chỉnh tư thế.");
        })
        .catch(function () {
          camVideo.style.display = "none";
          simLayer.style.display = "flex";
          camStatusText.textContent = "HUD Mô phỏng (Không có Camera)";
          camStatusDot.classList.remove("live");
          window.SportApp.toast("Không truy cập được camera — tự động dùng khung HUD mô phỏng.", "warning");
        });
    });

    document.getElementById("btn-toggle-guide").addEventListener("click", function () {
      showGuide = !showGuide;
      overlaySvg.style.display = showGuide ? "block" : "none";
      document.getElementById("btn-toggle-guide").textContent = showGuide ? "Ẩn lưới HUD" : "Hiện lưới HUD";
    });

    document.getElementById("btn-timer-start").addEventListener("click", function () {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        document.getElementById("btn-timer-start").textContent = "Tiếp tục bấm giờ";
        return;
      }
      document.getElementById("btn-timer-start").textContent = "Tạm dừng";
      timerInterval = setInterval(function () {
        elapsedSeconds += 1;
        timerDisplay.textContent = window.SportApp.formatDuration(elapsedSeconds);
        updateLiveScorePreview();
      }, 1000);
    });

    document.getElementById("btn-timer-reset").addEventListener("click", function () {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
      elapsedSeconds = 0;
      repCount = 0;
      timerDisplay.textContent = "00:00";
      repDisplay.textContent = "0";
      document.getElementById("btn-timer-start").textContent = "Bắt đầu tập";
      updateLiveScorePreview();
    });

    document.getElementById("btn-add-rep").addEventListener("click", function () {
      repCount += 1;
      repDisplay.textContent = String(repCount);
    });

    document.getElementById("practice-feel-select").addEventListener("change", updateLiveScorePreview);

    document.getElementById("btn-finish-practice").addEventListener("click", function () {
      const lesson = getCurrentLesson();
      if (!lesson) return;
      const calc = computePracticeScore();
      if (calc.checkedCount === 0) {
        window.SportApp.toast("Hãy tích chọn ít nhất 1 bước động tác đã hoàn thành trong bảng checklist.", "warning");
        return;
      }
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        document.getElementById("btn-timer-start").textContent = "Bắt đầu tập";
      }
      const feedback = buildAutoFeedback(calc);
      const saved = window.SportAPI.addPracticeScore({
        studentId: user.id,
        studentName: user.name,
        className: user.className || "11A1",
        sportId: activeSportId,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        durationSec: elapsedSeconds || 60,
        selfScore: calc.score,
        autoFeedback: feedback,
        criteriaScores: []
      });

      resultCardEl.style.display = "block";
      resultCardEl.innerHTML =
        '<div class="score-result-card">' +
        '<div class="flex-between">' +
        '<div><div class="text-sm">Điểm buổi tập vừa lưu (' + window.SportApp.escapeHtml(saved.date) + ')</div><div class="score-big">' + saved.selfScore.toFixed(1) + ' / 10 điểm</div></div>' +
        '<span class="scenic-pill gold">Đã đồng bộ Tiến độ &amp; Giáo viên</span>' +
        '</div>' +
        '<p class="mt-12"><strong>Nhận xét kỹ thuật:</strong> ' + window.SportApp.escapeHtml(feedback) + '</p>' +
        '<div class="table-actions mt-12">' +
        '<a class="btn btn-accent btn-sm" href="student-progress.html">Xem biểu đồ tiến độ 7 môn</a>' +
        '</div>' +
        '</div>';
      window.SportApp.toast("Đã chấm điểm buổi tập (" + saved.selfScore.toFixed(1) + "/10) và lưu vào biểu đồ tiến độ!");
    });

    lessonSelect.addEventListener("change", function () {
      activeLessonId = lessonSelect.value;
      activeStepIdx = 0;
      loadLessonData();
    });

    window.addEventListener("beforeunload", stopCameraStream);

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
    const colA = styles.getPropertyValue("--brand").trim() || "#0284c7";
    const colB = styles.getPropertyValue("--accent").trim() || "#f59e0b";

    const padL = 44;
    const padR = 20;
    const padT = 26;
    const padB = 64;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.font = "12px 'Be Vietnam Pro', sans-serif";
    ctx.fillStyle = "#64748b";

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
      ctx.fillStyle = colA;
      ctx.fillRect(cx - barW - 3, padT + plotH - h1, barW, h1);
      if (selfAvg > 0) {
        ctx.fillStyle = "#0f172a";
        ctx.fillText(selfAvg.toFixed(1), cx - barW - 2, padT + plotH - h1 - 6);
      }

      const h2 = (teacherAvg / 10) * plotH;
      ctx.fillStyle = colB;
      ctx.fillRect(cx + 3, padT + plotH - h2, barW, h2);
      if (teacherAvg > 0) {
        ctx.fillStyle = "#b45309";
        ctx.fillText(teacherAvg.toFixed(1), cx + 4, padT + plotH - h2 - 6);
      }

      ctx.fillStyle = "#334155";
      ctx.textAlign = "center";
      const shortName = sp.name.length > 13 ? sp.name.slice(0, 12) + "…" : sp.name;
      ctx.fillText(shortName, cx, height - 28);
      ctx.textAlign = "left";
    });
  }

  function initStudentProgress() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-progress", "Biểu đồ tiến độ 7 môn GDTC");

    const sports = window.SportAPI.getSports();
    const scores = window.SportAPI.getPracticeScores().filter(function (s) { return s.studentId === user.id; });

    const canvas = document.getElementById("stu-progress-canvas");
    drawProgressCanvas(canvas, sports, scores);
    window.addEventListener("resize", function () {
      drawProgressCanvas(canvas, sports, scores);
    });

    const tbody = document.getElementById("stu-practice-history-body");
    if (tbody) {
      if (!scores.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Chưa có buổi tự tập luyện nào được ghi nhận.</td></tr>';
      } else {
        tbody.innerHTML = scores.map(function (sc) {
          const sp = sports.find(function (x) { return x.id === sc.sportId; });
          const statusBadge = sc.status === "graded"
            ? '<span class="badge badge-green">GV đã chấm</span>'
            : '<span class="badge badge-orange">Chờ GV duyệt</span>';
          return (
            '<tr>' +
            '<td>' + window.SportApp.escapeHtml(sc.date) + '</td>' +
            '<td><strong>' + window.SportApp.escapeHtml(sp ? sp.name : sc.sportId) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(sc.lessonTitle) + '</div></td>' +
            '<td>' + window.SportApp.formatDuration(sc.durationSec) + '</td>' +
            '<td><strong>' + Number(sc.selfScore).toFixed(1) + '</strong></td>' +
            '<td>' + (sc.teacherScore != null ? '<strong style="color:var(--brand-deep);">' + Number(sc.teacherScore).toFixed(1) + '</strong>' : '<span class="text-muted">--</span>') + '</td>' +
            '<td>' + statusBadge + '<div class="text-sm text-muted" style="margin-top:4px;">' + window.SportApp.escapeHtml(sc.teacherComment || sc.autoFeedback || "") + '</div></td>' +
            '</tr>'
          );
        }).join("");
      }
    }
  }

  function initStudentTrainingLog() {
    const user = window.SportApp.requireAuth(["student"]);
    if (!user) return;
    window.SportApp.renderShell("student-training-log", "Sổ nhật ký tự tập luyện");

    const sports = window.SportAPI.getSports();
    const sportSel = document.getElementById("log-sport");
    const filterSel = document.getElementById("log-filter-sport");
    const dateInput = document.getElementById("log-date");
    const listEl = document.getElementById("log-list-body");

    sportSel.innerHTML = sports.map(function (s) {
      return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
    }).join("");
    filterSel.innerHTML = '<option value="all">Tất cả môn học</option>' + sportSel.innerHTML;
    if (dateInput) dateInput.value = window.SportAPI.todayStr();

    function renderLogs() {
      const filterVal = filterSel.value;
      const allLogs = window.SportAPI.getTrainingLogs().filter(function (l) {
        return l.studentId === user.id && (filterVal === "all" || l.sportId === filterVal);
      });
      const totalMin = allLogs.reduce(function (a, b) { return a + (Number(b.durationMin) || 0); }, 0);
      document.getElementById("log-total-sessions").textContent = allLogs.length;
      document.getElementById("log-total-minutes").textContent = totalMin + " phút";

      if (!allLogs.length) {
        listEl.innerHTML = '<tr><td colspan="6" class="empty-state">Chưa có dòng nhật ký nào. Hãy ghi lại buổi tập hôm nay!</td></tr>';
        return;
      }
      listEl.innerHTML = allLogs.map(function (l) {
        const sp = sports.find(function (x) { return x.id === l.sportId; });
        return (
          '<tr>' +
          '<td>' + window.SportApp.escapeHtml(l.date) + '</td>' +
          '<td><strong>' + window.SportApp.escapeHtml(sp ? sp.name : l.sportId) + '</strong></td>' +
          '<td>' + l.durationMin + ' phút</td>' +
          '<td>' + window.SportApp.escapeHtml(l.focus) + '<div class="text-sm text-muted">' + window.SportApp.escapeHtml(l.notes) + '</div></td>' +
          '<td><span class="badge badge-brand">' + window.SportApp.escapeHtml(l.feeling) + '</span></td>' +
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
      window.SportAPI.addTrainingLog({
        studentId: user.id,
        sportId: sportSel.value,
        date: dateInput.value || window.SportAPI.todayStr(),
        durationMin: Number(document.getElementById("log-duration").value) || 20,
        focus: document.getElementById("log-focus").value.trim(),
        feeling: document.getElementById("log-feeling").value,
        notes: document.getElementById("log-notes").value.trim()
      });
      e.target.reset();
      dateInput.value = window.SportAPI.todayStr();
      window.SportApp.toast("Đã lưu nhật ký tự tập luyện.");
      renderLogs();
    });

    filterSel.addEventListener("change", renderLogs);
    renderLogs();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "student-dashboard") initStudentDashboard();
    if (page === "student-lesson") initStudentLesson();
    if (page === "student-progress") initStudentProgress();
    if (page === "student-training-log") initStudentTrainingLog();
  });
})();
