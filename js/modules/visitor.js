(function () {
  "use strict";

  function initHomePage() {
    window.SportApp.renderPublicHeader("home");
    const sports = window.SportAPI.getSports();

    const statSports = document.getElementById("home-stat-sports");
    if (statSports) statSports.textContent = sports.length + " môn";

    const previewCourt = document.getElementById("home-court-preview");
    const courtTabs = document.getElementById("home-court-tabs");
    const courtName = document.getElementById("home-court-name");
    const courtTag = document.getElementById("home-court-tag");
    const courtSpecs = document.getElementById("home-court-specs");
    const courtCounter = document.getElementById("home-court-counter");
    const courtLegend = document.getElementById("home-court-legend");
    const courtPrevBtn = document.getElementById("home-court-prev");
    const courtNextBtn = document.getElementById("home-court-next");
    const court3dLink = document.getElementById("home-court-3d-link");
    const courtDetailLink = document.getElementById("home-court-detail-link");
    let activeCourtIdx = 0;

    function renderHomeCourt(idx, animate) {
      if (!sports.length || !previewCourt) return;
      activeCourtIdx = (idx + sports.length) % sports.length;
      const sp = sports[activeCourtIdx];
      const court = sp.court || { type: "badminton", length: 13.4, width: 6.1, surface: "Sân chuẩn", equipment: [] };
      if (animate) {
        previewCourt.classList.add("is-switching");
        setTimeout(function () { previewCourt.classList.remove("is-switching"); }, 160);
      }
      previewCourt.innerHTML = window.SportAPI.renderCourtSVG(court, sp.name);
      if (courtName) courtName.textContent = sp.name.toUpperCase();
      if (courtTag) courtTag.textContent = (sp.tag || "Sân thi đấu chuẩn").toUpperCase();
      if (courtSpecs) {
        courtSpecs.textContent = window.SportAPI.getCourtTypeLabel(court.type) + " • " + court.length + "m × " + court.width + "m" + (court.surface ? " • " + court.surface : "");
      }
      if (courtCounter) {
        courtCounter.textContent = String(activeCourtIdx + 1).padStart(2, "0") + " / " + String(sports.length).padStart(2, "0");
      }
      if (court3dLink) court3dLink.href = "pages/visitor-moves.html?sport=" + encodeURIComponent(sp.id);
      if (courtDetailLink) courtDetailLink.href = "pages/visitor-sports.html?sport=" + encodeURIComponent(sp.id);
      if (courtLegend) {
        const eq = Array.isArray(court.equipment) ? court.equipment : [];
        courtLegend.innerHTML = eq.length
          ? eq.map(function (item, i) {
              return (
                '<div class="g-eq-row" data-eq-row="' + i + '">' +
                '<span class="g-eq-num">' + (i + 1) + '</span>' +
                '<div class="g-eq-text"><strong>' + window.SportApp.escapeHtml(item.name) + '</strong><span>SL: ' + item.qty + ' • ' + window.SportApp.escapeHtml(item.zone) + '</span></div>' +
                '</div>'
              );
            }).join("")
          : '<div class="g-eq-empty">Chưa khai báo thiết bị cho sân này.</div>';

        const setEqActive = function (targetIdx) {
          courtLegend.querySelectorAll(".g-eq-row").forEach(function (r) {
            r.classList.toggle("is-active", r.getAttribute("data-eq-row") === String(targetIdx));
          });
          previewCourt.querySelectorAll(".court-marker").forEach(function (m) {
            m.classList.toggle("is-active", m.getAttribute("data-eq-idx") === String(targetIdx));
          });
        };

        courtLegend.querySelectorAll(".g-eq-row").forEach(function (row) {
          row.addEventListener("mouseenter", function () { setEqActive(row.getAttribute("data-eq-row")); });
          row.addEventListener("mouseleave", function () { setEqActive(-1); });
        });
        previewCourt.querySelectorAll(".court-marker").forEach(function (marker) {
          marker.addEventListener("mouseenter", function () { setEqActive(marker.getAttribute("data-eq-idx")); });
          marker.addEventListener("mouseleave", function () { setEqActive(-1); });
        });
      }
      if (courtTabs) {
        courtTabs.innerHTML = sports.map(function (s, i) {
          const isAct = i === activeCourtIdx;
          return '<button type="button" role="tab" aria-selected="' + (isAct ? "true" : "false") + '" class="g-ctab ' + (isAct ? "active" : "") + '" data-home-court-idx="' + i + '">' + window.SportApp.escapeHtml(s.name) + '</button>';
        }).join("");
        courtTabs.querySelectorAll("[data-home-court-idx]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            renderHomeCourt(Number(btn.getAttribute("data-home-court-idx")), true);
          });
        });
      }
    }

    if (courtPrevBtn) courtPrevBtn.addEventListener("click", function () { renderHomeCourt(activeCourtIdx - 1, true); });
    if (courtNextBtn) courtNextBtn.addEventListener("click", function () { renderHomeCourt(activeCourtIdx + 1, true); });
    renderHomeCourt(0, false);

    const grid = document.getElementById("home-sports-grid");
    if (grid) {
      grid.innerHTML = sports.map(function (s, idx) {
        return window.SportApp.renderScenicCard(s, {
          leftBadge: s.tag || "GDTC THPT",
          actionsHtml:
            '<a class="btn btn-accent btn-sm" href="pages/visitor-moves.html?sport=' + encodeURIComponent(s.id) + '">Xem sân khấu 3D</a>' +
            '<button type="button" class="btn btn-glass btn-sm" data-jump-court="' + idx + '">Xem sơ đồ sân</button>'
        });
      }).join("");
      grid.querySelectorAll("[data-jump-court]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          renderHomeCourt(Number(btn.getAttribute("data-jump-court")));
          const sec = document.getElementById("g-tactics");
          if (sec) sec.scrollIntoView({ behavior: "smooth" });
        });
      });
    }

    initHeroSupercarMotion();
    initHomeScrollHud();
  }

  function initHomeScrollHud() {
    const bar = document.getElementById("home-scroll-bar");
    const hero = document.getElementById("g-hero");
    const railItems = Array.from(document.querySelectorAll("[data-rail-target]"));
    const sectionIds = ["g-hero", "g-modes", "g-roster", "g-tactics"];
    let sectionTops = [];
    let maxScroll = 1;
    let scrollTicking = false;
    let lastActive = "";

    function measureLayout() {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      sectionTops = sectionIds.map(function (id) {
        const el = document.getElementById(id);
        return { id: id, top: el ? el.offsetTop : 0 };
      });
    }

    function updateScroll() {
      scrollTicking = false;
      const y = window.scrollY;
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      if (bar) bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";

      const probe = y + window.innerHeight * 0.42;
      let current = sectionIds[0];
      for (let i = 0; i < sectionTops.length; i++) {
        if (sectionTops[i].top <= probe) current = sectionTops[i].id;
      }
      if (current !== lastActive) {
        lastActive = current;
        railItems.forEach(function (item) {
          item.classList.toggle("active", item.getAttribute("data-rail-target") === current);
        });
      }
    }

    function onScroll() {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScroll);
      }
    }

    measureLayout();
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      measureLayout();
      onScroll();
    });

    if ("IntersectionObserver" in window) {
      if (hero) {
        const heroIo = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            hero.classList.toggle("is-offscreen", !entry.isIntersecting);
          });
        }, { threshold: 0.02 });
        heroIo.observe(hero);
      }

      const reveals = Array.from(document.querySelectorAll(".g-reveal"));
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06 });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll(".g-reveal").forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  function initHeroSupercarMotion() {
    const hero = document.querySelector(".g-hero");
    const mover = document.getElementById("home-car-mover");
    const plate = document.getElementById("home-car-plate");
    if (!hero || !mover) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rect = hero.getBoundingClientRect();
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = null;

    function refreshRect() {
      rect = hero.getBoundingClientRect();
    }

    function step() {
      if (hero.classList.contains("is-offscreen")) {
        rafId = null;
        return;
      }
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;
      mover.style.transform = "translate3d(" + (-curX * 16).toFixed(1) + "px," + (-curY * 8).toFixed(1) + "px,0)";
      if (plate) {
        plate.style.transform = "translate3d(" + (curX * 10).toFixed(1) + "px," + (curY * 5).toFixed(1) + "px,0) skewX(-16deg)";
      }
      if (Math.abs(targetX - curX) > 0.002 || Math.abs(targetY - curY) > 0.002) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function kick() {
      if (!rafId && !hero.classList.contains("is-offscreen")) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    hero.addEventListener("pointerenter", refreshRect);
    window.addEventListener("resize", refreshRect);
    hero.addEventListener("pointermove", function (e) {
      if (window.innerWidth <= 960 || hero.classList.contains("is-offscreen")) return;
      targetX = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5));
      targetY = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5));
      kick();
    }, { passive: true });

    hero.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      kick();
    });
  }

  function initVisitorSportsPage() {
    window.SportApp.renderPublicHeader("visitor-sports");
    const sports = window.SportAPI.getSports();
    const lessons = window.SportAPI.getLessons();
    const params = new URLSearchParams(window.location.search);
    const initialId = params.get("sport");

    const listEl = document.getElementById("visitor-sports-list");
    const searchEl = document.getElementById("visitor-sport-search");
    const courtPreview = document.getElementById("visitor-court-preview");
    const courtTitle = document.getElementById("visitor-court-title");
    const courtLegend = document.getElementById("visitor-court-legend");

    function showCourt(sport) {
      if (!sport || !courtPreview) return;
      courtTitle.textContent = "Sơ đồ sân nghệ thuật: " + sport.name + " (" + sport.court.length + "m × " + sport.court.width + "m) • 2 tiết / tuần";
      courtPreview.innerHTML = window.SportAPI.renderCourtSVG(sport.court, sport.name);
      const eq = (sport.court && sport.court.equipment) || [];
      courtLegend.innerHTML = eq.map(function (item, idx) {
        return (
          '<div class="eq-chip">' +
          '<span class="eq-num">' + (idx + 1) + '</span>' +
          '<div><strong>' + window.SportApp.escapeHtml(item.name) + '</strong><div class="text-sm text-muted">SL: ' + item.qty + ' • ' + window.SportApp.escapeHtml(item.zone) + '</div></div>' +
          '</div>'
        );
      }).join("");
    }

    function render() {
      const kw = String(searchEl ? searchEl.value : "").trim().toLowerCase();
      const filtered = sports.filter(function (s) {
        return !kw || s.name.toLowerCase().indexOf(kw) !== -1 || s.description.toLowerCase().indexOf(kw) !== -1;
      });
      if (!filtered.length) {
        listEl.innerHTML = '<div class="empty-state">Không tìm thấy môn học phù hợp.</div>';
        return;
      }
      listEl.innerHTML = filtered.map(function (s) {
        return window.SportApp.renderScenicCard(s, {
          metaText: s.session1 + " • " + s.session2,
          actionsHtml:
            '<button type="button" class="btn btn-glass btn-sm" data-view-court="' + s.id + '">Xem sơ đồ sân</button>' +
            '<a class="btn btn-accent btn-sm" href="visitor-moves.html?sport=' + encodeURIComponent(s.id) + '">Mở sân khấu 3D</a>'
        });
      }).join("");

      window.SportApp.bindTiltCards(listEl);

      listEl.querySelectorAll("[data-view-court]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const found = sports.find(function (x) { return x.id === btn.getAttribute("data-view-court"); });
          showCourt(found);
          courtPreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      });
    }

    if (searchEl) searchEl.addEventListener("input", render);
    render();
    const initialSport = sports.find(function (s) { return s.id === initialId; }) || sports[0];
    if (initialSport) showCourt(initialSport);
  }

  function initVisitorMovesPage() {
    window.SportApp.renderPublicHeader("visitor-moves");
    const sports = window.SportAPI.getSports();
    const lessons = window.SportAPI.getLessons();
    const params = new URLSearchParams(window.location.search);
    let activeSportId = params.get("sport") || (sports[0] ? sports[0].id : "badminton");
    if (!sports.some(function (s) { return s.id === activeSportId; }) && sports[0]) {
      activeSportId = sports[0].id;
    }
    let activeLessonId = null;
    let activeStepIndex = 0;

    const worldShell = document.getElementById("visitor-world-shell");
    const worldVista = document.getElementById("visitor-world-vista");
    const worldSportTitle = document.getElementById("visitor-world-sport-title");
    const worldSportDesc = document.getElementById("visitor-world-sport-desc");
    const tabsEl = document.getElementById("visitor-sport-tabs");
    const lessonSelect = document.getElementById("visitor-lesson-select");
    const playerHost = document.getElementById("visitor-motion-player");
    const titleEl = document.getElementById("visitor-lesson-title");
    const summaryEl = document.getElementById("visitor-lesson-summary");
    const stepsEl = document.getElementById("visitor-step-buttons");
    const detailEl = document.getElementById("visitor-step-detail");

    function applySportWorld() {
      const sp = sports.find(function (x) { return x.id === activeSportId; }) || sports[0];
      if (!sp) return;
      if (worldShell) worldShell.setAttribute("data-sport", sp.id);
      if (worldVista) worldVista.innerHTML = window.SportAPI.renderSportSceneSVG(sp.id, "vista");
      if (worldSportTitle) worldSportTitle.textContent = sp.name + " — Sân khấu mô phỏng 3D";
      if (worldSportDesc) worldSportDesc.textContent = sp.description;
    }

    applySportWorld();

    const player = new window.MotionPlayer(playerHost);
    player.onPhaseChange(function (phaseIdx) {
      activeStepIndex = phaseIdx;
      renderStepDetailOnly();
    });

    function renderTabs() {
      tabsEl.innerHTML = sports.map(function (s) {
        return '<button type="button" class="pill-tab ' + (s.id === activeSportId ? "active" : "") + '" data-sport-id="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + ' • 2 tiết/tuần</button>';
      }).join("");
      tabsEl.querySelectorAll("[data-sport-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeSportId = btn.getAttribute("data-sport-id");
          activeLessonId = null;
          activeStepIndex = 0;
          applySportWorld();
          renderTabs();
          renderLessonList();
        });
      });
    }

    function renderLessonList() {
      const sportLessons = lessons.filter(function (l) { return l.sportId === activeSportId; });
      if (!sportLessons.length) {
        lessonSelect.innerHTML = '<option value="">Chưa có bài kỹ thuật</option>';
        return;
      }
      if (!activeLessonId || !sportLessons.some(function (l) { return l.id === activeLessonId; })) {
        activeLessonId = sportLessons[0].id;
      }
      lessonSelect.innerHTML = sportLessons.map(function (l) {
        return '<option value="' + l.id + '"' + (l.id === activeLessonId ? " selected" : "") + '>' + window.SportApp.escapeHtml(l.title) + ' (' + window.SportApp.escapeHtml(l.level) + ')</option>';
      }).join("");
      loadSelectedLesson();
    }

    function loadSelectedLesson() {
      const lesson = lessons.find(function (l) { return l.id === activeLessonId; });
      if (!lesson) return;
      titleEl.textContent = lesson.title;
      summaryEl.textContent = lesson.summary;
      player.loadLesson(lesson);
      renderStepDetailOnly();
    }

    function renderStepDetailOnly() {
      const lesson = lessons.find(function (l) { return l.id === activeLessonId; });
      if (!lesson) return;
      const steps = lesson.steps || [];
      if (activeStepIndex >= steps.length) activeStepIndex = 0;
      stepsEl.innerHTML = steps.map(function (st, idx) {
        return (
          '<button type="button" class="step-btn ' + (idx === activeStepIndex ? "active" : "") + '" data-step-idx="' + idx + '">' +
          '<span class="step-num">' + (idx + 1) + '</span>' +
          '<div><strong>' + window.SportApp.escapeHtml(st.title) + '</strong></div>' +
          '</button>'
        );
      }).join("");

      stepsEl.querySelectorAll("[data-step-idx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeStepIndex = Number(btn.getAttribute("data-step-idx"));
          player.seekPhase(activeStepIndex);
          renderStepDetailOnly();
        });
      });

      const cur = steps[activeStepIndex];
      if (cur) {
        detailEl.innerHTML =
          '<h4>' + window.SportApp.escapeHtml(cur.title) + '</h4>' +
          '<p class="mt-12">' + window.SportApp.escapeHtml(cur.detail) + '</p>' +
          '<div class="biomech-grid">' +
          '<div class="biomech-item"><span>Góc độ khớp</span><strong>' + window.SportApp.escapeHtml(cur.jointAngle) + '</strong></div>' +
          '<div class="biomech-item"><span>Trọng tâm</span><strong>' + window.SportApp.escapeHtml(cur.centerOfGravity) + '</strong></div>' +
          '<div class="biomech-item"><span>Nhịp thở</span><strong>' + window.SportApp.escapeHtml(cur.breathing) + '</strong></div>' +
          '</div>' +
          '<div class="mistake-box"><strong>Lỗi hay gặp:</strong> ' + window.SportApp.escapeHtml(cur.commonMistake) + '<br><strong>Khắc phục:</strong> ' + window.SportApp.escapeHtml(cur.fix) + '</div>';
      }
    }

    if (lessonSelect) {
      lessonSelect.addEventListener("change", function () {
        activeLessonId = lessonSelect.value;
        activeStepIndex = 0;
        loadSelectedLesson();
      });
    }

    renderTabs();
    renderLessonList();
  }

  function initVisitorFeedbackPage() {
    window.SportApp.renderPublicHeader("visitor-feedback");
    const FEEDBACK_KEY = "sportcoach_sport_feedbacks";
    const sports = window.SportAPI.getSports();
    const defaultFeedbacks = [
      { id: "fb_1", sportId: "badminton", author: "Lê Hoàng Nam", role: "Học sinh THPT", topic: "Video mô phỏng 3D", rating: 5, message: "10 bài Cầu lông xoay 360° và tua chậm 0.25x rất dễ nhìn góc khuỷu tay khi phông cầu và đập cầu.", date: "2026-10-14", helpful: 12 },
      { id: "fb_2", sportId: "football", author: "Nguyễn Gia Huy", role: "Học sinh THPT", topic: "Giáo án 2 tiết / tuần", rating: 5, message: "Phân bổ Tiết 1 xem mô phỏng 3D và Tiết 2 thực hành dẫn bóng, chuyền lòng trong trên sân cực kỳ hợp lý.", date: "2026-10-13", helpful: 9 },
      { id: "fb_3", sportId: "basketball", author: "Phạm Minh Anh", role: "Khách tham quan", topic: "Video mô phỏng 3D", rating: 4, message: "Bài ném rổ B.E.E.F và lên rổ 2 bước thể hiện quỹ đạo bóng vào bảng rổ rõ ràng, mong bổ sung thêm góc nhìn sau lưng.", date: "2026-10-12", helpful: 7 },
      { id: "fb_4", sportId: "volleyball", author: "Cô Trần Thu Hà", role: "Giáo viên", topic: "Dụng cụ & Sơ đồ sân bãi", rating: 5, message: "Bản đồ sân 18m x 9m kèm chú thích vị trí lưới, vạch 3m giúp học sinh dễ hình dung đội hình xoay vòng 6 vị trí.", date: "2026-10-11", helpful: 11 },
      { id: "fb_5", sportId: "athletics", author: "Đặng Quốc Khánh", role: "Học sinh THPT", topic: "Gương AI & Tự luyện tập", rating: 5, message: "Nhật ký ghi quãng chạy, số vòng và tốc độ m/s so với chuẩn khối 11 giúp mình biết rõ cần cải thiện chạy nước rút 100m.", date: "2026-10-10", helpful: 8 },
      { id: "fb_6", sportId: "shuttlecock", author: "Bùi Thanh Trúc", role: "Phụ huynh", topic: "Giáo án 2 tiết / tuần", rating: 4, message: "Con em tự ôn kỹ thuật tâng cầu đùi và mu bàn chân ở nhà theo từng pha rất hào hứng, giao diện tối dễ nhìn.", date: "2026-10-09", helpful: 6 },
      { id: "fb_7", sportId: "aerobics", author: "Vũ Bảo Ngọc", role: "Học sinh THPT", topic: "Đề xuất cải tiến", rating: 5, message: "Chuỗi 7 bước cơ bản từ March đến Jumping Jack chia nhịp 4/4 dễ tập theo nhóm, đề xuất thêm gợi ý nhịp BPM từng bài.", date: "2026-10-08", helpful: 10 }
    ];

    function readFeedbacks() {
      try {
        const raw = localStorage.getItem(FEEDBACK_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length) return parsed;
        }
      } catch (e) {}
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(defaultFeedbacks));
      return defaultFeedbacks.slice();
    }

    function saveFeedbacks(list) {
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list));
    }

    const params = new URLSearchParams(window.location.search);
    let activeSport = params.get("sport") || "all";
    if (activeSport !== "all" && !sports.some(function (s) { return s.id === activeSport; })) {
      activeSport = "all";
    }

    const tabsEl = document.getElementById("fb-sport-tabs");
    const barsEl = document.getElementById("fb-rating-bars");
    const feedEl = document.getElementById("fb-feed-list");
    const ratingFilterEl = document.getElementById("fb-filter-rating");
    const searchEl = document.getElementById("fb-search");
    const sportSelEl = document.getElementById("fb-sport");
    const authorEl = document.getElementById("fb-author");
    const roleEl = document.getElementById("fb-role");
    const topicEl = document.getElementById("fb-topic");
    const msgEl = document.getElementById("fb-message");
    const errEl = document.getElementById("fb-form-error");
    const ratingValEl = document.getElementById("fb-rating-value");
    const starLabelEl = document.getElementById("fb-star-label");
    const starBtns = Array.from(document.querySelectorAll("#fb-star-picker [data-star]"));

    const STAR_LABELS = {
      1: "1 / 5 — Cần cải thiện nhiều",
      2: "2 / 5 — Chưa hài lòng",
      3: "3 / 5 — Bình thường",
      4: "4 / 5 — Khá tốt",
      5: "5 / 5 — Rất hài lòng"
    };

    if (sportSelEl) {
      sportSelEl.innerHTML = sports.map(function (s) {
        return '<option value="' + s.id + '">' + window.SportApp.escapeHtml(s.name) + '</option>';
      }).join("");
      if (activeSport !== "all") sportSelEl.value = activeSport;
    }

    const sess = window.SportApp.getSession();
    if (sess && authorEl && !authorEl.value) {
      authorEl.value = sess.name || "";
      if (roleEl) {
        roleEl.value = sess.role === "teacher" ? "Giáo viên" : (sess.role === "student" ? "Học sinh THPT" : "Khách tham quan");
      }
    }

    function setStarPicker(val) {
      const n = Math.max(1, Math.min(5, Number(val) || 5));
      if (ratingValEl) ratingValEl.value = String(n);
      if (starLabelEl) starLabelEl.textContent = STAR_LABELS[n] || STAR_LABELS[5];
      starBtns.forEach(function (b) {
        b.classList.toggle("active", Number(b.getAttribute("data-star")) <= n);
      });
    }

    starBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setStarPicker(btn.getAttribute("data-star"));
      });
    });
    setStarPicker(5);

    function renderAll() {
      const all = readFeedbacks();
      const total = all.length;
      const avg = total
        ? (all.reduce(function (a, b) { return a + (Number(b.rating) || 0); }, 0) / total)
        : 0;
      const positive = total
        ? Math.round((all.filter(function (x) { return Number(x.rating) >= 4; }).length / total) * 100)
        : 0;

      const bySport = sports.map(function (sp) {
        const items = all.filter(function (f) { return f.sportId === sp.id; });
        const spAvg = items.length
          ? items.reduce(function (a, b) { return a + (Number(b.rating) || 0); }, 0) / items.length
          : 0;
        return { sport: sp, count: items.length, avg: spAvg };
      });
      const best = bySport.slice().sort(function (a, b) {
        return (b.avg - a.avg) || (b.count - a.count);
      })[0];

      const statTotal = document.getElementById("fb-stat-total");
      const statAvg = document.getElementById("fb-stat-avg");
      const statTop = document.getElementById("fb-stat-top");
      const statPos = document.getElementById("fb-stat-positive");
      if (statTotal) statTotal.textContent = String(total);
      if (statAvg) statAvg.textContent = avg.toFixed(1) + " ★";
      if (statTop) statTop.textContent = best && best.count ? best.sport.name : "--";
      if (statPos) statPos.textContent = positive + "%";

      if (tabsEl) {
        const tabHtml = ['<button type="button" class="pill-tab ' + (activeSport === "all" ? "active" : "") + '" data-fb-sport="all">Tất cả 7 môn (' + total + ')</button>']
          .concat(bySport.map(function (item) {
            return '<button type="button" class="pill-tab ' + (activeSport === item.sport.id ? "active" : "") + '" data-fb-sport="' + item.sport.id + '">' + window.SportApp.escapeHtml(item.sport.name) + ' (' + item.count + ')</button>';
          }));
        tabsEl.innerHTML = tabHtml.join("");
        tabsEl.querySelectorAll("[data-fb-sport]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            activeSport = btn.getAttribute("data-fb-sport");
            if (activeSport !== "all" && sportSelEl) sportSelEl.value = activeSport;
            renderAll();
          });
        });
      }

      if (barsEl) {
        barsEl.innerHTML = bySport.map(function (item) {
          const pct = Math.round((item.avg / 5) * 100);
          return (
            '<div class="fb-bar-row">' +
            '<div class="fb-bar-name">' + window.SportApp.escapeHtml(item.sport.name) + '</div>' +
            '<div class="fb-bar-track"><div class="fb-bar-fill" style="width:' + pct + '%;"></div></div>' +
            '<div class="fb-bar-score">' + (item.count ? item.avg.toFixed(1) + ' ★ (' + item.count + ')' : 'Chưa có') + '</div>' +
            '</div>'
          );
        }).join("");
      }

      const rFilter = ratingFilterEl ? ratingFilterEl.value : "all";
      const kw = String(searchEl ? searchEl.value : "").trim().toLowerCase();
      const filtered = all.filter(function (item) {
        const matchSp = activeSport === "all" || item.sportId === activeSport;
        const r = Number(item.rating) || 0;
        const matchR = rFilter === "all" || (rFilter === "5" && r === 5) || (rFilter === "4" && r >= 4) || (rFilter === "3" && r <= 3);
        const matchKw = !kw ||
          String(item.author || "").toLowerCase().indexOf(kw) !== -1 ||
          String(item.message || "").toLowerCase().indexOf(kw) !== -1 ||
          String(item.topic || "").toLowerCase().indexOf(kw) !== -1;
        return matchSp && matchR && matchKw;
      });

      if (feedEl) {
        if (!filtered.length) {
          feedEl.innerHTML = '<div class="empty-state">Chưa có đánh giá nào khớp bộ lọc. Hãy là người đầu tiên gửi góp ý!</div>';
        } else {
          feedEl.innerHTML = filtered.map(function (item) {
            const sp = sports.find(function (s) { return s.id === item.sportId; });
            const stars = "★".repeat(Math.max(1, Math.min(5, Number(item.rating) || 5))) + "☆".repeat(5 - Math.max(1, Math.min(5, Number(item.rating) || 5)));
            return (
              '<article class="fb-feed-card">' +
              '<div class="fb-feed-head">' +
              '<div>' +
              '<strong>' + window.SportApp.escapeHtml(item.author) + '</strong>' +
              '<span class="badge badge-blue" style="margin-left:8px;">' + window.SportApp.escapeHtml(item.role || "Khách tham quan") + '</span>' +
              '</div>' +
              '<span class="fb-stars-inline">' + stars + '</span>' +
              '</div>' +
              '<div class="fb-feed-tags">' +
              '<span class="badge badge-brand">' + window.SportApp.escapeHtml(sp ? sp.name : item.sportId) + '</span>' +
              '<span class="badge badge-orange">' + window.SportApp.escapeHtml(item.topic || "Góp ý chung") + '</span>' +
              '<span class="text-sm text-muted">' + window.SportApp.escapeHtml(item.date || "") + '</span>' +
              '</div>' +
              '<p class="fb-feed-msg">' + window.SportApp.escapeHtml(item.message) + '</p>' +
              '<div class="fb-feed-foot">' +
              '<button type="button" class="btn btn-outline btn-sm" data-fb-helpful="' + item.id + '">Hữu ích (' + (Number(item.helpful) || 0) + ')</button>' +
              '</div>' +
              '</article>'
            );
          }).join("");

          feedEl.querySelectorAll("[data-fb-helpful]").forEach(function (btn) {
            btn.addEventListener("click", function () {
              const id = btn.getAttribute("data-fb-helpful");
              const list = readFeedbacks();
              const target = list.find(function (x) { return x.id === id; });
              if (!target) return;
              target.helpful = (Number(target.helpful) || 0) + 1;
              saveFeedbacks(list);
              renderAll();
            });
          });
        }
      }
    }

    const form = document.getElementById("fb-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (errEl) errEl.textContent = "";
        const author = String(authorEl ? authorEl.value : "").trim();
        const message = String(msgEl ? msgEl.value : "").trim();
        if (!author || message.length < 8) {
          if (errEl) errEl.textContent = "Vui lòng nhập họ tên và nội dung góp ý tối thiểu 8 ký tự.";
          return;
        }
        const list = readFeedbacks();
        list.unshift({
          id: window.SportAPI.uid("fb"),
          sportId: sportSelEl ? sportSelEl.value : "badminton",
          author: author,
          role: roleEl ? roleEl.value : "Khách tham quan",
          topic: topicEl ? topicEl.value : "Đề xuất cải tiến",
          rating: Number(ratingValEl ? ratingValEl.value : 5) || 5,
          message: message,
          date: window.SportAPI.todayStr(),
          helpful: 1
        });
        saveFeedbacks(list);
        if (msgEl) msgEl.value = "";
        setStarPicker(5);
        window.SportApp.toast("Cảm ơn bạn! Đánh giá & góp ý đã được ghi nhận công khai.");
        renderAll();
      });
    }

    if (ratingFilterEl) ratingFilterEl.addEventListener("change", renderAll);
    if (searchEl) searchEl.addEventListener("input", renderAll);
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "home") initHomePage();
    if (page === "visitor-sports") initVisitorSportsPage();
    if (page === "visitor-moves") initVisitorMovesPage();
    if (page === "visitor-feedback") initVisitorFeedbackPage();
  });
})();
