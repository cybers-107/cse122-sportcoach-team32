(function () {
  "use strict";

  const CFG_KEY = "sportcoach_student_llm_cfg";
  const LOG_MIGRATE_KEY = "sportcoach_log_metrics_v1";

  const GRADE_BENCHMARKS = {
    "10": {
      grade: "10",
      label: "Chuẩn thể lực Khối 10 THPT",
      distanceM: 1000,
      laps: 3,
      durationMin: 25,
      weeklyMin: 80,
      speedMs: 3.4,
      sprint100mMs: 6.2,
      techScore: 7.5
    },
    "11": {
      grade: "11",
      label: "Chuẩn thể lực Khối 11 THPT",
      distanceM: 1200,
      laps: 4,
      durationMin: 30,
      weeklyMin: 90,
      speedMs: 3.7,
      sprint100mMs: 6.6,
      techScore: 8.0
    },
    "12": {
      grade: "12",
      label: "Chuẩn thể lực Khối 12 THPT",
      distanceM: 1500,
      laps: 5,
      durationMin: 35,
      weeklyMin: 100,
      speedMs: 4.0,
      sprint100mMs: 7.0,
      techScore: 8.3
    }
  };

  const DEFAULT_CFG = {
    mode: "simulated",
    endpoint: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o-mini",
    apiKey: ""
  };

  function getGradeBenchmark(grade) {
    const g = String(grade || "11").replace(/[^0-9]/g, "");
    return GRADE_BENCHMARKS[g] || GRADE_BENCHMARKS["11"];
  }

  function getConfig() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return Object.assign({}, DEFAULT_CFG);
      return Object.assign({}, DEFAULT_CFG, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULT_CFG);
    }
  }

  function saveConfig(patch) {
    const next = Object.assign({}, getConfig(), patch);
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(next));
    } catch (e) {
      return next;
    }
    return next;
  }

  function round1(v) {
    return Math.round((Number(v) || 0) * 10) / 10;
  }

  function round2(v) {
    return Math.round((Number(v) || 0) * 100) / 100;
  }

  function computeSpeedMs(distanceM, durationMin, runSeconds) {
    const d = Number(distanceM) || 0;
    const rs = Number(runSeconds) || 0;
    const dm = Number(durationMin) || 0;
    if (d <= 0) return 0;
    if (rs > 0) return round2(d / rs);
    if (dm > 0) {
      const activeSec = Math.max(20, dm * 60 * 0.22);
      return round2(Math.min(9.5, d / activeSec));
    }
    return 0;
  }

  function enrichLogMetrics(log) {
    const base = Object.assign({}, log);
    const dur = Number(base.durationMin) || 25;
    if (base.distanceM == null || base.distanceM === "") {
      const defaults = {
        athletics: 1200,
        football: 1400,
        basketball: 1000,
        badminton: 900,
        volleyball: 800,
        shuttlecock: 750,
        aerobics: 850
      };
      base.distanceM = defaults[base.sportId] || 900;
    } else {
      base.distanceM = Number(base.distanceM) || 0;
    }
    if (base.laps == null || base.laps === "") {
      base.laps = Math.max(1, Math.round(base.distanceM / 350));
    } else {
      base.laps = Number(base.laps) || 0;
    }
    if (base.runSeconds == null || base.runSeconds === "") {
      base.runSeconds = Math.max(30, Math.round(base.distanceM / (base.sportId === "athletics" ? 4.15 : 3.55)));
    } else {
      base.runSeconds = Number(base.runSeconds) || 0;
    }
    if (base.speedMs == null || base.speedMs === "") {
      base.speedMs = computeSpeedMs(base.distanceM, dur, base.runSeconds);
    } else {
      base.speedMs = round2(base.speedMs);
    }
    return base;
  }

  function ensureSampleLogMetrics() {
    if (!window.SportAPI) return;
    try {
      if (localStorage.getItem(LOG_MIGRATE_KEY) === "1") return;
      const logs = window.SportAPI.getTrainingLogs();
      const samples = {
        tl_1: { distanceM: 1000, laps: 4, runSeconds: 278, speedMs: 3.60 },
        tl_2: { distanceM: 1200, laps: 3, runSeconds: 292, speedMs: 4.11 },
        tl_3: { distanceM: 800, laps: 2, runSeconds: 242, speedMs: 3.31 }
      };
      let changed = false;
      const updated = logs.map(function (l) {
        if (samples[l.id] && l.distanceM == null) {
          changed = true;
          return Object.assign({}, l, samples[l.id]);
        }
        return l;
      });
      if (changed) {
        localStorage.setItem("sportcoach_training_logs", JSON.stringify(updated));
      }
      localStorage.setItem(LOG_MIGRATE_KEY, "1");
    } catch (e) {
      return;
    }
  }

  function compareMetric(actual, standard, unit, label) {
    const a = Number(actual) || 0;
    const s = Number(standard) || 1;
    const ratioPct = Math.round((a / s) * 100);
    const diff = round2(a - s);
    let status = "below";
    let statusLabel = "Dưới chuẩn";
    if (ratioPct >= 105) {
      status = "exceeded";
      statusLabel = "Vượt chuẩn";
    } else if (ratioPct >= 95) {
      status = "met";
      statusLabel = "Đạt chuẩn";
    }
    return {
      label: label,
      unit: unit,
      actual: round2(a),
      standard: round2(s),
      diff: diff,
      ratioPct: ratioPct,
      status: status,
      statusLabel: statusLabel
    };
  }

  function rankFromScore(score) {
    if (score >= 8.5) return "S";
    if (score >= 7.0) return "A";
    if (score >= 5.0) return "B";
    return "C";
  }

  function parseJsonBlock(rawText) {
    const text = String(rawText || "").trim();
    try {
      return JSON.parse(text);
    } catch (e) {
      const start = text.indexOf("{");
      const end = text.lastIndexOf("}");
      if (start !== -1 && end > start) {
        return JSON.parse(text.slice(start, end + 1));
      }
      throw e;
    }
  }

  function callLiveLlmApi(cfg, systemPrompt, requestJson) {
    if (!cfg || cfg.mode !== "live_api" || !cfg.endpoint || !cfg.apiKey) {
      return Promise.reject(new Error("missing_config"));
    }
    const body = {
      model: cfg.model || "gpt-4o-mini",
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: JSON.stringify(requestJson) }
      ]
    };
    return fetch(cfg.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + cfg.apiKey
      },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) throw new Error("http_" + res.status);
      return res.json();
    }).then(function (data) {
      const content = data && data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : "";
      if (!content) throw new Error("empty_llm_response");
      return parseJsonBlock(content);
    });
  }

  function runSimulatedMotionScoring(payload) {
    const lesson = payload.lesson;
    const bench = getGradeBenchmark(payload.grade);
    const steps = lesson.steps || [];
    const criteria = lesson.criteria || [];
    const mistakes = lesson.mistakes || [];
    const mirror = payload.mirrorTelemetry || null;
    const checkedIds = payload.checkedIds || [];
    const missedLabels = payload.missedLabels || [];
    const elapsedSec = Number(payload.elapsedSeconds) || 0;
    const reps = Number(payload.reps) || 0;
    const feelBonus = Number(payload.feelBonus) || 0;
    const prevAvg = payload.prevSportAvg != null ? Number(payload.prevSportAvg) : null;

    const phaseBreakdown = steps.map(function (st, idx) {
      const mPhase = mirror && Array.isArray(mirror.phases) ? mirror.phases[idx] : null;
      const isMediaPipe = mirror && mirror.sensorSource === "mediapipe-pose-33pt";
      const hasLivePct = mPhase && (isMediaPipe || Number(mPhase.matchPct) > 0);
      const isChecked = checkedIds.indexOf("st_" + idx) !== -1;
      const basePct = hasLivePct
        ? Math.min(98, Math.max(0, Math.round(Number(mPhase.matchPct))))
        : (isChecked ? Math.min(98, 84 + Math.round(feelBonus * 16) + Math.min(6, reps * 2)) : Math.max(48, 56 + Math.round(feelBonus * 14)));
      const pScore = round1(Math.min(10, (basePct / 100) * 10));
      const passed = basePct >= 75;
      const angleDetail = mPhase && mPhase.measuredAngle
        ? ("AI MediaPipe đo: " + mPhase.measuredAngle + " so với chuẩn " + (st.jointAngle || "Doc động tác"))
        : ("Khớp " + basePct + "% theo Doc (" + (st.jointAngle || "ổn định") + ")");
      return {
        phase: st.title,
        jointTarget: st.jointAngle || "Chuẩn trục khớp",
        measuredAngle: mPhase && mPhase.measuredAngle ? mPhase.measuredAngle : "",
        angleMatchPct: basePct,
        score: pScore,
        status: basePct >= 86 ? "Đạt chuẩn" : (passed ? "Khá tốt" : "Chưa đạt"),
        note: passed
          ? (angleDetail + " — giữ đúng tư thế sinh cơ học.")
          : (angleDetail + " — lỗi cần tránh: " + (st.commonMistake || "sai tư thế") + ". Điều chỉnh: " + (st.fix || "xem lại pha 3D tốc độ 0.5x."))
      };
    });

    const rubricScores = criteria.map(function (cr, idx) {
      const mCrit = mirror && Array.isArray(mirror.criteria) ? mirror.criteria[idx] : null;
      const isMediaPipe = mirror && mirror.sensorSource === "mediapipe-pose-33pt";
      const maxPts = Number(cr.maxPoints) || 3;
      const pct = mCrit && (isMediaPipe || Number(mCrit.matchPct) > 0)
        ? Math.min(100, Math.max(0, Number(mCrit.matchPct)))
        : (checkedIds.indexOf("cr_" + idx) !== -1 ? 92 : 52);
      const got = round1((pct / 100) * maxPts);
      return {
        criterion: cr.label,
        earned: got,
        maxPoints: maxPts,
        matchPct: Math.round(pct),
        passed: pct >= 75
      };
    });

    const phaseAvg = phaseBreakdown.length
      ? phaseBreakdown.reduce(function (a, b) { return a + b.score; }, 0) / phaseBreakdown.length
      : 6.5;
    const rubricEarned = rubricScores.reduce(function (a, b) { return a + b.earned; }, 0);
    const rubricMax = rubricScores.reduce(function (a, b) { return a + b.maxPoints; }, 0) || 10;
    const rubricScore10 = (rubricEarned / rubricMax) * 10;
    const timeBonus = elapsedSec >= 20 ? 0.2 : (elapsedSec >= 8 ? 0.1 : 0);
    const repBonus = reps >= 2 ? 0.2 : 0;
    const isRealPose = mirror && mirror.sensorSource === "mediapipe-pose-33pt";

    let finalScore = isRealPose
      ? round1(Math.min(10, Math.max(0, phaseAvg * 0.62 + rubricScore10 * 0.38 + (reps > 0 ? (timeBonus + repBonus) : 0))))
      : ((mirror && mirror.scannedSamples > 0)
        ? round1(Math.min(10, Math.max(3.5, phaseAvg * 0.58 + rubricScore10 * 0.42 + timeBonus + repBonus)))
        : (checkedIds.length > 0 ? round1(Math.min(10, Math.max(3.5, phaseAvg * 0.55 + rubricScore10 * 0.45 + timeBonus + repBonus))) : (prevAvg != null ? round1(prevAvg) : 6.8)));

    if (!mirror && payload.checklistScore > 0) {
      finalScore = round1(Math.min(10, finalScore * 0.55 + payload.checklistScore * 0.45));
    }

    const strengths = [];
    const weaknesses = [];
    const adjustments = [];

    phaseBreakdown.forEach(function (pb) {
      if (pb.angleMatchPct >= 82) {
        strengths.push(pb.phase + " khớp " + pb.angleMatchPct + "% theo tài liệu (" + pb.jointTarget + ").");
      } else {
        weaknesses.push(pb.phase + " mới đạt " + pb.angleMatchPct + "% độ chuẩn tư thế.");
        adjustments.push(pb.note);
      }
    });

    if (finalScore >= bench.techScore) {
      strengths.push("Điểm động tác (" + finalScore.toFixed(1) + "/10) đạt chuẩn kỹ thuật " + bench.label + " (≥ " + bench.techScore.toFixed(1) + "/10).");
    } else {
      weaknesses.push("Điểm hiện tại (" + finalScore.toFixed(1) + "/10) thấp hơn chuẩn " + bench.label + " (" + bench.techScore.toFixed(1) + "/10) khoảng " + round1(bench.techScore - finalScore).toFixed(1) + " điểm.");
    }

    if (reps >= 3) {
      strengths.push("Hoàn thành " + reps + " hiệp tập ổn định giúp hình thành trí nhớ cơ tốt.");
    } else {
      adjustments.push("Tăng lên tối thiểu 3–4 hiệp (mỗi hiệp 10 lần) trước Gương Camera HUD để cố định biên độ khớp.");
    }

    if (mistakes[0]) {
      adjustments.push("Lưu ý lỗi trọng tâm trong Doc động tác: \"" + mistakes[0].mistake + "\" → " + mistakes[0].fix);
    }
    if (!strengths.length) {
      strengths.push("Đã chủ động đối chiếu Doc động tác 3 pha và mở mô phỏng 3D trước khi thực hành.");
    }
    if (!weaknesses.length) {
      weaknesses.push("Chưa ghi nhận lỗi sai lớn — có thể tăng tốc độ thực hiện và chuyển sang tình huống phối hợp.");
    }

    const cleanName = lesson.title.replace(new RegExp("^Bài\\s+\\d+\\s*:\\s*", "i"), "");
    const kcalEst = Math.max(12, Math.round(((elapsedSec || 90) / 60) * 6.8 + reps * 2.5));
    const recDuration = finalScore >= 8.5 ? 20 : bench.durationMin;
    const recDistance = Math.round(bench.distanceM * (finalScore >= 8.5 ? 0.85 : 1));
    const recLaps = Math.max(2, Math.round(recDistance / 350));
    const recRunSec = Math.round(recDistance / bench.speedMs);

    let trendNote = "Buổi chấm động tác đầu tiên của môn " + payload.sportName + ".";
    if (prevAvg != null) {
      const d = round1(finalScore - prevAvg);
      trendNote = d > 0
        ? ("Tiến bộ +" + d.toFixed(1) + "đ so với TB trước (" + prevAvg.toFixed(1) + "/10).")
        : (d < 0 ? ("Giảm " + Math.abs(d).toFixed(1) + "đ so với TB trước (" + prevAvg.toFixed(1) + "/10).") : ("Ổn định ngang TB trước (" + prevAvg.toFixed(1) + "/10)."));
    }

    const sensorTag = mirror && mirror.sensorSource === "mediapipe-pose-33pt"
      ? "AI MediaPipe Pose 33 điểm khớp thật qua Camera"
      : (mirror && mirror.sensorSource === "demo-pose-simulator"
        ? "Chế độ Demo mô phỏng khung xương 3 pha"
        : "Bộ chấm quy tắc Doc động tác");
    const summary = "AI chấm trực tiếp qua " + sensorTag + " theo Doc \"" + lesson.title + "\": đạt " + finalScore.toFixed(1) + "/10 (Hạng " + rankFromScore(finalScore) + "), " + trendNote;
    const recommendedFeedback =
      "Kết quả AI chấm trực tiếp bài \"" + lesson.title + "\" (" + finalScore.toFixed(1) + "/10 • Hạng " + rankFromScore(finalScore) + " • " + reps + " hiệp): " +
      "Điểm mạnh: " + strengths[0] + " Cần điều chỉnh: " + adjustments[0];

    return {
      provider: "SportCoach-RuleLLM-v2",
      mode: "simulated-json-rules",
      sensorSource: mirror ? mirror.sensorSource : "rule-baseline",
      task: "motion_scoring_from_doc",
      gradeStandard: bench.label,
      gradeTechTarget: bench.techScore,
      timestamp: new Date().toISOString(),
      score: finalScore,
      rank: rankFromScore(finalScore),
      confidence: mirror && mirror.scannedSamples > 12 ? 0.94 : (checkedIds.length > 0 ? 0.90 : 0.78),
      kcalEst: kcalEst,
      reps: reps,
      summary: summary,
      phaseBreakdown: phaseBreakdown,
      rubricScores: rubricScores,
      strengths: strengths,
      weaknesses: weaknesses,
      adjustments: adjustments,
      recommendedFeedback: recommendedFeedback,
      followupPlan: {
        sportId: payload.sportId,
        durationMin: recDuration,
        distanceM: recDistance,
        laps: recLaps,
        runSeconds: recRunSec,
        speedMs: bench.speedMs,
        focus: "Sửa động tác " + cleanName + " theo Doc 3 pha",
        feeling: finalScore >= 8 ? "Sung sức" : "Rất tốt",
        notes: adjustments[0]
      },
      missedCount: missedLabels.length
    };
  }

  function runSimulatedLogAnalysis(payload) {
    const bench = getGradeBenchmark(payload.grade);
    const sports = payload.sports || [];
    const rawLogs = payload.logs || [];
    const logs = rawLogs.map(enrichLogMetrics);
    const scores = payload.scores || [];

    const count = logs.length;
    const totalDistanceM = logs.reduce(function (a, l) { return a + (Number(l.distanceM) || 0); }, 0);
    const totalLaps = logs.reduce(function (a, l) { return a + (Number(l.laps) || 0); }, 0);
    const totalDurationMin = logs.reduce(function (a, l) { return a + (Number(l.durationMin) || 0); }, 0);
    const avgDistanceM = count ? Math.round(totalDistanceM / count) : 0;
    const avgLaps = count ? round1(totalLaps / count) : 0;
    const avgDurationMin = count ? Math.round(totalDurationMin / count) : 0;
    const avgSpeedMs = count
      ? round2(logs.reduce(function (a, l) { return a + (Number(l.speedMs) || 0); }, 0) / count)
      : 0;
    const bestSpeedMs = count
      ? round2(Math.max.apply(null, logs.map(function (l) { return Number(l.speedMs) || 0; })))
      : 0;

    const cmpDistance = compareMetric(avgDistanceM, bench.distanceM, "m/buổi", "Quãng chạy TB");
    const cmpLaps = compareMetric(avgLaps, bench.laps, "vòng/buổi", "Số vòng TB");
    const cmpDuration = compareMetric(avgDurationMin, bench.durationMin, "phút/buổi", "Thời lượng TB");
    const cmpSpeed = compareMetric(avgSpeedMs, bench.speedMs, "m/s", "Tốc độ TB");
    const cmpWeekly = compareMetric(totalDurationMin, bench.weeklyMin, "phút/tuần", "Tổng thời lượng tuần");

    const allCmp = [cmpDistance, cmpLaps, cmpDuration, cmpSpeed, cmpWeekly];
    const strengths = [];
    const weaknesses = [];
    const adjustments = [];

    if (!count) {
      weaknesses.push("Chưa có dữ liệu nhật ký vận động để so sánh với " + bench.label + ".");
      adjustments.push("Ghi buổi chạy nền đầu tiên: " + bench.distanceM + "m (" + bench.laps + " vòng) trong " + bench.durationMin + " phút với nhịp tốc độ mục tiêu " + bench.speedMs + " m/s.");
    } else {
      allCmp.forEach(function (c) {
        if (c.status === "exceeded") {
          strengths.push(c.label + " đạt " + c.actual + " " + c.unit + " — vượt chuẩn Khối " + bench.grade + " (+" + Math.abs(c.diff) + " " + c.unit + ", " + c.ratioPct + "%).");
        } else if (c.status === "met") {
          strengths.push(c.label + " đạt " + c.actual + " " + c.unit + " — khớp chuẩn Khối " + bench.grade + " (" + c.ratioPct + "%).");
        } else {
          weaknesses.push(c.label + " mới đạt " + c.actual + " " + c.unit + " — thấp hơn chuẩn Khối " + bench.grade + " (" + c.standard + " " + c.unit + ", còn thiếu " + Math.abs(c.diff) + ").");
        }
      });

      if (cmpDistance.status === "below") {
        adjustments.push("Tăng quãng chạy thêm +" + Math.max(150, Math.round(Math.abs(cmpDistance.diff))) + "m mỗi buổi (tiến tới " + bench.distanceM + "m/buổi) bằng cách thêm 1 vòng chạy bền thả lỏng cuối giờ.");
      }
      if (cmpLaps.status === "below") {
        adjustments.push("Nâng số vòng chạy từ " + avgLaps + " lên " + bench.laps + " vòng/buổi, chia nhịp đều 2 vòng đầu tốc độ ổn định + " + Math.max(1, bench.laps - 2) + " vòng sau tăng tốc nhẹ.");
      }
      if (cmpSpeed.status === "below") {
        adjustments.push("Bổ sung 4 tổ chạy biến tốc 60m nghỉ 45 giây để kéo tốc độ TB từ " + avgSpeedMs + " m/s lên tối thiểu " + bench.speedMs + " m/s (" + round1(bench.speedMs * 3.6) + " km/h).");
      }
      if (cmpDuration.status === "below" || cmpWeekly.status === "below") {
        adjustments.push("Duy trì tối thiểu 3 buổi/tuần × " + bench.durationMin + " phút để cán mốc " + bench.weeklyMin + " phút thể lực chuẩn Khối " + bench.grade + ".");
      }
      if (bestSpeedMs >= bench.speedMs + 0.3) {
        strengths.push("Tốc độ đỉnh ghi nhận đạt " + bestSpeedMs + " m/s (" + round1(bestSpeedMs * 3.6) + " km/h), nền tảng bứt tốc tốt.");
      }
      if (!strengths.length) {
        strengths.push("Đã duy trì đều đặn " + count + " buổi tự tập có ghi nhận đầy đủ chỉ số quãng chạy và tốc độ.");
      }
      if (!weaknesses.length) {
        weaknesses.push("Toàn bộ 4 chỉ số (quãng chạy, số vòng, thời gian, tốc độ) đều đạt hoặc vượt chuẩn Khối " + bench.grade + ".");
      }
      if (!adjustments.length) {
        adjustments.push("Đẩy nhẹ mục tiêu lên mức nâng cao: " + Math.round(bench.distanceM * 1.15) + "m (" + (bench.laps + 1) + " vòng) và tốc độ " + round2(bench.speedMs + 0.25) + " m/s.");
      }
    }

    let prioritySport = sports[0] || { id: "athletics", name: "Điền kinh" };
    let bestPrio = -1;
    sports.forEach(function (sp) {
      const spSc = scores.filter(function (s) { return s.sportId === sp.id; });
      const spLg = logs.filter(function (l) { return l.sportId === sp.id; });
      const avgSc = spSc.length
        ? spSc.reduce(function (a, b) { return a + Number(b.teacherScore != null ? b.teacherScore : b.selfScore); }, 0) / spSc.length
        : 0;
      const prio = (10 - avgSc) + (spLg.length === 0 ? 2.5 : 0);
      if (prio > bestPrio) {
        bestPrio = prio;
        prioritySport = sp;
      }
    });

    const spLessons = window.SportAPI ? window.SportAPI.getLessonsBySport(prioritySport.id) : [];
    const pickLesson = spLessons[count % Math.max(1, spLessons.length)];
    const cleanLesson = pickLesson ? pickLesson.title.replace(new RegExp("^Bài\\s+\\d+\\s*:\\s*", "i"), "") : "Củng cố sức bền & kỹ thuật";
    const targetDist = cmpDistance.status === "below" ? bench.distanceM : Math.round(bench.distanceM * 1.1);
    const targetLaps = cmpLaps.status === "below" ? bench.laps : bench.laps + 1;
    const targetSpeed = cmpSpeed.status === "below" ? bench.speedMs : round2(bench.speedMs + 0.2);
    const targetRunSec = Math.round(targetDist / targetSpeed);

    const fitnessScore = round1(Math.min(10, ((cmpDistance.ratioPct + cmpLaps.ratioPct + cmpDuration.ratioPct + cmpSpeed.ratioPct) / 400) * 9.2));

    return {
      provider: "SportCoach-RuleLLM-v2",
      mode: "simulated-json-rules",
      task: "training_log_grade_analysis",
      gradeStandard: bench.label,
      timestamp: new Date().toISOString(),
      fitnessScore: fitnessScore,
      rank: rankFromScore(fitnessScore),
      summary: "So sánh " + count + " buổi nhật ký với " + bench.label + ": Quãng chạy TB " + avgDistanceM + "m, " + avgLaps + " vòng, " + avgDurationMin + " phút, tốc độ " + avgSpeedMs + " m/s (" + round1(avgSpeedMs * 3.6) + " km/h).",
      totals: {
        sessions: count,
        totalDistanceM: totalDistanceM,
        totalLaps: totalLaps,
        totalDurationMin: totalDurationMin,
        avgSpeedKmh: round1(avgSpeedMs * 3.6),
        bestSpeedMs: bestSpeedMs
      },
      benchmarkComparison: {
        distanceM: cmpDistance,
        laps: cmpLaps,
        durationMin: cmpDuration,
        speedMs: cmpSpeed,
        weeklyMin: cmpWeekly
      },
      strengths: strengths,
      weaknesses: weaknesses,
      adjustments: adjustments,
      recommendedLog: {
        sportId: prioritySport.id,
        sportName: prioritySport.name,
        distanceM: targetDist,
        laps: targetLaps,
        durationMin: bench.durationMin,
        runSeconds: targetRunSec,
        speedMs: targetSpeed,
        focus: "Tập bù " + prioritySport.name + " — " + cleanLesson + " (" + targetDist + "m / " + targetLaps + " vòng)",
        feeling: "Rất tốt",
        notes: "Điều chỉnh theo chuẩn Khối " + bench.grade + ": " + adjustments[0]
      }
    };
  }

  function scoreMotionFromDoc(payload) {
    const cfg = getConfig();
    const bench = getGradeBenchmark(payload.grade);
    const requestJson = {
      apiMode: cfg.mode,
      model: cfg.mode === "live_api" ? cfg.model : "SportCoach-RuleLLM-v2",
      task: "motion_scoring_from_doc",
      gradeStandard: bench,
      lessonDoc: {
        id: payload.lesson.id,
        sport: payload.sportName,
        title: payload.lesson.title,
        steps: (payload.lesson.steps || []).map(function (s) {
          return { title: s.title, jointAngle: s.jointAngle, centerOfGravity: s.centerOfGravity, commonMistake: s.commonMistake, fix: s.fix };
        }),
        criteria: payload.lesson.criteria || []
      },
      executionInput: {
        mirrorTelemetry: payload.mirrorTelemetry || null,
        checkedIds: payload.checkedIds || [],
        missedLabels: payload.missedLabels || [],
        elapsedSeconds: payload.elapsedSeconds,
        reps: payload.reps,
        prevSportAvg: payload.prevSportAvg
      }
    };

    const simulated = runSimulatedMotionScoring(payload);
    if (cfg.mode !== "live_api") {
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve({ requestJson: requestJson, responseJson: simulated, fallbackNotice: "" });
        }, 260);
      });
    }

    const systemPrompt =
      "Bạn là huấn luyện viên AI GDTC THPT. Hãy chấm động tác học sinh dựa trên tài liệu Doc động tác và trả về duy nhất JSON gồm các khóa: summary, score (0-10), strengths (mảng chuỗi tiếng Việt), weaknesses (mảng chuỗi), adjustments (mảng chuỗi), recommendedFeedback (chuỗi).";

    return callLiveLlmApi(cfg, systemPrompt, requestJson)
      .then(function (live) {
        const merged = Object.assign({}, simulated, {
          provider: cfg.model || "Live-LLM-API",
          mode: "live-llm-api",
          summary: typeof live.summary === "string" && live.summary.trim() ? live.summary.trim() : simulated.summary,
          score: typeof live.score === "number" && isFinite(live.score) ? round1(Math.min(10, Math.max(0, live.score))) : simulated.score,
          strengths: Array.isArray(live.strengths) && live.strengths.length ? live.strengths : simulated.strengths,
          weaknesses: Array.isArray(live.weaknesses) && live.weaknesses.length ? live.weaknesses : simulated.weaknesses,
          adjustments: Array.isArray(live.adjustments) && live.adjustments.length ? live.adjustments : simulated.adjustments,
          recommendedFeedback: typeof live.recommendedFeedback === "string" && live.recommendedFeedback.trim() ? live.recommendedFeedback.trim() : simulated.recommendedFeedback
        });
        merged.rank = rankFromScore(merged.score);
        return { requestJson: requestJson, responseJson: merged, fallbackNotice: "" };
      })
      .catch(function (err) {
        return {
          requestJson: requestJson,
          responseJson: simulated,
          fallbackNotice: "Không kết nối được API LLM nâng cao (" + (err && err.message ? err.message : "network") + ") — đã tự động chạy JSON giả lập JS theo quy tắc."
        };
      });
  }

  function analyzeTrainingLogs(payload) {
    const cfg = getConfig();
    const bench = getGradeBenchmark(payload.grade);
    const enrichedLogs = (payload.logs || []).map(enrichLogMetrics);
    const requestJson = {
      apiMode: cfg.mode,
      model: cfg.mode === "live_api" ? cfg.model : "SportCoach-RuleLLM-v2",
      task: "training_log_grade_analysis",
      gradeStandard: bench,
      logs: enrichedLogs.map(function (l) {
        return { date: l.date, sportId: l.sportId, distanceM: l.distanceM, laps: l.laps, durationMin: l.durationMin, runSeconds: l.runSeconds, speedMs: l.speedMs, feeling: l.feeling };
      })
    };

    const simulated = runSimulatedLogAnalysis(payload);
    if (cfg.mode !== "live_api") {
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve({ requestJson: requestJson, responseJson: simulated, fallbackNotice: "" });
        }, 260);
      });
    }

    const systemPrompt =
      "Bạn là huấn luyện viên thể lực AI GDTC THPT. Hãy so sánh nhật ký luyện tập (quãng chạy, số vòng, thời gian, tốc độ) với chuẩn khối lớp và trả về duy nhất JSON gồm các khóa: summary, strengths (mảng chuỗi tiếng Việt), weaknesses (mảng chuỗi), adjustments (mảng chuỗi).";

    return callLiveLlmApi(cfg, systemPrompt, requestJson)
      .then(function (live) {
        const merged = Object.assign({}, simulated, {
          provider: cfg.model || "Live-LLM-API",
          mode: "live-llm-api",
          summary: typeof live.summary === "string" && live.summary.trim() ? live.summary.trim() : simulated.summary,
          strengths: Array.isArray(live.strengths) && live.strengths.length ? live.strengths : simulated.strengths,
          weaknesses: Array.isArray(live.weaknesses) && live.weaknesses.length ? live.weaknesses : simulated.weaknesses,
          adjustments: Array.isArray(live.adjustments) && live.adjustments.length ? live.adjustments : simulated.adjustments
        });
        return { requestJson: requestJson, responseJson: merged, fallbackNotice: "" };
      })
      .catch(function (err) {
        return {
          requestJson: requestJson,
          responseJson: simulated,
          fallbackNotice: "Không kết nối được API LLM nâng cao (" + (err && err.message ? err.message : "network") + ") — đã tự động chạy JSON giả lập JS theo quy tắc."
        };
      });
  }

  ensureSampleLogMetrics();

  window.StudentAIEngine = {
    GRADE_BENCHMARKS: GRADE_BENCHMARKS,
    getGradeBenchmark: getGradeBenchmark,
    getConfig: getConfig,
    saveConfig: saveConfig,
    computeSpeedMs: computeSpeedMs,
    enrichLogMetrics: enrichLogMetrics,
    ensureSampleLogMetrics: ensureSampleLogMetrics,
    scoreMotionFromDoc: scoreMotionFromDoc,
    analyzeTrainingLogs: analyzeTrainingLogs
  };
})();
