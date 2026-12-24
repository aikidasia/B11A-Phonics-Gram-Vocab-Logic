"""Headless Blender script to build cozy stylized tabletop-diorama GLB models.

Exports:
  assets/models/cat.glb
  assets/models/props.glb
  assets/models/furniture.glb

Every mesh has UV coordinates (TEXCOORD_0), subtle vertical AO vertex colors
(COLOR_0), clean PBR materials, beveled tactile edges, and min_z = 0 grounding.
"""
import math
import os
import bpy
import bmesh
from mathutils import Vector

OUT_DIR = "/workspace/assets/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.6, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.get(name)
    if mat is not None:
        return mat
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    # Multiply Base Color by vertex color (COLOR_0) for subtle baked AO
    vcol = nodes.new("ShaderNodeVertexColor")
    vcol.layer_name = "Col"
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    mix.inputs["A"].default_value = (*color, 1.0)

    links.new(vcol.outputs["Color"], mix.inputs["B"])
    links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def finalize_mesh(obj, mat, bevel_width=0.025, bevel_segments=2, ao_low=0.82, ao_high=1.0):
    """Apply bevel, ensure UV layer + vertical AO vertex colors, assign material."""
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    if bevel_width > 0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel_width
        mod.segments = bevel_segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(30)
        bpy.ops.object.modifier_apply(modifier=mod.name)

    # Smooth shading with sharp edges preserved via normal calculation
    mesh = obj.data
    bm = bmesh.new()
    bm.from_mesh(mesh)

    # Box-projected UVs (guaranteed TEXCOORD_0)
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                loop[uv_layer].uv = (co.x, co.y)
            elif ax >= ay:
                loop[uv_layer].uv = (co.y, co.z)
            else:
                loop[uv_layer].uv = (co.x, co.z)

    # Vertical gradient AO in vertex colors (COLOR_0)
    col_layer = bm.loops.layers.color.new("Col")
    zs = [v.co.z for v in bm.verts]
    z_min = min(zs) if zs else 0.0
    z_max = max(zs) if zs else 1.0
    z_span = max(z_max - z_min, 1e-4)
    for face in bm.faces:
        for loop in face.loops:
            t = (loop.vert.co.z - z_min) / z_span
            ao = ao_low + (ao_high - ao_low) * (t ** 0.7)
            loop[col_layer] = (ao, ao, ao, 1.0)

    bm.to_mesh(mesh)
    bm.free()

    if len(mesh.materials) == 0:
        mesh.materials.append(mat)
    else:
        mesh.materials[0] = mat

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj.select_set(False)
    return obj


def add_box(name, size, loc, mat, parent=None, rot=(0, 0, 0), bevel=0.025):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finalize_mesh(obj, mat, bevel_width=bevel)
    obj.location = loc
    obj.rotation_euler = rot
    if parent:
        obj.parent = parent
    return obj


def add_cyl(name, radius, depth, loc, mat, parent=None, rot=(0, 0, 0), verts=20, bevel=0.015):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    finalize_mesh(obj, mat, bevel_width=bevel)
    obj.location = loc
    obj.rotation_euler = rot
    if parent:
        obj.parent = parent
    return obj


def add_sphere(name, radius, loc, mat, parent=None, scale=(1, 1, 1), segs=18, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=radius, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finalize_mesh(obj, mat, bevel_width=0.0)
    obj.location = loc
    if parent:
        obj.parent = parent
    return obj


def add_cone(name, r1, r2, depth, loc, mat, parent=None, rot=(0, 0, 0), verts=20, bevel=0.01):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    finalize_mesh(obj, mat, bevel_width=bevel)
    obj.location = loc
    obj.rotation_euler = rot
    if parent:
        obj.parent = parent
    return obj


def add_empty(name, loc=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(empty)
    empty.location = loc
    if parent:
        empty.parent = parent
    return empty


def export_glb(filepath):
    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format="GLB",
        export_lights=False,
        export_cameras=False,
        export_image_format="WEBP",
        export_image_quality=85,
        export_yup=True,
    )
    print(f"Exported {filepath}")


# =====================================================================
# 1. CURIOUS CAT (cat.glb)
# =====================================================================
def build_cat():
    clear_scene()
    m_ginger = make_mat("CatGinger", (0.88, 0.48, 0.22), roughness=0.72)
    m_stripe = make_mat("CatStripe", (0.66, 0.30, 0.12), roughness=0.75)
    m_cream = make_mat("CatCream", (0.97, 0.92, 0.84), roughness=0.75)
    m_pink = make_mat("CatPink", (0.94, 0.62, 0.65), roughness=0.55)
    m_eye = make_mat("CatEye", (0.08, 0.10, 0.12), roughness=0.12)
    m_glint = make_mat("CatGlint", (1.0, 1.0, 1.0), roughness=0.1, emission=(1, 1, 1), emission_strength=0.4)
    m_collar = make_mat("CatCollar", (0.78, 0.22, 0.24), roughness=0.5)
    m_bell = make_mat("CatBell", (0.95, 0.78, 0.28), roughness=0.22, metallic=0.85)

    root = add_empty("CuriousCat", (0, 0, 0))

    # Paws (grounded at z = 0)
    paw_coords = [(-0.11, 0.14, 0.055), (0.11, 0.14, 0.055), (-0.11, -0.14, 0.055), (0.11, -0.14, 0.055)]
    for i, (px, py, pz) in enumerate(paw_coords):
        add_box(f"Paw_{i}", (0.10, 0.12, 0.11), (px, py, pz), m_cream, parent=root, bevel=0.03)

    # Cozy rounded-voxel torso
    add_box("Body", (0.34, 0.44, 0.26), (0, -0.01, 0.21), m_ginger, parent=root, bevel=0.075)
    # Cream belly patch
    add_box("Belly", (0.24, 0.34, 0.10), (0, 0.01, 0.125), m_cream, parent=root, bevel=0.03)
    # Cute back stripes
    for i, sy in enumerate([-0.10, 0.0, 0.10]):
        add_box(f"BackStripe_{i}", (0.28, 0.05, 0.05), (0, sy, 0.33), m_stripe, parent=root, bevel=0.015)

    # Collar & brass bell
    add_cyl("Collar", 0.135, 0.05, (0, 0.15, 0.33), m_collar, parent=root, rot=(math.radians(20), 0, 0), bevel=0.01)
    add_sphere("Bell", 0.042, (0, 0.265, 0.295), m_bell, parent=root)

    # Articulated HeadPivot at neck joint
    head = add_empty("HeadPivot", (0, 0.17, 0.36), parent=root)
    add_box("Head", (0.34, 0.30, 0.28), (0, 0.03, 0.12), m_ginger, parent=head, bevel=0.075)
    # Cheeks / muzzle
    add_box("Muzzle", (0.18, 0.09, 0.10), (0, 0.17, 0.075), m_cream, parent=head, bevel=0.03)
    add_sphere("Nose", 0.024, (0, 0.215, 0.098), m_pink, parent=head, scale=(1.2, 0.8, 0.9))

    # Eyes + catchlights
    for side, ex in [("L", -0.085), ("R", 0.085)]:
        add_sphere(f"Eye_{side}", 0.034, (ex, 0.17, 0.135), m_eye, parent=head)
        add_sphere(f"Glint_{side}", 0.012, (ex + 0.012, 0.198, 0.148), m_glint, parent=head)

    # Pointy cute ears
    for side, ex, rz in [("L", -0.11, 0.18), ("R", 0.11, -0.18)]:
        add_cone(f"Ear_{side}", 0.075, 0.012, 0.14, (ex, 0.03, 0.29), m_ginger, parent=head, rot=(0, rz, 0), verts=4, bevel=0.015)
        add_cone(f"InnerEar_{side}", 0.045, 0.008, 0.09, (ex, 0.052, 0.285), m_pink, parent=head, rot=(0, rz, 0), verts=4, bevel=0.008)

    # Forehead stripes
    add_box("ForeheadStripe", (0.04, 0.06, 0.04), (0, 0.16, 0.23), m_stripe, parent=head, bevel=0.01)

    # Articulated TailPivot at rear of body
    tail = add_empty("TailPivot", (0, -0.22, 0.26), parent=root)
    add_box("TailBase", (0.075, 0.075, 0.22), (0, -0.04, 0.09), m_ginger, parent=tail, rot=(math.radians(-24), 0, 0), bevel=0.025)
    add_box("TailTip", (0.072, 0.072, 0.18), (0, -0.10, 0.26), m_cream, parent=tail, rot=(math.radians(-6), 0, 0), bevel=0.025)

    export_glb(os.path.join(OUT_DIR, "cat.glb"))


# =====================================================================
# 2. INTERACTIVE TREASURE PROPS (props.glb)
# =====================================================================
def build_props():
    clear_scene()
    m_gold = make_mat("PropGold", (0.95, 0.76, 0.24), roughness=0.22, metallic=0.88)
    m_gold_dark = make_mat("PropGoldDark", (0.76, 0.56, 0.16), roughness=0.30, metallic=0.85)
    m_yarn = make_mat("PropYarn", (0.92, 0.42, 0.46), roughness=0.85)
    m_yarn_light = make_mat("PropYarnLight", (0.97, 0.58, 0.60), roughness=0.88)
    m_ceramic = make_mat("PropCeramic", (0.96, 0.94, 0.88), roughness=0.18)
    m_sage = make_mat("PropSage", (0.45, 0.66, 0.52), roughness=0.25)
    m_tea = make_mat("PropTea", (0.58, 0.30, 0.10), roughness=0.08)
    m_walnut = make_mat("PropWalnut", (0.38, 0.22, 0.13), roughness=0.45)

    # --- GoldenKey (grounded at z = 0) ---
    key_root = add_empty("GoldenKey", (0, 0, 0))
    # Laying nicely upright at a slight readable angle on a tiny velvet cushion/stand or flat-elevated
    add_cyl("KeyBowOuter", 0.13, 0.055, (-0.17, 0, 0.065), m_gold, parent=key_root, bevel=0.012)
    add_cyl("KeyBowCenter", 0.06, 0.065, (-0.17, 0, 0.065), m_gold_dark, parent=key_root, bevel=0.008)
    add_box("KeyShaft", (0.34, 0.055, 0.055), (0.08, 0, 0.065), m_gold, parent=key_root, bevel=0.015)
    add_box("KeyTooth1", (0.045, 0.10, 0.05), (0.16, 0.065, 0.065), m_gold, parent=key_root, bevel=0.01)
    add_box("KeyTooth2", (0.045, 0.08, 0.05), (0.23, 0.055, 0.065), m_gold, parent=key_root, bevel=0.01)
    # Little ruby/gold collar ring
    add_cyl("KeyCollar", 0.045, 0.05, (-0.02, 0, 0.065), m_gold_dark, parent=key_root, rot=(0, math.radians(90), 0), bevel=0.008)

    # --- YarnBall (grounded at z = 0) ---
    yarn_root = add_empty("YarnBall", (0, 0, 0))
    add_sphere("YarnCore", 0.185, (0, 0, 0.185), m_yarn, parent=yarn_root, segs=20, rings=14)
    # Knitted wrap bands (torus-like flattened rings via cylinders/boxes)
    for i, rot in enumerate([(0.4, 0.2, 0.0), (-0.5, 0.7, 0.4), (0.8, -0.4, 0.9)]):
        add_cyl(f"YarnBand_{i}", 0.195, 0.055, (0, 0, 0.185), m_yarn_light if i % 2 == 0 else m_yarn, parent=yarn_root, rot=rot, verts=22, bevel=0.015)
    # Loose yarn tail resting on floor
    add_box("YarnTail1", (0.18, 0.035, 0.035), (0.20, 0.08, 0.022), m_yarn_light, parent=yarn_root, rot=(0, 0, 0.4), bevel=0.012)
    add_box("YarnTail2", (0.14, 0.032, 0.032), (0.31, 0.04, 0.020), m_yarn, parent=yarn_root, rot=(0, 0, -0.5), bevel=0.012)

    # --- Teacup (grounded at z = 0) ---
    cup_root = add_empty("Teacup", (0, 0, 0))
    add_cyl("Saucer", 0.21, 0.035, (0, 0, 0.018), m_ceramic, parent=cup_root, verts=24, bevel=0.01)
    add_cyl("SaucerRim", 0.215, 0.018, (0, 0, 0.032), m_sage, parent=cup_root, verts=24, bevel=0.005)
    add_cone("CupBody", 0.105, 0.145, 0.20, (0, 0, 0.135), m_ceramic, parent=cup_root, verts=24, bevel=0.012)
    add_cyl("CupStripe", 0.142, 0.032, (0, 0, 0.215), m_sage, parent=cup_root, verts=24, bevel=0.005)
    add_cyl("TeaLiquid", 0.125, 0.02, (0, 0, 0.212), m_tea, parent=cup_root, verts=20, bevel=0.004)
    # Handle
    add_box("CupHandleTop", (0.09, 0.03, 0.028), (0.15, 0, 0.185), m_ceramic, parent=cup_root, bevel=0.008)
    add_box("CupHandleSide", (0.028, 0.03, 0.10), (0.19, 0, 0.145), m_ceramic, parent=cup_root, bevel=0.008)
    add_box("CupHandleBot", (0.08, 0.03, 0.028), (0.15, 0, 0.105), m_ceramic, parent=cup_root, bevel=0.008)

    # --- MusicBox (grounded at z = 0) ---
    box_root = add_empty("MusicBox", (0, 0, 0))
    add_box("MBoxBase", (0.34, 0.26, 0.22), (0, 0, 0.115), m_walnut, parent=box_root, bevel=0.022)
    add_box("MBoxLid", (0.36, 0.28, 0.055), (0, 0, 0.245), m_walnut, parent=box_root, bevel=0.018)
    add_box("MBoxClasp", (0.07, 0.03, 0.06), (0, 0.138, 0.215), m_gold, parent=box_root, bevel=0.008)
    add_cyl("MBoxCrest", 0.065, 0.02, (0, 0, 0.28), m_gold, parent=box_root, verts=16, bevel=0.005)
    # Wind-up key on side
    add_cyl("MBoxKeyStem", 0.018, 0.08, (0.20, 0, 0.12), m_gold, parent=box_root, rot=(0, math.radians(90), 0), bevel=0.004)
    add_box("MBoxKeyWing", (0.022, 0.11, 0.06), (0.24, 0, 0.12), m_gold, parent=box_root, bevel=0.008)

    export_glb(os.path.join(OUT_DIR, "props.glb"))


# =====================================================================
# 3. FURNITURE & LANDMARKS (furniture.glb)
# =====================================================================
def build_furniture():
    clear_scene()
    m_oak = make_mat("FurnOak", (0.72, 0.48, 0.28), roughness=0.58)
    m_oak_dark = make_mat("FurnOakDark", (0.50, 0.31, 0.17), roughness=0.62)
    m_walnut = make_mat("FurnWalnut", (0.34, 0.20, 0.12), roughness=0.55)
    m_brass = make_mat("FurnBrass", (0.88, 0.70, 0.28), roughness=0.26, metallic=0.84)
    m_shade = make_mat("FurnLampShade", (0.98, 0.92, 0.78), roughness=0.65, emission=(1.0, 0.78, 0.42), emission_strength=0.15)
    m_bulb = make_mat("FurnLampBulb", (1.0, 0.92, 0.68), roughness=0.2, emission=(1.0, 0.85, 0.45), emission_strength=1.4)
    m_cushion = make_mat("FurnCushion", (0.42, 0.64, 0.52), roughness=0.88)
    m_cushion_piping = make_mat("FurnPiping", (0.94, 0.88, 0.74), roughness=0.82)
    m_book_colors = [
        make_mat("BookRed", (0.76, 0.26, 0.24), roughness=0.72),
        make_mat("BookBlue", (0.26, 0.46, 0.68), roughness=0.72),
        make_mat("BookMustard", (0.86, 0.68, 0.24), roughness=0.72),
        make_mat("BookTeal", (0.26, 0.60, 0.56), roughness=0.72),
        make_mat("BookPlum", (0.56, 0.34, 0.54), roughness=0.72),
    ]
    m_pot = make_mat("PlantPot", (0.78, 0.42, 0.28), roughness=0.68)
    m_leaf = make_mat("PlantLeaf", (0.32, 0.62, 0.34), roughness=0.70)

    # --- OakTable (W=2.0, D=1.25, H=1.02) ---
    table = add_empty("OakTable", (0, 0, 0))
    add_box("TableTop", (2.0, 1.25, 0.12), (0, 0, 0.96), m_oak, parent=table, bevel=0.03)
    add_box("TableApron", (1.74, 1.00, 0.10), (0, 0, 0.86), m_oak_dark, parent=table, bevel=0.02)
    for i, (lx, ly) in enumerate([(-0.84, -0.48), (0.84, -0.48), (-0.84, 0.48), (0.84, 0.48)]):
        add_box(f"TableLeg_{i}", (0.12, 0.12, 0.90), (lx, ly, 0.45), m_oak_dark, parent=table, bevel=0.022)

    # --- TableLamp (W=0.48, H=0.95) ---
    lamp = add_empty("TableLamp", (0, 0, 0))
    add_cyl("LampFoot", 0.17, 0.06, (0, 0, 0.03), m_brass, parent=lamp, verts=20, bevel=0.012)
    add_cyl("LampStem", 0.045, 0.46, (0, 0, 0.28), m_brass, parent=lamp, verts=16, bevel=0.008)
    add_sphere("LampOrb", 0.085, (0, 0, 0.22), m_brass, parent=lamp)
    # Lampshade (named LampShade so runtime can animate emissiveIntensity at night)
    add_cone("LampShade", 0.25, 0.14, 0.38, (0, 0, 0.68), m_shade, parent=lamp, verts=22, bevel=0.015)
    add_sphere("LampGlow", 0.08, (0, 0, 0.56), m_bulb, parent=lamp)

    # --- Bookshelf (W=1.55, D=0.52, H=1.72) ---
    shelf = add_empty("Bookshelf", (0, 0, 0))
    # Left, right, back, top, bottom panels
    add_box("ShelfSideL", (0.09, 0.52, 1.72), (-0.73, 0, 0.86), m_oak, parent=shelf, bevel=0.02)
    add_box("ShelfSideR", (0.09, 0.52, 1.72), (0.73, 0, 0.86), m_oak, parent=shelf, bevel=0.02)
    add_box("ShelfBack", (1.46, 0.05, 1.68), (0, -0.23, 0.86), m_oak_dark, parent=shelf, bevel=0.01)
    for idx, sz in enumerate([0.08, 0.60, 1.12, 1.67]):
        add_box(f"ShelfPlank_{idx}", (1.55, 0.52, 0.08), (0, 0, sz), m_oak, parent=shelf, bevel=0.018)
    # Cozy rows of colorful books
    shelf_rows = [
        (0.12, [(-0.56, 0.10, 0.36, 0), (-0.44, 0.11, 0.40, 1), (-0.31, 0.09, 0.34, 2), (-0.19, 0.11, 0.38, 3), (0.36, 0.10, 0.37, 4), (0.48, 0.11, 0.41, 0)]),
        (0.64, [(-0.52, 0.11, 0.38, 2), (-0.39, 0.10, 0.34, 4), (-0.27, 0.10, 0.40, 1), (0.12, 0.11, 0.36, 0), (0.25, 0.10, 0.39, 3), (0.40, 0.11, 0.35, 2)]),
        (1.16, [(-0.54, 0.10, 0.35, 3), (-0.42, 0.10, 0.39, 0), (-0.28, 0.12, 0.36, 1), (0.24, 0.10, 0.38, 4), (0.37, 0.11, 0.34, 2)]),
    ]
    b_idx = 0
    for base_z, items in shelf_rows:
        for bx, bw, bh, c_idx in items:
            add_box(f"Book_{b_idx}", (bw, 0.32, bh), (bx, 0.02, base_z + bh * 0.5), m_book_colors[c_idx], parent=shelf, bevel=0.012)
            b_idx += 1
    # Tiny potted plant on top-right of bookshelf
    add_cone("Pot", 0.09, 0.12, 0.16, (0.46, 0.02, 1.79), m_pot, parent=shelf, verts=16, bevel=0.01)
    for k, (lx, ly, lz) in enumerate([(0.46, 0.02, 1.93), (0.40, 0.06, 1.90), (0.52, -0.02, 1.90)]):
        add_sphere(f"Leaf_{k}", 0.075, (lx, ly, lz), m_leaf, parent=shelf, scale=(1.0, 1.0, 1.25))

    # --- Cushion (W=1.02, D=1.02, H=0.25) ---
    cushion = add_empty("Cushion", (0, 0, 0))
    add_box("CushionBody", (1.02, 1.02, 0.24), (0, 0, 0.12), m_cushion, parent=cushion, bevel=0.09)
    add_box("CushionPiping", (1.05, 1.05, 0.045), (0, 0, 0.12), m_cushion_piping, parent=cushion, bevel=0.018)
    add_cyl("CushionButton", 0.07, 0.04, (0, 0, 0.235), m_cushion_piping, parent=cushion, verts=16, bevel=0.01)

    # --- WoodenBridge (W=2.1, D=1.05, H=0.58) ---
    bridge = add_empty("WoodenBridge", (0, 0, 0))
    # Arched deck made of 9 wooden planks
    num_planks = 9
    for i in range(num_planks):
        t = (i / (num_planks - 1)) * 2.0 - 1.0  # -1 to 1
        px = t * 0.92
        pz = 0.07 + (1.0 - t * t) * 0.34
        slope = -2.0 * t * 0.34 / 0.92
        pitch = -math.atan(slope)
        add_box(f"BridgePlank_{i}", (0.22, 0.98, 0.075), (px, 0, pz), m_oak if i % 2 == 0 else m_oak_dark, parent=bridge, rot=(0, pitch, 0), bevel=0.016)
    # 6 railing posts (3 per side) + curved-feel handrail segments
    for side_idx, sy in enumerate([-0.46, 0.46]):
        post_pts = [(-0.86, 0.08), (0.0, 0.41), (0.86, 0.08)]
        for p_idx, (px, base_z) in enumerate(post_pts):
            add_box(f"BridgePost_{side_idx}_{p_idx}", (0.085, 0.085, 0.42), (px, sy, base_z + 0.20), m_oak_dark, parent=bridge, bevel=0.015)
        # Left & right sloped rails
        add_box(f"BridgeRailL_{side_idx}", (0.94, 0.065, 0.065), (-0.43, sy, 0.42), m_oak, parent=bridge, rot=(0, -0.35, 0), bevel=0.014)
        add_box(f"BridgeRailR_{side_idx}", (0.94, 0.065, 0.065), (0.43, sy, 0.42), m_oak, parent=bridge, rot=(0, 0.35, 0), bevel=0.014)

    # --- TreasureChest (W=0.98, D=0.66, H=0.72, open lid!) ---
    chest = add_empty("TreasureChest", (0, 0, 0))
    # Hollow box: bottom + 4 walls so props clearly sit INSIDE!
    add_box("ChestFloor", (0.94, 0.62, 0.07), (0, 0, 0.035), m_walnut, parent=chest, bevel=0.012)
    add_box("ChestFront", (0.96, 0.07, 0.44), (0, 0.295, 0.22), m_walnut, parent=chest, bevel=0.015)
    add_box("ChestBack", (0.96, 0.07, 0.44), (0, -0.295, 0.22), m_walnut, parent=chest, bevel=0.015)
    add_box("ChestLeft", (0.07, 0.64, 0.44), (-0.455, 0, 0.22), m_walnut, parent=chest, bevel=0.015)
    add_box("ChestRight", (0.07, 0.64, 0.44), (0.455, 0, 0.22), m_walnut, parent=chest, bevel=0.015)
    # Brass bands & lock plate
    for bx in [-0.30, 0.30]:
        add_box(f"ChestBand_{bx}", (0.07, 0.68, 0.45), (bx, 0, 0.225), m_brass, parent=chest, bevel=0.01)
    add_box("ChestLock", (0.13, 0.04, 0.14), (0, 0.335, 0.32), m_brass, parent=chest, bevel=0.01)
    # Open hinged lid tilted back upward at ~68 degrees
    lid = add_empty("ChestLidPivot", (0, -0.31, 0.44), parent=chest)
    lid.rotation_euler = (math.radians(68), 0, 0)
    add_box("ChestLidPanel", (0.98, 0.66, 0.11), (0, 0.31, 0.055), m_walnut, parent=lid, bevel=0.025)
    for bx in [-0.30, 0.30]:
        add_box(f"ChestLidBand_{bx}", (0.07, 0.68, 0.12), (bx, 0.31, 0.058), m_brass, parent=lid, bevel=0.01)

    export_glb(os.path.join(OUT_DIR, "furniture.glb"))


if __name__ == "__main__":
    build_cat()
    build_props()
    build_furniture()
    print("All GLB models built successfully.")
