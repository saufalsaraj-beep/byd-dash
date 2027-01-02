'use strict';
/* Speed limit of the road the car is on. The data is in roads/, one file per half degree, taken from OpenStreetMap
   (see CREDITS.md). Everything runs on the device: the position is not sent anywhere. Most city streets have no recorded
   limit, then roadLimit() is null. Each road: [limit forward, limit backward, lat, lon, then steps], in 1/100000 degree. */
var RL={key:'',ways:[],val:null,cand:null,n:0,from:null,hx:0,hy:0,wait:0};
function roadLimit(){return RL.val}
function loadRoads(key){
 RL.key=key;RL.ways=[];
 var x=new XMLHttpRequest();x.open('GET','roads/'+key+'.json?v=1');
 x.onload=function(){
  if(RL.key!==key||x.status===404)return;
  try{RL.ways=JSON.parse(x.responseText).map(function(a){
   var p=[a[2],a[3]],b=[a[2],a[3],a[2],a[3]],i,y=a[2],z=a[3];
   for(i=4;i<a.length;i+=2){y+=a[i];z+=a[i+1];p.push(y,z);if(y<b[0])b[0]=y;if(z<b[1])b[1]=z;if(y>b[2])b[2]=y;if(z>b[3])b[3]=z}
   return{f:a[0],b:a[1],p:p,box:b}})}catch(e){x.onerror()}
 };
 x.onerror=function(){if(RL.key===key){RL.key='';RL.wait=Date.now()+30000}};
 x.send();
}
/* nearest road within 18 m that runs the same way as the car */
function matchRoad(lat,lon,hx,hy){
 var y=lat*1e5,x=lon*1e5,ky=1.11195,kx=ky*Math.cos(lat*Math.PI/180),best=18,out=null,i,j,w,p,ax,ay,dx,dy,l,t,d,c,v;
 for(i=0;i<RL.ways.length;i++){
  w=RL.ways[i];if(y<w.box[0]-25||y>w.box[2]+25||x<w.box[1]-25||x>w.box[3]+25)continue;
  for(j=0,p=w.p;j<p.length-3;j+=2){
   ay=(p[j]-y)*ky;ax=(p[j+1]-x)*kx;dy=(p[j+2]-p[j])*ky;dx=(p[j+3]-p[j+1])*kx;l=dx*dx+dy*dy;if(!l)continue;
   t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/l));d=Math.sqrt((ax+t*dx)*(ax+t*dx)+(ay+t*dy)*(ay+t*dy));if(d>=best)continue;
   c=(dx*hx+dy*hy)/Math.sqrt(l);v=c>.87?w.f:c<-.87?w.b:0;if(v){best=d;out=v}
  }
 }
 return out;
}
function roadTick(){
 if(!pos||Date.now()-lastFix>8000){RL.val=null;RL.n=0;RL.from=null;return}
 var key=Math.floor(pos.lat*2)+'_'+Math.floor(pos.lon*2);
 if(key!==RL.key&&Date.now()>RL.wait)loadRoads(key);
 if(!RL.from){RL.from=pos;return}
 var k=Math.cos(pos.lat*Math.PI/180),dx=(pos.lon-RL.from.lon)*111195*k,dy=(pos.lat-RL.from.lat)*111195,m=Math.sqrt(dx*dx+dy*dy);
 if(m<10)return;
 RL.from=pos;
 var v=matchRoad(pos.lat,pos.lon,dx/m,dy/m);
 if(v===RL.cand)RL.n++;else{RL.cand=v;RL.n=1}
 if(v!==RL.val&&RL.n>=(v===null?4:2))RL.val=v;
}
setInterval(roadTick,1000);
