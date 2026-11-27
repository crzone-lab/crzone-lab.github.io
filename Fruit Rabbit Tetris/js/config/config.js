/**
 * Fruit Rabbit Tetris - Configuration
 */

const COLS = 8;
const ROWS = 10;

const PIECES = {
    'I': { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: '#FBCFE8', image: 'assets/apple.png' },
    'J': { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: '#FEF08A', image: 'assets/yuzu.png' },
    'L': { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: '#D9F99D', image: 'assets/kiwi.png' },
    'O': { shape: [[1, 1], [1, 1]], color: '#FEF9C3', image: 'assets/strawberry.png' },
    'S': { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: '#BFDBFE', image: 'assets/watermelon.png' },
    'T': { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: '#FDBA74', image: 'assets/hallabong.png' },
    'Z': { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: '#DDD6FE', image: 'assets/grape.png' }
};

const CHARACTER_POOL = [
    // Characters (Stage 1-5)
    'strawberry.png', 'yuzu.png', 'kiwi.png', 'apple.png', 'hallabong.png', 'watermelon.png', 'grape.png',
    'lemon.png', 'orange.png', 'peach.png', 'pear.png', 'pineapple.png', 'melon.png', 'mango.png',
    'avocado.png', 'berry.png', 'cherry.png', 'coconut.png', 'darae.png', 'durian.png', 'fig.png',
    // Fruit-only (Stage 6) - Prefixed with 'fruit '
    'fruit strawberry.png', 'fruit banana.png', 'fruit blueberries.png', 'fruit cerry.png', 'fruit durian.png',
    'fruit fig.png', 'fruit grapefruit.png', 'fruit kiwi.png', 'fruit lemon.png', 'fruit mango.png',
    'fruit orange.png', 'fruit peach.png', 'fruit pear.png', 'fruit watermelon.png', 'fruit-03.png', 'fruit-04.png'
];

const VERSION = "40.3";
const PIECE_TYPES = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

// Helper for color logic
function adjustColor(hex, amt) {
    if (!hex) return '#ffffff';
    let usePound = false;
    if (hex[0] == "#") { hex = hex.slice(1); usePound = true; }
    let num = parseInt(hex, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}

const STAGES = {
    1: { title: "새로운 시작!", desc: "가벼운 워밍업 단계입니다.", speed: 1500, linesRequired: 5 },
    2: { title: "궁극의 퍼즐!", desc: "드래그로 블록을 직접 배치하는 퍼즐 모드!", speed: 1200, isPuzzle: true, gold: true },
    3: { title: "더 많은 보석!", desc: "반짝이는 보석 블록이 더 자주 등장합니다.", speed: 1000, isPuzzle: true },
    4: { title: "마스터의 길", desc: "고득점을 위한 배치를 고민해 보세요!", speed: 900, isPuzzle: true },
    5: { title: "과일 토끼 챔피언", desc: "당신은 이미 테트리스 전문가입니다!", speed: 800, isPuzzle: true },
    6: { title: "과일 파티!", desc: "배경 속 과일들과 토끼를 매칭해보세요!", speed: 700, isPuzzle: true, gold: true },
    7: { title: "전설의 과일 토끼", desc: "이제부터는 무한 경쟁 모드입니다!", speed: 600, isPuzzle: true }
};
