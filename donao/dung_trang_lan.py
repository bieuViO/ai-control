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
    f'<div class="in"><div class="code">{m["c"]}</div><h3>{e(m["n"])}</h3><p class="sub" style="margin:0">Màu {e(m["h"].lower())}, {m["s"]} cành, kèm {e(m["b"][0].lower()+m["b"][1:])}. Hợp đặt: {e(m["d"][0].lower()+m["d"][1:])}.</p>'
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
QA = [
 ('Mua chậu lan hồ điệp giả ở đâu, có giao toàn quốc không?', 'Shop PALTAL (21 QL13, Khu phố Hưng Long, Phường Chơn Thành, TP Đồng Nai) nhận đặt online ngay trên trang này và giao toàn quốc, phí ship 30.000đ. Zalo tư vấn: 0918 203 603.'),
 ('Giá chậu lan hồ điệp giả bao nhiêu?', f'Từ {tien(lo)} đến {tien(hi)} tùy số cành và loại bình, giá đã gồm cả cành lan và bình. Mẫu rẻ nhất là {R["c"].capitalize()}, {R["s"]} cành, {tien(lo)}. Bạn chỉ đặt cọc một phần, phần còn lại trả khi nhận hàng.'),
 ('Chậu lan hồ điệp giả gồm những gì?', 'Mỗi bộ gồm bình hoặc chậu và đủ số cành lan hồ điệp lụa như mô tả của mẫu đó. Bạn tự cắm tại nhà. Bộ không kèm mút xốp cắm hoa.'),
 ('Tự cắm chậu lan hồ điệp giả như thế nào?', 'Có 4 bước. Một, đặt mút xốp vào lòng bình, chèn chặt để cành không lung lay. Hai, cắm cành cao nhất vào giữa, hoa quay ra trước. Ba, cắm các cành còn lại sang hai bên, thấp hơn một chút. Bốn, uốn nhẹ cọng cho hoa rủ tự nhiên rồi chỉnh từng cánh hoa.'),
 ('Nên chọn lan hồ điệp giả hay lan thật để trưng Tết?', 'Lan thật có vẻ đẹp tự nhiên nhưng cần chăm và sẽ tàn. Lan giả bằng lụa không cần tưới, không tàn, cất đi có thể trưng lại dịp sau, hợp nhà bận rộn, văn phòng và quán. Mẫu trưng Tết của shop là Mẫu 05 (túi phúc vàng) và Mẫu 13 (túi phúc đỏ).'),
 ('Lan hồ điệp lụa có cần tưới nước không?', 'Không. Hoa lụa không cần tưới, không héo. Khi bám bụi, dùng chổi mềm quét nhẹ và để hoa xa nắng gắt cho màu bền hơn.'),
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
            'offers': {'@type': 'Offer', 'price': m['g'], 'priceCurrency': 'VND', 'availability': 'https://schema.org/InStock', 'url': U + '#mau'}}} for i, m in enumerate(MAU, 1)]
s = s[:m0.start(1)] + json.dumps(D, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + s[m0.end(1):]

# 5. Giá thấp nhất trong tiêu đề và mô tả
dau, sau = s.split('<script type="application/ld+json">', 1)
dau = re.sub(r'([Tt])ừ \d+k', lambda m: m[1] + 'ừ ' + k, dau); dau = re.sub(r'từ [\d.]+đ', 'từ ' + tien(lo), dau); dau = re.sub(r'content="\d+ mẫu', f'content="{len(MAU)} mẫu', dau)
s = dau + '<script type="application/ld+json">' + sau
p.write_text(s, encoding='utf8')

q = G/'sitemap.xml'; x = q.read_text(encoding='utf8')
x = mot(r'(?<=/lan/</loc><lastmod>)[\d-]+', datetime.date.today().isoformat(), x); q.write_text(x, encoding='utf8')
print('Xong:', len(MAU), 'mẫu,', tien(lo), '-', tien(hi))
