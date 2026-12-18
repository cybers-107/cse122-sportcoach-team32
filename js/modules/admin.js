(function () {
  "use strict";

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
    const colA = styles.getPropertyValue("--brand").trim() || "#10b981";
    const colB = styles.getPropertyValue("--accent").trim() || "#fbbf24";
    const gridColor = isDark ? "rgba(167, 243, 208, 0.18)" : "#e2e8f0";
    const axisColor = isDark ? "#a7cfc3" : "#64748b";
    const valColor = isDark ? "#fde68a" : "#0f172a";
    const lblColor = isDark ? "#f1f5f9" : "#334155";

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
    window.SportApp.renderShell("admin-dashboard", "Tổng quan Quản trị & Kỹ xảo 4 Mùa");
    window.SportApp.renderSeasonSelector("adm-season-selector");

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
    const tbody = document.getElementById("u-table-body");

    function resetForm() {
      form.reset();
      editIdEl.value = "";
      headingEl.textContent = "Tạo tài khoản mới";
      cancelBtn.style.display = "none";
      document.getElementById("u-password").value = "123";
    }

    function renderUsers() {
      const kw = String(searchEl.value || "").trim().toLowerCase();
      const rVal = filterRole.value;
      const gVal = filterGrade.value;

      const list = window.SportAPI.getUsers().filter(function (u) {
        const mKw = !kw || u.name.toLowerCase().indexOf(kw) !== -1 || u.email.toLowerCase().indexOf(kw) !== -1 || String(u.className || "").toLowerCase().indexOf(kw) !== -1;
        const mRole = rVal === "all" || u.role === rVal;
        const mGrade = gVal === "all" || String(u.grade || "") === gVal;
        return mKw && mRole && mGrade;
      });

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Không tìm thấy tài khoản nào phù hợp.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(function (u) {
        const roleCls = u.role === "admin" ? "badge-orange" : (u.role === "teacher" ? "badge-blue" : "badge-brand");
        const canImpersonate = u.role === "student" || u.role === "teacher";
        const isSelf = u.id === admin.id;
        return (
          '<tr>' +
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
          '<td>' + window.SportApp.escapeHtml(u.createdAt || "") + '</td>' +
          '<td><div class="table-actions">' +
          (canImpersonate ? '<button type="button" class="btn btn-accent btn-sm" data-impersonate="' + u.id + '">Truy cập tài khoản</button>' : '') +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-u="' + u.id + '">Sửa</button>' +
          (!isSelf ? '<button type="button" class="btn btn-danger btn-sm" data-del-u="' + u.id + '">Xóa</button>' : '') +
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

      tbody.querySelectorAll("[data-del-u]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          window.SportAPI.deleteUser(btn.getAttribute("data-del-u"));
          window.SportApp.toast("Đã xóa tài khoản khỏi hệ thống.");
          renderUsers();
        });
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("u-email").value.trim().toLowerCase();
      const editId = editIdEl.value;
      const existing = window.SportAPI.findUserByEmail(email);
      if (existing && existing.id !== editId) {
        window.SportApp.toast("Email này đã tồn tại trên hệ thống.", "error");
        return;
      }

      const role = document.getElementById("u-role").value;
      const payload = {
        name: document.getElementById("u-name").value.trim(),
        email: email,
        password: document.getElementById("u-password").value.trim() || "123",
        role: role,
        grade: role === "admin" ? "" : document.getElementById("u-grade").value,
        className: role === "admin" ? "Toàn trường" : document.getElementById("u-class").value.trim(),
        department: document.getElementById("u-dept").value.trim() || (role === "teacher" ? "Tổ Thể dục" : (role === "admin" ? "Quản trị hệ thống" : "Học sinh THPT"))
      };

      if (editId) {
        window.SportAPI.updateUser(editId, payload);
        window.SportApp.toast("Đã cập nhật thông tin tài khoản.");
      } else {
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
    renderUsers();
  }

  function initAdminSportConfig() {
    const admin = window.SportApp.requireAuth(["admin"]);
    if (!admin) return;
    window.SportApp.renderShell("admin-sport-config", "Cấu hình 2 tiết / tuần & Bản đồ sân bãi SVG");

    const sportsListEl = document.getElementById("cfg-sport-list");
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

    function renderLiveCourtPreview() {
      const draftCourt = {
        type: courtTypeEl.value,
        length: Number(courtLenEl.value) || 13.4,
        width: Number(courtWidEl.value) || 6.1,
        surface: courtSurfEl.value.trim(),
        equipment: draftEquipment
      };
      previewWrap.innerHTML = window.SportAPI.renderCourtSVG(draftCourt, nameEl.value.trim() || window.SportAPI.getCourtTypeLabel(draftCourt.type));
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
      const sports = window.SportAPI.getSports();
      sportsListEl.innerHTML = sports.map(function (sp) {
        const eqCount = (sp.court && sp.court.equipment) ? sp.court.equipment.length : 0;
        const itemCls = editIdEl.value === sp.id ? "card mb-16 sport-cfg-item is-active" : "card mb-16 sport-cfg-item";
        return (
          '<div class="' + itemCls + '" style="padding:14px;">' +
          '<div class="flex-between">' +
          '<div><strong>' + window.SportApp.escapeHtml(sp.name) + '</strong><div class="text-sm text-muted">' + window.SportApp.escapeHtml(sp.periodsLabel || "2 tiết / tuần") + ' • ' + window.SportAPI.getCourtTypeLabel(sp.court.type) + ' (' + sp.court.length + 'm × ' + sp.court.width + 'm) • ' + eqCount + ' thiết bị</div></div>' +
          '<div class="table-actions">' +
          '<button type="button" class="btn btn-soft btn-sm" data-sel-sp="' + sp.id + '">Cấu hình</button>' +
          '<button type="button" class="btn btn-danger btn-sm" data-del-sp="' + sp.id + '">Xóa</button>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join("");

      sportsListEl.querySelectorAll("[data-sel-sp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const sp = window.SportAPI.getSportById(btn.getAttribute("data-sel-sp"));
          loadSportIntoForm(sp);
          renderSportsList();
        });
      });

      sportsListEl.querySelectorAll("[data-del-sp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (window.SportAPI.getSports().length <= 1) {
            window.SportApp.toast("Cần giữ lại ít nhất 1 môn học trong chương trình.", "warning");
            return;
          }
          window.SportAPI.deleteSport(btn.getAttribute("data-del-sp"));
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

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const summaryEq = draftEquipment.map(function (eq) { return eq.name + " (x" + eq.qty + ")"; }).join(", ");
      const payload = {
        name: nameEl.value.trim(),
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
          length: Number(courtLenEl.value) || 13.4,
          width: Number(courtWidEl.value) || 6.1,
          surface: courtSurfEl.value.trim() || "Sân học tập THPT",
          equipment: draftEquipment
        }
      };

      if (editIdEl.value) {
        window.SportAPI.updateSport(editIdEl.value, payload);
        window.SportApp.toast("Đã lưu cấu hình môn (2 tiết / tuần) & đồng bộ bản đồ sân bãi sang trang Học sinh!");
      } else {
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

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "admin-dashboard") initAdminDashboard();
    if (page === "admin-user-management") initAdminUsers();
    if (page === "admin-sport-config") initAdminSportConfig();
  });
})();
