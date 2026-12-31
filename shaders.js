export const vertex=`
attribute vec4 atlasBox,home,info,meta;
attribute vec3 p0,p1,p2,d0,d1,d2;
uniform float time,birth,morph,bloom,beat,energy,opacity;
varying vec2 coord;
varying vec3 tint;
varying float strength;
vec3 curve(vec3 a,vec3 b,vec3 c,float t){
 return mix(mix(a,b,t),mix(b,c,t),t)+2.*t*(1.-t)*(b-.5*(a+c));
}
void main(){
 float r=info.x, s=meta.z, q=meta.w;
 float u=smoothstep(.0,.68,birth-.32*s);
 float m=smoothstep(0.,.61,morph-.27*r-.12*(home.y+.95)*.55);
 float o=smoothstep(0.,.41,bloom-info.y);
 vec3 target=curve(p0,p1,p2,o),axis=curve(d0,d1,d2,o);
 float lift=.32*smoothstep(.03,.94,bloom);
 if(info.w<.5)target.y+=lift;
 if(info.w>1.5)target.y+=lift*smoothstep(-.51,.21,target.y);
 float wave=beat*(.88+.12*sin(home.y*6.-time*6.));
 if(info.w<.5){
   float spinFlower=o*(time-141.)*.039;
   mat2 rot=mat2(cos(spinFlower),sin(spinFlower),-sin(spinFlower),cos(spinFlower));
   target.xz=rot*target.xz;
   axis.xz=rot*axis.xz;
   float incline=.76*o;
   mat2 tip=mat2(cos(incline),sin(incline),-sin(incline),cos(incline));
   target.yz=tip*(target.yz-vec2(.21,0.))+vec2(.21,0.);
   axis.yz=tip*axis.yz;
 }
 vec3 h=home.xyz*vec3(1.+.035*wave,1.+.022*wave,1.+.084*wave);
 h.y+=.012*wave*cos(meta.y*2.);
 float angle=6.283*r+2.7*u;
 vec3 cloud=vec3(cos(angle)*(.48+q*1.52),(q-.5)*3.2,sin(angle)*1.6);
 vec3 pos=mix(mix(cloud,h,u),target,m);
 float sweep=sin(3.141593*m);
 pos.xz+=sweep*vec2(.19*cos(meta.y+3.*m)+.16*(q-.5),.31*sin(meta.y+3.*m));
 pos.y+=sweep*.35*(s-.5);
 vec4 eye=modelViewMatrix*vec4(pos,1.);
 vec3 tangent=mat3(modelViewMatrix)*axis;
 float tilt=atan(tangent.y*tangent.x,tangent.x*tangent.x+.000075);
 tilt=clamp(tilt,-1.36,1.36);
 if(info.w>1.5)tilt=1.48;
 float spin=m*tilt+(1.-m)*(.06*sin(meta.y+time*.65)+.08*(q-.5)+(1.-u)*(r-.5)*1.5);
 float width=mix(home.w*(1.+1.55*(1.-u)),clamp(length(tangent.xy)*.94,.027,.185),m);
 if(info.w>1.5)width*=1.+m*(.17+.77*bloom);
 float height=mix(.031,clamp(width/meta.x,info.w>.5?.019:.012,.034),m);
 width=mix(width,min(width,height*meta.x*1.35),.73);
 vec2 corner=position.xy*vec2(width,height);
 eye.xy+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*corner;
 gl_Position=projectionMatrix*eye;
 coord=atlasBox.xy+(uv-.5)*atlasBox.zw;
 float depth=(modelViewMatrix*vec4(pos,0.)).z;
 float light=smoothstep(-.32,.42,depth);
 float edge=smoothstep(1.,1.62,info.z);
 vec3 pink=mix(vec3(.8,.115,.39),vec3(1.,.61,.8),.25+.68*light+.07*r);
 vec3 rose=mix(vec3(.82,.025,.32),vec3(1.,.23,.59),.28+.5*light);
 rose=mix(rose,vec3(1.,.69,.84),edge);
 if(info.w>.5)rose=vec3(.47,.56,.54)*(.91+.09*light);
 tint=mix(pink,rose,m);
 float visibility=mix(.095+.78*light,(info.w>.5?.88:(.34+.42*light))*info.z,m);
 if(info.w>1.5)visibility*=1.-.89*m*smoothstep(-.05,.30,target.y)*bloom;
 if(info.w<.5)visibility*=1.+.48*o;
 strength=opacity*smoothstep(0.,.095,birth-.19*s)*visibility*(.70+.32*q+.19*energy+.115*wave);
}
`
export const fragment=`
uniform sampler2D letters;
varying vec2 coord;
varying float strength;
varying vec3 tint;
void main(){
 float a=texture2D(letters,coord).a;
 gl_FragColor=vec4(tint,clamp(a*strength*1.44,0.,1.));
}
`
export const dustVS=`
attribute float seed;
uniform float time,energy,dpr;
varying float glow;
void main(){
 vec3 p=position;
 p.x+=.12*sin(time*.16+seed*44.);
 p.y+=.16*cos(time*.18+seed*77.);
 p.z+=.14*sin(time*.24+seed);
 vec4 e=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*e;
 gl_PointSize=dpr*(2.6+pow(seed,12.)*13.)*4./(-e.z);
 glow=(.52+.34*sin(seed*123.+time*(.56+seed))+.19*energy);
}
`
export const dustFS=`
uniform float alpha;
varying float glow;
void main(){
 vec2 d=abs(gl_PointCoord-.5)*2.;
 float k=exp(-dot(d,d)*6.)+.62*exp(-min(d.x,d.y)*18.-length(d)*2.5);
 gl_FragColor=vec4(1.,.75,.87,k*glow*alpha);
}
`
