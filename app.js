{
const {c:C,logos,shapes,icons,line,banner,bset,prompts,css,json,sizes}=BRAND,$=s=>document.querySelector(s),slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const hex=Object.fromEntries(C.colors.map(x=>[x[0],'#'+x[1]])),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const [r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
/* ---------- building blocks ---------- */
const G=d=>`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const g={copy:G('<path d="M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3"/>'),down:G('<path d="M8 2v8M4.8 7 8 10.2 11.2 7M2.5 13.5h11"/>'),tick:G('<path d="m3 8.5 3.2 3.2L13 5"/>'),chev:G('<path d="m6 3.5 4.5 4.5L6 12.5"/>'),out:G('<path d="M6 3h7v7M13 3 4 12"/>')};
/* one icon slot: the action's icon, and the tick that replaces it once copied */
const slot=k=>`<i class="g">${g[k]}${k=='copy'?g.tick:''}</i>`;
const act=(attr,v,icon,label,aria)=>`<button data-${attr}="${v}" aria-label="${aria}">${slot(icon)}${label}</button>`;
const val=(v,n,l=v)=>`<button data-copy="${v}" data-name="${n}" aria-label="Copy ${n}, ${v}">${slot('copy')}${l}</button>`;
const slant=(text,icon,attrs,tag='button')=>`<${tag} class="slant" ${attrs}><span>${text}</span>${slot(icon)}</${tag}>`;
const cols=l=>`<div class="cols">${l.map(([t,b])=>`<div><h3>${t}</h3><p>${b}</p></div>`).join('')}</div>`;
const rules=l=>`<ul class="rules">${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const img=(f,a)=>`<img src="assets/${f}" width="${sizes[f][0]}" height="${sizes[f][1]}" loading="lazy" decoding="async" alt="${a}">`;
const fig=(f,a)=>`<figure>${img(f.includes('/')?f:`images/${f}.webp`,a)}<figcaption>${a}</figcaption></figure>`;
const cells=(n,h)=>`<div class="cells" style="--n:${n}">${h}</div>`;
const table=(h,r)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* a row puts its heading on the left; a wide section runs its content edge to edge */
const row=(t,h)=>({t,h}),wide=(t,intro,h)=>({t,intro,h,w:1});
const logoSet=(k,name)=>cells(2,[['#E1FF76','#132318','infra-green','On Data Beam'],['#132318','#E1FF76','data-beam','On Infra Green']].map(([bg,fg,tone,cap])=>`<div class="asset"><div class="stage" style="background:${bg};color:${fg}">${logos[k]}</div><p>${cap}</p><div class="acts">${act('csvg',`${k}|${tone}`,'copy','SVG',`Copy ${name}, ${cap}, as SVG`)}${act('cpng',`${k}|${tone}`,'copy','PNG',`Copy ${name}, ${cap}, as PNG`)}${act('dsvg',`${k}|${tone}`,'down','SVG',`Download ${name}, ${cap}, as SVG`)}${act('dpng',`${k}|${tone}`,'down','PNG',`Download ${name}, ${cap}, as PNG`)}</div></div>`).join(''));
const cmyk=k=>k.split(' ').join(', '),forms=(h,k)=>[['HEX','#'+h],['RGB',`rgb(${rgb('#'+h).join(', ')})`],['CMYK',cmyk(k)]];
const swatches=Object.entries(C.groups).map(([n,t])=>{const l=C.colors.filter(x=>x[3]==n);return `<div class="lead"><h3 class="lab">${n}</h3><p>${t}</p></div>${cells(l.length,l.map(([c,h,k])=>`<div class="asset"><div class="sw" style="background:#${h}"></div><p>${c}<small>#${h}</small></p><div class="acts">${forms(h,k).map(([f,v])=>val(v,`${c} ${f}`,f)).join('')}</div></div>`).join(''))}`}).join('');
const values=table(['Colour','HEX','RGB','CMYK'],C.colors.map(([c,h,k])=>[`<span class="dot" style="background:#${h}"></span>${c}`,...forms(h,k).map(([f,v])=>val(v,`${c} ${f}`))])).replace('<table>','<table class="vals">');
const opts=s=>C.colors.map(x=>`<option${x[0]==s?' selected':''}>${x[0]}</option>`).join('');
const pairs=(o,mark)=>`<div class="pairs">${Object.entries(o).flatMap(([b,f])=>f.map(x=>`<button data-pair="${b}|${x}" title="${x} on ${b}" aria-label="Check ${x} on ${b}" style="background:${hex[b]};color:${hex[x]}">${shapes[mark]}</button>`)).join('')}</div>`;
/* live type specimens: editable sample, large letter, full character set */
const CH=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&@!?₹$%#()'],BCH=CH.filter(c=>bset[c]).concat('*');
const face=(name,cls,use,meta,sample,start,extra='')=>`<div class="face ${cls}"><div class="fhead"><h3>${name}</h3><p>${use}</p><dl>${meta.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>${cls=='banner'?`<div class="fline art-line" role="img" aria-label="${sample}, set in ${name}">${banner}</div>`:`<div class="fline" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="Sample text in ${name}. Edit to try your own words.">${sample}</div>`}${extra}${start?`<div class="glyphs" aria-hidden="true"><div class="gbig"><b>${cls=='banner'?bset[start]:start}</b></div><div class="gset">${(cls=='banner'?BCH:CH).map(c=>`<span${c==start?' class="on"':''}>${cls=='banner'?bset[c]:c=='&'?'&amp;':c}</span>`).join('')}${cls=='banner'?'<i></i>'.repeat((72-BCH.length%72)%72):''}</div></div>`:''}</div>`;
const faces=face('Forma DJR Banner','banner','Titles',[['Weight','Regular'],['Line height','1.1'],['Tracking','+10']],'Systems of Intelligence','G','<p class="fnote">Banner isn’t in the web font kit, so this specimen uses the playbook’s own outlines, which don’t include J, 7 or 8.</p>')
 +face('Forma DJR Deck','deck','Subtitles, and titles on screen',[['Weight','Regular'],['Line height','1.2'],['Tracking','+10']],'Powered by Finarkein','R')
 +face('Forma DJR Text','text','Body copy',[['Weights','Regular, Medium, Bold'],['Line height','1.4'],['Tracking','+10']],'Every institution deserves to see what’s coming.','a',`<div class="weights"><p>Regular<span>Start with consent, read the full picture forward, and answer first.</span></p><p>Medium<span style="font-weight:500">Start with consent, read the full picture forward, and answer first.</span></p></div>`)
 +face('DM Mono','mono','Labels, data, tags and captions',[['Weight','Medium'],['Line height','1.05–1.25'],['Tracking','0']],'HIGHEST INTENT / STEP 4','4');
const title=k=>k[0].toUpperCase()+k.slice(1).replace(/-/g,' ');
/* ---------- pages ---------- */
const P=[
['Introduction','Finarkein brand guidelines','Logos, colours, type, shapes and rules for writing about and designing for Finarkein. Copy any value or download any file.',[
 row('Purpose',`<p class="big">${C.mission}</p>`),
 row('Positioning',`<p class="big">${C.positioning}</p><p>${C.about}</p>`),
 row('Core principle',`<p class="mid">${C.principle}</p>`),
 row('What, why and how',cols(C.what))]],
['Messaging','Messaging','How Finarkein thinks and sounds, from its personality to the lines it won’t cross.',[
 row('How Finarkein sounds',`<p class="mid">Finarkein stays one question ahead. It starts with consent, reads the full picture forward, and answers first.</p>${cols(C.traits)}`),
 row('Point of view',cols(C.action)),
 row('Archetypes',cols(C.archetypes.map(([a,b,c])=>[a,`${b}. ${c}.`]))),
 row('Brand spectrum',`<p>Where the brand sits between each pair of qualities.</p><div class="spec">${C.spectrum.map(([a,b,n])=>`<div><span>${a}</span><ol aria-label="${n?`Position ${n} of 7`:'Not set in the playbook'}">${[1,2,3,4,5,6,7].map(i=>`<li${i==n?' class="on"':''}></li>`).join('')}</ol><span>${b}</span></div>`).join('')}</div>`)]],
['Logo','Logo','Fragments brought together into a foundation. Always use these files; never redraw the mark.',[
 ...C.logoUse.map(([k,n,d])=>wide(n,{horizontal:'The default. Use it wherever the full name fits.',vertical:'For square and narrow spaces.',symbol:'Only when space is too tight for the name.',wordmark:'The name without the symbol.'}[k],logoSet(k,n.toLowerCase()+' logo'))),
 row('Clear space',`${rules(C.logoRules.slice(2,5))}${fig('clearspace','X is the height of the logotype. Keep X/2 clear on every side.')}`),
 row('Minimum size',table(['Version','Screen','Print'],C.minSizes)),
 wide('Misuse','Keep the logo as supplied. Don’t:',`<div class="lead">${rules(C.logoDont)}</div>${cells(1,fig('misuse1','Orientation, colour, distortion, scale, effects, wordmark, cropping and busy images')+fig('misuse2','Modified symbols, old versions, light backgrounds, crowding, hybrids, transparency and recolouring'))}`)]],
['Colour','Colour','Data Beam and Infra Green lead. Everything else supports them. Click any value to copy it.',[
 wide('Palette','Four groups, each with its own role.',swatches),
 wide('Colour values','HEX and RGB for screens, CMYK for print.',values),
 wide('Pair checker','See the playbook’s ruling on any two colours, and how readable they are together.',`<div class="check"><form><label>Background<select id="bgc">${opts('Infra Green')}</select></label><label>Foreground<select id="fgc">${opts('Data Beam')}</select></label><p id="vd" role="status"></p></form><div id="pv"><b>One question ahead</b><span>Start with consent, read the full picture forward, and answer first.</span></div></div><div class="lead"><h3 class="lab">Approved pairs</h3><p>Select one to check it. Approved doesn’t always mean readable as text.</p>${pairs(C.pairsDo,'circle')}<h3 class="lab">Pairs to avoid</h3>${pairs(C.pairsDont,'cross')}</div>`),
 row('Usage rules',rules(C.colorRules)),
 row('CSS tokens',`<div class="rowb"><button class="btn" data-text="css">${slot('copy')}Copy CSS</button><button class="btn" data-text="json">${slot('copy')}Copy JSON</button></div><pre>${css}</pre>`)]],
['Typography','Typography','Forma DJR carries the voice. DM Mono labels the data.',[
 row('Hierarchy',table(['Typeface','Use','Weights','Line height','Tracking'],C.type)),
 wide('Typefaces','Three cuts of Forma DJR, and one monospace. Click a sample line to type your own words.',faces),
 row('Rules',rules(C.typeRules)),
 row('Alternates',`<p>Forma DJR has alternate letterforms. Finarkein uses some and leaves the rest off.</p>${cols([['Turn on',C.alternatesOn.join('<br>')],['Leave off',C.alternatesOff.join('<br>')]])}<div class="rowb"><button class="btn" data-copy='font-feature-settings: ${C.fontFeatures.replace(/"/g,'&quot;')};' data-name="font features">${slot('copy')}Copy CSS for alternates</button></div>`)]],
['Shapes','Shapes and layers','Four forms drawn from the mark, and three layers that move from what is seen to what it means.',[
 wide('Four shapes','Each shape has one job.',cells(4,C.shapes.map(([k,n,m])=>`<div class="asset"><div class="stage tall">${shapes[k]}</div><p>${n}<small>${m}</small></p><div class="acts">${act('cshape',k,'copy','SVG',`Copy ${n} as SVG`)}${act('dshape',k,'down','SVG',`Download ${n} as SVG`)}</div></div>`).join(''))),
 row('Shape rules',rules(C.shapeRules)),
 row('Three-layer model',`<p class="mid">${C.layerText}</p>${cols(C.layers)}${fig('three-layers','Surface, information and reveal')}`)]],
['Illustration','Illustration','Two styles: images redrawn in brand shapes, and line drawings of familiar objects.',[
 wide('Shape illustrations',C.illustration.about,cells(3,[['sample-source.webp','The source photo'],['sample-positive.png','Positive set'],['sample-negative.png','Negative set']].map(([f,t])=>fig('illustrations/'+f,t)).join(''))),
 wide('Illustration Maker','Drop in a photo or video, adjust it, then export. Your files stay on your computer. Made by KrAryan at do/undo.',`<iframe src="illustration-maker/index.html" title="Finarkein Illustration Maker" allow="fullscreen" loading="lazy"></iframe><div class="lead"><a class="btn" href="illustration-maker/index.html" target="_blank">${slot('out')}Open full screen</a></div>`),
 row('On-brand settings',table(C.illustration.settings[0],C.illustration.settings.slice(1).map(r=>r.map(v=>v.replace(/#[0-9A-F]{6}/,m=>`<button class="hexb" data-copy="${m}" data-name="${m}"><span class="dot" style="background:${m}"></span>${m}</button>`))))),
 row('Shape rules',rules(C.illustration.rules)),
 wide('Line illustrations',C.lineArt.about,cells(3,C.lineArt.items.map(k=>`<div class="asset"><div class="art"><img src="assets/line-art/${k}.svg" width="880" height="500" loading="lazy" alt=""></div><p>${title(k)}</p><div class="acts">${act('cline',k,'copy','SVG',`Copy ${title(k)} as SVG`)}${act('dline',k,'down','SVG',`Download ${title(k)} as SVG`)}</div></div>`).join(''))),
 row('Line rules',rules(C.lineArt.rules)),
 row('Export formats',table(['Use','Format'],C.illustration.exports))]],
['Icons','Icons','Small outlines, each held in a brand shape.',[
 wide('Icon set','Click an icon to use it. The playbook doesn’t name its icons, so these names are descriptive.',`<div class="lead"><div class="seg" role="group" aria-label="When I click an icon">${[['copy','Copy SVG'],['save','Download SVG']].map(([k,l],i)=>`<button data-im="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div></div><div class="cells icons">${C.icons.map(k=>`<button class="ico" data-icon="${k}">${icons[k]}<span>${k}</span></button>`).join('')}</div>`),
 row('Icon rules',rules(C.iconRules))]],
['In use','In use','The system applied to profiles, partner lockups and event material.',[
 wide('Profiles','The symbol works alone here because the name sits beside it.',cells(1,fig('profile','Browser tab and company profile'))),
 wide('Partner lockups',C.logoRules[5],cells(1,fig('cobrand','Horizontal and stacked co-branding'))),
 wide('Co-branded event','Every partner logo gets equal weight.',cells(1,fig('nexus','Nexus and Columbia Engineering invitation')))]],
['AI guidelines','AI guidelines','Give your agent the whole brand in one paste, or just the page it needs.',[
 row('Full brand prompt',`<p class="mid">Paste this at the start of a chat, or save it as project instructions. Attach the asset files when the work needs a logo, icon or shape.</p><div class="rowb">${slant('Copy full prompt','copy','data-prompt="ai-guidelines"')}<button class="btn" data-text="save">${slot('down')}Download as Markdown</button></div><pre>${prompts['ai-guidelines'].replace(/</g,'&lt;')}</pre>`),
 row('Single topics',`<p>A shorter prompt keeps the agent focused on one job.</p><div class="rowb">${['introduction','messaging','logo','color','typography','shapes','illustration','icons'].map(k=>`<button class="btn" data-prompt="${k}">${slot('copy')}${k=='color'?'Colour':title(k)}</button>`).join('')}</div>`),
 row('Playbook questions',`<p>Points in the 2026 playbook that need a decision from the brand team, and what this guide does until then.</p><dl class="qs">${C.questions.map(([q,a])=>`<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl>`)]],
['Exports','Exports','Everything in one place.',[
 row('All assets',`<p class="mid">Logos, icons, shapes, illustrations, colour tokens and prompts in one file.</p><div class="rowb">${slant('Download ZIP','down','href="finarkein-brand-assets.zip" download','a')}<a class="btn" href="llms.txt" target="_blank">${slot('out')}Open text version</a></div>`),
 row('What’s inside',`${table(['Folder or file','Contents'],[['assets/logos','Four versions in two colours, as SVG and PNG'],['assets/shapes','Circle, cross, triangle and squircle, as SVG'],['assets/icons','24 icons, as SVG'],['assets/line-art','Six line illustrations, as SVG'],['assets/illustrations','Sample shape illustrations in both colour sets'],['assets/prompts','A Markdown prompt for each topic'],['assets/tokens.css, tokens.json','Colours and font names for code'],['llms.txt','The whole guide as plain text']])}<p>Forma DJR isn’t included because it is licensed through Adobe Fonts.</p>`)]]
].map(([n,t,d,s])=>({n,t,d,s,id:n=='Colour'?'color':slug(n)}));

document.querySelectorAll('.mark').forEach(e=>e.innerHTML=logos.horizontal);
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),narrow=matchMedia('(max-width:860px)');
let toastT;const say=t=>{$('#say').textContent='';requestAnimationFrame(()=>$('#say').textContent=t)};
const hideToast=()=>$('#toast').classList.remove('on');
const toast=(t,key)=>{const e=$('#toast');e.classList.toggle('now',!!key);e.textContent=t;e.classList.add('on');say(t);clearTimeout(toastT);toastT=setTimeout(hideToast,2600)};
document.addEventListener('visibilitychange',()=>{if(!$('#toast').classList.contains('on'))return;clearTimeout(toastT);if(!document.hidden)toastT=setTimeout(hideToast,1600)});
/* keyboard clicks (detail 0) get the same confirmation without motion */
const timers=new WeakMap,confirm=(el,n,key)=>{toast(`Copied ${n}`,key);if(!el?.isConnected)return;el.classList.toggle('now',key);el.classList.add('ok');clearTimeout(timers.get(el));timers.set(el,setTimeout(()=>el.classList.remove('ok'),1300))};
let from=null,byKey=false;
const copy=async(t,n)=>{const el=from,key=byKey;try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();el?.focus({preventScroll:true});if(!ok)return toast('Couldn’t copy. Select the text instead.')}confirm(el,n,key)};
const save=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b instanceof Blob?b:new Blob([b]));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);toast(`Downloaded ${n}`)};
const paint=(s,c='#132318')=>s.replaceAll('currentColor',c);
const logo=v=>{const [k,t]=v.split('|');return [paint(logos[k],t=='data-beam'?'#E1FF76':'#132318'),`finarkein-${k}-${t}`]};
const png=s=>new Promise((ok,no)=>{const [,w,h]=s.match(/viewBox="0 0 (\S+) (\S+)"/),i=new Image,W=1600,H=Math.round(W*h/w);i.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(i,0,0,W,H);c.toBlob(b=>b?ok(b):no(),'image/png')};i.onerror=no;i.src='data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ',`<svg width="${W}" height="${H}" `))});
let iconMode='copy',stop;
const check=()=>{const b=$('#bgc'),f=$('#fgc');if(!b)return;const r=ratio(hex[b.value],hex[f.value]),y=C.pairsDo[b.value]?.includes(f.value),n=C.pairsDont[b.value]?.includes(f.value);
 $('#pv').style.cssText=`background:${hex[b.value]};color:${hex[f.value]}`;
 document.querySelectorAll('[data-pair]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pair==b.value+'|'+f.value));
 $('#vd').innerHTML=`<b>${b.value==f.value?'Same colour':y?'Approved in the playbook':n?'Avoid: ruled out in the playbook':'Not covered by the playbook'}</b><br>Contrast ${(Math.floor(r*100)/100).toFixed(2)}:1. ${r>=4.5?'Readable at any text size.':r>=3?'Large text only.':'Too low for text.'}`};
/* page art: each page has its own figure, set in brand shapes. Crosses are unresolved, circles are in focus.
   A spring carries the pointer's focus across it, and drawing stops as soon as it settles. */
const figure={
 introduction:(c,W,H)=>{c.moveTo(W*.1,H);c.lineTo(W,H*.04);c.lineTo(W,H)},
 messaging:(c,W,H)=>{c.moveTo(0,H);c.bezierCurveTo(W*.18,H*.9,W*.2,H*.28,W*.34,H*.3);c.bezierCurveTo(W*.44,H*.32,W*.44,H*.72,W*.54,H*.66);c.bezierCurveTo(W*.64,H*.6,W*.66,H*.08,W*.78,H*.1);c.bezierCurveTo(W*.9,H*.12,W*.92,H*.7,W,H*.8);c.lineTo(W,H)},
 logo:(c,W,H)=>{for(const [x,t] of [[.2,.62],[.48,.36],[.76,.1]]){c.moveTo(W*x,H);c.lineTo(W*x,H*t+W*.11);c.arc(W*(x+.11),H*t+W*.11,W*.11,Math.PI,0);c.lineTo(W*(x+.22),H);c.closePath()}},
 color:(c,W,H)=>{const q=H*.33;for(const [x,y] of [[W-q*3.5,H-q*1.02],[W-q*2.3,H*.4],[W-q*1.1,H-q*1.02]]){c.moveTo(x+q,y);c.arc(x,y,q,0,7)}},
 typography:(c,W,H)=>{c.text='Aa'},
 shapes:(c,W,H)=>{c.set=['cross','circle']},
 illustration:(c,W,H)=>{const x=W-H*.5,q=H*.36;c.rect(x-q,H*.08,q*2,H*.09);c.moveTo(x-q*.8,H*.21);c.lineTo(x+q*.8,H*.21);c.lineTo(x+q*.07,H*.54);c.lineTo(x+q*.8,H*.87);c.lineTo(x-q*.8,H*.87);c.lineTo(x-q*.07,H*.54);c.closePath();c.rect(x-q,H*.91,q*2,H*.09)},
 icons:(c,W,H)=>{c.set=['squircle','triangle']},
 'in-use':(c,W,H)=>{c.rect(W*.22,H*.46,W*.42,H*.54);c.rect(W*.67,H*.12,W*.27,H*.88)},
 'ai-guidelines':(c,W,H)=>{for(const o of [W-H*2.0,W-H*.95]){const m=H*.52,t=H*.075,q=H*.86;c.moveTo(o,m-t);c.lineTo(o+q*.72,m-t);c.lineTo(o+q*.4,m-H*.4);c.lineTo(o+q*.62,m-H*.4);c.lineTo(o+q,m);c.lineTo(o+q*.62,m+H*.4);c.lineTo(o+q*.4,m+H*.4);c.lineTo(o+q*.72,m+t);c.lineTo(o,m+t);c.closePath()}},
 exports:(c,W,H)=>{const x=W-H*.62,t=H*.075;c.moveTo(x-t,H*.06);c.lineTo(x+t,H*.06);c.lineTo(x+t,H*.5);c.lineTo(x+H*.3,H*.28);c.lineTo(x+H*.3,H*.46);c.lineTo(x,H*.74);c.lineTo(x-H*.3,H*.46);c.lineTo(x-H*.3,H*.28);c.lineTo(x-t,H*.5);c.closePath();c.rect(x-H*.45,H*.84,H*.9,H*.13)}};
const field=(cv,id)=>{const x=cv.getContext('2d'),S=242,pt=k=>new Path2D(shapes[k].match(/ d="([^"]+)"/)[1]),cross=pt('cross'),circle=pt('circle'),host=cv.closest('.hero'),k=Math.PI*2;
 let w=0,h=0,G=12,cells=[],raf=0,last=0,seen=true,grow=reduce.matches||id!='introduction'?1:0,fx={x:0,v:0},fy={x:0,v:0},on={x:0,v:0},to=null;
 const step=(o,t,dt,s=130,d=22)=>{o.v+=((t-o.x)*s-o.v*d)*dt;o.x+=o.v*dt};
 const plan=()=>{const W=Math.ceil(w/G),H=Math.ceil(h/G),m=document.createElement('canvas'),q=4;m.width=W*q;m.height=H*q;const c=m.getContext('2d',{willReadFrequently:true}),p=new Path2D;p.set=p.text=null;figure[id](p,W*q,H*q);
  if(p.text){c.font=`500 ${H*q*1.05}px "forma-djr-deck","Inter Tight",Arial`;c.textAlign='right';c.fillText(p.text,W*q*.98,H*q*.92)}
  else if(p.set){const z=Math.min(H*q*.9,W*q*.46);p.set.forEach((n,i)=>{c.save();c.translate(W*q-z*(2-i)*1.06,H*q-z*1.05);c.scale(z/S,z/S);c.fill(pt(n));c.restore()})}
  else c.fill(p);
  const d=c.getImageData(0,0,W*q,H*q).data;cells=[];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){let a=0;for(let v=0;v<q;v++)for(let u=0;u<q;u++)a+=d[((j*q+v)*W*q+i*q+u)*4+3];a/=q*q*255;if(a<.3)continue;
   const n=Math.sin(i*.15+Math.sin(j*.26+i*.04)*1.3+.6)+Math.sin(j*.24+Math.sin(i*.12)*1.7+1.2)*.85;cells.push([(i+.5)*G,(j+.5)*G,n>.42?0:n>.12?1:2,Math.min(1,(H-j)/3.5+.15),i/W])}};
 const draw=()=>{const q=devicePixelRatio||1,css=getComputedStyle(document.documentElement),col=['--art-a','--art-b','--art-c'].map(v=>css.getPropertyValue(v).trim()),ink=css.getPropertyValue('--ink').trim(),z=G*.78/S,R=Math.min(150,w*.24);x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);
  const put=(p,i,j,s,c,a)=>{if(s<.03)return;x.save();x.globalAlpha=a;x.fillStyle=c;x.translate(i,j);x.scale(s*z,s*z);x.translate(-S/2,-S/2);x.fill(p);x.restore()};
  for(const [i,j,b,a,e] of cells){const u=Math.min(1,Math.max(0,grow*1.7-e*.7)),n=on.x<.01?0:Math.max(0,1-Math.hypot(i-fx.x,j-fy.x)/R)*on.x,f=Math.min(1,n*2.2);put(b==2?cross:circle,i,j,u*(1-f),col[b],a);put(circle,i,j,u*f,ink,a)}};
 const tick=t=>{raf=0;const dt=Math.min(.032,(t-(last||t-16))/1000);last=t;if(to){step(fx,to[0],dt);step(fy,to[1],dt)}step(on,to?1:0,dt);on.x=Math.max(0,on.x);grow=Math.min(1,grow+dt/.7);draw();
  const far=to&&(Math.hypot(fx.x-to[0],fy.x-to[1])>.5||Math.hypot(fx.v,fy.v)>4);if(grow<1||far||Math.abs(on.x-(to?1:0))>.01||Math.abs(on.v)>.05)wake();else last=0};
 const wake=()=>{if(!raf&&seen&&w)raf=requestAnimationFrame(tick)};
 const ro=new ResizeObserver(()=>{w=cv.clientWidth;h=cv.clientHeight;if(!w)return;const q=devicePixelRatio||1;G=w<500?10:12;cv.width=w*q;cv.height=h*q;plan();draw();if(grow<1)wake()});ro.observe(cv);
 if(id=='typography')document.fonts.load('500 40px "forma-djr-deck"').then(()=>{if(w&&seen){plan();draw()}}).catch(()=>{});
 const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=0;if(seen)wake();else{cancelAnimationFrame(raf);raf=0}});io.observe(cv);
 const mo=new MutationObserver(()=>draw());mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 host.onpointermove=e=>{if(e.pointerType!='mouse'||reduce.matches)return;const r=cv.getBoundingClientRect(),p=[e.clientX-r.left,e.clientY-r.top];if(!to&&on.x<.02){fx.x=p[0];fy.x=p[1];fx.v=fy.v=0}to=p;wake()};host.onpointerleave=()=>{to=null;wake()};
 return()=>{cancelAnimationFrame(raf);seen=false;ro.disconnect();io.disconnect();mo.disconnect()}};
const menu=(on,key)=>{const e=$('#side'),m=$('#menu');if(!narrow.matches)on=false;e.classList.toggle('now',!!key);e.classList.toggle('open',on);e.inert=narrow.matches&&!on;$('#main').inert=on;document.body.classList.toggle('locked',on);m.setAttribute('aria-expanded',on);m.textContent=on?'Close':'Menu'};
narrow.addEventListener('change',()=>menu(false,true));
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#side').classList.contains('open')){menu(false,true);$('#menu').focus()}});
$('#nav').innerHTML=P.map(x=>`<a href="#${x.id}">${x.n}${x.s.length>1?slot('chev'):''}</a><div hidden>${x.s.map(({t})=>`<a href="#${x.id}--${slug(t)}">${t}</a>`).join('')}</div>`).join('');
/* mark the section being read */
let ticking=false;const spy=()=>{ticking=false;const ss=[...document.querySelectorAll('#main section')],end=innerHeight+scrollY>=document.documentElement.scrollHeight-4;let at=ss.filter(x=>x.getBoundingClientRect().top<innerHeight*.35).pop();if(end&&scrollY>0)at=ss.at(-1);document.querySelectorAll('#nav div a').forEach(a=>{const on=!!at&&a.hash=='#'+at.id;a.classList.toggle('here',on);on?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')})};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(spy)}},{passive:true});
let cur;
/* page changes are instant on purpose: this is a reference people move through constantly */
const route=()=>{const h=location.hash.slice(1),sec=h.includes('--')?h:null,p=P.find(x=>x.id==(sec?h.split('--')[0]:h))||P[0],first=!cur;
 menu(false,first);
 if(p!==cur){cur=p;stop?.();stop=null;const i=P.indexOf(p),nx=P[i+1]||P[0],pk=prompts[p.id]?p.id:'ai-guidelines';
 $('#main').innerHTML=`<div class="col"><div class="hero"><div class="ttl"><h1>${p.t}</h1><p>${p.d}</p></div><button class="tab" data-prompt="${pk}">${slot('copy')}${pk==p.id&&p.id!='ai-guidelines'?'Copy page as prompt':'Copy brand as prompt'}</button><canvas aria-hidden="true"></canvas></div>${p.s.map(x=>`<section id="${p.id}--${slug(x.t)}" class="${x.w?'wide':'row'}">${x.w?`<header><h2>${x.t}</h2><p>${x.intro}</p></header>${x.h}`:`<h2>${x.t}</h2><div class="body">${x.h}</div>`}</section>`).join('')}<a class="next" href="#${nx.id}"><span>${nx.t}</span>${slot('chev')}</a></div>`;
 document.querySelectorAll('#main :is([data-copy],[data-prompt],[data-csvg],[data-cpng],[data-cshape],[data-cline],[data-icon],[data-text=css],[data-text=json])').forEach(x=>x.dataset.ok='Copied');
 [...$('#nav').children].forEach((e,n)=>{if(n%2)e.hidden=(n-1)/2!=i;else n/2==i?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current')});
 document.title=(i?p.t+' · ':'')+'Finarkein brand guidelines';stop=field($('canvas'),p.id);iconMode='copy';check();if(!first)$('#main').focus({preventScroll:true})}
 if(sec)document.getElementById(sec)?.scrollIntoView();else scrollTo(0,0);spy()};
/* hover or tap a character to see it large */
const glyph=e=>{const s=e.target.closest?.('.gset span');if(!s||s.classList.contains('on'))return;const f=s.closest('.glyphs');f.querySelector('.on')?.classList.remove('on');s.classList.add('on');f.querySelector('b').innerHTML=s.innerHTML};
document.addEventListener('pointerover',glyph);document.addEventListener('click',glyph);
document.addEventListener('change',e=>{if(e.target.matches('select'))check()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;from=b;byKey=!e.detail;
 if(d.copy)copy(d.copy,d.name);
 else if(d.prompt)copy(prompts[d.prompt],d.prompt=='ai-guidelines'?'the full brand prompt':`${d.prompt=='color'?'colour':d.prompt} as a prompt`);
 else if(d.text=='css')copy(css,'CSS tokens');else if(d.text=='json')copy(json,'JSON tokens');else if(d.text=='save')save(prompts['ai-guidelines'],'finarkein-brand.md');
 else if(d.csvg)copy(logo(d.csvg)[0],'logo SVG');
 else if(d.dsvg){const [s,n]=logo(d.dsvg);save(new Blob([s],{type:'image/svg+xml'}),n+'.svg')}
 else if(d.dpng){const [s,n]=logo(d.dpng);save(await png(s),n+'.png')}
 else if(d.cpng){try{await navigator.clipboard.write([new ClipboardItem({'image/png':png(logo(d.cpng)[0])})]);confirm(b,'logo PNG',!e.detail)}catch{toast('This browser can’t copy images. Download the PNG instead.')}}
 else if(d.cshape)copy(paint(shapes[d.cshape]),`${d.cshape} SVG`);
 else if(d.dshape)save(new Blob([paint(shapes[d.dshape])],{type:'image/svg+xml'}),d.dshape+'.svg');
 else if(d.cline)copy(line[d.cline],`${d.cline} SVG`);
 else if(d.dline)save(new Blob([line[d.dline]],{type:'image/svg+xml'}),d.dline+'.svg');
 else if(d.im){iconMode=d.im;document.querySelectorAll('[data-im]').forEach(x=>x.setAttribute('aria-pressed',x==b))}
 else if(d.icon){const s=paint(icons[d.icon]);iconMode=='copy'?copy(s,`${d.icon} icon`):save(new Blob([s],{type:'image/svg+xml'}),d.icon+'.svg')}
 else if(d.pair){const [x,y]=d.pair.split('|');$('#bgc').value=x;$('#fgc').value=y;check();$('.check').scrollIntoView({block:'nearest'})}
 else if(b.id=='menu')menu(!$('#side').classList.contains('open'),!e.detail);
 else if(b.id=='mode')theme(document.documentElement.dataset.theme!='dark')});
const theme=k=>{document.documentElement.dataset.theme=k?'dark':'light';$('#mode').setAttribute('aria-checked',k);try{localStorage.finTheme=k?'dark':'light'}catch{}};
let saved;try{saved=localStorage.finTheme}catch{}theme(saved=='dark');
addEventListener('hashchange',route);route();
/* the brand's alternates only apply once Forma DJR itself has loaded */
document.fonts.load('400 16px "forma-djr-text"').then(l=>document.documentElement.classList.toggle('forma',l.length>0)).catch(()=>{});
/* web fonts can move a deep-linked section: line it up again unless the reader has already moved */
let moved=false;for(const t of ['wheel','touchstart','keydown','pointerdown'])addEventListener(t,()=>moved=true,{once:true,passive:true});
document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(!moved&&location.hash.includes('--'))document.getElementById(location.hash.slice(1))?.scrollIntoView()}));
}
