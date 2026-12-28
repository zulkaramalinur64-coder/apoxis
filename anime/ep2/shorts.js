// node shorts.js -> build/shorts.png (вертикальное превью серии 2: охота на Нила)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 const s=await p.evaluate(async()=>{await init({fps:30,total:1,lines:[],shots:{end2:[0,9]}});GT=1;PASS='ink';
  const cv=mk(W,H,()=>{
   let g=ctx.createRadialGradient(540,900,60,540,900,1150);g.addColorStop(0,'#ff8a2a');g.addColorStop(.4,'#d81f2c');g.addColorStop(1,'#26041f');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);rays(540,900,'rgba(255,190,70,.26)',.3,1,20);
   // охотники: тёмные, глаза горят
   const eye=['#ffd0b0','#ff1a1a'];
   for(const[C,x,y,sc,f]of[[Coll,540,1545,1.9,0],[Seller,150,1690,1.75,0],[Strong,930,1690,1.75,1]]){
    puppet(C,{x,y,s:sc,flip:f,noshadow:1,still:1,rim:'#ff5a3c',aL:[.5,-.8],aR:[.5,.8],hL:'open',hR:'open',e:{open:1.25,pup:.45,brow:1,look:[.3,.3],iris:eye,mouth:'grin'}})}
   ctx.fillStyle='rgba(50,0,30,.42)';ctx.fillRect(0,0,W,H);
   for(const[x,y]of[[540-66,1545-1.9*622],[540+66,1545-1.9*622]])add(()=>glow(x,y,120,'rgba(255,40,20,.8)'));
   add(()=>glow(540,1000,520,'rgba(255,170,50,.5)'));
   const n=2.45;puppet(Nil,{x:540,y:985+n*622,s:n,noshadow:1,still:1,wind:.3,rim:'#ffd766',aL:[.2,-.2],aR:[.2,.2],e:{open:1.35,pup:.5,brow:-1,mouth:'wavy',look:[0,.1],tear:.3,sweat:1}});
   for(let i=0;i<46;i++){const a=rnd(i)*W,c=rnd(i+60)*H;add(()=>glow(a,c,16+rnd(i+9)*18,'rgba(255,150,50,.7)'));dot(a,c,2+rnd(i+3)*4,'#ffe6a0')}
   for(let i=0;i<16;i++){const x=(i%2?70:W-70)+(rnd(i)-.5)*230,y=1330+i*38,r=30+rnd(i+5)*26;at(x,y,rnd(i+2)*2-1,()=>{dot(4,6,r,'#a8650c',7);dot(0,0,r,'#ffd84a',7);ctx.strokeStyle='#d99a20';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,r*.72,0,7);ctx.stroke()},.65+.35*rnd(i+8),1)}
   grosh({x:800,y:1890,s:1.55,rot:-.06,st:0,noshadow:1,e:{open:1.3,pup:.6,look:[-.5,-.6],brow:-.7,mouth:'grin',iris:GOLD}});
  });
  const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.filter='brightness(1.06) contrast(1.08) saturate(1.2)';q.drawImage(cv,0,0);q.filter='none';ctx=q;PASS='ink';
  at(540,1212,-.045,()=>{S(R(-300,-62,600,124),'#ffd21f',12,{w:400});text('РОЗЫСК',0,6,112,{c:'#1c0a24',st:0})});
  at(540,1370,-.045,()=>{const w=1030,h=200;ctx.save();ctx.shadowColor='rgba(20,0,30,.6)';ctx.shadowBlur=34;ctx.shadowOffsetY=16;three(()=>S(`M${-w/2+66} ${-h/2}H${w/2}V${h/2}H${-w/2+66}L${-w/2} 0Z`,'#fff4dc',14,{w:w/2}),'#fff');ctx.restore();dot(-w/2+72,0,22,'#c98a2a',7);dot(-w/2+72,0,10,INK);text('99 999 999 999',46,8,106,{c:'#e02020',st:0})});
  return o.toDataURL('image/png').slice(22)});
 fs.writeFileSync('build/shorts.png',Buffer.from(s,'base64'));await b.close()})();
