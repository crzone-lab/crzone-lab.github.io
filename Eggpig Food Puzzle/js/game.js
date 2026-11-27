/**
 * Eggpig Food Puzzle - v13.8.2 MASTER (Rebuilt from Narose Garden Logic)
 * 📐 Design: Eggpig Pink/Beige Theme
 * 🏗️ Stability: High-Performance Engine with v13.8.2g Final Fixes
 */

// --- 1. CONFIGURATION & STATE ---
const ROWS = 7;
const COLS = 6;
const grid = [];
const cellEls = [];
const boardPieces = [];
const MAX_GAUGE = 100;

let selectedCell = null;
let isAnimating = false;
let score = 0;
let level = 1;
let targetScore = 1500;
let magicUses = 3;
let hourglassUses = 3;
let isSoundOn = true;
let isVibrateOn = true;
let heartGauge = 0;

// --- 2. ASSET MANAGEMENT ---
let ALL_FOODS = [];
let ALL_PIGS = [];
let currentPieceSet = [];

function initAssetPools() {
    // Total 46 verified global food items correctly mapped
    const SAFE_FOOD_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 40, 41, 42, 43, 44, 45, 46, 82, 83, 84, 85, 86, 87, 88, 89, 91];
    const GRID_FOODS = [
        'grid-05-1', 'grid-05-2', 'grid-05-3', 'grid-05-4', 'grid-05-5', 'grid-05-6', 'grid-05-7', 'grid-05-8', 'grid-05-9', 'grid-05-10', 'grid-05-11',
        'grid-06-1', 'grid-06-2', 'grid-06-3', 'grid-06-4', 'grid-06-5', 'grid-06-6', 'grid-06-7', 'grid-06-8', 'grid-06-9'
    ];
    
    ALL_FOODS = [];
    SAFE_FOOD_NUMS.forEach(i => {
        const num = i.toString().padStart(3, '0');
        ALL_FOODS.push({ id: i, image: `assets/foods/food-${num}.png` });
    });

    GRID_FOODS.forEach(id => {
        ALL_FOODS.push({ id: id, image: `assets/foods/${id}.png` });
    });

    ALL_PIGS = [];
    for (let i = 1; i <= 30; i++) {
        const num = i.toString().padStart(2, '0');
        ALL_PIGS.push({ id: `pig-${num}`, image: `assets/pig-${num}.png` });
    }
    
    // Shuffle
    ALL_FOODS.sort(() => Math.random() - 0.5);
    ALL_PIGS.sort(() => Math.random() - 0.5);
}
initAssetPools();

const FOOD_INFO = {
    'food-001.png': { name: '전주 비빔밥', desc: '신선한 나물과 고추장, 육회가 어우러져 시각과 미각을 모두 사로잡는 한국의 대표 건강식.' },
    'food-002.png': { name: '클래식 치즈버거', desc: '육즙이 가득한 소고기 패티와 고소한 체다 치즈, 신선한 야채가 어우러진 정통 아메리칸 스타일 버거.' },
    'food-003.png': { name: '프리미엄 채끝 스테이크', desc: '최상급 소고기를 고온에서 빠르게 구워 육즙을 보존하고 허브 버터로 풍미를 더한 미식의 정점.' },
    'food-004.png': { name: '봉골레 파스타', desc: '신선한 조개와 올리브 오일, 화이트 와인이 만나 바다의 향을 가득 품은 깔끔한 파스타.' },
    'food-005.png': { name: '타코 알 파스토르', desc: '향신료로 양념한 돼지고기를 꼬챙이에 구워 옥수수또르띠야에 싸 먹는 멕시코의 길거리 미식.' },
    'food-006.png': { name: '특선 모듬 초밥', desc: '산지 직송 어패류를 장인의 손길로 빚어내어 생선 본연의 맛을 극대화한 일본 정통 스시 플래터.' },
    'food-007.png': { name: '라멘', desc: '진한 돈골 육수에 차슈와 반숙란을 얹어 깊은 풍미와 쫄깃한 면발을 즐길 수 있는 일본의 면 요리.' },
    'food-008.png': { name: '딸기 생크림 케이크', desc: '부드러운 시트 사이에 신선한 딸기와 달콤한 생크림을 듬뿍 넣어 입안에서 사르르 녹는 프리미엄 디저트.' },
    'food-009.png': { name: '정통 까르보나라', desc: '생크림 없이 달걀노른자와 치즈, 관찰레만으로 맛을 내 고소하고 진한 이탈리아 현지의 맛.' },
    'food-010.png': { name: '북경 오리', desc: '바삭하게 구워진 껍질과 촉촉한 속살을 밀전병에 싸서 해선장 소스와 곁들여 먹는 중국 황실 요리.' },
    'food-011.png': { name: '하가우 딤섬', desc: '탱글탱글한 새우 살이 얇고 투명한 만두피 비쳐 보이는 홍콩 디저트 요리의 정수.' },
    'food-012.png': { name: '똠얌꿍', desc: '매콤, 새콤, 달콤함이 공존하는 태국의 대표적인 국물 요리로 세계 3대 스프 중 하나로 손꼽힙니다.' },
    'food-013.png': { name: '빠에야', desc: '신선한 해산물과 사프란의 향이 어우러진 스페인 발렌시아 지방의 정통 쌀 요리이자 축제의 음식.' },
    'food-014.png': { name: '에스카르고', desc: '허브 가득한 갈릭 버터와 함께 구워낸 고소하고 쫄깃한 식감의 프랑스 정통 달팽이 요리.' },
    'food-015.png': { name: '피시 앤 칩스', desc: '겉바속촉하게 튀긴 대구살과 바삭한 감자튀김을 몰트 비네거와 곁들여 먹는 영국의 소울 푸드.' },
    'food-016.png': { name: '피자 마르게리타', desc: '토마토, 모짜렐라, 바질만으로 이탈리아 국기의 색을 나타낸 가장 순수하고 정통적인 피자.' },
    'food-017.png': { name: '코띠끄 치킨', desc: '인도 정통 탄두리 오븐에서 구워내어 향신료의 깊은 맛과 훈연 향이 가동된 매콤한 닭요리.' },
    'food-018.png': { name: '바클라바', desc: '얇은 페이스트리 겹겹이 견과류와 꿀 시럽을 넣어 만든 중동 지역의 환상적이고 달콤한 디저트.' },
    'food-019.png': { name: '김치찌개', desc: '잘 익은 김치와 두부, 돼지고기를 듬뿍 넣어 끓여낸 한국인의 소울 푸드이자 밥도둑.' },
    'food-020.png': { name: '떡볶이', desc: '매콤달콤한 고추장 소스에 쫄깃한 쌀떡과 어묵이 어우러진 한국 최고의 길거리 간식.' },
    'food-021.png': { name: '피스타치오 마카롱', desc: '바삭한 꼬끄 속에 고소한 피스타치오 크림을 가득 채워 기분 좋은 달콤함을 선사하는 파리풍 디저트.' },
    'food-022.png': { name: '팟타이', desc: '숙주, 새우, 달걀을 타마린드 소스와 함께 볶아낸 태국의 가장 인기 있는 쌀국수 볶음 요리.' },
    'food-023.png': { name: '타이 그린커리', desc: '코코넛 밀크의 고소함과 그린 커리 페이스트의 매콤함이 어우러진 이국적인 태국식 커리.' },
    'food-024.png': { name: '포 부 응 (쌀국수)', desc: '소고기 육수에 쌀국수 면과 고수, 라임을 곁들여 먹는 베트남의 영혼을 담은 따뜻한 한 그릇.' },
    'food-025.png': { name: '사테', desc: '대나무 꼬치에 고기를 끼워 숯불에 굽고 땅콩 소스에 찍어 먹는 동남아시아의 매력적인 꼬치 요리.' },
    'food-026.png': { name: '나시레막', desc: '코코넛 밀크로 지은 밥에 멸치 튀김, 땅콩, 삶은 계란, 삼발 소스를 곁들인 말레이시아 국민 조식.' },
    'food-027.png': { name: '락사', desc: '매콤한 코코넛 국물에 쌀국수와 해산물이 어우러진 싱가포르와 말레이시아의 대표 면 요리.' },
    'food-028.png': { name: '하이난 치킨라이스', desc: '부드럽게 삶은 닭고기와 그 육수로 지은 향긋한 밥을 소스에 찍어 먹는 동남아시아의 별미.' },
    'food-029.png': { name: '타코야끼', desc: '반죽 안에 문어를 넣어 동그랗게 구운 후 가쓰오부시와 소스를 뿌려 먹는 일본 오사카의 명물.' },
    'food-040.png': { name: '샤와르마', desc: '고기를 꼬챙이에 끼워 굽고 얇은 빵에 야채와 소스를 함께 싸 먹는 중동의 정통 샌드위치.' },
    'food-041.png': { name: '케밥', desc: '다양한 고기와 채소를 그릴에 구워 즐기는 터키의 대표적인 요리이자 세계적인 미식.' },
    'food-042.png': { name: '피에로기', desc: '고기, 감자, 치즈 등으로 속을 채워 삶거나 구워 먹는 폴란드의 정통 만두 요리.' },
    'food-043.png': { name: '보르시', desc: '비트의 붉은 색이 특징인 우크라이나의 전통 수프로 사워크림을 곁들여 먹는 따뜻한 보양식.' },
    'food-044.png': { name: '무사카', desc: '가지와 감자, 다진 고기를 층층이 쌓고 화이트 소스를 올려 오븐에 구운 그리스의 가정식 요리.' },
    'food-045.png': { name: '수블라키', desc: '고기를 작게 썰어 꼬치에 끼워 구운 후 피타 빵과 함께 즐기는 그리스의 인기 길거리 음식.' },
    'food-046.png': { name: '라따뚜이', desc: '가지, 호박, 피망 등 다양한 채소를 토마토 소스와 함께 뭉근하게 익힌 프랑스 남부의 요리.' },
    'food-021.png': { name: '아몬드 크로와상', desc: '고소한 아몬드 크림과 바삭한 슬라이스가 듬뿍 올라간 프랑스산 버터 향이 풍부한 페이스트리.' },
    'food-022.png': { name: '슈니첼', desc: '얇게 두드린 고기를 빵가루에 입혀 바삭하게 튀겨낸 오스트리아와 독일의 국민 음식 중 하나.' },
    'food-023.png': { name: '라자냐', desc: '넓적한 파스타 면 사이에 라구 소스와 베샤멜 소스, 치즈를 겹겹이 쌓아 오븐에 구운 이탈리아 가정식.' },
    'food-024.png': { name: '무사카', desc: '가지와 고기, 감자를 층층이 쌓고 크리미한 베샤멜 소스를 덮어 구운 그리스의 정통 오븐 요리.' },
    'food-025.png': { name: '나시 고렝', desc: '달콤 짭짤한 소스로 볶아낸 인도네시아식 볶음밥으로 계란 프라이와 사테를 곁들여 먹는 별미.' },
    'food-026.png': { name: '가스파초', desc: '토마토, 피망, 오이 등을 차갑게 갈아 만든 스페인의 신선한 여름 보양 스프.' },
    'food-027.png': { name: '푸틴', desc: '감자튀김 위에 치즈 커드와 뜨거운 그레이비 소스를 듬뿍 얹어 먹는 캐나다의 대표적인 간식.' },
    'food-028.png': { name: '피오르 라떼', desc: '이탈리아의 상쾌한 우유 맛을 그대로 살린 젤라또로 순수하고 깨끗한 풍미가 특징입니다.' },
    'food-029.png': { name: '샤브샤브', desc: '살짝 데친 얇은 고기와 신선한 야채를 폰즈 소스에 찍어 먹는 일본의 정갈한 국물 요리.' },
    'food-030.png': { name: '반미 샌드위치', desc: '바삭한 바게트 안에 고기와 파테, 절임 야채를 가득 넣어 동양과 서양의 맛이 조화로운 베트남 샌드위치.' },
    'food-031.png': { name: '라멘', desc: '진한 돈골 육수에 차슈와 반숙란을 얹어 깊은 풍미와 쫄깃한 면발을 즐길 수 있는 일본의 면 요리.' },
    'food-032.png': { name: '포 부 응', desc: '소고기 육수에 쌀국수 면과 고수, 라임을 곁들여 먹는 베트남의 영혼을 담은 따뜻한 한 그릇.' },
    'food-033.png': { name: '퀘사디아', desc: '또르띠야 사이에 치즈와 각종 재료를 넣고 노릇하게 구워낸 멕시코의 고소한 간식이자 식사.' },
    'food-034.png': { name: '미트볼 스파게티', desc: '아이들이 가장 좋아하는 메뉴! 큼직한 수제 미트볼이 들어간 클래식한 토마트 파스타.' },
    'food-035.png': { name: '에그 베네딕트', desc: '잉글리시 머핀 위에 햄과 수란, 홀랜다이즈 소스를 올려 즐기는 브런치의 여왕.' },
    'food-036.png': { name: '갈비찜', desc: '달콤 짭짤한 간장 양념에 소갈비를 오랫동안 졸여 입안에서 사르르 녹는 한국의 잔치 음식.' },
    'food-037.png': { name: '치킨 키예프', desc: '닭가슴살 안에 버터를 넣고 튀겨내어, 칼을 대는 순간 버터가 뿜어져 나오는 우크라이나 정통 요리.' },
    'food-038.png': { name: '자허토르테', desc: '살구 잼과 진한 초콜릿 코팅이 어우러진 오스트리아 빈의 상징과도 같은 명품 초콜릿 케이크.' },
    'food-039.png': { name: '코티지 파이', desc: '으깬 감자로 덮인 소고기 스튜 요리로, 영국 시골의 포근함이 느껴지는 든든한 가정식.' },
    'food-040.png': { name: '츄러스', desc: '갓 튀겨낸 긴 빵에 시나몬 설탕을 뿌려 진한 핫초코에 찍어 먹는 스페인의 대중적인 디저트.' },
    'food-041.png': { name: '뇨끼', desc: '감자와 밀가루로 빚어 쫄깃하면서도 부드러운 식감을 자랑하는 이탈리아식 수제비 요리.' },
    'food-042.png': { name: '칠리 크랩', desc: '매콤달콤한 소스에 볶아낸 싱가포르의 대표 해산물 요리로 꽃빵에 소스를 찍어 먹는 것이 일품입니다.' },
    'food-043.png': { name: '굴라쉬', desc: '고기와 야채, 파프리카 가루를 듬뿍 넣어 끓인 헝가리의 매콤하고 진한 전통 고기 스튜.' },
    'food-044.png': { name: '키슈 로렌', desc: '달걀, 생크림, 베이컨을 섞어 파이 틀에 구워낸 프랑스의 고소하고 부드러운 식사용 타르트.' },
    'food-045.png': { name: '가모니 소바', desc: '메밀 함량이 높은 면을 차가운 소스에 적셔 먹거나 뜨겁게 즐기는 일본의 정갈한 면 요리.' },
    'food-046.png': { name: '팔라펠', desc: '병아리콩을 갈아 향신료와 함께 동그랗게 튀겨낸 중동 지역의 대표적인 비건 미식.' },
    'food-047.png': { name: '부야베스', desc: '다양한 해산물과 토마토, 사프란을 넣어 끓여낸 프랑스 마르세유 지방의 고급 생선 스프.' },
    'food-048.png': { name: '피리피리 치킨', desc: '매콤한 아프리카 새눈 고추 소스로 마리네이드하여 그릴에 구운 포르투갈의 정열적인 닭요리.' },
    'food-049.png': { name: '만두', desc: '얇은 피 속에 고기와 야채를 가득 채워 찌거나 튀겨 먹는 남녀노소 사랑받는 최고의 간식.' },
    'food-050.png': { name: '비프 부르기뇽', desc: '소고기를 레드 와인에 넣고 장시간 푹 끓여 깊고 진한 맛을 내는 프랑스의 대표적인 와인 찜 요리.' },
    'food-051.png': { name: '팟타이', desc: '숙주, 새우, 달걀을 타마린드 소스와 함께 볶아낸 태국의 가장 인기 있는 쌀국수 볶음 요리.' },
    'food-052.png': { name: '무사시 보', desc: '화덕에서 갓 구워낸 폭신한 빵 위에 여러 재료를 얹어 즐기는 중동 가정을 위한 따뜻한 한 끼.' },
    'food-053.png': { name: '마파두부', desc: '두부의 부드러움과 다진 고기, 매콤한 마파 소스가 어우러져 밥과 함께 먹기 좋은 중국 사천 지방의 별미.' },
    'food-054.png': { name: '티라미수', desc: '마스카포네 치즈와 에스프레소에 적신 시트가 입안에서 녹아내리는 이탈리아의 대표 디저트.' },
    'food-055.png': { name: '스콘', desc: '버터 향 가득한 바삭한 빵에 클로티드 크림과 딸기 잼을 곁들여 즐기는 영국의 애프터눈 티 파트너.' },
    'food-056.png': { name: '비프 타르타르', desc: '최상급 우둔살을 잘게 썰어 트러플 오일과 달걀노른자로 영양과 맛을 더한 프랑스식 육회.' },
    'food-057.png': { name: '모듬 튀김 (템푸라)', desc: '신선한 새우와 각종 야채를 얇고 바삭한 반죽에 튀겨내어 식재료 본연의 맛을 살린 일본 요리.' },
    'food-058.png': { name: '베이크드 빈즈', desc: '토마토소스에 콩을 넣어 달콤하고 고소하게 졸인 영국의 전통적인 아침 식사용 반찬.' },
    'food-059.png': { name: '클램 차우더', desc: '신선한 조조개와 감자, 크림을 넣어 진하게 끓여낸 미국의 고소하고 든든한 해산물 스프.' },
    'food-060.png': { name: '치킨 파마산', desc: '바삭하게 튀긴 치킨 위에 토마토소스와 모짜렐라 치즈를 듬뿍 올려 오븐에 구운 이탈리아풍 요리.' },
    'food-061.png': { name: '에그 타르트', desc: '바삭한 페이스트리 속에 부드러운 커스터드 크림이 가득 담긴 홍콩과 마카오의 명물 디저트.' },
    'food-062.png': { name: '미소 된장국', desc: '구수한 미소와 부드러운 두부, 미역이 어우러져 속을 편안하게 달래주는 일본의 필수 사이드 메뉴.' },
    'food-063.png': { name: '사테', desc: '대나무 꼬치에 고기를 끼워 숯불에 굽고 땅콩 소스에 찍어 먹는 동남아시아의 매력적인 꼬치 요리.' },
    'food-064.png': { name: '감바스 알 아히요', desc: '올리브 오일에 마늘과 새우를 끓여 빵과 곁들여 먹는 스페인의 가장 대중적인 타파스 메뉴.' },
    'food-065.png': { name: '프렛즐', desc: '특유의 모양으로 꼬아 구운 빵 위에 굵은 소금을 뿌려 쫄깃한 식감과 짭짤함이 조화로운 독일 빵.' },
    'food-066.png': { name: '모찌', desc: '쫄깃한 찹쌀떡 속에 달콤한 팥앙금이 가득 들어간 일본의 전통적인 쌀 디저트.' },
    'food-067.png': { name: '라바 케이크', desc: '케이크를 자르는 순간 따뜻하고 진한 초콜릿이 폭포처럼 쏟아져 나오는 환상적인 디저트.' },
    'food-068.png': { name: '그릭 샐러드', desc: '페타 치즈와 올리브, 신선한 야채에 오레가노 드레싱을 곁들여 건강하고 상큼한 지중해식 샐러드.' },
    'food-069.png': { name: '치킨 카레', desc: '다양한 향신료를 블렌딩하여 깊은 풍미를 낸 소스에 닭고기를 넣어 뭉근하게 끓인 인도의 소울 푸드.' },
    'food-070.png': { name: '애플 파이', desc: '시나몬 향이 배어든 달콤한 사과 절임과 바삭한 파이 껍질이 만난 미국의 상징적인 홈메이드 디저트.' },
    'food-071.png': { name: '토마토 카프레제', desc: '신선한 토마토와 생 모짜렐라 치즈, 바질 잎에 발사믹 식초를 곁들인 이탈리아의 삼색 샐러드.' },
    'food-072.png': { name: '오미자 화채', desc: '다섯 가지 맛을 지닌 오미자 물에 제철 과일을 띄워 시각과 맛 모두 상쾌한 한국의 전통 음료.' },
    'food-073.png': { name: '브랏부르스트', desc: '독일 정통 소시지를 그릴에 노릇하게 구워 시큼한 자우어크라우트와 곁들여 먹는 맥주 안주로 최고의 요리.' },
    'food-074.png': { name: '타파스 세트', desc: '와인이나 맥주와 함께 곁들이기 좋은 스페인식 소량의 다양한 안주 요리 모음.' },
    'food-075.png': { name: '갈레트', desc: '메밀가루 반죽을 얇게 굽고 그 위에 햄, 치즈, 계란을 얹어 식사 대용으로 즐기는 프랑스식 크레페.' },
    'food-076.png': { name: '치킨 누들 스프', desc: '부드러운 닭고기와 에그 누들을 넣어 끓인 미국 가구에서 감기에 걸렸을 때 먹는 따뜻한 보약.' },
    'food-077.png': { name: '나초 그랑데', desc: '바삭한 나초 위에 다진 고기, 치즈, 할라피뇨, 구아카몰을 듬뿍 얹어 함께 즐기는 멕시코식 파티 요리.' },
    'food-078.png': { name: '에클레어', desc: '길쭉한 페이스트리 속에 크림을 채우고 초콜릿을 입힌 프랑스의 우아하고 달콤한 디저트.' },
    'food-079.png': { name: '볼로네제', desc: '소고기를 듬뿍 넣은 라구 소스를 파스타 면과 함께 즐기는 이탈리아 볼로냐 지방의 대표 메뉴.' },
    'food-080.png': { name: '크림 브륄레', desc: '부드러운 커스터드 푸딩 위에 설탕을 태워 바삭한 유리막을 만든 프랑스의 로맨틱한 디저트.' },
    'food-081.png': { name: '함박 스테이크', desc: '다진 고기를 둥글게 빚어 구운 후 데미글라스 소스를 얹은 정성 가득한 일식 서양 요리.' },
    'food-082.png': { name: '바나나 로티', desc: '바삭하게 구운 얇은 반죽 안에 바나나와 연유를 넣어 달콤함이 폭발하는 태국의 대표 길거리 간식.' },
    'food-083.png': { name: '포키 보울', desc: '신선한 참치와 각종 야채를 소스에 버무려 밥 위에 얹어 먹는 하와이의 건강한 해산물 덮밥.' },
    'food-084.png': { name: '브루스케타', desc: '바게트 빵 위에 토마토, 바질, 마늘 등을 얹어 입맛을 돋우는 이탈리아 정통 전채 요리.' },
    'food-085.png': { name: '코코뱅', desc: '닭고기를 레드 와인에 넣고 버섯, 베이컨과 함께 푹 고아 만든 프랑스의 품격 있는 닭 요리.' },
    'food-086.png': { name: '비프 웰링턴', desc: '스테이크를 페이스트리 반죽으로 감싸 오븐에 구워낸 영국 요리의 화려한 주인공.' },
    'food-087.png': { name: '딤섬 샤오롱바오', desc: '만두피 속에 뜨거운 육즙을 가득 머금고 있어 조심스럽게 한입 떠먹는 매력적인 상해식 만두.' },
    'food-088.png': { name: '바질 페스토 파스타', desc: '신선한 바질과 잣, 치즈로 만든 초록빛 소스가 리본 파스타 면에 버무려진 향긋한 요리.' },
    'food-089.png': { name: '파인애플 볶음밥', desc: '달콤한 파인애플과 새우, 카레 가루가 어우러져 이국적인 풍미를 자랑하는 태국의 대표 볶음밥.' },
    'food-090.png': { name: '바닐라 빈 푸딩', desc: '천연 바닐라 빈의 깊은 향과 부드러운 식감이 입안에서 사르르 녹는 프리미엄 수제 디저트.' },
    'food-091.png': { name: '불고기', desc: '달콤한 양념에 재운 소고기를 불에 구워 한국적인 감칠맛을 느낄 수 있는 국민 고기 요리.' },
    'food-092.png': { name: '봉골레 파스타', desc: '신선한 조개와 올리브 오일, 화이트 와인이 만나 바다의 향을 가득 품은 깔끔한 파스타.' },
    'food-093.png': { name: '치즈 퐁듀', desc: '녹인 치즈에 빵이나 과일을 찍어 먹으며 즐거운 시간을 보내는 스위스의 전통 요리.' },
    'food-094.png': { name: '에그 롤', desc: '바삭한 피 속에 고기와 양배추가 가득 들어간 맥주 안주로도 일품인 중국풍 튀김 요리.' },
    'food-095.png': { name: '판나코타', desc: '차갑게 굳힌 우유 푸딩 위에 베리 소스를 곁들여 먹는 이탈리아의 부드얗고 하얀 디저트.' },
    'food-096.png': { name: '피자 마르게리타', desc: '토마토, 모짜렐라, 바질만으로 이탈리아 국기의 색을 나타낸 가장 순수하고 정통적인 피자.' },
    'food-097.png': { name: '비프 스튜', desc: '소고기와 감자, 당근을 넣고 장시간 끓여 고기가 부드럽게 찢어지는 서양식 영양 찜 요리.' },
    'food-098.png': { name: '까눌레', desc: '바삭하게 태운듯 구운 껍질 속에 부드럽고 촉촉한 속살을 지닌 프랑스 보르도 지방의 명문 디저트.' },
    'food-099.png': { name: '해산물 리조또', desc: '해산물 육수로 지은 쌀밥에 통통한 새우와 오징어를 넣어 풍미가 깊은 이탈리아 정통 쌀 요리.' },
    'food-100.png': { name: '벨기에 와플', desc: '진한 버터 향과 펄 슈가가 씹히는 달콤한 반죽으로 구워낸 세계 최고의 와플 디저트.' }
};

// --- 3. AUDIO SYSTEM (Fruit Rabbit Match Logic) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type, combo = 0) {
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (type === 'swap' && isSoundOn) {
        playOsc(400, 'sine', 0.1, 0.05);
    } else if (type === 'match' && isSoundOn) {
        // Deep bass + Chords
        playOsc(80, 'sine', 0.8, 0.1);
        playOsc(120, 'sine', 0.2, 0.1);
        const base = 523.25; // C5
        [1, 1.25, 1.5].forEach((r, i) => {
            setTimeout(() => playOsc(base * r * Math.pow(1.059, combo), 'sine', 0.4, 0.02), i * 60);
        });
    } else if (type === 'wrong' && isSoundOn) {
        playOsc(150, 'sawtooth', 0.2, 0.05);
    } else if ((type === 'pop' || type === 'fall') && isSoundOn) {
        const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.3);
        g.gain.setValueAtTime(0.02, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(); osc.stop(now + 0.3);
    } else if (type === 'land' && isSoundOn) {
        playOsc(120 + Math.random() * 40, 'sine', 0.15, 0.08);
    } else if (type === 'skill' && isSoundOn) {
        playOsc(440, 'square', 0.3, 0.05);
    }

    if (navigator.vibrate && isVibrateOn && (type === 'match' || type === 'skill')) {
        navigator.vibrate(50);
    }
}
window.pauseGame = () => { if (audioCtx && audioCtx.state === 'running') audioCtx.suspend(); };
window.resumeGame = () => { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); };

function playOsc(freq, type, duration, vol) {
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + duration);
}

// --- 4. CORE ENGINE (GRID & PIECES) ---
function startGame() {
    const userName = document.getElementById('user-name').value || "EggPig";
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    initLevel();
}

function initLevel() {
    // Pick 5 foods for current level
    if (ALL_FOODS.length < 5) initAssetPools();
    currentPieceSet = [];
    for(let i=0; i<5; i++) {
        currentPieceSet.push(ALL_FOODS.pop());
    }
    
    initGrid();
    updateUI();
    updateCharacterSkin();
}

function initGrid() {
    const gridEl = document.getElementById('puzzle-grid');
    gridEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        grid[r] = []; cellEls[r] = []; boardPieces[r] = [];
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.r = r; cell.dataset.c = c;
            gridEl.appendChild(cell);
            cellEls[r][c] = cell;

            let fIdx;
            do { fIdx = Math.floor(Math.random() * currentPieceSet.length); }
            while ((r >= 2 && grid[r - 1][c] === fIdx && grid[r - 2][c] === fIdx) || (c >= 2 && grid[r][c - 1] === fIdx && grid[r][c - 2] === fIdx));
            grid[r][c] = fIdx;
            createPieceEl(r, c, fIdx);
        }
    }
}

function createPieceEl(r, c, fIdx, isFalling = false) {
    const piece = document.createElement('div');
    piece.className = 'flower-piece';
    
    // Standardize pastel colors: same food gets same color
    const colorIdx = (fIdx % 8) + 1;
    piece.classList.add(`bg-pastel-${colorIdx}`);
    
    const fObj = currentPieceSet[fIdx];
    const img = document.createElement('img');
    img.src = fObj.image; 
    img.onerror = () => { 
        // Silent fallback to a simple dot or nothing to avoid character icons in grid
        img.style.display = 'none';
    };
    piece.appendChild(img);
    
    cellEls[r][c].appendChild(piece);
    boardPieces[r][c] = piece;

    if (isFalling) {
        piece.classList.add('landing');
        setTimeout(() => {
            playSound('land');
            piece.classList.remove('landing');
        }, 500 + (r * 40));
    }
}

// --- 5. TOUCH & SWIPE LOGIC (Optimized for Mobile) ---
let dragStart = null;
const gridEl = document.getElementById('puzzle-grid');
if (gridEl) {
    gridEl.addEventListener('pointerdown', (e) => {
        let cell = e.target.closest('.cell');
        if (!cell || isAnimating) return;
        e.preventDefault(); // Prevent accidental scroll/drag
        let r = parseInt(cell.dataset.r), c = parseInt(cell.dataset.c);
        dragStart = { x: e.clientX, y: e.clientY, r, c };
        onCellClick(r, c);
    });

    gridEl.addEventListener('pointermove', (e) => {
        if (!dragStart || isAnimating) return;
        let dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) { // Slightly more sensitive for mobile
            e.preventDefault();
            let nr = dragStart.r, nc = dragStart.c;
            if (Math.abs(dx) > Math.abs(dy)) dx > 0 ? nc++ : nc--; else dy > 0 ? nr++ : nr--;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                if (selectedCell) { cellEls[selectedCell.r][selectedCell.c].classList.remove('selected'); selectedCell = null; }
                swapPieces(dragStart.r, dragStart.c, nr, nc);
            }
            dragStart = null; // Consume the drag
        }
    });

    gridEl.addEventListener('pointerup', (e) => { dragStart = null; });
    gridEl.addEventListener('pointercancel', (e) => { dragStart = null; });
}

function onCellClick(r, c) {
    if (isAnimating) return;
    playSound('pop');
    if (!selectedCell) {
        selectedCell = { r, c }; cellEls[r][c].classList.add('selected');
    } else {
        const { r: tr, c: tc } = selectedCell;
        cellEls[tr][tc].classList.remove('selected');
        if (Math.abs(r - tr) + Math.abs(c - tc) === 1) swapPieces(tr, tc, r, c);
        else { selectedCell = { r, c }; cellEls[r][c].classList.add('selected'); return; }
        selectedCell = null;
    }
}

// --- 6. GAME LOGIC ---
async function swapPieces(r1, c1, r2, c2) {
    isAnimating = true; playSound('swap');
    let tMap = grid[r1][c1]; grid[r1][c1] = grid[r2][c2]; grid[r2][c2] = tMap;
    let p1 = boardPieces[r1][c1], p2 = boardPieces[r2][c2];
    cellEls[r2][c2].appendChild(p1); cellEls[r1][c1].appendChild(p2);
    boardPieces[r1][c1] = p2; boardPieces[r2][c2] = p1;
    await wait(120); // Faster swap

    const matches = findMatches();
    if (matches.length > 0) processTurn(matches);
    else {
        playSound('wrong');
        grid[r2][c2] = grid[r1][c1]; grid[r1][c1] = tMap;
        cellEls[r2][c2].appendChild(p2); cellEls[r1][c1].appendChild(p1);
        boardPieces[r1][c1] = p1; boardPieces[r2][c2] = p2;
        await wait(120); isAnimating = false;
    }
}

function findMatches() {
    const ms = new Set();
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 2; c++) {
            let t = grid[r][c]; if (t === -1) continue;
            let l = 1; while (c + l < COLS && grid[r][c + l] === t) l++;
            if (l >= 3) for (let i = 0; i < l; i++) ms.add(`${r},${c + i}`);
        }
    }
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 2; r++) {
            let t = grid[r][c]; if (t === -1) continue;
            let l = 1; while (r + l < ROWS && grid[r + l][c] === t) l++;
            if (l >= 3) for (let i = 0; i < l; i++) ms.add(`${r + i},${c}`);
        }
    }
    return Array.from(ms).map(s => { let [r, c] = s.split(',').map(Number); return { r, c }; });
}

async function processTurn(matches) {
    if (matches.length === 0) { isAnimating = false; checkLevelUp(); return; }
    playSound('match'); score += matches.length * 10; heartGauge = Math.min(MAX_GAUGE, heartGauge + matches.length);
    updateUI(); spawnVictoryEffects();

    matches.forEach(m => {
        if (boardPieces[m.r][m.c]) { 
            boardPieces[m.r][m.c].style.transform = 'scale(0) rotate(90deg)'; 
            boardPieces[m.r][m.c].style.opacity = '0'; 
        }
        grid[m.r][m.c] = -1;
    });
    await wait(100); // Super fast pop
    matches.forEach(m => { if (boardPieces[m.r][m.c]) { boardPieces[m.r][m.c].remove(); boardPieces[m.r][m.c] = null; } });

    // Gravity (Falling from above)
    let needsFall = false;
    for (let c = 0; c < COLS; c++) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (grid[r][c] === -1) {
                let nr = r - 1; while (nr >= 0 && grid[nr][c] === -1) nr--;
                if (nr >= 0) {
                    grid[r][c] = grid[nr][c]; grid[nr][c] = -1;
                    let p = boardPieces[nr][c]; boardPieces[r][c] = p; boardPieces[nr][c] = null;
                    cellEls[r][c].appendChild(p);
                    needsFall = true;
                }
            }
        }
    }
    if (needsFall) { playSound('fall'); await wait(120); }
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
            if (grid[r][c] === -1) {
                let fIdx = Math.floor(Math.random() * currentPieceSet.length);
                grid[r][c] = fIdx; 
                createPieceEl(r, c, fIdx, true); // Use falling animation
            }
        }
    }
    await wait(150); // Minimal wait for cascading
    const nextMatches = findMatches();
    if (nextMatches.length > 0) processTurn(nextMatches);
    else {
        isAnimating = false;
        checkLevelUp();
    }
}

// --- 7. UI & SKIN SYNC ---
function updateUI() {
    const scoreDisplay = document.getElementById('score-display');
    if (scoreDisplay) scoreDisplay.innerText = `${score} / ${targetScore}`;
    
    document.getElementById('level-val').innerText = level;
    document.getElementById('magic-count').innerText = magicUses;
    document.getElementById('hourglass-count').innerText = hourglassUses;
    
    const fill = document.getElementById('heart-gauge');
    if (fill) fill.style.height = `${(heartGauge / MAX_GAUGE) * 100}%`;
    const btn = document.getElementById('btn-heart');
    if (heartGauge >= MAX_GAUGE) btn?.classList.add('skill-ready'); else btn?.classList.remove('skill-ready');
}

function updateCharacterSkin() {
    const video = document.getElementById('chr-video');
    if (!video) return;
    
    // Cycle through eggpig_ani1 to ani5 based on level
    const videoIdx = ((level - 1) % 5) + 1;
    const videoSrc = `eggpig_ani${videoIdx}.mp4`;
    
    // Smooth transition
    if (video.getAttribute('src') !== videoSrc) {
        video.src = videoSrc;
        video.load();
        video.play().catch(e => console.log("Video play failed:", e));
    }
}

function spawnVictoryEffects() {
    const container = document.getElementById('firework-container');
    if (!container) return;
    for (let i = 0; i < 15; i++) {
        let p = document.createElement('div'); p.className = 'fw-particle'; p.innerText = ['🐷', '✨', '🍎', '🍰'][Math.floor(Math.random() * 4)];
        p.style.left = `50%`; p.style.top = `70%`;
        const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 150;
        p.style.setProperty('--dx', `${Math.cos(a) * d}px`); p.style.setProperty('--dy', `${Math.sin(a) * d - 30}px`); p.style.setProperty('--rot', `${Math.random() * 720}deg`);
        container.appendChild(p); setTimeout(() => p.remove(), 1000);
    }
}

// --- 8. GLOBAL HANDLERS ---
async function useMagic() { if (isAnimating || magicUses <= 0) return; magicUses--; updateUI(); playSound('skill'); let ts = []; for (let i = 0; i < 3; i++) { let r, c; do { r = Math.floor(Math.random() * ROWS); c = Math.floor(Math.random() * COLS); } while (grid[r][c] === -1); ts.push({ r, c }); } processTurn(ts); }
async function useHeart() {
    if (isAnimating || heartGauge < MAX_GAUGE) return; heartGauge = 0; updateUI(); playSound('skill');
    let counts = {}; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { let t = grid[r][c]; if (t !== -1) counts[t] = (counts[t] || 0) + 1; }
    let maxT = -1, maxC = 0; for (let t in counts) if (counts[t] > maxC) { maxC = counts[t]; maxT = Number(t); }
    let ts = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] === maxT) ts.push({ r, c }); processTurn(ts);
}
async function useHourglass() { if (hourglassUses <= 0 || isAnimating) return; hourglassUses--; updateUI(); playSound('skill'); isAnimating = true; let ps = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] !== -1) ps.push(grid[r][c]); ps.sort(() => Math.random() - 0.5); let i = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] !== -1) { grid[r][c] = ps[i++]; if (boardPieces[r][c]) boardPieces[r][c].remove(); createPieceEl(r, c, grid[r][c]); } await wait(400); processTurn(findMatches()); }

function checkLevelUp() { 
    if (score >= targetScore) { 
        const overlay = document.getElementById('level-overlay');
        overlay.classList.remove('hidden'); 
        overlay.style.display = 'flex';
        playSound('skill'); 

        // 1. Give sequential Pig Sticker based on level (1-30)
        const pigIdx = ((level - 1) % 30) + 1;
        const pigFile = `pig-${pigIdx.toString().padStart(2, '0')}.png`;
        const stickerImg = document.getElementById('gift-sticker-img');
        if (stickerImg) stickerImg.src = `./assets/${pigFile}`;

        // Unlock sticker in local storage
        try {
            const pigId = `pig-${pigIdx.toString().padStart(2, '0')}`;
            const STORAGE_KEY = 'eggpig-unlocked-stickers';
            let unlocked = JSON.parse(localStorage.getItem(STORAGE_KEY)) || ['pig-01'];
            if (!unlocked.includes(pigId)) {
                unlocked.push(pigId);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked));
            }
        } catch(e) {
            console.error("Unlock failed", e);
        }

        // 2. Give sequential Food Intro based on verified foods
        const SAFE_FOOD_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 40, 41, 42, 43, 44, 45, 46, 82, 83, 84, 85, 86, 87, 88, 89, 91];
        const foodId = SAFE_FOOD_NUMS[(level - 1) % SAFE_FOOD_NUMS.length];
        const foodKey = `food-${foodId.toString().padStart(3, '0')}.png`;
        const info = FOOD_INFO[foodKey];
        
        const foodImg = document.getElementById('intro-food-img');
        if (foodImg) {
            foodImg.src = `./assets/foods/${foodKey}`;
            foodImg.onerror = () => { foodImg.style.display = 'none'; };
        }
        
        const foodName = document.getElementById('intro-food-name');
        if (foodName) foodName.innerText = info ? info.name : `요리 ${foodId}`;
        
        const foodDesc = document.getElementById('intro-food-desc');
        if (foodDesc) foodDesc.innerText = info.desc;

        // Auto-pause game just in case
        isAnimating = true;
    } 
}
function startNextLevel() { 
    const overlay = document.getElementById('level-overlay');
    overlay.classList.add('hidden'); 
    overlay.style.display = 'none';
    level++; 
    targetScore = level * 700; 
    updateUI(); 
    initLevel(); 
}
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

// --- 9. SETTINGS LOGIC ---
function openSettings() {
    if (window.showEggpigFoodSub) window.showEggpigFoodSub('main');
    const overlay = document.getElementById('settings-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
        overlay.style.display = 'flex';
    }
}
function closeSettings() {
    const overlay = document.getElementById('settings-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
        overlay.style.display = 'none';
    }
}
function toggleSoundSetting() {
    isSoundOn = !isSoundOn;
    const btn = document.getElementById('toggle-sound');
    if (btn) {
        btn.innerText = isSoundOn ? 'ON' : 'OFF';
        btn.style.background = isSoundOn ? '#27ae60' : '#7f8c8d';
        btn.style.boxShadow = isSoundOn ? '0 4px 0 #1e8449' : '0 4px 0 #2c3e50';
    }
}
function toggleVibrateSetting() {
    isVibrateOn = !isVibrateOn;
    const btn = document.getElementById('toggle-vibrate');
    if (btn) {
        btn.innerText = isVibrateOn ? 'ON' : 'OFF';
        btn.style.background = isVibrateOn ? '#27ae60' : '#7f8c8d';
        btn.style.boxShadow = isVibrateOn ? '0 4px 0 #1e8449' : '0 4px 0 #2c3e50';
    }
}
function resetLevel() {
    if (confirm("게임을 처음부터 다시 시작하시겠습니까? (현재 점수와 레벨이 초기화됩니다.)")) {
        score = 0; level = 1; targetScore = 1500; magicUses = 3; hourglassUses = 3; heartGauge = 0;
        closeSettings();
        initLevel();
    }
}

window.addEventListener('load', () => { 
    // Settings event listeners
    document.getElementById('toggle-sound')?.addEventListener('click', toggleSoundSetting);
    document.getElementById('toggle-vibrate')?.addEventListener('click', toggleVibrateSetting);
    document.getElementById('game-reset-btn-settings')?.addEventListener('click', resetLevel);
    document.getElementById('close-settings-btn')?.addEventListener('click', closeSettings);
});
