#define STOP 6.
#define FOG0 9.
#define FOG1 .12
// two stickmen fight over a glowing gold thing: OBJ 0 gem, 1 coin ball, 2 star, 3 crown, 4 hourglass
uniform float OBJ; uniform vec4 OP;
float starD(vec3 p,float r){vec2 q=p.xy;const vec2 k1=vec2(.809016994375,-.587785252292),k2=vec2(-.809016994375,-.587785252292);q.x=abs(q.x);q-=2.*max(dot(k1,q),0.)*k1;q-=2.*max(dot(k2,q),0.)*k2;q.x=abs(q.x);q.y-=r;vec2 ba=.46*vec2(-k1.y,k1.x)-vec2(0,1);float h=clamp(dot(q,ba)/dot(ba,ba),0.,r);float d=length(q-ba*h)*sign(q.y*ba.x-q.x*ba.y);return (d+abs(p.z)*.95)*.62-.012;}
vec2 obj(vec3 p){vec3 q=(p-OP.xyz);float R=OP.w;if(length(q)>R*1.5)return vec2(length(q)-R*1.35,2.);
 if(OBJ<.5){q/=R;q.xy=rot(.10)*q.xy;q.xz=rot(.22)*q.xz;float a=atan(q.x,q.z),s=6.2832/8.;a=mod(a+s*.5,s)-s*.5;float r=length(q.xz)*cos(a);float d=max(max(dot(vec2(r,q.y),vec2(.776,-.631))-.60,dot(vec2(r,q.y),vec2(.724,.690))-.917),q.y-.70);return vec2(d*R*.9-.012,2.);}
 if(OBJ<1.5){float d=length(q)-R;vec3 n=q/length(q);n.xy=rot(.3)*n.xy;q.xy=rot(.3)*q.xy;float th=asin(clamp(n.y,-1.,1.));for(int k=0;k<2;k++){float w=floor(th/.30+float(k)),c=w*.30;if(abs(c)>1.5)continue;float m=max(1.,floor(6.2832*cos(c)/.33));float ph=atan(n.x,n.z)/6.2832*m;ph=(floor(ph+.5*mod(w,2.))+.5-.5*mod(w,2.))/m*6.2832;vec3 D=vec3(cos(c)*sin(ph),sin(c),cos(c)*cos(ph));float h=dot(q,D);float l=length(q-D*h);float cn=max(l-.150*R,abs(h-R)-.045);cn=max(cn,-max(l-.105*R,R+.030-h));d=min(d,cn);}return vec2(d*.75,3.);}
 if(OBJ>3.5){q/=R;q.xy=rot(-.06)*q.xy;float r=length(q.xz),y=abs(q.y);float pl=max(r-.86,abs(y-.92)-.075)-.025;float gl=max(r-(.07+.57*smoothstep(.0,.62,y)-.10*smoothstep(.62,.95,y)),y-.88);float a=atan(q.x,q.z),s=6.2832/4.;a=mod(a+.62,s)-s*.5;float post=max(length(r*vec2(sin(a),cos(a))-vec2(0,.74))-.055,y-.9);vec2 o=vec2(min(pl,post),2.);if(gl<o.x)o=vec2(gl,6.);return vec2(o.x*R*.5,o.y);}
 if(OBJ>2.5){q/=R;q.yz=rot(-.22)*q.yz;q.xy=rot(.07)*q.xy;float r=length(q.xz),a=atan(q.x,q.z),s=6.2832/7.;float id=floor(a/s+.5);a-=id*s;float x=a*.8,fl=1.+.16*clamp(q.y+.3,0.,1.2);float sh=abs(r-.80*fl)-.045;float hgt=.62-1.75*abs(x)*1.0;float d=max(max(sh,(q.y-max(hgt,.0))*.5),-q.y-.42);float band=max(abs(r-.80*fl)-.085,abs(q.y+.33)-.10)-.01;vec3 bp=vec3(r-.80*1.15,q.y-.68,x);float bl=length(bp)-.095;vec3 jp=vec3(r-.80*1.03,q.y+.02,x);float jw=length(jp*vec3(1.,.8,1.))-.105;d=min(d,min(band,bl));if(jw<d)return vec2(jw*R*.6,5.);return vec2(d*R*.6,2.);}
 q.xy=rot(.10)*q.xy;return vec2(starD(q,R),4.);}
vec2 setMap(vec3 p){vec2 r=vec2(p.y,1.);r=U(r,obj(p));for(int i=0;i<7;i++){float f=float(i);vec3 c=vec3(-1.5+f*.5+.2*sin(f*7.),.05,1.25+.35*sin(f*4.3));vec3 q=p-c;q.yz=rot(.25*sin(f*5.))*q.yz;r=U(r,vec2(max(length(q.xz)-.13,abs(q.y)-.022)-.012,3.));}return r;}
float glow(float k){return 0.;}
bool rim(float k){return k>1.5;}
float refl(float k,vec3 p){return k<1.5?1.6:0.;}
//---MAT---
vec3 bg(vec3 d){return vec3(.004,.006,.012);}
void setMat(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 E,inout float sp,inout float gl){
 if(id<1.5){c=vec3(.012,.014,.022);sp=.6;E=vec3(.30,.13,.02)*exp(-dot(p.xz,p.xz)*.28)*.35;return;}
 if(id>5.5){float y=(p.y-OP.y)/OP.w;float sd=max(step(-.02,y)*step(y,.34),step(y,-.42+.16*(1.-smoothstep(0.,.55,abs(p.x-OP.x)/OP.w))));float rm=pow(1.-abs(n.z),2.);c=mix(vec3(.10,.22,.34),vec3(1.,.62,.08),sd);E=mix(vec3(.03,.10,.17)+vec3(.35,.75,1.)*rm*.7,vec3(.75,.36,.04),sd);sp=4.;gl=120.;return;}
 if(id>4.5){c=vec3(.85,.03,.07);E=vec3(.5,.02,.05);sp=3.;gl=80.;return;}
 float f=.5+.5*dot(n,normalize(vec3(-.4,.7,.6)));float b=pow(.5+.5*sin(n.x*7.+n.y*9.+n.z*5.),2.);if(id>2.5)b=.35;c=mix(vec3(.80,.30,.01),vec3(1.,.66,.10),f);E=mix(vec3(.30,.09,.0),vec3(1.,.62,.14),f*.6+.4*b)*(id>2.5&&id<3.5?.26:id<2.5?(.25+.75*step(.5,fract(n.x*3.1+n.y*2.3))):.5);sp=2.6;gl=60.;}
