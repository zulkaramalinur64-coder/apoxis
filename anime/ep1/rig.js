// Движок бумажных кукол v2: пряди волос, фактуры, пальцы, вторичное движение
const SS=globalThis.HD||1; // SS>1: рендер в большем разрешении с мелкими фактурами
if(SS>1){const di=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(c,...a){return a.length===2&&c._w?di.call(this,c,a[0],a[1],c._w,c._h):di.call(this,c,...a)}
 for(const k of['shadowBlur','shadowOffsetY','shadowOffsetX']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,k);Object.defineProperty(CanvasRenderingContext2D.prototype,k,{get(){return d.get.call(this)/SS},set(v){d.set.call(this,v*SS)},configurable:true})}}
let ctx, PASS='ink', RIM='#ffb347', DRIM='#ffe07a', GT=0; const TEX={};
const INK='#1d1420', PAPER='#fff4dc', W=1080, H=1920, sin=Math.sin, cos=Math.cos, PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const ease=x=>{x=cl(x);return x*x*(3-2*x)}, out=x=>1-Math.pow(1-cl(x),3), inn=x=>Math.pow(cl(x),3);
const pop=x=>{x=cl(x);return x===0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const spring=(x,f=16,d=5)=>x<=0?0:1-Math.exp(-x*d)*cos(x*f); // перелёт и затухание
const rnd=n=>{const s=sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
const P2=new Map(), path=d=>{let p=P2.get(d);if(!p){if(P2.size>6000)P2.clear();P2.set(d,p=new Path2D(d))}return p};
const at=(x,y,r,f,sx=1,sy=sx)=>{ctx.save();ctx.translate(x,y);r&&ctx.rotate(r);ctx.scale(sx,sy);f();ctx.restore()};
const f1=v=>v.toFixed(1);
// обводка одинаковой толщины даже при неравномерном масштабе
function STK(p,w){const m=ctx.getTransform(),a=Math.hypot(m.a,m.b),b=Math.hypot(m.c,m.d);if(Math.abs(a-b)<.02*a){ctx.lineWidth=w;ctx.stroke(p);return}
  const q=new Path2D();q.addPath(p,m);const ds=ctx.getLineDash(),k=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=w*k*1.1;if(ds.length)ctx.setLineDash(ds.map(x=>x*k));ctx.stroke(q);ctx.restore()}
function S(d,fill,lw=6,o={}){const p=typeof d==='string'?path(d):d;ctx.lineJoin='round';ctx.lineCap='round';
  if(PASS!=='ink'){ctx.strokeStyle=ctx.fillStyle=RIM;STK(p,lw);ctx.fill(p);return}
  ctx.fillStyle=fill;ctx.fill(p);
  if(!o.flat){ctx.save();ctx.clip(p);const w=o.w||60,g=ctx.createLinearGradient(-w,-w*.2,w,w*.3);g.addColorStop(0,'rgba(25,5,50,.30)');g.addColorStop(.42,'rgba(0,0,0,0)');g.addColorStop(.8,'rgba(255,240,215,.10)');g.addColorStop(1,'rgba(255,240,215,.22)');ctx.fillStyle=g;ctx.fillRect(-900,-1000,2800,2400);
    if(o.tex!==0){ctx.fillStyle=TEX[o.tex||'paper'];ctx.fillRect(-500,-700,1400,1400)}
    if(o.in)o.in();if(SS>1&&lw>2.4){ctx.strokeStyle='rgba(255,250,235,.30)';STK(p,lw+4.5)}ctx.restore()}
  if(lw){ctx.strokeStyle=INK;STK(p,lw)}}
const ink=(d,c=INK,w=4)=>{if(PASS!=='ink')return;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=c;STK(path(d),w)};
const seam=(d,c='rgba(255,244,220,.85)',w=3)=>{if(PASS!=='ink')return;ctx.save();ctx.setLineDash([9,8]);ink(d,c,w);ctx.restore()};
const fold=(d,w=4)=>ink(d,'rgba(25,0,45,.3)',w), lite=(d,w=3)=>ink(d,'rgba(255,255,255,.38)',w);
const dot=(x,y,r,c,w=0)=>{if(PASS!=='ink')return;ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,7);ctx.fillStyle=c;ctx.fill();if(w){ctx.strokeStyle=INK;ctx.lineWidth=w;ctx.stroke()}};
const brad=(x,y,r=9)=>{dot(x,y+2,r+1,'rgba(20,0,30,.4)');dot(x,y,r,'#d99a2b',3);dot(x,y,r*.62,'#f3c65a');dot(x-r*.3,y-r*.35,r*.28,'#fff8d8');ink(`M${x-r*.4} ${y+r*.3}l${r*.8} ${-r*.5}`,'rgba(90,50,0,.7)',2)};
const btn=(x,y,r=10,c='#fff4dc')=>{dot(x+2,y+3,r,'rgba(20,0,30,.4)');dot(x,y,r,c,3);dot(x-3,y-3,1.8,INK);dot(x+3,y-3,1.8,INK);dot(x-3,y+3,1.8,INK);dot(x+3,y+3,1.8,INK)};
function three(f,rim){RIM=rim||DRIM;PASS='rim';ctx.save();const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1;ctx.setTransform(m.a,m.b,m.c,m.d,m.e+11*SS,m.f-2*SS);f();ctx.restore();PASS='ink';f()}
function text(s,x,y,size,o={}){ctx.save();ctx.translate(x,y);ctx.rotate(o.rot||0);const k=o.s??1;ctx.scale(k,k);ctx.font=`${o.w||900} ${size}px Rubik`;ctx.textAlign=o.al||'center';ctx.textBaseline='middle';ctx.lineJoin='round';
  if(o.st!==0){ctx.strokeStyle=o.sc||INK;ctx.lineWidth=o.st||size*.24;ctx.strokeText(s,0,o.dy||0)}ctx.fillStyle=o.c||'#fff';ctx.fillText(s,0,0);ctx.restore()}
function tag(x,y,s,txt,o={}){const n=Math.max(120,txt.length*34+70);at(x,y,(o.rot||0),()=>{ink('M0 -14C-6 40 8 60 0 96','#fff4dc',4);
  three(()=>S(`M${-n/2+26} -40H${n/2}V40H${-n/2+26}L${-n/2} 0Z`,o.bg||'#ffd766',6,{w:n/2}),o.rim||'#fff');seam(`M${-n/2+36} -29H${n/2-11}V29H${-n/2+36}`,'rgba(120,60,0,.45)',2.5);dot(-n/2+30,0,9,'#c98a2a',3);dot(-n/2+30,0,4,INK);text(txt,14,3,50,{c:o.c||INK,st:0})},s)}

// === ВОЛОСЫ === цельная вырезанная форма: точки, цвета [тень, основной, блик], штриховка от макушки
let HS=0;
function hairS(P,c,o={}){const cy=o.cy??-185,cx=o.cx||0,q=P.map(([x,y],i)=>{const d=Math.max(0,Math.hypot(x-cx,y-cy)-(o.r0??70))/200,k=d*Math.sqrt(d)*(o.k??1);return[x+(sin(GT*2.1+y*.012+(o.ph||0))*5+HS*95)*k+sin(GT*3.4+i*1.9)*1.4*k,y-Math.abs(HS)*30*k+cos(GT*2.6+i)*1.4*k]});
  let d=`M${f1(q[0][0])} ${f1(q[0][1])}`;for(let i=1;i<=q.length;i++){const a=q[i-1],b=q[i%q.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=(o.b??.07);d+=`Q${f1(mx+(b[1]-a[1])*u)} ${f1(my-(b[0]-a[0])*u)} ${f1(b[0])} ${f1(b[1])}`}d+='Z';
  if(PASS!=='ink'){S(d,0,o.lw||5.5);return}
  const g=o.v?ctx.createLinearGradient(0,-250,0,o.v):ctx.createRadialGradient(cx,cy,20,cx,cy,o.R||190);g.addColorStop(0,c[0]);g.addColorStop(.55,c[1]);g.addColorStop(1,c[2]);
  S(d,g,o.lw||5.5,{tex:0,w:120,in(){const n=(o.n||80)*(SS>1?2.6:1),lk=SS>1?.55:1;for(let i=0;i<n;i++){const w=(1.4+rnd(i+3)*2)*lk,col=i%3===0?(c[3]||'rgba(255,255,255,.32)'):`rgba(12,4,28,${(.25+rnd(i)*.35).toFixed(2)})`;
     if(o.v){const x=lerp(-150,150,(i+rnd(i)*.8)/n),y0=lerp(-235,60,rnd(i+7)*rnd(i+8)),y1=y0+120+rnd(i+5)*260;ink(`M${f1(x*(y0<-150?.62:.95))} ${f1(y0)}Q${f1(x*1.02)} ${f1(y0+50)} ${f1(x*1.04+HS*60)} ${f1(y1)}`,col,w)}
     else{const a=(i+rnd(i)*.8)/n*2*PI,r0=18+rnd(i+7)*95,r1=r0+45+rnd(i+5)*120;ink(`M${f1(cx+cos(a)*r0)} ${f1(cy+sin(a)*r0)}L${f1(cx+cos(a+.03)*r1)} ${f1(cy+sin(a+.03)*r1)}`,col,w)}}}});
  if(o.gl)for(const[x,y,a,l]of o.gl)at(x,y,a,()=>ink(`M0 0Q${l/2} -5 ${l} 0`,'rgba(255,255,255,.72)',7))}
const mir=P=>P.map(([x,y])=>[-x,y]).reverse();
// === ЛИЦО ===
function eye(x,y,s,e){const h=30*e.open;at(x,y,0,()=>{
  if(e.open<.14){ink('M-35 6Q0 21 35 6',INK,8);if(e.lash)ink('M-33 9l-9 8M-20 15l-6 9M33 9l9 8M20 15l6 9',INK,4);return}
  const p=new Path2D(e.round?`M-36 6Q-20 ${-h*1.25} 6 ${-h*1.2}Q30 ${-h} 38 4Q18 ${h} -8 ${h*.95}Q-28 ${h*.7} -36 6Z`:`M-40 10Q-24 ${-h*.95} 4 ${-h*.98}Q30 ${-h*.86} 44 -5Q28 ${h*.8} 0 ${h*.86}Q-26 ${h*.74} -40 10Z`);
  ctx.save();const wg=ctx.createLinearGradient(0,-h,0,h);wg.addColorStop(0,'#cfc6e0');wg.addColorStop(.45,'#fffdf8');ctx.fillStyle=wg;ctx.fill(p);ctx.clip(p);
  ink('M-34 6l12 -3M-30 12l9 -2M36 4l-10 -2','rgba(220,90,90,.4)',2);
  const lx=e.look[0]*11,ly=e.look[1]*9,P=e.pup||1,g=ctx.createRadialGradient(lx,ly+9,2,lx,ly,26*P);g.addColorStop(0,e.iris[0]);g.addColorStop(.55,e.iris[1]);g.addColorStop(1,'#160d20');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(lx,ly,25*P,0,7);ctx.fill();
  for(let i=0;i<18;i++){const a=i*PI/9;ink(`M${f1(lx+cos(a)*11*P)} ${f1(ly+sin(a)*11*P)}L${f1(lx+cos(a)*(18+(i%3)*2)*P)} ${f1(ly+sin(a)*(18+(i%3)*2)*P)}`,i%2?'rgba(255,255,255,.35)':'rgba(10,0,30,.3)',1.8)}
  ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.beginPath();ctx.arc(lx,ly,25*P,0,7);ctx.stroke();dot(lx,ly,10.5*P,'#0d0714');
  ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(lx,ly,17*P,.5,2.4);ctx.stroke();
  const q=sin(GT*9+x)*.6;dot(lx-8,ly-9+q,7.5,'#fff');dot(lx+9,ly+8-q,3.8,'#ffffffdd');dot(lx+2,ly-15,2.6,'#ffffffbb');
  ctx.fillStyle='rgba(40,10,70,.25)';ctx.fillRect(-50,-60,100,60-h*.45);ctx.restore();
  if(e.round){ink(`M-38 7Q-20 ${f1(-h*1.3)} 6 ${f1(-h*1.25)}Q30 ${f1(-h*1.05)} 41 2`,INK,8.5);ink('M38 -1l9 -6M34 -14l9 -9',INK,5)}
  else{const q=path(`M-42 12Q-26 ${f1(-h*1.0)} 4 ${f1(-h*1.06)}Q32 ${f1(-h*.95)} 50 -10Q32 ${f1(-h*.66)} 4 ${f1(-h*.8)}Q-22 ${f1(-h*.72)} -42 12Z`);ctx.fillStyle=ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.fill(q);ctx.stroke(q);
   ink(e.lash?`M46 -8l17 -9M41 ${f1(-h*.5)}l16 -14M32 ${f1(-h*.8)}l11 -16`:`M46 -8l12 -5M41 ${f1(-h*.5)}l10 -8`,INK,5);ink(`M-26 ${f1(-h*1.22-4)}Q4 ${f1(-h*1.5-6)} 40 ${f1(-h*1.02-8)}`,'rgba(70,20,40,.5)',4)}
  ink(`M-24 ${f1(h*.8)}Q2 ${f1(h*1.0)} 30 ${f1(h*.6)}`,'rgba(40,10,25,.85)',4);ink(`M-10 ${f1(h*.95+9)}l-3 7M4 ${f1(h*.95+9)}l0 8M17 ${f1(h*.85+8)}l4 7`,'rgba(70,25,35,.5)',2.6)},s,1)}
function face(e,skin){if(PASS!=='ink')return;
 at(e.look[0]*8,e.look[1]*5,0,()=>{
  for(const k of[-1,1]){const g=ctx.createRadialGradient(k*70,-50,2,k*70,-50,30);g.addColorStop(0,'rgba(255,90,80,.24)');g.addColorStop(1,'rgba(255,80,80,0)');ctx.fillStyle=g;ctx.fillRect(k*70-32,-82,64,64);}
  ctx.fillStyle='rgba(90,25,60,.10)';ctx.fill(path('M-96 -150L-30 -150L-14 -70L-40 10L-96 -40Z'));ctx.fillStyle='rgba(255,250,230,.13)';ctx.fill(path('M18 -160L96 -160L88 -70L40 -10L12 -52Z'));eye(-43,-84,-.70,{...e,look:[-e.look[0],e.look[1]]});eye(43,-84,.70,e);
  const b=e.brow,l=e.lift||0;for(const k of[-1,1]){const y=-124-l;const q=path(`M${k*13} ${f1(y+b*12+7)}L${k*22} ${f1(y+b*10-5)}Q${k*52} ${f1(y-13-Math.max(0,-b)*2)} ${k*84} ${f1(y-b*10+4)}Q${k*52} ${f1(y-1)} ${k*13} ${f1(y+b*12+7)}Z`);ctx.fillStyle=e.hair||INK;ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.lineJoin='round';ctx.fill(q);ctx.stroke(q);ink(`M${k*28} ${f1(y+b*8-4)}Q${k*48} ${f1(y-9)} ${k*66} ${f1(y-b*5-3)}`,'rgba(255,255,255,.3)',2.4)}
  if(Math.abs(b)>.55&&b>0)fold('M-5 -124l2 14M7 -124l-2 14',3.5);
  ctx.fillStyle='rgba(120,40,40,.18)';ctx.fill(path('M1 -84L13 -52Q6 -44 -6 -48Z'));ink('M5 -76L12 -54Q6 -47 -4 -50',skin[1],4.5);dot(3,-58,3,'rgba(255,255,255,.6)');
  if(e.freck)for(const[a,c,r]of[[-82,-58,3],[-70,-52,3.6],[-58,-60,2.6],[-64,-43,2.6],[-46,-50,2.4],[82,-58,3],[70,-52,3.6],[58,-60,2.6],[64,-43,2.6],[46,-50,2.4],[-2,-66,2.2],[-12,-60,2.2]])dot(a,c,r,skin[1]);
  const t=e.talk||0;
  if(t>.12){const h=7+t*25,w=19+t*8;const p=new Path2D(`M${-w} -26Q0 -33 ${w} -26Q${w*.85} ${-26+h} 0 ${-23+h}Q${-w*.85} ${-26+h} ${-w} -26Z`);ctx.fillStyle='#4d1020';ctx.fill(p);ctx.save();ctx.clip(p);ctx.fillStyle='#fffdf6';ctx.fillRect(-w,-34,w*2,14);ink('M-12 -34v13M0 -34v14M12 -34v13','rgba(120,90,130,.4)',2);dot(0,-10+h,17,'#e8606f');ink(`M0 ${f1(-24+h)}v10`,'rgba(120,10,40,.5)',3);ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(p);ink(`M-10 ${f1(-14+h)}Q0 ${f1(-10+h)} 10 ${f1(-14+h)}`,'rgba(140,50,50,.4)',3)}
  else if(e.mouth==='smile'){ink('M-30 -30Q0 -6 32 -34',INK,6);ink('M-36 -35q5 2 7 7M38 -39q-5 2 -7 7','rgba(120,40,40,.6)',4)}
  else if(e.mouth==='frown')ink('M-24 -14Q0 -30 24 -14',INK,6);
  else if(e.mouth==='o'){dot(0,-20,14,'#4d1020',5);dot(0,-13,6,'#e8606f')}
  else if(e.mouth==='grin'){const p=path('M-46 -38Q0 -28 46 -38Q36 6 0 6Q-36 6 -46 -38Z');ctx.fillStyle='#fffdf6';ctx.fill(p);ctx.save();ctx.clip(p);ink('M-30 -40v50M-15 -40v50M0 -40v50M15 -40v50M30 -40v50','rgba(120,90,130,.4)',2.5);ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(p);ink('M-40 -18Q0 -8 40 -18',INK,3)}
  else if(e.mouth==='wavy')ink(`M-30 -22q10 ${f1(-12+sin(GT*20)*3)} 20 0t20 0t20 0`,INK,6);
  else ink('M-24 -21Q0 -19 26 -22',INK,6);
  if(t<=.12)ink('M-9 -8Q0 -4 10 -8','rgba(140,50,50,.35)',3)});
  if(e.sweat){const s=(GT*.9)%1;for(const[x,y,z]of[[84,-150,.9],[-84,-136,.65]])at(x,y+s*46,0,()=>{ctx.globalAlpha*=1-s*.7;ctx.fillStyle='#9fe2ff';ctx.strokeStyle=INK;ctx.lineWidth=3;const p=path('M0 -20Q-14 6 0 12Q14 6 0 -20Z');ctx.fill(p);ctx.stroke(p);dot(-3,2,2.5,'#fff')},z)}
  if(e.tear)for(const k of[-1,1]){const s=cl(e.tear)*46;ink(`M${k*50} -62q${k*5} ${f1(s*.5)} 0 ${f1(s)}`,'rgba(160,225,255,.75)',7);dot(k*50,-60+s,8,'#c4efff',2.5);dot(k*50-2,-62+s,2.5,'#fff')}}
const HEAD='M-92 -150Q-98 -82 -72 -42Q-44 -4 -16 8Q0 13 16 8Q44 -4 72 -42Q98 -82 92 -150Q82 -226 0 -226Q-82 -226 -92 -150Z';
const ear=(k,skin,ring)=>at(k*92,-86,0,()=>{S('M-6 -22Q24 -34 24 -4Q20 30 -6 26Z',skin[0],5,{w:20,thin:1});ink('M2 -12Q14 -18 13 0Q10 12 4 12',skin[1],4);if(ring){dot(12,26,6,'#ffd23e',3)}},k,1);

// === РУКИ, НОГИ ===
const finger=(x,y,a,l,skin,w=6.2)=>at(x,y,a,()=>{S(`M${-w} -6V${l-w}Q${-w} ${l+2} 0 ${l+2}Q${w} ${l+2} ${w} ${l-w}V-6Z`,skin[0],3.6,{w:8,thin:1,tex:0});ink(`M${-w*.4} ${l-6}q${w*.4} 5 ${w*.8} 0`,'rgba(255,255,255,.75)',3);ink(`M${-w*.6} ${l*.45}h${w*1.1}`,'rgba(90,30,20,.35)',2)});
const hand=(skin,l,gold,pose='relax')=>()=>at(0,l-4,0,()=>{const P={relax:[[.16,24],[.05,28],[-.05,27],[-.16,22],[.55,20]],open:[[.42,28],[.14,33],[-.14,32],[-.42,26],[1.15,26]],fist:[[.05,9],[.02,10],[-.02,10],[-.05,9],[.2,10]],point:[[.05,9],[.02,10],[-.02,10],[-.04,36],[.3,12]],grip:[[.1,14],[.04,16],[-.04,16],[-.1,13],[-.5,18]]}[pose]||[];
  if(pose!=='grip')finger(-17,12,P[4][0],P[4][1],skin,6.5);
  for(let i=0;i<4;i++)finger(-15+i*10,28,P[i][0]+sin(GT*2+i)*.02,P[i][1],skin);
  S('M-19 -8Q-26 18 -20 34Q0 44 20 34Q26 18 19 -8Z',skin[0],4.5,{w:22,thin:1});ink('M-10 28v7M0 30v7M10 28v7','rgba(90,30,20,.35)',2.5);if(pose==='grip')finger(-15,20,-1.1,24,skin,7);
  if(gold){const g=.75+.25*sin(GT*4);ctx.save();ctx.globalAlpha*=g;ctx.shadowColor='#ffd23e';ctx.shadowBlur=PASS==='ink'?18:0;ink('M-14 -2l8 11l-6 9l10 11M-6 9l12 -4l6 8M4 24l8 8','#ffdf5a',4);ctx.restore()}},1.12);
const boot=(l,c)=>()=>{S(`M-25 ${l-34}H25V${l+16}Q58 ${l+16} 58 ${l+36}H-27Z`,c,5,{w:34,tex:'leather'});S(`M-30 ${l+32}H60V${l+43}H-30Z`,'#2a1a1c',4,{w:40,thin:1});S(`M-29 ${l-40}H29V${l-22}H-29Z`,'rgba(255,235,200,.9)',4,{w:30,tex:'cloth',thin:1});for(let i=0;i<3;i++)ink(`M4 ${l-14+i*11}l20 7M24 ${l-14+i*11}l-20 7`,'#f3dfb8',3);lite(`M34 ${l+22}q12 1 16 8`);seam(`M-20 ${l+25}H48`,'rgba(255,235,200,.55)',2.5)};
function limb(x,y,a,b,o){at(x,y,a,()=>{at(0,o.l1-8,b,()=>{if(o.hand)o.hand();const w3=o.w3||o.w2*.85;S(`M${-o.w2} -14Q${-o.w2-4} ${o.l2*.4} ${-w3} ${o.l2}L${w3} ${o.l2}Q${o.w2+5} ${o.l2*.45} ${o.w2} -14Z`,o.c2||o.c,5.5,{w:o.w2,tex:o.tex});
   fold(`M${-o.w2*.7} 12Q0 24 ${o.w2*.5} 8M${-o.w2*.5} 32Q0 42 ${o.w2*.7} 26M${-o.w2*.8} 58Q${-o.w2*.2} 64 ${o.w2*.2} 54`,3.5);lite(`M${-o.w2*.62} 24V${o.l2*.6}`);seam(`M${o.w2*.62} 6V${o.l2-30}`,'rgba(30,0,40,.35)',2.5);
   if(o.cuff){S(`M${-o.w2-4} ${o.l2-28}h${o.w2*2+8}l-2 30h${-o.w2*2-4}Z`,o.cuff,5,{w:o.w2,tex:'cloth'});seam(`M${-o.w2+2} ${o.l2-20}h${o.w2*2-4}M${-o.w2+3} ${o.l2-5}h${o.w2*2-6}`,'rgba(90,40,10,.5)',2.5);btn(o.w2*.45,o.l2-13,6)}
   if(o.wrap)for(let i=0;i<4;i++)S(`M${-o.w2-2} ${o.l2-62+i*15}L${o.w2+2} ${o.l2-70+i*15}v13L${-o.w2-2} ${o.l2-48+i*15}Z`,o.wrap,3.5,{w:o.w2,tex:'cloth',thin:1})});
  S(`M${-o.w1} -8Q${-o.w1} -24 0 -26Q${o.w1} -24 ${o.w1} -8Q${o.w1+4} ${o.l1*.5} ${o.w2+2} ${o.l1}Q0 ${o.l1+16} ${-o.w2-2} ${o.l1}Q${-o.w1-3} ${o.l1*.5} ${-o.w1} -8Z`,o.c,5.5,{w:o.w1,tex:o.tex});
  fold(`M${-o.w1*.5} 24Q0 40 ${o.w1*.6} 22M${-o.w1*.7} ${o.l1-34}Q0 ${o.l1-20} ${o.w1*.4} ${o.l1-38}`,3.5);lite(`M${-o.w1*.65} 10V${o.l1*.6}`);seam(`M${-o.w1*.85} -2Q0 14 ${o.w1*.85} -2`,'rgba(30,0,40,.4)',2.5);if(o.patch)o.patch();dot(0,o.l1-4,5.5,'#8a6a3a',3);dot(-1.5,o.l1-5.5,1.8,'#ffe6a8')})}

// === ШАГИ === стопа стоит на земле ровно столько, сколько тело проходит над ней
function ik(G,x,y){const a=G.l1-8,b=G.l2,d=Math.min(a+b-.01,Math.max(Math.abs(a-b)+1,Math.hypot(x,y))),B=PI-Math.acos((a*a+b*b-d*d)/(2*a*b));return[Math.atan2(-x,y)-Math.atan2(b*sin(B),a+b*cos(B)),B]}
function gaitPose(G,g,s){const L=G.l1+G.l2-8,A=g.a??1,R=g.run,S=L*(R?.8:.62),D=R?.38:.6,ph=(((g.d/s)/(S/D)+(g.ph||0))%1+1)%1;
  const drop=(R?L-Math.sqrt(L*L-S*S/4)+2+.05*L-.05*L*cos(4*PI*(ph-(D+.5)/2)):lerp(.004*L,L-Math.sqrt(L*L-S*S*.16),.5-.5*cos(4*PI*(ph-D/2))))*A;
  const leg=o=>{const f=(ph+o)%1;let x,y=0,r=0;if(f<D)x=S/2-S*f/D;else{const q=(f-D)/(1-D),e=q*q*(3-2*q);x=-S/2+S*e;y=-L*(R?.34:.1)*Math.pow(sin(PI*q),R?.9:1)*(R?1.25-.5*q:1);r=(R?.9:.45)*sin(PI*2*q)*(q<.5?1:.6)}
    const[a,b]=ik(G,x*A,L-drop+y*A);return[a,b,-(a+b)+r*A]};
  const w=cos(2*PI*ph)*A*(R?.75:.34);return{drop,lL:leg(0),lR:leg(.5),aL:[.14+w,R?-1.35-w*.3:-.22-Math.max(0,-w)*.5],aR:[.14+w,R?1.35-w*.3:.22+Math.max(0,w)*.5],w}}
// общая кукла: стройные пропорции. k: sx/sy торс, lg длина ног, lw толщина конечностей, hd голова
const slim=(o,K,len)=>({...o,l1:o.l1*len,l2:o.l2*len,w1:o.w1*K.lw,w2:o.w2*K.lw,w3:(o.w3||o.w2*.85)*K.lw,patch:o.patch&&(()=>at(0,0,0,o.patch,K.lw+.06))});
function puppet(C,p){const e={open:1,look:[0,0],brow:0,mouth:'flat',iris:C.iris,hair:C.brow,freck:C.freck,lash:C.lash,old:C.old,...p.e};const sd=(p.x*.013)%6;
  const K={sx:.66,sy:.9,lg:1.38,al:1.08,lw:.68,hd:.8,...C.k},A=slim(C.arm,K,K.al),G=slim(C.leg,K,K.lg),hipY=p.noleg?262:G.l1+G.l2+22;
  const br=p.still?0:sin(GT*2.6+sd)*2.4;let dip=p.bob||0;
  if(p.gait){const q=gaitPose(G,p.gait,p.s);p={...p,lL:q.lL,lR:q.lR,aL:p.aL||q.aL,aR:p.aR||q.aR,lean:(p.lean||0)+q.w*.03};dip+=q.drop}
  else if(dip>0&&!p.noleg){const a=G.l1-8,f=v=>{const x=-sin(v[0])*a-sin(v[0]+v[1])*G.l2,y=cos(v[0])*a+cos(v[0]+v[1])*G.l2,r=ik(G,x,y-dip);return[...r,-(r[0]+r[1])]};p={...p,lL:f(p.lL||[.05,0]),lR:f(p.lR||[-.05,0])}}
  const up=f=>at(0,0,p.lean||0,f);
  if(!p.noshadow){ctx.save();ctx.translate(p.x,p.y+(p.sh||0));ctx.scale(p.s,p.s*.16);const g=ctx.createRadialGradient(0,0,10,0,0,165);g.addColorStop(0,'rgba(15,3,35,.7)');g.addColorStop(1,'rgba(15,3,35,0)');ctx.fillStyle=g;ctx.fillRect(-200,-200,400,400);ctx.restore()}
  HS=(p.wind||0)+(p.swing||0);const ny=-246*K.sy-br,hr=(p.head||0)+(p.still?0:sin(GT*1.3+sd)*.014);
  const body=()=>at(p.x,p.y,p.rot||0,()=>at(0,-hipY+dip,p.hip||0,()=>{
    up(()=>{if(C.hairFar)at(0,ny,hr*.5,()=>C.hairFar(p,e),K.hd);
    if(C.back)at(0,0,0,()=>C.back(p,e),K.sx,K.sy)});
    const arm=(k,a,h)=>limb(k*C.sh*K.sx,-222*K.sy-br,a[0]*-k+k*br*.004,a[1]*-k,{...A,hand:()=>at(0,0,0,hand(C.skin,A.l2/.82,C.gold,h),(k<0?1:-1)*.82,.82)});
    const leg=(k,a)=>limb(k*(p.gait?22:34)*K.sx,-4,a[0],a[1],{...G,hand:()=>at(0,G.l2,a[2]||0,boot(0,C.boot),.76)});
    if(!p.noleg){leg(-1,p.lL||[.03,0]);leg(1,p.lR||[-.03,0])}
    up(()=>{at(0,0,0,()=>C.torso(p,e),K.sx*(1+br*.003),K.sy*(1+br*.004));
    arm(-1,p.aL||[.12,-.1],p.hL);if(!p.armFront)arm(1,p.aR||[.12,-.1],p.hR);
    at(0,ny,hr,()=>{S('M-29 -24H29V20Q0 34 -29 20Z',C.skin[0],5,{w:40});if(PASS==='ink')fold('M-28 4Q0 24 28 4',12);if(C.hairBack)C.hairBack(p,e);
      if(C.ears!==0){ear(-1,C.skin,C.ring);ear(1,C.skin,0)}S(HEAD,C.skin[0],5.5,{w:120});
      if(PASS==='ink'){ctx.save();ctx.clip(path(HEAD));const g=ctx.createLinearGradient(0,-230,0,-104);g.addColorStop(0,'rgba(60,10,60,.7)');g.addColorStop(1,'rgba(60,10,60,0)');ctx.fillStyle=g;ctx.fillRect(-120,-240,240,140);fold('M-70 -40Q-20 14 0 13Q20 14 70 -40',8);ctx.restore()}
      face(e,C.skin);C.hair(p,e)},K.hd);
    if(p.armFront)arm(1,p.aR||[.12,-.1],p.hR)});
  }),(p.flip?-1:1)*p.s,p.s*(p.sy||1));
  three(body,p.rim);HS=0}

// === ПЕРСОНАЖИ ===
const NH=['#0f1330','#27336e','#4d66b8','rgba(150,180,255,.5)'], WH=['#a9a4c9','#e6e1f6','#ffffff','rgba(255,255,255,.9)'];
const Nil={skin:['#f3c8a0','#c07c54'],iris:['#a6ffe2','#159a80'],brow:'#23224a',freck:1,ring:1,sh:84,boot:'#6a4433',
 arm:{l1:104,l2:98,w1:37,w2:34,w3:37,c:'#c98a24',cuff:'#fbe3b0',tex:'cloth',patch(){at(-4,44,-.12,()=>{S('M-20 -18H20V20H-20Z','#b5503f',4,{w:24,tex:'cloth',thin:1});seam('M-14 -12H14V14H-14Z')})}},leg:{l1:118,l2:108,w1:28,w2:25,c:'#46557c',tex:'denim'},
 back(p){const w=(p.wind||0)*50+sin(GT*2)*4;S(`M-90 -236H90L${f1(118-w)} 62Q0 ${f1(84+sin(GT*2.4)*4)} ${f1(-118-w)} 62Z`,'#8c5a18',5,{w:120,tex:'cloth'});
  S('M-88 -232Q-104 -292 -40 -296H40Q104 -292 88 -232Q0 -200 -88 -232Z','#8f5a16',5,{w:90,tex:'cloth'});for(let i=0;i<13;i++){const a=PI*(1+i/12);at(cos(a)*88,-250+sin(a)*36,a+PI/2+PI,()=>S('M-14 0Q-12 22 2 30Q14 20 14 0Z','#f4e3c4',3.5,{w:20,thin:1}))}},
 torso(p){const w=(p.wind||0)*34+sin(GT*2.2)*3;S('M-44 -250H44L60 -26H-60Z','#f7ead0',5,{tex:'cloth'});fold('M-20 -180Q0 -160 18 -186M-24 -110Q0 -96 26 -114M-26 -70Q4 -58 30 -76');ink('M-9 -232L9 -214M9 -232L-9 -214M-9 -210L9 -192M9 -210L-9 -192','#8a5a3c',3.5);
  S('M-62 -44H62V-18H-62Z','#5a382a',5,{w:60,tex:'leather'});S('M-17 -50h34v38h-34Z','#e6b13c',5,{w:20});S('M-8 -41h16v20h-16Z','#5a382a',3,{thin:1});
  for(const k of[-1,1])at(0,0,0,()=>{S(`M-92 -244L-30 -254L-14 -20L${f1(-20-w*k*-.5)} 60Q-70 ${f1(66+w*.4)} ${f1(-124+w*k*.6)} 48Q-108 -90 -92 -244Z`,'#c98a24',6,{w:110,tex:'cloth'});
    fold('M-94 -150Q-70 -138 -48 -154M-104 -60Q-80 -44 -50 -58M-108 -6Q-84 8 -62 -4M-40 -210Q-34 -120 -26 -60',4);lite('M-84 -214Q-96 -120 -104 -20',4);seam(`M-26 -226L-24 -20L-32 50M-114 36Q-70 54 -30 48`);
    S('M-30 -256L-68 -264L-86 -218L-60 -206L-66 -190L-24 -166Z','#8f5a16',5,{w:70,tex:'cloth'});seam('M-36 -246L-64 -250L-76 -220L-50 -204L-54 -192L-30 -180')},-k,1);
  at(-70,-84,0,()=>{S('M-28 0H30L28 50Q0 60 -30 50Z','#b5761a',5,{w:30,tex:'cloth'});S('M-32 -10H34V14L0 24L-32 14Z','#8f5a16',4,{w:30,tex:'cloth'});seam('M-24 40Q0 48 22 40');btn(0,10,7);S('M4 -10l12 -26l10 6l-8 22Z','#f7ead0',3,{thin:1})});
  at(72,-52,.07,()=>{S('M-26 -28H28V32H-26Z','#4f8f7b',5,{w:30,tex:'cloth'});ink('M-26 -8H28M-26 12H28M-8 -28V32M10 -28V32','rgba(255,244,220,.35)',4);seam('M-20 -22H22V26H-20Z')});
  at(66,-160,-.4,()=>{ink('M-20 0H18Q26 0 26 -7Q26 -13 18 -12H-14','#c9d2de',4);dot(-20,-3,5,'#aab4c4',2.5)});
  btn(-32,-130,11);btn(-30,-88,11);btn(-30,42,10);
  ink('M-30 -250Q0 -190 28 -250','#7a4a2a',5);at(0,-208,.1+sin(GT*2.9)*.07+(p.swing||0)*.5,()=>{S('M-22 8L0 -12L22 8V60L13 52L4 64L-7 51L-22 62Z','#fff0c4',5,{w:26});seam('M-15 12L0 -2L15 12V48','rgba(150,60,20,.5)',2);dot(0,4,6,'#c98a2a',3);text('0',0,32,34,{c:'#d33a3a',st:0})})},
 hairBack(){hairS([[-66,-30],[-104,24],[-98,-26],[-142,-10],[-116,-60],[-160,-78],[-118,-112],[0,-200],[118,-112],[158,-70],[116,-60],[138,0],[98,-26],[100,26],[66,-30]],NH,{n:70,R:210,k:1.2})},
 hair(){hairS([[-94,-62],[-116,-96],[-168,-132],[-124,-150],[-158,-212],[-104,-202],[-116,-274],[-62,-246],[-40,-312],[-2,-258],[50,-322],[62,-252],[122,-276],[110,-206],[164,-202],[124,-150],[162,-112],[112,-96],[94,-58],[86,-104],[78,-140],[60,-96],[42,-142],[16,-100],[-4,-146],[-34,-94],[-48,-140],[-68,-90],[-82,-134]],NH,{n:120,R:200,gl:[[-84,-206,-.75,34],[-46,-232,-.4,20]]});
  hairS([[-4,-262],[34,-256],[62,-206],[84,-140],[92,-74],[66,-112],[52,-86],[36,-140],[14,-190]],WH,{n:26,R:190,cx:0,cy:-262,r0:20})}};
const VH=['#74200f','#cf4c1c','#ff9a4a','rgba(255,205,140,.6)'];
const Veya={k:{sx:.64,lg:1.4,lw:.66},skin:['#ffdcbd','#d08a68'],iris:['#fff09a','#cf7314'],brow:'#8f3416',lash:1,sh:70,boot:'#4a3468',gold:1,
 arm:{l1:100,l2:98,w1:30,w2:25,w3:27,c:'#fff1dd',cuff:'#ffcf4a',tex:'cloth'},leg:{l1:114,l2:112,w1:24,w2:21,c:'#5f4080',tex:'denim'},
 back(p){const w=(p.wind||0)*80,q=i=>sin(GT*2.6+i)*6;S(`M-70 -246L70 -246Q${f1(108-w*.3)} -80 ${f1(134-w+q(0))} ${f1(172+q(1))}L${f1(100-w)} ${f1(152+q(2))}L${f1(62-w+q(1))} ${f1(178+q(3))}L${f1(10-w)} ${f1(154+q(0))}L${f1(-48-w+q(2))} ${f1(180+q(1))}L${f1(-90-w)} ${f1(154+q(3))}L${f1(-132-w+q(2))} ${f1(174+q(0))}Q${f1(-104-w*.3)} -80 -70 -246Z`,'#15656c',6,{w:130,tex:'cloth'});fold(`M-60 -120Q-84 20 ${f1(-90-w)} 150M60 -120Q84 20 ${f1(94-w)} 150M-96 -40Q-110 60 ${f1(-112-w)} 150M96 -40Q110 60 ${f1(116-w)} 150`,6);},
 hairFar(p){if(!p.hood)hairS([[-90,-190],[-122,-60],[-134,90],[-138,230],[-120,300],[-104,262],[-82,322],[-58,276],[-28,334],[-2,284],[30,330],[56,276],[84,320],[104,262],[122,298],[138,226],[134,90],[122,-60],[90,-190]],VH,{n:110,v:330,k:.55})},
 torso(p){const w=(p.wind||0)*24,q=sin(GT*2.4)*4;S(`M-62 -248H62L50 -110Q${f1(74-w)} -30 ${f1(100-w)} ${f1(40+q)}Q${f1(80-w)} ${f1(62-q)} ${f1(56-w)} ${f1(50+q)}Q${f1(30-w)} ${f1(72-q)} ${f1(2-w)} ${f1(56+q)}Q${f1(-26-w)} ${f1(72-q)} ${f1(-52-w)} ${f1(50+q)}Q${f1(-80-w)} ${f1(62-q)} ${f1(-100-w)} ${f1(40+q)}Q-74 -30 -50 -110Z`,'#6a3fa0',6,{w:90,tex:'cloth'});
  fold(`M-38 -96L${f1(-66-w)} 40M-18 -96L${f1(-24-w)} 52M4 -96L${f1(6-w)} 48M24 -96L${f1(36-w)} 52M42 -96L${f1(74-w)} 38`,5);lite(`M-28 -92L${f1(-46-w)} 34M12 -92L${f1(20-w)} 40`,4);seam(`M${f1(-90-w)} ${f1(24+q)}Q${f1(-w)} 50 ${f1(90-w)} ${f1(24+q)}`,'#ffcf4a',4);for(let i=-2;i<3;i++)at(i*32-w*.8,18+Math.abs(i)*-3,PI/4,()=>S('M-6 -6H6V6H-6Z','#ffcf4a',2.5,{thin:1}));
  S('M-46 -176Q0 -156 46 -176L50 -126H-50Z','#4a2a80',4,{w:60,tex:'cloth'});ink('M-14 -168L14 -152M14 -168L-14 -152M-14 -148L14 -132M14 -148L-14 -132','#ffcf4a',3.5);S('M-55 -130H55L52 -98H-52Z','#e8b23a',5,{w:60,tex:'leather'});seam('M-48 -123H48M-46 -105H46','rgba(110,50,0,.6)',2.5);at(0,-114,0,()=>{S('M0 -18L18 0L0 18L-18 0Z','#49d3c8',4,{w:20});lite('M-8 -2L0 -10')});
  at(48,-96,.12+sin(GT*2.5)*.08,()=>{S('M-18 -4H20L24 38Q0 52 -22 38Z','#7a4a34',4.5,{w:26,tex:'leather'});S('M-20 -6H22V12L0 22L-20 12Z','#935c40',4,{w:26,tex:'leather'});dot(0,12,5,'#ffd23e',3)});
  S('M-24 -250L0 -196L24 -250Z','#fff1dd',5,{tex:'cloth'});S('M-82 -254Q0 -214 82 -254L70 -204Q0 -168 -70 -204Z','#1f8288',6,{w:80,tex:'cloth'});seam('M-70 -216Q0 -182 70 -216','#ffcf4a',3);fold('M-46 -232Q-30 -206 -18 -196M46 -232Q30 -206 18 -196');dot(0,-194,17,'#ffd23e',5);dot(0,-194,9,'#c9322f',3);dot(-3,-197,3,'#fff')},
 hairBack(p){if(p.hood){S('M-134 -120Q-150 -290 0 -300Q150 -290 134 -120L112 10H-112Z','#17595e',6,{w:140,tex:'cloth'})}},
 hair(p){const L=p.hood?-70:0;hairS([[-60,-138],[-80,-96],[-80,-30],[-78,50+L],[-92,150+L],[-104,96+L],[-120,120+L],[-120,-20],[-114,-150],[-96,-214],[-56,-248],[0,-258],[56,-248],[96,-214],[114,-150],[120,-20],[120,116+L],[104,94+L],[90,148+L],[78,50+L],[80,-30],[80,-96],[62,-138],[44,-100],[24,-150],[4,-108],[-16,-152],[-40,-98]],VH,{n:120,v:170,k:.5,gl:[[-78,-196,-.8,30],[48,-226,.45,26]]});
  if(!p.hood)for(let i=0;i<11;i++){const a=PI*(1.08+i*.084);at(cos(a)*98,-162+sin(a)*88,a+PI/2+(i%2?.35:-.35),()=>{S('M-17 0Q-10 -16 8 -12Q20 -6 17 5Q6 16 -10 12Z',i%2?'#a8371a':'#cf5a28',3.5,{w:20,tex:0});for(let j=0;j<4;j++)ink(`M-11 ${j*4-5}Q2 ${j*4-11} 13 ${j*4-6}`,j%2?'rgba(255,190,120,.5)':'rgba(40,5,5,.5)',2)})}
  if(!p.hood)at(-82,-204,-.5,()=>{for(let i=-1;i<2;i++)at(0,0,i*.62,()=>{S('M0 0Q-12 -20 0 -40Q12 -20 0 0Z','#ffd23e',3.5,{w:16});ink('M0 -4V-30','rgba(130,70,0,.6)',2)});dot(0,0,7,'#49d3c8',3)});
  if(p.hood){const w=(p.wind||0)*20;S(`M-132 -96Q-152 -298 ${f1(-w)} -308Q150 -296 132 -96L106 -128Q104 -226 0 -232Q-104 -226 -106 -128Z`,'#1f8288',6,{w:140,tex:'cloth'});fold('M-110 -200Q-70 -270 0 -278M118 -180Q100 -250 50 -274',5);seam('M-118 -120Q-126 -252 0 -254Q126 -252 118 -120','#ffcf4a',3.5)}}};
const GH=['#8f8da6','#d9d7e6','#ffffff','rgba(255,255,255,.9)'];
const Ded={k:{sx:.74,lg:1.25,lw:.72},skin:['#eec3a4','#b06c4c'],iris:['#d3ecff','#4a80ab'],brow:'#f2f1f7',old:1,sh:74,boot:'#5b4436',
 arm:{l1:96,l2:94,w1:31,w2:27,c:'#6a7848',cuff:'#5e6942',tex:'cloth',patch(){at(2,42,.1,()=>{S('M-16 -16H18V18H-16Z','#c98a5a',4,{w:20,tex:'cloth',thin:1});seam('M-11 -11H13V13H-11Z')})}},leg:{l1:104,l2:100,w1:27,w2:25,c:'#75604f',tex:'cloth'},
 back(){S('M-74 -240H74L92 44Q0 66 -92 44Z','#5e6942',5,{w:90,tex:'cloth'})},
 torso(){S('M-76 -246H76Q96 -100 90 34Q0 50 -90 34Q-96 -100 -76 -246Z','#6a7848',6,{w:90,tex:'cloth'});fold('M-70 -190Q-40 -170 -20 -186M72 -186Q50 -170 26 -184M-74 -10Q-40 6 -10 -8M76 -4Q50 12 20 0M-60 -96Q-20 -84 20 -98');S('M-30 -248L0 -150L30 -248Z','#f3e6cd',5,{tex:'cloth'});seam('M-34 -240L0 -132L34 -240M0 -132V28');
  for(let i=0;i<3;i++)btn(12,-110+i*28,8,'#c98a5a');S('M-92 -42H92V-14H-92Z','#6b4433',5,{w:90,tex:'leather'});seam('M-84 -34H84M-84 -22H84','rgba(255,220,170,.5)',2.5);S('M-18 -50h36v44h-36Z','#e6b13c',5,{w:20});S('M-9 -40h18v24h-18Z','#6b4433',3,{thin:1});at(-50,-118,-.06,()=>{S('M-24 -24H24V26H-24Z','#a8683f',4,{w:26,tex:'cloth'});seam('M-18 -18H18V20H-18Z');S('M-10 -24V-44L2 -50L8 -24Z','#f3e6cd',3,{thin:1})});at(62,-6,.2+sin(GT*2)*.08,()=>{ink('M0 -14V8','#8a5a3c',4);S('M-13 6H15L18 42Q0 52 -16 42Z','#c9a06a',4,{w:20,tex:'cloth',thin:1})})},
 hair(p,e){const t=e.talk||0;for(const f of[P=>P,mir])hairS(f([[-84,-160],[-116,-150],[-108,-116],[-124,-98],[-104,-76],[-110,-48],[-84,-66]]),GH,{n:40,lw:4.5});
  at(0,t*8,0,()=>hairS([[-86,-92],[-100,-34],[-90,30],[-100,64],[-66,58],[-58,104],[-30,82],[-10,132],[12,88],[36,112],[52,64],[86,74],[84,28],[100,-34],[86,-92],[72,-52],[40,-40],[0,-46],[-40,-40],[-72,-52]],GH,{n:90,cy:-90,R:220,k:.7}));
  if(PASS==='ink'){if(t>.12||e.mouth==='grin'){const h=22+t*36;const q=new Path2D(`M-44 -28Q0 -22 44 -28Q36 ${h} 0 ${h}Q-36 ${h} -44 -28Z`);ctx.fillStyle='#4d1020';ctx.fill(q);ctx.save();ctx.clip(q);ctx.fillStyle='#fffdf6';ctx.fillRect(-40,-30,80,18);ink('M-20 -30v18M0 -30v18M20 -30v18','rgba(120,90,130,.45)',2.5);dot(0,h,22,'#e8606f');ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(q)}else ink(e.mouth==='smile'?'M-26 -10Q0 10 26 -10':'M-24 2Q0 -16 24 2',INK,6)}
  for(const f of[P=>P,mir])hairS(f([[2,-52],[-26,-60],[-58,-42],[-92,-50],[-74,-16],[-44,-18],[-18,-28]]),GH,{n:40,cy:-50,R:90,r0:20,lw:4.5});
  ink('M-88 -122l-10 -5M-88 -112l-12 1M88 -122l10 -5M88 -112l12 1M-40 -176Q0 -184 40 -176','rgba(120,60,40,.5)',3);
  S('M-118 -166Q-128 -286 -10 -284Q124 -290 118 -166Q0 -204 -118 -166Z','#a8523a',6,{w:110,tex:'cloth'});for(let i=-4;i<5;i++)ink(`M${i*25} -180Q${i*22} -230 ${i*14} -276`,'rgba(60,10,10,.28)',4);at(56,-226,.2,()=>{S('M-20 -16H20V18H-20Z','#4f8f7b',4,{w:20,tex:'cloth',thin:1});seam('M-14 -10H14V12H-14Z')});S('M-128 -152Q0 -204 128 -152L126 -190Q0 -238 -126 -190Z','#8c3f2c',5,{w:120,tex:'cloth'});for(let i=-7;i<8;i++)ink(`M${i*16} ${-206+Math.abs(i)*3.4}v30`,'rgba(50,5,5,.3)',4);S('M-22 -292Q-26 -320 0 -322Q26 -320 22 -292Q0 -278 -22 -292Z','#f3e6cd',4,{w:24,tex:'cloth'})}};
const SH=['#140a08','#3a1e14','#6e3c22','rgba(230,160,110,.4)'];
const Strong={k:{sx:.80,lw:.82,lg:1.3,hd:.74},skin:['#c98a62','#8a5436'],iris:['#ffe0a0','#8a4a18'],brow:'#2b1710',ring:1,sh:118,boot:'#4a3432',
 arm:{l1:104,l2:100,w1:52,w2:44,w3:36,c:'#c98a62',wrap:'#efe0c4',tex:'paper',patch(){fold('M-30 30Q-10 60 26 40M-34 64Q0 76 30 58',4);ink('M-22 6l14 16l-10 6l18 20','rgba(60,30,90,.55)',5)}},leg:{l1:104,l2:104,w1:37,w2:33,c:'#46557c',tex:'denim'},
 torso(){S('M-124 -238Q0 -266 124 -238Q118 -100 88 22H-88Q-118 -100 -124 -238Z','#c43d47',6,{w:120,tex:'cloth'});fold('M0 -214V-90M-78 -170Q-36 -132 -4 -158M78 -170Q36 -132 4 -158M-40 -96Q0 -84 40 -96M-44 -62Q0 -50 44 -62M-90 -120Q-70 -100 -58 -40M90 -120Q70 -100 58 -40',5);S('M-52 -254Q0 -204 52 -254L40 -262H-40Z','#c98a62',5,{w:50});seam('M-60 -246Q0 -186 60 -246');lite('M-96 -210Q-100 -120 -78 -30',5);S('M-94 -16H94V20H-94Z','#4a3030',5,{w:90,tex:'leather'});for(const x of[-74,-50,50,74])brad(x,2,6);S('M-30 -28h60v58h-60Z','#e6b13c',6,{w:36});at(0,1,0,()=>S('M0 -17L5 -5L18 -5L8 4L12 17L0 9L-12 17L-8 4L-18 -5L-5 -5Z','#c43d47',3.5,{thin:1}))},
 hairBack(){hairS([[-14,-262],[-60,-300],[-46,-322],[-78,-356],[-30,-346],[-6,-384],[16,-346],[62,-362],[46,-322],[62,-298],[16,-262]],SH,{n:60,cy:-262,R:120,r0:20})},
 hair(p,e){hairS([[-90,-110],[-100,-160],[-88,-216],[-40,-250],[0,-256],[40,-250],[88,-216],[100,-160],[90,-110],[80,-150],[58,-182],[28,-172],[0,-188],[-28,-172],[-58,-182],[-80,-150]],SH,{n:90,cy:-240,R:140});S('M-24 -276H24V-252H-24Z','#e6b13c',4.5,{w:26});
  const t=(e&&e.talk)||0;at(0,t*6,0,()=>hairS([[-86,-96],[-96,-44],[-78,8],[-70,38],[-42,30],[-22,62],[0,40],[24,62],[42,30],[70,38],[78,8],[96,-44],[86,-96],[70,-54],[42,-46],[30,-8],[0,-2],[-30,-8],[-42,-46],[-70,-54]],SH,{n:80,cy:-90,R:160,k:.5}));for(const f of[P=>P,mir])hairS(f([[2,-46],[-24,-54],[-48,-42],[-60,-14],[-30,-26]]),SH,{n:20,cy:-50,R:70,r0:20,lw:4})}};
const Seller={k:{sx:.7},skin:['#e7b48c','#a86c46'],iris:['#e2f09a','#66801f'],brow:'#4a2a1a',sh:80,boot:'#4a3432',
 arm:{l1:102,l2:96,w1:33,w2:29,c:'#f4ead6',cuff:'#3a5a9a',tex:'cloth'},leg:{l1:114,l2:108,w1:28,w2:26,c:'#66483e',tex:'cloth'},
 torso(){S('M-80 -246H80Q100 -100 94 32H-94Q-100 -100 -80 -246Z','#3a5a9a',6,{w:90,tex:'cloth'});ink('M-70 -240V24M-46 -240V24M46 -240V24M70 -240V24','rgba(255,255,255,.18)',5);ink('M-48 -166L-40 -246M48 -166L40 -246','#1d1420',17);ink('M-48 -166L-40 -246M48 -166L40 -246','#f4ead6',9);S('M-54 -166H54L66 48Q0 60 -66 48Z','#f4ead6',5,{w:66,tex:'cloth'});seam('M-46 -156H46L56 38Q0 50 -56 38Z','rgba(74,111,176,.7)',3);S('M-34 -70H34L30 -14Q0 -4 -30 -14Z','#e6d6b8',4,{w:36,tex:'cloth'});ink('M-16 -72l-4 -26M0 -72v-32M14 -72l6 -20','#8a5a3c',7);fold('M-40 -130Q0 -116 36 -132M-44 10Q0 24 40 8');dot(18,-124,9,'rgba(196,61,71,.35)');dot(-22,-104,6,'rgba(120,80,20,.3)');S('M-30 -250L0 -214L30 -250Z','#c43d47',5,{tex:'cloth'});S('M-22 -226L22 -206V-228L-22 -204Z','#c43d47',4,{w:24,tex:'cloth'})},
 hairBack(){for(const f of[P=>P,mir])hairS(f([[-70,-160],[-108,-150],[-120,-110],[-104,-96],[-116,-66],[-92,-60],[-96,-34],[-66,-56]]),SH,{n:40})},
 hair(){for(const f of[P=>P,mir]){hairS(f([[-80,-170],[-102,-160],[-98,-112],[-84,-82]]),SH,{n:20,lw:4});hairS(f([[2,-48],[-26,-56],[-54,-38],[-84,-56],[-72,-22],[-42,-16],[-16,-30]]),SH,{n:30,cy:-50,R:90,r0:20,lw:4.5})}
  S('M-112 -172Q-124 -308 -6 -304Q124 -308 112 -172Q0 -208 -112 -172Z','#3f8f5c',6,{w:110,tex:'cloth'});fold('M-70 -196Q-80 -250 -50 -286M0 -204V-296M70 -196Q80 -250 50 -286',4);S('M-114 -166Q0 -208 114 -166V-196Q0 -238 -114 -196Z','#2c6b43',5,{w:110,tex:'cloth'});seam('M-106 -176Q0 -216 106 -176');S('M-60 -178Q0 -192 150 -150Q120 -138 -50 -156Z','#265b39',5,{w:120,tex:'cloth'});at(-74,-206,-.3,()=>{S('M-6 0Q-34 -60 14 -96Q22 -50 6 0Z','#ffd766',4,{w:24,thin:1});ink('M0 -2Q-4 -50 10 -86','rgba(120,60,0,.6)',3)});btn(-74,-200,9,'#e6b13c')}};
const Coll={k:{sx:.68,lg:1.5,al:1.14,hd:.76},skin:['#e0a83a','#8d5d10'],iris:['#fff','#f33'],brow:INK,ears:0,sh:96,boot:'#2a2236',
 arm:{l1:118,l2:112,w1:37,w2:31,c:'#2f2742',cuff:'#e0a83a',tex:'cloth'},leg:{l1:118,l2:112,w1:29,w2:27,c:'#211b2c',tex:'denim'},
 back(p){const w=(p.wind||0)*60,q=i=>sin(GT*2.3+i)*7;S(`M-100 -240L100 -240Q124 -60 ${f1(146-w+q(0))} 134L${f1(108-w)} ${f1(108+q(1))}L${f1(70-w)} ${f1(140+q(2))}L${f1(30-w)} ${f1(110+q(0))}L${f1(-6-w)} ${f1(142+q(1))}L${f1(-46-w)} ${f1(110+q(2))}L${f1(-84-w)} ${f1(138+q(0))}L${f1(-146-w+q(1))} 130Q-124 -60 -100 -240Z`,'#1b1626',6,{w:120,tex:'cloth'});ink('M-80 -60L-104 116M80 -60L104 116','#7c1f34',6)},
 torso(){S('M-104 -248H104L98 74Q0 88 -98 74Z','#2f2742',6,{w:110,tex:'cloth'});fold('M-80 -100Q-60 -84 -40 -98M-84 0Q-60 14 -30 2M80 -40Q60 -24 40 -36',5);S('M-34 -252L0 -146L34 -252Z','#b52a3c',5,{tex:'cloth'});at(0,-214,0,()=>{S('M0 -16L14 0L0 16L-14 0Z','#ffd23e',4,{w:16})});ink('M0 -146V76',INK,6);ink('M5 -146V74','#e0a83a',3);for(let i=0;i<5;i++){brad(24,-126+i*40,10);ink(`M4 ${-126+i*40}h12`,'#e0a83a',4)}
  for(const k of[-1,1])at(0,0,0,()=>{S('M-104 -248L-60 -272L-28 -228L-14 -150L-72 -186L-60 -204Z','#453a5e',5,{w:80,tex:'cloth'});ink('M-86 -240L-62 -254L-40 -224L-32 -178','#e0a83a',3.5);ink('M-84 40q16 -30 32 0t32 0M-68 24q0 -18 16 -20','#e0a83a',3.5);S('M-118 -236Q-128 -262 -88 -262L-62 -238Q-88 -218 -118 -236Z','#e0a83a',5,{w:80});for(let i=0;i<5;i++)ink(`M${-114+i*11} -232v22`,'#e0a83a',5)},-k,1);
  ink('M24 -86Q-30 -40 -76 -86','#1d1420',9);seam('M24 -86Q-30 -40 -76 -86','#ffd766',5);at(-78,-22,.1+sin(GT*2.4)*.12,()=>{ink('M0 -20V4','#e0a83a',4);dot(0,12,12,'#e0a83a',4);dot(0,12,5,'#2f2742');ink('M0 24V54M0 44h10M0 52h12','#e0a83a',6)})},
 hair(p,e){const c='M-128 -112A128 128 0 1 1 128 -112A128 128 0 1 1 -128 -112Z';S(c,'#efb93f',7,{w:130});
  if(PASS==='ink'){dot(0,-112,108,'#d99b26',4);dot(0,-112,102,'#efb93f');for(let i=0;i<44;i++){const a=i*PI/22;ink(`M${f1(cos(a)*112)} ${f1(-112+sin(a)*112)}L${f1(cos(a)*122)} ${f1(-112+sin(a)*122)}`,'#8a5a0c',4)}
   for(let i=0;i<20;i++){const a=i*PI/10;dot(cos(a)*92,-112+sin(a)*92,3.4,'#a8710f')}ink('M-70 -158Q-40 -186 -8 -176M8 -176Q40 -186 70 -158M-60 -58q-18 -6 -20 -26M60 -58q18 -6 20 -26M0 -190v18M-8 -182h16','#a8710f',5);
   ink('M-84 -90l18 26M44 -190l14 24M62 -186l8 14M-40 -40l-14 -12','rgba(110,60,0,.5)',3);const s=((GT*.45+p.x*.001)%1.6)*340-240;ctx.save();ctx.clip(path(c));ctx.fillStyle='rgba(255,255,255,.35)';at(s,-112,.5,()=>{ctx.fillRect(-20,-200,40,400);ctx.fillRect(32,-200,12,400)});ctx.restore();
   for(const k of[-1,1]){const q=path(`M${k*18} -112L${k*80} -148L${k*72} -102L${k*26} -92Z`);ctx.fillStyle='#12080f';ctx.fill(q);ctx.strokeStyle='#8a5a0c';ctx.lineWidth=5;ctx.stroke(q);const r=9+sin(GT*7)*1.5;ctx.shadowColor='#f22';ctx.shadowBlur=28;dot(k*50,-114,r+2,'#ff3a2e');dot(k*50,-114,r*.5,'#ffd9c0');ctx.shadowBlur=0}
   ink('M-8 -96L0 -76L8 -96','#a8710f',5);const t=e.talk||0;S('M-54 -66H54V-34H-54Z','#1a1018',4,{thin:1,tex:0});for(let i=-4;i<=4;i++)ink(`M${i*12} ${f1(-62+t*5*(i%2))}V${f1(-38+t*5*(i%2))}`,i%2?'#e0a83a':'#c98a1e',6)}
  S('M-92 -212H92L82 -330Q0 -344 -82 -330Z','#211b2c',6,{w:90,tex:'cloth'});lite('M-70 -320L-76 -258',6);S('M-88 -228H88L87 -256H-87Z','#b52a3c',5,{w:90,tex:'cloth'});at(52,-242,.12,()=>{S('M-26 0L-14 -16H26V16H-14Z','#fff0c4',4,{w:28,thin:1});dot(-14,0,3.5,INK);text('5%',8,2,20,{c:'#b52a3c',st:0})});S('M-146 -204Q0 -240 146 -204Q150 -222 134 -228Q0 -258 -134 -228Q-150 -222 -146 -204Z','#1b1626',5,{w:140,tex:'cloth'});seam('M-134 -212Q0 -246 134 -212','rgba(224,168,58,.8)',3)}};
// Грош
function grosh(p){const e={open:1,look:[0,0],brow:0,mouth:'smile',iris:['#ffd0e6','#b02a6e'],hair:'#a8456a',lash:0,round:1,...p.e};
 const f=()=>at(p.x,p.y+sin(GT*2.8)*1.5,p.rot||0,()=>{
  for(const[k,a]of[[-70,p.st||0],[-28,-(p.st||0)],[34,p.st||0],[74,-(p.st||0)]])at(k,-50,a,()=>{S('M-21 -10H21L18 42Q0 52 -18 42Z','#d9688e',5.5,{w:22});S('M-19 30H19L18 46Q0 56 -18 46Z','#8c3f5c',4,{w:20,thin:1});ink('M0 34v14',INK,3)});
  const tw=sin(GT*9)*5;ink(`M118 -130q${f1(34+tw)} -20 26 14t30 ${f1(-4+tw)}`,INK,17);ink(`M118 -130q${f1(34+tw)} -20 26 14t30 ${f1(-4+tw)}`,'#e87a9e',9);
  for(const k of[-1,1])at(k*84,-206,k*(.05+sin(GT*3.3+k)*.05+(p.ear||0)),()=>{S('M-30 8Q-34 -58 10 -56Q34 -40 28 14Z','#e87a9e',6,{w:34});S('M-14 4Q-16 -34 8 -34Q18 -20 14 6Z','#c4486f',3.5,{w:20,thin:1})},k,1);
  S('M-128 -120Q-134 -238 0 -242Q134 -238 128 -120Q120 -28 0 -28Q-120 -28 -128 -120Z','#f58bab',7,{w:130});
  if(PASS==='ink'){ink('M-104 -164Q-90 -214 -46 -224','rgba(255,255,255,.75)',13);dot(-108,-138,6,'rgba(255,255,255,.7)');for(const[x,y,s]of[[92,-74,1],[-98,-74,.8],[96,-150,.6]])at(x,y,x,()=>{for(let i=0;i<5;i++){const a=i*PI*.4;dot(cos(a)*11,sin(a)*11,8,'#ffe0ec',2)}dot(0,0,6.5,'#ffd23e',2)},s);
   ink('M88 -232L70 -192L94 -168L66 -138L82 -112L70 -100M70 -192L52 -184M94 -168L112 -164M66 -138L50 -136',INK,5);ink('M91 -230L74 -193L98 -168L70 -138','rgba(255,220,120,.8)',2.5);
   at(58,-206,.5,()=>{S('M-26 -9H26V9H-26Z','#f3d9b0',3.5,{w:26,tex:'cloth',thin:1});dot(-5,-3,1.8,'#a8784a');dot(5,-3,1.8,'#a8784a');dot(-5,3,1.8,'#a8784a');dot(5,3,1.8,'#a8784a')})}
  S('M-40 -250H40V-232H-40Z','#c4486f',4,{w:40,thin:1});S('M-30 -245H30V-237H-30Z','#12080f',2,{flat:1});
  if(PASS==='ink')at(-12+e.look[0]*6,-54+e.look[1]*4,0,()=>{eye(-46,-96,-.8,e);eye(46,-96,.8,e);for(const k of[-1,1])ink(`M${k*20} ${f1(-140+e.brow*12)}Q${k*46} ${f1(-154)} ${k*76} ${f1(-140-e.brow*8)}`,'#8c2f55',10)});
  S('M-58 -112Q-12 -140 34 -112Q42 -72 -12 -70Q-64 -72 -58 -112Z','#ffa9c3',6,{w:50});ink('M-44 -110Q-14 -126 16 -112','rgba(255,255,255,.8)',6);for(const x of[-28,4]){dot(x,-96,9,'#6b1d3c',2.5);dot(x-2,-99,2.5,'#ffc4d6')}
  const t=e.talk||0;if(PASS==='ink'){if(t>.1){const q=new Path2D(`M-38 -62Q-12 -56 16 -62Q12 ${-50+t*30} -12 ${-48+t*30}Q-36 ${-50+t*30} -38 -62Z`);ctx.fillStyle='#4d1020';ctx.fill(q);ctx.save();ctx.clip(q);dot(-12,-44+t*30,14,'#e8606f');ctx.fillStyle='#fff';ctx.fillRect(-20,-62,9,9);ctx.fillRect(-9,-62,9,9);ctx.restore();ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.stroke(q)}else ink(e.mouth==='frown'?'M-34 -48Q-12 -64 12 -48':'M-36 -60Q-12 -42 14 -60',INK,6)}
 },(p.flip?-1:1)*p.s,p.s*(p.sy||1));
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.s,p.s*.16);if(!p.noshadow){ctx.globalCompositeOperation='multiply';}ctx.restore();three(f,p.rim)}
function buildTex(){const t=(w,h,f)=>{const c=document.createElement('canvas');const q=SS>1?4:1;c.width=w*q;c.height=h*q;const o=ctx;ctx=c.getContext('2d');ctx.scale(q,q);f();ctx=o;const p=ctx.createPattern(c,'repeat');if(q>1)p.setTransform(new DOMMatrix().scale(1/q));return p};
 const ln=(x,y,X,Y,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
 TEX.paper=t(160,160,()=>{for(let i=0;i<170;i++){const x=rnd(i)*160,y=rnd(i+500)*160;ln(x,y,x+(rnd(i+9)-.5)*12,y+rnd(i+7)*9,rnd(i+3)>.5?'rgba(255,255,255,.16)':'rgba(40,10,50,.10)',1.3)}});
 TEX.cloth=t(64,64,()=>{for(let i=0;i<16;i++)for(let j=0;j<16;j++){const a=.04+rnd(i*16+j)*.13;(i+j)%2?ln(i*4,j*4+2,i*4+3.4,j*4+2,`rgba(255,250,235,${a+.03})`,1.7):ln(i*4+2,j*4,i*4+2,j*4+3.4,`rgba(20,0,45,${a+.03})`,1.7)}});
 TEX.denim=t(40,40,()=>{for(let i=-8;i<8;i++){ln(i*5,40,i*5+40,0,'rgba(255,255,255,.17)',1.5);ln(i*5+2.5,40,i*5+42.5,0,'rgba(10,0,40,.16)',1.5)}});
 TEX.leather=t(90,90,()=>{for(let i=0;i<60;i++){const x=rnd(i)*90,y=rnd(i+70)*90;ln(x,y,x+4+rnd(i+1)*9,y+(rnd(i+2)-.5)*7,i%2?'rgba(255,220,180,.15)':'rgba(20,0,10,.24)',1.8)}});
 TEX.wood=t(300,60,()=>{for(let i=0;i<26;i++){const y=rnd(i)*60,x=rnd(i+30)*300;ln(x,y,x+40+rnd(i+4)*110,y+(rnd(i+6)-.5)*3,i%3?'rgba(50,15,5,.24)':'rgba(255,225,170,.18)',1.8)}});
 if(SS>1){const N=(n,f)=>{for(let i=0;i<n;i++)f(i,rnd(i*1.7+3),rnd(i*2.3+90),rnd(i*.9+44))};
 TEX.paper=t(200,200,()=>{N(520,(i,a,b,c)=>ln(a*200,b*200,a*200+(c-.5)*9,b*200+rnd(i+7)*6,i%2?'rgba(255,255,255,.17)':'rgba(40,10,50,.12)',.45+c*.5));N(420,(i,a,b,c)=>{ctx.fillStyle=i%2?'rgba(255,255,255,.2)':'rgba(40,10,50,.16)';ctx.fillRect(a*200,b*200,.5+c*.8,.5+c*.8)})});
 TEX.cloth=t(96,96,()=>{for(let i=0;i<48;i++)for(let j=0;j<48;j++){const a=.05+rnd(i*48+j)*.16;(i+j)%2?ln(i*2,j*2+1,i*2+1.8,j*2+1,`rgba(255,250,235,${a+.05})`,.95):ln(i*2+1,j*2,i*2+1,j*2+1.8,`rgba(20,0,45,${a+.05})`,.95)}N(16,(i,a,b,c)=>ln(a*96,b*96,a*96+3+c*7,b*96+(c-.5)*3,'rgba(255,246,220,.34)',.5))});
 TEX.denim=t(48,48,()=>{for(let i=-20;i<20;i++){ln(i*2.4,48,i*2.4+48,0,'rgba(255,255,255,.2)',.7);ln(i*2.4+1.2,48,i*2.4+49.2,0,'rgba(10,0,40,.2)',.7)}N(60,(i,a,b)=>{ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(a*48,b*48,.8,.8)})});
 TEX.leather=t(120,120,()=>{N(420,(i,a,b,c)=>ln(a*120,b*120,a*120+1.5+c*4,b*120+(c-.5)*3,i%2?'rgba(255,220,180,.17)':'rgba(20,0,10,.27)',.7));N(8,(i,a,b,c)=>ln(a*120,b*120,a*120+14*c,b*120+9,'rgba(255,225,190,.25)',.6))});
 TEX.wood=t(300,80,()=>{N(130,(i,a,b,c)=>ln(a*300,b*80,a*300+30+c*120,b*80+(c-.5)*2.4,i%3?'rgba(50,15,5,.26)':'rgba(255,225,170,.18)',.5+c*.6));N(3,(i,a,b)=>{for(let r=1;r<5;r++){ctx.strokeStyle='rgba(50,15,5,.36)';ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(30+a*230,12+b*55,r*3,r*1.5,0,0,7);ctx.stroke()}})})}}
