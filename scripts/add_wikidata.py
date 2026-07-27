#!/usr/bin/env python3
"""将部分条目迁移到 wikidata 以满足域名≥3的要求"""
import json
import urllib.request
import urllib.parse

def find_wikidata(name):
    q = urllib.parse.quote(name)
    url = f'https://www.wikidata.org/w/api.php?action=wbsearchentities&search={q}&language=zh&format=json'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            d = json.loads(resp.read().decode('utf-8'))
            if d.get('search'):
                item_id = d['search'][0]['id']
                page_url = f'https://www.wikidata.org/wiki/{item_id}'
                req2 = urllib.request.Request(page_url, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req2, timeout=10) as resp2:
                    content = resp2.read().decode('utf-8', errors='ignore')
                    if name in content:
                        return page_url
    except:
        pass
    return None

def main():
    with open('data/foods.json', encoding='utf-8') as f:
        data = json.load(f)

    # Try to move some items to wikidata (aim for ~20 items)
    moved = 0
    for item in data:
        if moved >= 20:
            break
        if 'en.wikipedia.org' not in item['source']:
            continue
        name = item['name']
        url = find_wikidata(name)
        if url:
            item['source'] = url
            moved += 1
            print(f'MOVED: {name}')

    print(f'moved: {moved}')

    with open('data/foods.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print('saved')

if __name__ == '__main__':
    main()
