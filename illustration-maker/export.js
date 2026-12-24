/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
const modal=$('#exportModal'),format=$('#format'),scale=$('#scale'),rate=$('#rate'),alpha=$('#alpha')
const webm=window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&MediaRecorder.isTypeSupported('video/webm')
let busy=false,cancelled=false
$('#export').onclick=()=>{
 if(!media)return
 showMenu(false)
 if(video)media.pause()
 format.innerHTML=''
 if(video){
  format.add(new Option('MOV • QuickTime','mov'))
  if(webm)format.add(new Option('WebM video','webm'))
  format.add(new Option('PNG sequence (.zip)','zip'))
 }
 format.add(new Option(video?'PNG • Current frame':'PNG image','png'))
 format.add(new Option(video?'SVG • Current frame':'SVG vector','svg'))
 alpha.checked=video||state.bg==='transparent'
 rate.value=fpsControl.value
 refreshForm();modal.showModal()
}
function refreshForm(){
 const f=format.value,movie=f==='webm',zip=f==='zip',mov=f==='mov'
 $('#codecRow').hidden=!mov
 $('#rateRow').hidden=!(movie||zip||mov);$('#alphaRow').hidden=movie
 const max=movie||mov?4096:8192,mp=movie||mov?8500000:33554432
 const top=Math.min(4,max/Math.max(W,H),Math.sqrt(mp/(W*H)))
 const choices=[.25,.5,1,2,3,4].filter(x=>x<=top)
 if(!choices.length||top<1&&!choices.includes(top))choices.push(top)
 scale.innerHTML=''
 for(const x of choices){
  const [w,h]=dimensions(x)
  scale.add(new Option(w+' × '+h+' px  ('+Math.round(100*x)+'%)',x))
 }
 scale.value=String(Math.max(...choices.filter(x=>x<=(video?1:2))))
 $('#download').textContent=zip?'Download ZIP':'Download '+f.toUpperCase()
 note()
}
function dimensions(x){return [W,H].map(n=>Math.max(1,Math.round(n*x)))}
function note(){
 const f=format.value
 const frames=video?frameCount(+rate.value):0
 const msg=video?precise(trimIn)+' – '+precise(trimOut)+' · '+frames+' frames. ':''
 $('#note').textContent=f==='webm'?msg+'Silent video with a solid background. Keep the tab visible.':f==='zip'?msg+'PNG sequence up to 500 MB.':f==='mov'?msg+($('#codec').value==='prores'?'ProRes 4444 for video editors. ':'Legacy codec. Some players cannot open Animation. ')+'Silent. '+($('#codec').value==='prores'?'Large files, up to 3.9 GB.':'Up to 750 MB.'):f==='svg'?'Scalable vector shapes for design tools.':''
 $('#opacityRow').hidden=f!=='mov'||!alpha.checked
 $('#pct').textContent=$('#opacity').value+'%';track($('#opacity'))
 $('#download').disabled=false
}
format.onchange=()=>{if(format.value==='mov')alpha.checked=true;refreshForm()}
rate.onchange=()=>{fpsControl.value=rate.value;showTrim();note()}
$('#codec').onchange=note;alpha.onchange=note;$('#opacity').oninput=note
function cancel(){if(busy){cancelled=true;$('#status').textContent='Cancelling…'}else modal.close()}
$('#close').onclick=$('#stop').onclick=cancel
modal.oncancel=e=>{if(busy){e.preventDefault();cancel()}}
function png(c){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Choose a smaller resolution.')),'image/png'))}
function seek(t){
 return new Promise((resolve,reject)=>{
  if(t===media.currentTime&&!media.seeking)return resolve()
  const done=()=>{clearTimeout(timer);resolve()}
  const timer=setTimeout(()=>{media.removeEventListener('seeked',done);reject(Error('Could not seek this video.'))},10000)
  media.addEventListener('seeked',done,{once:true});media.currentTime=t
 })
}
function progress(label,fraction){$('#status').textContent=label;$('#progress progress').value=fraction}
async function diskOutput(codec,w,h,n,name){
 if(codec!=='prores'||!window.showSaveFilePicker||w*h*n<90000000)return null
 try{
  const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'QuickTime movie',accept:{'video/quicktime':['.mov']}}]})
  return await handle.createWritable()
 }catch(err){
  if(err.name==='SecurityError')return null
  throw err
 }
}
function saveDownload(blob,name){
 if(!blob||!blob.size)throw Error('Empty export. Try a different resolution.')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),300000)
}
async function sequence(c,bg,fps,isMov=false,stream=null){
 const count=frameCount(fps),files={}
 let movie
 if(isMov){
  try{movie=await movieWriter(c.width,c.height,fps,$('#codec').value,stream)}
  catch(e){throw Error('Cannot start the MOV encoder. Try QuickTime Animation or lower the resolution.')}
 }
 try{
 const ctx=isMov?c.getContext('2d',{willReadFrequently:true}):null
 const opacity=isMov&&bg==='transparent'?+$('#opacity').value/100:1
 let size=0
 for(let i=0;i<count;i++){
  if(cancelled)return
  progress('Rendering frame '+(i+1)+' of '+count,i/count)
  await seek(trimIn+i/fps)
  if(cancelled)return
  paint(c,bg,opacity)
  if(isMov){
   await movie.append(ctx.getImageData(0,0,c.width,c.height).data)
   continue
  }
  const blob=await png(c)
  size+=blob.size
  if(size>500000000)throw Error('The sequence exceeds 500 MB. Reduce resolution or frame rate.')
  files['frame-'+String(i+1).padStart(6,'0')+'.png']=new Uint8Array(await blob.arrayBuffer())
 }
 if(isMov){progress('Checking MOV frame index…',1);return movie.finish()}
 return new Blob([fflate.zipSync(files,{level:0})],{type:'application/zip'})
 }finally{movie?.close?.()}
}
async function record(c,bg,fps){
 await seek(trimIn)
 media.loop=false
 paint(c,bg)
 const stream=c.captureStream(fps)
 try{
  const rec=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:12000000}),chunks=[]
  return await new Promise((resolve,reject)=>{
   let id,amount=0,failed=false
   function fail(){failed=true;clearInterval(id);if(rec.state!=='inactive')rec.stop();reject(Error('Video export failed. Try a shorter clip or PNG sequence.'))}
   rec.ondataavailable=e=>{chunks.push(e.data);amount+=e.data.size;if(amount>500000000)fail()}
   rec.onerror=fail
   rec.onstop=()=>{clearInterval(id);if(!failed&&amount)resolve(new Blob(chunks,{type:'video/webm'}));else reject(Error('No video frames were recorded.'))}
   rec.start(1000);media.play().catch(fail)
   id=setInterval(()=>{
    if(media.ended||media.currentTime>=trimOut||cancelled){clearInterval(id);if(rec.state!=='inactive')rec.stop();return}
    if(media.error)return fail()
    paint(c,bg);progress('Recording '+precise(media.currentTime-trimIn)+' of '+precise(trimOut-trimIn),(media.currentTime-trimIn)/(trimOut-trimIn))
   },1000/fps)
  })
 }finally{stream.getTracks().forEach(t=>t.stop());media.pause();media.loop=false}
}
$('#form').onsubmit=async e=>{
 e.preventDefault();if(busy)return
 busy=true;cancelled=false
 let stream
 const f=format.value,t=media.currentTime,[w,h]=dimensions(+scale.value)
 const bg=f!=='webm'&&alpha.checked?'transparent':state.bg==='transparent'?'#0d0e11':state.bg
 $('#settings').hidden=true;$('#progress').hidden=false;progress('Preparing illustration…',0)
 try{
  const name=filename.replace(/\.[^.]+$/,'')+'-illustration.'+f
  if(f==='mov')stream=await diskOutput($('#codec').value,w,h,frameCount(+rate.value),name)
  let blob
  if(f==='svg'){if(video&&media.seeking)await seek(t);blob=makeSvg(w,h,bg)}
  else{
   const c=canvas(w,h)
   if(f==='png'){if(video&&media.seeking)await seek(t);paint(c,bg);blob=await png(c)}
   else if(f==='zip'||f==='mov')blob=await sequence(c,bg,+rate.value,f==='mov',stream)
   else blob=await record(c,bg,+rate.value)
  }
  if(!cancelled){
   if(stream){await stream.close();stream=null}
   else saveDownload(blob,name)
   notify('Export ready')
  }
 }catch(err){if(!cancelled&&err.name!=='AbortError')notify(err.message)}
 finally{
  if(stream)await stream.abort().catch(()=>{})
  if(video){media.pause();media.currentTime=t}
  busy=false;$('#settings').hidden=false;$('#progress').hidden=true;modal.close();redraw()
 }
}

loadMedia()
