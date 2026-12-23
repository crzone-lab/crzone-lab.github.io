/* FruitRabbit 3D Claw & Gacha — Plush Registry
 * 승인 원본 투명 PNG(과일토끼 50종 + 고양이·강아지 4종)를 그대로 등록한다. (AI 재드로잉 없음)
 * 나중에 Google Drive의 새 과일동물 인형 디자인을 추가할 때는 아래 FRUITS 표에
 *   'id': { file:'xxx.webp', ko:'..', en:'..', ja:'..', zh:'..', vi:'..', es:'..', r:'sr|rare|normal', tint:'#..' }
 * 한 줄만 추가하면 기계 안 인형 · 캡슐 · 진열장 · 도감 전부에 즉시 반영된다.
 */
(function () {
  'use strict';

  // ko/en/ja/zh/vi/es 과일 이름 + 희귀도(r) + 대표 색(tint) + 파일(file)
  var FRUITS = {
    watermelon:      { ko: '수박',       en: 'Watermelon',    ja: 'スイカ',         zh: '西瓜',     vi: 'Dưa hấu',      es: 'Sandía',      r: 'sr',     tint: '#ff7f95' },
    strawberry:      { ko: '딸기',       en: 'Strawberry',    ja: 'いちご',         zh: '草莓',     vi: 'Dâu tây',      es: 'Fresa',       r: 'sr',     tint: '#ff6f8f' },
    peach:           { ko: '복숭아',     en: 'Peach',         ja: 'もも',           zh: '水蜜桃',   vi: 'Đào',          es: 'Melocotón',   r: 'sr',     tint: '#ffa8b8' },
    grape:           { ko: '포도',       en: 'Grape',         ja: 'ぶどう',         zh: '葡萄',     vi: 'Nho',          es: 'Uva',         r: 'sr',     tint: '#b58cff' },
    pineapple:       { ko: '파인애플',   en: 'Pineapple',     ja: 'パイナップル',   zh: '鳳梨',     vi: 'Dứa',          es: 'Piña',        r: 'sr',     tint: '#ffcf4a' },
    mango:           { ko: '망고',       en: 'Mango',         ja: 'マンゴー',       zh: '芒果',     vi: 'Xoài',         es: 'Mango',       r: 'sr',     tint: '#ffb03a' },
    orange:          { ko: '오렌지',     en: 'Orange',        ja: 'オレンジ',       zh: '柳橙',     vi: 'Cam',          es: 'Naranja',     r: 'sr',     tint: '#ff9a3c' },
    cherry:          { ko: '체리',       en: 'Cherry',        ja: 'さくらんぼ',     zh: '櫻桃',     vi: 'Anh đào',      es: 'Cereza',      r: 'sr',     tint: '#ff5d7a' },

    apple:           { ko: '사과',       en: 'Apple',         ja: 'りんご',         zh: '蘋果',     vi: 'Táo',          es: 'Manzana',     r: 'rare',   tint: '#ff7878' },
    banana:          { ko: '바나나',     en: 'Banana',        ja: 'バナナ',         zh: '香蕉',     vi: 'Chuối',        es: 'Plátano',     r: 'rare',   tint: '#ffe066' },
    kiwi:            { ko: '키위',       en: 'Kiwi',          ja: 'キウイ',         zh: '奇異果',   vi: 'Kiwi',         es: 'Kiwi',        r: 'rare',   tint: '#9ed36a' },
    lemon:           { ko: '레몬',       en: 'Lemon',         ja: 'レモン',         zh: '檸檬',     vi: 'Chanh vàng',   es: 'Limón',       r: 'rare',   tint: '#ffe94d' },
    melon:           { ko: '멜론',       en: 'Melon',         ja: 'メロン',         zh: '哈密瓜',   vi: 'Dưa lưới',     es: 'Melón',       r: 'rare',   tint: '#a8e07a' },
    pear:            { ko: '배',         en: 'Pear',          ja: 'なし',           zh: '梨',       vi: 'Lê',           es: 'Pera',        r: 'rare',   tint: '#cbe36a' },
    blueberry:       { ko: '블루베리',   en: 'Blueberry',     ja: 'ブルーベリー',   zh: '藍莓',     vi: 'Việt quất',    es: 'Arándano',    r: 'rare',   tint: '#7f9cff' },
    hallabong:       { ko: '한라봉',     en: 'Hallabong',     ja: 'ハルラボン',     zh: '漢拏橘',   vi: 'Quýt Hallabong', es: 'Hallabong', r: 'rare',   tint: '#ffa24a' },
    'dragon-fruit':  { ko: '드래곤프룻', en: 'Dragon Fruit',  ja: 'ドラゴンフルーツ', zh: '火龍果', vi: 'Thanh long',   es: 'Pitaya',      r: 'rare',   tint: '#ff6fb5' },
    lychee:          { ko: '리치',       en: 'Lychee',        ja: 'ライチ',         zh: '荔枝',     vi: 'Vải',          es: 'Lichi',       r: 'rare',   tint: '#ff7b8a' },
    pomegranate:     { ko: '석류',       en: 'Pomegranate',   ja: 'ざくろ',         zh: '石榴',     vi: 'Lựu',          es: 'Granada',     r: 'rare',   tint: '#f05a6e' },
    papaya:          { ko: '파파야',     en: 'Papaya',        ja: 'パパイヤ',       zh: '木瓜',     vi: 'Đu đủ',        es: 'Papaya',      r: 'rare',   tint: '#ff9a5a' },
    persimmon:       { ko: '감',         en: 'Persimmon',     ja: '柿',             zh: '柿子',     vi: 'Hồng',         es: 'Caqui',       r: 'rare',   tint: '#ff8a3a' },
    coconut:         { ko: '코코넛',     en: 'Coconut',       ja: 'ココナッツ',     zh: '椰子',     vi: 'Dừa',          es: 'Coco',        r: 'rare',   tint: '#c89a6a' },

    abocado:         { ko: '아보카도',   en: 'Avocado',       ja: 'アボカド',       zh: '酪梨',     vi: 'Bơ',           es: 'Aguacate',    r: 'normal', tint: '#9bbf5a' },
    avocado:         { ko: '아보카도',   en: 'Avocado',       ja: 'アボカド',       zh: '酪梨',     vi: 'Bơ',           es: 'Aguacate',    r: 'normal', tint: '#9bbf5a' },
    berry:           { ko: '베리',       en: 'Berry',         ja: 'ベリー',         zh: '莓果',     vi: 'Quả mọng',     es: 'Baya',        r: 'normal', tint: '#e05a8a' },
    darae:           { ko: '다래',       en: 'Kiwiberry',     ja: 'サルナシ',       zh: '軟棗獼猴桃', vi: 'Kiwi nhỏ',   es: 'Kiwiberry',   r: 'normal', tint: '#9ccf70' },
    durian:          { ko: '두리안',     en: 'Durian',        ja: 'ドリアン',       zh: '榴槤',     vi: 'Sầu riêng',    es: 'Durión',      r: 'normal', tint: '#d9c46a' },
    fig:             { ko: '무화과',     en: 'Fig',           ja: 'いちじく',       zh: '無花果',   vi: 'Sung',         es: 'Higo',        r: 'normal', tint: '#b06a9a' },
    'gold-kiwi':     { ko: '골드키위',   en: 'Gold Kiwi',     ja: 'ゴールドキウイ', zh: '黃金奇異果', vi: 'Kiwi vàng',  es: 'Kiwi dorado', r: 'normal', tint: '#e8cf5a' },
    grapefruit:      { ko: '자몽',       en: 'Grapefruit',    ja: 'グレープフルーツ', zh: '葡萄柚', vi: 'Bưởi chùm',   es: 'Pomelo rosado', r: 'normal', tint: '#ff8a7a' },
    guava:           { ko: '구아바',     en: 'Guava',         ja: 'グアバ',         zh: '芭樂',     vi: 'Ổi',           es: 'Guayaba',     r: 'normal', tint: '#b6e07a' },
    jackfruit:       { ko: '잭프루트',   en: 'Jackfruit',     ja: 'ジャックフルーツ', zh: '菠蘿蜜', vi: 'Mít',         es: 'Jaka',        r: 'normal', tint: '#e2c35a' },
    jujube:          { ko: '대추',       en: 'Jujube',        ja: 'なつめ',         zh: '棗子',     vi: 'Táo tàu',      es: 'Azufaifa',    r: 'normal', tint: '#a8543a' },
    lime:            { ko: '라임',       en: 'Lime',          ja: 'ライム',         zh: '萊姆',     vi: 'Chanh xanh',   es: 'Lima',        r: 'normal', tint: '#8fdc5a' },
    longan:          { ko: '롱안',       en: 'Longan',        ja: 'リュウガン',     zh: '龍眼',     vi: 'Nhãn',         es: 'Longan',      r: 'normal', tint: '#c89a5a' },
    loquat:          { ko: '비파',       en: 'Loquat',        ja: 'びわ',           zh: '枇杷',     vi: 'Sơn trà',      es: 'Níspero',     r: 'normal', tint: '#ffb45a' },
    mangosteen:      { ko: '망고스틴',   en: 'Mangosteen',    ja: 'マンゴスチン',   zh: '山竹',     vi: 'Măng cụt',     es: 'Mangostán',   r: 'normal', tint: '#9a5ac0' },
    odi:             { ko: '오디',       en: 'Mulberry',      ja: 'マルベリー',     zh: '桑椹',     vi: 'Dâu tằm',      es: 'Mora',        r: 'normal', tint: '#7a4a9a' },
    olive:           { ko: '올리브',     en: 'Olive',         ja: 'オリーブ',       zh: '橄欖',     vi: 'Ô liu',        es: 'Aceituna',    r: 'normal', tint: '#8a9a4a' },
    'passion-fruit': { ko: '패션프루트', en: 'Passion Fruit', ja: 'パッションフルーツ', zh: '百香果', vi: 'Chanh dây', es: 'Maracuyá',   r: 'normal', tint: '#c88a4a' },
    pomero:          { ko: '포메로',     en: 'Pomelo',        ja: 'ポメロ',         zh: '柚',       vi: 'Bưởi',         es: 'Pomelo',      r: 'normal', tint: '#d8e07a' },
    rambutan:        { ko: '람부탄',     en: 'Rambutan',      ja: 'ランブータン',   zh: '紅毛丹',   vi: 'Chôm chôm',    es: 'Rambután',    r: 'normal', tint: '#f05a5a' },
    sapodilla:       { ko: '사포딜라',   en: 'Sapodilla',     ja: 'サポジラ',       zh: '人心果',   vi: 'Hồng xiêm',    es: 'Zapote',      r: 'normal', tint: '#a87a5a' },
    schisandra:      { ko: '오미자',     en: 'Schisandra',    ja: '五味子',         zh: '五味子',   vi: 'Ngũ vị tử',    es: 'Schisandra',  r: 'normal', tint: '#e05a5a' },
    'snake-fruit':   { ko: '뱀과일',     en: 'Snake Fruit',   ja: 'スネークフルーツ', zh: '蛇皮果', vi: 'Quả móng rồng', es: 'Fruto serpiente', r: 'normal', tint: '#a86a4a' },
    'sugar-apple':   { ko: '슈가애플',   en: 'Sugar Apple',   ja: 'シュガーアップル', zh: '釋迦',   vi: 'Mãng cầu',     es: 'Chirimoya',   r: 'normal', tint: '#a8d07a' },
    sweetie:         { ko: '스위티',     en: 'Sweetie',       ja: 'スウィーティー', zh: '甜橘',     vi: 'Bưởi ngọt',    es: 'Sweetie',     r: 'normal', tint: '#c8e06a' },
    tomoto:          { ko: '토마토',     en: 'Tomato',        ja: 'トマト',         zh: '番茄',     vi: 'Cà chua',      es: 'Tomate',      r: 'normal', tint: '#ff6a5a' },
    'wax-apple':     { ko: '왁스애플',   en: 'Wax Apple',     ja: 'レンブ',         zh: '蓮霧',     vi: 'Quả roi',      es: 'Manzana de cera', r: 'normal', tint: '#ff8a9a' },
    yuzu:            { ko: '유자',       en: 'Yuzu',          ja: 'ゆず',           zh: '柚子',     vi: 'Yuzu',         es: 'Yuzu',        r: 'normal', tint: '#ffd94a' }
  };

  var NAME_PAT = {
    ko: function (f) { return f + '토끼'; },
    en: function (f) { return f + ' Rabbit'; },
    ja: function (f) { return f + 'うさぎ'; },
    zh: function (f) { return f + '兔'; },
    vi: function (f) { return 'Thỏ ' + f; },
    es: function (f) { return 'Conejo ' + f; }
  };

  var ANIMALS = [
    { id: 'cat-1', file: 'cat-1.webp', r: 'rare', tint: '#f0a25a', n: { ko: '고양이', en: 'Cat', ja: 'ねこ', zh: '貓咪', vi: 'Mèo', es: 'Gato' } },
    { id: 'cat-2', file: 'cat-2.webp', r: 'rare', tint: '#b9c4d6', n: { ko: '아기고양이', en: 'Kitten', ja: 'こねこ', zh: '小貓', vi: 'Mèo con', es: 'Gatito' } },
    { id: 'dog-1', file: 'dog-1.webp', r: 'rare', tint: '#d88b4a', n: { ko: '강아지', en: 'Puppy', ja: 'こいぬ', zh: '小狗', vi: 'Cún con', es: 'Cachorro' } },
    { id: 'dog-2', file: 'dog-2.webp', r: 'rare', tint: '#e0b06a', n: { ko: '아기강아지', en: 'Doggy', ja: 'わんこ', zh: '狗狗', vi: 'Chó con', es: 'Perrito' } }
  ];

  var RARITY_POINTS = { normal: 1, rare: 3, sr: 8, jackpot: 20 };
  var BASE = 'assets/plush/';

  var items = [];
  var byId = {};

  Object.keys(FRUITS).forEach(function (id) {
    var f = FRUITS[id];
    var names = {};
    Object.keys(NAME_PAT).forEach(function (lang) { names[lang] = NAME_PAT[lang](f[lang] || f.en); });
    var it = { id: id, file: f.file || (id + '.webp'), src: BASE + (f.file || (id + '.webp')), kind: 'rabbit', rarity: f.r, tint: f.tint, names: names, fruit: f };
    items.push(it); byId[id] = it;
  });
  ANIMALS.forEach(function (a) {
    var it = { id: a.id, file: a.file, src: BASE + a.file, kind: 'animal', rarity: a.r, tint: a.tint, names: a.n };
    items.push(it); byId[a.id] = it;
  });

  var customs = [];

  window.CLAW_PLUSH = {
    BASE: BASE,
    FRUITS: FRUITS,
    RARITY_POINTS: RARITY_POINTS,
    all: function () { return items.concat(customs); },
    baseAll: function () { return items; },
    byId: function (id) { return byId[id] || customs.filter(function (c) { return c.id === id; })[0] || null; },
    name: function (it, lang) {
      if (!it) return '';
      if (it.names) return it.names[lang] || it.names.ko || it.names.en || '';
      return it.id;
    },
    rarityOf: function (id) { var it = this.byId(id); return it ? it.rarity : 'normal'; },
    pointsOf: function (id) { var it = this.byId(id); return RARITY_POINTS[(it && it.rarity) || 'normal'] || 1; },
    pool: function (rarity) { return items.filter(function (i) { return i.rarity === rarity; }); },
    superRareIds: function () { return items.filter(function (i) { return i.rarity === 'sr'; }).map(function (i) { return i.id; }); },
    /* 사용자 사진 누끼 토이 등록 (IndexedDB에서 불러온 것도 여기로) */
    addCustom: function (toy) {
      if (!toy || !toy.id) return null;
      customs = customs.filter(function (c) { return c.id !== toy.id; });
      var it = {
        id: toy.id, custom: true, src: toy.dataUrl, file: null, kind: 'custom', rarity: 'rare',
        tint: toy.tint || '#9be7ff', w: toy.w || 0, h: toy.h || 0, srcW: toy.srcW || toy.w || 1, srcH: toy.srcH || toy.h || 1,
        names: { ko: toy.name, en: toy.name, ja: toy.name, zh: toy.name, vi: toy.name, es: toy.name }
      };
      customs.push(it); byId[it.id] = it;
      return it;
    },
    removeCustom: function (id) { customs = customs.filter(function (c) { return c.id !== id; }); delete byId[id]; },
    customs: function () { return customs.slice(); },
    clearCustoms: function () { customs.forEach(function (c) { delete byId[c.id]; }); customs = []; }
  };
})();
