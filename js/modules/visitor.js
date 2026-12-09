(function () {
  "use strict";

  const FEEDBACK_STORAGE_KEY = "sportcoach_visitor_feedbacks_v1";

  const DEFAULT_FEEDBACKS = [
    {
      id: "FB-001",
      senderName: "Nguyễn Minh Khôi",
      sportName: "Cầu lông",
      topic: "Video hướng dẫn",
      content: "Mong hệ thống bổ sung thêm video quay chậm kỹ thuật di chuyển bước chéo lùi sân.",
      createdAt: "2026-12-07T09:15:00"
    },
    {
      id: "FB-002",
      senderName: "Trần Thảo Vy",
      sportName: "Thể dục nhịp điệu",
      topic: "Bài tập mới",
      content: "Đề xuất thêm bài khởi động 5 phút theo nhạc 120 BPM cho học sinh lớp 10.",
      createdAt: "2026-12-08T14:20:00"
    }
  ];

  function readFeedbacks() {
    try {
      const raw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(DEFAULT_FEEDBACKS));
        return DEFAULT_FEEDBACKS.slice();
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return DEFAULT_FEEDBACKS.slice();
    }
  }

  function saveFeedbacks(list) {
    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(list));
  }

  async function initVisitorSportOverview() {
    const container = document.getElementById("visitorSportsContainer");
    if (!container) {
      return;
    }

    const searchInput = document.getElementById("visitorSportSearch");
    const gradeSelect = document.getElementById("visitorGradeFilter");
    const statusSelect = document.getElementById("visitorStatusFilter");
    const resetBtn = document.getElementById("visitorSportResetBtn");
    const errorBtn = document.getElementById("visitorOverviewErrorBtn");

    let allSports = [];

    function renderSportsList() {
      const keyword = (searchInput.value || "").trim().toLowerCase();
      const grade = gradeSelect.value;
      const status = statusSelect.value;

      const filtered = allSports.filter(function (sport) {
        const matchKeyword = !keyword ||
          String(sport.name).toLowerCase().includes(keyword) ||
          String(sport.description).toLowerCase().includes(keyword);
        const matchGrade = grade === "all" || (Array.isArray(sport.gradeLevels) && sport.gradeLevels.includes(grade));
        const matchStatus = status === "all" || sport.status === status;
        return matchKeyword && matchGrade && matchStatus;
      });

      if (filtered.length === 0) {
        window.SportCoach.renderEmptyState(container, {
          title: "Không tìm thấy môn thể chất phù hợp",
          description: "Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc khối lớp.",
          actionText: "Đặt lại bộ lọc",
          onAction: function () {
            searchInput.value = "";
            gradeSelect.value = "all";
            statusSelect.value = "all";
            renderSportsList();
          }
        });
        return;
      }

      const cardsHtml = filtered.map(function (sport) {
        const badgeClass = sport.status === "active" ? "badge-active" : "badge-disabled";
        const badgeLabel = sport.status === "active" ? "Đang giảng dạy" : "Tạm ẩn";
        const gradesText = Array.isArray(sport.gradeLevels) ? "Khối " + sport.gradeLevels.join(", ") : "THPT";
        const criteriaHtml = Array.isArray(sport.criteria)
          ? sport.criteria.map(function (c) {
              return '<li class="equipment-item"><span>' + window.SportCoach.escapeHtml(c) + "</span></li>";
            }).join("")
          : "";

        return (
          '<article class="card">' +
            '<div class="sport-card-top">' +
              '<div class="flex-between" style="gap:0.75rem;">' +
                '<span class="sport-icon-badge">' + window.SportCoach.escapeHtml((sport.code || "SP").slice(0, 2).toUpperCase()) + "</span>" +
                "<div>" +
                  '<h2 class="card-title">' + window.SportCoach.escapeHtml(sport.name) + "</h2>" +
                  '<p class="card-subtitle">' + window.SportCoach.escapeHtml(gradesText) + "</p>" +
                "</div>" +
              "</div>" +
              '<span class="badge ' + badgeClass + '">' + badgeLabel + "</span>" +
            "</div>" +
            '<p class="text-sm text-muted" style="margin-bottom:0.85rem;">' + window.SportCoach.escapeHtml(sport.description) + "</p>" +
            '<p class="text-sm" style="font-weight:700;">Tiêu chí kỹ thuật:</p>' +
            '<ul class="equipment-list">' + criteriaHtml + "</ul>" +
            '<div class="card-footer">' +
              '<a href="visitor-clip-preview.html" class="btn btn-outline btn-sm">Xem clip mẫu</a>' +
              '<a href="visitor-sport-feedback.html" class="btn btn-ghost btn-sm">Góp ý môn này</a>' +
            "</div>" +
          "</article>"
        );
      }).join("");

      container.innerHTML = '<div class="grid grid-3">' + cardsHtml + "</div>";
    }

    async function loadSports(simulateError) {
      window.SportCoach.renderLoadingState(container, "Đang tải danh sách 7 môn thể chất THPT...");
      if (simulateError) {
        window.setTimeout(function () {
          window.SportCoach.renderErrorState(container, {
            title: "Lỗi tải danh sách môn thể thao",
            description: "Không thể truy xuất dữ liệu môn học từ máy chủ hoặc bộ nhớ cục bộ.",
            onRetry: function () {
              loadSports(false);
            }
          });
        }, 350);
        return;
      }

      try {
        allSports = await window.SportCoachAPI.getAll("sports");
        renderSportsList();
      } catch (err) {
        window.SportCoach.renderErrorState(container, {
          title: "Không thể tải danh sách môn học",
          onRetry: function () {
            loadSports(false);
          }
        });
      }
    }

    searchInput.addEventListener("input", renderSportsList);
    gradeSelect.addEventListener("change", renderSportsList);
    statusSelect.addEventListener("change", renderSportsList);
    resetBtn.addEventListener("click", function () {
      searchInput.value = "";
      gradeSelect.value = "all";
      statusSelect.value = "all";
      renderSportsList();
    });
    if (errorBtn) {
      errorBtn.addEventListener("click", function () {
        loadSports(true);
      });
    }

    loadSports(false);
  }

  async function initVisitorClipPreview() {
    const container = document.getElementById("visitorClipsContainer");
    if (!container) {
      return;
    }

    const searchInput = document.getElementById("visitorClipSearch");
    const sportFilter = document.getElementById("visitorClipSportFilter");
    const resetBtn = document.getElementById("visitorClipResetBtn");
    const errorBtn = document.getElementById("visitorClipErrorBtn");
    const activeCard = document.getElementById("visitorActivePreviewCard");

    let allMoves = [];

    function openClipPreview(move) {
      if (!move || !activeCard) {
        return;
      }
      activeCard.classList.remove("hidden");
      document.getElementById("previewClipTitle").textContent = move.title;
      document.getElementById("previewClipMeta").textContent = move.sportName + " · Thời lượng " + (move.duration || "03:30");
      document.getElementById("previewClipDifficulty").textContent = move.difficulty || "Cơ bản";
      document.getElementById("previewStageHeadline").textContent = move.title;
      document.getElementById("previewStageDesc").textContent = move.description || "";

      const chipsBox = document.getElementById("previewStepChips");
      const steps = Array.isArray(move.steps) ? move.steps : [];
      chipsBox.innerHTML = steps.map(function (step, index) {
        const cls = index === 0 ? "step-chip is-active" : "step-chip";
        return '<button type="button" class="' + cls + '" data-step-idx="' + index + '">' +
          window.SportCoach.escapeHtml(step.time + " · " + step.label) + "</button>";
      }).join("");

      chipsBox.querySelectorAll(".step-chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
          chipsBox.querySelectorAll(".step-chip").forEach(function (c) {
            c.classList.remove("is-active");
          });
          chip.classList.add("is-active");
          const idx = Number(chip.getAttribute("data-step-idx"));
          if (steps[idx]) {
            document.getElementById("previewStageDesc").textContent =
              "Mốc " + steps[idx].time + ": " + steps[idx].label + " — " + (move.description || "");
          }
        });
      });

      activeCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function renderClips() {
      const keyword = (searchInput.value || "").trim().toLowerCase();
      const selectedSport = sportFilter.value;

      const filtered = allMoves.filter(function (move) {
        const matchKey = !keyword ||
          String(move.title).toLowerCase().includes(keyword) ||
          String(move.description).toLowerCase().includes(keyword);
        const matchSport = selectedSport === "all" || move.sportName === selectedSport;
        return matchKey && matchSport;
      });

      if (filtered.length === 0) {
        window.SportCoach.renderEmptyState(container, {
          title: "Không có video động tác phù hợp",
          description: "Hãy thử tìm với từ khóa khác hoặc chọn tất cả các môn.",
          actionText: "Xem tất cả clip",
          onAction: function () {
            searchInput.value = "";
            sportFilter.value = "all";
            renderClips();
          }
        });
        return;
      }

      const html = filtered.map(function (move) {
        return (
          '<article class="card">' +
            '<div class="card-header">' +
              "<div>" +
                '<h2 class="card-title">' + window.SportCoach.escapeHtml(move.title) + "</h2>" +
                '<p class="card-subtitle">' + window.SportCoach.escapeHtml(move.sportName) + " · " + window.SportCoach.escapeHtml(move.duration || "03:30") + "</p>" +
              "</div>" +
              '<span class="badge badge-primary">' + window.SportCoach.escapeHtml(move.difficulty || "Cơ bản") + "</span>" +
            "</div>" +
            '<div class="card-body">' +
              '<p class="text-sm text-muted">' + window.SportCoach.escapeHtml(move.description) + "</p>" +
            "</div>" +
            '<div class="card-footer">' +
              '<span class="text-sm text-light">' + (Array.isArray(move.steps) ? move.steps.length : 0) + " bước kỹ thuật</span>" +
              '<button type="button" class="btn btn-primary btn-sm preview-move-btn" data-move-id="' + window.SportCoach.escapeHtml(move.id) + '">Xem thử ngay</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");

      container.innerHTML = '<div class="grid grid-3">' + html + "</div>";
      container.querySelectorAll(".preview-move-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-move-id");
          const move = allMoves.find(function (m) {
            return String(m.id) === String(id);
          });
          openClipPreview(move);
        });
      });
    }

    async function loadClips(simulateError) {
      window.SportCoach.renderLoadingState(container, "Đang tải thư viện video động tác công khai...");
      if (simulateError) {
        window.setTimeout(function () {
          window.SportCoach.renderErrorState(container, {
            title: "Lỗi tải video động tác",
            onRetry: function () {
              loadClips(false);
            }
          });
        }, 350);
        return;
      }

      try {
        const results = await Promise.all([
          window.SportCoachAPI.getAll("moves"),
          window.SportCoachAPI.getAll("sports")
        ]);
        allMoves = results[0].filter(function (m) {
          return m.status !== "disabled";
        });
        const sports = results[1];
        sportFilter.innerHTML = '<option value="all">Tất cả môn</option>' +
          sports.map(function (s) {
            return '<option value="' + window.SportCoach.escapeHtml(s.name) + '">' + window.SportCoach.escapeHtml(s.name) + "</option>";
          }).join("");
        renderClips();
        if (allMoves.length > 0) {
          openClipPreview(allMoves[0]);
        }
      } catch (err) {
        window.SportCoach.renderErrorState(container, {
          title: "Không thể tải danh sách clip",
          onRetry: function () {
            loadClips(false);
          }
        });
      }
    }

    searchInput.addEventListener("input", renderClips);
    sportFilter.addEventListener("change", renderClips);
    resetBtn.addEventListener("click", function () {
      searchInput.value = "";
      sportFilter.value = "all";
      renderClips();
    });
    if (errorBtn) {
      errorBtn.addEventListener("click", function () {
        loadClips(true);
      });
    }

    loadClips(false);
  }

  function initVisitorFeedbackPage() {
    const form = document.getElementById("visitorFeedbackForm");
    const listContainer = document.getElementById("visitorFeedbackListContainer");
    if (!form || !listContainer) {
      return;
    }

    function renderFeedbackList() {
      window.SportCoach.renderLoadingState(listContainer, "Đang tải danh sách góp ý...");
      window.setTimeout(function () {
        const items = readFeedbacks();
        if (items.length === 0) {
          window.SportCoach.renderEmptyState(listContainer, {
            title: "Chưa có góp ý nào được gửi",
            description: "Hãy là người đầu tiên gửi đề xuất môn học hoặc bài tập mới."
          });
          return;
        }

        const html = items.map(function (item) {
          return (
            '<div class="activity-item">' +
              '<span class="activity-dot"></span>' +
              '<div class="activity-content">' +
                '<div class="flex-between flex-wrap">' +
                  '<span class="activity-title">' + window.SportCoach.escapeHtml(item.senderName) + " · " + window.SportCoach.escapeHtml(item.sportName) + "</span>" +
                  '<span class="badge badge-info">' + window.SportCoach.escapeHtml(item.topic) + "</span>" +
                "</div>" +
                '<p class="activity-desc">' + window.SportCoach.escapeHtml(item.content) + "</p>" +
                '<p class="activity-time">' + window.SportCoach.formatDateTime(item.createdAt) + "</p>" +
              "</div>" +
            "</div>"
          );
        }).join("");

        listContainer.innerHTML = '<div class="activity-list">' + html + "</div>";
      }, 180);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const sender = document.getElementById("fbSenderName").value.trim();
      const sport = document.getElementById("fbSportName").value;
      const topic = document.getElementById("fbTopic").value;
      const content = document.getElementById("fbContent").value.trim();

      const senderErr = sender.length < 2;
      const sportErr = !sport;
      const contentErr = content.length < 10;

      document.getElementById("fbSenderGroup").classList.toggle("has-error", senderErr);
      document.getElementById("fbSenderError").classList.toggle("hidden", !senderErr);
      document.getElementById("fbSportGroup").classList.toggle("has-error", sportErr);
      document.getElementById("fbSportError").classList.toggle("hidden", !sportErr);
      document.getElementById("fbContentGroup").classList.toggle("has-error", contentErr);
      document.getElementById("fbContentError").classList.toggle("hidden", !contentErr);

      if (senderErr || sportErr || contentErr) {
        window.SportCoach.showToast("Vui lòng điền đầy đủ thông tin góp ý hợp lệ.", "error");
        return;
      }

      const list = readFeedbacks();
      list.unshift({
        id: "FB-" + Date.now(),
        senderName: sender,
        sportName: sport,
        topic: topic,
        content: content,
        createdAt: new Date().toISOString()
      });
      saveFeedbacks(list);
      form.reset();
      window.SportCoach.showToast("Đã gửi góp ý thành công! Cảm ơn đóng góp của bạn.", "success");
      renderFeedbackList();
    });

    const reloadBtn = document.getElementById("fbReloadBtn");
    if (reloadBtn) {
      reloadBtn.addEventListener("click", renderFeedbackList);
    }

    renderFeedbackList();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body ? document.body.dataset.page : "";
    if (page === "visitor-sport-overview") {
      initVisitorSportOverview();
    } else if (page === "visitor-clip-preview") {
      initVisitorClipPreview();
    } else if (page === "visitor-sport-feedback") {
      initVisitorFeedbackPage();
    }
  });
})();
