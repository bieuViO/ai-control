/* =====================================================================
   DOANH THU – xem doanh thu (báo cáo thu tiền OneBSS) của anh theo tháng, từng khách hàng, ngay trong app.
   File riêng, nạp sau script chính của index.html (dùng lại: api, openSheet, closeSheet, toast, esc, el, svg,
   connected, fmtMoney). Dữ liệu lấy từ tab DOANH_THU (Sheet AI_CONTROL) qua backend DoanhThu.gs (dt.get).
   Nút "Lấy báo cáo mới nhất" → job 'doanh_thu' → extension VNPT Nhắc Nợ trên máy tính lấy báo cáo từ OneBSS → dt.save.
   Xem dữ liệu đã lấy thì KHÔNG cần máy tính bật.
   ===================================================================== */
"use strict";
(function () {
  var css = [
    ".dtbar{display:flex;gap:8px;margin-top:10px;align-items:center}.dtbar select{flex:1;min-width:0;border:1px solid var(--line);border-radius:10px;padding:10px;font-size:14px;background:#fff}",
    ".dtsum{margin-top:12px;border-radius:14px;padding:12px 14px;background:var(--blue-soft);color:#12326B}.dtsum b{display:block;font-size:22px;color:var(--blue)}.dtsum small{display:block;font-size:12.5px;margin-top:3px;color:var(--mute)}",
    ".dtq{width:100%;box-sizing:border-box;margin-top:10px;border:1px solid var(--line);border-radius:10px;padding:10px;font-size:14px}",
    ".dtcard{display:block;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:14px;padding:11px 12px;margin-top:9px;color:var(--text)}",
    ".dtcard .hd{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}.dtcard .hd b{font-size:14px;font-weight:600;word-break:break-word}.dtcard .hd em{font-style:normal;font-weight:700;color:var(--blue);white-space:nowrap}",
    ".dtcard .ln{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#334;border-top:1px dashed var(--line);margin-top:8px;padding-top:6px}.dtcard .ln span:last-child{white-space:nowrap;font-weight:600}",
    ".dtmsg{margin-top:10px;font-size:13px}"
  ].join("");
  var stl = document.createElement("style"); stl.textContent = css; document.head.appendChild(stl);

  var D = { ky: "", thang: [], rows: [], cap: "", q: "", busy: false, open: {}, timer: null, loaded: false };
  function z(n) { return ("0" + n).slice(-2); }
  function money(n) { return fmtMoney(Math.round(n || 0)); }
  function kyVN(k) { return k ? (k.slice(5) + "/" + k.slice(0, 4)) : ""; }
  function curKy() { var d = new Date(); return d.getFullYear() + "-" + z(d.getMonth() + 1); }
  function capVN(s) { var m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2})/.exec(String(s || "")); return m ? (m[4] + " " + m[3] + "/" + m[2]) : ""; }
  function noAcc(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
  function setMsg(t, err) { var m = el("dtMsg"); if (!m) return; m.innerHTML = t ? '<div class="note ' + (err ? "err" : "info") + '" style="margin-top:0">' + esc(t) + "</div>" : ""; }

  /* Gom các dòng theo khách (tên khách), sắp xếp doanh thu giảm dần */
  function groups() {
    var q = noAcc(D.q).trim(), map = {}, out = [];
    D.rows.forEach(function (r) {
      var key = String(r[1] || "(không tên)").trim();
      if (q && noAcc(key + " " + r[2] + " " + r[3]).indexOf(q) < 0) return;
      var g = map[key] || (map[key] = { ten: key, tong: 0, ds: [] });
      g.tong += r[10]; g.ds.push(r);
    });
    Object.keys(map).forEach(function (k) { out.push(map[k]); });
    return out.sort(function (a, b) { return b.tong - a.tong; });
  }

  function renderList() {
    var box = el("dtList"); if (!box) return;
    var gs = groups(), tong = 0, tien = 0, vat = 0, n = 0;
    gs.forEach(function (g) { g.ds.forEach(function (r) { tong += r[10]; tien += r[8]; vat += r[9]; n++; }); });
    var sum = el("dtSum");
    if (sum) sum.innerHTML = D.rows.length
      ? '<small>Doanh thu tháng ' + esc(kyVN(D.ky)) + (D.q ? " (đang lọc)" : "") + '</small><b>' + money(tong) + ' đ</b><small>' + gs.length + ' khách · ' + n + ' khoản · chưa VAT ' + money(tien) + ' · VAT ' + money(vat) + '</small>' +
        (D.cap ? '<small>Cập nhật lúc ' + esc(capVN(D.cap)) + '</small>' : "")
      : '<small>Tháng ' + esc(kyVN(D.ky)) + '</small><b>Chưa có dữ liệu</b><small>Bấm “Lấy báo cáo mới nhất” (máy tính cần bật, Chrome đã đăng nhập OneBSS).</small>';
    box.innerHTML = gs.map(function (g, i) {
      var open = D.open[g.ten];
      var h = '<button type="button" class="dtcard" data-g="' + i + '"><div class="hd"><b>' + esc(g.ten) + '</b><em>' + money(g.tong) + '</em></div>' +
        '<div class="sub">' + g.ds.length + ' khoản' + (g.ds[0][5] ? " · " + esc(g.ds[0][5]) : "") + (open ? "" : " · bấm để xem chi tiết") + "</div>";
      if (open) h += g.ds.map(function (r) {
        return '<div class="ln"><span>' + esc(r[0]) + " · " + esc(r[5] || r[6] || "") + (r[3] ? " · HĐ " + esc(r[3]) : "") + (r[7] ? " · " + esc(r[7]) : "") + '</span><span>' + money(r[10]) + "</span></div>";
      }).join("");
      return h + "</button>";
    }).join("") || (D.rows.length ? '<p class="sub" style="margin-top:14px">Không có khách nào khớp.</p>' : "");
    el("dtList").onclick = function (e) {
      var c = e.target.closest("[data-g]"); if (!c) return;
      var g = groups()[+c.getAttribute("data-g")]; if (!g) return;
      D.open[g.ten] = !D.open[g.ten]; renderList();
    };
  }

  function renderMonths() {
    var s = el("dtKy"); if (!s) return;
    var ks = D.thang.map(function (t) { return t.ky; });
    if (ks.indexOf(curKy()) < 0) ks.unshift(curKy());
    /* Luôn liệt kê 12 tháng gần nhất để chọn được cả tháng chưa lấy (vd T10) rồi bấm "Lấy báo cáo mới nhất" */
    var now = new Date();
    for (var i = 0; i < 12; i++) {
      var mm = now.getMonth() - i, yy = now.getFullYear() + Math.floor(mm / 12);
      mm = ((mm % 12) + 12) % 12;
      var kk = yy + "-" + z(mm + 1);
      if (ks.indexOf(kk) < 0) ks.push(kk);
    }
    if (D.ky && D.ky !== "ALL" && ks.indexOf(D.ky) < 0) ks.push(D.ky);
    ks.sort().reverse();
    var allSum = D.thang.reduce(function (s0, x) { return s0 + x.tong; }, 0);
    s.innerHTML = '<option value="ALL"' + (D.ky === "ALL" ? " selected" : "") + ">Tất cả các tháng · " + D.thang.length + " tháng · " + money(allSum) + " đ</option>" + ks.map(function (k) {
      var t = D.thang.filter(function (x) { return x.ky === k; })[0];
      return '<option value="' + k + '"' + (k === D.ky ? " selected" : "") + ">Tháng " + kyVN(k) + (t ? " · " + money(t.tong) + " đ" : " · chưa lấy") + "</option>";
    }).join("");
  }

  function load(ky) {
    if (!connected()) { setMsg("Chưa kết nối backend", true); return Promise.resolve(); }
    return api("dt.get", { ky: ky === "ALL" ? "" : (ky || "") }).then(function (r) {
      D.thang = r.thang || []; D.rows = r.rows || []; D.cap = r.cap_nhat || "";
      D.ky = ky || r.ky || curKy(); D.loaded = true;
      if (!ky && !D.rows.length) D.ky = curKy();
      renderMonths(); if (D.ky === "ALL") renderAll(); else renderList();
    }, function (e) { setMsg("Không tải được: " + e.message, true); });
  }

  function watch(id, t0) {
    clearTimeout(D.timer);
    if (!el("dtBox")) { D.busy = false; return; }   // đã đóng màn hình
    api("job.get", { id: id }).then(function (r) {
      var j = r.job || {}, wait = Date.now() - t0;
      if (j.trang_thai === "done") { D.busy = false; el("dtGet").disabled = false; setMsg(""); toast("Đã cập nhật doanh thu"); load(D.ky); return; }
      if (j.trang_thai === "error" || j.trang_thai === "cancelled") { D.busy = false; el("dtGet").disabled = false; setMsg("❌ " + (j.ket_qua || "Máy tính báo lỗi"), true); return; }
      if (wait > 300000) { D.busy = false; el("dtGet").disabled = false; setMsg("Quá 5 phút chưa xong. Kiểm tra máy tính còn bật, Chrome đã đăng nhập OneBSS rồi thử lại.", true); return; }
      setMsg(j.trang_thai === "queued"
        ? (wait > 45000 ? "Máy tính chưa nhận lệnh. Hãy bật máy tính, mở Chrome (extension VNPT Nhắc Nợ) rồi chờ thêm…" : "Đã gửi lệnh, đang chờ máy tính nhận…")
        : (j.ket_qua || "Máy tính đang lấy báo cáo từ OneBSS…"));
      D.timer = setTimeout(function () { watch(id, t0); }, 3000);
    }, function () { D.timer = setTimeout(function () { watch(id, t0); }, 4000); });
  }

  function fetchNew() {
    if (!connected()) { toast("Chưa kết nối backend"); return; }
    if (D.busy) return;
    D.busy = true; el("dtGet").disabled = true; setMsg("Đang gửi lệnh cho máy tính…");
    api("job.enqueue", { tool: "doanh_thu", params: { ky: (D.ky && D.ky !== "ALL") ? D.ky : curKy() } }).then(function (r) { watch(r.id, Date.now()); },
      function (e) { D.busy = false; el("dtGet").disabled = false; setMsg("Lỗi: " + e.message, true); });
  }

  /* Tất cả các tháng: tổng doanh thu từng tháng đã lấy; bấm 1 tháng để xem chi tiết từng khách */
  function renderAll() {
    var sum = el("dtSum"), box = el("dtList"); if (!sum || !box) return;
    var ts = D.thang.slice().sort(function (a, b) { return a.ky < b.ky ? 1 : -1; }), tong = 0, n = 0;
    ts.forEach(function (x) { tong += x.tong; n += x.so_dong; });
    sum.innerHTML = ts.length
      ? '<small>Tất cả các tháng đã lấy</small><b>' + money(tong) + ' đ</b><small>' + ts.length + ' tháng · ' + n + ' khoản</small>'
      : '<small>Tất cả các tháng</small><b>Chưa có dữ liệu</b><small>Bấm “Lấy tất cả các tháng” (máy tính cần bật, Chrome đã đăng nhập OneBSS tài khoản BPC).</small>';
    box.innerHTML = ts.map(function (x) {
      return '<button type="button" class="dtcard" data-ky="' + esc(x.ky) + '"><div class="hd"><b>Tháng ' + esc(kyVN(x.ky)) + '</b><em>' + money(x.tong) + '</em></div>' +
        '<div class="sub">' + x.so_dong + ' khoản · chưa VAT ' + money(x.tien) + ' · VAT ' + money(x.vat) + ' · bấm để xem chi tiết</div></button>';
    }).join("");
    box.onclick = function (e) {
      var c = e.target.closest("[data-ky]"); if (!c) return;
      D.ky = c.getAttribute("data-ky"); D.open = {}; load(D.ky);
    };
  }

  /* Chờ 1 lệnh doanh_thu xong (máy tính xử lý lần lượt, mỗi tháng ~vài chục giây) */
  function waitJob(id, t0) {
    return new Promise(function (res, rej) {
      (function tick() {
        if (!el("dtBox")) { rej(new Error("đã đóng màn hình")); return; }
        api("job.get", { id: id }).then(function (r) {
          var j = r.job || {}, wait = Date.now() - t0;
          if (j.trang_thai === "done") { res(); return; }
          if (j.trang_thai === "error" || j.trang_thai === "cancelled") { rej(new Error(j.ket_qua || "Máy tính báo lỗi")); return; }
          if (wait > 300000) { rej(new Error("Quá 5 phút chưa xong")); return; }
          setTimeout(tick, 3000);
        }, function () { setTimeout(tick, 4000); });
      })();
    });
  }

  /* Lấy lần lượt từ tháng hiện tại lùi về tháng 1 của năm nay */
  function fetchAll() {
    if (!connected()) { toast("Chưa kết nối backend"); return; }
    if (D.busy) return;
    var ms = [], now = new Date();
    for (var m = now.getMonth() + 1; m >= 1; m--) ms.push(now.getFullYear() + "-" + z(m));
    D.busy = true; el("dtGet").disabled = true; el("dtAll").disabled = true;
    var i = 0;
    function end(msg, err) { D.busy = false; var g = el("dtGet"), a = el("dtAll"); if (g) g.disabled = false; if (a) a.disabled = false; setMsg(msg, err); if (el("dtBox")) load(D.ky); }
    (function next() {
      if (i >= ms.length) { end(""); toast("Đã lấy xong " + ms.length + " tháng"); return; }
      var ky = ms[i++];
      setMsg("Đang lấy tháng " + kyVN(ky) + " (" + i + "/" + ms.length + "). Máy tính xử lý lần lượt, có thể mất vài phút…");
      api("job.enqueue", { tool: "doanh_thu", params: { ky: ky } }).then(function (r) { return waitJob(r.id, Date.now()); })
        .then(next, function (e) { end("❌ Dừng ở tháng " + kyVN(ky) + ": " + e.message, true); });
    })();
  }


  /* ---- Xuất Excel: đủ cột, 1 tháng đang xem hoặc tất cả các tháng đã lấy ---- */
  var XH = ["Tháng", "Ngày thu", "Tên khách hàng", "MST", "Mã thuê bao", "Số hóa đơn", "Seri", "Dịch vụ", "Nhóm KM", "Phương thức", "Tiền chưa VAT", "VAT", "Tổng tiền", "Trạng thái"];
  function nameKey(s) { return noAcc(s).replace(/[^a-z0-9]+/g, " ").trim(); }
  function mstMap() {   /* MST lấy từ Công nợ (khớp theo tên khách); không có thì để trống */
    return api("cn.get", { ky: "ALL" }).then(function (r) {
      var m = {}; (r.rows || []).forEach(function (x) { if (x[2] && x[0]) m[nameKey(x[0])] = String(x[2]); }); return m;
    }, function () { return {}; });
  }
  function loadLib() {
    return new Promise(function (res) {
      if (window.XLSX) { res(true); return; }
      var s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      s.onload = function () { res(!!window.XLSX); }; s.onerror = function () { res(false); };
      document.head.appendChild(s);
    });
  }
  function saveBlob(blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function exportExcel() {
    if (!connected()) { toast("Chưa kết nối backend"); return; }
    if (D.busy) return;
    D.busy = true; el("dtXls").disabled = true; setMsg("Đang chuẩn bị file Excel…");
    var kys = D.ky === "ALL" ? D.thang.map(function (t) { return t.ky; }).sort() : [D.ky], all = [];
    function fin(err) { D.busy = false; var b = el("dtXls"); if (b) b.disabled = false; if (err) setMsg("Lỗi xuất Excel: " + err, true); }
    var i = 0;
    (function next() {
      if (i >= kys.length) { build(); return; }
      var ky = kys[i++];
      if (ky === D.ky && D.rows.length) { all.push([ky, D.rows]); next(); return; }
      api("dt.get", { ky: ky }).then(function (r) { all.push([ky, r.rows || []]); next(); }, function (e) { fin(e.message); });
    })();
    function build() {
      Promise.all([mstMap(), loadLib()]).then(function (v) {
        var mst = v[0], lib = v[1], aoa = [XH], tien = 0, vat = 0, tong = 0;
        all.forEach(function (p) { p[1].forEach(function (r) {
          aoa.push([kyVN(p[0]), r[0], r[1], mst[nameKey(r[1])] || "", r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11]]);
          tien += r[8]; vat += r[9]; tong += r[10];
        }); });
        if (aoa.length < 2) { fin("Chưa có dữ liệu để xuất"); setMsg("Chưa có dữ liệu để xuất. Hãy bấm “Lấy báo cáo mới nhất” trước.", true); return; }
        aoa.push(["TỔNG", "", "", "", "", "", "", "", "", "", tien, vat, tong, ""]);
        var nm = "DoanhThu_" + (D.ky === "ALL" ? "TatCaThang" : D.ky.replace("-", "_")), n = aoa.length - 2;
        if (lib) {
          var ws = XLSX.utils.aoa_to_sheet(aoa);
          ws["!cols"] = [8, 12, 34, 14, 16, 14, 10, 26, 16, 14, 14, 12, 14, 14].map(function (w) { return { wch: w }; });
          ws["!freeze"] = { xSplit: 0, ySplit: 1 }; ws["!autofilter"] = { ref: "A1:N" + (aoa.length - 1) };
          var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Doanh thu");
          var out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
          saveBlob(new Blob([out], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), nm + ".xlsx");
        } else {   /* không tải được thư viện → CSV (mở bằng Excel được) */
          var csv = "﻿" + aoa.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n");
          saveBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), nm + ".csv");
        }
        fin(); setMsg(""); toast("Đã xuất " + n + " dòng" + (lib ? " (Excel)" : " (CSV)"));
      }, function (e) { fin(e.message); });
    }
  }

  window.openDoanhThu = function () {
    D.q = ""; D.open = {}; D.busy = false;
    openSheet('<div id="dtBox"><div class="sh-h"><span class="ic">' + svg("chart") + '</span><div><b>Doanh thu</b></div></div>' +
      '<p class="sh-d">Doanh thu của anh (mã CTV051117) theo từng khách, lấy từ báo cáo thu tiền OneBSS.</p>' +
      '<div class="dtbar"><select id="dtKy"></select></div>' +
      '<div class="dtsum" id="dtSum"><small>Đang tải…</small></div>' +
      '<button class="btn" id="dtGet" style="margin-top:10px">Lấy báo cáo mới nhất</button>' +
      '<button class="btn sec" id="dtAll" style="margin-top:8px">Lấy tất cả các tháng (từ tháng 1)</button>' +
      '<button class="btn sec" id="dtXls" style="margin-top:8px">Xuất Excel (đủ cột)</button>' +
      '<div class="dtmsg" id="dtMsg"></div>' +
      '<input class="dtq" id="dtQ" type="search" placeholder="Tìm tên khách, mã thuê bao, số hóa đơn…" autocomplete="off">' +
      '<div id="dtList"></div><button class="btn sec" id="dtClose">Đóng</button></div>');
    el("dtClose").onclick = closeSheet;
    el("dtGet").onclick = fetchNew;
    el("dtAll").onclick = fetchAll;
    el("dtXls").onclick = exportExcel;
    el("dtKy").onchange = function () { D.ky = this.value; D.open = {}; load(D.ky); };
    el("dtQ").oninput = function () { D.q = this.value; if (D.ky === "ALL") renderAll(); else renderList(); };
    renderMonths(); load("");
  };
})();
