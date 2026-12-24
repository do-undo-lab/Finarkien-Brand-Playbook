/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
// Read the single video track in the toolkit's original Animation exports.
// No HTMLVideoElement is needed, even when the browser has no Animation decoder.
async function readAnimation(file){
 const read=async(p,n)=>new Uint8Array(await file.slice(p,p+n).arrayBuffer())
 const dv=a=>new DataView(a.buffer,a.byteOffset,a.length)
 const type=(a,p)=>String.fromCharCode(...a.subarray(p,p+4))
 const invalid=()=>{throw Error('This tool accepts complete QuickTime Animation MOVs exported by Finarkein.')}
 let moov
 for(let p=0;p+8<=file.size;){
  const header=await read(p,8),size=dv(header).getUint32(0)
  if(size<8||size+p>file.size)invalid()
  if(type(header,4)==='moov'){if(size>16777216)invalid();moov=await read(p,size);break}
  p+=size
 }
 if(!moov)invalid()
 const v=dv(moov),u=p=>v.getUint32(p)
 function child(start,tag){
  const end=start+u(start)
  for(let i=start+8;i+8<=end;){
   const n=u(i)
   if(n<8||i+n>end)invalid()
   if(type(moov,i+4)===tag)return i
   i+=n
  }
  invalid()
 }
 const mdia=child(child(0,'trak'),'mdia'),st=child(child(mdia,'minf'),'stbl')
 const desc=child(st,'stsd')+16,sz=child(st,'stsz'),co=child(st,'stco'),ts=child(st,'stts')
 if(type(moov,desc+4)!=='rle '||v.getUint16(desc+82)!==32||u(co+12)!==1||u(ts+12)!==1)invalid()
 const width=v.getUint16(desc+32),height=v.getUint16(desc+34)
 const fps=u(child(mdia,'mdhd')+20)/u(ts+20),count=u(sz+16)
 if(!width||!height||width*height>8500000||count<1||count>200000||!Number.isInteger(fps)||fps<1||fps>120)invalid()
 let offset=u(co+16)
 const rgba=new Uint8ClampedArray(width*height*4)
 async function next(index){
  const n=u(sz+12)||u(sz+20+4*index)
  if(n<6||n>6*width*height+height*8+16||offset+n>file.size)invalid()
  const a=await read(offset,n);offset+=n
  if(dv(a).getUint32(0)!==n||dv(a).getUint16(4)!==0)invalid()
  let p=6
  for(let row=0;row<height;row++){
   let x=a[p++]-1
   if(x<0||x>=width)invalid()
   while(p<n){
    const op=a[p++]
    if(op===255)break
    if(!op){if(p>=n||!a[p])invalid();x+=a[p++]-1;continue}
    const amount=op<128?op:256-op
    if(x+amount>width||p+4*(op<128?amount:1)>n)invalid()
    for(let i=0;i<amount;i++){
     const b=(row*width+x++)*4
     rgba[b+3]=a[p];rgba[b]=a[p+1];rgba[b+1]=a[p+2];rgba[b+2]=a[p+3]
     if(op<128)p+=4
    }
    if(op>=128)p+=4
   }
   if(a[p-1]!==255)invalid()
  }
  if(p!==n&&!(p===n-1&&a[p]===0))invalid()
  return rgba
 }
 return {width,height,count,fps,next}
}
const repairDialog=$('#repairDialog')
let repairClip,repairName,repairActive=false,abortRepair=false
$('#repair').onclick=()=>$('#repairFile').click()
$('#repairFile').onchange=e=>{
 const file=e.target.files[0];e.target.value=''
 openConverter(file)
}
async function openConverter(file){
 if(!file)return
 if(video)media.pause()
 try{
  repairClip=await readAnimation(file)
  const {width,height,fps,count}=repairClip
  repairName=file.name.replace(/\.mov$/i,'')+'-converted.mov'
  $('#repairInfo').textContent=width+' × '+height+' · '+fps+' fps · '+count+' frames'
  $('#repairSettings').hidden=false;$('#repairProgress').hidden=true
  repairDialog.showModal()
 }catch(err){notify(err.message)}
}
function stopRepair(){
 if(repairActive){abortRepair=true;return}
 repairDialog.close();repairClip=null
}
$('#repairClose').onclick=$('#repairCancel').onclick=stopRepair
repairDialog.oncancel=e=>{e.preventDefault();stopRepair()}
$('#convert').onclick=async()=>{
 if(!repairClip||repairActive)return
 repairActive=true;abortRepair=false
 const {width,height,count,fps,next}=repairClip,codec=$('#repairCodec').value
 let writer,stream
 try{
  stream=await diskOutput(codec,width,height,count,repairName)
  $('#repairSettings').hidden=true;$('#repairProgress').hidden=false
  writer=await movieWriter(width,height,fps,codec,stream)
  for(let i=0;i<count;i++){
   if(abortRepair)return
   $('#repairStatus').textContent='Converting frame '+(i+1)+' of '+count
   $('#repairBar').value=i/count
   const pixels=await next(i)
   await writer.append(pixels)
  }
  if(abortRepair)return
  const blob=await writer.finish()
  if(stream){await stream.close();stream=null}
  else saveDownload(blob,repairName)
  notify('MOV converted successfully')
 }catch(e){if(e.name!=='AbortError')notify(e.message)}
 finally{
  writer?.close?.();if(stream)await stream.abort().catch(()=>{})
  repairActive=false;stopRepair()
 }
}
