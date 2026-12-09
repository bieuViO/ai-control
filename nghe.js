/* =====================================================================
 * nghe.js (aic, 02/12/2026) – MY TOOL > NGHE ÂM THANH
 * Danh sách bài (link Facebook/YouTube) → máy tính tải phần âm thanh (job tool "nghe_am") → lưu Drive AI_CONTROL_OUT (riêng tư)
 * → điện thoại tải về, lưu bộ nhớ máy (IndexedDB) và phát: lặp 1 bài / lặp cả danh sách / không lặp, hẹn giờ tắt, lưu về điện thoại.
 * Chỉ nghe cá nhân. Dùng chung từ index.html: api, openSheet, shFill, el, esc, toast, connected, svg.
 * Mở từ node có nghe:true → openNghe().
 * ===================================================================== */
(function () {
  "use strict";
  var KEY = "aic_nghe_v1";
  var FB = "https://www.facebook.com/share/r/";
  var PRESET = [
    { id: "p1", ten: "Tịnh Tâm", link: FB + "1LqtfR3pKx/" },
    { id: "p2", ten: "Cân bằng", link: FB + "18wZAU1kWc/" },
    { id: "p3", ten: "Ngủ ngon", link: FB + "1Qkng5ZkDa/" }
  ];
  var MODES = ["one", "all", "off"], MODE_LBL = { one: "Lặp 1 bài", all: "Lặp danh sách", off: "Không lặp" };
  var TIMERS = [0, 15, 30, 60, 120];

  var S = load();
  var au = new Audio(); au.preload = "auto";
  var urls = {}, cur = -1, loading = false, timerEnd = 0, timerH = null, pollH = null, pill = null;

  /* ---------- lưu danh sách trong điện thoại ---------- */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!s || !s.tracks || !s.tracks.length) {
      s = { mode: "one", tracks: [] };           // 3 bài có sẵn chỉ thêm khi chưa có gì trên máy chủ (xem sync)
    }
    if (MODES.indexOf(s.mode) < 0) s.mode = "one";
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- bộ nhớ máy (IndexedDB) cho file âm thanh ---------- */
  function idb() {
    return new Promise(function (ok, no) {
      try {
        var q = indexedDB.open("aic_nghe", 1);
        q.onupgradeneeded = function () { q.result.createObjectStore("a"); };
        q.onsuccess = function () { ok(q.result); };
        q.onerror = function () { no(q.error); };
      } catch (e) { no(e); }
    });
  }
  function idbGet(k) {
    return idb().then(function (db) { return new Promise(function (ok) { var r = db.transaction("a").objectStore("a").get(k); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }); }).catch(function () { return null; });
  }
  function idbPut(k, v) {
    return idb().then(function (db) { return new Promise(function (ok) { var t = db.transaction("a", "readwrite"); t.objectStore("a").put(v, k); t.oncomplete = function () { ok(); }; t.onerror = function () { ok(); }; }); }).catch(function () {});
  }
  function idbDel(k) {
    return idb().then(function (db) { db.transaction("a", "readwrite").objectStore("a").delete(k); }).catch(function () {});
  }

  /** Lấy địa chỉ phát: bộ nhớ → IndexedDB → tải từ Drive (route file.get, ≤10MB) */
  function getUrl(t) {
    if (urls[t.fid]) return Promise.resolve(urls[t.fid]);
    return idbGet(t.fid).then(function (blob) {
      if (blob) { urls[t.fid] = URL.createObjectURL(blob); return urls[t.fid]; }
      return api("file.get", { file_id: t.fid }).then(function (r) {
        var bin = atob(r.b64), u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        var b = new Blob([u8], { type: r.mime || t.mime || "audio/mp4" });
        idbPut(t.fid, b);
        urls[t.fid] = URL.createObjectURL(b);
        return urls[t.fid];
      });
    });
  }

  /* ---------- đồng bộ danh sách giữa các thiết bị (tab NGHE_AM trong Sheet; file âm thanh nằm trên Drive nên máy nào cũng phát được) ---------- */
  function cloudPut(t) {
    if (!t.fid || !connected()) return;
    api("ng.put", { id: t.id, ten: t.ten, link: t.link, fid: t.fid, mime: t.mime || "", size: t.size || 0 })
      .then(function () { t.synced = true; save(); }).catch(function () {});
  }
  function seedPresets() {
    if (S.tracks.length) return;
    S.tracks = PRESET.map(function (p) { return { id: p.id, ten: p.ten, link: p.link, st: "moi" }; }); save();
  }
  function sync() {
    if (!connected()) { seedPresets(); return Promise.resolve(); }
    return api("ng.list", {}).then(function (r) {
      var C = r.ds || [], byId = {}, byLink = {}, have = {};
      C.forEach(function (c) { byId[c.id] = c; byLink[c.link] = c; });
      S.tracks = S.tracks.filter(function (t) { return !(t.synced && t.fid && !byId[t.id]); });      // bài đã xóa ở thiết bị khác
      S.tracks.forEach(function (t) {
        var c = byId[t.id] || (!t.fid && byLink[t.link]);
        if (c) {                                                    // cùng bài đã có trên máy chủ: nhận file, không tải lại
          t.id = c.id; have[c.id] = 1; t.synced = true;
          if (!t.fid) { t.fid = c.fid; t.mime = c.mime; t.size = c.size; t.st = "san"; t.msg = ""; t.ten = c.ten || t.ten; }
        } else if (t.st === "san" && t.fid) cloudPut(t);            // bài có trên máy này mà máy chủ chưa có: đẩy lên
      });
      C.forEach(function (c) {                                      // bài thêm từ thiết bị khác
        if (!have[c.id]) S.tracks.push({ id: c.id, ten: c.ten, link: c.link, fid: c.fid, mime: c.mime, size: c.size, st: "san", synced: true });
      });
      if (!S.tracks.length && !C.length) seedPresets();
      save();
    }).catch(function () { seedPresets(); });
  }

  /* ---------- giao việc cho máy tính + theo dõi kết quả ---------- */
  function enqueue(t) {
    if (!connected()) { toast("Chưa kết nối máy chủ"); return; }
    t.st = "cho"; t.msg = ""; save(); render();
    api("job.enqueue", { tool: "nghe_am", params: { link: t.link, ten: t.ten } }).then(function (r) {
      t.job = r.id; save(); poll(true);
    }).catch(function (e) { t.st = "loi"; t.msg = e.message || "Lỗi"; save(); render(); });
  }
  function poll(now) {
    clearInterval(pollH); pollH = null;
    var pend = S.tracks.filter(function (t) { return t.st === "cho" && t.job; });
    if (!pend.length) return;
    function tick() {
      var left = S.tracks.filter(function (t) { return t.st === "cho" && t.job; });
      if (!left.length) { clearInterval(pollH); pollH = null; return; }
      left.forEach(function (t) {
        api("job.get", { id: t.job }).then(function (r) {
          var j = r.job || {}, st = j.trang_thai;
          if (st === "done") {
            var m = /§AUDIO§(\{[\s\S]*\})/.exec(String(j.ket_qua || ""));
            var d = null; try { d = m && JSON.parse(m[1]); } catch (e) {}
            if (d && d.fid) { t.fid = d.fid; t.mime = d.mime; t.size = d.size; t.st = "san"; t.msg = ""; toast("Đã tải: " + t.ten); cloudPut(t); }
            else { t.st = "loi"; t.msg = "Kết quả không đọc được"; }
            save(); render();
          } else if (st === "error" || st === "cancelled") {
            t.st = "loi"; t.msg = String(j.ket_qua || "Máy tính báo lỗi").slice(0, 160); save(); render();
          } else { render(); }
        }).catch(function () {});
      });
    }
    pollH = setInterval(tick, 4000);
    if (now) tick();
  }

  /* ---------- phát ---------- */
  function playable() { return S.tracks.map(function (t, i) { return t.st === "san" && t.fid ? i : -1; }).filter(function (i) { return i >= 0; }); }

  function play(i) {
    var t = S.tracks[i]; if (!t || t.st !== "san") return;
    cur = i; loading = true; render();
    getUrl(t).then(function (u) {
      if (cur !== i) return;
      au.src = u; au.loop = S.mode === "one";
      return au.play();
    }).then(function () { loading = false; media(t); render(); }).catch(function (e) {
      loading = false; toast("Không phát được: " + (e && e.message ? e.message : "lỗi")); render();
    });
  }
  function step(d) {
    var ps = playable(); if (!ps.length) return;
    var k = ps.indexOf(cur); k = k < 0 ? 0 : (k + d + ps.length) % ps.length;
    play(ps[k]);
  }
  function toggle() { if (cur < 0) { var ps = playable(); if (ps.length) play(ps[0]); return; } if (au.paused) au.play().catch(function () {}); else au.pause(); }
  function stop() { au.pause(); au.removeAttribute("src"); try { au.load(); } catch (e) {} cur = -1; setTimer(0); render(); }

  au.onended = function () {
    if (S.mode === "all") step(1);                 // lặp 1 bài đã do au.loop xử lý
    else render();
  };
  au.onplay = au.onpause = function () { render(); };
  au.ontimeupdate = function () {
    var p = el("ngPos"), t = el("ngT");
    if (p && au.duration && !p.dataset.drag) p.value = Math.round(au.currentTime / au.duration * 1000);
    if (t) t.textContent = fmt(au.currentTime) + " / " + fmt(au.duration);
  };
  function fmt(s) { if (!isFinite(s)) return "0:00"; s = Math.floor(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }

  function media(t) {                              // nút điều khiển trên màn hình khóa (nếu điện thoại hỗ trợ)
    try {
      if (!("mediaSession" in navigator)) return;
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.ten, artist: "AI Control" });
      navigator.mediaSession.setActionHandler("play", function () { au.play(); });
      navigator.mediaSession.setActionHandler("pause", function () { au.pause(); });
      navigator.mediaSession.setActionHandler("nexttrack", function () { step(1); });
      navigator.mediaSession.setActionHandler("previoustrack", function () { step(-1); });
    } catch (e) {}
  }

  /* ---------- hẹn giờ tắt ---------- */
  function setTimer(min) {
    clearTimeout(timerH); timerEnd = 0;
    if (min > 0) { timerEnd = Date.now() + min * 60000; timerH = setTimeout(function () { au.pause(); timerEnd = 0; toast("Đã hết giờ hẹn, tự tắt âm thanh"); render(); }, min * 60000); }
  }
  function nextTimer() {
    var left = timerEnd ? Math.round((timerEnd - Date.now()) / 60000) : 0, k = 0;
    for (var i = 0; i < TIMERS.length; i++) if (TIMERS[i] === (S.tmr || 0)) k = i;
    S.tmr = TIMERS[(k + 1) % TIMERS.length]; save(); setTimer(S.tmr); render();
  }
  function tmrLbl() { if (!timerEnd) return "Hẹn giờ: tắt"; return "Tắt sau " + Math.max(1, Math.round((timerEnd - Date.now()) / 60000)) + " phút"; }

  /* ---------- giao diện ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".ng .sub{color:#6B7686;font-size:12.5px;margin:2px 0 10px}" +
    ".ng .now{background:linear-gradient(135deg,#0B3D91,#1B5FD1);color:#fff;border-radius:16px;padding:14px;margin:4px 0 10px}" +
    ".ng .now b{display:block;font-size:16px}.ng .now small{opacity:.8;font-size:12px}" +
    ".ng .ctl{display:flex;gap:8px;align-items:center;justify-content:center;margin:10px 0 2px}" +
    ".ng .ctl button{border:0;border-radius:50%;width:44px;height:44px;background:rgba(255,255,255,.18);color:#fff;font-size:18px;cursor:pointer}" +
    ".ng .ctl .big{width:56px;height:56px;background:#fff;color:#0B3D91;font-size:22px}" +
    ".ng input[type=range]{padding:0;border:0;box-shadow:none;height:26px;margin:8px 0 0;accent-color:#fff}" +
    ".ng .opt{display:flex;gap:8px;margin:8px 0 2px}.ng .opt button{flex:1;border:0;border-radius:10px;background:rgba(255,255,255,.18);color:#fff;font:inherit;font-size:12.5px;font-weight:600;padding:9px 6px;cursor:pointer}" +
    ".ng .tr{display:flex;align-items:center;gap:10px;padding:11px 4px;border-bottom:1px solid #EEF1F5}" +
    ".ng .tr .nm{flex:1;min-width:0}.ng .tr .nm b{display:block;font-size:14.5px}.ng .tr .nm small{color:#6B7686;font-size:12px}" +
    ".ng .tr.on .nm b{color:#1B5FD1}.ng .tr button{border:0;border-radius:10px;background:#EEF2F8;color:#0B3D91;font:inherit;font-size:13px;font-weight:700;padding:9px 12px;cursor:pointer}" +
    ".ng .tr .x{background:none;color:#98A2B3;padding:6px 8px}.ng .err{color:#B23A34}" +
    ".ng .add{background:#F7F9FC;border:1px solid #E2E6EC;border-radius:12px;padding:10px;margin-top:12px}.ng .add input{margin:0 0 8px}" +
    ".ng .add button{width:100%;border:0;border-radius:12px;background:#0B3D91;color:#fff;font:inherit;font-size:15px;font-weight:700;padding:12px;cursor:pointer}" +
    "#ngPill{position:fixed;left:12px;right:12px;bottom:14px;max-width:520px;margin:0 auto;z-index:20;display:none;align-items:center;gap:8px;background:#0B3D91;color:#fff;border-radius:14px;padding:9px 12px;box-shadow:0 6px 20px rgba(16,24,40,.3);font-size:13.5px}" +
    "#ngPill span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}#ngPill button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:9px;padding:7px 11px;font:inherit;cursor:pointer}";
  document.head.appendChild(css);

  function sheetShows() { var s = el("sheet"); return !!(s && s.classList.contains("open") && el("ngRoot")); }

  function stLbl(t) {
    if (t.st === "san") return (t.size ? Math.round(t.size / 1024) + " KB" : "đã tải") + (t === S.tracks[cur] ? (au.paused ? " · tạm dừng" : " · đang phát") : "");
    if (t.st === "cho") return "máy tính đang tải âm thanh…";
    if (t.st === "loi") return '<span class="err">Lỗi: ' + esc(t.msg || "") + "</span>";
    return "chưa tải";
  }

  function html() {
    var t = S.tracks[cur], h = '<div class="ng" id="ngRoot"><h2 style="margin:6px 0 0;color:#0B3D91">Nghe âm thanh</h2>' +
      '<div class="sub">Âm thanh lấy từ link, lưu trong điện thoại để nghe lặp lại. Chỉ dùng nghe cá nhân.</div>';
    h += '<div class="now"><small>' + (t ? (loading ? "Đang tải bài…" : au.paused ? "Tạm dừng" : "Đang phát") : "Chọn một bài bên dưới") + "</small><b>" + esc(t ? t.ten : "—") + "</b>" +
      '<input type="range" id="ngPos" min="0" max="1000" value="0"><small id="ngT">0:00 / 0:00</small>' +
      '<div class="ctl"><button data-g="prev">⏮</button><button class="big" data-g="pp">' + (t && !au.paused ? "⏸" : "▶") + '</button><button data-g="next">⏭</button></div>' +
      '<div class="opt"><button data-g="mode">🔁 ' + MODE_LBL[S.mode] + '</button><button data-g="tmr">⏱ ' + tmrLbl() + "</button></div>" +
      (t && t.st === "san" ? '<div class="opt"><button data-g="save">⬇ Lưu về điện thoại</button><button data-g="stop">■ Dừng hẳn</button></div>' : "") + "</div>";
    S.tracks.forEach(function (x, i) {
      h += '<div class="tr' + (i === cur ? " on" : "") + '"><div class="nm"><b>' + esc(x.ten) + "</b><small>" + stLbl(x) + "</small></div>" +
        (x.st === "san" ? '<button data-p="' + i + '">' + (i === cur && !au.paused ? "⏸" : "▶") + "</button>" :
          x.st === "cho" ? "" : '<button data-r="' + i + '">' + (x.st === "loi" ? "Thử lại" : "Tải") + "</button>") +
        '<button class="x" data-d="' + i + '" title="Xóa khỏi danh sách">✕</button></div>';
    });
    h += '<div class="add"><input id="ngTen" placeholder="Tên bài (vd: Thiền buổi sáng)"><input id="ngLink" placeholder="Dán link Facebook / YouTube"><button data-g="add">＋ Thêm bài mới</button></div>' +
      '<button class="btn sec" id="ngClose">Đóng</button></div>';
    return h;
  }

  function render() {
    updatePill();
    if (!sheetShows()) return;
    var fa = document.activeElement; if (fa && (fa.id === "ngTen" || fa.id === "ngLink")) return;   // đang gõ: không dựng lại màn
    var keepTen = (el("ngTen") || {}).value || "", keepLink = (el("ngLink") || {}).value || "";
    shFill(html()); wire();
    if (el("ngTen")) { el("ngTen").value = keepTen; el("ngLink").value = keepLink; }
    au.ontimeupdate();
  }

  function wire() {
    var root = el("ngRoot"); if (!root) return;
    root.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var g = b.getAttribute("data-g"), p = b.getAttribute("data-p"), r = b.getAttribute("data-r"), d = b.getAttribute("data-d");
      if (p !== null) { var i = +p; if (i === cur) toggle(); else play(i); }
      else if (r !== null) enqueue(S.tracks[+r]);
      else if (d !== null) del(+d);
      else if (g === "pp") toggle();
      else if (g === "next") step(1);
      else if (g === "prev") step(-1);
      else if (g === "mode") { S.mode = MODES[(MODES.indexOf(S.mode) + 1) % MODES.length]; au.loop = S.mode === "one"; save(); render(); }
      else if (g === "tmr") nextTimer();
      else if (g === "stop") stop();
      else if (g === "save") saveFile();
      else if (g === "add") add();
    };
    if (el("ngClose")) el("ngClose").onclick = function () { closeSheet(); updatePill(); };
    var pos = el("ngPos");
    if (pos) {
      pos.oninput = function () { pos.dataset.drag = "1"; };
      pos.onchange = function () { if (au.duration) au.currentTime = au.duration * pos.value / 1000; delete pos.dataset.drag; };
    }
  }

  function add() {
    var ten = (el("ngTen").value || "").trim(), link = (el("ngLink").value || "").trim();
    if (!/^https?:\/\//.test(link)) { toast("Hãy dán link bắt đầu bằng https://"); return; }
    if (!ten) ten = "Bài " + (S.tracks.length + 1);
    var t = { id: "t" + Date.now(), ten: ten, link: link, st: "moi" };
    S.tracks.push(t); save(); el("ngTen").value = ""; el("ngLink").value = ""; enqueue(t);
  }
  function del(i) {
    var t = S.tracks[i]; if (!t || !confirm("Xóa \"" + t.ten + "\" khỏi danh sách?")) return;
    if (i === cur) stop();
    if (i < cur) cur--;
    if (t.fid) { idbDel(t.fid); delete urls[t.fid]; }
    if ((t.synced || t.fid) && connected()) api("ng.del", { id: t.id }).catch(function () {});
    S.tracks.splice(i, 1); save(); render();
  }
  function saveFile() {
    var t = S.tracks[cur]; if (!t || !t.fid) return;
    getUrl(t).then(function (u) {
      var a = document.createElement("a"); a.href = u; a.download = t.ten + "." + (/mpeg/.test(t.mime) ? "mp3" : "m4a");
      document.body.appendChild(a); a.click(); a.remove(); toast("Đã lưu về điện thoại");
    }).catch(function () { toast("Không lưu được"); });
  }

  /* thanh nhỏ khi đã đóng màn Nghe âm thanh nhưng vẫn đang phát */
  function updatePill() {
    if (!pill) {
      pill = document.createElement("div"); pill.id = "ngPill";
      pill.innerHTML = '<span id="ngPillT"></span><button data-q="pp">⏯</button><button data-q="x">✕</button>';
      pill.onclick = function (e) {
        var b = e.target.closest("button");
        if (b) { if (b.getAttribute("data-q") === "pp") toggle(); else stop(); } else openNghe();
      };
      document.body.appendChild(pill);
    }
    var show = cur >= 0 && S.tracks[cur] && !sheetShows();
    pill.style.display = show ? "flex" : "none";
    if (show) el("ngPillT").textContent = (au.paused ? "⏸ " : "♪ ") + S.tracks[cur].ten;
  }
  setInterval(function () { if (timerEnd && sheetShows()) render(); else updatePill(); }, 5000);

  /** Mở màn Nghe âm thanh. Bài chưa tải (3 bài có sẵn, bài mới) tự giao máy tính tải lần đầu. */
  window.openNghe = function () {
    openSheet(html()); wire(); au.ontimeupdate();
    sync().then(function () {                          // lấy danh sách chung trước, rồi mới nhờ máy tính tải bài còn thiếu
      render();
      var todo = S.tracks.filter(function (t) { return t.st === "moi"; });
      if (todo.length && connected()) { toast("Đang nhờ máy tính tải " + todo.length + " bài…"); todo.forEach(enqueue); }
      poll(true);
    });
  };
  poll(false);
})();
