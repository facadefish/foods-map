#!/usr/bin/env python3
# 把 baidu/空 source 迁移到搜狗百科（串行、限速）；搜狗无词条则保留 baidu
import json, re, subprocess, time, urllib.parse

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36")
BAD_MARKERS = ["没有此条目", "尚无此条目", "尚未收录", "页面不存在", "提示信息_360百科",
               "访问异常页面", "验证_百度百科", "anticrawl", "安全验证"]
VARIANTS = {"烧麦": ["烧卖"], "广式早茶": ["早茶"], "潮汕牛肉丸": ["牛肉丸"],
            "梧州龟苓膏": ["龟苓膏"], "尕面片": ["面片"], "狗浇尿饼": ["狗浇尿"],
            "羊肉搓面": ["搓面"], "片儿川": ["片儿川面"]}

def fetch(url):
    try:
        r = subprocess.run(["curl", "-s", "-L", "-f", "--max-time", "20",
                            "-H", f"User-Agent: {UA}", url],
                           capture_output=True, timeout=30)
        if r.returncode != 0:
            return None
        return r.stdout.decode("utf-8", errors="ignore")
    except Exception:
        return None

def ok(body, name):
    return body is not None and name in body and not any(m in body for m in BAD_MARKERS)

def sogou_source(name):
    for t in [name] + VARIANTS.get(name, []):
        s = fetch("https://baike.sogou.com/Search.e?sp=S" + urllib.parse.quote(t))
        time.sleep(1.2)
        if not s:
            continue
        links = dict.fromkeys(re.findall(
            r"https?://baike\.sogou\.com/(v\d+)\.htm\?fromTitle=" + re.escape(urllib.parse.quote(t)), s))
        for vid in links:
            url = f"https://baike.sogou.com/m/{vid}.htm"
            body = fetch(url)
            time.sleep(1.2)
            if ok(body, name):
                return url
    return None

def main():
    data = json.load(open("data/foods.json", encoding="utf-8"))
    migrated = kept = failed = 0
    fails = []
    for item in data:
        src = item["source"]
        if "baike.so.com" in src or "baike.sogou.com" in src:
            kept += 1
            continue
        url = sogou_source(item["name"])
        if url:
            item["source"] = url
            migrated += 1
            print(f"SOGOU {item['name']} {url}", flush=True)
        else:
            fails.append(item["name"])
            failed += 1
            print(f"KEEP/EMPTY {item['name']}", flush=True)
        json.dump(data, open("data/foods.json", "w", encoding="utf-8"),
                  ensure_ascii=False, indent=2)
    print(f"\n迁移 {migrated}, 保留 {kept}, 未找到 {failed}: {fails}")

if __name__ == "__main__":
    main()
