'use strict';
/* Futuristic interface with its own themes, built for the Seal 05 DM-i 55 km */
var CARSPEC={bat:7.68,ev:55,tank:65,vmax:180};
/* Car data. A native app can provide window.CarBridge; a web page gets null and shows estimates. */
function carData(k){
 try{var b=window.CarBridge;if(!b||!b[k])return null;var v=b[k]();return v===''||v===null||v===undefined||v<0?null:v}catch(e){return null}
}

UIS.hud='مستقبلية';
function lost(){return!lastFix||Date.now()-lastFix>8000}
var HUDS={auto:'تلقائي (نهار وليل)',gold:'ذهبي ليلي',dots:'نقاط',day:'نهاري',neon:'أخضر نيون'};
var HT={
 gold:{b0:'#17130c',b1:'#000000',ac:'#e8c46a',fg:'#ffffff',mu:'#9a917c',ln:'rgba(232,196,106,.35)'},
 dots:{b0:'#101012',b1:'#000000',ac:'#ffffff',fg:'#ffffff',mu:'#85858c',ln:'rgba(255,255,255,.18)'},
 day:{b0:'#6f9fcb',b1:'#dfe9f2',ac:'#0b66c3',fg:'#0b1930',mu:'#3f5675',ln:'rgba(11,40,80,.22)'},
 neon:{b0:'#06291f',b1:'#010806',ac:'#2ee6a6',fg:'#eafff6',mu:'#6fae98',ln:'rgba(46,230,166,.3)'}};
var NEW6={hud:'auto',kmAll:0,evMark:null,fuelMark:null};
for(var k6 in NEW6)if(S[k6]===undefined)S[k6]=NEW6[k6];
save();

var hud=document.createElement('div');hud.id='hud';
hud.innerHTML='<canvas id="hudc"></canvas><div id="hudbar"><button id="h_home">البيت</button><button id="h_work">الشغل</button><button id="h_fuel">الشحن والوقود</button><button id="h_theme">الثيم</button><button id="h_ui">الواجهة</button><button id="h_set">الإعدادات</button></div>';
document.body.appendChild(hud);
var st6=document.createElement('style');
st6.textContent='#hud{position:fixed;top:0;left:0;width:100%;height:100%;display:none;z-index:5;background:#000;flex-direction:column;-webkit-user-select:none;user-select:none}#hudc{display:block;width:100%;flex:1;min-height:0;direction:ltr}#hudbar{display:flex;flex:none;padding:.4rem .6rem}#hudbar button{flex:1;margin:0 .25rem;min-width:0;padding:.4rem}body.ui-hud #top,body.ui-hud #stage,body.ui-hud #dock{display:none}';
document.head.appendChild(st6);

['home','work'].forEach(function(k){var b=$('h_'+k);b.onclick=function(){goQuick(k)};hold(b,function(){saveQuick(k)})});
$('h_ui').onclick=function(){$('bUi').onclick()};
$('h_set').onclick=function(){$('bSet').onclick()};
$('h_fuel').onclick=function(){setUi('classic');setPane(0,'fuel')};
$('h_theme').onclick=function(){
 modal('<h3>ثيم الواجهة المستقبلية</h3><div class="tiles">'+Object.keys(HUDS).map(function(t){return'<button class="tile'+(S.hud===t?' on':'')+'" data-h="'+t+'">'+HUDS[t]+'</button>'}).join('')+'</div>');
 Array.prototype.forEach.call($('box').querySelectorAll('[data-h]'),function(b){b.onclick=function(){S.hud=b.getAttribute('data-h');save();hbg='';closeModal()}});
};
$('hudc').onclick=function(){if(lost()){startGps();toast('نحاول نشغل الـ GPS')}};

var lay6=layout,running=false,hbg='',back=document.createElement('canvas'),hist6=[],roadP=0,spin6=0,last6=0;
layout=function(){
 if(S.ui!=='hud'){
  if(hud.style.display==='flex'){hud.style.display='none';resize()}
  return lay6();
 }
 document.body.className='ui-hud';
 Object.keys(els).forEach(function(id){els[id].style.display='none';els[id].classList.remove('float')});
 hud.style.display='flex';sky.width=0;hbg='';
 if(!running){running=true;last6=0;requestAnimationFrame(draw6)}
};
var enter6=enterAuto;
enterAuto=function(){if(S.ui!=='hud')return enter6()};

/* distance since the last charge and refuel, counted only while the page is open */
var tripSeen=trip,saveTick=0;
function mark(list,key){
 var x=list[list.length-1];if(!x){S[key]=null;return}
 if(S[key]&&S[key].t===x.t)return;
 S[key]={t:x.t,km:Date.now()-x.t<600000?S.kmAll:null,to:x.to||null};save();
}
setInterval(function(){
 var d=trip-tripSeen;tripSeen=trip;if(d>0)S.kmAll+=d/1000;
 mark(S.charges,'evMark');mark(S.fuels,'fuelMark');
 hist6.push(speedNow());if(hist6.length>120)hist6.shift();
 if(++saveTick%30===0)save();
},1000);
function speedNow(){var b=carData('speed');return b!==null?+b:fixed(shownSpeed)}
function evLeft(){
 var r=carData('evRange');if(r!==null)return{km:+r,pct:Math.min(1,r/CARSPEC.ev),est:false};
 var m=S.evMark;if(!m||m.km===null||!m.to)return null;
 var km=Math.max(0,CARSPEC.ev*m.to/100-(S.kmAll-m.km));return{km:km,pct:km/CARSPEC.ev,est:true};
}
function sinceFuel(){var m=S.fuelMark;return m&&m.km!==null?S.kmAll-m.km:null}
function nextService(){
 var best=null;S.service.forEach(function(s){var l=s.at-S.odo;if(S.odo&&(!best||l<best.left))best={n:s.n,left:l}});return best;
}
function themeNow(){
 if(HT[S.hud])return S.hud;
 var n=baghdad(),m=n.getUTCHours()*60+n.getUTCMinutes(),t=times(n);return m>=t[1]&&m<t[4]?'day':'gold';
}

var g6=$('hudc').getContext('2d');
function txt6(g,s,x,y,size,c,weight){
 g.direction=/[\u0600-\u06FF]/.test(s)?'rtl':'ltr';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=c;g.font=(weight||'bold')+' '+size+'px Roboto,Tahoma';g.fillText(s,x,y);
}
function line6(g,pts,c,lw){g.beginPath();g.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
function fill6(g,pts,c){g.beginPath();g.moveTo(pts[0],pts[1]);for(var i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=c;g.fill()}
function arc6(g,x,y,r,a,b,c,lw){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}

/* the parts that never move are drawn once per theme and size */
function paintBack(name,W,H,k,ox,oy){
 back.width=W;back.height=H;
 var g=back.getContext('2d'),t=HT[name],i;
 var gr=g.createRadialGradient(W/2,H*.45,10,W/2,H*.45,W*.65);gr.addColorStop(0,t.b0);gr.addColorStop(1,t.b1);
 if(name==='day'){gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,t.b0);gr.addColorStop(.5,'#f3d9d0');gr.addColorStop(.55,'#c5d6e8');gr.addColorStop(1,t.b1)}
 g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.setTransform(k,0,0,k,ox,oy);
 if(name==='day'){
  [['rgba(70,120,175,.35)',215,70,0],['rgba(40,95,155,.55)',245,55,1.7],['rgba(20,65,120,.8)',272,36,3.9]].forEach(function(m){
   var p=[-400,300];for(var x=-400;x<=1680;x+=40)p.push(x,m[1]+Math.sin(x/130+m[3])*m[2]*.6+Math.sin(x/57+m[3]*2)*m[2]*.25);p.push(1680,300);fill6(g,p,m[0])});
  fill6(g,[600,292,680,292,950,640,330,640],'rgba(255,255,255,.75)');
  [[140,340,300,262],[935,105,280,425]].forEach(function(b){g.fillStyle='rgba(255,255,255,.72)';g.fillRect(b[0],b[1],b[2],b[3])});
 }
 if(name==='gold'){
  fill6(g,[420,0,860,0,800,62,480,62],'rgba(255,255,255,.07)');line6(g,[420,0,480,62,800,62,860,0],t.ln,2);
  line6(g,[60,258,1220,258],'rgba(255,255,255,.16)',1);
  fill6(g,[596,262,684,262,900,640,380,640],'rgba(255,255,255,.05)');
  [-1,1].forEach(function(s){
   var x=function(d){return 640+s*d};
   fill6(g,[x(60),262,x(72),262,x(300),560,x(620),600,x(620),626,x(280),582],'rgba(232,196,106,.14)');
   line6(g,[x(60),262,x(280),558,x(320),576,x(620),602],t.ac,3);
   line6(g,[x(72),262,x(310),552,x(350),566,x(620),584],'rgba(255,255,255,.35)',1.5)});
 }
 if(name==='neon'){
  for(i=-9;i<=9;i++)line6(g,[640+i*22,430,640+i*170,640],'rgba(46,230,166,.16)',1);
  [430,448,474,510,560,630].forEach(function(y){line6(g,[-300,y,1580,y],'rgba(46,230,166,.14)',1)});
  arc6(g,640,285,232,0,7,t.ln,1.5);arc6(g,640,285,168,0,7,t.ln,1);
  [230,1050].forEach(function(x){line6(g,[x-150,92,x+150,92],t.ac,2);line6(g,[x-150,560,x+150,560],t.ln,1)});
 }
}

/* generic sedan seen from behind */
function car6(g,x,y,paint){
 g.save();g.translate(x,y);
 g.beginPath();g.save();g.scale(1,.22);g.arc(0,230,112,0,7);g.restore();g.fillStyle='rgba(0,0,0,.45)';g.fill();
 g.fillStyle='#050505';g.fillRect(-86,12,28,40);g.fillRect(58,12,28,40);
 function shape(p,c){g.beginPath();g.moveTo(p[0],p[1]);for(var i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.closePath();g.fillStyle=c;g.fill()}
 shape([-70,-34,-48,-84,-36,-88,0,-96,36,-88,48,-84,70,-34,0,-30,-70,-34],paint);
 shape([-54,-40,-38,-76,-28,-78,0,-84,28,-78,38,-76,54,-40,0,-36,-54,-40],'#0a1220');
 shape([-90,34,-102,-18,-70,-36,0,-44,70,-36,102,-18,90,34,0,44,-90,34],paint);
 g.fillStyle='#ff3b3b';g.fillRect(-84,-15,168,6);g.fillStyle='rgba(255,70,70,.35)';g.fillRect(-90,-19,180,14);
 g.fillStyle='rgba(255,255,255,.7)';g.fillRect(-24,2,48,12);
 g.restore();
}

function draw6(now){
 if(S.ui!=='hud'){running=false;return}
 requestAnimationFrame(draw6);
 if(last6&&now-last6<48)return;
 var dt=last6?Math.min((now-last6)/1000,.2):.05;last6=now;
 var cv=$('hudc'),R=Math.min(window.devicePixelRatio||1,2),W=Math.round(cv.clientWidth*R),H=Math.round(cv.clientHeight*R);if(!W||!H)return;
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;hbg=''}
 var name=themeNow(),t=HT[name],k=Math.min(W/1280,H/640),ox=(W-1280*k)/2,oy=(H-640*k)/2,g=g6,i,a;
 if(hbg!==name){hbg=name;paintBack(name,W,H,k,ox,oy);hud.style.background=t.b1;$('hudbar').style.color=t.fg;$('hudbar').style.background=t.b1}
 g.setTransform(1,0,0,1,0,0);g.drawImage(back,0,0);g.setTransform(k,0,0,k,ox,oy);

 var v=speedNow(),off=carData('speed')===null&&lost(),over=!!S.limit&&v>S.limit,red='#ff4d61';
 var shown=off?'--':String(Math.round(v)),col=over?red:t.ac,f=Math.min(v/CARSPEC.vmax,1);
 roadP=(roadP+dt*v*.02)%1;spin6=(spin6+dt*v/60)%(Math.PI*2);

 /* centre */
 if(name==='gold'){
  for(i=0;i<6;i++){var p=(i+roadP)/6,y=262+378*p*p;line6(g,[640,y,640,Math.min(640,y+6+46*p*p)],'rgba(255,255,255,'+(.1+.5*p)+')',1+5*p)}
  car6(g,640,470,'#2a2a30');
  fill6(g,[640,345,668,366,640,358,612,366],col);
  txt6(g,shown,640,158,132,over?red:t.fg);txt6(g,'km/h',640,232,22,t.mu);
 }else if(name==='day'){
  for(i=0;i<6;i++){var q=(i+roadP)/6,yy=292+348*q*q;line6(g,[640,yy,640,Math.min(640,yy+5+40*q*q)],'rgba(11,102,195,'+(.2+.5*q)+')',1+5*q)}
  car6(g,640,500,'#1546a8');
  txt6(g,shown,290,215,150,over?red:t.fg);txt6(g,'km/h',290,300,24,t.fg);
 }else if(name==='dots'){
  [[182,30,1],[150,24,-1.4],[118,18,1.9]].forEach(function(r,n){
   for(i=0;i<r[1];i++){a=i*Math.PI*2/r[1]+spin6*r[2];g.beginPath();g.arc(640+Math.cos(a)*r[0],285+Math.sin(a)*r[0],3+((i+n)%4),0,7);g.fillStyle=over?red:'rgba(255,255,255,'+(.25+.7*((i%6)/5))+')';g.fill()}});
  arc6(g,640,285,220,0,7,t.ln,2);
  if(f>0)arc6(g,640,285,220,Math.PI/2,Math.PI/2+Math.PI*2*f,col,6);
  txt6(g,shown,640,275,118,over?red:t.fg,'normal');txt6(g,'km/h',640,350,22,t.mu);
 }else{
  var a0=Math.PI*.75,span=Math.PI*1.5;
  for(i=0;i<=54;i++){a=a0+span*i/54;line6(g,[640+Math.cos(a)*190,285+Math.sin(a)*190,640+Math.cos(a)*214,285+Math.sin(a)*214],i/54<=f&&f>0?col:'rgba(111,174,152,.25)',i%6?4:7)}
  arc6(g,640,285,150,spin6,spin6+1.2,t.ac,3);arc6(g,640,285,150,spin6+Math.PI,spin6+Math.PI+1.2,t.ac,3);
  txt6(g,shown,640,275,128,over?red:t.fg);txt6(g,'km/h',640,355,24,t.ac);
  [0,45,135,180].forEach(function(n){a=a0+span*n/180;txt6(g,n,640+Math.cos(a)*250,285+Math.sin(a)*250,20,t.mu)});
 }

 /* top: time, date, gear, weather */
 var d=new Date();
 txt6(g,((d.getHours()%12)||12)+':'+pad(d.getMinutes()),1170,40,40,t.fg);
 txt6(g,d.toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'}),990,42,20,t.mu);
 txt6(g,wx.temp===null?'':wx.temp+'° '+WX[wx.kind],110,40,28,t.fg);
 txt6(g,off?'NO GPS':'GPS',260,41,20,off?red:t.mu);
 var gear=carData('gear')||(off?'':v>=1?'D':'P');
 ['P','R','N','D'].forEach(function(x,n){txt6(g,x,565+n*50,32,x===gear?30:23,x===gear?t.ac:t.mu)});

 /* side columns */
 function stat(x,y,label,val,unit,c){txt6(g,label,x,y,19,t.mu);txt6(g,val+(unit?' '+unit:''),x,y+34,36,c||t.fg)}
 var rx=1075,ev=evLeft(),sf=sinceFuel(),sv=nextService(),lf=S.fuels[S.fuels.length-1];
 txt6(g,ev&&!ev.est?'المدى الكهربائي':'المدى الكهربائي (تقدير)',rx,130,19,t.mu);
 txt6(g,ev?Math.round(ev.km)+' كم':'سجّل شحنة',rx,168,ev?44:28,ev&&ev.pct<.2?red:t.fg);
 for(i=0;i<11;i++){g.fillStyle=ev&&i<Math.round(ev.pct*11)?(ev.pct<.2?red:t.ac):t.ln;g.fillRect(rx-110+i*20,196,16,12)}
 txt6(g,'بطارية '+CARSPEC.bat+' kWh',rx,228,15,t.mu);
 var fr=carData('fuelRange');
 if(fr!==null)stat(rx,268,'مدى البنزين',Math.round(fr),'كم');
 else stat(rx,268,'من آخر تفويلة',sf!==null?Math.round(sf):lf?Math.floor((Date.now()-lf.t)/86400000):'—',sf!==null?'كم':lf?'يوم':'');
 txt6(g,'خزان '+CARSPEC.tank+' لتر',rx,328,15,t.mu);
 stat(rx,372,'الرحلة',(trip/1000).toFixed(1),'كم');
 if(sv)stat(rx,452,sv.n,sv.left>0?sv.left:'حان','كم',sv.left<=500?red:t.fg);

 var lx=name==='day'?290:205,top=name==='day'?356:130;
 txt6(g,'السرعة آخر دقيقتين',lx,top,19,t.mu);
 var pk=60;hist6.forEach(function(s){if(s>pk)pk=s});
 line6(g,[lx-130,top+90,lx+130,top+90],t.ln,1);
 if(hist6.length>1){var pts=[];hist6.forEach(function(s,n){pts.push(lx-130+260*n/119,top+88-66*s/pk)});line6(g,pts,t.ac,3)}
 var top6=maxSpeed>=1?fixed(maxSpeed):0;
 if(name==='day'){stat(lx-75,top+128,'أعلى',Math.round(top6),'');stat(lx+75,top+128,'الحد',S.limit||'—','')}
 else{stat(lx,268,'أعلى سرعة',Math.round(top6),'كم/س');stat(lx,372,'حد التنبيه',S.limit||'—',S.limit?'كم/س':'',over?red:t.fg)}
 var tp=carData('tirePressure');
 if(tp!==null&&name!=='day')stat(lx,452,'ضغط التايرات',tp,'');

 /* bottom */
 var by=name==='gold'||name==='day'?618:600;
 if(off){txt6(g,gps,640,by-68,22,red);txt6(g,'المس الشاشة حتى نعيد التشغيل',640,by-40,20,red)}
 g.fillStyle=name==='day'?'rgba(255,255,255,.8)':'rgba(0,0,0,.65)';g.fillRect(440,by-19,400,38);
 txt6(g,$('tPray').textContent,640,by,23,t.fg);
}
if(!S.seen6||!UIS[S.ui]){S.seen6=1;S.ui='hud';save()}
layout();
