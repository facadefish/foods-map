#!/usr/bin/env python3
"""校验 data/foods.json 数据集"""
import json
import sys
import random
import subprocess

DATA_PATH = "data/foods.json"
REQUIRED_FIELDS = ["name", "dynasty", "origin", "spread", "desc", "source"]
VALID_DYNASTIES = ["先秦", "秦汉", "魏晋南北朝", "隋唐", "宋元", "明清"]
LNG_RANGE = (73, 135)
LAT_RANGE = (18, 54)
MIN_COUNT = 150
MIN_PROVINCES = 34
SAMPLE_SIZE = 10
MIN_200_COUNT = 8


def load_data():
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


def check_schema(item):
    errors = []
    for field in REQUIRED_FIELDS:
        if field not in item:
            errors.append(f"缺少字段 {field}")
    if "origin" in item:
        o = item["origin"]
        for k in ["province", "lng", "lat"]:
            if k not in o:
                errors.append(f"origin 缺少 {k}")
    return errors


def check_fields_nonempty(item):
    errors = []
    if not item.get("name", "").strip():
        errors.append("name 为空")
    if not item.get("dynasty", "").strip():
        errors.append("dynasty 为空")
    if not item.get("desc", "").strip():
        errors.append("desc 为空")
    if not item.get("source", "").strip():
        errors.append("source 为空")
    if not isinstance(item.get("spread"), list) or len(item["spread"]) == 0:
        errors.append("spread 为空或非数组")
    return errors


def check_dynasty(item):
    if item.get("dynasty") not in VALID_DYNASTIES:
        return [f"dynasty '{item.get('dynasty')}' 不在有效列表"]
    return []


def check_coordinates(item):
    errors = []
    o = item.get("origin", {})
    lng = o.get("lng")
    lat = o.get("lat")
    if lng is None or lat is None:
        errors.append("缺少经纬度")
    else:
        if not (LNG_RANGE[0] <= lng <= LNG_RANGE[1]):
            errors.append(f"经度 {lng} 超出范围 {LNG_RANGE}")
        if not (LAT_RANGE[0] <= lat <= LAT_RANGE[1]):
            errors.append(f"纬度 {lat} 超出范围 {LAT_RANGE}")
    return errors


def check_desc_length(item):
    desc = item.get("desc", "")
    if len(desc) > 80:
        return [f"desc 超长 ({len(desc)} 字): {desc[:30]}..."]
    return []


def check_province_coverage(data):
    """检查每省至少2条"""
    province_counts = {}
    for item in data:
        p = item.get("origin", {}).get("province", "")
        province_counts[p] = province_counts.get(p, 0) + 1
    errors = []
    for p, c in province_counts.items():
        if c < 2:
            errors.append(f"{p}: 仅 {c} 条 (需 >=2)")
    return errors, len(province_counts)


def check_source_urls(data):
    """抽样验证 source URL: 状态200且正文包含name"""
    random.seed(42)
    samples = random.sample(data, min(SAMPLE_SIZE, len(data)))
    ok_count = 0
    fail_count = 0
    print(f"\n=== 抽样验证 source URL ({SAMPLE_SIZE} 条, seed=42) ===")
    for item in samples:
        url = item.get("source", "")
        name = item.get("name", "")
        try:
            # 获取正文并检查是否包含name
            result = subprocess.run(
                ["curl", "-s", "-L",
                 "-H", "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                 url],
                capture_output=True, timeout=15
            )
            output = result.stdout.decode("utf-8", errors="ignore")
            if result.returncode == 0 and name in output:
                ok_count += 1
                print(f"  [OK] {name}")
            else:
                fail_count += 1
                has_name = name in output if result.returncode == 0 else False
                print(f"  [FAIL] {name}: returncode={result.returncode}, has_name={has_name}")
        except Exception as e:
            fail_count += 1
            print(f"  [ERROR] {name}: {e}")
    print(f"  结果: {ok_count}/{SAMPLE_SIZE} 成功, {fail_count} 失败")
    return ok_count


def main():
    print("=== 加载数据 ===")
    try:
        data = load_data()
    except Exception as e:
        print(f"[FATAL] 加载失败: {e}")
        sys.exit(1)

    print(f"条数: {len(data)}")
    if len(data) < MIN_COUNT:
        print(f"[FAIL] 条数不足 {MIN_COUNT}")
        sys.exit(1)

    print("\n=== Schema 与字段校验 ===")
    all_errors = []
    provinces = set()
    for i, item in enumerate(data):
        errors = []
        errors.extend(check_schema(item))
        errors.extend(check_fields_nonempty(item))
        errors.extend(check_dynasty(item))
        errors.extend(check_coordinates(item))
        errors.extend(check_desc_length(item))
        if errors:
            for e in errors:
                all_errors.append(f"[{i}] {item.get('name', '?')}: {e}")
        provinces.add(item.get("origin", {}).get("province", ""))

    if all_errors:
        print(f"[FAIL] {len(all_errors)} 条数据有误:")
        for e in all_errors[:20]:
            print(f"  {e}")
        if len(all_errors) > 20:
            print(f"  ... 共 {len(all_errors)} 条")
        sys.exit(1)
    else:
        print("[OK] 全部通过")

    print(f"\n=== 省份覆盖: {len(provinces)}/{MIN_PROVINCES} ===")
    if len(provinces) < MIN_PROVINCES:
        missing = set(["北京","天津","上海","重庆","河北","山西","辽宁","吉林","黑龙江",
                       "江苏","浙江","安徽","福建","江西","山东","河南","湖北","湖南",
                       "广东","海南","四川","贵州","云南","陕西","甘肃","青海","台湾",
                       "内蒙古","广西","西藏","宁夏","新疆","香港","澳门"]) - provinces
        print(f"[FAIL] 缺少省份: {missing}")
        sys.exit(1)
    else:
        print("[OK] 34 省全覆盖")

    print("\n=== 每省 >=2 条检查 ===")
    prov_errors, prov_count = check_province_coverage(data)
    if prov_errors:
        print(f"[FAIL] 以下省份不足2条:")
        for e in prov_errors:
            print(f"  {e}")
        sys.exit(1)
    else:
        print(f"[OK] {prov_count} 省每省 >=2 条")

    ok_count = check_source_urls(data)
    if ok_count < MIN_200_COUNT:
        print(f"\n[FAIL] source 验证通过不足 {MIN_200_COUNT}/{SAMPLE_SIZE}")
        sys.exit(1)

    print(f"\n=== 全部通过 ===")
    print(f"总条数: {len(data)}")


if __name__ == "__main__":
    main()
