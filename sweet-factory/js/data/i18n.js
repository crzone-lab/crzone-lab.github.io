// FruitRabbit: Sweet Factory — 5 languages (ko · en · ja · zh-TW · vi)
// Every string is [ko, en, ja, zh-TW, vi]. No Korean is left in other modes.
export const LOCALES = ['ko', 'en', 'ja', 'zh-TW', 'vi'];
export const LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', vi: 'Tiếng Việt' };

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
  app_title: ['과일토끼 스위트 팩토리', 'FruitRabbit: Sweet Factory', 'フルーツラビット スイートファクトリー', '水果兔 甜點工廠', 'FruitRabbit: Nhà Máy Kẹo Ngọt'],
  subtitle: ['탭으로 분류하고 합체하세요! 과일토끼 직원들이 24개 젤리 공장을 자동으로 돌려요', 'Tap to sort & merge! Rabbit crew keep 24 jelly factories running automatically', 'タップで分類・合体！うさぎ職人たちが24の工場を自動で回します', '點擊分類並合併！兔子員工讓24座果凍工廠自動運轉', 'Chạm để phân loại & hợp nhất! Đội thỏ vận hành 24 nhà máy jelly tự động'],
  tap_start: ['공장 가동 시작 ▶', 'START THE FACTORY ▶', '工場稼働スタート ▶', '啟動工廠 ▶', 'KHỞI ĐỘNG NHÀ MÁY ▶'],
  title_meta: ['51종 과일토끼 · 24개 젤리 공장 · 방치형 × 소팅·합체', '51 rabbits · 24 jelly factories · idle × sorting & merging', '51種うさぎ・24の工場・放置×分類合体', '51種兔子・24座果凍工廠・放置×分類合體', '51 chú thỏ · 24 nhà máy jelly · treo máy × phân loại & hợp nhất'],

  // ---------- common ----------
  close: ['닫기', 'Close', '閉じる', '關閉', 'Đóng'],
  help: ['게임 방법', 'How to play', '遊び方', '遊戲說明', 'Cách chơi'],
  settings: ['설정', 'Settings', '設定', '設定', 'Cài đặt'],
  sound: ['효과음', 'Sound FX', '効果音', '音效', 'Hiệu ứng âm thanh'],
  haptics: ['진동', 'Vibration', '振動', '震動', 'Rung'],
  language: ['언어', 'Language', '言語', '語言', 'Ngôn ngữ'],
  reset: ['기록 초기화', 'Reset save', 'データ初期化', '重置記錄', 'Đặt lại dữ liệu'],
  reset_confirm: ['모든 기록을 지울까요?', 'Erase all progress?', 'すべての記録を消しますか？', '要清除所有記錄嗎？', 'Xóa toàn bộ tiến trình?'],
  reset_done: ['초기화했어요', 'Save reset', '初期化しました', '已重置', 'Đã đặt lại'],
  portal_link: ['게임 포털', 'Game portal', 'ゲームポータル', '遊戲入口', 'Cổng game'],
  collect: ['받기', 'Collect', '受け取る', '領取', 'Nhận'],
  max_lv: ['최대', 'MAX', 'MAX', 'MAX', 'TỐI ĐA'],
  not_enough: ['코인이 부족해요', 'Not enough coins', 'コインが足りません', '金幣不足', 'Không đủ xu'],
  locked: ['잠김', 'Locked', 'ロック', '未解鎖', 'Đã khóa'],
  back: ['뒤로', 'Back', '戻る', '返回', 'Quay lại'],
  ok: ['확인', 'OK', 'OK', '確認', 'OK'],

  // ---------- HUD ----------
  factory_word: ['공장', 'Factory', '工場', '工廠', 'Nhà máy'],
  factory_lv_line: ['공장 Lv {n}', 'Factory Lv {n}', '工場 Lv {n}', '工廠 Lv {n}', 'Nhà máy Lv {n}'],
  tier_word: ['제{n}공장', 'Factory Tier {n}', '第{n}工場', '第{n}工廠', 'Tầng nhà máy {n}'],
  idle_rate: ['자동 생산', 'Auto production', '自動生産', '自動生產', 'Tự động sản xuất'],
  per_sec: ['/초', '/s', '/秒', '/秒', '/giây'],
  combo: ['콤보', 'Combo', 'コンボ', '連擊', 'Chuỗi'],
  fever: ['젤리 피버', 'Jelly Fever', 'ジェリーフィーバー', '果凍狂熱', 'Cuồng nhiệt Jelly'],
  fever_on: ['피버 ON!', 'FEVER ON!', 'フィーバー ON!', '狂熱 ON!', 'CUỒNG NHIỆT ON!'],
  x2: ['가치 2배!', 'VALUE ×2!', '価値2倍！', '價值2倍！', 'Giá trị ×2!'],
  codex: ['도감', 'Codex', '図鑑', '圖鑑', 'Bộ sưu tập'],
  codex_jelly: ['젤리 도감', 'Jelly Codex', 'ゼリー図鑑', '果凍圖鑑', 'Bộ sưu tập Jelly'],
  codex_crew: ['과일토끼 직원', 'Rabbit Crew', 'うさぎ職員', '兔子員工', 'Đội thỏ nhân viên'],
  crew_n: ['직원 {n}/{max}명', 'Crew {n}/{max}', '職人 {n}/{max}人', '員工 {n}/{max}', 'Nhân viên {n}/{max}'],
  total_jelly: ['누적 생산', 'Total produced', '累計生産', '累計生產', 'Tổng sản xuất'],
  merges: ['합체', 'Merges', '合体', '合併', 'Hợp nhất'],
  jackpots: ['왕관 파르페', 'Crown parfaits', '王冠パフェ', '皇冠聖代', 'Parfait vương miện'],
  best_combo: ['최고 콤보', 'Best combo', '最高コンボ', '最高連擊', 'Chuỗi cao nhất'],
  factories_done: ['공장 확장', 'Factory expansions', '工場拡張', '工廠擴張', 'Mở rộng nhà máy'],
  sorting: ['분류', 'Sorted', '分類', '分類', 'Phân loại'],

  // ---------- bottom one-tap dock ----------
  dock_belt: ['벨트 속도', 'Belt Speed', 'ベルト速度', '輸送帶速度', 'Tốc độ băng chuyền'],
  dock_belt_d: ['벨트와 젤리 공급 +6%', 'Belt & jelly flow +6%', 'ベルトと供給 +6%', '輸送帶與果凍流量 +6%', 'Băng chuyền & lượng jelly +6%'],
  dock_staff: ['토끼 직원', 'Rabbit Crew', 'うさぎ職員', '兔子員工', 'Thỏ nhân viên'],
  dock_staff_d: ['자동 포장 +10% · 3레벨마다 직원 +1', 'Auto-pack +10% · +1 crew every 3 Lv', '自動包装 +10%・3Lvごとに+1人', '自動包裝 +10%・每3級+1名', 'Tự đóng gói +10% · mỗi 3 Lv thêm 1 nhân viên'],
  dock_value: ['젤리 가치', 'Jelly Value', 'ゼリー価値', '果凍價值', 'Giá trị jelly'],
  dock_value_d: ['모든 젤리 코인 +12%', 'All jelly coins +12%', '全ゼリーのコイン +12%', '所有果凍金幣 +12%', 'Xu từ mọi jelly +12%'],
  dock_expand: ['공장 확장', 'Expand Factory', '工場拡張', '擴張工廠', 'Mở rộng nhà máy'],
  dock_expand_d: ['새 젤리 공장으로 배경 전환!', 'New factory world & backdrop!', '新しい工場へ背景チェンジ！', '切換新工廠背景！', 'Mở nhà máy mới & đổi nền!'],
  toast_upgrade: ['강화 완료!', 'Upgraded!', '強化完了！', '強化完成！', 'Đã nâng cấp!'],
  toast_expand: ['새 공장 확장 완료!', 'Factory expanded!', '工場を拡張しました！', '工廠擴張完成！', 'Đã mở rộng nhà máy!'],
  toast_crew: ['새 과일토끼 직원 합류!', 'A new rabbit joined the crew!', '新しいうさぎ職人が加入！', '新兔子員工加入！', 'Nhân viên thỏ mới đã tham gia!'],
  toast_max: ['이미 최대 레벨이에요', 'Already at max level', 'すでに最大レベルです', '已達最大等級', 'Đã đạt cấp tối đa'],
  toast_fever: ['젤리 피버! 가치 2배!', 'Jelly Fever! Value ×2!', 'ジェリーフィーバー！価値2倍！', '果凍狂熱！價值2倍！', 'Cuồng nhiệt! Giá trị ×2!'],

  // ---------- remix session banner & Sweet Challenge mini events ----------
  session_open: ['오늘의 매장 오픈! ✨', "Today's Shop Open! ✨", '今日のショップがオープン！✨', '今日店鋪開張！✨', 'Cửa hàng hôm nay mở cửa! ✨'],
  event_gold_rush: ['황금 젤리 러시', 'Golden Jelly Rush', 'ゴールデンゼリーラッシュ', '黃金果凍衝刺', 'Cơn sốt Jelly Vàng'],
  event_gold_rush_d: ['황금 젤리가 쏟아져요!', 'Golden jellies pouring out!', '金のゼリーが続々！', '黃金果凍大量湧出！', 'Jelly vàng ùn ùn xuất hiện!'],
  event_cheer_party: ['과일토끼 응원 파티', 'FruitRabbit Cheer Party', 'フルーツラビット応援パーティ', '水果兔應援派對', 'Tiệc cổ vũ Thỏ Hoa Quả'],
  event_cheer_party_d: ['자동 생산 2배!', 'Auto production ×2!', '自動生産2倍！', '自動生產2倍！', 'Tự động sản xuất ×2!'],
  event_express_order: ['특급 주문 보너스', 'Express Order Bonus', '特急注文ボーナス', '特急訂單獎勵', 'Thưởng đơn hàng hỏa tốc'],
  event_express_order_d: ['분류·합체 가치 2배!', 'Sort & merge value ×2!', '分類・合体の価値2倍！', '分類・合併價值2倍！', 'Giá trị phân loại & hợp nhất ×2!'],

  // ---------- bins / merges ----------
  tier_1: ['Lv1 젤리', 'Lv1 Jelly', 'Lv1 ゼリー', 'Lv1 果凍', 'Lv1 Jelly'],
  tier_2: ['Lv2 젤리 푸딩', 'Lv2 Jelly Pudding', 'Lv2 ゼリープリン', 'Lv2 果凍布丁', 'Lv2 Bánh pudding jelly'],
  tier_3: ['Lv3 왕관 파르페', 'Lv3 Crown Parfait', 'Lv3 王冠パフェ', 'Lv3 皇冠聖代', 'Lv3 Parfait vương miện'],
  merge_label: ['합체!', 'MERGE!', '合体！', '合併！', 'HỢP NHẤT!'],
  jackpot_banner: ['왕관 파르페 완성!', 'CROWN PARFAIT!', '王冠パフェ完成！', '皇冠聖代完成！', 'HOÀN THÀNH PARFAIT!'],
  combo_bonus: ['콤보 보너스!', 'Combo bonus!', 'コンボボーナス！', '連擊獎勵！', 'Thưởng chuỗi!'],

  // ---------- fruits ----------
  fruit_strawberry: ['딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây'],
  fruit_lemon: ['레몬', 'Lemon', 'レモン', '檸檬', 'Chanh'],
  fruit_blueberry: ['블루베리', 'Blueberry', 'ブルーベリー', '藍莓', 'Việt quất'],
  fruit_watermelon: ['수박', 'Watermelon', 'すいか', '西瓜', 'Dưa hấu'],
  fruit_peach: ['복숭아', 'Peach', 'もも', '水蜜桃', 'Đào'],
  fruit_pineapple: ['파인애플', 'Pineapple', 'パイナップル', '鳳梨', 'Dứa'],

  // ---------- special jellies ----------
  special_gold: ['황금 젤리', 'Golden Jelly', '金のゼリー', '黃金果凍', 'Jelly vàng'],
  special_rainbow: ['무지개 젤리', 'Rainbow Jelly', '虹のゼリー', '彩虹果凍', 'Jelly cầu vồng'],
  special_gift: ['기프트 박스', 'Gift Box', 'ギフトボックス', '禮物盒', 'Hộp quà'],

  // ---------- in-play guide ----------
  guide_tap: ['벨트의 젤리를 탭해 같은 과일 항아리에 넣으세요!', 'Tap jelly on the belt to drop it into its fruit jar!', 'ベルトのゼリーをタップして同じフルーツの瓶へ！', '點擊輸送帶上的果凍，放進同種水果的罐子！', 'Chạm jelly trên băng chuyền để thả vào hũ trái cây cùng loại!'],
  guide_drag: ['젤리를 아래 항아리로 끌어다 놔도 돼요', 'You can also drag jelly down to its jar', 'ゼリーを下の瓶へドラッグしてもOK', '也可以把果凍拖到下方罐子', 'Cũng có thể kéo jelly xuống hũ bên dưới'],
  guide_fever: ['피버 타임! 모든 젤리 가치 2배!', 'Fever time! All jelly value ×2!', 'フィーバータイム！全ゼリー価値2倍！', '狂熱時間！所有果凍價值2倍！', 'Thời gian cuồng nhiệt! Mọi jelly ×2 giá trị!'],

  // ---------- 24 sweet factory stages ----------
  stage_1: ['딸기 선샤인 공방', 'Strawberry Sunshine Atelier', 'いちごサンシャイン工房', '草莓陽光工坊', 'Xưởng Nắng Dâu Tây'],
  stage_2: ['레몬 유리온실', 'Lemon Glass Greenhouse', 'レモン硝子温室', '檸檬玻璃溫室', 'Nhà Kính Chanh Vàng'],
  stage_3: ['블루베리 야간 네온 공장', 'Blueberry Midnight Neon Plant', 'ブルーベリー夜間ネオン工場', '藍莓夜間霓虹工廠', 'Nhà Máy Neon Đêm Việt Quất'],
  stage_4: ['수박 트로피칼 팩토리', 'Watermelon Tropical Factory', 'すいかトロピカル工場', '西瓜熱帶工廠', 'Nhà Máy Nhiệt Đới Dưa Hấu'],
  stage_5: ['복숭아 구름 베이커리', 'Peach Cloud Bakery', 'もも雲ベーカリー', '水蜜桃雲朵烘焙坊', 'Tiệm Bánh Mây Đào'],
  stage_6: ['황금 파인애플 왕국', 'Golden Pineapple Kingdom', '黄金パイナップル王国', '黃金鳳梨王國', 'Vương Quốc Dứa Vàng'],
  stage_7: ['체리 캔디 극장', 'Cherry Candy Theater', 'チェリーキャンディ劇場', '櫻桃糖果劇院', 'Nhà Hát Kẹo Anh Đào'],
  stage_8: ['키위 바이오 랩', 'Kiwi Bio Lab', 'キウイ・バイオラボ', '奇異果生醫實驗室', 'Phòng Thí Nghiệm Kiwi'],
  stage_9: ['오렌지 주스 증류소', 'Orange Juice Distillery', 'オレンジジュース蒸留所', '柳橙果汁蒸餾廠', 'Xưởng Chưng Cất Nước Cam'],
  stage_10: ['포도 황혼 셀러', 'Grape Twilight Cellar', 'ぶどう黄昏セラー', '葡萄黃昏酒窖', 'Hầm Rượu Nho Hoàng Hôn'],
  stage_11: ['사과 사이다 양조장', 'Apple Cider Brewery', 'りんごサイダー醸造所', '蘋果蘇打釀造廠', 'Xưởng Nấu Rượu Táo'],
  stage_12: ['망고 선셋 리조트 키친', 'Mango Sunset Resort Kitchen', 'マンゴー夕焼けリゾート', '芒果夕陽度假廚房', 'Bếp Resort Hoàng Hôn Xoài'],
  stage_13: ['자몽 스파클 연구소', 'Grapefruit Sparkle Lab', 'グレープフルーツ・スパークル研究室', '葡萄柚閃耀實驗室', 'Phòng Thí Nghiệm Bưởi Lấp Lánh'],
  stage_14: ['메론 아이스 팰리스', 'Melon Ice Palace', 'メロンアイスパレス', '哈密瓜冰晶宮殿', 'Cung Điện Băng Dưa Lưới'],
  stage_15: ['라임 정글 기계실', 'Lime Jungle Machine Room', 'ライム・ジャングル機械室', '萊姆叢林機房', 'Phòng Máy Rừng Chanh Xanh'],
  stage_16: ['베리 사이버 도크', 'Berry Cyber Dock', 'ベリー・サイバードック', '莓果賽博碼頭', 'Bến Cảng Cyber Quả Mọng'],
  stage_17: ['스노우 체리 천문대', 'Snow Cherry Observatory', 'スノーチェリー天文台', '雪櫻天文台', 'Đài Thiên Văn Anh Đào Tuyết'],
  stage_18: ['카라멜 푸딩 조리실', 'Caramel Pudding Kitchen', 'キャラメルプリンの調理室', '焦糖布丁調理室', 'Bếp Bánh Flan Caramel'],
  stage_19: ['소다팝 탄산 타워', 'Soda Pop Fizz Tower', 'ソーダポップ炭酸タワー', '蘇打氣泡塔', 'Tháp Soda Sủi Bọt'],
  stage_20: ['코튼캔디 드림 랩', 'Cotton Candy Dream Lab', '綿菓子ドリームラボ', '棉花糖夢幻實驗室', 'Phòng Thí Nghiệm Kẹo Bông'],
  stage_21: ['무지개 젤리 성채', 'Rainbow Jelly Citadel', '虹のゼリー城塞', '彩虹果凍城砦', 'Thành Trì Jelly Cầu Vồng'],
  stage_22: ['별빛 젤리 천체공장', 'Starlight Jelly Cosmic Plant', '星明かりゼリー天体工場', '星光果凍天體工廠', 'Nhà Máy Jelly Vũ Trụ Ánh Sao'],
  stage_23: ['황혼의 사탕 정원', 'Dusk Candy Garden', '黄昏のお菓子の庭', '黃昏糖果花園', 'Vườn Kẹo Hoàng Hôn'],
  stage_24: ['결정 젤리 신전', 'Crystal Jelly Sanctuary', '結晶ゼリー神殿', '水晶果凍聖殿', 'Đền Jelly Pha Lê'],

  // ---------- help ----------
  help_title: ['게임 방법', 'How to play', '遊び方', '遊戲說明', 'Cách chơi'],
  help_sub: ['방치형 자동 생산 × 젤리 소팅·합체', 'Idle auto-production × jelly sorting & merging', '放置自動生産 × ゼリー分類・合体', '放置自動生產 × 果凍分類合併', 'Tự động sản xuất × phân loại & hợp nhất jelly'],
  help_1_t: ['1. 벨트의 젤리를 탭해서 분류', '1. Tap jelly on the belt to sort', '1. ベルトのゼリーをタップして分類', '1. 點擊輸送帶果凍分類', '1. Chạm jelly trên băng chuyền để phân loại'],
  help_1_b: ['컨베이어 벨트를 타고 흐르는 젤리를 탭하면 같은 과일 항아리로 날아가 분류됩니다. 젤리를 아래 항아리까지 끌어다 놔도 돼요. 벨트 끝까지 간 젤리는 그냥 지나갑니다.', 'Tap a jelly riding the conveyor belt and it flies into its matching fruit jar. You can also drag it down to the jar. Jelly that reaches the belt end simply passes by.', 'ベルトを流れるゼリーをタップすると同じフルーツの瓶へ飛んで分類されます。下の瓶までドラッグしてもOK。ベルトの端まで行ったゼリーはそのまま流れます。', '點擊輸送帶上的果凍，它會飛進同種水果的罐子分類。也可以拖到下方罐子。走到輸送帶盡頭的果凍會直接流走。', 'Chạm jelly đang chạy trên băng chuyền, nó sẽ bay vào hũ trái cây cùng loại. Cũng có thể kéo xuống hũ. Jelly tới cuối băng chuyền sẽ trôi qua.'],
  help_2_t: ['2. 3개를 모으면 합체!', '2. Collect 3 to merge!', '2. 3個集めて合体！', '2. 集滿3個就合併！', '2. Thu 3 cái để hợp nhất!'],
  help_2_b: ['항아리에 젤리를 3개 넣으면 Lv1 젤리 → Lv2 젤리 푸딩 → Lv3 왕관 파르페로 승급! 왕관 파르페를 3개 모으면 잭팟 코인이 터지고 항아리가 처음부터 다시 시작합니다.', 'Three jellies in a jar merge Lv1 Jelly → Lv2 Jelly Pudding → Lv3 Crown Parfait! Collect three Crown Parfaits for a jackpot coin burst and the jar starts over.', '瓶にゼリーを3個入れると Lv1 ゼリー → Lv2 ゼリープリン → Lv3 王冠パフェへ昇格！王冠パフェを3個集めると大金コインが弾け、瓶は最初からやり直し。', '罐子放滿3個果凍就會升級：Lv1 果凍 → Lv2 果凍布丁 → Lv3 皇冠聖代！集滿3個皇冠聖代會爆出大筆金幣，罐子重新開始。', 'Ba jelly vào hũ sẽ nâng cấp Lv1 Jelly → Lv2 Bánh pudding → Lv3 Parfait vương miện! Thu 3 Parfait vương miện sẽ nổ xu vàng lớn và hũ bắt đầu lại.'],
  help_3_t: ['3. 콤보 · 피버 타임', '3. Combo · Fever time', '3. コンボ・フィーバータイム', '3. 連擊・狂熱時間', '3. Chuỗi · Thời gian cuồng nhiệt'],
  help_3_b: ['연속으로 분류하면 콤보 배수가 오르고 10콤보마다 보너스! 피버 게이지가 가득 차면 7초 동안 모든 젤리 가치가 2배가 되고 무지개 파티클이 폭발합니다. 황금 젤리와 무지개 젤리는 특별한 보너스를 줍니다.', 'Sorting in a row raises your combo multiplier with a bonus every 10 combo! When the Fever gauge fills, every jelly is worth double for 7 seconds with rainbow particles. Golden and rainbow jellies give special bonuses.', '連続で分類するとコンボ倍率が上がり、10コンボごとにボーナス！フィーバーゲージが満タンになると7秒間すべてのゼリー価値が2倍になり、虹のパーティクルが弾けます。金のゼリーと虹のゼリーは特別ボーナス！', '連續分類可提高連擊倍率，每10連擊有獎勵！狂熱量表集滿後7秒內所有果凍價值加倍並爆出彩虹粒子。黃金果凍與彩虹果凍有特別獎勵。', 'Phân loại liên tiếp tăng hệ số chuỗi, mỗi 10 chuỗi có thưởng! Khi đầy thanh cuồng nhiệt, mọi jelly tăng gấp đôi giá trị trong 7 giây cùng hạt cầu vồng. Jelly vàng và cầu vồng cho thưởng đặc biệt.'],
  help_4_t: ['4. 과일토끼 직원의 자동 생산', '4. Rabbit crew auto-production', '4. うさぎ職人の自動生産', '4. 兔子員工自動生產', '4. Đội thỏ tự động sản xuất'],
  help_4_b: ['공장에 배치된 과일토끼 직원들은 가만히 둬도 젤리를 계속 포장해 코인을 만듭니다. "토끼 직원"을 강화하면 더 빨라지고 3레벨마다 새 직원이 합류해 최대 4명이 일합니다.', 'The rabbit crew keeps packing jellies into coins even when you do nothing. Upgrading "Rabbit Crew" speeds them up and adds a new member every 3 levels — up to 4 on duty.', '工場のうさぎ職人たちは放置していても次々にゼリーを梱包してコインを作ります。「うさぎ職員」を強化すると速くなり、3レベルごとに新しい職人が加わり最大4人で働きます。', '工廠裡的兔子員工就算放著不動也會持續包裝果凍賺金幣。強化「兔子員工」會更快，每3級多一名員工，最多4名同時工作。', 'Đội thỏ trong nhà máy vẫn đóng gói jelly liên tục để tạo xu ngay cả khi bạn không làm gì. Nâng cấp "Thỏ nhân viên" để nhanh hơn và mỗi 3 cấp thêm một thành viên, tối đa 4 người.'],
  help_5_t: ['5. 하단 원탭 강화 독', '5. One-tap upgrade dock', '5. 下部ワンタップ強化ドック', '5. 下方一鍵強化欄', '5. Thanh nâng cấp một chạm'],
  help_5_b: ['화면 아래 [벨트 속도] [토끼 직원] [젤리 가치] [공장 확장] 버튼을 누르면 즉시 강화됩니다. 공장 확장은 새 배경과 새 과일 라인, 전체 가치 상승을 가져옵니다(총 24개 공장 무대, 이후 더 높은 등급으로 반복).', 'Tap the bottom buttons — Belt Speed, Rabbit Crew, Jelly Value, Expand Factory — to upgrade instantly. Expanding brings a new backdrop, new fruit line and a global value boost (24 factory worlds, then higher tiers loop).', '画面下の［ベルト速度］［うさぎ職員］［ゼリー価値］［工場拡張］を押すと即強化。工場拡張で新しい背景・新しいフルーツライン・全体価値アップが手に入ります（全24工場、その後は上位ティアで循環）。', '按下方的［輸送帶速度］［兔子員工］［果凍價值］［擴張工廠］即可立即強化。擴張工廠會帶來新背景、新水果產線與全體價值提升（共24座工廠，之後以更高階循環）。', 'Nhấn các nút dưới màn hình — Tốc độ băng chuyền, Thỏ nhân viên, Giá trị jelly, Mở rộng nhà máy — để nâng cấp ngay. Mở rộng đem lại nền mới, dây chuyền trái cây mới và tăng giá trị toàn cục (24 nhà máy, sau đó lặp tầng cao hơn).'],
  help_6_t: ['6. 오프라인 보상 · 도감 · 포토존', '6. Offline rewards · Codex · Photo Zone', '6. オフライン報酬・図鑑・フォトゾーン', '6. 離線獎勵・圖鑑・拍照區', '6. Thưởng offline · Bộ sưu tập · Khu chụp ảnh'],
  help_6_b: ['자리를 비우면 최대 12시간 동안 직원들이 젤리를 만들어 두고, 돌아오면 한 번에 받을 수 있어요. 도감에는 젤리·푸딩·파르페 18종에 황금·무지개 젤리와 기프트 박스까지 21종, 그리고 51종 과일토끼 직원이 기록됩니다. 📷 포토존에서는 누적 생산량으로 해금되는 스티커 21종으로 사진을 꾸밀 수 있어요.', 'While you are away the crew makes jelly for up to 12 hours and you collect it all at once when back. The codex records 21 items — 18 jelly-pudding-parfaits plus golden jelly, rainbow jelly and gift box — and 51 rabbit crew. In the 📷 Photo Zone, dress up photos with 21 stickers unlocked by cumulative production.', '離席中は最大12時間、職人たちがゼリーを作っておき、戻ると一括で受け取れます。図鑑にはゼリー・プリン・パフェ18種に金のゼリー・虹のゼリー・ギフトボックスを加えた21種と、51種のうさぎ職人を記録。📷フォトゾーンでは累計生産で解放されるスタンプ21種で写真を飾れます。', '離開時員工最多會替你生產12小時的果凍，回來一次領取。圖鑑記錄18種果凍・布丁・聖代，加上黃金果凍、彩虹果凍與禮物盒共21種，以及51種兔子員工。📷拍照區可用依累計生產量解鎖的21種貼紙裝飾照片。', 'Khi bạn vắng mặt, đội thỏ làm jelly tối đa 12 giờ và bạn nhận tất cả khi quay lại. Bộ sưu tập ghi 21 mục — 18 jelly-pudding-parfait cùng jelly vàng, jelly cầu vồng và hộp quà — và 51 nhân viên thỏ. Tại 📷 Khu chụp ảnh, trang trí ảnh với 21 nhãn dán mở theo tổng sản xuất.'], 
  help_ok: ['확인', 'Got it', 'わかりました', '知道了', 'Đã hiểu'],
  help_pc: ['PC: 1~4 키로 하단 강화 · 젤리 클릭/드래그', 'PC: keys 1–4 buy dock upgrades · click/drag jelly', 'PC: 1〜4キーで強化 · ゼリーをクリック/ドラッグ', '電腦：1〜4鍵強化 · 點擊或拖曳果凍', 'PC: phím 1–4 nâng cấp · nhấp/kéo jelly'],

  // ---------- photo zone (shared icon & function) ----------
  photoTitle: ['과일토끼 포토존', 'Fruit Rabbit Photo Zone', 'フルーツうさぎ フォトゾーン', '水果兔拍照區', 'Khu chụp ảnh thỏ hoa quả'],
  photoFlip: ['카메라 전환', 'Flip Camera', 'カメラ切替', '切換鏡頭', 'Đổi camera'],
  photoUpload: ['앨범 사진', 'Gallery Photo', '写真を選ぶ', '相簿照片', 'Ảnh trong máy'],
  photoNoCam: ['카메라 권한이 없어 배경으로 촬영합니다 (🖼️ 앨범 가능)', 'Using the backdrop (tap 🖼️ for gallery photo)', '背景で撮影中（🖼️で写真を選択）', '使用背景拍攝（🖼️可選相簿照片）', 'Đang dùng phông nền (chạm 🖼️ để chọn ảnh)'],
  photoTabRabbits: ['과일토끼 스티커', 'Fruit Rabbit Stickers', 'うさぎスタンプ', '水果兔貼紙', 'Nhãn dán thỏ hoa quả'],
  photoStickerLocked: ['누적 생산 {n}개 달성 시 해금됩니다!', 'Unlocks at {n} total production!', '累計生産 {n}個 で開放！', '累計生產 {n} 個解鎖！', 'Mở khi đạt tổng sản xuất {n}!'],
  photoClear: ['비우기', 'Clear', 'クリア', '清空', 'Xóa hết'],
  photoCapture: ['사진 찍기', 'Take Photo', '撮影', '拍照', 'Chụp ảnh'],
  photoRetake: ['다시 찍기', 'Retake', 'やり直し', '重拍', 'Chụp lại'],
  photoSave: ['사진 저장', 'Save Photo', '保存', '保存照片', 'Lưu ảnh'],

  // ---------- photo zone sticker gifts ----------
  stickerGift: ['스티커 선물!', 'Sticker Gift!', 'スタンププレゼント！', '貼紙禮物！', 'Quà tặng nhãn dán!'],
  stickerGiftSub: ['누적 생산 {n}개 달성!', 'Total production {n} reached!', '累計生産 {n}個 達成！', '累計生產 {n} 個達成！', 'Đạt tổng sản xuất {n}!'],
  stickerGiftHint: ['포토존에서 바로 쓸 수 있어요', 'Ready to use in the Photo Zone', 'フォトゾーンですぐ使えます', '現在可在拍照區使用', 'Dùng ngay trong Khu chụp ảnh'],
  stickerGiftOk: ['확인', 'OK', 'OK', '確認', 'OK'],
  stickerProgressInfo: ['누적 생산마다 스티커 선물 1개', 'One sticker gift per production milestone', '累計生産ごとにスタンプ1個', '每達成累計生產量送一張貼紙', 'Mỗi mốc sản xuất tặng một nhãn dán'],
  stickerNext: ['다음 {n}개 (앞으로 {d}개)', 'Next {n} ({d} to go)', '次は {n}個（あと {d}個）', '下一張 {n} 個（還差 {d} 個）', 'Tiếp {n} (còn {d})'],
  stickerAllUnlocked: ['모든 스티커를 모았어요!', 'All stickers collected!', 'すべてのスタンプを集めました！', '已收集全部貼紙！', 'Đã sưu tầm đủ nhãn dán!'],
  stickerLockHint: ['누적 생산 {n}개에서 열려요 · {d}개 남았어요', 'Unlocks at {n} total production · {d} to go', '累計生産 {n}個 で開放 · あと {d}個', '累計生產 {n} 個解鎖 · 還差 {d} 個', 'Mở ở {n} tổng sản xuất · còn {d}'],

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

  // ---------- codex ----------
  codex_title: ['젤리 도감', 'Jelly Codex', 'ゼリー図鑑', '果凍圖鑑', 'Bộ sưu tập Jelly'],
  codex_jelly_sec: ['젤리 · 푸딩 · 파르페', 'Jelly · Pudding · Parfait', 'ゼリー・プリン・パフェ', '果凍・布丁・聖代', 'Jelly · Pudding · Parfait'],
  codex_jelly_progress: ['{n} / 21 종', '{n} / 21 items', '{n} / 21 種', '{n} / 21 種', '{n} / 21 loại'],
  codex_crew_sec: ['과일토끼 직원 도감', 'Rabbit Crew Roster', 'うさぎ職人名簿', '兔子員工名冊', 'Danh sách thỏ nhân viên'],
  codex_crew_progress: ['{n} / 51 명', '{n} / 51 rabbits', '{n} / 51 人', '{n} / 51 名', '{n} / 51 chú'],
  codex_locked: ['아직 만나지 못했어요', 'Not discovered yet', 'まだ出会っていません', '尚未遇見', 'Chưa gặp gỡ'],
  codex_stats: ['공장 기록', 'Factory Records', '工場記録', '工廠紀錄', 'Thành tích nhà máy'],
  codex_crew_hint: ['공장을 확장하면 새 과일토끼 직원이 합류합니다', 'Expand the factory to meet new rabbit crew', '工場を拡張すると新しいうさぎ職人が加入', '擴張工廠會有新兔子員工加入', 'Mở rộng nhà máy để gặp nhân viên thỏ mới'],
  codex_jelly_hint: ['항아리에서 합체하면 새로운 젤리가 도감에 기록됩니다', 'Merge in the jars to record new jellies', '瓶の中で合体すると新しいゼリーが図鑑に登録', '在罐子裡合併會記錄新果凍', 'Hợp nhất trong hũ để ghi loại jelly mới'],
  codex_discovered: ['발견!', 'Discovered!', '発見！', '發現！', 'Đã khám phá!'],

  // ---------- offline ----------
  offline_title: ['자리를 비운 사이…', 'While you were away…', '留守中に…', '不在的時候…', 'Trong lúc bạn vắng mặt…'],
  offline_sub: ['과일토끼 직원들이 젤리를 만들어 뒀어요!', 'The rabbit crew kept making jelly!', 'うさぎ職人たちがゼリーを作っておきました！', '兔子員工一直在做果凍！', 'Đội thỏ đã làm jelly trong lúc bạn vắng!'],
  offline_rate: ['자동 생산 {n}/초 · 최대 12시간', 'Auto production {n}/s · up to 12h', '自動生産 {n}/秒・最大12時間', '自動生產 {n}/秒・最多12小時', 'Tự động {n}/giây · tối đa 12 giờ'],
  offline_time: ['{h}시간 {m}분 동안', 'for {h}h {m}m', '{h}時間{m}分', '經過 {h}小時{m}分', 'trong {h}h {m}m'],
  offline_ok: ['받기', 'Collect', '受け取る', '領取', 'Nhận'],
  offline_idle_off: ['아직 직원이 없어요', 'No crew yet', 'まだ職人がいません', '還沒有員工', 'Chưa có nhân viên'],

  // ---------- toasts / misc ----------
  toast_sticker: ['스티커 선물 도착!', 'A sticker gift arrived!', 'スタンププレゼント！', '貼紙禮物到了！', 'Quà nhãn dán đã tới!'],
  toast_discover: ['도감에 추가!', 'Added to codex!', '図鑑に追加！', '已加入圖鑑！', 'Đã thêm vào bộ sưu tập!'],
  toast_saved: ['저장했어요', 'Saved', '保存しました', '已保存', 'Đã lưu'],
  speed_word: ['속도', 'Speed', '速度', '速度', 'Tốc độ'],
  best_word: ['최고', 'Best', '最高', '最高', 'Cao nhất'],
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
