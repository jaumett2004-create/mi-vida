// Escenas de los fondos. u = posición con el orbe en el centro y radio 1.
precision highp float;
uniform vec2 C;uniform vec2 r;uniform float S,semilla,ss;uniform int m;uniform vec4 mini;uniform vec4 loma;
const vec3 VI=vec3(.36,.26,1.),NA=vec3(1.,.36,.08),CI=vec3(.16,.74,1.),RO=vec3(1.,.22,.52);
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*ns(vec3(p,float(i)*7.3));p=mat2(.8,.6,-.6,.8)*p*2.03;a*=.5;}return s;}
float fs(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*ns(vec3(p,float(i)*7.3));p=mat2(.8,.6,-.6,.8)*p*2.03;a*=.42;}return s;}
// velos de luz dentro del cristal, recorridos paso a paso (por eso tienen profundidad)
vec3 dentro(vec3 o,vec3 d,float fino,float calor){
 float L=-2.*dot(o,d);vec3 s=vec3(0.);float tr=1.,j=h1(vec3(gl_FragCoord.xy,1.));
 for(int i=0;i<90;i++){
  vec3 p=o+d*L*(float(i)+j)/90.,q=p*fino+semilla;
  for(int k=0;k<5;k++){float n=float(k);q+=.58*sin(q.yzx*(1.15+n*.42)+vec3(1.7,3.9,.4)*n+semilla);}
  float a=sin(q.x*1.5+q.y*.8),b=sin(q.z*1.3-q.x*.6+1.);
  float v1=exp(-a*a*140.),v2=exp(-b*b*70.);
  vec3 c1=mix(mix(VI,NA,smoothstep(-.3,.8,sin(q.y*.7+p.y*1.6)+calor)),RO,.35*smoothstep(.2,1.,sin(q.z)));
  vec3 c2=mix(mix(CI,VI,smoothstep(-.5,.7,sin(q.x*.8))),NA,clamp(calor,0.,.9));
  float dt=L/90.;
  s+=tr*dt*(c1*(v1*4.2+.10)+c2*(v2*2.6+.07)+vec3(1.,.9,.85)*v1*v2*7.);
  tr*=exp(-dt*(.45+v1*1.1+v2*.7));
 }
 return s;
}
float caja(vec3 q,vec3 L,vec2 t,float b){vec3 U=normalize(cross(vec3(0,1,0),L)),V=cross(L,U);float z=dot(q,L);if(z<=0.)return 0.;vec2 e=abs(vec2(dot(q,U),dot(q,V))/z)-t;return smoothstep(b,-b,max(e.x,e.y));}
vec3 orbe(vec2 u,float fino,float calor,float exp_,float refl){
 float d=min(length(u),.9999);vec3 n=vec3(u,sqrt(1.-d*d)),v=vec3(0,0,-1);
 vec3 t=refract(v,n,1./1.32),k=dentro(n,t,fino,calor)*exp_;
 float F=.04+.96*pow(1.-n.z,4.5);vec3 q=reflect(v,n);
 float g=caja(q,normalize(vec3(-.62,.68,.45)),vec2(.34,.46),.03);
 k+=vec3(1.,.98,.96)*g*(.30+.7*F)*refl*(.55+.45*ns(q*3.));
 k+=vec3(.7,.82,1.)*caja(q,normalize(vec3(.86,-.25,.32)),vec2(.10,.85),.05)*.32*refl;
 k+=mix(CI,NA,smoothstep(-.7,.7,u.x*.7-u.y*.7))*F*.75*refl;
 return k;
}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float papel(vec2 p){vec2 w=vec2(fb(p*1.3),fb(p*1.3+9.))*1.2;float f=1.-abs(2.*ns(vec3((p+w)*vec2(9.,34.),2.))-1.);float f2=1.-abs(2.*ns(vec3((p.yx-w)*vec2(12.,40.),5.))-1.);return fb(p*7.)*.55+pow(f,7.)*.16+pow(f2,7.)*.14+ns(vec3(p*95.,1.))*.10;}
float muro(vec2 p){float a=fs(p*1.6),b=fb(p*9.+a*2.);return a*.50+b*.075+ns(vec3(p*70.,2.))*.010;}
float nieve(vec2 p){return fs(p*vec2(1.5,1.9)+3.)*1.0+fs(p*vec2(3.,15.)+fs(p*1.6)*5.)*.055+fb(p*26.)*.012;}
// la loma: misma cuenta que en el .cjs para que la frase la siga
float cima(float x){float t=x/r.x;return loma.x+(loma.y-loma.x)*(t*t*(3.-2.*t))+loma.z*sin(t*5.3+.6);}
void main(){
 vec2 fc=gl_FragCoord.xy,u=(fc-C)/S,q=vec2(fc.x-.5*r.x,fc.y)/r.y;
 float d=length(u),px=1.2/S;vec3 k=vec3(0.);
 if(m==0){ // papel visto desde arriba: el orbe hace sombra y deja pasar luz de color
  vec2 e=vec2(.004,0.);float a=papel(u),gx=papel(u+e.xy)-a,gy=papel(u+e.yx)-a;
  float luz=1.+(gx*.75-gy*.75)*2.3;
  k=vec3(.80,.725,.615)*(.90+.18*a)*luz;
  k*=1.+.30*exp(-dot(u-vec2(-1.7,2.6),u-vec2(-1.7,2.6))*.10)-.10*smoothstep(1.5,6.,d);
  vec2 D=vec2(1.25,-1.35);float t=clamp(dot(u,D)/dot(D,D),0.,1.);float sd=length(u-D*t)-(.97-.05*t);
  float bl=.035+.42*t;float sh=smoothstep(bl,-bl,sd);
  k*=mix(vec3(1.),vec3(.30,.25,.27),sh*(.95-.35*t));
  k*=1.-.5*exp(-max(d-1.,0.)*7.)*step(1.,d);
  vec2 f=u-D*.90;float ang=atan(f.y,f.x);float z=dot(f,normalize(D)),y=dot(f,normalize(vec2(-D.y,D.x)));
  float ca=exp(-(z*z*5.+y*y*7.))*(.55+.9*ns(vec3(f*3.4,semilla)));
  float hilo=exp(-pow(abs(length(f*vec2(1.,1.1))-.52+.10*sin(ang*3.+1.)),1.)*34.)*smoothstep(-1.,.8,z);
  k+=(mix(mix(NA,RO,smoothstep(-.4,.4,y)),CI,smoothstep(.1,.6,z)))*(ca*.75+hilo*.55);
 }
 if(m==1){ // muro de hormigón a oscuras: lo ilumina el propio orbe
  vec2 e=vec2(.006,0.);float a=muro(u);vec3 N=normalize(vec3(-(muro(u+e.xy)-a)/e.x*.34,-(muro(u+e.yx)-a)/e.x*.34,1.));
  vec3 l=vec3(-u,.95);float q2=dot(l,l);l/=sqrt(q2);float an=atan(u.y,u.x);
  vec3 c=mix(mix(NA,RO,.5+.5*sin(an+.4)),mix(VI,CI,.5+.5*sin(an*2.-1.)),smoothstep(-.4,.75,sin(an+2.5)));
  c=mix(c,vec3(1.,.82,.68),.34);
  k=(.25+.95*a)*c*max(dot(N,l),0.)*1.25/(.55+.30*q2+.06*q2*q2);
  k*=mix(1.,.32,smoothstep(1.6,4.6,u.y));
 }
 if(m==2){ // eclipse: el orbe enorme tapa la luz
  float al=atan(u.x,u.y),w=exp(-al*al*7.5),w2=exp(-al*al*2.2);
  float o=max(d-1.,0.);
  k=vec3(1.,.42,.12)*(.55*exp(-o*46.)*w2+.30*exp(-o*13.)*w)+vec3(1.,.86,.66)*(3.2*exp(-o*210.)*w2+1.1*exp(-o*85.)*w)+vec3(.42,.10,.55)*.13*exp(-o*5.)*w2;
  k+=vec3(1.)*pow(max(0.,1.-length((fract(fc/(ss*44.))-.5-(vec2(h1(vec3(floor(fc/(ss*44.)),1.)),h1(vec3(floor(fc/(ss*44.)),2.)))-.5)*.8)*44.)/1.5),1.)*step(.955,h1(vec3(floor(fc/(ss*44.)),4.)))*.45*h1(vec3(floor(fc/(ss*44.)),6.));
 }
 if(m==4){ // ladera nevada de noche; el orbe la sube
  float f=cima(fc.x),t=(f-fc.y)/r.x;
  vec2 g=vec2(fc.x/r.x*2.2,log(max(t,0.)*5.+.35)*1.5)+t*vec2(.8,0.);
  k=vec3(.010,.011,.016)+vec3(.05,.055,.085)*exp(-max(-t,0.)*3.2);
  if(t>-.002){
   vec2 e=vec2(.004,0.);float a=nieve(g);vec3 N=normalize(vec3(-(nieve(g+e.xy)-a)/e.x*.20,-(nieve(g+e.yx)-a)/e.x*.22,1.));
   float l=max(dot(N,normalize(vec3(-.74,.34,.58))),0.);
   vec3 nv=mix(vec3(.030,.036,.055),vec3(.44,.47,.56),smoothstep(.05,1.,l))*(.80+.35*a);
   nv*=mix(1.,.10,smoothstep(.0,.85,t));
   nv+=vec3(.6)*step(.9985,h1(vec3(floor(fc/ss/1.6),2.)))*l*.45;
   vec3 lo=vec3(-u,.55);float q2=dot(lo,lo);nv+=mix(NA,RO,smoothstep(-1.,2.,u.x))*max(dot(N,lo/sqrt(q2)),0.)*(.3+a)*1.5/(q2*(.6+.3*q2));
   nv*=1.-.75*exp(-dot((u-vec2(.12,-1.02))*vec2(1.3,3.6),(u-vec2(.12,-1.02))*vec2(1.3,3.6))*1.6);
   k=mix(k,nv,smoothstep(-.0012,.0012,t+.0012*(ns(vec3(fc/ss*.08,1.))-.5)*4.));
  }
 }
 if(m==3){ // de lo diminuto a lo enorme: el borde de un orbe gigante, al rojo
  float o=max(d-1.,0.);float an=atan(u.y,u.x);
  k=vec3(.010,.006,.012)+(vec3(1.,.30,.05)*(.75*exp(-o*17.)+.20*exp(-o*5.))+vec3(1.,.72,.40)*.9*exp(-o*80.))*(.5+.5*ns(vec3(an*3.,o*2.,semilla)));
 }
 // orbe
 if(d<1.+px){
  vec3 c;
  if(m==2){float z=sqrt(max(1.-d*d,0.)),al=atan(u.x,u.y);
   c=dentro(vec3(u,z),refract(vec3(0,0,-1),vec3(u,z),.76),2.6,.15);
   c=c*c*.20*smoothstep(.0,.9,d)*(.15+.85*exp(-al*al*3.))+vec3(1.,.50,.20)*pow(1.-z,7.)*1.5*exp(-al*al*4.)+vec3(.5,.35,1.)*pow(1.-z,3.)*.10;}
  else if(m==3){c=orbe(u,1.9,.45,.40,.0);c=c*c*2.4;float z=sqrt(max(1.-d*d,0.));c+=vec3(1.,.52,.18)*pow(1.-z,4.5)*1.9;}
  else if(m==0)c=orbe(u,1.35,.0,1.15,1.15)+vec3(.80,.72,.61)*.16*smoothstep(.2,1.,d);
  else if(m==1)c=orbe(u,1.35,.05,.62,.55),c=c*c*1.15+c*.12;
  else c=orbe(u,1.35,.10,.60,.9),c=c*c*1.15+c*.12;
  k=mix(k,c,smoothstep(1.+px,1.-px,d));
 }
 if((m==1||m==4)&&d>1.)k+=mix(NA,VI,.5+.5*sin(atan(u.y,u.x)))*(.32*exp(-(d-1.)*5.5)+.35*exp(-(d-1.)*26.));
 if(mini.z>0.){vec2 w=(fc-mini.xy)/mini.z;float e=length(w),p2=1.2/mini.z;
  k+=vec3(1.,.42,.14)*(.55*exp(-max(e-1.,0.)*2.2)+.09*exp(-max(e-1.,0.)*.5))*step(1.,e);
  if(e<1.+p2)k=mix(k,orbe(w,1.3,.35,.9,.8),smoothstep(1.+p2,1.-p2,e));}
 k=m==0?pow(clamp(k*1.02,0.,1.),vec3(.98)):pow(aces(k*.95),vec3(1./2.05));
 // grano de película
 float gr=h1(vec3(floor(fc/ss),7.))+h1(vec3(floor(fc/ss),13.))-1.;
 k+=gr*(m==0?.022:.030)*(.35+.65*sqrt(dot(k,vec3(.33))));
 gl_FragColor=vec4(clamp(k,0.,1.),1.);
}
