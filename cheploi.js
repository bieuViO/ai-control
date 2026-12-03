/* =====================================================================
 * cheploi.js (aic, 03/12/2026) – MY TOOL > CHÉP LỜI VIDEO > LỊCH SỬ
 * Xem lại các lời đã chép (lưu ở tab CHEP_LOI trong Sheet AI_CONTROL, backend ChepLoi.gs: cl.list / cl.get) mọi lúc mọi nơi, không cần máy tính.
 * Tìm không dấu theo tựa đề + nội dung, đọc cỡ chữ chỉnh được, Copy. Chỉ dùng tham khảo cá nhân.
 * Dùng chung từ index.html: api, openSheet, el, esc, toast, connected. Mở: openChepLoiLS() (nút trong form Chép lời video, hoặc node có cllich:true).
 * Dùng thuộc tính onclick/oninput gọi window.aicCL để vẫn chạy khi bấm ← quay lại màn trước.
 * ===================================================================== */
(function () {
  "use strict";
  var FS_KEY = "aic_cl_fs", CACHE = {}, LIST = null, qTimer = null, qSeq = 0;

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
    ".cl .it mark{background:#FFF1B8}" +
    ".cl .tools{display:flex;gap:8px;margin:10px 0}.cl .tools button{flex:1}" +
    ".cl .txt{white-space:pre-wrap;word-wrap:break-word;line-height:1.65;color:#1D2939;background:#F7F9FC;border:1px solid #E2E6EC;border-radius:12px;padding:12px;margin:8px 0}" +
    ".cl .empty{color:#6B7686;text-align:center;padding:24px 8px}";
  document.head.appendChild(css);

  function rowHtml(d) {
    var meta = [d.ngay, d.thoi_luong, d.so_ky_tu ? Math.round(d.so_ky_tu / 100) / 10 + "k chữ" : ""].filter(Boolean).join(" · ");
    return '<button class="it" onclick="aicCL.open(\'' + esc(d.vid) + '\')"><b>' + esc(d.ten || d.vid) + "</b><small>" + esc(meta) + "</small>" +
      (d.trich ? "<i>" + esc(d.trich) + "</i>" : "") + "</button>";
  }
  function paint(ds, note) {
    var box = el("clList"); if (!box) return;
    box.innerHTML = ds.length ? ds.map(rowHtml).join("") : '<div class="empty">' + esc(note || "Chưa có bản chép lời nào.") + "</div>";
  }

  /** Nạp danh sách (q rỗng) hoặc tìm kiếm không dấu trong tựa đề + nội dung (q có chữ) */
  function loadList(q) {
    var box = el("clList"); if (!box) return;
    var my = ++qSeq;
    if (!q && LIST) paint(LIST);                                  // có sẵn bản cũ: hiện ngay rồi cập nhật ngầm
    else box.innerHTML = '<div class="empty">' + (q ? "Đang tìm…" : "Đang tải danh sách…") + "</div>";
    api("cl.list", q ? { q: q } : {}).then(function (r) {
      if (my !== qSeq) return;                                    // bỏ kết quả cũ nếu đã gõ tiếp
      var ds = r.ds || []; if (!q) LIST = ds;
      paint(ds, q ? "Không thấy nội dung nào khớp “" + q + "”." : "");
    }).catch(function (e) {
      if (my !== qSeq) return;
      if (box) box.innerHTML = '<div class="empty">Không tải được: ' + esc(e && e.message || "lỗi") + '<br><button class="btn sec" onclick="aicCL.reload()">Thử lại</button></div>';
    });
  }

  function detailHtml(d) {
    var link = /^https?:\/\//.test(d.link || "") ? '<a href="' + esc(d.link) + '" target="_blank" rel="noopener">Mở video gốc</a> · ' : "";
    return '<div class="cl"><h2 class="sh-h" style="margin:6px 0 0;color:#0B3D91;font-size:18px;line-height:1.35">' + esc(d.ten || d.vid) + "</h2>" +
      '<div class="sub">' + link + esc([d.ngay, d.thoi_luong, d.nguon_may].filter(Boolean).join(" · ")) + "</div>" +
      '<div class="tools"><button class="btn ok" onclick="aicCL.copy(\'' + esc(d.vid) + '\',0)">Copy văn bản</button>' +
      '<button class="btn sec" onclick="aicCL.copy(\'' + esc(d.vid) + '\',1)">Copy + tựa đề</button></div>' +
      '<div class="tools"><button class="btn sec" onclick="aicCL.fs(-1)">A−</button><button class="btn sec" onclick="aicCL.fs(1)">A＋</button></div>' +
      '<div class="txt" id="clTxt" style="font-size:' + fsGet() + 'px">' + esc(d.noi_dung || "") + "</div></div>";
  }

  var API = window.aicCL = {
    q: function (v) { clearTimeout(qTimer); qTimer = setTimeout(function () { loadList(String(v || "").trim()); }, 350); },
    reload: function () { var i = el("clQ"); loadList(i ? String(i.value || "").trim() : ""); },
    open: function (vid) {
      if (CACHE[vid]) { openSheet(detailHtml(CACHE[vid])); return; }
      toast("Đang tải lời chép…");                                  // không mở màn chờ riêng để nút ← quay đúng về danh sách
      api("cl.get", { vid: vid }).then(function (d) { CACHE[vid] = d; openSheet(detailHtml(d)); })
        .catch(function (e) { toast("Không tải được: " + (e && e.message || "lỗi")); });
    },
    copy: function (vid, withTitle) { var d = CACHE[vid]; if (d) copy((withTitle ? d.ten + "\n\n" : "") + d.noi_dung); },
    fs: function (dlt) {
      var n = Math.min(28, Math.max(13, fsGet() + dlt)); try { localStorage.setItem(FS_KEY, String(n)); } catch (e) {}
      var t = el("clTxt"); if (t) t.style.fontSize = n + "px";
    }
  };

  /** Mở màn Lịch sử chép lời */
  window.openChepLoiLS = function () {
    if (!connected()) { toast("Chưa kết nối máy chủ"); return; }
    openSheet('<div class="cl"><h2 class="sh-h" style="margin:6px 0 0;color:#0B3D91">Lịch sử chép lời</h2>' +
      '<div class="sub">Xem lại các video đã chép, mọi lúc mọi nơi. Chỉ dùng tham khảo, khi viết sách phải viết lại bằng lời của mình.</div>' +
      '<input class="q" id="clQ" type="search" placeholder="Tìm theo tựa đề hoặc nội dung (gõ không dấu cũng được)" oninput="aicCL.q(this.value)">' +
      '<div id="clList"></div><button class="btn sec" onclick="closeSheet()">Đóng</button></div>');
    loadList("");
  };
})();
