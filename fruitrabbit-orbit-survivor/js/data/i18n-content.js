// FruitRabbit: Orbit Survivor — per-language content names (ko · en · ja · zh-TW · vi)
// Fruits, cards, chapters and grades keep ko/en in data.js; the rest lives here.
export const CONTENT_LANGS = ['ko', 'en', 'ja', 'zh-TW', 'vi'];

function pick(arr, lang) {
  const i = CONTENT_LANGS.indexOf(lang);
  return (i >= 0 && arr[i]) || arr[1] || arr[0] || '';
}

export const FRUIT_NAMES = {
  watermelon: ['수박토끼', 'Watermelon Rabbit', 'スイカうさぎ', '西瓜兔', 'Thỏ dưa hấu'],
  melon: ['멜론토끼', 'Melon Rabbit', 'メロンうさぎ', '洋香瓜兔', 'Thỏ dưa lưới'],
  apple: ['사과토끼', 'Apple Rabbit', 'りんごうさぎ', '蘋果兔', 'Thỏ táo'],
  pear: ['배토끼', 'Pear Rabbit', 'なしうさぎ', '梨兔', 'Thỏ lê'],
  persimmon: ['감토끼', 'Persimmon Rabbit', '柿うさぎ', '柿子兔', 'Thỏ hồng'],
  'sugar apple': ['슈가애플토끼', 'Sugar Apple Rabbit', 'シュガーアップルうさぎ', '釋迦兔', 'Thỏ mãng cầu'],
  'wax apple': ['왁스애플토끼', 'Wax Apple Rabbit', 'レンブうさぎ', '蓮霧兔', 'Thỏ roi'],
  avocado: ['아보카도토끼', 'Avocado Rabbit', 'アボカドうさぎ', '酪梨兔', 'Thỏ bơ'],
  abocado: ['아보카도(변형)토끼', 'Avocado Rabbit (Variant)', 'アボカド（別種）うさぎ', '酪梨（變種）兔', 'Thỏ bơ (biến thể)'],
  jujube: ['대추토끼', 'Jujube Rabbit', 'なつめうさぎ', '棗兔', 'Thỏ táo đỏ'],
  loquat: ['비파토끼', 'Loquat Rabbit', 'びわうさぎ', '枇杷兔', 'Thỏ lô quất'],
  lemon: ['레몬토끼', 'Lemon Rabbit', 'レモンうさぎ', '檸檬兔', 'Thỏ chanh vàng'],
  lime: ['라임토끼', 'Lime Rabbit', 'ライムうさぎ', '青檸兔', 'Thỏ chanh xanh'],
  orange: ['오렌지토끼', 'Orange Rabbit', 'オレンジうさぎ', '柳橙兔', 'Thỏ cam'],
  yuzu: ['유자토끼', 'Yuzu Rabbit', 'ゆずうさぎ', '柚子兔', 'Thỏ yuzu'],
  hallabong: ['한라봉토끼', 'Hallabong Rabbit', 'ハルラボンうさぎ', '濟州柑橘兔', 'Thỏ hallabong'],
  grapefruit: ['자몽토끼', 'Grapefruit Rabbit', 'グレープフルーツうさぎ', '葡萄柚兔', 'Thỏ bưởi chùm'],
  sweetie: ['스위티토끼', 'Sweetie Rabbit', 'スウィーティーうさぎ', '甜橙兔', 'Thỏ sweetie'],
  pomero: ['포메로토끼', 'Pomelo Rabbit', 'ポメロうさぎ', '文旦兔', 'Thỏ bưởi'],
  schisandra: ['오미자토끼', 'Schisandra Rabbit', '五味子うさぎ', '五味子兔', 'Thỏ ngũ vị tử'],
  kiwi: ['키위토끼', 'Kiwi Rabbit', 'キウイうさぎ', '奇異果兔', 'Thỏ kiwi'],
  'gold kiwi': ['골드키위토끼', 'Gold Kiwi Rabbit', 'ゴールドキウイうさぎ', '黃金奇異果兔', 'Thỏ kiwi vàng'],
  strawberry: ['딸기토끼', 'Strawberry Rabbit', 'いちごうさぎ', '草莓兔', 'Thỏ dâu tây'],
  cherry: ['체리토끼', 'Cherry Rabbit', 'さくらんぼうさぎ', '櫻桃兔', 'Thỏ anh đào'],
  blueberry: ['블루베리토끼', 'Blueberry Rabbit', 'ブルーベリーうさぎ', '藍莓兔', 'Thỏ việt quất'],
  blueberries: ['블루베리(변형)토끼', 'Blueberry Rabbit (Variant)', 'ブルーベリー（別種）うさぎ', '藍莓（變種）兔', 'Thỏ việt quất (biến thể)'],
  pomegranate: ['석류토끼', 'Pomegranate Rabbit', 'ざくろうさぎ', '石榴兔', 'Thỏ lựu'],
  odi: ['오디토끼', 'Mulberry Rabbit', '桑の実うさぎ', '桑椹兔', 'Thỏ dâu tằm'],
  darae: ['다래토끼', 'Kiwi Berry Rabbit', 'サルナシうさぎ', '軟棗獼猴桃兔', 'Thỏ dương đào'],
  'passion fruit': ['패션프루트토끼', 'Passion Fruit Rabbit', 'パッションフルーツうさぎ', '百香果兔', 'Thỏ chanh dây'],
  olive: ['올리브토끼', 'Olive Rabbit', 'オリーブうさぎ', '橄欖兔', 'Thỏ ô liu'],
  tomoto: ['토마토토끼', 'Tomato Rabbit', 'トマトうさぎ', '番茄兔', 'Thỏ cà chua'],
  pineapple: ['파인애플토끼', 'Pineapple Rabbit', 'パイナップルうさぎ', '鳳梨兔', 'Thỏ dứa'],
  durian: ['두리안토끼', 'Durian Rabbit', 'ドリアンうさぎ', '榴槤兔', 'Thỏ sầu riêng'],
  'dragon fruit': ['용과토끼', 'Dragon Fruit Rabbit', 'ドラゴンフルーツうさぎ', '火龍果兔', 'Thỏ thanh long'],
  rambutan: ['람부탄토끼', 'Rambutan Rabbit', 'ランブータンうさぎ', '紅毛丹兔', 'Thỏ chôm chôm'],
  mangosteen: ['망고스틴토끼', 'Mangosteen Rabbit', 'マンゴスチンうさぎ', '山竹兔', 'Thỏ măng cụt'],
  'snake fruit': ['살락토끼', 'Snake Fruit Rabbit', 'サラックうさぎ', '蛇皮果兔', 'Thỏ salak'],
  jackfruit: ['잭프루트토끼', 'Jackfruit Rabbit', 'ジャックフルーツうさぎ', '菠蘿蜜兔', 'Thỏ mít'],
  guava: ['구아바토끼', 'Guava Rabbit', 'グアバうさぎ', '芭樂兔', 'Thỏ ổi'],
  coconut: ['코코넛토끼', 'Coconut Rabbit', 'ココナッツうさぎ', '椰子兔', 'Thỏ dừa'],
  fig: ['무화과토끼', 'Fig Rabbit', 'いちじくうさぎ', '無花果兔', 'Thỏ sung'],
  grape: ['포도토끼', 'Grape Rabbit', 'ぶどううさぎ', '葡萄兔', 'Thỏ nho'],
  berry: ['베리토끼', 'Berry Rabbit', 'ベリーうさぎ', '莓果兔', 'Thỏ berry'],
  lychee: ['리치토끼', 'Lychee Rabbit', 'ライチうさぎ', '荔枝兔', 'Thỏ vải'],
  longan: ['롱안토끼', 'Longan Rabbit', 'りゅうがんうさぎ', '龍眼兔', 'Thỏ nhãn'],
  sapodilla: ['사포딜라토끼', 'Sapodilla Rabbit', 'サポジラうさぎ', '人心果兔', 'Thỏ hồng xiêm'],
  banana: ['바나나토끼', 'Banana Rabbit', 'バナナうさぎ', '香蕉兔', 'Thỏ chuối'],
  mango: ['망고토끼', 'Mango Rabbit', 'マンゴーうさぎ', '芒果兔', 'Thỏ xoài'],
  papaya: ['파파야토끼', 'Papaya Rabbit', 'パパイヤうさぎ', '木瓜兔', 'Thỏ đu đủ'],
  peach: ['복숭아토끼', 'Peach Rabbit', 'ももうさぎ', '水蜜桃兔', 'Thỏ đào'],
};

export function fruitName(f, lang) {
  if (!f) return '';
  const a = FRUIT_NAMES[f.file];
  if (a) return pick(a, lang);
  return lang === 'ko' ? f.ko : f.en;
}

export const CARD_TEXT = {
  orbit_plus: { n: ['궤도 한 줄', 'Orbit +1', '軌道 +1', '軌道 +1', 'Thêm một quỹ đạo'], d: ['궤도가 1줄 늘어난다(최대 3줄)', 'One more orbit ring (max 3)', '軌道が1本増える（最大3本）', '軌道增加1圈（最多3圈）', 'Thêm 1 vòng quỹ đạo (tối đa 3 vòng)'] },
  spin_up: { n: ['더 빠르게', 'Spin Up', 'スピン加速', '加速旋轉', 'Xoay nhanh hơn'], d: ['공전 속도 +30%', 'Orbit speed +30%', '公転速度 +30%', '公轉速度 +30%', 'Tốc độ xoay +30%'] },
  merge_shock: { n: ['번개 과즙', 'Juice Lightning', '雷の果汁', '閃電果汁', 'Sét nước ép'], d: ['합체할 때 주변 130에 번개 폭발(18×Lv 피해)', 'Merges blast lightning around 130 (18×Lv)', '合体時に周囲130へ雷爆発（18×Lvダメージ）', '合體時周圍130範圍雷爆（18×Lv傷害）', 'Khi hợp thể, sét nổ quanh 130 (sát thương 18×Lv)'] },
  crit: { n: ['씨앗 명중', 'Critical Seed', '種の一撃', '種子命中', 'Hạt chuẩn xác'], d: ['치명타 확률 +15%(피해 ×1.8)', 'Critical chance +15% (×1.8 damage)', '会心率 +15%（ダメージ ×1.8）', '暴擊率 +15%（傷害 ×1.8）', 'Tỉ lệ chí mạng +15% (sát thương ×1.8)'] },
  sat_dmg: { n: ['과즙 농축', 'Concentrated Juice', '果汁濃縮', '果汁濃縮', 'Nước ép cô đặc'], d: ['위성 공격력 +25%', 'Satellite damage +25%', '衛星の攻撃力 +25%', '衛星攻擊力 +25%', 'Sát thương vệ tinh +25%'] },
  sat_size: { n: ['몸집 불리기', 'Bigger Body', '体を大きく', '變大一圈', 'To hơn'], d: ['위성 판정 반경 +12%', 'Satellite hit radius +12%', '衛星の当たり判定 +12%', '衛星判定半徑 +12%', 'Bán kính va chạm của vệ tinh +12%'] },
  knock: { n: ['철퇴 손맛', 'Heavy Hand', '鉄球の手応え', '重擊手感', 'Cú chùy nặng'], d: ['넉백 +40%', 'Knockback +40%', 'ノックバック +40%', '擊退 +40%', 'Đẩy lùi +40%'] },
  acid_amp: { n: ['진한 산성', 'Thick Acid', '濃厚な酸', '濃酸', 'Axit đậm'], d: ['산성 장판 피해 +50%', 'Acid pool damage +50%', '酸のフィールドダメージ +50%', '酸液地板傷害 +50%', 'Sát thương vũng axit +50%'] },
  seed_multi: { n: ['씨앗 세 발', 'Triple Seed', '種を三連射', '三連種子', 'Ba hạt'], d: ['씨앗 탄환 +1발', '+1 seed projectile', '種弾 +1発', '種子彈 +1發', 'Đạn hạt +1'] },
  spike_amp: { n: ['가시 폭풍', 'Spike Storm', 'トゲの嵐', '尖刺風暴', 'Bão gai'], d: ['가시 4방향 추가(8→12)', '+4 spike directions (8→12)', 'トゲが4方向増加（8→12）', '尖刺增加4方向（8→12）', 'Thêm gai 4 hướng (8→12)'] },
  magnet: { n: ['과즙 자석', 'Juice Magnet', '果汁マグネット', '果汁磁鐵', 'Nam châm nước ép'], d: ['자석 범위 +60%', 'Magnet range +60%', '磁力範囲 +60%', '磁力範圍 +60%', 'Phạm vi nam châm +60%'] },
  core_hp: { n: ['믹서 보강', 'Mixer Armor', 'ミキサー補強', '攪拌機強化', 'Gia cố máy xay'], d: ['코어 최대 체력 +30(즉시 회복)', 'Core max HP +30 (heals now)', 'コア最大HP +30（即回復）', '核心最大生命 +30（立即回復）', 'HP tối đa của lõi +30 (hồi ngay)'] },
  juice_gain: { n: ['과즙 수확', 'Juice Harvest', '果汁収穫', '果汁收成', 'Thu hoạch nước ép'], d: ['이번 판 과즙 코인 +25%', 'Juice coins this run +25%', 'このプレイのジュースコイン +25%', '本回合果汁金幣 +25%', 'Xu nước ép lượt này +25%'] },
  slow_aura: { n: ['시럽 안개', 'Syrup Mist', 'シロップの霧', '糖漿薄霧', 'Sương siro'], d: ['적 이동 속도 -15%', 'Enemy move speed -15%', '敵の移動速度 -15%', '敵人移動速度 -15%', 'Tốc độ di chuyển của địch -15%'] },
  shield_once: { n: ['한 번은 막아', 'One Free Hit', '一度は防ぐ', '擋下一次', 'Đỡ một lần'], d: ['웨이브마다 코어 피해 1회 무효', 'Block one core hit per wave', 'ウェーブごとにコアダメージ1回無効', '每波次核心傷害1次無效', 'Mỗi đợt vô hiệu 1 lần sát thương lõi'] },
  freeze_start: { n: ['차가운 시작', 'Cold Open', '冷たい幕開け', '冰冷開場', 'Khởi đầu lạnh'], d: ['웨이브 시작 시 2초 빙결', 'Freeze enemies 2s at wave start', 'ウェーブ開始時に2秒凍結', '波次開始時凍結2秒', 'Đầu mỗi đợt đóng băng 2 giây'] },
  stun_hit: { n: ['말랑 기절', 'Jelly Stun', 'ぷにぷにスタン', '軟Q暈眩', 'Choáng mềm'], d: ['타격 시 8% 확률로 0.6초 기절', '8% chance to stun 0.6s on hit', '攻撃時8%で0.6秒スタン', '命中時8%機率暈眩0.6秒', '8% cơ hội choáng 0,6 giây khi đánh'] },
  overdrive_cd: { n: ['회오리 단축', 'Vortex Ready', 'ボルテックス短縮', '漩渦縮時', 'Giảm hồi vòng xoáy'], d: ['믹서 회오리 쿨타임 -25%', 'Vortex cooldown -25%', 'ボルテックスのCD -25%', '漩渦冷卻 -25%', 'Hồi chiêu vòng xoáy -25%'] },
  orbit_sync: { n: ['궤도 공명', 'Orbit Resonance', '軌道共鳴', '軌道共鳴', 'Cộng hưởng quỹ đạo'], d: ['같은 궤도 위성 공격력 +20%', 'Same-ring satellites +20% damage', '同じ軌道の衛星攻撃力 +20%', '同軌道衛星攻擊力 +20%', 'Vệ tinh cùng vòng sát thương +20%'] },
  lucky_merge: { n: ['행운의 합체', 'Lucky Merge', '幸運の合体', '幸運合體', 'Hợp thể may mắn'], d: ['지금 가진 과일 위성 1마리 즉시 지급', 'Gift a satellite of a fruit you own', '所持している果物の衛星を1体即支給', '立即獲得1隻現有水果衛星', 'Nhận ngay 1 vệ tinh hoa quả đang có'] },
  thorns: { n: ['과즙 반사', 'Juice Thorns', '果汁反射', '果汁反射', 'Nước ép phản đòn'], d: ['코어 피격 시 주변 적에게 30 피해', 'Core hits deal 30 damage around you', 'コア被弾時に周囲の敵へ30ダメージ', '核心被擊時周圍敵人受30傷害', 'Lõi bị đánh, địch quanh nhận 30 sát thương'] },
  boss_slayer: { n: ['보스 사냥꾼', 'Boss Slayer', 'ボスハンター', '首領獵人', 'Thợ săn trùm'], d: ['보스에게 주는 피해 +35%', 'Damage to bosses +35%', 'ボスへのダメージ +35%', '對首領傷害 +35%', 'Sát thương lên trùm +35%'] },
  bounty: { n: ['현상금', 'Bounty', '懸賞金', '懸賞金', 'Tiền thưởng'], d: ['정예(딱정벌레·보스) 처치 시 보석 +1', '+1 gem from elites', '精鋭（甲虫・ボス）撃破でジェム +1', '擊殺精英（甲蟲・首領）寶石 +1', 'Hạ tinh nhuệ (bọ cánh cứng・trùm) nhận +1 ngọc'] },
  last_stand: { n: ['마지막 한 알', 'Last Drop', '最後の一滴', '最後一滴', 'Giọt cuối'], d: ['코어 30% 이하일 때 공격력 +50%', 'Below 30% core: damage +50%', 'コア30%以下で攻撃力 +50%', '核心30%以下時攻擊力 +50%', 'Khi lõi dưới 30%, sát thương +50%'] },
};

export function cardName(c, lang) {
  const t = c && CARD_TEXT[c.id];
  if (t) return pick(t.n, lang);
  return lang === 'ko' ? (c ? c.ko : '') : (c ? c.en : '');
}

export function cardDesc(c, lang) {
  const t = c && CARD_TEXT[c.id];
  if (t) return pick(t.d, lang);
  return lang === 'ko' ? (c ? c.desc : '') : (c ? c.en : '');
}

export const CHAPTER_NAMES = {
  1: ['새벽 과수원', 'Dawn Orchard', '夜明けの果樹園', '黎明果園', 'Sân vườn bình minh'],
  2: ['딸기 하우스', 'Strawberry House', 'いちごハウス', '草莓溫室', 'Nhà kính dâu tây'],
  3: ['시트러스 온실', 'Citrus Greenhouse', 'シトラス温室', '柑橘溫室', 'Nhà kính cam chanh'],
  4: ['열대 과수림', 'Tropical Grove', '熱帯果樹林', '熱帶果樹林', 'Rừng cây ăn quả nhiệt đới'],
  5: ['곶감 건조장', 'Persimmon Yard', '干し柿の庭', '柿餅曬場', 'Sân phơi hồng'],
  6: ['포도밭 언덕', 'Vineyard Hill', 'ぶどう畑の丘', '葡萄園山丘', 'Đồi vườn nho'],
  7: ['열대우림 깊은 곳', 'Deep Rainforest', '熱帯雨林の奥', '熱帶雨林深處', 'Sâu trong rừng mưa'],
  8: ['버섯 골짜기', 'Mushroom Hollow', 'きのこの谷', '蘑菇山谷', 'Thung lũng nấm'],
  9: ['별빛 믹서 탑', 'Starlight Mixer Tower', '星明かりのミキサー塔', '星光攪拌塔', 'Tháp máy xay ánh sao'],
  10: ['오빗 코어', 'Orbit Core', 'オービットコア', '軌道核心', 'Lõi quỹ đạo'],
};

export function chapterName(chapterNo, fallbackKo, fallbackEn, lang) {
  const a = CHAPTER_NAMES[chapterNo];
  if (a) return pick(a, lang);
  return lang === 'ko' ? (fallbackKo || '') : (fallbackEn || fallbackKo || '');
}

export const GRADE_NAMES = {
  '일반': ['일반', 'Common', 'コモン', '普通', 'Thường'],
  '희귀': ['희귀', 'Rare', 'レア', '稀有', 'Hiếm'],
  '영웅': ['영웅', 'Epic', 'エピック', '史詩', 'Anh hùng'],
  '전설': ['전설', 'Legend', 'レジェンド', '傳說', 'Huyền thoại'],
};

export function gradeName(grade, lang) {
  const a = GRADE_NAMES[grade];
  if (a) return pick(a, lang);
  return grade;
}
