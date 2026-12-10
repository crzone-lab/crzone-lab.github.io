// FruitRabbit: Terra Farm — 5개국어 UI 문자열 (ko · en · ja · zh-TW · vi)
// 값 순서는 LOCALES 와 같다: [한국어, English, 日本語, 繁體中文, Tiếng Việt]
export const LOCALES = ['ko', 'en', 'ja', 'zh-TW', 'vi'];
export const LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', vi: 'Tiếng Việt' };
const ALIAS = { th: 'vi', tw: 'zh-TW', 'zh-tw': 'zh-TW', zh: 'zh-TW', kr: 'ko', vn: 'vi', jp: 'ja' };
export function normLang(c) {
  const s = String(c || '');
  const low = s.toLowerCase();
  return ALIAS[s] || ALIAS[low] || (LOCALES.includes(s) ? s : (LOCALES.includes(low) ? low : ''));
}

const T = {
  // ── title · home ─────────────────────────────────────────────
  app_title: ['과일토끼 지하 온실', 'FruitRabbit: Terra Farm', 'フルーツラビット 地下温室', '水果兔 地下溫室', 'Thỏ Hoa Quả: Nhà Kính Ngầm'],
  app_sub: ['땅을 파서 물길을 내고, 잠든 과일토끼를 깨우세요',
    'Dig a path for the water and wake the sleeping fruit rabbits',
    '土を掘って水路を通し、眠るフルーツうさぎを起こそう',
    '挖出隧道引水，喚醒沉睡的水果兔',
    'Đào đường cho nước chảy và đánh thức những chú thỏ đang ngủ'],
  title_meta: ['51종 과일토끼 · 10지층 · 100스테이지', '51 rabbits · 10 strata · 100 stages',
    '51種のうさぎ・10地層・100ステージ', '51種水果兔・10地層・100關卡', '51 chú thỏ · 10 địa tầng · 100 màn'],
  tap_start: ['화면을 눌러 시작', 'Tap to start', 'タップしてスタート', '點擊開始', 'Chạm để bắt đầu'],
  play: ['시작', 'Play', 'プレイ', '開始', 'Chơi'],
  play_next: ['계속 파기', 'Keep digging', '続けて掘る', '繼續挖', 'Đào tiếp'],
  stages: ['지층', 'Strata', '地層', '地層', 'Địa tầng'],
  codex: ['도감', 'Codex', '図鑑', '圖鑑', 'Bộ sưu tập'],
  greenhouse: ['온실', 'Greenhouse', '温室', '溫室', 'Nhà kính'],
  settings: ['설정', 'Settings', '設定', '設定', 'Cài đặt'],
  shop: ['상점', 'Shop', 'ショップ', '商店', 'Cửa hàng'],
  help: ['게임 방법', 'How to play', '遊び方', '遊戲說明', 'Cách chơi'],
  coins: ['과즙 코인', 'Juice coins', 'ジュースコイン', '果汁金幣', 'Xu nước ép'],
  gems: ['보석', 'Gems', 'ジェム', '寶石', 'Ngọc'],
  portal: ['게임 포털', 'Game portal', 'ゲームポータル', '遊戲入口', 'Cổng game'],
  next_stage: ['다음 스테이지', 'Next stage', '次のステージ', '下一關', 'Màn tiếp theo'],
  cleared_n: ['클리어', 'Cleared', 'クリア', '通關', 'Đã qua'],
  stars_total: ['별', 'Stars', '星', '星星', 'Sao'],
  best: ['최고 기록', 'Best', 'ベスト', '最佳', 'Kỷ lục'],
  locked: ['잠김', 'Locked', 'ロック', '未解鎖', 'Đã khóa'],
  boss: ['보스', 'Boss', 'ボス', '首領', 'Trùm'],
  chapter_word: ['지층', 'Stratum', '地層', '地層', 'Địa tầng'],
  stage_word: ['스테이지', 'Stage', 'ステージ', '關卡', 'Màn'],
  select_stage: ['지층 선택', 'Select stratum', '地層を選ぶ', '選擇地層', 'Chọn địa tầng'],
  stage_locked_toast: ['이전 스테이지를 먼저 클리어하세요', 'Clear the previous stage first',
    '前のステージをクリアしてください', '請先通關上一關', 'Hãy qua màn trước'],
  boss_hint: ['10번째는 보스 지층이에요', 'The 10th stage is the boss', '10番目はボスステージ', '第10關是首領關', 'Màn thứ 10 là trùm'],

  // ── play HUD ─────────────────────────────────────────────────
  hud_water: ['물', 'Water', '水', '水', 'Nước'],
  hud_dig: ['삽', 'Shovel', 'シャベル', '鏟子', 'Xẻng'],
  hud_seeds: ['씨앗', 'Seeds', '種', '種子', 'Hạt'],
  hud_wheel: ['물레방아', 'Waterwheel', '水車', '水車', 'Cối nước'],
  pause: ['일시정지', 'Pause', '一時停止', '暫停', 'Tạm dừng'],
  resume: ['계속하기', 'Resume', '再開', '繼續', 'Tiếp tục'],
  retry: ['다시 하기', 'Retry', 'もう一度', '重試', 'Thử lại'],
  quit: ['그만두기', 'Quit', 'やめる', '離開', 'Thoát'],
  to_home: ['홈으로', 'Home', 'ホームへ', '回主頁', 'Về nhà'],
  water_left: ['남은 물', 'Water left', '残り水', '剩餘水', 'Nước còn lại'],
  dig_left: ['삽 예산', 'Dig budget', 'シャベル残り', '鏟子預算', 'Ngân sách xẻng'],
  dug_cells: ['판 흙', 'Dug', '掘った土', '已挖', 'Đã đào'],

  // ── result ───────────────────────────────────────────────────
  clear: ['클리어!', 'Stage clear!', 'クリア！', '通關！', 'Qua màn!'],
  fail_water: ['물이 부족해요', 'Out of water', '水が足りません', '水不夠了', 'Hết nước'],
  fail_shovel: ['삽이 다 닳았어요', 'Shovel worn out', 'シャベルがなくなりました', '鏟子用完了', 'Hết xẻng'],
  hint_no_water: ['물은 다 나왔어요. 남은 물이 씨앗까지 흐르도록 굴을 이어 주세요.',
    'All the water is out. Dig a path so the rest can reach the seed.',
    '水は全部出きりました。残りの水が種まで届くように掘り進めましょう。',
    '水已經全部流出。挖出水路讓剩下的水流到種子吧。',
    'Nước đã chảy hết. Hãy đào đường cho phần nước còn lại tới hạt.'],
  hint_pour_water: ['삽은 다 닳았지만 물이 남아 있어요. 💧 물 버튼을 눌러 보내 주세요.',
    'The shovel is worn out, but water is left — tap 💧 to send it down.',
    'シャベルはなくなりましたが水は残っています。💧ボタンで流しましょう。',
    '鏟子用完了，但還有水。按 💧 把水放下去。',
    'Xẻng đã hết nhưng vẫn còn nước — nhấn 💧 để xả nước xuống.'],
  t_pour_hint: ['💧 버튼을 누르면 물이 흘러내려요', 'Tap 💧 to let the water down',
    '💧を押すと水が流れます', '按 💧 放出水', 'Nhấn 💧 để nước chảy xuống'],
  t_pour: ['물이 쏟아져 내려요', 'Water is pouring', '水が流れ出します', '水正在流下', 'Nước đang chảy'],
  t_tank_empty: ['탱크에 물이 없어요', 'The tank is empty', 'タンクに水がありません', '水箱沒有水了', 'Bình đã hết nước'],
  fail_hint: ['물길이 씨앗까지 이어지지 않았어요. 굴을 더 넓게 파 보세요.',
    'The water never reached the seed. Try a wider tunnel.',
    '水が種まで届きませんでした。トンネルを広げてみましょう。',
    '水沒有流到種子。試著挖寬一點的隧道。',
    'Nước chưa tới được hạt. Hãy đào đường rộng hơn.'],
  fail_seed: ['씨앗을 깨우지 못했어요', 'The seeds stayed asleep', '種が目覚めなかった', '種子還沒醒', 'Hạt vẫn ngủ'],
  result_stars: ['별', 'Stars', '星', '星星', 'Sao'],
  star_cond2: ['물 25% 절약', 'Save 25% water', '水を25%節約', '省水25%', 'Tiết kiệm 25% nước'],
  star_cond3: ['삽 예산 85% 이내', 'Dig within 85% of budget', 'シャベル85%以内', '鏟子用量85%內', 'Đào trong 85% ngân sách'],
  result_water_used: ['쓴 물', 'Water used', '使った水', '用水量', 'Nước đã dùng'],
  new_rabbit: ['새 과일토끼!', 'New fruit rabbit!', '新しいうさぎ！', '新水果兔！', 'Thỏ hoa quả mới!'],
  next: ['다음', 'Next', '次へ', '下一關', 'Tiếp'],

  // ── help ─────────────────────────────────────────────────────
  help_sub: ['한 손이면 충분해요', 'One thumb is enough', '片手で遊べます', '單手就能玩', 'Một ngón là đủ'],
  help_close: ['확인', 'Got it', 'わかりました', '知道了', 'Đã hiểu'],
  help_pc: ['PC는 마우스로 문지르면 파져요 · Space 계열 능력 · Esc 일시정지',
    'On PC: drag with the mouse to dig · Space ability · Esc pause',
    'PCはマウスでなぞって掘る・Spaceで能力・Escで一時停止',
    '電腦版：用滑鼠塗抹挖掘・Space 使用能力・Esc 暫停',
    'Trên PC: kéo chuột để đào · Space dùng chiêu · Esc tạm dừng'],
  help_steps: [
    [['1. 흙을 문질러 파세요', '씨앗이 잠든 방까지 굴을 내려요. 다 파면 💧 버튼을 눌러 물을 보내요.'],
     ['2. 물길을 이어 주세요', '판 굴을 따라 물이 내려가 웅덩이를 채우면, 넘친 물이 옆 홈으로 다음 층에 흘러요.'],
     ['3. 씨앗이 마시면 뽁!', '씨앗이 필요한 물을 다 마시면 과일토끼가 태어나 온실에서 과즙을 만들어요.'],
     ['4. 삽 예산과 별 3개', '삽 예산 안에서 파세요. 물을 아끼고 깔끔하게 파면 별 3개!']],
    [['1. Rub the soil to dig', 'Carve a tunnel down to the sleeping seed. Then tap 💧 to let the water run.'],
     ['2. Connect the water path', 'Water follows your tunnel and fills the pool; when it overflows it runs through the side groove to the next level.'],
     ['3. The seed drinks — Pop!', 'When a seed drinks its fill, a fruit rabbit is born and makes juice in the greenhouse.'],
     ['4. Dig budget and 3 stars', 'Stay inside the dig budget. Save water and dig neatly for 3 stars.']],
    [['1. 土をなぞって掘る', '眠る種の部屋までトンネルを掘ります。掘れたら💧ボタンで水を流します。'],
     ['2. 水路をつなぐ', '掘った道を水が下り、たまり場がいっぱいになると横の溝から次の層へ流れます。'],
     ['3. 種が飲んだらポン！', '必要な水を飲みきるとフルーツうさぎが生まれ、温室でジュースを作ります。'],
     ['4. シャベル予算と星3つ', 'シャベル予算の中で掘りましょう。水を節約してきれいに掘ると星3つ。']],
    [['1. 塗抹土層挖掘', '挖出通道通往沉睡種子的房間，挖好後按 💧 放出水。'],
     ['2. 接上水路', '水沿著你挖的通道流下，注滿水池後會從旁邊的溝槽溢流到下一層。'],
     ['3. 種子喝飽就啵！', '種子喝足所需的水，水果兔就會誕生，並在溫室製造果汁。'],
     ['4. 鏟子預算與三顆星', '在鏟子預算內挖掘。節省用水、挖得漂亮就能拿三顆星。']],
    [['1. Chà đất để đào', 'Đào đường hầm xuống căn phòng của hạt đang ngủ, rồi nhấn 💧 để xả nước.'],
     ['2. Nối đường nước', 'Nước chảy theo đường bạn đào và làm đầy hồ; khi tràn, nước theo rãnh bên chảy xuống tầng dưới.'],
     ['3. Hạt uống đủ — Bốp!', 'Khi hạt uống đủ nước, một chú thỏ hoa quả ra đời và làm nước ép trong nhà kính.'],
     ['4. Ngân sách xẻng và 3 sao', 'Hãy đào trong ngân sách. Tiết kiệm nước và đào gọn sẽ được 3 sao.']],
  ],
  help_legend: ['유체 5종', 'Five fluids', '5つの液体', '五種流體', 'Năm loại chất lỏng'],
  fluid_honey: ['황금 꿀', 'Golden honey', '黄金ハチミツ', '黃金蜂蜜', 'Mật ong vàng'],
  fluid_soda: ['탄산수', 'Rainbow soda', '炭酸水', '氣泡水', 'Soda cầu vồng'],
  fluid_acid: ['독액', 'Acid', '酸', '酸液', 'Axit'],
  fluid_lava: ['용암', 'Lava', '溶岩', '岩漿', 'Dung nham'],
  fluid_water_d: ['기본. 아래로 흐르고 웅덩이에 고여요', 'Basic. Flows down and pools', '基本。下に流れてたまる', '基本。向下流並積聚', 'Cơ bản. Chảy xuống và đọng lại'],
  fluid_honey_d: ['무겁고 느린 대신 씨앗을 2배로 적셔요', 'Heavy and slow, but waters seeds twice as fast', '重くて遅いが種を2倍うるおす', '重而慢，但澆水力加倍', 'Nặng và chậm nhưng thấm gấp đôi'],
  fluid_soda_d: ['거품으로 위로 떠올라 높은 방을 채워요', 'Bubbles upward to fill high rooms', '泡で上に浮き、高い部屋を満たす', '泡沫上浮，填滿高處房間', 'Sủi bọt nổi lên lấp đầy phòng cao'],
  fluid_acid_d: ['씨앗을 오염시켜 필요한 물이 1.5배로 늘어요', 'Contaminates seeds, raising their need by 1.5x', '種を汚染し必要水が1.5倍に', '污染種子，需水量變成1.5倍', 'Làm nhiễm hạt, cần thêm 1,5 lần nước'],
  fluid_lava_d: ['닿으면 씨앗이 타요. 물을 만나면 돌이 돼요', 'Burns seeds on touch; turns to stone on water', '触れると種が焼ける。水で石になる', '碰到就燒毀種子，遇水成石', 'Chạm vào là cháy hạt; gặp nước hóa đá'],

  // ── settings ─────────────────────────────────────────────────
  settings_title: ['설정', 'Settings', '設定', '設定', 'Cài đặt'],
  settings_sound: ['소리', 'Sound', 'サウンド', '音效', 'Âm thanh'],
  settings_haptics: ['진동', 'Haptics', '振動', '震動', 'Rung'],
  settings_lang: ['언어', 'Language', '言語', '語言', 'Ngôn ngữ'],
  settings_reset: ['저장 초기화', 'Reset save', 'セーブを初期化', '重置存檔', 'Đặt lại lưu'],
  reset_confirm: ['정말 초기화할까요? 모든 진행이 사라져요', 'Reset everything? All progress is lost', '本当に初期化しますか？進行が消えます', '確定要重置嗎？所有進度會消失', 'Đặt lại tất cả? Mọi tiến trình sẽ mất'],
  reset_done: ['초기화 완료', 'Save reset', '初期化しました', '已重置', 'Đã đặt lại'],
  close: ['닫기', 'Close', '閉じる', '關閉', 'Đóng'],
  confirm: ['확인', 'OK', 'OK', '確定', 'Đồng ý'],
  cancel: ['취소', 'Cancel', 'キャンセル', '取消', 'Hủy'],
  version_word: ['버전', 'Version', 'バージョン', '版本', 'Phiên bản'],

  // ── codex ───────────────────────────────────────────────────
  codex_title: ['과일토끼 도감', 'Fruit Rabbit Codex', 'フルーツうさぎ図鑑', '水果兔圖鑑', 'Bộ sưu tập thỏ hoa quả'],
  codex_sub: ['51종 · 5계열 · 깨울수록 온실이 강해져요', '51 rabbits · 5 families · the more you wake, the stronger the greenhouse',
    '51種・5系統・起こすほど温室が強くなる', '51種・5系・喚醒越多溫室越強', '51 chú · 5 hệ · càng đánh thức nhà kính càng mạnh'],
  family_word: ['계열', 'Family', '系統', '系別', 'Hệ'],
  all_filter: ['전체', 'ALL', 'すべて', '全部', 'Tất cả'],
  grade_일반: ['일반', 'Common', 'ノーマル', '普通', 'Thường'],
  grade_희귀: ['희귀', 'Rare', 'レア', '稀有', 'Hiếm'],
  grade_영웅: ['영웅', 'Epic', 'エピック', '英雄', 'Anh hùng'],
  grade_전설: ['전설', 'Legend', 'レジェンド', '傳說', 'Huyền thoại'],
  codex_locked: ['아직 만나지 못했어요', 'Not met yet', 'まだ出会っていない', '還沒遇見', 'Chưa gặp'],
  codex_done: ['도감 완성!', 'Codex complete!', '図鑑コンプリート！', '圖鑑完成！', 'Hoàn thành bộ sưu tập!'],
  juice_per_min: ['과즙/분', 'Juice/min', 'ジュース/分', '果汁/分', 'Nước ép/phút'],

  // ── greenhouse ──────────────────────────────────────────────
  greenhouse_title: ['지상 온실', 'Rooftop Greenhouse', '地上の温室', '地面溫室', 'Nhà kính mặt đất'],
  greenhouse_sub: ['깨어난 토끼가 시간당 과즙을 만들어요', 'Awakened rabbits make juice every hour', '目覚めたうさぎが1時間ごとにジュースを作る',
    '醒來的兔子每小時製造果汁', 'Thỏ đã thức làm nước ép mỗi giờ'],
  gh_slots: ['입주 칸', 'Rooms', '入居枠', '入住欄位', 'Chỗ ở'],
  gh_per_hour: ['시간당 과즙', 'Juice per hour', '1時間あたり', '每小時果汁', 'Nước ép mỗi giờ'],
  gh_pending: ['쌓인 과즙', 'Juice waiting', '貯まったジュース', '累積果汁', 'Nước ép tích lũy'],
  gh_cap: ['최대 8시간', 'Up to 8 hours', '最大8時間', '最多8小時', 'Tối đa 8 giờ'],
  collect: ['받기', 'Collect', '受け取る', '領取', 'Nhận'],
  collected: ['받았어요!', 'Collected!', '受け取りました！', '已領取！', 'Đã nhận!'],
  collect_empty: ['아직 쌓인 과즙이 없어요', 'Nothing saved yet', 'まだ貯まっていません', '還沒有累積', 'Chưa có gì'],
  upgrades_title: ['온실 업그레이드', 'Greenhouse upgrades', '温室アップグレード', '溫室升級', 'Nâng cấp nhà kính'],
  lv: ['Lv', 'Lv', 'Lv', 'Lv', 'Lv'],
  cost: ['비용', 'Cost', 'コスト', '費用', 'Giá'],
  max_lv: ['최대', 'MAX', 'MAX', 'MAX', 'MAX'],
  upg_done: ['최대 레벨이에요', 'Already max level', '最大レベルです', '已達最高等級', 'Đã cấp tối đa'],
  need_coins: ['코인이 부족해요', 'Not enough coins', 'コインが足りません', '金幣不足', 'Không đủ xu'],
  need_gems: ['보석이 부족해요', 'Not enough gems', 'ジェムが足りません', '寶石不足', 'Không đủ ngọc'],
  gh_empty: ['아직 입주한 토끼가 없어요', 'No rabbits living here yet', 'まだ住んでいるうさぎがいません', '還沒有兔子入住', 'Chưa có thỏ nào'],

  // ── shop ────────────────────────────────────────────────────
  shop_title: ['상점', 'Shop', 'ショップ', '商店', 'Cửa hàng'],
  shop_sub: ['웹 데모에서는 결제가 열리지 않아요', 'Purchases are closed in the web demo', 'ウェブ版では購入できません', '網頁版不開放購買', 'Bản web chưa mở thanh toán'],
  buy: ['구매', 'Buy', '購入', '購買', 'Mua'],
  owned: ['보유', 'Owned', '所持', '擁有', 'Đã có'],
  web_only: ['웹에서는 구매할 수 없어요', 'Not available on the web', 'ウェブでは購入できません', '網頁版無法購買', 'Không mua được trên web'],
  shop_items: ['아이템', 'Items', 'アイテム', '道具', 'Vật phẩm'],
  shop_gems: ['보석 충전', 'Gem packs', 'ジェム補充', '寶石補充', 'Nạp ngọc'],
  shop_gem_demo: ['웹 데모: 보석은 스테이지 보상으로만 얻어요', 'Web demo: gems come from stage rewards only',
    'ウェブ版：ジェムはステージ報酬のみ', '網頁版：寶石只來自關卡通關獎勵', 'Bản web: ngọc chỉ từ thưởng qua màn'],

  // ── in-play toasts & labels ─────────────────────────────────
  t_dig_low: ['삽이 거의 다 닳았어요', 'Shovel almost worn out', 'シャベルがもう少しです', '鏟子快用完了', 'Xẻng sắp hết'],
  t_dig_out: ['더 팔 수 없어요. 물은 계속 흐를 수 있어요', 'No more digging — but water can still flow', 'もう掘れません。水はまだ流れます', '不能再挖了，水還是會流', 'Không đào được nữa — nhưng nước vẫn chảy'],
  t_wake: ['씨앗이 깨어났다!', 'A seed has awakened!', '種が目覚めた！', '種子醒來了！', 'Hạt đã thức giấc!'],
  t_sprout: ['새싹이 돋았어요', 'A sprout appeared', '芽が出ました', '發芽了', 'Đã nảy mầm'],
  t_bud: ['꽃봉오리가 맺혔어요', 'A bud has formed', 'つぼみができました', '長出花苞了', 'Đã có nụ'],
  t_dry: ['물이 마를 위험이에요', 'Water is running low', '水がなくなりそうです', '水快用完了', 'Sắp hết nước'],
  t_no_water: ['물이 없어요', 'No water left', '水がありません', '沒有水了', 'Không còn nước'],
  t_full: ['입주 칸이 가득 찼어요', 'Every room is full', '入居枠がいっぱいです', '入住欄位已滿', 'Hết chỗ ở'],
  t_refill: ['물 8L를 채웠어요', 'Refilled 8L of water', '水を8L补充しました', '補充了8L水', 'Đã nạp 8L nước'],
  t_refill_used: ['이번 판 리필은 이미 썼어요', 'Refill already used this stage', 'このステージの補充は使用済み', '這關的補充已用完', 'Đã dùng lượt nạp của màn này'],
  t_ability_ready: ['계열 능력이 준비됐어요', 'Ability ready', '能力が準備できました', '能力已就緒', 'Chiêu đã sẵn sàng'],
  t_ability_empty: ['아직 능력을 쓸 수 없어요', 'No ability charge yet', 'まだ能力を使えません', '還不能用能力', 'Chưa có lượt dùng chiêu'],
  t_ability_A: ['삽 강타! 바위를 부숩니다', 'Shovel smash! Rocks break', 'シャベル強打！岩を砕く', '鏟擊！擊碎岩石', 'Đập xẻng! Đá vỡ'],
  t_ability_B: ['정화! 독액이 물이 됩니다', 'Purify! Acid turns to water', '浄化！酸が水になる', '淨化！酸液變成水', 'Tẩy! Axit thành nước'],
  t_ability_C: ['분열! 물줄기가 세 갈래', 'Split! Three water streams', '分裂！水流が三本に', '分流！三股水流', 'Chia dòng! Ba tia nước'],
  t_ability_D: ['퇴치! 두더지가 도망갑니다', 'Ward! Moles run away', '退治！モグラが逃げる', '驅趕！鼴鼠逃走', 'Đuổi! Chuột chũi bỏ chạy'],
  t_ability_E: ['자석! 물방울이 모입니다', 'Magnet! Droplets gather', '磁石！水滴が集まる', '磁吸！水滴聚集', 'Nam châm! Giọt nước tụ lại'],
  t_frozen: ['얼어붙은 씨앗이에요. 꿀·탄산수로 먼저 녹여요', 'Frozen seed — thaw it with honey or soda first',
    '凍った種です。ハチミツ・炭酸水で溶かそう', '冰凍種子，先用蜂蜜或氣泡水融化', 'Hạt bị đóng băng — làm tan bằng mật ong hoặc soda'],
  t_contam: ['독액에 오염됐어요. 필요한 물이 늘었어요', 'Contaminated by acid — it needs more water',
    '酸に汚染され、必要水が増えました', '被酸液污染，需水量增加', 'Bị axit làm nhiễm — cần thêm nước'],
  t_lava: ['용암에 닿아 씨앗이 탔어요', 'Lava burned the seed', '溶岩で種が焼けました', '種子被岩漿燒毀', 'Dung nham đốt cháy hạt'],
  t_mole: ['두더지가 물을 마시고 있어요', 'A mole is drinking your water', 'モグラが水を飲んでいます', '鼴鼠正在喝水', 'Chuột chũi đang uống nước'],
  t_blend: ['두 맛이 섞여 흡수가 빨라져요!', 'Two flavors blend — faster absorption!', '2つの味が混ざり吸収アップ！', '兩種風味混合，吸收更快！', 'Hai vị hòa nhau — hấp thụ nhanh hơn!'],
  t_wheel: ['물레방아가 돌아 문이 열렸어요', 'The waterwheel turns — the gate opens', '水車が回って門が開きました', '水車轉動，閘門打開', 'Cối nước quay — cổng mở'],
  t_star3: ['별 3개!', 'Three stars!', '星3つ！', '三顆星！', 'Ba sao!'],
  t_tap_dig: ['손가락으로 흙을 파 보세요', 'Rub the soil with your finger', '指で土を掘ってみよう', '用手指挖開泥土', 'Dùng ngón tay đào đất'],
  t_new_species: ['도감에 추가!', 'Added to codex!', '図鑑に追加！', '已加入圖鑑！', 'Đã thêm vào bộ sưu tập!'],
  t_need_water_below: ['아래에 물이 모자라요', 'Not enough water below', '下の水が足りません', '下方水不足', 'Nước bên dưới không đủ'],

  // ── photo zone ──────────────────────────────────────────────
  photoTitle: ['과일토끼 포토존', 'Fruit Rabbit Photo Zone', 'フルーツうさぎ フォトゾーン', '水果兔拍照區', 'Khu chụp ảnh thỏ hoa quả'],
  photoFlip: ['카메라 전환', 'Flip camera', 'カメラ切替', '切換鏡頭', 'Đổi camera'],
  photoUpload: ['앨범 사진', 'Gallery photo', '写真を選ぶ', '相簿照片', 'Ảnh trong máy'],
  photoNoCam: ['카메라 권한이 없어 온실 배경으로 촬영해요 (🖼️ 앨범 가능)', 'Using the greenhouse backdrop (tap 🖼️ for a gallery photo)',
    'カメラ権限がないため温室の背景で撮影します（🖼️で写真を選択）', '沒有相機權限，改用溫室背景拍攝（可用🖼️選照片）', 'Không có quyền camera — dùng phông nhà kính (chạm 🖼️ để chọn ảnh)'],
  photoTabRabbits: ['과일토끼 스티커', 'Fruit rabbit stickers', 'うさぎスタンプ', '水果兔貼紙', 'Nhãn dán thỏ'],
  photoStickerLocked: ['누적 코인 {n} 달성 시 열려요!', 'Unlocks at {n} total coins!', '累計コイン {n} で開放！', '累計金幣達 {n} 解鎖！', 'Mở khi đạt {n} xu tích lũy!'],
  photoClear: ['지우기', 'Clear', 'クリア', '清空', 'Xóa hết'],
  photoCapture: ['사진 찍기', 'Take photo', '撮影', '拍照', 'Chụp ảnh'],
  photoRetake: ['다시 찍기', 'Retake', '撮り直す', '重拍', 'Chụp lại'],
  photoSave: ['저장', 'Save', '保存', '保存', 'Lưu'],

  // (튜토리얼 4단계 문구는 아래 TUTORIAL 에 있다)
};

// 1-1 첫 플레이에만 보여 주는 3단계 안내 [제목, 설명]
export const TUTORIAL = {
  ko: [['손가락으로 흙을 문질러 파세요', '씨앗 방까지 굴을 내려요. 다 파면 💧 버튼으로 물을 보내요.'],
       ['웅덩이가 넘치면 옆 홈으로 다음 층에 가요', '씨앗이 필요한 물을 다 마시면 뽁! 토끼가 태어나요.'],
       ['삽 예산과 물을 아끼면 별 3개', '깨어난 토끼는 지상 온실에서 과즙을 만들어요.']],
  en: [['Rub the soil with your finger', 'Dig a tunnel down to the seed room, then tap 💧 to send the water down.'],
       ['When the pool overflows it spills to the next level', 'When a seed drinks its fill — pop! A rabbit is born.'],
       ['Save shovel budget and water for 3 stars', 'Awakened rabbits make juice in the rooftop greenhouse.']],
  ja: [['指で土をなぞって掘る', '種の部屋までトンネルを掘り、💧ボタンで水を流しましょう。'],
       ['たまり場があふれると横の溝から次の層へ', '種が必要な水を飲みきるとポン！うさぎが生まれます。'],
       ['シャベルと水を節約すると星3つ', '目覚めたうさぎは地上の温室でジュースを作ります。']],
  'zh-TW': [['用手指塗抹泥土挖掘', '挖一條通道通往種子房間，挖好後按 💧 放出水。'],
            ['水池滿了會從旁邊的溝槽溢到下一層', '種子喝足水就會啵！兔子誕生。'],
            ['節省鏟子預算與用水可拿三顆星', '醒來的兔子會在地面溫室製造果汁。']],
  vi: [['Chà ngón tay lên đất để đào', 'Đào đường hầm tới phòng của hạt, rồi nhấn 💧 để xả nước xuống.'],
       ['Hồ đầy sẽ tràn qua rãnh bên xuống tầng dưới', 'Hạt uống đủ nước — bốp! Một chú thỏ ra đời.'],
       ['Tiết kiệm xẻng và nước để được 3 sao', 'Thỏ đã thức làm nước ép trong nhà kính trên mặt đất.']],
};

// 안전장치: 비어 있는 값이나 한국어가 남은 값을 잡아 준다
const keys = Object.keys(T);
const DICTS = {};
for (let i = 0; i < LOCALES.length; i++) {
  DICTS[LOCALES[i]] = {};
  for (const k of keys) {
    const v = T[k];
    if (Array.isArray(v) && Array.isArray(v[0])) { DICTS[LOCALES[i]][k] = v[i] != null ? v[i] : v[1]; continue; }
    if (v == null) continue;
    DICTS[LOCALES[i]][k] = v[i] != null && v[i] !== '' ? v[i] : v[1];
  }
}

export function makeT(lang) {
  const code = LOCALES.includes(normLang(lang)) ? normLang(lang) : 'en';
  const d = DICTS[code] || DICTS.en;
  const en = DICTS.en;
  return function t(key, vars) {
    let s = d[key];
    if (s == null) s = en[key];
    if (s == null) return key;
    if (typeof s === 'string' && vars) {
      for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
    }
    return s;
  };
}

export const TUTORIAL_LANGS = LOCALES;

export function detectLang() {
  const cands = (typeof navigator !== 'undefined' && (navigator.languages && navigator.languages.length
    ? navigator.languages : [navigator.language || 'en'])) || ['en'];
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
