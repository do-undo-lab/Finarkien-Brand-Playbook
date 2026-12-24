"""Draws the page headers and thumbnails as ASCII illustrations: one object, isometric view,
made only of brand shapes on the page's own grid.

Each object is modelled as solid faces, once at rest and once acting out its section. Both poses are
sampled onto the same grid, and app.js rearranges the shapes from one to the other.

   introduction   the beam sweeps
   messaging      reply rises to meet the question
   logo           the mark lifts off its base
   colour         Data Beam card is pulled up, the others follow
   typography     the lowercase a hops
   shapes         layers separate
   illustration   sand grain falls, coins drop after it
   icons          the tile lifts
   in use         card slides forward
   AI guidelines  core lifts out of the chip
   exports        arrow drops into the box

One digit per cell, 0 for empty. Two shapes and three colours:
   1-3  Infra Green crosses, small to large     sides and outlines
   4-6  Green Signal circles, small to large    tops and fronts
   7-9  Data Beam circles, small to large       the one part that matters"""
import re,math
import pymupdf as fz
from PIL import Image
KX,KY,SL=.55,.42,.125                      # depth goes right and up; width falls gently
P=lambda x,y,z:(x+KX*y,SL*x-KY*y-z)
NUM=re.compile(r'[MLCHVZ]|-?\d*\.?\d+(?:e-?\d+)?')
# flat colours that stand for a kind of surface while an object is being sampled
EDGE,TOP,FRONT,SIDE,BEAM='#FF0000','#00FF00','#0000FF','#000000','#FFFF00'
COLS,ROWS,W=64,60,4                        # largest drawing, in cells, and line width

def loops(d,n=10):
    """flatten an absolute SVG path to polygons"""
    out,cur,p,c,t=[],[],(0,0),None,NUM.findall(d);i=0
    def f():
        nonlocal i;i+=1;return float(t[i-1])
    while i<len(t):
        if t[i].isalpha():
            c=t[i];i+=1
            if c=='Z':
                if cur:out.append(cur);p=cur[0];cur=[]
                continue
        if c=='M':
            if cur:out.append(cur)
            p=(f(),f());cur=[p];c='L'
        elif c=='L':p=(f(),f());cur=(cur or [p])+[p]
        elif c=='H':p=(f(),p[1]);cur.append(p)
        elif c=='V':p=(p[0],f());cur.append(p)
        elif c=='C':
            a,b,e=(f(),f()),(f(),f()),(f(),f());cur=cur or [p]
            for k in range(1,n+1):
                u=k/n;v=1-u;cur.append(tuple(v**3*p[j]+3*v*v*u*a[j]+3*v*u*u*b[j]+u**3*e[j] for j in(0,1)))
            p=e
    if cur:out.append(cur)
    r=[]
    for l in out:
        q=[l[0]]
        for a in l[1:]:
            if math.dist(a,q[-1])>1e-6:q.append(a)
        if math.dist(q[0],q[-1])<1e-6:q.pop()
        r.append(q)
    return r
def rounded(x,y,w,h,r,n=6):
    o=[]
    for cx,cy,a in((x+w-r,y+r,-90),(x+w-r,y+h-r,0),(x+r,y+h-r,90),(x+r,y+r,180)):
        o+=[(cx+r*math.cos(math.radians(a+90*k/n)),cy+r*math.sin(math.radians(a+90*k/n))) for k in range(n+1)]
    return o
area=lambda l:sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(l,l[1:]+l[:1]))/2

class Draw:
    def __init__(s,act):s.o=[];s.act=act
    d=lambda s,l:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in l)
    def path(s,d,fill,line=None,w=W):s.o.append(f'<path d="{d}" fill="{fill}" fill-rule="evenodd"'+(f' stroke="{line}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' if line else '')+'/>')
    def face(s,l,fill=FRONT,line=None):s.path(s.d([P(*p) for p in l])+'Z',fill,line)
    def line(s,l,c=EDGE,w=5):s.path(s.d([P(*p) for p in l]),'none',c,w)
    def box(s,x,y,z,w,d,h,fill=FRONT,top=TOP):
        X,Y,Z=x+w,y+d,z+h
        s.face([(x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z)],top);s.face([(X,y,z),(X,Y,z),(X,Y,Z),(X,y,Z)],SIDE);s.face([(x,y,z),(X,y,z),(X,y,Z),(x,y,Z)],fill)
    def front(s,ls,x,y,z,k=1,fill=FRONT,line=None):
        """flat artwork on an upright plane. (x,z) is its top left"""
        s.path(''.join(s.d([P(x+a*k,y,z-b*k) for a,b in l])+'Z' for l in ls),fill,line)
    def top(s,ls,x,y,z,k=1,fill=TOP,line=None):
        """flat artwork lying down. (x,y) is its near left corner"""
        h=max(b for l in ls for _,b in l);s.path(''.join(s.d([P(x+a*k,y+(h-b)*k,z) for a,b in l])+'Z' for l in ls),fill,line)
    def solid(s,ls,x,y,z,k,d,fill=FRONT):
        """upright artwork with thickness d"""
        E=[];dx,dy=KX*d,-KY*d
        for l in ls:
            q=[P(x+a*k,y,z-b*k) for a,b in l]
            for a,b in zip(q,q[1:]+q[:1]):E.append(((a[0]+b[0])*dx+(a[1]+b[1])*dy,a,b))
        for _,a,b in sorted(E,key=lambda e:-e[0]):s.path(s.d([a,b,(b[0]+dx,b[1]+dy),(a[0]+dx,a[1]+dy)])+'Z',SIDE,SIDE,1)
        s.front(ls,x,y,z,k,fill)
    def part(s,dx=0,dy=0,how=''):
        s.o.append(f'<g transform="{(how or f"translate({dx} {dy})") if s.act else ""}">');return s
    def end(s):s.o.append('</g>')

def scenes(act,shapes,symbol,glyph,icons,hourglass,lighthouse):
    out={};path=lambda v:loops(re.search(r' d="([^"]+)"',v)[1])
    def new(k):out[k]=Draw(act);return out[k]
    slab=lambda g,w=300,d=130:g.box(0,0,-14,w,d,14)
    disc=lambda r:[[(r*math.cos(t*math.pi/12)+r,r*math.sin(t*math.pi/12)+r) for t in range(24)]]
    g=new('messaging')
    def bubble(x,y,z,w,h,left,fill):
        l=rounded(0,0,w,h,24);j=[k for k in range(len(l)) if abs(l[k][1]-h)<.01];a=min(j)
        tail=[(70,h),(30,h+42),(30,h)] if left else [(w-30,h),(w-30,h+42),(w-70,h)]
        g.solid([l[:a+1]+tail+l[a+1:]],x,y,z,1,30,fill)
    bubble(0,90,300,230,136,True,FRONT)
    for k,w in enumerate((160,160,90)):g.line([(36,90,262-k*30),(36+w,90,262-k*30)])
    g.part(-22,-26);bubble(130,0,186,210,112,False,BEAM)
    for k,w in enumerate((138,138,80) if act else (138,80)):g.line([(166,0,154-k*28),(166+w,0,154-k*28)])
    g.end()
    g=new('logo');slab(g,290,120);g.part(0,-36);g.solid(path(symbol),28,30,232,230/91.82,40,BEAM);g.end()
    g=new('color');slab(g,320,190)
    for i in(3,2,1):g.part(0,(0,-34,-22,-12)[i]).box(20+i*34,20+i*42,0,150,8,210);g.end()
    g.part(0,-52).box(20,20,0,150,8,210);g.face([(20,20,64),(170,20,64),(170,20,210),(20,20,210)],BEAM);g.line([(40,20,40),(120,20,40)]);g.end()
    g=new('typography');slab(g,340,130)
    def letter(c,x,y,h,d,fill):
        v=glyph[c];a,b,e,f=[float(q) for q in re.search(r'matrix\(([\d.]+) [\d.]+ [\d.]+ (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)\)',v).groups()];l=[[(p*a+e,q*b+f) for p,q in w] for w in path(v)]
        X=min(p for w in l for p,_ in w);T=min(q for w in l for _,q in w);k=h/(max(q for w in l for _,q in w)-T);g.solid([[(p-X,q-T) for p,q in w] for w in l],x,y,h,k,d,fill)
    letter('A',10,60,236,36,FRONT);g.part(0,-44);letter('a',200,24,164,36,BEAM);g.end()
    g=new('shapes');S=230
    for i,z in enumerate((0,85,170)):
        g.part(0,-22*i).box(0,0,z,S,S,12)
        if i==1:
            for a in range(3):
                for b in range(3):g.top(disc(20),25+a*70,25+b*70,z+12,1,SIDE,None)
        if i==2:g.top(path(shapes['circle']),35,35,z+12,160/241.18,BEAM)
        g.end()
    g=new('icons');slab(g,290,130);g.part(0,-36);g.solid([rounded(0,0,220,220,46)],36,40,222,1,56)
    i=re.sub(r'stroke-width="[\d.]+"','stroke-width="5.4"',re.search(r'<svg[^>]*>(.*)</svg>',icons['lock'],re.S)[1]).replace('currentColor',BEAM);ox,oy=P(58,40,200)
    g.o.append(f'<g transform="matrix(1.83 {SL*1.83} 0 1.83 {ox:.1f} {oy:.1f})">{i}</g>');g.end()
    g=new('in-use');slab(g,340,150);g.box(20,90,0,270,10,226);g.line([(20,90,190),(290,90,190)])
    for i,w in enumerate((130,130,80)):g.line([(44,90,158-i*24),(44+w,90,158-i*24)])
    g.part(-52,20).box(140,24,0,176,8,112,BEAM);g.front(path(symbol),160,24,94,44/91.82,SIDE,None);g.line([(160,24,28),(250,24,28)]);g.end()
    g=new('ai-guidelines');N=250
    for i in range(5):g.box(28+i*44,N,0,18,38,12,SIDE)
    for i in range(5):g.box(-38,28+i*44,0,38,18,12,SIDE)
    g.box(0,0,0,N,N,40)
    for i in range(5):g.box(28+i*44,-38,0,18,38,12,SIDE)
    for i in reversed(range(5)):g.box(N,28+i*44,0,38,18,12,SIDE)
    g.top([rounded(0,0,194,194,34)],28,28,40,1,SIDE,None);g.part(0,-48).box(65,65,40,120,120,34,FRONT,BEAM);g.end()
    g=new('exports');slab(g,320,190);w,d,h=230,120,120;x,y=45,30
    g.face([(x,y+d,0),(x+w,y+d,0),(x+w,y+d,h),(x,y+d,h)],SIDE);g.face([(x,y,0),(x,y+d,0),(x,y+d,h),(x,y,h)],SIDE)
    g.face([(x,y+d,h),(x+w,y+d,h),(x+w,y+d+46,h+34),(x,y+d+46,h+34)])
    g.part(0,84).solid([[(28,0),(82,0),(82,80),(114,80),(55,146),(-4,80),(28,80)]],x+w/2-55,y+d/2-12,310,1,30,BEAM);g.end()
    g.face([(x+w,y,0),(x+w,y+d,0),(x+w,y+d,h),(x+w,y,h)],SIDE);g.face([(x,y,0),(x+w,y,0),(x+w,y,h),(x,y,h)])
    g.face([(x+w,y,h),(x+w,y+d,h),(x+w+52,y+d,h-14),(x+w+52,y,h-14)],TOP);g.face([(x,y,h),(x+w,y,h),(x+w,y-60,h-22),(x,y-60,h-22)],TOP)
    # the playbook's own lighthouse and hourglass, with their lines read as outlines and their fills as surfaces
    def own(k,s,moves):
        s=re.sub(r'<rect[^>]*height="500"[^>]*/>','',re.search(r'<svg[^>]*>(.*)</svg>',s,re.S)[1])
        for a,b in((r'fill="#132318"',f'fill="{FRONT}"'),(r'fill="#(?:FFFCF\d|fff|FFF)"|fill="white"',f'fill="{TOP}"'),(r'#CDDB70|#B4C872|#B9C65C',BEAM),(r'stroke="(?:#FFFCF\d|white)"',f'stroke="{EDGE}"'),(r' (?:fill|stroke)?-?opacity="[^"]*"',''),(r'stroke-width="[^"]*"','stroke-width="4"')):s=re.sub(a,b,s)
        for a,how in moves:s=re.sub(a,lambda m:f'<g transform="{how if act else ""}">{m[0]}</g>',s,flags=re.S)
        new(k).o.append(s)
    own('introduction',re.sub(r'(<path id="Vector_3[01]"[^>]*?)stroke-width="[^"]*"',r'\1data-w="1"',lighthouse),[(r'<path id="Vector_30".*?<path id="Vector_31"[^>]*>','rotate(-18 381.6 147.6)')])
    out['introduction'].o[0]=out['introduction'].o[0].replace('data-w="1"','stroke-width="9"')
    own('illustration',hourglass,[(r'<path id="Vector_26"[^>]*>','translate(0 66)'),(r'<g id="Group_9">.*?</g>','translate(0 24)'),(r'<g id="Group_8">.*?</g>','translate(0 16)')])
    return {k:''.join(v.o) for k,v in out.items()}

def sample(poses,z=6):
    """both poses on one grid. Returns [columns, rest, act]"""
    R=2;big=[]
    for p in poses:
        q=fz.open(stream=f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1000" viewBox="-300 -500 1200 1000"><rect x="-300" y="-500" width="1200" height="1000" fill="#FFFFFF"/>{p}</svg>'.encode(),filetype='svg')[0].get_pixmap(matrix=fz.Matrix(R,R),alpha=False);big.append(Image.frombytes('RGB',(q.width,q.height),q.samples))
    b=[i.convert('L').point(lambda v:255 if v<250 else 0).getbbox() for i in big];b=(min(x[0] for x in b),min(x[1] for x in b),max(x[2] for x in b),max(x[3] for x in b))
    w,h=b[2]-b[0],b[3]-b[1];k=min(COLS/w,ROWS/h);cw,ch=math.ceil(w*k),math.ceil(h*k);out=[cw]
    kinds=[(255,0,0),(0,255,0),(0,0,255),(0,0,0),(255,255,0),(255,255,255)]
    for i in big:
        i=i.crop(b).resize((cw*z,ch*z),Image.LANCZOS).load();s=''
        for y in range(ch):
            for x in range(cw):
                n=[0]*6
                for v in range(z):
                    for u in range(z):
                        c=i[x*z+u,y*z+v];n[min(range(6),key=lambda t:sum((a-e)**2 for a,e in zip(c,kinds[t])))]+=1
                e,t,f,d,l,none=[a/z/z for a in n]
                lit=(x/cw*.55+y/ch*.45)+(((x*7+y*13)%5)-2)*.045  # light comes from the upper left, so shapes grow away from it
                size=0 if lit<.38 else 1 if lit<.66 else 2
                if none>.5:s+='0'
                elif e>.3:s+='3'
                else:m=max(t,f,d,l);s+=str((7 if m==l else 1 if m==d else 4)+(0 if m==t else max(size,1) if m==l else size))
        out.append(s)
    return out

def thumbs(*a):
    rest,act=scenes(0,*a),scenes(1,*a)
    return {k:sample((rest[k],act[k])) for k in rest}
