#define STOP 4.6
// scn 0 crash site, 1 storm walk, 2 cliff, 3 porch
uniform int scn; uniform float light,doorA,hrt; uniform vec4 SL; uniform vec2 SR; uniform vec3 HP; uniform vec3 HS;
#define FOG0 (scn==3?14.:6.5)
#define FOG1 (scn==3?.04:.085)
// 1 snow 2 log wall 3 wood 4 warm glow 5 door 6 knob 7 pine 8 snow cap 9 ice cliff 10 roof 11 heart
float gh(vec2 q){float h=.10*sin(q.x*1.3+q.y*.7)+.07*sin(q.y*1.9-q.x*.8);float k=smoothstep(1.0,2.6,abs(q.x));return scn==3?0.:(scn==2?.0:h*k+.55*k*(noise(vec3(q*.7,1.))));}
vec2 pine(vec3 p,float s){p/=s;float b=max(length(p.xz)-1.0,abs(p.y-1.5)-1.7);if(b>.25)return vec2(b*s,7.);float y=p.y;float ti=fract(y/.62),ra=(1.02-.30*y)*(1.12-.45*ti);float d=max(length(p.xz)-ra-.05*sin(atan(p.x,p.z)*11.)-.05*noise(p*9.),max(.35-y,y-3.25))*.5;vec2 r=vec2(d,ti<.42?8.:7.);r=U(r,vec2(max(length(p.xz)-.10,abs(y-.2)-.3),3.));return r*vec2(s*.85,1.);}
vec2 house(vec3 p,float s){p=(p-HP)/s;float b=length(p-vec3(0,1.,0))-2.1;if(b>.3)return vec2(b*s,2.);vec2 r=vec2(box(p-vec3(0,.7,0),vec3(.9,.7,.8)),2.);vec3 q=p-vec3(0,1.4,0);float rf=max(dot(vec2(abs(q.x),q.y),normalize(vec2(.8,1.)))-.72,max(-q.y,abs(q.z)-.95));r=U(r,vec2(rf,8.));r=U(r,vec2(box(p-vec3(.55,2.1,0),vec3(.13,.4,.13)),3.));r=U(r,vec2(box(p-vec3(-.45,.8,.8),vec3(.20,.22,.03)),4.));r=U(r,vec2(box(p-vec3(.35,.52,.8),vec3(.22,.5,.03)),4.));return r*vec2(s,1.);}
vec2 setMap(vec3 p){vec2 r=vec2((p.y-gh(p.xz))*.8,1.);
 if(scn==2){float ed=p.x-.95-.10*sin(p.z*3.)-.05*sin(p.z*9.);float c=max(p.y,ed);r=vec2(c*.85,9.);r=U(r,vec2(length((p-vec3(3.2,-3.,-2.5))/vec3(1.,1.5,1.))-1.6,9.));}
 if(scn<2){vec3 q=p;float c=scn==0?3.4:3.0;float zi=round(q.z/c);q.z-=zi*c;float sd=sign(q.x);float h=hash(vec3(zi,sd,2.));if(scn==0&&p.z>-1.6){}else{q.x=abs(q.x)-(scn==0?2.3:2.35)-1.1*h;q.z-=(h-.5)*.8;q.y-=.05;vec2 t=pine(q,.85+.35*h);r=U(r,t*vec2(.8,1.));}}
 if(scn==0||scn==1)if(HS.x>0.)r=U(r,house(p,HS.x));
 if(SL.w>0.){vec3 q=p-SL.xyz;q.xy=rot(SR.x)*q.xy;q.xz=rot(SR.y)*q.xz;vec2 s=sled(q/SL.w);r=U(r,s*vec2(SL.w,1.));}
 if(scn==3){ // porch: log wall, door in the middle right, roof edge, lantern
  float wl=box(p-vec3(0,1.7,-1.6),vec3(4.5,2.0,.2));float lg=abs(fract(p.y/.38)-.5)*.38;wl=max(wl-.03*sqrt(max(1.-lg*lg/.036,0.)),-box(p-vec3(.85,1.15,-1.6),vec3(.62,1.16,.8)));r=U(r,vec2(wl*.85,2.));
  r=U(r,vec2(max(box(p-vec3(.85,1.2,-1.40),vec3(.74,1.27,.07)),-box(p-vec3(.85,1.15,-1.4),vec3(.62,1.18,.3))),3.));r=U(r,vec2(box(p-vec3(.85,1.3,-3.),vec3(1.6,1.5,.05)),4.));
  vec3 q=p-vec3(.24,0,-1.42);q.xz=rot(-doorA)*q.xz;float d=box(q-vec3(.61,1.14,0),vec3(.60,1.13,.04));vec3 e=q-vec3(.61,1.14,.04);e.y=abs(e.y)-.52;d=max(d,-box(e,vec3(.42,.36,.02)));r=U(r,vec2(d,5.));r=U(r,vec2(length(q-vec3(1.06,1.08,.09))-.055,6.));
  {vec3 w=p-vec3(.85-.0,1.72,-1.36);if(doorA<.05)r=U(r,vec2(length(vec2(length(w.xy)-.26,w.z))-.085-.02*noise(p*26.),7.));}
  r=U(r,vec2(box(p-vec3(-1.05,1.75,-1.40),vec3(.52,.50,.05)),4.));r=U(r,vec2(min(min(box(p-vec3(-1.05,1.75,-1.35),vec3(.55,.03,.04)),box(p-vec3(-1.05,1.75,-1.35),vec3(.03,.55,.04))),max(box(p-vec3(-1.05,1.75,-1.36),vec3(.60,.58,.06)),-box(p-vec3(-1.05,1.75,-1.36),vec3(.51,.49,.3)))),3.));r=U(r,vec2(box(p-vec3(-1.05,1.20,-1.27),vec3(.62,.05,.14))-.04,8.));
  float rf=dot(p-vec3(0,3.30,-.5),normalize(vec3(0,1.,.62)));rf=max(abs(rf)-.10-.03*sin(p.x*3.),max(p.z+.42,-2.6-p.z));r=U(r,vec2(rf*.9,8.));r=U(r,vec2(length(vec2(p.y-3.13,p.z+.56))-.07,3.));
  float n=round(clamp(p.x/.42,-8.,8.));r=U(r,vec2(length(p-vec3(n*.42,2.98-.06*cos(n*3.14),-.45))-.07,12.));
  vec3 g=p;g.x=abs(g.x-.1)-2.35;g.z+=.75;r=U(r,pine(g,.62));}
 if(hrt>.01){vec3 q=(p-HP)/hrt;q.xz=rot(T*1.5)*q.xz;q.x=abs(q.x);float d=length(vec2(q.x*1.05,q.y-.62*sqrt(q.x+.02)+.06)*vec2(1.,1.12))-.42;d=length(vec2(max(d,0.),max(abs(q.z)-.08,0.)))+min(d,0.)-.07;r=U(r,vec2(d*hrt*.6,11.));}
 return r;}
float glow(float k){return k==12.?.76:0.;}
bool rim(float k){return k==11.;}
float refl(float k,vec3 p){return 0.;}
//---MAT---
vec3 bg(vec3 d){float y=d.y;vec3 s=mix(mix(vec3(.075,.12,.26),vec3(.46,.30,.38),light),mix(vec3(.012,.02,.075),vec3(.10,.12,.34),light),smoothstep(-.05,.55,y));if(scn==2&&y<0.)s=mix(s,vec3(.01,.02,.06),smoothstep(0.,-.3,y));
 float a=light*smoothstep(.02,.2,y)*smoothstep(.75,.3,y);float w=noise(vec3(d.x*5.+T*.15,d.x*2.-T*.1,2.));s+=a*vec3(.08,.75,.45)*pow(w,2.)*1.1+a*vec3(.45,.10,.7)*pow(noise(vec3(d.x*4.-T*.12,5.,1.)),2.)*.7;
 vec3 sc=d*70.;s+=step(.985,hash(floor(sc)))*smoothstep(.16,.04,length(fract(sc)-.5))*smoothstep(.12,.4,y)*(.5+.5*light);return s;}
void setMat(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 E,inout float sp,inout float gl){
 if(id<1.5||(id>7.5&&id<8.5)){c=mix(vec3(.52,.62,.84),vec3(.86,.90,.98),sat(n.y*.7+.3));c*=.93+.1*noise(p*22.);sp=.25+step(.985,hash(floor(p*60.)))*3.;gl=30.;if(scn==3&&id<1.5)E=vec3(1.,.55,.18)*.30*sat(doorA)*smoothstep(1.3+.35*(p.z+1.4),.1,abs(p.x-.85-.1*(p.z+1.4)))*smoothstep(3.2,-1.4,p.z);}
 else if(id<2.5){c=vec3(.30,.145,.06)*(.7+.6*fbm(p*vec3(2.,16.,2.)));sp=.25;}
 else if(id<3.5){c=vec3(.24,.11,.045)*(.8+.4*fbm(p*7.));sp=.4;}
 else if(id<4.5){c=vec3(0);E=vec3(1.,.60,.20)*(scn==3?.85:1.6);if(scn==3&&p.z<-2.){E*=.55+.45*sat(p.y*.5);E*=1.-.35*step(.8,fract(p.x*2.2));}}
 else if(id<5.5){c=vec3(.62,.05,.05);sp=.6;}
 else if(id<6.5){c=vec3(1.,.66,.15);sp=2.;}
 else if(id<7.5){c=mix(vec3(.02,.14,.09),vec3(.05,.26,.13),noise(p*12.));sp=.1;}
 else if(id<9.5){float f=fbm(p*2.5);c=n.y>.7?mix(vec3(.62,.78,.95),vec3(.85,.93,1.),f):mix(vec3(.08,.28,.52),vec3(.35,.68,.92),f);c=mix(c,vec3(.95),.7*smoothstep(.03,.0,abs(noise(vec3(p.xz*2.4,1.))-.5))*step(.7,n.y));sp=1.6;gl=70.;}
 else if(id<11.5){c=vec3(.95,.03,.05);E=vec3(1.,.05,.05)*.22;sp=2.2;}
 else {float k=floor(p.x/.42+.5);float h=fract(k*.381);vec3 b=h<.25?vec3(1.,.12,.08):h<.5?vec3(1.,.62,.12):h<.75?vec3(.08,.75,1.):vec3(.15,1.,.3);E=b*(1.+.6*sin(T*4.+k*2.));c=b*.2;}}
