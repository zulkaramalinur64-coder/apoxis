// node ava_tt.js -> build/ava_tt.png (аватар TikTok, квадрат 1080, важное внутри круга)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 const s=await p.evaluate(async()=>{await init({fps:30,total:1,lines:[],shots:{ava:[0,9]}});LOOK.ava=['#ffb347','#2a20c0','#ff5a2c',.3];
  SC.ava=()=>{const g=ctx.createRadialGradient(540,960,60,540,960,640);g.addColorStop(0,'#7a35d8');g.addColorStop(.55,'#35158a');g.addColorStop(1,'#0d0630');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   rays(540,960,'rgba(160,90,255,.22)',.5,1,18);sigil(540,960,505,.9,.95,'#ffc84a');
   // пламя за спиной
   for(const[c,z,h0]of[['#8f1d7a',1,1],['#d62a4a',.8,.82],['#ff6a2a',.6,.58]])for(let i=0;i<17;i++){const X=60+i*60,h=(330+rnd(i+4)*330+Math.abs(i-8)*34)*h0,w=95*z;ctx.fillStyle=c;ctx.globalAlpha=.92;ctx.fill(new Path2D(`M${X-w} 1560Q${X-w*1.1} ${1500-h*.55} ${X+(rnd(i+2)-.5)*90} ${1500-h}Q${X+w*1.1} ${1500-h*.5} ${X+w} 1560Z`));ctx.globalAlpha=1}
   add(()=>glow(540,1300,520,'rgba(255,70,40,.22)'));embers(2.7,'#ffb03c',60);
   const E=[540,945],s=2.98;ctx.save();ctx.translate(540,960);ctx.rotate(-.075);ctx.translate(-540,-960);
   puppet(Nil,{x:540,y:E[1]+s*622+50,s,noshadow:1,still:1,wind:.3,rim:'#ffb347',aL:[.1,0],aR:[.1,0],e:{open:.92,pup:.85,brow:.95,mouth:'smile',look:[.05,-.05]}});
   // золотой глаз с нулём вместо зрачка
   const ex=540+33.5*s,ey=E[1]+50+2;const ig=ctx.createRadialGradient(ex,ey+14,3,ex,ey,15*s);ig.addColorStop(0,'#fff7b0');ig.addColorStop(.5,'#ffc21a');ig.addColorStop(1,'#d9560a');dot(ex,ey,13.2*s,ig,5);text('0',ex,ey+3,17*s,{c:'#3a0d10',st:0});dot(ex-15,ey-17,9,'#fff');
   add(()=>{glow(ex,ey,230,'rgba(255,150,30,.42)');glow(ex,ey,80,'rgba(255,210,90,.35)')});glint(ex+34,ey-30,1.15,.35);
   ctx.restore();};
  TL.shots={ava:[0,9]};frame(81);const o=document.createElement('canvas');o.width=o.height=1080;const x=o.getContext('2d');x.filter='brightness(1.12) contrast(1.08) saturate(1.15)';x.drawImage(document.getElementById('c'),0,-420);return o.toDataURL('image/png').slice(22)});
 fs.writeFileSync('build/ava_tt.png',Buffer.from(s,'base64'));await b.close()})();
