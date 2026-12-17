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
    const plateBack = document.getElementById("home-car-plate-back");
    if (!hero || !mover) return;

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
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      mover.style.transform =
        "perspective(1200px) translate3d(" + (-curX * 26).toFixed(2) + "px," + (-curY * 14).toFixed(2) + "px,0) rotateY(" + (curX * 9).toFixed(2) + "deg) rotateX(" + (-curY * 6).toFixed(2) + "deg)";
      if (plate) {
        plate.style.transform =
          "translate3d(" + (curX * 16).toFixed(2) + "px," + (curY * 10).toFixed(2) + "px,0) skewX(-16deg)";
      }
      if (plateBack) {
        plateBack.style.transform =
          "translate3d(" + (curX * 26).toFixed(2) + "px," + (curY * 16).toFixed(2) + "px,0) skewX(-16deg)";
      }
      if (Math.abs(targetX - curX) > 0.0008 || Math.abs(targetY - curY) > 0.0008) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    }

    function kick() {
      if (!rafId) rafId = window.requestAnimationFrame(step);
    }

    hero.addEventListener("pointerenter", refreshRect);
    window.addEventListener("resize", refreshRect);
    hero.addEventListener("pointermove", function (e) {
      if (window.innerWidth <= 960) return;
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

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "home") initHomePage();
    if (page === "visitor-sports") initVisitorSportsPage();
    if (page === "visitor-moves") initVisitorMovesPage();
  });
})();
