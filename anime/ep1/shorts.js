// node shorts.js -> build/shorts.png (вертикальное превью: её цена против его цены)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 const s=await p.evaluate(async()=>{await init({fps:30,total:1,lines:[],shots:{end:[0,9]}});GT=1;PASS='ink';
  const cv=mk(W,H,()=>{
   // верх: золото
   ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,900);ctx.lineTo(0,1020);ctx.clip();
   let g=ctx.createRadialGradient(540,420,40,540,420,800);g.addColorStop(0,'#fff3a0');g.addColorStop(.5,'#ffc21f');g.addColorStop(1,'#f0651a');ctx.fillStyle=g;ctx.fillRect(0,0,W,1100);rays(540,420,'rgba(255,255,220,.42)',.5,1,18);
   for(let i=0;i<22;i++){const x=(i%2?60:W-60)+(rnd(i)-.5)*250,y=40+i*44,r=34+rnd(i+5)*30;at(x,y,rnd(i+2)*2-1,()=>{dot(4,6,r,'#a8650c',7);dot(0,0,r,'#ffd84a',7);ctx.strokeStyle='#d99a20';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,r*.75,0,7);ctx.stroke()},.6+.4*rnd(i+8),1)}
   const vs=2.75,vy=405+vs*626;puppet(Veya,{x:540,y:vy,s:vs,noshadow:1,still:1,rot:0,wind:.12,rim:'#fff',aL:[.2,-.2],aR:[.2,.2],e:{open:1.28,pup:.62,brow:-1,mouth:'wavy',look:[0,.25],tear:.45}});ctx.restore();
   // низ: темнота и пламя
   ctx.save();ctx.beginPath();ctx.moveTo(0,1020);ctx.lineTo(W,900);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.clip();
   g=ctx.createRadialGradient(540,1400,60,540,1400,800);g.addColorStop(0,'#5a2ad0');g.addColorStop(.55,'#241070');g.addColorStop(1,'#07031c');ctx.fillStyle=g;ctx.fillRect(0,880,W,1100);rays(540,1400,'rgba(130,90,255,.2)',.4,1,18);
   for(const[c,z,h0]of[['#5a1590',1,1],['#b01e5a',.8,.78],['#ff5a2a',.6,.5]])for(let i=0;i<19;i++){const X=i*60,h=(300+rnd(i+4)*300+Math.abs(i-9)*42)*h0,w=95*z;ctx.fillStyle=c;ctx.fill(new Path2D(`M${X-w} 1960Q${X-w*1.1} ${1880-h*.55} ${X+(rnd(i+2)-.5)*90} ${1880-h}Q${X+w*1.1} ${1880-h*.5} ${X+w} 1960Z`))}
   ctx.restore();
   // разлом
   ctx.save();ctx.shadowColor='#ffb02a';ctx.shadowBlur=60;const z='M-20 1022L150 985L250 1010L420 955L540 985L690 928L820 955L960 895L1100 898';ink(z,INK,40);ink(z,'#ffb02a',22);ink(z,'#fffbe0',10);ctx.restore();
   const s=2.62,nx=540,ny=1345+s*622;ctx.save();ctx.translate(nx,1345);ctx.rotate(-.05);ctx.translate(-nx,-1345);puppet(Nil,{x:nx,y:ny,s,noshadow:1,still:1,wind:.2,rim:'#ffb347',aL:[.15,-.1],aR:[.15,.1],e:{open:1,pup:.85,brow:1,mouth:'flat',look:[.05,0]}});
   const ex=nx+33.5*s,ey=1347,ig=ctx.createRadialGradient(ex,ey+10,2,ex,ey,15*s);ig.addColorStop(0,'#fff7b0');ig.addColorStop(.5,'#ffc21a');ig.addColorStop(1,'#d9560a');dot(ex,ey,13.2*s,ig,5);text('0',ex,ey+3,17*s,{c:'#3a0d10',st:0});dot(ex-12,ey-15,8,'#fff');add(()=>{glow(ex,ey,240,'rgba(255,150,30,.5)');glow(ex,ey,80,'rgba(255,210,90,.4)')});glint(ex+30,ey-27,1.3,.35);ctx.restore();
   for(let i=0;i<40;i++){const a=rnd(i)*W,c=1050+rnd(i+60)*850;add(()=>glow(a,c,18+rnd(i+9)*18,'rgba(255,150,50,.75)'));dot(a,c,2+rnd(i+3)*4,'#ffe6a0')}});
  const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.filter='contrast(1.07) saturate(1.2)';q.drawImage(cv,0,0);q.filter='none';ctx=q;PASS='ink';
  const big=(x,y,w,h,t,z,c,r)=>at(x,y,r,()=>{ctx.save();ctx.shadowColor='rgba(20,0,30,.55)';ctx.shadowBlur=30;ctx.shadowOffsetY=16;three(()=>S(`M${-w/2+70} ${-h/2}H${w/2}V${h/2}H${-w/2+70}L${-w/2} 0Z`,'#fff4dc',14,{w:w/2}),'#fff');ctx.restore();seam(`M${-w/2+86} ${-h/2+24}H${w/2-24}V${h/2-24}H${-w/2+86}`,'rgba(120,60,0,.45)',6);dot(-w/2+78,0,24,'#c98a2a',7);dot(-w/2+78,0,11,INK);text(t,46,8,z,{c,st:0})});
  big(540,790,1010,214,'9 999 999',152,'#17803a',-.05);big(540,1680,500,300,'0',300,'#e02020',.05);
  return o.toDataURL('image/png').slice(22)});
 fs.writeFileSync('build/shorts.png',Buffer.from(s,'base64'));await b.close()})();
