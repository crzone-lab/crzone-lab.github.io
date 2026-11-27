/**
 * Eggpig Food Puzzle - Asset & Game Config
 */

const FRUIT_DATA = {
    'f1': { name: '비빔밥', nutrients: '탄수화물, 식이섬유', benefits: '균형 잡힌 영양소 섭취', tip: '골고루 비벼드세요.', funFact: '한국의 대표적인 비빔 요리입니다.' },
    'f2': { name: '초밥', nutrients: '단백질, 오메가-3', benefits: '깔끔한 맛과 고영양', tip: '와사비 양을 조절하세요.', funFact: '신선한 생선이 핵심입니다.' },
    'f3': { name: '딤섬', nutrients: '탄수화물, 지방', benefits: '다양한 속재료의 풍미', tip: '뜨거우니 주의하세요.', funFact: '한 입 크기의 귀여운 만두입니다.' },
    'f4': { name: '피자', nutrients: '탄수화물, 칼슘', benefits: '치즈의 고소함과 든든함', tip: '토핑을 추가해 보세요.', funFact: '전 세계인이 사랑하는 이탈리아 요리입니다.' },
    'f5': { name: '마카롱', nutrients: '당분, 단백질', benefits: '기분 전환에 최고', tip: '차와 함께 즐겨보세요.', funFact: '프랑스의 대표적인 디저트입니다.' },
    'f6': { name: '버거', nutrients: '단백질, 지방', benefits: '든든한 한 끼 식사', tip: '패티가 두툼할수록 맛있습니다.', funFact: '미국의 대표적인 패스트푸드입니다.' },
    'f7': { name: '스테이크', nutrients: '단백질, 철분', benefits: '근육 형성에 도움', tip: '굽기 정도를 조절하세요.', funFact: '육즙이 가득한 고기 요리입니다.' }
};

const LOCALIZED_FRUIT_DATA = FRUIT_DATA;

function getFruitAssetPath(id) {
    const map = {
        'f1': 'assets/foods/food-001.png',
        'f2': 'assets/foods/food-006.png',
        'f3': 'assets/foods/food-011.png',
        'f4': 'assets/foods/food-016.png',
        'f5': 'assets/foods/food-021.png',
        'f6': 'assets/foods/food-002.png',
        'f7': 'assets/foods/food-003.png'
    };
    return map[id] || 'assets/logo.png';
}

const GLOBAL_STRINGS = {
    'ko': {
        start: '맛집 투어 시작',
        retry: '다시 도전',
        next: '다음 맛집으로',
        mission: '미션',
        score: '점수'
    }
};

const CURRENT_LANG = 'ko';
