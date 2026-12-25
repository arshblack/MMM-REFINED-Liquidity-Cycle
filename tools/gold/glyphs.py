# picture dictionary: one small drawing for each glossary word -> assets/glyphs.svg
G,S,A,R,W='#E9C97A','#878C98','#3FE0C5','#F08A63','#F3F2EC'
Y=lambda p:round(68-p,1)
def c(x,o,cl,h=None,l=None,col=None,w=9,op=1):
    h=max(o,cl)+5 if h is None else h;l=min(o,cl)-5 if l is None else l;col=col or(G if cl>=o else S);t,b=Y(max(o,cl)),Y(min(o,cl))
    return f'<g fill="{col}" stroke="none"{f""" opacity="{op}" """ if op<1 else ""}><path d="M{x-.8} {Y(h)}h1.6V{Y(l)}h-1.6z"/><rect x="{x-w/2}" y="{t}" width="{w}" height="{max(2,round(b-t,1))}" rx="1"/></g>'
def ln(x1,p1,x2,p2,col=A,d='',w=1.8):return f'<path d="M{x1} {Y(p1)}L{x2} {Y(p2)}" stroke="{col}" stroke-width="{w}"{f""" stroke-dasharray="{d}" """ if d else ""}/>'
def path(pts,col=W,w=2):return f'<path d="M'+'L'.join(f'{x} {Y(p)}' for x,p in pts)+f'" stroke="{col}" stroke-width="{w}"/>'
def dot(x,p,col=A,r=3.4):return f'<circle cx="{x}" cy="{Y(p)}" r="{r}" fill="{col}"/>'
def box(x,p1,p2,w,col=A,o=.2):return f'<rect x="{x}" y="{Y(p2)}" width="{w}" height="{p2-p1}" fill="{col}" fill-opacity="{o}" stroke="{col}" stroke-opacity=".7" stroke-width="1.2"/>'
def arrow(x,p,q,col=A):
    s=1 if q>p else -1;return f'<path d="M{x} {Y(p)}V{Y(q)}m-4.5 {4.5*s}L{x} {Y(q)}l4.5 {4.5*s}" stroke="{col}" stroke-width="2"/>'
def tx(x,p,t,col=W,s=11,a='middle'):return f'<text x="{x}" y="{Y(p)}" fill="{col}" font-size="{s}" font-weight="700" font-family="Archivo,Arial,sans-serif" text-anchor="{a}">{t}</text>'
def x(cx,p,col=R,r=4):y=Y(p);return f'<path d="M{cx-r} {y-r}l{2*r} {2*r}m0 {-2*r}l{-2*r} {2*r}" stroke="{col}" stroke-width="2.4"/>'
def tick(cx,p,col=A):y=Y(p);return f'<path d="M{cx-5} {y}l3.500 3.500 6.500-7" stroke="{col}" stroke-width="2.4"/>'
clock=lambda a,b:f'<circle cx="60" cy="36" r="26" stroke="{G}" stroke-width="2.4"/>'+f'<path d="M60 36L{a}" stroke="{W}" stroke-width="2.6"/><path d="M60 36L{b}" stroke="{W}" stroke-width="2"/>'
D={
'xauusd':f'<path d="M20 50l7-22h28l7 22z" fill="{G}"/><path d="M27 28l4-6h20l4 6z" fill="#F8E4AC"/><path d="M71 36h9" stroke="{S}" stroke-width="2.4"/><path d="M71 42h9" stroke="{S}" stroke-width="2.4"/>'+tx(98,24,'$',A,32),
'pip':c(38,26,40,46,20)+c(72,26,44,50,20)+ln(24,40,98,40,S,'3 3',1.2)+ln(24,44,98,44,A,'',1.6)+tx(102,37.5,'?',A,14,'start'),
'lot':''.join(f'<rect x="{12+i*30}" y="{54-h}" width="22" height="{h}" rx="1.500" fill="{G}" opacity="{.45+.27*i}"/>' for i,h in enumerate((8,20,40)))+ln(10,12,102,12,S,'',1.4),
'stop-loss':c(26,34,46)+c(44,44,38,None,None)+c(62,38,24)+c(80,24,13,28,10)+ln(12,10,108,10,R,'5 4')+x(96,10),
'spread':ln(14,46,106,46,G)+ln(14,26,106,26,S)+arrow(60,36,44,A)+arrow(60,36,28,A)+tx(26,50,'BUY',G,9)+tx(28,15,'SELL',S,9),
'r':ln(18,30,102,30,W,'',1.4)+box(24,14,30,32,R,.3)+box(64,30,62,32,A,.25)+tx(40,18.5,'1R',W,11)+tx(80,42,'2R',W,12),
'timeframes':c(28,16,52,60,8,G,20)+f'<path d="M48 36h12m-4-4l4 4-4 4" stroke="{S}" stroke-width="1.8"/>'+c(72,16,28,None,None)+c(84,28,24,None,20,None,8)+c(95,25,42,None,None)+c(107,42,52,58,None),
'ea':f'<rect x="36" y="20" width="48" height="36" rx="5" stroke="{G}" stroke-width="2.4"/><path d="M60 20v-9" stroke="{G}" stroke-width="2.4"/><circle cx="60" cy="9" r="3" fill="{A}"/><circle cx="50" cy="35" r="3.600" fill="{A}"/><circle cx="70" cy="35" r="3.600" fill="{A}"/><path d="M50 46h20M30 32v12M90 32v12" stroke="{G}" stroke-width="2.4"/>',
'bias':path([(10,14),(28,34),(42,22),(62,46),(76,34),(92,56)],G,2.4)+arrow(104,34,58,A)+ln(42,20,112,20,R,'4 4',1.6),
'swing':path([(10,20),(36,54),(62,16),(88,48),(110,28)],W,2.2)+dot(36,54,G,4.4)+dot(62,16,S,4.4)+dot(88,48,G,4.4),
'bos':path([(8,14),(28,40),(46,24),(66,40)],W,2.2)+path([(66,40),(80,34),(102,60)],G,2.8)+ln(28,41,108,41,A,'4 4')+dot(86,41.5,A),
'choch':path([(8,20),(24,42),(38,30),(56,58),(70,44)],G,2.4)+path([(70,44),(80,51),(104,14)],R,2.8)+ln(38,30,110,30,A,'4 4'),
'displacement':c(18,24,28,32,20)+c(32,28,25,31,21)+c(46,25,29,33,21)+c(68,28,62,65,25,G,14)+c(92,58,62,66,54),
'order-block':box(26,18,32,82,A,.16)+c(18,36,30)+c(36,31,19,34,16,S,11)+c(54,20,40)+c(70,40,56)+c(86,56,60),
'fvg':c(30,14,26,30,10)+c(58,24,52,56,20,G,12)+c(86,48,60,64,42)+box(38,30.5,41.5,56,A,.25),
'mitigation':box(14,18,30,94,A,.18)+path([(18,24),(40,58),(58,48),(78,27),(108,56)],G,2.4)+dot(78,27,A,4),
'equal-highs':path([(8,14),(30,48),(50,24),(70,48),(90,26),(108,36)],W,2.2)+ln(16,49.5,106,49.5,A,'4 4')+dot(30,48,G,4)+dot(70,48,G,4),
'liquidity-pool':path([(8,12),(34,40),(54,20),(78,40),(108,18)],W,2.2)+ln(14,42,108,42,A,'4 4')+''.join(f'<rect x="{24+i*13}" y="{Y(57-(i%2)*5)}" width="9" height="4" rx="1.500" fill="{A}" opacity=".75"/>' for i in range(6)),
'sweep':c(20,16,26)+c(38,26,36)+c(58,36,31,60,27,G,11)+c(78,31,20)+c(96,20,10)+ln(8,43,112,43,A,'4 4')+dot(58,60,A,2.6),
'follow-through':c(20,46,40,60,36,G)+ln(8,50,112,50,S,'4 4',1.2)+c(38,40,32)+c(54,32,22)+c(70,22,14)+arrow(94,46,12,A),
'session':f'<path d="M10 54h100" stroke="{S}" stroke-width="1.6"/><rect x="12" y="38" width="34" height="13" rx="2" fill="{S}"/><rect x="42" y="24" width="34" height="13" rx="2" fill="{G}"/><rect x="64" y="10" width="40" height="13" rx="2" fill="{A}"/>',
'killzone':f'<path d="M60 36V10A26 26 0 0 1 86 36z" fill="{A}" fill-opacity=".35"/>'+clock('60 18','76 36'),
'tick-volume':''.join(f'<rect x="{14+i*13}" y="{56-h}" width="8" height="{h}" rx="1" fill="{G if h>28 else S}"/>' for i,h in enumerate((10,16,12,22,40,34,18)))+ln(10,10,110,10,S,'',1.4),
'invalidation':path([(10,16),(30,42),(46,28),(64,50)],G,2.4)+path([(64,50),(92,14)],R,2.6)+ln(38,26,110,26,A,'4 4')+x(83,26,R,4.6),
'expiry':ln(8,50,112,50,S,'4 4',1.2)+c(20,42,46,60,38,G)+''.join(c(36+i*13,40+(i%2)*3,43-(i%2)*4,47,36,None,8,.9-.15*i) for i in range(6))+path([(30,18),(106,18)],S,1.6),
'break-even':ln(10,30,110,30,W,'',1.6)+c(24,30,40)+c(40,40,52)+ln(54,12,84,12,R,'4 4')+f'<path d="M94 {Y(12)}V{Y(26)}m-4.500 4.500L94 {Y(26)}l4.500 4.500" stroke="{A}" stroke-width="2"/>'+tx(66,35,'ENTRY',W,9),
'partial-close':f'<path d="M12 50l5-22h30l5 22z" fill="{G}"/><path d="M58 50l3-22h16l3 22z" fill="{G}" opacity=".5" stroke="{G}" stroke-dasharray="3 3"/><path d="M88 39h18m-6-6l6 6-6 6" stroke="{A}" stroke-width="2.2"/>',
'research-execution':f'<rect x="12" y="20" width="38" height="32" rx="2" stroke="{A}" stroke-width="2" stroke-dasharray="5 4"/>'+tx(31,28,'?',A,16)+f'<path d="M60 12v48" stroke="{S}" stroke-width="1.600"/><path d="M70 52l6-28h26l6 28z" fill="{G}"/>'+f'<path d="M82 40l5 5 9-10" stroke="#171513" stroke-width="3"/>',
}
import re,yaml
ids=[g['id'] for g in yaml.safe_load(open('/home/claude/mmm-refined-liquidity-cycle/_data/glossary.yml'))]
print('missing',set(ids)-set(D),'extra',set(D)-set(ids),len(ids))
s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72">'+''.join(f'<symbol id="{k}" viewBox="0 0 120 72"><g fill="none" stroke-linecap="round" stroke-linejoin="round">{D[k]}</g></symbol>' for k in ids)+'</svg>'
s=re.sub(r'(\.\d)00\b',r'\1',s)
open('/home/claude/mmm-refined-liquidity-cycle/assets/glyphs.svg','w').write(s);print(len(s))
h='<body style="background:#1a1816;display:grid;grid-template-columns:repeat(7,170px);gap:14px;color:#fff;font:13px Arial">'+s.replace('<svg ','<svg style="display:none" ',1)+''.join(f'<div><svg viewBox="0 0 120 72" width="170"><use href="#{k}"/></svg>{k}</div>' for k in ids)
open('/tmp/gl.html','w').write(h)
