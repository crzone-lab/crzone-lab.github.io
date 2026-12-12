// FruitRabbit: Sky Angel — 5 languages (ko · en · ja · zh-TW · vi)
// Every string is [ko, en, ja, zh-TW, vi]. No Korean is left in other modes.
export const LOCALES = ['ko', 'en', 'ja', 'zh-TW', 'vi'];
export const LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', vi: 'Tiếng Việt' };

const LANG_ALIAS = { th: 'vi', tw: 'zh-TW', 'zh-tw': 'zh-TW', zh: 'zh-TW', kr: 'ko', vn: 'vi' };
export function normLang(code) { const c = String(code || ''); return LANG_ALIAS[c] || c; }

const T = {
  app_title: ['과일토끼 스카이 엔젤', 'FruitRabbit: Sky Angel', 'フルーツうさぎ スカイエンジェル', '水果兔 天空天使', 'Thỏ Hoa Quả: Thiên Thần Bầu Trời'],
  subtitle: ['날개를 펼쳐 하늘로! 과일을 받으며 구름 정원을 키우세요', 'Spread your wings! Catch falling fruit and grow your cloud garden', '翼を広げて空へ！果物を受け取り、雲の庭を育てよう', '展開翅膀飛向天空！接住水果，培育雲朵花園', 'Dang rộng đôi cánh bay lên trời! Hứng hoa quả và nuôi khu vườn trên mây'],
  tap_start: ['화면을 눌러 시작', 'Tap to start', 'タップしてスタート', '點擊開始', 'Chạm để bắt đầu'],
  title_meta: ['51종 과일토끼 · 4개 하늘 구역 · 방치형 구름 정원', '51 rabbits · 4 sky zones · idle cloud garden', '51種のうさぎ・4つの空域・放置型 雲の庭', '51種兔子・4個天空區域・放置雲朵花園', '51 chú thỏ · 4 vùng trời · vườn mây treo máy'],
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
  reset_done: ['초기화했어요', 'Save reset', '初期化しました', '已重置', 'đã đặt lại'],
  paused: ['일시정지', 'Paused', '一時停止', '暫停', 'Tạm dừng'],
  resume: ['계속하기', 'Resume', '再開', '繼續', 'Tiếp tục'],
  retry: ['다시 도전', 'Try again', 'もう一度', '再挑戰', 'Thử lại'],
  to_home: ['정원으로', 'To garden', '庭へ', '回花園', 'Về vườn'],
  portal_link: ['게임 포털', 'Game portal', 'ゲームポータル', '遊戲入口', 'Cổng game'],

  // ---------- zones ----------
  zone_1: ['푸른 하늘', 'Blue Sky', '青空', '藍天', 'Bầu trời xanh'],
  zone_2: ['노을 구름', 'Sunset Clouds', '夕焼け雲', '晚霞雲海', 'Mây hoàng hôn'],
  zone_3: ['별빛 밤하늘', 'Starlight Night', '星降る夜空', '星光夜空', 'Đêm sao'],
  zone_4: ['무지개 천국', 'Rainbow Heaven', '虹の楽園', '彩虹天堂', 'Thiên đường cầu vồng'],

  // ---------- fruits ----------
  fruit_strawberry: ['딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây'],
  fruit_lemon: ['레몬', 'Lemon', 'レモン', '檸檬', 'Chanh'],
  fruit_watermelon: ['수박', 'Watermelon', 'すいか', '西瓜', 'Dưa hấu'],
  fruit_blueberry: ['블루베리', 'Blueberry', 'ブルーベリー', '藍莓', 'Việt quất'],
  fruit_peach: ['복숭아', 'Peach', 'もも', '水蜜桃', 'Đào'],
  fruit_goldapple: ['황금사과', 'Golden apple', '黄金りんご', '黃金蘋果', 'Táo vàng'],
  fruit_kiwi: ['키위', 'Kiwi', 'キウイ', '奇異果', 'Kiwi'],

  // ---------- obstacles ----------
  obs_thundercloud: ['천둥구름', 'Thundercloud', '雷雲', '雷雲', 'Mây sấm'],
  obs_cloudthorn: ['가시구름', 'Cloudthorn', '棘雲', '尖刺雲', 'Mây gai'],
  obs_windgust: ['돌풍', 'Wind gust', '突風', '狂風', 'Gió lốc'],
  obs_stormbird: ['폭풍새', 'Storm bird', '嵐鳥', '風暴鳥', 'Chim bão'],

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
  upg_wing_d: ['좌우 이동 속도 +6%', 'Move speed +6%', '左右移動速度 +6%', '左右移動速度 +6%', 'Tốc độ di chuyển +6%'],
  upg_magnet: ['과일 자석', 'Fruit Magnet', '果物マグネット', '水果磁鐵', 'Nam châm hoa quả'],
  upg_magnet_d: ['과일 끌어당김 범위 +8%', 'Fruit attract range +8%', '果物を引き寄せる範囲 +8%', '吸引水果範圍 +8%', 'Phạm vi hút hoa quả +8%'],
  upg_hearts: ['여분 하트', 'Extra Hearts', '予備ハート', '備用愛心', 'Tim dự phòng'],
  upg_hearts_d: ['시작 하트 3레벨마다 +1', '+1 starting heart every 3 levels', '3レベルごとに開始ハート +1', '每3級起始愛心 +1', 'Mỗi 3 cấp thêm 1 tim'],
  upg_fever: ['피버 지속', 'Fever Duration', 'フィーバー時間', '狂熱時間', 'Thời gian cuồng nhiệt'],
  upg_fever_d: ['엔젤 피버 +0.5초', 'Angel Fever +0.5s', 'エンジェルフィーバー +0.5秒', '天使狂熱 +0.5秒', 'Cuồng nhiệt +0.5 giây'],
  upg_gold: ['골드 배율', 'Gold Multiplier', 'ゴールド倍率', '金幣倍率', 'Hệ số vàng'],
  upg_gold_d: ['골드·방치 수익 +10%', 'Gold & offline income +10%', 'ゴールド・放置収入 +10%', '金幣與放置收益 +10%', 'Vàng và thu nhập treo máy +10%'],

  // ---------- home ----------
  sanctuary_pending: ['쌓인 구름 수익', 'Saved cloud income', '貯まった雲の収入', '累積雲朵收益', 'Thu nhập mây tích lũy'],
  per_hour: ['시간당', 'per hour', '1時間あたり', '每小時', 'mỗi giờ'],
  offline_cap: ['최대 12시간', 'up to 12 hours', '最大12時間', '最多12小時', 'tối đa 12 giờ'],
  runs_word: ['비행', 'Flights', '飛行', '飛行', 'Chuyến bay'],
  fruits_word: ['과일', 'Fruits', '果物', '水果', 'Hoa quả'],
  howto_1: ['화면을 좌우로 밀어 날아오르세요', 'Slide left and right to fly', '左右にスライドして飛ぼう', '左右滑動控制飛行', 'Vuốt trái phải để bay'],
  howto_2: ['위에서 떨어지는 과일을 받으세요', 'Catch the fruit falling from above', '上から落ちる果物を受けよう', '接住上方掉落的水果', 'Hứng hoa quả rơi từ trên xuống'],
  howto_3: ['양옆에서 오는 장애물을 피하세요', 'Dodge obstacles from both sides', '左右から来る障害物を避けよう', '閃避左右兩側的障礙', 'Tránh chướng ngại từ hai bên'],
  howto_4: ['피버 100%면 무적!', 'At 100% Fever you are invincible!', 'フィーバー100%で無敵！', '狂熱100%即無敵！', 'Cuồng nhiệt 100% là bất tử!'],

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
  zone_arrive: ['구역 도착', 'Zone reached', 'エリア到達', '抵達區域', 'Đã tới vùng'],
  guide_steer: ['좌우로 밀어 조종하세요', 'Slide left and right to steer', '左右にスライドして操作', '左右滑動操控', 'Vuốt trái phải để điều khiển'],
  guide_catch: ['떨어지는 과일을 받아 피버를 채우세요', 'Catch fruit to fill the Fever gauge', '果物を取ってフィーバーを貯めよう', '接水果累積狂熱值', 'Hứng hoa quả để nạp cuồng nhiệt'],
  guide_dodge: ['양옆 장애물을 조심하세요!', 'Watch out for obstacles from both sides!', '左右の障害物に注意！', '小心兩側的障礙！', 'Cẩn thận chướng ngại hai bên!'],
  time_left: ['남은 시간', 'Time left', '残り時間', '剩餘時間', 'Thời gian'],

  // ---------- result ----------
  result_done: ['하늘 끝까지!', 'Reached the sky!', '空の果てまで！', '抵達天空盡頭！', 'Đã tới tận trời!'],
  result_fail: ['날개가 지쳤어요', 'Your wings gave out', '翼が疲れてしまった', '翅膀累了', 'Đôi cánh đã mệt'],
  reached_alt: ['도달 고도', 'Altitude', '到達高度', '到達高度', 'Độ cao đạt được'],
  fruits_caught: ['받은 과일', 'Fruit caught', '受け取った果物', '接住水果', 'Hoa quả đã hứng'],
  gold_earned: ['획득 골드', 'Gold earned', '獲得ゴールド', '獲得金幣', 'Vàng nhận được'],
  new_best: ['신기록!', 'New best!', '新記録！', '新紀錄！', 'Kỷ lục mới!'],
  best_label: ['최고', 'Best', '最高', '最高', 'Cao nhất'],
  double_reward: ['보상 2배', 'Double reward', '報酬2倍', '獎勵加倍', 'Thưởng x2'],
  no_ads: ['웹에서는 광고를 볼 수 없어요', 'No ads on the web', 'ウェブでは広告が見られません', '網頁版無法觀看廣告', 'Bản web không có quảng cáo'],

  // ---------- help ----------
  help_title: ['게임 방법', 'How to play', '遊び方', '遊戲說明', 'Cách chơi'],
  help_sub: ['10초면 충분해요', 'It takes 10 seconds', '10秒でわかります', '10秒就懂', 'Chỉ 10 giây'],
  help_1_t: ['1. 좌우로 날기', '1. Fly left & right', '1. 左右に飛ぶ', '1. 左右飛行', '1. Bay trái phải'],
  help_1_b: ['화면을 좌우로 밀면 과일토끼가 부드럽게 따라옵니다. 하늘은 저절로 올라가요.', 'Slide left or right and the angel rabbit follows smoothly. You climb automatically.', '画面を左右にスライドすると、うさぎがなめらかに動きます。高度は自動で上がります。', '左右滑動畫面，天使兔會平滑跟隨，高度自動上升。', 'Vuốt trái phải, thỏ thiên thần sẽ đi theo mượt mà. Độ cao tự động tăng.'],
  help_2_t: ['2. 과일 받기', '2. Catch fruit', '2. 果物を取る', '2. 接水果', '2. Hứng hoa quả'],
  help_2_b: ['위에서 떨어지는 과일을 받으면 골드·콤보·피버가 쌓이고 고도가 올라갑니다. 황금사과는 특별해요!', 'Catching falling fruit gives gold, combo and Fever, and lifts you higher. Golden apples are special!', '上から落ちる果物を取るとゴールド・コンボ・フィーバーが貯まり、高度も上がります。黄金りんごは特別！', '接住上方掉落的水果可獲得金幣、連擊與狂熱，還會提升高度。黃金蘋果很特別！', 'Hứng hoa quả rơi sẽ nhận vàng, chuỗi và cuồng nhiệt, đồng thời bay cao hơn. Táo vàng rất đặc biệt!'],
  help_3_t: ['3. 양옆 장애물 피하기', '3. Dodge side obstacles', '3. 左右の障害物を避ける', '3. 閃避兩側障礙', '3. Tránh chướng ngại'],
  help_3_b: ['천둥구름·가시구름·돌풍·폭풍새가 양옆에서 날아옵니다. 화면 가장자리 경고를 보고 미리 피하세요.', 'Thunderclouds, cloudthorns, wind gusts and storm birds fly in from both sides. Watch the edge warnings and dodge early.', '雷雲・棘雲・突風・嵐鳥が左右から飛んできます。画面端の警告を見て早めに避けましょう。', '雷雲、尖刺雲、狂風與風暴鳥會從兩側飛來。看清邊緣警告，提早閃避。', 'Mây sấm, mây gai, gió lốc và chim bão bay tới từ hai bên. Nhìn cảnh báo ở mép màn hình mà né sớm.'],
  help_4_t: ['4. 엔젤 피버', '4. Angel Fever', '4. エンジェルフィーバー', '4. 天使狂熱', '4. Cuồng nhiệt'],
  help_4_b: ['피버가 100%가 되면 5초간 황금 날개로 무적! 장애물을 부수고 과일을 끌어당깁니다.', 'At 100% Fever you turn invincible for 5 seconds with golden wings: smash obstacles and pull in fruit.', 'フィーバー100%で5秒間、黄金の翼で無敵！障害物を壊し、果物を引き寄せます。', '狂熱達100%時，5秒內以黃金翅膀無敵！撞碎障礙並吸引水果。', 'Khi cuồng nhiệt đạt 100%, bạn bất tử 5 giây với đôi cánh vàng: phá chướng ngại và hút hoa quả.'],
  help_5_t: ['5. 구름 정원', '5. Cloud Garden', '5. 雲の庭', '5. 雲朵花園', '5. Vườn mây'],
  help_5_b: ['번 골드로 시설을 올리고 과일토끼 도우미를 배치하세요. 자리를 비운 동안에도 최대 12시간 수익이 쌓입니다.', 'Upgrade facilities with gold and assign rabbit helpers. Income builds for up to 12 hours while you are away.', 'ゴールドで施設を強化し、うさぎのお手伝いを配置しましょう。留守中も最大12時間分たまります。', '用金幣升級設施並指派兔兔幫手。離開時最多可累積12小時收益。', 'Nâng cấp cơ sở bằng vàng và bố trí trợ thủ thỏ. Thu nhập tích lũy tối đa 12 giờ khi bạn vắng nhà.'],
  help_ok: ['확인', 'Got it', 'わかりました', '知道了', 'Đã hiểu'],
  help_pc: ['PC: ←→ 이동 · Space 일시정지', 'PC: ←→ move · Space pause', 'PC: ←→ 移動 · Space 一時停止', '電腦：←→ 移動 · Space 暫停', 'PC: ←→ di chuyển · Space tạm dừng'],

  // ---------- photo zone ----------
  photoTitle: ['과일토끼 포토존', 'Fruit Rabbit Photo Zone', 'フルーツうさぎ フォトゾーン', '水果兔拍照區', 'Khu chụp ảnh thỏ hoa quả'],
  photoFlip: ['카메라 전환', 'Flip Camera', 'カメラ切替', '切換鏡頭', 'Đổi camera'],
  photoUpload: ['앨범 사진', 'Gallery Photo', '写真を選ぶ', '相簿照片', 'Ảnh trong máy'],
  photoNoCam: ['카메라 권한이 없어 하늘 배경으로 촬영합니다 (🖼️ 앨범 가능)', 'Using the sky backdrop (tap 🖼️ for gallery photo)', '空の背景で撮影中（🖼️で写真を選択）', '使用天空背景拍攝（🖼️可選相簿照片）', 'Đang dùng phông bầu trời (chạm 🖼️ để chọn ảnh)'],
  photoTabRabbits: ['과일토끼 스티커', 'Fruit Rabbit Stickers', 'うさぎスタンプ', '水果兔貼紙', 'Nhãn dán thỏ hoa quả'],
  photoStickerLocked: ['누적 골드 {n} 달성 시 해금됩니다!', 'Unlocks at {n} total gold!', '累計ゴールド {n} で開放！', '累計金幣達 {n} 解鎖！', 'Mở khóa khi đạt {n} vàng tích lũy!'],
  photoClear: ['비우기', 'Clear', 'クリア', '清空', 'Xóa hết'],
  photoCapture: ['사진 찍기', 'Take Photo', '撮影', '拍照', 'Chụp ảnh'],
  photoRetake: ['다시 찍기', 'Retake', 'やり直し', '重拍', 'Chụp lại'],
  photoSave: ['사진 저장', 'Save Photo', '保存', '保存照片', 'Lưu ảnh'],

  // ---------- toasts ----------
  toast_fever: ['엔젤 피버! 무적 5초!', 'Angel Fever! 5s invincible!', 'エンジェルフィーバー！5秒無敵！', '天使狂熱！5秒無敵！', 'Cuồng nhiệt! Bất tử 5 giây!'],
  toast_zone: ['새 구역에 도착했어요!', 'A new sky zone!', '新しいエリアに到着！', '抵達新區域！', 'Đã tới vùng trời mới!'],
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
  return function t(key) {
    if (ex[key] != null) return ex[key];
    if (EXTRA.en[key] != null) return EXTRA.en[key];
    return key;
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
