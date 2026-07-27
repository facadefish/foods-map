#!/usr/bin/env python3
"""更激进的维基搜索"""
import json
import urllib.request
import urllib.parse
import time

def wiki_search(name):
    """搜索英文维基，返回包含name的页面URL - 检查更多结果"""
    q = urllib.parse.quote(name)
    url = f'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={q}&format=json&srlimit=20'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            for item in data.get('query', {}).get('search', []):
                title = item['title']
                page_url = f'https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(" ", "_"))}'
                if check_page(page_url, name):
                    return page_url
    except:
        pass
    return None

def check_page(url, name):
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
    fail_names = []

    for i, item in enumerate(data):
        name = item['name']
        if 'en.wikipedia.org' in item['source']:
            ok += 1
            continue
        url = wiki_search(name)
        if url:
            item['source'] = url
            ok += 1
        else:
            fail += 1
            fail_names.append(name)
        time.sleep(0.3)

    print(f'ok={ok}, fail={fail}')
    if fail_names:
        with open('fail_names.txt','w',encoding='utf-8') as f:
            for n in fail_names:
                f.write(n+'\n')
        print(f'wrote {len(fail_names)} fail names to fail_names.txt')

    with open('data/foods.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print('saved')

if __name__ == '__main__':
    main()
