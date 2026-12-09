(function () {
  "use strict";

  const DEMO_ACCOUNTS = {
    student: {
      id: "HS-1001",
      name: "Nguyễn Gia Huy",
      email: "huy.ng10a1@sportcoach.edu.vn",
      role: "student",
      grade: "10",
      className: "10A1",
      specialty: "Bóng đá cơ bản",
      height: 168,
      weight: 56
    },
    teacher: {
      id: "GV-001",
      name: "Trần Minh Quân",
      email: "quan.tm@sportcoach.edu.vn",
      role: "teacher",
      grade: "10",
      className: "Tổ GDTC - Khối 10",
      specialty: "Điền kinh, Bóng đá cơ bản",
      height: 174,
      weight: 68
    },
    admin: {
      id: "ADM-001",
      name: "Nguyễn Quản Trị",
      email: "admin@sportcoach.edu.vn",
      role: "admin",
      grade: "",
      className: "Ban Giám Hiệu",
      specialty: "Quản lý hệ thống GDTC",
      height: 170,
      weight: 65
    }
  };

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function setFieldError(groupId, errorId, hasError, message) {
    const group = document.getElementById(groupId);
    const errorEl = document.getElementById(errorId);
    if (group) {
      group.classList.toggle("has-error", Boolean(hasError));
    }
    if (errorEl) {
      if (message) {
        errorEl.textContent = message;
      }
      errorEl.classList.toggle("hidden", !hasError);
    }
  }

  function showBoxAlert(boxId, message, type) {
    const box = document.getElementById(boxId);
    if (!box) {
      return;
    }
    const bg = type === "success" ? "var(--color-primary-soft)" : "#fee2e2";
    const color = type === "success" ? "var(--color-primary-text)" : "#991b1b";
    const border = type === "success" ? "var(--color-primary)" : "#ef4444";
    box.style.backgroundColor = bg;
    box.style.color = color;
    box.style.border = "1px solid " + border;
    box.style.padding = "0.75rem 0.95rem";
    box.style.borderRadius = "var(--radius-sm)";
    box.style.fontSize = "0.88rem";
    box.textContent = message;
    box.classList.remove("hidden");
  }

  function initLoginPage() {
    const form = document.getElementById("loginForm");
    if (!form) {
      return;
    }

    const quickBtns = document.querySelectorAll(".quick-login-btn");
    quickBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const role = btn.getAttribute("data-role");
        const account = DEMO_ACCOUNTS[role];
        if (!account) {
          return;
        }
        window.SportCoach.setSession(account);
        window.SportCoach.showToast("Đăng nhập nhanh vai trò " + window.SportCoach.ROLE_LABELS[role] + " thành công.", "success");
        window.setTimeout(function () {
          window.location.href = window.SportCoach.getRoleHomeUrl(role);
        }, 450);
      });
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      const emailInvalid = !isValidEmail(email);
      const passInvalid = password.length < 6;
      setFieldError("loginEmailGroup", "loginEmailError", emailInvalid);
      setFieldError("loginPasswordGroup", "loginPasswordError", passInvalid);

      if (emailInvalid || passInvalid) {
        window.SportCoach.showToast("Vui lòng kiểm tra lại email và mật khẩu.", "error");
        return;
      }

      const submitBtn = document.getElementById("loginSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Đang kiểm tra...";

      try {
        const users = await window.SportCoachAPI.getAll("users");
        const found = users.find(function (u) {
          return String(u.email).toLowerCase() === email.toLowerCase();
        });

        if (!found) {
          showBoxAlert("loginAlertBox", "Không tìm thấy tài khoản với email này. Bạn có thể dùng đăng nhập nhanh bên dưới.", "error");
          window.SportCoach.showToast("Email chưa được đăng ký trong hệ thống.", "error");
          return;
        }

        if (found.status === "disabled") {
          showBoxAlert("loginAlertBox", "Tài khoản này đang bị tạm khóa. Vui lòng liên hệ quản trị viên.", "error");
          return;
        }

        if (found.password && found.password !== password) {
          showBoxAlert("loginAlertBox", "Mật khẩu không chính xác. Vui lòng thử lại.", "error");
          return;
        }

        window.SportCoach.setSession(found);
        window.SportCoach.showToast("Đăng nhập thành công! Chào mừng " + found.name + ".", "success");
        window.setTimeout(function () {
          window.location.href = window.SportCoach.getRoleHomeUrl(found.role);
        }, 500);
      } catch (err) {
        showBoxAlert("loginAlertBox", "Không thể kết nối dữ liệu đăng nhập. Vui lòng thử lại.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Đăng nhập";
      }
    });
  }

  function initRegisterPage() {
    const form = document.getElementById("registerForm");
    if (!form) {
      return;
    }

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const role = document.getElementById("regRole").value;
      const email = document.getElementById("regEmail").value.trim();
      const grade = document.getElementById("regGrade").value;
      const className = document.getElementById("regClassName").value.trim();
      const password = document.getElementById("regPassword").value;
      const confirmPassword = document.getElementById("regConfirmPassword").value;

      const nameErr = name.length < 2;
      const emailErr = !isValidEmail(email);
      const gradeErr = !["10", "11", "12"].includes(grade);
      const classErr = className.length < 2;
      const passErr = password.length < 6;
      const confirmErr = confirmPassword !== password || confirmPassword.length === 0;

      setFieldError("regNameGroup", "regNameError", nameErr);
      setFieldError("regEmailGroup", "regEmailError", emailErr);
      setFieldError("regGradeGroup", "regGradeError", gradeErr);
      setFieldError("regClassGroup", "regClassError", classErr);
      setFieldError("regPasswordGroup", "regPasswordError", passErr);
      setFieldError("regConfirmGroup", "regConfirmError", confirmErr);

      if (nameErr || emailErr || gradeErr || classErr || passErr || confirmErr) {
        window.SportCoach.showToast("Vui lòng điền đầy đủ thông tin hợp lệ.", "error");
        return;
      }

      const submitBtn = document.getElementById("registerSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Đang tạo tài khoản...";

      try {
        const users = await window.SportCoachAPI.getAll("users");
        const exists = users.some(function (u) {
          return String(u.email).toLowerCase() === email.toLowerCase();
        });
        if (exists) {
          showBoxAlert("registerAlertBox", "Email này đã tồn tại trong hệ thống. Vui lòng dùng email khác.", "error");
          return;
        }

        const prefix = role === "teacher" ? "GV-" : "HS-";
        const newUser = await window.SportCoachAPI.create("users", {
          id: prefix + Date.now().toString().slice(-4),
          name: name,
          email: email,
          password: password,
          role: role,
          grade: grade,
          className: className,
          specialty: "Cầu lông",
          height: 165,
          weight: 55,
          status: "active"
        });

        window.SportCoach.setSession(newUser);
        window.SportCoach.showToast("Đăng ký tài khoản thành công!", "success");
        window.setTimeout(function () {
          window.location.href = window.SportCoach.getRoleHomeUrl(newUser.role);
        }, 650);
      } catch (err) {
        showBoxAlert("registerAlertBox", "Đã xảy ra lỗi khi lưu tài khoản mới.", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Hoàn tất đăng ký";
      }
    });
  }

  function initForgotPasswordPage() {
    const step1Form = document.getElementById("forgotStep1Form");
    const step2Form = document.getElementById("forgotStep2Form");
    if (!step1Form || !step2Form) {
      return;
    }

    let matchedUser = null;
    const pill1 = document.getElementById("stepPill1");
    const pill2 = document.getElementById("stepPill2");

    function switchToStep(stepNumber) {
      if (stepNumber === 1) {
        step1Form.classList.remove("hidden");
        step2Form.classList.add("hidden");
        pill1.classList.add("is-active");
        pill2.classList.remove("is-active");
      } else {
        step1Form.classList.add("hidden");
        step2Form.classList.remove("hidden");
        pill1.classList.remove("is-active");
        pill2.classList.add("is-active");
      }
    }

    step1Form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const email = document.getElementById("forgotEmail").value.trim();
      const emailInvalid = !isValidEmail(email);
      setFieldError("forgotEmailGroup", "forgotEmailError", emailInvalid);
      if (emailInvalid) {
        return;
      }

      try {
        const users = await window.SportCoachAPI.getAll("users");
        const found = users.find(function (u) {
          return String(u.email).toLowerCase() === email.toLowerCase();
        });
        if (!found) {
          showBoxAlert("forgotAlertBox", "Không tìm thấy tài khoản khớp với email vừa nhập.", "error");
          return;
        }
        matchedUser = found;
        document.getElementById("forgotAlertBox").classList.add("hidden");
        document.getElementById("forgotVerifiedEmail").textContent = found.email;
        switchToStep(2);
        window.SportCoach.showToast("Đã xác minh email. Mời nhập mật khẩu mới.", "info");
      } catch (err) {
        showBoxAlert("forgotAlertBox", "Lỗi kiểm tra email trong hệ thống.", "error");
      }
    });

    document.getElementById("forgotBackBtn").addEventListener("click", function () {
      switchToStep(1);
    });

    step2Form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!matchedUser) {
        switchToStep(1);
        return;
      }

      const newPass = document.getElementById("forgotNewPassword").value;
      const confirmPass = document.getElementById("forgotConfirmPassword").value;
      const passInvalid = newPass.length < 6;
      const confirmInvalid = confirmPass !== newPass || confirmPass.length === 0;

      setFieldError("forgotNewPassGroup", "forgotNewPassError", passInvalid);
      setFieldError("forgotConfirmPassGroup", "forgotConfirmPassError", confirmInvalid);

      if (passInvalid || confirmInvalid) {
        window.SportCoach.showToast("Vui lòng kiểm tra lại mật khẩu mới.", "error");
        return;
      }

      try {
        await window.SportCoachAPI.patch("users", matchedUser.id, { password: newPass });
        showBoxAlert("forgotAlertBox", "Đặt lại mật khẩu thành công! Đang chuyển về trang đăng nhập...", "success");
        window.SportCoach.showToast("Mật khẩu đã được cập nhật.", "success");
        window.setTimeout(function () {
          window.location.href = "login.html";
        }, 900);
      } catch (err) {
        showBoxAlert("forgotAlertBox", "Không thể cập nhật mật khẩu mới.", "error");
      }
    });
  }

  function updateBmiPreview(heightCm, weightKg) {
    const bmiEl = document.getElementById("profBmiValue");
    const catEl = document.getElementById("profBmiCategory");
    const adviceEl = document.getElementById("profBmiAdvice");
    if (!bmiEl || !catEl || !adviceEl) {
      return;
    }

    const h = Number(heightCm) / 100;
    const w = Number(weightKg);
    if (!h || !w || h <= 0 || w <= 0) {
      bmiEl.textContent = "--";
      catEl.textContent = "--";
      return;
    }

    const bmi = Number((w / (h * h)).toFixed(1));
    bmiEl.textContent = String(bmi);

    if (bmi < 18.5) {
      catEl.textContent = "Thiếu cân";
      adviceEl.textContent = "Nên kết hợp bài tập sức mạnh nhẹ, bóng rổ hoặc cầu lông kèm chế độ dinh dưỡng đầy đủ.";
    } else if (bmi < 23) {
      catEl.textContent = "Bình thường";
      adviceEl.textContent = "Thể trạng cân đối! Duy trì 3-4 buổi tập mỗi tuần với các môn tốc độ và sức bền.";
    } else if (bmi < 25) {
      catEl.textContent = "Thừa cân nhẹ";
      adviceEl.textContent = "Tăng cường các bài chạy bền điền kinh, đá cầu hoặc thể dục nhịp điệu 30-45 phút/buổi.";
    } else {
      catEl.textContent = "Cần kiểm soát cân nặng";
      adviceEl.textContent = "Ưu tiên đi bộ nhanh, chạy chậm đều nhịp và thể dục nhịp điệu để giảm áp lực khớp.";
    }
  }

  async function initProfilePage() {
    const stateContainer = document.getElementById("profileStateContainer");
    const contentGrid = document.getElementById("profileContentGrid");
    if (!stateContainer || !contentGrid) {
      return;
    }

    const session = window.SportCoach.getSession();
    if (session.role === "guest") {
      contentGrid.classList.add("hidden");
      window.SportCoach.renderEmptyState(stateContainer, {
        title: "Bạn chưa đăng nhập tài khoản",
        description: "Vui lòng đăng nhập bằng tài khoản Học sinh, Giáo viên hoặc Quản trị viên để xem và cập nhật hồ sơ.",
        actionText: "Đi tới trang Đăng nhập",
        onAction: function () {
          window.location.href = "login.html";
        }
      });
      return;
    }

    window.SportCoach.renderLoadingState(stateContainer, "Đang tải thông tin hồ sơ cá nhân...");

    try {
      const users = await window.SportCoachAPI.getAll("users");
      const currentUser = users.find(function (u) {
        return String(u.id) === String(session.id) || String(u.email) === String(session.email);
      }) || session;

      stateContainer.innerHTML = "";
      contentGrid.classList.remove("hidden");

      document.getElementById("profileRoleBadge").textContent = window.SportCoach.ROLE_LABELS[currentUser.role] || "Thành viên";
      document.getElementById("profName").value = currentUser.name || "";
      document.getElementById("profEmail").value = currentUser.email || "";
      document.getElementById("profGrade").value = currentUser.grade || "";
      document.getElementById("profClassName").value = currentUser.className || "";
      document.getElementById("profHeight").value = currentUser.height || 168;
      document.getElementById("profWeight").value = currentUser.weight || 56;
      document.getElementById("profSpecialty").value = currentUser.specialty || "";
      updateBmiPreview(document.getElementById("profHeight").value, document.getElementById("profWeight").value);

      const form = document.getElementById("profileForm");
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const name = document.getElementById("profName").value.trim();
        const grade = document.getElementById("profGrade").value;
        const className = document.getElementById("profClassName").value.trim();
        const height = Number(document.getElementById("profHeight").value);
        const weight = Number(document.getElementById("profWeight").value);
        const specialty = document.getElementById("profSpecialty").value.trim();

        const nameErr = name.length < 2;
        const heightErr = Number.isNaN(height) || height < 100 || height > 230;
        const weightErr = Number.isNaN(weight) || weight < 25 || weight > 180;

        setFieldError("profNameGroup", "profNameError", nameErr);
        setFieldError("profHeightGroup", "profHeightError", heightErr);
        setFieldError("profWeightGroup", "profWeightError", weightErr);

        if (nameErr || heightErr || weightErr) {
          window.SportCoach.showToast("Vui lòng kiểm tra lại thông tin hồ sơ.", "error");
          return;
        }

        try {
          const updatedPayload = {
            name: name,
            grade: grade,
            className: className,
            height: height,
            weight: weight,
            specialty: specialty
          };
          if (currentUser.id) {
            await window.SportCoachAPI.patch("users", currentUser.id, updatedPayload);
          }
          window.SportCoach.setSession(Object.assign({}, session, updatedPayload));
          window.SportCoach.renderShell();
          updateBmiPreview(height, weight);
          window.SportCoach.showToast("Đã cập nhật hồ sơ cá nhân thành công!", "success");
        } catch (err) {
          window.SportCoach.showToast("Không thể lưu hồ sơ. Vui lòng thử lại.", "error");
        }
      });
    } catch (err) {
      contentGrid.classList.add("hidden");
      window.SportCoach.renderErrorState(stateContainer, {
        title: "Lỗi tải hồ sơ cá nhân",
        description: "Không thể kết nối dữ liệu người dùng.",
        onRetry: initProfilePage
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body ? document.body.dataset.page : "";
    if (page === "login") {
      initLoginPage();
    } else if (page === "register") {
      initRegisterPage();
    } else if (page === "forgot-password") {
      initForgotPasswordPage();
    } else if (page === "profile") {
      initProfilePage();
    }
  });
})();
