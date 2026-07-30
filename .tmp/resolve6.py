#!/usr/bin/env python3
# 再平衡：baidu 只保留 ~20 条，其余迁往 360m / sogou m；空 source 一并解析。限速 5s。
import json, re, subprocess, time, urllib.parse

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36")
BAD = ["没有此条目", "尚无此条目", "尚未收录", "页面不存在", "提示信息_360百科",
       "访问异常页面", "验证_百度百科", "anticrawl", "安全验证"]
VARIANTS = {"烧麦": ["烧卖"], "广式早茶": ["早茶"], "潮汕牛肉丸": ["牛肉丸"],
            "梧州龟苓膏": ["龟苓膏"], "尕面片": ["面片"], "狗浇尿饼": ["狗浇尿"],
            "羊肉搓面": ["搓面"], "片儿川": ["片儿川面"], "藁城宫面": ["宫面"],
            "青海酿皮": ["酿皮"], "贴饽饽熬小鱼": ["贴饽饽"], "正定八大碗": ["八大碗"],
            "翡翠烧麦": ["翡翠烧卖"], "茶粿": ["茶果"], "宫面": []}
BAIDU_KEEP = 20
GAP = 5.0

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

def src_360(name):
    for t in [name] + VARIANTS.get(name, []):
        s = fetch("https://baike.so.com/search/?q=" + urllib.parse.quote(t))
        if not s:
            continue
        links = dict.fromkeys(re.findall(r'href="(https://baike\.so\.com/doc/\d+-\d+\.html)"', s))
        for link in list(links)[:4]:
            m_url = link.replace("https://baike.so.com/", "https://m.baike.so.com/")
            body = fetch(m_url)
            if ok(body, name):
                mt = re.search(r"<title>(.*?)</title>", body or "")
                if mt and name in mt.group(1):
                    return m_url
    return None

def src_sogou(name):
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

def src_baidu(name):
    for t in [name] + VARIANTS.get(name, []):
        url = "https://wapbaike.baidu.com/item/" + urllib.parse.quote(t)
        if ok(fetch(url), name):
            return url
    return None

def main():
    data = json.load(open("data/foods.json", encoding="utf-8"))
    baidu_left = BAIDU_KEEP
    report = []
    for i, item in enumerate(data):
        name = item["name"]
        src = item["source"]
        if "wapbaike" in src and baidu_left > 0:
            baidu_left -= 1
            continue
        if "baike.so.com" in src or "sogou" in src:
            continue
        # 奇偶分流
        fn = src_360 if i % 2 == 0 else src_sogou
        other = src_sogou if i % 2 == 0 else src_360
        url = fn(name) or other(name) or src_baidu(name)
        if url:
            item["source"] = url
            report.append(f"OK   {name} {url}")
        else:
            report.append(f"FAIL {name} (保留原 {src or '空'})")
        print(report[-1], flush=True)
        json.dump(data, open("data/foods.json", "w", encoding="utf-8"),
                  ensure_ascii=False, indent=2)
    n_fail = sum(1 for r in report if r.startswith("FAIL"))
    print(f"\n迁移完成, 失败 {n_fail}")

if __name__ == "__main__":
    main()
