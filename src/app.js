import icons from './icons.js'
import arts from './art.js'
import {GIFEncoder,quantize,applyPalette} from './gif.js'
const $=s=>document.querySelector(s)
const tools=[
['Image Editor','Crop, rotate, and adjust your images.','Image'],
['Background Remover','Remove a background and save a transparent PNG.','Image'],
['Video Compressor','Reduce video file size and adjust resolution.','Video'],
['GIF Creator','Turn videos or images into animated GIFs.','Video'],
['Audio Trimmer','Cut out the perfect part of any audio clip.','Audio'],
['Screenshot Beautifier','Add backgrounds, padding, and shadows.','Image'],
['File Converter','Export images as PDF, PNG, JPG, or WebP.','Utilities'],
['Color Palette Generator','Extract a color palette from any image.','Utilities']]
const categories=['All tools','Image','Video','Audio','Utilities','Favorites']
const symbols=['layout-grid','image','video','music','shapes','star']
let filter=0,stars=JSON.parse(localStorage.stars||'[]')
const input=$('#query'),grid=$('#grid'),modal=$('dialog'),work=$('#work')
document.querySelectorAll('[data-i]').forEach(i=>i.replaceWith(...new DOMParser().parseFromString(icons[i.dataset.i],'text/html').body.children))
function theme(dark){document.body.classList.toggle('dark',dark);$('#theme').innerHTML=icons[dark?'sun':'moon'];localStorage.theme=dark?'dark':'light'}
theme(localStorage.theme==='dark')
$('#theme').onclick=()=>theme(!document.body.classList.contains('dark'))
function list(){
 grid.innerHTML=''
 tools.forEach(([name,desc,type],i)=>{
 if((filter===5?!stars.includes(i):filter&&categories[filter]!==type)||!([name,desc,type].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())))return
 let card=document.createElement('article'),on=stars.includes(i)
 card.innerHTML=`<button class="tile">${arts[i]}<h3>${name}</h3><p>${desc}</p></button><button class="star ${on?'on':''}" aria-label="Favorite ${name}" aria-pressed="${on}">${icons.star}</button>`
 card.firstChild.onclick=()=>openTool(i)
 card.lastChild.onclick=()=>{stars=on?stars.filter(j=>j!==i):stars.concat(i);localStorage.stars=JSON.stringify(stars);list()}
 grid.append(card)
 })
 if(!grid.children.length)grid.innerHTML=`<p class="empty">${filter===5&&!stars.length?'Click the star on a tool to add it to Favorites.':'No matching tools. Try another search or category.'}</p>`
}
categories.forEach((name,i)=>{
 let b=document.createElement('button')
 b.innerHTML=icons[symbols[i]]+name
 b.onclick=()=>{filter=i;input.value='';document.querySelectorAll('nav button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});list()}
 $('nav').append(b)
})
$('nav button').click()
input.oninput=list
document.onkeydown=e=>{if(e.key==='/'&&!modal.open&&document.activeElement!==input){e.preventDefault();input.focus()}}
let urls=[],generation=0,cleanup
function url(f){let u=URL.createObjectURL(f);urls.push(u);return u}
function reset(){generation++;cleanup?.();cleanup=null;work.replaceChildren();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]}
modal.onclose=reset
$('#close').onclick=()=>modal.close()
function show(title,html){reset();$('h2').textContent=title;work.innerHTML=html;if(!modal.open)modal.showModal()}
$('#privacy').onclick=()=>show('Local processing','<p>CutAndRun reads and edits files in this tab. Your media stays on your device. Closing a tool clears the current session. Only favorites and your theme are saved in this browser.</p>')
$('#help').onclick=()=>show('Using CutAndRun','<p>Choose a tool, then drop in a file or browse your device. Adjust the preview and download your result before closing the tool.</p><p>Press / to search. Use the star on a card to save a favorite.</p><p>Media support depends on your browser. For video compression, keep the tab active while recording.</p>')
const formats=['Image','Image','Video','GIF','Audio','Image','Image','Image']
function openTool(i){
 const accept={Image:'image/*',Video:'video/*',GIF:'image/*,video/*',Audio:'audio/*'}[formats[i]]
 show(tools[i][0],`<p>${['Adjust a centered crop, rotation, brightness, and contrast.','Best for plain backgrounds. Click the preview to choose a color to remove.','Export a WebM in real time. Keep this tab active during compression.','Choose a video or multiple images in frame order.','Select a start and end time to export a WAV clip.','Frame your screenshot with a custom background.','Convert a browser-readable image to PDF, PNG, JPEG, or WebP.','Select a color to copy its hex code.'][i]}</p><button class="drop">${icons.upload}Choose ${i===3?'files':'a file'}<small>or drop ${i===3?'images or a video':i===4?'an audio file':i===2?'a video':'an image'} here</small></button><input hidden type=file accept="${accept}" ${i===3?'multiple':''}><p role=status></p>`)
 let file=$('[type=file]'),drop=$('.drop')
 drop.onclick=()=>file.click()
 drop.ondragover=e=>e.preventDefault()
 drop.ondrop=e=>{e.preventDefault();load([...e.dataTransfer.files])}
 file.onchange=()=>load([...file.files])
 async function load(files){
 if(!files.length)return
 const g=generation
 drop.disabled=true;drop.textContent='Opening…'
 try{
 let src
 if(i===4)src=await new OfflineAudioContext(2,1,44100).decodeAudioData(await files[0].arrayBuffer())
 else if(i===2||i===3&&files[0].type.startsWith('video')){
 src=document.createElement('video');src.playsInline=true;src.controls=true
 await new Promise((resolve,reject)=>{src.onloadeddata=resolve;src.onerror=reject;src.src=url(files[0])})
 if(!isFinite(src.duration))throw Error('Use a video with a known duration.')
 }else{
 if(i===3&&(files.length<2||files.length>100))throw Error('Choose 2–100 images or one video.')
 src=await Promise.all(files.slice(0,i===3?100:1).map(async f=>{let img=new Image();img.src=url(f);await img.decode();return img}))
 }
 if(g!==generation)return
 drop.remove();file.remove()
 const bar=document.createElement('div');bar.className='row';bar.innerHTML='<small></small><button>Replace</button>';bar.firstChild.textContent=files.length>1?files.length+' files':files[0].name;bar.lastChild.onclick=()=>openTool(i)
 work.append(bar)
 work.insertAdjacentHTML('beforeend','<div id="preview"></div><div class="controls"></div>')
 work.append($('[role=status]'))
 if(i===4)trim(src,files[0]);else if(i===3)gif(src);else if(i===2)compress(src,files[0]);else edit(i,src[0])
 }catch(e){if(g===generation){openTool(i);status(e instanceof Error&&e.name==='Error'?e.message:'Could not read this file. Try another format.')}}
 }
}
const status=t=>$('[role=status]').textContent=t
function control(name,min,max,value,step=1){
 let label=document.createElement('label')
 label.innerHTML=`<span></span><input type=range min="${min}" max="${max}" step="${step}" value="${value}">`
 let el=label.lastChild
 el.oninput=()=>label.firstChild.textContent=name+' · '+el.value
 el.oninput();$('.controls').append(label);return ()=>+el.value
}
function choose(name,opts){
 let label=document.createElement('label')
 label.innerHTML=`${name}<select>${opts.map(o=>`<option>${o}</option>`).join('')}</select>`
 $('.controls').append(label);return ()=>label.lastChild.value
}
function action(name,fn){
 let b=document.createElement('button'),g=generation
 b.className='primary';b.textContent=name
 b.onclick=async()=>{b.disabled=true;status('');try{await fn()}catch(e){if(g===generation)status(e.message||'Export failed. Try a smaller file.')}finally{b.disabled=false}}
 $('.controls').append(b);return b
}
function save(blob,ext){
 if(!blob?.size)throw Error('Unable to export this size or format.')
 let a=document.createElement('a');a.href=url(blob);a.download='CutAndRun.'+ext;a.click()
}
function edit(i,img){
 let c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 $('#preview').append(c)
 let w=img.naturalWidth,h=img.naturalHeight
 if(w*h>32000000)throw Error('Choose an image under 32 megapixels.')
 let rotation,crop,brightness,contrast,tolerance,key,pad,radius,shade,bg,count,colors
 let format=()=> 'PNG',quality=()=>95
 if(i===0){rotation=choose('Rotation',['0°','90°','180°','270°']);crop=control('Centered crop (%)',10,100,100);brightness=control('Brightness (%)',0,200,100);contrast=control('Contrast (%)',0,200,100)}
 if(i===1){
 tolerance=control('Color tolerance',0,250,55);c.style.cursor='crosshair'
 c.onclick=e=>{let r=c.getBoundingClientRect();key=null;ctx.drawImage(img,0,0);key=ctx.getImageData((e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height,1,1).data;draw()}
 }
 if(i===5){
 pad=control('Padding (%)',0,30,10);radius=control('Corner radius (%)',0,20,4);shade=control('Shadow (%)',0,100,40)
 $('.controls').insertAdjacentHTML('beforeend','<label>Background<input type=color value="#bcaaff"></label>');bg=$('[type=color]')
 }
 if(i===6)quality=control('JPEG / WebP quality (%)',1,100,90)
 if(i===7){count=control('Colors',2,10,6);colors=document.createElement('div');colors.className='swatches';$('.controls').append(colors)}
 function draw(){
 let scale=crop?crop()/100:i===7?Math.min(1,360/Math.max(w,h)):1
 let turn=rotation?parseInt(rotation())/90:0,p=pad?Math.round(Math.max(w,h)*pad()/100):0
 c.width=Math.max(1,Math.round((turn%2?h:w)*scale)+p*2);c.height=Math.max(1,Math.round((turn%2?w:h)*scale)+p*2)
 ctx.save()
 if(format()==='JPEG'||i===7){ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)}
 if(i===0){ctx.filter=`brightness(${brightness()}%) contrast(${contrast()}%)`;ctx.translate(c.width/2,c.height/2);ctx.rotate(turn*Math.PI/2);ctx.translate(-w/2,-h/2)}
 if(i===5){
 ctx.fillStyle=bg.value;ctx.fillRect(0,0,c.width,c.height);ctx.beginPath();ctx.roundRect(p,p,w,h,Math.min(w,h)*radius()/100)
 ctx.shadowColor='rgba(0,0,0,'+shade()/100+')';ctx.shadowBlur=p*.5;ctx.shadowOffsetY=p*.25;ctx.fill();ctx.shadowColor='transparent';ctx.clip();ctx.translate(p,p)
 }
 ctx.drawImage(img,0,0,i===7?c.width:w,i===7?c.height:h);ctx.restore()
 if(i===1){
 let frame=ctx.getImageData(0,0,w,h),d=frame.data;key??=d.slice(0,3)
 let t=tolerance()
 for(let j=0;j<d.length;j+=4){let diff=Math.sqrt((d[j]-key[0])**2+(d[j+1]-key[1])**2+(d[j+2]-key[2])**2);d[j+3]*=Math.min(1,Math.max(0,(diff-t)/18))}
 ctx.putImageData(frame,0,0)
 }
 if(i===7){
 let palette=quantize(ctx.getImageData(0,0,c.width,c.height).data,count())
 colors.replaceChildren()
 palette.forEach(([r,g,b])=>{
 let hex='#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
 let sw=document.createElement('button');sw.textContent=hex;sw.style.background=hex;sw.style.color=r*.299+g*.587+b*.114>150?'black':'white'
 sw.onclick=async()=>{try{await navigator.clipboard.writeText(hex);status('Copied '+hex)}catch{status(hex)}}
 colors.append(sw)
 })
 }
 }
 const qualityRow=i===6?$('.controls label:last-child'):null
 format=choose('Output format',i===7?['TXT','PDF']:i===6?['PNG','JPEG','WebP','PDF']:['PNG','PDF'])
 if(qualityRow)$('.controls').append(qualityRow)
 const button=action('Download',async()=>{
   const type=format().toLowerCase(),g=generation
   const palette=i===7?[...colors.children].map(x=>x.textContent):null
   if(type==='txt')return save(new Blob([palette.join('\n')],{type:'text/plain'}),'txt')
   const mime='image/'+(type==='pdf'?'png':type)
   const blob=palette?null:await new Promise(r=>c.toBlob(r,mime,quality()/100))
   if(!palette&&blob?.type!==mime)throw Error('Unsupported format or dimensions.')
   if(type!=='pdf')return save(blob,type)
   if(g!==generation)return
   status('Preparing PDF…')
   const {makePdf}=await import('./pdf.mjs')
   const pdf=await makePdf(blob?await blob.arrayBuffer():null,palette)
   if(g===generation){save(pdf,'pdf');status('PDF ready.')}
 })
 function update(){
   if(qualityRow)qualityRow.style.display=['JPEG','WebP'].includes(format())?'grid':'none'
   button.textContent='Download '+format()
   status('')
   draw()
 }
 $('.controls').oninput=update
 update()
}
function trim(buffer,file){
 let player=new Audio();player.controls=true;player.src=url(file);$('#preview').append(player)
 let duration=Math.ceil(buffer.duration*100)/100
 let start=control('Start (seconds)',0,duration,0,.01),end=control('End (seconds)',0,duration,duration,.01)
 $('.controls').oninput=()=>{player.pause();player.currentTime=start()}
 player.onplay=()=>{if(player.currentTime<start()||player.currentTime>=end())player.currentTime=start()}
 player.ontimeupdate=()=>{if(player.currentTime>=end())player.pause()}
 cleanup=()=>player.pause()
 action('Download WAV',()=>{
 let rate=buffer.sampleRate,channels=buffer.numberOfChannels,first=Math.round(start()*rate),n=Math.min(buffer.length,Math.round(end()*rate))-first
 if(n<=0)throw Error('End time must be after start time.')
 let size=n*channels*2,out=new DataView(new ArrayBuffer(44+size))
 function str(k,v){for(let j=0;j<v.length;j++)out.setUint8(k+j,v.charCodeAt(j))}
 function put(k,v){out.setUint32(k,v,true)}
 str(0,'RIFF');put(4,36+size);str(8,'WAVEfmt ');put(16,16);put(20,1+channels*65536);put(24,rate);put(28,rate*channels*2);put(32,2*channels+16*65536);str(36,'data');put(40,size)
 for(let k=0;k<channels;k++){let data=buffer.getChannelData(k);for(let j=0;j<n;j++)out.setInt16(44+(j*channels+k)*2,Math.max(-1,Math.min(1,data[first+j]))*32767,true)}
 save(new Blob([out],{type:'audio/wav'}),'wav')
 })
}
function gif(src){
 let video=!Array.isArray(src),first=video?src:src[0]
 $('#preview').append(first);first.className='result'
 let start=video&&control('Start (seconds)',0,src.duration,0,.1),length=video&&control('Length (seconds)',.1,Math.min(10,src.duration),Math.min(3,src.duration),.1)
 let delay=control('Frame duration (ms)',50,1000,video?100:350,10)
 let width=choose('Maximum width (px)',['480','320','640'])
 if(video){$('.controls').oninput=()=>{src.pause();src.currentTime=start()};cleanup=()=>src.pause()}
 let g=generation
 action('Create GIF',async()=>{
 let encoder=GIFEncoder(),c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 let w=first.videoWidth||first.naturalWidth,h=first.videoHeight||first.naturalHeight,scale=Math.min(1,width()/w,720/h)
 c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
 let ms=delay(),from=video?start():0,n=video?Math.ceil(Math.min(length(),src.duration-from)*1000/ms):src.length
 if(n<2)throw Error('Select a longer clip or a shorter frame duration.')
 if(video){src.pause();src.controls=false}
 try{
 for(let j=0;j<n;j++){
 if(g!==generation)return
 status('Encoding frame '+(j+1)+' of '+n)
 if(video)await new Promise(resolve=>{src.onseeked=resolve;src.currentTime=from+j*ms/1000})
 else await new Promise(r=>setTimeout(r,1))
 if(g!==generation)return
 let frame=video?src:src[j],fw=frame.videoWidth||frame.naturalWidth,fh=frame.videoHeight||frame.naturalHeight,s=Math.min(c.width/fw,c.height/fh)
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(frame,(c.width-fw*s)/2,(c.height-fh*s)/2,fw*s,fh*s)
 let pixels=ctx.getImageData(0,0,c.width,c.height).data,palette=quantize(pixels,256)
 encoder.writeFrame(applyPalette(pixels,palette),c.width,c.height,{palette,delay:ms})
 }
 encoder.finish()
 let blob=new Blob([encoder.bytes()],{type:'image/gif'}),img=new Image()
 img.className='result';img.src=url(blob);$('#preview').replaceChildren(img);save(blob,'gif');status('GIF created and downloaded.')
 }finally{if(video)src.controls=true}
 })
}
function compress(v,file){
 $('#preview').append(v)
 if(!window.MediaRecorder||!MediaRecorder.isTypeSupported('video/webm')||!HTMLCanvasElement.prototype.captureStream)throw Error('This browser cannot encode WebM. Try desktop Chrome.')
 let height=choose('Maximum height',['720p','480p','360p','1080p']),rate=choose('Target video bitrate',['Automatic','1 Mbps','0.5 Mbps','2 Mbps','4 Mbps'])
 let g=generation,rec,stream,raf,audio,source,dest
 cleanup=()=>{cancelAnimationFrame(raf);v.pause();if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());audio?.close()}
 action('Compress video',async()=>{
 v.pause();v.currentTime=0;v.controls=false;v.playbackRate=1
 let c=document.createElement('canvas'),ctx=c.getContext('2d'),s=Math.min(1,parseInt(height())/v.videoHeight)
 c.width=Math.max(2,2*Math.round(v.videoWidth*s/2));c.height=Math.max(2,2*Math.round(v.videoHeight*s/2))
 try{
 if(!audio){audio=new AudioContext();source=audio.createMediaElementSource(v);dest=audio.createMediaStreamDestination();source.connect(dest);source.connect(audio.destination)}
 await audio.resume()
 stream=c.captureStream(30);stream.addTrack(dest.stream.getAudioTracks()[0].clone())
 rec=new MediaRecorder(stream,{mimeType:'video/webm',audioBitsPerSecond:64000,videoBitsPerSecond:rate()==="Automatic"?Math.max(64000,Math.min(2500000,file.size*8/v.duration*.65-64000)):parseFloat(rate())*1e6})
 let chunks=[]
 rec.ondataavailable=e=>chunks.push(e.data)
 let done=new Promise((r,reject)=>{rec.onstop=r;rec.onerror=reject})
 function paint(){ctx.drawImage(v,0,0,c.width,c.height);status('Compressing · '+Math.floor(v.currentTime/v.duration*100)+'%');raf=requestAnimationFrame(paint)}
 v.onended=()=>{if(rec.state==='recording')rec.stop()}
 v.onerror=v.onended
 await v.play();paint();rec.start(1000);await done
 if(g!==generation)return
 if(v.error)throw Error('Unable to decode the full video.')
 let blob=new Blob(chunks,{type:'video/webm'})
 save(blob,'webm');status('Downloaded '+(blob.size/1e6).toFixed(2)+' MB · '+(blob.size>=file.size?'Try a lower bitrate for a smaller file.':Math.round(100-100*blob.size/file.size)+'% smaller'))
 }finally{v.controls=true;cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop())}
 })
}
