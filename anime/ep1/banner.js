// node banner.js -> build/banner_1.jpg, build/banner_2.jpg (YouTube 2560x1440, видно везде: 1546x423 по центру)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 for(const k of[1,2]){const s=await p.evaluate(async k=>{
  if(!TL)await init({fps:30,total:1,lines:[],shots:{end:[0,9]}});GT=1;PASS='ink';DRIM='#fff';
  const bill=(x,y,r,s=1)=>at(x,y,r,()=>{S('M-120 -56H120V56H-120Z','#5fbf63',6,{w:120});ink('M-106 -42H106V42H-106Z','#e4f7d8',4);dot(0,0,34,'#e4f7d8',4);text('$',0,2,54,{c:'#2c7a3a',st:0});for(const q of[-1,1])for(const z of[-1,1])dot(q*84,z*24,7,'#e4f7d8')},s);
  const pack=(x,y,r,s=1)=>at(x,y,r,()=>{for(let i=5;i>=0;i--)S(`M-120 ${-50+i*11}H120V${56+i*11}H-120Z`,i%2?'#4da552':'#79cf7a',4,{w:120});bill(0,0,0);S('M-30 -56H30V56H-30Z','#ffd23e',5,{w:30});text('$',0,2,56,{c:'#8a5a10',st:0});S('M-30 56H30V111H-30Z','#e0a52a',5,{w:30})},s);
  const coin=(x,y,R,r,t='0')=>at(x,y,r,()=>{dot(4,7,100,'#b87a14',9);dot(0,0,100,'#ffd23e',9);ctx.strokeStyle='#d99a20';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,78,0,7);ctx.stroke();text(t,0,6,112,{c:'#7a4a0a',st:0});ink('M-62 -40Q-44 -66 -16 -72','rgba(255,255,255,.85)',10)},R/100);
  const L=507,T=508,cv=mk(2560,1440,()=>{const cx=1280,cy=720;
   if(k===1){ctx.fillStyle='#fff';ctx.fillRect(0,0,2560,1440)}
   else{ctx.fillStyle='#ffc93c';ctx.fillRect(0,0,2560,1440);ctx.save();ctx.translate(cx,cy);for(let i=0;i<22;i++){ctx.rotate(PI/11);ctx.fillStyle='rgba(255,236,150,.75)';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-130,-1700);ctx.lineTo(130,-1700);ctx.fill()}ctx.restore()}
   // за пределами телефона: монеты и купюры для компьютера и ТВ
   for(let r=0;r<7;r++)for(let c=0;c<11;c++){const i=r*11+c,x=c*256+(r%2?0:128)-20+(rnd(i+3)-.5)*70,y=r*240+(rnd(i+60)-.5)*60;if(x>L-150&&x<L+1546+150&&y>T-95&&y<T+423+95)continue;(r+c)%2?coin(x,y,50+rnd(i)*26,(rnd(i+7)-.5)*1.1):bill(x,y,(rnd(i+5)-.5)*1.3,.72+rnd(i)*.16)}
   coin(L+66,T+70,58,-.3);coin(L+1546-52,T+54,46,.35);coin(L+128,T+423-46,38,.5);coin(L+1546-30,T+423-22,56,-.2);
   // кнопка
   const bx=k===1?1025:1010,by=cy+4,w=392,h=84;ctx.save();ctx.shadowColor='rgba(120,0,0,.45)';ctx.shadowBlur=22;ctx.shadowOffsetY=12;ctx.fillStyle='#e02420';ctx.beginPath();ctx.roundRect(bx-w,by-h,w*2,h*2,40);ctx.fill();ctx.restore();
   {const g=ctx.createLinearGradient(0,by-h,0,by+h);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(90,0,0,.28)');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(bx-w,by-h,w*2,h*2,40);ctx.fill();if(k===2){ctx.strokeStyle=INK;ctx.lineWidth=9;ctx.stroke()}}
   text('SUBSCRIBE',bx,by+6,118,{c:'#fff',st:0});
   ctx.fillStyle=k===1?'#111':INK;ctx.fillRect(1490,cy-28,82,22);ctx.fillRect(1490,cy+16,82,22);
   if(k===1){bill(1712,668,-.62,.92);bill(1868,668,.62,.92);bill(1790,625,0,.95);pack(1790,768,0,1.12);coin(1682,850,46,-.2,'$');coin(1904,842,54,.2,'$')}
   else{bill(1690,742,-.5,.75);bill(1895,742,.5,.75);pack(1790,816,0,.95);grosh({x:1790,y:784,s:.86,e:{open:1.1,mouth:'smile',brow:-.5,look:[-.5,.1],talk:.35}});coin(1680,880,34,-.2,'$');coin(1905,872,40,.2,'$')}
  });return cv.toDataURL('image/jpeg',.93).slice(23)},k);fs.writeFileSync(`build/banner_${k}.jpg`,Buffer.from(s,'base64'))}
 await b.close()})();
