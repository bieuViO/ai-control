/* =====================================================================
 * cheploi.js (aic, 03/12/2026) – MY TOOL > LỊCH SỬ CHÉP LỜI
 * Xem lại các lời đã chép (tab CHEP_LOI trong Sheet AI_CONTROL; backend ChepLoi.gs: cl.list / cl.get / cl.save) mọi lúc mọi nơi.
 * - Tìm không dấu theo tựa đề + nội dung, cỡ chữ chỉnh được, Copy.
 * - Trình đọc là lớp riêng (không dùng openSheet): bấm "Thu nhỏ" thì thành nút nổi 📖, vừa đọc vừa dùng node khác, bấm nút để đọc tiếp đúng chỗ đang cuộn.
 * - ✏️ Sửa: sửa tựa đề / nội dung rồi Lưu (ghi đè vào Sheet qua cl.save). Chỉ dùng tham khảo cá nhân.
 * Dùng chung từ index.html: api, openSheet, closeSheet, toast, connected, esc. Mở: openChepLoiLS().
 * ===================================================================== */
(function () {
  "use strict";
  var FS_KEY = "aic_cl_fs", CACHE = {}, LIST = null, qTimer = null, qSeq = 0, CUR = null, EDIT = false, MIN = false;
  function $(id) { return document.getElementById(id); }
  function fsGet() { var n = 17; try { n = parseInt(localStorage.getItem(FS_KEY), 10) || 17; } catch (e) {} return Math.min(28, Math.max(13, n)); }
  function copy(text) {
    function fb() {
      var a = document.createElement("textarea"); a.value = text; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select();
      try { document.execCommand("copy"); toast("Đã copy"); } catch (e) { toast("Không copy được"); } a.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast("Đã copy"); }, fb); else fb();
  }

  var css = document.createElement("style");
  css.textContent =
    ".cl .sub{color:#6B7686;font-size:12.5px;margin:2px 0 10px}" +
    ".cl .q{width:100%;box-sizing:border-box;margin:0 0 6px}" +
    ".cl .it{display:block;width:100%;text-align:left;background:#fff;border:1px solid #E2E6EC;border-radius:12px;padding:11px 12px;margin:8px 0;font:inherit;cursor:pointer}" +
    ".cl .it b{display:block;font-size:14.5px;color:#0B3D91;line-height:1.35}" +
    ".cl .it small{display:block;color:#6B7686;font-size:12px;margin-top:3px}" +
    ".cl .it i{display:block;font-style:normal;color:#344054;font-size:12.5px;margin-top:5px;line-height:1.4}" +
    ".cl .empty{color:#6B7686;text-align:center;padding:24px 8px}" +
    /* trình đọc nổi */
    ".clr{position:fixed;z-index:99990;background:#fff;display:flex;flex-direction:column;border-radius:14px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,.35);transition:transform .22s}" +
    ".clr.min{transform:translateY(105%);visibility:hidden;pointer-events:none}.clr.gone{display:none}" +
    ".clr-h{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #E2E6EC;background:#F7F9FC;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}" +
    ".clr-h .sp{flex:1;color:#98A2B3;font-size:12px;white-space:nowrap;overflow:hidden}.clb{border:0;background:#E7EEFB;color:#0B3D91;border-radius:12px;min-width:42px;height:42px;font:600 14px inherit;padding:0 12px;cursor:pointer}" +
    ".clb.ok{background:#14805A;color:#fff}.clb.x{background:#FDE8E8;color:#B42318}" +
    ".clr-b{flex:1;overflow-y:auto;padding:12px 14px 40px;-webkit-overflow-scrolling:touch}" +
    ".clr-b h2{margin:4px 0 0;color:#0B3D91;font-size:18px;line-height:1.35}" +
    ".clr-b .sub{color:#6B7686;font-size:12.5px;margin:3px 0 10px}" +
    ".clr-b .tools{display:flex;gap:8px;margin:8px 0}.clr-b .tools .clb{flex:1}" +
    /* nội dung chia từng câu: mỗi câu một khối, xen kẽ 2 màu + vạch trái để không đọc nhầm dòng */
    ".clr-b .txt.z{background:#fff;padding:6px}" +
    ".clr-b .txt .ln{display:block;white-space:pre-wrap;padding:8px 10px;margin:3px 0;border-left:5px solid #0B3D91;background:#fff;border-radius:6px}" +
    ".clr-b .txt .ln:nth-child(even){background:#E6EEFC;border-left-color:#1E7B4F}" +
    ".clr-b .txt .ln.h{font-weight:700;color:#0B3D91;background:#FFF4D6;border-left-color:#E0B84A;margin-top:12px}" +
    ".clr-b .txt{white-space:pre-wrap;word-wrap:break-word;line-height:1.65;color:#1D2939;background:#F7F9FC;border:1px solid #E2E6EC;border-radius:12px;padding:12px;margin:8px 0}" +
    ".clr-b input.et,.clr-b textarea.ex{width:100%;box-sizing:border-box;border:1px solid #B8C4DA;border-radius:12px;padding:10px;font:inherit;color:#1D2939;margin:6px 0}" +
    ".clr-b textarea.ex{min-height:55vh;line-height:1.6;resize:vertical}" +
    ".clchip{position:fixed;right:12px;bottom:76px;z-index:99991;display:none;max-width:72vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#0B3D91;color:#fff;border:0;border-radius:22px;padding:11px 15px;font:600 13px inherit;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}.clchip.on{display:block}" +
    ".clrz{position:absolute;right:0;bottom:0;width:36px;height:36px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 55%,#98A2B3 55%,#98A2B3 62%,transparent 62%,transparent 72%,#98A2B3 72%,#98A2B3 79%,transparent 79%)}" +
    ".cl .itw{position:relative}.cl .itw .it{padding-right:52px}.cl .ite{position:absolute;right:8px;top:8px;border:0;background:#E7EEFB;border-radius:10px;width:36px;height:36px;font-size:16px;cursor:pointer}" +
    /* nút ▶ mở lại video gốc, nằm dưới nút ✏️ */
    ".cl .itw .it{min-height:96px}.cl a.itv{top:50px;display:flex;align-items:center;justify-content:center;text-decoration:none}" +
    /* tô xen kẽ 2 màu + vạch màu bên trái để không đọc nhầm hàng */
    ".cl .itw .it{border-left:5px solid #0B3D91;background:#fff;margin:10px 0}" +
    ".cl .itw:nth-of-type(even) .it{background:#EAF1FD;border-color:#BFD0EE;border-left-color:#1E7B4F}" +
    ".cl .itw:nth-of-type(even) .ite{background:#D3E2FA}" +
    ".cl .itw .it:active,.cl .itw .it:hover{background:#FFF4D6;border-color:#E0B84A}";
  document.head.appendChild(css);

  /* ---------- Danh sách ---------- */
  function rowHtml(d) {
    var meta = [d.ngay, d.thoi_luong, d.so_ky_tu ? Math.round(d.so_ky_tu / 100) / 10 + "k chữ" : ""].filter(Boolean).join(" · ");
    var v = esc(d.vid);
    return '<div class="itw"><button class="it" onclick="aicCL.open(\'' + v + '\')"><b>' + esc(d.ten || d.vid) + "</b><small>" + esc(meta) + "</small>" +
      (d.trich ? "<i>" + esc(d.trich) + "</i>" : "") + '</button><button class="ite" title="Sửa" onclick="aicCL.open(\'' + v + '\',1)">✏️</button>' +
      (/^https?:\/\//.test(d.link || "") ? '<a class="ite itv" title="Xem lại video" href="' + esc(d.link) + '" target="_blank" rel="noopener">▶️</a>' : "") + "</div>";
  }
  /* bài vừa chép lại / vừa sửa lên đầu (theo cap_nhat; không có thì theo ngay) */
  function sortLs(ds) {
    return (ds || []).slice().sort(function (a, b) {
      var x = String(a.cap_nhat || a.ngay || ""), y = String(b.cap_nhat || b.ngay || "");
      return x < y ? 1 : x > y ? -1 : 0;
    });
  }
  function paint(ds, note) {
    var box = $("clList"); if (!box) return;
    box.innerHTML = ds.length ? sortLs(ds).map(rowHtml).join("") : '<div class="empty">' + esc(note || "Chưa có bản chép lời nào.") + "</div>";
  }
  function loadList(q) {
    var box = $("clList"); if (!box) return;
    var my = ++qSeq;
    if (!q && LIST) paint(LIST);
    else box.innerHTML = '<div class="empty">' + (q ? "Đang tìm…" : "Đang tải danh sách…") + "</div>";
    api("cl.list", q ? { q: q } : {}).then(function (r) {
      if (my !== qSeq) return;
      var ds = r.ds || []; if (!q) LIST = ds;
      paint(ds, q ? "Không thấy nội dung nào khớp “" + q + "”." : "");
    }).catch(function (e) {
      if (my !== qSeq) return;
      var b = $("clList"); if (b) b.innerHTML = '<div class="empty">Không tải được: ' + esc(e && e.message || "lỗi") + '<br><button class="btn sec" onclick="aicCL.reload()">Thử lại</button></div>';
    });
  }

  /* ---------- Trình đọc nổi ---------- */
  /* vị trí + cỡ cửa sổ đọc: kéo thanh tiêu đề để di chuyển, kéo góc phải dưới để đổi cỡ (nhớ lại lần sau) */
  var GEO = null;
  function geoDef() { var W = window.innerWidth, H = window.innerHeight, w = Math.min(W - 16, 760), h = Math.round(H * 0.86); return { w: w, h: h, l: Math.round((W - w) / 2), t: Math.round((H - h) / 2) }; }
  function geoFix(g) {
    var W = window.innerWidth, H = window.innerHeight;
    g.w = Math.max(280, Math.min(g.w, W)); g.h = Math.max(240, Math.min(g.h, H));
    g.l = Math.min(Math.max(g.l, 80 - g.w), W - 80); g.t = Math.min(Math.max(g.t, 0), H - 48); return g;
  }
  function geoApply() {
    var r = $("clReader"); if (!r) return;
    if (!GEO) { try { GEO = JSON.parse(localStorage.getItem("aic_cl_geo") || "null"); } catch (e) { GEO = null; } if (!GEO || !GEO.w) GEO = geoDef(); }
    geoFix(GEO); r.style.left = GEO.l + "px"; r.style.top = GEO.t + "px"; r.style.width = GEO.w + "px"; r.style.height = GEO.h + "px";
  }
  function dragStart(e) {
    var tg = e.target, z = tg.closest && tg.closest(".clrz"), h = tg.closest && tg.closest(".clr-h");
    if (!z && !(h && !tg.closest("button"))) return;
    e.preventDefault(); geoApply();
    var sx = e.clientX, sy = e.clientY, g0 = { l: GEO.l, t: GEO.t, w: GEO.w, h: GEO.h };
    function mv(ev) {
      var dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (z) { GEO.w = g0.w + dx; GEO.h = g0.h + dy; } else { GEO.l = g0.l + dx; GEO.t = g0.t + dy; }
      geoApply();
    }
    function up() {
      document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
      try { localStorage.setItem("aic_cl_geo", JSON.stringify(GEO)); } catch (x) {}
    }
    document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  }
  function ensure() {
    var r = $("clReader");
    if (!r) {
      r = document.createElement("div"); r.id = "clReader"; r.className = "clr gone"; document.body.appendChild(r);
      r.addEventListener("pointerdown", dragStart); window.addEventListener("resize", geoApply);
      var c = document.createElement("button"); c.id = "clChip"; c.className = "clchip"; c.setAttribute("onclick", "aicCL.max()"); document.body.appendChild(c);
    }
    return r;
  }
  function dirty() {
    if (!EDIT || !CUR) return false;
    var d = CACHE[CUR], t = $("clEt"), x = $("clEx");
    return !!(d && t && x && (t.value.trim() !== String(d.ten || "").trim() || x.value !== String(d.noi_dung || "")));
  }
  /* Tách nội dung thành từng câu (mỗi câu một khối). Chỉ để HIỂN THỊ, Copy vẫn lấy văn bản gốc. */
  function lines(text) {
    var out = [], NL = String.fromCharCode(10), parts = String(text || "").split(NL);
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      var segs = p.replace(/([.!?…]["”)]?) +/g, "$1¦").split("¦"), cur = "";
      segs.forEach(function (s) {
        var c = s.charAt(0), low = c && c === c.toLowerCase() && c !== c.toUpperCase();
        if (cur && low) cur += " " + s; else { if (cur) out.push(cur); cur = s; }
      });
      if (cur) out.push(cur);
    });
    return out.map(function (s) {
      var h = /^(Kỹ năng *[0-9]+|Tổng cộng|Bước *[0-9]+|Mẹo *[0-9]*|Lưu ý)/i.test(s) ? " h" : "";
      return '<span class="ln' + h + '">' + esc(s) + "</span>";
    }).join("");
  }
  function build() {
    var r = ensure(), d = CACHE[CUR]; if (!d) return;
    var fs = fsGet(), link = /^https?:\/\//.test(d.link || "") ? '<a href="' + esc(d.link) + '" target="_blank" rel="noopener">Mở video gốc</a> · ' : "";
    var head = '<div class="clr-h"><button class="clb" onclick="aicCL.back()">← Danh sách</button><span class="sp">⠿ kéo để di chuyển</span>' +
      (EDIT ? "" : '<button class="clb" onclick="aicCL.edit()">✏️ Sửa</button>') +
      '<button class="clb" onclick="aicCL.min()" title="Thu nhỏ để dùng node khác">▁ Thu nhỏ</button><button class="clb x" onclick="aicCL.close()">✕</button></div>';
    var body;
    if (EDIT) {
      body = '<div class="clr-b"><div class="sub">Đang sửa – nhớ bấm Lưu (ghi đè vào Sheet)</div>' +
        '<input class="et" id="clEt" value="' + esc(d.ten || "") + '" placeholder="Tựa đề">' +
        '<textarea class="ex" id="clEx" style="font-size:' + fs + 'px">' + esc(d.noi_dung || "") + "</textarea>" +
        '<div class="tools"><button class="clb ok" id="clSv" onclick="aicCL.save()">Lưu</button><button class="clb" onclick="aicCL.cancel()">Hủy</button></div></div>';
    } else {
      body = '<div class="clr-b" id="clBody"><h2>' + esc(d.ten || d.vid) + "</h2>" +
        '<div class="sub">' + link + esc([d.ngay, d.thoi_luong, d.nguon_may].filter(Boolean).join(" · ")) + "</div>" +
        '<div class="tools"><button class="clb ok" onclick="aicCL.copy(0)">Copy văn bản</button><button class="clb" onclick="aicCL.copy(1)">Copy + tựa đề</button></div>' +
        '<div class="tools"><button class="clb" onclick="aicCL.fs(-1)">A−</button><button class="clb" onclick="aicCL.fs(1)">A＋</button></div>' +
        '<div class="txt z" id="clTxt" style="font-size:' + fs + 'px">' + lines(d.noi_dung || "") + "</div></div>";
    }
    r.innerHTML = head + body + '<div class="clrz" title="Kéo để đổi cỡ"></div>';
    geoApply();
    sync();
  }
  function sync() {
    var r = $("clReader"), c = $("clChip"), d = CACHE[CUR]; if (!r || !c) return;
    r.className = "clr" + (CUR ? (MIN ? " min" : "") : " gone");
    c.className = "clchip" + (CUR && MIN ? " on" : "");
    c.textContent = "📖 " + String(d && (d.ten || d.vid) || "").slice(0, 40);
  }
  function show(vid) { CUR = vid; EDIT = false; MIN = false; build(); }
  function closeReader() { CUR = null; EDIT = false; MIN = false; var r = $("clReader"); if (r) r.innerHTML = ""; sync(); }
  function guard() { return !dirty() || confirm("Bỏ phần đang sửa chưa lưu?"); }

  var API = window.aicCL = {
    q: function (v) { clearTimeout(qTimer); qTimer = setTimeout(function () { loadList(String(v || "").trim()); }, 350); },
    reload: function () { var i = $("clQ"); loadList(i ? String(i.value || "").trim() : ""); },
    open: function (vid, edit) {
      if (!guard()) return;
      function go() { show(vid); if (edit) { EDIT = true; build(); } }
      if (CACHE[vid]) { go(); return; }
      toast("Đang tải lời chép…");
      api("cl.get", { vid: vid }).then(function (d) { CACHE[vid] = d; go(); })
        .catch(function (e) { toast("Không tải được: " + (e && e.message || "lỗi")); });
    },
    max: function () { MIN = false; sync(); },
    min: function () { MIN = true; sync(); },
    close: function () { if (guard()) closeReader(); },
    back: function () { if (!guard()) return; closeReader(); if (!$("clList")) window.openChepLoiLS(); },
    copy: function (withTitle) { var d = CACHE[CUR]; if (d) copy((withTitle ? d.ten + "\n\n" : "") + d.noi_dung); },
    fs: function (dlt) {
      var n = Math.min(28, Math.max(13, fsGet() + dlt)); try { localStorage.setItem(FS_KEY, String(n)); } catch (e) {}
      var t = $("clTxt"); if (t) t.style.fontSize = n + "px";
    },
    edit: function () { EDIT = true; build(); },
    cancel: function () { if (!guard()) return; EDIT = false; build(); },
    /** Lưu ghi đè: cl.save giữ nguyên link/ngày/thời lượng, chỉ đổi tựa đề + nội dung */
    save: function () {
      var vid = CUR, d = CACHE[vid]; if (!d) return;
      var ten = String($("clEt").value || "").trim(), nd = String($("clEx").value || "");
      if (!nd.trim()) { toast("Nội dung đang trống"); return; }
      if (nd.length > 180000) { toast("Dài quá 180.000 chữ, hãy cắt bớt"); return; }
      var b = $("clSv"); b.disabled = true; b.textContent = "Đang lưu…";
      api("cl.save", { vid: vid, ten: ten || d.ten, noi_dung: nd }).then(function () {
        d.ten = ten || d.ten; d.noi_dung = nd; d.so_ky_tu = nd.length;
        if (LIST) LIST.forEach(function (x) { if (x.vid === vid) { x.ten = d.ten; x.so_ky_tu = nd.length; } });
        EDIT = false; build(); toast("Đã lưu");
        var qi = $("clQ"); if ($("clList") && !(qi && qi.value.trim())) paint(LIST || []);
      }).catch(function (e) { var s = $("clSv"); if (s) { s.disabled = false; s.textContent = "Lưu"; } toast("Chưa lưu được: " + (e && e.message || "lỗi")); });
    }
  };

  /** Mở màn Lịch sử chép lời (danh sách) */
  window.openChepLoiLS = function () {
    if (!connected()) { toast("Chưa kết nối máy chủ"); return; }
    openSheet('<div class="cl"><h2 class="sh-h" style="margin:6px 0 0;color:#0B3D91">Lịch sử chép lời</h2>' +
      '<div class="sub">Xem lại các video đã chép, mọi lúc mọi nơi. Bấm “▁ Thu nhỏ” khi đọc để vừa đọc vừa dùng node khác. Chỉ dùng tham khảo, khi viết sách phải viết lại bằng lời của mình.</div>' +
      '<input class="q" id="clQ" type="search" placeholder="Tìm theo tựa đề hoặc nội dung (gõ không dấu cũng được)" oninput="aicCL.q(this.value)">' +
      '<div id="clList"></div><button class="btn sec" onclick="closeSheet()">Đóng</button></div>');
    loadList("");
  };
})();
