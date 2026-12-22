#define STOP 3.9
// living room at night: window in the back wall, tree left, fireplace right, three traps
uniform float bxT,ck,cageY,glueA,fire,night,star; uniform vec4 BX,SL; uniform vec3 CG,GP,PL; uniform vec2 SR; uniform vec4 IT[6]; uniform vec3 IR[6];
#define FOG0 14.
#define FOG1 .04
// 1 floor 2 wall 3 wood 4 bulbs 5 brick 6 pot 7 fire 8 cardboard 9 plate 10 cookie 11 bars 12 glue 13 tree 14 snow 16 star 17 stocking | 60+ gifts
const vec3 TR=vec3(-2.15,0,-1.45); const vec3 WN=vec3(-.10,2.05,-2.6);
vec2 item(vec3 p,int i){vec4 I=IT[i];vec3 q=p-I.xyz;float b=length(q)-I.w*1.75;if(b>.15)return vec2(b,60.+float(i));vec3 R=IR[i];q.xy=rot(R.x)*q.xy;q.xz=rot(R.y)*q.xz;float s=I.w;float d=box(q,vec3(s*.8,s*.7,s*.8))-.02;vec3 w=q-vec3(0,s*.95,0);w.x=abs(w.x);d=min(d,length(vec2(length(w.xy-vec2(s*.22,0))-s*.18,w.z))-.035);return vec2(d*.9,60.+float(i));}
vec2 setMap(vec3 p){vec2 r=vec2(p.y,1.);
 {vec3 q=p-WN;float wl=box(p-vec3(0,4.2,-2.6),vec3(4.,4.4,.15));wl=max(wl,-box(q,vec3(.98,.86,.6)));wl=min(wl,2.95-abs(p.x));r=U(r,vec2(wl,2.));
  if(p.z<-2.){float f=max(box(q-vec3(0,0,.17),vec3(1.10,.98,.05)),-box(q,vec3(.96,.84,.6)));f=min(f,min(box(q-vec3(0,0,.05),vec3(.025,.86,.03)),box(q-vec3(0,.12,.05),vec3(.98,.025,.03))));r=U(r,vec2(f,3.));r=U(r,vec2(box(q-vec3(0,-.95,.28),vec3(1.18,.045,.16))-.01,3.));
   float sk=box(p-vec3(0,.09,-2.42),vec3(2.95,.09,.03));r=U(r,vec2(sk,3.));r=U(r,vec2(max(p.y-.35-.08*sin(p.x*2.),p.z+2.8),14.));}else r.x=min(r.x,p.z+2.1);}
 {vec3 q=p-vec3(1.95,0,-2.15);float b=box(q-vec3(0,1.2,0),vec3(.95,1.35,.5));if(b>.2)r=U(r,vec2(b,5.));else{float d=box(q-vec3(0,.85,0),vec3(.80,.85,.34));d=max(d,-box(q-vec3(0,.52,.2),vec3(.50,.52,.42)));r=U(r,vec2(d,5.));r=U(r,vec2(box(q-vec3(0,1.74,.04),vec3(.92,.06,.42))-.01,3.));r=U(r,vec2(box(q-vec3(0,.05,.45),vec3(.86,.05,.18)),5.));
   float fl=.16*sin(q.x*13.+T*6.)+.10*sin(q.x*23.-T*9.);r=U(r,vec2(max(length(vec3(q.x*.8,(q.y-.18)*.55,q.z*1.2))-.24-.12*fl*q.y,-q.y)*.5,7.));r=U(r,vec2(min(cap(q,vec3(-.3,.12,.12),vec3(.3,.12,.02),.07,.07),cap(q,vec3(-.28,.10,-.05),vec3(.26,.2,.16),.06,.06)),3.));
   for(int i=0;i<3;i++){vec3 s=q-vec3(-.5+.5*float(i),1.45,.42);r=U(r,vec2(smin(cap(s,vec3(0,.16,0),vec3(0,-.10,0),.085,.08),cap(s,vec3(0,-.12,0),vec3(.13,-.16,0),.085,.075),.03),s.y>.10?14.:17.));}}}
 r=U(r,vec2(max(abs(box(p-vec3(1.95,3.2,-2.45),vec3(.55,1.6,.2))),0.),5.));
 {vec3 t=p-TR;float b=max(length(t.xz)-1.0,abs(t.y-1.7)-1.9);if(b>.25)r=U(r,vec2(b,13.));else{t/=.86;float y=t.y;float tier=fract(y/.62);float rad=(1.05-.27*y)*(1.12-.42*tier);
  float d=max(length(t.xz)-rad-.09*(noise(t*11.)-.5)-.05*sin(atan(t.x,t.z)*13.),max(.35-y,y-3.72))*.5;r=U(r,vec2(d*.86,13.));r=U(r,vec2(max(length(t.xz)-.09,abs(y-.3)-.3)*.86,3.));r=U(r,vec2(max(length(t.xz)-.24,abs(y-.12)-.12)*.86,6.));
  float a=atan(t.x,t.z);float L=round(y/.31);float n=max(4.,floor(13.-L));float ka=(round(a/6.2832*n+L*.5)-L*.5)/n*6.2832;float yy=L*.31;float rr=(1.05-.27*yy)*(1.12-.42*fract(yy/.62+.02));if(L>1.&&L<12.)r=U(r,vec2((length(t-vec3(sin(ka)*rr,yy,cos(ka)*rr))-.062)*.7,4.));
  vec3 s=t-vec3(0,3.85,0);float an=atan(s.x,s.y);float k=cos(mod(an+.6283,1.2566)-.6283);r=U(r,vec2(max(length(s.xy)*k-.13-.09*pow(abs(cos(an*2.5)),2.),abs(s.z)-.04)*.5,16.));}}
 if(BX.w>0.){vec3 q=p-BX.xyz;float b=length(q-vec3(0,.3,0))-1.3;if(b>.2)r=U(r,vec2(b,8.));else{vec3 k=q-vec3(-.48,0,0);k.xy=rot(bxT)*k.xy;k-=vec3(.48,.36,0);float d=box(k,vec3(.48,.36,.42))-.01;d=max(d,-box(k-vec3(0,-.06,0),vec3(.45,.36,.39)));r=U(r,vec2(d*.9,8.));if(bxT>.25)r=U(r,vec2(cap(q,vec3(.50,0,.0),vec3(.42,.62,0),.025,.025),3.));}}
 if(ck>.01){vec3 q=p-PL;float b=length(q)-.35;if(b>.1)r=U(r,vec2(b,9.));else{r=U(r,vec2(max(length(q.xz)-.22-.1*q.y,abs(q.y-.02)-.02)*.9,9.));float c=1e9;for(int i=0;i<3;i++){float a=float(i)*2.1;if(float(i)<ck-.01)c=min(c,length((q-vec3(.08*cos(a),.065+.02*float(i),.08*sin(a)))/vec3(1.,.35,1.))-.095);}r=U(r,vec2(c*.5,10.));}}
 if(cageY<4.8){vec3 c=p-vec3(CG.x,cageY,CG.z);float R=.92;float rad=length(c.xz),a=atan(c.x,c.z),n=12.,ka=(floor(a/6.2832*n)+.5)/n*6.2832;float bar=max(length(c.xz-R*vec2(sin(ka),cos(ka)))-.032,abs(c.y-1.25)-1.25);
  if(abs(rad-R)<.45||c.y>2.3)r=U(r,vec2(bar,11.));r=U(r,vec2(length(vec2(rad-R,c.y-.05))-.055,11.));r=U(r,vec2(length(vec2(rad-R,c.y-1.0))-.04,11.));r=U(r,vec2(max(rad-R-.07,abs(c.y-2.52)-.05),11.));r=U(r,vec2(max(length(c.xz)-.028,abs(c.y-4.8)-2.3),11.));}
 if(glueA>.01){vec3 q=p-GP;float an=atan(q.x,q.z);float g=length(q.xz)-glueA*(.52+.07*sin(an*3.)+.05*sin(an*5.+1.));r=U(r,vec2(smax(g*.8,abs(q.y)-.045,.05),12.));}
 if(SL.w>0.){vec3 q=p-SL.xyz;q.xy=rot(SR.x)*q.xy;q.xz=rot(SR.y)*q.xz;r=U(r,sled(q/SL.w)*vec2(SL.w,1.));}
 for(int i=0;i<6;i++)if(IT[i].y>-3.)r=U(r,item(p,i));
 return r;}
float glow(float k){return k==4.||k==7.?1.:0.;}
bool rim(float k){return k>59.5||k==8.||k==11.||k==12.;}
float refl(float k,vec3 p){return k<1.5&&length((p.xz-vec2(0,.9))/vec2(1.9,1.1))>1.?1.:0.;}
//---MAT---
vec3 bg(vec3 d){float y=d.y;vec3 s=mix(vec3(.10,.16,.34),vec3(.015,.03,.10),smoothstep(-.02,.35,y));vec3 m=normalize(vec3(-.085,.115,-1.));float a=length(d-m);s+=vec3(1.,.93,.75)*(smoothstep(.052,.048,a)*(.85+.15*noise(d*60.))+.16*exp(-a*14.));vec3 sc=d*80.;s+=step(.98,hash(floor(sc)))*smoothstep(.2,.05,length(fract(sc)-.5));return s;}
vec3 pal(int i){int k=i%5;return k==0?vec3(.90,.10,.08):k==1?vec3(.95,.45,.03):k==2?vec3(.08,.50,.95):k==3?vec3(.55,.18,.85):vec3(.08,.65,.32);}
void setMat(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 E,inout float sp,inout float gl){
 if(id<1.5){float pl=floor(p.x/.42);float s=fbm(vec3(p.x*6.+pl*7.,1.,p.z*.8+pl*3.));c=mix(vec3(.13,.06,.028),vec3(.22,.105,.045),s);c*=.35+.65*smoothstep(.0,.03,abs(fract(p.x/.42)-.5)*-.42+.21);sp=.6;
  vec2 rg=(p.xz-vec2(0,.9))/vec2(1.9,1.1);float l=length(rg);if(l<1.){c=l>.94?vec3(.75,.50,.12):l>.80?vec3(.42,.04,.05):l>.74?vec3(.75,.50,.12):vec3(.04,.20,.11)*(.8+.4*noise(p*40.));sp=.05;}
  E+=vec3(.10,.16,.34)*night*smoothstep(.62,.5,abs(p.x+.10-.05*(p.z+2.6)))*smoothstep(2.2,.2,abs(p.z-.2))*.35;}
 else if(id<2.5){float y=p.y;if(y<.98){vec2 g=abs(fract(vec2(p.x+p.z,y)/vec2(.5,.9)+vec2(0,.04))-.5);c=vec3(.42,.36,.30)*(.55+.45*smoothstep(.47,.44,max(g.x,g.y)));}else if(y<1.05)c=vec3(.5,.42,.34);else{c=mix(vec3(.035,.15,.16),vec3(.05,.19,.19),step(.5,fract((p.x+p.z)/.36)));vec2 g=fract(vec2(p.x+p.z,y)/.36+vec2(0,.5*step(.5,fract((p.x+p.z)/.72))))-.5;c=mix(c,vec3(.55,.42,.18),.55*smoothstep(.10,.07,abs(g.x)+abs(g.y)));}sp=.08;}
 else if(id<3.5){c=vec3(.40,.20,.085)*(.7+.5*fbm(p*8.));sp=.6;}
 else if(id<4.5){float k=floor(p.y*3.2+.5)+floor(p.x*4.)*3.;float h=fract(k*.381);vec3 b=h<.25?vec3(1.,.12,.08):h<.5?vec3(1.,.62,.12):h<.75?vec3(.08,.75,1.):vec3(.15,1.,.3);E=b*(1.2+.8*sin(T*3.14+k*2.1))*(1.-.45*night);c=b*.2;}
 else if(id<5.5){vec2 b=vec2((p.x+p.z)/.30+.5*mod(floor(p.y/.14),2.),p.y/.14);vec2 g=abs(fract(b)-.5);c=mix(vec3(.36,.10,.06),vec3(.50,.17,.09),hash(floor(b).xyx));c=mix(vec3(.45,.40,.36),c,smoothstep(.49,.44,max(g.x,g.y)));sp=.1;}
 else if(id<6.5){c=vec3(.9,.6,.15);sp=1.5;}
 else if(id<7.5){c=vec3(0);E=mix(vec3(1.,.55,.10),vec3(1.,.16,.02),sat(p.y*1.4))*.85*fire;}
 else if(id<8.5){c=vec3(.46,.28,.12)*(.85+.2*noise(p*vec3(3.,30.,3.)));sp=.08;}
 else if(id<9.5){c=vec3(.75,.85,.95);sp=1.;}
 else if(id<10.5){c=vec3(.55,.29,.09);if(noise(p*42.)>.68)c=vec3(.10,.04,.02);sp=.1;}
 else if(id<11.5){c=vec3(.38,.40,.46);sp=1.8;gl=70.;}
 else if(id<12.5){c=vec3(.28,.90,.10);E=c*.10;sp=2.4;gl=90.;}
 else if(id<13.5){c=mix(vec3(.012,.10,.045),vec3(.04,.21,.08),noise(p*14.));sp=.1;}
 else if(id<14.5)c=vec3(.85,.9,1.);
 else if(id<16.5){c=vec3(1.,.65,.1);E=vec3(1.,.6,.12)*1.1;}
 else if(id<17.5)c=vec3(.75,.04,.05);
 else if(id>59.5){int i=int(id-59.5);c=pal(i);vec3 q=p-IT[i].xyz;vec3 R=IR[i];q.xy=rot(R.x)*q.xy;q.xz=rot(R.y)*q.xz;q/=IT[i].w;if(min(abs(q.x),abs(q.z))<.13)c=vec3(.95,.9,.75);}}
