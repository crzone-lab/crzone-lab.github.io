/**
 * Fruit Rabbit Match Puzzle - Configuration & Data
 */

const GLOBAL_STRINGS = {
    ko: {
        score: '점수', level: '레벨', totalScore: '누적 점수', target: '목표',
        login: '로그인', guest: '게스트', enterName: '이름을 입력하세요',
        retry: '다시 도전', next: '다음 단계', gameClear: '레벨 클리어!',
        rank: '랭킹', settings: '설정', close: '닫기',
        vibrate: '진동', sound: '소리', toastName: '이름을 입력해주세요',
        nutrients: '🌿 영양소', benefits: '✨ 건강 효능', funFact: '💡 재미있는 사실', tip: '✅ 꿀팁',
        reset: '초기화', logout: '로그아웃'
    },
    en: {
        score: 'SCORE', level: 'LEVEL', totalScore: 'TOTAL', target: 'GOAL',
        login: 'LOGIN', guest: 'GUEST', enterName: 'Enter your name',
        retry: 'RETRY', next: 'NEXT LEVEL', gameClear: 'STAGE CLEAR!',
        rank: 'RANKING', settings: 'SETTINGS', close: 'CLOSE',
        vibrate: 'VIBRATE', sound: 'SOUND', toastName: 'PLEASE ENTER NAME',
        nutrients: '🌿 Nutrients', benefits: '✨ Health Benefits', funFact: '💡 Fun Fact', tip: '✅ Pro Tip',
        reset: 'RESET', logout: 'LOGOUT'
    }
};

const LOCALIZED_FRUIT_DATA = {
    'strawberry': {
        rabbit: 'strawberry.png',
        name: { ko: '딸기 토끼', en: 'Strawberry' },
        nutrients: { ko: '비타민 C, 망간, 엽산, 칼륨', en: 'Vitamin C, Manganese, Folate, Potassium' },
        benefits: { ko: '비타민 C가 매우 풍부하여 면역력을 높이고 콜라겐 생성을 도와 피부를 생기 있게 해줍니다.', en: 'Rich in Vitamin C, strawberries boost your immune system and promote healthy skin.' },
        funFact: { ko: '딸기는 전 세계에서 유일하게 씨가 겉에 붙어있는 과일이에요! 한 알에 약 200개의 씨가 있답니다.', en: 'Strawberries are the only fruit with seeds on the outside! A single strawberry has about 200 seeds.' },
        tip: { ko: '냉장 보관하고 먹기 직전에 씻어야 수분이 빠지지 않고 오랫동안 신선하게 유지됩니다.', en: 'Store them in the fridge and don\'t wash them until just before eating.' }
    },
    'apple': {
        rabbit: 'apple.png',
        name: { ko: '사과 토끼', en: 'Apple' },
        nutrients: { ko: '식이섬유(펙틴), 비타민 C, 칼륨', en: 'Fiber (Pectin), Vitamin C, Potassium' },
        benefits: { ko: '식이섬유가 풍부해 콜레스테롤을 낮추고 소화를 돕습니다. 심장 건강에도 아주 좋은 과일입니다.', en: 'High in soluble fiber, apples help lower cholesterol and aid digestion.' },
        funFact: { ko: '사과는 25%가 공기로 되어 있어서 물에 둥둥 뜹니다! 종류만 해도 7,500가지가 넘어요.', en: 'Apples are 25% air, which is why they float in water! Over 7,500 varieties exist.' },
        tip: { ko: '껍질에 영양소가 더 많으니 깨끗이 씻어 껍질째 먹는 것이 가장 좋습니다.', en: 'Eat the skin! Most of the fiber and antioxidants are found in the colorful peel.' }
    },
    'mango': {
        rabbit: 'mango.png',
        name: { ko: '망고 토끼', en: 'Mango' },
        nutrients: { ko: '비타민 A, 비타민 C, 식이섬유', en: 'Vitamin A, Vitamin C, Dietary Fiber' },
        benefits: { ko: '비타민 A가 풍부해 눈 건강에 좋으며, 면역 체계를 강화하고 소화를 원활하게 해줍니다.', en: 'Excellent for eye health and boosts the body\'s natural defenses.' },
        funFact: { ko: '인도에서 망고는 사랑의 상징이에요. 망고 바구니를 선물하는 것은 깊은 우정의 표시랍니다.', en: 'A symbol of love in India, and a basket is considered a gesture of deep friendship.' },
        tip: { ko: '실온에서 종이봉투에 보관하면 더 빨리 익습니다. 다 익으면 냉장고로 옮겨주세요.', en: 'To ripen, keep in a paper bag at room temperature.' }
    },
    'grape': {
        rabbit: 'grape.png',
        name: { ko: '포도 토끼', en: 'Grape' },
        nutrients: { ko: '레스베라트롤, 비타민 C, 비타민 K', en: 'Resveratrol, Vitamin C, Vitamin K' },
        benefits: { ko: '심혈관 건강에 좋은 레스베라트롤이 들어있습니다. 피로 회복과 에너지 충전에 최고예요.', en: 'Protects blood vessels and improves heart health. Great for energy.' },
        funFact: { ko: '포도는 6,500만 년 전부터 지구에 있었답니다! 와인 한 병을 만들려면 포도 1kg 이상이 필요해요.', en: 'Grapes have been around for over 65 million years!' },
        tip: { ko: '포도를 얼려 먹으면 천연 캔디처럼 시원하고 달콤한 최고의 간식이 됩니다.', en: 'Freeze your grapes for a healthy, bite-sized frozen snack!' }
    },
    'orange': {
        rabbit: 'orange.png',
        name: { ko: '오렌지 토끼', en: 'Orange' },
        nutrients: { ko: '비타민 C, 식이섬유, 엽산', en: 'Vitamin C, Fiber, Folate' },
        benefits: { ko: '오렌지 한 알이면 하루 비타민 C 필요량을 다 채울 수 있어요. 염증을 줄이고 피부를 맑게 합니다.', en: 'Provides over 100% of daily Vitamin C. Lowers blood pressure and reduces inflammation.' },
        funFact: { ko: '예전에는 오렌지가 너무 귀해서 크리스마스에 최고의 선물로 주고받기도 했답니다.', en: 'In some cultures, oranges were rare and given as highly prized Christmas gifts!' },
        tip: { ko: '껍질의 노란 부분(제스트)에 비타민 C와 향이 더 듬뿍 들어있으니 요리에 활용해 보세요.', en: 'Zest the peel! It has even more Vitamin C than the juice itself.' }
    },
    'kiwi': {
        rabbit: 'kiwi.png',
        name: { ko: '키위 토끼', en: 'Kiwi' },
        nutrients: { ko: '비타민 C, 식이섬유, 액티니딘', en: 'Vitamin C, Fiber, Actinidin' },
        benefits: { ko: '오렌지보다 비타민 C가 더 많아요! 단백질 소화 효소가 있어 고기를 먹고 난 뒤 먹으면 소화에 좋습니다.', en: 'Contains more Vitamin C than oranges. Helps break down proteins and improves digestion.' },
        funFact: { ko: '원래 이름은 "차이니스 구즈베리"였지만, 마케팅을 위해 뉴질랜드의 키위새 이름을 따서 바뀌었답니다.', en: 'Originally known as "Chinese Gooseberry" before being renamed.' },
        tip: { ko: '털이 있는 껍질도 깨끗이 씻으면 먹을 수 있어요! 껍질에 식이섬유가 가장 많이 들어있답니다.', en: 'You can eat the fuzzy skin! It\'s full of fiber and nutrients.' }
    },
    'avocado': {
        rabbit: 'avocado.png',
        name: { ko: '아보카도 토끼', en: 'Avocado' },
        nutrients: { ko: '불포화 지방산, 칼륨, 비타민 E', en: 'Monounsaturated Fats, Potassium, Vitamin E' },
        benefits: { ko: '건강한 지방이 뇌 건강을 돕고 영양 흡수율을 높여줍니다. 바나나보다 칼륨이 더 많아요.', en: 'Packed with healthy fats, improves nutrient absorption and protects your brain.' },
        funFact: { ko: '울퉁불퉁한 껍질 때문에 "악어 배(Alligator Pear)"라고도 불렸지만, 사실 커다란 베리 종류랍니다.', en: 'Technically large berries! Once known as "alligator pears".' },
        tip: { ko: '반만 먹을 때는 씨가 있는 쪽을 남겨두고 레몬즙을 뿌리면 색이 변하는 것을 막을 수 있습니다.', en: 'Leave the pit in the other half to prevent browning.' }
    },
    'watermelon': {
        rabbit: 'watermelon.png',
        name: { ko: '수박 토끼', en: 'Watermelon' },
        nutrients: { ko: '리코펜, 비타민 C, 시트룰린', en: 'Lycopene, Vitamin C, Citrulline' },
        benefits: { ko: '92%가 수분이라 갈증 해소에 최고입니다. 리코펜 성분이 햇빛으로부터 피부를 보호해줍니다.', en: '92% water, perfect for hydration. Contains lycopene for sun protection.' },
        funFact: { ko: '중국에서는 수박 껍질을 볶음 요리로 만들어 먹기도 한답니다! 버릴 게 하나도 없는 과일이죠.', en: 'Every part is edible, including the rind and the seeds!' },
        tip: { ko: '수박 바닥의 노란 부분이 진할수록 햇빛을 많이 받아 잘 익고 달콤하다는 증거예요.', en: 'Look for a yellow "field spot" on the bottom for ripeness.' }
    },
    'blueberry': {
        rabbit: 'blueberries.png',
        name: { ko: '블루베리 토끼', en: 'Blueberry' },
        nutrients: { ko: '안토시아닌, 비타민 C, 식이섬유', en: 'Anthocyanins, Vitamin C, Fiber' },
        benefits: { ko: '기억력 향상과 뇌 노화 방지에 탁월해 "브레인 베리"라고 불립니다. 항산화 성분이 가득해요.', en: 'Known as "brain berries," improves memory and slows brain aging.' },
        funFact: { ko: '블루베리 겉면의 하얀 가루는 먼지가 아니라 "블룸(Bloom)"이라는 천연 보호막이에요.', en: 'Protect themselves with a waxy "bloom" — that dusty silver coating!' },
        tip: { ko: '먹기 직전에 씻으세요! 미리 씻어두면 수분을 흡수해 금방 물러지게 됩니다.', en: 'Don\'t wash blueberries until you\'re ready to eat them.' }
    },
    'banana': {
        rabbit: 'banana.png',
        name: { ko: '바나나 토끼', en: 'Banana' },
        nutrients: { ko: '칼륨, 비타민 B6, 마그네슘', en: 'Potassium, Vitamin B6, Magnesium' },
        benefits: { ko: '운동 전 에너지 보충에 최고인 과일입니다. 근육 경련을 막아주고 심장 건강을 지켜줍니다.', en: 'High in potassium and B6, great for energy and muscle function.' },
        funFact: { ko: '사실 바나나 나무는 나무가 아니라 거대한 풀이에요! 그리고 딸기보다 바나나가 더 베리에 가깝답니다.', en: 'Botanically, bananas are berries, while strawberries are not!' },
        tip: { ko: '줄기 부분을 비닐로 감싸두면 에틸렌 가스 배출이 늦어져서 훨씬 오랫동안 노랗게 유지됩니다.', en: 'Wrap the stems in plastic wrap to slow down ripening.' }
    },
    'dragonfruit': {
        rabbit: 'dragon_fruit.png',
        name: { ko: '용과 토끼', en: 'Dragon Fruit' },
        nutrients: { ko: '철분, 마그네슘, 식이섬유', en: 'Iron, Magnesium, Fiber' },
        benefits: { ko: '철분과 마그네슘이 풍부해 빈혈 예방과 뼈 건강에 좋으며, 씨앗에는 건강한 지방산이 들어있어요.', en: 'Rich in magnesium and iron for bone health and oxygen transport.' },
        funFact: { ko: '용과는 사실 밤에만 꽃이 피는 신비로운 선인장 열매랍니다.', en: 'The dragon fruit plant is a climbing cactus with flowers that bloom at night!' },
        tip: { ko: '껍질의 뾰족한 날개 부분이 갈색으로 변하기 시작할 때가 가장 달콤하고 잘 익은 상태입니다.', en: 'Wait for the wings to turn brown — that\'s when it\'s sweetest.' }
    },
    'pineapple': {
        rabbit: 'pineapple.png',
        name: { ko: '파인애플 토끼', en: 'Pineapple' },
        nutrients: { ko: '브로멜린, 비타민 C, 망간', en: 'Bromelain, Vitamin C, Manganese' },
        benefits: { ko: '천연 소화제인 브로멜린 효소가 들어있어 소화를 돕고 몸의 염증을 줄여주는 효과가 탁월합니다.', en: 'Contains bromelain, a unique enzyme that aids digestion and reduces inflammation.' },
        funFact: { ko: '파인애플 한 알이 다 자라서 식탁에 오기까지는 무려 2~3년이라는 긴 시간이 걸린답니다!', en: 'Takes about two to three years to fully grow and ripen!' },
        tip: { ko: '거꾸로 세워두면 아래에 쏠려있던 단맛이 전체로 퍼져서 더 맛있게 먹을 수 있습니다.', en: 'Store upside down for a day to help sugars distribute evenly.' }
    },
    'durian': {
        rabbit: 'durian.png',
        name: { ko: '두리안 토끼', en: 'Durian' },
        nutrients: { ko: '칼륨, 비타민 C, 황 성분', en: 'Potassium, Vitamin C, Sulfur' },
        benefits: { ko: '영양 밀도가 매우 높은 과일로, 즉각적인 에너지 공급과 혈액을 맑게 하는 데 도움을 줍니다.', en: 'The "King of Fruits" is nutrient-dense, providing high energy and vitamins.' },
        funFact: { ko: '냄새가 너무 강렬해서 싱가포르 등 여러 나라에서 대중교통 반입이 금지되어 있어요!', en: 'Banned on public transport in several countries due to its intense smell!' },
        tip: { ko: '줄기가 아직 촉촉하고 향이 진하게 나는 것을 고르세요. 그것이 가장 신선한 녀석입니다.', en: 'Choose one with a strong aromatic smell and moist stem.' }
    },
    'olive': {
        rabbit: 'olive.png',
        name: { ko: '올리브 토끼', en: 'Olive' },
        nutrients: { ko: '올레산, 비타민 E, 철분', en: 'Oleic Acid, Vitamin E, Iron' },
        benefits: { ko: '심장을 보호하고 염증을 줄여주는 올레산이 가득합니다. 피부와 머릿결 관리에도 아주 좋아요.', en: 'Rich in oleic acid, reduces inflammation and protects your heart.' },
        funFact: { ko: '올리브 나무는 수명이 아주 길어요. 지중해에는 2,000년 넘게 살아있는 나무도 있답니다.', en: 'Olive trees can live over 2,000 years!' },
        tip: { ko: '개봉한 올리브는 원래 들어있던 소금물과 함께 보관해야 마르지 않고 맛이 유지됩니다.', en: 'Store in their own brine to keep them from drying out.' }
    },
    'peach': {
        rabbit: 'peach.png',
        name: { ko: '복숭아 토끼', en: 'Peach' },
        nutrients: { ko: '비타민 A, 비타민 C, 식이섬유', en: 'Vitamin A, Vitamin C, Fiber' },
        benefits: { ko: '피부 미용과 소화에 아주 좋으며, 체내 독소를 제거해 피로를 풀어주는 효과가 있습니다.', en: 'Great for skin health and digestion. Protects your eyes.' },
        funFact: { ko: '복숭아는 아몬드의 친척이에요! 복숭아 씨앗 안에는 아몬드와 아주 비슷하게 생긴 씨가 들어있죠.', en: 'Peach pits contain a small seed that looks like an almond!' },
        tip: { ko: '수분이 닿으면 금방 상할 수 있으니 먹기 직전에 씻는 것이 가장 좋습니다.', en: 'Don\'t wash until ready to eat to prevent mold.' }
    },
    'guava': {
        rabbit: 'guava.png',
        name: { ko: '구아바 토끼', en: 'Guava' },
        nutrients: { ko: '비타민 C, 식이섬유, 라이코펜', en: 'Vitamin C, Fiber, Lycopene' },
        benefits: { ko: '오렌지보다 비타민 C가 4배나 많아요! 면역력 강화와 피부 미용에 최고의 슈퍼푸드입니다.', en: 'Contains 4 times more Vitamin C than oranges. Superfruit!' },
        funFact: { ko: '구아바 나무 한 그루에서 1년에 자그마치 200kg이 넘는 열매가 열릴 수 있다고 해요.', en: 'Mature trees can produce up to 450 pounds in a single year!' },
        tip: { ko: '껍질부터 씨앗까지 모두 먹을 수 있답니다. 속이 붉은 핑크빛 구아바가 특히 달콤해요.', en: 'The entire guava is edible — skin, seeds, and all.' }
    },
    'pomegranate': {
        rabbit: 'pomegranate.png',
        name: { ko: '석류 토끼', en: 'Pomegranate' },
        nutrients: { ko: '엽산, 비타민 C, 비타민 K', en: 'Folate, Vitamin C, Vitamin K' },
        benefits: { ko: '강력한 항산화 성분인 푸니칼라진이 들어있어 염증을 억제하고 심장을 튼튼하게 지켜줍니다.', en: 'Contains powerful antioxidants to fight inflammation and protect the heart.' },
        funFact: { ko: '석류 한 알 안에는 적게는 200개부터 많게는 1,400개가 넘는 보석 같은 씨앗이 들어있어요.', en: 'A single pomegranate can hold over 1,400 seeds inside!' },
        tip: { ko: '도마 위에 올려두고 손바닥으로 굴린 뒤에 자르면 씨앗을 훨씬 쉽게 분리할 수 있습니다.', en: 'Roll with firm pressure before opening to loosen seeds.' }
    },
    'grapefruit': {
        rabbit: 'grapefruit.png',
        name: { ko: '자몽 토끼', en: 'Grapefruit' },
        nutrients: { ko: '비타민 C, 라이코펜, 나링긴', en: 'Vitamin C, Lycopene, Naringin' },
        benefits: { ko: '체중 관리와 심장 건강에 도움을 주며, 독특한 쓴맛을 내는 성분이 인슐린 안정을 도와줍니다.', en: 'Excellent for weight management and heart health.' },
        funFact: { ko: '자몽은 처음 발견되었을 당시 너무 신기하게 생겨서 "금지된 과일"이라 불리기도 했답니다.', en: 'Originally called the "forbidden fruit" when first discovered!' },
        tip: { ko: '설탕 대신 소금을 아주 조금만 뿌려보세요. 자몽 특유의 쓴맛이 사라지고 단맛이 더 강해진답니다.', en: 'Try salt instead of sugar — it neutralizes the bitterness.' }
    },
    'passionfruit': {
        rabbit: 'Passion_fruit.png',
        name: { ko: '백향과 토끼', en: 'Passion Fruit' },
        nutrients: { ko: '비타민 C, 식이섬유, 철분', en: 'Vitamin C, Fiber, Iron' },
        benefits: { ko: '식이섬유가 매우 풍부해 장 건강에 좋으며, 스트레스를 줄이고 마음을 편안하게 해줍니다.', en: 'Supports healthy digestion and glowing skin. Calming effect.' },
        funFact: { ko: '백 가지 향이 난다고 해서 "백향과"라고도 불러요. 향기가 정말 매력적인 과일이죠.', en: 'Name given by missionaries due to the flower\'s unique look.' },
        tip: { ko: '껍질이 쭈글쭈글해질 때까지 기다리세요. 그때가 가장 달콤하고 향이 진할 때입니다.', en: 'Wait until skin is wrinkled — that’s when it’s sweetest.' }
    },
    'papaya': {
        rabbit: 'papaya.png',
        name: { ko: '파파야 토끼', en: 'Papaya' },
        nutrients: { ko: '파파인, 비타민 A, 비타민 C', en: 'Papain, Vitamin A, Vitamin C' },
        benefits: { ko: '천연 소화제인 파파인 효소가 풍부해 속이 편한 과일이에요. 피부 상처 회복에도 아주 좋습니다.', en: 'Contains papain for easy digestion. Great for skin wounds.' },
        funFact: { ko: '콜럼버스는 파파야를 너무 달콤하고 맛있어서 "천사의 과일"이라고 불렀답니다.', en: 'Columbus called it the "fruit of the angels".' },
        tip: { ko: '안에 있는 검은 씨앗도 먹을 수 있어요! 약간 매콤한 맛이 나서 샐러드에 뿌려 먹기도 합니다.', en: 'The black seeds are edible and have a peppery taste!' }
    },
    'coconut': {
        rabbit: 'coconut.png',
        name: { ko: '코코넛 토끼', en: 'Coconut' },
        nutrients: { ko: '칼륨, 철분, 미네랄', en: 'Potassium, Iron, Manganese' },
        benefits: { ko: '천연 이온음료인 코코넛 워터는 수분을 즉각 공급해주며, 건강한 지방은 빠른 에너지를 줍니다.', en: 'Nature\'s sports drink for hydration. Provides quick energy.' },
        funFact: { ko: '열매, 줄기, 잎까지 모든 부분을 쓸 수 있어서 "생명의 나무(Tree of Life)"라 불립니다.', en: 'The coconut tree is known as the "Tree of Life".' },
        tip: { ko: '코코넛을 흔들어보세요! 물소리가 찰랑찰랑 많이 들릴수록 신선하고 수분이 가득한 상태입니다.', en: 'Shake it! If you hear water sloshing, it\'s fresh.' }
    },
    'lychee': {
        rabbit: 'Lychee.png',
        name: { ko: '리치 토끼', en: 'Lychee' },
        nutrients: { ko: '비타민 C, 구리, 칼륨', en: 'Vitamin C, Copper, Potassium' },
        benefits: { ko: '비타민 C 폭탄 과일로 혈액 순환을 돕고 심혈관 건강을 튼튼하게 지켜줍니다.', en: 'A powerhouse of Vitamin C, promotes blood circulation.' },
        funFact: { ko: '고대 중국에서 리치는 로맨스의 상징이었어요. 황제들이 사랑하는 이의 마음을 얻기 위해 바쳤답니다.', en: 'In ancient China, it was considered a symbol of romance.' },
        tip: { ko: '껍질을 벗겨 살짝 얼려 먹어보세요! 더운 날 시원하고 달콤한 최고의 천연 간식이 됩니다.', en: 'Peel and freeze lychees for a sweet frozen treat.' }
    },
    'mangosteen': {
        rabbit: 'Mangosteen.png',
        name: { ko: '망고스틴 토끼', en: 'Mangosteen' },
        nutrients: { ko: '크산톤, 비타민 C, 마그네슘', en: 'Xanthones, Vitamin C, Magnesium' },
        benefits: { ko: '과일의 여왕이라 불리며, 강력한 항산화 성분인 크산톤이 노화 방지와 질병 예방을 돕습니다.', en: 'The "Queen of Fruits" contains rare xanthones, powerful antioxidants.' },
        funFact: { ko: '영국의 빅토리아 여왕이 신선한 망고스틴을 맛보고 싶어 큰 상금을 걸었다는 유명한 일화가 있어요.', en: 'Legend says Queen Victoria offered a reward for fresh mangosteen.' },
        tip: { ko: '열매 바닥에 있는 꽃잎 모양 개수와 안의 과육 조각 개수가 항상 똑같답니다. 신기하죠?', en: 'The number of petals on the bottom tells you the number of wedges inside!' }
    },
    'melon': {
        rabbit: 'melon.png',
        name: { ko: '멜론 토끼', en: 'Melon' },
        nutrients: { ko: '비타민 A, 칼륨, 베타카로틴', en: 'Vitamin A, Potassium, Beta-carotene' },
        benefits: { ko: '90%가 수분이며 풍부한 비타민 A는 피부 미용과 눈 건강에 아주 좋습니다.', en: '90% water and packed with Vitamin A, amazing for skin and eyes.' },
        funFact: { ko: '멜론은 사실 오이, 호박, 수박과 같은 가족이에요! 채소처럼 땅에서 자라는 과일이랍니다.', en: 'Melons are in the same botanical family as cucumbers and pumpkins!' },
        tip: { ko: '크기에 비해 묵직한 것이 과즙이 더 많아요. 꼭지 반대편에서 달콤한 향이 나면 잘 익은 겁니다.', en: 'Heavy feels juicier. Smell the stem end for sweet aroma.' }
    },
    'jackfruit': {
        rabbit: 'jackfruit.png',
        name: { ko: '잭후르츠 토끼', en: 'Jackfruit' },
        nutrients: { ko: '식물성 단백질, 비타민 B6, 칼륨', en: 'Protein, Vitamin B6, C, Potassium' },
        benefits: { ko: '과일 중 단백질 함량이 가장 높아 채식가들에게 인기예요. 지속적인 에너지를 공급해줍니다.', en: 'The highest-protein fruit in the world. Great meat substitute.' },
        funFact: { ko: '나무에서 자라는 과일 중 세계에서 제일 커요! 한 알의 무게가 자그마치 40kg이 넘기도 합니다.', en: 'The largest tree-borne fruit in the world, reaching up to 100 pounds!' },
        tip: { ko: '고기 대신 요리할 때는 향신료를 듬뿍 쓰세요. 양념을 아주 잘 흡수해서 고기와 비슷한 맛이 납니다.', en: 'Use plenty of spices — its neutral flavor absorbs seasonings perfectly.' }
    },
    'sugarapple': {
        rabbit: 'Sugar_Apple.png',
        name: { ko: '슈가애플 토끼', en: 'Sugar Apple' },
        nutrients: { ko: '비타민 B6, 비타민 C, 마그네슘', en: 'Vitamin C, Vitamin B6, Magnesium' },
        benefits: { ko: '설탕처럼 달콤하고 부드러운 식감이 일품이에요. 비타민 B6가 풍부해 기분을 좋게 만들어줍니다.', en: 'Great for heart health and boosting your mood. B6 regulates chemicals.' },
        funFact: { ko: '모양이 석가모니의 머리를 닮았다고 해서 "석가"라고도 불러요. 커스터드 크림 같은 맛이 난답니다.', en: 'Known for its sweet, creamy, custard-like texture.' },
        tip: { ko: '손으로 만졌을 때 말랑말랑하고 쉽게 갈라지면 가장 맛있게 잘 익은 최고의 상태입니다.', en: 'When soft and easy to pull apart, it\'s perfectly ripe.' }
    },
    'rambutan': {
        rabbit: 'Rambutan.png',
        name: { ko: '람부탄 토끼', en: 'Rambutan' },
        nutrients: { ko: '철분, 구리, 망간, 비타민 C', en: 'Vitamin C, Iron, Copper, Manganese' },
        benefits: { ko: '철분과 비타민 C가 많아 빈혈 예방에 좋으며, 우리 몸의 자연 치유 능력을 높여줍니다.', en: 'High in Vitamin C and iron, helps prevent anemia.' },
        funFact: { ko: '"람부탄"은 말레이어로 머리카락을 뜻해요. 껍질에 난 털이 머리카락 같아서 붙여진 이름이죠.', en: 'Name comes from the Malay word "rambut," which means hair!' },
        tip: { ko: '겉의 털이 말랑말랑하니 겁내지 마세요! 손톱이나 칼로 살짝 잘라 껍질을 벗기면 달콤한 알맹이가 나와요.', en: 'The hair is soft! Just cut the skin and peel it back.' }
    }
};

let CURRENT_LANG = 'en';
let FRUIT_DATA = {}; // Will be populated based on language

function applyLanguage() {
    let browserLang = 'en';
    try {
        browserLang = navigator.language || navigator.userLanguage || 'en';
    } catch (e) { console.warn("Language detection failed", e); }

    const lang = (typeof browserLang === 'string' && browserLang.startsWith('ko')) ? 'ko' : 'en';
    CURRENT_LANG = lang;
    const s = GLOBAL_STRINGS[lang];

    // Populate FRUIT_DATA
    for (const key in LOCALIZED_FRUIT_DATA) {
        const d = LOCALIZED_FRUIT_DATA[key];
        FRUIT_DATA[key] = {
            rabbit: d.rabbit,
            name: d.name[lang],
            nutrients: d.nutrients[lang],
            benefits: d.benefits[lang],
            funFact: d.funFact[lang],
            tip: d.tip[lang]
        };
    }
}

// Unified Asset Path Helper
function getFruitAssetPath(fruitKey) {
    if (!FRUIT_DATA[fruitKey]) return '';
    return `assets/${encodeURIComponent(FRUIT_DATA[fruitKey].rabbit)}`;
}

// Initialize on load
applyLanguage();
