/**
 * CustomCharacterIAP.js — V1.2
 * Fruit Rabbit Orb Puzzle:
 * 1) 7+1 Custom Character Block System (IAP: 1 slot ₩2,500 / All 7 slots ₩15,000)
 *    - Slots 1~7 (fruit_0 ~ fruit_6) can be customized with user photos/drawings
 *    - Slot 8 (fruit_7: strawberry.png) is permanently fixed as the signature Fruit Rabbit hero
 * 2) Smart Auto-Fit Cube Processor:
 *    - Accepts ANY image size/aspect ratio & extension (PNG, JPG/JPEG, WEBP, GIF, HEIC, SVG)
 *    - Auto-trims transparent borders on PNG character cutouts so they center & fill the cube
 *    - Background switch ([배경 지우기] / [원본 그대로]) + 90° Rotate
 * 3) Stage Transition Interstitial Ad Hook (AdMob Native Bridge + Web Fallback)
 * 4) Settings Menu Integration + Multi-language How-To-Play Guide (KO / EN / JA / ZH)
 */
(function () {
    const STORAGE_KEY_UNLOCKED = 'orb_custom_unlocked_slots_v1'; // JSON array of indices [0..6]
    const STORAGE_KEY_IMAGES = 'orb_custom_slot_images_v1';      // JSON object { "0": "data:image/...", ... }
    const STORAGE_KEY_ENABLED = 'orb_custom_palette_enabled_v1'; // "true" | "false"
    const STORAGE_KEY_LANG = 'orb_guide_lang_v1';                // "ko" | "en" | "ja" | "zh"

    // Matches OrbEngine-V54-STABLE.js setupPalette() root filenames & COLORS
    const DEFAULT_SLOT_FRUITS = [
        { idx: 0, key: 'fruit_0', name: '슬롯 1 (사과 토끼)', nameI18n: { ko: '슬롯 1 (사과 토끼)', en: 'Slot 1 (Apple Rabbit)', ja: 'スロット1（りんごうさぎ）', zh: '槽位1（苹果兔）' }, defaultImg: 'apple.png', lockedDefault: true },
        { idx: 1, key: 'fruit_1', name: '슬롯 2 (바나나 토끼)', nameI18n: { ko: '슬롯 2 (바나나 토끼)', en: 'Slot 2 (Banana Rabbit)', ja: 'スロット2（バナナうさぎ）', zh: '槽位2（香蕉兔）' }, defaultImg: 'banana.png', lockedDefault: true },
        { idx: 2, key: 'fruit_2', name: '슬롯 3 (체리 토끼)', nameI18n: { ko: '슬롯 3 (체리 토끼)', en: 'Slot 3 (Cherry Rabbit)', ja: 'スロット3（チェリーうさぎ）', zh: '槽位3（樱桃兔）' }, defaultImg: 'cherry.png', lockedDefault: true },
        { idx: 3, key: 'fruit_3', name: '슬롯 4 (포도 토끼)', nameI18n: { ko: '슬롯 4 (포도 토끼)', en: 'Slot 4 (Grape Rabbit)', ja: 'スロット4（ぶどううさぎ）', zh: '槽位4（葡萄兔）' }, defaultImg: 'grape.png', lockedDefault: true },
        { idx: 4, key: 'fruit_4', name: '슬롯 5 (오렌지 토끼)', nameI18n: { ko: '슬롯 5 (오렌지 토끼)', en: 'Slot 5 (Orange Rabbit)', ja: 'スロット5（オレンジうさぎ）', zh: '槽位5（橙子兔）' }, defaultImg: 'orange.png', lockedDefault: true },
        { idx: 5, key: 'fruit_5', name: '슬롯 6 (복숭아 토끼)', nameI18n: { ko: '슬롯 6 (복숭아 토끼)', en: 'Slot 6 (Peach Rabbit)', ja: 'スロット6（桃うさぎ）', zh: '槽位6（桃子兔）' }, defaultImg: 'peach.png', lockedDefault: true },
        { idx: 6, key: 'fruit_6', name: '슬롯 7 (파인애플 토끼)', nameI18n: { ko: '슬롯 7 (파인애플 토끼)', en: 'Slot 7 (Pineapple Rabbit)', ja: 'スロット7（パイナップルうさぎ）', zh: '槽位7（菠萝兔）' }, defaultImg: 'pineapple.png', lockedDefault: true },
        { idx: 7, key: 'fruit_7', name: '슬롯 8 (대표 딸기 토끼 ⭐고정)', nameI18n: { ko: '8. 대표 딸기 토끼', en: '8. Signature Strawberry Rabbit', ja: '8. 看板いちごうさぎ', zh: '8. 招牌草莓兔' }, defaultImg: 'strawberry.png', fixedSignature: true }
    ];

    const I18N_GUIDE = {
        ko: {
            langLabel: '🇰🇷 한국어',
            settingsTitle: '⚙️ 설정',
            soundLabel: '사운드',
            vibrateLabel: '진동',
            resetLabel: '초기화',
            closeSettingsBtn: '돌아가기',
            settingsCharLabel: '내 캐릭터 블록',
            settingsCharBtn: '🎨 꾸미기',
            settingsHowtoLabel: '게임방법 안내',
            settingsHowtoBtn: '📖 게임방법',
            settingsLangLabel: '언어 (Language)',
            modalTitle: '📖 게임방법 (How to Play)',
            sec1Title: '🍓 1. 기본 게임 방법',
            sec1Body: [
                '• 구체(오브)를 가로·세로로 드래그하여 회전시키며 <b>같은 과일 토끼 블록을 3개 이상</b> 나란히 맞추세요!',
                '• 한 번에 4개, 5개 이상을 동시에 맞추면 구체가 역동적으로 점프하며 높은 보너스 점수를 얻습니다.',
                '• <b>5개 동시 매칭(JACKPOT)</b>에 성공하면 구체가 폭발하며 화려한 <b>3D 토끼 크럼블 피버</b>가 발동합니다!'
            ],
            sec2Title: '🏆 2. 점수 및 스테이지 클리어 규칙',
            sec2Body: [
                '• <b>기본 점수</b>: 매칭된 블록 1개당 <code>10점</code>씩 계산되며, 연쇄 콤보가 터질수록 점수가 빠르게 누적됩니다.',
                '• <b>타겟 과일 2배 보너스 (TARGET x2)</b>: 하단에 표시된 오늘의 타겟 블록을 맞추면 <b>점수가 2배(개당 20점)</b>로 적립됩니다!',
                '• <b>스테이지 클리어 & 포토존</b>: 목표 점수(스테이지당 600점)를 달성하면 보너스 스티커를 획득하고 <b>포토존</b>에서 기념 촬영을 할 수 있습니다.'
            ],
            sec3Title: '🎨 3. 내 캐릭터 넣는 방법 & 추천 이미지 규격',
            sec3Body: [
                '• <b>진입 방법</b>: <b>설정(⚙️) → [🎨 꾸미기]</b> 또는 시작 화면의 <b>[🎨 나만의 캐릭터 블록 꾸미기]</b> 버튼을 누르세요.',
                '• <b>7+1 시스템</b>: 8번 대표 딸기 토끼(고정 주인공)를 제외한 <b>1번~7번 슬롯</b>에 내 사진·가족·반려동물·자작 캐릭터를 넣을 수 있습니다 (낱개 <b>₩2,500</b> / 7개 전체 패키지 <b>₩15,000</b>).',
                '• <b>권장 이미지 사이즈</b>: <b>정사각형 <code>512 × 512 px</code> 또는 <code>1024 × 1024 px</code> (1:1 비율)</b>이 가장 선명합니다. <i>(단, 일반 스마트폰 가로/세로 사진이나 어떤 크기의 그림을 넣어도 AI 자동 맞춤 엔진이 큐브 크기에 맞춰 자동으로 정중앙 리사이즈 및 비율 보정을 해줍니다!)</i>',
                '• <b>지원 파일 확장자</b>: <b><code>PNG</code>, <code>JPG (JPEG)</code>, <code>WEBP</code>, <code>GIF</code>, <code>HEIC</code></b> 등 모든 이미지 파일 지원.',
                '• <b>✨ 더 예쁘게 넣는 꿀팁!</b><br>  ① <b>투명 배경 <code>PNG</code>(누끼 이미지)</b>로 캐릭터나 얼굴만 따서 넣으면, 여백이 자동 제거되어 큐브 고유의 파스텔 배경색 위에 실제 게임 캐릭터처럼 입체감 있게 들어갑니다!<br>  ② <b>일반 사진(<code>JPG</code> 등)</b>은 얼굴이나 캐릭터가 중앙에 크게 나온 사진을 고르면 큐브 모서리에 딱 맞게 들어가며, 편집 창에서 <b>[배경 지우기]</b>와 <b>[원본 그대로]</b> 중 원하는 방식을 고를 수 있습니다.'
            ],
            closeBtn: '확인 (닫기)'
        },
        en: {
            langLabel: '🇺🇸 English',
            settingsTitle: '⚙️ Settings',
            soundLabel: 'Sound',
            vibrateLabel: 'Vibrate',
            resetLabel: 'Reset',
            closeSettingsBtn: 'Back to Game',
            settingsCharLabel: 'My Character Blocks',
            settingsCharBtn: '🎨 Customize',
            settingsHowtoLabel: 'How to Play Guide',
            settingsHowtoBtn: '📖 How to Play',
            settingsLangLabel: 'Language',
            modalTitle: '📖 How to Play Guide',
            sec1Title: '🍓 1. Basic Gameplay',
            sec1Body: [
                '• Drag rows or columns horizontally and vertically on the 3D Orb to align <b>3 or more matching blocks</b>!',
                '• Matching 4 or 5+ blocks triggers dynamic sphere bounce reactions and huge bonus points.',
                '• Aligning <b>5 blocks at once (JACKPOT)</b> unleashes the spectacular <b>3D Rabbit Crumble Fever</b>!'
            ],
            sec2Title: '🏆 2. Scoring & Stage Clear Rules',
            sec2Body: [
                '• <b>Base Score</b>: Each matched block awards <code>10 pts</code>, and chain cascades quickly stack up your score.',
                '• <b>Target Bonus (TARGET x2)</b>: Matching the highlighted Target block at the bottom awards <b>DOUBLE points (20 pts each)</b>!',
                '• <b>Stage Clear & Photo Zone</b>: Reach the stage goal (600 pts per stage) to clear the stage, win collectible stickers, and take snapshots in the <b>Photo Zone</b>!'
            ],
            sec3Title: '🎨 3. How to Add Characters & Image Guide',
            sec3Body: [
                '• <b>How to Open</b>: Go to <b>Settings (⚙️) → [🎨 Customize]</b> or tap the <b>Custom Character</b> button on the start screen.',
                '• <b>7+1 System</b>: Slot 8 (Strawberry Rabbit) stays as the signature hero, while <b>Slots 1–7</b> can be customized with your own photos, pets, or art (1 Slot: <b>₩2,500</b> / All 7 Pack: <b>₩15,000</b>).',
                '• <b>Recommended Size</b>: Square <b><code>512 × 512 px</code> or <code>1024 × 1024 px</code> (1:1 ratio)</b> looks sharpest. <i>(Any rectangular phone photo or drawing of any resolution is automatically centered, cropped, and fitted to the 3D cube!)</i>',
                '• <b>Supported Formats</b>: <b><code>PNG</code>, <code>JPG (JPEG)</code>, <code>WEBP</code>, <code>GIF</code>, <code>HEIC</code></b>.',
                '• <b>✨ Pro Tips for Best Results!</b><br>  ① Use a <b>transparent background <code>PNG</code> cutout</b> of a face or character — our engine auto-trims empty margins and blends it over the cube’s pastel color like an official game character!<br>  ② For <b>regular photos (<code>JPG</code>)</b>, pick a close-up centered face; it fills the rounded cube, and you can switch between <b>[Remove BG]</b> and <b>[Keep Original]</b> in the editor.'
            ],
            closeBtn: 'Got It (Close)'
        },
        ja: {
            langLabel: '🇯🇵 日本語',
            settingsTitle: '⚙️ 設定',
            soundLabel: 'サウンド',
            vibrateLabel: '振動',
            resetLabel: 'リセット',
            closeSettingsBtn: '戻る',
            settingsCharLabel: 'マイキャラブロック',
            settingsCharBtn: '🎨 カスタム',
            settingsHowtoLabel: '遊び方ガイド',
            settingsHowtoBtn: '📖 遊び方',
            settingsLangLabel: '言語 (Language)',
            modalTitle: '📖 遊び方ガイド (How to Play)',
            sec1Title: '🍓 1. 基本の遊び方',
            sec1Body: [
                '• 3Dオーブ（球体）を縦・横にスライドして回転させ、<b>同じ絵柄のブロックを3個以上</b>並べましょう！',
                '• 一度に4個・5個以上揃えると球体がダイナミックに跳ねて高得点を獲得できます。',
                '• <b>5個同時マッチ(JACKPOT)</b>を達成すると、球体が弾け飛ぶ<b>3Dうさぎクランブルフィーバー</b>が発動します！'
            ],
            sec2Title: '🏆 2. スコア計算とステージクリア',
            sec2Body: [
                '• <b>基本スコア</b>: マッチしたブロック1個につき<code>10点</code>。連鎖コンボでさらにスコアが伸びます。',
                '• <b>ターゲット2倍ボーナス (TARGET x2)</b>: 下部に表示されたターゲットブロックを消すと<b>スコアが2倍(1個20点)</b>になります！',
                '• <b>ステージクリア＆フォトゾーン</b>: 目標スコア達成でステージクリア！限定ステッカーを集めて<b>フォトゾーン</b>で記念撮影が楽しめます。'
            ],
            sec3Title: '🎨 3. キャラの入れ方＆推奨画像サイズ・拡張子',
            sec3Body: [
                '• <b>開き方</b>: <b>設定(⚙️) → [🎨 カスタム]</b> またはタイトル画面のカスタムボタンをタップします。',
                '• <b>7+1システム</b>: 8番の代表イチゴうさぎ(固定主人公)を除く<b>1番〜7番スロット</b>に写真やイラストを入れられます（1枠 <b>₩2,500</b> / 7枠パック <b>₩15,000</b>）。',
                '• <b>推奨画像サイズ</b>: 正方形の<b><code>512 × 512 px</code> または <code>1024 × 1024 px</code> (1:1比率)</b>が最も綺麗です。<i>（※スマホの縦長・横長写真やどんなサイズの画像でも、自動フィット機能でキューブにぴったり収まります！）</i>',
                '• <b>対応ファイル拡張子</b>: <b><code>PNG</code>, <code>JPG (JPEG)</code>, <code>WEBP</code>, <code>GIF</code>, <code>HEIC</code></b>。',
                '• <b>✨ もっと綺麗に作るコツ！</b><br>  ① <b>背景透過の<code>PNG</code>画像（切り抜き画像）</b>を入れると、余白が自動調整され、ブロックのパステル背景色の上に公式キャラのように立体的に配置されます！<br>  ② <b>通常の写真(<code>JPG</code>など)</b>は、顔やキャラが大きく中央に写ったものを選べば角丸キューブにぴったり収まり、編集画面で<b>「背景を消す」</b>と<b>「元画像のまま」</b>を切り替えられます。'
            ],
            closeBtn: '閉じる'
        },
        zh: {
            langLabel: '🇨🇳 中文',
            settingsTitle: '⚙️ 设置',
            soundLabel: '音效',
            vibrateLabel: '震动',
            resetLabel: '重置',
            closeSettingsBtn: '返回游戏',
            settingsCharLabel: '自定义角色方块',
            settingsCharBtn: '🎨 装扮',
            settingsHowtoLabel: '游戏玩法说明',
            settingsHowtoBtn: '📖 游戏方法',
            settingsLangLabel: '语言 (Language)',
            modalTitle: '📖 游戏方法 (How to Play)',
            sec1Title: '🍓 1. 基本玩法',
            sec1Body: [
                '• 上下左右滑动旋转3D球体，将<b>3个或以上相同的水果兔方块</b>排成一排即可消除！',
                '• 同时匹配4个或5个以上方块会触发球体弹跳特效并获得高额分数。',
                '• 达成<b>5连消(JACKPOT)</b>时，球体将华丽爆裂并触发<b>3D兔子狂热崩塌特效</b>！'
            ],
            sec2Title: '🏆 2. 分数与过关规则',
            sec2Body: [
                '• <b>基础分数</b>: 每消除1个方块得<code>10分</code>，连续消除可快速累积高分。',
                '• <b>目标方块双倍奖励 (TARGET x2)</b>: 消除底部显示的目标方块可获得<b>2倍分数(每个20分)</b>！',
                '• <b>过关与拍照区</b>: 达到目标分数即可过关，解锁精美贴纸并在<b>拍照区(Photo Zone)</b>留念！'
            ],
            sec3Title: '🎨 3. 如何放入角色及推荐图片尺寸/格式',
            sec3Body: [
                '• <b>进入方式</b>: 打开<b>设置(⚙️) → [🎨 装扮]</b> 或点击主界面的自定义角色按钮。',
                '• <b>7+1系统</b>: 除8号招牌草莓兔(固定主角)外，<b>1至7号槽位</b>均可放入您的照片、宠物或手绘角色（单槽解锁 <b>₩2,500</b> / 7槽全套礼包 <b>₩15,000</b>）。',
                '• <b>推荐图片尺寸</b>: 正方形 <b><code>512 × 512 px</code> 或 <code>1024 × 1024 px</code> (1:1比例)</b> 效果最佳。<i>（无论放入任何尺寸或长宽比的手机照片、插画，智能适配引擎都会自动居中裁剪并完美贴合到3D方块上！）</i>',
                '• <b>支持的文件格式</b>: <b><code>PNG</code>, <code>JPG (JPEG)</code>, <code>WEBP</code>, <code>GIF</code>, <code>HEIC</code></b>。',
                '• <b>✨ 制作更精美方块的小贴士！</b><br>  ① 推荐使用<b>透明背景的 <code>PNG</code> 抠图</b>（只保留人物/宠物头像或卡通角色），系统会自动去除多余空白并叠加在方块柔和底色上，宛如官方原生角色！<br>  ② 使用<b>普通照片(<code>JPG</code>等)</b>时，建议选择主体居中的近照，它会铺满圆角方块，并可在编辑界面切换<b>[去除背景]</b>与<b>[保留原图]</b>。'
            ],
            closeBtn: '确定 (关闭)'
        }
    };

    function detectBrowserLang() {
        const navLangs = (navigator.languages && navigator.languages.length)
            ? navigator.languages
            : [navigator.language || navigator.userLanguage || 'en'];
        for (const raw of navLangs) {
            const code = String(raw || '').toLowerCase();
            if (code.startsWith('ko')) return 'ko';
            if (code.startsWith('ja')) return 'ja';
            if (code.startsWith('zh')) return 'zh';
            if (code.startsWith('en')) return 'en';
        }
        return 'en';
    }

    function getLang() {
        const saved = localStorage.getItem(STORAGE_KEY_LANG);
        if (saved && I18N_GUIDE[saved]) return saved;
        return detectBrowserLang();
    }

    function setLang(lang) {
        if (!I18N_GUIDE[lang]) return;
        localStorage.setItem(STORAGE_KEY_LANG, lang);
        if (typeof window.applyI18n === 'function') {
            window.applyI18n(lang);
        }
        if (typeof window.refreshRecipeI18n === 'function') {
            window.refreshRecipeI18n();
        }
        refreshLocalizedSettingsUI();
        renderHowToContent();
    }

    // Localized slot display names & slot-studio / purchase / crop UI text.
    // Language follows getLang() (ko / en / ja / zh); unknown languages read English.
    const SLOT_UI_I18N = {
        ko: {
            fixedBadge: '고정 주인공',
            fixedHero: '⭐ 게임 대표 캐릭터',
            applied: '적용됨',
            unlocked: '해금됨',
            locked: '🔒 잠김',
            upload: '📷 사진/그림 넣기',
            resetTitle: '기본 과일로 복원',
            unlockBtn: '🔓 ₩2,500 해금',
            studioSubtitle: '🎨 나만의 캐릭터 블록 꾸미기',
            specBanner: '📐 <b>권장 규격</b>: 정사각형 <code>512×512 px</code> (확장자: <code>PNG, JPG, WEBP, GIF</code>)<br>✨ <b>꿀팁</b>: 배경이 투명한 <b>PNG 캐릭터/누끼 그림</b>을 넣으면 블록 색깔 위에 입체적으로 합성되며, 일반 사진도 어떤 크기든 <b>큐브에 딱 맞게 자동 보정</b>됩니다!',
            toggleLabel: '✨ 게임에 내 캐릭터 블록 적용하기',
            packTitle: '🎁 올인원 패키지 할인 (₩17,500 → ₩15,000)',
            packHeadline: '7개 커스텀 슬롯 전체 한 번에 해금!',
            packBtn: '💎 7개 전체 패키지 해금 (₩15,000)',
            allUnlocked: '🎉 7개 커스텀 슬롯이 모두 해금되었습니다! 자유롭게 사진이나 그림을 넣어보세요.',
            cropTitle: '📸 슬롯 {n} 큐브 블록 맞춤',
            cropDetectPng: '✨ <b>투명 배경(PNG) 캐릭터</b>가 감지되어 여백을 자동 정리했습니다!',
            cropDetectPhoto: '✨ 사진이 찌그러지지 않게 <b>3D 큐브 정중앙</b>에 자동 맞춤되었습니다!',
            sizeLabel: '크기',
            rotateBtn: '🔄 회전',
            rotateTitle: '90도 회전',
            centerBtn: '정중앙',
            centerTitle: '중앙 초기화',
            cropTip: '💡 <b>팁</b>: 손가락이나 마우스로 그림을 드래그해 위치를 미세 조정할 수 있습니다. (권장: <code>512×512</code> 정사각형 <code>PNG/JPG</code>)',
            cancel: '취소',
            applyCube: '✨ 큐브에 적용하기',
            buy: '구매하기',
            singleTitle: '슬롯 {n} 캐릭터 해금',
            singleDesc: '선택한 블록 슬롯 1개를 영구 해금하여 내 사진이나 캐릭터를 자유롭게 넣을 수 있습니다.',
            singleBadge: '낱개 해금',
            allTitle: '7개 캐릭터 슬롯 전체 패키지',
            allDesc: '대표 딸기 토끼(고정 주인공)를 제외한 모든 커스텀 슬롯 7개를 한 번에 영구 해금합니다! (낱개 구매 대비 ₩2,500 할인)',
            allBadge: 'BEST · ₩2,500 할인'
        },
        en: {
            fixedBadge: 'Signature',
            fixedHero: '⭐ Main Game Character',
            applied: 'Applied',
            unlocked: 'Unlocked',
            locked: '🔒 Locked',
            upload: '📷 Add Photo',
            resetTitle: 'Restore default fruit',
            unlockBtn: '🔓 Unlock ₩2,500',
            studioSubtitle: '🎨 Customize My Character Blocks',
            specBanner: '📐 <b>Recommended</b>: square <code>512×512 px</code> (formats: <code>PNG, JPG, WEBP, GIF</code>)<br>✨ <b>Tip</b>: a <b>transparent PNG character/cutout</b> blends over the block color in 3D, and any photo size is <b>auto-fitted to the cube</b>!',
            toggleLabel: '✨ Use my character blocks in the game',
            packTitle: '🎁 All-in-One Pack (₩17,500 → ₩15,000)',
            packHeadline: 'Unlock all 7 custom slots at once!',
            packBtn: '💎 Unlock all 7 slots (₩15,000)',
            allUnlocked: '🎉 All 7 custom slots are unlocked! Add photos or drawings freely.',
            cropTitle: '📸 Slot {n} Cube Fit',
            cropDetectPng: '✨ A <b>transparent PNG character</b> was detected and the empty margins were trimmed automatically!',
            cropDetectPhoto: '✨ Your photo was auto-fitted to the <b>center of the 3D cube</b> without distortion!',
            sizeLabel: 'Size',
            rotateBtn: '🔄 Rotate',
            rotateTitle: 'Rotate 90°',
            centerBtn: 'Center',
            centerTitle: 'Reset to center',
            cropTip: '💡 <b>Tip</b>: drag the image with your finger or mouse to fine-tune the position. (Recommended: <code>512×512</code> square <code>PNG/JPG</code>)',
            cancel: 'Cancel',
            applyCube: '✨ Apply to Cube',
            buy: 'Buy',
            singleTitle: 'Unlock Slot {n} Character',
            singleDesc: 'Permanently unlock one block slot so you can add your own photo or character freely.',
            singleBadge: 'Single slot',
            allTitle: 'All 7 Character Slots Package',
            allDesc: 'Permanently unlock all seven custom slots at once, except the signature Strawberry Rabbit (fixed hero)! Save ₩2,500 versus buying them one by one.',
            allBadge: 'BEST · Save ₩2,500'
        },
        ja: {
            fixedBadge: '固定キャラ',
            fixedHero: '⭐ ゲームの看板キャラ',
            applied: '適用中',
            unlocked: '解放済み',
            locked: '🔒 ロック',
            upload: '📷 写真を入れる',
            resetTitle: '元の果物に戻す',
            unlockBtn: '🔓 ₩2,500 解放',
            studioSubtitle: '🎨 マイキャラブロックを飾る',
            specBanner: '📐 <b>推奨サイズ</b>: 正方形 <code>512×512 px</code>（対応: <code>PNG, JPG, WEBP, GIF</code>）<br>✨ <b>コツ</b>: 背景が透明な<b>PNGのキャラクター/切り抜き画像</b>ならブロックの色の上に立体的に合成され、普通の写真もどんなサイズでも<b>キューブにぴったり自動補正</b>されます！',
            toggleLabel: '✨ ゲームにマイキャラブロックを適用する',
            packTitle: '🎁 オールインワンパック割引（₩17,500 → ₩15,000）',
            packHeadline: 'カスタムスロット7個をまとめて解放！',
            packBtn: '💎 7個まとめて解放（₩15,000）',
            allUnlocked: '🎉 カスタムスロット7個がすべて解放されました！写真や絵を自由に入れてみましょう。',
            cropTitle: '📸 スロット{n} キューブブロック調整',
            cropDetectPng: '✨ <b>透明背景（PNG）のキャラクター</b>を検出し、余白を自動で整えました！',
            cropDetectPhoto: '✨ 写真がゆがまないよう<b>3Dキューブの中央</b>に自動で合わせました！',
            sizeLabel: 'サイズ',
            rotateBtn: '🔄 回転',
            rotateTitle: '90度回転',
            centerBtn: '中央',
            centerTitle: '中央に戻す',
            cropTip: '💡 <b>ヒント</b>: 指やマウスで画像をドラッグすると位置を微調整できます。（推奨: <code>512×512</code> 正方形 <code>PNG/JPG</code>）',
            cancel: 'キャンセル',
            applyCube: '✨ キューブに適用',
            buy: '購入する',
            singleTitle: 'スロット{n} キャラクター解放',
            singleDesc: '選んだブロックスロット1個を永久に解放し、自分の写真やキャラクターを自由に入れられます。',
            singleBadge: '1個解放',
            allTitle: 'キャラクタースロット7個 全部パック',
            allDesc: '看板キャラのいちごうさぎ（固定）を除くカスタムスロット7個をまとめて永久解放します！（1個ずつ買うより₩2,500お得）',
            allBadge: 'BEST · ₩2,500 お得'
        }
    };

    function getSlotUiText(langOverride) {
        const lang = langOverride || getLang();
        return SLOT_UI_I18N[lang] || SLOT_UI_I18N.en;
    }

    // [AUTO CUTOUT v1.7.0] Strings for the auto background detection badge, the
    // [배경 지우기] / [원본 그대로] preview switch and the sensitivity slider.
    // Supported in ko / en / ja / zh / vi / es (falls back to en).
    const AUTO_UI_I18N = {
        ko: {
            badgeTransparent: '자동 판별: 투명 PNG',
            badgeRemoved: '자동 판별: 배경 제거',
            badgePhoto: '자동 판별: 원본 사진',
            hintTransparent: '투명 배경 캐릭터로 인식했습니다. 빈 여백을 정리해 슬롯 파스텔 색 위에 올립니다. (체크무늬 = 투명 영역)',
            hintRemoved: '단색 배경을 인식해 외곽 배경만 자동으로 지웠습니다. 체크무늬 = 지워진 배경(투명), 흰 얼굴·눈은 그대로 보존됩니다.',
            hintPhoto: '복잡한 배경의 사진·일러스트로 인식해 누끼를 따지 않고 둥근 블록에 꽉 차게 맞춥니다.',
            cutoutOn: '배경 지우기',
            cutoutOff: '원본 그대로',
            toleranceLabel: '배경 제거 감도',
            cutoutManualHint: '배경 지우기를 켜면 테두리와 비슷한 색을 배경으로 지웁니다.',
            purchaseUnavailable: '🛒 앱에서만 결제할 수 있어요. 결제창을 열 수 없습니다. 잠시 후 다시 시도해 주세요.',
        },
        en: {
            badgeTransparent: 'Auto: Transparent PNG',
            badgeRemoved: 'Auto: Background Removed',
            badgePhoto: 'Auto: Original Photo',
            hintTransparent: 'Transparent character detected. Empty margins were trimmed and it sits over the slot pastel color. (Checker = transparent area)',
            hintRemoved: 'Solid background detected and removed automatically. Checker = removed (transparent) background; white face and eye details are kept.',
            hintPhoto: 'Complex photo or illustration detected. No cutout is applied — it fills the rounded block.',
            cutoutOn: 'Remove BG',
            cutoutOff: 'Keep Original',
            toleranceLabel: 'BG Sensitivity',
            cutoutManualHint: 'With Remove BG on, colors similar to the border are erased as background.',
            purchaseUnavailable: '🛒 In-app purchase is available in the app only. Could not open the payment sheet — please try again.',
        },
        ja: {
            badgeTransparent: '自動判定: 透過PNG',
            badgeRemoved: '自動判定: 背景を自動除去',
            badgePhoto: '自動判定: 元の写真',
            hintTransparent: '背景が透明なキャラクターを検出しました。余白を整えてスロットのパステル色の上に重ねます。（チェッカー＝透明領域）',
            hintRemoved: '単色の背景を検出して外側の背景だけを自動で除去しました。チェッカー＝除去された背景（透明）、白い顔や白目はそのまま保持されます。',
            hintPhoto: '複雑な背景の写真・イラストを検出しました。切り抜きはせず、角丸ブロックいっぱいに合わせます。',
            cutoutOn: '背景を消す',
            cutoutOff: '元画像のまま',
            toleranceLabel: '背景除去の感度',
            cutoutManualHint: '「背景を消す」をオンにすると、枠に近い色を背景として除去します。',
            purchaseUnavailable: '🛒 アプリ内でのみ購入できます。決済画面を開けませんでした。しばらくしてから再度お試しください。',
        },
        zh: {
            badgeTransparent: '自动判定: 透明PNG',
            badgeRemoved: '自动判定: 已去除背景',
            badgePhoto: '自动判定: 原图照片',
            hintTransparent: '检测到透明背景的角色。已自动整理空白边距，并叠放在槽位的马卡龙底色上。（棋盘格 = 透明区域）',
            hintRemoved: '检测到纯色背景并仅自动去除外部背景。棋盘格 = 已去除的背景（透明），白色脸部与眼白会完整保留。',
            hintPhoto: '检测到复杂背景的照片/插画。不进行抠图，直接铺满圆角方块。',
            cutoutOn: '去除背景',
            cutoutOff: '保留原图',
            toleranceLabel: '背景去除灵敏度',
            cutoutManualHint: '开启去除背景后，与边缘相近的颜色会被当作背景去除。',
            purchaseUnavailable: '🛒 仅可在应用内购买。无法打开付款窗口，请稍后重试。',
        },
        vi: {
            badgeTransparent: 'Tự động: PNG trong suốt',
            badgeRemoved: 'Tự động: Đã xóa nền',
            badgePhoto: 'Tự động: Ảnh gốc',
            hintTransparent: 'Đã nhận diện nhân vật nền trong suốt. Phần trống được cắt gọn và đặt lên màu pastel của ô. (Ô bàn cờ = vùng trong suốt)',
            hintRemoved: 'Đã nhận diện nền đơn sắc và chỉ tự động xóa nền bên ngoài. Ô bàn cờ = nền đã xóa (trong suốt); mặt trắng và lòng mắt trắng được giữ nguyên.',
            hintPhoto: 'Đã nhận diện ảnh/hình minh họa nền phức tạp. Không tách nền — ảnh lấp đầy khối bo góc.',
            cutoutOn: 'Xóa nền',
            cutoutOff: 'Giữ ảnh gốc',
            toleranceLabel: 'Độ nhạy xóa nền',
            cutoutManualHint: 'Khi bật Xóa nền, màu gần với viền sẽ được xóa làm nền.',
            purchaseUnavailable: '🛒 Chỉ có thể mua trong ứng dụng. Không mở được cửa sổ thanh toán — vui lòng thử lại sau.',
        },
        es: {
            badgeTransparent: 'Auto: PNG transparente',
            badgeRemoved: 'Auto: Fondo eliminado',
            badgePhoto: 'Auto: Foto original',
            hintTransparent: 'Personaje con fondo transparente detectado. Se ajustaron los márgenes y va sobre el color pastel del bloque. (Cuadros = zona transparente)',
            hintRemoved: 'Fondo de color sólido detectado y eliminado automáticamente solo por fuera. Cuadros = fondo eliminado (transparente); la cara y los ojos blancos se conservan.',
            hintPhoto: 'Foto o ilustración con fondo complejo detectada. No se recorta: llena el bloque redondeado.',
            cutoutOn: 'Quitar fondo',
            cutoutOff: 'Imagen original',
            toleranceLabel: 'Sensibilidad',
            cutoutManualHint: 'Con Quitar fondo activado, los colores similares al borde se borran como fondo.',
            purchaseUnavailable: '🛒 La compra solo está disponible en la app. No se pudo abrir la ventana de pago; inténtalo de nuevo.',
        }
    };

    // Language for the new auto-cutout UI: saved guide language first, then the
    // browser locale (ko / ja / zh / vi / es / en).
    function getAutoLang() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_LANG);
            if (saved && AUTO_UI_I18N[saved]) return saved;
        } catch (e) { /* ignore */ }
        const navLangs = (navigator.languages && navigator.languages.length)
            ? navigator.languages
            : [navigator.language || 'en'];
        for (const raw of navLangs) {
            const code = String(raw || '').toLowerCase();
            if (code.startsWith('ko')) return 'ko';
            if (code.startsWith('ja')) return 'ja';
            if (code.startsWith('zh')) return 'zh';
            if (code.startsWith('vi')) return 'vi';
            if (code.startsWith('es')) return 'es';
            if (code.startsWith('en')) return 'en';
        }
        return 'en';
    }

    function getAutoUiText() {
        return AUTO_UI_I18N[getAutoLang()] || AUTO_UI_I18N.en;
    }

    // Display name of a slot in the active language (falls back to en, then ko).
    function getSlotDisplayName(slot, langOverride) {
        const lang = langOverride || getLang();
        const dict = slot.nameI18n || {};
        return dict[lang] || dict.en || slot.name;
    }

    function getUnlockedSlots() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_UNLOCKED);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed.filter(n => n >= 0 && n <= 6) : [];
        } catch (e) {
            return [];
        }
    }

    function saveUnlockedSlots(slots) {
        const clean = Array.from(new Set(slots.filter(n => n >= 0 && n <= 6))).sort((a, b) => a - b);
        localStorage.setItem(STORAGE_KEY_UNLOCKED, JSON.stringify(clean));
        return clean;
    }

    function getCustomImages() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_IMAGES);
            if (!raw) return {};
            return JSON.parse(raw) || {};
        } catch (e) {
            return {};
        }
    }

    function saveCustomImage(slotIdx, dataUrl) {
        if (slotIdx < 0 || slotIdx > 6) return;
        const map = getCustomImages();
        if (dataUrl) {
            map[String(slotIdx)] = dataUrl;
        } else {
            delete map[String(slotIdx)];
        }
        try {
            localStorage.setItem(STORAGE_KEY_IMAGES, JSON.stringify(map));
        } catch (quotaErr) {
            console.warn('[CustomCharacterIAP] Storage quota tight, compressing texture:', quotaErr);
        }
    }

    function isCustomPaletteEnabled() {
        const val = localStorage.getItem(STORAGE_KEY_ENABLED);
        return val === null ? true : val === 'true';
    }

    function setCustomPaletteEnabled(enabled) {
        localStorage.setItem(STORAGE_KEY_ENABLED, enabled ? 'true' : 'false');
    }

    function getSlotColor(slotIdx) {
        // Config.js declares COLORS as a top-level `const`, so it lives in the global lexical
        // scope and is NOT a property of `window`. Read the binding directly first; only then
        // fall back to a window.COLORS copy if some host ever provides one.
        let colors = null;
        try { if (typeof COLORS !== 'undefined' && COLORS) colors = COLORS; } catch (e) { colors = null; }
        if (!colors && window.COLORS) colors = window.COLORS;
        if (colors && colors[slotIdx]) {
            return colors[slotIdx];
        }
        const fallback = ["#FF3B30", "#FFCC00", "#FF2D55", "#AF52DE", "#FF9500", "#FF6B8B", "#FFD60A", "#FF3B30"];
        return fallback[slotIdx] || "#FF9500";
    }

    // =========================================================================
    // 1. STAGE INTERSTITIAL AD MANAGER (AdMob Native Bridge + Web Simulation)
    // =========================================================================
    const OrbAdManager = {
        showStageTransitionAd(stageOrCallback, maybeCallback) {
            const onComplete = typeof stageOrCallback === 'function' ? stageOrCallback : maybeCallback;
            const eng = window.activeOrbEngine || window.game;
            const stageNum = (typeof stageOrCallback === 'number') ? stageOrCallback : (eng ? eng.stage : 1);

            // Native interstitials (video / playable) can run 15~30s, so the old 8s timeout
            // advanced the stage behind the ad. Only use a long emergency timeout for the
            // worst case where the ad never opens or never reports back.
            const AD_EMERGENCY_TIMEOUT_MS = 45000;
            const AD_RETURN_DELAY_MS = 800;

            let completed = false;
            let emergencyTimer = null;
            let returnTimer = null;
            let adAppeared = false;

            const cleanupNativeAd = () => {
                if (emergencyTimer !== null) {
                    clearTimeout(emergencyTimer);
                    emergencyTimer = null;
                }
                if (returnTimer !== null) {
                    clearTimeout(returnTimer);
                    returnTimer = null;
                }
                window.removeEventListener('blur', onWindowBlur);
                window.removeEventListener('focus', onWindowFocus);
                document.removeEventListener('visibilitychange', onVisibilityChange);
                if (window.__onNativeInterstitialClosed === nativeClosedHandler) {
                    window.__onNativeInterstitialClosed = null;
                }
            };

            const safeComplete = () => {
                if (completed) return;
                completed = true;
                cleanupNativeAd();
                if (typeof onComplete === 'function') onComplete();
            };

            // Native bridge calls this back when the interstitial is dismissed.
            function nativeClosedHandler() {
                safeComplete();
            }

            // Safety net for a missed native callback: once the ad activity has actually
            // covered the WebView (blur / hidden), complete shortly after it returns
            // (focus / visible).
            function scheduleReturnComplete() {
                if (completed || returnTimer !== null) return;
                returnTimer = setTimeout(safeComplete, AD_RETURN_DELAY_MS);
            }

            function onWindowBlur() {
                adAppeared = true;
            }

            function onWindowFocus() {
                if (adAppeared) scheduleReturnComplete();
            }

            function onVisibilityChange() {
                if (document.hidden || document.visibilityState === 'hidden') {
                    adAppeared = true;
                    return;
                }
                if (adAppeared) scheduleReturnComplete();
            }

            const armNativeAdSafety = () => {
                window.__onNativeInterstitialClosed = nativeClosedHandler;
                window.addEventListener('blur', onWindowBlur);
                window.addEventListener('focus', onWindowFocus);
                document.addEventListener('visibilitychange', onVisibilityChange);
                if (document.hidden) adAppeared = true;
                emergencyTimer = setTimeout(safeComplete, AD_EMERGENCY_TIMEOUT_MS);
            };

            try {
                // 1) Android Native Bridge
                if (window.AndroidOrbAd && typeof window.AndroidOrbAd.showInterstitialAd === 'function') {
                    armNativeAdSafety();
                    window.AndroidOrbAd.showInterstitialAd(stageNum);
                    return;
                }

                // 2) iOS WKWebView Native Bridge
                if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.orbAd) {
                    armNativeAdSafety();
                    window.webkit.messageHandlers.orbAd.postMessage({
                        action: 'showInterstitial',
                        stage: stageNum
                    });
                    return;
                }

                // 3) Web / Preview Interstitial Overlay
                this.showWebInterstitialOverlay(stageNum, safeComplete);
            } catch (err) {
                console.warn('[OrbAdManager] Ad error, continuing stage:', err);
                safeComplete();
            }
        },

        showWebInterstitialOverlay(stageNum, onComplete) {
            let overlay = document.getElementById('orb-stage-ad-overlay');
            if (!overlay) {
                overlay = document.getElementById('orb-stage-ad-overlay');
                overlay = document.createElement('div');
                overlay.id = 'orb-stage-ad-overlay';
                overlay.style.cssText = `
                    position: fixed; inset: 0; z-index: 99999;
                    background: rgba(10, 12, 24, 0.94);
                    backdrop-filter: blur(12px);
                    display: flex; flex-direction: column;
                    align-items: center; justify-content: center;
                    color: #fff; font-family: 'Outfit', 'Fredoka', sans-serif;
                    padding: 20px; text-align: center;
                `;
                document.body.appendChild(overlay);
            }

            overlay.innerHTML = `
                <div style="background: rgba(24, 28, 48, 0.96); border: 1.5px solid rgba(255,255,255,0.22); border-radius: 22px; padding: 18px 16px; max-width: 280px; width: 82%; box-shadow: 0 18px 40px rgba(0,0,0,0.6);">
                    <div style="font-size: 10px; letter-spacing: 1.2px; color: #ffca28; font-weight: 800; margin-bottom: 5px;">STAGE ${stageNum} CLEAR · SPONSORED</div>
                    <div style="font-size: 16.5px; font-weight: 900; margin-bottom: 8px; color: #fff;">🎨 나만의 캐릭터로 플레이!</div>
                    <p style="font-size: 11.5px; color: rgba(255,255,255,0.85); line-height: 1.45; margin-bottom: 12px;">
                        내 사진·반려동물·최애 캐릭터 7종과<br>
                        대표 딸기 토끼가 함께하는 <b>7+1 커스텀 블록</b>!
                    </p>
                    <div style="display:flex; justify-content:center; gap:6px; margin-bottom: 14px;">
                        <img src="strawberry.png" style="width:40px;height:40px;border-radius:11px;border:2px solid #ff4081;background:#fff;object-fit:contain;">
                        <div style="width:40px;height:40px;border-radius:11px;border:1.5px dashed #00e5ff;display:flex;align-items:center;justify-content:center;font-size:17px;background:rgba(0,229,255,0.12);">📸</div>
                        <div style="width:40px;height:40px;border-radius:11px;border:1.5px dashed #ffca28;display:flex;align-items:center;justify-content:center;font-size:17px;background:rgba(255,202,40,0.12);">🐶</div>
                        <div style="width:40px;height:40px;border-radius:11px;border:1.5px dashed #69f0ae;display:flex;align-items:center;justify-content:center;font-size:17px;background:rgba(105,240,174,0.12);">👶</div>
                    </div>
                    <button id="orb-ad-skip-btn" disabled style="
                        width: 100%; padding: 11px; border-radius: 999px; border: none;
                        background: rgba(255,255,255,0.2); color: #fff; font-weight: 800;
                        font-size: 13.5px; cursor: not-allowed; transition: all 0.2s;
                    ">다음 스테이지 준비 중... (2)</button>
                </div>
            `;
            overlay.style.display = 'flex';

            const btn = overlay.querySelector('#orb-ad-skip-btn');
            let remaining = 2;
            const timer = setInterval(() => {
                remaining -= 1;
                if (remaining > 0) {
                    btn.textContent = `다음 스테이지 준비 중... (${remaining})`;
                } else {
                    clearInterval(timer);
                    btn.disabled = false;
                    btn.style.background = 'linear-gradient(135deg, #00e676, #00b0ff)';
                    btn.style.color = '#00251a';
                    btn.style.cursor = 'pointer';
                    btn.textContent = '▶ 다음 스테이지로 이동';
                }
            }, 900);

            btn.onclick = () => {
                clearInterval(timer);
                overlay.style.display = 'none';
                onComplete();
            };
        }
    };

    // =========================================================================
    // 2. IN-APP PURCHASE (IAP) BRIDGE (₩2,500 Single / ₩15,000 All 7 Pack)
    // =========================================================================
    // Fake-payment guard: a purchase is ONLY granted by a real native Play Billing result
    // (window.__onOrbIAPResult(true) from AndroidOrbIAP). The web page / a billing failure never
    // unlocks a slot — it only shows this notice (same policy as Merge Cafe 693e9da).
    function showPurchaseNotice() {
        const AU = getAutoUiText();
        const msg = AU.purchaseUnavailable || 'In-app purchase is not available right now.';
        let toast = document.getElementById('orb-iap-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'orb-iap-toast';
            toast.style.cssText = 'position: fixed; left: 50%; bottom: 78px; transform: translateX(-50%); z-index: 100003; background: rgba(20,22,34,0.96); color: #fff; border: 1.5px solid rgba(255,255,255,0.28); border-radius: 14px; padding: 11px 16px; font-size: 12.5px; font-weight: 800; text-align: center; max-width: 86vw; box-shadow: 0 10px 30px rgba(0,0,0,0.5); font-family: "Outfit", "Fredoka", sans-serif;';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.style.display = 'block';
        clearTimeout(showPurchaseNotice._t);
        showPurchaseNotice._t = setTimeout(() => { toast.style.display = 'none'; }, 2800);
    }

    const OrbIAPManager = {
        SKU_SINGLE: 'orb_custom_slot_1',     // ₩2,500
        SKU_ALL_7: 'orb_custom_pack_7',      // ₩15,000

        purchaseSingleSlot(slotIdx, onSuccess) {
            if (slotIdx < 0 || slotIdx > 6) return;
            const onNativeSuccess = () => {
                const unlocked = getUnlockedSlots();
                unlocked.push(slotIdx);
                saveUnlockedSlots(unlocked);
                if (onSuccess) onSuccess();
            };

            if (window.AndroidOrbIAP && typeof window.AndroidOrbIAP.purchase === 'function') {
                window.__onOrbIAPResult = (success) => { if (success) onNativeSuccess(); };
                window.__onOrbIAPFallback = () => { showPurchaseNotice(); };
                window.AndroidOrbIAP.purchase(this.SKU_SINGLE, slotIdx);
                return;
            }

            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.orbIAP) {
                window.__onOrbIAPResult = (success) => { if (success) onNativeSuccess(); };
                window.__onOrbIAPFallback = () => { showPurchaseNotice(); };
                window.webkit.messageHandlers.orbIAP.postMessage({
                    action: 'purchase',
                    sku: this.SKU_SINGLE,
                    slotIdx: slotIdx
                });
                return;
            }

            // Web page (no native billing bridge): never simulate a purchase.
            showPurchaseNotice();
        },

        purchaseAllSlots(onSuccess) {
            const onNativeSuccess = () => {
                saveUnlockedSlots([0, 1, 2, 3, 4, 5, 6]);
                if (onSuccess) onSuccess();
            };

            if (window.AndroidOrbIAP && typeof window.AndroidOrbIAP.purchase === 'function') {
                window.__onOrbIAPResult = (success) => { if (success) onNativeSuccess(); };
                window.__onOrbIAPFallback = () => { showPurchaseNotice(); };
                window.AndroidOrbIAP.purchase(this.SKU_ALL_7, -1);
                return;
            }

            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.orbIAP) {
                window.__onOrbIAPResult = (success) => { if (success) onNativeSuccess(); };
                window.__onOrbIAPFallback = () => { showPurchaseNotice(); };
                window.webkit.messageHandlers.orbIAP.postMessage({
                    action: 'purchase',
                    sku: this.SKU_ALL_7,
                    slotIdx: -1
                });
                return;
            }

            // Web page (no native billing bridge): never simulate a purchase.
            showPurchaseNotice();
        },

        showPurchaseConfirmModal({ title, desc, price, badge, onConfirm }) {
            let modal = document.getElementById('orb-iap-confirm-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'orb-iap-confirm-modal';
                modal.style.cssText = `
                    position: fixed; inset: 0; z-index: 100001;
                    background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(8px);
                    display: flex; align-items: center; justify-content: center;
                    padding: 16px; font-family: 'Outfit', 'Fredoka', sans-serif;
                `;
                document.body.appendChild(modal);
            }

            const T = getSlotUiText();
            modal.innerHTML = `
                <div style="background: #1a1d2e; border: 2px solid rgba(255,255,255,0.18); border-radius: 26px; max-width: 350px; width: 100%; padding: 24px; color: #fff; text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,0.6);">
                    <div style="display:inline-block; background: linear-gradient(90deg,#ff4081,#ff9100); padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 800; margin-bottom: 10px;">${badge}</div>
                    <h3 style="margin: 0 0 10px 0; font-size: 20px; font-weight: 900;">${title}</h3>
                    <p style="font-size: 13px; color: rgba(255,255,255,0.78); line-height: 1.5; margin: 0 0 18px 0;">${desc}</p>
                    <div style="background: rgba(255,255,255,0.06); border-radius: 16px; padding: 12px; margin-bottom: 18px; font-size: 22px; font-weight: 900; color: #00e676;">
                        ${price}
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button id="iap-cancel-btn" style="flex: 1; padding: 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.2); background: transparent; color: #fff; font-weight: 700; cursor: pointer;">${T.cancel}</button>
                        <button id="iap-buy-btn" style="flex: 1.4; padding: 12px; border-radius: 14px; border: none; background: linear-gradient(135deg, #00e676, #00b0ff); color: #00221a; font-weight: 900; font-size: 15px; cursor: pointer;">${T.buy}</button>
                    </div>
                </div>
            `;
            modal.style.display = 'flex';

            modal.querySelector('#iap-cancel-btn').onclick = () => {
                modal.style.display = 'none';
            };
            modal.querySelector('#iap-buy-btn').onclick = () => {
                modal.style.display = 'none';
                if (onConfirm) onConfirm();
            };
        }
    };

    // =========================================================================
    // 3. SMART AUTO-FIT CUBE PROCESSOR (ANY IMAGE / CHARACTER -> PERFECT 3D CUBE)
    // =========================================================================
    // [AUTO CUTOUT v1.7.0] Pure-canvas, offline, zero-cost background analysis.
    // -------------------------------------------------------------------------
    // 1) 'transparent' : PNG cutout — the outer edge band is mostly transparent
    //                    (>= 15 %). Keep transparency, trim empty margins, slot pastel shows.
    // 2) 'solid_bg'    : character / illustration on one solid colour (white, black, pastel…).
    //                    The border colour is uniform (high similar ratio, low std, all four
    //                    corners agree) and the inside differs from it → auto cutout ON.
    // 3) 'photo'       : real photo / full-background illustration — busy or gradient border.
    //                    Auto cutout OFF (keep original), cover-fit to the rounded face.
    const AUTO_MAX_WORK = 512;      // working / cutout resolution cap
    const AUTO_ANALYSIS_MAX = 256;  // small canvas used for border + alpha statistics
    const AUTO_SIM_T = 38;          // "same as background" colour distance for statistics

    function makeScaledCanvas(sourceImg, maxSide) {
        const sw = sourceImg.width || sourceImg.naturalWidth || 256;
        const sh = sourceImg.height || sourceImg.naturalHeight || 256;
        const sc = Math.min(1, maxSide / Math.max(sw, sh, 1));
        const w = Math.max(1, Math.round(sw * sc));
        const h = Math.max(1, Math.round(sh * sc));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.getContext('2d').drawImage(sourceImg, 0, 0, w, h);
        return { canvas: c, w, h, scale: sc };
    }

    function rgbDist(r1, g1, b1, r2, g2, b2) {
        return Math.max(Math.abs(r1 - r2), Math.abs(g1 - g2), Math.abs(b1 - b2));
    }

    function analyzeAndNormalizeImage(sourceImg) {
        const sw = sourceImg.width || sourceImg.naturalWidth || 256;
        const sh = sourceImg.height || sourceImg.naturalHeight || 256;

        // ---- pass 1: small analysis canvas (border colour / alpha statistics) ----
        const an = makeScaledCanvas(sourceImg, AUTO_ANALYSIS_MAX);
        const aw = an.w, ah = an.h;
        let data = null;
        try {
            data = an.canvas.getContext('2d').getImageData(0, 0, aw, ah).data;
        } catch (e) {
            data = null;
        }
        if (!data) {
            return {
                sourceImg, origW: sw, origH: sh, autoType: 'photo', hasTransparency: false,
                bg: { r: 255, g: 255, b: 255 }, defaultTolerance: 32,
                trimmedCanvas: null, trimmedW: sw, trimmedH: sh,
                workCanvas: null, workData: null, workW: 0, workH: 0
            };
        }

        const idx = (x, y) => (y * aw + x) * 4;
        const band = Math.max(2, Math.round(Math.min(aw, ah) * 0.04));
        const inBand = (x, y) => (x < band || y < band || x >= aw - band || y >= ah - band);

        // ---- transparency along the outer edge ----
        let bandTotal = 0, bandTransparent = 0, totalTransparent = 0;
        for (let y = 0; y < ah; y++) {
            for (let x = 0; x < aw; x++) {
                const a = data[idx(x, y) + 3];
                if (a < 128) {
                    totalTransparent++;
                    if (inBand(x, y)) bandTransparent++;
                }
                if (inBand(x, y)) bandTotal++;
            }
        }
        const edgeTransRatio = bandTotal ? bandTransparent / bandTotal : 0;
        const totalTransRatio = totalTransparent / (aw * ah);
        const cornerAlpha = [
            data[idx(0, 0) + 3], data[idx(aw - 1, 0) + 3],
            data[idx(0, ah - 1) + 3], data[idx(aw - 1, ah - 1) + 3]
        ];
        const allCornersTransparent = cornerAlpha.every(a => a < 128);

        // ---- border colour statistics (opaque pixels of the outer ring) ----
        const brS = [], bgS = [], bbS = [];
        for (let y = 0; y < ah; y += 2) {
            for (let x = 0; x < aw; x += 2) {
                if (!inBand(x, y)) continue;
                const p = idx(x, y);
                if (data[p + 3] < 128) continue;
                brS.push(data[p]); bgS.push(data[p + 1]); bbS.push(data[p + 2]);
            }
        }
        const nS = brS.length;
        const median = (arr) => {
            const a = arr.slice().sort((p, q) => p - q);
            return a[a.length >> 1];
        };
        let br = 255, bgc = 255, bb = 255, rmsStd = 0;
        if (nS > 0) {
            br = median(brS); bgc = median(bgS); bb = median(bbS);
            let vr = 0, vg = 0, vb = 0;
            for (let i = 0; i < nS; i++) {
                vr += (brS[i] - br) * (brS[i] - br);
                vg += (bgS[i] - bgc) * (bgS[i] - bgc);
                vb += (bbS[i] - bb) * (bbS[i] - bb);
            }
            const stdR = Math.sqrt(vr / nS), stdG = Math.sqrt(vg / nS), stdB = Math.sqrt(vb / nS);
            rmsStd = Math.sqrt((stdR * stdR + stdG * stdG + stdB * stdB) / 3);
        }
        let similar = 0;
        for (let i = 0; i < nS; i++) {
            if (rgbDist(brS[i], bgS[i], bbS[i], br, bgc, bb) <= AUTO_SIM_T) similar++;
        }
        const simRatio = nS ? similar / nS : 0;
        let bgColors = [{ r: br, g: bgc, b: bb }];
        let twoColorOk = false;
        let twoColorRms = 0;

        // ---- optional second background colour (TWO-TONE card background) ----
        // A clean two-tone background (e.g. a pastel card with white rounded corners) leaves the
        // median border colour between the two colours, so we also accept a second dominant
        // border colour — only when the ring is still clean (>=85% within 38 of one of the two
        // colours and 90th-percentile residual <= 40). Busy photos stay photo.
        if (nS > 30 && simRatio < 0.78) {
            const buckets = new Map();
            for (let i = 0; i < nS; i++) {
                const key = `${brS[i] >> 4},${bgS[i] >> 4},${bbS[i] >> 4}`;
                buckets.set(key, (buckets.get(key) || 0) + 1);
            }
            const dominant = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2)
                .filter(entry => entry[1] >= nS * 0.15).map(entry => entry[0]);
            if (dominant.length === 2) {
                const centers = dominant.map(targetKey => {
                    const rs = [], gs = [], bs = [];
                    for (let i = 0; i < nS; i++) {
                        const key = `${brS[i] >> 4},${bgS[i] >> 4},${bbS[i] >> 4}`;
                        if (key !== targetKey) continue;
                        rs.push(brS[i]); gs.push(bgS[i]); bs.push(bbS[i]);
                    }
                    return { r: median(rs), g: median(gs), b: median(bs) };
                });
                const residuals = new Array(nS);
                let anySimilar = 0;
                for (let i = 0; i < nS; i++) {
                    let best = 255;
                    for (const center of centers) {
                        const dist = rgbDist(brS[i], bgS[i], bbS[i], center.r, center.g, center.b);
                        if (dist < best) best = dist;
                    }
                    residuals[i] = best;
                    if (best <= AUTO_SIM_T) anySimilar++;
                }
                residuals.sort((a, b) => a - b);
                const p90 = residuals[Math.floor(residuals.length * 0.9)] || 255;
                if (anySimilar / nS >= 0.85 && p90 <= 40) {
                    bgColors = centers;
                    twoColorOk = true;
                    twoColorRms = residuals[Math.floor(residuals.length * 0.5)] * 3;
                }
            }
        }
        const minBgDist = (red, green, blue) => {
            let best = 255;
            for (const center of bgColors) {
                const dist = rgbDist(red, green, blue, center.r, center.g, center.b);
                if (dist < best) best = dist;
            }
            return best;
        };

        // all four corner patches must match one of the border colours (busy / colourful corners → photo)
        let cornerOk = true;
        const cornerMeans = [];
        if (nS > 0) {
            const patch = Math.max(3, Math.round(Math.min(aw, ah) * 0.05));
            const corners = [[0, 0], [aw - patch, 0], [0, ah - patch], [aw - patch, ah - patch]];
            for (const cpos of corners) {
                let cr = 0, cg = 0, cb = 0, cc = 0;
                for (let y = cpos[1]; y < cpos[1] + patch; y++) {
                    for (let x = cpos[0]; x < cpos[0] + patch; x++) {
                        const p = idx(x, y);
                        if (data[p + 3] < 128) continue;
                        cr += data[p]; cg += data[p + 1]; cb += data[p + 2]; cc++;
                    }
                }
                if (!cc || minBgDist(cr / cc, cg / cc, cb / cc) > 46) {
                    cornerOk = false;
                    break;
                }
                cornerMeans.push({ r: cr / cc, g: cg / cc, b: cb / cc });
            }
        }

        // Two-tone CARD background: when all four corner patches agree on ONE of the two colours,
        // that colour is the outer corner colour and the other is the inner card colour. Stage 1
        // removes only the outer corner colour, Stage 2 only the inner card colour (the outer
        // colour is never in the Stage-2 background list). Generic: no colour is hardcoded.
        let cardPlan = null;
        if (twoColorOk && cornerMeans.length === 4) {
            const votes = [0, 0];
            for (const mean of cornerMeans) {
                const d0 = rgbDist(mean.r, mean.g, mean.b, bgColors[0].r, bgColors[0].g, bgColors[0].b);
                const d1 = rgbDist(mean.r, mean.g, mean.b, bgColors[1].r, bgColors[1].g, bgColors[1].b);
                votes[d0 <= d1 ? 0 : 1] += 1;
            }
            const outerIdx = votes[0] === 4 ? 0 : (votes[1] === 4 ? 1 : -1);
            if (outerIdx >= 0) {
                const outerColor = bgColors[outerIdx];
                const innerColor = bgColors[1 - outerIdx];
                if (rgbDist(outerColor.r, outerColor.g, outerColor.b, innerColor.r, innerColor.g, innerColor.b) > 40) {
                    cardPlan = { mode: 'card', outer: outerColor, inner: innerColor };
                }
            }
        }

        // how much of the inside differs from the border colour (is there a subject?)
        let inTotal = 0, inDiff = 0;
        const inner = band + 1;
        for (let y = inner; y < ah - inner; y += 2) {
            for (let x = inner; x < aw - inner; x += 2) {
                const p = idx(x, y);
                if (data[p + 3] < 128) continue;
                inTotal++;
                if (minBgDist(data[p], data[p + 1], data[p + 2]) > AUTO_SIM_T + 10) inDiff++;
            }
        }
        const coverage = inTotal ? inDiff / inTotal : 0;

        // default sensitivity from border noise (slider starts here). Kept low on clean
        // backgrounds so near-white face / eye whites inside a thin outline are not eaten.
        const defaultTolerance = Math.max(10, Math.min(24, Math.round(10 + (twoColorOk ? twoColorRms : rmsStd) * 2.5 + (simRatio < 0.95 ? 4 : 0))));
        const startTolerance = twoColorOk ? Math.max(defaultTolerance, 24) : defaultTolerance;

        // ---- classify ----
        let autoType = 'photo';
        if (edgeTransRatio >= 0.15 || (allCornersTransparent && totalTransRatio >= 0.15)) {
            autoType = 'transparent';
        } else if (nS > 30 && ((simRatio >= 0.78 && rmsStd <= 24) || twoColorOk) && cornerOk && coverage >= 0.03 && coverage <= 0.97) {
            autoType = 'solid_bg';
        }
        const cutoutPlan = (autoType === 'solid_bg' && cardPlan)
            ? cardPlan
            : { mode: 'single', backgrounds: bgColors, bg: bgColors[0] };

        // ---- transparent PNG: trim empty margins (existing behavior) ----
        if (autoType === 'transparent') {
            const wk = makeScaledCanvas(sourceImg, AUTO_MAX_WORK);
            const wd = wk.canvas.getContext('2d').getImageData(0, 0, wk.w, wk.h).data;
            let minX = wk.w, minY = wk.h, maxX = -1, maxY = -1;
            for (let y = 0; y < wk.h; y++) {
                for (let x = 0; x < wk.w; x++) {
                    if (wd[(y * wk.w + x) * 4 + 3] > 20) {
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            let trimmedCanvas = null, trimmedW = sw, trimmedH = sh;
            if (maxX >= minX && maxY >= minY) {
                const cw = maxX - minX + 1, ch = maxY - minY + 1;
                if (cw > 8 && ch > 8) {
                    trimmedCanvas = document.createElement('canvas');
                    trimmedCanvas.width = cw;
                    trimmedCanvas.height = ch;
                    trimmedCanvas.getContext('2d').drawImage(wk.canvas, minX, minY, cw, ch, 0, 0, cw, ch);
                    trimmedW = cw;
                    trimmedH = ch;
                }
            }
            return {
                sourceImg, origW: sw, origH: sh, autoType, hasTransparency: true,
                bg: bgColors[0], bgColors, cutoutPlan, defaultTolerance: startTolerance,
                trimmedCanvas, trimmedW, trimmedH,
                workCanvas: null, workData: null, workW: 0, workH: 0
            };
        }

        // ---- solid_bg / photo: keep a 512-cap working copy for flood-fill cutout ----
        const wk = makeScaledCanvas(sourceImg, AUTO_MAX_WORK);
        let workData = null;
        try {
            workData = wk.canvas.getContext('2d').getImageData(0, 0, wk.w, wk.h).data;
        } catch (e) {
            workData = null;
        }
        return {
            sourceImg, origW: sw, origH: sh, autoType, hasTransparency: false,
            bg: bgColors[0], bgColors, cutoutPlan, defaultTolerance: startTolerance,
            trimmedCanvas: null, trimmedW: sw, trimmedH: sh,
            workCanvas: wk.canvas, workData, workW: wk.w, workH: wk.h
        };
    }

    // ============================================================================
    // Generic outline-protected cutout engine (ported from KeycapLab a1aa1cb)
    //   Shared by every character/background type.
    //   • single_bg: border-connected BFS over background-coloured pixels.
    //   • card (two-tone): Stage 1 removes ONLY the outer corner colour; Stage 2 removes ONLY
    //     the inner card colour and NEVER includes the outer corner colour in its background
    //     list. Works for any colours (no hardcoded pink/white).
    //   • Both modes build a high-contrast foreground barrier, close it by a 2-px disk so a
    //     1–2 px gap in a hand-drawn outline cannot leak BFS into white face/fur, then flood
    //     only from the outside border. Neutral-light interior pixels are also protected in
    //     card mode when the card colour is chromatic.
    //   Returns Uint8Array mask (1 = background).
    // ============================================================================
    const CUTOUT_OUTLINE_CLOSE_RADIUS = 2;
    const CUTOUT_NEUTRAL_LIGHT_MAX_CHROMA = 32;
    const CUTOUT_NEUTRAL_LIGHT_MIN_MIN = 190;
    const CUTOUT_DARK_MAX_CHANNEL = 95;

    function isNeutralLightRGB(red, green, blue) {
        const mx = Math.max(red, green, blue);
        const mn = Math.min(red, green, blue);
        return (mx - mn) <= CUTOUT_NEUTRAL_LIGHT_MAX_CHROMA && mn >= CUTOUT_NEUTRAL_LIGHT_MIN_MIN;
    }

    function isNeutralLightColor(color) {
        return !!color && isNeutralLightRGB(color.r, color.g, color.b);
    }

    function normalizeCutoutPlan(spec, fallbackColors) {
        if (spec && spec.mode === 'card' && spec.outer && spec.inner) return spec;
        if (spec && spec.mode === 'single' && Array.isArray(spec.backgrounds)) return spec;
        if (Array.isArray(spec)) return { mode: 'single', backgrounds: spec, bg: spec[0] };
        if (spec && typeof spec.r === 'number') return { mode: 'single', backgrounds: [spec], bg: spec };
        const list = fallbackColors || [];
        return { mode: 'single', backgrounds: list, bg: list[0] };
    }

    function cutoutFeatherColors(plan) {
        if (plan.mode === 'card') return [plan.inner];
        return plan.backgrounds && plan.backgrounds.length ? plan.backgrounds : [plan.bg];
    }

    function borderSeedPixels(w, h) {
        const seeds = [];
        for (let x = 0; x < w; x += 1) {
            seeds.push(x);
            seeds.push((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y += 1) {
            seeds.push(y * w);
            seeds.push(y * w + (w - 1));
        }
        return seeds;
    }

    function morphDilateMask(src, w, h, radius) {
        const dst = new Uint8Array(w * h);
        if (radius <= 0) { dst.set(src); return dst; }
        const r2 = radius * radius;
        for (let y = 0; y < h; y += 1) {
            for (let x = 0; x < w; x += 1) {
                if (!src[y * w + x]) continue;
                const y0 = Math.max(0, y - radius);
                const y1 = Math.min(h - 1, y + radius);
                const x0 = Math.max(0, x - radius);
                const x1 = Math.min(w - 1, x + radius);
                for (let yy = y0; yy <= y1; yy += 1) {
                    const dy = yy - y;
                    const row = yy * w;
                    for (let xx = x0; xx <= x1; xx += 1) {
                        const dx = xx - x;
                        if (dx * dx + dy * dy <= r2) dst[row + xx] = 1;
                    }
                }
            }
        }
        return dst;
    }

    function morphErodeMask(src, w, h, radius) {
        const total = w * h;
        const inverted = new Uint8Array(total);
        for (let i = 0; i < total; i += 1) inverted[i] = src[i] ? 0 : 1;
        const dilated = morphDilateMask(inverted, w, h, radius);
        for (let i = 0; i < total; i += 1) dilated[i] = dilated[i] ? 0 : 1;
        return dilated;
    }

    function closeOutlineMask(src, w, h, radius) {
        if (radius <= 0) return src.slice();
        return morphErodeMask(morphDilateMask(src, w, h, radius), w, h, radius);
    }

    // 4-connected flood fill. Seeds are accepted even if `blocked` marks them (they sit right on
    // an already-removed border); every further step must be an accepted, unblocked pixel.
    function floodMaskFromSeeds(accept, w, h, seeds, blocked) {
        const total = w * h;
        const mask = new Uint8Array(total);
        const stack = new Int32Array(total);
        let sp = 0;
        for (let i = 0; i < seeds.length; i += 1) {
            const p = seeds[i];
            if (p < 0 || p >= total || mask[p] || !accept[p]) continue;
            mask[p] = 1;
            stack[sp] = p;
            sp += 1;
        }
        while (sp > 0) {
            sp -= 1;
            const p = stack[sp];
            const x = p % w;
            const y = (p - x) / w;
            if (x > 0) {
                const q = p - 1;
                if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
            }
            if (x < w - 1) {
                const q = p + 1;
                if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
            }
            if (y > 0) {
                const q = p - w;
                if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
            }
            if (y < h - 1) {
                const q = p + w;
                if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
            }
        }
        return mask;
    }

    // Stage 1 (card mode): remove ONLY the outer corner colour. A pixel that is closer to the
    // card colour than to the outer colour is never accepted — even at a high tolerance slider.
    function computeCardOuterMask(workData, w, h, plan, tolerance) {
        const total = w * h;
        const accept = new Uint8Array(total);
        const outer = plan.outer;
        const inner = plan.inner;
        for (let p = 0; p < total; p += 1) {
            const o = p * 4;
            if (workData[o + 3] < 24) { accept[p] = 1; continue; }
            const dOuter = rgbDist(workData[o], workData[o + 1], workData[o + 2], outer.r, outer.g, outer.b);
            if (dOuter > tolerance) continue;
            const dInner = rgbDist(workData[o], workData[o + 1], workData[o + 2], inner.r, inner.g, inner.b);
            if (dInner > dOuter + 8) accept[p] = 1;
        }
        return floodMaskFromSeeds(accept, w, h, borderSeedPixels(w, h));
    }

    // Stage 2 (card mode): remove ONLY the inner card colour, starting at the border and the
    // Stage-1 boundary. Outer corner colour is explicitly excluded; neutral-light interior pixels
    // (white fur / white face / eyes) are protected when the card colour itself is chromatic, and
    // the foreground barrier is morphologically closed to seal small gaps in a hand-drawn outline.
    function computeCardInnerMask(workData, w, h, plan, tolerance, stage1) {
        const total = w * h;
        const outer = plan.outer;
        const inner = plan.inner;
        const protectLight = !isNeutralLightColor(inner);
        const innerIsDark = Math.max(inner.r, inner.g, inner.b) < 110;
        const barrierT = Math.max(tolerance + 8, 24);
        const rimBlendLimit = Math.max(tolerance + 40, 72);
        const accept = new Uint8Array(total);
        const barrier = new Uint8Array(total);
        // 1-px rim of the Stage-1 outer corner mask: anti-aliased blend pixels between the outer
        // corner colour and the card colour belong to the background, not the character.
        const stage1Rim = new Uint8Array(total);
        for (let y = 0; y < h; y += 1) {
            const row = y * w;
            for (let x = 0; x < w; x += 1) {
                const p = row + x;
                if (!stage1[p]) continue;
                for (let dy = -1; dy <= 1; dy += 1) {
                    const yy = y + dy;
                    if (yy < 0 || yy >= h) continue;
                    for (let dx = -1; dx <= 1; dx += 1) {
                        const xx = x + dx;
                        if (xx < 0 || xx >= w || (dx === 0 && dy === 0)) continue;
                        const q = yy * w + xx;
                        if (!stage1[q]) stage1Rim[q] = 1;
                    }
                }
            }
        }
        for (let p = 0; p < total; p += 1) {
            if (stage1[p]) continue;
            const o = p * 4;
            if (workData[o + 3] < 24) { accept[p] = 1; continue; }
            const r = workData[o];
            const g = workData[o + 1];
            const b = workData[o + 2];
            const dInner = rgbDist(r, g, b, inner.r, inner.g, inner.b);
            const dOuter = rgbDist(r, g, b, outer.r, outer.g, outer.b);
            const neutralLight = isNeutralLightRGB(r, g, b);
            const darkInk = !innerIsDark && Math.max(r, g, b) < CUTOUT_DARK_MAX_CHANNEL;
            if (stage1Rim[p] && !darkInk && Math.min(dInner, dOuter) <= rimBlendLimit) {
                accept[p] = 1;
                continue;
            }
            if (dInner <= tolerance && dOuter > dInner + 8 && !(protectLight && neutralLight) && !darkInk) {
                accept[p] = 1;
            } else if (dInner > barrierT || (protectLight && neutralLight) || darkInk) {
                barrier[p] = 1;
            }
        }
        const closed = closeOutlineMask(barrier, w, h, CUTOUT_OUTLINE_CLOSE_RADIUS);
        const seeds = borderSeedPixels(w, h);
        // Stage-2 starts along the Stage-1 boundary as well as the image border.
        for (let y = 0; y < h; y += 1) {
            const row = y * w;
            for (let x = 0; x < w; x += 1) {
                const p = row + x;
                if (!stage1[p]) continue;
                if (x > 0) seeds.push(p - 1);
                if (x < w - 1) seeds.push(p + 1);
                if (y > 0) seeds.push(p - w);
                if (y < h - 1) seeds.push(p + w);
            }
        }
        return floodMaskFromSeeds(accept, w, h, seeds, closed);
    }

    function computeSingleBgCutoutMask(workData, w, h, bgList, tolerance) {
        const total = w * h;
        const accept = new Uint8Array(total);
        const barrier = new Uint8Array(total);
        const barrierT = Math.max(tolerance + 8, 24);
        for (let p = 0; p < total; p += 1) {
            const o = p * 4;
            if (workData[o + 3] < 24) { accept[p] = 1; continue; }
            const dist = minColorDist(workData[o], workData[o + 1], workData[o + 2], bgList);
            if (dist <= tolerance) accept[p] = 1;
            else if (dist > barrierT) barrier[p] = 1;
        }
        const closed = closeOutlineMask(barrier, w, h, CUTOUT_OUTLINE_CLOSE_RADIUS);
        return floodMaskFromSeeds(accept, w, h, borderSeedPixels(w, h), closed);
    }

    function computeCutoutMask(workData, w, h, spec, tolerance) {
        const plan = normalizeCutoutPlan(spec);
        if (plan.mode === 'card' && plan.outer && plan.inner) {
            const stage1 = computeCardOuterMask(workData, w, h, plan, tolerance);
            const stage2 = computeCardInnerMask(workData, w, h, plan, tolerance, stage1);
            const mask = new Uint8Array(w * h);
            for (let p = 0; p < mask.length; p += 1) mask[p] = (stage1[p] || stage2[p]) ? 1 : 0;
            return mask;
        }
        const bgList = plan.backgrounds && plan.backgrounds.length ? plan.backgrounds : [plan.bg];
        return computeSingleBgCutoutMask(workData, w, h, bgList, tolerance);
    }

    function minColorDist(red, green, blue, bgList) {
        let best = 255;
        for (const center of bgList) {
            const dist = rgbDist(red, green, blue, center.r, center.g, center.b);
            if (dist < best) best = dist;
        }
        return best;
    }

    // Writes the cutout (alpha = 0 for the removed background) onto `outCanvas`. Feather is a
    // gentle 1-px outer anti-alias ring only: it never makes a kept pixel fully transparent and
    // never touches any interior pixel, so white fur inside an outline stays at alpha 255.
    function drawCutoutCanvas(workData, w, h, bg, tolerance, mask, outCanvas) {
        outCanvas.width = w;
        outCanvas.height = h;
        const out = new ImageData(new Uint8ClampedArray(workData), w, h);
        const d = out.data;
        const bgList = Array.isArray(bg) ? bg : [bg];
        const feather = Math.max(6, Math.min(12, Math.round(tolerance * 0.5)));
        for (let y = 0; y < h; y++) {
            const row = y * w;
            for (let x = 0; x < w; x++) {
                const p = row + x;
                const o = p * 4;
                if (mask[p]) {
                    d[o + 3] = 0;
                    continue;
                }
                const touches = (x > 0 && mask[p - 1]) || (x < w - 1 && mask[p + 1]) ||
                                (y > 0 && mask[p - w]) || (y < h - 1 && mask[p + w]);
                if (!touches) continue;
                const dist = minColorDist(d[o], d[o + 1], d[o + 2], bgList);
                if (dist > tolerance && dist < tolerance + feather) {
                    const t = Math.max(0, Math.min(1, (dist - tolerance) / feather));
                    const a = Math.round(110 + 145 * t * t * (3 - 2 * t));
                    if (a < d[o + 3]) d[o + 3] = a;
                }
            }
        }
        defringeCutoutPixels(d, w, h, bgList);
        despeckleCutoutPixels(d, w, h, 24);
        outCanvas.getContext('2d').putImageData(out, 0, 0);
    }

    // Remove tiny isolated specks left over around the outline (JPEG noise islands < 24 px).
    function despeckleCutoutPixels(d, w, h, minSize) {
        const total = w * h;
        const seen = new Uint8Array(total);
        const stack = new Int32Array(total);
        const comp = new Int32Array(total);
        for (let start = 0; start < total; start++) {
            if (seen[start] || d[start * 4 + 3] === 0) continue;
            let sp = 0, cnt = 0;
            stack[sp++] = start; seen[start] = 1;
            while (sp > 0) {
                const p = stack[--sp];
                comp[cnt++] = p;
                const x = p % w, y = (p - x) / w;
                for (let dy = -1; dy <= 1; dy++) {
                    const yy = y + dy;
                    if (yy < 0 || yy >= h) continue;
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx;
                        if (xx < 0 || xx >= w) continue;
                        const q = yy * w + xx;
                        if (seen[q] || d[q * 4 + 3] === 0) continue;
                        seen[q] = 1; stack[sp++] = q;
                    }
                }
            }
            if (cnt < minSize) {
                for (let i = 0; i < cnt; i++) d[comp[i] * 4 + 3] = 0;
            }
        }
    }

    // Defringe: the 1-2 px ring next to the cut-out edge is usually the drawing's own anti-alias /
    // JPEG blend between the outline and the removed background colour (e.g. a pale pink halo
    // around a dark brown outline). Un-matte it: C = t*F + (1-t)*B  ->  colour F (solid neighbour),
    // alpha t, so no background tint is left over any block colour. Pixels 3 px or deeper inside
    // the character are never touched (white fur / face / eyes stay alpha 255).
    function defringeCutoutPixels(d, w, h, bgList) {
        // Repeat a couple of passes: after the first pass removes the outermost 1-2 px ring, the
        // next 1-2 px of a soft (JPEG / anti-aliased) outline edge becomes the new ring. Pixels
        // already un-matted are never re-processed (otherwise their new alpha would be lost).
        const done = new Uint8Array(w * h);
        for (let pass = 0; pass < 3; pass++) {
            if (!defringePass(d, w, h, bgList, done)) break;
        }
    }

    function defringePass(d, w, h, bgList, done) {
        const total = w * h;
        const colors = (bgList && bgList.length) ? bgList : [{ r: 255, g: 255, b: 255 }];
        let changed = 0;
        const zero = new Uint8Array(total);
        for (let p = 0; p < total; p++) zero[p] = (d[p * 4 + 3] === 0) ? 1 : 0;
        const ring = new Uint8Array(total);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const p = y * w + x;
                if (zero[p]) continue;
                let near = 0;
                for (let dy = -2; dy <= 2 && !near; dy++) {
                    const yy = y + dy;
                    if (yy < 0 || yy >= h) continue;
                    const row = yy * w;
                    for (let dx = -2; dx <= 2; dx++) {
                        const xx = x + dx;
                        if (xx < 0 || xx >= w) continue;
                        if (zero[row + xx]) { near = 1; break; }
                    }
                }
                if (near) ring[p] = 1;
            }
        }
        const snap = new Uint8ClampedArray(d);
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const p = y * w + x;
                if (!ring[p] || (done && done[p])) continue;
                const o = p * 4;
                const cr = snap[o], cg = snap[o + 1], cb = snap[o + 2];
                let B = colors[0], bd = 999;
                for (let i = 0; i < colors.length; i++) {
                    const dd = rgbDist(cr, cg, cb, colors[i].r, colors[i].g, colors[i].b);
                    if (dd < bd) { bd = dd; B = colors[i]; }
                }
                let fr = -1, fg = -1, fb = -1, fdist = -1;
                // Search the whole radius-4 window (not the first radius that has any core pixel):
                // the strongest-foreground solid neighbour (the dark outline ink) must win over
                // white fur that only happens to sit closer.
                {
                    const y0 = Math.max(0, y - 4), y1 = Math.min(h - 1, y + 4);
                    const x0 = Math.max(0, x - 4), x1 = Math.min(w - 1, x + 4);
                    for (let yy = y0; yy <= y1; yy++) {
                        for (let xx = x0; xx <= x1; xx++) {
                            const q = yy * w + xx;
                            if (ring[q] || zero[q]) continue;
                            const qo = q * 4;
                            if (snap[qo + 3] < 250) continue;
                            const dd = rgbDist(snap[qo], snap[qo + 1], snap[qo + 2], B.r, B.g, B.b);
                            if (dd > fdist) { fdist = dd; fr = snap[qo]; fg = snap[qo + 1]; fb = snap[qo + 2]; }
                        }
                    }
                }
                if (fr < 0) continue;
                const vr = fr - B.r, vg = fg - B.g, vb = fb - B.b;
                const den = vr * vr + vg * vg + vb * vb;
                if (den < 900) continue;
                const tRaw = ((cr - B.r) * vr + (cg - B.g) * vg + (cb - B.b) * vb) / den;
                const t = Math.max(0, Math.min(1, tRaw));
                if (t <= 0.06) {
                    d[o + 3] = 0;
                    changed++;
                } else {
                    const na = Math.round(255 * t);
                    if (d[o] !== fr || d[o + 1] !== fg || d[o + 2] !== fb || d[o + 3] !== na) changed++;
                    d[o] = fr; d[o + 1] = fg; d[o + 2] = fb;
                    d[o + 3] = na;
                }
                if (done) done[p] = 1;
            }
        }
        return changed;
    }

    // Bounding box of the kept (non-background) pixels, with a tiny breathing padding.
    function computeContentBounds(mask, w, h) {
        let minX = w, minY = h, maxX = -1, maxY = -1;
        for (let y = 0; y < h; y++) {
            const row = y * w;
            for (let x = 0; x < w; x++) {
                if (mask[row + x]) continue;
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
        if (maxX < minX || maxY < minY) return { x: 0, y: 0, w, h };
        const pad = Math.max(2, Math.round(Math.min(w, h) * 0.015));
        const x0 = Math.max(0, minX - pad);
        const y0 = Math.max(0, minY - pad);
        const x1 = Math.min(w - 1, maxX + pad);
        const y1 = Math.min(h - 1, maxY + pad);
        return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }

    // Subtle checkerboard used ONLY by the cropper preview to mark transparent (cut-out) pixels.
    function drawTransparencyChecker(ctx, W, H) {
        const cs = 32;
        for (let yy = 0; yy < H; yy += cs) {
            for (let xx = 0; xx < W; xx += cs) {
                const even = ((xx / cs) + (yy / cs)) % 2 === 0;
                ctx.fillStyle = even ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.10)';
                ctx.fillRect(xx, yy, cs, cs);
            }
        }
    }

    function drawRoundedRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    // [CANDY BEVEL v7] Exact superellipse outline of the Orb v7 tile face (n = 4.6).
    // Same formula / 40-gon sampling as OrbEngine-V54-STABLE.js createBeveledCandyTileGeometry()
    // and traceTileFaceSuperellipse(): |x/a|^4.6 + |y/b|^4.6 = 1.
    function drawSuperellipseFacePath(ctx, x, y, w, h, n = 4.6, segments = 40) {
        const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
        ctx.beginPath();
        for (let i = 0; i < segments; i++) {
            const t = (i / segments) * Math.PI * 2;
            const c = Math.cos(t), s = Math.sin(t);
            const px = cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
            const py = cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
    }

    function openPhotoCropperModal(slotIdx, file, onSaved) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const analyzed = analyzeAndNormalizeImage(img);
                showCropperUI(slotIdx, analyzed, onSaved);
            };
            img.onerror = () => {
                alert('이미지 파일을 읽을 수 없습니다. PNG, JPG, WEBP 형식의 그림이나 사진을 선택해 주세요.');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    function showCropperUI(slotIdx, analyzed, onSaved) {
        let modal = document.getElementById('orb-photo-cropper-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'orb-photo-cropper-modal';
            modal.style.cssText = `
                position: fixed; inset: 0; z-index: 100002;
                background: rgba(8, 10, 20, 0.94); backdrop-filter: blur(12px);
                display: flex; align-items: center; justify-content: center;
                padding: 14px; font-family: 'Outfit', 'Fredoka', sans-serif; color: #fff;
            `;
            document.body.appendChild(modal);
        }

        const slotColor = getSlotColor(slotIdx);
        const CT = getSlotUiText();
        const AU = getAutoUiText();
        const bgColor = analyzed.bg || { r: 255, g: 255, b: 255 };
        const autoType = analyzed.autoType || 'photo';
        const autoBadgeText = autoType === 'transparent' ? AU.badgeTransparent
            : autoType === 'solid_bg' ? AU.badgeRemoved : AU.badgePhoto;
        const autoHintText = autoType === 'transparent' ? AU.hintTransparent
            : autoType === 'solid_bg' ? AU.hintRemoved : AU.hintPhoto;

        // [AUTO CUTOUT v1.7.0] state
        //  bgCutout : true = [배경 지우기] (cutout over slot pastel colour) / false = [원본 그대로]
        //  tolerance: sensitivity of the border flood-fill (only shown while bgCutout is ON)
        let bgCutout = autoType !== 'photo';
        let tolerance = analyzed.defaultTolerance || 32;
        let rotationDeg = 0;
        let cutState = null;      // { canvas, crop } for solid_bg / manual cutout
        let lockedCrop = null;    // crop rect fixed at first cutout so slider moves do not jump
        let cutBuiltFor = -1;

        modal.setAttribute('data-auto-type', autoType);

        function rebuildCutout() {
            if (autoType === 'transparent') { cutState = null; cutBuiltFor = tolerance; return; }
            if (!analyzed.workData) { cutState = null; return; }
            const cutoutPlan = normalizeCutoutPlan(
                analyzed.cutoutPlan || analyzed.bgColors || analyzed.bg,
                analyzed.bgColors || [analyzed.bg]
            );
            const featherColors = cutoutFeatherColors(cutoutPlan);
            const w = analyzed.workW, h = analyzed.workH;
            const mask = computeCutoutMask(analyzed.workData, w, h, cutoutPlan, tolerance);
            const c = (cutState && cutState.canvas) ? cutState.canvas : document.createElement('canvas');
            drawCutoutCanvas(analyzed.workData, w, h, featherColors, tolerance, mask, c);
            if (!lockedCrop) lockedCrop = computeContentBounds(mask, w, h);
            cutState = { canvas: c, crop: lockedCrop };
            cutBuiltFor = tolerance;
        }
        if (bgCutout && autoType !== 'transparent') rebuildCutout();

        modal.innerHTML = `
            <div style="background: #181b2a; border: 2px solid rgba(255,255,255,0.18); border-radius: 26px; max-width: 380px; width: 100%; padding: 16px; text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,0.7); max-height: 94vh; overflow-y: auto; -webkit-overflow-scrolling: touch;">
                <div style="font-size: 11px; font-weight: 800; color: #00e5ff; margin-bottom: 2px;">SMART CUBE AUTO-FIT</div>
                <h3 style="margin: 0 0 4px 0; font-size: 18px; font-weight: 900;">${CT.cropTitle.replace('{n}', slotIdx + 1)}</h3>
                <div style="margin-bottom: 5px;">
                    <span id="orb-auto-badge" style="display: inline-block; padding: 3px 9px; border-radius: 999px; background: rgba(0,229,255,0.16); border: 1px solid rgba(0,229,255,0.55); color: #9ff6ff; font-size: 10px; font-weight: 800; white-space: nowrap;">${autoBadgeText}</span>
                </div>
                <p id="orb-auto-hint" style="margin: 0 0 8px 0; font-size: 11px; color: rgba(255,255,255,0.75); line-height: 1.38;">${autoHintText}</p>

                <!-- 3D Cube Preview Frame -->
                <div style="position: relative; width: 224px; height: 224px; margin: 0 auto 10px auto; border-radius: 36px; overflow: hidden; border: 4px solid ${slotColor}; box-shadow: 0 12px 30px rgba(0,0,0,0.6), inset 0 0 18px rgba(255,255,255,0.25); background: ${slotColor}; touch-action: none;">
                    <canvas id="orb-crop-canvas" width="512" height="512" style="width: 100%; height: 100%; cursor: grab; display: block;"></canvas>
                </div>

                <!-- Background Switch: [배경 지우기] / [원본 그대로] -->
                <div style="display: flex; gap: 6px; margin-bottom: 8px;">
                    <button id="orb-bg-cutout-btn" type="button" style="flex: 1; padding: 8px 4px; border-radius: 11px; border: 2px solid #00e5ff; background: rgba(0,229,255,0.2); color: #fff; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap;">${AU.cutoutOn}</button>
                    <button id="orb-bg-original-btn" type="button" style="flex: 1; padding: 8px 4px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.06); color: #fff; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap;">${AU.cutoutOff}</button>
                </div>

                <!-- Sensitivity slider (only while 배경 지우기 is ON) -->
                <div id="orb-tol-row" style="display: flex; align-items: center; gap: 8px; margin: 0 4px 8px 4px;">
                    <span style="font-size: 11px; color: rgba(255,255,255,0.85); white-space: nowrap;">${AU.toleranceLabel}</span>
                    <input id="orb-tol-slider" type="range" min="4" max="128" step="1" value="${tolerance}" style="flex: 1; min-width: 0; accent-color: #00e5ff;">
                    <span id="orb-tol-value" style="font-size: 11px; color: #9ff6ff; width: 24px; text-align: right;">${tolerance}</span>
                </div>

                <!-- Controls: Zoom + Rotate + Reset -->
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px; padding: 0 4px;">
                    <span style="font-size: 11.5px; color: rgba(255,255,255,0.8);">${CT.sizeLabel}</span>
                    <input id="orb-crop-zoom" type="range" min="0.5" max="2.8" step="0.02" value="1.0" style="flex: 1; min-width: 0; accent-color: #00e5ff;">
                    <button id="orb-crop-rotate" type="button" style="padding: 6px 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: rgba(255,255,255,0.1); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;" title="${CT.rotateTitle}">${CT.rotateBtn}</button>
                    <button id="orb-crop-center" type="button" style="padding: 6px 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: rgba(255,255,255,0.1); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;" title="${CT.centerTitle}">${CT.centerBtn}</button>
                </div>

                <div style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 8px 10px; margin-bottom: 12px; font-size: 11px; color: rgba(255,255,255,0.75); text-align: left; line-height: 1.4;">
                    ${CT.cropTip}
                </div>

                <div style="display: flex; gap: 10px;">
                    <button id="orb-crop-cancel" type="button" style="flex: 1; padding: 12px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.25); background: transparent; color: #fff; font-weight: 700; cursor: pointer;">${CT.cancel}</button>
                    <button id="orb-crop-save" type="button" style="flex: 1.5; padding: 12px; border-radius: 14px; border: none; background: linear-gradient(135deg, #00e676, #00b0ff); color: #00221a; font-weight: 900; font-size: 14.5px; cursor: pointer;">${CT.applyCube}</button>
                </div>
            </div>
        `;
        modal.style.display = 'flex';

        const canvas = modal.querySelector('#orb-crop-canvas');
        const ctx = canvas.getContext('2d');
        const zoomInput = modal.querySelector('#orb-crop-zoom');
        const cutoutBtn = modal.querySelector('#orb-bg-cutout-btn');
        const origBtn = modal.querySelector('#orb-bg-original-btn');
        const tolRow = modal.querySelector('#orb-tol-row');
        const tolSlider = modal.querySelector('#orb-tol-slider');
        const tolValue = modal.querySelector('#orb-tol-value');

        let scale = 1.0;
        let offsetX = 0;
        let offsetY = 0;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        // Render 512x512 texture that OrbEngine will draw full-bleed onto the entire rounded cube face
        function renderPreview(forExport = false) {
            const W = canvas.width;  // 512
            const H = canvas.height; // 512
            ctx.clearRect(0, 0, W, H);

            ctx.save();
            // [CANDY BEVEL v7] Preview clip = the EXACT tile face outline: superellipse n = 4.6
            // (same 40-gon curve as the 3D tile). On export the 3D mesh clips the full-bleed
            // 512x512 texture to this same superellipse (engine traceTileFaceSuperellipse).
            if (!forExport) {
                drawSuperellipseFacePath(ctx, 0, 0, W, H, 4.6, 40);
                ctx.clip();
            }

            // Actual slot pastel block colour always shows behind the picture
            ctx.fillStyle = slotColor;
            ctx.fillRect(0, 0, W, H);

            // Transparency indicator: while [배경 지우기] is ON, the area the cutout removed shows the
            // slot colour with a subtle checkerboard so "background removed" is visible at once
            // (even when the slot pastel colour happens to match the original background colour).
            // Never drawn on export — the saved 512 texture keeps the clean slot colour.
            if (!forExport && bgCutout && autoType !== 'photo') {
                drawTransparencyChecker(ctx, W, H);
            }

            const useCutout = bgCutout;

            if (useCutout) {
                // ---- [배경 지우기] cutout over the slot pastel colour ----
                let sCanvas = null, sx = 0, sy = 0, sW = 1, sH = 1;
                if (autoType === 'transparent') {
                    if (analyzed.trimmedCanvas) {
                        sCanvas = analyzed.trimmedCanvas;
                        sW = analyzed.trimmedW;
                        sH = analyzed.trimmedH;
                    } else {
                        sCanvas = analyzed.sourceImg;
                        sW = analyzed.origW;
                        sH = analyzed.origH;
                    }
                } else if (cutState && cutState.canvas) {
                    sCanvas = cutState.canvas;
                    sx = cutState.crop.x;
                    sy = cutState.crop.y;
                    sW = cutState.crop.w;
                    sH = cutState.crop.h;
                }
                if (sCanvas) {
                    const targetBox = 496;
                    const baseFit = Math.max(targetBox / sW, targetBox / sH);
                    const drawW = sW * baseFit * scale;
                    const drawH = sH * baseFit * scale;

                    ctx.save();
                    ctx.translate(W / 2 + offsetX, H / 2 + offsetY);
                    ctx.rotate((rotationDeg * Math.PI) / 180);
                    ctx.drawImage(sCanvas, sx, sy, sW, sH, -drawW / 2, -drawH / 2, drawW, drawH);
                    ctx.restore();
                }
            } else {
                // ---- [원본 그대로] full-bleed cover-fit across the whole rounded face ----
                const oImg = analyzed.sourceImg;
                const oW = analyzed.origW;
                const oH = analyzed.origH;
                const baseCover = Math.max(W / oW, H / oH);
                const drawW = oW * baseCover * scale;
                const drawH = oH * baseCover * scale;

                ctx.save();
                ctx.translate(W / 2 + offsetX, H / 2 + offsetY);
                ctx.rotate((rotationDeg * Math.PI) / 180);
                ctx.drawImage(oImg, -drawW / 2, -drawH / 2, drawW, drawH);
                ctx.restore();
            }

            ctx.restore();
        }

        function updateBgSwitchUI() {
            cutoutBtn.style.border = bgCutout ? '2px solid #00e5ff' : '1px solid rgba(255,255,255,0.2)';
            cutoutBtn.style.background = bgCutout ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.06)';
            origBtn.style.border = !bgCutout ? '2px solid #00e5ff' : '1px solid rgba(255,255,255,0.2)';
            origBtn.style.background = !bgCutout ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.06)';
            cutoutBtn.setAttribute('aria-pressed', String(bgCutout));
            origBtn.setAttribute('aria-pressed', String(!bgCutout));
            // Sensitivity only applies when a solid background is actually flood-filled
            // (an already transparent PNG keeps its alpha as-is, so the slider is hidden).
            tolRow.style.display = (bgCutout && autoType !== 'transparent') ? 'flex' : 'none';
        }

        function setBgCutout(on) {
            if (bgCutout === on) return;
            bgCutout = on;
            if (on) {
                if (autoType !== 'transparent' && !cutState) rebuildCutout();
            }
            updateBgSwitchUI();
            renderPreview(false);
        }

        updateBgSwitchUI();
        renderPreview(false);

        cutoutBtn.onclick = () => setBgCutout(true);
        origBtn.onclick = () => setBgCutout(false);

        // Sensitivity slider — live preview via rAF (debounced), 512-cap working canvas cache
        let tolRaf = 0;
        function applyTolerance() {
            const v = parseInt(tolSlider.value, 10);
            tolerance = isNaN(v) ? tolerance : v;
            tolValue.textContent = String(tolerance);
            if (tolRaf) return;
            tolRaf = requestAnimationFrame(() => {
                tolRaf = 0;
                if (cutBuiltFor !== tolerance) rebuildCutout();
                renderPreview(false);
            });
        }
        tolSlider.addEventListener('input', applyTolerance);
        tolSlider.addEventListener('change', () => {
            const v = parseInt(tolSlider.value, 10);
            tolerance = isNaN(v) ? tolerance : v;
            tolValue.textContent = String(tolerance);
            if (cutBuiltFor !== tolerance) rebuildCutout();
            renderPreview(false);
        });

        zoomInput.oninput = () => {
            scale = parseFloat(zoomInput.value);
            renderPreview(false);
        };

        modal.querySelector('#orb-crop-rotate').onclick = () => {
            rotationDeg = (rotationDeg + 90) % 360;
            renderPreview(false);
        };

        modal.querySelector('#orb-crop-center').onclick = () => {
            scale = 1.0;
            offsetX = 0;
            offsetY = 0;
            rotationDeg = 0;
            zoomInput.value = '1.0';
            renderPreview(false);
        };

        const startDrag = (clientX, clientY) => {
            dragging = true;
            lastX = clientX;
            lastY = clientY;
        };
        const moveDrag = (clientX, clientY) => {
            if (!dragging) return;
            offsetX += (clientX - lastX) * 2.0;
            offsetY += (clientY - lastY) * 2.0;
            lastX = clientX;
            lastY = clientY;
            renderPreview(false);
        };
        const endDrag = () => { dragging = false; };

        const onMouseMove = e => moveDrag(e.clientX, e.clientY);
        canvas.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', endDrag);

        // Touch: 1 finger = drag, 2 fingers = pinch zoom
        let pinchStartDist = 0;
        let pinchStartScale = 1;
        const touchDist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

        canvas.addEventListener('touchstart', e => {
            if (e.touches.length === 1) {
                startDrag(e.touches[0].clientX, e.touches[0].clientY);
            } else if (e.touches.length === 2) {
                dragging = false;
                pinchStartDist = touchDist(e.touches);
                pinchStartScale = scale;
            }
        }, { passive: true });
        canvas.addEventListener('touchmove', e => {
            if (e.touches.length === 1) {
                moveDrag(e.touches[0].clientX, e.touches[0].clientY);
            } else if (e.touches.length === 2 && pinchStartDist > 0) {
                const d = touchDist(e.touches);
                if (d > 0) {
                    scale = Math.max(0.5, Math.min(2.8, pinchStartScale * (d / pinchStartDist)));
                    zoomInput.value = scale.toFixed(2);
                    renderPreview(false);
                }
            }
        }, { passive: true });
        canvas.addEventListener('touchend', e => {
            if (!e.touches || e.touches.length === 0) { endDrag(); pinchStartDist = 0; }
            else if (e.touches.length === 1) { dragging = false; pinchStartDist = 0; }
        });
        canvas.addEventListener('touchcancel', () => { endDrag(); pinchStartDist = 0; });

        function cleanupCropperListeners() {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', endDrag);
            if (tolRaf) { cancelAnimationFrame(tolRaf); tolRaf = 0; }
        }

        modal.querySelector('#orb-crop-cancel').onclick = () => {
            cleanupCropperListeners();
            modal.style.display = 'none';
        };

        modal.querySelector('#orb-crop-save').onclick = () => {
            // Render clean export texture (full-bleed 512x512; the 3D mesh clips the superellipse)
            renderPreview(true);
            // Use webp (supports transparency + much smaller size for localStorage), fallback to png
            let dataUrl = canvas.toDataURL('image/webp', 0.9);
            if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
                dataUrl = canvas.toDataURL('image/png');
            }
            saveCustomImage(slotIdx, dataUrl);
            cleanupCropperListeners();
            modal.style.display = 'none';
            if (onSaved) onSaved(dataUrl);
            applyCustomPaletteToEngine();
        };
    }

    // =========================================================================
    // 4. ENGINE PALETTE SYNCHRONIZATION (7 Custom + 1 Fixed Strawberry Hero)
    // =========================================================================
    function syncPaletteBeforeMaterials(engine) {
        const eng = engine || window.activeOrbEngine || window.game;
        if (!eng || !Array.isArray(eng.palette)) return;

        const enabled = isCustomPaletteEnabled();
        const unlocked = getUnlockedSlots();
        const customMap = getCustomImages();
        // Automatically upgrade any older custom image that was saved with an inner margin/border
        // so even existing saved photos (like the dog photo) fill the full 512x512 rounded block face!
        Object.keys(customMap).forEach(key => {
            const dataUrl = customMap[key];
            if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return;
            if (localStorage.getItem('orb_fullbleed_migrated_v2_' + key)) return;
            const img = new Image();
            img.onload = () => {
                if (img.width === 512 && img.height === 512) {
                    const c = document.createElement('canvas');
                    c.width = 512;
                    c.height = 512;
                    const cx = c.getContext('2d');
                    // Crop out the old 32px inner frame (from 32..480 -> 0..512) so the photo fills 100% of the block face
                    cx.drawImage(img, 32, 32, 448, 448, 0, 0, 512, 512);
                    let newUrl = c.toDataURL('image/webp', 0.92);
                    if (!newUrl || !newUrl.startsWith('data:image/webp')) {
                        newUrl = c.toDataURL('image/png');
                    }
                    saveCustomImage(parseInt(key, 10), newUrl);
                    localStorage.setItem('orb_fullbleed_migrated_v2_' + key, '1');
                    if (eng.imageCache) delete eng.imageCache[dataUrl];
                    applyCustomPaletteToEngine(eng);
                }
            };
            img.src = dataUrl;
        });

        for (let i = 0; i < 7; i++) {
            if (!eng.palette[i]) continue;
            if (enabled && unlocked.includes(i) && customMap[String(i)]) {
                eng.palette[i].img = customMap[String(i)];
                eng.palette[i].isCustom = true;
                eng.palette[i].customName = `MY CHAR ${i + 1}`;
            } else {
                eng.palette[i].img = DEFAULT_SLOT_FRUITS[i].defaultImg;
                eng.palette[i].isCustom = false;
                delete eng.palette[i].customName;
            }
        }
        // Slot 8 (index 7) is ALWAYS fixed as the signature Strawberry Rabbit
        if (eng.palette[7]) {
            eng.palette[7].img = 'strawberry.png';
            eng.palette[7].isCustom = false;
        }
    }

    function applyCustomPaletteToEngine(engine) {
        const eng = engine || window.activeOrbEngine || window.game;
        if (!eng || !Array.isArray(eng.palette)) return;

        syncPaletteBeforeMaterials(eng);

        if (typeof eng.loadCompositeTexture === 'function' && eng.materials) {
            eng.palette.forEach((c) => {
                eng.loadCompositeTexture(c.color, c.img, (tex) => {
                    const mats = eng.materials.get(c.id);
                    if (mats) {
                        if (tex) {
                            mats[0].map = tex;
                        }
                        if (mats[0].map) {
                            mats[0].map.needsUpdate = true;
                        }
                        mats[0].needsUpdate = true;
                    }
                }, c.id);
            });
            if (typeof eng.healGrid === 'function') {
                eng.healGrid();
            }
        }

        // Immediately sync bottom Target Fruit HUD (#target-img & #target-name-val)
        if (eng.targetFruit) {
            const matchedSlot = eng.palette.find(p => p.id === eng.targetFruit.id);
            if (matchedSlot) {
                eng.targetFruit = matchedSlot;
                const imgEl = document.getElementById('target-img');
                if (imgEl) {
                    imgEl.src = (matchedSlot.isCustom || String(matchedSlot.img).startsWith('data:'))
                        ? matchedSlot.img
                        : encodeURI(matchedSlot.img);
                }
                const nameEl = document.getElementById('target-name-val');
                if (nameEl) {
                    nameEl.innerText = matchedSlot.isCustom
                        ? (matchedSlot.customName || 'MY BLOCK')
                        : String(matchedSlot.img).replace('.png', '').toUpperCase();
                }
            }
        }
    }

    // =========================================================================
    // 5. HOW-TO-PLAY MODAL (WITH 4-LANGUAGE SWITCHER)
    // =========================================================================
    function openHowToModal() {
        let modal = document.getElementById('orb-howto-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'orb-howto-modal';
            modal.style.cssText = `
                position: fixed; inset: 0; z-index: 100000;
                background: rgba(10, 12, 24, 0.90); backdrop-filter: blur(12px);
                display: none; align-items: center; justify-content: center;
                padding: 14px; font-family: 'Outfit', 'Fredoka', sans-serif; color: #fff;
            `;
            document.body.appendChild(modal);
        }
        renderHowToContent();
        modal.style.display = 'flex';
    }

    function renderHowToContent() {
        const modal = document.getElementById('orb-howto-modal');
        if (!modal) return;
        const lang = getLang();
        const t = I18N_GUIDE[lang] || I18N_GUIDE.ko;

        const langTabsHtml = ['ko', 'en', 'ja', 'zh'].map(code => {
            const active = code === lang;
            return `<button class="orb-lang-tab" data-lang="${code}" style="
                flex: 1; padding: 7px 6px; border-radius: 10px;
                border: ${active ? '2px solid #00e5ff' : '1px solid rgba(255,255,255,0.18)'};
                background: ${active ? 'rgba(0,229,255,0.22)' : 'rgba(255,255,255,0.06)'};
                color: #fff; font-size: 11.5px; font-weight: 800; cursor: pointer;
            ">${I18N_GUIDE[code].langLabel}</button>`;
        }).join('');

        modal.innerHTML = `
            <div style="background: linear-gradient(180deg, #1b2038 0%, #121526 100%); border: 2px solid rgba(255,255,255,0.18); border-radius: 26px; max-width: 430px; width: 100%; max-height: 88vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.65);">
                <div style="padding: 16px 18px 12px 18px; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center;">
                    <div style="font-size: 18px; font-weight: 900; color: #ffca28;">${t.modalTitle}</div>
                    <button id="orb-howto-close-top" style="width: 32px; height: 32px; border-radius: 50%; border: none; background: rgba(255,255,255,0.12); color: #fff; font-size: 15px; cursor: pointer;">✕</button>
                </div>

                <!-- Language Switcher Bar -->
                <div style="padding: 10px 16px 4px 16px; display: flex; gap: 6px;">
                    ${langTabsHtml}
                </div>

                <!-- Scrollable Guide Sections -->
                <div style="padding: 12px 16px 18px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; text-align: left;">
                    <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 12px 14px;">
                        <div style="font-size: 14px; font-weight: 900; color: #ff80ab; margin-bottom: 6px;">${t.sec1Title}</div>
                        <div style="font-size: 12.5px; line-height: 1.6; color: rgba(255,255,255,0.92);">
                            ${t.sec1Body.join('<br>')}
                        </div>
                    </div>

                    <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; padding: 12px 14px;">
                        <div style="font-size: 14px; font-weight: 900; color: #ffd54f; margin-bottom: 6px;">${t.sec2Title}</div>
                        <div style="font-size: 12.5px; line-height: 1.6; color: rgba(255,255,255,0.92);">
                            ${t.sec2Body.join('<br>')}
                        </div>
                    </div>

                    <div style="background: rgba(0,229,255,0.08); border: 1px solid rgba(0,229,255,0.28); border-radius: 16px; padding: 12px 14px;">
                        <div style="font-size: 14px; font-weight: 900; color: #00e5ff; margin-bottom: 6px;">${t.sec3Title}</div>
                        <div style="font-size: 12.5px; line-height: 1.65; color: rgba(255,255,255,0.95);">
                            ${t.sec3Body.join('<br><br>')}
                        </div>
                    </div>

                    <button id="orb-howto-close-btn" style="
                        width: 100%; padding: 13px; border-radius: 16px; border: none;
                        background: linear-gradient(135deg, #00e676, #00b0ff);
                        color: #00221a; font-weight: 900; font-size: 14.5px; cursor: pointer;
                    ">${t.closeBtn}</button>
                </div>
            </div>
        `;

        modal.querySelector('#orb-howto-close-top').onclick = () => { modal.style.display = 'none'; };
        modal.querySelector('#orb-howto-close-btn').onclick = () => { modal.style.display = 'none'; };
        modal.querySelectorAll('.orb-lang-tab').forEach(btn => {
            btn.onclick = () => {
                setLang(btn.getAttribute('data-lang'));
            };
        });
    }

    // =========================================================================
    // 6. CUSTOM CHARACTER STUDIO MODAL (7+1 SLOTS UI)
    // =========================================================================
    function openCustomCharacterStudio() {
        let modal = document.getElementById('orb-custom-studio-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'orb-custom-studio-modal';
            modal.style.cssText = `
                position: fixed; inset: 0; z-index: 99998;
                background: rgba(10, 12, 24, 0.90); backdrop-filter: blur(12px);
                display: flex; align-items: center; justify-content: center;
                padding: 14px; font-family: 'Outfit', 'Fredoka', sans-serif; color: #fff;
            `;
            document.body.appendChild(modal);
        }

        renderStudioContent(modal);
        modal.style.display = 'flex';
    }

    function renderStudioContent(modal) {
        const unlocked = getUnlockedSlots();
        const customImages = getCustomImages();
        const allUnlocked = unlocked.length >= 7;
        const enabled = isCustomPaletteEnabled();
        const T = getSlotUiText();

        let slotsHtml = '';
        DEFAULT_SLOT_FRUITS.forEach(slot => {
            const slotBg = getSlotColor(slot.idx);
            if (slot.fixedSignature) {
                slotsHtml += `
                    <div style="background: linear-gradient(135deg, rgba(255,64,129,0.22), rgba(255,145,0,0.18)); border: 2px solid #ff4081; border-radius: 18px; padding: 10px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; position: relative;">
                        <span style="position:absolute; top:6px; right:6px; background:#ff4081; color:#fff; font-size:9px; font-weight:900; padding:2px 6px; border-radius:999px;">${T.fixedBadge}</span>
                        <img src="${slot.defaultImg}" style="width: 56px; height: 56px; border-radius: 14px; border: 3px solid #fff; background: ${slotBg}; object-fit: contain; margin-top: 8px;">
                        <div style="font-size: 11px; font-weight: 800; margin: 6px 0 2px 0; text-align:center;">${getSlotDisplayName(slot)}</div>
                        <div style="font-size: 10px; color: #ffca28; font-weight: 700;">${T.fixedHero}</div>
                    </div>
                `;
                return;
            }

            const isSlotUnlocked = unlocked.includes(slot.idx);
            const hasCustomImg = Boolean(customImages[String(slot.idx)]);
            const previewSrc = hasCustomImg ? customImages[String(slot.idx)] : slot.defaultImg;

            if (isSlotUnlocked) {
                slotsHtml += `
                    <div style="background: rgba(255,255,255,0.08); border: 2px solid ${hasCustomImg ? '#00e676' : 'rgba(255,255,255,0.2)'}; border-radius: 18px; padding: 10px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; position: relative;">
                        <span style="position:absolute; top:6px; right:6px; background:${hasCustomImg ? '#00e676' : 'rgba(255,255,255,0.2)'}; color:${hasCustomImg ? '#00251a' : '#fff'}; font-size:9px; font-weight:900; padding:2px 6px; border-radius:999px;">${hasCustomImg ? T.applied : T.unlocked}</span>
                        <img src="${previewSrc}" style="width: 56px; height: 56px; border-radius: 14px; border: 3px solid #fff; background: ${slotBg}; object-fit: contain; margin-top: 8px;">
                        <div style="font-size: 11px; font-weight: 800; margin: 6px 0; text-align:center;">${getSlotDisplayName(slot)}</div>
                        <div style="display:flex; gap:4px; width:100%;">
                            <button class="orb-slot-upload-btn" data-slot="${slot.idx}" style="flex:1; padding: 6px 4px; border-radius: 10px; border: none; background: #00b0ff; color: #fff; font-size: 10.5px; font-weight: 800; cursor: pointer;">${T.upload}</button>
                            ${hasCustomImg ? `<button class="orb-slot-reset-btn" data-slot="${slot.idx}" style="padding: 6px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: transparent; color: #fff; font-size: 10px; cursor: pointer;" title="${T.resetTitle}">↺</button>` : ''}
                        </div>
                    </div>
                `;
            } else {
                slotsHtml += `
                    <div style="background: rgba(0,0,0,0.35); border: 1.5px dashed rgba(255,255,255,0.25); border-radius: 18px; padding: 10px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; position: relative;">
                        <span style="position:absolute; top:6px; right:6px; background:rgba(255,255,255,0.14); color:#ffca28; font-size:9px; font-weight:800; padding:2px 6px; border-radius:999px;">${T.locked}</span>
                        <img src="${slot.defaultImg}" style="width: 56px; height: 56px; border-radius: 14px; filter: grayscale(0.4) opacity(0.75); border: 2px solid rgba(255,255,255,0.3); background: ${slotBg}; object-fit: contain; margin-top: 8px;">
                        <div style="font-size: 11px; font-weight: 800; margin: 6px 0; color: rgba(255,255,255,0.8);">${getSlotDisplayName(slot)}</div>
                        <button class="orb-slot-unlock-btn" data-slot="${slot.idx}" style="width: 100%; padding: 6px 4px; border-radius: 10px; border: none; background: linear-gradient(135deg, #ffca28, #ff9100); color: #2b1600; font-size: 10.5px; font-weight: 900; cursor: pointer;">${T.unlockBtn}</button>
                    </div>
                `;
            }
        });

        modal.innerHTML = `
            <div style="background: linear-gradient(180deg, #1b2038 0%, #121526 100%); border: 2px solid rgba(255,255,255,0.18); border-radius: 28px; max-width: 420px; width: 100%; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.65);">
                <div style="padding: 16px 18px 10px 18px; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-size: 10.5px; color: #00e5ff; font-weight: 800;">7+1 CUSTOM CHARACTER BLOCKS</div>
                        <h2 style="margin: 2px 0 0 0; font-size: 19px; font-weight: 900;">${T.studioSubtitle}</h2>
                    </div>
                    <button id="orb-studio-close-btn" style="width: 34px; height: 34px; border-radius: 50%; border: none; background: rgba(255,255,255,0.12); color: #fff; font-size: 16px; cursor: pointer;">✕</button>
                </div>

                <div style="padding: 12px 16px; overflow-y: auto; flex: 1;">
                    <!-- Image Spec & Tip Banner -->
                    <div style="background: rgba(0,229,255,0.09); border: 1px solid rgba(0,229,255,0.28); border-radius: 14px; padding: 9px 12px; margin-bottom: 10px; font-size: 11.5px; line-height: 1.45; color: rgba(255,255,255,0.92); text-align: left;">
                        ${T.specBanner}
                    </div>

                    <div style="background: rgba(255,255,255,0.06); border-radius: 14px; padding: 9px 12px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 12px;">
                        <span>${T.toggleLabel}</span>
                        <input id="orb-custom-enable-toggle" type="checkbox" ${enabled ? 'checked' : ''} style="width: 20px; height: 20px; accent-color: #00e676; cursor: pointer;">
                    </div>

                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 14px;">
                        ${slotsHtml}
                    </div>

                    ${!allUnlocked ? `
                    <div style="background: linear-gradient(135deg, rgba(0,230,118,0.16), rgba(0,176,255,0.16)); border: 2px solid #00e676; border-radius: 20px; padding: 14px; text-align: center;">
                        <div style="font-size: 11px; color: #00e676; font-weight: 900; margin-bottom: 4px;">${T.packTitle}</div>
                        <div style="font-size: 14px; font-weight: 900; margin-bottom: 8px;">${T.packHeadline}</div>
                        <button id="orb-unlock-all-btn" style="width: 100%; padding: 12px; border-radius: 14px; border: none; background: linear-gradient(135deg, #00e676, #00b0ff); color: #00221a; font-weight: 900; font-size: 14px; cursor: pointer; box-shadow: 0 6px 20px rgba(0,230,118,0.35);">
                            ${T.packBtn}
                        </button>
                    </div>
                    ` : `
                    <div style="background: rgba(0,230,118,0.12); border: 1px solid #00e676; border-radius: 16px; padding: 10px; text-align: center; font-size: 12.5px; color: #00e676; font-weight: 800;">
                        ${T.allUnlocked}
                    </div>
                    `}
                </div>

                <input id="orb-hidden-file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/*" style="display:none;">
            </div>
        `;

        modal.querySelector('#orb-studio-close-btn').onclick = () => {
            modal.style.display = 'none';
            applyCustomPaletteToEngine();
        };

        const toggleEl = modal.querySelector('#orb-custom-enable-toggle');
        if (toggleEl) {
            toggleEl.onchange = () => {
                setCustomPaletteEnabled(toggleEl.checked);
                applyCustomPaletteToEngine();
            };
        }

        const unlockAllBtn = modal.querySelector('#orb-unlock-all-btn');
        if (unlockAllBtn) {
            unlockAllBtn.onclick = () => {
                OrbIAPManager.purchaseAllSlots(() => {
                    renderStudioContent(modal);
                    applyCustomPaletteToEngine();
                });
            };
        }

        modal.querySelectorAll('.orb-slot-unlock-btn').forEach(btn => {
            btn.onclick = () => {
                const slotIdx = parseInt(btn.getAttribute('data-slot'), 10);
                OrbIAPManager.purchaseSingleSlot(slotIdx, () => {
                    renderStudioContent(modal);
                    applyCustomPaletteToEngine();
                });
            };
        });

        const fileInput = modal.querySelector('#orb-hidden-file-input');
        let pendingSlotIdx = null;

        fileInput.onchange = (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file || pendingSlotIdx === null) return;
            openPhotoCropperModal(pendingSlotIdx, file, () => {
                localStorage.setItem('orb_fullbleed_migrated_v2_' + pendingSlotIdx, '1');
                renderStudioContent(modal);
                applyCustomPaletteToEngine();
            });
            fileInput.value = '';
        };

        modal.querySelectorAll('.orb-slot-upload-btn').forEach(btn => {
            btn.onclick = () => {
                pendingSlotIdx = parseInt(btn.getAttribute('data-slot'), 10);
                fileInput.click();
            };
        });

        modal.querySelectorAll('.orb-slot-reset-btn').forEach(btn => {
            btn.onclick = () => {
                const slotIdx = parseInt(btn.getAttribute('data-slot'), 10);
                saveCustomImage(slotIdx, null);
                renderStudioContent(modal);
                applyCustomPaletteToEngine();
            };
        });
    }

    // =========================================================================
    // 7. SETTINGS MENU & START SCREEN INJECTION (NO FLOATING HUD OVERLAP)
    // =========================================================================
    function refreshLocalizedSettingsUI() {
        const lang = getLang();
        const t = I18N_GUIDE[lang] || I18N_GUIDE.ko;

        // Also localize existing settings labels in #settings-overlay
        const settingsCardTitle = document.querySelector('#settings-overlay .card-title');
        if (settingsCardTitle) settingsCardTitle.textContent = t.settingsTitle;

        const soundBtn = document.getElementById('toggle-sound');
        if (soundBtn && soundBtn.previousElementSibling) {
            soundBtn.previousElementSibling.textContent = t.soundLabel;
        }
        const vibrateBtn = document.getElementById('toggle-vibrate');
        if (vibrateBtn && vibrateBtn.previousElementSibling) {
            vibrateBtn.previousElementSibling.textContent = t.vibrateLabel;
        }
        const resetBtn = document.getElementById('game-reset-btn');
        if (resetBtn && resetBtn.previousElementSibling) {
            resetBtn.previousElementSibling.textContent = t.resetLabel;
        }
        const closeBtn = document.getElementById('close-settings-btn');
        if (closeBtn) closeBtn.textContent = t.closeSettingsBtn;

        const charLabel = document.getElementById('settings-char-label');
        const charBtn = document.getElementById('settings-custom-char-btn');
        if (charLabel) charLabel.textContent = t.settingsCharLabel;
        if (charBtn) charBtn.textContent = t.settingsCharBtn;

        const howtoLabel = document.getElementById('settings-howto-label');
        const howtoBtn = document.getElementById('settings-howto-btn');
        if (howtoLabel) howtoLabel.textContent = t.settingsHowtoLabel;
        if (howtoBtn) howtoBtn.textContent = t.settingsHowtoBtn;

        const langLabel = document.getElementById('settings-lang-label');
        const langSelect = document.getElementById('settings-lang-select');
        if (langLabel) langLabel.textContent = t.settingsLangLabel;
        if (langSelect) langSelect.value = lang;

        const startCustomBtn = document.getElementById('start-custom-char-btn');
        if (startCustomBtn) {
            const startLabels = {
                ko: '🎨 나만의 캐릭터 블록 꾸미기 (7+1)',
                en: '🎨 Custom Character Blocks (7+1)',
                ja: '🎨 マイキャラブロック設定 (7+1)',
                zh: '🎨 自定义角色方块 (7+1)'
            };
            startCustomBtn.innerHTML = startLabels[lang] || startLabels.en;
        }
    }

    function injectEntryButtons() {
        // Remove any legacy floating HUD button so it never overlaps the recipe card
        const oldHudBtn = document.getElementById('custom-char-hud-btn');
        if (oldHudBtn) oldHudBtn.remove();

        // 1) Start Screen Button
        const startBtn = document.getElementById('start-game-btn');
        if (startBtn && startBtn.parentElement && !document.getElementById('start-custom-char-btn')) {
            const btn = document.createElement('button');
            btn.id = 'start-custom-char-btn';
            btn.type = 'button';
            btn.style.cssText = `
                margin-top: 2px; padding: 10px 14px; border-radius: 16px;
                border: 1.5px solid rgba(255,255,255,0.85);
                background: linear-gradient(135deg, #ff4081, #7c4dff);
                color: #fff; font-family: 'Outfit', 'Fredoka', sans-serif;
                font-size: 12px; font-weight: 800; cursor: pointer;
                box-shadow: 0 6px 16px rgba(124,77,255,0.4);
                pointer-events: auto; z-index: 30; width: 100%;
            `;
            btn.innerHTML = '🎨 나만의 캐릭터 블록 꾸미기 (7+1)';
            btn.onclick = (e) => {
                e.stopPropagation();
                openCustomCharacterStudio();
            };
            startBtn.insertAdjacentElement('afterend', btn);
        }

        // 2) Settings Overlay Items: Custom Character + How to Play + Language Selector (Compact Vertical Height)
        const settingsList = document.querySelector('#settings-overlay .settings-list');
        if (settingsList && !document.getElementById('settings-custom-char-btn')) {
            const lang = getLang();
            const t = I18N_GUIDE[lang] || I18N_GUIDE.ko;

            const settingsCard = document.querySelector('#settings-overlay .card.glass');
            if (settingsCard) {
                settingsCard.style.padding = '14px 16px';
                settingsCard.style.borderRadius = '22px';
            }
            settingsList.style.gap = '6px';
            settingsList.style.marginBottom = '8px';

            // Row A: My Character Blocks
            const charItem = document.createElement('div');
            charItem.className = 'setting-item';
            charItem.style.padding = '7px 12px';
            charItem.innerHTML = `
                <span id="settings-char-label" class="set-label" style="font-size: 0.9rem !important;">${t.settingsCharLabel}</span>
                <button id="settings-custom-char-btn" type="button" style="background: linear-gradient(135deg, #ff4081, #7c4dff); border:none; color:#fff; padding: 6px 11px; border-radius: 9px; font-weight:800; font-size: 0.82rem; cursor:pointer; box-shadow: 0 3px 8px rgba(124,77,255,0.35);">${t.settingsCharBtn}</button>
            `;
            settingsList.appendChild(charItem);
            charItem.querySelector('#settings-custom-char-btn').onclick = () => {
                openCustomCharacterStudio();
            };

            // Row B: How to Play Guide
            const howtoItem = document.createElement('div');
            howtoItem.className = 'setting-item';
            howtoItem.style.padding = '7px 12px';
            howtoItem.innerHTML = `
                <span id="settings-howto-label" class="set-label" style="font-size: 0.9rem !important;">${t.settingsHowtoLabel}</span>
                <button id="settings-howto-btn" type="button" style="background: linear-gradient(135deg, #00b0ff, #00e676); border:none; color:#00221a; padding: 6px 11px; border-radius: 9px; font-weight:900; font-size: 0.82rem; cursor:pointer; box-shadow: 0 3px 8px rgba(0,230,118,0.3);">${t.settingsHowtoBtn}</button>
            `;
            settingsList.appendChild(howtoItem);
            howtoItem.querySelector('#settings-howto-btn').onclick = () => {
                openHowToModal();
            };

            // Row C: Language Selector
            const langItem = document.createElement('div');
            langItem.className = 'setting-item';
            langItem.style.padding = '7px 12px';
            langItem.innerHTML = `
                <span id="settings-lang-label" class="set-label" style="font-size: 0.9rem !important;">${t.settingsLangLabel}</span>
                <select id="settings-lang-select" style="background: #232742; color: #fff; border: 1px solid rgba(255,255,255,0.35); border-radius: 9px; padding: 5px 8px; font-weight: 800; font-size: 0.8rem; cursor: pointer;">
                    <option value="ko">🇰🇷 한국어</option>
                    <option value="en">🇺🇸 English</option>
                    <option value="ja">🇯🇵 日本語</option>
                    <option value="zh">🇨🇳 中文</option>
                </select>
            `;
            settingsList.appendChild(langItem);
            const selectEl = langItem.querySelector('#settings-lang-select');
            selectEl.value = lang;
            selectEl.onchange = () => {
                setLang(selectEl.value);
            };

            refreshLocalizedSettingsUI();
        }
    }

    // Expose Global API under both window.OrbCustomIAP and window.orbMonetization
    const api = {
        syncPaletteBeforeMaterials,
        applyCustomPaletteToEngine,
        openCustomCharacterStudio,
        openHowToModal,
        setLang,
        showStageTransitionAd: (stageOrCb, cb) => OrbAdManager.showStageTransitionAd(stageOrCb, cb),
        purchaseSingleSlot: (idx, cb) => OrbIAPManager.purchaseSingleSlot(idx, cb),
        purchaseAllSlots: (cb) => OrbIAPManager.purchaseAllSlots(cb)
    };
    window.OrbCustomIAP = api;
    window.orbMonetization = api;

    // Cutout engine QA hook (pure pixel diagnostics — no gameplay effect)
    window.__orbCutoutQA = {
        extractCutout(img, toleranceOverride) {
            const analyzed = analyzeAndNormalizeImage(img);
            const autoType = analyzed.autoType;
            const tolerance = (typeof toleranceOverride === 'number') ? toleranceOverride : analyzed.defaultTolerance;
            if (autoType === 'transparent') {
                const tc = analyzed.trimmedCanvas;
                let dataUrl = null;
                if (tc) dataUrl = tc.toDataURL('image/png');
                return { autoType, tolerance, plan: analyzed.cutoutPlan, width: analyzed.trimmedW, height: analyzed.trimmedH,
                         trimmed: dataUrl, cutout: dataUrl };
            }
            if (autoType === 'photo') {
                // same as the UI: a busy photo keeps its original (no cutout is applied)
                return { autoType, tolerance, plan: null, width: analyzed.workW, height: analyzed.workH, cutout: null };
            }
            const plan = normalizeCutoutPlan(analyzed.cutoutPlan || analyzed.bgColors || analyzed.bg, analyzed.bgColors || [analyzed.bg]);
            const featherColors = cutoutFeatherColors(plan);
            const w = analyzed.workW, h = analyzed.workH;
            const mask = computeCutoutMask(analyzed.workData, w, h, plan, tolerance);
            const c = document.createElement('canvas');
            drawCutoutCanvas(analyzed.workData, w, h, featherColors, tolerance, mask, c);
            const crop = computeContentBounds(mask, w, h);
            return { autoType, tolerance, plan, width: w, height: h, crop, cutout: c.toDataURL('image/png') };
        }
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            injectEntryButtons();
            if (isCustomPaletteEnabled() && Object.keys(getCustomImages()).length > 0) {
                setTimeout(() => applyCustomPaletteToEngine(), 150);
            }
        });
    } else {
        injectEntryButtons();
        if (isCustomPaletteEnabled() && Object.keys(getCustomImages()).length > 0) {
            setTimeout(() => applyCustomPaletteToEngine(), 150);
        }
    }
})();
