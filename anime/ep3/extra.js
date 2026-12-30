// Мелочи поверх готовых фонов серии: царапины, объявления, паутина, банки, цепи
const deco=(n,f)=>{const o=ctx;ctx=BG[n].getContext('2d');PASS='ink';ctx.save();f();ctx.restore();ctx=o};
const web=(x,y,r,k)=>at(x,y,0,()=>{for(let i=0;i<6;i++)ink(`M0 0L${f1(cos(i*.314)*r)} ${f1(sin(i*.314)*r)}`,'rgba(240,235,255,.45)',1.3);for(let j=1;j<7;j++)for(let i=0;i<5;i++){const a=i*.314,b=a+.314,q=r*j/7;ink(`M${f1(cos(a)*q)} ${f1(sin(a)*q)}Q${f1(cos(a+.157)*q*.9)} ${f1(sin(a+.157)*q*.9)} ${f1(cos(b)*q)} ${f1(sin(b)*q)}`,'rgba(240,235,255,.4)',1.1)}},k,1);
const _bgE=buildBG;buildBG=()=>{_bgE();
 deco('attic',()=>{wear(0,0,W,H,1500);web(0,150,200,1);web(W,150,170,-1);
  Z(26,(i,a,b)=>{const x=a*W,y=b*1300;for(let r=1;r<5;r++){ctx.strokeStyle='rgba(40,10,25,.3)';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(x,y,r*2.6,r*6,0,0,7);ctx.stroke()}});
  fly(110,700,-.07,'РОЗЫСК','НИЛ');fly(985,690,.08,'КУПЛЮ','СМЕХ','#cfe9dd');pic(975,900,130,104,-.05,()=>{ctx.drawImage(BG.town,-420,-420,850,1170)});
  [['ВЕЯ',90,880,'#ffb0d0'],['НЕ ЗАБУДЬ',185,900,'#ffe27a']].forEach(([w,x,y,c],i)=>at(x,y,i?.08:-.1,()=>{ctx.fillStyle='rgba(10,0,30,.35)';ctx.fillRect(-32,-30,72,74);S('M-37 -37H37V28L25 38H-37Z',c,2,{w:40});text(w,0,-12,w.length>5?11:20,{c:INK,st:0});for(let k=0;k<4;k++)ink(`M-28 ${4+k*7}h${30+rnd(k+i)*24}`,'rgba(50,20,60,.6)',1.3)}))});
 deco('store',()=>{wear(0,0,W,H,1700);web(0,0,230,1);web(W,0,190,-1);
  Z(38,(i,a,b)=>{const x=a*W,y=b*1300;ink(`M${f1(x)} ${f1(y)}l9 13l-6 11l12 15l-3 10`,'rgba(15,5,40,.5)',1.7)});
  Z(34,(i,a,b,c)=>{const x=a*W,y=1000+b*380;for(let k=0;k<6;k++)dot(x+k*7-18,y+rnd(i+k)*9,3+c*3,['#5a8a5a','#6fa05a','#47704f'][k%3],1)});
  fly(140,560,-.06,'СБОР','ДОЛГОВ','#ffd0c0');fly(300,610,.07,'ТОВАР','НЕ ТРОГАТЬ');fly(1000,640,-.05,'ЦЕНЫ','РАСТУТ','#cfe9dd');
  for(const x of[455,600]){for(let i=0;i<13;i++)at(x,14+i*27,0,()=>{ctx.strokeStyle=INK;ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,i%2?4:9,16,0,0,7);ctx.stroke();ctx.strokeStyle='#9aa0c0';ctx.lineWidth=4;ctx.stroke()});at(x,384,0,()=>{ink('M0 -16V6Q0 26 -16 22Q-24 18 -20 8',INK,13);ink('M0 -16V6Q0 26 -16 22Q-24 18 -20 8','#9aa0c0',7)})}});
 deco('office',()=>wear(0,0,W,H,900));deco('town',()=>wear(0,560,GW,1700,1500));deco('roof',()=>wear(0,0,2400,H,900));deco('tiles',()=>wear(0,0,1300,620,900));deco('desk',()=>wear(0,30,W,660,500))};
