/* =====================================================================
   ĐƠN CHẬU LAN – mục thứ ba trong nút AI Bán Hàng (sau Khách VNPT, Đơn áo)
   Khách đặt ở https://bieuvio.github.io/ai-control/lan/ -> Apps Script "Nhận đơn áo - VB" (tệp Lan.gs) -> tab DonLan
   của Sheet "Đơn áo gia đình - VB" (đã nằm trong SHEET_FILES nên không phải sửa backend).
   Mỗi đơn 3 bước: Đã nhận cọc -> Đã giao xưởng -> Hoàn tất. Cọc = tiền lời của anh; xưởng giao và thu phần còn lại.
   Nạp sau donao.js, dùng lại: daFind, DA, abhApi, openSheet, closeSheet, toast, esc, el, svg, lsGet, lsSet.
   ===================================================================== */
"use strict";
var LN = { TAB: "DonLan", ds: null, cho: [], loc: "lam", seq: 0, web: "https://bieuvio.github.io/ai-control/lan/" };
/* cột tab DonLan, trùng LAN_DAU trong Lan.gs */
var LN_C = { ma: 0, tg: 1, sdt: 2, dc: 3, mau: 4, gia: 5, coc: 6, thu: 7, ship: 8, tt: 9, ghi: 10, ck: 11, luu: 13, nguon: 14 };   /* cột O (15): nguồn khách từ trang lan (utm/fbclid) */   /* cột N (14): bản lưu chi tiết đơn lúc gửi xưởng */
var LN_BUOC = ["Mới", "Đã nhận cọc", "Đã giao xưởng", "Hoàn tất"];
var LN_LOC = [
  { k: "lam", n: "Cần làm", f: function (d) { return d.tt === "Mới" || d.tt === "Đã nhận cọc"; } },
  { k: "giao", n: "Xưởng đang giao", f: function (d) { return d.tt === "Đã giao xưởng"; } },
  { k: "xong", n: "Hoàn tất", f: function (d) { return d.tt === "Hoàn tất"; } },
  { k: "all", n: "Tất cả", f: function () { return true; } }
];
function lnTien(v) { var n = Number(String(v).replace(/\D/g, "")) || 0; return n ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ" : String(v || ""); }
function lnLam() { return (LN.ds || []).filter(LN_LOC[0].f).length; }

/* thêm nút "Đơn lan" vào thanh chọn mục của AI Bán Hàng */
(function () {
  if (typeof daSeg !== "function") return;
  var goc = daSeg;
  daSeg = function (cur) {
    var h = goc(cur === "lan" ? "" : cur), n = lnLam();
    return h.replace('grid-template-columns:1fr 1fr', '').replace('class="da-seg"', 'class="da-seg" style="grid-template-columns:1fr 1fr 1fr"')
      .replace(/<\/div>$/, '<button type="button" data-ln="1"' + (cur === "lan" ? ' class="on"' : '') + ' aria-pressed="' + (cur === "lan") + '">Đơn lan' + (n ? '<i>' + n + '</i>' : '') + '</button></div>');
  };
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-ln]") : null; if (!b) return;
    e.preventDefault(); e.stopPropagation(); if (typeof ABH !== "undefined") ABH.seq++; DA.seq++; lsSet("abh_muc", "lan"); openDonLan();
  }, true);
  document.addEventListener("click", function (e) { var b = e.target && e.target.closest ? e.target.closest("[data-da]") : null; if (b) LN.seq++; }, true);
  if (typeof openSales === "function") { var os = openSales; openSales = function (reload) { if (!reload && lsGet("abh_muc") === "lan") openDonLan(); else os(reload); }; }
})();

function lnHead() { return '<div class="sh-h"><span class="ic">' + svg("sale") + '</span><div><b>AI Bán Hàng</b><div class="sub">Đơn chậu lan đặt từ trang web</div></div></div>'; }
function lnFoot() { return '<div class="abh-row2"><a class="btn sec" href="' + LN.web + '" target="_blank" rel="noopener">Mở trang lan</a><button class="btn sec" type="button" id="lnReload">Tải lại</button></div><button class="btn sec" type="button" id="lnClose">Đóng</button>'; }
function lnBind() { if (el("lnReload")) el("lnReload").onclick = function () { openDonLan(true); }; if (el("lnClose")) el("lnClose").onclick = closeSheet; }
function lnOf(r) { var c = r.cells || [], o = { row: r.row }; Object.keys(LN_C).forEach(function (k) { o[k] = String(c[LN_C[k]] == null ? "" : c[LN_C[k]]).trim(); }); o.sdt = o.sdt.replace(/^'/, ""); return o; }
function lnLoad() {
  return daFind().then(function (k) { return abhApi("sheet.read", { file: k, tab: LN.TAB, q: "", limit: 300, offset: 0, order: "desc" }); }).then(function (r) {
    var all = (r.rows || []).filter(function (x) { return /^LH/i.test(String((x.cells || [])[0] || "")); }).map(lnOf).sort(function (a, b) { return b.row - a.row; });
    LN.ds = all.filter(function (d) { return d.tt !== "Chờ CK" && d.tt !== "Xóa"; });
    LN.cho = all.filter(function (d) { return d.tt === "Chờ CK"; }).slice(0, 20);
    return LN.ds;
  });
}
function openDonLan(reload) {
  if (!connected()) { openSheet(lnHead() + daSeg("lan") + '<div class="note err">Chưa kết nối backend. Bấm ⚙ (Cài đặt) để nhập địa chỉ và token.</div>' + lnFoot()); lnBind(); return; }
  var my = ++LN.seq;
  if (LN.ds && !reload) lnVe(); else { openSheet(lnHead() + daSeg("lan") + '<div class="note info">Đang tải đơn chậu lan…</div>' + lnFoot()); lnBind(); }
  lnLoad().then(function () { if (my === LN.seq && el("sheet").classList.contains("open")) lnVe(); }).catch(function (e) {
    if (my !== LN.seq) return;
    var m = String((e && e.message) || e);
    openSheet(lnHead() + daSeg("lan") + (/tab|sheet|không tìm|not found/i.test(m) ?
      '<div class="note">Chưa có tab DonLan. Mở Apps Script "Nhận đơn áo - VB", chọn hàm LAN_CAI_DAT rồi bấm Chạy.</div>' :
      '<div class="note err">Không tải được đơn: ' + esc(m) + '</div>') + lnFoot()); lnBind();
  });
}
function lnVe() {
  var L = LN_LOC.filter(function (x) { return x.k === LN.loc; })[0] || LN_LOC[0], ds = (LN.ds || []).filter(L.f);
  var h = lnHead() + daSeg("lan") + '<div class="da-loc" role="group" aria-label="Lọc đơn">' + LN_LOC.map(function (x) {
    var n = (LN.ds || []).filter(x.f).length; return '<button type="button" data-lnl="' + x.k + '"' + (x.k === L.k ? ' class="on"' : '') + '>' + x.n + (x.k !== "all" && n ? ' (' + n + ')' : '') + '</button>';
  }).join("") + '</div>';
  h += ds.length ? ds.map(function (d) {
    return '<button type="button" class="da-card" data-lnm="' + d.row + '"><div class="t"><b>' + esc(d.ma) + '</b><span class="' + (d.tt === "Mới" ? "da-sao" : "") + '">' + esc(d.tt === "Mới" ? "Khách báo đã CK" : d.tt) + '</span></div>' +
      '<p>' + esc(d.mau) + '</p><p>' + esc(d.sdt) + ' · ' + esc(d.tg) + '</p><div class="m"><span>Cọc ' + lnTien(d.coc) + '</span><span>Xưởng thu ' + lnTien(d.thu) + '</span></div></button>';
  }).join("") : '<div class="note info">Không có đơn ở mục này.</div>';
  if (LN.cho.length) h += '<details class="da-sua"><summary>Khách chưa bấm Đã chuyển khoản (' + LN.cho.length + ')</summary>' + LN.cho.map(function (d) {
    return '<p class="da-hd">' + esc(d.ma) + ' · ' + esc(d.sdt) + ' · cọc ' + lnTien(d.coc) + '<br>' + esc(d.mau) + '</p>'; }).join("") + '<p class="da-hd">Đơn này chưa tính là việc. Nếu tiền đã vào tài khoản, anh mở Sheet đổi Trạng thái thành Mới.</p></details>';
  openSheet(h + lnFoot()); lnBind();
  document.querySelectorAll("[data-lnl]").forEach(function (b) { b.onclick = function () { LN.loc = b.getAttribute("data-lnl"); lnVe(); }; });
  document.querySelectorAll("[data-lnm]").forEach(function (b) { b.onclick = function () { lnMo(+b.getAttribute("data-lnm")); }; });
}
function lnMauOf(d) {
  var so = (String(d.mau).match(/Mẫu\s*(\d+)/i) || [])[1], ds = typeof LAN_MAU !== "undefined" ? LAN_MAU : [];
  return so ? ds.filter(function (x) { return +x.k.slice(1) === +so; })[0] || null : null;
}
function lnChiTiet(d) {
  var m = lnMauOf(d); if (!m) return "";
  var n = m.k.slice(1), anh = function (u, cap) { return '<a href="' + LN.web + u + '" target="_blank" rel="noopener" style="flex:1;min-width:0;text-decoration:none;color:inherit"><img src="' + LN.web + u + '" alt="' + esc(cap) + '" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:10px;display:block;background:#eee"><span style="display:block;font-size:12px;margin-top:4px;text-align:center">' + esc(cap) + '</span></a>'; };
  return '<div class="da-gl"><b>Chi tiết đơn (lưu cùng đơn)</b>' +
    '<div style="display:flex;gap:8px;margin:8px 0">' + anh("img/m" + n + ".jpg", "Mẫu khách đặt") + anh(m.hc, "Cành hoa gốc xưởng") + anh(m.bc, "Chậu gốc xưởng") + '</div>' +
    '<p class="da-hd">1) Hoa: lan hồ điệp lụa màu ' + esc(m.h.toLowerCase()) + ' – <b>' + m.s + ' cành</b><br>2) Chậu: ' + esc(m.b) + ' – <b>1 cái</b>' + (m.bn ? ' (' + esc(m.bn) + ')' : '') +
    '<br>3) Phụ kiện: ' + esc(typeof LAN_PHU_KIEN !== "undefined" ? LAN_PHU_KIEN : "lá lan + rêu phủ gốc") + '</p>' +
    (d.nguon ? '<p class="da-hd" style="margin-top:4px">Nguồn khách: <b>' + esc(d.nguon) + '</b></p>' : '') +
    (d.luu ? '<details class="da-sua"><summary>Bản tin đã gửi xưởng</summary><pre style="white-space:pre-wrap;font:13px/1.5 inherit;margin:6px 0 0">' + esc(d.luu) + '</pre></details>' : '') + '</div>';
}
function lnTinXuong(d) {
  /* Mẫu tin gửi xưởng do anh Biểu chốt 29/12/2026. Tên người nhận nằm đầu ô Ghi chú dạng "Tên: ... | ghi chú". */
  var so = (String(d.mau).match(/Mẫu\s*(\d+)/i) || [])[1], ds = typeof LAN_MAU !== "undefined" ? LAN_MAU : [];
  var m = so ? ds.filter(function (x) { return +x.k.slice(1) === +so; })[0] : null;
  var g = String(d.ghi || ""), ten = "", k = g.match(/^Tên:\s*([^|]*)\|?\s*/i);
  if (k) { ten = k[1].trim(); g = g.slice(k[0].length).trim(); }
  var t = "Đơn Hàng gồm :\n";
  if (m) t += "1) Hoa: lan hồ điệp lụa màu " + m.h.toLowerCase() + " – SỐ LƯỢNG " + m.s + " CÀNH\n   Ảnh cành của xưởng: " + LN.web + m.hc + "\n" +
    "2) Chậu: " + m.b + " – SỐ LƯỢNG 1 CÁI" + (m.bn ? " (" + m.bn + ")" : "") + "\n   Ảnh chậu của xưởng: " + LN.web + m.bc + "\n" +
    "3) Phụ kiện: " + (typeof LAN_PHU_KIEN !== "undefined" ? LAN_PHU_KIEN : "lá lan + rêu phủ gốc như ảnh") + "\n";
  else t += d.mau + "\n";
  return t + "GIAO TỚI Địa Chỉ :\nSĐT người nhận: " + d.sdt + (ten ? " tên " + ten : "") + "\nĐịa chỉ: " + d.dc + (g ? "\nGhi chú: " + g : "") +
    "\n\nTHU TIỀN\nXưởng thu khi giao: " + lnTien(d.thu) + (/\d/.test(d.ship) ? " (đã gồm ship)" : " + phí ship");
}
function lnMo(row) {
  var d = (LN.ds || []).filter(function (x) { return x.row === row; })[0]; if (!d) return lnVe();
  var i = LN_BUOC.indexOf(d.tt), next = i >= 0 && i < 3 ? LN_BUOC[i + 1] : "", huy = d.tt === "Hủy";
  var nut = { "Đã nhận cọc": "Tiền cọc đã vào tài khoản – Đã nhận cọc", "Đã giao xưởng": "Đã gửi đơn cho xưởng", "Hoàn tất": "Khách đã nhận hàng – Hoàn tất" }[next];
  var h = lnHead() + '<div class="da-gl"><b>' + esc(d.ma) + ' · ' + esc(huy ? "Đã hủy" : d.tt) + '</b>' +
    '<p class="da-hd">' + esc(d.mau) + '</p><p class="da-hd">SĐT: <a href="tel:' + esc(d.sdt) + '">' + esc(d.sdt) + '</a><br>Địa chỉ: ' + esc(d.dc) + (d.ghi ? '<br>Ghi chú: ' + esc(d.ghi) : '') +
    '<br>Đặt lúc: ' + esc(d.tg) + (d.ck ? '<br>Khách báo CK lúc: ' + esc(d.ck) : '') + '</p>' +
    '<p class="da-hd">Giá bán ' + lnTien(d.gia) + '<br><b>Cọc cho anh: ' + lnTien(d.coc) + '</b> (nội dung CK: ' + esc(d.ma.replace(/\W/g, "")) + ')<br>Xưởng thu khi giao: ' + lnTien(d.thu) + '</p></div>' + lnChiTiet(d);
  if (d.tt === "Mới") h += '<div class="note">Anh mở app Vietcombank kiểm tra đã có ' + lnTien(d.coc) + ' với nội dung ' + esc(d.ma.replace(/\W/g, "")) + ' rồi mới bấm.</div>';
  var guiX = d.tt === "Đã nhận cọc" || d.tt === "Đã giao xưởng";
  if (d.tt === "Mới" && !huy) h += '<button class="btn" type="button" id="lnNext">' + nut + '</button>';
  if (guiX) h += '<button class="btn" type="button" id="lnChep">' + (d.tt === "Đã giao xưởng" ? "Gửi lại xưởng hoa" : "Gửi xưởng hoa") + '</button>';
  if (d.tt === "Đã giao xưởng") h += '<button class="btn sec" type="button" id="lnXong">Khách đã nhận hàng</button>';
  if (!huy && d.tt !== "Hoàn tất") h += '<button class="da-lk da-xoa" type="button" id="lnHuy">Hủy đơn</button>';
  h += '<button class="btn sec" type="button" id="lnVe">Quay lại danh sách</button>';
  openSheet(h);
  var ghi = function (tt, b, luu) {
    if (b) b.disabled = true;
    var ch = [{ col: LN_C.tt + 1, value: tt }]; if (luu) ch.push({ col: LN_C.luu + 1, value: luu });
    abhApi("sheet.update", { file: DA.file, tab: LN.TAB, row: d.row, check: { col: 1, value: d.ma }, changes: ch })
      .then(function () { d.tt = tt; if (luu) d.luu = luu; toast("Đã lưu: " + tt); lnMo(d.row); })
      .catch(function (e) { if (b) b.disabled = false; toast("Không lưu được: " + e.message); });
  };
  if (el("lnNext")) el("lnNext").onclick = function () { ghi(next, this); };
  if (el("lnHuy")) el("lnHuy").onclick = function () { if (confirm("Hủy đơn " + d.ma + "?")) ghi("Hủy", this); };
  /* Gửi xưởng hoa: chép tin đơn để dán vào Zalo xưởng, đơn chuyển sang "Đã giao xưởng" */
  if (el("lnChep")) el("lnChep").onclick = function () {
    var b = this, t = d.luu || lnTinXuong(d), sau = function () { if (d.tt === "Đã nhận cọc") ghi("Đã giao xưởng", b, t); };
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast("Đã chép tin, dán vào Zalo xưởng hoa"); sau(); })
      .catch(function () { prompt("Chép tin này gửi xưởng hoa:", t); sau(); });
  };
  /* Khách đã nhận hàng: hỏi xác nhận rồi mới chuyển "Hoàn tất" */
  if (el("lnXong")) el("lnXong").onclick = function () {
    if (confirm("Xác nhận khách đã nhận hàng đơn " + d.ma + "?\nĐơn sẽ chuyển sang Hoàn tất.")) ghi("Hoàn tất", this);
  };
  el("lnVe").onclick = lnVe;
}
