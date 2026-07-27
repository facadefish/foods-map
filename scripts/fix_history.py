#!/usr/bin/env python3
"""修史实与去重"""
import json

def main():
    with open('data/foods.json', encoding='utf-8') as f:
        data = json.load(f)

    changes = []

    # 1. 去重: 螺蛳粉/肉夹馍/手扒肉各保留1条
    seen = {}
    deduped = []
    for item in data:
        name = item['name']
        if name in seen:
            changes.append(f"删除重复: {name}")
            continue
        seen[name] = True
        deduped.append(item)
    data = deduped

    # 2. 修已知错标
    dynasty_fixes = {
        '松鼠鳜鱼': ('魏晋南北朝', '明清', '清代《调鼎集》记载此菜'),
        '回锅肉': ('魏晋南北朝', '明清', '清代四川民间起源'),
        '烤全羊': ('先秦', '宋元', '元代宫廷御膳记载'),
    }
    for item in data:
        if item['name'] in dynasty_fixes:
            old, new, reason = dynasty_fixes[item['name']]
            if item['dynasty'] == old:
                item['dynasty'] = new
                changes.append(f"修正: {item['name']} {old}->{new} ({reason})")

    # 3. 删除1912年后起源的条目
    # 热干面: 民国初年蔡明伟创制 → 删除
    # 蛋挞: 1989年安德鲁饼店创制 → 删除
    to_delete = ['热干面', '蛋挞']
    data = [item for item in data if item['name'] not in to_delete]
    for name in to_delete:
        changes.append(f"删除(1912后): {name}")

    # 4. 传说归属写「相传」
    for item in data:
        desc = item.get('desc', '')
        if '传说' in desc and '相传' not in desc:
            item['desc'] = desc.replace('传说', '相传')
            changes.append(f"传说->相传: {item['name']}")

    print("修正清单:")
    for c in changes:
        print(f"  {c}")

    print(f"\n剩余条数: {len(data)}")

    provinces = {}
    for item in data:
        p = item['origin']['province']
        provinces[p] = provinces.get(p, 0) + 1
    print(f"省份数: {len(provinces)}")
    for p, c in sorted(provinces.items()):
        if c < 2:
            print(f"  [WARN] {p}: 仅{c}条")

    with open('data/foods.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print("\n已保存")

    with open('changes.txt', 'w', encoding='utf-8') as f:
        for c in changes:
            f.write(c + '\n')

if __name__ == '__main__':
    main()
