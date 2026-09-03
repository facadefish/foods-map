#!/usr/bin/env python3
"""校验水墨重烘后的地形瓦片：数量/格式/尺寸/可解码 + 抽查处色相非旧绿色调"""
import io
import os
import sys

import numpy as np
from PIL import Image

TILES_DIR = "public/tiles/relief"
EXPECTED_COUNT = 578
TILE_SIZE = 256
# z5 抽查：渤海海岸、华北平原、黄土高原东缘各一张
SAMPLE_TILES = [(5, 26, 12), (5, 26, 13), (5, 25, 12)]

failures = []


def fail(msg):
    failures.append(msg)
    print(f"[FAIL] {msg}")


def ok(msg):
    print(f"[OK] {msg}")


def main():
    if not os.path.isdir(TILES_DIR):
        fail(f"目录不存在: {TILES_DIR}")
        return 1

    all_files = []
    for root, _dirs, files in os.walk(TILES_DIR):
        for name in files:
            all_files.append(os.path.join(root, name))

    non_webp = [p for p in all_files if not p.endswith(".webp")]
    if non_webp:
        fail(f"存在非 WEBP 文件 {len(non_webp)} 个，例如: {non_webp[0]}")
    else:
        ok("目录内全部为 .webp 文件")

    webp_files = [p for p in all_files if p.endswith(".webp")]
    if len(webp_files) != EXPECTED_COUNT:
        fail(f"瓦片数量 {len(webp_files)} != {EXPECTED_COUNT}")
    else:
        ok(f"瓦片数量 = {EXPECTED_COUNT}")

    bad = 0
    for path in webp_files:
        try:
            with Image.open(path) as img:
                img.verify()
            with Image.open(path) as img:
                if img.format != "WEBP":
                    fail(f"非 WEBP 格式: {path} ({img.format})")
                    bad += 1
                elif img.size != (TILE_SIZE, TILE_SIZE):
                    fail(f"尺寸异常: {path} ({img.size})")
                    bad += 1
        except Exception as e:
            fail(f"不可解码: {path} ({e})")
            bad += 1
    if bad == 0:
        ok(f"{len(webp_files)} 张全部 WEBP、{TILE_SIZE}x{TILE_SIZE}、可解码")

    # 色相抽查：中心区平均色应为纸色/海面高值低饱和，而非旧绿 RGB(180,200,150)
    for z, x, y in SAMPLE_TILES:
        path = os.path.join(TILES_DIR, str(z), str(x), f"{y}.webp")
        if not os.path.exists(path):
            fail(f"抽查瓦片缺失: {path}")
            continue
        try:
            with Image.open(path) as img:
                arr = np.array(img.convert("RGB"), dtype=np.float64)
        except Exception as e:
            fail(f"抽查瓦片不可解码: {path} ({e})")
            continue
        c = TILE_SIZE // 2
        half = 32
        center = arr[c - half:c + half, c - half:c + half]
        r, g, b = center.mean(axis=(0, 1))
        spread = max(abs(r - g), abs(g - b), abs(r - b))
        print(f"  z{z}/{x}/{y} 中心均值 RGB=({r:.1f},{g:.1f},{b:.1f}) 极差={spread:.1f}")
        if not (min(r, g, b) > 190 and spread < 25):
            fail(f"抽查瓦片色相不符水墨纸色规格: {path} RGB=({r:.1f},{g:.1f},{b:.1f})")
    ok("z5 抽查色相：非旧绿色调" if not failures else "色相抽查存在失败")

    print()
    if failures:
        print(f"[FAIL] 共 {len(failures)} 项失败")
        return 1
    print("[OK] 全部瓦片校验通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
