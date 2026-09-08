"""Build a compact, reproducible relief mesh input from the existing DEM cache.

No downloads and no edits to the production raster tiles. Coordinates use a
simple exhibition projection; heights are deliberately exaggerated for reading.
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/shiwei-shanhe-2026-09-08'
WEST, EAST, SOUTH, NORTH = 73, 135, 18, 54
COLS, ROWS = 241, 161
ZOOM = 5


def pixel(lng, lat):
    return ((lng - WEST) / (EAST - WEST) * (COLS - 1),
            (NORTH - lat) / (NORTH - SOUTH) * (ROWS - 1))


def main():
    atlas = json.loads((ROOT / 'public/map/china-atlas-lines.geojson').read_text(encoding='utf-8'))
    mask = Image.new('L', (COLS, ROWS), 0)
    for feature in atlas['features']:
        if feature.get('properties', {}).get('kind') != 'boundary':
            continue
        geometry = feature['geometry']
        polygons = [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates']
        for rings in polygons:
            # Draw holes into a separate mask so adjacent provinces stay intact.
            part = Image.new('L', mask.size, 0)
            draw = ImageDraw.Draw(part)
            for index, ring in enumerate(rings):
                draw.polygon([pixel(*coord[:2]) for coord in ring], fill=0 if index else 255)
            mask = Image.fromarray(np.maximum(np.asarray(mask), np.asarray(part)))
    land = np.asarray(mask) > 0
    elevations = np.zeros((ROWS, COLS), dtype=np.float32)
    cache = {}
    missing = set()
    for row in range(ROWS):
        lat = NORTH - row / (ROWS - 1) * (NORTH - SOUTH)
        world_y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * (2 ** ZOOM)
        for col in range(COLS):
            if not land[row, col]:
                continue
            lng = WEST + col / (COLS - 1) * (EAST - WEST)
            world_x = (lng + 180) / 360 * (2 ** ZOOM)
            tx, ty = int(world_x), int(world_y)
            key = (tx, ty)
            if key not in cache:
                path = ROOT / f'.tmp/dem-cache/{ZOOM}/{tx}/{ty}.png'
                if not path.exists():
                    missing.add(str(path))
                    continue
                rgb = np.asarray(Image.open(path).convert('RGB'), dtype=np.float32)
                cache[key] = rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768
            px = min(255, int((world_x - tx) * 256))
            py = min(255, int((world_y - ty) * 256))
            elevations[row, col] = max(0, float(cache[key][py, px]))
    if missing:
        raise RuntimeError('Missing cached DEM inputs:\n' + '\n'.join(sorted(missing)))

    vertices, faces, colors, vertex_ids = [], [], [], {}
    for row in range(ROWS):
        for col in range(COLS):
            if not land[row, col]:
                continue
            lng = WEST + col / (COLS - 1) * (EAST - WEST)
            lat = NORTH - row / (ROWS - 1) * (NORTH - SOUTH)
            height = float(elevations[row, col])
            vertex_ids[(row, col)] = len(vertices)
            vertices.append([round((lng - 104) * .145, 5), round((lat - 36) * .18, 5), round(.05 + height / 6900, 5)])
            t = min(1, height / 6000)
            # Linear RGB values: dark malachite valleys, muted ochre ridges.
            colors.append([round(.018 + t * .070, 4), round(.070 + t * .035, 4), round(.050 - t * .012, 4), 1])
    for row in range(ROWS - 1):
        for col in range(COLS - 1):
            quad = [vertex_ids.get(p) for p in [(row, col), (row + 1, col), (row + 1, col + 1), (row, col + 1)]]
            for indices in [(0, 1, 2), (0, 2, 3)]:
                triangle = [quad[i] for i in indices]
                if all(v is not None for v in triangle):
                    faces.append(triangle)

    # Close only shoreline / boundary edges, leaving the original mesh intact.
    edges = {}
    for face in faces:
        for a, b in zip(face, face[1:] + face[:1]):
            key = tuple(sorted((a, b)))
            edges[key] = edges.get(key, 0) + 1
    lower = {}
    for (a, b), count in edges.items():
        if count != 1:
            continue
        for index in (a, b):
            if index not in lower:
                lower[index] = len(vertices)
                vertices.append([vertices[index][0], vertices[index][1], -.11])
                colors.append([.075, .11, .075, 1])
        faces.append([a, lower[a], lower[b], b])
    OUT.mkdir(parents=True, exist_ok=True)
    rivers = []
    for feature in atlas['features']:
        if feature.get('properties', {}).get('kind') != 'river':
            continue
        segments = feature['geometry']['coordinates']
        if feature['geometry']['type'] == 'LineString':
            segments = [segments]
        for segment in segments:
            current = []
            for lng, lat, *_ in segment:
                px, py = pixel(lng, lat)
                row, col = round(py), round(px)
                if not (0 <= row < ROWS and 0 <= col < COLS) or not land[row, col]:
                    if len(current) > 1:
                        rivers.append(current)
                    current = []
                    continue
                height = float(elevations[row, col]) / 6900 + .072
                point = [round((lng - 104) * .145, 5), round((lat - 36) * .18, 5), round(height, 5)]
                if not current or math.hypot(point[0] - current[-1][0], point[1] - current[-1][1]) >= .028:
                    current.append(point)
            if len(current) > 1:
                rivers.append(current)
    payload = {'vertices': vertices, 'faces': faces, 'colors': colors, 'rivers': rivers,
               'source': 'Cached AWS Terrain Tiles Terrarium DEM + project geoBoundaries atlas',
               'projection': {'center': [104, 36], 'xPerDegree': .145, 'zPerDegree': .18, 'heightDivisor': 6900},
               'note': 'Exhibition relief with exaggerated elevation; not a historical boundary reconstruction.'}
    (OUT / 'terrain-input.json').write_text(json.dumps(payload, separators=(',', ':')), encoding='utf-8')
    print(f'TERRAIN_INPUT_OK vertices={len(vertices)} faces={len(faces)} cached_tiles={len(cache)}')


if __name__ == '__main__':
    main()
