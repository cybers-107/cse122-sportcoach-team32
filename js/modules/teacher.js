(function () {
  "use strict";

  function initTeacherDashboard() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-dashboard", "Tổng quan giảng dạy");

    const users = window.SportAPI.getUsers();
    const students = users.filter(function (u) { return u.role === "student"; });
    const scores = window.SportAPI.getPracticeScores();
    const pending = scores.filter(function (s) { return s.status !== "graded"; });
    const plans = window.SportAPI.getLessonPlans();
    const tournaments = window.SportAPI.getTournaments();
    const sports = window.SportAPI.getSports();

    document.getElementById("tc-welcome-title").textContent = "Chào " + user.name;
    document.getElementById("tc-welcome-meta").textContent = (user.department || "Tổ Thể dục") + " • Phụ trách: " + (user.className || "Khối THPT") + " • Định mức chuẩn 2 tiết / tuần";

    document.getElementById("tc-stat-students").textContent = students.length;
    document.getElementById("tc-stat-pending").textContent = pending.length;
    document.getElementById("tc-stat-plans").textContent = plans.length;
    document.getElementById("tc-stat-tournaments").textContent = tournaments.length;

    const tbody = document.getElementById("tc-recent-submissions");
    if (tbody) {
      const top = scores.slice(0, 5);
      if (!top.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Chưa có bài tự tập nào từ học sinh.</td></tr>';
      } else {
        tbody.innerHTML = top.map(function (sc) {
          const sp = sports.find(function (x) { return x.id === sc.sportId; });
          const badge = sc.status === "graded"
            ? '<span class="badge badge-green">Đã chấm (' + Number(sc.teacherScore).toFixed(1) + ')</span>'
            : '<span class="badge badge-orange">Chờ chấm</span>';
          return (
            '<tr>' +
            '<td><strong>' + window.SportApp.escapeHtml(sc.studentName) + '</strong><div class="text-sm text-muted">Lớp ' + window.SportApp.escapeHtml(sc.className) + '</div></td>' +
            '<td>' + window.SportApp.escapeHtml(sp ? sp.name : sc.sportId) + '</td>' +
            '<td>' + window.SportApp.escapeHtml(sc.lessonTitle) + '</td>' +
            '<td><strong>' + Number(sc.selfScore).toFixed(1) + '</strong></td>' +
            '<td>' + badge + '</td>' +
            '<td><a class="btn btn-soft btn-sm" href="teacher-skill-grading.html">Chấm ngay</a></td>' +
            '</tr>'
          );
        }).join("");
      }
    }
  }

  function initTeacherLessonPlan() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-lesson-plan", "Giáo án theo tuần (2 tiết / tuần)");

    const sports = window.SportAPI.getSports();
    const sportSel = document.getElementById("lp-sport");
    const filterSport = document.getElementById("lp-filter-sport");
    const filterGrade = document.getElementById("lp-filter-grade");
    const listEl = document.getElementById("lp-list");
    const form = document.getElementById("lp-form");
    const formTitle = document.getElementById("lp-form-heading");
    const editIdInput = document.getElementById("lp-edit-id");
    const cancelBtn = document.getElementById("lp-cancel-edit");

    const sportOpts = sports.map(function (s) {
      return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
    }).join("");
    sportSel.innerHTML = sportOpts;
    filterSport.innerHTML = '<option value="all">Tất cả 7 môn</option>' + sportOpts;

    function resetForm() {
      form.reset();
      editIdInput.value = "";
      document.getElementById("lp-week").value = "Tuần 4";
      formTitle.textContent = "Soạn giáo án tuần mới (2 tiết / tuần)";
      cancelBtn.style.display = "none";
    }

    function renderPlans() {
      const fSp = filterSport.value;
      const fGr = filterGrade.value;
      const plans = window.SportAPI.getLessonPlans().filter(function (p) {
        return (fSp === "all" || p.sportId === fSp) && (fGr === "all" || String(p.grade) === fGr);
      });

      if (!plans.length) {
        listEl.innerHTML = '<div class="empty-state">Chưa có giáo án tuần nào phù hợp bộ lọc.</div>';
        return;
      }

      listEl.innerHTML = plans.map(function (p) {
        const sp = sports.find(function (x) { return x.id === p.sportId; });
        return (
          '<div class="card mb-16">' +
          '<div class="flex-between">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<span class="badge badge-brand">' + window.SportApp.escapeHtml(sp ? sp.name : p.sportId) + '</span>' +
          '<span class="badge badge-orange">Khối ' + window.SportApp.escapeHtml(p.grade) + '</span>' +
          '<span class="badge badge-blue">' + window.SportApp.escapeHtml(p.week || "Tuần học") + ' • 2 tiết / tuần</span>' +
          '</div>' +
          '<span class="text-sm text-muted">Cập nhật: ' + window.SportApp.escapeHtml(p.updatedAt) + '</span>' +
          '</div>' +
          '<h3 class="mt-12">' + window.SportApp.escapeHtml(p.title) + '</h3>' +
          '<p class="text-sm mt-12"><strong>Mục tiêu tuần học:</strong> ' + window.SportApp.escapeHtml(p.objectives) + '</p>' +
          '<div class="grid-2 mt-12">' +
          '<div class="biomech-item"><span>Tiết 1: Phân tích kỹ thuật &amp; Mô phỏng 3D</span><div class="text-sm">' + window.SportApp.escapeHtml(p.session1 || "") + '</div></div>' +
          '<div class="biomech-item"><span>Tiết 2: Thực hành sân bãi &amp; Chấm điểm</span><div class="text-sm">' + window.SportApp.escapeHtml(p.session2 || "") + '</div></div>' +
          '</div>' +
          '<div class="flex-between mt-16">' +
          '<span class="text-sm text-muted">Người soạn: <strong>' + window.SportApp.escapeHtml(p.teacherName || user.name) + '</strong></span>' +
          '<div class="table-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-lp="' + p.id + '">Chỉnh sửa</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-lp="' + p.id + '">Xóa giáo án</button>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join("");

      listEl.querySelectorAll("[data-edit-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.SportAPI.getLessonPlans().find(function (x) { return x.id === btn.getAttribute("data-edit-lp"); });
          if (!item) return;
          editIdInput.value = item.id;
          sportSel.value = item.sportId;
          document.getElementById("lp-grade").value = String(item.grade);
          document.getElementById("lp-week").value = item.week || "Tuần 1";
          document.getElementById("lp-title").value = item.title;
          document.getElementById("lp-objectives").value = item.objectives;
          document.getElementById("lp-session1").value = item.session1 || "";
          document.getElementById("lp-session2").value = item.session2 || "";
          formTitle.textContent = "Đang chỉnh sửa giáo án tuần (2 tiết / tuần)";
          cancelBtn.style.display = "inline-flex";
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-del-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteLessonPlan(btn.getAttribute("data-del-lp"));
          window.SportApp.toast("Đã xóa giáo án tuần.");
          renderPlans();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const payload = {
        sportId: sportSel.value,
        grade: document.getElementById("lp-grade").value,
        week: document.getElementById("lp-week").value.trim() || "Tuần 1",
        periodsPerWeek: 2,
        title: document.getElementById("lp-title").value.trim(),
        objectives: document.getElementById("lp-objectives").value.trim(),
        session1: document.getElementById("lp-session1").value.trim(),
        session2: document.getElementById("lp-session2").value.trim(),
        teacherName: user.name
      };
      const editId = editIdInput.value;
      if (editId) {
        window.SportAPI.updateLessonPlan(editId, payload);
        window.SportApp.toast("Đã cập nhật giáo án tuần (2 tiết / tuần).");
      } else {
        window.SportAPI.addLessonPlan(payload);
        window.SportApp.toast("Đã thêm giáo án tuần mới (2 tiết / tuần).");
      }
      resetForm();
      renderPlans();
    });

    cancelBtn.addEventListener("click", resetForm);
    filterSport.addEventListener("change", renderPlans);
    filterGrade.addEventListener("change", renderPlans);
    renderPlans();
  }

  function initTeacherMoveVideo() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-move-video", "Quản lý bài mô phỏng 3D (3 pha)");

    const sports = window.SportAPI.getSports();
    const presets = window.SportAPI.MOTION_PRESETS;
    const sportSel = document.getElementById("mv-sport");
    const motionSel = document.getElementById("mv-motion-key");
    const filterSel = document.getElementById("mv-filter-sport");
    const stepsWrap = document.getElementById("mv-steps-builder");
    const listEl = document.getElementById("mv-list-body");
    const form = document.getElementById("mv-form");
    const editIdInput = document.getElementById("mv-edit-id");
    const headingEl = document.getElementById("mv-form-heading");
    const cancelBtn = document.getElementById("mv-cancel-edit");

    const opts = sports.map(function (s) {
      return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
    }).join("");
    sportSel.innerHTML = opts;
    filterSel.innerHTML = '<option value="all">Tất cả 7 môn</option>' + opts;
    motionSel.innerHTML = presets.map(function (p) {
      return '<option value="' + p.key + '">' + window.SportApp.escapeHtml(p.label) + '</option>';
    }).join("");

    function createStepBlock(step, idx) {
      const s = step || { title: "Pha " + (idx + 1) + ": ", jointAngle: "", centerOfGravity: "", breathing: "", detail: "", commonMistake: "", fix: "" };
      const div = document.createElement("div");
      div.className = "card mb-16 mv-step-row";
      div.style.background = "var(--surface-alt)";
      div.innerHTML =
        '<div class="flex-between mb-16">' +
        '<strong>Pha động tác #' + (idx + 1) + '</strong>' +
        '<button type="button" class="btn btn-danger btn-sm btn-remove-step">Xóa pha</button>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Tên pha</label><input type="text" class="form-control st-title" required value="' + window.SportApp.escapeHtml(s.title) + '"></div>' +
        '<div class="form-group"><label class="form-label">Góc độ khớp</label><input type="text" class="form-control st-angle" value="' + window.SportApp.escapeHtml(s.jointAngle) + '"></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Trọng tâm</label><input type="text" class="form-control st-cog" value="' + window.SportApp.escapeHtml(s.centerOfGravity) + '"></div>' +
        '<div class="form-group"><label class="form-label">Nhịp thở</label><input type="text" class="form-control st-breath" value="' + window.SportApp.escapeHtml(s.breathing) + '"></div>' +
        '</div>' +
        '<div class="form-group"><label class="form-label">Phụ đề phân tích kỹ thuật chạy trên 3D</label><textarea class="form-control st-detail" required>' + window.SportApp.escapeHtml(s.detail) + '</textarea></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Lỗi sai thường gặp</label><input type="text" class="form-control st-mistake" value="' + window.SportApp.escapeHtml(s.commonMistake) + '"></div>' +
        '<div class="form-group"><label class="form-label">Cách khắc phục</label><input type="text" class="form-control st-fix" value="' + window.SportApp.escapeHtml(s.fix) + '"></div>' +
        '</div>';
      div.querySelector(".btn-remove-step").addEventListener("click", function () {
        if (stepsWrap.querySelectorAll(".mv-step-row").length <= 1) {
          window.SportApp.toast("Mỗi bài hướng dẫn cần tối thiểu 1 pha động tác.", "warning");
          return;
        }
        div.remove();
      });
      return div;
    }

    function setDefaultSteps() {
      stepsWrap.innerHTML = "";
      stepsWrap.appendChild(createStepBlock({ title: "Pha 1: Tư thế chuẩn bị", jointAngle: "Gối chùng nhẹ 15°", centerOfGravity: "Phân bổ đều hai chân", breathing: "Hít thở sâu đều", detail: "", commonMistake: "", fix: "" }, 0));
      stepsWrap.appendChild(createStepBlock({ title: "Pha 2: Phát lực & Tiếp xúc", jointAngle: "Khuỷu tay/Gối đúng trục", centerOfGravity: "Chuyển trọng tâm về trước", breathing: "Thở ra dứt khoát lúc tiếp xúc", detail: "", commonMistake: "", fix: "" }, 1));
      stepsWrap.appendChild(createStepBlock({ title: "Pha 3: Kết thúc & Thu hồi", jointAngle: "Theo đà gọn gàng", centerOfGravity: "Về trung tâm giữ thăng bằng", breathing: "Hít nhẹ ổn định nhịp", detail: "", commonMistake: "", fix: "" }, 2));
    }

    document.getElementById("btn-add-step-row").addEventListener("click", function () {
      const count = stepsWrap.querySelectorAll(".mv-step-row").length;
      stepsWrap.appendChild(createStepBlock(null, count));
    });

    function resetForm() {
      form.reset();
      editIdInput.value = "";
      headingEl.textContent = "Tạo bài mô phỏng 3D (3 pha) mới";
      cancelBtn.style.display = "none";
      setDefaultSteps();
    }

    function renderLessonTable() {
      const f = filterSel.value;
      const lessons = window.SportAPI.getLessons().filter(function (l) {
        return f === "all" || l.sportId === f;
      });
      if (!lessons.length) {
        listEl.innerHTML = '<tr><td colspan="5" class="empty-state">Chưa có bài động tác nào.</td></tr>';
        return;
      }
      listEl.innerHTML = lessons.map(function (l) {
        const sp = sports.find(function (x) { return x.id === l.sportId; });
        const preset = presets.find(function (p) { return p.key === l.motionKey; });
        return (
          '<tr>' +
          '<td><span class="badge badge-brand">' + window.SportApp.escapeHtml(sp ? sp.name : l.sportId) + '</span></td>' +
          '<td><strong>' + window.SportApp.escapeHtml(l.title) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(preset ? preset.label : l.motionKey) + '</div></td>' +
          '<td>' + window.SportApp.escapeHtml(l.level || "Cơ bản") + '</td>' +
          '<td>' + (l.steps ? l.steps.length : 0) + ' pha</td>' +
          '<td><div class="table-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-mv="' + l.id + '">Sửa</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-mv="' + l.id + '">Xóa</button>' +
          '</div></td>' +
          '</tr>'
        );
      }).join("");

      listEl.querySelectorAll("[data-edit-mv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.SportAPI.getLessons().find(function (x) { return x.id === btn.getAttribute("data-edit-mv"); });
          if (!item) return;
          editIdInput.value = item.id;
          sportSel.value = item.sportId;
          motionSel.value = item.motionKey || presets[0].key;
          document.getElementById("mv-title").value = item.title;
          document.getElementById("mv-level").value = item.level || "Cơ bản";
          document.getElementById("mv-duration").value = item.duration || "Tiết 1 & Tiết 2 (2 tiết / tuần)";
          document.getElementById("mv-summary").value = item.summary || "";
          stepsWrap.innerHTML = "";
          (item.steps || []).forEach(function (st, idx) {
            stepsWrap.appendChild(createStepBlock(st, idx));
          });
          headingEl.textContent = "Đang chỉnh sửa bài hướng dẫn 3D";
          cancelBtn.style.display = "inline-flex";
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-del-mv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteLesson(btn.getAttribute("data-del-mv"));
          window.SportApp.toast("Đã xóa bài hướng dẫn 3D.");
          renderLessonTable();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const rows = Array.from(stepsWrap.querySelectorAll(".mv-step-row"));
      const steps = rows.map(function (r) {
        return {
          title: r.querySelector(".st-title").value.trim(),
          jointAngle: r.querySelector(".st-angle").value.trim() || "Đúng góc độ kỹ thuật",
          centerOfGravity: r.querySelector(".st-cog").value.trim() || "Giữ trọng tâm vững",
          breathing: r.querySelector(".st-breath").value.trim() || "Nhịp thở đều",
          detail: r.querySelector(".st-detail").value.trim(),
          commonMistake: r.querySelector(".st-mistake").value.trim() || "Thực hiện vội vàng thiếu kiểm soát",
          fix: r.querySelector(".st-fix").value.trim() || "Tập chậm theo chế độ 0.25x – 0.5x trên sân khấu 3D"
        };
      });
      const mistakes = steps.map(function (st) {
        return { mistake: st.commonMistake, fix: st.fix };
      });
      const payload = {
        sportId: sportSel.value,
        motionKey: motionSel.value,
        title: document.getElementById("mv-title").value.trim(),
        level: document.getElementById("mv-level").value,
        duration: document.getElementById("mv-duration").value.trim() || "Tiết 1 & Tiết 2 (2 tiết / tuần)",
        summary: document.getElementById("mv-summary").value.trim(),
        steps: steps,
        mistakes: mistakes,
        criteria: [
          { label: "Tư thế chuẩn bị và phân bổ trọng tâm", maxPoints: 3 },
          { label: "Thực hiện chính xác pha phát lực / tiếp xúc", maxPoints: 4 },
          { label: "Hoàn thiện pha kết thúc và thu hồi", maxPoints: 3 }
        ]
      };

      const editId = editIdInput.value;
      if (editId) {
        window.SportAPI.updateLesson(editId, payload);
        window.SportApp.toast("Đã cập nhật bài hướng dẫn 3D và đồng bộ sang trang Học sinh.");
      } else {
        window.SportAPI.addLesson(payload);
        window.SportApp.toast("Đã thêm bài mô phỏng 3D mới vào hệ thống cho Học sinh.");
      }
      resetForm();
      renderLessonTable();
    });

    cancelBtn.addEventListener("click", resetForm);
    filterSel.addEventListener("change", renderLessonTable);
    setDefaultSteps();
    renderLessonTable();
  }

  function initTeacherSkillGrading() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-skill-grading", "Chấm điểm thực hành học sinh");

    const sports = window.SportAPI.getSports();
    const filterSport = document.getElementById("gr-filter-sport");
    const filterStatus = document.getElementById("gr-filter-status");
    const tbody = document.getElementById("gr-table-body");
    const gradePanel = document.getElementById("gr-active-panel");
    const gradeTitle = document.getElementById("gr-active-title");
    const criteriaWrap = document.getElementById("gr-criteria-inputs");
    const commentInput = document.getElementById("gr-teacher-comment");
    const totalDisplay = document.getElementById("gr-total-score");

    let activeRecordId = null;

    filterSport.innerHTML = '<option value="all">Tất cả 7 môn</option>' + sports.map(function (s) {
      return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
    }).join("");

    function calcCriteriaSum() {
      let sum = 0;
      criteriaWrap.querySelectorAll(".gr-crit-input").forEach(function (inp) {
        sum += Number(inp.value) || 0;
      });
      const clamped = Math.min(10, Math.max(0, Math.round(sum * 10) / 10));
      totalDisplay.textContent = clamped.toFixed(1) + " / 10";
      return clamped;
    }

    function openGradingPanel(record) {
      activeRecordId = record.id;
      const lesson = window.SportAPI.getLessons().find(function (l) { return l.id === record.lessonId; });
      const criteria = (lesson && lesson.criteria && lesson.criteria.length)
        ? lesson.criteria
        : [
            { label: "Tư thế chuẩn bị", maxPoints: 3 },
            { label: "Kỹ thuật động tác chính", maxPoints: 4 },
            { label: "Thu hồi & hiệu quả", maxPoints: 3 }
          ];

      gradeTitle.textContent = record.studentName + " (Lớp " + record.className + ") — " + record.lessonTitle;
      criteriaWrap.innerHTML = criteria.map(function (cr, idx) {
        const existingVal = record.criteriaScores && record.criteriaScores[idx] != null
          ? record.criteriaScores[idx]
          : Math.min(cr.maxPoints, Math.round((record.selfScore / 10) * cr.maxPoints * 10) / 10);
        return (
          '<div class="form-group">' +
          '<label class="form-label">' + window.SportApp.escapeHtml(cr.label) + ' (tối đa ' + cr.maxPoints + ' điểm)</label>' +
          '<input type="number" class="form-control gr-crit-input" min="0" max="' + cr.maxPoints + '" step="0.1" value="' + existingVal + '">' +
          '</div>'
        );
      }).join("");

      commentInput.value = record.teacherComment || "";
      criteriaWrap.querySelectorAll(".gr-crit-input").forEach(function (inp) {
        inp.addEventListener("input", calcCriteriaSum);
      });
      calcCriteriaSum();
      gradePanel.style.display = "block";
      gradePanel.scrollIntoView({ behavior: "smooth" });
    }

    function renderTable() {
      const fSp = filterSport.value;
      const fSt = filterStatus.value;
      const scores = window.SportAPI.getPracticeScores().filter(function (s) {
        const matchSp = fSp === "all" || s.sportId === fSp;
        const matchSt = fSt === "all" || (fSt === "graded" ? s.status === "graded" : s.status !== "graded");
        return matchSp && matchSt;
      });

      if (!scores.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Không có bài tập nào khớp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = scores.map(function (sc) {
        const sp = sports.find(function (x) { return x.id === sc.sportId; });
        const badge = sc.status === "graded"
          ? '<span class="badge badge-green">Đã chấm</span>'
          : '<span class="badge badge-orange">Chờ chấm</span>';
        return (
          '<tr>' +
          '<td>' + window.SportApp.escapeHtml(sc.date) + '</td>' +
          '<td><strong>' + window.SportApp.escapeHtml(sc.studentName) + '</strong><div class="text-sm text-muted">Lớp ' + window.SportApp.escapeHtml(sc.className) + '</div></td>' +
          '<td>' + window.SportApp.escapeHtml(sp ? sp.name : sc.sportId) + '</td>' +
          '<td>' + window.SportApp.escapeHtml(sc.lessonTitle) + '<div class="text-sm text-muted">' + window.SportApp.formatDuration(sc.durationSec) + '</div></td>' +
          '<td><strong>' + Number(sc.selfScore).toFixed(1) + '</strong></td>' +
          '<td>' + (sc.teacherScore != null ? '<strong style="color:var(--brand-deep);">' + Number(sc.teacherScore).toFixed(1) + '</strong>' : '--') + '<div>' + badge + '</div></td>' +
          '<td><button type="button" class="btn btn-primary btn-sm" data-grade-id="' + sc.id + '">' + (sc.status === "graded" ? "Sửa điểm" : "Chấm điểm") + '</button></td>' +
          '</tr>'
        );
      }).join("");

      tbody.querySelectorAll("[data-grade-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const rec = window.SportAPI.getPracticeScores().find(function (r) { return r.id === btn.getAttribute("data-grade-id"); });
          if (rec) openGradingPanel(rec);
        });
      });
    }

    document.getElementById("gr-grade-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!activeRecordId) return;
      const parts = Array.from(criteriaWrap.querySelectorAll(".gr-crit-input")).map(function (i) { return Number(i.value) || 0; });
      const total = calcCriteriaSum();
      window.SportAPI.updatePracticeScore(activeRecordId, {
        criteriaScores: parts,
        teacherScore: total,
        teacherComment: commentInput.value.trim(),
        status: "graded"
      });
      gradePanel.style.display = "none";
      activeRecordId = null;
      window.SportApp.toast("Đã lưu điểm thực hành (" + total.toFixed(1) + "/10) và đồng bộ sang biểu đồ Học sinh.");
      renderTable();
    });

    document.getElementById("gr-close-panel").addEventListener("click", function () {
      gradePanel.style.display = "none";
      activeRecordId = null;
    });

    filterSport.addEventListener("change", renderTable);
    filterStatus.addEventListener("change", renderTable);
    renderTable();
  }

  function initTeacherTournament() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-tournament", "Quản lý giải đấu thể thao trường");

    const sports = window.SportAPI.getSports();
    const sportSel = document.getElementById("tn-sport");
    const listBody = document.getElementById("tn-table-body");
    const form = document.getElementById("tn-form");
    const editIdEl = document.getElementById("tn-edit-id");

    sportSel.innerHTML = sports.map(function (s) {
      return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
    }).join("");

    function renderList() {
      const items = window.SportAPI.getTournaments();
      if (!items.length) {
        listBody.innerHTML = '<tr><td colspan="6" class="empty-state">Chưa có lịch thi đấu giải thể thao trường.</td></tr>';
        return;
      }
      listBody.innerHTML = items.map(function (t) {
        const sp = sports.find(function (x) { return x.id === t.sportId; });
        const statusCls = t.status === "Đã hoàn thành" ? "badge-green" : (t.status === "Sắp diễn ra" ? "badge-orange" : "badge-blue");
        return (
          '<tr>' +
          '<td><strong>' + window.SportApp.escapeHtml(t.name) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(t.teams) + '</div></td>' +
          '<td>' + window.SportApp.escapeHtml(sp ? sp.name : t.sportId) + '</td>' +
          '<td>' + window.SportApp.escapeHtml(t.date) + ' • ' + window.SportApp.escapeHtml(t.time) + '</td>' +
          '<td>' + window.SportApp.escapeHtml(t.venue) + '</td>' +
          '<td><span class="badge ' + statusCls + '">' + window.SportApp.escapeHtml(t.status) + '</span><div class="text-sm text-muted">' + window.SportApp.escapeHtml(t.result || "") + '</div></td>' +
          '<td><div class="table-actions">' +
          '<button type="button" class="btn btn-soft btn-sm" data-announce-tn="' + t.id + '">Đăng thông báo</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-tn="' + t.id + '">Sửa</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-tn="' + t.id + '">Xóa</button>' +
          '</div></td>' +
          '</tr>'
        );
      }).join("");

      listBody.querySelectorAll("[data-announce-tn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const t = window.SportAPI.getTournaments().find(function (x) { return x.id === btn.getAttribute("data-announce-tn"); });
          if (!t) return;
          window.SportAPI.addNotification({
            title: "Lịch thi đấu: " + t.name,
            category: "Giải đấu",
            message: "Thời gian: " + t.time + " ngày " + t.date + " tại " + t.venue + ". Đối tượng: " + t.teams + ".",
            author: user.name
          });
          window.SportApp.toast("Đã phát thông báo lịch thi đấu sang trang Thông báo!");
          window.SportApp.renderShell("teacher-tournament", "Quản lý giải đấu thể thao trường");
        });
      });

      listBody.querySelectorAll("[data-edit-tn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const t = window.SportAPI.getTournaments().find(function (x) { return x.id === btn.getAttribute("data-edit-tn"); });
          if (!t) return;
          editIdEl.value = t.id;
          document.getElementById("tn-name").value = t.name;
          sportSel.value = t.sportId;
          document.getElementById("tn-date").value = t.date;
          document.getElementById("tn-time").value = t.time;
          document.getElementById("tn-venue").value = t.venue;
          document.getElementById("tn-teams").value = t.teams;
          document.getElementById("tn-status").value = t.status;
          document.getElementById("tn-result").value = t.result || "";
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      listBody.querySelectorAll("[data-del-tn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteTournament(btn.getAttribute("data-del-tn"));
          window.SportApp.toast("Đã xóa giải đấu.");
          renderList();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const payload = {
        name: document.getElementById("tn-name").value.trim(),
        sportId: sportSel.value,
        date: document.getElementById("tn-date").value,
        time: document.getElementById("tn-time").value,
        venue: document.getElementById("tn-venue").value.trim(),
        teams: document.getElementById("tn-teams").value.trim(),
        status: document.getElementById("tn-status").value,
        result: document.getElementById("tn-result").value.trim() || "Chưa thi đấu"
      };
      if (editIdEl.value) {
        window.SportAPI.updateTournament(editIdEl.value, payload);
        window.SportApp.toast("Đã cập nhật lịch giải đấu.");
      } else {
        window.SportAPI.addTournament(payload);
        window.SportApp.toast("Đã thêm lịch giải đấu mới.");
      }
      editIdEl.value = "";
      form.reset();
      renderList();
    });

    renderList();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "teacher-dashboard") initTeacherDashboard();
    if (page === "teacher-lesson-plan") initTeacherLessonPlan();
    if (page === "teacher-move-video") initTeacherMoveVideo();
    if (page === "teacher-skill-grading") initTeacherSkillGrading();
    if (page === "teacher-tournament") initTeacherTournament();
  });
})();
