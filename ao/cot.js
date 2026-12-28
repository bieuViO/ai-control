/* Áo thun cotton: khách chọn màu áo, đưa hình của mình lên, thêm chữ chung; tên từng người gõ ở bước Đặt may như áo thể thao.
   index.html giữ quy trình đặt hàng, file này chỉ lo phần vẽ áo và phần chọn hình.
   Nhận window.VBC = {font, ten(), buoc(), doi()}; trả ra window.COT. Hình khách chọn chỉ rời máy khi khách bấm Gửi đơn. */
(function(){
var W=1076,H=1076,OX=68;
var MAU=[['Trắng','#FFFFFF'],['Kem','#F2EADC'],['Xám','#B9BCC2'],['Đen','#1E1F22'],['Xanh navy','#1F2F57'],['Xanh biển','#3F7FB8'],['Xanh nhạt','#A9CBE6'],['Xanh ngọc','#3AA6A0'],['Xanh lá','#2F8F4E'],['Xanh rêu','#4E5B40'],['Vàng','#F0C02E'],['Cam','#E8792B'],['Đỏ','#C4262E'],['Đỏ đô','#7B1E2B'],['Hồng phấn','#EBC3C8'],['Tím','#6B4A9B'],['Nâu','#70543F']];
var KIEU={tron:'Thun trơn',ngang:'Sọc ngang',dung:'Sọc đứng',caro:'Caro',cheo:'Sọc chéo',bi:'Chấm bi'},CO={s:['Nhỏ',26],m:['Vừa',46],l:['To',84]},PHAN={than:'Thân áo',soc:'Màu sọc',tay:'Tay áo',co:'Cổ áo',vt:'Viền tay'};
var CHU=[['Đen','#17181A'],['Trắng','#FFFFFF'],['Navy','#14284E'],['Đỏ','#C51F28'],['Vàng','#E3A514'],['Hồng','#D9427F']];
var S={kieu:'tron',co:'m',taySoc:true,p:{than:'#F2EADC',soc:'#1F2F57',tay:null,co:null,vt:null},sua:'than',tab:1,da:0,mat:'f',f:{hinh:null,chu:null},b:{hinh:null,chu:null},chon:null},vai={},vung={},nep={},nhuom={},cv,buocCu=0;
var $=function(q){return document.querySelector(q);},esc=function(t){return String(t).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
var CSS='.cotk{position:relative;display:none}.ctmode .cotk{display:block}.ctmode #mkview{display:none!important}.cotk canvas{cursor:default}.cot-m{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 3px 12px rgba(40,30,10,.25)}.cot-m button{min-height:42px;padding:0 16px;border:0;border-radius:999px;background:none;color:#0E2440;font:inherit;font-size:15px;font-weight:700;white-space:nowrap;cursor:pointer}.cot-m .on{background:#0E2440;color:#fff}'+
'.cot-b{margin:0 0 14px}.cot-b h3{margin:0 0 10px;padding:10px 14px;border-radius:10px;background:#1D4FA5;color:#fff;font-size:17px;font-weight:800;line-height:1.3;text-transform:uppercase}.cot-b h3 small{font-size:14px;font-weight:600;text-transform:none}'+
'.cot-c{display:flex;flex-wrap:wrap;gap:9px;padding:0 2px}.cot-c button{width:44px;height:44px;padding:0;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #8FA0BC;cursor:pointer}.cot-c .on{box-shadow:0 0 0 3px #B8902F}'+
'.cot-n{position:relative;display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;padding:0 12px;box-sizing:border-box;border:1.5px solid #0E2440;border-radius:12px;background:#fff;color:#0E2440;font:inherit;font-size:15.5px;font-weight:800;cursor:pointer;text-align:center}.cot-n.d{min-height:76px;border:2px dashed #B8902F;background:#FBF6EC;font-size:17px}.cot-n input{position:absolute;width:1px;height:1px;opacity:0}.cot-n:focus-within{outline:3px solid #1D4FA5;outline-offset:2px}.cot-n[aria-pressed=true]{background:#0E2440;color:#fff}'+
'.cot-r{display:flex;align-items:center;gap:10px;margin-top:8px;font-weight:700;font-size:15px}.cot-r input[type=range]{flex:1;min-width:0;height:44px;accent-color:#B8902F}.cot-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}'+
'.cot-i{width:100%;min-height:50px;box-sizing:border-box;padding:8px 14px;border:1.5px solid #8FA0BC;border-radius:12px;background:#fff;color:#16243A;font:inherit;font-size:16px}.cot-b .t{display:block;margin:12px 0 6px;font-weight:700;font-size:15px}.cot-p{margin:8px 2px 0;font-size:14.5px;line-height:1.5;color:#3E4D68}.cot-e{margin:8px 2px 0;color:#A3211A;font-weight:700}.cot-e:empty{display:none}'+
'.cot-tab{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 14px;padding:5px;border-radius:14px;background:#E3EBF7}.cot-tab button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:48px;padding:0 4px;border:0;border-radius:10px;background:none;color:#0E2440;font:inherit;font-size:16px;font-weight:800;white-space:nowrap;cursor:pointer}.cot-tab i{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#fff;color:#0E2440;font-style:normal;font-size:14px}.cot-tab .on{background:#0E2440;color:#fff}.cot-tab .on i{background:#B8902F;color:#fff}'+
'.cot-q{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cot-q button{min-height:84px;padding:6px 4px 8px;border:2px solid #D3DFF0;border-radius:12px;background:#fff;color:#0E2440;font:inherit;font-size:15px;font-weight:700;cursor:pointer}.cot-q i{display:block;height:42px;margin:0 0 6px;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(20,40,80,.22)}.cot-q .on{border-color:#B8902F;background:#FFF8E6;box-shadow:0 0 0 1px #B8902F}'+
'.v-tron{background:var(--a)}.v-ngang{background:repeating-linear-gradient(0deg,var(--b) 0 6px,var(--a) 6px 14px)}.v-dung{background:repeating-linear-gradient(90deg,var(--b) 0 6px,var(--a) 6px 14px)}.v-cheo{background:repeating-linear-gradient(135deg,var(--b) 0 6px,var(--a) 6px 14px)}.v-caro{background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--b) 50%,transparent) 0 8px,transparent 8px 16px),repeating-linear-gradient(90deg,color-mix(in srgb,var(--b) 50%,transparent) 0 8px,transparent 8px 16px),var(--a)}.v-bi{background:radial-gradient(circle,var(--b) 0 3px,transparent 3.6px) 0 0/14px 14px,var(--a)}'+
'.cot-s3{display:grid;grid-template-columns:auto 1fr 1fr 1fr;align-items:center;gap:8px;margin-top:10px;font-size:15px}.cot-s3 button{min-height:44px;border:1.5px solid #8FA0BC;border-radius:10px;background:#fff;color:#0E2440;font:inherit;font-weight:700;cursor:pointer}.cot-s3 .on{background:#0E2440;border-color:#0E2440;color:#fff}'+
'.cot-f{display:flex;flex-wrap:wrap;gap:8px}.cot-f button{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 14px 0 9px;border:1.5px solid #C3D0E4;border-radius:999px;background:#fff;color:#0E2440;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}.cot-f i,.cot-d i{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #8FA0BC;box-sizing:border-box}.cot-f .on{background:#0E2440;color:#fff;border-color:#0E2440}'+
'.cot-d{display:flex;align-items:center;gap:10px;margin:12px 0 10px;padding:10px 14px;border-radius:10px;background:#0E2440;color:#F3D88E;font-size:16.5px}.cot-kh{position:relative;width:44px;height:44px;border-radius:50%;box-sizing:border-box;border:3px solid #fff;box-shadow:0 0 0 1px #8FA0BC;background:conic-gradient(red,#ff0,#0f0,#0ff,#00f,#f0f,red);cursor:pointer}.cot-kh input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.cot-kh:focus-within{outline:3px solid #1D4FA5;outline-offset:2px}'+
'@media (max-width:999px){.cot-m{bottom:6px}.cot-q button{min-height:74px;font-size:14px}.cot-q i{height:34px}.cot-m button{min-height:38px;padding:0 13px;font-size:14px}}';

function lop(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function nap(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){var c=lop(W,H);c.getContext('2d').drawImage(i,OX,0);ok(c);};i.onerror=no;i.src=u;});}
/* cot2_*: độ sáng tối của vải; cotz_*: phần áo, kênh R = tay, G = cổ, B = viền tay, còn lại là thân */
function tai(m){if(vai[m])return Promise.resolve();return Promise.all([nap('cot2_'+m+'.webp'),nap('cotz_'+m+'.png')]).then(function(r){vai[m]=r[0];var d=r[0].getContext('2d').getImageData(0,0,W,H).data,z=r[1].getContext('2d').getImageData(0,0,W,H).data,o=new Uint8Array(W*H*4),i;for(i=0;i<o.length;i+=4){o[i]=z[i];o[i+1]=z[i+1];o[i+2]=z[i+2];o[i+3]=d[i+3];}vung[m]=o;
  /* bản sáng tối đã làm mịn, để sọc uốn theo nếp mà mép không răng cưa */
  var n=lop(W/12|0,H/12|0),n2=lop(W,H),y=n2.getContext('2d');n.getContext('2d').drawImage(r[0],0,0,n.width,n.height);y.imageSmoothingQuality='high';y.drawImage(n,0,0,W,H);var e=y.getImageData(0,0,W,H).data,g=new Float32Array(W*H);for(i=0;i<g.length;i++)g[i]=e[i*4+3]>200?e[i*4]-215:0;nep[m]=g;});}
function so(h){var n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255];}
function sang(h){var c=so(h);return (c[0]*.3+c[1]*.59+c[2]*.11);}
function mauP(k){return S.p[k]||(k==='vt'&&S.p.tay)||S.p.than;}
function toi(){return sang(S.p.than)<125;}
/* chữ chưa chọn màu thì tự trắng trên áo tối, đen trên áo sáng */
function chuHop(){return CHU[toi()?1:0][1];}
/* nhuộm từng phần áo theo độ sáng tối của nếp vải; sọc trên thân võng nhẹ theo người, sọc trên tay chạy theo ống tay */
function bang(h){var c=so(h),dam=(c[0]+c[1]+c[2])/3<100,T=new Float32Array(768),i,v,a,b;for(i=0;i<256;i++){v=Math.min(1.08,i/230);a=Math.pow(v,dam?1.6:1.25);b=dam?Math.max(0,v-.9)*60:0;T[i*3]=c[0]*a+b;T[i*3+1]=c[1]*a+b;T[i*3+2]=c[2]*a+b;}return T;}
function vach(t,p,r){t=t/p;t=(t-Math.floor(t))*p;var m=p*r,d=t<m?Math.min(t,m-t):-Math.min(t-m,p-t);return Math.max(0,Math.min(1,d+.5));}   /* 1 = nằm trên sọc, mép mịn */
function hoa(k,u,v,p){if(k==='ngang')return vach(v,p,.45);if(k==='dung')return vach(u,p,.42);if(k==='cheo')return vach((u+v)*.7071,p,.42);if(k==='caro')return (vach(u,p,.5)+vach(v,p,.5))/2;
  if(k==='bi'){var q=p*1.15,h=Math.floor(v/q),x=(h&1?u+q/2:u)/q,a=(x-Math.floor(x)-.5)*q,b=(v/q-h-.5)*q;return Math.max(0,Math.min(1,q*.24-Math.sqrt(a*a+b*b)+.5));}return 0;}
function aoVe(m,F){var c=lop(W,H),x=c.getContext('2d'),d,p,V=vung[m],N=nep[m],i=0,X,Y,co=F.kieu!=='tron',P=CO[F.co][1],T=[bang(F.than),bang(F.tay),bang(F.coao),bang(F.vt),bang(F.soc)],r,g,b,l,w=new Float32Array(4),t,q,u,v,k,sx,s4=T[4];
  x.drawImage(vai[m],0,0);d=x.getImageData(0,0,W,H);p=d.data;
  for(Y=0;Y<H;Y++)for(X=0;X<W;X++,i+=4){if(!p[i+3])continue;l=p[i]*3;w[1]=V[i]/255;w[2]=V[i+1]/255;w[3]=V[i+2]/255;w[0]=Math.max(0,1-w[1]-w[2]-w[3]);r=g=b=0;
    for(k=0;k<4;k++){if(w[k]<.004)continue;t=T[k];q=0;if(co&&(k===0||(k===1&&F.taySoc))){sx=X-W/2;if(k===0){u=sx+N[i>>2]*.07;v=Y-10*(1-sx*sx/60000)+N[i>>2]*.09;}else if(sx<0){u=.95*(X-110)+.31*Y;v=.95*Y-.31*(X-110)+N[i>>2]*.07;}else{u=-.95*(X-966)+.31*Y;v=.95*Y+.31*(X-966)+N[i>>2]*.07;}q=hoa(F.kieu,u,v,P);}
      r+=w[k]*(t[l]+(s4[l]-t[l])*q);g+=w[k]*(t[l+1]+(s4[l+1]-t[l+1])*q);b+=w[k]*(t[l+2]+(s4[l+2]-t[l+2])*q);}
    p[i]=r;p[i+1]=g;p[i+2]=b;}
  x.putImageData(d,0,0);return c;}
function aoTheo(m,F){var k=m+JSON.stringify(F),L=Object.keys(nhuom);if(nhuom[k])return nhuom[k];if(L.length>7)delete nhuom[L[0]];return nhuom[k]=aoVe(m,F);}
function aoMau(m){return aoTheo(m,{kieu:S.kieu,co:S.co,taySoc:S.taySoc,than:S.p.than,tay:mauP('tay'),coao:mauP('co'),vt:mauP('vt'),soc:S.p.soc});}
function aoTrang(m){return trangC[m]||(trangC[m]=aoVe(m,{kieu:'tron',co:'m',than:'#FFFFFF',tay:'#FFFFFF',coao:'#FFFFFF',vt:'#FFFFFF',soc:'#FFFFFF'}));}
var trangC={};
function font(f,s){return f==='ao'?'700 '+s+'px AoTen,sans-serif':s+'px '+f+',AoTen,sans-serif';}
function khung(x,o){if(o.k==='h')return [o.w,o.w*o.a.height/o.a.width];x.font=font(o.f,o.s);return [x.measureText(o.t||' ').width,o.s*1.15];}
/* áo có sọc, caro: chữ có viền màu thân áo cho dễ đọc */
function vien(z,t,x,y,s){if(S.kieu==='tron')return;z.save();z.lineJoin='round';z.lineWidth=s*.22;z.strokeStyle=S.p.than;z.strokeText(t,x,y);z.restore();}
/* tên từng người: in trên cao sau lưng */
function veTen(z){var n=window.VBC.ten();if(!n.t)return;var s=92;z.font=font(n.f,s);var w=z.measureText(n.t).width;if(w>430)s=s*430/w;z.font=font(n.f,s);z.textAlign='center';z.textBaseline='middle';z.fillStyle=n.c;vien(z,n.t,W/2,265,s);z.fillText(n.t,W/2,265);}
function veHinh(x,m){ /* hình và chữ ăn theo nếp vải, không tràn ra ngoài áo */
  var M=S[m],g=lop(W,H),z=g.getContext('2d'),c=lop(W,H),y=c.getContext('2d');
  if(M.hinh){var q=khung(z,M.hinh);z.drawImage(M.hinh.a,M.hinh.x-q[0]/2,M.hinh.y-q[1]/2,q[0],q[1]);}
  if(M.chu&&M.chu.t){z.font=font(M.chu.f,M.chu.s);z.textAlign='center';z.textBaseline='middle';z.fillStyle=M.chu.c;vien(z,M.chu.t,M.chu.x,M.chu.y,M.chu.s);z.fillText(M.chu.t,M.chu.x,M.chu.y);}
  if(m==='b')veTen(z);
  y.drawImage(g,0,0);y.globalCompositeOperation='multiply';y.drawImage(aoTrang(m),0,0);y.globalCompositeOperation='destination-in';y.drawImage(g,0,0);y.drawImage(vai[m],0,0);x.drawImage(c,0,0);}
function veMat(x,m){var g=x.createRadialGradient(W/2,H*.4,80,W/2,H*.45,H*.8);g.addColorStop(0,'#F1EADF');g.addColorStop(1,'#CFC3B1');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.save();x.shadowColor='rgba(60,45,20,.35)';x.shadowBlur=34;x.shadowOffsetY=14;x.drawImage(aoMau(m),0,0);x.restore();veHinh(x,m);}
var hen=0;
function ve(){if(!cv)return;var b=window.VBC.buoc();if(b!==buocCu){buocCu=b;S.chon=null;if(b===1){S.mat='f';}else if(b===2)S.mat='b';nutMat();if(b===1)man();}
  if(hen)return;hen=requestAnimationFrame(function(){hen=0;if(!vai[S.mat])return;var x=cv.getContext('2d');veMat(x,S.mat);var o=buocCu===1&&S.tab>1&&S.chon&&S[S.mat][S.chon];
  if(o&&(o.k==='h'||o.t)){var q=khung(x,o);x.save();x.setLineDash([12,8]);x.lineWidth=3;x.strokeStyle='#fff';x.strokeRect(o.x-q[0]/2-8,o.y-q[1]/2-8,q[0]+16,q[1]+16);x.lineDashOffset=10;x.strokeStyle='#1D4FA5';x.strokeRect(o.x-q[0]/2-8,o.y-q[1]/2-8,q[0]+16,q[1]+16);x.restore();}
  if(S.nhay)x.drawImage(lopVung(S.mat,S.nhay),0,0);
  cv.style.touchAction=buocCu===1&&S.tab>1&&coGi(S.mat)?'none':'pan-y';huongDan();if(buocCu===1){var l=$('#bkLui');if(l)l.textContent=S.tab>1?'Quay lại':'Mẫu khác';}});}
function lopVung(m,k){var c=lop(W,H),x=c.getContext('2d'),d=x.createImageData(W,H),p=d.data,V=vung[m],i,a;for(i=0;i<p.length;i+=4){a=k==='tay'?V[i]:k==='co'?V[i+1]:k==='vt'?V[i+2]:Math.max(0,255-V[i]-V[i+1]-V[i+2]);a=a*V[i+3]/255;p[i]=255;p[i+1]=205;p[i+2]=60;p[i+3]=a*.6;}x.putImageData(d,0,0);return c;}
var tat=0;function chonPhan(k,nhay){S.sua=k;S.da=1;if(nhay&&k!=='soc'){S.nhay=k;clearTimeout(tat);tat=setTimeout(function(){S.nhay=null;ve();},380);}man();ve();}
function phanTai(X,Y){var i=((Y|0)*W+(X|0))*4,V=vung[S.mat];if(!V||X<0||Y<0||X>=W||Y>=H||V[i+3]<100)return '';var a=[['tay',V[i]],['co',V[i+1]],['vt',V[i+2]]].sort(function(p,q){return q[1]-p[1];})[0];return a[1]>127?a[0]:'than';}
function tenP(k){return k==='soc'?(S.kieu==='bi'?'Chấm bi':S.kieu==='caro'?'Ô caro':'Đường sọc'):PHAN[k];}
function huongDan(){var h=window.innerWidth<1000?'ở dưới':'ở bên phải',t=S.tab===1?(S.da?'Chọn màu '+tenP(S.sua).toLowerCase()+' yêu thích '+h:'Bấm vào từng phần áo để đổi màu'):coGi(S.mat)?'Kéo hình, chữ trên áo để đặt đúng chỗ':S.tab===2?'Thêm hình của bạn '+h:'Gõ chữ '+h;t='<span class="tay" aria-hidden="true">👆</span><span>'+t+'</span>';['#goi','#goiT'].forEach(function(q){var e=$(q);if(e&&(e.__t!==t||e.__h!==e.innerHTML)){e.innerHTML=t;e.__t=t;e.__h=e.innerHTML;}});}

/* bỏ nền trắng: loang từ mép ảnh vào, phần trắng nằm trong hình vẫn giữ */
function boNen(c){var w=c.width,h=c.height,o=lop(w,h),x=o.getContext('2d');x.drawImage(c,0,0);var d=x.getImageData(0,0,w,h),p=d.data,q=[],t=new Uint8Array(w*h),i,k,X,trang=function(k){var j=k*4;return p[j+3]<20||(p[j]>228&&p[j+1]>228&&p[j+2]>228);},cho=function(k){if(!t[k]&&trang(k)){t[k]=1;q.push(k);}};
  for(i=0;i<w;i++){cho(i);cho((h-1)*w+i);}for(i=0;i<h;i++){cho(i*w);cho(i*w+w-1);}
  while(q.length){k=q.pop();X=k%w;if(X)cho(k-1);if(X<w-1)cho(k+1);if(k>=w)cho(k-w);if(k<w*(h-1))cho(k+w);}
  for(k=0;k<t.length;k++)if(t[k])p[k*4+3]=0;
  for(k=w;k<t.length-w;k++)if(!t[k]&&(t[k-1]||t[k+1]||t[k-w]||t[k+w])){i=k*4;var s=(p[i]+p[i+1]+p[i+2])/3;if(s>170)p[i+3]=Math.round(p[i+3]*(1-(s-170)/85));}
  x.putImageData(d,0,0);return o;}
function gocTrang(c){var x=c.getContext('2d'),n=0;[[2,2],[c.width-3,2],[2,c.height-3],[c.width-3,c.height-3]].forEach(function(a){var p=x.getImageData(Math.max(0,a[0]),Math.max(0,a[1]),1,1).data;if(p[3]>240&&p[0]>228&&p[1]>228&&p[2]>228)n++;});return n>=3;}

function docFile(f){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(r.result);};r.onerror=function(){ok('');};r.readAsDataURL(f);});}
function coTrong(c){var p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(var i=3;i<p.length;i+=16)if(p[i]<250)return true;return false;}
/* file gửi xưởng in: giữ nguyên file gốc nếu vừa phải, quá nặng thì thu còn cạnh dài 2400px */
function fileIn(f,i,trong){if(/^image\/(png|jpeg)$/.test(f.type)&&f.size<1900000)return docFile(f);
  var ve1=function(n,png,q){var t=Math.min(1,n/Math.max(i.naturalWidth,i.naturalHeight)),c=lop(Math.round(i.naturalWidth*t),Math.round(i.naturalHeight*t)),x=c.getContext('2d');if(!png){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);}x.drawImage(i,0,0,c.width,c.height);return c.toDataURL(png?'image/png':'image/jpeg',q);};
  var u=ve1(2400,trong,.9),n=1800;while(u.length>2500000&&n>700){u=ve1(n,trong,.86);n-=400;}return Promise.resolve(u);}
function datHinh(m,c,goc,o){var nen=o?o.nen:gocTrang(c),w=o?o.w:Math.min(m==='f'?380:360,(m==='f'?440:400)*c.width/c.height);S[m].hinh={k:'h',g:c,goc:goc,nen:nen,a:nen?boNen(c):c,x:o?o.x:W/2,y:o?o.y:(m==='f'?460:560),w:w,nho:o?o.nho:0};}
function nhanHinh(f){if(!f)return;if(!/^image\//.test(f.type)||f.size>25e6){loi('Hình này không dùng được. Bạn chọn ảnh JPG hoặc PNG dưới 25MB.');return;}
  var u=URL.createObjectURL(f),i=new Image(),m=S.mat;loi('Đang mở hình...');i.onload=function(){var L=Math.max(i.naturalWidth,i.naturalHeight),t=Math.min(1,1200/L),c=lop(Math.max(1,Math.round(i.naturalWidth*t)),Math.max(1,Math.round(i.naturalHeight*t)));c.getContext('2d').drawImage(i,0,0,c.width,c.height);
    fileIn(f,i,coTrong(c)).then(function(g){URL.revokeObjectURL(u);datHinh(m,c,g);S[m].hinh.nho=L<700?1:0;S.chon='hinh';man();ve();window.VBC.doi();});};
  i.onerror=function(){URL.revokeObjectURL(u);loi('Không mở được hình này. Bạn thử ảnh JPG hoặc PNG.');};i.src=u;}
function loi(t){var e=$('#cotE');if(e)e.textContent=t||'';}

function tenM(h){for(var i=0;i<MAU.length;i++)if(MAU[i][1].toLowerCase()===h.toLowerCase())return MAU[i][0];return 'Màu '+h.toUpperCase();}
function kieuMau(){var k=S.sua,h=mauP(k),L=['than'].concat(S.kieu==='tron'?[]:['soc'],['tay','co','vt']),v='<section class="cot-b"><h3>Chọn kiểu áo</h3><div class="cot-q">'+Object.keys(KIEU).map(function(q){return '<button type="button" data-c="kieu" data-v="'+q+'" class="'+(q===S.kieu?'on':'')+'" aria-pressed="'+(q===S.kieu)+'"><i class="v-'+q+'" style="--a:'+S.p.than+';--b:'+S.p.soc+'"></i>'+KIEU[q]+'</button>';}).join('')+'</div>';
  if(S.kieu!=='tron')v+='<div class="cot-s3"><b>'+(S.kieu==='bi'?'Cỡ chấm':S.kieu==='caro'?'Cỡ ô':'Cỡ sọc')+'</b>'+Object.keys(CO).map(function(q){return '<button type="button" data-c="cosoc" data-v="'+q+'" class="'+(q===S.co?'on':'')+'" aria-pressed="'+(q===S.co)+'">'+CO[q][0]+'</button>';}).join('')+'</div><button type="button" class="cot-n" style="margin-top:8px" data-c="taysoc" aria-pressed="'+S.taySoc+'">'+(S.taySoc?'✓ Tay áo cùng kiểu với thân':'Tay áo đang để trơn')+'</button>';
  v+='</section><section class="cot-b"><h3>Đổi màu từng phần áo</h3><div class="cot-f">'+L.map(function(q){return '<button type="button" data-c="phan" data-v="'+q+'" class="'+(q===k?'on':'')+'" aria-pressed="'+(q===k)+'"><i style="background:'+mauP(q)+'"></i>'+tenP(q)+'</button>';}).join('')+'</div>';
  v+='<div class="cot-d"><i style="background:'+h+'"></i><b>Chọn màu '+tenP(k).toLowerCase()+' yêu thích</b></div><div class="cot-c cot-c6">'+MAU.map(function(m){var on=m[1].toLowerCase()===h.toLowerCase();return '<button type="button" data-c="mau" data-v="'+m[1]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'" aria-label="'+m[0]+'" title="'+m[0]+'" style="background:'+m[1]+'"></button>';}).join('')+'<label class="cot-kh" title="Màu khác"><input type="color" data-c="maukhac" value="'+h+'" aria-label="Màu khác"></label></div>';
  if((k==='tay'||k==='co'||k==='vt')&&S.p[k])v+='<button type="button" class="cot-n" style="margin-top:10px" data-c="giong">↺ Cùng màu với '+(k==='vt'&&S.p.tay?'tay áo':'thân áo')+'</button>';
  return v+'<p class="cot-p">Màu và kiểu vải trên màn hình để tham khảo, shop xác nhận lại trước khi may.</p></section>';}
function html(){var M=S[S.mat],h=M.hinh,c=M.chu,F=window.VBC.font,mt=S.mat==='f'?'mặt trước':'mặt sau',v='<div class="cot-tab" role="tablist">'+[['1','Kiểu, màu'],['2','Hình'],['3','Chữ']].map(function(t){return '<button type="button" role="tab" data-c="tab" data-v="'+t[0]+'" class="'+(+t[0]===S.tab?'on':'')+'" aria-selected="'+(+t[0]===S.tab)+'"><i>'+t[0]+'</i>'+t[1]+'</button>';}).join('')+'</div>';
  if(S.tab===1)return v+kieuMau();
  if(S.tab===2){v+='<section class="cot-b" id="cotHinh"><h3>Thêm hình của bạn <small>· '+mt+', không bắt buộc</small></h3>'+(h?'<div class="cot-2"><label class="cot-n">Đổi hình<input type="file" accept="image/png,image/jpeg,image/webp" data-c="hinh"></label><button type="button" class="cot-n" data-c="hbo">Bỏ hình</button></div><button type="button" class="cot-n" data-c="nen" aria-pressed="'+h.nen+'">'+(h.nen?'✓ Đã xóa nền trắng':'Xóa nền trắng')+'</button><div class="cot-r"><span>Nhỏ</span><input type="range" data-c="hw" min="70" max="560" value="'+Math.round(h.w)+'" aria-label="Hình to hay nhỏ"><span>To</span></div>'+(h.nho?'<p class="cot-p"><b>Hình hơi nhỏ, in to có thể bị mờ.</b></p>':''):'<label class="cot-n d">📷 Chọn hình từ máy<input type="file" accept="image/png,image/jpeg,image/webp" data-c="hinh"></label>')+'<p class="cot-e" id="cotE" role="status"></p><p class="cot-p">Chỉ dùng hình bạn được phép dùng, không dùng logo hay nhân vật của người khác.</p></section>';return v;}
  if(S.mat==='f')v+='<section class="cot-b"><h3>Thêm chữ chung <small>· mặt trước, không bắt buộc</small></h3><input class="cot-i" type="text" data-c="chu" maxlength="24" value="'+esc(c?c.t:'')+'" placeholder="Ví dụ: Gia đình Biểu" aria-label="Chữ chung trên áo" autocomplete="off"><div id="cotChu"'+(c&&c.t?'':' hidden')+'><label class="t" for="cotF">Kiểu chữ</label><select class="cot-i" id="cotF" data-c="font">'+Object.keys(F).map(function(k){return '<option value="'+k+'"'+(c&&c.f===k?' selected':'')+'>'+F[k][0]+'</option>';}).join('')+'</select><span class="t">Màu chữ</span><div class="cot-c">'+CHU.map(function(m){return '<button type="button" data-c="cmau" data-v="'+m[1]+'" class="'+(c&&c.c===m[1]?'on':'')+'" aria-label="Chữ '+m[0]+'" title="'+m[0]+'" style="background:'+m[1]+'"></button>';}).join('')+'</div><div class="cot-r"><span>Nhỏ</span><input type="range" data-c="cs" min="28" max="170" value="'+(c?Math.round(c.s):70)+'" aria-label="Chữ to hay nhỏ"><span>To</span></div></div></section>';
  else v+='<section class="cot-b"><h3>Thêm chữ</h3><p class="cot-p">Mặt sau in tên từng người, bạn gõ ở bước Đặt may. Muốn thêm chữ chung thì bấm Mặt trước.</p></section>';
  return v;}
function man(){var p=$('#cotP');if(p)p.innerHTML=html();}
function nutMat(){[].forEach.call(document.querySelectorAll('.cot-m button'),function(b){var on=b.dataset.v===S.mat;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});}
function taiFont(){var c=S.f.chu;if(c&&c.f!=='ao'&&document.fonts&&document.fonts.load)document.fonts.load('40px '+c.f,c.t||'A').then(vua,function(){});}
function vua(){var c=S.f.chu;if(c&&c.t&&cv){var w=khung(cv.getContext('2d'),c)[0];if(w>540){c.s=Math.max(24,c.s*540/w);var r=$('#cotP [data-c=cs]');if(r)r.value=c.s;}}ve();}

function coGi(m){return !!(S[m].hinh||(S[m].chu&&S[m].chu.t));}
function mat1(m){var c=lop(W,H);veMat(c.getContext('2d'),m);return c;}
function tenMau(v){for(var i=0;i<CHU.length;i++)if(CHU[i][1]===v)return CHU[i][0].toLowerCase();return v;}
function mauDu(h){var t=tenM(h);return t.indexOf('Màu #')===0?h.toUpperCase():t+' ('+h.toUpperCase()+')';}
function moTa(){var L=['Kiểu áo: '+KIEU[S.kieu]+(S.kieu==='tron'?'':', cỡ '+CO[S.co][0].toLowerCase()+', '+tenP('soc').toLowerCase()+' màu '+mauDu(S.p.soc)+', tay áo '+(S.taySoc?'cùng kiểu với thân':'để trơn')),'Màu thân áo: '+mauDu(S.p.than),'Màu tay áo: '+mauDu(mauP('tay'))+'; cổ áo: '+mauDu(mauP('co'))+'; viền tay: '+mauDu(mauP('vt'))];if(S.kieu!=='tron')L.push('Chữ và tên in có viền màu thân áo cho dễ đọc');['f','b'].forEach(function(m){var M=S[m],t=[];if(M.hinh)t.push('hình của khách'+(M.hinh.nen?' (đã xóa nền trắng)':'')+', rộng khoảng '+Math.round(M.hinh.w/5.6)+'% thân áo');if(M.chu&&M.chu.t)t.push('chữ "'+M.chu.t+'", kiểu '+window.VBC.font[M.chu.f][1]+', màu '+tenMau(M.chu.c));if(t.length)L.push((m==='f'?'Mặt trước in: ':'Mặt sau in: ')+t.join('; '));});if(!coGi('f')&&!coGi('b'))L.push('Không in hình, chữ chung');return L;}
/* ảnh gửi kèm đơn: 2 mặt áo để xem, và file hình của khách để xưởng in */
function anhDon(){var r={front:mat1('f').toDataURL('image/jpeg',.88),back:null,in1:null,in2:null};if(coGi('b')||window.VBC.ten().t)r.back=mat1('b').toDataURL('image/jpeg',.86);
  if(S.f.hinh)r.in1=S.f.hinh.goc;if(S.b.hinh)r.in2=S.b.hinh.goc;
  var dai=function(){return ['front','back','in1','in2'].reduce(function(a,k){return a+(r[k]||'').length;},0);};
  ['in2','in1'].forEach(function(k){if(r[k]&&dai()>5500000){var g=S[k==='in1'?'f':'b'].hinh.g,c=lop(g.width,g.height),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(g,0,0);r[k]=c.toDataURL('image/jpeg',.9);}});return r;}
function nho(n){var c=lop(n,n);c.getContext('2d').drawImage(mat1(coGi('f')||!window.VBC.ten().t?'f':'b'),0,0,n,n);return c.toDataURL('image/jpeg',.85);}

/* giữ mẫu đang làm khi khách tải lại trang */
function luu(){var o={ki:S.kieu,co:S.co,ts:S.taySoc,p:S.p};['f','b'].forEach(function(m){var h=S[m].hinh;o[m]={chu:S[m].chu,hinh:h?{g:h.g.toDataURL(coTrong(h.g)?'image/png':'image/jpeg',.9),goc:h.goc,nen:h.nen,x:h.x,y:h.y,w:h.w,nho:h.nho}:null};});
  try{sessionStorage.setItem('nhap_cot',JSON.stringify(o));}catch(e){['f','b'].forEach(function(m){if(o[m].hinh)o[m].hinh.goc='';});try{sessionStorage.setItem('nhap_cot',JSON.stringify(o));}catch(x){try{sessionStorage.removeItem('nhap_cot');}catch(z){}}}}
function moLai(){var o;try{o=JSON.parse(sessionStorage.getItem('nhap_cot')||'null');}catch(e){}if(!o)return Promise.resolve();if(KIEU[o.ki])S.kieu=o.ki;if(CO[o.co])S.co=o.co;if(o.ts===false)S.taySoc=false;if(o.p)Object.keys(S.p).forEach(function(k){if(/^#[0-9a-f]{6}$/i.test(o.p[k]||''))S.p[k]=o.p[k];});else if(o.mau!==undefined){var cu=['#FFFFFF','#F2EADC','#B9BCC2','#1E1F22','#1F2F57','#3F7FB8','#4E5B40','#70543F','#7B1E2B','#EBC3C8'][o.mau];if(cu)S.p.than=cu;}
  return Promise.all(['f','b'].map(function(m){var q=o[m]||{};if(q.chu)S[m].chu=q.chu;if(!q.hinh||!/^data:image/.test(q.hinh.g))return 0;return new Promise(function(ok){var i=new Image();i.onload=function(){var c=lop(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);datHinh(m,c,q.hinh.goc||q.hinh.g,q.hinh);ok();};i.onerror=ok;i.src=q.hinh.g;});}));}

function datMau(h){S.p[S.sua]=h;S.da=1;if(S.sua==='than'&&S.f.chu&&!S.f.chu.tay)S.f.chu.c=chuHop();}
function gan(){var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);var g=$('#mkview'),k=document.createElement('div');k.className='cotk';k.innerHTML='<canvas class="mkview" id="cotV" width="'+W+'" height="'+H+'" role="img" aria-label="Áo thun cotton bạn đang làm" style="aspect-ratio:1"></canvas><div class="cot-m" role="group" aria-label="Mặt áo"><button type="button" data-c="mat" data-v="f">Mặt trước</button><button type="button" data-c="mat" data-v="b">Mặt sau</button></div>';g.parentNode.insertBefore(k,g.nextSibling);cv=$('#cotV');
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#cotP button[data-c],.cot-m button');if(!b)return;var k=b.dataset.c,v=b.dataset.v,M=S[S.mat];
    var lay=function(q){var n=$('#cotP [data-c='+k+']'+(v?'[data-v="'+v+'"]':''));if(n)n.focus({preventScroll:true});};
    if(k==='mau'){datMau(v);man();ve();lay();}
    else if(k==='tab'){S.tab=+v;S.chon=null;man();ve();lay();}
    else if(k==='kieu'){S.kieu=v;if(v==='tron'){if(S.sua==='soc')S.sua='than';}else S.sua='soc';man();ve();lay();}
    else if(k==='cosoc'){S.co=v;man();ve();lay();}
    else if(k==='taysoc'){S.taySoc=!S.taySoc;man();ve();lay();}
    else if(k==='phan'){chonPhan(v,1);lay();}
    else if(k==='giong'){S.p[S.sua]=null;man();ve();}
    else if(k==='mat'){S.mat=v;S.chon=null;nutMat();man();ve();}
    else if(k==='hbo'){M.hinh=null;S.chon=null;man();ve();}
    else if(k==='nen'){M.hinh.nen=!M.hinh.nen;M.hinh.a=M.hinh.nen?boNen(M.hinh.g):M.hinh.g;man();ve();}
    else if(k==='cmau'){M.chu.c=v;M.chu.tay=1;S.chon='chu';[].forEach.call(document.querySelectorAll('#cotP [data-c=cmau]'),function(x){x.classList.toggle('on',x===b);});ve();}
    window.VBC.doi();});
  document.addEventListener('change',function(e){var k=e.target.dataset&&e.target.dataset.c;if(!k||!e.target.closest('#cotP'))return;if(k==='hinh')nhanHinh(e.target.files[0]);else if(k==='font'){S.f.chu.f=e.target.value;taiFont();vua();window.VBC.doi();}});
  document.addEventListener('input',function(e){var t=e.target,k=t.dataset&&t.dataset.c,M=S[S.mat];if(!k||!t.closest('#cotP'))return;
    if(k==='maukhac'){datMau(t.value);var dm=document.querySelectorAll('#cotP .cot-d i,#cotP .cot-f .on i');[].forEach.call(dm,function(x){x.style.background=t.value;});ve();}
    else if(k==='hw'){M.hinh.w=+t.value;S.chon='hinh';ve();}else if(k==='cs'){M.chu.s=+t.value;S.chon='chu';ve();}
    else if(k==='chu'){if(!M.chu){M.chu={k:'c',t:'',f:'ao',c:chuHop(),s:70,x:W/2,y:M.hinh?Math.min(900,M.hinh.y+khung(cv.getContext('2d'),M.hinh)[1]/2+70):400};[].forEach.call(document.querySelectorAll('#cotP [data-c=cmau]'),function(x){x.classList.toggle('on',x.dataset.v===M.chu.c);});}M.chu.t=t.value;S.chon='chu';$('#cotChu').hidden=!t.value;taiFont();vua();}window.VBC.doi();});
  /* kéo bằng 1 ngón hoặc chuột, chụm 2 ngón để to nhỏ */
  var P={},goc=null,diem=function(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];},cach=function(){var k=Object.keys(P);return Math.hypot(P[k[0]][0]-P[k[1]][0],P[k[0]][1]-P[k[1]][1]);};
  cv.addEventListener('click',function(e){if(buocCu!==1||S.tab!==1)return;var p=diem(e),k=phanTai(p[0],p[1]);if(!k)return;chonPhan(k,1);if(window.innerWidth<1000){var f=$('#cotP .cot-f'),st=document.querySelector('.stagecol');if(f&&st)window.scrollBy({top:f.getBoundingClientRect().top-st.offsetHeight-12,behavior:'smooth'});}});
  cv.addEventListener('pointerdown',function(e){if(buocCu!==1||S.tab===1)return;var p=diem(e),M=S[S.mat],x=cv.getContext('2d'),tr=null;['chu','hinh'].forEach(function(k){var o=M[k];if(tr||!o||(k==='chu'&&!o.t))return;var q=khung(x,o);if(Math.abs(p[0]-o.x)<q[0]/2+24&&Math.abs(p[1]-o.y)<q[1]/2+24)tr=k;});
    P[e.pointerId]=p;if(Object.keys(P).length===1){S.chon=tr;goc=tr?{x:M[tr].x-p[0],y:M[tr].y-p[1]}:null;}else if(S.chon&&Object.keys(P).length===2)goc={d:cach(),w:M[S.chon].w,s:M[S.chon].s};try{cv.setPointerCapture(e.pointerId);}catch(_){}ve();});
  cv.addEventListener('pointermove',function(e){if(!P[e.pointerId])return;var p=diem(e),o=S.chon&&S[S.mat][S.chon];P[e.pointerId]=p;if(!o||!goc)return;
    if(goc.d&&Object.keys(P).length===2){var t=cach()/goc.d;if(o.k==='h')o.w=Math.max(70,Math.min(560,goc.w*t));else o.s=Math.max(28,Math.min(170,goc.s*t));var r=$('#cotP [data-c='+(o.k==='h'?'hw':'cs')+']');if(r)r.value=o.k==='h'?o.w:o.s;}
    else if(goc.x!==undefined){o.x=Math.max(W/2-280,Math.min(W/2+280,p[0]+goc.x));o.y=Math.max(170,Math.min(980,p[1]+goc.y));if(Math.abs(o.x-W/2)<14)o.x=W/2;}ve();});
  var tha=function(e){delete P[e.pointerId];goc=null;};cv.addEventListener('pointerup',tha);cv.addEventListener('pointercancel',tha);
  window.addEventListener('pagehide',luu);document.addEventListener('visibilitychange',function(){if(document.hidden)luu();});nutMat();}
window.COT={sanSang:Promise.all([tai('f'),tai('b'),moLai()]).then(function(){gan();}),
  /* đơn trước xong, khách thiết kế áo mới: bỏ hình, chữ, màu của đơn cũ */
  moi:function(){S.kieu='tron';S.co='m';S.taySoc=true;S.p={than:'#F2EADC',soc:'#1F2F57',tay:null,co:null,vt:null};S.sua='than';S.tab=1;S.da=0;S.mat='f';S.f={hinh:null,chu:null};S.b={hinh:null,chu:null};S.chon=null;try{sessionStorage.removeItem('nhap_cot');}catch(e){}},
  ve:ve,html:html,moTa:moTa,anhDon:anhDon,nho:nho,toi:toi,boChon:function(){S.chon=null;},coGi:function(){return coGi('f')||coGi('b');},coHinh:function(){return !!(S.f.hinh||S.b.hinh);},mauAo:function(){return KIEU[S.kieu]+', màu '+tenM(S.p.than).toLowerCase().replace(/^màu /,'');},tiep:function(){if(S.tab>2)return false;S.tab++;S.chon=null;man();ve();return true;},lui:function(){if(S.tab<2)return false;S.tab--;S.chon=null;man();ve();return true;},
  anh:function(){return mat1(S.mat).toDataURL('image/jpeg',.92);},sua:function(){return JSON.stringify([S.kieu,S.co,S.taySoc,S.p,S.f.chu,S.b.chu,['f','b'].map(function(m){var h=S[m].hinh;return h&&[h.x|0,h.y|0,h.w|0,h.nen,h.goc.length];})]);}};
})();
