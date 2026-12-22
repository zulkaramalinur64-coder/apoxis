#define STOP 5.
#define FOG0 50.
#define FOG1 .0
uniform vec3 B0,B1;
vec2 setMap(vec3 p){return vec2(p.z+30.,1.);}
float glow(float k){return 0.;}
bool rim(float k){return true;}
float refl(float k,vec3 p){return 0.;}
//---MAT---
vec3 bg(vec3 d){vec2 q=d.xy/max(-d.z,.1)-vec2(0,.02);float a=atan(q.y,q.x),r=length(q);float s=smoothstep(-.12,.12,sin(a*9.+.35));vec3 c=mix(B0,B1,s*.75);c*=1.45-1.9*r*r;c+=B1*.9*exp(-r*r*18.);return max(c,vec3(.01));}
void setMat(float id,vec3 p,vec3 n,inout vec3 c,inout vec3 E,inout float sp,inout float gl){c=vec3(0);E=bg(normalize(p-ro));sp=0.;}
