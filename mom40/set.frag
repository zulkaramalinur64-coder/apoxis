#define STOP 3.9
uniform float doorA,clA,clB,WL,wv,pud,aqT,aqW,trA,lampOn,tape,star; uniform vec3 aqP,LP; uniform float LA; uniform vec4 IT[10]; uniform vec3 IR[10]; uniform vec4 FI; uniform vec3 MA,MB; uniform float fishS;
#define FOG0 14.
#define FOG1 .04
const float DX=-.88; const vec3 CP=vec3(1.62,1.35,-1.92); const vec3 TR=vec3(-2.18,0,-1.35);
// 1 floor 2 wall 3 wood 4 bulbs 5 door 6 knob 7 closet 8 inside 9 table 10 aquarium 11 lamp base 12 shade 13 tree 14 water 15 outside 16 star | 60+i items 71 fish 72 mop stick 73 mop head
float wave(vec2 q){return WL+wv*(.06*sin(q.x*3.1+T*4.)+.05*sin(q.y*4.+T*3.3+q.x)+.025*sin(q.x*9.-T*7.+q.y*5.));}
vec2 item(vec3 p,int i){vec4 I=IT[i];vec3 q=p-I.xyz;float b=length(q)-I.w*1.75;if(b>.15)return vec2(b,60.+float(i));vec3 R=IR[i];q.xy=rot(R.x)*q.xy;q.xz=rot(R.y)*q.xz;float s=I.w;int k=int(R.z+.5);float d;
 if(k==0)d=length(q)-s;else if(k==1){d=box(q,vec3(s*1.15,s*.12,s*.85))-s*.22;d=smax(d,-(length(q.xz)-0.)*0.-1.,.01);}else if(k==2){d=box(q,vec3(s*.8,s*.7,s*.8))-.02;d=min(d,length(vec2(length(q.xy-vec2(0,s*.95))-s*.2,q.z))-.03);}
 else d=smin(length(q)-s*.62,min(length(q-vec3(0,s*.85,0))-s*.45,min(length(vec3(abs(q.x)-s*.38,q.y-s*1.22,q.z))-s*.17,min(length(vec3(abs(q.x)-s*.6,q.y-s*.1,q.z-s*.25))-s*.24,length(vec3(abs(q.x)-s*.38,q.y+s*.55,q.z-s*.35))-s*.27))),.05);
 return vec2(d*.9,60.+float(i));}
vec2 setMap(vec3 p){
 vec2 r=vec2(p.y,1.);
 float wl=box(p-vec3(0,4.2,-2.6),vec3(4.,4.4,.2));wl=max(wl,-box(p-vec3(DX,1.2,-2.6),vec3(.62,1.22,.6)));wl=min(wl,2.95-abs(p.x));r=U(r,vec2(wl,2.));r=U(r,vec2(p.z+4.6,15.));
 if(p.z<-1.){float fr=max(box(p-vec3(DX,1.22,-2.38),vec3(.72,1.32,.06)),-box(p-vec3(DX,1.18,-2.4),vec3(.60,1.24,.3)));r=U(r,vec2(fr,3.));
  float sk=box(p-vec3(0,.09,-2.38),vec3(2.95,.09,.03));sk=max(sk,-box(p-vec3(DX,.5,-2.4),vec3(.7,1.,.3)));r=U(r,vec2(sk,3.));
  r=U(r,vec2(box(p-vec3(.30,2.36,-2.16),vec3(.42,.035,.22)),3.));}
 {vec3 q=p-vec3(DX-.6,0,-2.40);float b=length(q-vec3(.3,1.2,.3))-1.7;if(b>.2)r=U(r,vec2(b,5.));else{q.xz=rot(-doorA)*q.xz;float d=box(q-vec3(.60,1.19,0),vec3(.585,1.18,.04));vec3 e=q-vec3(.60,1.19,0);e.y=abs(e.y)-.55;d=max(d,-box(e-vec3(0,0,.05),vec3(.40,.38,.025)));r=U(r,vec2(d,5.));r=U(r,vec2(length(q-vec3(1.05,1.12,.09))-.055,6.));}}
 {vec3 q=p-CP;float b=box(q,vec3(1.6,1.45,1.3));if(b>.2)r=U(r,vec2(b,7.));else{float o=box(q,vec3(.80,1.35,.45));float in_=box(q-vec3(0,0,.15),vec3(.73,1.27,.50));float bl=clB*exp(-dot(q.xy*vec2(1.3,.9),q.xy*vec2(1.3,.9))*1.6);
   r=U(r,vec2(max(o,-in_)*.9,in_<.02?8.:7.));r=U(r,vec2(box(q-vec3(0,1.40,.02),vec3(.86,.05,.50)),7.));
   float x=.77-abs(q.x);vec2 h=rot(clA*(1.))*vec2(x,q.z-.47-bl);float d=box(vec3(h.x-.38,q.y,h.y),vec3(.378,1.27,.03));vec3 e=vec3(h.x-.38,abs(q.y)-.62,h.y-.035);d=max(d,-box(e,vec3(.27,.50,.012)));r=U(r,vec2(d*(clB>.01?.6:.95),7.));r=U(r,vec2(length(vec3(h.x-.66,q.y+.05,h.y-.07))-.05,6.));}}
 {vec3 q=p-vec3(.30,0,-2.02);float d=box(q-vec3(0,.86,0),vec3(.46,.035,.28));q.xz=abs(q.xz);d=min(d,box(q-vec3(.40,.43,.22),vec3(.035,.42,.035)));r=U(r,vec2(d,9.));}
 {vec3 q=p-aqP;float b=length(q)-.55;if(b>.2)r=U(r,vec2(b,10.));else{q.yz=rot(aqT)*q.yz;float d=box(q,vec3(.39,.27,.21))-.01;r=U(r,vec2(d,10.));}}
 {vec3 q=p-LP;float b=length(q-vec3(0,.0,0))-.62;if(b>.2)r=U(r,vec2(b,11.));else{q.xy=rot(LA)*q.xy;float d=min(max(length(q.xz)-.13,abs(q.y+.29)-.03),cap(q,vec3(0,-.28,0),vec3(0,.05,0),.03,.025));d=min(d,length(q-vec3(0,-.14,0))-.07);r=U(r,vec2(d,11.));float R=.27-.32*(q.y-.02);d=max(abs(length(q.xz)-R)-.012,abs(q.y-.16)-.17)*.9;r=U(r,vec2(d,12.));}}
 {vec3 t=p-TR;t.xy=rot(trA)*t.xy;float b=max(length(t.xz)-1.0,abs(t.y-1.7)-1.9);if(b>.25)r=U(r,vec2(b,13.));else{t/=.86;float y=t.y;float tier=fract(y/.62);float rad=(1.05-.27*y)*(1.12-.42*tier);
  float d=max(length(t.xz)-rad-.09*(noise(t*11.)-.5)-.05*sin(atan(t.x,t.z)*13.),max(.35-y,y-3.72))*.5;r=U(r,vec2(d*.86,13.));r=U(r,vec2(max(length(t.xz)-.09,abs(y-.3)-.3)*.86,3.));r=U(r,vec2(max(length(t.xz)-.24,abs(y-.12)-.12)*.86,6.));
  float a=atan(t.x,t.z);float L=round(y/.31);float n=max(4.,floor(13.-L));float ka=(round(a/6.2832*n+L*.5)-L*.5)/n*6.2832;float yy=L*.31;float rr=(1.05-.27*yy)*(1.12-.42*fract(yy/.62+.02));if(L>1.&&L<12.)r=U(r,vec2((length(t-vec3(sin(ka)*rr,yy,cos(ka)*rr))-.062)*.7,4.));
  if(star>.5){vec3 s=t-vec3(0,3.85,0);float an=atan(s.x,s.y);float k=cos(mod(an+.6283,1.2566)-.6283);r=U(r,vec2(max(length(s.xy)*k-.13-.09*pow(abs(cos(an*2.5)),2.),abs(s.z)-.04)*.5,16.));}}}
 for(int i=0;i<10;i++)if(IT[i].y>-3.)r=U(r,item(p,i));
 if(FI.y>-3.){vec3 q=p-FI.xyz;float b=length(q)-.5;if(b>.1)r=U(r,vec2(b,71.));else{q.xy=rot(FI.w)*q.xy;float d=length(q/vec3(.17,.12,.08))-1.;d*=.075;vec3 u=q-vec3(-.20,0,.03*sin(T*30.));d=smin(d,max(abs(u.z)-.012,max(length(u.xy)-.11,-u.x-.02-abs(u.y)*.9)*.7),.04);d=smin(d,max(length((q-vec3(0,.12,0))/vec3(.09,.06,.015))-1.,-1.)*.02,.02);r=U(r,vec2(d,71.));}}
 if(MA.y>-3.){r=U(r,vec2(cap(p,MA,MB,.028,.028),72.));vec3 q=p-MB;r=U(r,vec2(length(q/vec3(1.5,.55,1.))-.17-.025*sin(q.x*50.)*cos(q.z*50.),73.)*vec2(.6,1.));}
 if(WL>.02)r=U(r,vec2((p.y-wave(p.xz))*.62,14.));
 return r;}
float glow(float k){return k==4.||(k==12.&&lampOn>.5)?1.:k==16.?2.:0.;}
bool rim(float k){return k>59.5||(k>9.5&&k<10.5)||(k>11.5&&k<12.5);}
float refl(float k,vec3 p){return k<1.5&&length((p.xz-vec2(0,.9))/vec2(1.9,1.1))>1.?1.:k==14.?1.1:0.;}
//---MAT---
vec3 bg(vec3 d){return vec3(.01,.012,.02);}
vec3 pal(int i){int k=i%5;return k==0?vec3(.95,.12,.08):k==1?vec3(.98,.62,.06):k==2?vec3(.10,.55,.95):k==3?vec3(.55,.20,.85):vec3(.10,.70,.35);}
void setMat(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 E,inout float sp,inout float gl){
 if(id<1.5){float pl=floor(p.x/.42);float s=fbm(vec3(p.x*6.+pl*7.,1.,p.z*.8+pl*3.));c=mix(vec3(.13,.06,.028),vec3(.22,.105,.045),s);c*=.35+.65*smoothstep(.0,.03,abs(fract(p.x/.42)-.5)*-.42+.21);sp=.6;
  vec2 rg=(p.xz-vec2(0,.9))/vec2(1.9,1.1);float l=length(rg);if(l<1.){c=l>.94?vec3(.75,.50,.12):l>.80?vec3(.05,.30,.34):l>.74?vec3(.75,.50,.12):vec3(.03,.18,.24)*(.8+.4*noise(p*40.));sp=.05;}
  float w=smoothstep(.62-.5*pud,.56-.5*pud,fbm(vec3(p.xz*1.3,3.))+.02)*step(.01,pud);c=mix(c,vec3(.04,.16,.24),w*.85);sp=mix(sp,2.,w);}
 else if(id<2.5){float y=p.y;if(y<.98){vec2 g=abs(fract(vec2(p.x+p.z,y)/vec2(.5,.9)+vec2(0,.04))-.5);c=vec3(.42,.36,.30)*(.55+.45*smoothstep(.47,.44,max(g.x,g.y)));}else if(y<1.05)c=vec3(.5,.42,.34);else{float s=smoothstep(.42,.46,abs(fract((p.x+p.z)/.36)-.5)*2.*.5+.25);c=mix(vec3(.26,.075,.085),vec3(.32,.10,.10),step(.5,fract((p.x+p.z)/.36)));vec2 g=fract(vec2(p.x+p.z,y)/.36+vec2(0,.5*step(.5,fract((p.x+p.z)/.72))))-.5;c=mix(c,vec3(.55,.30,.12),.6*smoothstep(.10,.07,abs(g.x)+abs(g.y)));}sp=.08;}
 else if(id<3.5){c=vec3(.40,.20,.085)*(.7+.5*fbm(p*8.));sp=.6;}
 else if(id<4.5){float k=floor(p.y*3.2+.5)+floor(p.x*4.)*3.;float h=fract(k*.381);vec3 b=h<.25?vec3(1.,.12,.08):h<.5?vec3(1.,.62,.12):h<.75?vec3(.08,.75,1.):vec3(.15,1.,.3);E=b*(1.2+.8*sin(T*3.14+k*2.1));c=b*.2;}
 else if(id<5.5){c=vec3(.05,.34,.36);sp=.4;}
 else if(id<6.5){c=vec3(.9,.6,.15);sp=1.5;}
 else if(id<7.5){c=mix(vec3(.62,.40,.20),vec3(.50,.29,.13),fbm(p*vec3(9.,1.2,9.)));sp=.35;}
 else if(id<8.5){c=vec3(.10,.05,.03);}
 else if(id<9.5){c=vec3(.33,.16,.07);sp=.6;}
 else if(id<10.5){vec3 q=p-aqP;q.yz=rot(aqT)*q.yz;c=vec3(.55,.75,.80);sp=2.2;gl=90.;float e=max(max(step(.375,abs(q.x)),step(.255,abs(q.y)))*step(.19,q.z),0.);if(q.y<-.27+.50*aqW){c=mix(vec3(.02,.22,.42),vec3(.10,.65,.85),q.y*1.6+.5);E=c*.35;float gr=smoothstep(.02,.0,q.y+.21+.02*sin(q.x*25.));c=mix(c,vec3(.75,.60,.30),gr);
   float w=smoothstep(.02,.0,abs(q.x-.24-.02*sin(q.y*20.+T*2.))-.02)*step(q.y,.05)+smoothstep(.02,.0,abs(q.x+.27-.02*sin(q.y*18.+T*2.+1.))-.02)*step(q.y,-.03);c=mix(c,vec3(.05,.55,.15),sat(w)*step(.1,q.z));
   if(fishS>.5&&n.z>.3){vec2 f=q.xy-vec2(.17*sin(T*1.3),.0+.04*sin(T*2.1));f.x*=sign(cos(T*1.3));float d=min(length(f/vec2(.085,.055))-1.,max(abs(f.y)-(-f.x-.03)*.75,-(f.x+.17))*14.);c=mix(c,vec3(1.,.38,.03),smoothstep(.12,.0,d));c=mix(c,vec3(.01),smoothstep(.012,.008,length(f-vec2(.045,.012))));}}else c=vec3(.30,.36,.40);c=mix(c,vec3(.12),e);}
 else if(id<11.5){c=vec3(.80,.50,.12);sp=1.2;vec3 q=p-LP;q.xy=rot(LA)*q.xy;if(tape>.5&&abs(q.y+.05)<.05)c=vec3(.8);}
 else if(id<12.5){c=vec3(.95,.78,.50);vec3 q=p-LP;q.xy=rot(LA)*q.xy;E=vec3(1.,.62,.22)*lampOn*1.1;if(tape>.5){float k=min(abs(q.x*.8+q.y-.16),abs(q.x*.8-q.y+.16));if(k<.035){c=vec3(.72,.74,.78);E*=.3;}}}
 else if(id<13.5){c=mix(vec3(.012,.10,.045),vec3(.04,.21,.08),noise(p*14.));sp=.1;}
 else if(id<14.5){float w=p.y-WL;float f=fbm(vec3(p.xz*3.+vec2(T*.6,sin(T)*.3),T*.5));c=mix(vec3(.01,.22,.36),vec3(.06,.55,.68),sat(.5+w*4.+f*.5-.2));float l=smoothstep(.035,.0,abs(noise(vec3(p.xz*2.6+T*.5,T*.6))-.5));c=mix(c,vec3(.75,.95,1.),l*.5);E=c*.16;sp=2.;gl=60.;}
 else if(id<15.5){vec2 q=p.xy;E=mix(vec3(.10,.18,.42),vec3(.02,.04,.14),sat(q.y/2.5));E+=vec3(.6,.7,.9)*smoothstep(.55,.45,q.y+.1*sin(q.x*3.));E+=vec3(1.)*step(.985,hash(floor(vec3(p.xy*9.+vec2(0,T*4.),1.))));c=vec3(0);}
 else if(id<16.5){c=vec3(1.,.65,.1);E=vec3(1.,.6,.12)*1.2;}
 else if(id<70.5){int i=int(id-59.5);c=pal(i);vec3 q=p-IT[i].xyz;vec3 R=IR[i];q.xy=rot(R.x)*q.xy;q.xz=rot(R.y)*q.xz;q/=IT[i].w;int k=int(R.z+.5);if(k==0){float s=step(0.,sin(atan(q.x,q.z)*3.));c=i==0?mix(vec3(.95,.10,.06),vec3(.95),s):c;if(abs(q.y)>.86)c=vec3(.98,.75,.1);}else if(k==1){c=mix(c,vec3(.95,.9,.8),step(.80,max(abs(q.x)/1.2,abs(q.z)/.9)));sp=.08;}else if(k==2){if(min(abs(q.x),abs(q.z))<.13)c=vec3(.95,.9,.75);}else{c=vec3(.42,.20,.07);sp=.05;vec3 e=q-vec3(0,.85,0);if(length(vec2(abs(e.x)-.16,e.y-.08))<.06&&e.z>0.)c=vec3(.01);if(length((e-vec3(0,-.08,.42))/vec3(1.,.8,1.))<.17)c=vec3(.75,.5,.28);}}
 else if(id<71.5){c=vec3(1.,.36,.03);E=c*.15;vec3 q=p-FI.xyz;q.xy=rot(FI.w)*q.xy;if(length(vec2(q.x-.09,q.y-.025))<.03&&abs(q.z)>.03)c=vec3(.95);if(length(vec2(q.x-.095,q.y-.025))<.017&&abs(q.z)>.03)c=vec3(.01);}
 else if(id<72.5)c=vec3(.75,.5,.2);else c=vec3(.75,.80,.88);}
