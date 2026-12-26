(function () {
  "use strict";

  const MP_CDN_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/pose/";

  const SKELETON_PAIRS = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24],
    [23, 25], [25, 27], [24, 26], [26, 28],
    [27, 31], [28, 32]
  ];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function dist2d(a, b) {
    if (!a || !b) return 0;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function calcAngle(a, b, c) {
    if (!a || !b || !c) return 0;
    const v1x = a.x - b.x;
    const v1y = a.y - b.y;
    const v2x = c.x - b.x;
    const v2y = c.y - b.y;
    const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
    if (mag < 0.00001) return 0;
    const cos = clamp((v1x * v2x + v1y * v2y) / mag, -1, 1);
    return Math.round((Math.acos(cos) * 180) / Math.PI);
  }

  function rangeScore(val, minV, maxV, tol) {
    if (val >= minV && val <= maxV) return 1;
    const diff = val < minV ? (minV - val) : (val - maxV);
    return clamp(1 - diff / Math.max(1, tol), 0, 1);
  }

  function isVisible(lm, idx, minVis) {
    const p = lm && lm[idx];
    if (!p) return false;
    const vis = p.visibility == null ? 1 : p.visibility;
    return vis >= (minVis || 0.5) && p.x > 0.01 && p.x < 0.99 && p.y > 0.01 && p.y < 0.99;
  }

  function checkBodyFraming(lm, requireLegs) {
    if (!Array.isArray(lm) || lm.length < 29) {
      return { ok: false, code: "no_person", reason: "Chưa phát hiện người trong khung hình — hãy đứng vào giữa gương Camera." };
    }
    const hasShoulders = isVisible(lm, 11, 0.55) && isVisible(lm, 12, 0.55);
    const hasElbows = isVisible(lm, 13, 0.48) && isVisible(lm, 14, 0.48);
    const hasWrists = isVisible(lm, 15, 0.42) && isVisible(lm, 16, 0.42);
    const hasHips = isVisible(lm, 23, 0.42) && isVisible(lm, 24, 0.42);
    const hasKnees = isVisible(lm, 25, 0.38) && isVisible(lm, 26, 0.38);

    if (!hasShoulders) {
      return { ok: false, code: "face_only", reason: "Chỉ thấy mặt/đầu — lùi xa camera 1.5–2.5m để thấy rõ cả hai vai và thân người! AI từ chối chấm." };
    }
    const shWidth = dist2d(lm[11], lm[12]);
    if (shWidth > 0.68) {
      return { ok: false, code: "too_close", reason: "Đứng quá sát camera — hãy lùi xa ít nhất 1.5m để AI đo đúng góc khớp!" };
    }
    if (!hasElbows || !hasWrists) {
      return { ok: false, code: "missing_arms", reason: "Chưa thấy đủ 2 khuỷu tay và 2 cổ tay trong khung hình — lùi xa hơn để AI không chấm nhầm." };
    }
    if (!hasHips) {
      return { ok: false, code: "face_and_arms_only", reason: "Chưa thấy phần hông và thân trên — hạ nhẹ góc camera hoặc lùi ra xa 1.5–2m!" };
    }
    if (requireLegs && !hasKnees) {
      return { ok: false, code: "missing_legs", reason: "Bài này cần kiểm tra chân/gối — lùi xa 2–2.5m để camera thấy rõ Hông và 2 Đầu gối!" };
    }
    return {
      ok: true,
      code: hasKnees ? "full_body" : "upper_body",
      hasKnees: hasKnees,
      hasAnkles: isVisible(lm, 27, 0.35) && isVisible(lm, 28, 0.35),
      reason: hasKnees ? "Đủ toàn thân (33 điểm khớp)" : "Đủ thân trên & hông"
    };
  }

  function extractPoseMetrics(lm, prevMetrics) {
    const shL = lm[11];
    const shR = lm[12];
    const elL = lm[13];
    const elR = lm[14];
    const wrL = lm[15];
    const wrR = lm[16];
    const hipL = lm[23];
    const hipR = lm[24];
    const knL = lm[25];
    const knR = lm[26];
    const anL = lm[27];
    const anR = lm[28];
    const nose = lm[0];

    const shW = Math.max(0.06, dist2d(shL, shR));
    const midSh = { x: (shL.x + shR.x) / 2, y: (shL.y + shR.y) / 2 };
    const midHip = { x: (hipL.x + hipR.x) / 2, y: (hipL.y + hipR.y) / 2 };
    const torsoH = Math.max(0.08, dist2d(midSh, midHip));

    const lElbow = calcAngle(shL, elL, wrL);
    const rElbow = calcAngle(shR, elR, wrR);
    const lShoulder = calcAngle(hipL, shL, elL);
    const rShoulder = calcAngle(hipR, shR, elR);

    const hasLegs = isVisible(lm, 25, 0.35) && isVisible(lm, 26, 0.35);
    const hasAnkles = isVisible(lm, 27, 0.30) && isVisible(lm, 28, 0.30);
    const lKneeRaw = (hasLegs && hasAnkles) ? calcAngle(hipL, knL, anL) : 168;
    const rKneeRaw = (hasLegs && hasAnkles) ? calcAngle(hipR, knR, anR) : 168;
    const lKneeFlex = clamp(180 - lKneeRaw, 0, 145);
    const rKneeFlex = clamp(180 - rKneeRaw, 0, 145);
    const avgKneeFlex = Math.round((lKneeFlex + rKneeFlex) / 2);

    const dxTorso = midSh.x - midHip.x;
    const dyTorso = midHip.y - midSh.y;
    const torsoLean = Math.round((Math.atan2(Math.abs(dxTorso), Math.max(0.01, dyTorso)) * 180) / Math.PI);

    const wristDistRatio = dist2d(wrL, wrR) / shW;
    const stanceRatio = hasAnkles ? (dist2d(anL, anR) / shW) : (hasLegs ? dist2d(knL, knR) / shW : 0.9);
    const maxShoulder = Math.max(lShoulder, rShoulder);
    const minShoulder = Math.min(lShoulder, rShoulder);
    const domElbow = rShoulder >= lShoulder ? rElbow : lElbow;
    const offElbow = rShoulder >= lShoulder ? lElbow : rElbow;
    const domWristY = rShoulder >= lShoulder ? wrR.y : wrL.y;

    const lWristAboveHead = wrL.y < nose.y - 0.03;
    const rWristAboveHead = wrR.y < nose.y - 0.03;
    const bothHandsHigh = lWristAboveHead && rWristAboveHead;
    const anyHandHigh = lWristAboveHead || rWristAboveHead;
    const handsNearForehead = Math.abs((wrL.y + wrR.y) / 2 - nose.y) < torsoH * 0.42;
    const handsBelowShoulder = wrL.y > midSh.y + torsoH * 0.08 && wrR.y > midSh.y + torsoH * 0.08;

    const lKneeLift = hasLegs ? clamp((midHip.y - knL.y) / torsoH + 0.55, 0, 1.3) : 0;
    const rKneeLift = hasLegs ? clamp((midHip.y - knR.y) / torsoH + 0.55, 0, 1.3) : 0;
    const maxKneeLift = Math.max(lKneeLift, rKneeLift);
    const maxKneeFlex = Math.max(lKneeFlex, rKneeFlex);

    let motionDelta = 0;
    if (prevMetrics) {
      motionDelta = Math.abs(lShoulder - prevMetrics.lShoulder) +
        Math.abs(rShoulder - prevMetrics.rShoulder) +
        Math.abs(lElbow - prevMetrics.lElbow) +
        Math.abs(rElbow - prevMetrics.rElbow) +
        Math.abs(avgKneeFlex - prevMetrics.avgKneeFlex) * 1.4 +
        Math.abs(stanceRatio - prevMetrics.stanceRatio) * 60 +
        Math.abs(maxKneeLift - prevMetrics.maxKneeLift) * 70;
    }

    return {
      shW: shW,
      torsoH: torsoH,
      lElbow: lElbow,
      rElbow: rElbow,
      domElbow: domElbow,
      offElbow: offElbow,
      lShoulder: lShoulder,
      rShoulder: rShoulder,
      maxShoulder: maxShoulder,
      minShoulder: minShoulder,
      lKneeFlex: lKneeFlex,
      rKneeFlex: rKneeFlex,
      avgKneeFlex: avgKneeFlex,
      maxKneeFlex: maxKneeFlex,
      torsoLean: torsoLean,
      wristDistRatio: Math.round(wristDistRatio * 100) / 100,
      stanceRatio: Math.round(stanceRatio * 100) / 100,
      bothHandsHigh: bothHandsHigh,
      anyHandHigh: anyHandHigh,
      handsNearForehead: handsNearForehead,
      handsBelowShoulder: handsBelowShoulder,
      domWristY: domWristY,
      midShY: midSh.y,
      midHipY: midHip.y,
      noseY: nose.y,
      maxKneeLift: Math.round(maxKneeLift * 100) / 100,
      hasLegs: hasLegs,
      hasAnkles: hasAnkles,
      motionDelta: Math.round(motionDelta)
    };
  }

  function evalChecks(checks, penaltyCap, penaltyReason) {
    let wSum = 0;
    let scoreSum = 0;
    let worst = null;
    checks.forEach(function (c) {
      const w = c.w || 1;
      wSum += w;
      scoreSum += clamp(c.s, 0, 1) * w;
      if (!worst || c.s < worst.s) worst = c;
    });
    let pct = wSum > 0 ? Math.round((scoreSum / wSum) * 100) : 0;
    let cue = "";
    if (penaltyCap != null && pct > penaltyCap) {
      pct = penaltyCap;
      cue = penaltyReason;
    } else if (worst && worst.s < 0.72) {
      cue = worst.cue;
    }
    return { pct: pct, cue: cue, passed: pct >= 75 };
  }

  function buildProfile(lesson, sportId) {
    const mk = (lesson && lesson.motionKey) ? lesson.motionKey : (sportId || "badminton");

    if (mk === "badminton_smash" || mk === "badminton_clear" || mk === "volleyball_spike" || mk === "volleyball_serve_over") {
      return {
        requireLegs: false,
        name: "Đánh trên cao / Đập",
        phases: [
          function (m) {
            const penalty = (m.domElbow > 152 && m.maxShoulder > 130) ? 38 : null;
            const res = evalChecks([
              { s: rangeScore(m.maxShoulder, 78, 150, 42), w: 2, cue: "Nâng khuỷu tay đánh cao ngang/trên vai để tích lực!" },
              { s: rangeScore(m.domElbow, 42, 118, 40), w: 2.2, cue: "Co khuỷu tay đánh (~65–110°) tạo thế cánh cung, không duỗi cứng!" },
              { s: rangeScore(m.minShoulder, 65, 160, 48), w: 1.5, cue: "Giơ tay không thuận lên chỉ hướng cầu/bóng để mở vai!" },
              { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 12, 65, 25) : 0.85, w: 1, cue: "Chùng nhẹ hai gối tạo lực bật!" }
            ], penalty, "Sai Pha 1! Đang duỗi thẳng tay — phải CO khuỷu tay tích lực và giơ tay kia chỉ hướng!");
            return Object.assign(res, { measuredAngle: "Vai " + m.maxShoulder + "° • Khuỷu " + m.domElbow + "°" });
          },
          function (m, snap) {
            const swung = !snap || Math.abs(m.domElbow - snap.domElbow) >= 18 || Math.abs(m.maxShoulder - snap.maxShoulder) >= 14;
            const res = evalChecks([
              { s: rangeScore(m.maxShoulder, 132, 180, 38), w: 2.2, cue: "Vươn vai tay đánh cao hết cỡ trên đầu (≥ 135°)!" },
              { s: rangeScore(m.domElbow, 145, 180, 32), w: 2.4, cue: "Duỗi bung thẳng khuỷu tay đánh (~165–175°) tại điểm tiếp xúc!" },
              { s: swung ? 1 : 0.2, w: 1.8, cue: "Phải bung mở khuỷu tay thật từ tư thế co ở Pha 1 (đứng im sẽ không qua Pha 2)!" }
            ]);
            return Object.assign(res, { measuredAngle: "Vươn " + m.maxShoulder + "° • Khuỷu " + m.domElbow + "°" });
          },
          function (m, snap) {
            const dropped = !snap || (snap.maxShoulder - m.maxShoulder) >= 24;
            const res = evalChecks([
              { s: rangeScore(m.maxShoulder, 15, 85, 36), w: 2, cue: "Quét hạ tay đánh theo đà xuống dưới ngang vai!" },
              { s: dropped ? 1 : 0.2, w: 2, cue: "Hãy thu tay xuống từ điểm đánh trên cao để hoàn tất pha hồi vị!" },
              { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 14, 58, 22) : 0.85, w: 1, cue: "Hạ gối đàn hồi thu hồi trọng tâm!" }
            ]);
            return Object.assign(res, { measuredAngle: "Hạ vai " + m.maxShoulder + "° • Gối " + m.avgKneeFlex + "°" });
          }
        ]
      };
    }

    if (mk === "volleyball_bump" || mk === "volleyball_bump_move" || mk === "volleyball_combo") {
      return {
        requireLegs: true,
        name: "Đệm bóng thấp tay",
        phases: [
          function (m) {
            const penalty = m.anyHandHigh ? 25 : (m.wristDistRatio > 0.72 ? 38 : null);
            const pReason = m.anyHandHigh
              ? "Sai động tác! Đệm bóng thấp tay tuyệt đối KHÔNG giơ tay quá đầu!"
              : "Sai động tác! Phải CHỤM SÁT hai cổ tay vào nhau tạo mặt phẳng cẳng tay!";
            const res = evalChecks([
              { s: rangeScore(m.wristDistRatio, 0, 0.45, 0.32), w: 2.6, cue: "Chồng hai bàn tay sát nhau (khoảng cách cổ tay đang quá rộng)!" },
              { s: rangeScore(m.lElbow, 148, 180, 32), w: 2, cue: "Khóa thẳng khuỷu tay trái (~170–180°)!" },
              { s: rangeScore(m.rElbow, 148, 180, 32), w: 2, cue: "Khóa thẳng khuỷu tay phải (~170–180°)!" },
              { s: rangeScore(m.avgKneeFlex, 26, 90, 26), w: 2.2, cue: "Hạ gối sâu hơn (gối hiện chỉ gập " + m.avgKneeFlex + "° — cần ≥ 28°)!" },
              { s: m.handsBelowShoulder ? 1 : 0, w: 1.5, cue: "Giữ hai tay thấp trước thân dưới tầm vai!" }
            ], penalty, pReason);
            return Object.assign(res, { measuredAngle: "Khuỷu " + Math.round((m.lElbow + m.rElbow) / 2) + "° • Gối " + m.avgKneeFlex + "°" });
          },
          function (m, snap) {
            const extendedKnees = !snap || (snap.avgKneeFlex - m.avgKneeFlex) >= 10 || (m.maxShoulder - snap.maxShoulder) >= 12;
            const penalty = m.bothHandsHigh ? 30 : null;
            const res = evalChecks([
              { s: rangeScore(m.wristDistRatio, 0, 0.50, 0.32), w: 2, cue: "Vẫn phải giữ hai tay chụm sát khi đẩy bóng lên!" },
              { s: rangeScore(Math.min(m.lElbow, m.rElbow), 145, 180, 35), w: 2, cue: "Không gập khuỷu tay khi đệm bóng!" },
              { s: rangeScore(m.maxShoulder, 45, 108, 30), w: 1.8, cue: "Đẩy tay lên vừa tầm vai (không vung quá đầu)!" },
              { s: extendedKnees ? 1 : 0.25, w: 2.2, cue: "Phát lực bằng cách DUỖI GỐI đứng bật nhẹ lên so với Pha 1!" }
            ], penalty, "Lỗi vung tay quá cao qua đầu! Chỉ nâng tay ngang tầm vai và phát lực từ duỗi gối!");
            return Object.assign(res, { measuredAngle: "Vai " + m.maxShoulder + "° • Duỗi gối " + m.avgKneeFlex + "°" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.wristDistRatio, 0.48, 1.8, 0.35), w: 1.8, cue: "Tách nhẹ hai tay về tư thế phòng thủ linh hoạt!" },
              { s: rangeScore(m.avgKneeFlex, 15, 60, 22), w: 1.5, cue: "Giữ gối chùng đàn hồi đón pha bóng tiếp!" },
              { s: m.handsBelowShoulder ? 1 : 0.3, w: 1.2, cue: "Hạ tay trước thân sẵn sàng!" }
            ]);
            return Object.assign(res, { measuredAngle: "Hồi vị • Gối " + m.avgKneeFlex + "°" });
          }
        ]
      };
    }

    if (mk === "volleyball_set" || mk === "volleyball_set_move" || mk === "volleyball_block") {
      const isBlock = mk === "volleyball_block";
      return {
        requireLegs: false,
        name: isBlock ? "Chắn bóng sát lưới" : "Chuyền cao tay",
        phases: [
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.lElbow, 55, 128, 36), w: 2, cue: "Gập khuỷu tay trái đưa hai tay lên trước mặt/trán!" },
              { s: rangeScore(m.rElbow, 55, 128, 36), w: 2, cue: "Gập khuỷu tay phải đưa hai tay lên cân đối!" },
              { s: rangeScore(m.wristDistRatio, 0.12, 0.95, 0.40), w: 1.8, cue: "Đặt hai bàn tay gần nhau tạo hình phễu (không dang quá rộng)!" },
              { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 18, 75, 22) : 0.85, w: 1.5, cue: "Hạ gối tích lực bật!" }
            ]);
            return Object.assign(res, { measuredAngle: "Khuỷu " + Math.round((m.lElbow + m.rElbow) / 2) + "° • Gối " + m.avgKneeFlex + "°" });
          },
          function (m, snap) {
            const pushed = !snap || ((m.lElbow + m.rElbow) - (snap.lElbow + snap.rElbow)) >= 25;
            const res = evalChecks([
              { s: rangeScore(m.lShoulder, 130, 180, 36), w: 2, cue: "Đẩy vươn thẳng tay trái cao quá đầu!" },
              { s: rangeScore(m.rShoulder, 130, 180, 36), w: 2, cue: "Đẩy vươn thẳng tay phải cao quá đầu!" },
              { s: rangeScore(Math.min(m.lElbow, m.rElbow), 142, 180, 34), w: 2.2, cue: "Duỗi thẳng cả hai khuỷu tay khi đẩy bóng / chắn lưới!" },
              { s: pushed ? 1 : 0.25, w: 1.8, cue: "Phải bung duỗi cả hai tay từ tư thế gập ở Pha 1!" }
            ]);
            return Object.assign(res, { measuredAngle: "Vươn 2 tay " + Math.round((m.lShoulder + m.rShoulder) / 2) + "°" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.maxShoulder, 15, 95, 36), w: 2, cue: "Thu hai tay về ngang ngực tránh chạm lưới!" },
              { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 14, 58, 22) : 0.85, w: 1.5, cue: "Tiếp đất êm bằng hai gối chùng!" }
            ]);
            return Object.assign(res, { measuredAngle: "Thu tay " + m.maxShoulder + "°" });
          }
        ]
      };
    }

    if (mk === "basketball_shoot" || mk === "basketball_layup" || mk === "basketball_combo_3x3") {
      return {
        requireLegs: false,
        name: "Ném rổ B.E.E.F",
        phases: [
          function (m) {
            const penalty = m.domElbow > 152 ? 35 : null;
            const res = evalChecks([
              { s: rangeScore(m.domElbow, 65, 118, 35), w: 2.5, cue: "Dựng góc khuỷu tay ném hình chữ L (~90°), hiện đang " + m.domElbow + "°!" },
              { s: rangeScore(m.maxShoulder, 60, 128, 35), w: 2, cue: "Nâng tay ném ngang vai/trán sẵn sàng!" },
              { s: rangeScore(m.wristDistRatio, 0.15, 0.95, 0.40), w: 1.5, cue: "Đưa tay kia lên đỡ bên cạnh bóng!" },
              { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 18, 72, 22) : 0.85, w: 1.6, cue: "Chùng gối lấy đà bật ném!" }
            ], penalty, "Sai Pha 1 B.E.E.F! Phải gập khuỷu tay thành chữ L (~90°), không duỗi thẳng tay!");
            return Object.assign(res, { measuredAngle: "Khuỷu ném " + m.domElbow + "° • Gối " + m.avgKneeFlex + "°" });
          },
          function (m, snap) {
            const extended = !snap || (m.domElbow - snap.domElbow) >= 22;
            const res = evalChecks([
              { s: rangeScore(m.maxShoulder, 132, 180, 35), w: 2.2, cue: "Vươn cao vai tay ném lên hướng rổ (≥ 135°)!" },
              { s: rangeScore(m.domElbow, 148, 180, 32), w: 2.4, cue: "Duỗi thẳng khuỷu tay ném khi thả bóng (≥ 150°)!" },
              { s: extended ? 1 : 0.2, w: 2, cue: "Hãy duỗi bung khuỷu tay ném lên cao từ góc 90° ở Pha 1!" }
            ]);
            return Object.assign(res, { measuredAngle: "Ném vai " + m.maxShoulder + "° • Khuỷu " + m.domElbow + "°" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.maxShoulder, 18, 105, 40), w: 1.8, cue: "Thu tay xuống giữ thăng bằng sau khi vẩy cổ tay!" },
              { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 12, 55, 22) : 0.85, w: 1.5, cue: "Tiếp đất êm bằng hai chân!" }
            ]);
            return Object.assign(res, { measuredAngle: "Tiếp đất • Vai " + m.maxShoulder + "°" });
          }
        ]
      };
    }

    if (sportId === "basketball") {
      return {
        requireLegs: true,
        name: "Bóng rổ cơ bản (Thủ / Dẫn / Chuyền)",
        phases: [
          function (m) {
            const penalty = m.anyHandHigh ? 30 : null;
            const res = evalChecks([
              { s: rangeScore(m.avgKneeFlex, 24, 85, 24), w: 2.4, cue: "Hạ thấp hông và chùng gối sâu hơn (hiện " + m.avgKneeFlex + "° — cần ≥ 25°)!" },
              { s: rangeScore(m.stanceRatio, 1.1, 2.3, 0.45), w: 2, cue: "Mở hai chân rộng hơn vai để giữ trụ vững!" },
              { s: rangeScore(m.maxShoulder, 28, 105, 35), w: 1.8, cue: "Đặt hai tay kiểm soát ngang ngực/hông, không giơ cao quá đầu!" }
            ], penalty, "Sai tư thế! Dẫn bóng / phòng thủ phải hạ thấp hông & tay ngang ngực/hông, không giơ tay quá đầu!");
            return Object.assign(res, { measuredAngle: "Gối " + m.avgKneeFlex + "° • Chân " + m.stanceRatio + "×" });
          },
          function (m, snap) {
            const moved = !snap || m.motionDelta >= 22 || Math.abs(m.rElbow - snap.rElbow) >= 18 || Math.abs(m.lElbow - snap.lElbow) >= 18;
            const res = evalChecks([
              { s: rangeScore(m.avgKneeFlex, 18, 82, 26), w: 2, cue: "Giữ trọng tâm thấp ổn định khi dẫn / chuyền bóng!" },
              { s: rangeScore(m.maxShoulder, 30, 115, 35), w: 1.8, cue: "Đẩy tay chuyển động dứt khoát đúng tầm!" },
              { s: moved ? 1 : 0.2, w: 2.2, cue: "Thực hiện rõ động tác nhồi/đẩy chuyền tay (AI chưa thấy tay chuyển động)!" }
            ]);
            return Object.assign(res, { measuredAngle: "Khuỷu " + m.domElbow + "° • Gối " + m.avgKneeFlex + "°" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.avgKneeFlex, 14, 65, 24), w: 1.8, cue: "Hồi vị cân bằng hai chân chùng nhẹ!" },
              { s: m.handsBelowShoulder ? 1 : 0.35, w: 1.6, cue: "Thu tay bảo vệ bóng ngang thân!" }
            ]);
            return Object.assign(res, { measuredAngle: "Cân bằng • Gối " + m.avgKneeFlex + "°" });
          }
        ]
      };
    }

    if (sportId === "football" || sportId === "shuttlecock") {
      const isThigh = mk === "football_trap_thigh" || mk === "shuttlecock_thigh" || mk === "shuttlecock_combo_juggle";
      return {
        requireLegs: true,
        name: isThigh ? "Nâng đùi đón cầu/bóng" : "Kỹ thuật chân (Bóng đá / Đá cầu)",
        phases: [
          function (m) {
            const penalty = m.bothHandsHigh ? 25 : null;
            const res = evalChecks([
              { s: rangeScore(m.avgKneeFlex, 14, 60, 20), w: 2, cue: "Hạ nhẹ gối tạo tư thế chuẩn bị linh hoạt!" },
              { s: rangeScore(m.stanceRatio, 0.85, 2.0, 0.45), w: 1.8, cue: "Mở chân vững ngang vai giữ thăng bằng!" },
              { s: rangeScore(m.maxShoulder, 12, 92, 34), w: 1.5, cue: "Hai tay dang nhẹ ngang thân giữ thăng bằng (không giơ tay quá đầu)!" }
            ], penalty, "Sai kỹ thuật chân! Không giơ hai tay lên quá đầu — tập trung giữ thăng bằng và vận động chân!");
            return Object.assign(res, { measuredAngle: "Gối " + m.avgKneeFlex + "° • Thế chân " + m.stanceRatio + "×" });
          },
          function (m, snap) {
            const legAction = isThigh
              ? rangeScore(m.maxKneeLift, 0.55, 1.3, 0.35)
              : Math.max(rangeScore(m.maxKneeFlex, 38, 125, 32), rangeScore(m.maxKneeLift, 0.48, 1.3, 0.35));
            const movedLeg = !snap || Math.abs(m.maxKneeFlex - snap.maxKneeFlex) >= 16 || Math.abs(m.maxKneeLift - snap.maxKneeLift) >= 0.18;
            const penalty = (m.bothHandsHigh && !movedLeg) ? 20 : null;
            const res = evalChecks([
              { s: legAction, w: 3, cue: isThigh ? "Nâng cao đùi vuông góc rõ rệt để đón điểm rơi!" : "Co gối / vung chân đá hoặc tâng rõ biên độ (chân đang đứng yên)!" },
              { s: movedLeg ? 1 : 0.15, w: 2.5, cue: "Phải có chuyển động chân rõ rệt ở Pha 2 (chỉ vẫy tay sẽ không đạt)!" },
              { s: rangeScore(m.torsoLean, 0, 32, 20), w: 1.2, cue: "Giữ thân trên cân bằng không ngả quá sâu!" }
            ], penalty, "AI phát hiện bạn chỉ giơ tay chứ CHƯA nâng đùi / vung chân!");
            return Object.assign(res, { measuredAngle: "Gối đá " + m.maxKneeFlex + "° • Đùi " + Math.round(m.maxKneeLift * 100) + "%" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.avgKneeFlex, 8, 48, 22), w: 1.8, cue: "Hạ chân tiếp đất chắc chắn và thu về tư thế thăng bằng!" },
              { s: rangeScore(m.torsoLean, 0, 24, 18), w: 1.5, cue: "Ổn định trục lưng sau khi thực hiện!" }
            ]);
            return Object.assign(res, { measuredAngle: "Hồi vị • Gối " + m.avgKneeFlex + "°" });
          }
        ]
      };
    }

    if (sportId === "athletics") {
      return {
        requireLegs: true,
        name: "Điền kinh (Chạy / Nâng đùi / Xuất phát)",
        phases: [
          function (m) {
            const penalty = m.bothHandsHigh ? 25 : null;
            const res = evalChecks([
              { s: rangeScore(m.lElbow, 55, 122, 34), w: 2, cue: "Gập khuỷu tay trái ~90° sát thân (hiện " + m.lElbow + "°)!" },
              { s: rangeScore(m.rElbow, 55, 122, 34), w: 2, cue: "Gập khuỷu tay phải ~90° sát thân (hiện " + m.rElbow + "°)!" },
              { s: rangeScore(m.avgKneeFlex, 16, 85, 24), w: 2, cue: "Khuỵu gối chuẩn bị xuất phát / chạy!" }
            ], penalty, "Sai tư thế chạy! Tay chạy phải gập ~90° đánh dọc thân, không giơ thẳng lên trời!");
            return Object.assign(res, { measuredAngle: "Khuỷu " + Math.round((m.lElbow + m.rElbow) / 2) + "° • Gối " + m.avgKneeFlex + "°" });
          },
          function (m, snap) {
            const kneeUp = rangeScore(m.maxKneeLift, 0.50, 1.3, 0.35);
            const armPump = Math.abs(m.lShoulder - m.rShoulder) >= 16 || !snap || m.motionDelta >= 26;
            const res = evalChecks([
              { s: kneeUp, w: 2.6, cue: "Nâng cao đùi rõ rệt hướng song song mặt đất!" },
              { s: armPump ? 1 : 0.2, w: 2, cue: "Đánh hai tay so le dứt khoát (1 tay trước – 1 tay sau)!" },
              { s: rangeScore((m.lElbow + m.rElbow) / 2, 55, 125, 35), w: 1.6, cue: "Giữ góc gập khuỷu tay khoảng 90° khi đánh tay!" }
            ]);
            return Object.assign(res, { measuredAngle: "Nâng đùi " + Math.round(m.maxKneeLift * 100) + "% • Gối " + m.maxKneeFlex + "°" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.torsoLean, 0, 26, 18), w: 1.6, cue: "Giữ trục thân ổn định về đích / hồi tĩnh!" },
              { s: rangeScore(m.avgKneeFlex, 6, 48, 22), w: 1.6, cue: "Tiếp đất êm bằng nửa trước bàn chân!" }
            ]);
            return Object.assign(res, { measuredAngle: "Thân " + m.torsoLean + "° • Gối " + m.avgKneeFlex + "°" });
          }
        ]
      };
    }

    if (sportId === "aerobics") {
      if (mk === "aerobics_jump" || mk === "aerobics_arms" || mk === "aerobics_routine") {
        return {
          requireLegs: true,
          name: "Aerobic (Tách chụm / Phối hợp tay chân)",
          phases: [
            function (m) {
              const res = evalChecks([
                { s: rangeScore(m.maxShoulder, 0, 52, 34), w: 2, cue: "Pha 1 chuẩn bị: Hạ hai tay dọc thân gọn gàng!" },
                { s: rangeScore(m.stanceRatio, 0.35, 1.25, 0.40), w: 2, cue: "Đứng chụm chân thẳng lưng theo nhịp 4/4!" },
                { s: rangeScore(m.torsoLean, 0, 16, 14), w: 1.4, cue: "Giữ lưng thẳng đứng!" }
              ]);
              return Object.assign(res, { measuredAngle: "Tay hạ " + m.maxShoulder + "° • Chân " + m.stanceRatio + "×" });
            },
            function (m) {
              const onlyHands = m.bothHandsHigh && m.stanceRatio < 1.15;
              const res = evalChecks([
                { s: rangeScore(m.lShoulder, 122, 180, 38), w: 2, cue: "Vung thẳng tay trái lên cao tạo chữ V / quá đầu!" },
                { s: rangeScore(m.rShoulder, 122, 180, 38), w: 2, cue: "Vung thẳng tay phải lên cao đồng đều!" },
                { s: rangeScore(m.stanceRatio, 1.28, 2.6, 0.40), w: 2.6, cue: "Bật TÁCH CHÂN rộng hơn vai (chỉ giơ tay mà không tách chân sẽ không đạt)!" }
              ], onlyHands ? 44 : null, "Chưa đủ! Bạn mới giơ tay chứ CHƯA tách rộng hai chân ngang!");
              return Object.assign(res, { measuredAngle: "Tay " + Math.round((m.lShoulder + m.rShoulder) / 2) + "° • Tách chân " + m.stanceRatio + "×" });
            },
            function (m) {
              const res = evalChecks([
                { s: rangeScore(m.maxShoulder, 0, 58, 34), w: 2, cue: "Thu hai tay về dọc thân đúng nhịp!" },
                { s: rangeScore(m.stanceRatio, 0.35, 1.25, 0.40), w: 2, cue: "Chụm hai chân về vị trí ban đầu!" }
              ]);
              return Object.assign(res, { measuredAngle: "Thu chân " + m.stanceRatio + "× • Tay " + m.maxShoulder + "°" });
            }
          ]
        };
      }
      return {
        requireLegs: true,
        name: "Aerobic (Bước chân / Nâng đùi / Lunge)",
        phases: [
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.torsoLean, 0, 18, 15), w: 2, cue: "Giữ thân trên thẳng đứng, mở vai đẹp!" },
              { s: rangeScore(m.avgKneeFlex, 5, 42, 20), w: 1.8, cue: "Gối đàn hồi nhẹ theo nhịp 4/4!" }
            ]);
            return Object.assign(res, { measuredAngle: "Lưng " + m.torsoLean + "° • Gối " + m.avgKneeFlex + "°" });
          },
          function (m, snap) {
            const legAct = Math.max(rangeScore(m.maxKneeLift, 0.48, 1.3, 0.34), rangeScore(m.maxKneeFlex, 38, 110, 28));
            const moved = !snap || Math.abs(m.maxKneeFlex - snap.maxKneeFlex) >= 15 || Math.abs(m.maxKneeLift - snap.maxKneeLift) >= 0.16;
            const res = evalChecks([
              { s: legAct, w: 2.8, cue: "Nâng gối ngang hông / khuỵu gối Lunge rõ biên độ!" },
              { s: moved ? 1 : 0.2, w: 2.2, cue: "Phải bước/nâng gối rõ ràng theo nhịp (đứng yên sẽ không đạt)!" },
              { s: rangeScore(m.torsoLean, 0, 20, 15), w: 1.5, cue: "Không ngả người ra sau khi đá/nâng gối!" }
            ]);
            return Object.assign(res, { measuredAngle: "Gối " + m.maxKneeFlex + "° • Đùi " + Math.round(m.maxKneeLift * 100) + "%" });
          },
          function (m) {
            const res = evalChecks([
              { s: rangeScore(m.torsoLean, 0, 18, 15), w: 1.8, cue: "Thu chân về tư thế thẳng đẹp đúng phách!" },
              { s: rangeScore(m.avgKneeFlex, 4, 38, 20), w: 1.8, cue: "Hạ chân êm mũi – gót bảo vệ khớp!" }
            ]);
            return Object.assign(res, { measuredAngle: "Hồi nhịp • Lưng " + m.torsoLean + "°" });
          }
        ]
      };
    }

    return {
      requireLegs: false,
      name: "Cầu lông cơ bản (Chuẩn bị / Giao / Bỏ nhỏ / Trái tay)",
      phases: [
        function (m) {
          const penalty = m.anyHandHigh ? 30 : null;
          const res = evalChecks([
            { s: rangeScore(m.domElbow, 68, 132, 36), w: 2.4, cue: "Gập khuỷu tay cầm vợt khoảng 85–120° trước thân (hiện " + m.domElbow + "°)!" },
            { s: rangeScore(m.maxShoulder, 20, 92, 34), w: 2, cue: "Hạ tay ngang ngực/bụng — không giơ thẳng tay lên trời!" },
            { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 16, 65, 22) : 0.85, w: 1.8, cue: "Chùng nhẹ hai gối hạ trọng tâm chờ cầu!" }
          ], penalty, "Sai tư thế chuẩn bị! Không giơ tay quá đầu — hạ khuỷu tay gập ~105° trước ngực và chùng gối!");
          return Object.assign(res, { measuredAngle: "Khuỷu " + m.domElbow + "° • Vai " + m.maxShoulder + "°" });
        },
        function (m, snap) {
          const moved = !snap || Math.abs(m.domElbow - snap.domElbow) >= 16 || Math.abs(m.maxShoulder - snap.maxShoulder) >= 16 || m.motionDelta >= 22;
          const penalty = m.bothHandsHigh ? 32 : null;
          const res = evalChecks([
            { s: rangeScore(m.maxShoulder, 35, 128, 36), w: 2, cue: "Đưa cẳng tay vung chạm cầu đúng tầm trước thân!" },
            { s: rangeScore(m.domElbow, 85, 175, 36), w: 1.8, cue: "Mở nhẹ khuỷu và cẳng tay phát lực gọn!" },
            { s: moved ? 1 : 0.18, w: 2.6, cue: "Cần thực hiện động tác vung/đổi tay rõ rệt so với Pha 1 (đứng im không qua pha)!" }
          ], penalty, "Sai biên độ! Đừng giơ cả hai tay thẳng lên trời — chỉ vung cẳng tay thuận có kiểm soát!");
          return Object.assign(res, { measuredAngle: "Vung vai " + m.maxShoulder + "° • Khuỷu " + m.domElbow + "°" });
        },
        function (m) {
          const penalty = m.anyHandHigh ? 35 : null;
          const res = evalChecks([
            { s: rangeScore(m.domElbow, 65, 130, 36), w: 2, cue: "Thu vợt về trước mặt sẵn sàng pha cầu kế tiếp!" },
            { s: m.hasLegs ? rangeScore(m.stanceRatio, 1.0, 2.2, 0.45) : 0.85, w: 1.6, cue: "Tách chân rộng hơn vai giữ thế Split-step hồi vị!" },
            { s: m.hasLegs ? rangeScore(m.avgKneeFlex, 15, 58, 22) : 0.85, w: 1.5, cue: "Giữ gối chùng đàn hồi!" }
          ], penalty, "Hạ tay về trước ngực để hồi vị trung tâm sân!");
          return Object.assign(res, { measuredAngle: "Hồi vị • Khuỷu " + m.domElbow + "°" });
        }
      ]
    };
  }

  function drawMediaPipeSkeleton(ctx, W, H, lm, framingOk, curMatchPct, metrics, holdProgress) {
    ctx.clearRect(0, 0, W, H);
    if (!Array.isArray(lm) || lm.length < 29) return;

    const toPt = function (idx) {
      const p = lm[idx];
      return { x: (1 - p.x) * W, y: p.y * H, vis: p.visibility == null ? 1 : p.visibility };
    };

    const boneColor = !framingOk ? "#ef4444" : (curMatchPct >= 75 ? "#4ade80" : (curMatchPct >= 52 ? "#fb923c" : "#f87171"));
    const nodeColor = !framingOk ? "#fca5a5" : (curMatchPct >= 75 ? "#ffd400" : "#38bdf8");

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = boneColor;

    SKELETON_PAIRS.forEach(function (pair) {
      const a = toPt(pair[0]);
      const b = toPt(pair[1]);
      if (a.vis < 0.35 || b.vis < 0.35) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach(function (idx) {
      const p = toPt(idx);
      if (p.vis < 0.35) return;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (idx === 13 || idx === 14 || idx === 25 || idx === 26) ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#050811";
      ctx.stroke();
    });

    if (metrics && framingOk) {
      ctx.font = "800 12px Lexend, sans-serif";
      const rEl = toPt(14);
      const lEl = toPt(13);
      const rKn = toPt(26);
      if (rEl.vis >= 0.45) {
        ctx.fillStyle = "#fde047";
        ctx.fillText(metrics.rElbow + "°", rEl.x + 10, rEl.y - 6);
      }
      if (lEl.vis >= 0.45) {
        ctx.fillStyle = "#7dd3fc";
        ctx.fillText(metrics.lElbow + "°", lEl.x - 34, lEl.y - 6);
      }
      if (metrics.hasLegs && rKn.vis >= 0.38) {
        ctx.fillStyle = "#86efac";
        ctx.fillText("Gối " + metrics.rKneeFlex + "°", rKn.x + 10, rKn.y);
      }
    }

    if (framingOk && holdProgress > 0.04) {
      const barW = 130;
      const bx = W / 2 - barW / 2;
      const by = 48;
      ctx.fillStyle = "rgba(5, 9, 20, 0.82)";
      ctx.fillRect(bx, by, barW, 10);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(bx + 2, by + 2, (barW - 4) * clamp(holdProgress, 0, 1), 6);
      ctx.font = "700 10px Lexend, sans-serif";
      ctx.fillStyle = "#86efac";
      ctx.fillText("GIỮ TƯ THẾ CHUẨN", bx + 12, by - 4);
    }

    if (!framingOk) {
      ctx.strokeStyle = "rgba(239, 68, 68, 0.85)";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, W - 8, H - 8);
    }
    ctx.restore();
  }

  function createDetector(onResults) {
    if (typeof window.Pose !== "function") {
      return Promise.reject(new Error("mediapipe_unavailable"));
    }
    try {
      const pose = new window.Pose({
        locateFile: function (file) {
          return MP_CDN_BASE + file;
        }
      });
      pose.setOptions({
        modelComplexity: 0,
        smoothLandmarks: true,
        enableSegmentation: false,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6
      });
      pose.onResults(onResults);
      return Promise.resolve(pose);
    } catch (e) {
      return Promise.reject(e);
    }
  }

  window.AIPoseCoach = {
    checkBodyFraming: checkBodyFraming,
    extractPoseMetrics: extractPoseMetrics,
    buildProfile: buildProfile,
    drawMediaPipeSkeleton: drawMediaPipeSkeleton,
    createDetector: createDetector
  };
})();
