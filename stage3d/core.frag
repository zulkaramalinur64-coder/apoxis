#version 300 es
precision highp float; precision highp int; out vec4 O;
//SET_DEF
uniform vec2 res; uniform float T; uniform vec3 ro,ta; uniform float foc,roll;
uniform vec3 J[60]; uniform mat3 HM[4]; uniform float SC[4]; uniform vec4 BS[4]; uniform vec4 FA[4]; uniform float MO[4]; uniform vec3 BC[4]; uniform int momI; uniform float beard; uniform vec4 ST,SB; uniform float deer,lid; uniform vec4 GF,GQ;
uniform vec4 DG,DR; uniform float DH; uniform vec3 L1,C1,L2,C2; uniform vec3 KC; uniform float pre; uniform sampler2D dp;
float RAD(int c){return c==0?.40:c==1?.42:c==2?.38:.40;}
#define sat(x) clamp(x,0.,1.)
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.5+noise(p*2.1)*.25+noise(p*4.3)*.125+noise(p*8.7)*.0625;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float strip(vec3 p,vec3 a,vec3 b,float w){vec3 ba=b-a,pa=p-a;float h=sat(dot(pa,ba)/dot(ba,ba));vec3 e=pa-ba*h;return length(vec3(max(abs(e.y)-w,0.),e.x,max(abs(e.z)-.01,0.)))-.014;}
vec2 chr(vec3 p,int c){
 float b=length(p-BS[c].xyz)-BS[c].w-.3*min(ST[c],1.)*SC[c];if(b>.25)return vec2(b,20.);
 int o=c*15;float s=SC[c];
 vec3 P=J[o],C=J[o+1],H=J[o+2];float r=RAD(c)*s;
 float t=cap(p,P,C,.165*s,.205*s);t=smin(t,cap(p,C,H,.10*s,.09*s),.12*s);vec2 R;
 for(int i=0;i<2;i++){int k=i*2;
  float a=smin(cap(p,J[o+13+i],J[o+3+k],.095*s,.082*s),cap(p,J[o+3+k],J[o+4+k],.082*s,.07*s),.05*s);
  a=smin(a,length(p-J[o+4+k])-.118*s,.05*s);t=smin(t,a,.07*s);}
 if(c!=momI){for(int i=0;i<2;i++){int k=o+7+i*3;
  float l=smin(cap(p,P,J[k],.135*s,.112*s),cap(p,J[k],J[k+1],.112*s,.085*s),.05*s);
  l=smin(l,cap(p,J[k+1],J[k+2],.095*s,.10*s),.06*s);t=smin(t,l,.09*s);}}
 R=vec2(t,20.+float(c));
 vec3 q=(p-H)*HM[c];float hd=length(q)-r;R=U(R,vec2(hd,20.+float(c)));

 if(SB[c]>.01){vec3 m=vec3(abs(q.x),q.yz);float k=SB[c],bd=length((q-vec3(0,-r*(.62+.42*k),r*.42))/vec3(.88,.42+.62*k,.60))-r*.84;bd=smax(bd*.5+.006*sin(q.x*38.+q.y*14.)*sin(q.y*30.),-(length((q-vec3(0,-r*.44,r*1.05))/vec3(1.05,.62,1.))-r*.27),.04);R=U(R,vec2(bd,29.));R=U(R,vec2(cap(m,vec3(.05,-.20,1.02)*r,vec3(.44,-.36,.92)*r,.115*r,.05*r),29.));}
 if(ST[c]>1.5&&SB[c]<.01){vec3 m=vec3(abs(q.x),q.yz);R=U(R,vec2(cap(m,vec3(.05,-.18,1.0)*r,vec3(.34,-.26,.93)*r,.085*r,.035*r),26.));}
 if(ST[c]>.5){vec3 ax=normalize(C-P),rt=normalize(J[o+14]-J[o+13]),fw=normalize(cross(rt,ax));float ha=dot(p-P,ax);
  float su=cap(p,P-ax*.02*s,C,.285*s,.215*s);su=smin(su,length(p-P-ax*.16*s-fw*.06*s)-.31*s,.08*s);float co=max(su-.02*s,-(ha+.17*s));float lm=1e9,fu=1e9,bt=1e9;
  for(int i=0;i<2;i++){vec3 e=J[o+3+i*2],h=J[o+4+i*2],w=mix(e,h,.74);lm=min(lm,smin(cap(p,J[o+13+i],e,.125*s,.115*s),cap(p,e,w,.115*s,.12*s),.04*s));fu=min(fu,length(p-w)-.135*s);
   vec3 kn=J[o+7+i*3],an=J[o+8+i*3],to=J[o+9+i*3];lm=min(lm,smin(cap(p,P,kn,.165*s,.14*s),cap(p,kn,an,.14*s,.12*s),.05*s));bt=min(bt,smin(cap(p,mix(kn,an,.55),an,.135*s,.125*s),cap(p,an,to,.125*s,.12*s),.05*s));}
  co=smin(co,lm,.05*s);R=U(R,vec2(co,28.));R=U(R,vec2(bt,24.));fu=min(fu,smax(su-.055*s,abs(ha+.15*s)-.055*s,.03*s));R=U(R,vec2(fu,29.));R=U(R,vec2(smax(su-.036*s,abs(ha-.09*s)-.045*s,.01),24.));
  R=U(R,vec2(box(vec3(dot(p-P,rt),ha-.09*s,dot(p-P,fw)-.385*s),vec3(.075,.062,.02)*s)-.01,34.));
  vec3 z=q;z.yz=rot(-.10)*z.yz;R=U(R,vec2(smax(abs(length(z)-r-.03)-.045,abs(z.y-r*.44)-r*.16,.05),29.));float sw=.10*sin(T*7.+float(c));
  float ht=smin(cap(z,vec3(0,.50,0)*r,vec3(.22,1.42,-.18)*r,.88*r,.36*r),cap(z,vec3(.22,1.42,-.18)*r,vec3(.98,1.22+sw,-.25)*r,.34*r,.13*r),.12*r);R=U(R,vec2(ht*.85,28.));R=U(R,vec2(length(z-vec3(1.10,1.06+sw*1.3,-.25)*r)-.21*r,29.));}
 else if(c!=momI){vec3 z=q;z.yz=rot(-.10)*z.yz;float bd=smax(abs(length(z)-r-.015)-.022,abs(z.y-r*.42)-r*.15,.03);R=U(R,vec2(bd,30.+float(c)));
  float sg=c%2==0?-1.:1.;z.x*=sg;float w=.05*s,f=.03*sin(T*9.+float(c));vec3 k=vec3(r*.86,r*.42,-r*.42);
  float rb=min(strip(z,k,k+vec3(.17,.08+f,-.06)*s,w),strip(z,k+vec3(.17,.08+f,-.06)*s,k+vec3(.30,.17-f,-.02)*s,w*1.15));
  rb=min(rb,min(strip(z.yxz,k.yxz,(k+vec3(.09,-.17,-.03)*s).yxz,w),strip(z.yxz,(k+vec3(.09,-.17,-.03)*s).yxz,(k+vec3(.11+f,-.38,.0)*s).yxz,w*1.15)));R=U(R,vec2(rb*.8,30.+float(c)));}
 if(c==momI){ float rbz=cap(p,P-vec3(0,.72*s,0),C,.37*s,.235*s);for(int i=0;i<2;i++){int k=i*2;rbz=smin(rbz,smin(cap(p,J[o+13+i],J[o+3+k],.125*s,.12*s),cap(p,J[o+3+k],mix(J[o+3+k],J[o+4+k],.7),.12*s,.135*s),.05),.06);}
  R=U(R,vec2(rbz-.012*sin(atan(p.x-P.x,p.z-P.z)*9.)*sat((P.y+.1-p.y)*2.),25.));
  float hr=smax(length(q*vec3(1.,.98,1.))-r*1.07,q.z*.85-q.y*.62+.02*sin(q.x*30.)-r*.02,.05);hr=smin(hr,length(q-vec3(0,r*1.22,-r*.25))-r*.42,.05);R=U(R,vec2(hr-.006*sin(q.x*60.+q.y*20.),26.));
  float tie=length(vec2(length((q-vec3(0,r*.98,-r*.18)).xz)-r*.28,q.y-r*.98))-.035;R=U(R,vec2(tie,25.));}
 if(c==0&&beard>.01){float bd=length((q-vec3(0,-r*(.72+.30*beard),r*.50))/vec3(.80-.12*beard,.40+.70*beard,.50))-r*.74;bd=smax(bd*.45+.004*sin(q.x*46.+q.y*9.),-(length((q-vec3(0,-r*.42,r))/vec3(1.,.55,1.))-r*.26),.03);R=U(R,vec2(bd,27.));}
 return R;}

vec2 dog(vec3 p){vec3 g=p-DG.xyz;float bb=length(g-vec3(0,.45*DG.w,0))-.95*DG.w;if(bb>.2)return vec2(bb,50.);
 g.xy=rot(DR.y)*g.xy;g.xz=rot(DR.x)*g.xz;p=g/DG.w;float jaw=DR.z,wag=DR.w;
 float t=cap(p,vec3(-.26,.20,0),vec3(-.06,.44,0),.185,.14);vec3 s=p;s.z=abs(s.z);
 t=smin(t,cap(s,vec3(-.30,.13,.12),vec3(-.12,.15,.12),.13,.12),.05);t=smin(t,cap(s,vec3(-.12,.045,.17),vec3(.0,.045,.17),.05,.05),.04);
 t=smin(t,cap(s,vec3(.0,.40,.075),vec3(.05,.06,.085),.068,.05),.05);t=smin(t,cap(s,vec3(.05,.045,.085),vec3(.12,.045,.085),.05,.045),.03);
 t=smin(t,cap(p,vec3(-.42,.10,0),vec3(-.54,.24,.05+wag*.4),.05,.04),.05);t=smin(t,cap(p,vec3(-.54,.24,.05+wag*.4),vec3(-.52,.44,.06+wag),.04,.025),.05);t=smin(t,cap(p,vec3(-.04,.48,0),vec3(-.02,.62,0),.12,.12),.06);
 vec3 h=p-vec3(-.02,.76,0);h.xy=rot(.12)*h.xy;h.xz=rot(DH)*h.xz;vec3 hs=h;hs.z=abs(hs.z);
 float hd=length(h/vec3(1.05,1.,.97))-.19;hd=smin(hd,cap(h,vec3(.12,-.02,0),vec3(.27,-.015,0),.10,.078),.07);hd=smin(hd,cap(h,vec3(.08,-.11,0),vec3(.215,-.12-.075*jaw,0),.055,.045),.03);t=smin(t,hd,.05);vec2 r=vec2(t,50.);
 r=U(r,vec2(cap(h,vec3(.09,-.10,0),vec3(.255,-.10-.05*jaw,0),.032,.03),53.));vec3 e=hs-vec3(-.07,.03,.18);e.xy=rot(-.1)*e.xy;r=U(r,vec2(cap(e,vec3(-.03,-.02,0),vec3(-.06,-.18,.02),.06,.075)*.8,51.));
 r=U(r,vec2(length(h-vec3(.35,.03,0))-.042,52.));r=U(r,vec2(length(hs-vec3(.135,.085,.115))-.042,52.));
 if(deer>.5){vec3 a=h;a.z=abs(a.z);float an=min(cap(a,vec3(-.02,.15,.07),vec3(-.06,.36,.15),.026,.022),cap(a,vec3(-.06,.36,.15),vec3(.04,.52,.24),.022,.014));an=min(an,min(cap(a,vec3(-.045,.28,.12),vec3(.07,.37,.13),.02,.013),cap(a,vec3(-.06,.36,.15),vec3(-.16,.47,.17),.02,.012)));r=U(r,vec2(an,35.));r=U(r,vec2(length(h-vec3(.36,.035,0))-.068,53.));}
 vec3 c=p-vec3(-.035,.58,0);r=U(r,vec2(length(vec2(length(c.xz)-.135,c.y))-.026,54.));return r*vec2(DG.w,1.);}

// shared props: sleigh (faces +x), gold gift GF=(pos,half size) GQ=(yaw,roll,-,glow) with a hinged lid
vec2 sled(vec3 p){float b=length(p-vec3(0,.45,0))-1.35;if(b>.2)return vec2(b,28.);vec3 a=p;a.z=abs(a.z);float t=box(p-vec3(0,.46,0),vec3(.60,.17,.33))-.06;t=smin(t,cap(vec3(p.xy,max(abs(p.z)-.28,0.)),vec3(-.62,.5,0),vec3(-.80,1.02,0),.09,.07),.08);t=smin(t,cap(vec3(p.xy,max(abs(p.z)-.28,0.)),vec3(.58,.5,0),vec3(.84,.80,0),.08,.05),.08);t=max(t,-(box(p-vec3(0,.72,0),vec3(.52,.26,.27))-.03));vec2 r=vec2(t,28.);
 float k=min(cap(a,vec3(-.85,.06,.32),vec3(.62,.06,.32),.035,.035),cap(a,vec3(.62,.06,.32),vec3(.98,.34,.32),.035,.03));k=min(k,min(cap(a,vec3(-.45,.06,.32),vec3(-.45,.36,.30),.028,.028),cap(a,vec3(.40,.06,.32),vec3(.40,.36,.30),.028,.028)));r=U(r,vec2(k,34.));return r;}
vec2 giftS(vec3 p){vec3 q=p-GF.xyz;float s=GF.w,b=length(q)-s*(2.2+1.2*lid);if(b>.15)return vec2(b,34.);q.xy=rot(GQ.y)*q.xy;q.xz=rot(GQ.x)*q.xz;q/=s;float d=box(q-vec3(0,-.12,0),vec3(.92,.80,.92))-.06;if(lid>.01)d=max(d,-box(q-vec3(0,.3,0),vec3(.84,1.1,.84)));vec2 r=vec2(d,36.);
 vec3 l=q-vec3(0,.74,-1.02);l.yz=rot(-lid*1.9)*l.yz;r=U(r,vec2(box(l-vec3(0,.12,1.02),vec3(1.0,.12,1.0))-.05,37.));vec3 w=l-vec3(0,.42,1.02);w.x=abs(w.x);w.xy=rot(-.6)*w.xy;r=U(r,vec2(length(vec2(length(w.xy-vec2(.36,0))-.24,w.z))-.09,54.));return r*vec2(s*.9,1.);}
//SET_MAP
vec2 map(vec3 p){vec2 r=setMap(p);for(int c=0;c<4;c++)if(BS[c].w>0.)r=U(r,chr(p,c));if(DG.w>0.)r=U(r,dog(p));if(GF.w>0.)r=U(r,giftS(p));return r;}
vec3 nor(vec3 p,float e){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 h=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=h*map(p+h*e*1.7).x;}return normalize(n);}
float shadow(vec3 o,vec3 d,float mx,float k){float r=1.,t=.05;for(int i=0;i<18;i++){vec3 q=o+d*t;if(q.y>STOP)break;float h=map(q).x;r=min(r,k*h/t);t+=clamp(h*1.1,.05,.8);if(r<.01||t>mx)break;}return sat(r);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=3;i++){float h=.08*float(i);o+=(h-map(p+n*h).x)*s;s*=.75;}return sat(1.-1.8*o);}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*sat(dot(pa,ba)/dot(ba,ba)));}
// FA: gaze x, gaze y, anger(-1..1), openness; MO: 0 smirk 1 teeth 2 O 3 happy 4 flat
vec3 face(vec3 q,float r,vec3 c,vec3 iris,vec4 f,float mo){ if(q.z<0.)return c;vec2 u=q.xy/r;float aa=.012;
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 e=u-vec2(s*.32,.0);vec2 sz=vec2(.20,.25*max(f.w,.06));float d=(length(e/sz)-1.)*min(sz.x,sz.y);
  if(f.z>0.)d=max(d,e.y-.12+s*e.x*-.55*f.z-(1.-f.z)*.15);
  c=mix(c,vec3(.012),smoothstep(aa,-aa,d-.030));c=mix(c,vec3(.95),smoothstep(aa,-aa,d));vec2 g=e-f.xy*vec2(.08,.09);float m=smoothstep(aa,-aa,d);
  c=mix(c,iris,m*smoothstep(aa,-aa,length(g)-.130));c=mix(c,vec3(.01),m*smoothstep(aa,-aa,length(g)-.080));c=mix(c,vec3(1.8),m*smoothstep(aa,-aa,length(g-vec2(-.035,.045))-.028));
  float up=.10*(f.w-1.)+.08*max(-f.z,0.);float b=seg(u,vec2(s*.10,.27-.15*f.z+up),vec2(s*.56,.31+.05*f.z+up))-.055;c=mix(c,vec3(.012),smoothstep(aa,-aa,b));}
 vec2 m=u-vec2(0,-.46);
 if(mo<.5){float d=max(abs(m.y-.9*m.x*m.x-.08*m.x+.05)-.026,abs(m.x)-.26);c=mix(c,vec3(.012),smoothstep(aa,-aa,d));}
 else if(mo<1.5){float w=max(abs(m.x)-.24,0.);float d=length(vec2(w,m.y+.35*m.x*m.x))-.105;c=mix(c,vec3(.012),smoothstep(aa,-aa,d-.04));vec3 th=vec3(.93);th*=1.-.9*smoothstep(.016,.006,abs(m.y+.35*m.x*m.x));th*=1.-.8*smoothstep(.014,.005,abs(fract(m.x/.125+.5)-.5)*.125);c=mix(c,th,smoothstep(aa,-aa,d));}
 else if(mo<2.5){float d=(length(m/vec2(.145,.20))-1.)*.145;c=mix(c,vec3(.02,.005,.005),smoothstep(aa,-aa,d));c=mix(c,vec3(.75,.12,.12),smoothstep(aa,-aa,max(d+.025,(length(m+vec2(0,.16))-.12))));}
 else if(mo<3.5){float d=max((length((m-vec2(0,.10))/vec2(.30,.29))-1.)*.29,m.y-.10);c=mix(c,vec3(.02,.004,.004),smoothstep(aa,-aa,d-.02));c=mix(c,vec3(.75,.12,.12),smoothstep(aa,-aa,max(d+.02,length(m+vec2(0,.17))-.13)));c=mix(c,vec3(.95),smoothstep(aa,-aa,max(d+.012,.04-m.y)));}
 else {float d=max(abs(m.y+.02*sin(m.x*30.))-.026,abs(m.x)-.17);c=mix(c,vec3(.012),smoothstep(aa,-aa,d));}
 vec2 ck=vec2(abs(u.x)-.52,u.y+.24);c=mix(c,vec3(.95,.45,.42),.35*smoothstep(.13,.03,length(ck*vec2(1.,1.5))));return c;}

//SET_MAT
vec3 shade(vec3 o,vec3 d,float t,float id,bool hi){
 vec3 p=o+d*t;vec3 n=nor(p,.0013);vec3 c=vec3(.9),E=vec3(0);float gl=48.,sp=.5;bool ch=id>19.5&&id<55.;
 if(id>19.5&&id<23.5){int k=int(id-19.5);c=vec3(.84,.84,.86);vec3 h=J[k*15+2];float r=RAD(k)*SC[k];if(length(p-h)<r*1.02){vec3 q=(p-h)*HM[k];vec3 ir=k==momI?vec3(.18,.40,.10):BC[k]*vec3(.60,.55,.6);c=face(q,r,c,ir,FA[k],MO[k]);}}
 else if(id>29.5&&id<33.5){c=BC[int(id-29.5)];E=c*.11;}
 else if(id>24.5&&id<25.5){c=vec3(.90,.16,.40);sp=.15;if(length(vec2(fract(p.x*7.+floor(p.y*7.)*.5)-.5,fract(p.y*7.)-.5))<.16)c=vec3(.95,.75,.82);}
 else if(id>23.5&&id<24.5){c=vec3(.035,.032,.04);sp=1.1;}
 else if(id>27.5&&id<28.5){c=vec3(.80,.025,.035);sp=.28;E=c*.05;}
 else if(id>28.5&&id<29.5){c=vec3(.92,.91,.90)*(.86+.2*noise(p*34.));sp=.05;}
 else if(id>33.5&&id<34.5){c=vec3(1.,.58,.08);E=vec3(1.,.42,.04)*.10;sp=2.2;}
 else if(id>34.5&&id<35.5){c=vec3(.55,.36,.18);}
 else if(id>35.5&&id<37.5){vec3 q=p-GF.xyz;q.xy=rot(GQ.y)*q.xy;q.xz=rot(GQ.x)*q.xz;q/=GF.w;bool rb=id<36.5?min(abs(q.x),abs(q.z))<.17:(lid<.01?min(abs(q.x),abs(q.z))<.17:abs(q.x)<.17);c=rb?vec3(.75,.02,.04):vec3(.95,.40,.015);E=c*(.06+.16*GQ.w);sp=1.8;if(id<36.5&&lid>.01&&max(abs(q.x),abs(q.z))<.86)E=vec3(1.,.62,.18)*1.4*lid;}
 else if(id>25.5&&id<26.5){c=vec3(.16,.055,.02);gl=20.;}
 else if(id>26.5&&id<27.5){c=vec3(.30,.27,.27)*(.85+.25*sin(p.x*70.+p.y*8.));sp=.1;}
 else if(id>49.5&&id<50.5){vec3 g=p-DG.xyz;g.xy=rot(DR.y)*g.xy;g.xz=rot(DR.x)*g.xz;g/=DG.w;c=vec3(.88,.86,.83);if(deer>.5){c=mix(vec3(.36,.17,.06),vec3(.80,.62,.42),smoothstep(.05,.16,g.x)*smoothstep(.62,.4,g.y));}else if(length((g-vec3(-.30,.34,.16))/vec3(.13,.11,.2))<1.)c=vec3(.42,.17,.05);vec3 h=g-vec3(-.02,.76,0);h.xy=rot(.12)*h.xy;h.xz=rot(DH)*h.xz;if(deer<.5&&length((h-vec3(.10,.09,.15))/vec3(.11,.10,.12))<1.)c=vec3(.42,.17,.05);}
 else if(id>50.5&&id<51.5)c=vec3(.38,.14,.04);else if(id>51.5&&id<52.5){c=vec3(.012);gl=120.;sp=2.;}else if(id>52.5&&id<53.5)c=vec3(.95,.22,.25);else if(id>53.5&&id<54.5)c=vec3(.85,.03,.03);
 else setMat(id,p,n,c,E,sp,gl);
 float a=ao(p,n);vec3 v=-d;vec3 K=normalize(vec3(-.45,.75,.80));float ks=hi&&dot(n,K)>-.34?shadow(p+n*.012,K,6.,8.):1.;
 vec3 L=KC*sat(dot(n,K)*.75+.25)*mix(.30,1.,ks);
 vec3 pd=L1-p;float pl=length(pd);pd/=pl;L+=C1*sat(dot(n,pd)*.8+.2)/(1.+pl*pl*.20);vec3 p2=L2-p;float d2=length(p2);p2/=d2;L+=C2*sat(dot(n,p2)*.8+.2)/(1.+d2*d2*.20);
 L+=vec3(.10,.12,.20)*(.6+.4*n.y);if(ch)L+=vec3(.30,.33,.40)*(.7+.3*n.y);
 vec3 col=c*L*a;vec3 H=normalize(K+v);col+=sp*pow(sat(dot(n,H)),gl)*ks*vec3(.9,.95,1.)*.4;H=normalize(pd+v);col+=sp*pow(sat(dot(n,H)),gl*.6)*C1*.10;
 if(ch||rim(id)){float w=pow(1.-sat(dot(n,v)),2.2);col+=vec3(1.,.50,.12)*w*sat(dot(n,normalize(vec3(-1.,.2,-.4)))+.15)*1.2;col+=vec3(.10,.65,1.)*w*sat(dot(n,normalize(vec3(1.,.5,-.4)))+.15)*1.7;}
 col+=E;return mix(bg(d),col,exp(-max(t-FOG0,0.)*FOG1));}
void main(){vec2 uv=(gl_FragCoord.xy-.5*res)/res.x;uv=rot(roll)*uv;vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);vec3 d=normalize(uv.x*u+uv.y*v+w*foc);
 // one loop for the primary ray (b=0), its floor reflection (b=1) keeps map() inlined only a few times
 bool pp=pre>0.;vec3 c=vec3(0),o=ro;float k=0.,W=1.,t=pp?0.:max(texelFetch(dp,ivec2(gl_FragCoord.xy)/8,0).x-.01,0.);vec2 h=vec2(-1.);
 for(int b=0;b<2;b++){vec2 g=vec2(-1.);int n=pp?90:b==0?130:60;
  vec2 m=vec2(0);for(int i=0;i<n;i++){m=map(o+d*t);if(pp?m.x<pre*t+.004:m.x<.0009*(1.+t*.25)){g=vec2(t+m.x*.9,m.y);break;}t+=(pp?m.x-pre*t:m.x)*.93;if(t>26.)break;}if(!pp&&g.x<0.&&t<26.&&m.x<.05)g=vec2(t,m.y);
  if(pp){O=vec4(t,0,0,1);return;}
  if(b==0){h=g;k=g.y;}
  if(g.x<0.){c+=bg(d)*W;break;}
  c+=shade(o,d,g.x,g.y,b==0)*W;if(b==1)break;
  vec3 p=o+d*g.x;float rf=refl(k,p);if(rf<=0.)break;W=(.06+.3*pow(1.-sat(-d.y),4.))*rf;d=reflect(d,vec3(0,1,0));o=p+vec3(0,.02,0);t=0.;}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float gm=h.x<0.?0.:glow(k);float al=gm>1.5?1.:gm>.5?.75:(h.x>0.&&(k>19.5&&k<55.||rim(k)))?.5:0.;
 O=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),al);}
