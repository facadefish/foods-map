// Exhibition copy references existing reviewed stories. Geographic roles are
// explicit: a textual witness or regional illustration is not an origin claim.
export const JOURNEYS = [
  {
    id: 'food-022', model: 'dongpo-pork', name: '东坡肉', theme: '人物与烟火',
    number: '壹', region: '黄州', location: [114.88, 30.45], locationRole: '《猪肉颂》文本见证地',
    heading: ['一锅慢火', '煨进人间岁月'],
    intro: '从一味东坡肉，走近苏轼笔下的日常。山河有远近，烟火有回响。',
    summary: '苏轼《猪肉颂》写下黄州猪肉的火候与水量，让一顿日常饮食留在了文字里。',
    accent: '#a34b31',
  },
  {
    id: 'food-067', model: 'zongzi', name: '粽子', theme: '节俗与时令',
    number: '贰', region: '江南', location: [119.4, 30.2], locationRole: '节俗文化展示位置，非唯一起源点',
    heading: ['一叶包山河', '一味过端阳'],
    intro: '叶包谷物，细绳系结。沿着一枚粽子的形与味，读一段被记下的生活。',
    summary: '《太平御览》引《风土记》，保存了以菰叶裹黍米、灰汁煮熟的粽类做法。',
    accent: '#637646',
  },
  {
    id: 'food-068', model: 'dumplings', name: '饺子', theme: '城市与日常',
    number: '叁', region: '成都', location: [104.07, 30.67], locationRole: '《成都通览》地方文本见证地',
    heading: ['褶里藏百味', '一城有烟火'],
    intro: '一张面皮，一道褶。一座城市的饮食日常，可以从一个熟悉的名字读起。',
    summary: '1909 年《成都通览》列出多种饺子名目，留下了晚清成都饮食生活的一角。',
    accent: '#b38b51',
  },
  {
    id: 'food-070', model: 'mooncake', name: '月饼', theme: '月色与团圆',
    number: '肆', region: '北京', location: [116.4, 39.9], locationRole: '《燕京岁时记》地方节俗见证地',
    heading: ['一轮月色', '照见人间团圆'],
    intro: '圆圆一饼，把一年里的惦念收拢。在一页岁时记里，遇见旧京的中秋。',
    summary: '1906 年初刊的《燕京岁时记》，记录了清末北京月饼的店铺、形制与“团圆饼”称呼。',
    accent: '#9b7739',
  },
  {id:'food-001',model:null,name:'北京烤鸭',theme:'炉火与传承',number:'伍',region:'北京',location:[116.4,39.9],locationRole:'挂炉烤鸭地方技艺展示位置',heading:['一炉果木香','半城烟火暖'],intro:'从前门的炉火，到桌边的一片薄饼。沿着挂炉烤鸭，读北京的手艺、待客与传承。',summary:'1864年开店、四道工序、师徒传授，沿全聚德一支认识北京挂炉烤鸭。',accent:'#a34b31'},
  {id:'food-007',model:null,name:'刀削面',theme:'面食与日常',number:'陆',region:'山西',location:[112.5,37.9],locationRole:'山西面食地域展示位置',heading:['一叶飞入锅','三晋有面香'],intro:'托面、运刀、起落之间，一碗刀削面，把山西人的日常变成看得见的手上功夫。',summary:'从手中飞向锅中的柳叶面片，是山西刀削面最鲜明的手工痕迹。',accent:'#a17c43'},
  {id:'food-017',model:null,name:'小笼包',theme:'指尖与城市',number:'柒',region:'上海',location:[121.5,31.2],locationRole:'南翔小笼地方技艺展示位置',heading:['一笼收江南','薄皮藏鲜汤'],intro:'从南翔镇到豫园九曲桥，一只小笼，把面点师的指尖功夫带进城市的日常。',summary:'南翔一支的薄皮、肉馅与皮冻，在蒸笼里形成一口鲜汤。',accent:'#799078'},
  {id:'food-023',model:null,name:'宁波汤圆',theme:'乡音与团圆',number:'捌',region:'宁波',location:[121.5,29.9],locationRole:'宁波汤团地方技艺展示位置',heading:['一碗白如雪','团圆在心头'],intro:'水磨糯米，包住一心芝麻。从宁波的年节餐桌，读到一座港城的甜与乡愁。',summary:'糯米粉皮与芝麻甜馅，连着宁波人的年节餐桌与街市记忆。',accent:'#798c6a'},
  {id:'food-026',model:null,name:'佛跳墙',theme:'山海与慢火',number:'玖',region:'福州',location:[119.3,26.1],locationRole:'福州坛煨技艺展示位置',heading:['一坛纳山海','慢火见闽都'],intro:'从食材的分别料理，到酒坛中的缓慢相融。循着佛跳墙，读福州宴席里的时间与分寸。',summary:'分别料理、依次装坛、微火煨制，一坛汤串起福州的山海滋味。',accent:'#9c7748'},
  {id:'food-032',model:null,name:'德州扒鸡',theme:'运河与行旅',number:'拾',region:'德州',location:[116.4,37.4],locationRole:'德州地方饮食展示位置',heading:['一鸡随客路','五香过运河'],intro:'从德州运河的码头，到南来北往的站台。看一味扒鸡，怎样随着人的旅程走远。',summary:'盘形、上色与煨焖，一只便于分享的扒鸡，陪着商旅从德州走远。',accent:'#a57443'},
  {id:'food-046',model:null,name:'麻婆豆腐',theme:'街市与调味',number:'拾壹',region:'成都',location:[104.1,30.7],locationRole:'成都地方饮食展示位置',heading:['一勺麻与辣','成都慢慢香'],intro:'从万福桥旁的一份便饭，到走向远方的川菜。一道豆腐，连着厨师、酱缸与街市生活。',summary:'豆腐的嫩、肉末的酥与豆瓣的香，在成都的一锅日常里相遇。',accent:'#a34b31'},
  {id:'food-059',model:null,name:'兰州牛肉面',theme:'黄河与匠人',number:'拾贰',region:'兰州',location:[103.8,36.1],locationRole:'兰州面食地方技艺展示位置',heading:['一碗过黄河','清汤有回声'],intro:'麦田、牧场、案板与清汤，在兰州相遇。沿着一根拉长的面，读一座城市的清晨。',summary:'制面与熬汤分别准备，再在一碗中会合，形成兰州清汤牛肉面的地方风味。',accent:'#9d864b'},
];

export function getJourney(id) {
  return JOURNEYS.find(journey => journey.id === id) || null;
}

export function exhibitionPoint([lng, lat], height = .22) {
  return [(lng - 104) * .145, height, (36 - lat) * .18];
}
