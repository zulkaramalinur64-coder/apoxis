#define STOP 5.2
uniform int scn; uniform vec4 op; uniform float gl0,crk,cage,trap,camY,key,sunk,chestO,scroll,light; uniform vec3 KP; uniform vec4 GC[8]; uniform vec3 HG[2]; uniform float hgOn;
#define FOG0 (scn==4?9.:14.)
#define FOG1 (scn==4?.075:.04)
// 1 floor 2 wall 3 frame 4 gold 5+i door leaf 5..8 | 9 knob 10 portal glow 11 bars 12 stone step 13 cloud 14 chest 15 key 16 pillar 17 gold solid 18 box 19 sign
const float DXs[4]=float[4](-1.95,-.65,.65,1.95);
vec2 hall(vec3 p){vec2 r=vec2(p.y,1.);float wl=2.6+p.z;float x=clamp(round((p.x+1.95)/1.3),0.,3.);int k=int(x);float dx=p.x-(-1.95+1.3*x);
 vec3 q=vec3(dx,p.y,p.z+2.6);float hole=max(abs(dx)-.44,p.y-2.05);wl=max(wl,-max(hole,-(q.z+1.)));r=U(r,vec2(wl,2.));r=U(r,vec2(p.z+3.3,10.));
 float fr=max(box(q-vec3(0,1.07,.04),vec3(.54,1.12,.09)),-box(q-vec3(0,1.0,0),vec3(.44,1.05,.4)));r=U(r,vec2(fr,3.));
 r=U(r,vec2(box(q-vec3(0,2.52,.08),vec3(.50,.17,.04))-.02,19.));
 float o=op[k];vec3 e=q-vec3(-.44,0,.04);e.xz=rot(-o*1.75)*e.xz;float d=box(e-vec3(.44,1.02,0),vec3(.432,1.02,.035));vec3 w=e-vec3(.44,1.02,.04);w.y=abs(w.y)-.48;d=max(d,-box(w,vec3(.28,.34,.018)));r=U(r,vec2(d*.9,5.+x));r=U(r,vec2(length(e-vec3(.76,1.0,.08))-.05,9.));
 float cx=abs(abs(p.x)-1.3);if(abs(p.x)>.65){vec3 c=vec3(cx,p.y,p.z+2.38);r=U(r,vec2(length(c.xz)-.12,16.));}else r=U(r,vec2(length(vec2(p.x,p.z+2.38))-.12,16.));
 r=U(r,vec2(box(p-vec3(0,3.02,-2.40),vec3(5.,.10,.22)),16.));return r;}
vec2 chest(vec3 p,float s){p/=s;float b=box(p-vec3(0,.28,0),vec3(.50,.27,.32))-.02;b=max(b,-box(p-vec3(0,.42,0),vec3(.44,.25,.26)));vec2 r=vec2(b,14.);vec3 h=p-vec3(0,.57,-.34);h.yz=rot(-chestO*1.9)*h.yz;float l=max(length(vec2(h.y*1.25,h.z-.34))-.36,max(-h.y,abs(h.x)-.52));l=max(l,-max(length(vec2(h.y*1.25,h.z-.34))-.29,abs(h.x)-.45));r=U(r,vec2(l*.8,14.));r=U(r,vec2(length(vec3(h.x,h.y+.02,h.z-.70))-.075,9.));return r*vec2(s,1.);}
float pile(vec3 p,float R,float H){float d=length(p/vec3(R,H,R))-1.;d*=min(R,H)*.8;if(d>.15)return d;vec3 c=vec3(.17,.075,.17);vec3 i=floor(p/c);vec3 f=(fract(p/c)-.5)*c;float a=hash(i)*6.28;f.xy=rot(sin(a)*.6)*f.xy;f.yz=rot(cos(a)*.6)*f.yz;float coin=max(length(f.xz)-.075,abs(f.y)-.018);return min(d+.05,max(d-.02,coin*.6));}
vec2 keyS(vec3 p,float s){p=(p-KP)/s;p.xz=rot(T*1.6)*p.xz;float d=length(vec2(length(p.xy-vec2(0,.42))-.20,p.z))-.055;d=min(d,length(vec2(length(p.xy-vec2(0,.42))-.0,p.z))-.0+1.);d=min(d,cap(p,vec3(0,.2,0),vec3(0,-.55,0),.05,.05));d=min(d,box(p-vec3(.13,-.46,0),vec3(.11,.045,.035))-.01);d=min(d,box(p-vec3(.11,-.28,0),vec3(.09,.045,.035))-.01);return vec2(d*s,15.);}
vec2 setMap(vec3 p){vec2 r;
 if(scn==0)r=hall(p);
 else if(scn==1){ // gold island above an abyss; crk opens the floor
  vec3 q=p;float g=crk;float isl=length(vec3(q.x/1.7,(q.y+.30)/1.35,(q.z+.2)/1.3))-1.;isl=max(isl*.75,q.y);float cut=abs(q.x+.12*sin(q.z*7.)+.07*sin(q.z*17.))-g;r=vec2(max(isl,-cut),12.);
  if(sunk<.99){vec3 t=q-vec3(.80,-sunk*5.,-.35);r=U(r,vec2(pile(t,1.0,.85),4.));r=U(r,chest(t-vec3(-1.55,.02,-.05),.9));}
  float b=1e9;for(int i=0;i<4;i++){float a=float(i);vec3 c=q-vec3(-3.+2.*a,-2.6-.5*sin(a*3.),-2.5+sin(a*5.));b=min(b,length(c*vec3(.6,1.2,.8))-.9);}r=U(r,vec2(b,13.));}
 else if(scn==2){r=vec2(p.y,1.);r=U(r,vec2(p.z+3.2,2.));r=U(r,chest(p-vec3(0,0,-.35),1.05));r=U(r,vec2(pile(p-vec3(0,.42,-.30),.42,.40),4.));
  vec3 c=p-vec3(0,cage,.1);float R=1.45;float rad=length(c.xz);float a=atan(c.x,c.z);float n=14.;float ka=(floor(a/6.2832*n)+.5)/n*6.2832;float bar=max(length(c.xz-R*vec2(sin(ka),cos(ka)))-.035,abs(c.y-1.35)-1.35);
  if(abs(rad-R)<.5||c.y>2.4)r=U(r,vec2(bar,11.));r=U(r,vec2(length(vec2(rad-R,c.y-.05))-.06,11.));r=U(r,vec2(length(vec2(rad-R,c.y-1.35))-.045,11.));r=U(r,vec2(max(rad-R-.08,abs(c.y-2.72)-.05),11.));r=U(r,vec2(max(length(c.xz)-.03,abs(c.y-5.)-2.3),11.));}
 else if(scn==3){r=vec2(p.y,1.);r=U(r,vec2(p.z+3.2,2.));vec3 q=p-vec3(0,0,-.2);float s=1.05;r=U(r,vec2(box(q-vec3(0,.35,0),vec3(.42,.35,.42))-.03,18.));vec3 l=q-vec3(-.45,.76,0);l.xy=rot(trap*1.9)*l.xy;r=U(r,vec2(box(l-vec3(.45,.04,0),vec3(.47,.06,.47))-.03,18.));
  if(trap>.02){r=U(r,vec2((length(q-vec3(.06*sin(T*9.)*trap,.72+.42*trap,0))-.13)*.8,6.));float y=q.y-.70;r=U(r,vec2(max(length(q.xz+.03*vec2(sin(y*50.),cos(y*50.)))-.045,abs(y-.20*trap)-.20*trap)*.6,11.));}}
 else if(scn==4){ // endless stairs, climb toward -z ; step .32 high .55 deep
  float k=floor(-p.z/.55);float d=1e9;for(int i=-1;i<=1;i++){float j=k+float(i);vec3 c=p-vec3(0,j*.32+.16-.20,-(j+.5)*.55);d=min(d,box(c,vec3(1.25,.18,.27))-.015);}r=vec2(d*.92,12.);
  vec3 c=p;c.y-=-p.z*.32/.55;float sl=.86;float rl=max(length(vec2(abs(p.x)-1.32,c.y-.30))-.10,-1.);r=U(r,vec2(rl*sl*.9,17.));
  vec3 q=p;float zc=round(p.z/2.75)*2.75;q.z-=zc;q.y-=-zc*.32/.55;q.x=abs(q.x)-1.42;r=U(r,vec2(box(q-vec3(0,.35,0),vec3(.11,.75,.11))*.9,16.));r=U(r,vec2((length(q-vec3(0,1.22,0))-.13)*.9,10.));
  if(p.y<-p.z*.58+.3){vec3 b=p;b.y+=p.z*.58;float cl=1e9;vec3 id=vec3(sign(b.x)*3.2,-1.6,round(b.z/3.)*3.);cl=length((b-id)*vec3(.7,1.,.6))-1.0-.25*noise(p*1.3);r=U(r,vec2(cl*.7,13.));}}
 else{ // summit: round podium, key, gold stairs, 4 mini doors behind
  float rad=length(p.xz);r=vec2(max(rad-2.6,abs(p.y+.15)-.15)-.02,12.);r=U(r,vec2(length(vec2(rad-2.6,p.y))-.07,17.));
  r=U(r,vec2(max(length(p.xz-vec2(0,-.55))-.42+.10*smoothstep(.1,.5,p.y)*smoothstep(1.,.5,p.y),abs(p.y-.45)-.45)-.03,16.));
  float b=1e9;for(int i=0;i<5;i++){float a=float(i);b=min(b,length((p-vec3(-4.4+2.2*a,-1.7-.4*sin(a*4.),-3.+1.2*cos(a*2.)))*vec3(.6,1.1,.8))-1.);}r=U(r,vec2(b,13.));}
 if(key>.01)r=U(r,keyS(p,key));
 for(int i=0;i<8;i++)if(GC[i].w>0.){vec3 q=p-GC[i].xyz;float b=length(q)-GC[i].w;if(b>.1)r=U(r,vec2(b,4.));else{q.xy=rot(T*7.+float(i))*q.xy;q.yz=rot(T*5.+float(i))*q.yz;r=U(r,vec2(max(length(q.xz)-GC[i].w,abs(q.y)-GC[i].w*.22)*.9,4.));}}
 return r;}
float glow(float k){return k==10.&&scn==4?.76:0.;}
bool rim(float k){return k==15.||k==4.||k==14.||k==17.||k==18.||k==11.;}
float refl(float k,vec3 p){return k<1.5?1.:0.;}
//---MAT---
vec3 dcol(int i){return i==0?vec3(1.,.55,.03):i==1?vec3(.95,.08,.10):i==2?vec3(.15,.75,.12):vec3(.10,.22,.42);}
vec3 bg(vec3 d){if(scn>=4){float y=d.y+(scn==4?.05:.0);vec3 a=vec3(.02,.05,.17),b=vec3(.30,.13,.32),c=vec3(1.,.42,.14);vec3 s=mix(c,b,smoothstep(-.25,.10,y));s=mix(s,a,smoothstep(.05,.6,y));s*=mix(.55,1.35,light);float cf=fbm(vec3(d.x*3.,d.y*9.,d.z*3.)+vec3(T*.05,0,0));s=mix(s,mix(vec3(.16,.10,.26),vec3(1.,.72,.62),light),smoothstep(.42,.62,cf)*.6);vec3 g=floor(d*90.);s+=step(.997,hash(g))*smoothstep(.1,.5,y)*(1.-light)*.9;return s;}
 if(scn==1)return mix(vec3(.10,.03,.02),vec3(.03,.02,.07),smoothstep(-.4,.4,d.y));return vec3(.012,.012,.02);}
void setMat(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 E,inout float sp,inout float gl){
 if(id<1.5){vec2 g=abs(fract(p.xz/.9)-.5);vec2 k=floor(p.xz/.9);float m=mod(k.x+k.y,2.);c=mix(vec3(.05,.055,.085),vec3(.16,.16,.20),m);c+=.05*smoothstep(.03,.0,abs(fbm(p*2.+k.xyx)-.45));c*=.4+.6*smoothstep(.5,.485,max(g.x,g.y));sp=1.2;
  if(scn==0){float l=smoothstep(2.4,.0,length((p.xz-vec2(0,.6))/vec2(1.3,1.)));c*=1.+.6*l;for(int i=0;i<4;i++){float o=op[i];E+=o*(i==3?vec3(.4,.6,1.):vec3(1.,.62,.15))*.35*smoothstep(.55+.12*(p.z+2.6),.2,abs(p.x-DXs[i]))*smoothstep(1.6,-2.4,p.z);}}}
 else if(id<2.5){vec2 b=vec2(p.x/.9+.5*mod(floor(p.y/.42),2.),p.y/.42);vec2 g=abs(fract(b)-.5);c=vec3(.10,.095,.155)*(.7+.5*hash(floor(b).xyx+3.));c*=.45+.55*smoothstep(.0,.05,min((.5-g.x)*2.,.5-g.y));sp=.12;}
 else if(id<3.5){c=vec3(.75,.48,.12);sp=1.4;gl=60.;}
 else if(id<4.5||(id>16.5&&id<17.5)){c=vec3(1.,.62,.10);E=vec3(1.,.42,.04)*.10;sp=2.;gl=50.;}
 else if(id<8.5){int i=int(id-4.5);c=dcol(i)*(i==3?.9:.75);sp=.7;if(i==3){float f=fbm(p*vec3(9.,2.,9.));c*=.5+.8*f;}}
 else if(id<9.5){c=vec3(1.,.72,.2);sp=2.;}
 else if(id<10.5){if(scn==4){c=vec3(1.,.8,.4);E=vec3(1.,.62,.22)*1.1;}else{int k=int(clamp(round((p.x+1.95)/1.3),0.,3.));float ed=smoothstep(.46,.1,abs(p.x-DXs[k]));vec3 g=k==3?mix(vec3(.10,.16,.35),vec3(.35,.5,.9),sat(p.y*.5)):vec3(1.,.56,.10)*(.55+.55*ed+.12*sin(T*6.+p.y*4.));c=vec3(0);E=g*op[k]*1.3;if(k==3&&fract(p.y*3.)<.12)E*=.35;}}
 else if(id<11.5){c=vec3(.38,.40,.46);sp=1.8;gl=70.;}
 else if(id<12.5){float f=fbm(p*3.);c=mix(vec3(.26,.27,.36),vec3(.46,.45,.52),f)*(n.y>.6?1.15:.75);sp=.15;if(scn==1){c=mix(vec3(.20,.11,.08),vec3(.34,.20,.13),f);if(crk>.001)E=vec3(1.,.25,.02)*smoothstep(.12,.0,abs(p.x+.12*sin(p.z*7.)+.07*sin(p.z*17.))-crk)*1.0;}}
 else if(id<13.5){c=scn==1?vec3(.30,.12,.10):vec3(.95,.80,.85)*mix(.28,1.,light);E=scn==1?vec3(.10,.02,.01):mix(vec3(.03,.03,.08),vec3(.42,.20,.16),light);sp=0.;}
 else if(id<14.5){c=vec3(.42,.17,.05)*(.7+.5*fbm(p*vec3(3.,14.,14.)));sp=.6;float x=abs(fract(p.x*1.9+.5)-.5);if(x<.07){c=vec3(1.,.66,.15);sp=1.6;}}
 else if(id<15.5){c=vec3(1.,.56,.05);E=vec3(1.,.42,.03)*.20;sp=2.5;gl=60.;}
 else if(id<16.5){c=vec3(.62,.60,.66)*(.85+.2*fbm(p*5.));sp=.4;}
 else if(id<18.5){vec3 q=p;c=vec3(.10,.60,.14);if(min(abs(q.x),abs(q.z+.2))<.09)c=vec3(1.,.72,.15);sp=.8;}
 else {c=vec3(.04,.04,.06);sp=.4;}}
