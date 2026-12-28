// node avatar.js -> build/ava_1.png, build/ava_2.png (квадрат 1080, важное внутри круга)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');process.chdir(__dirname);
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+path.resolve('index.html'));
 for(const k of[1,2]){const s=await p.evaluate(async k=>{
  if(!TL)await init({fps:30,total:1,lines:[],shots:{ava1:[0,9]}});
  LOOK.ava1=['#ffe07a','#3a2ab0','#ff8a2c',.35];LOOK.ava2=['#ff4b3e','#300a50','#d01a2a',.45];
  // центр квадрата: (540,960)
  SC.ava1=()=>{ctx.fillStyle=grad(420,1500,'#ff9a2c','#ffc83c','#ff7a2c');ctx.fillRect(0,0,W,H);rays(540,960,'rgba(255,240,150,.55)',.5,1,16);add(()=>glow(540,960,560,'rgba(255,240,170,.5)'));
   puppet(Nil,{x:540,y:2815,s:2.88,noshadow:1,still:1,wind:.12,rim:'#fff4dc',aL:[.1,0],aR:[.1,0],e:{open:1.02,brow:.55,mouth:'smile',look:[.1,0]}})};
  SC.ava2=()=>{ctx.fillStyle=grad(420,1500,'#3a0a4a','#a0182c','#40082c');ctx.fillRect(0,0,W,H);rays(540,960,'rgba(255,90,50,.35)',.5,1,16);embers(2.4,'#ff8a3c',40);
   puppet(Coll,{x:540,y:3180,s:3.1,noshadow:1,still:1,rim:'#ff4b3e',aL:[.1,0],aR:[.1,0],e:{}})};
  TL.shots={['ava'+k]:[0,9]};frame(99);const o=document.createElement('canvas');o.width=o.height=1080;const x=o.getContext('2d');x.filter='brightness(1.14) contrast(1.06) saturate(1.12)';x.drawImage(document.getElementById('c'),0,-420);return o.toDataURL('image/png').slice(22)},k);fs.writeFileSync(`build/ava_${k}.png`,Buffer.from(s,'base64'))}
 await b.close()})();
