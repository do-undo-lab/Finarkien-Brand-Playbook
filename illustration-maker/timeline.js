/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
let trimIn=0,trimOut=0,looping=true,tickId=0
const rail=$('#rail'),fpsControl=$('#fps')
for(const opt of $('#rate').options)fpsControl.add(new Option(opt.value+' fps',opt.value,false,opt.selected))
const precise=t=>clock(Math.round(t*1000)/1000)+'.'+String(Math.round(t*1000)%1000).padStart(3,'0')
const frameCount=rate=>Math.max(1,Math.ceil((trimOut-trimIn)*rate-1e-7))
function playhead(){
 const t=media.currentTime
 $('#current').textContent=precise(t);$('#seek').value=t
 rail.style.setProperty('--time',100*t/media.duration+'%')
}
function tick(){
 cancelAnimationFrame(tickId)
 if(!video||busy)return
 if(!media.paused&&media.currentTime>=trimOut){
  if(looping)media.currentTime=trimIn
  else{media.pause();media.currentTime=trimOut}
 }
 playhead();redraw()
 if(!media.paused)tickId=requestAnimationFrame(tick)
}
function showTrim(){
 rail.style.setProperty('--in',100*trimIn/media.duration+'%')
 rail.style.setProperty('--out',100*trimOut/media.duration+'%')
 $('#inTime').value=trimIn.toFixed(3)
 $('#outTime').value=trimOut.toFixed(3)
 $('#inGrip').title='Start at '+precise(trimIn)+' (I)'
 $('#outGrip').title='End at '+precise(trimOut)+' (O)'
 $('#length').textContent=+(trimOut-trimIn).toFixed(3)+' s'
 $('#length').title=frameCount(+fpsControl.value)+' frames'
}
function jump(t){
 media.pause();media.currentTime=clamp(t,0,media.duration);playhead()
}
function trim(start,t,move=true){
 const min=Math.min(1/+fpsControl.value,media.duration)
 if(start)trimIn=clamp(t,0,Math.max(0,trimOut-min))
 else trimOut=clamp(t,Math.min(media.duration,trimIn+min),media.duration)
 showTrim()
 if(move)jump(start?trimIn:trimIn+(frameCount(+fpsControl.value)-1)/+fpsControl.value)
}
function setupTimeline(){
 media.loop=false;trimIn=0;trimOut=media.duration
 $('#duration').textContent=precise(trimOut);$('#seek').max=trimOut
 media.onplay=()=>{playState();tick()}
 media.onpause=()=>{playState();if(!busy)tick()}
 media.onseeked=()=>{if(media.paused&&!busy)tick()}
 media.onended=()=>{if(looping&&!busy&&!$('#exportModal').open&&!$('#cropDialog').open){media.currentTime=trimIn;playClip()}}
 showTrim();playState();tick()
}
function playClip(){
 if(media.currentTime<trimIn||media.currentTime>=trimOut-.0001)media.currentTime=trimIn
 media.play().catch(()=>notify('This video cannot be played. Try MP4 or WebM.'))
}
$('#play').onclick=()=>media.paused?playClip():media.pause()
$('#seek').oninput=e=>jump(+e.target.value)
$('#loop').onclick=()=>{looping=!looping;$('#loop').setAttribute('aria-pressed',looping)}
$('#backFrame').onclick=()=>jump(media.currentTime-1/+fpsControl.value)
$('#nextFrame').onclick=()=>jump(media.currentTime+1/+fpsControl.value)
$('#untrim').onclick=()=>{trimIn=0;trimOut=media.duration;showTrim()}
fpsControl.onchange=()=>{$('#rate').value=fpsControl.value;showTrim()}
for(const side of ['in','out']){
 const start=side==='in',handle=$('#'+side+'Grip'),input=$('#'+side+'Time')
 $('#set'+(start?'In':'Out')).onclick=()=>trim(start,media.currentTime,false)
 input.onchange=()=>input.value===''?showTrim():trim(start,+input.value)
 handle.onpointerdown=e=>{
  const r=rail.getBoundingClientRect(),t=start?trimIn:trimOut
  handle.setPointerCapture(e.pointerId)
  handle.onpointermove=evt=>trim(start,t+media.duration*(evt.clientX-e.clientX)/r.width)
  handle.onlostpointercapture=()=>handle.onpointermove=null
 }
 handle.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopPropagation()
   trim(start,(start?trimIn:trimOut)+(e.key==='ArrowLeft'?-1:1)/+fpsControl.value)
  }
 }
}

// Keep the crop in original source pixels, independent of preview scale and zoom.
const cropDialog=$('#cropDialog'),cropStage=$('#cropStage'),selection=$('#selection')
let box
function updateSize(force=false){
 const w=state.crop?.w||sourceW,h=state.crop?.h||sourceH
 $('#crop').setAttribute('aria-pressed',!!state.crop)
 if(!force&&w===W&&h===H)return
 W=w;H=h
 const ratio=Math.min(3200/Math.max(W,H),Math.max(1,1800/Math.max(W,H)))
 for(const c of [$('#source'),$('#result')]){
  c.width=Math.max(1,Math.round(W*ratio));c.height=Math.max(1,Math.round(H*ratio))
 }
 $('#size').textContent=W+' × '+H+' px'
 setZoom(1)
}
function fitFrame(){
 const area=$('#cropArea'),r=Math.min(area.clientWidth/sourceW,area.clientHeight/sourceH)
 cropStage.style.width=sourceW*r+'px';cropStage.style.height=sourceH*r+'px'
}
new ResizeObserver(fitFrame).observe($('#cropArea'))
const fullBox=()=>({x:0,y:0,w:sourceW,h:sourceH})
const ratioLock=()=>$('#aspect').value==='source'?sourceW/sourceH:+$('#aspect').value
function displayBox(){
 box.w=clamp(Math.round(box.w),1,sourceW);box.h=clamp(Math.round(box.h),1,sourceH)
 box.x=clamp(Math.round(box.x),0,sourceW-box.w);box.y=clamp(Math.round(box.y),0,sourceH-box.h)
 for(const k of 'xywh')$('#c'+k).value=box[k]
 Object.assign(selection.style,{left:100*box.x/sourceW+'%',top:100*box.y/sourceH+'%',width:100*box.w/sourceW+'%',height:100*box.h/sourceH+'%'})
 $('#applyCrop').disabled=box.w/box.h>24||box.h/box.w>24
 $('#applyCrop').title=$('#applyCrop').disabled?'Use an aspect ratio between 1:24 and 24:1':''
}
$('#crop').onclick=()=>{
 if(video)media.pause()
 box=clone(state.crop||fullBox());$('#aspect').value='0'
 const c=$('#frame'),scale=Math.min(1,1600/Math.max(sourceW,sourceH))
 c.width=Math.max(1,Math.round(sourceW*scale));c.height=Math.max(1,Math.round(sourceH*scale))
 c.getContext('2d').drawImage(media,0,0,c.width,c.height)
 cropDialog.showModal();fitFrame();displayBox()
}
$('#closeCrop').onclick=()=>cropDialog.close()
$('#clearCrop').onclick=()=>{box=fullBox();$('#aspect').value='0';displayBox()}
$('#applyCrop').onclick=()=>{
 save();state.crop=box.w===sourceW&&box.h===sourceH?null:clone(box)
 cropDialog.close();sync();setZoom(1)
}
$('#aspect').onchange=()=>{
 const ratio=ratioLock();if(!ratio)return
 const w=Math.min(sourceW,sourceH*ratio),h=w/ratio
 box={w,h,x:(sourceW-w)/2,y:(sourceH-h)/2};displayBox()
}
for(const k of 'xywh')$('#c'+k).onchange=e=>{
 const ratio=ratioLock()
 if(e.target.value!=='')box[k]=+e.target.value
 if(ratio&&(k==='w'||k==='h')){
  box.w=Math.min(sourceW,sourceH*ratio,k==='w'?box.w:box.h*ratio)
  box.h=box.w/ratio
 }
 displayBox()
}
selection.onpointerdown=e=>{
 const from=clone(box),rect=cropStage.getBoundingClientRect(),corner=e.target.dataset.handle
 const sx=corner?.includes('w')?-1:1,sy=corner?.includes('n')?-1:1
 const x=from.x+(sx<0?from.w:0),y=from.y+(sy<0?from.h:0)
 selection.setPointerCapture(e.pointerId)
 selection.onpointermove=t=>{
  const dx=(t.clientX-e.clientX)*sourceW/rect.width,dy=(t.clientY-e.clientY)*sourceH/rect.height
  if(!corner){box.x=from.x+dx;box.y=from.y+dy}
  else{
   const maxW=sx>0?sourceW-x:x,maxH=sy>0?sourceH-y:y
   const ratio=ratioLock()
   let w=clamp(from.w+dx*sx,Math.min(4,maxW),maxW),h=clamp(from.h+dy*sy,Math.min(4,maxH),maxH)
   if(ratio){w=Math.min(maxW,maxH*ratio,Math.abs(dx)>Math.abs(dy)*ratio?w:h*ratio);h=w/ratio}
   box={x:x-(sx<0?w:0),y:y-(sy<0?h:0),w,h}
  }
  displayBox()
 }
 selection.onlostpointercapture=()=>selection.onpointermove=null
}
