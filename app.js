{
const {c:C,logos,shapes,icons,line,banner,bset,dset,deck,bold,prompts,css,json,sizes}=BRAND,$=s=>document.querySelector(s),slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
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
/* ---------- typography: everything here shows the rule it describes ---------- */
const T=C.typeSystem,esc=c=>c=='&'?'&amp;':c;
const smp={cap:'SOLUTIONS THAT DRIVE IMPACT',h1:`<span role="img" aria-label="Systems of Intelligence">${banner}</span>`,h2:`<span role="img" aria-label="Powered by Finarkein">${deck.sub}</span>`,body:T.body.map(x=>`<span>${x}</span>`).join('')};
const hierarchy=`<div class="hier">${T.levels.map(([k,use,f,w,lh,tr])=>`<div class="lv ${k}"><div class="smp">${smp[k]}</div><i></i><div class="tag"><b>${use}</b><span>${f}</span><small>${w} · ${lh} · ${tr}</small></div></div>`).join('')}<p class="fnote">${T.note}</p></div>`;
/* four panels choose a specimen; each specimen follows the playbook's own layout */
const UP=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ@&!('],LOW=[...'abcdefghijklmnopqrstuvwxyz0123456789'],MO=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'];
const FACES=[
 {k:'banner',n:'Forma DJR Banner',use:'H1, titles',aa:bset.G+bset.a,w:[['Regular',400]],d:'For titles. Drawn from the playbook’s outlines, which have no J, 7 or 8.'},
 {k:'deck',n:'Forma DJR Deck',use:'H2, subtitles',aa:dset.R+dset.g,w:[['Regular',400]],d:'For subtitles. Drawn from the playbook’s outlines, which have no 7 or 8.'},
 {k:'text',n:'Forma DJR Text',use:'Body copy',aa:'Qy',w:[['Regular',400],['Medium',500],['Bold',0]],d:'For body copy, in three weights.'},
 {k:'mono',n:'DM Mono',use:'Captions, labels, data',aa:'04',w:[['Medium',500]],d:'For labels, data, tags and captions.'}];
const glyphs=(l,n,k)=>`<div class="gl" style="--c:${n}">${l.map(c=>`<span>${k=='banner'?bset[c]||'':k=='deck'?dset[c]||'':esc(c)}</span>`).join('')}</div>`;
const spec=(f,i)=>`<div class="spm ${f.k}" id="sp-${f.k}" role="tabpanel" aria-labelledby="tb-${f.k}"${i?' hidden':''}><div class="nm"><h3>${deck[f.k]?`<span role="img" aria-label="${f.n}">${deck.forma}${deck[f.k]}</span>`:f.k=='mono'?f.n:f.n.replace(/ (\w+)$/,'<br>$1')}</h3><p class="wt">${f.w.map(([a,b])=>b?`<span style="font-weight:${b}">${a}</span>`:`<span role="img" aria-label="${a}">${bold}</span>`).join('')}</p><p class="ds">${f.d}</p></div>${f.k=='mono'?glyphs(MO,12,f.k):glyphs(UP,6,f.k)+glyphs(LOW,12,f.k)}</div>`;
const faces=`<div class="tabs" role="tablist" aria-label="Typefaces">${FACES.map((f,i)=>`<button class="tb ${f.k}" id="tb-${f.k}" role="tab" aria-selected="${!i}" aria-controls="sp-${f.k}" tabindex="${i?-1:0}" data-face="${f.k}"><span class="aa" aria-hidden="true">${f.aa}</span><span class="tn">${f.n}<small>${f.use}</small></span></button>`).join('')}</div>${FACES.map(spec).join('')}`;
/* spacing diagrams: rules sit exactly one line height apart */
const span=G2=>`<svg class="ar" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5h200" stroke="currentColor" vector-effect="non-scaling-stroke"/></svg>`;
const trk=(cls,w,v)=>`<div class="trk ${cls}">${v=='0'?'':`<div><small>0</small><span style="letter-spacing:0">${w}</span></div>`}<div class="on"><small>${v}</small><span>${w}</span></div>${span()}</div>`;
const lead2=(cls,l)=>`<div class="ldg ${cls}">${l.map(([v,t,z])=>`<div><small>${v}×</small><p style="font-size:${z};line-height:${v};--lh:${v}">${t}</p></div>`).join('')}</div>`;
const spacing=cells(2,[
 ['Forma DJR letterspacing','+10',trk('fm','Intelligence','+10'),T.tracking[0]],
 ['Forma DJR line height','1.1–1.4',lead2('fm',[['1.1','Systems of<br>Intelligence','clamp(24px,2.5vw,34px)'],['1.4','Finance runs on decisions, and the best ones are made before the consequence arrives.','16px']]),T.leading[0]],
 ['DM Mono letterspacing','0',trk('mn','INTENT 04','0'),T.tracking[1]],
 ['DM Mono line height','1.05–1.25',lead2('mn',[['1.05','HIGHEST<br>INTENT','clamp(22px,2.4vw,34px)'],['1.25','STEP 4<br>JOURNEY 1<br>CONSENT GIVEN','14px']]),T.leading[1]]
].map(([a,v,d,t])=>`<div class="dgm"><div class="dh"><h3>${a}</h3><b>${v}</b></div><div class="dv">${d}</div><p>${t}</p></div>`).join(''));
const ALT=[['G','G with beard'],['R','R with curved leg'],['j','J with tail'],['I','I with serif'],['Q','Q with tail'],['a','a with tail'],['y','y with tail']];
const alternates=`<div class="cells alts" style="--n:4">${ALT.map(([c,n])=>`<div><div class="pr" aria-hidden="true"><s>${c}</s><b>${c}</b></div><p>${n}</p></div>`).join('')}<button class="altc" data-copy='font-feature-settings: ${C.fontFeatures.replace(/"/g,'&quot;')};' data-name="font features"><span>Turn on all seven in CSS</span><code>${C.fontFeatures.replace(/"/g,'')}</code><em>${slot('copy')}Copy CSS</em></button></div><div class="lead off"><h3 class="lab">Leave off</h3><ul>${C.alternatesOff.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
const monoUse=cells(2,`<div class="use"><div class="uv"><span class="chip">HIGHEST INTENT</span><b>₹2,45,500</b><small>STEP 4 / JOURNEY 1</small></div><p><i class="mk y">${g.tick}</i>${T.mono[0]}</p></div><div class="use no"><div class="uv"><strong>Systems of Intelligence</strong><span>Most businesses don’t want to misuse data. They just lack the right frameworks.</span></div><p><i class="mk n">${shapes.cross}</i>${T.mono[1]}</p></div>`);
const typeCss=`h1 { font: 400 1em/1.1 "Forma DJR Banner"; letter-spacing: .01em }\nh2 { font: 400 1em/1.2 "Forma DJR Deck"; letter-spacing: .01em }\np { font: 400 1em/1.4 "Forma DJR Text"; letter-spacing: .01em }\n.caption { font: 500 1em/1.25 "DM Mono"; letter-spacing: 0; text-transform: uppercase }`;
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
 wide('Hierarchy',T.intro,hierarchy),
 wide('Typefaces','Three cuts of Forma DJR, and one monospace. Choose one to see it in full.',faces),
 wide('Spacing','Letterspacing and line height, for both families.',spacing),
 wide('Alternates','Forma DJR has alternate letterforms. Finarkein uses these seven. The standard letter is on the left, and ours is on the right.',alternates),
 wide('Using DM Mono','It draws attention to small facts, so keep it small.',monoUse),
 row('Fonts and code',`<p class="mid">Forma DJR is licensed through Adobe Fonts. Don’t share the font files; each user needs their own licence. DM Mono is free on Google Fonts.</p><div class="rowb"><button class="btn" data-text="type">${slot('copy')}Copy type styles</button></div><pre>${typeCss}</pre>`)]],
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
 document.querySelectorAll('#main :is([data-copy],[data-prompt],[data-csvg],[data-cpng],[data-cshape],[data-cline],[data-icon],[data-text=css],[data-text=json],[data-text=type])').forEach(x=>x.dataset.ok='Copied');
 [...$('#nav').children].forEach((e,n)=>{if(n%2)e.hidden=(n-1)/2!=i;else n/2==i?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current')});
 document.title=(i?p.t+' · ':'')+'Finarkein brand guidelines';stop=field($('canvas'),p.id);iconMode='copy';check();if(!first)$('#main').focus({preventScroll:true})}
 if(sec)document.getElementById(sec)?.scrollIntoView();else scrollTo(0,0);spy()};
/* typeface tabs: click, or arrow keys once focused */
const pick=(b,focus)=>{document.querySelectorAll('.tb').forEach(x=>{const on=x==b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#sp-'+x.dataset.face).hidden=!on});if(focus)b.focus()};
document.addEventListener('keydown',e=>{const t=e.target.closest?.('.tb');if(!t)return;const l=[...document.querySelectorAll('.tb')],i=l.indexOf(t),n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:l.length-1}[e.key];if(n==null)return;e.preventDefault();pick(l[(n+l.length)%l.length],true)});
document.addEventListener('change',e=>{if(e.target.matches('select'))check()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;from=b;byKey=!e.detail;
 if(d.face)pick(b);
 else if(d.copy)copy(d.copy,d.name);
 else if(d.prompt)copy(prompts[d.prompt],d.prompt=='ai-guidelines'?'the full brand prompt':`${d.prompt=='color'?'colour':d.prompt} as a prompt`);
 else if(d.text=='css')copy(css,'CSS tokens');else if(d.text=='type')copy(typeCss,'type styles');else if(d.text=='json')copy(json,'JSON tokens');else if(d.text=='save')save(prompts['ai-guidelines'],'finarkein-brand.md');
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
