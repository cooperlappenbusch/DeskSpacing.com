"""Render the published GLBs with Blender 4.5 Cycles. No lights or cameras in the asset."""
import bpy, sys, math
from mathutils import Vector
from pathlib import Path
folder = Path(__file__).resolve().parent
preview = folder / 'previews'
preview.mkdir(exist_ok=True)
test = 'draft' in sys.argv
for file in sorted(folder.glob('*.glb')):
    if "bottom" in sys.argv and "bottom_aligned" not in file.stem: continue
    if test and '15deg' not in file.stem: continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(file))
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 4 if test else 12
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 3
    sc.cycles.sample_clamp_indirect = 3
    sc.render.image_settings.file_format='PNG'
    sc.render.resolution_percentage=100
    sc.render.image_settings.color_mode='RGB'
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world = bpy.data.worlds.new('Studio grey')
    sc.world.use_nodes=True
    nd=sc.world.node_tree
    bg=nd.nodes.get('Background')
    bg.inputs[0].default_value=(.51,.55,.62,1)
    bg.inputs[1].default_value=.45
    rays=nd.nodes.new('ShaderNodeLightPath')
    mix=nd.nodes.new('ShaderNodeMixRGB')
    mix.inputs[1].default_value=(.12,.135,.16,1)
    mix.inputs[2].default_value=(1.34,1.37,1.43,1)
    bg.inputs[1].default_value=1
    nd.links.new(rays.outputs['Is Camera Ray'],mix.inputs[0])
    nd.links.new(mix.outputs[0],bg.inputs[0])
    centre=Vector((-.006 if 'dual' in file.name else 0,-.077,.278))
    def aim(obj,pt=centre):
        obj.rotation_euler=(pt-obj.location).to_track_quat('-Z','Y').to_euler()
    def area(p,size,h,power,col):
        bpy.ops.object.light_add(type='AREA',location=p)
        obj=bpy.context.object
        obj.data.energy=power
        obj.data.shape='RECTANGLE'
        obj.data.size=size
        obj.data.size_y=h
        obj.data.color=col
        aim(obj)
    area((-1.15,-1.1,1.48),1.2,.53,57,(1,.961,.92))
    area((1.35,-.65,.78),.5,1.3,36,(.84,.91,1))
    area((.4,.15,1.7),1.8,.26,68,(1,1,1))
    area((-1.3,1,.68),.34,1.6,50,(.85,.91,1))
    area((.68,1.34,1.3),1.6,.8,74,(1,.98,.95))
    area((0,.6,-.6),1,.4,14,(.86,.91,1))
    bpy.ops.object.camera_add()
    cam=sc.camera=bpy.context.object
    dual='dual' in file.name
    for name,direction in [('front',(0,-1,0)),('rear',(0,1,0)),('side',(1,0,0)),('three-quarter',(0.89,-1,.38))]:
        size=960 if test else 2048
        side=name=='side'
        sc.render.resolution_x=int(size*.56) if side else size
        sc.render.resolution_y=int(size*(.88 if side else .85 if dual else .625))
        cam.data.type='ORTHO'
        cam.data.ortho_scale=.99 if side else 1.28 if dual else 1.644
        cam.location=centre+Vector(direction).normalized()*3
        aim(cam)
        if name=='three-quarter':
            cam.data.type='PERSP'
            cam.data.lens=64
            cam.location=centre+Vector(direction).normalized()*(2.78 if dual else 3.52)
            aim(cam,centre+Vector((-.09 if not dual else -.05,0,-.013)))
        sc.render.filepath=str(preview/(file.stem+'_'+name+'.png'))
        bpy.ops.render.render(write_still=True)

