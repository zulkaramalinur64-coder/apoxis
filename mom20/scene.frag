#version 300 es
precision highp float; precision highp int; out vec4 O;
uniform vec2 res; uniform float T; uniform vec3 ro,ta; uniform float foc;
uniform vec3 J[45]; uniform mat3 HM[3]; uniform float SC[3]; uniform vec4 BS[3]; uniform vec4 FA[3]; uniform float MO[3];
uniform vec4 lid; uniform float gk; uniform vec3 vP; uniform float vA; uniform float meter; uniform float dl; uniform vec2 crk; uniform float momOn; uniform float pre; uniform sampler2D dp;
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
// 1 floor 2 stairs 3 wood rail/balusters 4 bulbs 5 wall 6 door 7 lamps 8 tree 9 vase 10 knob | 20+c white body, 30+c band, 25 robe, 26 hair | 40 gold box 41 ribbon 42 inside
const vec3 G=vec3(0,0,1.7);
float strip(vec3 p,vec3 a,vec3 b,float w){vec3 ba=b-a,pa=p-a;float h=sat(dot(pa,ba)/dot(ba,ba));vec3 e=pa-ba*h;return length(vec3(max(abs(e.y)-w,0.),e.x,max(abs(e.z)-.01,0.)))-.014;}
vec2 chr(vec3 p,int c){
 float b=length(p-BS[c].xyz)-BS[c].w;if(b>.25)return vec2(b,20.);
 int o=c*15;float s=SC[c];
 vec3 P=J[o],C=J[o+1],H=J[o+2];float r=(c==0?.40:c==1?.42:.38)*s;
 float t=cap(p,P,C,.165*s,.205*s);t=smin(t,cap(p,C,H,.10*s,.09*s),.12*s);vec2 R;
 for(int i=0;i<2;i++){int k=i*2;
  float a=smin(cap(p,J[o+13+i],J[o+3+k],.095*s,.082*s),cap(p,J[o+3+k],J[o+4+k],.082*s,.07*s),.05*s);
  a=smin(a,length(p-J[o+4+k])-.118*s,.05*s);t=smin(t,a,.07*s);}
 if(c<2){for(int i=0;i<2;i++){int k=o+7+i*3;
  float l=smin(cap(p,P,J[k],.135*s,.112*s),cap(p,J[k],J[k+1],.112*s,.085*s),.05*s);
  l=smin(l,cap(p,J[k+1],J[k+2],.095*s,.10*s),.06*s);t=smin(t,l,.09*s);}}
 R=vec2(t,20.+float(c));
 vec3 q=(p-H)*HM[c];float hd=length(q)-r;R=U(R,vec2(hd,20.+float(c)));
 if(c<2){vec3 z=q;z.yz=rot(-.10)*z.yz;float bd=smax(abs(length(z)-r-.015)-.022,abs(z.y-r*.42)-r*.15,.03);R=U(R,vec2(bd,30.+float(c)));
  float sg=c==0?-1.:1.;z.x*=sg;float w=.05*s,f=.03*sin(T*9.+float(c));vec3 k=vec3(r*.86,r*.42,-r*.42);
  float rb=min(strip(z,k,k+vec3(.17,.08+f,-.06)*s,w),strip(z,k+vec3(.17,.08+f,-.06)*s,k+vec3(.30,.17-f,-.02)*s,w*1.15));
  rb=min(rb,min(strip(z.yxz,k.yxz,(k+vec3(.09,-.17,-.03)*s).yxz,w),strip(z.yxz,(k+vec3(.09,-.17,-.03)*s).yxz,(k+vec3(.11+f,-.38,.0)*s).yxz,w*1.15)));R=U(R,vec2(rb*.8,30.+float(c)));}
 else{ float rbz=cap(p,P-vec3(0,.72*s,0),C,.37*s,.235*s);for(int i=0;i<2;i++){int k=i*2;rbz=smin(rbz,smin(cap(p,J[o+13+i],J[o+3+k],.125*s,.12*s),cap(p,J[o+3+k],mix(J[o+3+k],J[o+4+k],.7),.12*s,.135*s),.05),.06);}
  R=U(R,vec2(rbz-.012*sin(atan(p.x-P.x,p.z-P.z)*9.)*sat((P.y+.1-p.y)*2.),25.));
  float hr=smax(length(q*vec3(1.,.98,1.))-r*1.07,q.z*.85-q.y*.62+.02*sin(q.x*30.)-r*.02,.05);hr=smin(hr,length(q-vec3(0,r*1.22,-r*.25))-r*.42,.05);R=U(R,vec2(hr-.006*sin(q.x*60.+q.y*20.),26.));
  float tie=length(vec2(length((q-vec3(0,r*.98,-r*.18)).xz)-r*.28,q.y-r*.98))-.035;R=U(R,vec2(tie,25.));}
 return R;}
vec2 gift(vec3 p){p-=G;float b=box(p-vec3(0,.8,0),vec3(.8,1.6,.8));if(b>.3)return vec2(b,40.);
 float o=box(p-vec3(0,.46,0),vec3(.54,.46,.54)-.03)-.03;float in_=box(p-vec3(0,.62,0),vec3(.49,.58,.49));
 vec2 r=vec2(max(o,-in_),in_<.03&&p.y>.05&&p.y<.915&&o<-.02?42.:40.);
 vec3 a=abs(p);float rb=max(box(p-vec3(0,.455,0),vec3(.555,.455,.555)),min(a.x,a.z)-.11);r=U(r,vec2(max(rb,-in_),41.));
 vec3 l=p-vec3(lid.z,.99+lid.x,lid.w);l.xy=rot(lid.y)*l.xy;float ld=box(l,vec3(.59,.10,.59)-.03)-.03;r=U(r,vec2(ld,40.));
 float lr=max(box(l,vec3(.60,.112,.60)),min(abs(l.x),abs(l.z))-.12);r=U(r,vec2(lr,41.));
 vec3 w=l-vec3(0,.15,0);w.x=abs(w.x);w.xy=rot(.55)*w.xy;vec3 e=w-vec3(.20,0,0);float lp=length(e/vec3(.22,.12,.12))-1.;lp=max(lp*.11,-(length(e.xy/vec2(.15,.065))-1.)*.06);
 lp=smin(lp,length(l-vec3(0,.17,0))-.085,.02);r=U(r,vec2(lp,41.));return r;}
float sy(float z){return z>0.?0.:min(floor(-z/.5)+1.,12.)*.3;}
vec2 map(vec3 p){
 vec2 r=vec2(p.y,1.);
 if(p.z<.6){float i=clamp(floor(-p.z/.5),-1.,11.);float s=1e5;
  for(int k=-0;k<2;k++){float j=clamp(i+float(k),0.,11.);float h=.3*(j+1.);float d=j>10.5?1.2:.25;s=min(s,box(p-vec3(0,h*.5,-.5*j-d),vec3(1.62,h*.5-.02,d-.0)-vec3(0,0,.02))-.02);
   s=min(s,box(p-vec3(0,h-.03,-.5*j-d+.03),vec3(1.66,.03,d+.0)));}
  r=U(r,vec2(s*.85,2.));}
 vec3 q=p;q.x=abs(q.x)-1.72;
 if(abs(q.x)<.5&&p.z<.8&&p.z>-6.4){float zz=clamp(p.z,-5.75,.12);float ry=1.13-.6*zz;float slope=.857;
  float rail=length(vec2(q.x,(q.y-ry)*slope))-.062;rail=max(rail,max(p.z-.15,-6.0-p.z));r=U(r,vec2(rail*.9,3.));
  float c=clamp(floor(-p.z/.5+.0),0.,11.);vec3 b=vec3(q.x,q.y,p.z+.5*c+.25);float by=1.13+.6*(.5*c+.25);float bl=max(length(b.xz)-.028-.012*sin(b.y*14.),max(b.y-by,.3*(c+1.)-.05-b.y));r=U(r,vec2(bl*.8,3.));
  vec3 n=q-vec3(0,.66,.27);r=U(r,vec2(box(n,vec3(.10,.66,.10)-.02)-.02,3.));r=U(r,vec2(box(n-vec3(0,.69,0),vec3(.15,.035,.15)),3.));
  float g=clamp(round(-p.z/.25),0.,22.);vec3 gb=vec3(q.x,q.y-(1.13+.6*.25*g)+.09+.03*sin(g*1.7),p.z+.25*g);gb.x+=.05*sign(-q.x)*0.;r=U(r,vec2(length(gb-vec3(0,0,.0))-.052,4.));}
 r=U(r,vec2(p.z+7.4,5.));if(p.z<-6.2){
  vec3 d=p-vec3(0,4.75,-7.4);float fr=max(box(d,vec3(.80,1.25,.09)),-box(d+vec3(0,.12,0),vec3(.64,1.2,.3)));r=U(r,vec2(fr,3.));
  float dr=box(d+vec3(0,.10,0),vec3(.63,1.03,.05));vec3 e=d;e.y=abs(e.y+.10)-.5;dr=max(dr,-box(e-vec3(0,0,.06),vec3(.42,.33,.03)));r=U(r,vec2(dr,6.));r=U(r,vec2(length(d-vec3(.50,-.15,.12))-.06,10.));
  vec3 m=d-vec3(0,1.52,.10);float k=clamp(round(m.x/.27),-2.,2.);r=U(r,vec2(box(m,vec3(.72,.17,.03))-.03,3.));m.x-=k*.27;r=U(r,vec2(length(m-vec3(0,0,.04))-.105,7.));}
 {vec3 t=p-vec3(2.35,0,-.1);float b=max(length(t.xz)-1.15,t.y-3.9);if(b>.3)r=U(r,vec2(b,8.));else{float y=t.y;float tier=fract(y/.62);float rad=(1.05-.27*y)*(1.12-.42*tier);
  float d=max(length(t.xz)-rad-.09*(noise(p*11.)-.5)-.05*sin(atan(t.x,t.z)*13.),max(.35-y,y-3.75))*.5;r=U(r,vec2(d,8.));r=U(r,vec2(max(length(t.xz)-.09,y-.5),3.));
  float a=atan(t.x,t.z);float L=round(y/.31);float n=max(4.,floor(13.-L));float ka=(round(a/6.2832*n+L*.5)-L*.5)/n*6.2832;float yy=L*.31;float rr=(1.05-.27*yy)*(1.12-.42*fract(yy/.62+.02));if(L>1.&&L<12.)r=U(r,vec2((length(t-vec3(sin(ka)*rr,yy,cos(ka)*rr))-.062)*.8,4.));}}
 {vec3 v=p-vP;float b=length(v)-.6;if(b>.2)r=U(r,vec2(b,9.));else{v.xy=rot(vA)*v.xy;v.y+=.0;float d=length(v/vec3(.19,.21,.19)-0.)-1.;d*=.19;d=smin(d,cap(v,vec3(0,.12,0),vec3(0,.31,0),.075,.07),.09);d=smin(d,length(vec2(length(v.xz)-.09,v.y-.33))-.025,.04);d=smin(d,max(length(v.xz)-.11,abs(v.y+.20)-.03),.05);d=max(d,-cap(v,vec3(0,.2,0),vec3(0,.5,0),.055,.07));r=U(r,vec2(d*.9,9.));}}
 r=U(r,chr(p,0));r=U(r,chr(p,1));if(momOn>.5){vec2 m=chr(p,2);m.x=max(m.x,min(.90-p.y,max(abs(p.x),abs(p.z-1.7))-.47));r=U(r,m);}r=U(r,gift(p));return r;}
vec3 nor(vec3 p,float e){vec2 h=vec2(e,-e);return normalize(h.xyy*map(p+h.xyy).x+h.yyx*map(p+h.yyx).x+h.yxy*map(p+h.yxy).x+h.xxx*map(p+h.xxx).x);}
float shadow(vec3 o,vec3 d,float mx,float k){float r=1.,t=.05;for(int i=0;i<26;i++){float h=map(o+d*t).x;r=min(r,k*h/t);t+=clamp(h,.04,.4);if(r<.01||t>mx)break;}return sat(r);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=4;i++){float h=.065*float(i);o+=(h-map(p+n*h).x)*s;s*=.75;}return sat(1.-1.7*o);}
vec2 march(vec3 o,vec3 d,int n,float t){vec2 h;for(int i=0;i<n;i++){h=map(o+d*t);if(h.x<.0009*(1.+t*.15))return vec2(t,h.y);t+=h.x*.93;if(t>26.)break;}return vec2(-1.);}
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
vec3 bulb(vec3 p){float k=floor(p.z*4.+.5)+floor(p.y*3.2+.5)+step(0.,p.x)*2.+(p.x>1.9?floor(atan(p.x-2.35,p.z+.1)*2.):0.);float h=fract(k*.381);vec3 c=h<.25?vec3(1.,.12,.08):h<.5?vec3(1.,.62,.12):h<.75?vec3(.08,.75,1.):vec3(.15,1.,.3);return c*(1.4+.9*sin(T*6.2832*.5+k*2.1));}
vec3 lampc(float i){return i<1.5?vec3(.1,1.,.25):i<3.5?vec3(1.,.62,.05):vec3(1.,.06,.04);}
vec3 bg(vec3 d){return vec3(.006,.009,.020);}
vec3 shade(vec3 o,vec3 d,float t,float id,bool hi){
 vec3 p=o+d*t;vec3 n=nor(p,.0013);vec3 c=vec3(.9),E=vec3(0);float gl=48.,sp=.5;bool ch=id>19.5&&id<39.5;
 if(id<1.5){float pl=floor(p.x/.42);float s=fbm(vec3(p.x*6.+pl*7.,1.,p.z*.8+pl*3.));c=mix(vec3(.10,.045,.02),vec3(.17,.08,.035),s)*1.1;c*=.35+.65*smoothstep(.0,.03,abs(fract(p.x/.42)-.5)*-.42+.21);sp=.6;
   vec2 rg=(p.xz-vec2(0,1.8))/vec2(1.75,1.35);float l=length(rg);if(l<1.){c=l>.93?vec3(.75,.50,.12):l>.86?vec3(.35,.015,.02):vec3(.30,.012,.02)*(.8+.4*noise(p*40.));sp=.05;}}
 else if(id<2.5){float s=fbm(p*vec3(1.5,9.,9.));c=mix(vec3(.12,.055,.025),vec3(.20,.10,.045),s);sp=.3;float ax=abs(p.x);if(ax<1.12){c=ax>1.04?vec3(.75,.48,.10):vec3(.36,.012,.025)*(.75+.5*noise(p*45.));sp=.05;}
   float j=floor(-(p.z-.04)/.5);if(crk.y>0.&&abs(j-crk.x)<.5&&p.x<0.)E=vec3(1.,.05,.03)*crk.y*.5*exp(-pow((p.x+.72)*2.2,2.));}
 else if(id<3.5){c=vec3(.23,.10,.04)*(.7+.5*fbm(p*8.));sp=.7;}
 else if(id<4.5){E=bulb(p);c=E*.2;sp=1.;}
 else if(id<5.5){vec2 g=abs(fract(p.xy/vec2(.9,1.3)+vec2(.5,.1))-.5);c=vec3(.050,.075,.15)*(.75+.35*smoothstep(.40,.43,max(g.x,g.y)));c*=.9+.2*noise(p*30.);sp=.08;}
 else if(id<6.5){c=vec3(.55,.52,.50);float u=smoothstep(.12,.0,p.y-3.62);E=vec3(1.,.75,.35)*u*dl*2.5;}
 else if(id<7.5){float k=round(p.x/.27)+2.;float on=sat(meter-k);c=vec3(.04);E=lampc(k)*(.04+1.05*on);sp=1.5;}
 else if(id<8.5){c=mix(vec3(.010,.075,.035),vec3(.03,.16,.06),noise(p*14.));sp=.1;}
 else if(id<9.5){vec3 v=p-vP;v.xy=rot(vA)*v.xy;c=vec3(.85,.88,.92);float w=smoothstep(.02,.0,abs(abs(v.y)-.10+.02*sin(atan(v.x,v.z)*8.))-.018);w=max(w,smoothstep(.01,.0,length(vec2(fract(atan(v.x,v.z)*1.2732)-.5,v.y*6.))-.25));c=mix(c,vec3(.02,.12,.55),w);sp=1.6;gl=90.;}
 else if(id<10.5){c=vec3(.9,.6,.15);sp=1.5;}
 else if(id<22.5){int k=int(id-19.5);c=vec3(.84,.84,.86);vec3 h=J[k*15+2];float r=(k==0?.40:k==1?.42:.38)*SC[k];if(length(p-h)<r*1.02){vec3 q=(p-h)*HM[k];c=face(q,r,c,k==0?vec3(.60,.25,.02):k==1?vec3(.02,.50,.62):vec3(.18,.40,.10),FA[k],MO[k]);}}
 else if(id<25.5){c=vec3(.90,.16,.40);sp=.15;if(length(vec2(fract(p.x*7.+floor(p.y*7.)*.5)-.5,fract(p.y*7.)-.5))<.16)c=vec3(.95,.75,.82);}
 else if(id<26.5){c=vec3(.16,.055,.02);sp=.5;gl=20.;}
 else if(id<30.5){c=vec3(1.,.50,.03);E=c*.10;}
 else if(id<31.5){c=vec3(.01,.72,.78);E=c*.12;}
 else if(id<40.5){vec3 q=p-G;float st=step(.5,fract((q.x+q.y+q.z*.7)*3.2));c=mix(vec3(1.,.50,.05),vec3(1.,.66,.16),st);E=c*vec3(1.,.72,.35)*(.16+.20*gk);sp=1.3;gl=60.;}
 else if(id<41.5){c=vec3(.80,.015,.03);E=c*.10;sp=1.;}
 else {c=vec3(1.,.7,.25);E=c*1.6*gk;}
 float a=ao(p,n);vec3 v=-d;vec3 K=normalize(vec3(-.45,.75,.80));float ks=hi&&dot(n,K)>-.34?shadow(p+n*.012,K,6.,8.):1.;
 vec3 L=vec3(.55,.70,1.)*.62*sat(dot(n,K)*.75+.25)*mix(.30,1.,ks);
 vec3 gp=G+vec3(0,1.15+lid.x*.3,.35);vec3 pd=gp-p;float pl=length(pd);pd/=pl;float ps=(hi&&!ch&&id<39.&&dot(n,pd)>-.26&&pl<9.)?shadow(p+n*.02,pd,pl-.75,7.):1.;if(id>39.)ps=.28;
 float gf=gk*4.2/(1.+pl*pl*.20);L+=vec3(1.,.55,.17)*gf*sat(dot(n,pd)*.8+.2)*ps;
 vec3 D=vec3(0,5.7,-6.6)-p;float dd=length(D);vec3 mc=meter>3.5?vec3(1.,.08,.05):meter>1.5?vec3(1.,.6,.1):vec3(.15,.9,.35);L+=(mc*sat(meter)*.8+.0)*sat(dot(n,D/dd)*.7+.3)/(.6+dd*dd*.6);
 vec3 D2=vec3(0,3.7,-6.9)-p;float d2=length(D2);L+=vec3(1.,.75,.35)*dl*1.4*sat(dot(n,D2/d2)*.7+.3)/(.4+d2*d2);
 L+=vec3(.075,.10,.20)*(.6+.4*n.y);if(ch)L+=vec3(.30,.33,.40)*(.7+.3*n.y);
 vec3 col=c*L*a;vec3 H=normalize(K+v);col+=sp*pow(sat(dot(n,H)),gl)*ks*vec3(.8,.9,1.)*.4*(id<3.5?.3:1.);H=normalize(pd+v);col+=sp*pow(sat(dot(n,H)),gl*.6)*vec3(1.,.6,.2)*.35*ps*min(gf,1.5);
 if(ch||id>39.){float w=pow(1.-sat(dot(n,v)),2.2);col+=vec3(1.,.50,.12)*w*sat(dot(n,normalize(vec3(-1.,.2,-.4)))+.15)*1.2;col+=vec3(.10,.65,1.)*w*sat(dot(n,normalize(vec3(1.,.5,-.4)))+.15)*1.7;}
 col+=E;float fog=exp(-max(t-11.,0.)*.055);return mix(bg(d),col,fog);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*res)/res.x;vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);vec3 d=normalize(uv.x*u+uv.y*v+w*foc);
 if(pre>.5){float t=0.,cr=pre;for(int i=0;i<90;i++){float h=map(ro+d*t).x;if(h<cr*t+.004)break;t+=(h-cr*t)*.93;if(t>26.)break;}O=vec4(t,0,0,1);return;}
 ivec2 q=ivec2(gl_FragCoord.xy)/8;vec2 h=march(ro,d,130,max(texelFetch(dp,q,0).x-.01,0.));vec3 c=bg(d);float k=h.y;
 if(h.x>0.){c=shade(ro,d,h.x,k,true);if(k<1.5){vec3 p=ro+d*h.x;if(length((p.xz-vec2(0,1.8))/vec2(1.75,1.35))>1.){vec3 r=reflect(d,vec3(0,1,0));vec2 g=march(p+vec3(0,.02,0),r,60,0.);if(g.x>0.)c+=shade(p+vec3(0,.02,0),r,g.x,g.y,false)*(.06+.3*pow(1.-sat(-d.y),4.));}}}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
 float al=h.x<0.?0.:k>39.?1.:(k>19.5||(k>8.5&&k<9.5))?.5:(k>3.5&&k<4.5)||(k>6.5&&k<7.5)?.75:0.;
 O=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),al);}
