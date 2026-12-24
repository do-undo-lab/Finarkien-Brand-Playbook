/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
const icons={
 shuffle:'M3 6h2c6 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.4 5-3.5M14 9.5C15.5 7.4 17 6 19 6h2m-3-3 3 3-3 3',
 swap:'M3 8h18l-4-4M21 16H3l4 4',
 more:'M5 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2ZM12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2ZM19 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2Z',
 film:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10',
 crop:'M6 2v14q0 2 2 2h14M2 6h14q2 0 2 2v14',
 backFrame:'M5 4v16M19 4 8 12l11 8z',nextFrame:'M19 4v16M5 4l11 8-11 8z',
 loop:'M3 11V9q0-4 4-4h12m-3-3 3 3-3 3m5 5v2q0 4-4 4H5m3 3-3-3 3-3',
 undo:'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12',redo:'m15 5 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
 reset:'M3.5 11a8.5 8.5 0 1 1 2 7M3.5 4.5V11H10',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 image:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM4 18l5-5 3 3 5-6 4 4M9.6 8.5a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0Z',
 grid:'M4 3h5v5H4zM15 3h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z',
 compare:'M12 2v20M8 5H5q-2 0-2 2v10q0 2 2 2h3M16 5h3q2 0 2 2v10q0 2-2 2h-3',move:'m8 8-4 4 4 4m8-8 4 4-4 4',
 expand:'M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5',shrink:'M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5',
 fit:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z',frame:'M3 3h18v18H3zM7 3v3m5-3v3m5-3v3M3 8h3m-3 4h3m-3 4h3',
 plus:'M5 12h14m-7-7v14',minus:'M5 12h14',down:'m6 9 6 6 6-6',check:'m4 12 5 5L20 6',close:'M6 6l12 12M6 18 18 6',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 pipette:'M15 10l-9 10-4 1 1-4 10-9m-3-2 8 8m-6-6 5-5a2.8 2.8 0 0 1 4 4l-5 5',
 sliders:'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm8 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 curve:'M3 3v18h18M3 19C16 19 8 5 21 5',play:'M6 3v18l14-9z',pause:'M8 4v16M16 4v16',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 contrast:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 3v18M15 4v16M18 6v12',
 drop:'M12 2C9 7 5 10 5 14a7 7 0 0 0 14 0c0-4-4-7-7-12ZM8.5 14q0 3 3 3.5',
 hue:'M16.5 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM22 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
 value:'m12 2 10 10-10 10L2 12ZM2 12h20'
}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
$$('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
let timer
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3500)}
const past=[],future=[]
let editing=null
function actions(){
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length
}
function save(key){
 if(!key||editing!==key){
  past.push(clone(state));if(past.length>100)past.shift()
  future.length=0;actions();editing=key
 }
}
function historyMove(a,b){
 if(!a.length)return
 editing=null;b.push(state);state=a.pop();sync();actions()
}
$('#undo').onclick=()=>historyMove(past,future)
$('#redo').onclick=()=>historyMove(future,past)
$('#reset').onclick=()=>{save();state=clone(defaults);setZoom(1);sync();notify('Illustration settings reset')}
const tones=['brightness','contrast','saturation','hue','value']
$('#toneReset').onclick=()=>{save();tones.forEach(k=>state[k]=defaults[k]);sync()}
function track(el){el.style.setProperty('--p',100*(el.value-el.min)/(el.max-el.min)+'%')}
const sliders=[]
function slider(parent,key,name,min,max,step=1,symbol){
 const el=document.createElement('div')
 el.className='slider'
 el.innerHTML='<div class="row"><label for="r-'+key+'">'+(symbol?icon(symbol):'')+name+'</label><input type="number" aria-label="'+name+' value"></div><input id="r-'+key+'" type="range">'
 $(parent).append(el)
 const [num,range]=el.querySelectorAll('input')
 const get=()=>key.startsWith('point')?state.curves[channel][+key.slice(-1)]:state[key]
 function adjust(v){
  if(key.startsWith('point'))state.curves[channel][+key.slice(-1)]=v
  else state[key]=v
  if(key==='cut'||key==='mid'||key==='high'){
   if(key==='cut')state.mid=Math.max(state.cut,state.mid)
   if(key==='high')state.mid=Math.min(state.high,state.mid)
   state.cut=Math.min(state.cut,state.mid);state.high=Math.max(state.high,state.mid)
  }
 }
 for(const input of [range,num]){
  Object.assign(input,{min,max,step})
  input.oninput=()=>{
   if(input.value==='')return
   save(key);adjust(clamp(Math.round(+input.value/step)*step,min,max))
   updateSliders(input);redraw()
  }
  input.onchange=input.onblur=()=>{editing=null;updateSliders()}
  input.ondblclick=()=>{if(input===range){save();adjust(key.startsWith('point')?defaults.curves[0][+key.slice(-1)]:defaults[key]);sync()}}
 }
 sliders.push(active=>{if(active!==num)num.value=Number(get().toFixed(2));range.value=get();track(range)})
}
slider('#density','density','Grid density',10,220)
slider('#splitControl','colorSplit','Color split (%)',0,100,.1)
slider('#tone','brightness','Brightness',-100,100,1,'sun')
slider('#tone','contrast','Contrast',-100,100,1,'contrast')
slider('#tone','saturation','Saturation',0,200,1,'drop')
slider('#tone','hue','Hue',-180,180,1,'hue')
slider('#tone','value','Value',0,200,1,'value')
slider('#thresholds','cut','Black cutoff (%)',0,100,.01)
slider('#thresholds','mid','Midtones start (%)',0,100,.01)
slider('#thresholds','high','Highlights start (%)',0,100,.01)
;['Shadows','Midtones','Highlights'].forEach((s,i)=>slider('#curveSliders','point'+i,s,0,100))
;['RGB','Red','Green','Blue'].forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name
 b.onclick=()=>{channel=i;updateSliders()};$('#channels').append(b)
})
$('#linear').onclick=()=>{save();state.curves=clone(defaults.curves);sync()}
function updateSliders(active){
 sliders.forEach(f=>f(active))
 $$('#channels button').forEach((b,i)=>b.setAttribute('aria-pressed',channel===i))
 const color=['#d6ff58','#ff7666','#6be595','#61bbff'][channel]
 const pts=state.curves[channel].map((v,i)=>[75*(i+1),150-1.5*v])
 $('#curve').innerHTML='<path stroke="#34353a" d="M0 37.5H300M0 75H300M0 112.5H300M75 0V150M150 0V150M225 0V150M0 150 300 0"/><polyline fill="none" stroke="'+color+'" stroke-width="2" points="0,150 '+pts.join(' ')+' 300,0"/>'+pts.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+color+'"/>').join('')
}
$('#curve').onpointerdown=e=>{
 const svg=$('#curve'),r=svg.getBoundingClientRect(),i=clamp(Math.round(4*(e.clientX-r.x)/r.width)-1,0,2)
 const drag=e=>{state.curves[channel][i]=clamp(Math.round(100-100*(e.clientY-r.y)/r.height),0,100);updateSliders();redraw()}
 save();svg.setPointerCapture(e.pointerId);svg.onpointermove=drag;svg.onlostpointercapture=()=>svg.onpointermove=null;drag(e)
}
function paletteLabel(p){return '<span class="colors">'+p.slice(1).map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+p[0]}
const menu=$('#options')
function showMenu(open){menu.hidden=!open;$('#palette').setAttribute('aria-expanded',open)}
palettes.forEach((p,i)=>{
 const b=document.createElement('button')
 b.onclick=()=>{save();state.preset=i;state.inks=null;sync();showMenu(false);$('#palette').focus()}
 menu.append(b)
})
$('#palette').onclick=()=>showMenu(menu.hidden)
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))showMenu(false)})
$$('[data-bg]').forEach(b=>b.onclick=()=>{save();state.bg=b.dataset.bg;sync()})
$('#pick').onclick=()=>$('#custom').click()
$('#custom').oninput=e=>{save('custom');state.bg=e.target.value;sync()}
$('#custom').onchange=()=>editing=null
const inkInputs=[$('#ink0'),$('#ink1')]
inkInputs.forEach((input,i)=>{
 input.oninput=()=>{
  save(input.id)
  state.inks=paletteColors().slice()
  state.inks[i]=input.value
  sync()
 }
 input.onchange=input.onblur=()=>editing=null
})
$('#swapInks').onclick=()=>{save();state.inks=paletteColors().slice().reverse();sync()}
const shapeNames=['Circle','Rounded square','Cross','Triangle']
const shapeRows=['Shadows','Midtones','Highlights'].map((tone,band)=>{
 const row=document.createElement('div')
 row.setAttribute('role','group');row.setAttribute('aria-label',tone)
 row.innerHTML='<span>'+tone+'</span>'
 $('#shapeGrid').append(row)
 return shapes.map((path,index)=>{
  const b=document.createElement('button')
  b.title=shapeNames[index]
  b.setAttribute('aria-label',tone+' · '+b.title)
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 1080 1080"><path fill="currentColor" d="'+path+'"/></svg>'
  b.onclick=()=>{
   if(state.shapes[band]===index)return
   save();state.shapes[band]=index;sync()
  }
  row.append(b)
  return b
 })
})
$('#shuffle').onclick=()=>{
 // Draw without replacement and skip the current order.
 const orders=[]
 for(let a=0;a<shapes.length;a++)for(let b=0;b<shapes.length;b++)for(let c=0;c<shapes.length;c++){
  if(a!==b&&b!==c&&a!==c&&[a,b,c].some((v,i)=>v!==state.shapes[i]))orders.push([a,b,c])
 }
 save();state.shapes=orders[Math.floor(Math.random()*orders.length)];sync()
}
$('#resetShapes').onclick=()=>{save();state.shapes=defaults.shapes.slice();sync()}
const warning=document.createElement('div')
warning.className='warning'
$('.bg').after(warning)
function checkContrast(){
 const lum=c=>[.2126,.7152,.0722].reduce((a,b,i)=>a+b*linear[parseInt(c.slice(1+i*2,3+i*2),16)],.05)
 const minRatio=bg=>Math.min(...paletteColors().map(c=>Math.max(lum(bg)/lum(c),lum(c)/lum(bg))))
 const ratio=state.bg==='transparent'?null:minRatio(state.bg)
 warning.hidden=!ratio||ratio>=3
 if(!warning.hidden){
  warning.textContent='Low contrast ('+ratio.toFixed(1)+'∶1). Some shapes may be hard to see. '
  const better=['#0d0e11','#ffffff'].sort((a,b)=>minRatio(b)-minRatio(a))[0]
  if(minRatio(better)>ratio+.1){
   const b=document.createElement('button')
   b.textContent=better==='#ffffff'?'Use white':'Use dark'
   b.onclick=()=>{save();state.bg=better;sync()}
   warning.append(b)
  }
 }
}
function sync(){
 if(media)updateSize()
 checkContrast()
 updateSliders()
 const inks=paletteColors()
 $('#palette').innerHTML=paletteLabel([palettes[state.preset][0],...inks])+icon('down')
 $('#duo').hidden=!twoColor()
 if(twoColor())inkInputs.forEach((input,i)=>{
  if(input.value!==inks[i])input.value=inks[i]
  input.nextElementSibling.value=inks[i].toUpperCase()
 })
 shapeRows.forEach((row,band)=>row.forEach((b,i)=>b.setAttribute('aria-pressed',state.shapes[band]===i)))
 $$('#options button').forEach((b,i)=>{b.innerHTML=paletteLabel(palettes[i])+(i===state.preset?icon('check'):'');b.setAttribute('aria-pressed',i===state.preset)})
 let custom=true
 $$('[data-bg]').forEach(b=>{const on=b.dataset.bg===state.bg;if(on)custom=false;b.setAttribute('aria-pressed',on)})
 $('#pick').setAttribute('aria-pressed',custom);$('#pick').style.background=custom?state.bg:''
 if(custom)$('#custom').value=state.bg
 $('#board').classList.toggle('check',state.bg==='transparent');$('#board').style.backgroundColor=state.bg
 redraw()
}
let zoom=1,pan=[0,0],split=50
const board=$('#board'),stage=$('#stage')
function position(){
 const w=stage.clientWidth,h=stage.clientHeight
 const ratio=Math.min((w-32)/W,h/H)*zoom
 const x=Math.round(W*ratio),y=Math.round(H*ratio)
 pan=pan.map((v,i)=>{const max=Math.max(0,(i?y-h:x-w)/2);return clamp(v,-max,max)})
 Object.assign(board.style,{width:x+'px',height:y+'px',left:((w-x)/2+pan[0])+'px',top:((h-y)/2+pan[1])+'px',cursor:zoom>1?'grab':'default'})
}
function setZoom(z){
 zoom=clamp(z,.25,5);$('#zoom').textContent=Math.round(zoom*100)+'%'
 $('#plus').disabled=zoom===5;$('#minus').disabled=zoom===.25;position()
}
$('#plus').onclick=()=>setZoom(zoom+.25);$('#minus').onclick=()=>setZoom(zoom-.25)
$('#fit').onclick=$('#zoom').onclick=()=>setZoom(1)
new ResizeObserver(position).observe(stage)
$('#expand').onclick=()=>{
 const on=document.body.classList.toggle('expanded')
 $('#expand').innerHTML=icon(on?'shrink':'expand')
 $('#expand').title=on?'Exit expanded view (F)':'Expand preview (F)'
 $('#expand').setAttribute('aria-label',$('#expand').title)
 if(on)window.scrollTo(0,0)
}
function setSplit(value){
 split=clamp(value,1,99);$('#split').style.left=split+'%';$('#split').setAttribute('aria-valuenow',Math.round(split))
 $('#result').style.clipPath=mode==='compare'?'inset(0 0 0 '+split+'%)':''
 $('#source').style.clipPath=mode==='compare'?'inset(0 '+(100-split)+'% 0 0)':''
}
function selectMode(m){
 mode=m
 $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m))
 $('#split').hidden=m!=='compare';$('#source').hidden=m==='illustration';$('#result').hidden=m==='original'
 setSplit(split);redraw()
}
$$('[data-mode]').forEach(b=>b.onclick=()=>selectMode(b.dataset.mode))
$('#split').onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();setSplit(split+(e.key==='ArrowRight'?2:-2))}}
board.onpointerdown=e=>{
 const rect=board.getBoundingClientRect(),p=pan.slice(),move=e.target.closest('#split')||mode==='compare'&&zoom<=1
 board.setPointerCapture(e.pointerId)
 board.onpointermove=t=>{
  if(move)setSplit(100*(t.clientX-rect.x)/rect.width)
  else{pan=[p[0]+t.clientX-e.clientX,p[1]+t.clientY-e.clientY];position()}
 }
 board.onlostpointercapture=()=>board.onpointermove=null
 if(move)board.onpointermove(e)
}
document.onkeydown=e=>{
 if($('#repairDialog').open||$('#exportModal').open||$('#cropDialog').open||e.target.matches('input, select'))return
 if(!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(e.key.toLowerCase()==='c')$('#crop').click()
  if(video){
   const command={ArrowLeft:'#backFrame',ArrowRight:'#nextFrame',i:'#setIn',o:'#setOut'}[e.key]
   if(command){e.preventDefault();$(command).click();return}
  }
 }
 if(e.key==='Escape'){if(!menu.hidden)showMenu(false);else if(document.body.classList.contains('expanded'))$('#expand').click()}
 if(e.ctrlKey||e.metaKey){
  if(e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
 }else if(e.key==='f')$('#expand').click()
 else if(video&&e.key===' '&&!e.target.closest('button')){e.preventDefault();$('#play').click()}
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
let objectUrl,loadNo=0
function playState(){
 const playing=video&&!media.paused
 $('#play').innerHTML=icon(playing?'pause':'play')
 $('#play').setAttribute('aria-label',playing?'Pause':'Play')
}
function loadMedia(file){
 if($('#repairDialog').open||$('#exportModal').open||$('#cropDialog').open)return
 const id=++loadNo
 const movie=file?.type.startsWith('video/')||/\.(mov|mp4|webm|m4v)$/i.test(file?.name)
 const src=file?URL.createObjectURL(file):exampleLamp
 const m=movie?document.createElement('video'):new Image()
 if(movie){m.muted=true;m.loop=true;m.playsInline=true;m.preload='auto'}
 function fail(msg){if(file)URL.revokeObjectURL(src);if(id===loadNo)notify(msg)}
 m.onerror=()=>{
  if(id===loadNo&&movie&&/\.mov$/i.test(file.name)){
   URL.revokeObjectURL(src)
   openConverter(file)
   return
  }
  fail(movie?'Cannot play this video. Try H.264 MP4 or WebM.':'Cannot open this image. Try PNG, JPEG or WebP.')
 }
 m[movie?'onloadeddata':'onload']=()=>{
  m.onerror=null;m.onloadeddata=null
  if(id!==loadNo)return fail('')
  const w=movie?m.videoWidth:m.naturalWidth,h=movie?m.videoHeight:m.naturalHeight
  if(!w||!h||w/h>24||h/w>24||movie&&(!Number.isFinite(m.duration)||!m.duration))return fail('Choose a file with a standard aspect ratio and a finite duration.')
  if(video){media.pause();media.onseeked=media.onpause=media.onplay=media.onended=null}
  if(objectUrl)URL.revokeObjectURL(objectUrl)
  objectUrl=file?src:null;media=m;video=!!movie;W=w;H=h;filename=file?file.name:'Lamp.png'
  sourceW=w;sourceH=h;state.crop=null
  for(const item of [...past,...future])item.crop=null
  updateSize(true);$('#crop').disabled=false
  const thumb=$('#thumb').getContext('2d'),s=106/Math.max(W,H)
  thumb.clearRect(0,0,120,120);thumb.drawImage(media,60-W*s/2,60-H*s/2,W*s,H*s)
  $('#name').textContent=filename;$('#name').title=filename
  $('#size').textContent=W+' × '+H+' px'
  $('#details').textContent=(movie?'Video · ':'Image · ')+$('#size').textContent+(movie?' · '+clock(m.duration):'')
  $('#sampleBadge').hidden=!!file
  $('#loadSample').hidden=!file
  $('#videoControls').hidden=!movie
  if(movie){setupTimeline();document.querySelector("aside").scrollTop=0}
  setZoom(1);selectMode('illustration');$('#export').disabled=false
 }
 m.src=src
}
const mediaMenu=$('#mediaMenu'),moreMedia=$('#moreMedia')
function setMediaMenu(open){
 mediaMenu.hidden=!open
 moreMedia.setAttribute('aria-expanded',String(open))
}
moreMedia.onclick=()=>setMediaMenu(mediaMenu.hidden)
document.addEventListener('click',e=>{if(!moreMedia.contains(e.target))setMediaMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('.sourceHeading'))setMediaMenu(false)})
mediaMenu.addEventListener('keydown',e=>{if(e.key==='Escape'){setMediaMenu(false);moreMedia.focus();e.stopPropagation()}})
moreMedia.addEventListener('keydown',e=>{if(e.key==='Escape'){setMediaMenu(false);e.stopPropagation()}})
$('#loadSample').onclick=()=>{loadMedia();moreMedia.focus()}
$('#openMedia').onclick=()=>$('#file').click()
$('#file').onchange=e=>{if(e.target.files[0])loadMedia(e.target.files[0]);e.target.value=''}
window.ondragover=e=>{e.preventDefault();if(!$('#exportModal').open)$('#drop').hidden=false}
window.ondragleave=e=>{if(!e.relatedTarget)$('#drop').hidden=true}
window.ondrop=e=>{e.preventDefault();$('#drop').hidden=true;if(e.dataTransfer.files[0])loadMedia(e.dataTransfer.files[0])}
window.onpaste=e=>{if(e.clipboardData.files[0])loadMedia(e.clipboardData.files[0])}
$('#export').disabled=true;sync()
