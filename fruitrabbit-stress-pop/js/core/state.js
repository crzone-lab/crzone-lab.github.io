/* ==========================================================================
 fruitrabbit stress pop - Advanced Game Core Business Logic (Final Precision with Save Option)
 ========================================================================== */



// ==========================================================================
// 1. 게임 상태 및 글로벌 변수
// ==========================================================================
var game = {
  score: 0,
  stage: 1,
  bestScore: parseInt(localStorage.getItem('fr_best_score')) || 0,
  stageProgress: 0,
  basePopSpeed: 750,      // 캐릭터 출현 유지 시간 (기존 1100에서 가속)
  spawnInterval: 950,     // 출현 주기 (기존 1400에서 가속)
  isPlaying: false,
  activeTool: 'hammer',   // 'hammer' 고정
  timeLeft: 60,
  stageTargetScores: [1500, 3500, 5500, 8000, 11000, 15000],
  collectedStickers: (() => {
    try {
      return JSON.parse(localStorage.getItem('fr_collected_stickers')) || [];
    } catch(e) {
      return [];
    }
  })(),
  stageTimerId: null,
  sfxEnabled: true,
  bgmEnabled: true,
  vibrateEnabled: true,
  userFaceBalls: [],     // 사용자가 촬영/업로드한 3D 무광 얼굴 볼 이미지 (DataURL) 배열 (최대 6개)
  userFaceImages: [],    // 캔버스 드로잉을 위한 이미지 캐시 객체 배열 (최대 6개)
  viewportScale: 1.0,     // [논리 스케일링]: 모바일용 뷰포트 배율 비율
  viewportScaleX: 1.0,    // [논리 스케일링 X]: 망치/커서 X축 스케일 배율
  viewportScaleY: 1.0,    // [논리 스케일링 Y]: 망치/커서 Y축 스케일 배율
  
  // 사용자가 배경 흰색 박스를 삭제한 PNG 이미지 캐시
  cleanedAssets: {
    hammer: null
  },
  
  // 모든 기본 캐릭터는 100% 견고한 내장 3D 벡터 엔진으로 드로잉하여 이미지 바둑판 격자와 몸통 완벽 차단!
  animals: ['ax', 'c', 'cat', 'd', 'f', 'h', 'l', 'm', 'n', 'sn', 't'],
  speechTexts: [],
  isPaused: false,
  isPickingImage: false,
  lang: 'ko',

  // 오디오 파일 설정
  sounds: {
    bgm: null,
    hitHammer: null,
    spawn: null,
    levelUp: null,
    eventSpawn: null
  }
};

const translations = {
  ko: {
    title_stress: "STRESS",
    title_pop: "POP!",
    hammer: "뿅망치",
    edit_bubble: "말풍선편집",
    settings: "설정",
    take_photo: "사진 찍기",
    gallery: "갤러리",
    stickerbook: "스티커북",
    splash_desc: "무광 3D 토이 동물들을 뿅망치로 때려잡으며<br>일상의 모든 스트레스를 시원하게 날려버리세요!",
    camera_guide: "원형 가이드라인에 얼굴을 맞춰주세요",
    switch_camera: "카메라 전환",
    btn_capture: "찰칵 촬영하기",
    settings_title: "게임 설정",
    setting_sfx: "효과음 (SFX)",
    setting_sfx_desc: "타격 및 연출 소리를 켭니다",
    setting_bgm: "배경음악 (BGM)",
    setting_bgm_desc: "신나는 판타지 멜로디 음악",
    setting_vibrate: "진동 피드백 (Vibration)",
    setting_vibrate_desc: "타격 성공 시 햅틱 피드백 제공 (모바일)",
    privacy_policy: "개인정보처리방침",
    open_source_license: "오픈소스 라이선스",
    save_settings: "설정 완료",
    privacy_title: "개인정보처리방침",
    privacy_h1: "1. 수집하는 개인정보 항목",
    privacy_p1: "본 게임('fruitrabbit stress pop')은 사용자의 카메라 촬영 및 사진 업로드 기능을 통한 3D 피규어 캐릭터 생성 기능을 제공합니다.",
    privacy_h2: "2. 개인정보의 처리 및 보관 장소",
    privacy_p2: "<strong>중요:</strong> 사용자가 업로드하거나 카메라로 촬영한 모든 이미지 데이터는 <u>서버로 전송되거나 저장되지 않으며</u>, 사용자의 <strong>웹 브라우저 및 기기 로컬 메모리(Client-side) 내에서만 실시간으로 100% 처리</strong>됩니다.",
    privacy_h3: "3. 카메라 권한 안내",
    privacy_p3: "카메라 권한은 오직 게임 내 캐릭터에 사용할 실시간 본인 얼굴 사진을 촬영하고 3D 볼 변환 필터를 씌우기 위한 목적으로만 일시적으로 사용됩니다. 원하지 않는 경우 파일 선택 기능을 통해 기기 내 저장된 이미지를 대신 활용할 수 있습니다.",
    privacy_h4: "4. 개인정보의 제3자 제공",
    privacy_p4: "본 게임은 어떠한 경우에도 사용자의 원본 이미지나 변환된 캐릭터 이미지 데이터를 수집, 전송, 마케팅에 이용하거나 제3자에게 배포 및 제공하지 않습니다. 안심하고 즐겨주시기 바랍니다.",
    confirm: "확인",
    license_title: "오픈소스 라이선스 명세",
    license_desc: "본 게임은 구글 플레이 배포 심사 기준을 철저히 준수하며, 아래의 오픈소스 라이브러리 및 라이선스를 사용합니다.",
    license_confirm: "라이선스 확인 완료",
    cropper_title: "얼굴 피규어 맞추기",
    cropper_desc: "사진을 드래그하여 움직이고, 슬라이더로 크기를 조절하여 푸른색 원형 가이드 안에 얼굴을 맞춰주세요.",
    cropper_zoom: "크기 조절",
    cancel: "취소",
    create_confirm: "생성 완료",
    speech_title: "말풍선 편집",
    speech_desc: "타격 시 나타날 말풍선 문구를 자유롭게 관리하세요.",
    speech_placeholder: "새 문구 입력 (예: 아파요!)",
    add: "추가",
    success_title: "생성 완료!",
    success_desc: "나만의 무광 3D 피규어 볼이 성공적으로 생성되었습니다!<br>확인 버튼을 누르면 즉시 게임이 시작됩니다.",
    success_ok: "확인 (OK)",
    stickerbook_title: "🐰 과일토끼 스티커북",
    sticker_collected_prefix: "스티커 수집 완료:",
    stage_clear_title: "STAGE CLEAR! 🌟",
    stage_clear_desc: "축하합니다! 스테이지 목표 점수를 달성했습니다.<br>새로운 과일토끼 스티커를 선물로 드립니다!",
    stage_clear_ok: "스티커 획득 & 다음 스테이지 도전",
    failed_title: "MISSION FAILED",
    failed_desc: "아쉽습니다! 제한 시간 안에 목표 점수를 도달하지 못했습니다.<br>다시 한 번 도전해 보세요!",
    failed_retry: "다시 도전하기 (Retry)",
    
    // JS Strings
    err_only_images: "이미지 파일만 선택 가능합니다.",
    err_camera_denied: "카메라 권한을 얻을 수 없습니다. 설정에서 허용해주시거나, 기기에서 카메라를 찾을 수 없는 경우 사진 선택(파일 업로드) 버튼으로 나만의 피규어 볼을 생성할 수 있습니다!",
    err_image_processing: "이미지 변형 연산 중 오류가 발생했습니다. 다른 사진을 이용해 주시기 바랍니다.",
    sfx_fullscreen_blocked_alert: "현재 브라우저(예: 아이폰 Safari 등)에서는 풀스크린 기능이 차단되어 있습니다.\n완벽한 전체화면을 원하시면 하단 메뉴에서 '홈 화면에 추가'를 이용해 앱처럼 실행해주세요.",
    no_speech_bubbles: "말풍선 문구가 없습니다.",
    sticker_strawberry: "🍓 달콤 딸기토끼",
    sticker_grape: "🍇 수정 포도토끼",
    sticker_orange: "🍊 태양 오렌지토끼",
    sticker_watermelon: "🍉 수박 줄무늬토끼",
    sticker_peach: "🍑 핑크 복숭아토끼",
    sticker_melon: "👑 로열 황금멜론토끼",
    sticker_download_hint: "터치 시 스티커 다운로드 📥",
    sticker_unlock_hint: "STAGE {stage} 클리어 시 획득",
    sticker_download_complete: "📥 {name} 스티커 다운로드 완료!",
    sticker_reward_name: "{name} 스티커",
    ready: "READY",
    go: "GO!",
    time_display: "TIME: {time}s",
    pop_fake: "⚡️페이크 돌파! +{points}⚡️",
    pop_fast: "⚡️초고속! +{points}⚡️",
    speech_1: "악!",
    speech_2: "헉!",
    speech_3: "미안해!",
    speech_4: "안돼!",
    speech_5: "아야!"
  },
  en: {
    title_stress: "STRESS",
    title_pop: "POP!",
    hammer: "Hammer",
    edit_bubble: "Edit Bubble",
    settings: "Settings",
    take_photo: "Take Photo",
    gallery: "Gallery",
    stickerbook: "Sticker Book",
    splash_desc: "Whack matte 3D toy animals with a toy hammer<br>and blow away all your daily stress!",
    camera_guide: "Align your face with the circular guide",
    switch_camera: "Switch Camera",
    btn_capture: "Capture Photo",
    settings_title: "Game Settings",
    setting_sfx: "SFX (Sound Effects)",
    setting_sfx_desc: "Enable hit and action sounds",
    setting_bgm: "BGM (Music)",
    setting_bgm_desc: "Exciting fantasy melody music",
    setting_vibrate: "Vibration Feedback",
    setting_vibrate_desc: "Haptic feedback on successful hit (Mobile)",
    privacy_policy: "Privacy Policy",
    open_source_license: "Open Source Licenses",
    save_settings: "Save",
    privacy_title: "Privacy Policy",
    privacy_h1: "1. Collected Personal Information Items",
    privacy_p1: "This game ('fruitrabbit stress pop') provides a 3D figure character creation function using the user's camera capture and photo upload.",
    privacy_h2: "2. Personal Information Processing and Storage",
    privacy_p2: "<strong>Important:</strong> All image data uploaded or taken by the camera is <u>never sent to or stored on a server</u>, and is <strong>processed 100% in real-time within the user's web browser and local memory (Client-side)</strong>.",
    privacy_h3: "3. Camera Permissions",
    privacy_p3: "Camera permission is used temporarily only to take live face photos to be used for characters and apply 3D ball filters. If you do not wish to grant it, you can instead use images stored on your device through the file selection function.",
    privacy_h4: "4. Third-Party Data Sharing",
    privacy_p4: "In no event will this game collect, transmit, use for marketing, distribute, or provide your original or converted character image data to third parties. Please enjoy it with peace of mind.",
    confirm: "Confirm",
    license_title: "Open Source Licenses",
    license_desc: "This game strictly complies with Google Play distribution screening criteria and uses the following open source libraries and licenses.",
    license_confirm: "OK",
    cropper_title: "Align Face Figure",
    cropper_desc: "Drag the image to move, and adjust the scale with the slider to fit your face inside the blue circular guide.",
    cropper_zoom: "Zoom",
    cancel: "Cancel",
    create_confirm: "Create",
    speech_title: "Edit Speech Bubbles",
    speech_desc: "Manage the speech bubbles displayed when characters are hit.",
    speech_placeholder: "Enter new bubble (e.g. Ouch!)",
    add: "Add",
    success_title: "Created Successfully!",
    success_desc: "Your custom matte 3D figure ball has been successfully created!<br>Click the OK button to start the game immediately.",
    success_ok: "OK",
    stickerbook_title: "🐰 Sticker Book",
    sticker_collected_prefix: "Stickers Collected:",
    stage_clear_title: "STAGE CLEAR! 🌟",
    stage_clear_desc: "Congratulations! You achieved the stage target score.<br>We present you with a new Fruit Rabbit sticker!",
    stage_clear_ok: "Claim & Next Stage",
    failed_title: "MISSION FAILED",
    failed_desc: "Time's up! You did not reach the target score.<br>Please try again!",
    failed_retry: "Retry",
    
    // JS Strings
    err_only_images: "Only image files can be selected.",
    err_camera_denied: "Camera permission denied. Please allow in settings, or use the Photo upload button if no camera is available!",
    err_image_processing: "Error processing image. Please use a different photo.",
    sfx_fullscreen_blocked_alert: "Fullscreen is blocked in this browser (e.g. iPhone Safari). For full screen, add to home screen and run as app.",
    no_speech_bubbles: "No speech bubble text.",
    sticker_strawberry: "🍓 Sweet Strawberry",
    sticker_grape: "🍇 Crystal Grape",
    sticker_orange: "🍊 Sun Orange",
    sticker_watermelon: "🍉 Striped Watermelon",
    sticker_peach: "🍑 Pink Peach",
    sticker_melon: "👑 Royal Gold Melon",
    sticker_download_hint: "Tap to download sticker 📥",
    sticker_unlock_hint: "Unlocks on STAGE {stage} Clear",
    sticker_download_complete: "📥 {name} Sticker downloaded!",
    sticker_reward_name: "{name} Sticker",
    ready: "READY",
    go: "GO!",
    time_display: "TIME: {time}s",
    pop_fake: "⚡️Fake! +{points}⚡️",
    pop_fast: "⚡️Super Fast! +{points}⚡️",
    speech_1: "Ouch!",
    speech_2: "Oh no!",
    speech_3: "Sorry!",
    speech_4: "Stop!",
    speech_5: "Aww!"
  },
  ja: {
    title_stress: "STRESS",
    title_pop: "POP!",
    hammer: "ハンマー",
    edit_bubble: "吹き出し編集",
    settings: "設定",
    take_photo: "写真撮影",
    gallery: "ギャラリー",
    stickerbook: "ステッカー",
    splash_desc: "マットな3Dトイアニマルをピコピコハンマーで叩いて、<br>日常のすべてのストレスをすっきり吹き飛ばしましょう！",
    camera_guide: "円形ガイドラインに顔を合わせてください",
    switch_camera: "カメラ切替",
    btn_capture: "撮影する",
    settings_title: "ゲーム設定",
    setting_sfx: "効果音 (SFX)",
    setting_sfx_desc: "打撃および演出音を有効にします",
    setting_bgm: "背景音楽 (BGM)",
    setting_bgm_desc: "楽しいファンタジーメロディ音楽",
    setting_vibrate: "振動フィードバック",
    setting_vibrate_desc: "打撃成功時にハプティックフィードバックを提供 (モバイル)",
    privacy_policy: "個人情報保護方針",
    open_source_license: "オープンソース",
    save_settings: "設定保存",
    privacy_title: "個人情報処理方針",
    privacy_h1: "1. 収集する個人情報項目",
    privacy_p1: "本ゲーム（'fruitrabbit stress pop'）は、ユーザーのカメラ撮影および写真アップロード機能による3Dフィギュアキャラクター生成機能を提供します。",
    privacy_h2: "2. 個人情報の処理および保管場所",
    privacy_p2: "<strong>重要：</strong>ユーザーがアップロードまたはカメラで撮影したすべての画像データは、<u>サーバーに送信または保存されず</u>、ユーザーの<strong>ウェブブラウザおよびデバイスのローカルメモリ（Client-side）内でのみリアルタイムで100%処理</strong>されます。",
    privacy_h3: "3. カメラ権限のご案内",
    privacy_p3: "カメラ権限は、ゲーム内キャラクターに使用するリアルタイムの本人の顔写真を撮影し、3Dボール変換フィルターを被せる目的でのみ一時的に使用されます。希望しない場合は、ファイル選択機能を通じてデバイス内に保存された画像を代わりに活用できます。",
    privacy_h4: "4. 個人情報の第三者提供",
    privacy_p4: "本ゲームは、いかなる場合でもユーザーのオリジナル画像や変換されたキャラクター画像データを収集、送信、マーケティングに利用したり、第三者に配布および提供したりすることはありません。安心してお楽しみください。",
    confirm: "確認",
    license_title: "オープンソースライセンス",
    license_desc: "本ゲームはGoogle Play의 配布審査基準を徹底して遵守し、以下のオープンソースライブラリおよびライセンスを使用しています。",
    license_confirm: "確認完了",
    cropper_title: "顔フィギュア合わせ",
    cropper_desc: "写真をドラッグして動かし、スライダーでサイズを調整して、青い円形ガイドの中に顔を合わせてください。",
    cropper_zoom: "サイズ調整",
    cancel: "キャンセル",
    create_confirm: "生成完了",
    speech_title: "吹き出し編集",
    speech_desc: "打撃時に表示される吹き出しテキストを自由に管理してください。",
    speech_placeholder: "テキストを入力（例：痛い！）",
    add: "追加",
    success_title: "生成完了！",
    success_desc: "自分だけのマット3Dフィギュアボールが正常に生成されました！<br>確認ボタンを押すと、すぐにゲームが開始されます。",
    success_ok: "確認 (OK)",
    stickerbook_title: "🐰 ステッカーブック",
    sticker_collected_prefix: "ステッカー収集:",
    stage_clear_title: "STAGE CLEAR! 🌟",
    stage_clear_desc: "おめでとうございます！ステージ目標スコアを達成しました。<br>新しいフルーツうさぎステッカーをプレゼントします！",
    stage_clear_ok: "ステッカー獲得＆次へ",
    failed_title: "MISSION FAILED",
    failed_desc: "残念！制限時間内に目標スコアに達しませんでした。<br>もう一度挑戦してみてください！",
    failed_retry: "再挑戦 (Retry)",
    
    // JS Strings
    err_only_images: "画像ファイルのみ選択可能です。",
    err_camera_denied: "カメラ権限を取得できません。設定で許可するか、カメラがない場合はファイルアップロードボタンから画像を選択してください！",
    err_image_processing: "画像の処理中にエラーが発生しました。別の写真を使用してください。",
    sfx_fullscreen_blocked_alert: "現在のブラウザ（例：iPhone Safariなど）ではフルスクリーン機能がブロックされています。ホーム画面に追加してアプリとして実行してください。",
    no_speech_bubbles: "吹き出しテキストがありません。",
    sticker_strawberry: "🍓 イ치ゴうさぎ",
    sticker_grape: "🍇 水晶ぶどう",
    sticker_orange: "🍊 太陽オレンジ",
    sticker_watermelon: "🍉 スイカうさぎ",
    sticker_peach: "🍑 桃うさぎ",
    sticker_melon: "👑 ロイヤルゴールドメロン",
    sticker_download_hint: "タッチでステッカーをダウンロード 📥",
    sticker_unlock_hint: "STAGE {stage} クリアで獲得",
    sticker_download_complete: "📥 {name} ダウンロード完了！",
    sticker_reward_name: "{name} ステッカー",
    ready: "READY",
    go: "GO!",
    time_display: "TIME: {time}秒",
    pop_fake: "⚡️フェイク！ +{points}⚡️",
    pop_fast: "⚡️超高速！ +{points}⚡️",
    speech_1: "痛い！",
    speech_2: "えっ！",
    speech_3: "ごめん！",
    speech_4: "だめ！",
    speech_5: "あいたっ！"
  },
  zh: {
    title_stress: "STRESS",
    title_pop: "POP!",
    hammer: "玩具锤",
    edit_bubble: "编辑气泡",
    settings: "设置",
    take_photo: "拍照",
    gallery: "相册",
    stickerbook: "贴纸簿",
    splash_desc: "用玩具锤敲击哑光3D玩具动物，<br>彻底释放日常的所有压力！",
    camera_guide: "请将脸部对准圆形导向线",
    switch_camera: "切换相机",
    btn_capture: "拍照拍摄",
    settings_title: "游戏设置",
    setting_sfx: "音效 (SFX)",
    setting_sfx_desc: "开启敲击及特效声音",
    setting_bgm: "背景音乐 (BGM)",
    setting_bgm_desc: "欢快的幻想旋律音乐",
    setting_vibrate: "震动反馈",
    setting_vibrate_desc: "击中成功时提供触觉反馈 (移动端)",
    privacy_policy: "隐私政策",
    open_source_license: "开源许可",
    save_settings: "完成",
    privacy_title: "隐私政策",
    privacy_h1: "1. 收集的个人信息项目",
    privacy_p1: "本游戏（'fruitrabbit stress pop'）通过相机拍摄及照片上传功能，提供生成3D玩偶角色的功能。",
    privacy_h2: "2. 个人信息的处理及保存地点",
    privacy_p2: "<strong>重要：</strong>用户上传或用相机拍摄的所有图像数据<u>均不会发送或保存在服务器上</u>，而是在用户的<strong>浏览器及设备本地内存 (Client-side) 中100%实时处理</strong>。",
    privacy_h3: "3. 相机权限说明",
    privacy_p3: "相机权限仅临时用于拍摄游戏内角色的实时脸部照片并应用3D球状滤镜。如果不希望授予，您可以通过文件选择功能使用设备中保存的图像。",
    privacy_h4: "4. 向第三方提供个人信息",
    privacy_p4: "本游戏在任何情况下均不会收集、传输、用于营销、分发或向第三方提供您的原始图像或转换后的角色图像数据。请放心游戏。",
    confirm: "确定",
    license_title: "开源许可明细",
    license_desc: "本游戏严格遵守 Google Play 分发审核标准，使用以下开源库及许可。",
    license_confirm: "确定完毕",
    cropper_title: "对准脸部玩偶",
    cropper_desc: "拖动照片移动，使用滑块调整大小，将脸部对准蓝色圆形导向线。",
    cropper_zoom: "调整大小",
    cancel: "取消",
    create_confirm: "生成完毕",
    speech_title: "编辑气泡",
    speech_desc: "自由管理击打时出现的气泡文字。",
    speech_placeholder: "输入新文字 (例如: 痛!)",
    add: "添加",
    success_title: "生成完毕！",
    success_desc: "专属您的哑光3D玩偶球已成功生成！<br>点击确定按钮将立即开始游戏。",
    success_ok: "确定 (OK)",
    stickerbook_title: "🐰 水果兔贴纸簿",
    sticker_collected_prefix: "贴纸收集:",
    stage_clear_title: "STAGE CLEAR! 🌟",
    stage_clear_desc: "恭喜！您已达到关卡目标分数。<br>赠送您一张全新的水果兔贴纸！",
    stage_clear_ok: "获取贴纸并挑战下一关",
    failed_title: "MISSION FAILED",
    failed_desc: "太可惜了！未能再限制时间内达到目标分数。<br>请再挑战一次！",
    failed_retry: "重新挑战 (Retry)",
    
    // JS Strings
    err_only_images: "只能选择图像文件。",
    err_camera_denied: "无法获取相机权限。请在设置中允许，或使用相册上传按钮选择图像！",
    err_image_processing: "图像处理出错。请使用其他照片。",
    sfx_fullscreen_blocked_alert: "当前浏览器（例如 iPhone Safari）中已拦截全屏功能。请添加至主屏幕并以应用运行。",
    no_speech_bubbles: "没有气泡文字。",
    sticker_strawberry: "🍓 草莓兔",
    sticker_grape: "🍇 水晶葡萄",
    sticker_orange: "🍊 太阳橙子",
    sticker_watermelon: "🍉 西瓜兔",
    sticker_peach: "🍑 蜜桃兔",
    sticker_melon: "👑 皇家金蜜瓜",
    sticker_download_hint: "点击下载贴纸 📥",
    sticker_unlock_hint: "STAGE {stage} 通关时获得",
    sticker_download_complete: "📥 {name} 下载完毕！",
    sticker_reward_name: "{name} 贴纸",
    ready: "READY",
    go: "GO!",
    time_display: "TIME: {time}秒",
    pop_fake: "⚡️虚晃！ +{points}⚡️",
    pop_fast: "⚡️超高速！ +{points}⚡️",
    speech_1: "疼！",
    speech_2: "天哪！",
    speech_3: "对不起！",
    speech_4: "别打！",
    speech_5: "哎呀！"
  }
};

function getTranslation(key) {
  const lang = game.lang || 'ko';
  return (translations[lang] && translations[lang][key]) || translations['ko'][key] || key;
}

function applyTranslations(lang) {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const key = el.getAttribute('data-i18n-html');
    if (translations[lang] && translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang] && translations[lang][key]) {
      el.placeholder = translations[lang][key];
    }
  });
}

// 자동 언어 감지 적용
(() => {
  let userLang = navigator.language || navigator.userLanguage || 'ko';
  userLang = userLang.substring(0, 2).toLowerCase();
  if (!['ko', 'en', 'ja', 'zh'].includes(userLang)) {
    userLang = 'en';
  }
  game.lang = userLang;
  
  // DOMContentLoaded 시점에 HTML 번역 적용
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => applyTranslations(game.lang));
  } else {
    applyTranslations(game.lang);
  }
})();

try {
  const savedTexts = localStorage.getItem('fr_speech_texts');
  if (savedTexts) {
    game.speechTexts = JSON.parse(savedTexts);
  } else {
    game.speechTexts = [
      getTranslation('speech_1'),
      getTranslation('speech_2'),
      getTranslation('speech_3'),
      getTranslation('speech_4'),
      getTranslation('speech_5')
    ];
  }
} catch (e) {
  game.speechTexts = [
    getTranslation('speech_1'),
    getTranslation('speech_2'),
    getTranslation('speech_3'),
    getTranslation('speech_4'),
    getTranslation('speech_5')
  ];
}

// 6개 포털 구멍 데이터 모델
var holes = [];
for (let i = 0; i < 6; i++) {
  holes.push({
    index: i,
    dom: document.getElementById(`hole-${i}`),
    characterDom: document.getElementById(`hole-${i}`).querySelector('.game-character'),
    status: 'hidden',
    activeChar: null,
    timerId: null,
    canvas: null
  });
}

// ==========================================================================
// 2. DOM 엘리먼트 캐싱
// ==========================================================================
var dom = {
  deviceFrame: document.getElementById('device-frame'),
  gameBoard: document.getElementById('game-board'),
  scoreDisplay: document.getElementById('score-display'),
  stageDisplay: document.getElementById('stage-display'),
  bestScoreDisplay: document.getElementById('best-score-display'),
  progressBar: document.getElementById('stage-progress-bar'),
  btnStart: document.getElementById('btn-start-game'),
  startOverlay: document.getElementById('game-start-overlay'),
  readyOverlay: document.getElementById('ready-go-overlay'),
  readyText: document.getElementById('ready-go-text'),
  
  // 커서
  customCursor: document.getElementById('custom-cursor'),
  cursorImg: document.getElementById('cursor-img'),
  
  // 도구 버튼
  btnHammer: document.getElementById('btn-tool-hammer'),
  btnHammerImg: document.getElementById('btn-tool-hammer')?.querySelector('.tool-img'),
  
  // 푸터 버튼
  btnSettings: document.getElementById('btn-settings'),
  btnCamera: document.getElementById('btn-camera'),
  btnGallery: document.getElementById('btn-gallery'),
  btnUploadInCamera: document.getElementById('btn-upload-in-camera'),
  galleryInput: document.getElementById('galleryInput'),
  cameraUploadInput: document.getElementById('cameraUploadInput'),
  fileInput: null, // 동적 입력을 사용하여 레거시 캐시 완전 제거
  
  // 모달 오버레이
  modalCamera: document.getElementById('modal-camera'),
  modalSettings: document.getElementById('modal-settings'),
  modalPrivacy: document.getElementById('modal-privacy'),
  
  // 모달 닫기
  btnCloseCamera: document.getElementById('btn-close-camera'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  btnClosePrivacy: document.getElementById('btn-close-privacy'),
  
  // 카메라 비디오 스트림 및 캡처용 캔버스
  videoStream: document.getElementById('camera-stream'),
  btnCapture: document.getElementById('btn-capture-photo'),
  btnSwitchCamera: document.getElementById('btn-switch-camera'),
  captureCanvas: document.getElementById('camera-capture-canvas'),
  
  // 설정 토글
  toggleSfx: document.getElementById('setting-sfx'),
  toggleBgm: document.getElementById('setting-bgm'),
  toggleVibrate: document.getElementById('setting-vibrate'),
  btnSaveSettings: document.getElementById('btn-save-settings'),
  btnOpenPrivacy: document.getElementById('btn-open-privacy'),
  btnAgreePrivacy: document.getElementById('btn-agree-privacy'),
  
  // 라이선스 모달 연동 DOM 추가
  btnOpenLicense: document.getElementById('btn-open-license'),
  btnAgreeLicense: document.getElementById('btn-agree-license'),
  modalLicense: document.getElementById('modal-license'),
  btnCloseLicense: document.getElementById('btn-close-license'),
  
  // 성공 확인 모달
  modalSuccess: document.getElementById('modal-success'),
  btnSuccessOk: document.getElementById('btn-success-ok'),
  
  // 말풍선 모달 연동 DOM 추가
  btnToolSpeech: document.getElementById('btn-tool-speech'),
  modalSpeech: document.getElementById('modal-speech'),
  btnCloseSpeech: document.getElementById('btn-close-speech'),
  speechListContainer: document.getElementById('speech-list-container'),
  speechInput: document.getElementById('speech-input'),
  btnAddSpeech: document.getElementById('btn-add-speech'),

  // 스티커북 및 타임어택 추가 DOM
  btnStickerbook: document.getElementById('btn-stickerbook'),
  modalStickerbook: document.getElementById('modal-stickerbook'),
  btnCloseStickerbook: document.getElementById('btn-close-stickerbook'),
  modalStickerReward: document.getElementById('modal-sticker-reward'),
  btnStickerRewardOk: document.getElementById('btn-sticker-reward-ok'),
  rewardStickerCanvas: document.getElementById('reward-sticker-canvas'),
  rewardStickerImg: document.getElementById('reward-sticker-img'),
  rewardStickerName: document.getElementById('reward-sticker-name'),
  modalStageFailed: document.getElementById('modal-stage-failed'),
  btnStageFailedRetry: document.getElementById('btn-stage-failed-retry'),
  targetScoreDisplay: document.getElementById('target-score-display'),
  timeDisplayLabel: document.getElementById('time-display-label'),
  stickerCollectedCount: document.getElementById('sticker-collected-count'),

  // 파티클
  particleCanvas: document.getElementById('particle-canvas')
};

dom.bestScoreDisplay.textContent = game.bestScore;
