'use strict';
var UIS={classic:'كلاسيك',side:'شريط جانبي',trio:'قمرة قيادة',map:'خريطة كاملة',drive:'وضع السياقة'};
var CLKS=['digital','analog','flip','ring','words'];
var NEW3={ui:'classic',trio:['map','speed','clock'],float:'speed',clk:'analog',zones:'on'};
for(var k3 in NEW3)if(S[k3]===undefined)S[k3]=NEW3[k3];
save();

var baseLayout=layout,baseSet=setPane;
function place(id,right,width,top){var d=els[id];d.style.display='flex';d.style.right=right;d.style.width=width;d.style.top=top||'0'}
layout=function(){
 document.body.className='ui-'+S.ui;
 Object.keys(els).forEach(function(id){var s=els[id].style;els[id].classList.remove('float');s.top=s.bottom=s.zIndex=s.right=s.width='';$('d_'+id).className=''});
 if(S.ui==='classic'||S.ui==='side'){baseLayout()}
 else{
  Object.keys(els).forEach(function(id){els[id].style.display='none'});
  var on=[];
  if(S.ui==='trio'){on=S.trio;place(on[0],'0','36%');place(on[1],'36.5%','33%');place(on[2],'70%','30%')}
  else if(S.ui==='map'){on=['map',S.float];place('map','0','100%');var f=els[S.float];place(S.float,'62%','36%');f.style.top='28%';f.style.bottom='.6rem';f.style.zIndex=3;f.classList.add('float')}
  else{on=['speed','clock'];place('speed','0','62%');place('clock','62.5%','37.5%')}
  on.forEach(function(id){$('d_'+id).className='on'});
  $('bSplit').className='';
  if(on.indexOf('map')>=0&&!$('map').src)centerMap();
 }
 setTimeout(function(){gkey='';drawGauge();drawClock()},420);
};
setPane=function(i,id){
 if(S.ui==='trio'){var j=S.trio.indexOf(id);if(j>=0)S.trio[j]=S.trio[i];S.trio[i]=id}
 else if(S.ui==='map'){if(id==='map')return;S.float=id}
 else if(S.ui==='drive')return;
 else return baseSet(i,id);
 save();layout();
};
Object.keys(els).forEach(function(id){els[id].querySelector('.hd button').onclick=function(){pick(S.ui==='trio'?S.trio.indexOf(id):S.ui==='map'?0:S.panes.indexOf(id))}});
function setUi(u){S.ui=u;save();layout()}
$('bSplit').insertAdjacentHTML('beforebegin','<button id="bUi" class="pri">الواجهة</button>');
$('bUi').onclick=function(){
 modal('<h3>اختار الواجهة</h3><div class="tiles">'+Object.keys(UIS).map(function(u){return'<button class="tile'+(S.ui===u?' on':'')+'" data-u="'+u+'">'+UIS[u]+'</button>'}).join('')+'</div><h3>ألوان العداد تتغير ويا السرعة</h3><button id="zb">'+(S.zones==='on'?'شغالة':'مطفية')+'</button>');
 Array.prototype.forEach.call($('box').querySelectorAll('[data-u]'),function(b){b.onclick=function(){closeModal();setUi(b.getAttribute('data-u'))}});
 $('zb').onclick=function(){S.zones=S.zones==='on'?'off':'on';save();gkey='';this.textContent=S.zones==='on'?'شغالة':'مطفية'};
};
var oldSplit=$('bSplit').onclick;
$('bSplit').onclick=function(){if(S.ui!=='classic'&&S.ui!=='side')return setUi('classic');oldSplit()};

var baseGauge=drawGauge,prev=0,zone='';
drawGauge=function(){
 var t=THEMES[S.theme]||THEMES.gold,ac=t[3],v=fixed(shownSpeed),z=S.zones!=='on'?ac:v<1?ac:v<60?'#2ee6a6':v<=(S.limit||100)?'#ffc14d':'#ff4d61';
 if(z!==zone){zone=z;gkey=''}
 t[3]=z;baseGauge();t[3]=ac;
};
$('b_speed').insertAdjacentHTML('beforeend','<div id="accel"><i></i></div>');
setInterval(function(){
 var v=fixed(shownSpeed),d=v-prev;prev=v;
 var w=Math.min(Math.abs(d)*8,50),i=$('accel').firstChild;i.style.width=w+'%';i.style.left=(d<0?50-w:50)+'%';i.style.background=d<0?'#ff4d61':'#2ee6a6';
 els.speed.classList.toggle('over',!!S.limit&&v>S.limit);
},400);
$('b_speed').onclick=function(e){
 var r=this.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';this.appendChild(s);setTimeout(function(){s.remove()},800);
 if(!lastFix||Date.now()-lastFix>8000){startGps();toast('نحاول نشغل الـ GPS')}
 else $('bStyle').onclick();
};

var box=$('b_clock');box.id='b_clk';
var dummy=document.createElement('div');dummy.id='b_clock';dummy.style.display='none';document.body.appendChild(dummy);
els.clock.querySelector('.hd').insertAdjacentHTML('beforeend','<button id="bClk">غير الشكل</button>');
function nextClk(){S.clk=CLKS[(CLKS.indexOf(S.clk)+1)%CLKS.length];save();box.innerHTML='';drawClock()}
$('bClk').onclick=nextClk;box.onclick=nextClk;
var HOURS=['الثنتعش','الوحدة','الثنتين','الثلاثة','الأربعة','الخمسة','الستة','السبعة','الثمانية','التسعة','العشرة','الحدعش'];
function drawClock(){
 if(els.clock.style.display==='none')return;
 var n=new Date(),h=n.getHours()%12,m=n.getMinutes(),s=n.getSeconds(),d=n.toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'});
 var info='<div style="font-size:1.3rem">'+d+'</div><div class="mut">'+(wx.temp===null?'':wx.temp+'° '+WX[wx.kind])+'</div>';
 if(S.clk==='digital'){box.innerHTML='<div class="center"><div class="big" style="font-size:'+(S.ui==='trio'||S.ui==='drive'?4.2:6.5)+'rem">'+(h||12)+':'+pad(m)+':'+pad(s)+'</div>'+info+'</div>';return}
 if(S.clk==='flip'){var z=S.ui==='trio'||S.ui==='drive'?' style="font-size:3.6rem"':'';box.innerHTML='<div class="center"><div class="flip"><b'+z+'>'+pad(h||12)+'</b><b'+z+'>'+pad(m)+'</b></div><div class="mut" style="margin:.5rem">'+pad(s)+'</div>'+info+'</div>';return}
 if(S.clk==='words'){var q=m<5?'':m<10?' وخمسة':m<15?' وعشرة':m<20?' وربع':m<25?' وثلث':m<30?' ونص إلا خمسة':m<35?' ونص':m<40?' ونص وخمسة':m<45?' إلا ثلث':m<50?' إلا ربع':m<55?' إلا عشرة':' إلا خمسة';box.innerHTML='<div class="center"><div class="words">الساعة '+HOURS[(h+(m>=40?1:0))%12]+q+'</div>'+info+'</div>';return}
 var cv=$('clkc');if(!cv){box.innerHTML='<canvas id="clkc"></canvas>';cv=$('clkc')}
 var W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;cv.width=W;cv.height=H;
 var g=cv.getContext('2d'),t=THEMES[S.theme]||THEMES.gold,ac=t[3],fg=t[5],r=Math.min(W*.44,H*.42),cx=W/2,cy=H*.46,i,a;
 g.lineCap='round';g.textAlign='center';g.textBaseline='middle';
 function arc(rad,f,c,lw){g.beginPath();g.arc(cx,cy,rad,-Math.PI/2,-Math.PI/2+Math.PI*2*f);g.strokeStyle=c;g.lineWidth=lw;g.shadowColor=ac;g.shadowBlur=r*.08;g.stroke();g.shadowBlur=0}
 function hand(f,len,c,lw){a=f*Math.PI*2-Math.PI/2;g.beginPath();g.moveTo(cx-Math.cos(a)*r*.12,cy-Math.sin(a)*r*.12);g.lineTo(cx+Math.cos(a)*r*len,cy+Math.sin(a)*r*len);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
 function txt(x,px,py,size,c){g.fillStyle=c;g.font='bold '+Math.round(size)+'px Roboto,Tahoma';g.fillText(x,px,py)}
 if(S.clk==='analog'){
  var gr=g.createRadialGradient(cx,cy-r*.4,r*.1,cx,cy,r);gr.addColorStop(0,'#3a3f4b');gr.addColorStop(1,'#050608');g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=gr;g.fill();arc(r*1.02,1,ac,r*.04);
  for(i=0;i<60;i++){a=i*Math.PI/30;var big=i%5===0;g.beginPath();g.moveTo(cx+Math.cos(a)*r*(big?.82:.9),cy+Math.sin(a)*r*(big?.82:.9));g.lineTo(cx+Math.cos(a)*r*.95,cy+Math.sin(a)*r*.95);g.strokeStyle=big?ac:'rgba(255,255,255,.3)';g.lineWidth=big?r*.025:r*.008;g.stroke()}
  [12,3,6,9].forEach(function(x){a=x*Math.PI/6-Math.PI/2;txt(x,cx+Math.cos(a)*r*.66,cy+Math.sin(a)*r*.66,r*.15,'#fff')});
  hand((h+m/60)/12,.5,'#fff',r*.06);hand((m+s/60)/60,.74,'#fff',r*.038);hand(s/60,.84,ac,r*.014);
  g.beginPath();g.arc(cx,cy,r*.05,0,7);g.fillStyle=ac;g.fill();
 }else{
  arc(r,1,'rgba(255,255,255,.08)',r*.07);arc(r*.86,1,'rgba(255,255,255,.08)',r*.07);
  arc(r,(m+s/60)/60,ac,r*.07);arc(r*.86,(h+m/60)/12,fg,r*.07);
  txt((h||12)+':'+pad(m),cx,cy,r*.44,fg);txt(pad(s),cx,cy+r*.4,r*.16,ac);
 }
 txt(d,cx,H-Math.max(14,r*.1),Math.max(13,r*.1),fg);
}
setInterval(drawClock,1000);
layout();
