/**
 * FRUITRABBIT TOKTOK - Game Configuration & Data
 */

const FRUIT_TOK_DATA = {
    'apple': { name: '사과', nutrients: '비타민 C, 섬유질', benefits: '심장 건강, 소화 보조', tip: '아침 사과는 보약!', fact: '장 건강에 탁월' },
    'avocado': { name: '아보카도', nutrients: '불포화지방산, K', benefits: '뇌 건강, 심혈관', tip: '든든한 한 끼!', fact: '숲의 버터' },
    'banana': { name: '바나나', nutrients: '칼륨, 당질', benefits: '에너지 충전', tip: '운동 전 필수!', fact: '스트레스 해소' },
    'blueberries': { name: '블루베리', nutrients: '안토시아닌', benefits: '눈 건강, 항산화', tip: '피로한 눈에 최고!', fact: '치매 예방 도움' },
    'strawberry': { name: '딸기', nutrients: '비타민 C', benefits: '피부 미용, 면역력', tip: '달콤한 비타민!', fact: '감기 예방' },
    'watermelon': { name: '수박', nutrients: '수분, 리코펜', benefits: '갈증 해소, 부종 예거', tip: '여름의 상쾌함!', fact: '해독 효과' },
    'kiwi': { name: '키위', nutrients: '비타민 C, 액티니딘', benefits: '소화, 피로 회복', tip: '변비에 특효약!', fact: '단백질 분해' },
    'mango': { name: '망고', nutrients: '비타민 A, C', benefits: '시력 보호, 면역', tip: '달콤한 충전!', fact: '야맹증 예방' },
    'orange': { name: '오렌지', nutrients: '비타민 C', benefits: '활력 증진, 콜레스테롤', tip: '기분 전환!', fact: '성인병 예방' },
    'grape': { name: '포도', nutrients: '레스베라트롤', benefits: '심장 건강, 항산화', tip: '씨까지 쏙!', fact: '피로 회복' },
    'pineapple': { name: '파인애플', nutrients: '브로멜린', benefits: '단백질 소화', tip: '고기 먹은 뒤 최고!', fact: '염증 완화' },
    'peach': { name: '복숭아', nutrients: '구연산', benefits: '니코틴 배출, 피부', tip: '여름의 별미!', fact: '기관지 보호' },
    'melon': { name: '멜론', nutrients: '칼륨', benefits: '나트륨 배출, 부기', tip: '달콤한 수분!', fact: '혈압 조절' },
    'grapefruit': { name: '자몽', nutrients: '나린진', benefits: '다이어트, 해독', tip: '쌉싸름한 매력!', fact: '대사 증진' },
    'yuzu': { name: '유자', nutrients: '비타민 C', benefits: '감기 예방, 활력', tip: '겨울의 따뜻함!', fact: '피부 재생' },
    'cherry': { name: '체리', nutrients: '멜라토닌', benefits: '불면증 예방', tip: '숙면을 위해!', fact: '항염증 효과' },
    'pear': { name: '배', nutrients: '루테올린', benefits: '기관지 건강', tip: '목이 아플 때!', fact: '가래 해소' },
    'pomegranate': { name: '석류', nutrients: '에스트로겐', benefits: '여성 건강', tip: '여왕의 과일!', fact: '탄력 미용' },
    'tomoto': { name: '토마토', nutrients: '리코펜', benefits: '전립선 건강', tip: '슈퍼 푸드!', fact: '노화 방지' },
    'fig': { name: '무화과', nutrients: '피신', benefits: '단백질 소화', tip: '고유의 달콤함!', fact: '장 청소' },
    'Persimmon': { name: '감', nutrients: '탄닌', benefits: '숙취 해소', tip: '겨울엔 홍시!', fact: '비타민 폭탄' }
};

const TOKTOK_TIPS = [
    { f: 'kiwi', t: '변비에는 키위를 먹어봐!' },
    { f: 'apple', t: '아침 사과는 보약! 장 건강에 좋아.' },
    { f: 'banana', t: '에너지가 필요할 땐 바나나가 최고!' },
    { f: 'blueberries', t: '눈이 침침할 땐 블루베리를 먹어봐.' },
    { f: 'strawberry', t: '비타민C 가득! 피부 미용엔 딸기야.' },
    { f: 'pomegranate', t: '여성 건강과 혈관엔 석류가 좋아.' },
    { f: 'watermelon', t: '갈증 해소와 부종 제거엔 수박이 최고!' },
    { f: 'mango', t: '면역력 강화와 시력 보호엔 망고를 추천해.' },
    { f: 'orange', t: '피곤할 땐 오렌지로 비타민C를 충전해!' },
    { f: 'avocado', t: '뇌 건강과 든든한 한 끼엔 아보카도야.' },
    { f: 'grape', t: '피로 회복과 심장 건강엔 포도가 좋아.' },
    { f: 'pineapple', t: '소화가 안 될 땐 파인애플을 먹어봐.' },
    { f: 'peach', t: '니코틴 배출과 피부 건강엔 복숭아야.' },
    { f: 'melon', t: '칼륨 가득! 나트륨 배출엔 멜론이 좋아.' },
    { f: 'grapefruit', t: '다이어트와 해독엔 자몽을 먹어봐.' },
    { f: 'yuzu', t: '피로 회복과 감기 예방엔 유자가 딱이야.' },
    { f: 'cherry', t: '불면증 예방과 항염증엔 체리를 추천해.' },
    { f: 'pear', t: '기관지가 안 좋을 땐 배가 최고야.' },
    { f: 'pomegranate', t: '갱년기 증상 완화엔 석류가 좋아.' },
    { f: 'tomoto', t: '혈압 조절과 전립선 건강엔 토마토야.' },
    { f: 'kiwi', t: '단백질 소화를 돕고 싶을 땐 키위를 먹어.' },
    { f: 'banana', t: '스트레스 해소와 숙면엔 바나나가 좋아.' },
    { f: 'apple', t: '심장 병 예방엔 매일 사과 한 알!' },
    { f: 'blueberries', t: '기억력 향상엔 블루베리를 자주 먹어.' },
    { f: 'strawberry', t: '감기 초기 증상엔 딸기로 비타민 보충!' },
    { f: 'watermelon', t: '운동 후 근육통 완화엔 수박이 좋아.' },
    { f: 'mango', t: '소화 불량엔 망고의 효소가 도움을 줘.' },
    { f: 'yuzu', t: '입맛이 없을 땐 상큼한 유자를 먹어봐.' },
    { f: 'fig', t: '변비와 소화 불량엔 무화과를 추천해.' },
    { f: 'pomegranate', t: '피부를 탄력 있게 만들고 싶으면 석류!' },
    { f: 'avocado', t: '암 예방과 심혈관 건강엔 아보카도.' },
    { f: 'grape', t: '노화 방지와 면역력엔 포도 씨까지 쏙!' },
    { f: 'Persimmon', t: '숙취 해소와 비타민 충전엔 감이 최고.' }
];

const STAGE_TARGET_STEP = 3500;
const INITIAL_HEALTH = 100;
const GRID_ROWS = 9;
const GRID_COLS = 5;
const ALL_FRUITS = [
    'apple', 'avocado', 'banana', 'blueberries', 'coconut', 'dragon fruit',
    'durian', 'grape', 'grapefruit', 'guava', 'jackfruit', 'kiwi', 'Lychee',
    'mango', 'Mangosteen', 'melon', 'olive', 'orange', 'papaya',
    'Passion fruit', 'peach', 'pineapple', 'pomegranate', 'Rambutan',
    'strawberry', 'Sugar Apple', 'watermelon', 'cherry', 'pear',
    'Persimmon', 'fig', 'gold kiwi', 'yuzu'
];

const SPAWN_CHANCE_BASE = 0.005;
const SPAWN_CHANCE_STAGE_MULT = 0.001;
const LIFETIME_BASE = 6000;
const LIFETIME_STAGE_SUB = 200;
const LIFETIME_MIN = 3500;
