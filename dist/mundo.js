'use strict';
const world=(()=>{
const cv=document.querySelector('#sky'),ctx=cv.getContext('2d',{alpha:false});
let detail,ambientX=0;
let g=ctx,W=0,H=0,X,Y,bank,horizon,level=2,t=0,id=0,at=0,s=0,seq=0,transform,prevTime=0,cacheKey,skyA,skyB,peaks,far,field,clouds,front,home,trees,fog,stars=[],lights=[],flowers=[],hot=[],touch={},shine=0;
const PI=Math.PI,{sin,cos,round:R,abs,min,max,floor:F}=Math,reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(a,b=0,c=1)=>min(c,max(b,a)),ease=(n,a,b)=>{let v=clamp((n-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const files=['l','a','sol','nube','miel','luna','coco'];
const loaded=files.map(()=>new Image);
function load(i){
 const im=loaded[i];
 return new Promise((resolve,reject)=>{
  let retries=0,src='./arte/'+files[i]+'.png';
  im.onload=()=>resolve(im);
  im.onerror=()=>{
   if(retries>=2){reject(new Error('No se pudo cargar el dibujo.'));return}
   setTimeout(()=>{im.src=src+'?r='+(++retries)},420*(retries+1))
  };
  im.src=src
 })
}
const ready=Promise.all([0,1,2,3].map(load));
ready.then(()=>setTimeout(()=>[4,5,6].forEach(i=>load(i).catch(()=>{})),320),()=>{});
function seed(n){seq=n}
function rand(){seq=(Math.imul(seq,1664525)+1013904223)>>>0;return seq/4294967296}
function n(a,b){return a+F(rand()*(b-a+1))}
function pick(a){return a[F(rand()*a.length)]}
function layer(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;const old=g;g=c.getContext('2d');g.imageSmoothingEnabled=false;fn();g=old;return c
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
function px(x,y,c){rect(x,y,1,1,c)}
function line(x,y,u,v,c,z=1){
 const len=max(abs(x-u),abs(y-v),1);for(let j=0;j<=len;j++)rect(mix(x,u,j/len),mix(y,v,j/len),z,z,c)
}
function oval(x,y,w,h,c){
 for(let i=-R(h);i<=R(h);i++){let r=R(w*Math.sqrt(max(0,1-i*i/((h+.25)**2))));rect(x-r,y+i,2*r+1,1,c)}
}
function glow(x,y,r,c,a=1){
 const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c+'00');let old=g.globalAlpha;g.globalAlpha*=clamp(a);rect(x-r,y-r,2*r,2*r,b);g.globalAlpha=old
}
function stamp(c,x,y,w=c.width,h=c.height){g.drawImage(c,R(x),R(y),R(w),R(h))}
function star(x,y,r,c='#fff2b3'){
 rect(x-r,y,2*r+1,1,c);rect(x,y-r-1,1,2*r+3,c);if(r>2)rect(x-1,y-1,3,3,c);px(x,y,'#ffffff')
}
function heart(x,y,color='#ff80ab'){
 rect(x-3,y-2,3,1,color);rect(x+1,y-2,3,1,color);rect(x-4,y-1,9,3,color);for(let j=0;j<4;j++)rect(x-3+j,y+2+j,7-j*2,1,color);px(x-2,y-1,'#fff9db')
}
const palettes={
 night:['#0f1035','#272057','#513582','#a5589b','#fa909e','#ffd6a1'],
 dawn:['#432e78','#855695','#da82a6','#ffaaa9','#ffcaab','#fff0ba'],
 day:['#498dcc','#89ceec','#a7deed','#edd8eb','#ffd4bd','#fff1bf'],
 rain:['#191937','#2f3259','#454b79','#64739c','#8996b2','#bbaece']
};
function sky(mode){
 return layer(W,H,()=>{
  const p=palettes[mode],grad=g.createLinearGradient(0,0,0,horizon+5);
  [0,.35,.6,.80,.93,1].forEach((f,i)=>grad.addColorStop(f,p[i]));
  rect(0,0,W,H,grad);
  if(mode==='night'){
   seed(827);for(let j=0;j<68;j++){let x=n(-40,W+40);glow(x,(.52-x/W*.62)*H+n(-48,48),n(18,60),pick(['#737bff','#9b48c1','#3678cc']),.07)}
   for(let i=0;i<W*H/80;i++){
    const x=n(0,W),y=(.5-x/W*.54)*H+(rand()+rand()-1)*H*.28;
    px(x,y,pick(['#ffa7db35','#cfa2ff35','#9f8fe939','#bde0fe50']))
   }
  }
  const x=W*(id===0?.79:.74),y=H*(id===0?.133:id>=19?.093:.143),r=R(min(W,H)*.053);
  if(mode!=='rain'){
   let night=mode==='night';glow(x,y,r*5,night?'#ffacba':'#fff4a7',.23);glow(x,y,r*2,'#ffd8ab',.5);
   for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r&&(!night||((i-r*.45)**2+(j+r*.32)**2>(r*.94)**2)))px(x+i,y+j,j>r*.6?'#ffdb9b':'#fff6cb')
   if(night){star(x+r*.38,y,1);star(x+r*1.25,y-r*.6,2)}
  }
 })
}
function cloudLayer(storm){
 let w=W+160;return layer(w,H,()=>{
  seed(334)
  for(let k=0;k<(storm?4:3);k++){
   let p=storm?['#393555','#474364','#55577c','#686b90']:['#835690','#b5699c','#e587a9','#ffb8af'];
   for(let x=-40;x<w+50;x+=n(32,83)){
    let base=R(H*(storm?.09+k*.13:.42+k*.07))+n(-10,10),u=n(25,65);
    if(!storm&&abs(x-W*.48)<W*.26&&k<2)continue;
    for(let i=0;i<12;i++){
     let a=n(-u,u),r=n(5,storm?37:17),b=R(base-(u-abs(a))*.18);
     for(let z=0;z<4;z++){const color=storm?p[3-z]:p[z];oval(x+a,b-z*2,r+3-z,r*.54-z*.25,color)}
     oval(x+a,b+2,r+5,r*.38,p[1]);rect(x+a-r,b+6,r*2,2,p[0]);
     rect(x+a-r-10,b+9,r*2,1,p[2])
    }
   }
  }
 })
}
function pine(x,y,h,c,c2){
 rect(x,y-h,1,h,c);for(let j=3;j<h;j+=2){let w=R(j*.21*rand()+j*.10);rect(x-w,y-h+j,w*2+1,2,c);if(c2)rect(x,y-h+j,w,1,c2)}
}
function ridge(back){
 let w=W+48;return layer(w,H,()=>{
 seed(back?732:901)
 let z=0,clr=back?['#79558e','#9a6398','#bc79a3','#f0a5ae']:['#3d3769','#514779','#655080','#936497'];
 for(let x=0;x<w;x++){
  let k=(x-24)/W,tri=abs(k-.5)*1.5;
  z=.88*z+rand()*2-1;
  let y=horizon-R((back?.03:0)*H+tri*(back?.16:.12)*H+sin(k*14+3)*(back?8:4)+abs(sin(k*21+(back?2:4)))*12+z);
  rect(x,y,1,horizon-y+8,clr[0]);
  const r=R((sin(.18*x)-sin(.034*x)+1)*4);rect(x,y,1,2+r,clr[1]);rect(x,y,1,n(0,3)+max(0,r*.48),clr[2]);if(back&&rand()<.35)rect(x,y,1,n(0,3),clr[3]);
  if(!back&&rand()<.45)pine(x,y+5,n(6,15),clr[0])
 }
 if(!back){
  for(let k=0;k<w;k+=2){let h=n(4,12)+abs(k/w-.5)*15;pine(k,horizon+3,R(h),'#292b56','#343464')}
  for(let i=0;i<w*.31;i++){let x=n(0,w),y=horizon-n(0,6);rect(x,y,n(1,2),1,pick(['#ffcb81','#f09384','#ffc49a']));if(i%7===0)glow(x,y,5,'#ff967c',.65)}
 }
 })
}
function bloom(x,y,z=0){
 const c=['#ff85af','#ffbdd3','#ffdda0','#ae9bff'][z],d=['#d54485','#ee74a1','#ff9886','#8160be'][z];
 rect(x-1,y-2,3,5,d);rect(x-2,y-1,5,3,d);rect(x-1,y-2,2,4,c);rect(x-2,y-1,5,2,c);px(x+1,y+1,c);px(x,y,'#ffdf81');px(x-1,y-2,'#fff3eb')
}
function leafMass(x,y,r,p){
 oval(x,y,r,r*.72,p[0]);
 for(let row=0;row<4;row++){
  for(let j=0;j<r*1.3;j++){
   let u=n(-r,r),v=y+R(abs(u)*.25)-row*r*.26+n(-3,4),a=n(2,6);
   oval(x+u,v,a,n(2,5),p[row]);if(j%3===0)rect(x+u,v-4,3,1,p[min(4,row+1)])
  }
 }
 for(let j=0;j<r*2;j++){
  let u=x+n(-r,r),v=y+n(-r,0),a=pick([1,2,3,4]);rect(u,v,n(1,3),2,p[a]);px(u+1,v-1,p[min(4,a+1)])
 }
}
function sakura(x,y,h,dir,close){
 const p=close?['#481c50','#882856','#ba386d','#ee6795','#ffb4c6']:['#502154','#913569','#c74f84','#f075a2','#ffb7bc'];
 let trunk=(x1,y1,x2,y2,w)=>{
  line(x1,y1,x2,y2,'#311831',w);line(x1+1,y1,x2+1,y2,'#512341',max(1,w-2));line(x1+w-2,y1,x2+w-2,y2,'#88395b',max(1,R(w/4)))
 };
 let a=x+dir*R(h*.069),b=y-R(h*.45),w=R(h*.081);
 trunk(x,y-h*.02,a,b,w);trunk(a,b,a-dir*h*.1,y-h*.82,w*.75)
 for(let i=-2;i<=3;i++){
  let u=R(a+dir*h*i*.129),v=R(y-h*(1-abs(i)*.08)+n(-9,7)),k=a+(u-a)*.65;
  let joint=b-abs(i%3)*h*.062;
  trunk(a,b,a-dir*h*.03,joint,w*.56);trunk(a-dir*h*.03,joint,k,v+h*.135,w*.38);trunk(k,v+h*.135,u,v,w*.26);
  leafMass(u,v,R(h*.166),p)
 }
 for(let j=0;j<6;j++)leafMass(a+dir*n(-20,30),y-h+n(-8,5),n(10,17),p)
}
function orchard(){
 return layer(W+40,H,()=>{
 seed(5453)
 const night=id===0||id<6||id>=19;
 let lawn=night?['#1b213c','#253658','#31516a','#4d7777','#80a490']:['#2c374e','#305856','#518367','#74a56c','#b3cd72'];
 let paving=night?['#643958','#925471','#b66b80','#d8938c']:['#ab6376','#cc7e84','#efa392','#ffcca3'];
 rect(0,bank,W+40,H,lawn[1])
 for(let j=0;j<5;j++){
  for(let x=0;x<W+40;x+=n(2,9)){
   let y=bank+R((H-bank)*.18*j)+n(-2,2);
   if(j===0&&rand()>.2)pine(x,y,n(7,20),lawn[0],lawn[2]);
   oval(x,y,10,3,lawn[3-j%3])
  }
 }
 for(let j=0;j<(H-bank)*W/9;j++){
  let x=n(0,W+40),y=n(bank,H),c=pick(lawn);
  rect(x,y,n(1,4),1,c);if(j%4===0)line(x,y,x+1,y-2,c)
 }
 for(let y=bank;y<H;y++){
  let k=(y-bank)/(H-bank),x=X+20+sin((k-.3)*7)*k*14,r=14+R(k*k*68);
  rect(x-r+n(-3,2),y,r*2+n(0,3),1,paving[1]);
  if(y%4===0)for(let i=0;i<r/4;i++){
   let u=x+n(-r,r);rect(u,y,n(3,8),3,pick(paving.slice(1)));rect(u,y+3,n(2,5),1,paving[0])
  }
 }
 const m=X+20;
 if(id>=17){
  for(let dir of [-1,1]){
   let end=dir>0?W+40:0;
   rect(min(end,m+dir*64),bank+2,abs(m+dir*64-end),3,'#eba9a5');
   rect(min(end,m+dir*64),bank+8,abs(m+dir*64-end),3,'#eba9a5');
   for(let x=m+dir*64;dir*(x-end)<0;x+=dir*9){
    rect(x,bank-2,4,17,'#ffcfbe');rect(x+1,bank-4,2,3,'#fff2d5');rect(x,bank-1,2,13,'#fff0d8')
   }
  }
 }
 for(let j=0;j<W/6;j++){
  let x=n(0,W+39);if(abs(x-m)<62)continue;
  let y=bank+n(5,13);oval(x,y,7,4,lawn[1]);rect(x,y-6,2,5,lawn[3]);bloom(x,y-6,n(0,2))
 }
 })
}
function frameTrees(){
 return layer(W+40,H,()=>{
 seed(999)
 for(let d of [-1,1]){
  let w=min(X-10,160);
  if(W>385)sakura(X+20+d*min(X-35,210),bank+9,R(H*.27),-d,false);
  sakura(20+X+d*max(w,X*.85),bank+16,R(min(152,H*.325,W*.43)),-d,true)
 }
 })
}
function edge(){
 return layer(W+60,H,()=>{
 seed(987)
 for(let d of [-1,1]){
  let x=30+X+d*X;
  for(let i=0;i<7;i++){
   let a=x-d*(n(0,23)+i*R(W*.016)),b=R(n(-14,10)-i*.8);if(i===0)b=R(H*.11)
   line(x,0,a,b,'#311832',5);leafMass(a,b,n(13,24),['#361539','#582050','#88285e','#bd467d','#f279a6']);
   if(rand()<.62){let y=b+n(12,24);line(a,b,a,y,'#672357');for(let j=0;j<6;j++)rect(a+n(-2,1),y-j*2,3,3,pick(['#cb5187','#fda4b8','#9c386a']))}
  }
 }
 for(let x=0;x<=W+60;x+=n(4,10)){
  let dx=abs(x-X-30);if(dx<49)continue;
  let y=H-R(clamp((dx-47)/X)*H*.065)+n(-5,12)
  leafMass(x,y,10,['#151634','#182341','#273955','#41677a','#87a699'])
  for(let z=0;z<3;z++){let u=x+n(-5,6),v=y-n(3,14);rect(u,v,1,12,'#538372');bloom(u,v,n(0,3))}
 }
 })
}
function cottage(){
 return layer(172,148,()=>{
 seed(102)
 const dark='#64304e',ink='#461d41',skin='#ffced0',light='#fff0d9',pink='#f590a6',shade='#c55679',red='#8b2a57';
 function facade(x,y,w,h){
  rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,pink);
  for(let i=0;i<h-2;i+=4){
    rect(x,y+i,w,3,i<7?'#d46186':'#ffa7b5');
    for(let j=x+6;j<x+w-6;j+=18)if(rand()<.58)rect(j+n(-2,3),y+i,n(4,9),1,skin)
  }
  rect(x+1,y,3,h,shade);rect(x+w-4,y,3,h,skin)
  rect(x,y+h-7,w,7,dark);rect(x,y+h-6,w,4,shade)
  for(let j=x;j<x+w;j+=7)rect(j,y+h-4,4,3,pink)
 }
 function windowBox(x,y,w,h,box=true){
  rect(x-3,y-3,w+6,h+7,shade);rect(x-2,y-2,w+4,h+5,light);rect(x-1,y-1,w+2,h+3,dark);
  rect(x,y,w,h,'#ffba64');rect(x+1,y+1,w-2,h-3,'#ffdf83');rect(x+2,y+1,w-4,h-6,'#fff2b0');
  for(let i=0;i<w/2-2;i++){
   let k=R(h*(.86-i/w*2));if(k>0){rect(x+i,y,1,k,'#ff8966');rect(x+w-1-i,y,1,k,'#ff8966')}
  }
  rect(x+w/2-1,y,2,h,'#af4e51');rect(x,y+h*.46,w,1,'#aa484e')
  rect(x-3,y+h+1,w+6,2,light);
  if(box){
   rect(x-3,y+h+2,w+6,5,'#9b385f');rect(x-1,y+h+3,w+2,3,shade);
   for(let j=-1;j<w+3;j+=2){oval(x+j,y+h+1,n(2,3),2,'#31716b');if(j%4===1)bloom(x+j,y+h+n(-2,1),n(0,2))}
  }
 }
 function roof(x,y,w,h){
  for(let j=0;j<h;j++){
   let a=R((h-j)*.5);
   rect(x+a-2,y+j,w-2*a+4,2,ink);
   rect(x+a,y+j,w-2*a,1,['#b83969','#d44576','#e05985','#a5305c','#7e2853'][j%5]);
   if(j%5!==4)for(let k=x+a+((j%10)<5?2:6);k<x+w-a;k+=8)rect(k,y+j,1,1,rand()<.5?'#f57890':'#8e2852')
  }
  rect(x-2,y+h,w+4,6,ink);rect(x-1,y+h,w+2,3,skin);rect(x,y+h,w,1,light);
  for(let j=x+2;j<x+w-2;j+=6){rect(j,y+h+3,4,2,pink);px(j+2,y+h+5,skin)}
 }
 function gable(x,y,w,h){
  for(let j=0;j<=h;j++){
   let a=R(w*j/h);
   rect(x-a-5,y+j,2*a+11,2,ink);rect(x-a-3,y+j,2*a+7,3,j%4===3?'#dc688a':pink);
   if(j>6)rect(x-a+3,y+j,2*a-5,2,j%4===3?pink:skin)
  }
  for(let d of [-1,1]){
   line(x-1,y-1,x+d*(w+5)-1,y+h+4,dark,5);line(x-1,y-2,x+d*(w+5)-1,y+h+3,skin,3);line(x,y-2,x+d*(w+5),y+h+3,light,1)
  }
 }
 facade(16,58,139,80);rect(118,14,14,38,ink);rect(120,13,10,40,'#cc5273');
 for(let j=0;j<6;j++)rect(121+j%2*4,18+j*4,4,2,'#ff928e')
 rect(116,10,18,6,dark);rect(116,10,18,3,skin);
 roof(8,24,154,35);
 for(let u of [34,132]){
  gable(u,23,12,18);windowBox(u-5,38,10,11,false);windowBox(u-8,67,16,18);
 }
 facade(54,51,64,86);gable(86,6,36,44);
 oval(86,33,10,10,red);oval(86,33,8,8,light);oval(86,33,7,7,'#f5708c');heart(86,32,light);
 for(let u of [71,100])windowBox(u-8,52,16,24);
 roof(6,88,158,10);
 for(let u of [34,135])windowBox(u-9,107,18,19);
 rect(51,83,70,6,ink);rect(51,83,70,3,light);
 for(let i=54;i<=118;i+=5){rect(i,74,2,9,skin);rect(i+1,74,1,9,light)}
 rect(51,73,70,2,light)
 for(let j=54;j<118;j+=3){if(abs(j-86)>10){rect(j,72,4,3,'#28806a');if(j%2)bloom(j,72,n(0,1))}}
 oval(86,112,14,12,skin);rect(72,112,29,26,skin);
 oval(86,112,12,11,ink);rect(74,112,25,26,ink);
 oval(86,112,10,9,'#bc3e6a');rect(76,112,21,25,'#c74768')
 oval(86,112,7,7,dark);oval(86,112,6,6,'#ffdd86');rect(86,106,1,12,red);rect(80,112,13,1,red)
 rect(78,122,16,11,red);rect(80,123,12,8,shade);rect(92,120,3,3,'#ffdc8e')
 for(let u of [12,53,114,154]){
  rect(u-1,102,8,36,dark);rect(u,102,5,36,skin);rect(u+1,102,2,36,light);rect(u-1,130,8,7,pink)
  for(let i=0;i<4;i++){rect(u-1,110+6*i,7,2,'#527e66');bloom(u+i%2*4,110+i*6,i%2)}
 }
 for(let i=0;i<3;i++){rect(62-i*5,136+i*3,48+i*10,4,dark);rect(62-i*5,136+i*3,48+i*10,2,skin)}
 for(let x=10;x<=160;x+=5){
  let y=101+R(3*abs(sin(x*PI/38)));line(x,y,x+5,101+R(3*abs(sin((x+5)*PI/38))),dark);rect(x,y,2,3,'#ffdd79');px(x,y,'#fff6c5')
 }
 })
}
function town(x,y,dir){
 seed(dir>0?813:819);
 for(let j=-4;j<=4;j++){
  let u=R(x+j*9),h=n(6,21);
  rect(u-4,y-h,9,h,'#503259');rect(u-3,y-h+1,7,h-1,pick(['#af6090','#93527d','#c86f86','#7a4983']))
  for(let i=0;i<3;i++)rect(u-i*2,y-h-3+i,2+i*4,1,'#63254b');
  for(let i=3;i<h;i+=5)for(let a of [-2,1])rect(u+a,y-h+i,2,2,pick(['#ffcf86','#ffc7a3','#814678']))
 }
 if(dir===1){
   for(let j of [-12,12]){
    rect(x+j-4,y-32,9,32,'#e28d7a');rect(x+j-5,y-32,11,3,'#ffa38a');rect(x+j-2,y-29,5,8,'#ffe49f');
    for(let a=0;a<6;a++)rect(x+j-a,y-48+a*3,a*2+1,3,'#feb44c');rect(x+j,y-51,1,4,'#ffe086')
   }
   oval(x,y-16,9,8,'#f09d78');rect(x-9,y-16,19,16,'#ffd09b');oval(x,y-9,4,5,'#884569');rect(x-4,y-9,9,9,'#883d60')
 }else{
   rect(x-5,y-37,11,37,'#ffb391');rect(x-3,y-37,7,36,'#ffdec4');
   for(let j=0;j<3;j++)rect(x-5,y-31+11*j,11,4,'#c14263');
   rect(x-8,y-38,17,3,'#482752');rect(x-6,y-45,13,7,'#ffc76b');rect(x-3,y-45,6,6,'#fff5bc');
   for(let i=0;i<5;i++)rect(x-i*2,y-50+i,1+i*4,1,'#a92a54');
   glow(x,y-42,12,'#ffda82',.66);
   for(let d of [-1,1]){
    const a=x+d*23,b=y-24;
    line(a,y-1,a-3*d,b,'#643250',3);
    for(let k=-2;k<=2;k++){
     let u=a-3*d,v=b;
     for(let j=0;j<=10;j++){let w=a-3*d+k*j*.58,h=b-sin(j*.31)*4+j*(abs(k)*.8-1.1);line(u,v,w,h,k%2?'#297779':'#428f80',2);u=w;v=h}
    }
   }
 }
 glow(x,y-12,39,'#ff9771',.28)
}
function bench(x,y){
 for(let j of [-20,18])rect(x+j,y-14,4,15,'#472144')
 for(let k of [0,1,2]){rect(x-27,y-25+k*5,54,5,'#572747');rect(x-26,y-25+k*5,52,3,'#e79b79')}
 rect(x-28,y-10,56,4,'#803951');rect(x-28,y-10,56,2,'#ffca89')
}
function fruit(x,y){
 rect(x-8,y,17,4,'#fff0c9');rect(x-6,y+4,13,3,'#f48495');rect(x-4,y+7,9,1,'#a94165');line(x+4,y,x+8,y-9,'#fdecde',2)
 for(let j=-6;j<=6;j+=3){rect(x+j,y-2-abs(j%2),3,3,['#84c567','#ffb644','#fd637e','#fff4d9','#ffcb6a'][(j+6)/3]);px(x+j,y-2,'#fff4df')}
}
function garden(x,y){
 const u=x-min(89,X*.65),v=y+16,b=x+min(90,X*.65);
 oval(u,v,18,6,'#733f66');oval(u,v-2,18,5,'#f2aaa6');oval(u,v-3,16,4,'#82ceef')
 rect(u-2,v-22,5,18,'#c694ac');rect(u,v-22,3,17,'#ffe0c6');oval(u,v-16,9,3,'#e1a0ae');oval(u,v-17,9,2,'#97e2f9');
 for(let d of [-1,1])for(let i=0;i<8;i++){
  let r=(t*1.1+i/8)%1;
  px(u+d*8*r,v-18-sin(r*PI)*8,'#dbfbff');rect(u+d*7,v-15+r*11,1,2,'#daedff')
 }
 let ripple=((t-(touch.water||0))*1.2)%1;g.globalAlpha=1-ripple;oval(u+6,v-3,6*ripple,1,'#c9f9ff');g.globalAlpha=1;
 hotspot('water',u,v-8,20)
 for(let j of [-12,9]){
  let a=b+j;rect(a-9,y+1,19,17,'#f7ad9f');
  for(let i=0;i<=10;i++)rect(a-i,y-7+i,2*i+1,2,i>8?'#893251':'#d84d72');
  oval(a,y+10,5,5,'#612f50');rect(a-5,y+10,11,9,'#612f50');heart(a,y+1,'#ffe2b5')
 }
 const sw=x+min(111,X*.8),k=sin(t*1.4)*6;
 for(let j of [-7,7])line(sw+j,y-65,sw+j+k,y-29,'#f8c098')
 rect(sw-10+k,y-30,21,4,'#7c3c4d');rect(sw-10+k,y-30,21,2,'#ee9a81')
}
function bubble(x,y,what){
 oval(x,y,14,10,'#5f365e');oval(x,y-1,14,10,'#fff4e5');rect(x-5,y+7,5,4,'#fff4e5');px(x-5,y+11,'#fff4e5')
 if(what==='heart')heart(x,y-2)
 else if(what==='game'){
  rect(x-9,y-5,19,10,'#6c497a');rect(x-10,y-2,5,9,'#583765');rect(x+6,y-2,5,9,'#583765');rect(x-7,y-1,5,1,'white');rect(x-5,y-3,1,5,'white');rect(x+3,y,2,2,'#ff94af');rect(x+6,y-3,2,2,'#ffcb7f')
 }else if(what==='fruit')fruit(x,y-1)
 else for(let j=-1;j<=1;j++)rect(x-1+j*5,y-1-R(1.6*sin(t*4+j)),3,3,'#a85278')
}
function rose(x,y,k){
 if(k<=0)return;
 let tip=y-15*k;
 line(x,y+3,x+1,tip,'#3b8154',2);
 line(x+1,y-3,x+6,y-7,'#5ba450',2);line(x+1,y-1,x-4,y-6,'#4d8549',2)
 glow(x+1,tip,18+3*sin(t*3),'#ff9ec1',.6);
 oval(x+1,tip,5*k,5*k,'#a8265e');oval(x,tip-1,5*k,4*k,'#eb477b');oval(x+2,tip-2,4*k,3*k,'#ff90b1');
 rect(x-2,tip-3,4,2,'#ffd9d2');rect(x,tip,4,1,'#c2255b');rect(x+2,tip-2,2,2,'#f64f80')
 for(let i=0;i<4;i++)star(x+cos(i*1.57+t)*12*k,tip+sin(i*1.57+t)*9*k,i%2,'#fff1bc')
}
let cut,kind,captionHeight;
function transition(){
 if(!reduce.matches&&W>0)cut=layer(W,H,()=>stamp(cv,0,0))
}
function layout(){
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return false;
 const aspect=w/h;
 let width=R(clamp(max(253,aspect*301),253,850)),height=R(width/aspect);
 if(height>576){height=576;width=R(height*aspect)}
 const group=id===0?'intro':id===19?'question':id>=20?'ending':'film';
 if(W===width&&H===height&&group===kind)return true;
 kind=group;
 if(W!==width||H!==height){W=cv.width=width;H=cv.height=height;g.imageSmoothingEnabled=false}
 X=R(W/2);Y=R(H*(id===0?.83:.665));
 if(id>=19){
  const panel=document.querySelector('#dialogue').getBoundingClientRect();
  const top=panel.left>=w*.94?H:panel.top*H/h;
  Y=R(clamp(top-H*.106,H*.34,H*.754))
 }
 bank=Y-R(min(H*.123,Y*.232,61));horizon=bank-R(min(H*.088,Y*.16,55));
 cacheKey=null;return true
}
function prepare(){
 const theme=id===0?'cover':id===1?'phone':id===2?'time':id<=5?'stars':id<=11?'storm':id<14?'map':id===14?'dream':id<17?'garden':id<19?'rose':'night';
 if(cacheKey===theme)return;
 const first=!cacheKey;cacheKey=theme;
 if(first){
   clouds=cloudLayer(false);peaks=ridge(true);far=ridge(false);trees=frameTrees();front=edge();
   seed(258);stars.length=0;lights.length=0;flowers.length=0;
   for(let j=0;j<W*H/218;j++)stars.push({x:n(0,W),y:n(0,horizon),phase:rand()*7,r:rand(),dx:n(0,23),timing:rand()});
   for(let i=0;i<W*.4;i++)lights.push({x:rand(),y:rand(),p:rand()*7,r:rand()});
   for(let i=0;i<W/2;i++)flowers.push({x:n(0,W),y:n(bank+6,H+2),k:n(0,3),p:rand()*7,len:n(4,11)})
 }
 detail=theme==='map'?coast():theme==='phone'||theme==='time'?skyline():null;
 if(!detail)field=orchard();
 skyA=sky(['time','dream','garden','rose'].includes(theme)?'dawn':theme==='storm'?'day':'night');
 skyB=theme==='storm'?sky('rain'):theme==='time'?sky('night'):null;
 fog=theme==='storm'?cloudLayer(true):null
}
function weather(){
 return id===6?ease(s,0,6):id===7||id===8?1:id===9?1-ease(s,1.3,7):0
}
function moveClouds(c,offset){
 const x=R(offset%c.width);stamp(c,x,0);stamp(c,x-c.width,0)
}
function atmosphere(rain,pan){
 stamp(skyA,0,0);
 let night=id===2?.5+.5*cos(s*.63):id===0||id<=5||id>=19||id===12||id===13?1:0;
 if(skyB){g.globalAlpha=id===2?night:rain;stamp(skyB,0,0);g.globalAlpha=1}
 if(night>0){
  for(let j=0;j<stars.length;j++){
   let a=stars[j],x=a.x+pan*.08,y=a.y;
   g.globalAlpha=night*clamp(.63+.33*sin(t*(.8+a.r)+a.phase*42)+shine);
   if(a.r>.97){if(level===2)glow(x,y,6,'#ffdfb3',.28);star(x,y,a.r>.994?2:1)}
   else px(x,y,a.r>.75?'#fff5d6':'#f8c9ed')
  }
  g.globalAlpha=1
  let q=(s%10)/3;
  if(q<1&&!reduce.matches){
   let x=W*(.18+.52*q),y=H*(.06+q*.092);
   for(let i=0;i<30;i++){g.globalAlpha=(1-i/30)*(1-ease(q,.65,1));px(x-i,y-i*.32,'#ffedb1')}
   glow(x,y,12,'#ffdc86',.6);star(x,y,2);g.globalAlpha=1
  }
 }
 g.globalAlpha=(id===0?.65:.47)*(1-rain);moveClouds(clouds,36+t*1.5);g.globalAlpha=1
 if(rain&&fog){g.globalAlpha=rain*.85;moveClouds(fog,t*11);g.globalAlpha=rain*.46;moveClouds(fog,89+t*19);g.globalAlpha=1}
 if(id===9||id===10||id===11){
  let v=1-rain,rx=X-W*.18,ry=horizon+15,r=min(W*.42,H*.338);
  let colors=['#ff7994','#ffb678','#ffe19a','#90e4c1','#7fcde9','#ac9dff'];
  if(level>0){
   for(let i=0;i<6;i++){
    let x=W*.74+4*sin(t*.31+i*11),w=i%2?4:12,b=W*(.12+i*.115);
    g.fillStyle='#fffbd6';g.globalAlpha=v*(.06+.025*cos(t/2+i));g.beginPath();g.moveTo(R(x-1),R(H*.143));g.lineTo(R(x+1),R(H*.143));g.lineTo(R(b+w*4),bank);g.lineTo(R(b-w*4),bank);g.fill()
   }
  }
  g.globalAlpha=.74*v;
  for(let j=0;j<6;j++)for(let i=0;i<165*v;i++){
   let a=i/165*PI;rect(rx+cos(a)*(r-j*3),ry-sin(a)*(r-j*3),3,3,colors[j])
  }
  for(let j=0;j<5;j++){
   let x=W-(t*12+j*14)%W,y=H*.37+sin(j+2)*8+3*sin(t+j);
   let k=R(sin(t*7+j)*2);line(x-3,y-k,x,y,'#4e436d');line(x,y,x+3,y-k,'#4e436d')
  }
  g.globalAlpha=1
 }
 stamp(peaks,-24+pan*.18,0);stamp(far,-24+pan*.3,0)
 let bg=g.createLinearGradient(0,horizon,0,bank+6);
 bg.addColorStop(0,rain>.75?'#676d96':night>.5?'#a36d9f':'#e898ac');bg.addColorStop(1,rain>.75?'#3a406f':night>.5?'#4d5085':'#5d97ac');rect(0,horizon,W,bank-horizon+6,bg);
 for(let i=0;i<lights.length;i++){
  let a=lights[i],x=(a.x*W+sin(t+a.p)*4),y=mix(horizon,bank,a.y);
  g.globalAlpha=.34+.23*sin(t*1.6+a.p);
  rect(x,y,F(a.r*6)+1,1,i%3?'#ffced1':'#a4cdff');
  if(level>0)rect(W*.74+sin(a.p+t*.53)*a.y*24,y,2+a.r*4,1,'#ffe093')
 }
 g.globalAlpha=1;
 if(rain){g.globalAlpha=.23*rain;rect(0,0,W,H,'#212753');g.globalAlpha=1}
}
// Dos balcones, dos cielos y una sola línea de luz.
function skyline(){
 return layer(W,H,()=>{
  seed(80231);
  for(let row=0;row<3;row++){
   let color=['#985287','#592e69','#332152'][row],edge=['#cf73a0','#975487','#563574'][row];
   for(let x=-10;x<W;){
    let w=n(10,24),h=n(16,46)+row*3+R(abs(x-X)*.18)-row*18,y=horizon+8-h;
    rect(x,y,w,H-y,color);rect(x+w-4,y,4,h,edge);rect(x-1,y,w+2,2,edge);
    if(rand()<.5){rect(x+2,y-5,5,5,color);rect(x+6,y-n(6,16),1,16,color)}
    for(let u=x+2;u<x+w-4;u+=4)for(let j=y+4;j<y+h-2;j+=5){
     if(rand()<.51)rect(u,j,2,3,pick(['#ffe9af','#fe9b8f','#935891','#bb85b3']))
    }
    x+=w+1
   }
  }
  const r=X-13;
  for(let d of [-1,1]){
   let a=d===1?X+13:0,b=R(Y+.18*(H-Y)),v=Y-19;
   let base=d===1?'#903c64':'#474479',top=d===1?'#ffafbc':'#b0b7e5';
   rect(a,Y-4,r,H,base);rect(a,Y-4,r,5,top);
   for(let j=1;j<=9;j++)rect(a,Y+j*6,r,2,'#281842');
   rect(a,v,r,3,top);rect(a,v+3,r,2,'#533557')
   for(let u=a;u<a+r;u+=9){rect(u,v+4,3,12,'#75486e');rect(u+1,v+4,1,10,top)}
   for(let u of [a+2,a+r-5]){rect(u,v-3,4,18,base);rect(u,v-3,2,17,top);rect(u-1,v-4,6,3,top)}
   const x=X+d*(X-12);
   rect(x-3,Y-83,7,85,'#281842');rect(x+1,Y-80,2,80,base);
   rect(x-7,Y-99,14,19,'#52254a');rect(x-5,Y-98,10,16,'#ffab78');rect(x-3,Y-94,6,11,'#ffea99');
   for(let j=0;j<6;j++)rect(x-j*2,Y-105+j,1+4*j,1,'#4b244e')
   rect(x-9,Y-100,18,2,'#351c43');rect(x-8,Y-81,16,2,'#3f1d49');
   for(let k=0;k<3;k++){
    let m=X+d*(26+k*8);
    rect(m-4,Y-9,8,8,'#e47479');rect(m-5,Y-10,10,3,'#ffb190');
    for(let i=0;i<3;i++){let u=m+n(-4,4),q=Y-13-n(1,9);line(m,Y-10,u,q,'#75b178',2);bloom(u,q,n(0,2))}
   }
   for(let j=0;j<r/3;j++){let m=a+n(2,r-2);rect(m,Y+n(4,33),n(2,6),1,top)}
  }
  rect(X-13,horizon,26,H,'#32294f');
  for(let j=horizon;j<H;j+=5)rect(X+n(-12,6),j,5,1,'#e69d9f')
 })
}
function balcony(){
 let night=id===2?.5+.5*cos(s*.63):1;
 stamp(detail,0,0);
 if(night<1){g.globalAlpha=(1-night)*.29;rect(0,0,W,H,'#ffb989');g.globalAlpha=1}
 for(let d of [-1,1]){
  let a=X+d*(X-12);
  glow(a,Y-90,30,'#ffb449',.33+.08*sin(t*1.4+d));
  glow(a,Y-92,12,'#ffdd7e',.45);
 }
 for(let j=0;j<16;j++){
  let l=lights[j],x=l.x*W,y=horizon-12+sin(t+l.p)*11-(j%7+1)*l.r;
  g.globalAlpha=(1+sin(t*2+j))*.33;rect(x,y,2,3,'#fff2bf')
 }
 g.globalAlpha=1;
 if(id===2){
  for(let j=0;j<24;j++){
   let p=lights[j],a=cos(t+p.p),x=(p.x*W+t*5+a*7)%W,y=(p.y*H+t*12)%H;
   if(night>.68)rect(x,y,2,2,'#f8ece8');
   else {rect(x,y,2,1,night>.33?'#ff9399':'#ffe0a0');px(x+1,y+1,'#f4ab8b')}
  }
 }
}
function festoon(y,depth,color){
 let last=y,step=max(9,F(W/26));
 for(let x=0;x<=W+step;x+=step){
  let v=y+R(depth*sin(x/W*PI));
  line(max(0,x-step),last,x,v,color);last=v;
  let k=2+R(1.5*cos(x*123));
  rect(x,v,1,k+1,color);
  rect(x-1,v+k,3,4,x%3?'#ffc78c':'#ff8fb0');rect(x,v+k,1,3,'#fffdc8');
  if(level>0)glow(x,v+k,7,'#ffc372',.52+.23*cos(t*1.3+x*.1))
 }
}
function memories(){

 if(id===3){
  festoon(horizon*.35,13,'#563757');
  for(let j=0;j<6;j++){
   const x=X+sin(j*2)*W*.3,y=bank-((j*31+t*7)%(H*.30));
   glow(x,y,11,'#ffba86',.32);rect(x-2,y-4,5,7,'#ff9372');rect(x-1,y-2,3,4,'#ffde94');px(x,y+1,'#fff6af')
  }
 }
 if(id===4){
  festoon(H*.16,17,'#73375b');
  let u=X+min(X*.32,69),v=bank-10;
  rect(u-30,v-51,5,51,'#733950');rect(u+26,v-51,5,51,'#733950');
  rect(u-32,v-25,64,24,'#b05462');rect(u-30,v-21,60,17,'#f39581');
  for(let i=-3;i<4;i++){let x=u+8*i-4,c=i%2?'#f35477':'#ffebd3';
   rect(x,v-61,8,13,c);oval(x+4,v-48,4,3,c);rect(x,v-60,2,12,i%2?'#ff91a8':'#ffd5bb');
   oval(x+3,v-27,4,4,['#ff944f','#8ed475','#fcdb68','#e24f68'][(i+3)%4]);px(x+4,v-30,'#fff5b0')
  }
  rect(u-34,v-24,68,3,'#fff0bd');textLabel('Biónicos',u,v-10);
  fruit(u,v-31);hotspot('fruit',u,v-31,12);
  glow(u,v-35,32,'#ffba56',.17)
 }
 if(id===5||id===21){
  let ys=H*(id===21?.135:.199),r=min(33,H*(id===21?.046:.076)),lastX,lastY;
  for(let j=0;j<=18;j++){
   let a=j/18*PI*2,u=X+r*sin(a)**3,v=ys-r*(.81*cos(a)-.33*cos(2*a)-.12*cos(3*a)-.06*cos(4*a));
   if(j>0){g.globalAlpha=.59;line(lastX,lastY,u,v,'#ffc3b4');g.globalAlpha=1}
   star(u,v,j%3?0:1,j%2?'#ffddbc':'#ffacc4');lastX=u;lastY=v;
   if(j>=18*ease(s,.1,4.8))break
  }
  for(let j=0;j<4;j++){
   let x=(W*.37*j+t*28)%(W+50),y=H*.06+j*14+x*.2;
   for(let i=0;i<12;i++){g.globalAlpha=1-i/12;px(x-i,y-i*.3,'#f3ced9')}g.globalAlpha=1;star(x,y,1)
  }
 }
}
function coast(){
 return layer(W,H,()=>{
  seed(538);
  let sea=g.createLinearGradient(0,horizon-30,0,H);sea.addColorStop(0,'#cc88a0');sea.addColorStop(.22,'#64569b');sea.addColorStop(.55,'#2a4274');sea.addColorStop(1,'#1b193e');
  rect(0,horizon-16,W,H,sea);
  for(let j=0;j<W*1.5;j++){
   let x=n(0,W),y=n(horizon-16,H);rect(x,y,n(1,8),1,pick(['#adaed939','#fbf7ff3f','#ffd9bf55']))
  }
  for(let d of [-1,1]){
   let a=X+d*min(92,W*.26),y=bank-5;
   oval(a,y,52,9,'#2a2854');oval(a,y-2,50,8,'#659e8e');oval(a,y-4,49,5,'#404b69');town(a,y-5,d);
   let u=X+d*min(X*.56,96);
   oval(u,Y+6,53,12,'#655988');oval(u,Y+4,52,10,'#dd9d9f');oval(u,Y,51,10,'#328679');oval(u,Y,36,8,'#f3b695');
   for(let i=0;i<10;i++){let x=u+pick([-1,1])*n(20,42);bloom(x,Y+n(-8,3),n(0,2))}
  }
 })
}
function crossing(){
 stamp(detail,0,0);
 const d=min(92,W*.26),y=bank-9;
 for(let j=0;j<50;j++){
  let a=lights[j],x=a.x*W,v=R(mix(horizon-15,H,a.y));
  g.globalAlpha=.4+.3*sin(t*.97+3*j);rect(x+sin(t+j)*3,v,R(a.r*4)+1,1,'#ffccb7')
 }
 g.globalAlpha=1;
 const top=H*.247;
 for(let i=0;i<60;i++){
  let k=i/60,x=X-d+2*d*k,v=y-52-(y-52-top)*sin(k*PI);
  if(i%4!==0)rect(x,v,2,1,'#ffecb2')
 }
 let k=(t*.17)%1,dx=X-d+2*d*k,dy=y-52-(y-52-top)*sin(k*PI);
 glow(dx,dy,18,'#ffc867',.5);rect(dx-7,dy-4,15,10,'#8b365e');rect(dx-6,dy-3,13,8,'#fff1ce');
 line(dx-6,dy-4,dx,dy,'#da7191');line(dx,dy,dx+6,dy-4,'#da7191');rect(dx-1,dy,3,2,'#ec5780');
 textLabel('Quintana Roo',X-d,y-71);textLabel('Guadalajara',X+d,y-71)
}
function scenery(rain,pan){
 if(id===1||id===2){balcony();return}
 if(id===12||id===13){crossing();return}
 const end=id>=17;
 stamp(field,-20+pan*.32,0)
 let x=X+pan*.52;
 if(end){
  if(!home)home=cottage();
  let size=min(166,H*.475,bank*.94),w=R(size),h=R(w*.86),cy=bank+7,mid=R(x);
  stamp(home,mid-w/2,cy-h,w,h);
  if(level!==0){
   for(let j of [-1,0,1]){
    let u=mid+w*j*.31,v=cy-h*(j?.22:.25);
    glow(u,v,w*.16,'#ffb665',.18+.07*sin(t*1.81+j));
    if(j)glow(u,v-h*.2,w*.16,'#ffbc71',.23)
   }
   for(let i=0;i<5;i++){let phase=(t*.12+i/5)%1;g.globalAlpha=.24*(1-phase);oval(mid+.23*w+sin(t*.38+i)*3,cy-.93*h-phase*26,2+phase*3,2+phase*3,'#ffe0cf')}
   g.globalAlpha=1
  }
 }
 stamp(trees,-20+pan*.7,0)
 if(id>=3&&id<=5||id===21)memories();
 if(end)garden(x,bank+4)
 if(rain>.04){
  g.globalAlpha=rain*.91;
  for(let d of [-1,1])for(let i=0;i<=34;i++){
   let k=i/34,u=X+d*(k*min(107,X*.77)),v=Y+7-R(k*13);
   rect(u-2,v-4,6,12,'#956978');rect(u-2,v-3,5,3,'#c69291');
   if(i%3===0)rect(u-1,v+4,3,1,'#805571')
  }
  g.globalAlpha=1
 }
 if(id===16||id===17){
  const walk=id===17?min(7,s):s;
  for(let j=0;j<9;j++){
   let k=(j/9+walk*.083)%1,v=bank+R(k*(H-bank)),u=X+sin(j*21)*k*35;
   g.globalAlpha=.46*(1-k);
   rect(u-5,v,11,3,'#ffc69b');rect(u-4,v+3,10,1,'#ae6277')
  }
  g.globalAlpha=1
 }
 let growth=id===9?1-rain:id===6?1-rain*.82:id===7||id===8?.18:1;
 for(let i=0;i<flowers.length;i++){
  let f=flowers[i],a=f.x+pan*.8,b=f.y;
  if(abs(a-X)<25+(b-bank)*.34)continue;
  let d=R(sin(t*1.6+f.p)*(rain*2+1)),h=R(f.len*clamp(growth*1.5-.5*f.p/7));
  if(!h)continue;
  line(a,b,a+d,b-h,'#569272');rect(a-2,b-3,2,2,'#87ae75');
  if(h>3)bloom(a+d,b-h,f.k)
 }
 if(rain){
  const dusk=g.createLinearGradient(0,H*.13,0,bank);
  dusk.addColorStop(0,'#15174e00');dusk.addColorStop(.77,'#202355');dusk.addColorStop(1,'#14193d');
  g.globalAlpha=rain*.58;rect(0,0,W,H,dusk);g.globalAlpha=1
 }
 if(!end&&id!==0&&id!==12&&id!==13&&id!==14&&id!==1&&id!==2&&id<6){
  bench(X,Y-2)
 }
 if(id===14||id===21)bench(X,Y-2)
 const noteX=X-min(101,W*.37),noteY=Y-15;
 if(id===15||id===16||id===11){
  rect(noteX-2,noteY,4,16,'#582c45');rect(noteX-7,noteY-10,14,10,'#ffcec5');
  line(noteX-7,noteY-10,noteX,noteY-5,'#ab4e6b');line(noteX,noteY-5,noteX+6,noteY-10,'#ab4e6b');px(noteX,noteY-4,'#d53863');hotspot('letter',noteX,noteY-6,13)
 }
 if(rain>.03)for(let i=0;i<6;i++){
  let x=X+sin(i*2)*X*.68,y=R(Y+4+cos(i*1.87)*H*.10);
  g.globalAlpha=rain*.7;oval(x,y,19,3,'#696795');rect(x-11,y-1,17,1,'#bca2c4');
  for(let q=0;q<2;q++){let r=(t*2+i*.91+q*.47)%1;g.globalAlpha=rain*(1-r);rect(x-10+q*16-r*4,y+1-2*q,r*8,1,'#cfcbef')}
 }
 g.globalAlpha=1
}
function hotspot(type,x,y,r){hot.push({type,x,y,r})}
function sprite(index,row,frame,x,y,flip=false,k=1){
 const w=index>1?32:48,b=R(w*k);
 if(!loaded[index].naturalWidth)return;
 g.save();g.translate(R(x),R(y));if(flip)g.scale(-1,1);
 g.drawImage(loaded[index],(frame%8)*w,row*w,w,w,-R(b/2),-b,b,b);g.restore()
}
function shadow(x,y,w,d=1){
 g.globalAlpha=.39*d;oval(x-1,y-2,w,3,'#201530');if(level>0)oval(x-3,y-1,w+4,3,'#48203d');g.globalAlpha=1
}
function animal(i,x,y,flip,row=0,offset=0,k=1){
 const type=['niki','raya','puppy','kitty','monkey'][i-2],sec=t-(touch[type]??-10),charmed=sec<1.6;
 let frame=F((t+offset)*(row===1?11:i===6?5:4))%8;
 if(charmed){
  row=3;frame=F(sec*10)%8;y-=abs(sin(sec*PI*1.25))*8;
  heart(x+4*sin(sec*6),y-33*k-sec*4)
 }
 if(i!==6)shadow(x,y,9*k);
 sprite(i,row,frame,x,y,flip,k);
 hotspot(type,x,y-13*k,15*k)
}
function pets(rain){
 if(id===1||id===2||id===7||id===8||id===12||id===13||rain>.76)return;
 let limit=min(X-22,82),frontY=Y+R(min(H*.06,23)),run=id===4||id===10||id===15||id===16,enter=id===9||id===17;
 let petScale=id===0?1.08:.91;
 for(let d of [-1,1]){
  let k=d>0?3:2,phase=t*(d>0?.82:1.1)+d*1.8,span=run?24:3;
  let gap=(id===17?45:run?limit*.61:id===0?53:55)+span*sin(phase);
  if(enter)gap=mix(X+14,gap,ease(s,id===9?3:.8,id===9?6.5:4.3));
  let a=X+d*gap,b=frontY+(d===1?3:0)+R(1.5*cos(phase)),act=run||enter&&gap>52?1:id===20?3:id===21&&d>0?2:0;
  if(id===20)b-=abs(sin(t*4+d))*7;
  if(id===4&&d>0&&sin(phase)<-.8)act=4;
  animal(k,a,b,run?cos(phase)*d<0:d>0,act,d*.62,petScale);
 }
 if(id===4||id===15||id===16){
  let a=X+sin(t*.72)*45;let b=frontY+14;
  oval(a,b-3-abs(sin(t*2.6))*5,4,4,'#ed577d');rect(a-2,b-6-abs(sin(t*2.6))*5,3,2,'#fff2ba')
  if(id!==4)animal(4,X+sin(t*.72-.54)*45,b+4,cos(t*.72-.54)<0,1,2,.78)
 }
 if(id>=15||id===11||id===5){
  let k=min(89,X*.68),a=X+k+sin(t*.5)*7,b=Y-(id===16?17:5);
  if(id===20||id===17){a=mix(a,X+34,ease(s,1,5));b=Y+8}
  animal(5,a,b,true,id===15?2:id===16?4:id===20&&s<5||id===17&&s<5?1:0,1,.78);
  if(id>=15){
   let w=min(X*(id===17?.69:.78),108);
   for(let d of [-1,1]){
    let phase=t*1.9+d*2.8,dx=sin(phase)*9,y=bank-min(39,bank*.22)+3*cos(phase*2)+(d<0?-7:0),a=X+d*w+dx;
    line(X+d*w,bank-95,a-7*d,y-19,'#572440',2);
    animal(6,a,y,d>0,0,d,.84)
   }
  }
 }
}
function people(rain){
 let gap=17,a=0,b=0,af,bf,dy=0,dx=0,L=false,A=true;
 let walk=F(t*9)%8,stand=F(t*2.45)%8,stand2=F(t*2.17+2)%8;
 const dist=min(X*.56,96),seats=id>=3&&id<=5||id===14||id===21;
 if(id===0){gap=12;dy=0;a=b=11}
 if(id===1||id===2||id===9||id===12||id===13){gap=dist;a=b=2}
 if(seats){gap=16;dy=-3;a=b=5}
 if(id===21){a=b=12;gap=11}
 if(id===6){gap=mix(16,26,ease(s,2,5));if(s>2){L=true;A=false;if(s<5)a=b=1}}
 if(id===7||id===8){let k=id===8?1:ease(s,0,5.8);gap=mix(26,dist,k);L=true;A=false;a=b=k<1?1:0}
 if(id===10||id===11){
  let k=id===11?1:ease(s,.1,5);gap=mix(dist,15,k);a=b=k<1?1:9
 }
 if(id===15||id===16){a=b=id===15?11:10;gap=11;dy=id===16?H*.048*(1-ease(s,0,10)):0}
 if(id===17||id===18){
  const k=id===18?1:ease(s,0,7.1);
  dy=(1-k)*H*.083;gap=mix(11,16,ease(s,6.9,7.9));
  if(s<7.1&&id===17){a=b=10;A=true}
  else{
   let q=id===18?1:ease(s,8.5,10.8);
   a=4;af=R(q*7);b=4;bf=R(7*ease(s,10.1,12.9));
   if(id===18)bf=7
  }
 }
 if(id===19){a=b=4;af=bf=7;gap=15}
 if(id===20){gap=mix(16,8,ease(s,.2,1.8));a=b=s<1.8?1:6}
 if(id===22){gap=22;a=b=9}
 if(t-max(touch.niki??-10,touch.raya??-10)<1.4&&[0,4,11,15,16].includes(id))b=7;
 let x=X+dx,y=Y+dy;
 const u=x-gap,v=x+gap;
 if(id===1||id===2||id===9){
  let k=ease(s,id===9?1:.1,id===9?4:2.4);
  if(id===2)k=1;
  for(let i=0;i<=k*64;i++){
   const f=i/64,xx=mix(u+11,v-11,f),yy=y-25-sin(f*PI)*H*(id>=12?.23:.155);
   if(i%4!==3||id<12)rect(xx,yy,2,1,'#ffe5a2');
   if(i%8===0&&level>0)glow(xx,yy,6,'#ffb382',.43);
   if(i===F(k*64))star(xx,yy,2)
  }
  if(k>.56)heart(X,y-27-H*(id>=12?.23:.155)+sin(t*3)*2);
 }
 for(let i of [0,1]){
  const xx=i?v:u,row=i?b:a,fi=i?bf:af,frame=fi??([1,3,8,10].includes(row)?walk:i?stand2:stand);
  shadow(xx,y,10);
  if(rain>.28&&level>0){
   g.save();g.translate(R(xx),R(y));g.scale(1,-.3);g.globalAlpha=.31*rain;sprite(i,row,frame,0,3,i?A:L);g.restore()
  }
  sprite(i,row,frame,xx,y,i?A:L);
  if(row===2){
   glow(xx+(i?-1:1)*9,y-22,13,'#fff1ce',.26);
   if((id===1||id===2||id===9)&&s>i*.6+.3)bubble(xx,y-62+sin(t*2+i)*2,(F(t*.83)+i)%4===0?'heart':'dots')
  }
 }
 if(id===3||id===4||id===5){
  let index=(F(t*.69)+id)%3;
  bubble(u-15,y-61+2*sin(t*1.52),index===1?'dots':id===3?'game':'heart');
  bubble(v+15,y-59-2*sin(t*1.52),id===4?'fruit':index===0?'heart':'dots')
 }
 if(id===14){fruit(X,y-13);hotspot('fruit',X,y-13,12)}
 if(id===17&&s>8.5||id===18||id===19)rose(X+(id===17?mix(-8,3,ease(s,8.5,12.9)):3),y-18,id===17?ease(s,8.5,10.7):1);
 if(id===20&&s>1.8){line(u+3,y-17,v-1,y-15,'#464863',3);line(v-1,y-17,u+2,y-14,'#ffacc8',3);heart(X,y-57+2*sin(t*1.9))}
}
function textLabel(txt,x,y){
 g.font='bold 9px sans-serif';let w=g.measureText(txt).width,gap=w/2+4;
 x=clamp(x,gap+4,W-gap-4);
 rect(x-gap,y-10,w+8,14,'#342048');g.fillStyle='#fff3de';g.textAlign='center';g.fillText(txt,R(x),R(y))
}
function magic(rain,pan){
 let count=R(lights.length*[.28,.57,1][level]);
 if(rain>.03){
  let len=min(stars.length,R((level===2?320:level===1?170:95)*rain));
  for(let i=0;i<len;i++){
   let p=stars[i],d=p.r*4+5;
   let x=(W+p.x-(t*(38+p.r*21))%W)%W,y=(p.y+t*(130+p.r*96))%H;
   g.globalAlpha=rain*(.28+.38*p.timing);
   line(x,y,x-2,y+d,'#a8c5f7')
  }
  if(!reduce.matches&&level>0){
   let phase=(t+2)%9;
   if(phase<1.7){
    let flash=sin(phase*PI/1.7)**2*rain;
    g.globalAlpha=.46*flash;
    let x=.68*W,y=H*.17;
    for(let i=0;i<10;i++){let u=x+(i%3===0?10:-9),v=y+H*.025;line(x,y,u,v,'#c6d2ff',1);x=u;y=v}
    g.globalAlpha=.135*flash;rect(0,0,W,H,'#f1edff')
   }
  }
  g.globalAlpha=1
 }
 if(rain<.85){
  const k=1-rain,pink=id!==1&&id!==12;
  for(let i=0;i<count;i++){
   let p=lights[i],x=p.x*W+sin(t*.45+p.p)*11,y=H*(.62+p.y*.38)+cos(t*.77+p.p)*7;
   g.globalAlpha=max(0,.6+.4*cos(t*1.6+p.p))*k;
   if(level>0&&i%3===0)glow(x,y,5,'#ffd651',.61);
   if(p.r>.84&&i%6===0)star(x,y,1);else px(x,y,'#ffed93');
   if(pink&&i%2===0){
    let a=t*1.74+p.p*4;
    let u=(W+p.x*W+sin(a*.74)*9+t*(5+6*p.r))%W,v=(p.y*H+t*(10+p.r*14))%H;
    g.globalAlpha=.72*k;rect(u,v,p.r<.5?1:2,1,'#ffc4d5');px(u+R(sin(a)),v+1,'#f079a3')
   }
  }
  g.globalAlpha=1
 }
 if((id>=9&&id<=11||id===15||id===16)&&rain<.35){
  for(let j=0;j<6;j++){
   let dx=sin(t*.8+2*j)*52,x=X+dx+sin(j*2)*26,y=Y-56+sin(t*1.64+j)*14+cos(t*2+j)*8;
   let w=1+R(abs(sin(t*10+j))*2);rect(x-w,y-2,2*w+1,3,j%2?'#fff092':'#ff84b9');rect(x,y-1,1,4,'#573448');px(x-1,y-3,'#fff5e2')
  }
 }
 if(id===20){
  for(let j=0;j<4;j++){
   let p=((s+4-j*.95)%4)/4;
   if(p<0||p>.78)continue;
   let x=X+sin(j*2+F(s/4))*W*.34,y=H*(.17+.066*j);
   let r=min(W,H)*.16*(1-(1-p)**3);
   for(let i=0;i<(level===0?14:28);i++){
    let a=i*2.399,xx=x+r*cos(a)*(i%3?.87:.54),yy=y+sin(a)*r+p*p*27;
    g.globalAlpha=clamp(1-p*1.28);
    let c=i%2?'#ffd987':'#ff92c2';rect(xx,yy,2,2,c);
    if(level>1)glow(xx,yy,6,c,.53)
   }
   g.globalAlpha=1
  }
 }
 if(shine>0){g.globalAlpha=shine*.13;rect(0,0,W,H,'#fff3ca');g.globalAlpha=1}
 let x=X-min(X*.69,91),y=Y+15;
 let dt=t-(touch.flower??-10);
 if(dt<2.7){
  let len=R(ease(dt,0,.48)*23);line(x,y,x,y-len,'#64c88a',2);
  for(let i=0;i<5;i++)bloom(x+cos(i*1.26)*len*.21,y-len+sin(i*1.26)*len*.21,i%3)
 }else if(![1,2,12,13].includes(id))bloom(x,y,0);
 hotspot('flower',x,y,14);
 if(id!==1&&id!==2&&id!==12&&id!==13)stamp(front,-30+pan,0)
}
function render(scene,sec,age,quality){
 id=scene;
 if(!layout())return;
 at=age;t=reduce.matches?0:age;s=reduce.matches?16:sec;level=quality;prepare();hot.length=0;
 const rain=weather();let pan=reduce.matches?0:2*sin(t*.19),zoom=1;
 if(id===15)pan=reduce.matches?0:18-36*ease(s,0,10);
 if(id===16)pan=reduce.matches?0:-18+18*ease(s,0,6);
 if(id===0)zoom=1+.085*(1-ease(s,0,4.4));
 if(id===7)zoom=1+.13*(1-ease(s,0,6));
 if(id===17||id===18)zoom=1+.18*(id===18?1:ease(s,6.9,14.3));
 if(id===3||id===5||id===11||id===14)zoom=1+.137*ease(s,0,9);
 if(id===4)zoom=1+.11*(1-ease(s,0,8));
 if(id===8)zoom=1+.054*ease(s,0,7);
 if(id===13)zoom=1+.11*ease(s,0,7);
 if(id===15)zoom=1+.055*ease(s,0,7);
 if(id===16)zoom=1.055+.08*ease(s,0,10);
 if(id===20)zoom=1+.09*(1-ease(s,0,4));
 let ox=R(X*(1-zoom)),oy=R((id===0?H*.12:Y-27)*(1-zoom));
 g.save();g.translate(ox,oy);g.scale(zoom,zoom);transform={zoom,ox,oy};
 atmosphere(rain,pan);scenery(rain,pan);people(rain);pets(rain);magic(rain,pan);
 g.restore();
 if(cut){
  let len=[1,3,6,9,12,14,15,17,18].includes(id)?1.35:.7;
  if(s>=len||reduce.matches)cut=null;
  else{
   g.globalAlpha=1-ease(s,0,len);stamp(cut,0,0,W,H);g.globalAlpha=1;
   if(id===17||id===1||id===14){g.globalAlpha=.18*sin(s/len*PI);rect(0,0,W,H,'#ffd8ba');g.globalAlpha=1}
  }
 }
 shine=clamp(1-(t-(touch.star??-10))*.53)
}
function interact(cx,cy){
 let {zoom,ox,oy}=transform;
 const x=(cx*W-ox)/zoom,y=(cy*H-oy)/zoom;
 let hit,d=3;
 for(let p of hot){
  let distance=Math.hypot(p.x-x,p.y-y)/max(16,p.r);
  if(distance<1.1&&distance<d){d=distance;hit=p}
 }
 let name=hit?hit.type:y<horizon?'star':'none';touch[name]=t;return name
}
function cover(){
 const c=layer(400,210,()=>{
   let oldId=id;id=0;
   g.drawImage(sky('night'),0,0,W,horizon,0,0,400,148);
   seed(143);
   for(let i=0;i<280;i++){let x=n(0,400),y=n(0,152);if(i%11===0)star(x,y,1);else px(x,y,'#fff0d8')}
   g.drawImage(peaks,0,0,peaks.width,horizon+2,0,6,400,139);
   g.drawImage(far,0,0,far.width,horizon+2,0,4,400,145);
   g.drawImage(field,20,bank,W,H-bank,0,145,400,65);
   for(let d of [-1,1]){sakura(200+d*152,159,112,-d,true);sakura(200+d*186,160,86,-d,false)}
   glow(200,100,64,'#ffa29d',.25)
   for(let j=0;j<360;j++){
    let x=n(0,400),y=n(156,213);if(abs(x-200)<50)continue;
    rect(x,y-8,1,9,'#66a06c');bloom(x,y-9,n(0,3))
   }
   shadow(184,185,21);shadow(216,185,21);
   sprite(0,11,0,183,186,false,1.48);sprite(1,11,0,217,186,true,1.48);
   sprite(2,0,0,132,195,false,1.35);sprite(3,0,2,268,195,true,1.35);
   let a,b;
   for(let j=0;j<=22;j++){
    let f=j/22*PI*2,u=200+32*sin(f)**3,v=58-32*(.81*cos(f)-.33*cos(2*f)-.12*cos(3*f)-.06*cos(4*f));
    if(j>0){g.globalAlpha=.67;line(a,b,u,v,'#ffc3b4');g.globalAlpha=1}
    star(u,v,j%3?0:1,j%2?'#ffddbc':'#ffacc4');a=u;b=v
   }
   for(let i=0;i<60;i++){let x=n(0,400),y=n(42,210);glow(x,y,5,'#ffcf86',.53);px(x,y,'#fff1b0')}
   id=oldId
 });
 return layer(1200,630,()=>stamp(c,0,0,1200,630)).toDataURL('image/jpeg',.81)
}
return {ready,render,interact,cover,weather,transition,reset(){touch={};shine=0}}
})();
