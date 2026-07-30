#!/usr/bin/env python3
# 为 data/foods.json 每条分配真实词条页 source：百度百科(wap) / 360百科 / 搜狗百科(m)
import json, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36")
BAD_MARKERS = ["没有此条目", "尚无此条目", "尚未收录", "页面不存在", "提示信息_360百科"]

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
    if body is None:
        return False
    if name not in body:
        return False
    return not any(m in body for m in BAD_MARKERS)

def try_baidu(name):
    url = "https://wapbaike.baidu.com/item/" + urllib.parse.quote(name)
    if ok(fetch(url), name):
        return url
    return None

def try_360(name):
    s = fetch("https://baike.so.com/search/?q=" + urllib.parse.quote(name))
    if not s:
        return None
    links = re.findall(r'href="(https://baike\.so\.com/doc/\d+-\d+\.html)"', s)
    seen = set()
    for link in links:
        if link in seen:
            continue
        seen.add(link)
        body = fetch(link)
        if ok(body, name):
            # 标题须含 name，防止张冠李戴
            m = re.search(r"<title>(.*?)</title>", body or "")
            if m and name in m.group(1):
                return link
    return None

def try_sogou(name):
    s = fetch("https://baike.sogou.com/Search.e?sp=S" + urllib.parse.quote(name))
    if not s:
        return None
    enc = urllib.parse.quote(name)
    links = re.findall(r"https?://baike\.sogou\.com/(v\d+)\.htm\?fromTitle=" + re.escape(enc), s)
    for vid in dict.fromkeys(links):
        url = f"https://baike.sogou.com/m/{vid}.htm"
        if ok(fetch(url), name):
            return url
    return None

ORDERS = [
    [try_baidu, try_360, try_sogou],
    [try_360, try_sogou, try_baidu],
    [try_sogou, try_baidu, try_360],
]

def process(pair):
    i, item = pair
    name = item["name"]
    for fn in ORDERS[i % 3]:
        url = fn(name)
        if url:
            return name, url
    return name, None

def main():
    data = json.load(open("data/foods.json", encoding="utf-8"))
    fails = []
    with ThreadPoolExecutor(max_workers=4) as ex:
        for name, url in ex.map(process, enumerate(data)):
            if url:
                for it in data:
                    if it["name"] == name:
                        it["source"] = url
            else:
                fails.append(name)
            print(("OK  " if url else "FAIL") + f" {name} {url or ''}", flush=True)
    json.dump(data, open("data/foods.json", "w", encoding="utf-8"),
              ensure_ascii=False, indent=2)
    print(f"\n成功 {len(data)-len(fails)}/{len(data)}; 失败: {fails}")

if __name__ == "__main__":
    main()
