(function () {
  "use strict";

  const VIDEO_PHASES = [
    {
      title: "Tư thế chuẩn bị",
      startSec: 0,
      desc: "Đứng hai chân rộng bằng vai, gối hơi khuỵu hạ trọng tâm, mắt tập trung quan sát hướng cầu hoặc bóng."
    },
    {
      title: "Đưa vợt / chân",
      startSec: 10,
      desc: "Xoay vai mở hông hoặc đặt chân trụ chắc chắn, đưa vợt/chân lăng ra sau tạo đà ổn định."
    },
    {
      title: "Tiếp xúc cầu / bóng",
      startSec: 20,
      desc: "Chạm cầu hoặc tâm bóng đúng điểm chuẩn với cổ tay/cổ chân khóa chắc để truyền lực chính xác."
    },
    {
      title: "Kết thúc",
      startSec: 30,
      desc: "Theo đà tự nhiên về phía trước và nhanh chóng thu hồi về tư thế cân bằng trung tâm."
    }
  ];

  const COURT_DIAGRAMS = {
    badminton: {
      note: "Sân Cầu lông tiêu chuẩn: Di chuột hoặc nhấn vào từng mốc cam để xem vị trí đứng giao cầu và di chuyển.",
      svg:
        '<rect x="30" y="25" width="540" height="270" rx="8" fill="#065f46" stroke="#ffffff" stroke-width="3"></rect>' +
        '<line x1="300" y1="25" x2="300" y2="295" stroke="#ffffff" stroke-width="4" stroke-dasharray="6 4"></line>' +
        '<line x1="210" y1="25" x2="210" y2="295" stroke="#ffffff" stroke-width="2"></line>' +
        '<line x1="390" y1="25" x2="390" y2="295" stroke="#ffffff" stroke-width="2"></line>' +
        '<line x1="30" y1="160" x2="210" y2="160" stroke="#ffffff" stroke-width="2"></line>' +
        '<line x1="390" y1="160" x2="570" y2="160" stroke="#ffffff" stroke-width="2"></line>' +
        '<line x1="30" y1="52" x2="570" y2="52" stroke="#ffffff" stroke-width="1.5"></line>' +
        '<line x1="30" y1="268" x2="570" y2="268" stroke="#ffffff" stroke-width="1.5"></line>' +
        '<path d="M185 215 Q295 100 415 115" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="6 4"></path>' +
        '<circle class="svg-hotspot" tabindex="0" cx="185" cy="215" r="11" fill="#f97316" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Vị trí giao cầu" data-tooltip="Đứng sát vạch giao cầu ngắn, chân trái trước, thả cầu ngang thắt lưng."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="415" cy="115" r="11" fill="#f97316" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Ô nhận cầu chéo" data-tooltip="Cầu rơi vào ô giao cầu đối diện, sát mép lưới hoặc sâu cuối ô."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="120" cy="160" r="11" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Vị trí trung tâm" data-tooltip="Sau khi đánh cầu, lùi nhanh về trung tâm sân để đón pha trả cầu tiếp theo."></circle>'
    },
    football: {
      note: "Sân Bóng đá cơ bản: Minh họa trạm chuyền bóng lòng bàn chân và di chuyển dẫn bóng qua cọc.",
      svg:
        '<rect x="30" y="25" width="540" height="270" rx="8" fill="#15803d" stroke="#ffffff" stroke-width="3"></rect>' +
        '<line x1="300" y1="25" x2="300" y2="295" stroke="#ffffff" stroke-width="2"></line>' +
        '<circle cx="300" cy="160" r="46" fill="none" stroke="#ffffff" stroke-width="2"></circle>' +
        '<rect x="30" y="90" width="75" height="140" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
        '<rect x="495" y="90" width="75" height="140" fill="none" stroke="#ffffff" stroke-width="2"></rect>' +
        '<path d="M140 225 L265 115 L395 215 L485 155" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="6 4"></path>' +
        '<circle class="svg-hotspot" tabindex="0" cx="140" cy="225" r="11" fill="#f97316" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Trạm chuyền bóng A" data-tooltip="Đặt chân trụ ngang bóng 15cm, khóa cổ chân chuyền bằng lòng bàn chân."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="265" cy="115" r="11" fill="#f97316" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Khống chế & xoay người" data-tooltip="Đỡ bóng bằng má trong, đẩy nhẹ bóng ra trước 1 nhịp để dẫn tiếp."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="485" cy="155" r="11" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Kết thúc dứt điểm" data-tooltip="Quan sát thủ môn trước khi sút bằng mu chính diện về góc cầu môn."></circle>'
    },
    volleyball: {
      note: "Sân Bóng chuyền: Các vị trí đệm bóng hai tay trước ngực và di chuyển chuyền hai.",
      svg:
        '<rect x="40" y="30" width="520" height="260" rx="8" fill="#ea580c" stroke="#ffffff" stroke-width="3"></rect>' +
        '<line x1="300" y1="30" x2="300" y2="290" stroke="#ffffff" stroke-width="4" stroke-dasharray="5 3"></line>' +
        '<line x1="215" y1="30" x2="215" y2="290" stroke="#ffffff" stroke-width="2"></line>' +
        '<line x1="385" y1="30" x2="385" y2="290" stroke="#ffffff" stroke-width="2"></line>' +
        '<path d="M135 210 Q210 120 265 100 Q340 60 445 160" fill="none" stroke="#fef08a" stroke-width="3" stroke-dasharray="6 4"></path>' +
        '<circle class="svg-hotspot" tabindex="0" cx="135" cy="210" r="11" fill="#0ea5e9" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Vị trí 6 - Đệm bóng" data-tooltip="Hạ thấp trọng tâm, duỗi thẳng hai tay tạo mặt phẳng cẳng tay đón bóng."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="265" cy="100" r="11" fill="#0ea5e9" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Vị trí 3 - Chuyền hai" data-tooltip="Đón bóng trên trán bằng 10 đầu ngón tay, đẩy bóng cao sang biên."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="445" cy="160" r="11" fill="#10b981" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Điểm rơi bên đối phương" data-tooltip="Hướng bóng ổn định vào khu vực cuối sân hoặc khoảng trống giữa hai hàng."></circle>'
    },
    track: {
      note: "Đường chạy Điền kinh 100m: Các giai đoạn từ đóng bàn đạp xuất phát thấp đến cán đích.",
      svg:
        '<rect x="25" y="45" width="550" height="230" rx="18" fill="#b91c1c" stroke="#ffffff" stroke-width="3"></rect>' +
        '<line x1="25" y1="102" x2="575" y2="102" stroke="#ffffff" stroke-width="1.5"></line>' +
        '<line x1="25" y1="160" x2="575" y2="160" stroke="#ffffff" stroke-width="1.5"></line>' +
        '<line x1="25" y1="218" x2="575" y2="218" stroke="#ffffff" stroke-width="1.5"></line>' +
        '<line x1="90" y1="45" x2="90" y2="275" stroke="#fde047" stroke-width="3"></line>' +
        '<line x1="510" y1="45" x2="510" y2="275" stroke="#ffffff" stroke-width="4" stroke-dasharray="6 4"></line>' +
        '<path d="M90 130 L510 130" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="8 4"></path>' +
        '<circle class="svg-hotspot" tabindex="0" cx="90" cy="130" r="11" fill="#f97316" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Xuất phát thấp" data-tooltip="Đặt hai tay sát vạch xuất phát, nâng hông cao hơn vai khi nghe lệnh Sẵn sàng."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="250" cy="130" r="11" fill="#f97316" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Giai đoạn chạy lao" data-tooltip="Giữ thân người ngả về trước trong 15m đầu, tăng dần độ dài bước chạy."></circle>' +
        '<circle class="svg-hotspot" tabindex="0" cx="510" cy="130" r="11" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5" data-tooltip-title="Đánh ngực về đích" data-tooltip="Không nhảy qua vạch đích, chủ động gập thân trên ở bước cuối cùng."></circle>'
    }
  };

  const FLASHCARDS = [
    {
      sport: "Cầu lông",
      front: "Khi giao cầu thuận tay thấp gần lưới, cầm vợt và đứng chân như thế nào?",
      back: "Chân trái bước lên trước, tay cầm vợt số 3 giữ cổ tay thả lỏng và đẩy nhẹ cầu lướt sát mép lưới."
    },
    {
      sport: "Bóng đá cơ bản",
      front: "Lỗi sai phổ biến nhất khi chuyền bóng bằng lòng bàn chân là gì?",
      back: "Đặt chân trụ quá xa bóng hoặc không khóa cổ chân khiến bóng đi lệch hướng và thiếu lực."
    },
    {
      sport: "Điền kinh",
      front: "Trong chạy 100m xuất phát thấp, khi nghe khẩu lệnh 'Sẵn sàng' cần làm gì?",
      back: "Nâng hông cao hơn vai một chút, dồn trọng tâm nhẹ về hai tay và giữ nguyên tư thế chờ tiếng còi."
    },
    {
      sport: "Bóng chuyền",
      front: "Điểm tiếp xúc bóng chuẩn khi đệm bóng hai tay trước ngực nằm ở đâu?",
      back: "Phần 1/3 dưới mặt phẳng cẳng tay (phía trên cổ tay), tuyệt đối không để bóng chạm vào nắm tay."
    }
  ];

  const QUIZ_QUESTIONS = [
    {
      id: "q1",
      sport: "Cầu lông",
      question: "Lỗi thường gặp khiến cầu bay quá cao khi giao cầu thấp tay là gì?",
      options: [
        "Gập cổ tay quá mạnh và đánh cầu ở vị trí cao hơn thắt lưng",
        "Đứng chân trái ở phía trước",
        "Nhìn theo hướng cầu bay sang sân bạn"
      ],
      answer: 0
    },
    {
      id: "q2",
      sport: "Bóng đá cơ bản",
      question: "Để chuyền bóng sệt chính xác bằng lòng bàn chân, chân trụ nên đặt ở đâu?",
      options: [
        "Đặt phía sau quả bóng khoảng 40cm",
        "Đặt ngang hàng với bóng, cách bóng khoảng 15cm và mũi chân hướng mục tiêu",
        "Đặt chéo phía trước quả bóng"
      ],
      answer: 1
    },
    {
      id: "q3",
      sport: "Điền kinh",
      question: "Sai lầm cần tránh ngay sau khi rời bàn đạp xuất phát thấp 100m là gì?",
      options: [
        "Đánh tay mạnh theo nhịp chân",
        "Đứng thẳng lưng lên quá sớm trong 5m đầu tiên",
        "Giữ mắt nhìn hướng về đường chạy phía trước"
      ],
      answer: 1
    },
    {
      id: "q4",
      sport: "Bóng chuyền",
      question: "Khi đệm bóng hai tay, tư thế hai khuỷu tay đúng phải như thế nào?",
      options: [
        "Gập cong khuỷu tay để hất bóng lên cao",
        "Duỗi thẳng hai cánh tay, ép sát hai cẳng tay tạo mặt phẳng ổn định",
        "Giơ hai tay cao quá đỉnh đầu"
      ],
      answer: 1
    }
  ];

  function formatSecondsToClock(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = Math.floor(totalSec % 60);
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function formatStopwatch(totalSeconds) {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return String(hrs).padStart(2, "0") + ":" + String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  async function initStudentDashboard() {
    const statsGrid = document.getElementById("studentStatsGrid");
    const scheduleBox = document.getElementById("studentWeeklyScheduleContainer");
    const pendingBox = document.getElementById("studentPendingTasksContainer");
    const scoresBox = document.getElementById("studentLatestScoresContainer");
    const notifBox = document.getElementById("studentNotificationsContainer");
    if (!statsGrid || !scheduleBox || !pendingBox || !scoresBox || !notifBox) {
      return;
    }

    const session = window.SportCoach.getSession();
    const welcomeEl = document.getElementById("studentWelcomeText");
    if (welcomeEl) {
      welcomeEl.textContent = "Xin chào " + session.name + (session.grade ? " (Khối " + session.grade + ")" : "") + " — Theo dõi lịch tập tuần và tiến độ rèn luyện của bạn.";
    }

    async function loadDashboard(simulateError) {
      window.SportCoach.renderLoadingState(scheduleBox, "Đang tải lịch tập tuần...");
      window.SportCoach.renderLoadingState(pendingBox, "Đang kiểm tra bài tập...");
      window.SportCoach.renderLoadingState(scoresBox, "Đang tải điểm kỹ thuật...");
      window.SportCoach.renderLoadingState(notifBox, "Đang tải thông báo...");

      if (simulateError) {
        window.setTimeout(function () {
          statsGrid.innerHTML = "";
          window.SportCoach.renderErrorState(scheduleBox, {
            title: "Lỗi tải dữ liệu học tập",
            onRetry: function () {
              loadDashboard(false);
            }
          });
          pendingBox.innerHTML = "";
          scoresBox.innerHTML = "";
          notifBox.innerHTML = "";
        }, 350);
        return;
      }

      try {
        const results = await Promise.all([
          window.SportCoachAPI.getAll("lessonPlans"),
          window.SportCoachAPI.getAll("trainingLogs"),
          window.SportCoachAPI.getAll("skillScores")
        ]);

        const plans = results[0].filter(function (p) {
          return !session.grade || String(p.grade) === String(session.grade);
        });
        const allLogs = results[1];
        const myLogs = allLogs.filter(function (l) {
          return String(l.studentId) === String(session.id);
        });
        const displayLogs = myLogs.length > 0 ? myLogs : allLogs.slice(0, 3);
        const pendingLogs = displayLogs.filter(function (l) {
          return l.status === "pending";
        });
        const myScores = results[2].filter(function (s) {
          return String(s.studentId) === String(session.id);
        });
        const displayScores = myScores.length > 0 ? myScores : results[2].slice(0, 3);

        const avgScore = displayScores.length > 0
          ? (displayScores.reduce(function (sum, s) { return sum + Number(s.totalScore || 0); }, 0) / displayScores.length).toFixed(1)
          : "--";

        statsGrid.innerHTML =
          '<article class="stat-card"><span class="stat-label">Giáo án tuần này</span><div class="stat-value">' + plans.length + '</div><div class="stat-meta">Khối ' + (session.grade || "THPT") + "</div></article>" +
          '<article class="stat-card stat-secondary"><span class="stat-label">Nhật ký đã ghi</span><div class="stat-value">' + displayLogs.length + '</div><div class="stat-meta">Buổi tập gần đây</div></article>' +
          '<article class="stat-card stat-accent"><span class="stat-label">Bài chờ chấm</span><div class="stat-value">' + pendingLogs.length + '</div><div class="stat-meta">Đang đợi giáo viên</div></article>' +
          '<article class="stat-card stat-completed"><span class="stat-label">Điểm kỹ thuật TB</span><div class="stat-value">' + avgScore + '</div><div class="stat-meta">Thang điểm 10</div></article>';

        if (plans.length === 0) {
          window.SportCoach.renderEmptyState(scheduleBox, {
            title: "Chưa có giáo án tuần cho khối của bạn",
            description: "Giáo viên sẽ cập nhật giáo án mới trong thời gian tới."
          });
        } else {
          scheduleBox.innerHTML = '<div class="activity-list">' + plans.slice(0, 4).map(function (p) {
            return (
              '<div class="activity-item">' +
                '<span class="activity-dot"></span>' +
                '<div class="activity-content">' +
                  '<div class="flex-between flex-wrap">' +
                    '<span class="activity-title">' + window.SportCoach.escapeHtml(p.sportName) + " · Tuần " + window.SportCoach.escapeHtml(p.week) + "</span>" +
                    '<span class="badge badge-primary">' + window.SportCoach.escapeHtml(p.durationMinutes) + " phút</span>" +
                  "</div>" +
                  '<p class="activity-desc">' + window.SportCoach.escapeHtml(p.title) + "</p>" +
                "</div>" +
              "</div>"
            );
          }).join("") + "</div>";
        }

        if (pendingLogs.length === 0) {
          window.SportCoach.renderEmptyState(pendingBox, {
            title: "Không còn bài tập tồn đọng",
            description: "Bạn đã hoàn thành các nhật ký tập luyện gần đây.",
            actionText: "Ghi buổi tập mới",
            onAction: function () {
              window.location.href = "student-training-log.html";
            }
          });
        } else {
          pendingBox.innerHTML = '<div class="activity-list">' + pendingLogs.map(function (l) {
            return (
              '<div class="activity-item">' +
                '<span class="activity-dot dot-warning"></span>' +
                '<div class="activity-content">' +
                  '<div class="flex-between flex-wrap">' +
                    '<span class="activity-title">' + window.SportCoach.escapeHtml(l.sportName) + "</span>" +
                    '<span class="badge badge-pending">Chờ chấm</span>' +
                  "</div>" +
                  '<p class="activity-desc">' + window.SportCoach.escapeHtml(l.summary) + "</p>" +
                  '<p class="activity-time">' + window.SportCoach.escapeHtml(l.practiceDate) + " · " + window.SportCoach.escapeHtml(l.durationMinutes) + " phút</p>" +
                "</div>" +
              "</div>"
            );
          }).join("") + "</div>";
        }

        if (displayScores.length === 0) {
          window.SportCoach.renderEmptyState(scoresBox, {
            title: "Chưa có điểm kỹ thuật",
            description: "Hoàn thành nhật ký tập luyện để giáo viên chấm điểm kỹ thuật."
          });
        } else {
          scoresBox.innerHTML = '<div class="grade-summary-list">' + displayScores.slice(0, 4).map(function (s) {
            return (
              '<div class="grade-summary-item">' +
                "<div>" +
                  '<div class="activity-title">' + window.SportCoach.escapeHtml(s.sportName) + "</div>" +
                  '<div class="text-sm text-muted">' + window.SportCoach.escapeHtml(s.feedback || "Đã chấm kỹ thuật") + "</div>" +
                "</div>" +
                '<span class="badge badge-completed">' + window.SportCoach.escapeHtml(s.totalScore) + " / 10</span>" +
              "</div>"
            );
          }).join("") + "</div>";
        }

        const notifications = window.SportCoachAPI.getNotifications().slice(0, 4);
        if (notifications.length === 0) {
          window.SportCoach.renderEmptyState(notifBox, {
            title: "Chưa có thông báo mới",
            description: "Hệ thống sẽ gửi nhắc nhở khi có giáo án hoặc điểm mới."
          });
        } else {
          notifBox.innerHTML = '<div class="activity-list">' + notifications.map(function (n) {
            return (
              '<div class="activity-item">' +
                '<span class="activity-dot ' + (n.read ? "dot-info" : "dot-accent") + '"></span>' +
                '<div class="activity-content">' +
                  '<div class="activity-title">' + window.SportCoach.escapeHtml(n.title) + "</div>" +
                  '<p class="activity-desc">' + window.SportCoach.escapeHtml(n.message) + "</p>" +
                "</div>" +
              "</div>"
            );
          }).join("") + "</div>";
        }
      } catch (err) {
        window.SportCoach.renderErrorState(scheduleBox, {
          title: "Không thể tải tổng quan học tập",
          onRetry: function () {
            loadDashboard(false);
          }
        });
      }
    }

    document.getElementById("studentDashRefreshBtn").addEventListener("click", function () {
      loadDashboard(false);
    });
    document.getElementById("studentDashErrorBtn").addEventListener("click", function () {
      loadDashboard(true);
    });

    loadDashboard(false);
  }

  async function initStudentLessonView() {
    const infoContainer = document.getElementById("lessonPlanInfoContainer");
    const planSelect = document.getElementById("lessonPlanSelect");
    const courtSvg = document.getElementById("courtSvgCanvas");
    const courtWrapper = document.getElementById("courtSvgWrapper");
    const courtTooltip = document.getElementById("courtSvgTooltip");
    if (!infoContainer || !planSelect || !courtSvg || !courtWrapper || !courtTooltip) {
      return;
    }

    let currentSec = 0;
    let playbackSpeed = 1;
    let videoTimer = null;
    const totalDuration = 40;

    function updateVideoUI() {
      const clamped = Math.max(0, Math.min(totalDuration, currentSec));
      const phaseIndex = Math.min(3, Math.floor(clamped / 10));
      const phase = VIDEO_PHASES[phaseIndex];

      document.getElementById("videoPhaseBadge").textContent = "Giai đoạn " + (phaseIndex + 1) + "/4";
      document.getElementById("videoPhaseTitle").textContent = phase.title;
      document.getElementById("videoPhaseDesc").textContent = phase.desc;
      document.getElementById("videoTimeText").textContent =
        formatSecondsToClock(clamped) + " / " + formatSecondsToClock(totalDuration);
      document.getElementById("videoTimelineFill").style.width = ((clamped / totalDuration) * 100) + "%";

      document.querySelectorAll(".phase-btn").forEach(function (btn) {
        btn.classList.toggle("is-active", Number(btn.getAttribute("data-phase")) === phaseIndex);
      });
    }

    function stopVideo() {
      if (videoTimer) {
        window.clearInterval(videoTimer);
        videoTimer = null;
      }
      document.getElementById("videoPlayPauseBtn").textContent = "Play";
    }

    function startVideo() {
      stopVideo();
      document.getElementById("videoPlayPauseBtn").textContent = "Pause";
      const intervalMs = Math.round(1000 / playbackSpeed);
      videoTimer = window.setInterval(function () {
        currentSec += 1;
        if (currentSec >= totalDuration) {
          currentSec = totalDuration;
          updateVideoUI();
          stopVideo();
          return;
        }
        updateVideoUI();
      }, intervalMs);
    }

    document.getElementById("videoPlayPauseBtn").addEventListener("click", function () {
      if (videoTimer) {
        stopVideo();
      } else {
        if (currentSec >= totalDuration) {
          currentSec = 0;
        }
        startVideo();
      }
    });

    document.getElementById("videoResetBtn").addEventListener("click", function () {
      stopVideo();
      currentSec = 0;
      updateVideoUI();
    });

    document.querySelectorAll(".speed-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        playbackSpeed = Number(btn.getAttribute("data-speed")) || 1;
        document.getElementById("videoSpeedBadge").textContent = playbackSpeed + "x";
        document.querySelectorAll(".speed-btn").forEach(function (b) {
          b.classList.remove("is-active");
        });
        btn.classList.add("is-active");
        if (videoTimer) {
          startVideo();
        }
      });
    });

    document.querySelectorAll(".phase-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.getAttribute("data-phase"));
        currentSec = VIDEO_PHASES[idx] ? VIDEO_PHASES[idx].startSec : 0;
        updateVideoUI();
      });
    });

    function bindSvgHotspotInteractions() {
      const noteEl = document.getElementById("courtActiveNote");
      courtWrapper.querySelectorAll(".svg-hotspot").forEach(function (spot) {
        function showTooltip() {
          const title = spot.getAttribute("data-tooltip-title") || "";
          const desc = spot.getAttribute("data-tooltip") || "";
          courtTooltip.innerHTML = '<span class="svg-tooltip-title">' + window.SportCoach.escapeHtml(title) + "</span>" +
            window.SportCoach.escapeHtml(desc);
          const wrapRect = courtWrapper.getBoundingClientRect();
          const spotRect = spot.getBoundingClientRect();
          courtTooltip.style.left = (spotRect.left - wrapRect.left + spotRect.width / 2) + "px";
          courtTooltip.style.top = (spotRect.top - wrapRect.top) + "px";
          courtTooltip.classList.add("is-visible");
          if (noteEl) {
            noteEl.textContent = title + ": " + desc;
          }
        }
        function hideTooltip() {
          courtTooltip.classList.remove("is-visible");
        }
        spot.addEventListener("mouseenter", showTooltip);
        spot.addEventListener("focus", showTooltip);
        spot.addEventListener("click", showTooltip);
        spot.addEventListener("mouseleave", hideTooltip);
        spot.addEventListener("blur", hideTooltip);
      });
    }

    function renderCourtDiagram(courtType) {
      const diagram = COURT_DIAGRAMS[courtType] || COURT_DIAGRAMS.badminton;
      courtSvg.innerHTML = diagram.svg;
      courtTooltip.classList.remove("is-visible");
      document.getElementById("courtActiveNote").textContent = diagram.note;
      document.querySelectorAll(".court-tab-btn").forEach(function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-court") === courtType);
      });
      bindSvgHotspotInteractions();
    }

    document.querySelectorAll(".court-tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderCourtDiagram(btn.getAttribute("data-court"));
      });
    });

    function renderFlashcards() {
      const grid = document.getElementById("studentFlashcardGrid");
      grid.innerHTML = FLASHCARDS.map(function (card) {
        return (
          '<div class="flashcard" tabindex="0" role="button" aria-label="Lật thẻ flashcard ' + window.SportCoach.escapeHtml(card.sport) + '">' +
            '<div class="flashcard-inner">' +
              '<div class="flashcard-front">' +
                '<span class="flashcard-label">' + window.SportCoach.escapeHtml(card.sport) + " · Câu hỏi</span>" +
                '<h3 class="flashcard-title">' + window.SportCoach.escapeHtml(card.front) + "</h3>" +
                '<span class="flashcard-hint">Nhấn để xem đáp án kỹ thuật</span>' +
              "</div>" +
              '<div class="flashcard-back">' +
                '<span class="flashcard-label">' + window.SportCoach.escapeHtml(card.sport) + " · Ghi nhớ chuẩn</span>" +
                '<h3 class="flashcard-title">' + window.SportCoach.escapeHtml(card.back) + "</h3>" +
                '<span class="flashcard-hint">Nhấn lần nữa để quay lại</span>' +
              "</div>" +
            "</div>" +
          "</div>"
        );
      }).join("");

      grid.querySelectorAll(".flashcard").forEach(function (cardEl) {
        cardEl.addEventListener("click", function () {
          cardEl.classList.toggle("is-flipped");
        });
        cardEl.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            cardEl.classList.toggle("is-flipped");
          }
        });
      });
    }

    function renderQuiz() {
      const quizList = document.getElementById("studentQuizList");
      quizList.innerHTML = QUIZ_QUESTIONS.map(function (q, idx) {
        const optionsHtml = q.options.map(function (opt, optIdx) {
          return (
            '<label class="quiz-option">' +
              '<input type="radio" name="' + q.id + '" value="' + optIdx + '">' +
              "<span>" + window.SportCoach.escapeHtml(opt) + "</span>" +
            "</label>"
          );
        }).join("");

        return (
          '<div class="quiz-item">' +
            '<p style="font-weight:700;">Câu ' + (idx + 1) + " (" + window.SportCoach.escapeHtml(q.sport) + "): " + window.SportCoach.escapeHtml(q.question) + "</p>" +
            optionsHtml +
          "</div>"
        );
      }).join("");
    }

    document.getElementById("studentQuizForm").addEventListener("submit", function (event) {
      event.preventDefault();
      let correctCount = 0;
      let answeredCount = 0;

      QUIZ_QUESTIONS.forEach(function (q) {
        const selected = document.querySelector('input[name="' + q.id + '"]:checked');
        if (selected) {
          answeredCount += 1;
          if (Number(selected.value) === q.answer) {
            correctCount += 1;
          }
        }
      });

      if (answeredCount < QUIZ_QUESTIONS.length) {
        window.SportCoach.showToast("Vui lòng chọn đáp án cho đủ " + QUIZ_QUESTIONS.length + " câu hỏi.", "warning");
        return;
      }

      const badge = document.getElementById("quizResultBadge");
      badge.textContent = "Đúng " + correctCount + "/" + QUIZ_QUESTIONS.length + " câu";
      badge.className = correctCount >= 3 ? "badge badge-completed" : "badge badge-warning";

      const feedbackBox = document.getElementById("quizFeedbackBox");
      feedbackBox.classList.remove("hidden");
      feedbackBox.innerHTML =
        '<div class="advice-banner" style="margin-top:0;">' +
          "<strong>Kết quả trắc nghiệm: " + correctCount + "/" + QUIZ_QUESTIONS.length + " câu đúng.</strong> " +
          (correctCount === QUIZ_QUESTIONS.length
            ? "Xuất sắc! Bạn đã nắm vững các lỗi kỹ thuật cần tránh."
            : "Hãy lật lại các thẻ Flashcard ở trên để ôn kỹ hơn những động tác còn nhầm lẫn.") +
        "</div>";
      window.SportCoach.showToast("Đã chấm điểm trắc nghiệm: " + correctCount + "/" + QUIZ_QUESTIONS.length + "!", "success");
    });

    document.getElementById("quizResetBtn").addEventListener("click", function () {
      document.getElementById("studentQuizForm").reset();
      document.getElementById("quizFeedbackBox").classList.add("hidden");
      const badge = document.getElementById("quizResultBadge");
      badge.textContent = "Chưa nộp bài";
      badge.className = "badge badge-info";
    });

    async function loadLessonPlans(simulateError) {
      window.SportCoach.renderLoadingState(infoContainer, "Đang tải giáo án tuần...");
      if (simulateError) {
        window.setTimeout(function () {
          window.SportCoach.renderErrorState(infoContainer, {
            title: "Không thể tải giáo án tuần",
            onRetry: function () {
              loadLessonPlans(false);
            }
          });
        }, 350);
        return;
      }

      try {
        const plans = await window.SportCoachAPI.getAll("lessonPlans");
        if (plans.length === 0) {
          window.SportCoach.renderEmptyState(infoContainer, {
            title: "Chưa có giáo án tuần nào",
            description: "Giáo viên chưa tạo giáo án tuần."
          });
          return;
        }

        planSelect.innerHTML = plans.map(function (p) {
          return '<option value="' + window.SportCoach.escapeHtml(p.id) + '">' +
            window.SportCoach.escapeHtml(p.sportName + " - " + p.title) + "</option>";
        }).join("");

        function displaySelectedPlan() {
          const plan = plans.find(function (p) {
            return String(p.id) === String(planSelect.value);
          }) || plans[0];
          infoContainer.innerHTML =
            '<article class="card">' +
              '<div class="card-header">' +
                "<div>" +
                  '<h2 class="card-title">' + window.SportCoach.escapeHtml(plan.title) + "</h2>" +
                  '<p class="card-subtitle">' + window.SportCoach.escapeHtml(plan.sportName) + " · Khối " + window.SportCoach.escapeHtml(plan.grade) + " · " + window.SportCoach.escapeHtml(plan.durationMinutes) + " phút</p>" +
                "</div>" +
                '<span class="badge badge-active">Đang học</span>' +
              "</div>" +
              '<div class="card-body"><p class="text-sm text-muted">' + window.SportCoach.escapeHtml(plan.objectives) + "</p></div>" +
            "</article>";

          document.getElementById("videoMoveSubtitle").textContent = "Bài học: " + plan.sportName + " — " + plan.title;
          renderCourtDiagram(plan.courtType || "badminton");
        }

        planSelect.addEventListener("change", displaySelectedPlan);
        displaySelectedPlan();
      } catch (err) {
        window.SportCoach.renderErrorState(infoContainer, {
          title: "Lỗi kết nối giáo án",
          onRetry: function () {
            loadLessonPlans(false);
          }
        });
      }
    }

    document.getElementById("lessonViewErrorBtn").addEventListener("click", function () {
      loadLessonPlans(true);
    });

    updateVideoUI();
    renderFlashcards();
    renderQuiz();
    loadLessonPlans(false);
  }

  function buildFitnessAdvice(sportName, durationMinutes, metricValue) {
    if (durationMinutes < 15) {
      return "Thời lượng " + durationMinutes + " phút khá ngắn. Buổi tới bạn nên khởi động kỹ 5 phút và kéo dài phần tập " + sportName + " lên 25-35 phút.";
    }
    if (sportName === "Điền kinh" || metricValue >= 400) {
      return "Thành tích " + metricValue + "m/lượt trong " + durationMinutes + " phút rất tích cực! Nhớ giãn cơ bắp chân và bổ sung nước điện giải.";
    }
    if (durationMinutes >= 45) {
      return "Tuyệt vời! Bạn đã duy trì " + durationMinutes + " phút tập " + sportName + " đạt ngưỡng sức bền tốt. Hãy thả lỏng nhẹ 5 phút cuối buổi.";
    }
    return "Buổi tập " + sportName + " (" + durationMinutes + " phút, " + metricValue + " lượt/m) đạt chuẩn giáo án THPT. Tiếp tục duy trì đều đặn!";
  }

  async function initStudentTrainingLog() {
    const form = document.getElementById("trainingLogForm");
    const listContainer = document.getElementById("studentTrainingLogsContainer");
    const sportSelect = document.getElementById("logSportId");
    if (!form || !listContainer || !sportSelect) {
      return;
    }

    const session = window.SportCoach.getSession();
    const dateInput = document.getElementById("logDate");
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    let swSeconds = 0;
    let swTimer = null;
    const swDisplay = document.getElementById("stopwatchDisplay");

    document.getElementById("swStartBtn").addEventListener("click", function () {
      if (swTimer) {
        return;
      }
      swTimer = window.setInterval(function () {
        swSeconds += 1;
        swDisplay.textContent = formatStopwatch(swSeconds);
      }, 1000);
    });

    document.getElementById("swPauseBtn").addEventListener("click", function () {
      if (swTimer) {
        window.clearInterval(swTimer);
        swTimer = null;
      }
    });

    document.getElementById("swResetBtn").addEventListener("click", function () {
      if (swTimer) {
        window.clearInterval(swTimer);
        swTimer = null;
      }
      swSeconds = 0;
      swDisplay.textContent = "00:00:00";
    });

    document.getElementById("swApplyBtn").addEventListener("click", function () {
      const minutes = Math.max(1, Math.round(swSeconds / 60));
      document.getElementById("logDuration").value = String(minutes);
      window.SportCoach.showToast("Đã áp dụng " + minutes + " phút từ đồng hồ bấm giờ.", "info");
    });

    let allSports = [];
    let allLogs = [];

    function resetEditMode() {
      document.getElementById("logEditId").value = "";
      document.getElementById("logFormTitle").textContent = "Ghi nhật ký buổi tập mới";
      document.getElementById("logFormModeBadge").textContent = "Tạo mới";
      document.getElementById("logSubmitBtn").textContent = "Lưu nhật ký tập luyện";
      document.getElementById("logCancelEditBtn").classList.add("hidden");
      form.reset();
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    document.getElementById("logCancelEditBtn").addEventListener("click", resetEditMode);

    function renderLogsList() {
      const myLogs = allLogs.filter(function (l) {
        return String(l.studentId) === String(session.id);
      });
      const displayLogs = myLogs.length > 0 ? myLogs : allLogs.slice(0, 4);

      if (displayLogs.length === 0) {
        window.SportCoach.renderEmptyState(listContainer, {
          title: "Chưa có nhật ký luyện tập nào",
          description: "Hãy bấm giờ và lưu buổi tập đầu tiên của bạn ở cột bên trái."
        });
        return;
      }

      const rowsHtml = displayLogs.map(function (log) {
        const badgeClass = log.status === "completed" ? "badge-completed" : "badge-pending";
        const badgeText = log.status === "completed" ? "Đã chấm" : "Chờ chấm";
        const metricLabel = log.metricValue ? " · " + log.metricValue + " m/lượt" : "";
        return (
          '<div class="activity-item">' +
            '<span class="activity-dot ' + (log.status === "completed" ? "" : "dot-warning") + '"></span>' +
            '<div class="activity-content">' +
              '<div class="flex-between flex-wrap">' +
                '<span class="activity-title">' + window.SportCoach.escapeHtml(log.sportName) + " · " + window.SportCoach.escapeHtml(log.durationMinutes) + " phút" + window.SportCoach.escapeHtml(metricLabel) + "</span>" +
                '<div class="flex-between" style="gap:0.4rem;">' +
                  '<span class="badge ' + badgeClass + '">' + badgeText + "</span>" +
                  '<button type="button" class="btn btn-outline btn-sm edit-log-btn" data-log-id="' + window.SportCoach.escapeHtml(log.id) + '">Sửa</button>' +
                "</div>" +
              "</div>" +
              '<p class="activity-desc">' + window.SportCoach.escapeHtml(log.summary) + "</p>" +
              '<p class="activity-time">Ngày: ' + window.SportCoach.escapeHtml(log.practiceDate) + "</p>" +
            "</div>" +
          "</div>"
        );
      }).join("");

      listContainer.innerHTML = '<div class="activity-list">' + rowsHtml + "</div>";
      listContainer.querySelectorAll(".edit-log-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-log-id");
          const target = allLogs.find(function (l) {
            return String(l.id) === String(id);
          });
          if (!target) {
            return;
          }
          document.getElementById("logEditId").value = target.id;
          document.getElementById("logSportId").value = target.sportId || "";
          document.getElementById("logDate").value = target.practiceDate || new Date().toISOString().slice(0, 10);
          document.getElementById("logMetricValue").value = target.metricValue || 30;
          document.getElementById("logDuration").value = target.durationMinutes || 30;
          document.getElementById("logSummary").value = target.summary || "";
          document.getElementById("logSelfNote").value = target.selfNote || "";
          document.getElementById("logFormTitle").textContent = "Chỉnh sửa nhật ký buổi tập";
          document.getElementById("logFormModeBadge").textContent = "Đang sửa";
          document.getElementById("logSubmitBtn").textContent = "Cập nhật buổi tập";
          document.getElementById("logCancelEditBtn").classList.remove("hidden");
        });
      });
    }

    async function loadLogsData(simulateError) {
      window.SportCoach.renderLoadingState(listContainer, "Đang tải lịch sử luyện tập...");
      if (simulateError) {
        window.setTimeout(function () {
          window.SportCoach.renderErrorState(listContainer, {
            title: "Lỗi tải nhật ký luyện tập",
            onRetry: function () {
              loadLogsData(false);
            }
          });
        }, 350);
        return;
      }

      try {
        const results = await Promise.all([
          window.SportCoachAPI.getAll("sports"),
          window.SportCoachAPI.getAll("trainingLogs")
        ]);
        allSports = results[0];
        allLogs = results[1];
        sportSelect.innerHTML = '<option value="">-- Chọn môn học --</option>' +
          allSports.map(function (s) {
            return '<option value="' + window.SportCoach.escapeHtml(s.id) + '">' + window.SportCoach.escapeHtml(s.name) + "</option>";
          }).join("");
        renderLogsList();
      } catch (err) {
        window.SportCoach.renderErrorState(listContainer, {
          title: "Không thể tải danh sách nhật ký",
          onRetry: function () {
            loadLogsData(false);
          }
        });
      }
    }

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const editId = document.getElementById("logEditId").value;
      const sportId = sportSelect.value;
      const practiceDate = dateInput.value;
      const metricValue = Number(document.getElementById("logMetricValue").value);
      const durationMinutes = Number(document.getElementById("logDuration").value);
      const summary = document.getElementById("logSummary").value.trim();
      const selfNote = document.getElementById("logSelfNote").value.trim();

      const sportErr = !sportId;
      const dateErr = !practiceDate;
      const metricErr = Number.isNaN(metricValue) || metricValue < 1 || metricValue > 20000;
      const durationErr = Number.isNaN(durationMinutes) || durationMinutes < 1 || durationMinutes > 240;
      const summaryErr = summary.length < 8;

      document.getElementById("logSportGroup").classList.toggle("has-error", sportErr);
      document.getElementById("logSportError").classList.toggle("hidden", !sportErr);
      document.getElementById("logDateGroup").classList.toggle("has-error", dateErr);
      document.getElementById("logDateError").classList.toggle("hidden", !dateErr);
      document.getElementById("logMetricGroup").classList.toggle("has-error", metricErr);
      document.getElementById("logMetricError").classList.toggle("hidden", !metricErr);
      document.getElementById("logDurationGroup").classList.toggle("has-error", durationErr);
      document.getElementById("logDurationError").classList.toggle("hidden", !durationErr);
      document.getElementById("logSummaryGroup").classList.toggle("has-error", summaryErr);
      document.getElementById("logSummaryError").classList.toggle("hidden", !summaryErr);

      if (sportErr || dateErr || metricErr || durationErr || summaryErr) {
        window.SportCoach.showToast("Vui lòng kiểm tra lại dữ liệu buổi tập.", "error");
        return;
      }

      const selectedSport = allSports.find(function (s) {
        return String(s.id) === String(sportId);
      });
      const sportName = selectedSport ? selectedSport.name : "Thể dục";

      try {
        if (editId) {
          const updated = await window.SportCoachAPI.patch("trainingLogs", editId, {
            sportId: sportId,
            sportName: sportName,
            practiceDate: practiceDate,
            metricValue: metricValue,
            durationMinutes: durationMinutes,
            summary: summary,
            selfNote: selfNote
          });
          allLogs = allLogs.map(function (item) {
            return String(item.id) === String(editId) ? updated : item;
          });
          window.SportCoach.showToast("Đã cập nhật nhật ký buổi tập!", "success");
        } else {
          const created = await window.SportCoachAPI.create("trainingLogs", {
            studentId: session.id,
            studentName: session.name,
            className: session.className || "10A1",
            grade: session.grade || "10",
            sportId: sportId,
            sportName: sportName,
            lessonPlanId: "LP-001",
            practiceDate: practiceDate,
            metricValue: metricValue,
            durationMinutes: durationMinutes,
            summary: summary,
            selfNote: selfNote,
            status: "pending"
          });
          allLogs.unshift(created);
          window.SportCoach.showToast("Đã lưu nhật ký luyện tập mới!", "success");
        }

        const adviceBox = document.getElementById("logAutoAdviceBox");
        adviceBox.innerHTML = "<strong>Lời khuyên thể lực tự động:</strong> " +
          window.SportCoach.escapeHtml(buildFitnessAdvice(sportName, durationMinutes, metricValue));
        adviceBox.classList.remove("hidden");

        resetEditMode();
        renderLogsList();
      } catch (err) {
        window.SportCoach.showToast("Không thể lưu nhật ký luyện tập.", "error");
      }
    });

    document.getElementById("logReloadBtn").addEventListener("click", function () {
      loadLogsData(false);
    });
    document.getElementById("trainingLogErrorBtn").addEventListener("click", function () {
      loadLogsData(true);
    });

    loadLogsData(false);
  }

  function drawBarChartCanvas(canvas, labels, values) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const padLeft = 52;
    const padRight = 24;
    const padTop = 28;
    const padBottom = 42;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;
    const maxVal = Math.max(10, Math.max.apply(null, values) * 1.2);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#64748b";

    for (let i = 0; i <= 4; i += 1) {
      const y = padTop + (chartH * i) / 4;
      const tickVal = Math.round(maxVal * (1 - i / 4));
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.fillText(String(tickVal), 10, y + 4);
    }

    const slotW = chartW / labels.length;
    const barW = Math.min(44, slotW * 0.52);

    labels.forEach(function (label, idx) {
      const val = values[idx];
      const barH = (val / maxVal) * chartH;
      const x = padLeft + slotW * idx + (slotW - barW) / 2;
      const y = padTop + chartH - barH;

      ctx.fillStyle = "#059669";
      ctx.fillRect(x, y, barW, barH);

      ctx.fillStyle = "#0f172a";
      ctx.textAlign = "center";
      ctx.fillText(String(val) + "p", x + barW / 2, y - 6);
      ctx.fillStyle = "#475569";
      ctx.fillText(label, x + barW / 2, height - 16);
    });
    ctx.textAlign = "left";
  }

  function drawLineChartCanvas(canvas, labels, values) {
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const padLeft = 56;
    const padRight = 24;
    const padTop = 28;
    const padBottom = 42;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;
    const maxVal = Math.max(10, Math.max.apply(null, values) * 1.2);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.font = "12px sans-serif";
    ctx.fillStyle = "#64748b";

    for (let i = 0; i <= 4; i += 1) {
      const y = padTop + (chartH * i) / 4;
      const tickVal = Math.round(maxVal * (1 - i / 4));
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
      ctx.fillText(String(tickVal), 8, y + 4);
    }

    const points = labels.map(function (label, idx) {
      const x = labels.length === 1
        ? padLeft + chartW / 2
        : padLeft + (chartW * idx) / (labels.length - 1);
      const y = padTop + chartH - (values[idx] / maxVal) * chartH;
      return { x: x, y: y, label: label, value: values[idx] };
    });

    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    ctx.beginPath();
    points.forEach(function (pt, idx) {
      if (idx === 0) {
        ctx.moveTo(pt.x, pt.y);
      } else {
        ctx.lineTo(pt.x, pt.y);
      }
    });
    ctx.stroke();

    ctx.textAlign = "center";
    points.forEach(function (pt) {
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.fillText(String(pt.value), pt.x, pt.y - 10);
      ctx.fillStyle = "#475569";
      ctx.fillText(pt.label, pt.x, height - 16);
    });
    ctx.textAlign = "left";
  }

  async function initStudentProgress() {
    const sportFilter = document.getElementById("progressSportFilter");
    const resetBtn = document.getElementById("progressResetFilterBtn");
    const summaryGrid = document.getElementById("progressSummaryGrid");
    const stateContainer = document.getElementById("progressStateContainer");
    const chartsGrid = document.getElementById("progressChartsGrid");
    const barCanvas = document.getElementById("durationBarCanvas");
    const lineCanvas = document.getElementById("performanceLineCanvas");

    if (!sportFilter || !summaryGrid || !stateContainer || !chartsGrid || !barCanvas || !lineCanvas) {
      return;
    }

    let allSports = [];
    let allLogs = [];

    function renderCharts() {
      const selectedSportId = sportFilter.value;
      const filteredLogs = selectedSportId === "all"
        ? allLogs
        : allLogs.filter(function (l) {
            return String(l.sportId) === String(selectedSportId);
          });

      if (filteredLogs.length === 0) {
        chartsGrid.classList.add("hidden");
        summaryGrid.innerHTML = "";
        window.SportCoach.renderEmptyState(stateContainer, {
          title: "Chưa có dữ liệu tiến độ cho môn đã chọn",
          description: "Hãy ghi thêm buổi tập cho môn này hoặc chọn 'Tất cả 7 môn thể thao'.",
          actionText: "Xem tất cả 7 môn",
          onAction: function () {
            sportFilter.value = "all";
            renderCharts();
          }
        });
        return;
      }

      stateContainer.innerHTML = "";
      chartsGrid.classList.remove("hidden");

      const totalMinutes = filteredLogs.reduce(function (sum, l) {
        return sum + Number(l.durationMinutes || 0);
      }, 0);
      const totalMetric = filteredLogs.reduce(function (sum, l) {
        return sum + Number(l.metricValue || 25);
      }, 0);

      summaryGrid.innerHTML =
        '<article class="stat-card"><span class="stat-label">Tổng số buổi tập</span><div class="stat-value">' + filteredLogs.length + '</div><div class="stat-meta">Theo bộ lọc hiện tại</div></article>' +
        '<article class="stat-card stat-secondary"><span class="stat-label">Tổng thời gian tập</span><div class="stat-value">' + totalMinutes + ' phút</div><div class="stat-meta">Tích lũy các tuần</div></article>' +
        '<article class="stat-card stat-accent"><span class="stat-label">Tổng quãng / lượt kỹ thuật</span><div class="stat-value">' + totalMetric + '</div><div class="stat-meta">Mét chạy hoặc lượt đạt chuẩn</div></article>';

      const weekBuckets = [
        { label: "Tuần 9", minutes: 0, metric: 0 },
        { label: "Tuần 10", minutes: 0, metric: 0 },
        { label: "Tuần 11", minutes: 0, metric: 0 },
        { label: "Tuần 12", minutes: 0, metric: 0 }
      ];

      filteredLogs.forEach(function (log, idx) {
        const bucket = weekBuckets[idx % weekBuckets.length];
        bucket.minutes += Number(log.durationMinutes || 30);
        bucket.metric += Number(log.metricValue || 25);
      });

      drawBarChartCanvas(
        barCanvas,
        weekBuckets.map(function (b) { return b.label; }),
        weekBuckets.map(function (b) { return b.minutes; })
      );
      drawLineChartCanvas(
        lineCanvas,
        weekBuckets.map(function (b) { return b.label; }),
        weekBuckets.map(function (b) { return b.metric; })
      );
    }

    async function loadProgressData(simulateError) {
      chartsGrid.classList.add("hidden");
      window.SportCoach.renderLoadingState(stateContainer, "Đang tổng hợp dữ liệu tiến độ thể lực...");

      if (simulateError) {
        window.setTimeout(function () {
          summaryGrid.innerHTML = "";
          window.SportCoach.renderErrorState(stateContainer, {
            title: "Lỗi tải biểu đồ tiến độ",
            onRetry: function () {
              loadProgressData(false);
            }
          });
        }, 350);
        return;
      }

      try {
        const results = await Promise.all([
          window.SportCoachAPI.getAll("sports"),
          window.SportCoachAPI.getAll("trainingLogs")
        ]);
        allSports = results[0];
        allLogs = results[1];
        sportFilter.innerHTML = '<option value="all">Tất cả 7 môn thể thao</option>' +
          allSports.map(function (s) {
            return '<option value="' + window.SportCoach.escapeHtml(s.id) + '">' + window.SportCoach.escapeHtml(s.name) + "</option>";
          }).join("");
        renderCharts();
      } catch (err) {
        window.SportCoach.renderErrorState(stateContainer, {
          title: "Không thể tải dữ liệu tiến độ",
          onRetry: function () {
            loadProgressData(false);
          }
        });
      }
    }

    sportFilter.addEventListener("change", renderCharts);
    resetBtn.addEventListener("click", function () {
      sportFilter.value = "all";
      renderCharts();
    });
    document.getElementById("progressErrorBtn").addEventListener("click", function () {
      loadProgressData(true);
    });

    loadProgressData(false);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body ? document.body.dataset.page : "";
    if (page === "student-dashboard") {
      initStudentDashboard();
    } else if (page === "student-lesson-view") {
      initStudentLessonView();
    } else if (page === "student-training-log") {
      initStudentTrainingLog();
    } else if (page === "student-progress") {
      initStudentProgress();
    }
  });
})();
