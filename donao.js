/* =====================================================================
   ĐƠN ÁO GIA ĐÌNH – mục thứ hai trong nút AI Bán Hàng
   Đơn khách đặt trên trang áo tự ghi vào Google Sheet "Đơn áo gia đình - VB" (Apps Script "Nhận đơn áo - VB").
   Ở đây: danh sách đơn cần làm, và mỗi đơn đi qua 3 bước: thu cọc, giao xưởng, giao hàng.
   Tiền: khách cọc cho anh đúng bằng tiền lời; xưởng gửi thẳng cho khách và tự thu phần còn lại (tiền may + ship).
   Khách tự kiểm tra, tự sửa tên/số/size/địa chỉ và nhắn shop ở mục "Tra cứu đơn hàng" trên trang áo (tab TinNhan).
   Tách hẳn khỏi dữ liệu khách VNPT. Nạp sau sales.js, dùng lại: abhApi, abhNorm, abhNum, abhPhone, openSheet, closeSheet, toast, esc, el, svg, fmtMoney.
   Backend: cần 1 dòng của Sheet này trong hằng SHEET_FILES của Code.gs.
   ===================================================================== */
"use strict";
var DA = { ID: "1Tp4_mP3j4lIONRc8BbwCGkSpf8963YvO0yhwgwIWY8k", TAB: "DonHang", COC: 0.7, file: "", ds: null, tin: [], xuong: [], q: "", loc: "moi", moi: 0, seq: 0, mo: null };
var DA_URL = "https://docs.google.com/spreadsheets/d/" + DA.ID + "/edit";
var DA_ST = ["Mới", "Đã xác nhận", "Đang may", "Đang giao", "Hoàn tất", "Hủy"];
/* thứ tự cột trong tab DonHang (bắt đầu từ 1) */
var DA_C = { ma: 1, tg: 2, ten: 3, sdt: 4, dc: 5, mau: 6, vai: 7, bo: 8, ds: 9, tong: 10, nhan: 11, con: 12, xuong: 13, von: 14, tra: 15, ship: 16, vd: 17, tt: 18, anh: 19, ghi: 20, nd: 21, lai: 22, han: 23 };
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
    ".da-sao{color:#C62828;font-weight:800}.da-v{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:8px}.da-v i{height:5px;border-radius:9px;background:#DDE5F0}.da-v i.x{background:#0E6B4C}.da-v i.n{background:#F59E0B}.da-card .da-bt{font-weight:700;color:var(--blue)}",
    ".da-bc{list-style:none;margin:12px 0 6px;padding:0}.da-bc li{border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:8px;background:#fff}.da-bc .h{display:flex;gap:10px;align-items:center}.da-bc .h>i{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;background:#E6ECF5;color:#475467}.da-bc .h b{font-size:15px}.da-bc .h small{display:block;font-size:13px;color:#475467;margin-top:2px}",
    ".da-bc .nay{border:2px solid var(--blue);box-shadow:var(--shadow)}.da-bc .nay .h>i{background:var(--blue);color:#fff}.da-bc .nay .h b{font-size:17px;color:var(--blue)}.da-bc .xong{background:#F1FAF5;border-color:#BFE3D0}.da-bc .xong .h>i{background:#0E6B4C;color:#fff}.da-bc .khoa{background:#F8FAFD}.da-bc .khoa .h b{color:#667085}.da-hd{margin:10px 0 0;font-size:14px;color:#344054}",
    ".da-tick{display:flex!important;gap:12px;align-items:center;min-height:48px;margin:8px 0 0!important;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;font-size:14.5px!important;font-weight:400!important;color:#101828!important}.da-tick input{flex:none;width:24px;height:24px;margin:0;accent-color:#0E6B4C}.da-tick:has(input:checked){background:#F1FAF5;border-color:#0E6B4C}",
    ".da-xs button{display:flex;gap:12px;align-items:center;width:100%;min-height:60px;margin-top:8px;padding:10px 14px;text-align:left;border:1.5px solid var(--line);border-radius:12px;background:#fff;font-family:inherit;color:inherit}.da-xs i{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid #98A2B3}.da-xs b{font-size:16px}.da-xs small{display:block;font-size:13px;color:#475467;margin-top:2px}.da-xs .on{border-color:var(--blue);background:var(--blue-soft)}.da-xs .on i{border:7px solid var(--blue)}",
    ".da-tab{display:grid;gap:6px;margin-top:10px}.da-tab.b3{grid-template-columns:repeat(3,1fr)}.da-tab.b2{grid-template-columns:repeat(2,1fr)}.da-tab button{min-height:46px;padding:4px 6px;border:1.5px solid var(--line);border-radius:12px;background:#fff;color:#344054;font-weight:700;font-size:14px;font-family:inherit}.da-tab.b3 button{line-height:1.25;padding:8px 4px;min-height:62px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;font-size:13.5px}.da-tab i{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#E6ECF5;color:#475467;font-weight:800;font-size:13px;font-family:inherit;font-style:normal}.da-tab .xong i{background:#0E6B4C;color:#fff}.da-tab .nay i{background:var(--blue);color:#fff}.da-tab .on{border-color:var(--blue);background:var(--blue-soft);color:var(--blue);box-shadow:inset 0 0 0 1px var(--blue)}.da-tab .do{border-color:#C62828;color:#fff;background:#C62828}.da-tab .do.on{background:#C62828;color:#fff;box-shadow:0 0 0 2px #F3B7B3}.da-tab.b2 button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:56px;border-width:2px;font-size:16px;font-weight:800;white-space:nowrap;letter-spacing:-.01em}.da-tab.b2 button span{font-size:20px;line-height:1}.da-tab.b2 [data-tb=tin]:not(.do){border-color:#0E6B4C;background:#DDF3E8;color:#0B5A3F}.da-tab.b2 [data-tb=tt]{border-color:#B7791F;background:#FFF0CC;color:#6B4300}.da-tab.b2 [data-tb=tin].on:not(.do){background:#0E6B4C;color:#fff;box-shadow:0 0 0 2px #A9DCC4}.da-tab.b2 [data-tb=tt].on{background:#8A5A0B;border-color:#8A5A0B;color:#fff;box-shadow:0 0 0 2px #F0D08A}.da-kh{border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0 4px;background:#fff}.da-kh.xong{background:#F1FAF5;border-color:#BFE3D0}.da-to{margin:0;font-size:16.5px;line-height:1.5;color:#101828}.da-kh>.da-hd:first-child{margin-top:0;font-size:15.5px}.da-hoan{display:block;min-height:40px;padding:6px 0;border:0;background:none;color:#B42318;font-weight:600;font-size:14px;font-family:inherit;text-decoration:underline;text-align:left}.da-nhac{margin-top:14px;padding-top:12px;border-top:1px solid var(--line)}.da-nhac>b{font-size:15px}.da-nhac small{display:block;color:#475467;font-size:13px}.da-nhac .btn{font-size:14.5px;padding-left:8px;padding-right:8px}.da-huyb{display:block;width:100%;min-height:48px;margin-top:14px;border:1.5px solid #FDA29B;border-radius:14px;background:#FEF3F2;color:#B42318;font-weight:700;font-size:15px;font-family:inherit}.da-gm{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.da-gm button{position:relative;padding:0 0 6px;border:2px solid var(--line);border-radius:12px;background:#fff;overflow:hidden;font:inherit;color:inherit}.da-gm img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover}.da-gm span{display:block;padding:5px 5px 0;font-size:12.5px;line-height:1.25}.da-gm i{display:none}.da-gm button.on{border-color:var(--blue)}.da-gm button.on i{position:absolute;top:6px;left:6px;display:flex;align-items:center;justify-content:center;min-width:30px;height:30px;border-radius:15px;background:var(--blue);color:#fff;font-weight:800;font-size:15px;font-family:inherit;font-style:normal;border:2px solid #fff}.da-gl2{position:sticky;bottom:0;display:flex;gap:8px;padding:10px 0;background:#fff}.da-gl2 .btn{flex:1;margin:0}.da-ml{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.da-ml button{min-height:44px;padding:0 13px;border:1.5px solid #98A2B3;border-radius:999px;background:#fff;color:var(--blue);font-weight:600;font-size:14px;font-family:inherit}.da-ml button.on{background:var(--blue);border-color:var(--blue);color:#fff}.da-tn textarea{min-height:150px!important}",
    ".da-lk{display:block;width:100%;min-height:44px;padding:12px 0;border:0;background:none;color:var(--blue);font-weight:600;font-size:14px;font-family:inherit;text-align:center;text-decoration:underline}.da-sua{margin-top:12px;border:1px solid var(--line);border-radius:14px;padding:0 12px}.da-sua summary{min-height:48px;display:flex;align-items:center;font-weight:700;font-size:14px;color:var(--blue);cursor:pointer}.da-sua[open]{padding-bottom:12px}.da-sua select{width:100%}",
    ".da-card .da-tb{background:#FFF4DC;color:#5C3B00;border-radius:10px;padding:8px 10px;font-weight:600;margin-top:8px}.da-tn{border:2px solid #F59E0B;border-radius:14px;padding:12px;margin-top:12px;background:#FFFCF5}.da-tn.r{border:1px solid var(--line);background:#fff}.da-tn>b{font-size:15px}.da-tn p{margin:8px 0 0;padding:9px 11px;border-radius:11px;background:#F2F4F7;font-size:14px;white-space:pre-line;overflow-wrap:anywhere}.da-tn p small{display:block;color:#475467;font-size:12px}.da-tn p.shop{background:var(--blue-soft)}.da-tn p.moi{background:#FFE9B8}.da-tn textarea,.da-sua textarea{width:100%;min-height:72px;border:1px solid #98A2B3;border-radius:12px;padding:11px 12px;font:inherit;font-size:16px;margin-top:8px}",
    ".da-bot{margin-top:12px;padding:12px 14px;border-radius:14px;border:1.5px solid;font-size:16px;font-weight:700}.da-bot small{display:block;font-size:13.5px;font-weight:400;margin-top:2px}.da-bot.ok{background:#E8F6EF;border-color:#9FD3B9;color:#0A5239}.da-bot.cho{background:#FFF7E5;border-color:#F2CF82;color:#5C3B00}.da-bot.do{background:#FDEDEB;border-color:#E7A6A2;color:#8E2A20}.da-nz{margin-top:10px;padding:12px;border:1.5px solid var(--line);border-radius:14px;background:#fff}.da-nz.on{background:#F1FAF5;border-color:#9FD3B9}.da-nz b{font-size:16px}.da-nz small{display:block;color:#475467;font-size:13px}.da-nz select{width:100%}",
    ".da-xoa{color:#B3261E}", ".da-hanv{display:block;margin:6px 0 12px;font-size:15px;font-weight:700;color:#0E6B4C}",
    ".da-pre{white-space:pre-line}", ".da-gl{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:14px;background:#fff}.da-gl>b{font-size:15px}.da-gl .abh-row2{margin-top:8px}.da-gl .btn{margin:0}",
    /* tin khách chưa trả lời: đỏ, luôn nằm trên cùng */
    ".da-loc button.do{background:#C62828;border-color:#C62828;color:#fff}.da-loc button.do.on{outline:3px solid #F3B4B4;outline-offset:-1px}.da-seg i.do{background:#C62828;color:#fff}.node .abh-badge.do{background:#C62828;color:#fff}",
    ".da-ng{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:18px 2px 2px}.da-ng b{font-size:16px;color:#101828}.da-ng span{font-size:13px;font-weight:700}.da-ng .con{color:#B3261E}.da-ng .het{color:#0B57A4}",
    ".da-d{display:grid;grid-template-columns:46px minmax(0,1fr) auto;gap:4px 8px;align-items:start;width:100%;text-align:left;margin-top:8px;padding:10px 12px;border:1px solid;border-left-width:5px;border-radius:12px;font-family:inherit;color:#101828}.da-d.can{background:#FDEDEB;border-color:#F0B8B2;border-left-color:#D64545}.da-d.xong{background:#E9F2FE;border-color:#B9D3F6;border-left-color:#0D47A1}.da-d.huy{background:#F2F4F7;border-color:#D0D5DD;color:#475467}",
    ".da-d .gio{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.35}.da-d{cursor:pointer;align-items:center!important;box-sizing:border-box}.da-d .ten{grid-column:2/-1;display:flex;flex-wrap:wrap;gap:0 6px;min-width:0;padding:0;border:0;background:none;color:inherit;font:inherit;font-size:15.5px;line-height:1.35;text-align:left;cursor:pointer}.da-d .ten b{overflow-wrap:anywhere}.da-d .ten span{font-weight:700;color:#0B4A8F;white-space:nowrap;font-variant-numeric:tabular-nums}.da-d .nh{grid-column:2;justify-self:start}.da-d small{grid-column:2/-1;font-size:13px;color:#475467}.da-d .ll{display:flex;gap:6px;justify-content:flex-end}.da-d .ll a{display:flex;align-items:center;justify-content:center;min-width:50px;min-height:40px;padding:0 8px;box-sizing:border-box;border:1px solid #B9D3F6;border-radius:10px;background:#fff;color:#0D47A1;font-size:13.5px;font-weight:700;text-decoration:none}.da-d em{grid-column:2/-1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-style:normal;font-size:14px;font-weight:600;overflow-wrap:anywhere}.da-d.can em{color:#9B1C1C}.da-d.xong em{color:#0B4A8F}.da-d .nh{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px;background:#fff;white-space:nowrap}.da-d.can .nh{color:#B3261E}.da-d.xong .nh{color:#0D47A1}",
    ".da-loc{display:grid!important;grid-template-columns:repeat(6,1fr)}.da-loc button{position:relative;grid-column:span 2;padding:6px 4px;min-height:62px;border-radius:14px;line-height:1.25}.da-loc button:nth-child(n+4){grid-column:span 3}.da-loc b{display:block;font-size:19px;line-height:1.2}.da-loc i{display:block;width:max-content;max-width:100%;margin:3px auto 0;padding:1px 7px;border-radius:999px;background:#C62828;color:#fff;font-style:normal;font-weight:700;font-size:11.5px}.da-loc button.do i{background:#fff;color:#C62828}.da-q[hidden]{display:none}.da-gl{margin-top:22px!important}.da-cho{margin-top:14px;border:1px solid var(--line);border-radius:12px;padding:0 12px;background:#fff;color:#101828}.da-cho summary{min-height:48px;display:flex;align-items:center;font-size:15px;font-weight:700;color:#475467;cursor:pointer}.da-choi{padding:12px 0;border-top:1px solid var(--line)}.da-choi b{font-size:15px}.da-choi small{display:block;margin-top:2px;font-size:13.5px;color:#475467}.da-so{margin:12px 2px 0;font-size:14px;color:#475467}.da-so b{color:#101828}",
    ".da-tn.gap{border:2px solid #C62828;background:#FFF6F5;padding-top:0;overflow:hidden}.da-tn.gap>b{display:block;margin:0 -12px 4px;padding:11px 12px;background:#C62828;color:#fff;font-size:16px}.da-tn.gap p.moi{background:#fff;border:1.5px solid #E7A6A2;font-size:16.5px;font-weight:600}.da-tn.gap p.moi small{font-weight:400}", ".da-lai{border-radius:12px;padding:10px 12px;margin-top:10px;background:#F8FAFD;border:1px solid var(--line);font-size:13.5px}.da-lai b{font-size:16px}"
  ].join("\n");
  document.head.appendChild(st);
})();
function daTien(n) { return (n < 0 ? "-" : "") + String(Math.abs(Math.round(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ"; }
function daSeg(cur) {
  return '<div class="da-seg" role="group" aria-label="Chọn mục"><button type="button" data-da="vnpt"' + (cur === "vnpt" ? ' class="on"' : '') + ' aria-pressed="' + (cur === "vnpt") + '">Khách VNPT</button>' +
    '<button type="button" data-da="ao"' + (cur === "ao" ? ' class="on"' : '') + ' aria-pressed="' + (cur === "ao") + '">Đơn áo' + (DA.moi ? '<i' + (DA.nhan ? ' class="do"' : '') + '>' + DA.moi + '</i>' : '') + '</button></div>';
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
  ["ma", "tg", "ten", "dc", "mau", "vai", "bo", "ds", "xuong", "vd", "tt", "anh", "ghi", "nd", "han"].forEach(function (k) { o[k] = g(k); });
  ["tong", "nhan", "von", "tra", "ship"].forEach(function (k) { o[k] = abhNum(g(k)); });
  o.sdt = abhPhone(g("sdt")); if (/^\d{9}$/.test(o.sdt)) o.sdt = "0" + o.sdt;
  o.tt = o.tt || "Mới"; o.con = o.tong - o.nhan; o.lai = o.von > 0 ? o.tong - o.ship - o.von : null; o.huy = abhNorm(o.tt) === "huy";
  return o;
}
function daLoad() {
  var lan = DA.lan || 0;
  return Promise.all([daRead(DA.TAB, 300, "desc"), daRead("Xuong", 50).catch(function () { return []; }), daRead("TinNhan", 300, "desc").catch(function () { return []; }), daRead("BotZalo", 50).catch(function () { return []; }), daRead("BotGui", 300, "desc").catch(function () { return []; }), daRead("ChoCK", 60, "desc").catch(function () { return []; })]).then(function (a) {
    if (lan !== (DA.lan || 0) && DA.ds) return DA.ds;   // vừa lưu đơn trong lúc tải: bỏ dữ liệu cũ
    DA.ds = a[0].filter(function (r) { var c = r.cells || []; return /^VB/i.test(String(c[0] || "")) && String(c[DA_C.tt - 1] || "").trim().indexOf("Xóa") !== 0; }).map(daOf).sort(function (x, y) { return y.row - x.row; });
    /* đơn khách chưa bấm Đã chuyển khoản: máy chủ giữ ở tab ChoCK, chỉ hiện 7 ngày gần nhất, không tính là việc phải làm */
    DA.cho = a[5].filter(function (r) { return /^VB/i.test(String((r.cells || [])[0] || "")); }).map(daOf).filter(function (d) { return daNgay(d) <= 7; }).sort(function (x, y) { return daLuc(y).g > daLuc(x).g ? 1 : -1; });
    DA.noi = a[3].map(function (r) { var c = r.cells || []; return { row: r.row, id: String(c[0] || "").trim(), ten: String(c[1] || "").trim(), ma: String(c[2] || "").trim(), xuong: String(c[3] || "").trim(), luc: String(c[4] || "").trim() }; }).filter(function (x) { return x.id && abhNorm(x.id) !== "chat id"; });
    DA.gui = a[4].map(function (r) { var c = r.cells || []; return { row: r.row, ma: String(c[0] || "").trim(), xuong: String(c[1] || "").trim(), tt: String(c[2] || "").trim(), gui: String(c[3] || ""), tl: String(c[4] || ""), ghi: String(c[6] || "").trim() }; }).filter(function (x) { return /^VB/i.test(x.ma); }).sort(function (x, y) { return x.row - y.row; });
    DA.tin = a[2].filter(function (r) { return /^VB/i.test(String((r.cells || [])[1] || "")); }).map(function (r) { var c = r.cells; return { row: r.row, tg: String(c[0] || ""), ma: String(c[1]).trim(), ai: String(c[2] || "").trim(), nd: String(c[3] || "").replace(/^'(?=[=+\-@])/, ""), xong: !!String(c[4] || "").trim() || !!(DA.xongCk || {})[r.row + String(c[1]).trim()] }; }).sort(function (x, y) { return x.row - y.row; });
    DA.xuong = a[1].filter(function (r) { return String((r.cells || [])[0] || "").trim() && abhNorm(r.cells[0]) !== "ten xuong"; }).map(function (r) {
      var c = r.cells; return { ten: String(c[0]).trim(), zalo: abhPhone(c[1]), meau: abhNum(c[2]), airflow: abhNum(c[3]), inan: abhNum(c[4]), coIn: String(c[4] == null ? "" : c[4]).trim() !== "", nhan: !/^(khong|het|tam)/.test(abhNorm(c[7])) };
    });
    daDem(); return DA.ds;
  });
}
/* đơn còn việc phải làm (đỏ nhạt): chưa thu cọc, chưa giao xưởng, khách nhắn chưa trả lời, còn phải chuyển tiền xưởng */
function daCan(d) { var b = daBuoc(d); return b === 1 || b === 2 || daBotLoi(d) !== "" || daChuaDoc(d).length > 0 || (!d.huy && daLech(d) > 0); }
var DA_CK = /^Tôi đã chuyển khoản/;
function daDem() { DA.moi = (DA.ds || []).filter(daCan).length; DA.nhan = (DA.ds || []).filter(function (d) { return daChuaDoc(d).length; }).length; abhPaintBadge(); daBaoTin(); }
/* có tin khách mới trong lúc app đang mở: rung + hiện thông báo (không báo lại tin cũ) */
function daBaoTin() {
  var m = DA.tin.filter(function (t) { return abhNorm(t.ai) === "khach" && !t.xong; }).reduce(function (a, t) { return Math.max(a, t.row); }, 0), cu = DA.tinCuoi;
  DA.tinCuoi = Math.max(m, cu || 0); if (cu == null || m <= cu) return;
  var t = DA.tin.filter(function (x) { return x.row === m; })[0]; toast("Khách nhắn đơn " + t.ma + ": " + t.nd.slice(0, 60)); try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) {}
}
function daTinCua(d) { return DA.tin.filter(function (t) { return t.ma === d.ma; }); }
function daChuaDoc(d) { return DA.tin.filter(function (t) { return t.ma === d.ma && abhNorm(t.ai) === "khach" && !t.xong; }); }

/* ---------- bot tự gửi đơn cho xưởng qua Zalo ----------
   Bot chạy riêng (Apps Script "Bot xưởng - VB"), đọc tab DonHang rồi tự nhắn. App chỉ gọi bot chạy ngay và đọc kết quả ở tab BotGui.
   Xưởng chưa nối Zalo thì mọi thứ giữ như cũ: gửi tay. */
function daCoBot() { return typeof BOT_URL === "string" && /^https:/.test(BOT_URL); }
function daNoi(t) { return !!t && daCoBot() && (DA.noi || []).some(function (x) { return x.xuong === t; }); }
function daBot(d) { return (DA.gui || []).filter(function (x) { return x.ma === d.ma && x.xuong === d.xuong; }).slice(-1)[0] || null; }
function daPing(q) { return daCoBot() ? Promise.race([fetch(BOT_URL + "?chay=" + (q || 1) + "&t=" + Date.now(), { mode: "no-cors" }).catch(function () {}), new Promise(function (r) { setTimeout(r, 25000); })]) : Promise.resolve(); }
function daPhut(s) { var m = String(s).match(/(\d+)\/(\d+)\/(\d+) (\d+):(\d+)/); return m ? Math.round((Date.now() - new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5])) / 6e4) : 0; }
/* việc cần anh xử lý từ bot; trống = ổn */
function daBotLoi(d) {
  var dung = (DA.gui || []).filter(function (x) { return x.ma === d.ma && x.tt === "Lỗi báo dừng"; })[0]; if (dung) return "Gọi " + dung.xuong + " dừng may";
  if (!daNoi(d.xuong) || daBuoc(d) !== 3) return ""; var g = daBot(d); if (!g) return "";
  return g.tt === "Không nhận" ? d.xuong + " không nhận đơn" : g.tt === "Lỗi" ? "Chưa gửi được cho " + d.xuong : g.tt === "Đã gửi" && daPhut(g.gui) > 240 ? d.xuong + " chưa bấm nhận, gọi nhắc" : "";
}
function daBotKhung(d) {   /* khung tình trạng gửi, đầu bước 3 */
  var g = daBot(d), x = esc(d.xuong), k = function (c, t) { return '<div class="da-bot ' + c + '" role="status">' + t + '</div>'; };
  if ((!g || g.tt === "Gửi lại") && DA.choHet === d.ma) return k("do", "✕ Bot chưa trả lời<small>Bot tự thử lại trong 10 phút. Cần gấp thì chép đơn gửi tay.</small>");
  if (!g || g.tt === "Gửi lại") return k("cho", "⏳ Đang gửi đơn cho " + x + "…");
  if (g.tt === "Đã nhận") { var tre = daHanTre(d, g); return k(tre ? "cho" : "ok", "✓ " + x + " đã nhận đơn<small>" + esc(g.tl) + (daHan(d) ? "<br><b>Hẹn may xong trước " + daHan(d) + "</b>" : "") + (tre ? "<br>Lâu hơn 2-5 ngày đã báo khách. Anh nhắn khách biết trước." : "") + "</small>"); }
  if (g.tt === "Đã gửi") return k(daPhut(g.gui) > 240 ? "do" : "cho", "✓ Đã gửi, chờ " + x + " xác nhận<small>Bot gửi Zalo lúc " + esc(g.gui) + ". " + (daPhut(g.gui) > 240 ? "Xưởng chưa bấm nhận, anh gọi nhắc." : "Quá 2 giờ bot tự nhắc.") + "</small>");
  if (g.tt === "Không nhận") return k("do", "✕ " + x + " không nhận đơn<small>" + esc(g.ghi) + "</small>");
  return k("do", "✕ Chưa gửi được cho " + x + "<small>" + esc(g.ghi || "Lỗi Zalo") + "</small>");
}
/* chờ bot gửi xong rồi vẽ lại đúng đơn đang mở */
function daCho(ma, lan) {
  if (!lan) { if (DA.dangCho === ma) return; DA.choHet = ""; DA.dangCho = ma; }
  daPing(1).then(daLoad).then(function () {
    var d = DA.mo; if (d && d.ma === ma && el("sheet").classList.contains("open")) d = DA.ds.filter(function (x) { return x.ma === ma; })[0]; else d = null; if (!d) { DA.dangCho = ""; return; }
    var g = daBot(d); if ((!g || g.tt === "Gửi lại") && lan < 3) { setTimeout(function () { daCho(ma, lan + 1); }, 4000); return; }
    DA.dangCho = ""; if (!g || g.tt === "Gửi lại") DA.choHet = ma;
    var a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName) && el("sheet").contains(a)) return; daMo(d.row);
  }).catch(function () { DA.dangCho = ""; });
}
function daNoiZalo(tai) {
  DA.mo = null; var my = ++DA.seq, het = function () { return my === DA.seq && el("sheet").classList.contains("open"); };
  var ve = function (dang) {
    openSheet(daHead("Tự gửi đơn cho xưởng qua Zalo") + '<p class="da-hd">Xưởng bấm <b>Quan tâm</b> bot rồi nhắn <b>Chào</b>, chỉ 1 lần. Tên xưởng hiện ở dưới, anh chọn là xong.</p>' +
      ((DA.noi || []).length ? DA.noi.map(function (z, i) { return '<div class="da-nz' + (z.xuong ? ' on' : '') + '"><b>' + esc(z.ten) + '</b><small>Mã kết nối ' + esc(z.ma) + (z.xuong ? ', đang nhận đơn của ' + esc(z.xuong) : '') + '</small><label for="nz' + i + '">Zalo này là xưởng</label><select id="nz' + i + '" data-nz="' + i + '"><option value="">Chưa chọn</option>' + DA.xuong.map(function (x) { return '<option' + (x.ten === z.xuong ? ' selected' : '') + '>' + esc(x.ten) + '</option>'; }).join("") + '</select></div>'; }).join("") : '<div class="note info">' + (dang ? "Đang tìm xưởng mới nhắn…" : "Chưa có ai nhắn cho bot.") + '</div>') +
      '<button type="button" class="btn sec" id="nzTai"' + (dang ? ' disabled' : '') + '>' + (dang ? "Đang tìm…" : "Tìm xưởng mới nhắn") + '</button><button type="button" class="da-lk" id="nzLui">← Về đơn áo</button>');
    el("nzLui").onclick = function () { openDonAo(); }; el("nzTai").onclick = function () { daNoiZalo(true); };
    Array.prototype.forEach.call(document.querySelectorAll("[data-nz]"), function (s) { s.onchange = function () {
      var z = DA.noi[+s.getAttribute("data-nz")], m = s.value, cu = z.xuong, khac = DA.noi.filter(function (y) { return m && y !== z && y.xuong === m; });
      if (m && !confirm("Từ giờ đơn giao " + m + " sẽ tự gửi vào Zalo " + z.ten + " (mã " + z.ma + ")." + (khac.length ? "\nZalo " + khac[0].ten + " sẽ thôi nhận." : "") + "\nĐúng chưa?")) { s.value = cu; return; }
      s.disabled = true; var ghi = function (y, v) { return abhApi("sheet.update", { file: DA.file, tab: "BotZalo", row: y.row, check: { col: 1, value: y.id }, changes: [{ col: 4, value: v }] }).then(function () { y.xuong = v; }); };
      khac.reduce(function (p, y) { return p.then(function () { return ghi(y, ""); }); }, Promise.resolve()).then(function () { return ghi(z, m); }).then(function () { toast(m ? "Đã nối " + z.ten + " với " + m : "Đã bỏ nối"); if (het()) ve(); }).catch(function (e) { toast("Không lưu được: " + e.message); if (het()) ve(); }); }; });
  };
  ve(tai); if (tai) daPing("noi").then(daLoad).then(function () { if (het()) ve(); }).catch(function () { if (het()) ve(); });
}

/* mở từ trong đơn: chọn Zalo cho đúng xưởng của đơn đó, xong bot gửi đơn luôn */
function daNoiCho(d) {
  var xu = d.xuong, my = ++DA.seq, dang = true; DA.mo = null;
  var con = function () { return my === DA.seq && el("sheet").classList.contains("open"); }, ve0 = function () { DA.tb = { ma: d.ma, b: daBuoc(d), k: 2 }; daMo(d.row); };
  var ve = function () {
    var L = (DA.noi || []).slice().sort(function (a, b) { return b.row - a.row; });
    openSheet(daHead("Nối Zalo cho " + xu) + '<p class="da-hd">Zalo nào nhận đơn của <b>' + esc(xu) + '</b>? Bấm chọn, bot gửi đơn ' + esc(d.ma) + ' vào Zalo đó luôn.</p>' +
      L.map(function (z, i) { return '<div class="da-nz' + (z.xuong ? ' on' : '') + '"><b>' + esc(z.ten) + '</b><small>Mã kết nối ' + esc(z.ma) + (z.luc ? ', nhắn bot lúc ' + esc(z.luc) : '') + (z.xuong ? '. Đang nhận đơn của ' + esc(z.xuong) : '') + '</small><button type="button" class="btn" data-nc="' + i + '" style="margin-top:8px">Dùng Zalo này</button></div>'; }).join("") +
      '<div class="note info">' + (dang ? "Đang tìm người mới nhắn bot…" : "Không thấy Zalo của xưởng? Nhờ xưởng nhắn \"Chào\" cho Bot Đặt May Áo, rồi bấm Tìm lại.") + '</div><button type="button" class="btn sec" id="ncTai"' + (dang ? ' disabled' : '') + '>Tìm lại</button><button type="button" class="da-lk" id="ncLui">← Về đơn ' + esc(d.ma) + '</button>');
    el("ncLui").onclick = ve0; el("ncTai").onclick = function () { daNoiCho(d); };
    Array.prototype.forEach.call(document.querySelectorAll("#sheet [data-nc]"), function (b) { b.onclick = function () {
      var z = L[+b.getAttribute("data-nc")], khac = DA.noi.filter(function (y) { return y !== z && y.xuong === xu; });
      if (!confirm("Nối Zalo " + z.ten + " (mã " + z.ma + ") với " + xu + "?" + (z.xuong && z.xuong !== xu ? "\nZalo này sẽ thôi nhận đơn của " + z.xuong + "." : "") + "\nBot gửi các đơn đang may của " + xu + " vào Zalo này.")) return;
      my = ++DA.seq; Array.prototype.forEach.call(document.querySelectorAll("#sheet [data-nc]"), function (x) { x.disabled = true; }); b.textContent = "Đang nối…";
      var ghi = function (y, v) { return abhApi("sheet.update", { file: DA.file, tab: "BotZalo", row: y.row, check: { col: 1, value: y.id }, changes: [{ col: 4, value: v }] }).then(function () { y.xuong = v; }); };
      khac.reduce(function (p, y) { return p.then(function () { return ghi(y, ""); }); }, Promise.resolve()).then(function () { return ghi(z, xu); }).then(function () { toast("Đã nối " + z.ten + " với " + xu); if (con()) ve0(); }).catch(function (e) { toast("Không lưu được: " + e.message); if (con()) { dang = false; ve(); } });
    }; });
  };
  ve(); daPing("noi").then(daLoad).catch(function () {}).then(function () { dang = false; if (con()) ve(); });
}

/* ---------- danh sách đơn ---------- */
function daHead(sub) { return '<div class="sh-h"><span class="ic">' + svg("sale") + '</span><div><b>AI Bán Hàng</b><div class="sub">' + esc(sub || "Đơn áo gia đình đặt từ trang web") + '</div></div></div>'; }
/* link gửi khách vào chọn mẫu, đặt áo từ đầu */
var DA_WEB = "https://bieuvio.github.io/ai-control/ao/";
var DA_MOI = "Áo gia đình in tên và số riêng cho từng người.\nMỗi bộ gồm áo, quần, in tên và số. Có 79 mẫu, đổi màu theo ý bạn. Có cả áo thun cotton in hình của bạn.\n\nBạn chọn mẫu và tự thiết kế tại đây:\n" + DA_WEB + "\n\nGiao tận nhà, theo dõi đơn ngay trên web.\nCần hỗ trợ, nhắn Zalo 0918 203 603.";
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
  /* theo đúng bước của đơn; đơn hủy chỉ nằm ở Tất cả */
  { k: "moi", n: "Chưa xử lý", f: function (d) { return daBuoc(d) === 1; } },
  { k: "coc", n: "Đã nhận cọc", f: function (d) { return daBuoc(d) === 2; } },
  { k: "may", n: "Đã gửi xưởng may", f: function (d) { return daBuoc(d) === 3; } },
  { k: "xong", n: "Đã giao", f: function (d) { return daBuoc(d) === 4; } },
  { k: "all", n: "Tất cả", f: function () { return true; } }
];
function daLoc() {
  var q = abhNorm(DA.q), so = DA.q.replace(/\D/g, "");
  if (q) return DA.ds.filter(function (d) { return abhNorm([d.ma, d.ten, d.mau, d.xuong, d.vd, d.dc].join(" ")).indexOf(q) >= 0 || (so.length >= 4 && d.sdt.indexOf(so) >= 0); });
  return DA.ds.filter((DA_LOC.filter(function (l) { return l.k === DA.loc; })[0] || DA_LOC[DA_LOC.length - 1]).f);
}
/* ngày, giờ đặt đọc từ cột Thời gian "26/12/2026 21:07" */
function daLuc(d) { var m = String(d.tg).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\D+(\d{1,2}):(\d{2}))?/); return m ? { k: m[3] + ("0" + m[2]).slice(-2) + ("0" + m[1]).slice(-2), g: m[4] ? ("0" + m[4]).slice(-2) + ":" + m[5] : "", n: new Date(+m[3], m[2] - 1, +m[1]) } : { k: "0", g: "", n: null }; }
function daTenNgay(d) {
  var t = daLuc(d); if (!t.n) return "Không rõ ngày";
  var x = daNgay(d), nd = ("0" + t.n.getDate()).slice(-2) + "/" + ("0" + (t.n.getMonth() + 1)).slice(-2), thu = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][t.n.getDay()];
  return (x === 0 ? "Hôm nay" : x === 1 ? "Hôm qua" : thu) + ", " + nd;
}
/* 1 dòng: việc phải làm tiếp của đơn */
function daViec(d) {
  var b = daBuoc(d), cd = daChuaDoc(d), nt = cd.filter(function (t) { return !DA_CK.test(t.nd); }).slice(-1)[0];
  if (nt) return "Khách nhắn: " + nt.nd;
  if (cd.length && b === 1) return "Khách báo đã chuyển " + daTien(Math.max(0, daTienCoc(d) - d.nhan)) + ", kiểm tra Vietcombank";
  if (b === 1) return "Chờ cọc " + daTien(Math.max(0, daTienCoc(d) - d.nhan));
  if (b === 2) return "Cần giao xưởng may";
  if (daBotLoi(d)) return daBotLoi(d);
  if (!d.huy && daLech(d) > 0) return "Chuyển cho xưởng " + daTien(daLech(d));
  if (cd.length) return "Khách báo đã chuyển khoản";
  if (b === 3 && daNoi(d.xuong)) { var g = daBot(d); if (!g || g.tt === "Đã gửi" || g.tt === "Gửi lại") return "Chờ " + d.xuong + " bấm nhận đơn"; }
  return b === 3 ? (d.xuong || "Xưởng") + " đang may" + (daNgay(d) > 5 ? ", đã " + daNgay(d) + " ngày" : "") : "";
}
function daThe(d) {
  var b = daBuoc(d), can = daCan(d), v = daViec(d), n = d.huy ? "Đã hủy" : b === 1 ? "Chưa xử lý" : b === 2 ? "Đã nhận cọc" : b === 3 ? "Đã gửi xưởng" : "✓ Đã giao";
  var sd = d.sdt.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");
  return '<div class="da-d ' + (can ? "can" : d.huy ? "huy" : "xong") + '" data-dmo="' + d.row + '"><span class="gio">' + esc(daLuc(d).g || "--:--") + '</span>' +
    '<button type="button" class="ten"><b>' + esc(d.ten) + '</b>' + (sd ? '<span>- ' + esc(sd) + '</span>' : '') + '</button>' +
    '<small>' + esc([d.ma, d.bo ? d.bo + daDv(d) : "", daTien(d.tong)].filter(Boolean).join(" · ")) + '</small>' + (v ? '<em>' + esc(v) + '</em>' : '') + '<span class="nh">' + esc(n) + '</span>' + (d.sdt ? '<span class="ll"><a href="tel:' + esc(d.sdt) + '" aria-label="Gọi ' + esc(d.ten) + '">Gọi</a><a href="https://zalo.me/' + esc(d.sdt) + '" target="_blank" rel="noopener" aria-label="Zalo ' + esc(d.ten) + '">Zalo</a></span>' : '') + '</div>';
}
/* gom theo ngày, ngày mới nhất trên cùng; trong ngày: đơn chưa xử lý trước, rồi tới giờ mới nhất */
function daGom(ds) {
  var N = {}, K = []; ds.forEach(function (d) { var k = daLuc(d).k; if (!N[k]) { N[k] = []; K.push(k); } N[k].push(d); });
  return K.sort().reverse().map(function (k) {
    var L = N[k].sort(function (x, y) { return daCan(y) - daCan(x) || (daLuc(y).g > daLuc(x).g ? 1 : daLuc(y).g < daLuc(x).g ? -1 : y.row - x.row); }), con = L.filter(daCan).length;
    return '<div class="da-ng"><b>' + daTenNgay(L[0]) + '</b><span class="' + (con ? "con" : "het") + '">' + (con ? con + " đơn cần làm" + (daNgay(L[0]) > 1 ? ", để " + daNgay(L[0]) + " ngày" : "") : "✓ xong việc") + '</span></div>' + L.map(daThe).join("");
  }).join("");
}
function daVe() {
  var ok = DA.ds.filter(function (d) { return !d.huy; }), tong = function (f) { return ok.reduce(function (a, d) { return a + f(d); }, 0); };
  if (!DA.q && DA.loc === "moi" && !DA.ds.some(DA_LOC[0].f)) DA.loc = (DA_LOC.filter(function (l) { return l.k !== "all" && DA.ds.some(function (d) { return l.f(d) && daCan(d); }); })[0] || { k: "all" }).k;
  openSheet(daHead() + daSeg("ao") +
    '<div class="da-loc" id="daLoc"></div><div class="da-q"' + (DA.ds.length > 8 || DA.q ? '' : ' hidden') + '><input id="daQ" type="search" placeholder="Tìm mã đơn, SĐT, tên" aria-label="Tìm đơn" value="' + esc(DA.q) + '"></div><div id="daList"></div>' + daChoVe() +
    '<div class="da-gl"><b>Link cho khách đặt áo</b><div class="abh-row2"><button type="button" class="btn" id="daGl">Gửi cho khách</button><button type="button" class="btn sec" id="daCl">Chép link</button></div><button type="button" class="da-lk" id="daGhim">Chọn mẫu đẹp lên đầu trang</button>' + (daCoBot() ? '<button type="button" class="da-lk" id="daNz">Nối Zalo xưởng để tự gửi đơn</button>' : '') + '</div>' +
    '<p class="da-so">Lãi tạm tính <b>' + daTien(tong(function (d) { return d.lai || 0; }) - DA.ds.reduce(function (a, d) { return a + daDen(d); }, 0)) + '</b>' + (tong(function (d) { return Math.max(0, daLech(d)); }) ? ' · Cần chuyển xưởng <b>' + daTien(tong(function (d) { return Math.max(0, daLech(d)); })) + '</b>' : '') + '</p>' + daFoot());
  daBind(); daVeDs(); daChoGan();
  el("daGl").onclick = function () { daGui(DA_MOI, "Đã chép tin kèm link, dán vào Zalo khách"); };
  el("daGhim").onclick = daGhim; if (el("daNz")) el("daNz").onclick = function () { daNoiZalo(true); };
  el("daCl").onclick = function () { daChep(DA_WEB, "Đã chép link, dán vào Zalo khách"); };
  el("daQ").oninput = function () { DA.q = this.value.trim(); daVeDs(); };
}
/* ---------- khách chưa bấm "Đã chuyển khoản": gập sẵn; thấy tiền về mà khách quên bấm thì anh đưa vào ---------- */
var DA_NHAN = "https://script.google.com/macros/s/AKfycbzl0yRDAPSaf-qzGMD9KDXcNf2w0bfx9MumWpz43QT8LHA-HALZHqjOHmESayNp3sKe/exec";
function daChoVe() {
  var L = DA.cho || []; if (!L.length) return "";
  return '<details class="da-cho"><summary>Khách chưa chuyển khoản: ' + L.length + ' đơn</summary>' + L.slice(0, 30).map(function (d) {
    var t = daTinCua(d).filter(function (x) { return abhNorm(x.ai) === "khach"; }).slice(-1)[0];
    return '<div class="da-choi"><b>' + esc(d.ma) + ' · ' + esc(d.ten) + '</b><small>' + esc(d.tg) + ' · ' + esc(d.mau) + ' · ' + esc(d.bo) + (d.vai === "Cotton" ? ' áo' : ' bộ') + ' · ' + daTien(d.tong) + '</small>' + (t ? '<small>Khách nhắn: ' + esc(t.nd.slice(0, 120)) + '</small>' : '') +
      '<div class="abh-row2"><a class="btn sec" href="https://zalo.me/' + esc(d.sdt) + '" target="_blank" rel="noopener">Nhắn Zalo</a><button type="button" class="btn sec" data-dcho="' + esc(d.ma) + '">Đã thấy tiền</button></div></div>';
  }).join("") + '</details>';
}
function daChoGan() {
  Array.prototype.forEach.call(document.querySelectorAll("#sheet [data-dcho]"), function (b) { b.onclick = function () {
    var d = (DA.cho || []).filter(function (x) { return x.ma === b.getAttribute("data-dcho"); })[0]; if (!d || !confirm("Đưa đơn " + d.ma + " vào danh sách?\nChỉ bấm khi anh đã thấy tiền cọc trong Vietcombank.")) return;
    b.disabled = true; b.textContent = "Đang đưa vào…";
    fetch(DA_NHAN, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "nhan", ma: d.ma, sdt: d.sdt, nd: "Tôi đã chuyển khoản cho đơn " + d.ma }) }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) throw new Error(j.error); toast("Đã đưa " + d.ma + " vào Đơn áo"); return daLoad().then(function () { if (!DA.mo) daVe(); });
    }).catch(function () { toast("Chưa đưa vào được, anh thử lại"); b.disabled = false; b.textContent = "Đã thấy tiền"; });
  }; });
}
function daVeDs() {
  el("daLoc").innerHTML = DA_LOC.map(function (l) { var L = DA.ds.filter(l.f), n = L.length, tn = l.k === "all" ? 0 : L.filter(function (d) { return daChuaDoc(d).length; }).length; return '<button type="button" aria-pressed="' + (!DA.q && DA.loc === l.k) + '" data-k="' + l.k + '" class="' + (!DA.q && DA.loc === l.k ? 'on' : '') + (l.k === "moi" && n ? ' do' : '') + '"><b>' + n + '</b>' + l.n + (tn ? '<i>' + tn + ' tin mới</i>' : '') + '</button>'; }).join("");
  Array.prototype.forEach.call(el("daLoc").querySelectorAll("button"), function (b) { b.onclick = function () { DA.loc = b.getAttribute("data-k"); DA.q = ""; el("daQ").value = ""; daVeDs(); }; });
  var ds = daLoc();
  el("daList").innerHTML = ds.length ? daGom(ds.slice(0, 80)) : '<div class="note info">' + (DA.q ? "Không tìm thấy đơn nào khớp." : (DA.ds.length ? "Không có đơn nào ở mục này." : "Chưa có đơn. Khi khách bấm Đã chuyển khoản trên trang áo, đơn hiện ở đây.")) + '</div>';
  Array.prototype.forEach.call(el("daList").querySelectorAll("[data-dmo]"), function (b) { b.onclick = function (e) { if (e.target.closest("a")) return; DA.tb = null; daMo(+b.getAttribute("data-dmo")); }; });
}

/* ---------- mẫu đẹp lên đầu trang: bấm ảnh theo thứ tự muốn hiện, lưu vào tab Mau ô A2 ---------- */
function daGhim() {
  DA.mo = null; openSheet(daHead("Chọn mẫu hiện đầu trang áo") + '<div class="note info">Đang tải mẫu…</div><button class="btn sec" type="button" id="daClose">Đóng</button>'); daBind();
  Promise.all([fetch("ao/mau_ds.json", { cache: "no-cache" }).then(function (r) { return r.json(); }), daRead("Mau", 5)]).then(function (a) {
    var ds = a[0], r = a[1].filter(function (x) { return abhNorm((x.cells || [])[1]) === "ghim"; })[0]; if (!r) throw new Error("Thiếu dòng ghim trong tab Mau");
    var cu = (String(r.cells[0] || "").match(/KH\d{4}/g) || []), G = cu.slice();
    openSheet(daHead("Chọn mẫu hiện đầu trang áo") + '<p class="da-hd">Bấm ảnh theo thứ tự muốn khách thấy. Bấm lại để bỏ. Mẫu không chọn vẫn hiện phía sau.</p><div class="da-gm" id="daGm">' + ds.map(function (m) { return '<button type="button" data-c="' + esc(m[0]) + '"><img src="ao/makan/' + esc(m[0]) + '.jpg" alt="" loading="lazy" decoding="async" width="200" height="200"><span>' + esc(m[1]) + '</span><i></i></button>'; }).join("") + '</div>' +
      '<div class="da-gl2"><button type="button" class="btn" id="daGLuu">Lưu</button><button type="button" class="btn sec" id="daGBo">Bỏ chọn hết</button></div><button type="button" class="da-lk" id="daGLui">← Về đơn áo</button>');
    var ve = function () { Array.prototype.forEach.call(el("daGm").children, function (b) { var i = G.indexOf(b.getAttribute("data-c")); b.classList.toggle("on", i >= 0); b.setAttribute("aria-pressed", i >= 0); b.lastChild.textContent = i >= 0 ? i + 1 : ""; }); el("daGLuu").textContent = G.length ? "Lưu " + G.length + " mẫu lên đầu" : "Lưu, dùng thứ tự có sẵn"; el("daGLuu").disabled = G.join() === cu.join(); };
    ve(); el("daGm").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var c = b.getAttribute("data-c"), i = G.indexOf(c); if (i >= 0) G.splice(i, 1); else if (G.length >= 40) { toast("Tối đa 40 mẫu"); return; } else G.push(c); ve(); };
    el("daGBo").onclick = function () { G = []; ve(); }; el("daGLui").onclick = function () { openDonAo(); };
    el("daGLuu").onclick = function () { var n = this; n.disabled = true; n.textContent = "Đang lưu…";
      abhApi("sheet.update", { file: DA.file, tab: "Mau", row: r.row, check: { col: 2, value: "ghim" }, changes: [{ col: 1, value: G.join(", ") }] }).then(function () { cu = G.slice(); ve(); toast("Đã lưu. Trang áo đổi trong khoảng 3 phút"); }).catch(function (e) { ve(); toast("Không lưu được: " + e.message); }); };
  }).catch(function (e) { openSheet(daHead() + '<div class="note err">Không tải được: ' + esc(e.message || e) + '</div><button class="btn sec" type="button" id="daClose">Đóng</button>'); daBind(); });
}

/* ---------- soạn tin ---------- */
/* Bảng size của shop, trùng SIZE_INFO trong ao/index.html: sửa thì sửa cả 2 nơi */
var DA_SIZE = { "Bé 3-5 tuổi": "12-18kg, 95-110cm", "Bé 6-8 tuổi": "18-25kg, 110-128cm", "Bé 9-11 tuổi": "25-35kg, 128-145cm", "Bé 12-14 tuổi": "35-45kg, 145-158cm", "S": "45-52kg, 150-158cm", "M": "52-60kg, 158-165cm", "L": "60-68kg, 165-172cm", "XL": "68-76kg, 170-176cm", "2XL": "76-84kg, 174-180cm", "3XL": "84-92kg, 176-185cm" };
function daSizeDon(d) {
  var co = []; (d.ds || d.nd).split("\n").forEach(function (x) { var m = x.match(/size\s+(Bé \d+-\d+ tuổi|3XL|2XL|XL|L|M|S)(?=\s*(,|x\d|$))/); if (m && co.indexOf(m[1]) < 0) co.push(m[1]); });
  if (/\(\d+-\d+kg\)/.test(d.ds)) return "\n(Số ký là cân nặng người mặc, xưởng lấy cỡ theo số ký.)";
  return co.length ? "\n\nMay theo bảng size của shop:\n" + Object.keys(DA_SIZE).filter(function (k) { return co.indexOf(k) >= 0; }).map(function (k) { return "- " + k + ": " + DA_SIZE[k]; }).join("\n") : "";
}
function daTinXuong(d) {   // không kèm tên, SĐT, địa chỉ khách
  var spec = d.nd.split("\n").filter(function (x) { return !/^(Người nhận|Địa chỉ|Ghi chú:|Mã đơn|Tổng )/.test(x.trim()); }).join("\n").replace(/\n{3,}/g, "\n\n").trim(), xong = false;
  /* danh sách trong nội dung gốc có thể cũ hơn cột Tên, số, size: luôn dùng cột đó */
  if (d.ds) { spec = spec.split("\n").filter(function (x) { return !/^- Dòng \d+:/.test(x); }).join("\n").replace(/^(Danh sách[^\n]*)$/m, function (x) { xong = true; return x + "\n" + daDsMay(d); }); if (spec && !xong) spec += "\n\n" + daDsMay(d); }
  return "ĐƠN MAY " + d.ma + "\n" + (spec || ("Mẫu: " + d.mau + "\nLoại vải: " + d.vai + "\n" + d.ds)) + "\nTổng: " + d.bo + daDv(d) + daSizeDon(d) + (daHan(d) ? "\nMay xong trước: " + daHan(d) : "") + "\n\nMAY XONG GỬI THẲNG CHO KHÁCH\n" + daGiaoTxt(d) + "\n\nXưởng báo giúp: nhận được không, ngày xong. Gửi hàng rồi thì báo shop mã vận đơn.";
}
function daDsMay(d) { return d.ds.split("\n").map(function (x) { var i = x.search(/(^|, )(số \d|size )/); return "- " + (i > 0 ? "in tên " + (/viết hoa chữ đầu/.test(d.nd) ? x.slice(0, i).replace(/(^|\s)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }) : x.slice(0, i).toUpperCase()) + x.slice(i) : x); }).join("\n"); }
function daGiaoTxt(d) {
  var con = Math.max(0, d.con);
  return "Người nhận: " + d.ten + " - " + d.sdt + "\nĐịa chỉ: " + d.dc + ((d.nd.match(/^Ghi chú:\s*(.+)$/m) || [])[1] ? "\nGhi chú của khách: " + d.nd.match(/^Ghi chú:\s*(.+)$/m)[1] : "") + "\nNgười gửi trên vận đơn ghi: VB, 0918 203 603 (không ghi tên xưởng, không bỏ phiếu giá vào gói)" +
    (con ? "\nThu của khách khi giao: " + daTien(con) + (d.von && daLech(d) === 0 ? " = tiền may " + daTien(d.von) + (d.ship ? " + ship " + daTien(d.ship) : "") + ". Tiền này là của xưởng." : "") : "\nKhông thu tiền khách, khách đã trả đủ");
}
/* nhớ trên máy này: đơn đã gửi cho xưởng nào (đổi xưởng thì phải gửi lại) */
function daNhoGui() { try { return JSON.parse(localStorage.getItem("da_gui") || "[]"); } catch (e) { return []; } }
function daCocNho(d) { try { var o = JSON.parse(localStorage.getItem("da_coc_cu") || "{}"); o[d.ma] = d.nhan || 0; localStorage.setItem("da_coc_cu", JSON.stringify(o)); } catch (e) {} }
function daCocCu(d) { try { var v = JSON.parse(localStorage.getItem("da_coc_cu") || "{}")[d.ma]; return v > 0 && v < d.nhan ? v : 0; } catch (e) { return 0; } }
function daDaGui(d) { return daNhoGui().indexOf(d.ma + "|" + d.xuong) >= 0; }
function daGhiGui(d) { try { var L = daNhoGui(), k = d.ma + "|" + d.xuong; if (L.indexOf(k) < 0) { L.unshift(k); localStorage.setItem("da_gui", JSON.stringify(L.slice(0, 300))); } } catch (e) {} }
/* chép sẵn rồi mở bảng Chia sẻ của điện thoại để chọn Zalo; máy không có thì chỉ chép */
function daGui(t, m) {
  daChep(t, m);
  if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ text: t }).catch(function () {});
}
/* chép ngay trong lúc bấm (không chờ), vì bảng Chia sẻ mở lên là trình duyệt chặn chép */
function daChep(t, m) {
  var a = document.createElement("textarea"), ok = false; a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  (el("sheet") || document.body).appendChild(a); a.focus({ preventScroll: true }); a.select(); a.setSelectionRange(0, t.length); try { ok = document.execCommand("copy"); } catch (e) {} a.remove();
  if (ok) { toast(m); return; }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(m); }, function () { toast("Không chép được, anh thử lại"); }); else toast("Không chép được, anh thử lại");
}

/* ---------- quy trình 3 bước ----------
   Bước suy ra từ cột Trạng thái, không cần thêm cột trong Sheet:
   Mới / Đã xác nhận, chưa thu tiền → 1 | đã thu tiền → 2 | Đang may, Đang giao → 3 | Hoàn tất → 4 (xong) | Hủy → 0
   Dấu * = bắt buộc xong mới mở bước sau. Vào bước 3 là khách hết tự sửa đơn trên web. */
var DA_B = [null,
  { n: "Thu cọc", sao: 1, v: "Chờ khách cọc" },
  { n: "Giao xưởng may", sao: 1, v: "Chờ giao xưởng" },
  { n: "Xưởng may và giao", sao: 0, v: "" }];
/* xưởng mặc định: đã chọn > Makan (mẫu KH) > xưởng duy nhất còn nhận */
function daXuTu(d) {
  if (d.xuong) return d.xuong; var xn = DA.xuong.filter(function (x) { return x.nhan; }), mk = xn.filter(function (x) { return abhNorm(x.ten) === "makan"; })[0];
  return mk && /KH\d{4}/.test(d.mau) ? mk.ten : (xn.length === 1 ? xn[0].ten : "");
}
/* tiền cọc = tổng - ship - tiền xưởng; chưa có giá xưởng thì 70% tiền áo. Trùng cách tính tinhCoc_ trong NhanDon.gs */
/* xưởng đã ghi chưa có giá vải này: lấy giá Makan, rồi tới xưởng đầu tiên có giá (giống tinhCoc_) */
function daGiaMac(d) { var L = DA.xuong.filter(function (x) { return x.nhan && daGiaXuong(d, x); }); return L.length ? daGiaXuong(d, L.filter(function (x) { return abhNorm(x.ten) === "makan"; })[0] || L[0]) : 0; }
function daTienCoc(d) { var ao = d.tong - d.ship, x = d.von || daGiaXuong(d, daXuong(daXuTu(d))) || daGiaMac(d), c = x ? ao - x : 0; return c > 0 ? c : Math.ceil(ao * DA.COC / 1000) * 1000; }
/* > 0: anh còn phải chuyển xưởng; < 0: xưởng phải chuyển lại anh; 0: mỗi bên đã thu đúng phần mình */
function daLech(d) { return d.von > 0 ? d.nhan - (d.tong - d.ship - d.von) - d.tra : 0; }
/* khách không nhận hàng: đền tiền may + ship 2 chiều, trừ cọc đã giữ */
function daBomHang(d) { return /\[Khách không nhận\]/i.test(d.ghi); }
function daDen(d) { return daBomHang(d) && d.von ? d.von + 2 * d.ship - d.nhan : 0; }
function daThuSau(d) { return /\[Thu sau\]/i.test(d.ghi); }
function daBuoc(d) {
  var t = abhNorm(d.tt);
  if (d.huy) return 0; if (t === "hoan tat") return 4; if (t === "dang giao") return 4; if (t === "dang may") return 3;   /* xưởng đã gửi hàng là xong việc của shop */
  if (daThuSau(d)) return 2;
  return d.nhan > 0 && (t === "da xac nhan" || d.nhan >= daTienCoc(d)) ? 2 : 1;   /* khách mới chuyển vài đồng thì vẫn ở bước 1 */
}
function daTenBuoc(d) {
  var b = daBuoc(d); if (b === 0) return "Đã hủy"; if (b === 4) return "Xong";
  return "Bước " + b + "/3: " + (b === 3 ? "Đang may, chờ giao" : DA_B[b].v);
}
function daNgay(d) { var m = d.tg.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return 0; var a = new Date(+m[3], m[2] - 1, +m[1]), n = new Date(); return Math.max(0, Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - a) / 864e5)); }
/* đơn để lâu: chưa thu tiền hoặc chưa giao xưởng quá 1 ngày, đang may quá 7 ngày kể từ ngày đặt */
function daTre(d) { var b = daBuoc(d), n = daNgay(d), h = daHanT(d.han); return ((b === 1 || b === 2) && n > 1) || (b === 3 && (h ? Date.now() > h + 864e5 : n > 7)); }
/* hạn may: xưởng chọn lúc bấm nhận đơn, bot ghi vào cột Hạn may dạng 01/01/2027; xưởng gửi tay thì anh tự ghi */
function daHanT(s) { var m = String(s || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? new Date(+m[3], m[2] - 1, +m[1]).getTime() : 0; }
function daHanV(t) { var x = new Date(t), p = function (n) { return ("0" + n).slice(-2); }; return p(x.getDate()) + "/" + p(x.getMonth() + 1) + "/" + x.getFullYear(); }
function daHanI(s) { var m = String(s || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2) : ""; }
/* xưởng hẹn lâu hơn 5 ngày kể từ lúc gửi đơn (khách được báo 2-5 ngày) */
function daHanTre(d, g) { var a = daHanT(d.han), b = g ? daHanT(g.gui) : 0; return !!(a && b) && a > b + 5.5 * 864e5; }
/* đơn giao trước khi có ô chọn ngày: tính từ lúc bot gửi, giống trang xưởng */
function daHan(d) { var g = daBot(d), t = d.han ? 0 : g ? daHanT(g.gui) : 0; return d.han || (t ? daHanV(t + 2 * 864e5) : ""); }
/* máy để tiếng Anh thì ô ngày hiện tháng trước ngày: ghi rõ kiểu Việt Nam ở dưới */
function daHanChu(s) { var t = daHanT(s); return t ? ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"][new Date(t).getDay()] + ", ngày " + daHanV(t) : "Chưa chọn, lấy ngày mặc định"; }
function daHanO(id, nhan, v) { return '<label for="' + id + '">' + nhan + '</label><input id="' + id + '" type="date" min="' + daHanI(daHanV(Date.now())) + '" value="' + daHanI(v) + '" oninput="var m=this.value.split(\'-\');this.nextElementSibling.textContent=daHanChu(m.length===3?m[2]+\'/\'+m[1]+\'/\'+m[0]:\'\')"><small class="da-hanv" role="status">' + daHanChu(v) + '</small>'; }
/* đọc ô ngày: trống thì lấy ngày mặc định; ngày đã qua thì báo và trả về "" */
function daHanDoc(id, mac) { var m = String(el(id).value).match(/^(\d{4})-(\d\d)-(\d\d)$/), h = m ? m[3] + "/" + m[2] + "/" + m[1] : mac, n = new Date(); if (daHanT(h) < new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) { toast("Ngày này đã qua, anh chọn ngày khác"); el(id).focus(); return ""; } return h; }

/* ---------- chi tiết 1 đơn ---------- */
function daMo(row, xem) {
  var d = DA.ds.filter(function (x) { return x.row === row; })[0]; if (!d) return; DA.mo = d;
  var b = daBuoc(d), giao = abhNorm(d.tt) === "dang giao", anh = /^https:\/\//.test(d.anh);
  var so = function (id, nhan, v, ph) { return '<div><label for="' + id + '">' + nhan + '</label><input id="' + id + '" type="text" inputmode="numeric" value="' + (v ? v : "") + '" placeholder="' + (ph || "0") + '"></div>'; };
  var nutAnh = anh ? '<a class="btn sec" style="display:block;text-align:center;text-decoration:none" href="' + esc(d.anh) + '" target="_blank" rel="noopener">' + (daCt(d) ? "Xem ảnh áo và file hình để in" : "Xem ảnh mẫu áo") + '</a>' : '';
  var bang = function (ds) { return '<dl class="abh-dl">' + ds.filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd class="da-pre">' + esc(x[1]) + '</dd>'; }).join("") + '</dl>'; };
  var nut = function (id, t) { return '<button class="btn" type="button" id="' + id + '">' + t + '</button>'; };
  var cocV = Math.max(0, daTienCoc(d) - d.nhan), no = Math.max(0, daLech(d)), du = Math.max(0, -daLech(d)), con = Math.max(0, d.con);
  var tens = DA.xuong.map(function (x) { return x.ten; }); if (d.xuong && tens.indexOf(d.xuong) < 0) tens.push(d.xuong);

  /* tự chọn xưởng: mẫu KH là của Makan; nếu chỉ còn 1 xưởng đang nhận thì chọn xưởng đó */
  var xuTu = daXuTu(d);
  var tin = daTinCua(d), moi = daChuaDoc(d), dungL = (DA.gui || []).filter(function (x) { return x.ma === d.ma && x.tt === "Lỗi báo dừng"; });
  /* đơn đang ở xưởng nhưng xưởng chưa nhận: vẫn tính là đang ở mục 2 */
  var tuGui = b === 3 && !giao && daNoi(d.xuong), bg = daBot(d); if (tuGui && bg && bg.tt === "Bỏ qua") tuGui = false;
  var choNhan = b === 3 && !giao && !(tuGui ? bg && bg.tt === "Đã nhận" : daDaGui(d)), bh = choNhan ? 2 : b;
  /* tóm tắt bước đã xong */
  var xongTxt = { 1: d.nhan > 0 ? "Đã nhận " + daTien(d.nhan) : (daThuSau(d) ? "Khách quen, thu sau" : "Chưa ghi tiền"), 2: (d.xuong || "Chưa ghi xưởng") + (d.von ? ", tiền may " + daTien(d.von) : ""), 3: (d.vd ? "Vận đơn " + d.vd : "Đã giao") };
  var than = {
    1: function () { return (moi.some(function (t) { return DA_CK.test(t.nd); }) ? '<div class="note">Khách báo đã chuyển khoản lúc ' + esc(moi.filter(function (t) { return DA_CK.test(t.nd); }).slice(-1)[0].tg) + '.</div>' : '') + (daTuGiao(d) ? '<div class="note info">Khách từ link của <b>' + esc(d.xuong) + '</b>. Anh nhận cọc xong là đơn giao ' + esc(d.xuong) + ' may luôn.</div>' : '') + '<p class="da-hd">Mở Vietcombank (SHOP PALTAL), thấy <b>' + daTien(cocV) + '</b> với nội dung <b>' + esc(d.ma) + '</b> thì bấm:</p>' +
      nut("daCoc", "Đã nhận cọc " + daTien(cocV)) + '<details class="da-sua"><summary>Khách chuyển số khác</summary><div class="abh-two">' + so("daNhan", "Số tiền đã nhận", d.nhan) + '</div><div class="da-lai" id="daLai" role="status"></div>' +
      '<button class="btn sec" type="button" id="daN2">Lưu số này</button></details>' +
      '<div class="da-nhac"><b>Chưa thấy tiền?</b>' + (daLanNhac(d) ? '<small>Lần nhắc gần nhất: ' + esc(daLanNhac(d)) + '</small>' : '') + '<div class="abh-row2"><button type="button" class="btn sec" id="daNhac">Nhắc đặt cọc</button><button type="button" class="btn sec" id="daChua">Báo chưa nhận được tiền</button></div></div>'; },
    2: function () { var g0 = d.von || daGiaXuong(d, daXuong(xuTu)); return '<p class="da-hd da-to" id="daTom">' + daTomX(d, xuTu, g0) + '</p>' + nut("daN3", xuTu ? "Giao cho " + esc(xuTu) : "Chọn xưởng ở dưới") +
      '<details class="da-sua"' + (xuTu && g0 && DA.doi !== d.ma ? '' : ' open') + '><summary>Đổi xưởng hoặc tiền may</summary>' + '<div class="da-xs" id="daX" role="group" aria-label="Chọn xưởng">' + (tens.length ? tens.map(function (t) { var x = daXuong(t), g = daGiaXuong(d, x); return '<button type="button" data-x="' + esc(t) + '" aria-pressed="' + (t === xuTu) + '"' + (t === xuTu ? ' class="on"' : '') + '><i></i><span><b>' + esc(t) + '</b><small>' + (x && !x.nhan ? "Đang tạm ngưng nhận" : (g ? daTien(g) + " cho " + esc(d.bo) + " bộ" + (x.coIn ? "" : ", chưa gồm phí in") : "Chưa có giá cho vải này")) + (daCoBot() ? (daNoi(t) ? " · Bot tự gửi Zalo" : " · Chưa nối bot, gửi tay") : "") + '</small></span></button>'; }).join("") : '') + '</div>' +
      '<div class="abh-two">' + so("daVon", "Tiền trả xưởng", g0) + '</div><a class="da-lk" href="' + DA_URL + '#gid=101" target="_blank" rel="noopener">+ Thêm xưởng khác</a></details>' +
      '<details class="da-sua"><summary>Xem mẫu, tên, size</summary>' + bang([["Mẫu áo", d.mau], ["Vải", d.vai], ["Tên, số, size", d.ds]]) + '</details>'; },
    3: function () {
      var tx = esc(d.xuong || "Xưởng"), thuHo = !con ? '<div class="note info">Khách đã trả đủ, xưởng không thu gì khi giao.</div>' : '<div class="note info">Khi giao, ' + tx + ' thu của khách <b>' + daTien(con) + '</b>' + (d.von && no <= 0 && du <= 0 ? ' = tiền may ' + daTien(d.von) + (d.ship ? ' + ship ' + daTien(d.ship) : '') + '. Tiền này là của xưởng.' : '.') + '</div>';
      var lech = no > 0 ? '<div class="note">Khách trả trước nhiều hơn cọc. Anh chuyển ' + tx + ' <b>' + daTien(no) + '</b>.</div><button type="button" class="btn sec" id="daTraDu">Đã chuyển xưởng ' + daTien(no) + '</button>' : (du > 0 ? '<div class="note">Khách cọc thiếu. ' + tx + ' thu hộ và chuyển lại anh <b>' + daTien(du) + '</b>.</div>' : '');
      return (choNhan ? '<div class="da-bot cho">' + tx + ' chưa ' + (tuGui ? 'bấm nhận đơn' : 'được gửi đơn') + '<small>Xem ở mục 2.</small></div>' : '') + '<p class="da-hd">Chờ ' + tx + ' may' + (daHanTre(d, bg) ? ' (lâu hơn 2-5 ngày đã báo khách)' : '') + (daHan(d) ? ' xong trước <b>' + daHan(d) + '</b>' : '') + ' và giao thẳng cho khách hàng.' + (con ? ' ' + tx + ' tự thu <b>' + daTien(con) + '</b>, anh không phải thu.' : '') + '</p>' + lech +
        '<label for="daVd">Mã vận đơn (nếu có)</label><input id="daVd" type="text" autocomplete="off" value="' + esc(d.vd) + '">' + nut("daN4", tx + " đã gửi hàng cho khách"); }
  };
  /* mục 2 sau khi đã giao xưởng: gửi đơn, chờ xưởng bấm nhận, gửi lại, đổi xưởng */
  var guiX = function () {
    var tx = esc(d.xuong || "Xưởng"), doi = '<button type="button" class="da-lk" id="daDoi">Đổi xưởng khác</button>', chep = '<button type="button" class="da-lk" id="daMay">Chép đơn để tự gửi</button>';
    var phu = anh ? '<a class="da-lk" href="' + esc(d.anh) + '" target="_blank" rel="noopener">Xem ảnh mẫu áo</a>' : '';
    var doiHan = '<details class="da-sua"><summary>May xong trước ' + (daHan(d) || 'chưa đặt') + ' · Ghi ngày xưởng hẹn</summary>' + daHanO("daHan2", "Ngày xưởng hẹn", daHan(d)) + '<button type="button" class="btn sec" id="daHanL">Lưu ngày</button></details>';
    if (tuGui && (!bg || bg.tt === "Gửi lại")) { if (DA.dangCho !== d.ma && DA.choHet !== d.ma) daCho(d.ma, 0); return daBotKhung(d) + (DA.choHet === d.ma ? nut("daGl2", "Thử gửi lại") + chep : '') + doi; }
    if (tuGui && (bg.tt === "Không nhận" || bg.tt === "Lỗi")) return daBotKhung(d) + nut("daDoi", "🔄 Đổi xưởng khác") + '<button type="button" class="btn sec" id="daGl2">Gửi lại cho ' + tx + '</button>' + (bg.tt === "Lỗi" ? chep : '');
    if (tuGui) return daBotKhung(d) + phu + '<button type="button" class="da-lk" id="daGl2">Gửi lại đơn cho ' + tx + '</button>' + doi;
    if (!daDaGui(d)) return '<p class="da-hd"><b>' + tx + ' may xong sẽ giao thẳng cho khách hàng.</b> ' + (daCoBot() ? tx + ' chưa nối Zalo với bot, đơn này chưa tự gửi. ' : '') + 'Anh gửi đơn này cho ' + tx + ' qua Zalo, tin đã viết sẵn đủ mẫu, size, địa chỉ khách.</p>' + (daCoBot() ? nut("daNc", "Nối Zalo cho " + tx + ", bot gửi luôn") + '<button type="button" class="btn sec" id="daMay">Chép đơn, tự gửi tay</button>' : nut("daMay", "Gửi đơn cho " + tx)) + phu + '<button type="button" class="da-lk" id="daRoi">Tôi đã gửi rồi</button>' + doi;
    return (daHanT(d.han) ? '<div class="da-bot ok">✓ ' + tx + ' đã xác nhận<small>Hẹn may xong trước ' + daHan(d) + '</small></div>' : '<div class="da-bot cho">✓ Đã gửi, chờ ' + tx + ' xác nhận<small>' + (daCoBot() ? tx + ' chưa nối Zalo với bot nên bot không báo được. ' : '') + 'Xưởng trả lời rồi, anh ghi ngày hẹn ở dưới.</small></div>') + (daCoBot() ? nut("daNc", "Nối Zalo cho " + tx + ", bot gửi luôn") : '') + doiHan + phu + '<button type="button" class="da-lk" id="daMay">Chép đơn, tự gửi tay cho ' + tx + '</button>' + doi;
  };
  /* mỗi lúc chỉ hiện 1 phần: 3 bước, tin nhắn, chi tiết */
  var nhan1 = moi.filter(function (t) { return !DA_CK.test(t.nd); }).length, mac = nhan1 ? "tin" : b === 0 ? "tt" : Math.min(bh, 3);
  if (DA.tb && (DA.tb.ma !== d.ma || DA.tb.b !== b)) DA.tb = null;
  var tab = DA.tb ? DA.tb.k : mac;
  var stB = function (i) { return b === 4 || i < bh ? "xong" : (i === bh ? "nay" : "khoa"); };
  var tabs = (b === 0 ? '' : '<div class="da-tab b3">' + [1, 2, 3].map(function (i) { var st = stB(i); return '<button type="button" data-tb="' + i + '" class="' + st + (tab === i ? ' on' : '') + '" aria-pressed="' + (tab === i) + '"><i>' + (st === "xong" ? "✓" : i) + '</i>' + ["Thu cọc", "Giao đơn cho xưởng", "Xưởng may giao cho khách"][i - 1] + '</button>'; }).join("") + '</div>') +
    '<div class="da-tab b2"><button type="button" data-tb="tin" class="' + (tab === "tin" ? 'on' : '') + (nhan1 ? ' do' : '') + '" aria-pressed="' + (tab === "tin") + '"><span aria-hidden="true">💬</span>Tin nhắn' + (nhan1 ? ' (' + nhan1 + ' mới)' : tin.length ? ' (' + tin.length + ')' : '') + '</button><button type="button" data-tb="tt" class="' + (tab === "tt" ? 'on' : '') + '" aria-pressed="' + (tab === "tt") + '"><span aria-hidden="true">📋</span>Chi tiết đơn</button></div>';
  var huyTxt = b === 0 ? '<div class="note err">Đơn đã hủy.' + (daBomHang(d) ? ' Khách không nhận hàng. Anh đền xưởng khoảng <b>' + daTien(d.von + 2 * d.ship) + '</b> (tiền may + ship 2 chiều), trừ cọc đã giữ thì lỗ <b>' + daTien(daDen(d)) + '</b>.' : '') + '</div>' : '';
  var xong3 = function () {
    return '<div class="note info">' + (giao ? esc(d.xuong || "Xưởng") + ' đã gửi hàng' + (d.vd ? ', mã vận đơn <b>' + esc(d.vd) + '</b>' : '') + '. ' : '') + 'Đơn hoàn tất, anh không cần theo dõi nữa.' + (giao && con ? ' Xưởng tự thu của khách ' + daTien(con) + '.' : '') + (d.lai !== null ? ' Lãi tạm tính ' + daTien(d.lai) + '.' : '') + '</div>' +
      (giao ? (no > 0 ? '<div class="note">Anh còn chuyển ' + esc(d.xuong) + ' <b>' + daTien(no) + '</b>.</div><button type="button" class="btn sec" id="daTraDu">Đã chuyển xưởng ' + daTien(no) + '</button>' : '') + '<button type="button" class="da-lk" id="daN5">Khách báo đã nhận áo (không bắt buộc)</button><button type="button" class="da-lk" id="daBom">Khách không nhận hàng</button>' : ''); };
  var phan = tab === "tin" ? daKhungTin(tin, moi, d) + '<div class="abh-row2"><a class="btn sec" href="tel:' + esc(d.sdt) + '">Gọi khách</a><a class="btn sec" href="https://zalo.me/' + esc(d.sdt) + '" target="_blank" rel="noopener">Zalo khách</a></div>' :
    tab === "tt" ? huyTxt + bang([["Địa chỉ", d.dc], ["Mẫu áo", d.mau], ["Vải", d.vai], [daCt(d) ? "Số áo" : "Số bộ", d.bo], ["Tên, số, size", d.ds], ["Đặt lúc", d.tg], ["Xưởng", d.xuong], ["Mã vận đơn", d.vd]]) + nutAnh + '<details class="da-sua"><summary>Sửa tay</summary>' +
    '<div class="abh-two">' + so("sTong", "Tổng tiền (gồm ship)", d.tong) + so("sNhan", "Khách đã trả anh", d.nhan) + so("sShip", "Trong đó phí ship", d.ship) + so("sVon", "Giá vốn xưởng", d.von) + so("sTra", "Anh đã chuyển xưởng", d.tra) + '</div>' +
    '<label for="sDs">Tên, số, size (mỗi người 1 dòng)</label><textarea id="sDs">' + esc(d.ds) + '</textarea><label for="sDc">Địa chỉ</label><input id="sDc" type="text" value="' + esc(d.dc) + '"><label for="sXuong">Xưởng</label><select id="sXuong"><option value="">Chưa chọn</option>' + tens.map(function (t) { return '<option' + (t === d.xuong ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join("") + '</select>' +
    '<label for="sVd">Mã vận đơn</label><input id="sVd" type="text" autocomplete="off" value="' + esc(d.vd) + '"><label for="sGhi">Ghi chú</label><input id="sGhi" type="text" value="' + esc(d.ghi) + '">' +
    '<label for="sTt">Trạng thái</label><select id="sTt">' + DA_ST.map(function (s) { return '<option' + (s === d.tt ? ' selected' : '') + '>' + s + '</option>'; }).join("") + '</select>' +
    '<button class="btn sec" type="button" id="sLuu">Lưu phần sửa tay</button></details>' :
    '<div class="da-kh ' + stB(tab) + '">' + (b === 3 && tab === 2 && !giao ? guiX() : b === 3 && tab === 3 ? than[3]() : stB(tab) === "nay" ? than[tab]() : stB(tab) === "khoa" ? '<p class="da-hd">Xong bước ' + (tab - 1) + ' thì mở phần này.</p>' : tab === 3 ? xong3() : '<p class="da-to">✓ ' + esc(xongTxt[tab]) + '</p>' + (tab === 1 && b === 2 && d.nhan > 0 ? '<button type="button" class="da-hoan" id="daHoan">Bấm nhầm? Bỏ nhận cọc</button>' : '')) + '</div>';
  openSheet('<div class="sh-h"><span class="ic">' + svg("sale") + '</span><div><b>' + esc(d.ma) + ' · ' + esc(d.ten) + '</b><div class="sub">' + esc(d.sdt) + ' · ' + daTien(d.tong) + (daTre(d) ? ' · <span class="da-no">đặt ' + daNgay(d) + ' ngày trước</span>' : '') + '</div></div></div>' +
    (dungL.length ? '<div class="da-bot do" role="alert">✕ Bot chưa báo được ' + esc(dungL[0].xuong) + ' dừng may<small>Anh gọi xưởng báo dừng đơn này.</small></div><button type="button" class="btn sec" id="daDung">Tôi đã báo ' + esc(dungL[0].xuong) + ' dừng</button>' : '') + tabs + phan + (b >= 1 && b <= 3 && !giao ? '<button type="button" class="da-huyb" id="daHuyD">✕ Hủy đơn này</button>' : '') + (daCoBot() ? '<button type="button" class="da-lk da-xoa" id="daXoaD">🗑 Xóa đơn khỏi danh sách</button>' : '') + '<button class="btn sec" type="button" id="daLui">Về danh sách đơn</button>');
  Array.prototype.forEach.call(document.querySelectorAll("[data-tb]"), function (x) { x.onclick = function () { var k = x.getAttribute("data-tb"); DA.tb = { ma: d.ma, b: b, k: /^\d$/.test(k) ? +k : k }; daMo(d.row); }; });

  var v = function (id) { return abhNum(el(id).value); }, on = function (id, f) { if (el(id)) el(id).onclick = f; };
  /* lưu các cột đổi, rồi mở lại đúng đơn này ở bước kế tiếp */
  var luu = function (o, nutId, loi, tiep) {
    var ch = Object.keys(o).filter(function (k) { return o[k] !== d[k]; }).map(function (k) { return { col: DA_C[k], value: o[k] }; });
    if (!ch.length) { toast("Chưa có thay đổi nào"); return; }
    var n = el(nutId), cu = n.textContent; n.disabled = true; n.textContent = "Đang lưu…";
    abhApi("sheet.update", { file: DA.file, tab: DA.TAB, row: d.row, check: { col: 1, value: d.ma }, changes: ch }).then(function () {
      DA.lan = (DA.lan || 0) + 1; var m = DA.ds.filter(function (x) { return x.row === d.row; })[0]; if (m && m !== d) { if (DA.mo === d) DA.mo = m; d = m; }
      Object.keys(o).forEach(function (k) { d[k] = o[k]; }); d.con = d.tong - d.nhan; d.lai = d.von > 0 ? d.tong - d.ship - d.von : null; d.huy = abhNorm(d.tt) === "huy"; daDem();
      toast(d.ma + ": " + loi); if (tiep) return tiep(); if (DA.mo === d) { DA.tb = null; daMo(d.row); }
    }).catch(function (e) { n.disabled = false; n.textContent = cu; toast("Không lưu được: " + e.message); });
  };
  /* giao xưởng xong: tải lại để lấy đúng bản khách sửa sau cùng, rồi cho bot gửi */
  var giaoXong = function (xu) { DA.doi = null;
    return daLoad().then(function () { var m = DA.ds.filter(function (x) { return x.ma === d.ma; })[0]; if (!m) return; DA.mo = m; DA.tb = null; daMo(m.row); if (daNoi(xu)) { toast("Đã giao " + xu + ", bot đang gửi đơn"); daCho(m.ma, 0); } else toast("Đã giao " + xu + ". Giờ bấm Gửi đơn cho " + xu); });
  };
  /* khách đến từ link của xưởng: nhận cọc xong là giao xưởng đó luôn, không phải chọn xưởng */
  var tg = daTuGiao(d), tgT = tg ? "\n\nKhách đến từ link của " + tg.x + ": bấm OK là đơn giao " + tg.x + " may luôn" + (daNoi(tg.x) ? ", bot tự gửi qua Zalo." : ". " + tg.x + " chưa nối Zalo nên anh bấm gửi đơn ở màn tiếp theo.") : "";
  var cocXong = function (n, id, loi) { luu(tg ? { nhan: n, tt: "Đang may", xuong: tg.x, von: tg.von, han: "" } : { nhan: n, tt: "Đã xác nhận" }, id, tg ? loi + ", đã giao " + tg.x : loi, tg ? function () { return giaoXong(tg.x); } : null); };
  if (el("daNhan")) {
    var tc = daTienCoc(d), tinh = function () { var n = v("daNhan"); el("daLai").innerHTML = !n ? "Chưa nhập số tiền." : (n < tc ? '<span class="da-no">Thiếu ' + daTien(tc - n) + ' so với tiền cọc.</span>' : (n > tc ? 'Khách trả nhiều hơn cọc, anh sẽ chuyển xưởng <b>' + daTien(n - tc) + '</b>.' : '<b class="da-du">Đúng tiền cọc</b>')); };
    el("daNhan").oninput = tinh; tinh();
    on("daCoc", function () { if (confirm("Vietcombank đã nhận " + daTien(cocV) + " cho đơn " + d.ma + "?" + tgT)) { daCkXong(d); daCocNho(d); cocXong(d.nhan + cocV, "daCoc", "đã nhận cọc " + daTien(cocV)); } });
    on("daN2", function () { var n = v("daNhan"); if (!n) { toast("Nhập số tiền khách đã chuyển"); el("daNhan").focus(); return; }
      if (n < tc && !confirm("Khách cọc thiếu " + daTien(tc - n) + ". Vẫn cho may?")) return; if (n > d.tong && !confirm("Số tiền " + daTien(n) + " lớn hơn giá trị đơn. Vẫn lưu?")) return; if (tg && !confirm("Ghi nhận " + daTien(n) + " cho đơn " + d.ma + "?" + tgT)) return; daCkXong(d); cocXong(n, "daN2", "đã ghi " + daTien(n)); });
  }
  if (el("daX")) {
    var xu = xuTu;
    Array.prototype.forEach.call(el("daX").querySelectorAll("button"), function (bt) { bt.onclick = function () {
      Array.prototype.forEach.call(el("daX").querySelectorAll("button"), function (x) { x.classList.toggle("on", x === bt); x.setAttribute("aria-pressed", x === bt); });
      xu = bt.getAttribute("data-x"); var g = daGiaXuong(d, daXuong(xu)); el("daVon").value = g || ""; el("daTom").innerHTML = daTomX(d, xu, g); el("daN3").textContent = "Giao cho " + xu;
      if (/KH\d{4}/.test(d.mau) && abhNorm(xu) !== "makan") toast("Mẫu mã KH là của Makan, anh hỏi Makan trước khi đưa xưởng khác");
    }; });
    on("daN3", function () { if (!xu) { toast("Chưa chọn xưởng"); el("daX").scrollIntoView({ block: "center" }); return; }
      var vo = v("daVon"); if (!vo) { toast("Nhập tiền trả xưởng"); el("daVon").focus(); return; }
      if (moi.length && !confirm("Khách có " + moi.length + " tin chưa trả lời:\n" + moi.slice(-1)[0].nd + "\n\nVẫn giao xưởng?")) return;
      if (!confirm("Đơn " + d.ma + " của " + d.ten + "\n" + d.bo + daDv(d) + ", giao xưởng " + xu + ", " + daTien(vo) + ".\n" + (daNoi(xu) ? "Đơn tự gửi vào Zalo " + xu + ".\n" : "") + "Giao xong khách không tự sửa đơn được nữa.\nĐúng chưa?")) return;
      /* khóa đơn trước, rồi tải lại để lấy đúng bản khách sửa sau cùng */
      luu({ xuong: xu, von: vo, tt: "Đang may", han: "" }, "daN3", "đã giao " + xu, function () { return giaoXong(xu); }); });
  }
  on("daHanL", function () { var cu = daHan(d), h = daHanDoc("daHan2", cu); if (!h) return; if (h === cu) { toast("Ngày không đổi"); return; }
    luu({ han: h }, "daHanL", "hẹn may xong " + h, function () { daMo(d.row); }); });
  on("daMay", function () { daGui(daTinXuong(d), "Đã chép đơn. Mở Zalo xưởng rồi dán"); daGhiGui(d); daMo(d.row); });
  on("tnLink", function () { daGui("Chào " + d.ten + ", đây là link theo dõi đơn áo " + d.ma + " của bạn:\nhttps://bieuvio.github.io/ai-control/ao/?don=" + encodeURIComponent(d.ma) + "\nBạn nhập số điện thoại đã đặt hàng để xem tiến độ và nhắn tin với shop.", "Đã chép link. Mở Zalo khách rồi dán"); });
  /* nhắc cọc / báo chưa thấy tiền: chép sẵn tin để dán Zalo, đồng thời hiện trong mục Tra cứu đơn hàng của khách */
  var nhac = function (id, k) { on(id, function () {
    var t = daTinNhac(d, k, cocV); daGui(t + "\n\nXem đơn: https://bieuvio.github.io/ai-control/ao/?don=" + encodeURIComponent(d.ma), "Đã chép tin. Mở Zalo khách rồi dán");
    var n = el(id); n.disabled = true; daGhiTin(d, t).then(daLoad).then(function () { if (DA.mo && DA.mo.ma === d.ma) daMo(d.row); }).catch(function (e) { n.disabled = false; toast("Tin đã chép nhưng chưa ghi lên web: " + e.message); }); }); };
  nhac("daNhac", "nhac"); nhac("daChua", "chua");
  /* xóa hẳn: ghi trạng thái Xóa, bot dọn đơn + tin nhắn + lịch sử gửi xưởng và cất 1 bản ở tab DaXoa */
  on("daXoaD", function () {
    var hh = typeof CTV === "object" && CTV.hh ? CTV.hh.filter(function (g) { return g.don === d.ma && !/^(tra|huy)$/.test(ctvTt(g)); })[0] : null, ma = d.ma, xu = d.xuong, bot = daNoi(xu);
    if (!confirm("XÓA đơn " + ma + " của " + d.ten + "?\n\nĐơn và tin nhắn biến mất khỏi danh sách, khách tra cứu không thấy nữa." + (d.nhan > 0 ? "\n\nCHÚ Ý: đơn đã ghi nhận " + daTien(d.nhan) + ". Đơn thật thì nên giữ lại." : "") + (b === 4 ? "\nTiền lời đơn này cũng bị trừ khỏi lãi tạm tính." : "") + (b === 3 && xu ? "\n\nĐơn đã giao " + xu + (bot ? ", bot tự nhắn xưởng dừng may." : ", anh nhớ báo xưởng dừng may.") : "") + (hh && hh.tien ? "\n\nHoa hồng " + daTien(hh.tien) + " của CTV " + hh.ma + " cho đơn này sẽ bị hủy." : ""))) return;
    luu({ tt: b === 3 && d.tt === "Đang may" ? "Xóa, dừng may" : "Xóa" }, "daXoaD", "đang xóa", function () {
      DA.ds = DA.ds.filter(function (x) { return x.ma !== ma; }); DA.mo = null; DA.tb = null; daDem(); daVe();
      daPing(1).then(daLoad).then(function () { var con = DA.ds.some(function (x) { return x.ma === ma; }); toast(con ? "Chưa xóa được " + ma + ": gọi " + xu + " báo dừng may trước" : "Đã xóa đơn " + ma); if (!DA.mo && el("sheet").classList.contains("open") && el("daList")) daVe(); }).catch(function () { toast("Đơn " + ma + " sẽ xóa xong trong ít phút"); }); });
  });
  on("daHuyD", function () { if (!confirm("Hủy đơn " + d.ma + " của " + d.ten + "?" + (d.nhan > 0 ? "\n\nCHÚ Ý: đơn đã ghi nhận " + daTien(d.nhan) + "." : "\nĐơn chưa ghi nhận tiền nào.") + (d.xuong && b === 3 ? "\n\nĐơn đã giao " + d.xuong + (daNoi(d.xuong) ? ", bot tự nhắn xưởng dừng may." : ", anh nhớ báo xưởng dừng may.") : "") + "\nKhách sẽ thấy đơn đã hủy khi tra cứu.")) return;
    luu({ tt: "Hủy" }, "daHuyD", "đã hủy", function () { daPing(1); return daGhiTin(d, "Chào " + d.ten + ", shop đã hủy đơn " + d.ma + ". Bạn muốn đặt lại thì gửi đơn mới trên trang." + DA_LH).catch(function () {}).then(function () { return daDaDoc(daChuaDoc(d)); }).catch(function () {}).then(daLoad).then(function () { DA.mo = null; openDonAo(); }); }); });
  /* bấm nhầm "Đã nhận cọc": trả về số tiền trước lúc bấm (máy này nhớ), không nhớ thì về 0 */
  on("daHoan", function () { var cu = daCocCu(d); if (!confirm("Bỏ nhận cọc đơn " + d.ma + "?\nTiền đã nhận: " + daTien(d.nhan) + " → " + daTien(cu) + ".\nĐơn quay lại bước Thu cọc.")) return; luu({ nhan: cu, tt: "Mới" }, "daHoan", "đã bỏ nhận cọc"); });
  on("daGl2", function () { var g = daBot(d); if (!g || g.tt === "Gửi lại") { daCho(d.ma, 0); daMo(d.row); return; } if (g.tt !== "Lỗi" && !confirm("Gửi lại đơn " + d.ma + " cho " + d.xuong + "?")) return; var n = el("daGl2"); n.disabled = true; n.textContent = "Đang gửi…";
    abhApi("sheet.update", { file: DA.file, tab: "BotGui", row: g.row, check: { col: 1, value: d.ma }, changes: [{ col: 3, value: "Gửi lại" }] }).then(function () { g.tt = "Gửi lại"; daMo(d.row); daCho(d.ma, 0); }).catch(function (e) { n.disabled = false; toast("Không gửi được: " + e.message); }); });
  on("daDung", function () { var n = el("daDung"); n.disabled = true; dungL.reduce(function (p, g) { return p.then(function () { return abhApi("sheet.update", { file: DA.file, tab: "BotGui", row: g.row, check: { col: 1, value: d.ma }, changes: [{ col: 3, value: "Đã báo dừng" }] }).then(function () { g.tt = "Đã báo dừng"; }); }); }, Promise.resolve()).then(function () { daDem(); daMo(d.row); }).catch(function (e) { n.disabled = false; toast("Không lưu được: " + e.message); }); });
  on("daRoi", function () { daGhiGui(d); daMo(d.row); });
  on("daNc", function () { daNoiCho(d); });
  on("daDoi", function () { if (confirm("Đổi xưởng cho đơn " + d.ma + "?\nĐơn rút khỏi " + d.xuong + ", anh chọn xưởng mới ở màn tiếp theo." + (daNoi(d.xuong) ? "\n\nBot tự nhắn " + d.xuong + " dừng may." : daDaGui(d) ? "\n\n" + d.xuong + " đã nhận đơn qua Zalo, anh nhớ báo họ dừng may." : "") + (d.tra > 0 ? "\n\nAnh đã chuyển " + d.xuong + " " + daTien(d.tra) + ", nhớ đòi lại." : ""))) { DA.doi = d.ma; luu({ xuong: "", von: 0, tt: "Đã xác nhận", han: "" }, "daDoi", "chọn xưởng mới", function () { daPing(1); DA.tb = { ma: d.ma, b: daBuoc(d), k: 2 }; daMo(d.row); }); } });
  if (document.querySelector(".da-ml")) document.querySelector(".da-ml").onclick = function (e) { var b = e.target.closest("[data-ml]"); if (!b) return; var t = el("tnNd"); t.value = daMauTL(d)[+b.getAttribute("data-ml")].t; Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle("on", x === b); }); t.focus(); };
  on("tnGui", function () { var t = el("tnNd").value.trim(); if (!t) { toast("Nhập nội dung trả lời"); return; } var n = el("tnGui"); n.disabled = true; n.textContent = "Đang gửi…";
    daGhiTin(d, t).then(function () { return daDaDoc(moi); }).then(function () { toast("Đã trả lời, khách xem trong Tra cứu đơn hàng"); return daLoad(); }).then(function () { if (DA.mo && DA.mo.ma === d.ma) daMo(d.row); })
      .catch(function (e) { n.disabled = false; n.textContent = "Gửi trả lời"; toast("Không gửi được: " + e.message); }); });
  on("tnXong", function () { var n = el("tnXong"); n.disabled = true; daDaDoc(moi).then(function () { toast("Đã đánh dấu xử lý"); daDem(); daMo(d.row); }).catch(function (e) { n.disabled = false; toast("Không lưu được: " + e.message); }); });
  on("daTraDu", function () { if (confirm("Anh đã chuyển " + daTien(no) + " cho " + d.xuong + "?")) luu({ tra: d.tra + no }, "daTraDu", "đã ghi chuyển xưởng"); });
  on("daN4", function () { var vd = el("daVd").value.trim(); if (!confirm((d.xuong || "Xưởng") + " đã gửi hàng cho khách rồi?" + (vd ? "" : " (chưa có mã vận đơn)"))) return; luu({ vd: vd, tt: "Đang giao" }, "daN4", "đã gửi hàng, chuyển sang Đã giao", function () { return daLoad().then(function () { DA.mo = null; DA.q = ""; DA.loc = "xong"; daVe(); toast(d.ma + " đã gửi hàng, chuyển sang Đã giao"); }); }); });
  on("daN5", function () { if (no > 0 && !confirm("Anh còn phải chuyển " + d.xuong + " " + daTien(no) + ". Vẫn hoàn tất?")) return; if (du > 0 && !confirm(d.xuong + " còn phải chuyển lại anh " + daTien(du) + ". Vẫn hoàn tất?")) return; luu({ tt: "Hoàn tất" }, "daN5", "hoàn tất"); });
  on("daBom", function () { var den = d.von + 2 * d.ship; if (confirm("Khách không nhận đơn " + d.ma + "?\nAnh đền xưởng khoảng " + daTien(den) + " (tiền may + ship 2 chiều).\nTrừ cọc đã giữ, lỗ khoảng " + daTien(den - d.nhan) + ".")) luu({ tt: "Hủy", ghi: (d.ghi + " [Khách không nhận]").trim() }, "daBom", "khách không nhận hàng"); });
  on("sLuu", function () { var tt = el("sTt").value; if (tt === "Hủy" && tt !== d.tt && !confirm("Hủy đơn " + d.ma + "?")) return;
    luu({ ds: el("sDs").value.trim(), dc: el("sDc").value.trim(), tong: v("sTong"), nhan: v("sNhan"), ship: v("sShip"), von: v("sVon"), tra: v("sTra"), xuong: el("sXuong").value, vd: el("sVd").value.trim(), ghi: el("sGhi").value.trim(), tt: tt }, "sLuu", "đã lưu"); });
  el("daLui").onclick = function () { DA.mo = null; openDonAo(); };
}
/* khung tin nhắn: khách nhắn từ trang Tra cứu đơn hàng, shop trả lời hiện lại ở đó */
/* Mẫu trả lời soạn sẵn. Chỉ đưa ra câu đúng với tình trạng đơn: chưa ghi nhận tiền thì không có mẫu "đã nhận cọc". */
var DA_LH = " Cần gấp bạn gọi hoặc nhắn Zalo 0918 203 603.";
function daMauTL(d) {
  var nhan = abhNum(d.nhan) || 0, con = Math.max(0, (abhNum(d.tong) || 0) - nhan), tt = d.tt, dau = "Chào " + d.ten + ", ", chua = tt === "Mới" || tt === "Đã xác nhận", M = [];
  var them = function (k, n, t) { M.push({ k: k, n: n, t: dau + t + DA_LH }); };
  if (tt === "Đang may") them("may", "Đang may", "shop đã nhận cọc và giao xưởng may đơn " + d.ma + ". Gửi hàng shop báo bạn ngay.");
  if (nhan > 0 && chua) them("coc", "Đã nhận cọc", "shop đã nhận " + daTien(nhan) + " tiền cọc đơn " + d.ma + ". Cảm ơn bạn! Shop chuyển xưởng may ngay, gửi hàng shop báo bạn.");
  if (!nhan && chua) { them("kt", "Đang kiểm tra tiền", "shop đã nhận tin và đang kiểm tra tiền cọc đơn " + d.ma + ". Thấy tiền về shop báo bạn ngay."); var cv = Math.max(0, daTienCoc(d) - nhan); M.push({ k: "chua", n: "Chưa thấy tiền", t: daTinNhac(d, "chua", cv) }); M.push({ k: "nhac", n: "Nhắc đặt cọc", t: daTinNhac(d, "nhac", cv) }); }
  if (tt === "Đang giao") them("giao", "Đã gửi hàng", "đơn " + d.ma + " đã gửi đi" + (d.vd ? ", mã vận đơn " + d.vd : "") + ". Khi nhận áo bạn trả " + daTien(con) + " cho người giao.");
  if (tt === "Hoàn tất") them("cam", "Cảm ơn", "cảm ơn cả nhà đã đặt áo. Áo có lỗi gì bạn chụp gửi shop, shop đổi hoặc hoàn tiền.");
  if (chua || tt === "Đang may") them("ngay", "Ngày giao", chua ? "bạn nhận áo từ 2-5 ngày sau khi shop nhận cọc, tùy số lượng áo và nơi nhận. Gửi hàng shop báo bạn ngay." : "đơn " + d.ma + " đang may, " + (d.han ? "dự kiến xong trước " + d.han : "bạn nhận áo từ 2-5 ngày, tùy số lượng áo và nơi nhận") + ". Gửi hàng shop báo bạn ngay.");
  if (chua) { them("mau", "Đổi mẫu", "đơn chưa may nên vẫn đổi được. Bạn nhắn tên mẫu và màu muốn đổi, shop sửa rồi gửi bạn xem lại."); them("them", "Thêm người", "bạn gửi giúp shop tên in, số và size của người muốn thêm. Shop tính tiền rồi báo lại bạn."); }
  if (tt === "Đang may") them("mau", "Không đổi được nữa", "đơn " + d.ma + " xưởng đã bắt đầu may nên shop không đổi được nữa, mong bạn thông cảm.");
  if (chua || tt === "Đang may") them("huy", "Khách muốn hủy", "shop đã nhận yêu cầu hủy đơn " + d.ma + ". Shop sẽ gọi bạn để xác nhận trước khi hủy.");
  return M;
}
function daTinNhac(d, k, coc) {
  return "Chào " + d.ten + ", " + (k === "chua" ? "shop kiểm tra tài khoản chưa thấy tiền cọc " + daTien(coc) + " của đơn " + d.ma + ". Bạn xem lại giúp shop đã chuyển thành công chưa, hoặc gửi ảnh chuyển khoản qua Zalo." : "đơn áo " + d.ma + " đang chờ bạn đặt cọc " + daTien(coc) + ". Bạn mở đơn là có mã QR điền sẵn số tiền. Nhận cọc là shop cho may ngay.") + DA_LH;
}
function daGhiTin(d, t) {
  var g = new Date(), h2 = function (x) { return (x < 10 ? "0" : "") + x; }, tg = h2(g.getDate()) + "/" + h2(g.getMonth() + 1) + "/" + g.getFullYear() + " " + h2(g.getHours()) + ":" + h2(g.getMinutes());
  return abhApi("sheet.append", { file: DA.file, tab: "TinNhan", values: [tg, d.ma, "Shop", /^[=+\-@]/.test(t) ? "'" + t : t, "x"] });
}
function daLanNhac(d) { var L = daTinCua(d).filter(function (t) { return abhNorm(t.ai) === "shop" && /đang chờ bạn đặt cọc|chưa thấy tiền cọc/.test(t.nd); }); return L.length ? L[L.length - 1].tg : ""; }
function daTomX(d, x, g) { return x ? 'Giao <b>' + esc(x) + '</b> may <b>' + esc(d.bo) + daDv(d) + '</b>, tiền may <b>' + (g ? daTien(g) : 'chưa có') + '</b>.' + (daCt(d) ? '<br>Áo cotton đang tính tạm theo giá bộ Mè Âu. Xưởng báo giá khác thì sửa số tiền may ở dưới.' : '') : 'Chưa chọn xưởng may.'; }
function daGoiY(d, moi) {   /* chọn câu hợp với tin khách vừa nhắn */
  var M = daMauTL(d), t = abhNorm(moi.length ? moi[moi.length - 1].nd : ""), k = /chuyen khoan|da coc|da ck/.test(t) ? ["may", "coc", "kt"] : /huy/.test(t) ? ["huy"] : /doi mau|doi mau ao/.test(t) ? ["mau"] : /them nguoi|them bo|them ao/.test(t) ? ["them", "mau"] : /ngay giao|bao gio|khi nao|may ngay/.test(t) ? ["giao", "ngay"] : [];
  for (var i = 0; i < k.length; i++) for (var j = 0; j < M.length; j++) if (M[j].k === k[i]) return M[j];
  return null;
}
function daKhungTin(tin, moi, d) {
  var M = d ? daMauTL(d) : [], g = d && moi.length ? daGoiY(d, moi) : null;
  return '<div class="da-tn' + (moi.length ? ' gap' : ' r') + '"><b>' + (moi.length ? 'Khách nhắn ' + moi.length + ' tin, chưa trả lời' : 'Tin nhắn với khách') + '</b>' +
    tin.slice(-8).map(function (t) { var a = abhNorm(t.ai); return '<p class="' + (a === "shop" ? "shop" : (moi.indexOf(t) >= 0 ? "moi" : "")) + '"><small>' + esc(a === "he thong" ? "Tự động" : t.ai) + ' · ' + esc(t.tg) + '</small>' + esc(t.nd) + '</p>'; }).join("") +
    (M.length ? '<div class="da-ml" role="group" aria-label="Mẫu trả lời soạn sẵn">' + M.map(function (m, i) { return '<button type="button" data-ml="' + i + '" class="' + (g && g.k === m.k ? 'on' : '') + '">' + esc(m.n) + '</button>'; }).join("") + '</div>' : '') +
    '<textarea id="tnNd" aria-label="Trả lời khách" placeholder="Chọn mẫu ở trên hoặc tự gõ">' + (g ? esc(g.t) : '') + '</textarea><button type="button" class="btn' + (moi.length ? '' : ' sec') + '" id="tnGui">Gửi trả lời</button>' + (moi.length ? '<button type="button" class="da-lk" id="tnXong">Đã xử lý, không cần trả lời</button>' : '') + '<button type="button" class="da-lk" id="tnLink">Gửi link đơn cho khách qua Zalo</button></div>';
}
function daCkXong(d) {
  var L = daChuaDoc(d).filter(function (t) { return DA_CK.test(t.nd); }); if (!L.length) return; DA.xongCk = DA.xongCk || {};
  L.forEach(function (t) { t.xong = true; DA.xongCk[t.row + t.ma] = 1; }); daDaDoc(L).catch(function () {});
}
function daDaDoc(ds) {
  return ds.reduce(function (p, t) { return p.then(function () { return abhApi("sheet.update", { file: DA.file, tab: "TinNhan", row: t.row, check: { col: 2, value: t.ma }, changes: [{ col: 5, value: "x" }] }).then(function () { t.xong = true; }); }); }, Promise.resolve());
}
/* đơn từ link của xưởng (ctv.js), xưởng còn nhận và có giá: {x: tên xưởng, von: tiền may} */
function daTuGiao(d) { if (daBuoc(d) !== 1 && !(daBuoc(d) === 2 && !d.nhan)) return null; var t = typeof ctvXuongDon === "function" ? ctvXuongDon(d) : "", x = t && daXuong(t), g = x && x.nhan ? daGiaXuong(d, x) : 0; return g ? { x: t, von: g } : null; }
function daXuong(t) { return DA.xuong.filter(function (y) { return y.ten === t; })[0]; }
/* áo thun cotton: chưa có giá xưởng riêng, tạm lấy cột Mè Âu */
function daCt(d) { return abhNorm(d.vai) === "cotton"; }
function daDv(d) { return daCt(d) ? " áo" : " bộ"; }
function daGiaXuong(d, x) { if (!x) return 0; var g = /airflow/.test(abhNorm(d.vai)) ? x.airflow : (/me au|cotton/.test(abhNorm(d.vai)) ? x.meau : 0); return g ? (g + x.inan) * (abhNum(d.bo) || 0) : 0; }
/* số đơn mới trên nút AI Bán Hàng */
function daNgam() { if (!connected() || document.hidden || DA.mo) return; daLoad().catch(function () {}); }
setTimeout(daNgam, 4000); setInterval(daNgam, 180000);   // 3 phút/lần khi app đang mở
