(function () {
  "use strict";

  const SPORT_SUPERCARS = {
    badminton: {
      model: "McLaren 765LT",
      code: "AERO-765",
      body: "#10b981",
      trim: "#fde047",
      accent: "#34d399",
      glow: "rgba(52, 211, 153, 0.42)",
      dur: "6.4s",
      delay: "-0.8s",
      tagline: "Chớp mắt đổi hướng, sắc lẹm như McLaren 765LT"
    },
    football: {
      model: "Porsche 911 GT3 RS",
      code: "GT3-911",
      body: "#22c55e",
      trim: "#facc15",
      accent: "#facc15",
      glow: "rgba(250, 204, 21, 0.42)",
      dur: "7.2s",
      delay: "-2.9s",
      tagline: "Dẻo dai bền bỉ, ôm cua mượt mà như Porsche 911 GT3 RS"
    },
    basketball: {
      model: "Lamborghini Revuelto",
      code: "V12-REV",
      body: "#ff5500",
      trim: "#fde047",
      accent: "#ff7a00",
      glow: "rgba(255, 122, 0, 0.46)",
      dur: "6.7s",
      delay: "-4.6s",
      tagline: "Bật nhảy bùng nổ, uy lực V12 như Lamborghini Revuelto"
    },
    volleyball: {
      model: "Pagani Utopia",
      code: "UTOPIA-V",
      body: "#0ea5e9",
      trim: "#fde047",
      accent: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.44)",
      dur: "7.5s",
      delay: "-1.7s",
      tagline: "Bay bổng trên lưới, tinh xảo từng nhịp như Pagani Utopia"
    },
    athletics: {
      model: "Bugatti Bolide",
      code: "BOLIDE-W16",
      body: "#ef4444",
      trim: "#facc15",
      accent: "#f87171",
      glow: "rgba(248, 113, 113, 0.46)",
      dur: "5.4s",
      delay: "-3.5s",
      tagline: "Xé gió 100m, bứt tốc không đối thủ như Bugatti Bolide"
    },
    shuttlecock: {
      model: "Ferrari 296 GTB",
      code: "F-296GTB",
      body: "#14b8a6",
      trim: "#fde047",
      accent: "#2dd4bf",
      glow: "rgba(45, 212, 191, 0.44)",
      dur: "6.9s",
      delay: "-5.1s",
      tagline: "Đôi chân uyển chuyển, kỹ thuật điệu nghệ như Ferrari 296 GTB"
    },
    aerobics: {
      model: "Apollo Intensa Emozione",
      code: "APOLLO-IE",
      body: "#ec4899",
      trim: "#38bdf8",
      accent: "#f472b6",
      glow: "rgba(244, 114, 182, 0.48)",
      dur: "6.1s",
      delay: "-2.2s",
      tagline: "Cháy hết nhịp phách, cuốn hút từng bước như Apollo IE"
    }
  };

  function getSportSupercar(sportId) {
    return SPORT_SUPERCARS[sportId] || SPORT_SUPERCARS.badminton;
  }

  function renderWheelSVG(cx, cy, trimColor) {
    return (
      '<g transform="translate(' + cx + ',' + cy + ')">' +
      '<circle cx="0" cy="0" r="6.8" fill="#090d16" stroke="#334155" stroke-width="1.4"></circle>' +
      '<g class="tc-car-wheel-rot">' +
      '<circle cx="0" cy="0" r="4.5" fill="none" stroke="' + trimColor + '" stroke-width="1.2"></circle>' +
      '<line x1="-4.3" y1="0" x2="4.3" y2="0" stroke="#e2e8f0" stroke-width="1.1"></line>' +
      '<line x1="0" y1="-4.3" x2="0" y2="4.3" stroke="#e2e8f0" stroke-width="1.1"></line>' +
      '<line x1="-3.1" y1="-3.1" x2="3.1" y2="3.1" stroke="' + trimColor + '" stroke-width="0.9"></line>' +
      '</g>' +
      '<circle cx="0" cy="0" r="1.5" fill="' + trimColor + '"></circle>' +
      '</g>'
    );
  }

  function renderRunningSupercarSVG(sportId, car) {
    const b = car.body;
    const tr = car.trim;
    let silhouette = "";

    if (sportId === "football") {
      silhouette =
        '<path d="M22 14 L17 7 L25 7 L27 14 Z" fill="#0f172a" stroke="' + tr + '" stroke-width="1"></path>' +
        '<line x1="14" y1="7" x2="27" y2="6.5" stroke="' + tr + '" stroke-width="2.2" stroke-linecap="round"></line>' +
        '<path d="M22 27 L24 18 C34 15 44 10 58 10 C72 10 82 14 93 18 L113 21 C117 22 118 25 117 28 L22 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M47 17 C54 12 67 11.5 79 17 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="0.7"></path>' +
        '<path d="M35 23 L92 23" stroke="' + tr + '" stroke-width="1.6"></path>';
    } else if (sportId === "basketball") {
      silhouette =
        '<path d="M19 16 L15 11 L23 12 L25 17 Z" fill="#111827" stroke="' + tr + '" stroke-width="0.9"></path>' +
        '<path d="M20 28 L23 17 L46 15 L63 10.5 L88 16.5 L118 22.5 L115 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M53 16 L64 11.8 L84 16.8 Z" fill="#0b1120"></path>' +
        '<polygon points="58,25 74,18 69,25" fill="#0b1120" stroke="' + tr + '" stroke-width="0.8"></polygon>';
    } else if (sportId === "volleyball") {
      silhouette =
        '<path d="M21 17 L17 13 L23 13.5 Z" fill="' + tr + '"></path>' +
        '<path d="M21 28 C21 20 32 17 47 16 C56 10 71 10 82 16.5 C96 17.5 111 20 117 25.5 L115 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M50 16.5 C58 11.2 70 11.2 79 16.5 Z" fill="#0f172a" stroke="' + tr + '" stroke-width="0.7"></path>' +
        '<path d="M28 22 Q68 18 108 24" fill="none" stroke="' + tr + '" stroke-width="1.2"></path>';
    } else if (sportId === "athletics") {
      silhouette =
        '<polygon points="18,17 14,7 23,8 26,17" fill="#0f172a" stroke="' + tr + '" stroke-width="1"></polygon>' +
        '<polygon points="26,17 58,11 58,17" fill="#111827" stroke="' + tr + '" stroke-width="0.7"></polygon>' +
        '<path d="M19 28 L22 17 L55 15 L66 10 L87 16.5 L119 23 L117 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M58 15.8 L67 11.2 L84 16.5 Z" fill="#090d16"></path>' +
        '<path d="M46 27 C54 18 68 18 74 27" fill="none" stroke="' + tr + '" stroke-width="1.5"></path>';
    } else if (sportId === "shuttlecock") {
      silhouette =
        '<path d="M22 28 L24 18.5 L45 16.5 C55 11 70 11 82 17 L116 22.5 L114 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M52 16.8 C60 12.2 70 12.4 79 17 Z" fill="#0b1120"></path>' +
        '<path d="M68 25 C75 18.5 85 18.5 90 24" fill="#0b1120" stroke="' + tr + '" stroke-width="0.9"></path>';
    } else if (sportId === "aerobics") {
      silhouette =
        '<polygon points="17,17 12,5.5 23,6.5 25,17" fill="#0f172a" stroke="' + tr + '" stroke-width="1.1"></polygon>' +
        '<polygon points="24,16.5 61,9.5 63,16.5" fill="#1e1b4b" stroke="' + tr + '" stroke-width="0.8"></polygon>' +
        '<path d="M19 28 L22 17 L54 15 L66 10 L89 16.5 L119 22.5 L116 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M56 15.8 L66 11.2 L85 16.5 Z" fill="#090d16"></path>' +
        '<line x1="30" y1="23" x2="108" y2="24" stroke="' + tr + '" stroke-width="1.3"></line>';
    } else {
      silhouette =
        '<path d="M21 16.5 L16 10.5 L24 11.5 L26 17 Z" fill="#0f172a" stroke="' + tr + '" stroke-width="1"></path>' +
        '<path d="M21 28 L23 17.5 L48 15.5 C57 10.5 72 10.8 84 16.8 L116 22 L114 28 Z" fill="' + b + '" stroke="#ffffff" stroke-width="0.7"></path>' +
        '<path d="M51 16.2 C59 11.8 71 12 81 16.8 Z" fill="#090d16"></path>' +
        '<path d="M56 25 L75 18.5 L82 25 Z" fill="#0b1120" stroke="' + tr + '" stroke-width="0.8"></path>';
    }

    return (
      '<svg class="tc-runway-car-svg" viewBox="0 0 136 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="70" cy="31.5" rx="44" ry="2.6" fill="' + car.accent + '" opacity="0.48"></ellipse>' +
      '<g class="tc-car-nitro">' +
      '<line x1="-18" y1="18" x2="12" y2="18" stroke="' + car.accent + '" stroke-width="1.4" stroke-linecap="round" opacity="0.65"></line>' +
      '<line x1="-10" y1="23" x2="16" y2="23" stroke="#fde047" stroke-width="1.2" stroke-linecap="round" opacity="0.75"></line>' +
      '<polygon points="2,25.5 21,23 21,27.8" fill="' + car.accent + '"></polygon>' +
      '<polygon points="9,25.5 21,24.1 21,26.8" fill="#fef08a"></polygon>' +
      '</g>' +
      '<polygon points="115,22.5 136,18.5 136,27.5" fill="#fef08a" opacity="0.34"></polygon>' +
      silhouette +
      '<rect x="20" y="20" width="2.8" height="3.2" fill="#ff2a2a"></rect>' +
      '<polygon points="111,21.5 117,22.8 113,24.2" fill="#ffffff"></polygon>' +
      '<line x1="18" y1="28.2" x2="120" y2="28.2" stroke="#0f172a" stroke-width="1.6"></line>' +
      renderWheelSVG(41, 27.5, tr) +
      renderWheelSVG(99, 27.5, tr) +
      '</svg>'
    );
  }

  function renderCarRunwayHTML(sport) {
    const car = getSportSupercar(sport.id);
    return (
      '<div class="tc-car-runway" style="--car-accent:' + car.accent + ';--car-glow:' + car.glow + ';--drive-dur:' + car.dur + ';--drive-delay:' + car.delay + ';">' +
      '<div class="tc-runway-glow"></div>' +
      '<div class="tc-runway-road"></div>' +
      '<div class="tc-runway-hud">' +
      '<span class="tc-runway-model"><span class="tc-runway-badge">' + esc(car.code) + '</span>' + esc(car.model) + '</span>' +
      '<span class="tc-runway-slogan">' + esc(car.tagline) + '</span>' +
      '</div>' +
      '<div class="tc-runway-car-mover">' + renderRunningSupercarSVG(sport.id, car) + '</div>' +
      '</div>'
    );
  }

  function renderSportCarBanner(containerEl, sport) {
    if (!containerEl || !sport) return;
    const lessonCount = window.SportAPI.getLessons().filter(function (l) {
      return l.sportId === sport.id && l.status !== "disabled";
    }).length;
    const pendingCount = window.SportAPI.getPracticeScores().filter(function (sc) {
      return sc.sportId === sport.id && sc.status !== "graded";
    }).length;
    const cardHtml = window.SportApp.renderScenicCard(sport, {
      leftBadge: sport.tag || "2 TIẾT / TUẦN",
      rightBadge: lessonCount + " KỸ THUẬT 3D • " + pendingCount + " CHỜ CHẤM",
      actionsHtml:
        '<a class="btn btn-accent btn-sm" href="teacher-move-video.html?sport=' + encodeURIComponent(sport.id) + '">Xem sân khấu 3D</a>' +
        '<a class="btn btn-glass btn-sm" href="teacher-skill-grading.html?sport=' + encodeURIComponent(sport.id) + '">Chấm điểm môn này</a>'
    });
    containerEl.innerHTML = renderCarRunwayHTML(sport) + cardHtml;
    if (window.SportApp.bindTiltCards) {
      window.SportApp.bindTiltCards(containerEl);
    }
  }

  const SCHOOL_CLASSES = [
    { name: "10A1", grade: "10" },
    { name: "10A2", grade: "10" },
    { name: "11A1", grade: "11" },
    { name: "11A2", grade: "11" },
    { name: "12A1", grade: "12" },
    { name: "12A3", grade: "12" }
  ];

  const ZONE_DRILL_GUIDES = {
    "Giữa sân": "Khu vực trọng tâm thực hành kỹ thuật chính và điều phối nhịp di chuyển hai bên.",
    "Cuối sân": "Vị trí tập kết hàng dọc xuất phát, phát động đà hoặc rèn dứt điểm cuối sân.",
    "Biên trái": "Hành lang bố trí cọc tiêu / cờ lệnh và quan sát sửa tư thế góc ngang trái.",
    "Biên phải": "Khu vực tập kết dụng cụ bổ trợ, luân phiên nhóm chờ tập và tiếp cầu / bóng.",
    "Biên trái & phải": "Trục căng lưới hoặc mốc giới hạn biên an toàn cho các cặp đấu tập đối kháng.",
    "Góc sân": "Điểm đặt mốc di chuyển bước chân 4 góc và khu vực hồi tĩnh giãn cơ."
  };

  function esc(val) {
    return window.SportApp.escapeHtml(val);
  }

  function norm(val) {
    return String(val == null ? "" : val)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  function getGradeFromClass(className) {
    const match = String(className || "").trim().match(/^(10|11|12)/);
    return match ? match[1] : "11";
  }

  function clearFieldError(inputEl) {
    if (!inputEl) return;
    inputEl.classList.remove("is-invalid");
    const parent = inputEl.parentElement;
    if (!parent) return;
    parent.querySelectorAll(".tc-field-error").forEach(function (el) {
      el.remove();
    });
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    clearFieldError(inputEl);
    inputEl.classList.add("is-invalid");
    const err = document.createElement("span");
    err.className = "tc-field-error";
    err.textContent = message;
    if (inputEl.parentElement) {
      inputEl.parentElement.appendChild(err);
    }
  }

  function showFormAlert(alertEl, message) {
    if (!alertEl) return;
    if (!message) {
      alertEl.textContent = "";
      alertEl.classList.remove("show");
      return;
    }
    alertEl.textContent = message;
    alertEl.classList.add("show");
  }

  function clearFormErrors(formEl, alertEl) {
    if (formEl) {
      formEl.querySelectorAll(".is-invalid").forEach(function (el) {
        el.classList.remove("is-invalid");
      });
      formEl.querySelectorAll(".tc-field-error").forEach(function (el) {
        el.remove();
      });
    }
    showFormAlert(alertEl, "");
  }

  function focusFirstInvalid(formEl) {
    if (!formEl) return;
    const first = formEl.querySelector(".is-invalid");
    if (first && typeof first.focus === "function") {
      first.focus();
      first.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function bindLiveValidationClear(formEl, alertEl) {
    if (!formEl) return;
    const handler = function (e) {
      const target = e.target;
      if (target && target.classList && target.classList.contains("is-invalid")) {
        if (String(target.value || "").trim().length > 0) {
          clearFieldError(target);
        }
        if (!formEl.querySelector(".is-invalid")) {
          showFormAlert(alertEl, "");
        }
      }
    };
    formEl.addEventListener("input", handler);
    formEl.addEventListener("change", handler);
  }

  function setElementsVisible(els, visible) {
    (els || []).forEach(function (el) {
      if (!el) return;
      el.style.display = visible ? "" : "none";
    });
  }

  function runWithState(opts) {
    const host = opts.stateHost;
    const contentEls = opts.contentEls || [];
    const delayMs = typeof opts.delayMs === "number" ? opts.delayMs : 220;

    if (!host) {
      opts.onRender();
      return;
    }

    if (delayMs > 0) {
      setElementsVisible(contentEls, false);
      host.innerHTML =
        '<div class="tc-loading-state" role="status" aria-live="polite">' +
        '<div class="tc-spinner"></div>' +
        '<strong>' + esc(opts.loadingText || "Đang tải và đồng bộ dữ liệu từ SportAPI...") + '</strong>' +
        '<div class="tc-skeleton-stack">' +
        '<div class="tc-skeleton-bar"></div>' +
        '<div class="tc-skeleton-bar short"></div>' +
        '</div>' +
        '</div>';
    }

    const execute = function () {
      try {
        if (opts.forceError) {
          throw new Error(opts.errorMessage || "Không thể kết nối nguồn dữ liệu Mock API (SportAPI). Vui lòng kiểm tra kết nối và thử lại.");
        }
        if (!window.SportAPI) {
          throw new Error("Không tìm thấy module window.SportAPI trên trình duyệt.");
        }
        host.innerHTML = "";
        setElementsVisible(contentEls, true);
        opts.onRender();
      } catch (err) {
        setElementsVisible(contentEls, false);
        host.innerHTML =
          '<div class="tc-error-state" role="alert">' +
          '<h4>Không thể tải dữ liệu phân hệ Giáo viên</h4>' +
          '<p>' + esc(err && err.message ? err.message : "Đã xảy ra lỗi không xác định khi truy xuất dữ liệu.") + '</p>' +
          '<button type="button" class="btn btn-primary btn-sm tc-btn-retry">Thử lại nạp dữ liệu</button>' +
          '</div>';
        const retryBtn = host.querySelector(".tc-btn-retry");
        if (retryBtn) {
          retryBtn.addEventListener("click", function () {
            if (typeof opts.onRetry === "function") {
              opts.onRetry();
            }
          });
        }
      }
    };

    if (delayMs > 0) {
      window.setTimeout(execute, delayMs);
    } else {
      execute();
    }
  }

  function mountInteractiveCourt(stageEl, eqListEl, tooltipEl, sport, courtNote) {
    if (!stageEl || !sport) return;
    const court = sport.court || {
      type: sport.id || "badminton",
      length: 13.4,
      width: 6.1,
      surface: "Sân tiêu chuẩn trường THPT",
      equipment: []
    };
    const eqList = Array.isArray(court.equipment) ? court.equipment : [];
    stageEl.innerHTML = window.SportAPI.renderCourtSVG(court, sport.name);

    function activateMarker(idx) {
      const markers = stageEl.querySelectorAll(".court-marker");
      markers.forEach(function (m) {
        m.classList.toggle("is-active", Number(m.getAttribute("data-eq-idx")) === idx);
      });
      if (eqListEl) {
        eqListEl.querySelectorAll(".tc-eq-item").forEach(function (btn) {
          btn.classList.toggle("is-active", Number(btn.getAttribute("data-eq-idx")) === idx);
        });
      }

      if (!tooltipEl) return;
      const eq = eqList[idx];
      if (!eq) {
        tooltipEl.innerHTML =
          '<div class="tc-court-tooltip-head">' +
          '<span class="tc-court-tooltip-title">Sơ đồ ' + esc(sport.name) + ' (' + esc(court.length + "m × " + court.width + "m") + ')</span>' +
          '<span class="tc-court-tooltip-zone">' + esc(court.surface || "Sân thực hành") + '</span>' +
          '</div>' +
          '<div class="tc-court-tooltip-body">Môn học này chưa khai báo điểm thiết bị cụ thể trên mặt sân.</div>';
        return;
      }

      const guide = ZONE_DRILL_GUIDES[eq.zone] || "Vị trí triển khai bài tập kỹ thuật và kiểm tra thực hành theo nhóm.";
      const coordInfo = (typeof eq.x === "number" && typeof eq.y === "number")
        ? "Tọa độ sơ đồ (" + eq.x + ", " + eq.y + ")"
        : "Bố trí theo vùng chuẩn";
      const noteText = String(courtNote || "").trim();

      tooltipEl.innerHTML =
        '<div class="tc-court-tooltip-head">' +
        '<span class="tc-court-tooltip-title">Vị trí #' + (idx + 1) + ': ' + esc(eq.name) + ' (SL: ' + esc(eq.qty) + ')</span>' +
        '<span class="tc-court-tooltip-zone">' + esc(eq.zone || "Trên sân") + ' • ' + esc(coordInfo) + '</span>' +
        '</div>' +
        '<div class="tc-court-tooltip-body">' +
        '<div><strong>Hướng dẫn đội hình Tiết 2:</strong> ' + esc(guide) + '</div>' +
        (noteText ? '<div class="mt-12"><strong>Ghi chú giáo viên:</strong> ' + esc(noteText) + '</div>' : '') +
        '</div>';
    }

    if (eqListEl) {
      if (!eqList.length) {
        eqListEl.innerHTML = '<div class="empty-state">Chưa có danh mục dụng cụ cho sân này.</div>';
      } else {
        eqListEl.innerHTML = eqList.map(function (eq, idx) {
          return (
            '<button type="button" class="tc-eq-item" data-eq-idx="' + idx + '">' +
            '<span class="tc-eq-num">' + (idx + 1) + '</span>' +
            '<span class="tc-eq-info">' +
            '<strong>' + esc(eq.name) + '</strong>' +
            '<span>Số lượng: ' + esc(eq.qty) + ' • Vị trí: ' + esc(eq.zone) + '</span>' +
            '</span>' +
            '</button>'
          );
        }).join("");

        eqListEl.querySelectorAll(".tc-eq-item").forEach(function (btn) {
          const idx = Number(btn.getAttribute("data-eq-idx"));
          btn.addEventListener("mouseenter", function () { activateMarker(idx); });
          btn.addEventListener("click", function () { activateMarker(idx); });
        });
      }
    }

    stageEl.querySelectorAll(".court-marker").forEach(function (marker) {
      const idx = Number(marker.getAttribute("data-eq-idx"));
      marker.setAttribute("tabindex", "0");
      marker.setAttribute("role", "button");
      if (eqList[idx]) {
        marker.setAttribute("aria-label", "Vị trí " + (idx + 1) + ": " + eqList[idx].name);
      }
      marker.addEventListener("mouseenter", function () { activateMarker(idx); });
      marker.addEventListener("click", function () { activateMarker(idx); });
      marker.addEventListener("focus", function () { activateMarker(idx); });
    });

    activateMarker(0);
  }

  function getPlanStatusMeta(status) {
    if (status === "archived") return { key: "archived", label: "Đã lưu trữ", badgeCls: "tc-badge-archived", cardCls: "is-archived" };
    if (status === "cancelled") return { key: "cancelled", label: "Đã hủy", badgeCls: "tc-badge-cancelled", cardCls: "is-cancelled" };
    return { key: "active", label: "Đang áp dụng", badgeCls: "tc-badge-active", cardCls: "is-active" };
  }

  function getLessonStatusMeta(status) {
    if (status === "disabled") return { key: "disabled", label: "Đã vô hiệu hóa", badgeCls: "tc-badge-disabled" };
    return { key: "active", label: "Đang hoạt động", badgeCls: "tc-badge-active" };
  }

  function collectAllClassRecords() {
    const map = {};
    SCHOOL_CLASSES.forEach(function (c) {
      map[c.name] = { className: c.name, grade: c.grade };
    });

    window.SportAPI.getUsers().forEach(function (u) {
      if (u.role === "student" && u.className) {
        const cn = String(u.className).trim();
        if (cn && !map[cn]) {
          map[cn] = { className: cn, grade: String(u.grade || getGradeFromClass(cn)) };
        }
      }
    });

    window.SportAPI.getPracticeScores().forEach(function (sc) {
      const cn = String(sc.className || "").trim();
      if (cn && !map[cn]) {
        map[cn] = { className: cn, grade: getGradeFromClass(cn) };
      }
    });

    return Object.keys(map).sort().map(function (k) { return map[k]; });
  }

  function initTeacherDashboard() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-dashboard", "Tổng quan giảng dạy");

    const searchEl = document.getElementById("tc-dash-search");
    const filterSportEl = document.getElementById("tc-dash-filter-sport");
    const filterStatusEl = document.getElementById("tc-dash-filter-status");
    const resetBtn = document.getElementById("tc-dash-reset-filter");
    const refreshBtn = document.getElementById("tc-dash-refresh");
    const simErrorBtn = document.getElementById("tc-dash-sim-error");
    const classStateHost = document.getElementById("tc-class-state-host");
    const classGridEl = document.getElementById("tc-class-activity-grid");
    const tableStateHost = document.getElementById("tc-dash-table-state");
    const tableWrapEl = document.getElementById("tc-dash-table-wrap");
    const tbody = document.getElementById("tc-recent-submissions");
    const countEl = document.getElementById("tc-dash-count");

    const welcomeTitle = document.getElementById("tc-welcome-title");
    const welcomeMeta = document.getElementById("tc-welcome-meta");
    if (welcomeTitle) welcomeTitle.textContent = String(user.name || "Giáo viên").toUpperCase();
    if (welcomeMeta) {
      welcomeMeta.textContent = (user.department || "Tổ Thể dục") + " • Phụ trách: " + (user.className || "Khối THPT") + " • Định mức chuẩn 2 tiết / tuần";
    }

    const sports = window.SportAPI.getSports();
    if (filterSportEl) {
      filterSportEl.innerHTML = '<option value="all">Tất cả 7 môn</option>' + sports.map(function (s) {
        return '<option value="' + s.id + '">' + esc(s.name) + '</option>';
      }).join("");
    }

    function updateKpis() {
      const users = window.SportAPI.getUsers();
      const students = users.filter(function (u) { return u.role === "student"; });
      const scores = window.SportAPI.getPracticeScores();
      const pending = scores.filter(function (s) { return s.status !== "graded" && s.status !== "rejected"; });
      const activePlans = window.SportAPI.getLessonPlans().filter(function (p) {
        return (p.status || "active") === "active";
      });
      const tournaments = window.SportAPI.getTournaments().filter(function (t) {
        return t.status !== "Đã hủy";
      });

      document.getElementById("tc-stat-students").textContent = students.length;
      document.getElementById("tc-stat-pending").textContent = pending.length;
      document.getElementById("tc-stat-plans").textContent = activePlans.length;
      document.getElementById("tc-stat-tournaments").textContent = tournaments.length;
    }

    function aggregateClassStats() {
      const users = window.SportAPI.getUsers().filter(function (u) { return u.role === "student"; });
      const scores = window.SportAPI.getPracticeScores();
      const logs = window.SportAPI.getTrainingLogs();
      const classes = collectAllClassRecords();

      return classes.map(function (cls) {
        const stuInClass = users.filter(function (u) { return String(u.className).trim() === cls.className; });
        const stuIds = stuInClass.map(function (u) { return u.id; });
        const classScores = scores.filter(function (sc) {
          return String(sc.className).trim() === cls.className || stuIds.indexOf(sc.studentId) !== -1;
        });
        const classLogs = logs.filter(function (lg) {
          return stuIds.indexOf(lg.studentId) !== -1;
        });
        const totalMinutes = classLogs.reduce(function (sum, lg) {
          return sum + (Number(lg.durationMin) || 0);
        }, 0) + classScores.reduce(function (sum, sc) {
          return sum + Math.round((Number(sc.durationSec) || 0) / 60);
        }, 0);
        const gradedOrSelf = classScores.filter(function (sc) { return sc.status !== "rejected"; });
        const avgVal = gradedOrSelf.length
          ? (gradedOrSelf.reduce(function (sum, sc) {
              return sum + (sc.teacherScore != null ? Number(sc.teacherScore) : Number(sc.selfScore));
            }, 0) / gradedOrSelf.length)
          : 0;
        const targetMinutes = Math.max(1, stuInClass.length || 1) * 30;
        const activityPct = Math.min(100, Math.round(((totalMinutes / targetMinutes) * 55) + (classScores.length * 18)));
        return {
          className: cls.className,
          grade: cls.grade,
          studentCount: stuInClass.length,
          scoreCount: classScores.length,
          totalMinutes: totalMinutes,
          avgVal: avgVal,
          activityPct: activityPct
        };
      }).filter(function (item) {
        return item.studentCount > 0 || item.scoreCount > 0 || item.totalMinutes > 0;
      });
    }

    function renderClassActivity() {
      if (!classGridEl) return;
      const stats = aggregateClassStats();

      if (!stats.length) {
        classGridEl.innerHTML = '<div class="empty-state">Chưa có lớp học nào có học sinh hoặc dữ liệu tập luyện để thống kê.</div>';
        return;
      }

      classGridEl.innerHTML = stats.map(function (st) {
        const statusBadge = st.activityPct >= 70
          ? '<span class="badge tc-badge-active">Tích cực (' + st.activityPct + '%)</span>'
          : (st.activityPct >= 35
              ? '<span class="badge tc-badge-pending">Đạt chuẩn (' + st.activityPct + '%)</span>'
              : '<span class="badge tc-badge-disabled">Cần đôn đốc (' + st.activityPct + '%)</span>');

        return (
          '<div class="tc-class-card">' +
          '<div class="tc-class-card-head">' +
          '<span class="tc-class-title">Lớp ' + esc(st.className) + ' <span class="text-sm text-muted">(Khối ' + esc(st.grade) + ')</span></span>' +
          statusBadge +
          '</div>' +
          '<div class="tc-progress-bar" aria-label="Mức độ tập luyện lớp ' + esc(st.className) + '">' +
          '<div class="tc-progress-fill" style="width:' + st.activityPct + '%;"></div>' +
          '</div>' +
          '<div class="tc-class-metrics">' +
          '<div class="tc-class-metric"><strong>' + st.studentCount + '</strong><span>Học sinh</span></div>' +
          '<div class="tc-class-metric"><strong>' + st.scoreCount + ' bài</strong><span>Thực hành</span></div>' +
          '<div class="tc-class-metric"><strong>' + (st.scoreCount ? st.avgVal.toFixed(1) : "--") + '</strong><span>ĐTB kỹ thuật</span></div>' +
          '</div>' +
          '<div class="text-sm text-muted">Tổng thời lượng tự tập ghi nhận: <strong>' + st.totalMinutes + ' phút</strong></div>' +
          '</div>'
        );
      }).join("");
    }

    function renderSubmissionsTable() {
      if (!tbody) return;
      const allScores = window.SportAPI.getPracticeScores();
      const kw = norm(searchEl ? searchEl.value : "");
      const fSp = filterSportEl ? filterSportEl.value : "all";
      const fSt = filterStatusEl ? filterStatusEl.value : "all";
      const currentSports = window.SportAPI.getSports();

      const filtered = allScores.filter(function (sc) {
        const sp = currentSports.find(function (x) { return x.id === sc.sportId; });
        const matchSp = fSp === "all" || sc.sportId === fSp;
        const matchSt = fSt === "all"
          || (fSt === "graded" && sc.status === "graded")
          || (fSt === "rejected" && sc.status === "rejected")
          || (fSt === "pending" && sc.status !== "graded" && sc.status !== "rejected");
        if (!matchSp || !matchSt) return false;
        if (!kw) return true;
        const haystack = norm([sc.studentName, sc.className, sc.lessonTitle, sp ? sp.name : sc.sportId].join(" "));
        return haystack.indexOf(kw) !== -1;
      });

      if (countEl) {
        countEl.textContent = "Hiển thị " + filtered.length + " / " + allScores.length + " bài nộp";
      }

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Không tìm thấy bài tự tập nào khớp với từ khóa hoặc bộ lọc hiện tại.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map(function (sc) {
        const sp = currentSports.find(function (x) { return x.id === sc.sportId; });
        const badge = sc.status === "graded"
          ? '<span class="badge tc-badge-active">Hoàn thành (' + Number(sc.teacherScore).toFixed(1) + ')</span>'
          : (sc.status === "rejected"
              ? '<span class="badge tc-badge-rejected">Bị từ chối</span>'
              : '<span class="badge tc-badge-pending">Đang chờ chấm</span>');
        const btnLabel = sc.status === "graded" ? "Xem / Sửa" : (sc.status === "rejected" ? "Chấm lại" : "Chấm ngay");
        return (
          '<tr>' +
          '<td><strong>' + esc(sc.studentName) + '</strong><div class="text-sm text-muted">Lớp ' + esc(sc.className) + ' • ' + esc(sc.date || "") + '</div></td>' +
          '<td>' + esc(sp ? sp.name : sc.sportId) + '</td>' +
          '<td>' + esc(sc.lessonTitle) + '</td>' +
          '<td><strong>' + Number(sc.selfScore).toFixed(1) + '</strong></td>' +
          '<td>' + badge + '</td>' +
          '<td><a class="btn btn-soft btn-sm" href="teacher-skill-grading.html?id=' + encodeURIComponent(sc.id) + '">' + btnLabel + '</a></td>' +
          '</tr>'
        );
      }).join("");
    }

    function renderClassChart() {
      const canvas = document.getElementById("tc-class-chart");
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext("2d");
      const data = aggregateClassStats().map(function (st) {
        return {
          label: "Lớp " + st.className,
          avg: Math.round(st.avgVal * 10) / 10,
          act: Math.round((st.activityPct / 10) * 10) / 10
        };
      });

      const dpr = window.devicePixelRatio || 1;
      const cssW = Math.max(540, canvas.parentElement ? canvas.parentElement.clientWidth - 24 : 860);
      const cssH = 290;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.clearRect(0, 0, cssW, cssH);
      const padL = 44;
      const padR = 20;
      const padT = 26;
      const padB = 46;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;

      ctx.font = "600 12px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let g = 0; g <= 5; g += 1) {
        const val = g * 2;
        const y = padT + plotH - (val / 10) * plotH;
        ctx.strokeStyle = "rgba(148,163,184,0.32)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(cssW - padR, y);
        ctx.stroke();
        ctx.fillStyle = "#64748b";
        ctx.fillText(String(val), padL - 8, y);
      }

      if (!data.length) {
        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.fillText("Chưa có dữ liệu lớp học để vẽ biểu đồ.", cssW / 2, cssH / 2);
        return;
      }

      const groupW = plotW / data.length;
      const barW = Math.min(28, Math.max(12, groupW * 0.28));
      const gap = 6;

      data.forEach(function (d, idx) {
        const cx = padL + groupW * idx + groupW / 2;
        const hAvg = (Math.min(10, d.avg) / 10) * plotH;
        const hAct = (Math.min(10, d.act) / 10) * plotH;
        const x1 = cx - barW - gap / 2;
        const x2 = cx + gap / 2;
        const y1 = padT + plotH - hAvg;
        const y2 = padT + plotH - hAct;

        ctx.fillStyle = "#ec4899";
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x1, y1, barW, hAvg, [6, 6, 0, 0]) : ctx.rect(x1, y1, barW, hAvg);
        ctx.fill();

        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x2, y2, barW, hAct, [6, 6, 0, 0]) : ctx.rect(x2, y2, barW, hAct);
        ctx.fill();

        ctx.fillStyle = "#be185d";
        ctx.font = "700 11px 'Be Vietnam Pro', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(d.avg.toFixed(1), x1 + barW / 2, y1 - 4);

        ctx.fillStyle = "#0369a1";
        ctx.fillText(d.act.toFixed(1), x2 + barW / 2, y2 - 4);

        ctx.fillStyle = "#0f172a";
        ctx.font = "700 12px 'Be Vietnam Pro', sans-serif";
        ctx.textBaseline = "top";
        ctx.fillText(d.label, cx, padT + plotH + 12);
      });
    }

    function renderGarageGrid() {
      const grid = document.getElementById("tc-garage-grid");
      if (!grid) return;
      const allSports = window.SportAPI.getSports();
      const allLessons = window.SportAPI.getLessons();

      grid.innerHTML = allSports.map(function (sp) {
        const count = allLessons.filter(function (l) {
          return l.sportId === sp.id && l.status !== "disabled";
        }).length;
        const scenicHtml = window.SportApp.renderScenicCard(sp, {
          leftBadge: sp.tag || "GDTC THPT",
          rightBadge: count + " kỹ thuật 3D",
          actionsHtml:
            '<a class="btn btn-accent btn-sm" href="teacher-move-video.html?sport=' + encodeURIComponent(sp.id) + '">Xem sân khấu 3D</a>' +
            '<a class="btn btn-glass btn-sm" href="teacher-lesson-plan.html?sport=' + encodeURIComponent(sp.id) + '">Xem sơ đồ sân</a>'
        });
        return (
          '<div class="tc-sport-slot">' +
          renderCarRunwayHTML(sp) +
          scenicHtml +
          '</div>'
        );
      }).join("");

      if (window.SportApp.bindTiltCards) {
        window.SportApp.bindTiltCards(grid);
      }

      const proHero = document.getElementById("tc-pro-hero");
      const carMover = document.getElementById("tc-hero-car-mover");
      const plate = document.getElementById("tc-hero-plate");
      const plateBack = document.getElementById("tc-hero-plate-back");
      const carShadow = document.getElementById("tc-hero-car-shadow");
      if (proHero && carMover && !proHero._tcParallaxBound) {
        proHero._tcParallaxBound = true;
        proHero.addEventListener("pointermove", function (e) {
          if (window.innerWidth <= 1080) return;
          const r = proHero.getBoundingClientRect();
          const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
          const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
          const tx = (-nx * 28).toFixed(1);
          const ty = (-ny * 16).toFixed(1);
          const ry = (nx * 11).toFixed(2);
          const rx = (-ny * 7.5).toFixed(2);
          carMover.style.transform = "perspective(1200px) translate3d(" + tx + "px," + ty + "px,36px) rotateY(" + ry + "deg) rotateX(" + rx + "deg)";
          if (plate) {
            plate.style.transform = "skewX(-16deg) translate3d(" + (nx * 16).toFixed(1) + "px," + (ny * 10).toFixed(1) + "px,-18px)";
          }
          if (plateBack) {
            plateBack.style.transform = "skewX(-16deg) translate3d(" + (nx * 26).toFixed(1) + "px," + (ny * 16).toFixed(1) + "px,-34px)";
          }
          if (carShadow) {
            carShadow.style.transform = "rotate(-3deg) translate3d(" + (-nx * 18).toFixed(1) + "px," + (-ny * 6).toFixed(1) + "px,0)";
          }
        });
        proHero.addEventListener("pointerleave", function () {
          carMover.style.transform = "";
          if (plate) plate.style.transform = "";
          if (plateBack) plateBack.style.transform = "";
          if (carShadow) carShadow.style.transform = "";
        });
      }
    }

    function loadDashboard(delayMs, forceError) {
      updateKpis();
      renderGarageGrid();
      runWithState({
        stateHost: classStateHost,
        contentEls: [classGridEl],
        delayMs: delayMs,
        forceError: forceError,
        loadingText: "Đang tổng hợp độ tập luyện các lớp...",
        onRender: function () {
          renderClassActivity();
          renderClassChart();
        },
        onRetry: function () {
          loadDashboard(240, false);
          window.SportApp.toast("Đã khôi phục kết nối dữ liệu bảng điều khiển.");
        }
      });

      runWithState({
        stateHost: tableStateHost,
        contentEls: [tableWrapEl],
        delayMs: delayMs,
        forceError: forceError,
        loadingText: "Đang tải danh sách bài tự tập gần đây...",
        onRender: renderSubmissionsTable,
        onRetry: function () {
          loadDashboard(240, false);
          window.SportApp.toast("Đã tải lại danh sách bài nộp học sinh.");
        }
      });
    }

    if (searchEl) searchEl.addEventListener("input", renderSubmissionsTable);
    if (filterSportEl) filterSportEl.addEventListener("change", renderSubmissionsTable);
    if (filterStatusEl) filterStatusEl.addEventListener("change", renderSubmissionsTable);
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (searchEl) searchEl.value = "";
        if (filterSportEl) filterSportEl.value = "all";
        if (filterStatusEl) filterStatusEl.value = "all";
        renderSubmissionsTable();
      });
    }
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        loadDashboard(240, false);
        window.SportApp.toast("Đã làm mới số liệu tổng quan giảng dạy.");
      });
    }
    if (simErrorBtn) {
      simErrorBtn.addEventListener("click", function () {
        loadDashboard(200, true);
      });
    }

    loadDashboard(0, false);
    window.addEventListener("resize", renderClassChart);
  }

  function extractLessonNumber(text, fallbackNum) {
    const str = String(text || "");
    const mBai = str.match(/Bài\s+(\d+)/i);
    if (mBai) return Number(mBai[1]);
    const mTuan = str.match(/Tuần\s+(\d+)/i);
    if (mTuan) return Number(mTuan[1]);
    const mId = str.match(/_(\d+)$/);
    if (mId) return Number(mId[1]);
    return fallbackNum || 1;
  }

  function getCurriculumStageMeta(weekNum) {
    const w = Number(weekNum) || 1;
    if (w <= 2) return { key: "foundation", label: "Làm quen & Tư thế", short: "Làm quen", pillCls: "tc-stage-foundation", wkCls: "tc-wk-foundation" };
    if (w <= 6) return { key: "core", label: "Kỹ thuật nền tảng", short: "Nền tảng", pillCls: "tc-stage-core", wkCls: "tc-wk-core" };
    if (w <= 8) return { key: "advanced", label: "Mở rộng & Nâng cao", short: "Nâng cao", pillCls: "tc-stage-advanced", wkCls: "tc-wk-advanced" };
    return { key: "mastery", label: "Tổ hợp & Kiểm tra", short: "Tổ hợp & KT", pillCls: "tc-stage-mastery", wkCls: "tc-wk-mastery" };
  }

  function classifySegmentType(clause, fallbackType) {
    const s = norm(clause);
    if (/hoi tinh|gian co|tha long|dieu hoa|on dinh nhip/.test(s)) return { type: "cool", tag: "HT" };
    if (/tong duyet/.test(s)) return { type: "drill", tag: "TH" };
    if (/3d|mo phong|video/.test(s)) return { type: "video", tag: "3D" };
    if (/cham diem|cham thuc hanh|cham ky thuat|tu cham|gv cham|danh gia|kiem tra|nhan xet|tong ket|do thanh tich|xep loai|sua loi|chinh sua|binh chon/.test(s)) return { type: "assess", tag: "ĐG" };
    if (/khoi dong|lam nong|xoay khop|ep deo|pho bien luat|he thong luat|chinh khoang cach/.test(s)) return { type: "warmup", tag: "KĐ" };
    if (/thuc hanh|tap |bo tri|dau tap|bieu dien|chia cap|chia nhom|thi dau|chay thu|to chuc|dat moc|cang day|thu hep|ke vach|tang cu ly|lui ra|hoan thien|rap |tinh chinh/.test(s)) return { type: "drill", tag: "TH" };
    return { type: fallbackType || "drill", tag: fallbackType === "warmup" ? "KĐ" : (fallbackType === "cool" ? "HT" : "TH") };
  }

  function segmentStyleCls(type) {
    if (type === "warmup") return "tc-seg-warmup";
    if (type === "video") return "tc-seg-video";
    if (type === "assess") return "tc-seg-assess";
    if (type === "cool") return "tc-seg-cool";
    return "tc-seg-main";
  }

  function parseSessionSegments(text, isSession1) {
    const raw = String(text || "");
    const found = [];
    const parts = raw.split(/\.(?!\d)|[!?]+/);
    parts.forEach(function (part) {
      const sentence = part.trim();
      if (!sentence) return;
      const parenRe = /\(([^)]*)\)/g;
      let pm;
      while ((pm = parenRe.exec(sentence)) !== null) {
        const inside = pm[1].trim();
        if (!/^\d+\s*phút$/i.test(inside)) continue;
        const mins = Number(inside.match(/(\d+)/)[1]);
        if (!mins || mins > 45) continue;
        const clsInfo = classifySegmentType(sentence, isSession1 ? "drill" : "drill");
        found.push({
          type: clsInfo.type,
          tag: clsInfo.tag,
          cls: segmentStyleCls(clsInfo.type),
          minutes: mins
        });
      }
    });

    if (!found.length) {
      return isSession1
        ? [
            { type: "warmup", tag: "KĐ", cls: "tc-seg-warmup", minutes: 6 },
            { type: "video", tag: "3D", cls: "tc-seg-video", minutes: 14 },
            { type: "drill", tag: "TH", cls: "tc-seg-main", minutes: 25 }
          ]
        : [
            { type: "drill", tag: "TH", cls: "tc-seg-main", minutes: 27 },
            { type: "assess", tag: "ĐG", cls: "tc-seg-assess", minutes: 13 },
            { type: "cool", tag: "HT", cls: "tc-seg-cool", minutes: 5 }
          ];
    }

    const total = found.reduce(function (sum, seg) { return sum + seg.minutes; }, 0);
    if (total !== 45 && total > 0) {
      let running = 0;
      const scaled = found.map(function (seg, idx) {
        if (idx === found.length - 1) {
          return Object.assign({}, seg, { minutes: Math.max(2, 45 - running) });
        }
        const m = Math.max(2, Math.round((seg.minutes / total) * 45));
        running += m;
        return Object.assign({}, seg, { minutes: m });
      });
      return scaled;
    }
    return found;
  }

  function renderTimelineBarHtml(segments) {
    const list = Array.isArray(segments) && segments.length ? segments : [
      { tag: "KĐ", cls: "tc-seg-warmup", minutes: 7 },
      { tag: "TH", cls: "tc-seg-main", minutes: 31 },
      { tag: "HT", cls: "tc-seg-cool", minutes: 7 }
    ];
    return list.map(function (seg) {
      const pct = ((seg.minutes / 45) * 100).toFixed(1);
      const label = seg.minutes >= 5 ? (seg.tag + " " + seg.minutes + "'") : (seg.minutes + "'");
      return '<span class="tc-timeline-seg ' + seg.cls + '" style="width:' + pct + '%;" title="' + esc(seg.tag) + ': ' + seg.minutes + ' phút">' + esc(label) + '</span>';
    }).join("");
  }

  function getDefaultCourtFormation(sportId, weekNum) {
    const w = Number(weekNum) || 1;
    if (sportId === "badminton") {
      if (w === 1) {
        return {
          note: "Chia 2 hàng đối diện cuối sân cách lưới 3m, mỗi cặp kiểm tra grip chữ V và tâng cầu nhẹ.",
          pins: [
            { type: "student", x: 130, y: 100, label: "H1" },
            { type: "student", x: 130, y: 190, label: "H2" },
            { type: "student", x: 390, y: 100, label: "H3" },
            { type: "student", x: 390, y: 190, label: "H4" },
            { type: "ball", x: 165, y: 145, label: "B" }
          ]
        };
      }
      if (w === 2) {
        return {
          note: "Đặt 4 cọc ở 4 góc sân nửa bên trái, học sinh xuất phát từ tâm chạy bóng (shadow footwork) và hồi vị.",
          pins: [
            { type: "student", x: 150, y: 145, label: "H1" },
            { type: "cone", x: 76, y: 66, label: "C1" },
            { type: "cone", x: 224, y: 66, label: "C2" },
            { type: "cone", x: 76, y: 224, label: "C3" },
            { type: "cone", x: 224, y: 224, label: "C4" }
          ]
        };
      }
      if (w === 3 || w === 4 || w === 8) {
        return {
          note: "Cặp đôi đứng gần vạch giao cầu ngắn/sau để rèn giao cầu thấp – cao hoặc bỏ nhỏ sát băng lưới.",
          pins: [
            { type: "student", x: 196, y: 108, label: "H1" },
            { type: "student", x: 324, y: 182, label: "H2" },
            { type: "cone", x: 300, y: 112, label: "C1" },
            { type: "cone", x: 432, y: 182, label: "C2" },
            { type: "ball", x: 256, y: 145, label: "B" }
          ]
        };
      }
      if (w === 5 || w === 6 || w === 7) {
        return {
          note: "Bố trí 1 bạn cấp cầu giữa sân, 1 bạn phông/bung/đánh trái tay từ vạch biên sau về mục tiêu đối diện.",
          pins: [
            { type: "student", x: 102, y: 145, label: "H1" },
            { type: "student", x: 368, y: 145, label: "H2" },
            { type: "cone", x: 432, y: 80, label: "C1" },
            { type: "cone", x: 432, y: 210, label: "C2" },
            { type: "ball", x: 260, y: 145, label: "B" }
          ]
        };
      }
      return {
        note: w === 9
          ? "Phông cầu cao vào giữa sân trái để học sinh bật nhảy đập Smash cắm vào 2 vùng mục tiêu bên phải."
          : "Đội hình thi đấu đơn/đôi tiêu chuẩn chạm 21 điểm, giữ rõ ranh giới vạch biên đơn và đôi.",
        pins: [
          { type: "student", x: 120, y: 112, label: "H1" },
          { type: "student", x: 120, y: 182, label: "H2" },
          { type: "student", x: 392, y: 112, label: "H3" },
          { type: "student", x: 392, y: 182, label: "H4" },
          { type: "ball", x: 260, y: 145, label: "B" }
        ]
      };
    }

    if (sportId === "football") {
      if (w <= 3) {
        return {
          note: w === 1
            ? "Xếp 4 nón chữ T/Z để chạy tăng tốc 10m – phanh dừng – trượt ngang không chéo chân."
            : "Dẫn bóng luồn 4 cọc tiêu đặt cách nhau 1.5–2m bằng lòng trong và mu trong/mu ngoài.",
          pins: [
            { type: "student", x: 96, y: 145, label: "H1" },
            { type: "cone", x: 170, y: 108, label: "C1" },
            { type: "cone", x: 245, y: 182, label: "C2" },
            { type: "cone", x: 320, y: 108, label: "C3" },
            { type: "cone", x: 395, y: 182, label: "C4" },
            { type: "ball", x: 128, y: 145, label: "B" }
          ]
        };
      }
      if (w <= 7) {
        return {
          note: "Chia cặp đối diện cự ly 8–15m qua cổng 2 cọc tiêu giữa sân để đỡ hãm bước một và chuyền chính xác.",
          pins: [
            { type: "student", x: 110, y: 145, label: "H1" },
            { type: "student", x: 405, y: 145, label: "H2" },
            { type: "cone", x: 260, y: 106, label: "C1" },
            { type: "cone", x: 260, y: 184, label: "C2" },
            { type: "ball", x: 210, y: 145, label: "B" }
          ]
        };
      }
      return {
        note: w === 8
          ? "Đặt bóng cự ly 9m trước vòng cấm để sút mu chính diện vào 2 góc cầu môn (đảm bảo an toàn phía sau lưới)."
          : (w === 9
              ? "Tổ 3 người: H1 che chắn – H2 bật tường quanh hậu vệ áp sát C1 rồi bứt tốc nhận lại bóng."
              : "Đấu tập 3v3/5v5 trên sân cỏ mini, áp dụng nghiêm luật cấm xoạc bóng và đá biên."),
        pins: w === 8
          ? [
              { type: "student", x: 318, y: 145, label: "H1" },
              { type: "ball", x: 348, y: 145, label: "B" },
              { type: "cone", x: 454, y: 120, label: "C1" },
              { type: "cone", x: 454, y: 170, label: "C2" },
              { type: "student", x: 250, y: 214, label: "H2" }
            ]
          : [
              { type: "student", x: 145, y: 125, label: "H1" },
              { type: "student", x: 230, y: 205, label: "H2" },
              { type: "student", x: 382, y: 145, label: "H3" },
              { type: "cone", x: 295, y: 128, label: "C1" },
              { type: "ball", x: 205, y: 158, label: "B" }
            ]
      };
    }

    if (sportId === "basketball") {
      if (w <= 4) {
        return {
          note: w === 1
            ? "Xếp đội hình trượt ngang phòng thủ dọc đường biên hình thang (lane slide), tránh chéo chân."
            : "Dẫn bóng Crossover qua 3 cọc tiêu chữ Z rồi dừng 2 bước xoay chân trụ (pivot).",
          pins: [
            { type: "student", x: 108, y: 145, label: "H1" },
            { type: "cone", x: 185, y: 98, label: "C1" },
            { type: "cone", x: 260, y: 192, label: "C2" },
            { type: "cone", x: 335, y: 98, label: "C3" },
            { type: "ball", x: 142, y: 145, label: "B" }
          ]
        };
      }
      if (w <= 7) {
        return {
          note: "Nhóm 3 người tập chuyền ngực, chuyền đập đất (điểm chạm 2/3 sân) và chuyền 1 tay qua đầu hậu vệ.",
          pins: [
            { type: "student", x: 136, y: 145, label: "H1" },
            { type: "cone", x: 260, y: 145, label: "C1" },
            { type: "student", x: 382, y: 105, label: "H2" },
            { type: "student", x: 382, y: 185, label: "H3" },
            { type: "ball", x: 180, y: 136, label: "B" }
          ]
        };
      }
      return {
        note: w === 8
          ? "Bố trí 2 trạm ném B.E.E.F ở vạch ném phạt và vòng cung trung bình, 1 em bắt bóng trả lại."
          : "Đội hình 3×3 nửa sân tấn công rổ phải: lên rổ góc 45° chạm góc trên ô vuông bảng rổ.",
        pins: [
          { type: "student", x: 318, y: 145, label: "H1" },
          { type: "student", x: 365, y: 78, label: "H2" },
          { type: "student", x: 365, y: 212, label: "H3" },
          { type: "ball", x: 344, y: 145, label: "B" },
          { type: "cone", x: 422, y: 145, label: "C1" }
        ]
      };
    }

    if (sportId === "volleyball") {
      if (w <= 5) {
        return {
          note: "Tập theo nhóm 3 người: H1 đệm bước một, H2 chuyền hai sát vạch 3m, H3 đón/trả bóng an toàn.",
          pins: [
            { type: "student", x: 96, y: 145, label: "H1" },
            { type: "student", x: 210, y: 108, label: "H2" },
            { type: "student", x: 372, y: 165, label: "H3" },
            { type: "ball", x: 162, y: 126, label: "B" }
          ]
        };
      }
      if (w <= 7) {
        return {
          note: "Phát bóng từ cự ly 6m → vạch 9m cuối sân trái vào 2 vùng mục tiêu bên sân phải qua lưới.",
          pins: [
            { type: "student", x: 64, y: 112, label: "H1" },
            { type: "student", x: 64, y: 186, label: "H2" },
            { type: "cone", x: 392, y: 92, label: "C1" },
            { type: "cone", x: 392, y: 198, label: "C2" },
            { type: "ball", x: 96, y: 112, label: "B" }
          ]
        };
      }
      return {
        note: w <= 9
          ? "Chạy đà 3 bước đập bóng ở biên trái sát vạch 3m và bật chắn thẳng đứng không chạm lưới ở phía đối diện."
          : "Đội hình 4v4 / 6v6 áp dụng đủ 3 chạm (đỡ – chuyền – đập) và xoay vòng vị trí chuẩn luật.",
        pins: [
          { type: "student", x: 188, y: 94, label: "H1" },
          { type: "student", x: 222, y: 168, label: "H2" },
          { type: "student", x: 298, y: 94, label: "H3" },
          { type: "student", x: 332, y: 188, label: "H4" },
          { type: "ball", x: 260, y: 94, label: "B" }
        ]
      };
    }

    if (sportId === "athletics") {
      if (w === 7 || w === 8) {
        return {
          note: "Đánh dấu vùng trao – nhận tín gậy dài 20–30m giữa C1 và C2; các tổ 4 người chạy theo làn riêng.",
          pins: [
            { type: "student", x: 110, y: 110, label: "H1" },
            { type: "student", x: 235, y: 110, label: "H2" },
            { type: "cone", x: 210, y: 66, label: "C1" },
            { type: "cone", x: 310, y: 66, label: "C2" },
            { type: "student", x: 365, y: 180, label: "H3" },
            { type: "ball", x: 262, y: 110, label: "B" }
          ]
        };
      }
      if (w === 9) {
        return {
          note: "Đường chạy đà 5 bước đến vạch giậm C1, bật xa kiểu ngồi vào khu vực tiếp đất đệm/hố cát C2.",
          pins: [
            { type: "student", x: 110, y: 145, label: "H1" },
            { type: "cone", x: 270, y: 145, label: "C1" },
            { type: "cone", x: 390, y: 145, label: "C2" },
            { type: "student", x: 110, y: 214, label: "H2" }
          ]
        };
      }
      return {
        note: w === 6
          ? "Chạy tốc độ 40m theo làn riêng qua dây đích mềm (vạch vàng), gập ngực ở 1m cuối."
          : "Xếp đợt 4 học sinh trên các làn Tartan riêng biệt, đặt mốc kiểm tra 10m/20m/30m theo từng giai đoạn.",
        pins: [
          { type: "student", x: 92, y: 76, label: "H1" },
          { type: "student", x: 92, y: 126, label: "H2" },
          { type: "student", x: 92, y: 176, label: "H3" },
          { type: "student", x: 92, y: 222, label: "H4" },
          { type: "cone", x: 240, y: 58, label: "C1" },
          { type: "cone", x: 420, y: 58, label: "C2" }
        ]
      };
    }

    if (sportId === "shuttlecock") {
      if (w <= 4) {
        return {
          note: "Giãn cách 2m thành 2 hàng đối diện để tâng cầu bằng đùi, mu bàn chân và phối hợp chuyển nhịp không vướng nhau.",
          pins: [
            { type: "student", x: 132, y: 102, label: "H1" },
            { type: "student", x: 132, y: 188, label: "H2" },
            { type: "student", x: 382, y: 102, label: "H3" },
            { type: "student", x: 382, y: 188, label: "H4" },
            { type: "ball", x: 162, y: 145, label: "B" }
          ]
        };
      }
      return {
        note: w <= 8
          ? "Chuyền cặp / phát cầu thấp chân chính diện & nghiêng mình qua lưới 1.60m về nửa cuối sân đối phương."
          : "Đội hình đơn/đôi đá cầu tấn công quét mu và thi đấu chạm 21 điểm (cấm dùng tay).",
        pins: [
          { type: "student", x: 112, y: 145, label: "H1" },
          { type: "student", x: 392, y: 145, label: "H2" },
          { type: "cone", x: 432, y: 84, label: "C1" },
          { type: "cone", x: 432, y: 206, label: "C2" },
          { type: "ball", x: 260, y: 145, label: "B" }
        ]
      };
    }

    return {
      note: w >= 9
        ? "Đội hình chữ V hướng về gương lớn để dễ quan sát nhịp 4/4, tổ hợp 8×8 và chuyển đội hình đồng đều."
        : "Chia 2 hàng so le giãn cách 1.8m trước gương phản chiếu để tập bước cơ bản và 4 hình tay theo nhạc 120–128 BPM.",
      pins: w >= 9
        ? [
            { type: "student", x: 260, y: 110, label: "H1" },
            { type: "student", x: 180, y: 152, label: "H2" },
            { type: "student", x: 340, y: 152, label: "H3" },
            { type: "student", x: 120, y: 204, label: "H4" },
            { type: "student", x: 400, y: 204, label: "H5" },
            { type: "ball", x: 260, y: 66, label: "B" }
          ]
        : [
            { type: "student", x: 140, y: 128, label: "H1" },
            { type: "student", x: 260, y: 128, label: "H2" },
            { type: "student", x: 380, y: 128, label: "H3" },
            { type: "student", x: 200, y: 204, label: "H4" },
            { type: "student", x: 320, y: 204, label: "H5" }
          ]
    };
  }

  function renderTacticalOverlayOnSvg(svg, pins) {
    if (!svg) return;
    const oldLayer = svg.querySelector(".tc-tactic-layer");
    if (oldLayer) oldLayer.remove();
    const list = Array.isArray(pins) ? pins : [];
    if (!list.length) return;
    const ns = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(ns, "g");
    g.setAttribute("class", "tc-tactic-layer");
    list.forEach(function (pin) {
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", String(pin.x));
      c.setAttribute("cy", String(pin.y));
      c.setAttribute("r", pin.type === "ball" ? "8.5" : "12");
      c.setAttribute("fill", pin.type === "student" ? "#0ea5e9" : (pin.type === "cone" ? "#f59e0b" : "#ec4899"));
      c.setAttribute("stroke", "#ffffff");
      c.setAttribute("stroke-width", "2.2");
      g.appendChild(c);
      const t = document.createElementNS(ns, "text");
      t.setAttribute("x", String(pin.x));
      t.setAttribute("y", String(pin.y + 4));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("fill", "#ffffff");
      t.setAttribute("font-size", pin.type === "ball" ? "8" : "9.5");
      t.setAttribute("font-weight", "800");
      t.textContent = pin.label;
      g.appendChild(t);
    });
    svg.appendChild(g);
  }

  function matchLessonForPlan(plan, allLessons) {
    if (!plan || !Array.isArray(allLessons) || !allLessons.length) return null;
    if (plan.lessonId) {
      const direct = allLessons.find(function (l) {
        return l.id === plan.lessonId && l.sportId === plan.sportId;
      });
      if (direct) return direct;
    }
    if (plan.motionKey) {
      const byMotion = allLessons.find(function (l) {
        return l.motionKey === plan.motionKey && l.sportId === plan.sportId;
      });
      if (byMotion) return byMotion;
    }
    const targetNum = extractLessonNumber(plan.week || plan.title || plan.id, 0);
    if (targetNum > 0) {
      const byNum = allLessons.find(function (l) {
        if (l.sportId !== plan.sportId) return false;
        return extractLessonNumber(l.title || l.id, 0) === targetNum;
      });
      if (byNum) return byNum;
    }
    return allLessons.find(function (l) { return l.sportId === plan.sportId; }) || null;
  }

  function syncTeacherCurriculumWith3D(forceRefresh) {
    if (!window.SportAPI || !window.SportAPI.getLessonPlans || !window.SportAPI.saveLessonPlans) return 0;
    const sports = window.SportAPI.getSports();
    const lessons = window.SportAPI.getLessons();
    const plans = window.SportAPI.getLessonPlans();
    if (!plans.length || !lessons.length) return 0;

    let changedCount = 0;
    const updated = plans.map(function (plan) {
      const sp = sports.find(function (x) { return x.id === plan.sportId; });
      const matched = matchLessonForPlan(plan, lessons);
      const weekNum = extractLessonNumber(plan.week || plan.title || plan.id, 1);
      const stage = getCurriculumStageMeta(weekNum);
      const formation = getDefaultCourtFormation(plan.sportId, weekNum);
      const s1Segs = parseSessionSegments(plan.session1, true);
      const s2Segs = parseSessionSegments(plan.session2, false);
      const eqSummary = sp ? (sp.equipmentSummary || (sp.court && Array.isArray(sp.court.equipment) ? sp.court.equipment.map(function (e) { return e.name; }).join(", ") : "")) : "";
      const criteria = matched && Array.isArray(matched.criteria) ? matched.criteria : [];
      const firstMistake = matched && Array.isArray(matched.mistakes) && matched.mistakes.length ? matched.mistakes[0] : null;
      const patch = {};

      if (matched) {
        if (forceRefresh || !plan.lessonId || plan.lessonId !== matched.id) {
          const hasValidDirect = plan.lessonId && lessons.some(function (l) { return l.id === plan.lessonId && l.sportId === plan.sportId; });
          if (forceRefresh || !hasValidDirect) {
            patch.lessonId = matched.id;
            patch.lessonTitle = matched.title;
            patch.motionKey = matched.motionKey;
          }
        }
        if (forceRefresh || !plan.lessonTitle) patch.lessonTitle = matched.title;
        if (forceRefresh || !plan.motionKey) patch.motionKey = matched.motionKey;
        if (forceRefresh || !Array.isArray(plan.evaluationCriteria) || !plan.evaluationCriteria.length) {
          patch.evaluationCriteria = criteria;
        }
        if (forceRefresh || !plan.commonMistakeTip) {
          patch.commonMistakeTip = firstMistake ? (firstMistake.mistake + " → " + firstMistake.fix) : "";
        }
      }

      if (forceRefresh || !plan.stageKey || !plan.stageLabel) {
        patch.stageKey = stage.key;
        patch.stageLabel = stage.label;
      }
      if (forceRefresh || !plan.equipmentNote) {
        patch.equipmentNote = eqSummary;
      }
      if (forceRefresh || !plan.courtNote) {
        patch.courtNote = formation.note;
      }
      if (forceRefresh || !Array.isArray(plan.tacticalPins) || !plan.tacticalPins.length) {
        patch.tacticalPins = formation.pins;
      }
      if (forceRefresh || !Array.isArray(plan.s1Segments) || !plan.s1Segments.length) {
        patch.s1Segments = s1Segs;
      }
      if (forceRefresh || !Array.isArray(plan.s2Segments) || !plan.s2Segments.length) {
        patch.s2Segments = s2Segs;
      }

      const keys = Object.keys(patch);
      if (!keys.length) return plan;
      changedCount += 1;
      return Object.assign({}, plan, patch);
    });

    if (changedCount > 0) {
      window.SportAPI.saveLessonPlans(updated);
    }
    return changedCount;
  }

  function initTeacherLessonPlan() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-lesson-plan", "Giáo án theo tuần (2 tiết / tuần)");
    syncTeacherCurriculumWith3D(false);

    const sports = window.SportAPI.getSports();
    const sportSel = document.getElementById("lp-sport");
    const gradeSel = document.getElementById("lp-grade");
    const weekInput = document.getElementById("lp-week");
    const lessonSel = document.getElementById("lp-lesson-id");
    const statusSel = document.getElementById("lp-status");
    const videoPreviewEl = document.getElementById("lp-video-preview");
    const titleInput = document.getElementById("lp-title");
    const objectivesInput = document.getElementById("lp-objectives");
    const courtTitleEl = document.getElementById("lp-court-title");
    const courtDimBadgeEl = document.getElementById("lp-court-dim-badge");
    const courtStageEl = document.getElementById("lp-court-svg-stage");
    const courtTooltipEl = document.getElementById("lp-court-tooltip");
    const courtEqListEl = document.getElementById("lp-court-eq-list");
    const courtNoteInput = document.getElementById("lp-court-note");
    const session1Input = document.getElementById("lp-session1");
    const session2Input = document.getElementById("lp-session2");

    const form = document.getElementById("lp-form");
    const formAlert = document.getElementById("lp-form-alert");
    const formTitle = document.getElementById("lp-form-heading");
    const editIdInput = document.getElementById("lp-edit-id");
    const cancelBtn = document.getElementById("lp-cancel-edit");

    const searchInput = document.getElementById("lp-search");
    const filterSport = document.getElementById("lp-filter-sport");
    const filterGrade = document.getElementById("lp-filter-grade");
    const filterStatus = document.getElementById("lp-filter-status");
    const resetFilterBtn = document.getElementById("lp-btn-reset-filter");
    const refreshBtn = document.getElementById("lp-btn-refresh");
    const simErrorBtn = document.getElementById("lp-btn-sim-error");
    const countLabel = document.getElementById("lp-count-label");
    const stateHost = document.getElementById("lp-state-host");
    const listEl = document.getElementById("lp-list");
    const tacticBar = document.getElementById("lp-tactic-bar");
    const tacticUndoBtn = document.getElementById("lp-tactic-undo");
    const tacticClearBtn = document.getElementById("lp-tactic-clear");
    const tacticCountEl = document.getElementById("lp-tactic-count");

    let activeTacticTool = "view";
    let tacticalPins = [];

    function renderTacticalOverlay() {
      const svg = courtStageEl.querySelector("svg.court-svg");
      if (tacticCountEl) {
        tacticCountEl.textContent = tacticalPins.length + " vị trí";
      }
      courtStageEl.classList.toggle("is-drawing", activeTacticTool !== "view");
      renderTacticalOverlayOnSvg(svg, tacticalPins);
    }

    if (tacticBar) {
      tacticBar.querySelectorAll("[data-tactic-tool]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeTacticTool = btn.getAttribute("data-tactic-tool");
          tacticBar.querySelectorAll("[data-tactic-tool]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          renderTacticalOverlay();
        });
      });
    }

    if (tacticUndoBtn) {
      tacticUndoBtn.addEventListener("click", function () {
        tacticalPins.pop();
        renderTacticalOverlay();
      });
    }

    if (tacticClearBtn) {
      tacticClearBtn.addEventListener("click", function () {
        tacticalPins = [];
        renderTacticalOverlay();
        window.SportApp.toast("Đã xóa toàn bộ vị trí đội hình trên sân SVG.");
      });
    }

    courtStageEl.addEventListener("click", function (e) {
      if (activeTacticTool === "view") return;
      const svg = courtStageEl.querySelector("svg.court-svg");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = Math.round(((e.clientX - rect.left) / rect.width) * 520);
      const y = Math.round(((e.clientY - rect.top) / rect.height) * 306);
      const sameTypeCount = tacticalPins.filter(function (p) { return p.type === activeTacticTool; }).length + 1;
      const label = activeTacticTool === "student" ? ("H" + sameTypeCount) : (activeTacticTool === "cone" ? ("C" + sameTypeCount) : "B");
      tacticalPins.push({ type: activeTacticTool, x: Math.max(46, Math.min(474, x)), y: Math.max(36, Math.min(254, y)), label: label });
      renderTacticalOverlay();
    });

    const aiSportSel = document.getElementById("ai-lp-sport");
    const aiWeekSel = document.getElementById("ai-lp-week");
    const aiGradeSel = document.getElementById("ai-lp-grade");
    const aiLevelSel = document.getElementById("ai-lp-level");
    const aiSuggestBtn = document.getElementById("btn-ai-suggest-lp");
    const aiSimErrorBtn = document.getElementById("btn-ai-sim-error");
    const aiOutputEl = document.getElementById("ai-lp-output");
    const printBtn = document.getElementById("lp-btn-print");
    const sync3dBtn = document.getElementById("lp-btn-sync-3d");
    const roadmapTabsEl = document.getElementById("lp-roadmap-tabs");
    const roadmapWeeksEl = document.getElementById("lp-roadmap-weeks");
    let roadmapSportId = sports[0] ? sports[0].id : "badminton";
    let highlightedPlanId = "";

    const sportOpts = sports.map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.name) + '</option>';
    }).join("");
    sportSel.innerHTML = sportOpts;
    if (aiSportSel) aiSportSel.innerHTML = sportOpts;
    filterSport.innerHTML = '<option value="all">Tất cả 7 môn</option>' + sportOpts;

    function buildAiSuggestion(sportId, grade, levelKey, weekNum) {
      const sp = window.SportAPI.getSportById(sportId) || sports[0];
      const targetWeek = Number(weekNum) || 5;
      const lessons = window.SportAPI.getLessons().filter(function (l) {
        return l.sportId === sp.id && l.status !== "disabled";
      });
      const chosenLesson = lessons.find(function (l) {
        return extractLessonNumber(l.title || l.id, 0) === targetWeek;
      }) || lessons[Math.min(Math.max(0, targetWeek - 1), Math.max(0, lessons.length - 1))] || null;
      const stage = getCurriculumStageMeta(targetWeek);
      const formation = getDefaultCourtFormation(sp.id, targetWeek);
      const levelCfg = levelKey === "basic"
        ? { label: "Cơ bản", warmup: 8, video: 14, drill: 23, cool: 6, assess: 12, focus: "Làm quen tư thế chuẩn, tách nhỏ từng pha chậm 0.25x – 0.5x và sửa lỗi căn bản." }
        : (levelKey === "advanced"
            ? { label: "Khá / Tốt", warmup: 6, video: 10, drill: 29, cool: 5, assess: 13, focus: "Tăng cường tốc độ phối hợp, tình huống đối kháng và chấm tiêu chí nâng cao." }
            : { label: "Trung bình", warmup: 6, video: 14, drill: 25, cool: 5, assess: 13, focus: "Cân bằng giữa mô phỏng 3D phân tích góc khớp và thực hành cặp đôi trên sân." });

      const moveTitle = chosenLesson ? chosenLesson.title : ("Bài " + targetWeek + ": Kỹ thuật " + sp.name);
      const s2Main = 45 - levelCfg.assess - levelCfg.cool;
      return {
        sportId: sp.id,
        sportName: sp.name,
        grade: grade,
        weekNum: targetWeek,
        week: "Tuần " + targetWeek,
        stageLabel: stage.label,
        levelLabel: levelCfg.label,
        lessonId: chosenLesson ? chosenLesson.id : "",
        motionKey: chosenLesson ? chosenLesson.motionKey : "",
        title: "Tuần " + targetWeek + " (AI gợi ý): " + moveTitle + " — Khối " + grade + " (" + levelCfg.label + ")",
        objectives: "Giai đoạn " + stage.label + " — Học sinh Khối " + grade + " nắm vững 3 pha kỹ thuật " + moveTitle + " của môn " + sp.name + ". " + levelCfg.focus,
        session1: "Khởi động (" + levelCfg.warmup + " phút): Xoay khớp chuyên môn và làm nóng nhóm cơ chính. Xem video mô phỏng 3D " + moveTitle + " (" + levelCfg.video + " phút): Dừng tại từng pha 0.25x – 0.5x để giải thích góc khớp và trọng tâm. Tập mô phỏng và sửa lỗi theo nhóm (" + levelCfg.drill + " phút).",
        session2: "Thực hành sân bãi (" + s2Main + " phút): Bố trí dụng cụ theo sơ đồ SVG môn " + sp.name + ", luyện tập theo đội hình " + formation.note + " Tự chấm HUD và giáo viên đánh giá thang 10 (" + levelCfg.assess + " phút). Hồi tĩnh giãn cơ (" + levelCfg.cool + " phút).",
        courtNote: formation.note,
        tacticalPins: formation.pins,
        warmup: levelCfg.warmup,
        video: levelCfg.video,
        drill: levelCfg.drill,
        assess: levelCfg.assess,
        cool: levelCfg.cool,
        explanation: "Khớp chính xác Tuần " + targetWeek + " với video 3D " + moveTitle + ". Tiết 1 phân bổ " + levelCfg.warmup + "' KĐ – " + levelCfg.video + "' 3D – " + levelCfg.drill + "' TH; Tiết 2 phân bổ " + s2Main + "' TH – " + levelCfg.assess + "' ĐG – " + levelCfg.cool + "' HT (đúng 45 phút/tiết) phù hợp trình độ " + levelCfg.label + "."
      };
    }

    function runAiSuggestion(forceInsufficient) {
      if (!aiOutputEl) return;
      aiOutputEl.innerHTML =
        '<div class="tc-ai-processing" role="status">' +
        '<div class="tc-spinner" style="width:24px;height:24px;border-width:3px;"></div>' +
        '<span>Trợ lý AI đang phân tích chuẩn chương trình và dữ liệu bài 3D...</span>' +
        '</div>';

      window.setTimeout(function () {
        if (forceInsufficient) {
          aiOutputEl.innerHTML =
            '<div class="tc-error-state mt-12" role="alert">' +
            '<h4>AI chưa đủ dữ liệu để đề xuất tối ưu</h4>' +
            '<p>Không tìm thấy đủ nhật ký luyện tập gần đây cho tổ hợp môn / khối lớp bạn chọn. Bạn có thể thử lại hoặc tự soạn thủ công ở biểu mẫu bên dưới.</p>' +
            '<div class="table-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" id="btn-ai-retry">Thử lại với dữ liệu mẫu</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-ai-dismiss">Bỏ qua &amp; dùng thủ công</button>' +
            '</div>' +
            '</div>';
          document.getElementById("btn-ai-retry").addEventListener("click", function () { runAiSuggestion(false); });
          document.getElementById("btn-ai-dismiss").addEventListener("click", function () { aiOutputEl.innerHTML = ""; });
          return;
        }

        const sg = buildAiSuggestion(aiSportSel.value, aiGradeSel.value, aiLevelSel.value, aiWeekSel ? aiWeekSel.value : 5);
        aiOutputEl.innerHTML =
          '<div class="tc-ai-result">' +
          '<div class="flex-between">' +
          '<strong>Đề xuất từ AI: ' + esc(sg.title) + '</strong>' +
          '<span class="badge tc-badge-active">Tiết 1: ' + sg.warmup + '\'/' + sg.video + '\'/' + sg.drill + '\' • Tiết 2: ' + (45 - sg.assess - sg.cool) + '\'/' + sg.assess + '\'/' + sg.cool + '\'</span>' +
          '</div>' +
          '<p class="text-sm mt-12"><strong>Mục tiêu:</strong> ' + esc(sg.objectives) + '</p>' +
          '<div class="grid-2 mt-12">' +
          '<div class="biomech-item"><span>Tiết 1 (45 phút)</span><div class="text-sm">' + esc(sg.session1) + '</div></div>' +
          '<div class="biomech-item"><span>Tiết 2 (45 phút)</span><div class="text-sm">' + esc(sg.session2) + '</div></div>' +
          '</div>' +
          '<div class="tc-ai-explain"><strong>Giải thích logic phân bổ:</strong> ' + esc(sg.explanation) + '</div>' +
          '<div class="table-actions mt-12">' +
          '<button type="button" class="btn btn-primary btn-sm" id="btn-ai-apply">Chấp nhận &amp; điền vào biểu mẫu</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="btn-ai-discard">Bỏ qua đề xuất</button>' +
          '</div>' +
          '</div>';

        document.getElementById("btn-ai-apply").addEventListener("click", function () {
          clearFormErrors(form, formAlert);
          sportSel.value = sg.sportId;
          gradeSel.value = String(sg.grade);
          weekInput.value = sg.week;
          statusSel.value = "active";
          titleInput.value = sg.title;
          objectivesInput.value = sg.objectives;
          session1Input.value = sg.session1;
          session2Input.value = sg.session2;
          courtNoteInput.value = sg.courtNote;
          tacticalPins = Array.isArray(sg.tacticalPins) ? sg.tacticalPins.slice() : [];
          syncLessonsAndCourtBySport(sg.lessonId || null);
          window.SportApp.toast("Đã áp dụng giáo án gợi ý từ AI (" + sg.week + ") vào biểu mẫu.");
          form.scrollIntoView({ behavior: "smooth" });
        });

        document.getElementById("btn-ai-discard").addEventListener("click", function () {
          aiOutputEl.innerHTML = "";
          window.SportApp.toast("Đã bỏ qua đề xuất AI.", "warning");
        });
      }, 360);
    }

    function renderRoadmap() {
      if (!roadmapTabsEl || !roadmapWeeksEl) return;
      const allPlans = window.SportAPI.getLessonPlans();
      const allLessons = window.SportAPI.getLessons();
      const currentSports = window.SportAPI.getSports();

      if (!currentSports.some(function (s) { return s.id === roadmapSportId; })) {
        roadmapSportId = currentSports[0] ? currentSports[0].id : "badminton";
      }

      roadmapTabsEl.innerHTML = currentSports.map(function (sp) {
        const spPlans = allPlans.filter(function (p) { return p.sportId === sp.id; });
        const isActive = sp.id === roadmapSportId;
        return (
          '<button type="button" role="tab" aria-selected="' + (isActive ? "true" : "false") + '" class="tc-roadmap-tab' + (isActive ? " active" : "") + '" data-rm-sport="' + esc(sp.id) + '">' +
          '<span>' + esc(sp.name) + '</span>' +
          '<span class="tc-roadmap-tab-count">' + spPlans.length + '</span>' +
          '</button>'
        );
      }).join("");

      roadmapTabsEl.querySelectorAll("[data-rm-sport]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          roadmapSportId = btn.getAttribute("data-rm-sport");
          sportSel.value = roadmapSportId;
          filterSport.value = roadmapSportId;
          highlightedPlanId = "";
          syncLessonsAndCourtBySport(null);
          renderRoadmap();
          renderPlans();
        });
      });

      const spPlansSorted = allPlans.filter(function (p) {
        return p.sportId === roadmapSportId;
      }).sort(function (a, b) {
        return extractLessonNumber(a.week || a.title || a.id, 99) - extractLessonNumber(b.week || b.title || b.id, 99);
      });

      if (!spPlansSorted.length) {
        roadmapWeeksEl.innerHTML = '<div class="empty-state">Môn này chưa có giáo án tuần. Nhấn Đồng bộ 70 bài 3D để nạp lại.</div>';
        return;
      }

      roadmapWeeksEl.innerHTML = spPlansSorted.map(function (p, idx) {
        const weekNum = extractLessonNumber(p.week || p.title || p.id, idx + 1);
        const stage = getCurriculumStageMeta(weekNum);
        const matched = matchLessonForPlan(p, allLessons);
        const cleanTitle = matched
          ? String(matched.title).replace(/^Bài\s+\d+:\s*/i, "")
          : String(p.title).replace(/^Bài\s+\d+\s*\([^)]*\):\s*/i, "");
        const isSelected = p.id === highlightedPlanId;
        return (
          '<button type="button" class="tc-week-chip ' + stage.wkCls + (isSelected ? " is-selected" : "") + '" data-rm-plan="' + esc(p.id) + '" title="' + esc(p.title) + '">' +
          '<div class="tc-week-chip-head">' +
          '<span class="tc-week-num">Tuần ' + weekNum + ' ↔ Bài ' + weekNum + '</span>' +
          '<span class="tc-week-lvl">' + esc(matched ? (matched.level || "Cơ bản") : "") + '</span>' +
          '</div>' +
          '<div class="tc-week-title">' + esc(cleanTitle) + '</div>' +
          '<div class="tc-week-stage">' + esc(stage.short) + ' • 2 tiết (90\')</div>' +
          '</button>'
        );
      }).join("");

      roadmapWeeksEl.querySelectorAll("[data-rm-plan]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const planId = btn.getAttribute("data-rm-plan");
          highlightedPlanId = planId;
          filterSport.value = roadmapSportId;
          filterGrade.value = "all";
          filterStatus.value = "all";
          searchInput.value = "";
          renderRoadmap();
          renderPlans();
          const cardEl = document.getElementById("lp-card-" + planId);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
      });
    }

    if (aiSuggestBtn) aiSuggestBtn.addEventListener("click", function () { runAiSuggestion(false); });
    if (aiSimErrorBtn) aiSimErrorBtn.addEventListener("click", function () { runAiSuggestion(true); });
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }
    if (sync3dBtn) {
      sync3dBtn.addEventListener("click", function () {
        const count = syncTeacherCurriculumWith3D(true);
        renderRoadmap();
        renderPlans();
        syncLessonsAndCourtBySport(lessonSel.value || null);
        window.SportApp.toast("Đã đồng bộ " + count + " giáo án tuần khớp 1–1 với 70 bài mô phỏng 3D và sơ đồ sân SVG!");
      });
    }

    bindLiveValidationClear(form, formAlert);

    function syncVideoPreview() {
      const selectedId = lessonSel.value;
      const lesson = window.SportAPI.getLessons().find(function (l) { return l.id === selectedId; });
      if (!lesson) {
        videoPreviewEl.innerHTML = '<div class="text-sm text-muted">Chưa chọn bài video / mô phỏng 3D gắn kèm cho giáo án này.</div>';
        return;
      }
      const preset = window.SportAPI.MOTION_PRESETS.find(function (m) { return m.key === lesson.motionKey; });
      const steps = Array.isArray(lesson.steps) ? lesson.steps : [];
      const isDisabled = lesson.status === "disabled";
      videoPreviewEl.innerHTML =
        '<div class="flex-between">' +
        '<div>' +
        '<strong>Bài 3D gắn kèm: ' + esc(lesson.title) + '</strong> ' +
        '<span class="badge badge-blue">' + esc(lesson.level || "Cơ bản") + '</span> ' +
        (isDisabled ? '<span class="badge tc-badge-disabled">Đang vô hiệu hóa</span>' : '<span class="badge tc-badge-active">Sẵn sàng trình chiếu 3D</span>') +
        '</div>' +
        '<span class="text-sm text-muted">' + esc(preset ? preset.label : lesson.motionKey) + '</span>' +
        '</div>' +
        '<p class="text-sm text-muted mt-12">' + esc(lesson.summary || "") + '</p>' +
        '<div class="tc-phase-pills">' +
        steps.map(function (st, idx) {
          return '<span class="tc-phase-pill">Pha ' + (idx + 1) + ': ' + esc(st.title) + (st.jointAngle ? " (" + esc(st.jointAngle) + ")" : "") + '</span>';
        }).join("") +
        '</div>';
    }

    function syncLessonsAndCourtBySport(preferredLessonId) {
      const sportId = sportSel.value;
      const sport = window.SportAPI.getSportById(sportId) || sports[0];
      const sportLessons = window.SportAPI.getLessons().filter(function (l) {
        return l.sportId === sportId;
      });

      if (!sportLessons.length) {
        lessonSel.innerHTML = '<option value="">-- Chưa có bài động tác 3D cho môn này --</option>';
      } else {
        lessonSel.innerHTML = sportLessons.map(function (l) {
          const suffix = l.status === "disabled" ? " (Đang vô hiệu hóa)" : " (" + (l.level || "Cơ bản") + ")";
          return '<option value="' + l.id + '">' + esc(l.title + suffix) + '</option>';
        }).join("");

        if (preferredLessonId && sportLessons.some(function (l) { return l.id === preferredLessonId; })) {
          lessonSel.value = preferredLessonId;
        } else {
          const firstActive = sportLessons.find(function (l) { return l.status !== "disabled"; }) || sportLessons[0];
          lessonSel.value = firstActive.id;
        }
      }

      syncVideoPreview();

      renderSportCarBanner(document.getElementById("lp-car-banner"), sport);

      if (sport) {
        const court = sport.court || { type: sport.id, length: 13.4, width: 6.1, surface: "Sân trường THPT", equipment: [] };
        courtTitleEl.textContent = "Sơ đồ " + window.SportAPI.getCourtTypeLabel(court.type) + " — " + sport.name;
        courtDimBadgeEl.textContent = court.length + "m × " + court.width + "m • " + (court.surface || "Tiêu chuẩn");
        mountInteractiveCourt(courtStageEl, courtEqListEl, courtTooltipEl, sport, courtNoteInput.value);
        renderTacticalOverlay();
      }
    }

    sportSel.addEventListener("change", function () {
      syncLessonsAndCourtBySport(null);
    });
    lessonSel.addEventListener("change", syncVideoPreview);
    courtNoteInput.addEventListener("input", function () {
      const sport = window.SportAPI.getSportById(sportSel.value) || sports[0];
      if (sport) {
        mountInteractiveCourt(courtStageEl, courtEqListEl, courtTooltipEl, sport, courtNoteInput.value);
        renderTacticalOverlay();
      }
    });

    function resetForm() {
      form.reset();
      clearFormErrors(form, formAlert);
      editIdInput.value = "";
      weekInput.value = "Tuần 4";
      statusSel.value = "active";
      courtNoteInput.value = "";
      formTitle.textContent = "Soạn giáo án tuần mới (2 tiết / tuần)";
      cancelBtn.style.display = "none";
      tacticalPins = [];
      syncLessonsAndCourtBySport(null);
    }

    function validateLessonPlanForm() {
      clearFormErrors(form, formAlert);
      let valid = true;

      const weekRaw = weekInput.value.trim();
      const weekMatch = weekRaw.match(/^Tuần\s+(\d{1,2})$/i);
      const weekNumVal = weekMatch ? Number(weekMatch[1]) : 0;
      if (!weekMatch || weekNumVal < 1 || weekNumVal > 35) {
        setFieldError(weekInput, "Tuần học phải đúng định dạng 'Tuần 1' đến 'Tuần 35' (ví dụ: Tuần 4).");
        valid = false;
      }

      const sportLessons = window.SportAPI.getLessons().filter(function (l) {
        return l.sportId === sportSel.value;
      });
      if (sportLessons.length > 0 && !lessonSel.value) {
        setFieldError(lessonSel, "Vui lòng chọn một bài Video / Mô phỏng 3D gắn vào giáo án.");
        valid = false;
      }

      if (titleInput.value.trim().length < 6) {
        setFieldError(titleInput, "Tên chủ đề giáo án cần tối thiểu 6 ký tự rõ nghĩa (không nhập toàn khoảng trắng).");
        valid = false;
      }

      if (objectivesInput.value.trim().length < 10) {
        setFieldError(objectivesInput, "Mục tiêu tuần học cần mô tả cụ thể tối thiểu 10 ký tự.");
        valid = false;
      }

      if (session1Input.value.trim().length < 10) {
        setFieldError(session1Input, "Nội dung Tiết 1 cần tối thiểu 10 ký tự.");
        valid = false;
      }

      if (session2Input.value.trim().length < 10) {
        setFieldError(session2Input, "Nội dung Tiết 2 cần tối thiểu 10 ký tự.");
        valid = false;
      }

      if (!valid) {
        showFormAlert(formAlert, "Vui lòng kiểm tra và hoàn thiện các trường được đánh dấu đỏ trước khi lưu giáo án.");
        focusFirstInvalid(form);
      }
      return valid;
    }

    function resolveAttachedLesson(plan, allLessons) {
      return matchLessonForPlan(plan, allLessons);
    }

    function renderPlans() {
      const allPlans = window.SportAPI.getLessonPlans();
      const allLessons = window.SportAPI.getLessons();
      const currentSports = window.SportAPI.getSports();
      const sportOrder = {};
      currentSports.forEach(function (s, idx) { sportOrder[s.id] = idx; });
      const kw = norm(searchInput.value);
      const fSp = filterSport.value;
      const fGr = filterGrade.value;
      const fSt = filterStatus.value;

      const plans = allPlans.filter(function (p) {
        const st = p.status || "active";
        const matchSp = fSp === "all" || p.sportId === fSp;
        const matchGr = fGr === "all" || String(p.grade) === fGr;
        const matchSt = fSt === "all" || st === fSt;
        if (!matchSp || !matchGr || !matchSt) return false;
        if (!kw) return true;
        const attached = resolveAttachedLesson(p, allLessons);
        const sp = currentSports.find(function (x) { return x.id === p.sportId; });
        const haystack = norm([
          p.title,
          p.week,
          p.objectives,
          p.session1,
          p.session2,
          p.courtNote,
          p.equipmentNote,
          p.stageLabel,
          p.teacherName,
          sp ? sp.name : p.sportId,
          attached ? attached.title : "",
          attached ? attached.motionKey : ""
        ].join(" "));
        return haystack.indexOf(kw) !== -1;
      }).sort(function (a, b) {
        const sa = sportOrder[a.sportId] != null ? sportOrder[a.sportId] : 99;
        const sb = sportOrder[b.sportId] != null ? sportOrder[b.sportId] : 99;
        if (sa !== sb) return sa - sb;
        return extractLessonNumber(a.week || a.title || a.id, 99) - extractLessonNumber(b.week || b.title || b.id, 99);
      });

      if (countLabel) {
        countLabel.textContent = "Hiển thị " + plans.length + " / " + allPlans.length + " giáo án";
      }

      if (!plans.length) {
        listEl.innerHTML = '<div class="empty-state">Không tìm thấy giáo án tuần nào phù hợp với từ khóa hoặc bộ lọc hiện tại.</div>';
        return;
      }

      listEl.innerHTML = plans.map(function (p) {
        const sp = currentSports.find(function (x) { return x.id === p.sportId; });
        const stMeta = getPlanStatusMeta(p.status || "active");
        const attached = resolveAttachedLesson(p, allLessons);
        const weekNum = extractLessonNumber(p.week || p.title || p.id, 1);
        const stage = getCurriculumStageMeta(weekNum);
        const s1Segs = Array.isArray(p.s1Segments) && p.s1Segments.length ? p.s1Segments : parseSessionSegments(p.session1, true);
        const s2Segs = Array.isArray(p.s2Segments) && p.s2Segments.length ? p.s2Segments : parseSessionSegments(p.session2, false);
        const criteria = Array.isArray(p.evaluationCriteria) && p.evaluationCriteria.length
          ? p.evaluationCriteria
          : (attached && Array.isArray(attached.criteria) ? attached.criteria : []);
        const mistakeTip = p.commonMistakeTip
          || (attached && Array.isArray(attached.mistakes) && attached.mistakes.length
                ? (attached.mistakes[0].mistake + " → " + attached.mistakes[0].fix)
                : "");
        const eqText = p.equipmentNote || (sp ? (sp.equipmentSummary || "") : "");
        const stepPills = attached && Array.isArray(attached.steps)
          ? attached.steps.map(function (st, idx) {
              return '<span class="tc-phase-pill">P' + (idx + 1) + ': ' + esc(st.jointAngle || st.title) + '</span>';
            }).join("")
          : "";
        const courtInfo = sp && sp.court
          ? window.SportAPI.getCourtTypeLabel(sp.court.type) + " (" + sp.court.length + "m × " + sp.court.width + "m)"
          : "Sơ đồ sân tiêu chuẩn";
        const moveHref = attached
          ? ("teacher-move-video.html?sport=" + encodeURIComponent(p.sportId) + "&lesson=" + encodeURIComponent(attached.id))
          : ("teacher-move-video.html?sport=" + encodeURIComponent(p.sportId));

        let statusActions = "";
        if (stMeta.key === "active") {
          statusActions =
            '<button type="button" class="btn btn-soft btn-sm" data-status-lp="' + p.id + '" data-next-status="archived">Lưu trữ</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-status-lp="' + p.id + '" data-next-status="cancelled">Hủy giáo án</button>';
        } else if (stMeta.key === "archived") {
          statusActions =
            '<button type="button" class="btn btn-soft btn-sm" data-status-lp="' + p.id + '" data-next-status="active">Khôi phục áp dụng</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-status-lp="' + p.id + '" data-next-status="cancelled">Chuyển Đã hủy</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-lp="' + p.id + '">Xóa bản lưu</button>';
        } else {
          statusActions =
            '<button type="button" class="btn btn-soft btn-sm" data-status-lp="' + p.id + '" data-next-status="active">Khôi phục áp dụng</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-status-lp="' + p.id + '" data-next-status="archived">Chuyển Lưu trữ</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-lp="' + p.id + '">Xóa vĩnh viễn</button>';
        }

        const evalHtml = (criteria.length || mistakeTip)
          ? '<div class="tc-eval-strip">' +
            '<div>' +
            '<div class="tc-eval-title">Tiêu chí chấm thực hành (Thang 10 điểm)</div>' +
            '<ul class="tc-eval-list">' +
            criteria.map(function (c) {
              return '<li>' + esc(c.label) + ' <strong>(' + esc(c.maxPoints) + 'đ)</strong></li>';
            }).join("") +
            '</ul>' +
            '</div>' +
            '<div>' +
            '<div class="tc-eval-title">Lỗi thường gặp &amp; Sửa nhanh</div>' +
            (mistakeTip ? '<div class="tc-mistake-tip">' + esc(mistakeTip) + '</div>' : '<div class="text-sm text-muted">Xem thêm trong phần 3 pha của video 3D.</div>') +
            '</div>' +
            '</div>'
          : "";

        return (
          '<div class="card mb-16 tc-plan-card ' + stMeta.cardCls + (p.id === highlightedPlanId ? " is-highlighted" : "") + '" id="lp-card-' + esc(p.id) + '">' +
          '<div class="flex-between">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<span class="tc-plan-card-order">T' + weekNum + ' • B' + weekNum + '</span>' +
          '<span class="badge badge-brand">' + esc(sp ? sp.name : p.sportId) + '</span>' +
          '<span class="badge badge-orange">Khối ' + esc(p.grade) + '</span>' +
          '<span class="badge badge-blue">' + esc(p.week || ("Tuần " + weekNum)) + ' • 2 tiết / tuần</span>' +
          '<span class="tc-stage-pill ' + stage.pillCls + '">' + esc(p.stageLabel || stage.label) + '</span>' +
          '<span class="badge ' + stMeta.badgeCls + '">' + esc(stMeta.label) + '</span>' +
          '</div>' +
          '<span class="text-sm text-muted">Cập nhật: ' + esc(p.updatedAt || "") + '</span>' +
          '</div>' +
          '<h3 class="mt-12">' + esc(p.title) + '</h3>' +
          '<p class="text-sm mt-12"><strong>Mục tiêu tuần học:</strong> ' + esc(p.objectives) + '</p>' +
          '<div class="tc-plan-attached-strip">' +
          '<div>' +
          '<div class="text-sm"><strong>Video / Mô phỏng 3D gắn kèm:</strong> ' +
          (attached ? esc(attached.title) + ' <span class="badge badge-blue">' + esc((attached.steps ? attached.steps.length : 3) + " pha") + '</span> <span class="badge tc-badge-archived">' + esc(attached.level || "Cơ bản") + '</span>' : 'Chưa gắn bài động tác') +
          '</div>' +
          '<div class="text-sm text-muted"><strong>Sân thực hành:</strong> ' + esc(courtInfo) + (p.courtNote ? " • " + esc(p.courtNote) : "") + '</div>' +
          (eqText ? '<div class="text-sm text-muted"><strong>Dụng cụ chuẩn bị:</strong> ' + esc(eqText) + '</div>' : '') +
          '</div>' +
          '<div class="tc-plan-attached-actions">' +
          '<a class="btn btn-primary btn-sm" href="' + moveHref + '">Mở video 3D</a>' +
          '<button type="button" class="btn btn-soft btn-sm" data-toggle-court="' + p.id + '">Xem sơ đồ sân tập SVG</button>' +
          '</div>' +
          '</div>' +
          (stepPills ? '<div class="tc-plan-focus-row">' + stepPills + '</div>' : '') +
          '<div class="tc-plan-court-drawer" id="lp-drawer-' + esc(p.id) + '">' +
          '<div class="tc-court-grid">' +
          '<div>' +
          '<div class="tc-court-stage" data-drawer-stage="' + esc(p.id) + '"></div>' +
          '<div class="tc-court-tooltip" data-drawer-tooltip="' + esc(p.id) + '"></div>' +
          '</div>' +
          '<div class="tc-eq-panel" data-drawer-eq="' + esc(p.id) + '"></div>' +
          '</div>' +
          '</div>' +
          '<div class="grid-2 mt-12">' +
          '<div class="biomech-item"><span>Tiết 1: Phân tích kỹ thuật &amp; Mô phỏng 3D</span><div class="text-sm">' + esc(p.session1 || "") + '</div></div>' +
          '<div class="biomech-item"><span>Tiết 2: Thực hành sân bãi &amp; Chấm điểm</span><div class="text-sm">' + esc(p.session2 || "") + '</div></div>' +
          '</div>' +
          '<div class="tc-timeline-grid">' +
          '<div class="tc-timeline-box"><div class="tc-timeline-title"><span>Phân bổ Tiết 1 (theo bài 3D)</span><span>45 phút</span></div><div class="tc-timeline-bar">' + renderTimelineBarHtml(s1Segs) + '</div></div>' +
          '<div class="tc-timeline-box"><div class="tc-timeline-title"><span>Phân bổ Tiết 2 (thực hành sân)</span><span>45 phút</span></div><div class="tc-timeline-bar">' + renderTimelineBarHtml(s2Segs) + '</div></div>' +
          '</div>' +
          '<div class="tc-timeline-legend">' +
          '<span><i style="background:#f59e0b;"></i>KĐ: Khởi động</span>' +
          '<span><i style="background:#6366f1;"></i>3D: Phân tích video 3D</span>' +
          '<span><i style="background:#ec4899;"></i>TH: Thực hành</span>' +
          '<span><i style="background:#10b981;"></i>ĐG: Chấm &amp; Đánh giá</span>' +
          '<span><i style="background:#0ea5e9;"></i>HT: Hồi tĩnh</span>' +
          '</div>' +
          evalHtml +
          '<div class="flex-between mt-16">' +
          '<span class="text-sm text-muted">Người soạn: <strong>' + esc(p.teacherName || user.name) + '</strong></span>' +
          '<div class="table-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-lp="' + p.id + '">Chỉnh sửa</button>' +
          statusActions +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join("");

      listEl.querySelectorAll("[data-toggle-court]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const planId = btn.getAttribute("data-toggle-court");
          const drawer = document.getElementById("lp-drawer-" + planId);
          if (!drawer) return;
          const willOpen = !drawer.classList.contains("open");
          drawer.classList.toggle("open", willOpen);
          btn.textContent = willOpen ? "Ẩn sơ đồ sân tập SVG" : "Xem sơ đồ sân tập SVG";
          if (willOpen && !drawer.getAttribute("data-mounted")) {
            const item = window.SportAPI.getLessonPlans().find(function (x) { return x.id === planId; });
            const sp = item ? window.SportAPI.getSportById(item.sportId) : null;
            if (sp) {
              const stageEl = drawer.querySelector("[data-drawer-stage]");
              mountInteractiveCourt(
                stageEl,
                drawer.querySelector("[data-drawer-eq]"),
                drawer.querySelector("[data-drawer-tooltip]"),
                sp,
                item.courtNote || ""
              );
              const pins = Array.isArray(item.tacticalPins) && item.tacticalPins.length
                ? item.tacticalPins
                : getDefaultCourtFormation(item.sportId, extractLessonNumber(item.week || item.title || item.id, 1)).pins;
              renderTacticalOverlayOnSvg(stageEl.querySelector("svg.court-svg"), pins);
              drawer.setAttribute("data-mounted", "1");
            }
          }
        });
      });

      listEl.querySelectorAll("[data-edit-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.SportAPI.getLessonPlans().find(function (x) { return x.id === btn.getAttribute("data-edit-lp"); });
          if (!item) return;
          clearFormErrors(form, formAlert);
          editIdInput.value = item.id;
          sportSel.value = item.sportId;
          gradeSel.value = String(item.grade);
          weekInput.value = item.week || "Tuần 1";
          statusSel.value = item.status || "active";
          titleInput.value = item.title || "";
          objectivesInput.value = item.objectives || "";
          courtNoteInput.value = item.courtNote || "";
          session1Input.value = item.session1 || "";
          session2Input.value = item.session2 || "";
          tacticalPins = Array.isArray(item.tacticalPins) ? item.tacticalPins.slice() : [];
          syncLessonsAndCourtBySport(item.lessonId || null);
          formTitle.textContent = "Đang chỉnh sửa giáo án tuần (2 tiết / tuần)";
          cancelBtn.style.display = "inline-flex";
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-status-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-status-lp");
          const nextStatus = btn.getAttribute("data-next-status");
          window.SportAPI.updateLessonPlan(id, { status: nextStatus });
          const meta = getPlanStatusMeta(nextStatus);
          window.SportApp.toast("Đã chuyển trạng thái giáo án sang: " + meta.label + ".");
          refreshTeacherSidebarTelemetry();
          renderPlans();
        });
      });

      listEl.querySelectorAll("[data-del-lp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteLessonPlan(btn.getAttribute("data-del-lp"));
          window.SportApp.toast("Đã xóa bản ghi giáo án.");
          refreshTeacherSidebarTelemetry();
          renderRoadmap();
          renderPlans();
        });
      });
    }

    function loadPlansWithState(delayMs, forceError) {
      runWithState({
        stateHost: stateHost,
        contentEls: [listEl],
        delayMs: delayMs,
        forceError: forceError,
        loadingText: "Đang tải danh sách giáo án và sơ đồ sân tập...",
        onRender: renderPlans,
        onRetry: function () {
          loadPlansWithState(220, false);
          window.SportApp.toast("Đã tải lại danh sách giáo án tuần.");
        }
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateLessonPlanForm()) return;

      const selectedLesson = window.SportAPI.getLessons().find(function (l) {
        return l.id === lessonSel.value;
      });
      const selectedSport = window.SportAPI.getSportById(sportSel.value);
      const weekNum = extractLessonNumber(weekInput.value.trim() + " " + titleInput.value.trim(), 1);
      const stage = getCurriculumStageMeta(weekNum);
      const s1Val = session1Input.value.trim();
      const s2Val = session2Input.value.trim();
      const firstMistake = selectedLesson && Array.isArray(selectedLesson.mistakes) && selectedLesson.mistakes.length ? selectedLesson.mistakes[0] : null;

      const payload = {
        sportId: sportSel.value,
        grade: gradeSel.value,
        week: weekInput.value.trim(),
        periodsPerWeek: 2,
        lessonId: selectedLesson ? selectedLesson.id : "",
        lessonTitle: selectedLesson ? selectedLesson.title : "",
        motionKey: selectedLesson ? selectedLesson.motionKey : "",
        stageKey: stage.key,
        stageLabel: stage.label,
        equipmentNote: selectedSport ? (selectedSport.equipmentSummary || "") : "",
        evaluationCriteria: selectedLesson && Array.isArray(selectedLesson.criteria) ? selectedLesson.criteria : [],
        commonMistakeTip: firstMistake ? (firstMistake.mistake + " → " + firstMistake.fix) : "",
        s1Segments: parseSessionSegments(s1Val, true),
        s2Segments: parseSessionSegments(s2Val, false),
        status: statusSel.value || "active",
        courtNote: courtNoteInput.value.trim(),
        title: titleInput.value.trim(),
        objectives: objectivesInput.value.trim(),
        session1: s1Val,
        session2: s2Val,
        tacticalPins: tacticalPins.slice(),
        teacherName: user.name
      };

      const editId = editIdInput.value;
      if (editId) {
        window.SportAPI.updateLessonPlan(editId, payload);
        window.SportApp.toast("Đã cập nhật giáo án tuần kèm video 3D & sơ đồ sân tập.");
      } else {
        window.SportAPI.addLessonPlan(payload);
        window.SportApp.toast("Đã thêm giáo án tuần mới (2 tiết / tuần) kèm sơ đồ sân SVG.");
      }
      resetForm();
      refreshTeacherSidebarTelemetry();
      renderRoadmap();
      renderPlans();
    });

    cancelBtn.addEventListener("click", resetForm);
    searchInput.addEventListener("input", renderPlans);
    filterSport.addEventListener("change", function () {
      if (filterSport.value !== "all") {
        roadmapSportId = filterSport.value;
        renderRoadmap();
      }
      renderPlans();
    });
    filterGrade.addEventListener("change", renderPlans);
    filterStatus.addEventListener("change", renderPlans);
    resetFilterBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterSport.value = "all";
      filterGrade.value = "all";
      filterStatus.value = "all";
      highlightedPlanId = "";
      renderRoadmap();
      renderPlans();
    });
    refreshBtn.addEventListener("click", function () {
      loadPlansWithState(220, false);
      renderRoadmap();
      window.SportApp.toast("Đã làm mới danh sách giáo án.");
    });
    simErrorBtn.addEventListener("click", function () {
      loadPlansWithState(200, true);
    });

    syncLessonsAndCourtBySport(null);
    const lpParams = new URLSearchParams(window.location.search);
    const lpParamSport = lpParams.get("sport");
    const lpParamWeek = Number(lpParams.get("week") || 0);
    if (lpParamSport && sports.some(function (s) { return s.id === lpParamSport; })) {
      sportSel.value = lpParamSport;
      filterSport.value = lpParamSport;
      roadmapSportId = lpParamSport;
      if (aiSportSel) aiSportSel.value = lpParamSport;
      syncLessonsAndCourtBySport(null);
    }
    if (lpParamWeek >= 1 && lpParamWeek <= 10) {
      const targetPlan = window.SportAPI.getLessonPlans().find(function (p) {
        return p.sportId === roadmapSportId && extractLessonNumber(p.week || p.title || p.id, 0) === lpParamWeek;
      });
      if (targetPlan) highlightedPlanId = targetPlan.id;
    }
    renderRoadmap();
    loadPlansWithState(0, false);
    if (highlightedPlanId) {
      window.setTimeout(function () {
        const el = document.getElementById("lp-card-" + highlightedPlanId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    }
  }

  function initTeacherMoveVideo() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-move-video", "Quản lý bài mô phỏng 3D (3 pha)");

    const sports = window.SportAPI.getSports();
    const presets = window.SportAPI.MOTION_PRESETS;
    const sportSel = document.getElementById("mv-sport");
    const levelSel = document.getElementById("mv-level");
    const statusSel = document.getElementById("mv-status");
    const titleInput = document.getElementById("mv-title");
    const motionSel = document.getElementById("mv-motion-key");
    const durationInput = document.getElementById("mv-duration");
    const summaryInput = document.getElementById("mv-summary");
    const stepsWrap = document.getElementById("mv-steps-builder");

    const form = document.getElementById("mv-form");
    const formAlert = document.getElementById("mv-form-alert");
    const editIdInput = document.getElementById("mv-edit-id");
    const headingEl = document.getElementById("mv-form-heading");
    const cancelBtn = document.getElementById("mv-cancel-edit");

    const searchInput = document.getElementById("mv-search");
    const filterSport = document.getElementById("mv-filter-sport");
    const filterLevel = document.getElementById("mv-filter-level");
    const filterStatus = document.getElementById("mv-filter-status");
    const resetFilterBtn = document.getElementById("mv-btn-reset-filter");
    const refreshBtn = document.getElementById("mv-btn-refresh");
    const simErrorBtn = document.getElementById("mv-btn-sim-error");
    const countLabel = document.getElementById("mv-count-label");
    const stateHost = document.getElementById("mv-state-host");
    const tableWrap = document.getElementById("mv-table-wrap");
    const listEl = document.getElementById("mv-list-body");

    const opts = sports.map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.name) + '</option>';
    }).join("");
    sportSel.innerHTML = opts;
    filterSport.innerHTML = '<option value="all">Tất cả 7 môn</option>' + opts;

    const lessonStripEl = document.getElementById("mv-lesson-strip");
    const editCurrentBtn = document.getElementById("btn-mv-edit-current");
    let loadedCriteria = null;
    let previewedLessonId = "";

    function getSportPresetsSorted(sportId) {
      const list = presets.filter(function (p) { return p.sportId === sportId; });
      const numbered = [];
      const others = [];
      list.forEach(function (p) {
        const m = String(p.label || "").match(/Bài\s+(\d+)/i);
        if (m) numbered.push({ p: p, num: Number(m[1]) });
        else others.push(p);
      });
      numbered.sort(function (a, b) { return a.num - b.num; });
      return {
        numbered: numbered.map(function (x) { return x.p; }),
        others: others,
        all: numbered.map(function (x) { return x.p; }).concat(others)
      };
    }

    function populateMotionPresetsForSport(sportId, preferredKey) {
      const grouped = getSportPresetsSorted(sportId);
      let html = "";
      if (grouped.numbered.length) {
        html += '<optgroup label="10 Bài mới nhất (SV1 — Chuẩn 2 tiết/tuần)">' +
          grouped.numbered.map(function (p) {
            return '<option value="' + p.key + '">' + esc(p.label) + '</option>';
          }).join("") +
          '</optgroup>';
      }
      if (grouped.others.length) {
        html += '<optgroup label="Mẫu bổ sung / Khác">' +
          grouped.others.map(function (p) {
            return '<option value="' + p.key + '">' + esc(p.label) + '</option>';
          }).join("") +
          '</optgroup>';
      }
      if (!html) {
        html = presets.map(function (p) {
          return '<option value="' + p.key + '">' + esc(p.label) + '</option>';
        }).join("");
      }
      motionSel.innerHTML = html;
      if (preferredKey && grouped.all.some(function (p) { return p.key === preferredKey; })) {
        motionSel.value = preferredKey;
      } else if (grouped.all.length) {
        motionSel.value = grouped.all[0].key;
      }
    }

    function loadLessonIntoPreviewAndForm(lessonItem, isEditMode) {
      if (!lessonItem) return;
      clearFormErrors(form, formAlert);
      previewedLessonId = lessonItem.id;
      editIdInput.value = isEditMode ? lessonItem.id : "";
      loadedCriteria = isEditMode && Array.isArray(lessonItem.criteria) && lessonItem.criteria.length
        ? lessonItem.criteria.map(function (c) { return Object.assign({}, c); })
        : null;
      sportSel.value = lessonItem.sportId;
      populateMotionPresetsForSport(lessonItem.sportId, lessonItem.motionKey);
      titleInput.value = lessonItem.title || "";
      levelSel.value = lessonItem.level || "Cơ bản";
      statusSel.value = lessonItem.status || "active";
      durationInput.value = lessonItem.duration || "Tiết 1 & Tiết 2 (2 tiết / tuần)";
      summaryInput.value = lessonItem.summary || "";
      stepsWrap.innerHTML = "";
      (lessonItem.steps || []).forEach(function (st, idx) {
        stepsWrap.appendChild(createStepBlock(st, idx));
      });
      if (isEditMode) {
        headingEl.textContent = "Đang chỉnh sửa: " + (lessonItem.title || "Bài hướng dẫn 3D");
        cancelBtn.style.display = "inline-flex";
        if (editCurrentBtn) editCurrentBtn.style.display = "none";
      } else {
        headingEl.textContent = "Xem trước mẫu: " + (lessonItem.title || "Bài hướng dẫn 3D");
        cancelBtn.style.display = "none";
        if (editCurrentBtn) editCurrentBtn.style.display = "inline-flex";
      }
      renderLessonStripForSport(lessonItem.sportId, lessonItem.id);
      syncLive3DPreview();
    }

    function renderLessonStripForSport(sportId, activeId) {
      if (!lessonStripEl) return;
      const spLessons = window.SportAPI.getLessons().filter(function (l) {
        return l.sportId === sportId;
      }).sort(function (a, b) {
        return extractLessonNumber(a.title || a.id, 99) - extractLessonNumber(b.title || b.id, 99);
      });
      if (!spLessons.length) {
        lessonStripEl.innerHTML = "";
        return;
      }
      lessonStripEl.innerHTML = spLessons.map(function (l, idx) {
        const m = String(l.title || "").match(/Bài\s+(\d+)/i);
        const shortLabel = m ? ("Bài " + m[1]) : ("Bài " + (idx + 1));
        const isAct = l.id === activeId;
        const offMark = l.status === "disabled" ? " (Ẩn)" : "";
        return '<button type="button" class="tc-mv-lesson-chip' + (isAct ? " active" : "") + '" data-strip-lesson="' + esc(l.id) + '" title="' + esc(l.title + offMark) + '">' + esc(shortLabel) + '</button>';
      }).join("");
      lessonStripEl.querySelectorAll("[data-strip-lesson]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.SportAPI.getLessons().find(function (x) {
            return x.id === btn.getAttribute("data-strip-lesson");
          });
          if (item) loadLessonIntoPreviewAndForm(item, false);
        });
      });
    }

    if (editCurrentBtn) {
      editCurrentBtn.addEventListener("click", function () {
        if (!previewedLessonId) return;
        const item = window.SportAPI.getLessons().find(function (x) { return x.id === previewedLessonId; });
        if (item) {
          loadLessonIntoPreviewAndForm(item, true);
          window.SportApp.toast("Đã bật chế độ chỉnh sửa trực tiếp cho: " + item.title);
        }
      });
    }

    populateMotionPresetsForSport(sportSel.value, null);
    renderLessonStripForSport(sportSel.value, editIdInput.value);

    bindLiveValidationClear(form, formAlert);

    const previewHost = document.getElementById("mv-3d-preview-host");
    const previewLabel = document.getElementById("mv-preview-label");
    const refreshPreviewBtn = document.getElementById("btn-mv-refresh-preview");
    let previewPlayer = null;

    function initPreviewPlayer() {
      if (!previewHost || !window.MotionPlayer) {
        if (previewHost) {
          previewHost.innerHTML = '<div class="empty-state" style="color:#e2e8f0;">Không tải được module MotionPlayer 3D. Vui lòng kiểm tra kết nối mạng (Three.js CDN).</div>';
        }
        return null;
      }
      if (!previewPlayer) {
        previewPlayer = new window.MotionPlayer(previewHost);
      }
      return previewPlayer;
    }

    function syncLive3DPreview() {
      const player = initPreviewPlayer();
      if (!player) return;
      const preset = presets.find(function (p) { return p.key === motionSel.value; });
      const rows = Array.from(stepsWrap.querySelectorAll(".mv-step-row"));
      const liveSteps = rows.map(function (r, idx) {
        const t = r.querySelector(".st-title").value.trim() || ("Pha " + (idx + 1));
        const d = r.querySelector(".st-detail").value.trim() || ("Đang xem trước " + t);
        return {
          title: t,
          detail: d,
          jointAngle: r.querySelector(".st-angle").value.trim(),
          centerOfGravity: r.querySelector(".st-cog").value.trim(),
          breathing: r.querySelector(".st-breath").value.trim()
        };
      });
      const previewLesson = {
        id: editIdInput.value || "mv_preview_temp",
        sportId: sportSel.value,
        motionKey: motionSel.value,
        title: titleInput.value.trim() || (preset ? preset.label : "Bài kỹ thuật xem trước"),
        level: levelSel.value,
        summary: summaryInput.value.trim(),
        steps: liveSteps
      };
      if (previewLabel) {
        previewLabel.textContent = "Đang trình chiếu: " + (preset ? preset.label : motionSel.value);
      }
      renderSportCarBanner(document.getElementById("mv-car-banner"), window.SportAPI.getSportById(sportSel.value) || sports[0]);
      try {
        player.loadLesson(previewLesson);
      } catch (e) {}
    }

    sportSel.addEventListener("change", function () {
      populateMotionPresetsForSport(sportSel.value, null);
      if (!editIdInput.value) {
        const spLessons = window.SportAPI.getLessons().filter(function (l) {
          return l.sportId === sportSel.value && l.status !== "disabled";
        });
        renderLessonStripForSport(sportSel.value, spLessons[0] ? spLessons[0].id : "");
        if (spLessons[0]) {
          loadLessonIntoPreviewAndForm(spLessons[0], false);
          return;
        }
      }
      renderLessonStripForSport(sportSel.value, editIdInput.value);
      syncLive3DPreview();
    });
    motionSel.addEventListener("change", function () {
      const matchedLesson = window.SportAPI.getLessons().find(function (l) {
        return l.motionKey === motionSel.value && l.sportId === sportSel.value;
      });
      if (matchedLesson && !editIdInput.value) {
        loadLessonIntoPreviewAndForm(matchedLesson, false);
        return;
      }
      syncLive3DPreview();
    });
    if (refreshPreviewBtn) {
      refreshPreviewBtn.addEventListener("click", function () {
        syncLive3DPreview();
        window.SportApp.toast("Đã đồng bộ phụ đề 3 pha lên khung xem trước 3D.");
      });
    }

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
        '<div class="form-group"><label class="form-label">Tên pha</label><input type="text" class="form-control st-title" value="' + esc(s.title) + '"></div>' +
        '<div class="form-group"><label class="form-label">Góc độ khớp</label><input type="text" class="form-control st-angle" value="' + esc(s.jointAngle) + '"></div>' +
        '</div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Trọng tâm</label><input type="text" class="form-control st-cog" value="' + esc(s.centerOfGravity) + '"></div>' +
        '<div class="form-group"><label class="form-label">Nhịp thở</label><input type="text" class="form-control st-breath" value="' + esc(s.breathing) + '"></div>' +
        '</div>' +
        '<div class="form-group"><label class="form-label">Phụ đề phân tích kỹ thuật chạy trên 3D</label><textarea class="form-control st-detail">' + esc(s.detail) + '</textarea></div>' +
        '<div class="form-row">' +
        '<div class="form-group"><label class="form-label">Lỗi sai thường gặp</label><input type="text" class="form-control st-mistake" value="' + esc(s.commonMistake) + '"></div>' +
        '<div class="form-group"><label class="form-label">Cách khắc phục</label><input type="text" class="form-control st-fix" value="' + esc(s.fix) + '"></div>' +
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
      clearFormErrors(form, formAlert);
      editIdInput.value = "";
      loadedCriteria = null;
      previewedLessonId = "";
      statusSel.value = "active";
      durationInput.value = "Tiết 1 & Tiết 2 (2 tiết / tuần)";
      headingEl.textContent = "Tạo bài mô phỏng 3D (3 pha) mới";
      cancelBtn.style.display = "none";
      if (editCurrentBtn) editCurrentBtn.style.display = "none";
      setDefaultSteps();
      populateMotionPresetsForSport(sportSel.value, null);
      renderLessonStripForSport(sportSel.value, "");
      syncLive3DPreview();
    }

    function validateMoveForm() {
      clearFormErrors(form, formAlert);
      let valid = true;

      if (titleInput.value.trim().length < 5) {
        setFieldError(titleInput, "Tiêu đề bài kỹ thuật cần tối thiểu 5 ký tự (không để trống hoặc chỉ gõ dấu cách).");
        valid = false;
      }

      if (durationInput.value.trim().length < 3) {
        setFieldError(durationInput, "Vui lòng nhập định mức thời lượng hợp lệ.");
        valid = false;
      }

      if (summaryInput.value.trim().length < 10) {
        setFieldError(summaryInput, "Tóm tắt mục tiêu động tác cần tối thiểu 10 ký tự.");
        valid = false;
      }

      const rows = Array.from(stepsWrap.querySelectorAll(".mv-step-row"));
      if (!rows.length) {
        showFormAlert(formAlert, "Bài mô phỏng cần ít nhất 1 pha động tác.");
        return false;
      }

      rows.forEach(function (r, idx) {
        const stTitle = r.querySelector(".st-title");
        const stDetail = r.querySelector(".st-detail");
        if (stTitle.value.trim().length < 4 || /^Pha\s*\d+\s*:\s*$/i.test(stTitle.value.trim())) {
          setFieldError(stTitle, "Vui lòng nhập tên cụ thể cho Pha #" + (idx + 1) + ".");
          valid = false;
        }
        if (stDetail.value.trim().length < 8) {
          setFieldError(stDetail, "Phụ đề phân tích kỹ thuật Pha #" + (idx + 1) + " cần tối thiểu 8 ký tự.");
          valid = false;
        }
      });

      if (!valid) {
        showFormAlert(formAlert, "Vui lòng điền đầy đủ thông tin hợp lệ cho bài mô phỏng 3D và từng pha động tác.");
        focusFirstInvalid(form);
      }
      return valid;
    }

    function renderLessonTable() {
      const allLessons = window.SportAPI.getLessons();
      const currentSports = window.SportAPI.getSports();
      const kw = norm(searchInput.value);
      const fSp = filterSport.value;
      const fLv = filterLevel.value;
      const fSt = filterStatus.value;

      const lessons = allLessons.filter(function (l) {
        const st = l.status || "active";
        const lv = l.level || "Cơ bản";
        if (fSp !== "all" && l.sportId !== fSp) return false;
        if (fLv !== "all" && lv !== fLv) return false;
        if (fSt !== "all" && st !== fSt) return false;
        if (!kw) return true;
        const sp = currentSports.find(function (x) { return x.id === l.sportId; });
        const preset = presets.find(function (p) { return p.key === l.motionKey; });
        const haystack = norm([
          l.title,
          l.summary,
          lv,
          sp ? sp.name : l.sportId,
          preset ? preset.label : l.motionKey
        ].join(" "));
        return haystack.indexOf(kw) !== -1;
      });

      if (countLabel) {
        countLabel.textContent = "Hiển thị " + lessons.length + " / " + allLessons.length + " bài động tác";
      }

      if (!lessons.length) {
        listEl.innerHTML = '<tr><td colspan="6" class="empty-state">Không có bài động tác 3D nào khớp với từ khóa hoặc bộ lọc.</td></tr>';
        return;
      }

      listEl.innerHTML = lessons.map(function (l) {
        const sp = currentSports.find(function (x) { return x.id === l.sportId; });
        const preset = presets.find(function (p) { return p.key === l.motionKey; });
        const stMeta = getLessonStatusMeta(l.status || "active");
        const isDisabled = stMeta.key === "disabled";

        return (
          '<tr class="' + (isDisabled ? "tc-row-disabled" : "") + '">' +
          '<td><span class="badge badge-brand">' + esc(sp ? sp.name : l.sportId) + '</span></td>' +
          '<td><strong>' + esc(l.title) + '</strong><div class="text-sm text-muted">' + esc(preset ? preset.label : l.motionKey) + '</div></td>' +
          '<td>' + esc(l.level || "Cơ bản") + '</td>' +
          '<td>' + (l.steps ? l.steps.length : 0) + ' pha</td>' +
          '<td><span class="badge ' + stMeta.badgeCls + '">' + esc(stMeta.label) + '</span></td>' +
          '<td><div class="table-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-mv="' + l.id + '">Sửa</button>' +
          '<button type="button" class="btn ' + (isDisabled ? "btn-soft" : "btn-outline") + ' btn-sm" data-toggle-mv="' + l.id + '">' + (isDisabled ? "Kích hoạt" : "Vô hiệu hóa") + '</button>' +
          (isDisabled ? '<button type="button" class="btn btn-danger btn-sm" data-del-mv="' + l.id + '">Xóa</button>' : '') +
          '</div></td>' +
          '</tr>'
        );
      }).join("");

      listEl.querySelectorAll("[data-edit-mv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.SportAPI.getLessons().find(function (x) { return x.id === btn.getAttribute("data-edit-mv"); });
          if (!item) return;
          loadLessonIntoPreviewAndForm(item, true);
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      listEl.querySelectorAll("[data-toggle-mv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = window.SportAPI.getLessons().find(function (x) { return x.id === btn.getAttribute("data-toggle-mv"); });
          if (!item) return;
          const next = (item.status || "active") === "disabled" ? "active" : "disabled";
          window.SportAPI.updateLesson(item.id, { status: next });
          window.SportApp.toast(next === "disabled" ? "Đã tạm vô hiệu hóa bài hướng dẫn 3D." : "Đã kích hoạt lại bài hướng dẫn 3D.");
          renderLessonStripForSport(sportSel.value, editIdInput.value || previewedLessonId);
          renderLessonTable();
        });
      });

      listEl.querySelectorAll("[data-del-mv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const delId = btn.getAttribute("data-del-mv");
          const linkedPlans = window.SportAPI.getLessonPlans().filter(function (p) { return p.lessonId === delId; });
          if (linkedPlans.length > 0) {
            const ok = window.confirm("Bài động tác này đang được gắn vào " + linkedPlans.length + " giáo án tuần. Bạn vẫn muốn xóa và để trang Giáo án tự đồng bộ lại?");
            if (!ok) return;
          }
          window.SportAPI.deleteLesson(delId);
          if (editIdInput.value === delId || previewedLessonId === delId) resetForm();
          else renderLessonStripForSport(sportSel.value, editIdInput.value || previewedLessonId);
          if (linkedPlans.length > 0) {
            window.SportApp.toast("Đã xóa bài 3D. Lưu ý: " + linkedPlans.length + " giáo án tuần sẽ tự liên kết lại khi mở trang Giáo án.", "warning");
          } else {
            window.SportApp.toast("Đã xóa vĩnh viễn bài hướng dẫn đã vô hiệu hóa.");
          }
          renderLessonTable();
        });
      });
    }

    function loadMovesWithState(delayMs, forceError) {
      runWithState({
        stateHost: stateHost,
        contentEls: [tableWrap],
        delayMs: delayMs,
        forceError: forceError,
        loadingText: "Đang tải thư viện bài mô phỏng động tác 3D...",
        onRender: renderLessonTable,
        onRetry: function () {
          loadMovesWithState(220, false);
          window.SportApp.toast("Đã tải lại thư viện bài động tác 3D.");
        }
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateMoveForm()) return;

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
      const existingLesson = editIdInput.value
        ? window.SportAPI.getLessons().find(function (l) { return l.id === editIdInput.value; })
        : null;
      const preservedCriteria = (Array.isArray(loadedCriteria) && loadedCriteria.length)
        ? loadedCriteria
        : (existingLesson && Array.isArray(existingLesson.criteria) && existingLesson.criteria.length
            ? existingLesson.criteria
            : [
                { label: "Tư thế chuẩn bị và phân bổ trọng tâm", maxPoints: 3 },
                { label: "Thực hiện chính xác pha phát lực / tiếp xúc", maxPoints: 4 },
                { label: "Hoàn thiện pha kết thúc và thu hồi", maxPoints: 3 }
              ]);

      const payload = {
        sportId: sportSel.value,
        motionKey: motionSel.value,
        title: titleInput.value.trim(),
        level: levelSel.value,
        status: statusSel.value || "active",
        duration: durationInput.value.trim(),
        summary: summaryInput.value.trim(),
        steps: steps,
        mistakes: mistakes,
        criteria: preservedCriteria
      };

      const editId = editIdInput.value;
      if (editId) {
        window.SportAPI.updateLesson(editId, payload);
        window.SportApp.toast("Đã cập nhật bài hướng dẫn 3D (giữ nguyên tiêu chí chấm riêng) và đồng bộ sang trang Học sinh.");
      } else {
        window.SportAPI.addLesson(payload);
        window.SportApp.toast("Đã thêm bài mô phỏng 3D mới vào hệ thống.");
      }
      resetForm();
      renderLessonStripForSport(sportSel.value, "");
      renderLessonTable();
    });

    cancelBtn.addEventListener("click", resetForm);
    searchInput.addEventListener("input", renderLessonTable);
    filterSport.addEventListener("change", renderLessonTable);
    filterLevel.addEventListener("change", renderLessonTable);
    filterStatus.addEventListener("change", renderLessonTable);
    resetFilterBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterSport.value = "all";
      filterLevel.value = "all";
      filterStatus.value = "all";
      renderLessonTable();
    });
    refreshBtn.addEventListener("click", function () {
      loadMovesWithState(220, false);
      window.SportApp.toast("Đã làm mới thư viện bài mô phỏng 3D.");
    });
    simErrorBtn.addEventListener("click", function () {
      loadMovesWithState(200, true);
    });

    setDefaultSteps();
    const mvParams = new URLSearchParams(window.location.search);
    const mvParamSport = mvParams.get("sport");
    const mvParamLesson = mvParams.get("lesson");
    const targetParamLesson = mvParamLesson
      ? window.SportAPI.getLessons().find(function (l) { return l.id === mvParamLesson; })
      : null;
    if (targetParamLesson && sports.some(function (s) { return s.id === targetParamLesson.sportId; })) {
      sportSel.value = targetParamLesson.sportId;
      filterSport.value = targetParamLesson.sportId;
    } else if (mvParamSport && sports.some(function (s) { return s.id === mvParamSport; })) {
      sportSel.value = mvParamSport;
      filterSport.value = mvParamSport;
    }
    populateMotionPresetsForSport(sportSel.value, targetParamLesson ? targetParamLesson.motionKey : null);
    const initialSportLessons = window.SportAPI.getLessons().filter(function (l) {
      return l.sportId === sportSel.value && l.status !== "disabled";
    });
    const startLesson = targetParamLesson || initialSportLessons[0] || null;
    renderLessonStripForSport(sportSel.value, startLesson ? startLesson.id : "");
    loadMovesWithState(0, false);
    window.requestAnimationFrame(function () {
      window.setTimeout(function () {
        if (startLesson) {
          loadLessonIntoPreviewAndForm(startLesson, false);
        } else {
          syncLive3DPreview();
        }
      }, 70);
    });
  }

  function initTeacherSkillGrading() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-skill-grading", "Chấm điểm thực hành học sinh");

    const sports = window.SportAPI.getSports();
    const searchInput = document.getElementById("gr-search");
    const filterSport = document.getElementById("gr-filter-sport");
    const filterClass = document.getElementById("gr-filter-class");
    const filterStatus = document.getElementById("gr-filter-status");
    const resetFilterBtn = document.getElementById("gr-btn-reset-filter");
    const refreshBtn = document.getElementById("gr-btn-refresh");
    const simErrorBtn = document.getElementById("gr-btn-sim-error");
    const countLabel = document.getElementById("gr-count-label");
    const stateHost = document.getElementById("gr-state-host");
    const tableWrap = document.getElementById("gr-table-wrap");
    const tbody = document.getElementById("gr-table-body");

    const gradePanel = document.getElementById("gr-active-panel");
    const gradeForm = document.getElementById("gr-grade-form");
    const formAlert = document.getElementById("gr-form-alert");
    const gradeTitle = document.getElementById("gr-active-title");
    const gradeMeta = document.getElementById("gr-active-meta");
    const criteriaWrap = document.getElementById("gr-criteria-inputs");
    const commentInput = document.getElementById("gr-teacher-comment");
    const totalDisplay = document.getElementById("gr-total-score");

    let activeRecordId = null;
    let lastFilteredScores = [];
    const rejectBtn = document.getElementById("gr-btn-reject");

    filterSport.innerHTML = '<option value="all">Tất cả 7 môn</option>' + sports.map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.name) + '</option>';
    }).join("");
    const grParams = new URLSearchParams(window.location.search);
    const grParamSport = grParams.get("sport");
    if (grParamSport && sports.some(function (s) { return s.id === grParamSport; })) {
      filterSport.value = grParamSport;
    }

    function populateClassFilter() {
      const classes = collectAllClassRecords();
      const prev = filterClass.value || "all";
      filterClass.innerHTML = '<option value="all">Tất cả lớp</option>' + classes.map(function (c) {
        return '<option value="' + esc(c.className) + '">Lớp ' + esc(c.className) + '</option>';
      }).join("");
      if ([].some.call(filterClass.options, function (o) { return o.value === prev; })) {
        filterClass.value = prev;
      }
    }

    bindLiveValidationClear(gradeForm, formAlert);

    function calcCriteriaSum() {
      let sum = 0;
      criteriaWrap.querySelectorAll(".gr-crit-input").forEach(function (inp) {
        const val = Number(inp.value);
        if (!Number.isNaN(val) && val >= 0) {
          sum += val;
        }
      });
      const rounded = Math.round(sum * 10) / 10;
      totalDisplay.textContent = rounded.toFixed(1) + " / 10";
      totalDisplay.style.color = rounded > 10 ? "#dc2626" : "";
      return rounded;
    }

    function openGradingPanel(record) {
      activeRecordId = record.id;
      clearFormErrors(gradeForm, formAlert);
      const lesson = window.SportAPI.getLessons().find(function (l) { return l.id === record.lessonId; });
      const sp = window.SportAPI.getSportById(record.sportId);
      const criteria = (lesson && lesson.criteria && lesson.criteria.length)
        ? lesson.criteria
        : [
            { label: "Tư thế chuẩn bị", maxPoints: 3 },
            { label: "Kỹ thuật động tác chính", maxPoints: 4 },
            { label: "Thu hồi & hiệu quả", maxPoints: 3 }
          ];

      gradeTitle.textContent = record.studentName + " (Lớp " + record.className + ") — " + record.lessonTitle;
      if (gradeMeta) {
        gradeMeta.textContent = (sp ? sp.name : record.sportId) + " • Tự chấm: " + Number(record.selfScore).toFixed(1) + "/10 • Thời lượng tập: " + window.SportApp.formatDuration(record.durationSec) + (record.autoFeedback ? " • Ghi chú tự tập: " + record.autoFeedback : "");
      }

      criteriaWrap.innerHTML = criteria.map(function (cr, idx) {
        const existingVal = record.criteriaScores && record.criteriaScores[idx] != null
          ? record.criteriaScores[idx]
          : Math.min(cr.maxPoints, Math.round((record.selfScore / 10) * cr.maxPoints * 10) / 10);
        return (
          '<div class="form-group tc-crit-card">' +
          '<label class="form-label">' + esc(cr.label) + ' (tối đa ' + cr.maxPoints + ' điểm)</label>' +
          '<div class="tc-crit-slider-row">' +
          '<input type="range" class="tc-crit-slider" min="0" max="' + cr.maxPoints + '" step="0.1" value="' + existingVal + '" data-sync-idx="' + idx + '">' +
          '<input type="number" class="form-control gr-crit-input tc-crit-num" data-max="' + cr.maxPoints + '" data-sync-idx="' + idx + '" step="0.1" value="' + existingVal + '">' +
          '</div>' +
          '</div>'
        );
      }).join("");

      commentInput.value = record.teacherComment || "";
      criteriaWrap.querySelectorAll(".tc-crit-slider").forEach(function (sl) {
        sl.addEventListener("input", function () {
          const idx = sl.getAttribute("data-sync-idx");
          const numInp = criteriaWrap.querySelector('.gr-crit-input[data-sync-idx="' + idx + '"]');
          if (numInp) {
            numInp.value = sl.value;
            clearFieldError(numInp);
          }
          calcCriteriaSum();
        });
      });
      criteriaWrap.querySelectorAll(".gr-crit-input").forEach(function (inp) {
        inp.addEventListener("input", function () {
          const maxPts = Number(inp.getAttribute("data-max")) || 10;
          const idx = inp.getAttribute("data-sync-idx");
          const slider = criteriaWrap.querySelector('.tc-crit-slider[data-sync-idx="' + idx + '"]');
          const raw = inp.value.trim();
          const num = Number(raw);
          if (raw === "" || Number.isNaN(num) || num < 0 || num > maxPts) {
            setFieldError(inp, "Điểm tiêu chí phải từ 0 đến " + maxPts + " điểm.");
          } else {
            clearFieldError(inp);
            if (slider) slider.value = String(num);
          }
          calcCriteriaSum();
        });
      });
      calcCriteriaSum();
      gradePanel.style.display = "block";
      gradePanel.scrollIntoView({ behavior: "smooth" });
    }

    function validateGradingForm() {
      clearFormErrors(gradeForm, formAlert);
      let valid = true;

      const inputs = Array.from(criteriaWrap.querySelectorAll(".gr-crit-input"));
      inputs.forEach(function (inp) {
        const maxPts = Number(inp.getAttribute("data-max")) || 10;
        const raw = inp.value.trim();
        const num = Number(raw);
        if (raw === "" || Number.isNaN(num)) {
          setFieldError(inp, "Vui lòng nhập điểm số hợp lệ.");
          valid = false;
        } else if (num < 0 || num > maxPts) {
          setFieldError(inp, "Điểm không hợp lệ (cho phép từ 0 đến tối đa " + maxPts + " điểm).");
          valid = false;
        }
      });

      const sum = calcCriteriaSum();
      if (sum < 0 || sum > 10) {
        valid = false;
      }

      if (commentInput.value.trim().length < 8) {
        setFieldError(commentInput, "Vui lòng ghi nhận xét phản hồi kỹ thuật tối thiểu 8 ký tự cho học sinh.");
        valid = false;
      }

      if (!valid) {
        showFormAlert(formAlert, "Điểm thành phần vượt khung cho phép hoặc thiếu nhận xét kỹ thuật. Vui lòng kiểm tra các ô báo đỏ.");
        focusFirstInvalid(gradeForm);
      }
      return valid;
    }

    function renderTable() {
      populateClassFilter();
      const allScores = window.SportAPI.getPracticeScores();
      const currentSports = window.SportAPI.getSports();
      const kw = norm(searchInput.value);
      const fSp = filterSport.value;
      const fCl = filterClass.value;
      const fSt = filterStatus.value;

      const scores = allScores.filter(function (s) {
        const matchSp = fSp === "all" || s.sportId === fSp;
        const matchCl = fCl === "all" || String(s.className).trim() === fCl;
        const matchSt = fSt === "all"
          || (fSt === "graded" && s.status === "graded")
          || (fSt === "rejected" && s.status === "rejected")
          || (fSt === "pending" && s.status !== "graded" && s.status !== "rejected");
        if (!matchSp || !matchCl || !matchSt) return false;
        if (!kw) return true;
        const sp = currentSports.find(function (x) { return x.id === s.sportId; });
        const haystack = norm([
          s.studentName,
          s.className,
          s.lessonTitle,
          s.teacherComment,
          sp ? sp.name : s.sportId
        ].join(" "));
        return haystack.indexOf(kw) !== -1;
      });
      lastFilteredScores = scores.slice();

      if (countLabel) {
        countLabel.textContent = "Hiển thị " + scores.length + " / " + allScores.length + " bài thực hành";
      }

      if (!scores.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">Không có bài tập thực hành nào khớp với từ khóa hoặc bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = scores.map(function (sc) {
        const sp = currentSports.find(function (x) { return x.id === sc.sportId; });
        const badge = sc.status === "graded"
          ? '<span class="badge tc-badge-active">Hoàn thành</span>'
          : (sc.status === "rejected"
              ? '<span class="badge tc-badge-rejected">Bị từ chối</span>'
              : '<span class="badge tc-badge-pending">Đang chờ chấm</span>');
        const commentPreview = sc.teacherComment
          ? '<div class="text-sm text-muted">' + esc(sc.teacherComment) + '</div>'
          : '';
        let gapHtml = '<span class="text-sm text-muted">--</span>';
        if (sc.teacherScore != null && sc.status === "graded") {
          const diff = Math.round((Number(sc.teacherScore) - Number(sc.selfScore)) * 10) / 10;
          const diffText = (diff > 0 ? "+" : "") + diff.toFixed(1);
          const diffCls = Math.abs(diff) <= 0.3 ? "tc-gap-ok" : (diff > 0 ? "tc-gap-pos" : "tc-gap-neg");
          gapHtml = '<span class="tc-gap-badge ' + diffCls + '">' + diffText + '</span>';
        }
        const actionLabel = sc.status === "graded" ? "Sửa điểm" : (sc.status === "rejected" ? "Xem / Chấm lại" : "Chấm điểm");
        return (
          '<tr>' +
          '<td>' + esc(sc.date) + '</td>' +
          '<td><strong>' + esc(sc.studentName) + '</strong><div class="text-sm text-muted">Lớp ' + esc(sc.className) + '</div></td>' +
          '<td>' + esc(sp ? sp.name : sc.sportId) + '</td>' +
          '<td>' + esc(sc.lessonTitle) + '<div class="text-sm text-muted">' + window.SportApp.formatDuration(sc.durationSec) + '</div></td>' +
          '<td><strong>' + Number(sc.selfScore).toFixed(1) + '</strong></td>' +
          '<td>' + gapHtml + '</td>' +
          '<td>' + (sc.teacherScore != null && sc.status === "graded" ? '<strong style="color:var(--brand-deep);">' + Number(sc.teacherScore).toFixed(1) + ' / 10</strong>' : '--') + '<div>' + badge + '</div>' + commentPreview + '</td>' +
          '<td><button type="button" class="btn btn-primary btn-sm" data-grade-id="' + sc.id + '">' + actionLabel + '</button></td>' +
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

    function loadGradingWithState(delayMs, forceError) {
      runWithState({
        stateHost: stateHost,
        contentEls: [tableWrap],
        delayMs: delayMs,
        forceError: forceError,
        loadingText: "Đang tải danh sách bài thực hành của học sinh...",
        onRender: renderTable,
        onRetry: function () {
          loadGradingWithState(220, false);
          window.SportApp.toast("Đã tải lại bảng chấm điểm kỹ thuật.");
        }
      });
    }

    gradeForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!activeRecordId) return;
      if (!validateGradingForm()) return;

      const parts = Array.from(criteriaWrap.querySelectorAll(".gr-crit-input")).map(function (i) {
        return Math.round(Number(i.value) * 10) / 10;
      });
      const total = Math.min(10, Math.max(0, calcCriteriaSum()));
      window.SportAPI.updatePracticeScore(activeRecordId, {
        criteriaScores: parts,
        teacherScore: total,
        teacherComment: commentInput.value.trim(),
        status: "graded"
      });
      gradePanel.style.display = "none";
      activeRecordId = null;
      window.SportApp.toast("Đã lưu điểm thực hành (" + total.toFixed(1) + "/10) và đồng bộ sang biểu đồ Học sinh.");
      refreshTeacherSidebarTelemetry();
      renderTable();
    });

    if (rejectBtn) {
      rejectBtn.addEventListener("click", function () {
        if (!activeRecordId) return;
        clearFormErrors(gradeForm, formAlert);
        if (commentInput.value.trim().length < 8) {
          setFieldError(commentInput, "Vui lòng ghi rõ lý do từ chối / yêu cầu làm lại tối thiểu 8 ký tự.");
          showFormAlert(formAlert, "Cần nhập lý do cụ thể trước khi từ chối bài tự tập của học sinh.");
          focusFirstInvalid(gradeForm);
          return;
        }
        window.SportAPI.updatePracticeScore(activeRecordId, {
          criteriaScores: [],
          teacherScore: null,
          teacherComment: commentInput.value.trim(),
          status: "rejected"
        });
        gradePanel.style.display = "none";
        activeRecordId = null;
        window.SportApp.toast("Đã chuyển bài thực hành sang trạng thái Bị từ chối / Yêu cầu làm lại.", "warning");
        refreshTeacherSidebarTelemetry();
        renderTable();
      });
    }

    document.getElementById("gr-close-panel").addEventListener("click", function () {
      clearFormErrors(gradeForm, formAlert);
      gradePanel.style.display = "none";
      activeRecordId = null;
    });

    searchInput.addEventListener("input", renderTable);
    filterSport.addEventListener("change", renderTable);
    filterClass.addEventListener("change", renderTable);
    filterStatus.addEventListener("change", renderTable);
    resetFilterBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterSport.value = "all";
      filterClass.value = "all";
      filterStatus.value = "all";
      renderTable();
    });
    refreshBtn.addEventListener("click", function () {
      loadGradingWithState(220, false);
      window.SportApp.toast("Đã làm mới danh sách bài thực hành.");
    });
    simErrorBtn.addEventListener("click", function () {
      loadGradingWithState(200, true);
    });

    document.querySelectorAll("#gr-comment-chips [data-chip]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const text = chip.getAttribute("data-chip") || "";
        const cur = commentInput.value.trim();
        commentInput.value = cur ? (cur + " " + text) : text;
        clearFieldError(commentInput);
        commentInput.focus();
      });
    });

    const exportCsvBtn = document.getElementById("gr-btn-export-csv");
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener("click", function () {
        const rows = lastFilteredScores.length ? lastFilteredScores : window.SportAPI.getPracticeScores();
        const curSports = window.SportAPI.getSports();
        const csvLines = ["Ngày tập,Học sinh,Lớp,Môn học,Bài kỹ thuật,Điểm tự chấm,Điểm GV,Chênh lệch,Trạng thái,Nhận xét"];
        rows.forEach(function (r) {
          const sp = curSports.find(function (x) { return x.id === r.sportId; });
          const gVal = r.teacherScore != null && r.status === "graded" ? Number(r.teacherScore).toFixed(1) : "";
          const delta = r.teacherScore != null && r.status === "graded" ? (Number(r.teacherScore) - Number(r.selfScore)).toFixed(1) : "";
          const statusLabel = r.status === "graded" ? "Hoàn thành" : (r.status === "rejected" ? "Bị từ chối" : "Đang chờ chấm");
          const safe = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
          csvLines.push([
            safe(r.date),
            safe(r.studentName),
            safe(r.className),
            safe(sp ? sp.name : r.sportId),
            safe(r.lessonTitle),
            safe(Number(r.selfScore).toFixed(1)),
            safe(gVal),
            safe(delta),
            safe(statusLabel),
            safe(r.teacherComment || "")
          ].join(","));
        });
        const blob = new Blob(["\uFEFF" + csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "bang-diem-thuc-hanh-sportcoach.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        window.SportApp.toast("Đã xuất " + rows.length + " dòng bảng điểm CSV đúng bộ lọc hiện tại!");
      });
    }

    loadGradingWithState(0, false);
    const grParamId = grParams.get("id");
    if (grParamId) {
      const targetRec = window.SportAPI.getPracticeScores().find(function (r) { return r.id === grParamId; });
      if (targetRec) openGradingPanel(targetRec);
    }
  }

  function initTeacherTournament() {
    const user = window.SportApp.requireAuth(["teacher"]);
    if (!user) return;
    window.SportApp.renderShell("teacher-tournament", "Quản lý giải đấu thể thao trường");

    const sports = window.SportAPI.getSports();
    const form = document.getElementById("tn-form");
    const formHeading = document.getElementById("tn-form-heading");
    const formAlert = document.getElementById("tn-form-alert");
    const cancelBtn = document.getElementById("tn-cancel-edit");
    const editIdEl = document.getElementById("tn-edit-id");

    const nameInput = document.getElementById("tn-name");
    const sportSel = document.getElementById("tn-sport");
    const dateInput = document.getElementById("tn-date");
    const timeInput = document.getElementById("tn-time");
    const statusSel = document.getElementById("tn-status");
    const venueInput = document.getElementById("tn-venue");
    const teamsInput = document.getElementById("tn-teams");
    const resultInput = document.getElementById("tn-result");
    const firstClassSel = document.getElementById("tn-first-class");
    const secondClassSel = document.getElementById("tn-second-class");
    const thirdClassSel = document.getElementById("tn-third-class");

    const rankSearchInput = document.getElementById("tn-rank-search");
    const rankGradeSel = document.getElementById("tn-rank-grade");
    const podiumGridEl = document.getElementById("tn-podium-grid");
    const rankingBodyEl = document.getElementById("tn-ranking-body");

    const searchInput = document.getElementById("tn-search");
    const filterSport = document.getElementById("tn-filter-sport");
    const filterStatus = document.getElementById("tn-filter-status");
    const resetFilterBtn = document.getElementById("tn-btn-reset-filter");
    const refreshBtn = document.getElementById("tn-btn-refresh");
    const simErrorBtn = document.getElementById("tn-btn-sim-error");
    const countLabel = document.getElementById("tn-count-label");
    const stateHost = document.getElementById("tn-state-host");
    const tableWrap = document.getElementById("tn-table-wrap");
    const listBody = document.getElementById("tn-table-body");

    const sportOpts = sports.map(function (s) {
      return '<option value="' + s.id + '">' + esc(s.name) + '</option>';
    }).join("");
    sportSel.innerHTML = sportOpts;
    filterSport.innerHTML = '<option value="all">Tất cả 7 môn</option>' + sportOpts;

    function populatePodiumSelects() {
      const classes = collectAllClassRecords();
      const optsHtml = '<option value="">-- Chưa xếp hạng --</option>' + classes.map(function (c) {
        return '<option value="' + esc(c.className) + '">Lớp ' + esc(c.className) + ' (Khối ' + esc(c.grade) + ')</option>';
      }).join("");
      [firstClassSel, secondClassSel, thirdClassSel].forEach(function (sel) {
        if (!sel) return;
        const prev = sel.value;
        sel.innerHTML = optsHtml;
        if (prev) sel.value = prev;
      });
    }

    populatePodiumSelects();
    bindLiveValidationClear(form, formAlert);

    function resetForm() {
      form.reset();
      clearFormErrors(form, formAlert);
      editIdEl.value = "";
      timeInput.value = "07:30";
      statusSel.value = "Đang mở đăng ký";
      firstClassSel.value = "";
      secondClassSel.value = "";
      thirdClassSel.value = "";
      formHeading.textContent = "Thêm / Cập nhật lịch thi đấu giải thể thao trường";
      cancelBtn.style.display = "none";
    }

    function resolveTournamentPodium(t) {
      if (t.firstClass || t.secondClass || t.thirdClass) {
        return {
          first: t.firstClass || "",
          second: t.secondClass || "",
          third: t.thirdClass || ""
        };
      }
      if (t.id === "tn_3" && t.status === "Đã hoàn thành" && !t.podiumEdited) {
        return { first: "12A3", second: "11A1", third: "10A2" };
      }
      return { first: "", second: "", third: "" };
    }

    function renderLeaderboard() {
      if (!rankingBodyEl || !podiumGridEl) return;
      const classes = collectAllClassRecords();
      const scores = window.SportAPI.getPracticeScores();
      const tournaments = window.SportAPI.getTournaments();

      const statsMap = {};
      classes.forEach(function (c) {
        statsMap[c.className] = {
          className: c.className,
          grade: c.grade,
          gold: 0,
          silver: 0,
          bronze: 0,
          practiceCount: 0,
          gradedCount: 0,
          scoreSum: 0
        };
      });

      function ensureClass(cn) {
        const clean = String(cn || "").trim();
        if (!clean) return null;
        if (!statsMap[clean]) {
          statsMap[clean] = {
            className: clean,
            grade: getGradeFromClass(clean),
            gold: 0,
            silver: 0,
            bronze: 0,
            practiceCount: 0,
            gradedCount: 0,
            scoreSum: 0
          };
        }
        return statsMap[clean];
      }

      tournaments.forEach(function (t) {
        if (t.status === "Đã hủy") return;
        const pod = resolveTournamentPodium(t);
        if (pod.first && ensureClass(pod.first)) statsMap[pod.first].gold += 1;
        if (pod.second && ensureClass(pod.second)) statsMap[pod.second].silver += 1;
        if (pod.third && ensureClass(pod.third)) statsMap[pod.third].bronze += 1;
      });

      scores.forEach(function (sc) {
        const entry = ensureClass(sc.className);
        if (!entry) return;
        entry.practiceCount += 1;
        if (sc.status === "graded") entry.gradedCount += 1;
        entry.scoreSum += (sc.teacherScore != null ? Number(sc.teacherScore) : Number(sc.selfScore));
      });

      const rankedAll = Object.keys(statsMap).map(function (k) {
        const item = statsMap[k];
        const avg = item.practiceCount ? (item.scoreSum / item.practiceCount) : 0;
        const totalPoints = (item.gold * 30) + (item.silver * 20) + (item.bronze * 10) + (item.practiceCount * 5) + Math.round(avg * 2);
        return Object.assign({}, item, {
          avgScore: avg,
          totalPoints: totalPoints
        });
      }).sort(function (a, b) {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.gold !== a.gold) return b.gold - a.gold;
        if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
        return a.className.localeCompare(b.className);
      }).map(function (item, index) {
        return Object.assign({}, item, { rank: index + 1 });
      });

      const kw = norm(rankSearchInput ? rankSearchInput.value : "");
      const fGr = rankGradeSel ? rankGradeSel.value : "all";

      const filteredRanks = rankedAll.filter(function (r) {
        if (fGr !== "all" && String(r.grade) !== fGr) return false;
        if (kw && norm("Lớp " + r.className + " Khối " + r.grade).indexOf(kw) === -1) return false;
        return true;
      });

      const topThree = filteredRanks.slice(0, 3);
      if (!topThree.length) {
        podiumGridEl.innerHTML = "";
      } else {
        podiumGridEl.innerHTML = topThree.map(function (r, idx) {
          const pos = idx + 1;
          const label = pos === 1 ? "Hạng Nhất Toàn Đoàn" : (pos === 2 ? "Hạng Nhì Thi Đua" : "Hạng Ba Phong Trào");
          return (
            '<div class="tc-podium-card rank-' + pos + '">' +
            '<span class="tc-rank-medal">#' + r.rank + ' • ' + label + '</span>' +
            '<h3>Lớp ' + esc(r.className) + ' <span class="text-sm text-muted">(Khối ' + esc(r.grade) + ')</span></h3>' +
            '<div class="mt-12"><strong>' + r.totalPoints + ' điểm thi đua</strong></div>' +
            '<div class="tc-medal-badges mt-12">' +
            '<span class="tc-medal-chip gold">HCV: ' + r.gold + '</span>' +
            '<span class="tc-medal-chip silver">HCB: ' + r.silver + '</span>' +
            '<span class="tc-medal-chip bronze">HCĐ: ' + r.bronze + '</span>' +
            '</div>' +
            '</div>'
          );
        }).join("");
      }

      if (!filteredRanks.length) {
        rankingBodyEl.innerHTML = '<tr><td colspan="5" class="empty-state">Không tìm thấy lớp nào phù hợp bộ lọc bảng xếp hạng.</td></tr>';
        return;
      }

      rankingBodyEl.innerHTML = filteredRanks.map(function (r) {
        const rankBadge = r.rank === 1
          ? '<span class="badge badge-orange">Hạng 1</span>'
          : (r.rank === 2
              ? '<span class="badge badge-blue">Hạng 2</span>'
              : (r.rank === 3 ? '<span class="badge badge-brand">Hạng 3</span>' : '<strong>#' + r.rank + '</strong>'));
        return (
          '<tr>' +
          '<td>' + rankBadge + '</td>' +
          '<td><strong>Lớp ' + esc(r.className) + '</strong><div class="text-sm text-muted">Khối ' + esc(r.grade) + '</div></td>' +
          '<td><div class="tc-medal-badges">' +
          '<span class="tc-medal-chip gold">Vàng: ' + r.gold + '</span>' +
          '<span class="tc-medal-chip silver">Bạc: ' + r.silver + '</span>' +
          '<span class="tc-medal-chip bronze">Đồng: ' + r.bronze + '</span>' +
          '</div></td>' +
          '<td>' + r.practiceCount + ' bài nộp • ĐTB: <strong>' + (r.practiceCount ? r.avgScore.toFixed(1) : "--") + '</strong></td>' +
          '<td><strong style="color:var(--brand-deep);font-size:1.02rem;">' + r.totalPoints + ' điểm</strong></td>' +
          '</tr>'
        );
      }).join("");
    }

    function validateTournamentForm() {
      clearFormErrors(form, formAlert);
      let valid = true;

      if (nameInput.value.trim().length < 5) {
        setFieldError(nameInput, "Tên giải đấu cần tối thiểu 5 ký tự (không nhập toàn khoảng trắng).");
        valid = false;
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateInput.value.trim())) {
        setFieldError(dateInput, "Vui lòng chọn ngày thi đấu hợp lệ.");
        valid = false;
      }

      if (!/^\d{2}:\d{2}$/.test(timeInput.value.trim())) {
        setFieldError(timeInput, "Vui lòng chọn giờ khai mạc hợp lệ.");
        valid = false;
      }

      if (venueInput.value.trim().length < 3) {
        setFieldError(venueInput, "Địa điểm sân bãi cần tối thiểu 3 ký tự.");
        valid = false;
      }

      if (teamsInput.value.trim().length < 3) {
        setFieldError(teamsInput, "Vui lòng nhập các đội hoặc khối lớp tham gia.");
        valid = false;
      }

      const c1 = firstClassSel.value;
      const c2 = secondClassSel.value;
      const c3 = thirdClassSel.value;
      if (c1 && c2 && c1 === c2) {
        setFieldError(secondClassSel, "Lớp Hạng Nhì không được trùng với lớp Hạng Nhất.");
        valid = false;
      }
      if (c1 && c3 && c1 === c3) {
        setFieldError(thirdClassSel, "Lớp Hạng Ba không được trùng với lớp Hạng Nhất.");
        valid = false;
      }
      if (c2 && c3 && c2 === c3) {
        setFieldError(thirdClassSel, "Lớp Hạng Ba không được trùng với lớp Hạng Nhì.");
        valid = false;
      }

      if (!valid) {
        showFormAlert(formAlert, "Thông tin lịch giải đấu chưa hợp lệ. Vui lòng kiểm tra các trường được đánh dấu đỏ.");
        focusFirstInvalid(form);
      }
      return valid;
    }

    function renderList() {
      const allItems = window.SportAPI.getTournaments();
      const currentSports = window.SportAPI.getSports();
      const kw = norm(searchInput.value);
      const fSp = filterSport.value;
      const fSt = filterStatus.value;

      const items = allItems.filter(function (t) {
        if (fSp !== "all" && t.sportId !== fSp) return false;
        if (fSt !== "all" && t.status !== fSt) return false;
        if (!kw) return true;
        const sp = currentSports.find(function (x) { return x.id === t.sportId; });
        const pod = resolveTournamentPodium(t);
        const haystack = norm([
          t.name,
          t.venue,
          t.teams,
          t.result,
          t.status,
          pod.first,
          pod.second,
          pod.third,
          sp ? sp.name : t.sportId
        ].join(" "));
        return haystack.indexOf(kw) !== -1;
      });

      if (countLabel) {
        countLabel.textContent = "Hiển thị " + items.length + " / " + allItems.length + " giải đấu";
      }

      if (!items.length) {
        listBody.innerHTML = '<tr><td colspan="6" class="empty-state">Không có lịch thi đấu giải thể thao nào khớp với từ khóa hoặc bộ lọc.</td></tr>';
        return;
      }

      listBody.innerHTML = items.map(function (t) {
        const sp = currentSports.find(function (x) { return x.id === t.sportId; });
        const statusCls = t.status === "Đã hoàn thành"
          ? "tc-badge-active"
          : (t.status === "Đã hủy"
              ? "tc-badge-cancelled"
              : (t.status === "Sắp diễn ra" ? "tc-badge-pending" : "badge-blue"));
        const pod = resolveTournamentPodium(t);
        const podiumHtml = (pod.first || pod.second || pod.third)
          ? '<div class="tc-medal-badges mt-12">' +
            (pod.first ? '<span class="tc-medal-chip gold">HCV: ' + esc(pod.first) + '</span>' : '') +
            (pod.second ? '<span class="tc-medal-chip silver">HCB: ' + esc(pod.second) + '</span>' : '') +
            (pod.third ? '<span class="tc-medal-chip bronze">HCĐ: ' + esc(pod.third) + '</span>' : '') +
            '</div>'
          : '';

        return (
          '<tr class="' + (t.status === "Đã hủy" ? "tc-row-disabled" : "") + '">' +
          '<td><strong>' + esc(t.name) + '</strong><div class="text-sm text-muted">' + esc(t.teams) + '</div></td>' +
          '<td>' + esc(sp ? sp.name : t.sportId) + '</td>' +
          '<td>' + esc(t.date) + ' • ' + esc(t.time) + '</td>' +
          '<td>' + esc(t.venue) + '</td>' +
          '<td><span class="badge ' + statusCls + '">' + esc(t.status) + '</span><div class="text-sm text-muted">' + esc(t.result || "") + '</div>' + podiumHtml + '</td>' +
          '<td><div class="table-actions">' +
          (t.status !== "Đã hủy" ? '<button type="button" class="btn btn-soft btn-sm" data-announce-tn="' + t.id + '">Đăng thông báo</button>' : '') +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-tn="' + t.id + '">Sửa</button>' +
          (t.status !== "Đã hủy"
            ? '<button type="button" class="btn btn-danger btn-sm" data-cancel-tn="' + t.id + '">Hủy giải</button>'
            : '<button type="button" class="btn btn-danger btn-sm" data-del-tn="' + t.id + '">Xóa hẳn</button>') +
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
          clearFormErrors(form, formAlert);
          populatePodiumSelects();
          const pod = resolveTournamentPodium(t);
          editIdEl.value = t.id;
          nameInput.value = t.name || "";
          sportSel.value = t.sportId;
          dateInput.value = t.date || "";
          timeInput.value = t.time || "07:30";
          venueInput.value = t.venue || "";
          teamsInput.value = t.teams || "";
          statusSel.value = t.status || "Đang mở đăng ký";
          resultInput.value = t.result || "";
          firstClassSel.value = pod.first;
          secondClassSel.value = pod.second;
          thirdClassSel.value = pod.third;
          formHeading.textContent = "Đang chỉnh sửa lịch giải đấu: " + t.name;
          cancelBtn.style.display = "inline-flex";
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      listBody.querySelectorAll("[data-cancel-tn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.updateTournament(btn.getAttribute("data-cancel-tn"), { status: "Đã hủy" });
          window.SportApp.toast("Đã chuyển giải đấu sang trạng thái Đã hủy.");
          renderList();
          renderLeaderboard();
        });
      });

      listBody.querySelectorAll("[data-del-tn]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteTournament(btn.getAttribute("data-del-tn"));
          window.SportApp.toast("Đã xóa vĩnh viễn giải đấu đã hủy.");
          renderList();
          renderLeaderboard();
        });
      });
    }

    function renderMatchupCards() {
      const grid = document.getElementById("tn-matchup-grid");
      if (!grid) return;
      const curSports = window.SportAPI.getSports();
      const items = window.SportAPI.getTournaments().filter(function (t) {
        return t.status !== "Đã hủy";
      }).slice(0, 4);

      if (!items.length) {
        grid.innerHTML = '<div class="empty-state">Chưa có lịch thi đấu nào đang mở.</div>';
        return;
      }

      const nowMs = Date.now();
      grid.innerHTML = items.map(function (t) {
        const sp = curSports.find(function (x) { return x.id === t.sportId; });
        const parts = String(t.teams || "").split(/\s+vs\s+/i);
        const sideA = (parts[0] || t.teams || "Đội A").trim();
        const sideB = (parts[1] || "Đội B").trim();
        const targetMs = new Date((t.date || "") + "T" + (t.time || "07:30") + ":00").getTime();
        let countdownText = "Đã hoàn thành";
        if (t.status !== "Đã hoàn thành" && !Number.isNaN(targetMs)) {
          const diffDays = Math.ceil((targetMs - nowMs) / 86400000);
          countdownText = diffDays > 0 ? ("Còn " + diffDays + " ngày") : (diffDays === 0 ? "Diễn ra hôm nay" : "Đang cập nhật KQ");
        }
        return (
          '<div class="tc-matchup-card">' +
          '<div class="tc-matchup-head">' +
          '<span class="badge badge-brand">' + esc(sp ? sp.name : t.sportId) + '</span>' +
          '<span class="tc-countdown-pill">' + esc(countdownText) + '</span>' +
          '</div>' +
          '<div class="tc-matchup-title">' + esc(t.name) + '</div>' +
          '<div class="tc-vs-row">' +
          '<div class="tc-vs-team">' + esc(sideA) + '</div>' +
          '<div class="tc-vs-badge">VS</div>' +
          '<div class="tc-vs-team">' + esc(sideB) + '</div>' +
          '</div>' +
          '<div class="tc-matchup-meta">' +
          '<div>Thời gian: <strong>' + esc(t.time) + ' • ' + esc(t.date) + '</strong></div>' +
          '<div>Sân bãi: <strong>' + esc(t.venue) + '</strong></div>' +
          '</div>' +
          '</div>'
        );
      }).join("");
    }

    function loadTournamentsWithState(delayMs, forceError) {
      renderMatchupCards();
      renderLeaderboard();
      runWithState({
        stateHost: stateHost,
        contentEls: [tableWrap],
        delayMs: delayMs,
        forceError: forceError,
        loadingText: "Đang đồng bộ lịch thi đấu và bảng xếp hạng lớp...",
        onRender: renderList,
        onRetry: function () {
          loadTournamentsWithState(220, false);
          window.SportApp.toast("Đã tải lại lịch thi đấu thể thao trường.");
        }
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateTournamentForm()) return;

      const payload = {
        name: nameInput.value.trim(),
        sportId: sportSel.value,
        date: dateInput.value.trim(),
        time: timeInput.value.trim(),
        venue: venueInput.value.trim(),
        teams: teamsInput.value.trim(),
        status: statusSel.value,
        result: resultInput.value.trim() || (statusSel.value === "Đã hoàn thành" ? "Đã tổng kết trao giải" : "Chưa thi đấu"),
        firstClass: firstClassSel.value,
        secondClass: secondClassSel.value,
        thirdClass: thirdClassSel.value,
        podiumEdited: true
      };

      if (editIdEl.value) {
        window.SportAPI.updateTournament(editIdEl.value, payload);
        window.SportApp.toast("Đã cập nhật lịch giải đấu và tính lại bảng xếp hạng lớp.");
      } else {
        window.SportAPI.addTournament(payload);
        window.SportApp.toast("Đã thêm lịch giải đấu mới.");
      }
      resetForm();
      refreshTeacherSidebarTelemetry();
      renderMatchupCards();
      renderList();
      renderLeaderboard();
    });

    cancelBtn.addEventListener("click", resetForm);
    if (rankSearchInput) rankSearchInput.addEventListener("input", renderLeaderboard);
    if (rankGradeSel) rankGradeSel.addEventListener("change", renderLeaderboard);

    searchInput.addEventListener("input", renderList);
    filterSport.addEventListener("change", renderList);
    filterStatus.addEventListener("change", renderList);
    resetFilterBtn.addEventListener("click", function () {
      searchInput.value = "";
      filterSport.value = "all";
      filterStatus.value = "all";
      renderList();
    });
    refreshBtn.addEventListener("click", function () {
      loadTournamentsWithState(220, false);
      window.SportApp.toast("Đã làm mới dữ liệu giải đấu và xếp hạng.");
    });
    simErrorBtn.addEventListener("click", function () {
      loadTournamentsWithState(200, true);
    });

    const BRACKET_KEY = "sportcoach_teacher_bracket";
    const bracketGrid = document.getElementById("tn-bracket-grid");
    const commitBracketBtn = document.getElementById("tn-btn-commit-bracket");
    const genBracketBtn = document.getElementById("tn-btn-gen-bracket");
    const resetBracketBtn = document.getElementById("tn-btn-reset-bracket");

    function loadBracketState() {
      try {
        const raw = localStorage.getItem(BRACKET_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return {
        semi1: ["10A1", "10A2"],
        semi2: ["11A1", "12A3"],
        w1: "",
        w2: "",
        champion: ""
      };
    }

    let bracketState = loadBracketState();

    function saveBracketState() {
      try {
        localStorage.setItem(BRACKET_KEY, JSON.stringify(bracketState));
      } catch (e) {}
    }

    function renderBracket() {
      if (!bracketGrid) return;
      const s1a = bracketState.semi1[0];
      const s1b = bracketState.semi1[1];
      const s2a = bracketState.semi2[0];
      const s2b = bracketState.semi2[1];
      const f1 = bracketState.w1 || "Chờ thắng BK1";
      const f2 = bracketState.w2 || "Chờ thắng BK2";

      bracketGrid.innerHTML =
        '<div class="tc-bracket-col">' +
        '<div class="tc-bracket-label">Vòng Bán kết</div>' +
        '<div class="tc-match-box">' +
        '<button type="button" class="tc-slot-btn ' + (bracketState.w1 === s1a ? "is-winner" : "") + '" data-br-semi="w1" data-team="' + esc(s1a) + '"><span>Lớp ' + esc(s1a) + '</span><span>' + (bracketState.w1 === s1a ? "THẮNG" : "") + '</span></button>' +
        '<button type="button" class="tc-slot-btn ' + (bracketState.w1 === s1b ? "is-winner" : "") + '" data-br-semi="w1" data-team="' + esc(s1b) + '"><span>Lớp ' + esc(s1b) + '</span><span>' + (bracketState.w1 === s1b ? "THẮNG" : "") + '</span></button>' +
        '</div>' +
        '<div class="tc-match-box">' +
        '<button type="button" class="tc-slot-btn ' + (bracketState.w2 === s2a ? "is-winner" : "") + '" data-br-semi="w2" data-team="' + esc(s2a) + '"><span>Lớp ' + esc(s2a) + '</span><span>' + (bracketState.w2 === s2a ? "THẮNG" : "") + '</span></button>' +
        '<button type="button" class="tc-slot-btn ' + (bracketState.w2 === s2b ? "is-winner" : "") + '" data-br-semi="w2" data-team="' + esc(s2b) + '"><span>Lớp ' + esc(s2b) + '</span><span>' + (bracketState.w2 === s2b ? "THẮNG" : "") + '</span></button>' +
        '</div>' +
        '</div>' +
        '<div class="tc-bracket-col">' +
        '<div class="tc-bracket-label">Trận Chung kết</div>' +
        '<div class="tc-match-box">' +
        '<button type="button" class="tc-slot-btn ' + (bracketState.champion && bracketState.champion === bracketState.w1 ? "is-winner" : "") + '" data-br-final="' + esc(bracketState.w1) + '" ' + (bracketState.w1 ? "" : "disabled") + '><span>' + (bracketState.w1 ? ("Lớp " + esc(f1)) : esc(f1)) + '</span><span>' + (bracketState.champion && bracketState.champion === bracketState.w1 ? "VÔ ĐỊCH" : "") + '</span></button>' +
        '<button type="button" class="tc-slot-btn ' + (bracketState.champion && bracketState.champion === bracketState.w2 ? "is-winner" : "") + '" data-br-final="' + esc(bracketState.w2) + '" ' + (bracketState.w2 ? "" : "disabled") + '><span>' + (bracketState.w2 ? ("Lớp " + esc(f2)) : esc(f2)) + '</span><span>' + (bracketState.champion && bracketState.champion === bracketState.w2 ? "VÔ ĐỊCH" : "") + '</span></button>' +
        '</div>' +
        '</div>' +
        '<div class="tc-champion-box">' +
        '<div class="tc-bracket-label" style="color:#fef08a;">Nhà Vô Địch</div>' +
        '<h3>' + (bracketState.champion ? ("Lớp " + esc(bracketState.champion)) : "Đang tranh tài") + '</h3>' +
        '<div class="text-sm" style="color:#fde68a;">' + (bracketState.champion ? "Vô địch giải thể thao cấp trường" : "Chọn đội thắng từ Bán kết → Chung kết") + '</div>' +
        '</div>';

      bracketGrid.querySelectorAll("[data-br-semi]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const slot = btn.getAttribute("data-br-semi");
          const team = btn.getAttribute("data-team");
          bracketState[slot] = team;
          if (bracketState.champion && bracketState.champion !== bracketState.w1 && bracketState.champion !== bracketState.w2) {
            bracketState.champion = "";
          }
          saveBracketState();
          renderBracket();
        });
      });

      bracketGrid.querySelectorAll("[data-br-final]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const team = btn.getAttribute("data-br-final");
          if (!team) return;
          bracketState.champion = team;
          saveBracketState();
          renderBracket();
          window.SportApp.toast("Chúc mừng Lớp " + team + " lên ngôi Vô địch!");
        });
      });
    }

    if (genBracketBtn) {
      genBracketBtn.addEventListener("click", function () {
        const pool = collectAllClassRecords().map(function (c) { return c.className; }).sort(function () { return Math.random() - 0.5; });
        while (pool.length < 4) pool.push("11A" + (pool.length + 1));
        bracketState = { semi1: [pool[0], pool[1]], semi2: [pool[2], pool[3]], w1: "", w2: "", champion: "" };
        saveBracketState();
        renderBracket();
        window.SportApp.toast("Đã bốc thăm ngẫu nhiên nhánh đấu Bán kết mới!");
      });
    }

    if (commitBracketBtn) {
      commitBracketBtn.addEventListener("click", function () {
        if (!bracketState.w1 || !bracketState.w2 || !bracketState.champion) {
          window.SportApp.toast("Vui lòng chọn đủ đội thắng Bán kết và Nhà vô địch trước khi ghi vào bảng xếp hạng.", "warning");
          return;
        }
        const champion = bracketState.champion;
        const runnerUp = champion === bracketState.w1 ? bracketState.w2 : bracketState.w1;
        const thirdCandidate = [bracketState.semi1[0], bracketState.semi1[1], bracketState.semi2[0], bracketState.semi2[1]]
          .find(function (c) { return c && c !== champion && c !== runnerUp; }) || "";
        const bracketTournament = window.SportAPI.getTournaments().find(function (t) { return t.source === "bracket"; });
        const sportId = sportSel.value || (sports[0] ? sports[0].id : "badminton");
        const entry = {
          name: "Giải Knockout Liên lớp (Nhánh đấu tự động)",
          sportId: sportId,
          date: window.SportAPI.todayStr(),
          time: "15:00",
          venue: "Nhà thi đấu trường THPT",
          teams: bracketState.semi1.concat(bracketState.semi2).join(", "),
          status: "Đã hoàn thành",
          result: "Vô địch: Lớp " + champion + " • Á quân: Lớp " + runnerUp,
          firstClass: champion,
          secondClass: runnerUp,
          thirdClass: thirdCandidate,
          podiumEdited: true,
          source: "bracket"
        };
        if (bracketTournament) window.SportAPI.updateTournament(bracketTournament.id, entry);
        else window.SportAPI.addTournament(entry);
        refreshTeacherSidebarTelemetry();
        renderMatchupCards();
        renderList();
        renderLeaderboard();
        window.SportApp.toast("Đã ghi kết quả nhánh đấu (HCV " + champion + ", HCB " + runnerUp + (thirdCandidate ? ", HCĐ " + thirdCandidate : "") + ") vào Bảng xếp hạng!");
      });
    }

    if (resetBracketBtn) {
      resetBracketBtn.addEventListener("click", function () {
        bracketState.w1 = "";
        bracketState.w2 = "";
        bracketState.champion = "";
        saveBracketState();
        renderBracket();
      });
    }

    renderBracket();
    loadTournamentsWithState(0, false);
  }

  function initNotificationsSearch() {
    const searchInput = document.getElementById("notif-search");
    const listEl = document.getElementById("notif-list");
    const composeForm = document.getElementById("notif-compose-form");
    if (!searchInput || !listEl) return;

    let isApplyingFilter = false;
    function applyKeywordFilter() {
      if (isApplyingFilter) return;
      isApplyingFilter = true;
      const kw = norm(searchInput.value);
      const cards = Array.from(listEl.querySelectorAll(".card"));
      const oldEmpty = listEl.querySelector(".tc-notif-search-empty");
      if (oldEmpty) oldEmpty.remove();
      if (!cards.length) {
        isApplyingFilter = false;
        return;
      }

      let shown = 0;
      cards.forEach(function (card) {
        const match = !kw || norm(card.textContent).indexOf(kw) !== -1;
        card.style.display = match ? "" : "none";
        if (match) shown += 1;
      });

      if (shown === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state tc-notif-search-empty";
        empty.textContent = "Không tìm thấy thông báo nào khớp với từ khóa vừa nhập.";
        listEl.appendChild(empty);
      }
      isApplyingFilter = false;
    }

    searchInput.addEventListener("input", applyKeywordFilter);
    const filterCat = document.getElementById("notif-filter-cat");
    if (filterCat) {
      filterCat.addEventListener("change", function () {
        window.setTimeout(applyKeywordFilter, 0);
      });
    }
    if (window.MutationObserver) {
      const obs = new MutationObserver(function () {
        if (!isApplyingFilter && searchInput.value.trim().length > 0) {
          applyKeywordFilter();
        }
      });
      obs.observe(listEl, { childList: true });
    }

    if (composeForm) {
      const titleInput = document.getElementById("notif-title");
      const msgInput = document.getElementById("notif-message");
      composeForm.setAttribute("novalidate", "novalidate");
      bindLiveValidationClear(composeForm, null);
      composeForm.addEventListener("submit", function (e) {
        clearFormErrors(composeForm, null);
        let ok = true;
        if (titleInput && titleInput.value.trim().length < 5) {
          setFieldError(titleInput, "Tiêu đề thông báo cần tối thiểu 5 ký tự (không nhập toàn khoảng trắng).");
          ok = false;
        }
        if (msgInput && msgInput.value.trim().length < 10) {
          setFieldError(msgInput, "Nội dung thông báo cần tối thiểu 10 ký tự.");
          ok = false;
        }
        if (!ok) {
          e.preventDefault();
          e.stopImmediatePropagation();
          focusFirstInvalid(composeForm);
        }
      }, true);
    }
  }

  function initDriveModeAndCommandPalette() {
    if (document.body.getAttribute("data-role") !== "teacher") return;
    document.body.setAttribute("data-drive-mode", "sport");
    try { localStorage.setItem("sportcoach_teacher_drive_mode", "sport"); } catch (e) {}

    const dock = document.createElement("div");
    dock.className = "tc-drive-dock";
    dock.setAttribute("aria-label", "Thanh điều khiển nhanh giáo viên");
    dock.innerHTML =
      '<span class="tc-sport-pill">SPORT</span>' +
      '<button type="button" class="tc-cmd-trigger" id="tc-open-cmd">Tìm nhanh Ctrl+K</button>';
    document.body.appendChild(dock);

    const overlay = document.createElement("div");
    overlay.className = "tc-cmd-overlay";
    overlay.id = "tc-cmd-overlay";
    overlay.innerHTML =
      '<div class="tc-cmd-dialog" role="dialog" aria-modal="true" aria-label="Tìm nhanh toàn hệ thống giáo viên">' +
      '<input type="search" class="tc-cmd-input" id="tc-cmd-input" placeholder="Gõ tên trang, môn thể thao hoặc siêu xe (VD: McLaren, Porsche, Apollo)...">' +
      '<div class="tc-cmd-list" id="tc-cmd-list"></div>' +
      '</div>';
    document.body.appendChild(overlay);

    const cmdInput = document.getElementById("tc-cmd-input");
    const cmdList = document.getElementById("tc-cmd-list");
    let currentItems = [];
    let selectedIdx = 0;

    function navigateTo(url) {
      window.location.href = url;
    }

    function buildCommands() {
      const cmds = [
        { label: "Tổng quan & 7 Môn GDTC THPT", tag: "Trang", run: function () { navigateTo("teacher-dashboard.html"); } },
        { label: "Soạn Giáo án & Sân chiến thuật SVG", tag: "Trang", run: function () { navigateTo("teacher-lesson-plan.html"); } },
        { label: "Quản lý Động tác 3D & Live Preview", tag: "Trang", run: function () { navigateTo("teacher-move-video.html"); } },
        { label: "Chấm điểm thực hành", tag: "Trang", run: function () { navigateTo("teacher-skill-grading.html"); } },
        { label: "Giải đấu, Nhánh đấu & Xếp hạng", tag: "Trang", run: function () { navigateTo("teacher-tournament.html"); } }
      ];
      if (window.SportAPI) {
        window.SportAPI.getSports().forEach(function (sp) {
          const car = getSportSupercar(sp.id);
          cmds.push({
            label: sp.name + " — " + car.model,
            tag: car.code,
            run: function () { navigateTo("teacher-lesson-plan.html?sport=" + encodeURIComponent(sp.id)); }
          });
        });
      }
      return cmds;
    }

    function renderCommands() {
      const kw = norm(cmdInput.value);
      currentItems = buildCommands().filter(function (c) {
        return !kw || norm(c.label + " " + c.tag).indexOf(kw) !== -1;
      });
      if (selectedIdx >= currentItems.length) selectedIdx = 0;
      if (!currentItems.length) {
        cmdList.innerHTML = '<div class="empty-state" style="color:#94a3b8;">Không tìm thấy lệnh phù hợp.</div>';
        return;
      }
      cmdList.innerHTML = currentItems.map(function (c, i) {
        return (
          '<button type="button" class="tc-cmd-item ' + (i === selectedIdx ? "is-selected" : "") + '" data-cmd-idx="' + i + '">' +
          '<span>' + esc(c.label) + '</span>' +
          '<span class="tc-cmd-tag">' + esc(c.tag) + '</span>' +
          '</button>'
        );
      }).join("");
      cmdList.querySelectorAll("[data-cmd-idx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = currentItems[Number(btn.getAttribute("data-cmd-idx"))];
          if (item && typeof item.run === "function") item.run();
        });
      });
    }

    function openCmd() {
      overlay.classList.add("open");
      cmdInput.value = "";
      selectedIdx = 0;
      renderCommands();
      window.setTimeout(function () { cmdInput.focus(); }, 20);
    }

    function closeCmd() {
      overlay.classList.remove("open");
    }

    document.getElementById("tc-open-cmd").addEventListener("click", openCmd);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeCmd();
    });
    cmdInput.addEventListener("input", renderCommands);
    cmdInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeCmd();
      if (e.key === "ArrowDown" && currentItems.length) {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % currentItems.length;
        renderCommands();
      }
      if (e.key === "ArrowUp" && currentItems.length) {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + currentItems.length) % currentItems.length;
        renderCommands();
      }
      if (e.key === "Enter" && currentItems[selectedIdx]) {
        e.preventDefault();
        currentItems[selectedIdx].run();
      }
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (overlay.classList.contains("open")) closeCmd();
        else openCmd();
      }
    });
  }

  function getCoachInitials(name) {
    const parts = String(name || "GV").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function refreshTeacherSidebarTelemetry() {
    if (!window.SportAPI) return;
    const sidebarEl = document.getElementById("app-sidebar");
    if (!sidebarEl) return;

    const activePlans = window.SportAPI.getLessonPlans().filter(function (p) {
      return (p.status || "active") === "active";
    }).length;
    const pendingScores = window.SportAPI.getPracticeScores().filter(function (s) {
      return s.status !== "graded" && s.status !== "rejected";
    }).length;
    const activeTournaments = window.SportAPI.getTournaments().filter(function (t) {
      return t.status !== "Đã hủy";
    }).length;

    const cells = sidebarEl.querySelectorAll(".tc-sb-tele-cell");
    if (cells.length >= 3) {
      const s0 = cells[0].querySelector("strong");
      const s1 = cells[1].querySelector("strong");
      const s2 = cells[2].querySelector("strong");
      if (s0) s0.textContent = String(activePlans);
      if (s1) s1.textContent = String(pendingScores);
      if (s2) s2.textContent = String(activeTournaments);
      cells[1].classList.toggle("is-hot", pendingScores > 0);
    }

    const gradeLink = sidebarEl.querySelector('.sidebar-nav a[href*="teacher-skill-grading.html"]');
    if (gradeLink) {
      const oldBadge = gradeLink.querySelector(".nav-badge");
      const oldGear = gradeLink.querySelector(".tc-sb-gear");
      if (pendingScores > 0) {
        if (oldGear) oldGear.remove();
        if (oldBadge) oldBadge.textContent = String(pendingScores);
        else {
          const b = document.createElement("span");
          b.className = "nav-badge";
          b.textContent = String(pendingScores);
          gradeLink.appendChild(b);
        }
      } else {
        if (oldBadge) oldBadge.remove();
        if (!oldGear) {
          const g = document.createElement("span");
          g.className = "tc-sb-gear";
          g.textContent = "G4";
          gradeLink.appendChild(g);
        }
      }
    }
  }

  function enhanceTeacherSidebar() {
    if (!window.SportApp || !window.SportAPI) return;
    const user = window.SportApp.getSession ? window.SportApp.getSession() : null;
    if (!user || user.role !== "teacher") return;

    const sidebarEl = document.getElementById("app-sidebar");
    if (!sidebarEl) return;
    if (sidebarEl.querySelector(".tc-sb-live-tag")) {
      refreshTeacherSidebarTelemetry();
      return;
    }

    const brandEl = sidebarEl.querySelector(".sidebar-brand");
    if (brandEl) {
      const liveTag = document.createElement("span");
      liveTag.className = "tc-sb-live-tag";
      liveTag.innerHTML = '<i class="tc-sb-live-dot"></i>PIT-WALL';
      brandEl.appendChild(liveTag);
    }

    const thumbEl = sidebarEl.querySelector(".sidebar-role-thumb");
    if (thumbEl) {
      const miniCar = document.createElement("div");
      miniCar.className = "tc-sb-mini-car";
      miniCar.innerHTML =
        '<svg viewBox="0 0 56 16" width="44" height="14" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<polygon points="1,11 9,9.5 9,12.5" fill="#ff4d00"></polygon>' +
        '<path d="M9 12.5 L11 7.5 L23 6.5 L29 3.5 L40 7 L52 9.8 L51 12.5 Z" fill="#ffd400"></path>' +
        '<path d="M25 6.8 L29.5 4.2 L38 7 Z" fill="#0a0d14"></path>' +
        '<circle cx="18" cy="12.5" r="2.8" fill="#0a0d14" stroke="#ffffff" stroke-width="0.9"></circle>' +
        '<circle cx="43" cy="12.5" r="2.8" fill="#0a0d14" stroke="#ffffff" stroke-width="0.9"></circle>' +
        '</svg>';
      thumbEl.appendChild(miniCar);
    }

    const activePlans = window.SportAPI.getLessonPlans().filter(function (p) {
      return (p.status || "active") === "active";
    }).length;
    const pendingScores = window.SportAPI.getPracticeScores().filter(function (s) {
      return s.status !== "graded" && s.status !== "rejected";
    }).length;
    const activeTournaments = window.SportAPI.getTournaments().filter(function (t) {
      return t.status !== "Đã hủy";
    }).length;

    const roleBody = sidebarEl.querySelector(".sidebar-role-body");
    if (roleBody) {
      const metaText = (user.department || "Tổ Thể dục") + (user.className ? " • " + user.className : "");
      roleBody.innerHTML =
        '<div class="tc-sb-coach-head">' +
        '<span class="tc-sb-avatar">' + esc(getCoachInitials(user.name)) + '</span>' +
        '<div style="min-width:0;">' +
        '<div class="role-name">GIÁO VIÊN • COACH ID</div>' +
        '<div class="user-name">' + esc(user.name) + '</div>' +
        '<div class="user-meta">' + esc(metaText) + '</div>' +
        '</div>' +
        '</div>' +
        '<div class="tc-sb-telemetry">' +
        '<div class="tc-sb-tele-cell"><strong>' + activePlans + '</strong><span>Giáo án</span></div>' +
        '<div class="tc-sb-tele-cell ' + (pendingScores > 0 ? "is-hot" : "") + '"><strong>' + pendingScores + '</strong><span>Chờ chấm</span></div>' +
        '<div class="tc-sb-tele-cell"><strong>' + activeTournaments + '</strong><span>Giải đấu</span></div>' +
        '</div>';
    }

    const navEl = sidebarEl.querySelector(".sidebar-nav");
    if (navEl) {
      const items = Array.from(navEl.querySelectorAll(".nav-item"));
      if (items[0]) {
        const sec1 = document.createElement("div");
        sec1.className = "tc-sb-sec-label";
        sec1.innerHTML = '<i></i>ĐIỀU HÀNH GIẢNG DẠY<em>G1–G5</em>';
        navEl.insertBefore(sec1, items[0]);
      }
      items.forEach(function (item, idx) {
        const href = item.getAttribute("href") || "";
        if (href.indexOf("teacher-lesson-plan.html") !== -1) {
          const labelSpan = item.querySelector("span");
          if (labelSpan) labelSpan.textContent = "Giáo án";
        }
        if (href.indexOf("notifications.html") !== -1) {
          const sec2 = document.createElement("div");
          sec2.className = "tc-sb-sec-label";
          sec2.innerHTML = '<i></i>HỆ THỐNG &amp; CÁ NHÂN<em>G6–G8</em>';
          navEl.insertBefore(sec2, item);
        }
        if (href.indexOf("teacher-skill-grading.html") !== -1 && pendingScores > 0 && !item.querySelector(".nav-badge")) {
          const b = document.createElement("span");
          b.className = "nav-badge";
          b.textContent = String(pendingScores);
          item.appendChild(b);
        } else if (!item.querySelector(".nav-badge")) {
          const gear = document.createElement("span");
          gear.className = "tc-sb-gear";
          gear.textContent = "G" + (idx + 1);
          item.appendChild(gear);
        }
      });
    }

    const footerEl = sidebarEl.querySelector(".sidebar-footer");
    if (footerEl && !footerEl.querySelector(".tc-sb-rpm-pod")) {
      const pod = document.createElement("button");
      pod.type = "button";
      pod.className = "tc-sb-rpm-pod";
      pod.innerHTML =
        '<span class="tc-sb-rpm-text">SPORT • CTRL+K</span>' +
        '<span class="tc-sb-rpm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>';
      pod.addEventListener("click", function () {
        const trigger = document.getElementById("tc-open-cmd");
        if (trigger) trigger.click();
      });
      footerEl.insertBefore(pod, footerEl.firstChild);
    }
  }

  if (window.SportApp && window.SportApp.renderShell && !window.SportApp._tcShellWrapped) {
    const baseRenderShell = window.SportApp.renderShell;
    window.SportApp.renderShell = function (activeKey, pageTitle) {
      const res = baseRenderShell.apply(window.SportApp, arguments);
      enhanceTeacherSidebar();
      disableTeacherSeasonVfx();
      return res;
    };
    window.SportApp._tcShellWrapped = true;
  }

  function initPrefetchNav() {
    const isTeacherRole = document.body.getAttribute("data-role") === "teacher";
    const sess = window.SportApp && window.SportApp.getSession ? window.SportApp.getSession() : null;
    if (!isTeacherRole && (!sess || sess.role !== "teacher")) return;

    const prefetched = {};
    function prefetchUrl(href) {
      if (!href || prefetched[href]) return;
      prefetched[href] = true;
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = href;
      document.head.appendChild(link);
    }

    document.addEventListener("pointerenter", function (e) {
      const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (/^(teacher-|notifications\.html|profile\.html|settings\.html)/.test(href)) {
        prefetchUrl(href);
      }
    }, true);
  }

  function disableTeacherSeasonVfx() {
    const sess = window.SportApp && window.SportApp.getSession ? window.SportApp.getSession() : null;
    const isTeacher = document.body.getAttribute("data-role") === "teacher" || (sess && sess.role === "teacher");
    if (!isTeacher) return;

    try {
      const prevPref = localStorage.getItem("sportcoach_season_enabled");
      if (window.SportApp && typeof window.SportApp.setSeasonEnabled === "function") {
        window.SportApp.setSeasonEnabled(false, false);
      }
      if (prevPref === null) localStorage.removeItem("sportcoach_season_enabled");
      else localStorage.setItem("sportcoach_season_enabled", prevPref);
    } catch (e) {}

    const canvas = document.getElementById("season-particle-canvas");
    if (canvas) {
      canvas.style.display = "none";
      const ctx = canvas.getContext ? canvas.getContext("2d") : null;
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    document.querySelectorAll(".season-fab, .season-toggle-btn, [data-season-toggle], .header-season-pills").forEach(function (el) {
      el.remove();
    });

    const seasonCard = document.getElementById("settings-season-card");
    if (seasonCard) seasonCard.style.display = "none";

    const topbar = document.getElementById("app-topbar");
    if (topbar) {
      topbar.querySelectorAll("h1, .topbar-title, span").forEach(function (el) {
        if (el.children.length === 0 && el.textContent && el.textContent.indexOf("Kỹ xảo 4 Mùa") !== -1) {
          el.textContent = el.textContent.replace(/\s*&\s*Kỹ xảo 4 Mùa/gi, "");
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    disableTeacherSeasonVfx();
    if (page === "teacher-dashboard") initTeacherDashboard();
    if (page === "teacher-lesson-plan") initTeacherLessonPlan();
    if (page === "teacher-move-video") initTeacherMoveVideo();
    if (page === "teacher-skill-grading") initTeacherSkillGrading();
    if (page === "teacher-tournament") initTeacherTournament();
    if (page === "notifications") window.setTimeout(initNotificationsSearch, 0);
    if (page === "settings") {
      const resetDemoBtn = document.getElementById("btn-reset-demo-data");
      if (resetDemoBtn) {
        resetDemoBtn.addEventListener("click", function () {
          window.setTimeout(function () {
            disableTeacherSeasonVfx();
            syncTeacherCurriculumWith3D(false);
            refreshTeacherSidebarTelemetry();
          }, 0);
        });
      }
    }
    window.setTimeout(function () {
      enhanceTeacherSidebar();
      disableTeacherSeasonVfx();
      initDriveModeAndCommandPalette();
      initPrefetchNav();
    }, 0);
    window.setTimeout(disableTeacherSeasonVfx, 90);
  });
})();
