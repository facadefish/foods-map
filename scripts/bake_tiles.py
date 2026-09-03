#!/usr/bin/env python3
"""烘焙中国地形瓦片（磁盘缓存 + 并发 + 断点续跑）"""
import argparse
import io
import math
import os
import threading
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

import numpy as np
from PIL import Image

# 配置
BOUNDS = (73, 54, 135, 18)  # west, north, east, south
ZOOM_RANGE = (3, 7)
TILE_SIZE = 256
OUTPUT_DIR = "public/tiles/relief"
DEM_CACHE_DIR = ".tmp/dem-cache"
DEM_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
MAX_RETRIES = 3
RETRY_DELAY = 2
WORKERS = 6

# 水墨着色参数（任务书拍板规格）
PAPER_COLOR = (244, 238, 228)   # #F4EEE4 陆地纸色平铺
INK_COLOR = (47, 42, 40)        # #2F2A28 淡墨
SEA_COLOR = (221, 226, 221)     # #DDE2DD 海面平色
INK_MAX = 0.28                  # 最陡处墨混合上限
HIGH_ALTITUDE = 3000            # 高于此海拔墨色减半
FLAT_BASELINE = math.sin(math.radians(48)) * 255  # 平地 hillshade 基准值（与 altitude=48 对应）

_mem_cache = {}
_mem_lock = threading.Lock()
_file_locks = {}
_file_locks_guard = threading.Lock()
_stats_lock = threading.Lock()
_stats = {"downloaded": 0, "cache_hit": 0}


def _file_lock(key):
    with _file_locks_guard:
        lock = _file_locks.get(key)
        if lock is None:
            lock = threading.Lock()
            _file_locks[key] = lock
        return lock


def lonlat_to_tile(lon, lat, z):
    """经纬度转瓦片坐标"""
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def decode_dem(img_data):
    """解码 Terrarium DEM"""
    img = Image.open(img_data).convert("RGB")
    arr = np.array(img, dtype=np.float32)
    elevation = arr[:, :, 0] * 256 + arr[:, :, 1] + arr[:, :, 2] / 256 - 32768
    return elevation


def inkwash(elevation, shade):
    """水墨着色：陆地纸色平铺，山体仅由 hillshade 阴影混入淡墨，海面平色"""
    h, w = elevation.shape
    # 仅比平地更暗的坡面吃墨；最陡处（shade=0）混合到 INK_MAX
    darkness = np.clip(FLAT_BASELINE - shade.astype(np.float64), 0, None)
    alpha = INK_MAX * np.clip(darkness / FLAT_BASELINE, 0, 1)
    alpha[elevation > HIGH_ALTITUDE] *= 0.5  # 高海拔墨色减半

    paper = np.asarray(PAPER_COLOR, dtype=np.float64)
    ink = np.asarray(INK_COLOR, dtype=np.float64)
    a = alpha[:, :, None]
    result = paper * (1 - a) + ink * a
    result[elevation < 0] = SEA_COLOR  # 海面平色，不画波纹
    return result.astype(np.uint8)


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
        except Exception:
            if attempt < MAX_RETRIES - 1:
                time.sleep(RETRY_DELAY)
            else:
                raise


def dem_cache_path(z, x, y):
    return os.path.join(DEM_CACHE_DIR, str(z), str(x), f"{y}.png")


def ensure_dem_file(z, x, y):
    """确保 DEM 原始字节在磁盘缓存里；命中则零下载。同 key 加锁 + 原子写入，中断安全。"""
    path = dem_cache_path(z, x, y)
    if os.path.exists(path):
        with _stats_lock:
            _stats["cache_hit"] += 1
        return path
    with _file_lock((z, x, y)):
        if os.path.exists(path):  # 等待期间其他线程已写好
            with _stats_lock:
                _stats["cache_hit"] += 1
            return path
        data = download_tile(z, x, y)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        tmp = f"{path}.tmp-{threading.get_ident()}"
        with open(tmp, "wb") as f:
            f.write(data)
        os.replace(tmp, path)
        with _stats_lock:
            _stats["downloaded"] += 1
        return path


def load_dem(z, x, y):
    """加载一个 DEM 高程阵列（内存缓存 + 磁盘缓存），供相邻像素参与梯度计算"""
    n = 2 ** z
    key = (z, x % n, max(0, min(n - 1, y)))
    with _mem_lock:
        hit = _mem_cache.get(key)
    if hit is not None:
        return hit
    path = ensure_dem_file(*key)
    with open(path, "rb") as f:
        elevation = decode_dem(io.BytesIO(f.read()))
    with _mem_lock:
        _mem_cache[key] = elevation
    return elevation


def padded_dem(z, x, y):
    """用 3x3 DEM 邻域拼出带一瓦片边界的高程阵列"""
    n = 2 ** z
    rows = []
    for dy in (-1, 0, 1):
        row = [load_dem(z, (x + dx) % n, max(0, min(n - 1, y + dy))) for dx in (-1, 0, 1)]
        rows.append(np.concatenate(row, axis=1))
    return np.concatenate(rows, axis=0)


def process_tile(z, x, y, force=False):
    """处理单个瓦片；已存在且有效则跳过（断点续跑）"""
    output_path = os.path.join(OUTPUT_DIR, str(z), str(x), f"{y}.webp")
    if os.path.exists(output_path) and not force:
        try:
            with Image.open(output_path) as existing:
                existing.verify()
            with Image.open(output_path) as existing:
                if existing.format == "WEBP" and existing.size == (256, 256):
                    return "skipped"
        except Exception:
            pass
        print(f"  [WARN] 损坏瓦片将重新生成: z{z}/{x}/{y}")

    elevation = padded_dem(z, x, y)
    center = (slice(TILE_SIZE, TILE_SIZE * 2), slice(TILE_SIZE, TILE_SIZE * 2))
    shade = hillshade(elevation)[center]
    result = inkwash(elevation[center], shade)

    # 原子保存，防中断留下半个文件
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    tmp = f"{output_path}.tmp-{threading.get_ident()}"
    Image.fromarray(result).save(tmp, "WEBP", quality=88)
    os.replace(tmp, output_path)
    return "baked"


def planned_tiles(z):
    x1, y1 = lonlat_to_tile(BOUNDS[0], BOUNDS[1], z)
    x2, y2 = lonlat_to_tile(BOUNDS[2], BOUNDS[3], z)
    return [(z, x, y) for x in range(x1, x2 + 1) for y in range(y1, y2 + 1)]


def main():
    parser = argparse.ArgumentParser(description="烘焙中国地形瓦片")
    parser.add_argument("--force", action="store_true", help="忽略现有有效瓦片，强制重烘全部目标瓦片")
    parser.add_argument("--zmin", type=int, default=ZOOM_RANGE[0], help="最小缩放级（含）")
    parser.add_argument("--zmax", type=int, default=ZOOM_RANGE[1], help="最大缩放级（含）")
    args = parser.parse_args()
    print("=== 烘焙中国地形瓦片 ===")
    print(f"Bounds: {BOUNDS}")
    print(f"Zoom: {args.zmin}-{args.zmax}")
    print(f"Workers: {WORKERS}")
    print(f"DEM disk cache: {DEM_CACHE_DIR}")
    print(f"Mode: {'force rebuild' if args.force else 'repair invalid only'}")

    total_planned = 0
    total_actual = 0
    all_ok = True

    for z in range(args.zmin, args.zmax + 1):
        with _mem_lock:
            _mem_cache.clear()
        tiles = planned_tiles(z)
        planned = len(tiles)
        total_planned += planned
        done = 0
        failed = []

        print(f"\nz{z}: {planned} tiles to process")

        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            futures = {pool.submit(process_tile, tz, tx, ty, args.force): (tz, tx, ty)
                       for tz, tx, ty in tiles}
            for fut in as_completed(futures):
                tz, tx, ty = futures[fut]
                try:
                    fut.result()
                    done += 1
                except Exception as e:
                    failed.append((tz, tx, ty, e))
                    print(f"\n  [ERROR] z{tz}/{tx}/{ty}: {e}")
                if done % 20 == 0:
                    print(f"  z{z}: {done}/{planned} done "
                          f"(dem downloaded={_stats['downloaded']} cache_hit={_stats['cache_hit']})")

        actual = planned - len(failed)
        total_actual += actual
        print(f"z{z}: {actual}/{planned} completed")
        if failed:
            all_ok = False

    print(f"\n=== 完成 ===")
    print(f"计划: {total_planned} 张")
    print(f"实际: {total_actual} 张")
    print(f"DEM: downloaded={_stats['downloaded']} cache_hit={_stats['cache_hit']}")

    if not all_ok:
        print("[FAIL] 部分瓦片下载失败")
        return 1

    print("[OK] 全部完成")
    return 0


if __name__ == "__main__":
    exit(main())
