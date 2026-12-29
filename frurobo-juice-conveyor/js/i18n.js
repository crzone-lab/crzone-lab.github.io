// ============================================================================
//  i18n.js — FRUROBO v3.2 localization pack
//    5 languages: ko · en · ja · zh-TW · vi
//    · adds ja / zh-TW / vi to every UI string in TEXT (config.js)
//    · adds the new Orb-standard UI strings (settings · home · reset · photo zone · sticker gift)
//    · adds ja / zh-TW / vi names & descriptions for 18 robots, weapons, stages, upgrades, generals
// ============================================================================
import { TEXT, HEROES, WEAPONS, STAGES, UPGRADES, GENERALS } from './config.js';

const Q = (n) => Number(n).toLocaleString('en-US');

// UI strings that exist in config.js TEXT (ko/en) + new strings for all 5 languages
const TEXT_PACK = {
  ko: {
    // --- v3.2 new ---
    play: '게임 시작', settings: '설정', sfx: '효과음', bgm: '배경 음악', vibration: '진동', back: '돌아가기',
    home: '홈', reset: '다시 시작', lang: '언어',
    helpTitle: '게임 방법',
    kills: '처치', livesLeft: '남은 기체', gameOver: 'GAME OVER', gameOverSub: '로봇을 모두 잃었어요', retry: '다시 하기', activeSlot: '사용 중',
    help1: '손가락으로 좌우로 드래그하거나 ←/→ 키로 과일로봇을 옮겨요.',
    help2: '벌레 머리 위 약점 배지(⚡ 에너지 · 🔥 화염 · ❄ 냉각)와 같은 무기로 때리면 WEAK! ×2.5, 다른 무기는 BLOCK ×0.25예요.',
    help3: '하단 스왑 카드(1~4번 / Q·E)를 눌러 그 자리에서 로봇과 무기를 바꿔 대응! 벌레가 로봇 라인까지 내려와 부딪히면 로봇이 폭발해 기체가 1기 줄어요.',
    help4: '기체 5기로 시작, 모두 잃으면 GAME OVER! 웨이브 10의 장군을 잡으면 스테이지 클리어, 최고 점수를 올리면 포토존 스티커가 열려요.',
    confirmHomeTitle: '타이틀로 돌아갈까요?', confirmHomeMsg: '지금 스테이지의 진행 내용은 사라져요.',
    cancel: '취소', ok: '확인', resetToast: (n) => `스테이지 ${n} 다시 시작! · 주스 도감·업그레이드 유지`,
    hudScore: '점수', hudCore: '코어', hudWave: '웨이브', warning: '경고!', newRobot: '새 로봇', evolved: '진화!',
    waveClear: (n) => `웨이브 클리어 +${n}`,
    statSpd: 'SPD', statAtk: 'ATK', statCoin: 'COIN', statWaveHeal: (n) => `웨이브 +${n}HP`,
    photoTitle: '포토존', photoFlip: '카메라 전환', photoUpload: '앨범 사진',
    photoNoCam: '카메라를 쓸 수 없어 지금 게임 화면으로 촬영해요. 🖼️로 사진을 올려도 돼요.',
    photoTab: '과일로보 스티커', photoClear: '비우기', photoCapture: '사진 찍기', photoRetake: '다시 찍기', photoSave: '사진 저장',
    photoSaved: '사진을 저장했어요!', photoWatermark: 'FRUROBO: BUG BUSTERS',
    locked: '잠김', stickerLocked: (n) => `${Q(n)}점 달성 시 해금!`, stickerReq: (n) => `${Q(n)}점`,
    stickerHint: (n) => `다음 스티커까지 ${Q(n)}점 남았어요`, stickerAll: '모두 해금 완료! 18종 스티커를 마음껏 써 보세요',
    stickerGiftKicker: '🎁 새 스티커 획득!', stickerGiftSub: '포토존에서 사용 가능!', stickerGiftBtn: '확인', stickerGiftCount: (a, b) => `${a}/${b}`,
    // --- v4.3 home exit · reset clarity ---
    exitGame: '게임 나가기', exitConfirmTitle: '게임을 나갈까요?', exitConfirmMsg: '지금까지의 기록은 저장돼요. 게임 포털로 돌아갑니다.', exitOk: '나가기',
    resetHint: '다시 시작 (주스 도감·코인·업그레이드 유지)',
    resetSave: '저장 데이터 초기화', resetSaveTitle: '저장 데이터를 초기화할까요?',
    resetSaveMsg: '코인·업그레이드·최고 점수·주스 도감·스티커가 모두 사라져요. 언어·소리 설정은 유지됩니다.',
    resetSaveOk: '초기화', resetSaveDone: '저장 데이터를 초기화했어요',
  },
  en: {
    play: 'PLAY', settings: 'Settings', sfx: 'Sound FX', bgm: 'Music', vibration: 'Vibration', back: 'Back',
    home: 'Home', reset: 'Restart', lang: 'Language',
    helpTitle: 'How to Play',
    kills: 'KILLS', livesLeft: 'LIVES', gameOver: 'GAME OVER', gameOverSub: 'ALL ROBOTS LOST', retry: 'RETRY', activeSlot: 'ACTIVE',
    help1: 'Drag left/right with your finger or press ←/→ keys to move your fruit robot.',
    help2: 'Match the weakness badge above a bug (⚡ energy · 🔥 blaze · ❄ frost) for WEAK! ×2.5 — any other weapon type only does BLOCK ×0.25.',
    help3: 'Tap a bottom swap card (keys 1–4 / Q·E) to switch robots & weapons on the spot. If a bug reaches the robot line and crashes in, your robot explodes and you lose 1 life.',
    help4: 'You start with 5 robot lives — lose them all and it is GAME OVER. Defeat the Wave 10 General to clear the stage! Higher best scores unlock Photo Zone stickers.',
    confirmHomeTitle: 'Return to the title?', confirmHomeMsg: 'Progress in this stage will be lost.',
    cancel: 'Cancel', ok: 'OK', resetToast: (n) => `Stage ${n} restarted! · Juice dex & upgrades kept`,
    hudScore: 'SCORE', hudCore: 'CORE', hudWave: 'WAVE', warning: 'WARNING!', newRobot: 'NEW ROBOT', evolved: 'EVOLVED!',
    waveClear: (n) => `WAVE CLEAR +${n}`,
    statSpd: 'SPD', statAtk: 'ATK', statCoin: 'COIN', statWaveHeal: (n) => `WAVE +${n}HP`,
    photoTitle: 'Photo Zone', photoFlip: 'Flip Camera', photoUpload: 'Gallery Photo',
    photoNoCam: 'Camera unavailable — using your current game screen. Tap 🖼️ to upload a photo.',
    photoTab: 'FruRobo Stickers', photoClear: 'Clear', photoCapture: 'Take Photo', photoRetake: 'Retake', photoSave: 'Save Photo',
    photoSaved: 'Photo saved!', photoWatermark: 'FRUROBO: BUG BUSTERS',
    locked: 'Locked', stickerLocked: (n) => `Unlocks at ${Q(n)} pts!`, stickerReq: (n) => `${Q(n)} pts`,
    stickerHint: (n) => `${Q(n)} pts to the next sticker`, stickerAll: 'All unlocked! Enjoy all 18 stickers',
    stickerGiftKicker: '🎁 New sticker unlocked!', stickerGiftSub: 'Ready to use in the Photo Zone!', stickerGiftBtn: 'OK', stickerGiftCount: (a, b) => `${a}/${b}`,
    // --- v4.3 home exit · reset clarity ---
    exitGame: 'Exit Game', exitConfirmTitle: 'Leave the game?', exitConfirmMsg: 'Your progress is saved. Returning to the game portal.', exitOk: 'Exit',
    resetHint: 'Restart (juice dex, coins & upgrades kept)',
    resetSave: 'Reset Save Data', resetSaveTitle: 'Reset saved data?',
    resetSaveMsg: 'Coins, upgrades, best score, juice dex and stickers will all be erased. Language and sound settings are kept.',
    resetSaveOk: 'Reset', resetSaveDone: 'Save data reset',
  },
  ja: {
    logoKo: 'フルロボ：バグバスターズ', tagline: 'ベルトを進むバグボット軍団をフルーツ兵器で粉砕せよ！',
    selectStage: 'ステージ選択', upgrade: '強化', best: 'ベスト', clearedStages: 'クリア',
    upgradeTitle: '永久アップグレード', upgradeNote: 'ジュースコインで強化すると全ステージに永久適用されます。', close: '閉じる',
    paused: '一時停止', resume: '再開', restart: 'リスタート', toTitle: 'タイトル',
    score: 'スコア', waveReached: 'ウェーブ', coinsEarned: 'コイン', playAgain: 'もう一度プレイ',
    victory: '勝利', defeat: '敗北', stageClear: 'ステージクリア', stageFail: 'コア破壊', max: 'MAX', buy: '購入',
    wave: 'WAVE', stage: 'ステージ', boss: 'ボス', locked: 'ロック',
    heroSelect: 'ヒーロー選択', heroPick: '出撃リーダーを選択', startWeapon: '初期武器', passive: 'パッシブ', hp: 'コアHP',
    join: '合流', allyHint: '仲間は+ALLYゲートで最大3機まで合流', vibOn: '振動 ON', vibOff: '振動 OFF',
    play: 'ゲーム開始', settings: '設定', sfx: '効果音', bgm: 'BGM', vibration: '振動', back: '戻る',
    home: 'ホーム', reset: 'リスタート', lang: '言語',
    helpTitle: '遊び方',
    kills: '撃破', livesLeft: '残機', gameOver: 'GAME OVER', gameOverSub: 'ロボットを全て失った', retry: 'もう一度', activeSlot: '使用中',
    help1: '指で左右にドラッグ、または←/→キーでフルーツロボットを動かします。',
    help2: 'バグの弱点バッジ（⚡エネルギー・🔥火炎・❄冷却）と同じ武器で攻撃すると WEAK! ×2.5、他の武器は BLOCK ×0.25。',
    help3: '下部のスワップカード（1〜4 / Q·E）で即座にロボットと武器を切替！バグがロボットラインまで降りて衝突するとロボットが爆発し残機が1機減ります。',
    help4: '残機5機からスタート、全て失うと GAME OVER！ウェーブ10の将軍を倒せばステージクリア。ベストスコアを伸ばすとフォトゾーンのステッカーが解放されます。',
    confirmHomeTitle: 'タイトルに戻りますか？', confirmHomeMsg: 'このステージの進行は失われます。',
    cancel: 'キャンセル', ok: '確認', resetToast: (n) => `ステージ${n}をリスタート！・ジュース図鑑・強化は保持`,
    hudScore: 'スコア', hudCore: 'コア', hudWave: 'WAVE', warning: '警告！', newRobot: '新ロボット', evolved: '進化！',
    waveClear: (n) => `ウェーブクリア +${n}`,
    statSpd: '速度', statAtk: '攻撃', statCoin: 'コイン', statWaveHeal: (n) => `ウェーブ +${n}HP`,
    photoTitle: 'フォトゾーン', photoFlip: 'カメラ切替', photoUpload: 'アルバム写真',
    photoNoCam: 'カメラが使えないため今のゲーム画面で撮影します。🖼️から写真も選べます。',
    photoTab: 'フルロボステッカー', photoClear: 'クリア', photoCapture: '撮影', photoRetake: '撮り直す', photoSave: '写真を保存',
    photoSaved: '写真を保存しました！', photoWatermark: 'FRUROBO: BUG BUSTERS',
    stickerLocked: (n) => `${Q(n)}点で解放！`, stickerReq: (n) => `${Q(n)}点`,
    stickerHint: (n) => `次のステッカーまであと${Q(n)}点`, stickerAll: '全解放！18種のステッカーを自由に使おう',
    stickerGiftKicker: '🎁 新ステッカー獲得！', stickerGiftSub: 'フォトゾーンで使えるよ！', stickerGiftBtn: '確認', stickerGiftCount: (a, b) => `${a}/${b}`,
    // --- v4.3 home exit · reset clarity ---
    exitGame: 'ゲーム終了', exitConfirmTitle: 'ゲームを終了しますか？', exitConfirmMsg: 'これまでの記録は保存されます。ゲームポータルに戻ります。', exitOk: '終了',
    resetHint: 'リスタート（ジュース図鑑・コイン・強化は保持）',
    resetSave: 'セーブデータ初期化', resetSaveTitle: 'セーブデータを初期化しますか？',
    resetSaveMsg: 'コイン・強化・ベストスコア・ジュース図鑑・ステッカーがすべて消えます。言語とサウンド設定は保持されます。',
    resetSaveOk: '初期化', resetSaveDone: 'セーブデータを初期化しました',
  },
  'zh-TW': {
    logoKo: '水果機器人：害蟲剋星', tagline: '用水果武器把輸送帶上的害蟲機器人軍團轟成碎片！',
    selectStage: '選擇關卡', upgrade: '強化', best: '最高分', clearedStages: '已通關',
    upgradeTitle: '永久升級', upgradeNote: '用果汁金幣升級後，永久套用於所有關卡。', close: '關閉',
    paused: '暫停', resume: '繼續', restart: '重新開始', toTitle: '標題',
    score: '分數', waveReached: '波次', coinsEarned: '金幣', playAgain: '再玩一次',
    victory: '勝利', defeat: '戰敗', stageClear: '關卡完成', stageFail: '核心破壞', max: 'MAX', buy: '購買',
    wave: '波次', stage: '關卡', boss: '首領', locked: '未解鎖',
    heroSelect: '選擇英雄', heroPick: '選擇出擊隊長', startWeapon: '起始武器', passive: '被動', hp: '核心HP',
    join: '加入', allyHint: '夥伴可透過 +ALLY 閘門最多加入 3 台', vibOn: '震動 ON', vibOff: '震動 OFF',
    play: '開始遊戲', settings: '設定', sfx: '音效', bgm: '背景音樂', vibration: '震動', back: '返回',
    home: '首頁', reset: '重新開始', lang: '語言',
    helpTitle: '玩法說明',
    kills: '擊破', livesLeft: '剩餘機體', gameOver: 'GAME OVER', gameOverSub: '所有機器人已被擊毀', retry: '再來一次', activeSlot: '使用中',
    help1: '用手指左右拖曳，或按 ←/→ 鍵移動水果機器人。',
    help2: '用與害蟲弱點徽章（⚡能量 · 🔥火焰 · ❄冷卻）相同的武器攻擊可造成 WEAK! ×2.5，其他武器只有 BLOCK ×0.25。',
    help3: '點擊下方交換卡（按鍵 1~4 / Q·E）即可立即切換機器人與武器！害蟲降到機器人防線並撞上時，機器人會爆炸並損失 1 台機體。',
    help4: '初始有 5 台機體，全部失去即 GAME OVER！擊敗第 10 波的將軍即可過關，刷新最高分可解鎖拍照區貼紙。',
    confirmHomeTitle: '要返回標題嗎？', confirmHomeMsg: '目前關卡的進度將會消失。',
    cancel: '取消', ok: '確定', resetToast: (n) => `關卡 ${n} 重新開始！· 果汁圖鑑與升級保留`,
    hudScore: '分數', hudCore: '核心', hudWave: '波次', warning: '警告！', newRobot: '新機器人', evolved: '進化！',
    waveClear: (n) => `波次完成 +${n}`,
    statSpd: '速度', statAtk: '攻擊', statCoin: '金幣', statWaveHeal: (n) => `每波 +${n}HP`,
    photoTitle: '拍照區', photoFlip: '切換鏡頭', photoUpload: '相簿照片',
    photoNoCam: '無法使用相機，將以目前遊戲畫面拍攝。也可點 🖼️ 上傳照片。',
    photoTab: '水果機器人貼紙', photoClear: '清空', photoCapture: '拍照', photoRetake: '重拍', photoSave: '儲存照片',
    photoSaved: '照片已儲存！', photoWatermark: 'FRUROBO: BUG BUSTERS',
    stickerLocked: (n) => `達到 ${Q(n)} 分解鎖！`, stickerReq: (n) => `${Q(n)}分`,
    stickerHint: (n) => `距離下一張貼紙還差 ${Q(n)} 分`, stickerAll: '全部解鎖！18 張貼紙任你用',
    stickerGiftKicker: '🎁 獲得新貼紙！', stickerGiftSub: '可在拍照區使用！', stickerGiftBtn: '確定', stickerGiftCount: (a, b) => `${a}/${b}`,
    // --- v4.3 home exit · reset clarity ---
    exitGame: '離開遊戲', exitConfirmTitle: '要離開遊戲嗎？', exitConfirmMsg: '目前的記錄會先保存。將返回遊戲入口。', exitOk: '離開',
    resetHint: '重新開始（果汁圖鑑・金幣・升級保留）',
    resetSave: '重設存檔資料', resetSaveTitle: '要重設存檔資料嗎？',
    resetSaveMsg: '金幣、升級、最高分、果汁圖鑑與貼紙將全部清除。語言與音效設定會保留。',
    resetSaveOk: '重設', resetSaveDone: '已重設存檔資料',
  },
  vi: {
    logoKo: 'FRUROBO: BUG BUSTERS', tagline: 'Nghiền nát đội quân bọ robot trên băng chuyền bằng vũ khí hoa quả!',
    selectStage: 'CHỌN MÀN', upgrade: 'NÂNG CẤP', best: 'KỶ LỤC', clearedStages: 'ĐÃ QUA',
    upgradeTitle: 'Nâng cấp vĩnh viễn', upgradeNote: 'Nâng cấp bằng xu nước ép áp dụng vĩnh viễn cho mọi màn.', close: 'Đóng',
    paused: 'Tạm dừng', resume: 'Tiếp tục', restart: 'Chơi lại', toTitle: 'Trang chính',
    score: 'ĐIỂM', waveReached: 'ĐỢT', coinsEarned: 'XU', playAgain: 'Chơi lại',
    victory: 'CHIẾN THẮNG', defeat: 'THẤT BẠI', stageClear: 'QUA MÀN', stageFail: 'LÕI VỠ', max: 'TỐI ĐA', buy: 'MUA',
    wave: 'ĐỢT', stage: 'MÀN', boss: 'TRÙM', locked: 'Đã khóa',
    heroSelect: 'CHỌN ANH HÙNG', heroPick: 'Chọn robot dẫn đầu', startWeapon: 'Vũ khí đầu', passive: 'Nội tại', hp: 'Lõi HP',
    join: 'Gia nhập', allyHint: 'Đồng đội tham gia qua cổng +ALLY, tối đa 3', vibOn: 'RUNG ON', vibOff: 'RUNG OFF',
    play: 'Chơi ngay', settings: 'Cài đặt', sfx: 'Hiệu ứng âm', bgm: 'Nhạc nền', vibration: 'Rung', back: 'Quay lại',
    home: 'Trang chính', reset: 'Chơi lại', lang: 'Ngôn ngữ',
    helpTitle: 'Cách chơi',
    kills: 'HẠ GỤC', livesLeft: 'LƯỢT CÒN', gameOver: 'GAME OVER', gameOverSub: 'ĐÃ MẤT TẤT CẢ ROBOT', retry: 'CHƠI LẠI', activeSlot: 'ĐANG DÙNG',
    help1: 'Kéo trái/phải bằng ngón tay hoặc dùng phím ←/→ để di chuyển robot trái cây.',
    help2: 'Bắn bọ bằng loại vũ khí trùng huy hiệu điểm yếu (⚡ năng lượng · 🔥 lửa · ❄ băng) sẽ ra WEAK! ×2.5, loại khác chỉ BLOCK ×0.25.',
    help3: 'Chạm thẻ đổi ở dưới (phím 1–4 / Q·E) để đổi robot và vũ khí ngay lập tức! Nếu bọ xuống tới hàng robot và đâm vào, robot nổ và mất 1 mạng.',
    help4: 'Bắt đầu với 5 mạng robot — mất hết là GAME OVER! Hạ Tướng ở đợt 10 để qua màn, điểm cao hơn mở sticker Khu chụp ảnh.',
    confirmHomeTitle: 'Về màn hình chính?', confirmHomeMsg: 'Tiến trình màn này sẽ mất.',
    cancel: 'Huỷ', ok: 'Đồng ý', resetToast: (n) => `Bắt đầu lại màn ${n}! · Giữ bộ sưu tập & nâng cấp`,
    hudScore: 'ĐIỂM', hudCore: 'LÕI', hudWave: 'ĐỢT', warning: 'CẢNH BÁO!', newRobot: 'ROBOT MỚI', evolved: 'TIẾN HOÁ!',
    waveClear: (n) => `QUA ĐỢT +${n}`,
    statSpd: 'Tốc độ', statAtk: 'Công', statCoin: 'Xu', statWaveHeal: (n) => `Mỗi đợt +${n}HP`,
    photoTitle: 'Khu chụp ảnh', photoFlip: 'Đổi camera', photoUpload: 'Ảnh trong máy',
    photoNoCam: 'Không dùng được camera — chụp với màn hình game hiện tại. Chạm 🖼️ để tải ảnh.',
    photoTab: 'Sticker FruRobo', photoClear: 'Xóa hết', photoCapture: 'Chụp ảnh', photoRetake: 'Chụp lại', photoSave: 'Lưu ảnh',
    photoSaved: 'Đã lưu ảnh!', photoWatermark: 'FRUROBO: BUG BUSTERS',
    stickerLocked: (n) => `Mở khoá ở ${Q(n)} điểm!`, stickerReq: (n) => `${Q(n)} điểm`,
    stickerHint: (n) => `Còn ${Q(n)} điểm tới sticker tiếp theo`, stickerAll: 'Đã mở khoá tất cả! Dùng thoải mái 18 sticker',
    stickerGiftKicker: '🎁 Nhận sticker mới!', stickerGiftSub: 'Dùng được trong Khu chụp ảnh!', stickerGiftBtn: 'OK', stickerGiftCount: (a, b) => `${a}/${b}`,
    // --- v4.3 home exit · reset clarity ---
    exitGame: 'Thoát game', exitConfirmTitle: 'Thoát game?', exitConfirmMsg: 'Tiến trình sẽ được lưu lại. Quay về cổng game.', exitOk: 'Thoát',
    resetHint: 'Chơi lại (giữ bộ sưu tập nước ép, xu & nâng cấp)',
    resetSave: 'Xoá dữ liệu lưu', resetSaveTitle: 'Xoá dữ liệu đã lưu?',
    resetSaveMsg: 'Xu, nâng cấp, điểm cao, bộ sưu tập nước ép và sticker sẽ bị xoá hết. Cài đặt ngôn ngữ và âm thanh được giữ lại.',
    resetSaveOk: 'Xoá hết', resetSaveDone: 'Đã xoá dữ liệu lưu',
  },
};

// ---- 18 fruit robots: name · role · weaponLabel · perk · badge (ja / zh-TW / vi) ----
const HERO_PACK = {
  watermelon: {
    ja: { name: 'すいか', role: 'ブレイカー・タンク', weaponLabel: 'プラズマキャノン（3方向）', perk: '頑丈なコアHP130・正面ダメージ-15%', badge: 'コア130・正面-15%' },
    'zh-TW': { name: '西瓜', role: '破陣 · 坦克', weaponLabel: '等離子砲（3發）', perk: '堅固核心HP 130 · 正面傷害 -15%', badge: '核心130 · 正面-15%' },
    vi: { name: 'Dưa hấu', role: 'Đột phá · Đỡ đòn', weaponLabel: 'Pháo plasma (3 hướng)', perk: 'Lõi bền 130 HP · sát thương chính diện -15%', badge: 'Lõi 130 · chính diện -15%' },
  },
  strawberry: {
    ja: { name: 'いちご', role: 'スピード・火力', weaponLabel: '火炎放射器', perk: 'オーバードライブゲージ+25%・移動+25%・攻撃+20%', badge: 'OD+25%' },
    'zh-TW': { name: '草莓', role: '速度 · 火力', weaponLabel: '火焰噴射器', perk: '超載充能 +25% · 移動 +25% · 攻擊 +20%', badge: '超載+25%' },
    vi: { name: 'Dâu tây', role: 'Tốc độ · Hoả lực', weaponLabel: 'Súng phun lửa', perk: 'Nạp quá tải +25% · Tốc độ +25% · Công +20%', badge: 'Nạp OD +25%' },
  },
  avocado: {
    ja: { name: 'アボカド', role: 'サポート・レーザー', weaponLabel: 'プリズムレーザー（貫通）', perk: 'バグのデバフ時間-40%・毎ウェーブコア+8', badge: 'デバフ-40%・ウェーブ+8' },
    'zh-TW': { name: '酪梨', role: '支援 · 雷射', weaponLabel: '稜鏡雷射（貫穿）', perk: '害蟲減益時間 -40% · 每波核心 +8', badge: '減益-40% · 每波+8' },
    vi: { name: 'Bơ', role: 'Hỗ trợ · Laser', weaponLabel: 'Laser lăng kính (xuyên thấu)', perk: 'Giảm thời gian hiệu ứng xấu -40% · mỗi đợt lõi +8', badge: 'Giảm -40% · mỗi đợt +8' },
  },
  pineapple: {
    ja: { name: 'パイナップル', role: '範囲・ファーム', weaponLabel: 'サンダーボルト（連鎖雷）', perk: '連鎖雷・オーバードライブ+4秒・コイン+50%・OD充填+20%', badge: 'OD+4秒・コイン+50%' },
    'zh-TW': { name: '鳳梨', role: '範圍 · 刷金', weaponLabel: '雷電（連鎖閃電）', perk: '連鎖閃電 · 超載 +4秒 · 金幣 +50% · 超載充能 +20%', badge: '超載+4秒 · 金幣+50%' },
    vi: { name: 'Dứa', role: 'Diện rộng · Cày xu', weaponLabel: 'Sấm sét (xích điện)', perk: 'Xích điện · Quá tải +4 giây · xu +50% · nạp OD +20%', badge: 'OD +4giây · xu +50%' },
  },
  kiwi: {
    ja: { name: 'キウイ', role: 'スピード・連射', weaponLabel: 'ラピッドマシンガン（高速連射）', perk: '高速連射の弾幕・攻撃+15%・移動+18%・会心+5%', badge: '攻撃+15%・移動+18%' },
    'zh-TW': { name: '奇異果', role: '速度 · 連射', weaponLabel: '高速機槍（高速連射）', perk: '高速連射彈幕 · 攻擊 +15% · 移動 +18% · 暴擊 +5%', badge: '攻擊+15% · 移動+18%' },
    vi: { name: 'Kiwi', role: 'Tốc độ · Liên thanh', weaponLabel: 'Súng máy bắn nhanh', perk: 'Mưa đạn liên thanh · Công +15% · Tốc độ +18% · Chí mạng +5%', badge: 'Công +15% · Tốc độ +18%' },
  },
  orange: {
    ja: { name: 'オレンジ', role: '爆撃・誘導', weaponLabel: 'ホーミングミサイル（誘導爆撃）', perk: '曲がる誘導ミサイル爆撃・コイン+15%', badge: 'コイン+15%・ミサイル' },
    'zh-TW': { name: '橙子', role: '轟炸 · 導引', weaponLabel: '追蹤飛彈（導引轟炸）', perk: '曲線導引飛彈轟炸 · 金幣 +15%', badge: '金幣+15% · 飛彈' },
    vi: { name: 'Cam', role: 'Ném bom · Truy đuổi', weaponLabel: 'Tên lửa tự dẫn', perk: 'Tên lửa cong tự dẫn · xu +15%', badge: 'Xu +15% · Tên lửa' },
  },
  melon: {
    ja: { name: 'メロン', role: 'サポート・氷結', weaponLabel: 'フリーズゼリー（氷結・鈍化）', perk: 'ゼリー氷結・鈍化・デバフ-30%・毎ウェーブ+6', badge: '氷結・デバフ-30%' },
    'zh-TW': { name: '哈密瓜', role: '支援 · 冰凍', weaponLabel: '冰凍果凍（冰凍 · 減速）', perk: '果凍冰凍減速 · 減益 -30% · 每波 +6', badge: '冰凍 · 減益-30%' },
    vi: { name: 'Dưa gang', role: 'Hỗ trợ · Đóng băng', weaponLabel: 'Thạch băng (đóng băng · làm chậm)', perk: 'Thạch đóng băng · giảm hiệu ứng -30% · mỗi đợt +6', badge: 'Đóng băng · giảm -30%' },
  },
  starfruit: {
    ja: { name: 'スターフルーツ', role: '近接・貫通', weaponLabel: 'ツインソーブレード（回転貫通）', perk: '旋回貫通ソー・攻撃+25%・移動+15%', badge: '攻撃+25%・ソー' },
    'zh-TW': { name: '楊桃', role: '近戰 · 貫穿', weaponLabel: '雙鋸刃（旋轉貫穿）', perk: '環繞平台旋轉貫穿的鋸刃 · 攻擊 +25% · 移動 +15%', badge: '攻擊+25% · 鋸刃' },
    vi: { name: 'Khế', role: 'Cận chiến · Xuyên thấu', weaponLabel: 'Lưỡi cưa đôi (xoay xuyên)', perk: 'Lưỡi cưa xoay quanh bệ và xuyên thấu · Công +25% · Tốc độ +15%', badge: 'Công +25% · Lưỡi cưa' },
  },
  mangosteen: {
    ja: { name: 'マンゴスチン', role: '範囲・爆発', weaponLabel: 'ヴォイドノヴァキャノン（3方向範囲爆発）', perk: '3方向ヴォイドノヴァ弾が範囲爆発・攻撃+40%・OD充填+20%', badge: '攻撃+40%・3方向範囲' },
    'zh-TW': { name: '山竹', role: '範圍 · 爆炸', weaponLabel: '虛空新星砲（3發範圍爆炸）', perk: '3發虛空新星彈造成範圍爆炸 · 攻擊 +40% · 超載充能 +20%', badge: '攻擊+40% · 3發範圍' },
    vi: { name: 'Măng cụt', role: 'Diện rộng · Nổ', weaponLabel: 'Pháo Void Nova (3 tia nổ diện rộng)', perk: '3 tia cầu hư không nổ diện rộng · Công +40% · nạp OD +20%', badge: 'Công +40% · 3 tia diện rộng' },
  },
  dragonfruit: {
    ja: { name: 'ドラゴンフルーツ', role: '火力・火炎', weaponLabel: 'インフェルノドラゴンブレス（ダブル火炎）', perk: 'インフェルノダブルドラゴンブレスで焼き払う・攻撃+50%・OD充填+25%', badge: '攻撃+50%・OD+25%' },
    'zh-TW': { name: '火龍果', role: '火力 · 火焰', weaponLabel: '煉獄龍息（雙重火焰）', perk: '煉獄雙重龍息焚燒全場 · 攻擊 +50% · 超載充能 +25%', badge: '攻擊+50% · 超載+25%' },
    vi: { name: 'Thanh long', role: 'Hoả lực · Lửa', weaponLabel: 'Hơi thở rồng Inferno (lửa đôi)', perk: 'Hơi thở rồng đôi thiêu rụi mọi thứ · Công +50% · nạp OD +25%', badge: 'Công +50% · OD +25%' },
  },
  peach: {
    ja: { name: 'もも', role: 'ヒーラー・サポート', weaponLabel: 'バブルハート弾（回復＋貫通）', perk: '貫通バブルハート命中でコア回復・毎ウェーブ+14・デバフ-30%', badge: 'ウェーブ+14・回復弾' },
    'zh-TW': { name: '水蜜桃', role: '治療 · 支援', weaponLabel: '泡泡愛心彈（治療＋貫穿）', perk: '泡泡愛心彈貫穿並回復核心 · 每波 +14 · 減益 -30%', badge: '每波+14 · 治療彈' },
    vi: { name: 'Đào', role: 'Hồi máu · Hỗ trợ', weaponLabel: 'Đạn tim bong bóng (hồi + xuyên)', perk: 'Đạn tim xuyên thấu hồi lõi · mỗi đợt +14 · giảm hiệu ứng -30%', badge: 'Mỗi đợt +14 · đạn hồi' },
  },
  apple: {
    ja: { name: 'りんご', role: 'バランス・ブルーザー', weaponLabel: 'コアバースト（精密2点射）', perk: '精密2点射・会心率+25%・攻撃+25%', badge: '会心+25%・2点射' },
    'zh-TW': { name: '蘋果', role: '均衡 · 鬥士', weaponLabel: '核心爆發（精準2連射）', perk: '精準2連射 · 暴擊率 +25% · 攻擊 +25%', badge: '暴擊+25% · 2連射' },
    vi: { name: 'Táo', role: 'Cân bằng · Đấu sĩ', weaponLabel: 'Core Burst (2 phát chuẩn xác)', perk: 'Bắn 2 phát chuẩn xác · chí mạng +25% · Công +25%', badge: 'Chí mạng +25% · 2 phát' },
  },
  pear: {
    ja: { name: 'なし', role: 'ノックバック・ガード', weaponLabel: 'ソニックウェーブ（衝撃波ノックバック）', perk: 'ソニックウェーブで敵を押し戻す・攻撃+18%・デバフ-15%', badge: 'コア130・ノックバック' },
    'zh-TW': { name: '梨', role: '擊退 · 守衛', weaponLabel: '音波（衝擊波擊退）', perk: '音波推開敵人並使其停頓 · 攻擊 +18% · 減益 -15%', badge: '核心130 · 擊退' },
    vi: { name: 'Lê', role: 'Đẩy lùi · Phòng thủ', weaponLabel: 'Sóng âm (chấn động đẩy lùi)', perk: 'Sóng âm đẩy lùi và làm choáng · Công +18% · giảm hiệu ứng -15%', badge: 'Lõi 130 · đẩy lùi' },
  },
  grapefruit: {
    ja: { name: 'グレープフルーツ', role: 'スプラッシュ・デバフ', weaponLabel: 'シトラススプレー（腐食酸）', perk: '盾を無視する腐食酸スプレー・デバフ-35%', badge: '腐食・デバフ-35%' },
    'zh-TW': { name: '葡萄柚', role: '濺射 · 減益', weaponLabel: '柑橘噴霧（腐蝕酸液）', perk: '無視護盾的腐蝕噴霧持續傷害 · 減益 -35%', badge: '腐蝕傷害 · 減益-35%' },
    vi: { name: 'Bưởi', role: 'Lan toả · Giảm hiệu ứng', weaponLabel: 'Xịt cam chanh (axit ăn mòn)', perk: 'Xịt axit ăn mòn bỏ qua khiên · giảm hiệu ứng -35%', badge: 'Ăn mòn · giảm -35%' },
  },
  pomegranate: {
    ja: { name: 'ざくろ', role: 'クラスターボマー', weaponLabel: 'ルビークラスター（5粒分裂爆発）', perk: 'ルビー弾爆発後5粒の種が分裂再爆発・攻撃+30%・会心+10%', badge: '攻撃+30%・クラスター' },
    'zh-TW': { name: '石榴', role: '集束轟炸', weaponLabel: '紅寶石集束（5粒分裂爆炸）', perk: '紅寶石彈爆炸後分裂5顆種子連鎖爆炸 · 攻擊 +30% · 暴擊 +10%', badge: '攻擊+30% · 集束' },
    vi: { name: 'Lựu', role: 'Ném bom chùm', weaponLabel: 'Chùm hồng ngọc (nổ tách 5 hạt)', perk: 'Đạn hồng ngọc nổ tách 5 hạt nổ tiếp · Công +30% · chí mạng +10%', badge: 'Công +30% · chùm' },
  },
  papaya: {
    ja: { name: 'パパイヤ', role: '散弾・近中距離', weaponLabel: 'シードショットガン（5発扇状）', perk: '5発扇状の種の雨・攻撃+18%・移動+15%・会心+5%', badge: '移動+15%・散弾' },
    'zh-TW': { name: '木瓜', role: '散彈 · 中近距', weaponLabel: '種子霰彈槍（5發扇形）', perk: '5發扇形種子彈雨 · 攻擊 +18% · 移動 +15% · 暴擊 +5%', badge: '移動+15% · 散彈' },
    vi: { name: 'Đu đủ', role: 'Đạn tán · Tầm gần-trung', weaponLabel: 'Súng săn hạt (5 tia quạt)', perk: '5 tia hạt hình quạt · Công +18% · Tốc độ +15% · Chí mạng +5%', badge: 'Tốc độ +15% · Đạn tán' },
  },
  fig: {
    ja: { name: 'いちじく', role: 'コントロール・吸引', weaponLabel: 'シンギュラリティヴォルテックス（吸引・鈍化）', perk: 'シンギュラリティが敵を吸い込み減速・継続ダメージ・攻撃+40%', badge: '攻撃+40%・ブラックホール' },
    'zh-TW': { name: '無花果', role: '控制 · 吸取', weaponLabel: '奇點漩渦（黑洞吸入 · 減速）', perk: '奇點漩渦如黑洞吸引敵人並減速、持續傷害 · 攻擊 +40%', badge: '攻擊+40% · 黑洞吸入' },
    vi: { name: 'Sung', role: 'Khống chế · Hút', weaponLabel: 'Xoáy kỳ dị (hút lỗ đen · làm chậm)', perk: 'Xoáy kỳ dị hút kẻ địch như lỗ đen, làm chậm và nghiền · Công +40%', badge: 'Công +40% · hút lỗ đen' },
  },
  lemon: {
    ja: { name: 'レモン', role: 'スピード・腐食', weaponLabel: 'コロシブレーザーノヴァ（貫通酸レーザー）', perk: '貫通酸レーザーが盾を無視し強力に腐食・移動+20%・攻撃+42%', badge: '攻撃+42%・移動+20%' },
    'zh-TW': { name: '檸檬', role: '速度 · 腐蝕', weaponLabel: '腐蝕雷射新星（貫穿酸蝕雷射）', perk: '貫穿酸蝕雷射無視護盾並強力腐蝕 · 移動 +20% · 攻擊 +42%', badge: '攻擊+42% · 移動+20%' },
    vi: { name: 'Chanh', role: 'Tốc độ · Ăn mòn', weaponLabel: 'Corrosive Laser Nova (laser axit xuyên thấu)', perk: 'Laser axit xuyên thấu bỏ qua khiên và ăn mòn mạnh · Tốc độ +20% · Công +42%', badge: 'Công +42% · Tốc độ +20%' },
  },
};

// ---- weapons (name + evoName) ----
const WEAPON_PACK = {
  blaster: { ja: ['フルートプラズマブラスター', 'メガプラズマノヴァ'], 'zh-TW': ['水果等離子砲', '超級等離子新星'], vi: ['Súng plasma trái cây', 'Siêu tân tinh plasma'] },
  rapid: { ja: ['ラピッドマシンガン', 'ハイパーバルカン'], 'zh-TW': ['高速機槍', '超速火神砲'], vi: ['Súng máy bắn nhanh', 'Vulcan siêu tốc'] },
  laser: { ja: ['貫通レーザービーム', 'プリズムレーザー'], 'zh-TW': ['貫穿雷射光束', '稜鏡雷射'], vi: ['Tia laser xuyên thấu', 'Laser lăng kính'] },
  missile: { ja: ['ホーミングミサイルポッド', 'ストロベリーバラージ'], 'zh-TW': ['追蹤飛彈莢艙', '草莓彈幕'], vi: ['Giàn tên lửa tự dẫn', 'Mưa tên lửa dâu'] },
  saw: { ja: ['ツインソーブレード', 'ツインサイクロンブレード'], 'zh-TW': ['雙鋸刃', '雙旋風鋸刃'], vi: ['Lưỡi cưa đôi', 'Lưỡi cưa song lốc xoáy'] },
  jelly: { ja: ['フリーズスロージェリーキャノン', 'アブソリュートゼロジェリー'], 'zh-TW': ['冰凍減速果凍砲', '絕對零度果凍'], vi: ['Pháo thạch làm chậm đóng băng', 'Thạch tuyệt đối không độ'] },
  plasma: { ja: ['プラズマキャノン', 'メガプラズマノヴァ'], 'zh-TW': ['等離子砲', '超級等離子新星'], vi: ['Pháo plasma', 'Siêu tân tinh plasma'] },
  flame: { ja: ['火炎放射器', 'ブラッドオレンジインフェルノ'], 'zh-TW': ['火焰噴射器', '血橙煉獄'], vi: ['Súng phun lửa', 'Hoả ngục cam huyết'] },
  prism: { ja: ['プリズムレーザー', 'トリプルプリズムレーザー'], 'zh-TW': ['稜鏡雷射', '三連稜鏡雷射'], vi: ['Laser lăng kính', 'Laser lăng kính ba tia'] },
  thunder: { ja: ['サンダーボルト', 'サンダーボルトチェーン'], 'zh-TW': ['雷電', '雷電連鎖'], vi: ['Sấm sét', 'Xích sấm sét'] },
  chain: { ja: ['エレクトリックチェーンライトニング', 'サンダーボルトチェーン'], 'zh-TW': ['電擊連鎖閃電', '雷電連鎖'], vi: ['Xích điện điện giật', 'Xích sấm sét'] },
  void: { ja: ['ヴォイドキャノン', 'アビスヴォイドノヴァ'], 'zh-TW': ['虛空砲', '深淵虛空新星'], vi: ['Pháo hư không', 'Tân tinh hư không vực thẳm'] },
  dragonfire: { ja: ['ドラゴンブレス', 'インフェルナルドラゴンブレス'], 'zh-TW': ['龍息', '煉獄龍息'], vi: ['Hơi thở rồng', 'Hơi thở rồng địa ngục'] },
  heart: { ja: ['バブルハート弾', 'ラブバブルハート'], 'zh-TW': ['泡泡愛心彈', '愛心泡泡'], vi: ['Đạn tim bong bóng', 'Tim bong bóng tình yêu'] },
  coreburst: { ja: ['コアバースト', 'クリムソンコアバレット'], 'zh-TW': ['核心爆發', '緋紅核心狙擊'], vi: ['Core Burst', 'Barrett lõi đỏ thẫm'] },
  sonic: { ja: ['ソニックウェーブ', 'ハイパーソニックノヴァ'], 'zh-TW': ['音波衝擊', '超音波新星'], vi: ['Sóng âm', 'Siêu sóng âm'] },
  acidspray: { ja: ['シトラススプレー', 'コロシブシトラスストーム'], 'zh-TW': ['柑橘噴霧', '腐蝕柑橘風暴'], vi: ['Xịt cam chanh', 'Bão cam chanh ăn mòn'] },
  ruby: { ja: ['ルビークラスター', 'ガーネットクラスターノヴァ'], 'zh-TW': ['紅寶石集束', '石榴石集束新星'], vi: ['Chùm hồng ngọc', 'Tân tinh chùm ngọc hồng lựu'] },
  seedgun: { ja: ['シードショットガン', 'パパイヤシードストーム'], 'zh-TW': ['種子霰彈槍', '木瓜種子風暴'], vi: ['Súng săn hạt', 'Bão hạt đu đủ'] },
  vortex: { ja: ['パープルヴォルテックス', 'シンギュラリティヴォルテックス'], 'zh-TW': ['紫色漩渦', '奇點漩渦'], vi: ['Xoáy tím', 'Xoáy kỳ dị'] },
  acidbeam: { ja: ['アシッドビーム', 'コロシブレーザーノヴァ'], 'zh-TW': ['酸液光束', '腐蝕雷射新星'], vi: ['Tia axit', 'Tân tinh laser ăn mòn'] },
  // v4.6 LEGENDARY hangar weapons
  voidnova: { ja: ['ヴォイドノヴァキャノン', 'アビスヴォイドノヴァ'], 'zh-TW': ['虛空新星砲', '深淵虛空新星'], vi: ['Pháo Void Nova', 'Void Nova vực thẳm'] },
  infernodragon: { ja: ['インフェルノドラゴンブレス', 'インフェルナルアポカリプスブレス'], 'zh-TW': ['煉獄龍息', '煉獄天啟龍息'], vi: ['Hơi thở rồng Inferno', 'Hơi thở tận thế Inferno'] },
  singularity: { ja: ['シンギュラリティヴォルテックス', 'イベントホライズンヴォルテックス'], 'zh-TW': ['奇點漩渦', '視界地平線漩渦'], vi: ['Xoáy kỳ dị', 'Xoáy chân trời sự kiện'] },
  corrosivebeam: { ja: ['コロシブレーザーノヴァ', 'アシッドアポカリプスビーム'], 'zh-TW': ['腐蝕雷射新星', '酸液天啟光束'], vi: ['Corrosive Laser Nova', 'Tia axit tận thế'] },
};

// ---- upgrades ----
const UPGRADE_PACK = {
  atk: {
    ja: { name: '攻撃力強化', desc: '全武器ダメージ +8% / Lv' },
    'zh-TW': { name: '攻擊力強化', desc: '所有武器傷害 +8% / 級' },
    vi: { name: 'Tăng sức công', desc: 'Sát thương mọi vũ khí +8% / cấp' },
  },
  hp: {
    ja: { name: 'ジュースコアHP', desc: 'コア最大HP +10 / Lv' },
    'zh-TW': { name: '果汁核心HP', desc: '核心最大生命 +10 / 級' },
    vi: { name: 'HP lõi nước ép', desc: 'HP tối đa của lõi +10 / cấp' },
  },
  od: {
    ja: { name: 'オーバードライブ時間', desc: '自動掃討の持続 +0.5秒 / Lv' },
    'zh-TW': { name: '超載時間', desc: '自動掃蕩持續 +0.5 秒 / 級' },
    vi: { name: 'Thời gian Overdrive', desc: 'Thời gian tự động quét +0.5 giây / cấp' },
  },
};

// ---- stages & generals ----
const STAGE_PACK = {
  1: { ja: { name: 'ステージ1・ライン7', boss: 'スタッグ将軍' }, 'zh-TW': { name: '關卡 1 · 產線 7', boss: '鍬形蟲將軍' }, vi: { name: 'Màn 1 · Dây chuyền 7', boss: 'Tướng Stagblade' } },
  2: { ja: { name: 'ステージ2・瓶詰室', boss: 'ヘラクレスコマンダー' }, 'zh-TW': { name: '關卡 2 · 裝瓶室', boss: '赫拉克勒斯指揮官' }, vi: { name: 'Màn 2 · Khu chiết chai', boss: 'Tư lệnh Hercules' } },
  3: { ja: { name: 'ステージ3・女王の巣', boss: 'クインビー提督' }, 'zh-TW': { name: '關卡 3 · 女王蜂巢', boss: '蜂后提督' }, vi: { name: 'Màn 3 · Tổ ong chúa', boss: 'Đô đốc Ong Chúa' } },
};
const GENERAL_PACK = {
  stag: {
    ja: { name: 'スタッグ将軍', title: 'スタッグビートル将軍' },
    'zh-TW': { name: '鍬形蟲將軍', title: '鍬形蟲大將' },
    vi: { name: 'Tướng Stagblade', title: 'Thống soái bọ sừng' },
  },
  hercules: {
    ja: { name: 'ヘラクレスコマンダー', title: 'カブトムシ総司令官' },
    'zh-TW': { name: '赫拉克勒斯指揮官', title: '獨角仙總司令' },
    vi: { name: 'Tư lệnh Hercules', title: 'Tổng tư lệnh bọ hung' },
  },
  queen: {
    ja: { name: 'クインビー提督', title: '女王蜂提督' },
    'zh-TW': { name: '蜂后提督', title: '女王蜂上將' },
    vi: { name: 'Đô đốc Ong Chúa', title: 'Đô đốc ong chúa' },
  },
};

function mergeField(obj, field, pack) {
  if (!obj || !pack) return;
  for (const lang in pack) {
    const v = pack[lang];
    if (v === undefined) continue;
    if (!obj[field]) obj[field] = {};
    if (obj[field][lang] === undefined) obj[field][lang] = v;
  }
}

// ---- v4.2 4-in-1 JUICE TANK HYBRID strings (ko · en · ja · zh-TW · vi) ----
const JUICE_TEXT = {
  ko: {
    juiceDex: '주스 도감', juiceTap: 'TAP!', juiceAtkBuff: '공격 +25%', juiceRateBuff: '연사 +25%', juiceHealBuff: '실드 회복',
    tsunamiCitrus: '시트러스 쓰나미!', tsunamiBerry: '베리 슬러시 쓰나미!',
    bottleKicker: '스페셜 주스 완성!', bottleSold: (n) => `자동 판매 +${n} 코인`, bottleDex: (a, b) => `주스 도감 ${a}/${b}`,
    offlineBanner: (n) => `자리 비운 동안 +${n} 코인!`, offlineSub: '오프라인 자동 착즙 보상',
  },
  en: {
    juiceDex: 'JUICE DEX', juiceTap: 'TAP!', juiceAtkBuff: 'ATK +25%', juiceRateBuff: 'RATE +25%', juiceHealBuff: 'SHIELD HEAL',
    tsunamiCitrus: 'CITRUS TSUNAMI!', tsunamiBerry: 'BERRY SLUSH TSUNAMI!',
    bottleKicker: 'SPECIAL JUICE READY!', bottleSold: (n) => `AUTO-SOLD +${n} COINS`, bottleDex: (a, b) => `JUICE DEX ${a}/${b}`,
    offlineBanner: (n) => `Away bonus: +${n} coins!`, offlineSub: 'OFFLINE AUTO-JUICING REWARD',
  },
  ja: {
    juiceDex: 'ジュース図鑑', juiceTap: 'TAP!', juiceAtkBuff: '攻撃 +25%', juiceRateBuff: '連射 +25%', juiceHealBuff: 'シールド回復',
    tsunamiCitrus: 'シトラス・ツナミ！', tsunamiBerry: 'ベリースラッシュ・ツナミ！',
    bottleKicker: 'スペシャルジュース完成！', bottleSold: (n) => `自動販売 +${n} コイン`, bottleDex: (a, b) => `ジュース図鑑 ${a}/${b}`,
    offlineBanner: (n) => `留守中に +${n} コイン！`, offlineSub: 'オフライン自動搾汁ボーナス',
  },
  'zh-TW': {
    juiceDex: '果汁圖鑑', juiceTap: 'TAP!', juiceAtkBuff: '攻擊 +25%', juiceRateBuff: '連射 +25%', juiceHealBuff: '護盾回復',
    tsunamiCitrus: '柑橘海嘯！', tsunamiBerry: '莓果冰沙海嘯！',
    bottleKicker: '特調果汁完成！', bottleSold: (n) => `自動販售 +${n} 金幣`, bottleDex: (a, b) => `果汁圖鑑 ${a}/${b}`,
    offlineBanner: (n) => `離開期間 +${n} 金幣！`, offlineSub: '離線自動榨汁獎勵',
  },
  vi: {
    juiceDex: 'BỘ SƯU TẬP NƯỚC ÉP', juiceTap: 'TAP!', juiceAtkBuff: 'CÔNG +25%', juiceRateBuff: 'TỐC BẮN +25%', juiceHealBuff: 'HỒI GIÁP',
    tsunamiCitrus: 'SÓNG THẦN CAM QUÝT!', tsunamiBerry: 'SÓNG THẦN SINH TỐ DÂU!',
    bottleKicker: 'NƯỚC ÉP ĐẶC BIỆT HOÀN THÀNH!', bottleSold: (n) => `BÁN TỰ ĐỘNG +${n} XU`, bottleDex: (a, b) => `BỘ SƯU TẬP ${a}/${b}`,
    offlineBanner: (n) => `Lúc vắng mặt +${n} xu!`, offlineSub: 'THƯỞNG VẮT NƯỚC TỰ ĐỘNG',
  },
};

// ---- v4.6 ROBOT HANGAR / SHOP strings (ja · zh-TW · vi; ko/en live in config.js TEXT) ----
const SHOP_TEXT = {
  ja: {
    shopTitle: 'ロボット格納庫', shopKicker: 'ROBOT HANGAR · SHOP', shopAdd: 'ロボット追加', shopAddHint: 'ショップ',
    shopOwnedBadge: (a, b) => `所持 ${a}/${b}`, shopSecFree: '初期所持', shopSecRare: '強化ロボット', shopSecEpic: '特殊武器ロボット', shopSecLegendary: '伝説の新武器',
    shopBuy: (n) => `🪙 ${n} コインで購入`, shopOwnedBtn: '✓ 所持中 · 出撃選択', shopActiveBtn: '★ 出撃中',
    shopNotEnough: (n) => `コインが${n}枚足りません！ステージをクリアして集めましょう`, shopBought: (name) => `${name} 解禁完了！`, shopSelected: (name) => `${name} を出撃ロボットに選択！`,
    shopNote: 'プレイ・ステージクリアで集めたジュースコインで解禁するゲーム内ショップです。（現金決済なし）', shopAllOwned: '18種のロボットをすべて解禁！', shopClose: '閉じる', statCrit: '会心',
  },
  'zh-TW': {
    shopTitle: '機器人機庫', shopKicker: 'ROBOT HANGAR · SHOP', shopAdd: '新增機器人', shopAddHint: '商店',
    shopOwnedBadge: (a, b) => `擁有 ${a}/${b}`, shopSecFree: '基本擁有', shopSecRare: '強化機器人', shopSecEpic: '特殊武器機器人', shopSecLegendary: '傳說新武器',
    shopBuy: (n) => `🪙 ${n} 金幣購買`, shopOwnedBtn: '✓ 已擁有 · 選擇出擊', shopActiveBtn: '★ 出擊中',
    shopNotEnough: (n) => `還差 ${n} 金幣！通關關卡來收集吧`, shopBought: (name) => `${name} 解鎖完成！`, shopSelected: (name) => `已選擇 ${name} 為出擊機器人！`,
    shopNote: '用遊玩與通關獲得的果汁金幣解鎖的遊戲內商店。（無現金支付）', shopAllOwned: '18種機器人全部解鎖！', shopClose: '關閉', statCrit: '暴擊',
  },
  vi: {
    shopTitle: 'XƯỞNG ROBOT', shopKicker: 'ROBOT HANGAR · SHOP', shopAdd: 'Thêm robot', shopAddHint: 'Cửa hàng',
    shopOwnedBadge: (a, b) => `Sở hữu ${a}/${b}`, shopSecFree: 'Cơ bản', shopSecRare: 'Robot nâng cấp', shopSecEpic: 'Robot vũ khí đặc biệt', shopSecLegendary: 'Vũ khí huyền thoại mới',
    shopBuy: (n) => `🪙 Mua ${n} xu`, shopOwnedBtn: '✓ Đã sở hữu · Chọn xuất trận', shopActiveBtn: '★ Đang xuất trận',
    shopNotEnough: (n) => `Thiếu ${n} xu! Hãy qua màn để kiếm thêm nhé`, shopBought: (name) => `Đã mở khóa ${name}!`, shopSelected: (name) => `Đã chọn ${name} làm robot xuất trận!`,
    shopNote: 'Cửa hàng trong game — mở khóa bằng xu nước ép kiếm khi chơi và qua màn. (Không có thanh toán tiền thật)', shopAllOwned: 'Đã mở khóa đủ 18 robot!', shopClose: 'Đóng', statCrit: 'Chí mạng',
  },
};

let _applied = false;
export function applyI18nPack() {
  if (_applied) return;
  _applied = true;
  for (const lang in TEXT_PACK) {
    if (!TEXT[lang]) TEXT[lang] = {};
    for (const k in TEXT_PACK[lang]) if (TEXT[lang][k] === undefined) TEXT[lang][k] = TEXT_PACK[lang][k];
  }
  // make sure ko/en also get the new keys (they were added above too)
  for (const l of ['ko', 'en']) for (const k in TEXT_PACK[l]) if (TEXT[l][k] === undefined) TEXT[l][k] = TEXT_PACK[l][k];
  // v4.2 juice tank hybrid strings
  for (const lang in JUICE_TEXT) {
    if (!TEXT[lang]) TEXT[lang] = {};
    for (const k in JUICE_TEXT[lang]) if (TEXT[lang][k] === undefined) TEXT[lang][k] = JUICE_TEXT[lang][k];
  }
  // v4.6 robot hangar / shop strings (ja · zh-TW · vi)
  for (const lang in SHOP_TEXT) {
    if (!TEXT[lang]) TEXT[lang] = {};
    for (const k in SHOP_TEXT[lang]) if (TEXT[lang][k] === undefined) TEXT[lang][k] = SHOP_TEXT[lang][k];
  }

  for (const h of HEROES) {
    const p = HERO_PACK[h.id]; if (!p) continue;
    for (const lang in p) {
      for (const f in p[lang]) {
        if (!h[f]) h[f] = {};
        if (h[f][lang] === undefined) h[f][lang] = p[lang][f];
      }
    }
  }
  for (const id in WEAPON_PACK) {
    const w = WEAPONS[id]; if (!w) continue;
    for (const lang in WEAPON_PACK[id]) {
      const [nm, evo] = WEAPON_PACK[id][lang];
      if (!w.name) w.name = {};
      if (!w.evoName) w.evoName = {};
      if (w.name[lang] === undefined) w.name[lang] = nm;
      if (w.evoName[lang] === undefined) w.evoName[lang] = evo;
    }
  }
  for (const s of STAGES) {
    const p = STAGE_PACK[s.id]; if (!p) continue;
    mergeField(s, 'name', Object.fromEntries(Object.entries(p).map(([l, v]) => [l, v.name])));
    mergeField(s, 'boss', Object.fromEntries(Object.entries(p).map(([l, v]) => [l, v.boss])));
  }
  for (const k in UPGRADE_PACK) {
    const u = UPGRADES[k]; if (!u) continue;
    mergeField(u, 'name', Object.fromEntries(Object.entries(UPGRADE_PACK[k]).map(([l, v]) => [l, v.name])));
    mergeField(u, 'desc', Object.fromEntries(Object.entries(UPGRADE_PACK[k]).map(([l, v]) => [l, v.desc])));
  }
  for (const k in GENERAL_PACK) {
    const g = GENERALS[k]; if (!g) continue;
    mergeField(g, 'name', Object.fromEntries(Object.entries(GENERAL_PACK[k]).map(([l, v]) => [l, v.name])));
    mergeField(g, 'title', Object.fromEntries(Object.entries(GENERAL_PACK[k]).map(([l, v]) => [l, v.title])));
  }
}
