(function () {
  "use strict";

  const SESSION_KEY = "sportcoach_session";
  const IMPERSONATOR_KEY = "sportcoach_impersonator";
  const SETTINGS_KEY = "sportcoach_settings";
  const SEASON_KEY = "sportcoach_season_theme";
  const SEASON_ENABLED_KEY = "sportcoach_season_enabled";

  const SEASONS = [
    {
      id: "spring",
      short: "Xuân",
      name: "Mùa Xuân — Hoa Đào & Hoa Mai",
      desc: "Cánh hoa đào hồng ngọc, hoa mai vàng ánh kim xoay lật 3D cùng tia nắng xuân ấm áp.",
      swatches: ["#ec4899", "#f43f5e", "#f59e0b"]
    },
    {
      id: "summer",
      short: "Hạ",
      name: "Mùa Hạ — Nắng Xuyên & Bokeh",
      desc: "Chùm tia nắng xuyên tán lá kết hợp bụi vàng bokeh lấp lánh và lá xanh tươi mát.",
      swatches: ["#059669", "#0284c7", "#eab308"]
    },
    {
      id: "autumn",
      short: "Thu",
      name: "Mùa Thu — Hoàng Hôn Lá Phong",
      desc: "Lá phong đỏ cam và lá vàng hoàng hôn có viền ngược nắng chao lượn nhẹ nhàng.",
      swatches: ["#ea580c", "#b45309", "#d97706"]
    },
    {
      id: "winter",
      short: "Đông",
      name: "Mùa Đông — Tuyết Trắng Băng Giá",
      desc: "Tinh thể tuyết 6 cạnh sắc nét tiền cảnh kết hợp màn sương tuyết mịn xanh băng.",
      swatches: ["#0ea5e9", "#2563eb", "#64748b"]
    }
  ];

  const ROLE_LABELS = {
    guest: "Khách tham quan",
    student: "Học sinh",
    teacher: "Giáo viên",
    admin: "Quản trị viên"
  };

  const ROLE_THEMES = {
    student: {
      chip: "Bứt Phá Thanh Xuân",
      motto: "CLB Thanh Xuân • Ánh Dương",
      sub: "Chinh phục 7 môn GDTC THPT chuẩn 2 tiết / tuần — năng động, rạng rỡ mỗi buổi tập."
    },
    teacher: {
      chip: "Chiến Thuật Sân Đấu",
      motto: "Ban Huấn Luyện • Lửa Hoàng Hôn",
      sub: "Điều phối giáo án tuần, mô phỏng 3D và truyền lửa thi đấu đến từng lớp học."
    },
    admin: {
      chip: "Đỉnh Cao Đại Hội",
      motto: "Ban Tổ Chức • Đại Hội THPT",
      sub: "Trung tâm vận hành toàn trường — đồng bộ nhân sự, sân bãi SVG và kỹ xảo 4 mùa."
    }
  };

  const ICONS = {
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"></rect><rect x="14" y="3" width="7" height="5" rx="1"></rect><rect x="14" y="12" width="7" height="9" rx="1"></rect><rect x="3" y="16" width="7" height="5" rx="1"></rect></svg>',
    lesson: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2"></rect></svg>',
    progress: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
    log: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>',
    plan: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    grade: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>',
    trophy: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8"></path><path d="M12 17v4"></path><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"></path><path d="M5 4h2v3a3 3 0 0 1-2-3z"></path><path d="M17 4h2a3 3 0 0 1-2 3V4z"></path></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    court: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="12" y1="4" x2="12" y2="20"></line><circle cx="12" cy="12" r="3"></circle></svg>',
    bell: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>',
    settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
    logout: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>',
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>'
  };

  let particleRaf = null;
  let lastParticleTs = null;
  const particleState = { season: "spring", items: [], canvas: null, ctx: null, w: 0, h: 0, dpr: 1, sprites: {}, time: 0 };

  function isInPagesDir() {
    return window.location.pathname.replace(/\\/g, "/").indexOf("/pages/") !== -1;
  }

  function rootUrl(file) {
    return isInPagesDir() ? "../" + file : file;
  }

  function pageUrl(file) {
    return isInPagesDir() ? file : "pages/" + file;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSeason() {
    const saved = localStorage.getItem(SEASON_KEY);
    if (SEASONS.some(function (s) { return s.id === saved; })) return saved;
    localStorage.setItem(SEASON_KEY, "spring");
    return "spring";
  }

  function isSeasonEnabled() {
    return localStorage.getItem(SEASON_ENABLED_KEY) === "1";
  }

  function makeSprite(size, draw) {
    const cv = document.createElement("canvas");
    cv.width = size;
    cv.height = size;
    const g = cv.getContext("2d");
    g.translate(size / 2, size / 2);
    draw(g, size / 2);
    return cv;
  }

  function buildSprites() {
    const sp = particleState.sprites;
    if (sp.ready) return sp;

    sp.petal = makeSprite(64, function (g, r) {
      const s = r * 0.84;
      g.shadowColor = "rgba(244,114,182,0.55)";
      g.shadowBlur = 5;
      const grad = g.createRadialGradient(0, s * 0.65, 2, 0, 0, s * 1.15);
      grad.addColorStop(0, "#fff1f5");
      grad.addColorStop(0.45, "#fbcfe8");
      grad.addColorStop(1, "#ec4899");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, s);
      g.bezierCurveTo(s * 0.95, s * 0.45, s * 0.72, -s * 0.72, s * 0.2, -s * 0.95);
      g.lineTo(0, -s * 0.7);
      g.lineTo(-s * 0.2, -s * 0.95);
      g.bezierCurveTo(-s * 0.72, -s * 0.72, -s * 0.95, s * 0.45, 0, s);
      g.fill();
    });

    sp.petalBokeh = makeSprite(64, function (g, r) {
      const grad = g.createRadialGradient(0, 0, 2, 0, 0, r * 0.9);
      grad.addColorStop(0, "rgba(251,207,232,0.75)");
      grad.addColorStop(0.55, "rgba(236,72,153,0.28)");
      grad.addColorStop(1, "rgba(236,72,153,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(0, 0, r * 0.85, r * 0.52, 0.35, 0, Math.PI * 2);
      g.fill();
    });

    sp.sakura = makeSprite(64, function (g, r) {
      g.shadowColor = "rgba(255,241,242,0.65)";
      g.shadowBlur = 4;
      for (let i = 0; i < 5; i++) {
        g.save();
        g.rotate((Math.PI * 2 * i) / 5);
        const grad = g.createLinearGradient(0, 0, 0, -r * 0.92);
        grad.addColorStop(0, "#fdf2f8");
        grad.addColorStop(1, "#f472b6");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(r * 0.44, -r * 0.24, r * 0.38, -r * 0.8, r * 0.1, -r * 0.9);
        g.lineTo(0, -r * 0.76);
        g.lineTo(-r * 0.1, -r * 0.9);
        g.bezierCurveTo(-r * 0.38, -r * 0.8, -r * 0.44, -r * 0.24, 0, 0);
        g.fill();
        g.restore();
      }
      g.fillStyle = "#fde047";
      g.beginPath();
      g.arc(0, 0, r * 0.14, 0, Math.PI * 2);
      g.fill();
    });

    sp.mai = makeSprite(64, function (g, r) {
      g.shadowColor = "rgba(250,204,21,0.7)";
      g.shadowBlur = 5;
      for (let i = 0; i < 5; i++) {
        g.save();
        g.rotate((Math.PI * 2 * i) / 5);
        const grad = g.createRadialGradient(0, -r * 0.44, 2, 0, -r * 0.44, r * 0.48);
        grad.addColorStop(0, "#fef9c3");
        grad.addColorStop(0.55, "#facc15");
        grad.addColorStop(1, "#d97706");
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(0, -r * 0.46, r * 0.31, r * 0.42, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = "#ea580c";
      g.beginPath();
      g.arc(0, 0, r * 0.15, 0, Math.PI * 2);
      g.fill();
    });

    sp.leaf = makeSprite(64, function (g, r) {
      g.shadowColor = "rgba(187,247,208,0.65)";
      g.shadowBlur = 5;
      const grad = g.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, "#dcfce7");
      grad.addColorStop(0.45, "#4ade80");
      grad.addColorStop(1, "#15803d");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, -r * 0.88);
      g.bezierCurveTo(r * 0.68, -r * 0.48, r * 0.58, r * 0.48, 0, r * 0.88);
      g.bezierCurveTo(-r * 0.58, r * 0.48, -r * 0.68, -r * 0.48, 0, -r * 0.88);
      g.fill();
      g.strokeStyle = "rgba(20,83,45,0.55)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, -r * 0.82);
      g.lineTo(0, r * 0.82);
      g.stroke();
    });

    sp.bokehWarm = makeSprite(64, function (g, r) {
      const grad = g.createRadialGradient(0, 0, 1, 0, 0, r);
      grad.addColorStop(0, "rgba(255,255,255,0.95)");
      grad.addColorStop(0.32, "rgba(254,240,138,0.68)");
      grad.addColorStop(0.72, "rgba(250,204,21,0.22)");
      grad.addColorStop(1, "rgba(250,204,21,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    });

    sp.bokehCool = makeSprite(64, function (g, r) {
      const grad = g.createRadialGradient(0, 0, 1, 0, 0, r);
      grad.addColorStop(0, "rgba(255,255,255,0.9)");
      grad.addColorStop(0.38, "rgba(125,211,252,0.48)");
      grad.addColorStop(0.78, "rgba(52,211,153,0.16)");
      grad.addColorStop(1, "rgba(52,211,153,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    });

    const mapleShape = function (g, r, c1, c2, rim) {
      g.shadowColor = rim;
      g.shadowBlur = 7;
      const grad = g.createLinearGradient(0, -r, 0, r);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      g.fillStyle = grad;
      const pts = [[0, -0.92], [0.16, -0.48], [0.42, -0.6], [0.35, -0.26], [0.84, -0.4], [0.62, -0.05], [0.88, 0.12], [0.48, 0.22], [0.56, 0.54], [0.18, 0.35], [0.04, 0.58], [0.04, 0.92], [-0.04, 0.92], [-0.04, 0.58], [-0.18, 0.35], [-0.56, 0.54], [-0.48, 0.22], [-0.88, 0.12], [-0.62, -0.05], [-0.84, -0.4], [-0.35, -0.26], [-0.42, -0.6], [-0.16, -0.48]];
      g.beginPath();
      pts.forEach(function (pt, idx) {
        if (idx === 0) g.moveTo(pt[0] * r, pt[1] * r);
        else g.lineTo(pt[0] * r, pt[1] * r);
      });
      g.closePath();
      g.fill();
      g.strokeStyle = rim;
      g.lineWidth = 1.2;
      g.stroke();
    };

    sp.maple = makeSprite(64, function (g, r) {
      mapleShape(g, r * 0.88, "#fb923c", "#b91c1c", "rgba(254,240,138,0.8)");
    });

    sp.mapleGold = makeSprite(64, function (g, r) {
      mapleShape(g, r * 0.88, "#fef08a", "#d97706", "rgba(255,251,235,0.85)");
    });

    sp.crystal = makeSprite(64, function (g, r) {
      g.shadowColor = "rgba(186,230,253,0.95)";
      g.shadowBlur = 7;
      g.strokeStyle = "#ffffff";
      g.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((Math.PI * i) / 3);
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -r * 0.84);
        g.stroke();
        g.lineWidth = 1.5;
        [0.34, 0.58].forEach(function (f) {
          g.beginPath();
          g.moveTo(0, -r * f);
          g.lineTo(r * 0.2, -r * (f + 0.16));
          g.moveTo(0, -r * f);
          g.lineTo(-r * 0.2, -r * (f + 0.16));
          g.stroke();
        });
        g.restore();
      }
      g.fillStyle = "#e0f2fe";
      g.beginPath();
      g.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      g.fill();
    });

    sp.snowdot = makeSprite(32, function (g, r) {
      const grad = g.createRadialGradient(0, 0, 0.5, 0, 0, r);
      grad.addColorStop(0, "rgba(255,255,255,0.98)");
      grad.addColorStop(0.5, "rgba(186,230,253,0.68)");
      grad.addColorStop(1, "rgba(186,230,253,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.fill();
    });

    sp.ready = true;
    return sp;
  }

  function pickKind(season) {
    const r = Math.random();
    if (season === "spring") return r < 0.42 ? "petal" : (r < 0.62 ? "sakura" : (r < 0.84 ? "mai" : "petalBokeh"));
    if (season === "summer") return r < 0.3 ? "leaf" : (r < 0.72 ? "bokehWarm" : "bokehCool");
    if (season === "autumn") return r < 0.55 ? "maple" : "mapleGold";
    return r < 0.34 ? "crystal" : "snowdot";
  }

  function spawnParticle(season, w, h, fresh) {
    const kind = pickKind(season);
    const z = 0.32 + Math.random() * 0.72;
    const p = {
      kind: kind,
      z: z,
      x: Math.random() * w,
      y: fresh ? Math.random() * h : -44 - Math.random() * 64,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.032,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 0.02 + Math.random() * 0.04,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.014 + Math.random() * 0.02,
      swayAmp: 0.45 + Math.random() * 0.9,
      alpha: 0.5 + Math.random() * 0.44,
      size: 16,
      vx: 0,
      vy: 1
    };
    if (season === "spring") {
      p.size = kind === "petalBokeh" ? 26 + Math.random() * 20 : (kind === "petal" ? 13 + Math.random() * 8 : 17 + Math.random() * 10);
      p.vx = 0.55 + Math.random() * 0.85;
      p.vy = 0.52 + Math.random() * 0.58;
      if (kind === "petalBokeh") {
        p.alpha = 0.28 + Math.random() * 0.25;
        p.flipSpeed = 0.01;
      }
    } else if (season === "summer") {
      if (kind === "leaf") {
        p.size = 16 + Math.random() * 10;
        p.vx = 0.25 + Math.random() * 0.45;
        p.vy = 0.44 + Math.random() * 0.44;
      } else {
        p.size = 16 + Math.random() * 44;
        p.vx = (Math.random() - 0.5) * 0.32;
        p.vy = -(0.14 + Math.random() * 0.32);
        p.flipSpeed = 0;
        p.rotSpeed = 0;
        p.alpha = 0.26 + Math.random() * 0.44;
        if (!fresh) p.y = h + 44 + Math.random() * 60;
      }
    } else if (season === "autumn") {
      p.size = 18 + Math.random() * 13;
      p.vx = 0.28 + Math.random() * 0.52;
      p.vy = 0.5 + Math.random() * 0.52;
      p.swayAmp = 1.2 + Math.random() * 1.25;
    } else {
      if (kind === "crystal") {
        p.size = 12 + Math.random() * 14;
        p.vy = 0.45 + Math.random() * 0.52;
        p.flipSpeed = 0.012 + Math.random() * 0.02;
        p.rotSpeed = (Math.random() - 0.5) * 0.014;
      } else {
        p.size = 3.5 + Math.random() * 7;
        p.vy = 0.65 + Math.random() * 1.05;
        p.flipSpeed = 0;
      }
      p.vx = (Math.random() - 0.5) * 0.45;
      p.swayAmp = 0.3 + Math.random() * 0.5;
    }
    return p;
  }

  function spawnParticles(season, w, h) {
    const count = season === "winter" ? 28 : (season === "summer" ? 16 : 18);
    const items = [];
    for (let i = 0; i < count; i++) items.push(spawnParticle(season, w, h, true));
    items.sort(function (a, b) { return a.z - b.z; });
    return items;
  }

  function drawSunbeams(ctx, w, h, time, warmSpring) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const ox = warmSpring ? w * 1.04 : -w * 0.05;
    const oy = -h * 0.08;
    for (let i = 0; i < 6; i++) {
      const base = warmSpring ? (Math.PI - 0.22 - i * 0.12) : (0.18 + i * 0.13);
      const wobble = Math.sin(time * 0.00042 + i * 1.7) * 0.03;
      const a1 = base + wobble;
      const a2 = a1 + (warmSpring ? -0.055 : 0.055);
      const len = Math.hypot(w, h) * 1.15;
      const alpha = (warmSpring ? 0.04 : 0.055) + 0.03 * (0.5 + 0.5 * Math.sin(time * 0.0007 + i * 2.1));
      const grad = ctx.createLinearGradient(ox, oy, ox + Math.cos(a1) * len, oy + Math.sin(a1) * len);
      grad.addColorStop(0, warmSpring ? "rgba(255,237,213," + (alpha * 2).toFixed(3) + ")" : "rgba(255,251,214," + (alpha * 2.2).toFixed(3) + ")");
      grad.addColorStop(0.55, warmSpring ? "rgba(251,207,232," + alpha.toFixed(3) + ")" : "rgba(254,240,138," + alpha.toFixed(3) + ")");
      grad.addColorStop(1, "rgba(254,240,138,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a1) * len, oy + Math.sin(a1) * len);
      ctx.lineTo(ox + Math.cos(a2) * len, oy + Math.sin(a2) * len);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWinterMist(ctx, w, h, time) {
    const shift = Math.sin(time * 0.0003) * 0.04;
    const grad = ctx.createLinearGradient(0, h, 0, h * (0.52 + shift));
    grad.addColorStop(0, "rgba(186,230,253,0.28)");
    grad.addColorStop(0.5, "rgba(224,242,254,0.12)");
    grad.addColorStop(1, "rgba(224,242,254,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.48, w, h * 0.52);
  }

  function tickParticles(ts) {
    const st = particleState;
    if (!st.ctx) return;
    if (document.hidden) {
      lastParticleTs = null;
      particleRaf = window.requestAnimationFrame(tickParticles);
      return;
    }
    if (lastParticleTs != null && (ts - lastParticleTs) < 38) {
      particleRaf = window.requestAnimationFrame(tickParticles);
      return;
    }
    if (lastParticleTs == null) lastParticleTs = ts;
    const k = Math.min(3, (ts - lastParticleTs) / 16.67);
    lastParticleTs = ts;
    st.time = ts;
    const ctx = st.ctx;
    ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);

    const gust = Math.sin(ts * 0.00038) * 0.65 + Math.sin(ts * 0.0012) * 0.26;
    const sprites = st.sprites;

    for (let i = 0; i < st.items.length; i++) {
      const p = st.items[i];
      p.sway += p.swaySpeed * k;
      p.rot += p.rotSpeed * k;
      p.flip += p.flipSpeed * k;
      const windX = st.season === "spring" || st.season === "autumn" ? gust * 0.65 : gust * 0.16;
      p.x += (p.vx + windX + Math.sin(p.sway) * p.swayAmp) * p.z * k;
      p.y += p.vy * p.z * k;
      if (st.season === "autumn") p.rot += Math.cos(p.sway) * 0.012 * k;

      if (p.y > st.h + 64 || p.y < -120 || p.x > st.w + 84 || p.x < -84) {
        const np = spawnParticle(st.season, st.w, st.h, false);
        np.z = p.z;
        np.x = Math.random() * st.w * 1.1 - st.w * 0.1;
        st.items[i] = np;
        continue;
      }

      const sprite = sprites[p.kind];
      if (!sprite) continue;
      const scale = (p.size * (0.45 + 0.78 * p.z)) / (sprite.width / 2);
      let alpha = p.alpha * (0.45 + 0.55 * p.z);
      if (p.kind === "bokehWarm" || p.kind === "bokehCool") {
        alpha *= 0.6 + 0.4 * Math.sin(ts * 0.002 + p.sway * 3);
      }
      const flipX = p.flipSpeed > 0 ? Math.cos(p.flip) : 1;
      const flipY = p.flipSpeed > 0 ? 0.75 + 0.25 * Math.sin(p.flip * 0.7) : 1;
      const shade = p.flipSpeed > 0 ? 0.72 + 0.28 * Math.abs(flipX) : 1;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha * shade));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(scale * (Math.abs(flipX) < 0.08 ? 0.08 * Math.sign(flipX || 1) : flipX), scale * flipY);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
      ctx.restore();
    }
    particleRaf = window.requestAnimationFrame(tickParticles);
  }

  function resizeParticleCanvas() {
    const st = particleState;
    if (!st.canvas) return;
    st.dpr = 1;
    st.w = window.innerWidth;
    st.h = window.innerHeight;
    st.canvas.width = st.w;
    st.canvas.height = st.h;
    st.items = spawnParticles(st.season, st.w, st.h);
  }

  function stopSeasonParticles() {
    if (particleRaf) window.cancelAnimationFrame(particleRaf);
    particleRaf = null;
    lastParticleTs = null;
    const st = particleState;
    if (st.ctx) {
      st.ctx.setTransform(1, 0, 0, 1, 0, 0);
      st.ctx.clearRect(0, 0, st.canvas.width, st.canvas.height);
    }
    if (st.canvas) st.canvas.style.display = "none";
  }

  function initSeasonParticles(season) {
    let canvas = document.getElementById("season-particle-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "season-particle-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
    }
    canvas.style.display = "block";
    buildSprites();
    particleState.canvas = canvas;
    particleState.ctx = canvas.getContext("2d");
    particleState.season = season;
    resizeParticleCanvas();
    if (!window.__sportcoachResizeBound) {
      window.addEventListener("resize", resizeParticleCanvas);
      window.__sportcoachResizeBound = true;
    }
    if (particleRaf) window.cancelAnimationFrame(particleRaf);
    lastParticleTs = null;
    particleRaf = window.requestAnimationFrame(tickParticles);
  }

  function seasonToggleHtml() {
    return '<button type="button" class="season-toggle-btn" data-season-toggle aria-label="Bật hoặc tắt hiệu ứng thời tiết"></button>';
  }

  function refreshSeasonControls() {
    const on = isSeasonEnabled();
    const info = SEASONS.find(function (s) { return s.id === getSeason(); }) || SEASONS[0];
    document.querySelectorAll("[data-season-toggle]").forEach(function (btn) {
      btn.classList.toggle("is-off", !on);
      btn.innerHTML = '<span class="season-toggle-dot"></span><span>' + (on ? "VFX " + escapeHtml(info.short) + ": Bật" : "VFX Mùa: Tắt") + '</span>';
    });
    document.querySelectorAll("[data-season-switch]").forEach(function (inp) {
      inp.checked = on;
    });
  }

  function bindSeasonToggles() {
    document.querySelectorAll("[data-season-toggle]").forEach(function (btn) {
      if (btn.getAttribute("data-bound") === "1") return;
      btn.setAttribute("data-bound", "1");
      btn.addEventListener("click", function () {
        setSeasonEnabled(!isSeasonEnabled(), true);
      });
    });
    document.querySelectorAll("[data-season-switch]").forEach(function (inp) {
      if (inp.getAttribute("data-bound") === "1") return;
      inp.setAttribute("data-bound", "1");
      inp.addEventListener("change", function () {
        setSeasonEnabled(inp.checked, true);
      });
    });
    refreshSeasonControls();
  }

  function setSeasonEnabled(on, notify) {
    localStorage.setItem(SEASON_ENABLED_KEY, on ? "1" : "0");
    if (on) initSeasonParticles(getSeason());
    else stopSeasonParticles();
    refreshSeasonControls();
    if (notify) toast(on ? "Đã bật kỹ xảo thời tiết 4 mùa trên toàn hệ thống." : "Đã tắt hiệu ứng thời tiết — chế độ nhẹ nhàng.", on ? "success" : "warning");
  }

  function ensureSeasonFab() {
    if (document.body && document.body.getAttribute("data-page") === "home") return;
    if (document.querySelector("[data-season-toggle]")) return;
    const fab = document.createElement("div");
    fab.className = "season-fab";
    fab.innerHTML = seasonToggleHtml();
    document.body.appendChild(fab);
    bindSeasonToggles();
  }

  function applySeason(season, notify) {
    const valid = SEASONS.some(function (s) { return s.id === season; }) ? season : "spring";
    document.documentElement.setAttribute("data-season", valid);
    localStorage.setItem(SEASON_KEY, valid);
    if (document.body) {
      if (document.body.getAttribute("data-page") !== "home" && isSeasonEnabled()) initSeasonParticles(valid);
      else {
        particleState.season = valid;
        stopSeasonParticles();
      }
      document.querySelectorAll("[data-season-pick]").forEach(function (el) {
        el.classList.toggle("active", el.getAttribute("data-season-pick") === valid);
      });
      refreshSeasonControls();
    }
    if (notify) {
      const info = SEASONS.find(function (s) { return s.id === valid; });
      toast("Đã chuyển toàn hệ thống sang " + (info ? info.name : valid) + ".");
    }
  }

  function renderSeasonSelector(containerId) {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;
    const current = getSeason();
    wrap.innerHTML =
      '<div class="season-switch-row">' +
      '<label class="season-switch">' +
      '<input type="checkbox" data-season-switch>' +
      '<span class="season-switch-track"><span class="season-switch-thumb"></span></span>' +
      '<span>Bật / Tắt kỹ xảo thời tiết 4 mùa (hoa đào – nắng hạ – lá phong – tuyết rơi)</span>' +
      '</label>' +
      '</div>' +
      '<div class="season-grid">' +
      SEASONS.map(function (s) {
        const mini = window.SportAPI ? window.SportAPI.renderSeasonMiniSVG(s.id) : "";
        return (
          '<button type="button" class="season-card ' + (s.id === current ? "active" : "") + '" data-season-pick="' + s.id + '">' +
          '<div class="season-mini-wrap">' +
          mini +
          '<span class="season-mini-badge">' + escapeHtml(s.short) + '</span>' +
          '<div class="season-swatches">' +
          s.swatches.map(function (c) { return '<span class="season-dot" style="background:' + c + ';"></span>'; }).join("") +
          '</div>' +
          '</div>' +
          '<strong>' + escapeHtml(s.name) + '</strong>' +
          '<span class="text-sm text-muted">' + escapeHtml(s.desc) + '</span>' +
          '</button>'
        );
      }).join("") +
      '</div>';

    wrap.querySelectorAll("[data-season-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applySeason(btn.getAttribute("data-season-pick"), true);
      });
    });
    bindSeasonToggles();
  }

  function bindTiltCards() {
    return;
  }

  function renderScenicCard(sport, opts) {
    const o = opts || {};
    const bgSvg = window.SportAPI.renderSportSceneSVG(sport.id, "bg");
    const fgSvg = window.SportAPI.renderSportSceneSVG(sport.id, "fg");
    const rightPillHtml = o.rightBadge
      ? '<span class="scenic-pill">' + escapeHtml(o.rightBadge) + '</span>'
      : '';
    const progressHtml = typeof o.progressPct === "number"
      ? '<div class="progress-bar"><div class="progress-bar-fill" style="width:' + o.progressPct + '%;"></div></div>'
      : '';
    const extraMeta = o.metaText || ("Sân chuẩn: " + sport.court.length + "m × " + sport.court.width + "m • " + (sport.court.surface || ""));
    return (
      '<article class="scenic-card" data-sport-card="' + escapeHtml(sport.id) + '">' +
      '<div class="scenic-bg">' + bgSvg + '</div>' +
      '<div class="scenic-fg">' + fgSvg + '</div>' +
      '<div class="scenic-vignette"></div>' +
      '<div class="card-glare"></div>' +
      '<div class="scenic-content">' +
      '<div class="scenic-top-badges">' +
      '<span class="scenic-pill gold">' + escapeHtml(o.leftBadge || sport.periodsLabel || "2 tiết / tuần") + '</span>' +
      rightPillHtml +
      '</div>' +
      '<h3 class="scenic-title">' + escapeHtml(sport.name) + '</h3>' +
      (o.hideDesc ? '' : '<p class="scenic-desc">' + escapeHtml(sport.description) + '</p>') +
      progressHtml +
      '<div class="scenic-meta">' + escapeHtml(extraMeta) + '</div>' +
      '<div class="scenic-actions">' + (o.actionsHtml || '') + '</div>' +
      '</div>' +
      '</article>'
    );
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const sess = JSON.parse(raw);
      if (window.SportAPI && sess && sess.id) {
        const latest = window.SportAPI.getUsers().find(function (u) { return u.id === sess.id; });
        if (latest) return latest;
      }
      return sess;
    } catch (e) {
      return null;
    }
  }

  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(IMPERSONATOR_KEY);
  }

  function getImpersonator() {
    try {
      const raw = localStorage.getItem(IMPERSONATOR_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function startImpersonation(targetUser) {
    const current = getSession();
    if (!current || current.role !== "admin") return;
    if (!getImpersonator()) {
      localStorage.setItem(IMPERSONATOR_KEY, JSON.stringify(current));
    }
    setSession(targetUser);
    window.location.href = getDashboardUrl(targetUser.role);
  }

  function stopImpersonation() {
    const adminUser = getImpersonator();
    if (!adminUser) return;
    localStorage.removeItem(IMPERSONATOR_KEY);
    setSession(adminUser);
    window.location.href = pageUrl("admin-user-management.html");
  }

  function getDashboardUrl(role) {
    if (role === "student") return pageUrl("student-dashboard.html");
    if (role === "teacher") return pageUrl("teacher-dashboard.html");
    if (role === "admin") return pageUrl("admin-dashboard.html");
    return rootUrl("index.html");
  }

  function getSettings() {
    const fallback = { fontSize: "medium", examAlert: true, practiceReminder: true, systemNews: true };
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? Object.assign(fallback, JSON.parse(raw)) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveSettings(next) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    applySettings();
  }

  function applySettings() {
    const s = getSettings();
    document.body.classList.remove("font-small", "font-large");
    if (s.fontSize === "small") document.body.classList.add("font-small");
    if (s.fontSize === "large") document.body.classList.add("font-large");
  }

  function toast(message, type) {
    let stack = document.getElementById("sportcoach-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "sportcoach-toast-stack";
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    const item = document.createElement("div");
    item.className = "toast-item " + (type || "success");
    item.textContent = message;
    stack.appendChild(item);
    setTimeout(function () { item.remove(); }, 3200);
  }

  function formatDuration(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  function getInitials(name) {
    const parts = String(name || "SC").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function requireAuth(allowedRoles) {
    const user = getSession();
    if (!user) {
      window.location.href = pageUrl("login.html");
      return null;
    }
    if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && allowedRoles.indexOf(user.role) === -1) {
      window.location.href = pageUrl("403.html") + "?required=" + encodeURIComponent(allowedRoles.join(","));
      return null;
    }
    return user;
  }

  function getRoleMenu(role) {
    if (role === "student") {
      return [
        { key: "student-dashboard", label: "Tổng quan học tập", href: pageUrl("student-dashboard.html"), icon: ICONS.dashboard },
        { key: "student-lesson", label: "Học & Mô phỏng 3D", href: pageUrl("student-lesson.html"), icon: ICONS.lesson },
        { key: "student-progress", label: "Tiến độ 7 môn", href: pageUrl("student-progress.html"), icon: ICONS.progress },
        { key: "student-training-log", label: "Nhật ký tự tập", href: pageUrl("student-training-log.html"), icon: ICONS.log },
        { key: "notifications", label: "Thông báo", href: pageUrl("notifications.html"), icon: ICONS.bell, hasBadge: true },
        { key: "profile", label: "Hồ sơ cá nhân", href: pageUrl("profile.html"), icon: ICONS.user },
        { key: "settings", label: "Cài đặt", href: pageUrl("settings.html"), icon: ICONS.settings }
      ];
    }
    if (role === "teacher") {
      return [
        { key: "teacher-dashboard", label: "Tổng quan giảng dạy", href: pageUrl("teacher-dashboard.html"), icon: ICONS.dashboard },
        { key: "teacher-lesson-plan", label: "Giáo án 2 tiết / tuần", href: pageUrl("teacher-lesson-plan.html"), icon: ICONS.plan },
        { key: "teacher-move-video", label: "Quản lý động tác 3D", href: pageUrl("teacher-move-video.html"), icon: ICONS.lesson },
        { key: "teacher-skill-grading", label: "Chấm điểm thực hành", href: pageUrl("teacher-skill-grading.html"), icon: ICONS.grade },
        { key: "teacher-tournament", label: "Giải đấu trường", href: pageUrl("teacher-tournament.html"), icon: ICONS.trophy },
        { key: "notifications", label: "Thông báo & Lịch thi", href: pageUrl("notifications.html"), icon: ICONS.bell, hasBadge: true },
        { key: "profile", label: "Hồ sơ cá nhân", href: pageUrl("profile.html"), icon: ICONS.user },
        { key: "settings", label: "Cài đặt", href: pageUrl("settings.html"), icon: ICONS.settings }
      ];
    }
    if (role === "admin") {
      return [
        { key: "admin-dashboard", label: "Tổng quan & 4 Mùa", href: pageUrl("admin-dashboard.html"), icon: ICONS.dashboard },
        { key: "admin-user-management", label: "Quản lý tài khoản", href: pageUrl("admin-user-management.html"), icon: ICONS.users },
        { key: "admin-sport-config", label: "Cấu hình môn & Sân bãi", href: pageUrl("admin-sport-config.html"), icon: ICONS.court },
        { key: "notifications", label: "Thông báo toàn trường", href: pageUrl("notifications.html"), icon: ICONS.bell, hasBadge: true },
        { key: "profile", label: "Hồ sơ cá nhân", href: pageUrl("profile.html"), icon: ICONS.user },
        { key: "settings", label: "Cài đặt & VFX 4 Mùa", href: pageUrl("settings.html"), icon: ICONS.settings }
      ];
    }
    return [
      { key: "home", label: "Trang chủ", href: rootUrl("index.html"), icon: ICONS.home },
      { key: "visitor-sports", label: "7 môn GDTC THPT", href: pageUrl("visitor-sports.html"), icon: ICONS.court },
      { key: "visitor-moves", label: "Mô phỏng 3D", href: pageUrl("visitor-moves.html"), icon: ICONS.lesson }
    ];
  }

  function renderImpersonationBanner() {
    const imp = getImpersonator();
    const current = getSession();
    if (!imp || !current) return;
    document.body.classList.add("has-impersonate");
    const existing = document.getElementById("impersonate-bar");
    if (existing) existing.remove();
    const bar = document.createElement("div");
    bar.id = "impersonate-bar";
    bar.className = "impersonate-bar";
    bar.innerHTML =
      '<div>Đang truy cập dưới tài khoản <strong>' + escapeHtml(current.name) + '</strong> (' + escapeHtml(ROLE_LABELS[current.role] || current.role) + (current.className ? " - " + escapeHtml(current.className) : "") + ')</div>' +
      '<button type="button" class="btn-return" id="btn-stop-impersonate">Quay lại Quản trị viên</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    document.getElementById("btn-stop-impersonate").addEventListener("click", stopImpersonation);
  }

  function applyRoleTheme(role) {
    const valid = role === "student" || role === "teacher" || role === "admin";
    if (!valid) {
      document.documentElement.removeAttribute("data-role");
      if (document.body) document.body.removeAttribute("data-role");
      const oldBg = document.getElementById("role-art-backdrop");
      if (oldBg) oldBg.remove();
      return;
    }
    document.documentElement.setAttribute("data-role", role);
    if (!document.body) return;
    document.body.setAttribute("data-role", role);
    let bg = document.getElementById("role-art-backdrop");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "role-art-backdrop";
      bg.className = "role-art-backdrop";
      bg.setAttribute("aria-hidden", "true");
      bg.innerHTML =
        '<div class="role-art-photo"></div>' +
        '<div class="role-art-scrim"></div>' +
        '<div class="role-art-pattern"></div>';
      document.body.insertBefore(bg, document.body.firstChild);
    }
  }

  function ensureSubpageBanner(role, pageTitle) {
    const theme = ROLE_THEMES[role];
    const content = document.querySelector(".page-content");
    if (!theme || !content) return;
    if (content.querySelector(".role-hero-monolith, .page-banner, .sport-world-shell")) return;
    let banner = document.getElementById("role-sub-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "role-sub-banner";
      banner.className = "role-sub-banner";
      content.insertBefore(banner, content.firstChild);
    }
    banner.innerHTML =
      '<div class="role-sub-banner-kicker">' + escapeHtml(theme.motto) + '</div>' +
      '<h2>' + escapeHtml(pageTitle || theme.chip) + '</h2>' +
      '<p>' + escapeHtml(theme.sub) + '</p>';
  }

  function renderShell(activeKey, pageTitle) {
    const user = getSession();
    const role = user ? user.role : "guest";
    const theme = ROLE_THEMES[role] || null;
    const menu = getRoleMenu(role);
    const unreadCount = window.SportAPI
      ? window.SportAPI.getNotifications().filter(function (n) { return !n.read; }).length
      : 0;
    const currentSeason = getSeason();

    applyRoleTheme(role);
    renderImpersonationBanner();

    const sidebarEl = document.getElementById("app-sidebar");
    if (sidebarEl) {
      const metaText = user
        ? (user.role === "student" ? "Khối " + (user.grade || "11") + " • Lớp " + (user.className || "11A1") : (user.department || ROLE_LABELS[role]))
        : "Chế độ xem khách";
      const thumbHtml = theme
        ? '<div class="sidebar-role-thumb"><span class="sidebar-role-motto">' + escapeHtml(theme.chip) + '</span></div>'
        : '';

      sidebarEl.innerHTML =
        '<div class="sidebar-brand">' +
        '<a class="brand" href="' + rootUrl("index.html") + '"><span class="brand-mark">SC</span><span>Sport<span class="accent">Coach</span></span></a>' +
        '</div>' +
        '<div class="sidebar-role-tag">' +
        thumbHtml +
        '<div class="sidebar-role-body">' +
        '<div class="role-name">' + escapeHtml(ROLE_LABELS[role] || "Người dùng") + '</div>' +
        '<div class="user-name">' + escapeHtml(user ? user.name : "Khách tham quan") + '</div>' +
        '<div class="user-meta">' + escapeHtml(metaText) + '</div>' +
        '</div>' +
        '</div>' +
        '<nav class="sidebar-nav">' +
        menu.map(function (item) {
          const activeClass = item.key === activeKey ? " active" : "";
          const badgeHtml = item.hasBadge && unreadCount > 0 ? '<span class="nav-badge">' + unreadCount + '</span>' : "";
          return '<a class="nav-item' + activeClass + '" href="' + item.href + '">' + item.icon + '<span>' + escapeHtml(item.label) + '</span>' + badgeHtml + '</a>';
        }).join("") +
        '</nav>' +
        '<div class="sidebar-footer">' +
        (user
          ? '<button type="button" class="btn btn-outline btn-block" id="btn-shell-logout">' + ICONS.logout + '<span>Đăng xuất</span></button>'
          : '<a class="btn btn-primary btn-block" href="' + pageUrl("login.html") + '">Đăng nhập hệ thống</a>') +
        '</div>';
    }

    const topbarEl = document.getElementById("app-topbar");
    if (topbarEl) {
      const adminSeasonHtml = role === "admin"
        ? '<div class="header-season-pills" aria-label="Chuyển nhanh 4 mùa">' +
          SEASONS.map(function (s) {
            return '<button type="button" class="header-season-btn ' + (s.id === currentSeason ? "active" : "") + '" data-season-pick="' + s.id + '">' + escapeHtml(s.short) + '</button>';
          }).join("") +
          '</div>'
        : '';
      const chipHtml = theme
        ? '<span class="topbar-theme-chip">' + escapeHtml(theme.chip) + '</span>'
        : '';

      topbarEl.innerHTML =
        '<div class="topbar-left">' +
        '<button type="button" class="mobile-menu-btn" id="btn-mobile-menu" aria-label="Mở trình đơn">' + ICONS.menu + '</button>' +
        '<div class="topbar-title">' + escapeHtml(pageTitle || "SportCoach THPT") + '</div>' +
        chipHtml +
        '</div>' +
        '<div class="topbar-right">' +
        adminSeasonHtml +
        seasonToggleHtml() +
        '<a class="btn btn-outline btn-sm" href="' + rootUrl("index.html") + '">Trang chủ</a>' +
        (user
          ? '<a class="user-chip" href="' + pageUrl("profile.html") + '"><span class="avatar-circle">' + escapeHtml(getInitials(user.name)) + '</span><span class="user-chip-name text-sm"><strong>' + escapeHtml(user.name) + '</strong></span></a>'
          : '<a class="btn btn-primary btn-sm" href="' + pageUrl("login.html") + '">Đăng nhập</a>') +
        '</div>';

      topbarEl.querySelectorAll("[data-season-pick]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          applySeason(btn.getAttribute("data-season-pick"), true);
        });
      });
      bindSeasonToggles();
    }

    ensureSubpageBanner(role, pageTitle);

    const logoutBtn = document.getElementById("btn-shell-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        clearSession();
        window.location.href = pageUrl("login.html");
      });
    }

    const mobileBtn = document.getElementById("btn-mobile-menu");
    let backdrop = document.getElementById("sidebar-backdrop");
    if (!backdrop && sidebarEl) {
      backdrop = document.createElement("div");
      backdrop.id = "sidebar-backdrop";
      backdrop.className = "sidebar-backdrop";
      document.body.appendChild(backdrop);
    }
    if (mobileBtn && sidebarEl && backdrop) {
      mobileBtn.addEventListener("click", function () {
        sidebarEl.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", function () {
        sidebarEl.classList.remove("open");
        backdrop.classList.remove("open");
      });
    }
  }

  function renderPublicHeader(activeKey) {
    const header = document.getElementById("public-header");
    if (!header) return;
    const user = getSession();
    renderImpersonationBanner();
    const navItems = [
      { key: "home", label: "Trang chủ", href: rootUrl("index.html") },
      { key: "visitor-sports", label: "7 môn GDTC", href: pageUrl("visitor-sports.html") },
      { key: "visitor-moves", label: "Mô phỏng 3D", href: pageUrl("visitor-moves.html") },
      { key: "visitor-feedback", label: "Đánh giá & Góp ý", href: pageUrl("visitor-sport-feedback.html") }
    ];
    header.innerHTML =
      '<div class="container public-header-inner">' +
      '<a class="brand" href="' + rootUrl("index.html") + '"><span class="brand-mark">SC</span><span>Sport<span class="accent">Coach</span></span></a>' +
      '<nav class="public-nav">' +
      navItems.map(function (n) {
        return '<a href="' + n.href + '" class="' + (n.key === activeKey ? "active" : "") + '">' + escapeHtml(n.label) + '</a>';
      }).join("") +
      '</nav>' +
      '<div class="public-actions">' +
      (activeKey === "home" ? "" : seasonToggleHtml()) +
      (user
        ? '<a class="btn btn-primary btn-sm" href="' + getDashboardUrl(user.role) + '">Vào phân hệ (' + escapeHtml(ROLE_LABELS[user.role]) + ')</a>'
        : '<a class="btn btn-outline btn-sm" href="' + pageUrl("register.html") + '">Đăng ký</a><a class="btn btn-primary btn-sm" href="' + pageUrl("login.html") + '">Đăng nhập</a>') +
      '</div>' +
      '</div>';
    bindSeasonToggles();
  }

  function initProfilePage() {
    let activeUser = requireAuth(["student", "teacher", "admin"]);
    if (!activeUser) return;
    renderShell("profile", "Hồ sơ cá nhân");

    const nameInput = document.getElementById("profile-name");
    const emailInput = document.getElementById("profile-email");
    const phoneInput = document.getElementById("profile-phone");
    const classInput = document.getElementById("profile-class");
    const deptInput = document.getElementById("profile-dept");
    const roleBadge = document.getElementById("profile-role-badge");
    const avatarBig = document.getElementById("profile-avatar");
    const headingName = document.getElementById("profile-heading-name");

    if (avatarBig) avatarBig.textContent = getInitials(activeUser.name);
    if (headingName) headingName.textContent = activeUser.name;
    if (roleBadge) roleBadge.textContent = ROLE_LABELS[activeUser.role] || activeUser.role;
    if (nameInput) nameInput.value = activeUser.name || "";
    if (emailInput) emailInput.value = activeUser.email || "";
    if (phoneInput) phoneInput.value = activeUser.phone || "";
    if (classInput) classInput.value = activeUser.className || "";
    if (deptInput) deptInput.value = activeUser.department || "";

    const infoForm = document.getElementById("profile-info-form");
    if (infoForm) {
      infoForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const updated = window.SportAPI.updateUser(activeUser.id, {
          name: nameInput.value.trim() || activeUser.name,
          phone: phoneInput.value.trim(),
          className: classInput.value.trim(),
          department: deptInput.value.trim()
        });
        if (updated) {
          activeUser = updated;
          setSession(updated);
          if (headingName) headingName.textContent = updated.name;
          if (avatarBig) avatarBig.textContent = getInitials(updated.name);
          renderShell("profile", "Hồ sơ cá nhân");
          toast("Đã cập nhật thông tin hồ sơ cá nhân.");
        }
      });
    }

    const passForm = document.getElementById("profile-pass-form");
    if (passForm) {
      passForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const oldPw = document.getElementById("old-password").value;
        const newPw = document.getElementById("new-password").value;
        const confirmPw = document.getElementById("confirm-password").value;
        const errEl = document.getElementById("pass-error");
        errEl.textContent = "";

        const latestUser = window.SportAPI.getUsers().find(function (u) {
          return u.id === activeUser.id;
        }) || getSession() || activeUser;

        if (!oldPw || !newPw || !confirmPw) {
          errEl.textContent = "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.";
          return;
        }
        if (String(oldPw) !== String(latestUser.password)) {
          errEl.textContent = "Mật khẩu hiện tại chưa đúng.";
          return;
        }
        if (String(newPw) === String(latestUser.password)) {
          errEl.textContent = "Mật khẩu mới không được trùng với mật khẩu hiện tại.";
          return;
        }
        if (newPw.trim().length < 8 || newPw.length < 8) {
          errEl.textContent = "Mật khẩu mới phải có tối thiểu 8 ký tự.";
          return;
        }
        if (newPw !== confirmPw) {
          errEl.textContent = "Xác nhận mật khẩu mới không khớp.";
          return;
        }
        const updated = window.SportAPI.updateUser(latestUser.id, { password: newPw });
        if (updated) {
          activeUser = updated;
          setSession(updated);
          passForm.reset();
          toast("Đã đổi mật khẩu thành công.");
        }
      });
    }
  }

  function initSettingsPage() {
    const user = requireAuth(["student", "teacher", "admin"]);
    if (!user) return;
    renderShell("settings", "Cài đặt hệ thống & Kỹ xảo 4 Mùa");

    const seasonCard = document.getElementById("settings-season-card");
    if (seasonCard) {
      seasonCard.style.display = "block";
      if (user.role === "admin") {
        renderSeasonSelector("settings-season-selector");
      } else {
        const cur = SEASONS.find(function (x) { return x.id === getSeason(); }) || SEASONS[0];
        document.getElementById("settings-season-selector").innerHTML =
          '<div class="season-switch-row"><label class="season-switch"><input type="checkbox" data-season-switch><span class="season-switch-track"><span class="season-switch-thumb"></span></span><span>Bật / Tắt kỹ xảo thời tiết 4 mùa trên trình duyệt của bạn</span></label></div>' +
          '<div class="score-result-card">Chủ đề mùa toàn trường do Quản trị viên chọn: <strong>' + escapeHtml(cur.name) + '</strong>.</div>';
        bindSeasonToggles();
      }
    }

    const s = getSettings();
    const fontEl = document.getElementById("set-font-size");
    const examEl = document.getElementById("set-exam-alert");
    const pracEl = document.getElementById("set-practice-reminder");
    const newsEl = document.getElementById("set-system-news");

    if (fontEl) fontEl.value = s.fontSize;
    if (examEl) examEl.checked = !!s.examAlert;
    if (pracEl) pracEl.checked = !!s.practiceReminder;
    if (newsEl) newsEl.checked = !!s.systemNews;

    const form = document.getElementById("settings-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        saveSettings({
          fontSize: fontEl.value,
          examAlert: examEl.checked,
          practiceReminder: pracEl.checked,
          systemNews: newsEl.checked
        });
        toast("Đã lưu tùy chọn hiển thị và thông báo.");
      });
    }

    const resetBtn = document.getElementById("btn-reset-demo-data");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        window.SportAPI.resetAllData();
        setSeasonEnabled(true, false);
        applySeason("spring", false);
        toast("Đã khôi phục toàn bộ dữ liệu mẫu 7 môn (2 tiết / tuần) và giao diện Mùa Xuân.", "warning");
      });
    }
  }

  function initNotificationsPage() {
    const user = requireAuth(["student", "teacher", "admin"]);
    if (!user) return;
    renderShell("notifications", "Thông báo & Lịch kiểm tra");

    const composeBox = document.getElementById("notif-compose-card");
    if (composeBox) {
      composeBox.style.display = (user.role === "teacher" || user.role === "admin") ? "block" : "none";
    }

    const filterEl = document.getElementById("notif-filter-cat");
    const listEl = document.getElementById("notif-list");

    function renderList() {
      const cat = filterEl ? filterEl.value : "all";
      const items = window.SportAPI.getNotifications().filter(function (n) {
        return cat === "all" || n.category === cat;
      });
      if (!items.length) {
        listEl.innerHTML = '<div class="empty-state">Chưa có thông báo nào trong mục này.</div>';
        return;
      }
      listEl.innerHTML = items.map(function (n) {
        const badgeClass = n.category === "Kiểm tra" ? "badge-orange" : (n.category === "Giải đấu" ? "badge-green" : "badge-blue");
        return (
          '<div class="card mb-16" style="border-left:5px solid ' + (n.read ? "#cbd5e1" : "var(--brand)") + ';">' +
          '<div class="flex-between">' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<span class="badge ' + badgeClass + '">' + escapeHtml(n.category) + '</span>' +
          (!n.read ? '<span class="badge badge-brand">Mới</span>' : '') +
          '<strong>' + escapeHtml(n.title) + '</strong>' +
          '</div>' +
          '<span class="text-sm text-muted">' + escapeHtml(n.date) + '</span>' +
          '</div>' +
          '<p class="mt-12">' + escapeHtml(n.message) + '</p>' +
          '<div class="flex-between mt-12">' +
          '<span class="text-sm text-muted">Người đăng: <strong>' + escapeHtml(n.author) + '</strong></span>' +
          '<div class="table-actions">' +
          (!n.read ? '<button type="button" class="btn btn-soft btn-sm" data-read-id="' + n.id + '">Đánh dấu đã đọc</button>' : '') +
          ((user.role === "teacher" || user.role === "admin") ? '<button type="button" class="btn btn-danger btn-sm" data-del-id="' + n.id + '">Xóa</button>' : '') +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join("");

      listEl.querySelectorAll("[data-read-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.markNotificationRead(btn.getAttribute("data-read-id"));
          renderList();
          renderShell("notifications", "Thông báo & Lịch kiểm tra");
        });
      });

      listEl.querySelectorAll("[data-del-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteNotification(btn.getAttribute("data-del-id"));
          toast("Đã xóa thông báo.");
          renderList();
          renderShell("notifications", "Thông báo & Lịch kiểm tra");
        });
      });
    }

    if (filterEl) filterEl.addEventListener("change", renderList);

    const markAllBtn = document.getElementById("btn-mark-all-read");
    if (markAllBtn) {
      markAllBtn.addEventListener("click", function () {
        window.SportAPI.markNotificationRead(null);
        renderList();
        renderShell("notifications", "Thông báo & Lịch kiểm tra");
        toast("Đã đánh dấu đọc toàn bộ thông báo.");
      });
    }

    const composeForm = document.getElementById("notif-compose-form");
    if (composeForm) {
      composeForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const title = document.getElementById("notif-title").value.trim();
        const category = document.getElementById("notif-category").value;
        const message = document.getElementById("notif-message").value.trim();
        if (!title || !message) return;
        window.SportAPI.addNotification({
          title: title,
          category: category,
          message: message,
          author: user.name
        });
        composeForm.reset();
        toast("Đã đăng thông báo mới đến toàn trường.");
        renderList();
        renderShell("notifications", "Thông báo & Lịch kiểm tra");
      });
    }

    renderList();
  }

  function initErrorPage(page) {
    const sess = getSession();
    if (page === "error-403") {
      const curEl = document.getElementById("err-403-current-role");
      const reqEl = document.getElementById("err-403-required-role");
      const btnEl = document.getElementById("err-403-primary-btn");
      const params = new URLSearchParams(window.location.search);
      const reqRaw = params.get("required") || "";
      const reqNames = reqRaw
        .split(",")
        .map(function (r) { return ROLE_LABELS[r.trim()] || r.trim(); })
        .filter(Boolean);
      if (curEl) {
        curEl.textContent = sess
          ? (sess.name + " (" + (ROLE_LABELS[sess.role] || sess.role) + ")")
          : "Chưa đăng nhập";
      }
      if (reqEl) {
        reqEl.textContent = reqNames.length ? reqNames.join(" / ") : "Tài khoản đúng phân quyền";
      }
      if (btnEl) {
        if (sess && sess.role) {
          btnEl.href = getDashboardUrl(sess.role);
          btnEl.textContent = "Quay về phân hệ " + (ROLE_LABELS[sess.role] || "");
        } else {
          btnEl.href = pageUrl("login.html");
          btnEl.textContent = "Đăng nhập hệ thống";
        }
      }
    }
    if (page === "error-404") {
      const btn404 = document.getElementById("err-404-primary-btn");
      if (btn404 && sess && sess.role) {
        btn404.href = getDashboardUrl(sess.role);
        btn404.textContent = "Quay về phân hệ " + (ROLE_LABELS[sess.role] || "");
      }
    }
  }

  document.documentElement.setAttribute("data-season", getSeason());

  document.addEventListener("DOMContentLoaded", function () {
    applySettings();
    applySeason(getSeason(), false);
    if (document.querySelector(".app-shell")) {
      const sess = getSession();
      if (sess && sess.role) applyRoleTheme(sess.role);
    }
    const page = document.body.getAttribute("data-page");
    if (page === "profile") initProfilePage();
    if (page === "settings") initSettingsPage();
    if (page === "notifications") initNotificationsPage();
    if (page === "error-403" || page === "error-404") initErrorPage(page);
    setTimeout(function () {
      ensureSeasonFab();
      bindTiltCards(document);
    }, 60);
  });

  window.SportApp = {
    SEASONS: SEASONS,
    ROLE_LABELS: ROLE_LABELS,
    getSeason: getSeason,
    isSeasonEnabled: isSeasonEnabled,
    setSeason: applySeason,
    setSeasonEnabled: setSeasonEnabled,
    renderSeasonSelector: renderSeasonSelector,
    renderScenicCard: renderScenicCard,
    bindTiltCards: bindTiltCards,
    getSession: getSession,
    setSession: setSession,
    clearSession: clearSession,
    getImpersonator: getImpersonator,
    startImpersonation: startImpersonation,
    stopImpersonation: stopImpersonation,
    getDashboardUrl: getDashboardUrl,
    rootUrl: rootUrl,
    pageUrl: pageUrl,
    requireAuth: requireAuth,
    renderShell: renderShell,
    renderPublicHeader: renderPublicHeader,
    escapeHtml: escapeHtml,
    toast: toast,
    formatDuration: formatDuration
  };
})();
