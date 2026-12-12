"""The courier's cargo. Run with Blender in background mode."""

import os
import random
import sys
import time
from math import cos, pi, sin
from pathlib import Path

import bpy as b
from mathutils import Vector

os.chdir(Path(__file__).resolve().parent)
b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.name = "DAYBREAK   /   The last spark"
sc.render.engine = "CYCLES"
prefs = b.context.preferences.addons["cycles"].preferences
for api in ["HIP", "OPTIX", "METAL", "CUDA"]:
    try:
        prefs.compute_device_type = api
        prefs.refresh_devices()
        if any(d.type == api for d in prefs.devices):
            for d in prefs.devices:
                d.use = d.type == api
            sc.cycles.device = "GPU"
            break
    except TypeError:
        pass
sc.cycles.samples = 3
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 3
sc.cycles.diffuse_bounces = 1
sc.cycles.glossy_bounces = 2
sc.cycles.sample_clamp_indirect = 2.0
sc.cycles.use_adaptive_sampling = False
sc.render.use_persistent_data = True
sc.render.resolution_x = 1920
sc.render.resolution_y = 816
sc.render.resolution_percentage = 75
sc.render.fps = 24
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGB"
sc.render.image_settings.compression = 10
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.world = b.data.worlds.new("Silence")
sc.world.color = (0.004, 0.009, 0.014)
rand = random.Random(504)


def material(name, rgb, metal=0.85, rough=0.24, glow=0):
    m = b.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*rgb, 1.0)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if glow:
        p.inputs["Emission Color"].default_value = (*rgb, 1.0)
        p.inputs["Emission Strength"].default_value = glow
    return m


coal = material("Ceramic • midnight", (0.042, 0.062, 0.094))
silver = material("Brushed tungsten", (0.32, 0.39, 0.45))
brass = material("Gilded cage", (0.64, 0.26, 0.037), 0.81, 0.245)
blue = material("Signal • cryo", (0.043, 0.69, 1), 0, 0.3, 5)
light = material("Signal • ignition", (1.0, 0.184, 0.013), 0, 0.23, 5.0)
heart = material("Plasma", (0.59, 0.046, 0.001), 0.19, 0.21, 3)
nt = heart.node_tree
shader = nt.nodes.get("Principled BSDF")


def node(typ, x, y):
    q = nt.nodes.new(typ)
    q.location = x, y
    return q


n = node("ShaderNodeTexNoise", -720, 50)
n.noise_dimensions = "4D"
n.inputs["Scale"].default_value = 4.8
n.inputs["Detail"].default_value = 8.0
n.inputs["Roughness"].default_value = 0.635
n.inputs["Distortion"].default_value = 0.81
n.inputs["W"].default_value = 0.2
n.inputs["W"].keyframe_insert("default_value", frame=1)
n.inputs["W"].default_value = 1.08
n.inputs["W"].keyframe_insert("default_value", frame=216)
ramp = node("ShaderNodeValToRGB", -414, 100)
cr = ramp.color_ramp
cr.elements[0].position = 0.34
cr.elements[0].color = (0.002, 0, 0, 1)
cr.elements[1].position = 0.67
cr.elements[1].color = (1, 0.89, 0.32, 1)
for u, c in [
    (0.425, (0.093, 0.001, 0.001)),
    (0.51, (0.93, 0.075, 0.003)),
    (0.55, (1, 0.37, 0.012)),
    (0.59, (1, 0.62, 0.06)),
]:
    cr.elements.new(u).color = (*c, 1)
nt.links.new(n.outputs[0], ramp.inputs[0])
nt.links.new(ramp.outputs[0], shader.inputs["Emission Color"])
bump = node("ShaderNodeBump", -370, -250)
bump.inputs["Strength"].default_value = 0.13
bump.inputs["Distance"].default_value = 0.083
nt.links.new(n.outputs[0], bump.inputs["Height"])
nt.links.new(bump.outputs[0], shader.inputs["Normal"])
for frame, v in [(1, 1.1), (55, 3.5), (88, 2.0), (142, 4.8), (169, 2.6), (216, 7.0)]:
    shader.inputs["Emission Strength"].default_value = v
    shader.inputs["Emission Strength"].keyframe_insert("default_value", frame=frame)


def attach(m, parent=None):
    ob = b.context.object
    ob.data.materials.append(m)
    if parent:
        ob.parent = parent
    return ob


def sphere(pos, r, m, parent=None):
    b.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=pos)
    ob = attach(m, parent)
    b.ops.object.shade_smooth()
    return ob


def torus(r, t, m, parent=None, z=0.0):
    b.ops.mesh.primitive_torus_add(
        major_radius=r, minor_radius=t, major_segments=144, minor_segments=8, location=(0, 0, z)
    )
    ob = attach(m, parent)
    b.ops.object.shade_smooth()
    return ob


def box(pos, dims, m, parent=None, angle=0.0):
    b.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob = attach(m, parent)
    ob.dimensions = dims
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.rotation_euler.z = angle
    be = ob.modifiers.new("Machined edges", "BEVEL")
    be.width = min(0.017, min(dims) * 0.23)
    be.segments = 2
    return ob


def turn(name, ang, delta):
    ob = b.data.objects.new(name, None)
    sc.collection.objects.link(ob)
    ob.rotation_euler = ang
    ob.keyframe_insert("rotation_euler", frame=1)
    ob.rotation_euler = [x + y for x, y in zip(ang, delta)]
    ob.keyframe_insert("rotation_euler", frame=216)
    return ob


seed = sphere((0, 0, 0), 0.72, heart, turn("Convection", (0, 0, 0), (0.4, 0.45, 1.1)))
for i, (r, n, ang, speed) in enumerate(
    [
        (1.0, 18, (0.28, 0.46, -0.5), (0.9, 1.3, 1.55)),
        (1.27, 24, (1.48, -0.8, 0.55), (-1.65, 0.7, 1.3)),
        (1.58, 36, (1.28, 0.27, 0.0), (0.37, -0.71, -1.43)),
        (2.58, 54, (1.57, 0.0, 0.0), (0, 0, 0.2)),
    ]
):
    ax = turn("Cardan %d" % (i + 1), ang, speed)
    for z in [-0.072, 0.072]:
        torus(r, 0.023, brass if i != 1 else silver, ax, z)
    torus(r, 0.048, coal, ax)
    torus(r + 0.048, 0.009, blue if i % 2 else light, ax)
    for j in range(n):
        a = 2 * pi * j / n

        def seat(rad, z=0.0):
            return (rad * cos(a), rad * sin(a), z)

        box(seat(r), (0.097, 5.03 * r / n, 0.136), [brass, silver, coal, coal][i], ax, a)
        if j % 3 == 0:
            box(seat(r + 0.044), (0.094, 3.82 * r / n, 0.23), silver if i == 0 else brass, ax, a)
            box(seat(r + 0.094), (0.017, 1.77 * r / n, 0.12), coal, ax, a)
            box(seat(r, 0.118), (0.055, 0.049, 0.015), light if i < 2 else blue, ax, a)
        if i == 3:
            box(seat(3.0), (0.86, 0.25, 0.6), coal, ax, a)
            box(seat(2.94, 0.314), (0.49, 0.045, 0.03), silver, ax, a)
            box(seat(2.86, 0.337), (0.19, 0.019, 0.018), blue, ax, a)
# Stacked cryostat tubes behind the spark.
for j in range(75):
    a = 2 * pi * j / 75.0
    r = rand.uniform(2.02, 2.38)
    d = rand.uniform(3.0, 6.0)
    box((cos(a) * r, 3.0, sin(a) * r), (0.14, d, 0.14), silver if j % 3 else coal)
    box((cos(a) * r, 3.0 - d * 0.5, sin(a) * r), (0.033, d * 0.52, 0.033), blue if j % 6 == 0 else brass)
for j in range(8):
    torus(1.86 - 0.12 * j, 0.043, blue if j % 3 == 0 else brass).rotation_euler.x = pi * 0.5
    b.context.object.location.y = 1.95 + 0.36 * j


def lamp(pos, color, w, size, typ="AREA"):
    b.ops.object.light_add(type=typ, location=pos)
    o = b.context.object
    o.data.energy = w
    o.data.color = color
    if typ == "AREA":
        o.data.shape = "RECTANGLE"
        o.data.size = size
        o.data.size_y = 0.24
        o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    else:
        o.data.shadow_soft_size = size


lamp((-3.0, -1.0, 2.6), (0.26, 0.63, 1.0), 280.0, 3.4)
lamp((2.0, 1.0, 0.4), (0.079, 0.66, 1.0), 447.0, 2.9)
lamp((0.8, -0.85, -2.8), (1.0, 0.41, 0.134), 147.0, 2.0)
lamp((-0.4, -0.4, 0.0), (1.0, 0.21, 0.014), 105.0, 0.14, "POINT")
b.ops.object.camera_add()
cam = b.context.object
sc.camera = cam
cam.data.lens = 50.0
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 0.56
cam.data.dof.aperture_blades = 9
sc.frame_end = 216
for f in range(1, 217):
    u = (f - 1) / 215
    a = 0.69 * (1 - u) ** 1.51 - 0.06
    dist = 3.53 + 6.34 * u
    pos = Vector((dist * sin(a), -dist * cos(a), 0.89 * cos(3.9 * u)))
    target = Vector((-0.34 * (1 - u), 0, 0.16 * (1 - u)))
    cam.location = pos
    cam.rotation_euler = (target - pos).to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)
    cam.data.dof.focus_distance = pos.length - 0.66 + 0.46 * u
    cam.data.dof.keyframe_insert("focus_distance", frame=f)
sc.frame_set(120)
sc.render.filepath = "//../build/cycles/"
b.ops.wm.save_as_mainfile(filepath=str(Path("out/Daybreak-Spark.blend").resolve()))
args = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
for f in range(1, 217) if "all" in args else [1, 105, 208]:
    sc.frame_set(f)
    sc.render.filepath = str(Path("build/cycles/%04d.png" % f).resolve())
    start = time.perf_counter()
    b.ops.render.render(write_still=True)
    Path("build/heart-progress.txt").write_text("%d %.2fs" % (f, time.perf_counter() - start))
