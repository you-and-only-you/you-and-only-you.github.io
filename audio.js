export async function soundtrack(){
 const clock=new AudioContext()
 if(clock.state==='running')await clock.suspend()
 let buffer
 for(const ext of ['m4a','mp3']){
  try{
   const r=await fetch('assets/luminary.'+ext)
   if(!r.ok)continue
   buffer=await clock.decodeAudioData(await r.arrayBuffer())
   if(Math.abs(buffer.duration-189.057)<.25)break
   buffer=null
  }catch{}
 }
 if(!buffer)throw Error('Audio unavailable')
 let start,source,ended=false
 return {clock,get time(){return ended?buffer.duration:clock.currentTime-start},
  get finished(){return ended},
  play(){
   const ready=clock.resume()
   if(!source){
    source=clock.createBufferSource()
    source.buffer=buffer
    source.connect(clock.destination)
    source.onended=()=>ended=true
    start=clock.currentTime+.94
    source.start(start)
   }
   return ready
  }}
}
