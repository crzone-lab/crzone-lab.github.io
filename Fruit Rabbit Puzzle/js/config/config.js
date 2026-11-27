/**
 * Fruit Rabbit Match Puzzle - Configuration & Data (V1.8.33)
 */

const LOCALIZED_FRUIT_DATA = {
    strawberry: { 
        ko: { name: "딸기 토끼", nutrients: "비타민 C", benefits: "피부 미용", funFact: "씨가 겉에 있어요.", tip: "씻어서 바로 드세요." }, 
        en: { name: "Strawberry", nutrients: "Vitamin C", benefits: "Skin Health", funFact: "Seeds are on the outside.", tip: "Eat fresh." } 
    },
    watermelon: { 
        ko: { name: "수박 토끼", nutrients: "수분", benefits: "수분 보충", funFact: "92%가 물이에요.", tip: "차갑게 드세요." }, 
        en: { name: "Watermelon", nutrients: "Hydration", benefits: "Stay Hydrated", funFact: "92% water.", tip: "Eat chilled." } 
    },
    kiwi: { 
        ko: { name: "키위 토끼", nutrients: "비타민 C", benefits: "소화 도움", funFact: "오렌지보다 비타민이 많아요.", tip: "후숙해서 드세요." }, 
        en: { name: "Kiwi", nutrients: "Vitamin C", benefits: "Digestion", funFact: "More Vitamin C than oranges.", tip: "Ripen before eating." } 
    },
    orange: { 
        ko: { name: "오렌지 토끼", nutrients: "비타민 C", benefits: "피로 회복", funFact: "색상 이름이 과일에서 왔어요.", tip: "껍질이 얇은 게 맛있어요." }, 
        en: { name: "Orange", nutrients: "Vitamin C", benefits: "Energy", funFact: "Named after the fruit.", tip: "Thin skin is juicier." } 
    },
    mango: { 
        ko: { name: "망고 토끼", nutrients: "비타민 A", benefits: "눈 건강", funFact: "사랑의 상징이에요.", tip: "검은 점이 생기면 달아요." }, 
        en: { name: "Mango", nutrients: "Vitamin A", benefits: "Eye Health", funFact: "Symbol of love.", tip: "Sweet with black spots." } 
    },
    grape: { 
        ko: { name: "포도 토끼", nutrients: "안토시아닌", benefits: "항산화", funFact: "껍질의 하얀 가루는 당분이에요.", tip: "껍질째 드셔도 좋아요." }, 
        en: { name: "Grape", nutrients: "Antioxidants", benefits: "Heart Health", funFact: "White bloom is sugar.", tip: "Eat the skin." } 
    },
    apple: { 
        ko: { name: "사과 토끼", nutrients: "식이섬유", benefits: "소화 개선", funFact: "물에 떠요!", tip: "껍질째 먹는 게 좋아요." }, 
        en: { name: "Apple", nutrients: "Fiber", benefits: "Better Digestion", funFact: "Floats in water!", tip: "Better with skin." } 
    }
};

var GLOBAL_STRINGS = {
    ko: {
        score: '점수', level: '레벨', totalScore: '누적 점수', target: '목표',
        login: '로그인', guest: '게스트', enterName: '이름을 입력하세요',
        retry: '다시 도전', next: '다음 단계', gameClear: '레벨 클리어!',
        rank: '랭킹', settings: '설정', close: '닫기',
        vibrate: '진동', sound: '소리', toastName: '이름을 입력해주세요',
        nutrients: '주요 영양소', benefits: '건강 효능', funFact: '재미있는 사실', tip: '꿀팁',
        reset: '초기화', logout: '로그아웃'
    },
    en: {
        score: 'SCORE', level: 'LEVEL', totalScore: 'TOTAL', target: 'GOAL',
        login: 'LOGIN', guest: 'GUEST', enterName: 'Enter your name',
        retry: 'RETRY', next: 'NEXT LEVEL', gameClear: 'STAGE CLEAR!',
        rank: 'RANKING', settings: 'SETTINGS', close: 'CLOSE',
        vibrate: 'VIBRATE', sound: 'SOUND', toastName: 'PLEASE ENTER NAME',
        nutrients: 'Nutrients', benefits: 'Benefits', funFact: 'Fun Fact', tip: 'Tip',
        reset: 'RESET', logout: 'LOGOUT'
    }
};

var CURRENT_LANG = 'ko';
var FRUIT_DATA = {};

function applyLanguage() {
    try {
        var userLang = navigator.language || navigator.userLanguage;
        CURRENT_LANG = (userLang && userLang.toLowerCase().indexOf('ko') !== -1) ? 'ko' : 'en';
    } catch(e) { CURRENT_LANG = 'ko'; }

    FRUIT_DATA = {};
    for (var fruit in LOCALIZED_FRUIT_DATA) {
        var d = LOCALIZED_FRUIT_DATA[fruit];
        var langData = d[CURRENT_LANG] || d['en'];
        FRUIT_DATA[fruit] = {
            name: langData.name,
            nutrients: langData.nutrients,
            benefits: langData.benefits,
            funFact: langData.funFact,
            tip: langData.tip,
            rabbit: fruit + '.png'
        };
    }
}

function getFruitAssetPath(fruitKey) {
    return 'assets/' + fruitKey + '.png';
}

applyLanguage();
