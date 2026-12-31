#version 300 es
precision highp float;
uniform vec2 res; uniform vec2 jitter; uniform int who; // 0 white god, 1 white goddess, 2 blue god, 3 blue goddess
uniform vec4 crop; // view window: center x, center y, half height, turn
out vec4 outColor;
const float PI=3.14159265;
const float SKIN=1.,CLOTH=2.,HAIR=3.,GOLD=4.,EYE=5.,BASE=6.,GRASS=7.,LEATHER=8.,BROW=9.,MOUTH=10.,CREST=11.,STEEL=12.,LASH=13.,WOOD=14.;
bool girl; bool blue;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 mir(vec3 p){return vec3(abs(p.x),p.yz);}
float hash(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*noise(p)+.25*noise(p*2.1)+.125*noise(p*4.3);}
void add(inout vec2 r,float d,float m){if(d<r.x)r=vec2(d,m);}

vec3 HEAD; vec3 handA,handB,elbA,elbB,shA,shB;

void pose(){
  if(girl){HEAD=vec3(0,2.13,.05);shA=vec3(-.33,1.55,0);shB=vec3(.33,1.55,0);
    elbA=vec3(-.66,1.42,.12);handA=vec3(-.74,1.80,.30);
    if(blue){elbB=vec3(.56,1.22,.0);handB=vec3(.62,.98,.28);}else{elbB=vec3(.60,1.22,-.08);handB=vec3(.33,1.02,.16);}}
  else{HEAD=vec3(0,2.2,.07);shA=vec3(-.47,1.55,0);shB=vec3(.47,1.55,0);
    elbA=vec3(-.84,1.36,.10);handA=vec3(-.84,1.80,.32);elbB=vec3(.83,1.22,-.10);handB=vec3(.44,1.02,.18);}
}

float torso(vec3 p){
  vec3 q=mir(p);float d;
  if(girl){
    d=ell(p-vec3(0,1.42,0),vec3(.31,.26,.2));
    d=smin(d,ell(q-vec3(.12,1.40,.10),vec3(.15,.13,.13)),.1);
    d=smin(d,ell(p-vec3(0,1.12,0),vec3(.205,.25,.165)),.14);
    d=smin(d,ell(p-vec3(0,.93,0),vec3(.27,.18,.2)),.12);
    d=smin(d,cone(q,vec3(0,1.72,0),vec3(.27,1.58,-.02),.085,.095),.1);
  }else{
    d=ell(p-vec3(0,1.42,-.02),vec3(.46,.32,.28));
    d=smin(d,ell(p-vec3(0,1.08,0),vec3(.29,.27,.22)),.16);
    d=smin(d,ell(q-vec3(.36,1.32,-.08),vec3(.14,.26,.16)),.12);
    d=smin(d,cone(q,vec3(0,1.86,-.04),vec3(.36,1.62,-.05),.14,.14),.12);
    d=smin(d,ell(q-vec3(.18,1.455,.205),vec3(.225,.150,.088)),.03);
    for(int i=0;i<3;i++)d=smin(d,ell(q-vec3(.075,1.22-.115*float(i),.205-.008*float(i)),vec3(.078,.060,.055)),.016);
  }
  return d;
}
float fist(vec3 p,vec3 c,float s){ // a hand closed around an upright shaft
  vec3 q=(p-c)/s;float d=rbox(q-vec3(0,0,-.02),vec3(.085,.10,.07),.05);
  for(int i=0;i<4;i++){float y=.078-.052*float(i);
    d=smin(d,cap(q,vec3(-.085,y,.02),vec3(-.03,y,.095),.031),.012);
    d=smin(d,cap(q,vec3(-.03,y,.095),vec3(.055,y,.075),.031),.012);}
  d=smin(d,cone(q,vec3(.085,-.02,.0),vec3(.045,.085,.105),.036,.031),.02);
  return d*s;
}
float arm(vec3 p,vec3 s,vec3 e,vec3 h,float k){
  float d=length(p-s)-.180*k;
  d=smin(d,cone(p,s,e,.125*k,.092*k),.035);
  vec3 m=mix(s,e,.52);
  d=smin(d,length(p-m-vec3(0,.045*k,.05*k))-.122*k,.035);
  d=smin(d,length(p-m+vec3(0,.05*k,.02*k))-.09*k,.07);
  d=smin(d,cone(p,e,h,.088*k,.066*k),.05);
  d=smin(d,length(p-mix(e,h,.3)-vec3(0,0,-.01))-.105*k,.08);
  return d;
}
float legs(vec3 p){
  vec3 q=mir(p);float k=girl?.84:1.;float x=girl?.145:.19;
  float d=cone(q,vec3(x-.02,.9,0),vec3(x,.47,.03),.17*k,.105*k);
  d=smin(d,length(q-vec3(x,.47,.07))-.085*k,.05);
  d=smin(d,cone(q,vec3(x,.45,.02),vec3(x,.12,-.01),.10*k,.066*k),.05);
  d=smin(d,ell(q-vec3(x+.012,.32,-.03),vec3(.105,.15,.115)*k),.06);
  d=smin(d,ell(q-vec3(x+.02,.055,.09),vec3(.088*k,.065,.165*k)),.05);
  for(int i=0;i<4;i++)d=smin(d,length(q-vec3(x-.035+.034*float(i),.036,.235*k-.012*float(i*i)*.6))-.03+.002*float(i),.015);
  return max(d,-p.y+.0);
}
// The head, in its own space, looking along +z.
float face(vec3 p){
  vec3 q=mir(p);float d=ell(p-vec3(0,.05,-.02),vec3(.365,.375,.355));
  if(girl){
    d=smin(d,ell(p-vec3(0,-.17,.09),vec3(.235,.19,.23)),.17);
    d=smin(d,length(p-vec3(0,-.30,.19))-.07,.11);
    d=smin(d,ell(q-vec3(.19,-.09,.215),vec3(.115,.095,.09)),.1);
    d=smax(d,-(ell(q-vec3(.145,.025,.385),vec3(.125,.115,.09))),.07);
    d=smin(d,cone(p,vec3(0,.05,.325),vec3(0,-.062,.385),.018,.034),.055);
    d=smin(d,length(q-vec3(.028,-.072,.362))-.018,.022);
    vec3 m=p-vec3(0,-.185,.325);m.y-=2.6*m.x*m.x;
    d=smin(d,ell(m-vec3(0,-.022,.004),vec3(.062,.022,.026)),.02);
    d=smin(d,ell(vec3(abs(m.x)-.022,m.y-.016,m.z-.003),vec3(.042,.016,.024)),.02);
    d=smax(d,-cap(vec3(m.x,m.y,m.z-.025),vec3(-.092,0,-.016),vec3(.092,0,-.016),.0075),.012);
  }else{
    d=smin(d,rbox(p-vec3(0,-.19,.09),vec3(.27,.17,.22),.14),.15);
    d=smin(d,length(p-vec3(0,-.33,.24))-.085,.09);
    d=smin(d,ell(q-vec3(.205,-.08,.22),vec3(.115,.09,.09)),.09);
    d=smax(d,-(ell(q-vec3(.145,.03,.385),vec3(.115,.085,.08))),.06);
    d=smin(d,cone(q,vec3(.04,.160,.325),vec3(.25,.150,.250),.040,.035),.07);
    d=smin(d,cone(p,vec3(0,.08,.335),vec3(0,-.065,.425),.034,.058),.05);
    d=smin(d,length(q-vec3(.052,-.075,.385))-.034,.03);
  }
  d=smin(d,cone(p,vec3(0,-.15,-.06),vec3(0,-.55,-.09),girl?.115:.2,girl?.1:.2),.07);
  vec3 e=q-vec3(.37,-.01,-.02);e.xz*=rot(.35);
  float ear=smax(ell(e,vec3(.045,.10,.07)),-ell(e-vec3(.035,.005,.012),vec3(.03,.065,.042)),.02);
  return smin(d,ear,.03);
}
vec3 eyeC(){return girl?vec3(.142,.02,.262):vec3(.138,.025,.268);}
float eyeR(){return girl?.102:.092;}
float lids(vec3 p){
  vec3 q=mir(p)-eyeC();float r=eyeR();
  float tilt=girl?.12:-.08;
  float up=smax(length(q)-r-.012,-(q.y-(girl?.086:.060)-q.x*tilt+(girl?4.2:2.5)*q.x*q.x),.008);
  float lo=smax(length(q)-r-.010,q.y+(girl?.080:.066),.008);
  return min(up,lo);
}
float lash(vec3 p){
  vec3 q=mir(p)-eyeC();float r=eyeR();
  float d=smax(length(q)-r-.019,abs(q.y-.083-q.x*.12+4.2*q.x*q.x)-.0085,.006);
  d=max(d,-q.z+.01);
  d=min(d,cone(q,vec3(.072,.068,.055),vec3(.122,.108,.045),.009,.002));
  d=min(d,cone(q,vec3(.086,.052,.042),vec3(.140,.076,.028),.008,.002));
  return d;
}
float lockk(vec3 p,vec3 a,vec3 b,vec3 c,float r1,float r2,float r3){ // one bent lock of hair
  float d=cone(p,a,b,r1,r2);return smin(d,cone(p,b,c,r2,r3),.03);
}
float strands(vec3 p,vec3 dir,float f){vec3 s=normalize(cross(dir,vec3(.3,.2,1.)));return .0045*sin(f*dot(p,s)+3.*sin(5.*dot(p,dir)));}

float godHair(vec3 p){
  vec3 q=mir(p);
  float d=ell(p-vec3(0,.10,-.07),vec3(.41,.40,.385));
  // clear the face
  d=smax(d,-ell(p-vec3(0,-.10,.42),vec3(.335,.335,.40)),.05);
  d=smax(d,-(p.y+.30),.06);
  // locks swept up and back from the forehead
  for(int i=0;i<5;i++){float t=(float(i)-2.)/2.;float k=1.-.25*abs(t);
    vec3 a=vec3(t*.27+.02,.255-.06*t*t,.27-.10*t*t),b=vec3(t*.36+.05,.44-.08*t*t,.23-.12*t*t),c=vec3(t*.40+.12,.50-.13*t*t,-.02);
    d=smin(d,lockk(p,a,b,c,.062*k,.105*k,.05),.022);}
  for(int i=0;i<4;i++){float t=float(i)/3.;
    vec3 a=vec3(.33+.03*t,.22-.17*t,.10-.05*t),b=vec3(.43,.12-.18*t,-.02-.03*t),c=vec3(.42-.02*t,-.02-.2*t,.03-.08*t);
    d=smin(d,lockk(q,a,b,c,.05,.075,.028),.02);}
  for(int i=0;i<3;i++){float t=float(i)-1.;
    d=smin(d,lockk(p,vec3(.2*t,.2,-.36),vec3(.24*t,-.1,-.42),vec3(.27*t,-.33,-.30),.11,.10,.04),.03);}
  return d+strands(p,normalize(vec3(.25,.6,-.7)),75.);
}
float godBeard(vec3 p){
  vec3 q=mir(p);
  float d=smax(ell(p-vec3(0,-.23,.10),vec3(.315,.23,.285)),-ell(p-vec3(0,-.01,.34),vec3(.262,.20,.30)),.04);
  d=smax(d,p.y-.02-1.5*max(abs(p.x)-.24,0.),.03);
  // curling locks, longer for the sky god
  float L=blue?.78:1.;
  d=smin(d,lockk(p,vec3(0,-.33,.27),vec3(.01,-.33-.17*L,.31),vec3(.05,-.33-.30*L,.25),.085,.085,.018),.02);
  for(int i=0;i<3;i++){float t=float(i);
    vec3 a=vec3(.10+.075*t,-.31+.055*t,.255-.055*t),b=vec3(.12+.085*t,-.31-.15*L+.07*t,.27-.07*t),c=vec3(.06+.10*t,-.31-.26*L+.085*t,.24-.06*t);
    d=smin(d,lockk(q,a,b,c,.078,.075,.018),.016);}
  d=smin(d,lockk(q,vec3(.30,.02,.10),vec3(.325,-.1,.10),vec3(.30,-.22,.13),.045,.06,.05),.03);
  d+=strands(vec3(p.x,p.y,p.z),vec3(0,1,0),80.)*1.1;
  // moustache
  float m=lockk(q,vec3(.018,-.128,.40),vec3(.10,-.155,.385),vec3(.205,-.125,.285),.036,.043,.010)+strands(p,vec3(1,0,0),110.)*.5;
  d=smax(d,-ell(p-vec3(0,-.195,.40),vec3(.075,.036,.09)),.02);
  return min(d,m);
}
float girlHair(vec3 p){
  vec3 q=mir(p);
  float d=ell(p-vec3(0,.09,-.05),vec3(.40,.40,.385));
  d=smax(d,-ell(p-vec3(0,-.11,.40),vec3(.315,.365,.36)),.03);
  d=smax(d,-(p.y+.20-.5*p.z),.05);
  // side-swept fringe
  for(int i=0;i<4;i++){float t=float(i)/3.;
    d=smin(d,lockk(p,vec3(-.10+.04*t,.40-.03*t,.17-.03*t),vec3(.10+.07*t,.31+.03*t,.31-.04*t),vec3(.30+.045*t,.10+.02*t,.225-.07*t),.055,.075,.02),.014);}
  for(int i=0;i<3;i++){float t=float(i)/2.;
    d=smin(d,lockk(p,vec3(-.09-.02*t,.40-.02*t,.16-.05*t),vec3(-.25-.05*t,.29,.24-.08*t),vec3(-.345-.02*t,.06,.16-.06*t),.05,.065,.02),.014);}
  // loose locks in front of the ears
  d=smin(d,lockk(q,vec3(.33,.12,.15),vec3(.37,-.08,.16),vec3(.31,-.27,.19),.035,.04,.008),.02);
  // a high ponytail falling over one shoulder
  float tail=length(p-vec3(.05,.46,-.17))-.135;
  tail=smin(tail,lockk(p,vec3(.05,.50,-.22),vec3(.40,.38,-.32),vec3(.52,-.02,-.22),.11,.135,.11),.05);
  tail=smin(tail,lockk(p,vec3(.52,-.02,-.22),vec3(.50,-.26,-.13),vec3(.60,-.40,-.05),.11,.08,.012),.04);
  d=min(d,tail);
  return d+strands(p,normalize(vec3(.8,-.3,.25)),70.);
}
float skirt(vec3 p,float top,float bot,float r1,float r2,float zs,out float fold){
  float t=clamp((top-p.y)/(top-bot),0.,1.);
  vec3 q=vec3(p.x,p.y,p.z/zs);
  float a=atan(q.x,q.z);
  fold=sin(a*13.+1.4*sin(a*3.+1.)+t*.8)+.35*sin(a*27.+2.);
  float r=mix(r1,r2,pow(t,.75))+.021*fold*smoothstep(0.,.5,t);
  float hem=bot+.022*sin(a*13.+1.)+.035*sin(a*2.+.6);
  float d=length(q.xz)-r;
  d=smax(d,p.y-top,.03);d=smax(d,hem-p.y,.02);
  return d*.62;
}
float bolt(vec2 p){ // zigzag, as a union of slanted bars
  float d=1e3;
  vec2 a[4]=vec2[4](vec2(.20,.60),vec2(-.11,.02),vec2(.13,.06),vec2(-.16,-.56));
  for(int i=0;i<3;i++){vec2 A=a[i],B=a[i+1];vec2 pa=p-A,ba=B-A;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
    float w=i==0?mix(.035,.085,h):i==1?.06:mix(.085,.004,h);d=min(d,length(pa-ba*h)-w);}
  return d;
}

vec2 map(vec3 p){
  vec2 r=vec2(1e3,0);
  // round base
  float br=.74;
  add(r,cyl(p-vec3(0,-.10,0),br,.095,.025),BASE);
  float gr=ell(p-vec3(0,-.03,0),vec3(br-.05,.055,br-.05))+.010*noise(p*22.);
  add(r,gr*.8,GRASS);
  float top=girl?1.02:1.0;
  // body
  float t=torso(p);
  float sk=t;
  sk=smin(sk,arm(p,shA,elbA,handA+vec3(0,-.07,-.03),girl?.72:1.),.05);
  sk=smin(sk,arm(p,shB,elbB,handB,girl?.72:1.),.05);
  sk=smin(sk,fist(p,handA,girl?.92:1.12),.02);
  {vec3 h=p-handB;h.xy*=rot(-.7);sk=smin(sk,fist(h,vec3(0),girl?.88:1.08),.02);}
  sk=min(sk,legs(p));
  vec3 hp=(p-HEAD);hp.xz*=rot(girl?.16:.12);hp.xy*=rot(girl?-.06:.03);
  float hs=girl?1.02:1.0;hp/=hs;
  sk=smin(sk,face(hp)*hs,.05);
  sk=min(sk,lids(hp)*hs);
  add(r,sk,SKIN);
  // eyes and brows
  vec3 hq=mir(hp);
  add(r,(length(hq-eyeC())-eyeR())*hs,EYE);
  {float lift=hp.x>0.?.012:0.;vec3 b=hq-vec3(0,lift,0);
   float d=girl?lockk(b,vec3(.070,.178,.338),vec3(.16,.208,.305),vec3(.25,.170,.240),.012,.016,.005)
               :lockk(b,vec3(.050,.172,.375),vec3(.15,.205,.340),vec3(.265,.150,.255),.028,.033,.010);
   add(r,d*hs,BROW);}
  if(girl)add(r,lash(hp)*hs,LASH);
  // clothes
  float f;
  float sr=girl?.225:.312;
  float s=skirt(p,top,girl?.50:.44,sr,girl?.40:.43,girl?.86:.84,f);
  float shell=t-.032;
  if(girl){
    // a draped bodice with a V neckline and gathered folds
    float line=p.y-(1.50+.55*abs(p.x+.03)-.05);
    float g=.008*sin(62.*(p.y*.75+abs(p.x)*.8));
    float b=smax(shell-g,line,.015);b=smax(b,.95-p.y,.02);
    s=smin(s,b*.85,.03);
  }
  {
    // the end of the toga, thrown over one shoulder
    vec2 n=normalize(vec2(.66,.60));float side=dot(p.xy-vec2(.22,1.42),vec2(n.x,-n.y));
    vec3 c=p;float w=girl?.105:.118;
    float band=abs(side)-w-.02*(1.5-p.y);
    float shl=min(t,length(p-shB)-(girl?.115:.165));
    float g=.011*sin(side*(girl?88.:66.));
    float b=smax(shl-.050-g,band,.022);b=smax(b,.93-p.y,.02);
    s=min(s,b*.85);
  }
  add(r,s,CLOTH);
  // belt with a buckle
  {float b=smax(max(t,-1.)-.062,abs(p.y-top+.0)-.036,.015);add(r,b,GOLD);
   add(r,ell(p-vec3(0,top,girl?.235:.285),vec3(.062,.058,.032)),GOLD);}
  // sandals and bracelets
  {vec3 q=mir(p);float lg=legs(p);
   float b=1e3;for(int i=0;i<3;i++)b=min(b,smax(lg-.014,abs(p.y-.13-.085*float(i)-.25*(q.x-.18)*(i==1?-1.:1.))-.014,.006));
   b=min(b,smax(lg-.013,abs(q.z-.13)-.02,.006));
   b=min(b,ell(q-vec3(girl?.162:.21,.012,.09),vec3(girl?.088:.105,.022,girl?.16:.185)));
   b=max(b,p.y-.40);add(r,b,LEATHER);
   vec3 d1=normalize(handA-elbA);float al=dot(p-elbA,d1);float L=length(handA-elbA);
   float k=girl?.72:1.;
   float a1=cone(p,elbA,handA,.100*k,.070*k);add(r,smax(a1-.018,abs(al-L*.62)-.055,.012),GOLD);
   vec3 d2=normalize(handB-elbB);al=dot(p-elbB,d2);L=length(handB-elbB);
   float a2=cone(p,elbB,handB,.100*k,.070*k);if(!(girl&&blue))add(r,smax(a2-.018,abs(al-L*.60)-.05,.012),GOLD);}
  // hair and headwear
  if(!girl){
    add(r,godHair(hp)*hs*.8,HAIR);add(r,godBeard(hp)*hs*.8,HAIR);
    add(r,ell(hp-vec3(0,-.205,.325),vec3(.075,.024,.045))*hs,MOUTH);
    // laurel wreath
    float w=1e3;for(int i=0;i<7;i++){float a=.35+.30*float(i);
      vec3 c=vec3(sin(a)*.435,.235+.03*cos(a*2.)-.02*float(i)*.6,cos(a)*.40-.06);
      vec3 q=hq-c;q.xz*=rot(a);q.xy*=rot(-.75);w=min(w,ell(q,vec3(.075,.034,.018)));
      q=hq-c-vec3(0,.055,0);q.xz*=rot(a);q.xy*=rot(.5);w=min(w,ell(q,vec3(.065,.03,.018)));}
    add(r,w*hs*.8,GOLD);
  }else if(!blue){
    add(r,girlHair(hp)*hs*.8,HAIR);
    // slim diadem and hair tie
    float o=ell(hp-vec3(0,.09,-.05),vec3(.425,.425,.41));
    vec3 q=hp;q.yz*=rot(.32);
    add(r,smax(o,abs(q.y-.235)-.018,.01)*hs*.8,GOLD);
    q=hp-vec3(.05,.455,-.16);add(r,(length(vec2(length(q.xy*vec2(1.,.8)-vec2(.02,0))-.12,q.z*.9))-.026)*.8,GOLD);
  }else{
    // hair falling below the helmet
    float h=1e3;for(int i=0;i<4;i++){float t2=float(i)/3.;
      h=smin(h,lockk(hq,vec3(.33-.05*t2,.02,.10-.17*t2),vec3(.40-.03*t2,-.22,.08-.2*t2),vec3(.36,-.46+.03*t2,.12-.15*t2),.055,.08,.015),.015);}
    h=min(h,ell(hp-vec3(0,-.12,-.2),vec3(.33,.35,.22)));
    add(r,(h+strands(hp,vec3(0,1,0),75.))*hs*.8,HAIR);
    // Corinthian helmet pushed back to show the face
    float o=ell(hp-vec3(0,.10,-.05),vec3(.435,.435,.42));
    float c=smax(o,-ell(hp-vec3(0,-.14,.42),vec3(.335,.40,.42)),.018);
    c=smax(c,-(hp.y+.16-.30*hp.z+.0),.02);
    add(r,c*hs*.85,GOLD);
    // raised rim around the face, and a brow point
    float rim=smax(o-.022,abs(ell(hp-vec3(0,-.14,.42),vec3(.35,.415,.44)))-.018,.012);rim=smax(rim,-(hp.y+.15-.3*hp.z),.02);
    add(r,rim*hs*.8,GOLD);
    // crest
    vec3 q=hp-vec3(0,.12,-.10);float rr=length(q.yz),an=atan(q.y,q.z);
    float cr=smax(abs(q.x)-.085+.03*smoothstep(.55,.75,rr),abs(rr-.60)-.165,.05);
    cr=smax(cr,-(an+.35-1.0*step(0.,-1.)),.02);
    cr=max(cr,(q.y<0.&&q.z<0.)?-1.:-(an-.30));
    cr=(q.y<-.30)?max(cr,-q.y-.30):cr;
    if(an<.30&&!(q.y<0.&&q.z<0.))cr=max(cr,.02);
    add(r,(cr+.006*sin(an*60.))*hs*.6,CREST);
    float hold=smax(abs(q.x)-.03,abs(rr-.425)-.035,.01);hold=max(hold,.24-q.y);add(r,hold*hs*.7,GOLD);
  }
  // what each one carries
  vec3 h=p-handA-vec3(.0,0,.045);
  if(who==0){vec3 q=h;q.xy*=rot(-.22);q.xz*=rot(-.25);
    float d2=bolt(q.xy-vec2(.02,.30));float d=smax(d2,abs(q.z)-.036,.022);add(r,d*.85,GOLD);}
  if(who==2){float d=cap(h,vec3(0,-1.86,0),vec3(0,.55,0),.030);
    d=min(d,lockk(mir(h),vec3(0,.52,0),vec3(.155,.58,0),vec3(.16,.88,0),.030,.032,.012));
    d=min(d,cone(h,vec3(0,.5,0),vec3(0,.98,0),.034,.010));
    vec3 q=mir(h);d=min(d,cone(q,vec3(.16,.80,0),vec3(.115,.77,0),.018,.004));
    d=min(d,length(h-vec3(0,.52,0))-.058);add(r,d,GOLD);}
  if(who==3){add(r,cap(h,vec3(0,-1.86,0),vec3(0,.62,0),.026),WOOD);
    vec3 q=h-vec3(0,.76,0);float d=max(abs(q.x)*.90+abs(q.y)*.36-.066,abs(q.z)*1.3+abs(q.x)*.55+abs(q.y)*.13-.045);add(r,d*.8,STEEL);
    add(r,cyl(h-vec3(0,.60,0),.042,.045,.012),GOLD);
    q=p-handB-vec3(.05,-.06,.13);q.xz*=rot(-.32);q.yz*=rot(-.12);
    float R=length(q.xy);float dome=.075*(1.-R*R/.12);
    add(r,smax(abs(q.z-dome)-.022,R-.315,.02)*.8,CLOTH);
    add(r,(length(vec2(R-.315,q.z-.012))-.034),GOLD);
    add(r,ell(q-vec3(0,0,.085),vec3(.085,.085,.05)),GOLD);
    float a=atan(q.y,q.x);float st=abs(fract(a/(2.*PI)*8.)-.5)*2.;
    add(r,max(smax(abs(q.z-dome-.018)-.018,R-.10-.13*smoothstep(.35,1.,st),.012),0.02-R)*.6,GOLD);
  }
  if(who==1){vec3 q=h-vec3(-.0,0,0);q.xy*=rot(-.10);
    // recurve bow: the limbs bend away from the string
    vec3 b=vec3(q.x,abs(q.y),q.z);
    float d=cone(b,vec3(0,0,0),vec3(.035,.22,0),.036,.032);
    d=smin(d,cone(b,vec3(.035,.22,0),vec3(.17,.50,0),.032,.024),.02);
    d=smin(d,cone(b,vec3(.17,.50,0),vec3(.17,.62,0),.024,.018),.03);
    d=smin(d,cone(b,vec3(.17,.62,0),vec3(.11,.68,0),.018,.012),.02);
    add(r,d,GOLD);
    add(r,cap(b,vec3(.175,.0,0),vec3(.175,.60,0),.0065),STEEL);
  }
  return r;
}
vec3 normal(vec3 p){vec2 e=vec2(1,-1)*.0012;return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shadow(vec3 o,vec3 d){float r=1.,t=.02;for(int i=0;i<48;i++){float h=map(o+d*t).x;r=min(r,5.*h/t);t+=clamp(h,.015,.14);if(r<.005||t>3.5)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=6;i++){float h=.012+.05*float(i-1);o+=(h-map(p+n*h).x)*s;s*=.72;}return clamp(1.-2.1*o,0.,1.);}
vec3 sky(vec3 d){vec3 c=mix(vec3(.55,.50,.45),vec3(.80,.90,1.05),smoothstep(-.3,.6,d.y));
  c+=vec3(1.9,1.75,1.5)*smoothstep(.80,.93,dot(d,normalize(vec3(-.55,.65,.55))));c+=vec3(.6,.75,1.)*smoothstep(.75,.95,dot(d,normalize(vec3(.85,.3,.2))));return c;}

void main(){
  girl=(who==1||who==3);blue=who>=2;pose();
  vec2 uv=(gl_FragCoord.xy+jitter-.5*res)/res.y*2.*crop.z+crop.xy;
  float pitch=.36;vec3 fw=vec3(0,-sin(pitch),-cos(pitch)),up=vec3(0,cos(pitch),-sin(pitch)),rt=vec3(1,0,0);
  vec3 target=vec3(0,1.25,0);float D=11.;
  vec3 ro=target-fw*D,rd=normalize(fw*D+rt*uv.x+up*uv.y);
  ro.xz*=rot(crop.w);rd.xz*=rot(crop.w);
  float t=D-3.;vec2 h;bool hit=false;
  for(int i=0;i<220;i++){h=map(ro+rd*t);if(h.x<.0007){hit=true;break;}t+=h.x*.72;if(t>D+3.5)break;}
  if(!hit){outColor=vec4(0);return;}
  vec3 p=ro+rd*t,n=normal(p),v=-rd;float m=h.y;
  vec3 team=blue?vec3(.045,.20,.66):vec3(.93,.92,.90);
  vec3 col=vec3(.8);float rough=.5,spec=.25,metal=0.,sss=0.;
  vec3 hp=(p-HEAD);hp.xz*=rot(girl?.16:.12);hp.xy*=rot(girl?-.06:.03);hp/=girl?1.02:1.;
  if(m==SKIN){
    // polished marble with faint veins, and a little warmth in the cheeks
    float v1=abs(fbm(p*2.6+3.*fbm(p*1.7))-.42);col=mix(vec3(.60,.60,.64),vec3(.80,.765,.73),smoothstep(.0,.035,v1)*.55+.45);
    float ch=exp(-40.*dot(mir(hp)-vec3(.215,-.09,.27),mir(hp)-vec3(.215,-.09,.27)));col=mix(col,vec3(.93,.62,.55),.42*ch);
    col=mix(col,vec3(.90,.62,.56),.25*exp(-160.*dot(hp-vec3(0,-.065,.43),hp-vec3(0,-.065,.43))));
    if(girl){vec3 q=hp-vec3(0,-.187,.345);q.y-=2.6*q.x*q.x;float l=smoothstep(.0,.018,.036-abs(q.y)-.30*abs(q.x))*step(0.,q.z+.08);col=mix(col,vec3(.72,.27,.27),.85*l);}
    rough=.32;spec=.35;sss=1.;}
  else if(m==CLOTH){col=team;rough=.8;spec=.08;sss=blue?.15:.5;
    if(who==3&&p.x>.35&&p.z>.25){rough=.3;spec=.4;}
    // a border along the hem
    float y=girl?.50:.44;float a=atan(p.x,p.z);float hem=y+.022*sin(a*13.+1.)+.035*sin(a*2.+.6);
    if(p.y<hem+.075&&p.y>hem+.042&&length(p.xz)<.55&&p.y<.7)col=blue?vec3(.95,.72,.25):vec3(.82,.60,.20);}
  else if(m==HAIR){col=blue?vec3(.80,.78,.77):vec3(.93,.60,.17);rough=.4;spec=.3;sss=.4;}
  else if(m==BROW){col=blue?(girl?vec3(.42,.30,.24):vec3(.62,.60,.60)):vec3(.60,.33,.08);rough=.7;spec=.1;}
  else if(m==GOLD){col=vec3(1.,.56,.13);rough=.25;metal=1.;}
  else if(m==STEEL){col=vec3(.86,.89,.93);rough=.25;metal=1.;}
  else if(m==LEATHER){col=vec3(.36,.17,.07);rough=.6;}
  else if(m==WOOD){col=vec3(.42,.21,.09);rough=.5;}
  else if(m==LASH){col=vec3(.05,.03,.03);rough=.6;spec=.1;}
  else if(m==MOUTH){col=vec3(.72,.33,.30);rough=.4;}
  else if(m==CREST){col=blue?vec3(.05,.22,.72):vec3(.8,.1,.05);rough=.7;spec=.1;}
  else if(m==GRASS){float g=noise(p*30.);col=mix(vec3(.13,.33,.07),vec3(.30,.55,.14),g);rough=.9;spec=.03;}
  else if(m==BASE){
    float a=atan(p.x,p.z)/(2.*PI)*26.;float u=fract(a),w=clamp((p.y+.175)/.13,0.,1.);
    vec3 A=blue?vec3(.05,.20,.62):vec3(.90,.89,.86),B=blue?vec3(.93):vec3(.42,.42,.46);
    // Greek key
    bool k=(w>.84||w<.12)||(u<.13)||(u<.75&&w>.62&&w<.76&&u>.0)||(u>.62&&u<.75&&w>.32&&w<.76)||(u>.34&&u<.75&&w>.32&&w<.45);
    col=(p.y<-.012&&length(p.xz)>.70)?(k?B:A):vec3(.80,.79,.77);rough=.45;}
  else if(m==EYE){
    vec3 c=eyeC();float s=sign(hp.x);vec3 q=(vec3(hp.x*s,hp.yz)-c)/eyeR();q.x*=s;
    vec3 g=normalize(vec3(-.13,.10,1.));g.x+=-.10*s;g=normalize(g); // a slight look towards the viewer
    float d=acos(clamp(dot(normalize(q),g),-1.,1.));
    vec3 ic=who==0?vec3(.10,.42,.75):who==1?vec3(.16,.48,.22):who==2?vec3(.05,.45,.55):vec3(.40,.20,.07);
    float R=girl?.60:.56;
    col=vec3(.93,.92,.91);
    vec3 iris=mix(ic*1.7,ic*.55,smoothstep(.25,R,d));iris*=.85+.3*noise(vec3(atan(q.y-g.y,q.x-g.x)*7.,1.,1.));
    iris*=mix(1.,1.5,smoothstep(.1,-.5,q.y-g.y));
    col=mix(iris,col,smoothstep(R-.02,R+.03,d));col=mix(col,ic*.12,smoothstep(.07,0.,abs(d-R+.02))*.8);
    col=mix(vec3(.008),col,smoothstep(.27,.31,d));rough=.05;spec=1.;}
  vec3 L=normalize(vec3(-.55,.80,.62));
  float nl=dot(n,L),sh=shadow(p+n*.006,L),oc=ao(p,n);
  float wrap=.28*sss;float dif=clamp((nl+wrap)/(1.+wrap),0.,1.);
  vec3 S=mix(vec3(sh),pow(vec3(sh),vec3(.55,.85,1.)),sss);
  vec3 lig=vec3(2.5,2.22,1.90)*dif*S;
  lig+=vec3(.42,.53,.70)*(.55+.45*n.y)*oc;
  lig+=vec3(.42,.36,.28)*clamp(.5-.5*n.y,0.,1.)*oc*.7;
  lig+=vec3(.45,.42,.40)*clamp(dot(n,normalize(vec3(.5,.1,.85))),0.,1.)*oc;
  lig+=sss*vec3(.28,.10,.06)*smoothstep(-.35,.15,nl)*smoothstep(.5,.05,nl)*(.3+.7*sh);
  float fr=pow(1.-clamp(dot(n,v),0.,1.),4.);
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.5)*clamp(dot(n,normalize(vec3(.75,.45,-.5)))+.25,0.,1.);
  vec3 rf=reflect(rd,n);
  vec3 c;
  if(metal>.5){float o=mix(.35,1.,oc);c=col*sky(rf)*o*mix(.55,1.,sh)*1.0+col*lig*.32;}
  else{c=col*lig;
    vec3 H=normalize(L+v);float e=mix(900.,14.,sqrt(rough));
    c+=spec*pow(clamp(dot(n,H),0.,1.),e)*(rough<.1?3.:1.3)*sh;
    c+=spec*sky(rf)*(.04+.5*fr)*oc*.6;}
  c+=vec3(.75,.88,1.)*rim*.55*oc;
  if(m==EYE){ // shade under the lid, and a clean catchlight
    vec3 q=mir(hp)-eyeC();c*=mix(.55,1.,smoothstep(.095,.03,q.y));
    vec3 k=(hp-vec3(sign(hp.x)*eyeC().x,eyeC().yz))/eyeR();
    c=mix(c,vec3(1.6),smoothstep(.13,.09,length(k.xy-vec2(-.30,.27))));c=mix(c,vec3(.9),.7*smoothstep(.09,.05,length(k.xy-vec2(.08,-.20))));}
  c*=.40;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
  c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12);
  outColor=vec4(clamp(c,0.,1.),1.);
}
