(function () {
  "use strict";

  function showErrorBox(elId, messages) {
    const el = document.getElementById(elId);
    if (!el) return;
    const list = Array.isArray(messages) ? messages : [messages];
    if (!list.length) {
      el.classList.remove("is-visible");
      el.innerHTML = "";
      return;
    }
    el.innerHTML =
      "<strong>Vui lòng kiểm tra lại thông tin:</strong><ul>" +
      list.map(function (m) { return "<li>" + window.SportApp.escapeHtml(m) + "</li>"; }).join("") +
      "</ul>";
    el.classList.add("is-visible");
  }

  function clearInvalid(container) {
    if (!container) return;
    container.querySelectorAll(".is-invalid").forEach(function (el) {
      el.classList.remove("is-invalid");
    });
  }

  function getUserStatusMeta(status) {
    const st = status || "active";
    if (st === "archived") return { label: "Đã lưu trữ", cls: "badge-status-archived" };
    if (st === "disabled") return { label: "Vô hiệu hóa", cls: "badge-status-disabled" };
    return { label: "Hoạt động", cls: "badge-status-active" };
  }

  function getSportStatusMeta(status) {
    const st = status || "active";
    if (st === "disabled") return { label: "Đã vô hiệu hóa", cls: "badge-status-disabled" };
    return { label: "Đang áp dụng", cls: "badge-status-active" };
  }

  function drawEquipmentChart(canvas, sports) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.parentElement.clientWidth || 680;
    const height = 270;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.height = height + "px";
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);
    const styles = getComputedStyle(document.body);
    const isDark = document.body.getAttribute("data-role") === "admin";
    const colA = styles.getPropertyValue("--brand").trim() || "#dc2626";
    const colB = styles.getPropertyValue("--accent").trim() || "#f59e0b";
    const gridColor = isDark ? "rgba(248, 113, 113, 0.22)" : "#e2e8f0";
    const axisColor = isDark ? "#c9a7ae" : "#64748b";
    const valColor = isDark ? "#fde68a" : "#0f172a";
    const lblColor = isDark ? "#f8fafc" : "#334155";

    if (!sports || !sports.length) {
      ctx.fillStyle = axisColor;
      ctx.font = "14px 'Be Vietnam Pro', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Chưa có dữ liệu môn học.", width / 2, height / 2);
      ctx.textAlign = "left";
      return;
    }

    const counts = sports.map(function (s) {
      const list = (s.court && s.court.equipment) || [];
      return list.reduce(function (a, b) { return a + (Number(b.qty) || 0); }, 0);
    });
    const maxV = Math.max(20, Math.max.apply(null, counts) + 4);

    const padL = 40;
    const padR = 16;
    const padT = 24;
    const padB = 56;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    ctx.strokeStyle = gridColor;
    ctx.font = "12px 'Be Vietnam Pro', sans-serif";
    ctx.fillStyle = axisColor;
    for (let i = 0; i <= 4; i++) {
      const val = Math.round((maxV / 4) * i);
      const y = padT + plotH - (val / maxV) * plotH;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
      ctx.fillText(String(val), 10, y + 4);
    }

    const colW = plotW / (sports.length || 1);
    const barW = Math.min(40, colW * 0.55);
    sports.forEach(function (sp, idx) {
      const val = counts[idx] || 0;
      const h = (val / maxV) * plotH;
      const x = padL + colW * idx + (colW - barW) / 2;
      const y = padT + plotH - h;

      ctx.fillStyle = idx % 2 === 0 ? colA : colB;
      ctx.fillRect(x, y, barW, h);

      ctx.fillStyle = valColor;
      ctx.textAlign = "center";
      ctx.fillText(String(val), x + barW / 2, y - 6);
      const label = sp.name.length > 12 ? sp.name.slice(0, 11) + "…" : sp.name;
      ctx.fillStyle = lblColor;
      ctx.fillText(label, x + barW / 2, height - 24);
      ctx.textAlign = "left";
    });
  }

  function initAdminDashboard() {
    const user = window.SportApp.requireAuth(["admin"]);
    if (!user) return;
    window.SportApp.renderShell("admin-dashboard", "Tổng quan Quản trị");

    const users = window.SportAPI.getUsers();
    const sports = window.SportAPI.getSports();
    const totalEq = sports.reduce(function (sum, s) {
      const list = (s.court && s.court.equipment) || [];
      return sum + list.reduce(function (a, b) { return a + (Number(b.qty) || 0); }, 0);
    }, 0);

    document.getElementById("adm-stat-users").textContent = users.length;
    document.getElementById("adm-stat-sports").textContent = sports.length + " môn";
    document.getElementById("adm-stat-periods").textContent = "2 tiết / tuần";
    document.getElementById("adm-stat-equipment").textContent = totalEq + " thiết bị";

    const g10 = users.filter(function (u) { return String(u.grade) === "10"; }).length;
    const g11 = users.filter(function (u) { return String(u.grade) === "11"; }).length;
    const g12 = users.filter(function (u) { return String(u.grade) === "12"; }).length;
    const teachers = users.filter(function (u) { return u.role === "teacher"; }).length;
    const admins = users.filter(function (u) { return u.role === "admin"; }).length;

    const gradeBody = document.getElementById("adm-grade-breakdown");
    if (gradeBody) {
      gradeBody.innerHTML =
        '<tr><td><strong>Khối 10</strong></td><td>' + g10 + ' tài khoản</td><td><span class="badge badge-green">2 tiết / tuần</span></td></tr>' +
        '<tr><td><strong>Khối 11</strong></td><td>' + g11 + ' tài khoản</td><td><span class="badge badge-green">2 tiết / tuần</span></td></tr>' +
        '<tr><td><strong>Khối 12</strong></td><td>' + g12 + ' tài khoản</td><td><span class="badge badge-green">2 tiết / tuần</span></td></tr>' +
        '<tr><td><strong>Giáo viên Tổ Thể dục</strong></td><td>' + teachers + ' tài khoản</td><td><span class="badge badge-blue">Giảng dạy</span></td></tr>' +
        '<tr><td><strong>Quản trị viên</strong></td><td>' + admins + ' tài khoản</td><td><span class="badge badge-orange">Toàn quyền</span></td></tr>';
    }

    const supercarStage = document.getElementById("adm-supercar-stage");
    if (supercarStage) {
      const carImg = supercarStage.querySelector(".adm-supercar-img");
      if (carImg) {
        supercarStage.addEventListener("mousemove", function (ev) {
          const rect = supercarStage.getBoundingClientRect();
          const nx = (ev.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
          const ny = (ev.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
          carImg.style.animation = "none";
          carImg.style.transform = "rotateY(" + (nx * 14).toFixed(2) + "deg) rotateX(" + (-ny * 10).toFixed(2) + "deg) translateY(-6px) scale(1.05)";
        });
        supercarStage.addEventListener("mouseleave", function () {
          carImg.style.animation = "";
          carImg.style.transform = "";
        });
      }
    }

    const canvas = document.getElementById("adm-periods-canvas");
    drawEquipmentChart(canvas, sports);
    window.addEventListener("resize", function () {
      drawEquipmentChart(canvas, sports);
    });
    document.addEventListener("click", function (ev) {
      if (ev.target.closest("[data-season-pick]")) {
        setTimeout(function () { drawEquipmentChart(canvas, sports); }, 60);
      }
    });
  }

  function initAdminUsers() {
    const admin = window.SportApp.requireAuth(["admin"]);
    if (!admin) return;
    window.SportApp.renderShell("admin-user-management", "Quản lý tài khoản & Phân khối lớp");

    const form = document.getElementById("adm-user-form");
    const editIdEl = document.getElementById("u-edit-id");
    const headingEl = document.getElementById("u-form-heading");
    const cancelBtn = document.getElementById("u-cancel-edit");
    const searchEl = document.getElementById("u-search");
    const filterRole = document.getElementById("u-filter-role");
    const filterGrade = document.getElementById("u-filter-grade");
    const filterStatus = document.getElementById("u-filter-status");
    const tbody = document.getElementById("u-table-body");
    let pendingDeleteId = "";

    function resetForm() {
      form.reset();
      clearInvalid(form);
      showErrorBox("u-form-error", []);
      editIdEl.value = "";
      headingEl.textContent = "Tạo tài khoản mới";
      cancelBtn.style.display = "none";
      document.getElementById("u-password").value = "123";
    }

    function renderUsers() {
      const kw = String(searchEl.value || "").trim().toLowerCase();
      const rVal = filterRole.value;
      const gVal = filterGrade.value;
      const sVal = filterStatus ? filterStatus.value : "all";

      const list = window.SportAPI.getUsers().filter(function (u) {
        const st = u.status || "active";
        const mKw = !kw || u.name.toLowerCase().indexOf(kw) !== -1 || u.email.toLowerCase().indexOf(kw) !== -1 || String(u.className || "").toLowerCase().indexOf(kw) !== -1;
        const mRole = rVal === "all" || u.role === rVal;
        const mGrade = gVal === "all" || String(u.grade || "") === gVal;
        const mStatus = sVal === "all" || st === sVal;
        return mKw && mRole && mGrade && mStatus;
      });

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Không tìm thấy tài khoản nào phù hợp.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(function (u) {
        const st = u.status || "active";
        const stMeta = getUserStatusMeta(st);
        const roleCls = u.role === "admin" ? "badge-orange" : (u.role === "teacher" ? "badge-blue" : "badge-brand");
        const canImpersonate = (u.role === "student" || u.role === "teacher") && st === "active";
        const isSelf = u.id === admin.id;
        const rowCls = st !== "active" ? "is-disabled-item" : "";
        const archiveLabel = st === "archived" ? "Khôi phục" : "Lưu trữ";
        const disableLabel = st === "disabled" ? "Kích hoạt" : "Vô hiệu hóa";
        const isConfirmDel = pendingDeleteId === u.id;
        return (
          '<tr class="' + rowCls + '">' +
          '<td><strong>' + window.SportApp.escapeHtml(u.name) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(u.email) + '</div></td>' +
          '<td><span class="badge ' + roleCls + '">' + window.SportApp.escapeHtml(window.SportApp.ROLE_LABELS[u.role] || u.role) + '</span></td>' +
          '<td>' +
          (u.role === "admin"
            ? '<span class="text-muted">Toàn trường</span>'
            : '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
              '<select class="form-control quick-grade-sel" data-uid="' + u.id + '" style="padding:4px 8px;width:96px;">' +
              '<option value="10"' + (String(u.grade) === "10" ? " selected" : "") + '>Khối 10</option>' +
              '<option value="11"' + (String(u.grade) === "11" ? " selected" : "") + '>Khối 11</option>' +
              '<option value="12"' + (String(u.grade) === "12" ? " selected" : "") + '>Khối 12</option>' +
              '</select>' +
              '<input type="text" class="form-control quick-class-inp" data-uid="' + u.id + '" value="' + window.SportApp.escapeHtml(u.className || "") + '" placeholder="Lớp" style="padding:4px 8px;width:98px;">' +
              '<button type="button" class="btn btn-soft btn-sm" data-save-grade="' + u.id + '">Gán</button>' +
              '</div>') +
          '</td>' +
          '<td>' + window.SportApp.escapeHtml(u.department || "") + '</td>' +
          '<td><span class="badge ' + stMeta.cls + '">' + stMeta.label + '</span></td>' +
          '<td>' + window.SportApp.escapeHtml(u.createdAt || "") + '</td>' +
          '<td><div class="table-actions">' +
          (canImpersonate ? '<button type="button" class="btn btn-accent btn-sm" data-impersonate="' + u.id + '">Truy cập</button>' : '') +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-u="' + u.id + '">Sửa</button>' +
          (!isSelf ? '<button type="button" class="btn btn-warn btn-sm" data-archive-u="' + u.id + '">' + archiveLabel + '</button>' : '') +
          (!isSelf ? '<button type="button" class="btn btn-soft btn-sm" data-toggle-u="' + u.id + '">' + disableLabel + '</button>' : '') +
          (!isSelf ? '<button type="button" class="btn btn-danger btn-sm" data-del-u="' + u.id + '">' + (isConfirmDel ? "Xác nhận xóa?" : "Xóa") + '</button>' : '') +
          '</div></td>' +
          '</tr>'
        );
      }).join("");

      tbody.querySelectorAll("[data-save-grade]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const uid = btn.getAttribute("data-save-grade");
          const gSel = tbody.querySelector('.quick-grade-sel[data-uid="' + uid + '"]');
          const cInp = tbody.querySelector('.quick-class-inp[data-uid="' + uid + '"]');
          window.SportAPI.updateUser(uid, {
            grade: gSel ? gSel.value : "11",
            className: cInp ? cInp.value.trim() : ""
          });
          window.SportApp.toast("Đã cập nhật gán khối lớp cho tài khoản.");
        });
      });

      tbody.querySelectorAll("[data-impersonate]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const target = window.SportAPI.getUsers().find(function (x) { return x.id === btn.getAttribute("data-impersonate"); });
          if (target) window.SportApp.startImpersonation(target);
        });
      });

      tbody.querySelectorAll("[data-edit-u]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const u = window.SportAPI.getUsers().find(function (x) { return x.id === btn.getAttribute("data-edit-u"); });
          if (!u) return;
          clearInvalid(form);
          showErrorBox("u-form-error", []);
          editIdEl.value = u.id;
          document.getElementById("u-name").value = u.name;
          document.getElementById("u-email").value = u.email;
          document.getElementById("u-password").value = u.password;
          document.getElementById("u-role").value = u.role;
          document.getElementById("u-grade").value = u.grade || "11";
          document.getElementById("u-class").value = u.className || "";
          document.getElementById("u-dept").value = u.department || "";
          headingEl.textContent = "Chỉnh sửa tài khoản: " + u.name;
          cancelBtn.style.display = "inline-flex";
          form.scrollIntoView({ behavior: "smooth" });
        });
      });

      tbody.querySelectorAll("[data-archive-u]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const uid = btn.getAttribute("data-archive-u");
          const u = window.SportAPI.getUsers().find(function (x) { return x.id === uid; });
          if (!u) return;
          const nextStatus = (u.status || "active") === "archived" ? "active" : "archived";
          window.SportAPI.updateUser(uid, { status: nextStatus });
          window.SportApp.toast(nextStatus === "archived" ? "Đã lưu trữ tài khoản." : "Đã khôi phục tài khoản.");
          renderUsers();
        });
      });

      tbody.querySelectorAll("[data-toggle-u]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const uid = btn.getAttribute("data-toggle-u");
          const u = window.SportAPI.getUsers().find(function (x) { return x.id === uid; });
          if (!u) return;
          const nextStatus = (u.status || "active") === "disabled" ? "active" : "disabled";
          window.SportAPI.updateUser(uid, { status: nextStatus });
          window.SportApp.toast(nextStatus === "disabled" ? "Đã vô hiệu hóa tài khoản." : "Đã kích hoạt lại tài khoản.");
          renderUsers();
        });
      });

      tbody.querySelectorAll("[data-del-u]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const uid = btn.getAttribute("data-del-u");
          if (pendingDeleteId !== uid) {
            pendingDeleteId = uid;
            renderUsers();
            return;
          }
          pendingDeleteId = "";
          window.SportAPI.deleteUser(uid);
          window.SportApp.toast("Đã xóa tài khoản khỏi hệ thống.");
          renderUsers();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearInvalid(form);
      const nameEl = document.getElementById("u-name");
      const emailEl = document.getElementById("u-email");
      const passEl = document.getElementById("u-password");
      const nameVal = nameEl.value.trim();
      const emailVal = emailEl.value.trim().toLowerCase();
      const passVal = passEl.value.trim();
      const editId = editIdEl.value;
      const errors = [];

      if (nameVal.length < 2) {
        nameEl.classList.add("is-invalid");
        errors.push("Họ và tên phải có ít nhất 2 ký tự.");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        emailEl.classList.add("is-invalid");
        errors.push("Email đăng nhập không đúng định dạng.");
      } else {
        const existing = window.SportAPI.findUserByEmail(emailVal);
        if (existing && existing.id !== editId) {
          emailEl.classList.add("is-invalid");
          errors.push("Email này đã tồn tại trên hệ thống.");
        }
      }
      if (passVal.length < 3) {
        passEl.classList.add("is-invalid");
        errors.push("Mật khẩu phải có ít nhất 3 ký tự.");
      }
      if (errors.length) {
        showErrorBox("u-form-error", errors);
        return;
      }
      showErrorBox("u-form-error", []);

      const role = document.getElementById("u-role").value;
      const payload = {
        name: nameVal,
        email: emailVal,
        password: passVal,
        role: role,
        grade: role === "admin" ? "" : document.getElementById("u-grade").value,
        className: role === "admin" ? "Toàn trường" : document.getElementById("u-class").value.trim(),
        department: document.getElementById("u-dept").value.trim() || (role === "teacher" ? "Tổ Thể dục" : (role === "admin" ? "Quản trị hệ thống" : "Học sinh THPT"))
      };

      if (editId) {
        window.SportAPI.updateUser(editId, payload);
        window.SportApp.toast("Đã cập nhật thông tin tài khoản.");
      } else {
        payload.status = "active";
        window.SportAPI.addUser(payload);
        window.SportApp.toast("Đã tạo tài khoản mới thành công.");
      }
      resetForm();
      renderUsers();
    });

    cancelBtn.addEventListener("click", resetForm);
    searchEl.addEventListener("input", renderUsers);
    filterRole.addEventListener("change", renderUsers);
    filterGrade.addEventListener("change", renderUsers);
    if (filterStatus) filterStatus.addEventListener("change", renderUsers);
    renderUsers();
  }

  function initAdminSportConfig() {
    const admin = window.SportApp.requireAuth(["admin"]);
    if (!admin) return;
    window.SportApp.renderShell("admin-sport-config", "Cấu hình 2 tiết / tuần & Bản đồ sân bãi SVG");

    const sportsListEl = document.getElementById("cfg-sport-list");
    const filterStatusEl = document.getElementById("cfg-filter-status");
    const form = document.getElementById("cfg-sport-form");
    const editIdEl = document.getElementById("cfg-sport-id");
    const headingEl = document.getElementById("cfg-form-heading");

    const nameEl = document.getElementById("cfg-name");
    const periodsEl = document.getElementById("cfg-periods");
    const tagEl = document.getElementById("cfg-tag");
    const descEl = document.getElementById("cfg-desc");
    const courtTypeEl = document.getElementById("cfg-court-type");
    const courtLenEl = document.getElementById("cfg-court-length");
    const courtWidEl = document.getElementById("cfg-court-width");
    const courtSurfEl = document.getElementById("cfg-court-surface");

    const eqNameEl = document.getElementById("cfg-eq-name");
    const eqQtyEl = document.getElementById("cfg-eq-qty");
    const eqZoneEl = document.getElementById("cfg-eq-zone");
    const eqListEl = document.getElementById("cfg-eq-list");
    const previewWrap = document.getElementById("cfg-court-preview");
    const previewLegend = document.getElementById("cfg-court-legend");

    let draftEquipment = [];
    let selectedEqIndex = 0;
    let courtViewMode = "3d";
    let yaw = -0.48;
    let pitch = 0.62;
    let zoomScale = 1;
    let autoSpin = false;
    let spinRaf = null;
    let dragging = false;
    let dragMoved = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let pendingDeleteSportId = "";

    function getCurrentDraftCourt() {
      return {
        type: courtTypeEl.value,
        length: Number(courtLenEl.value) || 13.4,
        width: Number(courtWidEl.value) || 6.1,
        surface: courtSurfEl.value.trim(),
        equipment: draftEquipment
      };
    }

    window.addEventListener("mousemove", function (ev) {
      if (!dragging || courtViewMode !== "3d") return;
      const cv = document.getElementById("adm-court-3d-canvas");
      if (!cv) return;
      const dx = ev.clientX - lastMouseX;
      const dy = ev.clientY - lastMouseY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
      lastMouseX = ev.clientX;
      lastMouseY = ev.clientY;
      yaw += dx * 0.008;
      pitch = Math.max(0.24, Math.min(1.28, pitch + dy * 0.006));
      const dc = getCurrentDraftCourt();
      draw3DCourt(cv, dc, nameEl.value.trim() || window.SportAPI.getCourtTypeLabel(dc.type));
    });

    window.addEventListener("mouseup", function () {
      dragging = false;
    });

    function draw3DCourt(canvas, draftCourt, sportTitle) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.parentElement.clientWidth || 560;
      const h = 360;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.height = h + "px";
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const fov = 490 * zoomScale;
      const camDist = 540;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      function proj(x, y, z) {
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY;
        const ry = y * cosP + rz * sinP;
        const fz = -y * sinP + rz * cosP + camDist;
        const s = fov / Math.max(120, fz);
        return { x: w * 0.5 + rx * s, y: h * 0.56 - ry * s, s: s, z: fz };
      }

      function drawPoly(pts, fill, stroke, lw) {
        ctx.beginPath();
        pts.forEach(function (p, i) {
          const pp = proj(p[0], p[1], p[2]);
          if (i === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        });
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw || 1.5;
          ctx.stroke();
        }
      }

      function drawLine3D(a, b, color, lw, dash) {
        const pa = proj(a[0], a[1], a[2]);
        const pb = proj(b[0], b[1], b[2]);
        ctx.save();
        if (dash) ctx.setLineDash(dash);
        ctx.strokeStyle = color;
        ctx.lineWidth = lw || 1.8;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        ctx.restore();
      }

      function drawArc3D(cx, cz, rx, rz, aStart, aEnd, steps, color, lw, fill) {
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const ang = aStart + ((aEnd - aStart) * i) / steps;
          pts.push([cx + Math.cos(ang) * rx, 0.5, cz + Math.sin(ang) * rz]);
        }
        if (fill) {
          drawPoly(pts, fill, color, lw);
          return;
        }
        ctx.beginPath();
        pts.forEach(function (p, i) {
          const pp = proj(p[0], p[1], p[2]);
          if (i === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = lw || 1.8;
        ctx.stroke();
      }

      function drawOval3D(rx, rz, y, fill, stroke, lw) {
        const pts = [];
        const steps = 40;
        for (let i = 0; i < steps; i++) {
          const ang = (Math.PI * 2 * i) / steps;
          pts.push([Math.cos(ang) * rx, y, Math.sin(ang) * rz]);
        }
        drawPoly(pts, fill, stroke, lw);
      }

      function drawSlab(hw, hd, slabH, apronFill, courtFill, borderCol) {
        const aw = hw + 20;
        const ad = hd + 18;
        drawPoly([[-aw - 12, -slabH, -ad - 12], [aw + 12, -slabH, -ad - 12], [aw + 12, -slabH, ad + 12], [-aw - 12, -slabH, ad + 12]], "rgba(2, 6, 23, 0.72)", null);
        drawPoly([[-aw, -slabH, ad], [aw, -slabH, ad], [aw, 0, ad], [-aw, 0, ad]], "#0f172a", "rgba(248,113,113,0.28)", 1);
        drawPoly([[aw, -slabH, -ad], [aw, -slabH, ad], [aw, 0, ad], [aw, 0, -ad]], "#1e1b22", "rgba(248,113,113,0.22)", 1);
        drawPoly([[-aw, -slabH, -ad], [-aw, -slabH, ad], [-aw, 0, ad], [-aw, 0, -ad]], "#090608", "rgba(248,113,113,0.22)", 1);
        drawPoly([[-aw, 0, -ad], [aw, 0, -ad], [aw, 0, ad], [-aw, 0, ad]], apronFill, "rgba(255,255,255,0.14)", 1.2);
        drawPoly([[-hw, 0.3, -hd], [hw, 0.3, -hd], [hw, 0.3, hd], [-hw, 0.3, hd]], courtFill, borderCol, 2.2);
      }

      const type = draftCourt.type;
      let hw = 172;
      let hd = 102;

      if (type === "football") {
        hw = 186;
        hd = 110;
        drawSlab(hw, hd, 14, "#0b3b24", "#15803d", "#ecfdf5");
        for (let s = -4; s < 4; s += 2) {
          const x0 = (s / 4) * hw;
          const x1 = ((s + 1) / 4) * hw;
          drawPoly([[x0, 0.4, -hd], [x1, 0.4, -hd], [x1, 0.4, hd], [x0, 0.4, hd]], "#166534", null);
        }
        drawLine3D([0, 0.6, -hd], [0, 0.6, hd], "#ecfdf5", 2);
        drawArc3D(0, 0, 34, 34, 0, Math.PI * 2, 28, "#ecfdf5", 1.8);
        drawPoly([[-hw, 0.6, -58], [-hw + 52, 0.6, -58], [-hw + 52, 0.6, 58], [-hw, 0.6, 58]], null, "#ecfdf5", 1.8);
        drawPoly([[-hw, 0.6, -28], [-hw + 20, 0.6, -28], [-hw + 20, 0.6, 28], [-hw, 0.6, 28]], null, "#ecfdf5", 1.4);
        drawPoly([[hw - 52, 0.6, -58], [hw, 0.6, -58], [hw, 0.6, 58], [hw - 52, 0.6, 58]], null, "#ecfdf5", 1.8);
        drawPoly([[hw - 20, 0.6, -28], [hw, 0.6, -28], [hw, 0.6, 28], [hw - 20, 0.6, 28]], null, "#ecfdf5", 1.4);
        [[-hw, -hd], [-hw, hd], [hw, -hd], [hw, hd]].forEach(function (c) {
          drawLine3D([c[0], 0, c[1]], [c[0], 14, c[1]], "#fbbf24", 1.8);
          drawPoly([[c[0], 14, c[1]], [c[0] + (c[0] < 0 ? 7 : -7), 11, c[1]], [c[0], 9, c[1]]], "#ef4444", null);
        });
        [-1, 1].forEach(function (dir) {
          const gx = dir * hw;
          const out = dir * 20;
          drawPoly([[gx, 0, -28], [gx + out, 0, -28], [gx + out, 28, -28], [gx, 28, -28]], "rgba(255,255,255,0.14)", "#f8fafc", 1.6);
          drawPoly([[gx, 0, 28], [gx + out, 0, 28], [gx + out, 28, 28], [gx, 28, 28]], "rgba(255,255,255,0.14)", "#f8fafc", 1.6);
          drawPoly([[gx + out, 0, -28], [gx + out, 0, 28], [gx + out, 28, 28], [gx + out, 28, -28]], "rgba(255,255,255,0.1)", "#f8fafc", 1.4);
          drawLine3D([gx, 28, -28], [gx, 28, 28], "#ffffff", 2.4);
          for (let m = -20; m <= 20; m += 10) {
            drawLine3D([gx + out, 0, m], [gx + out, 28, m], "rgba(255,255,255,0.35)", 0.9);
          }
        });
      } else if (type === "basketball") {
        hw = 176;
        hd = 104;
        drawSlab(hw, hd, 16, "#7f1d1d", "#d97706", "#fef3c7");
        for (let p = -5; p < 5; p += 2) {
          const z0 = (p / 5) * hd;
          const z1 = ((p + 1) / 5) * hd;
          drawPoly([[-hw, 0.4, z0], [hw, 0.4, z0], [hw, 0.4, z1], [-hw, 0.4, z1]], "#b45309", null);
        }
        drawLine3D([0, 0.6, -hd], [0, 0.6, hd], "#fef3c7", 2);
        drawArc3D(0, 0, 28, 28, 0, Math.PI * 2, 26, "#fef3c7", 2, "rgba(185,28,28,0.5)");
        drawPoly([[-hw, 0.6, -34], [-hw + 62, 0.6, -34], [-hw + 62, 0.6, 34], [-hw, 0.6, 34]], "rgba(185,28,28,0.72)", "#fef3c7", 1.8);
        drawPoly([[hw - 62, 0.6, -34], [hw, 0.6, -34], [hw, 0.6, 34], [hw - 62, 0.6, 34]], "rgba(185,28,28,0.72)", "#fef3c7", 1.8);
        drawArc3D(-hw + 14, 0, 84, 78, -1.25, 1.25, 22, "#fef3c7", 2);
        drawArc3D(hw - 14, 0, 84, 78, Math.PI - 1.25, Math.PI + 1.25, 22, "#fef3c7", 2);
        [-1, 1].forEach(function (dir) {
          const baseX = dir * (hw + 12);
          const boardX = dir * (hw - 8);
          drawLine3D([baseX, 0, 0], [baseX, 52, 0], "#1e293b", 4);
          drawLine3D([baseX, 50, 0], [boardX, 46, 0], "#94a3b8", 2.8);
          drawPoly([[boardX, 36, -20], [boardX, 36, 20], [boardX, 60, 20], [boardX, 60, -20]], "rgba(224,242,254,0.28)", "#ffffff", 2);
          drawPoly([[boardX, 41, -7], [boardX, 41, 7], [boardX, 51, 7], [boardX, 51, -7]], null, "#ef4444", 1.6);
          drawLine3D([boardX, 42, -5], [boardX - dir * 13, 42, 0], "#f97316", 2.6);
          drawLine3D([boardX, 42, 5], [boardX - dir * 13, 42, 0], "#f97316", 2.6);
          drawLine3D([boardX - dir * 13, 42, 0], [boardX - dir * 10, 31, 0], "rgba(255,255,255,0.75)", 1.4);
        });
      } else if (type === "volleyball") {
        hw = 166;
        hd = 94;
        drawSlab(hw, hd, 14, "#d97706", "#0284c7", "#ffffff");
        drawLine3D([-54, 0.6, -hd], [-54, 0.6, hd], "#fde047", 2, [6, 4]);
        drawLine3D([54, 0.6, -hd], [54, 0.6, hd], "#fde047", 2, [6, 4]);
        drawLine3D([0, 0.6, -hd], [0, 0.6, hd], "#ffffff", 2.2);
        drawLine3D([0, 0, -hd - 10], [0, 50, -hd - 10], "#fbbf24", 3.5);
        drawLine3D([0, 0, hd + 10], [0, 50, hd + 10], "#fbbf24", 3.5);
        drawPoly([[0, 22, -hd - 6], [0, 22, hd + 6], [0, 44, hd + 6], [0, 44, -hd - 6]], "rgba(255,255,255,0.2)", "#ffffff", 2);
        for (let nz = -hd; nz <= hd; nz += 18) {
          drawLine3D([0, 22, nz], [0, 44, nz], "rgba(255,255,255,0.35)", 0.9);
        }
        drawLine3D([0, 44, -hd], [0, 58, -hd], "#ef4444", 2.2);
        drawLine3D([0, 44, hd], [0, 58, hd], "#ef4444", 2.2);
        drawPoly([[-10, 0, -hd - 18], [10, 0, -hd - 18], [10, 24, -hd - 18], [-10, 24, -hd - 18]], "rgba(15,23,42,0.75)", "#94a3b8", 1.4);
      } else if (type === "athletics") {
        hw = 186;
        hd = 112;
        drawOval3D(hw + 14, hd + 14, -12, "rgba(2, 6, 23, 0.72)", null);
        drawOval3D(hw + 8, hd + 8, 0, "#991b1b", "#fee2e2", 2);
        drawOval3D(hw - 6, hd - 6, 0.3, "#b91c1c", "rgba(254,226,226,0.7)", 1.3);
        drawOval3D(hw - 20, hd - 20, 0.4, "#991b1b", "rgba(254,226,226,0.7)", 1.3);
        drawOval3D(hw - 34, hd - 34, 0.5, "#b91c1c", "rgba(254,226,226,0.7)", 1.3);
        drawOval3D(hw - 48, hd - 48, 0.6, "#15803d", "#ecfdf5", 2);
        drawLine3D([48, 1, hd - 48], [48, 1, hd + 6], "#ffffff", 3);
        drawLine3D([48, 0, hd - 48], [48, 36, hd - 48], "#fbbf24", 3);
        drawLine3D([48, 0, hd + 6], [48, 36, hd + 6], "#fbbf24", 3);
        drawPoly([[45, 28, hd - 48], [51, 28, hd + 6], [51, 36, hd + 6], [45, 36, hd - 48]], "#dc2626", "#fde68a", 1.8);
      } else if (type === "aerobics") {
        hw = 132;
        hd = 132;
        drawSlab(hw, hd, 18, "#1e1b4b", "#4c1d95", "#f59e0b");
        for (let g = -2; g <= 2; g++) {
          drawLine3D([g * 44, 0.5, -hd], [g * 44, 0.5, hd], "rgba(245,158,11,0.28)", 1.2);
          drawLine3D([-hw, 0.5, g * 44], [hw, 0.5, g * 44], "rgba(245,158,11,0.28)", 1.2);
        }
        drawArc3D(0, 0, 74, 74, 0, Math.PI * 2, 32, "#f87171", 2.2);
        drawArc3D(0, 0, 38, 38, 0, Math.PI * 2, 28, "#fbbf24", 2, "rgba(220,38,38,0.28)");
        drawPoly([[-68, 0, -hd + 10], [68, 0, -hd + 10], [68, 18, -hd + 10], [-68, 18, -hd + 10]], "#991b1b", "#fbbf24", 1.8);
        drawPoly([[-68, 18, -hd - 12], [68, 18, -hd - 12], [68, 18, -hd + 10], [-68, 18, -hd + 10]], "#dc2626", "#fde68a", 1.8);
      } else if (type === "shuttlecock") {
        hw = 152;
        hd = 88;
        drawSlab(hw, hd, 14, "#134e4a", "#0f766e", "#fde68a");
        drawLine3D([-42, 0.6, -hd], [-42, 0.6, hd], "#fde68a", 1.8);
        drawLine3D([42, 0.6, -hd], [42, 0.6, hd], "#fde68a", 1.8);
        drawLine3D([-hw, 0.6, 0], [-42, 0.6, 0], "rgba(253,230,138,0.65)", 1.4, [5, 4]);
        drawLine3D([42, 0.6, 0], [hw, 0.6, 0], "rgba(253,230,138,0.65)", 1.4, [5, 4]);
        drawLine3D([0, 0, -hd - 6], [0, 30, -hd - 6], "#e2e8f0", 2.8);
        drawLine3D([0, 0, hd + 6], [0, 30, hd + 6], "#e2e8f0", 2.8);
        drawPoly([[0, 10, -hd - 4], [0, 10, hd + 4], [0, 26, hd + 4], [0, 26, -hd - 4]], "rgba(255,255,255,0.2)", "#ef4444", 2);
      } else {
        hw = 170;
        hd = 86;
        drawSlab(hw, hd, 14, "#064e3b", "#047857", "#ffffff");
        drawLine3D([-hw, 0.6, -hd + 12], [hw, 0.6, -hd + 12], "rgba(255,255,255,0.85)", 1.4);
        drawLine3D([-hw, 0.6, hd - 12], [hw, 0.6, hd - 12], "rgba(255,255,255,0.85)", 1.4);
        drawLine3D([-hw + 16, 0.6, -hd], [-hw + 16, 0.6, hd], "rgba(255,255,255,0.85)", 1.4);
        drawLine3D([hw - 16, 0.6, -hd], [hw - 16, 0.6, hd], "rgba(255,255,255,0.85)", 1.4);
        drawLine3D([-48, 0.6, -hd], [-48, 0.6, hd], "#ffffff", 1.8);
        drawLine3D([48, 0.6, -hd], [48, 0.6, hd], "#ffffff", 1.8);
        drawLine3D([-hw, 0.6, 0], [-48, 0.6, 0], "#ffffff", 1.5);
        drawLine3D([48, 0.6, 0], [hw, 0.6, 0], "#ffffff", 1.5);
        drawLine3D([0, 0, -hd - 6], [0, 34, -hd - 6], "#fbbf24", 3);
        drawLine3D([0, 0, hd + 6], [0, 34, hd + 6], "#fbbf24", 3);
        drawPoly([[0, 14, -hd - 4], [0, 14, hd + 4], [0, 32, hd + 4], [0, 32, -hd - 4]], "rgba(255,255,255,0.22)", "#ffffff", 2);
      }

      const eqProjected = draftEquipment.map(function (eq, idx) {
        const rawX = typeof eq.x === "number" ? eq.x : 260;
        const rawY = typeof eq.y === "number" ? eq.y : 145;
        const wx = ((rawX - 260) / 224) * (hw - 16);
        const wz = ((rawY - 145) / 109) * (hd - 14);
        const pBase = proj(wx, 0, wz);
        const pTop = proj(wx, 28, wz);
        return { eq: eq, idx: idx, pBase: pBase, pTop: pTop };
      }).sort(function (a, b) {
        return b.pBase.z - a.pBase.z;
      });

      eqProjected.forEach(function (item) {
        const isSel = item.idx === selectedEqIndex;
        ctx.strokeStyle = isSel ? "#fbbf24" : "#f87171";
        ctx.lineWidth = isSel ? 2.6 : 1.8;
        ctx.beginPath();
        ctx.moveTo(item.pBase.x, item.pBase.y);
        ctx.lineTo(item.pTop.x, item.pTop.y);
        ctx.stroke();

        ctx.fillStyle = isSel ? "rgba(251,191,36,0.35)" : "rgba(220,38,38,0.3)";
        ctx.beginPath();
        ctx.ellipse(item.pBase.x, item.pBase.y, 10, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isSel ? "#f59e0b" : "#dc2626";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(item.pTop.x, item.pTop.y, isSel ? 12 : 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 11px 'Be Vietnam Pro', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(item.idx + 1), item.pTop.x, item.pTop.y + 4);
      });

      ctx.textAlign = "left";
      ctx.fillStyle = "#fde68a";
      ctx.font = "bold 12px 'Be Vietnam Pro', sans-serif";
      ctx.fillText(sportTitle + " • " + draftCourt.length + "m × " + draftCourt.width + "m", 14, 24);
    }

    function renderLiveCourtPreview() {
      const draftCourt = {
        type: courtTypeEl.value,
        length: Number(courtLenEl.value) || 13.4,
        width: Number(courtWidEl.value) || 6.1,
        surface: courtSurfEl.value.trim(),
        equipment: draftEquipment
      };
      const sportTitle = nameEl.value.trim() || window.SportAPI.getCourtTypeLabel(draftCourt.type);
      const btn3d = document.getElementById("btn-court-mode-3d");
      const btn2d = document.getElementById("btn-court-mode-2d");
      if (btn3d) btn3d.className = courtViewMode === "3d" ? "btn btn-accent btn-sm" : "btn btn-outline btn-sm";
      if (btn2d) btn2d.className = courtViewMode === "2d" ? "btn btn-accent btn-sm" : "btn btn-outline btn-sm";

      if (courtViewMode === "3d") {
        previewWrap.innerHTML =
          '<div class="court-3d-wrap">' +
          '<canvas id="adm-court-3d-canvas" class="court-3d-canvas"></canvas>' +
          '<div class="court-3d-hint">Kéo để xoay 3D • Cuộn chuột để phóng to/thu nhỏ (' + Math.round(zoomScale * 100) + '%)</div>' +
          '</div>';
        const cv = document.getElementById("adm-court-3d-canvas");
        draw3DCourt(cv, draftCourt, sportTitle);

        cv.addEventListener("wheel", function (ev) {
          ev.preventDefault();
          const delta = ev.deltaY < 0 ? 0.1 : -0.1;
          zoomScale = Math.max(0.6, Math.min(1.9, Number((zoomScale + delta).toFixed(2))));
          const hintEl = previewWrap.querySelector(".court-3d-hint");
          if (hintEl) hintEl.textContent = "Kéo để xoay 3D • Cuộn chuột để phóng to/thu nhỏ (" + Math.round(zoomScale * 100) + "%)";
          draw3DCourt(cv, draftCourt, sportTitle);
        }, { passive: false });

        cv.addEventListener("mousedown", function (ev) {
          dragging = true;
          dragMoved = false;
          lastMouseX = ev.clientX;
          lastMouseY = ev.clientY;
        });
        cv.addEventListener("click", function (ev) {
          if (dragMoved || !draftEquipment.length) return;
          const rect = cv.getBoundingClientRect();
          const nx = (ev.clientX - rect.left) / Math.max(1, rect.width);
          const ny = (ev.clientY - rect.top) / Math.max(1, rect.height);
          const idx = Math.min(selectedEqIndex, draftEquipment.length - 1);
          draftEquipment[idx].x = Math.max(36, Math.min(484, Math.round(nx * 520)));
          draftEquipment[idx].y = Math.max(36, Math.min(254, Math.round(ny * 306)));
          draftEquipment[idx].zone = "Tọa độ (" + draftEquipment[idx].x + ", " + draftEquipment[idx].y + ")";
          renderEquipmentEditor();
          window.SportApp.toast("Đã đặt vị trí " + draftEquipment[idx].name + " lên sân 3D.");
        });
      } else {
        previewWrap.innerHTML = window.SportAPI.renderCourtSVG(draftCourt, sportTitle);
        const svgEl = previewWrap.querySelector("svg");
        if (svgEl) {
          svgEl.classList.add("interactive");
          svgEl.addEventListener("click", function (ev) {
            if (!draftEquipment.length) return;
            const idx = Math.min(selectedEqIndex, draftEquipment.length - 1);
            const rect = svgEl.getBoundingClientRect();
            const sx = Math.round(((ev.clientX - rect.left) / Math.max(1, rect.width)) * 520);
            const sy = Math.round(((ev.clientY - rect.top) / Math.max(1, rect.height)) * 306);
            draftEquipment[idx].x = Math.max(36, Math.min(484, sx));
            draftEquipment[idx].y = Math.max(36, Math.min(254, sy));
            draftEquipment[idx].zone = "Tọa độ (" + draftEquipment[idx].x + ", " + draftEquipment[idx].y + ")";
            renderEquipmentEditor();
            window.SportApp.toast("Đã đặt vị trí " + draftEquipment[idx].name + " lên sân SVG.");
          });
        }
      }

      previewLegend.innerHTML = draftEquipment.length
        ? draftEquipment.map(function (eq, idx) {
            return (
              '<div class="eq-chip" style="cursor:pointer;' + (idx === selectedEqIndex ? "border-color:var(--brand);background:var(--bg-tint);" : "") + '" data-pick-eq="' + idx + '">' +
              '<span class="eq-num">' + (idx + 1) + '</span>' +
              '<div><strong>' + window.SportApp.escapeHtml(eq.name) + '</strong><div class="text-sm text-muted">SL: ' + eq.qty + ' • ' + window.SportApp.escapeHtml(eq.zone) + '</div></div>' +
              '</div>'
            );
          }).join("")
        : '<div class="text-sm text-muted">Chưa có thiết bị nào được đặt lên bản đồ sân.</div>';

      previewLegend.querySelectorAll("[data-pick-eq]").forEach(function (chip) {
        chip.addEventListener("click", function () {
          selectedEqIndex = Number(chip.getAttribute("data-pick-eq"));
          renderLiveCourtPreview();
        });
      });
    }

    function renderEquipmentEditor() {
      if (!draftEquipment.length) {
        eqListEl.innerHTML = '<div class="text-sm text-muted">Thêm lưới, cột, nón chiến thuật hoặc bóng ở ô bên trên rồi bấm trực tiếp lên sân SVG để đặt tọa độ.</div>';
      } else {
        if (selectedEqIndex >= draftEquipment.length) selectedEqIndex = 0;
        eqListEl.innerHTML = draftEquipment.map(function (eq, idx) {
          const rowCls = idx === selectedEqIndex ? "flex-between eq-editor-row is-selected" : "flex-between eq-editor-row";
          return (
            '<div class="' + rowCls + '">' +
            '<div style="cursor:pointer;" data-focus-eq="' + idx + '"><span class="eq-num" style="margin-right:8px;">' + (idx + 1) + '</span><strong>' + window.SportApp.escapeHtml(eq.name) + '</strong> <span class="text-sm text-muted">(SL: ' + eq.qty + ' • ' + window.SportApp.escapeHtml(eq.zone) + ')</span></div>' +
            '<button type="button" class="btn btn-danger btn-sm" data-rm-eq="' + idx + '">Xóa</button>' +
            '</div>'
          );
        }).join("");
        eqListEl.querySelectorAll("[data-focus-eq]").forEach(function (el) {
          el.addEventListener("click", function () {
            selectedEqIndex = Number(el.getAttribute("data-focus-eq"));
            renderEquipmentEditor();
          });
        });
        eqListEl.querySelectorAll("[data-rm-eq]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            draftEquipment.splice(Number(btn.getAttribute("data-rm-eq")), 1);
            renderEquipmentEditor();
          });
        });
      }
      renderLiveCourtPreview();
    }

    function loadSportIntoForm(sp) {
      selectedEqIndex = 0;
      if (!sp) {
        editIdEl.value = "";
        headingEl.textContent = "Thêm môn học mới (2 tiết / tuần) & Sân bãi";
        nameEl.value = "";
        periodsEl.value = "2 tiết / tuần";
        tagEl.value = "Thể chất THPT";
        descEl.value = "";
        courtTypeEl.value = "badminton";
        courtLenEl.value = 13.4;
        courtWidEl.value = 6.1;
        courtSurfEl.value = "Sân đa năng trường học";
        draftEquipment = [
          { id: window.SportAPI.uid("eq"), name: "Lưới tiêu chuẩn", qty: 1, zone: "Giữa sân", x: 260, y: 145 },
          { id: window.SportAPI.uid("eq"), name: "Nón chiến thuật", qty: 8, zone: "Góc sân", x: 74, y: 54 }
        ];
        renderEquipmentEditor();
        return;
      }
      editIdEl.value = sp.id;
      headingEl.textContent = "Đang cấu hình môn: " + sp.name;
      nameEl.value = sp.name;
      periodsEl.value = sp.periodsLabel || "2 tiết / tuần";
      tagEl.value = sp.tag || "GDTC THPT";
      descEl.value = sp.description || "";
      const c = sp.court || { type: "badminton", length: 13.4, width: 6.1, surface: "", equipment: [] };
      courtTypeEl.value = c.type || "badminton";
      courtLenEl.value = c.length || 13.4;
      courtWidEl.value = c.width || 6.1;
      courtSurfEl.value = c.surface || "";
      draftEquipment = JSON.parse(JSON.stringify(c.equipment || []));
      renderEquipmentEditor();
    }

    function renderSportsList() {
      const fStatus = filterStatusEl ? filterStatusEl.value : "all";
      const sports = window.SportAPI.getSports().filter(function (sp) {
        const st = sp.status || "active";
        return fStatus === "all" || st === fStatus;
      });
      if (!sports.length) {
        sportsListEl.innerHTML = '<div class="empty-state">Không có môn học nào thuộc trạng thái đang chọn.</div>';
        return;
      }
      sportsListEl.innerHTML = sports.map(function (sp) {
        const st = sp.status || "active";
        const stMeta = getSportStatusMeta(st);
        const eqCount = (sp.court && sp.court.equipment) ? sp.court.equipment.length : 0;
        const isCurrent = editIdEl.value === sp.id;
        const itemCls = "card mb-16 sport-cfg-item" + (isCurrent ? " is-active" : "") + (st === "disabled" ? " is-disabled-item" : "");
        const toggleLabel = st === "disabled" ? "Kích hoạt" : "Vô hiệu hóa";
        const isConfirmDel = pendingDeleteSportId === sp.id;
        return (
          '<div class="' + itemCls + '" style="padding:14px;">' +
          '<div class="flex-between">' +
          '<div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><strong>' + window.SportApp.escapeHtml(sp.name) + '</strong><span class="badge ' + stMeta.cls + '">' + stMeta.label + '</span></div>' +
          '<div class="text-sm text-muted">' + window.SportApp.escapeHtml(sp.periodsLabel || "2 tiết / tuần") + ' • ' + window.SportAPI.getCourtTypeLabel(sp.court.type) + ' (' + sp.court.length + 'm × ' + sp.court.width + 'm) • ' + eqCount + ' thiết bị</div></div>' +
          '<div class="table-actions">' +
          '<button type="button" class="btn btn-soft btn-sm" data-sel-sp="' + sp.id + '">Cấu hình</button>' +
          '<button type="button" class="btn btn-warn btn-sm" data-toggle-sp="' + sp.id + '">' + toggleLabel + '</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-sp="' + sp.id + '">' + (isConfirmDel ? "Xác nhận xóa?" : "Xóa") + '</button>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join("");

      sportsListEl.querySelectorAll("[data-sel-sp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const sp = window.SportAPI.getSportById(btn.getAttribute("data-sel-sp"));
          clearInvalid(form);
          showErrorBox("cfg-form-error", []);
          loadSportIntoForm(sp);
          renderSportsList();
        });
      });

      sportsListEl.querySelectorAll("[data-toggle-sp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const sp = window.SportAPI.getSportById(btn.getAttribute("data-toggle-sp"));
          if (!sp) return;
          const nextStatus = (sp.status || "active") === "disabled" ? "active" : "disabled";
          window.SportAPI.updateSport(sp.id, { status: nextStatus });
          window.SportApp.toast(nextStatus === "disabled" ? "Đã vô hiệu hóa môn " + sp.name + "." : "Đã kích hoạt lại môn " + sp.name + ".");
          renderSportsList();
        });
      });

      sportsListEl.querySelectorAll("[data-del-sp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const sid = btn.getAttribute("data-del-sp");
          if (window.SportAPI.getSports().length <= 1) {
            window.SportApp.toast("Cần giữ lại ít nhất 1 môn học trong chương trình.", "warning");
            return;
          }
          if (pendingDeleteSportId !== sid) {
            pendingDeleteSportId = sid;
            renderSportsList();
            return;
          }
          pendingDeleteSportId = "";
          window.SportAPI.deleteSport(sid);
          window.SportApp.toast("Đã xóa môn học.");
          loadSportIntoForm(window.SportAPI.getSports()[0]);
          renderSportsList();
        });
      });
    }

    document.getElementById("btn-new-sport").addEventListener("click", function () {
      loadSportIntoForm(null);
      renderSportsList();
      nameEl.focus();
    });

    document.getElementById("btn-add-eq").addEventListener("click", function () {
      const nm = eqNameEl.value.trim();
      if (!nm) {
        window.SportApp.toast("Vui lòng nhập tên thiết bị trước khi thêm.", "warning");
        return;
      }
      draftEquipment.push({
        id: window.SportAPI.uid("eq"),
        name: nm,
        qty: Number(eqQtyEl.value) || 1,
        zone: eqZoneEl.value
      });
      selectedEqIndex = draftEquipment.length - 1;
      eqNameEl.value = "";
      eqQtyEl.value = 1;
      renderEquipmentEditor();
    });

    [nameEl, courtTypeEl, courtLenEl, courtWidEl, courtSurfEl].forEach(function (el) {
      el.addEventListener("input", renderLiveCourtPreview);
      el.addEventListener("change", renderLiveCourtPreview);
    });

    const btnMode3d = document.getElementById("btn-court-mode-3d");
    const btnMode2d = document.getElementById("btn-court-mode-2d");
    const btnSpin = document.getElementById("btn-court-spin");
    const btnZoomIn = document.getElementById("btn-court-zoom-in");
    const btnZoomOut = document.getElementById("btn-court-zoom-out");
    const btnReset = document.getElementById("btn-court-reset");
    if (btnZoomIn) {
      btnZoomIn.addEventListener("click", function () {
        courtViewMode = "3d";
        zoomScale = Math.min(1.9, Number((zoomScale + 0.15).toFixed(2)));
        renderLiveCourtPreview();
      });
    }
    if (btnZoomOut) {
      btnZoomOut.addEventListener("click", function () {
        courtViewMode = "3d";
        zoomScale = Math.max(0.6, Number((zoomScale - 0.15).toFixed(2)));
        renderLiveCourtPreview();
      });
    }
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        courtViewMode = "3d";
        yaw = -0.48;
        pitch = 0.62;
        zoomScale = 1;
        renderLiveCourtPreview();
      });
    }
    if (btnMode3d) {
      btnMode3d.addEventListener("click", function () {
        courtViewMode = "3d";
        renderLiveCourtPreview();
      });
    }
    if (btnMode2d) {
      btnMode2d.addEventListener("click", function () {
        autoSpin = false;
        if (spinRaf) cancelAnimationFrame(spinRaf);
        if (btnSpin) btnSpin.className = "btn btn-soft btn-sm";
        courtViewMode = "2d";
        renderLiveCourtPreview();
      });
    }
    if (btnSpin) {
      btnSpin.addEventListener("click", function () {
        autoSpin = !autoSpin;
        courtViewMode = "3d";
        btnSpin.className = autoSpin ? "btn btn-accent btn-sm" : "btn btn-soft btn-sm";
        if (spinRaf) cancelAnimationFrame(spinRaf);
        if (autoSpin) {
          renderLiveCourtPreview();
          const stepSpin = function () {
            if (!autoSpin || courtViewMode !== "3d") return;
            yaw += 0.008;
            const cv = document.getElementById("adm-court-3d-canvas");
            const draftCourt = {
              type: courtTypeEl.value,
              length: Number(courtLenEl.value) || 13.4,
              width: Number(courtWidEl.value) || 6.1,
              surface: courtSurfEl.value.trim(),
              equipment: draftEquipment
            };
            draw3DCourt(cv, draftCourt, nameEl.value.trim() || window.SportAPI.getCourtTypeLabel(draftCourt.type));
            spinRaf = requestAnimationFrame(stepSpin);
          };
          spinRaf = requestAnimationFrame(stepSpin);
        }
      });
    }

    if (filterStatusEl) {
      filterStatusEl.addEventListener("change", renderSportsList);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearInvalid(form);
      const sportName = nameEl.value.trim();
      const courtLen = Number(courtLenEl.value);
      const courtWid = Number(courtWidEl.value);
      const editId = editIdEl.value;
      const errors = [];

      if (sportName.length < 2) {
        nameEl.classList.add("is-invalid");
        errors.push("Tên môn học phải có ít nhất 2 ký tự.");
      } else {
        const dup = window.SportAPI.getSports().find(function (s) {
          return s.name.toLowerCase() === sportName.toLowerCase() && s.id !== editId;
        });
        if (dup) {
          nameEl.classList.add("is-invalid");
          errors.push("Tên môn học này đã tồn tại trong chương trình.");
        }
      }
      if (!courtLen || courtLen <= 0) {
        courtLenEl.classList.add("is-invalid");
        errors.push("Chiều dài sân phải lớn hơn 0m.");
      }
      if (!courtWid || courtWid <= 0) {
        courtWidEl.classList.add("is-invalid");
        errors.push("Chiều rộng sân phải lớn hơn 0m.");
      }
      if (errors.length) {
        showErrorBox("cfg-form-error", errors);
        return;
      }
      showErrorBox("cfg-form-error", []);

      const summaryEq = draftEquipment.map(function (eq) { return eq.name + " (x" + eq.qty + ")"; }).join(", ");
      const payload = {
        name: sportName,
        periodsPerWeek: 2,
        periodsLabel: periodsEl.value.trim() || "2 tiết / tuần",
        session1: "Tiết 1: Phân tích kỹ thuật & Mô phỏng 3D",
        session2: "Tiết 2: Thực hành sân bãi & Chấm điểm",
        tag: tagEl.value.trim() || "GDTC THPT",
        gradeRange: "Khối 10 - 12",
        description: descEl.value.trim() || "Môn học Giáo dục thể chất THPT chuẩn 2 tiết / tuần.",
        equipmentSummary: summaryEq || "Dụng cụ cơ bản theo môn",
        court: {
          type: courtTypeEl.value,
          length: courtLen,
          width: courtWid,
          surface: courtSurfEl.value.trim() || "Sân học tập THPT",
          equipment: draftEquipment
        }
      };

      if (editId) {
        window.SportAPI.updateSport(editId, payload);
        window.SportApp.toast("Đã lưu cấu hình môn (2 tiết / tuần) & đồng bộ bản đồ sân bãi sang trang Học sinh!");
      } else {
        payload.status = "active";
        const created = window.SportAPI.addSport(payload);
        editIdEl.value = created.id;
        window.SportApp.toast("Đã thêm môn học mới (2 tiết / tuần) cùng bản đồ sân bãi!");
      }
      renderSportsList();
    });

    const initialSports = window.SportAPI.getSports();
    if (initialSports[0]) loadSportIntoForm(initialSports[0]);
    else loadSportIntoForm(null);
    renderSportsList();
  }

  function mountBorderTrackCars() {
    const targets = document.querySelectorAll(".role-hero-monolith, .page-content > .card, .page-content > .grid-2 > .card, .page-content > .grid-2 > div > .card");
    const supercars = [
      '<svg viewBox="0 0 110 28" width="92" height="24" aria-hidden="true">' +
        '<path d="M2 18 L20 15 L18 20 Z" fill="#f97316" opacity="0.9"/>' +
        '<path d="M16 6 L24 6 L26 16 L18 16 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1"/>' +
        '<path d="M20 19 L25 14 L38 11 L46 9 L55 11 L68 14 L94 17 L98 20 L20 20 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.1"/>' +
        '<path d="M48 11 C53 7 60 8 63 13" fill="none" stroke="#f8fafc" stroke-width="1.5"/>' +
        '<circle cx="53" cy="11" r="2.6" fill="#fbbf24"/>' +
        '<path d="M90 17 L104 16 L104 20 L88 20 Z" fill="#991b1b" stroke="#fbbf24" stroke-width="1"/>' +
        '<rect x="16" y="15" width="3" height="4" rx="1" fill="#ef4444"/>' +
        '<circle cx="31" cy="20" r="5.5" fill="#020617" stroke="#ef4444" stroke-width="1.6"/>' +
        '<circle cx="31" cy="20" r="2.2" fill="#fbbf24"/>' +
        '<circle cx="80" cy="20" r="5.2" fill="#020617" stroke="#ef4444" stroke-width="1.6"/>' +
        '<circle cx="80" cy="20" r="2" fill="#fbbf24"/>' +
      '</svg>',
      '<svg viewBox="0 0 110 28" width="92" height="24" aria-hidden="true">' +
        '<path d="M3 18 L20 16 L18 20 Z" fill="#34d399" opacity="0.85"/>' +
        '<path d="M18 11 L24 6 L29 13 Z" fill="#022c22" stroke="#34d399" stroke-width="1.1"/>' +
        '<path d="M22 20 L26 14 L42 8 L60 8 L78 12 L98 16 L96 20 Z" fill="#059669" stroke="#6ee7b7" stroke-width="1.2"/>' +
        '<path d="M44 9 L59 9 L69 13 L40 13 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>' +
        '<path d="M52 14 L68 14 L63 18 L48 18 Z" fill="#022c22"/>' +
        '<path d="M90 16 L97 15 L95 18 Z" fill="#e0f2fe"/>' +
        '<circle cx="36" cy="20" r="4.8" fill="#020617" stroke="#fbbf24" stroke-width="1.5"/>' +
        '<circle cx="36" cy="20" r="1.8" fill="#34d399"/>' +
        '<circle cx="79" cy="20" r="4.8" fill="#020617" stroke="#fbbf24" stroke-width="1.5"/>' +
        '<circle cx="79" cy="20" r="1.8" fill="#34d399"/>' +
      '</svg>',
      '<svg viewBox="0 0 110 28" width="92" height="24" aria-hidden="true">' +
        '<path d="M2 18 L20 15 L18 20 Z" fill="#38bdf8" opacity="0.9"/>' +
        '<path d="M16 6 L24 6 L26 16 L18 16 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.1"/>' +
        '<path d="M20 19 L25 14 L38 11 L46 9 L55 11 L68 14 L94 17 L98 20 L20 20 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>' +
        '<path d="M48 11 C53 7 60 8 63 13" fill="none" stroke="#38bdf8" stroke-width="1.5"/>' +
        '<circle cx="53" cy="11" r="2.6" fill="#e0f2fe"/>' +
        '<path d="M90 17 L104 16 L104 20 L88 20 Z" fill="#0284c7" stroke="#7dd3fc" stroke-width="1"/>' +
        '<circle cx="31" cy="20" r="5.5" fill="#020617" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<circle cx="31" cy="20" r="2.2" fill="#e0f2fe"/>' +
        '<circle cx="80" cy="20" r="5.2" fill="#020617" stroke="#38bdf8" stroke-width="1.6"/>' +
        '<circle cx="80" cy="20" r="2" fill="#e0f2fe"/>' +
      '</svg>',
      '<svg viewBox="0 0 110 28" width="92" height="24" aria-hidden="true">' +
        '<path d="M2 18 L20 16 L18 20 Z" fill="#38bdf8" opacity="0.85"/>' +
        '<path d="M19 10 L25 6 L30 13 Z" fill="#0f172a" stroke="#fbbf24" stroke-width="1.1"/>' +
        '<path d="M22 20 L27 13 L43 8 L61 8 L79 12 L99 16 L96 20 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.2"/>' +
        '<path d="M45 9 L60 9 L70 13 L41 13 Z" fill="#090d16" stroke="#38bdf8" stroke-width="1"/>' +
        '<path d="M51 14 L68 14 L62 18 L47 18 Z" fill="#090d16"/>' +
        '<path d="M91 16 L98 15 L96 18 Z" fill="#ffffff"/>' +
        '<circle cx="36" cy="20" r="4.8" fill="#020617" stroke="#0f172a" stroke-width="1.5"/>' +
        '<circle cx="36" cy="20" r="1.8" fill="#fbbf24"/>' +
        '<circle cx="80" cy="20" r="4.8" fill="#020617" stroke="#0f172a" stroke-width="1.5"/>' +
        '<circle cx="80" cy="20" r="1.8" fill="#fbbf24"/>' +
      '</svg>'
    ];

    targets.forEach(function (el, idx) {
      if (el.querySelector(".adm-race-lane")) return;
      const lane = document.createElement("div");
      lane.className = "adm-race-lane";
      const runner = document.createElement("div");
      runner.className = "adm-race-runner" + (idx % 3 === 0 ? " is-fast" : (idx % 3 === 2 ? " is-slow" : ""));
      const car = document.createElement("div");
      car.className = "adm-race-car";
      car.innerHTML = supercars[idx % supercars.length];
      runner.appendChild(car);
      lane.appendChild(runner);
      el.appendChild(lane);
    });
  }

  let sfxCtx = null;
  let sfxReady = false;

  function playCockpitSfx(type) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sfxCtx) sfxCtx = new AudioCtx();
      if (sfxCtx.state === "suspended") sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      if (type === "hover") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.032);
        gain.gain.setValueAtTime(0.022, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        osc.start(now);
        osc.stop(now + 0.036);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.075);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
        osc.start(now);
        osc.stop(now + 0.09);
      }
    } catch (e) {}
  }

  function initCockpitSfx() {
    if (sfxReady) return;
    sfxReady = true;
    document.addEventListener("pointerenter", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest(".sidebar .nav-item, .role-hero-actions .btn")) {
        playCockpitSfx("hover");
      }
    }, true);
    document.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest(".sidebar .nav-item, .btn")) {
        playCockpitSfx("click");
      }
    }, true);
  }

  function parseClasses(str) {
    return String(str || "")
      .split(",")
      .map(function (s) { return s.trim().toUpperCase(); })
      .filter(function (s, i, arr) { return s && arr.indexOf(s) === i; });
  }

  function initAdminClassAssignment() {
    const admin = window.SportApp.requireAuth(["admin"]);
    if (!admin) return;
    window.SportApp.renderShell("admin-class-assignment", "Phân chia lớp cho Giáo viên");

    const PRESET_CLASSES = ["10A1", "10A2", "10A3", "11A1", "11A2", "11A3", "12A1", "12A2", "12A3"];
    const form = document.getElementById("ca-assign-form");
    const teacherSel = document.getElementById("ca-teacher");
    const gradeSel = document.getElementById("ca-grade");
    const deptInp = document.getElementById("ca-dept");
    const chipsWrap = document.getElementById("ca-class-chips");
    const customInp = document.getElementById("ca-custom-classes");
    const searchEl = document.getElementById("ca-search");
    const filterGrade = document.getElementById("ca-filter-grade");
    const tbody = document.getElementById("ca-teacher-tbody");
    const coverageBody = document.getElementById("ca-class-coverage");

    function renderClassChips(selectedList) {
      const selSet = selectedList || [];
      chipsWrap.innerHTML = PRESET_CLASSES.map(function (cls) {
        const checked = selSet.indexOf(cls) !== -1;
        return (
          '<label class="ca-class-chip' + (checked ? " is-checked" : "") + '">' +
          '<input type="checkbox" value="' + cls + '"' + (checked ? " checked" : "") + '>' +
          '<span>' + cls + '</span>' +
          '</label>'
        );
      }).join("");
      chipsWrap.querySelectorAll("input[type='checkbox']").forEach(function (cb) {
        cb.addEventListener("change", function () {
          cb.parentElement.classList.toggle("is-checked", cb.checked);
        });
      });
    }

    function loadTeacherToForm(tid) {
      const t = window.SportAPI.getUsers().find(function (u) { return u.id === tid && u.role === "teacher"; });
      if (!t) {
        renderClassChips([]);
        customInp.value = "";
        return;
      }
      teacherSel.value = t.id;
      gradeSel.value = t.grade || "11";
      deptInp.value = t.department || "Tổ Thể dục";
      const clsList = parseClasses(t.className);
      renderClassChips(clsList);
      const extras = clsList.filter(function (c) { return PRESET_CLASSES.indexOf(c) === -1; });
      customInp.value = extras.join(", ");
    }

    function populateTeacherOptions(keepId) {
      const teachers = window.SportAPI.getUsers().filter(function (u) { return u.role === "teacher"; });
      if (!teachers.length) {
        teacherSel.innerHTML = '<option value="">Chưa có tài khoản Giáo viên</option>';
        renderClassChips([]);
        return;
      }
      teacherSel.innerHTML = teachers.map(function (t) {
        return '<option value="' + t.id + '">' + window.SportApp.escapeHtml(t.name) + ' (' + window.SportApp.escapeHtml(t.email) + ')</option>';
      }).join("");
      const pick = keepId && teachers.some(function (t) { return t.id === keepId; }) ? keepId : teachers[0].id;
      loadTeacherToForm(pick);
    }

    function renderAll() {
      const users = window.SportAPI.getUsers();
      const teachers = users.filter(function (u) { return u.role === "teacher"; });
      const students = users.filter(function (u) { return u.role === "student"; });

      const allAssignedClasses = [];
      teachers.forEach(function (t) {
        parseClasses(t.className).forEach(function (c) {
          if (allAssignedClasses.indexOf(c) === -1) allAssignedClasses.push(c);
        });
      });

      document.getElementById("ca-stat-teachers").textContent = teachers.length;
      document.getElementById("ca-stat-classes").textContent = allAssignedClasses.length + " lớp";
      document.getElementById("ca-stat-students").textContent = students.length;

      const kw = String(searchEl.value || "").trim().toLowerCase();
      const gVal = filterGrade.value;
      const filtered = teachers.filter(function (t) {
        const mKw = !kw || t.name.toLowerCase().indexOf(kw) !== -1 || String(t.className || "").toLowerCase().indexOf(kw) !== -1;
        const mGrade = gVal === "all" || String(t.grade || "") === gVal;
        return mKw && mGrade;
      });

      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">Không tìm thấy giáo viên phù hợp.</td></tr>';
      } else {
        tbody.innerHTML = filtered.map(function (t) {
          const clsList = parseClasses(t.className);
          const stuCount = students.filter(function (s) {
            return clsList.indexOf(String(s.className || "").trim().toUpperCase()) !== -1;
          }).length;
          const tagsHtml = clsList.length
            ? clsList.map(function (c) {
                return '<span class="ca-tag-pill">' + window.SportApp.escapeHtml(c) + '<button type="button" class="ca-tag-rm" data-rm-cls="' + c + '" data-tid="' + t.id + '" title="Gỡ lớp">×</button></span>';
              }).join("")
            : '<span class="text-muted text-sm">Chưa phân lớp</span>';

          return (
            '<tr>' +
            '<td><strong>' + window.SportApp.escapeHtml(t.name) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(t.department || "Tổ Thể dục") + '</div></td>' +
            '<td><span class="badge badge-blue">Khối ' + window.SportApp.escapeHtml(t.grade || "11") + '</span></td>' +
            '<td>' + tagsHtml + '</td>' +
            '<td>' + stuCount + ' HS</td>' +
            '<td><div class="table-actions">' +
            '<button type="button" class="btn btn-soft btn-sm" data-pick-t="' + t.id + '">Phân lớp</button>' +
            '<button type="button" class="btn btn-accent btn-sm" data-view-t="' + t.id + '">Xem GV</button>' +
            '</div></td>' +
            '</tr>'
          );
        }).join("");

        tbody.querySelectorAll("[data-pick-t]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            loadTeacherToForm(btn.getAttribute("data-pick-t"));
            form.scrollIntoView({ behavior: "smooth" });
          });
        });

        tbody.querySelectorAll("[data-view-t]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const target = window.SportAPI.getUsers().find(function (u) { return u.id === btn.getAttribute("data-view-t"); });
            if (target) window.SportApp.startImpersonation(target);
          });
        });

        tbody.querySelectorAll("[data-rm-cls]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const tid = btn.getAttribute("data-tid");
            const rmCls = btn.getAttribute("data-rm-cls");
            const t = window.SportAPI.getUsers().find(function (u) { return u.id === tid; });
            if (!t) return;
            const next = parseClasses(t.className).filter(function (c) { return c !== rmCls; });
            window.SportAPI.updateUser(tid, { className: next.join(", ") });
            window.SportApp.toast("Đã gỡ lớp " + rmCls + " khỏi " + t.name + ".");
            if (teacherSel.value === tid) loadTeacherToForm(tid);
            renderAll();
          });
        });
      }

      const fullClassPool = PRESET_CLASSES.slice();
      allAssignedClasses.forEach(function (c) {
        if (fullClassPool.indexOf(c) === -1) fullClassPool.push(c);
      });
      coverageBody.innerHTML = fullClassPool.map(function (cls) {
        const owners = teachers.filter(function (t) {
          return parseClasses(t.className).indexOf(cls) !== -1;
        });
        const ownerNames = owners.map(function (t) { return window.SportApp.escapeHtml(t.name); }).join(", ");
        return (
          '<tr>' +
          '<td><strong>' + window.SportApp.escapeHtml(cls) + '</strong></td>' +
          '<td>' + (owners.length ? ownerNames : '<span class="text-muted">Chưa có giáo viên</span>') + '</td>' +
          '<td>' + (owners.length ? '<span class="badge badge-green">Đã phân công</span>' : '<span class="badge badge-orange">Cần phân lớp</span>') + '</td>' +
          '</tr>'
        );
      }).join("");
    }

    teacherSel.addEventListener("change", function () {
      loadTeacherToForm(teacherSel.value);
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      const tid = teacherSel.value;
      if (!tid) {
        window.SportApp.toast("Vui lòng tạo ít nhất 1 tài khoản Giáo viên trước.", "warning");
        return;
      }
      const checked = [];
      chipsWrap.querySelectorAll("input[type='checkbox']:checked").forEach(function (cb) {
        checked.push(cb.value);
      });
      const customList = parseClasses(customInp.value);
      const merged = checked.concat(customList).filter(function (c, i, arr) { return c && arr.indexOf(c) === i; });

      window.SportAPI.updateUser(tid, {
        grade: gradeSel.value,
        className: merged.join(", "),
        department: deptInp.value.trim() || "Tổ Thể dục"
      });
      window.SportApp.toast("Đã lưu phân công lớp cho giáo viên thành công.");
      populateTeacherOptions(tid);
      renderAll();
    });

    searchEl.addEventListener("input", renderAll);
    filterGrade.addEventListener("change", renderAll);
    populateTeacherOptions();
    renderAll();
  }

  let sidebarObserver = null;

  function cleanAdminChrome() {
    const navWrap = document.querySelector(".sidebar .sidebar-nav");
    if (navWrap && !navWrap.querySelector('[data-nav-key="admin-class-assignment"]')) {
      const link = document.createElement("a");
      const isCurrent = document.body.getAttribute("data-page") === "admin-class-assignment";
      link.className = "nav-item" + (isCurrent ? " active" : "");
      link.href = "admin-class-assignment.html";
      link.setAttribute("data-nav-key", "admin-class-assignment");
      link.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
        '<rect x="3" y="4" width="18" height="14" rx="2"></rect>' +
        '<line x1="8" y1="21" x2="16" y2="21"></line>' +
        '<line x1="12" y1="18" x2="12" y2="21"></line>' +
        '</svg><span>Phân chia lớp GV</span>';
      const userLink = navWrap.querySelector('a[href*="admin-user-management.html"]');
      if (userLink && userLink.nextSibling) {
        navWrap.insertBefore(link, userLink.nextSibling);
      } else {
        navWrap.appendChild(link);
      }
    }
    document.querySelectorAll(".sidebar .nav-item span").forEach(function (sp) {
      const txt = sp.textContent.trim();
      if (txt === "Tổng quan & 4 Mùa") sp.textContent = "Tổng quan";
      if (txt === "Cài đặt & VFX 4 Mùa") sp.textContent = "Cài đặt";
    });
    const topTitle = document.querySelector(".topbar-title");
    if (topTitle && topTitle.textContent.indexOf("4 Mùa") !== -1) {
      topTitle.textContent = "Cài đặt hệ thống";
    }
    const topChip = document.querySelector(".topbar-theme-chip");
    if (topChip) topChip.textContent = "ADMIN COMMAND";
    const sideMotto = document.querySelector(".sidebar-role-motto");
    if (sideMotto) sideMotto.textContent = "ADMIN COMMAND";
    const subBanner = document.getElementById("role-sub-banner");
    if (subBanner) {
      const kicker = subBanner.querySelector(".role-sub-banner-kicker");
      if (kicker) kicker.textContent = "SPORTCOACH COMMAND • TRUNG TÂM QUẢN TRỊ";
      const h2 = subBanner.querySelector("h2");
      if (h2 && h2.textContent.indexOf("4 Mùa") !== -1) {
        h2.textContent = "Cài đặt hệ thống";
      }
      const p = subBanner.querySelector("p");
      if (p && p.textContent.indexOf("4 mùa") !== -1) {
        p.textContent = "Trung tâm vận hành toàn trường — đồng bộ nhân sự, phân khối lớp và bản đồ sân bãi 3D.";
      }
    }
    const sidebarEl = document.getElementById("app-sidebar");
    if (sidebarEl && !sidebarObserver && typeof MutationObserver !== "undefined") {
      sidebarObserver = new MutationObserver(function () {
        sidebarObserver.disconnect();
        cleanAdminChrome();
        sidebarObserver.observe(sidebarEl, { childList: true, subtree: true });
      });
      sidebarObserver.observe(sidebarEl, { childList: true, subtree: true });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "admin-dashboard") {
      initAdminDashboard();
      mountBorderTrackCars();
      cleanAdminChrome();
      initCockpitSfx();
    }
    if (page === "admin-user-management") {
      initAdminUsers();
      mountBorderTrackCars();
      cleanAdminChrome();
      initCockpitSfx();
    }
    if (page === "admin-class-assignment") {
      initAdminClassAssignment();
      mountBorderTrackCars();
      cleanAdminChrome();
      initCockpitSfx();
    }
    if (page === "admin-sport-config") {
      initAdminSportConfig();
      mountBorderTrackCars();
      cleanAdminChrome();
      initCockpitSfx();
    }
    if (page === "settings" || page === "notifications" || page === "profile") {
      if (document.body.getAttribute("data-role") === "admin") {
        mountBorderTrackCars();
        cleanAdminChrome();
        initCockpitSfx();
      }
    }
  });
})();
