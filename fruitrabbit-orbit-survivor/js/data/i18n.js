// FruitRabbit: Orbit Survivor — 5 languages (ko · en · ja · zh-TW · th)
// Base 38 keys come from data/orbit_data.json; UI extras are defined below as [ko, en, ja, zh-TW, th].
import { DATA } from './data.js?v=1013';

export const LOCALES = ['ko', 'en', 'ja', 'zh-TW', 'th'];
export const LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', th: 'ไทย' };

const XT = {
  subtitle: ['궤도를 돌리고 조여서 벌레를 갈아 버리세요', 'Spin & squeeze the orbit to shred the swarm', '軌道を回して縮め、虫を倒そう', '旋轉並收緊軌道，碾碎蟲群', 'หมุนและบีบวงโคจรเพื่อบดขยี้ฝูงแมลง'],
  tap_start: ['화면을 눌러 시작', 'Tap to start', 'タップしてスタート', '點擊開始', 'แตะเพื่อเริ่ม'],
  coins: ['과즙 코인', 'Juice coins', 'ジュースコイン', '果汁金幣', 'เหรียญน้ำผลไม้'],
  gems: ['보석', 'Gems', 'ジェム', '寶石', 'อัญมณี'],
  play: ['출발', 'Play', 'スタート', '開始', 'เริ่ม'],
  stages: ['스테이지', 'Stages', 'ステージ', '關卡', 'ด่าน'],
  codex: ['도감', 'Codex', '図鑑', '圖鑑', 'สารานุกรม'],
  shop: ['상점', 'Shop', 'ショップ', '商店', 'ร้านค้า'],
  farm: ['주스 농장', 'Juice Farm', 'ジュース農園', '果汁農場', 'ฟาร์มน้ำผลไม้'],
  settings: ['설정', 'Settings', '設定', '設定', 'ตั้งค่า'],
  best_score: ['최고 점수', 'Best score', '最高スコア', '最高分', 'คะแนนสูงสุด'],
  cleared_n: ['클리어', 'Cleared', 'クリア', '通關', 'ผ่านแล้ว'],
  next_stage: ['다음 스테이지', 'Next stage', '次のステージ', '下一關', 'ด่านต่อไป'],
  locked: ['잠김', 'Locked', 'ロック', '未解鎖', 'ล็อก'],
  boss: ['보스', 'Boss', 'ボス', '首領', 'บอส'],
  infinity: ['오빗 인피니티', 'Orbit Infinity', 'オービット・インフィニティ', '無限軌道', 'ออร์บิทอินฟินิตี้'],
  infinity_locked: ['10-10 클리어 후 개방', 'Clear 10-10 to unlock', '10-10クリアで解放', '通關10-10後解鎖', 'ผ่าน 10-10 เพื่อปลดล็อก'],
  select_stage: ['스테이지 선택', 'Select stage', 'ステージ選択', '選擇關卡', 'เลือกด่าน'],
  chapter: ['지점', 'Chapter', 'チャプター', '區域', 'บท'],
  stage_word: ['스테이지', 'Stage', 'ステージ', '關卡', 'ด่าน'],
  cards_title: ['강화 선택', 'Choose an upgrade', '強化を選択', '選擇強化', 'เลือกการเสริมพลัง'],
  cards_sub: ['카드 1장을 골라 이번 판을 바꾸세요', 'Pick one card to shape this run', 'カードを1枚選んでこのプレイを変えよう', '選一張卡改變這回合', 'เลือกการ์ดหนึ่งใบเพื่อเปลี่ยนรอบนี้'],
  reroll_free: ['무료 다시 뽑기', 'Free reroll', '無料で引き直す', '免費重抽', 'สุ่มใหม่ฟรี'],
  reroll_ad: ['광고 다시 뽑기', 'Ad reroll', '広告で引き直す', '看廣告重抽', 'สุ่มใหม่ด้วยโฆษณา'],
  skip: ['건너뛰기', 'Skip', 'スキップ', '跳過', 'ข้าม'],
  choose: ['선택', 'Pick', '選択', '選擇', 'เลือก'],
  result_clear: ['클리어!', 'Stage clear!', 'クリア！', '通關！', 'ผ่านด่าน!'],
  result_fail: ['믹서가 넘쳤어요', 'The mixer overflowed', 'ミキサーがあふれた', '攪拌機溢出了', 'เครื่องปั่นล้น'],
  stars: ['별', 'Stars', '星', '星星', 'ดาว'],
  coins_earned: ['과즙 코인', 'Juice coins', 'ジュースコイン', '果汁金幣', 'เหรียญน้ำผลไม้'],
  gems_earned: ['보석', 'Gems', 'ジェム', '寶石', 'อัญมณี'],
  result_gems: ['보석', 'Gems', 'ジェム', '寶石', 'อัญมณี'],
  next: ['다음', 'Next', '次へ', '下一關', 'ต่อไป'],
  retry: ['다시', 'Retry', 'もう一度', '重試', 'ลองอีกครั้ง'],
  to_home: ['농장으로', 'To farm', '農園へ', '回農場', 'กลับฟาร์ม'],
  new_best: ['신기록!', 'New best!', '新記録！', '新紀錄！', 'สถิติใหม่!'],
  codex_title: ['과일토끼 도감', 'Fruit Rabbit Codex', 'フルーツラビット図鑑', '水果兔圖鑑', 'สารานุกรมกระต่ายผลไม้'],
  codex_sub: ['51종 · 5계열 · 모을수록 강해집니다', '51 rabbits · 5 families · collect to grow', '51種・5系統・集めるほど強くなる', '51種・5系・收集越多越強', '51 ตัว · 5 ตระกูล · ยิ่งสะสมยิ่งแข็งแกร่ง'],
  family_word: ['계열', 'Family', '系統', '系別', 'ตระกูล'],
  unlock: ['해금', 'Unlock', '解放', '解鎖', 'ปลดล็อก'],
  unlock_cost: ['해금 비용', 'Unlock cost', '解放コスト', '解鎖費用', 'ค่าปลดล็อก'],
  unlocked_toast: ['도감에 추가!', 'Added to codex!', '図鑑に追加！', '已加入圖鑑！', 'เพิ่มในสารานุกรม!'],
  not_enough: ['코인이 부족해요', 'Not enough coins', 'コインが足りません', '金幣不足', 'เหรียญไม่พอ'],
  farm_title: ['방치형 주스 농장', 'Idle Juice Farm', '放置ジュース農園', '放置果汁農場', 'ฟาร์มน้ำผลไม้'],
  farm_per_hour: ['시간당', 'Per hour', '1時間あたり', '每小時', 'ต่อชั่วโมง'],
  farm_pending: ['쌓인 과즙', 'Pending juice', '貯まったジュース', '累積果汁', 'น้ำผลไม้ที่สะสม'],
  farm_cap: ['최대 8시간', 'Up to 8 hours', '最大8時間', '最多8小時', 'สูงสุด 8 ชั่วโมง'],
  collect: ['수령', 'Collect', '受け取る', '領取', 'รับ'],
  collected: ['수령 완료!', 'Collected!', '受け取り完了！', '領取完成！', 'รับแล้ว!'],
  collect_soon: ['10분 뒤에 받을 수 있어요', 'Come back in 10 minutes', '10分後に受け取れます', '10分鐘後可領取', 'กลับมาอีก 10 นาที'],
  upgrades_title: ['영구 업그레이드', 'Permanent upgrades', '永久アップグレード', '永久升級', 'อัปเกรดถาวร'],
  lv: ['Lv', 'Lv', 'Lv', 'Lv', 'Lv'],
  cost: ['비용', 'Cost', 'コスト', '費用', 'ราคา'],
  max_lv: ['최대', 'MAX', 'MAX', 'MAX', 'MAX'],
  upg_core: ['믹서 코어', 'Mixer Core', 'ミキサーコア', '攪拌核心', 'แกนเครื่องปั่น'],
  upg_spin: ['기본 공전', 'Base Spin', '基本回転', '基礎旋轉', 'การหมุนพื้นฐาน'],
  upg_slots: ['시작 슬롯', 'Start Slots', '開始スロット', '起始欄位', 'ช่องเริ่มต้น'],
  upg_idle: ['방치 수익', 'Idle Income', '放置収入', '放置收益', 'รายได้ฟาร์ม'],
  upg_core_d: ['코어 최대 체력 +10', 'Core max HP +10', 'コア最大HP +10', '核心最大生命 +10', 'HP แกนสูงสุด +10'],
  upg_spin_d: ['기본 각속도 +4%', 'Base spin +4%', '基本回転 +4%', '基礎旋轉 +4%', 'การหมุนพื้นฐาน +4%'],
  upg_slots_d: ['3·6·9레벨에 위성 +1', 'Satellite +1 at Lv 3/6/9', 'Lv3・6・9で衛星 +1', 'Lv3/6/9 衛星 +1', 'ดาวบริวาร +1 ที่ Lv 3/6/9'],
  upg_idle_d: ['농장 시간당 수익 +12%', 'Farm income +12%', '農園収入 +12%', '農場收益 +12%', 'รายได้ฟาร์ม +12%'],
  shop_title: ['상점', 'Shop', 'ショップ', '商店', 'ร้านค้า'],
  shop_sub: ['웹 데모에서는 결제가 열리지 않습니다', 'Purchases are closed in the web demo', 'ウェブデモでは購入できません', '網頁版不開放購買', 'เว็บเดโมยังไม่เปิดการซื้อ'],
  buy: ['구매', 'Buy', '購入', '購買', 'ซื้อ'],
  owned: ['보유 중', 'Owned', '所持済み', '已擁有', 'มีแล้ว'],
  web_only: ['웹에서는 구매할 수 없어요', 'Not available on the web', 'ウェブでは購入できません', '網頁版無法購買', 'ซื้อบนเว็บไม่ได้'],
  settings_title: ['설정', 'Settings', '設定', '設定', 'ตั้งค่า'],
  sound: ['소리', 'Sound', 'サウンド', '音效', 'เสียง'],
  haptics: ['진동', 'Haptics', '振動', '震動', 'การสั่น'],
  language: ['언어', 'Language', '言語', '語言', 'ภาษา'],
  reset: ['초기화', 'Reset save', 'リセット', '重置', 'รีเซ็ต'],
  reset_confirm: ['정말 초기화할까요?', 'Reset all progress?', '本当にリセットしますか？', '確定要重置嗎？', 'รีเซ็ตทั้งหมดหรือไม่?'],
  reset_done: ['초기화 완료', 'Save reset', 'リセット完了', '已重置', 'รีเซ็ตแล้ว'],
  close: ['닫기', 'Close', '閉じる', '關閉', 'ปิด'],
  tray_title: ['위성 투입', 'Insert satellite', '衛星投入', '投入衛星', 'ใส่ดาวบริวาร'],
  insert_cost: ['비용', 'Cost', 'コスト', '費用', 'ราคา'],
  slots_full: ['슬롯이 가득 찼어요', 'Slots are full', 'スロットが一杯です', '欄位已滿', 'ช่องเต็มแล้ว'],
  vortex_wait: ['회오리 충전 중', 'Vortex charging', 'ボルテックス充填中', '漩渦充能中', 'วังวนกำลังชาร์จ'],
  vortex_ready: ['회오리 준비!', 'Vortex ready!', 'ボルテックス準備！', '漩渦就緒！', 'วังวนพร้อม!'],
  guide_spin: ['좌우로 문질러 더 빠르게!', 'Swipe left/right to spin faster!', '左右にスワイプで加速！', '左右滑動加速！', 'ปัดซ้ายขวาให้หมุนเร็วขึ้น!'],
  guide_squeeze: ['아래로 밀어 궤도를 조이면 합체!', 'Pull down to squeeze & merge!', '下に引いて軌道を縮めると合体！', '向下拉收緊軌道就會合體！', 'ดึงลงเพื่อบีบวงโคจรแล้วหลอมรวม!'],
  guide_merge: ['같은 과일끼리 부딪히면 진화!', 'Identical fruits collide and evolve!', '同じ果物がぶつかると進化！', '相同水果相撞就會進化！', 'ผลไม้ชนิดเดียวกันชนกันจะวิวัฒน์!'],
  guide_tap: ['화면을 드래그해 궤도를 돌리세요', 'Drag anywhere to spin the orbit', '画面をドラッグして軌道を回す', '拖曳畫面旋轉軌道', 'ลากหน้าจอเพื่อหมุนวงโคจร'],
  paused: ['일시정지', 'Paused', '一時停止', '暫停', 'หยุดชั่วคราว'],
  resume: ['계속', 'Resume', '再開', '繼續', 'เล่นต่อ'],
  quit_run: ['그만두기', 'Quit run', 'やめる', '退出', 'ออก'],
  restart: ['처음부터', 'Restart', '最初から', '重新開始', 'เริ่มใหม่'],
  toast_slot: ['슬롯이 부족해요', 'No free slot', 'スロット不足', '欄位不足', 'ช่องไม่พอ'],
  ad_na: ['웹에서는 광고를 볼 수 없어요', 'Ads are not available on the web', 'ウェブでは広告を視聴できません', '網頁版無法觀看廣告', 'ดูโฆษณาบนเว็บไม่ได้'],
  score: ['점수', 'Score', 'スコア', '分數', 'คะแนน'],
  wave_clear: ['웨이브 클리어', 'Wave clear', 'ウェーブクリア', '波次完成', 'ผ่านเวฟ'],
  core_word: ['믹서', 'Mixer', 'ミキサー', '攪拌機', 'เครื่องปั่น'],
  threat: ['위협', 'Threat', '脅威', '威脅', 'ภัยคุกคาม'],
  tap_anywhere: ['아무 곳이나 드래그', 'Drag anywhere', 'どこでもドラッグ', '任意處拖曳', 'ลากได้ทุกที่'],
  loading: ['불러오는 중…', 'Loading…', '読み込み中…', '載入中…', 'กำลังโหลด…'],
  wave_incoming: ['웨이브', 'Wave', 'ウェーブ', '波次', 'เวฟ'],
  family_A: ['묵직 철퇴형', 'Heavy Flail', '重撃フレイル', '重擊連枷', 'ลูกตุ้มหนัก'],
  family_B: ['산성 과즙형', 'Acid Juice', '酸性ジュース', '酸性果汁', 'น้ำผลไม้กรด'],
  family_C: ['고속 다탄두형', 'Rapid Seed', '高速多弾頭', '高速多彈頭', 'เมล็ดความเร็วสูง'],
  family_D: ['가시 반사형', 'Spike Reflect', '棘反射', '尖刺反射', 'หนามสะท้อน'],
  family_E: ['군집 자석형', 'Swarm Magnet', '群集磁石', '群集磁鐵', 'ฝูงแม่เหล็ก'],
  mode_stage: ['스테이지', 'Stage', 'ステージ', '關卡', 'ด่าน'],
  mode_infinity: ['무한', 'Endless', 'エンドレス', '無限', 'ไม่สิ้นสุด'],
  result_wave: ['도달 웨이브', 'Waves reached', '到達ウェーブ', '到達波次', 'เวฟที่ไปถึง'],
  combo_merge: ['합체', 'Merges', '合体', '合體', 'หลอมรวม'],
  kill_count: ['처치', 'Kills', '撃破', '擊殺', 'กำจัด'],
  stage_locked_toast: ['이전 스테이지를 먼저 클리어하세요', 'Clear the previous stage first', '前のステージをクリアしてください', '請先通關前一關', 'ผ่านด่านก่อนหน้าก่อน'],
  daily_gift: ['첫 클리어 보상', 'First clear reward', '初回クリア報酬', '首次通關獎勵', 'รางวัลผ่านครั้งแรก'],
  ad_hidden: ['광고 제거됨', 'Ads removed', '広告削除済み', '已移除廣告', 'ลบโฆษณาแล้ว'],
  photoTitle: ['과일토끼 포토존', 'Fruit Rabbit Photo Zone', 'フルーツうさぎ フォトゾーン', '水果兔拍照區', 'โซนถ่ายรูปกระต่ายผลไม้'],
  photoFlip: ['카메라 전환', 'Flip Camera', 'カメラ切替', '切換鏡頭', 'สลับกล้อง'],
  photoUpload: ['앨범 사진', 'Gallery Photo', '写真を選ぶ', '相簿照片', 'เลือกรูป'],
  photoNoCam: ['카메라 권한이 없어 과수원 배경으로 촬영합니다 (🖼️ 앨범 가능)', 'Using orchard backdrop (tap 🖼️ for gallery photo)', '果樹園の背景で撮影中 (🖼️読込可)', '使用果園背景拍攝（可匯入相簿照片）', 'ใช้ฉากสวนผลไม้ (เลือกจากอัลบั้มได้)'],
  photoTabRabbits: ['과일토끼 스티커', 'Fruit Rabbit Stickers', 'スタンプ', '水果兔貼紙', 'สติกเกอร์กระต่าย'],
  photoStickerLocked: ['누적 코인 {n} 달성 시 해금됩니다!', 'Unlocks at {n} total coins!', '累計コイン {n} で開放！', '累計金幣達 {n} 解鎖！', 'ปลดล็อกเมื่อครบ {n} เหรียญ!'],
  photoClear: ['초기화', 'Clear', 'クリア', '清空', 'ล้าง'],
  photoCapture: ['사진 찍기', 'Take Photo', '撮影', '拍照', 'ถ่ายรูป'],
  photoRetake: ['다시 찍기', 'Retake', 'やり直し', '重拍', 'ถ่ายใหม่'],
  photoSave: ['사진 저장', 'Save Photo', '保存', '保存照片', 'บันทึกรูป'],
};

const EXTRA = {};
for (const code of LOCALES) {
  const idx = LOCALES.indexOf(code);
  EXTRA[code] = {};
  for (const k of Object.keys(XT)) EXTRA[code][k] = XT[k][idx];
}

export function makeT(lang) {
  const l = LOCALES.includes(lang) ? lang : 'en';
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
    if (s.startsWith('th')) return 'th';
    if (s.startsWith('en')) return 'en';
  }
  return 'en';
}
