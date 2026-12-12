"""Blender asset construction, shot animation and evaluated geometry cache."""

import math
import os
import random
import sys
from math import cos, pi, sin
from pathlib import Path

import bmesh
import bpy as b
import numpy as np
from mathutils import Matrix, Vector, noise

os.chdir(Path(__file__).resolve().parent)
sys.path.insert(0, os.getcwd())
from story import X, Y, Z, belt, cuts, move, scene

b.ops.wm.read_factory_settings(use_empty=True)
sc = b.context.scene
sc.name = "DAYBREAK   /   Flight unit"
sc.render.fps = 24
sc.render.resolution_x = 1920
sc.render.resolution_y = 816
sc.frame_end = 2880
sc.world = b.data.worlds.new("Void")
sc.world.color = (0.01, 0.025, 0.07)
rng = random.Random(44)
mats = []
palette = []


def paint(name, col, emit=0):
    m = b.data.materials.new(name)
    m.diffuse_color = (*col, 1)
    m.metallic = 0.77
    m.roughness = 0.32
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*col, 1)
    p.inputs["Metallic"].default_value = 0.68
    if emit:
        p.inputs["Emission Color"].default_value = (*col, 1)
        p.inputs["Emission Strength"].default_value = emit
    mats.append(m)
    palette.append([*col, emit])
    return len(mats) - 1


white = paint("Bone enamel", (0.72, 0.76, 0.77))
black = paint("Carbon", (0.039, 0.056, 0.07))
grey = paint("Titanium", (0.21, 0.25, 0.295))
dark = paint("Gunmetal", (0.091, 0.121, 0.152))
red = paint("Rescue orange", (0.96, 0.144, 0.022))
gold = paint("Copper", (0.61, 0.253, 0.044))
foil = paint("Auric glass", (0.89, 0.52, 0.18))
glass = paint("Shield", (0.014, 0.076, 0.11))
engine = paint("Ion", (0.09, 0.65, 1), 11)
light = paint("Port", (0.6, 0.89, 1), 4)
flame = paint("Ember", (1, 0.249, 0.024), 9)
ice = paint("Basalt", (0.26, 0.233, 0.215))
verts = []
faces = []
ids = []
assets = {}
cache = {}


def add(v, f, c, m):
    a = len(verts)
    verts.extend((v @ m[:3, :3].T + m[:3, 3]).tolist())
    faces.extend([tuple(a + i for i in face) for face in f])
    ids.extend([c] * len(f))


def prism(p, d, c, m=np.eye(4), end=1, off=0):
    x, y, z = np.asarray(d) * 0.5
    v = (
        np.array(
            [
                [s * x * (1 if j < 0 else end) + (0 if j < 0 else off), j * y, k * z]
                for k in (-1, 1)
                for s, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
            ]
        )
        + p
    )
    add(v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, m)


def tube(p, r, h, c, m=np.eye(4), n=24, end=1):
    # +Y shaft
    v = (
        np.array(
            [
                (sin(a) * r * k, y, cos(a) * r * k)
                for k, y in [(1, -h * 0.5), (end, h * 0.5)]
                for a in (np.arange(n) * 2 * pi / n)
            ]
        )
        + p
    )
    add(
        v,
        [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        + [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)],
        c,
        m,
    )


def hoop(r, w, h, c, n, m=np.eye(4), gap=1, y=0):
    for i in range(n):
        prism((0, y, r), (2 * r * math.tan(pi / n) * gap, h, w), c, m @ Y(2 * pi * i / n))


def finish(name, bev=0):
    mesh = b.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for mat in mats:
        mesh.materials.append(mat)
    mesh.polygons.foreach_set("material_index", np.array(ids, dtype="i"))
    verts.clear()
    faces.clear()
    ids.clear()
    o = b.data.objects.new(name, mesh)
    sc.collection.objects.link(o)
    assets[name] = o
    if bev:
        mod = o.modifiers.new("Milled chamfers", "BEVEL")
        mod.width = bev
        mod.segments = 1
        mod.use_clamp_overlap = False
    b.context.view_layer.update()
    obj = o.evaluated_get(b.context.evaluated_depsgraph_get())
    me = obj.to_mesh()
    me.calc_loop_triangles()
    pos = np.empty(len(me.vertices) * 3, "f")
    me.vertices.foreach_get("co", pos)
    indices = np.empty(len(me.loop_triangles) * 3, "i")
    me.loop_triangles.foreach_get("vertices", indices)
    mi = np.empty(len(me.loop_triangles), "i")
    me.loop_triangles.foreach_get("material_index", mi)
    tr = pos.reshape(-1, 3)[indices].reshape(-1, 3, 3)
    norm = np.cross(tr[:, 1] - tr[:, 0], tr[:, 2] - tr[:, 0])
    norm /= np.maximum(np.linalg.norm(norm, axis=1)[:, None], 0.000001)
    cache[name] = np.hstack(
        [tr.reshape(-1, 3), np.repeat(np.hstack([norm, np.array(palette)[mi]]), 3, axis=0)]
    ).astype("f")
    obj.to_mesh_clear()
    print(name, len(mi))
    return o


# Courier, ceramic scales over a split keel.
prism((0, 0, 0), (2.33, 7.7, 1.04), black, end=0.44)
prism((0, 1.4, -0.16), (2.31, 5.8, 0.76), white, end=0.32)
prism((0, 2.23, 0.018), (1.62, 3.81, 0.54), dark, X(-0.104), end=0.42)
prism((0, 3.21, 0.378), (1.02, 2.19, 0.26), white, X(-0.127), end=0.61)
prism((0, 3.89, 0.521), (0.585, 0.36, 0.04), red, X(-0.127), end=0.88)
prism((0, 4.285, 0.068), (0.54, 0.12, 0.16), black)
prism((0, 4.35, 0.071), (0.45, 0.04, 0.052), light)
for k in range(6):
    prism((0.0, 3.29 + 0.077 * k, 0.51), (0.32, 0.032, 0.036), dark, X(-0.127))
prism((0, 2.05, 0.642), (1.47, 2.56, 0.491), glass, X(-0.151), end=0.45)
for j in range(3):
    prism((0, 1.02 + j * 0.84, 0.898), (1.42 - 0.32 * j, 0.074, 0.06), grey, X(-0.151))
prism((0, 0.51, 0.63), (1.88, 0.61, 0.48), white)
for y, r, w, c in [
    (-4.09, 0.55, 0.23, grey),
    (-4.22, 0.44, 0.071, engine),
    (-3.22, 0.69, 1.6, dark),
    (-2.82, 0.76, 0.84, white),
    (-2.28, 0.72, 0.16, red),
]:
    tube((0, y, 0), r, w, c)
for side in [-1, 1]:
    q = side
    prism((2.07 * q, -1.27, -0.16), (3.46, 4.83, 0.34), grey, end=0.29, off=-1.05 * q)
    prism((2.56 * q, -1.3, 0.034), (2.95, 4.34, 0.15), white, end=0.24, off=-1.41 * q)
    prism((3.62 * q, -2.3, 0.148), (0.38, 2, 0.13), red, end=0.6, off=-0.72 * q)
    prism((3.91 * q, -3.05, 0.23), (0.23, 1.16, 0.116), light)
    prism((1 * q, -1.3, 0.39), (0.76, 4.15, 0.72), white, end=0.63, off=-0.2 * q)
    prism((0.86 * q, 1.62, 0.196), (0.43, 3.91, 0.62), white, end=0.34, off=-0.44 * q)
    prism((0.62 * q, 2.89, 0.43), (0.178, 1.1, 0.11), red, end=0.38, off=-0.136 * q)
    prism((0.98 * q, -1.97, 0.764), (0.72, 0.48, 0.065), red)
    for i in range(8):
        prism((1 * q, -1.42 + 0.16 * i, 0.76), (0.38, 0.089, 0.059), black)
    for i in range(14):
        prism((1.55 * q, -3.64 + i * 0.26, 0.35), (0.48, 0.14, 0.13), grey if i % 3 else gold)
    # Access hatches, heat vanes, handrails, wing flash and pod feed.
    for j in range(5):
        yy = -3.14 + 0.55 * j
        prism((1.244 * q, yy, 0.42), (0.24, 0.512, 0.49), grey if j % 2 else dark)
        prism((1.36 * q, yy, 0.42), (0.061, 0.29, 0.34), black)
        prism((1.39 * q, yy, 0.42), (0.036, 0.123, 0.17), gold)
        prism((1.009 * q, yy, 0.783), (0.5, 0.41, 0.055), white if j < 2 else dark)
        if j < 2:
            for k in [-1, 1]:
                prism(((1 + k * 0.196) * q, yy, 0.817), (0.021, 0.31, 0.014), dark)
    for i in range(2):
        tube((1.38 * q, -1.76, 0.62 - 0.29 * i), 0.043, 3.72, gold if i else grey, n=10)
    prism((0.74 * q, 0.44, 0.669), (0.44, 0.47, 0.49), dark)
    prism((0.74 * q, 0.48, 0.92), (0.31, 0.21, 0.029), white)
    for j in range(4):
        y = 1.12 + 0.566 * j
        x0 = (0.972 - 0.113 * (y - 1)) * q
        prism((x0, y, 0.32), (0.18, 0.528, 0.36), white if j != 2 else red, end=0.88, off=-0.065 * q)
        prism((x0 + q * 0.115, y, 0.29), (0.048, 0.433, 0.16), black, end=0.88, off=-0.059 * q)
        prism(
            (x0 + q * 0.147, y, 0.31),
            (0.033, 0.222, 0.044),
            light if j == 0 else grey,
            end=0.88,
            off=-0.053 * q,
        )
    x = q * 2.19
    for y, w, h, c, end in [
        (-4.02, 0.694, 0.6, dark, 0.90),
        (-4.34, 0.54, 0.065, engine, 1),
        (-3.53, 0.81, 0.59, black, 1),
        (-2.06, 0.85, 2.3, grey, 1),
        (-1.16, 0.912, 0.44, red, 1),
        (-0.32, 0.893, 1.16, white, 0.67),
        (0.63, 0.561, 0.74, dark, 0.78),
        (1.14, 0.39, 0.32, grey, 0.54),
        (1.6, 0.098, 1.41, black, 1),
        (2.31, 0.082, 0.11, flame, 1),
    ]:
        tube((x, y, 0), w, h, c, n=16, end=end)
    for i in range(5):
        tube((x, -4.21 + i * 0.22, 0), 0.727 + 0.031 * i, 0.075, gold if i == 2 else grey, n=16)
    for i in range(12):
        m = move((x, 0, 0)) @ Y(pi * i / 6)
        prism((0, -2.32, 0.842), (0.38, 1.78, 0.09), white if i % 3 else dark, m)
        prism((0, -2.78, 0.897), (0.066, 0.45, 0.05), light if i % 3 == 0 else grey, m)
        prism((0, -3.72, 0.81), (0.115, 0.711, 0.081), black, m)
    for i in range(16):
        a = move((x, 0, 0)) @ Y((i + 0.5) * pi / 8)
        prism(
            (0, -0.36, 0.78),
            (0.291, 0.92, 0.058),
            white if i % 4 else grey,
            a @ X(-0.277) @ move((0, -0.2, -0.12)),
        )
        prism((0, 0.267, 0.6), (0.22, 0.136, 0.055), black, a)
        prism((0, -3.16, 0.86), (0.194, 0.164, 0.089), gold, a)
        if i % 2:
            prism((0, 0.46, 0.536), (0.066, 0.29, 0.048), grey, a)
    m = move((x, -2.58, 0.6)) @ Y(0.47 * q) @ X(pi * 0.5)
    prism((0, 0.88, 0), (0.17, 1.93, 1.72), white, m @ X(0.41))
    for sign in [-1, 1]:
        a = m @ X(0.41)
        prism((sign * 0.093, 1.42, 0), (0.037, 0.07, 1.74), dark, a)
        prism((sign * 0.103, 1.28, 0), (0.036, 0.153, 1.74), red, a)
        prism((sign * 0.093, 0.73, -0.574), (0.031, 0.843, 0.34), grey, a)
        for i in range(4):
            prism((sign * 0.124, 0.51 + 0.141 * i, -0.579), (0.052, 0.089, 0.272), black, a)
        for i in range(3):
            prism((sign * 0.109, 0.74 + 0.16 * i, 0.201), (0.035, 0.069, 0.67 - 0.12 * i), dark, a)
    prism((0, 1.83, 0), (0.2, 0.21, 1.77), red, m @ X(0.41))
    prism((0, 1.98, 0.66), (0.102, 0.095, 0.13), light, m @ X(0.41))
    tube((q * 0.51, 4, -0.12), 0.046, 1.81, grey, n=8)
for i in range(3):
    tube(
        (0, -0.96, 0.54 + 0.091 * i),
        0.72 - 0.04 * i,
        0.114,
        [dark, gold, black][i],
        X(0) @ move((0, -0.96, 0.54 + 0.091 * i)) @ X(pi / 2) @ move((0, 0.96, -0.54 - 0.091 * i)),
    )
finish("Peregrine", 0.018)
for i in range(3):
    m = [X(0.34), X(1.41) @ Y(0.42), Z(1.27)][i]
    hoop(0.365 + i * 0.097, 0.043, 0.063, [gold, white, gold][i], 36, m, 0.95)
    hoop(0.397 + i * 0.097, 0.015, 0.021, flame if i != 1 else engine, 36, m, 0.79)
for i in range(16):
    a = pi * (i / 16 - 0.5)
    d = a + pi / 16
    tube(
        (0, 0.289 * (sin(a) + sin(d)) * 0.5, 0),
        0.289 * max(0.001, cos(a)),
        0.289 * (sin(d) - sin(a)),
        flame,
        n=32,
        end=max(0.001, cos(d)) / max(0.001, cos(a)),
    )
finish("Ember")


# The solar array. Common sectors are linked for the hinged mirrors.
def race(name, r, count, wide):
    for dr, c, w, h in [
        (-0.73, foil, 0.12, 0.38),
        (0, black, 1.22, 1.35),
        (0.78, gold, 0.19, 0.56),
        (-0.97, engine, 0.062, 0.15),
    ]:
        hoop(r + dr * wide, w * wide, h * wide, c, count)
    for i in range(count):
        m = Y(i * 2 * pi / count)
        width = 2 * r * math.tan(pi / count)
        prism((0, 0, r), (0.87 * width, wide * 1.68, wide * 1.43), grey if i % 3 else gold, m)
        prism((0, -wide * 0.92, r), (0.68 * width, 0.21 * wide, wide * 1.03), dark, m)
        prism((0, -wide * 1.06, r), (0.58 * width, 0.09 * wide, 0.1 * wide), flame if i % 4 else light, m)
        if i % 4 == 0:
            prism((0, 0, r + wide), (0.62 * width, wide * 2.25, wide * 2.3), black, m)
            for j in range(3):
                prism(
                    ((j - 1) * width * 0.16, 0, r + wide),
                    (0.072 * width, wide * 2.4, wide * 2.52),
                    gold,
                    m,
                )
            prism((0, -wide * 1.22, r + wide * 1.8), (0.54 * width, 0.13 * wide, 0.2 * wide), light, m)
        for j in range(3):
            prism(
                ((j - 1) * 0.3 * width, 0, r + 0.81 * wide),
                (0.22 * width, wide * rng.uniform(0.45, 1.47), wide * rng.uniform(0.18, 0.59)),
                rng.choice([black, gold, grey]),
                m,
            )
    finish(name)


race("Crown", 32, 128, 2.14)
race("Dial", 22, 96, 1.35)
race("Orbit", 15, 72, 0.79)
race("Gate0", 17, 72, 0.78)
for i in range(2):
    name = "Gate%d" % (i + 1)
    assets[name] = b.data.objects.new(name, assets["Gate0"].data)
    sc.collection.objects.link(assets[name])
m = X(pi * 0.5)
tube((0, 0, 0), 1.41, 9.0, dark, Z(pi * 0.5))
prism((0, 13, 0), (8.35, 26, 1), black, m, end=0.23)
for q in [-1, 1]:
    prism((q * 4.19, 13, 0), (0.27, 26, 1.21), foil, m, off=-q * 3.17)
    prism((q * 3.95, 13, 0.66), (0.072, 26, 0.1), flame, m, off=-q * 3.17)
for j in range(19):
    for side in [-1, 1]:
        w = 3.69 - 0.153 * j
        prism(
            (side * (w * 0.5 + 0.15), 1.17 + 1.31 * j, 0.57),
            (w - 0.12, 1.23, 0.225),
            rng.choice([gold, foil, foil, foil]),
            m,
            end=0.96,
            off=-side * 0.073,
        )
        prism(
            (side * (w * 0.5 + 0.15), 1.17 + 1.31 * j, -0.57),
            (w - 0.12, 1.23, 0.225),
            dark if j % 3 else grey,
            m,
            end=0.96,
            off=-side * 0.073,
        )
        prism(
            (side * (w * 0.5 + 0.15), 1.17 + 1.31 * j, -0.7),
            (w * 0.73, 0.068, 0.085),
            engine if j % 4 == 0 else gold,
            m,
        )
prism((0, 14, -0.72), (0.29, 28, 0.45), grey, m)
prism((0, 14, -0.977), (0.076, 28, 0.091), light, m)
finish("Mirror00")
for i in range(1, 16):
    name = "Mirror%02d" % i
    assets[name] = b.data.objects.new(name, assets["Mirror00"].data)
    sc.collection.objects.link(assets[name])
# Carbon receiver with a lit circular aperture on its forward face.
for i in range(36):
    a = pi * (i / 36 - 0.5)
    d = a + pi / 36
    tube(
        (0, 7.36 * (sin(a) + sin(d)) * 0.5, 0),
        7.36 * max(0.001, cos(a)),
        7.36 * (sin(d) - sin(a)),
        black if i % 5 else dark,
        n=96,
        end=max(0.001, cos(d)) / max(0.001, cos(a)),
    )
for i, r in enumerate([1.27, 1.49, 2.51, 3.72, 4.15, 5.4, 6.13, 7.02, 7.6, 7.95, 8.27]):
    y = -((max(0, 7.36**2 - r * r)) ** 0.5) - 0.063
    hoop(r, 0.23, 0.31, gold if i % 2 else grey, 72, y=y)
    hoop(r, 0.054, 0.056, flame if i % 3 else engine, 72, gap=0.86, y=y - 0.17)
for i in range(24):
    m = Y(i * 2 * pi / 24)
    prism((0, -0.32, 8.1), (0.84, 3.47, 1.21), dark, m)
    prism((0, -2.13, 8.1), (0.56, 0.21, 0.29), flame, m)
finish("Socket")
for j in range(5):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4 if j < 3 else 2, radius=1)
    for v in bm.verts:
        co = v.co
        co *= 1 + 0.38 * noise.fractal(co * 1.56 + Vector((j, 4, 5)), 0.88, 2.1, 6)
        co.z *= 0.57 + 0.09 * j
        co.y *= 0.84
    bm.verts.index_update()
    verts.extend([tuple(v.co) for v in bm.verts])
    faces.extend([tuple(v.index for v in face.verts) for face in bm.faces])
    ids.extend([ice] * len(bm.faces))
    bm.free()
    o = finish("Stone%d" % j)
    o.location = 70, j * 6, 0
    o.hide_render = True
    o.hide_set(True)
np.savez("build/geometry.npz", **cache)
b.ops.object.camera_add()
cam = b.context.object
sc.camera = cam
cam.data.clip_end = 5000
for pos, col, energy in [((6, -5, 7), (1, 0.75, 0.43), 6), ((-4, 1, 1), (0.24, 0.56, 1), 2)]:
    b.ops.object.light_add(type="SUN", location=pos)
    o = b.context.object
    o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    o.data.color = col
    o.data.energy = energy


def key(o, m):
    o.rotation_mode = "QUATERNION"
    prev = o.rotation_quaternion.copy()
    o.location, q, o.scale = Matrix(m.tolist()).decompose()
    if q.dot(prev) < 0:
        q.negate()
    o.rotation_quaternion = q
    for prop in ["location", "rotation_quaternion", "scale"]:
        o.keyframe_insert(prop, frame=f)


for t, name in cuts.items():
    sc.timeline_markers.new(name, frame=t * 24 + 1)
for f in sorted(set(range(1, 2881, 3)) | {2880} | {t * 24 for t in cuts if t}):
    (cm, angle), obs = scene((f - 1) / 24)
    key(cam, cm)
    cam.data.lens = 18 / math.tan(angle * pi / 360)
    cam.data.keyframe_insert("lens", frame=f)
    for name, o in assets.items():
        if name.startswith("Stone"):
            continue
        key(o, obs.get(name, move((0, 0, -3000))))
# Link the larger instances from the flight pass for editorial playback.
stream = np.random.default_rng(210)
stream.integers(0, 256, 128**3, dtype=np.uint8)  # RGB pass noise volume
rocks = b.data.collections.new("The belt / linked rocks")
sc.collection.children.link(rocks)
for i, (position, r, angle) in enumerate(zip(*belt(stream))):
    if r < 0.5 or abs(position[0]) > 120 or abs(position[2]) > 96:
        continue
    keyname = "Stone%d" % (i % 3 if r > 0.84 else 3 + i % 2)
    o = b.data.objects.new("Basalt %04d" % i, assets[keyname].data)
    rocks.objects.link(o)
    o.location = position
    o.scale = (r, r, r)
    for t in range(16, 61, 4):
        a, d, _ = angle * 6.28 + t * (angle - 0.5) * 0.23
        o.rotation_euler = (d, 0, a)
        o.keyframe_insert("rotation_euler", frame=t * 24 + 1)
b.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48)
o = b.context.object
o.name = "First light / core proxy"
o.data.materials.append(mats[flame])
for f in [1, 2016, *range(2017, 2449, 3), 2448, 2449, 2880]:
    t = (f - 1) / 24
    r = 26.0 * (1 - math.exp(-max(0.01, t - 84) * 0.65)) + 0.24 if 84 <= t < 102 else 0.0001
    o.scale = (r, r, r)
    o.keyframe_insert("scale", frame=f)
sc.frame_set(24 * 61)
for area in b.context.screen.areas:
    if area.type == "VIEW_3D":
        area.spaces.active.region_3d.view_perspective = "CAMERA"
        area.spaces.active.overlay.show_overlays = False
        area.spaces.active.shading.color_type = "MATERIAL"
b.ops.wm.save_as_mainfile(filepath=str(Path("out/Daybreak-Flight.blend").resolve()))
