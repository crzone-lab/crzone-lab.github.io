// FruitRabbit: Orbit Survivor — 5 languages (ko · en · ja · zh-TW · vi)
// Base 38 keys come from data/orbit_data.json; UI extras are defined below as [ko, en, ja, zh-TW, vi].
import { DATA } from './data.js?v=1028';

export const LOCALES = ['ko', 'en', 'ja', 'zh-TW', 'vi'];
// older saves may still hold a retired code
const LANG_ALIAS = { th: 'vi', tw: 'zh-TW', 'zh-tw': 'zh-TW', zh: 'zh-TW', kr: 'ko', vn: 'vi' };
export function normLang(code) { const c = String(code || ''); return LANG_ALIAS[c] || c; }
export const LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', vi: 'Tiếng Việt' };

const XT = {
  subtitle: ['궤도를 돌리고 조여서 벌레를 갈아 버리세요', 'Spin & squeeze the orbit to shred the swarm', '軌道を回して縮め、虫を倒そう', '旋轉並收緊軌道，碾碎蟲群', 'Xoay và bóp quỹ đạo để nghiền nát lũ côn trùng'],
  tap_start: ['화면을 눌러 시작', 'Tap to start', 'タップしてスタート', '點擊開始', 'Chạm để bắt đầu'],
  coins: ['과즙 코인', 'Juice coins', 'ジュースコイン', '果汁金幣', 'Xu nước ép'],
  gems: ['보석', 'Gems', 'ジェム', '寶石', 'Ngọc'],
  play: ['출발', 'Play', 'スタート', '開始', 'Bắt đầu'],
  stages: ['스테이지', 'Stages', 'ステージ', '關卡', 'Màn chơi'],
  codex: ['도감', 'Codex', '図鑑', '圖鑑', 'Bộ sưu tập'],
  shop: ['상점', 'Shop', 'ショップ', '商店', 'Cửa hàng'],
  farm: ['주스 농장', 'Juice Farm', 'ジュース農園', '果汁農場', 'Nông trại nước ép'],
  settings: ['설정', 'Settings', '設定', '設定', 'Cài đặt'],
  best_score: ['최고 점수', 'Best score', '最高スコア', '最高分', 'Điểm cao nhất'],
  cleared_n: ['클리어', 'Cleared', 'クリア', '通關', 'Đã qua'],
  next_stage: ['다음 스테이지', 'Next stage', '次のステージ', '下一關', 'Màn tiếp theo'],
  locked: ['잠김', 'Locked', 'ロック', '未解鎖', 'Đã khóa'],
  boss: ['보스', 'Boss', 'ボス', '首領', 'Trùm'],
  infinity: ['오빗 인피니티', 'Orbit Infinity', 'オービット・インフィニティ', '無限軌道', 'Quỹ đạo vô tận'],
  infinity_locked: ['10-10 클리어 후 개방', 'Clear 10-10 to unlock', '10-10クリアで解放', '通關10-10後解鎖', 'Qua màn 10-10 để mở khóa'],
  select_stage: ['스테이지 선택', 'Select stage', 'ステージ選択', '選擇關卡', 'Chọn màn chơi'],
  chapter: ['지점', 'Chapter', 'チャプター', '區域', 'Chương'],
  stage_word: ['스테이지', 'Stage', 'ステージ', '關卡', 'Màn'],
  cards_title: ['강화 선택', 'Choose an upgrade', '強化を選択', '選擇強化', 'Chọn nâng cấp'],
  cards_sub: ['카드 1장을 골라 이번 판을 바꾸세요', 'Pick one card to shape this run', 'カードを1枚選んでこのプレイを変えよう', '選一張卡改變這回合', 'Chọn 1 thẻ để thay đổi lượt chơi này'],
  reroll_free: ['무료 다시 뽑기', 'Free reroll', '無料で引き直す', '免費重抽', 'Đổi miễn phí'],
  reroll_ad: ['광고 다시 뽑기', 'Ad reroll', '広告で引き直す', '看廣告重抽', 'Đổi bằng quảng cáo'],
  skip: ['건너뛰기', 'Skip', 'スキップ', '跳過', 'Bỏ qua'],
  choose: ['선택', 'Pick', '選択', '選擇', 'Chọn'],
  result_clear: ['클리어!', 'Stage clear!', 'クリア！', '通關！', 'Qua màn!'],
  result_fail: ['믹서가 넘쳤어요', 'The mixer overflowed', 'ミキサーがあふれた', '攪拌機溢出了', 'Máy xay tràn mất rồi'],
  stars: ['별', 'Stars', '星', '星星', 'Sao'],
  coins_earned: ['과즙 코인', 'Juice coins', 'ジュースコイン', '果汁金幣', 'Xu nước ép'],
  gems_earned: ['보석', 'Gems', 'ジェム', '寶石', 'Ngọc'],
  result_gems: ['보석', 'Gems', 'ジェム', '寶石', 'Ngọc'],
  next: ['다음', 'Next', '次へ', '下一關', 'Tiếp'],
  retry: ['다시', 'Retry', 'もう一度', '重試', 'Thử lại'],
  to_home: ['농장으로', 'To farm', '農園へ', '回農場', 'Về nông trại'],
  new_best: ['신기록!', 'New best!', '新記録！', '新紀錄！', 'Kỷ lục mới!'],
  codex_title: ['과일토끼 도감', 'Fruit Rabbit Codex', 'フルーツラビット図鑑', '水果兔圖鑑', 'Bộ sưu tập thỏ hoa quả'],
  codex_sub: ['51종 · 5계열 · 모을수록 강해집니다', '51 rabbits · 5 families · collect to grow', '51種・5系統・集めるほど強くなる', '51種・5系・收集越多越強', '51 chú · 5 hệ · sưu tầm càng nhiều càng mạnh'],
  family_word: ['계열', 'Family', '系統', '系別', 'Hệ'],
  unlock: ['해금', 'Unlock', '解放', '解鎖', 'Mở khóa'],
  unlock_cost: ['해금 비용', 'Unlock cost', '解放コスト', '解鎖費用', 'Phí mở khóa'],
  unlocked_toast: ['도감에 추가!', 'Added to codex!', '図鑑に追加！', '已加入圖鑑！', 'Đã thêm vào bộ sưu tập!'],
  not_enough: ['코인이 부족해요', 'Not enough coins', 'コインが足りません', '金幣不足', 'Không đủ xu'],
  farm_title: ['방치형 주스 농장', 'Idle Juice Farm', '放置ジュース農園', '放置果汁農場', 'Nông trại nước ép treo máy'],
  farm_per_hour: ['시간당', 'Per hour', '1時間あたり', '每小時', 'Mỗi giờ'],
  farm_pending: ['쌓인 과즙', 'Pending juice', '貯まったジュース', '累積果汁', 'Nước ép tích lũy'],
  farm_cap: ['최대 8시간', 'Up to 8 hours', '最大8時間', '最多8小時', 'Tối đa 8 giờ'],
  collect: ['수령', 'Collect', '受け取る', '領取', 'Nhận'],
  collected: ['수령 완료!', 'Collected!', '受け取り完了！', '領取完成！', 'Đã nhận!'],
  collect_soon: ['10분 뒤에 받을 수 있어요', 'Come back in 10 minutes', '10分後に受け取れます', '10分鐘後可領取', 'Quay lại sau 10 phút'],
  upgrades_title: ['영구 업그레이드', 'Permanent upgrades', '永久アップグレード', '永久升級', 'Nâng cấp vĩnh viễn'],
  lv: ['Lv', 'Lv', 'Lv', 'Lv', 'Lv'],
  cost: ['비용', 'Cost', 'コスト', '費用', 'Giá'],
  max_lv: ['최대', 'MAX', 'MAX', 'MAX', 'MAX'],
  upg_core: ['믹서 코어', 'Mixer Core', 'ミキサーコア', '攪拌核心', 'Lõi máy xay'],
  upg_spin: ['기본 공전', 'Base Spin', '基本回転', '基礎旋轉', 'Tốc xoay cơ bản'],
  upg_slots: ['시작 슬롯', 'Start Slots', '開始スロット', '起始欄位', 'Ô xuất phát'],
  upg_idle: ['방치 수익', 'Idle Income', '放置収入', '放置收益', 'Thu nhập treo máy'],
  upg_core_d: ['코어 최대 체력 +10', 'Core max HP +10', 'コア最大HP +10', '核心最大生命 +10', 'HP tối đa của lõi +10'],
  upg_spin_d: ['기본 각속도 +4%', 'Base spin +4%', '基本回転 +4%', '基礎旋轉 +4%', 'Tốc xoay cơ bản +4%'],
  upg_slots_d: ['3·6·9레벨에 위성 +1', 'Satellite +1 at Lv 3/6/9', 'Lv3・6・9で衛星 +1', 'Lv3/6/9 衛星 +1', 'Thêm 1 vệ tinh ở Lv 3/6/9'],
  upg_idle_d: ['농장 시간당 수익 +12%', 'Farm income +12%', '農園収入 +12%', '農場收益 +12%', 'Thu nhập nông trại +12%'],
  shop_title: ['상점', 'Shop', 'ショップ', '商店', 'Cửa hàng'],
  shop_sub: ['웹 데모에서는 결제가 열리지 않습니다', 'Purchases are closed in the web demo', 'ウェブデモでは購入できません', '網頁版不開放購買', 'Bản web chưa mở thanh toán'],
  buy: ['구매', 'Buy', '購入', '購買', 'Mua'],
  owned: ['보유 중', 'Owned', '所持済み', '已擁有', 'Đã có'],
  web_only: ['웹에서는 구매할 수 없어요', 'Not available on the web', 'ウェブでは購入できません', '網頁版無法購買', 'Không thể mua trên bản web'],
  settings_title: ['설정', 'Settings', '設定', '設定', 'Cài đặt'],
  sound: ['소리', 'Sound', 'サウンド', '音效', 'Âm thanh'],
  haptics: ['진동', 'Haptics', '振動', '震動', 'Rung'],
  language: ['언어', 'Language', '言語', '語言', 'Ngôn ngữ'],
  reset: ['초기화', 'Reset save', 'リセット', '重置', 'Đặt lại'],
  reset_confirm: ['정말 초기화할까요?', 'Reset all progress?', '本当にリセットしますか？', '確定要重置嗎？', 'Đặt lại toàn bộ tiến trình?'],
  reset_done: ['초기화 완료', 'Save reset', 'リセット完了', '已重置', 'Đã đặt lại'],
  close: ['닫기', 'Close', '閉じる', '關閉', 'Đóng'],
  tray_title: ['위성 투입', 'Insert satellite', '衛星投入', '投入衛星', 'Thả vệ tinh'],
  insert_cost: ['비용', 'Cost', 'コスト', '費用', 'Giá'],
  slots_full: ['슬롯이 가득 찼어요', 'Slots are full', 'スロットが一杯です', '欄位已滿', 'Ô đã đầy'],
  vortex_wait: ['회오리 충전 중', 'Vortex charging', 'ボルテックス充填中', '漩渦充能中', 'Vòng xoáy đang nạp'],
  vortex_ready: ['회오리 준비!', 'Vortex ready!', 'ボルテックス準備！', '漩渦就緒！', 'Vòng xoáy sẵn sàng!'],
  guide_spin: ['좌우로 문질러 더 빠르게!', 'Swipe left/right to spin faster!', '左右にスワイプで加速！', '左右滑動加速！', 'Vuốt trái phải để xoay nhanh hơn!'],
  guide_squeeze: ['아래로 밀어 궤도를 조이면 합체!', 'Pull down to squeeze & merge!', '下に引いて軌道を縮めると合体！', '向下拉收緊軌道就會合體！', 'Kéo xuống bóp quỹ đạo là hợp thể!'],
  guide_merge: ['같은 과일끼리 부딪히면 진화!', 'Identical fruits collide and evolve!', '同じ果物がぶつかると進化！', '相同水果相撞就會進化！', 'Cùng loại hoa quả va nhau sẽ tiến hóa!'],
  guide_tap: ['화면을 드래그해 궤도를 돌리세요', 'Drag anywhere to spin the orbit', '画面をドラッグして軌道を回す', '拖曳畫面旋轉軌道', 'Kéo trên màn hình để xoay quỹ đạo'],
  paused: ['일시정지', 'Paused', '一時停止', '暫停', 'Tạm dừng'],
  resume: ['계속', 'Resume', '再開', '繼續', 'Tiếp tục'],
  quit_run: ['그만두기', 'Quit run', 'やめる', '退出', 'Thoát lượt'],
  restart: ['처음부터', 'Restart', '最初から', '重新開始', 'Làm lại'],
  toast_slot: ['슬롯이 부족해요', 'No free slot', 'スロット不足', '欄位不足', 'Hết ô trống'],
  ad_na: ['웹에서는 광고를 볼 수 없어요', 'Ads are not available on the web', 'ウェブでは広告を視聴できません', '網頁版無法觀看廣告', 'Không xem được quảng cáo trên bản web'],
  score: ['점수', 'Score', 'スコア', '分數', 'Điểm'],
  wave_clear: ['웨이브 클리어', 'Wave clear', 'ウェーブクリア', '波次完成', 'Qua đợt'],
  core_word: ['믹서', 'Mixer', 'ミキサー', '攪拌機', 'Máy xay'],
  threat: ['위협', 'Threat', '脅威', '威脅', 'Đe dọa'],
  tap_anywhere: ['아무 곳이나 드래그', 'Drag anywhere', 'どこでもドラッグ', '任意處拖曳', 'Kéo ở bất kỳ đâu'],
  loading: ['불러오는 중…', 'Loading…', '読み込み中…', '載入中…', 'Đang tải…'],
  wave_incoming: ['웨이브', 'Wave', 'ウェーブ', '波次', 'Đợt'],
  family_A: ['묵직 철퇴형', 'Heavy Flail', '重撃フレイル', '重擊連枷', 'Dạng chùy nặng'],
  family_B: ['산성 과즙형', 'Acid Juice', '酸性ジュース', '酸性果汁', 'Dạng nước ép axit'],
  family_C: ['고속 다탄두형', 'Rapid Seed', '高速多弾頭', '高速多彈頭', 'Dạng đạn hạt tốc độ'],
  family_D: ['가시 반사형', 'Spike Reflect', '棘反射', '尖刺反射', 'Dạng gai phản đòn'],
  family_E: ['군집 자석형', 'Swarm Magnet', '群集磁石', '群集磁鐵', 'Dạng nam châm bầy đàn'],
  mode_stage: ['스테이지', 'Stage', 'ステージ', '關卡', 'Màn chơi'],
  mode_infinity: ['무한', 'Endless', 'エンドレス', '無限', 'Vô tận'],
  result_wave: ['도달 웨이브', 'Waves reached', '到達ウェーブ', '到達波次', 'Đợt đạt được'],
  combo_merge: ['합체', 'Merges', '合体', '合體', 'Hợp thể'],
  kill_count: ['처치', 'Kills', '撃破', '擊殺', 'Hạ gục'],
  stage_locked_toast: ['이전 스테이지를 먼저 클리어하세요', 'Clear the previous stage first', '前のステージをクリアしてください', '請先通關前一關', 'Hãy qua màn trước đã'],
  daily_gift: ['첫 클리어 보상', 'First clear reward', '初回クリア報酬', '首次通關獎勵', 'Thưởng qua lần đầu'],
  ad_hidden: ['광고 제거됨', 'Ads removed', '広告削除済み', '已移除廣告', 'Đã gỡ quảng cáo'],
  photoTitle: ['과일토끼 포토존', 'Fruit Rabbit Photo Zone', 'フルーツうさぎ フォトゾーン', '水果兔拍照區', 'Khu chụp ảnh thỏ hoa quả'],
  photoFlip: ['카메라 전환', 'Flip Camera', 'カメラ切替', '切換鏡頭', 'Đổi camera'],
  photoUpload: ['앨범 사진', 'Gallery Photo', '写真を選ぶ', '相簿照片', 'Ảnh trong máy'],
  photoNoCam: ['카메라 권한이 없어 과수원 배경으로 촬영합니다 (🖼️ 앨범 가능)', 'Using orchard backdrop (tap 🖼️ for gallery photo)', '果樹園の背景で撮影中 (🖼️読込可)', '使用果園背景拍攝（可匯入相簿照片）', 'Đang dùng phông vườn cây (chạm 🖼️ để chọn ảnh)'],
  photoTabRabbits: ['과일토끼 스티커', 'Fruit Rabbit Stickers', 'スタンプ', '水果兔貼紙', 'Nhãn dán thỏ hoa quả'],
  photoStickerLocked: ['누적 코인 {n} 달성 시 해금됩니다!', 'Unlocks at {n} total coins!', '累計コイン {n} で開放！', '累計金幣達 {n} 解鎖！', 'Mở khóa khi đạt {n} xu tích lũy!'],
  photoClear: ['초기화', 'Clear', 'クリア', '清空', 'Xóa hết'],
  photoCapture: ['사진 찍기', 'Take Photo', '撮影', '拍照', 'Chụp ảnh'],
  photoRetake: ['다시 찍기', 'Retake', 'やり直し', '重拍', 'Chụp lại'],
  photoSave: ['사진 저장', 'Save Photo', '保存', '保存照片', 'Lưu ảnh'],

  // ---- title / home extras ----
  title_meta: ['51종 과일토끼 · 5계열 · 100스테이지', '51 rabbits · 5 families · 100 stages', '51種・5系統・100ステージ', '51種兔子・5大系・100關卡', '51 chú thỏ · 5 hệ · 100 màn'],
  portal_link: ['게임 포털', 'Game portal', 'ゲームポータル', '遊戲入口', 'Cổng game'],

  // ---- shop extras ----
  shop_no_ads_d: ['광고 제거 + 보석 50', 'Remove interstitials + 50 gems', '広告削除 + ジェム50', '移除插播廣告 + 寶石50', 'Gỡ quảng cáo + 50 ngọc'],
  shop_starter_d: ['보석 300 + 전설 토끼 1 + 코인 3,000', '300 gems + 1 legend rabbit + 3,000 coins', 'ジェム300 + レジェンドうさぎ1 + コイン3,000', '寶石300 + 傳說兔1 + 金幣3,000', '300 ngọc + 1 thỏ truyền thuyết + 3.000 xu'],
  shop_gems_d: ['보석 120', '120 gems', 'ジェム120', '寶石120', '120 ngọc'],
  shop_gems_large_d: ['보석 700 (보너스 80)', '700 gems (+80 bonus)', 'ジェム700（+80ボーナス）', '寶石700（+80加贈）', '700 ngọc (+80 thưởng)'],
  shop_exchange_title: ['보석 → 코인', 'Gems → coins', 'ジェム → コイン', '寶石 → 金幣', 'Ngọc → Xu'],
  shop_exchange_d: ['보석 5개 → 과즙 코인 500 (데모 환전)', '5 gems → 500 juice coins (demo exchange)', 'ジェム5 → ジュースコイン500（デモ両替）', '寶石5 → 果汁金幣500（示範兌換）', '5 ngọc → 500 xu nước ép (đổi thử)'],

  // ---- help modal ----
  help_title: ['게임 방법', 'How to play', '遊び方', '遊戲說明', 'Cách chơi'],
  help_sub: ['10초면 충분해요', 'Learn it in 10 seconds', '10秒でわかる', '10秒就能看懂', 'Hiểu trong 10 giây'],
  help_btn: ['도움말', 'Help', 'ヘルプ', '說明', 'Trợ giúp'],
  help_close: ['확인', 'Got it', 'わかりました', '知道了', 'Đã hiểu'],
  help_pc: ['PC는 ←→ 회전 · ↑↓ 조이기 · Space 회오리', 'On PC: ←→ spin · ↑↓ squeeze · Space Vortex', 'PCは ←→ 回転 · ↑↓ 締める · Space ボルテックス', '電腦版：←→ 旋轉 · ↑↓ 收緊 · Space 漩渦', 'Trên PC: ←→ xoay · ↑↓ bóp · Space vòng xoáy'],
  help_families: ['5대 계열', '5 families', '5系統', '5大系', '5 hệ'],
  all_filter: ['전체', 'ALL', 'すべて', '全部', 'Tất cả'],
  help_tip: ['51종 과일토끼를 모아 도감을 채우고, 방치형 주스 농장으로 코인을 벌어요.', 'Collect all 51 rabbits in the codex and earn coins at the Juice Farm.', '51種のうさぎを図鑑に集め、放置ジュース農園でコインを稼ごう。', '收集51種兔子完成圖鑑，在放置果汁農場賺金幣。', 'Sưu tầm đủ 51 chú thỏ vào bộ sưu tập và kiếm xu ở nông trại nước ép.'],
  // [ko, en, ja, zh-TW, vi] -> each is 4 [title, body] pairs
  help_steps: [
    [
      ['1. 돌리고 조이기', '화면을 좌우로 문지르면 궤도가 빨라지고, 아래로 당기면 궤도가 조여져요. 토끼들이 안쪽으로 모여 벌레를 갈아버려요.'],
      ['2. 합체 진화 Lv1 → Lv4', '같은 종류·같은 레벨의 과일토끼가 부딪히면 합체! Lv4까지 진화하며 점점 강해져요.'],
      ['3. 위성 투입 & 강화 카드', '하단 트레이에서 코인으로 토끼를 추가하고, 웨이브마다 3장 중 1장을 골라 이번 판을 강화해요.'],
      ['4. 회오리 필살기 & 5대 계열', '믹서 게이지가 차면 회오리 버튼으로 주변 적을 쓸어버려요! 계열마다 싸우는 방식이 달라요.'],
    ],
    [
      ['1. Spin & squeeze', 'Swipe left and right to spin the orbit faster; pull down to squeeze it tight. The rabbits gather inward and shred the bugs.'],
      ['2. Merge & evolve Lv1 → Lv4', 'Same fruit at the same level collides and merges! Evolve up to Lv4 and hit harder each time.'],
      ['3. Insert satellites & upgrade cards', 'Buy more rabbits from the bottom tray with coins, and pick 1 of 3 cards each wave.'],
      ['4. Vortex special & 5 families', 'When the mixer gauge fills, tap the Vortex button to sweep nearby enemies away! Each family fights its own way.'],
    ],
    [
      ['1. 回して締める', '画面を左右になぞると軌道が速くなり、下に引くと軌道が締まります。うさぎが内側に集まり虫を倒します。'],
      ['2. 合体進化 Lv1 → Lv4', '同じ種類・同じレベルのうさぎがぶつかると合体！Lv4まで進化して強くなります。'],
      ['3. 衛星投入と強化カード', '下のトレイでコインを使ってうさぎを追加し、ウェーブごとに3枚から1枚選んで強化します。'],
      ['4. ボルテックス必殺技と5系統', 'ミキサーゲージが満タンになったらボルテックスボタンで周囲の敵を一掃！系統ごとに戦い方が違います。'],
    ],
    [
      ['1. 旋轉與收緊', '左右滑動可加快軌道，向下拉則收緊軌道。兔子會往內集中，把蟲子碾碎。'],
      ['2. 合體進化 Lv1 → Lv4', '相同種類、相同等級的兔子相撞就會合體！可進化到 Lv4，越來越強。'],
      ['3. 投入衛星與強化卡', '在下方托盤用金幣加入兔子，每波次從3張卡中選1張強化本回合。'],
      ['4. 漩渦必殺技與5大系', '攪拌計量條滿了就能按漩渦掃掉周圍敵人！每個系的打法都不同。'],
    ],
    [
      ['1. Xoay và bóp', 'Vuốt trái phải để quỹ đạo nhanh hơn, kéo xuống để bóp quỹ đạo lại. Đàn thỏ dồn vào trong và nghiền nát lũ côn trùng.'],
      ['2. Hợp thể tiến hóa Lv1 → Lv4', 'Thỏ cùng loại, cùng cấp va vào nhau sẽ hợp thể! Tiến hóa đến Lv4 và mạnh dần lên.'],
      ['3. Thả vệ tinh & thẻ nâng cấp', 'Mua thêm thỏ ở khay dưới bằng xu, và mỗi đợt chọn 1 trong 3 thẻ để mạnh lên.'],
      ['4. Tuyệt chiêu vòng xoáy & 5 hệ', 'Khi thanh máy xay đầy, bấm nút vòng xoáy để quét sạch địch xung quanh! Mỗi hệ chiến đấu một kiểu.'],
    ],
  ],
};

const EXTRA = {};
for (const code of LOCALES) {
  const idx = LOCALES.indexOf(code);
  EXTRA[code] = {};
  for (const k of Object.keys(XT)) EXTRA[code][k] = XT[k][idx];
}

export function makeT(lang) {
  const code = normLang(lang);
  const l = LOCALES.includes(code) ? code : 'en';
  const base = (DATA.i18n.locales && DATA.i18n.locales[l]) || {};
  const baseEn = (DATA.i18n.locales && DATA.i18n.locales.en) || {};
  const ex = EXTRA[l] || EXTRA.en;
  const exEn = EXTRA.en;
  return function t(key) {
    if (ex[key] != null) return ex[key];
    if (base[key] != null) return base[key];
    if (exEn[key] != null) return exEn[key];
    if (baseEn[key] != null) return baseEn[key];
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
