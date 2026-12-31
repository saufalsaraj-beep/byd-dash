'use strict';
UIS.cluster='عدادات رقمية';
var PAINT={white:['أبيض ثلجي','#ffffff','#e6ecf4','#8994a6','#1c2533'],black:['أسود','#4a4f5a','#15181e','#05070a','#e8eef8'],grey:['رمادي','#aab2bd','#6c7480','#333944','#ffffff'],blue:['رمادي مزرق','#b9d3e0','#6f96ab','#35505f','#ffffff']};
var SEAL_URL='https://www.byd.com/material/byd-site/eu/hybrid-cars/byd-seal-5-dm-i/xl/byd-seal-5-dm-i-exterior-03-xl.webp';
var SEAL_PTS=[248,436,300,428,400,424,480,423,560,424,660,429,712,438,728,462,748,500,768,545,785,578,798,592,820,579,845,583,853,598,851,615,840,622,831,620,845,645,858,668,868,700,874,735,877,790,878,850,874,900,870,940,870,975,868,1040,864,1072,850,1084,790,1086,770,1074,764,1040,762,1000,720,1002,690,1000,674,995,672,976,628,975,620,988,330,988,320,976,240,976,236,996,215,1000,183,1000,180,1048,170,1076,150,1082,90,1080,74,1064,69,1010,68,940,63,880,62,800,65,735,72,695,82,668,95,645,108,622,96,616,91,600,96,590,120,579,145,578,144,590,160,560,180,520,205,475,228,446];
var seal=null,sealImg=new Image();
sealImg.onload=function(){
 var c=document.createElement('canvas');c.width=816;c.height=664;var x=c.getContext('2d');
 x.translate(-62,-423);x.beginPath();x.moveTo(SEAL_PTS[0],SEAL_PTS[1]);for(var i=2;i<SEAL_PTS.length;i+=2)x.lineTo(SEAL_PTS[i],SEAL_PTS[i+1]);x.closePath();x.clip();
 x.drawImage(sealImg,0,0,960,1280);seal=c;
};
sealImg.referrerPolicy='no-referrer';
sealImg.src=SEAL_URL;
var cw=document.createElement('canvas');cw.id='cluster';
cw.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;display:none;border-radius:1.8rem;background:#02050c;direction:ltr';
$('stage').appendChild(cw);
var st5=document.createElement('style');
st5.textContent='body.ui-cluster #dock{display:none}body.ui-cluster #stage{bottom:.5rem}';
document.head.appendChild(st5);

var lay5=layout,born=0,road=0,lastT=0,lastV=0,pw=0,head=null,hp=null;
layout=function(){
 if(S.ui!=='cluster'){cw.style.display='none';return lay5()}
 document.body.className='ui-cluster';
 Object.keys(els).forEach(function(id){els[id].style.display='none';els[id].classList.remove('float')});
 $('bSplit').className='';
 if(cw.style.display==='none'){cw.style.display='block';born=Date.now();lastT=0;requestAnimationFrame(frame)}
};
var enter5=enterAuto;
enterAuto=function(){if(S.ui!=='cluster')return enter5();auto=true;closeModal();document.body.classList.add('auto')};

setInterval(function(){
 if(!pos)return;if(!hp){hp=pos;return}
 if(dist(hp,pos)<8)return;
 head=(Math.atan2((pos.lon-hp.lon)*Math.cos(pos.lat*Math.PI/180),pos.lat-hp.lat)*180/Math.PI+360)%360;hp=pos;
},1000);

function frame(now){
 if(cw.style.display==='none')return;
 requestAnimationFrame(frame);
 if(lastT&&now-lastT<32)return;
 var dt=lastT?Math.min((now-lastT)/1000,.1):.033;lastT=now;
 var W=cw.clientWidth,H=cw.clientHeight;if(!W||!H)return;
 if(cw.width!==W||cw.height!==H){cw.width=W;cw.height=H}
 var age=(Date.now()-born)/1800,real=fixed(shownSpeed),v=age<1?220*Math.sin(age*Math.PI):real;
 var acc=(real-lastV)/dt;lastV=real;pw+=(Math.max(-1,Math.min(1,acc/12+(real>3?real/400:0)))-pw)*.08;
 var p=age<1?Math.sin(age*Math.PI):pw;
 road=(road+dt*real*.02)%1;
 var g=cw.getContext('2d'),k=Math.min(W/1280,H/600),ox=(W-1280*k)/2,oy=(H-600*k)/2,i,a;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 var bg=g.createRadialGradient(W/2,H*.55,10,W/2,H*.55,W*.6);bg.addColorStop(0,'#0c2348');bg.addColorStop(1,'#02040a');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.setTransform(k,0,0,k,ox,oy);
 g.textAlign='center';g.textBaseline='middle';
 function txt(s,x,y,size,c,al){g.textAlign=al||'center';g.fillStyle=c;g.font='bold '+size+'px Roboto,Tahoma';g.fillText(s,x,y)}
 function path(pts,c,lw,fill){g.beginPath();g.moveTo(pts[0],pts[1]);for(var j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=lw;g.stroke()}}
 /* city line */
 g.fillStyle='rgba(56,140,230,.22)';
 for(i=0;i<34;i++){var bh=14+((i*37)%53);g.fillRect(400+i*14,170-bh,10,bh)}
 path([380,171,900,171],'rgba(90,180,255,.7)',2);
 /* road */
 path([590,175,390,590],'rgba(90,180,255,.55)',3);path([690,175,890,590],'rgba(90,180,255,.55)',3);
 for(i=0;i<7;i++){var f=(i+road)/7,f2=Math.min(f+.055,1),y1=175+415*f*f,y2=175+415*f2*f2;
  [-1,1].forEach(function(s){path([640+s*(18+74*f*f),y1,640+s*(18+74*f2*f2),y2],'rgba(160,215,255,'+(.15+.6*f)+')',2+4*f)})}
 if(seal){
  var br=acc<-4,by=real>1?Math.sin(now/90)*1.2:0;
  var sg5=g.createRadialGradient(640,505,10,640,505,200);sg5.addColorStop(0,'rgba(60,170,255,.45)');sg5.addColorStop(1,'rgba(60,170,255,0)');g.fillStyle=sg5;g.fillRect(430,305,420,250);
  g.fillStyle='rgba(0,0,0,.55)';if(g.ellipse){g.beginPath();g.ellipse(640,521,170,13,0,0,7);g.fill()}
  g.drawImage(seal,475,253.5+by,330,268.5);
  g.globalCompositeOperation='lighter';
  [526,754].forEach(function(lx){var rg=g.createRadialGradient(lx,357+by,2,lx,357+by,br?60:30);rg.addColorStop(0,br?'rgba(255,40,60,.9)':'rgba(255,40,60,.3)');rg.addColorStop(1,'rgba(255,40,60,0)');g.fillStyle=rg;g.fillRect(lx-60,297+by,120,120)});
  g.globalCompositeOperation='source-over';
 }else{
 /* BYD Seal 05, rear view */
 var P=PAINT[S.paint]||PAINT.white,brake=acc<-4,bob=real>1?Math.sin(now/90)*1.2:0;
 var glow=g.createRadialGradient(640,470,20,640,470,230);glow.addColorStop(0,'rgba(60,170,255,.4)');glow.addColorStop(1,'rgba(60,170,255,0)');g.fillStyle=glow;g.fillRect(410,300,460,300);
 g.save();g.translate(0,bob);
 function rr(x,y,w,h,r,c){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fillStyle=c;g.fill()}
 function paint(y1,y2){var x=g.createLinearGradient(0,y1,0,y2);x.addColorStop(0,P[1]);x.addColorStop(.45,P[2]);x.addColorStop(1,P[3]);return x}
 g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse?g.ellipse(640,512,162,18,0,0,7):g.arc(640,512,40,0,7);g.fill();
 rr(503,452,44,62,12,'#05070a');rr(733,452,44,62,12,'#05070a');
 /* roof and rear window */
 g.beginPath();g.moveTo(540,385);g.bezierCurveTo(560,330,580,292,602,286);g.quadraticCurveTo(640,276,678,286);g.bezierCurveTo(700,292,720,330,740,385);g.closePath();g.fillStyle=paint(280,390);g.fill();g.strokeStyle='rgba(160,215,255,.8)';g.lineWidth=2;g.stroke();
 var gl=g.createLinearGradient(560,295,720,385);gl.addColorStop(0,'#1c2c47');gl.addColorStop(.5,'#0a1220');gl.addColorStop(1,'#24395c');
 g.beginPath();g.moveTo(561,378);g.bezierCurveTo(577,334,592,302,608,298);g.quadraticCurveTo(640,292,672,298);g.bezierCurveTo(688,302,703,334,719,378);g.closePath();g.fillStyle=gl;g.fill();
 /* mirrors */
 path([545,372,514,366,512,384,540,390],P[2],0,true);path([735,372,766,366,768,384,740,390],P[2],0,true);
 /* body */
 g.beginPath();g.moveTo(540,382);g.quadraticCurveTo(640,372,740,382);g.bezierCurveTo(778,394,792,416,790,450);g.lineTo(786,480);g.quadraticCurveTo(782,494,764,495);g.lineTo(516,495);g.quadraticCurveTo(498,494,494,480);g.lineTo(490,450);g.bezierCurveTo(488,416,502,394,540,382);g.closePath();g.fillStyle=paint(372,495);g.fill();g.stroke();
 path([520,400,640,392,760,400],'rgba(255,255,255,.45)',2);
 /* full width light bar */
 g.shadowColor='#ff2d45';g.shadowBlur=brake?30:10;
 path([502,424,560,417,640,415,720,417,778,424],brake?'#ff3b50':'#c81e33',brake?9:6);
 path([504,432,556,427],brake?'#ff3b50':'#c81e33',5);path([724,427,776,432],brake?'#ff3b50':'#c81e33',5);
 g.fillStyle=brake?'#ffd0d5':'#ff7686';for(i=0;i<5;i++){g.beginPath();g.arc(518+i*9,424-i*1.1,2.2,0,7);g.arc(762-i*9,424-i*1.1,2.2,0,7);g.fill()}
 g.shadowBlur=0;
 txt('B Y D',640,398,19,P[4]);
 txt('SEAL 05',576,450,13,P[4]);txt('DM-i',708,450,13,P[4]);
 rr(603,441,74,24,4,'rgba(10,20,36,.85)');txt('05',640,454,16,'#bfe0ff');
 /* diffuser */
 path([512,477,768,477,752,503,528,503],'#0c1118',0,true);
 path([560,490,720,490],'rgba(160,190,230,.5)',3);
 g.fillStyle='#8d1b2a';g.fillRect(528,481,26,5);g.fillRect(726,481,26,5);
 g.restore();
 }
 /* dials */
 function dial(cx,val,color){
  var cy=345,r=188,a0=Math.PI*.75,span=Math.PI*1.5;
  var gr=g.createRadialGradient(cx,cy,30,cx,cy,r);gr.addColorStop(0,'#123a6e');gr.addColorStop(.55,'#08162e');gr.addColorStop(1,'#030812');
  g.beginPath();g.arc(cx,cy,r,0,7);g.fillStyle=gr;g.fill();
  function arc(rad,from,to,c,lw){g.beginPath();g.arc(cx,cy,rad,from,to);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
  arc(r,a0,a0+span,'rgba(190,220,255,.85)',4);arc(r-16,a0,a0+span,'rgba(120,160,210,.18)',14);
  arc(r*.62,0,7,'rgba(90,180,255,.35)',2);
  for(i=0;i<=44;i++){a=a0+span*i/44;path([cx+Math.cos(a)*(r-30),cy+Math.sin(a)*(r-30),cx+Math.cos(a)*(r-(i%4?38:46)),cy+Math.sin(a)*(r-(i%4?38:46))],i/44<=val?color:'rgba(140,170,210,.35)',i%4?1.5:3)}
  if(val>0.004){arc(r-16,a0,a0+span*val,color,14);a=a0+span*val;path([cx+Math.cos(a)*r*.64,cy+Math.sin(a)*r*.64,cx+Math.cos(a)*(r-4),cy+Math.sin(a)*(r-4)],'#fff',5)}
 }
 var col=S.limit&&real>S.limit?'#ff4d61':'#3fc4ff';
 dial(1045,Math.min(v/220,1),col);
 txt(Math.round(v),1045,335,92,'#fff');txt('km/h',1045,400,26,'#cfe4ff');
 var reg=p<-.03,mag=Math.min(Math.abs(p),1);
 dial(235,mag,reg?'#3df0a0':'#3fc4ff');
 txt(Math.round(mag*100),235,335,92,'#fff');txt('%',235,400,26,'#cfe4ff');
 txt(reg?'استرجاع':'طاقة (تقديرية)',235,448,22,reg?'#3df0a0':'#8fb6e6');
 /* top bar */
 var n=new Date(),dirs=['N','NE','E','SE','S','SW','W','NW'];
 path([250,70,1030,70],'rgba(90,180,255,.45)',2);
 txt(((n.getHours()%12)||12)+':'+pad(n.getMinutes()),330,40,34,'#fff');
 txt(S.corr||real?'GPS':'',450,40,22,'#8fb6e6');
 txt(real>=1?'D':'P',640,36,52,'#fff');
 txt(real>(S.limit||100)?'تمهل':real>=1?'NORMAL':'READY',765,40,26,real>(S.limit||100)?'#ff4d61':'#3df0a0');
 txt(wx.temp===null?'--':wx.temp+'°C',880,40,28,'#fff');
 txt('▲ '+(head===null?'--':dirs[Math.round(head/45)%8]),975,40,28,'#fff');
 txt('TRIP '+(trip/1000).toFixed(1)+' km',1045,570,26,'#cfe4ff');
 txt($('tPray').textContent,640,566,24,'#8fb6e6');
}
var set5=$('bSet').onclick;
$('bSet').onclick=function(){
 set5();
 $('sok').insertAdjacentHTML('beforebegin','<h3>لون سيارتي</h3><select id="spaint">'+opts(PAINT,S.paint||'white')+'</select>');
 $('spaint').onchange=function(){S.paint=this.value;save()};
};
$('tDate').insertAdjacentHTML('afterend','<span style="font-weight:bold;letter-spacing:.25em;color:var(--fg)">BYD</span>');
if(!S.seen5){S.seen5=1;S.ui='cluster';save()}
layout();
