// Движок бумажных кукол: каждая фигура рисуется в 3 прохода (цветной контур, кремовая кромка, тушь)
let ctx, PASS='ink', RIM='#ffb347';
const INK='#1d1420', PAPER='#fff4dc', W=1080, H=1920;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const ease=x=>{x=cl(x);return x*x*(3-2*x)}, out=x=>1-Math.pow(1-cl(x),3);
const pop=x=>{x=cl(x);return x===0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const rnd=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
const P2=new Map(), path=d=>{let p=P2.get(d);if(!p)P2.set(d,p=new Path2D(d));return p};
const at=(x,y,r,f,sx=1,sy=sx)=>{ctx.save();ctx.translate(x,y);r&&ctx.rotate(r);ctx.scale(sx,sy);f();ctx.restore()};
function S(d,fill,lw=6,o={}){const p=typeof d==='string'?path(d):d;ctx.lineJoin='round';ctx.lineCap='round';
  if(PASS!=='ink'){ctx.strokeStyle=ctx.fillStyle=PASS==='rim'?RIM:PAPER;ctx.lineWidth=lw+15;ctx.stroke(p);ctx.fill(p);return}
  ctx.fillStyle=fill;ctx.fill(p);
  if(!o.flat){ctx.save();ctx.clip(p);const g=ctx.createLinearGradient(-(o.w||60),0,(o.w||60),30);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,0,40,.3)');ctx.fillStyle=g;ctx.fillRect(-500,-900,1000,1800);
    if(o.in)o.in();ctx.restore()}
  if(lw){ctx.strokeStyle=INK;ctx.lineWidth=lw;ctx.stroke(p)}}
const ink=(d,c=INK,w=4)=>{if(PASS!=='ink')return;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(path(d))};
const dot=(x,y,r,c,w=0)=>{if(PASS!=='ink')return;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill();if(w){ctx.strokeStyle=INK;ctx.lineWidth=w;ctx.stroke()}};
const brad=(x,y,r=9)=>{dot(x,y,r,'#e0a83a',3);dot(x-r*.3,y-r*.3,r*.3,'#fff3c0')};
const hatch=(n,seed,x0,x1,y0,y1,c)=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+rnd(seed+i)*.7)/n),a=rnd(seed+i+50);ink(`M${x.toFixed(1)} ${lerp(y0,y1,a*.35).toFixed(1)}l${((rnd(seed+i+9)-.5)*14).toFixed(1)} ${((y1-y0)*(.3+a*.4)).toFixed(1)}`,c,2.5)}};
function three(f,rim){RIM=rim||'#ffb347';PASS='rim';ctx.save();ctx.translate(9,3);f();ctx.restore();PASS='edge';f();PASS='ink';f()}
function text(s,x,y,size,o={}){ctx.save();ctx.translate(x,y);ctx.rotate(o.rot||0);const k=o.s??1;ctx.scale(k,k);ctx.font=`${o.w||900} ${size}px Rubik`;ctx.textAlign=o.al||'center';ctx.textBaseline='middle';ctx.lineJoin='round';
  if(o.st!==0){ctx.strokeStyle=o.sc||INK;ctx.lineWidth=o.st||size*.24;ctx.strokeText(s,0,o.dy||0)}ctx.fillStyle=o.c||'#fff';ctx.fillText(s,0,0);ctx.restore()}
// ценник на нитке
function tag(x,y,s,txt,o={}){const n=Math.max(120,txt.length*34+70);at(x,y,(o.rot||0),()=>{
  ink(`M0 -14C-6 40 8 60 0 96`,'#fff4dc',4);
  const d=`M${-n/2+26} -40H${n/2}V40H${-n/2+26}L${-n/2} 0Z`;const f=()=>S(d,o.bg||'#ffd766',6,{w:n/2});three(f,o.rim||'#fff');dot(-n/2+30,0,8,INK);text(txt,12,3,50,{c:o.c||INK,st:0})},s)}

// === ЛИЦО ===
function eye(x,y,s,e){const h=30*e.open;at(x,y,0,()=>{
  if(e.open<.12){ink('M-34 4Q0 18 34 4',INK,8);return}
  const p=new Path2D(`M-36 6Q-20 ${-h*1.25} 6 ${-h*1.2}Q30 ${-h} 38 4Q18 ${h} -8 ${h*.95}Q-28 ${h*.7} -36 6Z`);
  ctx.save();ctx.fillStyle='#fffdf6';ctx.fill(p);ctx.clip(p);const lx=e.look[0]*11,ly=e.look[1]*9;
  const g=ctx.createRadialGradient(lx,ly+8,3,lx,ly,26);g.addColorStop(0,e.iris[0]);g.addColorStop(1,e.iris[1]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(lx,ly,24*(e.pup||1),0,7);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.stroke();
  dot(lx,ly,10*(e.pup||1),INK);dot(lx-8,ly-9,7,'#fff');dot(lx+8,ly+9,4,'#ffffffcc');ctx.fillStyle='rgba(30,0,50,.18)';ctx.fillRect(-50,-60,100,60-h*.5);ctx.restore();
  ink(`M-38 7Q-20 ${-h*1.3} 6 ${-h*1.25}Q30 ${-h*1.05} 41 2`,INK,9);ink(`M36 -2l13 -9M30 -13l10 -11`,INK,5);ink(`M-22 ${h*.8}Q0 ${h*1.1} 22 ${h*.7}`,INK,3)},s,1)}
function face(e,skin){if(PASS!=='ink')return;
  eye(-50,-96,-.92,{...e,look:[-e.look[0],e.look[1]]});eye(50,-96,.92,e);
  const b=e.brow,l=e.lift||0;for(const k of[-1,1])ink(`M${k*20} ${-142-l+b*13}Q${k*50} ${-160-l} ${k*86} ${-142-l-b*9}`,e.hair||INK,12);
  ink('M4 -78L12 -54L0 -50',skin[1],5);
  dot(-72,-50,20,'rgba(255,90,80,.17)');dot(72,-50,20,'rgba(255,90,80,.17)');if(e.freck)for(const[a,c]of[[-78,-56],[-66,-50],[-56,-58],[78,-56],[66,-50],[56,-58]])dot(a,c,3,skin[1]);
  const t=e.talk||0;
  if(t>.12){const h=8+t*30,w=24+t*8;const p=new Path2D(`M${-w} -26Q0 ${-32} ${w} -26Q${w*.8} ${-26+h} 0 ${-24+h}Q${-w*.8} ${-26+h} ${-w} -26Z`);ctx.fillStyle='#6b1d2c';ctx.fill(p);ctx.save();ctx.clip(p);ctx.fillStyle='#fff';ctx.fillRect(-20,-34,40,13);dot(0,-14+h,14,'#ee7480');ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(p)}
  else if(e.mouth==='smile')ink('M-30 -30Q0 -6 32 -34',INK,6);
  else if(e.mouth==='frown')ink('M-26 -16Q0 -36 26 -16',INK,6);
  else if(e.mouth==='o'){dot(0,-20,13,'#6b1d2c',5)}
  else if(e.mouth==='grin'){const p=path('M-44 -36Q0 -26 44 -36Q34 6 0 6Q-34 6 -44 -36Z');ctx.fillStyle='#fff';ctx.fill(p);ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(p);ink('M-38 -18Q0 -8 38 -18',INK,3)}
  else if(e.mouth==='wavy')ink('M-30 -22q10 -12 20 0t20 0t20 0',INK,6);
  else ink('M-20 -22H22',INK,6);
  if(e.sweat){ink('M104 -150q-16 26 0 32q16 -6 0 -32',INK,3);dot(104,-128,9,'#8fdcff')}
  if(e.tear)for(const k of[-1,1])dot(k*54,-58+(e.tear%1)*40,8,'#8fdcff',2)}
const HEAD='M-104 -150Q-112 -60 -62 -14Q-26 14 0 14Q26 14 62 -14Q112 -60 104 -150Q90 -232 0 -232Q-90 -232 -104 -150Z';

// === КОНЕЧНОСТИ === a,b — углы, len — длина, рисуем вниз от сустава
function limb(x,y,a,b,o){at(x,y,a,()=>{at(0,o.l1-8,b,()=>{if(o.hand)o.hand();S(`M${-o.w2} -14L${o.w2} -14L${o.w3||o.w2*.85} ${o.l2}L${-(o.w3||o.w2*.85)} ${o.l2}Z`,o.c2||o.c,6,{w:o.w2});ink(`M${-o.w2*.5} 20l${o.w2*.4} 24M${o.w2*.2} 40l${o.w2*.3} 22`,'rgba(0,0,0,.28)',3);if(o.cuff)S(`M${-o.w2-3} ${o.l2-26}h${o.w2*2+6}v28h${-o.w2*2-6}Z`,o.cuff,5,{w:o.w2})});
  S(`M${-o.w1} -8Q${-o.w1} -24 0 -26Q${o.w1} -24 ${o.w1} -8L${o.w2+2} ${o.l1}Q0 ${o.l1+16} ${-o.w2-2} ${o.l1}Z`,o.c,6,{w:o.w1});ink(`M${-o.w1*.4} 30l${o.w1*.5} 26`,'rgba(0,0,0,.28)',3);brad(0,-2,8);brad(0,o.l1-4,7)})}
const hand=(skin,l,gold)=>()=>{S(`M-15 ${l-6}Q-24 ${l+26} -12 ${l+42}Q2 ${l+50} 15 ${l+40}Q24 ${l+20} 15 ${l-6}Z`,skin[0],5,{w:20});ink(`M-5 ${l+26}v18M5 ${l+26}v18M16 ${l+10}q14 6 8 22`,INK,3);if(gold)ink(`M-10 ${l}l10 12l-6 10l10 12`,'#ffd23e',4)};
const boot=(l,c)=>()=>S(`M-24 ${l-16}H24V${l+16}Q54 ${l+18} 54 ${l+38}H-26Z`,c,6,{w:30});

// общая кукла: p={x,y,s,flip,rot, aL:[a,b], aR:[a,b], lL, lR, head, bob, e:{}}
function puppet(C,p){const e={open:1,look:[0,0],brow:0,mouth:'flat',iris:C.iris,hair:C.brow,freck:C.freck,...p.e};
  if(!p.noshadow){ctx.save();ctx.translate(p.x,p.y+(p.sh||0));ctx.scale(p.s,p.s);const g=ctx.createRadialGradient(0,0,10,0,0,190);g.addColorStop(0,'rgba(20,5,40,.5)');g.addColorStop(1,'rgba(20,5,40,0)');ctx.scale(1,.18);ctx.fillStyle=g;ctx.fillRect(-200,-200,400,400);ctx.restore()}
  const body=()=>at(p.x,p.y,p.rot||0,()=>at(0,-262+(p.bob||0),0,()=>{
    if(C.back)C.back(p,e);
    const arm=(k,a,sd)=>limb(k*C.sh,-222,a[0]*-k,a[1]*-k,{...C.arm,hand:hand(C.skin,C.arm.l2,C.gold)});
    const leg=(k,a)=>limb(k*36,-4,a[0],a[1],{...C.leg,hand:boot(C.leg.l2,C.boot)});
    if(!p.noleg){leg(-1,p.lL||[0,0]);leg(1,p.lR||[0,0])}
    arm(-1,p.aL||[.12,-.1]);
    if(!p.armFront)arm(1,p.aR||[.12,-.1]);
    at(0,0,0,()=>C.torso(p,e));
    at(0,-246,p.head||0,()=>{if(C.hairBack)C.hairBack(p,e);S(HEAD,C.skin[0],6,{w:110});if(PASS==='ink'){ink('M-60 -8Q0 26 60 -8','rgba(0,0,0,.14)',8)}
      for(const k of[-1,1]){}face(e,C.skin);C.hair(p,e)});
    if(p.armFront)arm(1,p.aR||[.12,-.1]);
  }),(p.flip?-1:1)*p.s,p.s*(p.sy||1));
  three(body,p.rim)}

// === ПЕРСОНАЖИ ===
const nilHair='M-118 -96L-134 -150L-116 -160L-146 -214L-106 -214L-112 -276L-62 -254L-34 -312L0 -262L52 -306L62 -254L118 -266L106 -212L148 -206L120 -160L136 -126L112 -92L100 -150L80 -176L62 -140L36 -182L10 -138L-16 -184L-46 -138L-66 -178L-96 -146Z';
const Nil={skin:['#f0c39a','#c98a5f'],iris:['#8df5d2','#148a78'],brow:'#2c2233',freck:1,sh:84,boot:'#5a3b2e',
 arm:{l1:104,l2:98,w1:36,w2:33,w3:36,c:'#e2a02c',cuff:'#fbe3b0'},leg:{l1:118,l2:108,w1:27,w2:24,c:'#44506e'},
 torso(p){S('M-44 -250H44L60 -30H-60Z','#f7ead0',5);
  S('M-92 -244L-30 -254L-14 -20L-22 56L-122 46Z','#e2a02c',6,{w:110});S('M92 -244L30 -254L14 -20L22 56L122 46Z','#e2a02c',6,{w:110});
  S('M-30 -254L-66 -262L-84 -220L-26 -176Z','#b9771b',5);S('M30 -254L66 -262L84 -220L26 -176Z','#b9771b',5);
  S('M44 -70h52l6 60h-54Z','#4f8f7b',5);ink('M50 -62h38M52 -20h42','#fff4dc',3);ink('M-104 24L-24 34M104 24L24 34','#fbe3b0',4);S('M-94 -90h54v44h-56Z','#c98a1e',5);
  dot(-34,-120,9,'#fff4dc',4);dot(-32,-40,9,'#fff4dc',4);
  ink('M-28 -248Q0 -190 24 -246','#7a4a2a',5);at(0,-206,.12+(p.bob||0)*.01,()=>{S('M-20 8L0 -10L20 8V58L10 50L2 62L-8 50L-20 60Z','#fff0c4',5);dot(0,6,5,INK);text('0',0,32,34,{c:'#d33a3a',st:0})})},
 hair(p){S(nilHair,'#3b2f4a',6,{w:140});hatch(26,3,-104,104,-262,-170,'rgba(190,170,230,.35)');S('M10 -138L36 -182L62 -140L58 -200L30 -284L4 -262L18 -206Z','#f6f1ff',4);ink('M30 -262L38 -196M20 -230L26 -170','#b9b0cc',3);at(-108,-96,0,()=>{S('M4 -14Q-26 -22 -22 8Q-16 30 6 22Z','#f0c39a',5)});at(108,-96,0,()=>{S('M-4 -14Q26 -22 22 8Q16 30 -6 22Z','#f0c39a',5)})}};
const Veya={skin:['#ffd9b8','#d58f6c'],iris:['#ffe27a','#c46a12'],brow:'#9c3514',sh:70,boot:'#3c2a52',gold:1,
 arm:{l1:100,l2:98,w1:29,w2:24,w3:26,c:'#fff1dd',cuff:'#ffcf4a'},leg:{l1:114,l2:112,w1:24,w2:21,c:'#5a3c78'},
 back(p){const w=(p.wind||0)*70;S(`M-70 -246L70 -246Q${104-w*.3} -80 ${128-w} 170L${60-w} 150L${10-w} 178L${-50-w} 152L${-128-w} 172Q${-100-w*.3} -80 -70 -246Z`,'#2a8f94',6,{w:130});},
 torso(){S('M-62 -248H62L50 -110L96 40Q0 66 -96 40L-50 -110Z','#7a4fb0',6,{w:90});ink('M-40 -80L-60 34M0 -90V46M40 -80L60 34','rgba(0,0,0,.3)',4);S('M-54 -128H54L52 -100H-52Z','#ffcf4a',5);S('M-24 -250L0 -170L24 -250Z','#fff1dd',5);ink('M-86 26Q0 50 86 26','#ffcf4a',5);S('M-80 -252Q0 -214 80 -252L66 -206Q0 -176 -66 -206Z','#2a8f94',6,{w:80});dot(0,-196,14,'#ffd23e',5)},
 hairBack(p){if(p.hood)S('M-134 -120Q-150 -290 0 -300Q150 -290 134 -120L112 10H-112Z','#1e6f74',6,{w:140});else S('M-116 -130Q-124 -10 -84 10H84Q124 -10 116 -130Z','#c9481c',6,{w:110})},
 hair(p){const w=p.wind||0;S('M-114 -90Q-134 -266 0 -270Q134 -266 114 -90L98 -128Q92 -180 40 -204Q-20 -180 -78 -186Q-96 -150 -98 -118Z','#e8602a',6,{w:120});hatch(22,31,-96,96,-256,-200,'rgba(110,20,10,.4)');ink('M-60 -238Q0 -262 60 -238','rgba(255,220,160,.6)',7);
  at(92,-70,-.25-w*1.1,()=>{for(let i=0;i<5;i++)S(`M-24 ${i*38}Q0 ${i*38-22} 24 ${i*38}Q26 ${i*38+30} 0 ${i*38+46}Q-26 ${i*38+30} -24 ${i*38}Z`,i%2?'#d9521f':'#ee6f35',5,{w:24});S('M-18 188H18L10 210H-10Z','#ffcf4a',4);S('M-16 208Q0 270 18 208Z','#e8602a',5)});
  if(p.hood)S('M-132 -100Q-150 -296 0 -304Q150 -296 132 -100L104 -130Q104 -224 0 -230Q-104 -224 -104 -130Z','#2a8f94',6,{w:140})}};
const Ded={skin:['#eec3a4','#b97c5c'],iris:['#b9d8ef','#4d7fa8'],brow:'#dcdce4',sh:74,boot:'#4b3a30',
 arm:{l1:96,l2:94,w1:30,w2:26,c:'#7d8a5a',cuff:'#5e6942'},leg:{l1:104,l2:100,w1:26,w2:24,c:'#6b5546'},
 torso(){S('M-76 -246H76L88 30H-88Z','#7d8a5a',6,{w:90});S('M-30 -248L0 -150L30 -248Z','#f3e6cd',5);S('M-90 -40H90V-14H-90Z','#5a3b2e',5);S('M-16 -48h32v42h-32Z','#e0a83a',5);S('M-68 -140h44v46h-44Z','#a0663c',4)},
 hair(p,e){S('M-104 -84Q-130 26 -46 66Q0 104 46 66Q130 26 104 -84Q76 -44 40 -46Q0 -54 -40 -46Q-76 -44 -104 -84Z','#ecebf2',6,{w:110});hatch(16,71,-80,80,-20,50,'#a9a8ba');
  const t=e.talk||0;if(PASS==='ink'){if(t>.12||e.mouth==='grin'){const h=22+t*34;const q=new Path2D(`M-44 -26Q0 -20 44 -26Q36 ${h} 0 ${h}Q-36 ${h} -44 -26Z`);ctx.fillStyle='#6b1d2c';ctx.fill(q);ctx.save();ctx.clip(q);ctx.fillStyle='#fff';ctx.fillRect(-40,-30,80,18);dot(0,h,20,'#ee7480');ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(q)}else ink(e.mouth==='smile'?'M-26 -12Q0 10 26 -12':'M-24 2Q0 -16 24 2',INK,6)}
  S('M-60 -36Q-30 -62 0 -44Q30 -62 60 -36Q30 -24 0 -32Q-30 -24 -60 -36Z','#fff',5);S('M-116 -170Q-112 -262 0 -266Q112 -262 116 -170Q0 -204 -116 -170Z','#a0523a',6,{w:110});S('M-126 -160Q0 -206 126 -160L122 -184Q0 -230 -122 -184Z','#7c3b2a',5)}};
const Strong={skin:['#c98a62','#8a5436'],iris:['#ffcf8a','#7a3b12'],brow:'#2b1710',sh:118,boot:'#3a2a2a',
 arm:{l1:104,l2:100,w1:52,w2:44,w3:36,c:'#c98a62',cuff:'#8c2f39'},leg:{l1:104,l2:104,w1:36,w2:32,c:'#3e4a63'},
 torso(){S('M-124 -238Q0 -266 124 -238L86 20H-86Z','#c43d47',6,{w:120});ink('M0 -220V-90M-70 -170Q-30 -140 0 -160Q30 -140 70 -170','rgba(0,0,0,.3)',5);S('M-90 -16H90V18H-90Z','#3a2a2a',5);S('M-26 -24h52v50h-52Z','#ffd23e',6)},
 hair(){S('M-108 -150Q-108 -262 0 -258Q108 -262 108 -150Q60 -206 0 -200Q-60 -206 -108 -150Z','#2b1710',6);S('M-50 -44Q0 -62 50 -44Q74 -30 66 -52Q30 -76 0 -64Q-30 -76 -66 -52Q-74 -30 -50 -44Z','#2b1710',4)}};
const Seller={skin:['#e7b48c','#ad7450'],iris:['#cfe08a','#5f7420'],brow:'#4a2a1a',sh:80,boot:'#3a2a2a',
 arm:{l1:102,l2:96,w1:32,w2:28,c:'#f4ead6',cuff:'#4a6fb0'},leg:{l1:114,l2:108,w1:27,w2:25,c:'#5a4038'},
 torso(){S('M-80 -246H80L94 30H-94Z','#4a6fb0',6,{w:90});S('M-52 -160H52L62 40H-62Z','#f4ead6',5);ink('M-52 -160L-40 -246M52 -160L40 -246','#f4ead6',10)},
 hair(){S('M-112 -170Q-120 -300 0 -296Q120 -300 112 -170Q0 -206 -112 -170Z','#3f8f5c',6,{w:110});S('M-120 -160Q0 -206 150 -150L140 -184Q0 -226 -118 -186Z','#2c6b43',5);S('M-44 -40Q0 -62 44 -40Q0 -34 -44 -40Z','#4a2a1a',4)}};
const Coll={skin:['#e0a83a','#8d5d10'],iris:['#fff','#f33'],brow:INK,sh:96,boot:'#17121f',
 arm:{l1:118,l2:112,w1:36,w2:30,c:'#2b2438',cuff:'#e0a83a'},leg:{l1:118,l2:112,w1:28,w2:26,c:'#17121f'},
 back(){S('M-100 -240L100 -240L140 130L70 112L0 134L-70 112L-140 130Z','#1d1829',6,{w:120})},
 torso(){S('M-104 -248H104L96 70H-96Z','#2b2438',6,{w:110});S('M-34 -250L0 -150L34 -250Z','#c0303c',5);ink('M0 -150V66','#e0a83a',5);for(let i=0;i<4;i++)brad(20,-120+i*44,9);S('M-104 -248L-60 -270L-30 -230L-70 -190Z','#3d3350',5);S('M104 -248L60 -270L30 -230L70 -190Z','#3d3350',5)},
 hair(p,e){const c='M-128 -112A128 128 0 1 1 128 -112A128 128 0 1 1 -128 -112Z';S(c,'#efb93f',7,{w:130});ink('M-104 -112A104 104 0 1 1 104 -112A104 104 0 1 1 -104 -112Z','#9a6a14',6);
  if(PASS==='ink'){for(let i=0;i<28;i++){const a=i*Math.PI/14;ink(`M${Math.cos(a)*112} ${-112+Math.sin(a)*112}L${Math.cos(a)*122} ${-112+Math.sin(a)*122}`,'#9a6a14',5)}
   for(const k of[-1,1]){const q=path(`M${k*20} -112L${k*76} -144L${k*70} -104L${k*26} -96Z`);ctx.fillStyle=INK;ctx.fill(q);ctx.shadowColor='#f33';ctx.shadowBlur=20;dot(k*50,-114,9,'#ff4b3e');ctx.shadowBlur=0}
   const t=e.talk||0;for(let i=-3;i<=3;i++)ink(`M${i*13} ${-58-t*14}V${-44+t*14}`,INK,6)}
  S('M-90 -212H90L80 -322H-80Z','#17121f',6,{w:90});S('M-86 -230H86V-250H-84Z','#c0303c',4);S('M-140 -206Q0 -240 140 -206L136 -224Q0 -256 -136 -224Z','#17121f',5)}};
// Грош: живая копилка
function grosh(p){const e={open:1,look:[0,0],brow:0,mouth:'smile',iris:['#ffb0d0','#a02060'],hair:'#a8456a',...p.e};
 const f=()=>at(p.x,p.y,p.rot||0,()=>{
  for(const[k,a]of[[-70,p.st||0],[-28,-(p.st||0)],[34,p.st||0],[74,-(p.st||0)]])at(k,-50,a,()=>S('M-20 -10H20L17 46Q0 56 -17 46Z','#d9688e',6,{w:20}));
  ink('M118 -130q34 -20 26 14t30 -4','#d9688e',10);
  S('M-128 -120Q-134 -232 0 -238Q134 -232 128 -120Q120 -28 0 -28Q-120 -28 -128 -120Z','#f58bab',7,{w:130});
  if(PASS==='ink'){dot(80,-70,16,'#ffa9c3');dot(62,-196,10,'#ffc4d6');ink('M88 -226L70 -190L92 -168L66 -138L80 -116',INK,6);ink('M-66 -206Q-10 -228 50 -210','rgba(255,255,255,.5)',9)}
  S('M-104 -200Q-124 -272 -72 -250L-52 -218Z','#e0708f',6);S('M56 -222L84 -256Q124 -268 104 -196Z','#e0708f',6);
  S('M-34 -244H34V-230H-34Z',INK,3,{flat:1});
  if(PASS==='ink')at(-12,-54,0,()=>{eye(-46,-96,-.8,e);eye(46,-96,.8,e);for(const k of[-1,1])ink(`M${k*20} ${-138+e.brow*12}L${k*76} ${-138-e.brow*8}`,'#a8456a',10)});
  S('M-56 -112Q-12 -138 32 -112Q40 -74 -12 -72Q-62 -74 -56 -112Z','#ffa9c3',6,{w:50});dot(-28,-98,8,INK);dot(4,-98,8,INK);
  const t=e.talk||0;if(PASS==='ink'){if(t>.1){const q=new Path2D(`M-36 -62Q-12 -56 14 -62Q10 ${-52+t*30} -12 ${-50+t*30}Q-34 ${-52+t*30} -36 -62Z`);ctx.fillStyle='#6b1d2c';ctx.fill(q);ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(q)}else ink(e.mouth==='frown'?'M-34 -50Q-12 -64 12 -50':'M-36 -60Q-12 -42 14 -60',INK,6)}
 },(p.flip?-1:1)*p.s,p.s*(p.sy||1));three(f,p.rim)}
