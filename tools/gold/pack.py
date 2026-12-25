import os
from PIL import Image
O='/home/claude/mmm-refined-liquidity-cycle/assets/gold/'
def put(src,dst,w,q):
    full=f'/tmp/gold/{src}.png';pv=f'/tmp/gold/{src}_p.png'
    if not os.path.exists(full) and src.endswith('_b'):pv=pv.replace('_b_p','_a_p')
    f=full if os.path.exists(full) else pv
    if not os.path.exists(f):print('missing',src);return
    i=Image.open(f).convert('RGB')
    if i.width!=w:i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(O+dst+'.webp',quality=q,method=6);print(dst,os.path.getsize(O+dst+'.webp')//1024,'KB','' if f==full else '(preview)')
for n in 'tools desk clock press gloss ounce wafers cradle days'.split():
    for s in 'ab':put(f'{n}_{s}',f'{n}-{s}',1600,80)
for s in 'ab':put(f'plate_{s}',f'plate-{s}',2000,80)
for s in('empty','hot','gold'):put(f'tray_{s}_a',f'tray-{s}',1800,80)
for n,(x,y,w) in dict(tools=(470,20,1010),desk=(600,60,960),clock=(740,50,690),press=(690,130,760),gloss=(650,130,830),ounce=(690,90,860),days=(690,40,860)).items():
    f=f'/tmp/gold/{n}_a.png';f=f if os.path.exists(f) else f'/tmp/gold/{n}_a_p.png'
    i=Image.open(f).convert('RGB').resize((1600,700));i.crop((x,min(y,700-w*2//3),x+w,min(y,700-w*2//3)+w*2//3)).resize((480,320),Image.LANCZOS).save(O+f't-{n}.webp',quality=80,method=6)
i=Image.open('/tmp/gold/tray_gold_a.png').convert('RGB');i.crop((300,20,960,460)).resize((480,320),Image.LANCZOS).save(O+'t-learn.webp',quality=80,method=6)
for k in range(6):put(f'stage{k}_a',f'stage{k}',1200,78)
