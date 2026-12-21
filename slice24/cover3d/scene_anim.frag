precision highp float;
uniform vec2 res; uniform vec2 off; uniform float idpass;
uniform float sway,rel,pzY,pzS,lilY,kick,look,jaw,bob,wag; // animation state, see anim.js
vec3 H3(vec3 a,vec3 b){return mix(a,b,rel);}
vec3 shB(vec3 p){p.x-=(sway-.03*rel)*smoothstep(0.,2.5,p.y);return p;}
vec3 shL(vec3 p){p.y-=lilY;p.x-=(sway*(1.-rel)+.02*rel)*smoothstep(0.,2.5,p.y)+kick*smoothstep(1.2,.3,p.y);return p;}
vec3 shP(vec3 p){p.x-=sway*(1.-rel)*smoothstep(0.,2.5,p.y);vec3 c=vec3(.12*rel,1.02-.10*rel,.62*rel);p-=vec3(0,pzY,0);if(pzS<1.)p=(p-c)/pzS+vec3(0,1.02,0);else p.z-=.62*rel;return p;}
#define sat(x) clamp(x,0.,1.)
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.5+noise(p*2.1)*.25+noise(p*4.3)*.125+noise(p*8.7)*.0625;}

// ids: 1 floor 2 stairs 3 bigbro 4 lilbro 5 gold band 6 teal band 7 cheese 8 crust 9 pepperoni 10 dog 11 dog brown 12 nose/eye 13 collar 14 tongue 15 basil
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
const vec3 HB=vec3(-1.30,2.12,.05), HL=vec3(1.24,2.13,.08);
vec3 headL(vec3 p,vec3 h,float yaw,float roll){p-=h;p.xy=rot(roll)*p.xy;p.xz=rot(yaw)*p.xz;return p;}
vec3 pit(vec3 q){q.yz=rot(look)*q.yz;return q;}
vec3 bbh(vec3 p){return pit(headL(p,HB,.62,-.12));} 
vec3 lbh(vec3 p){return pit(headL(p,HL,-.62,.10));} 
float band(vec3 q,float r){q.yz=rot(-.10)*q.yz;float s=abs(length(q)-r)-.022;return smax(s,abs(q.y-r*.40)-r*.15,.03);}
float ribbon(vec3 p,vec3 a,vec3 b,vec3 c,float w){ // flat bent strip
 float d=1e5;vec3 pr=a;for(int i=1;i<=6;i++){float t=float(i)/6.;vec3 q=mix(mix(a,b,t),mix(b,c,t),t);
  vec3 ba=q-pr,pa=p-pr;float h=sat(dot(pa,ba)/dot(ba,ba));vec3 e=pa-ba*h;vec3 dir=normalize(ba);vec3 up=normalize(cross(dir,vec3(0,0,1)));
  float u=dot(e,up),z=dot(e,vec3(0,0,1)),l=dot(e,dir);float ww=w*(.55+.6*(t-(1.-h)/6.));
  vec3 g=vec3(max(abs(u)-ww,0.),max(abs(z)-.008,0.),l);d=min(d,length(g)-.012);pr=q;}return d;}
float fist(vec3 p,vec3 c,vec3 dir,float r){float d=length(p-c)-r;vec3 q=p-c;
 for(int i=0;i<4;i++){float f=(float(i)-1.5)*r*.52;d=smin(d,cap(q,vec3(f,-r*.15,r*.75),vec3(f,r*.6,r*.6),r*.33,r*.3),.025);}return d;}
float big(vec3 p){ if(length(p-vec3(-1.2,1.2,.1))>1.9)return length(p-vec3(-1.2,1.2,.1))-1.7;
 float t=cap(p,vec3(-1.36,.98,0),vec3(-1.33,1.50,.02),.165,.205);
 t=smin(t,cap(p,vec3(-1.33,1.6,.02),vec3(-1.31,1.85,.04),.10,.09),.12);
 // legs: front braced, back bent
 t=smin(t,cap(p,vec3(-1.30,.92,.08),vec3(-.93,.58,.18),.135,.115),.09);t=smin(t,cap(p,vec3(-.93,.58,.18),vec3(-.84,.14,.2),.112,.09),.05);
 t=smin(t,ell(p-vec3(-.74,.085,.24),vec3(.215,.10,.125)),.07);
 t=smin(t,cap(p,vec3(-1.40,.92,-.08),vec3(-1.45,.52,-.12),.135,.115),.09);t=smin(t,cap(p,vec3(-1.45,.52,-.12),vec3(-1.66,.14,-.12),.112,.09),.05);
 t=smin(t,ell(p-vec3(-1.58,.085,-.06),vec3(.21,.10,.125)),.07);
 // arms
 t=smin(t,cap(p,vec3(-1.25,1.57,.2),H3(vec3(-.93,1.62,.36),vec3(-1.02,1.22,.40)),.095,.085),.09);t=smin(t,cap(p,H3(vec3(-.93,1.62,.36),vec3(-1.02,1.22,.40)),H3(vec3(-.74,2.23,.24),vec3(-.76,1.36,.52)),.085,.075),.05);
 t=smin(t,fist(p,H3(vec3(-.72,2.36,.20),vec3(-.70,1.45,.54)),vec3(0,1,0),.118),.05);
 t=smin(t,cap(p,vec3(-1.25,1.57,-.15),H3(vec3(-.80,1.72,-.25),vec3(-1.02,1.22,-.28)),.095,.085),.08);t=smin(t,cap(p,H3(vec3(-.80,1.72,-.25),vec3(-1.02,1.22,-.28)),H3(vec3(-.52,2.28,-.18),vec3(-.80,1.40,-.30)),.085,.075),.05);
 return min(t,length(p-HB)-.40);}
float lil(vec3 p){ if(length(p-vec3(1.2,1.5,.1))>1.6)return length(p-vec3(1.2,1.5,.1))-1.4;
 float t=cap(p,vec3(1.36,1.12,0),vec3(1.26,1.55,.02),.14,.165);
 t=smin(t,cap(p,vec3(1.26,1.62,.02),vec3(1.24,1.85,.05),.09,.08),.1);
 t=smin(t,cap(p,vec3(1.32,1.06,.08),vec3(.98,.86,.2),.115,.098),.08);t=smin(t,cap(p,vec3(.98,.86,.2),vec3(1.12,.50,.2),.095,.078),.05);
 t=smin(t,ell((p-vec3(1.03,.42,.24)),vec3(.175,.085,.105)),.06);
 t=smin(t,cap(p,vec3(1.40,1.06,-.06),vec3(1.62,.78,-.02),.115,.098),.08);t=smin(t,cap(p,vec3(1.62,.78,-.02),vec3(1.60,.42,-.12),.095,.078),.05);
 t=smin(t,ell((p-vec3(1.54,.32,-.08)),vec3(.17,.085,.105)),.06);
 t=smin(t,cap(p,vec3(1.18,1.58,.18),H3(vec3(.90,1.80,.34),vec3(1.00,1.25,.36)),.082,.074),.08);t=smin(t,cap(p,H3(vec3(.90,1.80,.34),vec3(1.00,1.25,.36)),H3(vec3(.76,2.27,.24),vec3(.78,1.38,.46)),.074,.066),.05);
 t=smin(t,fist(p,H3(vec3(.74,2.38,.20),vec3(.72,1.47,.48)),vec3(0,1,0),.105),.045);
 t=smin(t,cap(p,vec3(1.18,1.58,-.12),H3(vec3(.84,1.85,-.25),vec3(1.00,1.25,-.26)),.082,.074),.08);t=smin(t,cap(p,H3(vec3(.84,1.85,-.25),vec3(1.00,1.25,-.26)),H3(vec3(.55,2.3,-.18),vec3(.80,1.42,-.28)),.074,.066),.05);
 return min(t,length(p-HL)-.35);}
vec3 pz(vec3 p){p-=vec3(0,2.50,.02);p.xy=rot(.03)*p.xy;p.yz=rot(.10)*p.yz;return p;}
float tri(vec2 p,vec2 q){p.x=abs(p.x);vec2 a=p-q*sat(dot(p,q)/dot(q,q)),b=p-q*vec2(sat(p.x/q.x),1.);float s=-sign(q.y);
 vec2 d=min(vec2(dot(a,a),s*(p.x*q.y-p.y*q.x)),vec2(dot(b,b),s*(p.y-q.y)));return -sqrt(d.x)*sign(d.y);}
vec2 pep(int i){if(i==0)return vec2(-.38,-.27);if(i==1)return vec2(.30,-.30);if(i==2)return vec2(-.04,-.62);if(i==3)return vec2(.03,-.12);return vec2(.06,-.98);}
vec2 pizza(vec3 p){ if(length(p-vec3(0,2.,0))>1.35)return vec2(length(p-vec3(0,2.,0))-1.15,7.);
 vec3 q=pz(p);float n=noise(q*7.);
 float ar=q.y-.06*(1.-q.x*q.x*1.4);
 float t2=tri(vec2(q.x,q.y+1.36),vec2(.80,1.32));
 float base=smax(t2-.02,abs(q.z+.05)-.05,.05)-.015;
 float ch=smax(t2+.015+.03*sin(q.y*17.+q.x*5.),abs(q.z-.05)-(.055+.035*n),.07)-.02;
 // drips
 ch=smin(ch,cap(q,vec3(-.44,-.70,.06),vec3(-.46,-.95,.07),.05,.026),.10);ch=smin(ch,length(q-vec3(-.46,-.96,.07))-.042,.05);
 ch=smin(ch,cap(q,vec3(.38,-.80,.06),vec3(.40,-1.16,.07),.05,.022),.10);ch=smin(ch,length(q-vec3(.40,-1.17,.07))-.042,.05);
 ch=smin(ch,cap(q,vec3(.60,-.42,.06),vec3(.62,-.60,.07),.04,.024),.09);ch=smin(ch,length(q-vec3(.62,-.61,.07))-.034,.04);
 ch=smin(ch,cap(q,vec3(0,-1.28,.05),vec3(.0,-1.52,.07),.05,.018),.10);ch=smin(ch,length(q-vec3(.0,-1.54,.07))-.036,.05);
 vec2 r=vec2(ch,7.);r=U(r,vec2(base,8.));
 vec3 c=q;c.y-=.05*(1.-c.x*c.x*1.3);float cr=cap(c,vec3(-.80,.0,.02),vec3(.80,.0,.02),.135,.135)-.035*fbm(q*5.)-.012*noise(q*20.);
 r=U(r,vec2(cr*.85,8.));
 for(int i=0;i<5;i++){vec3 e=q-vec3(pep(i),.125);float rr=i==4?.115:.165;float l=length(e.xy);
  float d=smax(l-rr,abs(e.z-.25*l*l)-.022,.02)-.008;r=U(r,vec2(d,9.));}
 {vec3 e=q-vec3(-.12,-.40,.16);e.xy=rot(.7)*e.xy;r=U(r,vec2(ell(e-vec3(0,0,.3*e.x*e.x),vec3(.115,.055,.018))*.7,15.));
  e=q-vec3(.20,-.72,.15);e.xy=rot(-.5)*e.xy;r=U(r,vec2(ell(e-vec3(0,0,.3*e.x*e.x),vec3(.095,.048,.018))*.7,15.));
  e=q-vec3(.46,-.10,.15);e.xy=rot(2.2)*e.xy;r=U(r,vec2(ell(e-vec3(0,0,.3*e.x*e.x),vec3(.10,.05,.018))*.7,15.));}
 return r;}
const vec3 DO=vec3(-.05,0,.62);
vec2 dog(vec3 p){ p-=DO; if(length(p-vec3(-.1,.4,0))>.95)return vec2(length(p-vec3(-.1,.4,0))-.75,10.);
 float t=cap(p,vec3(-.26,.20,0),vec3(-.06,.44,0),.185,.14);
 vec3 s=p;s.z=abs(s.z);
 t=smin(t,ell(s-vec3(-.22,.15,.12),vec3(.19,.155,.10)),.05);t=smin(t,ell(s-vec3(-.07,.045,.17),vec3(.12,.05,.06)),.04);
 t=smin(t,cap(s,vec3(.0,.40,.075),vec3(.05,.06,.085),.068,.05),.05);t=smin(t,ell(s-vec3(.085,.04,.085),vec3(.085,.042,.055)),.03);
 t=smin(t,cap(p,vec3(-.42,.10,0),vec3(-.52,.24,.05+wag*.4),.05,.04),.05);t=smin(t,cap(p,vec3(-.52,.24,.05+wag*.4),vec3(-.50+abs(wag)*.15,.42,.08+wag),.04,.025),.05);
 t=smin(t,cap(p,vec3(-.04,.48,0),vec3(-.02,.62,0),.12,.12),.06);
 vec3 h=p-vec3(-.02,.76+bob,0);h.xy=rot(.80-.55*rel*step(pzS,.02)-bob*2.)*h.xy; // look up (local +x = muzzle)
 vec3 hs=h;hs.z=abs(hs.z);
 float hd=ell(h,vec3(.205,.19,.185));
 hd=smin(hd,cap(h,vec3(.12,-.02,0),vec3(.29,-.015,0),.10,.078),.07);
 float jaw=cap(h,vec3(.08,-.11,0),vec3(.215,-.12-.075*jaw,0),.055,.045);hd=smin(hd,jaw,.03);
 t=smin(t,hd,.05);vec2 r=vec2(t,10.);
 r=U(r,vec2(cap(h,vec3(.09,-.10,0),vec3(.255,-.10-.05*jaw,0),.032,.03),14.));
 vec3 e=hs-vec3(-.07,.03,.18);e.xy=rot(-.55)*e.xy;r=U(r,vec2(ell(e-vec3(-.05,-.10,0),vec3(.085,.165,.035)),11.));
 r=U(r,vec2(ell(h-vec3(.365,.03,0),vec3(.04,.036,.045)),12.));
 r=U(r,vec2(length(hs-vec3(.135,.085,.125))-.040,12.));
 vec3 c=p-vec3(-.035,.58,0);c.xy=rot(.15)*c.xy;float col=length(vec2(length(c.xz)-.135,c.y))-.026;r=U(r,vec2(col,13.));
 return r;}
vec2 map(vec3 p){
 vec2 r=vec2(p.y,1.);
 float z=-(p.z+1.5);float i=clamp(floor(z/.62),-1.,14.);float s=1e5;
 for(int k=0;k<2;k++){float j=max(i+float(k),0.);float hh=.36*(j+1.);s=min(s,box(p-vec3(0,hh*.5,-1.5-.62*j-.31),vec3(2.3,hh*.5-.02,.29))-.02);}
 r=U(r,vec2(s*.8,2.));
 vec3 p0=p;vec3 pb=shB(p),pl=shL(p);r=U(r,vec2(big(pb)*.92,3.));r=U(r,vec2(lil(pl)*.9,4.));
 vec3 q=bbh(pb);r=U(r,vec2(band(q,.415),5.));q=lbh(pl);r=U(r,vec2(band(q,.365),6.));p=pb;
 if(length(p-vec3(-1.7,2.2,-.1))<.8){r=U(r,vec2(ribbon(p,vec3(-1.63,2.30,-.16),vec3(-1.72,2.42,-.2),vec3(-1.83,2.50,-.10),.055)*.7,5.));r=U(r,vec2(ribbon(p,vec3(-1.63,2.28,-.16),vec3(-1.80,2.22,-.15),vec3(-1.76,1.93,-.02),.055)*.7,5.));}
 p=pl;if(length(p-vec3(1.65,2.25,-.1))<.8){r=U(r,vec2(ribbon(p,vec3(1.52,2.28,-.14),vec3(1.62,2.42,-.18),vec3(1.78,2.52,-.08),.05)*.7,6.));r=U(r,vec2(ribbon(p,vec3(1.52,2.26,-.14),vec3(1.70,2.22,-.12),vec3(1.70,1.94,-.05),.05)*.7,6.));}
 if(pzS>.02){vec2 z=pizza(shP(p0));z.x*=min(pzS,1.)*.95;r=U(r,z);}r=U(r,dog(p0));return r;}
vec3 nor(vec3 p,float e){vec2 h=vec2(e,-e);return normalize(h.xyy*map(p+h.xyy).x+h.yyx*map(p+h.yyx).x+h.yxy*map(p+h.yxy).x+h.xxx*map(p+h.xxx).x);}
float shadow(vec3 o,vec3 d,float mx,float k){float r=1.,t=.04;for(int i=0;i<36;i++){float h=map(o+d*t).x;r=min(r,k*h/t);t+=clamp(h,.03,.25);if(r<.01||t>mx)break;}return sat(r);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=5;i++){float h=.05*float(i);o+=(h-map(p+n*h).x)*s;s*=.75;}return sat(1.-1.7*o);}
vec2 march(vec3 o,vec3 d,int n){float t=0.;vec2 h;for(int i=0;i<150;i++){if(i>=n)break;h=map(o+d*t);if(h.x<.0008*(1.+t*.1))return vec2(t,h.y);t+=h.x*.92;if(t>26.)break;}return vec2(-1.);}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*sat(dot(pa,ba)/dot(ba,ba)));}
vec3 face(vec3 q,float r,vec3 c,vec3 iris,float lead){ // q head local, +z = face
 if(q.z<0.)return c;vec2 u=q.xy/r;float aa=.012;
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 e=u-vec2(s*.33,.02);
  float d=length(e/vec2(.205,.25))-1.;d=max(d,(e.y-.10+s*e.x*.55*(1.-rel)-rel*.2)/.2);
  c=mix(c,vec3(.015),smoothstep(aa*6.,0.,d-.26));c=mix(c,vec3(.95),smoothstep(aa*6.,0.,d));
  vec2 g=e-vec2(lead*.055,.0);float m=smoothstep(aa*6.,0.,d);
  c=mix(c,iris,m*smoothstep(aa,0.,length(g)-.135));c=mix(c,vec3(.01),m*smoothstep(aa,0.,length(g)-.082));
  c=mix(c,vec3(2.),m*smoothstep(aa,0.,length(g-vec2(-.035,.045))-.028));
  float b=seg(u,vec2(s*.10,.13+.30*rel),vec2(s*.60,.36+.0*rel))-.072;c=mix(c,vec3(.012),smoothstep(aa,-aa,b));}
 vec3 c0=c;
 vec2 m=u-vec2(0,-.42);float w=max(abs(m.x)-.24,0.);float d=length(vec2(w,m.y+.35*m.x*m.x))-.105;
 c=mix(c,vec3(.012),smoothstep(aa,-aa,d-.04));vec3 th=vec3(.93);th*=1.-.9*smoothstep(.016,.006,abs(m.y+.35*m.x*m.x));th*=1.-.8*smoothstep(.014,.005,abs(fract(m.x/.125+.5)-.5)*.125);
 vec3 cc=mix(c,th,smoothstep(aa,-aa,d));if(rel>.5){cc=c0;float o=length((u-vec2(0,-.44))/vec2(.13,.19))-1.;cc=mix(cc,vec3(.10,.01,.01),smoothstep(.05,-.05,o));}return cc;}
#define PL vec3(sway*.8*(1.-rel),max(2.0+pzY,.9),.9+.5*rel)
vec3 bg(vec3 d){float c=.5+.5*sin(d.x*70.);return vec3(.010,.011,.017)*(.5+.7*c);}
vec3 shade(vec3 o,vec3 d,float t,float id,bool hi){
 vec3 p=o+d*t;vec3 n=nor(p,.0012);vec3 c=vec3(.9);float gl=48.,sp=.5,em=0.,sss=0.;vec3 E=vec3(0);
 if(id<1.5){float s=fbm(p*3.);c=vec3(.035,.035,.045)*(.6+s);n=normalize(n+vec3(noise(p*9.)-.5,0,noise(p*9.+7.)-.5)*.09);sp=.6;
   vec2 g=abs(fract(p.xz/1.1+vec2(.5,.2))-.5)*1.1;c*=smoothstep(.0,.02,min(g.x,g.y))*.7+.3;}
 else if(id<2.5){float s=fbm(p*5.);c=vec3(.10,.10,.12)*(.5+s);sp=.15;
   float j=floor((-(p.z+1.5)+.06)/.62);float hh=.36*(j+1.);float edge=smoothstep(.045,.03,abs(p.y-hh+.075))*step(.5,n.z);
   float side=smoothstep(.03,.05,abs(p.x));vec3 lc=p.x<0.?vec3(1.,.55,.08):vec3(.05,.85,.95);
   E=lc*edge*side*1.15*exp(-j*.10);E+=lc*.10*step(.5,n.y)*exp(-j*.15);}
 else if(id<3.5){c=face(bbh(shB(p)),.40,vec3(.84,.84,.86),vec3(.60,.25,.02),.9);sss=1.;}
 else if(id<4.5){c=face(lbh(shL(p)),.35,vec3(.86,.86,.88),vec3(.02,.50,.62),-.9);sss=1.;}
 else if(id<5.5){c=vec3(1.,.50,.03);E=c*.12;}
 else if(id<6.5){c=vec3(.01,.72,.78);E=c*.14;}
 else if(id<7.5){vec3 q=pz(shP(p));float m=fbm(q*6.);c=mix(vec3(1.,.60,.07),vec3(1.,.36,.02),smoothstep(.35,.65,m));c=mix(c,vec3(.75,.20,.02),.6*smoothstep(.60,.75,noise(q*11.)));E=c*vec3(1.,.7,.35)*.30;gl=70.;sp=1.1;}
 else if(id<8.5){vec3 q=pz(shP(p));float m=fbm(q*8.);c=mix(vec3(.95,.52,.15),vec3(.42,.15,.03),smoothstep(.35,.75,m+.25*n.y));E=c*vec3(1.,.6,.25)*.30;sp=.35;gl=20.;}
 else if(id<9.5){vec3 q=pz(shP(p));float l=1.;for(int i=0;i<5;i++)l=min(l,length(q.xy-pep(i))/(i==4?.115:.165));float m=noise(q*28.);c=mix(vec3(.62,.025,.012),vec3(.26,.008,.004),smoothstep(.72,1.,l));c=mix(c,vec3(.85,.16,.06),.4*smoothstep(.7,.85,m));E=c*.15;gl=60.;sp=.7;}
 else if(id<10.5){vec3 q=p-DO;c=vec3(.88,.86,.83);if(length((q-vec3(-.30,.34,.16))/vec3(.13,.11,.2))<1.)c=vec3(.42,.17,.05);
   vec3 h=q-vec3(-.02,.76+bob,0);h.xy=rot(.80-.55*rel*step(pzS,.02)-bob*2.)*h.xy;if(length((h-vec3(.10,.09,.15))/vec3(.11,.10,.12))<1.)c=vec3(.42,.17,.05);if(h.x>.06&&h.y<-.06&&h.y>-.125&&h.x<.27)c=vec3(.25,.01,.01);sss=.6;}
 else if(id<11.5)c=vec3(.38,.14,.04);
 else if(id<12.5){c=vec3(.012);gl=120.;sp=2.;}
 else if(id<13.5){c=vec3(.85,.03,.03);}
 else if(id<14.5){c=vec3(.95,.22,.25);E=c*.1;}
 else {c=vec3(.03,.24,.02);E=c*.1;sp=.7;}
 float a=ao(p,n);vec3 v=-d;
 // key (soft front-top)
 vec3 K=normalize(vec3(-.35,.85,.95));float ks=hi?shadow(p+n*.01,K,5.,9.):1.;
 float nk=dot(n,K);vec3 L=vec3(.92,.95,1.)*1.05*sat(nk*.75+.25)*mix(.35,1.,ks);
 // pizza as a light: two points, warm
 vec3 pd=PL-p;float pl=length(pd);pd/=pl;float ps=(hi&&(id<2.5))?shadow(p+n*.02,pd,pl*.5,7.):1.;
 L+=vec3(1.,.52,.14)*3.0*(.25+.75*min(pzS,1.))*sat(dot(n,pd)*.8+.2)/(1.+pl*pl*1.1)*ps;
 L+=vec3(.16,.18,.26)*(.5+.5*n.y);
 vec3 R=reflect(d,n);float f=pow(1.-sat(dot(n,v)),3.);
 vec3 col=c*L*a;
 vec3 H=normalize(K+v);col+=sp*pow(sat(dot(n,H)),gl)*ks*vec3(1.,.98,.95)*(id<2.5?.15:.55);
 H=normalize(pd+v);col+=sp*pow(sat(dot(n,H)),gl*.6)*vec3(1.,.6,.2)*(id<2.5?.3:.5)*ps;
 if(id>2.5){vec3 rl=vec3(-1.,.35,-.55),rr=vec3(1.,.35,-.55);float w=pow(1.-sat(dot(n,v)),2.2);
  col+=vec3(1.,.55,.12)*w*sat(dot(n,normalize(rl))+.15)*2.0*(sss>0.?1.:.5);col+=vec3(.05,.80,1.)*w*sat(dot(n,normalize(rr))+.15)*2.2*(sss>0.?1.:.5);}
 col+=E;float fog=exp(-max(t-9.5,0.)*.22);return mix(bg(d),col,fog);}
void main(){
 vec2 uv=(gl_FragCoord.xy+off-.5*res)/res.x; // width = 1
 vec3 ro=vec3(0,1.95,10.);vec3 ta=vec3(0,2.05,0);vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
 vec3 d=normalize(uv.x*u+uv.y*v+w*2.62);
 vec2 h=march(ro,d,150);
 if(idpass>.5){float k=h.y;gl_FragColor=vec4((k>6.5&&k<9.5)||k>14.5?1.:0.,k>2.5?1.:0.,h.x>0.?0.:1.,1.);return;}
 vec3 c=bg(d);
 if(h.x>0.){c=shade(ro,d,h.x,h.y,true);
  if(h.y<1.5){vec3 p=ro+d*h.x;vec3 n=normalize(vec3((noise(p*4.)-.5)*.018,1.,(noise(p*4.+9.)-.5)*.018));vec3 r=reflect(d,n);vec2 g=march(p+n*.02,r,110);
   float f=(.05+.28*pow(1.-sat(dot(n,-d)),4.))*exp(-g.x*.35*step(0.,g.x));vec3 rc=g.x>0.?shade(p+n*.02,r,g.x,g.y,false):bg(r);c+=rc*f;}}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 float k=h.y;float al=h.x<0.||k<2.5?0.:((k>6.5&&k<9.5)||k>14.5?1.:.5);
 gl_FragColor=vec4(pow(sat(c.x)*vec3(1,0,0)+sat(c.y)*vec3(0,1,0)+sat(c.z)*vec3(0,0,1),vec3(1./2.2)),al);}
