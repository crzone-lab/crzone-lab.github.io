// FruitRabbit: Sky Angel — 5 languages (ko · en · ja · zh-TW · vi)
// Every string is [ko, en, ja, zh-TW, vi]. No Korean is left in other modes.
export const LOCALES = ['ko', 'en', 'ja', 'zh-TW', 'vi'];
export const LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', vi: 'Tiếng Việt' };

// language names are written in the language of the current UI (so no Korean shows up in other modes)
const LANG_NAMES = {
  ko: { ko: '한국어', en: '영어', ja: '일본어', 'zh-TW': '중국어(번체)', vi: '베트남어' },
  en: { ko: 'Korean', en: 'English', ja: 'Japanese', 'zh-TW': 'Chinese (Trad.)', vi: 'Vietnamese' },
  ja: { ko: '韓国語', en: '英語', ja: '日本語', 'zh-TW': '中国語（繁体）', vi: 'ベトナム語' },
  'zh-TW': { ko: '韓文', en: '英文', ja: '日文', 'zh-TW': '繁體中文', vi: '越南文' },
  vi: { ko: 'Tiếng Hàn', en: 'Tiếng Anh', ja: 'Tiếng Nhật', 'zh-TW': 'Tiếng Trung', vi: 'Tiếng Việt' },
};
export function langLabel(uiLang, lang) {
  const m = LANG_NAMES[normLang(uiLang)] || LANG_NAMES.en;
  return m[lang] || LANG_LABEL[lang] || lang;
}

const LANG_ALIAS = { th: 'vi', tw: 'zh-TW', 'zh-tw': 'zh-TW', zh: 'zh-TW', kr: 'ko', vn: 'vi' };
export function normLang(code) { const c = String(code || ''); return LANG_ALIAS[c] || c; }

const T = {
  app_title: ['과일토끼 스카이 엔젤', 'FruitRabbit: Sky Angel', 'フルーツうさぎ スカイエンジェル', '水果兔 天空天使', 'Thỏ Hoa Quả: Thiên Thần Bầu Trời'],
  subtitle: ['날개를 펼쳐 하늘로! 자동 비행으로 끝없이 오르며 26개 세계를 건너세요', 'Spread your wings! Auto-fly endlessly through 26 worlds', '翼を広げて空へ！自動飛行で26の世界を巡ろう', '展開翅膀飛向天空！自動飛行穿越26個世界', 'Dang cánh bay lên! Tự động bay qua 26 thế giới'],
  tap_start: ['화면을 눌러 시작', 'Tap to start', 'タップしてスタート', '點擊開始', 'Chạm để bắt đầu'],
  title_meta: ['51종 과일토끼 · 26개 하늘 무대 · 방치형 구름 정원', '51 rabbits · 26 sky stages · idle cloud garden', '51種のうさぎ・26の空ステージ・放置型 雲の庭', '51種兔子・26個天空關卡・放置雲朵花園', '51 chú thỏ · 26 màn trời · vườn mây treo máy'],
  version_word: ['버전', 'ver.', 'ver.', '版本', 'phiên bản'],

  // ---------- common ----------
  play: ['출발', 'Play', 'スタート', '開始', 'Bắt đầu'],
  fly: ['하늘로 날아오르기', 'Fly up into the sky', '空へ飛び立つ', '飛向天空', 'Bay lên trời'],
  back: ['뒤로', 'Back', '戻る', '返回', 'Quay lại'],
  close: ['닫기', 'Close', '閉じる', '關閉', 'Đóng'],
  collect: ['수령', 'Collect', '受け取る', '領取', 'Nhận'],
  collected: ['받았어요!', 'Collected!', '受け取りました！', '已領取！', 'Đã nhận!'],
  locked: ['잠김', 'Locked', 'ロック', '未解鎖', 'Đã khóa'],
  unlock: ['열기', 'Unlock', '解放', '解鎖', 'Mở khóa'],
  cost: ['비용', 'Cost', 'コスト', '費用', 'Giá'],
  lv: ['Lv', 'Lv', 'Lv', 'Lv', 'Lv'],
  max_lv: ['최대', 'MAX', 'MAX', 'MAX', 'MAX'],
  none: ['없음', 'None', 'なし', '無', 'Không có'],
  not_enough: ['골드가 부족해요', 'Not enough gold', 'ゴールドが足りません', '金幣不足', 'Không đủ vàng'],
  assign: ['배치', 'Assign', '配置', '指派', 'Bố trí'],
  assigned: ['배치됨', 'Assigned', '配置中', '已指派', 'Đã bố trí'],
  helper: ['도우미', 'Helper', 'お手伝い', '幫手', 'Trợ thủ'],
  helper_bonus: ['도우미 보너스', 'Helper bonus', 'お手伝いボーナス', '幫手加成', 'Thưởng trợ thủ'],
  choose_helper: ['도우미 선택', 'Choose a helper', 'お手伝いを選ぶ', '選擇幫手', 'Chọn trợ thủ'],
  no_helper: ['도우미 없음', 'No helper', 'お手伝いなし', '無幫手', 'Không có trợ thủ'],
  needs_unlock: ['도감에서 먼저 열어 주세요', 'Unlock it in the codex first', '先に図鑑で解放してください', '請先在圖鑑解鎖', 'Hãy mở khóa trong bộ sưu tập trước'],
  gold: ['골드', 'Gold', 'ゴールド', '金幣', 'Vàng'],
  altitude: ['고도', 'Altitude', '高度', '高度', 'Độ cao'],
  best_altitude: ['최고 고도', 'Best altitude', '最高高度', '最高高度', 'Độ cao cao nhất'],
  zone: ['구역', 'Zone', 'エリア', '區域', 'Vùng'],
  stage: ['스테이지', 'Stage', 'ステージ', '關卡', 'Màn'],
  stages_count: ['{n}개 무대', '{n} stages', '{n}ステージ', '{n}個關卡', '{n} màn'],
  tier_word: ['제{n}천계', 'Sky Tier {n}', '第{n}天空', '第{n}重天', 'Tầng trời {n}'],
  sanctuary: ['구름 정원', 'Cloud Garden', '雲の庭', '雲朵花園', 'Vườn mây'],
  upgrades: ['영구 강화', 'Upgrades', '永久強化', '永久強化', 'Nâng cấp'],
  codex: ['도감', 'Codex', '図鑑', '圖鑑', 'Bộ sưu tập'],
  settings: ['설정', 'Settings', '設定', '設定', 'Cài đặt'],
  help: ['도움말', 'Help', 'ヘルプ', '說明', 'Trợ giúp'],
  sound: ['소리', 'Sound', 'サウンド', '音效', 'Âm thanh'],
  haptics: ['진동', 'Vibration', '振動', '震動', 'Rung'],
  language: ['언어', 'Language', '言語', '語言', 'Ngôn ngữ'],
  reset: ['기록 초기화', 'Reset save', 'データ初期化', '重置記錄', 'Đặt lại dữ liệu'],
  reset_confirm: ['모든 기록을 지울까요?', 'Erase all progress?', 'すべての記録を消しますか？', '要清除所有記錄嗎？', 'Xóa toàn bộ tiến trình?'],
  reset_done: ['초기화했어요', 'Save reset', '初期化しました', '已重置', 'Đã đặt lại'],
  paused: ['일시정지', 'Paused', '一時停止', '暫停', 'Tạm dừng'],
  resume: ['계속하기', 'Resume', '再開', '繼續', 'Tiếp tục'],
  retry: ['다시 도전', 'Try again', 'もう一度', '再挑戰', 'Thử lại'],
  to_home: ['정원으로', 'To garden', '庭へ', '回花園', 'Về vườn'],
  end_flight: ['비행 마치기', 'End flight', '飛行を終える', '結束飛行', 'Kết thúc chuyến bay'],
  portal_link: ['게임 포털', 'Game portal', 'ゲームポータル', '遊戲入口', 'Cổng game'],

  // ---------- 26 sky stages ----------
  zone_1: ['푸른 하늘', 'Blue Sky', '青空', '藍天', 'Bầu trời xanh'],
  zone_2: ['노을 구름', 'Sunset Clouds', '夕焼け雲', '晚霞雲海', 'Mây hoàng hôn'],
  zone_3: ['별빛 밤하늘', 'Starlight Night', '星降る夜空', '星光夜空', 'Đêm sao'],
  zone_4: ['무지개 천국', 'Rainbow Heaven', '虹の楽園', '彩虹天堂', 'Thiên đường cầu vồng'],
  zone_5: ['벚꽃 새벽', 'Cherry Dawn', '桜の夜明け', '櫻花黎明', 'Bình minh hoa anh đào'],
  zone_6: ['솜사탕 하늘', 'Cotton Candy Sky', '綿菓子の空', '棉花糖天空', 'Trời kẹo bông'],
  zone_7: ['단풍 협곡', 'Maple Canyon', '紅葉の峡谷', '楓紅峽谷', 'Hẻm núi lá phong'],
  zone_8: ['얼음 결정', 'Crystal Glacier', '氷晶の谷', '冰晶冰河', 'Băng tinh thể'],
  zone_9: ['요정의 밤', 'Fairy Night', '妖精の夜', '精靈之夜', 'Đêm thần tiên'],
  zone_10: ['오로라 밤', 'Aurora Night', 'オーロラの夜', '極光之夜', 'Đêm cực quang'],
  zone_11: ['하늘 아크로폴리스', 'Sky Acropolis', '天空のアクロポリス', '天空衛城', 'Vệ thành trên mây'],
  zone_12: ['공중 정원', 'Hanging Gardens', '空中庭園', '空中花園', 'Vườn treo'],
  zone_13: ['사막 피라미드', 'Desert Pyramids', '砂漠のピラミッド', '沙漠金字塔', 'Kim tự tháp sa mạc'],
  zone_14: ['구름 궁궐', 'Cloud Pavilion', '雲の宮殿', '雲海樓閣', 'Cung điện mây'],
  zone_15: ['아틀란티스', 'Atlantis', 'アトランティス', '亞特蘭提斯', 'Atlantis'],
  zone_16: ['마야 유적', 'Mayan Ruins', 'マヤ遺跡', '馬雅遺跡', 'Di tích Maya'],
  zone_17: ['황금 신전', 'Golden Temple', '黄金神殿', '黃金神殿', 'Đền vàng'],
  zone_18: ['천상의 문', 'Heaven Gate', '天国の門', '天堂之門', 'Cổng thiên đàng'],
  zone_19: ['증기 비행도시', 'Steampunk City', '蒸気の空都', '蒸氣空城', 'Thành phố hơi nước'],
  zone_20: ['네온 사이버시티', 'Neon Cyber City', 'ネオン・サイバー都市', '霓虹賽博城', 'Phố cyber neon'],
  zone_21: ['은하수 성운', 'Milky Way', '天の川星雲', '銀河星雲', 'Tinh vân Ngân Hà'],
  zone_22: ['사이버 성운', 'Cyber Nebula', 'サイバー星雲', '賽博星雲', 'Tinh vân cyber'],
  zone_23: ['고리 행성', 'Ringed Planet', '環のある惑星', '環狀行星', 'Hành tinh có vành'],
  zone_24: ['수정 행성', 'Crystal Planet', '水晶惑星', '水晶行星', 'Hành tinh pha lê'],
  zone_25: ['궤도 정거장', 'Orbital Ring', '軌道ステーション', '軌道環站', 'Trạm quỹ đạo'],
  zone_26: ['우주 함대', 'Star Fleet', '宇宙艦隊', '宇宙艦隊', 'Hạm đội vũ trụ'],

  // ---------- fruits ----------
  fruit_strawberry: ['딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây'],
  fruit_lemon: ['레몬', 'Lemon', 'レモン', '檸檬', 'Chanh'],
  fruit_watermelon: ['수박', 'Watermelon', 'すいか', '西瓜', 'Dưa hấu'],
  fruit_blueberry: ['블루베리', 'Blueberry', 'ブルーベリー', '藍莓', 'Việt quất'],
  fruit_peach: ['복숭아', 'Peach', 'もも', '水蜜桃', 'Đào'],
  fruit_goldapple: ['황금사과', 'Golden apple', '黄金りんご', '黃金蘋果', 'Táo vàng'],
  fruit_kiwi: ['키위', 'Kiwi', 'キウイ', '奇異果', 'Kiwi'],
  fruit_rainbow: ['무지개사과', 'Rainbow fruit', '虹りんご', '彩虹蘋果', 'Quả cầu vồng'],

  // ---------- obstacles ----------
  obs_thundercloud: ['천둥구름', 'Thundercloud', '雷雲', '雷雲', 'Mây sấm'],
  obs_cloudthorn: ['가시구름', 'Cloudthorn', '棘雲', '尖刺雲', 'Mây gai'],
  obs_windgust: ['돌풍', 'Wind gust', '突風', '狂風', 'Gió lốc'],
  obs_stormbird: ['폭풍새', 'Storm bird', '嵐鳥', '風暴鳥', 'Chim bão'],
  obs_spaceship: ['정찰 우주선', 'Patrol ship', '偵察宇宙船', '巡邏飛船', 'Tàu tuần tra'],

  // ---------- facilities ----------
  fac_nest: ['구름 둥지', 'Cloud Nest', '雲の巣', '雲朵巢', 'Tổ mây'],
  fac_nest_d: ['과일토끼가 낮잠 자는 보송한 둥지', 'A fluffy nest where fruit rabbits nap', 'うさぎがお昼寝するふかふかの巣', '兔子午睡的柔軟巢', 'Tổ mềm cho thỏ ngủ trưa'],
  fac_tree: ['과일 나무', 'Fruit Tree', '果物の木', '水果樹', 'Cây hoa quả'],
  fac_tree_d: ['구름 위에서 열매를 맺는 나무', 'A tree that bears fruit above the clouds', '雲の上で実をつける木', '在雲上結果的樹', 'Cây ra quả trên mây'],
  fac_fountain: ['주스 분수', 'Juice Fountain', 'ジュースの泉', '果汁噴泉', 'Suối nước ép'],
  fac_fountain_d: ['달콤한 주스가 솟는 분수', 'A fountain of sweet juice', '甘いジュースが湧く泉', '湧出甜美果汁的噴泉', 'Suối phun nước ép ngọt'],
  fac_arch: ['무지개 문', 'Rainbow Arch', '虹の門', '彩虹門', 'Cổng cầu vồng'],
  fac_arch_d: ['하늘 정원의 가장 높은 문', 'The highest gate of the sky garden', '空の庭で一番高い門', '天空花園最高的門', 'Cổng cao nhất của vườn trời'],

  // ---------- permanent upgrades ----------
  upg_wing: ['날개 민첩', 'Wing Agility', '翼の敏捷', '翅膀敏捷', 'Cánh nhanh nhẹn'],
  upg_wing_d: ['상승·이동 속도 +', 'Climb & move speed +', '上昇・移動速度 +', '上升與移動速度 +', 'Tốc độ bay và di chuyển +'],
  upg_magnet: ['과일 자석', 'Fruit Magnet', '果物マグネット', '水果磁鐵', 'Nam châm hoa quả'],
  upg_magnet_d: ['과일 끌어당김 범위 +8%', 'Fruit attract range +8%', '果物を引き寄せる範囲 +8%', '吸引水果範圍 +8%', 'Phạm vi hút hoa quả +8%'],
  upg_hearts: ['여분 하트', 'Extra Hearts', '予備ハート', '備用愛心', 'Tim dự phòng'],
  upg_hearts_d: ['시작 하트 3레벨마다 +1', '+1 starting heart every 3 levels', '3レベルごとに開始ハート +1', '每3級起始愛心 +1', 'Mỗi 3 cấp thêm 1 tim'],
  upg_fever: ['피버 지속', 'Fever Duration', 'フィーバー時間', '狂熱時間', 'Thời gian cuồng nhiệt'],
  upg_fever_d: ['엔젤 피버 +0.5초', 'Angel Fever +0.5s', 'エンジェルフィーバー +0.5秒', '天使狂熱 +0.5秒', 'Cuồng nhiệt +0.5 giây'],
  upg_gold: ['골드 배율', 'Gold Multiplier', 'ゴールド倍率', '金幣倍率', 'Hệ số vàng'],
  upg_gold_d: ['골드·방치 수익 +10%', 'Gold & offline income +10%', 'ゴールド・放置収入 +10%', '金幣與放置收益 +10%', 'Vàng và thu nhập treo máy +10%'],

  // ---------- live in-flight upgrades ----------
  live_title: ['실시간 강화', 'Live Upgrades', 'リアルタイム強化', '即時強化', 'Nâng cấp trực tiếp'],
  live_hint: ['비행 중에 골드로 바로 강화하세요', 'Spend gold mid-flight', '飛行中にゴールドで強化', '飛行中用金幣強化', 'Nâng cấp ngay khi đang bay'],
  live_wing: ['날개', 'Wings', '翼', '翅膀', 'Cánh'],
  live_wing_d: ['상승·이동 속도가 빨라져요', 'Climb & speed up', '上昇・移動が速くなる', '上升與移動更快', 'Bay cao và nhanh hơn'],
  live_magnet: ['자석', 'Magnet', '磁石', '磁鐵', 'Nam châm'],
  live_magnet_d: ['주변 과일을 끌어당겨요', 'Pulls fruit to you', '近くの果物を引き寄せる', '吸引附近水果', 'Hút hoa quả gần bạn'],
  live_value: ['과일 가치', 'Fruit Value', '果物の価値', '水果價值', 'Giá trị quả'],
  live_value_d: ['과일 하나의 골드가 늘어요', 'More gold per fruit', '果物1個のゴールド増加', '每顆水果金幣增加', 'Mỗi quả cho nhiều vàng hơn'],
  live_wingman: ['동료 천사', 'Wingman', '仲間の天使', '夥伴天使', 'Thiên thần đồng đội'],
  live_wingman_d: ['편대를 이뤄 과일을 대신 받아요', 'Flies in formation and catches fruit', '編隊で果物を取ってくれる', '編隊飛行並代接水果', 'Bay theo đội và hứng hoa quả'],
  live_max: ['최대', 'MAX', 'MAX', 'MAX', 'TỐI ĐA'],
  toast_live: ['강화 완료!', 'Upgraded!', '強化完了！', '強化完成！', 'Đã nâng cấp!'],
  toast_wingman: ['동료 천사가 합류했어요!', 'A wingman angel joined!', '仲間の天使が加わりました！', '夥伴天使加入了！', 'Thiên thần đồng đội đã tới!'],

  // ---------- auto pilot ----------
  auto_on: ['자동 ON', 'AUTO ON', '自動 ON', '自動 ON', 'TỰ ĐỘNG'],
  auto_off: ['수동', 'MANUAL', '手動', '手動', 'THỦ CÔNG'],
  toast_auto_on: ['자동 비행을 켰어요', 'Auto-Pilot on', '自動飛行 ON', '自動飛行已開啟', 'Đã bật tự động bay'],
  toast_auto_off: ['직접 조종 모드', 'Manual control', '手動操縦モード', '手動操控模式', 'Chế độ điều khiển tay'],

  // ---------- sky events ----------
  event_shower: ['과일 소나기', 'Fruit Shower', '果物のシャワー', '水果雨', 'Mưa hoa quả'],
  event_shower_sub: ['황금사과가 쏟아져요!', 'Golden apples are pouring down!', '黄金りんごが降ってくる！', '黃金蘋果傾瀉而下！', 'Táo vàng đang đổ xuống!'],
  event_storm: ['폭풍 웨이브', 'Storm Wave', '嵐のウェーブ', '風暴浪潮', 'Đợt bão'],
  event_storm_sub: ['양쪽 협공을 피해 살아남으세요!', 'Dodge the twin pincers and survive!', '両側の挟み撃ちを避けて生き残れ！', '閃避兩側夾擊並存活！', 'Né hai bên kẹp lại và sống sót!'],
  event_storm_clear: ['폭풍 돌파! 생존 보너스 +{bonus} 🪙', 'Storm cleared! Survival bonus +{bonus} 🪙', '嵐を突破！生存ボーナス +{bonus} 🪙', '突破風暴！生存獎勵 +{bonus} 🪙', 'Vượt bão! Thưởng sinh tồn +{bonus} 🪙'],

  // ---------- home ----------
  sanctuary_pending: ['쌓인 구름 수익', 'Saved cloud income', '貯まった雲の収入', '累積雲朵收益', 'Thu nhập mây tích lũy'],
  per_hour: ['시간당', 'per hour', '1時間あたり', '每小時', 'mỗi giờ'],
  offline_cap: ['최대 12시간', 'up to 12 hours', '最大12時間', '最多12小時', 'tối đa 12 giờ'],
  runs_word: ['비행', 'Flights', '飛行', '飛行', 'Chuyến bay'],
  fruits_word: ['과일', 'Fruits', '果物', '水果', 'Hoa quả'],
  stage_word: ['무대', 'Stages', 'ステージ', '關卡', 'Màn'],
  howto_1: ['위아래·좌우 2D 조종 — 화면을 밀면 그대로 따라와요', 'Full 2D steering — drag anywhere to fly up, down, left, right', '上下左右の2D操作 — 画面をドラッグでそのまま動く', '上下左右2D操控 — 拖動畫面即時跟隨', 'Điều khiển 2D — kéo màn hình là bay theo'],
  howto_2: ['자동 ON — 가만히 둬도 알아서 과일을 챙겨요', 'AUTO ON — it farms fruit by itself while you watch', '自動 ON — 放っておいても果物を集める', '自動 ON — 放著也會自己採水果', 'TỰ ĐỘNG — để yên vẫn tự hứng quả'],
  howto_3: ['아래 4버튼으로 비행 중 실시간 강화·동료 천사 소환', 'Live upgrade bar (4 buttons) and wingman angels mid-flight', '下の4ボタンで飛行中に強化・仲間を召喚', '下方4個按鈕即時強化與召喚夥伴', 'Thanh 4 nút nâng cấp và gọi thiên thần khi bay'],
  howto_4: ['과일 소나기·폭풍 웨이브가 계속 찾아와요', 'Fruit showers and storm waves keep shaking up the sky', '果物のシャワーや嵐のウェーブが次々到来', '水果雨與風暴浪潮不斷出現', 'Mưa quả và đợt bão liên tục xuất hiện'],
  howto_5: ['구름 정원에서 최대 12시간 방치 수익', 'Cloud Garden banks income for up to 12 hours', '雲の庭で最大12時間の放置収入', '雲朵花園最多累積12小時收益', 'Vườn mây tích lũy tới 12 giờ'],

  // ---------- angel skins ----------
  skin_pick: ['천사 날개 고르기', 'Choose your angel', '天使の羽を選ぶ', '選擇天使翅膀', 'Chọn thiên thần'],
  skin_strawberry: ['딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây'],
  skin_kiwi: ['키위', 'Kiwi', 'キウイ', '奇異果', 'Kiwi'],
  skin_lemon: ['레몬', 'Lemon', 'レモン', '檸檬', 'Chanh'],
  toast_angel: ['날개를 바꿨어요!', 'Wings changed!', '羽を替えました！', '已更換翅膀！', 'Đã đổi đôi cánh!'],

  // ---------- HUD / run ----------
  combo: ['콤보', 'Combo', 'コンボ', '連擊', 'Chuỗi'],
  fever: ['엔젤 피버', 'Angel Fever', 'エンジェルフィーバー', '天使狂熱', 'Cuồng nhiệt'],
  fever_ready: ['피버 준비!', 'Fever ready!', 'フィーバー準備！', '狂熱就緒！', 'Cuồng nhiệt sẵn sàng!'],
  fever_on: ['무적! 피버!', 'INVINCIBLE!', '無敵！フィーバー！', '無敵！狂熱！', 'Bất tử! Cuồng nhiệt!'],
  zone_arrive: ['무대 도착', 'Stage reached', 'ステージ到達', '抵達關卡', 'Đã tới màn'],
  guide_steer: ['위아래·좌우로 밀어 조종 · 1.5초 뒤 자동 비행', 'Drag up, down, left, right · Auto-Pilot resumes in 1.5s', '上下左右にドラッグ · 1.5秒で自動飛行に戻る', '上下左右拖動 · 1.5秒後恢復自動飛行', 'Kéo lên xuống trái phải · tự động bay lại sau 1.5s'],
  guide_auto: ['자동 비행 중 · 화면을 밀면 직접 조종', 'Auto-Pilot flying · drag to take over', '自動飛行中 · ドラッグで操縦', '自動飛行中 · 拖動可操控', 'Đang tự động bay · kéo để tự điều khiển'],
  guide_catch: ['떨어지는 과일을 받아 피버를 채우세요', 'Catch fruit to fill the Fever gauge', '果物を取ってフィーバーを貯めよう', '接水果累積狂熱值', 'Hứng hoa quả để nạp cuồng nhiệt'],
  guide_dodge: ['장애물이 지나가는 높이를 위아래로 피하세요!', 'Dodge up or down out of the hazard lane!', '障害物の高さから上下に避けよう！', '上下閃避障礙的高度！', 'Né lên hoặc xuống khỏi độ cao chướng ngại!'],
  time_left: ['남은 시간', 'Time left', '残り時間', '剩餘時間', 'Thời gian'],
  session_time: ['비행 시간', 'Flight time', '飛行時間', '飛行時間', 'Thời gian bay'],
  toast_zone: ['새 무대! 보너스 +{bonus} 🪙', 'New stage! Bonus +{bonus} 🪙', '新しいステージ！ボーナス +{bonus} 🪙', '新關卡！獎勵 +{bonus} 🪙', 'Màn mới! Thưởng +{bonus} 🪙'],

  // ---------- rest / revive ----------
  rest_title: ['구름 휴식', 'Cloud Rest', '雲の休憩', '雲端休息', 'Nghỉ trên mây'],
  rest_sub: ['골드와 강화는 그대로! 잠시 뒤 자동 부활', 'Gold and upgrades are safe! Auto-revive in a moment', 'ゴールドと強化はそのまま！まもなく自動復活', '金幣與強化都保留！稍後自動復活', 'Vàng và nâng cấp vẫn giữ! Tự hồi sinh ngay'],
  rest_soon: ['{n}초 뒤 자동 부활', 'Auto-revive in {n}s', '{n}秒後に自動復活', '{n}秒後自動復活', 'Tự hồi sinh sau {n}s'],

  // ---------- result ----------
  result_done: ['하늘 끝까지!', 'Reached the sky!', '空の果てまで！', '抵達天空盡頭！', 'Đã tới tận trời!'],
  result_fail: ['날개가 지쳤어요', 'Your wings gave out', '翼が疲れてしまった', '翅膀累了', 'Đôi cánh đã mệt'],
  result_end: ['비행 기록', 'Flight report', '飛行記録', '飛行紀錄', 'Báo cáo chuyến bay'],
  reached_alt: ['도달 고도', 'Altitude', '到達高度', '到達高度', 'Độ cao đạt được'],
  fruits_caught: ['받은 과일', 'Fruit caught', '受け取った果物', '接住水果', 'Hoa quả đã hứng'],
  gold_earned: ['획득 골드', 'Gold earned', '獲得ゴールド', '獲得金幣', 'Vàng nhận được'],
  new_best: ['신기록!', 'New best!', '新記録！', '新紀錄！', 'Kỷ lục mới!'],
  best_label: ['최고', 'Best', '最高', '最高', 'Cao nhất'],
  double_reward: ['보상 2배', 'Double reward', '報酬2倍', '獎勵加倍', 'Thưởng x2'],
  no_ads: ['웹에서는 광고를 볼 수 없어요', 'No ads on the web', 'ウェブでは広告が見られません', '網頁版無法觀看廣告', 'Bản web không có quảng cáo'],

  // ---------- help ----------
  help_title: ['게임 방법', 'How to play', '遊び方', '遊戲說明', 'Cách chơi'],
  help_sub: ['자동 비행 × 2D 조종 × 실시간 강화', 'Auto-Pilot × 2D control × live upgrades', '自動飛行 × 2D操作 × リアルタイム強化', '自動飛行 × 2D操控 × 即時強化', 'Tự động bay × điều khiển 2D × nâng cấp'],
  help_1_t: ['1. 위아래·좌우 2D 비행', '1. Full 2D flight', '1. 上下左右の2D飛行', '1. 上下左右2D飛行', '1. Bay 2D đầy đủ'],
  help_1_b: ['화면 어디든 손가락으로 밀면 과일토끼가 위아래·좌우로 따라옵니다. PC는 방향키/WASD로도 조종해요. 위험한 높이를 벗어나는 게 핵심!', 'Drag anywhere and the angel rabbit follows up, down, left and right. On PC use the arrow keys or WASD. Leaving a hazard\'s altitude is the key.', '画面のどこでもドラッグすると、うさぎが上下左右に動きます。PCは矢印キー/WASDでも操作できます。危険な高さから離れるのがコツ！', '在畫面任何位置拖動，天使兔會上下左右跟隨。電腦可用方向鍵/WASD。離開危險高度是關鍵！', 'Kéo ở bất kỳ đâu, thỏ thiên thần sẽ bay lên xuống trái phải. Trên PC dùng phím mũi tên/WASD. Tránh khỏi độ cao nguy hiểm là mấu chốt!'],
  help_2_t: ['2. 자동 비행 (방치)', '2. Auto-Pilot (idle)', '2. 自動飛行（放置）', '2. 自動飛行（放置）', '2. Tự động bay (treo máy)'],
  help_2_b: ['가만히 두면 알아서 과일을 쫓고 장애물을 피합니다. 화면을 만지면 즉시 수동 조종, 1.5초 동안 손을 떼면 다시 자동으로 돌아가요. HUD의 AUTO 버튼으로 켜고 끌 수 있어요.', 'Left alone, it chases fruit and dodges hazards by itself. Touch the screen to take over instantly; after 1.5 seconds without input Auto-Pilot resumes. Toggle it with the AUTO pill in the HUD.', '放っておくと自分で果物を追い、障害物を避けます。画面に触れると即座に手動、1.5秒触れなければ自動に戻ります。HUDのAUTOボタンで切替できます。', '放著不管，牠會自己追水果、閃障礙。觸碰畫面立即改為手動，1.5秒不觸碰就回到自動。可用HUD的AUTO按鈕切換。', 'Để yên, nó tự đuổi hoa quả và né chướng ngại. Chạm màn hình là điều khiển tay ngay; sau 1.5 giây không chạm sẽ tự động lại. Bật/tắt bằng nút AUTO trên HUD.'],
  help_3_t: ['3. 과일 받기', '3. Catch fruit', '3. 果物を取る', '3. 接水果', '3. Hứng hoa quả'],
  help_3_b: ['과일을 받으면 골드·콤보·피버가 쌓입니다. 콤보 10마다 보너스 팝업! 황금사과는 특별하고, 12스테이지부터는 무지개사과가 나타나 큰 골드를 줍니다.', 'Catching fruit builds gold, combo and Fever. Every 10 combo pops a bonus! Golden apples are special, and rainbow fruit appears from stage 12 with huge gold.', '果物を取るとゴールド・コンボ・フィーバーが貯まります。コンボ10ごとにボーナス！黄金りんごは特別、12ステージからは虹りんごが大金貨を落とします。', '接住水果可累積金幣、連擊與狂熱。每10連擊有獎勵彈窗！黃金蘋果很特別，第12關起出現彩虹蘋果給大筆金幣。', 'Hứng hoa quả để tích vàng, chuỗi và cuồng nhiệt. Mỗi 10 chuỗi có thưởng! Táo vàng rất đặc biệt, từ màn 12 có quả cầu vồng cho nhiều vàng.'],
  help_4_t: ['4. 장애물과 폭풍', '4. Hazards & storms', '4. 障害物と嵐', '4. 障礙與風暴', '4. Chướng ngại và bão'],
  help_4_b: ['천둥구름·가시구름·돌풍·폭풍새가 양옆에서 날아오고, 높은 무대에서는 정찰 우주선이 출동합니다. 가장자리 경고를 보고 그 높이를 위아래로 벗어나세요. 폭풍 웨이브를 무사히 넘기면 생존 보너스 골드!', 'Thunderclouds, cloudthorns, wind gusts and storm birds sweep in from the sides, and patrol ships deploy in the high stages. Read the edge warnings and leave that altitude. Survive a storm wave for bonus gold!', '雷雲・棘雲・突風・嵐鳥が左右から飛んできて、高いステージでは偵察宇宙船も出ます。端の警告を見てその高さから離れましょう。嵐のウェーブを凌ぐと生存ボーナス！', '雷雲、尖刺雲、狂風與風暴鳥從兩側飛來，高空關卡還有巡邏飛船。看清邊緣警告並離開該高度。撐過風暴浪潮可拿生存獎勵！', 'Mây sấm, mây gai, gió lốc và chim bão bay từ hai bên, màn cao còn có tàu tuần tra. Nhìn cảnh báo ở mép và rời độ cao đó. Sống qua đợt bão để nhận thưởng!'],
  help_5_t: ['5. 실시간 강화 · 동료 천사', '5. Live upgrades · wingmen', '5. リアルタイム強化・仲間', '5. 即時強化・夥伴天使', '5. Nâng cấp trực tiếp · thiên thần'],
  help_5_b: ['화면 아래 4버튼(날개·자석·과일 가치·동료 천사)을 누르면 비행 중에 바로 강화됩니다. 동료 천사는 옆에서 편대를 이뤄 과일을 대신 받아 주고, 레벨마다 한 명씩 늘어 최대 5명!', 'The 4 buttons at the bottom of the screen (Wings, Magnet, Fruit Value, Wingman) upgrade you mid-flight. Wingman angels fly in formation and catch fruit for you — one more per level, up to 5!', '画面下の4ボタン（翼・磁石・果物の価値・仲間）で飛行中に強化できます。仲間の天使は編隊を組んで果物を代わりに取り、レベルごとに1人増えて最大5人！', '畫面下方4個按鈕（翅膀、磁鐵、水果價值、夥伴天使）可在飛行中立即強化。夥伴天使編隊代接水果，每升一級多一位，最多5位！', 'Bốn nút dưới màn hình (Cánh, Nam châm, Giá trị quả, Thiên thần) nâng cấp ngay khi bay. Thiên thần đồng đội bay theo đội và hứng quả giúp bạn — mỗi cấp thêm một, tối đa 5!'],
  help_6_t: ['6. 26개 무대와 구름 정원', '6. 26 stages & the Cloud Garden', '6. 26ステージと雲の庭', '6. 26個關卡與雲朵花園', '6. 26 màn và vườn mây'],
  help_6_b: ['고도 300m마다 새 무대로 배경이 바뀌며 보너스 골드를 줍니다. 하트가 0이 되면 3초 구름 휴식 후 자동 부활하고, 골드와 강화는 그대로예요. 자리를 비우면 구름 정원이 최대 12시간 수익을 쌓아 둡니다.', 'Every 300m a new stage changes the backdrop and pays bonus gold. At 0 hearts you take a 3-second cloud rest and auto-revive with all gold and upgrades kept. Away from the game, the Cloud Garden banks up to 12 hours of income.', '高度300mごとに新しいステージで背景が変わり、ボーナスゴールド！ハート0で3秒の雲の休憩後に自動復活し、ゴールドと強化は維持されます。離席中は雲の庭が最大12時間分ためます。', '每300m進入新關卡，背景改變並給獎勵金幣。愛心歸零時休息3秒後自動復活，金幣與強化都會保留。離開時雲朵花園最多累積12小時收益。', 'Mỗi 300m là màn mới đổi nền và thưởng vàng. Hết tim sẽ nghỉ 3 giây rồi tự hồi sinh, giữ nguyên vàng và nâng cấp. Khi rời máy, vườn mây tích lũy tới 12 giờ.'],
  help_ok: ['확인', 'Got it', 'わかりました', '知道了', 'Đã hiểu'],
  help_pc: ['PC: ←→↑↓ / WASD 이동 · Space 일시정지', 'PC: ←→↑↓ / WASD move · Space pause', 'PC: ←→↑↓ / WASD 移動 · Space 一時停止', '電腦：←→↑↓ / WASD 移動 · Space 暫停', 'PC: ←→↑↓ / WASD di chuyển · Space tạm dừng'],

  // ---------- photo zone ----------
  photoTitle: ['과일토끼 포토존', 'Fruit Rabbit Photo Zone', 'フルーツうさぎ フォトゾーン', '水果兔拍照區', 'Khu chụp ảnh thỏ hoa quả'],
  photoFlip: ['카메라 전환', 'Flip Camera', 'カメラ切替', '切換鏡頭', 'Đổi camera'],
  photoUpload: ['앨범 사진', 'Gallery Photo', '写真を選ぶ', '相簿照片', 'Ảnh trong máy'],
  photoNoCam: ['카메라 권한이 없어 하늘 배경으로 촬영합니다 (🖼️ 앨범 가능)', 'Using the sky backdrop (tap 🖼️ for gallery photo)', '空の背景で撮影中（🖼️で写真を選択）', '使用天空背景拍攝（🖼️可選相簿照片）', 'Đang dùng phông bầu trời (chạm 🖼️ để chọn ảnh)'],
  photoTabRabbits: ['과일토끼 스티커', 'Fruit Rabbit Stickers', 'うさぎスタンプ', '水果兔貼紙', 'Nhãn dán thỏ hoa quả'],
  photoStickerLocked: ['누적 비행 {n}m 달성 시 해금됩니다!', 'Unlocks at {n}m total flight!', '累計飛行 {n}m で開放！', '累計飛行 {n}m 解鎖！', 'Mở khi đạt {n}m tổng bay!'],
  photoClear: ['비우기', 'Clear', 'クリア', '清空', 'Xóa hết'],
  photoCapture: ['사진 찍기', 'Take Photo', '撮影', '拍照', 'Chụp ảnh'],
  photoRetake: ['다시 찍기', 'Retake', 'やり直し', '重拍', 'Chụp lại'],
  photoSave: ['사진 저장', 'Save Photo', '保存', '保存照片', 'Lưu ảnh'],

  // ---------- photo zone sticker gifts ----------
  stickerGift: ['스티커 선물!', 'Sticker Gift!', 'スタンププレゼント！', '貼紙禮物！', 'Quà tặng nhãn dán!'],
  stickerGiftSub: ['누적 비행 {n}m 달성!', 'Total flight {n}m reached!', '累計飛行 {n}m 達成！', '累計飛行 {n}m 達成！', 'Đạt tổng bay {n}m!'],
  stickerGiftHint: ['포토존에서 바로 쓸 수 있어요', 'Ready to use in the Photo Zone', 'フォトゾーンですぐ使えます', '現在可在拍照區使用', 'Dùng ngay trong Khu chụp ảnh'],
  stickerGiftOk: ['확인', 'OK', 'OK', '確認', 'OK'],
  stickerProgressInfo: ['누적 비행 거리마다 스티커 선물 1개', 'One sticker gift per flight milestone', '累計飛行距離ごとにスタンプ1個', '每達成累計飛行里程送一張貼紙', 'Mỗi mốc tổng bay tặng một nhãn dán'],
  stickerNext: ['다음 {n}m (앞으로 {d}m)', 'Next {n}m ({d}m to go)', '次は {n}m（あと {d}m）', '下一張 {n}m（還差 {d}m）', 'Tiếp {n}m (còn {d}m)'],
  stickerAllUnlocked: ['모든 스티커를 모았어요!', 'All stickers collected!', 'すべてのスタンプを集めました！', '已收集全部貼紙！', 'Đã sưu tầm đủ nhãn dán!'],
  stickerLockHint: ['누적 비행 {n}m에서 열려요 · {d}m 남았어요', 'Unlocks at {n}m total flight · {d}m to go', '累計飛行 {n}m で開放 · あと {d}m', '累計飛行 {n}m 解鎖 · 還差 {d}m', 'Mở ở {n}m tổng bay · còn {d}m'],

  // ---------- sticker names ----------
  stk_peach: ['복숭아 리본 토끼', 'Peach Ribbon Rabbit', 'ももリボンのうさぎ', '蜜桃蝴蝶結兔', 'Thỏ nơ đào'],
  stk_bubble: ['버블티 토끼', 'Bubble Tea Rabbit', 'タピオカうさぎ', '珍奶兔', 'Thỏ trà sữa trân châu'],
  stk_hug: ['포옹 토끼', 'Hugging Rabbits', 'ハグうさぎ', '擁抱兔', 'Thỏ ôm nhau'],
  stk_heart: ['하트 토끼', 'Heart Rabbits', 'ハートうさぎ', '愛心兔', 'Thỏ trái tim'],
  stk_watermelon: ['수박 토끼', 'Watermelon Rabbit', 'すいかうさぎ', '西瓜兔', 'Thỏ dưa hấu'],
  stk_beach: ['모래놀이 토끼', 'Beach Rabbit', '砂遊びうさぎ', '玩沙兔', 'Thỏ chơi cát'],
  stk_grumpy: ['화난 토끼', 'Grumpy Rabbit', 'おこりうさぎ', '生氣兔', 'Thỏ giận'],
  stk_curious: ['궁금한 토끼', 'Curious Rabbit', 'はてなうさぎ', '疑問兔', 'Thỏ tò mò'],
  stk_pout: ['삐진 토끼', 'Pouting Rabbit', 'すねうさぎ', '嘟嘴兔', 'Thỏ dỗi'],
  stk_tummy: ['엎드린 토끼', 'Tummy-down Rabbit', 'うつぶせうさぎ', '趴睡兔', 'Thỏ nằm sấp'],
  stk_banana: ['바나나 토끼', 'Banana Rabbit', 'バナナうさぎ', '香蕉兔', 'Thỏ chuối'],
  stk_orange: ['오렌지 토끼', 'Orange Rabbit', 'オレンジうさぎ', '橘子兔', 'Thỏ cam'],
  stk_party: ['파티 토끼', 'Party Rabbit', 'パーティーうさぎ', '派對兔', 'Thỏ tiệc'],
  stk_strawberry_nap: ['딸기 낮잠 토끼', 'Strawberry Nap Rabbit', 'いちご昼寝うさぎ', '草莓午睡兔', 'Thỏ ngủ trên dâu'],
  stk_camp: ['캠핑 토끼', 'Camping Rabbit', 'キャンプうさぎ', '露營兔', 'Thỏ cắm trại'],
  stk_run: ['달리는 토끼', 'Running Rabbit', 'はしるうさぎ', '奔跑兔', 'Thỏ chạy'],
  stk_slip: ['바나나 미끄럼 토끼', 'Banana Slip Rabbit', 'バナナすべりうさぎ', '香蕉滑倒兔', 'Thỏ trượt chuối'],
  stk_pancake: ['팬케이크 토끼', 'Pancake Rabbit', 'ホットケーキうさぎ', '鬆餅兔', 'Thỏ bánh pancake'],
  stk_lemon: ['레몬 리본 토끼', 'Lemon Ribbon Rabbit', 'レモンリボンのうさぎ', '檸檬蝴蝶結兔', 'Thỏ nơ chanh'],
  stk_butterfly_red: ['빨간 나비', 'Red Butterfly', '赤いちょう', '紅蝴蝶', 'Bướm đỏ'],
  stk_butterfly_spot: ['무늬 나비', 'Spotted Butterfly', 'まだらちょう', '斑點蝴蝶', 'Bướm đốm'],

  // ---------- toasts ----------
  toast_fever: ['엔젤 피버! 무적!', 'Angel Fever! Invincible!', 'エンジェルフィーバー！無敵！', '天使狂熱！無敵！', 'Cuồng nhiệt! Bất tử!'],
  toast_best: ['최고 기록 갱신!', 'New altitude record!', '最高記録更新！', '刷新最高紀錄！', 'Phá kỷ lục độ cao!'],
  toast_helper: ['도우미를 배치했어요', 'Helper assigned', 'お手伝いを配置しました', '已指派幫手', 'Đã bố trí trợ thủ'],
  toast_unlock: ['도감에 추가!', 'Added to codex!', '図鑑に追加！', '已加入圖鑑！', 'Đã thêm vào bộ sưu tập!'],
  toast_upgrade: ['강화 완료!', 'Upgraded!', '強化完了！', '強化完成！', 'Đã nâng cấp!'],
  toast_facility: ['시설을 올렸어요', 'Facility upgraded', '施設を強化しました', '設施升級', 'Đã nâng cấp cơ sở'],
  toast_saved: ['저장했어요', 'Saved', '保存しました', '已保存', 'Đã lưu'],
};

const EXTRA = {};
for (const code of LOCALES) {
  const i = LOCALES.indexOf(code);
  EXTRA[code] = {};
  for (const k of Object.keys(T)) EXTRA[code][k] = T[k][i];
}

export function makeT(lang) {
  const code = normLang(lang);
  const l = LOCALES.includes(code) ? code : 'en';
  const ex = EXTRA[l] || EXTRA.en;
  return function t(key, params) {
    let s = ex[key] != null ? ex[key] : (EXTRA.en[key] != null ? EXTRA.en[key] : key);
    if (params && typeof s === 'string' && s.indexOf('{') >= 0) {
      s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? String(params[k]) : m));
    }
    return s;
  };
}

export function detectLang() {
  const cands = (typeof navigator !== 'undefined' && (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'])) || ['en'];
  for (const raw of cands) {
    const s = String(raw || '').toLowerCase();
    if (s.startsWith('ko')) return 'ko';
    if (s.startsWith('ja')) return 'ja';
    if (s.startsWith('zh')) return 'zh-TW';
    if (s.startsWith('vi')) return 'vi';
    if (s.startsWith('en')) return 'en';
  }
  return 'en';
}
