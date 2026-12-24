/* =====================================================================
   ĐƠN ÁO GIA ĐÌNH – mục thứ hai trong nút AI Bán Hàng
   Đơn khách đặt trên trang áo tự ghi vào Google Sheet "Đơn áo gia đình - VB" (Apps Script "Nhận đơn áo - VB").
   Ở đây: xem đơn, tra mã / SĐT / tên, chọn xưởng, chép đơn gửi xưởng, ghi tiền, mã vận đơn, trạng thái.
   Tách hẳn khỏi dữ liệu khách VNPT. Nạp sau sales.js, dùng lại: abhApi, abhNorm, abhNum, abhPhone, openSheet, closeSheet, toast, esc, el, svg, fmtMoney.
   Backend: cần 1 dòng của Sheet này trong hằng SHEET_FILES của Code.gs.
   ===================================================================== */
"use strict";
var DA = { ID: "1Tp4_mP3j4lIONRc8BbwCGkSpf8963YvO0yhwgwIWY8k", TAB: "DonHang", COC: 0.7, file: "", ds: null, xuong: [], q: "", loc: "moi", moi: 0, seq: 0, mo: null };
var DA_URL = "https://docs.google.com/spreadsheets/d/" + DA.ID + "/edit";
var DA_ST = ["Mới", "Đã xác nhận", "Đang may", "Đang giao", "Hoàn tất", "Hủy"];
/* thứ tự cột trong tab DonHang (bắt đầu từ 1) */
var DA_C = { ma: 1, tg: 2, ten: 3, sdt: 4, dc: 5, mau: 6, vai: 7, bo: 8, ds: 9, tong: 10, nhan: 11, con: 12, xuong: 13, von: 14, tra: 15, ship: 16, vd: 17, tt: 18, anh: 19, ghi: 20, nd: 21, lai: 22 };
(function () {
  var st = document.createElement("style");
  st.textContent = [
    ".da-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--blue-soft);border-radius:12px;padding:4px;margin-top:12px}",
    ".da-seg button{border:0;border-radius:9px;min-height:44px;background:none;color:var(--blue);font-weight:700;font-size:14px;font-family:inherit}",
    ".da-seg button.on{background:#fff;box-shadow:var(--shadow)}.da-seg i{font-style:normal;background:#FBBF24;color:#3b2a00;border-radius:999px;padding:1px 7px;font-size:12px;margin-left:4px}",
    ".da-q{display:flex;gap:8px;margin-top:12px}.da-q input{flex:1;min-width:0;margin:0}",
    ".da-loc{display:flex;gap:6px;overflow-x:auto;margin-top:10px;padding-bottom:4px}.da-loc button{flex:none;min-height:40px;border:1px solid var(--line);background:#fff;color:var(--blue);border-radius:999px;padding:0 13px;font-size:13px;font-weight:700;font-family:inherit}.da-loc button.on{background:var(--blue);border-color:var(--blue);color:#fff}",
    ".da-card{display:block;width:100%;text-align:left;border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:8px;background:#fff;box-shadow:var(--shadow);font-family:inherit;color:inherit}",
    ".da-card .t{display:flex;justify-content:space-between;gap:8px;align-items:center}.da-card .t b{font-size:15px;color:var(--blue)}",
    ".da-card p{margin:4px 0 0;font-size:13px;color:#344054;word-break:break-word}.da-card .m{display:flex;justify-content:space-between;gap:8px;margin-top:6px;font-size:13px;font-weight:700}",
    ".da-no{color:#8E2A20}.da-du{color:#0E6B4C}",
    ".da-pre{white-space:pre-line}", ".da-lai{border-radius:12px;padding:10px 12px;margin-top:10px;background:#F8FAFD;border:1px solid var(--line);font-size:13.5px}.da-lai b{font-size:16px}"
  ].join("\n");
  document.head.appendChild(st);
})();
function daTien(n) { return (n < 0 ? "-" : "") + String(Math.abs(Math.round(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ"; }
function daSeg(cur) {
  return '<div class="da-seg" role="group" aria-label="Chọn mục"><button type="button" data-da="vnpt"' + (cur === "vnpt" ? ' class="on"' : '') + ' aria-pressed="' + (cur === "vnpt") + '">Khách VNPT</button>' +
    '<button type="button" data-da="ao"' + (cur === "ao" ? ' class="on"' : '') + ' aria-pressed="' + (cur === "ao") + '">Đơn áo' + (DA.moi ? '<i>' + DA.moi + '</i>' : '') + '</button></div>';
}
/* gắn nút chuyển mục vào đầu màn AI Bán Hàng */
(function () {
  if (typeof abhHead !== "function") return;
  var goc = abhHead; abhHead = function (sub) { return goc(sub) + daSeg("vnpt"); };
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-da]") : null; if (!b) return;
    if (b.getAttribute("data-da") === "ao") { ABH.seq++; lsSet("abh_muc", "ao"); openDonAo(); } else { DA.seq++; DA.mo = null; lsSet("abh_muc", "vnpt"); daGocOpen(); }
  });
})();
var daGocOpen = openSales;
openSales = function (reload) { if (!reload && lsGet("abh_muc") === "ao") openDonAo(); else daGocOpen(reload); };

function daFind() {
  if (DA.file) return Promise.resolve(DA.file);
  return abhApi("sheet.files").then(function (r) {
    var hit = (r.files || []).filter(function (f) { var s = [f.k, f.name, f.id, f.url].join(" "); return s.indexOf(DA.ID) >= 0 || abhNorm(s).indexOf("don ao") >= 0 || /don_ao/.test(abhNorm(s)); })[0];
    if (!hit) { var e = new Error("NOFILE"); e.nofile = true; throw e; }
    DA.file = hit.k; return hit.k;
  });
}
function daRead(tab, limit, order) {
  return daFind().then(function (k) { return abhApi("sheet.read", { file: k, tab: tab, q: "", limit: limit, offset: 0, order: order || "asc" }); }).then(function (r) { return r.rows || []; });
}
function daOf(r) {
  var c = r.cells || [], g = function (k) { var v = c[DA_C[k] - 1]; return v == null ? "" : String(v).trim(); };
  var o = { row: r.row };
  ["ma", "tg", "ten", "dc", "mau", "vai", "bo", "ds", "xuong", "vd", "tt", "anh", "ghi", "nd"].forEach(function (k) { o[k] = g(k); });
  ["tong", "nhan", "von", "tra", "ship"].forEach(function (k) { o[k] = abhNum(g(k)); });
  o.sdt = abhPhone(g("sdt")); if (/^\d{9}$/.test(o.sdt)) o.sdt = "0" + o.sdt;
  o.tt = o.tt || "Mới"; o.con = o.tong - o.nhan; o.lai = o.von > 0 ? o.tong - o.von : null; o.huy = abhNorm(o.tt) === "huy";
  return o;
}
function daLoad() {
  return Promise.all([daRead(DA.TAB, 300, "desc"), daRead("Xuong", 50).catch(function () { return []; })]).then(function (a) {
    DA.ds = a[0].filter(function (r) { return /^VB/i.test(String((r.cells || [])[0] || "")); }).map(daOf).sort(function (x, y) { return y.row - x.row; });
    DA.xuong = a[1].filter(function (r) { return String((r.cells || [])[0] || "").trim() && abhNorm(r.cells[0]) !== "ten xuong"; }).map(function (r) {
      var c = r.cells; return { ten: String(c[0]).trim(), zalo: abhPhone(c[1]), meau: abhNum(c[2]), airflow: abhNum(c[3]), inan: abhNum(c[4]), coIn: String(c[4] == null ? "" : c[4]).trim() !== "", nhan: !/^(khong|het|tam)/.test(abhNorm(c[7])) };
    });
    daDem(); return DA.ds;
  });
}
function daDem() { DA.moi = (DA.ds || []).filter(function (d) { return abhNorm(d.tt) === "moi"; }).length; abhPaintBadge(); }

/* ---------- danh sách đơn ---------- */
function daHead(sub) { return '<div class="sh-h"><span class="ic">' + svg("sale") + '</span><div><b>AI Bán Hàng</b><div class="sub">' + esc(sub || "Đơn áo gia đình đặt từ trang web") + '</div></div></div>'; }
function daFoot() { return '<div class="abh-row2"><a class="btn sec" href="' + DA_URL + '" target="_blank" rel="noopener">Mở Sheet</a><button class="btn sec" type="button" id="daReload">Tải lại</button></div><button class="btn sec" type="button" id="daClose">Đóng</button>'; }
function daBind() { if (el("daReload")) el("daReload").onclick = function () { openDonAo(true); }; if (el("daClose")) el("daClose").onclick = closeSheet; }
function openDonAo(reload) {
  DA.mo = null;
  if (!connected()) { openSheet(daHead() + daSeg("ao") + '<div class="note err">Chưa kết nối backend. Bấm biểu tượng ⚙ (Cài đặt) để nhập địa chỉ và token.</div>' + daFoot()); daBind(); return; }
  var my = ++DA.seq;
  if (DA.ds && !reload) daVe(); else { openSheet(daHead() + daSeg("ao") + '<div class="note info">Đang tải đơn áo…</div>' + daFoot()); daBind(); }
  daLoad().then(function () {
    if (my !== DA.seq || DA.mo || !el("sheet").classList.contains("open")) return;
    var a = document.activeElement; if (a && a.tagName === "INPUT" && el("sheet").contains(a)) return;
    daVe();
  }).catch(function (e) {
    if (my !== DA.seq) return;
    openSheet(daHead() + daSeg("ao") + (e && e.nofile ?
      '<div class="note">Backend chưa được phép đọc Sheet đơn áo. Mở Sheet AI_CONTROL → Tiện ích mở rộng → Apps Script → Code.gs, thêm Sheet này vào SHEET_FILES rồi triển khai phiên bản mới.</div><div class="abh-id">' + DA.ID + '</div>' :
      '<div class="note err">Không tải được đơn: ' + esc((e && e.message) || e) + '</div>') + daFoot()); daBind();
  });
}
var DA_LOC = [
  { k: "moi", n: "Mới", f: function (d) { return abhNorm(d.tt) === "moi"; } },
  { k: "lam", n: "Đang làm", f: function (d) { return /^(da xac nhan|dang may|dang giao)/.test(abhNorm(d.tt)); } },
  { k: "no", n: "Chưa thu đủ", f: function (d) { return !d.huy && d.con > 0; } },
  { k: "xuong", n: "Chưa trả xưởng", f: function (d) { return !d.huy && d.von > d.tra; } },
  { k: "all", n: "Tất cả", f: function () { return true; } }
];
function daLoc() {
  var q = abhNorm(DA.q), so = DA.q.replace(/\D/g, "");
  if (q) return DA.ds.filter(function (d) { return abhNorm([d.ma, d.ten, d.mau, d.xuong, d.vd, d.dc].join(" ")).indexOf(q) >= 0 || (so.length >= 4 && d.sdt.indexOf(so) >= 0); });
  return DA.ds.filter((DA_LOC.filter(function (l) { return l.k === DA.loc; })[0] || DA_LOC[4]).f);
}
function daThe(d) {
  var cls = d.huy ? "" : (abhNorm(d.tt) === "moi" ? "hot" : (abhNorm(d.tt) === "hoan tat" ? "ok" : "warm"));
  return '<button type="button" class="da-card" data-dmo="' + d.row + '"><span class="t"><b>' + esc(d.ma) + '</b><span class="abh-tag ' + cls + '">' + esc(d.tt) + '</span></span>' +
    '<p>' + esc([d.ten, d.sdt].filter(Boolean).join(" · ")) + '</p><p>' + esc([d.mau, d.vai, d.bo ? d.bo + " bộ" : ""].filter(Boolean).join(" · ")) + '</p>' +
    '<span class="m"><span>' + daTien(d.tong) + '</span><span class="' + (d.con > 0 ? "da-no" : "da-du") + '">' + (d.con > 0 ? (d.nhan > 0 ? "Còn thu " + daTien(d.con) : "Chưa thanh toán") : "Đã thu đủ") + '</span></span>' +
    '<p>' + esc(d.xuong ? "Xưởng: " + d.xuong : "Chưa chọn xưởng") + '</p></button>';
}
function daVe() {
  var ok = DA.ds.filter(function (d) { return !d.huy; }), tong = function (f) { return ok.reduce(function (a, d) { return a + f(d); }, 0); };
  if (!DA.q && DA.loc === "moi" && !DA.moi) DA.loc = "all";
  openSheet(daHead() + daSeg("ao") +
    '<div class="abh-kpi">' + abhKpi("Đơn mới", String(DA.moi), DA.moi > 0) + abhKpi("Đang làm", String(DA.ds.filter(DA_LOC[1].f).length)) +
    abhKpi("Khách còn nợ", daTien(tong(function (d) { return Math.max(0, d.con); }))) + abhKpi("Lãi tạm tính", daTien(tong(function (d) { return d.lai || 0; }))) + '</div>' +
    '<div class="da-q"><input id="daQ" type="search" placeholder="Tìm mã đơn, SĐT, tên, xưởng" aria-label="Tìm đơn" value="' + esc(DA.q) + '"></div><div class="da-loc" id="daLoc"></div><div id="daList"></div>' + daFoot());
  daBind(); daVeDs();
  el("daQ").oninput = function () { DA.q = this.value.trim(); daVeDs(); };
}
function daVeDs() {
  el("daLoc").innerHTML = DA_LOC.map(function (l) { return '<button type="button" data-k="' + l.k + '"' + (!DA.q && DA.loc === l.k ? ' class="on"' : '') + '>' + l.n + ' ' + DA.ds.filter(l.f).length + '</button>'; }).join("");
  Array.prototype.forEach.call(el("daLoc").querySelectorAll("button"), function (b) { b.onclick = function () { DA.loc = b.getAttribute("data-k"); DA.q = ""; el("daQ").value = ""; daVeDs(); }; });
  var ds = daLoc();
  el("daList").innerHTML = ds.length ? ds.slice(0, 60).map(daThe).join("") : '<div class="note info">' + (DA.q ? "Không tìm thấy đơn nào khớp." : (DA.ds.length ? "Không có đơn nào ở mục này." : "Chưa có đơn. Khi khách bấm Gửi đơn trên trang áo, đơn hiện ở đây.")) + '</div>';
  Array.prototype.forEach.call(el("daList").querySelectorAll("[data-dmo]"), function (b) { b.onclick = function () { daMo(+b.getAttribute("data-dmo")); }; });
}

/* ---------- soạn tin ---------- */
/* Bảng size của shop, trùng SIZE_INFO trong ao/index.html: sửa thì sửa cả 2 nơi */
var DA_SIZE = { "Bé 3-5 tuổi": "12-18kg, 95-110cm", "Bé 6-8 tuổi": "18-25kg, 110-128cm", "Bé 9-11 tuổi": "25-35kg, 128-145cm", "Bé 12-14 tuổi": "35-45kg, 145-158cm", "S": "45-52kg, 150-158cm", "M": "52-60kg, 158-165cm", "L": "60-68kg, 165-172cm", "XL": "68-76kg, 170-176cm", "2XL": "76-84kg, 174-180cm", "3XL": "84-92kg, 176-185cm" };
function daSizeDon(d) {
  var co = []; (d.ds + "\n" + d.nd).split("\n").forEach(function (x) { var m = x.match(/size\s+(Bé \d+-\d+ tuổi|3XL|2XL|XL|L|M|S)(?=\s*(,|x\d|$))/); if (m && co.indexOf(m[1]) < 0) co.push(m[1]); });
  return co.length ? "\n\nMay theo bảng size của shop:\n" + Object.keys(DA_SIZE).filter(function (k) { return co.indexOf(k) >= 0; }).map(function (k) { return "- " + k + ": " + DA_SIZE[k]; }).join("\n") : "";
}
function daTinXuong(d, coDiaChi) {
  var spec = d.nd.split("\n").filter(function (x) { return !/^(Người nhận|Địa chỉ|Ghi chú:|Mã đơn|Tổng )/.test(x.trim()); }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return "ĐƠN MAY " + d.ma + "\n" + (spec || ("Mẫu: " + d.mau + "\nLoại vải: " + d.vai + "\n" + d.ds)) + "\nTổng: " + d.bo + " bộ" + daSizeDon(d) +
    (coDiaChi ? "\n\nGiao cho: " + d.ten + " - " + d.sdt + "\nĐịa chỉ: " + d.dc + "\nNgười gửi ghi: VB, 0918 203 603" : "") + "\n\nXưởng báo giúp: nhận được không, ngày xong, tổng tiền.";
}
function daTinKhach(d) {
  var coc = Math.ceil(d.tong * DA.COC / 1000) * 1000;
  return "Chào " + d.ten + ", bên mình đã nhận đơn " + d.ma + ".\n" + d.mau + ", vải " + d.vai + ", " + d.bo + " bộ:\n" + d.ds +
    "\nTiền áo: " + daTien(d.tong) + (d.ship ? "\nPhí ship: " + daTien(d.ship) : " (chưa gồm phí ship)") +
    "\n\nBạn kiểm tra giúp tên, số và size. Đúng rồi thì chuyển khoản hết, hoặc cọc 70% là " + daTien(coc) + ", phần còn lại trả khi nhận hàng. Nội dung chuyển khoản: " + d.ma + ".\nÁo may trong 5 ngày sau khi bạn duyệt mẫu.";
}
function daChep(t, m) {
  var cu = function () { var a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); toast(ok ? m : "Không chép được, anh thử lại"); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(m); }, cu); else cu();
}

/* ---------- chi tiết 1 đơn ---------- */
function daMo(row) {
  var d = DA.ds.filter(function (x) { return x.row === row; })[0]; if (!d) return; DA.mo = d;
  var dl = [["Địa chỉ", d.dc], ["Mẫu áo", d.mau], ["Vải", d.vai], ["Số bộ", d.bo], ["Tên, số, size", d.ds], ["Đặt lúc", d.tg]].filter(function (x) { return x[1]; });
  var tens = DA.xuong.map(function (x) { return x.ten; }); if (d.xuong && tens.indexOf(d.xuong) < 0) tens.push(d.xuong);
  var so = function (id, nhan, v) { return '<div><label for="' + id + '">' + nhan + '</label><input id="' + id + '" type="text" inputmode="numeric" value="' + (v ? v : "") + '" placeholder="0"></div>'; };
  openSheet('<div class="sh-h"><span class="ic">' + svg("sale") + '</span><div><b>' + esc(d.ma) + ' · ' + esc(d.ten) + '</b><div class="sub">' + esc(d.sdt) + ' · ' + daTien(d.tong) + '</div></div></div>' +
    '<div class="abh-row2" style="margin-top:10px"><a class="btn" style="margin-top:0" href="tel:' + esc(d.sdt) + '">Gọi khách</a><a class="btn sec" style="margin-top:0" href="https://zalo.me/' + esc(d.sdt) + '" target="_blank" rel="noopener">Zalo khách</a></div>' +
    '<button type="button" class="btn sec" id="daKhach">Chép tin xác nhận cho khách</button>' +
    (/^https:\/\//.test(d.anh) ? '<a class="btn sec" style="display:block;text-align:center;text-decoration:none" href="' + esc(d.anh) + '" target="_blank" rel="noopener">Xem ảnh mẫu áo</a>' : '') +
    '<dl class="abh-dl">' + dl.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd class="da-pre">' + esc(x[1]) + '</dd>'; }).join("") + '</dl>' +
    '<h3 class="sec">Xưởng may</h3><div class="abh-st" id="daX" role="group" aria-label="Chọn xưởng">' + (tens.length ? tens.map(function (t) { var x = DA.xuong.filter(function (y) { return y.ten === t; })[0]; return '<button type="button" data-x="' + esc(t) + '"' + (t === d.xuong ? ' class="on"' : '') + ' aria-pressed="' + (t === d.xuong) + '">' + esc(t) + (x && !x.nhan ? " (tạm ngưng)" : "") + '</button>'; }).join("") : '<span class="sub">Chưa có xưởng, thêm ở tab Xuong trong Sheet.</span>') + '</div>' +
    '<div class="abh-row2"><button type="button" class="btn sec" id="daMay">Chép đơn may</button><button type="button" class="btn sec" id="daGiao">Chép kèm địa chỉ</button></div>' +
    '<div class="sub">“Chép đơn may” không có tên, SĐT khách. Chỉ dùng “Chép kèm địa chỉ” khi xưởng giao thẳng.</div>' +
    '<h3 class="sec">Tiền</h3><div class="abh-two">' + so("daNhan", "Khách đã trả", d.nhan) + so("daShip", "Phí ship", d.ship) + so("daVon", "Giá vốn xưởng", d.von) + so("daTra", "Đã trả xưởng", d.tra) + '</div>' +
    '<div class="abh-st"><button type="button" id="daCoc">Khách cọc 70%</button><button type="button" id="daDu">Khách trả hết</button></div><div class="da-lai" id="daLai" role="status"></div>' +
    '<h3 class="sec">Trạng thái đơn</h3><div class="abh-st" id="daT" role="group" aria-label="Trạng thái đơn">' + DA_ST.map(function (s) { return '<button type="button" data-s="' + esc(s) + '"' + (s === d.tt ? ' class="on"' : '') + ' aria-pressed="' + (s === d.tt) + '">' + esc(s) + '</button>'; }).join("") + '</div>' +
    '<label for="daVd">Mã vận đơn</label><input id="daVd" type="text" autocomplete="off" value="' + esc(d.vd) + '"><label for="daGhi">Ghi chú</label><input id="daGhi" type="text" value="' + esc(d.ghi) + '">' +
    '<button class="btn" type="button" id="daLuu">Lưu</button><button class="btn sec" type="button" id="daLui">Quay lại</button>');
  var xu = d.xuong, tt = d.tt, v = function (id) { return abhNum(el(id).value); };
  var tinh = function () {
    var n = v("daNhan"), vo = v("daVon"), tr = v("daTra");
    el("daLai").innerHTML = 'Khách còn phải trả: <b class="' + (d.tong - n > 0 ? "da-no" : "da-du") + '">' + daTien(Math.max(0, d.tong - n)) + '</b><br>Còn phải trả xưởng: <b>' + daTien(Math.max(0, vo - tr)) + '</b><br>' + (vo ? 'Lãi tạm tính: <b class="' + (d.tong - vo > 0 ? "da-du" : "da-no") + '">' + daTien(d.tong - vo) + '</b>' : 'Nhập giá vốn để biết lãi.') + (n < vo && n < d.tong ? '<br><span class="da-no">Tiền khách trả chưa đủ giá vốn, nên thu thêm trước khi may.</span>' : '');
  };
  ["daNhan", "daVon", "daTra", "daShip"].forEach(function (id) { el(id).oninput = tinh; }); tinh();
  var nhom = function (box, attr, fn) { Array.prototype.forEach.call(el(box).querySelectorAll("button"), function (b) { b.onclick = function () { Array.prototype.forEach.call(el(box).querySelectorAll("button"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); fn(b.getAttribute(attr)); }; }); };
  nhom("daX", "data-x", function (t) {
    xu = t; var x = DA.xuong.filter(function (y) { return y.ten === t; })[0]; if (!x) return;
    var gia = /airflow/.test(abhNorm(d.vai)) ? x.airflow : (/me au/.test(abhNorm(d.vai)) ? x.meau : 0);
    if (gia && (!v("daVon") || xu !== d.xuong)) { el("daVon").value = (gia + x.inan) * (abhNum(d.bo) || 0); tinh(); toast("Đã điền giá vốn theo bảng giá " + t + (x.coIn ? "" : ", chưa gồm phí in")); }
    if (/KH\d{4}/.test(d.mau) && abhNorm(t) !== "makan") toast("Mẫu mã KH là của Makan, anh hỏi Makan trước khi đưa xưởng khác");
  });
  nhom("daT", "data-s", function (s) { tt = s; });
  el("daCoc").onclick = function () { el("daNhan").value = Math.ceil(d.tong * DA.COC / 1000) * 1000; tinh(); };
  el("daDu").onclick = function () { el("daNhan").value = d.tong; tinh(); };
  el("daKhach").onclick = function () { daChep(daTinKhach(d), "Đã chép tin, mở Zalo khách rồi dán"); };
  el("daMay").onclick = function () { daChep(daTinXuong(d, false), "Đã chép đơn may, gửi kèm ảnh mẫu cho xưởng"); };
  el("daGiao").onclick = function () { daChep(daTinXuong(d, true), "Đã chép đơn kèm địa chỉ giao"); };
  el("daLui").onclick = function () { DA.mo = null; daVe(); };
  el("daLuu").onclick = function () {
    var ch = [], them = function (k, moi, cu) { if (moi !== cu) ch.push({ col: DA_C[k], value: moi }); };
    them("nhan", v("daNhan"), d.nhan); them("ship", v("daShip"), d.ship); them("von", v("daVon"), d.von); them("tra", v("daTra"), d.tra);
    them("xuong", xu, d.xuong); them("tt", tt, d.tt); them("vd", el("daVd").value.trim(), d.vd); them("ghi", el("daGhi").value.trim(), d.ghi);
    if (!ch.length) { toast("Chưa có thay đổi nào"); return; }
    if (tt === "Đang may" && tt !== d.tt && !v("daNhan") && !confirm("Khách chưa trả tiền. Vẫn chuyển sang Đang may?")) return;
    if (tt === "Hủy" && tt !== d.tt && !confirm("Hủy đơn " + d.ma + "?")) return;
    var b = el("daLuu"); b.disabled = true; b.textContent = "Đang lưu…";
    abhApi("sheet.update", { file: DA.file, tab: DA.TAB, row: d.row, check: { col: 1, value: d.ma }, changes: ch })
      .then(function () { toast("Đã lưu đơn " + d.ma); DA.mo = null; openDonAo(true); })
      .catch(function (e) { b.disabled = false; b.textContent = "Lưu"; toast("Không lưu được: " + e.message); });
  };
}
/* số đơn mới trên nút AI Bán Hàng */
function daNgam() { if (!connected() || document.hidden || DA.mo) return; daLoad().catch(function () {}); }
setTimeout(daNgam, 4000); setInterval(daNgam, 180000);   // 3 phút/lần khi app đang mở
