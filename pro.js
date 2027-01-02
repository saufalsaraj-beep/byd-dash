'use strict';
THEMES.gold=['ذهبي ملكي','#050403','#1d1609','#e8c46a','rgba(30,24,12,.84)','#fff8e6'];
THEMES.carbon=['كاربون أحمر','#050506','#1a090c','#ff3b4e','rgba(26,16,19,.86)','#fff0f1'];
THEMES.ice=['جليدي','#03101a','#0b2c40','#7ff3ff','rgba(10,38,56,.82)','#ecfdff'];
THEMES.emerald=['زمردي فخم','#020b08','#06281d','#2ee6a6','rgba(8,38,28,.84)','#eafff6'];
THEMES.rose=['ذهبي وردي','#12080a','#2a141a','#f2a7a0','rgba(44,22,28,.84)','#fff1ee'];
THEMES.silver=['فضي','#090a0c','#22262e','#d5dbe6','rgba(34,38,46,.84)','#ffffff'];
if(!S.v2){S.v2=1;S.theme='gold'}
var NEW={corr:3,kwh:0,charges:[],night:'auto',adhan:'on'};
for(var nk in NEW)if(S[nk]===undefined)S[nk]=NEW[nk];
save();

NAMES.fuel='الطاقة';
els.fuel.querySelector('.hd b').textContent='الطاقة';

function fixed(x){return x>=1?x+(+S.corr||0):0}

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
 $('sok').onclick=function(){S.corr=+$('scr').value||0;S.night=$('snt').value;S.adhan=$('sad').value;ok();watchTimes()};
};
applyTheme();fuel();watchTimes();setInterval(watchTimes,10000);
