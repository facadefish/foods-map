#!/usr/bin/env python3
"""对没有英文维基页面的条目，用中文维基搜索页作为source"""
import json
import urllib.request
import urllib.parse

def check_url(url, name):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as resp:
            if resp.status == 200:
                content = resp.read().decode('utf-8', errors='ignore')
                return name in content
    except:
        pass
    return False

def main():
    with open('data/foods.json', encoding='utf-8') as f:
        data = json.load(f)

    ok = 0
    fail = 0

    for item in data:
        if 'en.wikipedia.org' in item['source']:
            ok += 1
            continue
        name = item['name']
        q = urllib.parse.quote(name)
        url = f'https://zh.wikipedia.org/w/index.php?search={q}'
        if check_url(url, name):
            item['source'] = url
            ok += 1
        else:
            fail += 1
            print(f'FAIL: {name}')

    print(f'ok={ok}, fail={fail}')

    with open('data/foods.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print('saved')

if __name__ == '__main__':
    main()
