'use strict';
/* Speed limit of the road the car is on. The data is in roads/, taken from OpenStreetMap (see CREDITS.md). Everything runs
   on the device: the position is not sent anywhere. Steps are in 1/100000 degree.
   roads/<lat*2>_<lon*2>.json: only roads with a recorded limit, [limit forward, limit backward, lat, lon, steps...]
   roads/mosul.json: every street of Mosul, [street id, 1 or 2 if one way, limit forward, limit backward, lat, lon, steps...]
   Almost no street in Mosul has a recorded limit, so the owner sets it by tapping the sign; S.myRoads[street id] keeps it. */
if(!S.myRoads){S.myRoads={};save()}
var RL={key:'',ways:[],city:null,val:null,road:null,cand:'',n:0,from:null,wait:0,cityWait:0,ask:null,still:0};
function roadLimit(){return RL.val}
function getRoads(file,done,fail){
 var x=new XMLHttpRequest();x.open('GET','roads/'+file+'.json?v=1');
 x.onload=function(){
  if(x.status===404)return done([]);
  var l;try{l=JSON.parse(x.responseText)}catch(e){return fail()}
  done(l.map(function(a){
   var o=file==='mosul'?2:0,y=a[o+2],z=a[o+3],p=[y,z],b=[y,z,y,z],i;
   for(i=o+4;i<a.length;i+=2){y+=a[i];z+=a[i+1];p.push(y,z);if(y<b[0])b[0]=y;if(z<b[1])b[1]=z;if(y>b[2])b[2]=y;if(z>b[3])b[3]=z}
   return{id:o?a[0]:0,one:o?a[1]:0,f:a[o],b:a[o+1],p:p,box:b}}));
 };
 x.onerror=fail;x.send();
}
/* nearest road within 18 m that runs the same way as the car: {id, v}, v is null when the limit is not known */
function matchRoad(lat,lon,hx,hy){
 var y=lat*1e5,x=lon*1e5,ky=1.11195,kx=ky*Math.cos(lat*Math.PI/180),best=18,out=null;
 [RL.city||[],RL.ways].forEach(function(list){
  for(var i=0;i<list.length;i++){
   var w=list[i],p=w.p;if(y<w.box[0]-25||y>w.box[2]+25||x<w.box[1]-25||x>w.box[3]+25)continue;
   for(var j=0;j<p.length-3;j+=2){
    var ay=(p[j]-y)*ky,ax=(p[j+1]-x)*kx,dy=(p[j+2]-p[j])*ky,dx=(p[j+3]-p[j+1])*kx,l=dx*dx+dy*dy;if(!l)continue;
    var t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l)),d=Math.sqrt((ax+t*dx)*(ax+t*dx)+(ay+t*dy)*(ay+t*dy));if(d>=best)continue;
    var c=(dx*hx+dy*hy)/Math.sqrt(l);if(c<.87&&c>-.87||w.one===1&&c<0||w.one===2&&c>0)continue;
    var v=w.id&&S.myRoads[w.id]||(c>0?w.f:w.b)||null;if(!w.id&&!v)continue;
    best=d;out={id:w.id,v:v};
   }
  }
 });
 return out;
}
function roadTick(){
 if(RL.ask){RL.still=speedNow()<1?RL.still+1:0;if(RL.still>=2&&$('modal').style.display!=='flex'){teachRoad(RL.ask);RL.ask=null;RL.still=0}}
 if(!pos||Date.now()-lastFix>8000){RL.val=RL.road=RL.from=null;RL.cand='';RL.n=0;return}
 var now=Date.now(),key=Math.floor(pos.lat*2)+'_'+Math.floor(pos.lon*2);
 if(key!==RL.key&&now>RL.wait){RL.key=key;RL.ways=[];getRoads(key,function(l){if(RL.key===key)RL.ways=l},function(){if(RL.key===key){RL.key='';RL.wait=Date.now()+30000}})}
 if(!RL.city&&now>RL.cityWait&&Math.abs(pos.lat-36.34)<.14&&Math.abs(pos.lon-43.13)<.17){RL.cityWait=now+60000;getRoads('mosul',function(l){RL.city=l},function(){RL.cityWait=Date.now()+30000})}
 if(!RL.from){RL.from=pos;return}
 var k=Math.cos(pos.lat*Math.PI/180),dx=(pos.lon-RL.from.lon)*111195*k,dy=(pos.lat-RL.from.lat)*111195,m=Math.sqrt(dx*dx+dy*dy);
 if(m<10)return;
 RL.from=pos;
 var r=matchRoad(pos.lat,pos.lon,dx/m,dy/m),c=r?r.id+':'+r.v:'';
 if(c===RL.cand)RL.n++;else{RL.cand=c;RL.n=1}
 if(RL.n>=(r?2:4)){RL.val=r?r.v:null;RL.road=r&&r.id||null}
}
setInterval(roadTick,1000);
/* a tap on the sign: asks now when the car stands still, otherwise remembers the street and asks at the next stop */
function tapRoad(){
 if(!RL.road)return false;
 if(speedNow()>=1){RL.ask=RL.road;RL.still=0;toast('حفظت الشارع، من توقف أسألك شگد سرعته')}else teachRoad(RL.road);
 return true;
}
function teachRoad(id){
 var cur=S.myRoads[id],l=[20,30,40,50,60,70,80,90,100,110,120];
 modal('<h3>شگد سرعة هذا الشارع؟</h3><div class="tiles">'+l.map(function(n){return'<button class="tile'+(n===cur?' on':'')+'" style="width:22%" data-l="'+n+'">'+n+'</button>'}).join('')+(cur?'<button class="tile" style="width:22%" data-l="0">امسح</button>':'')+'</div><button id="rx">إلغاء</button>');
 $('rx').onclick=closeModal;
 Array.prototype.forEach.call($('box').querySelectorAll('[data-l]'),function(b){b.onclick=function(){
  var n=+b.getAttribute('data-l');if(n)S.myRoads[id]=n;else delete S.myRoads[id];
  save();closeModal();if(RL.road===id){RL.val=n||null;RL.cand=''}toast(n?'انحفظت: '+n+' لهذا الشارع':'انمسحت');
 }});
}
