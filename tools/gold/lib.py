import bpy,bmesh,math,random,sys,os
from mathutils import Vector,Matrix
D=bpy.data;C=bpy.context
def reset(w,h,spp=96,pct=100):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=C.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.07
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.glossy_bounces=4;c.diffuse_bounces=2;c.transmission_bounces=6;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=6
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=pct;s.render.threads_mode='AUTO'
    s.view_settings.view_transform='Filmic';s.view_settings.look='Medium High Contrast';s.view_settings.exposure=0
    s.render.image_settings.file_format='PNG'
    w=D.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.55,.6,.7,1);bg.inputs[1].default_value=.05
    return s
FONT=None
def font():
    return D.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arch.ttf'),check_existing=True)
def mat(name,base,metal=0,rough=.5,bump=.0,scale=8,scratch=0,bevel=0,rvar=.0,emit=None,mottled=0,spec=.5):
    m=D.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=(*base,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;p.inputs['Specular IOR Level'].default_value=spec
    tc=n.new('ShaderNodeTexCoord');oi=n.new('ShaderNodeObjectInfo');off=n.new('ShaderNodeVectorMath');off.operation='MULTIPLY_ADD'
    off.inputs[1].default_value=(1,1,1);mul=n.new('ShaderNodeVectorMath');mul.operation='SCALE';mul.inputs[0].default_value=(37,19,53);l.new(oi.outputs['Random'],mul.inputs['Scale'])
    l.new(tc.outputs['Object'],off.inputs[0]);l.new(mul.outputs[0],off.inputs[2]);V=off.outputs[0]
    def noise(sc,det,rg=.55,v=None):
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=det;t.inputs['Roughness'].default_value=rg;l.new(v or V,t.inputs['Vector']);return t.outputs[0]
    if rvar:
        r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.68;r.inputs[3].default_value=max(.03,rough-rvar);r.inputs[4].default_value=rough+rvar;l.new(noise(scale*.55,5),r.inputs[0]);l.new(r.outputs[0],p.inputs['Roughness'])
    if mottled:
        cr=n.new('ShaderNodeMix');cr.data_type='RGBA';cr.inputs[6].default_value=(*[c*(1-mottled) for c in base],1);cr.inputs[7].default_value=(*[min(1,c*(1+mottled)) for c in base],1)
        mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=.32;mr.inputs[2].default_value=.7;l.new(noise(scale*.3,8,.62),mr.inputs[0]);l.new(mr.outputs[0],cr.inputs[0]);l.new(cr.outputs[2],p.inputs['Base Color'])
    nrm=None
    if bevel:
        b=n.new('ShaderNodeBevel');b.samples=4;b.inputs['Radius'].default_value=bevel;nrm=b.outputs[0]
    def addb(h,st,dist):
        nonlocal nrm
        b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=st;b.inputs['Distance'].default_value=dist;l.new(h,b.inputs['Height']);
        if nrm:l.new(nrm,b.inputs['Normal'])
        nrm=b.outputs[0]
    if bump: addb(noise(scale*.35,2),bump,.05);addb(noise(scale*3,5,.6),bump*.5,.008)
    if scratch:
        for a,st in((.4,1),(-.9,.7),(1.3,.6)):
            mp=n.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,a);mp.inputs['Scale'].default_value=(1.2,90,1.2);l.new(V,mp.inputs[0]);
            t=noise(1.6,3,.5,mp.outputs[0]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.66;r.inputs[2].default_value=.74;l.new(t,r.inputs[0]);addb(r.outputs[0],scratch*st,-.002)
    if nrm:l.new(nrm,p.inputs['Normal'])
    if emit:
        t=noise(scale*.5,6,.6);r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].position=.36;e.elements[0].color=(.75,.035,.0,1);e.elements[1].position=.66;e.elements[1].color=(1,.62,.16,1);k=e.elements.new(.5);k.color=(1,.2,.012,1);l.new(t,r.inputs[0]);l.new(r.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=emit
    return m
def gold(k=1): return mat('gold',(1,.63,.2),1,.19,.2,5,.3,0,.08)
def goldfine(): return mat('goldfine',(1,.65,.215),1,.13,.05,5,.15,0,.05)
def obj(name,bm,m=None,smooth=True):
    me=D.meshes.new(name);bm.to_mesh(me);bm.free();o=D.objects.new(name,me);C.scene.collection.objects.link(o)
    if m:me.materials.append(m)
    if smooth:
        for f in me.polygons:f.use_smooth=True
    return o
def mod(o,type,**k):
    m=o.modifiers.new(type,type)
    for a,b in k.items():setattr(m,a,b)
    return m
def apply(o):
    dg=C.evaluated_depsgraph_get();me=D.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me;return o
def frustum(w,l,h,tw=.82,tl=.9,bev=.05,sink=.0,m=None,rough=.0,seed=0,name='bar'):
    """cast bar: wider at the base, softly rounded, top slightly sunk where it cooled"""
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        t=v.co.z>0;v.co=Vector((v.co.x*w*(tw if t else 1),v.co.y*l*(tl if t else 1),(v.co.z+.5)*h))
    bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=bev,segments=5,profile=.5,affect='EDGES',clamp_overlap=True)
    top=[f for f in bm.faces if f.normal.z>.99 and f.calc_center_median().z>h*.9]
    if sink and top:
        e=list({e for f in top for e in f.edges});r=bmesh.ops.inset_region(bm,faces=top,thickness=min(w,l)*.05,depth=0)
        fs=[f for f in bm.faces if f.normal.z>.99 and f.calc_center_median().z>h*.9 and f.calc_area()>w*l*tw*tl*.4]
        r=bmesh.ops.subdivide_edges(bm,edges=list({e for f in fs for e in f.edges}),cuts=14,use_grid_fill=True)
        W=w*tw/2-bev;L=l*tl/2-bev
        for v in bm.verts:
            if v.co.z>h-1e-4:
                a=max(0,1-(v.co.x/W)**2);b=max(0,1-(v.co.y/L)**2);v.co.z-=sink*(a*b)**.6
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    o=obj(name,bm,m);return o
def solid_text(txt,size,depth,loc,rot=(0,0,0),align='CENTER'):
    cu=D.curves.new('t','FONT');cu.body=txt;cu.font=font();cu.size=size;cu.extrude=depth;cu.align_x=align;cu.align_y='CENTER';cu.resolution_u=4
    o=D.objects.new('t',cu);C.scene.collection.objects.link(o);C.view_layer.update();dg=C.evaluated_depsgraph_get();me=D.meshes.new_from_object(o.evaluated_get(dg));D.objects.remove(o)
    n=D.objects.new('tm',me);C.scene.collection.objects.link(n);n.location=loc;n.rotation_euler=rot
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.to_mesh(me);bm.free();return n
_P={}
def patina():
    m=D.materials.get('patina')
    return m or mat('patina',(.012,.007,.004),0,.6,.1,8,spec=.12)
def ring(r,t,depth,loc,a0=0,a1=2*math.pi,seg=64):
    bm=bmesh.new();full=a1-a0>6.28;N=seg if full else max(3,int(seg*(a1-a0)/6.28));vs=[]
    for i in range(N if full else N+1):
        a=a0+(a1-a0)*i/N;c,s=math.cos(a),math.sin(a);vs.append([bm.verts.new((c*q,s*q,z)) for q,z in((r-t/2,-depth),(r+t/2,-depth),(r+t/2,depth),(r-t/2,depth))])
    for i in range(N):
        A=vs[i];B=vs[(i+1)%len(vs)]
        for j in range(4):bm.faces.new((A[j],A[(j+1)%4],B[(j+1)%4],B[j]))
    if not full:bm.faces.new(vs[0]);bm.faces.new(vs[-1][::-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);o=obj('r',bm);o.location=loc;return o
def disc(r,depth,loc,seg=48):
    bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=depth*2);o=obj('d',bm);o.location=loc;return o
def logo(R,depth,loc):
    out=[ring(R,R*.1,depth,loc),disc(R*.21,depth,loc)]
    for i in range(12):a=i*math.pi/6;out.append(ring(R*.6,R*.085,depth,loc,a,a+.33))
    return out
def cut(o,cutters,fill=None):
    """stamp shapes into the metal"""
    C.view_layer.update();bm=bmesh.new()
    for c in cutters:
        me=c.data.copy();me.transform(c.matrix_world);bm.from_mesh(me);D.objects.remove(c)
    k=obj('k',bm,fill or patina(),False);b=mod(o,'BOOLEAN',operation='DIFFERENCE',solver='EXACT');b.object=k;b.material_mode='TRANSFER';C.view_layer.update();apply(o);D.objects.remove(k)
    o.data.set_sharp_from_angle(angle=math.radians(32));return o
def area(name,loc,tgt,size,power,color=(1,1,1),sy=None):
    l=D.lights.new(name,'AREA');l.energy=power;l.color=color;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=D.objects.new(name,l);C.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,tgt,lens=60,ortho=None,fstop=None,shift=(0,0)):
    c=D.cameras.new('c');o=D.objects.new('c',c);C.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();c.lens=lens;c.shift_x,c.shift_y=shift
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=(Vector(tgt)-Vector(loc)).length
    C.scene.camera=o;return o
def plane(size,loc=(0,0,0),rot=(0,0,0),m=None):
    bm=bmesh.new();bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=size);o=obj('p',bm,m);o.location=loc;o.rotation_euler=rot;return o
def stone(): return mat('stone',(.07,.066,.063),0,.36,.25,1.6,0,0,.12,mottled=.45,spec=.45)
def plaster(): return mat('plaster',(.125,.116,.108),0,.8,.9,.9,0,0,.05,mottled=.3)
def graphite(): return mat('graphite',(.045,.046,.05),.25,.46,.35,9,.2,0,.1,mottled=.3)
def steel(): return mat('steel',(.36,.37,.4),1,.27,.04,6,.3,0,.08)
def shot(path):
    C.scene.render.filepath=path;bpy.ops.render.render(write_still=True)
def lathe(prof,loc=(0,0,0),m=None,seg=96,name='l'):
    """spin an (r,z) profile"""
    bm=bmesh.new();R=[]
    for i in range(seg):
        a=2*math.pi*i/seg;R.append([bm.verts.new((r*math.cos(a),r*math.sin(a),z)) for r,z in prof])
    for i in range(seg):
        A=R[i];B=R[(i+1)%seg]
        for j in range(len(prof)-1):bm.faces.new((A[j],B[j],B[j+1],A[j+1]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);o=obj(name,bm,m);o.location=loc;o.data.set_sharp_from_angle(angle=math.radians(40));return o
def rod(a,b,r,m,seg=20):
    a=Vector(a);b=Vector(b);d=b-a;bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=d.length);o=obj('rod',bm,m);o.location=(a+b)/2;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');o.data.set_sharp_from_angle(angle=math.radians(40));return o
def ball(r,loc,m):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=96,v_segments=48,radius=r);o=obj('b',bm,m);o.location=loc;return o
def box(w,l,h,loc,m,bev=.02,rot=(0,0,0)):
    """centre of the base at loc"""
    o=frustum(w,l,h,1,1,bev,0,m,name='box');o.location=loc;o.rotation_euler=rot;return o
def torus(R,r,loc,rot,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=128,minor_segments=24,location=loc,rotation=rot);o=C.object;o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    return o
def glass():
    m=D.materials.new('glass');m.use_nodes=True;n=m.node_tree.nodes;p=n['Principled BSDF'];p.inputs['Transmission Weight'].default_value=1;p.inputs['Roughness'].default_value=0;p.inputs['IOR'].default_value=1.45;return m
def glow(c,s):
    m=D.materials.new('glow');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(0,0,0,1);p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=s;return m
def studio(side):
    """one warm key that can sit left or right, a wide soft panel overhead for the metal to mirror, a cool edge"""
    s=-1 if side=='a' else 1
    area('key',(1.1+s*4.4,-3.6,4.6),(1.1,0,.9),1.5,400,(1,.88,.72))
    area('panel',(1.1-s*.6,-3.2,5.4),(1.1,.2,.7),4.5,150,(1,.95,.88),1.2)
    area('edge',(1.1-s*4.6,-.6,1.9),(1.1,0,.9),.5,95,(.72,.84,1),2.6)
    area('wall',(1.1+s*.9,1.0,3.4),(1.1+s*.35,2.6,1.0),1.0,95,(1,.8,.56))
    f=area('front',(1.1+s*2.6,-7.6,3.0),(1.1,0,.8),2.2,150,(1,.96,.9),2.6);f2=area('low',(1.1-s*2.2,-6.5,.5),(1.1,0,.7),3.2,40,(1,.9,.78),.35)
def setting():
    plane(30,(0,0,0),(0,0,0),stone());plane(30,(0,2.6,0),(math.pi/2,0,0),plaster())
def herocam(z=1.0,h=2.35,x=0,dist=9,lens=50): return cam((x,-dist,h),(x,0,z),lens)
