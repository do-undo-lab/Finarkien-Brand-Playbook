/*! @preserve Made by KrAryan at do/undo. Please keep this credit in adaptations. */
// QuickTime Animation, 32-bit ARGB. All integer fields in the MOV file are big-endian.
const QuickTimeMovie=(()=>{
 const bytes=(...a)=>new Uint8Array(a)
 const zero=n=>new Uint8Array(n)
 const u16=x=>bytes(x>>>8,x)
 const u32=x=>bytes(x>>>24,x>>>16,x>>>8,x)
 const str=s=>Uint8Array.from(s,c=>c.charCodeAt(0))
 const table=list=>{const a=zero(list.length*4),v=new DataView(a.buffer);list.forEach((x,i)=>v.setUint32(i*4,x));return a}
 function join(...parts){
  const out=zero(parts.reduce((n,a)=>n+a.length,0))
  let p=0
  for(const a of parts){out.set(a,p);p+=a.length}
  return out
 }
 const atom=(name,...parts)=>join(u32(8+parts.reduce((n,a)=>n+a.length,0)),str(name),...parts)
 const full=(name,...parts)=>atom(name,u32(0),...parts)
 const matrix=table([65536,0,0,0,65536,0,0,0,1073741824])
 const ftyp=atom('ftyp',str('qt  '),u32(512),str('qt  '))
 function metadata(w,h,fps,lengths,keys){
  const n=lengths.length
  const time=table([0,0,fps*512,n*512])
  const mvhd=full('mvhd',time,u32(65536),u16(256),zero(10),matrix,zero(24),u32(2))
  const tkhd=atom('tkhd',u32(3),table([0,0,1,0,n*512]),zero(16),matrix,u32(w*65536),u32(h*65536))
  const mdhd=full('mdhd',time,u32(0))
  const hdlr=full('hdlr',str('mhlrvide'),zero(12),bytes(5),str('Video'))
  const vmhd=atom('vmhd',u32(1),zero(8))
  const dataHandler=full('hdlr',str('dhlrurl '),zero(12),bytes(11),str('DataHandler'))
  const dinf=atom('dinf',full('dref',u32(1),atom('url ',u32(1))))
  const entry=atom('rle ',zero(6),u16(1),zero(4),str('appl'),u32(0),u32(1024),u16(w),u16(h),
   u32(72*65536),u32(72*65536),u32(0),u16(1),bytes(9),str('Animation'),zero(22),u16(32),u16(65535),atom('fiel',bytes(1,0)))
  const stbl=atom('stbl',full('stsd',u32(1),entry),full('stts',table([1,n,512])),
   full('stss',u32(keys.length),table(keys)),full('stsc',table([1,1,n,1])),
   full('stsz',u32(0),u32(n),table(lengths)),full('stco',table([1,ftyp.length+8])))
  return atom('moov',mvhd,atom('trak',tkhd,atom('mdia',mdhd,hdlr,atom('minf',vmhd,dataHandler,dinf,stbl))))
 }
 return class Movie{
  constructor(w,h,fps){
   this.w=w;this.h=h;this.fps=fps;this.frames=[];this.lengths=[];this.keys=[];this.size=0
   this.work=zero((w*6+8)*h+16)
  }
  append(rgba){
   const {w,h,work:out}=this
   if(rgba.length!==w*h*4)throw Error('Invalid video frame size.')
   const pixels=new Uint32Array(rgba.buffer,rgba.byteOffset,w*h)
   const previous=this.frames.length%(this.fps*2)===0?null:this.last
   if(!previous)this.keys.push(this.frames.length+1)
   let pos=6
   out[4]=out[5]=0
   function color(i){
    const p=4*i
    out[pos++]=rgba[p+3];out[pos++]=rgba[p];out[pos++]=rgba[p+1];out[pos++]=rgba[p+2]
   }
   for(let y=0;y<h;y++){
    let i=y*w,end=i+w
    if(previous){
     while(end>i&&previous[end-1]===pixels[end-1])end--
    }
    out[pos++]=1
    while(i<end){
     if(previous&&pixels[i]===previous[i]){
      let j=i+1
      while(j<end&&pixels[j]===previous[j]&&j-i<254)j++
      out[pos++]=0;out[pos++]=j-i+1;i=j;continue
     }
     let j=i+1
     while(j<end&&pixels[j]===pixels[i]&&j-i<127)j++
     if(j-i>=2){
      out[pos++]=256-(j-i);color(i);i=j
     }else{
      const tag=pos++,begin=i
      do{color(i++)}while(i<end&&i-begin<127&&!(previous&&pixels[i]===previous[i])&&!(i+1<end&&pixels[i]===pixels[i+1]))
      out[tag]=i-begin
     }
    }
    out[pos++]=255
   }
   // A zero skip byte closes the entire picture after the final row's -1.
   out[pos++]=0
   new DataView(out.buffer).setUint32(0,pos)
   if(this.size+pos>750000000)throw Error('MOV exceeds 750 MB. Shorten the selection or reduce resolution.')
   this.last=pixels.slice();this.size+=pos;this.lengths.push(pos);this.frames.push(new Blob([out.subarray(0,pos)]))
  }
  finish(){
   if(!this.frames.length)throw Error('No frames were rendered.')
   return assembleMovie(join(ftyp,u32(this.size+8),str('mdat')),metadata(this.w,this.h,this.fps,this.lengths,this.keys),this.frames)
  }
 }
})()

// Put the movie index before the media so readers can identify it immediately.
// Validate the sample sizes and offsets before offering any file for download.
function assembleMovie(header,moov,frames,stream){
 const table=new DataView(moov.buffer,moov.byteOffset,moov.byteLength)
 const fail=()=>{throw Error('Invalid MOV index. Try a shorter selection or a different codec.')}
 function find(tag,from=0,end=moov.length){
  for(let p=from;p+8<=end;){
   const length=table.getUint32(p)
   if(length<8||p+length>end)fail()
   const name=String.fromCharCode(...moov.subarray(p+4,p+8))
   if(name===tag)return p
   if(['moov','trak','mdia','minf','stbl'].includes(name)){
    const child=find(tag,p+8,p+length)
    if(child>=0)return child
   }
   p+=length
  }
  return -1
 }
 const sz=find('stsz'),co=find('stco'),ts=find('stts')
 if(!frames.length||sz<0||co<0||ts<0||table.getUint32(sz+16)!==frames.length||table.getUint32(ts+16)!==frames.length)fail()
 const chunks=table.getUint32(co+12)
 if(chunks!==1&&chunks!==frames.length)fail()
 let cursor=header.length
 for(let i=0;i<frames.length;i++){
  const size=frames[i].size
  if(!size||size!==(table.getUint32(sz+12)||table.getUint32(sz+20+i*4)))fail()
  if(i<chunks){
   const off=co+16+i*4
   if(table.getUint32(off)!==cursor)fail()
   if(!stream)table.setUint32(off,cursor+moov.length)
  }
  cursor+=size
 }
 const view=new DataView(header.buffer,header.byteOffset,header.length)
 const end=view.getUint32(0)
 if(end+8!==header.length||end+view.getUint32(end)!==cursor)fail()
 if(stream)return (async()=>{
  await stream.write({type:'write',position:0,data:header})
  await stream.write({type:'write',position:cursor,data:moov})
  return null
 })()
 return new Blob([header.slice(0,end),moov,header.slice(end),...frames],{type:'video/quicktime'})
}

async function movieWriter(w,h,fps,codec,stream){
 if(codec==='rle')return new QuickTimeMovie(w,h,fps)
 const encoder=await ProRes.createProResEncoder()
 const frames=[]
 let size=0,pending
 try{
  encoder.initialize({width:w,height:h,frameRate:fps,profile:ProRes.ProResProfile.P4444,onFrameData(chunk){
   if(chunk.length<16||new DataView(chunk.buffer,chunk.byteOffset).getUint32(0)!==chunk.length)throw Error('Incomplete ProRes frame. Try a lower resolution.')
   size+=chunk.length
   if(size>3900000000)throw Error('ProRes exceeds 3.9 GB. Shorten the clip or use Animation.')
   if(stream){
    pending=stream.write({type:'write',position:28+size-chunk.length,data:chunk})
    frames.push({size:chunk.length});return
   }
   frames.push(new Blob([chunk]))
  }})
 }catch(err){encoder.destroy();throw err}
 return {
  append(data){encoder.addFrameRgba(data);return pending},
  finish(){const {header,moov}=encoder.finalizeHeaders();return assembleMovie(header,moov,frames,stream)},
  close(){encoder.destroy()}
 }
}
