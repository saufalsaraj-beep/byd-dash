'use strict';
var NEW4={autoDrive:'on',autoFull:'on',quick:{},lastTrip:null,hint:0};
for(var k4 in NEW4)if(S[k4]===undefined)S[k4]=NEW4[k4];
save();

var QN={home:'البيت',work:'الشغل'};
$('bUi').insertAdjacentHTML('beforebegin','<button class="q" id="q_home">البيت</button><button class="q" id="q_work">الشغل</button>');
function saveQuick(k){
 modal('<h3>'+QN[k]+'</h3><p class="mut" style="margin-bottom:.8rem">'+(S.quick[k]?'تحفظ موقعك الحالي بدل القديم؟':'احفظ موقعك الحالي كـ'+QN[k])+'</p><button class="pri" id="qs">احفظ موقعي</button> <button id="qc">إلغاء</button>');
 $('qc').onclick=closeModal;
 $('qs').onclick=function(){if(!pos)return toast('الـ GPS ما اشتغل بعد');S.quick[k]={lat:pos.lat,lon:pos.lon};save();closeModal();toast('انحفظ '+QN[k])};
}
function goQuick(k){
 var p=S.quick[k];if(!p)return saveQuick(k);
 var a=document.createElement('a');a.href='https://www.waze.com/ul?ll='+p.lat+','+p.lon+'&navigate=yes';a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
}

var held=false,holdT=null,hx=0,hy=0;
function hold(el,fn){
 el.addEventListener('pointerdown',function(e){held=false;hx=e.clientX;hy=e.clientY;clearTimeout(holdT);holdT=setTimeout(function(){held=true;fn()},650)});
 ['pointerup','pointercancel','pointerleave'].forEach(function(n){el.addEventListener(n,function(){clearTimeout(holdT)})});
 el.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-hx)+Math.abs(e.clientY-hy)>12)clearTimeout(holdT)});
 el.addEventListener('contextmenu',function(e){e.preventDefault()});
}
document.addEventListener('pointerdown',function(){held=false},true);
document.addEventListener('click',function(e){if(held){held=false;e.stopPropagation();e.preventDefault()}},true);
['home','work'].forEach(function(k){var b=$('q_'+k);b.onclick=function(){goQuick(k)};hold(b,function(){saveQuick(k)})});
Object.keys(els).forEach(function(id){
 var d=els[id],t=null;
 hold(d,function(){d.classList.add('tools');clearTimeout(t);t=setTimeout(function(){d.classList.remove('tools')},6000)});
});
if(!S.hint){S.hint=1;save();setTimeout(function(){toast('اضغط مطولاً على أي قسم حتى تطلع أزرار تبديل وتغيير الشكل')},1500)}

var fullTried=false;
document.addEventListener('click',function(e){
 if(fullTried||S.autoFull!=='on'||e.target.id==='bFull')return;fullTried=true;
 var d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;
 if(f&&!document.fullscreenElement&&!document.webkitFullscreenElement){var r=f.call(d);if(r&&r['catch'])r['catch'](function(){})}
},true);

var auto=false,moveSince=0,stopSince=0,snooze=0;
function enterAuto(){
 auto=true;closeModal();
 if(S.ui!=='map'&&S.ui!=='drive'){
  var vis=Object.keys(els).filter(function(id){return els[id].style.display!=='none'&&id!=='speed'});
  var other=vis.indexOf('map')>=0?'map':vis[0]||'clock';
  Object.keys(els).forEach(function(id){els[id].style.display='none'});
  place('speed','0','62%');place(other,'62.5%','37.5%');
  if(other==='map'&&!$('map').src)centerMap();
 }
 document.body.classList.add('auto');
 setTimeout(function(){gkey='';drawGauge()},420);
}
function exitAuto(){auto=false;layout()}
document.addEventListener('click',function(e){if(auto){snooze=Date.now()+20000;e.stopPropagation();e.preventDefault();exitAuto()}},true);

var tr=null,trStop=0,trPrev=trip,shown=0;
function summary(t){
 var min=Math.max(1,Math.round((t.end-t.start)/60000)),avg=t.moving>0?t.dist/t.moving*3.6+(+S.corr||0):0;
 modal('<h3>ملخص الرحلة</h3><div class="stats"><div>المسافة<b>'+(t.dist/1000).toFixed(1)+'</b>كم</div><div>الوقت<b>'+min+'</b>دقيقة</div></div><div class="stats"><div>معدل السرعة<b>'+Math.round(avg)+'</b>كم/س</div><div>أعلى سرعة<b>'+Math.round(t.max)+'</b>كم/س</div></div><button class="pri" id="tok">تمام</button>');
 $('tok').onclick=closeModal;t.seen=1;save();
}
setInterval(function(){
 var now=Date.now(),v=fixed(shownSpeed),d=trip-trPrev;trPrev=trip;
 if(v>10){stopSince=0;if(!moveSince)moveSince=now}else if(v<1){moveSince=0;if(!stopSince)stopSince=now}else{moveSince=0;stopSince=0}
 if(S.autoDrive==='on'){
  if(!auto&&moveSince&&now-moveSince>=4000&&now>snooze)enterAuto();
  else if(auto&&stopSince&&now-stopSince>=8000)exitAuto();
 }else if(auto)exitAuto();
 if(v>5){
  if(!tr)tr={start:now,end:now,dist:0,moving:0,max:0,seen:0};
  tr.end=now;tr.moving+=1;tr.dist+=d;if(v>tr.max)tr.max=v;trStop=0;
  if(tr.dist>300&&++shown%10===0){S.lastTrip=tr;save()}
 }else if(tr){
  tr.dist+=d;if(!trStop)trStop=now;
  if(now-trStop>180000){if(tr.dist>300){S.lastTrip=tr;save();summary(tr)}tr=null;trStop=0}
 }
},1000);
window.addEventListener('pagehide',function(){if(tr&&tr.dist>300){S.lastTrip=tr;save()}});
if(S.lastTrip&&!S.lastTrip.seen&&Date.now()-S.lastTrip.end>180000)summary(S.lastTrip);

var prevSet=$('bSet').onclick;
$('bSet').onclick=function(){
 prevSet();
 function sel(id,cur){return'<select id="'+id+'">'+opts({on:'شغال',off:'مطفي'},cur)+'</select>'}
 $('sok').insertAdjacentHTML('beforebegin','<h3>وضع السياقة التلقائي</h3>'+sel('sauto',S.autoDrive)+'<h3>ملء الشاشة من أول لمسة</h3>'+sel('sfull',S.autoFull)+'<p style="margin:.8rem 0"><button id="slast">آخر رحلة</button></p>');
 $('slast').onclick=function(){if(S.lastTrip)summary(S.lastTrip);else toast('ما مسجلة رحلة بعد')};
 var ok=$('sok').onclick;
 $('sok').onclick=function(){S.autoDrive=$('sauto').value;S.autoFull=$('sfull').value;ok()};
};
