'use strict';
UIS.cluster='عدادات رقمية';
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
 /* car, top view */
 var glow=g.createRadialGradient(640,390,20,640,390,190);glow.addColorStop(0,'rgba(60,170,255,.45)');glow.addColorStop(1,'rgba(60,170,255,0)');g.fillStyle=glow;g.fillRect(440,190,400,400);
 function car(){g.beginPath();g.moveTo(640,268);g.bezierCurveTo(690,268,706,292,708,330);g.lineTo(712,470);g.bezierCurveTo(712,510,690,522,640,522);g.bezierCurveTo(590,522,568,510,568,470);g.lineTo(572,330);g.bezierCurveTo(574,292,590,268,640,268);g.closePath()}
 var body=g.createLinearGradient(568,0,712,0);body.addColorStop(0,'#6d7788');body.addColorStop(.25,'#f4f7fb');body.addColorStop(.5,'#fff');body.addColorStop(.75,'#f4f7fb');body.addColorStop(1,'#6d7788');
 car();g.fillStyle=body;g.fill();g.strokeStyle='rgba(150,210,255,.9)';g.lineWidth=2;g.stroke();
 path([590,345,602,322,678,322,690,345,680,372,600,372],'#0b1220',0,true);
 path([601,380,679,380,682,452,598,452],'#111b2c',0,true);
 path([600,460,680,460,690,486,590,486],'#0b1220',0,true);
 path([569,350,548,362,570,366],'#cfd6e2',0,true);path([711,350,732,362,710,366],'#cfd6e2',0,true);
 var brake=acc<-4;g.fillStyle=brake?'#ff2d45':'#8d1b2a';g.shadowColor='#ff2d45';g.shadowBlur=brake?24:6;g.fillRect(580,510,34,7);g.fillRect(666,510,34,7);g.shadowBlur=0;
 g.fillStyle='#e8f6ff';g.shadowColor='#9fd8ff';g.shadowBlur=14;g.fillRect(588,276,24,6);g.fillRect(668,276,24,6);g.shadowBlur=0;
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
if(!S.seen5){S.seen5=1;S.ui='cluster';save()}
layout();
