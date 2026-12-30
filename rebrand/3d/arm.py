import bpy, math, sys, json, os
from mathutils import Vector, Matrix
A=sys.argv[sys.argv.index('--')+1:]; OUT=A[0]; MODE=A[1]; PPW=int(A[2]); SAMPLES=int(A[3])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; K=100.0                      # 1 W = 100 unidades
u=.504/977
def mat(n,c,metal=1,rough=.35,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a].default_value=v
    return m
GUN=mat('gun',(.30,.275,.25),1,.38); TUBE=mat('tube',(.42,.385,.35),1,.27); SAT=mat('sat',(.20,.182,.165),1,.42)
BLK=mat('blk',(.05,.046,.042),.3,.38); STEEL=mat('steel',(.62,.58,.52),1,.22); BRASS=mat('brass',(.55,.36,.17),1,.3); RUB=mat('rub',(.012,.011,.01),0,.7)
def add(name,verts,faces,m,parent,bevel=0,seg=3,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.validate(); me.update()
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.materials.append(m); o.parent=parent
    if smooth:
        for p in me.polygons: p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(28); b.harden_normals=True
    return o
def fixn(o):
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); 
    for e in bm.edges:
        if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(28): e.smooth=False
    bm.to_mesh(o.data); bm.free(); return o
def lathe(n,prof,m,parent,axis='Z',c=(0,0,0),seg=96,bevel=0,knurl=None):
    v=[];f=[]
    for i,(r,h) in enumerate(prof):
        for s in range(seg):
            a=2*math.pi*s/seg; rr=r
            if knurl and i in knurl[0]: rr=r-(knurl[1] if (s//knurl[2])%2 else 0)
            x,y=rr*math.cos(a),rr*math.sin(a)
            v.append((c[0]+x,c[1]+y,c[2]+h) if axis=='Z' else (c[0]+x,c[1]+h,c[2]+y))
    for i in range(len(prof)-1):
        for s in range(seg): t=(s+1)%seg; f.append((i*seg+s,i*seg+t,(i+1)*seg+t,(i+1)*seg+s))
    f.append(tuple(range(seg))); L=(len(prof)-1)*seg; f.append(tuple(range(L,L+seg)))
    return fixn(add(n,v,f,m,parent,bevel))
def prism(n,pts,z0,z1,m,parent,bevel=2):
    k=len(pts); v=[(*p,z0) for p in pts]+[(*p,z1) for p in pts]
    f=[tuple(range(k)),tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]
    return fixn(add(n,v,f,m,parent,bevel))
def rect(cx,cy,w,l,deg):
    a=math.radians(deg); return [(cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)) for x,y in((-w/2,-l/2),(w/2,-l/2),(w/2,l/2),(-w/2,l/2))]
def wire(n,pts,r,m,parent,taper=None):
    cu=bpy.data.curves.new(n,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for i,p in enumerate(pts):
        b=sp.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
        if taper: b.radius=taper[i]
    o=bpy.data.objects.new(n,cu); cu.materials.append(m); sc.collection.objects.link(o); o.parent=parent; return o
def empty(n,parent=None,loc=(0,0,0)):
    o=bpy.data.objects.new(n,None); sc.collection.objects.link(o); o.parent=parent; o.location=loc; return o
# geometría del plato, la misma que en la web
C=(.42,.42);R=.36;P=(C[0]+1.15*R,C[1]-.78*R);L=1.4*R;DD=math.hypot(P[0]-C[0],P[1]-C[1])
def ang(r): return math.degrees(math.atan2(C[1]-P[1],C[0]-P[0])-math.acos((DD*DD+L*L-r*r*R*R)/(2*DD*L)))-90
REST,START,END=1.2,.95,.4
root=empty('root',None,((P[0]-.5)*K,(.42-P[1])*K,0)); root.scale=(u*K,)*3
FIX=math.degrees(math.atan(16/977))
yaw=empty('yaw',root); H=84; pitch=empty('pitch',yaw,(0,0,H)); restg=empty('restg',root)
def pose(a,lift): yaw.rotation_euler=(0,0,-math.radians(a)+math.radians(FIX)); pitch.rotation_euler=(-math.radians(lift),0,0)
restg.rotation_euler=(0,0,-math.radians(ang(REST))+math.radians(FIX))
# ── base fija
lathe('plinth',[(156,0),(158,4),(158,20),(154,24),(124,24),(122,25),(122,28),(118,31),(60,31)],GUN,root,c=(-2,-22,0),seg=160,bevel=1.5)
lathe('pillar',[(58,30),(58,38),(50,42),(50,46)],SAT,root,seg=96,bevel=1.5)
lathe('knob',[(28,20),(28,46),(25,49),(20,49),(18,47),(0.5,47)],GUN,root,c=(118,-24,0),seg=96,bevel=1,knurl=((0,1),1.8,2))
lathe('cuepost',[(13,17),(13,40),(10,43),(.5,43)],SAT,root,c=(84,-118,0),bevel=1)
wire('lever',[(84,-118,38),(100,-150,46),(118,-190,58)],4,TUBE,root); wire('leverend',[(114,-182,55.5),(131,-219,67)],8.5,BLK,root)
prism('bracket',[(-40,-60),(40,-60),(27,-292),(-27,-292)],19,30,SAT,restg,3)
lathe('restpost',[(13,28),(13,50),(9,54),(9,62)],GUN,restg,c=(0,-262,0),bevel=1)
prism('clipb',[(-34,-272),(34,-272),(34,-250),(-34,-250)],56,64,BLK,restg,2)
prism('clipl',[(-34,-272),(-24,-272),(-24,-250),(-34,-250)],56,96,BLK,restg,2); prism('clipr',[(24,-272),(34,-272),(34,-250),(24,-250)],56,96,BLK,restg,2)
# ── brazo
lathe('housing',[(66,42),(74,46),(76,50),(76,95),(72,101),(56,101),(54,97),(49,97),(49,104),(45,108),(.5,108)],GUN,yaw,seg=160,bevel=1.2)
lathe('hring',[(77,70),(77,75)],BRASS,yaw,seg=160,bevel=1)
lathe('tube',[(18,128),(17,-100),(14.5,-722)],TUBE,pitch,'Y',seg=96)
lathe('tubeneck',[(27,-70),(27,-96),(21,-104),(16,-106)],GUN,pitch,'Y',bevel=1.2)
lathe('cwstem',[(24,100),(24,275),(21,279),(.5,279)],GUN,pitch,'Y',bevel=1)
lathe('cwdial',[(40,126),(58,128),(60,131),(60,154),(57,157),(30,157)],SAT,pitch,'Y',seg=240,bevel=.8,knurl=((2,3),2.6,2))
lathe('cw',[(30,160),(58,160),(62,164),(62,226),(57,232),(24,232)],GUN,pitch,'Y',seg=160,bevel=1.5)
lathe('cwline',[(62.6,212),(62.6,215)],BRASS,pitch,'Y',seg=160)
lathe('collar',[(15,-712),(22,-716),(25,-721),(25,-770),(22,-775),(15,-775)],SAT,pitch,'Y',seg=96,bevel=1,knurl=((2,3),3,4))
lathe('cring',[(19,-776),(19,-790)],STEEL,pitch,'Y',bevel=1.2)
top=6
prism('shell',[(-21,-786),(21,-786),(24,-868),(50,-895),(31,-957),(-41,-935),(-25,-872)],top-11,top,GUN,pitch,3.5)
prism('slot',[(-9,-800),(9,-800),(10,-862),(-10,-862)],top-1,top+.8,RUB,pitch,.4)
for x,y in((-20,-906),(27,-920)):
    lathe('wash',[(12,top),(12,top+2.5)],STEEL,pitch,c=(x,y,0),bevel=.8); lathe('scr',[(8,top+2),(8,top+8),(6,top+10),(.5,top+10)],STEEL,pitch,c=(x,y,0),bevel=.8)
    lathe('scrb',[(4,top-50),(4,top-9)],STEEL,pitch,c=(x,y,0))
prism('spacer',rect(2,-916,66,40,-17),top-17,top-11,SAT,pitch,1.5)
prism('cart',rect(-1,-923,56,64,-17),top-52,top-17,BLK,pitch,3)
prism('cartplate',rect(-11,-955.5,48,4,-17),top-46,top-24,BRASS,pitch,1.2)
prism('sty',rect(-9,-948,28,40,-17),top-62,top-50,RUB,pitch,3)
TIP=(-16,-977,-(H-15.5))
wire('cant',[(-10,-958,top-60),(-15,-974,-(H-19))],1.8,STEEL,pitch); wire('tip',[(-15,-974,-(H-20)),TIP],1.4,STEEL,pitch,(1,.3))
wire('finger',[(44,-906,top-6),(78,-917,top-3),(112,-926,top+6),(140,-930,top+18)],5.2,GUN,pitch,(1.2,1,.95,.8))
for i,c in enumerate(((.45,.05,.03),(.7,.62,.5),(.03,.16,.07),(.04,.08,.25))):
    m=mat('w%d'%i,c,0,.45); x=-12+i*8; wire('wire%d'%i,[(x,-786,-10),(x*1.5+2,-822,-34),(x*1.7+3,-862,-40),(x*1.6+3,-892,-38)],2.4,m,pitch)
# ── receptores de sombra
def catcher(n,prof,c,seg): 
    o=lathe(n,[(r*K,h*K) for r,h in prof],mat(n,(.03,.027,.024),0,.6),None,c=(c[0]*K,c[1]*K,0),seg=seg); o.is_shadow_catcher=True
catcher('deckp',[(.9,.0038),(.9,.004)],(.08,0),64)
# ── luz: lámpara cálida atrás a la izquierda, como en la foto, y resplandor de la pared
def area(n,loc,target,size,power,col,sy=None):
    l=bpy.data.lights.new(n,'AREA'); l.energy=power; l.color=col; l.size=size*K
    if sy: l.shape='RECTANGLE'; l.size_y=sy*K
    o=bpy.data.objects.new(n,l); sc.collection.objects.link(o); o.location=[v*K for v in loc]
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
W1=(1,.74,.47)
area('key',(-.75,.95,1.15),(.2,.05,0),.34,150000,W1)
area('wall',(-.35,1.25,.62),(.2,0,.05),1.3,70000,(1,.72,.46),.8)
area('top',(.55,-.1,1.6),(.3,.1,0),.5,60000,(1,.82,.64),1.4)
area('front',(-.9,-1.5,.9),(.25,0,0),1.0,42000,(1,.82,.66),.5)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.16,.115,.08,1)
# ── cámara = perspectiva CSS
x0,x1,y0,y1=[float(v) for v in (A[4] if len(A)>4 else '-.07,.60,.03,.40').split(',')]
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0,-1.5411*K,.7844*K); co.rotation_euler=(math.radians(75),0,0)
wd,ht=x1-x0,y1-y0; cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36*1.6916/wd; cam.clip_end=1e5
cam.shift_x=((x0+x1)/2)/wd; cam.shift_y=((y0+y1)/2-.5288)/wd
r=sc.render; r.resolution_x=round(wd*PPW); r.resolution_y=round(ht*PPW); r.film_transparent=True; r.engine='CYCLES'
r.use_persistent_data=True; cy=sc.cycles; cy.samples=SAMPLES; cy.use_denoising=True; cy.denoising_use_gpu=True; cy.max_bounces=6; cy.sample_clamp_indirect=4
dev='CPU'; pr=bpy.context.preferences.addons['cycles'].preferences
for t in('OPTIX','CUDA','HIP','ONEAPI'):
    try:
        pr.compute_device_type=t; pr.get_devices()
        if any(d.type==t for d in pr.devices):
            for d in pr.devices: d.use=d.type==t
            cy.device='GPU'; dev=t; break
    except Exception: pass
print('DEV',dev)
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(os.environ.get('EXPO','-.3'))
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
UP=3.2
frames=[]
a0,aS,aE=ang(REST),ang(START),ang(END); ease=lambda t:t*t*(3-2*t)
if MODE=='test': frames=[('t_rest',a0,0),('t_lift',(a0+aS)/2,UP),('t_play',aS,0),('t_end',aE,0)]
else:
    for i in range(7): frames.append(('a',a0,UP*ease(i/6)))
    for i in range(1,15): frames.append(('a',a0+(aS-a0)*ease(i/14),UP))
    for i in range(1,7): frames.append(('a',aS,UP*(1-ease(i/6))))
    for i in range(1,NP:=64): frames.append(('p',aS+(aE-aS)*i/(NP-1),0))
    for i in range(16):
        for h in(.45,1): frames.append(('l',aS+(aE-aS)*i/15,UP*h))
    frames=[('f%03d'%i,a,l) for i,(k,a,l) in enumerate(frames)]
    if MODE=='rev': frames.reverse()
json.dump({'box':[x0,x1,y0,y1],'ang':[a0,aS,aE],'n':len(frames)},open(OUT+'/meta.json','w'))
if MODE=='test': bpy.ops.wm.save_as_mainfile(filepath=OUT+'/brazo.blend')
import time
for n,a,l in frames:
    p=OUT+'/'+n+'.png'
    if MODE!='test' and os.path.exists(p): continue
    if MODE!='test': open(p,'wb').close()
    t=time.time(); pose(a,l); r.filepath=p; bpy.ops.render.render(write_still=True); print('FR',n,round(time.time()-t,1),flush=True)
