'use strict';
THEMES.gold=['ذهبي ملكي','#050403','#1d1609','#e8c46a','rgba(30,24,12,.84)','#fff8e6'];
THEMES.carbon=['كاربون أحمر','#050506','#1a090c','#ff3b4e','rgba(26,16,19,.86)','#fff0f1'];
THEMES.ice=['جليدي','#03101a','#0b2c40','#7ff3ff','rgba(10,38,56,.82)','#ecfdff'];
THEMES.emerald=['زمردي فخم','#020b08','#06281d','#2ee6a6','rgba(8,38,28,.84)','#eafff6'];
THEMES.rose=['ذهبي وردي','#12080a','#2a141a','#f2a7a0','rgba(44,22,28,.84)','#fff1ee'];
THEMES.silver=['فضي','#090a0c','#22262e','#d5dbe6','rgba(34,38,46,.84)','#ffffff'];
if(!S.v2){S.v2=1;S.theme='gold';S.gauge='sport'}
var NEW={corr:3,kwh:0,charges:[],night:'auto',adhan:'on'};
for(var nk in NEW)if(S[nk]===undefined)S[nk]=NEW[nk];
save();

var ICONS={map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
speed:'<path d="M4 18a9 9 0 1 1 16 0M12 14l4-5"/><circle cx="12" cy="14" r="1.5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
pray:'<path d="M5 21v-8c0-4 4-5 7-9 3 4 7 5 7 9v8zM10 21v-4a2 2 0 0 1 4 0v4"/>',
fuel:'<path d="M13 3 5 14h6l-1 7 9-12h-6z"/>',
remind:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
links:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'};
NAMES.fuel='الطاقة';
els.fuel.querySelector('.hd b').textContent='الطاقة';
Object.keys(ICONS).forEach(function(id){$('d_'+id).innerHTML='<svg viewBox="0 0 24 24">'+ICONS[id]+'</svg><span>'+NAMES[id]+'</span>'});

var STYLES=['sport','neon','classic','digital'],boot=Date.now(),gkey='';
if(STYLES.indexOf(S.gauge)<0)S.gauge='sport';
$('bStyle').onclick=function(){S.gauge=STYLES[(STYLES.indexOf(S.gauge)+1)%STYLES.length];save();boot=Date.now();sweep()};
function sweep(){drawGauge();if(Date.now()-boot<1500)requestAnimationFrame(sweep)}
function fixed(x){return x>=1?x+(+S.corr||0):0}
drawGauge=function(){
 var cv=$('gauge'),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 var age=(Date.now()-boot)/1500,demo=age<1,real=fixed(shownSpeed),v=demo?220*Math.sin(age*Math.PI):real,top=maxSpeed>=1?fixed(maxSpeed):0;
 var key=[S.gauge,S.theme,v.toFixed(1),w,h,gps,Math.round(top),trip.toFixed(0),S.limit].join('|');
 if(key===gkey&&cv.width===w)return;gkey=key;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 var g=cv.getContext('2d'),t=THEMES[S.theme]||THEMES.gold,ac=t[3],fg=t[5],mu=S.theme==='light'?'#4a5b78':'rgba(255,255,255,.55)';
 var col=S.limit&&real>S.limit?'#ff4d61':ac,r=Math.min(w*.43,h*.37),cx=w/2,cy=h*.43,a0=Math.PI*.75,span=Math.PI*1.5,f=Math.min(v/220,1),an=a0+span*f,i,a;
 g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';
 function txt(s,x,y,size,c,glow){g.fillStyle=c;g.font='bold '+Math.round(size)+'px Roboto,Tahoma';g.shadowColor=col;g.shadowBlur=glow||0;g.fillText(s,x,y);g.shadowBlur=0}
 function arc(rad,from,to,c,lw,glow){g.beginPath();g.arc(cx,cy,rad,from,to);g.strokeStyle=c;g.lineWidth=lw;g.shadowColor=col;g.shadowBlur=glow||0;g.stroke();g.shadowBlur=0}
 function line(a,r1,r2,c,lw){g.beginPath();g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
 function face(){
  var gr=g.createRadialGradient(cx,cy-r*.4,r*.1,cx,cy,r*1.05);gr.addColorStop(0,'rgba(255,255,255,.13)');gr.addColorStop(.6,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,.75)');
  g.beginPath();g.arc(cx,cy,r*1.06,0,7);g.fillStyle=gr;g.fill();
  var rim=g.createLinearGradient(cx-r,cy-r,cx+r,cy+r);rim.addColorStop(0,'#fff');rim.addColorStop(.3,col);rim.addColorStop(.55,'#222');rim.addColorStop(.8,col);rim.addColorStop(1,'#eee');
  arc(r*1.08,0,7,rim,r*.035);
 }
 function ticks(labels){
  for(i=0;i<=44;i++){a=a0+span*i/44;var big=i%4===0;line(a,r*(big?.84:.9),r*.97,i/44<=f?col:'rgba(160,170,190,.45)',big?r*.022:r*.01);
   if(labels&&big)txt(i*5,cx+Math.cos(a)*r*.72,cy+Math.sin(a)*r*.72,r*.085,mu)}
 }
 function needle(){
  g.shadowColor=col;g.shadowBlur=r*.12;line(an,-r*.14,r*.8,col,r*.032);g.shadowBlur=0;
  var cap=g.createRadialGradient(cx-r*.04,cy-r*.04,1,cx,cy,r*.11);cap.addColorStop(0,'#fff');cap.addColorStop(.4,col);cap.addColorStop(1,'#111');
  g.beginPath();g.arc(cx,cy,r*.1,0,7);g.fillStyle=cap;g.fill();
 }
 g.lineCap='round';
 if(S.gauge==='sport'){face();ticks(false);arc(r*.77,a0,a0+span,'rgba(255,255,255,.08)',r*.07);if(f>0)arc(r*.77,a0,an,col,r*.07,r*.18);
  txt(Math.round(v),cx,cy,r*.55,fg,r*.08);txt('km/h',cx,cy+r*.38,r*.13,col)}
 else if(S.gauge==='classic'){face();ticks(true);needle();txt(Math.round(v),cx,cy+r*.5,r*.27,fg);txt('km/h',cx,cy+r*.74,r*.1,mu)}
 else if(S.gauge==='neon'){arc(r,a0,a0+span,'rgba(255,255,255,.1)',r*.03);arc(r*.86,0,7,'rgba(255,255,255,.06)',r*.01);
  if(f>0){arc(r,a0,an,col,r*.11,r*.3);g.beginPath();g.arc(cx+Math.cos(an)*r,cy+Math.sin(an)*r,r*.075,0,7);g.fillStyle='#fff';g.shadowColor=col;g.shadowBlur=r*.25;g.fill();g.shadowBlur=0}
  txt(Math.round(v),cx,cy,r*.72,fg,r*.14);txt('km/h',cx,cy+r*.48,r*.14,col)}
 else{txt(Math.round(v),cx,cy-r*.15,r*1.05,fg,r*.12);txt('km/h',cx,cy+r*.45,r*.16,col);
  g.lineCap='butt';for(i=0;i<30;i++){var on=i/30<f;g.fillStyle=on?col:'rgba(140,150,170,.2)';var bh=r*(.08+.2*i/30);g.fillRect(cx-r+i*r/15,cy+r*.95-bh,r/15-3,bh)}}
 txt('أعلى: '+Math.round(top)+'   الرحلة: '+(trip/1000).toFixed(1)+' كم',cx,h-Math.max(34,r*.24),Math.max(13,r*.09),fg);
 txt(gps,cx,h-Math.max(13,r*.08),Math.max(11,r*.07),mu);
};

var BAT=7.68;
function num(n){return Math.round(n).toLocaleString('en')}
fuel=function(){
 var all=S.fuels.map(function(x){return{t:x.t,c:x.p||0,km:x.km||0,f:x}}).concat(S.charges.map(function(x){return{t:x.t,c:x.cost||0,km:x.km||0,e:x}})).sort(function(a,b){return a.t-b.t});
 var m=new Date(),mf=0,me=0,first=-1,last=-1,i,sum=0,per='—';
 all.forEach(function(x){var d=new Date(x.t);if(d.getMonth()===m.getMonth()&&d.getFullYear()===m.getFullYear()){if(x.f)mf+=x.c;else me+=x.c}});
 for(i=0;i<all.length;i++)if(all[i].km){if(first<0)first=i;last=i}
 if(first>=0&&all[last].km>all[first].km){for(i=first+1;i<=last;i++)sum+=all[i].c;per=num(sum*100/(all[last].km-all[first].km))}
 var lf=S.fuels[S.fuels.length-1],days=lf?Math.floor((Date.now()-lf.t)/86400000):null;
 var h='<div class="stats"><div>بنزين الشهر<b>'+num(mf)+'</b>د.ع</div><div>كهرباء الشهر<b>'+num(me)+'</b>د.ع</div><div>كل 100 كم<b>'+per+'</b>د.ع</div></div>';
 h+='<div class="mut" style="margin-bottom:.6rem">آخر مرة فوّلت: '+(days===null?'ما مسجل':days===0?'اليوم':'قبل '+days+' يوم')+'</div>';
 h+='<div class="row"><input id="fl" type="number" placeholder="لتر"><input id="fp" type="number" placeholder="المبلغ د.ع"><input id="fk" type="number" placeholder="العداد كم"><button class="pri" id="fa" style="min-width:6rem">فوّلت</button></div>';
 h+='<div class="row"><input id="c1" type="number" placeholder="من %"><input id="c2" type="number" placeholder="إلى %"><input id="ck" type="number" placeholder="العداد كم"><button class="pri" id="ca" style="min-width:6rem">شحنت</button></div>';
 h+='<div class="row"><span>سعر الكيلوواط (د.ع) من قائمتك</span><input id="kp" class="grow" type="number" value="'+(S.kwh||'')+'"><button id="ks">حفظ</button></div>';
 h+=all.slice(-6).reverse().map(function(x){return'<div class="item"><span>'+(x.f?'⛽ '+(x.f.l||'—')+' لتر':'⚡ '+x.e.kwh.toFixed(1)+' kWh')+' · '+new Date(x.t).toLocaleDateString('ar-IQ')+'</span><span>'+num(x.c)+' د.ع <button data-x="'+x.t+'">حذف</button></span></div>'}).join('');
 $('b_fuel').innerHTML=h;
 function odo(k){if(k>S.odo)S.odo=k}
 function done(msg){save();fuel();remind();if(msg)toast(msg)}
 $('fa').onclick=function(){var l=+$('fl').value||0,p=+$('fp').value||0,k=+$('fk').value||0;if(!l&&!p&&!k)return toast('اكتب اللترات أو المبلغ');S.fuels.push({t:Date.now(),l:l,p:p,km:k});odo(k);done('انحفظت')};
 $('ca').onclick=function(){var a=+$('c1').value||0,b=+$('c2').value||0,k=+$('ck').value||0;if(b<=a||b>100||a<0)return toast('اكتب نسبة الشحن من وإلى');var kwh=(b-a)/100*BAT/.9;S.charges.push({t:Date.now(),kwh:kwh,cost:kwh*S.kwh,km:k,to:b});odo(k);done(S.kwh?'انحفظت':'انحفظت، بس حدد سعر الكيلوواط')};
 $('ks').onclick=function(){S.kwh=+$('kp').value||0;done('انحفظ السعر')};
 Array.prototype.forEach.call($('b_fuel').querySelectorAll('[data-x]'),function(b){b.onclick=function(){var t=+b.getAttribute('data-x');function keep(x){return x.t!==t}S.fuels=S.fuels.filter(keep);S.charges=S.charges.filter(keep);done()}});
};

var actx=null;
document.addEventListener('click',function(){var A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!actx)actx=new A();if(actx.state==='suspended')actx.resume()},true);
function chime(){
 if(!actx)return;[523,659,784,1047,784,1047].forEach(function(f,i){var o=actx.createOscillator(),v=actx.createGain(),t=actx.currentTime+i*.45;o.frequency.value=f;o.connect(v);v.connect(actx.destination);v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.25,t+.05);v.gain.exponentialRampToValueAtTime(.001,t+.9);o.start(t);o.stop(t+1)});
}
var dim=document.createElement('div');dim.id='dim';document.body.appendChild(dim);
var rang={};
function watchTimes(){
 var n=baghdad(),now=n.getUTCHours()*60+n.getUTCMinutes(),t=times(n),day=n.getUTCDate();
 dim.style.opacity=S.night==='on'||S.night==='auto'&&(now>=t[4]||now<t[1])?'.3':'0';
 if(S.adhan!=='on')return;
 [0,2,3,4,5].forEach(function(i){var left=t[i]-now,k=day+'-'+i+(left>0?'a':'b');
  if((left===10||left===0)&&!rang[k]){rang[k]=1;toast(left?'باقي 10 دقايق على أذان '+PN[i]:'حان وقت أذان '+PN[i]);chime()}});
}
var oldSet=$('bSet').onclick;
$('bSet').onclick=function(){
 oldSet();
 function sel(id,cur,o){return'<select id="'+id+'">'+opts(o,cur)+'</select>'}
 $('sok').insertAdjacentHTML('beforebegin','<h3>تصحيح العداد (كم/س تنضاف)</h3><input id="scr" type="number" value="'+S.corr+'"><h3>الوضع الليلي</h3>'+sel('snt',S.night,{auto:'تلقائي بعد المغرب',on:'دائماً',off:'مطفي'})+'<h3>تنبيه الأذان</h3>'+sel('sad',S.adhan,{on:'شغال',off:'مطفي'})+'<p style="margin:.8rem 0"><button id="stest">جرّب صوت التنبيه</button></p>');
 var ok=$('sok').onclick;
 $('stest').onclick=chime;
 $('sok').onclick=function(){S.corr=+$('scr').value||0;S.night=$('snt').value;S.adhan=$('sad').value;ok();gkey='';watchTimes()};
};
applyTheme();fuel();gkey='';sweep();watchTimes();setInterval(watchTimes,10000);
