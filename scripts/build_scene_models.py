"""Create original exhibition models with Blender 4.5; export real glTF assets.

Run: blender --background --python scripts/build_scene_models.py
All geometry/materials are authored here. These are artistic modern dishes,
not archaeological reconstructions. No external model licensing dependency.
"""
import bpy
import json
import math
import random
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public/models/shiwei'
DEST.mkdir(parents=True, exist_ok=True)
random.seed(20260908)


def clear():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)


def material(name, color, roughness=.45, metallic=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = next(node for node in mat.node_tree.nodes if node.type == 'BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    return mat


def mesh(name, verts, faces, mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    for polygon in data.polygons:
        polygon.use_smooth = True
    return obj


def lathe(name, profile, mat, segments=80):
    verts, faces = [], []
    for radius, z in profile:
        for i in range(segments):
            angle = i / segments * math.tau
            verts.append((radius * math.cos(angle), radius * math.sin(angle), z))
    for j in range(len(profile) - 1):
        for i in range(segments):
            a = j * segments + i
            b = j * segments + (i + 1) % segments
            faces.append((a, b, b + segments, a + segments))
    return mesh(name, verts, faces, mat)


def curve(name, points, radius, mat, cyclic=False):
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions = '3D'
    data.bevel_depth = radius
    data.bevel_resolution = 2
    spline = data.splines.new('POLY')
    spline.points.add(len(points) - 1)
    for node, point in zip(spline.points, points):
        node.co = (*point, 1)
    spline.use_cyclic_u = cyclic
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def rounded(name, location, dimensions, mat, bevel=.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    modifier = obj.modifiers.new('Soft edges', 'BEVEL')
    modifier.width = bevel
    modifier.segments = 4
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def export(name):
    bpy.ops.object.select_all(action='SELECT')
    for obj in list(bpy.context.selected_objects):
        if obj.type == 'CURVE':
            bpy.context.view_layer.objects.active = obj
            bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='SELECT')
    meshes = [obj for obj in bpy.context.selected_objects if obj.type == 'MESH']
    if len(meshes) > 1:
        bpy.context.view_layer.objects.active = meshes[0]
        bpy.ops.object.join()
        bpy.context.object.name = name
    bpy.ops.export_scene.gltf(filepath=str(DEST / f'{name}.glb'), export_format='GLB',
                              export_apply=True, export_yup=True, export_extras=True)
    print(f'MODEL_OK {name} {(DEST / (name + ".glb")).stat().st_size} bytes')
    if name != 'shanhe-relief':
        render_portrait(name)


def render_portrait(name):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = 640
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.world.color = (.38, .38, .38)
    for position, energy, size, color in [((1, -3, 4), 380, 4, (1, .88, .68)), ((-3, 1, 3), 260, 3, (.72, .88, .76)), ((2, 3, 3), 300, 2, (1, .94, .80))]:
        bpy.ops.object.light_add(type='AREA', location=position)
        light = bpy.context.object
        light.data.energy = energy
        light.data.shape = 'DISK'
        light.data.size = size
        light.data.color = color
        light.rotation_euler = (Vector((0, 0, .2)) - light.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.object.camera_add(location=(2.6, -3.8, 3.6))
    camera = bpy.context.object
    camera.rotation_euler = (Vector((0, 0, .25)) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 2.15
    scene.camera = camera
    scene.render.filepath = str(DEST / f'{name}.png')
    bpy.ops.render.render(write_still=True)


def plate():
    ceramic = material('Celadon glaze', (.20, .40, .34), .24, .07)
    gold = material('Aged brass rim', (.52, .32, .095), .3, .65)
    lathe('Celadon dish', [(0, .025), (.52, .025), (.61, .04), (.77, .1), (.88, .20), (.89, .23),
                          (.88, .25), (.86, .25), (.76, .145), (.59, .095), (0, .095)], ceramic)
    lathe('Fine brass rim', [(.869, .242), (.885, .253), (.883, .267), (.866, .256)], gold)


def pork():
    clear()
    plate()
    sauce = material('Soy glaze', (.105, .023, .007), .21)
    skin = material('Caramel pork skin', (.13, .022, .005), .25)
    meat = material('Braised pork', (.19, .062, .028), .40)
    fat = material('Translucent fat layers', (.43, .25, .12), .31)
    green = material('Scallion green', (.052, .19, .026), .48)
    lathe('Sauce pool', [(0, .106), (.54, .106), (.60, .11), (0, .113)], sauce)
    for x, y in [(-.215, -.22), (.215, -.22), (-.215, .21), (.215, .21)]:
        rounded('Pork belly meat', (x, y, .30), (.39, .39, .32), meat, .06)
        rounded('Lower fat seam', (x, y, .26), (.40, .40, .045), fat, .025)
        rounded('Upper fat seam', (x, y, .40), (.405, .40, .041), fat, .025)
        rounded('Lacquered skin', (x, y, .49), (.415, .408, .15), skin, .055)
        for k in range(5):
            xx, yy = x + random.uniform(-.15, .15), y + random.uniform(-.15, .15)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=4, radius=random.uniform(.005, .012), location=(xx, yy, .567))
            bpy.context.object.data.materials.append(sauce)
    for k in range(4):
        pts = [(-.40 + i * .04, -.06 + math.sin(i * .27 + k) * .06 + k * .035, .59 + math.sin(i * .17) * .035) for i in range(19)]
        curve('Scallion ribbon', pts, .014, green)
    export('dongpo-pork')


def zongzi():
    clear()
    plate()
    leaf = material('Bamboo leaf', (.035, .145, .055), .39)
    vein = material('Leaf veins', (.12, .255, .065), .52)
    twine = material('Natural reed binding', (.62, .47, .22), .73)
    vertices = [(-.46, -.37, .14), (.45, -.34, .14), (.05, .49, .14), (-.035, .02, .86)]
    obj = mesh('Wrapped rice dumpling', vertices, [(0, 2, 1), (0, 1, 3), (1, 2, 3), (2, 0, 3)], leaf)
    bevel = obj.modifiers.new('Folded leaf soft edges', 'BEVEL')
    bevel.width = .065
    bevel.segments = 5
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    for face in [(0, 1, 3), (1, 2, 3), (2, 0, 3)]:
        a, b, c = [Vector(vertices[i]) for i in face]
        normal = (b - a).cross(c - a).normalized() * .003
        for i in range(1, 15):
            t = i / 16
            start = a.lerp(b, t)
            end = a.lerp(c, t)
            curve('Parallel leaf rib', [start.lerp(end, j / 10) + normal for j in range(11)], .0022, vein)
    for offset in [-.025, .025]:
        curve('Reed tie', [(-.36, -.24 + offset, .30), (.34, -.22 + offset, .30), (.24, .14 + offset, .50),
                           (-.015, .09 + offset, .85), (-.32, -.16 + offset, .38)], .011, twine, True)
    curve('Binding knot', [(-.04, -.255, .36), (-.18, -.3, .42), (-.21, -.3, .34), (-.04, -.255, .36),
                          (.12, -.29, .42), (.17, -.3, .35), (-.04, -.255, .36), (.1, -.3, .22)], .012, twine)
    export('zongzi')


def dumplings():
    clear()
    plate()
    dough = material('Warm steamed dough', (.76, .64, .43), .54)
    crease = material('Dough folds', (.70, .57, .37), .60)
    for k, (cx, cy, rotation) in enumerate([(-.3, -.25, -.15), (.3, -.22, .13), (-.25, .21, -.18), (.29, .24, .16)]):
        verts, faces = [], []
        rings, steps = 16, 36
        for row in range(rings + 1):
            theta = row / rings * math.pi
            for col in range(steps):
                phi = col / steps * math.tau
                x = .28 * math.cos(theta)
                y = .155 * math.sin(theta) * math.cos(phi)
                z = .14 + .23 * math.sin(theta) * (math.sin(phi) + 1) / 2
                verts.append((cx + x * math.cos(rotation) - y * math.sin(rotation),
                              cy + x * math.sin(rotation) + y * math.cos(rotation), z))
        for row in range(rings):
            for col in range(steps):
                a, b = row * steps + col, row * steps + (col + 1) % steps
                faces.append((a, b, b + steps, a + steps))
        mesh(f'Dumpling {k + 1}', verts, faces, dough)
        seam = []
        for i in range(49):
            t = i / 48
            x = -.275 + t * .55
            y = math.sin(t * math.pi * 12) * .023
            z = .16 + .25 * math.sin(t * math.pi)
            seam.append((cx + x * math.cos(rotation) - y * math.sin(rotation),
                         cy + x * math.sin(rotation) + y * math.cos(rotation), z))
        curve('Hand pinched pleats', seam, .020, crease)
    export('dumplings')


def mooncake():
    clear()
    plate()
    pastry = material('Honey baked crust', (.42, .19, .045), .48)
    raised = material('Golden embossed pastry', (.60, .32, .09), .46)
    verts, faces = [], []
    profile = [(0, .12), (.46, .12), (.50, .16), (.51, .36), (.47, .43), (0, .43)]
    segments = 192
    for radius, z in profile:
        for i in range(segments):
            angle = i / segments * math.tau
            r = radius * (1 + .045 * math.cos(angle * 16))
            verts.append((r * math.cos(angle), r * math.sin(angle), z))
    for row in range(len(profile) - 1):
        for i in range(segments):
            a = row * segments + i
            b = row * segments + (i + 1) % segments
            faces.append((a, b, b + segments, a + segments))
    mesh('Fluted round mooncake', verts, faces, pastry)
    for radius in [.40, .35, .12]:
        curve('Stamped concentric ring', [(radius * math.cos(i / 128 * math.tau), radius * math.sin(i / 128 * math.tau), .445) for i in range(128)], .012, raised, True)
    for petal in range(8):
        angle = petal / 8 * math.tau
        points = []
        for i in range(49):
            t = i / 48 * math.tau
            r = .235 + .087 * math.cos(t)
            a = angle + .18 * math.sin(t)
            points.append((r * math.cos(a), r * math.sin(a), .447))
        curve('Floral mold impression', points, .012, raised, True)
    curve('Central blossom', [((.059 + .019 * math.cos(i / 128 * math.tau * 5)) * math.cos(i / 128 * math.tau), (.059 + .019 * math.cos(i / 128 * math.tau * 5)) * math.sin(i / 128 * math.tau), .448) for i in range(128)], .013, raised, True)
    export('mooncake')


def terrain():
    clear()
    data = json.loads((ROOT / 'output/shiwei-shanhe-2026-09-08/terrain-input.json').read_text(encoding='utf-8'))
    mat = material('Malachite and ochre relief', (.1, .2, .15), .85, .07)
    vertex = mat.node_tree.nodes.new('ShaderNodeVertexColor')
    vertex.layer_name = 'ReliefColor'
    shader = next(node for node in mat.node_tree.nodes if node.type == 'BSDF_PRINCIPLED')
    mat.node_tree.links.new(vertex.outputs['Color'], shader.inputs['Base Color'])
    obj = mesh('China geographical relief', data['vertices'], data['faces'], mat)
    colors = obj.data.color_attributes.new(name='ReliefColor', type='FLOAT_COLOR', domain='POINT')
    for index, rgba in enumerate(data['colors']):
        colors.data[index].color = rgba
    obj['source'] = data['source']
    obj['note'] = data['note']
    river_mat = material('River silver blue', (.12, .29, .26), .38, .16)
    for points in data.get('rivers', []):
        curve('Geographic river', points, .004, river_mat)
    export('shanhe-relief')


terrain()
pork()
zongzi()
dumplings()
mooncake()
