(() => {
  "use strict";

  const english = {
    start: "START", stop: "STOP", home: "Home", free: "Free Play", rhythm: "Rhythm Game",
    memory: "Memory Game", number: "Number Pop",
    keyColor: "Key Colors", imageReplace: "Replace Image", reposition: "Reposition",
    imageHelp: "Select any of the 9 keys to replace its image from your phone.",
    layoutHelp: "Tap two keys in turn to swap their positions.",
    subtitle: "Touch the glowing keys to the beat.", score: "SCORE", combo: "COMBO", ready: "READY",
    editTitle: "Edit Character", editHelp: "Drag and zoom the image inside the guide.",
    cameraOn: "📷 Open Camera", cameraOff: "📷 Close Camera", switchCamera: "🔄 Front/Back", capture: "📸 Take Photo",
    cancel: "Cancel", apply: "Apply", chooseTitle: "Replace Character", chooseHelp: "Choose an image source.",
    chooseCamera: "📷 Take a Photo", chooseFolder: "📂 Photo Library", close: "Close",
    menuOpen: "Open app menu", settingsOpen: "Open feedback settings", appMenu: "App menu",
    keypadEdit: "Edit keypad", feedback: "Key feedback settings", colorSettings: "Key color settings",
    selectNine: "Select one of 9 keys", customColor: "Custom color", rhythmKeys: "3 by 3 rhythm keys",
    rabbitAlt: "FruitRabbit strawberry character", key: "Rhythm key", chooseImage: "Choose image for key",
    chooseColor: "Choose color for key", colorLabel: "Keycap color", soundOn: "Sound on", soundOff: "Sound off",
    cameraError: "Camera could not start. Check camera permission.", perfect: "PERFECT!", great: "GREAT!", miss: "MISS",
    resetAria: "Restart game from the beginning", resetTitle: "Reset game",
    photoAria: "Take a photo for the selected key", photoTitle: "Take a photo",
    startScreenAria: "FruitRabbit KeycapLab start",
    soundKeyTitle: "KEY {n} Sound", soundRandom: "Random Sound", soundDefault: "Default Keycap Sound",
    soundCustom: "Registered Sound", soundRegister: "Add Sound", noSoundFile: "No sound registered",
    soundModeAria: "Sound mode for the selected key", privacy: "Privacy Policy", languageLabel: "Language",
    finishLabel: "Finish", finishPbt: "PBT Matte", finishGloss: "Glossy",
    badgeTransparent: "Auto: Transparent PNG", badgeRemoved: "Auto: Background Removed", badgePhoto: "Auto: Original Photo",
    hintTransparent: "Transparent character detected. Empty margins are trimmed and it sits over the key color.",
    hintRemoved: "Solid background detected. Only the outer background was removed; white face and eyes are kept.",
    hintPhoto: "Complex photo or illustration detected. No cutout is applied — it fills the keycap face.",
    cutoutOn: "Remove BG", cutoutOff: "Keep Original", toleranceLabel: "BG Sensitivity", sizeLabel: "Size",
    rotateBtn: "↻ 90°", rotateTitle: "Rotate 90°", centerBtn: "⌖", centerTitle: "Center",
    dieCutLabel: "Die-cut white border", cameraZoomLabel: "Camera Zoom",
    numberReady: "NUMBER POP READY", numberFind: "Find and tap the number!", numberSum: "Make the sum of {n} numbers!",
    numberTimeUp: "TIME UP · {score} PTS", numberTryAgain: "{sum} · TRY AGAIN",
    memoryReady: "MEMORY READY", memoryWatch: "LEVEL {n} · WATCH", memoryTurn: "LEVEL {n} · YOUR TURN",
    memoryMiss: "MISS · WATCH AGAIN", memoryComplete: "MEMORY COMPLETE!", memoryClear: "LEVEL {n} CLEAR!",
    memoryAgain: "↻ AGAIN", startAgain: "▶ AGAIN",
    photoZoneAria: "Open Photo Zone", photoZoneTitle: "Photo Zone",
    pzFlip: "Switch camera", pzUpload: "Choose a photo from the album", pzTab: "FruitRabbit stickers", pzClear: "Clear",
    pzHint: "Tap a sticker to add it → drag, resize and rotate", pzCapture: "Take Photo", pzRetake: "Retake", pzSave: "Save",
    pzSaved: "Photo saved", pzNoCam: "Camera unavailable — shooting with the default background (🖼️ album works)",
    pzWatermark: "FruitRabbit KeycapLab"
  };

  const ko = {
    start: "시작", stop: "정지", home: "홈", free: "자유 연주", rhythm: "리듬 게임", memory: "기억 게임", number: "넘버팝",
    keyColor: "키캡 컬러", imageReplace: "이미지 교체", reposition: "위치 변경",
    imageHelp: "9개 키 중 원하는 키를 눌러 핸드폰 사진에서 이미지를 교체하세요.",
    layoutHelp: "두 키를 차례로 눌러 위치를 바꾸세요.",
    subtitle: "빛나는 키를 박자에 맞춰 터치하세요.", score: "점수", combo: "콤보", ready: "준비",
    editTitle: "캐릭터 편집", editHelp: "가이드 안에서 이미지를 드래그하고 확대하세요.",
    cameraOn: "📷 카메라 켜기", cameraOff: "📷 카메라 끄기", switchCamera: "🔄 전면/후면", capture: "📸 사진 찍기",
    cancel: "취소", apply: "적용", chooseTitle: "캐릭터 교체", chooseHelp: "이미지를 가져올 방법을 선택하세요.",
    chooseCamera: "📷 사진 촬영", chooseFolder: "📂 사진 보관함", close: "닫기",
    menuOpen: "앱 메뉴 열기", settingsOpen: "피드백 설정 열기", appMenu: "앱 메뉴", keypadEdit: "키패드 편집",
    feedback: "키 피드백 설정", colorSettings: "키캡 컬러 설정", selectNine: "9개 키캡 선택", customColor: "사용자 색상",
    rhythmKeys: "3 × 3 리듬 키", rabbitAlt: "FruitRabbit 딸기토끼 캐릭터", key: "리듬 키", chooseImage: "키 이미지 선택",
    chooseColor: "키 색상 선택", colorLabel: "키캡 색상", soundOn: "오디오 켜짐", soundOff: "오디오 꺼짐",
    cameraError: "카메라를 시작할 수 없습니다. 권한을 확인해주세요.", perfect: "퍼펙트!", great: "좋아요!", miss: "실패",
    resetAria: "게임 처음부터 다시 시작", resetTitle: "게임 리셋",
    photoAria: "선택한 키에 사진 촬영", photoTitle: "사진 촬영", startScreenAria: "FruitRabbit KeycapLab 게임 시작",
    soundKeyTitle: "KEY {n} 효과음", soundRandom: "랜덤 효과음", soundDefault: "기본 키캡음",
    soundCustom: "등록한 효과음", soundRegister: "효과음 등록", noSoundFile: "등록된 파일 없음",
    soundModeAria: "선택한 키의 효과음 모드", privacy: "개인정보처리방침", languageLabel: "언어",
    finishLabel: "재질 마감", finishPbt: "PBT 매트", finishGloss: "유광 글로스",
    badgeTransparent: "자동 판별: 투명 PNG", badgeRemoved: "자동 판별: 배경 제거", badgePhoto: "자동 판별: 원본 사진",
    hintTransparent: "투명 배경 캐릭터로 인식했습니다. 빈 여백을 정리해 키캡 색 위에 그대로 올립니다.",
    hintRemoved: "단색 배경을 인식해 외곽 배경만 자동으로 지웠습니다. 흰 얼굴·눈은 그대로 보존됩니다.",
    hintPhoto: "복잡한 배경의 사진·일러스트로 인식해 누끼를 따지 않고 키캡 면에 꽉 차게 맞춥니다.",
    cutoutOn: "배경 지우기", cutoutOff: "원본 그대로", toleranceLabel: "배경 제거 감도", sizeLabel: "크기",
    rotateBtn: "↻ 90°", rotateTitle: "90° 회전", centerBtn: "⌖", centerTitle: "정중앙으로",
    dieCutLabel: "다이컷 화이트 테두리", cameraZoomLabel: "카메라 줌",
    numberReady: "넘버팝 준비", numberFind: "숫자를 찾아 터치!", numberSum: "{n}개 숫자의 합을 만드세요!",
    numberTimeUp: "시간 종료 · {score}점", numberTryAgain: "{sum} · 다시 시도",
    memoryReady: "기억 게임 준비", memoryWatch: "레벨 {n} · 잘 보세요", memoryTurn: "레벨 {n} · 입력하세요",
    memoryMiss: "실패 · 다시 보기", memoryComplete: "기억 게임 완료!", memoryClear: "레벨 {n} 클리어!",
    memoryAgain: "↻ 다시", startAgain: "▶ 다시",
    photoZoneAria: "포토존 열기", photoZoneTitle: "포토존",
    pzFlip: "카메라 전환", pzUpload: "앨범에서 사진 선택", pzTab: "과일토끼 스티커", pzClear: "비우기",
    pzHint: "스티커를 눌러 추가 → 드래그 · 크기 · 회전으로 꾸미세요", pzCapture: "사진 찍기", pzRetake: "다시 찍기", pzSave: "저장하기",
    pzSaved: "사진이 저장되었습니다", pzNoCam: "카메라를 쓸 수 없어 기본 배경으로 촬영합니다 (🖼️ 앨범 가능)",
    pzWatermark: "FruitRabbit KeycapLab"
  };

  const ja = {
    start: "スタート", stop: "ストップ", home: "ホーム", free: "フリープレイ", rhythm: "リズムゲーム",
    memory: "記憶ゲーム", number: "数字ポップ",
    keyColor: "キー色", imageReplace: "画像変更", reposition: "位置変更",
    imageHelp: "9個のキーから画像を変更するキーを選んでください。", layoutHelp: "2つのキーを順にタップすると位置が入れ替わります。",
    subtitle: "光るキーをリズムに合わせてタッチ。", score: "スコア", combo: "コンボ", ready: "準備",
    editTitle: "キャラクター編集", editHelp: "ガイド内で画像を移動・拡大してください。",
    cameraOn: "📷 カメラを開く", cameraOff: "📷 カメラを閉じる", switchCamera: "🔄 前後切替", capture: "📸 撮影",
    cancel: "キャンセル", apply: "適用", chooseTitle: "キャラクター変更", chooseHelp: "画像の取得方法を選択してください。",
    chooseCamera: "📷 写真撮影", chooseFolder: "📂 写真ライブラリ", close: "閉じる",
    menuOpen: "アプリメニューを開く", settingsOpen: "フィードバック設定を開く", appMenu: "アプリメニュー", keypadEdit: "キーパッド編集",
    feedback: "キーフィードバック設定", colorSettings: "キー色の設定", selectNine: "9つのキーから選択", customColor: "カスタム色",
    rhythmKeys: "3 × 3 リズムキー", rabbitAlt: "FruitRabbit いちごうさぎ", key: "リズムキー", chooseImage: "キーの画像を選択",
    chooseColor: "キーの色を選択", colorLabel: "キーキャップの色", soundOn: "音声オン", soundOff: "音声オフ",
    cameraError: "カメラを起動できません。権限を確認してください。", perfect: "パーフェクト!", great: "グッド!", miss: "ミス",
    resetAria: "ゲームを最初からやり直す", resetTitle: "ゲームリセット",
    photoAria: "選んだキーの写真を撮る", photoTitle: "写真撮影", startScreenAria: "FruitRabbit KeycapLab スタート",
    soundKeyTitle: "KEY {n} 効果音", soundRandom: "ランダム効果音", soundDefault: "基本キーキャップ音",
    soundCustom: "登録した効果音", soundRegister: "効果音を登録", noSoundFile: "登録されたファイルなし",
    soundModeAria: "選択したキーの効果音モード", privacy: "プライバシーポリシー", languageLabel: "言語",
    finishLabel: "質感", finishPbt: "PBT マット", finishGloss: "グロス",
    badgeTransparent: "自動判定: 透過PNG", badgeRemoved: "自動判定: 背景を自動除去", badgePhoto: "自動判定: 元の写真",
    hintTransparent: "背景が透明なキャラクターを検出しました。余白を整えてキーの色の上にそのまま重ねます。",
    hintRemoved: "単色の背景を検出して外側の背景だけを自動で除去しました。白い顔や白目はそのまま保持されます。",
    hintPhoto: "複雑な背景の写真・イラストを検出しました。切り抜きはせず、キーキャップ面いっぱいに合わせます。",
    cutoutOn: "背景を消す", cutoutOff: "元画像のまま", toleranceLabel: "背景除去の感度", sizeLabel: "サイズ",
    rotateBtn: "↻ 90°", rotateTitle: "90°回転", centerBtn: "⌖", centerTitle: "中央に戻す",
    dieCutLabel: "ダイカット白フチ", cameraZoomLabel: "カメラズーム",
    numberReady: "数字ポップ 準備", numberFind: "数字を探してタップ！", numberSum: "{n}個の数字の合計を作ろう！",
    numberTimeUp: "時間切れ · {score}点", numberTryAgain: "{sum} · もう一度",
    memoryReady: "記憶ゲーム 準備", memoryWatch: "レベル {n} · 記憶", memoryTurn: "レベル {n} · 入力",
    memoryMiss: "ミス · もう一度見る", memoryComplete: "記憶ゲーム クリア！", memoryClear: "レベル {n} クリア！",
    memoryAgain: "↻ もう一度", startAgain: "▶ もう一度",
    photoZoneAria: "フォトゾーンを開く", photoZoneTitle: "フォトゾーン",
    pzFlip: "カメラ切替", pzUpload: "アルバムから写真を選ぶ", pzTab: "フルーツラビット シール", pzClear: "クリア",
    pzHint: "シールをタップして追加 → ドラッグ・サイズ・回転で飾ろう", pzCapture: "写真を撮る", pzRetake: "撮り直す", pzSave: "保存する",
    pzSaved: "写真を保存しました", pzNoCam: "カメラが使えないため基本背景で撮影します（🖼️ アルバム可）",
    pzWatermark: "FruitRabbit KeycapLab"
  };

  const zhTW = {
    start: "開始", stop: "停止", home: "首頁", free: "自由演奏", rhythm: "節奏遊戲", memory: "記憶遊戲", number: "數字碰碰",
    keyColor: "鍵帽顏色", imageReplace: "更換圖片", reposition: "調整位置",
    imageHelp: "選擇九個按鍵之一，從手機相簿更換圖片。", layoutHelp: "依序點選兩個按鍵即可互換位置。",
    subtitle: "跟隨節拍觸碰發光的按鍵。", score: "分數", combo: "連擊", ready: "準備",
    editTitle: "編輯角色", editHelp: "在框內拖曳和縮放圖片。",
    cameraOn: "📷 開啟相機", cameraOff: "📷 關閉相機", switchCamera: "🔄 前後鏡頭", capture: "📸 拍照",
    cancel: "取消", apply: "套用", chooseTitle: "更換角色", chooseHelp: "請選擇圖片來源。",
    chooseCamera: "📷 拍照", chooseFolder: "📂 相簿", close: "關閉",
    menuOpen: "開啟應用程式選單", settingsOpen: "開啟回饋設定", appMenu: "應用程式選單", keypadEdit: "鍵盤編輯",
    feedback: "按鍵回饋設定", colorSettings: "鍵帽顏色設定", selectNine: "選擇九個鍵帽之一", customColor: "自訂顏色",
    rhythmKeys: "3 × 3 節奏按鍵", rabbitAlt: "FruitRabbit 草莓兔", key: "節奏按鍵", chooseImage: "選擇按鍵圖片",
    chooseColor: "選擇按鍵顏色", colorLabel: "鍵帽顏色", soundOn: "音效開啟", soundOff: "音效關閉",
    cameraError: "無法啟動相機，請檢查相機權限。", perfect: "完美!", great: "不錯!", miss: "失誤",
    resetAria: "從頭開始遊戲", resetTitle: "重設遊戲",
    photoAria: "為選取的按鍵拍照", photoTitle: "拍照", startScreenAria: "FruitRabbit KeycapLab 開始",
    soundKeyTitle: "KEY {n} 音效", soundRandom: "隨機音效", soundDefault: "預設鍵帽音",
    soundCustom: "已登錄音效", soundRegister: "登錄音效", noSoundFile: "尚未登錄檔案",
    soundModeAria: "所選按鍵的音效模式", privacy: "隱私權政策", languageLabel: "語言",
    finishLabel: "材質", finishPbt: "PBT 霧面", finishGloss: "亮面",
    badgeTransparent: "自動判定: 透明PNG", badgeRemoved: "自動判定: 已去除背景", badgePhoto: "自動判定: 原圖照片",
    hintTransparent: "偵測到透明背景的角色。已自動整理空白邊距，並疊放在鍵帽顏色上。",
    hintRemoved: "偵測到純色背景並只自動去除外部背景。白色臉部與眼白會完整保留。",
    hintPhoto: "偵測到複雜背景的照片/插畫。不進行去背，直接鋪滿鍵帽表面。",
    cutoutOn: "去除背景", cutoutOff: "保留原圖", toleranceLabel: "去背靈敏度", sizeLabel: "大小",
    rotateBtn: "↻ 90°", rotateTitle: "旋轉 90°", centerBtn: "⌖", centerTitle: "置中",
    dieCutLabel: "刀模白邊", cameraZoomLabel: "相機縮放",
    numberReady: "數字碰碰 準備", numberFind: "找出數字並點選！", numberSum: "湊出 {n} 個數字的總和！",
    numberTimeUp: "時間到 · {score}分", numberTryAgain: "{sum} · 再試一次",
    memoryReady: "記憶遊戲 準備", memoryWatch: "第 {n} 關 · 觀看", memoryTurn: "第 {n} 關 · 換你",
    memoryMiss: "失誤 · 再看一次", memoryComplete: "記憶遊戲完成！", memoryClear: "第 {n} 關通過！",
    memoryAgain: "↻ 再玩一次", startAgain: "▶ 再玩一次",
    photoZoneAria: "開啟拍照區", photoZoneTitle: "拍照區",
    pzFlip: "切換鏡頭", pzUpload: "從相簿選擇照片", pzTab: "水果兔貼紙", pzClear: "清空",
    pzHint: "點選貼紙即可加入 → 拖曳・縮放・旋轉裝飾", pzCapture: "拍照", pzRetake: "重拍", pzSave: "儲存",
    pzSaved: "照片已儲存", pzNoCam: "無法使用相機，改用預設背景拍攝（🖼️ 可用相簿）",
    pzWatermark: "FruitRabbit KeycapLab"
  };

  const vi = {
    start: "BẮT ĐẦU", stop: "DỪNG", home: "Trang chủ", free: "Tự do", rhythm: "Nhịp điệu", memory: "Ghi nhớ", number: "Bật số",
    keyColor: "Màu phím", imageReplace: "Đổi ảnh", reposition: "Đổi vị trí",
    imageHelp: "Chọn một trong 9 phím để thay ảnh từ điện thoại.", layoutHelp: "Chạm lần lượt hai phím để đổi vị trí.",
    subtitle: "Chạm các phím phát sáng theo nhịp.", score: "ĐIỂM", combo: "CHUỖI", ready: "SẴN SÀNG",
    editTitle: "Chỉnh sửa nhân vật", editHelp: "Kéo và thu phóng ảnh trong khung.",
    cameraOn: "📷 Mở camera", cameraOff: "📷 Tắt camera", switchCamera: "🔄 Trước/Sau", capture: "📸 Chụp ảnh",
    cancel: "Hủy", apply: "Áp dụng", chooseTitle: "Thay nhân vật", chooseHelp: "Chọn nguồn ảnh.",
    chooseCamera: "📷 Chụp ảnh", chooseFolder: "📂 Thư viện ảnh", close: "Đóng",
    menuOpen: "Mở menu ứng dụng", settingsOpen: "Mở cài đặt phản hồi", appMenu: "Menu ứng dụng", keypadEdit: "Chỉnh bàn phím",
    feedback: "Cài đặt phản hồi phím", colorSettings: "Cài đặt màu phím", selectNine: "Chọn một trong 9 phím", customColor: "Màu tùy chỉnh",
    rhythmKeys: "Phím nhịp 3 × 3", rabbitAlt: "Nhân vật thỏ dâu FruitRabbit", key: "Phím nhịp", chooseImage: "Chọn ảnh cho phím",
    chooseColor: "Chọn màu cho phím", colorLabel: "Màu keycap", soundOn: "Bật âm thanh", soundOff: "Tắt âm thanh",
    cameraError: "Không thể khởi động camera. Hãy kiểm tra quyền camera.", perfect: "HOÀN HẢO!", great: "TỐT!", miss: "TRƯỢT",
    resetAria: "Bắt đầu lại trò chơi", resetTitle: "Đặt lại trò chơi",
    photoAria: "Chụp ảnh cho phím đã chọn", photoTitle: "Chụp ảnh", startScreenAria: "FruitRabbit KeycapLab bắt đầu",
    soundKeyTitle: "Âm thanh KEY {n}", soundRandom: "Âm thanh ngẫu nhiên", soundDefault: "Âm keycap mặc định",
    soundCustom: "Âm thanh đã đăng ký", soundRegister: "Đăng ký âm thanh", noSoundFile: "Chưa có tệp nào",
    soundModeAria: "Chế độ âm thanh của phím đã chọn", privacy: "Chính sách quyền riêng tư", languageLabel: "Ngôn ngữ",
    finishLabel: "Bề mặt", finishPbt: "PBT mờ", finishGloss: "Bóng",
    badgeTransparent: "Tự động: PNG trong suốt", badgeRemoved: "Tự động: Đã xóa nền", badgePhoto: "Tự động: Ảnh gốc",
    hintTransparent: "Đã nhận diện nhân vật nền trong suốt. Phần trống được cắt gọn và đặt lên màu phím.",
    hintRemoved: "Đã nhận diện nền đơn sắc và chỉ tự động xóa nền bên ngoài. Mặt trắng và lòng mắt trắng được giữ nguyên.",
    hintPhoto: "Đã nhận diện ảnh/hình minh họa nền phức tạp. Không tách nền — ảnh lấp đầy mặt phím.",
    cutoutOn: "Xóa nền", cutoutOff: "Giữ ảnh gốc", toleranceLabel: "Độ nhạy xóa nền", sizeLabel: "Cỡ",
    rotateBtn: "↻ 90°", rotateTitle: "Xoay 90°", centerBtn: "⌖", centerTitle: "Về giữa",
    dieCutLabel: "Viền trắng die-cut", cameraZoomLabel: "Phóng camera",
    numberReady: "Bật số sẵn sàng", numberFind: "Tìm và chạm vào số!", numberSum: "Tạo tổng của {n} số!",
    numberTimeUp: "Hết giờ · {score} điểm", numberTryAgain: "{sum} · Thử lại",
    memoryReady: "Ghi nhớ sẵn sàng", memoryWatch: "Cấp {n} · Quan sát", memoryTurn: "Cấp {n} · Lượt bạn",
    memoryMiss: "Trượt · Xem lại", memoryComplete: "Hoàn thành ghi nhớ!", memoryClear: "Cấp {n} hoàn tất!",
    memoryAgain: "↻ Lại", startAgain: "▶ Lại",
    photoZoneAria: "Mở khu chụp ảnh", photoZoneTitle: "Khu chụp ảnh",
    pzFlip: "Chuyển camera", pzUpload: "Chọn ảnh từ thư viện", pzTab: "Nhãn dán FruitRabbit", pzClear: "Xóa hết",
    pzHint: "Chạm nhãn dán để thêm → kéo, đổi cỡ và xoay", pzCapture: "Chụp ảnh", pzRetake: "Chụp lại", pzSave: "Lưu",
    pzSaved: "Đã lưu ảnh", pzNoCam: "Không dùng được camera — chụp với nền mặc định (🖼️ thư viện vẫn dùng được)",
    pzWatermark: "FruitRabbit KeycapLab"
  };

  const dictionaries = {
    en: english,
    ko: ko,
    ja: ja,
    "zh-tw": zhTW,
    vi: vi,
    zh: { start:"开始", stop:"停止", home:"主页", free:"自由演奏", rhythm:"节奏游戏", memory:"记忆游戏", number:"数字碰碰", keyColor:"键帽颜色", imageReplace:"更换图片", reposition:"调整位置", imageHelp:"选择九个按键之一，从手机相册更换图片。", subtitle:"跟随节拍触摸发光按键。", score:"分数", combo:"连击", ready:"准备", editTitle:"编辑角色", editHelp:"在框内拖动和缩放图片。", cameraOn:"📷 打开相机", cameraOff:"📷 关闭相机", capture:"📸 拍照", cancel:"取消", apply:"应用", chooseTitle:"更换角色", chooseHelp:"请选择图片来源。", chooseCamera:"📷 拍照", chooseFolder:"📂 相册", close:"关闭" },
    es: { start:"INICIAR", stop:"DETENER", home:"Inicio", free:"Juego libre", rhythm:"Juego rítmico", memory:"Juego de memoria", number:"Número Pop", keyColor:"Colores", imageReplace:"Cambiar imagen", reposition:"Reubicar", imageHelp:"Elige una de las 9 teclas para cambiar su imagen.", subtitle:"Toca las teclas iluminadas al ritmo.", score:"PUNTOS", combo:"COMBO", ready:"LISTO", editTitle:"Editar personaje", editHelp:"Arrastra y amplía la imagen dentro de la guía.", cameraOn:"📷 Abrir cámara", cameraOff:"📷 Cerrar cámara", capture:"📸 Tomar foto", cancel:"Cancelar", apply:"Aplicar", chooseTitle:"Cambiar personaje", chooseHelp:"Elige el origen de la imagen.", chooseCamera:"📷 Tomar foto", chooseFolder:"📂 Fototeca", close:"Cerrar" },
    fr: { start:"DÉMARRER", stop:"ARRÊTER", home:"Accueil", free:"Jeu libre", rhythm:"Jeu de rythme", memory:"Jeu de mémoire", number:"Numéro Pop", keyColor:"Couleurs", imageReplace:"Changer l’image", reposition:"Déplacer", imageHelp:"Choisissez une touche parmi les 9 pour remplacer son image.", subtitle:"Touchez les touches lumineuses en rythme.", score:"SCORE", combo:"COMBO", ready:"PRÊT", editTitle:"Modifier le personnage", editHelp:"Déplacez et zoomez l’image dans le guide.", cameraOn:"📷 Ouvrir la caméra", cameraOff:"📷 Fermer la caméra", capture:"📸 Prendre une photo", cancel:"Annuler", apply:"Appliquer", chooseTitle:"Changer le personnage", chooseHelp:"Choisissez une source d’image.", chooseCamera:"📷 Prendre une photo", chooseFolder:"📂 Photothèque", close:"Fermer" },
    de: { start:"START", stop:"STOPP", home:"Startseite", free:"Freies Spiel", rhythm:"Rhythmusspiel", memory:"Gedächtnisspiel", number:"Zahlen-Pop", keyColor:"Tastenfarben", imageReplace:"Bild ändern", reposition:"Verschieben", imageHelp:"Wähle eine der 9 Tasten, um ihr Bild zu ersetzen.", subtitle:"Berühre die leuchtenden Tasten im Takt.", score:"PUNKTE", combo:"KOMBO", ready:"BEREIT", editTitle:"Figur bearbeiten", editHelp:"Bild innerhalb der Führung ziehen und zoomen.", cameraOn:"📷 Kamera öffnen", cameraOff:"📷 Kamera schließen", capture:"📸 Foto aufnehmen", cancel:"Abbrechen", apply:"Anwenden", chooseTitle:"Figur ersetzen", chooseHelp:"Bildquelle auswählen.", chooseCamera:"📷 Foto aufnehmen", chooseFolder:"📂 Fotomediathek", close:"Schließen" },
    pt: { start:"INICIAR", stop:"PARAR", home:"Início", free:"Jogo livre", rhythm:"Jogo de ritmo", memory:"Jogo da memória", number:"Número Pop", keyColor:"Cores", imageReplace:"Trocar imagem", reposition:"Reposicionar", imageHelp:"Escolha uma das 9 teclas para trocar sua imagem.", subtitle:"Toque nas teclas iluminadas no ritmo.", score:"PONTOS", combo:"COMBO", ready:"PRONTO", editTitle:"Editar personagem", editHelp:"Arraste e amplie a imagem dentro da guia.", cameraOn:"📷 Abrir câmera", cameraOff:"📷 Fechar câmera", capture:"📸 Tirar foto", cancel:"Cancelar", apply:"Aplicar", chooseTitle:"Trocar personagem", chooseHelp:"Escolha a origem da imagem.", chooseCamera:"📷 Tirar foto", chooseFolder:"📂 Galeria", close:"Fechar" },
    ar: { start:"ابدأ", stop:"إيقاف", home:"الرئيسية", free:"عزف حر", rhythm:"لعبة الإيقاع", memory:"لعبة الذاكرة", number:"فرقعة الأرقام", keyColor:"ألوان المفاتيح", imageReplace:"تغيير الصورة", reposition:"تغيير الموضع", imageHelp:"اختر مفتاحاً من التسعة لتغيير صورته.", subtitle:"المس المفاتيح المضيئة مع الإيقاع.", score:"النقاط", combo:"التتابع", ready:"جاهز", editTitle:"تحرير الشخصية", editHelp:"اسحب الصورة وكبّرها داخل الدليل.", cameraOn:"📷 فتح الكاميرا", cameraOff:"📷 إغلاق الكاميرا", capture:"📸 التقاط صورة", cancel:"إلغاء", apply:"تطبيق", chooseTitle:"تغيير الشخصية", chooseHelp:"اختر مصدر الصورة.", chooseCamera:"📷 التقاط صورة", chooseFolder:"📂 مكتبة الصور", close:"إغلاق" }
  };

  const STORAGE_KEY = "keycaplab_lang";
  const normalizeLang = raw => {
    const code = String(raw || "").toLowerCase().replace("_", "-");
    if (code.startsWith("zh")) {
      return /(tw|hk|mo|hant)/.test(code) ? "zh-tw" : "zh";
    }
    return code.split("-")[0];
  };

  let requested = "";
  try { requested = localStorage.getItem(STORAGE_KEY) || ""; } catch (_error) { requested = ""; }
  if (!requested) {
    const list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "en"];
    requested = list[0] || "en";
  }
  let language = normalizeLang(requested);
  if (!dictionaries[language]) language = "en";
  const selected = dictionaries[language];
  const translate = (key, vars) => {
    let text = selected[key];
    if (text === undefined) text = english[key];
    if (text === undefined) text = key;
    if (vars) {
      Object.keys(vars).forEach(name => {
        text = text.split("{" + name + "}").join(String(vars[name]));
      });
    }
    return text;
  };

  document.documentElement.lang = language === "zh-tw" ? "zh-TW" : language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(element => {
    element.textContent = translate(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(element => {
    element.setAttribute("aria-label", translate(element.dataset.i18nAria));
  });
  document.querySelectorAll("[data-i18n-title]").forEach(element => {
    element.setAttribute("title", translate(element.dataset.i18nTitle));
  });

  const languageSelect = document.querySelector("#languageSelect");
  if (languageSelect) {
    languageSelect.value = language;
    languageSelect.addEventListener("change", () => {
      try { localStorage.setItem(STORAGE_KEY, languageSelect.value); } catch (_error) { /* ignore */ }
      window.location.reload();
    });
  }

  window.FRTE_I18N = { language, t: translate };
})();
