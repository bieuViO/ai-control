/* =====================================================================
   CỘNG TÁC VIÊN (CTV) của trang áo. Nạp sau donao.js, dùng lại hàm của donao.js, không sửa vào tệp đó.
   CTV tự đăng ký ở ao/ctv/. Máy chủ (donao/Ctv.gs.txt) ghi tab CTV và HoaHong của Sheet đơn áo.
   Ở đây: xem ai đến hạn trả, đánh dấu đã chuyển 50k, hủy hoa hồng đơn ảo, đặt lại PIN, khóa CTV.
   Cách tính trạng thái phải trùng ctvTt_ trong Ctv.gs.
   ===================================================================== */
"use strict";
var CTV = { TIEN: 50000, NGAY: 7, WEB: "https://bieuvio.github.io/ai-control/ao/ctv/", ds: [], hh: [], mo: "" };
var CTV_MOI = "Tuyển cộng tác viên bán áo gia đình.\nBạn chỉ cần chia sẻ link, khách đặt cọc là có 50.000đ mỗi đơn. Không cần vốn, không ôm hàng.\nNhận link của bạn tại đây:\n" + CTV.WEB;
(function () {
  var st = document.createElement("style");
  st.textContent = ".ctv-n{display:flex;justify-content:space-between;gap:10px;align-items:center;width:100%;min-height:56px;margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;font-family:inherit;text-align:left;color:#101828}.ctv-n.can{background:#FDEDEB;border-color:#F0B8B2}.ctv-n b{font-size:15.5px}.ctv-n small{display:block;font-size:13px;color:#475467}.ctv-n .r{text-align:right;font-weight:700;font-size:14.5px;white-space:nowrap}" +
    ".ctv-d{padding:10px 0;border-top:1px solid var(--line);font-size:14.5px}.ctv-d .h{display:flex;justify-content:space-between;gap:10px}.ctv-d small{color:#475467}.ctv-d button{min-height:44px;border:0;background:none;color:#B3261E;font-weight:700;font-family:inherit;font-size:14px;padding:0;text-decoration:underline}.ctv-o{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:14px;background:#fff}";
  document.head.appendChild(st);
})();
function ctvNay() { var d = new Date(), h = function (n) { return ("0" + n).slice(-2); }; return h(d.getDate()) + "/" + h(d.getMonth() + 1) + "/" + d.getFullYear() + " " + h(d.getHours()) + ":" + h(d.getMinutes()); }
function ctvLuc(t) { var m = String(t).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/); return m ? +new Date(+m[3], m[2] - 1, +m[1], +m[4] || 0, +m[5] || 0) : 0; }
function ctvDon(g) { return (DA.ds || []).filter(function (d) { return d.ma === g.don; })[0] || null; }
function ctvTt(g) {
  var d = ctvDon(g); if (g.tt === "Đã trả") return "tra"; if (g.tt === "Đã hủy" || !d || d.tt === "Hủy") return "huy";
  if (d.tt === "Hoàn tất" && !g.tien) return "xong";   // đơn từ link xưởng, không có hoa hồng
  if (d.tt === "Hoàn tất") { var t = ctvLuc(g.giao); return t && Date.now() - t >= CTV.NGAY * 864e5 ? "han" : "soat"; }
  return d.tt === "Đang may" || d.tt === "Đang giao" || (d.tt === "Đã xác nhận" && d.nhan > 0) ? "tam" : "cho";
}
var CTV_TEN = { cho: "Chờ khách cọc", tam: "Đã cọc, đang làm", soat: "Đang đối soát", han: "Đến hạn trả", tra: "Đã trả", huy: "Đã hủy", xong: "Hoàn tất" };
function ctvCua(ma, tt) { return CTV.hh.filter(function (g) { return g.ma === ma && (!tt || ctvTt(g) === tt); }); }
/* đơn chưa giao may, khách đến từ link của xưởng: trả tên xưởng (máy chủ đã ghi sẵn vào cột Xưởng; anh đổi xưởng khác thì thôi) */
function ctvXuongDon(d) {
  if (!d || !d.xuong) return ""; var g = CTV.hh.filter(function (x) { return x.don === d.ma; })[0], c = g && CTV.ds.filter(function (x) { return x.ma === g.ma; })[0];
  return c && c.xuong === d.xuong ? c.xuong : "";
}
function ctvTinXuong(c, pin) {
  return "Chào " + c.xuong + ", shop VB gửi link bán áo riêng của xưởng:\n" + DA_WEB + "?ctv=" + c.ma + "\n\nXưởng đăng link này lên Facebook, Zalo. Khách đặt qua link và cọc xong là đơn chuyển thẳng cho xưởng may. Xưởng nhận tiền may như thường.\n\nXem đơn, lấy bài viết và ảnh đăng sẵn tại đây:\n" + CTV.WEB + "\nBấm \"Đã có link? Đăng nhập\", số Zalo " + c.sdt + (pin ? ", mã PIN " + pin + ". Xưởng giữ kín mã này." : ", nhập mã PIN của xưởng. Quên mã thì nhắn shop.");
}
function ctvCong(L) { return L.reduce(function (a, g) { return a + g.tien; }, 0); }
function ctvSua(tab, row, khoa, ch) { return abhApi("sheet.update", { file: DA.file, tab: tab, row: row, check: { col: 1, value: khoa }, changes: ch }); }
function ctvTai() {
  return Promise.all([daRead("CTV", 500).catch(function () { return []; }), daRead("HoaHong", 500, "desc").catch(function () { return []; })]).then(function (a) {
    var s = function (v) { return String(v == null ? "" : v).trim(); };
    CTV.ds = a[0].map(function (r) { var c = r.cells || []; return { row: r.row, ma: s(c[0]), ten: s(c[1]), sdt: abhPhone(c[2]), nh: s(c[4]), stk: s(c[5]), chu: s(c[6]), khoa: s(c[8]) === "Khóa", xuong: s(c[9]), xin: s(c[10]) === "Xưởng may" && !s(c[9]), dcx: s(c[11]) }; }).filter(function (x) { return /^[A-Z]{2,8}\d{3,5}$/.test(x.ma); });
    CTV.hh = a[1].map(function (r) { var c = r.cells || []; return { row: r.row, don: s(c[0]), ma: s(c[1]), tg: s(c[2]), giao: s(c[3]), tt: s(c[4]), tra: s(c[5]), tien: s(c[6]) === "" ? CTV.TIEN : abhNum(c[6]), ghi: s(c[7]) }; }).filter(function (x) { return /^VB/i.test(x.don); });
    /* đơn vừa Hoàn tất: ghi mốc bắt đầu đối soát */
    CTV.hh.filter(function (g) { var d = ctvDon(g); return !g.giao && !g.tt && d && d.tt === "Hoàn tất"; }).slice(0, 10).forEach(function (g) { var n = ctvNay(); g.giao = n; ctvSua("HoaHong", g.row, g.don, [{ col: 4, value: n }]).catch(function () { g.giao = ""; }); });
  });
}
/* tải kèm mỗi lần tải đơn áo; lỗi thì đơn áo vẫn chạy như cũ */
(function () {
  if (typeof daLoad !== "function" || typeof daVe !== "function" || typeof daMo !== "function") return;
  var tai = daLoad; daLoad = function () { return tai().then(function (r) { return ctvTai().catch(function () {}).then(function () { return r; }); }); };
  var ve = daVe; daVe = function () {
    ve(); var g = document.querySelector(".da-gl"); if (!g) return;
    var han = CTV.hh.filter(function (x) { return ctvTt(x) === "han"; }), b = document.createElement("div"); b.className = "da-gl";
    b.innerHTML = '<b>Cộng tác viên</b><button type="button" class="btn' + (han.length ? "" : " sec") + '" id="ctvMo" style="margin-top:8px">' + (han.length ? "Cần trả " + daTien(ctvCong(han)) : "Xem " + CTV.ds.length + " cộng tác viên") + '</button>';
    g.parentNode.insertBefore(b, g.nextSibling); el("ctvMo").onclick = function () { ctvVe(); };
  };
  var mo = daMo; daMo = function (row, xem) {
    mo(row, xem); var d = DA.mo; if (!d || d.row !== row) return; var g = CTV.hh.filter(function (x) { return x.don === d.ma; })[0], h = document.querySelector("#sheet .sh-h"); if (!g || !h) return;
    var c = CTV.ds.filter(function (x) { return x.ma === g.ma; })[0], n = document.createElement("div"); n.className = "note info"; n.textContent = "CTV " + g.ma + (c ? " - " + c.ten : "") + (g.tien ? " giới thiệu. Hoa hồng " + daTien(g.tien) + ": " + CTV_TEN[ctvTt(g)].toLowerCase() + "." : ", khách đến từ link của xưởng."); h.parentNode.insertBefore(n, h.nextSibling);
  };
})();
function ctvVe() {
  DA.mo = null; CTV.mo = ""; ++DA.seq;
  var L = CTV.ds.map(function (c) { return { c: c, han: ctvCong(ctvCua(c.ma, "han")), cho: ctvCong(ctvCua(c.ma, "tam").concat(ctvCua(c.ma, "soat"))), n: ctvCua(c.ma).length }; }).sort(function (a, b) { return b.han - a.han || b.cho - a.cho || b.c.row - a.c.row; });
  openSheet(daHead("Cộng tác viên bán áo") + '<div class="da-gl"><b>Link tuyển cộng tác viên</b><div class="abh-row2"><button type="button" class="btn" id="ctvGui">Gửi link tuyển</button><button type="button" class="btn sec" id="ctvChep">Chép link</button></div></div>' +
    CTV.ds.filter(function (c) { return c.xin && !c.khoa; }).map(function (c) { return '<button type="button" class="ctv-n can" data-ctv="' + esc(c.ma) + '"><span><b>' + esc(c.ten) + '</b><small>' + esc(c.sdt) + ', đăng ký là xưởng may</small></span><span class="r">Chờ duyệt</span></button>'; }).join("") +
    (DA.xuong.length ? '<div class="da-gl"><b>Link riêng cho xưởng may</b><small style="display:block;color:#475467;margin-top:2px">Khách đặt qua link xưởng nào, nhận cọc xong là đơn về xưởng đó.</small>' + DA.xuong.map(function (x, i) { var c = CTV.ds.filter(function (y) { return y.xuong === x.ten; })[0]; return '<button type="button" class="ctv-n" data-cx="' + i + '"><span><b>' + esc(x.ten) + '</b><small>' + (c ? "Đã có link " + esc(c.ma) + (c.khoa ? ", đang khóa" : "") : "Chưa có link") + (x.nhan ? "" : ", đang tạm ngưng nhận đơn") + '</small></span><span class="r">' + (c ? "Xem" : "Tạo link") + '</span></button>'; }).join("") + '</div>' : '') +
    (L.length ? L.map(function (x) { return '<button type="button" class="ctv-n' + (x.han ? " can" : "") + '" data-ctv="' + esc(x.c.ma) + '"><span><b>' + esc(x.c.ten) + '</b><small>' + esc(x.c.ma) + (x.c.xuong ? ", xưởng " + esc(x.c.xuong) : "") + ", " + x.n + " đơn" + (x.c.khoa ? ", đang khóa" : "") + '</small></span><span class="r">' + (x.han ? "Cần trả " + daTien(x.han) : x.cho ? "Tạm tính " + daTien(x.cho) : "") + '</span></button>'; }).join("") : '<div class="note info">Chưa có ai đăng ký. Anh gửi link tuyển ở trên.</div>') +
    '<button type="button" class="da-lk" id="ctvLui">← Về đơn áo</button>');
  el("ctvGui").onclick = function () { daGui(CTV_MOI, "Đã chép bài tuyển, dán vào Zalo hoặc Facebook"); }; el("ctvChep").onclick = function () { daChep(CTV.WEB, "Đã chép link tuyển"); };
  el("ctvLui").onclick = function () { openDonAo(); };
  Array.prototype.forEach.call(document.querySelectorAll("[data-cx]"), function (b) { b.onclick = function () { var x = DA.xuong[+b.getAttribute("data-cx")], c = CTV.ds.filter(function (y) { return y.xuong === x.ten; })[0]; if (c) ctvMot(c.ma); else ctvTaoX(x); }; });
  Array.prototype.forEach.call(document.querySelectorAll("[data-ctv]"), function (b) { b.onclick = function () { ctvMot(b.getAttribute("data-ctv")); }; });
}
/* tạo link cho xưởng: mã XM + số, không để lộ tên xưởng trong link khách bấm */
function ctvTaoX(x) {
  CTV.mo = ""; ++DA.seq;
  openSheet(daHead("Link riêng cho " + x.ten) + '<div class="ctv-o"><label for="ctvS" style="margin-top:0">Số Zalo của xưởng</label><input id="ctvS" type="tel" inputmode="numeric" autocomplete="off" maxlength="14" value="' + esc(x.zalo || "") + '"><p class="da-hd">Xưởng dùng số này để đăng nhập xem đơn và tiền.</p>' + (abhNorm(x.ten) === "makan" ? "" : '<div class="note">Mẫu mã KH là của Makan. Anh hỏi Makan trước khi để ' + esc(x.ten) + ' may các mẫu này.</div>') + '<button type="button" class="btn" id="ctvTao">Tạo link</button></div><button type="button" class="da-lk" id="ctvLui">← Về cộng tác viên</button>');
  el("ctvLui").onclick = ctvVe;
  el("ctvTao").onclick = function () {
    var t = String(el("ctvS").value).replace(/\D/g, ""), n = this; if (/^84\d{9}$/.test(t)) t = "0" + t.slice(2); if (!/^0\d{9}$/.test(t)) { toast("Nhập đủ 10 số Zalo của xưởng"); el("ctvS").focus(); return; }
    n.disabled = true; n.textContent = "Đang tạo…"; var loi = function (e) { n.disabled = false; n.textContent = "Tạo link"; toast("Chưa tạo được: " + e.message); };
    ctvTai().then(function () {
      var cu = CTV.ds.filter(function (c) { return c.sdt === t; })[0];
      if (cu) {
        if (cu.xuong && cu.xuong !== x.ten) throw new Error("số này đang là của xưởng " + cu.xuong);
        if (!confirm("Số " + t + " đã là cộng tác viên " + cu.ten + " (" + cu.ma + ").\nGắn người này là xưởng " + x.ten + "?")) { n.disabled = false; n.textContent = "Tạo link"; return; }
        return ctvSua("CTV", cu.row, cu.ma, [{ col: 10, value: x.ten }]).then(function () { cu.xuong = x.ten; toast("Đã gắn " + cu.ma + " cho " + x.ten); ctvMot(cu.ma); });
      }
      var so = CTV.ds.reduce(function (a, c) { return Math.max(a, +(c.ma.match(/(\d+)$/) || [0, 100])[1]); }, 100) + 1, ma = "XM" + so, r = new Uint32Array(1); crypto.getRandomValues(r); var pin = String(1000 + r[0] % 9000);
      return abhApi("sheet.append", { file: DA.file, tab: "CTV", values: [ma, x.ten, t, pin, "", "", "", ctvNay(), "Đang chạy", x.ten] }).then(ctvTai).then(function () {
        if (!CTV.ds.some(function (c) { return c.ma === ma; })) throw new Error("chưa thấy mã mới, anh thử lại"); CTV.pin = { ma: ma, pin: pin }; toast("Đã tạo link " + ma); ctvMot(ma);
      });
    }).catch(loi);
  };
}
function ctvMot(ma) {
  var c = CTV.ds.filter(function (x) { return x.ma === ma; })[0]; if (!c) return; CTV.mo = ma;
  var han = ctvCua(ma, "han"), tong = ctvCong(han), dau = !ctvCua(ma, "tra").length, all = ctvCua(ma), con = function () { return CTV.mo === ma && el("sheet").classList.contains("open"); }, loi = function (e) { toast("Không lưu được: " + e.message); if (con()) ctvMot(ma); };
  var pin = CTV.pin && CTV.pin.ma === ma ? CTV.pin.pin : "", xs = DA.xuong.map(function (x) { return x.ten; }); if (c.xuong && xs.indexOf(c.xuong) < 0) xs.push(c.xuong);
  openSheet(daHead(c.ten + " (" + c.ma + ")") +
    (c.xin ? '<div class="ctv-o"><b>Xưởng chờ duyệt</b><p class="da-hd">' + esc(c.ten) + '<br>' + esc(c.dcx) + '<br>' + esc(c.sdt) + '</p><div class="note" style="margin:8px 0 0">Nhắn Zalo hỏi giá may, xem áo mẫu rồi mới duyệt. Duyệt xong, khách đặt qua link của họ thì đơn về họ may.</div>' + (DA.xuong.some(function (x) { return x.ten === c.ten; }) ? "" : '<div class="abh-two"><div><label for="ctvG1">Giá Mè Âu 1 bộ</label><input id="ctvG1" type="text" inputmode="numeric" placeholder="149.000"></div><div><label for="ctvG2">Giá Airflow 1 bộ</label><input id="ctvG2" type="text" inputmode="numeric" placeholder="171.000"></div></div>') + '<button type="button" class="btn" id="ctvDuyet">Duyệt xưởng</button><button type="button" class="da-lk" id="ctvBan">Không phải xưởng, chỉ cho bán hàng</button></div>' : '') +
    (c.xuong ? '<div class="ctv-o"><b>Link riêng của ' + esc(c.xuong) + '</b><p class="da-hd">Khách đặt qua link này, anh nhận cọc xong là đơn giao ' + esc(c.xuong) + ' may luôn. Xưởng có tiền may, không có hoa hồng.</p>' + (pin ? '<div class="note">Mã PIN của xưởng: <b>' + pin + '</b>. Mã chỉ hiện lần này, đã có sẵn trong tin gửi.</div>' : '') + '<button type="button" class="btn" id="ctvGx">Gửi link cho xưởng</button></div>' : '') +
    (tong ? '<div class="ctv-o"><b>Cần trả ' + daTien(tong) + '</b> cho ' + han.length + ' đơn<br>' + (c.stk ? esc(c.nh) + '<br><b>' + esc(c.stk) + '</b><br>' + esc(c.chu) + (dau ? '<div class="note" style="margin:10px 0 0"><b>Lần đầu trả người này.</b> Nhắn Zalo ' + esc(c.sdt) + ' hỏi số tài khoản và tên, khớp với ở trên mới chuyển.</div><button type="button" class="btn sec" id="ctvHoi" style="margin-top:8px">Chép tin hỏi và mở Zalo</button>' : '') + '<div class="abh-row2" style="margin-top:10px"><button type="button" class="btn sec" id="ctvStk" style="margin:0">Chép số TK</button><button type="button" class="btn" id="ctvTra" style="margin:0">Đã chuyển</button></div><p class="da-hd">Kiểm tra khách đã nhận áo rồi mới chuyển. Chuyển xong mới bấm Đã chuyển.</p>' : 'CTV chưa điền tài khoản. Anh nhắn CTV vào trang của họ để điền.') + '</div>' : c.stk ? '<div class="ctv-o">Tài khoản: ' + esc(c.nh) + ", " + esc(c.stk) + ", " + esc(c.chu) + '</div>' : '') +
    '<div class="abh-row2"><a class="btn sec" href="https://zalo.me/' + esc(c.sdt) + '" target="_blank" rel="noopener">Nhắn Zalo</a><button type="button" class="btn sec" id="ctvLk">Chép link CTV</button></div>' +
    '<div class="ctv-o"><b>Đơn giới thiệu</b>' + (all.length ? all.map(function (g, i) { var t = ctvTt(g), d = ctvDon(g); return '<div class="ctv-d"><div class="h"><span><b>' + esc(g.don) + '</b> ' + (d ? esc(d.ten) : "") + '<br><small>' + esc(g.tg.slice(0, 10)) + (g.ghi ? ", " + esc(g.ghi) : "") + '</small></span><span>' + CTV_TEN[t] + (t === "tra" ? '<br><small>' + esc(g.tra.slice(0, 10)) + '</small>' : '') + '</span></div>' + (t === "tra" || t === "huy" || !g.tien ? '' : '<button type="button" data-huy="' + i + '">Đơn ảo, hủy ' + daTien(g.tien) + '</button>') + '</div>'; }).join("") : '<p class="da-hd">Chưa có đơn.</p>') + '</div>' +
    (xs.length ? '<details class="da-sua"><summary>' + (c.xuong ? "Đổi xưởng của link này" : "Người này là xưởng may?") + '</summary><label for="ctvX">Xưởng</label><select id="ctvX"><option value="">Không phải xưởng</option>' + xs.map(function (t) { return '<option' + (t === c.xuong ? " selected" : "") + '>' + esc(t) + '</option>'; }).join("") + '</select><button type="button" class="btn sec" id="ctvXl">Lưu</button></details>' : '') +
    '<button type="button" class="da-lk" id="ctvPin">CTV quên PIN: đặt PIN mới</button><button type="button" class="da-lk" id="ctvKhoa">' + (c.khoa ? "Mở khóa cộng tác viên" : "Khóa cộng tác viên") + '</button><button type="button" class="da-lk" id="ctvLui">← Tất cả cộng tác viên</button>');
  if (el("ctvBan")) el("ctvBan").onclick = function () { if (!confirm(c.ten + " chỉ là người bán hàng?\nHọ có link và 50.000đ mỗi đơn, đơn không tự giao cho họ may.")) return; ctvSua("CTV", c.row, c.ma, [{ col: 11, value: "" }]).then(function () { c.xin = false; toast("Đã để làm người bán hàng"); if (con()) ctvMot(ma); }).catch(loi); };
  if (el("ctvDuyet")) el("ctvDuyet").onclick = function () {
    var n = this, ten = c.ten.replace(/^[=+\-@'\s]+/, ""), co = DA.xuong.some(function (x) { return x.ten === ten; }), g = function (i) { return el(i) ? abhNum(el(i).value) : 0; }, g1 = g("ctvG1"), g2 = g("ctvG2");
    if (!co && !(g1 >= 1000)) { toast("Điền giá may Mè Âu 1 bộ"); el("ctvG1").focus(); return; }
    if (!confirm(co ? "Đã có xưởng tên " + ten + " trong danh sách.\nSố " + c.sdt + " đúng là người của xưởng này chứ?" : "Duyệt xưởng " + ten + "?\n\nMè Âu: " + daTien(g1) + " 1 bộ\nAirflow: " + (g2 ? daTien(g2) + " 1 bộ" : "chưa có giá, đơn vải này anh tự chọn xưởng") + "\nĐơn tối thiểu 3 bộ.")) return;
    n.disabled = true; n.textContent = "Đang duyệt…";
    (co ? Promise.resolve() : abhApi("sheet.append", { file: DA.file, tab: "Xuong", values: [ten, "'" + c.sdt, g1, g2 || "", 0, 3, 2, "Có", "Tự đăng ký " + ctvNay().slice(0, 10) + ". Địa chỉ: " + c.dcx] })).then(function () { return ctvSua("CTV", c.row, c.ma, [{ col: 10, value: ten }]); }).then(daLoad).then(function () {
      toast("Đã duyệt xưởng " + ten); if (con()) ctvMot(ma);
    }).catch(function (e) { n.disabled = false; n.textContent = "Duyệt xưởng"; loi(e); });
  };
  if (el("ctvGx")) el("ctvGx").onclick = function () { daGui(ctvTinXuong(c, pin), "Đã chép tin, dán vào Zalo của xưởng"); };
  if (el("ctvXl")) el("ctvXl").onclick = function () { var v = el("ctvX").value; if (v === c.xuong) { toast("Chưa có thay đổi nào"); return; } this.disabled = true; ctvSua("CTV", c.row, c.ma, [{ col: 10, value: v }]).then(function () { c.xuong = v; toast(v ? "Link " + c.ma + " là của xưởng " + v : "Đã bỏ gắn xưởng"); if (con()) ctvMot(ma); }).catch(loi); };
  el("ctvLui").onclick = ctvVe; el("ctvLk").onclick = function () { daChep(DA_WEB + "?ctv=" + c.ma, "Đã chép link của " + c.ten); };
  /* hỏi mở, không gửi sẵn số tài khoản: người đăng ký hộ bằng số Zalo người khác sẽ lộ ra */
  if (el("ctvHoi")) el("ctvHoi").onclick = function () { daChep("Chào " + c.ten + ", shop VB chuẩn bị chuyển hoa hồng cộng tác viên bán áo cho bạn. Bạn gửi lại giúp shop: ngân hàng, số tài khoản và tên chủ tài khoản để shop đối chiếu nhé. Nếu bạn chưa từng đăng ký cộng tác viên thì báo shop biết.", "Đã chép tin, dán vào Zalo"); window.open("https://zalo.me/" + c.sdt, "_blank", "noopener"); };
  if (el("ctvStk")) el("ctvStk").onclick = function () { daChep(c.stk, "Đã chép số tài khoản"); };
  if (el("ctvTra")) el("ctvTra").onclick = function () {
    if (!confirm((dau ? "LẦN ĐẦU trả " + c.ten + ". Anh đã hỏi lại tài khoản qua Zalo " + c.sdt + " và thấy khớp chưa?\n\n" : "") + "Anh đã chuyển " + daTien(tong) + " cho " + c.chu + "?")) return; this.disabled = true; var n = ctvNay();
    han.reduce(function (p, g) { return p.then(function () { return ctvSua("HoaHong", g.row, g.don, [{ col: 5, value: "Đã trả" }, { col: 6, value: n }]).then(function () { g.tt = "Đã trả"; g.tra = n; }); }); }, Promise.resolve()).then(function () { toast("Đã ghi trả " + daTien(tong)); if (con()) ctvMot(ma); }).catch(loi);
  };
  Array.prototype.forEach.call(document.querySelectorAll("[data-huy]"), function (b) { b.onclick = function () {
    var g = all[+b.getAttribute("data-huy")]; if (!confirm("Hủy hoa hồng đơn " + g.don + "? CTV sẽ thấy đơn này bị hủy.")) return; b.disabled = true;
    ctvSua("HoaHong", g.row, g.don, [{ col: 5, value: "Đã hủy" }, { col: 8, value: "Đơn không hợp lệ" }]).then(function () { g.tt = "Đã hủy"; g.ghi = "Đơn không hợp lệ"; toast("Đã hủy"); if (con()) ctvMot(ma); }).catch(loi);
  }; });
  el("ctvPin").onclick = function () {
    var a = new Uint32Array(1); crypto.getRandomValues(a); var p = String(1000 + a[0] % 9000); if (!confirm("Đặt PIN mới cho " + c.ten + "? PIN cũ không dùng được nữa.")) return; this.disabled = true;
    ctvSua("CTV", c.row, c.ma, [{ col: 4, value: p }]).then(function () { CTV.pin = { ma: c.ma, pin: p }; alert("PIN mới của " + c.ten + ": " + p + "\nAnh chỉ gửi vào đúng Zalo " + c.sdt + "."); if (con()) ctvMot(ma); }).catch(loi);
  };
  el("ctvKhoa").onclick = function () { var m = !c.khoa; if (!confirm(m ? "Khóa " + c.ten + "? Đơn mới qua link sẽ không tính hoa hồng." : "Mở khóa " + c.ten + "?")) return; this.disabled = true; ctvSua("CTV", c.row, c.ma, [{ col: 9, value: m ? "Khóa" : "Đang chạy" }]).then(function () { c.khoa = m; if (con()) ctvMot(ma); }).catch(loi); };
}
