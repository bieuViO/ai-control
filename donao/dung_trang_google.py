#!/usr/bin/env python3
"""Dựng 3 trang phụ cho Google + ảnh tên tiếng Việt + sitemap. Chạy lại khi thêm mẫu áo, đổi bảng size hoặc đổi tên miền:
   python3 donao/dung_trang_google.py      (cần node và Pillow)
Không ghi giá, không nêu tên xưởng hay mã mẫu trên trang (anh Biểu yêu cầu)."""
import json, os, re, subprocess, unicodedata, datetime
from html import escape as h
from PIL import Image
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); AO = GOC + '/ao'
WEB = 'https://bieuvio.github.io/ai-control/'          # mua tên miền riêng thì đổi ở đây (và trong ao/index.html)
NGAY = datetime.date.today().isoformat()
src = open(AO + '/index.html', encoding='utf8').read()
def lay(ten):
    i = src.index('var %s=[' % ten) + len(ten) + 5; j = src.index('];', i) + 1
    return json.loads(subprocess.run(['node', '-e', 'console.log(JSON.stringify(eval(require("fs").readFileSync(0,"utf8"))))'], input=src[i:j], capture_output=True, text=True, check=True).stdout)
MAU, SZ = lay('MAKAN'), lay('SZ')
def slug(t):
    t = unicodedata.normalize('NFD', t.lower().replace('đ', 'd')); return re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in t if not unicodedata.combining(c))).strip('-')

# ---------- ảnh: tên file tiếng Việt không dấu, nhẹ ----------
os.makedirs(AO + '/anh', exist_ok=True); da = set()
for m in MAU:
    t = 'ao-the-thao-gia-dinh-' + slug(m['name']); assert t not in da, t; da.add(t); m['anh'] = t + '.jpg'
    if not os.path.exists(AO + '/anh/' + m['anh']): Image.open(AO + '/makan/' + m['code'] + '.jpg').convert('RGB').resize((600, 600), Image.LANCZOS).save(AO + '/anh/' + m['anh'], quality=80, optimize=True, progressive=True)

CSS = """*{box-sizing:border-box}html,body{margin:0}body{font:16px/1.6 'Be Vietnam Pro',system-ui,sans-serif;color:#16243A;background:#EEF4FC}
a{color:#0E2440}.in{max-width:1080px;margin:0 auto;padding:0 16px}header{background:#0E2440;color:#fff}.tren{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px}
.tren a{color:#E9CF86;font-weight:800;text-decoration:none;font-size:18px}.tren a+a{font-size:15px;border:1.5px solid #E9CF86;border-radius:999px;padding:9px 16px;white-space:nowrap}
.dau{padding:22px 0 30px}h1{font:800 clamp(28px,5.4vw,44px)/1.2 'Playfair Display',Georgia,serif;margin:0 0 10px;text-wrap:balance}.dau p{margin:0;max-width:62ch;color:#DCE6F5;font-size:17px}
h2{font:800 25px/1.3 'Playfair Display',Georgia,serif;margin:36px 0 12px}main p{max-width:68ch}
.nut{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 26px;border-radius:999px;background:linear-gradient(120deg,#E9CF86,#B8902F);color:#0E2440;font-weight:800;text-decoration:none;margin-top:18px}
.mau{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 0;padding:0;list-style:none}.mau a{display:block;padding:9px 15px;border-radius:999px;background:#fff;border:1px solid #D3DFF0;text-decoration:none;font-weight:600;font-size:15px}
.o{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:14px}.o a{display:block;background:#fff;border:1px solid #D3DFF0;border-radius:14px;overflow:hidden;text-decoration:none}.o a:hover{border-color:#B8902F}
.o img{display:block;width:100%;height:auto}.o b{display:block;padding:10px 12px 2px;font-size:15px;line-height:1.35}.o span{display:block;padding:0 12px 12px;font-size:14px;color:#1E4C96}
.the{background:#fff;border:1px solid #D3DFF0;border-radius:16px;padding:6px 18px}.the div{padding:13px 0;border-top:1px solid #E3EBF6}.the div:first-child{border:0}.the b{display:block}
.anhto{display:block;width:100%;height:auto;border-radius:16px;margin-top:24px}table{width:100%;max-width:560px;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden}th{background:#0E2440;color:#fff;text-align:left;font-size:15px}th,td{padding:11px 16px}td{border-top:1px solid #E3EBF6}td:nth-child(2){font-weight:800;font-size:18px}
footer{margin-top:44px;background:#0E2440;color:#DCE6F5;padding:26px 0 32px;font-size:15px}footer a{color:#fff;display:inline-block;padding:8px 14px 8px 0}footer p{margin:10px 0 0}img{-webkit-touch-callout:none;-webkit-user-drag:none}:focus-visible{outline:3px solid #1E4FD8;outline-offset:2px}"""
SHOP = {"@type": "ClothingStore", "@id": WEB + "ao/#shop", "name": "Tự thiết kế áo - Shop PALTAL", "legalName": "Hộ kinh doanh Shop PALTAL", "url": WEB + "ao/", "image": WEB + "ao/anh/" + MAU[0]['anh'], "telephone": "+84918203603",
        "address": {"@type": "PostalAddress", "streetAddress": "21 QL13, Khu phố Hưng Long, Phường Chơn Thành", "addressLocality": "Đồng Nai", "addressCountry": "VN"},
        "openingHoursSpecification": {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "opens": "07:00", "closes": "21:00"},
        "sameAs": ["https://www.facebook.com/profile.php?id=61597488775313"]}
TRANG = [('mau-ao-the-thao-gia-dinh', 'Mẫu áo thể thao gia đình'), ('ao-thun-cotton-gia-dinh', 'Áo thun cotton gia đình'), ('bang-size-ao-gia-dinh', 'Bảng size theo số ký')]
def trang(d, ten, tieu, mota, h1, dan, than, anh, nut=('../', 'Thiết kế áo ngay'), them=()):
    u = WEB + 'ao/' + d + '/'
    ld = {"@context": "https://schema.org", "@graph": [SHOP, {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Tự thiết kế áo gia đình", "item": WEB + "ao/"}, {"@type": "ListItem", "position": 2, "name": ten, "item": u}]}] + list(them)}
    os.makedirs(AO + '/' + d, exist_ok=True); assert len(tieu) <= 62 and len(mota) <= 165, (len(tieu), len(mota))
    open(AO + '/' + d + '/index.html', 'w', encoding='utf8').write(f'''<!doctype html>
<html lang="vi">
<head>
<!-- Tệp tự tạo bằng donao/dung_trang_google.py, đừng sửa tay -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{h(tieu)}</title>
<meta name="description" content="{h(mota)}">
<link rel="canonical" href="{u}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:locale" content="vi_VN"><meta property="og:title" content="{h(tieu)}"><meta property="og:description" content="{h(mota)}"><meta property="og:image" content="{WEB}ao/{anh}">
<link rel="icon" href="../../icon-192.png"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;800&family=Playfair+Display:wght@800&display=swap">
<style>{CSS}</style>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body>
<header><div class="in"><div class="tren"><a href="../">Tự Thiết Kế Áo</a><a href="https://zalo.me/0918203603" target="_blank" rel="noopener">Nhắn Zalo</a></div>
<div class="dau"><h1>{h1}</h1><p>{dan}</p><a class="nut" href="{nut[0]}">{nut[1]}</a></div></div></header>
<main class="in">
{than}
</main>
<footer><div class="in"><a href="../">Tự thiết kế áo gia đình</a>{''.join(f'<a href="../{x}/">{t}</a>' for x, t in TRANG if x != d)}<a href="../ctv/">Làm affiliate (cộng tác viên)</a>
<p>Hộ kinh doanh Shop PALTAL, 21 QL13, Khu phố Hưng Long, Phường Chơn Thành, TP Đồng Nai. Mở cửa 7h-21h mỗi ngày. Zalo 0918 203 603.</p></div></footer>
<script>['contextmenu','dragstart'].forEach(function(e){{document.addEventListener(e,function(v){{if(v.target.tagName==='IMG')v.preventDefault();}});}});</script>
</body>
</html>
''')
hoi = lambda L: '<div class="the">' + ''.join(f'<div><b>{a}</b>{b}</div>' for a, b in L) + '</div>'

# ---------- 1. mẫu áo thể thao ----------
NHOM = [('xd', 'xanh dương, xanh than'), ('do', 'đỏ'), ('tr', 'trắng, kem'), ('de', 'đen'), ('xl', 'xanh lá, xanh rêu'), ('ho', 'hồng, tím'), ('va', 'vàng')]
assert {m['g'] for m in MAU} <= {k for k, _ in NHOM}
n = 0; than = '<ul class="mau">' + ''.join(f'<li><a href="#{k}">Màu {t}</a></li>' for k, t in NHOM) + '</ul>'
for k, t in NHOM:
    L = [m for m in MAU if m['g'] == k]; than += f'\n<h2 id="{k}">Áo thể thao gia đình màu {t} ({len(L)} mẫu)</h2>\n<div class="o">'
    for m in L:
        n += 1; than += f'''\n<a href="../?ao={m['code'][2:]}"><img src="../anh/{m['anh']}" alt="Áo thể thao gia đình {h(m['name'].lower())}, bộ áo và quần in tên số" width="600" height="600"{'' if n < 5 else ' loading="lazy"'} decoding="async"><b>{h(m['name'])}</b><span>Sửa mẫu này</span></a>'''
    than += '\n</div>'
than += '\n<h2>Trước khi chọn mẫu</h2>' + hoi([('Mẫu có đổi màu được không?', 'Được. Bạn đổi màu thân áo, tay áo, cổ áo, quần và sọc. Áo hiện màu mới ngay trên màn hình.'),
    ('In tên và số riêng cho từng người được không?', 'Được. Mỗi người một tên, một số, một size, in sau lưng áo.'), ('Đặt ít nhất mấy bộ?', 'Từ 3 bộ mỗi mẫu, gồm áo và quần. Người lớn và trẻ em đặt chung một đơn.'),
    ('Bao lâu nhận được áo?', 'Từ 2-5 ngày, tùy số lượng áo và nơi nhận. Giao tận nhà toàn quốc.'), ('Chọn size thế nào?', 'Chọn theo số ký người mặc, xem <a href="../bang-size-ao-gia-dinh/">bảng size áo gia đình</a>.')])
trang(TRANG[0][0], TRANG[0][1], f'{len(MAU)} mẫu áo thể thao gia đình in tên số, đổi được màu', f'{len(MAU)} mẫu bộ áo quần thể thao cho cả nhà, xếp theo màu. Bấm một mẫu để đổi màu, in tên và số từng người. Đặt từ 3 bộ, giao toàn quốc.',
      f'{len(MAU)} mẫu áo thể thao gia đình in tên số', 'Mỗi mẫu là một bộ áo và quần. Bấm mẫu bạn thích để đổi màu, gõ tên, chọn size rồi xem áo ngay trên màn hình.', than, 'anh/' + MAU[2]['anh'])

# ---------- 2. áo thun cotton ----------
than = '<img class="anhto" src="../cotton2.jpg?v=2" alt="Áo thun cotton gia đình: sọc ngang xanh navy, trơn xanh rêu, caro đỏ đô" width="1200" height="750">' + '\n<h2>6 kiểu vải để chọn</h2>' + hoi([
    ('Thun trơn', 'Một màu, dễ đưa hình và chữ lên.'), ('Sọc ngang, sọc đứng, sọc chéo', 'Đổi được màu nền và màu sọc.'), ('Caro', 'Hợp áo đôi, áo cả nhà đi chơi.'), ('Chấm bi', 'Đổi được màu nền và màu chấm.')]) + '\n<h2>Cách tự làm áo thun cotton</h2>' + hoi([
    ('1. Chọn kiểu vải và màu', 'Đổi màu thân áo, tay áo, cổ và viền theo ý bạn.'), ('2. Thêm hình và chữ', 'Chọn hình từ điện thoại, kéo tới chỗ bạn thích, xóa nền trắng nếu cần. Thêm chữ chung cho cả nhà.'),
    ('3. Gõ tên, chọn size', 'Tên từng người in sau lưng áo. Size chọn theo số ký, xem <a href="../bang-size-ao-gia-dinh/">bảng size</a>.')]) + '\n<h2>Lưu ý</h2>' + hoi([
    ('Đặt ít nhất mấy áo?', 'Từ 3 áo, mỗi người một size.'), ('Hình nào in được?', 'Hình bạn chụp, bạn vẽ hoặc được phép dùng. Shop không in logo hay nhân vật của người khác.'), ('Màu có giống trên màn hình không?', 'Màu và kiểu vải trên màn hình để tham khảo, shop xác nhận lại trước khi may.')])
trang(TRANG[1][0], TRANG[1][1], 'Áo thun cotton gia đình in hình, in tên theo ý bạn', 'Tự làm áo thun cotton cho cả nhà: thun trơn, sọc, caro, chấm bi. Đổi màu, đưa hình của bạn lên áo, in tên từng người. Đặt từ 3 áo, giao toàn quốc.',
      'Áo thun cotton gia đình, in hình của bạn', 'Mặc nhà, đi chơi, áo đôi hay áo cả nhà. Chọn vải, đổi màu, thêm hình rồi xem áo ngay trên màn hình.', than, 'cotton2.jpg', ('../?ao=cotton', 'Tự làm áo cotton'))

# ---------- 3. bảng size ----------
be = [r for r in SZ if r[0].isdigit()]; lon = [r for r in SZ if not r[0].isdigit()]
bang = lambda L, t: f'<table><thead><tr><th>Số ký {t}</th><th>Size</th></tr></thead><tbody>' + ''.join(f'<tr><td>{b.replace("-", " - ")} kg</td><td>{a}</td></tr>' for a, b in L) + '</tbody></table>'
than = f'<h2>Size số, {be[0][1].split("-")[0]} - {be[-1][1].split("-")[1]} kg</h2>\n{bang(be, "người mặc")}\n<h2>Size chữ, {lon[0][1].split("-")[0]} - {lon[-1][1].split("-")[1]} kg</h2>\n{bang(lon, "người mặc")}\n<h2>Cách chọn cho đúng</h2>' + hoi([
    ('Cân từng người trước khi đặt', 'Tìm số ký trong bảng, size nằm cùng hàng. Nam, nữ và trẻ em dùng chung bảng này.'),
    ('Người cao gầy, bụng to hoặc thích mặc rộng', 'Nhắn số ký và chiều cao qua Zalo 0918 203 603, shop tư vấn size cho từng người.'),
    ('Đặt cho cả nhà', 'Mỗi người chọn một size riêng trong cùng một đơn. Số ký được gửi kèm cho nơi may để cắt đúng cỡ.'), ('Lỡ chọn sai size', 'Áo chưa vào may thì bạn tự sửa được ở mục Tra cứu đơn hàng trên trang thiết kế.')])
trang(TRANG[2][0], TRANG[2][1], f'Bảng size áo gia đình theo số ký, từ {SZ[0][1].split("-")[0]} đến {SZ[-1][1].split("-")[1]} kg', f'Bảng size áo gia đình theo cân nặng cho bố, mẹ và bé, từ {SZ[0][1].split("-")[0]} đến {SZ[-1][1].split("-")[1]} kg. Tìm số ký là biết size, kèm cách chọn khi phân vân.',
      'Bảng size áo gia đình theo số ký', 'Tìm số ký người mặc là ra size. Dùng chung cho áo thể thao và áo thun cotton của shop.', than, 'anh/' + MAU[2]['anh'])

# ---------- sơ đồ trang ----------
dong = lambda u, anh='': f'<url><loc>{WEB}{u}</loc><lastmod>{NGAY}</lastmod>{anh}</url>'
anh = ''.join(f'<image:image><image:loc>{WEB}ao/anh/{m["anh"]}</image:loc></image:image>' for m in MAU)
# trang lan do chat khác quản lý: giữ nguyên dòng của trang đó. Trang affiliate đưa lên Google từ 01/01/2027 (Biểu muốn người tìm bằng AI thấy trang đăng ký).
cu = open(GOC + '/sitemap.xml', encoding='utf8').read() if os.path.exists(GOC + '/sitemap.xml') else ''; LAN = '\n'.join(re.findall(r'<url><loc>[^<]*/lan/[^<]*</loc>.*?</url>', cu, re.S) or [dong('lan/')])
open(GOC + '/sitemap.xml', 'w', encoding='utf8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + '\n'.join([dong('ao/'), dong('ao/' + TRANG[0][0] + '/', anh), dong('ao/' + TRANG[1][0] + '/'), dong('ao/' + TRANG[2][0] + '/'), dong('ao/ctv/'), LAN]) + '\n</urlset>\n')
json.dump(SHOP, open('/tmp/shop.json', 'w'), ensure_ascii=False)
print(len(MAU), 'mẫu;', NGAY)
