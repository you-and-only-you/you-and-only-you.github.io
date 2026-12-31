import {soundtrack} from './audio.js'
import {typography} from './atlas.js'
import {stage} from './stage.js'
import {cue as c,cuts,smooth as S,intensity,pulse} from './timeline.js'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),start=$('start'),word=$('word'),notice=$('notice')
function message(text,action){
 notice.hidden=false;notice.disabled=false;notice.textContent=text;notice.onclick=action
}
async function load(path){
 const r=await fetch(path)
 if(!r.ok)throw Error(path)
 return r.json()
}
async function init(){
 if(!canvas.getContext('webgl2',{alpha:true,antialias:false})||!window.AudioContext){
  message('This experience needs WebGL 2 and audio. Tap to retry.',()=>location.reload());return
 }
 const [words,data,audio]=await Promise.all([load('languages.json'),load('assets/energy.json'),soundtrack()])
 const film=stage(canvas,words,await typography(words))
 let playing=false,lost=false,prev=-1,last=0,raf,ended=false
 function phrase(i){
  if(prev===i)return
  prev=i
  const w=words[i]
  word.textContent=w.text;word.lang=w.lang;word.dir=w.dir
  word.style.fontFamily=w.font
  word.style.fontSize=Math.min(78,Math.min(innerWidth,innerHeight)*.117,innerWidth*.8/w.advance)+'px'
 }
 function show(t){
  const en=intensity(data,t)
  if(t<c.birth){
   const i=Math.max(0,cuts.findIndex(v=>v>t)-1)
   phrase(i)
   const f=(t-cuts[i])/(cuts[i+1]-cuts[i])
   const k=i<6?.26:.08
   word.style.opacity=S(0,k,f)*(1-S(1-k,1,f))
   word.style.transform='translate(-50%,-50%) scale('+(1+.037*f+.013*en)+')'
  }else word.style.opacity=0
  const glow=S(c.birth,c.formed,t)*(1-S(c.fade,c.black,t))
  $('aura').style.opacity=glow*(.51+.36*en+.08*pulse(t))
  $('aura').style.transform='translate(-50%,-50%) translateY('+(-23*S(c.morph,c.bud,t))+'vmin)'
  if(t<c.black)film.render(t,en)
  else{
   const a=S(c.message,c.message+1.85,t)*(1-S(c.goodbye,c.dark,t))
   $('end').style.opacity=a
   if(a>0)film.mini($('tiny'),t,a,1+.074*pulse(t))
   else film.clear()
   $('credit').style.opacity=S(c.signature,c.hold,t)
  }
 }
 function frame(now){
  if(lost||document.hidden||ended)return
  const t=playing?audio.time:-1
  if(t<0){
   const p=S(-.94,-.07,t)
   start.style.opacity=1-p
   film.mini($('gem'),now/1000,1-p,1+.04*Math.sin(now*.0028)+.24*Math.sin(Math.PI*S(-.94,-.24,t)))
  }else{
   start.hidden=true
   show(t)
   if(t>c.birth&&t<c.fade)film.adapt(now-last)
   if(audio.finished){ended=true;$('credit').style.opacity=1;return}
  }
  last=now;raf=requestAnimationFrame(frame)
 }
 function loop(){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
 function resume(){
  if(lost||document.hidden||ended)return
  notice.hidden=true
  if(playing)audio.play().catch(()=>message('Touch to resume',resume))
  loop()
 }
 function suspend(){cancelAnimationFrame(raf);if(playing&&!ended)audio.clock.suspend().catch(()=>{})}
 start.onclick=()=>{
  if(playing)return
  playing=true;start.disabled=true
  resume()
 }
 audio.clock.onstatechange=()=>{
  if(playing&&!ended&&!lost&&!document.hidden&&audio.clock.state!=='running')
   message('Touch to resume',resume)
  else if(!lost)notice.hidden=true
 }
 addEventListener('resize',()=>{prev=-1;film.resize();loop()})
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume())
 addEventListener('pagehide',suspend);addEventListener('pageshow',resume)
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;suspend();message('Graphics paused. Touch to reload.',()=>location.reload())
 })
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;film.resize();resume()})
 notice.hidden=true;start.disabled=false;loop()
}
init().catch(e=>{console.error(e);message('Unable to load. Touch to retry.',()=>location.reload())})
