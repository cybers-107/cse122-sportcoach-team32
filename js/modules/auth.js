(function () {
  "use strict";

  function loginByEmail(email, password) {
    const user = window.SportAPI.findUserByEmail(email);
    if (!user || String(user.password) !== String(password)) {
      return null;
    }
    window.SportApp.clearSession();
    window.SportApp.setSession(user);
    return user;
  }

  function bindLoginRedirectButtons() {
    document.querySelectorAll("[data-login-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = btn.getAttribute("data-login-target") || "pages/login.html";
        window.location.href = target;
      });
    });
  }

  function initLoginPage() {
    const form = document.getElementById("login-form");
    const errorEl = document.getElementById("login-error");

    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;
      errorEl.textContent = "";

      const user = loginByEmail(email, password);
      if (!user) {
        errorEl.textContent = "Không có tài khoản như vậy";
        return;
      }
      window.location.href = window.SportApp.getDashboardUrl(user.role);
    });
  }

  function initRegisterPage() {
    const form = document.getElementById("register-form");
    const errorEl = document.getElementById("register-error");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorEl.textContent = "";
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const password = document.getElementById("reg-password").value;
      const grade = document.getElementById("reg-grade").value;
      const className = document.getElementById("reg-class").value.trim() || (grade + "A1");

      if (!name || !email || !password) {
        errorEl.textContent = "Vui lòng nhập đầy đủ họ tên, email và mật khẩu.";
        return;
      }
      if (password.trim().length < 8 || password.length < 8) {
        errorEl.textContent = "Mật khẩu đăng ký phải có tối thiểu 8 ký tự.";
        return;
      }
      if (window.SportAPI.findUserByEmail(email)) {
        errorEl.textContent = "Email này đã được đăng ký trong hệ thống.";
        return;
      }

      const created = window.SportAPI.addUser({
        name: name,
        email: email,
        password: password,
        role: "student",
        grade: grade,
        className: className,
        department: "Học sinh THPT",
        phone: ""
      });
      window.SportApp.clearSession();
      window.SportApp.setSession(created);
      window.location.href = window.SportApp.getDashboardUrl("student");
    });
  }

  function initForgotPage() {
    const form = document.getElementById("forgot-form");
    const errorEl = document.getElementById("forgot-error");
    const successEl = document.getElementById("forgot-success");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorEl.textContent = "";
      successEl.textContent = "";
      const email = document.getElementById("forgot-email").value.trim();
      const newPass = document.getElementById("forgot-new-password").value;
      const user = window.SportAPI.findUserByEmail(email);

      if (!user) {
        errorEl.textContent = "Không có tài khoản như vậy";
        return;
      }
      if (String(newPass) === String(user.password)) {
        errorEl.textContent = "Mật khẩu mới không được trùng với mật khẩu hiện tại.";
        return;
      }
      if (newPass.trim().length < 8 || newPass.length < 8) {
        errorEl.textContent = "Mật khẩu mới phải có tối thiểu 8 ký tự.";
        return;
      }
      const updated = window.SportAPI.updateUser(user.id, { password: newPass });
      const curSess = window.SportApp.getSession();
      if (updated && curSess && curSess.id === user.id) {
        window.SportApp.setSession(updated);
      }
      successEl.textContent = "Đã đặt lại mật khẩu thành công cho " + user.email + ". Bạn có thể đăng nhập ngay.";
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "login") initLoginPage();
    if (page === "register") initRegisterPage();
    if (page === "forgot-password") initForgotPage();
    if (page === "home") bindLoginRedirectButtons();
  });
})();
