// node cover.js -> build/cover_1.png, build/cover_2.png (обложки серии)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 for(const k of[1,2]){const s=await p.evaluate(async k=>{
  if(!TL)await init({fps:30,total:1,lines:[],shots:{cover1:[0,9]}});
  const big=(s,x,y,z,c,rot=0)=>{at(x,y,rot,()=>{text(s,8,14,z,{c:'#12061f',sc:'#12061f',st:z*.34,dy:0});text(s,0,0,z,{c,st:z*.2,dy:4})})};
  LOOK.cover1=['#ffd766','#2a1a80','#ff7a2c',.45];LOOK.cover2=['#ffd766','#1a1a80','#ff8a2c',.5];
  SC.cover1=t=>{cam(1.12,540,960,()=>{ctx.drawImage(BG.marketR,-330,0)});rays(540,1000,'rgba(255,120,50,.20)',.4,1,18);add(()=>glow(540,900,760,'rgba(255,60,30,.45)'));embers(3.3,'#ff8a3c',46);
   puppet(Coll,{x:540,y:2330,s:2.25,noshadow:1,rim:'#ff4b3e',aL:[1.15,.5],aR:[1.15,.5],hL:'open',hR:'open',e:{}});
   ctx.fillStyle=grad(1000,1920,'rgba(30,0,40,0)','rgba(30,0,40,.55)');ctx.fillRect(0,1000,W,920);
   puppet(Veya,{x:805,y:2480,s:1.86,noshadow:1,flip:1,wind:.35,rim:'#6ff5e4',lean:-.05,aL:[.5,-1.9],aR:[.6,-1.7],hL:'open',hR:'open',e:{open:1.2,pup:.8,brow:-.9,mouth:'o',look:[.5,.05],tear:.35}});
   puppet(Nil,{x:285,y:2520,s:2.0,noshadow:1,wind:.2,rim:'#ffd766',lean:.03,aL:[.25,-.3],aR:[.55,2.2],hR:'fist',e:{open:.95,brow:.75,mouth:'flat',look:[.25,0]}});
   };
  const T1=()=>{tag(222,985,1.7,'0',{bg:'#fff4dc',c:'#d9302f',rot:-.1});tag(822,1000,1.16,'9 999 999',{rot:.07});big('ЦЕНА: 0',540,395,214,'#ffd23e',-.04);big('СЕРИЯ 1',540,1600,100,'#fff')};
  SC.cover2=t=>{ctx.drawImage(BG.marketD,-420,0);rays(540,1050,'rgba(255,200,80,.30)',.7,1,20);add(()=>glow(540,1050,820,'rgba(255,170,60,.55)'));sigil(540,1060,520,.8,.5,'#ffe9a0');embers(2.1,'#ffb03c',50);
   puppet(Nil,{x:540,y:2620,s:2.6,noshadow:1,wind:.3,rim:'#ffd766',aL:[.2,-.2],aR:[.62,2.35],hL:'relax',hR:'open',e:{open:1.02,brow:.85,mouth:'flat',look:[0,0]}});
   };
  const T2=()=>{big('ЕГО ЦЕНА',540,330,150,'#fff',-.03);at(540,560,-.05,()=>{three(()=>S('M-200 -120H250V120H-200L-300 0Z','#ffd766',11,{w:260}),'#fff');seam('M-186 -102H232V102H-186','rgba(120,60,0,.5)',5);dot(-225,0,24,'#c98a2a',5);dot(-225,0,14,INK);text('0',30,8,230,{c:'#d9302f',st:26,sc:'#fff4dc'})});
   big('СЕРИЯ 1',540,1610,96,'#fff')};
  TL.shots={['cover'+k]:[0,9]};frame(99);const cv=document.getElementById('c'),q=document.createElement('canvas');q.width=W;q.height=H;q.getContext('2d').drawImage(cv,0,0);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='brightness(1.14) contrast(1.06) saturate(1.12)';ctx.drawImage(q,0,0);ctx.filter='none';PASS='ink';(k===1?T1:T2)();return document.getElementById('c').toDataURL('image/png').slice(22)},k);fs.writeFileSync(`build/cover_${k}.png`,Buffer.from(s,'base64'))}
 await b.close()})();
