(function () {
  "use strict";

  const DURATION = 6;
  const DEG = Math.PI / 180;
  const POSE_KEYS = ["x", "jump", "lean", "twist", "lsh", "rsh", "lab", "rab", "lel", "rel", "lhp", "rhp", "lhab", "rhab", "lkn", "rkn", "wr"];
  const BASE_POSE = { x: 0, jump: 0, lean: 4, twist: 0, lsh: 4, rsh: 4, lab: 8, rab: 8, lel: 12, rel: 12, lhp: 0, rhp: 0, lhab: 3, rhab: 3, lkn: 6, rkn: 6, wr: 0 };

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
        { t: 0.7, jump: 0.25, lean: 25, rsh: 70, rel: 20, twist: 35, lsh: 10, ball: [2.2, 1.85, 0.1] },
        { t: 1, jump: 0, lhp: 30, lkn: 40, rhp: -10, rkn: 20, lean: 10, twist: 0, rsh: 25, rel: 25, wr: 0, ball: [4.4, 0.08, 0] }
      ]
    },
    football_pass: {
      sport: "football",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Chạy đà ngắn, đặt chân trụ ngang tâm bóng cách 15–20cm, mũi chân trụ chỉ thẳng hướng chuyền.",
        "Pha 2: Mở cổ chân lăng 90°, khóa chắc khớp cổ chân và đẩy lòng bàn chân đúng tâm bóng.",
        "Pha 3: Chân lăng lướt theo hướng bóng, bóng lăn sệt chuẩn xác tới đồng đội, nhún chân sẵn sàng chạy chỗ."
      ],
      frames: [
        { t: 0, x: -0.9, lean: 6, lhp: -20, lkn: 20, rhp: 25, rkn: 15, lsh: 25, rsh: -25, ball: [0.62, 0.11, 0.22] },
        { t: 0.3, x: -0.15, lhp: 18, lkn: 22, rhp: -35, rkn: 55, lab: 35, rab: 30, lsh: 15, rsh: 10, rhab: 15 },
        { t: 0.5, x: 0, lhp: 8, lkn: 18, rhp: 28, rkn: 12, rhab: 30, ball: "rf" },
        { t: 0.68, rhp: 40, rkn: 8, rhab: 20, ball: [3.2, 0.11, 0.25] },
        { t: 1, x: 0.2, rhp: 5, rkn: 10, rhab: 3, lab: 10, rab: 10, ball: [6.5, 0.11, 0.3] }
      ]
    },
    football_shoot: {
      sport: "football",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Lấy đà chếch 25°, đặt chắc chân trụ cạnh bóng và gập sâu gối chân sút ra sau tích lực.",
        "Pha 2: Đổ nhẹ thân trên bóng, duỗi thẳng mu bàn chân và quất mạnh cẳng chân vào tâm bóng.",
        "Pha 3: Bóng bay căng vào khung thành, chân sút vung theo đà và tiếp đất bằng chính chân sút."
      ],
      frames: [
        { t: 0, x: -1.0, lean: 8, lhp: 25, lkn: 15, rhp: -20, rkn: 25, lsh: -25, rsh: 25, ball: [0.62, 0.11, 0.22] },
        { t: 0.3, x: -0.2, lean: 12, lhp: 15, lkn: 28, rhp: -40, rkn: 105, lab: 45, rab: 25, lsh: 40, rsh: -20 },
        { t: 0.5, x: 0, lean: 8, rhp: 30, rkn: 20, lhp: 10, ball: "rf" },
        { t: 0.66, x: 0.2, jump: 0.05, lean: -4, rhp: 88, rkn: 5, ball: [3.6, 1.0, 0.2] },
        { t: 1, x: 0.45, jump: 0, lean: 4, rhp: 15, rkn: 12, lhp: 0, lab: 15, rab: 15, lsh: 10, rsh: 10, ball: [5.95, 1.15, 0.25] }
      ]
    },
    basketball_shoot: {
      sport: "basketball",
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Nhún gối cân bằng, đặt bóng trên đệm ngón tay và dựng góc khuỷu tay ném vuông 90° thẳng trục vành rổ.",
        "Pha 2: Bật nhảy thẳng đứng, truyền lực từ chân lên hông và duỗi tay phóng bóng ở góc khoảng 52°.",
        "Pha 3: Gập cổ tay cổ thiên nga tạo xoáy ngược, bóng bay cầu vồng lọt vành rổ, tiếp đất êm hai chân."
      ],
      frames: [
        { t: 0, lean: 10, lhp: 30, lkn: 40, rhp: 30, rkn: 40, rsh: 75, rel: 105, lsh: 65, lel: 100, lab: -5, rab: 5, wr: -50, ball: "rh" },
        { t: 0.3, lean: 14, lhp: 50, lkn: 70, rhp: 50, rkn: 70, rsh: 100, rel: 90, lsh: 85, lel: 95 },
        { t: 0.48, jump: 0.38, lean: 0, lhp: 5, lkn: 10, rhp: 5, rkn: 10, rsh: 145, rel: 60, lsh: 120, lel: 60 },
        { t: 0.56, jump: 0.42, rsh: 160, rel: 8, wr: 0, lsh: 100, lel: 70 },
        { t: 0.84, jump: 0.12, rsh: 158, rel: 6, wr: 75, lsh: 70, ball: [4.2, 3.15, 0], arc: 1.5 },
        { t: 1, jump: 0, lhp: 15, lkn: 22, rhp: 15, rkn: 22, rsh: 80, rel: 30, wr: 20, lsh: 30, lel: 30, ball: [4.2, 1.9, 0] }
      ]
    },
    basketball_dribble: {
      sport: "basketball",
      angles: ["knee", "elbow"],
      subtitles: [
        "Pha 1: Hạ trọng tâm, gối gập khoảng 118°, ngẩng đầu quan sát và ấn bóng bằng đệm đầu ngón tay ngang hông.",
        "Pha 2: Đẩy bóng chéo thấp trước hai gối đổi tay Crossover, nghiêng vai tạo động tác giả.",
        "Pha 3: Bứt tốc theo hướng mới, giữ bóng nảy thấp sát mũi chân ngoài và bao quát toàn sân."
      ],
      frames: [
        { t: 0, x: -1.4, lean: 22, lhp: 40, lkn: 50, rhp: 30, rkn: 45, rsh: 35, rel: 55, rab: 15, lsh: 40, lel: 80, lab: 25, wr: 20, ball: "rhd" },
        { t: 0.12, x: -1.05, rsh: 45, rel: 25, wr: -10, lhp: 25, rhp: 50, ball: [-0.55, 0.13, 0.35] },
        { t: 0.25, x: -0.7, rsh: 35, rel: 55, lhp: 50, rhp: 25, ball: "rhd" },
        { t: 0.37, x: -0.35, rsh: 50, rel: 30, rab: -5, twist: -10, ball: [0.0, 0.13, 0.0] },
        { t: 0.5, x: 0, lsh: 40, lel: 55, lab: 15, rsh: 40, rel: 80, rab: 25, twist: 0, ball: "lhd" },
        { t: 0.62, x: 0.35, lsh: 45, lel: 25, lhp: 25, rhp: 50, ball: [0.85, 0.13, -0.35] },
        { t: 0.75, x: 0.7, lsh: 35, lel: 55, lhp: 50, rhp: 25, ball: "lhd" },
        { t: 0.87, x: 1.05, lsh: 45, lel: 25, lhp: 25, rhp: 50, ball: [1.55, 0.13, -0.35] },
        { t: 1, x: 1.4, lsh: 35, lel: 55, lhp: 50, rhp: 25, ball: "lhd" }
      ]
    },
    volleyball_bump: {
      sport: "volleyball",
      angles: ["knee", "torso"],
      subtitles: [
        "Pha 1: Hạ thấp trọng tâm gối gập 110°, chồng hai bàn tay và khóa thẳng khuỷu tay tạo mặt phẳng cẳng tay.",
        "Pha 2: Đón bóng bằng phần phẳng cẳng tay cách cổ tay 8–10cm, duỗi gối đẩy bóng thay vì vung tay.",
        "Pha 3: Giữ hai vai hướng theo đường bóng, bóng bay cao êm về vị trí chuyền hai, tách tay sẵn sàng yểm trợ."
      ],
      frames: [
        { t: 0, lean: 25, lhp: 55, lkn: 70, rhp: 55, rkn: 70, lsh: 45, rsh: 45, lab: -12, rab: -12, lel: 0, rel: 0, ball: [6.0, 3.0, 0] },
        { t: 0.33, lean: 30, lhp: 65, lkn: 85, rhp: 65, rkn: 85, ball: [0.75, 1.0, 0], arc: 1.2 },
        { t: 0.45, lsh: 50, rsh: 50, ball: "hands" },
        { t: 0.62, lean: 15, lhp: 20, lkn: 25, rhp: 20, rkn: 25, lsh: 75, rsh: 75, ball: [0.5, 2.8, 0] },
        { t: 1, lean: 18, lhp: 35, lkn: 40, rhp: 35, rkn: 40, lsh: 40, rsh: 40, lab: 10, rab: 10, lel: 25, rel: 25, ball: [0.3, 4.3, 0] }
      ]
    },
    volleyball_spike: {
      sport: "volleyball",
      angles: ["elbow", "knee"],
      subtitles: [
        "Pha 1: Chạy đà 3 bước, bước cuối phanh bằng hai gót chân, nhún sâu gối và vung mạnh hai tay ra sau.",
        "Pha 2: Bật nhảy sát lưới, kéo thân cánh cung, vươn tay đánh 170° và đập nửa trên quả bóng trên tầm lưới.",
        "Pha 3: Bóng cắm sâu sang sân đối phương, tiếp đất êm bằng hai chân, chùng gối và không chạm lưới."
      ],
      frames: [
        { t: 0, x: -1.6, lean: 30, lhp: 50, lkn: 60, rhp: 45, rkn: 55, lsh: -55, rsh: -55, lel: 10, rel: 10, ball: [0.75, 4.6, 0.1] },
        { t: 0.3, x: -0.4, lean: 35, lhp: 60, lkn: 85, rhp: 60, rkn: 85, lsh: -85, rsh: -85, ball: [0.65, 4.0, 0.1] },
        { t: 0.45, x: -0.05, jump: 0.7, lean: -12, lhp: 15, lkn: 35, rhp: 10, rkn: 45, lsh: 165, lel: 10, rsh: 150, rel: 110, rab: 25, twist: -25, ball: [0.55, 3.35, 0.1] },
        { t: 0.55, x: 0.05, jump: 0.75, lean: 15, twist: 20, lsh: 40, lel: 70, rsh: 172, rel: 5, ball: "rh" },
        { t: 0.7, x: 0.15, jump: 0.35, lean: 25, rsh: 55, rel: 20, ball: [4.2, 0.35, 0.1] },
        { t: 1, x: 0.2, jump: 0, lean: 18, lhp: 45, lkn: 55, rhp: 45, rkn: 55, lsh: 20, rsh: 20, twist: 0, ball: [5.0, 0.11, 0.1] }
      ]
    },
    athletics_start: {
      sport: "athletics",
      angles: ["torso", "knee"],
      subtitles: [
        "Pha 1: Vào chỗ rồi Sẵn sàng — nâng hông cao hơn vai, gối trước khoảng 90°, gối sau khoảng 120°, giữ cơ thể tĩnh.",
        "Pha 2: Chạy! Đạp bùng nổ cả hai bàn đạp, lao thân góc 45° và đánh tay đối nghịch cực đại.",
        "Pha 3: Duy trì độ nghiêng thân trong 6 bước chạy lao rồi nâng dần trục thân sang tư thế chạy tốc độ."
      ],
      frames: [
        { t: 0, lean: 88, lsh: 88, rsh: 88, lel: 0, rel: 0, lab: 5, rab: 5, lhp: 60, lkn: 110, rhp: 10, rkn: 125 },
        { t: 0.22, lean: 100, lsh: 100, rsh: 100, lhp: 45, lkn: 90, rhp: 20, rkn: 105 },
        { t: 0.33, lean: 100, lsh: 100, rsh: 100, lhp: 45, lkn: 90, rhp: 20, rkn: 105 },
        { t: 0.45, x: 0.55, lean: 45, lhp: -8, lkn: 6, rhp: 85, rkn: 95, lsh: 95, lel: 85, rsh: -45, rel: 30 },
        { t: 0.6, x: 1.3, lean: 42, lhp: 85, lkn: 95, rhp: -10, rkn: 10, lsh: -45, lel: 30, rsh: 95, rel: 85 },
        { t: 0.8, x: 2.2, lean: 30, lhp: -10, lkn: 15, rhp: 80, rkn: 90, lsh: 85, lel: 85, rsh: -40, rel: 35 },
        { t: 1, x: 3.1, lean: 20, lhp: 75, lkn: 90, rhp: -10, rkn: 15, lsh: -40, lel: 35, rsh: 85, rel: 85 }
      ]
    },
    athletics_sprint: {
      sport: "athletics",
      angles: ["hip", "elbow"],
      subtitles: [
        "Pha 1: Đạp sau duỗi thẳng khoảng 175°, giữ hông cao, thân hơi ngả 5° và thả lỏng vai cổ.",
        "Pha 2: Kéo đùi chân lăng nâng cao gần song song mặt sân, khuỷu tay đánh gọn 90° theo trục chạy.",
        "Pha 3: Miết nhanh nửa bàn chân trước ngay dưới hông, giữ tần số bước cao lao qua vạch đích."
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
    shuttlecock_juggle: {
      sport: "shuttlecock",
      angles: ["knee", "hip"],
      subtitles: [
        "Pha 1: Đứng vững trên chân trụ hơi chùng 15°, thả cầu rơi thẳng đứng cách thân khoảng 30cm.",
        "Pha 2: Co gối nâng đùi, duỗi phẳng mu bàn chân tiếp xúc vuông góc đế cầu để cầu bật thẳng lên.",
        "Pha 3: Hạ chân tâng xuống sàn giữ trụ cân bằng, bước nhỏ theo điểm rơi để duy trì chuỗi tâng."
      ],
      frames: [
        { t: 0, lsh: 50, lel: 45, ball: "lh" },
        { t: 0.22, lsh: 30, lel: 20, lab: 30, rab: 30, ball: [0.42, 0.9, 0.18] },
        { t: 0.36, rhp: 60, rkn: 75, rhab: 25, ball: "rf" },
        { t: 0.52, rhp: 15, rkn: 15, rhab: 5, ball: [0.42, 1.75, 0.2] },
        { t: 0.68, rhp: 60, rkn: 75, rhab: 25, ball: "rf" },
        { t: 0.84, rhp: 10, rkn: 10, rhab: 3, ball: [0.42, 1.7, 0.2] },
        { t: 1, rhp: 0, lsh: 45, lel: 45, lab: 10, rab: 10, ball: "lh" }
      ]
    },
    shuttlecock_kick: {
      sport: "shuttlecock",
      angles: ["hip", "torso"],
      subtitles: [
        "Pha 1: Chân trụ đặt vững phía trước, chân đá mở ra sau tích lực, mắt định vị đỉnh lưới 1.60m.",
        "Pha 2: Vung mạnh mu chính diện duỗi khoảng 165°, khóa cổ chân đánh căng đế cầu bay vút qua lưới.",
        "Pha 3: Hạ chân đá tiến vào sân theo quán tính và thu trọng tâm thấp sẵn sàng phòng thủ."
      ],
      frames: [
        { t: 0, lean: -2, lhp: 15, lkn: 15, rhp: -25, rkn: 35, lab: 25, rab: 25, ball: [0.7, 2.6, 0.2] },
        { t: 0.33, lean: -6, rhp: -45, rkn: 70, lab: 45, rab: 35, lsh: 30, ball: [0.62, 1.4, 0.2] },
        { t: 0.5, lean: -22, rhp: 100, rkn: 6, lsh: 60, rsh: -20, ball: "rf" },
        { t: 0.68, lean: -12, rhp: 75, rkn: 10, ball: [2.4, 2.1, 0.2], arc: 0.35 },
        { t: 1, lean: 0, rhp: 5, rkn: 10, lhp: 5, lkn: 10, lsh: 15, rsh: 10, lab: 12, rab: 12, ball: [4.6, 0.06, 0.15], arc: 0.6 }
      ]
    },
    aerobics_vstep: {
      sport: "aerobics",
      angles: ["elbow", "knee"],
      subtitles: [
        "Nhịp 1–2: Bước chân phải rồi chân trái chếch ra trước tạo hình chữ V, đồng thời vươn hai tay chữ V rực rỡ.",
        "Nhịp 3–4: Thu từng chân về tâm, kéo gọn hai khuỷu tay 90° ngang hông đúng phách nhạc 4/4.",
        "Lặp tổ hợp: Giữ trục cột sống thẳng, tiếp đất êm từ mũi chân xuống gót và hít 2 nhịp – thở 2 nhịp."
      ],
      frames: [
        kf(0, VSTEP_N),
        kf(0.14, null, { rhp: 18, rhab: 22, rkn: 6, rsh: 155, rel: 5, rab: 40 }),
        kf(0.28, null, { lhp: 18, lhab: 22, lsh: 155, lel: 5, lab: 40 }),
        kf(0.42, null, { rhp: 0, rhab: 3, rsh: 0, rel: 95, rab: 12 }),
        kf(0.56, null, { lhp: 0, lhab: 3, lsh: 0, lel: 95, lab: 12 }),
        kf(0.7, null, { rhp: 18, rhab: 22, rsh: 155, rel: 5, rab: 40 }),
        kf(0.84, null, { lhp: 18, lhab: 22, lsh: 155, lel: 5, lab: 40 }),
        kf(1, VSTEP_N)
      ]
    },
    aerobics_jump: {
      sport: "aerobics",
      angles: ["elbow", "knee"],
      subtitles: [
        "Chuẩn bị: Khép hai chân, gối đàn hồi nhẹ, siết cơ lõi giữ thẳng cột sống trước nhịp bật.",
        "Bật tách: Bật nhẹ tách chân rộng hơn vai, vươn hai tay vòng cung trên đầu và hít vào đều.",
        "Bật khép: Khép chân thu tay sát thân, tiếp đất êm bằng nửa bàn chân trước để bảo vệ khớp gối."
      ],
      frames: [
        kf(0, JACK_N),
        kf(0.12, JACK_AIR),
        kf(0.25, JACK_WIDE),
        kf(0.37, JACK_MID),
        kf(0.5, JACK_N, { lkn: 20, rkn: 20 }),
        kf(0.62, JACK_AIR),
        kf(0.75, JACK_WIDE),
        kf(0.87, JACK_MID),
        kf(1, JACK_N)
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
    a.root.position.set(p.x, 0, 0);
    a.torso.rotation.set(0, p.twist * DEG, -p.lean * DEG);
    a.L.sh.rotation.set(p.lab * DEG, 0, p.lsh * DEG);
    a.R.sh.rotation.set(-p.rab * DEG, 0, p.rsh * DEG);
    a.L.el.rotation.set(0, 0, p.lel * DEG);
    a.R.el.rotation.set(0, 0, p.rel * DEG);
    a.R.wr.rotation.set(0, 0, p.wr * DEG);
    a.LL.hp.rotation.set(p.lhab * DEG, 0, p.lhp * DEG);
    a.RL.hp.rotation.set(-p.rhab * DEG, 0, p.rhp * DEG);
    a.LL.kn.rotation.set(0, 0, -p.lkn * DEG);
    a.RL.kn.rotation.set(0, 0, -p.rkn * DEG);
    a.LL.an.rotation.set(0, 0, -(p.lhp - p.lkn) * 0.65 * DEG);
    a.RL.an.rotation.set(0, 0, -(p.rhp - p.rkn) * 0.65 * DEG);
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
      self.playing = !self.playing;
      self.playBtn.textContent = self.playing ? "Tạm dừng" : "Phát tiếp";
      self.playBtn.classList.toggle("active", self.playing);
    });

    this.container.querySelector(".mp-replay-btn").addEventListener("click", function () {
      self.progress = 0;
      self.trail = [];
      self.playing = true;
      self.playBtn.textContent = "Tạm dừng";
      self.playBtn.classList.add("active");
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
    });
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
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch (e) {
      this.renderer = null;
      this.showFallback("Trình duyệt chưa hỗ trợ WebGL", "Hãy bật tăng tốc phần cứng hoặc dùng trình duyệt Chrome, Edge, Firefox bản mới để xem mô phỏng 3D.");
      return;
    }

    const self = this;
    const r = this.renderer;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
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
    this.sun.shadow.mapSize.set(1024, 1024);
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
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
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
    this.progress = 0;
    this.trail = [];
    this.limbTrail = [];
    this.impactFired = false;
    this.lastPhase = -1;
  };

  MotionPlayer.prototype.seekPhase = function (idx) {
    const starts = [0.02, 0.36, 0.7];
    this.progress = starts[clamp(idx, 0, 2)];
    this.trail = [];
    this.limbTrail = [];
    this.impactFired = idx > 1;
  };

  MotionPlayer.prototype.onPhaseChange = function (fn) {
    if (typeof fn === "function") this.phaseListeners.push(fn);
  };

  MotionPlayer.prototype.setCamera = function (name) {
    const preset = CAMS[name] || CAMS.side;
    this.viewGoal = Object.assign({}, preset);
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
      return out.add(T.c).multiplyScalar(0.5).add(T.c.set(0.05, 0.11, 0));
    }
    if (spec === "rf") return a.RL.top.getWorldPosition(out).add(T.c.set(0.05, 0.08, 0));
    if (spec === "rk") return a.racketHead.getWorldPosition(out);
    return out.set(0, -5, 0);
  };

  MotionPlayer.prototype.updateHud = function (t, phase) {
    const sec = t * DURATION;
    this.phaseBadge.textContent = phase.name;
    this.timeBadge.textContent = "00:0" + sec.toFixed(1) + " / 00:06.0 • " + this.speed + "x";
    this.subTag.textContent = "PHA " + (phase.idx + 1);
    this.subText.textContent = phase.subtitle;
    this.playhead.style.left = (t * 100).toFixed(2) + "%";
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
      if (!this.ballObj || !this.ballObj.visible || idx < 0) {
        gh.visible = false;
        continue;
      }
      gh.position.copy(this.trail[idx]);
      gh.visible = gh.position.distanceTo(this.ballObj.position) > 0.06;
    }

    const activeNode = this.sportId === "badminton"
      ? a.racketHead
      : (this.sportId === "football" || this.sportId === "shuttlecock" || this.sportId === "athletics" ? a.RL.top : a.R.hand);
    const lv = this.limbTrail.length >= 22 ? this.limbTrail.shift() : new THREE.Vector3();
    activeNode.getWorldPosition(lv);
    this.limbTrail.push(lv);
    if (this.ballRibbon) this.updateRibbon(this.ballRibbon, this.ballObj && this.ballObj.visible ? this.trail : []);
    if (this.limbRibbon) this.updateRibbon(this.limbRibbon, t > 0.22 && t < 0.78 ? this.limbTrail : []);

    if (t < 0.44) this.impactFired = false;
    if (!this.impactFired && t >= 0.48 && t <= 0.56) {
      this.impactFired = true;
      const hitPos = (this.ballObj && this.ballObj.visible) ? this.ballObj.position : lv;
      this.triggerShockwave(hitPos);
    }
    this.stepShockwave(this.lastDt || 0.016);

    this.rings.forEach(function (ring, i) {
      const s = 1 + Math.sin(now * 0.006 + i * 1.4) * 0.08;
      ring.scale.set(s, s, s);
    });

    this.focusX = smp.pose.x + 0.7;
    this.spot.target.position.set(smp.pose.x, 0.8, 0);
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
      if (self.lastTs == null) self.lastTs = ts;
      const dt = Math.min(0.08, (ts - self.lastTs) / 1000);
      self.lastTs = ts;
      self.lastDt = dt;
      if (self.playing) {
        self.progress += (dt * self.speed) / DURATION;
        if (self.progress >= 1) {
          self.progress = 0;
          self.trail = [];
          self.limbTrail = [];
          self.impactFired = false;
        }
      }
      self.renderFrame(ts);
      self.rafId = window.requestAnimationFrame(step);
    };
    this.rafId = window.requestAnimationFrame(step);
  };

  MotionPlayer.prototype.destroy = function () {
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
  };

  MotionPlayer.MOTION_KEYS = Object.keys(MOTIONS);
  window.MotionPlayer = MotionPlayer;
})();
