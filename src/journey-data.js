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
];

export function getJourney(id) {
  return JOURNEYS.find(journey => journey.id === id) || null;
}

export function exhibitionPoint([lng, lat], height = .22) {
  return [(lng - 104) * .145, height, (36 - lat) * .18];
}
