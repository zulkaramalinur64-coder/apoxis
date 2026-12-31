// node shorts.js -> build/shorts.png (вертикальное превью серии 4: мама продала грусть)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 const s=await p.evaluate(async()=>{await init({fps:30,total:1,lines:[],shots:{end4:[0,9]}});GT=1;
  const cv=mk(W,H,()=>{ctx.drawImage(BG.shop,-OX,-OX);const g=ctx.createRadialGradient(540,1000,200,540,1000,1250);g.addColorStop(0,'rgba(90,150,255,.18)');g.addColorStop(.6,'rgba(20,20,90,.42)');g.addColorStop(1,'rgba(8,0,40,.88)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);rays(540,1300,'rgba(150,200,255,.15)',.3,1,20);
   add(()=>glow(540,1500,900,'rgba(80,160,255,.6)'));const n=2.15;ONE=1;puppet(Nil,{x:540,y:840+n*622,s:n,noshadow:1,still:1,rim:'#8ac8ff',aL:[.55,-1.6],aR:[.55,-1.6],hL:'grip',hR:'grip',e:{open:1.35,pup:1.05,brow:-1,mouth:'wavy',look:[0,.35],tear:1}});
   jarF(540,1850,3.3,'sad',1,{cap:'#3a5ac0',label:'НИЛ',lc:'#c01f1f'});glint(720,1370,1.7,.4);
   for(let i=0;i<40;i++){const a=rnd(i)*W,c=rnd(i+60)*H;add(()=>glow(a,c,14+rnd(i+9)*16,'rgba(130,190,255,.6)'));dot(a,c,2+rnd(i+3)*3,'#e0f0ff')}});
  const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.imageSmoothingQuality='high';q.filter='brightness(1.08) contrast(1.08) saturate(1.2)';q.drawImage(cv,0,0,W,H);q.filter='none';ctx=q;PASS='ink';
  at(540,215,-.03,()=>{S(R(-480,-105,960,210),'#ffd21f',14,{w:460});text('МАМА ПРОДАЛА',0,8,100,{c:'#1c0a24',st:0})});
  at(540,412,.02,()=>{S(R(-400,-90,800,180),'#e02020',13,{w:400});text('МОЮ ГРУСТЬ',0,6,108,{c:'#fff',st:0})});
  return o.toDataURL('image/png').slice(22)});
 fs.writeFileSync('build/shorts.png',Buffer.from(s,'base64'));await b.close()})();
