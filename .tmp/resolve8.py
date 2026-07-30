#!/usr/bin/env python3
# 把 baidu/360 超出配额的 source 迁到搜狗百科 m 页；目标: baidu≤25, 360≤25, 其余搜狗
# 6s 间隔，遇连续失败自动休眠 120s 重试
import json, re, subprocess, time, urllib.parse

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36")
BAD = ["没有此条目", "尚无此条目", "尚未收录", "页面不存在", "提示信息_360百科",
       "访问异常页面", "验证_百度百科", "anticrawl", "安全验证"]
VARIANTS = {"烧麦": ["烧卖"], "广式早茶": ["早茶"], "潮汕牛肉丸": ["牛肉丸"],
            "梧州龟苓膏": ["龟苓膏"], "尕面片": ["面片"], "狗浇尿饼": ["狗浇尿"],
            "羊肉搓面": ["搓面"], "片儿川": ["片儿川面"], "藁城宫面": ["宫面"]}
GAP = 6.0

def fetch(url):
    time.sleep(GAP)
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
    return body is not None and name in body and not any(m in body for m in BAD)

def sogou_source(name):
    for t in [name] + VARIANTS.get(name, []):
        s = fetch("https://baike.sogou.com/Search.e?sp=S" + urllib.parse.quote(t))
        if not s:
            continue
        links = dict.fromkeys(re.findall(
            r"https?://baike\.sogou\.com/(v\d+)\.htm\?fromTitle=" + re.escape(urllib.parse.quote(t)), s))
        for vid in list(links)[:3]:
            url = f"https://baike.sogou.com/m/{vid}.htm"
            if ok(fetch(url), name):
                return url
    return None

def main():
    data = json.load(open("data/foods.json", encoding="utf-8"))
    n_baidu = sum(1 for x in data if "wapbaike" in x["source"])
    n_360 = sum(1 for x in data if "baike.so.com" in x["source"])
    print(f"当前: baidu={n_baidu} 360={n_360}")
    todo = []
    for x in data:
        if "wapbaike" in x["source"] and n_baidu > 25:
            n_baidu -= 1
            todo.append(x)
        elif "baike.so.com" in x["source"] and n_360 > 25:
            n_360 -= 1
            todo.append(x)
    print(f"待迁移 {len(todo)}")
    fails = []
    for x in todo:
        name = x["name"]
        url = None
        for attempt in range(3):
            url = sogou_source(name)
            if url:
                break
            print(f"  retry {name} after 120s", flush=True)
            time.sleep(120)
        if url:
            x["source"] = url
            print(f"OK   {name} {url}", flush=True)
        else:
            fails.append(name)
            print(f"FAIL {name}", flush=True)
        json.dump(data, open("data/foods.json", "w", encoding="utf-8"),
                  ensure_ascii=False, indent=2)
    print(f"\n失败 {len(fails)}: {fails}")

if __name__ == "__main__":
    main()
