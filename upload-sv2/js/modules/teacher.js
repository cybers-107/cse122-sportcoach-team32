(function () {
  "use strict";

  const API = window.SportCoachAPI;
  const SC = window.SportCoach;

  if (!API || !SC) {
    return;
  }

  const STATUS_META = {
    active: { label: "Đang hoạt động", badge: "badge-success" },
    pending: { label: "Đang chờ", badge: "badge-pending" },
    completed: { label: "Hoàn thành", badge: "badge-completed" },
    archived: { label: "Lưu trữ", badge: "badge-archived" },
    cancelled: { label: "Đã hủy", badge: "badge-rejected" },
    disabled: { label: "Vô hiệu hóa", badge: "badge-disabled" }
  };

  function renderStatusBadge(status, customLabel) {
    const meta = STATUS_META[status] || { label: status || "Khác", badge: "badge-info" };
    return '<span class="badge ' + meta.badge + '">' + SC.escapeHtml(customLabel || meta.label) + "</span>";
  }

  function openModal(backdropId) {
    const el = document.getElementById(backdropId);
    if (el) {
      el.classList.add("is-open");
      el.setAttribute("aria-hidden", "false");
    }
  }

  function closeModal(backdropId) {
    const el = document.getElementById(backdropId);
    if (el) {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
    }
  }

  function setFieldError(inputId, hasError) {
    const input = document.getElementById(inputId);
    if (!input) {
      return;
    }
    const group = input.closest(".form-group");
    if (group) {
      if (hasError) {
        group.classList.add("has-error");
      } else {
        group.classList.remove("has-error");
      }
    }
  }

  function populateSportSelect(selectId, sports, includeAll) {
    const select = document.getElementById(selectId);
    if (!select) {
      return;
    }
    const currentVal = select.value;
    let html = includeAll ? '<option value="all">Tất cả 7 môn</option>' : "";
    html += sports.map(function (sport) {
      return '<option value="' + SC.escapeHtml(sport.id) + '">' + SC.escapeHtml(sport.name) + "</option>";
    }).join("");
    select.innerHTML = html;
    if (currentVal) {
      select.value = currentVal;
    }
  }

  function getCourtSvgMarkup(courtType) {
    if (courtType === "badminton") {
      return (
        '<svg viewBox="0 0 600 300" width="100%" height="260" role="img" aria-label="Sơ đồ sân cầu lông">' +
          '<rect x="10" y="10" width="580" height="280" rx="8" fill="#065f46" stroke="#ffffff" stroke-width="3"></rect>' +
          '<rect x="35" y="30" width="530" height="240" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
          '<line x1="35" y1="55" x2="565" y2="55" stroke="#ffffff" stroke-width="1.5"></line>' +
          '<line x1="35" y1="245" x2="565" y2="245" stroke="#ffffff" stroke-width="1.5"></line>' +
          '<line x1="300" y1="25" x2="300" y2="275" stroke="#f97316" stroke-width="4" stroke-dasharray="6 4"></line>' +
          '<line x1="215" y1="30" x2="215" y2="270" stroke="#ffffff" stroke-width="2"></line>' +
          '<line x1="385" y1="30" x2="385" y2="270" stroke="#ffffff" stroke-width="2"></line>' +
          '<line x1="35" y1="150" x2="215" y2="150" stroke="#ffffff" stroke-width="2"></line>' +
          '<line x1="385" y1="150" x2="565" y2="150" stroke="#ffffff" stroke-width="2"></line>' +
        "</svg>"
      );
    }
    if (courtType === "football") {
      return (
        '<svg viewBox="0 0 600 300" width="100%" height="260" role="img" aria-label="Sơ đồ sân bóng đá">' +
          '<rect x="10" y="10" width="580" height="280" rx="8" fill="#15803d" stroke="#ffffff" stroke-width="3"></rect>' +
          '<line x1="300" y1="10" x2="300" y2="290" stroke="#ffffff" stroke-width="2"></line>' +
          '<circle cx="300" cy="150" r="46" fill="none" stroke="#ffffff" stroke-width="2"></circle>' +
          '<circle cx="300" cy="150" r="4" fill="#ffffff"></circle>' +
          '<rect x="10" y="75" width="90" height="150" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
          '<rect x="500" y="75" width="90" height="150" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
          '<rect x="10" y="110" width="35" height="80" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
          '<rect x="555" y="110" width="35" height="80" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
        "</svg>"
      );
    }
    if (courtType === "volleyball") {
      return (
        '<svg viewBox="0 0 600 300" width="100%" height="260" role="img" aria-label="Sơ đồ sân bóng chuyền">' +
          '<rect x="10" y="10" width="580" height="280" rx="8" fill="#ea580c" stroke="#ffffff" stroke-width="3"></rect>' +
          '<rect x="40" y="30" width="520" height="240" fill="#fb923c" stroke="#ffffff" stroke-width="2.5"></rect>' +
          '<line x1="300" y1="20" x2="300" y2="280" stroke="#0f172a" stroke-width="4"></line>' +
          '<line x1="210" y1="30" x2="210" y2="270" stroke="#ffffff" stroke-width="2" stroke-dasharray="5 4"></line>' +
          '<line x1="390" y1="30" x2="390" y2="270" stroke="#ffffff" stroke-width="2" stroke-dasharray="5 4"></line>' +
        "</svg>"
      );
    }
    return (
      '<svg viewBox="0 0 600 300" width="100%" height="260" role="img" aria-label="Sơ đồ đường chạy điền kinh">' +
        '<rect x="10" y="10" width="580" height="280" rx="12" fill="#b91c1c" stroke="#ffffff" stroke-width="3"></rect>' +
        '<rect x="35" y="35" width="530" height="230" rx="90" fill="#15803d" stroke="#ffffff" stroke-width="2"></rect>' +
        '<line x1="35" y1="80" x2="565" y2="80" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"></line>' +
        '<line x1="35" y1="115" x2="565" y2="115" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"></line>' +
        '<line x1="35" y1="150" x2="565" y2="150" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"></line>' +
        '<line x1="100" y1="35" x2="100" y2="180" stroke="#ffffff" stroke-width="3"></line>' +
        '<line x1="490" y1="35" x2="490" y2="180" stroke="#facc15" stroke-width="3" stroke-dasharray="6 4"></line>' +
      "</svg>"
    );
  }

  function renderInteractiveCourt(container, courtType, markers, options) {
    if (!container) {
      return;
    }
    const opts = options || {};
    const list = Array.isArray(markers) ? markers : [];
    const hotspotsHtml = list.map(function (m, index) {
      const left = Math.max(4, Math.min(96, Number(m.x) || 50));
      const top = Math.max(6, Math.min(94, Number(m.y) || 50));
      return (
        '<button type="button" class="svg-hotspot" ' +
          'style="position:absolute;left:' + left + '%;top:' + top + '%;transform:translate(-50%,-50%);' +
          'width:28px;height:28px;border-radius:9999px;border:2px solid #ffffff;background:#f97316;color:#ffffff;' +
          'font-weight:700;font-size:12px;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);" ' +
          'data-tooltip-title="' + SC.escapeHtml(m.label || ("Điểm " + (index + 1))) + '" ' +
          'data-tooltip="' + SC.escapeHtml(m.note || "Vị trí tập luyện") + '">' +
          (index + 1) +
        "</button>"
      );
    }).join("");

    container.innerHTML =
      '<div class="svg-diagram-wrapper" style="position:relative;border-radius:12px;overflow:hidden;border:1px solid var(--border-color);cursor:' + (opts.editable ? "crosshair" : "default") + ';">' +
        getCourtSvgMarkup(courtType) +
        hotspotsHtml +
        '<div class="svg-tooltip" role="tooltip"></div>' +
      "</div>";

    const wrapper = container.querySelector(".svg-diagram-wrapper");
    const tooltip = container.querySelector(".svg-tooltip");

    if (wrapper && tooltip) {
      wrapper.querySelectorAll(".svg-hotspot").forEach(function (spot) {
        function show() {
          const title = spot.getAttribute("data-tooltip-title") || "";
          const desc = spot.getAttribute("data-tooltip") || "";
          tooltip.innerHTML =
            (title ? '<span class="svg-tooltip-title">' + SC.escapeHtml(title) + "</span>" : "") +
            SC.escapeHtml(desc);
          const wRect = wrapper.getBoundingClientRect();
          const sRect = spot.getBoundingClientRect();
          tooltip.style.left = (sRect.left - wRect.left + sRect.width / 2) + "px";
          tooltip.style.top = (sRect.top - wRect.top) + "px";
          tooltip.classList.add("is-visible");
        }
        function hide() {
          tooltip.classList.remove("is-visible");
        }
        spot.addEventListener("mouseenter", show);
        spot.addEventListener("focus", show);
        spot.addEventListener("mouseleave", hide);
        spot.addEventListener("blur", hide);
      });

      if (opts.editable && typeof opts.onAddMarker === "function") {
        wrapper.addEventListener("click", function (event) {
          if (event.target.closest(".svg-hotspot")) {
            return;
          }
          const rect = wrapper.getBoundingClientRect();
          const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
          const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
          opts.onAddMarker({ x: x, y: y });
        });
      }
    }
  }

  function initNotificationsPage() {
    const summaryEl = document.getElementById("notifSummaryGrid");
    const listEl = document.getElementById("notificationsContainer");
    const searchInput = document.getElementById("notifSearchInput");
    const statusFilter = document.getElementById("notifStatusFilter");
    const categoryFilter = document.getElementById("notifCategoryFilter");
    const markAllBtn = document.getElementById("markAllReadBtn");
    const simErrorBtn = document.getElementById("notifSimulateErrorBtn");

    let simulateError = false;

    function getCategoryLabel(cat) {
      const map = {
        grading: "Chấm điểm",
        lesson: "Giáo án",
        tournament: "Giải đấu",
        system: "Hệ thống"
      };
      return map[cat] || "Thông báo";
    }

    function render() {
      if (simulateError) {
        SC.renderErrorState(listEl, {
          title: "Không thể tải danh sách thông báo",
          description: "Kết nối tạm thời bị gián đoạn. Vui lòng thử tải lại.",
          onRetry: function () {
            simulateError = false;
            render();
          }
        });
        return;
      }

      const all = API.getNotifications();
      const unreadCount = all.filter(function (n) { return !n.read; }).length;
      const readCount = all.length - unreadCount;

      if (summaryEl) {
        summaryEl.innerHTML =
          '<article class="card stat-card"><div class="stat-label">Tổng thông báo</div><div class="stat-value">' + all.length + '</div><div class="stat-meta">Cập nhật theo thời gian thực</div></article>' +
          '<article class="card stat-card stat-accent"><div class="stat-label">Chưa đọc</div><div class="stat-value">' + unreadCount + '</div><div class="stat-meta">Cần giáo viên xem xét</div></article>' +
          '<article class="card stat-card stat-completed"><div class="stat-label">Đã đọc</div><div class="stat-value">' + readCount + '</div><div class="stat-meta">Đã xử lý thông tin</div></article>';
      }

      const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const statusVal = statusFilter ? statusFilter.value : "all";
      const catVal = categoryFilter ? categoryFilter.value : "all";

      const filtered = all.filter(function (item) {
        const matchSearch = !keyword ||
          item.title.toLowerCase().includes(keyword) ||
          item.message.toLowerCase().includes(keyword);
        const matchStatus = statusVal === "all" ||
          (statusVal === "unread" && !item.read) ||
          (statusVal === "read" && item.read);
        const matchCat = catVal === "all" || item.category === catVal;
        return matchSearch && matchStatus && matchCat;
      });

      if (filtered.length === 0) {
        SC.renderEmptyState(listEl, {
          title: "Không có thông báo phù hợp",
          description: "Thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.",
          actionText: "Đặt lại bộ lọc",
          onAction: function () {
            if (searchInput) searchInput.value = "";
            if (statusFilter) statusFilter.value = "all";
            if (categoryFilter) categoryFilter.value = "all";
            render();
          }
        });
        return;
      }

      listEl.innerHTML =
        '<div class="activity-list">' +
          filtered.map(function (item) {
            const dotClass = item.read ? "" : " dot-accent";
            const badgeHtml = item.read
              ? '<span class="badge badge-archived">Đã đọc</span>'
              : '<span class="badge badge-pending">Chưa đọc</span>';
            const toggleLabel = item.read ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc";
            return (
              '<div class="activity-item">' +
                '<span class="activity-dot' + dotClass + '" aria-hidden="true"></span>' +
                '<div class="activity-content" style="flex:1;">' +
                  '<div class="flex-between flex-wrap" style="gap:0.5rem;">' +
                    '<div class="activity-title">' + SC.escapeHtml(item.title) + "</div>" +
                    '<div class="flex-wrap" style="display:flex;gap:0.4rem;align-items:center;">' +
                      '<span class="badge badge-info">' + SC.escapeHtml(getCategoryLabel(item.category)) + "</span>" +
                      badgeHtml +
                    "</div>" +
                  "</div>" +
                  '<p class="activity-desc">' + SC.escapeHtml(item.message) + "</p>" +
                  '<div class="flex-between flex-wrap" style="margin-top:0.5rem;gap:0.5rem;">' +
                    '<span class="activity-time">' + SC.escapeHtml(SC.formatDateTime(item.createdAt)) + "</span>" +
                    '<div style="display:flex;gap:0.5rem;">' +
                      (item.targetUrl ? '<a href="' + SC.escapeHtml(item.targetUrl) + '" class="btn btn-outline btn-sm">Mở trang liên quan</a>' : "") +
                      '<button type="button" class="btn btn-secondary btn-sm" data-toggle-notif="' + SC.escapeHtml(item.id) + '" data-next-read="' + (item.read ? "false" : "true") + '">' + toggleLabel + "</button>" +
                    "</div>" +
                  "</div>" +
                "</div>" +
              "</div>"
            );
          }).join("") +
        "</div>";

      listEl.querySelectorAll("[data-toggle-notif]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-toggle-notif");
          const nextRead = btn.getAttribute("data-next-read") === "true";
          API.markNotificationRead(id, nextRead);
          SC.showToast(nextRead ? "Đã đánh dấu thông báo là đã đọc." : "Đã chuyển thông báo sang chưa đọc.", "success");
          render();
        });
      });
    }

    if (searchInput) searchInput.addEventListener("input", render);
    if (statusFilter) statusFilter.addEventListener("change", render);
    if (categoryFilter) categoryFilter.addEventListener("change", render);
    if (markAllBtn) {
      markAllBtn.addEventListener("click", function () {
        API.markAllNotificationsRead();
        SC.showToast("Đã đánh dấu tất cả thông báo là đã đọc.", "success");
        render();
      });
    }
    if (simErrorBtn) {
      simErrorBtn.addEventListener("click", function () {
        simulateError = true;
        render();
      });
    }

    SC.renderLoadingState(listEl, "Đang tải thông báo hệ thống...");
    window.setTimeout(render, 200);
  }

  function initTeacherDashboard() {
    const statsGrid = document.getElementById("teacherStatsGrid");
    const chartContainer = document.getElementById("teacherSportChartContainer");
    const logRateContainer = document.getElementById("teacherLogRateContainer");
    const pendingContainer = document.getElementById("teacherPendingGradingContainer");
    const chartMetricSelect = document.getElementById("teacherChartMetric");
    const refreshBtn = document.getElementById("teacherRefreshDashboardBtn");
    const simErrorBtn = document.getElementById("teacherSimulateErrorBtn");
    const modeBadge = document.getElementById("teacherDataModeBadge");

    let cachedData = null;

    function renderChart() {
      if (!cachedData || !chartContainer) {
        return;
      }
      const metric = chartMetricSelect ? chartMetricSelect.value : "lessons";
      const sports = cachedData.sports;
      const counts = sports.map(function (sport) {
        if (metric === "moves") {
          return cachedData.moves.filter(function (m) { return m.sportId === sport.id && m.status !== "disabled"; }).length;
        }
        return cachedData.lessonPlans.filter(function (lp) { return lp.sportId === sport.id && lp.status === "active"; }).length;
      });
      const maxVal = Math.max.apply(null, counts.concat([1]));

      chartContainer.innerHTML =
        '<div class="bar-chart">' +
          sports.map(function (sport, idx) {
            const val = counts[idx];
            const pct = Math.round((val / maxVal) * 100);
            const barClass = metric === "moves" ? " bar-accent" : "";
            return (
              '<div class="bar-row">' +
                '<div class="bar-row-header">' +
                  '<span class="bar-row-label">' + SC.escapeHtml(sport.name) + "</span>" +
                  '<span class="bar-row-value">' + val + (metric === "moves" ? " video" : " giáo án") + "</span>" +
                "</div>" +
                '<div class="bar-track"><div class="bar-fill' + barClass + '" style="width:' + pct + '%;"></div></div>' +
              "</div>"
            );
          }).join("") +
        "</div>";
    }

    async function loadDashboard(forceError) {
      SC.renderLoadingState(statsGrid, "Đang tổng hợp chỉ số giảng dạy...");
      SC.renderLoadingState(chartContainer, "Đang tải biểu đồ 7 môn...");
      SC.renderLoadingState(logRateContainer, "Đang tính tỷ lệ nộp nhật ký...");
      SC.renderLoadingState(pendingContainer, "Đang tải danh sách bài chờ chấm...");

      if (forceError) {
        const retryOpt = {
          title: "Lỗi tải dữ liệu tổng quan",
          description: "Không thể kết nối máy chủ dữ liệu. Nhấn Thử lại để đồng bộ lại.",
          onRetry: function () { loadDashboard(false); }
        };
        SC.renderErrorState(chartContainer, retryOpt);
        SC.renderErrorState(pendingContainer, retryOpt);
        statsGrid.innerHTML = "";
        logRateContainer.innerHTML = "";
        return;
      }

      try {
        const results = await Promise.all([
          API.getAll("sports"),
          API.getAll("lessonPlans"),
          API.getAll("moves"),
          API.getAll("trainingLogs"),
          API.getAll("skillScores"),
          API.getAll("users")
        ]);

        const sports = results[0];
        const lessonPlans = results[1];
        const moves = results[2];
        const trainingLogs = results[3];
        const skillScores = results[4];
        const users = results[5];
        cachedData = { sports: sports, lessonPlans: lessonPlans, moves: moves, trainingLogs: trainingLogs, skillScores: skillScores, users: users };

        if (modeBadge) {
          modeBadge.textContent = API.getMode() === "api"
            ? "Nguồn dữ liệu: JSON Server (http://localhost:3000)"
            : "Nguồn dữ liệu: Bộ nhớ cục bộ (localStorage fallback)";
        }

        const activeLessons = lessonPlans.filter(function (l) { return l.status === "active"; }).length;
        const activeMoves = moves.filter(function (m) { return m.status === "active"; }).length;
        const students = users.filter(function (u) { return u.role === "student"; });
        const logRate = students.length > 0 ? Math.min(100, Math.round((trainingLogs.length / students.length) * 100)) : 0;
        const pendingScores = skillScores.filter(function (s) { return s.status === "pending"; });

        statsGrid.innerHTML =
          '<article class="card stat-card"><div class="stat-label">Giáo án đang áp dụng</div><div class="stat-value">' + activeLessons + '</div><div class="stat-meta">Tổng ' + lessonPlans.length + ' giáo án 7 môn</div></article>' +
          '<article class="card stat-card stat-accent"><div class="stat-label">Video động tác</div><div class="stat-value">' + activeMoves + '</div><div class="stat-meta">Thư viện ' + moves.length + ' kỹ thuật mẫu</div></article>' +
          '<article class="card stat-card stat-secondary"><div class="stat-label">Tỷ lệ nộp nhật ký</div><div class="stat-value">' + logRate + '%</div><div class="stat-meta">' + trainingLogs.length + '/' + students.length + ' học sinh đã nộp</div></article>' +
          '<article class="card stat-card stat-completed"><div class="stat-label">Bài chờ chấm điểm</div><div class="stat-value">' + pendingScores.length + '</div><div class="stat-meta">Thang điểm 10 theo tiêu chí</div></article>';

        renderChart();

        const grades = ["10", "11", "12"];
        logRateContainer.innerHTML =
          '<div class="grade-summary-list">' +
            grades.map(function (g) {
              const gStudents = students.filter(function (s) { return String(s.grade) === g; }).length;
              const gLogs = trainingLogs.filter(function (l) { return String(l.grade) === g; }).length;
              const pct = gStudents > 0 ? Math.min(100, Math.round((gLogs / gStudents) * 100)) : 0;
              return (
                '<div class="grade-summary-item">' +
                  "<div><strong>Khối " + g + '</strong><div class="text-sm text-muted">' + gLogs + "/" + gStudents + " nhật ký đã nộp</div></div>" +
                  '<span class="badge badge-info">' + pct + "%</span>" +
                "</div>"
              );
            }).join("") +
          "</div>";

        if (pendingScores.length === 0) {
          SC.renderEmptyState(pendingContainer, {
            title: "Không còn bài chờ chấm điểm",
            description: "Tất cả nhật ký tập luyện của học sinh đã được giáo viên hoàn thành chấm điểm."
          });
        } else {
          pendingContainer.innerHTML =
            '<div class="table-responsive"><table class="table">' +
              "<thead><tr><th>Học sinh</th><th>Lớp</th><th>Môn học</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>" +
              "<tbody>" +
                pendingScores.map(function (item) {
                  return (
                    "<tr>" +
                      "<td><strong>" + SC.escapeHtml(item.studentName) + "</strong></td>" +
                      "<td>" + SC.escapeHtml(item.className) + "</td>" +
                      "<td>" + SC.escapeHtml(item.sportName) + "</td>" +
                      "<td>" + renderStatusBadge("pending", "Đang chờ chấm") + "</td>" +
                      '<td><a href="teacher-skill-grading.html" class="btn btn-primary btn-sm">Chấm điểm</a></td>' +
                    "</tr>"
                  );
                }).join("") +
              "</tbody></table></div>";
        }
      } catch (err) {
        SC.renderErrorState(pendingContainer, {
          title: "Không thể tải dữ liệu",
          description: err.message,
          onRetry: function () { loadDashboard(false); }
        });
      }
    }

    if (chartMetricSelect) chartMetricSelect.addEventListener("change", renderChart);
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        loadDashboard(false);
        SC.showToast("Đã làm mới số liệu tổng quan.", "success");
      });
    }
    if (simErrorBtn) {
      simErrorBtn.addEventListener("click", function () {
        loadDashboard(true);
      });
    }

    loadDashboard(false);
  }

  function initLessonPlanPage() {
    const container = document.getElementById("lessonPlansContainer");
    const previewContainer = document.getElementById("lessonCourtPreviewContainer");
    const previewTitle = document.getElementById("previewCourtTitle");
    const searchInput = document.getElementById("lessonSearchInput");
    const sportFilter = document.getElementById("lessonSportFilter");
    const gradeFilter = document.getElementById("lessonGradeFilter");
    const statusFilter = document.getElementById("lessonStatusFilter");
    const openCreateBtn = document.getElementById("openCreateLessonBtn");
    const simErrorBtn = document.getElementById("lessonSimulateErrorBtn");

    const form = document.getElementById("lessonForm");
    const modalTitle = document.getElementById("lessonModalTitle");
    const closeBtn = document.getElementById("closeLessonModalBtn");
    const cancelBtn = document.getElementById("cancelLessonModalBtn");
    const courtTypeInput = document.getElementById("lessonCourtTypeInput");
    const courtEditorContainer = document.getElementById("lessonCourtEditorContainer");
    const clearMarkersBtn = document.getElementById("clearCourtMarkersBtn");
    const markerLabelInput = document.getElementById("markerLabelInput");
    const markerNoteInput = document.getElementById("markerNoteInput");
    const markerListSummary = document.getElementById("markerListSummary");
    const movesCheckboxGroup = document.getElementById("lessonMovesCheckboxGroup");

    let sports = [];
    let moves = [];
    let lessons = [];
    let editorMarkers = [];

    function renderEditorCourt() {
      const courtType = courtTypeInput ? courtTypeInput.value : "badminton";
      renderInteractiveCourt(courtEditorContainer, courtType, editorMarkers, {
        editable: true,
        onAddMarker: function (pos) {
          const label = (markerLabelInput && markerLabelInput.value.trim()) || ("Điểm " + (editorMarkers.length + 1));
          const note = (markerNoteInput && markerNoteInput.value.trim()) || "Vị trí thực hành kỹ thuật";
          editorMarkers.push({ x: pos.x, y: pos.y, label: label, note: note });
          if (markerLabelInput) markerLabelInput.value = "";
          if (markerNoteInput) markerNoteInput.value = "";
          renderEditorCourt();
        }
      });
      if (markerListSummary) {
        markerListSummary.textContent = editorMarkers.length === 0
          ? "Chưa có điểm đánh dấu nào. Nhấp vào sơ đồ sân ở trên để thêm vị trí."
          : "Đã gắn " + editorMarkers.length + " điểm vị trí: " + editorMarkers.map(function (m, i) {
              return (i + 1) + ". " + m.label;
            }).join(" | ");
      }
    }

    function renderMoveCheckboxes(selectedIds) {
      if (!movesCheckboxGroup) {
        return;
      }
      const selectedSet = new Set(selectedIds || []);
      const activeMoves = moves.filter(function (m) { return m.status !== "disabled"; });
      movesCheckboxGroup.innerHTML = activeMoves.map(function (m) {
        const checked = selectedSet.has(m.id) ? " checked" : "";
        return (
          '<label class="form-check">' +
            '<input type="checkbox" name="lessonMoves" value="' + SC.escapeHtml(m.id) + '"' + checked + ">" +
            "<span>" + SC.escapeHtml(m.title) + " (" + SC.escapeHtml(m.sportName) + ")</span>" +
          "</label>"
        );
      }).join("");
    }

    function showCourtPreview(lesson) {
      if (!previewContainer || !lesson) {
        return;
      }
      if (previewTitle) {
        previewTitle.textContent = lesson.title;
      }
      renderInteractiveCourt(previewContainer, lesson.courtType || "badminton", lesson.courtMarkers || [], { editable: false });
    }

    function renderTable() {
      const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sFilter = sportFilter ? sportFilter.value : "all";
      const gFilter = gradeFilter ? gradeFilter.value : "all";
      const stFilter = statusFilter ? statusFilter.value : "all";

      const filtered = lessons.filter(function (item) {
        const matchSearch = !keyword ||
          item.title.toLowerCase().includes(keyword) ||
          item.objectives.toLowerCase().includes(keyword);
        const matchSport = sFilter === "all" || item.sportId === sFilter;
        const matchGrade = gFilter === "all" || String(item.grade) === gFilter;
        const matchStatus = stFilter === "all" || item.status === stFilter;
        return matchSearch && matchSport && matchGrade && matchStatus;
      });

      if (filtered.length === 0) {
        SC.renderEmptyState(container, {
          title: "Không tìm thấy giáo án",
          description: "Chưa có giáo án nào khớp với bộ lọc hiện tại.",
          actionText: "Tạo giáo án mới",
          onAction: function () { openLessonModal(null); }
        });
        return;
      }

      container.innerHTML =
        '<div class="table-responsive"><table class="table">' +
          "<thead><tr><th>Giáo án</th><th>Môn học</th><th>Khối / Tuần</th><th>Video gắn kèm</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>" +
          "<tbody>" +
            filtered.map(function (item) {
              const rowClass = item.status === "archived" ? "row-archived" : (item.status === "cancelled" ? "row-disabled" : "");
              const videoCount = Array.isArray(item.moveIds) ? item.moveIds.length : 0;
              const markerCount = Array.isArray(item.courtMarkers) ? item.courtMarkers.length : 0;
              return (
                '<tr class="' + rowClass + '">' +
                  "<td><strong>" + SC.escapeHtml(item.title) + '</strong><div class="text-sm text-muted">' + SC.escapeHtml(item.objectives) + "</div></td>" +
                  "<td>" + SC.escapeHtml(item.sportName) + "</td>" +
                  "<td>Khối " + SC.escapeHtml(item.grade) + " · Tuần " + SC.escapeHtml(item.week) + "</td>" +
                  "<td>" + videoCount + " video · " + markerCount + " điểm sân</td>" +
                  "<td>" + renderStatusBadge(item.status, item.status === "active" ? "Đang áp dụng" : undefined) + "</td>" +
                  '<td><div class="table-actions">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-preview-lesson="' + SC.escapeHtml(item.id) + '">Sơ đồ</button>' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-edit-lesson="' + SC.escapeHtml(item.id) + '">Sửa</button>' +
                    (item.status === "active"
                      ? '<button type="button" class="btn btn-outline btn-sm" data-status-lesson="' + SC.escapeHtml(item.id) + '" data-next-status="archived">Lưu trữ</button>' +
                        '<button type="button" class="btn btn-danger btn-sm" data-status-lesson="' + SC.escapeHtml(item.id) + '" data-next-status="cancelled">Hủy</button>'
                      : '<button type="button" class="btn btn-success btn-sm" data-status-lesson="' + SC.escapeHtml(item.id) + '" data-next-status="active">Khôi phục</button>') +
                  "</div></td>" +
                "</tr>"
              );
            }).join("") +
          "</tbody></table></div>";

      container.querySelectorAll("[data-preview-lesson]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const found = lessons.find(function (l) { return l.id === btn.getAttribute("data-preview-lesson"); });
          showCourtPreview(found);
        });
      });

      container.querySelectorAll("[data-edit-lesson]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const found = lessons.find(function (l) { return l.id === btn.getAttribute("data-edit-lesson"); });
          openLessonModal(found);
        });
      });

      container.querySelectorAll("[data-status-lesson]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          const id = btn.getAttribute("data-status-lesson");
          const nextStatus = btn.getAttribute("data-next-status");
          await API.patch("lessonPlans", id, { status: nextStatus });
          SC.showToast("Đã cập nhật trạng thái giáo án.", "success");
          await loadData(false);
        });
      });
    }

    function openLessonModal(lesson) {
      document.getElementById("lessonIdInput").value = lesson ? lesson.id : "";
      document.getElementById("lessonTitleInput").value = lesson ? lesson.title : "";
      document.getElementById("lessonSportInput").value = lesson ? lesson.sportId : (sports[0] ? sports[0].id : "");
      document.getElementById("lessonGradeInput").value = lesson ? String(lesson.grade) : "10";
      document.getElementById("lessonWeekInput").value = lesson ? lesson.week : 14;
      document.getElementById("lessonDurationInput").value = lesson ? lesson.durationMinutes : 45;
      document.getElementById("lessonObjectivesInput").value = lesson ? lesson.objectives : "";
      if (courtTypeInput) {
        courtTypeInput.value = lesson ? (lesson.courtType || "badminton") : "badminton";
      }
      editorMarkers = lesson && Array.isArray(lesson.courtMarkers) ? JSON.parse(JSON.stringify(lesson.courtMarkers)) : [];
      renderMoveCheckboxes(lesson ? lesson.moveIds : []);
      renderEditorCourt();
      setFieldError("lessonTitleInput", false);
      setFieldError("lessonSportInput", false);
      setFieldError("lessonWeekInput", false);
      setFieldError("lessonDurationInput", false);
      setFieldError("lessonObjectivesInput", false);
      if (modalTitle) {
        modalTitle.textContent = lesson ? "Chỉnh sửa giáo án" : "Tạo giáo án mới";
      }
      openModal("lessonModalBackdrop");
    }

    async function loadData(forceError) {
      SC.renderLoadingState(container, "Đang tải danh sách giáo án...");
      if (forceError) {
        SC.renderErrorState(container, {
          title: "Lỗi tải danh sách giáo án",
          description: "Không thể truy cập dữ liệu giáo án. Nhấn Thử lại.",
          onRetry: function () { loadData(false); }
        });
        return;
      }
      try {
        const res = await Promise.all([API.getAll("sports"), API.getAll("moves"), API.getAll("lessonPlans")]);
        sports = res[0];
        moves = res[1];
        lessons = res[2];
        populateSportSelect("lessonSportFilter", sports, true);
        populateSportSelect("lessonSportInput", sports, false);
        renderTable();
        if (lessons.length > 0) {
          showCourtPreview(lessons[0]);
        } else if (previewContainer) {
          SC.renderEmptyState(previewContainer, { title: "Chưa có sơ đồ", description: "Tạo giáo án để xem sơ đồ sân." });
        }
      } catch (err) {
        SC.renderErrorState(container, { title: "Lỗi tải giáo án", description: err.message, onRetry: function () { loadData(false); } });
      }
    }

    if (form) {
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const id = document.getElementById("lessonIdInput").value;
        const title = document.getElementById("lessonTitleInput").value.trim();
        const sportId = document.getElementById("lessonSportInput").value;
        const grade = document.getElementById("lessonGradeInput").value;
        const week = Number(document.getElementById("lessonWeekInput").value);
        const duration = Number(document.getElementById("lessonDurationInput").value);
        const objectives = document.getElementById("lessonObjectivesInput").value.trim();

        const badTitle = title.length < 5;
        const badSport = !sportId;
        const badWeek = Number.isNaN(week) || week < 1 || week > 35;
        const badDuration = Number.isNaN(duration) || duration < 15 || duration > 120;
        const badObj = objectives.length < 5;

        setFieldError("lessonTitleInput", badTitle);
        setFieldError("lessonSportInput", badSport);
        setFieldError("lessonWeekInput", badWeek);
        setFieldError("lessonDurationInput", badDuration);
        setFieldError("lessonObjectivesInput", badObj);

        if (badTitle || badSport || badWeek || badDuration || badObj) {
          SC.showToast("Vui lòng kiểm tra lại các trường thông tin giáo án.", "error");
          return;
        }

        const sportObj = sports.find(function (s) { return s.id === sportId; });
        const selectedMoves = Array.from(document.querySelectorAll('input[name="lessonMoves"]:checked')).map(function (cb) {
          return cb.value;
        });
        const session = SC.getSession();
        const existing = lessons.find(function (l) { return l.id === id; });

        const payload = {
          title: title,
          sportId: sportId,
          sportName: sportObj ? sportObj.name : "",
          grade: grade,
          week: week,
          durationMinutes: duration,
          objectives: objectives,
          moveIds: selectedMoves,
          courtType: courtTypeInput ? courtTypeInput.value : "badminton",
          courtMarkers: editorMarkers,
          teacherId: session.id || "GV-001",
          status: existing ? existing.status : "active"
        };

        if (id) {
          await API.update("lessonPlans", id, payload);
          SC.showToast("Đã cập nhật giáo án thành công.", "success");
        } else {
          await API.create("lessonPlans", payload);
          SC.showToast("Đã tạo giáo án mới thành công.", "success");
        }
        closeModal("lessonModalBackdrop");
        await loadData(false);
      });
    }

    if (searchInput) searchInput.addEventListener("input", renderTable);
    if (sportFilter) sportFilter.addEventListener("change", renderTable);
    if (gradeFilter) gradeFilter.addEventListener("change", renderTable);
    if (statusFilter) statusFilter.addEventListener("change", renderTable);
    if (openCreateBtn) openCreateBtn.addEventListener("click", function () { openLessonModal(null); });
    if (closeBtn) closeBtn.addEventListener("click", function () { closeModal("lessonModalBackdrop"); });
    if (cancelBtn) cancelBtn.addEventListener("click", function () { closeModal("lessonModalBackdrop"); });
    if (courtTypeInput) courtTypeInput.addEventListener("change", renderEditorCourt);
    if (clearMarkersBtn) {
      clearMarkersBtn.addEventListener("click", function () {
        editorMarkers = [];
        renderEditorCourt();
      });
    }
    if (simErrorBtn) simErrorBtn.addEventListener("click", function () { loadData(true); });

    loadData(false);
  }

  function initMoveVideoPage() {
    const container = document.getElementById("movesContainer");
    const searchInput = document.getElementById("moveSearchInput");
    const sportFilter = document.getElementById("moveSportFilter");
    const diffFilter = document.getElementById("moveDifficultyFilter");
    const statusFilter = document.getElementById("moveStatusFilter");
    const openCreateBtn = document.getElementById("openCreateMoveBtn");
    const simErrorBtn = document.getElementById("moveSimulateErrorBtn");

    const form = document.getElementById("moveForm");
    const modalTitle = document.getElementById("moveModalTitle");
    const closeBtn = document.getElementById("closeMoveModalBtn");
    const cancelBtn = document.getElementById("cancelMoveModalBtn");

    let sports = [];
    let moves = [];

    function renderMoves() {
      const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sFilter = sportFilter ? sportFilter.value : "all";
      const dFilter = diffFilter ? diffFilter.value : "all";
      const stFilter = statusFilter ? statusFilter.value : "all";

      const filtered = moves.filter(function (m) {
        const matchSearch = !keyword || m.title.toLowerCase().includes(keyword) || m.description.toLowerCase().includes(keyword);
        const matchSport = sFilter === "all" || m.sportId === sFilter;
        const matchDiff = dFilter === "all" || m.difficulty === dFilter;
        const matchStatus = stFilter === "all" || m.status === stFilter;
        return matchSearch && matchSport && matchDiff && matchStatus;
      });

      if (filtered.length === 0) {
        SC.renderEmptyState(container, {
          title: "Không có video động tác phù hợp",
          description: "Thử thay đổi bộ lọc môn thể thao, độ khó hoặc thêm video mới.",
          actionText: "Thêm video động tác",
          onAction: function () { openMoveModal(null); }
        });
        return;
      }

      container.innerHTML =
        '<div class="grid grid-2">' +
          filtered.map(function (m) {
            const isDisabled = m.status === "disabled";
            const stepsHtml = (m.steps || []).map(function (st) {
              return '<li><strong>' + SC.escapeHtml(st.time) + '</strong> — ' + SC.escapeHtml(st.label) + "</li>";
            }).join("");
            return (
              '<article class="card' + (isDisabled ? " is-disabled" : "") + '">' +
                '<div class="card-header">' +
                  "<div>" +
                    '<h3 class="card-title">' + SC.escapeHtml(m.title) + "</h3>" +
                    '<p class="card-subtitle">' + SC.escapeHtml(m.sportName) + " · " + SC.escapeHtml(m.difficulty) + " · " + SC.escapeHtml(m.duration) + "</p>" +
                  "</div>" +
                  renderStatusBadge(m.status) +
                "</div>" +
                '<div class="card-body">' +
                  '<p class="text-sm text-muted" style="margin-bottom:0.75rem;">' + SC.escapeHtml(m.description) + "</p>" +
                  '<div class="text-sm"><strong>Mốc thời gian hướng dẫn:</strong><ul style="padding-left:1.25rem;margin-top:0.35rem;">' + stepsHtml + "</ul></div>" +
                "</div>" +
                '<div class="card-footer">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-edit-move="' + SC.escapeHtml(m.id) + '">Chỉnh sửa</button>' +
                  '<button type="button" class="btn ' + (isDisabled ? "btn-success" : "btn-outline") + ' btn-sm" data-toggle-move="' + SC.escapeHtml(m.id) + '" data-next-status="' + (isDisabled ? "active" : "disabled") + '">' +
                    (isDisabled ? "Kích hoạt lại" : "Vô hiệu hóa") +
                  "</button>" +
                "</div>" +
              "</article>"
            );
          }).join("") +
        "</div>";

      container.querySelectorAll("[data-edit-move]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const found = moves.find(function (m) { return m.id === btn.getAttribute("data-edit-move"); });
          openMoveModal(found);
        });
      });

      container.querySelectorAll("[data-toggle-move]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          const id = btn.getAttribute("data-toggle-move");
          const nextStatus = btn.getAttribute("data-next-status");
          await API.patch("moves", id, { status: nextStatus });
          SC.showToast(nextStatus === "disabled" ? "Đã vô hiệu hóa video động tác." : "Đã kích hoạt lại video động tác.", "success");
          await loadData(false);
        });
      });
    }

    function openMoveModal(move) {
      document.getElementById("moveIdInput").value = move ? move.id : "";
      document.getElementById("moveTitleInput").value = move ? move.title : "";
      document.getElementById("moveSportInput").value = move ? move.sportId : (sports[0] ? sports[0].id : "");
      document.getElementById("moveDifficultyInput").value = move ? move.difficulty : "Cơ bản";
      document.getElementById("moveDurationInput").value = move ? move.duration : "03:30";
      document.getElementById("moveUrlInput").value = move ? move.videoUrl : "https://www.youtube.com/embed/dQw4w9WgXcQ";
      document.getElementById("moveDescInput").value = move ? move.description : "";
      document.getElementById("moveStepsInput").value = move && Array.isArray(move.steps)
        ? move.steps.map(function (s) { return s.time + " | " + s.label; }).join("\n")
        : "00:15 | Tư thế chuẩn bị\n01:10 | Thực hiện động tác";

      ["moveTitleInput", "moveSportInput", "moveDurationInput", "moveUrlInput", "moveDescInput", "moveStepsInput"].forEach(function (id) {
        setFieldError(id, false);
      });
      if (modalTitle) {
        modalTitle.textContent = move ? "Chỉnh sửa video động tác" : "Thêm video động tác mới";
      }
      openModal("moveModalBackdrop");
    }

    function parseSteps(rawText) {
      return rawText.split("\n").map(function (line) {
        const parts = line.split("|");
        if (parts.length < 2) {
          return null;
        }
        const time = parts[0].trim();
        const label = parts.slice(1).join("|").trim();
        if (!/^\d{2}:\d{2}$/.test(time) || !label) {
          return null;
        }
        return { time: time, label: label };
      }).filter(Boolean);
    }

    async function loadData(forceError) {
      SC.renderLoadingState(container, "Đang tải thư viện video động tác...");
      if (forceError) {
        SC.renderErrorState(container, {
          title: "Lỗi tải thư viện video",
          description: "Không thể đọc danh sách video động tác.",
          onRetry: function () { loadData(false); }
        });
        return;
      }
      try {
        const res = await Promise.all([API.getAll("sports"), API.getAll("moves")]);
        sports = res[0];
        moves = res[1];
        populateSportSelect("moveSportFilter", sports, true);
        populateSportSelect("moveSportInput", sports, false);
        renderMoves();
      } catch (err) {
        SC.renderErrorState(container, { title: "Lỗi tải dữ liệu", description: err.message, onRetry: function () { loadData(false); } });
      }
    }

    if (form) {
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const id = document.getElementById("moveIdInput").value;
        const title = document.getElementById("moveTitleInput").value.trim();
        const sportId = document.getElementById("moveSportInput").value;
        const difficulty = document.getElementById("moveDifficultyInput").value;
        const duration = document.getElementById("moveDurationInput").value.trim();
        const videoUrl = document.getElementById("moveUrlInput").value.trim();
        const description = document.getElementById("moveDescInput").value.trim();
        const steps = parseSteps(document.getElementById("moveStepsInput").value);

        const badTitle = title.length < 4;
        const badSport = !sportId;
        const badDuration = !/^\d{2}:\d{2}$/.test(duration);
        const badUrl = !/^https?:\/\/.+/.test(videoUrl);
        const badDesc = description.length < 5;
        const badSteps = steps.length === 0;

        setFieldError("moveTitleInput", badTitle);
        setFieldError("moveSportInput", badSport);
        setFieldError("moveDurationInput", badDuration);
        setFieldError("moveUrlInput", badUrl);
        setFieldError("moveDescInput", badDesc);
        setFieldError("moveStepsInput", badSteps);

        if (badTitle || badSport || badDuration || badUrl || badDesc || badSteps) {
          SC.showToast("Vui lòng kiểm tra lại thông tin video và mốc thời gian.", "error");
          return;
        }

        const sportObj = sports.find(function (s) { return s.id === sportId; });
        const existing = moves.find(function (m) { return m.id === id; });
        const session = SC.getSession();

        const payload = {
          title: title,
          sportId: sportId,
          sportName: sportObj ? sportObj.name : "",
          difficulty: difficulty,
          duration: duration,
          videoUrl: videoUrl,
          description: description,
          steps: steps,
          teacherId: session.id || "GV-001",
          status: existing ? existing.status : "active"
        };

        if (id) {
          await API.update("moves", id, payload);
          SC.showToast("Đã cập nhật video động tác.", "success");
        } else {
          await API.create("moves", payload);
          SC.showToast("Đã thêm video động tác mới.", "success");
        }
        closeModal("moveModalBackdrop");
        await loadData(false);
      });
    }

    if (searchInput) searchInput.addEventListener("input", renderMoves);
    if (sportFilter) sportFilter.addEventListener("change", renderMoves);
    if (diffFilter) diffFilter.addEventListener("change", renderMoves);
    if (statusFilter) statusFilter.addEventListener("change", renderMoves);
    if (openCreateBtn) openCreateBtn.addEventListener("click", function () { openMoveModal(null); });
    if (closeBtn) closeBtn.addEventListener("click", function () { closeModal("moveModalBackdrop"); });
    if (cancelBtn) cancelBtn.addEventListener("click", function () { closeModal("moveModalBackdrop"); });
    if (simErrorBtn) simErrorBtn.addEventListener("click", function () { loadData(true); });

    loadData(false);
  }

  function initSkillGradingPage() {
    const summaryEl = document.getElementById("gradingSummaryGrid");
    const tableEl = document.getElementById("gradingTableContainer");
    const searchInput = document.getElementById("gradingSearchInput");
    const sportFilter = document.getElementById("gradingSportFilter");
    const gradeFilter = document.getElementById("gradingGradeFilter");
    const statusFilter = document.getElementById("gradingStatusFilter");
    const refreshBtn = document.getElementById("gradingRefreshBtn");
    const simErrorBtn = document.getElementById("gradingSimulateErrorBtn");

    const form = document.getElementById("gradingForm");
    const closeBtn = document.getElementById("closeGradingModalBtn");
    const cancelBtn = document.getElementById("cancelGradingModalBtn");
    const logPreviewEl = document.getElementById("gradingStudentLogPreview");
    const criteriaInputsEl = document.getElementById("gradingCriteriaInputs");
    const avgDisplay = document.getElementById("gradingAverageDisplay");
    const feedbackInput = document.getElementById("gradingFeedbackInput");

    let sports = [];
    let trainingLogs = [];
    let skillScores = [];
    let activeScoreRecord = null;

    function recalculateAverage() {
      const inputs = criteriaInputsEl.querySelectorAll("input[data-criterion-name]");
      let sum = 0;
      let count = 0;
      inputs.forEach(function (inp) {
        const val = parseFloat(inp.value);
        if (!Number.isNaN(val)) {
          sum += val;
          count += 1;
        }
      });
      const avg = count > 0 ? (sum / count).toFixed(1) : "0.0";
      if (avgDisplay) {
        avgDisplay.value = avg;
      }
      return Number(avg);
    }

    function openGradingModal(scoreRecord) {
      activeScoreRecord = scoreRecord;
      const log = trainingLogs.find(function (l) { return l.id === scoreRecord.trainingLogId; });
      const sport = sports.find(function (s) { return s.id === scoreRecord.sportId; });

      document.getElementById("gradingScoreIdInput").value = scoreRecord.id;
      document.getElementById("gradingLogIdInput").value = scoreRecord.trainingLogId || "";

      if (logPreviewEl) {
        logPreviewEl.innerHTML =
          '<div class="flex-between flex-wrap">' +
            "<div><strong>" + SC.escapeHtml(scoreRecord.studentName) + "</strong> · Lớp " + SC.escapeHtml(scoreRecord.className) + "</div>" +
            '<span class="badge badge-info">' + SC.escapeHtml(scoreRecord.sportName) + "</span>" +
          "</div>" +
          (log
            ? '<p class="text-sm" style="margin-top:0.5rem;"><strong>Nhật ký tập luyện (' + SC.escapeHtml(log.practiceDate) + " - " + log.durationMinutes + " phút):</strong> " + SC.escapeHtml(log.summary) + "</p>" +
              '<p class="text-sm text-muted" style="margin-top:0.25rem;"><em>Tự đánh giá của HS: ' + SC.escapeHtml(log.selfNote || "Không có") + "</em></p>"
            : '<p class="text-sm text-muted" style="margin-top:0.5rem;">Chưa có nội dung nhật ký đính kèm.</p>');
      }

      const criteriaList = (scoreRecord.criteriaScores && scoreRecord.criteriaScores.length > 0)
        ? scoreRecord.criteriaScores
        : ((sport && Array.isArray(sport.criteria) ? sport.criteria : ["Tư thế chuẩn bị", "Kỹ thuật động tác", "Độ chính xác", "Thể lực & Thái độ"]).map(function (cName) {
            return { name: cName, score: 8.0 };
          }));

      criteriaInputsEl.innerHTML =
        '<div class="form-row">' +
          criteriaList.map(function (c, idx) {
            return (
              '<div class="form-group">' +
                '<label class="form-label" for="critInput_' + idx + '">' + SC.escapeHtml(c.name) + "</label>" +
                '<input type="number" step="0.5" min="0" max="10" id="critInput_' + idx + '" class="form-control" data-criterion-name="' + SC.escapeHtml(c.name) + '" value="' + (c.score != null ? c.score : 8) + '" required>' +
              "</div>"
            );
          }).join("") +
        "</div>";

      criteriaInputsEl.querySelectorAll("input[data-criterion-name]").forEach(function (inp) {
        inp.addEventListener("input", recalculateAverage);
      });
      recalculateAverage();

      if (feedbackInput) {
        feedbackInput.value = scoreRecord.feedback || "";
      }
      setFieldError("gradingFeedbackInput", false);
      openModal("gradingModalBackdrop");
    }

    function renderTable() {
      const pendingCount = skillScores.filter(function (s) { return s.status === "pending"; }).length;
      const doneCount = skillScores.filter(function (s) { return s.status === "completed"; }).length;

      if (summaryEl) {
        summaryEl.innerHTML =
          '<article class="card stat-card"><div class="stat-label">Tổng bài tập nộp</div><div class="stat-value">' + skillScores.length + '</div><div class="stat-meta">Theo nhật ký học sinh</div></article>' +
          '<article class="card stat-card stat-accent"><div class="stat-label">Đang chờ chấm</div><div class="stat-value">' + pendingCount + '</div><div class="stat-meta">Cần nhập điểm thang 10</div></article>' +
          '<article class="card stat-card stat-completed"><div class="stat-label">Đã hoàn thành</div><div class="stat-value">' + doneCount + '</div><div class="stat-meta">Đã có nhận xét chi tiết</div></article>';
      }

      const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sFilter = sportFilter ? sportFilter.value : "all";
      const gFilter = gradeFilter ? gradeFilter.value : "all";
      const stFilter = statusFilter ? statusFilter.value : "all";

      const filtered = skillScores.filter(function (item) {
        const matchSearch = !keyword ||
          item.studentName.toLowerCase().includes(keyword) ||
          item.className.toLowerCase().includes(keyword);
        const matchSport = sFilter === "all" || item.sportId === sFilter;
        const matchGrade = gFilter === "all" || String(item.grade) === gFilter;
        const matchStatus = stFilter === "all" || item.status === stFilter;
        return matchSearch && matchSport && matchGrade && matchStatus;
      });

      if (filtered.length === 0) {
        SC.renderEmptyState(tableEl, {
          title: "Không có bài chấm điểm phù hợp",
          description: "Thử thay đổi bộ lọc lớp, môn hoặc trạng thái chấm điểm."
        });
        return;
      }

      tableEl.innerHTML =
        '<div class="table-responsive"><table class="table">' +
          "<thead><tr><th>Học sinh</th><th>Lớp</th><th>Môn học</th><th>Nhật ký luyện tập</th><th>Điểm /10</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>" +
          "<tbody>" +
            filtered.map(function (item) {
              const log = trainingLogs.find(function (l) { return l.id === item.trainingLogId; });
              const scoreText = item.totalScore != null ? "<strong>" + item.totalScore + "</strong>" : '<span class="text-muted">Chưa chấm</span>';
              const statusLabel = item.status === "pending" ? "Đang chờ chấm" : "Hoàn thành";
              return (
                "<tr>" +
                  "<td><strong>" + SC.escapeHtml(item.studentName) + "</strong></td>" +
                  "<td>" + SC.escapeHtml(item.className) + "</td>" +
                  "<td>" + SC.escapeHtml(item.sportName) + "</td>" +
                  '<td><div class="text-sm">' + SC.escapeHtml(log ? log.summary : "Không có nhật ký") + "</div></td>" +
                  "<td>" + scoreText + "</td>" +
                  "<td>" + renderStatusBadge(item.status, statusLabel) + "</td>" +
                  '<td><button type="button" class="btn ' + (item.status === "pending" ? "btn-primary" : "btn-outline") + ' btn-sm" data-grade-id="' + SC.escapeHtml(item.id) + '">' +
                    (item.status === "pending" ? "Chấm điểm" : "Xem / Sửa") +
                  "</button></td>" +
                "</tr>"
              );
            }).join("") +
          "</tbody></table></div>";

      tableEl.querySelectorAll("[data-grade-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const found = skillScores.find(function (s) { return s.id === btn.getAttribute("data-grade-id"); });
          if (found) {
            openGradingModal(found);
          }
        });
      });
    }

    async function loadData(forceError) {
      SC.renderLoadingState(tableEl, "Đang tải danh sách chấm điểm kỹ thuật...");
      if (forceError) {
        SC.renderErrorState(tableEl, {
          title: "Lỗi tải danh sách chấm điểm",
          description: "Không thể đồng bộ dữ liệu điểm kỹ thuật.",
          onRetry: function () { loadData(false); }
        });
        return;
      }
      try {
        const res = await Promise.all([API.getAll("sports"), API.getAll("trainingLogs"), API.getAll("skillScores")]);
        sports = res[0];
        trainingLogs = res[1];
        skillScores = res[2];
        populateSportSelect("gradingSportFilter", sports, true);
        renderTable();
      } catch (err) {
        SC.renderErrorState(tableEl, { title: "Lỗi tải dữ liệu", description: err.message, onRetry: function () { loadData(false); } });
      }
    }

    if (form) {
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (!activeScoreRecord) {
          return;
        }
        const inputs = Array.from(criteriaInputsEl.querySelectorAll("input[data-criterion-name]"));
        let invalidScore = false;
        const criteriaScores = inputs.map(function (inp) {
          const val = parseFloat(inp.value);
          if (Number.isNaN(val) || val < 0 || val > 10) {
            invalidScore = true;
          }
          return { name: inp.getAttribute("data-criterion-name"), score: val };
        });

        const feedback = feedbackInput ? feedbackInput.value.trim() : "";
        const badFeedback = feedback.length < 10;
        const critErrEl = document.getElementById("gradingCriteriaError");
        if (critErrEl) {
          critErrEl.style.display = invalidScore ? "block" : "none";
        }
        setFieldError("gradingFeedbackInput", badFeedback);

        if (invalidScore || badFeedback) {
          SC.showToast("Vui lòng nhập điểm hợp lệ (0-10) và nhận xét chi tiết.", "error");
          return;
        }

        const avg = recalculateAverage();
        const session = SC.getSession();
        await API.patch("skillScores", activeScoreRecord.id, {
          criteriaScores: criteriaScores,
          totalScore: avg,
          feedback: feedback,
          teacherId: session.id || "GV-001",
          status: "completed",
          gradedAt: new Date().toISOString()
        });

        if (activeScoreRecord.trainingLogId) {
          await API.patch("trainingLogs", activeScoreRecord.trainingLogId, { status: "completed" });
        }

        SC.showToast("Đã lưu điểm kỹ thuật (" + avg + "/10) cho học sinh " + activeScoreRecord.studentName + ".", "success");
        closeModal("gradingModalBackdrop");
        await loadData(false);
      });
    }

    if (searchInput) searchInput.addEventListener("input", renderTable);
    if (sportFilter) sportFilter.addEventListener("change", renderTable);
    if (gradeFilter) gradeFilter.addEventListener("change", renderTable);
    if (statusFilter) statusFilter.addEventListener("change", renderTable);
    if (refreshBtn) refreshBtn.addEventListener("click", function () { loadData(false); });
    if (simErrorBtn) simErrorBtn.addEventListener("click", function () { loadData(true); });
    if (closeBtn) closeBtn.addEventListener("click", function () { closeModal("gradingModalBackdrop"); });
    if (cancelBtn) cancelBtn.addEventListener("click", function () { closeModal("gradingModalBackdrop"); });

    loadData(false);
  }

  function initTournamentPage() {
    const listEl = document.getElementById("tournamentsContainer");
    const matchesEl = document.getElementById("tournamentMatchesContainer");
    const standingsEl = document.getElementById("tournamentStandingsContainer");
    const selectedTitleEl = document.getElementById("selectedTournamentTitle");
    const addMatchBtn = document.getElementById("openAddMatchBtn");

    const searchInput = document.getElementById("tournamentSearchInput");
    const sportFilter = document.getElementById("tournamentSportFilter");
    const statusFilter = document.getElementById("tournamentStatusFilter");
    const openCreateBtn = document.getElementById("openCreateTournamentBtn");
    const simErrorBtn = document.getElementById("tournamentSimulateErrorBtn");

    const tournamentForm = document.getElementById("tournamentForm");
    const closeTBtn = document.getElementById("closeTournamentModalBtn");
    const cancelTBtn = document.getElementById("cancelTournamentModalBtn");

    const matchForm = document.getElementById("matchForm");
    const closeMBtn = document.getElementById("closeMatchModalBtn");
    const cancelMBtn = document.getElementById("cancelMatchModalBtn");

    let sports = [];
    let tournaments = [];
    let selectedTournamentId = null;

    function computeStandingsFromMatches(tournament) {
      const tableMap = {};
      (tournament.participants || []).forEach(function (p) {
        tableMap[p.studentName] = {
          name: p.studentName,
          played: p.played || 0,
          won: p.won || 0,
          drawn: p.drawn || 0,
          lost: p.lost || 0,
          points: p.points || 0,
          scoreDiff: p.scoreDiff || 0
        };
      });

      const list = Object.keys(tableMap).map(function (k) { return tableMap[k]; });
      list.sort(function (a, b) {
        if (b.points !== a.points) {
          return b.points - a.points;
        }
        return b.scoreDiff - a.scoreDiff;
      });
      return list;
    }

    function renderTournamentDetails() {
      const tournament = tournaments.find(function (t) { return t.id === selectedTournamentId; });
      if (!tournament) {
        if (selectedTitleEl) selectedTitleEl.textContent = "Chọn một giải đấu ở trên để cập nhật kết quả";
        if (addMatchBtn) addMatchBtn.disabled = true;
        SC.renderEmptyState(matchesEl, { title: "Chưa chọn giải đấu", description: "Nhấp nút Chi tiết trên một giải đấu để xem và nhập tỷ số." });
        SC.renderEmptyState(standingsEl, { title: "Chưa có bảng xếp hạng", description: "Chọn giải đấu để xem bảng xếp hạng tự động." });
        return;
      }

      if (selectedTitleEl) selectedTitleEl.textContent = tournament.name + " (" + tournament.sportName + ")";
      if (addMatchBtn) addMatchBtn.disabled = false;

      const matches = tournament.matches || [];
      if (matches.length === 0) {
        SC.renderEmptyState(matchesEl, {
          title: "Chưa có trận đấu nào",
          description: "Thêm kết quả trận đấu đầu tiên để hệ thống tự động tính bảng xếp hạng.",
          actionText: "Thêm kết quả trận",
          onAction: function () { openModal("matchModalBackdrop"); }
        });
      } else {
        matchesEl.innerHTML =
          '<div class="table-responsive"><table class="table">' +
            "<thead><tr><th>Cặp đấu</th><th>Tỷ số</th><th>Trạng thái</th></tr></thead>" +
            "<tbody>" +
              matches.map(function (m) {
                return (
                  "<tr>" +
                    "<td><strong>" + SC.escapeHtml(m.teamA) + "</strong> vs <strong>" + SC.escapeHtml(m.teamB) + "</strong></td>" +
                    "<td><span class=\"badge badge-info\">" + m.scoreA + " - " + m.scoreB + "</span></td>" +
                    "<td>" + renderStatusBadge(m.status || "completed") + "</td>" +
                  "</tr>"
                );
              }).join("") +
            "</tbody></table></div>";
      }

      const standings = computeStandingsFromMatches(tournament);
      if (standings.length === 0) {
        SC.renderEmptyState(standingsEl, { title: "Chưa có đội/VĐV", description: "Nhập kết quả trận đấu để tự động tạo bảng xếp hạng." });
      } else {
        standingsEl.innerHTML =
          '<div class="table-responsive"><table class="table">' +
            "<thead><tr><th>Hạng</th><th>Đội / Học sinh</th><th>Trận</th><th>T/H/B</th><th>Hiệu số</th><th>Điểm</th></tr></thead>" +
            "<tbody>" +
              standings.map(function (row, idx) {
                return (
                  "<tr>" +
                    "<td><strong>#" + (idx + 1) + "</strong></td>" +
                    "<td><strong>" + SC.escapeHtml(row.name) + "</strong></td>" +
                    "<td>" + row.played + "</td>" +
                    "<td>" + row.won + "/" + row.drawn + "/" + row.lost + "</td>" +
                    "<td>" + (row.scoreDiff > 0 ? "+" + row.scoreDiff : row.scoreDiff) + "</td>" +
                    '<td><span class="badge badge-success">' + row.points + " đ</span></td>" +
                  "</tr>"
                );
              }).join("") +
            "</tbody></table></div>";
      }
    }

    function renderTournaments() {
      const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sFilter = sportFilter ? sportFilter.value : "all";
      const stFilter = statusFilter ? statusFilter.value : "all";

      const filtered = tournaments.filter(function (t) {
        const matchSearch = !keyword || t.name.toLowerCase().includes(keyword) || t.location.toLowerCase().includes(keyword);
        const matchSport = sFilter === "all" || t.sportId === sFilter;
        const matchStatus = stFilter === "all" || t.status === stFilter;
        return matchSearch && matchSport && matchStatus;
      });

      if (filtered.length === 0) {
        SC.renderEmptyState(listEl, {
          title: "Không tìm thấy giải thi đấu",
          description: "Thử thay đổi bộ lọc hoặc tạo giải đấu mới cho học sinh.",
          actionText: "Tạo giải đấu mới",
          onAction: function () { openTournamentModal(null); }
        });
        return;
      }

      listEl.innerHTML =
        '<div class="table-responsive"><table class="table">' +
          "<thead><tr><th>Tên giải đấu</th><th>Môn / Thể thức</th><th>Khối / Ngày</th><th>Địa điểm</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>" +
          "<tbody>" +
            filtered.map(function (t) {
              return (
                '<tr class="' + (t.status === "archived" ? "row-archived" : "") + '">' +
                  "<td><strong>" + SC.escapeHtml(t.name) + "</strong></td>" +
                  "<td>" + SC.escapeHtml(t.sportName) + '<div class="text-sm text-muted">' + SC.escapeHtml(t.format) + "</div></td>" +
                  "<td>Khối " + SC.escapeHtml(t.grade) + '<div class="text-sm text-muted">' + SC.escapeHtml(t.startDate) + "</div></td>" +
                  "<td>" + SC.escapeHtml(t.location) + "</td>" +
                  "<td>" + renderStatusBadge(t.status) + "</td>" +
                  '<td><div class="table-actions">' +
                    '<button type="button" class="btn btn-primary btn-sm" data-select-tournament="' + SC.escapeHtml(t.id) + '">Chi tiết & Xếp hạng</button>' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-edit-tournament="' + SC.escapeHtml(t.id) + '">Sửa</button>' +
                  "</div></td>" +
                "</tr>"
              );
            }).join("") +
          "</tbody></table></div>";

      listEl.querySelectorAll("[data-select-tournament]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectedTournamentId = btn.getAttribute("data-select-tournament");
          renderTournamentDetails();
        });
      });

      listEl.querySelectorAll("[data-edit-tournament]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const found = tournaments.find(function (t) { return t.id === btn.getAttribute("data-edit-tournament"); });
          openTournamentModal(found);
        });
      });
    }

    function openTournamentModal(tournament) {
      document.getElementById("tournamentIdInput").value = tournament ? tournament.id : "";
      document.getElementById("tournamentNameInput").value = tournament ? tournament.name : "";
      document.getElementById("tournamentSportInput").value = tournament ? tournament.sportId : (sports[0] ? sports[0].id : "");
      document.getElementById("tournamentGradeInput").value = tournament ? String(tournament.grade) : "10";
      document.getElementById("tournamentFormatInput").value = tournament ? tournament.format : "5v5 vòng tròn";
      document.getElementById("tournamentDateInput").value = tournament ? tournament.startDate : "2026-12-20";
      document.getElementById("tournamentLocationInput").value = tournament ? tournament.location : "Nhà thi đấu đa năng THPT";
      document.getElementById("tournamentStatusInput").value = tournament ? tournament.status : "pending";
      ["tournamentNameInput", "tournamentSportInput", "tournamentFormatInput", "tournamentDateInput", "tournamentLocationInput"].forEach(function (id) {
        setFieldError(id, false);
      });
      document.getElementById("tournamentModalTitle").textContent = tournament ? "Cập nhật giải đấu" : "Tạo giải đấu mới";
      openModal("tournamentModalBackdrop");
    }

    async function loadData(forceError) {
      SC.renderLoadingState(listEl, "Đang tải danh sách giải thi đấu...");
      if (forceError) {
        SC.renderErrorState(listEl, {
          title: "Lỗi tải danh sách giải đấu",
          description: "Không thể kết nối dữ liệu giải đấu.",
          onRetry: function () { loadData(false); }
        });
        return;
      }
      try {
        const res = await Promise.all([API.getAll("sports"), API.getAll("tournaments")]);
        sports = res[0];
        tournaments = res[1];
        populateSportSelect("tournamentSportFilter", sports, true);
        populateSportSelect("tournamentSportInput", sports, false);
        if (!selectedTournamentId && tournaments.length > 0) {
          selectedTournamentId = tournaments[0].id;
        }
        renderTournaments();
        renderTournamentDetails();
      } catch (err) {
        SC.renderErrorState(listEl, { title: "Lỗi tải dữ liệu", description: err.message, onRetry: function () { loadData(false); } });
      }
    }

    if (tournamentForm) {
      tournamentForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const id = document.getElementById("tournamentIdInput").value;
        const name = document.getElementById("tournamentNameInput").value.trim();
        const sportId = document.getElementById("tournamentSportInput").value;
        const grade = document.getElementById("tournamentGradeInput").value;
        const format = document.getElementById("tournamentFormatInput").value.trim();
        const startDate = document.getElementById("tournamentDateInput").value;
        const location = document.getElementById("tournamentLocationInput").value.trim();
        const status = document.getElementById("tournamentStatusInput").value;

        const badName = name.length < 5;
        const badSport = !sportId;
        const badFormat = format.length < 2;
        const badDate = !startDate;
        const badLoc = location.length < 3;

        setFieldError("tournamentNameInput", badName);
        setFieldError("tournamentSportInput", badSport);
        setFieldError("tournamentFormatInput", badFormat);
        setFieldError("tournamentDateInput", badDate);
        setFieldError("tournamentLocationInput", badLoc);

        if (badName || badSport || badFormat || badDate || badLoc) {
          SC.showToast("Vui lòng điền đầy đủ thông tin giải đấu.", "error");
          return;
        }

        const sportObj = sports.find(function (s) { return s.id === sportId; });
        const existing = tournaments.find(function (t) { return t.id === id; });

        const payload = {
          name: name,
          sportId: sportId,
          sportName: sportObj ? sportObj.name : "",
          grade: grade,
          format: format,
          startDate: startDate,
          location: location,
          status: status,
          participants: existing ? existing.participants : [],
          matches: existing ? existing.matches : []
        };

        if (id) {
          await API.update("tournaments", id, payload);
          SC.showToast("Đã cập nhật thông tin giải đấu.", "success");
        } else {
          const created = await API.create("tournaments", payload);
          selectedTournamentId = created.id;
          SC.showToast("Đã tạo giải đấu mới thành công.", "success");
        }
        closeModal("tournamentModalBackdrop");
        await loadData(false);
      });
    }

    if (matchForm) {
      matchForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const tournament = tournaments.find(function (t) { return t.id === selectedTournamentId; });
        if (!tournament) {
          return;
        }
        const teamA = document.getElementById("matchTeamAInput").value.trim();
        const teamB = document.getElementById("matchTeamBInput").value.trim();
        const scoreA = parseInt(document.getElementById("matchScoreAInput").value, 10);
        const scoreB = parseInt(document.getElementById("matchScoreBInput").value, 10);

        const badA = teamA.length < 2;
        const badB = teamB.length < 2 || teamB.toLowerCase() === teamA.toLowerCase();
        const badScore = Number.isNaN(scoreA) || Number.isNaN(scoreB) || scoreA < 0 || scoreB < 0;

        setFieldError("matchTeamAInput", badA);
        setFieldError("matchTeamBInput", badB);
        const scoreErr = document.getElementById("matchScoreError");
        if (scoreErr) scoreErr.style.display = badScore ? "block" : "none";

        if (badA || badB || badScore) {
          SC.showToast("Vui lòng nhập tên hai đội khác nhau và tỷ số hợp lệ.", "error");
          return;
        }

        const updatedMatches = (tournament.matches || []).concat([{
          id: "M-" + Date.now(),
          teamA: teamA,
          teamB: teamB,
          scoreA: scoreA,
          scoreB: scoreB,
          status: "completed"
        }]);

        const participants = JSON.parse(JSON.stringify(tournament.participants || []));
        function upsertParticipant(name, gf, ga) {
          let p = participants.find(function (item) { return item.studentName === name; });
          if (!p) {
            p = { studentId: "TM-" + Date.now(), studentName: name, className: "", played: 0, won: 0, drawn: 0, lost: 0, points: 0, scoreDiff: 0 };
            participants.push(p);
          }
          p.played += 1;
          p.scoreDiff += (gf - ga);
          if (gf > ga) {
            p.won += 1;
            p.points += 3;
          } else if (gf === ga) {
            p.drawn += 1;
            p.points += 1;
          } else {
            p.lost += 1;
          }
        }

        upsertParticipant(teamA, scoreA, scoreB);
        upsertParticipant(teamB, scoreB, scoreA);

        await API.patch("tournaments", tournament.id, {
          matches: updatedMatches,
          participants: participants
        });

        SC.showToast("Đã cập nhật kết quả trận đấu và tính lại bảng xếp hạng.", "success");
        matchForm.reset();
        closeModal("matchModalBackdrop");
        await loadData(false);
      });
    }

    if (searchInput) searchInput.addEventListener("input", renderTournaments);
    if (sportFilter) sportFilter.addEventListener("change", renderTournaments);
    if (statusFilter) statusFilter.addEventListener("change", renderTournaments);
    if (openCreateBtn) openCreateBtn.addEventListener("click", function () { openTournamentModal(null); });
    if (closeTBtn) closeTBtn.addEventListener("click", function () { closeModal("tournamentModalBackdrop"); });
    if (cancelTBtn) cancelTBtn.addEventListener("click", function () { closeModal("tournamentModalBackdrop"); });
    if (addMatchBtn) addMatchBtn.addEventListener("click", function () { openModal("matchModalBackdrop"); });
    if (closeMBtn) closeMBtn.addEventListener("click", function () { closeModal("matchModalBackdrop"); });
    if (cancelMBtn) cancelMBtn.addEventListener("click", function () { closeModal("matchModalBackdrop"); });
    if (simErrorBtn) simErrorBtn.addEventListener("click", function () { loadData(true); });

    loadData(false);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body ? document.body.dataset.page : "";
    if (page === "notifications") {
      initNotificationsPage();
    } else if (page === "teacher-dashboard") {
      initTeacherDashboard();
    } else if (page === "teacher-lesson-plan") {
      initLessonPlanPage();
    } else if (page === "teacher-move-video") {
      initMoveVideoPage();
    } else if (page === "teacher-skill-grading") {
      initSkillGradingPage();
    } else if (page === "teacher-tournament") {
      initTournamentPage();
    }
  });
})();
