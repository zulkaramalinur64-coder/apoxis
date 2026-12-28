// node thumb.js -> build/thumb.jpg (превью YouTube 16:9)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 const s=await p.evaluate(async()=>{await init({fps:30,total:1,lines:[],shots:{end:[0,9]}});GT=1;PASS='ink';const X=1920,Y=1080;
  const cv=mk(X,Y,()=>{ctx.drawImage(BG.marketR,0,520,1700,956,0,0,X,Y);
   let g=ctx.createLinearGradient(0,0,X,0);g.addColorStop(0,'rgba(60,20,200,.62)');g.addColorStop(.5,'rgba(190,10,30,.35)');g.addColorStop(1,'rgba(0,120,140,.6)');ctx.fillStyle=g;ctx.fillRect(0,0,X,Y);
   rays(960,430,'rgba(255,120,60,.26)',.4,1,20);add(()=>{glow(960,420,620,'rgba(255,60,30,.6)');glow(430,520,560,'rgba(255,170,50,.45)');glow(1490,520,560,'rgba(60,240,220,.4)')});
   puppet(Coll,{x:960,y:1740,s:2.06,noshadow:1,still:1,rim:'#ff4b3e',aL:[1.1,.4],aR:[1.1,.4],e:{}});
   puppet(Veya,{x:1490,y:1720,s:1.98,noshadow:1,still:1,flip:1,rot:.05,wind:.35,rim:'#6ff5e4',aL:[.3,-.3],aR:[.3,.2],e:{open:1.2,pup:.8,brow:-.9,mouth:'o',look:[.5,.05],tear:.35}});
   const s=2.1,nx=430,ny=1790;ctx.save();ctx.translate(nx,ny-s*622);ctx.rotate(-.05);ctx.translate(-nx,-(ny-s*622));
   puppet(Nil,{x:nx,y:ny,s,noshadow:1,still:1,wind:.25,rim:'#ffb347',aL:[.15,-.1],aR:[.15,.1],e:{open:.95,pup:.85,brow:.95,mouth:'smile',look:[.05,-.05]}});
   const ex=nx+33.5*s,ey=ny-s*622+2,ig=ctx.createRadialGradient(ex,ey+9,2,ex,ey,15*s);ig.addColorStop(0,'#fff7b0');ig.addColorStop(.5,'#ffc21a');ig.addColorStop(1,'#d9560a');dot(ex,ey,13.2*s,ig,4);text('0',ex,ey+2,17*s,{c:'#3a0d10',st:0});dot(ex-10,ey-12,6,'#fff');add(()=>{glow(ex,ey,170,'rgba(255,150,30,.45)');glow(ex,ey,60,'rgba(255,210,90,.35)')});glint(ex+24,ey-21,.95,.35);ctx.restore();
   for(let i=0;i<50;i++){const a=rnd(i)*X,c=rnd(i+60)*Y;add(()=>{glow(a,c,16+rnd(i+9)*16,'rgba(255,170,60,.7)')});dot(a,c,2+rnd(i+3)*4,'#ffe6a0')}
   g=ctx.createLinearGradient(0,620,0,Y);g.addColorStop(0,'rgba(15,0,30,0)');g.addColorStop(1,'rgba(15,0,30,.75)');ctx.fillStyle=g;ctx.fillRect(0,620,X,460)});
  const o=document.createElement('canvas');o.width=X;o.height=Y;const q=o.getContext('2d');q.filter='brightness(1.08) contrast(1.08) saturate(1.18)';q.drawImage(cv,0,0);q.filter='none';ctx=q;PASS='ink';
  tag(420,890,3.1,'0',{bg:'#fff4dc',c:'#e02a2a',rot:-.06});tag(1400,890,2.35,'9 999 999',{rot:.04});
  at(222,92,-.03,()=>{S(R(-176,-54,352,108),'#e02420',8,{w:180});text('СЕРИЯ 1',0,4,66,{c:'#fff',st:0})});
  return o.toDataURL('image/jpeg',.92).slice(23)});
 fs.writeFileSync('build/thumb.jpg',Buffer.from(s,'base64'));await b.close()})();
