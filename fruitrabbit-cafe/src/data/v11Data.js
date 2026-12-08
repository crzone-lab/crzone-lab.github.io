// v1.1 Growth Systems:
// 1. Interior Visual Milestones (Cafe grows visually as total station levels increase)
// 2. Fruit Rabbit Staff Costumes (Hats & accessories with passive income bonuses)
// 3. 48-Hour Rotating Mini Event Cafe (Strawberry Festival / Watermelon Summer / Golden Bingsu)

export const INTERIOR_MILESTONES = [
  { tier: 1, reqTotalLv: 1, bonusPct: 0, propKey: 'prop_blossom_branch', name: { ko: '아담한 첫 카페', en: 'Cozy First Cafe', ja: '小さなカフェ', zh: '温馨小店', vi: 'Quán nhỏ xinh' } },
  { tier: 2, reqTotalLv: 5, bonusPct: 5, propKey: 'prop_menu_board', name: { ko: '우드 메뉴판 장식', en: 'Wood Menu Decor', ja: 'ウッドメニューボード', zh: '木质菜单装饰', vi: 'Bảng thực đơn gỗ' } },
  { tier: 3, reqTotalLv: 15, bonusPct: 10, propKey: 'prop_a_board', name: { ko: '거리 입간판 & 화분', en: 'Street A-Board & Plants', ja: '看板＆グリーン', zh: '招牌立牌与绿植', vi: 'Biển hiệu & Cây xanh' } },
  { tier: 4, reqTotalLv: 25, bonusPct: 16, propKey: 'prop_neon_fruit', name: { ko: '과일 미니 네온사인', en: 'Pastel Fruit Neon Sign', ja: 'フルーツネオンサイン', zh: '水果霓虹灯牌', vi: 'Đèn Neon Trái Cây' } },
  { tier: 5, reqTotalLv: 35, bonusPct: 24, propKey: 'prop_gold_garland', name: { ko: '파티 가랜드 조명', en: 'Festive Fairy Garland', ja: 'パーティーガーランド', zh: '派对彩灯花环', vi: 'Dây đèn lễ hội' } },
  { tier: 6, reqTotalLv: 50, bonusPct: 34, propKey: 'prop_vip_chandelier', name: { ko: '로얄 VIP 샹들리에', en: 'Royal VIP Chandelier', ja: 'ロイヤルシャンデリア', zh: '皇家水晶吊灯', vi: 'Đèn chùm Hoàng Gia' } },
  { tier: 7, reqTotalLv: 70, bonusPct: 44, propKey: 'prop_flower_arch', name: { ko: '포토존 플라워 아치', en: 'Blossom Photo Arch', ja: 'フラワーアーチ', zh: '樱花打卡拱门', vi: 'Cổng Hoa Check-in' } },
  { tier: 8, reqTotalLv: 90, bonusPct: 52, propKey: 'prop_dessert_tower', name: { ko: '3단 애프터눈티 타워', en: '3-Tier Dessert Tower', ja: 'アフタヌーンティータワー', zh: '三层下午茶甜品塔', vi: 'Tháp Bánh 3 Tầng' } },
  { tier: 9, reqTotalLv: 120, bonusPct: 60, propKey: 'prop_carpet_royal', name: { ko: 'VIP 로얄 핑크 카펫', en: 'VIP Royal Pink Carpet', ja: 'VIPロイヤルカーペット', zh: 'VIP 皇家粉红地毯', vi: 'Thảm Hồng Hoàng Gia VIP' } },
];

export const COSTUMES = [
  {
    id: 'hat_chef',
    costGems: 80,
    bonusPct: 5,
    emoji: '👨‍🍳',
    svgFallback: `<svg viewBox="0 0 64 40"><path d="M14 28 C8 22 12 10 22 12 C25 4 39 4 42 12 C52 10 56 22 50 28 Z" fill="#FFFFFF" stroke="#E0D2BE" stroke-width="2.5"/><rect x="16" y="26" width="32" height="9" rx="3" fill="#FFF7EB" stroke="#D8C2A2" stroke-width="2"/></svg>`,
    name: { ko: '파티시에 셰프 모자', en: 'Patissier Chef Hat', ja: 'パティシエ帽', zh: '甜点主厨帽', vi: 'Mũ Đầu Bếp Bánh' },
  },
  {
    id: 'hat_ribbon',
    costGems: 120,
    bonusPct: 8,
    emoji: '🎀',
    svgFallback: `<svg viewBox="0 0 64 40"><path d="M32 22 L12 10 C8 18 8 26 14 32 Z" fill="#FF7E9D"/><path d="M32 22 L52 10 C56 18 56 26 50 32 Z" fill="#FF7E9D"/><circle cx="32" cy="22" r="7" fill="#FF5D8F"/></svg>`,
    name: { ko: '딸기 리본 핀', en: 'Berry Ribbon Bow', ja: 'イチゴリボン', zh: '草莓蝴蝶结', vi: 'Nơ Dâu Tây' },
  },
  {
    id: 'hat_straw',
    costGems: 180,
    bonusPct: 10,
    emoji: '👒',
    svgFallback: `<svg viewBox="0 0 64 40"><ellipse cx="32" cy="28" rx="28" ry="8" fill="#F2D08B" stroke="#C8A46A" stroke-width="2"/><path d="M16 26 C18 10 46 10 48 26 Z" fill="#F9DF9F" stroke="#C8A46A" stroke-width="2"/><path d="M17 23 Q32 27 47 23" fill="none" stroke="#FF7E9D" stroke-width="4"/></svg>`,
    name: { ko: '바캉스 밀짚모자', en: 'Beach Straw Hat', ja: '麦わら帽子', zh: '度假草帽', vi: 'Mũ Cói Đi Biển' },
  },
  {
    id: 'hat_sunglasses',
    costGems: 250,
    bonusPct: 12,
    emoji: '🕶️',
    svgFallback: `<svg viewBox="0 0 64 40"><rect x="8" y="13" width="20" height="14" rx="6" fill="#4A3528" stroke="#F5B82E" stroke-width="2.5"/><rect x="36" y="13" width="20" height="14" rx="6" fill="#4A3528" stroke="#F5B82E" stroke-width="2.5"/><line x1="28" y1="19" x2="36" y2="19" stroke="#F5B82E" stroke-width="3"/></svg>`,
    name: { ko: '트로피칼 선글라스', en: 'Tropical Shades', ja: 'トロピカルサングラス', zh: '热带墨镜', vi: 'Kính Râm Nhiệt Đới' },
  },
  {
    id: 'hat_flower',
    costGems: 0, // Exclusive Event Milestone Reward!
    eventExclusive: true,
    bonusPct: 15,
    emoji: '🌸',
    svgFallback: `<svg viewBox="0 0 64 40"><path d="M10 26 Q32 14 54 26" fill="none" stroke="#6BBF59" stroke-width="5" stroke-linecap="round"/><circle cx="18" cy="22" r="6" fill="#FFB3C6"/><circle cx="32" cy="18" r="7" fill="#FFE066"/><circle cx="46" cy="22" r="6" fill="#FF7E9D"/></svg>`,
    name: { ko: '봄꽃 화관 (이벤트 한정)', en: 'Blossom Crown (Event)', ja: '花かんむり (イベント)', zh: '樱花花环 (活动限定)', vi: 'Vòng Hoa Anh Đào (Sự kiện)' },
  },
  {
    id: 'hat_royal',
    costGems: 500,
    bonusPct: 20,
    emoji: '👑',
    svgFallback: `<svg viewBox="0 0 64 40"><polygon points="10,32 14,10 25,21 32,7 39,21 50,10 54,32" fill="#FFD166" stroke="#D99212" stroke-width="2.2"/><circle cx="32" cy="23" r="4" fill="#FF5D8F"/></svg>`,
    name: { ko: '골드 로얄 왕관', en: 'Gold Royal Crown', ja: 'ロイヤルクラウン', zh: '黄金皇冠', vi: 'Vương Miện Hoàng Kim' },
  },
];

export const EVENT_THEMES = [
  {
    id: 'event_strawberry',
    icon: '🍓',
    bannerKey: 'event_banner_strawberry',
    name: { ko: '딸기 축제 48H', en: 'Strawberry Fest 48H', ja: 'イチゴ祭り 48H', zh: '草莓狂欢节 48H', vi: 'Lễ Hội Dâu Tây 48H' },
    desc: { ko: '머지(+2pt)와 납품(+5pt)으로 축제 포인트를 모아 한정 화관을 받으세요!', en: 'Earn points by Merging (+2pt) & Delivering (+5pt) to win the exclusive Blossom Crown!', ja: 'マージ(+2pt)と納品(+5pt)で限定花かんむりをGET！', zh: '合成(+2分)和上菜(+5分)赢取限定樱花花环！', vi: 'Ghép (+2đ) & Phục vụ (+5đ) để nhận Vòng Hoa độc quyền!' },
  },
  {
    id: 'event_watermelon',
    icon: '🍉',
    bannerKey: 'event_banner_watermelon',
    name: { ko: '여름 수박 페스티벌', en: 'Watermelon Summer 48H', ja: '夏のスイカ祭 48H', zh: '夏日西瓜节 48H', vi: 'Lễ Hội Dưa Hấu 48H' },
    desc: { ko: '시원한 수박 축제! 포인트를 모아 젬과 매니저 조각을 대량 획득하세요!', en: 'Cool Watermelon Fest! Collect points for huge Gem & Shard rewards!', ja: 'スイカ祭りでジェムとかけらを大量GET！', zh: '清凉西瓜节！收集积分赢取大量宝石与碎片！', vi: 'Lễ hội Dưa Hấu! Tích điểm nhận Kim Cương & Mảnh Quản Lý!' },
  },
  {
    id: 'event_bingsu',
    icon: '🍧',
    bannerKey: 'event_banner_bingsu',
    name: { ko: '골드 눈꽃빙수 위크', en: 'Golden Bingsu Rush 48H', ja: '雪花かき氷フェア 48H', zh: '黄金雪花冰周 48H', vi: 'Tuần Lễ Bingsu Vàng 48H' },
    desc: { ko: '달콤한 빙수 페스타! 5단계 마일스톤을 돌파해 특별 보상을 받으세요!', en: 'Sweet Bingsu Rush! Clear all 5 milestones for grand rewards!', ja: '5段階マイルストーン突破で豪華報酬！', zh: '突破5阶段里程碑赢取丰厚奖励！', vi: 'Vượt qua 5 mốc sự kiện để nhận thưởng lớn!' },
  },
];

export const EVENT_MILESTONES = [
  { step: 1, reqPoints: 10, rewardGems: 15, rewardShards: 5 },
  { step: 2, reqPoints: 30, rewardGems: 25, rewardShards: 10 },
  { step: 3, reqPoints: 65, rewardGems: 40, rewardShards: 15 },
  { step: 4, reqPoints: 120, rewardGems: 60, rewardShards: 20 },
  { step: 5, reqPoints: 200, rewardGems: 100, rewardShards: 30, rewardCostume: 'hat_flower' },
];
