import * as T from './vendor/three.module.min.js'
import {geometry,heart,random} from './geometry.js'
import {vertex,fragment,dustVS,dustFS} from './shaders.js'
import {cue as c,smooth as S,pulse} from './timeline.js'
function jewel(){
 const g=new T.BufferGeometry(),pts=[],idx=[]
 for(let i=0;i<=52;i++)for(let j=0;j<=80;j++){
  pts.push(...heart(i/26-1,j*Math.PI/40))
  const k=i*81+j
  if(i&&j)idx.push(k-82,k-1,k,k-82,k,k-81)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals()
 return new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,
 uniforms:{fade:{value:1}},
 vertexShader:`varying vec3 n; varying vec3 p;
 void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 n; varying vec3 p; uniform float fade;
 void main(){
 vec3 N=normalize(n);if(N.z<0.)N=-N;
 float rim=pow(1.-abs(N.z),2.);
 float shine=pow(max(0.,dot(N,normalize(vec3(-.44,.6,.77)))),22.);
 float glow=pow(max(0.,dot(N,normalize(vec3(.58,.55,.72)))),8.);
 vec3 col=mix(vec3(.7,.025,.26),vec3(1.,.51,.74),clamp(.65+.4*p.y-.27*p.x,0.,1.));
 col+=vec3(.39,.47,.42)*(rim+shine+.38*glow);
 gl_FragColor=vec4(col,fade);}`}))
}
export function stage(canvas,words,tex){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'})
 const camera=new T.PerspectiveCamera(36,1,.1,30),world=new T.Scene()
 const icon=jewel(),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,300)
 ortho.position.z=120
 const params={letters:tex,time:0,energy:0,birth:0,morph:0,bloom:0,beat:0,opacity:0,dpr:1,alpha:0}
 const U=Object.fromEntries(Object.entries(params).map(([k,value])=>[k,{value}]))
 function material(v,f){return new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:U,
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false})}
 const body=new T.Mesh(geometry(words),material(vertex,fragment))
 body.frustumCulled=false;world.add(body)
 const stars=new T.BufferGeometry(),pos=[],seeds=[]
 for(let i=0;i<1300;i++){
  pos.push((random()-.5)*12,(random()-.5)*9,(random()-.5)*5)
  seeds.push(random())
 }
 stars.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 stars.setAttribute('seed',new T.Float32BufferAttribute(seeds,1))
 const dust=new T.Points(stars,material(dustVS,dustFS))
 world.add(dust)
 let W,H,quality=1,dpr,frames=0,slow=0
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight
  if(!W||!H)return
  dpr=Math.min(devicePixelRatio,2.6,Math.sqrt(3600000/(W*H)))*quality
  renderer.setPixelRatio(dpr);renderer.setSize(W,H,false)
  U.dpr.value=dpr
  stars.setDrawRange(0,Math.round(1300*quality))
  camera.aspect=W/H;camera.updateProjectionMatrix()
  ortho.left=-W/2;ortho.right=W/2;ortho.top=H/2;ortho.bottom=-H/2;ortho.updateProjectionMatrix()
 }
 resize()
 function mini(el,t,fade,scale){
  const b=el.getBoundingClientRect()
  icon.position.set(b.left+b.width/2-W/2,H/2-b.top-b.height/2,0)
  icon.rotation.set(-.07,.24*Math.sin(t*1.1),-.09)
  icon.scale.setScalar(b.width*.43*scale)
  icon.material.uniforms.fade.value=fade
  renderer.render(icon,ortho)
 }
 function render(t,en){
  const born=S(c.birth,c.formed,t),m=S(c.morph,c.bud,t),o=S(c.open,c.full,t)
  const opacity=1-S(c.fade,c.black,t)
  U.time.value=t;U.energy.value=en;U.beat.value=pulse(t)
  U.birth.value=Math.max(born,Math.min(1,Math.max(0,(t-c.birth)/(c.formed-c.birth))));U.morph.value=m;U.bloom.value=o;U.opacity.value=opacity
  U.alpha.value=S(0,5,t)*opacity*(.48+.58*S(3,c.birth,t))
  body.visible=t>=c.birth
  const turn=S(c.formed,c.morph,t)
  const yaw=turn*Math.PI*2+.24*Math.sin(t*.23)*(1-turn)+m*((.3-.16*o)*Math.sin((t-114)*.18))
  body.rotation.set(.07*Math.sin(t*.2)*(1-m)+m*(.08+.04*o),yaw,-.035*m,'ZXY')
  body.position.y=.075*m-.064*o
  dust.rotation.y=.035*Math.sin(t*.072);dust.rotation.z=t*.003
  const portrait=Math.min(1,W/H)
  const heartD=3.96/portrait
  const roseD=Math.max(4.99+.12*o,(3.03+.7*o)/portrait)
  camera.position.z=T.MathUtils.lerp(heartD,roseD,m)*(1+.135*Math.sin(m*Math.PI)+.018*Math.sin(.28*t)-.022*en)
  renderer.render(world,camera)
 }
 resize();renderer.initTexture(tex);renderer.compile(world,camera);renderer.compile(icon,ortho)
 render(154,.7);renderer.clear()
 return {render,mini,resize,clear:()=>renderer.clear(),
  adapt(dt){
   if(dt>28)slow++
   if(++frames===90){
    const prev=quality
    if(slow>33)quality=Math.max(.65,quality-.15)
    else if(slow<3)quality=Math.min(1,quality+.05)
    if(prev!==quality)resize()
    frames=slow=0
   }
  },renderer,count:body.geometry.instanceCount}
}
