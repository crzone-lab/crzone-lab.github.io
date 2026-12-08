// 5-Language Localization (KO, EN, JA, ZH, VI) + Auto Browser Locale Detection

export const SUPPORTED_LANGS = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '中文' },
  { code: 'vi', label: 'Tiếng Việt' },
];

export function detectBrowserLang() {
  const candidates =
    (typeof navigator !== 'undefined' &&
      (Array.isArray(navigator.languages) && navigator.languages.length
        ? navigator.languages
        : [navigator.language || navigator.userLanguage || 'en'])) ||
    ['en'];

  for (const raw of candidates) {
    const lc = String(raw || '').toLowerCase();
    if (lc.startsWith('ko')) return 'ko';
    if (lc.startsWith('ja')) return 'ja';
    if (lc.startsWith('zh')) return 'zh';
    if (lc.startsWith('vi')) return 'vi';
    if (lc.startsWith('en')) return 'en';
  }
  return 'en';
}

export const UI_TEXT = {
  ko: {
    appTitle: '과일토끼 머지 카페',
    loginSub: '과일을 합쳐 나만의 힐링 카페를 키워보세요!',
    loginPlaceholder: '사장님 닉네임 (선택)',
    loginStart: '카페 오픈하기',
    backToPortal: '게임 포털로 돌아가기',
    perSec: '/초',
    harvest: '수확',
    deliver: '납품',
    popularLabel: '오늘의 인기',
    missionLabel: '미션',
    claim: '수령',
    allMissionsDone: '모든 가이드 미션 완료! 2호점을 향해 달려보세요!',
    navStore: '매장',
    navRecipes: '도감',
    navManagers: '매니저',
    navShop: '상점',
    navBranches: '지점',
    unlock: '오픈',
    upgrade: '강화',
    maxLv: 'MAX',
    feverTitle: 'FEVER! 수입·드롭 ×2',
    combo: '콤보',
    boardFull: '보드가 가득 찼어요! 합치거나 납품하세요',
    expandBoard: '보드 확장 (5×7)',
    offlineTitle: '어서오세요! 오프라인 수익',
    offlineDesc: '자리를 비운 동안 과일토끼들이 열심히 운영했어요!',
    offlineTime: (m) => `⏱️ ${m}분 누적 (오프라인 효율 35%)`,
    offlineClaim: '받기',
    offlineClaim2x: '광고 보고 ×2',
    settingsTitle: '설정',
    sound: '효과음',
    bgm: '배경음악 (BGM)',
    haptics: '진동 (햅틱)',
    language: '언어 선택',
    resetSave: '데이터 초기화',
    resetConfirm: '정말 모든 진행 데이터를 초기화할까요?',
    o2oPreview: '🇻🇳 베트남 오프라인 과일카페 (오픈 예정)',
    o2oComingSoon: '호치민 오프라인 매장이 오픈 준비 중입니다. 매장 오픈 전까지는 쿠폰을 사용할 수 없으며, 미리 모아두실 수 있습니다.',
    storeCodeBtn: '코드 입력',
    storeCodeHint: (c) => `오늘의 테스트 매장 코드: ${c} (입력 시 💎50)`,
    storeCodeSuccess: '🎉 매장 방문 보너스 +💎50!',
    storeCodeDup: '오늘 이미 매장 코드를 사용했어요!',
    storeCodeInvalid: '유효하지 않은 매장 코드입니다',
    boostTitle: '보상형 무료 부스트',
    boostFever: '피버 부스트 30초 (드롭·수입 ×2)',
    boostIncome: '매장 가속 30초 (수입 ×2)',
    boostGems: '무료 젬 +20 받기',
    boostShards: '매니저 조각 +10 받기',
    dailyLeft: (n) => `오늘 남은 횟수: ${n}회`,
    watchAd: '무료 받기',
    managersTitle: '과일토끼 매니저 (상시 패시브)',
    albaTitle: '알바생 (자동 머지)',
    hire: '고용',
    hired: '고용됨',
    shards: '조각',
    recipeTitle: '레시피 도감 (32종)',
    recipeBonus: '도감 보너스',
    branchesTitle: '지점 지도 & 프레스티지',
    branchShort: (n) => `${n}호점`,
    currentBranch: '운영 중',
    moveBranch: '이동',
    prestigeBtn: '스타 정산',
    prestigeSub: (pct, ready) => `전체 수입 +${pct}% (+${ready} 획득 가능)`,
    reqLine: (c, s1, s2, m1, m2) => `코인 ${c} · 시그니처 ${s1}/${s2} · 매니저 ${m1}/${m2}`,
    ftueWelcome: '환영합니다! 매장에서 코인이 쌓이고 있어요. 아래 보드에서 같은 토끼를 합쳐보세요!',
    iapHeader: '인앱 상점 (Play Billing)',
  },
  en: {
    appTitle: 'Fruit Rabbit Merge Cafe',
    loginSub: 'Merge cute fruits & grow your cozy cafe!',
    loginPlaceholder: 'Cafe Owner Name (Optional)',
    loginStart: 'Open My Cafe',
    backToPortal: 'Back to Game Portal',
    perSec: '/s',
    harvest: 'Harvest',
    deliver: 'Deliver',
    popularLabel: 'HOT MENU',
    missionLabel: 'Quest',
    claim: 'Claim',
    allMissionsDone: 'All guide quests complete! Expand to Branch 2!',
    navStore: 'Cafe',
    navRecipes: 'Recipes',
    navManagers: 'Staff',
    navShop: 'Shop',
    navBranches: 'Map',
    unlock: 'Open',
    upgrade: 'Up',
    maxLv: 'MAX',
    feverTitle: 'FEVER! Drop & Coin ×2',
    combo: 'COMBO',
    boardFull: 'Board is full! Merge or Deliver items',
    expandBoard: 'Expand Board (5×7)',
    offlineTitle: 'Welcome Back! Offline Earnings',
    offlineDesc: 'Your Fruit Rabbits kept the cafe running while you were away!',
    offlineTime: (m) => `⏱️ ${m} min away (35% Offline Efficiency)`,
    offlineClaim: 'Collect',
    offlineClaim2x: 'Watch Ad ×2',
    settingsTitle: 'Settings',
    sound: 'Sound FX',
    bgm: 'Music (BGM)',
    haptics: 'Vibration (Haptics)',
    language: 'Language',
    resetSave: 'Reset Progress',
    resetConfirm: 'Reset all saved cafe progress?',
    o2oPreview: '🇻🇳 Vietnam Offline Fruit Cafe (Coming Soon)',
    o2oComingSoon: 'Our Ho Chi Minh offline cafe is opening soon! Coupons cannot be redeemed yet, but you can collect them in advance.',
    storeCodeBtn: 'Redeem',
    storeCodeHint: (c) => `Today's demo store code: ${c} (+50 Gems)`,
    storeCodeSuccess: '🎉 Store Visit Bonus +💎50!',
    storeCodeDup: 'Already claimed today!',
    storeCodeInvalid: 'Invalid store code',
    boostTitle: 'Free Rewarded Boosts',
    boostFever: '30s Fever Boost (Drop & Coin ×2)',
    boostIncome: '30s Cafe Rush (Income ×2)',
    boostGems: 'Free +20 Gems',
    boostShards: 'Free +10 Manager Shards',
    dailyLeft: (n) => `Daily left: ${n}`,
    watchAd: 'Free Claim',
    managersTitle: 'Fruit Rabbit Managers (Passive)',
    albaTitle: 'Part-Timer (Auto-Merge)',
    hire: 'Hire',
    hired: 'Active',
    shards: 'Shards',
    recipeTitle: 'Recipe Book (32 Items)',
    recipeBonus: 'Collection Bonus',
    branchesTitle: 'Branch Map & Prestige',
    branchShort: (n) => `B${n}`,
    currentBranch: 'Active',
    moveBranch: 'Visit',
    prestigeBtn: 'Claim Stars',
    prestigeSub: (pct, ready) => `+${pct}% All Income (+${ready} ready)`,
    reqLine: (c, s1, s2, m1, m2) => `Coins ${c} · Signatures ${s1}/${s2} · Staff ${m1}/${m2}`,
    ftueWelcome: 'Welcome! Your cafe earns coins automatically. Merge matching rabbits below!',
    iapHeader: 'IAP Store (Play Billing)',
  },
  ja: {
    appTitle: 'フルーツうさぎ マージカフェ',
    loginSub: 'フルーツを合体して癒やしのカフェを育てよう！',
    loginPlaceholder: 'オーナー名 (任意)',
    loginStart: 'カフェをオープン',
    backToPortal: 'ゲームポータルへ戻る',
    perSec: '/秒',
    harvest: '収穫',
    deliver: '納品',
    popularLabel: '本日の人気',
    missionLabel: 'ミッション',
    claim: '受取',
    allMissionsDone: 'ガイドミッション完了！2号店を目指そう！',
    navStore: 'カフェ',
    navRecipes: '図鑑',
    navManagers: 'スタッフ',
    navShop: 'ショップ',
    navBranches: '店舗',
    unlock: '開放',
    upgrade: '強化',
    maxLv: 'MAX',
    feverTitle: 'FEVER！収入・ドロップ ×2',
    combo: 'コンボ',
    boardFull: 'ボードがいっぱいです！マージか納品してください',
    expandBoard: 'ボード拡張 (5×7)',
    offlineTitle: 'おかえりなさい！放置収益',
    offlineDesc: '離れている間もうさぎ達がカフェを運営しました！',
    offlineTime: (m) => `⏱️ ${m}分 経過 (オフライン効率 35%)`,
    offlineClaim: '受け取る',
    offlineClaim2x: '広告で ×2',
    settingsTitle: '設定',
    sound: '効果音',
    bgm: 'BGM',
    haptics: 'バイブレーション',
    language: '言語',
    resetSave: 'データ初期化',
    resetConfirm: 'すべての進行データを初期化しますか？',
    o2oPreview: '🇻🇳 ベトナム実店舗カフェ (オープン予定)',
    o2oComingSoon: 'ホーチミン実店舗はオープン準備中です。開店までクーポンはまだ使用できません（事前収集のみ可能）。',
    storeCodeBtn: 'コード入力',
    storeCodeHint: (c) => `本日のテスト店舗コード: ${c} (💎50獲得)`,
    storeCodeSuccess: '🎉 来店ボーナス +💎50！',
    storeCodeDup: '本日はすでに入力済みです！',
    storeCodeInvalid: '無効な店舗コードです',
    boostTitle: '無料リワードブースト',
    boostFever: 'フィーバー30秒 (ドロップ・収入 ×2)',
    boostIncome: 'カフェ加速30秒 (収入 ×2)',
    boostGems: '無料ジェム +20',
    boostShards: 'スタッフのかけら +10',
    dailyLeft: (n) => `本日残り: ${n}回`,
    watchAd: '無料受取',
    managersTitle: 'フルーツうさぎ マネージャー',
    albaTitle: 'アルバイト (自動マージ)',
    hire: '雇用',
    hired: '稼働中',
    shards: 'かけら',
    recipeTitle: 'レシピ図鑑 (32種)',
    recipeBonus: '図鑑ボーナス',
    branchesTitle: '店舗マップ＆プレステージ',
    branchShort: (n) => `${n}号店`,
    currentBranch: '営業中',
    moveBranch: '移動',
    prestigeBtn: 'スター精算',
    prestigeSub: (pct, ready) => `全収入 +${pct}% (+${ready} 獲得可能)`,
    reqLine: (c, s1, s2, m1, m2) => `コイン ${c} · シグネチャー ${s1}/${s2} · スタッフ ${m1}/${m2}`,
    ftueWelcome: 'ようこそ！カフェは自動で稼ぎます。下のボードで同じうさぎを合体しよう！',
    iapHeader: 'ストア (アプリ内課金)',
  },
  zh: {
    appTitle: '水果兔合成咖啡',
    loginSub: '合成水果，打造你的治愈系咖啡馆！',
    loginPlaceholder: '店长昵称 (可选)',
    loginStart: '开启咖啡馆',
    backToPortal: '返回游戏大厅',
    perSec: '/秒',
    harvest: '收获',
    deliver: '上菜',
    popularLabel: '今日人气',
    missionLabel: '任务',
    claim: '领取',
    allMissionsDone: '新手任务全部完成！冲向2号店吧！',
    navStore: '门店',
    navRecipes: '图鉴',
    navManagers: '店长',
    navShop: '商店',
    navBranches: '分店',
    unlock: '开启',
    upgrade: '升级',
    maxLv: '满级',
    feverTitle: 'FEVER！收益与掉落 ×2',
    combo: '连击',
    boardFull: '合成盘已满！请合成或上菜',
    expandBoard: '扩展合成盘 (5×7)',
    offlineTitle: '欢迎回来！离线收益',
    offlineDesc: '在你离开期间，水果兔们一直在努力经营咖啡馆！',
    offlineTime: (m) => `⏱️ 离线 ${m} 分钟 (离线效率 35%)`,
    offlineClaim: '领取',
    offlineClaim2x: '看广告 ×2',
    settingsTitle: '设置',
    sound: '音效',
    bgm: '背景音乐',
    haptics: '震动反馈',
    language: '语言',
    resetSave: '重置存档',
    resetConfirm: '确定要重置所有游戏进度吗？',
    o2oPreview: '🇻🇳 越南线下水果咖啡馆 (即将开业)',
    o2oComingSoon: '胡志明线下门店正在筹备开业中，开业前暂不可使用优惠券（可提前收集）。',
    storeCodeBtn: '兑换代码',
    storeCodeHint: (c) => `今日测试门店码: ${c} (得 💎50)`,
    storeCodeSuccess: '🎉 到店打卡奖励 +💎50！',
    storeCodeDup: '今天已经领取过门店码了！',
    storeCodeInvalid: '无效的门店码',
    boostTitle: '免费激励加速',
    boostFever: '狂热加速30秒 (掉落与收益 ×2)',
    boostIncome: '门店加速30秒 (收益 ×2)',
    boostGems: '免费领取 +20 宝石',
    boostShards: '免费领取 +10 店长碎片',
    dailyLeft: (n) => `今日剩余: ${n}次`,
    watchAd: '免费领取',
    managersTitle: '水果兔店长 (常驻被动)',
    albaTitle: '兼职兔 (自动合成)',
    hire: '雇佣',
    hired: '已雇佣',
    shards: '碎片',
    recipeTitle: '菜单图鉴 (32种)',
    recipeBonus: '图鉴加成',
    branchesTitle: '分店地图与声望',
    branchShort: (n) => `${n}号店`,
    currentBranch: '营业中',
    moveBranch: '前往',
    prestigeBtn: '结算声望星',
    prestigeSub: (pct, ready) => `全部收益 +${pct}% (可领 +${ready})`,
    reqLine: (c, s1, s2, m1, m2) => `金币 ${c} · 招牌菜 ${s1}/${s2} · 店长 ${m1}/${m2}`,
    ftueWelcome: '欢迎！咖啡馆正在自动赚取金币，点击下方相同水果兔进行合成吧！',
    iapHeader: '内购商店',
  },
  vi: {
    appTitle: 'Quán Cà Phê Ghép Thỏ Trái Cây',
    loginSub: 'Ghép trái cây & phát triển quán cà phê đáng yêu!',
    loginPlaceholder: 'Tên chủ quán (Tùy chọn)',
    loginStart: 'Mở Quán Ngay',
    backToPortal: 'Về Cổng Trò Chơi',
    perSec: '/giây',
    harvest: 'Thu hoạch',
    deliver: 'Phục vụ',
    popularLabel: 'MÓN HOT',
    missionLabel: 'Nhiệm vụ',
    claim: 'Nhận',
    allMissionsDone: 'Hoàn thành nhiệm vụ! Hãy mở Chi nhánh 2!',
    navStore: 'Quán',
    navRecipes: 'Thực đơn',
    navManagers: 'Quản lý',
    navShop: 'Cửa hàng',
    navBranches: 'Chi nhánh',
    unlock: 'Mở',
    upgrade: 'Nâng',
    maxLv: 'MAX',
    feverTitle: 'FEVER! Thu nhập & Rơi ×2',
    combo: 'COMBO',
    boardFull: 'Bàn đã đầy! Hãy ghép hoặc phục vụ món',
    expandBoard: 'Mở rộng bàn (5×7)',
    offlineTitle: 'Chào mừng trở lại! Thu nhập ngoại tuyến',
    offlineDesc: 'Các bạn Thỏ Trái Cây đã chăm chỉ vận hành quán khi bạn vắng mặt!',
    offlineTime: (m) => `⏱️ ${m} phút vắng mặt (Hiệu suất 35%)`,
    offlineClaim: 'Nhận ngay',
    offlineClaim2x: 'Xem QC ×2',
    settingsTitle: 'Cài đặt',
    sound: 'Âm thanh',
    bgm: 'Nhạc nền (BGM)',
    haptics: 'Rung (Haptics)',
    language: 'Ngôn ngữ',
    resetSave: 'Đặt lại dữ liệu',
    resetConfirm: 'Bạn có chắc muốn xóa toàn bộ tiến độ không?',
    o2oPreview: '🇻🇳 Quán Cà Phê Trái Cây Việt Nam (Sắp khai trương)',
    o2oComingSoon: 'Quán tại TP.HCM đang chuẩn bị khai trương. Hiện chưa thể sử dụng phiếu ưu đãi, nhưng bạn có thể sưu tầm trước!',
    storeCodeBtn: 'Nhập mã',
    storeCodeHint: (c) => `Mã quán thử nghiệm hôm nay: ${c} (+50 💎)`,
    storeCodeSuccess: '🎉 Quà ghé quán +💎50!',
    storeCodeDup: 'Hôm nay bạn đã nhập mã quán rồi!',
    storeCodeInvalid: 'Mã quán không hợp lệ',
    boostTitle: 'Tăng tốc miễn phí',
    boostFever: 'Fever 30 giây (Rơi & Thu nhập ×2)',
    boostIncome: 'Tăng tốc quán 30 giây (Thu nhập ×2)',
    boostGems: 'Nhận miễn phí +20 Kim cương',
    boostShards: 'Nhận miễn phí +10 Mảnh quản lý',
    dailyLeft: (n) => `Còn lại hôm nay: ${n}`,
    watchAd: 'Nhận free',
    managersTitle: 'Quản lý Thỏ Trái Cây (Bị động)',
    albaTitle: 'Nhân viên phụ (Tự động ghép)',
    hire: 'Thuê',
    hired: 'Đang làm',
    shards: 'Mảnh',
    recipeTitle: 'Sổ thực đơn (32 món)',
    recipeBonus: 'Thưởng sưu tầm',
    branchesTitle: 'Bản đồ Chi nhánh & Danh vọng',
    branchShort: (n) => `CN ${n}`,
    currentBranch: 'Đang mở',
    moveBranch: 'Đến',
    prestigeBtn: 'Đổi Sao',
    prestigeSub: (pct, ready) => `+${pct}% Tổng thu nhập (+${ready} sẵn sàng)`,
    reqLine: (c, s1, s2, m1, m2) => `Xu ${c} · Món đặc biệt ${s1}/${s2} · Quản lý ${m1}/${m2}`,
    ftueWelcome: 'Chào mừng! Quán đang tự kiếm xu. Hãy ghép hai Thỏ giống nhau ở bàn dưới nhé!',
    iapHeader: 'Cửa hàng gói nạp',
  },
};

// Localized Entity Names (JA / ZH / VI; KO & EN live in gameData.js)
export const EXTRA_NAMES = {
  families: {
    watermelon: { ja: 'スイカ', zh: '西瓜', vi: 'Dưa hấu' },
    strawberry: { ja: 'イチゴ', zh: '草莓', vi: 'Dâu tây' },
    lemon: { ja: 'レモン', zh: '柠檬', vi: 'Chanh vàng' },
    kiwi: { ja: 'キウイ', zh: '猕猴桃', vi: 'Kiwi' },
  },
  tierSuffix: {
    ja: ['原物', 'カットカップ', '生ジュース', 'パックジュース', 'スイーツ', 'かき氷', 'シグネチャー', 'ゴールドセット'],
    zh: ['原果箱', '鲜切杯', '鲜榨果汁', '盒装果汁', '甜品蛋糕', '雪花冰', '招牌套餐', '黄金皇家套餐'],
    vi: ['Thùng trái cây', 'Ly trái cây cắt', 'Nước ép tươi', 'Nước ép hộp', 'Bánh ngọt', 'Bingsu tuyết', 'Set Đặc Biệt', 'Set Hoàng Kim'],
  },
  stations: {
    watermelon_juice: { ja: 'スイカジュース', zh: '西瓜汁吧', vi: 'Quầy Dưa Hấu' },
    strawberry_cake: { ja: 'イチゴケーキ', zh: '草莓蛋糕', vi: 'Bánh Dâu Tây' },
    lemonade_bar: { ja: 'レモネード', zh: '柠檬气泡吧', vi: 'Quầy Chanh Tươi' },
    kiwi_bingsu: { ja: 'キウイかき氷', zh: '猕猴桃冰沙', vi: 'Bingsu Kiwi' },
    icecream_bar: { ja: 'アイスバー', zh: '冰淇淋吧', vi: 'Quầy Kem Tươi' },
    pack_juice: { ja: 'パックジュース', zh: '鲜榨盒装', vi: 'Nước Ép Đóng Hộp' },
    signature_kitchen: { ja: '特選キッチン', zh: '招牌厨房', vi: 'Bếp Đặc Biệt' },
    gold_salon: { ja: 'ゴールドサロン', zh: '黄金沙龙', vi: 'Phòng VIP Hoàng Kim' },
  },
  branches: [
    { ja: ['1号店 街のフルーツカフェ', '温かい日差しの最初のカフェ'], zh: ['1号店 街角水果咖啡馆', '温暖阳光下的第一家咖啡馆'], vi: ['CN 1: Quán Cà Phê Trái Cây', 'Quán cà phê nắng ấm đầu tiên'] },
    { ja: ['2号店 ビーチジュースバー', '海風とトロピカルジュース (収入 ×8)'], zh: ['2号店 海滨果汁吧', '海风与冰爽果汁 (收益 ×8)'], vi: ['CN 2: Quầy Nước Ép Bãi Biển', 'Gió biển & nước ép mát lạnh (Thu nhập ×8)'] },
    { ja: ['3号店 雪花かき氷ハウス', 'プレステージスター開放！(収入 ×64)'], zh: ['3号店 雪花冰屋', '解锁声望星！(收益 ×64)'], vi: ['CN 3: Tiệm Bingsu Tuyết', 'Mở khóa Sao Danh Vọng! (Thu nhập ×64)'] },
    { ja: ['4号店 ホーチミン旗艦店 (オープン予定)', '実店舗オープン準備中 (収入 ×640)'], zh: ['4号店 胡志明旗舰店 (即将开业)', '线下门店筹备中 (收益 ×640)'], vi: ['CN 4: Flagship TP.HCM (Sắp khai trương)', 'Quán thật đang chuẩn bị khai trương (×640)'] },
  ],
  managers: {
    mgr_watermelon: { ja: ['スイカ店長', '全カフェ収入 +6%/Lv'], zh: ['西瓜店长', '全店收益 +6%/Lv'], vi: ['Quản lý Dưa Hấu', 'Tổng thu nhập +6%/Lv'] },
    mgr_strawberry: { ja: ['イチゴ店長', '自動ドロップ速度 +5%/Lv'], zh: ['草莓店长', '自动掉落速度 +5%/Lv'], vi: ['Quản lý Dâu Tây', 'Tốc độ rơi tự động +5%/Lv'] },
    mgr_lemon: { ja: ['レモン店長', 'オフライン収益 +8%/Lv'], zh: ['柠檬店长', '离线收益 +8%/Lv'], vi: ['Quản lý Chanh', 'Thu nhập ngoại tuyến +8%/Lv'] },
    mgr_kiwi: { ja: ['キウイ店長', '強化コスト -2%/Lv'], zh: ['猕猴桃店长', '升级费用 -2%/Lv'], vi: ['Quản lý Kiwi', 'Giảm phí nâng cấp -2%/Lv'] },
    mgr_peach: { ja: ['モモ店長', 'ブースト効果 +10%/Lv'], zh: ['水蜜桃店长', '广告加速效果 +10%/Lv'], vi: ['Quản lý Đào', 'Hiệu quả tăng tốc +10%/Lv'] },
    mgr_pineapple: { ja: ['パイン店長', '納品ボーナス +8%/Lv'], zh: ['菠萝店长', '上菜金币加成 +8%/Lv'], vi: ['Quản lý Dứa', 'Thưởng phục vụ +8%/Lv'] },
  },
  alba: [
    { ja: '見習いバイト (L3まで自動マージ)', zh: '见习兼职兔 (自动合至L3)', vi: 'Phụ quán tập sự (Tự ghép đến L3)' },
    { ja: '熟練バイト (L4まで自動マージ)', zh: '熟练兼职兔 (自动合至L4)', vi: 'Phụ quán lành nghề (Tự ghép đến L4)' },
    { ja: 'マスターバイト (L5まで自動マージ)', zh: '大师兼职兔 (自动合至L5)', vi: 'Phụ quán bậc thầy (Tự ghép đến L5)' },
  ],
  iap: {
    cafe_starter: { ja: 'スターターパック', zh: '新手欢迎礼包', vi: 'Gói Khởi Đầu' },
    cafe_no_ads: { ja: 'インタースティシャル広告除去', zh: '去除插屏广告礼包', vi: 'Gói Xóa Quảng Cáo' },
    cafe_gems_100: { ja: 'ジェム 100個', zh: '100 宝石', vi: '100 Kim Cương' },
    cafe_gems_350: { ja: 'ジェム 350個', zh: '350 宝石', vi: '350 Kim Cương' },
    cafe_gems_1200: { ja: 'ジェム 1,200個', zh: '1,200 宝石', vi: '1,200 Kim Cương' },
  },
  quotes: {
    ja: ['できたよ〜！', 'いらっしゃいませ！', 'おいしいよ♪'],
    zh: ['做好啦！', '欢迎光临~', '超好喝！'],
    vi: ['Xong rồi nè!', 'Chào mừng quý khách~', 'Ngon tuyệt!'],
  },
};

export function getT(lang, key, ...args) {
  const dict = UI_TEXT[lang] || UI_TEXT.en;
  const val = dict[key] !== undefined ? dict[key] : UI_TEXT.en[key] ?? key;
  return typeof val === 'function' ? val(...args) : val;
}

export function getFamilyName(fam, lang) {
  if (lang === 'ko') return fam.nameKo;
  if (lang === 'en') return fam.nameEn;
  return (EXTRA_NAMES.families[fam.id] && EXTRA_NAMES.families[fam.id][lang]) || fam.nameEn;
}

export function getTierName(fam, tier, lang) {
  const tObj = fam.tiers[tier - 1];
  if (!tObj) return `L${tier}`;
  if (lang === 'ko') return tObj.nameKo;
  if (lang === 'en') return tObj.nameEn;
  const fName = getFamilyName(fam, lang);
  const suf = EXTRA_NAMES.tierSuffix[lang]?.[tier - 1] || `L${tier}`;
  return lang === 'vi' ? `${suf} ${fName}` : `${fName} ${suf}`;
}

export function getStationName(st, lang) {
  if (lang === 'ko') return st.nameKo;
  if (lang === 'en') return st.nameEn;
  return (EXTRA_NAMES.stations[st.id] && EXTRA_NAMES.stations[st.id][lang]) || st.nameEn;
}

export function getBranchText(b, lang) {
  if (lang === 'ko') return { name: b.nameKo, sub: b.subtitleKo };
  if (lang === 'en') return { name: b.nameEn, sub: b.subtitleEn };
  const pair = EXTRA_NAMES.branches[b.id]?.[lang];
  return pair ? { name: pair[0], sub: pair[1] } : { name: b.nameEn, sub: b.subtitleEn };
}

export function getManagerText(m, lang) {
  if (lang === 'ko') return { name: m.nameKo, desc: m.descKo };
  if (lang === 'en') return { name: m.nameEn, desc: m.descEn };
  const pair = EXTRA_NAMES.managers[m.id]?.[lang];
  return pair ? { name: pair[0], desc: pair[1] } : { name: m.nameEn, desc: m.descEn };
}

export function getAlbaName(a, lang) {
  if (lang === 'ko') return a.nameKo;
  if (lang === 'en') return a.nameEn;
  return EXTRA_NAMES.alba[a.level - 1]?.[lang] || a.nameEn;
}

export function getIapName(p, lang) {
  if (lang === 'ko') return p.nameKo;
  if (lang === 'en') return p.nameEn;
  return EXTRA_NAMES.iap[p.id]?.[lang] || p.nameEn;
}

export function getMissionTitle(m, lang) {
  if (lang === 'ko') return m.titleKo;
  if (lang === 'en') return m.titleEn;
  const map = {
    ja: {
      m1: 'スイカジュース Lv.2 に強化',
      m2: 'ボードで同じフルーツを1回マージ',
      m3: '完成メニューをカフェに1回納品',
      m4: '2番コーナー [イチゴケーキ] を開放',
      m5: '累計マージ 8回達成',
      m6: '[本日の人気 ×3] を1回納品',
      m7: '連続マージで FEVER を1回発動！',
      m8: '3番コーナー [レモネード] を開放',
      m9: 'レシピ図鑑 8種を発見',
      m10: 'マネージャーを1回強化',
      m11: '4番コーナー [キウイかき氷] を開放',
      m12: 'L5 スイーツを1回作成',
      m13: '5番コーナー [アイスバー] を開放',
      m14: 'レシピ図鑑 16種を達成',
      m15: 'L7 シグネチャーセット初完成！',
    },
    zh: {
      m1: '将西瓜汁吧升级到 Lv.2',
      m2: '在合成盘上合成相同水果 1 次',
      m3: '向咖啡馆上菜 1 次',
      m4: '开启2号摊位 [草莓蛋糕]',
      m5: '累计合成达到 8 次',
      m6: '上菜 1 次 [今日人气 ×3]',
      m7: '连续合成触发 1 次 FEVER！',
      m8: '开启3号摊位 [柠檬气泡吧]',
      m9: '解锁 8 种菜单图鉴',
      m10: '升级任意店长 1 次',
      m11: '开启4号摊位 [猕猴桃冰沙]',
      m12: '制作 1 个 L5 甜品',
      m13: '开启5号摊位 [冰淇淋吧]',
      m14: '解锁 16 种菜单图鉴',
      m15: '首次制作 L7 招牌套餐！',
    },
    vi: {
      m1: 'Nâng Quầy Dưa Hấu lên Lv.2',
      m2: 'Ghép 2 trái cây giống nhau 1 lần',
      m3: 'Phục vụ 1 món lên quán cà phê',
      m4: 'Mở Quầy 2: Bánh Dâu Tây',
      m5: 'Đạt tổng cộng 8 lần ghép',
      m6: 'Phục vụ 1 [Món Hot ×3]',
      m7: 'Kích hoạt FEVER 1 lần!',
      m8: 'Mở Quầy 3: Quầy Chanh Tươi',
      m9: 'Khám phá 8 món trong Sổ thực đơn',
      m10: 'Nâng cấp 1 Quản lý',
      m11: 'Mở Quầy 4: Bingsu Kiwi',
      m12: 'Chế biến món Cấp 5 (L5)',
      m13: 'Mở Quầy 5: Quầy Kem Tươi',
      m14: 'Khám phá 16 món trong Sổ thực đơn',
      m15: 'Hoàn thành Set Đặc Biệt L7 đầu tiên!',
    },
  };
  return (map[lang] && map[lang][m.id]) || m.titleEn;
}
