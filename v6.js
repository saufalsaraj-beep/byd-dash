'use strict';
/* Futuristic interface with its own themes, built for the Seal 05 DM-i 55 km */
var CARSPEC={bat:7.68,ev:55,tank:65,vmax:180};
/* Car data. A native app can provide window.CarBridge; a web page gets null and shows estimates. */
function carData(k){
 try{var b=window.CarBridge;if(!b||!b[k])return null;var v=b[k]();return v===''||v===null||v===undefined||v<0?null:v}catch(e){return null}
}

function lost(){return!lastFix||Date.now()-lastFix>8000}
var HUDS={auto:'تلقائي (نهار وليل)',gold:'ذهبي ليلي',dots:'نقاط',day:'نهاري',neon:'أخضر نيون',jade:'زمردي',dusk:'غروب'};
var HT={
 gold:{b0:'#000',ac:'#e9c27a',fg:'#f4f4f6',mu:'#8c8a86',ln:'rgba(255,255,255,.13)',nf:'Michroma',car:'night',bar:'#050505'},
 dots:{b0:'#050506',ac:'#ffffff',fg:'#f6f3ec',mu:'#7d7b78',ln:'rgba(255,255,255,.13)',nf:'AnticS',bar:'#050506'},
 day:{b0:'#a9bfd8',ac:'#8fe3ff',fg:'#ffffff',mu:'#dbe7f5',ln:'rgba(255,255,255,.35)',nf:'TajawalB',car:'day',bar:'#5d7ea6'},
 neon:{b0:'#010706',ac:'#2ee6a6',fg:'#effff9',mu:'#6fae98',ln:'rgba(46,230,166,.28)',nf:'Michroma',bar:'#010706'},
 jade:{b0:'#000',ac:'#34e892',fg:'#f4f7f5',mu:'#8b928e',ln:'rgba(255,255,255,.13)',nf:'SairaL',car:'night',bar:'#0b0c0c'},
 dusk:{b0:'#111136',ac:'#9aa8ff',fg:'#ffffff',mu:'#8c8fc4',ln:'rgba(150,150,220,.25)',nf:'SairaL',car:'day',bar:'#0b0b27'}};
var NEW6={hud:'auto',kmAll:0,fuelMark:null};
for(var k6 in NEW6)if(S[k6]===undefined)S[k6]=NEW6[k6];
save();

var hud=document.createElement('div');hud.id='hud';
hud.innerHTML='<canvas id="hudc"></canvas><div id="hudf"><i style="font-family:Michroma">0</i><i style="font-family:SairaL">0</i><i style="font-family:AnticS">0</i><i style="font-family:TajawalB">0س</i><i style="font-family:TajawalR">0س</i></div><div id="hudbar"><button id="h_home">البيت</button><button id="h_work">الشغل</button><button id="h_fuel">الشحن والوقود</button><button id="h_theme">الثيم</button><button id="h_menu">القائمة</button><button id="h_set">الإعدادات</button></div>';
document.body.appendChild(hud);
var st6=document.createElement('style');
st6.textContent='@font-face{font-family:Michroma;src:url(fonts/Michroma.ttf)}@font-face{font-family:SairaL;src:url(fonts/Saira-Light.ttf)}@font-face{font-family:AnticS;src:url(fonts/AnticSlab-Regular.ttf)}@font-face{font-family:TajawalB;src:url(fonts/Tajawal-Bold.ttf)}@font-face{font-family:TajawalR;src:url(fonts/Tajawal-Regular.ttf)}#hud{position:fixed;top:0;left:0;width:100%;height:100%;display:none;z-index:5;background:#000;flex-direction:column;-webkit-user-select:none;user-select:none}#hudc{display:block;width:100%;flex:1;min-height:0;direction:ltr}#hudbar{display:flex;flex:none;padding:.4rem .6rem}#hudbar button{flex:1;margin:0 .3rem;min-width:0;padding:.3rem;font-family:TajawalB,Tahoma;font-size:1.05rem;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);box-shadow:none;border-radius:1rem}#hudf{position:absolute;opacity:0;pointer-events:none}.w:after{display:none}.w{-webkit-user-select:none;user-select:none}';
document.head.appendChild(st6);

['home','work'].forEach(function(k){var b=$('h_'+k);b.onclick=function(){goQuick(k)};hold(b,function(){saveQuick(k)})});
$('h_menu').onclick=function(){
 modal('<h3>القائمة</h3><div class="tiles">'+Object.keys(NAMES).map(function(id){return'<button class="tile" data-p="'+id+'">'+NAMES[id]+'</button>'}).join('')+'<button class="tile" id="mplaces">أماكني</button><button class="tile" id="mfull">ملء الشاشة</button></div>');
 Array.prototype.forEach.call($('box').querySelectorAll('[data-p]'),function(b){b.onclick=function(){closeModal();openPage(b.getAttribute('data-p'))}});
 $('mplaces').onclick=places;
 $('mfull').onclick=function(){closeModal();$('bFull').onclick()};
};
$('h_set').onclick=function(){$('bSet').onclick()};
$('h_fuel').onclick=function(){openPage('fuel')};
$('h_theme').onclick=function(){
 modal('<h3>ثيم الواجهة المستقبلية</h3><div class="tiles">'+Object.keys(HUDS).map(function(t){return'<button class="tile'+(S.hud===t?' on':'')+'" data-h="'+t+'">'+HUDS[t]+'</button>'}).join('')+'</div>');
 Array.prototype.forEach.call($('box').querySelectorAll('[data-h]'),function(b){b.onclick=function(){S.hud=b.getAttribute('data-h');save();hbg='';closeModal()}});
};
/* the button bar hides while driving; a tap on the screen brings it back for a few seconds */
var barOn=true,barT=0,barHold=0;
function bar6(now,v,off){
 var want=barOn;if(!off)want=barOn?v<5:v<1;if(barHold>now)want=true;
 if(want===barOn){barT=now;return}
 if(barHold>now||now-barT>2500){barOn=want;barT=now;$('hudbar').style.display=want?'':'none'}
}
function showBar(){barHold=performance.now()+7000}
$('hudbar').addEventListener('click',showBar);
var SG=null; /* where the road sign was drawn */
$('hudc').onclick=function(e){
 if(SG&&e){var b=this.getBoundingClientRect(),k=Math.min(b.width/1280,b.height/640),x=(e.clientX-b.left-(b.width-1280*k)/2)/k-SG[0],y=(e.clientY-b.top-(b.height-640*k)/2)/k-SG[1];if(Math.sqrt(x*x+y*y)<SG[2]+24&&tapRoad())return}
 showBar();if(lost()){startGps();toast('نحاول نشغل الـ GPS')}};

var page='',running=false,hbg='',back=document.createElement('canvas'),hist6=[],roadP=0,spin6=0,ringT=0,ringA=0,last6=0;
/* the dashboard is always on; a page (energy, reminders, prayer, shortcuts) covers it until the back button */
function openPage(id){
 page=id;
 Object.keys(els).forEach(function(k){els[k].style.display=k===id?'flex':'none';els[k].style.width='100%'});
 hud.style.display=id?'none':'flex';resize();
 if(id)return;
 sky.width=0;hbg='';
 if(!running){running=true;last6=0;requestAnimationFrame(draw6)}
}
window.onresize=function(){resize();if(!page)sky.width=0};

/* distance since the last refuel, counted only while the page is open */
var tripSeen=trip,saveTick=0;
function mark(list,key){
 var x=list[list.length-1];if(!x){S[key]=null;return}
 if(S[key]&&S[key].t===x.t)return;
 S[key]={t:x.t,km:Date.now()-x.t<600000?S.kmAll:null};save();
}
setInterval(function(){
 var d=trip-tripSeen;tripSeen=trip;if(d>0)S.kmAll+=d/1000;
 mark(S.fuels,'fuelMark');
 hist6.push(speedNow());if(hist6.length>120)hist6.shift();
 if(++saveTick%30===0)save();
},1000);
function speedNow(){var b=carData('speed');return b!==null?+b:fixed(shownSpeed)}
/* electric range: only a real value from a native app; the owner did not want an estimate */
function evLeft(){
 var r=carData('evRange');return r===null?null:{km:+r,pct:Math.min(1,r/CARSPEC.ev)};
}
function sinceFuel(){var m=S.fuelMark;return m&&m.km!==null?S.kmAll-m.km:null}
function nextService(){
 var best=null;S.service.forEach(function(s){var l=s.at-S.odo;if(S.odo&&(!best||l<best.left))best={n:s.n,left:l}});return best;
}
function themeNow(){
 if(HT[S.hud])return S.hud;
 var n=baghdad(),m=n.getUTCHours()*60+n.getUTCMinutes(),t=times(n);return m>=t[1]&&m<t[4]?'day':'gold';
}

/* car pictures, loaded only when a theme needs them */
var CARS={};
function carImg(n){if(!CARS[n]){CARS[n]=new Image();CARS[n].src='img/car-'+n+'.webp?v=2'}var c=CARS[n];return c.complete&&c.naturalWidth?c:null}

var g6=$('hudc').getContext('2d'),AR='TajawalR,Tahoma',ARB='TajawalB,Tahoma';
function t6(g,s,x,y,size,c,font,al){
 s=String(s);g.direction=/[\u0600-\u06FF]/.test(s)?'rtl':'ltr';g.textAlign=al||'center';g.textBaseline='middle';
 g.fillStyle=c;g.font=size+'px '+(font||AR);g.fillText(s,x,y);return g.measureText(s).width;
}
function line6(g,pts,c,lw){g.beginPath();g.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
function fill6(g,pts,c){g.beginPath();g.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=c;g.fill()}
function arc6(g,x,y,r,a,b,c,lw){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
function lin6(g,x0,y0,x1,y1,st){var q=g.createLinearGradient(x0,y0,x1,y1);for(var i=0;i<st.length;i+=2)q.addColorStop(st[i],st[i+1]);return q}
function glow6(g,x,y,rx,ry,c,a){g.save();g.translate(x,y);g.scale(1,ry/rx);var q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(.4,'rgba('+c+','+a*.38+')');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore()}

/* jade: half of the split dial, s=1 is the upper half. The path is a half disc with a rounded half dome cut out of it. */
var JY=322;
function dome6(g,s){
 var r=158,x=1044,b=JY-s*11,q=.3,u=s>0;
 g.moveTo(x-r+34,b);g.lineTo(x+r-34,b);g.quadraticCurveTo(x+r-2,b,x+Math.cos(q)*r,JY-s*Math.sin(q)*r);
 g.arc(x,JY,r,-s*q,-s*(Math.PI-q),u);g.quadraticCurveTo(x-r+2,b,x-r+34,b);g.closePath();
}
function frame6(g,s){g.beginPath();g.arc(1044,JY,182,s>0?Math.PI:0,s>0?0:Math.PI);g.closePath();dome6(g,s)}
/* dusk: the speed line runs from the bottom up the left side; 91 points, two km/h apart */
var DP=(function(){
 var p=[],d=[0],out=[],i,j=0,t,L,x0,y0;
 for(i=0;i<=8;i++)p.push([350-i*6,490]);
 for(i=1;i<=40;i++){t=i/40;p.push([(1-t)*(1-t)*(1-t)*302+3*(1-t)*(1-t)*t*206+3*(1-t)*t*t*156+t*t*t*140,(1-t)*(1-t)*(1-t)*490+3*(1-t)*(1-t)*t*490+3*(1-t)*t*t*458+t*t*t*374])}
 for(i=1;i<=20;i++)p.push([140-i*1.8,374-i*12.6]);
 for(i=1;i<p.length;i++){x0=p[i][0]-p[i-1][0];y0=p[i][1]-p[i-1][1];d.push(d[i-1]+Math.sqrt(x0*x0+y0*y0))}
 L=d[d.length-1];
 for(i=0;i<=90;i++){t=L*i/90;while(j<d.length-2&&d[j+1]<t)j++;x0=(t-d[j])/(d[j+1]-d[j]);out.push([p[j][0]+(p[j+1][0]-p[j][0])*x0,p[j][1]+(p[j+1][1]-p[j][1])*x0])}
 return out;
})();
function dpath(g,a,b,off){var i,q,r,n,x,y;g.beginPath();for(i=a;i<=b;i++){q=DP[Math.max(0,i-1)];r=DP[Math.min(90,i+1)];x=r[0]-q[0];y=r[1]-q[1];n=Math.sqrt(x*x+y*y);x=DP[i][0]+y/n*off;y=DP[i][1]-(r[0]-q[0])/n*off;if(i===a)g.moveTo(x,y);else g.lineTo(x,y)}}
/* slanted text, a little heavier than the font itself */
function it6(g,s,x,y,size,c,font,al,w){t6(g,s,x,y,0,c,font,al);g.font='italic '+size+'px '+font;g.fillText(s,x,y);if(w){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.strokeText(s,x,y)}return g.measureText(String(s)).width}
/* how much of the time between the last prayer and the next one has passed */
function prayerPart(){var n=baghdad(),t=times(n),m=n.getUTCHours()*60+n.getUTCMinutes()+n.getUTCSeconds()/60,i,l=[t[0],t[2],t[3],t[4],t[5]],a=l[4]-1440,b=l[0]+1440;for(i=0;i<5;i++){if(l[i]<=m)a=l[i];else{b=l[i];break}}return Math.max(0,Math.min(1,(m-a)/(b-a)))}
/* everything that never moves is painted once per theme and size */
function paintBack(name,W,H,k,ox,oy){
 back.width=W;back.height=H;
 var g=back.getContext('2d'),t=HT[name],i;
 g.fillStyle=t.b0;g.fillRect(0,0,W,H);g.setTransform(k,0,0,k,ox,oy);g.lineCap='round';
 if(name==='gold'){
  /* horizon haze */
  glow6(g,640,264,760,70,'190,196,210',.3);glow6(g,640,262,420,20,'255,246,226',.42);
  g.fillStyle=lin6(g,0,264,0,640,[0,'rgba(0,0,0,0)',.25,'rgba(0,0,0,.35)',1,'rgba(0,0,0,.2)']);g.fillRect(-600,264,2480,400);
  glow6(g,640,560,620,150,'150,152,165',.2);
  g.fillStyle=lin6(g,20,0,1260,0,[0,'rgba(255,255,255,0)',.3,'rgba(255,255,255,.3)',.5,'rgba(255,255,255,.75)',.7,'rgba(255,255,255,.3)',1,'rgba(255,255,255,0)']);g.fillRect(20,263,1240,1.4);
  /* gear tray */
  g.beginPath();g.moveTo(370,-12);g.lineTo(446,56);g.quadraticCurveTo(458,68,478,68);g.lineTo(802,68);g.quadraticCurveTo(822,68,834,56);g.lineTo(910,-12);
  g.fillStyle=lin6(g,0,-10,0,68,[0,'rgba(255,255,255,.02)',1,'rgba(255,255,255,.13)']);g.fill();
  g.strokeStyle=lin6(g,370,0,910,0,[0,'rgba(255,255,255,0)',.22,'rgba(255,255,255,.35)',.5,'rgba(255,255,255,.95)',.78,'rgba(255,255,255,.35)',1,'rgba(255,255,255,0)']);g.lineWidth=1.8;g.stroke();
  /* road */
  fill6(g,[606,268,674,268,898,700,382,700],lin6(g,0,268,0,650,[0,'rgba(120,122,132,.05)',.5,'rgba(120,122,132,.26)',1,'rgba(90,92,102,.34)']));
  [-1,1].forEach(function(s){
   function X(d){return 640+s*d}
   line6(g,[X(34),268,X(258),700],lin6(g,0,268,0,650,[0,'rgba(255,255,255,.05)',.4,'rgba(255,255,255,.55)',1,'rgba(255,255,255,.95)']),2);
   /* metal ribbon */
   g.beginPath();g.moveTo(X(62),268);g.bezierCurveTo(X(190),410,X(250),505,X(302),540);g.bezierCurveTo(X(345),568,X(450),574,X(660),612);
   g.lineTo(X(660),622);g.bezierCurveTo(X(450),592,X(330),590,X(284),560);g.bezierCurveTo(X(236),528,X(170),420,X(56),268);g.closePath();
   g.fillStyle=lin6(g,X(56),268,X(660),620,[0,'rgba(120,120,128,.1)',.25,'rgba(165,166,174,.55)',.46,'#f5f5f8',.58,'#9b9ca4',.8,'rgba(90,90,98,.5)',1,'rgba(60,60,66,0)']);g.fill();
   g.beginPath();g.moveTo(X(62),268);g.bezierCurveTo(X(190),410,X(250),505,X(302),540);g.bezierCurveTo(X(345),568,X(450),574,X(660),612);
   g.strokeStyle=lin6(g,X(62),0,X(660),0,[0,'rgba(255,255,255,0)',.35,'rgba(255,255,255,.9)',.6,'rgba(233,194,122,.7)',1,'rgba(233,194,122,0)']);g.lineWidth=1.6;g.stroke()});
  glow6(g,640,596,250,38,'255,70,45',.2);
  glow6(g,640,590,190,26,'0,0,0',.95);
 }
 if(name==='dots'){
  glow6(g,640,500,520,210,'214,170,90',.2);glow6(g,640,300,330,330,'120,120,130',.1);
  g.fillStyle='#050506';g.beginPath();g.arc(640,300,236,0,7);g.fill();
  glow6(g,640,300,236,236,'70,70,80',.22);
  arc6(g,640,300,236,0,7,'rgba(255,255,255,.16)',2.5);
  /* bezel */
  g.beginPath();g.moveTo(74,704);g.lineTo(60,652);g.bezierCurveTo(0,420,20,150,150,70);g.bezierCurveTo(260,10,1020,10,1130,70);g.bezierCurveTo(1260,150,1280,420,1220,652);g.lineTo(1206,704);
  g.strokeStyle=lin6(g,0,0,0,650,[0,'rgba(255,255,255,.3)',.5,'rgba(255,255,255,.1)',1,'rgba(214,170,90,.35)']);g.lineWidth=1.6;g.stroke();
 }
 if(name==='day'){
  var hy=286;
  g.fillStyle=lin6(g,0,-10,0,hy,[0,'#4f86bd',.4,'#86add6',.75,'#d6bfcb',1,'#f6cdbb']);g.fillRect(-700,-60,2680,hy+60);
  glow6(g,820,hy,620,150,'255,226,200',.65);
  [[176,40,210,1.1,'#8fb2d8','#c3d0e4','#7fa3cd'],[208,34,160,3.9,'#4e83bb','#86add3','#3f72ad'],[240,24,128,0.4,'#1d5797','#4c86bf','#17477f']].forEach(function(m,n){
   function R(x,o){return m[0]+22*n*.2+o+Math.sin(x/m[2]+m[3])*m[1]+Math.sin(x/(m[2]*.47)+m[3]*2.3)*m[1]*.34}
   var a=[-700,hy],x,f;for(x=-700;x<=1980;x+=10)a.push(x,Math.min(hy,R(x,0)));a.push(1980,hy);
   fill6(g,a,lin6(g,0,m[0]-m[1],0,hy,[0,m[5],.55,m[4],1,m[6]]));
   /* flowing folds */
   for(f=1;f<=3;f++){var u=[],d=[];for(x=-700;x<=1980;x+=10){var y=R(x,0),sh=(Math.sin(x/(m[2]*.8)+f*1.7+n)+1)*16*f;u.push(x,Math.min(hy,y+sh*.55));d.unshift(Math.min(hy,y+sh*.55+10+7*f));d.unshift(x)}fill6(g,u.concat(d),f%2?'rgba(255,255,255,.1)':'rgba(8,40,90,.16)')}
   a=[];for(x=-700;x<=1980;x+=10)a.push(x,Math.min(hy,R(x,0)));line6(g,a,'rgba(255,255,255,.55)',1.3)});
  /* glossy ground with the hills mirrored in it */
  g.fillStyle=lin6(g,0,hy,0,650,[0,'#d9c6cf',.1,'#a5b8d2',.5,'#8fa9c9',1,'#5d7ea6']);g.fillRect(-700,hy,2680,500);
  var py=Math.round(oy+hy*k),ph=Math.round(190*k);g.save();g.setTransform(1,0,0,-1,0,2*py);g.globalAlpha=.34;g.drawImage(back,0,py-ph,W,ph,0,py-ph,W,ph);g.restore();
  g.fillStyle=lin6(g,0,hy,0,hy+190,[0,'rgba(143,169,201,0)',1,'rgba(143,169,201,.95)']);g.fillRect(-700,hy,2680,190);
  g.fillStyle=lin6(g,0,hy+189,0,650,[0,'rgba(143,169,201,.95)',1,'#5d7ea6']);g.fillRect(-700,hy+189,2680,400);
  /* lane */
  fill6(g,[612,hy,668,hy,908,700,372,700],lin6(g,0,hy,0,650,[0,'rgba(255,255,255,.12)',.35,'rgba(235,246,255,.62)',1,'rgba(240,248,255,.86)']));
  [-1,1].forEach(function(s){line6(g,[640+s*28,hy,640+s*268,700],lin6(g,0,hy,0,650,[0,'rgba(120,220,255,0)',.4,'rgba(90,205,255,.9)',1,'#5fd3ff']),3)});
  /* side tint so white text stays readable */
  [-1,1].forEach(function(s){g.fillStyle=lin6(g,640+s*760,0,640+s*230,0,[0,'rgba(10,45,100,.6)',.6,'rgba(10,45,100,.4)',1,'rgba(10,45,100,0)']);g.fillRect(s<0?-700:870,-60,1110,760)});
  g.fillStyle=lin6(g,0,-10,0,90,[0,'rgba(10,45,100,.4)',1,'rgba(10,45,100,0)']);g.fillRect(-700,-60,2680,150);
  glow6(g,640,574,180,26,'10,25,55',.85);
 }
 if(name==='dusk'){
  var hz=330,vx=930;
  g.clearRect(-700,-60,2680,800);
  /* evening sky on the right, fading into the dark left side */
  g.fillStyle=lin6(g,0,-20,0,hz,[0,'#1b1a48',.35,'#1a2a62',.7,'#3b4f86',.88,'#596391',1,'#8d7891']);g.fillRect(430,-60,1550,hz+60);
  g.save();g.beginPath();g.rect(430,-60,1550,hz+60);g.clip();glow6(g,vx,hz,470,52,'255,190,150',.85);glow6(g,vx,hz,200,16,'255,235,215',.8);g.restore();
  g.fillStyle=lin6(g,0,-20,0,130,[0,'rgba(24,23,62,.9)',1,'rgba(24,23,62,0)']);g.fillRect(429,-60,1552,190);
  g.fillStyle=lin6(g,0,hz,0,680,[0,'#15153c',.3,'#0f0f33',1,'#0a0a25']);g.fillRect(430,hz,1550,420);
  g.save();g.beginPath();g.rect(430,hz,1550,400);g.clip();glow6(g,vx,hz,420,46,'255,190,160',.38);g.restore();
  g.globalCompositeOperation='destination-out';g.fillStyle=lin6(g,430,0,800,0,[0,'#000',.35,'rgba(0,0,0,.8)',.7,'rgba(0,0,0,.25)',1,'rgba(0,0,0,0)']);g.fillRect(420,-60,385,800);
  g.globalCompositeOperation='destination-over';g.fillStyle=lin6(g,0,-20,0,680,[0,'#17163c',.5,'#111136',1,'#0b0b27']);g.fillRect(-700,-60,2680,800);g.globalCompositeOperation='source-over';
  /* road */
  fill6(g,[vx-3,hz,vx+3,hz,vx+300,576,vx-300,576],lin6(g,0,hz,0,576,[0,'rgba(190,170,190,.42)',.4,'rgba(95,100,150,.3)',1,'rgba(60,64,120,0)']));
  [-1,1].forEach(function(s){line6(g,[vx+s*6,hz+5,vx+s*235,hz+222],lin6(g,0,hz,0,552,[0,'rgba(200,205,240,0)',.35,'rgba(200,205,240,.3)',1,'rgba(200,205,240,0)']),1.5)});
  /* flowing lines: down the left side, across, and along both edges of the road */
  for(i=0;i<12;i++){
   var fx=158+i*15,fy=479-i*6,bx=718-i*4,ba=lin6(g,0,150+i*5,0,fy,[0,'rgba(90,150,235,0)',.55,'rgba(90,150,235,.16)',1,'rgba(96,180,240,.5)']);
   g.lineWidth=1.2;g.strokeStyle=ba;g.beginPath();g.moveTo(fx-32,150+i*5);g.lineTo(fx,360-i*3);g.bezierCurveTo(fx+14,442-i*4,fx+66,fy,fx+150,fy);g.stroke();
   g.strokeStyle=lin6(g,fx+150,0,vx,0,[0,'rgba(96,180,240,.5)',.45,'rgba(96,170,235,.3)',.75,'rgba(96,170,235,.3)',1,'rgba(150,170,230,0)']);g.beginPath();g.moveTo(fx+150,fy);g.lineTo(bx-90,fy);g.quadraticCurveTo(bx-28,fy,bx,fy-14);g.lineTo(vx-4,hz+1);g.stroke();
   g.strokeStyle=lin6(g,vx,0,1300,0,[0,'rgba(150,170,230,0)',.3,'rgba(96,170,235,.3)',1,'rgba(96,170,235,.22)']);g.beginPath();g.moveTo(vx+4,hz+1);g.lineTo(1860-bx,fy-14);g.quadraticCurveTo(1888-bx,fy,1950-bx,fy);g.lineTo(1980,fy);g.stroke();
  }
  /* speed line, unlit */
  g.beginPath();g.moveTo(DP[90][0]+84,98);g.lineTo(DP[90][0]+14,98);g.quadraticCurveTo(DP[90][0]-3,98,DP[90][0],DP[90][1]);g.strokeStyle=lin6(g,DP[90][0],0,DP[90][0]+84,0,[0,'rgba(72,120,200,.75)',1,'rgba(72,120,200,0)']);g.lineWidth=3;g.stroke();
  dpath(g,0,90,0);g.strokeStyle='rgba(72,120,200,.75)';g.stroke();
  line6(g,[350,490,640,490],lin6(g,350,0,640,0,[0,'rgba(72,120,200,.75)',1,'rgba(72,120,200,0)']),3);
  /* bottom tray */
  g.beginPath();g.moveTo(-700,520);g.lineTo(560,520);g.quadraticCurveTo(594,520,612,548);g.lineTo(700,700);g.lineTo(-700,700);g.closePath();
  g.fillStyle=lin6(g,20,0,680,0,[0,'rgba(60,54,120,.12)',.5,'rgba(70,64,130,.4)',1,'rgba(98,88,160,.66)']);g.fill();
  g.strokeStyle=lin6(g,20,0,680,0,[0,'rgba(150,145,220,.05)',1,'rgba(165,160,230,.5)']);g.lineWidth=1.2;g.stroke();
  /* stands under the two corner values */
  [140,1170].forEach(function(x){[0,1,2].forEach(function(n){var y=590+n*9,w=66-n*2;fill6(g,[x-w+16,y-13,x+w-16,y-13,x+w,y,x-w,y],'rgba(92,86,190,'+(.3-n*.09)+')');g.fillStyle='rgba(112,104,225,'+(.6-n*.19)+')';g.fillRect(x-w,y,w*2,3.5)});glow6(g,x,582,60,12,'130,120,255',.3)});
  /* info pill */
  g.beginPath();g.moveTo(990,26);g.lineTo(1200,26);g.arc(1200,49,23,-Math.PI/2,Math.PI/2);g.lineTo(990,72);g.arc(990,49,23,Math.PI/2,Math.PI*1.5);g.closePath();g.fillStyle=lin6(g,0,26,0,72,[0,'rgba(120,120,190,.16)',1,'rgba(80,80,180,.42)']);g.fill();g.fillStyle='rgba(150,150,220,.5)';g.fillRect(1083,38,1,22);
 }
 if(name==='jade'){
  g.fillStyle=lin6(g,0,300,0,650,[0,'rgba(26,27,27,0)',1,'#1b1c1c']);g.fillRect(-700,300,2680,500);
  /* road: green haze on the horizon, then asphalt */
  g.save();g.beginPath();g.rect(400,120,480,136);g.clip();glow6(g,640,256,198,62,'40,190,110',.6);g.restore();
  fill6(g,[556,256,724,256,850,520,430,520],lin6(g,0,256,0,520,[0,'rgba(90,96,94,.02)',.5,'rgba(90,96,94,.2)',1,'rgba(90,96,94,.05)']));
  glow6(g,640,474,170,70,'190,205,198',.3);
  /* frame lines above and below the road */
  var fr6=lin6(g,400,0,880,0,[0,'rgba(255,255,255,0)',.25,'rgba(255,255,255,.35)',.5,'rgba(255,255,255,.95)',.75,'rgba(255,255,255,.35)',1,'rgba(255,255,255,0)']);
  line6(g,[400,84,506,84,548,106,732,106,774,84,880,84],fr6,2);line6(g,[400,548,506,548,548,526,732,526,774,548,880,548],fr6,2);
  [236,1044].forEach(function(x){
   glow6(g,x,JY,300,300,'70,80,76',.16);
   g.beginPath();g.arc(x,JY,204,0,7);g.fillStyle='#030404';g.fill();
   arc6(g,x,JY,204,0,7,lin6(g,0,JY-204,0,JY+204,[0,'rgba(255,255,255,.95)',.3,'rgba(255,255,255,.35)',1,'rgba(255,255,255,.09)']),2);
   arc6(g,x,JY,198,0,7,'rgba(255,255,255,.08)',1)});
  /* speed dial */
  g.lineCap='butt';arc6(g,236,JY,171,Math.PI*.75,Math.PI*2.25,'#1f2222',22);
  arc6(g,236,JY,159,0,7,lin6(g,0,JY-159,0,JY+159,[0,'rgba(255,255,255,.6)',.5,'rgba(255,255,255,.2)',1,'rgba(255,255,255,.07)']),1.4);
  for(i=0;i<=150;i++){var a=Math.PI*(.75+1.5*i/150);line6(g,[236+Math.cos(a)*114,JY+Math.sin(a)*114,236+Math.cos(a)*134,JY+Math.sin(a)*134],'rgba(255,255,255,'+(i%25?.13:.5)+')',1)}
  glow6(g,236,JY,112,112,'46,150,90',.42);
  /* split dial: dark upper band, white lower frame */
  frame6(g,1);g.fillStyle='#1d2020';g.fill('evenodd');
  frame6(g,-1);g.fillStyle=lin6(g,0,JY,0,JY+92,[0,'#ffffff',.25,'rgba(215,220,218,.75)',1,'rgba(255,255,255,0)']);g.fill('evenodd');
  arc6(g,1044,JY,160,Math.PI*.25,Math.PI*.75,'#242727',20);
  [236,1044].forEach(function(x){[-.5,0,1,.25,.75].forEach(function(p){if(p===0&&x<640||p===1&&x>640)return;var a=p*Math.PI;line6(g,[x+Math.cos(a)*146,JY+Math.sin(a)*146,x+Math.cos(a)*196,JY+Math.sin(a)*196],'rgba(255,255,255,.4)',1.2)})});
  g.lineCap='round';
 }
 if(name==='neon'){
  glow6(g,640,300,640,360,'16,120,90',.34);glow6(g,640,620,800,160,'20,200,140',.16);
  for(i=-14;i<=14;i++)line6(g,[640+i*26,462,640+i*181,700],lin6(g,0,462,0,650,[0,'rgba(46,230,166,0)',1,'rgba(46,230,166,.3)']),1);
  [470,482,500,526,562,612].forEach(function(y,n){line6(g,[-600,y,1880,y],'rgba(46,230,166,'+(.05+n*.035)+')',1)});
  [[640,290,232],[212,300,128],[1068,300,128]].slice(0,evLeft()?3:2).forEach(function(c,n){
   var r=c[2];g.beginPath();g.arc(c[0],c[1],r,0,7);var q=g.createRadialGradient(c[0],c[1],r*.3,c[0],c[1],r);q.addColorStop(0,'rgba(2,20,15,.95)');q.addColorStop(.8,'rgba(4,40,30,.75)');q.addColorStop(1,'rgba(46,230,166,.22)');g.fillStyle=q;g.fill();
   arc6(g,c[0],c[1],r,0,7,'rgba(46,230,166,.55)',1.6);arc6(g,c[0],c[1],r+9,-2.6,-.55,'rgba(46,230,166,.9)',2.5);arc6(g,c[0],c[1],r+9,.55,2.6,'rgba(46,230,166,.9)',2.5);
   arc6(g,c[0],c[1],r*.64,0,7,'rgba(46,230,166,.2)',1);
   for(i=0;i<72;i++){var a=i*Math.PI/36;line6(g,[c[0]+Math.cos(a)*(r-5),c[1]+Math.sin(a)*(r-5),c[0]+Math.cos(a)*(r-(i%6?9:14)),c[1]+Math.sin(a)*(r-(i%6?9:14))],'rgba(46,230,166,.4)',1)}});
  line6(g,[349,300,398,300],t.ac,2);if(evLeft())line6(g,[882,300,931,300],t.ac,2);
 }
}

function draw6(now){
 if(page){running=false;return}
 requestAnimationFrame(draw6);
 if(last6&&now-last6<48)return;
 var dt=last6?Math.min((now-last6)/1000,.2):.05;last6=now;
 bar6(now,speedNow(),carData('speed')===null&&lost());
 var cv=$('hudc'),R=Math.min(window.devicePixelRatio||1,2),W=Math.round(cv.clientWidth*R),H=Math.round(cv.clientHeight*R);if(!W||!H)return;
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;hbg=''}
 var name=themeNow(),t=HT[name],k=Math.min(W/1280,H/640),ox=(W-1280*k)/2,oy=(H-640*k)/2,g=g6,i,a,NF=t.nf+',Roboto,Tahoma';
 var bk6=name+(evLeft()?1:0);if(hbg!==bk6){hbg=bk6;paintBack(name,W,H,k,ox,oy);hud.style.background=t.bar;$('hudbar').style.color=t.fg}
 g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0);g.setTransform(k,0,0,k,ox,oy);g.lineCap='round';

 var v=speedNow(),off=carData('speed')===null&&lost(),over=!!S.limit&&v>S.limit,red='#ff4d5e',n;
 var shown=off?'--':String(Math.round(v)),f=off?0:Math.min(v/CARSPEC.vmax,1);
 roadP=(roadP+dt*v*.02)%1;spin6=(spin6+dt*(.05+v/90))%(Math.PI*2);
 var ev=evLeft(),sf=sinceFuel(),sv=nextService(),lf=S.fuels[S.fuels.length-1],fr=carData('fuelRange'),tp=carData('tirePressure');
 var top6=Math.round(maxSpeed>=1?fixed(maxSpeed):0),km=(trip/1000).toFixed(1);
 var fuel6=fr!==null?['مدى البنزين',Math.round(fr),'كم']:['آخر تفويلة',sf!==null?Math.round(sf):lf?Math.floor((Date.now()-lf.t)/86400000):'--',sf!==null?'كم':lf?'يوم':''];
 var evN=ev?Math.round(ev.km):'',evL='المدى الكهربائي';

 /* number with a small unit, starting at x */
 function val(x,y,num,unit,size,c){var w=t6(g,num,x,y,size,c||t.fg,NF,'left');if(unit)t6(g,unit,x+w+7,y+size*.1,Math.max(15,size*.5),t.mu,AR,'left')}
 function row(x0,x1,y,label,num,unit,c){val(x0,y,num,unit,name==='gold'||name==='neon'?20:26,c);var z=20;g.font='20px '+AR;var lw=g.measureText(label).width,room=(x1-x0)*.52;if(lw>room)z=Math.max(13,20*room/lw);t6(g,label,x1,y,z,t.mu,AR,'right');g.fillStyle=t.ln;g.fillRect(x0,y+21,x1-x0,1)}
 function gears(x,y,step,size){var gr=carData('gear')||(off?'':v>=1?'D':'P');['P','R','N','D'].forEach(function(s,j){var on=s===gr;t6(g,s,x+j*step,y,on?size*1.25:size,on?t.ac:t.mu,NF)})}
 function graph(x,y,w,h,c,rgb){
  if(hist6.length<2)return;var pk=60,j,px,py;for(j=0;j<hist6.length;j++)if(hist6[j]>pk)pk=hist6[j];
  g.beginPath();for(j=0;j<hist6.length;j++){px=x+w*j/119;py=y+h-h*hist6[j]/pk;if(j)g.lineTo(px,py);else g.moveTo(px,py)}
  g.strokeStyle=c;g.lineWidth=2.6;g.lineJoin='round';g.stroke();
  g.lineTo(px,y+h+14);g.lineTo(x,y+h+14);g.closePath();g.fillStyle=lin6(g,0,y,0,y+h+14,[0,'rgba('+rgb+',.42)',1,'rgba('+rgb+',0)']);g.fill();
  g.beginPath();g.arc(px,py,8,0,7);g.fillStyle='rgba('+rgb+',.35)';g.fill();g.beginPath();g.arc(px,py,4.2,0,7);g.fillStyle='#fff';g.fill();
 }
 /* limit of the current road, drawn like a road sign; it fills red above the limit */
 function sign(x,y,r){
  var l=roadLimit();SG=null;if(!l&&!RL.road)return;SG=[x,y,r];
  if(!l){g.globalAlpha=.6;if(g.setLineDash)g.setLineDash([6,7]);arc6(g,x,y,r*.86,0,7,t.fg,2);if(g.setLineDash)g.setLineDash([]);t6(g,'+',x,y+2,r*1.1,t.fg,ARB);g.globalAlpha=1;return}
  var hot=!off&&v>l;
  g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=hot?'#e0162b':'#fff';g.fill();g.beginPath();g.arc(x,y,r*.86,0,7);g.strokeStyle=hot?'#fff':'#e0162b';g.lineWidth=r*.2;g.stroke();
  t6(g,l,x,y+r*.06,r*(l>99?.78:.98),hot?'#fff':'#111',ARB);
 }
 function dashes(y0,y1,c){for(var j=0;j<7;j++){var p=(j+roadP)/7,p2=Math.min(1,p+.07),a=y0+(y1-y0)*p*p,b=y0+(y1-y0)*p2*p2;g.globalAlpha=.15+.75*p;line6(g,[640,a,640,b],c,1+5*p)}g.globalAlpha=1}
 function car(n,cx,bottom,w){var c=carImg(n);if(c)g.drawImage(c,cx-w/2,bottom-w*650/920,w,w*650/920)}
 /* rings under the car move only while driving; ringA eases between still (0) and moving (1) */
 /* low: opacity of the front part, where the prayer time is written over the rings */
 function rings(rgb,low){
  function ink(a){return lin6(g,0,120,0,195,[0,'rgba('+rgb+','+a.toFixed(3)+')',1,'rgba('+rgb+','+(a*low).toFixed(3)+')'])}
  var j,p,go=!off&&v>=1;ringA=Math.max(0,Math.min(1,ringA+(go?dt:-dt)/1.2));if(ringA)ringT+=dt;
  g.save();g.translate(640,560);g.scale(1,.3);arc6(g,0,0,206+4*ringA*Math.sin(ringT/.9),0,7,ink(.9),4);
  if(ringA<1)arc6(g,0,0,232,0,7,ink(.35*(1-ringA)),3);
  if(ringA)for(j=0;j<2;j++){p=(ringT/5+j/2)%1;arc6(g,0,0,208+62*p,0,7,ink(.55*ringA*Math.min(1,p*6)*(1-p)),3)}
  g.restore();
 }

 var d=new Date(),clock6=((d.getHours()%12)||12)+':'+pad(d.getMinutes()),date6=d.toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'}),wx6=wx.temp===null?'':wx.temp+'°';

 if(name==='gold'){
  gears(532,34,72,21);
  dashes(270,585,'#fff');
  g.globalAlpha=off?.3:.55+.45*Math.sin(now/420);fill6(g,[640,316,676,344,640,334,604,344],lin6(g,0,316,0,344,[0,'#fff0cf',1,'#c98d3a']));g.globalAlpha=1;
  rings('233,194,122',.15);car('night',640,598,372);
  t6(g,shown,640,160,122,over?red:lin6(g,0,100,0,215,[0,'#ffffff',.5,'#d5d6da',.56,'#8e9097',1,'#f1f1f4']),NF);
  t6(g,'km/h',640,240,17,t.mu,NF);sign(858,160,32);
  t6(g,'السرعة آخر دقيقتين',330,118,20,t.mu,AR,'right');graph(80,140,250,66,t.ac,'233,194,122');
  row(80,330,318,'أعلى سرعة',top6,'كم/س');row(80,330,368,'حد التنبيه',S.limit||'--',S.limit?'كم/س':'',over?red:null);row(80,330,418,tp!==null?'التايرات':'بطارية',tp!==null?tp:CARSPEC.bat,tp!==null?'':'kWh');
  if(ev){t6(g,evL,1200,118,20,t.mu,AR,'right');val(950,172,evN,'كم',46);
  for(i=0;i<20;i++){g.fillStyle=i<Math.round(ev.pct*20)?(ev.pct<.2?red:t.ac):'rgba(255,255,255,.12)';g.fillRect(950+i*12.6,212,9,7)}}
  row(950,1200,318,fuel6[0],fuel6[1],fuel6[2]);row(950,1200,368,'الرحلة',km,'كم');if(sv)row(950,1200,418,sv.n,sv.left>0?sv.left:0,'كم',sv.left<=500?red:null);
  t6(g,clock6,1200,40,26,t.fg,NF,'right');t6(g,date6,1068,41,19,t.mu,AR,'right');
  t6(g,wx6,80,40,32,t.fg,ARB,'left');t6(g,WX[wx.kind]||'',158,41,19,t.mu,AR,'left');
 }else if(name==='dots'){
  /* swirl of dots that turns with the car */
  for(i=0;i<44;i++)for(n=0;n<4;n++){a=i*Math.PI*2/44+n*.11+spin6*(n%2?-.35:.35);var rr=132+n*25+Math.sin(i*Math.PI*2/11+n*1.3)*7,sz=1.2+2.9*Math.abs(Math.sin(i*Math.PI/11+n*.9));
   g.beginPath();g.arc(640+Math.cos(a)*rr,300+Math.sin(a)*rr,sz,0,7);g.fillStyle=over?red:'#fff';g.globalAlpha=.35+.65*sz/4.1;g.fill()}
  g.globalAlpha=1;
  if(f>0){var s0=Math.PI*.9,s1=s0-Math.PI*1.8*f;g.beginPath();g.arc(640,300,236,s0,s1,true);g.strokeStyle=over?red:'rgba(255,255,255,.22)';g.lineWidth=13;g.stroke();g.strokeStyle=over?red:'#fff';g.lineWidth=4.5;g.stroke()}
  t6(g,shown,640,296,126,over?red:t.fg,NF);t6(g,'KMH',640,368,20,t.mu,NF);sign(862,500,32);
  function big(x,y,num,unit,label){t6(g,num,x,y,58,t.fg,NF);t6(g,(unit?unit+' · ':'')+label,x,y+44,20,t.mu,AR)}
  big(230,250,km,'كم','الرحلة');if(ev)big(1050,250,evN,'كم','كهربائي');
  big(230,404,top6,'كم/س','أعلى سرعة');big(1050,ev?404:327,fuel6[1],fuel6[2],fuel6[0]);
  t6(g,wx6,240,108,32,t.fg,NF);t6(g,WX[wx.kind]||'',300,110,20,t.mu,AR);
  t6(g,clock6,1040,108,36,t.fg,NF);t6(g,date6,1040,146,18,t.mu,AR);
  gears(160,540,46,25);
  if(ev)for(i=0;i<18;i++){g.fillStyle=ev&&i<Math.round(ev.pct*18)?(ev.pct<.2?red:'#e2c48d'):'rgba(255,255,255,.13)';g.beginPath();g.arc(965+i*10.5,540,3.4,0,7);g.fill()}
 }else if(name==='day'){
  dashes(290,570,'#57c8f7');rings('255,255,255',1);car('day',640,594,372);
  g.shadowColor='rgba(8,35,80,.45)';g.shadowBlur=16*k;t6(g,shown,215,236,168,over?'#ff3348':'#fff',NF);g.shadowBlur=0;
  t6(g,'km/h',215,330,24,t.mu,NF);sign(410,226,36);
  row(80,350,412,'الرحلة',km,'كم');row(80,350,464,'أعلى سرعة',top6,'كم/س');row(80,350,516,'حد التنبيه',S.limit||'--',S.limit?'كم/س':'');
  graph(930,160,270,90,'#ffffff','150,215,255');t6(g,'السرعة آخر دقيقتين',1065,284,19,t.mu,AR);
  if(ev){t6(g,evL,1200,356,20,t.mu,AR,'right');val(930,356,evN,'كم',36);
  for(i=0;i<20;i++){g.fillStyle=ev&&i<Math.round(ev.pct*20)?(ev.pct<.2?red:t.ac):'rgba(255,255,255,.28)';g.fillRect(930+i*13.6,386,10,7)}}
  row(930,1200,ev?430:412,fuel6[0],fuel6[1],fuel6[2]);if(sv)row(930,1200,ev?482:464,sv.n,sv.left>0?sv.left:0,'كم',sv.left<=500?'#ffb3bb':null);
  gears(544,40,64,27);
  t6(g,clock6,1200,42,36,t.fg,NF,'right');t6(g,date6,1096,43,20,t.mu,AR,'right');
  t6(g,wx6,80,42,34,t.fg,NF,'left');t6(g,WX[wx.kind]||'',140,43,20,t.mu,AR,'left');
 }else if(name==='jade'){
  var ja=Math.PI*.75,js=Math.PI*1.5*f,jn=Math.ceil(48*f),jp,ju=ev?ev.pct:Math.min(1,top6/CARSPEC.vmax);
  /* speed arc: fades in from the start and is brightest at the current speed */
  g.lineCap='butt';
  function mix(c,p){return'rgb('+c.map(function(z,q){return Math.round([31,34,34][q]+(z-[31,34,34][q])*p)}).join(',')+')'}
  for(i=0;i<jn;i++){jp=Math.pow((i+1)/jn,1.5);a=ja+js*i/jn;n=ja+js*(i+1)/jn+(i<jn-1?.01:0);arc6(g,236,JY,171,a,n,mix(over?[255,77,94]:[52,232,146],jp),22);arc6(g,236,JY,161.5,a,n,mix([235,255,245],jp),3)}
  if(jn){a=ja+js;line6(g,[236+Math.cos(a)*158,JY+Math.sin(a)*158,236+Math.cos(a)*184,JY+Math.sin(a)*184],'#fff',3)}
  t6(g,shown,236,JY-16,112,over?red:t.fg,NF);t6(g,'KM/H',236,JY+50,20,t.mu,NF);sign(424,160,30);gears(194,JY+98,28,23);
  /* upper half: green up to the value, glowing inwards */
  a=Math.PI*(1+ju);
  g.save();frame6(g,1);g.clip('evenodd');g.beginPath();g.moveTo(1044,JY);g.arc(1044,JY,200,Math.PI,a);g.closePath();g.fillStyle=lin6(g,0,JY-182,0,JY,[0,'#5affc0',.5,'#22d57f',1,'#17b868']);g.fill();
  g.fillStyle=lin6(g,0,JY-46,0,JY,[0,'rgba(34,213,127,0)',.7,'rgba(34,213,127,.9)',1,'#5affc0']);g.fillRect(860,JY-46,368,46);g.restore();
  n=g.createRadialGradient(1044,JY,96,1044,JY,160);n.addColorStop(0,'rgba(34,213,127,0)');n.addColorStop(1,'rgba(34,213,127,.17)');
  g.save();g.beginPath();dome6(g,1);g.clip();g.fillStyle=n;for(i=0;i<5;i++){a=Math.PI*(1+Math.max(0,ju-i*.035));g.beginPath();g.moveTo(1044,JY);g.arc(1044,JY,160,Math.PI,a);g.closePath();g.fill()}
  g.fillStyle=lin6(g,0,JY-40,0,JY-11,[0,'rgba(34,213,127,0)',1,'rgba(34,213,127,.3)']);g.fillRect(880,JY-40,328,30);g.restore();
  function half(y,num,unit,label){g.font='50px '+NF;var w=g.measureText(num).width;g.font='20px '+AR;var w2=unit?g.measureText(unit).width+9:0,x=1044-(w+w2)/2;t6(g,num,x,y,50,t.fg,NF,'left');if(unit)t6(g,unit,x+w+9,y+7,20,t.mu,AR,'left');t6(g,label,1044,y+42,20,'#dfe6e2',AR)}
  if(ev)half(JY-92,String(evN),'كم',evL);else half(JY-92,String(top6),'كم/س','أعلى سرعة');
  /* lower half: distance to the next service (full arc = 10000 km), or the fuel item */
  if(sv){half(JY+50,String(Math.max(0,sv.left)),'كم',sv.n);a=Math.PI*.5*Math.max(0,Math.min(1,sv.left/10000));if(a)arc6(g,1044,JY,160,Math.PI*.75-a,Math.PI*.75,sv.left<=500?red:'#fff',20)}
  else half(JY+50,String(fuel6[1]),fuel6[2],fuel6[0]);
  /* lanes moving towards the driver */
  [-1,1].forEach(function(s){[[24,70,.75],[62,168,.35]].forEach(function(l){for(var j=0;j<9;j++){var p=(j+roadP)/9,q=Math.min(1,p+.055),y0=p*p,y1=q*q;g.globalAlpha=l[2]*Math.min(1,p*2.2)*Math.min(1,(1-p)*6);line6(g,[640+s*(l[0]+(l[1]-l[0])*y0),258+256*y0,640+s*(l[0]+(l[1]-l[0])*y1),258+256*y1],'#fff',1+1.8*p)}})});g.globalAlpha=1;
  g.lineCap='round';car('night',640,500,176);
  /* limit sign and trip */
  var jx=640;if(S.limit){jx=690;g.beginPath();g.rect(496,136,66,66);g.strokeStyle=red;g.lineWidth=2.4;if(over){g.fillStyle=red;g.fill()}g.stroke();t6(g,S.limit,529,159,30,over?'#fff':red,NF);t6(g,'MAX',529,187,18,over?'#fff':red,NF)}
  g.font='44px '+NF;n=g.measureText(km).width;t6(g,km,jx-14,152,44,t.fg,NF);t6(g,'كم',jx-14+n/2+8,159,19,t.mu,AR,'left');
  t6(g,'الرحلة',jx,188,18,t.mu,AR);if(sv)t6(g,fuel6[0]+' '+fuel6[1]+' '+fuel6[2],jx,212,18,t.mu,AR);
  t6(g,clock6,1200,42,34,t.fg,NF,'right');t6(g,date6,1096,44,19,t.mu,AR,'right');
  t6(g,wx6,80,42,34,t.fg,NF,'left');t6(g,WX[wx.kind]||'',140,44,19,t.mu,AR,'left');
 }else if(name==='dusk'){
  var di=Math.round(f*90),dc=over?'255,77,94':'84,206,255';
  /* lit part of the speed line with a band behind it */
  if(di){
   dpath(g,0,di,9);g.lineCap='butt';g.lineJoin='round';g.strokeStyle=lin6(g,345,490,110,150,[0,over?'rgba(255,77,94,0)':'rgba(40,200,190,0)',.3,over?'rgba(255,77,94,.35)':'rgba(40,200,190,.5)',.6,over?'rgba(255,77,94,.4)':'rgba(64,96,220,.55)',1,over?'rgba(255,77,94,.5)':'rgba(96,84,230,.6)']);g.lineWidth=15;g.stroke();
   dpath(g,0,di,0);g.strokeStyle='rgba('+dc+',.16)';g.lineWidth=13;g.stroke();g.strokeStyle='rgb('+dc+')';g.lineWidth=4;g.stroke();g.lineCap='round';
   glow6(g,DP[di][0],DP[di][1],26,26,dc,.9);g.beginPath();g.arc(DP[di][0],DP[di][1],5.5,0,7);g.fillStyle='#fff';g.fill();
  }
  for(i=0;i<=180;i+=20){a=DP[i/2];n=Math.min(1,i/90);it6(g,i,a[0]+27+n*(14+(i>90?6:0)),a[1]-25+n*23,20,f>0&&i<=v?'#fff':'rgba(170,175,220,.62)',NF,'center',f>0&&i<=v?.5:0)}
  it6(g,shown,418,214,126,over?red:t.fg,NF,'center',2.4);it6(g,'km/h',410,292,22,t.fg,NF,'center',.5);sign(590,196,33);
  n=carData('gear')||(off?'':v>=1?'D':'P');['P','R','N','D'].forEach(function(s,j){var on=s===n;it6(g,s,350+j*42,346,on?36:24,on?t.ac:t.mu,NF,'center',on?1.4:.6)});
  /* light running along the lane edges */
  [-1,1].forEach(function(s){for(var j=0;j<4;j++){var p=(j+roadP)/4,q=Math.min(1,p+.13),y0=p*p*200,y1=q*q*200,x0=1.06,w=2.5;g.globalAlpha=Math.min(1,p*2.5)*Math.min(1,(1-p)*4)*(s<0?.95:.45);fill6(g,[930+s*(y0*x0),334+y0,930+s*(y1*x0),334+y1,930+s*(y1*x0+w+y1*.07),334+y1,930+s*(y0*x0+1+y0*.07),334+y0],s<0?(over?red:'#58d8a0'):'#cfd3ee')}});g.globalAlpha=1;
  g.save();g.translate(930-640*.6,486-560*.6);g.scale(.6,.6);rings('92,140,255',1);g.restore();
  car('day',930,508,222);
  /* trip where the turn arrow would be */
  g.font='italic 62px '+NF;n=g.measureText(km).width;it6(g,km,930,142,62,t.fg,NF,'center',1.2);t6(g,'كم',930+n/2+12,154,23,'#d8d9f0',AR,'left');
  t6(g,'الرحلة',930,194,23,'#d8d9f0',AR);if(ev)t6(g,evL+' '+evN+' كم',930,226,19,ev.pct<.2?'#ff9aa4':'#d8d9f0',AR);
  t6(g,'أعلى سرعة '+top6,1151,50,17,'#dfe0f4',AR);t6(g,S.limit?'الحد '+S.limit:'بلا حد',1032,50,17,over?'#ff8a96':'#dfe0f4',AR);
  t6(g,clock6,640,42,30,t.fg,NF);t6(g,date6,640,72,17,t.mu,AR);
  /* tray: fuel, next prayer with the time passed, weather */
  t6(g,fuel6[0]+(fuel6[2]?' · '+fuel6[2]:''),140,542,16,t.mu,AR);it6(g,fuel6[1],140,572,32,t.fg,NF,'center',.6);
  t6(g,WX[wx.kind]||'',1170,542,16,t.mu,AR);it6(g,wx6,1170,572,32,t.fg,NF,'center',.6);
  t6(g,$('tPray').textContent,410,556,20,t.fg,ARB);
  n=prayerPart();g.lineCap='round';line6(g,[268,588,552,588],'rgba(150,150,200,.28)',5);a=552-284*n;if(n>.01)line6(g,[552,588,a,588],lin6(g,552,0,268,0,[0,'#6fd3f5',1,'#7b72ff']),5);g.beginPath();g.arc(a,588,7.5,0,7);g.fillStyle='#fff';g.fill();
  if(off)t6(g,gps+' · المس الشاشة',880,602,17,red,ARB);else if(sv)t6(g,sv.n+' · '+Math.max(0,sv.left)+' كم',930,600,20,sv.left<=500?'#ff9aa4':'#dfe0f4',AR);
  return;
 }else{
  var a0=Math.PI*.75,span=Math.PI*1.5,col=over?red:t.ac;
  for(i=0;i<60;i++){a=a0+span*i/59;var on=i/59<=f&&f>0;line6(g,[640+Math.cos(a)*176,290+Math.sin(a)*176,640+Math.cos(a)*208,290+Math.sin(a)*208],on?col:'rgba(111,174,152,.2)',on?6:4)}
  arc6(g,640,290,150,spin6,spin6+1.1,col,2.5);arc6(g,640,290,150,spin6+Math.PI,spin6+Math.PI+1.1,col,2.5);
  t6(g,shown,640,284,96,over?red:t.fg,NF);t6(g,'km/h',640,352,17,t.ac,NF);sign(640,402,27);
  function dial(x,p,num,unit,label,c){for(i=0;i<36;i++){a=a0+span*i/35;line6(g,[x+Math.cos(a)*92,300+Math.sin(a)*92,x+Math.cos(a)*108,300+Math.sin(a)*108],i/35<=p&&p>0?c:'rgba(111,174,152,.2)',4)}t6(g,num,x,292,40,t.fg,NF);t6(g,unit,x,330,18,t.mu,AR);t6(g,label,x,458,21,t.fg,ARB)}
  if(ev)dial(1068,ev.pct,evN,'كم',evL,ev.pct<.2?red:t.ac);
  dial(212,Math.min(1,top6/CARSPEC.vmax),top6,'كم/س','أعلى سرعة',t.ac);
  row(80,344,520,'الرحلة',km,'كم');row(936,1200,ev?520:300,fuel6[0],fuel6[1],fuel6[2]);
  gears(556,34,56,21);
  t6(g,clock6,1200,42,27,t.fg,NF,'right');t6(g,date6,1066,43,19,t.mu,AR,'right');
  t6(g,wx6,80,42,32,t.fg,ARB,'left');t6(g,WX[wx.kind]||'',160,43,19,t.mu,AR,'left');
 }

 /* next prayer, or what is wrong with the GPS */
 var py6=name==='gold'||name==='day'?620:name==='dots'?600:580;
 if(off){t6(g,gps+' · المس الشاشة',640,name==='dots'?566:py6-(name==='neon'||name==='jade'?32:0),21,red,ARB);if(name==='gold'||name==='day')return}
 t6(g,$('tPray').textContent,640,py6,21,name==='day'?'#123a6b':t.fg,ARB);
}
openPage('');
