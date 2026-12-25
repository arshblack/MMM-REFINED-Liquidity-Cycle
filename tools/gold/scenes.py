from lib import *
import time
def up(o,x,z,y=0,rz=0):
    """stand a bar up so its stamped face looks at the camera"""
    o.rotation_euler=(math.pi/2,0,rz);o.location=(x,y,z);return o
def tools():
    G=goldfine();S=steel();cx=1.1
    lathe([(0,0),(.62,0),(.62,.05),(.55,.1),(.2,.14),(.1,.22),(.055,.3),(.055,1.95),(.09,1.98),(.09,2.04),(.05,2.1),(0,2.13)],(cx,0,0),S)
    ball(.085,(cx,0,2.16),G)
    b=box(2.5,.07,.075,(cx,0,1.93),G,.02)
    for s in(-1,1):
        X=cx+s*1.17;ball(.05,(X,0,1.97),G);n=[]
        lathe([(0,.0),(.3,.015),(.46,.06),(.53,.13),(.545,.13),(.47,.045),(.3,-.005),(0,-.02)],(X,0,.62),S if s>0 else G)
        for k in range(3):a=2*math.pi*k/3+.5;rod((X,0,1.93),(X+.53*math.cos(a),.53*math.sin(a),.75),.0065,S,8)
        rod((X,0,1.98),(X,0,1.9),.012,S)
    g=frustum(.44,.84,.27,.8,.9,.035,.012,gold());cut(g,logo(.1,.014,(0,.2,.262)));g.location=(cx-1.17,0,.665);g.rotation_euler=(0,0,1.25)
    for r,h,x,y in((.2,.33,1.02,.06),(.13,.21,1.33,-.1),(.085,.14,1.1,-.27)):
        lathe([(0,0),(r,0),(r,h*.7),(r*.82,h*.74),(r*.36,h*.8),(r*.36,h*.95),(r*.52,h*1.08),(r*.5,h*1.22),(0,h*1.26)],(cx+x+.05,y,.64),S)
    herocam(1.08,2.1)
def candle(x,z0,z1,lo,hi,m,y=0,w=.2,wick=None):
    box(w,w*.62,z1-z0,(x,y,z0),m,.016);rod((x,y,lo),(x,y,hi),.016,wick or m)
def desk():
    G=goldfine();S=mat('dark',(.06,.062,.07),1,.3,.05,6,.3,0,.08);r=random.Random(4)
    box(3.5,.34,.09,(1.0,.0,0),S,.02)
    seq=[(.55,.95,1),(.95,.75,0),(.75,1.2,1),(1.2,1.42,1),(1.42,1.02,0),(1.02,.8,0),(.8,1.15,1),(1.15,1.5,1),(1.5,1.3,0)]
    for i,(a,b,u) in enumerate(seq):
        x=-.6+i*.38;lo,hi=min(a,b),max(a,b);candle(x,lo,hi,lo-.07-.1*r.random(),hi+.06+.13*r.random(),G if u else S);rod((x,0,.08),(x,0,lo),.007,steel(),8)
    # a real lens in front of one candle
    c=Vector((1.9,-.75,1.3));q=-.03
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=96,v_segments=64,radius=.44)
    for v in bm.verts:v.co.z*=.17
    L=obj('lens',bm,glass());L.location=c;L.rotation_euler=(math.pi/2+q,0,-.05)
    torus(.455,.036,c,(math.pi/2+q,0,-.05),G);rod(c+Vector((.33,0,-.34)),c+Vector((.44,-.02,-.47)),.03,S);rod(c+Vector((.43,-.02,-.46)),c+Vector((.98,-.12,-1.06)),.05,G)
    herocam(1.0,1.6)
def clock():
    G=goldfine();S=mat('face',(.05,.052,.058),.7,.42,.12,5,0,0,.06);c=(1.15,.0,1.12);box(.9,.5,.07,(1.15,0,0),steel(),.02);F=(math.pi/2,0,0)
    d=lathe([(0,.05),(.98,.05),(1.0,.03),(1.0,-.08),(0,-.08)],c,S);d.rotation_euler=F
    torus(1.02,.07,(c[0],c[1]-.02,c[2]),F,G)
    for i in range(12):
        a=i*math.pi/6;L=.2 if i%3==0 else .11;R=.88-L/2;o=box(.055 if i%3==0 else .03,L,.03,(0,0,0),G,.007);o.rotation_mode='XYZ';o.matrix_world=Matrix.Translation((c[0]+R*math.sin(a),c[1]-.05,c[2]+R*math.cos(a)))@Matrix.Rotation(a,4,'Y')@Matrix.Rotation(math.pi/2,4,'X')
    def hand(a,l,w,m,dy,back=.14,h=.02):
        o=box(w,l+back,h,(0,0,0),m,.005);mid=(l-back)/2;o.matrix_world=Matrix.Translation((c[0]+mid*math.sin(a),c[1]+dy,c[2]+mid*math.cos(a)))@Matrix.Rotation(a,4,'Y')@Matrix.Rotation(math.pi/2,4,'X')
    hand(math.radians(8.5*30),.5,.065,G,-.1);hand(math.radians(180),.76,.045,G,-.13);hand(math.radians(48),.84,.012,glow((.05,.8,.62),3.2),-.165,.2,.008)
    k=lathe([(0,.05),(.05,.05),(.065,.03),(.065,0),(0,0)],(c[0],c[1]-.17,c[2]),G);k.rotation_euler=F
    herocam(1.15,1.5)
def press():
    S=steel();DK=mat('iron',(.07,.072,.08),1,.36,.2,5,.4,0,.1);x=1.1
    box(2.2,1.3,.26,(x,0,0),DK,.04)
    for s in(-1,1):
        rod((x+s*.86,.1,.2),(x+s*.86,.1,3.2),.085,S,48);lathe([(.09,0),(.17,0),(.17,.12),(.09,.14)],(x+s*.86,.1,.26),DK)
    box(2.1,.72,.42,(x,.1,1.62),DK,.05);lathe([(.0,0),(.3,0),(.3,.38),(.34,.42),(.34,.5),(0,.5)],(x,.1,1.14),S);rod((x,.1,2.0),(x,.1,3.3),.2,S,64)
    g=frustum(.98,.62,.34,.86,.8,.04,.0,gold());cut(g,logo(.2,.02,(0,0,.34)));g.location=(x,0,.26)
    lathe([(0,.0),(.2,.0),(.2,.02),(0,.02)],(x,.1,1.125),glow((1,.32,.05),1.1))
    herocam(1.02,2.9)
def gloss():
    x=1.05;r=random.Random(7);rows=[['SPREAD','BIAS'],['LOT','INVALID'],['SWEEP','PIP','R']];W={'SPREAD':1.62,'BIAS':1.2,'LOT':1.05,'INVALID':1.75,'SWEEP':1.4,'PIP':.88,'R':.5};h=.5;z=0
    G=[gold(),mat('steelb',(.12,.122,.135),1,.3,.12,6,.4,0,.09)]
    for j,row in enumerate(rows[::-1]):
        tot=sum(W[w] for w in row)+.03*(len(row)-1);X=x-tot/2+(-.08,.1,-.04)[j]
        for i,w in enumerate(row):
            o=frustum(W[w],h,.62,.99,.95,.035,0,G[1] if (i+j)%3==2 or w=='LOT' else G[0]);dk=o.data.materials[0]==G[1];cut(o,[solid_text(w,.32,.03,(0,-.01,.62))],mat('paint',(.95,.6,.2),.0,.45,.05,8) if dk else None);up(o,X+W[w]/2,z+h/2,.32+r.uniform(-.03,.03),r.uniform(-.02,.02));X+=W[w]+.03
        z+=h
    herocam(.85,1.7)
def ounce():
    G=goldfine();x=1.1;o=lathe([(0,.07),(.78,.07),(.8,.075),(.83,.095),(.9,.095),(.93,.075),(.93,-.075),(.9,-.095),(0,-.095)],(0,0,0),G,192)
    cut(o,logo(.24,.02,(0,.36,.07))+[solid_text('1 TROY OUNCE',.135,.02,(0,-.08,.07)),solid_text('XAU',.36,.022,(0,-.42,.07))])
    o.rotation_euler=(math.radians(81),0,.05);o.location=(x-.2,.05,.95);box(.7,.3,.1,(x-.2,.05,0),steel(),.02,(0,0,.05));area('coin',(x+.4,-7.4,2.3),(x,0,.9),3.2,60,(1,.95,.88),3)
    p=lathe([(0,.07),(.78,.07),(.83,.095),(.9,.095),(.93,.075),(.93,-.075),(.9,-.095),(0,-.095)],(x+1.05,-.55,.1),G,192);p.scale=(.62,.62,.9);p.location=(x+1.15,-.5,.09)
    herocam(.95,1.75)
def wafers():
    G=gold();x=.78;L=.8;o=frustum(.62,L,.95,.8,1,.03,0,G);o.rotation_euler=(0,0,math.pi/2+.12);o.location=(x-.62,.1,0)
    X=x+.02;r=random.Random(3)
    for i in range(10):
        s=frustum(.62,.052,.95,.8,1,.008,0,G);lean=.0 if i<4 else min(.62,.09*(i-3)+.04);s.rotation_mode='XYZ'
        s.matrix_world=Matrix.Translation((X,.12+.012*r.uniform(-1,1)+X*.05,0))@Matrix.Rotation(lean,4,'Y')@Matrix.Rotation(math.pi/2+.12,4,'Z');X+=.105+.012*i
    herocam(.75,1.9,dist=8.6)
def cradle():
    S=steel();G=goldfine();x=1.05;R=.235;z=.62;T=2.1
    box(2.5,1.15,.12,(x,0,0),mat('base',(.05,.05,.055),.6,.3,.06,5,0,0,.08),.03)
    for y in(-.45,.45):
        for s in(-1,1):rod((x+s*1.1,y,.1),(x+s*1.1,y,T),.03,S,32);ball(.03,(x+s*1.1,y,T),S)
        rod((x-1.1,y,T),(x+1.1,y,T),.03,S,32)
    for i in range(5):
        a=0 if i else -.62;p=x+(i-2)*2*R*1.002;L=T-z;c=(p+L*math.sin(a),0,T-L*math.cos(a));ball(R,c,G)
        for y in(-.45,.45):rod((p,y,T),(c[0],0,c[2]+R*.96),.0055,S,8)
    herocam(1.05,1.7)
def days():
    G=gold();M=graphite();x=1.08;n=6;m=5;p=.43;W=n*p+.2;H=m*p+.2
    b=frustum(W,H,.2,1,1,.03,0,M);ks=[]
    for i in range(n):
        for j in range(m):k=box(p*.82,p*.82,.16,((i-(n-1)/2)*p,((m-1)/2-j)*p,.09),None,.05);ks.append(k)
    cut(b,ks,M);grp=[b];skip={9,16,17}
    for d in range(22):
        if d in skip:continue
        i,j=d%n,d//n;o=frustum(p*.78,p*.78,.17,.93,.93,.03,.006,G);cut(o,[solid_text(str(d+1),.2,.012,(0,-.005,.166))]);o.location=((i-(n-1)/2)*p,((m-1)/2-j)*p,.075);grp.append(o)
    R=Matrix.Translation((x,.1,1.06))@Matrix.Rotation(math.radians(66),4,'X')
    C.view_layer.update()
    for o in grp:o.matrix_world=R@o.matrix_world
    herocam(1.12,1.9)
def tray(state):
    """six graphite moulds seen from above: empty, poured, set"""
    M=graphite();H=mat('hot',(.1,.03,.01),0,.35,.15,3,emit=3.2);G=gold();S=mat('bench',(.05,.049,.05),0,.5,.3,1.4,0,0,.1,mottled=.4);plane(20,m=S)
    for i in range(6):
        x=(i-2.5)*1.32;b=frustum(1.17,2.06,.42,.97,.98,.05,0,M);c=frustum(.74,1.56,.62,1.22,1.1,.05,0,None);c.location=(0,0,.13);cut(b,[c],M);b.location=(x,0,0)
        if state=='gold':
            o=frustum(.9,1.7,.36,.84,.92,.06,.028,G);z=.36-.024;cut(o,logo(.17,.026,(0,.44,z))+[solid_text(str(i+1),.66,.03,(0,-.2,z))]);o.location=(x,0,.21);o.rotation_euler=(0,0,(i%3-1)*.012)
        elif state=='hot':
            o=frustum(.86,1.66,.06,1,1,.03,0,H);o.location=(x,0,.3)
    area('key',(-4,-2.5,5),(0,0,0),2,420,(1,.9,.76));area('top',(0,5.2,4.6),(0,0,.2),9,330 if state=='gold' else 460,(1,.95,.88),1.6);area('rim',(5,1.5,2.2),(0,0,.2),1,130,(.75,.86,1),3);area('low',(0,-6,3),(0,0,.2),8,120,(1,.92,.82),1)
    C.scene.camera=None;cam((0,-7,8.2),(0,-.06,.2),50,ortho=7.92)
def plate():
    """one long cast bar carrying the name"""
    G=gold();plane(30,m=stone());plane(30,(0,2.2,0),(math.pi/2,0,0),plaster())
    o=frustum(6.6,1.0,.62,.985,.9,.06,.0,G);cut(o,[solid_text('REFINED LIQUIDITY',.52,.035,(.36,-.01,.62))]+logo(.29,.03,(-2.83,0,.62)));o.rotation_euler=(math.radians(68),0,0);o.location=(0,.1,.46)
def platelights(side):
    s=-1 if side=='a' else 1
    area('key',(s*4,-3,3.4),(s*.4,0,.5),1.2,330,(1,.88,.72));area('front',(-s*2.2,-6,2.6),(0,0,.5),3,150,(1,.95,.88),1.2);area('strip',(s*1.6,-4.4,3.6),(s*.4,0,.5),1.3,190,(1,.96,.9),1.3);area('wall',(s*2,.8,2.4),(s*1.4,2.2,.8),1,60,(1,.8,.56));area('edge',(-s*5,-.4,1.2),(0,0,.5),.4,70,(.72,.84,1),2)
    cam((0,-10,1.35),(0,0,.53),50)
def stage(k):
    """the life of one confirmed trade, told with one piece of gold"""
    M=graphite();G=gold();S=steel();plane(30,m=stone());plane(30,(0,2.6,0),(math.pi/2,0,0),plaster());x0=0
    b=frustum(3.3,1.35,.5,.97,.94,.06,0,M);c=frustum(2.7,.86,.7,1.08,1.2,.05,0,None);c.location=(0,0,.16);cut(b,[c],M)
    if k<=1:b.location=(0,0,0)
    if k==0:  # only an outline: nothing cast yet
        L=glow((.05,.8,.62),2.6);W=1.36;Y=.44;z=.52
        for s in(-1,1):
            for i in range(9):x=-W+(i+.25)*2*W/9;rod((x,s*Y,z),(x+W/9,s*Y,z),.011,L,8)
            for i in range(3):y=-Y+(i+.25)*2*Y/3;rod((s*W,y,z),(s*W,y+Y/3,z),.011,L,8)
    if k==1:
        o=frustum(2.76,.92,.06,1,1,.03,0,mat('hot',(.1,.03,.01),0,.35,.15,3,emit=3.4));o.location=(0,0,.4);area('gl',(0,0,.75),(0,0,3),1.2,26,(1,.38,.08))
    if k>=2:
        b.location=(0,1.55,0);b.hide_render=True;w=.93
        for i in range(3):
            o=frustum(w,.95,.55,.93,.84,.045,.012,G);cut(o,[solid_text('T'+str(i+1),.4,.03,(0,0,.545))]);on=i<k-1 and k<5
            x=(i-1)*(w+(.06 if k==5 else .035));o.location=(x,-.62 if on else 0,.14 if k==5 else 0);o.rotation_euler=(0,0,(.09,-.05,.07)[i] if on else 0)
        if k==5:
            t=frustum(3.4,1.5,.34,.99,.97,.04,0,M);c=frustum(3.06,1.14,.5,1,1,.03,0,None);c.location=(0,0,.12);cut(t,[c],M);p=box(1.0,.03,.2,(0,-.755,.06),G,.008)
    area('key',(-3.4,-3,4.2),(0,0,.3),1.5,330,(1,.88,.72));area('panel',(.8,2.2,4.4),(0,0,.3),5,210,(1,.95,.88),1.2);area('front',(1.6,-6.5,3),(0,0,.4),3,110,(1,.95,.9),1.4);area('edge',(4,-.4,1.4),(0,0,.4),.4,70,(.72,.84,1),2);area('wall',(-.8,1,3),(0,2.6,.9),1,70,(1,.8,.56))
    cam((0,-7.2,3.9),(0,0,.36),58)
HERO=dict(tools=tools,desk=desk,clock=clock,press=press,gloss=gloss,ounce=ounce,wafers=wafers,cradle=cradle,days=days)
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('-')];pv='-p' in sys.argv
    for n in a:
        sz=(1800,520) if n.startswith('tray') else (2000,430) if n=='plate' else (1200,520) if n.startswith('stage') else (1600,700)
        for side in ('a',) if pv or n[:4] in('tray','stag') else ('a','b'):
            reset(*sz,20 if pv else 40,40 if pv else 100)
            if n in HERO:setting();HERO[n]();studio(side)
            elif n=='plate':plate();platelights(side)
            elif n.startswith('tray'):tray(n[5:])
            else:stage(int(n[-1]))
            if not pv and os.path.exists(f'/tmp/gold/{n}_{side}.png') and '-f' not in sys.argv:print('T',n,side,'kept',flush=True);continue
            t=time.time();shot(f'/tmp/gold/{n}_{side}{"_p" if pv else ""}.png');print('T',n,side,round(time.time()-t),flush=True)
