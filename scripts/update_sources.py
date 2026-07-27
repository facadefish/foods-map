#!/usr/bin/env python3
"""更新 foods.json 的 source 为英文维基百科"""
import json
import urllib.request
import sys

WIKI_MAP = {
    '北京烤鸭': 'Peking_duck',
    '豆汁': 'Douzhi',
    '炸酱面': 'Zhajiangmian',
    '狗不理包子': 'Goubuli',
    '十八街麻花': 'Shibajie_mahua',
    '驴肉火烧': 'Donkey_burger',
    '藁城宫面': 'Gaocheng_noodles',
    '刀削面': 'Dao_xiao_mian',
    '平遥牛肉': 'Pingyao_beef',
    '太原头脑': 'Taiyuan_tounao',
    '手扒肉': 'Hand-pulled_meat',
    '烤全羊': 'Roast_whole_lamb',
    '酸菜炖粉条': 'Suan_cai',
    '老边饺子': 'Laobian_dumpling',
    '朝鲜冷面': 'Naengmyeon',
    '李连贵熏肉大饼': 'Li_Liangui_smoked_meat_pancake',
    '哈尔滨红肠': 'Harbin_red_sausage',
    '锅包肉': 'Guobaorou',
    '小笼包': 'Xiaolongbao',
    '生煎包': 'Shengjian_bao',
    '盐水鸭': 'Salted_duck',
    '扬州炒饭': 'Yangzhou_fried_rice',
    '松鼠鳜鱼': 'Squirrel-shaped_mandarin_fish',
    '西湖醋鱼': 'West_Lake_fish',
    '东坡肉': 'Dongpo_pork',
    '宁波汤圆': 'Ningbo_tangyuan',
    '臭鳜鱼': 'Stinky_mandarin_fish',
    '毛豆腐': 'Mao_doufu',
    '佛跳墙': 'Buddha_jumps_over_the_wall',
    '沙县扁肉': 'Shaxian_dumplings',
    '瓦罐汤': 'Clay_pot_soup',
    '南昌拌粉': 'Nangchang_banfen',
    '把子肉': 'Bazhi_meat',
    '煎饼卷大葱': 'Jianbing',
    '德州扒鸡': 'Dezhou_braised_chicken',
    '烩面': 'Hui_noodles',
    '胡辣汤': 'Hulatang',
    '洛阳水席': 'Luoyang_water_table',
    '热干面': 'Hot_dry_noodles',
    '武昌鱼': 'Wuchang_fish',
    '排骨藕汤': 'Pork_rib_soup',
    '臭豆腐': 'Stinky_tofu',
    '剁椒鱼头': 'Chopped_chili_fish_head',
    '湖南米粉': 'Hunan_rice_noodles',
    '白切鸡': 'White_cut_chicken',
    '肠粉': 'Rice_noodle_roll',
    '煲仔饭': 'Claypot_rice',
    '老友粉': 'Laoyou_noodles',
    '桂林米粉': 'Guilin_rice_noodles',
    '文昌鸡': 'Wenchang_chicken',
    '海南鸡饭': 'Hainanese_chicken_rice',
    '麻婆豆腐': 'Mapo_tofu',
    '回锅肉': 'Twice-cooked_pork',
    '担担面': 'Dandan_noodles',
    '重庆火锅': 'Chongqing_hot_pot',
    '酸辣粉': 'Hot_and_sour_noodles',
    '宫保鸡丁': 'Kung_Pao_chicken',
    '丝娃娃': 'Si_wawa',
    '过桥米线': 'Crossing_the_bridge_noodles',
    '汽锅鸡': 'Steam_pot_chicken',
    '酥油茶': 'Butter_tea',
    '糌粑': 'Tsampa',
    '羊肉泡馍': 'Yangrou_paomo',
    '肉夹馍': 'Roujiamo',
    'biangbiang面': 'Biangbiang_noodles',
    '兰州牛肉面': 'Lanzhou_beef_noodles',
    '酿皮子': 'Liangpi',
    '青海酿皮': 'Qinghai_liangpi',
    '手抓羊肉': 'Hand-grabbed_lamb',
    '烩羊杂碎': 'Hui_lamb_offal',
    '大盘鸡': 'Big_plate_chicken',
    '馕': 'Naan',
    '蚵仔煎': 'Oyster_omelette',
    '卤肉饭': 'Lu_Rou_Fan',
    '蛋挞': 'Egg_tart',
    '猪扒包': 'Pork_chop_bun',
    '云吞面': 'Wonton_noodles',
    '菠萝油': 'Pineapple_bun',
    '粽子': 'Zongzi',
    '饺子': 'Jiaozi',
    '豆腐': 'Tofu',
    '月饼': 'Mooncake',
    '烧饼': 'Shaobing',
    '年糕': 'Nian_gao',
    '腊肉': 'Cured_meat',
    '春卷': 'Spring_roll',
    '汤圆': 'Tangyuan',
    '油条': 'Youtiao',
    '豆浆': 'Soy_milk',
    '凉皮': 'Liangpi',
    '拉面': 'Lamian',
    '烤羊肉串': 'Chuanr',
    '炒肝': 'Chaogan',
    '爆肚': 'Baodu',
    '煎饼果子': 'Jianbing',
    '羊蝎子': 'Lamb_spine_hot_pot',
    '糖火烧': 'Tang_huoshao',
    '贴饽饽熬小鱼': 'Tie_bobo_ao_xiaoyu',
    '正定八大碗': 'Zhengding_eight_bowls',
    '金凤扒鸡': 'Jinfeng_braised_chicken',
    '浑源凉粉': 'Hunyuan_liangfen',
    '太谷饼': 'Taigu_cake',
    '烧麦': 'Shumai',
    '铁锅炖': 'Iron_pot_stew',
    '杀猪菜': 'Kill_pig_dish',
    '白肉血肠': 'White_meat_blood_sausage',
    '翡翠烧麦': 'Jade_shumai',
    '大煮干丝': 'Boiled_dried_shreds',
    '叫化鸡': 'Beggar_chicken',
    '片儿川': 'Pian_er_chuan',
    '龙井虾仁': 'Longjing_shrimp',
    '温州鱼丸': 'Wenzhou_fish_balls',
    '淮南牛肉汤': 'Huainan_beef_soup',
    '黄山烧饼': 'Huangshan_shaobing',
    '土笋冻': 'Tu_sun_dong',
    '厦门沙茶面': 'Xiamen_shacha_noodles',
    '藜蒿炒腊肉': 'Artemisia_fried_bacon',
    '兴国米粉鱼': 'Xingguo_rice_noodles_fish',
    '周村烧饼': 'Zhoucun_shaobing',
    '青岛啤酒配海鲜': 'Tsingtao_Beer',
    '开封灌汤包': 'Kaifeng_soup_dumplings',
    '道口烧鸡': 'Daokou_chicken',
    '三鲜豆皮': 'Sanxian_doupi',
    '潜江小龙虾': 'Qianjiang_crayfish',
    '长沙米粉': 'Changsha_rice_noodles',
    '糖油粑粑': 'Tangyou_baba',
    '广式早茶': 'Cantonese_dim_sum',
    '双皮奶': 'Double_skin_milk_pudding',
    '潮汕牛肉丸': 'Chaoshan_beef_balls',
    '螺蛳粉': 'Luosifen',
    '梧州龟苓膏': 'Guiling_gao',
    '椰子鸡': 'Coconut_chicken',
    '清补凉': 'Qingbuliang',
    '夫妻肺片': 'Fuqi_feipian',
    '钟水饺': 'Zhong_dumplings',
    '赖汤圆': 'Lai_tangyuan',
    '重庆小面': 'Chongqing_noodles',
    '遵义羊肉粉': 'Zunyi_lamb_noodles',
    '肠旺面': 'Changwan_noodles',
    '鲜花饼': 'Flower_cake',
    '饵块': 'Er_kuai',
    '藏面': 'Tibetan_noodles',
    '油泼面': 'Youpo_noodles',
    '浆水面': 'Jiangshui_noodles',
    '甜醅': 'Tianpei',
    '狗浇尿饼': 'Gou_jiao_ni_bing',
    '尕面片': 'Ga_mianpian',
    '羊肉搓面': 'Lamb_rubbed_noodles',
    '辣糊糊': 'La_huhu',
    '烤包子': 'Baked_bun',
    '拌面': 'Ban_mian',
    '大肠包小肠': 'Taiwan_sausage',
    '牛肉面': 'Taiwan_beef_noodle_soup',
    '葡国鸡': 'African_chicken',
    '免治牛肉饭': 'Minced_beef_rice',
    '车仔面': 'Cart_noodles',
    '鸡蛋仔': 'Egg_waffle',
    '桂林辣椒酱': 'Guilin_chili_sauce',
    '东山羊': 'Dongshan_lamb',
    '和乐蟹': 'Hele_crab',
    '龙抄手': 'Long_wontons',
    '宜宾燃面': 'Yibin_burning_noodles',
    '江津米花糖': 'Jiangjin_rice_candy',
    '合川桃片': 'Hechuan_peach_slices',
    '遵义鸡蛋糕': 'Zunyi_egg_cake',
    '豆花面': 'Douhua_noodles',
    '乳扇': 'Rubing',
    '菠萝饭': 'Pineapple_fried_rice',
}


def check_url(url, name):
    """检查 URL 是否可访问且包含 name"""
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=15) as resp:
            content = resp.read().decode('utf-8', errors='ignore')
            if resp.status == 200 and name in content:
                return True
    except:
        pass
    return False


def main():
    with open('data/foods.json', encoding='utf-8') as f:
        data = json.load(f)

    ok = 0
    fail = 0
    no_map = 0

    for item in data:
        name = item['name']
        if name in WIKI_MAP:
            url = f'https://en.wikipedia.org/wiki/{WIKI_MAP[name]}'
            if check_url(url, name):
                item['source'] = url
                ok += 1
            else:
                fail += 1
                print(f'FAIL: {name} -> {WIKI_MAP[name]}')
        else:
            no_map += 1
            print(f'NO MAP: {name}')

    print(f'\nok={ok}, fail={fail}, no_map={no_map}')

    with open('data/foods.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print('saved')


if __name__ == '__main__':
    main()
