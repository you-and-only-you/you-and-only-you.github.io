import * as T from './vendor/three.module.min.js'
const {sin,cos,pow,sqrt,PI}=Math, tau=2*PI
let seed=3101
export const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function heart(t,a){
 const x=.995*pow(Math.max(0,1-t*t),.59)*(.94+.29*t)*(1-.46*Math.min(t,0)**2)*cos(a)
 return [x,t<0?.98*t:.83*t+(.75*pow(Math.abs(x),.56)-.32)*t**3,.515*sqrt(Math.max(0,1-t*t))*(1+.18*t)*sin(a)]
}
// Each blade is a curved fan. v follows the midrib, u runs along the lip.
function petal(layer,phase,u,v,open){
 const outside=1-layer/4
 const span=(.685+.13*layer)*(.66+.34*sqrt(v))
 const curl=.094*sin(3.2*u+phase*2)+.078*sin(6*u+phase)
 const angle=phase+u*span+.42*v+.27*open*v*(1-outside)
 const closed=(.14+.12*outside)*sin(2.62*v+.16)+.102*v
 const reach=.11+.72*outside
 const radius=closed*(1-open)+open*(.065+reach*pow(v,1.36)+.09*sin(PI*v)+curl*v*v*.36)
 const height=.84-.12*outside
 const rise=height*v*(1-open)+open*((.79-.30*outside)*sin(1.63*v)+.07*v-.12*outside*v**5)
 const y=.21+rise+v**3*(curl*.49-.21*u*u+.035*sin(phase))
 const z=radius*sin(angle)
 return [radius*cos(angle),y,z+.085*open*v]
}
function stem(t){return [.072*sin(5*t)-.072*sin(5)*t,-1.34+1.57*t,.045*sin(PI*t)]}
function flower(){
 const points=[]
 function add(fn,u,v,step,delay,ink,type){
  const state=o=>{
   const p=fn(u,v,o),a=fn(u-step/2,v,o),b=fn(u+step/2,v,o)
   return [p,b.map((x,j)=>x-a[j])]
  }
  points.push({states:[state(0),state(.5),state(1)],delay,ink,type})
 }
 for(let layer=0;layer<5;layer++){
  const n=[6,5,5,4,3][layer]
  for(let j=0;j<n;j++){
   const phase=tau*j/n+layer*2.39+random()*.14
   const fn=(u,v,o)=>petal(layer,phase,u,v,o)
   for(let row=0;row<17;row++){
    const v=.013+.987*row/16
    const cols=Math.round((4+5*v)*(1-layer*.09))
    for(let i=0;i<cols;i++)add(fn,2*(i+.5)/cols-1,v,2/cols,.135*layer+.045*random(),row===16?1.65:row===15?1.02:.52+.38*v,0)
   }
  }
 }
 for(let j=0;j<3;j++){
  const sign=j===1?1:-1,anchor=stem([.48,.63,.24][j]),size=j===2?.66:1
  const leaf=(u,v)=>[
   anchor[0]+size*sign*(.675*u-.083*v*sin(PI*u)),
   anchor[1]+size*(.23*sin(PI*u)-.062*u+.115*v*sin(PI*u)),
   anchor[2]+size*((j===2?.46:-.19)*u+.12*Math.abs(v)*sin(PI*u))]
  for(let row=0;row<13;row++)for(let i=0;i<12;i++)
   add(leaf,(i+.5)/12,row/6-1,1/12,0,row%6===0?1.8:1.04,1)
 }
 for(let j=0;j<3;j++)for(let i=0;i<55;i++){
  const fn=t=>{const p=stem(t);p[0]+=.019*cos(j*tau/3+5*t);p[2]+=.019*sin(j*tau/3+5*t);return p}
  add(fn,(i+.5)/55,0,1/55,0,2,2)
 }
 return points
}
export function geometry(words){
 const rose=flower(),N=rose.length
 // Match height bands and azimuth to retain the contour through the turn.
 const hearts=[]
 for(let row=0;row<56;row++){
  const t=(row+.5)/28-1
  const n=Math.round(N*(.32+.83*sqrt(1-t*t))/54.55)
  for(let i=0;i<n;i++){
   const a=tau*(i+.5*(row%2))/n,p=heart(t,a)
   hearts.push({p,a,width:Math.min(.124,5.55*sqrt(1-t*t)/n+.026)})
  }
 }
 hearts.sort((a,b)=>a.p[1]-b.p[1])
 rose.sort((a,b)=>a.states[0][0][1]-b.states[0][0][1])
 const data={}
 function put(key,v){(data[key]??=[]).push(...v)}
 for(let i=0;i<N;i++){
  const w=words[(i*47)%90],h=hearts[Math.floor(i*hearts.length/N)],p=rose[i]
  put('atlasBox',w.rect)
  put('home',[...h.p,h.width])
  put('info',[random(),p.delay,p.ink,p.type])
  put('meta',[Math.max(2.3,Math.min(w.ratio,10)),h.a,random(),random()])
  p.states.forEach(([pos,axis],j)=>{put('p'+j,pos);put('d'+j,axis)})
 }
 const geo=new T.InstancedBufferGeometry()
 const plane=new T.PlaneGeometry(1,1)
 geo.index=plane.index;geo.setAttribute('position',plane.attributes.position)
 geo.setAttribute('uv',plane.attributes.uv)
 for(const [key,a] of Object.entries(data))geo.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(a),a.length/N))
 geo.instanceCount=N
 return geo
}
