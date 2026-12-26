(function () {
  "use strict";

  const DURATION = 6;
  const DEG = Math.PI / 180;
  const POSE_KEYS = ["x", "z", "yaw", "jump", "lean", "twist", "lsh", "rsh", "lab", "rab", "lel", "rel", "lhp", "rhp", "lhab", "rhab", "lkn", "rkn", "lay", "ray", "rap", "wr", "wry"];
  const BASE_POSE = { x: 0, z: 0, yaw: 0, jump: 0, lean: 4, twist: 0, lsh: 4, rsh: 4, lab: 8, rab: 8, lel: 12, rel: 12, lhp: 0, rhp: 0, lhab: 3, rhab: 3, lkn: 6, rkn: 6, lay: 0, ray: 0, rap: 0, wr: 0, wry: 0 };

  const SPORT_SETUP = {
    badminton: { net: { x: 2.2, top: 1.55, bottom: 0.79, half: 3.05 }, ball: "shuttle", racket: true },
    football: { goal: true, ball: "football" },
    basketball: { hoop: true, ball: "basketball" },
    volleyball: { net: { x: 0.9, top: 2.43, bottom: 1.43, half: 4.5 }, ball: "volleyball" },
    athletics: { blocks: true, ball: null },
    shuttlecock: { net: { x: 1.6, top: 1.6, bottom: 0.85, half: 3.05 }, ball: "kickshuttle" },
    aerobics: { stage: true, ball: null }
  };

  const CAMS = {
    front: { theta: 1.22, phi: 1.32, radius: 4.8 },
    side: { theta: 0.08, phi: 1.36, radius: 5.6 },
    top: { theta: 0.55, phi: 0.45, radius: 11 }
  };

  const SPRINT_A = { lean: 8, lhp: 88, lkn: 105, rhp: -22, rkn: 25, lsh: -50, lel: 95, rsh: 75, rel: 90, lab: 6, rab: 6 };
  const SPRINT_B = { lean: 8, lhp: -22, lkn: 25, rhp: 88, rkn: 105, lsh: 75, lel: 90, rsh: -50, rel: 95, lab: 6, rab: 6 };
  const VSTEP_N = { lsh: 0, rsh: 0, lel: 95, rel: 95, lab: 12, rab: 12, lhp: 0, rhp: 0, lhab: 3, rhab: 3, lkn: 8, rkn: 8 };
  const JACK_N = { jump: 0, lsh: 0, rsh: 0, lab: 10, rab: 10, lel: 10, rel: 10, lhab: 3, rhab: 3, lkn: 12, rkn: 12, lhp: 4, rhp: 4 };
  const JACK_AIR = { jump: 0.22, lab: 165, rab: 165, lhab: 22, rhab: 22, lkn: 5, rkn: 5 };
  const JACK_WIDE = { jump: 0, lab: 165, rab: 165, lhab: 22, rhab: 22, lkn: 22, rkn: 22 };
  const JACK_MID = { jump: 0.2, lab: 90, rab: 90, lhab: 10, rhab: 10, lkn: 5, rkn: 5 };

  function kf(t, base, extra) {
    return Object.assign({ t: t }, base || {}, extra || {});
  }

  const MOTIONS = {
    badminton_grip: {
      sport: "badminton",
      duration: 6,
      noImpact: true,
      angles: ["elbow", "knee", "torso"],
      subtitles: [
        "Pha 1: Đứng hai chân rộng hơn vai, gối chùng 28°, thân đổ nhẹ về trước 14°, cầm vợt thuận tay chữ V thả lỏng vai.",
        "Pha 2: Xoay nhẹ cán vợt sang trái tay — ngón cái tỳ phẳng lên cạnh vát lớn, giữ đầu vợt cao ngang ngực để đổi grip nhanh.",
        "Pha 3: Nhún tách chân đàn hồi (split-step), thu vợt về vị trí trung tâm sẵn sàng phản xạ cả 4 hướng sân."
      ],
      frames: [
        { t: 0, x: -0.6, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lhab: 14, rhab: 14, lsh: 34, lel: 68, lab: 18, rsh: 42, rel: 74, rab: 20, wr: 12, wry: 0, ball: null },
        { t: 0.22, lean: 16, lkn: 32, rkn: 32, rsh: 52, rel: 84, wr: 28, wry: 72 },
        { t: 0.45, lean: 15, twist: 14, rsh: 56, rel: 88, rab: 6, wr: -18, wry: -88 },
        { t: 0.65, lean: 15, twist: -8, rsh: 50, rel: 82, rab: 24, wr: 20, wry: 45 },
        { t: 0.78, jump: 0.08, lean: 16, twist: 0, lhp: 26, lkn: 36, rhp: 26, rkn: 36, lhab: 18, rhab: 18, rsh: 44, rel: 76, wr: 14, wry: 0 },
        { t: 1, jump: 0, x: -0.6, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lhab: 14, rhab: 14, lsh: 34, lel: 68, lab: 18, rsh: 42, rel: 74, rab: 20, wr: 12, wry: 0 }
      ]
    },
    badminton_footwork: {
      sport: "badminton",
      duration: 8,
      noImpact: true,
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Từ trung tâm sân, bật tách chân bước đơn lên góc phải và góc trái trước lưới với mũi chân trụ thẳng hướng.",
        "Pha 2: Dùng bước ghép (chasse) lùi chéo ra góc phải và góc trái cuối sân, giữ trọng tâm ổn định không bắt chéo chân.",
        "Pha 3: Đạp gót hồi vị ngay về điểm chữ T trung tâm sau mỗi góc, nâng vợt ngang ngực sẵn sàng pha tiếp theo."
      ],
      frames: [
        { t: 0, x: -1.1, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 30, rhp: 20, rkn: 30, lhab: 14, rhab: 14, rsh: 44, rel: 74, lsh: 34, lel: 64, wr: 10, wry: 0, ball: null },
        { t: 0.14, x: 0.65, z: 1.45, lean: 24, twist: -18, rhp: 58, rkn: 74, lhp: -24, lkn: 22, rsh: 78, rel: 22, rab: 28, lsh: -24, lel: 45 },
        { t: 0.25, x: -1.1, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 30, rhp: 20, rkn: 30, rsh: 44, rel: 74, rab: 18, lsh: 34, lel: 64 },
        { t: 0.39, x: 0.65, z: -1.45, lean: 24, twist: 26, rhp: 58, rkn: 74, lhp: -24, lkn: 22, rsh: 76, rel: 24, rab: -16, wry: -82, lsh: -28, lel: 50 },
        { t: 0.50, x: -1.1, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 30, rhp: 20, rkn: 30, rsh: 44, rel: 74, rab: 18, wry: 0, lsh: 34, lel: 64 },
        { t: 0.65, x: -2.75, z: 1.45, lean: 8, twist: -34, lhp: 34, lkn: 44, rhp: -18, rkn: 34, rsh: 138, rel: 90, rab: 28, lsh: 120, lel: 20 },
        { t: 0.76, x: -1.1, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 30, rhp: 20, rkn: 30, rsh: 44, rel: 74, rab: 18, lsh: 34, lel: 64 },
        { t: 0.89, x: -2.75, z: -1.45, lean: 12, twist: 48, rhp: 38, rkn: 50, lhp: -16, rkn: 30, rsh: 112, rel: 78, rab: -10, wry: -85, lsh: 22, lel: 56 },
        { t: 1, x: -1.1, z: 0, lean: 14, twist: 0, lhp: 20, lkn: 30, rhp: 20, rkn: 30, rsh: 44, rel: 74, rab: 18, wry: 0, lsh: 34, lel: 64 }
      ]
    },
    badminton_serve_short: {
      sport: "badminton",
      duration: 6,
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Đứng gần vạch giao cầu ngắn, thân hơi đổ trước, giữ cầu thấp dưới thắt lưng trước mặt vợt.",
        "Pha 2: Khóa cổ tay và đẩy nhẹ gọn gàng dưới 1.15m, không vung tay mạnh để cầu lướt sát mép trên lưới.",
        "Pha 3: Cầu rơi ngay sau vạch giao cầu ngắn đối phương, giữ nguyên đầu vợt cao sẵn sàng chụp cầu trên lưới."
      ],
      frames: [
        { t: 0, x: -0.05, z: 0, lean: 14, twist: -8, lhp: 10, lkn: 18, rhp: 18, rkn: 20, lsh: 46, lel: 54, lab: 8, rsh: 18, rel: 72, rab: 10, wr: 22, wry: -60, ball: "lh" },
        { t: 0.30, lean: 15, rsh: 6, rel: 78, wr: 30, wry: -65 },
        { t: 0.44, lean: 16, rsh: 28, rel: 64, wr: 16, ball: [0.46, 0.96, 0.14] },
        { t: 0.52, lean: 17, rsh: 44, rel: 54, wr: 8, ball: "rk" },
        { t: 0.76, lean: 16, rsh: 50, rel: 52, lsh: 30, ball: [2.2, 1.66, 0.12], arc: 0.12 },
        { t: 1, x: 0.05, lean: 15, rsh: 52, rel: 62, wr: 10, wry: 0, ball: [4.28, 0.08, 0.08], arc: 0.18 }
      ]
    },
    badminton_serve_high: {
      sport: "badminton",
      duration: 6,
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Đứng lùi trong ô giao cầu đơn, chếch vai trái hướng lưới, dồn 65% trọng tâm chân sau và kéo vợt sâu.",
        "Pha 2: Thả cầu rơi tự do, chuyển mạnh trọng tâm ra trước và xoay cẳng tay quất cầu dưới thắt lưng theo vòng cung cao.",
        "Pha 3: Đầu vợt vung hết đà qua vai trái, cầu bay bổng cao rồi rơi thẳng cuối ô nhận cầu đối phương."
      ],
      frames: [
        { t: 0, x: -0.95, z: 0, lean: 8, twist: -18, lhp: 20, lkn: 14, rhp: -18, rkn: 12, lsh: 58, lel: 52, lab: 14, rsh: -52, rel: 32, rab: 16, wr: 34, wry: 0, ball: "lh" },
        { t: 0.30, lean: 10, twist: -26, rsh: -72, rel: 28, wr: 40 },
        { t: 0.43, lean: 12, twist: -8, lsh: 34, lel: 28, rsh: -14, rel: 22, ball: [-0.46, 0.70, 0.28] },
        { t: 0.52, lean: 14, twist: 14, lhp: 10, rhp: 12, rsh: 54, rel: 14, wr: -8, ball: "rk" },
        { t: 0.76, lean: 8, twist: 32, rsh: 138, rel: 48, lsh: 18, ball: [2.2, 3.85, 0.12], arc: 1.15 },
        { t: 1, x: -0.65, lean: 8, twist: 0, lhp: 12, rhp: 8, rsh: 36, rel: 52, wr: 12, ball: [7.85, 0.08, 0.06], arc: 1.55 }
      ]
    },
    badminton_serve: {
      sport: "badminton",
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Đứng chếch vai trái về lưới, cầm vợt chữ V, dồn 60% trọng tâm lên chân sau và giữ cầu ngang ngực.",
        "Pha 2: Thả cầu rơi tự do, chuyển trọng tâm lên chân trước và xoay cẳng tay đưa mặt vợt tiếp xúc đáy cầu dưới thắt lưng.",
        "Pha 3: Đầu vợt vung theo đà qua vai trái, cầu bay vòng cung qua lưới, thu vợt về trước ngực sẵn sàng."
      ],
      frames: [
        { t: 0, lean: 8, lsh: 55, lel: 55, rsh: -45, rel: 35, rab: 15, lhp: 18, lkn: 12, rhp: -12, rkn: 8, wr: 30, ball: "lh" },
        { t: 0.3, rsh: -60, rel: 30, lean: 10, twist: -15 },
        { t: 0.42, lsh: 35, lel: 30, rsh: -10, rel: 25, twist: -5, ball: [0.45, 0.72, 0.32] },
        { t: 0.52, rsh: 45, rel: 15, twist: 10, lean: 12, wr: 10, ball: "rk" },
        { t: 0.72, rsh: 125, rel: 45, twist: 25, lsh: 20, ball: [2.2, 2.05, 0.2], arc: 0.5 },
        { t: 1, rsh: 30, rel: 30, twist: 0, lean: 6, lhp: 8, rhp: -5, wr: 20, ball: [5.6, 0.1, 0.1], arc: 1.2 }
      ]
    },
    badminton_clear: {
      sport: "badminton",
      duration: 6,
      angles: ["elbow", "knee", "torso"],
      subtitles: [
        "Pha 1: Lùi sau điểm rơi, xoay hông vuông góc lưới, tay trái chỉ hướng cầu và kéo khuỷu tay phải ra sau tích lực.",
        "Pha 2: Xoay bật hông – vai, duỗi tay chạm cầu ở điểm cao trước trán (162°) và đẩy bổng theo góc phóng 40°.",
        "Pha 3: Vợt quét gọn chéo hông trái, bước chân phải hồi vị về trung tâm khi cầu bay sâu về cuối sân đối thủ."
      ],
      frames: [
        { t: 0, x: -1.4, lean: 6, twist: -38, lhp: 24, lkn: 30, rhp: -16, rkn: 28, lsh: 146, lel: 14, lab: 18, rsh: 118, rel: 120, rab: 28, wr: -18, ball: [5.4, 3.1, 0.1] },
        { t: 0.30, x: -1.65, lean: 10, twist: -46, lhp: 32, lkn: 44, rhp: -20, rkn: 40, rsh: 128, rel: 132, ball: [0.6, 3.4, 0.16] },
        { t: 0.44, x: -1.55, lean: -8, twist: -18, rsh: 146, rel: 105, lsh: 80, lel: 52, ball: [-1.05, 2.75, 0.18] },
        { t: 0.52, x: -1.45, lean: 4, twist: 22, rsh: 162, rel: 12, wr: 6, lsh: 36, lel: 58, ball: "rk" },
        { t: 0.76, x: -1.1, lean: 12, twist: 34, lhp: -10, rhp: 28, rsh: 68, rel: 32, ball: [2.2, 4.15, 0.12], arc: 0.95 },
        { t: 1, x: -0.9, lean: 10, twist: 0, lhp: 14, lkn: 20, rhp: 14, rkn: 20, rsh: 42, rel: 64, wr: 10, ball: [8.05, 0.08, 0.06], arc: 1.25 }
      ]
    },
    badminton_lift: {
      sport: "badminton",
      duration: 6,
      angles: ["knee", "elbow", "hip"],
      subtitles: [
        "Pha 1: Thấy cầu rơi sát lưới, bước lao dài chân thuận chùng gối sâu 78°, hạ thấp trọng tâm và đưa vợt ra trước.",
        "Pha 2: Đón cầu dưới tầm lưới, duỗi cẳng tay và hất gọn cổ tay từ dưới lên trên đẩy cầu bổng qua đầu đối thủ.",
        "Pha 3: Đạp gót chân phải lùi nhanh về giữa sân, quan sát quỹ đạo cầu rơi sâu cuối sân để chuẩn bị phòng thủ."
      ],
      frames: [
        { t: 0, x: -0.75, lean: 14, twist: 0, lhp: 20, lkn: 28, rhp: 20, rkn: 28, rsh: 42, rel: 70, lsh: 32, lel: 60, wr: 12, ball: [2.8, 2.0, 0.2] },
        { t: 0.30, x: 0.25, lean: 24, twist: -12, rhp: 58, rkn: 76, lhp: -26, lkn: 24, rsh: 22, rel: 38, rab: 22, wr: 48, lsh: -24, lel: 44, ball: [1.35, 0.92, 0.26] },
        { t: 0.44, x: 0.52, lean: 26, twist: -10, rhp: 64, rkn: 80, lhp: -30, lkn: 24, rsh: 10, rel: 28, wr: 54, ball: [1.18, 0.52, 0.28] },
        { t: 0.52, x: 0.58, lean: 22, twist: 10, rsh: 74, rel: 18, wr: -26, ball: "rk" },
        { t: 0.74, x: 0.10, lean: 16, twist: 8, rhp: 30, rkn: 36, lhp: 10, rsh: 118, rel: 36, ball: [2.2, 3.55, 0.14], arc: 0.85 },
        { t: 1, x: -0.70, lean: 12, twist: 0, lhp: 18, lkn: 26, rhp: 18, rkn: 26, rsh: 44, rel: 68, wr: 10, ball: [7.75, 0.08, 0.06], arc: 1.45 }
      ]
    },
    badminton_backhand: {
      sport: "badminton",
      duration: 6,
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Xoay vai phải hướng về phía lưới, đổi nhanh sang cầm vợt trái tay (ngón cái tỳ cạnh vát), co khuỷu dẫn trước.",
        "Pha 2: Bật mở cẳng tay kết hợp lực đẩy mạnh của ngón cái và xoay cổ tay đánh cầu dứt khoát sang sân đối phương.",
        "Pha 3: Dừng nhẹ theo đà tránh mất thăng bằng, xoay mặt vợt về thuận tay và hồi vị về trung tâm sân."
      ],
      frames: [
        { t: 0, x: -0.9, z: -0.3, lean: 12, twist: 18, lhp: 18, lkn: 26, rhp: 20, rkn: 26, rsh: 44, rel: 72, rab: 14, wry: -40, lsh: 30, lel: 58, ball: [4.6, 2.55, -0.5] },
        { t: 0.30, x: -0.55, z: -0.75, lean: 18, twist: 62, rhp: 46, rkn: 58, lhp: -18, lkn: 22, rsh: 56, rel: 102, rab: -32, wr: 28, wry: -88, ball: [1.0, 2.05, -0.52] },
        { t: 0.44, x: -0.45, z: -0.82, lean: 18, twist: 52, rsh: 62, rel: 92, rab: -22, wr: 22, wry: -88, ball: [0.18, 1.42, -0.55] },
        { t: 0.52, x: -0.38, z: -0.80, lean: 14, twist: -22, rsh: 78, rel: 14, rab: 48, wr: -32, wry: -88, ball: "rk" },
        { t: 0.76, x: -0.65, z: -0.45, lean: 12, twist: -12, rsh: 68, rel: 28, rab: 38, ball: [2.2, 2.25, -0.18], arc: 0.45 },
        { t: 1, x: -0.95, z: 0, lean: 12, twist: 0, lhp: 18, lkn: 26, rhp: 18, rkn: 26, rsh: 44, rel: 68, rab: 16, wr: 10, wry: 0, ball: [6.65, 0.08, -0.1], arc: 0.85 }
      ]
    },
    badminton_drop_net: {
      sport: "badminton",
      duration: 6,
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1: Phán đoán cầu ngắn, bước lướt êm lên sát lưới, vươn dài tay cầm vợt thả lỏng cổ tay.",
        "Pha 2: Mở nhẹ mặt vợt hướng lên, hãm lực tiếp xúc êm ở điểm cao nhất gần mép lưới để cầu lăn sát băng trắng.",
        "Pha 3: Cầu rơi thẳng sát chân lưới bên kia, thu chân bật lùi giữ tư thế chờ đối thủ bung cầu."
      ],
      frames: [
        { t: 0, x: -0.35, lean: 14, twist: 0, lhp: 18, lkn: 24, rhp: 18, rkn: 24, rsh: 46, rel: 68, rab: 16, wr: 14, wry: 10, lsh: 30, lel: 58, ball: [3.2, 2.15, 0.14] },
        { t: 0.30, x: 0.48, lean: 22, twist: -14, rhp: 52, rkn: 64, lhp: -22, lkn: 22, rsh: 78, rel: 24, rab: 14, wr: 46, wry: 36, lsh: -26, lel: 46, ball: [1.85, 1.56, 0.18] },
        { t: 0.44, x: 0.72, lean: 24, twist: -14, rhp: 58, rkn: 70, lhp: -26, lkn: 22, rsh: 88, rel: 16, wr: 54, wry: 38, ball: [1.46, 1.32, 0.20] },
        { t: 0.52, x: 0.76, lean: 24, twist: -12, rsh: 92, rel: 14, wr: 50, wry: 38, ball: "rk" },
        { t: 0.74, x: 0.55, lean: 18, twist: -4, rhp: 40, rkn: 48, rsh: 84, rel: 30, ball: [2.2, 1.67, 0.16], arc: 0.08 },
        { t: 1, x: -0.20, lean: 14, twist: 0, lhp: 18, lkn: 24, rhp: 18, rkn: 24, rsh: 48, rel: 68, wr: 12, wry: 0, ball: [2.72, 0.08, 0.12], arc: 0.08 }
      ]
    },
    badminton_smash: {
      sport: "badminton",
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Xoay ngang lưới, tay trái chỉ hướng cầu, kéo khuỷu tay cầm vợt ra sau và nhún sâu hai gối tích lực.",
        "Pha 2: Bật nhảy uốn thân cánh cung, duỗi tay đánh gần 172° và gập cổ tay ép cầu cắm dốc qua lưới.",
        "Pha 3: Tiếp đất đàn hồi bằng nửa bàn chân trước, vợt quét chéo hông trái và bật nhanh về giữa sân."
      ],
      frames: [
        { t: 0, lean: 5, twist: -35, lsh: 150, lel: 10, lab: 15, rsh: 120, rel: 125, rab: 30, lhp: 30, lkn: 45, rhp: 35, rkn: 50, wr: -20, ball: [1.6, 5.0, 0.2] },
        { t: 0.3, lhp: 50, lkn: 75, rhp: 55, rkn: 80, lean: 12, ball: [1.0, 4.1, 0.2] },
        { t: 0.45, jump: 0.45, lhp: 15, lkn: 30, rhp: 10, rkn: 45, lean: -12, rsh: 150, rel: 135, twist: -25, ball: [0.7, 3.5, 0.2] },
        { t: 0.55, jump: 0.5, lean: 8, twist: 25, rsh: 172, rel: 8, lsh: 40, lel: 60, wr: 25, ball: "rk" },
        { t: 0.7, jump: 0.25, lean: 25, rsh: 70, rel: 20, twist: 35, lsh: 10, ball: [2.2, 1.78, 0.1] },
        { t: 1, jump: 0, lhp: 30, lkn: 40, rhp: -10, rkn: 20, lean: 10, twist: 0, rsh: 25, rel: 25, wr: 0, ball: [4.3, 0.08, 0] }
      ]
    },
    badminton_rally: {
      sport: "badminton",
      duration: 9,
      impacts: [0.16, 0.50, 0.84],
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1 (Giao cầu): Thực hiện giao cầu thuận tay đúng ô chéo dưới thắt lưng, khởi đầu pha đấu tập tính điểm chạm 21.",
        "Pha 2 (Phông cầu): Lùi bước ghép đón cầu trả, phông cầu cao sâu ép đối thủ lùi sát vạch cuối sân.",
        "Pha 3 (Bỏ nhỏ & Ghi điểm): Lao nhanh lên lưới bỏ nhỏ tinh tế sát mép lưới rồi hồi vị trung tâm sẵn sàng pha tiếp."
      ],
      frames: [
        { t: 0, x: -0.75, lean: 10, twist: -16, lhp: 18, lkn: 16, rhp: -14, rkn: 14, lsh: 54, lel: 50, rsh: -54, rel: 32, rab: 16, wr: 30, ball: "lh" },
        { t: 0.12, x: -0.75, lean: 12, twist: -6, rsh: -10, rel: 22, ball: [-0.26, 0.74, 0.24] },
        { t: 0.16, x: -0.72, lean: 14, twist: 14, rsh: 52, rel: 14, wr: -6, ball: "rk" },
        { t: 0.30, x: -1.35, lean: 10, twist: -34, lhp: 26, lkn: 34, rhp: -18, rkn: 30, rsh: 120, rel: 120, lsh: 138, lel: 18, ball: [5.8, 1.5, 0.1], arc: 1.1 },
        { t: 0.44, x: -1.55, lean: -6, twist: -20, rsh: 146, rel: 102, ball: [-1.05, 2.75, 0.16], arc: 0.9 },
        { t: 0.50, x: -1.45, lean: 4, twist: 22, rsh: 162, rel: 12, wr: 8, lsh: 36, lel: 56, ball: "rk" },
        { t: 0.66, x: -0.25, lean: 16, twist: -6, lhp: 24, lkn: 34, rhp: 24, rkn: 34, rsh: 62, rel: 46, ball: [7.2, 1.4, 0.12], arc: 1.3 },
        { t: 0.78, x: 0.62, lean: 24, twist: -14, rhp: 58, rkn: 70, lhp: -24, lkn: 22, rsh: 86, rel: 18, wr: 52, wry: 36, ball: [1.46, 1.34, 0.18], arc: 0.5 },
        { t: 0.84, x: 0.72, lean: 24, twist: -12, rsh: 92, rel: 14, wr: 48, wry: 36, ball: "rk" },
        { t: 0.94, x: 0.25, lean: 16, twist: 0, rsh: 60, rel: 48, ball: [2.2, 1.67, 0.14], arc: 0.08 },
        { t: 1, x: -0.60, lean: 12, twist: 0, lhp: 18, lkn: 24, rhp: 18, rkn: 24, rsh: 44, rel: 66, wr: 10, wry: 0, ball: [2.76, 0.08, 0.1], arc: 0.08 }
      ]
    },
    football_agility: {
      sport: "football",
      duration: 7,
      noImpact: true,
      props: "cones_agility",
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1 (Tăng tốc ngắn): Từ tư thế chuẩn bị gối chùng thấp, đổ thân 20° đạp mũi chân chạy bứt tốc ngắn 3–4 bước.",
        "Pha 2 (Dừng đột ngột): Hạ thấp trọng tâm, chùng sâu hai gối 68° và hơi ngả thân hãm đà an toàn ngay trước cọc tiêu.",
        "Pha 3 (Bước trượt đổi hướng): Giữ hông thấp, bước trượt ngang rộng chân sang phải rồi cắt nhanh sang trái không bắt chéo chân."
      ],
      frames: [
        { t: 0, x: -2.2, z: 0, yaw: 0, lean: 14, lhp: 24, lkn: 34, rhp: 24, rkn: 34, lhab: 14, rhab: 14, lsh: 30, rsh: 30, lel: 68, rel: 68, ball: null },
        { t: 0.12, x: -1.1, z: 0, lean: 22, lhp: 58, lkn: 72, rhp: -24, rkn: 48, lsh: -42, rsh: 58, lel: 88, rel: 88 },
        { t: 0.24, x: 0.1, z: 0, lean: 22, lhp: -24, lkn: 48, rhp: 58, rkn: 72, lsh: 58, rsh: -42 },
        { t: 0.36, x: 1.05, z: 0, lean: 18, lhp: 54, lkn: 68, rhp: -18, rkn: 40, lsh: -36, rsh: 52 },
        { t: 0.48, x: 1.25, z: 0, lean: -4, lhp: 48, lkn: 66, rhp: 52, rkn: 70, lhab: 18, rhab: 18, lsh: 22, rsh: 22, lab: 34, rab: 34, lel: 55, rel: 55 },
        { t: 0.60, x: 1.25, z: 0.85, yaw: -22, lean: 16, lhp: 34, lkn: 48, rhp: 34, rkn: 48, lhab: 28, rhab: 28, lab: 40, rab: 40 },
        { t: 0.72, x: 1.25, z: 1.48, yaw: 18, lean: 18, lhp: 42, lkn: 58, rhp: 36, rkn: 50, lhab: 24, rhab: 24 },
        { t: 0.86, x: 2.05, z: 0.15, yaw: 36, lean: 20, lhp: 52, lkn: 66, rhp: -18, rkn: 42, lsh: -34, rsh: 48, lab: 18, rab: 18 },
        { t: 1, x: 2.55, z: -0.95, yaw: 0, lean: 14, lhp: 26, lkn: 36, rhp: 26, rkn: 36, lhab: 14, rhab: 14, lsh: 26, rsh: 26, lel: 64, rel: 64 }
      ]
    },
    football_dribble_inside: {
      sport: "football",
      duration: 7,
      noImpact: true,
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Thân giữ tương đối thẳng (ngả nhẹ 8°), mắt ngẩng quan sát sân thay vì cúi gằm nhìn bóng.",
        "Pha 2: Mở nhẹ cổ chân lòng trong (~70°), đẩy những nhịp chạm ngắn mềm giữ bóng luôn cách mũi chân 35–55cm.",
        "Pha 3: Luân phiên nhịp chân phải – chân trái đều đặn, hai tay dang tự nhiên giữ thăng bằng sẵn sàng đổi hướng."
      ],
      frames: [
        { t: 0, x: -2.2, z: 0, lean: 8, lhp: 14, lkn: 20, rhp: 10, rkn: 16, ray: 68, lab: 22, rab: 22, lsh: 18, rsh: -14, lel: 52, rel: 52, ball: [-1.72, 0.11, 0.12] },
        { t: 0.14, x: -1.5, z: 0, lean: 9, lhp: -14, lkn: 24, rhp: 28, rkn: 18, ray: 74, rhab: 16, lsh: 24, rsh: -18, ball: [-0.96, 0.11, 0.06] },
        { t: 0.28, x: -0.8, z: 0, lean: 8, lhp: 28, lkn: 18, rhp: -14, rkn: 24, lay: 74, ray: 0, lhab: 16, rhab: 4, lsh: -18, rsh: 24, ball: [-0.28, 0.11, 0.12] },
        { t: 0.42, x: -0.1, z: 0, lean: 9, lhp: -14, lkn: 24, rhp: 30, rkn: 18, ray: 76, lay: 0, rhab: 16, lhab: 4, lsh: 24, rsh: -18, ball: [0.46, 0.11, 0.06] },
        { t: 0.56, x: 0.65, z: 0, lean: 8, lhp: 30, lkn: 18, rhp: -14, rkn: 24, lay: 76, ray: 0, lhab: 16, rhab: 4, lsh: -18, rsh: 24, ball: [1.18, 0.11, 0.12] },
        { t: 0.70, x: 1.4, z: 0, lean: 9, lhp: -14, lkn: 24, rhp: 30, rkn: 18, ray: 74, lay: 0, rhab: 16, lhab: 4, lsh: 24, rsh: -18, ball: [1.94, 0.11, 0.06] },
        { t: 0.84, x: 2.15, z: 0, lean: 8, lhp: 28, lkn: 18, rhp: -14, rkn: 24, lay: 74, ray: 0, lhab: 16, rhab: 4, lsh: -18, rsh: 24, ball: [2.68, 0.11, 0.12] },
        { t: 1, x: 2.85, z: 0, lean: 10, lhp: 16, lkn: 24, rhp: 16, rkn: 24, ray: 0, lay: 0, lhab: 8, rhab: 8, lsh: 14, rsh: 14, ball: [3.32, 0.11, 0.1] }
      ]
    },
    football_dribble_instep: {
      sport: "football",
      duration: 8,
      noImpact: true,
      props: "cones_slalom",
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Duỗi nhẹ cổ chân chạm mu ngoài để đẩy bóng ngoặt ra bên phải vượt qua cọc tiêu đầu tiên.",
        "Pha 2: Nghiêng vai theo hướng cắt, xoay mu trong kéo bóng ngoặt nhanh sang bên trái quanh cọc tiêu tiếp theo.",
        "Pha 3: Duy trì nhịp chạm gọn luồn lách liên hoàn qua 4 cọc tiêu rồi bứt tốc thẳng về phía khung thành."
      ],
      frames: [
        { t: 0, x: -2.4, z: 0, yaw: -22, lean: 14, lhp: 16, lkn: 24, rhp: 24, rkn: 22, rap: 32, ray: -26, lab: 26, rab: 26, lsh: 22, rsh: -18, lel: 64, rel: 64, ball: [-1.92, 0.11, 0.24] },
        { t: 0.20, x: -1.2, z: 0.96, yaw: 24, lean: 18, lhp: 34, lkn: 40, rhp: 16, rkn: 28, rap: 28, ray: 44, twist: 14, lab: 34, rab: 30, ball: [-0.72, 0.11, 0.84] },
        { t: 0.42, x: 0.2, z: -0.96, yaw: -28, lean: 18, lhp: 16, lkn: 28, rhp: 36, rkn: 40, rap: 34, ray: -28, twist: -14, lab: 30, rab: 34, ball: [0.68, 0.11, -0.78] },
        { t: 0.64, x: 1.6, z: 0.96, yaw: 28, lean: 18, lhp: 36, lkn: 40, rhp: 16, rkn: 28, rap: 28, ray: 46, twist: 14, lab: 34, rab: 30, ball: [2.08, 0.11, 0.78] },
        { t: 0.84, x: 3.0, z: -0.96, yaw: -20, lean: 18, lhp: 18, lkn: 30, rhp: 36, rkn: 38, rap: 34, ray: -24, twist: -10, lab: 30, rab: 32, ball: [3.46, 0.11, -0.66] },
        { t: 1, x: 3.9, z: -0.05, yaw: 0, lean: 14, lhp: 20, lkn: 26, rhp: 18, rkn: 24, rap: 0, ray: 0, twist: 0, lab: 18, rab: 18, ball: [4.38, 0.11, 0] }
      ]
    },
    football_trap_inside: {
      sport: "football",
      duration: 6,
      impacts: [0.46],
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Quan sát bóng lăn sệt tới, chùng gối chân trụ trái, mở lòng trong bàn chân phải 90° đưa nhẹ ra đón bóng.",
        "Pha 2: Ngay khi bóng chạm lòng trong, chủ động thu rút nhẹ chân phải về sau để triệt tiêu xung lực bước một.",
        "Pha 3: Bóng dừng gọn sát trước mũi chân trong tầm khống chế (không nảy văng xa), hạ chân sẵn sàng chuyền tiếp."
      ],
      frames: [
        { t: 0, x: -0.4, z: 0, lean: 10, lhp: 16, lkn: 24, rhp: 14, rkn: 20, ray: 45, rhab: 12, lab: 26, rab: 26, lsh: 18, rsh: 18, lel: 50, rel: 50, ball: [5.4, 0.11, 0.22] },
        { t: 0.30, x: -0.4, z: 0, lean: 12, lhp: 18, lkn: 28, rhp: 30, rkn: 20, ray: 88, rap: -6, rhab: 22, lab: 34, rab: 32, ball: [1.55, 0.11, 0.22] },
        { t: 0.46, x: -0.4, z: 0, lean: 12, lhp: 18, lkn: 28, rhp: 34, rkn: 20, ray: 88, rap: -6, rhab: 22, ball: "rf" },
        { t: 0.64, x: -0.4, z: 0, lean: 8, lhp: 16, lkn: 26, rhp: -8, rkn: 46, ray: 84, rhab: 18, lab: 28, rab: 28, ball: [0.06, 0.11, 0.2] },
        { t: 1, x: -0.35, z: 0, lean: 10, lhp: 14, lkn: 20, rhp: 12, rkn: 18, ray: 12, rhab: 6, lab: 14, rab: 14, ball: [0.16, 0.11, 0.18] }
      ]
    },
    football_trap_thigh: {
      sport: "football",
      duration: 6,
      impacts: [0.48],
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Đứng vững trên chân trụ trái hơi chùng, dang rộng hai tay giữ thăng bằng và nâng đùi phải vuông góc 90° đón điểm rơi.",
        "Pha 2: Khi bóng chạm phần giữa mặt trên đùi, hạ mềm đùi xuống theo chiều rơi để giảm nảy êm ái.",
        "Pha 3: Bóng rơi thẳng nhẹ nhàng xuống mặt cỏ ngay trước mũi chân thuận để chuyển ngay sang bước dẫn hoặc chuyền."
      ],
      frames: [
        { t: 0, x: -0.3, z: 0, lean: 6, lhp: 14, lkn: 22, rhp: 12, rkn: 20, lab: 24, rab: 24, lsh: 18, rsh: 18, lel: 46, rel: 46, ball: [5.0, 1.35, 0.12] },
        { t: 0.30, x: -0.3, z: 0, lean: 4, lhp: 18, lkn: 28, rhp: 86, rkn: 86, rap: 18, lab: 46, rab: 46, lsh: 22, rsh: 22, ball: [1.45, 1.65, 0.12], arc: 0.55 },
        { t: 0.48, x: -0.3, z: 0, lean: 4, lhp: 18, lkn: 28, rhp: 88, rkn: 88, rap: 20, lab: 48, rab: 48, ball: "rt", arc: 0.18 },
        { t: 0.66, x: -0.3, z: 0, lean: 10, lhp: 16, lkn: 24, rhp: 34, rkn: 52, rap: 8, lab: 32, rab: 32, ball: [0.16, 0.52, 0.14] },
        { t: 0.84, x: -0.25, z: 0, lean: 10, lhp: 14, lkn: 20, rhp: 14, rkn: 20, rap: 0, lab: 18, rab: 18, ball: [0.28, 0.11, 0.16] },
        { t: 1, x: -0.2, z: 0, lean: 10, lhp: 14, lkn: 20, rhp: 14, rkn: 20, lab: 14, rab: 14, ball: [0.36, 0.11, 0.16], arc: 0.14 }
      ]
    },
    football_pass: {
      sport: "football",
      duration: 6,
      impacts: [0.50],
      props: "teammate_pass",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Chạy đà ngắn, đặt chân trụ ngang tâm bóng cách 15–20cm, mũi chân trụ chỉ thẳng hướng đồng đội.",
        "Pha 2: Mở cổ chân lăng 90°, khóa chắc khớp cổ chân và đẩy lòng trong bàn chân đúng tâm bóng.",
        "Pha 3: Chân lăng lướt thẳng theo hướng chuyền, bóng lăn sệt chuẩn xác tới chân đồng đội."
      ],
      frames: [
        { t: 0, x: -1.1, z: 0, lean: 8, lhp: -22, lkn: 24, rhp: 26, rkn: 18, lsh: 26, rsh: -24, lel: 58, rel: 58, ball: [0.46, 0.11, 0.14] },
        { t: 0.30, x: -0.08, z: 0, lean: 10, lhp: 16, lkn: 24, rhp: -34, rkn: 48, ray: 88, rap: -8, rhab: 18, lab: 36, rab: 30, lsh: 18, rsh: 12 },
        { t: 0.50, x: 0.02, z: 0, lean: 10, lhp: 12, lkn: 22, rhp: 26, rkn: 12, ray: 88, rap: -8, rhab: 22, ball: "rf" },
        { t: 0.70, x: 0.12, z: 0, lean: 8, lhp: 10, lkn: 18, rhp: 44, rkn: 10, ray: 84, rhab: 16, ball: [2.75, 0.11, 0.14] },
        { t: 1, x: 0.25, z: 0, lean: 8, lhp: 10, lkn: 14, rhp: 12, rkn: 14, ray: 0, rhab: 4, lab: 12, rab: 12, ball: [4.55, 0.11, 0.14] }
      ]
    },
    football_pass_instep: {
      sport: "football",
      duration: 6.5,
      impacts: [0.50],
      props: "teammate_far",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Chạy đà chéo 30–45° từ bên trái, đặt chân trụ rộng hơn bóng ~25cm và hơi chếch phía sau tâm bóng.",
        "Pha 2: Mở góc mu trong (~38°), duỗi cổ chân tiếp xúc chính xác vào nửa dưới tâm bóng để tạo độ bổng.",
        "Pha 3: Vung chân theo đà quét chéo qua thân, bóng bay vòng cung trung bình rơi đúng tầm đồng đội ở xa."
      ],
      frames: [
        { t: 0, x: -1.65, z: -1.05, yaw: -34, lean: 10, lhp: -24, lkn: 28, rhp: 28, rkn: 20, lsh: 28, rsh: -26, lel: 64, rel: 64, ball: [0.46, 0.11, 0.14] },
        { t: 0.30, x: -0.08, z: -0.08, yaw: -24, lean: 4, twist: -16, lhp: 18, lkn: 26, rhp: -44, rkn: 94, ray: 38, rap: 44, rhab: 14, lab: 46, rab: 28, lsh: 34, rsh: -14 },
        { t: 0.50, x: 0.02, z: 0, yaw: -10, lean: -2, twist: 8, lhp: 10, lkn: 18, rhp: 28, rkn: 18, ray: 38, rap: 44, ball: "rf" },
        { t: 0.72, x: 0.22, z: 0.1, yaw: 14, lean: -6, twist: 28, lhp: 6, rhp: 72, rkn: 10, rhab: -10, ray: 24, rap: 26, ball: [3.1, 1.45, 0.18], arc: 0.75 },
        { t: 1, x: 0.42, z: 0.18, yaw: 0, lean: 6, twist: 0, lhp: 12, rhp: 14, rkn: 16, rhab: 4, ray: 0, rap: 0, lab: 14, rab: 14, ball: [5.35, 0.11, 0.2], arc: 0.65 }
      ]
    },
    football_shoot: {
      sport: "football",
      duration: 6,
      impacts: [0.50],
      angles: ["knee", "hip", "torso"],
      subtitles: [
        "Pha 1: Lấy đà chếch 25°, đặt chắc chân trụ ngang bóng và gập sâu gối chân sút ra sau tích lực.",
        "Pha 2: Đổ thân 18° về trước trên bóng tránh vọt xà, duỗi thẳng mũi giày sút mu chính diện xuyên tâm bóng.",
        "Pha 3: Vung chân theo đà bật nhẹ tiếp đất bằng chính chân sút, bóng bay căng găm vào khung thành."
      ],
      frames: [
        { t: 0, x: -1.45, z: -0.35, yaw: -14, lean: 12, lhp: 26, lkn: 18, rhp: -22, rkn: 28, lsh: -26, rsh: 26, lel: 66, rel: 66, ball: [0.48, 0.11, 0.16] },
        { t: 0.30, x: -0.08, z: -0.04, yaw: -8, lean: 18, lhp: 18, lkn: 30, rhp: -46, rkn: 112, rap: 62, ray: 0, lab: 46, rab: 28, lsh: 42, rsh: -22 },
        { t: 0.50, x: 0.04, z: 0, yaw: 0, lean: 18, lhp: 12, lkn: 22, rhp: 28, rkn: 20, rap: 64, ball: "rf" },
        { t: 0.68, x: 0.28, z: 0, jump: 0.08, lean: 4, twist: 14, rhp: 86, rkn: 6, rap: 52, ball: [3.6, 0.78, 0.18], arc: 0.12 },
        { t: 1, x: 0.58, z: 0, jump: 0, lean: 8, twist: 0, rhp: 18, rkn: 18, lhp: -6, rap: 0, lab: 14, rab: 14, lsh: 10, rsh: 10, ball: [6.2, 0.98, 0.18], arc: 0.08 }
      ]
    },
    football_shield_wallpass: {
      sport: "football",
      duration: 8.5,
      impacts: [0.46, 0.68],
      props: "teammate_and_defender",
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1 (Che chắn bóng): Xoay ngang thân hạ thấp trọng tâm, đặt vai và tay che chắn an toàn giữa bóng và hậu vệ phía sau.",
        "Pha 2 (Chuyền 1 chạm): Xoay nhanh về phía đồng đội áo xanh, đẩy đường chuyền lòng trong một chạm gọn gàng.",
        "Pha 3 (Bật tường chạy chỗ): Bứt tốc vượt qua hậu vệ vào khoảng trống để đón bóng trả ngược một chạm từ đồng đội."
      ],
      frames: [
        { t: 0, x: -0.95, z: 0.25, yaw: 36, lean: 18, lhp: 34, lkn: 44, rhp: 36, rkn: 46, lhab: 20, rhab: 20, rab: 70, rel: 42, rsh: 10, lab: 26, lsh: 22, ball: [-0.62, 0.11, -0.22] },
        { t: 0.22, x: -0.88, z: 0.20, yaw: 44, lean: 20, lhp: 38, lkn: 48, rhp: 38, rkn: 48, rab: 76, rel: 46, ball: [-0.52, 0.11, -0.26] },
        { t: 0.36, x: -0.78, z: 0.05, yaw: 44, lean: 12, lhp: 18, lkn: 26, rhp: -30, rkn: 46, ray: 86, rap: -6, rab: 32, lab: 34, ball: [-0.42, 0.11, -0.28] },
        { t: 0.46, x: -0.72, z: -0.02, yaw: 48, lean: 12, lhp: 14, lkn: 22, rhp: 28, rkn: 12, ray: 86, ball: "rf" },
        { t: 0.66, x: 0.85, z: 0.18, yaw: -6, lean: 20, lhp: 56, lkn: 68, rhp: -24, rkn: 48, ray: 0, lsh: -38, rsh: 52, lab: 16, rab: 16, ball: [1.35, 0.11, -1.55] },
        { t: 0.86, x: 2.25, z: 0.25, yaw: 0, lean: 18, lhp: -20, lkn: 42, rhp: 52, rkn: 62, lsh: 44, rsh: -34, ball: [2.72, 0.11, 0.12] },
        { t: 1, x: 2.55, z: 0.25, yaw: 0, lean: 12, lhp: 18, lkn: 24, rhp: 16, rkn: 22, ray: 40, lsh: 16, rsh: 16, ball: [3.02, 0.11, 0.26] }
      ]
    },
    football_combo_match: {
      sport: "football",
      duration: 9.5,
      impacts: [0.38, 0.60, 0.78],
      props: "teammate_combo",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1 (Dẫn bóng): Dẫn bóng tốc độ kiểm soát sát chân trên sân 5/7 người, quan sát khoảng trống và đồng đội.",
        "Pha 2 (Chuyền bật tường): Chuyền lòng trong 1 chạm cho đồng đội rồi chạy chỗ vào trung lộ nhận bóng (cấm xoạc bóng).",
        "Pha 3 (Sút ghi bàn): Đổ thân trên bóng tung cú sút mu chính diện dứt điểm vào góc khung thành kết thúc pha đấu tập."
      ],
      frames: [
        { t: 0, x: -2.7, z: 0.4, yaw: -6, lean: 14, lhp: 20, lkn: 28, rhp: 28, rkn: 22, ray: 48, lab: 24, rab: 24, lsh: 22, rsh: -18, lel: 60, rel: 60, ball: [-2.22, 0.11, 0.42] },
        { t: 0.18, x: -1.5, z: 0.28, yaw: 0, lean: 16, lhp: 34, lkn: 34, rhp: -18, rkn: 32, ray: 0, lsh: -28, rsh: 34, ball: [-0.98, 0.11, 0.28] },
        { t: 0.30, x: -0.65, z: 0.18, yaw: 38, lean: 12, lhp: 18, lkn: 26, rhp: -30, rkn: 44, ray: 86, rap: -6, ball: [-0.22, 0.11, 0.04] },
        { t: 0.38, x: -0.58, z: 0.12, yaw: 42, lean: 12, lhp: 14, lkn: 22, rhp: 28, rkn: 12, ray: 86, ball: "rf" },
        { t: 0.58, x: 1.05, z: 0.18, yaw: -4, lean: 20, lhp: 54, lkn: 68, rhp: -22, rkn: 46, ray: 0, rap: 0, lsh: -36, rsh: 48, ball: [1.45, 0.11, -1.42] },
        { t: 0.70, x: 1.85, z: 0.16, yaw: 0, lean: 16, lhp: 18, lkn: 28, rhp: -44, rkn: 108, rap: 60, lab: 42, rab: 28, lsh: 38, rsh: -20, ball: [2.36, 0.11, 0.16] },
        { t: 0.78, x: 1.98, z: 0.16, yaw: 8, lean: 18, lhp: 12, lkn: 22, rhp: 28, rkn: 18, rap: 62, ball: "rf" },
        { t: 0.90, x: 2.25, z: 0.12, jump: 0.08, lean: 4, twist: 14, rhp: 84, rkn: 8, rap: 48, ball: [4.6, 0.65, -0.22], arc: 0.1 },
        { t: 1, x: 2.48, z: 0.1, jump: 0, lean: 8, twist: 0, rhp: 16, rkn: 18, lhp: 8, rap: 0, lab: 14, rab: 14, ball: [6.2, 0.85, -0.45], arc: 0.08 }
      ]
    },
    basketball_defense: {
      sport: "basketball",
      duration: 6.5,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Đứng chân rộng hơn vai, hạ thấp hông, gối gập sâu 62° và lưng giữ thẳng, hai tay dang rộng kiểm soát tầm chuyền.",
        "Pha 2: Thực hiện bước trượt ngang sang phải — chân phải mở bước trước, chân trái kéo theo sau tuyệt đối không chéo chân.",
        "Pha 3: Đổi hướng trượt ngang sang trái rồi trở về tâm sân, giữ đầu ngang bằng không nhấp nhô lên xuống."
      ],
      frames: [
        { t: 0, x: 0.2, z: 0, yaw: 0, lean: 14, lhp: 44, lkn: 60, rhp: 44, rkn: 60, lhab: 22, rhab: 22, lab: 66, rab: 66, lsh: 18, rsh: 18, lel: 36, rel: 36, ball: null },
        { t: 0.16, x: 0.2, z: 0.85, lean: 15, lhp: 48, lkn: 64, rhp: 48, rkn: 64, lhab: 30, rhab: 30, lab: 74, rab: 70 },
        { t: 0.30, x: 0.2, z: 1.55, lean: 14, lhp: 44, lkn: 60, rhp: 44, rkn: 60, lhab: 20, rhab: 20, lab: 68, rab: 74 },
        { t: 0.50, x: 0.2, z: 0, lean: 15, lhp: 48, lkn: 64, rhp: 48, rkn: 64, lhab: 28, rhab: 28, lab: 70, rab: 70 },
        { t: 0.68, x: 0.2, z: -0.95, lean: 15, lhp: 48, lkn: 64, rhp: 48, rkn: 64, lhab: 30, rhab: 30, lab: 70, rab: 74 },
        { t: 0.82, x: 0.2, z: -1.55, lean: 14, lhp: 44, lkn: 60, rhp: 44, rkn: 60, lhab: 20, rhab: 20, lab: 74, rab: 68 },
        { t: 1, x: 0.2, z: 0, lean: 14, lhp: 44, lkn: 60, rhp: 44, rkn: 60, lhab: 22, rhab: 22, lab: 66, rab: 66, lsh: 18, rsh: 18, lel: 36, rel: 36 }
      ]
    },
    basketball_dribble_spot: {
      sport: "basketball",
      duration: 6.5,
      noImpact: true,
      noTrail: true,
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1 (Tay phải): Hạ trọng tâm gối chùng, dùng đệm đầu ngón tay phải ấn bóng nảy đều ngang hông (không vỗ lòng bàn tay).",
        "Pha 2 (Đổi tay): Đẩy bóng thấp chéo trước hai gối từ tay phải sang tay trái, giữ mắt ngẩng quan sát sân.",
        "Pha 3 (Tay trái): Tiếp tục nhịp dẫn bóng đều bằng đệm ngón tay trái, tay phải nâng ngang ngực che chắn bảo vệ bóng."
      ],
      frames: [
        { t: 0, x: 0, z: 0, lean: 16, lhp: 34, lkn: 46, rhp: 34, rkn: 46, lhab: 14, rhab: 14, lsh: 44, lel: 86, lab: 26, rsh: 34, rel: 64, rab: 20, wr: 20, ball: "rhd" },
        { t: 0.11, rsh: 44, rel: 28, wr: -12, ball: [0.32, 0.12, 0.34] },
        { t: 0.22, rsh: 34, rel: 64, wr: 20, ball: "rhd" },
        { t: 0.33, rsh: 44, rel: 28, wr: -12, ball: [0.32, 0.12, 0.34] },
        { t: 0.44, rsh: 34, rel: 64, wr: 20, ball: "rhd" },
        { t: 0.54, rsh: 48, rel: 34, rab: -6, ball: [0.36, 0.12, 0] },
        { t: 0.64, rsh: 44, rel: 86, rab: 26, lsh: 34, lel: 64, lab: 20, wr: 0, ball: "lhd" },
        { t: 0.76, lsh: 44, lel: 28, ball: [0.32, 0.12, -0.34] },
        { t: 0.88, lsh: 34, lel: 64, ball: "lhd" },
        { t: 1, x: 0, z: 0, lean: 16, lhp: 34, lkn: 46, rhp: 34, rkn: 46, rsh: 44, rel: 86, rab: 26, lsh: 44, lel: 28, lab: 20, ball: [0.32, 0.12, -0.34] }
      ]
    },
    basketball_dribble: {
      sport: "basketball",
      duration: 8,
      noImpact: true,
      noTrail: true,
      props: "bk_cones",
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1: Dẫn bóng tay phải lách phải qua cọc tiêu đầu tiên, hạ thấp vai trái che chắn bảo vệ bóng.",
        "Pha 2: Đổi tay Crossover thấp trước mặt chuyển sang tay trái ngoặt qua cọc giữa, giữ bóng sát sàn ngang gối.",
        "Pha 3: Đổi tay trở lại tay phải vượt cọc cuối, bứt tốc hướng về khu vực ném rổ với mắt ngẩng quan sát."
      ],
      frames: [
        { t: 0, x: -2.0, z: 0, yaw: -18, lean: 18, lhp: 30, lkn: 40, rhp: 26, rkn: 36, rsh: 36, rel: 60, rab: 18, lsh: 46, lel: 84, lab: 28, wr: 18, ball: "rhd" },
        { t: 0.16, x: -1.0, z: 0.85, yaw: 16, lean: 20, lhp: 40, lkn: 50, rhp: 26, rkn: 38, rsh: 46, rel: 28, twist: 14, ball: [-0.62, 0.12, 1.05] },
        { t: 0.30, x: -0.35, z: 0.35, yaw: 24, lean: 20, rsh: 38, rel: 56, rab: -4, ball: [0.02, 0.12, 0] },
        { t: 0.44, x: 0.4, z: -0.85, yaw: -18, lean: 20, lhp: 26, lkn: 38, rhp: 40, rkn: 50, lsh: 44, lel: 30, lab: 20, rsh: 46, rel: 84, rab: 28, twist: -14, ball: [0.76, 0.12, -1.05] },
        { t: 0.58, x: 1.08, z: -0.32, yaw: -24, lean: 20, lsh: 38, lel: 56, lab: -4, ball: [1.44, 0.12, 0] },
        { t: 0.74, x: 1.8, z: 0.85, yaw: 14, lean: 20, lhp: 40, lkn: 50, rhp: 26, rkn: 38, rsh: 44, rel: 30, rab: 20, lsh: 46, lel: 84, lab: 28, twist: 14, ball: [2.16, 0.12, 1.02] },
        { t: 0.88, x: 2.35, z: 0.45, yaw: 8, lean: 16, rsh: 36, rel: 60, twist: 0, ball: "rhd" },
        { t: 1, x: 2.8, z: 0.15, yaw: 0, lean: 16, lhp: 28, lkn: 38, rhp: 28, rkn: 38, rsh: 44, rel: 30, ball: [3.12, 0.12, 0.42] }
      ]
    },
    basketball_pivot: {
      sport: "basketball",
      duration: 6.5,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1 (Dừng 2 bước): Bắt bóng bằng hai tay trước ngực, phanh dừng 1–2 hạ thấp trọng tâm giữ thăng bằng vững.",
        "Pha 2 (Xoay chân trụ tiến): Giữ cố định chân trụ trái trên sàn, bước xoay chân phải sang trái mở góc quan sát và che bóng.",
        "Pha 3 (Xoay chân trụ lùi): Xoay ngược chân phải ra sau mà không nhấc hay lê chân trụ trái để tránh lỗi chạy bước."
      ],
      frames: [
        { t: 0, x: -1.1, z: 0, yaw: 0, lean: 16, lhp: 36, lkn: 46, rhp: -12, rkn: 28, lsh: 52, lel: 92, lab: -4, rsh: 52, rel: 92, rab: -4, ball: "hands" },
        { t: 0.22, x: -0.25, z: 0, yaw: 0, lean: 18, lhp: 40, lkn: 54, rhp: 24, rkn: 42, lhab: 12, rhab: 12, ball: "hands" },
        { t: 0.36, x: 0.05, z: 0, yaw: 0, lean: 18, lhp: 40, lkn: 54, rhp: 42, rkn: 56, lhab: 16, rhab: 16, ball: "hands" },
        { t: 0.58, x: 0.05, z: 0, yaw: 88, lean: 18, lhp: 36, lkn: 48, rhp: 32, rkn: 46, lhab: 14, rhab: 28, ball: "hands" },
        { t: 0.82, x: 0.05, z: 0, yaw: -72, lean: 18, lhp: 36, lkn: 48, rhp: -18, rkn: 42, lhab: 14, rhab: 28, ball: "hands" },
        { t: 1, x: 0.05, z: 0, yaw: 0, lean: 16, lhp: 36, lkn: 48, rhp: 36, rkn: 48, lhab: 16, rhab: 16, ball: "hands" }
      ]
    },
    basketball_pass_chest: {
      sport: "basketball",
      duration: 6,
      impacts: [0.36, 0.78],
      props: "bk_teammate",
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Cầm bóng bằng hai tay trước ngực, khuỷu tay khép tự nhiên, bước một chân về trước tạo đà.",
        "Pha 2: Đẩy thẳng hai tay ra ngang ngực và xoay cổ tay hướng ngón cái xuống ngoài để bóng bay căng phẳng tới bạn.",
        "Pha 3: Khi bạn chuyền trả lại, vươn tay đón bóng bằng đầu ngón tay và thu nhẹ về trước ngực giảm lực."
      ],
      frames: [
        { t: 0, x: -0.25, z: 0, lean: 10, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lsh: 50, lel: 96, lab: -4, rsh: 50, rel: 96, rab: -4, wry: 0, ball: "hands" },
        { t: 0.24, x: -0.15, z: 0, lean: 12, lhp: 28, lkn: 34, rhp: 10, rkn: 22, lsh: 56, lel: 100, rsh: 56, rel: 100, ball: "hands" },
        { t: 0.36, x: 0.12, z: 0, lean: 14, lhp: 36, lkn: 40, rhp: -12, rkn: 18, lsh: 88, lel: 8, lab: 6, rsh: 88, rel: 8, rab: 6, wry: 76, ball: "hands" },
        { t: 0.54, x: 0.12, z: 0, lean: 12, lsh: 86, lel: 12, rsh: 86, rel: 12, ball: [3.28, 1.24, 0] },
        { t: 0.62, x: 0.10, z: 0, lean: 12, lsh: 82, lel: 18, rsh: 82, rel: 18, ball: [3.28, 1.24, 0] },
        { t: 0.78, x: 0.05, z: 0, lean: 10, lsh: 80, lel: 24, rsh: 80, rel: 24, wry: 0, ball: "hands" },
        { t: 1, x: -0.18, z: 0, lean: 10, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lsh: 50, lel: 96, lab: -4, rsh: 50, rel: 96, rab: -4, ball: "hands" }
      ]
    },
    basketball_pass_bounce: {
      sport: "basketball",
      duration: 6,
      impacts: [0.36, 0.64],
      props: "bk_teammate",
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Hạ thấp trọng tâm, cầm bóng hai tay ngang ngực – bụng và chọn điểm nảy trên sàn cách bạn nhận 1/3 quãng đường.",
        "Pha 2: Bước chân về trước, đẩy mạnh hai tay chếch xuống sàn với cổ tay xoay ngoài tạo xoáy ngược gọn.",
        "Pha 3: Bóng đập đất đúng điểm 2/3 từ người chuyền (1/3 tới bạn nhận) rồi nảy thẳng lên đúng tầm hông – ngực đồng đội."
      ],
      frames: [
        { t: 0, x: -0.25, z: 0, lean: 14, lhp: 28, lkn: 38, rhp: 28, rkn: 38, lsh: 44, lel: 94, lab: -4, rsh: 44, rel: 94, rab: -4, wry: 0, ball: "hands" },
        { t: 0.24, x: -0.10, z: 0, lean: 18, lhp: 34, lkn: 46, rhp: 16, rkn: 30, lsh: 42, lel: 92, rsh: 42, rel: 92, ball: "hands" },
        { t: 0.36, x: 0.16, z: 0, lean: 22, lhp: 44, lkn: 50, rhp: -14, rkn: 24, lsh: 58, lel: 10, lab: 6, rsh: 58, rel: 10, rab: 6, wry: 72, ball: "hands" },
        { t: 0.64, x: 0.16, z: 0, lean: 18, lsh: 56, lel: 14, rsh: 56, rel: 14, ball: [2.36, 0.12, 0] },
        { t: 0.88, x: 0.08, z: 0, lean: 12, lsh: 48, lel: 46, rsh: 48, rel: 46, ball: [3.30, 1.12, 0] },
        { t: 1, x: -0.05, z: 0, lean: 10, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lsh: 38, lel: 60, rsh: 38, rel: 60, ball: [3.32, 1.14, 0] }
      ]
    },
    basketball_pass_shoulder: {
      sport: "basketball",
      duration: 6,
      impacts: [0.46],
      props: "bk_teammate_far",
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Xoay thân sang phải, thu bóng bằng tay phải lên trên vai sau (tay trái đỡ nhẹ giữ ổn định), dồn lực chân sau.",
        "Pha 2: Bước chân trái về trước, xoay mạnh hông – vai và duỗi thẳng tay phải đẩy bóng đi ngang tầm ngực cự ly trung bình.",
        "Pha 3: Vẩy gọn cổ tay theo hướng mục tiêu, bóng bay phẳng tốc độ cao rơi đúng ngực đồng đội ở xa."
      ],
      frames: [
        { t: 0, x: -0.65, z: 0, lean: 8, twist: -18, lhp: 16, lkn: 22, rhp: 12, rkn: 20, rsh: 88, rel: 98, rab: 14, lsh: 72, lel: 88, wr: -36, ball: "rh" },
        { t: 0.30, x: -0.55, z: 0, lean: 4, twist: -44, lhp: 24, lkn: 28, rhp: -12, rkn: 28, rsh: 112, rel: 106, rab: 28, lsh: 84, lel: 26, wr: -46, ball: "rh" },
        { t: 0.46, x: -0.10, z: 0, lean: 12, twist: 14, lhp: 38, lkn: 42, rhp: -20, rkn: 20, rsh: 98, rel: 14, rab: 8, lsh: 44, lel: 52, wr: 28, ball: "rh" },
        { t: 0.72, x: 0.08, z: 0, lean: 14, twist: 28, rsh: 82, rel: 12, wr: 48, ball: [3.68, 1.32, 0], arc: 0.16 },
        { t: 1, x: 0.18, z: 0, lean: 10, twist: 0, lhp: 18, lkn: 24, rhp: 14, rkn: 20, rsh: 42, rel: 54, lsh: 34, lel: 54, wr: 0, ball: [3.76, 1.28, 0] }
      ]
    },
    basketball_shoot: {
      sport: "basketball",
      duration: 6,
      impacts: [0.48],
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1 (B & E): Cân bằng hai chân, mắt khóa vành rổ, dựng khuỷu tay ném vuông 90° thẳng trục rổ (B.E.E.F).",
        "Pha 2 (Bật & Phóng): Đạp bật thẳng đứng, truyền lực từ gối lên tay và duỗi thẳng cánh tay phóng bóng cầu vồng.",
        "Pha 3 (F - Follow-through): Vẩy gập cổ tay cổ thiên nga tạo xoáy ngược, bóng rơi ngọt qua tâm vành rổ, tiếp đất êm."
      ],
      frames: [
        { t: 0, x: 0.55, z: 0, lean: 8, lhp: 26, lkn: 36, rhp: 26, rkn: 36, rsh: 76, rel: 104, lsh: 66, lel: 98, lab: -4, rab: 4, wr: -48, ball: "rh" },
        { t: 0.28, x: 0.55, z: 0, lean: 12, lhp: 46, lkn: 64, rhp: 46, rkn: 64, rsh: 96, rel: 90, lsh: 84, lel: 92, wr: -54, ball: "rh" },
        { t: 0.44, x: 0.55, z: 0, jump: 0.34, lean: 0, lhp: 6, lkn: 10, rhp: 6, rkn: 10, rsh: 146, rel: 52, lsh: 112, lel: 64, wr: -20, ball: "rh" },
        { t: 0.48, x: 0.55, z: 0, jump: 0.38, lean: 0, rsh: 162, rel: 8, lsh: 96, lel: 72, wr: 28, ball: "rh" },
        { t: 0.78, x: 0.55, z: 0, jump: 0.04, lean: 6, rsh: 158, rel: 6, wr: 74, lsh: 68, lel: 68, ball: [4.2, 3.05, 0], arc: 1.45 },
        { t: 0.90, x: 0.55, z: 0, jump: 0, lean: 10, lhp: 20, lkn: 28, rhp: 20, rkn: 28, rsh: 132, rel: 18, wr: 60, ball: [4.2, 1.55, 0] },
        { t: 1, x: 0.55, z: 0, jump: 0, lean: 8, lhp: 14, lkn: 20, rhp: 14, rkn: 20, rsh: 68, rel: 42, lsh: 44, lel: 48, wr: 12, ball: [4.2, 0.12, 0] }
      ]
    },
    basketball_layup: {
      sport: "basketball",
      duration: 6.5,
      impacts: [0.68, 0.78],
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1 (Bước 1 — Chân phải): Từ góc 45°, thu gọn bóng hai tay và đặt bước 1 chân phải tiến mạnh vào khu vực bảng rổ.",
        "Pha 2 (Bước 2 — Bật dọc): Đặt bước 2 chân trái, đạp bật thẳng đứng lên cao đồng thời kéo nâng gối phải hỗ trợ sức bật.",
        "Pha 3 (Chạm ô vuông): Đưa mềm tay phải thả bóng chạm góc trên ô vuông bảng rổ để bóng bật rơi ngọt vào rổ."
      ],
      frames: [
        { t: 0, x: 0.65, z: 2.35, yaw: 36, lean: 18, lhp: 26, lkn: 34, rhp: 30, rkn: 36, rsh: 40, rel: 52, lsh: 44, lel: 80, ball: "rhd" },
        { t: 0.16, x: 1.35, z: 1.80, yaw: 38, lean: 18, lhp: 40, lkn: 46, rhp: -10, rkn: 32, rsh: 48, rel: 28, ball: [1.62, 0.12, 1.72] },
        { t: 0.30, x: 2.0, z: 1.28, yaw: 38, lean: 16, lhp: -12, lkn: 34, rhp: 44, rkn: 42, lsh: 56, lel: 92, rsh: 56, rel: 92, ball: "hands" },
        { t: 0.46, x: 2.78, z: 0.68, yaw: 40, lean: 14, lhp: 40, lkn: 50, rhp: -14, rkn: 40, lsh: 74, lel: 86, rsh: 78, rel: 86, ball: "hands" },
        { t: 0.62, x: 3.18, z: 0.38, yaw: 40, jump: 0.64, lean: 2, lhp: -6, lkn: 8, rhp: 86, rkn: 94, rsh: 162, rel: 14, lsh: 88, lel: 68, wr: -10, ball: "rh" },
        { t: 0.68, x: 3.24, z: 0.34, yaw: 40, jump: 0.66, lean: 2, rhp: 82, rkn: 90, rsh: 166, rel: 8, wr: 28, ball: "rh" },
        { t: 0.78, x: 3.36, z: 0.25, yaw: 32, jump: 0.24, lean: 6, rhp: 26, rkn: 34, rsh: 140, rel: 22, ball: [4.50, 3.44, 0.18], arc: 0.16 },
        { t: 0.88, x: 3.48, z: 0.18, yaw: 20, jump: 0, lean: 12, lhp: 24, lkn: 34, rhp: 24, rkn: 34, rsh: 84, rel: 40, ball: [4.2, 3.05, 0] },
        { t: 1, x: 3.55, z: 0.15, yaw: 0, jump: 0, lean: 8, lhp: 14, lkn: 20, rhp: 14, rkn: 20, rsh: 44, rel: 48, ball: [4.2, 0.12, 0] }
      ]
    },
    basketball_combo_3x3: {
      sport: "basketball",
      duration: 9,
      impacts: [0.36, 0.56, 0.80],
      props: "bk_3v3",
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1 (Dẫn bóng): Dẫn bóng 1 nhịp chắc chắn không phạm lỗi hai lần dẫn, quan sát đồng đội áo xanh bên cánh trái.",
        "Pha 2 (Chuyền & Cắt rổ): Chuyền ngực một chạm cho đồng đội rồi cắt nhanh vào góc 45° nhận bóng trả lại (give-and-go).",
        "Pha 3 (Lên rổ & Luật 3×3): Lên rổ 2 bước đúng luật (không chạy bước) chạm ô vuông ghi 1 điểm trong vạch / 2 điểm ngoài vạch 3×3."
      ],
      frames: [
        { t: 0, x: -0.95, z: 1.55, yaw: 16, lean: 18, lhp: 24, lkn: 32, rhp: 28, rkn: 36, rsh: 36, rel: 58, lsh: 46, lel: 82, ball: "rhd" },
        { t: 0.14, x: -0.25, z: 1.32, yaw: 24, lean: 18, rsh: 46, rel: 28, ball: [0.06, 0.12, 1.48] },
        { t: 0.28, x: 0.35, z: 1.10, yaw: 52, lean: 14, lhp: 26, lkn: 34, rhp: 20, rkn: 28, lsh: 54, lel: 96, rsh: 54, rel: 96, ball: "hands" },
        { t: 0.36, x: 0.45, z: 1.02, yaw: 54, lean: 14, lsh: 88, lel: 8, rsh: 88, rel: 8, wry: 72, ball: "hands" },
        { t: 0.50, x: 1.65, z: 1.18, yaw: 34, lean: 18, lhp: 42, lkn: 50, rhp: -14, rkn: 36, lsh: 62, lel: 46, rsh: 62, rel: 46, wry: 0, ball: [2.25, 1.24, -1.42] },
        { t: 0.58, x: 2.15, z: 1.02, yaw: 38, lean: 16, lhp: -10, lkn: 32, rhp: 44, rkn: 42, lsh: 60, lel: 92, rsh: 60, rel: 92, ball: "hands" },
        { t: 0.68, x: 2.82, z: 0.58, yaw: 40, lean: 14, lhp: 40, lkn: 48, rhp: -14, rkn: 38, lsh: 74, lel: 86, rsh: 78, rel: 86, ball: "hands" },
        { t: 0.80, x: 3.24, z: 0.32, yaw: 40, jump: 0.64, lean: 2, lhp: -6, lkn: 8, rhp: 84, rkn: 92, rsh: 164, rel: 10, lsh: 88, lel: 68, wr: 28, ball: "rh" },
        { t: 0.88, x: 3.38, z: 0.22, yaw: 28, jump: 0.20, lean: 8, rhp: 24, rkn: 32, rsh: 138, rel: 22, ball: [4.50, 3.44, 0.18], arc: 0.14 },
        { t: 0.94, x: 3.48, z: 0.16, yaw: 14, jump: 0, lean: 12, lhp: 22, lkn: 30, rhp: 22, rkn: 30, rsh: 82, rel: 40, ball: [4.2, 3.05, 0] },
        { t: 1, x: 3.54, z: 0.14, yaw: 0, jump: 0, lean: 8, lhp: 14, lkn: 20, rhp: 14, rkn: 20, rsh: 44, rel: 48, ball: [4.2, 0.12, 0] }
      ]
    },
    volleyball_stance: {
      sport: "volleyball",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Đứng chân rộng hơn vai, hạ thấp gối 64°, thân đổ nhẹ 24° và thả lỏng hai tay trước thân sẵn sàng.",
        "Pha 2: Bước trượt ngang nhanh sang phải đón hướng bóng, không bắt chéo chân và giữ trọng tâm thấp đều.",
        "Pha 3: Trượt ngược sang trái rồi hồi vị về giữa sân, hai tay luôn chuẩn bị ghép đệm hoặc chuyền."
      ],
      frames: [
        { t: 0, x: -0.6, z: 0, lean: 24, lhp: 46, lkn: 62, rhp: 46, rkn: 62, lhab: 20, rhab: 20, lsh: 44, rsh: 44, lel: 46, rel: 46, lab: 14, rab: 14, ball: null },
        { t: 0.24, x: -0.6, z: 1.45, lean: 26, lhab: 30, rhab: 30, lhp: 52, lkn: 68, rhp: 52, rkn: 68 },
        { t: 0.50, x: -0.6, z: 0, lean: 24, lhab: 20, rhab: 20, lhp: 46, lkn: 62, rhp: 46, rkn: 62 },
        { t: 0.76, x: -0.6, z: -1.45, lean: 26, lhab: 30, rhab: 30, lhp: 52, lkn: 68, rhp: 52, rkn: 68 },
        { t: 1, x: -0.6, z: 0, lean: 24, lhab: 20, rhab: 20, lhp: 46, lkn: 62, rhp: 46, rkn: 62 }
      ]
    },
    volleyball_bump: {
      sport: "volleyball",
      duration: 6,
      impacts: [0.46],
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Hạ thấp trọng tâm gối gập sâu, chồng hai bàn tay và khóa thẳng khuỷu tay tạo mặt phẳng cẳng tay.",
        "Pha 2: Đón bóng bằng phần phẳng cẳng tay cách cổ tay 8–10cm, phát lực từ động tác duỗi gối – hông (không vung tay).",
        "Pha 3: Giữ hai vai hướng thẳng mục tiêu, bóng bay cao êm về khu vực chuyền hai."
      ],
      frames: [
        { t: 0, x: -0.8, z: 0, lean: 24, lhp: 50, lkn: 66, rhp: 50, rkn: 66, lsh: 44, rsh: 44, lab: -14, rab: -14, lel: 0, rel: 0, ball: [4.8, 3.15, 0] },
        { t: 0.32, x: -0.8, z: 0, lean: 30, lhp: 62, lkn: 82, rhp: 62, rkn: 82, lsh: 48, rsh: 48, ball: [0.55, 2.55, 0], arc: 1.0 },
        { t: 0.46, x: -0.8, z: 0, lean: 28, lhp: 58, lkn: 76, rhp: 58, rkn: 76, lsh: 54, rsh: 54, ball: "forearms" },
        { t: 0.68, x: -0.8, z: 0, lean: 14, lhp: 18, lkn: 22, rhp: 18, rkn: 22, lsh: 74, rsh: 74, ball: [0.05, 3.05, 0], arc: 0.6 },
        { t: 1, x: -0.8, z: 0, lean: 18, lhp: 30, lkn: 38, rhp: 30, rkn: 38, lsh: 42, rsh: 42, lab: 12, rab: 12, lel: 28, rel: 28, ball: [0.25, 3.9, 0] }
      ]
    },
    volleyball_bump_move: {
      sport: "volleyball",
      duration: 6.5,
      impacts: [0.54],
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Phán đoán điểm rơi lệch biên, nhanh chóng bước trượt ngang sang phải trước khi bóng chạm tới.",
        "Pha 2: Dừng giữ thăng bằng hai chân, khóa thẳng cẳng tay đón bóng ngay chính giữa trước mặt và duỗi gối đệm trả.",
        "Pha 3: Bóng bay cao hướng vào khu vực chuyền hai trung tâm, hồi vị về vị trí phòng thủ."
      ],
      frames: [
        { t: 0, x: -1.2, z: -0.8, lean: 24, lhp: 46, lkn: 62, rhp: 46, rkn: 62, lsh: 40, rsh: 40, lel: 36, rel: 36, lab: 14, rab: 14, ball: [4.6, 3.1, 1.1] },
        { t: 0.34, x: -1.0, z: 1.05, yaw: 14, lean: 30, lhp: 60, lkn: 80, rhp: 60, rkn: 80, lsh: 46, rsh: 46, lel: 0, rel: 0, lab: -14, rab: -14, ball: [0.55, 2.6, 1.05], arc: 0.95 },
        { t: 0.54, x: -1.0, z: 1.15, yaw: 18, lean: 28, lhp: 56, lkn: 74, rhp: 56, rkn: 74, lsh: 54, rsh: 54, ball: "forearms" },
        { t: 0.78, x: -1.0, z: 0.9, yaw: 10, lean: 14, lhp: 18, lkn: 24, rhp: 18, rkn: 24, lsh: 74, rsh: 74, ball: [0.1, 3.25, 0.15], arc: 0.6 },
        { t: 1, x: -1.1, z: 0.2, yaw: 0, lean: 20, lhp: 34, lkn: 44, rhp: 34, rkn: 44, lsh: 40, rsh: 40, lab: 12, rab: 12, lel: 30, rel: 30, ball: [0.25, 3.85, -0.2] }
      ]
    },
    volleyball_set: {
      sport: "volleyball",
      duration: 6,
      impacts: [0.46],
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Đứng vững, hạ gối nhẹ 48°, nâng hai tay trước trán tạo hình phễu (tam giác) mở đều 10 đầu ngón tay.",
        "Pha 2: Đón bóng ngay trên trán bằng đệm các ngón tay, phối hợp duỗi đều gối – khuỷu tay – cổ tay đẩy bóng lên.",
        "Pha 3: Duỗi thẳng hai tay theo hướng bóng bay cao vòng cung, không giữ dính bóng trong lòng bàn tay."
      ],
      frames: [
        { t: 0, x: -0.4, z: 0, lean: 8, lhp: 26, lkn: 36, rhp: 26, rkn: 36, lsh: 118, rsh: 118, lel: 84, rel: 84, lab: 18, rab: 18, ball: [3.2, 3.6, 0] },
        { t: 0.30, x: -0.4, z: 0, lean: 10, lhp: 38, lkn: 52, rhp: 38, rkn: 52, lsh: 124, rsh: 124, lel: 92, rel: 92, ball: [0.35, 2.35, 0], arc: 0.55 },
        { t: 0.46, x: -0.4, z: 0, lean: 8, lhp: 34, lkn: 46, rhp: 34, rkn: 46, lsh: 132, rsh: 132, lel: 78, rel: 78, ball: "hands" },
        { t: 0.68, x: -0.4, z: 0, lean: 2, lhp: 10, lkn: 14, rhp: 10, rkn: 14, lsh: 158, rsh: 158, lel: 12, rel: 12, lab: 10, rab: 10, ball: [1.8, 3.85, 0], arc: 0.7 },
        { t: 1, x: -0.4, z: 0, lean: 8, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lsh: 82, rsh: 82, lel: 48, rel: 48, ball: [3.4, 2.7, 0], arc: 0.6 }
      ]
    },
    volleyball_set_move: {
      sport: "volleyball",
      duration: 6.5,
      impacts: [0.54],
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Quan sát bóng bước một hơi lệch, bước nhanh điều chỉnh chân vào đúng bên dưới điểm rơi bóng.",
        "Pha 2: Dừng cân bằng trước khi chạm bóng, tạo hình phễu trên trán và bật duỗi toàn thân chuyền bóng lên cao.",
        "Pha 3: Bóng đi vòng cung chuẩn xác sát mép lưới cho đồng đội tấn công."
      ],
      frames: [
        { t: 0, x: -1.6, z: 1.0, yaw: 20, lean: 14, lhp: 30, lkn: 40, rhp: 30, rkn: 40, lsh: 92, rsh: 92, lel: 72, rel: 72, ball: [-3.4, 3.4, -0.5] },
        { t: 0.36, x: -0.45, z: -0.25, yaw: 0, lean: 10, lhp: 38, lkn: 52, rhp: 38, rkn: 52, lsh: 124, rsh: 124, lel: 92, rel: 92, lab: 18, rab: 18, ball: [-0.9, 2.65, -0.25], arc: 0.6 },
        { t: 0.54, x: -0.45, z: -0.25, yaw: 0, lean: 8, lhp: 34, lkn: 46, rhp: 34, rkn: 46, lsh: 132, rsh: 132, lel: 76, rel: 76, ball: "hands" },
        { t: 0.78, x: -0.45, z: -0.25, yaw: 0, lean: 2, lhp: 10, lkn: 14, rhp: 10, rkn: 14, lsh: 158, rsh: 158, lel: 12, rel: 12, ball: [0.35, 3.9, 1.15], arc: 0.65 },
        { t: 1, x: -0.45, z: 0, yaw: 0, lean: 8, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lsh: 74, rsh: 74, lel: 46, rel: 46, ball: [0.45, 3.1, 1.95], arc: 0.4 }
      ]
    },
    volleyball_serve_under: {
      sport: "volleyball",
      duration: 6,
      impacts: [0.50],
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Đứng chân trái trước sau vạch cuối sân, cầm bóng tay trái ngang hông và vung thẳng tay phải ra sau tích lực.",
        "Pha 2: Tung nhẹ bóng ổn định lên ~20cm, vung thẳng tay phải theo trục dọc đánh vào phần dưới – sau tâm bóng.",
        "Pha 3: Chuyển trọng tâm lên chân trước, bóng bay vòng cung cao qua lưới 2.43m sang sân đối phương."
      ],
      frames: [
        { t: 0, x: -2.2, z: 0, lean: 18, lhp: 24, lkn: 28, rhp: -14, rkn: 18, lsh: 52, lel: 16, rsh: -48, rel: 8, wr: 20, ball: "lh" },
        { t: 0.30, x: -2.2, z: 0, lean: 22, lhp: 30, lkn: 34, rhp: -18, rkn: 20, lsh: 58, lel: 10, rsh: -72, rel: 6, ball: "lh" },
        { t: 0.42, x: -2.1, z: 0, lean: 20, rsh: -14, rel: 6, ball: [-1.72, 1.12, 0.14] },
        { t: 0.50, x: -2.0, z: 0, lean: 18, lhp: 18, rhp: 14, rsh: 44, rel: 6, ball: "rh" },
        { t: 0.74, x: -1.7, z: 0, lean: 10, rsh: 112, rel: 14, ball: [0.9, 3.35, 0.1], arc: 0.85 },
        { t: 1, x: -1.3, z: 0, lean: 12, lhp: 16, lkn: 22, rhp: 16, rkn: 22, rsh: 44, rel: 40, lsh: 38, lel: 40, ball: [4.6, 0.105, 0.1], arc: 1.35 }
      ]
    },
    volleyball_serve_over: {
      sport: "volleyball",
      duration: 6,
      impacts: [0.50],
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Đứng chân trái trước, tung bóng thẳng lên phía trước vai phải cao hơn đầu ~50cm và kéo khuỷu tay phải ra sau.",
        "Pha 2: Xoay thân vươn thẳng tay phải vỗ cứng lòng bàn tay vào chính tâm sau quả bóng.",
        "Pha 3: Bước chân phải theo đà tiến vào sân phòng thủ khi bóng bay căng qua lưới."
      ],
      frames: [
        { t: 0, x: -2.2, z: 0, lean: 6, twist: -22, lhp: 20, lkn: 18, rhp: -14, rkn: 16, lsh: 62, lel: 14, rsh: 108, rel: 104, rab: 24, ball: "lh" },
        { t: 0.30, x: -2.2, z: 0, lean: -8, twist: -34, lsh: 132, lel: 10, rsh: 128, rel: 118, ball: [-1.72, 2.75, 0.18], arc: 0.45 },
        { t: 0.44, x: -2.08, z: 0, lean: 0, twist: -10, rsh: 156, rel: 64, lsh: 64, lel: 52, ball: [-1.68, 2.38, 0.2] },
        { t: 0.50, x: -2.0, z: 0, lean: 10, twist: 18, rsh: 164, rel: 8, wr: 24, ball: "rh" },
        { t: 0.76, x: -1.65, z: 0, lean: 14, twist: 26, rsh: 74, rel: 24, ball: [0.9, 2.85, 0.12], arc: 0.45 },
        { t: 1, x: -1.2, z: 0, lean: 12, twist: 0, lhp: 16, lkn: 22, rhp: 16, rkn: 22, rsh: 40, rel: 40, lsh: 40, lel: 40, ball: [4.8, 0.105, 0.1], arc: 0.9 }
      ]
    },
    volleyball_spike: {
      sport: "volleyball",
      duration: 6,
      impacts: [0.54],
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Chạy đà 2–3 bước, bước cuối phanh bằng hai gót chân, nhún sâu gối và vung mạnh hai tay ra sau.",
        "Pha 2: Bật dọc sát lưới, kéo thân cánh cung, vươn tay đánh 172° và gập cổ tay ép nửa trên bóng qua lưới.",
        "Pha 3: Bóng cắm sâu sang sân đối phương, tiếp đất êm bằng hai chân chùng gối và tuyệt đối không chạm lưới."
      ],
      frames: [
        { t: 0, x: -1.7, lean: 26, lhp: 46, lkn: 58, rhp: 42, rkn: 52, lsh: -52, rsh: -52, lel: 10, rel: 10, ball: [0.55, 4.4, 0.1] },
        { t: 0.30, x: -0.45, lean: 34, lhp: 60, lkn: 84, rhp: 60, rkn: 84, lsh: -84, rsh: -84, ball: [0.42, 3.85, 0.1] },
        { t: 0.46, x: -0.1, jump: 0.68, lean: -12, lhp: 14, lkn: 34, rhp: 10, rkn: 44, lsh: 160, lel: 10, rsh: 148, rel: 112, rab: 24, twist: -24, ball: [0.35, 3.15, 0.1] },
        { t: 0.54, x: 0.0, jump: 0.74, lean: 14, twist: 20, lsh: 40, lel: 70, rsh: 172, rel: 6, wr: 28, ball: "rh" },
        { t: 0.74, x: 0.1, jump: 0.3, lean: 24, rsh: 58, rel: 20, ball: [4.2, 0.35, 0.1], arc: 0.3 },
        { t: 1, x: 0.15, jump: 0, lean: 18, lhp: 44, lkn: 56, rhp: 44, rkn: 56, lsh: 22, rsh: 22, twist: 0, ball: [5.0, 0.105, 0.1] }
      ]
    },
    volleyball_block: {
      sport: "volleyball",
      duration: 6,
      impacts: [0.50],
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1: Đứng cách lưới ~45cm, hai chân rộng bằng vai, gối nhún 72° và giơ hai tay sát trước ngực.",
        "Pha 2: Bật thẳng đứng lên cao, duỗi thẳng hai tay khép vừa vặn (cách nhau nhỏ hơn đường kính bóng) vượt mép trên lưới 2.43m.",
        "Pha 3: Chặn bóng bật ngược sang sân đối phương, thu tay tiếp đất êm thẳng xuống tránh chạm lưới."
      ],
      frames: [
        { t: 0, x: 0.42, z: 0, lean: 8, lhp: 26, lkn: 36, rhp: 26, rkn: 36, lsh: 92, rsh: 92, lel: 86, rel: 86, lab: 8, rab: 8, ball: [2.8, 3.35, 0] },
        { t: 0.28, x: 0.42, z: 0, lean: 16, lhp: 54, lkn: 72, rhp: 54, rkn: 72, lsh: 76, rsh: 76, lel: 80, rel: 80, ball: [1.55, 3.15, 0] },
        { t: 0.50, x: 0.42, z: 0, jump: 0.68, lean: 4, lhp: 4, lkn: 6, rhp: 4, rkn: 6, lsh: 170, rsh: 170, lel: 4, rel: 4, lab: -6, rab: -6, ball: "hands" },
        { t: 0.74, x: 0.42, z: 0, jump: 0.16, lean: 8, lsh: 136, rsh: 136, lel: 28, rel: 28, ball: [2.5, 1.35, 0], arc: 0.18 },
        { t: 1, x: 0.42, z: 0, jump: 0, lean: 14, lhp: 34, lkn: 46, rhp: 34, rkn: 46, lsh: 72, rsh: 72, lel: 72, rel: 72, lab: 10, rab: 10, ball: [3.4, 0.105, 0] }
      ]
    },
    volleyball_combo: {
      sport: "volleyball",
      duration: 9,
      impacts: [0.30, 0.54, 0.78],
      props: "vb_combo",
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1 (Bước 1 — Đỡ bóng): Hạ gối đệm bóng thấp tay đưa bóng bước 1 lên cao về phía chuyền hai áo xanh.",
        "Pha 2 (Bước 2 — Chạy đà): Chuyền hai đẩy bóng cao sát mép lưới; VĐV di chuyển lấy đà chuẩn bị bật nhảy.",
        "Pha 3 (Bước 3 — Qua lưới): Bật nhảy đập bóng qua lưới kết thúc tổ hợp 3 chạm chuẩn sơ đồ 6 vị trí (4v4/6v6)."
      ],
      frames: [
        { t: 0, x: -2.0, z: 0.8, yaw: 18, lean: 24, lhp: 50, lkn: 68, rhp: 50, rkn: 68, lsh: 46, rsh: 46, lel: 0, rel: 0, lab: -14, rab: -14, ball: [4.2, 3.25, 0.8] },
        { t: 0.30, x: -2.0, z: 0.8, yaw: 28, lean: 28, lhp: 58, lkn: 76, rhp: 58, rkn: 76, lsh: 54, rsh: 54, ball: "forearms", arc: 1.0 },
        { t: 0.54, x: -1.1, z: 0.5, yaw: 0, lean: 24, lhp: 46, lkn: 58, rhp: 42, rkn: 52, lsh: -48, rsh: -48, lel: 14, rel: 14, lab: 10, rab: 10, ball: [-0.2, 2.25, -1.75], arc: 0.9 },
        { t: 0.68, x: -0.25, z: 0.2, yaw: 0, lean: 34, lhp: 60, lkn: 84, rhp: 60, rkn: 84, lsh: -84, rsh: -84, ball: [0.15, 3.35, 0.1], arc: 0.75 },
        { t: 0.78, x: 0.0, z: 0.1, jump: 0.72, lean: 14, twist: 20, lsh: 40, lel: 70, rsh: 172, rel: 6, wr: 28, ball: "rh" },
        { t: 0.92, x: 0.1, z: 0.1, jump: 0.1, lean: 20, rsh: 58, rel: 24, ball: [3.8, 0.65, 0.05], arc: 0.32 },
        { t: 1, x: 0.15, z: 0.1, jump: 0, lean: 16, lhp: 36, lkn: 48, rhp: 36, rkn: 48, lsh: 28, rsh: 28, twist: 0, ball: [4.8, 0.105, 0.05] }
      ]
    },
    athletics_drills: {
      sport: "athletics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Khuỷu tay gập cố định ~90°, đánh dọc sát thân theo trục trước – sau (không vung chéo qua trước ngực).",
        "Pha 2: Thực hiện chạy bước nhỏ tần số cao, tiếp đất êm bằng nửa trước bàn chân ngay dưới trọng tâm.",
        "Pha 3: Giữ vai cổ thả lỏng, thân thẳng hơi ngả 6° và duy trì nhịp đánh tay – miết chân đều đặn."
      ],
      frames: [
        { t: 0, x: -1.6, lean: 6, lhp: 24, lkn: 36, rhp: -10, rkn: 16, lsh: -36, lel: 90, rsh: 48, rel: 90, ball: null },
        { t: 0.16, x: -0.95, lhp: -10, lkn: 16, rhp: 24, rkn: 36, lsh: 48, rsh: -36 },
        { t: 0.33, x: -0.3, lhp: 26, lkn: 38, rhp: -10, rkn: 16, lsh: -38, rsh: 50 },
        { t: 0.50, x: 0.35, lhp: -10, lkn: 16, rhp: 26, rkn: 38, lsh: 50, rsh: -38 },
        { t: 0.66, x: 1.0, lhp: 26, lkn: 38, rhp: -10, rkn: 16, lsh: -38, rsh: 50 },
        { t: 0.83, x: 1.65, lhp: -10, lkn: 16, rhp: 26, rkn: 38, lsh: 50, rsh: -38 },
        { t: 1, x: 2.3, lhp: 24, lkn: 36, rhp: -10, rkn: 16, lsh: -36, rsh: 48 }
      ]
    },
    athletics_sprint: {
      sport: "athletics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["hip", "elbow"],
      subtitles: [
        "Pha 1: Kéo đùi chân lăng nâng cao song song mặt đất (88°), giữ hông cao và thân hơi ngả 8°.",
        "Pha 2: Đạp sau duỗi mạnh đồng bộ 3 khớp cổ chân – gối – hông đẩy trọng tâm tiến thẳng về trước.",
        "Pha 3: Khuỷu tay đánh gọn 90° dọc thân, duy trì tần số guồng chân cao giữa quãng."
      ],
      frames: [
        kf(0, SPRINT_A, { x: -3 }),
        kf(0.125, SPRINT_B, { x: -2.25 }),
        kf(0.25, SPRINT_A, { x: -1.5 }),
        kf(0.375, SPRINT_B, { x: -0.75 }),
        kf(0.5, SPRINT_A, { x: 0 }),
        kf(0.625, SPRINT_B, { x: 0.75 }),
        kf(0.75, SPRINT_A, { x: 1.5 }),
        kf(0.875, SPRINT_B, { x: 2.25 }),
        kf(1, SPRINT_A, { x: 3 })
      ]
    },
    athletics_start_high: {
      sport: "athletics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["torso", "knee"],
      subtitles: [
        "Pha 1 (Vào chỗ — Sẵn sàng): Đặt mũi chân thuận sát vạch xuất phát (không giẫm vạch), đổ thân 38° về trước, tay so le với chân.",
        "Pha 2 (Chạy!): Đạp mạnh hai chân xuất phát, đánh tay đối nghịch bùng nổ đưa chân sau bước mạnh lên trước.",
        "Pha 3 (Tăng tốc): Giữ độ đổ thân trong những bước đầu rồi chuyển dần sang tư thế chạy nâng cao đùi."
      ],
      frames: [
        { t: 0, x: 0.25, lean: 18, lhp: 28, lkn: 36, rhp: -18, rkn: 24, lsh: -24, lel: 82, rsh: 44, rel: 88, ball: null },
        { t: 0.28, x: 0.28, lean: 40, lhp: 46, lkn: 62, rhp: -26, rkn: 34, lsh: -42, lel: 84, rsh: 66, rel: 92 },
        { t: 0.42, x: 0.30, lean: 42, lhp: 48, lkn: 64, rhp: -26, rkn: 34, lsh: -44, rsh: 68 },
        { t: 0.56, x: 1.25, lean: 36, lhp: -14, lkn: 12, rhp: 82, rkn: 94, lsh: 88, lel: 86, rsh: -44, rel: 40 },
        { t: 0.72, x: 2.35, lean: 24, lhp: 84, lkn: 96, rhp: -14, rkn: 12, lsh: -44, rsh: 88 },
        { t: 0.88, x: 3.45, lean: 14, lhp: -14, lkn: 14, rhp: 86, rkn: 100, lsh: 82, rsh: -46 },
        { t: 1, x: 4.3, lean: 10, lhp: 86, lkn: 102, rhp: -16, rkn: 18, lsh: -46, rsh: 78 }
      ]
    },
    athletics_start: {
      sport: "athletics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["torso", "knee"],
      subtitles: [
        "Pha 1 (Vào chỗ — Sẵn sàng): 3 hiệu lệnh chuẩn — nâng hông cao hơn vai nhẹ, gối trước ~90°, gối sau ~120°, giữ tĩnh tuyệt đối.",
        "Pha 2 (Chạy!): Đạp bùng nổ cả hai bàn đạp, lao thân góc 45° và đánh tay đối nghịch cực đại.",
        "Pha 3: Duy trì độ nghiêng thân thấp trong những bước rời bàn đạp rồi nâng dần trục thân."
      ],
      frames: [
        { t: 0, x: 0, lean: 88, lsh: 88, rsh: 88, lel: 0, rel: 0, lab: 5, rab: 5, lhp: 60, lkn: 110, rhp: 10, rkn: 125 },
        { t: 0.22, lean: 100, lsh: 100, rsh: 100, lhp: 45, lkn: 90, rhp: 20, rkn: 105 },
        { t: 0.36, lean: 100, lsh: 100, rsh: 100, lhp: 45, lkn: 90, rhp: 20, rkn: 105 },
        { t: 0.50, x: 0.65, lean: 45, lhp: -8, lkn: 6, rhp: 85, rkn: 95, lsh: 95, lel: 85, rsh: -45, rel: 30 },
        { t: 0.66, x: 1.5, lean: 42, lhp: 85, lkn: 95, rhp: -10, rkn: 10, lsh: -45, lel: 30, rsh: 95, rel: 85 },
        { t: 0.84, x: 2.45, lean: 30, lhp: -10, lkn: 15, rhp: 80, rkn: 90, lsh: 85, lel: 85, rsh: -40, rel: 35 },
        { t: 1, x: 3.3, lean: 20, lhp: 75, lkn: 90, rhp: -10, rkn: 15, lsh: -40, lel: 35, rsh: 85, rel: 85 }
      ]
    },
    athletics_drive: {
      sport: "athletics",
      duration: 6.5,
      noImpact: true,
      noTrail: true,
      angles: ["torso", "hip"],
      subtitles: [
        "Pha 1: Duy trì góc thân ngả sâu 42° trong những bước đầu sau xuất phát, mắt nhìn xuống đường chạy cách 3–5m.",
        "Pha 2: Tăng dần độ dài bước chạy và nâng góc thân mượt mà từ 42° → 26° → 16° trong khoảng 15–20m đầu.",
        "Pha 3: Chuyển hoàn toàn sang tư thế chạy thẳng giữa quãng (ngả 8°) với tốc độ đạt đỉnh."
      ],
      frames: [
        { t: 0, x: 0.4, lean: 42, lhp: -12, lkn: 10, rhp: 82, rkn: 92, lsh: 88, lel: 84, rsh: -46, rel: 40, ball: null },
        { t: 0.20, x: 1.4, lean: 34, lhp: 84, lkn: 94, rhp: -14, rkn: 12, lsh: -46, rsh: 86 },
        { t: 0.40, x: 2.5, lean: 26, lhp: -16, lkn: 16, rhp: 86, rkn: 98, lsh: 82, rsh: -48 },
        { t: 0.60, x: 3.65, lean: 18, lhp: 88, lkn: 102, rhp: -18, rkn: 20, lsh: -48, rsh: 78 },
        { t: 0.80, x: 4.85, lean: 12, lhp: -20, lkn: 22, rhp: 88, rkn: 104, lsh: 76, rsh: -50 },
        { t: 1, x: 6.0, lean: 8, lhp: 88, lkn: 105, rhp: -22, rkn: 24, lsh: -50, rsh: 75 }
      ]
    },
    athletics_finish: {
      sport: "athletics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["torso", "hip"],
      subtitles: [
        "Pha 1: Duy trì tối đa tốc độ guồng chân nước rút khi áp sát dây đích (tuyệt đối không giảm tốc sớm).",
        "Pha 2: Ở bước cuối cách vạch đích ~1m, gập mạnh thân rướn ngực/vai về trước (44°) đồng thời đánh hai tay ra sau — KHÔNG nhảy!",
        "Pha 3: Chạy vượt qua vạch đích rồi giảm tốc dần đều để giữ thăng bằng an toàn."
      ],
      frames: [
        kf(0, SPRINT_A, { x: 6.8 }),
        kf(0.20, SPRINT_B, { x: 8.1 }),
        kf(0.40, SPRINT_A, { x: 9.4 }),
        kf(0.58, SPRINT_B, { x: 10.7 }),
        { t: 0.72, x: 11.85, lean: 44, twist: 14, lhp: 62, lkn: 74, rhp: -26, rkn: 34, lsh: -68, lel: 18, rsh: -68, rel: 18 },
        { t: 0.86, x: 12.65, lean: 24, twist: 0, lhp: -14, lkn: 24, rhp: 54, rkn: 66, lsh: 38, lel: 72, rsh: -28, rel: 72 },
        { t: 1, x: 13.3, lean: 12, lhp: 26, lkn: 34, rhp: -10, rkn: 22, lsh: -18, rsh: 28 }
      ]
    },
    athletics_relay_up: {
      sport: "athletics",
      duration: 6,
      impacts: [0.58],
      noTrail: true,
      props: "ath_relay_up",
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Người trao chạy tăng tốc bám sát vào khu vực trao gậy; người nhận duỗi tay ra sau, lòng bàn tay hướng sau/dưới.",
        "Pha 2: Hô tín hiệu 'Họp!', người trao vung gọn tay cầm tín gậy từ dưới lên đặt thẳng vào giữa ngón cái và ngón trỏ người nhận.",
        "Pha 3: Người nhận nắm chắc tín gậy bứt tốc chạy tiếp, người trao giữ đúng làn và giảm tốc từ từ."
      ],
      frames: [
        kf(0, SPRINT_A, { x: -1.4 }),
        kf(0.22, SPRINT_B, { x: -0.1 }),
        { t: 0.44, x: 1.05, lean: 16, lhp: 54, lkn: 68, rhp: -18, rkn: 32, lsh: -36, lel: 84, rsh: 18, rel: 36, wr: 20 },
        { t: 0.58, x: 1.72, lean: 22, lhp: -14, lkn: 24, rhp: 58, rkn: 70, lsh: -48, lel: 76, rsh: 88, rel: 10, wr: -18 },
        { t: 0.78, x: 2.25, lean: 14, lhp: 36, lkn: 46, rhp: -10, rkn: 22, lsh: 24, rsh: 38, rel: 48 },
        { t: 1, x: 2.65, lean: 8, lhp: 16, lkn: 22, rhp: 12, rkn: 18, lsh: 12, rsh: 12 }
      ]
    },
    athletics_relay_down: {
      sport: "athletics",
      duration: 6,
      impacts: [0.58],
      noTrail: true,
      props: "ath_relay_down",
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1: Người trao nâng tay cầm tín gậy cao ngang vai; người nhận duỗi thẳng tay ra sau, lòng bàn tay ngửa lên trên.",
        "Pha 2: Khi đúng cự ly, người trao gập tay từ trên xuống đặt mạnh gọn đầu tín gậy vào lòng bàn tay ngửa của người nhận.",
        "Pha 3: Tín gậy chuyển tay không làm giảm tốc độ, người trao giữ làn chạy an toàn tránh cản trở làn bên cạnh."
      ],
      frames: [
        kf(0, SPRINT_A, { x: -1.4 }),
        kf(0.22, SPRINT_B, { x: -0.1 }),
        { t: 0.44, x: 1.05, lean: 16, lhp: 54, lkn: 68, rhp: -18, rkn: 32, lsh: -36, lel: 84, rsh: 124, rel: 48, wr: -24 },
        { t: 0.58, x: 1.72, lean: 22, lhp: -14, lkn: 24, rhp: 58, rkn: 70, lsh: -48, lel: 76, rsh: 82, rel: 12, wr: 28 },
        { t: 0.78, x: 2.25, lean: 14, lhp: 36, lkn: 46, rhp: -10, rkn: 22, lsh: 24, rsh: 34, rel: 48 },
        { t: 1, x: 2.65, lean: 8, lhp: 16, lkn: 22, rhp: 12, rkn: 18, lsh: 12, rsh: 12 }
      ]
    },
    athletics_longjump: {
      sport: "athletics",
      duration: 6.5,
      impacts: [0.46, 0.80],
      noTrail: true,
      props: "ath_longjump",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1 (Chạy đà & Giậm nhảy): Tăng tốc đều tới ván giậm (không phạm vạch), hạ nhẹ bước cuối và đạp bật mạnh hai tay đánh vút lên.",
        "Pha 2 (Bay trên không): Kéo hai gối lên cao hướng ngực (kiểu ngồi), giữ thân hơi đổ trước tạo quỹ đạo bay xa.",
        "Pha 3 (Tiếp đất giảm chấn): Duỗi hai chân về trước chạm cát bằng hai gót, gập sâu gối và đổ thân về trước để không ngã ra sau."
      ],
      frames: [
        kf(0, SPRINT_A, { x: -2.0 }),
        kf(0.20, SPRINT_B, { x: -0.7 }),
        { t: 0.36, x: 0.25, lean: 8, lhp: 46, lkn: 62, rhp: -24, rkn: 48, lsh: -42, rsh: 48, lel: 84, rel: 84 },
        { t: 0.46, x: 0.55, jump: 0.14, lean: 4, lhp: -12, lkn: 8, rhp: 86, rkn: 94, lsh: 118, lel: 52, rsh: -36, rel: 44 },
        { t: 0.64, x: 1.95, jump: 0.72, lean: 24, lhp: 94, lkn: 102, rhp: 94, rkn: 102, lsh: 132, lel: 40, rsh: 132, rel: 40 },
        { t: 0.78, x: 3.15, jump: 0.12, lean: 38, lhp: 76, lkn: 36, rhp: 76, rkn: 36, lsh: -24, lel: 20, rsh: -24, rel: 20 },
        { t: 0.88, x: 3.45, jump: 0, lean: 44, lhp: 72, lkn: 92, rhp: 72, rkn: 92, lsh: 74, lel: 36, rsh: 74, rel: 36 },
        { t: 1, x: 3.65, jump: 0, lean: 14, lhp: 20, lkn: 28, rhp: 20, rkn: 28, lsh: 18, rsh: 18 }
      ]
    },
    athletics_combo: {
      sport: "athletics",
      duration: 9.5,
      noImpact: true,
      noTrail: true,
      angles: ["torso", "hip"],
      subtitles: [
        "Giai đoạn 1–2 (Xuất phát & Chạy lao): Xuất phát thấp đúng lệnh không phạm quy, giữ thân ngả 42° rồi nâng dần trong làn chạy riêng.",
        "Giai đoạn 3 (Chạy giữa quãng): Nâng cao đùi song song mặt đất, đạp sau mạnh và đánh tay 90° dọc thân.",
        "Giai đoạn 4 (Về đích & Hồi tĩnh): Rướn ngực qua dây đích ở 12m (không nhảy), sau đó giảm tốc dần đi bộ hồi tĩnh."
      ],
      frames: [
        { t: 0, x: 0, lean: 98, lsh: 98, rsh: 98, lel: 0, rel: 0, lhp: 45, lkn: 90, rhp: 20, rkn: 105 },
        { t: 0.14, x: 0.65, lean: 44, lhp: -10, lkn: 8, rhp: 84, rkn: 94, lsh: 92, lel: 84, rsh: -46, rel: 34 },
        { t: 0.30, x: 2.6, lean: 24, lhp: 86, lkn: 98, rhp: -16, rkn: 16, lsh: -46, rsh: 82 },
        kf(0.46, SPRINT_B, { x: 5.2 }),
        kf(0.62, SPRINT_A, { x: 8.2 }),
        kf(0.76, SPRINT_B, { x: 10.6 }),
        { t: 0.86, x: 11.9, lean: 44, twist: 14, lhp: 62, lkn: 74, rhp: -24, rkn: 32, lsh: -66, lel: 18, rsh: -66, rel: 18 },
        { t: 1, x: 13.0, lean: 12, twist: 0, lhp: 24, lkn: 32, rhp: -8, rkn: 20, lsh: 22, lel: 64, rsh: -16, rel: 64 }
      ]
    },
    shuttlecock_stance: {
      sport: "shuttlecock",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Cầm cầu nhẹ bằng đầu ngón trỏ và ngón giữa ngang thắt lưng (đế cầu hướng xuống), mắt quan sát đối diện.",
        "Pha 2: Hạ nhẹ trọng tâm, gối chùng đàn hồi và bước di chuyển ngang – tiến – lùi linh hoạt đón điểm rơi.",
        "Pha 3: Thu về tư thế trung tâm cân bằng, hai tay thả lỏng tự nhiên giữ thăng bằng."
      ],
      frames: [
        { t: 0, x: -0.4, z: 0, lean: 10, lhp: 16, lkn: 24, rhp: 16, rkn: 24, lsh: 44, lel: 58, rsh: 24, rel: 36, lab: 14, rab: 18, ball: "lh" },
        { t: 0.25, x: -0.4, z: 1.0, lean: 12, lhab: 22, rhab: 22, lhp: 24, lkn: 34, rhp: 24, rkn: 34 },
        { t: 0.50, x: 0.35, z: 0, lean: 14, lhab: 14, rhab: 14, rhp: 34, rkn: 44, lhp: 10, lkn: 20 },
        { t: 0.75, x: -0.4, z: -1.0, lean: 12, lhab: 22, rhab: 22, lhp: 24, lkn: 34, rhp: 24, rkn: 34 },
        { t: 1, x: -0.4, z: 0, lean: 10, lhab: 14, rhab: 14, lhp: 16, lkn: 24, rhp: 16, rkn: 24 }
      ]
    },
    shuttlecock_thigh: {
      sport: "shuttlecock",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["hip", "knee"],
      subtitles: [
        "Pha 1: Đứng vững trên chân trụ, thả cầu rơi thẳng trước đùi phải ở tầm ngang thắt lưng.",
        "Pha 2: Nâng đùi phải vuông góc 90° song song mặt sân, chạm vào mặt phẳng giữa đùi cho cầu nảy thẳng đứng lên.",
        "Pha 3: Đổi luân phiên sang nâng đùi trái 90°, hai tay dang nhẹ giữ thăng bằng thân trên thẳng."
      ],
      frames: [
        { t: 0, x: 0, lean: 4, lhp: 12, lkn: 18, rhp: 10, rkn: 16, lsh: 48, lel: 52, lab: 18, rab: 28, ball: "lh" },
        { t: 0.20, lsh: 28, lel: 24, lab: 34, rab: 34, ball: [0.30, 1.05, 0.12] },
        { t: 0.34, rhp: 86, rkn: 88, lhp: 14, lkn: 22, ball: "rt" },
        { t: 0.50, rhp: 12, rkn: 18, lhp: 12, lkn: 18, ball: [0.30, 1.75, 0.0] },
        { t: 0.68, lhp: 86, lkn: 88, rhp: 14, rkn: 22, ball: "lt" },
        { t: 0.84, lhp: 12, lkn: 18, rhp: 12, rkn: 18, ball: [0.30, 1.70, 0.08] },
        { t: 1, rhp: 84, rkn: 86, lhp: 14, lkn: 22, ball: "rt" }
      ]
    },
    shuttlecock_juggle: {
      sport: "shuttlecock",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Chân trụ hơi khuỵu 20°, thả cầu rơi thẳng đứng cách thân ~30cm.",
        "Pha 2: Co gối nâng đùi, duỗi phẳng mu chính diện (hoặc mu trong) tiếp xúc vuông góc đế cầu cho cầu nảy thẳng.",
        "Pha 3: Hạ chân tâng về mặt sân giữ trụ cân bằng, duy trì nhịp tâng đều đặn."
      ],
      frames: [
        { t: 0, lsh: 50, lel: 45, lhp: 12, lkn: 20, ball: "lh" },
        { t: 0.22, lsh: 30, lel: 20, lab: 32, rab: 32, ball: [0.38, 0.92, 0.14] },
        { t: 0.36, rhp: 58, rkn: 72, rhab: 18, rap: 18, ball: "rf" },
        { t: 0.52, rhp: 14, rkn: 18, rhab: 4, rap: 0, ball: [0.38, 1.65, 0.14] },
        { t: 0.68, rhp: 58, rkn: 72, rhab: 18, rap: 18, ball: "rf" },
        { t: 0.84, rhp: 12, rkn: 16, rhab: 4, rap: 0, ball: [0.38, 1.62, 0.14] },
        { t: 1, rhp: 56, rkn: 70, rhab: 16, rap: 18, ball: "rf" }
      ]
    },
    shuttlecock_combo_juggle: {
      sport: "shuttlecock",
      duration: 7,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Khi cầu rơi cao ngang hông, nâng đùi phải 90° tâng nhịp đầu kiểm soát độ cao.",
        "Pha 2: Khi cầu rơi thấp hơn, chuyển nhịp duỗi mu bàn chân phải tâng gọn cầu lên lại.",
        "Pha 3: Đổi sang đùi trái và mu bàn chân trái luân phiên hai chân để làm chủ mọi độ cao rơi của cầu."
      ],
      frames: [
        { t: 0, lsh: 48, lel: 48, lab: 26, rab: 30, ball: "lh" },
        { t: 0.18, lsh: 28, lel: 24, lab: 34, rab: 34, rhp: 86, rkn: 88, ball: "rt" },
        { t: 0.32, rhp: 14, rkn: 18, ball: [0.36, 1.48, 0.12] },
        { t: 0.46, rhp: 56, rkn: 72, rhab: 16, rap: 18, ball: "rf" },
        { t: 0.60, rhp: 12, rkn: 16, rhab: 4, rap: 0, ball: [0.32, 1.72, -0.06] },
        { t: 0.74, lhp: 86, lkn: 88, ball: "lt" },
        { t: 0.88, lhp: 12, lkn: 16, ball: [0.36, 1.38, -0.12] },
        { t: 1, lhp: 56, lkn: 72, lhab: 16, ball: "lf" }
      ]
    },
    shuttlecock_trap: {
      sport: "shuttlecock",
      duration: 6,
      impacts: [0.46],
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Đứng vững trên chân trụ trái hơi chùng, nâng đùi phải ngang 88° đón quả cầu rơi cao từ sân đối phương.",
        "Pha 2: Ngay khi đế cầu chạm đùi, thu hạ nhẹ đùi xuống theo chiều rơi để giảm tối đa lực nảy bước một.",
        "Pha 3: Cầu nảy nhẹ ngay tầm trước chân, sẵn sàng chuyển sang bước chuyền hoặc đá tấn công."
      ],
      frames: [
        { t: 0, x: -0.3, lean: 6, lhp: 14, lkn: 22, rhp: 12, rkn: 18, lab: 26, rab: 26, ball: [4.2, 1.85, 0.1] },
        { t: 0.30, lhp: 18, lkn: 28, rhp: 86, rkn: 88, lab: 40, rab: 40, ball: [1.15, 2.05, 0.1], arc: 0.85 },
        { t: 0.46, lhp: 18, lkn: 28, rhp: 88, rkn: 88, ball: "rt", arc: 0.18 },
        { t: 0.66, lhp: 20, lkn: 30, rhp: 36, rkn: 52, lab: 30, rab: 30, ball: [0.16, 1.25, 0.12] },
        { t: 0.86, lhp: 14, lkn: 20, rhp: 54, rkn: 68, rhab: 14, ball: "rf" },
        { t: 1, lhp: 14, lkn: 20, rhp: 14, rkn: 20, rhab: 4, ball: [0.28, 1.38, 0.12] }
      ]
    },
    shuttlecock_pass: {
      sport: "shuttlecock",
      duration: 6,
      impacts: [0.46],
      props: "sc_teammate",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Đứng đối diện đồng đội, thả cầu thẳng trước mũi chân phải và chùng nhẹ gối chân trụ trái.",
        "Pha 2: Điều tiết lực chân đá mu bàn chân hướng cầu bay chếch vòng cung ngang tầm ngực – vai tới bạn.",
        "Pha 3: Hạ chân giữ thăng bằng, quan sát cầu rơi gọn vào tầm đỡ của đồng đội áo xanh."
      ],
      frames: [
        { t: 0, x: -0.4, lhp: 14, lkn: 22, rhp: 10, rkn: 16, lsh: 48, lel: 46, lab: 20, rab: 28, ball: "lh" },
        { t: 0.28, lsh: 26, lel: 20, lab: 36, rab: 36, rhp: -12, rkn: 36, ball: [0.02, 0.72, 0.14] },
        { t: 0.46, lean: -4, rhp: 58, rkn: 24, rap: 26, ball: "rf" },
        { t: 0.74, lean: 4, rhp: 42, rkn: 20, rap: 10, ball: [1.9, 1.95, 0.08], arc: 0.65 },
        { t: 1, lean: 4, rhp: 14, rkn: 20, rap: 0, lab: 18, rab: 18, ball: [3.65, 1.15, 0.05], arc: 0.5 }
      ]
    },
    shuttlecock_serve_front: {
      sport: "shuttlecock",
      duration: 6,
      impacts: [0.48],
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Đứng chính diện hướng lưới sau biên ngang, cầm cầu bằng tay trái đưa thẳng phía trước thân.",
        "Pha 2: Thả cầu rơi thẳng, vung chân phải từ sau ra trước chạm đế cầu bằng mu bàn chân cách mặt sân ~25cm.",
        "Pha 3: Đẩy cầu bay vòng cung cao qua lưới 1.60m sang sân đối phương, thu chân tiến vào sân."
      ],
      frames: [
        { t: 0, x: -1.4, lean: 8, lhp: 18, lkn: 22, rhp: -18, rkn: 28, lsh: 52, lel: 42, lab: 16, rab: 28, ball: "lh" },
        { t: 0.30, lsh: 30, lel: 20, lab: 38, rab: 38, rhp: -36, rkn: 52, ball: [-0.95, 0.56, 0.14] },
        { t: 0.48, lean: -4, rhp: 62, rkn: 16, rap: 34, ball: "rf" },
        { t: 0.74, lean: 2, rhp: 76, rkn: 12, ball: [1.6, 2.55, 0.08], arc: 0.7 },
        { t: 1, x: -1.0, lean: 8, rhp: 16, rkn: 22, lhp: 16, lkn: 22, rap: 0, ball: [4.8, 0.06, 0.06], arc: 1.05 }
      ]
    },
    shuttlecock_serve_side: {
      sport: "shuttlecock",
      duration: 6,
      impacts: [0.48],
      angles: ["hip", "torso"],
      subtitles: [
        "Pha 1: Đứng nghiêng mình góc ~42° so với biên ngang, chân trái trụ trước, tay trái cầm cầu ngang hông.",
        "Pha 2: Thả cầu rơi tự do, xoay mạnh hông và vung chân phải ngang chéo đá bổng đế cầu bằng mu trong.",
        "Pha 3: Cầu bay cao sâu qua lưới 1.60m, xoay thân đối diện lưới hồi vị phòng thủ."
      ],
      frames: [
        { t: 0, x: -1.4, yaw: 42, lean: 8, twist: -18, lhp: 18, lkn: 24, rhp: -18, rkn: 30, lsh: 52, lel: 44, lab: 18, rab: 28, ball: "lh" },
        { t: 0.30, yaw: 42, twist: -28, lsh: 28, lel: 22, lab: 40, rab: 38, rhp: -38, rkn: 56, ray: 32, rap: 28, ball: [-1.02, 0.54, -0.22] },
        { t: 0.48, yaw: 20, twist: 14, lean: -6, rhp: 68, rkn: 14, ray: 24, rap: 32, ball: "rf" },
        { t: 0.74, yaw: 6, twist: 22, lean: 2, rhp: 78, rkn: 12, ball: [1.6, 2.75, 0.06], arc: 0.75 },
        { t: 1, x: -1.0, yaw: 0, twist: 0, lean: 8, rhp: 16, rkn: 22, lhp: 16, lkn: 22, ray: 0, rap: 0, ball: [5.0, 0.06, 0.06], arc: 1.1 }
      ]
    },
    shuttlecock_kick: {
      sport: "shuttlecock",
      duration: 6,
      impacts: [0.50],
      angles: ["hip", "torso"],
      subtitles: [
        "Pha 1: Chân trụ đặt vững, xoay nhẹ thân và gập chân đá ra sau tích lực khi cầu rơi ở tầm cao trên lưới.",
        "Pha 2: Vung mạnh chân phải quét mu dứt khoát từ trên cao xuống ép đế cầu cắm qua lưới 1.60m.",
        "Pha 3: Hạ chân đá xuống sân giữ thăng bằng và thu trọng tâm thấp sẵn sàng phòng thủ."
      ],
      frames: [
        { t: 0, x: 0.2, lean: -2, lhp: 16, lkn: 20, rhp: -26, rkn: 38, lab: 26, rab: 26, ball: [0.85, 2.8, 0.16] },
        { t: 0.34, x: 0.2, lean: -6, twist: -20, rhp: -46, rkn: 74, lab: 46, rab: 38, lsh: 34, ball: [0.76, 1.85, 0.16] },
        { t: 0.50, x: 0.2, lean: -20, twist: 18, rhp: 102, rkn: 6, rap: 36, lsh: 62, rsh: -20, ball: "rf" },
        { t: 0.70, x: 0.25, lean: -10, twist: 10, rhp: 74, rkn: 12, ball: [1.6, 1.72, 0.1], arc: 0.14 },
        { t: 1, x: 0.2, lean: 4, twist: 0, rhp: 10, rkn: 16, lhp: 10, lkn: 16, rap: 0, lsh: 18, rsh: 16, lab: 14, rab: 14, ball: [4.1, 0.06, 0.08], arc: 0.25 }
      ]
    },
    shuttlecock_combo: {
      sport: "shuttlecock",
      duration: 9,
      impacts: [0.28, 0.54, 0.78],
      props: "sc_combo",
      angles: ["hip", "knee"],
      subtitles: [
        "Pha 1 (Đỡ bước một): Hạ đùi hãm cầu gọn bước một (tuyệt đối không để cầu chạm tay/cánh tay phạm luật).",
        "Pha 2 (Chuyền đồng đội): Đá mu chuyền cầu chếch cho đồng đội áo xanh đẩy bổng sát mép lưới.",
        "Pha 3 (Tấn công qua lưới): Vung chân móc mu đưa cầu sang sân đối phương không chạm lưới, đấu đơn/đôi chạm 21 điểm."
      ],
      frames: [
        { t: 0, x: -1.1, z: 0.5, lean: 6, lhp: 14, lkn: 22, rhp: 14, rkn: 22, lab: 26, rab: 26, ball: [4.2, 2.2, 0.5] },
        { t: 0.28, x: -1.1, z: 0.5, rhp: 86, rkn: 88, lab: 40, rab: 40, ball: "rt", arc: 0.8 },
        { t: 0.42, x: -1.0, z: 0.4, yaw: 24, rhp: 18, rkn: 24, ball: [-0.62, 0.92, 0.32] },
        { t: 0.54, x: -0.9, z: 0.35, yaw: 32, rhp: 58, rkn: 24, rap: 26, ball: "rf" },
        { t: 0.68, x: 0.15, z: 0.15, yaw: 0, lean: -4, rhp: -38, rkn: 68, lab: 44, rab: 38, ball: [0.1, 1.35, -1.65], arc: 0.85 },
        { t: 0.78, x: 0.25, z: 0.1, lean: -18, twist: 16, rhp: 100, rkn: 8, rap: 34, ball: "rf", arc: 0.55 },
        { t: 0.92, x: 0.25, z: 0.1, lean: -4, rhp: 52, rkn: 16, ball: [2.2, 1.78, 0.08], arc: 0.2 },
        { t: 1, x: 0.2, z: 0.1, lean: 6, twist: 0, rhp: 12, rkn: 18, rap: 0, ball: [4.5, 0.06, 0.06], arc: 0.3 }
      ]
    },
    aerobics_march: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "elbow"],
      subtitles: [
        "Nhịp 1–4: Giữ lưng thẳng đứng, siết nhẹ cơ lõi và dậm bước diễu hành (March) đều đặn đúng khuôn 8 nhịp 4/4.",
        "Nhịp 5–6: Đánh hai tay đối nghịch gập 90° gọn gàng, tiếp đất nhẹ nhàng từ mũi chân xuống gót.",
        "Nhịp 7–8: Giữ vai thả lỏng, hít vào 2 nhịp – thở ra 2 nhịp duy trì năng lượng tươi mới."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 2, lhp: 0, lkn: 8, rhp: 0, rkn: 8, lsh: 0, lel: 90, rsh: 0, rel: 90, ball: null },
        { t: 0.125, rhp: 38, rkn: 52, lhp: 0, lkn: 6, lsh: 36, rsh: -24 },
        { t: 0.25, rhp: 0, rkn: 8, lhp: 0, lkn: 8, lsh: 0, rsh: 0 },
        { t: 0.375, lhp: 38, lkn: 52, rhp: 0, rkn: 6, rsh: 36, lsh: -24 },
        { t: 0.50, lhp: 0, lkn: 8, rhp: 0, rkn: 8, lsh: 0, rsh: 0 },
        { t: 0.625, rhp: 38, rkn: 52, lhp: 0, lkn: 6, lsh: 36, rsh: -24 },
        { t: 0.75, rhp: 0, rkn: 8, lhp: 0, lkn: 8, lsh: 0, rsh: 0 },
        { t: 0.875, lhp: 38, lkn: 52, rhp: 0, rkn: 6, rsh: 36, lsh: -24 },
        { t: 1, x: 0.2, lhp: 0, lkn: 8, rhp: 0, rkn: 8, lsh: 0, rsh: 0 }
      ]
    },
    aerobics_jog: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "elbow"],
      subtitles: [
        "Nhịp 1–4: Chạy bộ tại chỗ (Jog) nâng gót chân nhịp nhàng về phía sau theo phách nhạc 4/4.",
        "Nhịp 5–6: Tiếp đất êm bằng mũi chân rồi hạ gót, gối đàn hồi nhẹ để bảo vệ khớp gối và cổ chân.",
        "Nhịp 7–8: Đánh tay gọn gập 95° ngang hông, thân trên hơi ngả nhẹ 6° đầy năng động."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 6, jump: 0, rhp: -10, rkn: 72, lhp: 10, lkn: 16, lsh: 40, lel: 95, rsh: -30, rel: 95, ball: null },
        { t: 0.125, jump: 0.10, rhp: 6, rkn: 28, lhp: 6, lkn: 28, lsh: 0, rsh: 0 },
        { t: 0.25, jump: 0, lhp: -10, lkn: 72, rhp: 10, lkn: 16, rsh: 40, lsh: -30 },
        { t: 0.375, jump: 0.10, rhp: 6, rkn: 28, lhp: 6, lkn: 28, lsh: 0, rsh: 0 },
        { t: 0.50, jump: 0, rhp: -10, rkn: 72, lhp: 10, lkn: 16, lsh: 40, rsh: -30 },
        { t: 0.625, jump: 0.10, rhp: 6, rkn: 28, lhp: 6, lkn: 28, lsh: 0, rsh: 0 },
        { t: 0.75, jump: 0, lhp: -10, lkn: 72, rhp: 10, lkn: 16, rsh: 40, lsh: -30 },
        { t: 0.875, jump: 0.10, rhp: 6, rkn: 28, lhp: 6, lkn: 28, lsh: 0, rsh: 0 },
        { t: 1, x: 0.2, jump: 0, rhp: -10, rkn: 72, lhp: 10, lkn: 16, lsh: 40, rsh: -30 }
      ]
    },
    aerobics_knee_lift: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["hip", "knee"],
      subtitles: [
        "Nhịp 1–2: Bước trụ chân trái, nâng gối phải vuông góc 90° ngang hông, kéo gọn hai tay xuống ngang vai.",
        "Nhịp 3–4: Hạ chân phải chạm sàn êm, giữ cột sống thẳng đứng tuyệt đối không gù lưng hay ngả sau.",
        "Nhịp 5–8: Đổi sang nâng gối trái 90° luân phiên theo nhịp 4/4 kết hợp siết cơ bụng."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 2, lhp: 0, lkn: 10, rhp: 0, rkn: 10, lsh: 138, lel: 20, rsh: 138, rel: 20, lab: 24, rab: 24, ball: null },
        { t: 0.20, rhp: 90, rkn: 94, lhp: 0, lkn: 12, lsh: 46, lel: 92, rsh: 46, rel: 92, lab: 14, rab: 14 },
        { t: 0.40, rhp: 0, rkn: 10, lhp: 0, lkn: 10, lsh: 138, lel: 20, rsh: 138, rel: 20, lab: 24, rab: 24 },
        { t: 0.60, lhp: 90, lkn: 94, rhp: 0, rkn: 12, lsh: 46, lel: 92, rsh: 46, rel: 92, lab: 14, rab: 14 },
        { t: 0.80, lhp: 0, lkn: 10, rhp: 0, rkn: 10, lsh: 138, lel: 20, rsh: 138, rel: 20, lab: 24, rab: 24 },
        { t: 1, x: 0.2, rhp: 90, rkn: 94, lhp: 0, lkn: 12, lsh: 46, lel: 92, rsh: 46, rel: 92 }
      ]
    },
    aerobics_kick: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["hip", "torso"],
      subtitles: [
        "Nhịp 1–2: Chân trụ chùng nhẹ 12°, đá thẳng chân phải có kiểm soát ra phía trước (cao ngang thắt lưng).",
        "Nhịp 3–4: Siết cơ bụng giữ thân trên thẳng đứng — tuyệt đối không ngả lưng ra sau để cố đá cao.",
        "Nhịp 5–8: Thu chân phải đặt êm xuống sàn và đổi sang đá thẳng chân trái kết hợp đánh tay đối nghịch."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 2, lhp: 0, lkn: 12, rhp: 0, rkn: 12, lsh: 20, lel: 68, rsh: 20, rel: 68, ball: null },
        { t: 0.22, rhp: 82, rkn: 8, rap: 34, lhp: 4, lkn: 14, lsh: 78, lel: 18, rsh: -24, rel: 40 },
        { t: 0.44, rhp: 0, rkn: 12, rap: 0, lhp: 0, lkn: 12, lsh: 20, lel: 68, rsh: 20, rel: 68 },
        { t: 0.68, lhp: 82, lkn: 8, rhp: 4, rkn: 14, rsh: 78, rel: 18, lsh: -24, lel: 40 },
        { t: 0.90, lhp: 0, lkn: 12, rhp: 0, rkn: 12, lsh: 20, lel: 68, rsh: 20, rel: 68 },
        { t: 1, x: 0.2, lhp: 0, lkn: 12, rhp: 0, rkn: 12, lsh: 20, rsh: 20 }
      ]
    },
    aerobics_skip: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "elbow"],
      subtitles: [
        "Nhịp 1–4: Thực hiện bước nhảy bật chân sáo (Skip) kết hợp gót chạm mông nhịp gọn, đàn hồi khớp gối.",
        "Nhịp 5–6: Bật nhẹ trên nửa bàn chân trước, phối hợp gập kéo tay (bicep curl) sắc nét theo phách.",
        "Nhịp 7–8: Tiếp đất mềm không gây tiếng động mạnh, giữ nụ cười và trục lưng thẳng."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 4, jump: 0, lhp: 0, lkn: 14, rhp: 0, rkn: 14, lsh: 10, lel: 20, rsh: 10, rel: 20, ball: null },
        { t: 0.16, jump: 0.18, rhp: 58, rkn: 72, lhp: -6, lkn: 8, lsh: 82, lel: 68, rsh: -26, rel: 68 },
        { t: 0.32, jump: 0, rhp: -14, rkn: 98, lhp: 6, lkn: 16, lsh: 20, lel: 98, rsh: 20, rel: 98 },
        { t: 0.48, jump: 0.18, lhp: 58, lkn: 72, rhp: -6, rkn: 8, rsh: 82, rel: 68, lsh: -26, lel: 68 },
        { t: 0.64, jump: 0, lhp: -14, lkn: 98, rhp: 6, rkn: 16, lsh: 20, lel: 98, rsh: 20, rel: 98 },
        { t: 0.80, jump: 0.18, rhp: 58, rkn: 72, lhp: -6, lkn: 8, lsh: 82, lel: 68, rsh: -26, rel: 68 },
        { t: 1, x: 0.2, jump: 0, lhp: 0, lkn: 14, rhp: 0, rkn: 14, lsh: 10, lel: 20, rsh: 10, rel: 20 }
      ]
    },
    aerobics_jump: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["elbow", "knee"],
      subtitles: [
        "Chuẩn bị: Khép hai chân, gối đàn hồi nhẹ, siết cơ lõi giữ thẳng cột sống trước nhịp bật Jumping Jack.",
        "Bật tách: Bật tách chân đồng đều sang hai bên, vươn hai tay vòng cung trên đầu (có thể chọn biến thể bước chạm không bật).",
        "Bật khép: Khép chân thu tay sát thân, tiếp đất êm bằng nửa bàn chân trước bảo vệ khớp gối."
      ],
      frames: [
        kf(0, JACK_N),
        kf(0.125, JACK_AIR),
        kf(0.25, JACK_WIDE),
        kf(0.375, JACK_MID),
        kf(0.5, JACK_N, { lkn: 20, rkn: 20 }),
        kf(0.625, JACK_AIR),
        kf(0.75, JACK_WIDE),
        kf(0.875, JACK_MID),
        kf(1, JACK_N)
      ]
    },
    aerobics_lunge: {
      sport: "aerobics",
      duration: 6,
      noImpact: true,
      noTrail: true,
      angles: ["knee", "hip"],
      subtitles: [
        "Nhịp 1–2: Bước tách dọc chân phải về trước, khuỵu gối trọng tâm đều ở giữa, đầu gối trước KHÔNG vượt xa mũi chân.",
        "Nhịp 3–4: Đạp gót chân trước thu về tư thế chụm đứng thẳng, giữ lưng vuông góc mặt sàn.",
        "Nhịp 5–8: Đổi sang bước tách dọc chân trái tương tự, kết hợp dang tay ngang giữ thăng bằng."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 2, lhp: 0, lkn: 10, rhp: 0, rkn: 10, lsh: 10, lel: 78, rsh: 10, rel: 78, lab: 14, rab: 14, ball: null },
        { t: 0.22, x: 0.2, lean: 4, rhp: 58, rkn: 68, lhp: -26, lkn: 68, lab: 82, rab: 82, lel: 8, rel: 8 },
        { t: 0.44, x: 0.2, lean: 2, lhp: 0, lkn: 10, rhp: 0, rkn: 10, lab: 14, rab: 14, lel: 78, rel: 78 },
        { t: 0.68, x: 0.2, lean: 4, lhp: 58, lkn: 68, rhp: -26, rkn: 68, lab: 82, rab: 82, lel: 8, rel: 8 },
        { t: 0.90, x: 0.2, lean: 2, lhp: 0, lkn: 10, rhp: 0, rkn: 10, lab: 14, rab: 14, lel: 78, rel: 78 },
        { t: 1, x: 0.2, lean: 2, lhp: 0, lkn: 10, rhp: 0, rkn: 10 }
      ]
    },
    aerobics_arms: {
      sport: "aerobics",
      duration: 6.5,
      noImpact: true,
      noTrail: true,
      angles: ["elbow", "torso"],
      subtitles: [
        "Pha 1 (Chữ V & Chữ L): Vươn hai tay chữ V đối xứng trên cao, sau đó chuyển chữ L bất đối xứng (1 tay thẳng lên, 1 tay dang ngang).",
        "Pha 2 (Tay ngang T): Mở căng hai tay dang ngang song song mặt sàn, giữ vai hạ thấp không nhún vai.",
        "Pha 3 (Đẩy vai): Co khuỷu 90° ngang vai rồi đẩy thẳng hai tay lên trên trần dứt khoát theo phách."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 2, lhp: 4, lkn: 12, rhp: 4, rkn: 12, lsh: 152, lel: 6, lab: 40, rsh: 152, rel: 6, rab: 40, ball: null },
        { t: 0.25, lsh: 170, lel: 4, lab: 8, rsh: 12, rel: 4, rab: 88, lhp: 16, lkn: 26 },
        { t: 0.50, lsh: 12, lel: 4, lab: 88, rsh: 12, rel: 4, rab: 88, lhp: 4, rhp: 16, rkn: 26 },
        { t: 0.72, lsh: 88, lel: 90, lab: 72, rsh: 88, rel: 90, rab: 72, rhp: 4, rkn: 12 },
        { t: 0.88, lsh: 168, lel: 4, lab: 18, rsh: 168, rel: 4, rab: 18 },
        { t: 1, x: 0.2, lsh: 152, lel: 6, lab: 40, rsh: 152, rel: 6, rab: 40 }
      ]
    },
    aerobics_vstep: {
      sport: "aerobics",
      duration: 6.5,
      noImpact: true,
      noTrail: true,
      props: "ae_formation",
      angles: ["elbow", "knee"],
      subtitles: [
        "Khuôn 1 (V-Step): Bước phải – trái chếch ra trước tạo chữ V, vươn tay chữ V rực rỡ phối hợp cùng đội hình chữ V.",
        "Khuôn 2 (Chuyển đội hình): Thu chân về tâm rồi bước tiến – ngang chuyển nhịp đổi đội hình (hàng ngang / hình thoi).",
        "Khuôn 3 (Liên kết): Giữ khoảng cách đồng đều với đồng đội áo xanh, chuyển mượt sang tổ hợp 4×8 & 8×8."
      ],
      frames: [
        kf(0, VSTEP_N, { x: 0.2, z: 0 }),
        kf(0.14, null, { x: 0.2, z: 0, rhp: 18, rhab: 22, rkn: 6, rsh: 155, rel: 5, rab: 40 }),
        kf(0.28, null, { x: 0.2, z: 0, lhp: 18, lhab: 22, lsh: 155, lel: 5, lab: 40 }),
        kf(0.42, null, { x: 0.2, z: 0, rhp: 0, rhab: 3, rsh: 0, rel: 95, rab: 12 }),
        kf(0.56, null, { x: 0.2, z: 0, lhp: 0, lhab: 3, lsh: 0, lel: 95, lab: 12 }),
        kf(0.72, null, { x: -0.75, z: 0, rhp: 24, rkn: 34, lsh: 12, lab: 86, lel: 6, rsh: 12, rab: 86, rel: 6 }),
        kf(0.86, null, { x: 0.85, z: 0, lhp: 24, lkn: 34, lsh: 158, lab: 36, rsh: 158, rab: 36 }),
        kf(1, VSTEP_N, { x: 0.2, z: 0 })
      ]
    },
    aerobics_routine: {
      sport: "aerobics",
      duration: 9.5,
      noImpact: true,
      noTrail: true,
      props: "ae_formation",
      angles: ["knee", "elbow"],
      subtitles: [
        "Phần 1 (Khởi động): Dậm bước March và bước chữ V làm nóng khớp theo nhạc nền 4/4.",
        "Phần 2 (Tổ hợp chính): Kết nối liên hoàn Knee Lift → Kick → Jumping Jack sắc nét cùng đội hình chữ V.",
        "Phần 3 (Hồi tĩnh): Hạ nhịp bước chậm, vươn hai tay hít sâu – thở ra thả lỏng toàn thân kết thúc bài biểu diễn."
      ],
      frames: [
        { t: 0, x: 0.2, lean: 2, rhp: 36, rkn: 48, lsh: 36, lel: 90, rsh: -24, rel: 90, ball: null },
        { t: 0.14, x: 0.2, rhp: 0, lhp: 36, lkn: 48, rsh: 36, lsh: -24 },
        { t: 0.28, x: 0.2, rhp: 18, rhab: 22, lhp: 18, lhab: 22, lsh: 155, lab: 40, lel: 6, rsh: 155, rab: 40, rel: 6 },
        { t: 0.42, x: 0.2, rhp: 90, rkn: 94, lhp: 0, lkn: 12, rhab: 4, lhab: 4, lsh: 48, lel: 90, rsh: 48, rel: 90 },
        { t: 0.56, x: 0.2, lhp: 82, lkn: 8, rhp: 4, rkn: 14, rsh: 78, rel: 16, lsh: -24, lel: 36 },
        kf(0.70, JACK_WIDE, { x: 0.2 }),
        kf(0.80, JACK_N, { x: 0.2 }),
        { t: 0.90, x: 0.2, lean: 0, lhp: 4, lkn: 10, rhp: 4, rkn: 10, lsh: 162, lab: 26, lel: 12, rsh: 162, rab: 26, rel: 12 },
        { t: 1, x: 0.2, lean: 2, lsh: 10, lab: 14, lel: 20, rsh: 10, rab: 14, rel: 20 }
      ]
    }
  };

  function prepareMotion(m) {
    let prev = Object.assign({}, BASE_POSE);
    let prevBall = null;
    m.frames = m.frames.map(function (f) {
      const out = { t: f.t, arc: f.arc || 0 };
      POSE_KEYS.forEach(function (k) {
        out[k] = typeof f[k] === "number" ? f[k] : prev[k];
      });
      out.ball = f.ball !== undefined ? f.ball : prevBall;
      prev = out;
      prevBall = out.ball;
      return out;
    });
  }

  Object.keys(MOTIONS).forEach(function (k) {
    prepareMotion(MOTIONS[k]);
  });

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function sampleMotion(m, t) {
    const fr = m.frames;
    let i = 0;
    while (i < fr.length - 2 && t >= fr[i + 1].t) i++;
    const a = fr[i];
    const b = fr[i + 1];
    const u = clamp((t - a.t) / Math.max(0.0001, b.t - a.t), 0, 1);
    const s = u * u * (3 - 2 * u);
    const pose = {};
    POSE_KEYS.forEach(function (k) {
      pose[k] = a[k] + (b[k] - a[k]) * s;
    });
    return { pose: pose, a: a, b: b, u: u };
  }

  function readTheme(el) {
    const cs = window.getComputedStyle(el);
    const pick = function (name, fb) {
      const v = (cs.getPropertyValue(name) || "").trim();
      return v || fb;
    };
    return {
      skyTop: pick("--world-sky-top", "#0f172a"),
      skyBottom: pick("--world-sky-bottom", "#1e3a5f"),
      floor: pick("--world-floor", "#047857"),
      line: pick("--world-line", "#ffffff"),
      accent: pick("--world-accent", "#facc15"),
      jersey: pick("--world-jersey", "#ec4899"),
      spot: pick("--world-spot", "#fffbeb")
    };
  }

  function hexA(hex, a) {
    const c = new THREE.Color(hex);
    return "rgba(" + Math.round(c.r * 255) + "," + Math.round(c.g * 255) + "," + Math.round(c.b * 255) + "," + a + ")";
  }

  function mat(color, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.55, metalness: 0.05 }, extra || {}));
  }

  function addMesh(parent, geo, material, pos) {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = true;
    m.receiveShadow = true;
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    parent.add(m);
    return m;
  }

  function segmentGeo(len, rTop, rBot) {
    const g = new THREE.CylinderGeometry(rTop, rBot, len, 14);
    g.translate(0, -len / 2, 0);
    return g;
  }

  function marker(parent, x, y, z) {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }

  function clearGroup(group) {
    group.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const list = Array.isArray(o.material) ? o.material : [o.material];
        list.forEach(function (mt) {
          if (mt.map) mt.map.dispose();
          mt.dispose();
        });
      }
    });
    while (group.children.length) group.remove(group.children[0]);
  }

  function makeCourtTexture(type, th) {
    const W = 1536;
    const H = 896;
    const S = W / 24;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const g = cv.getContext("2d");
    const X = function (x) { return (x + 10) * S; };
    const Z = function (z) { return (z + 7) * S; };
    const rect = function (x1, z1, x2, z2) { g.strokeRect(X(x1), Z(z1), (x2 - x1) * S, (z2 - z1) * S); };
    const line = function (x1, z1, x2, z2) {
      g.beginPath();
      g.moveTo(X(x1), Z(z1));
      g.lineTo(X(x2), Z(z2));
      g.stroke();
    };

    g.fillStyle = th.floor;
    g.fillRect(0, 0, W, H);
    g.lineCap = "round";

    if (type === "badminton") {
      for (let i = 0; i < 24; i += 2) {
        g.fillStyle = "rgba(255,255,255,0.035)";
        g.fillRect(X(-10 + i), 0, S, H);
      }
      g.strokeStyle = th.line;
      g.lineWidth = 5;
      rect(-4.5, -3.05, 8.9, 3.05);
      line(-4.5, -2.59, 8.9, -2.59);
      line(-4.5, 2.59, 8.9, 2.59);
      line(0.22, -3.05, 0.22, 3.05);
      line(4.18, -3.05, 4.18, 3.05);
      line(-3.74, -3.05, -3.74, 3.05);
      line(8.14, -3.05, 8.14, 3.05);
      line(-4.5, 0, 0.22, 0);
      line(4.18, 0, 8.9, 0);
    } else if (type === "football") {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
        g.fillRect(X(-10 + i * 2), 0, 2 * S, H);
      }
      g.strokeStyle = th.line;
      g.lineWidth = 6;
      line(-10, -6, 6, -6);
      line(-10, 6, 6, 6);
      line(6, -6, 6, 6);
      rect(2, -3, 6, 3);
      rect(4.8, -1.8, 6, 1.8);
      line(-8, -6, -8, 6);
      g.beginPath();
      g.arc(X(-8), Z(0), 2.5 * S, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = th.line;
      g.beginPath();
      g.arc(X(3.2), Z(0), 7, 0, Math.PI * 2);
      g.fill();
    } else if (type === "basketball") {
      g.strokeStyle = "rgba(0,0,0,0.16)";
      g.lineWidth = 2;
      for (let z = -7; z < 7; z += 0.32) line(-10, z, 14, z);
      for (let r = 0; r < 44; r++) {
        const zz = -7 + r * 0.32;
        const off = (r * 1.7) % 3;
        for (let x = -10 + off; x < 14; x += 3) line(x, zz, x, zz + 0.32);
      }
      g.fillStyle = hexA(th.accent, 0.38);
      g.fillRect(X(0.6), Z(-2.45), 4.8 * S, 4.9 * S);
      g.strokeStyle = th.line;
      g.lineWidth = 6;
      line(5.4, -6.5, 5.4, 6.5);
      line(-10, -6.5, 5.4, -6.5);
      line(-10, 6.5, 5.4, 6.5);
      rect(0.6, -2.45, 5.4, 2.45);
      g.beginPath();
      g.arc(X(0.6), Z(0), 1.8 * S, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(X(4.2), Z(0), 5.6 * S, Math.PI * 0.5, Math.PI * 1.5);
      g.stroke();
      line(4.2, -5.6, 5.4, -5.6);
      line(4.2, 5.6, 5.4, 5.6);
      line(-8.6, -6.5, -8.6, 6.5);
      g.beginPath();
      g.arc(X(-8.6), Z(0), 1.8 * S, 0, Math.PI * 2);
      g.stroke();
    } else if (type === "volleyball") {
      g.fillStyle = th.accent;
      g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(120,53,15,0.12)";
      for (let i = 0; i < 2600; i++) g.fillRect(Math.random() * W, Math.random() * H, 3, 3);
      g.fillStyle = th.floor;
      g.fillRect(X(-8.1), Z(-4.5), 18 * S, 9 * S);
      g.strokeStyle = th.line;
      g.lineWidth = 7;
      rect(-8.1, -4.5, 9.9, 4.5);
      line(0.9, -4.5, 0.9, 4.5);
      g.lineWidth = 5;
      line(-2.1, -4.5, -2.1, 4.5);
      line(3.9, -4.5, 3.9, 4.5);
    } else if (type === "athletics") {
      for (let k = 0; k < 7; k++) {
        g.fillStyle = k % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)";
        g.fillRect(0, Z(-4.27 + k * 1.22), W, 1.22 * S);
      }
      g.strokeStyle = th.line;
      g.lineWidth = 5;
      for (let k = 0; k <= 7; k++) line(-10, -4.27 + k * 1.22, 14, -4.27 + k * 1.22);
      g.lineWidth = 9;
      line(0.55, -4.27, 0.55, 4.27);
      for (let k = 0; k < 14; k++) {
        g.fillStyle = k % 2 === 0 ? "#ffffff" : "#0f172a";
        g.fillRect(X(12), Z(-4.27) + k * (8.54 * S / 14), 0.35 * S, 8.54 * S / 14);
      }
      g.fillStyle = "#ffffff";
      g.font = "800 46px Lexend, sans-serif";
      for (let k = 0; k < 7; k++) g.fillText(String(k + 1), X(-1.6), Z(-4.27 + k * 1.22 + 0.61) + 16);
    } else if (type === "shuttlecock") {
      const sun = g.createRadialGradient(X(9), Z(-6), 10, X(9), Z(-6), 16 * S);
      sun.addColorStop(0, "rgba(254,240,138,0.35)");
      sun.addColorStop(1, "rgba(254,240,138,0)");
      g.fillStyle = sun;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = th.line;
      g.lineWidth = 6;
      rect(-4.3, -3.05, 7.5, 3.05);
      line(1.6, -3.05, 1.6, 3.05);
      line(-0.38, -3.05, -0.38, 3.05);
      line(3.58, -3.05, 3.58, 3.05);
    } else {
      const glow = g.createRadialGradient(X(0.5), Z(0), 10, X(0.5), Z(0), 10 * S);
      glow.addColorStop(0, hexA(th.accent, 0.75));
      glow.addColorStop(1, hexA(th.floor, 0));
      g.fillStyle = glow;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(255,255,255,0.2)";
      g.lineWidth = 4;
      for (let r = 1; r <= 7; r++) {
        g.beginPath();
        g.arc(X(0.5), Z(0), r * S, 0, Math.PI * 2);
        g.stroke();
      }
      g.strokeStyle = hexA(th.line, 0.55);
      g.lineWidth = 5;
      for (let k = -3; k <= 3; k++) {
        g.beginPath();
        for (let x = -10; x <= 14; x += 0.2) {
          const z = k * 1.8 + Math.sin(x * 0.9 + k) * 0.35;
          if (x === -10) g.moveTo(X(x), Z(z));
          else g.lineTo(X(x), Z(z));
        }
        g.stroke();
      }
    }
    return new THREE.CanvasTexture(cv);
  }

  function makeNetTexture() {
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    const g = cv.getContext("2d");
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 3;
    for (let i = 0; i <= 128; i += 16) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 128);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(128, i);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function buildAthlete() {
    const skin = mat("#f2c194");
    const jersey = mat("#ec4899");
    const shorts = mat("#1e293b");
    const shoe = mat("#f8fafc");
    const hair = mat("#111827", { roughness: 0.85 });
    const band = mat("#facc15");
    const sock = mat("#ffffff");
    const eye = mat("#0f172a");

    const root = new THREE.Group();
    const pelvis = new THREE.Group();
    pelvis.position.y = 0.95;
    root.add(pelvis);
    addMesh(pelvis, new THREE.BoxGeometry(0.2, 0.16, 0.34), shorts);

    const torso = new THREE.Group();
    torso.position.y = 0.06;
    pelvis.add(torso);
    const chestGeo = new THREE.CylinderGeometry(0.2, 0.15, 0.5, 18);
    chestGeo.translate(0, 0.25, 0);
    const chest = addMesh(torso, chestGeo, jersey);
    chest.scale.set(0.62, 1, 1);
    addMesh(torso, new THREE.BoxGeometry(0.012, 0.18, 0.07), band, [0.115, 0.3, 0]);
    addMesh(torso, new THREE.CylinderGeometry(0.05, 0.055, 0.1, 10), skin, [0, 0.54, 0]);
    const neck = marker(torso, 0, 0.5, 0);

    const head = new THREE.Group();
    head.position.y = 0.68;
    torso.add(head);
    addMesh(head, new THREE.SphereGeometry(0.11, 22, 16), skin);
    const hairMesh = addMesh(head, new THREE.SphereGeometry(0.118, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, [-0.01, 0.012, 0]);
    hairMesh.rotation.z = 0.28;
    const bandMesh = addMesh(head, new THREE.TorusGeometry(0.114, 0.016, 8, 28), band, [0, 0.035, 0]);
    bandMesh.rotation.x = Math.PI / 2;
    addMesh(head, new THREE.SphereGeometry(0.014, 8, 8), eye, [0.1, 0.01, 0.04]);
    addMesh(head, new THREE.SphereGeometry(0.014, 8, 8), eye, [0.1, 0.01, -0.04]);
    const ribbon = new THREE.Group();
    ribbon.position.set(-0.11, 0.035, 0);
    head.add(ribbon);
    const ribbonGeo = new THREE.BoxGeometry(0.22, 0.026, 0.006);
    ribbonGeo.translate(-0.11, 0, 0);
    const rb1 = addMesh(ribbon, ribbonGeo, band, [0, 0, 0.02]);
    const rb2 = addMesh(ribbon, ribbonGeo.clone(), band, [0, -0.012, -0.02]);
    rb1.rotation.y = -0.22;
    rb2.rotation.y = 0.22;

    function arm(z) {
      const sh = new THREE.Group();
      sh.position.set(0, 0.46, z);
      torso.add(sh);
      addMesh(sh, new THREE.SphereGeometry(0.062, 14, 12), jersey);
      addMesh(sh, segmentGeo(0.3, 0.05, 0.042), skin);
      addMesh(sh, segmentGeo(0.12, 0.063, 0.056), jersey);
      const el = new THREE.Group();
      el.position.y = -0.3;
      sh.add(el);
      addMesh(el, new THREE.SphereGeometry(0.043, 12, 10), skin);
      addMesh(el, segmentGeo(0.27, 0.04, 0.032), skin);
      const wr = new THREE.Group();
      wr.position.y = -0.27;
      el.add(wr);
      addMesh(wr, new THREE.SphereGeometry(0.046, 12, 10), skin, [0, -0.04, 0]);
      const hand = marker(wr, 0, -0.045, 0);
      return { sh: sh, el: el, wr: wr, hand: hand };
    }

    function leg(z) {
      const hp = new THREE.Group();
      hp.position.set(0, -0.02, z);
      pelvis.add(hp);
      addMesh(hp, segmentGeo(0.44, 0.078, 0.056), skin);
      addMesh(hp, segmentGeo(0.22, 0.09, 0.082), shorts);
      const kn = new THREE.Group();
      kn.position.y = -0.44;
      hp.add(kn);
      addMesh(kn, new THREE.SphereGeometry(0.056, 12, 10), skin);
      addMesh(kn, segmentGeo(0.44, 0.054, 0.038), skin);
      const sockMesh = addMesh(kn, segmentGeo(0.12, 0.046, 0.042), sock);
      sockMesh.position.y = -0.32;
      const an = new THREE.Group();
      an.position.y = -0.44;
      kn.add(an);
      addMesh(an, new THREE.BoxGeometry(0.24, 0.07, 0.1), shoe, [0.06, -0.035, 0]);
      return { hp: hp, kn: kn, an: an, heel: marker(an, -0.06, -0.07, 0), toe: marker(an, 0.18, -0.07, 0), top: marker(an, 0.12, 0, 0) };
    }

    const L = arm(-0.22);
    const R = arm(0.22);
    const LL = leg(-0.1);
    const RL = leg(0.1);

    const racket = new THREE.Group();
    R.wr.add(racket);
    addMesh(racket, segmentGeo(0.2, 0.017, 0.015), mat("#1f2937"));
    const shaft = addMesh(racket, segmentGeo(0.22, 0.006, 0.006), mat("#e5e7eb", { metalness: 0.6 }));
    shaft.position.y = -0.2;
    addMesh(racket, new THREE.TorusGeometry(0.11, 0.009, 8, 30), mat("#facc15"), [0, -0.53, 0]);
    const strings = new THREE.Mesh(new THREE.CircleGeometry(0.105, 24), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
    strings.position.y = -0.53;
    racket.add(strings);
    const racketHead = marker(racket, 0, -0.53, 0);

    return { root: root, pelvis: pelvis, torso: torso, neck: neck, head: head, ribbon: ribbon, L: L, R: R, LL: LL, RL: RL, racket: racket, racketHead: racketHead, jersey: jersey, band: band };
  }

  function applyPose(a, p, tmp) {
    a.root.position.set(p.x, 0, p.z || 0);
    a.root.rotation.set(0, (p.yaw || 0) * DEG, 0);
    a.torso.rotation.set(0, p.twist * DEG, -p.lean * DEG);
    a.L.sh.rotation.set(p.lab * DEG, 0, p.lsh * DEG);
    a.R.sh.rotation.set(-p.rab * DEG, 0, p.rsh * DEG);
    a.L.el.rotation.set(0, 0, p.lel * DEG);
    a.R.el.rotation.set(0, 0, p.rel * DEG);
    a.R.wr.rotation.set(0, (p.wry || 0) * DEG, p.wr * DEG);
    a.LL.hp.rotation.set(p.lhab * DEG, 0, p.lhp * DEG);
    a.RL.hp.rotation.set(-p.rhab * DEG, 0, p.rhp * DEG);
    a.LL.kn.rotation.set(0, 0, -p.lkn * DEG);
    a.RL.kn.rotation.set(0, 0, -p.rkn * DEG);
    a.LL.an.rotation.set(0, (p.lay || 0) * DEG, -(p.lhp - p.lkn) * 0.65 * DEG);
    a.RL.an.rotation.set(0, -(p.ray || 0) * DEG, -(p.rhp - p.rkn) * 0.65 * DEG - (p.rap || 0) * DEG);
    a.root.updateMatrixWorld(true);
    let minY = Infinity;
    [a.LL.heel, a.LL.toe, a.RL.heel, a.RL.toe].forEach(function (mk) {
      mk.getWorldPosition(tmp);
      minY = Math.min(minY, tmp.y);
    });
    a.root.position.y = -minY + p.jump;
    a.root.updateMatrixWorld(true);
  }

  function buildNet(group, n) {
    const postMat = mat("#e2e8f0", { metalness: 0.5, roughness: 0.3 });
    [n.half + 0.12, -(n.half + 0.12)].forEach(function (z) {
      addMesh(group, new THREE.CylinderGeometry(0.035, 0.035, n.top + 0.05, 12), postMat, [n.x, (n.top + 0.05) / 2, z]);
    });
    const h = n.top - n.bottom;
    const tex = makeNetTexture();
    tex.repeat.set(n.half * 2 * 1.6, h * 1.6);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(n.half * 2, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    net.rotation.y = Math.PI / 2;
    net.position.set(n.x, n.bottom + h / 2, 0);
    group.add(net);
    addMesh(group, new THREE.BoxGeometry(0.025, 0.06, n.half * 2), mat("#ffffff"), [n.x, n.top - 0.03, 0]);
  }

  function addMannequin(group, x, z, colorHex, ringHex) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const bodyMat = mat(colorHex, { roughness: 0.45, transparent: true, opacity: 0.9 });
    addMesh(g, new THREE.CylinderGeometry(0.16, 0.22, 0.85, 16), mat("#0f172a", { roughness: 0.7 }), [0, 0.425, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.21, 0.16, 0.56, 16), bodyMat, [0, 1.12, 0]);
    addMesh(g, new THREE.SphereGeometry(0.12, 16, 12), mat("#fed7aa", { roughness: 0.6 }), [0, 1.56, 0]);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.38, 28), new THREE.MeshBasicMaterial({ color: ringHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    g.add(ring);
    group.add(g);
  }

  function addCone(group, x, z, colorHex) {
    addMesh(group, new THREE.CylinderGeometry(0.16, 0.18, 0.025, 16), mat("#1e293b"), [x, 0.012, z]);
    addMesh(group, new THREE.ConeGeometry(0.12, 0.34, 16), mat(colorHex || "#f97316", { roughness: 0.35 }), [x, 0.18, z]);
    addMesh(group, new THREE.CylinderGeometry(0.055, 0.08, 0.06, 16), mat("#ffffff"), [x, 0.2, z]);
  }

  function buildMotionProps(group, kind) {
    if (!kind) return;
    if (kind === "cones_slalom") {
      [-1.2, 0.2, 1.6, 3.0].forEach(function (cx) { addCone(group, cx, 0, "#f97316"); });
    } else if (kind === "cones_agility") {
      addCone(group, 1.55, 0, "#facc15");
      addCone(group, 1.25, 1.78, "#f97316");
      addCone(group, 2.75, -1.25, "#38bdf8");
    } else if (kind === "teammate_pass") {
      addMannequin(group, 4.85, 0.14, "#0284c7", "#38bdf8");
    } else if (kind === "teammate_far") {
      addMannequin(group, 5.65, 0.2, "#0284c7", "#38bdf8");
    } else if (kind === "teammate_and_defender") {
      addMannequin(group, 1.58, -1.82, "#0284c7", "#38bdf8");
      addMannequin(group, -1.68, 0.72, "#dc2626", "#f87171");
    } else if (kind === "teammate_combo") {
      addMannequin(group, 1.65, -1.72, "#0284c7", "#38bdf8");
      addMannequin(group, 0.95, 1.15, "#dc2626", "#f87171");
    } else if (kind === "bk_cones") {
      [-1.0, 0.4, 1.8].forEach(function (cx) { addCone(group, cx, 0, "#f97316"); });
    } else if (kind === "bk_teammate") {
      addMannequin(group, 3.65, 0, "#0284c7", "#38bdf8");
    } else if (kind === "bk_teammate_far") {
      addMannequin(group, 4.08, 0, "#0284c7", "#38bdf8");
    } else if (kind === "bk_3v3") {
      addMannequin(group, 2.45, -1.68, "#0284c7", "#38bdf8");
      addMannequin(group, 2.45, 0.35, "#dc2626", "#f87171");
    } else if (kind === "vb_combo") {
      addMannequin(group, -0.2, -2.05, "#0284c7", "#38bdf8");
    } else if (kind === "ath_relay_up" || kind === "ath_relay_down") {
      addMannequin(group, 2.65, 0.38, "#0284c7", "#38bdf8");
      addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, 0.36, 12), mat("#ffd400", { metalness: 0.45 }), [2.15, 1.05, 0.28]).rotation.z = Math.PI / 2;
      addCone(group, 0.6, 0.72, "#facc15");
      addCone(group, 3.6, 0.72, "#facc15");
    } else if (kind === "ath_longjump") {
      addMesh(group, new THREE.BoxGeometry(0.26, 0.025, 1.4), mat("#ffffff"), [0.55, 0.014, 0]);
      addMesh(group, new THREE.BoxGeometry(3.8, 0.02, 2.0), mat("#f59e0b", { roughness: 0.95 }), [2.85, 0.012, 0]);
    } else if (kind === "sc_teammate") {
      addMannequin(group, 3.95, 0.05, "#0284c7", "#38bdf8");
    } else if (kind === "sc_combo") {
      addMannequin(group, 0.1, -1.95, "#0284c7", "#38bdf8");
    } else if (kind === "ae_formation") {
      addMannequin(group, -1.25, -1.55, "#0284c7", "#38bdf8");
      addMannequin(group, -1.25, 1.55, "#0284c7", "#38bdf8");
    }
  }

  function buildGoal(group) {
    const white = mat("#ffffff", { roughness: 0.3 });
    addMesh(group, new THREE.BoxGeometry(0.08, 1.6, 0.08), white, [6, 0.8, -1.5]);
    addMesh(group, new THREE.BoxGeometry(0.08, 1.6, 0.08), white, [6, 0.8, 1.5]);
    addMesh(group, new THREE.BoxGeometry(0.08, 0.08, 3.08), white, [6, 1.6, 0]);
    const net = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 3, 5, 9, 16), new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true, transparent: true, opacity: 0.45 }));
    net.position.set(6.45, 0.8, 0);
    group.add(net);
    [4, 8, 2].forEach(function (x, i) {
      addMesh(group, new THREE.ConeGeometry(0.12, 0.3, 14), mat("#f97316"), [x - 6, 0.15, i % 2 === 0 ? 2.4 : -2.4]);
    });
  }

  function buildHoop(group, th) {
    addMesh(group, new THREE.CylinderGeometry(0.08, 0.1, 3.4, 12), mat("#334155", { metalness: 0.5 }), [5.6, 1.7, 0]);
    addMesh(group, new THREE.BoxGeometry(0.9, 0.08, 0.08), mat("#334155", { metalness: 0.5 }), [5.15, 3.3, 0]);
    addMesh(group, new THREE.BoxGeometry(0.05, 1.05, 1.8), new THREE.MeshStandardMaterial({ color: "#f8fafc", transparent: true, opacity: 0.88 }), [4.65, 3.35, 0]);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.01, 0.45, 0.59)), new THREE.LineBasicMaterial({ color: th.accent }));
    frame.position.set(4.62, 3.25, 0);
    group.add(frame);
    addMesh(group, new THREE.BoxGeometry(0.2, 0.03, 0.05), mat("#f97316"), [4.53, 3.05, 0]);
    const rim = addMesh(group, new THREE.TorusGeometry(0.23, 0.018, 10, 32), mat("#f97316", { metalness: 0.4 }), [4.2, 3.05, 0]);
    rim.rotation.x = Math.PI / 2;
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 14, 4, true), new THREE.MeshBasicMaterial({ color: "#ffffff", wireframe: true }));
    net.position.set(4.2, 2.84, 0);
    group.add(net);
  }

  function buildBlocks(group, th) {
    const blockMat = mat("#e2e8f0", { metalness: 0.4 });
    addMesh(group, new THREE.BoxGeometry(0.9, 0.03, 0.08), mat("#475569"), [-0.15, 0.015, 0]);
    const b1 = addMesh(group, new THREE.BoxGeometry(0.22, 0.14, 0.12), blockMat, [0.05, 0.07, -0.1]);
    b1.rotation.z = 0.55;
    const b2 = addMesh(group, new THREE.BoxGeometry(0.22, 0.14, 0.12), blockMat, [-0.32, 0.07, 0.1]);
    b2.rotation.z = 0.55;
    [4, 8].forEach(function (x) {
      addMesh(group, new THREE.ConeGeometry(0.14, 0.34, 14), mat(th.accent), [x, 0.17, 0.62]);
      addMesh(group, new THREE.ConeGeometry(0.14, 0.34, 14), mat(th.accent), [x, 0.17, -0.62]);
    });
    addMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 1.4, 10), mat("#f8fafc"), [12, 0.7, -4.4]);
    addMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 1.4, 10), mat("#f8fafc"), [12, 0.7, 4.4]);
    addMesh(group, new THREE.BoxGeometry(0.02, 0.04, 8.8), mat("#facc15"), [12, 1.2, 0]);
  }

  function buildStage(group, th) {
    addMesh(group, new THREE.BoxGeometry(3.2, 0.03, 2.2), mat(th.accent, { roughness: 0.8 }), [0.2, 0.015, 0]);
    const rings = [];
    [1.6, 2.4].forEach(function (r, i) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 80), new THREE.MeshBasicMaterial({ color: i === 0 ? th.line : th.accent, transparent: true, opacity: 0.8 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0.2, 0.04, 0);
      group.add(ring);
      rings.push(ring);
    });
    [[-2.6, -2.6], [3.4, -2.6]].forEach(function (p) {
      addMesh(group, new THREE.BoxGeometry(0.6, 1.1, 0.6), mat("#111827"), [p[0], 0.55, p[1]]);
      addMesh(group, new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20), mat(th.line), [p[0] + 0.31, 0.7, p[1]]).rotation.z = Math.PI / 2;
    });
    return rings;
  }

  function buildBall(kind, th) {
    if (!kind) return null;
    const g = new THREE.Group();
    if (kind === "football") {
      addMesh(g, new THREE.IcosahedronGeometry(0.11, 1), mat("#f8fafc", { flatShading: true }));
      g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.112, 1), new THREE.MeshBasicMaterial({ color: "#0f172a", wireframe: true })));
    } else if (kind === "basketball") {
      addMesh(g, new THREE.SphereGeometry(0.12, 24, 18), mat("#ea580c", { roughness: 0.8 }));
      [0, Math.PI / 2].forEach(function (r) {
        const seam = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.005, 6, 40), new THREE.MeshBasicMaterial({ color: "#1c1917" }));
        seam.rotation.y = r;
        g.add(seam);
      });
    } else if (kind === "volleyball") {
      addMesh(g, new THREE.SphereGeometry(0.105, 24, 18), mat("#fde047"));
      [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]].forEach(function (r) {
        const seam = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.006, 6, 40), new THREE.MeshBasicMaterial({ color: "#2563eb" }));
        seam.rotation.set(r[0], r[1], 0);
        g.add(seam);
      });
    } else if (kind === "shuttle") {
      addMesh(g, new THREE.SphereGeometry(0.026, 14, 10), mat("#f8fafc"), [0, 0, 0.05]);
      const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      skirt.rotation.x = Math.PI / 2;
      g.add(skirt);
    } else if (kind === "kickshuttle") {
      const base = addMesh(g, new THREE.CylinderGeometry(0.024, 0.024, 0.014, 16), mat("#dc2626"), [0, 0, 0.06]);
      base.rotation.x = Math.PI / 2;
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 10, 1, true), new THREE.MeshStandardMaterial({ color: th.accent, side: THREE.DoubleSide }));
      f1.rotation.x = Math.PI / 2;
      g.add(f1);
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.07, 10, 1, true), new THREE.MeshStandardMaterial({ color: "#22d3ee", side: THREE.DoubleSide }));
      f2.rotation.x = Math.PI / 2;
      f2.position.z = 0.02;
      g.add(f2);
    }
    return g;
  }

  function MotionPlayer(container) {
    this.container = container;
    const worldEl = container.closest ? container.closest("[data-sport]") : null;
    this.sportId = worldEl ? worldEl.getAttribute("data-sport") : "badminton";
    this.appliedSport = null;
    this.motionKey = this.defaultMotionForSport(this.sportId);
    this.lesson = null;
    this.playing = true;
    this.speed = 1;
    this.showAngles = true;
    this.showSubs = true;
    this.progress = 0;
    this.lastTs = null;
    this.lastPhase = -1;
    this.phaseListeners = [];
    this.trail = [];
    this.rings = [];
    this.focusX = 0.7;
    this.focusZ = 0;
    this.lastImpactIdx = -1;
    this.inView = true;
    this.needsRender = true;
    this.lastRenderTs = 0;
    this.lastHudKey = "";
    this.view = Object.assign({}, CAMS.side);
    this.viewGoal = Object.assign({}, CAMS.side);
    this.size = { w: 640, h: 360 };
    this.mountUI();
    this.initThree();
    this.startLoop();
  }

  MotionPlayer.prototype.mountUI = function () {
    const self = this;
    this.container.innerHTML =
      '<div class="motion-player-shell mp3d">' +
      '<div class="motion-stage mp-stage">' +
      '<div class="mp3d-host"></div>' +
      '<div class="mp-angle-layer"></div>' +
      '<div class="motion-hud-top">' +
      '<span class="motion-phase-pill mp-phase-badge">Pha 1: Chuẩn bị</span>' +
      '<span class="motion-time-pill mp-time-badge">00:00.0 / 00:06.0</span>' +
      '</div>' +
      '<div class="mp-hint">Kéo chuột để xoay 360° • Lăn chuột để phóng to</div>' +
      '</div>' +
      '<div class="motion-subtitle-bar mp-sub-bar">' +
      '<span class="motion-subtitle-tag mp-sub-tag">PHA 1</span>' +
      '<span class="mp-sub-text">Phụ đề phân tích kỹ thuật chạy đồng bộ theo từng pha</span>' +
      '</div>' +
      '<div class="motion-controls">' +
      '<div class="motion-timeline-track mp-timeline">' +
      '<div class="timeline-seg-1"></div>' +
      '<div class="timeline-seg-2"></div>' +
      '<div class="timeline-seg-3"></div>' +
      '<div class="timeline-playhead mp-playhead" style="left:0%;"></div>' +
      '</div>' +
      '<div class="timeline-phase-labels">' +
      '<span>Pha 1: Chuẩn bị</span>' +
      '<span>Pha 2: Phát lực &amp; Tiếp xúc</span>' +
      '<span>Pha 3: Kết thúc</span>' +
      '</div>' +
      '<div class="motion-btn-row">' +
      '<div class="motion-btn-group">' +
      '<button type="button" class="mp-btn active mp-play-btn">Tạm dừng</button>' +
      '<button type="button" class="mp-btn mp-replay-btn">Phát lại</button>' +
      '</div>' +
      '<div class="motion-btn-group">' +
      '<button type="button" class="mp-btn mp-speed-btn" data-spd="0.25">0.25x</button>' +
      '<button type="button" class="mp-btn mp-speed-btn" data-spd="0.5">0.5x</button>' +
      '<button type="button" class="mp-btn mp-speed-btn active" data-spd="1">1.0x</button>' +
      '</div>' +
      '</div>' +
      '<div class="motion-btn-row">' +
      '<div class="motion-btn-group">' +
      '<button type="button" class="mp-btn mp-cam-btn" data-cam="front">Góc chính diện</button>' +
      '<button type="button" class="mp-btn mp-cam-btn active" data-cam="side">Góc ngang soi tư thế</button>' +
      '<button type="button" class="mp-btn mp-cam-btn" data-cam="top">Góc trên cao toàn sân</button>' +
      '</div>' +
      '<div class="motion-btn-group">' +
      '<button type="button" class="mp-btn active mp-angle-btn">Góc khớp 3D (°): Bật</button>' +
      '<button type="button" class="mp-btn active mp-subs-btn">Phụ đề: Bật</button>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>';

    this.stage = this.container.querySelector(".mp-stage");
    this.host = this.container.querySelector(".mp3d-host");
    this.angleLayer = this.container.querySelector(".mp-angle-layer");
    this.phaseBadge = this.container.querySelector(".mp-phase-badge");
    this.timeBadge = this.container.querySelector(".mp-time-badge");
    this.subBar = this.container.querySelector(".mp-sub-bar");
    this.subTag = this.container.querySelector(".mp-sub-tag");
    this.subText = this.container.querySelector(".mp-sub-text");
    this.playhead = this.container.querySelector(".mp-playhead");
    this.playBtn = this.container.querySelector(".mp-play-btn");
    this.angleBtn = this.container.querySelector(".mp-angle-btn");
    this.subsBtn = this.container.querySelector(".mp-subs-btn");
    this.timeline = this.container.querySelector(".mp-timeline");

    this.playBtn.addEventListener("click", function () {
      self.setPlaying(!self.playing);
    });

    this.container.querySelector(".mp-replay-btn").addEventListener("click", function () {
      self.progress = 0;
      self.trail = [];
      self.setPlaying(true);
    });

    this.container.querySelectorAll(".mp-speed-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        self.speed = Number(btn.getAttribute("data-spd")) || 1;
        self.container.querySelectorAll(".mp-speed-btn").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
      });
    });

    this.container.querySelectorAll(".mp-cam-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        self.setCamera(btn.getAttribute("data-cam"));
      });
    });

    this.angleBtn.addEventListener("click", function () {
      self.showAngles = !self.showAngles;
      self.angleBtn.textContent = self.showAngles ? "Góc khớp 3D (°): Bật" : "Góc khớp 3D (°): Tắt";
      self.angleBtn.classList.toggle("active", self.showAngles);
      self.needsRender = true;
    });

    this.subsBtn.addEventListener("click", function () {
      self.showSubs = !self.showSubs;
      self.subsBtn.textContent = self.showSubs ? "Phụ đề: Bật" : "Phụ đề: Tắt";
      self.subsBtn.classList.toggle("active", self.showSubs);
      self.subBar.style.display = self.showSubs ? "flex" : "none";
    });

    this.timeline.addEventListener("click", function (ev) {
      const rect = self.timeline.getBoundingClientRect();
      self.progress = clamp((ev.clientX - rect.left) / Math.max(1, rect.width), 0, 0.999);
      self.trail = [];
      self.needsRender = true;
    });
  };

  MotionPlayer.prototype.setPlaying = function (flag) {
    this.playing = Boolean(flag);
    this.needsRender = true;
    if (this.playBtn) {
      this.playBtn.textContent = this.playing ? "Tạm dừng" : "Phát tiếp";
      this.playBtn.classList.toggle("active", this.playing);
    }
  };

  MotionPlayer.prototype.showFallback = function (title, text) {
    this.host.innerHTML = '<div class="mp-fallback"><strong>' + title + '</strong><span>' + text + '</span></div>';
    const hint = this.container.querySelector(".mp-hint");
    if (hint) hint.style.display = "none";
  };

  MotionPlayer.prototype.initThree = function () {
    if (!window.THREE) {
      this.showFallback("Không tải được thư viện Three.js", "Hãy kết nối Internet để hiển thị sân khấu 3D. Thanh tua 3 pha và phụ đề kỹ thuật vẫn hoạt động bình thường.");
      return;
    }
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch (e) {
      this.renderer = null;
      this.showFallback("Trình duyệt chưa hỗ trợ WebGL", "Hãy bật tăng tốc phần cứng hoặc dùng trình duyệt Chrome, Edge, Firefox bản mới để xem mô phỏng 3D.");
      return;
    }

    const self = this;
    const r = this.renderer;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.BasicShadowMap;
    this.host.appendChild(r.domElement);

    this.tmp = {
      a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(),
      b1: new THREE.Vector3(), b2: new THREE.Vector3(), bp: new THREE.Vector3(), vel: new THREE.Vector3(),
      look: new THREE.Vector3(), v1: new THREE.Vector3(), v2: new THREE.Vector3(), p: new THREE.Vector3(),
      q: new THREE.Quaternion(), qs: new THREE.Quaternion(), qi: new THREE.Quaternion(), up: new THREE.Vector3(0, 1, 0)
    };

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#1e293b", 24, 75);
    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 220);
    this.target = new THREE.Vector3(0.7, 1.05, 0);

    this.hemi = new THREE.HemisphereLight("#ffffff", "#334155", 0.85);
    this.scene.add(this.hemi);
    this.scene.add(new THREE.AmbientLight("#ffffff", 0.18));
    this.sun = new THREE.DirectionalLight("#ffffff", 0.85);
    this.sun.position.set(4, 10, 6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(512, 512);
    this.sun.shadow.camera.left = -9;
    this.sun.shadow.camera.right = 9;
    this.sun.shadow.camera.top = 9;
    this.sun.shadow.camera.bottom = -9;
    this.scene.add(this.sun);
    this.spot = new THREE.SpotLight("#fffbeb", 1.1, 40, Math.PI / 7, 0.45, 1);
    this.spot.position.set(0.5, 11, 3);
    this.scene.add(this.spot);
    this.scene.add(this.spot.target);

    const skyGeo = new THREE.SphereGeometry(90, 32, 20);
    skyGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
    this.sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    this.scene.add(this.sky);

    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.set(2, 0, 0);
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
    this.outer = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 1 }));
    this.outer.rotation.x = -Math.PI / 2;
    this.outer.position.y = -0.01;
    this.outer.receiveShadow = true;
    this.scene.add(this.outer);

    this.stands = [];
    for (let i = 0; i < 4; i++) {
      const st = addMesh(this.scene, new THREE.BoxGeometry(30, 0.7, 1.3), mat("#334155", { roughness: 0.9 }), [2, 0.35 + i * 0.7, -9.6 - i * 1.3]);
      this.stands.push(st);
    }
    this.towerPanels = new THREE.MeshBasicMaterial({ color: "#fffbeb" });
    this.volConeMat = new THREE.MeshBasicMaterial({ color: "#fffbeb", transparent: true, opacity: 0.085, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    [[-9, -8.5], [13, -8.5], [-9, 9], [13, 9]].forEach(function (p) {
      addMesh(self.scene, new THREE.CylinderGeometry(0.12, 0.18, 12, 10), mat("#475569", { metalness: 0.6 }), [p[0], 6, p[1]]);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1, 0.2), self.towerPanels);
      panel.position.set(p[0], 12.4, p[1]);
      panel.lookAt(2, 0, 0);
      self.scene.add(panel);
    });
    this.volBeams = [];
    [[-6.5, 11.5, -6.5], [8.5, 11.5, -6.5]].forEach(function (p) {
      const coneGeo = new THREE.ConeGeometry(4.4, 15, 24, 1, true);
      coneGeo.translate(0, -7.5, 0);
      const cone = new THREE.Mesh(coneGeo, self.volConeMat);
      cone.position.set(p[0], p[1], p[2]);
      cone.rotation.x = 0.42;
      cone.rotation.z = p[0] < 0 ? 0.36 : -0.36;
      self.scene.add(cone);
      self.volBeams.push(cone);
    });

    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);
    this.athlete = buildAthlete();
    this.scene.add(this.athlete.root);
    this.ballHolder = new THREE.Group();
    this.scene.add(this.ballHolder);

    this.limbTrail = [];
    this.ballRibbon = this.makeRibbon("#facc15", 0.085, 26);
    this.limbRibbon = this.makeRibbon("#38bdf8", 0.065, 22);
    this.shockwave = this.makeShockwave();
    this.impactFired = false;
    this.isUserDragging = false;

    this.ghosts = [];
    this.ghostMat = [];
    for (let i = 0; i < 10; i++) {
      const gm = new THREE.MeshBasicMaterial({ color: "#facc15", transparent: true, opacity: 0.48 * (1 - i / 10), depthWrite: false, blending: THREE.AdditiveBlending });
      const gh = new THREE.Mesh(new THREE.SphereGeometry(0.055 * (1 - i / 14), 10, 8), gm);
      gh.visible = false;
      this.scene.add(gh);
      this.ghosts.push(gh);
      this.ghostMat.push(gm);
    }

    this.arcs = {
      elbow: this.makeArc("Góc khuỷu"),
      knee: this.makeArc("Góc gối"),
      hip: this.makeArc("Góc hông"),
      torso: this.makeArc("Thân nghiêng")
    };

    this.bindOrbit();
    this.handleResize();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { self.handleResize(); }).observe(this.stage);
    } else {
      window.addEventListener("resize", function () { self.handleResize(); });
    }
    if ("IntersectionObserver" in window && this.stage) {
      this.viewObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          self.inView = entry.isIntersecting;
          if (self.inView) self.needsRender = true;
        });
      }, { threshold: 0.02 });
      this.viewObserver.observe(this.stage);
    }
    this.applySport(this.sportId);
  };

  MotionPlayer.prototype.makeRibbon = function (color, width, maxPts) {
    const geo = new THREE.BufferGeometry();
    const verts = new Float32Array(maxPts * 2 * 3);
    const idx = [];
    for (let i = 0; i < maxPts - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.setDrawRange(0, 0);
    const material = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(geo, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    return { mesh: mesh, geo: geo, mat: material, width: width, maxPts: maxPts };
  };

  MotionPlayer.prototype.updateRibbon = function (rb, pts) {
    if (!pts || pts.length < 2) {
      rb.geo.setDrawRange(0, 0);
      return;
    }
    const n = Math.min(pts.length, rb.maxPts);
    const pos = rb.geo.attributes.position;
    for (let i = 0; i < n; i++) {
      const p = pts[pts.length - n + i];
      const frac = i / Math.max(1, n - 1);
      const half = rb.width * frac;
      pos.setXYZ(i * 2, p.x, p.y + half, p.z);
      pos.setXYZ(i * 2 + 1, p.x, p.y - half, p.z);
    }
    pos.needsUpdate = true;
    rb.geo.setDrawRange(0, (n - 1) * 6);
  };

  MotionPlayer.prototype.makeShockwave = function () {
    const group = new THREE.Group();
    const ringMat1 = new THREE.MeshBasicMaterial({ color: "#fde047", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.24, 36), ringMat1);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.13, 36), ringMat2);
    ring2.rotation.x = Math.PI / 2;
    group.add(ring1);
    group.add(ring2);
    const sparks = [];
    const sparkMat = new THREE.MeshBasicMaterial({ color: "#fef08a", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10;
      const elev = ((i % 3) - 1) * 0.45;
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), sparkMat);
      group.add(m);
      sparks.push({ mesh: m, dx: Math.cos(ang), dy: elev, dz: Math.sin(ang) });
    }
    group.visible = false;
    this.scene.add(group);
    return { group: group, ring1: ring1, ring2: ring2, mat1: ringMat1, mat2: ringMat2, sparkMat: sparkMat, sparks: sparks, age: 1 };
  };

  MotionPlayer.prototype.triggerShockwave = function (pos) {
    const sw = this.shockwave;
    if (!sw) return;
    sw.group.position.copy(pos);
    sw.group.visible = true;
    sw.age = 0;
  };

  MotionPlayer.prototype.stepShockwave = function (dt) {
    const sw = this.shockwave;
    if (!sw || !sw.group.visible) return;
    sw.age += dt * 1.9;
    if (sw.age >= 1) {
      sw.group.visible = false;
      return;
    }
    const ease = 1 - Math.pow(1 - sw.age, 3);
    const fade = 1 - sw.age;
    const s1 = 0.6 + ease * 4.2;
    const s2 = 0.5 + ease * 5.2;
    sw.ring1.scale.set(s1, s1, s1);
    sw.ring1.lookAt(this.camera.position);
    sw.ring2.scale.set(s2, s2, s2);
    sw.mat1.opacity = fade * 0.85;
    sw.mat2.opacity = fade * 0.65;
    sw.sparkMat.opacity = fade * 0.9;
    sw.sparks.forEach(function (sp) {
      const dist = 0.1 + ease * 0.95;
      sp.mesh.position.set(sp.dx * dist, sp.dy * dist, sp.dz * dist);
    });
  };

  MotionPlayer.prototype.makeArc = function (label) {
    const N = 24;
    const fanGeo = new THREE.BufferGeometry();
    fanGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 2) * 3), 3));
    const idx = [];
    for (let i = 1; i <= N; i++) idx.push(0, i, i + 1);
    fanGeo.setIndex(idx);
    const fan = new THREE.Mesh(fanGeo, new THREE.MeshBasicMaterial({ color: "#facc15", transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    const arcGeo = new THREE.BufferGeometry();
    arcGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N + 1) * 3), 3));
    const arc = new THREE.Line(arcGeo, new THREE.LineBasicMaterial({ color: "#fde047", depthTest: false, transparent: true }));
    const rayGeo = new THREE.BufferGeometry();
    rayGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true, opacity: 0.9 }));
    const group = new THREE.Group();
    [fan, arc, ray].forEach(function (o) {
      o.renderOrder = 20;
      o.frustumCulled = false;
      group.add(o);
    });
    this.scene.add(group);
    const el = document.createElement("div");
    el.className = "mp-angle-label";
    this.angleLayer.appendChild(el);
    return { N: N, fan: fan, arc: arc, ray: ray, group: group, el: el, label: label, last: -1, mid: new THREE.Vector3() };
  };

  MotionPlayer.prototype.updateArc = function (obj, A, B, C, radius) {
    const T = this.tmp;
    T.v1.subVectors(A, B).normalize();
    T.v2.subVectors(C, B).normalize();
    const ang = Math.round(Math.acos(clamp(T.v1.dot(T.v2), -1, 1)) / DEG);
    T.q.setFromUnitVectors(T.v1, T.v2);
    const fp = obj.fan.geometry.attributes.position;
    const ap = obj.arc.geometry.attributes.position;
    const rp = obj.ray.geometry.attributes.position;
    fp.setXYZ(0, B.x, B.y, B.z);
    for (let i = 0; i <= obj.N; i++) {
      T.qs.copy(T.qi).slerp(T.q, i / obj.N);
      T.p.copy(T.v1).applyQuaternion(T.qs);
      if (i === Math.round(obj.N / 2)) obj.mid.copy(T.p);
      T.p.multiplyScalar(radius).add(B);
      fp.setXYZ(i + 1, T.p.x, T.p.y, T.p.z);
      ap.setXYZ(i, T.p.x, T.p.y, T.p.z);
    }
    T.p.copy(T.v1).multiplyScalar(radius * 1.7).add(B);
    rp.setXYZ(0, T.p.x, T.p.y, T.p.z);
    rp.setXYZ(1, B.x, B.y, B.z);
    T.p.copy(T.v2).multiplyScalar(radius * 1.7).add(B);
    rp.setXYZ(2, T.p.x, T.p.y, T.p.z);
    fp.needsUpdate = true;
    ap.needsUpdate = true;
    rp.needsUpdate = true;
    if (ang !== obj.last) {
      obj.el.textContent = obj.label + " " + ang + "°";
      obj.last = ang;
    }
    T.p.copy(obj.mid).multiplyScalar(radius * 2.3).add(B);
    obj.labelPos = obj.labelPos || new THREE.Vector3();
    obj.labelPos.copy(T.p);
  };

  MotionPlayer.prototype.placeLabel = function (el, pos) {
    const v = this.tmp.d.copy(pos).project(this.camera);
    if (v.z > 1) {
      el.style.display = "none";
      return;
    }
    const x = (v.x * 0.5 + 0.5) * this.size.w;
    const y = (-v.y * 0.5 + 0.5) * this.size.h;
    el.style.display = "block";
    el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%)";
  };

  MotionPlayer.prototype.paintSky = function (top, bottom) {
    const pos = this.sky.geometry.attributes.position;
    const col = this.sky.geometry.attributes.color;
    const cTop = new THREE.Color(top);
    const cBot = new THREE.Color(bottom);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = clamp(pos.getY(i) / 90 * 1.5 + 0.12, 0, 1);
      c.copy(cBot).lerp(cTop, t);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  };

  MotionPlayer.prototype.applySport = function (sportId) {
    this.sportId = SPORT_SETUP[sportId] ? sportId : "badminton";
    this.appliedSport = this.sportId;
    if (!this.scene) return;
    const setup = SPORT_SETUP[this.sportId];
    const th = readTheme(this.container);
    this.theme = th;

    this.paintSky(th.skyTop, th.skyBottom);
    this.scene.fog.color.set(th.skyBottom);
    this.hemi.color.set(th.skyTop).lerp(new THREE.Color("#ffffff"), 0.55);
    this.hemi.groundColor.set(th.floor);
    this.spot.color.set(th.spot);
    this.towerPanels.color.set(th.spot);
    if (this.volConeMat) this.volConeMat.color.set(th.spot);
    if (this.ballRibbon) this.ballRibbon.mat.color.set(th.accent);
    if (this.limbRibbon) this.limbRibbon.mat.color.set(th.jersey);
    if (this.shockwave) this.shockwave.mat1.color.set(th.accent);
    this.outer.material.color.set(th.floor).multiplyScalar(0.45);
    this.stands.forEach(function (s, i) {
      s.material.color.set(th.skyBottom).multiplyScalar(0.55 + i * 0.08);
    });

    if (this.ground.material.map) this.ground.material.map.dispose();
    const tex = makeCourtTexture(this.sportId, th);
    tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.ground.material.map = tex;
    this.ground.material.needsUpdate = true;

    this.athlete.jersey.color.set(th.jersey);
    this.athlete.band.color.set(th.accent);
    this.athlete.racket.visible = !!setup.racket;

    clearGroup(this.envGroup);
    this.rings = [];
    if (setup.net) buildNet(this.envGroup, setup.net);
    if (setup.goal) buildGoal(this.envGroup);
    if (setup.hoop) buildHoop(this.envGroup, th);
    if (setup.blocks) buildBlocks(this.envGroup, th);
    if (setup.stage) this.rings = buildStage(this.envGroup, th);

    clearGroup(this.ballHolder);
    this.ballKind = setup.ball;
    this.ballObj = buildBall(setup.ball, th);
    if (this.ballObj) this.ballHolder.add(this.ballObj);
    this.ghostMat.forEach(function (gm) { gm.color.set(th.accent); });
    this.trail = [];
    this.limbTrail = [];
    this.impactFired = false;
  };

  MotionPlayer.prototype.defaultMotionForSport = function (sportId) {
    const found = Object.keys(MOTIONS).find(function (k) { return MOTIONS[k].sport === sportId; });
    return found || "badminton_serve";
  };

  MotionPlayer.prototype.setSport = function (sportId) {
    this.applySport(sportId);
  };

  MotionPlayer.prototype.loadLesson = function (lesson) {
    this.lesson = lesson || null;
    const sport = lesson && lesson.sportId ? lesson.sportId : this.sportId;
    let key = lesson && lesson.motionKey && MOTIONS[lesson.motionKey] ? lesson.motionKey : this.defaultMotionForSport(sport);
    const motionSport = MOTIONS[key].sport;
    this.motionKey = key;
    this.applySport(SPORT_SETUP[sport] ? sport : motionSport);
    if (MOTIONS[key].sport !== this.sportId) this.motionKey = this.defaultMotionForSport(this.sportId);
    this.rebuildMotionProps(MOTIONS[this.motionKey]);
    this.progress = 0;
    this.trail = [];
    this.limbTrail = [];
    this.impactFired = false;
    this.lastImpactIdx = -1;
    this.lastPhase = -1;
    this.needsRender = true;
  };

  MotionPlayer.prototype.rebuildMotionProps = function (m) {
    if (!this.scene) return;
    if (!this.propGroup) {
      this.propGroup = new THREE.Group();
      this.scene.add(this.propGroup);
    }
    clearGroup(this.propGroup);
    if (m && m.props) buildMotionProps(this.propGroup, m.props);
  };

  MotionPlayer.prototype.seekPhase = function (idx) {
    const starts = [0.02, 0.36, 0.7];
    this.progress = starts[clamp(idx, 0, 2)];
    this.trail = [];
    this.limbTrail = [];
    this.impactFired = idx > 1;
    this.lastImpactIdx = -1;
    this.needsRender = true;
  };

  MotionPlayer.prototype.onPhaseChange = function (fn) {
    if (typeof fn === "function") this.phaseListeners.push(fn);
  };

  MotionPlayer.prototype.setCamera = function (name) {
    const preset = CAMS[name] || CAMS.side;
    this.viewGoal = Object.assign({}, preset);
    this.needsRender = true;
    this.container.querySelectorAll(".mp-cam-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-cam") === name);
    });
  };

  MotionPlayer.prototype.bindOrbit = function () {
    const self = this;
    const el = this.renderer.domElement;
    let drag = false;
    let lx = 0;
    let ly = 0;
    el.addEventListener("pointerdown", function (e) {
      drag = true;
      self.isUserDragging = true;
      lx = e.clientX;
      ly = e.clientY;
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    });
    el.addEventListener("pointermove", function (e) {
      if (!drag) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      self.viewGoal.theta -= dx * 0.009;
      self.viewGoal.phi = clamp(self.viewGoal.phi - dy * 0.006, 0.28, 1.52);
      self.needsRender = true;
      self.container.querySelectorAll(".mp-cam-btn").forEach(function (b) { b.classList.remove("active"); });
    });
    const end = function () {
      drag = false;
      self.isUserDragging = false;
      el.classList.remove("is-dragging");
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", function (e) {
      e.preventDefault();
      self.viewGoal.radius = clamp(self.viewGoal.radius + e.deltaY * 0.006, 2.6, 15);
      self.needsRender = true;
    }, { passive: false });
  };

  MotionPlayer.prototype.handleResize = function () {
    if (!this.renderer) return;
    const w = this.stage.clientWidth || 640;
    const h = this.stage.clientHeight || Math.round(w * 9 / 16);
    this.size = { w: w, h: h };
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.needsRender = true;
  };

  MotionPlayer.prototype.getPhaseInfo = function (t) {
    const idx = t < 1 / 3 ? 0 : (t < 2 / 3 ? 1 : 2);
    const names = ["Pha 1: Chuẩn bị", "Pha 2: Phát lực & Tiếp xúc", "Pha 3: Kết thúc"];
    const m = MOTIONS[this.motionKey] || MOTIONS.badminton_serve;
    let subtitle = m.subtitles[idx];
    if (this.lesson && this.lesson.steps && this.lesson.steps[idx]) {
      const st = this.lesson.steps[idx];
      subtitle = st.title + " — " + (st.detail || subtitle);
    }
    return { idx: idx, name: names[idx], subtitle: subtitle };
  };

  MotionPlayer.prototype.resolveBall = function (spec, out) {
    const a = this.athlete;
    const T = this.tmp;
    if (Array.isArray(spec)) return out.set(spec[0], spec[1], spec[2]);
    if (spec === "lh") return a.L.hand.getWorldPosition(out).add(T.c.set(0.05, 0, 0));
    if (spec === "rh") return a.R.hand.getWorldPosition(out).add(T.c.set(0.04, 0.13, 0));
    if (spec === "rhd") return a.R.hand.getWorldPosition(out).add(T.c.set(0.03, -0.14, 0));
    if (spec === "lhd") return a.L.hand.getWorldPosition(out).add(T.c.set(0.03, -0.14, 0));
    if (spec === "hands") {
      a.L.hand.getWorldPosition(out);
      a.R.hand.getWorldPosition(T.c);
      const ry = a.root.rotation.y || 0;
      return out.add(T.c).multiplyScalar(0.5).add(T.c.set(0.06 * Math.cos(ry), 0.08, -0.06 * Math.sin(ry)));
    }
    if (spec === "rf") return a.RL.top.getWorldPosition(out).add(T.c.set(0.05, 0.08, 0));
    if (spec === "lf") return a.LL.top.getWorldPosition(out).add(T.c.set(0.05, 0.08, 0));
    if (spec === "rt") {
      a.RL.hp.getWorldPosition(out);
      a.RL.kn.getWorldPosition(T.c);
      return out.lerp(T.c, 0.52).add(T.c.set(0, 0.17, 0));
    }
    if (spec === "lt") {
      a.LL.hp.getWorldPosition(out);
      a.LL.kn.getWorldPosition(T.c);
      return out.lerp(T.c, 0.52).add(T.c.set(0, 0.17, 0));
    }
    if (spec === "forearms") {
      a.L.el.getWorldPosition(out).lerp(a.L.hand.getWorldPosition(T.c), 0.72);
      a.R.el.getWorldPosition(T.d).lerp(a.R.hand.getWorldPosition(T.c), 0.72);
      const ry = a.root.rotation.y || 0;
      return out.add(T.d).multiplyScalar(0.5).add(T.c.set(0.06 * Math.cos(ry), 0.12, -0.06 * Math.sin(ry)));
    }
    if (spec === "rk") return a.racketHead.getWorldPosition(out);
    return out.set(0, -5, 0);
  };

  MotionPlayer.prototype.updateHud = function (t, phase) {
    const m = MOTIONS[this.motionKey] || MOTIONS.badminton_serve;
    const dur = m.duration || DURATION;
    const sec = t * dur;
    const fmt = function (v) { return (v < 10 ? "0" : "") + v.toFixed(1); };
    const timeText = "00:" + fmt(sec) + " / 00:" + fmt(dur) + " • " + this.speed + "x";
    const hudKey = phase.idx + "|" + timeText + "|" + phase.subtitle;
    if (hudKey !== this.lastHudKey) {
      this.lastHudKey = hudKey;
      this.phaseBadge.textContent = phase.name;
      this.timeBadge.textContent = timeText;
      this.subTag.textContent = "PHA " + (phase.idx + 1);
      this.subText.textContent = phase.subtitle;
    }
    this.playhead.style.left = (t * 100).toFixed(1) + "%";
    if (phase.idx !== this.lastPhase) {
      this.lastPhase = phase.idx;
      this.phaseListeners.forEach(function (fn) { fn(phase.idx); });
    }
  };

  MotionPlayer.prototype.renderFrame = function (now) {
    const m = MOTIONS[this.motionKey] || MOTIONS.badminton_serve;
    const t = this.progress;
    this.updateHud(t, this.getPhaseInfo(t));
    if (!this.renderer) return;

    const T = this.tmp;
    const a = this.athlete;
    const smp = sampleMotion(m, t);
    applyPose(a, smp.pose, T.a);
    a.ribbon.rotation.z = 0.25 + Math.sin(now * 0.009) * 0.3;
    a.ribbon.rotation.y = Math.sin(now * 0.006) * 0.25;

    if (this.ballObj) {
      if (smp.a.ball && smp.b.ball) {
        this.resolveBall(smp.a.ball, T.b1);
        this.resolveBall(smp.b.ball, T.b2);
        T.bp.lerpVectors(T.b1, T.b2, smp.u);
        if (smp.b.arc) T.bp.y += Math.sin(Math.PI * smp.u) * smp.b.arc;
        T.vel.subVectors(T.bp, this.ballObj.position);
        this.ballObj.visible = true;
        this.ballObj.position.copy(T.bp);
        if (this.ballKind === "shuttle" || this.ballKind === "kickshuttle") {
          if (T.vel.lengthSq() > 0.00004) {
            T.look.copy(T.bp).add(T.vel);
            this.ballObj.lookAt(T.look);
          }
        } else {
          this.ballObj.rotation.z -= T.vel.x * 5;
          this.ballObj.rotation.x += T.vel.z * 5;
        }
        const tv = this.trail.length >= 30 ? this.trail.shift() : new THREE.Vector3();
        tv.copy(T.bp);
        this.trail.push(tv);
      } else {
        this.ballObj.visible = false;
      }
    }

    for (let i = 0; i < this.ghosts.length; i++) {
      const gh = this.ghosts[i];
      const idx = this.trail.length - 1 - (i + 1) * 2;
      if (m.noTrail || !this.ballObj || !this.ballObj.visible || idx < 0) {
        gh.visible = false;
        continue;
      }
      gh.position.copy(this.trail[idx]);
      gh.visible = gh.position.distanceTo(this.ballObj.position) > 0.06;
    }

    const isRelay = m.props === "ath_relay_up" || m.props === "ath_relay_down";
    const activeNode = this.sportId === "badminton"
      ? a.racketHead
      : (this.sportId === "football" || this.sportId === "shuttlecock" || (this.sportId === "athletics" && !isRelay) ? a.RL.top : a.R.hand);
    const lv = this.limbTrail.length >= 22 ? this.limbTrail.shift() : new THREE.Vector3();
    activeNode.getWorldPosition(lv);
    this.limbTrail.push(lv);
    if (this.ballRibbon) this.updateRibbon(this.ballRibbon, (!m.noTrail && this.ballObj && this.ballObj.visible) ? this.trail : []);
    if (this.limbRibbon) this.updateRibbon(this.limbRibbon, (!m.noTrail && t > 0.22 && t < 0.78) ? this.limbTrail : []);

    if (!m.noImpact) {
      if (Array.isArray(m.impacts) && m.impacts.length) {
        if (t < m.impacts[0] - 0.04) this.lastImpactIdx = -1;
        for (let ii = 0; ii < m.impacts.length; ii++) {
          if (ii > this.lastImpactIdx && t >= m.impacts[ii] - 0.02 && t <= m.impacts[ii] + 0.04) {
            this.lastImpactIdx = ii;
            const hitPosMulti = (this.ballObj && this.ballObj.visible) ? this.ballObj.position : lv;
            this.triggerShockwave(hitPosMulti);
          }
        }
      } else {
        if (t < 0.44) this.impactFired = false;
        if (!this.impactFired && t >= 0.48 && t <= 0.56) {
          this.impactFired = true;
          const hitPos = (this.ballObj && this.ballObj.visible) ? this.ballObj.position : lv;
          this.triggerShockwave(hitPos);
        }
      }
    }
    this.stepShockwave(this.lastDt || 0.016);

    this.rings.forEach(function (ring, i) {
      const s = 1 + Math.sin(now * 0.006 + i * 1.4) * 0.08;
      ring.scale.set(s, s, s);
    });

    this.focusX = smp.pose.x + 0.7;
    this.focusZ = (smp.pose.z || 0) * 0.55;
    this.spot.target.position.set(smp.pose.x, 0.8, smp.pose.z || 0);
    this.updateCamera(t);
    this.camera.updateMatrixWorld();

    const show = this.showAngles;
    const keys = Object.keys(this.arcs);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const obj = this.arcs[k];
      const on = show && m.angles.indexOf(k) !== -1;
      obj.group.visible = on;
      if (!on) {
        obj.el.style.display = "none";
        continue;
      }
      if (k === "elbow") {
        this.updateArc(obj, a.R.sh.getWorldPosition(T.a), a.R.el.getWorldPosition(T.b), a.R.hand.getWorldPosition(T.c), 0.13);
      } else if (k === "knee") {
        this.updateArc(obj, a.RL.hp.getWorldPosition(T.a), a.RL.kn.getWorldPosition(T.b), a.RL.an.getWorldPosition(T.c), 0.15);
      } else if (k === "hip") {
        this.updateArc(obj, a.neck.getWorldPosition(T.a), a.RL.hp.getWorldPosition(T.b), a.RL.kn.getWorldPosition(T.c), 0.17);
      } else {
        a.torso.getWorldPosition(T.b);
        T.c.copy(T.b).add(T.up);
        this.updateArc(obj, a.neck.getWorldPosition(T.a), T.b, T.c, 0.24);
      }
    }

    this.renderer.render(this.scene, this.camera);

    for (let i = 0; i < keys.length; i++) {
      const obj = this.arcs[keys[i]];
      if (obj.group.visible && obj.labelPos) this.placeLabel(obj.el, obj.labelPos);
    }
  };

  MotionPlayer.prototype.updateCamera = function (t) {
    const v = this.view;
    const g = this.viewGoal;
    let zoomOffset = 0;
    if (!this.isUserDragging && typeof t === "number" && t >= 0.38 && t <= 0.64) {
      zoomOffset = -0.68 * Math.sin(((t - 0.38) / 0.26) * Math.PI);
    }
    const targetRadius = Math.max(2.6, g.radius + zoomOffset);
    v.theta += (g.theta - v.theta) * 0.08;
    v.phi += (g.phi - v.phi) * 0.08;
    v.radius += (targetRadius - v.radius) * 0.08;
    this.target.x += (this.focusX - this.target.x) * 0.08;
    this.target.z += ((this.focusZ || 0) - this.target.z) * 0.08;
    const sp = Math.sin(v.phi);
    this.camera.position.set(
      this.target.x + v.radius * sp * Math.sin(v.theta),
      this.target.y + v.radius * Math.cos(v.phi),
      this.target.z + v.radius * sp * Math.cos(v.theta)
    );
    this.camera.lookAt(this.target);
  };

  MotionPlayer.prototype.startLoop = function () {
    const self = this;
    const step = function (ts) {
      if (document.hidden || !self.inView) {
        self.lastTs = null;
        self.rafId = window.requestAnimationFrame(step);
        return;
      }
      if (self.lastRenderTs && (ts - self.lastRenderTs) < 26 && !self.isUserDragging && !self.needsRender) {
        self.rafId = window.requestAnimationFrame(step);
        return;
      }
      if (self.lastTs == null) self.lastTs = ts;
      const dt = Math.min(0.08, (ts - self.lastTs) / 1000);
      self.lastTs = ts;
      self.lastDt = dt;
      if (self.playing) {
        const curM = MOTIONS[self.motionKey] || MOTIONS.badminton_serve;
        const dur = curM.duration || DURATION;
        self.progress += (dt * self.speed) / dur;
        if (self.progress >= 1) {
          self.progress = 0;
          self.trail = [];
          self.limbTrail = [];
          self.impactFired = false;
          self.lastImpactIdx = -1;
        }
        self.needsRender = true;
      }
      const camMoving = self.isUserDragging ||
        Math.abs(self.view.theta - self.viewGoal.theta) > 0.002 ||
        Math.abs(self.view.phi - self.viewGoal.phi) > 0.002 ||
        Math.abs(self.view.radius - self.viewGoal.radius) > 0.015;
      if (self.needsRender || camMoving) {
        self.needsRender = false;
        self.lastRenderTs = ts;
        self.renderFrame(ts);
      }
      self.rafId = window.requestAnimationFrame(step);
    };
    this.rafId = window.requestAnimationFrame(step);
  };

  MotionPlayer.prototype.destroy = function () {
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    if (this.viewObserver) this.viewObserver.disconnect();
  };

  const BADMINTON_CURRICULUM_FLAG = "sportcoach_badminton_10_v1";

  const BADMINTON_PRESETS_10 = [
    { key: "badminton_grip", sportId: "badminton", label: "Cầu lông — Bài 1: Cầm vợt & tư thế chuẩn bị" },
    { key: "badminton_footwork", sportId: "badminton", label: "Cầu lông — Bài 2: Di chuyển bước đơn & bước ghép 4 góc" },
    { key: "badminton_serve_short", sportId: "badminton", label: "Cầu lông — Bài 3: Giao cầu thấp gần sát mép lưới" },
    { key: "badminton_serve_high", sportId: "badminton", label: "Cầu lông — Bài 4: Giao cầu cao sâu thuận tay" },
    { key: "badminton_clear", sportId: "badminton", label: "Cầu lông — Bài 5: Đánh cầu cao thuận tay (phông cầu)" },
    { key: "badminton_lift", sportId: "badminton", label: "Cầu lông — Bài 6: Đánh cầu thấp tay thuận tay (bung cầu)" },
    { key: "badminton_backhand", sportId: "badminton", label: "Cầu lông — Bài 7: Đánh cầu trái tay cơ bản" },
    { key: "badminton_drop_net", sportId: "badminton", label: "Cầu lông — Bài 8: Bỏ nhỏ sát lưới" },
    { key: "badminton_smash", sportId: "badminton", label: "Cầu lông — Bài 9: Đập cầu cơ bản (smash)" },
    { key: "badminton_rally", sportId: "badminton", label: "Cầu lông — Bài 10: Phối hợp giao – phông – bỏ nhỏ" }
  ];

  const BADMINTON_LESSONS_10 = [
    {
      id: "ls_bad_1", sportId: "badminton", motionKey: "badminton_grip", title: "Bài 1: Cầm vợt & tư thế chuẩn bị", level: "Cơ bản", duration: "Tuần 1 • 2 tiết / tuần",
      summary: "Làm chủ cách cầm vợt thuận tay chữ V, đổi nhanh sang cầm trái tay tỳ ngón cái thả lỏng cổ tay và đứng hạ trọng tâm chờ cầu chuẩn.",
      steps: [
        { title: "Pha 1: Cầm vợt thuận tay chữ V", jointAngle: "Khuỷu tay gập 106°, gối chùng 28°", centerOfGravity: "Đứng hai chân rộng hơn vai, dồn đều lên nửa bàn chân trước", breathing: "Hít thở đều, thả lỏng vai và các ngón tay", detail: "Đặt khe chữ V giữa ngón cái và ngón trỏ dọc sống cán vợt như bắt tay, ba ngón còn lại ôm nhẹ tạo độ linh hoạt cho cổ tay.", commonMistake: "Nắm chặt vợt như cầm chảo khiến cổ tay bị cứng khi đánh.", fix: "Giữ lực nắm khoảng 30% khi chờ cầu, chỉ siết chặt ngay lúc chạm cầu." },
        { title: "Pha 2: Đổi sang cầm vợt trái tay", jointAngle: "Ngón cái tỳ phẳng cạnh vát lớn, đầu vợt ngang ngực", centerOfGravity: "Giữ trọng tâm thấp ổn định, xoay nhẹ vai", breathing: "Thở nhẹ, tránh gồng cổ tay lúc xoay cán vợt", detail: "Dùng ngón cái và ngón trỏ xoay nhẹ cán vợt để đốt ngón cái tỳ thẳng lên mặt rộng phía sau cán, sẵn sàng đẩy lực trái tay.", commonMistake: "Quên chuyển ngón cái khi đổi sang trái tay làm cú đánh yếu.", fix: "Tập luân phiên xoay thuận – trái tay 20 lần trước gương HUD." },
        { title: "Pha 3: Nhún tách chân (Split-step) chờ cầu", jointAngle: "Thân đổ trước 14°, vợt nâng trước mặt", centerOfGravity: "Hạ hông đàn hồi, gót chân hơi nhấc khỏi mặt sân", breathing: "Hít ngắn trước khi nhún để phản xạ tức thì", detail: "Thực hiện cú bật nhẹ tách chân (split-step) đúng nhịp đối thủ chạm cầu, giữ đầu vợt cao để xuất phát nhanh về cả 4 góc sân.", commonMistake: "Đứng thẳng cứng cả bàn chân và buông thõng đầu vợt.", fix: "Luôn nhấc nhẹ gót chân và giữ mặt vợt cao tối thiểu ngang ngực." }
      ],
      mistakes: [
        { mistake: "Cầm vợt kiểu chảo làm mặt vợt không xoay được khi đánh góc khó", fix: "Kiểm tra sống cán vợt nằm thẳng khe chữ V ngón cái – ngón trỏ." },
        { mistake: "Hạ đầu vợt thấp quá thắt lưng khi chờ cầu", fix: "Nâng khuỷu tay hơi tách thân và hướng đầu vợt chéo lên trước ngực." }
      ],
      criteria: [
        { label: "Cầm vợt thuận tay chữ V và trái tay tỳ ngón cái đúng kỹ thuật", maxPoints: 4 },
        { label: "Tư thế hạ trọng tâm, thả lỏng vai và nâng đầu vợt chuẩn", maxPoints: 3 },
        { label: "Chuyển đổi thuận – trái tay và split-step linh hoạt", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_2", sportId: "badminton", motionKey: "badminton_footwork", title: "Bài 2: Di chuyển bước đơn & bước ghép", level: "Cơ bản", duration: "Tuần 2 • 2 tiết / tuần",
      summary: "Luyện kỹ thuật di chuyển từ điểm trung tâm ra đủ 4 góc sân (2 góc trước lưới, 2 góc cuối sân) bằng bước đơn – bước ghép và hồi vị nhanh.",
      steps: [
        { title: "Pha 1: Bước đơn tiến ra 2 góc trước lưới", jointAngle: "Gối chân thuận chùng 74° khi chồm lưới", centerOfGravity: "Đổ trọng tâm về trước, gót chân chạm sàn trước rồi đến mũi chân", breathing: "Thở ra gọn lúc vươn tay chạm điểm góc sân", detail: "Từ chữ T trung tâm, bật tách chân và bước dài chân thuận hướng thẳng ra góc phải hoặc góc trái sát lưới, tay trái vung ra sau giữ thăng bằng.", commonMistake: "Đầu gối vượt quá xa mũi chân hoặc bước chân không thuận lên cuối.", fix: "Luôn kết thúc cú chồm bằng chân thuận, mũi chân thẳng hướng di chuyển." },
        { title: "Pha 2: Bước ghép lùi ra 2 góc cuối sân", jointAngle: "Gối giữ chùng nhẹ 35°–44°, không nhấp nhô đầu", centerOfGravity: "Dồn lực chân sau làm trụ đạp bật", breathing: "Hít vào đều khi lùi ngang thân", detail: "Xoay ngang thân và dùng bước ghép (chasse) trượt sát mặt sân ra góc phải và góc trái cuối sân, giữ khoảng cách chân không bắt chéo gây vấp.", commonMistake: "Chạy lùi thẳng lưng dễ ngã ngửa và mất lực xoay hông.", fix: "Luôn xoay ngang vai hướng lưới trước khi thực hiện bước ghép lùi." },
        { title: "Pha 3: Đạp gót hồi vị về trung tâm sân", jointAngle: "Thu về tư thế gối chùng 30° cân bằng", centerOfGravity: "Trở lại điểm chữ T sau mỗi pha xử lý", breathing: "Điều hòa nhịp thở trong bước hồi vị", detail: "Ngay sau khi chạm cầu ở bất kỳ góc nào, đạp mạnh bàn chân trụ đẩy người quay về trung tâm và khép lại bằng nhịp split-step.", commonMistake: "Đứng lại góc sân nhìn cầu sau khi đánh.", fix: "Tập liên hoàn 4 góc theo nón đánh dấu và luôn về chạm tâm sân." }
      ],
      mistakes: [
        { mistake: "Nhảy quá cao khi di chuyển làm tốn sức và chậm nhịp", fix: "Lướt thấp trọng tâm, giữ đầu gần như di chuyển trên một đường ngang." },
        { mistake: "Đặt sai chân cuối khi lên lưới gây đau gối và khó lùi về", fix: "Giữ mũi chân phải thẳng góc lưới và chạm gót trước khi chồm lunge." }
      ],
      criteria: [
        { label: "Di chuyển bước đơn lên 2 góc trước đúng trụ chân thuận", maxPoints: 3 },
        { label: "Bước ghép lùi 2 góc cuối sân mượt, không vấp chéo chân", maxPoints: 4 },
        { label: "Hồi vị nhanh về trung tâm sân sau mỗi góc", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_3", sportId: "badminton", motionKey: "badminton_serve_short", title: "Bài 3: Giao cầu thấp gần", level: "Cơ bản", duration: "Tuần 3 • 2 tiết / tuần",
      summary: "Thực hiện cú giao cầu thấp sát mép trên lưới với điểm tiếp xúc dưới thắt lưng (dưới 1.15m), đưa cầu rơi gọn ngay sau vạch giao cầu ngắn đối phương.",
      steps: [
        { title: "Pha 1: Tư thế chuẩn bị sát vạch giao ngắn", jointAngle: "Khuỷu tay gập 108°, đầu vợt chúc xuống", centerOfGravity: "Chân thuận bước trước, dồn 60% trọng lượng chân trước", breathing: "Hít sâu chậm rãi, thả lỏng vai và mắt nhìn mép lưới", detail: "Đứng cách vạch giao cầu ngắn 20–30cm, cầm vợt kiểu trái tay hoặc thuận tay nhẹ, tay trái cầm đầu lông cầu ngay trước mặt vợt.", commonMistake: "Giữ cầu quá sát thân hoặc đầu vợt hướng ngang cao quá quy định.", fix: "Duỗi nhẹ tay cầm cầu ra trước, giữ toàn bộ quả cầu thấp hơn 1.15m." },
        { title: "Pha 2: Đẩy cầu gọn dưới thắt lưng", jointAngle: "Điểm chạm dưới 1.15m, khóa cổ tay ổn định", centerOfGravity: "Giữ yên trục thân, không nhún giật mạnh", breathing: "Thở ra nhẹ êm đúng khoảnh khắc đẩy cầu", detail: "Đẩy vợt bằng một nhịp ngắn mượt từ cẳng tay, tuyệt đối không vung mạnh hay quất cổ tay để kiểm soát cầu bay sát mép trên lưới.", commonMistake: "Đánh giật cổ tay làm cầu bổng cao dễ bị đối phương chụp cầu.", fix: "Cảm nhận động tác đẩy êm và rút ngắn biên độ vung vợt sau khi chạm." },
        { title: "Pha 3: Cầu lướt lưới & Giữ vợt bắt lưới", jointAngle: "Đầu vợt giữ cao trước ngực, gối chùng sẵn sàng", centerOfGravity: "Sẵn sàng lao ngang hoặc lên bắt pha trả cầu", breathing: "Thở đều quan sát phản xạ đối thủ", detail: "Kiểm soát quỹ đạo cầu chỉ vượt mép trên lưới 5–10cm rồi rơi chúc xuống sát vạch giao ngắn bên kia; giữ nguyên đầu vợt cao.", commonMistake: "Hạ vợt ngay sau khi giao khiến bị động trước cú đẩy lưới.", fix: "Nâng ngay vợt lên ngang vai ngay khi cầu vừa rời mặt vợt." }
      ],
      mistakes: [
        { mistake: "Cầu chạm lưới do điểm đẩy quá thấp hoặc mặt vợt mở chưa đủ", fix: "Mở nhẹ mặt vợt khoảng 10° và ngắm đích cao hơn băng trắng 5–10cm." },
        { mistake: "Giẫm vạch giao cầu hoặc nhấc chân sớm phạm luật", fix: "Giữ cả hai bàn chân tiếp xúc mặt sân cho đến khi vợt chạm cầu." }
      ],
      criteria: [
        { label: "Đứng đúng ô, không giẫm vạch và điểm chạm dưới 1.15m", maxPoints: 3 },
        { label: "Biên độ đẩy vợt ngắn gọn, không vung giật mạnh", maxPoints: 4 },
        { label: "Cầu bay sát mép trên lưới và rơi sát vạch giao ngắn", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_4", sportId: "badminton", motionKey: "badminton_serve_high", title: "Bài 4: Giao cầu cao sâu thuận tay", level: "Cơ bản", duration: "Tuần 4 • 2 tiết / tuần",
      summary: "Phát lực vòng cung tạo quỹ đạo cầu bay thật cao và rơi thẳng đứng xuống sát vạch cuối ô nhận cầu trong thi đấu đánh đơn.",
      steps: [
        { title: "Pha 1: Đứng lùi ô đơn & Kéo vợt tích lực", jointAngle: "Chân trái trước, vai trái hướng lưới, gối chùng 14°", centerOfGravity: "Dồn 65% trọng lượng lên chân sau", breathing: "Hít sâu mở ngực khi đưa vợt vòng ra sau", detail: "Đứng cách đường trung tâm và lùi sau vạch giao ngắn khoảng 1.2m, cầm vợt chữ V kéo tay phải sâu ra sau, tay trái cầm cầu ngang ngực.", commonMistake: "Đứng quá sát lưới làm cầu dễ bay ra ngoài vạch cuối sân.", fix: "Lùi vị trí đứng về gần giữa ô giao cầu đơn." },
        { title: "Pha 2: Thả cầu & Vung vòng cung phát lực", jointAngle: "Điểm chạm dưới thắt lưng, xoay cẳng tay mạnh", centerOfGravity: "Chuyển mượt trọng tâm từ chân sau sang chân trước", breathing: "Thở ra dứt khoát lúc vợt tiếp xúc đáy cầu", detail: "Thả cầu rơi tự do (không tung lên), vung vợt vòng cung dài từ sau ra trước kết hợp xoay cẳng tay và cổ tay đưa cầu bay cao vút.", commonMistake: "Tung cầu lên cao hoặc đánh cầu ngang bụng phạm luật.", fix: "Thả rơi nhẹ và đánh khi cầu cách mặt sân khoảng 70–85cm." },
        { title: "Pha 3: Vung theo đà & Về tư thế trung tâm", jointAngle: "Đầu vợt vung hết đà qua vai trái", centerOfGravity: "Đều hai chân, di chuyển nhẹ về chữ T", breathing: "Hít đều chuẩn bị đón pha phông hoặc đập cầu", detail: "Để đầu vợt đi hết quán tính qua vai trái nhằm tối đa độ cao và độ sâu, sau đó thu vợt về trước ngực quan sát điểm rơi cuối sân.", commonMistake: "Hãm vợt đột ngột ngay sau khi chạm làm cầu bị ngắn giữa sân.", fix: "Hoàn thành trọn vòng vung vợt lên cao qua vai không thuận." }
      ],
      mistakes: [
        { mistake: "Cầu bay thấp và non giữa sân tạo cơ hội cho đối thủ đập", fix: "Tăng độ mở góc đánh hướng lên cao và xoay cẳng tay dứt khoát hơn." },
        { mistake: "Đánh trượt cầu do thả cầu quá xa thân người", fix: "Thả cầu thẳng xuống phía trước mũi chân thuận cách thân một sải tay." }
      ],
      criteria: [
        { label: "Tư thế đứng chếch, cầm vợt chữ V và thả cầu đúng điểm", maxPoints: 3 },
        { label: "Chuyển trọng tâm mượt và phát lực xoay cẳng tay mạnh", maxPoints: 4 },
        { label: "Quỹ đạo cầu cao hình vòng cung rơi cuối ô nhận cầu", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_5", sportId: "badminton", motionKey: "badminton_clear", title: "Bài 5: Đánh cầu cao thuận tay (phông cầu)", level: "Trung bình", duration: "Tuần 5 • 2 tiết / tuần",
      summary: "Chuẩn hóa chuỗi động lực xoay hông – kéo khuỷu – điểm chạm trước trên đầu để phông cầu cao sâu ép đối thủ lùi sát cuối sân.",
      steps: [
        { title: "Pha 1: Xoay hông & Kéo khuỷu tay tích lực", jointAngle: "Gối chùng 38°–44°, tay trái chỉ hướng cầu", centerOfGravity: "Lùi sau điểm rơi, dồn 65% trọng tâm chân phải", breathing: "Hít sâu căng lồng ngực tạo tư thế giương cung", detail: "Di chuyển ra sau cầu, xoay hông vuông góc lưới, tay trái giơ cao căn quỹ đạo cầu còn tay phải kéo khuỷu lên cao ra sau gáy.", commonMistake: "Đứng thẳng mặt hướng lưới đánh cầu nên thiếu lực xoay thân.", fix: "Luôn xoay vai không thuận hướng lưới và hạ thấp khuỷu tay phải sau lưng." },
        { title: "Pha 2: Dẫn khuỷu & Chạm cầu trước, trên đầu", jointAngle: "Tay đánh vươn cao 162°, xoay cẳng tay vào trong", centerOfGravity: "Xoay bật hông chuyển lực từ chân sau ra chân trước", breathing: "Thở mạnh bùng nổ đúng khoảnh khắc chạm cầu", detail: "Đẩy hông xoay trước, kéo khuỷu tay dẫn lên rồi duỗi thẳng cánh tay chạm cầu ở điểm cao chếch trước trán, phóng cầu bổng theo góc ~40°.", commonMistake: "Để cầu rơi sau đầu mới đánh làm cầu đi yếu và thấp.", fix: "Chủ động lùi sớm 1 nhịp để đón cầu luôn nằm phía trước trán." },
        { title: "Pha 3: Đổi chân theo đà & Hồi vị giữa sân", jointAngle: "Vợt quét chéo hông trái, gối thu về 20°", centerOfGravity: "Bước chân phải tiến về phía trước theo đà", breathing: "Thở đều ổn định nhịp tim", detail: "Cho vợt đi theo đà chéo xuống bên hông trái (không dừng cứng), đổi bước chân phải về trước lấy đà hồi vị trung tâm sân.", commonMistake: "Đánh xong quặt vợt ngược lại bên phải gây căng khớp vai.", fix: "Để cánh tay quét tự nhiên sang phía hông trái." }
      ],
      mistakes: [
        { mistake: "Chỉ dùng lực cánh tay mà quên xoay hông – vai", fix: "Tập chậm chuỗi nhịp: Hông xoay → Vai mở → Khuỷu dẫn → Cẳng tay xoay." },
        { mistake: "Cầu bay ra ngoài vạch cuối sân do mặt vợt ngửa quá nhiều", fix: "Đóng nhẹ mặt vợt ở thời điểm chạm cầu bằng động tác xoay cẳng tay." }
      ],
      criteria: [
        { label: "Lùi sau điểm rơi, xoay hông và kéo khuỷu tay đúng tư thế", maxPoints: 3 },
        { label: "Điểm chạm cầu cao phía trước trán và xoay cẳng tay gọn", maxPoints: 4 },
        { label: "Cầu bay cao sâu về cuối sân và hồi vị trung tâm nhanh", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_6", sportId: "badminton", motionKey: "badminton_lift", title: "Bài 6: Đánh cầu thấp tay thuận tay (bung cầu)", level: "Trung bình", duration: "Tuần 6 • 2 tiết / tuần",
      summary: "Hạ gối chồm sâu đón cầu rơi gần lưới, hất nhẹ cổ tay dứt khoát đẩy cầu bổng qua đầu đối thủ về cuối sân để thoát thế bị động.",
      steps: [
        { title: "Pha 1: Chồm sâu hạ gối tiếp cận cầu", jointAngle: "Gối chân thuận gập 78°–80°, thân đổ trước 24°", centerOfGravity: "Hạ thấp hông, giữ lưng thẳng, chân sau duỗi cân bằng", breathing: "Hít vào khi bước dài lên lưới", detail: "Khi cầu rơi thấp sát lưới, bước lao dài chân thuận, hạ thấp trọng tâm sao cho đầu gối và mắt vợt hạ thấp ngang tầm cầu.", commonMistake: "Cúi gập lưng mà không hạ gối khiến mất thăng bằng và khó phát lực.", fix: "Giữ cột sống thẳng và hạ trọng tâm chủ yếu bằng cách gập khớp gối." },
        { title: "Pha 2: Hất cổ tay đẩy cầu bổng qua đầu", jointAngle: "Cẳng tay duỗi, cổ tay búng ngược dứt khoát từ dưới lên", centerOfGravity: "Giữ trụ vững trên chân thuận ở thời điểm chạm cầu", breathing: "Thở ra gọn khi hất cổ tay phát lực", detail: "Đón cầu phía trước mũi chân thuận, giữ mặt vợt hơi ngửa, dùng cú búng gọn của cẳng tay và cổ tay hất cầu bay cao vút qua tầm với đối thủ.", commonMistake: "Vung cả cánh tay quá dài làm lộ ý đồ và cầu dễ bay ra ngoài.", fix: "Giữ cánh tay ổn định, dồn lực vào pha xoay cẳng tay – búng cổ tay." },
        { title: "Pha 3: Đạp gót bật lùi phòng thủ", jointAngle: "Đạp duỗi gối chân thuận, thu về 26° ở tâm sân", centerOfGravity: "Đẩy ngược trọng tâm về điểm chữ T", breathing: "Thở đều sẵn sàng đón cú đập cầu", detail: "Đạp mạnh chân thuận lùi nhanh về trung tâm sân theo đường thẳng, nâng vợt ngang ngực ở tư thế phòng thủ thấp.", commonMistake: "Đứng nán lại sát lưới sau khi bung cầu cao cho đối thủ đập.", fix: "Lùi nhanh 2 bước ghép ngay khi cầu vừa bay lên cao." }
      ],
      mistakes: [
        { mistake: "Bung cầu quá thấp giữa sân để đối phương đập trực diện", fix: "Ngắm quỹ đạo cầu bay cao sát trần nhà thi đấu về gần vạch cuối." },
        { mistake: "Vợt chạm lưới sau khi hất cầu", fix: "Dừng cổ tay gọn ngay phía trước lưới, không đưa thân lao quá đà." }
      ],
      criteria: [
        { label: "Bước chồm hạ gối sâu, lưng thẳng và giữ thăng bằng tốt", maxPoints: 3 },
        { label: "Hất gọn cổ tay đẩy cầu bổng qua đầu đối thủ", maxPoints: 4 },
        { label: "Cầu rơi sâu cuối sân và đạp gót lùi phòng thủ kịp thời", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_7", sportId: "badminton", motionKey: "badminton_backhand", title: "Bài 7: Đánh cầu trái tay cơ bản", level: "Trung bình", duration: "Tuần 7 • 2 tiết / tuần",
      summary: "Xoay ngón cái tỳ cạnh vát cán vợt, dẫn động khuỷu tay và bật cẳng tay gọn gàng để xử lý các đường cầu sang phía trái thân.",
      steps: [
        { title: "Pha 1: Xoay vai & Đổi cầm vợt trái tay", jointAngle: "Vai phải xoay hướng lưới, khuỷu tay gập 88°–102°", centerOfGravity: "Bước chân thuận chéo sang trái làm trụ", breathing: "Hít vào khi xoay vai thu vợt", detail: "Xoay nhanh vai thuận về phía lưới, chuyển ngón cái tỳ phẳng lên cạnh vát lớn cán vợt, đưa khuỷu tay phải lên trước dẫn hướng.", commonMistake: "Giữ nguyên cầm vợt thuận tay để đánh trái tay làm cầu đi yếu và lệch.", fix: "Tập phản xạ tỳ ngón cái lên cạnh vát ngay khi xoay vai sang trái." },
        { title: "Pha 2: Dẫn động cẳng tay & Búng ngón cái", jointAngle: "Khuỷu bật mở 166°, xoay cẳng tay ra ngoài", centerOfGravity: "Chân phải trụ chắc, giữ trục vai ổn định", breathing: "Thở ra dứt khoát lúc bật mặt vợt chạm cầu", detail: "Từ điểm khuỷu tay giơ trước, bật nhanh cẳng tay ra ngoài kết hợp lực đẩy mạnh của ngón cái và cổ tay để đưa cầu bay căng qua lưới.", commonMistake: "Vung thẳng cả cánh tay từ vai như quét ngang thiếu độ búng.", fix: "Giữ khuỷu tay làm bản lề và tạo lực chủ yếu từ cẳng tay + ngón cái." },
        { title: "Pha 3: Hãm đà gọn & Đổi về cầm thuận tay", jointAngle: "Thu vợt về trung tâm, xoay mặt vợt về chữ V", centerOfGravity: "Đạp chân phải bật quay lại giữa sân", breathing: "Thở đều quan sát đường cầu trả", detail: "Hãm nhẹ cổ tay ngay sau cú bật (không vung quá dài ra sau lưng), lập tức xoay cán vợt về cầm thuận tay chữ V và hồi vị tâm sân.", commonMistake: "Quên xoay lại cầm vợt thuận tay sau khi đánh trái tay.", fix: "Gắn thói quen xoay về chữ V đồng thời với bước chân hồi vị." }
      ],
      mistakes: [
        { mistake: "Đánh cầu khi còn ở phía sau thân người làm mất góc quan sát", fix: "Bước sớm sang trái để chạm cầu ở ngang hoặc chếch trước vai phải." },
        { mistake: "Gồng cứng cổ tay khiến cầu không bay được qua lưới", fix: "Thả lỏng các ngón tay khi co khuỷu, chỉ siết búng ngón cái lúc chạm." }
      ],
      criteria: [
        { label: "Xoay ngón cái tỳ cạnh vát cán vợt trái tay chuẩn", maxPoints: 3 },
        { label: "Dẫn khuỷu tay, bật mở cẳng tay và phát lực ngón cái gọn", maxPoints: 4 },
        { label: "Cầu qua lưới đúng hướng và hồi vị về cầm chữ V nhanh", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_8", sportId: "badminton", motionKey: "badminton_drop_net", title: "Bài 8: Bỏ nhỏ sát lưới", level: "Trung bình", duration: "Tuần 8 • 2 tiết / tuần",
      summary: "Vươn tay sát lưới, mở nhẹ mặt vợt và hãm lực tinh tế để cầu chỉ nhấc khẽ qua mép lưới rồi rơi thẳng đứng sát lưới bên kia.",
      steps: [
        { title: "Pha 1: Bước lướt êm & Vươn cao tay sát lưới", jointAngle: "Gối chùng 64°–70°, cánh tay vươn dài", centerOfGravity: "Chân thuận chạm gót trước, thân giữ cân bằng êm", breathing: "Hít nhẹ, giữ cổ tay và ngón tay cực kỳ thả lỏng", detail: "Phán đoán sớm pha cầu ngắn, bước lướt nhẹ lên sát lưới và đón cầu ở điểm cao nhất có thể thay vì đợi cầu rơi xuống thấp.", commonMistake: "Đợi cầu rơi sát đất mới bước lên nên phải hất cầu bổng dễ bị bắt bài.", fix: "Chủ động tiến nhanh để chạm cầu gần ngang mép trên lưới." },
        { title: "Pha 2: Mở mặt vợt nhẹ & Hãm lực chạm cầu", jointAngle: "Mặt vợt mở ngửa ~38°, không vung cổ tay mạnh", centerOfGravity: "Ổn định tĩnh trục vai khi tiếp xúc cầu", breathing: "Nín nhẹ hoặc thở rất êm để kiểm soát cảm giác tay", detail: "Giữ mặt vợt mở nhẹ song song mặt sàn và hơi thu hoặc cắt lướt cực nhẹ ngang đế cầu nhằm triệt tiêu lực, đưa cầu lăn sát băng trắng.", commonMistake: "Gồng cổ tay đẩy cầu quá mạnh làm cầu bay cao hoặc sâu ra giữa sân.", fix: "Nắm lỏng cán vợt bằng đầu ngón tay để hãm bớt độ nảy." },
        { title: "Pha 3: Cầu rơi sát lưới & Bật lùi chờ bung cầu", jointAngle: "Đầu vợt giữ cao trên lưới, chân thu nhanh", centerOfGravity: "Đạp nhẹ mũi/gót chân lùi nửa bước cảnh giác", breathing: "Thở đều đọc động tác của đối thủ", detail: "Cầu vừa qua mép trên lưới liền rơi chúc sát chân lưới bên kia; giữ vợt cao đề phòng đối thủ bỏ nhỏ lại và sẵn sàng lùi nếu họ bung cầu.", commonMistake: "Vung vợt chạm vào lưới gây mất điểm trực tiếp.", fix: "Kiểm soát khoảng cách bước cuối cách chân lưới ít nhất một cánh tay." }
      ],
      mistakes: [
        { mistake: "Cầu bay quá cao trên lưới dễ bị đối thủ vồ cầu ghi điểm", fix: "Hạ lực chạm và tập cảm giác đưa cầu sượt sát băng trắng 3–5cm." },
        { mistake: "Vợt vượt qua mặt phẳng lưới chạm cầu khi chưa sang sân", fix: "Chỉ tiếp xúc cầu khi quả cầu đã hoàn toàn qua phía sân của mình." }
      ],
      criteria: [
        { label: "Đón cầu sớm ở điểm cao sát lưới với bước lướt êm", maxPoints: 3 },
        { label: "Mở mặt vợt nhẹ và hãm lực tinh tế không đẩy bổng", maxPoints: 4 },
        { label: "Cầu rơi sát chân lưới bên kia, không phạm lỗi chạm lưới", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_9", sportId: "badminton", motionKey: "badminton_smash", title: "Bài 9: Đập cầu cơ bản (smash)", level: "Nâng cao", duration: "Tuần 9 • 2 tiết / tuần",
      summary: "Chụm lực thân trên, bật nhảy tạo cánh cung và gập cổ tay dứt khoát ép quỹ đạo cầu cắm dốc uy lực xuống sân đối phương.",
      steps: [
        { title: "Pha 1: Xoay ngang & Nhún bật tạo cánh cung", jointAngle: "Gối nhún 105°, tay trái chỉ hướng cầu", centerOfGravity: "Hạ thấp hông tích lực bật nhảy hai chân", breathing: "Hít sâu căng lồng ngực lúc kéo khuỷu tay ra sau", detail: "Di chuyển ra sau điểm rơi cầu, xoay hông vuông góc lưới, nhún sâu hai gối và bật nhảy kéo lưng hơi uốn cánh cung tích tụ năng lượng.", commonMistake: "Đứng thẳng mặt lưới bật nhảy khiến thiếu lực xoay hông.", fix: "Luôn xoay vai không thuận về lưới trước khi bật nhảy." },
        { title: "Pha 2: Chụm lực thân trên & Gập cổ tay Smash", jointAngle: "Tay đánh duỗi 172° trên đỉnh đầu, cổ tay gập nhanh", centerOfGravity: "Đỉnh điểm trên không, gập cơ bụng truyền lực", breathing: "Thở mạnh bùng nổ ngay lúc mặt vợt ép cầu", detail: "Đón cầu ở điểm cao nhất phía trước trán khoảng 25cm, gập bụng chụm lực thân trên, xoay mạnh cẳng tay và gập cổ tay ép cầu cắm dốc qua lưới.", commonMistake: "Đánh cầu phía sau đầu làm cầu bay bổng hoặc ra ngoài.", fix: "Chủ động chọn điểm chạm chếch trước trán và ép mặt vợt chúc xuống." },
        { title: "Pha 3: Tiếp đất đàn hồi & Bật về giữa sân", jointAngle: "Vợt quét chéo hông trái, gối tiếp đất mềm 135°", centerOfGravity: "Tiếp đất nửa bàn chân trước giảm chấn khớp gối", breathing: "Thở đều, sẵn sàng lao lên bắt cầu thủ ngắn", detail: "Tiếp đất đàn hồi bằng nửa bàn chân trước, cho vợt quét chéo hông trái rồi bước chân phải theo đà tiến vào trung tâm sân.", commonMistake: "Tiếp đất cứng cả bàn chân gây mất đà phòng thủ hoặc đau gối.", fix: "Hạ người mềm mại trên mũi chân và nâng vợt sẵn sàng ngay lập tức." }
      ],
      mistakes: [
        { mistake: "Chỉ dùng lực vai mà không gập bụng và cổ tay", fix: "Phối hợp chuỗi động lực từ hông → cơ bụng → vai → cẳng tay → cổ tay." },
        { mistake: "Đập cầu rúc lưới do gập cổ tay quá muộn khi cầu đã rơi thấp", fix: "Chủ động bật nhảy sớm để chạm cầu ở điểm cao nhất phía trước trán." }
      ],
      criteria: [
        { label: "Tư thế xoay thân cánh cung và độ cao bật nhảy tốt", maxPoints: 3 },
        { label: "Chụm lực thân trên, điểm chạm trước trán và gập cổ tay cắm cầu", maxPoints: 4 },
        { label: "Tiếp đất an toàn đàn hồi và thu hồi vị trí trung tâm", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bad_10", sportId: "badminton", motionKey: "badminton_rally", title: "Bài 10: Phối hợp đánh cầu, luật & đấu tập", level: "Nâng cao", duration: "Tuần 10 • 2 tiết / tuần",
      summary: "Vận dụng tổ hợp liên hoàn giao cầu – phông cầu – bỏ nhỏ sát lưới vào đấu tập thực tế, nắm vững luật tính điểm chạm 21 và phân biệt đánh đơn / đánh đôi.",
      steps: [
        { title: "Pha 1: Giao cầu & Nắm luật ô giao cầu", jointAngle: "Điểm chạm dưới 1.15m, đứng đúng ô chẵn / lẻ", centerOfGravity: "Cân bằng hai chân không giẫm vạch cho tới khi chạm cầu", breathing: "Giữ nhịp thở bình tĩnh trước khi phát cầu", detail: "Điểm chẵn (0, 2, 4...) giao từ ô phải; điểm lẻ (1, 3, 5...) giao từ ô trái và luôn giao chéo sang ô đối diện. Khởi đầu chuỗi bằng cú giao chuẩn luật.", commonMistake: "Đứng nhầm ô giao cầu hoặc nhầm ranh giới sân đơn (hẹp, dài) và sân đôi (rộng, ngắn khi giao).", fix: "Ghi nhớ: Đơn = trong dọc, ngoài ngang; Đôi giao = ngoài dọc, trong ngang." },
        { title: "Pha 2: Phông cầu sâu ép đối thủ lùi cuối sân", jointAngle: "Tay vươn cao 162°, hồi vị tâm sân sau mỗi pha", centerOfGravity: "Lùi bước ghép nhanh, xoay hông đẩy cầu sâu", breathing: "Thở mạnh khi phông cầu, hít sâu lúc hồi vị", detail: "Trong tổ hợp đấu tập, sau khi giao cầu và nhận cầu trả, thực hiện phông cầu cao sâu về 2 góc cuối sân để kéo giãn đội hình đối phương.", commonMistake: "Đánh liên tục vào giữa sân khiến đối phương dễ dàng phản công.", fix: "Điều cầu xen kẽ 2 góc sâu để mở khoảng trống phía trước lưới." },
        { title: "Pha 3: Lao lưới bỏ nhỏ & Tính điểm chạm 21", jointAngle: "Gối chùng 70°, mặt vợt mở hãm lực sát lưới", centerOfGravity: "Bứt tốc tiến lưới ghi điểm rồi hồi vị trung tâm", breathing: "Thở điều hòa duy trì thể lực suốt 3 hiệp đấu", detail: "Tận dụng lúc đối phương lùi sâu, lao lên lưới bỏ nhỏ tinh tế kết thúc pha cầu. Thi đấu 3 hiệp thắng 2, mỗi hiệp chạm 21 điểm (20 đều phải hơn 2 điểm, tối đa 30).", commonMistake: "Không cộng điểm trực tiếp mỗi pha thắng (rally point) hoặc không đổi sân giữa các hiệp.", fix: "Áp dụng luật tính điểm trực tiếp: bên thắng pha cầu được 1 điểm và giành quyền giao cầu." }
      ],
      mistakes: [
        { mistake: "Nhầm luật vạch biên đánh đơn và đánh đôi khi bắt trọng tài", fix: "Ôn kỹ trên sơ đồ sân SVG: biên dọc trong dùng cho đơn, biên dọc ngoài dùng cho đôi." },
        { mistake: "Đánh đôi đứng trùng vị trí không phân công trước – sau / trái – phải", fix: "Khi tấn công đứng trước – sau; khi phòng thủ đứng ngang trái – phải." }
      ],
      criteria: [
        { label: "Thực hiện mượt tổ hợp giao – phông – bỏ nhỏ sát lưới", maxPoints: 4 },
        { label: "Nắm chắc luật tính điểm chạm 21 và chọn đúng ô giao chẵn/lẻ", maxPoints: 3 },
        { label: "Phân biệt đúng ranh giới sân & phối hợp đánh đơn / đánh đôi", maxPoints: 3 }
      ]
    }
  ];

  const BADMINTON_PLANS_10 = [
    {
      id: "lp_bad_1", sportId: "badminton", grade: "11", week: "Tuần 1", periodsPerWeek: 2,
      title: "Bài 1 (Tuần 1): Cầm vợt & tư thế chuẩn bị",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Học sinh nắm vững cách cầm vợt thuận tay chữ V, trái tay tỳ ngón cái thả lỏng cổ tay và tư thế hạ trọng tâm chờ cầu (split-step).",
      session1: "Khởi động xoay khớp cổ tay – vai – hông (6 phút). Xem video mô phỏng 3D Bài 1 tốc độ 0.5x quan sát góc xoay cán vợt thuận/trái tay (14 phút). Tập đổi grip thuận – trái tay tại chỗ và nhún tách chân trước gương HUD (25 phút).",
      session2: "Ôn tập cầm vợt chữ V và tư thế chờ thấp (8 phút). Thực hành tâng cầu tự do bằng mặt vợt thuận và trái tay theo nhóm đôi (20 phút). Tự chấm điểm qua Gương Camera HUD và giáo viên sửa lỗi cầm kiểu chảo (12 phút). Hồi tĩnh giãn cơ (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_2", sportId: "badminton", grade: "11", week: "Tuần 2", periodsPerWeek: 2,
      title: "Bài 2 (Tuần 2): Di chuyển bước đơn & bước ghép",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Thực hiện mượt mà bước đơn tiến 2 góc trước và bước ghép lùi 2 góc cuối sân từ trung tâm rồi hồi vị nhanh về chữ T.",
      session1: "Khởi động khớp cổ chân – gối (6 phút). Quan sát cảnh 3D Bài 2 (góc trên cao toàn sân) theo dõi quỹ đạo di chuyển 4 góc (14 phút). Tập không cầu từng bước đơn lên lưới và bước ghép lùi ngang thân theo nhịp còi (25 phút).",
      session2: "Bố trí 8 nón đánh dấu 4 góc theo bản đồ sân SVG (5 phút). Thực hành chạy bóng (shadow footwork) chạm nón 4 góc và hồi vị tâm sân 4 tổ x 30 giây (22 phút). Đánh giá kỹ thuật trụ chân và độ êm trọng tâm (13 phút). Hồi tĩnh giãn cơ đùi – bắp chân (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_3", sportId: "badminton", grade: "11", week: "Tuần 3", periodsPerWeek: 2,
      title: "Bài 3 (Tuần 3): Giao cầu thấp gần",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Thực hiện đúng luật tiếp xúc cầu dưới thắt lưng (dưới 1.15m), không giẫm vạch, đưa cầu bay sát mép trên lưới rơi sát vạch giao ngắn.",
      session1: "Khởi động cổ tay – cảm giác cầu (6 phút). Phân tích video 3D Bài 3 ở góc ngang soi chiều cao điểm chạm và quỹ đạo sát lưới (14 phút). Tập động tác đẩy vợt ngắn gọn không cầu và thả cầu sát mặt vợt (25 phút).",
      session2: "Căng dây mục tiêu cao hơn mép lưới 15cm (5 phút). Thực hành theo cặp giao cầu thấp gần vào vùng mục tiêu sau vạch giao ngắn 20 quả/em (22 phút). Tự chấm thang 10 và GV kiểm tra lỗi phạm luật giao cầu (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_4", sportId: "badminton", grade: "11", week: "Tuần 4", periodsPerWeek: 2,
      title: "Bài 4 (Tuần 4): Giao cầu cao sâu thuận tay",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Phối hợp chuyển trọng tâm chân sau ra chân trước và xoay cẳng tay tạo quỹ đạo cầu cao hình vòng cung rơi cuối ô nhận cầu.",
      session1: "Khởi động vai – xoay eo – cổ tay (6 phút). Xem mô phỏng 3D Bài 4 tốc độ 0.5x phân tích biên độ vung vòng cung và điểm thả cầu (14 phút). Tập mô phỏng không cầu chuyển trọng tâm kết hợp xoay cẳng tay (25 phút).",
      session2: "Ôn nhanh giao cầu thấp gần (6 phút). Đặt vạch mốc cuối ô nhận cầu, thực hành giao cầu cao sâu thuận tay 20 quả/em (22 phút). Kiểm tra độ cao vòng cung và chấm điểm thực hành thang 10 (12 phút). Hồi tĩnh giãn cơ vai (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_5", sportId: "badminton", grade: "11", week: "Tuần 5", periodsPerWeek: 2,
      title: "Bài 5 (Tuần 5): Đánh cầu cao thuận tay (phông cầu)",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Nắm vững chuỗi động lực xoay hông – kéo khuỷu – điểm chạm trước trên đầu để phông cầu cao sâu về cuối sân đối phương.",
      session1: "Khởi động ép dẻo vai và xoay thân trên (6 phút). Quan sát video 3D Bài 5 soi góc khuỷu 162° và điểm chạm trước trán (14 phút). Tập không cầu chuỗi xoay hông – dẫn khuỷu – vung quét chéo hông trái (25 phút).",
      session2: "Tập ném cầu mô phỏng lực xoay vai (6 phút). Thực hành theo cặp 1 em tung/giao cao – 1 em phông cầu thuận tay sâu sân, sau đó đánh phông qua lại (22 phút). Chấm điểm kỹ thuật và sửa lỗi đánh cầu sau đầu (12 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_6", sportId: "badminton", grade: "11", week: "Tuần 6", periodsPerWeek: 2,
      title: "Bài 6 (Tuần 6): Đánh cầu thấp tay thuận tay (bung cầu)",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Hạ gối chồm sâu giữ lưng thẳng, hất gọn cổ tay đẩy cầu bổng qua đầu đối thủ về cuối sân và lùi phòng thủ kịp thời.",
      session1: "Khởi động khớp gối – hông – cổ tay (6 phút). Phân tích video 3D Bài 6 ở góc ngang theo dõi góc gối chồm 78° và pha búng cổ tay (14 phút). Tập bước đơn lên lưới hạ gối bung cầu không cầu và đạp gót lùi tâm sân (25 phút).",
      session2: "Ôn bước di chuyển lên 2 góc trước (6 phút). Thực hành theo cặp: bạn thả cầu sát lưới, học sinh bước chồm bung cầu bổng về cuối sân 15 quả/tổ (22 phút). Tự chấm HUD và GV nhận xét tư thế lưng – gối (12 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_7", sportId: "badminton", grade: "11", week: "Tuần 7", periodsPerWeek: 2,
      title: "Bài 7 (Tuần 7): Đánh cầu trái tay cơ bản",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Xoay ngón cái tỳ cạnh vát cán vợt, dẫn động khuỷu tay và bật cẳng tay đánh cầu trái tay gọn gàng qua lưới.",
      session1: "Khởi động xoay khớp cổ tay và cẳng tay (6 phút). Xem mô phỏng 3D Bài 7 (góc chính diện & góc ngang) quan sát xoay vai phải hướng lưới và đổi grip ngón cái (14 phút). Tập bật cẳng tay trái tay không cầu theo nhịp đếm (25 phút).",
      session2: "Tâng cầu liên tục bằng mặt vợt trái tay (6 phút). Thực hành cặp đôi: tung cầu sang bên trái để học sinh xoay vai đánh trái tay qua lưới (22 phút). Chấm điểm kỹ thuật và sửa lỗi giữ nguyên cầm thuận tay (12 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_8", sportId: "badminton", grade: "11", week: "Tuần 8", periodsPerWeek: 2,
      title: "Bài 8 (Tuần 8): Bỏ nhỏ sát lưới",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Mở nhẹ mặt vợt, hãm lực tinh tế cho cầu rơi sát chân lưới bên kia và không phạm lỗi chạm lưới.",
      session1: "Khởi động cảm giác đầu ngón tay và cổ tay (6 phút). Quan sát video 3D Bài 8 tốc độ 0.25x / 0.5x soi góc mở mặt vợt 38° và quỹ đạo cầu sát băng trắng (14 phút). Tập thả cầu hãm lực rơi êm trên mặt vợt tại chỗ (25 phút).",
      session2: "Ôn bước lướt êm lên lưới (6 phút). Thực hành cặp đôi đánh bỏ nhỏ sát lưới qua lại không để cầu bay cao quá 20cm so với mép lưới (22 phút). GV kiểm tra cảm giác hãm lực và chấm điểm thang 10 (12 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_9", sportId: "badminton", grade: "11", week: "Tuần 9", periodsPerWeek: 2,
      title: "Bài 9 (Tuần 9): Đập cầu cơ bản (smash)",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Chụm lực thân trên, bật nhảy tạo cánh cung và gập cổ tay ép quỹ đạo cầu cắm dốc xuống sân đối phương, tiếp đất an toàn.",
      session1: "Khởi động kỹ khớp vai, cơ bụng, gối và cổ chân (8 phút). Phân tích video 3D Bài 9 (tốc độ 0.25x) soi điểm chạm 172° trước trán và sóng xung kích Pha 2 (12 phút). Tập bật nhảy uốn thân và gập cổ tay Smash không cầu (25 phút).",
      session2: "Ôn phông cầu cao thuận tay (6 phút). Thực hành cặp đôi: 1 em tung/phông cầu non giữa sân – 1 em bật đập cầu cắm xuống sân đối diện (22 phút). Tự chấm HUD và GV đánh giá độ cắm quỹ đạo & tiếp đất (12 phút). Hồi tĩnh giãn cơ toàn thân (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bad_10", sportId: "badminton", grade: "11", week: "Tuần 10", periodsPerWeek: 2,
      title: "Bài 10 (Tuần 10): Phối hợp đánh cầu, luật & đấu tập",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Phối hợp thành thạo tổ hợp giao – phông – bỏ nhỏ, áp dụng đúng luật tính điểm chạm 21, ô giao chẵn/lẻ và ranh giới sân đánh đơn / đánh đôi.",
      session1: "Khởi động toàn thân và bước di chuyển 4 góc (6 phút). Xem video 3D Bài 10 (tổ hợp 9 giây giao – phông – bỏ nhỏ) và hệ thống luật tính điểm chạm 21, vạch biên đơn/đôi trên sơ đồ sân SVG (16 phút). Tập tổ hợp 3 nhịp theo cặp trên sân (23 phút).",
      session2: "Chia cặp đấu tập đánh đơn và đánh đôi chạm 21 điểm (hoặc 11 điểm rút gọn), học sinh luân phiên làm trọng tài đếm điểm và bắt lỗi giao cầu / biên sân (32 phút). Tổng kết, chấm điểm thực hành cuối chủ đề Cầu lông và hồi tĩnh (13 phút).",
      updatedAt: "2026-12-19"
    }
  ];

  function syncBadmintonCurriculum() {
    const api = window.SportAPI;
    if (!api) return;
    if (Array.isArray(api.MOTION_PRESETS)) {
      BADMINTON_PRESETS_10.forEach(function (pr) {
        if (!api.MOTION_PRESETS.some(function (x) { return x.key === pr.key; })) {
          api.MOTION_PRESETS.push(pr);
        }
      });
    }
    try {
      const has10Ls = api.getLessonsBySport("badminton").length >= 10;
      const has10Lp = api.getLessonPlans().filter(function (p) { return p.sportId === "badminton"; }).length >= 10;
      if (localStorage.getItem(BADMINTON_CURRICULUM_FLAG) === "1" && has10Ls && has10Lp) return;
      const oldIds = BADMINTON_LESSONS_10.map(function (l) { return l.id; });
      const existingLessons = api.getLessons().filter(function (l) {
        return oldIds.indexOf(l.id) === -1;
      });
      api.saveLessons(BADMINTON_LESSONS_10.concat(existingLessons));

      const oldPlanIds = ["lp_1"].concat(BADMINTON_PLANS_10.map(function (p) { return p.id; }));
      const existingPlans = api.getLessonPlans().filter(function (p) {
        return oldPlanIds.indexOf(p.id) === -1;
      });
      api.saveLessonPlans(BADMINTON_PLANS_10.concat(existingPlans));
      localStorage.setItem(BADMINTON_CURRICULUM_FLAG, "1");
    } catch (e) {
      return;
    }
  }

  const FOOTBALL_CURRICULUM_FLAG = "sportcoach_football_10_v1";

  const FOOTBALL_PRESETS_10 = [
    { key: "football_agility", sportId: "football", label: "Bóng đá — Bài 1: Tư thế chuẩn bị & di chuyển không bóng" },
    { key: "football_dribble_inside", sportId: "football", label: "Bóng đá — Bài 2: Dẫn bóng bằng lòng trong bàn chân" },
    { key: "football_dribble_instep", sportId: "football", label: "Bóng đá — Bài 3: Dẫn bóng bằng mu trong / mu ngoài qua cọc" },
    { key: "football_trap_inside", sportId: "football", label: "Bóng đá — Bài 4: Đỡ (hãm) bóng sệt bằng lòng trong" },
    { key: "football_trap_thigh", sportId: "football", label: "Bóng đá — Bài 5: Đỡ bóng bổng thấp bằng đùi" },
    { key: "football_pass", sportId: "football", label: "Bóng đá — Bài 6: Chuyền bóng sệt bằng lòng trong" },
    { key: "football_pass_instep", sportId: "football", label: "Bóng đá — Bài 7: Chuyền bóng trung bình bằng mu trong" },
    { key: "football_shoot", sportId: "football", label: "Bóng đá — Bài 8: Sút bóng bằng mu chính diện" },
    { key: "football_shield_wallpass", sportId: "football", label: "Bóng đá — Bài 9: Che chắn bóng & bật tường 2 người" },
    { key: "football_combo_match", sportId: "football", label: "Bóng đá — Bài 10: Luật sân nhỏ & đấu tập tổng hợp" }
  ];

  const FOOTBALL_LESSONS_10 = [
    {
      id: "ls_fb_1", sportId: "football", motionKey: "football_agility", title: "Bài 1: Tư thế chuẩn bị & di chuyển không bóng", level: "Cơ bản", duration: "Tuần 1 • 2 tiết / tuần",
      summary: "Rèn tư thế chuẩn bị linh hoạt và 3 kỹ năng di chuyển không bóng cốt lõi: chạy tăng tốc ngắn, dừng đột ngột hạ trọng tâm và bước trượt đổi hướng.",
      steps: [
        { title: "Pha 1: Chạy tăng tốc ngắn bùng nổ", jointAngle: "Thân đổ trước 20°–22°, khuỷu tay đánh 88°", centerOfGravity: "Dồn lực lên nửa bàn chân trước, đạp sau dứt khoát", breathing: "Hít ngắn rồi thở gấp theo nhịp bước chạy", detail: "Từ tư thế gối chùng 34° hai chân rộng hơn vai, đổ thân về trước và đạp mạnh mũi chân tăng tốc 3–4 bước ngắn với tay đánh mạnh trục trước – sau.", commonMistake: "Chạy thẳng đứng lưng ngay từ bước đầu làm mất lực bứt tốc.", fix: "Giữ thân hơi chúi về trước trong 3 bước tăng tốc đầu tiên." },
        { title: "Pha 2: Dừng đột ngột hãm đà an toàn", jointAngle: "Hai gối chùng sâu 66°–70°, thân hơi ngả sau hãm quán tính", centerOfGravity: "Hạ thấp hông, rải bước ngắn giảm tốc", breathing: "Thở ra mạnh siết nhẹ cơ lõi khi hãm phanh", detail: "Hạ thấp trọng tâm và gập sâu hai gối trước cọc tiêu để hấp thụ quán tính chạy nhanh, tuyệt đối không khóa cứng khớp gối khi dừng.", commonMistake: "Dừng bằng một chân duỗi thẳng dễ trượt ngã hoặc chấn thương gối.", fix: "Luôn giảm tốc bằng 2 nhịp bước ngắn và hạ thấp hông cả hai chân." },
        { title: "Pha 3: Bước trượt đổi hướng không bắt chéo chân", jointAngle: "Gối duy trì chùng 48°–58°, hai chân tách rộng", centerOfGravity: "Trọng tâm nằm thấp chính giữa hai bàn chân", breathing: "Hít thở đều, mắt quan sát hướng đồng đội / đối thủ", detail: "Giữ hông thấp, đẩy bước trượt ngang sang phải rồi đạp mạnh mép ngoài chân trụ cắt ngược sang trái, hai tay dang nhẹ giữ thăng bằng.", commonMistake: "Bắt chéo hai chân khi trượt ngang khiến mất thăng bằng và dễ vấp.", fix: "Luôn giữ khoảng cách tối thiểu một bàn chân giữa hai gối khi trượt." }
      ],
      mistakes: [
        { mistake: "Đứng thẳng cứng gót chân làm phản xạ chậm nhịp đầu", fix: "Luôn nhấc nhẹ gót chân và giữ hai gối chùng đàn hồi ở tư thế chờ." },
        { mistake: "Nhấp nhô đầu lên xuống quá cao khi trượt ngang", fix: "Giữ đầu di chuyển gần như trên một đường ngang để bám hướng ổn định." }
      ],
      criteria: [
        { label: "Tư thế chờ thấp và chạy tăng tốc ngắn đúng góc đổ thân", maxPoints: 3 },
        { label: "Dừng đột ngột hạ trọng tâm an toàn không khóa cứng gối", maxPoints: 3 },
        { label: "Bước trượt đổi hướng linh hoạt, không bắt chéo chân", maxPoints: 4 }
      ]
    },
    {
      id: "ls_fb_2", sportId: "football", motionKey: "football_dribble_inside", title: "Bài 2: Dẫn bóng bằng lòng trong bàn chân", level: "Cơ bản", duration: "Tuần 2 • 2 tiết / tuần",
      summary: "Luyện nhịp chạm ngắn, mềm bằng lòng trong bàn chân giúp giữ bóng luôn sát trong tầm kiểm soát và chủ động ngẩng mắt quan sát sân.",
      steps: [
        { title: "Pha 1: Tư thế chạy & Mắt ngẩng quan sát", jointAngle: "Thân ngả nhẹ 8°–10°, gối đàn hồi 20°–24°", centerOfGravity: "Thăng bằng giữa hai chân, hai tay dang tự nhiên", breathing: "Hít thở nhịp nhàng theo tốc độ chạy", detail: "Giữ thân tương đối thẳng thay vì cúi gằm xuống mặt cỏ; cứ sau 1–2 nhịp chạm lại liếc mắt lên quan sát đồng đội và khoảng trống phía trước.", commonMistake: "Cúi đầu nhìn bóng liên tục không thấy đối thủ áp sát.", fix: "Luyện cảm giác bóng bằng nhịp chạm đều để ngẩng mắt quét sân." },
        { title: "Pha 2: Mở cổ chân & Nhịp chạm ngắn sát chân", jointAngle: "Bàn chân xoay mở ~72°–76°, cổ chân hơi khóa mềm", centerOfGravity: "Chân trụ bám sát nhịp chạy cạnh đường bóng", breathing: "Thở nhẹ đều mỗi lần đẩy bóng", detail: "Dùng phần lòng trong rộng nhất đẩy nhẹ tâm bóng về trước 35–55cm ở mỗi bước chạy, đảm bảo có thể chạm lại bóng ngay bất cứ lúc nào.", commonMistake: "Đẩy bóng quá mạnh vượt xa 1–2m dễ bị đối phương cướp mất.", fix: "Thu ngắn lực chạm và ưu tiên tần suất chạm nhiều, nhẹ, gọn." },
        { title: "Pha 3: Luân phiên hai chân & Sẵn sàng dừng", jointAngle: "Chuyển nhịp mượt giữa lòng trong phải và trái", centerOfGravity: "Giữ trục thân không lắc mạnh sang hai bên", breathing: "Giữ nhịp thở ổn định cuối đoạn dẫn", detail: "Phối hợp luân phiên chân phải và chân trái dẫn bóng giữ đường chạy thẳng, sẵn sàng thu chân dừng hoặc chuyển sang chuyền ngay khi có hiệu lệnh.", commonMistake: "Chỉ dùng một chân thuận khiến góc thoát bóng bị hạn chế.", fix: "Tập đều cả hai chân qua bài dẫn thẳng và dẫn chậm đổi chân." }
      ],
      mistakes: [
        { mistake: "Đứng giậm bóng tại chỗ thay vì đẩy tiến mượt theo bước chạy", fix: "Gắn cú chạm bóng ngay vào pha vung chân bước tới tự nhiên." },
        { mistake: "Cứng cổ chân đẩy giật khiến bóng nảy hoặc lệch hướng", fix: "Giảm lực tiếp xúc và đẩy êm qua đúng tâm bóng." }
      ],
      criteria: [
        { label: "Nhịp chạm ngắn, mềm giữ bóng luôn gần trong tầm chân", maxPoints: 4 },
        { label: "Chủ động ngẩng mắt quan sát sân khi đang dẫn bóng", maxPoints: 3 },
        { label: "Phối hợp nhịp nhàng hai chân và giữ thăng bằng tốt", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_3", sportId: "football", motionKey: "football_dribble_instep", title: "Bài 3: Dẫn bóng bằng mu trong / mu ngoài", level: "Trung bình", duration: "Tuần 3 • 2 tiết / tuần",
      summary: "Phát triển tốc độ dẫn bóng và khả năng ngoặt đổi hướng sắc nét luồn lách qua hàng cọc tiêu bằng cả mu ngoài và mu trong bàn chân.",
      steps: [
        { title: "Pha 1: Đẩy bóng ngoặt ra bằng mu ngoài", jointAngle: "Cổ chân duỗi ~32°, mũi chân hơi xoay vào trong", centerOfGravity: "Nghiêng vai về hướng cắt, gối chùng 28°–40°", breathing: "Hít vào chuẩn bị pha đổi hướng", detail: "Tiếp cận cọc tiêu, hơi xoay mũi giày vào trong và dùng phần mu ngoài bàn chân đẩy bóng xéo sang phải để lách qua cọc nhanh mà không mất đà.", commonMistake: "Quên duỗi mũi giày khiến chích mũi vào bóng làm bóng văng xa.", fix: "Chúc nhẹ mũi giày xuống mặt cỏ và dùng cạnh mu ngoài đẩy êm." },
        { title: "Pha 2: Ngoặt cắt vào bằng mu trong", jointAngle: "Góc mở mu trong ~44°, thân xoay theo hướng cắt", centerOfGravity: "Hạ thấp hông làm trục quay nhanh quanh cọc tiêu", breathing: "Thở ra gọn khi đạp trụ đổi hướng", detail: "Ngay khi vừa qua cọc, dùng mu trong bàn chân kéo và đẩy bóng cắt chéo sang trái, nghiêng nhẹ vai tạo động tác giả đánh lừa đối thủ.", commonMistake: "Cắt bóng khi thân còn đứng quá cao nên cua vòng rất rộng.", fix: "Hạ thấp trọng tâm và nghiêng vai vào trong ở mỗi điểm cua cọc." },
        { title: "Pha 3: Liên hoàn qua 4 cọc & Tăng tốc thoát", jointAngle: "Chuyển đổi nhịp nhàng mu ngoài – mu trong", centerOfGravity: "Đổ thân tăng tốc sau cọc tiêu cuối cùng", breathing: "Điều hòa nhịp thở khi thoát qua hàng cọc", detail: "Duy trì khoảng cách bóng gọn sát chân xuyên suốt 4 cọc tiêu, sau cọc cuối đẩy một nhịp dài hơn để bứt tốc thẳng về phía khung thành.", commonMistake: "Đá đổ cọc do chạm bóng quá muộn khi đã sát cọc.", fix: "Thực hiện cú ngoặt sớm cách cọc tiêu khoảng 60–80cm." }
      ],
      mistakes: [
        { mistake: "Lực đẩy giữa mu ngoài và mu trong không đều nhau", fix: "Tập chậm trước để cảm nhận đúng lực rồi mới nâng dần tốc độ." },
        { mistake: "Không hạ trọng tâm khi đổi hướng làm chậm nhịp cua", fix: "Gập gối sâu hơn một nhịp đúng lúc chạm bóng chuyển hướng." }
      ],
      criteria: [
        { label: "Dùng đúng diện tích tiếp xúc mu ngoài và mu trong", maxPoints: 3 },
        { label: "Ngoặt đổi hướng sắc nét qua đủ 4 cọc tiêu không đổ cọc", maxPoints: 4 },
        { label: "Giữ tốc độ, hạ trọng tâm ổn định và bứt tốc tốt", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_4", sportId: "football", motionKey: "football_trap_inside", title: "Bài 4: Đỡ (hãm) bóng sệt bằng lòng trong", level: "Cơ bản", duration: "Tuần 4 • 2 tiết / tuần",
      summary: "Làm chủ kỹ thuật khống chế bước một bằng cách mở lòng trong bàn chân 90° và thu rút nhẹ chân khi bóng chạm để triệt tiêu xung lực.",
      steps: [
        { title: "Pha 1: Đứng trục vững & Mở lòng trong 90°", jointAngle: "Gối chân trụ chùng 28°, chân đỡ xoay mở 88°–90°", centerOfGravity: "Ổn định hoàn toàn trên chân trụ trái", breathing: "Hít nhẹ, tập trung nhìn thẳng đường bóng lăn tới", detail: "Xoay mũi bàn chân phải ra ngoài sao cho mặt phẳng lòng trong vuông góc hướng bóng, nhấc nhẹ đế giày cách mặt cỏ ~3cm đưa ra đón bóng.", commonMistake: "Đặt lòng bàn chân quá cao khiến bóng lọt qua dưới gầm giày.", fix: "Giữ đế giày lơ lửng sát mặt cỏ, lòng trong hướng thẳng tâm bóng." },
        { title: "Pha 2: Thu rút nhẹ chân giảm xung lực", jointAngle: "Khuỷu gối gập nhẹ từ 20° → 46° khi rút chân về sau", centerOfGravity: "Hơi nhún mềm chân trụ đồng bộ với nhịp thu chân", breathing: "Thở ra êm ái đúng khoảnh khắc bóng chạm giày", detail: "Ngay giây phút bóng vừa chạm lòng trong, chủ động rút nhẹ chân phải lùi về sau (như hứng quả trứng) để triệt tiêu hoàn toàn lực đập.", commonMistake: "Giữ cứng chân như bức tường làm bóng bật ngược văng xa.", fix: "Tập nhịp rút chân sớm hơn một tích tắc ngay khi bóng chạm mặt giày." },
        { title: "Pha 3: Bóng dừng gọn trước mũi chân", jointAngle: "Hạ chân phải chạm cỏ, gối chuẩn bị 18°–20°", centerOfGravity: "Đưa trọng tâm đều hai chân sẵn sàng bước tiếp", breathing: "Thở đều và ngẩng mắt chọn hướng chuyền", detail: "Bóng dừng êm cách mũi chân khoảng 30–50cm trong tầm bước một lý tưởng; hạ chân xuống sẵn sàng dẫn, xoay người hoặc chuyền bóng ngay.", commonMistake: "Đỡ xong bóng nằm kẹt sát dưới gầm chân không vung chuyền được.", fix: "Điều chỉnh lực rút để bóng nằm thoáng phía trước mũi chân nửa bước." }
      ],
      mistakes: [
        { mistake: "Lỏng cổ chân làm bóng chạm trượt lệch sang một bên", fix: "Khóa vừa phải cổ chân theo góc 90°, chỉ thả mềm ở pha rút chân." },
        { mistake: "Không bước ra đón mà đứng chờ bóng lăn tới bị động", fix: "Hơi đưa chân phải lên trước một nhịp để tạo khoảng trống rút chân." }
      ],
      criteria: [
        { label: "Mở lòng trong bàn chân đúng góc 90° sát mặt cỏ", maxPoints: 3 },
        { label: "Thu rút nhẹ chân đúng thời điểm triệt tiêu xung lực", maxPoints: 4 },
        { label: "Bóng dừng gọn trong tầm khống chế ~30–50cm trước chân", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_5", sportId: "football", motionKey: "football_trap_thigh", title: "Bài 5: Đỡ bóng bổng thấp bằng đùi", level: "Trung bình", duration: "Tuần 5 • 2 tiết / tuần",
      summary: "Phán đoán điểm rơi bóng bổng thấp, nâng đùi vuông góc 90° đón bóng và thả mềm đùi xuống để bóng rơi gọn trước mũi chân.",
      steps: [
        { title: "Pha 1: Phán đoán điểm rơi & Nâng đùi 90°", jointAngle: "Đùi phải nâng ngang 86°–88°, gối gập tự nhiên ~88°", centerOfGravity: "Chân trụ trái chùng 28°, hai tay dang rộng 46° giữ thăng bằng", breathing: "Hít vào giữ ổn định thân trên", detail: "Di chuyển vào đúng quỹ đạo bóng rơi, đứng vững trên chân trụ trái, dang rộng hai tay giữ thăng bằng và nâng đùi phải song song mặt đất đón bóng.", commonMistake: "Nâng đùi dốc đứng quá cao khiến bóng bật ngược lên mặt hoặc ngực.", fix: "Giữ mặt trên đùi gần như nằm ngang vuông góc với thân người." },
        { title: "Pha 2: Hạ mềm đùi đệm giảm nảy", jointAngle: "Hạ đùi mượt từ 88° xuống 34° ngay lúc chạm bóng", centerOfGravity: "Hơi nhún chân trụ theo nhịp rơi của bóng", breathing: "Thở ra êm ái khi hạ đùi hãm lực", detail: "Đón bóng bằng phần cơ đùi giữa mềm nhất (tránh đầu gối cứng), ngay khoảnh khắc tiếp xúc lập tức thả mềm đùi hạ xuống theo chiều rơi.", commonMistake: "Đỡ trúng xương bánh chè đầu gối làm bóng nảy văng mất kiểm soát.", fix: "Canh bóng chạm vào vùng cơ đùi cách đầu gối khoảng một gang tay." },
        { title: "Pha 3: Thả bóng rơi mềm trước mũi chân", jointAngle: "Đặt chân phải về mặt cỏ, gối chùng 20°", centerOfGravity: "Cân bằng hai chân hướng thẳng về bóng", breathing: "Thở đều chuyển ngay sang pha xử lý tiếp theo", detail: "Bóng rơi nhẹ xuống mặt cỏ cách mũi chân thuận khoảng 30–45cm với độ nảy tối thiểu, đặt chân xuống khống chế và xử lý bước hai.", commonMistake: "Để bóng rơi sát phía sau gót chân do thân ngả quá nhiều ra sau.", fix: "Giữ thân hơi thẳng hoặc nghiêng nhẹ 4°–10° về trước." }
      ],
      mistakes: [
        { mistake: "Giữ cứng đùi không hạ xuống làm bóng nảy ngược lên cao", fix: "Tập tung nhẹ bóng lên bằng tay và hạ đùi êm cho bóng rơi thẳng xuống chân." },
        { mistake: "Gồng cứng hai tay sát thân dễ mất thăng bằng khi đứng một chân", fix: "Dang rộng hai cánh tay tự nhiên giúp giữ vững trục cơ thể." }
      ],
      criteria: [
        { label: "Nâng đùi vuông góc 90°, đón bóng đúng phần cơ đùi giữa", maxPoints: 3 },
        { label: "Thả mềm hạ đùi đúng nhịp giảm lực nảy hiệu quả", maxPoints: 4 },
        { label: "Bóng rơi gọn trước mũi chân và giữ thăng bằng tốt", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_6", sportId: "football", motionKey: "football_pass", title: "Bài 6: Chuyền bóng sệt bằng lòng trong", level: "Cơ bản", duration: "Tuần 6 • 2 tiết / tuần",
      summary: "Đặt chân trụ ngang tâm bóng cách 15–20cm, khóa cổ chân mở 90° và đẩy lòng trong xuyên tâm giúp bóng lăn sệt chuẩn xác tới đồng đội.",
      steps: [
        { title: "Pha 1: Chạy đà & Đặt chân trụ cách 15–20cm", jointAngle: "Gối chân trụ gập 22°–24°, mũi chân chỉ thẳng đồng đội", centerOfGravity: "Ổn định vững trên chân trụ, thân ngả nhẹ 10°", breathing: "Hít nhẹ khi đặt bước chân trụ cạnh bóng", detail: "Chạy đà ngắn 2–3 bước, đặt chân trụ ngang hàng tâm bóng cách mép bóng 15–20cm, mũi chân trụ chỉ thẳng hướng chuyền và hai tay dang cân bằng.", commonMistake: "Đặt chân trụ quá xa hoặc quá sau bóng làm bóng bị hất bổng.", fix: "Gióng gót và mũi chân trụ ngang tâm bóng, chừa khoảng vừa một bàn chân." },
        { title: "Pha 2: Mở cổ chân 90° & Khóa chắc đẩy tâm bóng", jointAngle: "Bàn chân lăng xoay mở 90°, mũi chân hơi chếch lên khóa cổ chân", centerOfGravity: "Giữ vững trục hông không bị ngả nghiêng", breathing: "Thở ra gọn khi lòng trong tiếp xúc bóng", detail: "Vung chân lăng từ sau ra trước, khóa chắc cổ chân ở góc 90° và dùng vùng lõm rộng lòng trong đẩy thẳng vào đúng đường tâm bóng.", commonMistake: "Thả lỏng cổ chân khiến đường chuyền yếu và lệch mục tiêu.", fix: "Hơi kéo mũi giày lên và siết chắc khớp cổ chân suốt lúc chạm." },
        { title: "Pha 3: Đẩy theo đà & Di chuyển hỗ trợ", jointAngle: "Chân lăng lướt thẳng hướng bóng 35–40cm", centerOfGravity: "Hạ chân nhẹ nhàng chuyển sang tư thế chạy chỗ", breathing: "Thở đều quan sát đồng đội nhận bóng", detail: "Không giật ngược chân lại; dẫn chân lướt theo hướng bóng để tăng độ chính xác rồi nhún mũi chân sẵn sàng chạy chỗ hỗ trợ.", commonMistake: "Chạm nửa dưới bóng làm bóng nảy tưng trên mặt cỏ.", fix: "Nhắm thẳng chính giữa tâm bóng để bóng lăn sệt mượt mà." }
      ],
      mistakes: [
        { mistake: "Mũi chân trụ chỉ lệch hướng làm bóng đi chệch khỏi đồng đội", fix: "Luôn coi mũi chân trụ là thước ngắm chỉ thẳng về người nhận." },
        { mistake: "Quất chân quá gấp không có pha lướt theo đà", fix: "Giữ nhịp vung đều như con lắc từ sau ra trước xuyên qua tâm bóng." }
      ],
      criteria: [
        { label: "Đặt chân trụ ngang bóng cách 15–20cm, mũi chân đúng hướng", maxPoints: 3 },
        { label: "Mở và khóa chắc cổ chân 90°, chạm đúng tâm bóng", maxPoints: 4 },
        { label: "Bóng lăn sệt chuẩn xác tới đồng đội, theo đà mượt", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_7", sportId: "football", motionKey: "football_pass_instep", title: "Bài 7: Chuyền bóng trung bình bằng mu trong", level: "Trung bình", duration: "Tuần 7 • 2 tiết / tuần",
      summary: "Chạy đà chéo 30–45°, tiếp xúc mu trong vào nửa dưới tâm bóng tạo đường chuyền bổng vòng cung chuẩn xác ở cự ly trung bình.",
      steps: [
        { title: "Pha 1: Chạy đà chéo 30–45° & Đặt chân trụ", jointAngle: "Góc đà chéo 30°–45°, chân trụ cách bóng ~25cm", centerOfGravity: "Hơi nghiêng thân về phía chân trụ tạo góc vung chân", breathing: "Hít sâu nén cơ lõi khi vung chân lăng ra sau", detail: "Chạy đà chếch từ phía chân trụ (30°–45°), đặt chân trụ rộng hơn một chút (~25cm) và hơi lùi nhẹ sau tâm bóng để mở rộng biên độ vung mu trong.", commonMistake: "Chạy đà thẳng khiến không thể đặt góc mu trong chui xuống dưới bóng.", fix: "Bắt đầu chạy đà lệch hẳn sang bên trái quả bóng góc khoảng 35°." },
        { title: "Pha 2: Chạm mu trong nửa dưới tâm bóng", jointAngle: "Góc mở mu trong ~38°, cổ chân duỗi chắc 44°", centerOfGravity: "Thân hơi ngả nhẹ về sau hỗ trợ nâng quỹ đạo bóng", breathing: "Thở mạnh dứt khoát lúc mu trong tiếp xúc bóng", detail: "Vung chân theo vòng cung chéo, dùng phần mu trong (từ ngón cái dọc mép trong dây giày) quét chính xác vào nửa dưới tâm bóng để tạo độ bổng và xoáy nhẹ.", commonMistake: "Chạm quá chính giữa tâm bóng làm bóng bay sệt thay vì vòng cung.", fix: "Hạ thấp mũi giày chui nhẹ vào phần nửa dưới của quả bóng." },
        { title: "Pha 3: Vung chân quét chéo & Đón điểm rơi", jointAngle: "Chân lăng vung cao quét chéo qua trục thân", centerOfGravity: "Đáp nhẹ chuyển trọng tâm về trạng thái cân bằng", breathing: "Thở đều quan sát bóng bay tới đồng đội", detail: "Để chân lăng vung chéo tự nhiên qua phía trước thân người giúp giữ hướng xoáy ổn định, bóng bay vòng cung rơi êm đúng vị trí đồng đội.", commonMistake: "Vung chân quá thấp hoặc hãm đột ngột làm bóng thiếu tầm xa.", fix: "Hoàn thành trọn pha vung chân chéo lên cao." }
      ],
      mistakes: [
        { mistake: "Đá trúng đầu mũi giày làm bóng đi cao nhưng xoáy loạn", fix: "Mở nhẹ bàn chân khoảng 38° để tiếp xúc trọn diện tích mu trong." },
        { mistake: "Đặt chân trụ quá sát bóng làm chân sút bị vướng khi vung", fix: "Mở khoảng cách chân trụ rộng hơn chuyền lòng trong (khoảng 25cm)." }
      ],
      criteria: [
        { label: "Chạy đà chéo 30–45° và đặt chân trụ tạo khoảng vung tốt", maxPoints: 3 },
        { label: "Tiếp xúc đúng mu trong vào nửa dưới tâm bóng", maxPoints: 4 },
        { label: "Đường bóng vòng cung chuẩn cự ly trung bình tới đồng đội", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_8", sportId: "football", motionKey: "football_shoot", title: "Bài 8: Sút bóng bằng mu chính diện", level: "Trung bình", duration: "Tuần 8 • 2 tiết / tuần",
      summary: "Tạo cú sút uy lực và căng bóng bằng cách đổ thân 18° về trước trên bóng tránh vọt xà, khóa thẳng mu giày và vung chân xuyên tâm bóng.",
      steps: [
        { title: "Pha 1: Lấy đà & Gập gối tích lực", jointAngle: "Gối chân sút gập sâu 112° ra sau, chân trụ chùng 30°", centerOfGravity: "Đổ thân 18° về trước trên trục bóng", breathing: "Hít sâu nén cơ lõi trước pha quất chân", detail: "Chạy đà chếch nhẹ 15°–25°, đặt chắc chân trụ ngang tâm bóng cách ~15cm đồng thời gập sâu gót chân sút lên sát mông tích trữ lực đàn hồi.", commonMistake: "Ngả lưng ra sau ngay khi đặt chân trụ khiến bóng bay vọt xà ngang.", fix: "Giữ đầu, ngực và đầu gối chân sút nằm đè lên phía trên quả bóng." },
        { title: "Pha 2: Khóa mu chính diện & Vung xuyên tâm", jointAngle: "Cổ chân duỗi thẳng chúc mũi giày 62°–64°", centerOfGravity: "Trục thân hơi đổ trước, mắt khóa vào tâm bóng", breathing: "Thở mạnh bùng nổ ngay khoảnh khắc tiếp xúc", detail: "Quất nhanh cẳng chân ra trước như lò xo, duỗi thẳng mũi giày chúc xuống mặt cỏ và sút mạnh phần dây giày (mu chính diện) xuyên đúng tâm bóng.", commonMistake: "Chích mũi giày hoặc lỏng cổ chân làm bóng yếu và lệch khung thành.", fix: "Khóa cứng cổ chân sao cho phần mu dây giày phẳng hoàn toàn lúc chạm." },
        { title: "Pha 3: Bật theo đà & Tiếp đất bằng chân sút", jointAngle: "Chân sút vung cao 86° theo hướng cầu môn", centerOfGravity: "Bật nhẹ tiến lên và tiếp đất bằng chính chân sút", breathing: "Thở điều hòa sẵn sàng băng vào đá bồi", detail: "Vung chân xuyên qua vị trí bóng theo hướng mục tiêu; lực quán tính nhấc nhẹ người tiến tới và đáp đất vững bằng chính chân vừa sút.", commonMistake: "Hãm chân lại ngay sau khi chạm làm mất hơn 30% lực sút.", fix: "Duy trì quỹ đạo vung chân xuyên suốt hướng thẳng vào góc lưới." }
      ],
      mistakes: [
        { mistake: "Bóng bay vọt xà do ngả người ra sau hoặc đặt chân trụ quá sau", fix: "Đổ vai và ngực về trước trên bóng, đặt chân trụ ngang đúng tâm bóng." },
        { mistake: "Mũi giày quẹt xuống cỏ do chân trụ đứng quá thấp", fix: "Hơi kiễng nhẹ gót chân trụ hoặc nghiêng nhẹ hông để có khoảng vung." }
      ],
      criteria: [
        { label: "Đà chạy hợp lý, đặt chân trụ chuẩn và đổ thân trên bóng", maxPoints: 3 },
        { label: "Duỗi khóa mu chính diện và quất cẳng chân xuyên tâm bóng", maxPoints: 4 },
        { label: "Bóng bay căng đúng khung thành, theo đà tiếp đất chuẩn", maxPoints: 3 }
      ]
    },
    {
      id: "ls_fb_9", sportId: "football", motionKey: "football_shield_wallpass", title: "Bài 9: Che chắn bóng & bật tường 2 người", level: "Nâng cao", duration: "Tuần 9 • 2 tiết / tuần",
      summary: "Vận dụng tư thế hạ trọng tâm đặt vai – tay che chắn an toàn trước hậu vệ, sau đó chuyền một chạm và bứt tốc chạy chỗ đón bóng bật tường.",
      steps: [
        { title: "Pha 1: Che chắn bóng an toàn bằng vai – tay", jointAngle: "Hai gối chùng sâu 44°–48°, tay phải dang mở 70°–76°", centerOfGravity: "Xoay thân chắn giữa hậu vệ và bóng, giữ bóng ở chân xa", breathing: "Hít thở đều, giữ vai chắc chắn nhưng không vung cùi chỏ", detail: "Đặt thân người ngang giữa bóng và hậu vệ phía sau, hạ thấp trọng tâm rộng chân, giữ bóng bằng chân xa đối thủ và dùng cánh tay – vai cảm nhận vị trí áp sát (không đẩy hay vung tay phạm lỗi).", commonMistake: "Đứng thẳng lưng hoặc dùng cùi chỏ đánh đẩy gây phạm lỗi trực tiếp.", fix: "Hạ thấp hông rộng chân làm trụ và chỉ đặt cẳng tay/vai cảm nhận khoảng cách." },
        { title: "Pha 2: Chuyền một chạm cho đồng đội", jointAngle: "Xoay thân hướng đồng đội, mở lòng trong 86°", centerOfGravity: "Chuyển trọng tâm gọn sang chân trụ để đẩy bóng", breathing: "Thở ra gọn khi chuyền bóng dứt khoát", detail: "Khi hậu vệ áp sát, xoay nhanh người đẩy đường chuyền sệt một chạm bằng lòng trong cho đồng đội đang mở góc ở bên cạnh (tạo đỉnh tam giác bật tường).", commonMistake: "Chuyền quá chậm hoặc sai hướng khiến đồng đội không bật một chạm được.", fix: "Chuyền dứt khoát vào chân thuận phía xa hậu vệ của đồng đội." },
        { title: "Pha 3: Bứt tốc chạy chỗ đón bóng bật tường", jointAngle: "Đổ thân 18°–20° tăng tốc vòng qua lưng hậu vệ", centerOfGravity: "Chạy thẳng vào khoảng trống đón đường trả bóng", breathing: "Giữ nhịp thở khi chạy chỗ và khống chế bước một", detail: "Ngay khi bóng rời chân, lập tức tăng tốc vượt qua hậu vệ vào khoảng trống phía trước để đón đường chuyền trả một chạm (give-and-go) của đồng đội.", commonMistake: "Chuyền xong đứng yên nhìn đồng đội mà không di chuyển thoát kèm.", fix: "Ghi nhớ nguyên tắc bật tường: Chuyền xong là bứt tốc chạy ngay." }
      ],
      mistakes: [
        { mistake: "Giữ bóng ở chân gần hậu vệ nên dễ bị thò chân chọc mất", fix: "Luôn giấu bóng ở phía chân xa hậu vệ nhất." },
        { mistake: "Cự ly giữa 2 người quá gần hoặc quá xa khi bật tường", fix: "Duy trì khoảng cách lý tưởng 4–6m để chuyền một chạm mượt mà." }
      ],
      criteria: [
        { label: "Hạ trọng tâm che chắn bóng đúng luật bằng vai – tay, không phạm lỗi", maxPoints: 3 },
        { label: "Chuyền lòng trong một chạm chuẩn xác và đúng nhịp", maxPoints: 3 },
        { label: "Bứt tốc chạy chỗ thoát kèm đón bóng bật tường mượt mà", maxPoints: 4 }
      ]
    },
    {
      id: "ls_fb_10", sportId: "football", motionKey: "football_combo_match", title: "Bài 10: Luật sân nhỏ & đấu tập tổng hợp", level: "Nâng cao", duration: "Tuần 10 • 2 tiết / tuần",
      summary: "Tổng hợp chuỗi kỹ thuật dẫn – chuyền – sút trong đấu tập 3v3/5v5, nắm vững luật sân nhỏ 5/7 người (đặc biệt quy định cấm xoạc bóng an toàn).",
      steps: [
        { title: "Pha 1: Dẫn bóng mở tốc & Luật sân 5/7 người", jointAngle: "Thân đổ nhẹ 14°–16°, kiểm soát bóng sát chân", centerOfGravity: "Chạy linh hoạt giữ cự ly đội hình kim cương / tam giác", breathing: "Điều hòa nhịp thở trong không gian sân hẹp", detail: "Vận dụng dẫn bóng thoát áp lực trên sân nhỏ. Nắm chắc luật sân 5/7 học đường: cấm xoạc bóng trực tiếp (slide tackle) tránh chấn thương, đá biên bằng chân (không ném), thủ môn không được bắt bóng chuyền về bằng chân.", commonMistake: "Thực hiện động tác xoạc bóng nguy hiểm hoặc cầm bóng ném biên như sân 11.", fix: "Tuân thủ nghiêm quy tắc đứng trụ tranh chấp an toàn và đá biên sát vạch." },
        { title: "Pha 2: Phối hợp chuyền bật tường tốc độ", jointAngle: "Mở lòng trong 86° chuyền 1 chạm rồi bứt tốc", centerOfGravity: "Di chuyển không bóng liên tục mở góc chuyền", breathing: "Thở gọn khi chuyền, hít sâu lúc bứt tốc", detail: "Kết nối đồng đội bằng đường chuyền một chạm nhanh và chạy chỗ vào trung lộ nhận bóng trả lại, khai thác khoảng trống trong đội hình 3v3 hoặc 5v5.", commonMistake: "Cầm bóng rê dắt cá nhân quá lâu làm chậm nhịp tấn công.", fix: "Áp dụng luật 2–3 chạm trong đấu tập để tăng tốc độ luân chuyển bóng." },
        { title: "Pha 3: Dứt điểm ghi bàn & Tinh thần Fair-play", jointAngle: "Đổ thân 18°, duỗi khóa mu chính diện 62° sút góc", centerOfGravity: "Chọn góc sút trống xa thủ môn, tiếp đất an toàn", breathing: "Thở mạnh khi sút, giữ bình tĩnh suốt trận đấu", detail: "Ngay khi nhận bóng thuận lợi, chỉnh nhẹ nhịp và tung cú sút mu chính diện vào góc khung thành. Luân phiên thay người linh hoạt và tôn trọng quyết định trọng tài.", commonMistake: "Sút vội khi mất thăng bằng hoặc tranh cãi va chạm trên sân.", fix: "Bình tĩnh đặt vững chân trụ trước khi sút và đề cao an toàn đồng đội." }
      ],
      mistakes: [
        { mistake: "Đứng dồn cục cả đội quanh quả bóng trên sân nhỏ", fix: "Giữ cự ly giãn biên rộng để luôn có ít nhất 2 phương án chuyền." },
        { mistake: "Quên luật cấm xoạc bóng khi phòng thủ phản công", fix: "Dùng bước trượt ngang hạ trọng tâm che góc sút thay vì xoạc chân." }
      ],
      criteria: [
        { label: "Phối hợp mượt tổ hợp dẫn – chuyền bật tường – sút ghi bàn", maxPoints: 4 },
        { label: "Nắm vững và tuân thủ luật sân 5/7 người (cấm xoạc, đá biên)", maxPoints: 3 },
        { label: "Giữ cự ly đội hình, phối hợp 3v3/5v5 và tinh thần Fair-play", maxPoints: 3 }
      ]
    }
  ];

  const FOOTBALL_PLANS_10 = [
    {
      id: "lp_fb_1", sportId: "football", grade: "11", week: "Tuần 1", periodsPerWeek: 2,
      title: "Bài 1 (Tuần 1): Tư thế chuẩn bị & di chuyển không bóng",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Học sinh thực hiện chuẩn tư thế chờ thấp, chạy tăng tốc ngắn, dừng đột ngột hạ trọng tâm và bước trượt đổi hướng không bắt chéo chân.",
      session1: "Khởi động xoay khớp cổ chân – gối – hông và chạy nhẹ 2 vòng sân (6 phút). Xem video mô phỏng 3D Bài 1 phân tích góc đổ thân tăng tốc, góc gối 68° khi dừng và bước trượt ngang (14 phút). Tập không bóng theo còi qua 3 cọc tiêu định hướng (25 phút).",
      session2: "Bố trí 16 nón thành 4 làn chữ T và chữ Z theo bản đồ sân SVG (5 phút). Thực hành chạy tăng tốc 10m – phanh dừng – trượt ngang đổi hướng 4 tổ/em (22 phút). Tự đánh giá HUD và GV sửa lỗi bắt chéo chân (13 phút). Hồi tĩnh giãn cơ đùi – bắp chân (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_2", sportId: "football", grade: "11", week: "Tuần 2", periodsPerWeek: 2,
      title: "Bài 2 (Tuần 2): Dẫn bóng bằng lòng trong bàn chân",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Dẫn bóng bằng lòng trong với nhịp chạm ngắn giữ bóng sát chân (35–55cm), luân phiên hai chân và chủ động ngẩng mắt quan sát.",
      session1: "Khởi động cảm giác bóng (đảo chân, lăn gầm giày) (6 phút). Quan sát video 3D Bài 2 soi góc mở cổ chân ~74° và tư thế ngẩng đầu (14 phút). Tập tại chỗ đẩy bóng qua lại giữa 2 lòng trong bàn chân và dẫn chậm cự ly 10m (25 phút).",
      session2: "Chia nhóm dẫn bóng lòng trong cự ly 15m quay đầu, kết hợp trò chơi GV giơ thẻ số/màu để rèn thói quen ngẩng mắt quan sát (27 phút). Chấm điểm độ sát bóng và sửa lỗi đẩy bóng quá xa (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_3", sportId: "football", grade: "11", week: "Tuần 3", periodsPerWeek: 2,
      title: "Bài 3 (Tuần 3): Dẫn bóng bằng mu trong / mu ngoài",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Thực hiện thành thạo dẫn bóng tốc độ và ngoặt đổi hướng qua hàng cọc tiêu bằng mu ngoài và mu trong bàn chân.",
      session1: "Khởi động cổ chân và ôn dẫn lòng trong (6 phút). Xem video 3D Bài 3 (góc trên cao toàn sân) quan sát cách ngoặt qua 4 cọc tiêu bằng mu ngoài – mu trong (14 phút). Tập dẫn chậm chữ Z qua cọc khoảng cách 2m (25 phút).",
      session2: "Thu hẹp cọc tiêu 1.5m, tổ chức tập dẫn bóng tốc độ luồn cọc và tiếp sức theo tổ (27 phút). Đánh giá độ hạ trọng tâm khi cua và chấm điểm thực hành thang 10 (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_4", sportId: "football", grade: "11", week: "Tuần 4", periodsPerWeek: 2,
      title: "Bài 4 (Tuần 4): Đỡ (hãm) bóng sệt bằng lòng trong",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Mở lòng trong 90° sát mặt cỏ và thu rút nhẹ chân đúng thời điểm chạm để triệt tiêu xung lực bước một, bóng dừng gọn trước chân.",
      session1: "Khởi động khớp hông – gối – cổ chân (6 phút). Phân tích video 3D Bài 4 tốc độ 0.5x quan sát động tác rút chân hãm lực ngay lúc chạm bóng (14 phút). Tập mô phỏng rút chân không bóng và đỡ bóng lăn nhẹ cự ly 5m (25 phút).",
      session2: "Thực hành theo cặp cự ly 8–10m: 1 em chuyền sệt – 1 em đỡ hãm bóng trong ô vuông mục tiêu 1m × 1m rồi đổi vai (27 phút). GV chấm điểm kiểm soát bước một và sửa lỗi cứng chân (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_5", sportId: "football", grade: "11", week: "Tuần 5", periodsPerWeek: 2,
      title: "Bài 5 (Tuần 5): Đỡ bóng bổng thấp bằng đùi",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Nâng đùi vuông góc 90° đón bóng đúng phần cơ đùi giữa và thả mềm xuống theo chiều rơi để bóng nằm gọn trước mũi chân.",
      session1: "Khởi động nâng cao đùi và xoay hông (6 phút). Xem video 3D Bài 5 tốc độ 0.5x soi góc đùi 88° và pha thả mềm hạ đùi (14 phút). Học sinh tự tung bóng nhẹ bằng tay đỡ bằng đùi phải và đùi trái (25 phút).",
      session2: "Thực hành theo cặp cự ly 6–8m: 1 em tung bóng bổng thấp bằng tay – 1 em đỡ đùi cho bóng rơi gọn trước mũi chân rồi chuyền sệt trả lại (27 phút). Tự chấm HUD và GV sửa lỗi đỡ trúng đầu gối (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_6", sportId: "football", grade: "11", week: "Tuần 6", periodsPerWeek: 2,
      title: "Bài 6 (Tuần 6): Chuyền bóng sệt bằng lòng trong",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Đặt chân trụ ngang bóng cách 15–20cm, khóa chắc cổ chân mở 90° và chuyền bóng sệt chính xác tới chân đồng đội.",
      session1: "Khởi động và ôn đỡ bóng lòng trong (6 phút). Xem video 3D Bài 6 soi vị trí chân trụ, góc mở cổ chân 90° và pha lướt theo đà (14 phút). Tập vung chân tại chỗ và chuyền sệt cự ly 6m theo cặp (25 phút).",
      session2: "Tăng cự ly 10–12m, đặt cổng 2 cọc tiêu rộng 1.5m ở giữa sân để rèn độ chính xác chuyền – đỡ liên hoàn bằng lòng trong (27 phút). Chấm điểm thực hành và nhận xét từng em (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_7", sportId: "football", grade: "11", week: "Tuần 7", periodsPerWeek: 2,
      title: "Bài 7 (Tuần 7): Chuyền bóng trung bình bằng mu trong",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Chạy đà chéo 30–45°, tiếp xúc mu trong vào nửa dưới tâm bóng tạo đường chuyền bổng vòng cung chuẩn xác cự ly 15–20m.",
      session1: "Khởi động kỹ cơ đùi sau và cổ chân (6 phút). Quan sát video 3D Bài 7 (góc ngang & góc trên cao) phân tích góc đà chéo 35° và điểm chạm nửa dưới bóng (14 phút). Tập mô phỏng chạy đà chéo không bóng và đá bóng nhẹ cự ly 12m (25 phút).",
      session2: "Thực hành cặp đôi cự ly 15–20m chuyền mu trong vòng cung kết hợp bài đỡ đùi ở Tuần 5 (27 phút). GV kiểm tra điểm chạm mu trong và chấm điểm thang 10 (13 phút). Hồi tĩnh giãn cơ chân (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_8", sportId: "football", grade: "11", week: "Tuần 8", periodsPerWeek: 2,
      title: "Bài 8 (Tuần 8): Sút bóng bằng mu chính diện",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Giữ thân hơi đổ trước trên bóng tránh vọt xà, khóa thẳng cổ chân và vung chân mu chính diện xuyên tâm bóng vào khung thành mini.",
      session1: "Khởi động kỹ khớp gối, hông, cơ đùi trước – sau (8 phút). Xem video 3D Bài 8 tốc độ 0.25x / 0.5x soi góc đổ thân 18° và duỗi mũi giày 62° (12 phút). Tập đặt chân trụ và vung chân sút bóng chết cự ly 9m (25 phút).",
      session2: "Thực hành sút bóng chết và bóng lăn chậm vào khung thành mini chia 2 góc mục tiêu, đảm bảo an toàn khu vực sau cầu môn (27 phút). Tự chấm HUD và GV đánh giá lực sút – độ chính xác (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_9", sportId: "football", grade: "11", week: "Tuần 9", periodsPerWeek: 2,
      title: "Bài 9 (Tuần 9): Che chắn bóng & bật tường 2 người",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Đặt vai – tay che chắn bóng an toàn đúng luật, sau đó thực hiện chuyền một chạm và bứt tốc chạy chỗ đón bóng bật tường 2 người.",
      session1: "Khởi động di chuyển không bóng và chuyền 1 chạm (6 phút). Xem video 3D Bài 9 phân tích tư thế che chắn trước hậu vệ áo đỏ và pha bật tường với đồng đội áo xanh (14 phút). Tập che chắn bóng thụ động 1v1 và bật tường qua cọc (25 phút).",
      session2: "Thực hành tổ hợp 3 người (1 hậu vệ áp sát nhẹ, 2 người bật tường) cự ly 5–6m, luân phiên đổi vai (27 phút). GV nhắc lỗi dùng cùi chỏ đẩy người và chấm điểm phối hợp (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_fb_10", sportId: "football", grade: "11", week: "Tuần 10", periodsPerWeek: 2,
      title: "Bài 10 (Tuần 10): Luật sân nhỏ & đấu tập tổng hợp",
      teacherName: "Thầy Nguyễn Minh Tuấn",
      objectives: "Vận dụng tổ hợp dẫn – chuyền – sút vào đấu tập 3v3/5v5, nắm vững luật sân 5/7 người (cấm xoạc bóng, đá biên bằng chân, tinh thần Fair-play).",
      session1: "Khởi động toàn thân và phổ biến luật sân nhỏ 5/7 người (cấm xoạc bóng, đá biên, lỗi chuyền về, thay người) (12 phút). Xem video 3D Bài 10 tổ hợp 9.5 giây dẫn – bật tường – sút (8 phút). Tập bài liên hoàn dẫn 5m – bật tường – sút cầu môn (25 phút).",
      session2: "Tổ chức đấu tập vòng tròn 3v3 hoặc 5v5 (mỗi trận 8–10 phút), học sinh luân phiên làm trọng tài nhắc luật cấm xoạc bóng và tính điểm (32 phút). Tổng kết đánh giá chủ đề Bóng đá cơ bản và hồi tĩnh (13 phút).",
      updatedAt: "2026-12-19"
    }
  ];

  function syncFootballCurriculum() {
    const api = window.SportAPI;
    if (!api) return;
    if (Array.isArray(api.MOTION_PRESETS)) {
      FOOTBALL_PRESETS_10.forEach(function (pr) {
        if (!api.MOTION_PRESETS.some(function (x) { return x.key === pr.key; })) {
          api.MOTION_PRESETS.push(pr);
        }
      });
    }
    try {
      const has10Ls = api.getLessonsBySport("football").length >= 10;
      const has10Lp = api.getLessonPlans().filter(function (p) { return p.sportId === "football"; }).length >= 10;
      if (localStorage.getItem(FOOTBALL_CURRICULUM_FLAG) === "1" && has10Ls && has10Lp) return;
      const oldIds = FOOTBALL_LESSONS_10.map(function (l) { return l.id; });
      const existingLessons = api.getLessons().filter(function (l) {
        return oldIds.indexOf(l.id) === -1;
      });
      const badList = existingLessons.filter(function (l) { return l.sportId === "badminton"; });
      const restList = existingLessons.filter(function (l) { return l.sportId !== "badminton"; });
      api.saveLessons(badList.concat(FOOTBALL_LESSONS_10).concat(restList));

      const oldPlanIds = FOOTBALL_PLANS_10.map(function (p) { return p.id; });
      const existingPlans = api.getLessonPlans().filter(function (p) {
        return oldPlanIds.indexOf(p.id) === -1;
      });
      const badPlans = existingPlans.filter(function (p) { return p.sportId === "badminton"; });
      const restPlans = existingPlans.filter(function (p) { return p.sportId !== "badminton"; });
      api.saveLessonPlans(badPlans.concat(FOOTBALL_PLANS_10).concat(restPlans));
      localStorage.setItem(FOOTBALL_CURRICULUM_FLAG, "1");
    } catch (e) {
      return;
    }
  }

  const BASKETBALL_CURRICULUM_FLAG = "sportcoach_basketball_10_v1";

  const BASKETBALL_PRESETS_10 = [
    { key: "basketball_defense", sportId: "basketball", label: "Bóng rổ — Bài 1: Tư thế chuẩn bị & bước trượt phòng thủ" },
    { key: "basketball_dribble_spot", sportId: "basketball", label: "Bóng rổ — Bài 2: Dẫn bóng tại chỗ (2 tay)" },
    { key: "basketball_dribble", sportId: "basketball", label: "Bóng rổ — Bài 3: Dẫn bóng di chuyển & đổi hướng qua cọc" },
    { key: "basketball_pivot", sportId: "basketball", label: "Bóng rổ — Bài 4: Dừng 2 bước & xoay chân trụ (pivot)" },
    { key: "basketball_pass_chest", sportId: "basketball", label: "Bóng rổ — Bài 5: Chuyền – bắt bóng 2 tay trước ngực" },
    { key: "basketball_pass_bounce", sportId: "basketball", label: "Bóng rổ — Bài 6: Chuyền bóng 2 tay đập đất" },
    { key: "basketball_pass_shoulder", sportId: "basketball", label: "Bóng rổ — Bài 7: Chuyền bóng 1 tay trên vai" },
    { key: "basketball_shoot", sportId: "basketball", label: "Bóng rổ — Bài 8: Ném rổ 1 tay trên vai (B.E.E.F)" },
    { key: "basketball_layup", sportId: "basketball", label: "Bóng rổ — Bài 9: Lên rổ 2 bước (lay-up)" },
    { key: "basketball_combo_3x3", sportId: "basketball", label: "Bóng rổ — Bài 10: Tổ hợp, luật 3×3 & đấu tập" }
  ];

  const BASKETBALL_LESSONS_10 = [
    {
      id: "ls_bk_1", sportId: "basketball", motionKey: "basketball_defense", title: "Bài 1: Tư thế chuẩn bị & bước trượt phòng thủ", level: "Cơ bản", duration: "Tuần 1 • 2 tiết / tuần",
      summary: "Xây dựng tư thế phòng thủ nền tảng với hông hạ thấp, lưng thẳng, bước trượt ngang không bắt chéo chân và hai tay dang rộng kiểm soát đường chuyền.",
      steps: [
        { title: "Pha 1: Hạ thấp hông & Dang tay kiểm soát", jointAngle: "Hai gối gập sâu 60°–64°, hai chân rộng hơn vai", centerOfGravity: "Hạ thấp hông, dồn lực đều lên nửa bàn chân trước, lưng thẳng", breathing: "Hít thở đều, mắt nhìn ngang vùng hông đối thủ", detail: "Đứng hai chân rộng hơn vai, hạ thấp hông như đang ngồi ghế, giữ lưng thẳng ngẩng ngực và dang rộng hai tay ngang vai (lòng bàn tay hướng ra ngoài) để mở rộng phạm vi chắn bóng.", commonMistake: "Đứng quá cao hoặc cúi gập lưng về trước khiến dễ mất thăng bằng.", fix: "Hạ trọng tâm bằng cách gập gối và giữ ngực mở thẳng." },
        { title: "Pha 2: Bước trượt ngang không chéo chân", jointAngle: "Gối duy trì độ gập ổn định, khoảng cách chân luôn rộng", centerOfGravity: "Trọng tâm trượt phẳng theo phương ngang", breathing: "Thở đều theo nhịp bước mở – khép", detail: "Di chuyển sang hướng nào thì bước mở chân cùng phía trước rồi kéo trượt chân còn lại theo sau (đẩy – trượt), tuyệt đối không để hai chân chạm nhau hoặc bắt chéo.", commonMistake: "Bắt chéo chân hoặc chụm sát hai bàn chân làm dễ bị vấp ngã khi đối thủ đổi hướng.", fix: "Luôn giữ khoảng cách tối thiểu rộng bằng vai giữa hai bàn chân." },
        { title: "Pha 3: Đổi hướng trượt & Giữ đầu ngang bằng", jointAngle: "Đạp mép ngoài chân trụ bật đổi chiều mượt", centerOfGravity: "Ổn định không nhấp nhô lên xuống", breathing: "Điều hòa nhịp thở bám sát người tấn công", detail: "Đạp mạnh chân ngoài để đổi hướng trượt ngược lại, giữ đầu di chuyển trên một đường ngang ổn định để không mất nhịp tốc độ.", commonMistake: "Nhảy tưng lên mỗi bước trượt làm chậm phản xạ đổi hướng.", fix: "Giữ bàn chân lướt sát mặt sàn và duy trì hông thấp suốt bài." }
      ],
      mistakes: [
        { mistake: "Bắt chéo chân khi trượt ngang khiến mất thăng bằng", fix: "Luyện khẩu lệnh 'Mở – Kéo' chậm trước khi tăng tốc độ trượt." },
        { mistake: "Chống tay lên đầu gối hoặc thả lỏng tay sát thân", fix: "Luôn giữ hai tay dang rộng chủ động che tầm nhìn và hướng chuyền." }
      ],
      criteria: [
        { label: "Hạ thấp hông, lưng thẳng và giữ trọng tâm trên nửa bàn chân", maxPoints: 3 },
        { label: "Bước trượt ngang đúng nhịp mở – kéo, không bắt chéo chân", maxPoints: 4 },
        { label: "Hai tay dang rộng kiểm soát tốt, đầu không nhấp nhô", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_2", sportId: "basketball", motionKey: "basketball_dribble_spot", title: "Bài 2: Dẫn bóng tại chỗ", level: "Cơ bản", duration: "Tuần 2 • 2 tiết / tuần",
      summary: "Luyện cảm giác bóng bằng đệm đầu ngón tay (tuyệt đối không vỗ bằng lòng bàn tay), tập đều cả hai tay phải – trái và giữ mắt ngẩng quan sát.",
      steps: [
        { title: "Pha 1: Dẫn bóng tại chỗ bằng tay phải", jointAngle: "Gối chùng 46°, khuỷu tay co mở 28°–64°", centerOfGravity: "Hạ trọng tâm cân bằng, tay trái nâng ngang che bóng", breathing: "Hít thở đều giữ vai thả lỏng", detail: "Xòe rộng các ngón tay, dùng phần đệm đầu ngón tay ấn bóng thẳng xuống sàn bên cạnh mũi chân phải sao cho bóng nảy đều ngang thắt lưng – hông.", commonMistake: "Vỗ bẹp bằng cả lòng bàn tay gây tiếng kêu to và bóng nảy lệch.", fix: "Tạo khoảng hở nhẹ giữa lòng bàn tay và bóng, chỉ để đệm ngón tay tiếp xúc." },
        { title: "Pha 2: Đẩy bóng thấp đổi tay trước mặt", jointAngle: "Ấn bóng chéo thấp trước hai gối, ngẩng đầu quan sát", centerOfGravity: "Giữ thân ổn định không cúi gằm nhìn bóng", breathing: "Thở đều khi chuyển nhịp sang tay trái", detail: "Sau 3–4 nhịp tay phải đều, đẩy bóng chéo thấp qua tâm trước hai gối sang tay trái; mắt luôn ngẩng hướng về phía trước sân.", commonMistake: "Cúi đầu nhìn bóng liên tục không quan sát được đồng đội.", fix: "Tập nhìn thẳng một điểm cố định trên tường/bảng rổ trong khi dẫn." },
        { title: "Pha 3: Dẫn bóng đều bằng tay trái", jointAngle: "Lặp lại nhịp ấn cổ tay – khuỷu tay bằng tay trái", centerOfGravity: "Tay phải nâng che chắn ngang ngực", breathing: "Duy trì nhịp thở và lực ấn đều giữa hai tay", detail: "Rèn tay không thuận ấn bóng với độ cao và lực ngang bằng tay thuận, cổ tay gập thả mềm khi đón bóng nảy lên để giảm tiếng đập.", commonMistake: "Dẫn tay trái quá cao ngang vai dễ bị đối thủ cướp bóng.", fix: "Kiểm soát độ cao bóng nảy luôn nằm dưới mức hông." }
      ],
      mistakes: [
        { mistake: "Vỗ bóng bằng lòng bàn tay hoặc ngửa tay múc bóng (lỗi mang bóng)", fix: "Giữ đệm ngón tay đặt trên đỉnh – sau bóng và ấn xuống bằng cổ tay." },
        { mistake: "Đứng thẳng đơ cả thân nhún theo quả bóng", fix: "Giữ thân và vai yên tĩnh, chỉ phát lực từ khuỷu tay và cổ tay." }
      ],
      criteria: [
        { label: "Dùng đệm đầu ngón tay ấn bóng (không vỗ lòng bàn tay)", maxPoints: 4 },
        { label: "Độ cao bóng nảy đều dưới mức hông, mắt ngẩng quan sát", maxPoints: 3 },
        { label: "Thực hiện thành thạo và đều nhịp bằng cả hai tay", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_3", sportId: "basketball", motionKey: "basketball_dribble", title: "Bài 3: Dẫn bóng di chuyển & đổi hướng", level: "Trung bình", duration: "Tuần 3 • 2 tiết / tuần",
      summary: "Phối hợp dẫn bóng di chuyển, nghiêng vai bảo vệ bóng và thực hiện cú đổi tay Crossover thấp trước mặt luồn lách qua hàng cọc tiêu.",
      steps: [
        { title: "Pha 1: Dẫn tiến & Nghiêng vai bảo vệ bóng", jointAngle: "Thân đổ trước 18°–20°, tay không dẫn che ngang ngực", centerOfGravity: "Hạ thấp vai trong ngăn hướng áp sát của cọc/hậu vệ", breathing: "Hít vào đều theo nhịp bước chạy", detail: "Khi dẫn tay phải qua bên phải cọc tiêu, hơi nghiêng vai trái vào giữa để bảo vệ bóng và đẩy bóng hơi chếch về trước hướng di chuyển.", commonMistake: "Dẫn bóng ngay trước cọc/người kèm nên dễ bị chọc mất.", fix: "Luôn dẫn bóng bằng tay xa cọc tiêu (tay ngoài) nhất." },
        { title: "Pha 2: Đổi tay Crossover thấp trước mặt", jointAngle: "Hạ gối sâu 50°, đẩy bóng chéo thấp ngang gối", centerOfGravity: "Chuyển trọng tâm nhanh sang bên trái theo bóng", breathing: "Thở ra gọn đúng nhịp đẩy đổi tay", detail: "Cách cọc tiêu khoảng 1m, ấn mạnh bóng chéo thấp dưới tầm gối sang tay trái kết hợp động tác nghiêng vai giả để đổi hướng sắc nét.", commonMistake: "Đổi tay quá cao ngang ngực làm bóng lộ trước mặt đối thủ.", fix: "Hạ thấp hông để đường bóng Crossover đi sát dưới mức đầu gối." },
        { title: "Pha 3: Liên hoàn qua cọc & Tăng tốc thoát", jointAngle: "Chuyển đổi nhịp nhàng phải – trái – phải", centerOfGravity: "Đổ thân tăng tốc sau cọc tiêu cuối", breathing: "Điều hòa nhịp thở và ngẩng mắt nhìn rổ", detail: "Tiếp tục dùng tay trái vượt cọc giữa rồi Crossover về tay phải qua cọc cuối, giữ nhịp chạm gọn và tăng tốc hướng về khu vực bảng rổ.", commonMistake: "Đập bóng vào cọc hoặc chạm hai tay cùng lúc phạm lỗi.", fix: "Chỉ dùng một tay đẩy bóng mỗi nhịp và đổi tay dứt khoát trước cọc." }
      ],
      mistakes: [
        { mistake: "Đứng quá thẳng khi đổi hướng khiến cua vòng rộng và chậm", fix: "Gập gối hạ thấp vai ở ngay thời điểm chuyển tay." },
        { mistake: "Để tay phụ chạm vào bóng trong lúc đổi tay", fix: "Dứt khoát rời tay cũ hoàn toàn trước khi tay mới đón bóng nảy lên." }
      ],
      criteria: [
        { label: "Dẫn bóng bằng tay ngoài và nghiêng vai bảo vệ bóng tốt", maxPoints: 3 },
        { label: "Đổi tay Crossover thấp dưới gối sắc nét qua đủ 3 cọc tiêu", maxPoints: 4 },
        { label: "Không phạm lỗi, giữ thăng bằng và tăng tốc tốt", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_4", sportId: "basketball", motionKey: "basketball_pivot", title: "Bài 4: Dừng 2 bước & xoay chân trụ (pivot)", level: "Cơ bản", duration: "Tuần 4 • 2 tiết / tuần",
      summary: "Kiểm soát quán tính khi bắt bóng bằng kỹ thuật dừng 2 bước (1–2) hạ trọng tâm và xoay chân trụ cố định mà không phạm lỗi chạy bước.",
      steps: [
        { title: "Pha 1: Dừng 2 bước (1–2) phanh thăng bằng", jointAngle: "Hai gối gập sâu 54°–56°, cầm bóng hai tay sát ngực", centerOfGravity: "Hạ thấp hông hãm quán tính chạy tới", breathing: "Thở ra gọn siết nhẹ cơ lõi lúc phanh dừng", detail: "Khi nhận hoặc dừng dẫn bóng, chạm sàn lần lượt chân trái (bước 1 — trở thành chân trụ) rồi chân phải (bước 2 — phanh cân bằng) với gối chùng thấp.", commonMistake: "Dừng quá thẳng lưng khiến người bị trôi bước thêm (lỗi chạy bước).", fix: "Hạ thấp hông ngay từ bước 1 và đặt bước 2 rộng vững để phanh." },
        { title: "Pha 2: Xoay chân trụ tiến (Front Pivot)", jointAngle: "Nửa bàn chân trước chân trái dính cố định trên sàn", centerOfGravity: "Giữ trọng tâm thấp xoay đều trên mũi chân trụ", breathing: "Hít thở đều quét góc chuyền và hướng rổ", detail: "Giữ cố định chân trái làm trục xoay, bước chân phải quay sang hướng trước để mở góc chuyền hoặc quan sát đồng đội mà không nhấc chân trụ.", commonMistake: "Nhấc hoặc trượt lê chân trụ khi đang xoay người.", fix: "Dồn lực vững lên phần ức bàn chân trái và chỉ xoay gót trên trục." },
        { title: "Pha 3: Xoay chân trụ lùi (Reverse Pivot)", jointAngle: "Chân phải bước xoay ra sau ~72°, bóng ôm gọn che chắn", centerOfGravity: "Giữ vững thăng bằng rồi trở về tư thế 3 mối đe dọa", breathing: "Thở đều sẵn sàng chuyền hoặc ném", detail: "Xoay ngược chân phải ra phía sau để che chắn bóng thoát áp lực phòng thủ, giữ bóng gọn hai tay trước ngực – cằm.", commonMistake: "Đổi chân trụ từ trái sang phải giữa chừng (phạm luật chạy bước).", fix: "Ghi nhớ: chân chạm sàn đầu tiên khi dừng 1–2 là chân trụ cố định." }
      ],
      mistakes: [
        { mistake: "Lê hoặc đổi chân trụ làm phạm lỗi chạy bước (traveling)", fix: "Hơi kiễng nhẹ gót chân trụ để xoay êm trên phần ức bàn chân." },
        { mistake: "Giơ bóng cao lỏng lẻo khi xoay dễ bị gạt mất", fix: "Ôm bóng chắc bằng hai tay gần thân người, khuỷu tay hơi mở bảo vệ." }
      ],
      criteria: [
        { label: "Thực hiện dừng 2 bước (1–2) hạ trọng tâm phanh thăng bằng vững", maxPoints: 3 },
        { label: "Giữ cố định một chân trụ suốt pha xoay tiến và xoay lùi", maxPoints: 4 },
        { label: "Che giữ bóng an toàn, không phạm lỗi chạy bước", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_5", sportId: "basketball", motionKey: "basketball_pass_chest", title: "Bài 5: Chuyền – bắt bóng 2 tay trước ngực", level: "Cơ bản", duration: "Tuần 5 • 2 tiết / tuần",
      summary: "Phối hợp bước chân tạo đà, đẩy thẳng hai tay ngang ngực kết hợp xoay cổ tay hướng ngoài và thu gọn tay êm khi bắt bóng trả lại.",
      steps: [
        { title: "Pha 1: Cầm bóng trước ngực & Bước tạo đà", jointAngle: "Khuỷu tay gập ~96°–100° khép tự nhiên, bước 1 chân trước", centerOfGravity: "Chuyển trọng tâm về phía trước theo bước chân", breathing: "Hít vào trước khi đẩy bóng", detail: "Cầm hai bên hông bóng bằng đầu ngón tay (hai ngón cái đặt phía sau bóng tạo hình chữ W), giữ bóng ngang ngực và bước một chân về phía bạn nhận.", commonMistake: "Dang khuỷu tay quá rộng sang hai bên làm giảm lực đẩy thẳng.", fix: "Giữ hai khuỷu tay khép gọn tự nhiên cạnh sườn." },
        { title: "Pha 2: Đẩy thẳng tay & Xoay cổ tay hướng ngoài", jointAngle: "Hai cánh tay duỗi thẳng 172°, ngón cái xoay chúc xuống ngoài", centerOfGravity: "Dồn lực vững lên chân trước lúc bóng rời tay", breathing: "Thở ra dứt khoát khi đẩy bóng", detail: "Đẩy thẳng mạnh hai tay về phía ngực đồng đội, kết thúc bằng động tác vẩy cổ tay xoay lòng bàn tay hướng ra ngoài và hai ngón cái chúc xuống sàn.", commonMistake: "Chuyền bóng bay bổng hình cầu vồng hoặc lệch sang một bên.", fix: "Giữ lực hai tay cân bằng và đẩy bóng bay căng phẳng ngang tầm ngực." },
        { title: "Pha 3: Vươn tay đón & Bắt gọn trước ngực", jointAngle: "Vươn tay đón rồi gập khuỷu thu bóng êm về ngực", centerOfGravity: "Lùi nhẹ trọng tâm hãm lực bóng đến", breathing: "Thở đều sẵn sàng pha xử lý tiếp theo", detail: "Khi bạn chuyền trả, giơ hai tay làm mục tiêu trước ngực, xòe ngón tay đón bóng và thu nhẹ về thân để giảm xung lực mà không để bóng bật ra.", commonMistake: "Giữ cứng cánh tay đón bóng dễ gây đau ngón tay hoặc văng bóng.", fix: "Thả mềm cổ tay và thu khuỷu về ngực đồng bộ lúc chạm bóng." }
      ],
      mistakes: [
        { mistake: "Không bước chân tạo đà nên đường chuyền yếu", fix: "Gắn động tác bước 1 chân lên trước đồng thời với pha đẩy tay." },
        { mistake: "Không xoay cổ tay hướng ngoài ở cuối pha chuyền", fix: "Kiểm tra cuối pha: hai mu bàn tay quay vào nhau, ngón cái chỉ xuống đất." }
      ],
      criteria: [
        { label: "Cầm bóng chuẩn trước ngực và bước chân chuyển trọng tâm tốt", maxPoints: 3 },
        { label: "Đẩy thẳng hai tay, xoay cổ tay hướng ngoài đưa bóng phẳng căng", maxPoints: 4 },
        { label: "Đón và bắt gọn bóng êm ái trước ngực", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_6", sportId: "basketball", motionKey: "basketball_pass_bounce", title: "Bài 6: Chuyền bóng 2 tay đập đất", level: "Cơ bản", duration: "Tuần 6 • 2 tiết / tuần",
      summary: "Luyện cú chuyền đập đất vượt qua tầm tay chắn của hậu vệ với điểm chạm sàn chuẩn khoảng 1/3 quãng đường tới bạn nhận (2/3 từ người chuyền).",
      steps: [
        { title: "Pha 1: Hạ trọng tâm & Canh điểm chạm 1/3", jointAngle: "Gối chùng 38°–46°, cầm bóng ngang ngực – bụng", centerOfGravity: "Hạ thấp thân để truyền bóng luồn qua dưới tay đối thủ", breathing: "Hít vào, mắt khóa đúng điểm chạm trên mặt sàn", detail: "Chọn điểm chạm sàn cách bạn nhận khoảng 1/3 tổng quãng đường (tức 2/3 tính từ người chuyền), hạ thấp gối và cầm bóng chắc hai tay.", commonMistake: "Đập bóng ở ngay giữa (1/2) hoặc quá gần chân mình làm bóng nảy chậm, thấp.", fix: "Đặt một vạch phấn/nón đánh dấu đúng vị trí 2/3 quãng đường để tập canh." },
        { title: "Pha 2: Đẩy chếch xuống & Xoay cổ tay ngoài", jointAngle: "Bước dài chân trước, hai tay đẩy thẳng chếch xuống sàn", centerOfGravity: "Chuyển mạnh trọng tâm về trước khi bóng rời tay", breathing: "Thở ra dứt khoát khi đẩy bóng xuống sàn", detail: "Bước một chân về trước, đẩy mạnh hai tay chếch xuống điểm ngắm đã chọn với động tác xoay cổ tay hướng ngoài (ngón cái chúc xuống) tạo xoáy gọn.", commonMistake: "Thả nhẹ bóng rơi tự do nên bóng nảy yếu không tới được đồng đội.", fix: "Dùng lực đẩy dứt khoát tương tự chuyền ngực nhưng hướng chếch xuống sàn." },
        { title: "Pha 3: Bóng nảy lên đúng tầm hông – ngực", jointAngle: "Giữ dáng tay theo đà rồi thu về tư thế sẵn sàng", centerOfGravity: "Cân bằng chuẩn bị di chuyển cắt rổ", breathing: "Thở đều quan sát bạn nhận bóng", detail: "Bóng chạm đúng điểm 2/3 sẽ bật thẳng lên êm ái vào đúng tầm hông – ngực của đồng đội, giúp bạn dễ dàng bắt gọn ngay lập tức.", commonMistake: "Chuyền đập đất quá gần chân bạn nhận làm bóng nảy sượt ống chân.", fix: "Lùi điểm ngắm chạm sàn lại thêm 30–50cm về phía mình." }
      ],
      mistakes: [
        { mistake: "Sai điểm chạm sàn làm bóng nảy quá thấp hoặc vọt quá đầu", fix: "Ghi nhớ tỷ lệ vàng: 2/3 từ người chuyền — 1/3 tới người nhận." },
        { mistake: "Đứng thẳng lưng chuyền làm dễ bị hậu vệ đưa tay chặn", fix: "Hạ thấp gối và bước chéo chân tạo góc chuyền thoáng qua hông đối thủ." }
      ],
      criteria: [
        { label: "Hạ trọng tâm, bước chân và đẩy chếch hai tay đúng kỹ thuật", maxPoints: 3 },
        { label: "Điểm chạm đất chính xác khoảng 1/3 quãng đường tới bạn nhận", maxPoints: 4 },
        { label: "Bóng nảy gọn lên đúng tầm hông – ngực đồng đội", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_7", sportId: "basketball", motionKey: "basketball_pass_shoulder", title: "Bài 7: Chuyền bóng 1 tay trên vai", level: "Trung bình", duration: "Tuần 7 • 2 tiết / tuần",
      summary: "Xoay thân tích lực, thu bóng lên trên vai sau và duỗi tay chuyền phẳng ngang tầm ngực ở cự ly trung bình – phản công nhanh.",
      steps: [
        { title: "Pha 1: Xoay thân & Đưa bóng lên trên vai sau", jointAngle: "Thân xoay ~44° sang phải, khuỷu tay phải gập 106°", centerOfGravity: "Dồn lực lên chân sau, tay trái đỡ nhẹ phía trước bóng", breathing: "Hít sâu mở lồng ngực tích lực", detail: "Đứng chân trái trước chân phải sau, xoay hông – vai sang phải, đưa bóng bằng tay phải ra ngang/trên vai (tay trái chỉ đỡ nhẹ giữ ổn định).", commonMistake: "Hạ khuỷu tay quá thấp dưới vai làm bóng đi xoáy lệch.", fix: "Giữ khuỷu tay phải ngang tầm vai và lòng bàn tay đặt ngay sau bóng." },
        { title: "Pha 2: Bước chân, xoay thân & Đẩy thẳng tay", jointAngle: "Xoay bật thân từ -44° → +28°, duỗi thẳng tay phải", centerOfGravity: "Chuyển mạnh trọng tâm từ chân sau sang chân trái trước", breathing: "Thở mạnh dứt khoát lúc duỗi tay phóng bóng", detail: "Bước chân trái về phía mục tiêu, buông tay trái, xoay mạnh hông – vai và duỗi thẳng cánh tay phải đẩy bóng đi ngang tầm ngực cự ly trung bình.", commonMistake: "Chỉ dùng lực tay ném mà không xoay hông nên đường chuyền yếu.", fix: "Bắt đầu phát lực từ bước chân trái và xoay mạnh thân trên trước." },
        { title: "Pha 3: Vẩy cổ tay theo hướng mục tiêu", jointAngle: "Cổ tay gập theo đà hướng thẳng ngực đồng đội", centerOfGravity: "Giữ vững thăng bằng trên chân trước rồi chạy chỗ", breathing: "Thở đều theo dõi đường bóng", detail: "Vẩy gọn cổ tay để các đầu ngón tay chỉ thẳng về ngực đồng đội ở cuối pha, giữ quỹ đạo bóng căng phẳng và chính xác.", commonMistake: "Vẩy cổ tay sang ngang làm bóng bay cong khó bắt.", fix: "Vẩy cổ tay thẳng xuống dọc trục hướng tới người nhận." }
      ],
      mistakes: [
        { mistake: "Ném bóng quá cao như ném tạ làm đồng đội khó đón phản công", fix: "Canh góc phóng phẳng để bóng đi ngang tầm ngực." },
        { mistake: "Mất thăng bằng bước chân sau khi chuyền", fix: "Đặt vững chân trái làm trụ phanh và xoay nhẹ gót chân phải theo đà." }
      ],
      criteria: [
        { label: "Xoay thân tích lực và đặt bóng chuẩn trên vai sau", maxPoints: 3 },
        { label: "Phối hợp bước chân – xoay hông – duỗi thẳng tay mạnh mẽ", maxPoints: 4 },
        { label: "Bóng bay phẳng ngang tầm ngực chính xác tới đồng đội", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_8", sportId: "basketball", motionKey: "basketball_shoot", title: "Bài 8: Ném rổ 1 tay trên vai (B.E.E.F)", level: "Trung bình", duration: "Tuần 8 • 2 tiết / tuần",
      summary: "Chuẩn hóa kỹ thuật ném rổ theo nguyên tắc B.E.E.F: Balance (cân bằng) – Eyes (mắt nhìn vành) – Elbow (khuỷu thẳng trục 90°) – Follow-through (vẩy cổ tay).",
      steps: [
        { title: "Pha 1: B & E — Cân bằng, mắt nhìn vành, khuỷu 90°", jointAngle: "Gối gập 64°, khuỷu tay ném vuông góc 90° thẳng trục rổ", centerOfGravity: "Hai chân rộng bằng vai, chân thuận tiến nhẹ nửa bàn chân", breathing: "Hít vào nhẹ ổn định nhịp tim", detail: "Đặt bóng trên đệm đầu ngón tay phải, tay trái đỡ nhẹ bên hông bóng (không đẩy). Gióng thẳng mũi chân – gối – khuỷu tay – vành rổ trên một đường thẳng, mắt khóa mục tiêu.", commonMistake: "Khuỷu tay bành ra ngoài làm bóng bay lệch sang trái hoặc phải.", fix: "Thu khuỷu tay sát thẳng trục vai tạo hình chữ L vuông 90°." },
        { title: "Pha 2: Bật dọc & Duỗi tay phóng cầu vồng", jointAngle: "Bật nhảy thẳng đứng, cánh tay duỗi thẳng 162°", centerOfGravity: "Truyền lực mượt từ chân → hông → vai → tay", breathing: "Thở ra êm ái khi bóng lăn khỏi ngón trỏ và ngón giữa", detail: "Đạp bật thẳng đứng hai chân lên cao, tách nhẹ tay trái và duỗi thẳng cánh tay phải hướng lên cao (góc phóng ~50°–52°) tạo quỹ đạo cầu vồng đẹp.", commonMistake: "Cả hai tay cùng đẩy bóng làm bóng mất xoáy và bay phẳng.", fix: "Giữ tay trái chỉ làm giá đỡ cân bằng rồi thả nhẹ khi rời bóng." },
        { title: "Pha 3: F — Cổ tay vẩy theo (Follow-through)", jointAngle: "Cổ tay gập sâu cổ thiên nga 74°, giữ dáng tay 1 nhịp", centerOfGravity: "Tiếp đất êm đúng vị trí bật nhảy bằng hai mũi chân", breathing: "Giữ tĩnh tư thế tới khi bóng lọt vành rổ", detail: "Vẩy mềm cổ tay tạo xoáy ngược (backspin) giúp bóng rơi ngọt vào tâm vành rổ, tiếp đất gối mềm sẵn sàng tranh bóng bật bảng.", commonMistake: "Rút tay về quá nhanh sau khi thả bóng.", fix: "Giữ nguyên dáng cổ tay gập hướng xuống rổ như 'thò tay vào lọ kẹo'." }
      ],
      mistakes: [
        { mistake: "Quỹ đạo ném quá thấp dễ đập mép trước vành rổ", fix: "Kết thúc động tác với khuỷu tay nâng cao ngang trên chân mày." },
        { mistake: "Bật nhảy lao quá xa về trước mất cân bằng", fix: "Bật thẳng lên và đáp xuống cùng một điểm trên mặt sân." }
      ],
      criteria: [
        { label: "Đứng cân bằng (Balance), mắt khóa vành rổ (Eyes)", maxPoints: 3 },
        { label: "Khuỷu tay vuông góc 90° thẳng trục (Elbow) và bật dọc mượt", maxPoints: 4 },
        { label: "Vẩy cổ tay cổ thiên nga tạo cầu vồng lọt rổ (Follow-through)", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_9", sportId: "basketball", motionKey: "basketball_layup", title: "Bài 9: Lên rổ 2 bước (lay-up)", level: "Nâng cao", duration: "Tuần 9 • 2 tiết / tuần",
      summary: "Lao vào từ góc 45°, đếm chuẩn nhịp bước 1 (phải) – bước 2 (trái) bật dọc nâng gối phải và thả bóng chạm góc trên ô vuông bảng rổ.",
      steps: [
        { title: "Pha 1: Bước 1 (Chân phải) từ góc 45°", jointAngle: "Góc tiếp cận 45°, thu gọn bóng hai tay khi đặt bước 1", centerOfGravity: "Bước dài chân phải mạnh mẽ tiến sát khu vực hình thang", breathing: "Hít vào đồng bộ nhịp thu bóng", detail: "Từ cánh phải góc 45°, sau nhịp dẫn bóng cuối cùng lập tức thu chắc bóng hai tay trước ngực đồng thời đặt bước 1 dài bằng chân phải (lên rổ tay phải).", commonMistake: "Bước thừa 3 bước sau khi ôm bóng phạm lỗi chạy bước.", fix: "Đếm to nhịp 'Thu – Một (phải) – Hai (trái) – Bật!' khi tập." },
        { title: "Pha 2: Bước 2 (Chân trái) & Bật dọc", jointAngle: "Bước 2 ngắn hơn chân trái, bật dọc kéo gối phải cao 86°", centerOfGravity: "Đổi đà chạy ngang thành sức bật thẳng đứng lên cao", breathing: "Thở ra gọn khi đạp bật lên không", detail: "Đặt bước 2 chân trái ngắn và chắc hơn để phanh chuyển hướng lực lên trên, đạp bật thẳng đứng lên cao đồng thời kéo nâng gối phải mạnh (như có sợi dây nối gối và khuỷu tay phải).", commonMistake: "Bật lao quá xa về trước chui xuống dưới gầm bảng rổ.", fix: "Tập trung đạp bật thẳng lên cao thay vì nhảy xa." },
        { title: "Pha 3: Đưa bóng chạm ô vuông góc 45°", jointAngle: "Duỗi thẳng tay phải 166°, vẩy nhẹ cổ tay thả bóng", centerOfGravity: "Tiếp đất mềm hai chân trong khu vực an toàn", breathing: "Thở đều quan sát bóng lọt rổ", detail: "Ở đỉnh điểm bật nhảy, đưa mềm tay phải thả bóng chạm đúng góc trên bên phải của ô vuông kẻ trên bảng rổ để bóng bật êm rơi thẳng qua vành rổ.", commonMistake: "Ném quá mạnh vào bảng khiến bóng bật văng ra xa khỏi vành.", fix: "Đặt bóng thật êm ở điểm cao nhất, chỉ dùng lực vẩy cổ tay nhẹ." }
      ],
      mistakes: [
        { mistake: "Lên rổ sai chân (lên tay phải nhưng bật bằng chân phải)", fix: "Nhớ quy tắc: Lên rổ tay PHẢI thì bước 1 PHẢI → bước 2 TRÁI → bật chân TRÁI." },
        { mistake: "Chạy thẳng chính diện bảng rổ thay vì góc 45°", fix: "Luôn xuất phát từ mép cánh chếch 45° để tận dụng ô vuông bảng rổ." }
      ],
      criteria: [
        { label: "Đúng nhịp bước 1 (phải) – bước 2 (trái) từ góc 45°, không chạy bước", maxPoints: 4 },
        { label: "Bật dọc thẳng đứng kết hợp kéo nâng gối phải tốt", maxPoints: 3 },
        { label: "Thả bóng êm chạm đúng góc trên ô vuông bảng rổ", maxPoints: 3 }
      ]
    },
    {
      id: "ls_bk_10", sportId: "basketball", motionKey: "basketball_combo_3x3", title: "Bài 10: Tổ hợp, luật 3×3 & đấu tập", level: "Nâng cao", duration: "Tuần 10 • 2 tiết / tuần",
      summary: "Phối hợp liên hoàn dẫn – chuyền – lên rổ, nắm vững lỗi chạy bước / hai lần dẫn và luật thi đấu bóng rổ 3×3 nửa sân (1 điểm / 2 điểm).",
      steps: [
        { title: "Pha 1: Dẫn bóng & Tránh lỗi hai lần dẫn", jointAngle: "Thân đổ nhẹ 18°, dẫn bóng chắc tay trước khi ôm", centerOfGravity: "Giữ cự ly đội hình thoáng trên nửa sân 3×3", breathing: "Giữ nhịp thở ổn định quan sát đồng đội", detail: "Mở đầu tổ hợp bằng pha dẫn bóng kiểm soát. Nắm rõ lỗi hai lần dẫn (double dribble): khi đã cầm bóng bằng hai tay dừng dẫn thì chỉ được chuyền hoặc ném, không được dẫn tiếp.", commonMistake: "Dừng dẫn ôm bóng rồi lại đập bóng xuống dẫn tiếp.", fix: "Đã cầm bóng hai tay thì lập tức xoay chân trụ tìm đường chuyền hoặc ném." },
        { title: "Pha 2: Chuyền – cắt rổ (Give & Go) 3×3", jointAngle: "Chuyền ngực 1 chạm rồi bứt tốc cắt vào góc 45°", centerOfGravity: "Chạy chỗ thoát khỏi hậu vệ áo đỏ nhận bóng trả", breathing: "Thở gọn lúc chuyền, hít sâu lúc bứt tốc cắt rổ", detail: "Chuyền ngực chắc chắn cho đồng đội bên cánh rồi lập tức bứt tốc cắt vào khoảng trống phía rổ để đón đường chuyền trả lại. Nắm luật 3×3: sau khi phòng thủ cướp bóng/bắt bật bảng phải đưa bóng ra ngoài vạch vòng cung mới được tấn công.", commonMistake: "Chuyền xong đứng yên tại chỗ hoặc quên đưa bóng ra ngoài vạch sau khi cướp.", fix: "Ghi nhớ luật 'check-out' (ra ngoài vòng cung) trong bóng rổ 3×3." },
        { title: "Pha 3: Lên rổ 2 bước & Luật tính điểm 3×3", jointAngle: "Bước 1 phải – bước 2 trái bật dọc, chạm ô vuông", centerOfGravity: "Hoàn thành dứt điểm đúng luật không chạy bước", breathing: "Thở đều duy trì thể lực trong 10 phút đấu 3×3", detail: "Kết thúc tổ hợp bằng pha lên rổ 2 bước chuẩn luật (không bước quá 2 bước sau khi bắt bóng). Trong 3×3: mỗi quả trong vòng cung tính 1 điểm, ngoài vòng cung tính 2 điểm; trận đấu kết thúc sau 10 phút hoặc đội nào chạm 21 điểm trước.", commonMistake: "Nhầm cách tính điểm 2/3 của sân 5×5 sang sân 3×3.", fix: "Ghi nhớ 3×3: ném phạt = 1đ, trong cung = 1đ, ngoài cung = 2đ, đồng hồ tấn công 12 giây." }
      ],
      mistakes: [
        { mistake: "Phạm lỗi cá nhân khi đẩy tay/ôm người lúc phòng thủ", fix: "Dùng bước trượt phòng thủ giữ thân trước đối thủ thay vì với tay." },
        { mistake: "Cả 3 người đứng dồn một góc không giãn không gian", fix: "Phân bổ 3 vị trí tam giác quanh vòng cung để mở góc cắt rổ." }
      ],
      criteria: [
        { label: "Thực hiện mượt tổ hợp dẫn – chuyền – lên rổ liên hoàn", maxPoints: 4 },
        { label: "Không phạm lỗi chạy bước, hai lần dẫn và hiểu luật 3×3", maxPoints: 3 },
        { label: "Phối hợp đồng đội 3×3 hiệu quả và thi đấu Fair-play", maxPoints: 3 }
      ]
    }
  ];

  const BASKETBALL_PLANS_10 = [
    {
      id: "lp_bk_1", sportId: "basketball", grade: "10", week: "Tuần 1", periodsPerWeek: 2,
      title: "Bài 1 (Tuần 1): Tư thế chuẩn bị & bước trượt phòng thủ",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Học sinh nắm vững tư thế phòng thủ hạ thấp hông, lưng thẳng, tay dang kiểm soát và trượt ngang không bắt chéo chân.",
      session1: "Khởi động xoay khớp cổ chân – gối – hông (6 phút). Xem video mô phỏng 3D Bài 1 quan sát góc gối 62° và tư thế dang tay (14 phút). Tập không bóng đứng tư thế chuẩn bị và trượt ngang theo hiệu lệnh tay giáo viên (25 phút).",
      session2: "Chia tổ tập bước trượt phòng thủ dọc đường biên hình thang (lane slide) 4 tổ × 20 giây (22 phút). Ghép cặp 'soi gương' 1 em di chuyển ngang – 1 em trượt bám theo không chéo chân (18 phút). Hồi tĩnh giãn cơ đùi (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_2", sportId: "basketball", grade: "10", week: "Tuần 2", periodsPerWeek: 2,
      title: "Bài 2 (Tuần 2): Dẫn bóng tại chỗ",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Dẫn bóng tại chỗ bằng đệm đầu ngón tay (không vỗ lòng bàn tay), giữ bóng dưới mức hông, ngẩng mắt quan sát và tập đều cả hai tay.",
      session1: "Khởi động đầu ngón tay (vê bóng, chuyền bóng quanh eo – gối) (6 phút). Quan sát video 3D Bài 2 soi nhịp khuỷu tay và pha đổi tay (14 phút). Tập dẫn bóng tại chỗ tay phải 30 giây, tay trái 30 giây, luân phiên đổi tay (25 phút).",
      session2: "Tập dẫn bóng tại chỗ kết hợp đọc số ngón tay giáo viên giơ lên để rèn mắt ngẩng (22 phút). Tự chấm HUD và GV sửa lỗi vỗ lòng bàn tay / dẫn quá cao (18 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_3", sportId: "basketball", grade: "10", week: "Tuần 3", periodsPerWeek: 2,
      title: "Bài 3 (Tuần 3): Dẫn bóng di chuyển & đổi hướng",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Thực hiện dẫn bóng di chuyển, nghiêng vai bảo vệ bóng và đổi tay Crossover thấp trước mặt luồn lách qua cọc tiêu.",
      session1: "Khởi động và ôn dẫn bóng tại chỗ (6 phút). Xem video 3D Bài 3 (góc trên cao toàn sân) quan sát pha Crossover qua 3 cọc tiêu (14 phút). Tập dẫn đi bộ rồi chạy chậm qua cọc chữ Z (25 phút).",
      session2: "Bố trí 3 hàng cọc tiêu theo bản đồ sân SVG, tổ chức tập dẫn bóng tốc độ đổi hướng và thi tiếp sức nhóm (27 phút). Chấm điểm độ thấp bóng và góc nghiêng vai bảo vệ bóng (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_4", sportId: "basketball", grade: "10", week: "Tuần 4", periodsPerWeek: 2,
      title: "Bài 4 (Tuần 4): Dừng 2 bước & xoay chân trụ (pivot)",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Thực hiện dừng 2 bước (1–2) hạ trọng tâm phanh thăng bằng vững và xoay chân trụ cố định không phạm lỗi chạy bước.",
      session1: "Khởi động cổ chân – gối (6 phút). Xem video 3D Bài 4 tốc độ 0.5x quan sát nhịp dừng 1–2 và xoay tiến/lùi trên mũi chân trái (14 phút). Tập dừng 2 bước không bóng rồi ôm bóng xoay chân trụ tại chỗ (25 phút).",
      session2: "Thực hành dẫn bóng 3 nhịp → dừng 2 bước → xoay chân trụ tiến & lùi theo còi giáo viên (27 phút). GV kiểm tra lỗi lê chân trụ / đổi chân trụ và chấm điểm (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_5", sportId: "basketball", grade: "10", week: "Tuần 5", periodsPerWeek: 2,
      title: "Bài 5 (Tuần 5): Chuyền – bắt bóng 2 tay trước ngực",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Đẩy thẳng hai tay ngang ngực, xoay cổ tay hướng ngoài (ngón cái chúc xuống) và bắt gọn bóng êm ái trước ngực.",
      session1: "Khởi động cổ tay và các ngón tay (6 phút). Xem video 3D Bài 5 phân tích vị trí tay chữ W và pha xoay cổ tay hướng ngoài (14 phút). Tập mô phỏng đẩy tay vào tường/theo cặp cự ly 4m (25 phút).",
      session2: "Tăng cự ly 6–7m, chia cặp chuyền – bắt 2 tay trước ngực liên tục 20 lần không rơi bóng, tăng dần tốc độ (27 phút). Chấm điểm độ phẳng đường bóng và tư thế bắt êm (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_6", sportId: "basketball", grade: "10", week: "Tuần 6", periodsPerWeek: 2,
      title: "Bài 6 (Tuần 6): Chuyền bóng 2 tay đập đất",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Thực hiện chuyền bóng 2 tay đập đất với điểm chạm sàn chuẩn khoảng 1/3 quãng đường tới bạn nhận bóng (2/3 từ người chuyền).",
      session1: "Khởi động và ôn chuyền ngực (6 phút). Xem video 3D Bài 6 soi điểm chạm sàn 2/3 (1/3 tới bạn nhận) và đường nảy lên ngực (14 phút). Kẻ vạch đánh dấu trên sàn và tập chuyền đập đất cặp đôi cự ly 5m (25 phút).",
      session2: "Tập nhóm 3 người: 1 em đứng giữa giơ tay làm hậu vệ thụ động, 2 em chuyền đập đất luồn qua hông về đúng tầm ngực (27 phút). GV chấm điểm độ chính xác điểm chạm sàn (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_7", sportId: "basketball", grade: "10", week: "Tuần 7", periodsPerWeek: 2,
      title: "Bài 7 (Tuần 7): Chuyền bóng 1 tay trên vai",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Xoay thân tích lực, bước chân chuyển trọng tâm và chuyền bóng 1 tay trên vai ngang tầm ngực ở cự ly trung bình.",
      session1: "Khởi động kỹ khớp vai, xoay eo và cổ tay (6 phút). Xem video 3D Bài 7 quan sát góc xoay thân 44° và pha duỗi thẳng tay (14 phút). Tập mô phỏng không bóng rồi chuyền nhẹ cự ly 7m (25 phút).",
      session2: "Tăng cự ly 10–12m, thực hành chuyền 1 tay trên vai theo cặp kết hợp đỡ bóng chắc trước ngực (27 phút). GV sửa lỗi hạ khuỷu tay thấp và chấm điểm (13 phút). Hồi tĩnh giãn cơ vai (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_8", sportId: "basketball", grade: "10", week: "Tuần 8", periodsPerWeek: 2,
      title: "Bài 8 (Tuần 8): Ném rổ 1 tay trên vai (B.E.E.F)",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Dựng chuẩn nguyên tắc B.E.E.F (Cân bằng – Mắt nhìn vành – Khuỷu thẳng trục 90° – Cổ tay vẩy theo) và hoàn thành 2 tổ ném thực hành.",
      session1: "Khởi động cổ tay và cảm giác ngón tay (6 phút). Phân tích video 3D Bài 8 tốc độ 0.25x / 0.5x soi góc khuỷu 90° và cổ tay cổ thiên nga (14 phút). Tập dáng ném 1 tay gần rổ 2m và trước gương HUD (25 phút).",
      session2: "Lùi ra cự ly trung bình và vạch ném phạt, mỗi em thực hiện 2 tổ × 10 quả ném B.E.E.F (27 phút). Tự chấm HUD và GV đánh giá trục khuỷu tay – quỹ đạo cầu vồng (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_9", sportId: "basketball", grade: "10", week: "Tuần 9", periodsPerWeek: 2,
      title: "Bài 9 (Tuần 9): Lên rổ 2 bước (lay-up)",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Đếm chuẩn nhịp bước 1 (phải) – bước 2 (trái) bật dọc nâng gối phải từ góc 45°, đưa bóng chạm êm ô vuông bảng rổ.",
      session1: "Khởi động khớp gối – cổ chân (6 phút). Xem video 3D Bài 9 tốc độ 0.25x soi nhịp bước 1–2 và điểm bóng chạm góc trên ô vuông bảng rổ (14 phút). Tập bước 1–2 không bóng và lên rổ từ cự ly 1 nhịp dẫn ở góc 45° (25 phút).",
      session2: "Chia 2 hàng (1 hàng lên rổ, 1 hàng bắt bóng bật bảng), thực hành dẫn 2 nhịp → lên rổ 2 bước chạm ô vuông (27 phút). GV kiểm tra lỗi sai chân bật / chạy bước và chấm điểm (13 phút). Hồi tĩnh (5 phút).",
      updatedAt: "2026-12-19"
    },
    {
      id: "lp_bk_10", sportId: "basketball", grade: "10", week: "Tuần 10", periodsPerWeek: 2,
      title: "Bài 10 (Tuần 10): Tổ hợp, luật 3×3 & đấu tập",
      teacherName: "Cô Đặng Thu Hà",
      objectives: "Phối hợp dẫn – chuyền – lên rổ liên hoàn, nắm chắc lỗi chạy bước / hai lần dẫn và luật thi đấu 3×3 nửa sân (1đ/2đ, check-out, 21đ).",
      session1: "Khởi động toàn thân và phổ biến luật 3×3 + lỗi chạy bước / hai lần dẫn (12 phút). Xem video 3D Bài 10 tổ hợp 9 giây dẫn – chuyền – cắt rổ lên rổ (8 phút). Tập bài liên hoàn give-and-go 2 người lên rổ (25 phút).",
      session2: "Chia đội đấu tập 3×3 nửa sân (mỗi trận 8–10 phút hoặc chạm 11/21 điểm), học sinh luân phiên làm trọng tài bắt lỗi chạy bước, hai lần dẫn và đếm điểm 1đ/2đ (32 phút). Tổng kết đánh giá chủ đề Bóng rổ và hồi tĩnh (13 phút).",
      updatedAt: "2026-12-19"
    }
  ];

  function syncBasketballCurriculum() {
    const api = window.SportAPI;
    if (!api) return;
    if (Array.isArray(api.MOTION_PRESETS)) {
      BASKETBALL_PRESETS_10.forEach(function (pr) {
        if (!api.MOTION_PRESETS.some(function (x) { return x.key === pr.key; })) {
          api.MOTION_PRESETS.push(pr);
        }
      });
    }
    try {
      const has10Ls = api.getLessonsBySport("basketball").length >= 10;
      const has10Lp = api.getLessonPlans().filter(function (p) { return p.sportId === "basketball"; }).length >= 10;
      if (localStorage.getItem(BASKETBALL_CURRICULUM_FLAG) === "1" && has10Ls && has10Lp) return;
      const oldIds = BASKETBALL_LESSONS_10.map(function (l) { return l.id; });
      const existingLessons = api.getLessons().filter(function (l) {
        return oldIds.indexOf(l.id) === -1;
      });
      const headList = existingLessons.filter(function (l) { return l.sportId === "badminton" || l.sportId === "football"; });
      const restList = existingLessons.filter(function (l) { return l.sportId !== "badminton" && l.sportId !== "football"; });
      api.saveLessons(headList.concat(BASKETBALL_LESSONS_10).concat(restList));

      const oldPlanIds = ["lp_2"].concat(BASKETBALL_PLANS_10.map(function (p) { return p.id; }));
      const existingPlans = api.getLessonPlans().filter(function (p) {
        return oldPlanIds.indexOf(p.id) === -1;
      });
      const headPlans = existingPlans.filter(function (p) { return p.sportId === "badminton" || p.sportId === "football"; });
      const restPlans = existingPlans.filter(function (p) { return p.sportId !== "badminton" && p.sportId !== "football"; });
      api.saveLessonPlans(headPlans.concat(BASKETBALL_PLANS_10).concat(restPlans));
      localStorage.setItem(BASKETBALL_CURRICULUM_FLAG, "1");
    } catch (e) {
      return;
    }
  }

  function buildPackLessonsAndPlans(cfg) {
    const lessons = [];
    const plans = [];
    const presets = [];
    cfg.items.forEach(function (it, i) {
      const n = i + 1;
      const lsId = "ls_" + cfg.prefix + "_" + n;
      const lpId = "lp_" + cfg.prefix + "_" + n;
      const fullTitle = "Bài " + n + ": " + it.t;
      const week = "Tuần " + n;
      presets.push({ key: it.k, sportId: cfg.sportId, label: cfg.sportLabel + " — " + fullTitle });
      lessons.push({
        id: lsId,
        sportId: cfg.sportId,
        motionKey: it.k,
        title: fullTitle,
        level: it.lv,
        duration: week + " • 2 tiết / tuần",
        summary: it.s,
        steps: [
          { title: "Pha 1: " + it.p1[0], jointAngle: it.p1[1], centerOfGravity: it.p1[2], breathing: "Hít sâu đều, tập trung quan sát và ổn định tư thế", detail: it.p1[3], commonMistake: it.m[0][0], fix: it.m[0][1] },
          { title: "Pha 2: " + it.p2[0], jointAngle: it.p2[1], centerOfGravity: it.p2[2], breathing: "Thở ra gọn dứt khoát đúng thời điểm phát lực / tiếp xúc", detail: it.p2[3], commonMistake: it.m[1][0], fix: it.m[1][1] },
          { title: "Pha 3: " + it.p3[0], jointAngle: it.p3[1], centerOfGravity: it.p3[2], breathing: "Thở điều hòa, thả lỏng khớp và hồi vị sẵn sàng", detail: it.p3[3], commonMistake: it.m[0][0], fix: it.m[0][1] }
        ],
        mistakes: [
          { mistake: it.m[0][0], fix: it.m[0][1] },
          { mistake: it.m[1][0], fix: it.m[1][1] }
        ],
        criteria: [
          { label: it.c[0], maxPoints: 3 },
          { label: it.c[1], maxPoints: 4 },
          { label: it.c[2], maxPoints: 3 }
        ]
      });
      plans.push({
        id: lpId,
        sportId: cfg.sportId,
        grade: cfg.grade,
        week: week,
        periodsPerWeek: 2,
        title: "Bài " + n + " (" + week + "): " + it.t,
        teacherName: cfg.teacher,
        objectives: it.s,
        session1: it.s1,
        session2: it.s2,
        updatedAt: "2026-12-19"
      });
    });
    return { presets: presets, lessons: lessons, plans: plans };
  }

  function syncSportPack(cfg) {
    const api = window.SportAPI;
    if (!api) return;
    const pack = buildPackLessonsAndPlans(cfg);
    if (Array.isArray(api.MOTION_PRESETS)) {
      pack.presets.forEach(function (pr) {
        if (!api.MOTION_PRESETS.some(function (x) { return x.key === pr.key; })) {
          api.MOTION_PRESETS.push(pr);
        }
      });
    }
    try {
      const has10Ls = api.getLessonsBySport(cfg.sportId).length >= 10;
      const has10Lp = api.getLessonPlans().filter(function (p) { return p.sportId === cfg.sportId; }).length >= 10;
      if (localStorage.getItem(cfg.flag) === "1" && has10Ls && has10Lp) return;
      const oldLs = pack.lessons.map(function (l) { return l.id; });
      const keepLs = api.getLessons().filter(function (l) { return oldLs.indexOf(l.id) === -1; });
      const beforeLs = keepLs.filter(function (l) { return cfg.before.indexOf(l.sportId) !== -1; });
      const afterLs = keepLs.filter(function (l) { return cfg.before.indexOf(l.sportId) === -1; });
      api.saveLessons(beforeLs.concat(pack.lessons).concat(afterLs));

      const oldLp = (cfg.dropPlans || []).concat(pack.plans.map(function (p) { return p.id; }));
      const keepLp = api.getLessonPlans().filter(function (p) { return oldLp.indexOf(p.id) === -1; });
      const beforeLp = keepLp.filter(function (p) { return cfg.before.indexOf(p.sportId) !== -1; });
      const afterLp = keepLp.filter(function (p) { return cfg.before.indexOf(p.sportId) === -1; });
      api.saveLessonPlans(beforeLp.concat(pack.plans).concat(afterLp));
      localStorage.setItem(cfg.flag, "1");
    } catch (e) {
      return;
    }
  }

  const VOLLEYBALL_PACK_CFG = {
    flag: "sportcoach_volleyball_10_v1",
    sportId: "volleyball",
    sportLabel: "Bóng chuyền",
    prefix: "vb",
    grade: "11",
    teacher: "Cô Đặng Thu Hà",
    before: ["badminton", "football", "basketball"],
    dropPlans: [],
    items: [
      {
        k: "volleyball_stance", t: "Tư thế chuẩn bị & bước trượt", lv: "Cơ bản",
        s: "Hạ gối thấp, hai tay thả lỏng trước thân và thực hiện bước trượt ngang đón bóng nhanh không bắt chéo chân.",
        p1: ["Tư thế chuẩn bị thấp", "Hai gối gập 62°, thân đổ 24°", "Dồn đều lên nửa bàn chân trước", "Đứng hai chân rộng hơn vai, hạ hông thấp, lưng thẳng và thả lỏng hai tay trước thân sẵn sàng ghép đệm hoặc chuyền."],
        p2: ["Bước trượt ngang đón bóng", "Gối giữ thấp 68°, chân mở rộng", "Trọng tâm trượt phẳng không nhấp nhô", "Bước mở chân cùng hướng bóng trước rồi kéo trượt chân còn lại theo sau, không để hai bàn chân chụm hay bắt chéo."],
        p3: ["Đổi hướng & hồi vị", "Thu về tư thế chờ cân bằng", "Quay lại vị trí trung tâm khu vực", "Đạp mép ngoài chân trụ trượt đổi hướng ngược lại rồi dừng ổn định đón pha bóng kế tiếp."],
        m: [["Đứng thẳng gối làm phản xạ bước đầu chậm", "Luôn giữ gối chùng đàn hồi và gót hơi nhấc khỏi mặt sân."], ["Bắt chéo chân khi trượt ngang gây vấp ngã", "Luyện nhịp bước mở – kéo giữ khoảng cách rộng bằng vai."]],
        c: ["Tư thế hạ gối, đổ thân và đặt tay trước thân đúng", "Bước trượt ngang nhanh, không bắt chéo chân", "Giữ trọng tâm thấp ổn định và hồi vị tốt"],
        s1: "Khởi động xoay khớp cổ chân – gối – hông (6 phút). Xem video 3D Bài 1 quan sát góc gối 62° và bước trượt ngang (14 phút). Tập đứng tư thế chuẩn bị và trượt ngang theo hiệu lệnh tay giáo viên (25 phút).",
        s2: "Thực hành trượt ngang dọc vạch 3m sân bóng chuyền 4 tổ × 20 giây (22 phút). Ghép cặp phản xạ trượt chạm cọc 2 bên không chéo chân (18 phút). Hồi tĩnh giãn cơ đùi (5 phút)."
      },
      {
        k: "volleyball_bump", t: "Đệm bóng thấp tay tại chỗ", lv: "Cơ bản",
        s: "Khóa thẳng khuỷu tay tạo mặt phẳng cẳng tay, đón bóng cách cổ tay 8–10cm và phát lực êm từ động tác duỗi gối.",
        p1: ["Hạ gối & khóa mặt phẳng cẳng tay", "Gối gập 82°, khuỷu tay duỗi thẳng 180°", "Hạ thấp hông, vai đẩy nhẹ về trước", "Chồng hai bàn tay gọn vào nhau, hai ngón cái song song chúc xuống và khóa thẳng hai khuỷu tay tạo mặt phẳng cẳng tay rộng."],
        p2: ["Duỗi gối đệm bóng tại chỗ", "Tiếp xúc cách cổ tay 8–10cm", "Phát lực đều từ duỗi gối – hông lên trên", "Đón bóng bằng phần phẳng mặt trong cẳng tay, phối hợp duỗi gối và nâng nhẹ vai đẩy bóng lên cao thay vì vung tay mạnh."],
        p3: ["Giữ hướng vai & thu hồi", "Hai tay dừng ngang tầm vai", "Hạ nhẹ trọng tâm chuẩn bị pha tiếp", "Giữ hai vai hướng thẳng mục tiêu sau khi chạm để bóng bay ổn định về phía chuyền hai rồi tách tay linh hoạt."],
        m: [["Gập khuỷu tay hoặc vung tay quá cao qua đầu", "Khóa thẳng khớp khuỷu và chỉ phát lực chính từ duỗi gối."], ["Đón bóng trúng nắm đấm hoặc cổ tay làm bóng nảy lệch", "Điều chỉnh điểm chạm vào vùng thịt phẳng cách cổ tay 8–10cm."]],
        c: ["Chồng tay và khóa thẳng khuỷu tạo mặt phẳng cẳng tay chuẩn", "Phát lực từ duỗi gối – hông, chạm đúng vùng cẳng tay", "Bóng bay cao ổn định đúng hướng mục tiêu"],
        s1: "Khởi động cổ tay – vai – gối (6 phút). Phân tích video 3D Bài 2 tốc độ 0.5x soi mặt phẳng cẳng tay và nhịp duỗi gối (14 phút). Tập ghép tay không bóng và tự đệm bóng thấp tay tại chỗ (25 phút).",
        s2: "Thực hành theo cặp cự ly 4–5m: 1 em tung bóng nhẹ – 1 em đệm trả chính xác về tay bạn, sau đó đệm qua lại liên tục (27 phút). Chấm điểm kỹ thuật và sửa lỗi vung tay (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_bump_move", t: "Đệm bóng thấp tay di chuyển", lv: "Trung bình",
        s: "Di chuyển bước trượt đón bóng đúng chính giữa trước mặt, dừng giữ thăng bằng vững rồi đệm trả chính xác về trung tâm.",
        p1: ["Phán đoán & di chuyển sớm", "Trượt ngang gối chùng 62°", "Chạy nhanh tới trước điểm rơi bóng", "Quan sát hướng bóng lệch biên, chủ động bước trượt ngang để đưa thân người vào đúng sau đường bóng trước khi bóng hạ xuống."],
        p2: ["Dừng thăng bằng & đệm bóng", "Hai chân trụ vững, xoay vai hướng tâm", "Không vừa chạy vừa vung tay đệm", "Dừng ổn định hai chân, khóa thẳng cẳng tay đón bóng ngay chính giữa trước mặt và hơi xoay vai trong hướng về khu vực chuyền hai."],
        p3: ["Hồi vị phòng thủ", "Tách tay thu về tâm sân", "Nhún gối sẵn sàng đón pha kế", "Ngay sau khi bóng bay lên cao về trung tâm, bước nhẹ quay lại vị trí ban đầu."],
        m: [["Đứng yên với tay sang ngang đệm lệch thân", "Di chuyển chân nhanh hơn để luôn đón bóng trước chính giữa ngực."], ["Vừa chạy vừa chạm bóng làm mất kiểm soát hướng", "Dừng trụ ngắn 1 nhịp trước khi duỗi gối đệm trả."]],
        c: ["Phán đoán và di chuyển sớm vào đúng sau điểm rơi", "Dừng giữ thăng bằng tốt và đón bóng trước mặt", "Hướng bóng đệm trả về đúng khu vực chuyền hai"],
        s1: "Khởi động và ôn đệm tại chỗ (6 phút). Xem video 3D Bài 3 quan sát nhịp trượt ngang – dừng trụ – xoay vai đệm trả (14 phút). Tập di chuyển trượt phải/trái mô phỏng đệm không bóng (25 phút).",
        s2: "Thực hành theo cặp: bạn tung bóng lệch trái – phải 1.5m, học sinh di chuyển dừng trụ đệm trả vào rổ/vùng chuyền hai (27 phút). GV chấm điểm và sửa lỗi với tay (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_set", t: "Chuyền cao tay trước mặt tại chỗ", lv: "Cơ bản",
        s: "Đưa hai tay trên trán tạo hình phễu (tam giác), chạm bóng êm bằng đệm 10 ngón tay và duỗi toàn thân chuyền bóng vòng cung.",
        p1: ["Tạo hình phễu trên trán", "Gối chùng 52°, khuỷu gập 84°–92°", "Chân trước chân sau cân bằng", "Nâng hai tay phía trước trán tạo hình tam giác giữa hai ngón cái và ngón trỏ, xòe cong 10 ngón tay ôm hình cầu."],
        p2: ["Chạm đệm ngón tay & duỗi thân", "Điểm chạm ngay trên trán", "Duỗi đồng bộ gối – hông – khuỷu – cổ tay", "Đón bóng bằng đệm đầu ngón tay (tuyệt đối không chạm lòng bàn tay), bật duỗi đều toàn thân đẩy bóng bay vòng cung cao."],
        p3: ["Duỗi thẳng theo hướng chuyền", "Hai cánh tay vươn thẳng 158°", "Thu nhẹ về tư thế chuẩn bị", "Duỗi hai tay song song theo hướng bóng đi để giữ bóng không xoáy lệch."],
        m: [["Chạm bóng bằng lòng bàn tay hoặc giữ dính bóng (lỗi dính)", "Chỉ dùng đệm các đầu ngón tay bật đẩy dứt khoát một nhịp."], ["Chuyền bóng ngang ngực thay vì phía trên trán", "Hạ thấp gối sâu hơn để đón bóng luôn ở phía trên trán."]],
        c: ["Tạo hình phễu chuẩn trên trán và mở đều đầu ngón tay", "Tiếp xúc bằng đệm ngón tay, không dính bóng", "Phối hợp duỗi gối – tay đưa bóng vòng cung chuẩn"],
        s1: "Khởi động 10 đầu ngón tay và cổ tay (6 phút). Xem video 3D Bài 4 tốc độ 0.5x soi tư thế hình phễu trên trán (14 phút). Tập tự tung bắt bóng hình phễu và chuyền cao tay lên thẳng (25 phút).",
        s2: "Thực hành cặp đôi cự ly 4–5m chuyền cao tay qua lại liên tục 20 nhịp (27 phút). Tự chấm HUD và GV sửa lỗi chạm lòng bàn tay (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_set_move", t: "Chuyền cao tay di chuyển", lv: "Trung bình",
        s: "Điều chỉnh bước chân nhanh vào đúng bên dưới điểm rơi bóng trước khi dừng cân bằng và chuyền cao tay chuẩn xác.",
        p1: ["Di chuyển vào dưới bóng", "Bước nhỏ điều chỉnh tốc độ cao", "Giữ đầu ổn định mắt khóa bóng", "Quan sát đường bóng bước một, di chuyển nhanh đưa trán nằm đúng bên dưới điểm rơi trước khi nâng tay tạo phễu."],
        p2: ["Dừng trụ & chuyền trước trán", "Gối chùng 46°, vai vuông góc mục tiêu", "Dồn trụ vững chân trước hướng lưới", "Xoay vai hướng thẳng tới vị trí cần chuyền, duỗi gối và tay đẩy bóng cao êm sát mép lưới."],
        p3: ["Quan sát & hỗ trợ chắn/bọc lót", "Thu tay hạ thấp trọng tâm", "Di chuyển nhẹ theo hướng tấn công", "Hạ tay về tư thế sẵn sàng bọc lót sau khi chuyền bóng cho đồng đội."],
        m: [["Ngửa cổ với tay chuyền khi chưa chạy kịp dưới bóng", "Tăng tốc độ bước chân để luôn đứng trọn dưới điểm rơi."], ["Hai vai xoay lệch khỏi hướng chuyền làm bóng bay cong", "Đặt mũi chân và vai vuông góc với điểm đến trước khi chuyền."]],
        c: ["Điều chỉnh bước chân nhanh vào đúng dưới điểm rơi bóng", "Dừng cân bằng và xoay vai đúng hướng chuyền", "Đường bóng chuyền cao êm sát mép lưới"],
        s1: "Khởi động và ôn chuyền tại chỗ (6 phút). Xem video 3D Bài 5 quan sát nhịp di chuyển vào dưới bóng rồi xoay vai chuyền (14 phút). Tập di chuyển tiến – lùi chuyền bóng do bạn tung (25 phút).",
        s2: "Thực hành nhóm 3 người: 1 em đệm bước một lệch nhẹ – 1 em di chuyển chuyền hai – 1 em bắt bóng sát lưới (27 phút). GV nhận xét và chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_serve_under", t: "Phát bóng thấp tay chính diện", lv: "Cơ bản",
        s: "Tung bóng ngang hông ổn định, vung thẳng tay đánh theo trục dọc đưa bóng bay vòng cung chắc chắn qua lưới 2.43m.",
        p1: ["Đứng chân trước sau & kéo tay", "Chân trái trước, thân đổ 22°", "Dồn trọng tâm chân sau", "Đứng sau vạch cuối sân (không giẫm vạch), tay trái đỡ bóng ngang hông, tay phải duỗi thẳng vung ra sau tích lực."],
        p2: ["Tung nhẹ & vung thẳng trục", "Tung cao ~20cm ngang hông", "Chuyển trọng tâm chân sau ra chân trước", "Tung nhẹ bóng ổn định lên (bắt buộc rời tay tung), vung thẳng tay phải đánh phần dưới – sau tâm bóng bằng gốc lòng bàn tay."],
        p3: ["Theo đà tiến vào sân", "Tay phải vung cao ngang vai", "Bước chân phải vào sân phòng thủ", "Dẫn tay thẳng hướng lưới rồi nhanh chóng bước vào sân chuẩn bị đỡ bóng."],
        m: [["Tung bóng quá cao hoặc lệch sang bên làm đánh trượt", "Chỉ tung nhẹ thẳng lên ~20cm ngay trước mũi chân phải."], ["Gập khuỷu tay hoặc vung chéo sang ngang làm bóng bay lệch", "Khóa thẳng khuỷu tay và vung như con lắc dọc trục sân."]],
        c: ["Tư thế đứng không giẫm vạch và tung bóng ngang hông ổn định", "Vung tay thẳng trục, chuyển trọng tâm mượt", "Bóng bay qua lưới 2.43m vào đúng sân đối phương"],
        s1: "Khởi động vai – cổ tay (6 phút). Xem video 3D Bài 6 soi chiều cao tung bóng và trục vung tay (14 phút). Tập tung bóng ổn định 15 lần và phát bóng vào tường/cự ly ngắn 6m (25 phút).",
        s2: "Thực hành phát bóng thấp tay qua lưới 15 quả/em (bắt đầu từ cự ly 6m rồi lùi ra vạch 9m) (27 phút). Chấm điểm tỷ lệ qua lưới và độ thẳng trục (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_serve_over", t: "Phát bóng cao tay cơ bản", lv: "Trung bình",
        s: "Tung bóng thẳng trước vai thuận cao hơn đầu, xoay thân vung tay vỗ cứng lòng bàn tay vào chính tâm sau bóng qua lưới.",
        p1: ["Tung bóng trước vai thuận", "Thân hơi xoay -34°, khuỷu phải kéo cao", "Dồn trọng tâm chân sau", "Cầm bóng tay trái tung thẳng lên phía trước vai phải cao hơn đầu ~50cm, đồng thời kéo khuỷu tay phải lên cao ngang vai."],
        p2: ["Vỗ lòng bàn tay vào tâm sau", "Tay đánh duỗi thẳng 164°", "Xoay hông chuyển lực ra chân trước", "Xoay vai mạnh, vươn thẳng tay vỗ cứng lòng bàn tay (các ngón khép) vào đúng chính tâm sau quả bóng."],
        p3: ["Theo đà vào sân", "Hạ tay gọn, bước chân phải tiến", "Vào nhanh vị trí phòng thủ", "Dừng tay gọn hướng sang sân đối diện và tiến nhanh vào sân."],
        m: [["Tung bóng quá sau đầu làm phải ngửa lưng mất lực", "Tung bóng thẳng phía trước vai thuận cách trán nửa bước."], ["Thả lỏng bàn tay vỗ trượt mép bóng làm bóng rúc lưới", "Căng cứng lòng bàn tay và đánh đúng chính tâm sau bóng."]],
        c: ["Tung bóng ổn định phía trước vai thuận đúng độ cao", "Vươn thẳng tay, vỗ cứng lòng bàn tay vào tâm sau bóng", "Bóng bay căng qua lưới vào trong sân"],
        s1: "Khởi động kỹ khớp vai và xoay thân (6 phút). Xem video 3D Bài 7 quan sát điểm tung và pha vỗ tâm bóng (14 phút). Tập tung bóng + vỗ bóng vào tường cự ly 5m (25 phút).",
        s2: "Thực hành phát bóng cao tay qua lưới 15 quả/em, kiểm soát lực không quá vạch cuối (27 phút). GV chấm điểm và sửa lỗi tung bóng (13 phút). Hồi tĩnh giãn cơ vai (5 phút)."
      },
      {
        k: "volleyball_spike", t: "Đập bóng cơ bản (đà & động tác tay)", lv: "Nâng cao",
        s: "Phối hợp chạy đà 2–3 bước, bật dọc uốn thân, vung tay gập cổ tay ép bóng (tập với bóng mềm/lưới thấp trước khi nâng cao).",
        p1: ["Chạy đà 2–3 bước & phanh bật", "Bước cuối phanh 2 gót, gối gập 84°", "Vung mạnh hai tay ra sau tích lực", "Xuất phát từ vạch 3m, chạy đà 2–3 bước tăng dần tốc độ, bước cuối đặt gót phanh chuyển đà ngang thành sức bật dọc."],
        p2: ["Bật dọc & vung tay gập cổ tay", "Tay đánh vươn 172° trên đỉnh đầu", "Uốn thân cánh cung rồi gập bụng", "Bật thẳng đứng sát lưới, kéo tay phải mở rộng rồi vươn cao gập cổ tay vỗ nửa trên bóng cắm sang sân đối phương."],
        p3: ["Tiếp đất êm & tránh chạm lưới", "Tiếp đất hai mũi chân chùng gối 56°", "Giữ khoảng cách an toàn với lưới", "Hạ xuống đàn hồi bằng cả hai chân để giảm chấn khớp gối, tuyệt đối không chạm lưới hay giẫm qua đường giữa sân."],
        m: [["Bật lao ngang chui vào lưới gây phạm lỗi chạm lưới", "Phanh chắc gót chân ở bước cuối để bật thẳng đứng lên cao."], ["Đập bóng khi rơi quá thấp hoặc phía sau đầu", "Canh nhịp đà sớm để chạm bóng ở điểm cao nhất phía trước trán."]],
        c: ["Nhịp chạy đà 2–3 bước và phanh chuyển sức bật dọc tốt", "Vươn cao vung tay gập cổ tay đúng điểm chạm", "Tiếp đất đàn hồi an toàn, không chạm lưới"],
        s1: "Khởi động kỹ vai, bụng, gối và cổ chân (8 phút). Xem video 3D Bài 8 tốc độ 0.25x soi nhịp 3 bước đà và pha bật dọc (12 phút). Tập không bóng bước đà + vung tay gập cổ tay và đập bóng mềm vào tường (25 phút).",
        s2: "Thực hành đập bóng mềm qua lưới hạ thấp (1 em tung bóng cố định sát lưới) 12 quả/em (27 phút). GV sửa lỗi đà và tiếp đất rồi chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_block", t: "Chắn bóng cơ bản sát lưới", lv: "Trung bình",
        s: "Đứng sát lưới bật thẳng đứng, vươn hai tay khép vừa vặn vượt mép trên lưới 2.43m để cản bóng và tuyệt đối tránh chạm lưới.",
        p1: ["Chuẩn bị sát lưới", "Cách lưới ~45cm, gối nhún 72°", "Hai tay giơ sẵn trước ngực", "Đứng song song cách lưới khoảng một cánh tay, hai chân rộng bằng vai, mắt quan sát tay đập của đối phương."],
        p2: ["Bật thẳng đứng & khép tay", "Hai tay duỗi 170° vượt mép trên lưới", "Bật thẳng lên không lao về trước", "Nhún bật thẳng đứng muộn hơn người đập một tích tắc, xòe cứng ngón tay, khép hai bàn tay cách nhau nhỏ hơn đường kính bóng."],
        p3: ["Thu tay tiếp đất an toàn", "Hạ thẳng xuống gối chùng 46°", "Rút tay về ngực tránh quẹt lưới", "Sau khi chặn bóng bật ngược, thu gọn tay xuống và tiếp đất thẳng đứng tại đúng chỗ bật."],
        m: [["Tách hai tay quá rộng làm bóng lọt thẳng qua giữa", "Giữ hai ngón cái gần chạm nhau (khoảng cách < 15cm)."], ["Vung tay ra sau khi nhảy gây chạm lưới mất điểm", "Luôn đưa tay thẳng từ trước ngực lên sát song song mặt lưới."]],
        c: ["Tư thế chuẩn bị đúng cự ly cách lưới và nhún bật thẳng", "Hai tay duỗi thẳng, khép vừa vặn vượt mép trên lưới", "Tiếp đất an toàn, không chạm lưới hay đường giữa"],
        s1: "Khởi động cổ tay, ngón tay và khớp gối (6 phút). Xem video 3D Bài 9 quan sát quỹ đạo bật thẳng đứng sát lưới (14 phút). Tập bật chắn không bóng dọc lưới và di chuyển bước trượt chắn (25 phút).",
        s2: "Thực hành cặp đôi qua lưới: 1 em đứng trên bục/cầm bóng đưa sát mép lưới – 1 em bật chắn vỗ gọn tay, sau đó chắn bóng ném nhẹ (27 phút). GV chấm điểm và nhắc lỗi chạm lưới (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "volleyball_combo", t: "Phối hợp 3 chạm, xoay vòng & đấu tập", lv: "Nâng cao",
        s: "Phối hợp tổ hợp đỡ bước 1 – chuyền 2 – đưa bóng qua lưới, nắm sơ đồ 6 vị trí xoay vòng theo chiều kim đồng hồ và đấu tập 4v4/6v6.",
        p1: ["Bước 1 — Đỡ đệm bóng", "Hạ gối đệm đưa bóng về vị trí số 2/3", "Gọi to 'Của tôi!' tránh va chạm", "Hàng sau (vị trí 1–6–5) chủ động đón phát bóng và đệm cao êm về cho chuyền hai ở gần lưới."],
        p2: ["Bước 2 — Chuyền hai kiến tạo", "Chuyền cao tay sát mép lưới", "Hàng trước chuẩn bị lấy đà", "Chuyền hai đẩy bóng bổng thuận lợi cho chủ công (vị trí 4) hoặc đối chuyền (vị trí 2) tấn công."],
        p3: ["Bước 3 — Đưa bóng qua lưới & xoay vòng", "Đập/chuyền qua lưới an toàn", "Xoay vòng theo chiều kim đồng hồ khi giành quyền phát", "Tối đa 3 chạm mỗi bên (không tính chắn bóng). Khi giành lại quyền phát bóng, cả 6 vị trí xoay tiến 1 ô theo chiều kim đồng hồ (2→1→6→5→4→3→2)."],
        m: [["Một người chạm bóng 2 lần liên tiếp (lỗi 2 chạm)", "Hô gọi rõ ràng để phối hợp đủ 3 người / 3 chạm."], ["Xoay vòng ngược chiều kim đồng hồ khi đổi quyền phát", "Ghi nhớ: vị trí số 2 luôn lùi xuống số 1 để phát bóng."]],
        c: ["Thực hiện tốt tổ hợp 3 chạm: đỡ – chuyền – đưa qua lưới", "Nắm đúng sơ đồ 6 vị trí và quy tắc xoay vòng", "Phối hợp giao tiếp tốt trong đấu tập 4v4 / 6v6"],
        s1: "Khởi động toàn thân và phổ biến sơ đồ 6 vị trí, luật xoay vòng + lỗi cơ bản (12 phút). Xem video 3D Bài 10 tổ hợp 9 giây 3 chạm (8 phút). Tập bài liên hoàn đỡ – chuyền – đánh qua lưới theo nhóm 3 người (25 phút).",
        s2: "Tổ chức đấu tập 4v4 hoặc 6v6 (set 15/25 điểm), yêu cầu đội thực hiện đủ 3 chạm và luân phiên xoay vòng chuẩn luật (32 phút). Tổng kết chủ đề Bóng chuyền và hồi tĩnh (13 phút)."
      }
    ]
  };

  const ATHLETICS_PACK_CFG = {
    flag: "sportcoach_athletics_10_v1",
    sportId: "athletics",
    sportLabel: "Điền kinh",
    prefix: "ath",
    grade: "12",
    teacher: "Thầy Nguyễn Minh Tuấn",
    before: ["badminton", "football", "basketball", "volleyball"],
    dropPlans: ["lp_3"],
    items: [
      {
        k: "athletics_drills", t: "Đánh tay, tiếp đất & chạy bước nhỏ", lv: "Cơ bản",
        s: "Chuẩn hóa động tác đánh tay gập ~90° dọc thân, tiếp đất bằng nửa trước bàn chân và chạy bước nhỏ tần số cao.",
        p1: ["Đánh tay 90° dọc thân", "Khuỷu tay gập cố định ~90°", "Vai cổ thả lỏng, thân ngả 6°", "Đứng hoặc chạy chậm đánh hai tay so le theo trục trước – sau (bàn tay trước ngang cằm, sau ngang hông), không vung chéo qua trước ngực."],
        p2: ["Chạy bước nhỏ & tiếp đất mũi chân", "Tiếp đất bằng nửa trước bàn chân", "Điểm chạm ngay dưới trọng tâm hông", "Thực hiện bước chạy ngắn, nhanh, miết nhẹ nửa trước bàn chân xuống đường chạy, tránh dậm gót gây phanh hãm."],
        p3: ["Duy trì nhịp & thả lỏng", "Giữ tần số bước đều đặn", "Hô hấp nhịp nhàng không gồng vai", "Giữ đầu thẳng nhìn về trước 15–20m, vai hạ thấp thả lỏng suốt cự ly tập."],
        m: [["Vung tay chéo ngang ngực làm vặn xoay thân trên", "Khóa trục đánh tay song song thẳng hướng chạy."], ["Tiếp đất bằng cả gót chân phía trước thân", "Nâng nhẹ gót và miết bằng nửa trước bàn chân ngay dưới hông."]],
        c: ["Góc khuỷu tay ~90° đánh dọc thân, không vung chéo", "Tiếp đất êm bằng nửa trước bàn chân", "Chạy bước nhỏ tần số đều, vai cổ thả lỏng"],
        s1: "Khởi động cổ chân – gối – vai (6 phút). Xem video 3D Bài 1 soi góc khuỷu 90° và nhịp bước nhỏ (14 phút). Tập đánh tay tại chỗ và chạy bước nhỏ cự ly 15–20m (25 phút).",
        s2: "Thực hành 4 tổ chạy bước nhỏ 20m chuyển sang chạy tăng tốc nhẹ (25 phút). GV sửa lỗi dậm gót và đánh tay ngang rồi chấm điểm (15 phút). Hồi tĩnh giãn bắp chân (5 phút)."
      },
      {
        k: "athletics_sprint", t: "Nâng cao đùi & đạp sau giữa quãng", lv: "Trung bình",
        s: "Luyện kéo đùi chân lăng song song mặt đất và đẩy duỗi mạnh đồng bộ 3 khớp cổ chân – gối – hông khi đạp sau giữa quãng.",
        p1: ["Nâng cao đùi song song mặt đất", "Đùi nâng ~88°, gối gập 105°", "Giữ hông cao, thân ngả 8°", "Kéo nhanh đùi chân lăng lên ngang hông, mũi chân hơi kéo gập về phía ống chân (dorsiflexion) sẵn sàng miết xuống."],
        p2: ["Đạp sau duỗi mạnh 3 khớp", "Duỗi thẳng cổ chân – gối – hông", "Đẩy trọng tâm lao thẳng về trước", "Chân trụ đạp mạnh thẳng xuống đường chạy tạo lực phản xạ bứt tốc, tránh nhảy cao lên trời."],
        p3: ["Phối hợp guồng chân & đánh tay", "Khuỷu tay 90° đánh nhanh theo chân", "Duy trì tần số bước cao giữa quãng", "Kết hợp nâng cao đùi và đạp sau thành chuỗi chạy nước rút mượt mà dọc làn."],
        m: [["Ngả lưng ra sau khi cố nâng cao đùi", "Siết cơ bụng và giữ thân thẳng hơi ngả 6°–8° về trước."], ["Đạp sau chưa duỗi hết gối làm bước chạy ngắn", "Tập bài chạy đạp sau 25m cảm nhận duỗi thẳng 3 khớp."]],
        c: ["Nâng đùi chân lăng song song mặt đất đúng góc", "Đạp sau duỗi mạnh đồng bộ cổ chân – gối – hông", "Giữ hông cao, phối hợp tay – chân nhịp nhàng"],
        s1: "Khởi động kỹ khớp hông và đùi sau (6 phút). Xem video 3D Bài 2 soi góc nâng đùi 88° và duỗi chân đạp sau (14 phút). Tập chạy nâng cao đùi 20m và chạy đạp sau 20m (25 phút).",
        s2: "Thực hành liên hoàn nâng cao đùi 15m → đạp sau 15m → chạy tốc độ 20m (4 tổ) (27 phút). GV chấm điểm và sửa lỗi ngả lưng (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_start_high", t: "Kỹ thuật xuất phát cao", lv: "Cơ bản",
        s: "Thực hiện xuất phát cao chuẩn: chân thuận đặt sát vạch xuất phát (không giẫm vạch), thân đổ trước và tay đặt so le với chân.",
        p1: ["Vào chỗ — Sẵn sàng", "Thân đổ trước 38°–42°, gối trước 64°", "Dồn 70% trọng tâm lên chân trước", "Đặt mũi chân khỏe sát sau vạch xuất phát, chân còn lại lùi sau một bước rưỡi nhón gót; tay ngược phía chân trước đưa lên trước so le."],
        p2: ["Bùng nổ rời vạch", "Đạp mạnh hai chân, đánh tay đối nghịch", "Lao thân thấp về phía trước", "Ngay khi nghe còi/lệnh 'Chạy!', đạp bật hai chân đưa nhanh chân sau bước mạnh lên trước kết hợp đánh tay dứt khoát."],
        p3: ["Tăng tốc những bước đầu", "Giữ thân đổ rồi nâng dần", "Chuyển sang bước chạy dài dần", "Duy trì độ đổ thân trong 4–5 bước đầu trước khi nâng dần trục người."],
        m: [["Đặt tay cùng chiều với chân trước (đi hai hàng)", "Kiểm tra: chân trái trước thì tay phải đưa trước so le."], ["Giẫm mũi giày lên vạch xuất phát hoặc đứng thẳng quá sớm", "Đặt mũi chân sát mép sau vạch và giữ độ đổ thân."]],
        c: ["Đặt chân sát vạch, thân đổ trước và tay so le đúng", "Phản xạ nhanh theo lệnh, đạp bật bùng nổ", "Giữ độ đổ thân tốt trong những bước đầu"],
        s1: "Khởi động phản xạ và khớp chân (6 phút). Xem video 3D Bài 3 quan sát góc đổ thân 40° và tay so le (14 phút). Tập xuất phát cao theo 2 lệnh Vào chỗ – Chạy cự ly 15m (25 phút).",
        s2: "Thực hành xuất phát cao nhóm 4–6 em theo làn cự ly 30m (4 lần/em) (27 phút). GV kiểm tra lỗi giẫm vạch / cùng tay cùng chân và chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_start", t: "Kỹ thuật xuất phát thấp", lv: "Trung bình",
        s: "Nắm chắc 3 hiệu lệnh (Vào chỗ – Sẵn sàng – Chạy), chỉnh bàn đạp và góc nâng hông chuẩn để lao xuất phát 45°.",
        p1: ["Vào chỗ", "Quỳ gối sau, hai tay chống sát sau vạch", "Vai thẳng hàng hoặc nhô nhẹ trước vạch", "Đặt chắc hai chân vào bàn đạp, ngón cái và 4 ngón tay khép chống vòm chữ V sát sau vạch xuất phát."],
        p2: ["Sẵn sàng", "Gối trước ~90°, gối sau ~120°", "Nâng hông cao hơn vai một chút, giữ tĩnh", "Từ từ nâng hông cao hơn vai nhẹ, dồn trọng tâm cân bằng lên hai tay và chân trước, hít sâu giữ bất động chờ lệnh."],
        p3: ["Chạy! — Lao xuất phát 45°", "Thân lao góc 45°, đánh tay cực đại", "Đạp rời đồng thời cả hai bàn đạp", "Nghe lệnh, nhấc tay khỏi mặt đất và đạp bùng nổ cả hai bàn đạp lao người về trước theo góc 45°."],
        m: [["Nâng hông quá cao hoặc quá thấp hơn vai ở lệnh Sẵn sàng", "Canh góc gối trước ~90° và hông cao hơn vai ~5–10cm."], ["Nhấp nhổm hoặc lao ra trước lệnh (phạm quy xuất phát)", "Giữ tĩnh hoàn toàn khi nghe 'Sẵn sàng', chỉ chạy khi có còi."]],
        c: ["Thực hiện đúng 3 hiệu lệnh và đặt tay sát sau vạch", "Góc nâng hông và góc gối 90°/120° chuẩn ở lệnh Sẵn sàng", "Đạp bàn đạp bùng nổ lao thân góc 45°"],
        s1: "Khởi động kỹ và chỉnh khoảng cách bàn đạp phù hợp chiều cao (8 phút). Xem video 3D Bài 4 soi góc gối 90°/120° và góc lao 45° (12 phút). Tập 3 hiệu lệnh không chạy rồi lao 10m (25 phút).",
        s2: "Thực hành xuất phát thấp theo còi trên 6 làn Tartan cự ly 20–30m (27 phút). GV chấm điểm góc nâng hông và phản xạ lệnh (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_drive", t: "Giai đoạn chạy lao sau xuất phát", lv: "Trung bình",
        s: "Duy trì thân ngả trước trong khoảng 15–20m đầu sau xuất phát rồi nâng dần thân người mượt mà lên tư thế chạy giữa quãng.",
        p1: ["Giữ góc đổ sâu 42°", "Thân ngả 42°→34°, mắt nhìn xuống 3–5m", "Bước chạy ngắn nhanh, đạp mạnh", "Trong 5–6 bước đầu rời bàn đạp, tuyệt đối không bật thẳng lưng mà giữ thân ngả thấp đẩy lực theo phương ngang."],
        p2: ["Nâng dần góc thân", "Thân nâng mượt 26° → 18° → 12°", "Độ dài bước tăng dần theo tốc độ", "Từ mét thứ 10 đến 20, nâng dần góc thân mỗi bước chạy cho tới khi tầm mắt hướng thẳng về đích."],
        p3: ["Chuyển sang chạy giữa quãng", "Thân ngả nhẹ 8°, guồng chân tối đa", "Hông cao ổn định", "Hòa nhập mượt mà vào pha chạy tốc độ tối đa giữa quãng mà không có nhịp giật."],
        m: [["Ngẩng đầu dựng thẳng lưng ngay ở bước thứ 2 sau xuất phát", "Đặt một nón mốc ở 15m để rèn giữ đầu cúi nhẹ và nâng dần thân."], ["Sải bước quá dài ngay khi vừa rời bàn đạp", "Tăng dần biên độ bước từ ngắn – nhanh sang dài – mạnh."]],
        c: ["Duy trì thân ngả trước tốt trong những bước đầu", "Nâng dần thân người mượt mà trong 15–20m đầu", "Chuyển nhịp sang chạy giữa quãng đạt tốc độ cao"],
        s1: "Khởi động và ôn xuất phát (6 phút). Xem video 3D Bài 5 theo dõi độ ngả thân giảm dần 42°→8° (14 phút). Đặt mốc 10m – 20m tập chạy lao tăng tốc (25 phút).",
        s2: "Thực hành xuất phát thấp/cao kết hợp chạy lao 30m (4 tổ/em), nghỉ hồi phục 3 phút giữa các tổ (27 phút). GV nhận xét góc nâng thân và chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_finish", t: "Kỹ thuật chạy về đích", lv: "Cơ bản",
        s: "Duy trì tốc độ tối đa cho tới khi qua hẳn vạch đích, thực hiện rướn ngực hoặc vai qua dây đích ở bước cuối (tuyệt đối không nhảy).",
        p1: ["Giữ tối đa tốc độ áp sát đích", "Guồng chân nhanh, không chậm sớm", "Ngắm đích xa hơn vạch thực 3–5m", "Chạy hết sức qua dây đích, tránh tâm lý thả lỏng giảm tốc khi còn cách đích 2–3m."],
        p2: ["Rướn ngực / vai qua vạch đích", "Gập thân 44°, hai tay đánh ra sau", "KHÔNG nhảy lên không trung", "Cách vạch đích ~1m (bước cuối), gập nhanh thân trên rướn ngực hoặc xoay nhẹ một vai chạm mặt phẳng đích, đánh hai tay ra sau giữ thăng bằng."],
        p3: ["Giảm tốc an toàn sau đích", "Chạy thêm 8–10m rồi giảm dần", "Tuyệt đối không phanh đứng khựng", "Nâng thẳng thân chạy tiếp qua vạch và giảm tốc từ từ trong đúng làn của mình."],
        m: [["Nhảy chồm qua vạch đích làm mất tốc độ và dễ ngã chấn thương", "Gập rướn ngực trên mặt đất trong bước chạy cuối cùng."], ["Dừng đột ngột ngay sau vạch đích", "Tiếp tục chạy thả lỏng thêm 10m rồi đi bộ điều hòa."]],
        c: ["Duy trì tốc độ tối đa khi áp sát vạch đích", "Rướn ngực/vai đúng thời điểm ở bước cuối, không nhảy", "Giảm tốc an toàn đúng làn sau vạch đích"],
        s1: "Khởi động và chạy tăng tốc nhẹ (6 phút). Xem video 3D Bài 6 quan sát pha gập thân 44° đánh tay sau qua dây đích (14 phút). Tập rướn ngực chậm rồi chạy nhanh qua dây đích 20m (25 phút).",
        s2: "Thực hành chạy tốc độ 40m có căng dây đích mềm (4 tổ/em), kết hợp bấm giờ (27 phút). GV chấm kỹ thuật đánh đích và sửa lỗi nhảy (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_relay_up", t: "Trao – nhận tín gậy từ dưới lên", lv: "Trung bình",
        s: "Người nhận duỗi tay ra sau lòng bàn tay hướng sau/dưới; người trao đưa tín gậy từ dưới lên gọn gàng vào giữa ngón cái và ngón trỏ.",
        p1: ["Vào khu vực trao gậy & mở tay", "Người nhận duỗi tay sau ngang hông", "Lòng bàn tay hướng sau/dưới, mở chữ V", "Người nhận chạy tăng tốc, khi nghe tín hiệu hô 'Họp!' lập tức duỗi tay ra sau (không quay đầu nhìn), lòng bàn tay hướng xuống/sau."],
        p2: ["Trao gậy từ dưới lên", "Người trao vung tay từ dưới lên 88°", "Đưa đầu gậy vào gọn giữa khe chữ V", "Người trao vung gọn tay cầm gậy từ dưới lên trên đẩy chắc nửa trước tín gậy vào đúng lòng bàn tay người nhận."],
        p3: ["Nắm gậy bứt tốc & giữ làn", "Người nhận gập tay chạy tiếp", "Người trao chạy chậm giữ nguyên làn", "Người nhận nắm chặt gậy tiếp tục chạy tối đa tốc độ; người trao ở lại đúng làn cho tới khi các đội khác qua hết."],
        m: [["Người nhận quay đầu ngoái lại nhìn làm giảm tốc độ", "Đặt vạch mốc khởi chạy và trao gậy dựa hoàn toàn vào khẩu lệnh 'Họp!'."], ["Rơi gậy do người trao buông tay trước khi bạn nắm chắc", "Chỉ buông gậy khi cảm nhận người nhận đã kẹp chặt."]],
        c: ["Tư thế mở tay người nhận đúng (lòng bàn tay hướng sau/dưới)", "Người trao đưa gậy từ dưới lên gọn, đúng khu vực trao", "Giữ tốc độ tốt, không rơi gậy và giữ đúng làn"],
        s1: "Khởi động và phổ biến khu vực trao gậy 20–30m (6 phút). Xem video 3D Bài 7 soi hướng vung tay từ dưới lên (14 phút). Tập trao – nhận tại chỗ rồi đi bộ, chạy chậm theo cặp (25 phút).",
        s2: "Đánh dấu vùng trao gậy bằng nón, chia nhóm 4 em tập chạy tiếp sức trao gậy từ dưới lên ở tốc độ trung bình – nhanh (27 phút). GV chấm điểm và sửa lỗi (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_relay_down", t: "Trao – nhận tín gậy từ trên xuống", lv: "Trung bình",
        s: "Người nhận duỗi thẳng tay ra sau lòng bàn tay ngửa lên trên; người trao gập tay từ trên xuống đặt gậy chắc gọn vào lòng tay bạn.",
        p1: ["Mở tay ngửa & nâng gậy", "Người nhận duỗi tay ngang hông, lòng ngửa", "Người trao nâng tay cầm gậy ngang vai", "Khi nghe khẩu lệnh, người nhận duỗi tay thẳng ra sau với lòng bàn tay ngửa lên trời, ngón cái tách vào trong; người trao nâng gậy cao."],
        p2: ["Gập tay trao từ trên xuống", "Người trao đưa gậy từ 124° xuống 82°", "Đặt gọn đầu gậy vào lòng bàn tay ngửa", "Người trao gập cổ tay – cánh tay từ trên xuống đặt chắc dứt khoát phần đầu tín gậy vào lòng bàn tay ngửa của người nhận."],
        p3: ["Tối ưu khoảng cách & bứt tốc", "Tiết kiệm tối đa chiều dài gậy", "Chuyển nhịp không chùng tốc độ", "Kỹ thuật này tận dụng tối đa chiều dài tín gậy (gọi là khoảng cách miễn phí), giúp đội tiết kiệm thời gian; nhớ giữ đúng làn sau khi trao."],
        m: [["Đặt gậy quá nhẹ khiến tín gậy trượt tuột khỏi tay ngửa", "Đặt dứt khoát chắc tay vào đúng giữa lòng bàn tay."], ["Trao gậy ngoài khu vực quy định (bị truất quyền)", "Canh chuẩn vạch mốc để trao gọn trong khoảng 20–30m quy định."]],
        c: ["Tư thế lòng bàn tay ngửa của người nhận đúng", "Người trao gập tay từ trên xuống dứt khoát, chính xác", "Trao gọn trong khu vực quy định, giữ tốc độ tốt"],
        s1: "Khởi động và ôn trao từ dưới lên (6 phút). Xem video 3D Bài 8 so sánh sự khác biệt giữa trao từ trên xuống và dưới lên (14 phút). Tập trao – nhận từ trên xuống tại chỗ rồi chạy chậm (25 phút).",
        s2: "Tập tiếp sức theo tổ 4 em ở tốc độ nhanh trong khu vực trao gậy quy định (27 phút). GV đánh giá độ mượt và chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_longjump", t: "Bật xa tại chỗ / nhảy xa cơ bản", lv: "Trung bình",
        s: "Thực hiện đầy đủ 3 pha giậm nhảy – bay trên không (kiểu ngồi) – tiếp đất giảm chấn bằng hai gót và đổ thân về trước.",
        p1: ["Chạy đà & giậm nhảy", "Đặt chân giậm sát ván, không phạm vạch", "Chuyển tốc độ ngang sang bật cao", "Chạy đà tăng tốc đều tới ván giậm nhảy, hạ nhẹ bước cuối và đạp bật mạnh đồng thời kéo gối chân lăng + hai tay vút lên cao."],
        p2: ["Bay trên không kiểu ngồi", "Kéo hai gối cao 94°–102° hướng ngực", "Thân hơi đổ trước giữ thăng bằng", "Sau khi rời ván, kéo chân giậm khép lên song song chân lăng tạo tư thế ngồi trên không để kéo dài quỹ đạo bay."],
        p3: ["Tiếp đất giảm chấn an toàn", "Duỗi chân chạm cát bằng hai gót", "Gập sâu gối 92° và đổ thân về trước", "Vươn hai gót chân ra xa chạm cát, ngay lập tức khuỵu sâu gối và đánh tay đổ người về trước (tránh ngã ngồi ra sau làm giảm thành tích)."],
        m: [["Ngã ngửa chống tay ra sau hố cát (tính điểm gần ván nhất)", "Luôn gập sâu gối và đổ mạnh vai về trước khi chạm cát."], ["Giậm nhảy giẫm quá ván (phạm quy)", "Đo trước số bước đà (7–9 bước) để đặt chân giậm chuẩn xác."]],
        c: ["Chạy đà và giậm nhảy đúng ván, sức bật tốt", "Tư thế bay trên không giữ thăng bằng đẹp", "Tiếp đất hai gót giảm chấn an toàn, không ngã ra sau"],
        s1: "Khởi động kỹ khớp cổ chân, gối và hông (6 phút). Xem video 3D Bài 9 soi 3 pha giậm – bay – tiếp đất (14 phút). Tập bật xa tại chỗ trên thảm/sân và chạy đà 5 bước giậm nhảy (25 phút).",
        s2: "Thực hành nhảy xa kiểu ngồi vào hố cát (hoặc bật xa tại chỗ trên thảm nếu thiếu hố cát) 5 lần/em (27 phút). Đo thành tích, chấm kỹ thuật tiếp đất (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "athletics_combo", t: "Tổ hợp chạy 60m/100m & luật làn chạy", lv: "Nâng cao",
        s: "Kiểm tra trọn vẹn 4 giai đoạn chạy cự ly ngắn (60m/100m), nắm quy định làn chạy, lỗi phạm quy xuất phát và quy trình hồi tĩnh.",
        p1: ["Xuất phát & chạy lao", "Xuất phát đúng lệnh, chạy lao 42°→12°", "Tuyệt đối giữ đúng làn chạy được phân", "Thực hiện trọn vẹn xuất phát thấp/cao không phạm quy và duy trì pha chạy lao trong 15–20m đầu. Lấn sang làn bên cạnh sẽ bị phạm quy."],
        p2: ["Chạy giữa quãng", "Nâng cao đùi, đạp sau, đánh tay 90°", "Duy trì tốc độ tối đa, không gồng vai", "Thả lỏng cơ mặt – vai để tối ưu tần số guồng chân dọc suốt làn chạy."],
        p3: ["Về đích & hồi tĩnh", "Rướn ngực qua đích (không nhảy)", "Đi bộ thả lỏng & giãn cơ 5–8 phút", "Kết thúc bằng pha rướn ngực/vai qua vạch đích. Sau khi chạy không ngồi bệt ngay mà đi bộ hít thở sâu và giãn cơ chân."],
        m: [["Chạy lệch sang làn bên cạnh hoặc xuất phát trước lệnh", "Tập trung nhìn thẳng trục làn và lắng nghe còi xuất phát."], ["Ngồi bệt xuống sân ngay sau khi chạy hết sức", "Đi bộ chậm 2–3 phút kết hợp hít thở sâu để tim hồi phục dần."]],
        c: ["Hoàn thành trọn 4 giai đoạn kỹ thuật chạy 60m/100m", "Tuân thủ đúng quy định làn chạy và xuất phát", "Đạt chỉ tiêu thời gian và thực hiện tốt hồi tĩnh"],
        s1: "Khởi động kỹ toàn thân và phổ biến luật làn chạy, lỗi phạm quy xuất phát (12 phút). Xem video 3D Bài 10 tổ hợp 9.5 giây trọn 4 giai đoạn (8 phút). Chạy thử nhịp 30m–60m (25 phút).",
        s2: "Tổ chức kiểm tra chạy 60m/100m theo đợt 4–6 em có bấm giờ và trọng tài làn (30 phút). Đánh giá xếp loại, ghi nhận xét và dẫn lớp đi bộ hồi tĩnh – giãn cơ sâu (15 phút)."
      }
    ]
  };

  const SHUTTLECOCK_PACK_CFG = {
    flag: "sportcoach_shuttlecock_10_v1",
    sportId: "shuttlecock",
    sportLabel: "Đá cầu",
    prefix: "sh",
    grade: "10",
    teacher: "Thầy Nguyễn Minh Tuấn",
    before: ["badminton", "football", "basketball", "volleyball", "athletics"],
    dropPlans: [],
    items: [
      {
        k: "shuttlecock_stance", t: "Cầm cầu & bước di chuyển cơ bản", lv: "Cơ bản",
        s: "Cầm cầu bằng ngón trỏ – ngón giữa ngang thắt lưng đúng kỹ thuật và luyện các bước di chuyển ngang, tiến, lùi linh hoạt.",
        p1: ["Cầm cầu chuẩn ngang thắt lưng", "Kẹp nhẹ giữa ngón trỏ và ngón giữa", "Đế cầu hướng thẳng xuống sàn", "Giữ ống cầu bằng hai đầu ngón trỏ – ngón giữa (hoặc ngón cái – trỏ – giữa) ngang thắt lưng, thả rơi thẳng đứng không xoắn tay."],
        p2: ["Bước di chuyển linh hoạt", "Gối chùng 24°–34°, bước nhỏ nhanh", "Trọng tâm dồn đều nửa bàn chân trước", "Thực hiện bước trượt ngang trái/phải, bước tiến lên lưới và lùi về giữ thăng bằng tốt để đón điểm rơi cầu."],
        p3: ["Hồi vị trung tâm", "Thu về tư thế sẵn sàng", "Hai tay dang nhẹ giữ thăng bằng", "Sau mỗi bước di chuyển nhanh chóng quay lại vị trí giữa sân, mắt hướng thẳng sang đối diện."],
        m: [["Nắm bóp làm bẹp lông cầu khiến cầu bay chao đảo", "Chỉ kẹp nhẹ phần cổ/lông gần đế cầu."], ["Thả cầu bị ném ra xa thân thay vì rơi thẳng", "Mở nhẹ hai ngón tay cho cầu rơi tự do thẳng đứng."]],
        c: ["Cầm cầu bằng ngón trỏ – giữa đúng ngang thắt lưng", "Thả cầu rơi thẳng đứng ổn định", "Bước di chuyển ngang – tiến – lùi linh hoạt, thăng bằng"],
        s1: "Khởi động cổ chân – gối – hông (6 phút). Xem video 3D Bài 1 quan sát cách cầm cầu và bước di chuyển (14 phút). Tập thả cầu rơi thẳng 20 lần và di chuyển ngang – tiến – lùi (25 phút).",
        s2: "Tập di chuyển đón cầu do bạn tung sang các hướng (dùng chân hoặc tay bắt kiểm soát điểm rơi) (27 phút). GV nhận xét độ linh hoạt và chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_thigh", t: "Tâng cầu bằng đùi", lv: "Cơ bản",
        s: "Nâng đùi vuông góc 90° song song mặt sân, chạm mặt phẳng giữa đùi giúp cầu nảy thẳng đứng lên đều đặn bằng cả hai chân.",
        p1: ["Thả cầu & đứng trụ vững", "Chân trụ chùng nhẹ 18°, thả cầu ngang eo", "Hai tay dang nhẹ 30° giữ thăng bằng", "Đứng chân trụ vững, thả cầu rơi thẳng đứng phía trước đùi phải cách thân khoảng 25–30cm."],
        p2: ["Nâng đùi vuông góc 90°", "Đùi nâng song song mặt sân, gối gập 88°", "Giữ thân trên thẳng không ngả sau", "Nâng đùi chạm đế cầu bằng phần mặt phẳng giữa đùi (tránh đầu gối) để cầu nảy thẳng đứng lên tầm vai – ngực."],
        p3: ["Hạ chân & luân phiên hai đùi", "Thu chân đặt êm xuống sàn", "Đổi sang đùi trái giữ nhịp đều", "Hạ chân ngay sau khi chạm cầu, bước nhỏ điều chỉnh vị trí và luân phiên đùi phải – đùi trái."],
        m: [["Nâng đùi quá cao hoặc quá thấp khiến cầu bay đập vào ngực hoặc ra xa", "Giữ mặt trên đùi nằm ngang vuông góc 90° với thân người."], ["Chạm trúng đầu gối cứng làm cầu bay lệch hướng", "Canh cầu rơi đúng vùng cơ giữa đùi cách gối một gang tay."]],
        c: ["Nâng đùi vuông góc 90° song song mặt sân", "Chạm đúng mặt phẳng giữa đùi cho cầu nảy thẳng", "Duy trì chuỗi tâng đều đặn bằng cả hai đùi"],
        s1: "Khởi động nâng cao đùi và khớp hông (6 phút). Xem video 3D Bài 2 tốc độ 0.5x soi góc đùi 88° (14 phút). Tập thả cầu tâng 1 nhịp rồi bắt lại, tăng dần lên 2–5 nhịp (25 phút).",
        s2: "Thực hành tâng cầu bằng đùi liên tục (mục tiêu ≥ 10 nhịp bằng 1 đùi hoặc luân phiên 2 đùi) (27 phút). GV chấm điểm và sửa lỗi ngả lưng (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_juggle", t: "Tâng cầu bằng mu bàn chân", lv: "Cơ bản",
        s: "Chân trụ hơi khuỵu giữ thăng bằng, duỗi phẳng cổ chân để đế cầu chạm mu chính diện (hoặc mu trong) nảy thẳng đứng lên.",
        p1: ["Khuỵu chân trụ & thả cầu", "Chân trụ chùng 20°, thả cầu cách thân 30cm", "Hai tay dang 32° giữ thăng bằng", "Đứng chắc trên chân trụ trái hơi khuỵu, thả cầu rơi thẳng đứng xuống phía trước mũi chân phải."],
        p2: ["Duỗi phẳng mu bàn chân tâng cầu", "Co gối nâng đùi, mu bàn chân nằm ngang", "Tiếp xúc vuông góc với đế cầu", "Khi cầu rơi ngang tầm ống chân – gối, nhấc chân duỗi phẳng mu bàn chân (chính diện hoặc mu trong) hất nhẹ cho cầu bay thẳng lên."],
        p3: ["Hạ chân & giữ nhịp chuỗi tâng", "Đặt chân tâng xuống sàn sau mỗi nhịp", "Bước nhỏ điều chỉnh theo điểm rơi", "Giữ nhịp tâng êm, độ cao cầu ổn định ngang ngực – mặt để dễ dàng kiểm soát liên tiếp."],
        m: [["Co gập mũi chân lên trên làm cầu bay ngược vào mặt", "Duỗi phẳng cổ chân sao cho mặt mu bàn chân song song mặt sân."], ["Đứng thẳng đơ chân trụ làm dễ mất thăng bằng", "Hơi khuỵu gối chân trụ để tạo độ đàn hồi ổn định."]],
        c: ["Chân trụ hơi khuỵu giữ thăng bằng tốt", "Duỗi phẳng mu bàn chân, đế cầu chạm đúng mu chính diện/trong", "Cầu nảy thẳng đứng đều đặn, đạt chuỗi tâng liên tiếp"],
        s1: "Khởi động cổ chân và khớp gối (6 phút). Xem video 3D Bài 3 soi góc phẳng mu bàn chân (14 phút). Tập tâng 1 nhịp bắt lại rồi nâng lên chuỗi 5–10 nhịp (25 phút).",
        s2: "Thực hành tâng cầu bằng mu bàn chân (phải và trái), kiểm tra thành tích cá nhân (mục tiêu ≥ 15 nhịp) (27 phút). GV nhận xét và chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_combo_juggle", t: "Tâng phối hợp đùi – mu bàn chân", lv: "Trung bình",
        s: "Chuyển nhịp luân phiên giữa đùi và mu bàn chân trên cả hai chân để xử lý linh hoạt quả cầu rơi ở các độ cao khác nhau.",
        p1: ["Cầu cao — tâng bằng đùi", "Nâng đùi 90° khi cầu rơi ngang hông", "Giữ nhịp chạm êm không đẩy quá cao", "Khi cầu rơi ở tầm cao ngang bụng/hông, dùng đùi phải hoặc trái tâng nhịp đầu ổn định."],
        p2: ["Cầu thấp — chuyển mu bàn chân", "Hạ nhanh đùi, đón cầu bằng mu bàn chân", "Linh hoạt điều chỉnh khoảng cách chân", "Nếu cầu rơi thấp hơn hoặc hơi ra trước, lập tức duỗi mu bàn chân tâng lên lại."],
        p3: ["Luân phiên hai chân", "Kết hợp phải đùi → phải mu → trái đùi → trái mu", "Mắt bám sát đế cầu suốt chuỗi", "Luyện phản xạ chuyển đổi tự nhiên để làm chủ hoàn toàn quỹ đạo cầu trong thi đấu."],
        m: [["Chờ cầu rơi quá thấp mới cố nâng đùi", "Quy tắc chọn: cầu cao dùng đùi, cầu thấp dùng mu bàn chân."], ["Cứng thân trên khi chuyển từ đùi sang mu", "Thả lỏng vai và hạ nhẹ chân trụ tạo nhịp chuyển êm."]],
        c: ["Chọn đúng bộ phận (đùi/mu) theo độ cao rơi của cầu", "Chuyển nhịp luân phiên mượt mà giữa hai chân", "Duy trì chuỗi tâng phối hợp ổn định không rơi cầu"],
        s1: "Khởi động và ôn tâng đùi + tâng mu riêng lẻ (6 phút). Xem video 3D Bài 4 quan sát nhịp đùi phải → mu phải → đùi trái → mu trái (14 phút). Tập phối hợp 2 nhịp (đùi + mu) rồi nối dài (25 phút).",
        s2: "Thực hành tâng phối hợp đùi – mu tự do 4 tổ × 45 giây và thi đếm số nhịp không rơi cầu (27 phút). GV chấm điểm kỹ thuật chuyển nhịp (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_trap", t: "Đỡ / hãm cầu bước một", lv: "Trung bình",
        s: "Chủ động thu hạ nhẹ đùi hoặc mu bàn chân khi cầu rơi xuống để triệt tiêu lực nảy, khống chế gọn cầu bước một.",
        p1: ["Đón điểm rơi cầu cao", "Nâng đùi 88° đón cầu từ sân đối diện", "Chân trụ trái chùng 28° vững vàng", "Di chuyển nhanh tới dưới điểm rơi, nâng đùi hoặc đưa mu bàn chân lên sẵn sàng đón quả cầu bay sang."],
        p2: ["Thu nhẹ đùi / mu giảm lực nảy", "Hạ đùi mượt 88° → 36° ngay lúc chạm", "Không đá ngược lên làm cầu văng xa", "Đúng khoảnh khắc đế cầu chạm đùi/mu, thả mềm và thu hạ nhẹ chân xuống theo chiều rơi để hãm bớt xung lực."],
        p3: ["Kiểm soát bước hai", "Cầu rơi nhẹ ngay trước mũi chân", "Chuyển sang tâng mu hoặc chuyền ngay", "Giữ cầu nảy thấp gọn trong tầm chân để tự tin bước sang động tác chuyền hoặc tấn công."],
        m: [["Hất ngược đùi lên khi cầu đang lao mạnh làm cầu vọt ra ngoài", "Thả mềm cơ đùi và thu hạ xuống đồng bộ với hướng rơi."], ["Để cầu chạm tay hoặc cánh tay khi cố giữ thăng bằng", "Khép gọn hoặc dang tay cao tránh đường rơi của cầu."]],
        c: ["Di chuyển vào đúng điểm rơi của cầu đến", "Thu hạ nhẹ đùi/mu đúng nhịp giảm lực nảy hiệu quả", "Cầu dừng gọn trong tầm khống chế bước hai"],
        s1: "Khởi động và ôn tâng đùi (6 phút). Xem video 3D Bài 5 tốc độ 0.5x soi pha hạ đùi hãm lực (14 phút). Tập tự tung cầu cao rồi đỡ hãm bằng đùi/mu (25 phút).",
        s2: "Thực hành cặp đôi cự ly 5m: 1 em tung/đá cầu bổng sang – 1 em đỡ hãm bước một rồi tâng 1 nhịp chuyền lại (27 phút). GV chấm điểm kiểm soát bước một (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_pass", t: "Chuyền cầu cặp bằng mu bàn chân", lv: "Cơ bản",
        s: "Điều tiết lực đá mu bàn chân hướng cầu bay chếch vòng cung ngang tầm ngực – vai chính xác tới đồng đội.",
        p1: ["Đứng đối diện & thả cầu chuẩn", "Chân trụ chùng 22°, thả cầu trước mũi chân", "Hai tay dang giữ thăng bằng", "Đứng đối diện bạn tập cự ly 4–5m, mắt ngắm vào vùng ngực/đùi của bạn và thả cầu thẳng trước chân phải."],
        p2: ["Điều tiết lực đá mu chếch lên", "Vung chân phải 58°, mu bàn chân hơi ngửa", "Đưa cầu bay vòng cung ngang ngực bạn", "Vung chân nhẹ nhàng, điều tiết lực đá vừa đủ để cầu bay vòng cung rơi êm đúng tầm đỡ của đồng đội (không đá quá căng hoặc quá thấp)."],
        p3: ["Hạ chân & sẵn sàng đỡ trả", "Thu chân về tư thế chờ cân bằng", "Mắt bám sát cầu bạn chuyền về", "Hạ chân ngay và bước nhỏ sẵn sàng đón đường cầu chuyền ngược lại."],
        m: [["Đá quá mạnh khiến cầu bay vọt qua đầu bạn tập", "Giảm biên độ vung chân và tập trung đẩy mềm bằng cổ chân."], ["Cầu bay quá sát đất không có độ vòng cung", "Mở nhẹ góc mu bàn chân hướng chếch lên ~45°."]],
        c: ["Tư thế trụ chân và điểm chạm mu bàn chân chuẩn", "Điều tiết lực tốt đưa cầu bay chếch vòng cung êm", "Chuyền chính xác đúng tầm đỡ của đồng đội"],
        s1: "Khởi động và ôn tâng mu (6 phút). Xem video 3D Bài 6 soi lực vung chân và quỹ đạo vòng cung (14 phút). Tập chuyền cặp cự ly 3.5–4m rồi tăng lên 5m (25 phút).",
        s2: "Thực hành đá chuyền cặp đôi qua lại không để rơi cầu (thi đếm chuỗi 10–20 lần qua lại) (27 phút). GV chấm điểm độ chính xác và điều tiết lực (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_serve_front", t: "Phát cầu thấp chân chính diện", lv: "Cơ bản",
        s: "Đứng chính diện sau biên ngang, thả cầu thẳng phía trước và chạm cầu bằng mu bàn chân cách mặt sân khoảng 20–30cm qua lưới.",
        p1: ["Đứng chính diện & đưa cầu trước", "Chân trái trụ trước, chân phải lùi sau", "Không giẫm vạch biên ngang cuối sân", "Đứng đối diện lưới sau khu vực phát cầu, tay trái cầm cầu đưa thẳng về phía trước ngang bụng – ngực."],
        p2: ["Thả cầu & chạm cách sân 20–30cm", "Vung chân phải từ sau ra trước 62°", "Duỗi mu bàn chân chạm đế cầu lúc thấp", "Thả cầu rơi thẳng tự do, vung chân phải tới chạm đúng đế cầu khi cầu cách mặt sân khoảng 20–30cm, đẩy cầu bổng qua lưới 1.60m."],
        p3: ["Theo đà tiến vào sân", "Chân đá vung cao hướng lưới rồi hạ", "Bước nhanh vào sân phòng thủ", "Duy trì thăng bằng sau cú phát và lập tức tiến vào giữa sân đón cầu trả."],
        m: [["Đá cầu quá sớm khi còn cao hoặc quá muộn sát đất", "Canh đúng nhịp rơi ở độ cao 20–30cm cách mặt sân."], ["Giẫm vạch biên ngang khi phát cầu phạm luật", "Đặt mũi chân trụ lùi sau mép vạch khoảng 10–15cm."]],
        c: ["Tư thế đứng chính diện không giẫm vạch, thả cầu thẳng", "Chạm đúng đế cầu bằng mu bàn chân cách sân 20–30cm", "Cầu bay qua lưới 1.60m vào đúng sân đối phương"],
        s1: "Khởi động cổ chân và khớp hông (6 phút). Xem video 3D Bài 7 soi độ cao điểm chạm 20–30cm (14 phút). Tập thả cầu phát thấp chân qua dây/cự ly ngắn 4m (25 phút).",
        s2: "Thực hành phát cầu thấp chân chính diện qua lưới 1.60m (15 quả/em) (27 phút). GV chấm điểm tỷ lệ qua lưới và độ đúng luật (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_serve_side", t: "Phát cầu thấp chân nghiêng mình", lv: "Trung bình",
        s: "Đặt chân trước tạo góc ~40–45° với biên ngang, xoay hông đá bổng cầu bằng mu trong / mu chính diện qua lưới 1.60m.",
        p1: ["Đứng nghiêng góc 40–45°", "Chân trụ trái chếch 40°–45° so với biên ngang", "Vai trái hướng lưới, tay cầm cầu ngang hông", "Đứng nghiêng người sau biên ngang, thả lỏng hai vai và đưa chân phải lùi chếch ra sau tích lực xoay hông."],
        p2: ["Xoay hông đá bổng cầu", "Xoay hông từ 42° → 0°, vung chân chéo", "Chạm mu trong/chính diện tạo quỹ đạo sâu", "Thả cầu rơi tự do, xoay mạnh hông và vung chân phải theo đường vòng cung chéo đá bổng cầu qua lưới về cuối sân đối thủ."],
        p3: ["Xoay mặt đối diện lưới", "Hạ chân phải hướng về phía trước", "Tiến vào sân giữ tư thế sẵn sàng", "Kết thúc pha xoay hông đối diện lưới và nhanh chóng di chuyển vào sân."],
        m: [["Đứng quá thẳng mặt như phát chính diện nên mất lực xoay hông", "Kiểm tra mũi chân trụ tạo rõ góc ~40–45° với biên ngang."], ["Xoay cổ tay làm cầu rơi lệch quá xa biên dọc", "Thả cầu thẳng xuống và điều chỉnh hướng xoay hông vào giữa sân."]],
        c: ["Tư thế chân trước tạo góc ~40–45° với biên ngang chuẩn", "Phối hợp xoay hông vung chân đá bổng cầu mạnh mẽ", "Cầu bay cao sâu qua lưới 1.60m vào trong sân"],
        s1: "Khởi động kỹ khớp hông và ôn phát chính diện (6 phút). Xem video 3D Bài 8 quan sát góc đứng nghiêng 42° và lực xoay hông (14 phút). Tập mô phỏng không cầu rồi phát cầu cự ly ngắn (25 phút).",
        s2: "Thực hành phát cầu nghiêng mình qua lưới 1.60m 15 quả/em, nhắm vào nửa cuối sân đối diện (27 phút). GV chấm điểm góc đứng và độ sâu cầu (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "shuttlecock_kick", t: "Tấn công cơ bản (móc / quét mu)", lv: "Nâng cao",
        s: "Xoay thân vung chân phải lên cao trên tầm lưới, đánh móc / quét mu dứt khoát từ trên cao xuống qua lưới 1.60m.",
        p1: ["Vào vị trí & gập chân tích lực", "Chân trụ vững, gập gối phải 74° ra sau", "Xoay nhẹ thân, mắt định vị đỉnh lưới 1.60m", "Khi đồng đội chuyền cầu cao sát lưới, đứng vững chân trụ trái cách lưới ~1.2m và hơi ngả nhẹ thân tạo không gian vung chân."],
        p2: ["Móc / quét mu từ trên cao xuống", "Vung chân phải duỗi cao ~102°", "Ép đế cầu cắm dốc qua mép trên lưới", "Xoay bật hông vung chân phải mạnh lên cao, dùng mu bàn chân quét dứt khoát từ trên xuống ép cầu lao nhanh sang sân đối phương."],
        p3: ["Hạ chân & giữ thăng bằng", "Thu chân đặt êm xuống sàn, không chạm lưới", "Trở về tư thế phòng thủ thấp", "Kiểm soát đà hạ chân an toàn, tuyệt đối không đá quẹt vào lưới hoặc ngã người sang sân bạn."],
        m: [["Ép dẻo khớp hông chưa kỹ dễ gây căng cơ đùi sau", "Khởi động đá lăng cao – ép dẻo dọc/ngang thật kỹ trước khi tập."], ["Đứng quá sát lưới làm chân vung chạm lưới mất điểm", "Giữ khoảng cách chân trụ cách lưới khoảng 1.2–1.4m."]],
        c: ["Tư thế trụ chân vững và khoảng cách an toàn với lưới", "Xoay thân vung chân quét mu dứt khoát từ trên cao xuống", "Cầu đi căng qua lưới 1.60m, hạ chân giữ thăng bằng tốt"],
        s1: "Khởi động và ép dẻo khớp hông – cơ đùi sau thật kỹ (10 phút). Xem video 3D Bài 9 tốc độ 0.5x soi góc vung chân (10 phút). Tập vung chân móc/quét mu không cầu và đá cầu treo (25 phút).",
        s2: "Thực hành cặp đôi: 1 em tung/chuyền cầu cao sát lưới – 1 em thực hiện đá tấn công quét mu 10 quả/em (27 phút). GV chấm điểm và nhắc an toàn (13 phút). Hồi tĩnh giãn cơ sâu (5 phút)."
      },
      {
        k: "shuttlecock_combo", t: "Tổ hợp, luật & đấu tập", lv: "Nâng cao",
        s: "Thực hiện liên hoàn đỡ – chuyền – phát/tấn công, nắm vững quy định không chạm tay/lưới, tối đa 4 chạm và đấu tập đơn / đôi.",
        p1: ["Đỡ bước một & luật chạm tay", "Hãm cầu bằng đùi/mu/ngực — CẤM tay", "Tối đa 2 chạm liên tiếp mỗi người (đôi)", "Trong thi đấu đá cầu được dùng mọi bộ phận cơ thể TRỪ tay và cánh tay. Đỡ bước một gọn để triển khai tấn công."],
        p2: ["Chuyền cầu kiến tạo", "Chuyền mu bàn chân bổng sát lưới", "Tối đa 4 chạm mỗi đội (đánh đôi/ba)", "Gọi tên phối hợp cùng đồng đội chuyền cầu thuận lợi cho người tấn công ở gần lưới."],
        p3: ["Tấn công qua lưới & đấu tập 21 điểm", "Không chạm lưới, không giẫm đường giữa", "Thi đấu 3 hiệp thắng 2 (chạm 21 điểm)", "Áp dụng luật tính điểm trực tiếp chạm 21 điểm (20 đều hơn 2 điểm, tối đa 25) trong đấu tập đơn và đôi."],
        m: [["Phản xạ đưa tay ra đỡ cầu gây phạm lỗi mất điểm", "Rèn thói quen khép hoặc dang tay cao khi cầu rơi sát thân."], ["Quên giới hạn 2 chạm liên tiếp / 4 chạm mỗi bên (đôi)", "Hô nhịp đếm chạm rõ ràng khi phối hợp cùng đồng đội."]],
        c: ["Thực hiện mượt chuỗi đỡ – chuyền – tấn công/phát qua lưới", "Tuân thủ đúng luật không chạm tay, không chạm lưới", "Phối hợp đấu tập đơn/đôi tích cực, tính điểm đúng"],
        s1: "Khởi động toàn thân và hệ thống luật đá cầu (cấm tay, chạm lưới, số lần chạm, chạm 21 điểm) (12 phút). Xem video 3D Bài 10 tổ hợp 9 giây (8 phút). Tập phối hợp 2 người đỡ – chuyền – đá qua lưới (25 phút).",
        s2: "Tổ chức đấu tập đơn và đôi vòng tròn (hiệp 15/21 điểm), học sinh luân phiên làm trọng tài (32 phút). Tổng kết chủ đề Đá cầu và hồi tĩnh (13 phút)."
      }
    ]
  };

  const AEROBICS_PACK_CFG = {
    flag: "sportcoach_aerobics_10_v1",
    sportId: "aerobics",
    sportLabel: "Thể dục nhịp điệu",
    prefix: "ae",
    grade: "10",
    teacher: "Cô Đặng Thu Hà",
    before: ["badminton", "football", "basketball", "volleyball", "athletics", "shuttlecock"],
    dropPlans: [],
    items: [
      {
        k: "aerobics_march", t: "Nhịp 4/4 & bước diễu hành (March)", lv: "Cơ bản",
        s: "Nhận biết phách mạnh/nhẹ trong khuôn 8 nhịp (nhịp 4/4) và thực hiện bước diễu hành (March) dậm bước lưng thẳng nhẹ nhàng.",
        p1: ["Cảm nhận nhịp 4/4 & khuôn 8", "Đếm chuẩn 1–2–3–4–5–6–7–8", "Thân trên thẳng đứng, vai thả lỏng", "Lắng nghe phách nhạc 4/4, vỗ tay xác định phách mạnh (1, 5) và đứng thẳng siết nhẹ cơ bụng."],
        p2: ["Dậm bước diễu hành (March)", "Nâng gối ~38°–52°, đánh tay 90°", "Tiếp đất êm từ mũi chân xuống gót", "Bước chân phải trước ở nhịp 1, luân phiên phải – trái đều đặn kết hợp đánh hai tay đối nghịch gọn gàng."],
        p3: ["Duy trì tư thế & hô hấp", "Không gù lưng hay dậm gót mạnh", "Hít 2 nhịp – thở 2 nhịp đều đặn", "Giữ nhịp mặt tươi tắn, bước diễu hành làm nền kết nối mọi bước Aerobic."],
        m: [["Bước lệch phách so với nhạc nền 4/4", "Nghe nhịp trống bass và đếm to 1–2–3–4–5–6–7–8 khi tập."], ["Dậm mạnh cả bàn chân gây ồn và xóc khớp gối", "Tiếp đất nhẹ nhàng cuộn từ mũi chân xuống gót."]],
        c: ["Nhận biết đúng phách nhạc 4/4 và khuôn 8 nhịp", "Dậm bước March đều, lưng thẳng và tiếp đất êm", "Phối hợp đánh tay đối nghịch tự nhiên"],
        s1: "Khởi động xoay khớp toàn thân trên nền nhạc nhẹ (8 phút). Xem video 3D Bài 1 và nghe đếm khuôn 8 nhịp 4/4 (12 phút). Tập bước March tại chỗ và tiến – lùi theo nhịp đếm (25 phút).",
        s2: "Tập bước March ghép nhạc 4/4 (120–128 BPM) liên tục 4×8 nhịp, kết hợp vỗ tay ở phách mạnh (27 phút). GV chấm điểm cảm nhịp và tư thế lưng thẳng (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "aerobics_jog", t: "Bước chạy bộ (Jog)", lv: "Cơ bản",
        s: "Thực hiện bước chạy bộ tại chỗ (Jog) nâng gót nhịp nhàng về phía sau, tiếp đất êm mũi – gót bảo vệ khớp gối và cổ chân.",
        p1: ["Vào nhịp nâng gót", "Thân ngả nhẹ 6°, gập gối kéo gót ~72°", "Giữ hai gối hướng thẳng phía trước", "Từ bước March tăng nhẹ độ đàn hồi chuyển sang chạy bộ tại chỗ, nâng gót nhịp nhàng về sau theo phách nhạc."],
        p2: ["Tiếp đất êm mũi – gót", "Bật nhẹ đàn hồi, không dậm cứng", "Gối luôn chùng nhẹ khi chạm sàn", "Luôn hạ mũi chân trước rồi hạ hẳn gót xuống sàn sau mỗi nhịp để giảm tối đa lực chấn động lên gân gót và gối."],
        p3: ["Đánh tay gọn & đều nhịp", "Khuỷu tay gập 95° ngang hông", "Hít thở sâu nhịp nhàng không nín thở", "Đánh tay đối nghịch gọn gàng sát thân, giữ năng lượng ổn định suốt khuôn 4×8."],
        m: [["Chạy chỉ nhón mỗi mũi chân không hạ gót gây căng bắp chân", "Hạ gót chạm nhẹ sàn sau mỗi nhịp tiếp mũi chân."], ["Đổ thân quá sâu về trước hoặc gù vai", "Mở ngực giữ vai thả lỏng, chỉ ngả nhẹ ~6°."]],
        c: ["Nâng gót nhịp nhàng đúng phách nhạc 4/4", "Tiếp đất êm mũi – gót bảo vệ khớp tốt", "Phối hợp đánh tay gọn và giữ tư thế đẹp"],
        s1: "Khởi động cổ chân – bắp chân và bước March (6 phút). Xem video 3D Bài 2 quan sát nhịp nâng gót và tiếp đất mũi – gót (14 phút). Tập chuyển đổi 1×8 March ↔ 1×8 Jog (25 phút).",
        s2: "Thực hành bước Jog trên nhạc 4/4 theo đội hình hàng ngang/chữ V (27 phút). GV chấm điểm độ êm tiếp đất và sức bền nhịp (13 phút). Hồi tĩnh giãn bắp chân (5 phút)."
      },
      {
        k: "aerobics_knee_lift", t: "Bước nâng cao đùi (Knee Lift)", lv: "Cơ bản",
        s: "Nâng gối vuông góc ngang hông theo đúng nhịp nhạc, giữ cột sống và thân trên thẳng đứng tuyệt đối.",
        p1: ["Vững chân trụ & nâng tay", "Chân trụ chùng nhẹ 12°, lưng thẳng", "Siết nhẹ cơ lõi ổn định hông", "Đặt chắc chân trụ trái xuống sàn, giơ hai tay chuẩn bị kéo theo nhịp."],
        p2: ["Nâng gối ngang hông 90°", "Đùi nâng vuông góc 90°, mũi chân duỗi nhẹ", "Kéo hai tay xuống ngang vai phối hợp", "Co gối phải nâng lên ngang hông đúng phách, đồng thời kéo gọn hai khuỷu tay xuống tạo động tác sắc nét."],
        p3: ["Hạ chân êm & đổi bên", "Đặt chân phải xuống mũi – gót", "Luân phiên nâng gối trái theo nhịp", "Giữ thân trên thẳng đứng suốt quá trình, chuyển mượt sang chân trái (1×8 nâng gối luân phiên)."],
        m: [["Gù lưng cúi người xuống chạm gối", "Kéo gối lên về phía ngực, giữ cột sống luôn thẳng đứng."], ["Ngả lưng ra sau khi nâng gối làm đau thắt lưng", "Siết chặt cơ bụng và giữ đầu thẳng trên trục hông."]],
        c: ["Nâng gối vuông góc ngang hông đúng nhịp", "Giữ thân trên thẳng đứng, không gù hay ngả sau", "Phối hợp nhịp nhàng tay – chân và đổi bên đều"],
        s1: "Khởi động khớp hông và bước March/Jog (6 phút). Xem video 3D Bài 3 soi góc gối 90° và trục lưng thẳng (14 phút). Tập Knee Lift chậm không nhạc rồi ghép nhạc (25 phút).",
        s2: "Thực hành ghép 1×8 March + 1×8 Knee Lift luân phiên 2 bên trên nền nhạc 4/4 (27 phút). GV chấm điểm độ thẳng lưng và cảm nhịp (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "aerobics_kick", t: "Bước đá chân (Kick)", lv: "Trung bình",
        s: "Đá chân thẳng có kiểm soát về phía trước (hoặc ngang) ngang tầm thắt lưng, siết cơ bụng giữ thân trên thẳng không ngả sau.",
        p1: ["Chuẩn bị trụ & siết cơ bụng", "Chân trụ chùng 12°–14°, lưng thẳng", "Trọng tâm chuyển gọn sang chân trụ", "Đứng chắc chân trụ trái, siết cơ lõi và thả lỏng vai trước khi đá chân."],
        p2: ["Đá chân có kiểm soát", "Đá thẳng chân phải ~82°, mũi chân duỗi", "KHÔNG ngả người ra sau để cố đá cao", "Vung chân phải thẳng có kiểm soát ra phía trước (cao ngang thắt lưng/hông), không giật khóa cứng khớp gối."],
        p3: ["Thu chân êm & đổi bên", "Hạ chân nhẹ nhàng về vị trí ban đầu", "Đổi sang đá chân trái đánh tay đối nghịch", "Thu chân có kiểm soát thay vì để rơi tự do, giữ nhịp phách chính xác."],
        m: [["Ngả người ra sau để cố đá chân quá cao", "Ưu tiên giữ lưng thẳng và đá gọn ngang tầm thắt lưng."], ["Đá giật mạnh làm quá duỗi khớp gối", "Siết nhẹ cơ đùi trước để kiểm soát biên độ ở cuối cú đá."]],
        c: ["Đá chân thẳng có kiểm soát đúng độ cao", "Giữ thân trên thẳng đứng, không ngả ra sau", "Thu chân êm và phối hợp tay đối nghịch đúng nhịp"],
        s1: "Khởi động và ép dẻo cơ đùi sau (6 phút). Xem video 3D Bài 4 soi góc đá 82° và trục thân thẳng (14 phút). Tập Kick trước và Kick ngang chậm rồi ghép nhạc (25 phút).",
        s2: "Thực hành ghép 1×8 March + 1×8 Knee Lift + 1×8 Kick trên nhạc 4/4 (27 phút). GV chấm điểm độ kiểm soát và tư thế lưng (13 phút). Hồi tĩnh giãn đùi sau (5 phút)."
      },
      {
        k: "aerobics_skip", t: "Bước nhảy bật (Skip)", lv: "Trung bình",
        s: "Thực hiện bước nhảy bật chân sáo (Skip) hoặc gót chạm mông nhịp gọn, đàn hồi tốt khớp gối và cổ chân.",
        p1: ["Nhún đàn hồi chuẩn bị bật", "Gối chùng nhẹ 14°, nửa bàn chân trước", "Giữ thân thẳng năng động", "Vào nhịp từ bước Jog, giữ cổ chân linh hoạt để tạo độ bật nhẹ nhàng."],
        p2: ["Bật chân sáo / gót chạm mông", "Bật nhẹ ~18cm, co gối hoặc kéo gót ~98°", "Gập kéo tay sắc nét theo nhịp", "Bật đổi chân chân sáo gọn gàng kết hợp nhịp gót chạm mông (butt kick) và gập tay (bicep curl) đúng phách."],
        p3: ["Tiếp đất mềm bảo vệ khớp", "Hạ gối đàn hồi giảm chấn", "Giữ nụ cười và nhịp thở đều", "Tiếp đất cực êm trên mũi chân rồi hạ gót, tránh nhảy quá cao gây nhanh mệt."],
        m: [["Nhảy quá cao làm nặng nề và mất nhịp nhạc", "Chỉ bật nhẹ rời sàn ~10–18cm với nhịp gọn sắc nét."], ["Tiếp đất cứng chân gây sốc khớp gối", "Luôn giữ gối mềm đàn hồi khi chạm sàn."]],
        c: ["Bật chân sáo / gót chạm mông đúng nhịp phách gọn", "Đàn hồi khớp gối và tiếp đất êm an toàn", "Phối hợp động tác tay sắc nét, giàu năng lượng"],
        s1: "Khởi động cổ chân, gối và bước Jog (6 phút). Xem video 3D Bài 5 soi độ bật đàn hồi (14 phút). Tập Skip tại chỗ và di chuyển ngắn theo nhịp đếm (25 phút).",
        s2: "Thực hành bước Skip ghép nhạc 4/4 (có thể chọn biến thể gót chạm mông không bật cho bạn yếu khớp gối) (27 phút). GV chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "aerobics_jump", t: "Bước tách chụm ngang (Jumping Jack)", lv: "Cơ bản",
        s: "Bật tách – chụm chân đồng đều sang hai bên kết hợp vươn tay vòng cung trên đầu (có biến thể bước chạm không bật an toàn).",
        p1: ["Chuẩn bị khép chân", "Hai chân khép, gối đàn hồi 12°", "Siết nhẹ cơ bụng, lưng thẳng", "Đứng thẳng hai tay xuôi dọc thân, mắt hướng thẳng về trước sẵn sàng vào phách."],
        p2: ["Bật tách chân – vươn tay", "Tách hai chân đồng đều rộng hơn vai", "Mũi chân hơi hướng ngoài, gối thẳng mũi chân", "Nhịp lẻ bật nhẹ tách hai chân sang ngang, đồng thời vươn hai tay vòng cung lên gần chạm nhau trên đỉnh đầu."],
        p3: ["Bật khép chân – thu tay", "Khép chân thu tay sát thân", "Tiếp đất êm mũi – gót", "Nhịp chẵn bật khép hai chân về tâm và hạ tay xuôi thân (biến thể không bật: bước chạm từng chân sang ngang)."],
        m: [["Hai đầu gối chụm vào trong (chữ X) khi tiếp đất", "Hướng nhẹ mũi chân và mở đầu gối thẳng theo trục mũi chân."], ["Gồng nhún vai lên sát tai khi vươn tay", "Hạ thấp vai, mở rộng lồng ngực khi giơ tay trên đầu."]],
        c: ["Bật tách – chụm chân đồng đều hai bên đúng phách", "Đầu gối thẳng hướng mũi chân, tiếp đất êm", "Phối hợp vươn – thu tay tròn đẹp (hoặc biến thể chuẩn)"],
        s1: "Khởi động vai, gối và cổ chân (6 phút). Xem video 3D Bài 6 soi trục gối khi tách – chụm (14 phút). Tập 2×8 Jumping Jack chậm và biến thể bước chạm ngang không bật (25 phút).",
        s2: "Thực hành ghép Jumping Jack vào chuỗi March – Jog – Knee Lift – Jack trên nhạc 4/4 (27 phút). GV chấm điểm (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "aerobics_lunge", t: "Bước tách chụm dọc (Lunge)", lv: "Trung bình",
        s: "Bước tách dọc khuỵu gối trọng tâm đều ở giữa, đầu gối trước KHÔNG vượt xa mũi chân và lưng giữ thẳng đứng.",
        p1: ["Bước tách dọc", "Bước chân phải dài vừa về trước/sau", "Mũi chân hai bên hướng thẳng trục", "Giữ khoảng cách hai chân rộng bằng hông (không đặt thẳng một đường dây) để giữ thăng bằng tốt."],
        p2: ["Khuỵu gối trọng tâm đều", "Hai gối gập ~68°–90°, gối trước không vượt mũi chân", "Hạ thẳng hông xuống giữa, lưng vuông góc sàn", "Hạ thấp trọng tâm đều lên cả hai chân, kiểm tra đầu gối trước không đổ vượt xa mũi chân và hai tay dang ngang cân bằng."],
        p3: ["Đạp gót thu về & đổi chân", "Đạp mạnh gót chân trước đứng lên", "Thu chân về chụm rồi đổi sang chân trái", "Đẩy người về vị trí ban đầu mượt mà theo phách nhạc rồi lặp lại với chân trái."],
        m: [["Đầu gối trước lao vượt quá xa mũi chân gây áp lực khớp gối", "Bước sải rộng hơn một chút và hạ hông thẳng xuống dưới."], ["Đổ gập thân trên về trước đè lên đùi", "Siết cơ bụng, mở ngực giữ lưng thẳng đứng."]],
        c: ["Khoảng cách bước và độ khuỵu gối đều hai chân", "Đầu gối trước không vượt xa mũi chân, lưng thẳng", "Giữ thăng bằng tốt khi thu chân và đổi bên"],
        s1: "Khởi động kỹ khớp gối và đùi trước (6 phút). Xem video 3D Bài 7 góc ngang soi trục gối trước – mũi chân (14 phút). Tập Lunge tĩnh rồi Lunge luân phiên 2 bên (25 phút).",
        s2: "Thực hành bước Lunge ghép nhạc 4/4 (4×8 nhịp) kết hợp dang tay ngang/đẩy tay trước (27 phút). GV chấm điểm độ chuẩn trục gối và lưng (13 phút). Hồi tĩnh giãn đùi (5 phút)."
      },
      {
        k: "aerobics_arms", t: "Phối hợp động tác tay cơ bản", lv: "Cơ bản",
        s: "Thực hiện sắc nét các tư thế tay Aerobic chuẩn: chữ V, chữ L, tay ngang (T), đẩy vai ở cả dạng đối xứng và bất đối xứng.",
        p1: ["Chữ V & chữ L", "Tay chữ V mở 40° trên cao; chữ L 1 lên 1 ngang", "Bàn tay nắm gọn hoặc xòe căng sắc nét", "Thực hiện tay chữ V đối xứng rực rỡ, sau đó chuyển sang chữ L bất đối xứng (tay trái thẳng lên, tay phải dang ngang)."],
        p2: ["Tay ngang (chữ T)", "Hai tay dang ngang 88° song song sàn", "Hạ thấp vai, không nhún vai sát cổ", "Mở căng hai tay ngang vai, khóa gọn khuỷu tay để đường nét động tác mạnh mẽ và dứt khoát."],
        p3: ["Đẩy vai (Shoulder Press)", "Co khuỷu 90° ngang vai → đẩy thẳng lên 168°", "Kết hợp cùng bước March hoặc Jack", "Đẩy thẳng hai tay lên trên trần đúng phách mạnh, luyện ghép đồng thời với 7 bước chân cơ bản."],
        m: [["Tay uốn éo mềm yếu không rõ góc chữ V / L / T", "Siết nhẹ cơ tay và dừng dứt khoát ở từng điểm phách."], ["Nhún vai cao khi giơ tay làm mất thẩm mỹ", "Luôn ghìm bả vai xuống thấp và vươn cổ thoáng."]],
        c: ["Thể hiện rõ nét các tư thế tay chữ V, chữ L, ngang, đẩy vai", "Thực hiện chuẩn cả động tác đối xứng và bất đối xứng", "Phối hợp nhịp nhàng tay cùng bước chân theo nhạc"],
        s1: "Khởi động vai, cánh tay và bước March (6 phút). Xem video 3D Bài 8 quan sát rõ 4 hình tay V – L – T – đẩy vai (14 phút). Tập đứng tại chỗ từng hình tay rồi ghép với bước March (25 phút).",
        s2: "Thực hành nhóm kết hợp 4 hình tay đối xứng/bất đối xứng với bước March, Knee Lift, V-Step trên nhạc 4/4 (27 phút). GV chấm điểm độ sắc nét (13 phút). Hồi tĩnh (5 phút)."
      },
      {
        k: "aerobics_vstep", t: "Ghép tổ hợp 4×8, 8×8 & đội hình", lv: "Trung bình",
        s: "Liên kết 7 bước Aerobic cơ bản thành tổ hợp 4×8, 8×8 nhịp nhàng kết hợp đổi đội hình (chữ V, hàng dọc/ngang, hình thoi).",
        p1: ["Ghép bước chữ V (V-Step)", "Bước phải – trái chếch trước tạo chữ V", "Vươn tay chữ V ở nhịp 1–2, thu nhịp 3–4", "Sử dụng V-Step và March làm cầu nối liên kết mượt mà 7 bước cơ bản thành khuôn 4×8 và 8×8."],
        p2: ["Chuyển đổi đội hình", "Di chuyển theo phách đổi chữ V ↔ hàng ngang ↔ hình thoi", "Giữ cự ly đồng đều không va chạm", "Sử dụng 1×8 nhịp bước tiến/ngang để cả nhóm chuyển từ đội hình chữ V sang hàng ngang, hàng dọc hoặc hình thoi."],
        p3: ["Đồng bộ toàn nhóm", "Quan sát đồng đội hàng đầu canh đều nhịp", "Chuyển tiếp không bị khựng giữa các khuôn", "Ghi nhớ thứ tự 8×8 bằng khẩu lệnh chuyển trước (cueing) ở nhịp 7–8."],
        m: [["Di chuyển đổi đội hình lộn xộn làm lệch phách nhạc", "Phân công rõ vị trí đánh số và bước đúng đủ 8 nhịp."], ["Các thành viên trong nhóm tập không đều biên độ tay", "Cùng thống nhất góc tay và nhìn gương căn chỉnh đội hình."]],
        c: ["Liên kết mượt tổ hợp 4×8, 8×8 từ 7 bước cơ bản", "Đổi đội hình (chữ V / ngang / dọc / thoi) đẹp và đúng nhịp", "Độ đồng đều và phối hợp nhóm tốt"],
        s1: "Khởi động và ôn nhanh 7 bước cơ bản (8 phút). Xem video 3D Bài 9 quan sát đội hình chữ V và chuyển nhịp V-Step (12 phút). Chia nhóm 4–6 em tự ráp tổ hợp 4×8 đầu tiên (25 phút).",
        s2: "Các nhóm hoàn thiện tổ hợp 8×8 kèm ít nhất 2 lần chuyển đội hình trên nền nhạc 4/4 (30 phút). GV góp ý chỉnh sửa cự ly và chấm điểm tiến độ (15 phút)."
      },
      {
        k: "aerobics_routine", t: "Biểu diễn bài hoàn chỉnh", lv: "Nâng cao",
        s: "Ráp trọn chuỗi khởi động – tổ hợp chính 8×8 – hồi tĩnh biểu diễn đồng bộ theo nhạc nền 4/4.",
        p1: ["Phần 1 — Khởi động (2–3×8)", "March, bước V-Step, xoay vai mở ngực", "Làm nóng khớp và bắt nhịp nhạc nền", "Mở màn tươi tắn bằng bước March và V-Step đồng đều theo nhạc 4/4 để dẫn dắt vào bài chính."],
        p2: ["Phần 2 — Tổ hợp chính (8×8)", "Liên hoàn Knee Lift → Kick → Skip → Jack → Lunge", "Kết hợp 2–3 đội hình đẹp mắt & tay sắc nét", "Biểu diễn trọn vẹn chuỗi kỹ thuật đã học với năng lượng cao, biểu cảm tự tin và độ đồng đều toàn nhóm."],
        p3: ["Phần 3 — Hồi tĩnh (2×8)", "Hạ nhịp bước chậm, vươn tay hít sâu – thở ra", "Giãn cơ và tạo dáng kết thúc (pose)", "Giảm dần cường độ, vươn tay điều hòa nhịp thở rồi chốt bằng tư thế đội hình kết thúc ấn tượng."],
        m: [["Quên động tác khiến đứng khựng giữa bài nhạc", "Nếu lỡ nhịp, lập tức dậm bước March theo nhạc và bắt lại ở nhịp 1 khuôn sau."], ["Bỏ qua phần hồi tĩnh sau khi tập cường độ cao", "Luôn kết bài bằng bước chậm và hít thở sâu thả lỏng cơ."]],
        c: ["Đủ 3 phần khởi động – tổ hợp chính – hồi tĩnh đúng nhạc 4/4", "Kỹ thuật động tác chính xác, tay sắc nét và đổi đội hình đẹp", "Đồng đều nhóm, tự tin, biểu cảm giàu năng lượng"],
        s1: "Khởi động chung và các nhóm chạy tổng duyệt 2 lần với nhạc nền 4/4 (25 phút). Tinh chỉnh các điểm chuyển đội hình và tư thế kết bài (20 phút).",
        s2: "Tổ chức biểu diễn & chấm điểm bài hoàn chỉnh theo từng nhóm (3–4 phút/nhóm), lớp bình chọn nhóm sáng tạo – đồng đều nhất (32 phút). Tổng kết, nhận xét và hồi tĩnh giãn cơ toàn thân (13 phút)."
      }
    ]
  };

  function syncAllCurricula() {
    syncBadmintonCurriculum();
    syncFootballCurriculum();
    syncBasketballCurriculum();
    syncSportPack(VOLLEYBALL_PACK_CFG);
    syncSportPack(ATHLETICS_PACK_CFG);
    syncSportPack(SHUTTLECOCK_PACK_CFG);
    syncSportPack(AEROBICS_PACK_CFG);
  }

  syncAllCurricula();

  MotionPlayer.MOTION_KEYS = Object.keys(MOTIONS);
  MotionPlayer.syncAllCurricula = syncAllCurricula;
  MotionPlayer.syncBadmintonCurriculum = syncBadmintonCurriculum;
  MotionPlayer.syncFootballCurriculum = syncFootballCurriculum;
  MotionPlayer.syncBasketballCurriculum = syncBasketballCurriculum;
  window.MotionPlayer = MotionPlayer;
})();
