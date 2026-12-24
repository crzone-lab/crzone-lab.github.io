/**
 * CustomCharacterIAP.js — V1.2
 * Fruit Rabbit Orb Puzzle:
 * 1) 7+1 Custom Character Block System (IAP: 1 slot ₩2,500 / All 7 slots ₩15,000)
 *    - Slots 1~7 (fruit_0 ~ fruit_6) can be customized with user photos/drawings
 *    - Slot 8 (fruit_7: strawberry.png) is permanently fixed as the signature Fruit Rabbit hero
 * 2) Smart Auto-Fit Cube Processor:
 *    - Accepts ANY image size/aspect ratio & extension (PNG, JPG/JPEG, WEBP, GIF, HEIC, SVG)
 *    - Auto-trims transparent borders on PNG character cutouts so they center & fill the cube
 *    - 3 Fit Modes: Auto Smart (✨ 자동 맞춤), Rounded Cube (🟦 꽉 찬 큐브), Circle Badge (⚪ 원형 배지) + 90° Rotate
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
                '• <b>✨ 더 예쁘게 넣는 꿀팁!</b><br>  ① <b>투명 배경 <code>PNG</code>(누끼 이미지)</b>로 캐릭터나 얼굴만 따서 넣으면, 여백이 자동 제거되어 큐브 고유의 파스텔 배경색 위에 실제 게임 캐릭터처럼 입체감 있게 들어갑니다!<br>  ② <b>일반 사진(<code>JPG</code> 등)</b>은 얼굴이나 캐릭터가 중앙에 크게 나온 사진을 고른 뒤, 편집 창의 <b>[✨ 자동 맞춤 / 🟦 꽉 찬 큐브 / ⚪ 원형 액자]</b> 모드를 선택하면 큐브 모서리에 딱 맞게 들어갑니다.'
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
                '• <b>✨ Pro Tips for Best Results!</b><br>  ① Use a <b>transparent background <code>PNG</code> cutout</b> of a face or character — our engine auto-trims empty margins and blends it over the cube’s pastel color like an official game character!<br>  ② For <b>regular photos (<code>JPG</code>)</b>, pick a close-up centered face and switch between <b>[✨ Auto Smart / 🟦 Full Cube / ⚪ Circle Badge]</b> in the editor.'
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
                '• <b>✨ もっと綺麗に作るコツ！</b><br>  ① <b>背景透過の<code>PNG</code>画像（切り抜き画像）</b>を入れると、余白が自動調整され、ブロックのパステル背景色の上に公式キャラのように立体的に配置されます！<br>  ② <b>通常の写真(<code>JPG</code>など)</b>は、顔やキャラが大きく中央に写ったものを選び、編集画面で<b>[✨ 自動フィット / 🟦 フルキューブ / ⚪ 丸フレーム]</b>を選べます。'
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
                '• <b>✨ 制作更精美方块的小贴士！</b><br>  ① 推荐使用<b>透明背景的 <code>PNG</code> 抠图</b>（只保留人物/宠物头像或卡通角色），系统会自动去除多余空白并叠加在方块柔和底色上，宛如官方原生角色！<br>  ② 使用<b>普通照片(<code>JPG</code>等)</b>时，建议选择主体居中的近照，并在编辑界面切换<b>[✨ 智能适配 / 🟦 满铺方块 / ⚪ 圆形相框]</b>模式。'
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
            fitAuto: '✨ 자동 맞춤',
            fitCube: '🟦 꽉 찬 큐브',
            fitCircle: '⚪ 원형 액자',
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
            fitAuto: '✨ Auto Fit',
            fitCube: '🟦 Full Cube',
            fitCircle: '⚪ Circle Badge',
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
            fitAuto: '✨ 自動フィット',
            fitCube: '🟦 キューブ全体',
            fitCircle: '⚪ 丸いフレーム',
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
    const OrbIAPManager = {
        SKU_SINGLE: 'orb_custom_slot_1',     // ₩2,500
        SKU_ALL_7: 'orb_custom_pack_7',      // ₩15,000

        purchaseSingleSlot(slotIdx, onSuccess) {
            if (slotIdx < 0 || slotIdx > 6) return;

            const openWebModal = () => {
                const T = getSlotUiText();
                this.showPurchaseConfirmModal({
                    title: T.singleTitle.replace('{n}', slotIdx + 1),
                    desc: T.singleDesc,
                    price: '₩2,500',
                    badge: T.singleBadge,
                    onConfirm: () => {
                        const unlocked = getUnlockedSlots();
                        unlocked.push(slotIdx);
                        saveUnlockedSlots(unlocked);
                        if (onSuccess) onSuccess();
                    }
                });
            };

            if (window.AndroidOrbIAP && typeof window.AndroidOrbIAP.purchase === 'function') {
                window.__onOrbIAPResult = (success) => {
                    if (success) {
                        const unlocked = getUnlockedSlots();
                        unlocked.push(slotIdx);
                        saveUnlockedSlots(unlocked);
                        if (onSuccess) onSuccess();
                    }
                };
                window.__onOrbIAPFallback = () => {
                    openWebModal();
                };
                window.AndroidOrbIAP.purchase(this.SKU_SINGLE, slotIdx);
                return;
            }

            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.orbIAP) {
                window.__onOrbIAPResult = (success) => {
                    if (success) {
                        const unlocked = getUnlockedSlots();
                        unlocked.push(slotIdx);
                        saveUnlockedSlots(unlocked);
                        if (onSuccess) onSuccess();
                    }
                };
                window.__onOrbIAPFallback = () => {
                    openWebModal();
                };
                window.webkit.messageHandlers.orbIAP.postMessage({
                    action: 'purchase',
                    sku: this.SKU_SINGLE,
                    slotIdx: slotIdx
                });
                return;
            }

            openWebModal();
        },

        purchaseAllSlots(onSuccess) {
            const openWebModal = () => {
                const T = getSlotUiText();
                this.showPurchaseConfirmModal({
                    title: T.allTitle,
                    desc: T.allDesc,
                    price: '₩15,000',
                    badge: T.allBadge,
                    onConfirm: () => {
                        saveUnlockedSlots([0, 1, 2, 3, 4, 5, 6]);
                        if (onSuccess) onSuccess();
                    }
                });
            };

            if (window.AndroidOrbIAP && typeof window.AndroidOrbIAP.purchase === 'function') {
                window.__onOrbIAPResult = (success) => {
                    if (success) {
                        saveUnlockedSlots([0, 1, 2, 3, 4, 5, 6]);
                        if (onSuccess) onSuccess();
                    }
                };
                window.__onOrbIAPFallback = () => {
                    openWebModal();
                };
                window.AndroidOrbIAP.purchase(this.SKU_ALL_7, -1);
                return;
            }

            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.orbIAP) {
                window.__onOrbIAPResult = (success) => {
                    if (success) {
                        saveUnlockedSlots([0, 1, 2, 3, 4, 5, 6]);
                        if (onSuccess) onSuccess();
                    }
                };
                window.__onOrbIAPFallback = () => {
                    openWebModal();
                };
                window.webkit.messageHandlers.orbIAP.postMessage({
                    action: 'purchase',
                    sku: this.SKU_ALL_7,
                    slotIdx: -1
                });
                return;
            }

            openWebModal();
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
    /**
     * Analyzes an uploaded image:
     * - Detects if it has transparency (e.g. PNG sticker/character cutout)
     * - Auto-trims empty transparent padding around the character so even off-center or small drawings fit the cube
     */
    function analyzeAndNormalizeImage(sourceImg) {
        const maxScan = 512;
        const scale = Math.min(1, maxScan / Math.max(sourceImg.width || 1, sourceImg.height || 1));
        const w = Math.max(1, Math.round((sourceImg.width || 256) * scale));
        const h = Math.max(1, Math.round((sourceImg.height || 256) * scale));

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = w;
        tempCanvas.height = h;
        const tCtx = tempCanvas.getContext('2d');
        tCtx.drawImage(sourceImg, 0, 0, w, h);

        let hasTransparency = false;
        let minX = w, minY = h, maxX = 0, maxY = 0;
        let opaqueCount = 0;

        try {
            const imgData = tCtx.getImageData(0, 0, w, h).data;
            const totalPixels = w * h;
            let transparentPixels = 0;

            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const a = imgData[(y * w + x) * 4 + 3];
                    if (a < 235) {
                        transparentPixels++;
                    }
                    if (a > 20) {
                        opaqueCount++;
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }
            // If at least 3% of pixels are transparent, treat as a cutout/character PNG
            hasTransparency = (transparentPixels / totalPixels) > 0.03;
        } catch (e) {
            hasTransparency = false;
        }

        if (hasTransparency && opaqueCount > 20 && maxX >= minX && maxY >= minY) {
            // Crop to non-transparent bounding box with a small breathing margin
            const cropX = Math.max(0, Math.floor(minX / scale));
            const cropY = Math.max(0, Math.floor(minY / scale));
            const cropW = Math.min(sourceImg.width - cropX, Math.ceil((maxX - minX + 1) / scale));
            const cropH = Math.min(sourceImg.height - cropY, Math.ceil((maxY - minY + 1) / scale));

            if (cropW > 8 && cropH > 8) {
                const trimmed = document.createElement('canvas');
                trimmed.width = cropW;
                trimmed.height = cropH;
                trimmed.getContext('2d').drawImage(sourceImg, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
                return { canvasOrImg: trimmed, width: cropW, height: cropH, hasTransparency: true };
            }
        }

        return {
            canvasOrImg: sourceImg,
            width: sourceImg.width || 256,
            height: sourceImg.height || 256,
            hasTransparency
        };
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
        // Default mode: 'auto' (transparent cutout if PNG has transparency, else rounded squircle frame)
        let fitMode = 'auto'; // 'auto' | 'cube' | 'circle'
        let rotationDeg = 0;

        modal.innerHTML = `
            <div style="background: #181b2a; border: 2px solid rgba(255,255,255,0.18); border-radius: 26px; max-width: 380px; width: 100%; padding: 18px; text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,0.7);">
                <div style="font-size: 11px; font-weight: 800; color: #00e5ff; margin-bottom: 2px;">SMART CUBE AUTO-FIT</div>
                <h3 style="margin: 0 0 4px 0; font-size: 18px; font-weight: 900;">${CT.cropTitle.replace('{n}', slotIdx + 1)}</h3>
                <p style="margin: 0 0 10px 0; font-size: 11.5px; color: rgba(255,255,255,0.75); line-height: 1.4;">
                    ${analyzed.hasTransparency
                        ? CT.cropDetectPng
                        : CT.cropDetectPhoto}
                </p>

                <!-- Fit Mode Selector -->
                <div style="display: flex; gap: 6px; margin-bottom: 12px;">
                    <button type="button" class="orb-fit-mode-btn" data-mode="auto" style="flex:1; padding: 7px 4px; border-radius: 10px; border: 2px solid #00e5ff; background: rgba(0,229,255,0.2); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;">${CT.fitAuto}</button>
                    <button type="button" class="orb-fit-mode-btn" data-mode="cube" style="flex:1; padding: 7px 4px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.06); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;">${CT.fitCube}</button>
                    <button type="button" class="orb-fit-mode-btn" data-mode="circle" style="flex:1; padding: 7px 4px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.06); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;">${CT.fitCircle}</button>
                </div>

                <!-- 3D Cube Preview Frame -->
                <div style="position: relative; width: 224px; height: 224px; margin: 0 auto 12px auto; border-radius: 36px; overflow: hidden; border: 4px solid ${slotColor}; box-shadow: 0 12px 30px rgba(0,0,0,0.6), inset 0 0 18px rgba(255,255,255,0.25); background: ${slotColor}; touch-action: none;">
                    <canvas id="orb-crop-canvas" width="512" height="512" style="width: 100%; height: 100%; cursor: grab; display: block;"></canvas>
                </div>

                <!-- Controls: Zoom + Rotate + Reset -->
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px; padding: 0 4px;">
                    <span style="font-size: 11.5px; color: rgba(255,255,255,0.8);">${CT.sizeLabel}</span>
                    <input id="orb-crop-zoom" type="range" min="0.5" max="2.8" step="0.02" value="1.0" style="flex: 1; accent-color: #00e5ff;">
                    <button id="orb-crop-rotate" type="button" style="padding: 6px 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: rgba(255,255,255,0.1); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;" title="${CT.rotateTitle}">${CT.rotateBtn}</button>
                    <button id="orb-crop-center" type="button" style="padding: 6px 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.25); background: rgba(255,255,255,0.1); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer;" title="${CT.centerTitle}">${CT.centerBtn}</button>
                </div>

                <div style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 8px 10px; margin-bottom: 14px; font-size: 11px; color: rgba(255,255,255,0.75); text-align: left; line-height: 1.4;">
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
        const src = analyzed.canvasOrImg;
        const srcW = analyzed.width;
        const srcH = analyzed.height;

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

            // Effective mode resolution
            const effectiveMode = (fitMode === 'auto')
                ? (analyzed.hasTransparency ? 'transparent_char' : 'squircle_photo')
                : (fitMode === 'cube' ? 'full_cube' : 'circle_badge');

            ctx.save();
            // [CANDY BEVEL v7] Preview clip = the EXACT tile face outline: superellipse n = 4.6
            // (same 40-gon curve as the 3D tile). The old rounded-rect clip (r = 112) was up to
            // 6 px (1.2 %) wider at the corners than the real face, so the preview did not match
            // the block. On export the 3D mesh clips the full-bleed 512x512 texture to this same
            // superellipse (engine traceTileFaceSuperellipse), so the photo matches the face.
            if (!forExport) {
                drawSuperellipseFacePath(ctx, 0, 0, W, H, 4.6, 40);
                ctx.clip();
            }

            if (effectiveMode === 'transparent_char') {
                // Fill with block's pastel color, then fit character edge-to-edge across the block face
                ctx.fillStyle = slotColor;
                ctx.fillRect(0, 0, W, H);

                const targetBox = 496;
                const baseFit = Math.max(targetBox / srcW, targetBox / srcH);
                const drawW = srcW * baseFit * scale;
                const drawH = srcH * baseFit * scale;

                ctx.save();
                ctx.translate(W / 2 + offsetX, H / 2 + offsetY);
                ctx.rotate((rotationDeg * Math.PI) / 180);
                ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
                ctx.restore();
            } else if (effectiveMode === 'squircle_photo' || effectiveMode === 'full_cube') {
                // Full-bleed cover-fit across the entire 512x512 block face (no inner pad or shrinking)
                ctx.fillStyle = slotColor;
                ctx.fillRect(0, 0, W, H);

                const baseCover = Math.max(W / srcW, H / srcH);
                const drawW = srcW * baseCover * scale;
                const drawH = srcH * baseCover * scale;

                ctx.save();
                ctx.translate(W / 2 + offsetX, H / 2 + offsetY);
                ctx.rotate((rotationDeg * Math.PI) / 180);
                ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
                ctx.restore();
            } else if (effectiveMode === 'circle_badge') {
                ctx.fillStyle = slotColor;
                ctx.fillRect(0, 0, W, H);

                const baseCover = Math.max(W / srcW, H / srcH);
                const drawW = srcW * baseCover * scale;
                const drawH = srcH * baseCover * scale;

                ctx.save();
                ctx.translate(W / 2 + offsetX, H / 2 + offsetY);
                ctx.rotate((rotationDeg * Math.PI) / 180);
                ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
                ctx.restore();
            }

            ctx.restore();
        }

        renderPreview(false);

        // Mode buttons
        const modeBtns = modal.querySelectorAll('.orb-fit-mode-btn');
        modeBtns.forEach(btn => {
            btn.onclick = () => {
                fitMode = btn.getAttribute('data-mode');
                modeBtns.forEach(b => {
                    const active = b.getAttribute('data-mode') === fitMode;
                    b.style.border = active ? '2px solid #00e5ff' : '1px solid rgba(255,255,255,0.2)';
                    b.style.background = active ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.06)';
                });
                renderPreview(false);
            };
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

        canvas.addEventListener('mousedown', e => startDrag(e.clientX, e.clientY));
        window.addEventListener('mousemove', e => moveDrag(e.clientX, e.clientY));
        window.addEventListener('mouseup', endDrag);

        canvas.addEventListener('touchstart', e => {
            if (e.touches.length === 1) startDrag(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        canvas.addEventListener('touchmove', e => {
            if (e.touches.length === 1) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        canvas.addEventListener('touchend', endDrag);

        modal.querySelector('#orb-crop-cancel').onclick = () => {
            modal.style.display = 'none';
        };

        modal.querySelector('#orb-crop-save').onclick = () => {
            // Render clean export texture (with transparent outer corners so cube color shows around it)
            renderPreview(true);
            // Use webp (supports transparency + much smaller size for localStorage), fallback to png
            let dataUrl = canvas.toDataURL('image/webp', 0.9);
            if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
                dataUrl = canvas.toDataURL('image/png');
            }
            saveCustomImage(slotIdx, dataUrl);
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
