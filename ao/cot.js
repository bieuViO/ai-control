/* Áo thun cotton: khách đưa hình của mình lên áo, gõ chữ, rồi gửi shop báo giá qua Zalo.
   Chưa có giá cotton nên không nhận cọc ở đây. Hình khách chọn chỉ nằm trong trình duyệt, trang không tải lên đâu cả.
   Cần window.VBC = {lop, bo, font} do index.html cấp. */
(function(){
var W=940,H=1076,Z='0918 203 603',ZL='https://zalo.me/0918203603';
var MAU=[['Trắng','#FFFFFF'],['Kem','#F2EADC'],['Xám','#B9BCC2'],['Đen','#1E1F22'],['Xanh navy','#1F2F57'],['Xanh biển','#3F7FB8'],['Xanh rêu','#4E5B40'],['Nâu','#70543F'],['Đỏ đô','#7B1E2B'],['Hồng phấn','#EBC3C8']];
var CHU=[['Đen','#17181A'],['Trắng','#FFFFFF'],['Navy','#14284E'],['Đỏ','#C51F28'],['Vàng','#E3A514'],['Hồng','#D9427F']];
var S={mau:1,mat:'f',f:{hinh:null,chu:null},b:{hinh:null,chu:null},chon:null,can:''},vai={},nhuom={},box,cv,truoc;
var $=function(q){return box.querySelector(q);},esc=function(t){return String(t).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
var CSS='.cotw{position:fixed;inset:0;z-index:900;background:#F4EFE6;overflow-y:auto;overscroll-behavior:contain;color:#16243A}.cotw[hidden]{display:none}'+
'.cot-h{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 16px;background:#0E2440;color:#fff}.cot-h b{font-size:18px}.cot-h button{min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#fff;color:#0E2440;font:inherit;font-weight:800;cursor:pointer}'+
'.cot-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:24px;max-width:1120px;margin:0 auto;padding:18px 16px 40px}.cot-a{position:sticky;top:78px;align-self:start;text-align:center}.cot-a canvas{display:block;width:min(100%,calc((100vh - 190px)*.8736));margin:0 auto;border-radius:18px;background:#E6DDCF}'+
'.cot-m{display:inline-flex;gap:6px;margin-top:10px;padding:4px;border-radius:999px;background:#E3D9C8}.cot-m button{min-height:44px;padding:0 18px;border:0;border-radius:999px;background:none;color:#3B3226;font:inherit;font-weight:700;cursor:pointer}.cot-m .on{background:#0E2440;color:#fff}'+
'.cot-b{background:#fff;border:1px solid #E3D6BF;border-radius:16px;padding:14px 16px;margin-bottom:12px}.cot-b h3{display:flex;align-items:center;gap:9px;margin:0 0 10px;font-size:18px;color:#0E2440}.cot-b h3 i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:#B8902F;color:#fff;font-style:normal;font-size:15px}.cot-b h3 small{font-weight:600;color:#5C4520;font-size:14px}'+
'.cot-c{display:flex;flex-wrap:wrap;gap:8px}.cot-c button{width:44px;height:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #A79B86;cursor:pointer}.cot-c .on{box-shadow:0 0 0 3px #B8902F}'+
'.cot-n{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;padding:0 14px;box-sizing:border-box;border:2px solid #0E2440;border-radius:14px;background:#fff;color:#0E2440;font:inherit;font-size:16px;font-weight:800;cursor:pointer;text-align:center;text-decoration:none}.cot-n.v{border-color:#B8902F;background:linear-gradient(135deg,#E9CF86,#B8902F)}.cot-n.d{border-style:dashed;background:#FBF6EC;min-height:72px}.cot-n input{position:absolute;width:1px;height:1px;opacity:0}.cot-n:focus-within,.cotw button:focus-visible{outline:3px solid #1D4FA5;outline-offset:2px}'+
'.cot-r{display:flex;align-items:center;gap:10px;margin-top:10px;font-weight:700;font-size:15px}.cot-r input[type=range]{flex:1;min-width:0;height:44px;accent-color:#B8902F}.cot-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.cot-2 .cot-n{min-height:46px;font-size:15px;border-width:1.5px}.cot-n[aria-pressed=true]{background:#0E2440;color:#fff}'+
'.cot-i{width:100%;min-height:50px;box-sizing:border-box;padding:8px 14px;border:1.5px solid #A79B86;border-radius:12px;background:#fff;color:#16243A;font:inherit;font-size:16px}.cot-b label.t{display:block;margin:10px 0 5px;font-weight:700;font-size:15px}.cot-p{margin:10px 0 0;font-size:14.5px;line-height:1.5;color:#4A4030}.cot-ok{margin-top:12px;padding:12px 14px;border:1.5px solid #0E6B4C;border-radius:12px;background:#EAF6F0;font-size:15.5px;line-height:1.55}.cot-ok .cot-n{margin-top:10px}.cot-e{color:#A3211A;font-weight:700}'+
'@media (max-width:820px){.cot-g{grid-template-columns:1fr;gap:12px;padding:0 12px 28px}.cot-a{top:60px;z-index:2;margin:0 -12px;padding:8px 12px;background:#F4EFE6;box-shadow:0 6px 12px -8px rgba(60,45,20,.35)}.cot-a canvas{width:min(100%,calc(40vh*.8736))}.cot-m{margin-top:6px}.cot-m button{min-height:40px}}';

function tai(m){return new Promise(function(ok,no){if(vai[m])return ok();var i=new Image();i.onload=function(){vai[m]=i;ok();};i.onerror=no;i.src='cot_'+m+'.webp';});}
function lop(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
/* nhuộm màu vải theo độ sáng tối của nếp áo */
function aoMau(m,mau){var k=m+mau;if(nhuom[k])return nhuom[k];var c=lop(W,H),x=c.getContext('2d'),d,p,i,n=parseInt(mau.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,toi=(r+g+b)/3<100,T=[],v;
  for(i=0;i<256;i++){v=Math.min(1.08,i/230);T[i]=[Math.pow(v,toi?1.6:1.25),toi?Math.max(0,v-.9)*60:0];}
  x.drawImage(vai[m],0,0);d=x.getImageData(0,0,W,H);p=d.data;for(i=0;i<p.length;i+=4){v=T[p[i]];p[i]=r*v[0]+v[1];p[i+1]=g*v[0]+v[1];p[i+2]=b*v[0]+v[1];}x.putImageData(d,0,0);return nhuom[k]=c;}
/* chữ chưa chọn màu thì tự trắng trên áo tối, đen trên áo sáng */
function chuHop(){return CHU[[3,4,5,6,7,8].indexOf(S.mau)>=0?1:0][1];}
function font(t,s){return t.f==='ao'?'700 '+s+'px AoTen,sans-serif':s+'px '+t.f+',AoTen,sans-serif';}
function khung(x,o){if(o.k==='h')return [o.w,o.w*o.a.height/o.a.width];x.font=font(o,o.s);return [x.measureText(o.t||' ').width,o.s*1.15];}
function veHinh(x,m){ /* hình và chữ ăn theo nếp vải, không tràn ra ngoài áo */
  var M=S[m];if(!M.hinh&&!(M.chu&&M.chu.t))return;var c=lop(W,H),y=c.getContext('2d'),ve=function(z){if(M.hinh){var q=khung(z,M.hinh);z.drawImage(M.hinh.a,M.hinh.x-q[0]/2,M.hinh.y-q[1]/2,q[0],q[1]);}
    if(M.chu&&M.chu.t){z.font=font(M.chu,M.chu.s);z.textAlign='center';z.textBaseline='middle';z.fillStyle=M.chu.c;z.fillText(M.chu.t,M.chu.x,M.chu.y);}};
  var g=lop(W,H),gx=g.getContext('2d');ve(gx);y.drawImage(g,0,0);y.globalCompositeOperation='multiply';y.drawImage(aoMau(m,'#FFFFFF'),0,0);y.globalCompositeOperation='destination-in';y.drawImage(g,0,0);y.drawImage(vai[m],0,0);x.drawImage(c,0,0);}
function veMat(x,m){var g=x.createRadialGradient(W/2,H*.4,80,W/2,H*.45,H*.8);g.addColorStop(0,'#F1EADF');g.addColorStop(1,'#CFC3B1');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.shadowColor='rgba(60,45,20,.35)';x.shadowBlur=34;x.shadowOffsetY=14;x.drawImage(aoMau(m,MAU[S.mau][1]),0,0);x.restore();veHinh(x,m);}
var hen=0;function ve(){if(hen)return;hen=requestAnimationFrame(function(){hen=0;if(!vai[S.mat])return;var x=cv.getContext('2d');veMat(x,S.mat);var o=S.chon&&S[S.mat][S.chon];
  if(o&&(o.k==='h'||o.t)){var q=khung(x,o);x.save();x.setLineDash([12,8]);x.lineWidth=3;x.strokeStyle='#fff';x.strokeRect(o.x-q[0]/2-8,o.y-q[1]/2-8,q[0]+16,q[1]+16);x.lineDashOffset=10;x.strokeStyle='#1D4FA5';x.strokeRect(o.x-q[0]/2-8,o.y-q[1]/2-8,q[0]+16,q[1]+16);x.restore();}
  cv.style.touchAction=S[S.mat].hinh||(S[S.mat].chu&&S[S.mat].chu.t)?'none':'pan-y';});}

/* bỏ nền trắng: loang từ mép ảnh vào, phần trắng nằm trong hình vẫn giữ */
function boNen(c){var w=c.width,h=c.height,o=lop(w,h),x=o.getContext('2d');x.drawImage(c,0,0);var d=x.getImageData(0,0,w,h),p=d.data,q=[],t=new Uint8Array(w*h),i,k,X,trang=function(k){var j=k*4;return p[j+3]<20||(p[j]>228&&p[j+1]>228&&p[j+2]>228);},cho=function(k){if(!t[k]&&trang(k)){t[k]=1;q.push(k);}};
  for(i=0;i<w;i++){cho(i);cho((h-1)*w+i);}for(i=0;i<h;i++){cho(i*w);cho(i*w+w-1);}
  while(q.length){k=q.pop();X=k%w;if(X)cho(k-1);if(X<w-1)cho(k+1);if(k>=w)cho(k-w);if(k<w*(h-1))cho(k+w);}
  for(k=0;k<t.length;k++)if(t[k])p[k*4+3]=0;
  for(k=w;k<t.length-w;k++)if(!t[k]&&(t[k-1]||t[k+1]||t[k-w]||t[k+w])){i=k*4;var s=(p[i]+p[i+1]+p[i+2])/3;if(s>170)p[i+3]=Math.round(p[i+3]*(1-(s-170)/85));}
  x.putImageData(d,0,0);return o;}
function gocTrang(c){var x=c.getContext('2d'),n=0;[[2,2],[c.width-3,2],[2,c.height-3],[c.width-3,c.height-3]].forEach(function(a){var p=x.getImageData(Math.max(0,a[0]),Math.max(0,a[1]),1,1).data;if(p[3]>240&&p[0]>228&&p[1]>228&&p[2]>228)n++;});return n>=3;}
function nhanHinh(f){if(!f)return;if(!/^image\//.test(f.type)||f.size>25e6){loi('Hình này không dùng được. Bạn chọn ảnh JPG hoặc PNG dưới 25MB.');return;}
  var u=URL.createObjectURL(f),i=new Image();i.onload=function(){var t=Math.min(1,1200/Math.max(i.naturalWidth,i.naturalHeight)),c=lop(Math.max(1,Math.round(i.naturalWidth*t)),Math.max(1,Math.round(i.naturalHeight*t)));c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);
    var nen=gocTrang(c),w=Math.min(360,430*c.width/c.height);S[S.mat].hinh={k:'h',g:c,nen:nen,a:nen?boNen(c):c,x:W/2,y:S.mat==='f'?460:430,w:w,nho:Math.max(i.naturalWidth,i.naturalHeight)<600};S.chon='hinh';man();ve();};
  i.onerror=function(){URL.revokeObjectURL(u);loi('Không mở được hình này. Bạn thử ảnh JPG hoặc PNG.');};i.src=u;}
function loi(t){var e=$('#cotE');if(e)e.textContent=t||'';}

function man(){var M=S[S.mat],h=M.hinh,c=M.chu,F=window.VBC.font,v='';
  v+='<section class="cot-b"><h3><i>1</i>Chọn màu áo <small>'+MAU[S.mau][0]+'</small></h3><div class="cot-c">'+MAU.map(function(m,i){return '<button type="button" data-c="mau" data-v="'+i+'" class="'+(i===S.mau?'on':'')+'" aria-pressed="'+(i===S.mau)+'" aria-label="'+m[0]+'" title="'+m[0]+'" style="background:'+m[1]+'"></button>';}).join('')+'</div></section>';
  v+='<section class="cot-b"><h3><i>2</i>Thêm hình của bạn</h3>'+(h?'<div class="cot-r"><span>Nhỏ</span><input type="range" data-c="hw" min="70" max="560" value="'+Math.round(h.w)+'" aria-label="Hình to hay nhỏ"><span>To</span></div><div class="cot-2"><label class="cot-n">Đổi hình<input type="file" accept="image/png,image/jpeg,image/webp" data-c="hinh"></label><button type="button" class="cot-n" data-c="hbo">Bỏ hình</button></div><button type="button" class="cot-n" style="margin-top:8px;min-height:46px;font-size:15px;border-width:1.5px" data-c="nen" aria-pressed="'+h.nen+'">'+(h.nen?'✓ Đã xóa nền trắng':'Xóa nền trắng')+'</button><p class="cot-p">Kéo hình trên áo để đặt đúng chỗ.'+(h.nho?' <b>Hình hơi nhỏ, in to có thể bị mờ.</b>':'')+'</p>':'<label class="cot-n d">📷 Chọn hình từ máy<input type="file" accept="image/png,image/jpeg,image/webp" data-c="hinh"></label>')+'<p class="cot-e" id="cotE" role="status"></p></section>';
  v+='<section class="cot-b"><h3><i>3</i>Thêm chữ <small>không bắt buộc</small></h3><input class="cot-i" type="text" data-c="chu" maxlength="24" value="'+esc(c?c.t:'')+'" placeholder="Ví dụ: Gia đình Biểu" aria-label="Chữ trên áo" autocomplete="off"><div id="cotChu"'+(c&&c.t?'':' hidden')+'><label class="t" for="cotF">Kiểu chữ</label><select class="cot-i" id="cotF" data-c="font">'+Object.keys(F).map(function(k){return '<option value="'+k+'"'+(c&&c.f===k?' selected':'')+'>'+F[k][0]+'</option>';}).join('')+'</select><label class="t">Màu chữ</label><div class="cot-c">'+CHU.map(function(m){return '<button type="button" data-c="cmau" data-v="'+m[1]+'" class="'+(c&&c.c===m[1]?'on':'')+'" aria-label="Chữ '+m[0]+'" title="'+m[0]+'" style="background:'+m[1]+'"></button>';}).join('')+'</div><div class="cot-r"><span>Nhỏ</span><input type="range" data-c="cs" min="28" max="170" value="'+(c?Math.round(c.s):70)+'" aria-label="Chữ to hay nhỏ"><span>To</span></div></div></section>';
  v+='<section class="cot-b"><h3><i>4</i>Gửi shop báo giá</h3><label class="t" for="cotCan" style="margin-top:0">Cần mấy áo, size gì?</label><input class="cot-i" id="cotCan" type="text" data-c="can" maxlength="120" value="'+esc(S.can)+'" placeholder="Ví dụ: 1 áo L, 1 áo M, 1 bé 6 tuổi" autocomplete="off"><button type="button" class="cot-n v" style="margin-top:12px" data-c="gui">Gửi mẫu qua Zalo</button><p class="cot-p">Shop báo giá và xác nhận màu vải trước khi may. Chỉ gửi hình bạn được phép dùng, không dùng logo hay nhân vật của người khác.</p><div id="cotOk" role="status"></div></section>';
  $('#cotP').innerHTML=v;[].forEach.call(box.querySelectorAll('.cot-m button'),function(b){var on=b.dataset.v===S.mat;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
function taiFont(){var c=S[S.mat].chu;if(c&&c.f!=='ao'&&document.fonts&&document.fonts.load)document.fonts.load('40px '+c.f,c.t||'A').then(vua,function(){});}
function vua(){var c=S[S.mat].chu;if(c&&c.t){var x=cv.getContext('2d'),w=khung(x,c)[0];if(w>540){c.s=Math.max(24,c.s*540/w);var r=box.querySelector('[data-c=cs]');if(r)r.value=c.s;}}ve();}

function noiDung(){var L=['Chào shop, mình muốn đặt áo thun cotton in mẫu riêng.','Màu áo: '+MAU[S.mau][0]];['f','b'].forEach(function(m){var M=S[m],t=[];if(M.hinh)t.push('có hình');if(M.chu&&M.chu.t)t.push('chữ "'+M.chu.t+'" (kiểu '+window.VBC.font[M.chu.f][0]+')');if(t.length)L.push((m==='f'?'Mặt trước: ':'Mặt sau: ')+t.join(', '));});L.push('Số áo, size: '+(S.can.trim()||'shop tư vấn giúp mình'));L.push('Shop báo giá giúp mình nhé.');return L.join('\n');}
function coGi(m){return !!(S[m].hinh||(S[m].chu&&S[m].chu.t));}
function anh(){var L=['f','b'].filter(coGi),c=lop(W*L.length,H);L.forEach(function(m,i){var t=lop(W,H);veMat(t.getContext('2d'),m);c.getContext('2d').drawImage(t,W*i,0);});
  var s=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new File([u],'mau-ao-cotton.jpg',{type:'image/jpeg'});}
function gui(){var ok=$('#cotOk');if(!coGi('f')&&!coGi('b')){ok.innerHTML='<p class="cot-e">Bạn thêm hình hoặc chữ lên áo trước nhé.</p>';return;}
  Promise.all(['f','b'].filter(coGi).map(tai)).then(function(){
    var f=anh(),t=noiDung(),nut='<a class="cot-n v" href="'+ZL+'" target="_blank" rel="noopener">Mở Zalo '+Z+'</a>';
    var may=function(){var a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);
      var hien=function(c){ok.innerHTML='<div class="cot-ok"><b>Còn 2 bước:</b><br>1. Bấm nút dưới, '+(c?'dán nội dung (đã chép sẵn) vào khung chat.':'nhắn shop số áo, size bạn cần.')+'<br>2. Gửi kèm ảnh <b>mau-ao-cotton.jpg</b> vừa tải về máy.'+nut+'</div>';ok.scrollIntoView({block:'nearest'});};
      try{navigator.clipboard.writeText(t).then(function(){hien(1);},function(){hien(0);});}catch(e){hien(0);}};
    var cham=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    if(cham&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:t}).then(function(){ok.innerHTML='<div class="cot-ok"><b>Đã mở bảng chia sẻ.</b><br>Gửi tới Zalo '+Z+' là shop nhận được mẫu. Chưa gửi được thì bấm nút dưới.'+nut+'</div>';},function(e){if(!e||e.name!=='AbortError')may();});}
    else may();
  },function(){ok.innerHTML='<p class="cot-e">Mạng chập chờn, bạn bấm gửi lại nhé.</p>';});}

function dung(){var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);box=document.createElement('div');box.className='cotw';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Tự làm áo thun cotton');
  box.innerHTML='<div class="cot-h"><b>Tự làm áo thun cotton</b><button type="button" data-c="dong">✕ Đóng</button></div><div class="cot-g"><div class="cot-a"><canvas id="cotV" width="'+W+'" height="'+H+'" role="img" aria-label="Áo thun cotton bạn đang làm"></canvas><div class="cot-m" role="group" aria-label="Mặt áo"><button type="button" data-c="mat" data-v="f">Mặt trước</button><button type="button" data-c="mat" data-v="b">Mặt sau</button></div></div><div id="cotP"></div></div>';
  document.body.appendChild(box);cv=$('#cotV');
  box.addEventListener('click',function(e){var b=e.target.closest('button[data-c]');if(!b)return;var k=b.dataset.c,v=b.dataset.v,M=S[S.mat];
    if(k==='dong')dong();else if(k==='gui')gui();
    else if(k==='mau'){S.mau=+v;['f','b'].forEach(function(m){var c=S[m].chu;if(c&&!c.tay)c.c=chuHop();});man();ve();var n=box.querySelectorAll('[data-c=mau]')[S.mau];if(n)n.focus({preventScroll:true});}
    else if(k==='mat'){S.mat=v;S.chon=null;man();tai(v).then(ve,function(){});}
    else if(k==='hbo'){M.hinh=null;S.chon=null;man();ve();}
    else if(k==='nen'){M.hinh.nen=!M.hinh.nen;M.hinh.a=M.hinh.nen?boNen(M.hinh.g):M.hinh.g;man();ve();}
    else if(k==='cmau'){M.chu.c=v;M.chu.tay=1;S.chon='chu';[].forEach.call(box.querySelectorAll('[data-c=cmau]'),function(x){x.classList.toggle('on',x===b);});ve();}});
  box.addEventListener('change',function(e){var k=e.target.dataset.c;if(k==='hinh'){nhanHinh(e.target.files[0]);}else if(k==='font'){S[S.mat].chu.f=e.target.value;taiFont();vua();}});
  box.addEventListener('input',function(e){var t=e.target,k=t.dataset.c,M=S[S.mat];
    if(k==='hw'){M.hinh.w=+t.value;S.chon='hinh';ve();}else if(k==='cs'){M.chu.s=+t.value;S.chon='chu';ve();}else if(k==='can')S.can=t.value;
    else if(k==='chu'){if(!M.chu){M.chu={k:'c',t:'',f:'ao',c:chuHop(),s:70,x:W/2,y:M.hinh?Math.min(900,M.hinh.y+khung(cv.getContext('2d'),M.hinh)[1]/2+70):400};[].forEach.call(box.querySelectorAll('[data-c=cmau]'),function(x){x.classList.toggle('on',x.dataset.v===M.chu.c);});}M.chu.t=t.value;S.chon='chu';$('#cotChu').hidden=!t.value;taiFont();vua();}});
  /* kéo bằng 1 ngón hoặc chuột, chụm 2 ngón để to nhỏ */
  var P={},goc=null,diem=function(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];},cach=function(){var k=Object.keys(P);return Math.hypot(P[k[0]][0]-P[k[1]][0],P[k[0]][1]-P[k[1]][1]);};
  cv.addEventListener('pointerdown',function(e){var p=diem(e),M=S[S.mat],x=cv.getContext('2d'),tr=null;['chu','hinh'].forEach(function(k){var o=M[k];if(tr||!o||(k==='chu'&&!o.t))return;var q=khung(x,o);if(Math.abs(p[0]-o.x)<q[0]/2+24&&Math.abs(p[1]-o.y)<q[1]/2+24)tr=k;});
    P[e.pointerId]=p;if(Object.keys(P).length===1){S.chon=tr;goc=tr?{x:M[tr].x-p[0],y:M[tr].y-p[1]}:null;}else if(S.chon&&Object.keys(P).length===2)goc={d:cach(),w:M[S.chon].w,s:M[S.chon].s};try{cv.setPointerCapture(e.pointerId);}catch(_){}ve();});
  cv.addEventListener('pointermove',function(e){if(!P[e.pointerId])return;var p=diem(e),o=S.chon&&S[S.mat][S.chon];P[e.pointerId]=p;if(!o||!goc)return;
    if(goc.d&&Object.keys(P).length===2){var t=cach()/goc.d;if(o.k==='h')o.w=Math.max(70,Math.min(560,goc.w*t));else o.s=Math.max(28,Math.min(170,goc.s*t));var r=box.querySelector('[data-c='+(o.k==='h'?'hw':'cs')+']');if(r)r.value=o.k==='h'?o.w:o.s;}
    else if(goc.x!==undefined){o.x=Math.max(190,Math.min(750,p[0]+goc.x));o.y=Math.max(170,Math.min(980,p[1]+goc.y));if(Math.abs(o.x-W/2)<14)o.x=W/2;}ve();});
  var tha=function(e){delete P[e.pointerId];goc=null;};cv.addEventListener('pointerup',tha);cv.addEventListener('pointercancel',tha);
  document.addEventListener('keydown',function(e){if(box.hidden)return;if(e.key==='Escape')dong();else if(e.key==='Tab'){var L=[].filter.call(box.querySelectorAll('button,input,select,a[href]'),function(x){return x.offsetParent;}),a=L[0],z=L[L.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});}
function dong(tuBack){if(!box||box.hidden)return;box.hidden=true;document.documentElement.style.overflow='';if(tuBack!==1)window.VBC.bo();if(truoc&&truoc.focus)truoc.focus({preventScroll:true});}
window.cotMo=function(){if(!box)dung();if(!box.hidden)return;truoc=document.activeElement;window.VBC.lop();box.hidden=false;box.scrollTop=0;document.documentElement.style.overflow='hidden';man();box.querySelector('[data-c=dong]').focus({preventScroll:true});tai(S.mat).then(ve,function(){loi('Chưa tải được hình áo. Bạn kiểm tra mạng rồi mở lại.');});};
window.cotDong=dong;
})();
