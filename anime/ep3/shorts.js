// node shorts.js -> build/shorts.png (вертикальное превью серии 3: друг продал Нила)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 const s=await p.evaluate(async()=>{await init({fps:30,total:1,lines:[],shots:{end3:[0,9]}});GT=1;
  const cv=mk(W,H,()=>{ctx.drawImage(BG.store,0,0);const g=ctx.createRadialGradient(540,760,120,540,900,1200);g.addColorStop(0,'rgba(120,150,255,.30)');g.addColorStop(.5,'rgba(50,20,110,.55)');g.addColorStop(1,'rgba(16,0,40,.95)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);rays(540,760,'rgba(150,190,255,.16)',.3,1,20);
   const n=1.95;cage(540,1690,1.62,0);ctx.save();ctx.beginPath();ctx.rect(0,0,W,1660);ctx.clip();puppet(Nil,{x:540,y:800+n*622,s:n,noshadow:1,still:1,rim:'#8ac8ff',aL:[.42,-1.65],aR:[.42,-1.65],hL:'grip',hR:'grip',e:{open:1.35,pup:.62,brow:-1,mouth:'wavy',look:[.25,.5],tear:1}});ctx.restore();cage(540,1690,1.62,1);
   add(()=>glow(800,1500,520,'rgba(255,190,60,.55)'));
   grosh({x:770,y:1860,s:2.5,rot:-.04,noshadow:1,e:{open:1.3,pup:.7,look:[-.7,-.8],brow:-.6,mouth:'grin',iris:GOLD}});coinG(800,1180,1.9,.12);add(()=>glow(800,1180,240,'rgba(255,220,90,.45)'));glint(845,1130,1.6,.4);
   for(let i=0;i<40;i++){const a=rnd(i)*W,c=rnd(i+60)*H;add(()=>glow(a,c,14+rnd(i+9)*16,'rgba(255,190,90,.6)'));dot(a,c,2+rnd(i+3)*3,'#ffe6a0')}});
  const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.imageSmoothingQuality='high';q.filter='brightness(1.08) contrast(1.08) saturate(1.2)';q.drawImage(cv,0,0,W,H);q.filter='none';ctx=q;PASS='ink';
  at(540,250,-.04,()=>{S(R(-470,-105,940,210),'#ffd21f',14,{w:460});text('ДРУГ ПРОДАЛ',0,8,116,{c:'#1c0a24',st:0})});
  at(300,1400,-.07,()=>{three(()=>S('M-184 -130H250V130H-184L-250 0Z','#fff4dc',14,{w:250}),'#fff');dot(-184,0,18,'#c98a2a',7);dot(-184,0,8,INK);text('ЗА 1',34,-42,130,{c:'#e02020',st:0});text('МОНЕТУ',34,64,82,{c:'#1c0a24',st:0})});
  return o.toDataURL('image/png').slice(22)});
 fs.writeFileSync('build/shorts.png',Buffer.from(s,'base64'));await b.close()})();
