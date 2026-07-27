#!/usr/bin/env python3
"""烘焙中国地形瓦片"""
import os
import math
import json
import time
import urllib.request
import numpy as np
from PIL import Image

# 配置
BOUNDS = (73, 54, 135, 18)  # west, north, east, south
ZOOM_RANGE = (3, 7)
TILE_SIZE = 256
OUTPUT_DIR = "public/tiles/relief"
DEM_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
MAX_RETRIES = 3
RETRY_DELAY = 2

# 着色参数
WATER_COLOR = (235, 222, 196)  # 纸色底


def lonlat_to_tile(lon, lat, z):
    """经纬度转瓦片坐标"""
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def decode_dem(img_data):
    """解码 Terrarium DEM"""
    img = Image.open(img_data).convert("RGB")
    arr = np.array(img, dtype=np.float64)
    elevation = arr[:, :, 0] * 256 + arr[:, :, 1] + arr[:, :, 2] / 256 - 32768
    return elevation


def colorize(elevation):
    """高程着色：低绿→中黄褐→高灰白"""
    h, w = elevation.shape
    result = np.zeros((h, w, 3), dtype=np.uint8)

    # 分段插值
    # < 200m: 绿色系
    # 200-1000m: 黄褐色系
    # 1000-3000m: 灰褐色系
    # > 3000m: 灰白色系
    for i in range(h):
        for j in range(w):
            e = elevation[i, j]
            if e < 0:  # 海洋
                result[i, j] = WATER_COLOR
            elif e < 200:
                t = e / 200
                r = int(180 + (200 - 180) * t)
                g = int(200 + (190 - 200) * t)
                b = int(150 + (140 - 150) * t)
                result[i, j] = (r, g, b)
            elif e < 1000:
                t = (e - 200) / 800
                r = int(200 + (180 - 200) * t)
                g = int(190 + (160 - 190) * t)
                b = int(140 + (120 - 140) * t)
                result[i, j] = (r, g, b)
            elif e < 3000:
                t = (e - 1000) / 2000
                r = int(180 + (160 - 180) * t)
                g = int(160 + (140 - 160) * t)
                b = int(120 + (110 - 120) * t)
                result[i, j] = (r, g, b)
            else:
                t = min((e - 3000) / 2000, 1.0)
                r = int(160 + (200 - 160) * t)
                g = int(140 + (190 - 140) * t)
                b = int(110 + (180 - 110) * t)
                result[i, j] = (r, g, b)

    return result


def hillshade(elevation, azimuth=315, altitude=48):
    """山体阴影"""
    x, y = np.gradient(elevation)
    slope = np.pi / 2 - np.arctan(np.sqrt(x * x + y * y))
    aspect = np.arctan2(-x, y)

    azimuth_rad = azimuth * np.pi / 180
    altitude_rad = altitude * np.pi / 180

    shaded = np.sin(altitude_rad) * np.sin(slope) + \
             np.cos(altitude_rad) * np.cos(slope) * \
             np.cos(azimuth_rad - aspect)

    return (shaded * 255).astype(np.uint8)


def download_tile(z, x, y):
    """下载单个 DEM 瓦片，支持重试"""
    url = DEM_URL.format(z=z, x=x, y=y)
    for attempt in range(MAX_RETRIES):
        try:
            req = urllib.request.Request(url, headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
            })
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.read()
        except Exception as e:
            if attempt < MAX_RETRIES - 1:
                time.sleep(RETRY_DELAY)
            else:
                raise


def process_tile(z, x, y):
    """处理单个瓦片"""
    output_path = os.path.join(OUTPUT_DIR, str(z), str(x), f"{y}.webp")
    if os.path.exists(output_path):
        return True

    try:
        data = download_tile(z, x, y)
        import io
        elevation = decode_dem(io.BytesIO(data))
        colored = colorize(elevation)
        shade = hillshade(elevation)

        # 合成阴影
        shade_3d = np.stack([shade, shade, shade], axis=2)
        result = (colored.astype(np.float64) * shade_3d.astype(np.float64) / 255).astype(np.uint8)

        # 保存
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        img = Image.fromarray(result)
        img.save(output_path, "WEBP", quality=88)
        return True
    except Exception as e:
        print(f"  [ERROR] z{z}/{x}/{y}: {e}")
        return False


def main():
    print("=== 烘焙中国地形瓦片 ===")
    print(f"Bounds: {BOUNDS}")
    print(f"Zoom: {ZOOM_RANGE[0]}-{ZOOM_RANGE[1]}")

    total_planned = 0
    total_actual = 0
    all_ok = True

    for z in range(ZOOM_RANGE[0], ZOOM_RANGE[1] + 1):
        x1, y1 = lonlat_to_tile(BOUNDS[0], BOUNDS[1], z)
        x2, y2 = lonlat_to_tile(BOUNDS[2], BOUNDS[3], z)

        planned = (x2 - x1 + 1) * (y2 - y1 + 1)
        total_planned += planned
        actual = 0

        print(f"\nz{z}: {planned} tiles to process")

        for x in range(x1, x2 + 1):
            for y in range(y1, y2 + 1):
                if process_tile(z, x, y):
                    actual += 1
                    total_actual += 1
                print(f"  z{z}/{x}/{y} done ({actual}/{planned})", end="\r")

        print(f"\nz{z}: {actual}/{planned} completed")
        if actual != planned:
            all_ok = False

    print(f"\n=== 完成 ===")
    print(f"计划: {total_planned} 张")
    print(f"实际: {total_actual} 张")

    if not all_ok:
        print("[FAIL] 部分瓦片下载失败")
        return 1

    print("[OK] 全部完成")
    return 0


if __name__ == "__main__":
    exit(main())
