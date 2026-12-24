{
const {c:C,logos,shapes,icons,line,banner,art,frames,bset,dset,deck,bold,prompts,css,json,sizes}=BRAND,$=s=>document.querySelector(s),slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const hex=Object.fromEntries(C.colors.map(x=>[x[0],'#'+x[1]])),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const [r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
/* ---------- building blocks ---------- */
const G=d=>`<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const g={copy:G('<path d="M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3"/>'),down:G('<path d="M8 2v8M4.8 7 8 10.2 11.2 7M2.5 13.5h11"/>'),tick:G('<path d="m3 8.5 3.2 3.2L13 5"/>'),chev:G('<path d="m6 3.5 4.5 4.5L6 12.5"/>'),out:G('<path d="M6 3h7v7M13 3 4 12"/>')};
/* one icon slot: the action's icon, and the tick that replaces it once copied */
const slot=k=>`<i class="g ${k}">${g[k]}${k=='copy'?g.tick:''}</i>`;
const act=(attr,v,icon,label,aria)=>`<button data-${attr}="${v}" aria-label="${aria}">${slot(icon)}${label}</button>`;
const val=(v,n,l=v)=>`<button data-copy="${v}" data-name="${n}" aria-label="Copy ${n}, ${v}">${slot('copy')}${l}</button>`;
const slant=(text,icon,attrs,tag='button')=>`<${tag} class="slant" ${attrs}><span>${text}</span>${slot(icon)}</${tag}>`;
const cols=l=>`<div class="cols">${l.map(([t,b])=>`<div><h3>${t}</h3><p>${b}</p></div>`).join('')}</div>`;
const rules=l=>`<ul class="rules">${l.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const img=(f,a)=>`<img src="assets/${f}" width="${sizes[f][0]}" height="${sizes[f][1]}" loading="lazy" decoding="async" alt="${a}">`;
const fig=(f,a,cap=1)=>`<figure>${img(f.includes('/')?f:`images/${f}.webp`,a)}${cap?`<figcaption>${a}</figcaption>`:''}</figure>`;
const cells=(n,h)=>`<div class="cells" style="--n:${n}">${h}</div>`;
const table=(h,r)=>`<div class="scroll"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* a row puts its heading on the left; a wide section runs its content edge to edge */
const row=(t,h)=>({t,h}),wide=(t,intro,h)=>({t,intro,h,w:1});
const logoSet=(k,name)=>cells(2,[['#E1FF76','#132318','infra-green','On Data Beam'],['#132318','#E1FF76','data-beam','On Infra Green']].map(([bg,fg,tone,cap])=>`<div class="asset"><div class="stage" style="background:${bg};color:${fg}">${logos[k]}</div><p>${cap}</p><div class="acts">${act('csvg',`${k}|${tone}`,'copy','SVG',`Copy ${name}, ${cap}, as SVG`)}${act('cpng',`${k}|${tone}`,'copy','PNG',`Copy ${name}, ${cap}, as PNG`)}${act('dsvg',`${k}|${tone}`,'down','SVG',`Download ${name}, ${cap}, as SVG`)}${act('dpng',`${k}|${tone}`,'down','PNG',`Download ${name}, ${cap}, as PNG`)}</div></div>`).join(''));
const cmyk=k=>k.split(' ').join(', '),forms=(h,k)=>[['HEX','#'+h],['RGB',`rgb(${rgb('#'+h).join(', ')})`],['CMYK',cmyk(k)]];
/* ---------- colour ---------- */
const byGroup=g=>C.colors.filter(x=>x[3]==g),onto=h=>ratio('#'+h,'#132318')>=4.5?'#132318':'#FFFCF5';
const ROLE={Primary:'squircle',Secondary:'triangle',Tertiary:'circle',Negative:'cross'};
const roles=`<div class="roles">${Object.entries(C.groups).map(([g,t],i)=>`<div class="role r-${ROLE[g]}">${frames[i]}<h3>${g}</h3><p>${t}</p><div class="sws">${byGroup(g).map(([c,h])=>`<button data-copy="#${h}" data-name="${c}" title="${c}" aria-label="Copy ${c}, #${h}" style="color:#${h}">${shapes[ROLE[g]]}</button>`).join('')}</div></div>`).join('')}</div>`;
/* one mosaic: size follows importance, and every value is printed on its own colour */
const SPAN={'Data Beam':6,'Infra Green':3,'Offlight':3},mosaic=`<div class="mosaic">${Object.keys(C.groups).flatMap(g=>{const l=byGroup(g);return l.map(([c,h,k])=>`<div class="tile t-${g.toLowerCase()}" style="--w:${SPAN[c]||12/l.length};background:#${h};color:${onto(h)}"><h3>${c}</h3><div>${forms(h,k).map(([f,v])=>`<button data-copy="${v}" data-name="${c} ${f}" aria-label="Copy ${c} ${f}, ${v}"><span>${f}</span>${v.replace(/rgb\(|\)/g,'')}${slot('copy')}</button>`).join('')}</div></div>`)}).join('')}</div>`;
const opts=s=>C.colors.map(x=>`<option${x[0]==s?' selected':''}>${x[0]}</option>`).join('');
const chip=(b,x,mark)=>`<button data-pair="${b}|${x}" title="${x} on ${b}" aria-label="Preview ${x} on ${b}" style="background:${hex[b]};color:${hex[x]}">${shapes[mark]}</button>`;
const pairs=`<div class="pairs"><div class="ph"><span>Background</span><span>Works with</span><span>Avoid</span></div>${Object.entries(C.pairsDo).map(([b,l])=>`<div><b><i class="dot" style="background:${hex[b]}"></i>${b}</b><span>${l.map(x=>chip(b,x,'circle')).join('')}</span><span>${(C.pairsDont[b]||[]).map(x=>chip(b,x,'cross')).join('')||'<small>None listed</small>'}</span></div>`).join('')}</div>`;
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
['Introduction','Finarkein brand guidelines',`Finarkein is a privacy-first developer platform for building fast, secure and intelligent financial products. This guide holds the logos, colours, type and rules that keep it recognisable. Copy any value, download any file, or hand a page to your AI agent.`,[
 row('Purpose',`<p class="big">${C.mission}</p>`),
 row('Positioning',`<p class="big">${C.positioning}</p><p class="mid">${C.about}</p>`),
 row('Core principle',`<p class="mid">${C.principle}</p>`),
 row('What, why and how',cols(C.what))]],
['Messaging','Messaging','Finarkein stays one question ahead. It starts with consent, reads the full picture forward, and answers first. Write the way it works: clear, specific, and backed by evidence.',[
 row('Personality',cols(C.traits)),
 row('Point of view',cols(C.action)),
 row('Archetypes',cols(C.archetypes.map(([a,b,c])=>[a,`${b}. ${c}.`]))),
 row('Brand spectrum',`<p>Where the brand sits between each pair of qualities.</p><div class="spec">${C.spectrum.map(([a,b,n])=>`<div><span>${a}</span><ol aria-label="${n?`Position ${n} of 7`:'Not set in the playbook'}">${[1,2,3,4,5,6,7].map(i=>`<li${i==n?' class="on"':''}></li>`).join('')}</ol><span>${b}</span>${n?'':'<em>Not set in the playbook</em>'}</div>`).join('')}</div>`)]],
['Logo','Logo','The mark is a visual metaphor for what we do: bringing fragmented data together to create structured, actionable intelligence. Always use these files, and never redraw it.',[
 ...C.logoUse.map(([k,n,d])=>wide(n,{horizontal:'The default. Use it wherever the full name fits.',vertical:'For square and narrow spaces.',symbol:'Only when space is too tight for the name.',wordmark:'The name without the symbol.'}[k],logoSet(k,n.toLowerCase()+' logo'))),
 row('Clear space',`${rules(C.logoRules.slice(2,5))}${fig('clearspace','X is the height of the logotype. Keep X/2 clear on every side.')}`),
 row('Minimum size',table(['Version','Screen','Print'],C.minSizes)),
 wide('Misuse','Keep the logo as supplied. Don’t:',`<div class="lead">${rules(C.logoDont)}</div>${cells(1,fig('misuse1','Orientation, colour, distortion, scale, effects, wordmark, cropping and busy images',0)+fig('misuse2','Modified symbols, old versions, light backgrounds, crowding, hybrids, transparency and recolouring',0))}`)]],
['Colour','Colour','Colour is our visual mood. It brings personality, energy and consistency to every touchpoint. Data Beam and Infra Green lead, and everything else supports them.',[
 wide('Roles','Each group has a job, and a shape to go with it. Click a shape to copy its HEX.',roles),
 wide('Palette','HEX and RGB for screens, CMYK for print. Click any value to copy it.',mosaic),
 wide('Pairs','Choose any two colours, or pick a pair from the chart, to see the playbook’s ruling and how readable they are.',`<div class="check"><div id="pv"><b>One question ahead</b><span>Start with consent, read the full picture forward, and answer first.</span></div><form><label>Background<select id="bgc">${opts('Infra Green')}</select></label><label>Foreground<select id="fgc">${opts('Data Beam')}</select></label><p id="vd" role="status"></p></form></div>${pairs}`),
 row('Usage rules',rules(C.colorRules)),
 row('CSS tokens',`<div class="rowb"><button class="btn" data-text="css">${slot('copy')}Copy CSS</button><button class="btn" data-text="json">${slot('copy')}Copy JSON</button></div><pre>${css}</pre>`)]],
['Typography','Typography','Type is our brand’s voice: expressive, clear and recognisable. Forma DJR carries the words, and DM Mono labels the data.',[
 wide('Typefaces','Three cuts of Forma DJR, and one monospace. Choose one to see it in full.',faces),
 wide('Hierarchy',T.intro,hierarchy),
 wide('Spacing','Letterspacing and line height, for both families.',spacing),
 wide('Alternates','Forma DJR has alternate letterforms. Finarkein uses these seven. The standard letter is on the left, and ours is on the right.',alternates),
 wide('Using DM Mono','It draws attention to small facts, so keep it small.',monoUse),
 row('Fonts and code',`<p class="mid">Forma DJR is licensed through Adobe Fonts. Don’t share the font files; each user needs their own licence. DM Mono is free on Google Fonts.</p><div class="rowb"><button class="btn" data-text="type">${slot('copy')}Copy type styles</button></div><pre>${typeCss}</pre>`)]],
['Shapes','Shapes and layers','Every asset is built from four forms drawn from the mark. They work across three layers that move from what is seen to what it means. Move over the picture above to see it happen.',[
 wide('Four shapes','Each shape has one job.',cells(4,C.shapes.map(([k,n,m])=>`<div class="asset"><div class="stage tall">${shapes[k]}</div><p>${n}<small>${m}</small></p><div class="acts">${act('cshape',k,'copy','SVG',`Copy ${n} as SVG`)}${act('dshape',k,'down','SVG',`Download ${n} as SVG`)}</div></div>`).join(''))),
 row('Shape rules',rules(C.shapeRules)),
 wide('Three-layer model',C.layerText,`<div class="split">${fig('three-layers','Surface, information and reveal')}<div class="steps">${C.layers.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div></div>`)]],
['Illustration','Illustration','We illustrate in two ways. Photos and video are redrawn in brand shapes, so they read as data. Line drawings explain financial ideas with one familiar object.',[
 wide('Shape illustrations',C.illustration.about,cells(3,[['sample-source.webp','The source photo'],['sample-positive.png','Positive set'],['sample-negative.png','Negative set']].map(([f,t])=>fig('illustrations/'+f,t)).join(''))),
 wide('Illustration Maker','Drop in a photo or video, adjust it, then export. Your files stay on your computer.',`<iframe src="illustration-maker/index.html" title="Finarkein Illustration Maker" allow="fullscreen" loading="lazy"></iframe><div class="lead"><a class="btn" href="illustration-maker/index.html" target="_blank">${slot('out')}Open full screen</a></div>`),
 row('On-brand settings',table(C.illustration.settings[0],C.illustration.settings.slice(1).map(r=>r.map(v=>v.replace(/#[0-9A-F]{6}/,m=>`<button class="hexb" data-copy="${m}" data-name="${m}"><span class="dot" style="background:${m}"></span>${m}</button>`))))),
 row('Shape rules',rules(C.illustration.rules)),
 wide('Line illustrations',C.lineArt.about,cells(3,C.lineArt.items.map(k=>`<div class="asset"><div class="art"><img src="assets/line-art/${k}.svg" width="880" height="500" loading="lazy" alt=""></div><p>${title(k)}</p><div class="acts">${act('cline',k,'copy','SVG',`Copy ${title(k)} as SVG`)}${act('dline',k,'down','SVG',`Download ${title(k)} as SVG`)}</div></div>`).join(''))),
 row('Line rules',rules(C.lineArt.rules)),
 row('Export formats',table(['Use','Format'],C.illustration.exports))]],
['Icons','Icons','Small visuals, big clarity. Icons make information intuitive and easy to navigate. Each is a simple outline, held in a brand shape.',[
 wide('Icon set','Click an icon to use it. The playbook doesn’t name its icons, so these names are descriptive.',`<div class="lead"><div class="seg" role="group" aria-label="When I click an icon">${[['copy','Copy SVG'],['save','Download SVG']].map(([k,l],i)=>`<button data-im="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div></div><div class="cells icons">${C.icons.map(k=>`<button class="ico" data-icon="${k}">${icons[k]}<span>${k}</span></button>`).join('')}</div>`),
 row('Icon rules',rules(C.iconRules))]],
['In use','In use','How the system looks once it leaves this guide: on a company profile, beside a partner’s logo, and at an event.',[
 wide('Profiles','The symbol works alone here because the name sits beside it.',`<div class="cells duo" style="--n:2">${fig('browser','Browser tab')}${fig('company','Company profile')}</div>`),
 wide('Partner lockups',C.logoRules[5],cells(1,fig('cobrand','Horizontal and stacked co-branding'))),
 wide('Co-branded event','Every partner logo gets equal weight.',`<div class="cells duo" style="--n:2">${fig('invite','Invitation')}${fig('screen','Event graphic')}</div>`)]],
['AI guidelines','AI guidelines','Your AI agent can work on-brand from its first draft. Give it the whole brand in one paste, or just the page it needs.',[
 row('Full brand prompt',`<p class="mid">Paste this at the start of a chat, or save it as project instructions. Attach the asset files when the work needs a logo, icon or shape.</p><div class="rowb">${slant('Copy full prompt','copy','data-prompt="ai-guidelines"')}<button class="btn" data-text="save">${slot('down')}Download as Markdown</button></div><pre>${prompts['ai-guidelines'].replace(/</g,'&lt;')}</pre>`),
 row('Single topics',`<p>A shorter prompt keeps the agent focused on one job.</p><div class="rowb">${['introduction','messaging','logo','color','typography','shapes','illustration','icons'].map(k=>`<button class="btn" data-prompt="${k}">${slot('copy')}${k=='color'?'Colour':title(k)}</button>`).join('')}</div>`),
 row('Playbook questions',`<p>Points in the 2026 playbook that need a decision from the brand team, and what this guide does until then.</p><dl class="qs">${C.questions.map(([q,a])=>`<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl>`)]],
['Exports','Exports','Everything in one place: logos, icons, shapes, illustrations, colour tokens and prompts.',[
 row('All assets',`<p class="mid">One ZIP with every file listed below.</p><div class="rowb">${slant('Download ZIP','down','href="finarkein-brand-assets.zip" download','a')}<a class="btn" href="llms.txt" target="_blank">${slot('out')}Open text version</a></div>`),
 row('What’s inside',`${table(['Folder or file','Contents'],[['assets/logos','Four versions in two colours, as SVG and PNG'],['assets/shapes','Circle, cross, triangle and squircle, as SVG'],['assets/icons','24 icons, as SVG'],['assets/line-art','Six line illustrations, as SVG'],['assets/illustrations','Sample shape illustrations in both colour sets'],['assets/prompts','A Markdown prompt for each topic'],['assets/tokens.css, tokens.json','Colours and font names for code'],['llms.txt','The whole guide as plain text']])}<p>Forma DJR isn’t included because it is licensed through Adobe Fonts.</p>`)]]
].map(([n,t,d,s])=>({n,t,d,s,id:n=='Colour'?'color':slug(n)}));

document.querySelectorAll('.mark').forEach(e=>e.innerHTML=logos.horizontal);
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),narrow=matchMedia('(max-width:860px)');
let toastT;const say=t=>{$('#say').textContent='';requestAnimationFrame(()=>$('#say').textContent=t)};
const hideToast=()=>$('#toast').classList.remove('on');
const toast=(t,key)=>{const e=$('#toast');e.classList.toggle('now',!!key);e.textContent=t;e.classList.add('on');say(t);clearTimeout(toastT);toastT=setTimeout(hideToast,2600)};
document.addEventListener('visibilitychange',()=>{if(!$('#toast').classList.contains('on'))return;clearTimeout(toastT);if(!document.hidden)toastT=setTimeout(hideToast,1600)});
/* keyboard clicks (detail 0) get the same confirmation without motion */
const timers=new WeakMap,confirm=(el,n,key,msg)=>{toast(msg||`Copied ${n}`,key);if(!el?.isConnected)return;el.classList.toggle('now',key);el.classList.add('ok');clearTimeout(timers.get(el));timers.set(el,setTimeout(()=>el.classList.remove('ok'),1300))};
let from=null,byKey=false;
const copy=async(t,n,msg)=>{const el=from,key=byKey;try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();el?.focus({preventScroll:true});if(!ok)return toast('Couldn’t copy. Select the text instead.')}confirm(el,n,key,msg)};
const save=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b instanceof Blob?b:new Blob([b]));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);toast(`Downloaded ${n}`)};
const paint=(s,c='#132318')=>s.replaceAll('currentColor',c);
const logo=v=>{const [k,t]=v.split('|');return [paint(logos[k],t=='data-beam'?'#E1FF76':'#132318'),`finarkein-${k}-${t}`]};
const png=s=>new Promise((ok,no)=>{const [,w,h]=s.match(/viewBox="0 0 (\S+) (\S+)"/),i=new Image,W=1600,H=Math.round(W*h/w);i.onload=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(i,0,0,W,H);c.toBlob(b=>b?ok(b):no(),'image/png')};i.onerror=no;i.src='data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ',`<svg width="${W}" height="${H}" `))});
let iconMode='copy',stop;
const check=()=>{const b=$('#bgc'),f=$('#fgc');if(!b)return;const r=ratio(hex[b.value],hex[f.value]),y=C.pairsDo[b.value]?.includes(f.value),n=C.pairsDont[b.value]?.includes(f.value);
 $('#pv').style.cssText=`background:${hex[b.value]};color:${hex[f.value]}`;
 document.querySelectorAll('[data-pair]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pair==b.value+'|'+f.value));
 $('#vd').innerHTML=`<b>${b.value==f.value?'Same colour':y?'Approved in the playbook':n?'Avoid: ruled out in the playbook':'Not covered by the playbook'}</b><br>Contrast ${(Math.floor(r*100)/100).toFixed(2)}:1. ${r>=4.5?'Readable at any text size.':r>=3?'Large text only.':'Too low for text.'}`};
/* ─────────────────────────────────────────────────────────
 * ARTWORK TRAIL STORYBOARD
 *
 * Each page opens on a pale image made of crosses. The pointer leaves a
 * ragged trail across it, and every touched cell runs this on its own
 * clock (ms after touch). It tells the playbook's three-layer model.
 *
 *    0ms   surface       cross shrinks away
 *  150ms   information   small green dot appears
 *  600ms   reveal        dot opens into a Data Beam circle
 * 2300ms   the circle closes
 * 2550ms   surface       cross settles back
 * ───────────────────────────────────────────────────────── */
const TRAIL={
 information:150,  // green dot appears
 reveal:600,       // circle opens
 close:2300,       // circle closes
 rest:2550,        // cross returns, cell goes idle
 jitter:900,       // each cell runs up to this much later, so the trail blooms unevenly
 radius:6.2,       // reach of the pointer, in cells
 speed:15,         // how quickly a cell eases to its next size
 assemble:750};    // introduction only: cells arrive over this long
const GRID={w:116,h:62};
/* pages without an image draw a simple figure instead */
const figure={
 typography:(c,W,H)=>{c.font=`500 ${H*.88}px "forma-djr-deck","Inter Tight",Arial`;c.textAlign='right';c.fillText('Aa',W*.9,H*.86)},
 'ai-guidelines':(c,W,H)=>{for(const o of [W*.3,W*.62]){const q=H*.62,m=H*.5,t=H*.055;c.moveTo(o,m-t);c.lineTo(o+q*.72,m-t);c.lineTo(o+q*.4,m-H*.32);c.lineTo(o+q*.62,m-H*.32);c.lineTo(o+q,m);c.lineTo(o+q*.62,m+H*.32);c.lineTo(o+q*.4,m+H*.32);c.lineTo(o+q*.72,m+t);c.lineTo(o,m+t);c.closePath()}c.fill()},
 exports:(c,W,H)=>{const x=W*.66,t=H*.06;c.moveTo(x-t,H*.12);c.lineTo(x+t,H*.12);c.lineTo(x+t,H*.46);c.lineTo(x+H*.25,H*.28);c.lineTo(x+H*.25,H*.43);c.lineTo(x,H*.68);c.lineTo(x-H*.25,H*.43);c.lineTo(x-H*.25,H*.28);c.lineTo(x-t,H*.46);c.closePath();c.rect(x-H*.4,H*.78,H*.8,H*.1);c.fill()}};
const tones=id=>{if(art[id])return Float32Array.from(art[id],v=>parseInt(v,16)/15);const q=6,m=document.createElement('canvas');m.width=GRID.w*q;m.height=GRID.h*q;const c=m.getContext('2d',{willReadFrequently:true});c.beginPath();figure[id](c,m.width,m.height);const d=c.getImageData(0,0,m.width,m.height).data;return Float32Array.from({length:GRID.w*GRID.h},(_,n)=>{const X=n%GRID.w,Y=n/GRID.w|0;let a=0;for(let v=0;v<q;v++)for(let u=0;u<q;u++)a+=d[((Y*q+v)*m.width+X*q+u)*4+3];return a/(q*q*255)*(.5+.35*Math.sin(X*.21+Math.sin(Y*.3)*1.4))})};
const rnd=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const field=(cv,id,opt={})=>{const x=cv.getContext('2d'),S=242,pt=k=>new Path2D(shapes[k].match(/ d="([^"]+)"/)[1]),cross=pt('cross'),circle=pt('circle'),host=opt.host||cv.closest('.hero');
 let w=0,h=0,G=9,C0=0,R0=0,cols=0,rows=0,tone=tones(id),born=opt.assemble&&!reduce.matches?performance.now():0,raf=0,last=0,seen=true,prev=null,pal;
 let sum=0,mid=0;tone.forEach((t,n)=>{sum+=t;mid+=t*(n%GRID.w)});mid/=sum||1; // the picture's centre, kept in view on narrow screens
 const live=new Map; // cell index -> {t: touched at, s: current size}
 const read=()=>{const c=getComputedStyle(document.documentElement),v=k=>c.getPropertyValue(k).trim();pal={pale:v('--pale'),line:v('--art-c'),info:v('--node'),beam:v('--art-a'),deep:v('--art-b'),...opt.ink}};
 const T=(i,j)=>{const X=i+C0,Y=j+R0;return X<0||Y<0||X>=GRID.w||Y>=GRID.h?0:tone[Y*GRID.w+X]};
 const base=t=>t<.07?0:.32+.74*t;
 const put=(p,i,j,k,c)=>{if(k<.04)return;const z=k*G/S;x.save();x.fillStyle=c;x.translate((i+.5)*G,(j+.5)*G);x.scale(z,z);x.translate(-S/2,-S/2);x.fill(p);x.restore()};
 const shade=t=>t>.56?pal.line:pal.pale;
 const wipe=(i,j)=>x.clearRect(i*G-.6,j*G-.6,G+1.2,G+1.2);
 const full=now=>{const q=devicePixelRatio||1;x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const n=j*cols+i;if(live.has(n))continue;const u=born?Math.min(1,Math.max(0,((now-born)-rnd(n)*TRAIL.assemble*.65)/(TRAIL.assemble*.35))):1;put(cross,i,j,base(T(i,j))*u*(2-u),shade(T(i,j)))}};
 const cell=(n,o,now,dt)=>{const i=n%cols,j=n/cols|0,a=now-o.t-rnd(n+7)*TRAIL.jitter*Math.min(1,Math.max(0,(now-o.t)/TRAIL.reveal)),b=base(T(i,j));let to,p,c;
  if(a<TRAIL.information){to=0;p=cross;c=shade(T(i,j))}else if(a<TRAIL.reveal){to=.34;p=circle;c=pal.info}else if(a<TRAIL.close){to=.62+.34*T(i,j);p=circle;c=rnd(n)>.8?pal.deep:pal.beam}else if(a<TRAIL.rest){to=0;p=circle;c=pal.beam}else{to=b;p=cross;c=shade(T(i,j));if(o.s>b*.97){live.delete(n);wipe(i,j);put(cross,i,j,b,c);return}}
  o.s+=(to-o.s)*Math.min(1,dt*TRAIL.speed);wipe(i,j);put(p,i,j,o.s,c)};
 const tick=now=>{raf=0;const dt=Math.min(.04,(now-(last||now-16))/1000);last=now;if(born){full(now);if(now-born>TRAIL.assemble)born=0}live.forEach((o,n)=>cell(n,o,now,dt));if(born||live.size)wake();else last=0};
 const wake=()=>{if(!raf&&seen&&w)raf=requestAnimationFrame(tick)};
 const touch=(px,py)=>{const now=performance.now(),r=TRAIL.radius*(opt.reach||1),ci=px/G,cj=py/G;for(let j=Math.max(0,cj-r|0);j<=Math.min(rows-1,cj+r);j++)for(let i=Math.max(0,ci-r|0);i<=Math.min(cols-1,ci+r);i++){const n=j*cols+i;if(T(i,j)<.07)continue;const d=Math.hypot(i+.5-ci,j+.5-cj)/r,edge=.55+.3*Math.sin(i*.55+Math.sin(j*.6)*1.6)+.3*rnd(n);if(d>edge)continue;const o=live.get(n);
   if(!o)live.set(n,{t:now,s:base(T(i,j))});else if(now-o.t>TRAIL.close)o.t=now-TRAIL.information;else if(now-o.t>TRAIL.reveal+TRAIL.jitter)o.t=now-TRAIL.reveal-TRAIL.jitter}wake()};
 const size=()=>{w=cv.clientWidth;h=cv.clientHeight;if(!w)return;const q=devicePixelRatio||1;G=opt.cell||(w<520?5.6:Math.max(8,w/GRID.w));cols=Math.ceil(w/G);rows=Math.ceil(h/G);C0=opt.cell||w<520?Math.max(0,Math.min(GRID.w-cols,Math.round(opt.cx?opt.cx-cols/2:mid-cols*.62))):0;R0=GRID.h-rows-(opt.lift||0);cv.width=w*q;cv.height=h*q;live.clear();read();full(performance.now());if(born)wake()};
 const ro=new ResizeObserver(size);ro.observe(cv);
 if(id=='typography')document.fonts.load('500 40px "forma-djr-deck"').then(()=>{if(w){tone=tones(id);live.clear();full(performance.now())}}).catch(()=>{});
 const io=new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=0;if(seen)wake();else{cancelAnimationFrame(raf);raf=0;if(live.size){live.clear();full(performance.now())}}});io.observe(cv);
 const at=e=>{const b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
 const move=e=>{if(reduce.matches||e.pointerType!='mouse')return;const c=at(e),f=prev||c,n=Math.max(1,Math.ceil(Math.hypot(c[0]-f[0],c[1]-f[1])/(G*3)));for(let k=1;k<=n;k++)touch(f[0]+(c[0]-f[0])*k/n,f[1]+(c[1]-f[1])*k/n);prev=c},out=()=>prev=null,tap=e=>{if(!reduce.matches&&e.pointerType!='mouse')touch(...at(e))};
 host.addEventListener('pointermove',move);host.addEventListener('pointerleave',out);host.addEventListener('pointerdown',tap);
 return()=>{cancelAnimationFrame(raf);seen=false;live.clear();if(w)full(performance.now());ro.disconnect();io.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',out);host.removeEventListener('pointerdown',tap)}};
/* ---------- cover panels: one per page, used on the introduction and as "More sections" ---------- */
const cover={
 messaging:`<div class="cv-msg"><canvas data-field="messaging" aria-hidden="true"></canvas><b>We are <span class="br">Decisive</span></b></div>`,
 logo:`<div class="cv-logo">${logos.horizontal}</div>`,
 color:`<div class="cv-col">${['E1FF76','132318','FFFCF5','43737C','558944','68ADEB','ED6A42','F9AD82','4D1D05','DFECEF'].map(c=>`<i style="background:#${c}"></i>`).join('')}</div>`,
 typography:`<div class="cv-type"><span class="x2">${deck.forma}</span><span>${bset.G}</span><span>${dset.R}</span><span>${bset.a}</span><span>${dset.g}</span><span class="mn">04</span><span>${bset.y}</span><span class="x2 mn">DM Mono</span><span>${bset.Q}</span><span>${dset['&']}</span></div>`,
 shapes:`<div class="cv-shp">${['circle','cross','triangle','squircle'].map(k=>shapes[k]).join('')}</div>`,
 illustration:`<div class="cv-ill"><img src="assets/line-art/institutional-banking.svg" width="880" height="500" loading="lazy" alt=""></div>`,
 icons:`<div class="cv-ico">${['lock','strategy','expand','bank','target','link','idea','telescope'].map(k=>icons[k]).join('')}</div>`,
 'in-use':`<div class="cv-use">${img('images/invite.webp','')}</div>`,
 'ai-guidelines':`<div class="cv-ai"><p># Finarkein brand context</p><p>Follow these rules when you write or design for Finarkein.</p><p>## Voice<br>- Anticipatory<br>- Decisive<br>- Evidence-led</p></div>`,
 exports:`<div class="cv-exp">${['SVG','PNG','CSS','JSON','MD','ZIP'].map(k=>`<span>${k}</span>`).join('')}</div>`};
const covers=l=>`<div class="covers">${l.map(x=>`<a class="cover" href="#${x.id}"><div class="cvp">${cover[x.id]}</div><span class="pill">${x.n}${slot('chev')}</span></a>`).join('')}</div>`;
const menu=(on,key)=>{const e=$('#side'),m=$('#menu');if(!narrow.matches)on=false;e.classList.toggle('now',!!key);e.classList.toggle('open',on);e.inert=narrow.matches&&!on;$('#main').inert=on;document.body.classList.toggle('locked',on);m.setAttribute('aria-expanded',on);m.textContent=on?'Close':'Menu'};
narrow.addEventListener('change',()=>menu(false,true));
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#side').classList.contains('open')){menu(false,true);$('#menu').focus()}});
$('#nav').innerHTML='<span class="hl" aria-hidden="true"></span>'+P.map(x=>`<a href="#${x.id}">${x.n}${x.s.length>1?slot('chev'):''}</a><div class="sub" inert><div>${x.s.map(({t})=>`<a href="#${x.id}--${slug(t)}">${t}</a>`).join('')}</div></div>`).join('');
/* mark the section being read */
let ticking=false;const spy=()=>{ticking=false;const ss=[...document.querySelectorAll('#main section[id]')],end=innerHeight+scrollY>=document.documentElement.scrollHeight-4;let at=ss.filter(x=>x.getBoundingClientRect().top<innerHeight*.35).pop();if(end&&scrollY>0)at=ss.at(-1);document.querySelectorAll('#nav div a').forEach(a=>{const on=!!at&&a.hash=='#'+at.id;a.classList.toggle('here',on);on?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')})};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{spy();ending()})}},{passive:true});
addEventListener('resize',()=>ending());
/* ─────────────────────────────────────────────────────────
 * NAVIGATION STORYBOARD
 *
 * From the sidebar (ms after the click)
 *    0   highlight glides, old submenu folds, new one opens
 *    0   page fades out
 *  130   new page: artwork fades in
 *  170   statement and sections rise 14px into place
 *
 * From the end of a page
 *    0   next page's lime panel leaves its place and slides to the top
 *  250   the lime dissolves, revealing the new header beneath it
 *  430   its statement and sections rise in beneath it
 *  620   the panel is the new page's header
 *
 * A new choice at any point replaces the one before it. Keyboard
 * navigation is instant.
 * ───────────────────────────────────────────────────────── */
const NAV={
 out:130,       // old page fades
 art:260,       // new artwork fades in
 rise:380,      // text settles
 riseDelay:40,  // text follows the artwork
 lift:14,       // how far text rises, px
 fly:620,       // next panel travels to the top
 flyText:430,   // text follows once the panel has nearly landed
 push:620};     // extra scroll, in px, that opens the next page
/* the next panel is Data Beam, so its artwork is drawn in greens, and its trail in Infra Green and Offlight */
const ONBEAM={pale:'#C5E25A',line:'#94B23F',info:'#132318',beam:'#132318',deep:'#FFFCF5'};
const EASE={out:'cubic-bezier(.23,1,.32,1)',move:'cubic-bezier(.77,0,.175,1)'};
let cur,swapT=0,quick=false,flight=null;
const after=p=>P[(P.indexOf(p)+1)%P.length];
const setNav=p=>{const n=$('#nav'),i=P.indexOf(p),links=[...n.querySelectorAll(':scope>a')];links.forEach((a,k)=>{k==i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');const d=a.nextElementSibling;d.classList.toggle('open',k==i);d.inert=k!=i});
 $('.hl').style.transform=`translateY(${links.slice(0,i).reduce((y,a)=>y+a.offsetHeight,0)}px)`;document.title=(i?p.t+' · ':'')+'Finarkein brand guidelines'};
const render=p=>{stop?.();stop=null;const i=P.indexOf(p),nx=after(p),pk=prompts[p.id]?p.id:'ai-guidelines';
 $('#main').innerHTML=`<div class="col"><div class="page"><div class="hero"><canvas aria-hidden="true"></canvas><h1>${p.t}</h1><button class="tab" data-prompt="${pk}">${slot('copy')}${pk==p.id&&p.id!='ai-guidelines'?'Copy page as prompt':'Copy brand as prompt'}</button></div><div class="rest"><p class="lede">${p.d}</p>${i?'':`<div id="introduction--contents" class="toc">${covers(P.slice(1))}</div>`}${p.s.map(x=>`<section id="${p.id}--${slug(x.t)}" class="${x.w?'wide':'row'}">${x.w?`<header><h2>${x.t}</h2><p>${x.intro}</p></header>${x.h}`:`<h2>${x.t}</h2><div class="body">${x.h}</div>`}</section>`).join('')}<footer><div class="fl"><p>Finarkein brand guidelines, 2026</p><a href="finarkein-brand-assets.zip" download>Brand assets</a><a href="llms.txt" target="_blank">Text version</a><p>Made at do/undo</p></div></footer></div></div><div class="nextw"><a class="hero next" href="#${nx.id}" aria-label="Next: ${nx.t}"><canvas aria-hidden="true"></canvas><span class="nt">${nx.t}</span><span class="tab">Next up${slot('chev')}</span><i class="push"></i></a></div></div>`;
 document.querySelectorAll('#main :is([data-copy],[data-prompt],[data-csvg],[data-cpng],[data-cshape],[data-cline],[data-icon],[data-text=css],[data-text=json],[data-text=type])').forEach(x=>x.dataset.ok='Copied');
 const st=[field($('.page .hero canvas'),p.id,{assemble:!i&&!shown}),field($('.next canvas'),nx.id,{ink:ONBEAM})];document.querySelectorAll('[data-field]').forEach(c=>st.push(field(c,c.dataset.field,{host:c.closest('.cover'),cell:6,cx:58,reach:.8})));stop=()=>st.forEach(f=>f());shown=true;iconMode='copy';check()};
let shown=false;
const place=smooth=>{const h=location.hash.slice(1),e=h.includes('--')&&document.getElementById(h);if(e)e.scrollIntoView({behavior:smooth?'smooth':'instant'});else scrollTo({top:0,behavior:smooth?'smooth':'instant'});spy();ending()};
const rise=(delay)=>{const m=reduce.matches?0:NAV.lift;$('.rest').animate([{opacity:0,transform:`translateY(${m}px)`},{opacity:1,transform:'none'}],{duration:NAV.rise,delay,easing:EASE.out,fill:'backwards'})};
/* the next panel grows and the finished page dims as the end comes into view */
const ending=()=>{const w=$('.nextw');if(!w||flight)return;const b=w.getBoundingClientRect(),k=Math.min(1,Math.max(0,(innerHeight-b.top)/b.height)),m=reduce.matches;$('.next').style.transform=m||k==1?'':`scale(${.72+.28*k})`;$('.page').style.opacity=k>0?1-.8*k:''};
const land=()=>{if(!flight)return;const f=flight;flight=null;f.an.forEach(a=>a.cancel());f.el.remove();f.ghost.remove();$('.page .hero')?.classList.remove('landing')};
/* easter egg: a band of Data Beam, drawn by Glimm (vendor/glimm.js), in two places only. It rises with the next panel when that is
   clicked, and runs out from the button when a prompt is copied. It loads on first hover and never holds anything up. */
const SWEEP={ms:980,fade:240,tight:9,swell:.3,colors:['#F4FFC9','#E1FF76','#C2E835','#E1FF76']};
const egg={load:null,ctl:null,run:null,
 get(){return egg.load||=new Promise(ok=>{const x=document.createElement('script');x.src='vendor/glimm.js';x.onload=ok;x.onerror=()=>{egg.load=null};document.head.append(x)})},
 async play(o={}){await egg.get();if(reduce.matches)return;const G=window.glimm;if(!egg.ctl){const c=document.createElement('canvas');c.className='egg';c.setAttribute('aria-hidden','true');document.body.append(c);egg.ctl=G.createShader({canvas:c,swellAmount:SWEEP.swell,bandTight:SWEEP.tight,palette:G.resolvePalette(SWEEP.colors)});if(!egg.ctl){c.remove();egg.play=()=>{};return}}
  egg.run?.cancel();const c=egg.ctl.canvas;c.hidden=false;c.style.opacity='';egg.ctl.setProgress(0);egg.ctl.setAlpha(0);const run=egg.run=G.playSweep(egg.ctl,{sweepMs:o.ms||SWEEP.ms,outroMs:SWEEP.fade,easing:'easeInOutCubic',direction:o.direction||'btt',origin:o.origin,swellAmount:SWEEP.swell,bandTight:SWEEP.tight,palette:SWEEP.colors});run.done.then(()=>{if(egg.run==run)egg.stop()})},
 stop(){egg.run?.cancel();egg.run=null;if(egg.ctl)egg.ctl.canvas.hidden=true}};
document.addEventListener('pointerover',e=>{if(!reduce.matches&&e.target.closest?.('.next,[data-prompt]'))egg.get()});
/* hand the panel at the end of this page to the next page. The real header makes the same journey underneath, and the lime panel dissolves to reveal it */
const fly=(p,el)=>{const a=el.getBoundingClientRect(),pg=$('.page'),g=pg.getBoundingClientRect(),ghost=document.createElement('div');stop?.();stop=null;ghost.className='ghost';ghost.style.cssText=`left:${g.left}px;top:${g.top}px;width:${g.width}px`;ghost.append(pg);
 el.style.transform='';el.classList.add('fly');document.body.append(ghost,el);render(p);place();const hero=$('.page .hero'),b=hero.getBoundingClientRect(),nt=el.querySelector('.nt');hero.classList.add('landing');
 el.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
 const path=[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transform:'none'}],o={duration:NAV.fly,easing:EASE.move,fill:'both'},go=el.animate(path,o);
 flight={el,ghost,an:[go,hero.animate(path,o),...[nt,hero.querySelector('h1')].map((e,i,l)=>e.animate([{transform:getComputedStyle(l[0]).transform},{transform:'none'}],o)),
  el.animate([{opacity:1},{opacity:0}],{duration:NAV.fly*.55,delay:NAV.fly*.4,easing:'ease',fill:'both'}),
  ghost.animate([{opacity:pg.style.opacity||1},{opacity:0}],{duration:200,easing:'ease',fill:'both'})]};rise(NAV.flyText);const mine=flight;go.finished.then(()=>{if(flight==mine)land()}).catch(()=>{})};
const route=()=>{const h=location.hash.slice(1),p=P.find(x=>x.id==h.split('--')[0])||P[0],first=!cur,key=quick,from=ending.el;quick=false;ending.el=null;menu(false,first||key);
 if(p===cur&&!swapT){place(!first&&!key&&!reduce.matches);return}
 land();clearTimeout(swapT);swapT=0;const m=$('#main');m.getAnimations().forEach(a=>{if(a.id=='out')a.commitStyles?.();a.cancel()});cur=p;$('#nav').classList.toggle('now',first||key);setNav(p);
 const show=()=>{swapT=0;m.style.opacity='';m.getAnimations().forEach(a=>a.cancel());render(p);place();if(!first)m.focus({preventScroll:true})};
 if(first||key){show();return}
 if(from?.isConnected&&!reduce.matches){m.style.opacity='';fly(p,from);m.focus({preventScroll:true});return}
 const o=m.animate([{opacity:getComputedStyle(m).opacity},{opacity:0}],{duration:NAV.out,easing:'ease',fill:'forwards'});o.id='out';
 swapT=setTimeout(()=>{show();$('.page .hero').animate([{opacity:0},{opacity:1}],{duration:NAV.art,easing:'ease',fill:'backwards'});rise(NAV.riseDelay)},NAV.out)};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;quick=!e.detail;if(a.classList.contains('next')){ending.el=quick?null:a;if(!quick&&!reduce.matches)egg.play()}else egg.stop();
 if(a.hash==location.hash){e.preventDefault();route()}},true);
/* scrolling on past the end opens the next page. It takes a fresh push after the scroll has come to rest, so momentum never does it. */
{let sum=0,at=0,rest=false,t=0;
 /* armed at the foot of the page, where scrolling down does nothing anyway. It swallows what is left of the push, so the new page starts at its top */
 let q,armed=false;const eat=e=>{if(flight||swapT||e.deltaY>0)e.preventDefault();if(!flight&&!swapT&&e.deltaY<0)disarm();else hold()},disarm=()=>{armed=false;clearTimeout(q);removeEventListener('wheel',eat)},hold=()=>{clearTimeout(q);q=setTimeout(()=>flight||swapT?hold():disarm(),180)},absorb=()=>{if(!armed){armed=true;addEventListener('wheel',eat,{passive:false})}hold()};
 addEventListener('wheel',e=>{const now=performance.now(),gap=now-at;at=now;const n=$('.next');if(!n||flight||swapT||reduce.matches||narrow.matches)return;const end=innerHeight+scrollY>=document.documentElement.scrollHeight-2;
 if(!end||e.deltaY<=0){sum=0;rest=false;n.querySelector('.push').style.transform='';return}if(!rest){if(gap<220)return;rest=true}absorb();sum+=e.deltaY;const bar=n.querySelector('.push');bar.style.transform=`scaleX(${Math.min(1,sum/NAV.push)})`;clearTimeout(t);
 if(sum>=NAV.push){sum=0;rest=false;ending.el=n;location.hash=n.hash}else t=setTimeout(()=>{sum=0;bar.style.transform=''},420)},{passive:true})}
/* typeface tabs: click, or arrow keys once focused */
const pick=(b,focus)=>{document.querySelectorAll('.tb').forEach(x=>{const on=x==b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#sp-'+x.dataset.face).hidden=!on});if(focus)b.focus()};
document.addEventListener('keydown',e=>{const t=e.target.closest?.('.tb');if(!t)return;const l=[...document.querySelectorAll('.tb')],i=l.indexOf(t),n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:l.length-1}[e.key];if(n==null)return;e.preventDefault();pick(l[(n+l.length)%l.length],true)});
document.addEventListener('change',e=>{if(e.target.matches('select'))check()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;from=b;byKey=!e.detail;if(d.prompt&&!byKey&&!reduce.matches){const q=b.getBoundingClientRect();egg.play({direction:'origin',origin:[(q.x+q.width/2)/innerWidth,(q.y+q.height/2)/innerHeight],ms:820})}
 if(d.face)pick(b);
 else if(d.copy)copy(d.copy,d.name);
 else if(d.prompt)copy(prompts[d.prompt],'prompt','Prompt copied');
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
 else if(b.id=='menu')menu(!$('#side').classList.contains('open'),!e.detail);});
addEventListener('hashchange',route);route();
/* the brand's alternates only apply once Forma DJR itself has loaded */
document.fonts.load('400 16px "forma-djr-text"').then(l=>document.documentElement.classList.toggle('forma',l.length>0)).catch(()=>{});
/* web fonts can move a deep-linked section: line it up again unless the reader has already moved */
let moved=false;for(const t of ['wheel','touchstart','keydown','pointerdown'])addEventListener(t,()=>moved=true,{once:true,passive:true});
document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(!moved&&location.hash.includes('--'))place()}));
}
