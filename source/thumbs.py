"""Draws the section thumbnails in the playbook's line style: one object, isometric view,
thin Offlight lines on Infra Green, and a single Data Beam accent.
Everything sits in one projection, taken from the playbook's own line illustrations.

Parts that act are wrapped by part(): --t is where the part goes, --d is how long it waits. style.css moves them.

   drawing        lead                                support
   messaging      reply rises to meet the question    a third line is written
   logo           block lifts off its base
   colour         Data Beam card is pulled up         the others follow, 40ms apart
   typography     the lowercase a hops
   shapes         reveal layer rises                  information layer half as far
   illustration   sand grain falls                    coins drop after it
   icons          one tile is picked out
   in use         card slides forward
   AI guidelines  core lifts out of the chip
   exports        arrow drops into the box"""
import re,math
from pathlib import Path
INK,OFF,BEAM='#132318','#FFFCF5','#E1FF76'
KX,KY,SL=.55,.42,.125                      # depth goes right and up; width falls gently
P=lambda x,y,z:(x+KX*y,SL*x-KY*y-z)
NUM=re.compile(r'[MLCHVZ]|-?\d*\.?\d+(?:e-?\d+)?')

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
    def __init__(s):s.o=[];s.b=[]
    def pts(s,l,keep=True):
        if keep:s.b+=l
        return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in l)
    def face(s,l,fill=INK,line=OFF,w=2):
        s.o.append(f'<path d="{s.pts([P(*p) for p in l])}Z" fill="{fill}"'+(f' stroke="{line}" stroke-width="{w}"' if line else '')+'/>')
    def line(s,l,c=OFF,w=2,dash=''):
        s.o.append(f'<path d="{s.pts([P(*p) for p in l])}" fill="none" stroke="{c}" stroke-width="{w}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
    def box(s,x,y,z,w,d,h,fill=INK,line=OFF):
        X,Y,Z=x+w,y+d,z+h
        s.face([(x,y,Z),(X,y,Z),(X,Y,Z),(x,Y,Z)],fill,line)
        s.face([(X,y,z),(X,Y,z),(X,Y,Z),(X,y,Z)],fill,line)
        s.face([(x,y,z),(X,y,z),(X,y,Z),(x,y,Z)],fill,line)
    def front(s,ls,x,y,z,k=1,fill=INK,line=OFF,w=2):
        """flat artwork on an upright plane. (x,z) is its top left"""
        d=''.join(s.pts([P(x+a*k,y,z-b*k) for a,b in l])+'Z' for l in ls)
        s.o.append(f'<path d="{d}" fill="{fill}" fill-rule="evenodd"'+(f' stroke="{line}" stroke-width="{w}"' if line else '')+'/>')
    def top(s,ls,x,y,z,k=1,fill=INK,line=OFF):
        """flat artwork lying down. (x,y) is its near left corner"""
        h=max(b for l in ls for _,b in l);d=''.join(s.pts([P(x+a*k,y+(h-b)*k,z) for a,b in l])+'Z' for l in ls)
        s.o.append(f'<path d="{d}" fill="{fill}" fill-rule="evenodd"'+(f' stroke="{line}" stroke-width="2"' if line else '')+'/>')
    def solid(s,ls,x,y,z,k,d,fill=INK,line=OFF):
        """upright artwork with thickness d; only the edges a viewer would see are drawn"""
        E=[];dx,dy=KX*d,-KY*d;big=max(ls,key=lambda l:abs(area(l)));turn=1 if area(big)>0 else -1
        for l in ls:
            q=[P(x+a*k,y,z-b*k) for a,b in l];n=len(q);vis=[]
            for i in range(n):
                a,b=q[i],q[(i+1)%n];vis.append(turn*((b[1]-a[1])*dx-(b[0]-a[0])*dy)>0)
            for i in range(n):
                if not vis[i]:continue
                a,b,c,e=q[i],q[(i+1)%n],q[i-1],q[(i+2)%n];cuts=[]
                bend=lambda u,v,w:abs(math.degrees(math.atan2((v[0]-u[0])*(w[1]-v[1])-(v[1]-u[1])*(w[0]-v[0]),(v[0]-u[0])*(w[0]-v[0])+(v[1]-u[1])*(w[1]-v[1]))))
                if not vis[i-1] or bend(c,a,b)>32:cuts.append(a)
                if not vis[(i+1)%n]:cuts.append(b)
                E.append(((a[0]+b[0])*dx+(a[1]+b[1])*dy,a,b,cuts))
        for _,a,b,cuts in sorted(E,key=lambda e:-e[0]):
            m=lambda p:(p[0]+dx,p[1]+dy)
            s.o.append(f'<path d="{s.pts([a,b,m(b),m(a)])}Z" fill="{INK}" stroke="{INK}" stroke-width=".6"/><path d="{s.pts([m(a),m(b)])}" stroke="{line}" stroke-width="2"/>'+''.join(f'<path d="{s.pts([c,m(c)])}" stroke="{line}" stroke-width="2"/>' for c in cuts))
        s.front(ls,x,y,z,k,fill,line)
    def art(s,svg,x,y,z,k,c):
        """an icon, drawn on an upright plane"""
        i=re.sub(r'stroke-width="[\d.]+"',f'stroke-width="{1.8/k:.2f}"',re.search(r'<svg[^>]*>(.*)</svg>',svg,re.S)[1]).replace('currentColor',c);ox,oy=P(x,y,z)
        s.o.append(f'<g transform="matrix({k} {SL*k} 0 {k} {ox:.1f} {oy:.1f})">{i}</g>')
    def part(s,dx=0,dy=0,wait=0,c='',how=''):
        s.o.append(f'<g class="p{c}" style="--t:{how or f"translate({dx}px,{dy}px)"};--d:{wait}ms">');return s
    def end(s):s.o.append('</g>')
    def svg(s,m=4):
        x=[p[0] for p in s.b];y=[p[1] for p in s.b];a,b=min(x)-m,min(y)-m
        return f'<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMaxYMax" viewBox="{a:.0f} {b:.0f} {max(x)+m-a:.0f} {max(y)+m-b:.0f}" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">{"".join(s.o)}</svg>'

def thumbs(shapes,symbol,glyph,icons,hourglass):
    out={};path=lambda v:loops(re.search(r' d="([^"]+)"',v)[1])
    def new(k):out[k]=Draw();return out[k]
    slab=lambda g,w=300,d=130:g.box(0,0,-12,w,d,12)
    # messaging: two people talking, and ours is the one that answers
    g=new('messaging');bub=lambda w,h,t:[(x,y) for x,y in rounded(0,0,w,h,22)]
    def bubble(x,y,z,w,h,left,fill):
        l=rounded(0,0,w,h,20);i=max(range(len(l)),key=lambda k:(l[k][1]>h-.01)*1000+l[k][0]) # bottom edge starts here
        j=[k for k in range(len(l)) if abs(l[k][1]-h)<.01];a,b=min(j),max(j)
        tail=[(62,h),(34,h+34),(34,h)] if left else [(w-34,h),(w-34,h+34),(w-62,h)]
        g.solid([l[:b if b-a>1 else a+1]+tail+l[(b if b-a>1 else a+1):]],x,y,z,1,22,fill)
    bubble(0,90,300,220,130,True,INK)
    for k,w in enumerate((150,150,90)):g.line([(34,90,262-k*28),(34+w,90,262-k*28)])
    g.part(-18,-20);bubble(130,0,190,200,104,False,BEAM)
    for k,w in enumerate((130,130)):g.line([(164,0,158-k*24),(164+w,0,158-k*24)],INK)
    a,b=P(164,0,110),P(244,0,110);g.o.append(f'<path class="w" pathLength="1" d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" stroke="{INK}" stroke-width="2"/>');g.end()
    # logo: the mark, cut into a solid block
    g=new('logo');slab(g,300,150);g.part(0,-22).solid([rounded(0,0,220,220,46)],40,50,220,1,60);g.front(path(symbol),86,50,174,128/91.82,BEAM,None);g.end()
    # colour: swatch cards, one of them pulled out
    g=new('color');slab(g,320,190)
    for i in(3,2,1):g.part(0,(0,-22,-14,-8)[i],i*40).box(20+i*34,20+i*42,0,150,5,210);g.line([(36+i*34,20+i*42,24),(100+i*34,20+i*42,24)]);g.end()
    g.part(0,-34).box(20,20,0,150,5,210);g.face([(20,20,60),(170,20,60),(170,20,210),(20,20,210)],BEAM);g.line([(36,20,38),(110,20,38)]);g.line([(36,20,20),(80,20,20)]);g.end()
    # typography: a capital and the lowercase that makes the typeface ours
    g=new('typography');slab(g,340,130)
    def letter(c,x,y,h,d,fill):
        v=glyph[c];a,b,e,f=[float(q) for q in re.search(r'matrix\(([\d.]+) [\d.]+ [\d.]+ (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)\)',v).groups()];l=[[(p*a+e,q*b+f) for p,q in w] for w in path(v)]
        X=min(p for w in l for p,_ in w);B=max(q for w in l for _,q in w);T=min(q for w in l for _,q in w);k=h/(B-T);g.solid([[(p-X,q-T) for p,q in w] for w in l],x,y,h,k,d,fill)
    letter('A',10,60,230,34,INK);g.part(0,-30);letter('a',206,24,150,34,BEAM);g.end()
    # shapes: the three layers, from what is seen to what it means
    g=new('shapes');S=230
    for a,b in((0,0),(S,0),(S,S)):g.part(c=' s',how='scaleY(1.165)');g.line([(a,b,0),(a,b,170)],OFF,1.5,'3 7');g.end()
    for i,z in enumerate((0,85,170)):
        if i:g.part(0,-14*i,(0,40,0)[i])
        g.box(0,0,z,S,S,8)
        if i==1:
            for a in range(5):
                for b in range(5):g.top([[(12*math.cos(t*math.pi/8)+12,12*math.sin(t*math.pi/8)+12) for t in range(16)]],22+a*40,22+b*40,z+8)
            g.end()
    g.top(path(shapes['circle']),45,45,178,140/241.18,BEAM);g.end()
    # icons: four tiles
    g=new('icons');slab(g,300,120)
    for x,z,k,c in((40,120,'key',OFF),(160,120,'shield-check',OFF),(40,240,'lock',OFF),(160,240,'bank',BEAM)):
        if c==BEAM:g.part(0,-30)
        g.box(x,40,z-120,120,50,120);g.art(icons[k],x+22,40,z-22,76/96,c)
    g.end()
    # in use: a page and the card that goes with it
    g=new('in-use');slab(g,340,150);g.box(20,90,0,270,8,220);g.line([(20,90,190),(290,90,190)])
    for i in range(3):g.front([[(5*math.cos(t*math.pi/6),5*math.sin(t*math.pi/6)) for t in range(12)]],38+i*18,90,205)
    for i,w in enumerate((130,130,80)):g.line([(44,90,160-i*20),(44+w,90,160-i*20)])
    g.part(-34,10).box(150,24,0,160,6,104,BEAM,OFF);g.front(path(symbol),168,24,86,34/91.82,INK,None);g.line([(168,24,28),(250,24,28)],INK);g.line([(168,24,16),(216,24,16)],INK);g.end()
    # AI guidelines: a chip with the brand at its core
    g=new('ai-guidelines');W=250
    for i in range(6):
        t=30+i*36
        g.box(t,W,0,12,34,8)
    for i in range(6):
        t=30+i*36;g.box(-34,t,0,34,12,8)
    g.box(0,0,0,W,W,34)
    for i in range(6):
        t=30+i*36;g.box(t,-34,0,12,34,8)
    for i in reversed(range(6)):
        t=30+i*36;g.box(W,t,0,34,12,8)
    g.top([rounded(0,0,190,190,34)],30,30,34);g.part(0,-26).box(75,75,34,100,100,22);g.top([rounded(0,0,76,76,20)],87,87,56,1,BEAM);g.end()
    # exports: everything, packed
    g=new('exports');slab(g,320,190);w,d,h=230,120,120;x,y=45,30
    g.face([(x,y+d,0),(x+w,y+d,0),(x+w,y+d,h),(x,y+d,h)]);g.face([(x,y,0),(x,y+d,0),(x,y+d,h),(x,y,h)])
    g.face([(x,y+d,h),(x+w,y+d,h),(x+w,y+d+46,h+34),(x,y+d+46,h+34)])
    g.part(0,74).solid([[(30,0),(70,0),(70,78),(100,78),(50,136),(0,78),(30,78)]],x+w/2-50,y+d/2-12,300,1,24,BEAM);g.end()
    g.face([(x+w,y,0),(x+w,y+d,0),(x+w,y+d,h),(x+w,y,h)]);g.face([(x,y,0),(x+w,y,0),(x+w,y,h),(x,y,h)])
    g.face([(x+w,y,h),(x+w,y+d,h),(x+w+52,y+d,h-14),(x+w+52,y,h-14)]);g.face([(x,y,h),(x+w,y,h),(x+w,y-60,h-22),(x,y-60,h-22)])
    r={k:v.svg() for k,v in out.items()}
    # illustration: one of the playbook's own drawings, cropped to the object
    h=re.sub(r'<rect width="88\d" height="500" fill="#132318"/>','',re.sub(r'<svg [^>]*>','<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMaxYMax" viewBox="338 56 208 396" fill="none" aria-hidden="true">',hourglass,count=1),count=1).replace('#CDDB70',BEAM)
    move=lambda dy,wait:f'<g class="p" style="--t:translate(0px,{dy}px);--d:{wait}ms">'
    for k,dy,w in(('Group_9',22,80),('Group_8',14,40)):h=h.replace(f'<g id="{k}">',move(dy,w))
    h=re.sub(r'(<path id="Vector_26"[^>]*>)',move(66,0)+r'\1</g>',h)
    r['illustration']=re.sub(r' id="[^"]*"','',h)
    return r
