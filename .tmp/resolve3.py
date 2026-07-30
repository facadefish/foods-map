#!/usr/bin/env python3
# 串行低速重试空 source 条目
import json, re, subprocess, time, urllib.parse

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36")
BAD_MARKERS = ["没有此条目", "尚无此条目", "尚未收录", "页面不存在", "提示信息_360百科"]
VARIANTS = {"烧麦": ["烧卖"], "广式早茶": ["早茶"], "潮汕牛肉丸": ["牛肉丸"],
            "梧州龟苓膏": ["龟苓膏"], "尕面片": ["面片"], "狗浇尿饼": ["狗浇尿"],
            "羊肉搓面": ["搓面"], "片儿川": ["片儿川面"], "白肉血肠": ["血肠"]}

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

def try_baidu(name):
    for t in [name] + VARIANTS.get(name, []):
        url = "https://wapbaike.baidu.com/item/" + urllib.parse.quote(t)
        if ok(fetch(url), name):
            return url
        time.sleep(1)
    return None

def try_360(name):
    for t in [name] + VARIANTS.get(name, []):
        s = fetch("https://baike.so.com/search/?q=" + urllib.parse.quote(t))
        time.sleep(1)
        if not s:
            continue
        links = dict.fromkeys(re.findall(r'href="(https://baike\.so\.com/doc/\d+-\d+\.html)"', s))
        for link in links:
            body = fetch(link)
            time.sleep(1)
            if ok(body, name):
                m = re.search(r"<title>(.*?)</title>", body or "")
                if m and name in m.group(1):
                    return link
    return None

def try_sogou(name):
    for t in [name] + VARIANTS.get(name, []):
        s = fetch("https://baike.sogou.com/Search.e?sp=S" + urllib.parse.quote(t))
        time.sleep(1)
        if not s:
            continue
        links = dict.fromkeys(re.findall(
            r"https?://baike\.sogou\.com/(v\d+)\.htm\?fromTitle=" + re.escape(urllib.parse.quote(t)), s))
        for vid in links:
            url = f"https://baike.sogou.com/m/{vid}.htm"
            if ok(fetch(url), name):
                return url
            time.sleep(1)
    return None

def main():
    data = json.load(open("data/foods.json", encoding="utf-8"))
    fails = []
    for item in data:
        if item["source"]:
            continue
        name = item["name"]
        url = try_baidu(name) or try_360(name) or try_sogou(name)
        if url:
            item["source"] = url
            print(f"OK   {name} {url}", flush=True)
        else:
            fails.append(name)
            print(f"FAIL {name}", flush=True)
        json.dump(data, open("data/foods.json", "w", encoding="utf-8"),
                  ensure_ascii=False, indent=2)
    print(f"\n剩余失败 {len(fails)}: {fails}")

if __name__ == "__main__":
    main()
