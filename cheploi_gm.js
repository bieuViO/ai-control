/* cheploi_gm.js (02/01/2027) — Máy tính tắt thì lệnh chép lời tự chuyển sang Gemini (route cl.gemini) */
(function(){
  var OFF_S = 180, MAX_MB = 30, AGAIN = 60000, tried = {}, busy = {};
  function offline(){
    return api("ping").then(function(r){ var a=r.nguoi_thuc_thi.agent; return !a||a.giay_truoc>OFF_S; });
  }
  function run(id, file){
    if(busy[id]) return; busy[id]=1; tried[id]=Date.now();
    toast(file?"Đang gửi tệp cho Gemini…":"Máy tính đang tắt, chuyển sang Gemini…");
    api("cl.gemini", file?{id:id, file:file}:{id:id}).then(function(r){
      if(r.xong) toast("Gemini đã chép xong");
      else if(r.loi) toast(r.loi);
    }).catch(function(e){ toast(/Action không hợp lệ/.test(e.message)?"Cần cập nhật Apps Script (cl.gemini)":"Lỗi: "+e.message); })
      .then(function(){ busy[id]=0; refreshJobs(); });
  }
  function pick(id){
    var i=document.createElement("input"); i.type="file"; i.accept="video/*,audio/*";
    i.onchange=function(){
      var f=i.files[0]; if(!f) return;
      if(f.size>MAX_MB*1048576){ toast("Tệp lớn hơn "+MAX_MB+" MB. Hãy cắt ngắn hoặc chỉ ghi âm."); return; }
      var rd=new FileReader();
      rd.onload=function(){ run(id,{mime:f.type||"video/mp4", b64:String(rd.result).split(",")[1]}); };
      rd.readAsDataURL(f);
    };
    i.click();
  }
  /* Phần thêm vào màn hình lệnh chép lời đang chờ máy */
  function btn(j){
    var k=String(j.ket_qua||""), can=k.indexOf("[CAN_FILE]")===0, loi=k.indexOf("[GM_LOI]")===0;
    if(can||loi) return '<div class="note">'+esc(k.replace(/^\[\w+\] /,""))+'</div>'+
      (can?'<button class="btn" onclick="aicGM.pick(\''+esc(j.id)+'\')">📁 Chọn video / ghi âm để chép</button>':'');
    if(connected() && !(Date.now()-tried[j.id]<AGAIN)){ tried[j.id]=Date.now(); offline().then(function(off){ if(off) run(j.id); }).catch(function(){}); }
    return "";
  }
  /* Vừa gửi lệnh chép lời: máy tính tắt thì chuyển ngay */
  var goc=window.submitJob;
  window.submitJob=function(tool, params){
    return goc(tool, params).then(function(r){
      if(connected() && r && r.id && (tool.jobTool||tool.id)==="chep_loi"){
        tried[r.id]=Date.now();
        offline().then(function(off){ if(off) run(r.id); }).catch(function(){});
      }
      return r;
    });
  };
  window.aicGM={btn:btn, pick:pick, run:run};
})();
