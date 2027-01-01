#!/usr/bin/env python3
"""Dựng lại phần chữ tĩnh của trang lan (danh mục có giá, chọn theo số cành, hỏi đáp, dữ liệu có cấu trúc)
từ lan/mau.js để Google và các trợ lý AI đọc đúng giá. Đổi mẫu hoặc giá trong mau.js xong thì chạy:
    python3 donao/dung_trang_lan.py
"""
import re, json, html, subprocess, datetime, pathlib
G = pathlib.Path(__file__).resolve().parent.parent
U = 'https://bieuvio.github.io/ai-control/lan/'
MAU = json.loads(subprocess.check_output(['node', '-e', f"eval(require('fs').readFileSync({json.dumps(str(G/'lan/mau.js'))},'utf8')+';console.log(JSON.stringify(LAN_MAU))')"]))
p = G/'lan/index.html'; s = p.read_text(encoding='utf8')
tien = lambda n: f'{n:,}'.replace(',', '.') + 'đ'
e = lambda t: html.escape(t, quote=True)
lo, hi = min(m['g'] for m in MAU), max(m['g'] for m in MAU)
k = f'{lo//1000}k'

def mot(rx, moi, x, f=re.S):
    x, n = re.subn(rx, lambda _: moi, x, count=1, flags=f)
    assert n == 1, 'Không tìm thấy: ' + rx[:60]
    return x

# 1. Danh mục tĩnh, có giá
the = ''.join(
    f'<article class="card"><img src="img/m{i:02d}.jpg?v=2" alt="Chậu lan hồ điệp giả màu {e(m["h"].lower())}, {m["s"]} cành, {e(m["b"].lower())}" loading="lazy" width="446" height="492">'
    f'<div class="in"><div class="code">{m["c"]}</div><h3><a href="mau-{i:02d}/">{e(m["n"])}</a></h3><p class="sub" style="margin:0">Màu {e(m["h"].lower())}, {m["s"]} cành, kèm {e(m["b"][0].lower()+m["b"][1:])}. Hợp đặt: {e(m["d"][0].lower()+m["d"][1:])}.</p>'
    f'<div class="gia">{tien(m["g"])}</div><div class="sub">Đặt cọc {tien(m["o"])}, còn lại trả khi nhận hàng. Phí ship 30.000đ</div></div></article>'
    for i, m in enumerate(MAU, 1))
a = s.index('<div class="grid" id="grid">'); b = s.rindex('</article>', a, s.index('</section>', a)) + len('</article>')
s = s[:a] + '<div class="grid" id="grid">' + the + s[b:]

# 2. Chọn theo số cành
def gia(c):
    g = [m['g'] for m in MAU if m['s'] == c]; return f'{tien(min(g))} - {tien(max(g))}' if min(g) != max(g) else tien(g[0])
cho = {3: 'bàn học, bàn ăn nhỏ', 4: 'bàn làm việc, kệ sách, tủ đầu giường', 5: 'phòng khách vừa, bàn console, quầy cửa hàng', 6: 'bàn trà phòng khách, quầy lễ tân, quán cà phê', 7: 'kệ tivi dài, quầy lễ tân dài, trưng Tết'}
sc = sorted({m['s'] for m in MAU})
bang = ('<!--SOCANH--><h3 style="font-size:20px;margin:32px 0 10px">Nên chọn chậu lan mấy cành?</h3><ul style="margin:0;padding-left:20px;color:#4A3547;max-width:820px">'
        + ''.join(f'<li><b>{c} cành</b> ({gia(c)}): hợp {cho[c]}.</li>' for c in sc) + '</ul><!--/SOCANH-->')
s = re.sub(r'<!--SOCANH-->.*?<!--/SOCANH-->\n?', '', s, flags=re.S)
i = s.index('</section>', s.index('Chọn chậu lan theo chỗ bày')); s = s[:i] + bang + '\n' + s[i:]

# 3. Hỏi đáp: chữ trên trang và dữ liệu có cấu trúc luôn giống nhau
R = min(MAU, key=lambda m: m['g'])
DT = {'@type': 'MerchantReturnPolicy', 'applicableCountry': 'VN', 'returnPolicyCategory': 'https://schema.org/MerchantReturnFiniteReturnWindow', 'merchantReturnDays': 3,
      'returnMethod': 'https://schema.org/ReturnByMail', 'returnFees': 'https://schema.org/ReturnFeesCustomerResponsibility', 'refundType': 'https://schema.org/ExchangeRefund', 'merchantReturnLink': U + 'chinh-sach-doi-tra/'}
QA = [
 ('Mua chậu lan hồ điệp giả ở đâu, có giao toàn quốc không?', 'Shop PALTAL (21 QL13, Khu phố Hưng Long, Phường Chơn Thành, TP Đồng Nai) nhận đặt online ngay trên trang này và giao toàn quốc, phí ship 30.000đ. Zalo tư vấn: 0918 203 603.'),
 ('Giá chậu lan hồ điệp giả bao nhiêu?', f'Từ {tien(lo)} đến {tien(hi)} tùy số cành và loại bình, giá đã gồm cả cành lan và bình. Mẫu rẻ nhất là {R["c"].capitalize()}, {R["s"]} cành, {tien(lo)}. Bạn chỉ đặt cọc một phần, phần còn lại trả khi nhận hàng.'),
 ('Chậu lan hồ điệp giả gồm những gì?', 'Mỗi bộ gồm bình hoặc chậu và đủ số cành lan hồ điệp lụa như mô tả của mẫu đó. Bạn tự cắm tại nhà.'),
 ('Tự cắm chậu lan hồ điệp giả như thế nào?', 'Có 4 bước. Một, đặt mút xốp vào lòng bình, chèn chặt để cành không lung lay. Hai, cắm cành cao nhất vào giữa, hoa quay ra trước. Ba, cắm các cành còn lại sang hai bên, thấp hơn một chút. Bốn, uốn nhẹ cọng cho hoa rủ tự nhiên rồi chỉnh từng cánh hoa.'),
 ('Nên chọn lan hồ điệp giả hay lan thật để trưng Tết?', 'Lan thật có vẻ đẹp tự nhiên nhưng cần chăm và sẽ tàn. Lan giả bằng lụa không cần tưới, không tàn, cất đi có thể trưng lại dịp sau, hợp nhà bận rộn, văn phòng và quán. Mẫu trưng Tết của shop là Mẫu 05 (túi phúc vàng) và Mẫu 13 (túi phúc đỏ).'),
 ('Lan hồ điệp lụa có cần tưới nước không?', 'Không. Hoa lụa không cần tưới, không héo. Khi bám bụi, dùng chổi mềm quét nhẹ và để hoa xa nắng gắt cho màu bền hơn.'),
 ('Hàng hư hoặc không ưng thì đổi trả thế nào?', 'Hàng hư, thiếu cành hoặc sai mẫu: kiểm tra và báo shop ngay khi nhận hàng, chậm nhất 24 giờ, kèm ảnh chỗ lỗi. Shop gửi bù hoặc đổi mới miễn phí. Hàng đúng mẫu nhưng không thích: được đổi sang mẫu khác trong 3 ngày nếu còn nguyên, bạn chịu phí ship hai chiều và phần chênh lệch, không hoàn tiền. Tiền cọc không hoàn lại nếu bạn đổi ý.'),
 ('Đặt chậu lan như thế nào?', 'Chọn mẫu, bấm Đặt cọc mẫu này, nhập số điện thoại và địa chỉ, quét mã QR chuyển cọc rồi bấm Đã chuyển khoản. Xưởng hoa giao tận nơi, bạn kiểm tra hàng rồi trả phần còn lại.'),
]
hd = ''.join(f'<div><h3 style="margin:0;font-size:17px">{e(q)}</h3><p style="margin:4px 0 0;color:#4A3547">{e(t)}</p></div>' for q, t in QA)
a = s.index('<div style="display:flex', s.index('Câu hỏi thường gặp về chậu lan')); b = s.index('<p class="sub" style="margin:24px 0 0', a)
s = s[:a] + '<div style="display:flex;flex-direction:column;gap:14px;max-width:820px">' + hd + '</div>' + s[b:]

# 4. Dữ liệu có cấu trúc
m0 = re.search(r'<script type="application/ld\+json">(.*?)</script>', s, re.S); D = json.loads(m0[1])
for x in D['@graph']:
    if x['@type'] == 'Store':
        x['priceRange'] = f'{tien(lo)} - {tien(hi)}'; x['sameAs'] = ['https://www.facebook.com/profile.php?id=100066866792186']
    if x['@type'] == 'FAQPage':
        x['mainEntity'] = [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': t}} for q, t in QA]
    if x['@type'] == 'ItemList':
        x['numberOfItems'] = len(MAU)
        x['itemListElement'] = [{'@type': 'ListItem', 'position': i, 'item': {'@type': 'Product', 'name': f'Chậu lan hồ điệp giả {m["c"].capitalize()} – {m["n"]}', 'sku': m['k'], 'image': f'{U}img/m{i:02d}.jpg',
            'description': f'Bộ tự cắm gồm {m["s"]} cành lan hồ điệp lụa màu {m["h"].lower()} và {m["b"][0].lower()+m["b"][1:]}. Hợp đặt: {m["d"][0].lower()+m["d"][1:]}.', 'brand': {'@type': 'Brand', 'name': 'Shop PALTAL'},
            'offers': {'@type': 'Offer', 'price': m['g'], 'priceCurrency': 'VND', 'availability': 'https://schema.org/InStock', 'url': f'{U}mau-{i:02d}/', 'hasMerchantReturnPolicy': DT}}} for i, m in enumerate(MAU, 1)]
s = s[:m0.start(1)] + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + s[m0.end(1):]

# 5. Giá thấp nhất trong tiêu đề và mô tả
dau, sau = s.split('<script type="application/ld+json">', 1)
dau = re.sub(r'([Tt])ừ \d+k', lambda m: m[1] + 'ừ ' + k, dau); dau = re.sub(r'từ [\d.]+đ', 'từ ' + tien(lo), dau); dau = re.sub(r'content="\d+ mẫu', f'content="{len(MAU)} mẫu', dau)
s = dau + '<script type="application/ld+json">' + sau
p.write_text(s, encoding='utf8')

# 6. Trang riêng từng mẫu và trang chính sách (dùng cho Google Merchant Center)
CSS = re.search(r'<style>.*?</style>', s, re.S)[0].replace('</style>', '.ct{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:36px;padding:12px 0 24px}.ct>img{width:100%;border-radius:20px;display:block}.ct h1{font-size:32px;line-height:1.2;margin:6px 0 10px}.cs{max-width:760px}.cs h2{font-size:24px;margin:28px 0 8px}.cs p,.cs li{color:#3A2838}.duong{font-size:14px;color:#5A4558;padding:0 0 12px}.duong a,.cs a,.link{text-decoration:underline}</style>')
FONT = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Be+Vietnam+Pro:wght@400;500;600&display=swap" rel="stylesheet">'
CHAN = ('<footer><div class="wrap" style="max-width:720px"><p style="margin:0 0 16px">Cần tư vấn màu hoa, kiểu bình? Nhắn Zalo 0918 203 603.</p><a class="btn" style="background:#fff;color:#5B1F44" href="https://zalo.me/0918203603" target="_blank" rel="noopener">Nhắn Zalo ngay</a>'
        '<p style="margin:24px 0 0;font-size:14px">Hộ kinh doanh Shop PALTAL<br>21 QL13, Khu phố Hưng Long, Phường Chơn Thành, TP Đồng Nai<br>Điện thoại 0918 203 603<br><a class="link" href="../">Tất cả mẫu lan</a> · <a class="link" href="../chinh-sach-doi-tra/">Chính sách đổi trả và giao hàng</a> · <a class="link" href="../chinh-sach-bao-mat/">Chính sách bảo mật</a></p></div></footer>')
def trang(thu_muc, tieu_de, mo_ta, anh, than, ld, them=''):
    url = f'{U}{thu_muc}/'; d = G/'lan'/thu_muc; d.mkdir(exist_ok=True)
    (d/'index.html').write_text(f"""<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<!-- Dựng tự động bằng donao/dung_trang_lan.py, đừng sửa tay -->
<title>{e(tieu_de)}</title><meta name="description" content="{e(mo_ta)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:url" content="{url}"><meta property="og:title" content="{e(tieu_de)}"><meta property="og:description" content="{e(mo_ta)}"><meta property="og:image" content="{anh}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')}</script>
<script src="../chung.js?v=1"></script>{them}
{FONT}
{CSS}</head><body><div class="wrap"><header><a class="serif" style="font-size:22px" href="../">Lan Hồ Điệp Giả</a><a class="btn ghost" href="../#mau">Xem tất cả mẫu</a></header>
{than}
</div>{CHAN}</body></html>
""", encoding='utf8')
thuong = lambda t: t[0].lower() + t[1:]
for i, m in enumerate(MAU, 1):
    ten = f'Bộ lan hồ điệp giả {m["s"]} cành {thuong(m["h"])}'; anh = f'{U}img/m{i:02d}.jpg'; url = f'{U}mau-{i:02d}/'
    mt = f'Bộ tự cắm gồm {m["s"]} cành lan hồ điệp lụa màu {thuong(m["h"])} và {thuong(m["b"])}. Hợp đặt: {thuong(m["d"])}. Bạn tự cắm tại nhà, không cần tưới.'
    gan = sorted((x for x in range(len(MAU)) if x != i-1), key=lambda x: (MAU[x]['h'] != m['h'], abs(MAU[x]['g'] - m['g'])))[:3]
    goi_y = ''.join(f'<article class="card"><a href="../mau-{x+1:02d}/"><img src="../img/m{x+1:02d}.jpg?v=2" alt="{e(MAU[x]["c"].capitalize())}, {MAU[x]["s"]} cành {e(thuong(MAU[x]["h"]))}" loading="lazy" width="446" height="492"><div class="in"><div class="code">{MAU[x]["c"]}</div><h3>{e(MAU[x]["n"])}</h3><div class="sub">{MAU[x]["s"]} cành · {tien(MAU[x]["g"])}</div></div></a></article>' for x in gan)
    than = f"""<nav class="duong"><a href="../">Lan hồ điệp giả</a> › {m["c"].capitalize()}</nav>
<div class="ct"><img src="../img/m{i:02d}.jpg?v=2" alt="{e(ten)}, {e(thuong(m["b"]))}" width="892" height="984"><div>
<div class="code">{m["c"]} · {e(m["n"])}</div><h1>{e(ten)}</h1><div class="gia">{tien(m["g"])}</div><p class="sub" style="margin:4px 0 14px">Giá gồm cành lan và bình. Giao toàn quốc 2-3 ngày, phí ship 30.000đ.</p>
<p>{e(mt)}</p>
<dl class="tt"><dt>Màu hoa</dt><dd>{e(m["h"])}</dd><dt>Số cành</dt><dd>{m["s"]} cành</dd><dt>Kèm theo</dt><dd>{e(m["b"])}</dd><dt>Hợp đặt</dt><dd>{e(m["d"])}</dd><dt>Chất liệu hoa</dt><dd>Lụa</dd><dt>Đặt cọc</dt><dd>{tien(m["o"])}</dd><dt>Trả khi nhận</dt><dd>{tien(m["g"] - m["o"] + 30000)} (đã gồm ship)</dd></dl>
<p style="margin:18px 0 10px"><a class="btn w" href="../?mau={m["k"]}">Đặt cọc mẫu này</a></p>
<p class="sub">Ảnh phối cảnh minh họa, hàng thực tế có thể chênh nhẹ về dáng cành và sắc hoa. Hàng hư, thiếu cành, sai mẫu: báo ngay khi nhận kèm ảnh, shop gửi bù hoặc đổi mới miễn phí. Tiền cọc không hoàn lại nếu bạn đổi ý. <a class="link" href="../chinh-sach-doi-tra/">Chính sách đổi trả</a></p></div></div>
<section style="padding:24px 0 0"><h2 style="font-size:26px;margin:0 0 16px">Mẫu gần giống</h2><div class="grid">{goi_y}</div></section>"""
    ld = {'@context': 'https://schema.org', '@type': 'Product', 'name': f'{ten}, {m["c"].capitalize()}', 'sku': m['k'], 'image': anh, 'description': mt, 'color': m['h'], 'material': 'Lụa', 'brand': {'@type': 'Brand', 'name': 'Shop PALTAL'},
          'offers': {'@type': 'Offer', 'url': url, 'price': m['g'], 'priceCurrency': 'VND', 'availability': 'https://schema.org/InStock', 'itemCondition': 'https://schema.org/NewCondition', 'seller': {'@type': 'Organization', 'name': 'Shop PALTAL'}, 'hasMerchantReturnPolicy': DT,
                     'shippingDetails': {'@type': 'OfferShippingDetails', 'shippingRate': {'@type': 'MonetaryAmount', 'value': 30000, 'currency': 'VND'}, 'shippingDestination': {'@type': 'DefinedRegion', 'addressCountry': 'VN'}, 'deliveryTime': {'@type': 'ShippingDeliveryTime', 'handlingTime': {'@type': 'QuantitativeValue', 'minValue': 0, 'maxValue': 1, 'unitCode': 'DAY'}, 'transitTime': {'@type': 'QuantitativeValue', 'minValue': 2, 'maxValue': 2, 'unitCode': 'DAY'}}}}}
    vc = '<script>lanFb("ViewContent",{content_ids:["' + m['k'] + '"],value:' + str(m['g']) + '});</script>'
    trang(f'mau-{i:02d}', f'{ten}, {m["c"].capitalize()} – {tien(m["g"])}', f'{mt} Giá {tien(m["g"])}, giao toàn quốc.', anh, than, ld, vc)
cs = """<nav class="duong"><a href="../">Lan hồ điệp giả</a> › Chính sách đổi trả và giao hàng</nav>
<article class="cs"><h1 style="font-size:34px;margin:0 0 8px">Chính sách đổi trả và giao hàng</h1><p class="sub">Áp dụng cho các bộ lan hồ điệp giả của Hộ kinh doanh Shop PALTAL, từ ngày 02/01/2027.</p>
<h2>1. Hàng hư, thiếu cành hoặc sai mẫu</h2><p>Bạn mở hàng kiểm tra và <b>báo shop ngay khi nhận</b>, chậm nhất trong <b>24 giờ</b>, kèm ảnh chụp rõ chỗ lỗi và mã đơn. Shop gửi bù hoặc đổi mới <b>miễn phí</b>, bạn không trả thêm phí ship. Nếu không còn hàng để đổi, shop hoàn lại toàn bộ số tiền bạn đã trả.</p>
<h2>2. Bạn đổi ý sau khi đặt cọc</h2><p><b>Tiền cọc không hoàn lại</b>, kể cả khi hàng chưa gửi đi hoặc đã gửi đi. Bạn xem kỹ mẫu, số cành và giá trước khi chuyển cọc giúp shop.</p>
<h2>3. Hàng đúng mẫu nhưng bạn không thích</h2><p>Bạn được <b>đổi sang mẫu khác</b> trong 3 ngày nếu hàng còn nguyên, chưa cắm và chưa uốn cành. Bạn chịu phí ship hai chiều và phần chênh lệch giá. Trường hợp này shop không hoàn tiền.</p>
<h2>4. Cách yêu cầu đổi hàng</h2><p>Nhắn <a href="https://zalo.me/0918203603" rel="noopener">Zalo 0918 203 603</a>, kèm mã đơn và ảnh sản phẩm. Shop sẽ hướng dẫn địa chỉ gửi hàng.</p>
<h2>5. Giao hàng và thanh toán</h2><ul><li>Giao toàn quốc, phí ship 30.000đ mỗi đơn.</li><li>Thời gian giao dự kiến 2-3 ngày sau khi shop xác nhận đơn.</li><li>Bạn chuyển khoản tiền cọc khi đặt. Phần còn lại và phí ship trả cho người giao khi nhận hàng.</li><li>Bạn được kiểm tra hàng trước khi trả phần còn lại.</li></ul>
<h2>6. Liên hệ</h2><p>Hộ kinh doanh Shop PALTAL, 21 QL13, Khu phố Hưng Long, Phường Chơn Thành, TP Đồng Nai. Điện thoại 0918 203 603.</p></article>"""
trang('chinh-sach-doi-tra', 'Chính sách đổi trả và giao hàng – Lan Hồ Điệp Giả, Shop PALTAL', 'Hàng hư, thiếu, sai mẫu báo ngay khi nhận để đổi mới miễn phí. Giao toàn quốc 2-3 ngày, phí ship 30.000đ. Quy định về tiền cọc và đổi mẫu.', U + 'img/m10.jpg', cs, {'@context': 'https://schema.org', '@type': 'WebPage', 'name': 'Chính sách đổi trả và giao hàng', 'url': U + 'chinh-sach-doi-tra/'})

bm = """<nav class="duong"><a href="../">Lan hồ điệp giả</a> › Chính sách bảo mật</nav>
<article class="cs"><h1 style="font-size:34px;margin:0 0 8px">Chính sách bảo mật thông tin</h1><p class="sub">Áp dụng cho trang đặt lan hồ điệp giả của Hộ kinh doanh Shop PALTAL, từ ngày 02/01/2027.</p>
<h2>1. Thông tin shop thu thập</h2><p>Khi bạn đặt hàng: tên người nhận, số điện thoại, địa chỉ nhận hàng và ghi chú. Shop chỉ thu những gì cần để giao hàng.</p>
<h2>2. Dùng thông tin để làm gì</h2><ul><li>Xác nhận đơn, liên hệ khi cần và giao hàng đến bạn.</li><li>Gửi tên, số điện thoại và địa chỉ cho xưởng hoa để xưởng giao hàng và thu phần tiền còn lại.</li><li>Giải quyết đổi trả, khiếu nại.</li></ul>
<p>Shop không bán hay cho thuê thông tin của bạn.</p>
<h2>3. Cookie và công cụ đo lường</h2><p>Trang dùng Meta Pixel của Facebook để đo hiệu quả quảng cáo, ví dụ biết có bao nhiêu người xem mẫu hoặc đặt hàng sau khi thấy quảng cáo. Công cụ này có thể dùng cookie trên trình duyệt của bạn. Trình duyệt cũng ghi lại bạn đến từ quảng cáo hay bài đăng nào để shop biết kênh nào hiệu quả. Shop không gửi số điện thoại hay địa chỉ của bạn cho Facebook. Bạn có thể xóa cookie hoặc chặn cookie bên thứ ba trong cài đặt trình duyệt.</p>
<h2>4. Lưu trữ</h2><p>Thông tin đơn hàng được lưu trên Google Sheets của shop, chỉ chủ shop xem được, và giữ trong thời gian cần cho việc giao hàng, đổi trả và sổ sách kinh doanh.</p>
<h2>5. Quyền của bạn</h2><p>Bạn có thể yêu cầu xem, sửa hoặc xóa thông tin đơn hàng của mình bằng cách nhắn <a href="https://zalo.me/0918203603" rel="noopener">Zalo 0918 203 603</a> kèm mã đơn.</p>
<h2>6. Liên hệ</h2><p>Hộ kinh doanh Shop PALTAL, 21 QL13, Khu phố Hưng Long, Phường Chơn Thành, TP Đồng Nai. Điện thoại 0918 203 603.</p></article>"""
trang('chinh-sach-bao-mat', 'Chính sách bảo mật – Lan Hồ Điệp Giả, Shop PALTAL', 'Shop PALTAL thu thập tên, số điện thoại, địa chỉ để giao hàng; không bán thông tin khách. Trang dùng Meta Pixel để đo quảng cáo.', f'{U}img/m10.jpg', bm, {'@context': 'https://schema.org', '@type': 'WebPage', 'name': 'Chính sách bảo mật', 'url': f'{U}chinh-sach-bao-mat/'})

nay = datetime.date.today().isoformat()
q = G/'sitemap.xml'; x = q.read_text(encoding='utf8')
x = re.sub(r'<url><loc>[^<]*/lan/[^<]+</loc>.*?</url>\n?', '', x, flags=re.S)
x = mot(r'(?<=/lan/</loc><lastmod>)[\d-]+', nay, x)
them = ''.join(f'<url><loc>{U}mau-{i:02d}/</loc><lastmod>{nay}</lastmod><image:image><image:loc>{U}img/m{i:02d}.jpg</image:loc></image:image></url>\n' for i in range(1, len(MAU)+1)) + f'<url><loc>{U}chinh-sach-doi-tra/</loc><lastmod>{nay}</lastmod></url>\n<url><loc>{U}chinh-sach-bao-mat/</loc><lastmod>{nay}</lastmod></url>\n'
x = x.replace('</urlset>', them + '</urlset>'); q.write_text(x, encoding='utf8')
print('Xong:', len(MAU), 'mẫu,', tien(lo), '-', tien(hi))

# 7. Tệp khai báo sản phẩm cho Google Merchant Center (Google tự đọc theo lịch) và nhãn "ảnh tạo bằng AI" trong ảnh (Google bắt buộc)
XMP = ('<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/">'
       '<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>').encode()
muc = []
for i, m in enumerate(MAU, 1):
    f = G/f'lan/img/m{i:02d}.jpg'; b = f.read_bytes()
    if b'trainedAlgorithmicMedia' not in b:
        assert b[:2] == b'\xff\xd8'
        ph = b'http://ns.adobe.com/xap/1.0/\x00' + XMP
        vt = 2 + (2 + int.from_bytes(b[4:6], 'big') if b[2:4] == b'\xff\xe0' else 0)
        f.write_bytes(b[:vt] + b'\xff\xe1' + (len(ph)+2).to_bytes(2, 'big') + ph + b[vt:])
    ai = '<g:digital_source_type>trained_algorithmic_media</g:digital_source_type>'
    ten = f'Bộ lan hồ điệp giả {m["s"]} cành {thuong(m["h"])}, {thuong(m["b"])} - {m["c"].capitalize()}'[:150]
    mt = f'Bộ tự cắm gồm {m["s"]} cành lan hồ điệp lụa màu {thuong(m["h"])} và {thuong(m["b"])}. Hợp đặt: {thuong(m["d"])}. Bạn tự cắm tại nhà, không cần tưới. Đặt cọc {tien(m["o"])} khi đặt hàng, phần còn lại trả khi nhận hàng. Ảnh phối cảnh minh họa.'
    muc.append(f'<item><g:id>LAN-{m["k"]}</g:id><g:structured_title>{ai}<g:content>{e(ten)}</g:content></g:structured_title><g:structured_description>{ai}<g:content>{e(mt)}</g:content></g:structured_description>'
      f'<g:link>{U}mau-{i:02d}/</g:link><g:image_link>{U}img/m{i:02d}.jpg</g:image_link><g:availability>in_stock</g:availability><g:price>{m["g"]} VND</g:price><g:condition>new</g:condition><g:brand>Shop PALTAL</g:brand><g:identifier_exists>no</g:identifier_exists>'
      f'<g:google_product_category>Home &amp; Garden &gt; Decor &gt; Artificial Flora</g:google_product_category><g:product_type>Lan hồ điệp giả &gt; {m["s"]} cành</g:product_type><g:color>{e(m["h"].split(",")[0][:40])}</g:color><g:material>Lụa</g:material>'
      f'<g:shipping><g:country>VN</g:country><g:price>30000 VND</g:price></g:shipping></item>')
(G/'lan/google.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Lan Hồ Điệp Giả - Shop PALTAL</title><link>' + U + '</link><description>Bộ lan hồ điệp giả tự cắm</description>\n' + '\n'.join(muc) + '\n</channel></rss>\n', encoding='utf8')
print('Đã tạo lan/google.xml')
