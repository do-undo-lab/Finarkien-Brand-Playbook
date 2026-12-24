"""Rebuild assets, prompts and data.js.  usage: python build.py playbook.pdf   (needs pymupdf, pillow)"""
import json,re,sys,zipfile,shutil
from pathlib import Path
import pymupdf as fz
from PIL import Image
S=Path(__file__).parent;R=S.parent;A=R/'assets';C=json.loads((S/'content.json').read_text())
if A.exists():shutil.rmtree(A)
for x in('logos','icons','shapes','images','prompts'):(A/x).mkdir(parents=True)
D=fz.open(sys.argv[1]);f=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
def path(x,ox,oy):
    o=[];last=None
    P=lambda p:f(p.x-ox)+' '+f(p.y-oy)
    def mv(p):
        if last is None or abs(p.x-last.x)+abs(p.y-last.y)>.01:o.append('M'+P(p))
    for i in x['items']:
        if i[0]=='l':mv(i[1]);o.append('L'+P(i[2]));last=i[2]
        elif i[0]=='c':mv(i[1]);o.append('C'+' '.join(map(P,i[2:5])));last=i[4]
        elif i[0]=='re':r=i[1];o.append(f'M{P(r.tl)}H{f(r.x1-ox)}V{f(r.y1-oy)}H{f(r.x0-ox)}Z');last=None
        elif i[0]=='qu':q=i[1];o.append('M'+P(q.ul)+'L'+P(q.ur)+'L'+P(q.lr)+'L'+P(q.ll)+'Z');last=None
    if x.get('closePath') or x['type']!='s':o.append('Z')
    return ''.join(o)
def svg(w,h,body):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w)} {f(h)}">{body}</svg>'
# logos, page 13
g=D[12].get_drawings();logos={}
for k,b in dict(horizontal=(165,540,580,646),vertical=(820,508,1110,680),symbol=(1505,360,1608,462),wordmark=(1410,808,1700,870)).items():
    xs=[x for x in g if x.get('fill') and x['rect'].x0>=b[0] and x['rect'].y0>=b[1] and x['rect'].x1<=b[2] and x['rect'].y1<=b[3] and x['rect'].width<60]
    r=fz.Rect(min(x['rect'].x0 for x in xs),min(x['rect'].y0 for x in xs),max(x['rect'].x1 for x in xs),max(x['rect'].y1 for x in xs))
    logos[k]=svg(r.width,r.height,'<path fill="currentColor" fill-rule="evenodd" d="'+''.join(path(x,r.x0,r.y0) for x in xs)+'"/>');print(k,len(xs),r)
# shapes, page 35
g=[x for x in D[34].get_drawings() if x['type']=='s' and x['rect'].width>230 and x.get('width',0)>.9];shapes={}
for k,cx in dict(circle=1215,cross=1618,squircle=1558,triangle=1101).items():
    x=min(g,key=lambda x:abs((x['rect'].x0+x['rect'].x1)/2-cx)+(0 if abs((x['rect'].x0+x['rect'].x1)/2-cx)<8 else 999));r=x['rect'];m=max(r.width,r.height)
    shapes[k]=svg(m,m,f'<path fill="currentColor" d="{path(x,r.x0-(m-r.width)/2,r.y0-(m-r.height)/2)}"/>')
# the four role frames, page 23: each group's outline echoes its shape
frames=[]
for x in sorted((x for x in D[22].get_drawings() if x['type']=='s' and x['rect'].width>1500),key=lambda x:x['rect'].y0):
    r=x['rect'];frames.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 {f(r.width+2)} {f(r.height+2)}"><path fill="none" stroke="currentColor" d="{path(x,r.x0,r.y0)}"/></svg>')
assert len(frames)==4,len(frames)
# icons, page 39
cell={}
for x in D[38].get_drawings():
    r=x['rect']
    if x['type']!='s' or not 2<x.get('width',0)<3:continue
    c=round(((r.x0+r.x1)/2-1096.5)/115.6);w=round(((r.y0+r.y1)/2-454.5)/114.2);cell.setdefault((w,c),[]).append(x)
icons={}
for (w,c),xs in sorted(cell.items()):
    ox=1096.5+115.6*c-48;oy=454.5+114.2*w-48
    icons[C['icons'][w*6+c]]=svg(96,96,'<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+''.join(f'<path d="{path(x,ox,oy)}"/>' for x in xs)+'</g>')
assert len(icons)==24 and len(cell)==24,len(cell)
INK='#132318'
for n,d in(('icons',icons),('shapes',shapes)):
    for k,v in d.items():(A/n/f'{k}.svg').write_text(v.replace('currentColor',INK))
for k,v in logos.items():
    for t,c in(('infra-green',INK),('data-beam','#E1FF76')):
        s=v.replace('currentColor',c);p=A/'logos'/f'finarkein-{k}-{t}';p.with_suffix('.svg').write_text(s)
        d=fz.open(stream=s.encode(),filetype='svg');z=1600/d[0].rect.width;d[0].get_pixmap(matrix=fz.Matrix(z,z),alpha=True).save(p.with_suffix('.png'))
# playbook crops
# Forma DJR Banner sample: the playbook's own title on page 37, as outlines
pg={}
def outline(n,font,text,only=None):
    if n not in pg:pg[n]=(D[n-1].get_text('dict'),D[n-1].get_svg_image(text_as_path=True))
    t,sv=pg[n];sp=next(s for b in t['blocks'] for l in b.get('lines',[]) for s in l['spans'] if font in s['font'] and (s['text'].strip()==text if len(text)==1 else text in s['text']))
    r=fz.Rect(sp['bbox']);us=[]
    for m in re.finditer(r'<use [^>]*?xlink:href="#([^"]+)"[^>]*?transform="matrix\(([^)]+)\)"[^>]*/>',sv):
        v=[float(x) for x in re.split('[ ,]+',m[2])]
        if r.x0-2<=v[4]<=r.x1+2 and abs(v[5]-sp['origin'][1])<2:us.append((m[1],v))
    if only is not None:
        us=[us[only]];w=.62*sp['size'];r=fz.Rect(us[0][1][4],r.y0,us[0][1][4]+w,r.y1);text='x'
    out=[]
    for i,v in us:
        d=re.search(r'id="'+re.escape(i)+r'"[^>]*?\bd="([^"]*)"|\bd="([^"]*)"[^>]*?id="'+re.escape(i)+'"',sv);d=d and (d[1] or d[2])
        if d:out.append(f'<path transform="matrix({" ".join(map(str,v[:4]))} {f(v[4]-r.x0)} {f(v[5]-r.y0)})" d="{d}"/>')
    assert len(out)>=len(text.replace(' ','')),(len(out),text)
    return svg(r.width,r.height,'<g fill="currentColor">'+''.join(out)+'</g>')
banner=outline(37,'Banner','Systems of Intelligence')
# its character set, page 28 (the playbook page has no J, 7 or 8)
# Deck Regular isn't in the web kit either, so it is outlined too; its J comes from the page title
dset={c:outline(27,'Deck',c) for c in 'ABCDEFGHIKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz01234569&@!$(*'}
dset['J']=outline(28,'Deck','Forma DJR',7)
deck=dict(sub=outline(37,'Deck','Powered by Finarkein'),forma=outline(28,'Deck','Forma DJR'),deck=outline(27,'Deck','Deck'),banner=outline(28,'Deck','Banner'))
bold=outline(29,'Text-Bold','Bold')
bset={c:outline(28,'Banner',c) for c in 'ABCDEFGHIKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz01234569&@!$(*'}
for k,(n,b,z) in dict(clearspace=(16,(840,250,1740,990),1.4),cobrand=(17,(750,250,1860,960),1.2),misuse1=(20,(40,160,1880,1000),1),misuse2=(21,(40,150,1880,1000),1),browser=(18,(1135,233,1801,553),1.7),company=(18,(851.5,603.5,1823,976),1.4),screen=(41,(638.5,609.5,1242,984),1.7),invite=(41,(1285,237,1811,983),1.6)).items():
    p=D[n-1].get_pixmap(matrix=fz.Matrix(z,z),clip=fz.Rect(b),alpha=False);Image.frombytes('RGB',(p.width,p.height),p.samples).save(A/'images'/f'{k}.webp',quality=88)
p=D[33].get_pixmap(matrix=fz.Matrix(1.6,1.6),clip=fz.Rect(1107,192,1774,941),alpha=False);Image.frombytes('RGB',(p.width,p.height),p.samples).save(A/'images/three-layers.webp',quality=90)
# illustration samples: the Illustration Maker's own thresholds and stamps, with palette colours
import base64,re,io
M=R/'illustration-maker';(A/'illustrations').mkdir()
src=Image.open(io.BytesIO(base64.b64decode(re.search(r'base64,([A-Za-z0-9+/=]+)',(M/'sample.js').read_text())[1]))).convert('RGBA')
gl=json.loads('['+','.join(re.findall(r'"M[^"]+"',(M/'paths.js').read_text().replace("'",'"')))+']')
def stamp(i,c,n):
    d=fz.open(stream=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080"><path fill="{c}" d="{gl[i]}"/></svg>'.encode(),filetype='svg');q=d[0].get_pixmap(matrix=fz.Matrix(n/d[0].rect.width,n/d[0].rect.width),alpha=True)
    return Image.frombytes('RGBA',(q.width,q.height),q.samples).resize((n,n))
lin=lambda v:v/3294.6 if v<=10 else((v/255+.055)/1.055)**2.4
def art(name,lo,hi,bg,N=70,cell=20):
    g=src.resize((N,N),Image.BOX);o=Image.new('RGBA',(N*cell,N*cell),bg);st={(s,c):stamp(s,c,cell) for s in(0,2) for c in(lo,hi)}
    for y in range(N):
        for x in range(N):
            r,gg,b,a=g.getpixel((x,y));l=100*(.2126*lin(r)+.7152*lin(gg)+.0722*lin(b))
            if a<120 or l<.32:continue
            m=st[(2 if l<6.96 else 0,hi if l>=14 else lo)];o.paste(m,(x*cell,y*cell),m)
    o.convert('RGB').save(A/'illustrations'/f'{name}.png')
art('sample-positive','#AED2FB','#E1FF76','#132318');art('sample-negative','#ED6A42','#F9AD82','#4D1D05')
Image.alpha_composite(Image.new('RGBA',src.size,'#FFFCF5'),src).convert('RGB').resize((1000,1000)).save(A/'illustrations/sample-source.webp',quality=88)
(A/'line-art').mkdir();line={}
for k in C['lineArt']['items']:line[k]=(S/'line-art'/f'{k}.svg').read_text();(A/'line-art'/f'{k}.svg').write_text(line[k])
# page art: brand images sampled to a 116 x 62 grid of tones, one hex digit per cell
from PIL import ImageDraw,ImageChops,ImageOps
GW,GH=116,62
def pack(im):return ''.join('0123456789abcdef'[min(15,round(v/17))] for v in im.convert('L').resize((GW,GH),Image.LANCZOS).tobytes())
def line_art(k,cx=74,rows=54):
    d=fz.open(stream=line[k].encode(),filetype='svg');z=3;q=d[0].get_pixmap(matrix=fz.Matrix(z,z),alpha=False);im=Image.frombytes('RGB',(q.width,q.height),q.samples)
    ink=ImageChops.difference(im,Image.new('RGB',im.size,im.getpixel((2,2)))).convert('L').point(lambda v:255 if v>26 else 0)
    b=ink.getbbox();m=ink.crop((b[0]-6,b[1]-6,b[2]+6,b[3]+6));o=m.copy();ImageDraw.floodfill(o,(0,0),128)
    body=o.point(lambda v:0 if v==128 else 82);t=ImageChops.lighter(body,m)
    h=rows*10;w=round(t.width*h/t.height)
    if w>84*10:h=round(h*840/w);w=840
    c=Image.new('L',(GW*10,GH*10),0);c.paste(t.resize((w,h)),(cx*10-w//2,(GH*10-h)*3//4));return pack(c)
art_={}
for k,n in dict(introduction='financial-signals',logo='institutional-banking',shapes='taxation',illustration='investment',icons='insurance',**{'in-use':'pension'}).items():art_[k]=line_art(n)
v=fz.Pixmap(D,next(i['xref'] for i in D[33].get_image_info(xrefs=True) if i['width']>1000));v=fz.Pixmap(fz.csRGB,v) if v.n!=3 else v
land=Image.frombytes('RGB',(v.width,v.height),v.samples).crop((420,0,1388,505)).convert('L');art_['messaging']=pack(ImageOps.invert(ImageOps.autocontrast(land,cutoff=2)))
la=src.split()[3];lt=Image.new('L',src.size,0);lt.paste(ImageOps.invert(src.convert('L')).point(lambda v:90+v*165//255),mask=la);b=la.point(lambda v:255 if v>120 else 0).getbbox();lt=lt.crop(b);h=560;w=lt.width*h//lt.height
c=Image.new('L',(GW*10,GH*10),0);c.paste(lt.resize((w,h)),(740-w//2,40));art_['color']=pack(c)
# tokens
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4));slug=lambda s:s.lower().replace(' ','-')
css=':root {\n'+''.join(f'  --{slug(n)}: #{h};\n' for n,h,_,_ in C['colors'])+'''  --font-title: "Forma DJR Banner", "forma-djr-banner", "forma-djr-deck", "Inter Tight", Arial, sans-serif;
  --font-subtitle: "Forma DJR Deck", "forma-djr-deck", "Inter Tight", Arial, sans-serif;
  --font-body: "Forma DJR Text", "forma-djr-text", "Inter Tight", Arial, sans-serif;
  --font-label: "DM Mono", "dm-mono", ui-monospace, monospace;
  /* Forma DJR alternates, as set on finarkein.com */
  --font-features: '''+C['fontFeatures']+''';
}
'''
(A/'tokens.css').write_text(css)
(A/'tokens.json').write_text(json.dumps({'color':{slug(n):{'value':'#'+h,'cmyk':c,'role':g} for n,h,c,g in C['colors']},'font':{'title':'Forma DJR Banner','subtitle':'Forma DJR Deck','body':'Forma DJR Text','label':'DM Mono'}},indent=2))
# prompts
ul=lambda l:'\n'.join('- '+x for x in l);kv=lambda l:ul(f'{a}: {b}' for a,b in l)
pr={}
pr['introduction']=f"## About Finarkein\n{C['about']}\n\nPositioning statement: {C['positioning']}\nPurpose: {C['mission']}\nCore principle: {C['principle']}\n\n{kv(C['what'])}"
pr['messaging']=f"## Voice\nWrite in these six traits:\n{kv(C['traits'])}\n\nPoint of view:\n{kv(C['action'])}\n\nArchetypes: "+'; '.join(f'{a} ({b.lower()}): {c.lower()}' for a,b,c in C['archetypes'])+"\n\nBalance (1 = fully left, 7 = fully right):\n"+ul(f'{a} to {b}: {n or "not set"}' for a,b,n in C['spectrum'])+"\n\nNever invent a number, client or result. If proof is missing, say what is needed."
pr['logo']="## Logo\nFiles: assets/logos/ (horizontal, vertical, symbol, wordmark; each in infra-green and data-beam, SVG and PNG). Always use these files. Never redraw or generate the logo.\n\n"+ul(C['logoRules'])+"\n\nMinimum sizes (screen / print):\n"+ul(f'{a}: {b} / {c}' for a,b,c in C['minSizes'])+"\n\nDo not:\n"+ul(C['logoDont'])
pr['color']="## Colour\n"+'\n'.join(f"{g}. {t}\n"+ul(f"{n}: #{h}, RGB {' '.join(map(str,rgb(h)))}, CMYK {c}" for n,h,c,q in C['colors'] if q==g) for g,t in C['groups'].items())+"\n\nApproved foregrounds by background:\n"+kv((k,', '.join(v)) for k,v in C['pairsDo'].items())+"\n\nNever pair (background: foreground):\n"+kv((k,', '.join(v)) for k,v in C['pairsDont'].items())+"\n\nRules:\n"+ul(C['colorRules'])+"\n\nAn approved pair is not always readable as text. Check for at least 4.5:1 contrast on body text."
pr['typography']="## Typography\n"+ul(f'{r}: {n}. Weights: {w}. Line height {l}. Tracking {t}.' for n,r,w,l,t in C['type'])+"\n\n"+ul(C['typeRules'])+"\n\nRelative sizes: "+', '.join(f'{l[1]} {l[6]}' for l in C['typeSystem']['levels'])+". "+C['typeSystem']['note']+"\n\nForma DJR alternates on: "+', '.join(C['alternatesOn'])+"\nIn CSS: font-feature-settings: "+C['fontFeatures']+";"+"\n\nIf Forma DJR is not available, use Inter Tight as a stand-in and say so."
pr['shapes']="## Shapes and layers\nFiles: assets/shapes/\n"+ul(f'{n}: {m.lower()}' for _,n,m in C['shapes'])+"\n\n"+ul(C['shapeRules'])+f"\n\nThree-layer model. {C['layerText']}\n"+kv(C['layers'])
pr['icons']="## Icons\nFiles: assets/icons/ ("+', '.join(C['icons'])+")\nUse an existing icon before drawing a new one.\n\n"+ul(C['iconRules'])
I=C['illustration']
pr['illustration']="## Illustration\n"+I['about']+"\n\nTool: illustration-maker/index.html (runs in the browser; made by KrAryan at do/undo).\nYou cannot reproduce this style by generating an image. Tell the user which settings to use in the tool, or use an exported file.\n\nSettings (positive / negative):\n"+ul(f'{a}: {b} / {c}' for a,b,c in I['settings'][1:])+"\n\nRules:\n"+ul(I['rules'])+"\n\nExports:\n"+kv(I['exports'])+"\n\nLine illustrations. Files: assets/line-art/ ("+', '.join(C['lineArt']['items'])+")\n"+C['lineArt']['about']+"\n"+ul(C['lineArt']['rules'])
head="# Finarkein brand context\n\nFollow these rules when you write or design for Finarkein. If a request conflicts with them, say so and suggest an on-brand option.\n\n"
full=head+'\n\n'.join(pr.values())+"\n\n## Before you finish\n- The logo is an official file, with X/2 clear space.\n- Colours come only from the palette, in approved pairs.\n- Headlines use Forma DJR Banner; DM Mono appears only on labels and data.\n- No more than two shapes are used together.\n- Every claim has evidence, and the answer comes first.\n"
pages={k:head+v+'\n' for k,v in pr.items()};pages['ai-guidelines']=full
for k,v in pages.items():(A/'prompts'/f'{k}.md').write_text(v)
(R/'llms.txt').write_text(full)
sizes={str(p.relative_to(A)):Image.open(p).size for d in('images','illustrations') for p in sorted((A/d).iterdir())}
from thumbs import thumbs
(R/'data.js').write_text('window.BRAND='+json.dumps(dict(c=C,logos=logos,shapes=shapes,icons=icons,banner=banner,art=art_,frames=frames,bset=bset,dset=dset,deck=deck,bold=bold,line=line,thumbs=thumbs(shapes,logos['symbol'],dset,icons,line['investment']),prompts=pages,sizes=sizes,css=css,json=(A/'tokens.json').read_text()),ensure_ascii=False).replace('</','<\\/')+';\n')
z=R/'finarkein-brand-assets.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as q:
    for p in sorted(A.rglob('*')):
        if p.is_file() and p.parent.name!='images':q.write(p,p.relative_to(R))
    q.write(R/'llms.txt','llms.txt')
print(len(full),'chars full prompt;',z.stat().st_size//1024,'KB zip')
