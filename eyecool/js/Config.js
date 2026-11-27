/**
 * EYECOOL Configuration (v117.3 Case Match)
 * 사용자 요청: 그림 안 나오는 토끼(대소문자 불일치) 전수 교정
 */
window.EYE_CONFIG = {
    VERSION: 'v400 Immersive Peak',

    // 그리드 설정 (11열 5행: 715x325, 65px 정사각형)
    GRID: {
        COLS: 12,
        ROWS: 5,
        ITEM_SIZE_PERCENT: 100,
    },

    LAYERS: [
        { id: 0, count: 30, pathLen: 30, name: 'Outer' }, // (12+5-2)*2 = 30
        { id: 1, count: 22, pathLen: 22, name: 'Inner' }, // (10+3-2)*2 = 22
        { id: 2, count: 8, pathLen: 14, name: 'Middle' }  // 중앙 8개 (8x1 logic: (9-2)*2=14)
    ],

    MOTION: {
        BASE_SPEED: 0.007,
        MID_ROW_DRIFT: 1.4,
        PULSE_DURATION: 3000,
        PULSE_ITERATIONS: 3,
        PULSE_SCALE: 2.5,
        PULSE_INTERVAL: 4000
    },

    // [v117.3] 모든 과일 토끼 대소문자 매칭 (그림 유실 방지)
    RABBIT_NAMES: {
        'apple': '사과토끼', 'avocado': '아보카도토끼', 'banana': '바나나토끼', 'berry': '베리토끼',
        'blueberries': '블루베리토끼', 'cherry': '체리토끼', 'coconut': '코코넛토끼', 'darae': '다래토끼',
        'dragon_fruit': '용과토끼', 'durian': '두리안토끼', 'fig': '무화과토끼', 'gold kiwi': '골드키위토끼',
        'grape': '포도토끼', 'grapefruit': '자몽토끼', 'guava': '구아바토끼', 'Hallabong': '한라봉토끼',
        'jackfruit': '잭푸르트토끼', 'jujube': '대추토끼', 'kiwi': '키위토끼', 'Longan': '용안토끼',
        'Loquat': '비파토끼', 'Lychee': '리치토끼', 'Mangosteen': '망고스틴토끼', 'mango': '망고토끼',
        'melon': '메론토끼', 'Odi': '오디토끼', 'olive': '올리브토끼', 'orange': '오렌지토끼',
        'papaya': '파파야토끼', 'Passion_fruit': '패션후르츠토끼', 'peach': '복숭아토끼', 'pear': '배토끼',
        'Persimmon': '감토끼', 'pineapple': '파인애플토끼', 'pomegranate': '석류토끼', 'pomero': '포메로토끼',
        'Rambutan': '람부탄토끼', 'Sapodilla': '사포딜라토끼', 'Schisandra': '오미자토끼', 'snake fruit': '스네이크토끼',
        'strawberry': '딸기토끼', 'Sugar_Apple': '슈가애플토끼', 'sweetie': '스위티토끼', 'tomoto': '토마토토끼',
        'watermelon': '수박토끼', 'wax apple': '왁스애플토끼', 'yuzu': '유자토끼'
    },

    ASSETS: [
        'apple', 'avocado', 'banana', 'berry', 'blueberries', 'cherry', 'coconut', 'darae',
        'dragon_fruit', 'durian', 'fig', 'gold kiwi', 'grape', 'grapefruit', 'guava', 'Hallabong',
        'jackfruit', 'jujube', 'kiwi', 'Longan', 'Loquat', 'Lychee', 'Mangosteen', 'mango',
        'melon', 'Odi', 'olive', 'orange', 'papaya', 'Passion_fruit', 'peach', 'pear',
        'Persimmon', 'pineapple', 'pomegranate', 'pomero', 'Rambutan', 'Sapodilla', 'Schisandra', 'snake fruit',
        'strawberry', 'Sugar_Apple', 'sweetie', 'tomoto', 'watermelon', 'wax apple', 'yuzu'
    ]
};
