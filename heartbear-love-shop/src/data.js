// Game Data: Stationery Items (SVG), 30 Stages, Shop Zones, Customer Stories, 18 Stickers, 24 Emotes, Fortunes

export const STATIONERY_ITEMS = [
  {
    id: 'pen',
    color: '#F278A8',
    bg: '#FFE0EE',
    img: './assets/emo/mail.png',
    badge: '💌',
    label: { ko: '하트베어 러브레터', zh: '心心熊情书', en: 'Heartbear Letter' }
  },
  {
    id: 'tape',
    color: '#9B82E0',
    bg: '#EAE2FF',
    img: './assets/emo/gift.png',
    badge: '🎁',
    label: { ko: '하트베어 기프트', zh: '心心熊礼盒', en: 'Heartbear Gift' }
  },
  {
    id: 'letter',
    color: '#F2B233',
    bg: '#FFF2C2',
    img: './assets/emo/candy.png',
    badge: '🍬',
    label: { ko: '하트베어 캔디펜', zh: '心心熊糖果笔', en: 'Heartbear Candy' }
  },
  {
    id: 'stamp',
    color: '#47A8F5',
    bg: '#D6EEFF',
    img: './assets/emo/bluebear.png',
    badge: '💙',
    label: { ko: '블루베어 키링', zh: '蓝蓝熊挂件', en: 'Bluebear Keyring' }
  },
  {
    id: 'eraser',
    color: '#34C78E',
    bg: '#D2F8E8',
    img: './assets/emo/flower.png',
    badge: '🌸',
    label: { ko: '하트베어 플라워노트', zh: '心心熊花朵本', en: 'Heartbear Flower' }
  },
  {
    id: 'marker',
    color: '#F9843A',
    bg: '#FFE2C9',
    img: './assets/emo/music.png',
    badge: '🎵',
    label: { ko: '하트베어 뮤직테이프', zh: '心心熊音乐胶带', en: 'Heartbear Music' }
  },
  {
    id: 'sticker',
    color: '#E84A8A',
    bg: '#FFD4E6',
    img: './assets/emo/love6two.png',
    badge: '💕',
    label: { ko: '하트&블루 커플엽서', zh: '心心&蓝蓝情侣明信片', en: 'Couple Postcard' }
  },
  {
    id: 'clip',
    color: '#7C6FE6',
    bg: '#E2E0FF',
    img: './assets/emo/bday.png',
    badge: '🎂',
    label: { ko: '하트베어 케이크스탬프', zh: '心心熊蛋糕印章', en: 'Heartbear Cake' }
  }
];

export const EMO_LIST = [
  { id: 'mail', file: './assets/emo/mail.png', label: '러브레터' },
  { id: 'love1', file: './assets/emo/love1.png', label: '하트 뿜뿜' },
  { id: 'bluebear', file: './assets/emo/bluebear.png', label: '블루베어' },
  { id: 'love6two', file: './assets/emo/love6two.png', label: '커플 하트' },
  { id: 'love2', file: './assets/emo/love2.png', label: '사랑해' },
  { id: 'gift', file: './assets/emo/gift.png', label: '선물' },
  { id: 'flower', file: './assets/emo/flower.png', label: '꽃다발' },
  { id: 'rose', file: './assets/emo/rose.png', label: '장미' },
  { id: 'candy', file: './assets/emo/candy.png', label: '달콤 캔디' },
  { id: 'good', file: './assets/emo/good.png', label: '최고야' },
  { id: 'love3', file: './assets/emo/love3.png', label: '두근두근' },
  { id: 'love4', file: './assets/emo/love4.png', label: '하트 뿅' },
  { id: 'love5', file: './assets/emo/love5.png', label: '러브 윙크' },
  { id: 'love6', file: './assets/emo/love6.png', label: '둘이서' },
  { id: 'gift2', file: './assets/emo/gift2.png', label: '깜짝 선물' },
  { id: 'doll', file: './assets/emo/doll.png', label: '인형 친구' },
  { id: 'music', file: './assets/emo/music.png', label: '노래흥얼' },
  { id: 'thinking', file: './assets/emo/thinking.png', label: '고민중' },
  { id: 'embar', file: './assets/emo/embar.png', label: '부끄부끄' },
  { id: 'bday', file: './assets/emo/bday.png', label: '생일축하' },
  { id: 'sleepy', file: './assets/emo/sleepy.png', label: '졸려요' },
  { id: 'sorry', file: './assets/emo/sorry.png', label: '미안해' },
  { id: 'swing', file: './assets/emo/swing.png', label: '그네타기' },
  { id: 'tel', file: './assets/emo/tel.png', label: '전화해' },
  { id: 'travel', file: './assets/emo/travel.png', label: '여행가자' },
];

// 25 Photo Zone stickers (index 0 unlocked at start, +1 every 100 points)
export const PHOTO_STICKERS = EMO_LIST;

export const STICKER_SETS = [
  {
    id: 'set_daily',
    title: { ko: '하트베어의 하루', zh: '心心熊的一天', en: "Heartbear's Day", ja: 'ハートベアの1日', vi: 'Một ngày của Heartbear' },
    stickers: ['love1', 'mail', 'good', 'music', 'sleepy', 'swing']
  },
  {
    id: 'set_stationery',
    title: { ko: '러브레터 선물 세트', zh: '情书礼物套装', en: 'Love Letter Gifts', ja: 'ラブレターギフト', vi: 'Bộ quà thư tình' },
    stickers: ['gift', 'gift2', 'flower', 'rose', 'candy', 'bday']
  },
  {
    id: 'set_friends',
    title: { ko: '사랑과 우정의 순간', zh: '爱与友情瞬间', en: 'Love & Friendship', ja: '愛と友情の瞬間', vi: 'Khoảnh khắc yêu thương' },
    stickers: ['love2', 'love5', 'love6', 'doll', 'embar', 'travel']
  }
];

export const JOURNAL_BGS = [
  { id: 'bg01', file: './assets/bg/bg01_clean.jpg', name: { ko: '하트 정원', zh: '爱心花园', en: 'Heart Garden', ja: 'ハート庭園', vi: 'Vườn Tim' } },
  { id: 'bg02', file: './assets/bg/bg02_clean.jpg', name: { ko: '파스텔 구름', zh: '粉彩云朵', en: 'Pastel Cloud', ja: 'パステル雲', vi: 'Mây Pastel' } },
  { id: 'bg03', file: './assets/bg/bg03_clean.jpg', name: { ko: '러브 스카이', zh: '恋爱天空', en: 'Love Sky', ja: 'ラブスカイ', vi: 'Bầu Trời Yêu' } },
  { id: 'bg04', file: './assets/bg/bg04_clean.jpg', name: { ko: '스위트 핑크', zh: '甜蜜粉红', en: 'Sweet Pink', ja: 'スイートピンク', vi: 'Hồng Ngọt' } }
];

export const SHOP_ZONES = [
  { id: 'shelf', cost: 2, icon: '🎀', name: { ko: '문구 진열대', zh: '文具展示架', en: 'Stationery Shelf', ja: '文具ディスプレイ', vi: 'Kệ văn phòng phẩm' } },
  { id: 'counter', cost: 3, icon: '🎁', name: { ko: '선물 포장 카운터', zh: '礼品包装台', en: 'Gift Wrap Counter', ja: 'ギフト包装台', vi: 'Quầy gói quà' } },
  { id: 'desk', cost: 4, icon: '✍️', name: { ko: '러브레터 책상', zh: '情书书写桌', en: 'Love Letter Desk', ja: 'ラブレターデスク', vi: 'Bàn viết thư tình' } },
  { id: 'mailbox', cost: 5, icon: '📮', name: { ko: '하트 우체통', zh: '爱心邮筒', en: 'Heart Mailbox', ja: 'ハートポスト', vi: 'Hòm thư trái tim' } },
  { id: 'window', cost: 6, icon: '✨', name: { ko: '별빛 창가 & 깃털', zh: '星光窗台与羽翼', en: 'Starlight Window', ja: '星明かりの窓辺', vi: 'Cửa sổ ánh sao' } }
];

export const CHAPTERS = [
  {
    id: 1,
    range: [1, 10],
    customer: { ko: '짝사랑 여고생 수아', zh: '暗恋中的高中生秀雅', en: 'High-schooler Sua', ja: '片思い中の女子高生スア', vi: 'Nữ sinh Sua đang thầm thương' },
    emo: './assets/emo/embar.png',
    lines: {
      ko: [
        '“하트베어, 매일 같은 버스를 타는 선배에게 마음을 전하고 싶은데 너무 떨려요…”',
        '하트베어: “억지로 용기 내지 않아도 괜찮아! 네 마음속 사랑을 예쁜 편지에 담아보자 💗”'
      ],
      zh: [
        '“心心熊，我想向每天同坐一辆公交的学长表白，但好紧张呀……”',
        '心心熊：“不用勉强自己！把你心里原本就有的爱装进漂亮的情书里吧 💗”'
      ],
      en: [
        '"Heartbear, I want to confess to my crush on the morning bus, but I’m so nervous..."',
        'Heartbear: "No need to force it! Let’s wrap the love already in your heart into a letter 💗"'
      ],
      ja: [
        '「ハートベア、毎朝同じバスの先輩に気持ちを伝えたいけど緊張して…」',
        'ハートベア：「無理しなくて大丈夫！心にある愛を可愛い手紙に込めよう 💗」'
      ],
      vi: [
        '“Heartbear ơi, mình muốn tỏ tình với anh khóa trên đi chung xe buýt nhưng run quá…”',
        'Heartbear: “Đừng gượng ép nhé! Hãy gói trọn yêu thương sẵn có vào một bức thư thật xinh 💗”'
      ]
    }
  },
  {
    id: 2,
    range: [11, 20],
    customer: { ko: '절친과 다툰 대학생 민지', zh: '和闺蜜吵架的大学生敏智', en: 'College student Minji', ja: '親友とケンカした大学生ミンジ', vi: 'Sinh viên Minji giận bạn thân' },
    emo: './assets/emo/sorry.png',
    lines: {
      ko: [
        '“사소한 말로 제일 친한 친구랑 다퉜어요… 먼저 미안하다고 말하고 싶어요.”',
        '하트베어: “진심은 작은 엽서 한 장으로도 충분히 전해져. 하티루 마법으로 도와줄게! 🪄”'
      ],
      zh: [
        '“因为一点小事和最好的朋友吵架了……我想先说对不起。”',
        '心心熊：“真诚的心意一张小明信片就能传达。让我用哈提鲁魔法帮你吧！🪄”'
      ],
      en: [
        '"I had a silly fight with my best friend... I want to apologize first."',
        'Heartbear: "One sincere postcard is enough to heal a heart. Hearteeru will help! 🪄"'
      ],
      ja: [
        '「些細なことで親友とケンカしてしまって…先に謝りたいんです。」',
        'ハートベア：「素直な気持ちはポストカード1枚でも伝わるよ。魔法で手伝うね！🪄」'
      ],
      vi: [
        '“Mình lỡ cãi nhau với bạn thân vì chuyện nhỏ… Mình muốn xin lỗi trước.”',
        'Heartbear: “Một tấm bưu thiếp chân thành là đủ hàn gắn rồi. Phép thuật Hearteeru sẽ giúp! 🪄”'
      ]
    }
  },
  {
    id: 3,
    range: [21, 30],
    customer: { ko: '혼자 서울 온 신입 하은', zh: '独自打拼的新人荷恩', en: 'New grad Haeun', ja: '一人暮らしの新社会人ハウン', vi: 'Nhân viên mới Haeun sống một mình' },
    emo: './assets/emo/thinking.png',
    lines: {
      ko: [
        '“낯선 도시에서 혼자 지내다 보니 요즘 마음이 많이 지쳤어요…”',
        '하트베어: “오늘은 가장 소중한 ‘나 자신’에게 응원 편지를 보내는 날이야! 💌”'
      ],
      zh: [
        '“一个人在陌生城市打拼，最近觉得好累好孤单……”',
        '心心熊：“今天就是给最珍贵的‘你自己’写一封加油情书的日子呀！💌”'
      ],
      en: [
        '"Living alone in a new city has been exhausting lately..."',
        'Heartbear: "Today, let’s write a warm cheer-up letter to the most precious person—you! 💌"'
      ],
      ja: [
        '「慣れない街で一人暮らしを続けて、最近ちょっと疲れてしまって…」',
        'ハートベア：「今日は一番大切な『自分自身』に応援の手紙を送る日だよ！💌」'
      ],
      vi: [
        '“Sống một mình ở thành phố xa lạ dạo này khiến mình mệt mỏi quá…”',
        'Heartbear: “Hôm nay hãy viết một bức thư cổ vũ gửi cho người quý giá nhất — chính bạn! 💌”'
      ]
    }
  }
];

export const FORTUNES = {
  ko: [
    '오늘 네가 먼저 건넨 작은 인사가 큰 설렘으로 돌아올 거야 💗',
    '조금 느려도 괜찮아. 사랑의 천사 하트베어가 네 편이야!',
    '오랫동안 연락 못 한 친구에게 스티커 하나 보내보는 건 어때? 💌',
    '오늘의 행운 아이템: 핑크색 펜과 따뜻한 밀크티 🧋',
    '네 마음속에는 이미 누군가를 빛나게 할 사랑이 가득해 ✨'
  ],
  zh: [
    '今天你主动送出的小小问候，会化作大大的心动回到你身边 💗',
    '慢一点也没关系，爱之天使心心熊一直站在你这边！',
    '给许久没联系的好友发一张可爱贴纸怎么样？💌',
    '今日幸运小物：粉色凝胶笔与暖暖的奶茶 🧋',
    '你的心里早已装满了能照亮他人的温暖爱意 ✨'
  ],
  en: [
    'A tiny hello you send today will bloom into a big flutter 💗',
    'Going slow is totally okay — Angel of Love Heartbear is on your side!',
    'How about sending a cute sticker to a friend you miss? 💌',
    'Lucky items today: a pink gel pen and warm milk tea 🧋',
    'Your heart is already full of warmth ready to brighten someone’s day ✨'
  ],
  ja: [
    '今日あなたから送った小さな挨拶が、大きなときめきになって戻ってくるよ 💗',
    '少しゆっくりでも大丈夫。愛の天使ハートベアが味方だよ！',
    'しばらく連絡していない友達にステッカーを送ってみない？💌',
    '今日のラッキーアイテム：ピンクのペンと温かいミルクティー 🧋',
    'あなたの心にはもう誰かを照らす愛がいっぱい詰まっているよ ✨'
  ],
  vi: [
    'Một lời chào nhỏ hôm nay sẽ nở hoa thành niềm rung động lớn 💗',
    'Chậm một chút cũng không sao — Thiên thần tình yêu Heartbear luôn bên bạn!',
    'Thử gửi một sticker dễ thương cho người bạn lâu ngày chưa nhắn nhé? 💌',
    'Vật phẩm may mắn hôm nay: bút gel hồng và trà sữa ấm 🧋',
    'Trái tim bạn đã tràn đầy yêu thương để thắp sáng ngày của ai đó ✨'
  ]
};

// Deterministic stage config generator (30 stages)
export function getStageConfig(stageNum) {
  const s = Math.max(1, Math.min(30, stageNum));
  let typesCount = 3;
  let emptyTrays = 2;
  let mystery = false;
  let locked = false;

  if (s <= 2) { typesCount = 3; emptyTrays = 2; }
  else if (s <= 5) { typesCount = 4; emptyTrays = 2; }
  else if (s <= 8) { typesCount = 5; emptyTrays = 2; mystery = true; }
  else if (s <= 10) { typesCount = 5; emptyTrays = 2; mystery = true; }
  else if (s <= 15) { typesCount = 6; emptyTrays = 2; locked = true; }
  else if (s <= 20) { typesCount = 6; emptyTrays = 2; mystery = true; locked = true; }
  else if (s <= 25) { typesCount = 7; emptyTrays = 2; mystery = true; locked = true; }
  else { typesCount = 8; emptyTrays = 2; mystery = true; locked = true; }

  return {
    stage: s,
    typesCount,
    emptyTrays,
    mystery,
    locked,
    rewardCoins: 25 + s * 3,
    rewardStars: s % 5 === 0 ? 2 : 1,
    chapter: s <= 10 ? 1 : s <= 20 ? 2 : 3
  };
}
