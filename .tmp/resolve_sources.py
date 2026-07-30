#!/usr/bin/env python3
# 临时工具：严格验证现有 source，失败的尝试解析真实词条页。输出 .tmp/resolve_result.json
import json, subprocess, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
BAD_MARKERS = ["没有此条目", "尚无此条目", "does not exist", "may refer to", "尚未收录",
               "页面不存在", "no text of this page", "Wikipedia does not have an article"]

def fetch(url):
    try:
        r = subprocess.run(["curl", "-s", "-L", "-f", "--max-time", "20",
                            "-H", f"User-Agent: {UA['User-Agent']}", url],
                           capture_output=True, timeout=30)
        if r.returncode != 0:
            return None
        return r.stdout.decode("utf-8", errors="ignore")
    except Exception:
        return None

def url_ok(url, name):
    if not url or "search=" in url or "Special:Search" in url or "index.php" in url:
        return False, "bad-url-pattern"
    body = fetch(url)
    if body is None:
        return False, "http-fail"
    for m in BAD_MARKERS:
        if m in body:
            return False, f"marker:{m}"
    if name not in body:
        return False, "name-missing"
    return True, "ok"

def zh_wiki_resolve(name):
    """用 API 查 zh.wikipedia 是否存在该词条（含重定向解析），返回规范 URL 或 None"""
    for title in [name, name + " (食物)", name + " (食品)", name + " (菜)", name + " (小吃)"]:
        q = urllib.parse.urlencode({"action": "query", "titles": title, "redirects": 1,
                                    "format": "json", "formatversion": 2})
        try:
            req = urllib.request.Request("https://zh.wikipedia.org/w/api.php?" + q, headers=UA)
            data = json.loads(urllib.request.urlopen(req, timeout=15).read())
        except Exception:
            continue
        pages = data.get("query", {}).get("pages", [])
        if pages and "missing" not in pages[0]:
            t = pages[0]["title"]
            return "https://zh.wikipedia.org/wiki/" + urllib.parse.quote(t.replace(" ", "_"))
    return None

def process(item):
    name = item["name"]
    ok, why = url_ok(item.get("source", ""), name)
    if ok:
        return name, {"status": "keep", "source": item["source"]}
    # 尝试 zh wiki 真词条
    cand = zh_wiki_resolve(name)
    if cand:
        ok2, why2 = url_ok(cand, name)
        if ok2:
            return name, {"status": "replace", "source": cand, "was": why}
    return name, {"status": "fail", "was": why}

def main():
    data = json.load(open("data/foods.json", encoding="utf-8"))
    results = {}
    with ThreadPoolExecutor(max_workers=8) as ex:
        for name, res in ex.map(process, data):
            results[name] = res
            print(f"{res['status']:8s} {name} {res.get('was','')} -> {res.get('source','')[:90]}",
                  flush=True)
    json.dump(results, open(".tmp/resolve_result.json", "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    from collections import Counter
    print(Counter(r["status"] for r in results.values()))

if __name__ == "__main__":
    main()
