/* Dùng chung cho mọi trang /lan/: Meta Pixel, ghi nguồn khách (ads, fanpage...), thanh liên hệ nhanh.
   GẮN PIXEL: dán ID Meta Pixel (dãy số trong Trình quản lý sự kiện) vào FB_PIXEL bên dưới. Để trống thì không tải Pixel. */
(function () {
  "use strict";
  var FB_PIXEL = '1073411425776587';   // Pixel "Lan ho diep Paltal", trang quản lý DN Shop Paltal (tạo 02/01/2027)
  var ZALO = 'https://zalo.me/0918203603', DT = '0918203603', MESS = 'https://m.me/100066866792186';

  /* 1) Meta Pixel */
  if (/^\d{10,20}$/.test(FB_PIXEL)) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', FB_PIXEL); window.fbq('track', 'PageView');
  }
  /* lanFb('ViewContent', {content_ids:['M01'], value:569000}, 'LH0201-01') — bỏ qua êm nếu chưa gắn Pixel */
  window.lanFb = function (ev, p, id) {
    try { if (!window.fbq) return; p = p || {}; p.currency = 'VND'; p.content_type = 'product'; window.fbq('track', ev, p, id ? { eventID: id } : undefined); } catch (e) {}
  };

  /* 2) Nguồn khách: lấy từ utm_source/utm_campaign, fbclid hoặc trang giới thiệu; giữ 30 ngày trong trình duyệt */
  var K = 'lan_nguon', q = location.search, g = function (k) { var m = q.match(new RegExp('[?&]' + k + '=([^&#]*)')); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 60) : ''; };
  var moi = '';
  if (g('utm_source')) moi = [g('utm_source'), g('utm_medium'), g('utm_campaign'), g('utm_content')].filter(Boolean).join('/');
  else if (g('fbclid')) moi = 'facebook/' + (/(m|l|lm)\.facebook|instagram/.test(document.referrer) ? 'ads-hoac-bai' : 'link');
  else if (document.referrer && document.referrer.indexOf(location.host) < 0) moi = 'gioi-thieu/' + document.referrer.split('/')[2];
  try { if (moi) localStorage.setItem(K, JSON.stringify({ n: moi, t: Date.now() })); } catch (e) {}
  window.lanNguon = function () {
    try { var o = JSON.parse(localStorage.getItem(K) || 'null'); if (o && Date.now() - o.t < 30 * 864e5) return o.n; } catch (e) {}
    return moi || 'truc-tiep';
  };

  /* 3) Thanh liên hệ nhanh cố định cuối màn hình điện thoại: Gọi · Zalo · Messenger */
  var css = '.lh-bar{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(251,247,244,.97);box-shadow:0 -4px 16px rgba(59,31,58,.12)}' +
    '.lh-bar a{flex:1;display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:999px;font:600 15px "Be Vietnam Pro",system-ui,sans-serif;color:#fff;text-decoration:none}' +
    '.lh-bar .g{background:#2E7D4F}.lh-bar .z{background:#0068FF}.lh-bar .m{background:#9D3668}' +
    'body{padding-bottom:70px}@media(min-width:900px){.lh-bar{left:auto;right:20px;bottom:20px;border-radius:999px;padding:8px}.lh-bar a{flex:none;padding:0 18px}body{padding-bottom:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement('nav'); bar.className = 'lh-bar'; bar.setAttribute('aria-label', 'Liên hệ nhanh');
  bar.innerHTML = '<a class="g" href="tel:' + DT + '">Gọi ngay</a><a class="z" href="' + ZALO + '" target="_blank" rel="noopener">Zalo</a><a class="m" href="' + MESS + '" target="_blank" rel="noopener">Messenger</a>';
  var gan = function () { document.body.appendChild(bar); };
  if (document.body) gan(); else document.addEventListener('DOMContentLoaded', gan);
  bar.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) window.lanFb('Contact', { content_name: a.textContent }); });
})();
