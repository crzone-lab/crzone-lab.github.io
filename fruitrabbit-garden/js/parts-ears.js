/* 과일토끼 꾸미기 가든 — 과일 테마 60종 + 종 고정 과일귀(토끼·고양이·강아지) + 이마 무늬 + 고양이 수염
   ※ '귀' 탭 = 현재 종의 고유 귀 모양(토끼=수박2 ┴ 완전 접합 / 고양이=둥근 삼각 / 강아지=22-01~04 +30° 처진 귀)은
      100% 그대로 유지하고, 귀 안쪽 과일 무늬와 이마 패치(반달·꼭지)만 과일 테마 60종으로 교체한다.
      → 귀를 바꿔도 눈·입·볼터치·옷·동물 종류는 변하지 않는다. 타 동물 귀(동물귀 탭)는 제거됨. (원본 512 좌표계 → G.xfOrig 로 scene 에 얹음) */
(function () {
  'use strict';
  var G = window.G, K = G.K;
  var uid = G.uid, LN = G.LN;
  function f(n) { return String(Math.round(n * 100) / 100); }
  function N(ko, en, ja, zh, vi, es) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi, es: es || en }; }

  // ---------- 과일 테마 60종 (기존 30 + v9 신규 30 · 전부 실제 먹을 수 있는 과일) ----------
  // fill = 귀 안쪽 기본(과육/껍질), inner = 밝은 속살·심, dark = 껍질 띠(테두리), stripe = 껍질 하이라이트·결,
  // seed = 씨앗, patch = 이마 반달 패치, leaf = 꼭지 잎 색
  G.FRUIT_THEMES = [
    // --- 기존 14종 유지 ---
    { id: 'watermelon', price: 0, fill: '#ed7a7a', inner: '#f7a5a5', dark: '#3f7a2a', stripe: '#96bd40', seed: '#6b2c2a', patch: '#ed7a7a', leaf: '#5aa84a', n: N('수박', 'Watermelon', 'スイカ', '西瓜', 'Dưa hấu', 'Sandía') },
    { id: 'strawberry', price: 0, fill: '#f2647a', inner: '#ff9aa8', dark: '#c9304a', stripe: '#ffb3c0', seed: '#ffe38a', patch: '#f2647a', leaf: '#5aa84a', n: N('딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây', 'Fresa') },
    { id: 'peach', price: 0, fill: '#ffb3a7', inner: '#ffd9cf', dark: '#e58f86', stripe: '#ff8f86', seed: '#e58f86', patch: '#ffc4b2', leaf: '#6fb85a', n: N('복숭아', 'Peach', 'もも', '水蜜桃', 'Đào', 'Durazno') },
    { id: 'lemon', price: 0, fill: '#ffe066', inner: '#fff3b0', dark: '#f2c94c', stripe: '#fff7d6', seed: '#f2c94c', patch: '#ffe980', leaf: '#6fb85a', n: N('레몬', 'Lemon', 'レモン', '檸檬', 'Chanh', 'Limón') },
    { id: 'apple', price: 20, fill: '#f0455e', inner: '#ff8b9c', dark: '#c9304a', stripe: '#ffb3b8', seed: '#ffe38a', patch: '#f8687c', leaf: '#5aa84a', n: N('사과', 'Apple', 'りんご', '蘋果', 'Táo', 'Manzana') },
    { id: 'kiwi', price: 30, fill: '#a8d96b', inner: '#f0fbd8', dark: '#6ea042', stripe: '#8fc457', seed: '#2c2c2c', patch: '#b7e07a', leaf: '#5aa84a', n: N('키위', 'Kiwi', 'キウイ', '奇異果', 'Kiwi', 'Kiwi') },
    { id: 'orange', price: 30, fill: '#ffa73c', inner: '#ffd08a', dark: '#e8862c', stripe: '#fff3c4', seed: '#fff3c4', patch: '#ffb75c', leaf: '#5aa84a', n: N('오렌지', 'Orange', 'オレンジ', '柳橙', 'Cam', 'Naranja') },
    { id: 'avocado', price: 40, fill: '#8fb84a', inner: '#f7e6a8', dark: '#5f8a2e', stripe: '#6fa03a', seed: '#dd8a2c', patch: '#b9d36a', leaf: '#4f8a2e', n: N('아보카도', 'Avocado', 'アボカド', '酪梨', 'Bơ', 'Aguacate') },
    { id: 'pineapple', price: 40, fill: '#ffc93c', inner: '#ffe08a', dark: '#d9962c', stripe: '#c9881f', seed: '#8f5f1e', patch: '#ffd35c', leaf: '#4f9a3f', n: N('파인애플', 'Pineapple', 'パイナップル', '鳳梨', 'Dứa', 'Piña') },
    { id: 'grapefruit', price: 40, fill: '#f47e7e', inner: '#ffb3a8', dark: '#e8b93c', stripe: '#fff3c4', seed: '#ffe0c4', patch: '#f89a8a', leaf: '#5aa84a', n: N('자몽', 'Grapefruit', 'グレープフルーツ', '葡萄柚', 'Bưởi đào', 'Toronja') },
    { id: 'grape', price: 50, fill: '#a98be0', inner: '#d3c2f5', dark: '#6a4aad', stripe: '#8e6fd0', seed: '#4f3690', patch: '#b89ce8', leaf: '#5aa84a', n: N('포도', 'Grape', 'ぶどう', '葡萄', 'Nho', 'Uva') },
    { id: 'durian', price: 50, fill: '#f7e06a', inner: '#fff3b4', dark: '#8a8a2c', stripe: '#b8b44a', seed: '#6f6f22', patch: '#f2dc7b', leaf: '#7a7a2a', n: N('두리안', 'Durian', 'ドリアン', '榴槤', 'Sầu riêng', 'Durián') },
    // --- 기존 목록 포함 + 신규 16종 (무료/저가 해금) ---
    { id: 'mango', price: 0, fill: '#ffd417', inner: '#ffe680', dark: '#ff9a1f', stripe: '#e8961a', seed: '#a86a12', patch: '#ffd417', leaf: '#7fb13a', n: N('망고', 'Mango', 'マンゴー', '芒果', 'Xoài', 'Mango') },
    { id: 'melon', price: 0, fill: '#c9e37a', inner: '#ffe2a8', dark: '#8fbf4a', stripe: '#9cc45a', seed: '#fff3c4', patch: '#d9ec95', leaf: '#6fb85a', n: N('멜론', 'Melon', 'メロン', '哈密瓜', 'Dưa lưới', 'Melón') },
    { id: 'cherry', price: 20, fill: '#ef3e56', inner: '#ff8a98', dark: '#a81d33', stripe: '#ffb3b8', seed: '#ffe0e0', patch: '#ef4b63', leaf: '#5aa84a', n: N('체리', 'Cherry', 'さくらんぼ', '櫻桃', 'Anh đào', 'Cereza') },
    { id: 'banana', price: 20, fill: '#ffe36e', inner: '#fff6c8', dark: '#e0ac1f', stripe: '#c08a18', seed: '#8a5a1a', patch: '#ffe97a', leaf: '#5aa84a', n: N('바나나', 'Banana', 'バナナ', '香蕉', 'Chuối', 'Plátano') },
    { id: 'dragonfruit', price: 0, fill: '#ff4f8f', inner: '#fff7fa', dark: '#c81d5e', stripe: '#ff8fb8', seed: '#2b2b2b', patch: '#ff6aa2', leaf: '#5aa84a', n: N('용과', 'Dragon Fruit', 'ドラゴンフルーツ', '火龍果', 'Thanh long', 'Pitahaya') },
    { id: 'blueberry', price: 0, fill: '#5a63c9', inner: '#c3c2f7', dark: '#2f3690', stripe: '#8e93e8', seed: '#23235c', patch: '#6f77dd', leaf: '#4f8a2e', n: N('블루베리', 'Blueberry', 'ブルーベリー', '藍莓', 'Việt quất', 'Arándano') },
    { id: 'lime', price: 0, fill: '#b6e36e', inner: '#e9f9b8', dark: '#2f8a2a', stripe: '#7bc34a', seed: '#ffffff', patch: '#8bcf50', leaf: '#2f8a2a', n: N('라임', 'Lime', 'ライム', '萊姆', 'Chanh xanh', 'Lima') },
    { id: 'pear', price: 0, fill: '#e9ecb0', inner: '#fffef0', dark: '#b2b84f', stripe: '#d5da85', seed: '#6b4423', patch: '#e8eba8', leaf: '#5aa84a', n: N('배', 'Pear', 'なし', '梨', 'Lê', 'Pera') },
    { id: 'pomegranate', price: 0, fill: '#d7263d', inner: '#ff5c73', dark: '#8f0f26', stripe: '#ff9aa8', seed: '#ffe0e0', patch: '#e22c4b', leaf: '#5aa84a', n: N('석류', 'Pomegranate', 'ザクロ', '石榴', 'Lựu', 'Granada') },
    { id: 'plum', price: 0, fill: '#ffb347', inner: '#ffd98a', dark: '#7a3a7a', stripe: '#a85aa8', seed: '#6a2a4a', patch: '#8e4a94', leaf: '#5aa84a', n: N('자두', 'Plum', 'プラム', '李子', 'Mận', 'Ciruela') },
    { id: 'fig', price: 0, fill: '#f26a9a', inner: '#ffb3cc', dark: '#5a2a6a', stripe: '#8f4fa8', seed: '#fff1d6', patch: '#6b3878', leaf: '#5aa84a', n: N('무화과', 'Fig', 'いちじく', '無花果', 'Vả', 'Higo') },
    { id: 'coconut', price: 0, fill: '#ffffff', inner: '#dff1ff', dark: '#7a4a2a', stripe: '#a86a3f', seed: '#a86a3f', patch: '#8a5632', leaf: '#6fb85a', n: N('코코넛', 'Coconut', 'ココナッツ', '椰子', 'Dừa', 'Coco') },
    { id: 'papaya', price: 0, fill: '#ffb044', inner: '#ffe0b0', dark: '#d9881f', stripe: '#ff8a1f', seed: '#2a2a2a', patch: '#ffad4a', leaf: '#5aa84a', n: N('파파야', 'Papaya', 'パパイヤ', '木瓜', 'Đu đủ', 'Papaya') },
    { id: 'persimmon', price: 0, fill: '#ff9a1f', inner: '#ffc66b', dark: '#c96a12', stripe: '#ffd08a', seed: '#6b3a12', patch: '#ff9a1f', leaf: '#5aa84a', n: N('감', 'Persimmon', '柿', '柿子', 'Hồng', 'Caqui') },
    { id: 'goldkiwi', price: 0, fill: '#ffd84a', inner: '#fff3b8', dark: '#8a6a3a', stripe: '#e8b93c', seed: '#2c2c2c', patch: '#ffd84a', leaf: '#5aa84a', n: N('골드키위', 'Gold Kiwi', 'ゴールドキウイ', '金奇異果', 'Kiwi vàng', 'Kiwi dorado') },
    { id: 'greenapple', price: 0, fill: '#6fc94a', inner: '#fffbe0', dark: '#2f8a2a', stripe: '#a8e07f', seed: '#5a3a1a', patch: '#6fc94a', leaf: '#2f8a2a', n: N('청사과', 'Green Apple', '青りんご', '青蘋果', 'Táo xanh', 'Manzana verde') },
    { id: 'raspberry', price: 0, fill: '#e83a72', inner: '#ff86ad', dark: '#a81d4d', stripe: '#ffb3cc', seed: '#ffe1ea', patch: '#e8437a', leaf: '#5aa84a', n: N('라즈베리', 'Raspberry', 'ラズベリー', '覆盆子', 'Mâm xôi', 'Frambuesa') },
    { id: 'yuzu', price: 0, fill: '#ffe14a', inner: '#fff7c4', dark: '#d9a012', stripe: '#fff0a0', seed: '#ffffff', patch: '#ffe14a', leaf: '#5aa84a', n: N('유자', 'Yuzu', 'ゆず', '柚子', 'Quất', 'Bergamota') },
    // --- 신규 30종 (v9 — 전부 무료(price 0), 실제 먹을 수 있는 과일, 기존 30종과 중복 0) ---
    { id: 'mandarin', price: 0, fill: '#ffa42e', inner: '#ffd27a', dark: '#e07a1a', stripe: '#fff6e0', seed: '#c95a10', patch: '#ffb545', leaf: '#4f9a3f', n: N('귤', 'Mandarin', 'みかん', '橘子', 'Quýt', 'Mandarina') },
    { id: 'hallabong', price: 0, fill: '#ff8a1f', inner: '#ffc46b', dark: '#d9640c', stripe: '#ffd08a', seed: '#a84a08', patch: '#ffa03a', leaf: '#3f8a2e', n: N('한라봉', 'Hallabong', 'ハルラボン', '漢拏峰', 'Hallabong', 'Hallabong') },
    { id: 'lychee', price: 0, fill: '#f25a6e', inner: '#fdf3f0', dark: '#b81d38', stripe: '#ff9aa8', seed: '#2a1414', patch: '#f25a6e', leaf: '#4f9a3f', n: N('리치', 'Lychee', 'ライチ', '荔枝', 'Vải', 'Lichi') },
    { id: 'mangosteen', price: 0, fill: '#6a2478', inner: '#fff6fa', dark: '#3d1048', stripe: '#b98ad0', seed: '#e8c8dc', patch: '#6a2478', leaf: '#4f9a3f', n: N('망고스틴', 'Mangosteen', 'マンゴスチン', '山竹', 'Măng cụt', 'Mangostán') },
    { id: 'passionfruit', price: 0, fill: '#8a2a5a', inner: '#ffc93c', dark: '#5a1638', stripe: '#ff9a2e', seed: '#1a1414', patch: '#8a2a5a', leaf: '#4f9a3f', n: N('패션프루트', 'Passion Fruit', 'パッションフルーツ', '百香果', 'Chanh dây', 'Maracuyá') },
    { id: 'guava', price: 0, fill: '#9ccf5a', inner: '#ffd0d8', dark: '#5f8a2e', stripe: '#ffb3c2', seed: '#e8d48a', patch: '#a8d66a', leaf: '#4f8a2e', n: N('구아바', 'Guava', 'グアバ', '芭樂', 'Ổi', 'Guayaba') },
    { id: 'starfruit', price: 0, fill: '#f2e26a', inner: '#d9e86a', dark: '#b8a02a', stripe: '#fff7c4', seed: '#8a6a1a', patch: '#f2e26a', leaf: '#5aa84a', n: N('스타프루트', 'Starfruit', 'スターフルーツ', '楊桃', 'Khế', 'Carambola') },
    { id: 'rambutan', price: 0, fill: '#e02a3a', inner: '#fff6ee', dark: '#9a1424', stripe: '#ff7a5a', seed: '#6a3a1e', patch: '#e02a3a', leaf: '#4f9a3f', n: N('람부탄', 'Rambutan', 'ランブータン', '紅毛丹', 'Chôm chôm', 'Rambután') },
    { id: 'longan', price: 0, fill: '#c99a4a', inner: '#fffaf0', dark: '#8a6428', stripe: '#e0b86a', seed: '#1e1414', patch: '#c99a4a', leaf: '#4f9a3f', n: N('롱간', 'Longan', '龍眼', '龍眼', 'Nhãn', 'Longán') },
    { id: 'jackfruit', price: 0, fill: '#b0b84a', inner: '#ffd21f', dark: '#6a7a2a', stripe: '#d4dc7a', seed: '#8a6a1a', patch: '#b8c25a', leaf: '#5a8a2e', n: N('잭프루트', 'Jackfruit', 'ジャックフルーツ', '菠蘿蜜', 'Mít', 'Jaca') },
    { id: 'apricot', price: 0, fill: '#ffb85c', inner: '#ff9a3c', dark: '#e0782a', stripe: '#ffd9a0', seed: '#7a4a22', patch: '#ffc070', leaf: '#5aa84a', n: N('살구', 'Apricot', 'あんず', '杏子', 'Mơ', 'Albaricoque') },
    { id: 'nectarine', price: 0, fill: '#ff7a5c', inner: '#ffe07a', dark: '#c9422a', stripe: '#ffc02a', seed: '#8a4a1a', patch: '#ff8a5c', leaf: '#5aa84a', n: N('천도복숭아', 'Nectarine', 'ネクタリン', '油桃', 'Xuân đào', 'Nectarina') },
    { id: 'yellowmelon', price: 0, fill: '#ffd21f', inner: '#fff4b0', dark: '#c99a10', stripe: '#ffffff', seed: '#a88a2a', patch: '#ffd82a', leaf: '#4f9a3f', n: N('참외', 'Oriental Melon', 'チャメ', '韓國香瓜', 'Dưa gang', 'Melón coreano') },
    { id: 'cantaloupe', price: 0, fill: '#ffa84a', inner: '#ffd08a', dark: '#c98a4a', stripe: '#e8d4a8', seed: '#fff3d6', patch: '#ffb35c', leaf: '#5aa84a', n: N('캔탈루프', 'Cantaloupe', 'カンタロープ', '網紋瓜', 'Dưa lưới', 'Cantalupo') },
    { id: 'honeydew', price: 0, fill: '#f2f0d8', inner: '#c8f0c0', dark: '#a8a888', stripe: '#9adf9a', seed: '#f7f7e0', patch: '#f2f0d8', leaf: '#5aa84a', n: N('허니듀', 'Honeydew', 'ハニーデュー', '白蘭瓜', 'Dưa bở', 'Melón verde') },
    { id: 'blackberry', price: 0, fill: '#3a1e4a', inner: '#6a3a80', dark: '#1a0c22', stripe: '#8a4a9a', seed: '#d4b8e0', patch: '#3a1e4a', leaf: '#4f8a2e', n: N('블랙베리', 'Blackberry', 'ブラックベリー', '黑莓', 'Mâm xôi đen', 'Mora') },
    { id: 'cranberry', price: 0, fill: '#c41e3a', inner: '#e8435a', dark: '#7a0f24', stripe: '#ff8a9a', seed: '#ffe0e0', patch: '#c41e3a', leaf: '#4f8a2e', n: N('크랜베리', 'Cranberry', 'クランベリー', '蔓越莓', 'Nam việt quất', 'Arándano rojo') },
    { id: 'redcurrant', price: 0, fill: '#d61e3a', inner: '#ff4862', dark: '#8a0e24', stripe: '#ff8a9a', seed: '#ffe0e0', patch: '#d61e3a', leaf: '#4f9a3f', n: N('레드커런트', 'Redcurrant', 'レッドカラント', '紅醋栗', 'Lý chua đỏ', 'Grosella roja') },
    { id: 'shine_muscat', price: 0, fill: '#b8e86a', inner: '#e0f7a8', dark: '#6a9a2a', stripe: '#c8f08a', seed: '#7a9a3a', patch: '#c4ee7a', leaf: '#5aa84a', n: N('샤인머스캣', 'Shine Muscat', 'シャインマスカット', '陽光玫瑰葡萄', 'Nho Shine Muscat', 'Uva Shine Muscat') },
    { id: 'kyoho', price: 0, fill: '#4a2a7a', inner: '#6a4aa8', dark: '#241048', stripe: '#9a7ad0', seed: '#1e1040', patch: '#4a2a7a', leaf: '#4f8a2e', n: N('거봉', 'Kyoho Grape', '巨峰', '巨峰葡萄', 'Nho Kyoho', 'Uva Kyoho') },
    { id: 'jujube', price: 0, fill: '#a84a2a', inner: '#f2f0c8', dark: '#6e2a14', stripe: '#d47a52', seed: '#5a2a14', patch: '#a84a2a', leaf: '#5aa84a', n: N('대추', 'Jujube', 'なつめ', '棗子', 'Táo tàu', 'Azufaifa') },
    { id: 'kumquat', price: 0, fill: '#ff9a1a', inner: '#ffd27a', dark: '#d96a08', stripe: '#ffe6b0', seed: '#fff3d0', patch: '#ffab3a', leaf: '#4f9a3f', n: N('금귤', 'Kumquat', 'きんかん', '金桔', 'Tắc', 'Kumquat') },
    { id: 'bloodorange', price: 0, fill: '#ff9a2e', inner: '#cf1f3e', dark: '#8a0f22', stripe: '#ff6a7e', seed: '#5a0a18', patch: '#ff9a2e', leaf: '#4f9a3f', n: N('블러드오렌지', 'Blood Orange', 'ブラッドオレンジ', '血橙', 'Cam máu', 'Naranja sanguina') },
    { id: 'pomelo', price: 0, fill: '#f2e08a', inner: '#ffd6d0', dark: '#c9b04a', stripe: '#f7b8b0', seed: '#f7c8c0', patch: '#f2e08a', leaf: '#5aa84a', n: N('포멜로', 'Pomelo', 'ポメロ', '文旦', 'Bưởi', 'Pomelo') },
    { id: 'reddragon', price: 0, fill: '#ff2a7a', inner: '#c81e6a', dark: '#8a0e48', stripe: '#ff7aa8', seed: '#1a1414', patch: '#ff3a88', leaf: '#4f9a3f', n: N('레드용과', 'Red Dragon Fruit', 'レッドドラゴンフルーツ', '紅火龍果', 'Thanh long ruột đỏ', 'Pitahaya roja') },
    { id: 'white_strawberry', price: 0, fill: '#fff0f0', inner: '#ffd0d8', dark: '#e8a8b8', stripe: '#ffffff', seed: '#e0283a', patch: '#ffd6de', leaf: '#4f9a3f', n: N('백딸기', 'White Strawberry', '白いちご', '白草莓', 'Dâu tây trắng', 'Fresa blanca') },
    { id: 'golden_apple', price: 0, fill: '#ffd21f', inner: '#fff3c4', dark: '#d9a010', stripe: '#fff0a0', seed: '#6a3a1a', patch: '#ffd84a', leaf: '#5aa84a', n: N('황금사과', 'Golden Apple', '黄金りんご', '黃金蘋果', 'Táo vàng', 'Manzana dorada') },
    { id: 'green_fig', price: 0, fill: '#9cc45a', inner: '#ff8aa8', dark: '#5a7a2a', stripe: '#ffc0d0', seed: '#fff1d6', patch: '#9cc45a', leaf: '#5aa84a', n: N('청무화과', 'Green Fig', '青いちじく', '青無花果', 'Vả xanh', 'Higo verde') },
    { id: 'plum_yellow', price: 0, fill: '#ffc41f', inner: '#ffe07a', dark: '#d98a10', stripe: '#fff0a0', seed: '#8a4a1a', patch: '#ffc82a', leaf: '#5aa84a', n: N('노란자두', 'Yellow Plum', '黄プラム', '黃金李', 'Mận vàng', 'Ciruela amarilla') },
    { id: 'black_cherry', price: 0, fill: '#7a1a2e', inner: '#c81e3a', dark: '#3a0a18', stripe: '#b83a52', seed: '#ffe0e0', patch: '#7a2238', leaf: '#4f9a3f', n: N('블랙체리', 'Black Cherry', 'ブラックチェリー', '黑櫻桃', 'Anh đào đen', 'Cereza negra') }
  ];
  G.fruitTheme = function (id) {
    for (var i = 0; i < G.FRUIT_THEMES.length; i++) if (G.FRUIT_THEMES[i].id === id) return G.FRUIT_THEMES[i];
    return G.FRUIT_THEMES[0];
  };

  G.STRAW_LEAF = 'M -68 6 C -60 24 -44 34 -26 30 C -30 42 -22 54 -8 44 C -4 60 2 70 8 56 C 22 66 34 54 24 42 C 44 34 60 24 68 6 C 40 -2 20 -5 0 -5 C -20 -5 -40 -2 -68 6 Z';

  // ---------- 패턴 헬퍼 ----------
  function rng(seed) { var s = seed || 5; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function dots(bb, n, fill, rx, ry, seed, xMin) {
    var out = '', rnd = rng(seed), lo = xMin || 0.15;
    for (var i = 0; i < n; i++) {
      var px = bb.x + bb.w * (lo + (1 - lo - 0.08) * rnd());
      var py = bb.y + bb.h * (0.08 + 0.84 * rnd());
      var a = Math.round(rnd() * 120 - 60);
      out += '<ellipse cx="' + f(px) + '" cy="' + f(py) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" transform="rotate(' + a + ' ' + f(px) + ' ' + f(py) + ')" fill="' + fill + '"/>';
    }
    return out;
  }
  function star5(cx, cy, ro, ri, fill) {
    var pts = [], i, a;
    for (i = 0; i < 10; i++) { a = Math.PI / 5 * i - Math.PI / 2; var r = i % 2 ? ri : ro; pts.push(f(cx + Math.cos(a) * r) + ',' + f(cy + Math.sin(a) * r)); }
    return '<path d="M ' + pts.join(' L ') + ' Z" fill="' + fill + '"/>';
  }
  // 반짝이는 알갱이(체리·석류·라즈베리 버블)
  function bubble(cx, cy, r, fill, dark, k) {
    return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '" fill="' + fill + '" stroke="' + dark + '" stroke-width="' + f(1.9 * k) + '"/>' +
      '<ellipse cx="' + f(cx - r * 0.3) + '" cy="' + f(cy - r * 0.32) + '" rx="' + f(r * 0.3) + '" ry="' + f(r * 0.2) + '" fill="#ffffff" opacity=".6" transform="rotate(-30 ' + f(cx - r * 0.3) + ' ' + f(cy - r * 0.32) + ')"/>';
  }

  // 한쪽 귀(또는 이마 패치) 영역 bb 안에 과일 무늬를 그린다. bb = {x,y,w,h}
  function fruitDeco(th, bb, seed) {
    var x = bb.x, y = bb.y, w = bb.w, h = bb.h, id = th.id, s = '', i, j, a, gx, gy;
    var k = Math.min(w, h) / 100;
    var cx = x + w * 0.52, cy = y + h * 0.54;
    if (id === 'watermelon') {
      s += dots(bb, Math.max(4, Math.round(w * h / 900)), th.seed, 5.6 * k, 3.6 * k, seed || 7, 0.12);
    } else if (id === 'strawberry') {
      s += dots(bb, Math.max(5, Math.round(w * h / 700)), th.seed, 3.4 * k, 4.4 * k, (seed || 11) + 2, 0.12);
      s += '<ellipse cx="' + f(x + w * 0.34) + '" cy="' + f(y + h * 0.35) + '" rx="' + f(w * 0.13) + '" ry="' + f(h * 0.14) + '" fill="' + th.inner + '" opacity=".55"/>';
    } else if (id === 'lemon') {
      gx = x + w * 0.54; gy = y + h * 0.52;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.32) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 6; j++) {
        a = j / 6 * Math.PI * 2 + 0.4;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.3) + ' ' + f(gy + Math.sin(a) * h * 0.38) + '" stroke="' + th.dark + '" stroke-width="' + f(2.8 * k) + '" stroke-linecap="round"/>';
      }
      s += dots(bb, 3, '#ffffff', 3 * k, 4 * k, 3, 0.55);
    } else if (id === 'apple') {
      s += '<ellipse cx="' + f(x + w * 0.38) + '" cy="' + f(y + h * 0.34) + '" rx="' + f(w * 0.15) + '" ry="' + f(h * 0.17) + '" fill="' + th.inner + '" opacity=".7"/>';
      s += dots(bb, 3, th.seed, 3 * k, 4 * k, (seed || 5) + 1, 0.45);
    } else if (id === 'melon') {
      gx = x + w * 0.52; gy = y + h * 0.54;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.33) + '" ry="' + f(h * 0.37) + '" fill="' + th.inner + '"/>';
      for (i = 1; i < 5; i++) s += '<path d="M ' + f(x + w * i / 5) + ' ' + y + ' L ' + f(x + w * i / 5 + (i % 2 ? w * 0.12 : -w * 0.12)) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(3.2 * k) + '" fill="none" opacity=".85"/>';
      for (i = 0; i < 3; i++) s += '<path d="M ' + x + ' ' + f(y + h * (0.25 + i * 0.25)) + ' Q ' + f(x + w / 2) + ' ' + f(y + h * (0.12 + i * 0.25)) + ' ' + (x + w) + ' ' + f(y + h * (0.25 + i * 0.25)) + '" stroke="' + th.stripe + '" stroke-width="' + f(2.6 * k) + '" fill="none" opacity=".7"/>';
      s += dots({ x: gx - w * 0.26, y: gy - h * 0.3, w: w * 0.52, h: h * 0.6 }, 3, th.seed, 3.2 * k, 3.6 * k, 8, 0.08);
    } else if (id === 'kiwi') {
      gx = x + w * 0.54; gy = y + h * 0.56;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.32) + '" ry="' + f(h * 0.36) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 10; j++) {
        a = j / 10 * Math.PI * 2;
        s += '<ellipse cx="' + f(gx + Math.cos(a) * w * 0.17) + '" cy="' + f(gy + Math.sin(a) * h * 0.2) + '" rx="' + f(2.6 * k) + '" ry="' + f(3.4 * k) + '" fill="' + th.seed + '"/>';
      }
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.09) + '" fill="#f7f7e0"/>';
    } else if (id === 'mango' || id === 'pineapple') {
      for (i = -2; i <= 2; i++) {
        s += '<path d="M ' + f(x + w * i * 0.24) + ' ' + y + ' L ' + f(x + w * (i * 0.24 + 0.5)) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" opacity=".8"/>';
        s += '<path d="M ' + f(x + w * (i * 0.24 + 0.5)) + ' ' + y + ' L ' + f(x + w * i * 0.24) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" opacity=".8"/>';
      }
      if (id === 'pineapple') s += dots(bb, 4, th.seed, 3 * k, 3 * k, 13, 0.2);
    } else if (id === 'peach') {
      s += '<ellipse cx="' + f(x + w * 0.36) + '" cy="' + f(y + h * 0.36) + '" rx="' + f(w * 0.16) + '" ry="' + f(h * 0.16) + '" fill="' + th.inner + '" opacity=".7"/>';
      s += '<path d="M ' + f(x + w * 0.52) + ' ' + y + ' C ' + f(x + w * 0.4) + ' ' + f(y + h * 0.35) + ' ' + f(x + w * 0.42) + ' ' + f(y + h * 0.65) + ' ' + f(x + w * 0.54) + ' ' + (y + h) + '" fill="none" stroke="' + th.dark + '" stroke-width="' + f(3.4 * k) + '" stroke-linecap="round"/>';
      s += dots(bb, 3, '#ffffff', 3 * k, 3 * k, 4, 0.55);
    } else if (id === 'avocado') {
      s += '<ellipse cx="' + f(x + w * 0.56) + '" cy="' + f(y + h * 0.56) + '" rx="' + f(w * 0.32) + '" ry="' + f(h * 0.36) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(x + w * 0.56) + '" cy="' + f(y + h * 0.62) + '" rx="' + f(w * 0.16) + '" ry="' + f(h * 0.2) + '" fill="' + th.seed + '" stroke="#8a5218" stroke-width="' + f(2.6 * k) + '"/>';
      s += '<ellipse cx="' + f(x + w * 0.5) + '" cy="' + f(y + h * 0.54) + '" rx="' + f(w * 0.05) + '" ry="' + f(h * 0.06) + '" fill="#ffffff" opacity=".5"/>';
    } else if (id === 'grapefruit') {
      gx = x + w * 0.56; gy = y + h * 0.55;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.38) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.32) + ' ' + f(gy + Math.sin(a) * h * 0.36) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(7 * k) + '" fill="' + th.fill + '" stroke="' + th.dark + '" stroke-width="' + f(2.4 * k) + '"/>';
    } else if (id === 'orange') {
      gx = x + w * 0.54; gy = y + h * 0.55;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.38) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 6; j++) {
        a = j / 6 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.32) + ' ' + f(gy + Math.sin(a) * h * 0.36) + '" stroke="' + th.dark + '" stroke-width="' + f(2.8 * k) + '" opacity=".7"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(6 * k) + '" fill="#fff3d0"/>';
    } else if (id === 'grape') {
      for (i = 0; i < 9; i++) {
        s += '<circle cx="' + f(x + w * (0.25 + (i % 3) * 0.26)) + '" cy="' + f(y + h * (0.2 + Math.floor(i / 3) * 0.25)) + '" r="' + f(Math.min(w, h) * 0.115) + '" fill="' + th.stripe + '" opacity=".85"/>';
        s += '<circle cx="' + f(x + w * (0.25 + (i % 3) * 0.26) - Math.min(w, h) * 0.03) + '" cy="' + f(y + h * (0.2 + Math.floor(i / 3) * 0.25) - Math.min(w, h) * 0.04) + '" r="' + f(Math.min(w, h) * 0.035) + '" fill="#ffffff" opacity=".45"/>';
      }
    } else if (id === 'durian') {
      for (i = 0; i < 5; i++) {
        var yy = y + h * (0.1 + i * 0.2);
        var d = '';
        for (j = 0; j <= 8; j++) d += (j ? ' L ' : 'M ') + f(x + w * j / 8) + ' ' + f(yy + (j % 2 ? h * 0.06 : 0));
        s += '<path d="' + d + '" fill="none" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" stroke-linejoin="round"/>';
      }
      s += dots(bb, 3, th.seed, 3 * k, 3 * k, 17, 0.3);
    } else if (id === 'cherry') {
      var cr = Math.min(w, h) * 0.2;
      [[0.34, 0.36], [0.68, 0.42], [0.5, 0.72]].forEach(function (p) { s += bubble(x + w * p[0], y + h * p[1], cr, th.inner, th.dark, k); });
    } else if (id === 'banana') {
      gx = x + w * 0.52;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(y + h * 0.5) + '" rx="' + f(w * 0.13) + '" ry="' + f(h * 0.32) + '" fill="' + th.inner + '" opacity=".9"/>';
      for (j = -1; j <= 1; j++) {
        s += '<path d="M ' + f(gx + j * w * 0.2) + ' ' + f(y + h * 0.08) + ' Q ' + f(gx + j * w * 0.36) + ' ' + f(y + h * 0.5) + ' ' + f(gx + j * w * 0.2) + ' ' + f(y + h * 0.92) + '" fill="none" stroke="' + th.stripe + '" stroke-width="' + f(4 * k) + '" stroke-linecap="round"/>';
      }
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(y + h * 0.93) + '" rx="' + f(w * 0.07) + '" ry="' + f(h * 0.035) + '" fill="' + th.seed + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(y + h * 0.07) + '" rx="' + f(w * 0.05) + '" ry="' + f(h * 0.025) + '" fill="' + th.seed + '"/>';
    } else if (id === 'dragonfruit') {
      s += '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(w * 0.4) + '" ry="' + f(h * 0.43) + '" fill="' + th.inner + '"/>';
      s += dots({ x: cx - w * 0.34, y: cy - h * 0.36, w: w * 0.68, h: h * 0.72 }, Math.max(9, Math.round(w * h / 430)), th.seed, 2.4 * k, 2.4 * k, 9, 0.02);
    } else if (id === 'blueberry') {
      s += '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(w * 0.37) + '" ry="' + f(h * 0.41) + '" fill="' + th.inner + '"/>';
      var br = Math.min(w, h) * 0.2;
      s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(br) + '" fill="' + th.fill + '" stroke="' + th.dark + '" stroke-width="' + f(2 * k) + '"/>';
      s += star5(cx, cy - br * 0.06, br * 0.62, br * 0.27, th.stripe);
      s += dots({ x: cx - w * 0.3, y: cy - h * 0.34, w: w * 0.6, h: h * 0.68 }, 4, th.seed, 2.6 * k, 2.6 * k, 6, 0.1);
    } else if (id === 'lime') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.37) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2 + 0.2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.35) + ' ' + f(gy + Math.sin(a) * h * 0.4) + '" stroke="' + th.stripe + '" stroke-width="' + f(2.8 * k) + '" stroke-linecap="round"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(5 * k) + '" fill="#ffffff"/>';
      s += dots({ x: gx - w * 0.28, y: gy - h * 0.32, w: w * 0.56, h: h * 0.64 }, 3, '#ffffff', 3.2 * k, 3.2 * k, 5, 0.1);
      s += dots({ x: gx - w * 0.28, y: gy - h * 0.32, w: w * 0.56, h: h * 0.64 }, 2, th.dark, 2.2 * k, 2.2 * k, 15, 0.1);
    } else if (id === 'pear') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.36) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(gx - 7 * k) + '" cy="' + f(gy + 1 * k) + '" rx="' + f(4 * k) + '" ry="' + f(6.2 * k) + '" fill="' + th.seed + '" transform="rotate(-16 ' + f(gx - 7 * k) + ' ' + f(gy + 1 * k) + ')"/>';
      s += '<ellipse cx="' + f(gx + 7 * k) + '" cy="' + f(gy + 1 * k) + '" rx="' + f(4 * k) + '" ry="' + f(6.2 * k) + '" fill="' + th.seed + '" transform="rotate(16 ' + f(gx + 7 * k) + ' ' + f(gy + 1 * k) + ')"/>';
      s += '<path d="M ' + f(gx) + ' ' + f(gy - h * 0.3) + ' L ' + f(gx) + ' ' + f(gy + h * 0.32) + '" stroke="' + th.stripe + '" stroke-width="' + f(2.4 * k) + '" stroke-linecap="round" opacity=".8"/>';
      s += dots(bb, 6, th.dark, 1.9 * k, 1.9 * k, 12, 0.2);
    } else if (id === 'pomegranate') {
      var pr = Math.min(w, h) * 0.125;
      [[0.34, 0.28], [0.66, 0.3], [0.5, 0.48], [0.3, 0.64], [0.68, 0.66], [0.5, 0.82]].forEach(function (p) { s += bubble(x + w * p[0], y + h * p[1], pr, th.inner, th.dark, k); });
    } else if (id === 'plum') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.36) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      for (j = -1; j <= 1; j++) {
        s += '<path d="M ' + f(gx + j * w * 0.16) + ' ' + f(gy + h * 0.36) + ' Q ' + f(gx + j * w * 0.24) + ' ' + f(gy) + ' ' + f(gx + j * w * 0.16) + ' ' + f(gy - h * 0.36) + '" fill="none" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" stroke-linecap="round" opacity=".75"/>';
      }
      s += '<path d="M ' + f(gx) + ' ' + f(gy - h * 0.38) + ' Q ' + f(gx - w * 0.06) + ' ' + f(gy) + ' ' + f(gx) + ' ' + f(gy + h * 0.38) + '" fill="none" stroke="' + th.seed + '" stroke-width="' + f(3.4 * k) + '" stroke-linecap="round"/>';
      s += '<ellipse cx="' + f(gx - w * 0.14) + '" cy="' + f(gy - h * 0.16) + '" rx="' + f(w * 0.09) + '" ry="' + f(h * 0.12) + '" fill="#ffffff" opacity=".55"/>';
    } else if (id === 'fig') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.37) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 10; j++) {
        a = j / 10 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.33) + ' ' + f(gy + Math.sin(a) * h * 0.38) + '" stroke="' + th.stripe + '" stroke-width="' + f(2 * k) + '" opacity=".55"/>';
        s += '<circle cx="' + f(gx + Math.cos(a) * w * 0.19) + '" cy="' + f(gy + Math.sin(a) * h * 0.22) + '" r="' + f(2.4 * k) + '" fill="' + th.seed + '"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(4.5 * k) + '" fill="' + th.stripe + '"/>';
    } else if (id === 'coconut') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.4) + '" ry="' + f(h * 0.44) + '" fill="#ffffff"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.27) + '" ry="' + f(h * 0.3) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.08) + '" cy="' + f(gy - h * 0.09) + '" rx="' + f(w * 0.09) + '" ry="' + f(h * 0.06) + '" fill="#ffffff" opacity=".85"/>';
      s += dots(bb, 4, th.stripe, 2.2 * k, 2.2 * k, 7, 0.25);
    } else if (id === 'papaya') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.38) + '" ry="' + f(h * 0.43) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.21) + '" ry="' + f(h * 0.29) + '" fill="' + th.stripe + '"/>';
      [[0, 0], [-0.08, -0.12], [0.08, -0.12], [-0.09, 0.13], [0.08, 0.14], [0, -0.2], [0, 0.22]].forEach(function (p) {
        s += '<circle cx="' + f(gx + w * p[0]) + '" cy="' + f(gy + h * p[1]) + '" r="' + f(3.2 * k) + '" fill="' + th.seed + '"/>';
      });
      s += dots({ x: gx - w * 0.3, y: gy - h * 0.34, w: w * 0.6, h: h * 0.68 }, 3, '#ffffff', 2.4 * k, 2.4 * k, 4, 0.1);
    } else if (id === 'persimmon') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.37) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.12) + '" cy="' + f(gy - h * 0.14) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.12) + '" fill="#ffffff" opacity=".55"/>';
      s += '<ellipse cx="' + f(gx + w * 0.13) + '" cy="' + f(gy + h * 0.12) + '" rx="' + f(w * 0.07) + '" ry="' + f(h * 0.08) + '" fill="#ffffff" opacity=".35"/>';
      s += dots({ x: gx - w * 0.3, y: gy - h * 0.34, w: w * 0.6, h: h * 0.68 }, 3, th.seed, 2.6 * k, 3.6 * k, 5, 0.1);
    } else if (id === 'goldkiwi') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 12; j++) {
        a = j / 12 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.32) + ' ' + f(gy + Math.sin(a) * h * 0.38) + '" stroke="' + th.stripe + '" stroke-width="' + f(2.2 * k) + '" opacity=".6"/>';
      }
      for (j = 0; j < 10; j++) {
        a = j / 10 * Math.PI * 2;
        s += '<ellipse cx="' + f(gx + Math.cos(a) * w * 0.18) + '" cy="' + f(gy + Math.sin(a) * h * 0.21) + '" rx="' + f(2.6 * k) + '" ry="' + f(3.4 * k) + '" fill="' + th.seed + '"/>';
      }
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.11) + '" fill="#fffbe6"/>';
    } else if (id === 'greenapple') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.36) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.12) + '" cy="' + f(gy - h * 0.12) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.12) + '" fill="#ffffff" opacity=".7"/>';
      s += '<ellipse cx="' + f(gx - 6 * k) + '" cy="' + f(gy + 2 * k) + '" rx="' + f(3.4 * k) + '" ry="' + f(5 * k) + '" fill="' + th.seed + '" transform="rotate(-15 ' + f(gx - 6 * k) + ' ' + f(gy + 2 * k) + ')"/>';
      s += '<ellipse cx="' + f(gx + 6 * k) + '" cy="' + f(gy + 2 * k) + '" rx="' + f(3.4 * k) + '" ry="' + f(5 * k) + '" fill="' + th.seed + '" transform="rotate(15 ' + f(gx + 6 * k) + ' ' + f(gy + 2 * k) + ')"/>';
      s += dots({ x: gx - w * 0.3, y: gy - h * 0.34, w: w * 0.6, h: h * 0.68 }, 3, th.stripe, 2.6 * k, 2.6 * k, 4, 0.1);
    } else if (id === 'raspberry') {
      var rr = Math.min(w, h) * 0.135;
      [[0.36, 0.24], [0.64, 0.26], [0.5, 0.44], [0.32, 0.6], [0.68, 0.62], [0.5, 0.78], [0.5, 0.6]].forEach(function (p) { s += bubble(x + w * p[0], y + h * p[1], rr, th.inner, th.dark, k); });
    } else if (id === 'yuzu') {
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.37) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 9; j++) {
        a = j / 9 * Math.PI * 2 + 0.15;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.35) + ' ' + f(gy + Math.sin(a) * h * 0.4) + '" stroke="' + th.dark + '" stroke-width="' + f(2.2 * k) + '" opacity=".55"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(5 * k) + '" fill="#ffffff"/>';
      s += '<ellipse cx="' + f(gx - w * 0.14) + '" cy="' + f(gy + h * 0.18) + '" rx="' + f(3.4 * k) + '" ry="' + f(4.6 * k) + '" fill="' + th.seed + '" stroke="' + th.dark + '" stroke-width="' + f(1.4 * k) + '" transform="rotate(-20 ' + f(gx - w * 0.14) + ' ' + f(gy + h * 0.18) + ')"/>';
      s += '<ellipse cx="' + f(gx + w * 0.15) + '" cy="' + f(gy - h * 0.16) + '" rx="' + f(3.4 * k) + '" ry="' + f(4.6 * k) + '" fill="' + th.seed + '" stroke="' + th.dark + '" stroke-width="' + f(1.4 * k) + '" transform="rotate(20 ' + f(gx + w * 0.15) + ' ' + f(gy - h * 0.16) + ')"/>';
    } else if (id === 'mandarin') {
      // 귤: 얇은 흰 속실 링 + 방사형 칸
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.35) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '" stroke="#fffaf0" stroke-width="' + f(5.6 * k) + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2 + 0.2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.31) + ' ' + f(gy + Math.sin(a) * h * 0.36) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" stroke-linecap="round" opacity=".9"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(5 * k) + '" fill="#ffffff"/>';
      s += '<ellipse cx="' + f(gx - w * 0.14) + '" cy="' + f(gy - h * 0.16) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.09) + '" fill="#ffffff" opacity=".45"/>';
    } else if (id === 'hallabong') {
      // 한라봉: 울퉁불퉁 껍질 돌기 + 볼록 꼭지
      gx = cx; gy = cy;
      s += dots(bb, Math.max(8, Math.round(w * h / 620)), th.stripe, 3.8 * k, 2.8 * k, (seed || 7) + 3, 0.1);
      s += dots(bb, Math.max(4, Math.round(w * h / 1500)), th.dark, 2.4 * k, 1.8 * k, (seed || 7) + 5, 0.15);
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy + h * 0.04) + '" rx="' + f(w * 0.25) + '" ry="' + f(h * 0.27) + '" fill="' + th.inner + '" opacity=".55"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(y + h * 0.18) + '" rx="' + f(w * 0.19) + '" ry="' + f(h * 0.12) + '" fill="' + th.fill + '" stroke="' + th.dark + '" stroke-width="' + f(3 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(y + h * 0.14) + '" rx="' + f(w * 0.09) + '" ry="' + f(h * 0.05) + '" fill="' + th.stripe + '" opacity=".9"/>';
      s += '<ellipse cx="' + f(gx - w * 0.12) + '" cy="' + f(gy - h * 0.14) + '" rx="' + f(w * 0.07) + '" ry="' + f(h * 0.08) + '" fill="#ffffff" opacity=".3"/>';
    } else if (id === 'lychee') {
      // 리치: 오돌토돌 붉은 껍질 + 반투명 흰 과육 + 윤기 검은 씨
      s += dots(bb, Math.max(8, Math.round(w * h / 700)), th.stripe, 2.6 * k, 2.2 * k, (seed || 5) + 4, 0.08);
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.33) + '" ry="' + f(h * 0.37) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.6 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy + h * 0.02) + '" rx="' + f(w * 0.17) + '" ry="' + f(h * 0.24) + '" fill="' + th.seed + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.07) + '" cy="' + f(gy - h * 0.09) + '" rx="' + f(w * 0.06) + '" ry="' + f(h * 0.09) + '" fill="#ffffff" opacity=".5"/>';
    } else if (id === 'mangosteen') {
      // 망고스틴: 진보라 두꺼운 껍질 + 하얀 마늘쪽 과육 6조각
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.33) + '" ry="' + f(h * 0.37) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(6 * k) + '"/>';
      for (j = 0; j < 6; j++) {
        a = j / 6 * Math.PI * 2 - Math.PI / 2;
        s += '<ellipse cx="' + f(gx + Math.cos(a) * w * 0.14) + '" cy="' + f(gy + Math.sin(a) * h * 0.16) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.13) + '" fill="' + th.inner + '" stroke="' + th.stripe + '" stroke-width="' + f(1.8 * k) + '" transform="rotate(' + f(a * 180 / Math.PI + 90) + ' ' + f(gx + Math.cos(a) * w * 0.14) + ' ' + f(gy + Math.sin(a) * h * 0.16) + ')"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(4 * k) + '" fill="' + th.stripe + '"/>';
    } else if (id === 'passionfruit') {
      // 패션프루트: 자주빛 껍질 + 노랑/주황 젤리 + 검은 씨 무리
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.33) + '" ry="' + f(h * 0.37) + '" fill="' + th.inner + '" stroke="' + th.fill + '" stroke-width="' + f(5 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.24) + '" ry="' + f(h * 0.28) + '" fill="' + th.stripe + '" opacity=".75"/>';
      s += dots({ x: gx - w * 0.22, y: gy - h * 0.26, w: w * 0.44, h: h * 0.52 }, Math.max(7, Math.round(w * h / 520)), th.seed, 2.4 * k, 3 * k, (seed || 9) + 5, 0.04);
      s += '<ellipse cx="' + f(gx - w * 0.1) + '" cy="' + f(gy - h * 0.14) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.08) + '" fill="#ffffff" opacity=".5"/>';
    } else if (id === 'guava') {
      // 구아바: 연두 껍질 + 연핑크 속살 + 원형 잔씨
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.35) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(3.4 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.19) + '" ry="' + f(h * 0.23) + '" fill="' + th.stripe + '" opacity=".7"/>';
      for (j = 0; j < 10; j++) {
        a = j / 10 * Math.PI * 2;
        s += '<circle cx="' + f(gx + Math.cos(a) * w * 0.15) + '" cy="' + f(gy + Math.sin(a) * h * 0.18) + '" r="' + f(2.8 * k) + '" fill="' + th.seed + '" stroke="' + th.dark + '" stroke-width="' + f(1.2 * k) + '"/>';
      }
      s += dots({ x: gx - w * 0.24, y: gy - h * 0.3, w: w * 0.48, h: h * 0.6 }, 4, th.seed, 2.2 * k, 2.2 * k, (seed || 5) + 6, 0.08);
    } else if (id === 'starfruit') {
      // 스타프루트: 5각 별 단면
      gx = cx; gy = cy;
      s += star5(gx, gy, Math.min(w, h) * 0.44, Math.min(w, h) * 0.2, th.inner);
      s += star5(gx, gy, Math.min(w, h) * 0.34, Math.min(w, h) * 0.16, th.stripe);
      for (j = 0; j < 5; j++) {
        a = j / 5 * Math.PI * 2 - Math.PI / 2;
        s += '<circle cx="' + f(gx + Math.cos(a) * w * 0.2) + '" cy="' + f(gy + Math.sin(a) * h * 0.22) + '" r="' + f(2.8 * k) + '" fill="' + th.seed + '"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(3.6 * k) + '" fill="' + th.seed + '"/>';
    } else if (id === 'rambutan') {
      // 람부탄: 빨강 돌기/털 껍질 + 흰 과육 + 갈색 씨
      for (j = 0; j < 14; j++) {
        a = j / 14 * Math.PI * 2;
        var rb1x = x + w * 0.5 + Math.cos(a) * w * 0.3, rb1y = y + h * 0.52 + Math.sin(a) * h * 0.34;
        var rb2x = x + w * 0.5 + Math.cos(a) * w * 0.47, rb2y = y + h * 0.52 + Math.sin(a) * h * 0.5;
        s += '<path d="M ' + f(rb1x) + ' ' + f(rb1y) + ' L ' + f(rb2x) + ' ' + f(rb2y) + '" stroke="' + th.stripe + '" stroke-width="' + f(3.4 * k) + '" stroke-linecap="round"/>';
        s += '<circle cx="' + f(rb2x) + '" cy="' + f(rb2y) + '" r="' + f(2.4 * k) + '" fill="' + th.dark + '"/>';
      }
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.3) + '" ry="' + f(h * 0.34) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.6 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy + h * 0.03) + '" rx="' + f(w * 0.14) + '" ry="' + f(h * 0.18) + '" fill="' + th.seed + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.06) + '" cy="' + f(gy - h * 0.08) + '" rx="' + f(w * 0.05) + '" ry="' + f(h * 0.07) + '" fill="#ffffff" opacity=".45"/>';
    } else if (id === 'longan') {
      // 롱간: 황갈색 껍질 + 반투명 흰 과육 + 검은 씨
      s += dots(bb, Math.max(5, Math.round(w * h / 1100)), th.dark, 2.2 * k, 2.2 * k, (seed || 5) + 7, 0.1);
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.31) + '" ry="' + f(h * 0.35) + '" fill="' + th.inner + '" opacity=".95" stroke="' + th.dark + '" stroke-width="' + f(2.2 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy + h * 0.02) + '" rx="' + f(w * 0.15) + '" ry="' + f(h * 0.2) + '" fill="' + th.seed + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.06) + '" cy="' + f(gy - h * 0.08) + '" rx="' + f(w * 0.05) + '" ry="' + f(h * 0.07) + '" fill="#ffffff" opacity=".5"/>';
    } else if (id === 'jackfruit') {
      // 잭프루트: 연두/황토 돌기 껍질 + 진노랑 알맹이
      for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) {
        var jfx = x + w * (0.16 + i * 0.23), jfy = y + h * (0.16 + j * 0.3 + (i % 2 ? 0.08 : 0));
        s += '<path d="M ' + f(jfx - 5 * k) + ' ' + f(jfy + 4 * k) + ' L ' + f(jfx) + ' ' + f(jfy - 6 * k) + ' L ' + f(jfx + 5 * k) + ' ' + f(jfy + 4 * k) + ' Z" fill="' + th.stripe + '" stroke="' + th.dark + '" stroke-width="' + f(1.6 * k) + '" stroke-linejoin="round"/>';
      }
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.29) + '" ry="' + f(h * 0.32) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.6 * k) + '"/>';
      [[-0.12, -0.08], [0.12, -0.06], [-0.06, 0.12], [0.1, 0.13], [0, 0.02]].forEach(function (p) {
        var bx = gx + w * p[0], by = gy + h * p[1], brad = Math.min(w, h) * 0.105;
        s += '<circle cx="' + f(bx) + '" cy="' + f(by) + '" r="' + f(brad) + '" fill="' + th.inner + '" stroke="' + th.seed + '" stroke-width="' + f(1.8 * k) + '"/>';
        s += '<circle cx="' + f(bx - brad * 0.3) + '" cy="' + f(by - brad * 0.3) + '" r="' + f(brad * 0.3) + '" fill="#ffffff" opacity=".55"/>';
      });
    } else if (id === 'apricot') {
      // 살구: 연주황 껍질 + 진살구 속살 + 갈색 핵
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.39) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy + h * 0.03) + '" rx="' + f(w * 0.13) + '" ry="' + f(h * 0.17) + '" fill="' + th.seed + '" stroke="#5a3214" stroke-width="' + f(2 * k) + '"/>';
      s += '<path d="M ' + f(gx) + ' ' + f(gy - h * 0.36) + ' Q ' + f(gx - w * 0.07) + ' ' + f(gy) + ' ' + f(gx) + ' ' + f(gy + h * 0.36) + '" fill="none" stroke="' + th.dark + '" stroke-width="' + f(2.4 * k) + '" stroke-linecap="round" opacity=".7"/>';
      s += '<ellipse cx="' + f(gx - w * 0.14) + '" cy="' + f(gy - h * 0.16) + '" rx="' + f(w * 0.09) + '" ry="' + f(h * 0.11) + '" fill="#ffffff" opacity=".55"/>';
    } else if (id === 'nectarine') {
      // 천도복숭아: 빨강+노랑 투톤 + 노랑 과육 + 씨
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.39) + '" fill="' + th.inner + '"/>';
      s += '<path d="M ' + f(gx - w * 0.34) + ' ' + f(gy) + ' A ' + f(w * 0.34) + ' ' + f(h * 0.39) + ' 0 0 1 ' + f(gx + w * 0.34) + ' ' + f(gy) + ' A ' + f(w * 0.34) + ' ' + f(h * 0.24) + ' 0 0 0 ' + f(gx - w * 0.34) + ' ' + f(gy) + ' Z" fill="' + th.fill + '" opacity=".7"/>';
      s += '<path d="M ' + f(gx) + ' ' + f(gy - h * 0.36) + ' Q ' + f(gx - w * 0.08) + ' ' + f(gy) + ' ' + f(gx) + ' ' + f(gy + h * 0.36) + '" fill="none" stroke="' + th.dark + '" stroke-width="' + f(2.6 * k) + '" stroke-linecap="round"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy + h * 0.03) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.14) + '" fill="' + th.seed + '"/>';
    } else if (id === 'yellowmelon') {
      // 참외: 선명한 노랑 + 세로 흰 줄무늬 + 중앙 씨 무리
      for (i = 1; i <= 5; i++) {
        s += '<path d="M ' + f(x + w * i / 6) + ' ' + y + ' L ' + f(x + w * i / 6) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(4 * k) + '" opacity=".9"/>';
      }
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.24) + '" ry="' + f(h * 0.3) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2 * k) + '"/>';
      s += dots({ x: gx - w * 0.18, y: gy - h * 0.22, w: w * 0.36, h: h * 0.44 }, 6, th.seed, 2.6 * k, 3.8 * k, (seed || 5) + 8, 0.05);
      s += '<ellipse cx="' + f(gx - w * 0.1) + '" cy="' + f(gy - h * 0.12) + '" rx="' + f(w * 0.07) + '" ry="' + f(h * 0.07) + '" fill="#ffffff" opacity=".55"/>';
    } else if (id === 'cantaloupe') {
      // 캔탈루프: 베이지 그물 껍질 + 주황 속살 + 중앙 씨
      for (i = -2; i <= 2; i++) {
        s += '<path d="M ' + f(x + w * i * 0.24) + ' ' + y + ' L ' + f(x + w * (i * 0.24 + 0.5)) + ' ' + (y + h) + '" stroke="' + th.dark + '" stroke-width="' + f(2.4 * k) + '" opacity=".75"/>';
        s += '<path d="M ' + f(x + w * (i * 0.24 + 0.5)) + ' ' + y + ' L ' + f(x + w * i * 0.24) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(2.4 * k) + '" opacity=".75"/>';
      }
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.3) + '" ry="' + f(h * 0.34) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.4 * k) + '"/>';
      s += dots({ x: gx - w * 0.16, y: gy - h * 0.2, w: w * 0.32, h: h * 0.42 }, 6, th.seed, 2.8 * k, 4 * k, (seed || 5) + 9, 0.05);
    } else if (id === 'honeydew') {
      // 허니듀: 연아이보리 껍질 + 연에메랄드 투명 속살
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.35) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.16) + '" ry="' + f(h * 0.2) + '" fill="' + th.stripe + '" opacity=".85"/>';
      s += dots({ x: gx - w * 0.12, y: gy - h * 0.16, w: w * 0.24, h: h * 0.36 }, 5, th.seed, 2.4 * k, 3.4 * k, (seed || 5) + 10, 0.05);
      s += '<ellipse cx="' + f(gx - w * 0.15) + '" cy="' + f(gy - h * 0.17) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.09) + '" fill="#ffffff" opacity=".6"/>';
    } else if (id === 'blackberry') {
      // 블랙베리: 진보라·검정 알갱이 클러스터 + 윤기 하이라이트
      var bbr = Math.min(w, h) * 0.125;
      [[0.36, 0.22], [0.64, 0.24], [0.5, 0.4], [0.3, 0.56], [0.7, 0.58], [0.4, 0.74], [0.62, 0.76], [0.5, 0.58], [0.5, 0.9]].forEach(function (p) {
        var bpx = x + w * p[0], bpy = y + h * p[1];
        s += '<circle cx="' + f(bpx) + '" cy="' + f(bpy) + '" r="' + f(bbr) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2 * k) + '"/>';
        s += '<ellipse cx="' + f(bpx - bbr * 0.32) + '" cy="' + f(bpy - bbr * 0.34) + '" rx="' + f(bbr * 0.32) + '" ry="' + f(bbr * 0.2) + '" fill="#ffffff" opacity=".5" transform="rotate(-30 ' + f(bpx - bbr * 0.32) + ' ' + f(bpy - bbr * 0.34) + ')"/>';
      });
    } else if (id === 'cranberry') {
      // 크랜베리: 진빨강 껍질 + 붉은 과육 + 흰 단면 무늬
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.39) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.6 * k) + '"/>';
      [[-0.13, -0.1], [0.13, -0.1], [-0.11, 0.13], [0.12, 0.12]].forEach(function (p) {
        s += '<ellipse cx="' + f(gx + w * p[0]) + '" cy="' + f(gy + h * p[1]) + '" rx="' + f(w * 0.085) + '" ry="' + f(h * 0.1) + '" fill="#ffffff" opacity=".85"/>';
      });
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(3.2 * k) + '" fill="' + th.seed + '"/>';
      s += dots({ x: gx - w * 0.24, y: gy - h * 0.28, w: w * 0.48, h: h * 0.56 }, 4, '#ffffff', 2 * k, 2 * k, (seed || 5) + 11, 0.1);
    } else if (id === 'redcurrant') {
      // 레드커런트: 투명한 루비빛 작은 알갱이 송이
      s += '<path d="M ' + f(x + w * 0.5) + ' ' + f(y + h * 0.04) + ' L ' + f(x + w * 0.5) + ' ' + f(y + h * 0.24) + '" stroke="#8a6a3a" stroke-width="' + f(3 * k) + '" stroke-linecap="round"/>';
      var rcr = Math.min(w, h) * 0.12;
      [[0.28, 0.3], [0.5, 0.27], [0.72, 0.3], [0.39, 0.48], [0.61, 0.48], [0.28, 0.62], [0.5, 0.64], [0.72, 0.62], [0.39, 0.8], [0.61, 0.8], [0.5, 0.93]].forEach(function (p) {
        s += '<circle cx="' + f(x + w * p[0]) + '" cy="' + f(y + h * p[1]) + '" r="' + f(rcr) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(1.8 * k) + '" opacity=".92"/>';
        s += '<circle cx="' + f(x + w * p[0] - rcr * 0.32) + '" cy="' + f(y + h * p[1] - rcr * 0.34) + '" r="' + f(rcr * 0.3) + '" fill="#ffffff" opacity=".6"/>';
      });
    } else if (id === 'shine_muscat') {
      // 샤인머스캣: 맑은 연두 알갱이 송이 + 연두 꼭지
      s += '<path d="M ' + f(x + w * 0.5) + ' ' + f(y + h * 0.04) + ' L ' + f(x + w * 0.5) + ' ' + f(y + h * 0.2) + '" stroke="' + th.dark + '" stroke-width="' + f(3.4 * k) + '" stroke-linecap="round"/>';
      var smr = Math.min(w, h) * 0.145;
      [[0.3, 0.3], [0.5, 0.27], [0.7, 0.3], [0.4, 0.48], [0.6, 0.48], [0.5, 0.66], [0.33, 0.65], [0.67, 0.65], [0.5, 0.85]].forEach(function (p) {
        s += bubble(x + w * p[0], y + h * p[1], smr, th.inner, th.dark, k);
      });
    } else if (id === 'kyoho') {
      // 거봉: 짙은 남보라 큰 포도 알갱이 송이
      var kyr = Math.min(w, h) * 0.15;
      [[0.3, 0.28], [0.5, 0.25], [0.7, 0.28], [0.4, 0.47], [0.6, 0.47], [0.5, 0.66], [0.32, 0.64], [0.68, 0.64], [0.5, 0.86]].forEach(function (p) {
        s += bubble(x + w * p[0], y + h * p[1], kyr, th.inner, th.dark, k);
      });
    } else if (id === 'jujube') {
      // 대추: 적갈색 매끈 껍질 + 크림/연두 속살 + 뾰족 씨
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.33) + '" ry="' + f(h * 0.38) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(3 * k) + '"/>';
      s += '<path d="M ' + f(gx) + ' ' + f(gy - h * 0.22) + ' C ' + f(gx + w * 0.1) + ' ' + f(gy - h * 0.08) + ' ' + f(gx + w * 0.08) + ' ' + f(gy + h * 0.12) + ' ' + f(gx) + ' ' + f(gy + h * 0.24) + ' C ' + f(gx - w * 0.08) + ' ' + f(gy + h * 0.12) + ' ' + f(gx - w * 0.1) + ' ' + f(gy - h * 0.08) + ' ' + f(gx) + ' ' + f(gy - h * 0.22) + ' Z" fill="' + th.seed + '" stroke="' + th.dark + '" stroke-width="' + f(1.6 * k) + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.14) + '" cy="' + f(gy - h * 0.16) + '" rx="' + f(w * 0.09) + '" ry="' + f(h * 0.1) + '" fill="#ffffff" opacity=".6"/>';
      s += dots({ x: gx - w * 0.25, y: gy - h * 0.28, w: w * 0.5, h: h * 0.56 }, 3, th.stripe, 2.4 * k, 2.4 * k, (seed || 5) + 12, 0.12);
    } else if (id === 'kumquat') {
      // 금귤: 진주황 껍질 + 앙증맞은 귤 칸 패턴
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.27) + '" ry="' + f(h * 0.31) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.2 * k) + '"/>';
      for (j = 0; j < 6; j++) {
        a = j / 6 * Math.PI * 2 + 0.35;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.24) + ' ' + f(gy + Math.sin(a) * h * 0.28) + '" stroke="' + th.dark + '" stroke-width="' + f(2.2 * k) + '"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(4.4 * k) + '" fill="#ffffff"/>';
      s += '<ellipse cx="' + f(gx - w * 0.11) + '" cy="' + f(gy - h * 0.13) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.08) + '" fill="#ffffff" opacity=".5"/>';
      s += dots(bb, 4, th.stripe, 2.2 * k, 2.2 * k, (seed || 5) + 13, 0.15);
    } else if (id === 'bloodorange') {
      // 블러드오렌지: 주황 껍질 + 루비 붉은 방사형 과육
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.35) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2.6 * k) + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2 + 0.1;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.32) + ' ' + f(gy + Math.sin(a) * h * 0.37) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" stroke-linecap="round" opacity=".9"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(5.4 * k) + '" fill="' + th.dark + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.13) + '" cy="' + f(gy - h * 0.15) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.08) + '" fill="#ffffff" opacity=".4"/>';
    } else if (id === 'pomelo') {
      // 포멜로: 연노랑 두꺼운 껍질 + 연핑크/흰 과육 방울
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.36) + '" ry="' + f(h * 0.41) + '" fill="#fff8e8" stroke="' + th.dark + '" stroke-width="' + f(3 * k) + '"/>';
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.27) + '" ry="' + f(h * 0.32) + '" fill="' + th.inner + '"/>';
      [[-0.11, -0.12], [0.11, -0.1], [-0.12, 0.12], [0.1, 0.13], [0, 0], [0, -0.2], [0, 0.2]].forEach(function (p) {
        s += '<ellipse cx="' + f(gx + w * p[0]) + '" cy="' + f(gy + h * p[1]) + '" rx="' + f(w * 0.065) + '" ry="' + f(h * 0.11) + '" fill="#fffdf6" stroke="' + th.stripe + '" stroke-width="' + f(1.4 * k) + '" opacity=".9"/>';
      });
    } else if (id === 'reddragon') {
      // 레드용과: 핫핑크 껍질 + 진마젠타 과육 + 검은깨 씨 + 녹색 비늘 잎
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.35) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '"/>';
      s += dots({ x: gx - w * 0.3, y: gy - h * 0.34, w: w * 0.6, h: h * 0.68 }, Math.max(9, Math.round(w * h / 430)), th.seed, 2.4 * k, 2.4 * k, (seed || 5) + 14, 0.03);
      s += '<ellipse cx="' + f(gx - w * 0.16) + '" cy="' + f(gy - h * 0.18) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.09) + '" fill="#ffffff" opacity=".35"/>';
      [-38, 0, 38].forEach(function (r) {
        s += '<g transform="translate(' + f(x + w * 0.5) + ' ' + f(y + h * 0.28) + ') rotate(' + r + ')"><path d="M 0 0 C ' + f(-6 * k) + ' ' + f(-12 * k) + ' ' + f(-7 * k) + ' ' + f(-24 * k) + ' 0 ' + f(-34 * k) + ' C ' + f(7 * k) + ' ' + f(-24 * k) + ' ' + f(6 * k) + ' ' + f(-12 * k) + ' 0 0 Z" fill="' + th.leaf + '" stroke="#2f6b1e" stroke-width="' + f(2.2 * k) + '"/></g>';
      });
    } else if (id === 'white_strawberry') {
      // 백딸기: 연아이보리/연핑크 딸기 + 빨간 깨 씨
      s += dots(bb, Math.max(5, Math.round(w * h / 700)), th.seed, 3.4 * k, 4.4 * k, (seed || 11) + 15, 0.12);
      s += '<ellipse cx="' + f(x + w * 0.34) + '" cy="' + f(y + h * 0.35) + '" rx="' + f(w * 0.13) + '" ry="' + f(h * 0.14) + '" fill="#ffffff" opacity=".8"/>';
      s += '<ellipse cx="' + f(x + w * 0.62) + '" cy="' + f(y + h * 0.62) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.11) + '" fill="' + th.inner + '" opacity=".8"/>';
    } else if (id === 'golden_apple') {
      // 황금사과: 황금 노랑 껍질 + 크림 속살 + 갈색 씨
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.36) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2 * k) + '"/>';
      s += '<ellipse cx="' + f(gx - w * 0.12) + '" cy="' + f(gy - h * 0.12) + '" rx="' + f(w * 0.1) + '" ry="' + f(h * 0.12) + '" fill="#ffffff" opacity=".75"/>';
      s += '<ellipse cx="' + f(gx - 6 * k) + '" cy="' + f(gy + 2 * k) + '" rx="' + f(3.4 * k) + '" ry="' + f(5 * k) + '" fill="' + th.seed + '" transform="rotate(-15 ' + f(gx - 6 * k) + ' ' + f(gy + 2 * k) + ')"/>';
      s += '<ellipse cx="' + f(gx + 6 * k) + '" cy="' + f(gy + 2 * k) + '" rx="' + f(3.4 * k) + '" ry="' + f(5 * k) + '" fill="' + th.seed + '" transform="rotate(15 ' + f(gx + 6 * k) + ' ' + f(gy + 2 * k) + ')"/>';
      s += dots({ x: gx - w * 0.3, y: gy - h * 0.34, w: w * 0.6, h: h * 0.68 }, 3, th.stripe, 2.6 * k, 2.6 * k, (seed || 5) + 16, 0.1);
    } else if (id === 'green_fig') {
      // 청무화과: 연두 껍질 + 로즈핑크 속살 + 방사형 점 씨
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.37) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '" stroke="' + th.dark + '" stroke-width="' + f(2 * k) + '"/>';
      for (j = 0; j < 10; j++) {
        a = j / 10 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.33) + ' ' + f(gy + Math.sin(a) * h * 0.38) + '" stroke="' + th.stripe + '" stroke-width="' + f(2 * k) + '" opacity=".6"/>';
        s += '<circle cx="' + f(gx + Math.cos(a) * w * 0.19) + '" cy="' + f(gy + Math.sin(a) * h * 0.22) + '" r="' + f(2.4 * k) + '" fill="' + th.seed + '"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(4.5 * k) + '" fill="' + th.stripe + '"/>';
    } else if (id === 'plum_yellow') {
      // 노란자두: 진노랑/주황빛 껍질 + 꿀색 속살 + 씨
      gx = cx; gy = cy;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.36) + '" ry="' + f(h * 0.42) + '" fill="' + th.inner + '"/>';
      for (j = -1; j <= 1; j++) {
        s += '<path d="M ' + f(gx + j * w * 0.16) + ' ' + f(gy + h * 0.36) + ' Q ' + f(gx + j * w * 0.24) + ' ' + f(gy) + ' ' + f(gx + j * w * 0.16) + ' ' + f(gy - h * 0.36) + '" fill="none" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" stroke-linecap="round" opacity=".75"/>';
      }
      s += '<path d="M ' + f(gx) + ' ' + f(gy - h * 0.36) + ' Q ' + f(gx - w * 0.06) + ' ' + f(gy) + ' ' + f(gx) + ' ' + f(gy + h * 0.36) + '" fill="none" stroke="' + th.seed + '" stroke-width="' + f(3.2 * k) + '" stroke-linecap="round"/>';
      s += '<ellipse cx="' + f(gx - w * 0.14) + '" cy="' + f(gy - h * 0.16) + '" rx="' + f(w * 0.09) + '" ry="' + f(h * 0.12) + '" fill="#ffffff" opacity=".6"/>';
      s += '<ellipse cx="' + f(gx + w * 0.05) + '" cy="' + f(gy + h * 0.06) + '" rx="' + f(w * 0.07) + '" ry="' + f(h * 0.1) + '" fill="' + th.seed + '" opacity=".85"/>';
    } else if (id === 'black_cherry') {
      // 블랙체리: 와인/버건디 껍질 + 진빨강 알맹이 + 초록 줄기
      var bcr = Math.min(w, h) * 0.19;
      [[0.36, 0.36], [0.66, 0.42], [0.5, 0.7]].forEach(function (p) { s += bubble(x + w * p[0], y + h * p[1], bcr, th.inner, th.dark, k); });
      s += '<path d="M ' + f(x + w * 0.4) + ' ' + f(y + h * 0.26) + ' Q ' + f(x + w * 0.5) + ' ' + f(y + h * 0.08) + ' ' + f(x + w * 0.58) + ' ' + f(y + h * 0.06) + '" fill="none" stroke="' + th.leaf + '" stroke-width="' + f(3.4 * k) + '" stroke-linecap="round"/>';
    }
    return s;
  }
  G.fruitDeco = fruitDeco;

  // ---------- 꼭지/잎 장식 (잎이 있는 과일만) ----------
  function leafShape(len, wid, fill, vein) {
    return '<path d="M 0 0 C ' + (-wid) + ' ' + (-len * 0.28) + ' ' + (-wid * 0.85) + ' ' + (-len * 0.72) + ' 0 ' + (-len) + ' C ' + (wid * 0.85) + ' ' + (-len * 0.72) + ' ' + wid + ' ' + (-len * 0.28) + ' 0 0 Z" fill="' + fill + '" stroke="#2f6b1e" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M 0 -2 L 0 ' + (-len * 0.82) + '" fill="none" stroke="' + (vein || '#2f6b1e') + '" stroke-width="1.6" stroke-linecap="round"/>';
  }
  var LEAF_FRUITS = { apple: 1, greenapple: 1, cherry: 1, peach: 1, plum: 1, pear: 1, mango: 1, grape: 1, strawberry: 1, persimmon: 1, pineapple: 1, banana: 1,
    mandarin: 1, hallabong: 1, kumquat: 1, bloodorange: 1, pomelo: 1, apricot: 1, nectarine: 1, cantaloupe: 1, shine_muscat: 1, kyoho: 1, jujube: 1,
    white_strawberry: 1, golden_apple: 1, green_fig: 1, plum_yellow: 1, black_cherry: 1, mangosteen: 1, guava: 1, blackberry: 1 };
  function hasLeaf(th) { return !!LEAF_FRUITS[th.id]; }
  // 로컬 원점 = 잎이 뿌리내리는 자리, 위로 자란다
  function leafAccent(th) {
    var lf = th.leaf || '#6fb85a', vein = '#2f6b1e';
    if (th.id === 'cherry') {
      return '<path d="M -8 2 C -4 -18 6 -34 12 -52" fill="none" stroke="#7a4a1e" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M 8 2 C 4 -16 -2 -30 -8 -44" fill="none" stroke="#7a4a1e" stroke-width="4.5" stroke-linecap="round"/>' +
        '<g transform="translate(10 -46) rotate(52) scale(.8)">' + leafShape(46, 17, lf, vein) + '</g>';
    }
    if (th.id === 'black_cherry') {
      // 블랙체리: 초록 줄기 + 잎
      return '<path d="M -8 2 C -4 -18 6 -34 12 -52" fill="none" stroke="' + lf + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M 8 2 C 4 -16 -2 -30 -8 -44" fill="none" stroke="' + lf + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<g transform="translate(10 -46) rotate(52) scale(.8)">' + leafShape(46, 17, lf, vein) + '</g>';
    }
    if (th.id === 'mangosteen') {
      // 망고스틴: 꼭지 꽃받침 5장
      return [0, 72, 144, 216, 288].map(function (r) { return '<g transform="rotate(' + r + ') scale(.64)">' + leafShape(40, 13, lf, vein) + '</g>'; }).join('');
    }
    if (th.id === 'mandarin' || th.id === 'hallabong' || th.id === 'kumquat' || th.id === 'bloodorange' || th.id === 'pomelo') {
      // 감귤류: 짧은 꼭지 줄기 + 잎 2장
      return '<path d="M 0 4 L 0 -12" stroke="#5a8a26" stroke-width="4" stroke-linecap="round"/>' +
        '<g transform="translate(0 -8) rotate(-38) scale(.72)">' + leafShape(42, 15, lf, vein) + '</g>' +
        '<g transform="translate(0 -8) rotate(34) scale(.62)">' + leafShape(38, 14, lf, vein) + '</g>';
    }
    if (th.id === 'persimmon') {
      return [-76, -26, 26, 76].map(function (r) { return '<g transform="rotate(' + r + ') scale(.72)">' + leafShape(34, 15, lf, vein) + '</g>'; }).join('');
    }
    if (th.id === 'pineapple') {
      return [-30, 0, 30].map(function (r, i) { return '<g transform="rotate(' + r + ') scale(.92)">' + leafShape(50, 11, i === 1 ? '#8ed36b' : lf, vein) + '</g>'; }).join('');
    }
    if (th.id === 'strawberry' || th.id === 'white_strawberry') {
      return '<path d="M 0 4 L 0 -14" stroke="#4f9a3f" stroke-width="4" stroke-linecap="round"/>' +
        [-52, 0, 52].map(function (r) { return '<g transform="translate(0 -10) rotate(' + r + ') scale(.62)">' + leafShape(40, 16, lf, vein) + '</g>'; }).join('');
    }
    if (th.id === 'grape' || th.id === 'kyoho' || th.id === 'shine_muscat') {
      return '<g transform="translate(0 -4) rotate(-40) scale(.72)">' + leafShape(44, 20, lf, vein) + '</g>' +
        '<path d="M 6 -14 C 24 -20 30 -34 22 -42 C 16 -48 8 -42 12 -34" fill="none" stroke="#5a8a26" stroke-width="3.4" stroke-linecap="round"/>';
    }
    if (th.id === 'banana') {
      return '<path d="M 0 6 L 0 -24" stroke="' + th.seed + '" stroke-width="6" stroke-linecap="round"/>' +
        '<g transform="translate(2 -22) rotate(46) scale(.55)">' + leafShape(38, 14, lf, vein) + '</g>';
    }
    return '<g transform="rotate(-34) scale(.78)">' + leafShape(44, 16, lf, vein) + '</g>' +
      '<g transform="rotate(34) scale(.78)">' + leafShape(44, 16, lf, vein) + '</g>';
  }

  function dotsAt(list, fill, rx, ry) {
    return list.map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (p[2] || 0) + ' ' + p[0] + ' ' + p[1] + ')" fill="' + fill + '"/>';
    }).join('');
  }
  // 수박 토끼귀 씨앗 위치 (수박2 원본 배치)
  var RAB_SEEDS = [[216, 52, -20], [212, 75, 15], [213, 97, -10], [220, 118, 20], [240, 58, -30], [247, 84, 10], [231, 104, -18], [236, 122, 12], [252, 72, 25], [244, 112, -12],
    [321, 55, 20], [324, 78, -15], [322, 100, 10], [313, 120, -20], [301, 68, 30], [306, 88, -10], [300, 107, 18], [290, 121, -14], [286, 70, -22], [291, 98, 14]];

  // ============================================================
  // 1) 과일토끼 — ┴ 완전 접합 토끼귀 + 이마 반달 패치 (수박2 원본 실루엣 그대로)
  // ============================================================
  var RAB_EAR_SIL = 'M 204 138 C 190 112 181 82 183 56 C 185 34 201 17 224 16 C 247 15 261 34 266 58 C 272 33 287 15 309 15 C 331 15 347 33 351 56 C 354 84 343 116 331 138 Z';
  var RAB_EAR_LINE = 'M 204 138 C 190 112 181 82 183 56 C 185 34 201 17 224 16 C 247 15 261 34 266 58 C 272 33 287 15 309 15 C 331 15 347 33 351 56 C 354 84 343 116 331 138';
  var RAB_PATCH = 'M 201 118 L 201 137 C 203 150 213 158 226 163 C 240 169 252 171 267 171 C 282 171 296 168 310 162 C 324 155 333 146 334 134 L 334 118 Z';

  function rabbitEars(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><path d="' + RAB_EAR_SIL + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<rect x="170" y="6" width="200" height="140" fill="' + th.fill + '"/>';
    // 껍질 띠 (바깥 곡선을 따라)
    s += LN('M 205 140 C 192 112 184 82 187 57 C 190 38 204 24 224 22', 15, th.dark);
    s += LN('M 330 140 C 343 112 351 82 348 57 C 345 38 331 24 311 22', 15, th.dark);
    s += LN('M 196 140 C 187 112 180 82 182 57 C 184 40 194 30 206 26', 4.5, th.stripe);
    s += LN('M 339 140 C 348 112 355 82 353 57 C 351 40 341 30 329 26', 4.5, th.stripe);
    // 무늬
    if (th.id === 'watermelon') {
      s += dotsAt(RAB_SEEDS, th.seed, 5.6, 3.4);
    } else if (th.id === 'strawberry') {
      s += dotsAt(RAB_SEEDS, th.seed, 3.6, 4.6);
    } else {
      s += fruitDeco(th, { x: 186, y: 18, w: 80, h: 118 }, 21) + fruitDeco(th, { x: 268, y: 16, w: 80, h: 118 }, 33);
    }
    // 꼭지 잎 (양쪽 귀 위쪽에 포인트)
    if (hasLeaf(th)) {
      s += '<g transform="translate(226 66) scale(.6)">' + leafAccent(th) + '</g><g transform="translate(308 64) scale(.6)">' + leafAccent(th) + '</g>';
    }
    s += '</g>';
    // 가운데 기둥(┴) + 외곽선
    s += LN('M 266 58 L 266 124', 9.5, K) + LN('M 249 127 L 283 127', 9.5, K);
    s += LN(RAB_EAR_LINE, 9.5, K);
    return s;
  }
  function rabbitForehead(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><path d="' + RAB_PATCH + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')"><rect x="196" y="114" width="142" height="62" fill="' + th.patch + '"/>';
    if (th.id === 'watermelon') {
      s += dotsAt([[239, 153, -30], [283, 148, 24], [262, 163, 0]], th.seed, 5.4, 3.2);
    } else if (th.id === 'strawberry') {
      s += dotsAt([[228, 150, -20], [252, 160, 10], [280, 155, 25], [300, 146, -10]], th.seed, 3.4, 4.2);
    } else {
      s += fruitDeco(th, { x: 205, y: 132, w: 126, h: 40 }, 9);
    }
    if (hasLeaf(th) && th.id !== 'strawberry') s += '<g transform="translate(267 160) scale(.42)">' + leafAccent(th) + '</g>';
    s += '</g>';
    return s;
  }

  // ============================================================
  // 2) 과일강아지 — 처진 과일 단면귀 (22-01~04 원본 4장 실측 그대로) + 노란 이마 반원
  //    실측(512 원본 좌표, 22-01~04 평균):
  //      · 타원 중심 (84, 210) [오른쪽 귀는 머리 축 x=255 대칭 → 426]
  //      · 반장축(세로) 82.5 × 반단축(가로) 56.3 — 타원 각도 30° (위쪽이 머리 안쪽으로 기울고 아래로 갈수록 바깥으로 벌어지는 처진 귀)
  //      · 검은 외곽선은 두께 ~9, 바깥쪽 곡선(타원 파라미터 φ 30°→275°, 시계방향)에만 둥근 캡으로.
  //        얼굴 안쪽으로 닿는 변(φ 275°→30°, 위-안쪽)은 외곽선 없이 과육이 그대로 열려 있다.
  //      · 아랫-안쪽 끝 캡 ≈ (107,274), 위(머리 부착) 캡 ≈ (128,136) — 원본과 동일
  // ============================================================
  var DOG_EAR_CX = 84, DOG_EAR_CY = 210, DOG_EAR_A = 82.5, DOG_EAR_B = 56.3, DOG_EAR_ROT = 30;
  function dogEarOne(th) {
    var id = uid(), CX = DOG_EAR_CX, CY = DOG_EAR_CY, A = DOG_EAR_A, B = DOG_EAR_B;
    var isMango = (th.id === 'mango');
    var s = '<defs><clipPath id="' + id + '"><ellipse cx="' + CX + '" cy="' + CY + '" rx="' + B + '" ry="' + A + '"/></clipPath></defs>';
    s += '<g transform="rotate(' + DOG_EAR_ROT + ' ' + CX + ' ' + CY + ')">';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<rect x="' + f(CX - 70) + '" y="' + f(CY - 90) + '" width="140" height="184" fill="' + th.dark + '"/>';
    // 망고(22-01)는 껍질(주황) 띠가 위-안쪽(머리 부착 쪽)에, 나머지 과일은 바깥쪽에 돈다
    if (isMango) s += '<ellipse cx="' + f(CX - 6) + '" cy="' + f(CY + 8) + '" rx="' + f(B - 2) + '" ry="' + f(A - 6) + '" fill="' + th.fill + '"/>';
    else s += '<ellipse cx="' + f(CX + 10) + '" cy="' + CY + '" rx="' + f(B - 4) + '" ry="' + f(A - 4) + '" fill="' + th.fill + '"/>';
    s += fruitDeco(th, { x: CX - 52, y: CY - 82, w: 112, h: 164 }, 15);
    if (isMango) {
      // 원본 22-01 망고 잎(위쪽 가로로 누운 잎 + 짧은 줄기): 타원 중심 기준 로컬 좌표
      s += '<g transform="translate(' + CX + ' ' + CY + ')">' +
        '<path d="M -49 -26 C -45 -46 -28 -60 -18 -73 C -2 -79 8 -79 13 -77 C 10 -68 0 -61 -9 -58 C -22 -49 -36 -38 -49 -26 Z" fill="#7fb13a" stroke="#5a8a26" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M 6 -70 C 12 -66 16 -62 17 -58 M 2 -74 C 4 -80 6 -83 8 -85" fill="none" stroke="#5a8a26" stroke-width="4" stroke-linecap="round"/></g>';
    } else if (th.id === 'strawberry') {
      s += '<path d="M 66 142 C 84 122 118 122 138 136 C 114 150 86 152 66 142 Z" fill="#5aa84a" stroke="#3f8a34" stroke-width="4"/>';
    } else if (th.id === 'watermelon') {
      // 껍질 띠(연초록) 바깥쪽
      s += '<path d="M 70 126 C 30 160 14 230 34 286 C 22 230 36 160 78 140 Z" fill="' + th.stripe + '"/>';
    } else if (hasLeaf(th)) {
      s += '<g transform="translate(' + f(CX - 8) + ' ' + f(CY - 48) + ') scale(.8)">' + leafAccent(th) + '</g>';
    }
    s += '</g>';
    // 바깥쪽 곡선 외곽선 — 타원보다 4.6 바깥 궤적을 두께 9.2 로, φ 30°→275° (시계방향, round cap)
    var RXO = B + 4.6, RYO = A + 4.6;
    var a0 = 30 * Math.PI / 180, a1 = 275 * Math.PI / 180;
    var p0x = f(CX + RXO * Math.cos(a0)), p0y = f(CY + RYO * Math.sin(a0));
    var p1x = f(CX + RXO * Math.cos(a1)), p1y = f(CY + RYO * Math.sin(a1));
    s += '<path d="M ' + p0x + ' ' + p0y + ' A ' + f(RXO) + ' ' + f(RYO) + ' 0 1 1 ' + p1x + ' ' + p1y + '" fill="none" stroke="' + K + '" stroke-width="9.2" stroke-linecap="round"/>';
    s += '</g>';
    return s;
  }
  function dogEars(th) {
    var one = dogEarOne(th);
    // 머리 타원 중심이 x=255 이므로 대칭축도 510 (512-84=428 이 아니라 426 — 원본 실측 423.8 에 맞춤)
    return one + '<g transform="translate(510 0) scale(-1 1)">' + one + '</g>';
  }
  function dogForehead(th) {
    var id = uid(), id2 = uid();
    // 머리 타원(255,233.78,190.78,152.96) 안쪽으로 클립 후, 머리 호를 다시 덮어 선명하게
    var s = '<defs><clipPath id="' + id + '"><ellipse cx="255" cy="233.78" rx="186.5" ry="149"/></clipPath>' +
      '<clipPath id="' + id2 + '"><rect x="180" y="70" width="150" height="70"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')"><g clip-path="url(#' + id2 + ')"><ellipse cx="255" cy="86" rx="70" ry="45" fill="' + th.patch + '"/></g></g>';
    // 머리 윗 호 덧그리기 (원본처럼 패치 위로 검은 호가 지나간다)
    var d = '';
    for (var i = 0; i <= 40; i++) {
      var a = (-159 + (137.5 * i / 40)) * Math.PI / 180;
      d += (i ? ' L ' : 'M ') + f(255 + 190.78 * Math.cos(a)) + ' ' + f(233.78 + 152.96 * Math.sin(a));
    }
    s += LN(d, 9.6, K);
    return s;
  }

  // ============================================================
  // 3) 과일고양이 (2026-12-22 원본 3장 기준 재제작)
  //    머리 타원: cx 256, cy 262, rx 166, ry 130 (넓고 빵빵한 만두형)
  //    부드러운 둥근 삼각귀가 양쪽으로 적당히 벌어지고, 귀 밑변은 머리 타원 호를 그대로 따라간다.
  // ============================================================
  var CAT_EAR_LINE = 'M 110 198 L 129 102 Q 136 74 160 82 Q 182 90 203 140';
  var CAT_EAR_ARC = 'A 166 130 0 0 0 110 198';
  var CAT_EAR_SIL = CAT_EAR_LINE + ' ' + CAT_EAR_ARC + ' Z';
  function catEarOne(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><path d="' + CAT_EAR_SIL + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<rect x="90" y="70" width="130" height="130" fill="' + th.fill + '"/>';
    // 바깥쪽 껍질 띠 (수박=연두 테두리, 아보카도=초록 테두리 등)
    s += LN('M 116 200 L 136 102 Q 142 84 159 88', 15, th.dark);
    s += LN('M 122 200 L 142 106 Q 147 94 158 93', 4.5, th.stripe);
    s += fruitDeco(th, { x: 122, y: 84, w: 80, h: 112 }, 27);
    if (hasLeaf(th)) s += '<g transform="translate(162 138) scale(.56)">' + leafAccent(th) + '</g>';
    s += '</g>';
    s += LN(CAT_EAR_LINE, 9.5, K);
    return s;
  }
  function catEars(th) {
    var one = catEarOne(th);
    return one + '<g transform="translate(512 0) scale(-1 1)">' + one + '</g>';
  }
  function catForehead(th) {
    var id = uid(), idp = uid();
    var s = '<defs><clipPath id="' + id + '"><ellipse cx="256" cy="262" rx="163" ry="127"/></clipPath>' +
      '<clipPath id="' + idp + '"><ellipse cx="256" cy="136" rx="54" ry="46"/></clipPath></defs>';
    if (th.id === 'strawberry') {
      // 딸기 고양이: 초록 꼭지 잎 패치
      s += '<g clip-path="url(#' + id + ')"><g transform="translate(256 130) scale(.94)"><path d="' + G.STRAW_LEAF + '" fill="#7cc56a" stroke="#4f9a3f" stroke-width="3"/></g></g>';
    } else if (th.id === 'watermelon' || th.id === 'avocado') {
      // 수박=주황/빨강 이마 반원 · 아보카도=갈색 이마 반원 (v6 그대로)
      var pc = (th.id === 'watermelon') ? '#ff7b45' : '#d0812a';
      s += '<g clip-path="url(#' + id + ')"><ellipse cx="256" cy="136" rx="54" ry="46" fill="' + pc + '"/>' +
        (th.id === 'watermelon' ? '<path d="M 232 142 q 8 -6 14 0 M 264 142 q 8 -6 14 0" stroke="#c9304a" stroke-width="4" fill="none" stroke-linecap="round"/>' : '') +
        '</g>';
    } else {
      // 과일별 이마 반달 패치 + 속 무늬 + 꼭지
      s += '<g clip-path="url(#' + id + ')"><ellipse cx="256" cy="136" rx="54" ry="46" fill="' + th.patch + '"/>' +
        '<g clip-path="url(#' + idp + ')">' + fruitDeco(th, { x: 204, y: 112, w: 104, h: 78 }, 12) + '</g>' +
        (hasLeaf(th) ? '<g clip-path="url(#' + idp + ')"><g transform="translate(256 176) scale(.48)">' + leafAccent(th) + '</g></g>' : '') +
        '</g>';
    }
    // 머리 윗 호
    var d = '';
    for (var i = 0; i <= 40; i++) {
      var a = (-125 + (70 * i / 40)) * Math.PI / 180;
      d += (i ? ' L ' : 'M ') + f(256 + 166 * Math.cos(a)) + ' ' + f(262 + 130 * Math.sin(a));
    }
    s += LN(d, 9.6, K);
    return s;
  }
  // 수염 3가닥 (고양이 전용 레이어) — 넓은 볼 바깥 곡선을 따라 위/가운데/아래로 짧고 또렷하게
  G.whiskersSVG = function () {
    var c = '#4b1f16', sw = 5.6;
    return LN('M 126 262 L 74 252', sw, c) + LN('M 122 284 L 66 283', sw, c) + LN('M 126 306 L 74 314', sw, c) +
      LN('M 386 262 L 438 252', sw, c) + LN('M 390 284 L 446 283', sw, c) + LN('M 386 306 L 438 314', sw, c);
  };
  // 꼬리 — 원본 고양이 레퍼런스는 정면에서 꼬리가 보이지 않는다 (긴 꼬리 제거)
  G.catTailSVG = function () { return ''; };

  // ---------- 종별 기본 귀·이마 무늬 ----------
  G.fruitEarsSVG = function (species, th) {
    if (species === 'cat') return catEars(th);
    if (species === 'dog') return dogEars(th);
    return rabbitEars(th);
  };
  G.foreheadMarkSVG = function (species, th) {
    if (species === 'cat') return catForehead(th);
    if (species === 'dog') return dogForehead(th);
    return rabbitForehead(th);
  };

  // ============================================================
  // '귀' 탭 파츠 등록 — 3종 × 60종 과일 테마 (같은 종의 고유 귀 형태를 과일 무늬로 교체, 종별 귀 모양 고정)
  // ============================================================
  var SP_SUF = {
    rabbit: { ko: '토끼귀', en: 'Bunny Ears', ja: 'うさぎの耳', zh: '兔兔耳', vi: 'Tai thỏ', es: 'Orejas de conejo' },
    cat: { ko: '고양이귀', en: 'Kitty Ears', ja: 'ねこの耳', zh: '貓咪耳', vi: 'Tai mèo', es: 'Orejas de gatito' },
    dog: { ko: '강아지귀', en: 'Puppy Ears', ja: 'わんこの耳', zh: '狗狗耳', vi: 'Tai cún', es: 'Orejas de perrito' }
  };
  ['rabbit', 'cat', 'dog'].forEach(function (sp) {
    var sf = SP_SUF[sp], tag = sp.charAt(0);
    G.FRUIT_THEMES.forEach(function (th) {
      G.addPart({
        id: 'ears_' + tag + '_' + th.id, cat: 'ears', sp: sp, price: th.price, theme: th.id,
        n: N(th.n.ko + ' ' + sf.ko, th.n.en + ' ' + sf.en, th.n.ja + 'の' + sf.ja, th.n.zh + sf.zh, sf.vi + ' ' + th.n.vi, sf.es + ' ' + th.n.es),
        draw: function () { return G.fruitEarsSVG(sp, th); }
      });
    });
  });

})();
