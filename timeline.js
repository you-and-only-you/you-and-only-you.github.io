// Seconds from decoded sample zero. Downbeats follow the recurring 1.778 s accents.
export const cue={birth:57.52,formed:71.75,turn:85.74,morph:99.96,bud:114.19,
 open:120.64,full:149.74,fade:169.29,black:174.63,message:175.15,
 goodbye:181.74,dark:184.41,signature:184.95,hold:188.35}
export const beat=60/135
export function smooth(a,b,t){
 const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
export function pulse(t){
 const p=((t-.3033)/(beat*2)%1+1)%1
 return Math.exp(-((p-.12)**2)*155)+.48*Math.exp(-((p-.37)**2)*240)
}
// Grouped rhythmic subdivisions, 90 slots, normalized to the first orchestral lift.
const groups=[[7,1],[6,2],[5,2],[4,4],[3,6],[2,9],[1.5,8],[1,15],[.5,43]]
const lengths=groups.flatMap(([n,count])=>Array(count).fill(n*beat))
export const cuts=[cue.birth]
for(const length of lengths.reverse())cuts.unshift(cuts[0]-length)
cuts[0]=0
export function intensity(data,t){
 const i=Math.floor(t*10),f=t*10-i
 return (data[i]||0)*(1-f)+(data[i+1]||0)*f
}
