'use strict';
UIS.cluster='عدادات رقمية';
var cw=document.createElement('canvas');cw.id='cluster';
cw.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;display:none;border-radius:1.8rem;background:#02050c;direction:ltr';
$('stage').appendChild(cw);
var st5=document.createElement('style');
st5.textContent='body.ui-cluster #dock{display:none}body.ui-cluster #stage{bottom:.5rem}';
document.head.appendChild(st5);

var lay5=layout,spin=0,born=0,road=0,lastT=0,lastV=0,pw=0,head=null,hp=null,hist=[];
layout=function(){
 if(S.ui!=='cluster'){cw.style.display='none';return lay5()}
 document.body.className='ui-cluster';
 Object.keys(els).forEach(function(id){els[id].style.display='none';els[id].classList.remove('float')});
 $('bSplit').className='';
 if(cw.style.display==='none'){cw.style.display='block';born=Date.now();lastT=0;requestAnimationFrame(frame)}
};
function lost(){return!lastFix||Date.now()-lastFix>8000}
cw.onclick=function(){if(lost()){startGps();toast('نحاول نشغل الـ GPS')}};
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
 /* glowing colour-cycling BYD emblem */
 spin=(spin+dt*(.35+real/45))%(Math.PI*200);
 hist.push([now,real]);while(hist.length>1&&now-hist[0][0]>1000)hist.shift();
 var hue=(now/45)%360,brake=!lost()&&hist[0][1]-real>4;if(brake)hue=350;
 function C(l,al,sh){return'hsla('+((hue+(sh||0))%360)+',100%,'+l+'%,'+al+')'}
 var cx=640,cy=345,pulse=1+Math.sin(now/600)*.03;
 var aura=g.createRadialGradient(cx,cy,12,cx,cy,132);aura.addColorStop(0,C(60,.38));aura.addColorStop(.55,C(55,.12,40));aura.addColorStop(1,C(50,0,80));
 g.fillStyle=aura;g.beginPath();g.arc(cx,cy,132,0,7);g.fill();
 g.save();g.translate(cx,cy);g.scale(pulse*.5,pulse*.5);
 var disc=g.createRadialGradient(0,-60,10,0,0,172);disc.addColorStop(0,'rgba(40,52,80,.96)');disc.addColorStop(1,'rgba(3,6,14,.97)');
 g.beginPath();g.arc(0,0,168,0,7);g.fillStyle=disc;g.fill();
 g.lineCap='round';
 function ring(r,from,len,c,lw){g.beginPath();g.arc(0,0,r,from,from+len);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
 ring(168,0,7,C(65,.35),2);
 for(i=0;i<3;i++){var a5=spin+i*2.094;ring(178,a5,1.15,C(62,.95,i*45),5);ring(178,a5,1.15,C(62,.22,i*45),16);ring(154,-spin*1.4+i*2.094,.55,C(75,.8,180+i*30),3)}
 for(i=0;i<48;i++){a=i*Math.PI/24;var lit=(Math.sin(a*3-spin*4)+1)/2;path([Math.cos(a)*138,Math.sin(a)*138,Math.cos(a)*(144+lit*6),Math.sin(a)*(144+lit*6)],C(65,.15+lit*.6,i*3),2)}
 /* orbiting sparks */
 for(i=0;i<14;i++){var oa=spin*(.6+(i%3)*.25)+i*1.7,or=190+(i%4)*9;g.beginPath();g.arc(Math.cos(oa)*or,Math.sin(oa)*or,1.5+(i%3),0,7);g.fillStyle=C(80,.35+.5*((i%5)/5),i*20);g.fill()}
 /* wordmark */
 function word(){
  g.beginPath();
  g.moveTo(-116,-27);g.lineTo(-62,-27);g.bezierCurveTo(-40,-27,-40,0,-62,0);g.lineTo(-108,0);g.moveTo(-62,0);g.bezierCurveTo(-38,0,-38,27,-62,27);g.lineTo(-116,27);
  g.moveTo(-26,-27);g.lineTo(-26,-9);g.quadraticCurveTo(-26,2,-14,2);g.lineTo(30,2);g.moveTo(17,-27);g.lineTo(17,27);
  g.moveTo(48,-27);g.lineTo(84,-27);g.bezierCurveTo(128,-27,128,27,84,27);g.lineTo(48,27);
  g.stroke();
 }
 g.lineJoin='round';
 g.strokeStyle=C(58,.16);g.lineWidth=28;word();
 g.strokeStyle=C(60,.45,30);g.lineWidth=17;word();
 var metal=g.createLinearGradient(-120,-30,120,30),sw=(now/2600)%1;
 metal.addColorStop(0,C(70,1));metal.addColorStop(Math.max(0,sw-.12),C(72,1,40));metal.addColorStop(sw,'#fff');metal.addColorStop(Math.min(1,sw+.12),C(72,1,80));metal.addColorStop(1,C(70,1,120));
 g.shadowColor=C(60,1);g.shadowBlur=22;g.strokeStyle=metal;g.lineWidth=9;word();g.shadowBlur=0;
 g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;word();
 txt('SEAL 05',0,68,30,'#fff');txt('DM-i',0,100,19,C(75,1));
 g.restore();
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
 var off=age>=1&&lost();
 txt(off?'--':Math.round(v),1045,335,92,'#fff');txt('km/h',1045,400,26,'#cfe4ff');
 var reg=p<-.03,mag=Math.min(Math.abs(p),1);
 dial(235,mag,reg?'#3df0a0':'#3fc4ff');
 txt(Math.round(mag*100),235,335,92,'#fff');txt('%',235,400,26,'#cfe4ff');
 txt(reg?'استرجاع':'طاقة (تقديرية)',235,448,22,reg?'#3df0a0':'#8fb6e6');
 /* top bar */
 var n=new Date(),dirs=['N','NE','E','SE','S','SW','W','NW'];
 path([250,70,1030,70],'rgba(90,180,255,.45)',2);
 txt(((n.getHours()%12)||12)+':'+pad(n.getMinutes()),330,40,34,'#fff');
 txt(off?'NO GPS':'GPS',450,40,22,off?'#ff4d61':'#8fb6e6');
 txt(off?'-':real>=1?'D':'P',640,36,52,'#fff');
 txt(off?'--':real>(S.limit||100)?'تمهل':real>=1?'NORMAL':'READY',765,40,26,off||real>(S.limit||100)?'#ff4d61':'#3df0a0');
 txt(wx.temp===null?'--':wx.temp+'°C',880,40,28,'#fff');
 txt('▲ '+(head===null?'--':dirs[Math.round(head/45)%8]),975,40,28,'#fff');
 txt('TRIP '+(trip/1000).toFixed(1)+' km',1045,570,26,'#cfe4ff');
 txt($('tPray').textContent,640,566,24,'#8fb6e6');
 if(off){g.direction='rtl';g.textAlign='center';g.font='bold 22px Roboto,Tahoma';g.fillStyle='#ff4d61';g.fillText(gps,640,498,420);g.fillText('المس الشاشة حتى نعيد التشغيل',640,528,420);g.direction='ltr'}
}
$('tDate').insertAdjacentHTML('afterend','<span style="font-weight:bold;letter-spacing:.25em;color:var(--fg)">BYD</span>');
if(!S.seen5){S.seen5=1;S.ui='cluster';save()}
layout();
