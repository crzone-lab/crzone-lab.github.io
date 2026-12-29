// Game Data: Stationery Items (SVG), 30 Stages, Shop Zones, Customer Stories, 18 Stickers, 24 Emotes, Fortunes

export const STATIONERY_ITEMS = [
  {
    id: 'pen',
    color: '#F278A8',
    bg: '#FFE4F0',
    label: { ko: '핑크 젤펜', zh: '粉色凝胶笔', en: 'Pink Gel Pen' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="24" y="12" width="16" height="36" rx="7" fill="#F278A8"/><polygon points="26,48 38,48 32,59" fill="#FFF7EE"/><path d="M32 6 C29 2,22 4,24 9 C26 13,32 16,32 16 C32 16,38 13,40 9 C42 4,35 2,32 6 Z" fill="#FF4D94"/><line x1="29" y1="22" x2="29" y2="38" stroke="#FFFFFF" stroke-width="2.6"/></g></svg>`
  },
  {
    id: 'tape',
    color: '#A998D9',
    bg: '#EFE9FF',
    label: { ko: '라벤더 테이프', zh: '薰衣草胶带', en: 'Lavender Tape' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="34" r="20" fill="#B5A4E8"/><circle cx="30" cy="34" r="9" fill="#FFF5F8"/><path d="M44 20 L58 20 L55 26 L58 32 L48 32" fill="#D4C7FF"/><path d="M30 22 C28 19,24 20,25 23 C26 25,30 27,30 27 C30 27,34 25,35 23 C36 20,32 19,30 22 Z" fill="#FFFFFF" stroke="none"/></g></svg>`
  },
  {
    id: 'letter',
    color: '#F5B841',
    bg: '#FFF6D8',
    label: { ko: '크림 편지지', zh: '奶油情书', en: 'Cream Letter' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="16" width="48" height="34" rx="7" fill="#FFE082"/><path d="M10 19 L32 36 L54 19" fill="none"/><path d="M32 31 C30 28,25 29,26 33 C27 36,32 39,32 39 C32 39,37 36,38 33 C39 29,34 28,32 31 Z" fill="#F278A8"/></g></svg>`
  },
  {
    id: 'stamp',
    color: '#5BB6F5',
    bg: '#E1F3FF',
    label: { ko: '하트 도장', zh: '爱心印章', en: 'Heart Stamp' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="18" r="10" fill="#7CC4FA"/><path d="M25 27 L39 27 L43 42 L21 42 Z" fill="#A6DAFF"/><rect x="13" y="42" width="38" height="10" rx="4" fill="#5BB6F5"/><rect x="17" y="52" width="30" height="5" rx="2" fill="#F278A8"/></g></svg>`
  },
  {
    id: 'eraser',
    color: '#4CD4A0',
    bg: '#DFFAF0',
    label: { ko: '민트 지우개', zh: '薄荷橡皮', en: 'Mint Eraser' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="15" y="10" width="34" height="44" rx="8" fill="#FFFFFF"/><rect x="15" y="25" width="34" height="29" rx="6" fill="#6EE7B7"/><path d="M32 34 C30 31,25 32,26 36 C27 39,32 42,32 42 C32 42,37 39,38 36 C39 32,34 31,32 34 Z" fill="#FFFFFF"/></g></svg>`
  },
  {
    id: 'marker',
    color: '#FB923C',
    bg: '#FFEDD5',
    label: { ko: '피치 형광펜', zh: '蜜桃荧光笔', en: 'Peach Marker' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="18" width="28" height="36" rx="8" fill="#FDBA74"/><rect x="23" y="8" width="18" height="10" rx="3" fill="#FB923C"/><rect x="22" y="26" width="20" height="16" rx="4" fill="#FFF7EE"/><circle cx="32" cy="34" r="4" fill="#FB923C"/></g></svg>`
  },
  {
    id: 'sticker',
    color: '#F472B6',
    bg: '#FCE7F3',
    label: { ko: '딸기 스티커', zh: '草莓贴纸', en: 'Berry Sticker' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M32 14 C25 6,10 11,12 24 C14 38,32 52,32 52 C32 52,50 38,52 24 C54 11,39 6,32 14 Z" fill="#FF8DC7"/><circle cx="24" cy="24" r="2.5" fill="#FFFFFF" stroke="none"/><circle cx="38" cy="28" r="2.5" fill="#FFFFFF" stroke="none"/><circle cx="31" cy="38" r="2.5" fill="#FFFFFF" stroke="none"/></g></svg>`
  },
  {
    id: 'clip',
    color: '#94A3B8',
    bg: '#F1F5F9',
    label: { ko: '진주 클립', zh: '珍珠爱心夹', en: 'Pearl Clip' },
    svg: `<svg viewBox="0 0 64 64" width="100%" height="100%"><g stroke="#2B1B24" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 26 V45 C22 52, 42 52, 42 45 V18 C42 11, 26 11, 26 18 V41 C26 45, 36 45, 36 41 V24" fill="none" stroke="#64748B" stroke-width="5"/><circle cx="32" cy="17" r="8" fill="#F8FAFC"/><circle cx="30" cy="15" r="2.2" fill="#F278A8" stroke="none"/></g></svg>`
  }
];

export const EMO_LIST = [
  { id: 'love1', file: './assets/emo/love1.png', label: '하트 뿜뿜' },
  { id: 'mail', file: './assets/emo/mail.png', label: '러브레터' },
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
  { id: 'love6two', file: './assets/emo/love6two.png', label: '커플 하트' },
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

export const STICKER_SETS = [
  {
    id: 'set_daily',
    title: { ko: '하트베어의 하루', zh: '心心熊的一天', en: "Heartbear's Day" },
    stickers: ['love1', 'mail', 'good', 'music', 'sleepy', 'swing']
  },
  {
    id: 'set_stationery',
    title: { ko: '러브레터 선물 세트', zh: '情书礼物套装', en: 'Love Letter Gifts' },
    stickers: ['gift', 'gift2', 'flower', 'rose', 'candy', 'bday']
  },
  {
    id: 'set_friends',
    title: { ko: '사랑과 우정의 순간', zh: '爱与友情瞬间', en: 'Love & Friendship' },
    stickers: ['love2', 'love5', 'love6', 'doll', 'embar', 'travel']
  }
];

export const JOURNAL_BGS = [
  { id: 'bg01', file: './assets/bg/bg01_clean.jpg', name: { ko: '하트 정원', zh: '爱心花园', en: 'Heart Garden' } },
  { id: 'bg02', file: './assets/bg/bg02_clean.jpg', name: { ko: '파스텔 구름', zh: '粉彩云朵', en: 'Pastel Cloud' } },
  { id: 'bg03', file: './assets/bg/bg03_clean.jpg', name: { ko: '러브 스카이', zh: '恋爱天空', en: 'Love Sky' } },
  { id: 'bg04', file: './assets/bg/bg04_clean.jpg', name: { ko: '스위트 핑크', zh: '甜蜜粉红', en: 'Sweet Pink' } }
];

export const SHOP_ZONES = [
  { id: 'shelf', cost: 2, icon: '🎀', name: { ko: '문구 진열대', zh: '文具展示架', en: 'Stationery Shelf' } },
  { id: 'counter', cost: 3, icon: '🎁', name: { ko: '선물 포장 카운터', zh: '礼品包装台', en: 'Gift Wrap Counter' } },
  { id: 'desk', cost: 4, icon: '✍️', name: { ko: '러브레터 책상', zh: '情书书写桌', en: 'Love Letter Desk' } },
  { id: 'mailbox', cost: 5, icon: '📮', name: { ko: '하트 우체통', zh: '爱心邮筒', en: 'Heart Mailbox' } },
  { id: 'window', cost: 6, icon: '✨', name: { ko: '별빛 창가 & 깃털', zh: '星光窗台与羽翼', en: 'Starlight Window' } }
];

export const CHAPTERS = [
  {
    id: 1,
    range: [1, 10],
    customer: { ko: '짝사랑 여고생 수아', zh: '暗恋中的高中生秀雅', en: 'High-schooler Sua' },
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
      ]
    }
  },
  {
    id: 2,
    range: [11, 20],
    customer: { ko: '절친과 다툰 대학생 민지', zh: '和闺蜜吵架的大学生敏智', en: 'College student Minji' },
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
      ]
    }
  },
  {
    id: 3,
    range: [21, 30],
    customer: { ko: '혼자 서울 온 신입 하은', zh: '独自打拼的新人荷恩', en: 'New grad Haeun' },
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
    '네 마음속에는 이미 누군가를 빛나게 할 사랑이 가득해 ✨',
    '작은 실수도 웃어넘기면 예쁜 추억 페이지가 될 거야 📔',
    '오늘 저녁, 기분 좋은 소식이 우체통에 도착할 예감! 📮'
  ],
  zh: [
    '今天你主动送出的小小问候，会化作大大的心动回到你身边 💗',
    '慢一点也没关系，爱之天使心心熊一直站在你这边！',
    '给许久没联系的好友发一张可爱贴纸怎么样？💌',
    '今日幸运小物：粉色凝胶笔与暖暖的奶茶 🧋',
    '你的心里早已装满了能照亮他人的温暖爱意 ✨',
    '把小失误笑着翻篇，它就会成为手账里可爱的一页 📔',
    '今晚感觉会有好消息飞进你的爱心邮筒哦！📮'
  ],
  en: [
    'A tiny hello you send today will bloom into a big flutter 💗',
    'Going slow is totally okay — Angel of Love Heartbear is on your side!',
    'How about sending a cute sticker to a friend you miss? 💌',
    'Lucky items today: a pink gel pen and warm milk tea 🧋',
    'Your heart is already full of warmth ready to brighten someone’s day ✨',
    'Laugh off small slip-ups — they make the cutest journal pages 📔',
    'Good news is fluttering toward your heart mailbox tonight! 📮'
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
