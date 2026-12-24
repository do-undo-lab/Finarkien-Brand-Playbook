/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const defaults={crop:null,density:70,preset:0,inks:null,colorSplit:14,shapes:[0,2,1],bg:'#0d0e11',brightness:0,contrast:0,saturation:100,hue:0,value:100,cut:0.32,mid:6.96,high:21.12,curves:[[25,50,75],[25,50,75],[25,50,75],[25,50,75]]}
const palettes=[
 ['Positive gradient','#759534','#c2e835','#63d0e0'],
 ['Negative gradient','#dbb3a5','#d87e7c','#994025'],
 ['Positive two-color','#63d0e0','#d8ff5b'],['Negative two-color','#ed6a42','#ffd1ba'],
 ['Positive single','#d8ff5b'],['Positive alternate','#63d0e0'],['Negative single','#ed6a42']
]
const clone=x=>JSON.parse(JSON.stringify(x))
let sourceW=1080,sourceH=1080
let state=clone(defaults),media=null,W=1080,H=1080,video=false,filename='Lamp.png',mode='illustration',channel=0
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v))
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4)
function curveAt(points,t){
 const i=Math.min(3,Math.floor(t*4)),a=[0,...points,100]
 return (a[i]+(a[i+1]-a[i])*(t*4-i))/100
}
let transformKey,previousTransform
function transform(){
 const sig=JSON.stringify(state)
 if(sig===transformKey)return previousTransform
 transformKey=sig
 const {curves,brightness,contrast,hue,saturation,value}=state
 const gain=contrast>0?1/Math.max(.001,1-contrast/100):1+contrast/100
 const bias=0.5-0.5*gain+brightness/100*(contrast>0?gain:1)
 const tables=curves.slice(1).map(points=>Float32Array.from({length:4097},(_,i)=>curveAt(curves[0],curveAt(points,clamp(i/4096*gain+bias)))))
 const v=value/100
 return previousTransform=(r,g,b)=>{
  if(hue||saturation!==100){
   const m=Math.max(r,g,b),d=m-Math.min(r,g,b)
   let h=d?((m===r?(g-b)/d:m===g?2+(b-r)/d:4+(r-g)/d)+6+hue/60)%6:0
   const c=Math.min(m,d*saturation/100)
   const hsv=n=>m-c*clamp(Math.min((n+h)%6,4-(n+h)%6))
   r=hsv(5);g=hsv(3);b=hsv(1)
  }
  return .2126*tables[0][Math.round(clamp(r*v)*4096)]+.7152*tables[1][Math.round(clamp(g*v)*4096)]+.0722*tables[2][Math.round(clamp(b*v)*4096)]
 }
}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const sample=canvas(1,1), sampler=sample.getContext('2d',{willReadFrequently:true})
// The fourth mark is the rounded triangle in the Finarkein logo.
const shapes=[...glyphPaths,'M172 540C172 320 190 172 319 172C448 172 908 411 908 540S448 908 319 908C190 908 172 760 172 540Z']
const paths=shapes.map(d=>new Path2D(d))
function twoColor(){return palettes[state.preset].length===3}
function paletteColors(){return state.inks||palettes[state.preset].slice(1)}
// Each tone band has one shape. Two-color palettes can split any band between both inks.
function stamps(){
 const inks=paletteColors()
 const result=[]
 state.shapes.forEach((shape,band)=>{
  if(twoColor())inks.forEach(color=>result.push({shape,color}))
  else result.push({shape,color:inks[[0,2,1][band]]||inks[0]})
 })
 return result
}
let cache=[],cacheKey=''
function drawRegion(ctx,w,h){
 const {x,y}=state.crop||{x:0,y:0}
 ctx.drawImage(media,x,y,W,H,0,0,w,h)
}
function grid(){
 const rows=state.density,cols=Math.max(1,Math.round(W/H*rows))
 if(cols*rows>1200000)throw Error('Reduce grid density for this wide image.')
 if(sample.width!==cols||sample.height!==rows){sample.width=cols;sample.height=rows}
 sampler.clearRect(0,0,cols,rows)
 sampler.imageSmoothingQuality='medium'
 drawRegion(sampler,cols,rows)
 const p=sampler.getImageData(0,0,cols,rows).data,adjust=transform()
 const marks=stamps(),groups=marks.map(()=>[]),dual=twoColor()
 for(let i=0;i<p.length;i+=4){
  if(p[i+3]<120)continue
  let lum=100*adjust(linear[p[i]],linear[p[i+1]],linear[p[i+2]])
  if(lum<state.cut)continue
  const band=lum<state.mid?0:lum<state.high?1:2
  groups[dual?band*2+Number(lum>=state.colorSplit):band].push(i/4)
 }
 return {cols,rows,groups,marks}
}
function paint(target,bg=state.bg,opacity=1){
 const {cols,rows,groups,marks}=grid()
 const ctx=target.getContext('2d'),w=target.width,h=target.height
 ctx.clearRect(0,0,w,h)
 if(bg!=='transparent'){ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)}
 const dx=w/cols,dy=h/rows,res=Math.max(32,Math.ceil(Math.min(dx,dy)*2))
 const key=res+'-'+JSON.stringify(marks)
 if(key!==cacheKey){
  cacheKey=key
  cache=marks.map(({color,shape})=>{
   const c=canvas(res,res),x=c.getContext('2d')
   x.scale(res/1080,res/1080);x.fillStyle=color;x.fill(paths[shape]);return c
  })
 }
 ctx.globalAlpha=opacity
 groups.forEach((group,k)=>{
  for(const n of group)ctx.drawImage(cache[k],(n%cols)*dx,Math.floor(n/cols)*dy,dx,dy)
 })
 ctx.globalAlpha=1
}
function makeSvg(w,h,bg){
 const {cols,rows,groups,marks}=grid()
 const def=marks.map(({color,shape},i)=>'<path id="s'+i+'" fill="'+color+'" d="'+shapes[shape]+'"/>').join('')
 let content='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" preserveAspectRatio="none" width="'+w+'" height="'+h+'" viewBox="0 0 '+cols*1080+' '+rows*1080+'"><defs>'+def+'</defs>'
 if(bg!=='transparent')content+='<rect width="100%" height="100%" fill="'+bg+'"/>'
 groups.forEach((group,k)=>{for(const n of group)content+='<use xlink:href="#s'+k+'" x="'+(n%cols)*1080+'" y="'+Math.floor(n/cols)*1080+'"/>'})
 return new Blob([content+'</svg>'],{type:'image/svg+xml'})
}
let drawId=0
function redraw(){
 if(!drawId)drawId=requestAnimationFrame(()=>{
  drawId=0
  if(!media||media.readyState<2)return
  if(mode!=='illustration'){
   const c=$('#source'),g=c.getContext('2d')
   g.clearRect(0,0,c.width,c.height);drawRegion(g,c.width,c.height)
  }
  if(mode!=='original')paint($('#result'),'transparent')
 })
}
