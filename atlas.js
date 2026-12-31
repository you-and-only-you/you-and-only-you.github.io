import * as T from './vendor/three.module.min.js'
export async function typography(words){
 if(words.length!==90||new Set(words.map(w=>w.lang)).size!==90||new Set(words.map(w=>w.text)).size!==90)throw Error('Language data')
 await Promise.all([...new Set(words.map(w=>w.font))].map(async name=>{
  const font=new FontFace(name,'url(fonts/'+name+'.woff2)')
  document.fonts.add(await font.load())
 }))
 await document.fonts.ready
 const sheet=document.createElement('canvas')
 sheet.width=2048;sheet.height=2048
 const c=sheet.getContext('2d')
 c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='white';c.shadowColor='rgba(255,255,255,.55)';c.shadowBlur=4
 words.forEach((w,i)=>{
  c.direction=w.dir;c.font='64px '+w.font
  const m=c.measureText(w.text)
  const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  const width=Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
  const scale=Math.min(478/width,72/h)
  w.ratio=width/h;w.advance=m.width/64
  w.rect=[(i%4*512+256)/2048,1-(Math.floor(i/4)*88+44)/2048,(width*scale+6)/2048,(h*scale+6)/2048]
  c.save();c.translate(i%4*512+256,Math.floor(i/4)*88+44);c.scale(scale,scale)
  c.fillText(w.text,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
  c.restore()
 })
 const tex=new T.CanvasTexture(sheet)
 tex.minFilter=T.LinearMipmapLinearFilter
 return tex
}
