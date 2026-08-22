#!/usr/bin/env python3
"""校验 data/foods.json 数据集

全量校验（不许抽样）：
- 条数 >= 150、34 省全覆盖、每省 >= 2 条
- 字段齐全非空、dynasty 合法、经纬度范围
- year 为整数、<= 1912、落在所标 dynasty 区间内
- source 全量逐条 HTTP 校验：curl -f（非 200 即失败）、
  拒绝搜索页/列表页 URL、拒绝无条目标记、正文必须含 name
"""
import json
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor

DATA_PATH = "data/foods.json"
REQUIRED_FIELDS = ["name", "dynasty", "year", "origin", "spread", "desc", "source"]
VALID_DYNASTIES = ["先秦", "秦汉", "魏晋南北朝", "隋唐", "宋元", "明清"]
# year 区间口径（见 docs/acceptance-r2.md）：先秦 <-221；秦汉 -221–220；
# 魏晋南北朝 220–589；隋唐 581–907；宋元 960–1368；明清 1368–1912
DYNASTY_YEAR_RANGE = {
    "先秦": (None, -221),      # year < -221
    "秦汉": (-221, 220),
    "魏晋南北朝": (220, 589),
    "隋唐": (581, 907),
    "宋元": (960, 1368),
    "明清": (1368, 1912),
}
MAX_YEAR = 1912
LNG_RANGE = (73, 135)
LAT_RANGE = (18, 54)
MIN_COUNT = 150
MIN_PROVINCES = 34
ALL_PROVINCES = ["北京", "天津", "上海", "重庆", "河北", "山西", "辽宁", "吉林", "黑龙江",
                 "江苏", "浙江", "安徽", "福建", "江西", "山东", "河南", "湖北", "湖南",
                 "广东", "海南", "四川", "贵州", "云南", "陕西", "甘肃", "青海", "台湾",
                 "内蒙古", "广西", "西藏", "宁夏", "新疆", "香港", "澳门"]

# source URL 中出现的以下模式判失败（搜索页/列表页入口）
BAD_URL_PATTERNS = ["search=", "Special:Search", "index.php"]
# 正文中出现的以下无条目标记判失败（软 404）
BAD_BODY_MARKERS = ["没有此条目", "尚无此条目", "尚未收录", "页面不存在",
                    "Wikipedia does not have an article",
                    "does not have a page", "There is currently no text in this page",
                    "提示信息_360百科", "访问异常页面", "验证_百度百科",
                    "anticrawl", "安全验证"]
CURL_UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
           "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36")
HTTP_WORKERS = 1
HTTP_TIMEOUT = 20
REQUEST_GAP = 6.0  # 每请求间隔秒数，防止触发来源站反爬；校验规则不受影响
DOMAIN_GAP = 10.0  # 同一域名两次请求最小间隔秒数
RETRY_BACKOFF = 20.0  # 瞬时失败重试退避秒数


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
    if not str(item.get("name", "")).strip():
        errors.append("name 为空")
    if not str(item.get("dynasty", "")).strip():
        errors.append("dynasty 为空")
    if not str(item.get("desc", "")).strip():
        errors.append("desc 为空")
    if not str(item.get("source", "")).strip():
        errors.append("source 为空")
    if not isinstance(item.get("spread"), list) or len(item["spread"]) == 0:
        errors.append("spread 为空或非数组")
    src = str(item.get("source", ""))
    for pat in BAD_URL_PATTERNS:
        if pat in src:
            errors.append(f"source URL 含禁止模式 '{pat}'（搜索页/列表页不许作 source）")
    return errors


def check_dynasty(item):
    if item.get("dynasty") not in VALID_DYNASTIES:
        return [f"dynasty '{item.get('dynasty')}' 不在有效列表"]
    return []


def check_year(item):
    """year 必须为整数、<=1912、落在所标 dynasty 区间内"""
    errors = []
    if "year" not in item:
        return ["缺少字段 year"]
    y = item["year"]
    if isinstance(y, bool) or not isinstance(y, int):
        return [f"year '{y}' 不是整数"]
    if y > MAX_YEAR:
        errors.append(f"year {y} > {MAX_YEAR}（1912 年后起源不许收录）")
    dynasty = item.get("dynasty")
    if dynasty in DYNASTY_YEAR_RANGE:
        lo, hi = DYNASTY_YEAR_RANGE[dynasty]
        if lo is not None and y < lo:
            errors.append(f"year {y} 早于 dynasty '{dynasty}' 区间下限 {lo}")
        if dynasty == "先秦":
            if y >= hi:
                errors.append(f"year {y} 不在 dynasty '先秦' 区间 (<{hi})")
        elif y > hi:
            errors.append(f"year {y} 晚于 dynasty '{dynasty}' 区间上限 {hi}")
    return errors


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
    actual = set(province_counts)
    expected = set(ALL_PROVINCES)
    errors = []
    if actual != expected:
        errors.append(f"省份集合不匹配：缺少 {sorted(expected - actual)}，多出 {sorted(actual - expected)}")
    for p in ALL_PROVINCES:
        c = province_counts.get(p, 0)
        if c < 2:
            errors.append(f"{p}: 仅 {c} 条 (需 >=2)")
    return errors, len(province_counts)


def verify_source_once(url):
    """单次抓取：返回 (body, None) 成功，(None, 失败原因) 失败"""
    try:
        result = subprocess.run(
            ["curl", "-s", "-L", "-f", "--max-time", str(HTTP_TIMEOUT),
             "-H", f"User-Agent: {CURL_UA}", url],
            capture_output=True, timeout=HTTP_TIMEOUT + 10)
    except Exception as e:
        return None, f"curl 异常: {e}"
    if result.returncode != 0:
        return None, f"HTTP 非 200 (curl -f 失败, returncode={result.returncode})"
    return result.stdout.decode("utf-8", errors="ignore"), None


def verify_source(item):
    """严格验证单条 source：返回 None 表示通过，否则返回失败原因。
    网络/反爬类瞬时失败重试 2 次（退避 20s），判定规则不变。"""
    url = item.get("source", "")
    name = item.get("name", "")
    if not url:
        return "source 为空"
    for pat in BAD_URL_PATTERNS:
        if pat in url:
            return f"URL 含禁止模式 '{pat}'（搜索页/列表页不许作 source）"
    last_err = None
    for attempt in range(3):
        if attempt:
            time.sleep(RETRY_BACKOFF)
        body, err = verify_source_once(url)
        if err:
            last_err = err
            continue
        for m in BAD_BODY_MARKERS:
            if m in body:
                last_err = f"正文含无条目标记 '{m}'（软 404）"
                break
        else:
            if name not in body:
                last_err = "正文不含 name"
            else:
                return None
    return last_err


def check_source_urls(data):
    """全量逐条验证 source URL，一条失败即整体失败。
    串行执行并按域名限速（同一域名两次请求间隔 >= DOMAIN_GAP），
    避免触发来源站反爬；校验判定规则不受影响。"""
    from urllib.parse import urlparse
    print(f"\n=== 全量验证 source URL ({len(data)} 条) ===")
    failures = []
    last_hit = {}

    for i, item in enumerate(data):
        domain = urlparse(item.get("source", "")).netloc
        now = time.time()
        wait = DOMAIN_GAP - (now - last_hit.get(domain, 0))
        if wait > 0:
            time.sleep(wait)
        else:
            time.sleep(REQUEST_GAP)
        last_hit[domain] = time.time()
        err = verify_source(item)
        if err:
            failures.append(f"[{i}] {item.get('name', '?')}: {err}")
            print(f"  [FAIL] {item.get('name', '?')}: {err}", flush=True)
    if failures:
        print(f"  结果: {len(data) - len(failures)}/{len(data)} 通过, {len(failures)} 失败")
        return failures
    print(f"  结果: {len(data)}/{len(data)} 全部通过")
    return []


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
    seen_names = set()
    provinces = set()
    for i, item in enumerate(data):
        errors = []
        errors.extend(check_schema(item))
        errors.extend(check_fields_nonempty(item))
        errors.extend(check_dynasty(item))
        errors.extend(check_year(item))
        errors.extend(check_coordinates(item))
        errors.extend(check_desc_length(item))
        normalized_name = str(item.get("name", "")).strip()
        if normalized_name in seen_names:
            errors.append("name 重复")
        seen_names.add(normalized_name)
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
        missing = set(ALL_PROVINCES) - provinces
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

    src_errors = check_source_urls(data)
    if src_errors:
        print(f"\n[FAIL] source 全量校验 {len(src_errors)} 条未通过")
        sys.exit(1)

    print(f"\n=== 全部通过 ===")
    print(f"总条数: {len(data)}")


if __name__ == "__main__":
    main()
