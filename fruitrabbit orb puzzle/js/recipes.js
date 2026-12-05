/**
 * Fruit Rabbit Orb Puzzle - 50+ Premium Health Juice Recipes Database
 * 100% nutritionally-backed, fruit, vegetable, and nut wellness juice directory.
 */

const recipes = [
    {
        id: 1,
        name: "반짝반짝 루테인 쥬스",
        emoji: "🥕🫐🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "당근 1개, 블루베리 15알, 땅콩 6알",
        benefitTitle: "👁️ 시력 보호 및 눈 건조증 예방",
        nutrition: "베타카로틴, 안토시아닌, 불포화지방",
        description: "당근의 베타카로틴은 체내에서 비타민 A로 변환되어 안구의 망막 건강을 지키고 야맹증을 효과적으로 예방합니다. 블루베리의 풍부한 안토시아닌은 눈의 피로를 유발하는 활성 산소를 제거해 시력 저하를 방지하며, 땅콩의 풍부한 불포화지방산은 안구 건조증을 예방하여 항상 촉촉한 눈을 유지하도록 해줍니다.",
        gradient: "linear-gradient(135deg, rgba(251, 146, 60, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)",
        border: "rgba(251, 146, 60, 0.45)"
    },
    {
        id: 2,
        name: "폴짝폴짝 관절 쥬스",
        emoji: "🥦🥝🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "브로콜리 1/4개, 골드키위 1개, 땅콩 6알",
        benefitTitle: "🦵 연골 강화 및 관절염 예방",
        nutrition: "설포라판, 비타민 C, 칼슘, 마그네슘",
        description: "브로콜리의 설포라판 성분은 관절 파괴를 유발하는 염증성 효소의 작용을 원천 억제하여 관절 연골을 튼튼하게 지켜줍니다. 키위의 높은 비타민 C는 연골의 핵심 구성 성분인 콜라겐 합성을 강력하게 촉진하며, 캐슈넛에 듬뿍 들어있는 마그네슘과 칼슘은 뼈를 밀도 높게 형성해 골다공증 예방에 기여합니다.",
        gradient: "linear-gradient(135deg, rgba(74, 222, 128, 0.2) 0%, rgba(234, 179, 8, 0.2) 100%)",
        border: "rgba(74, 222, 128, 0.45)"
    },
    {
        id: 3,
        name: "튼튼쑥쑥 카르티닌 쉐이크",
        emoji: "🍌🥛🥜",
        category: "과일 + 견과류 + 요거트",
        ingredients: "바나나 1개, 저지방 플레인요거트 100ml, 땅콩 6알",
        benefitTitle: "🦴 뼈 밀도 회복 및 근육 세포 재생",
        nutrition: "칼륨, 단백질, 칼슘, 불포화지방산",
        description: "바나나에 풍부한 칼륨은 몸속 나트륨을 원활하게 배출해주어 소변으로 뼈의 칼슘 성분이 빠져나가는 것을 효과적으로 차단합니다. 아몬드에 가득한 비타민 E와 불포화지방산은 뼈를 이루는 성분을 보호해주고, 고칼슘 요거트는 성장에 필수적인 근육 형성과 뼈 세포를 재생하는 시너지를 일으킵니다.",
        gradient: "linear-gradient(135deg, rgba(253, 224, 71, 0.2) 0%, rgba(244, 63, 94, 0.1) 100%)",
        border: "rgba(253, 224, 71, 0.45)"
    },
    {
        id: 4,
        name: "혈관 탄탄 레드 쥬스",
        emoji: "🍎🍅🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "빨간 사과 1/2개, 토마토 1개, 땅콩 5알",
        benefitTitle: "❤️ 혈압 조절 및 혈관 노화 방지",
        nutrition: "라이코펜, 펙틴, 플라보노이드, 아연",
        description: "토마토를 빨갛게 만드는 라이코펜은 혈관 내 악성 LDL 콜레스테롤이 산화되어 축적되는 것을 전면 억제하고 혈관 벽을 청소합니다. 사과의 수용성 식이섬유인 펙틴은 나쁜 담즙산을 흡수해 체외로 끌고 나가 혈중 혈압 상승을 완충해주며, 피칸의 항산화 성분은 혈관 내피 세포의 노화를 원천 차단해줍니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(249, 115, 22, 0.2) 100%)",
        border: "rgba(239, 68, 68, 0.45)"
    },
    {
        id: 5,
        name: "뇌가 똑똑 브레인 가디언",
        emoji: "🫐🍌🥜",
        category: "과일 + 견과류",
        ingredients: "야생 블루베리 한 컵, 바나나 1/2개, 땅콩 6알",
        benefitTitle: "🧠 두뇌 활동 자극 및 치매 예방",
        nutrition: "안토시아닌, 플라보노이드, 레시틴",
        description: "블루베리의 폴리페놀 화합물은 뇌 신경 세포 간의 정상적인 신호 전달 속도를 극대화하여 기억력을 크게 끌어올려 줍니다. 땅콩에 풍부하게 탑재된 레시틴과 비타민 E 성분은 혈뇌장벽을 통과해 뇌막 세포의 산화를 방지하며 치매 유발 물질을 억제함으로써 지적 명료성을 상시 공급해줍니다.",
        gradient: "linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%)",
        border: "rgba(99, 102, 241, 0.45)"
    },
    {
        id: 6,
        name: "피로 타파 구연산 부스터",
        emoji: "🍋🍊🥝",
        category: "과일 + 과일",
        ingredients: "레몬 1/2개, 오렌지 1개, 키위 1개",
        benefitTitle: "🔋 만성 피로 해결 및 젖산 배출",
        nutrition: "구연산, 비타민 C, 리모넨",
        description: "레몬과 오렌지에 아주 정교하게 포진된 천연 구연산 성분은 우리 몸속 에너지 대사인 크렙스 회로(TCA cycle)를 활발히 가동하여, 근육 통증과 무기력증을 유발하는 노폐물인 젖산을 빠르게 땀이나 소변으로 산화 및 배출시킵니다. 키위의 고밀도 비타민 C는 신진대사 피로 저항 세포를 강력히 보충합니다.",
        gradient: "linear-gradient(135deg, rgba(250, 204, 21, 0.2) 0%, rgba(249, 115, 22, 0.2) 100%)",
        border: "rgba(250, 204, 21, 0.45)"
    },
    {
        id: 7,
        name: "속 편한 장내 가드 쥬스",
        emoji: "🍏🥑🥛",
        category: "과일 + 채소 + 요거트",
        ingredients: "풋사과 1/2개, 아보카도 1/2개, 유산균 요거트 100ml",
        benefitTitle: "🥬 장내 유익균 증식 및 소화 촉진",
        nutrition: "펙틴, 올레산, 프로바이오틱스, 무기질",
        description: "풋사과의 타닌과 펙틴 성분은 장내 유익균들의 최고의 먹이(프리바이오틱스)가 되어 장벽 유해 물질을 완벽 분해하고 위장 운동을 규칙적으로 돕습니다. 아보카도의 식물성 유익 불포화지방산인 올레산은 소화관 내부 점막을 윤활하게 코팅하여 거친 노폐물을 장 밖으로 쉽게 밀어내는 역할을 해줍니다.",
        gradient: "linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(14, 165, 233, 0.2) 100%)",
        border: "rgba(34, 197, 94, 0.45)"
    },
    {
        id: 8,
        name: "빛나는 광채 콜라겐 업",
        emoji: "🍓🍌🥜",
        category: "과일 + 견과류",
        ingredients: "딸기 6알, 바나나 1/2개, 땅콩 5알",
        benefitTitle: "✨ 피부 노화 차단 및 콜라겐 유지",
        nutrition: "엘라그산, 비타민 E, 비오틴",
        description: "딸기의 강력한 천연 폴리페놀 성분인 엘라그산(Ellagic Acid)은 햇빛 자외선(UVB)에 노출되어 나타나는 장벽 손상과 세포막 손상을 원천 억제하여 주름 생성을 철저히 방어합니다. 바나나와 아몬드에 고밀도 함유된 비타민 E는 활성산소 산화작용을 억제해 탄력적이고 매끄러운 피부 광채를 만들어 줍니다.",
        gradient: "linear-gradient(135deg, rgba(244, 63, 94, 0.2) 0%, rgba(251, 146, 60, 0.15) 100%)",
        border: "rgba(244, 63, 94, 0.45)"
    },
    {
        id: 9,
        name: "활력 만점 에너자이저",
        emoji: "🍑🥜🥛",
        category: "과일 + 견과류 + 요거트",
        ingredients: "복숭아 1/2개, 땅콩 6알, 아몬드브리즈 150ml",
        benefitTitle: "💪 활성 산소 제거 및 전신 활력 부여",
        nutrition: "아스파라긴산, 비타민 E, 아연, 무기질",
        description: "복숭아에 많이 포함된 천연 아스파라긴산은 간 기능 피로 회복과 아세트알데히드 대사를 가속하며 무기력증을 막아줍니다. 캐슈넛과 아몬드 우유에 함유된 질 좋은 필수 아미노산 성분은 세포 하나하나에 ATP 에너지 합성을 일으켜 만성 피로와 세포 사멸을 방어하고 매끄러운 하루의 활력을 불어넣습니다.",
        gradient: "linear-gradient(135deg, rgba(244, 114, 182, 0.2) 0%, rgba(251, 191, 36, 0.15) 100%)",
        border: "rgba(244, 114, 182, 0.45)"
    },
    {
        id: 10,
        name: "혈당 방패 그린 가디언",
        emoji: "🥦🥝🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "브로콜리 1/4개, 그린키위 1개, 땅콩 5알",
        benefitTitle: "🩸 인슐린 감수성 개선 및 혈당 안정",
        nutrition: "크롬, 마그네슘, 수용성 섬유질, 설포라판",
        description: "브로콜리의 크롬 성분은 인슐린의 작용 기작을 보완하여 포도당이 혈액 속에 둥둥 떠다니는 대신 세포 내로 잘 유입될 수 있도록 세포막 감수성을 크게 촉진합니다. 키위의 풍부한 천연 저혈당 지수(Low GI) 섬유질은 탄수화물의 장내 위 흡수 속도를 서서히 늦추어, 혈당이 치솟는 쇼크 현상을 예방합니다.",
        gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(101, 163, 13, 0.2) 100%)",
        border: "rgba(16, 185, 129, 0.45)"
    },
    {
        id: 11,
        name: "부종 쏙쏙 무지개 쥬스",
        emoji: "🍌🍉🥜",
        category: "과일 + 견과류",
        ingredients: "바나나 1개, 수박 1조각, 땅콩 5알",
        benefitTitle: "💧 이뇨 작용 및 몸속 부종 노폐물 배출",
        nutrition: "시트룰린, 칼륨, 플라보노이드",
        description: "수박에 다량 포함된 특수 아미노산인 시트룰린(Citrulline)은 간에서 신장으로 이어지는 오르니틴 회로를 가동하여, 세포 내 질소 노폐물을 무독성의 요소로 배출하는 강력한 이뇨 효능을 가집니다. 바나나 속의 천연 수용성 칼륨과 만나 불필요하게 뭉친 체내 세포막 수분을 신장 필터로 털어내어 부종을 해결합니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(253, 224, 71, 0.2) 100%)",
        border: "rgba(239, 68, 68, 0.35)"
    },
    {
        id: 12,
        name: "뼈대 있는 칼슘 킹 쥬스",
        emoji: "🥦🍊🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "브로콜리 1/4개, 귤 1개, 땅콩 5알",
        benefitTitle: "🦴 조골세포 활성화 및 연령별 골 소실 저지",
        nutrition: "비타민 K, 헤스페리딘, 칼슘, 인",
        description: "브로콜리 속 풍부한 칼슘과 무기질 성분은 시너지 영양소인 비타민 K의 유기 작용을 통해 뼈 구조 외부로 무기물이 방출되는 것을 막고 골 기질에 칼슘이 직접 흡착되도록 합니다. 귤의 감귤 플라보노이드 성분(헤스페리딘)은 파골 세포의 골 흡수 작용을 억제하고 건강한 골밀도를 완벽히 세워줍니다.",
        gradient: "linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(249, 115, 22, 0.2) 100%)",
        border: "rgba(34, 197, 94, 0.4)"
    },
    {
        id: 13,
        name: "위장을 쓸어주는 안심 쥬스",
        emoji: "🍎🥦🥝",
        category: "과일 + 채소",
        ingredients: "사과 1/2개, 브로콜리 1/4개, 골드키위 1개",
        benefitTitle: "🛡️ 위점막 보호 및 위궤양 상처 예방",
        nutrition: "비타민 U, 카로티노이드, 에스텔 효소",
        description: "브로콜리와 사과의 껍질 부근에 분포한 비타민 U(메틸메티오닌설포늄)는 위 점막 혈류량을 증대하여 위산 과다로 생긴 점막 상처를 촉진 치료하고, 궤양으로 발전하는 악성 변형을 예방합니다. 키위 고유의 액티니딘 단백질 분해 효소는 위장에 몰려 있는 소화 부담을 해소하여 편안한 장벽을 지탱해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(16, 185, 129, 0.2) 100%)",
        border: "rgba(16, 185, 129, 0.4)"
    },
    {
        id: 14,
        name: "젊음 리턴 코엔자임 스무디",
        emoji: "🍒🥑🥜",
        category: "과일 + 견과류",
        ingredients: "체리 10알, 아보카도 1/2개, 땅콩 6알",
        benefitTitle: "🧬 세포 유전자 활성 산소 손상 억제",
        nutrition: "안토시아닌, 글루타치온, 비타민 E, 아연",
        description: "체리의 안토시아닌은 DNA 나선 손상을 야기하는 유해한 산화 라디칼을 중화하여 만성 노화 발현율을 대폭 억제합니다. 아보카도와 아몬드가 자랑하는 천연 글루타치온(Glutathione)은 체내 강력한 글루타치온 퍼옥시다제 효소계의 활성을 극대화하여 우리 신체 세포 내부의 손상 주기를 역치 수준으로 늦춥니다.",
        gradient: "linear-gradient(135deg, rgba(225, 29, 72, 0.2) 0%, rgba(13, 148, 136, 0.2) 100%)",
        border: "rgba(225, 29, 72, 0.45)"
    },
    {
        id: 15,
        name: "나트륨 청소 펌프 스무디",
        emoji: "🍌🥑🥜",
        category: "과일 + 견과류",
        ingredients: "바나나 1개, 아보카도 1/2개, 땅콩 5알",
        benefitTitle: "🧬 혈압 안정화 및 고혈압 유발 염증 방어",
        nutrition: "고칼륨, 불포화 오일, 플라보노이드",
        description: "바나나와 아보카도는 자연계 최고의 고칼륨 공급원입니다. 이 두 조합은 신장의 나트륨-칼륨 펌프 작용을 전례 없이 가속해, 세포 내 과량 충전된 소금기와 수분을 혈류 바깥으로 청소합니다. 피칸의 알파 토코페롤 성분은 혈관 내벽 세포의 부식과 상처를 회복시켜 혈류 저항 수치를 안정시킵니다.",
        gradient: "linear-gradient(135deg, rgba(253, 224, 71, 0.18) 0%, rgba(20, 184, 166, 0.18) 100%)",
        border: "rgba(20, 184, 166, 0.4)"
    },
    {
        id: 16,
        name: "새콤달콤 미네랄 비약",
        emoji: "🍓🍋🥜",
        category: "과일 + 견과류",
        ingredients: "딸기 6알, 레몬 1/4개, 땅콩 5알",
        benefitTitle: "🩸 철분 흡수 촉진 및 빈혈 구제",
        nutrition: "엽산, 비타민 C, 구리, 망간, 마그네슘",
        description: "레몬과 딸기에 포화 수준으로 탑재된 비타민 C는 우리 장 내에서 난용성 비헴철(식물성 철분)을 흡수가 용이한 수용성 이가 철로 빠르게 환원시켜 소장 점막 흡수율을 3배 이상 배가시킵니다. 캐슈넛에 풍부한 구리와 무기 아연 성분은 헤모글로빈 중심핵 결합을 완벽하게 지원해 빈혈을 근본적으로 극복합니다.",
        gradient: "linear-gradient(135deg, rgba(244, 63, 94, 0.2) 0%, rgba(234, 179, 8, 0.15) 100%)",
        border: "rgba(244, 63, 94, 0.45)"
    },
    {
        id: 17,
        name: "아침을 여는 화이버 쉐이크",
        emoji: "🍏🍌🥜",
        category: "과일 + 견과류",
        ingredients: "아오리사과 1/2개, 바나나 1/2개, 땅콩 5알",
        benefitTitle: "💩 배변 주기 안정화 및 장내 독소 흡착 배출",
        nutrition: "애플펙틴, 프락토올리고당, 식이섬유",
        description: "사과의 세포벽 성분인 펙틴과 바나나의 저항성 전분은 대장에서 물을 흡수해 변의 용적을 적당히 팽창시키고 연동 운동의 임계 압력을 자극합니다. 장벽 곳곳에 정체된 유해 담즙산 및 납 등의 중금속 성분을 스펀지처럼 유기적으로 묶어 장관 바깥으로 깔끔하고 건강하게 밀어내 소화를 원활하게 해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(132, 204, 22, 0.2) 0%, rgba(250, 204, 21, 0.15) 100%)",
        border: "rgba(132, 204, 22, 0.4)"
    },
    {
        id: 18,
        name: "눈부신 아발론 안토시아닌",
        emoji: "🍇🍒🥜",
        category: "과일 + 견과류",
        ingredients: "적포도 10알, 체리 8알, 땅콩 5알",
        benefitTitle: "👁️ 황반 변성 억제 및 주변 시력 유지",
        nutrition: "안토시아닌-3-글루코사이드, 레스베라트롤",
        description: "포도 씨앗과 껍질에 가득한 레스베라트롤은 안구 내부 망막의 혈류량을 정밀 개선하여 허혈성 시력 세포 사멸을 철저히 방어합니다. 체리의 고농도 안토시아닌-3-글루코사이드는 빛 자극을 시신경 전위 신호로 연산 변환하는 망막 전위 메커니즘을 복원해 황반 세포의 변성 저항을 증가시킵니다.",
        gradient: "linear-gradient(135deg, rgba(147, 51, 234, 0.2) 0%, rgba(219, 39, 119, 0.2) 100%)",
        border: "rgba(147, 51, 234, 0.45)"
    },
    {
        id: 19,
        name: "청청 혈액 필터 쥬스",
        emoji: "🥦🍅🥑",
        category: "과일 + 채소",
        ingredients: "브로콜리 1/4개, 완숙 토마토 1개, 아보카도 1/2개",
        benefitTitle: "🩸 동맥경화 유발 콜레 차단 및 심장 혈전 방지",
        nutrition: "엽록소, 사포닌, 라이코펜, 루테인",
        description: "브로콜리의 천연 엽록소(클로로필)는 장벽에서 다이옥신 등 지용성 노폐물을 흡착 배출하고, 토마토의 라이코펜 성분은 동맥벽 엘라스틴 성분을 보존하여 탄성을 유지시킵니다. 아보카도의 식물성 오일은 고밀도 지단백질(HDL)을 늘려 혈관 플라크의 혈관 내 침착과 파열로 인한 심장 혈전 형성을 완전히 예방합니다.",
        gradient: "linear-gradient(135deg, rgba(5, 150, 105, 0.2) 0%, rgba(220, 38, 38, 0.18) 100%)",
        border: "rgba(5, 150, 105, 0.4)"
    },
    {
        id: 20,
        name: "아연 듬뿍 활력 온 오프 쥬스",
        emoji: "🍌🍑🥜",
        category: "과일 + 견과류",
        ingredients: "바나나 1/2개, 황도복숭아 1/2개, 호두 3알",
        benefitTitle: "🧬 남성 및 여성 세포 호르몬 밸런스 회복",
        nutrition: "셀레늄, 불포화 지방산, 구연산, 유기 무기질",
        description: "복숭아의 유기 아미노산 성분은 간의 글루쿠론산 대사를 도와 피로 산물을 빠르게 분해합니다. 바나나의 뇌 신경전달물질 원료인 트립토판 성분은 두뇌 안정을 돕고, 호두에 듬뿍 포함된 식물성 셀레늄과 필수 마그네슘은 인체 성장 호르몬 및 성호르몬 샘 세포의 활력과 분비 항상성을 정상화합니다.",
        gradient: "linear-gradient(135deg, rgba(251, 146, 60, 0.2) 0%, rgba(253, 224, 71, 0.15) 100%)",
        border: "rgba(251, 146, 60, 0.4)"
    },
    {
        id: 21,
        name: "위장벽 카라페이스 쥬스",
        emoji: "🥕🥦🥛",
        category: "과일 + 채소 + 요거트",
        ingredients: "당근 1/2개, 브로콜리 1/4개, 유기농 요거트 120ml",
        benefitTitle: "🛡️ 헬리코박터균 생장 억제 및 천연 소화벽 강화",
        nutrition: "비타민 U, 카로틴, 비피더스 유산균",
        description: "당근에 응축된 베타카로틴 성분은 위장관 내강 면역의 핵심인 IgA 면역글로불린 수용체 세포의 생성을 촉진해 병원균의 침입을 억제합니다. 브로콜리의 위염 완화 설포라판과 요거트의 풍부한 생유산균은 소화기 질환인 만성 급성 위염 및 역류성 식도염의 염증인자 경로를 제어합니다.",
        gradient: "linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(74, 222, 128, 0.18) 100%)",
        border: "rgba(249, 115, 22, 0.4)"
    },
    {
        id: 22,
        name: "두뇌 부스팅 시냅스 스파크",
        emoji: "🍓🍇🥜",
        category: "과일 + 견과류",
        ingredients: "딸기 4알, 포도 8알, 피칸 3알",
        benefitTitle: "🧠 뇌혈관 미세 혈류 복원 및 인지 능력 개선",
        nutrition: "피세틴, 안토시아닌, 레스베라트롤, 아연",
        description: "딸기에서 발견되는 천연 플라보노이드 '피세틴(Fisetin)'은 뇌 신경 가소성 메커니즘을 지원해 노령 뇌의 장기 기억 회로망 유지를 도모합니다. 포도의 폴리페놀 레스베라트롤 성분은 뇌 모세혈관의 산화 질소 생성을 안정화하여 뇌로 공급되는 혈류와 산소 포화 수치를 극대화시킵니다.",
        gradient: "linear-gradient(135deg, rgba(219, 39, 119, 0.18) 0%, rgba(139, 92, 246, 0.18) 100%)",
        border: "rgba(219, 39, 119, 0.4)"
    },
    {
        id: 23,
        name: "골관절염 프리벤터 쥬스",
        emoji: "🍒🥦🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "체리 12알, 브로콜리 1/4개, 캐슈넛 6알",
        benefitTitle: "🦵 무릎 요산 결정 분해 및 염증 통증 소각",
        nutrition: "시아니딘, 카테킨, 설포라판, 칼슘",
        description: "체리의 핵심 빨간 색소인 시아니딘은 체내 급격한 요산 농도를 떨어뜨려 관절 연골에 뾰족한 요산염 결정이 결착되는 통증성 통풍을 억제합니다. 브로콜리의 항염 물질과 캐슈넛 속의 아연 성분은 무릎 관절 주머니 점막의 대식세포가 염증성 단백질(TNF-α)을 발산하는 현상을 원천 차단해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(159, 18, 57, 0.2) 0%, rgba(34, 197, 94, 0.18) 100%)",
        border: "rgba(159, 18, 57, 0.4)"
    },
    {
        id: 24,
        name: "핑크 레이디 수분 쥬스",
        emoji: "🍑🍉🥜",
        category: "과일 + 견과류",
        ingredients: "복숭아 1/2개, 수박 1조각, 아몬드 6알",
        benefitTitle: "✨ 진피층 수분 장벽 보강 및 미백 케어",
        nutrition: "카테킨, 펙틴, 아미노산, 오메가-3",
        description: "복숭아에 듬뿍 든 천연 유기산과 비타민 C 복합체는 자외선 노출 시 멜라닌 색소 합성을 주도하는 티로시나제 효소의 산화를 정밀 제어하여 미백에 기여합니다. 수박의 풍부한 전해질과 수분 성분은 아몬드의 식물성 천연 지방산 장벽과 작용해 진피 장벽의 탈수 현상을 보충하고 주름을 예방합니다.",
        gradient: "linear-gradient(135deg, rgba(244, 114, 182, 0.18) 0%, rgba(239, 68, 68, 0.18) 100%)",
        border: "rgba(244, 114, 182, 0.4)"
    },
    {
        id: 25,
        name: "천연 해독 구연산 필터",
        emoji: "🍋🍇🥑",
        category: "과일 + 과일 + 아보카도",
        ingredients: "레몬 1/2개, 적포도 8알, 아보카도 1/2개",
        benefitTitle: "🧪 간내 해독 2단계 활성화 및 담즙 배출",
        nutrition: "구연산, 글루타치온, 레스베라트롤",
        description: "레몬의 천연 아미노 구연산은 간세포의 에너지 대사 효율을 보충합니다. 아보카도의 강력한 천연 트리펩타이드 '글루타치온'은 간의 2단계 포합 해독(Conjugation) 경로에 보조 효소로 작용하여 유기 중금속, 환경 호르몬성 독소를 신장 필터를 통해 원활하게 배출하도록 청소해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(234, 179, 8, 0.15) 0%, rgba(13, 148, 136, 0.18) 100%)",
        border: "rgba(13, 148, 136, 0.4)"
    },
    {
        id: 26,
        name: "인슐린 레스큐 그린 스펙트럼",
        emoji: "🍏🥦🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "청사과 1/2개, 브로콜리 1/4개, 아몬드 5알",
        benefitTitle: "🩸 식후 인슐린 과다 방출 완충 및 혈관 수축 방지",
        nutrition: "크로모글리케이트, 펙틴, 불포화 지방, 마그네슘",
        description: "청사과 껍질의 펙틴질과 브로콜리의 미세 고식이섬유 조직은 장 내 유미즙의 흐름을 젤화하여 당분 확산 점도를 증가시킵니다. 이는 식후 포도당의 탄수화물 흡수 곡선을 부드럽게 완화하여 췌장의 인슐린 과다 분비 쇼크를 완충하고 세포막의 포도당 소모 대사율을 우수하게 정돈합니다.",
        gradient: "linear-gradient(135deg, rgba(101, 163, 13, 0.2) 0%, rgba(22, 163, 74, 0.18) 100%)",
        border: "rgba(101, 163, 13, 0.45)"
    },
    {
        id: 27,
        name: "신장 활력 솔트 배니셔",
        emoji: "🍊🍉🥜",
        category: "과일 + 견과류",
        ingredients: "오렌지 1/2개, 수박 1조각, 피칸 3알",
        benefitTitle: "💧 체내 염증성 나트륨 강제 배출 및 사구체 여과 보조",
        nutrition: "시트룰린, 칼륨, 플라보노이드, 셀레늄",
        description: "수박의 고유 아미노산 시트룰린 성분은 혈류 내 산화질소를 방출해 신장의 사구체 모세혈관 내부 직경을 넓혀 줍니다. 오렌지의 무기 이온 칼륨 성분은 굳어진 혈관 벽의 긴장을 늦추고, 과량 적체된 소금 이온을 신장 필터 세포를 통해 시원하게 혈관 외곽으로 탈수 방출하게 설계되었습니다.",
        gradient: "linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(220, 38, 38, 0.15) 100%)",
        border: "rgba(249, 115, 22, 0.4)"
    },
    {
        id: 28,
        name: "뼈 든든 하이퍼 믹스",
        emoji: "🥦🥛🥜",
        category: "채소 + 견과류 + 요거트",
        ingredients: "브로콜리 1/4개, 캐슈넛 5알, 저지방 요거트 100ml",
        benefitTitle: "🦴 파골세포 분화 억제 및 대퇴골 강도 유지",
        nutrition: "칼슘, 비타민 D, 설포라판, 필수 아미노산",
        description: "요거트 속의 고체 칼슘과 비타민 D 복합체는 소장 점막의 능동 수송계 단백질을 자극해 칼슘이 혈관 내로 완벽히 흡수되도록 합니다. 브로콜리의 설포라판은 뼈를 깎아내는 유해 물질인 파골세포의 과잉 분화 신호 전달 경로를 제어하여 중장년층의 대퇴골 및 요추 밀도 저하를 견고하게 저지합니다.",
        gradient: "linear-gradient(135deg, rgba(74, 222, 128, 0.18) 0%, rgba(244, 244, 245, 0.18) 100%)",
        border: "rgba(74, 222, 128, 0.4)"
    },
    {
        id: 29,
        name: "위장 평정 알로인 쉴드",
        emoji: "🍎🥦🥑",
        category: "과일 + 채소",
        ingredients: "사과 1/2개, 브로콜리 1/4개, 아보카도 1/2개",
        benefitTitle: "🛡️ 역류성 식도염 상처 예방 및 만성 소화불량 정복",
        nutrition: "뮤신 대용, 설포라판, 펙틴, 올레산",
        description: "브로콜리의 설포라판 성분은 강력한 천연 살균 효능으로 위암 발병 요소인 헬리코박터 파이롤리균의 활성을 유의미하게 억제합니다. 사과의 수용성 펙틴 겔과 아보카도의 부드러운 불포화 불소 오일은 장 상피 내강 점막을 보수하여 역류 위산으로 인한 부식을 차단하고 장의 부드러운 가스 팽창을 완화시킵니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(34, 197, 94, 0.18) 100%)",
        border: "rgba(34, 197, 94, 0.4)"
    },
    {
        id: 30,
        name: "안티 옥시던트 타임리스",
        emoji: "🫐🍒🥜",
        category: "과일 + 견과류",
        ingredients: "블루베리 20알, 체리 10알, 호두 2알",
        benefitTitle: "🧬 미토콘드리아 내 독소 소거 및 장기적 회춘",
        nutrition: "폴리페놀, 안토시아닌, 비타민 E, 코엔자임 Q",
        description: "체리와 블루베리의 농축 카테킨, 안토시아닌은 일상생활 및 스트레스로 뇌와 간 내부 미토콘드리아에 수시로 퇴적되는 배기가스 같은 활성산소 독소를 안전하고 빠르게 산화시킵니다. 호두의 항산화제 비타민 E는 이를 받아들여 세포 지질막의 갈변 변성(지질 과산화)을 최종 단계에서 안전하게 종결시킵니다.",
        gradient: "linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(225, 29, 72, 0.2) 100%)",
        border: "rgba(99, 102, 241, 0.45)"
    },
    {
        id: 31,
        name: "모세혈관 헬스 엑셀",
        emoji: "🍊🍒🥑",
        category: "과일 + 아보카도",
        ingredients: "오렌지 1/2개, 체리 10알, 아보카도 1/2개",
        benefitTitle: "👁️ 망막 미세 순환 개선 및 시력 노화 예방",
        nutrition: "비타민 P(루틴), 헤스페리딘, 글루타치온, 무기 구리",
        description: "오렌지 껍질 내벽의 천연 비타민 P 복합체인 '헤스페리딘' 성분은 모세혈관의 투과성을 조절하여 혈액 누수를 방지하고 망막 동맥 세포 장벽을 보강합니다. 체리의 활성 물질들과 아보카도의 불포화 천연 지질은 안구 신경총의 수축을 완화해 시각세포로 공급되는 신선한 산소 유입량을 대폭 개선합니다.",
        gradient: "linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(244, 114, 182, 0.18) 100%)",
        border: "rgba(249, 115, 22, 0.4)"
    },
    {
        id: 32,
        name: "동맥 청소 라이코 아포",
        emoji: "🍅🥑🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "토마토 1개, 아보카도 1/2개, 아몬드 5알",
        benefitTitle: "🩸 플라크 침착 저지 및 혈행 청정화",
        nutrition: "라이코펜, 모노 불포화지방산, 올레산, 레시틴",
        description: "토마토의 고밀도 라이코펜은 아보카도의 천연 불포화 오일 기질과 함께 섭취 시 생체 이용 및 십이지장 내 유화 흡수율이 4배 이상 극대화됩니다. 이는 혈장 내 산화된 LDL 콜레스테롤 입자를 강력히 제어해 혈액 장벽의 부유물을 맑게 소거함으로써 동맥경화 플라크 침착을 완벽하게 예방해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(13, 148, 136, 0.18) 100%)",
        border: "rgba(239, 68, 68, 0.4)"
    },
    {
        id: 33,
        name: "브레인 뉴런 스티뮬레이터",
        emoji: "🫐🍌🥜",
        category: "과일 + 견과류",
        ingredients: "블루베리 15알, 바나나 1/2개, 호두 3알",
        benefitTitle: "🧠 뇌 신경 성장 인자 촉진 및 기억력 강화",
        nutrition: "안토시아닌, 트립토판, 알파-리놀렌산, 붕소",
        description: "호두에 다량 내장된 필수 붕소와 오메가-3 오일은 뇌 세포 사이의 가교막 윤활을 도와 정보 전달 통로인 시냅스 발화율을 자극합니다. 바나나에서 유도된 트립토판은 마음을 조절하는 세로토닌의 생성을 촉진해 일상적인 스트레스로 손상받은 해마 기억 중추 신경망 세포의 자멸을 철저하게 방어합니다.",
        gradient: "linear-gradient(135deg, rgba(79, 70, 229, 0.2) 0%, rgba(234, 179, 8, 0.15) 100%)",
        border: "rgba(79, 70, 229, 0.45)"
    },
    {
        id: 34,
        name: "천연 진통 살리실 쥬스",
        emoji: "🍓🥦🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "딸기 8알, 브로콜리 1/4개, 캐슈넛 6알",
        benefitTitle: "🦵 말초 신경 염증 억제 및 골관절염 통증 경감",
        nutrition: "살리실산 유도체, 비타민 C, 아연, 퀴놀산",
        description: "딸기 속에 자연 설계된 메틸 살리실산 성분은 체내 통증 및 만성 열증 유도 효소인 COX-2를 안정적으로 저지하는 아스피린과 흡사한 천연 소염 작용을 지닙니다. 브로콜리의 항염 설포라판과 캐슈넛 속 미량 아연은 염증성 백혈구 이동을 다듬어 부어오른 관절 마디의 압박감을 편안하게 덜어줍니다.",
        gradient: "linear-gradient(135deg, rgba(244, 63, 94, 0.18) 0%, rgba(34, 197, 94, 0.18) 100%)",
        border: "rgba(244, 63, 94, 0.4)"
    },
    {
        id: 35,
        name: "자외선 디펜스 멜라케어",
        emoji: "🍒🍉🥜",
        category: "과일 + 견과류",
        ingredients: "체리 10알, 수박 1조각, 아몬드 6알",
        benefitTitle: "✨ 멜라닌 과생성 차단 및 자외선 피부 홍반 치유",
        nutrition: "엘라그산, 시트룰린, 알파-토코페롤, 비타민 E",
        description: "수박의 고농도 천연 시트룰린은 자외선 자극으로 유발된 혈관 내 산화 피로를 말끔히 완충하여 홍반을 진정시킵니다. 체리의 시아니딘과 아몬드의 활성 비타민 E 지질은 피부 외벽의 지질 장벽 산화를 방어하여 멜라닌 모세포가 과도하게 검은 색소를 합성해 피부를 그을리게 만드는 것을 강력히 저지해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(225, 29, 72, 0.18) 0%, rgba(251, 191, 36, 0.15) 100%)",
        border: "rgba(225, 29, 72, 0.4)"
    },
    {
        id: 36,
        name: "간 기능 구제 간 가디언",
        emoji: "🍏🥑🥛",
        category: "과일 + 아보카도 + 요거트",
        ingredients: "풋사과 1/2개, 아보카도 1/2개, 수제 요거트 100ml",
        benefitTitle: "🧪 지방간 유발 중성지방 축적 방어 및 간 해독",
        nutrition: "우르솔산, 글루타치온, 무기 크롬, 락토페린",
        description: "풋사과 껍질에 많은 우르솔산은 갈색 지방 유사 활성을 가동하여 간세포 내부의 과량 중성지방 축적과 침착을 대폭 소거합니다. 아보카도에 응축된 강력 항산화 성분인 글루타치온과 요거트 속 단백 분해 인자들은 혈류 공급을 유도하여, 알코올 및 환경 화학 독소 제거 경로를 매끄럽게 청소합니다.",
        gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(14, 165, 233, 0.18) 100%)",
        border: "rgba(16, 185, 129, 0.4)"
    },
    {
        id: 37,
        name: "당뇨 방패 찰나의 화이버",
        emoji: "🥕🥦🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "당근 1/2개, 브로콜리 1/4개, 호두 2알",
        benefitTitle: "🩸 췌장 베타세포 보호 및 췌장 피로 극소화",
        nutrition: "식물성 불포화 유지, 미세 셀룰로오스, 카로틴",
        description: "호두의 건강한 오메가-3와 당근 및 브로콜리의 풍부한 카로티노이드 성분은 췌장 아일렛 세포의 만성 자유라디칼 스트레스를 제거하여 정상적인 인슐린 합성 및 보관 환경을 영양학적으로 보존합니다. 또한 혈류 내 당분이 일시적으로 솟구치는 당뇨 위험 현상을 찰나의 지연 흡수력으로 보호합니다.",
        gradient: "linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(34, 197, 94, 0.18) 100%)",
        border: "rgba(249, 115, 22, 0.4)"
    },
    {
        id: 38,
        name: "혈관 노폐물 자석 쥬스",
        emoji: "🍏🍅🥑",
        category: "과일 + 채소",
        ingredients: "풋사과 1/2개, 토마토 1개, 아보카도 1/2개",
        benefitTitle: "🩸 관상동맥 협착 유발 플라크 흡수 배출",
        nutrition: "애플 펙틴, 라이코펜, 모노 에놀성 오일, 아르기닌",
        description: "풋사과의 고유 펙틴 성분은 소장 말단에서 동맥 경화를 유도하는 나쁜 콜레스테롤 배설 경로를 자극하여 전신 혈중 농도를 효율적으로 줄여줍니다. 토마토의 라이코펜과 아보카도의 부드러운 올레익 지방 성분은 전신 모세관 벽의 헐거워진 유격 세포를 견고하게 조여 혈관 염증을 미연에 퇴치시킵니다.",
        gradient: "linear-gradient(135deg, rgba(34, 197, 94, 0.18) 0%, rgba(220, 38, 38, 0.15) 100%)",
        border: "rgba(34, 197, 94, 0.4)"
    },
    {
        id: 39,
        name: "관절 윤활유 뮤신 스무디",
        emoji: "🍌🍑🥜",
        category: "과일 + 견과류",
        ingredients: "바나나 1개, 복숭아 1/2개, 캐슈넛 5알",
        benefitTitle: "🦵 무릎 관절 강막 점액 생성 및 마찰 마모 저지",
        nutrition: "유기황 화합물, 칼륨, 무기 칼슘, 비타민 B6",
        description: "복숭아의 고밀도 미네랄들과 바나나의 마그네슘 이온은 뼈와 연골 구조 결합을 고도화하는 필수 조효소로 기능합니다. 캐슈넛에 탑재된 미네랄 마그네슘과 불포화 유지 성분은 무릎 관절강 세포의 세포막 내벽을 활성화하여 관절 마모를 유발하는 내부 마찰을 방어하고 통증을 부드럽게 완충합니다.",
        gradient: "linear-gradient(135deg, rgba(253, 224, 71, 0.18) 0%, rgba(244, 114, 182, 0.18) 100%)",
        border: "rgba(244, 114, 182, 0.4)"
    },
    {
        id: 40,
        name: "DNA 리페어 스위치",
        emoji: "🥦🍇🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "브로콜리 1/4개, 머루포도 10알, 호두 2알",
        benefitTitle: "🧬 발암 유발 세포 돌연변이 및 세포 손상 억제",
        nutrition: "설포라판, 메틸화 엽산, 레스베라트롤, 알파-리놀렌산",
        description: "브로콜리의 설포라판은 인체 세포 내부의 해독 및 항산화 수용체인 'Nrf2 트랜스크립션' 경로를 활성화해 수백 개의 수호 유전자를 일깨웁니다. 머루포도에 가득한 강력한 안토시아닌, 호두의 오메가-3와 결합하여 유전 복제 과정 중 일어나는 찰나의 염기 배열 오류 손상을 매끄럽게 교정 치료합니다.",
        gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(139, 92, 246, 0.18) 100%)",
        border: "rgba(16, 185, 129, 0.4)"
    },
    {
        id: 41,
        name: "소화불량 소각 쥬스",
        emoji: "🍋🥝🥛",
        category: "과일 + 요거트",
        ingredients: "레몬 1/4개, 골드키위 1개, 유기산 요거트 120ml",
        benefitTitle: "🥬 저위산성 소화 불량 증대 및 펩신 활성화",
        nutrition: "천연 구연산, 액티니딘, 유산균, 천연 효소",
        description: "골드키위의 강력한 단백 분해 효소인 '액티니딘(Actinidin)'은 육류 및 고지방 단백질이 위장에서 굳어져 일으키는 더부룩함을 완벽히 녹여 소장 내 소화 효율을 끌어올립니다. 레몬의 풍부한 구연산은 위장 pH 균형을 미세 보정하여 소화 효소 펩신을 깨워 상쾌한 가스 배출을 확실히 인도합니다.",
        gradient: "linear-gradient(135deg, rgba(234, 179, 8, 0.18) 0%, rgba(244, 244, 245, 0.18) 100%)",
        border: "rgba(234, 179, 8, 0.4)"
    },
    {
        id: 42,
        name: "황반 방패 나이트 아머",
        emoji: "🥕🍇🥑",
        category: "과일 + 채소 + 아보카도",
        ingredients: "당근 1/2개, 적포도 10알, 아보카도 1/2개",
        benefitTitle: "👁️ 청색광 필터링 및 시각 수용 세포 사멸 방지",
        nutrition: "루테인, 베타카로틴, 지아잔틴, 올레산 불포화지방",
        description: "당근의 풍부한 카로틴 성분은 아보카도의 부드러운 천연 식물성 불포화지방과 연계할 때 우리 몸으로 흡수되는 양이 약 6배나 늘어납니다. 이는 눈 황반부 중심의 지아잔틴 밀도를 회복시켜 스마트폰 및 디지털기기에서 나오는 파란 청색광을 물리적으로 안전하게 걸러내어 망막 피로를 종식시킵니다.",
        gradient: "linear-gradient(135deg, rgba(249, 115, 22, 0.18) 0%, rgba(168, 85, 247, 0.18) 100%)",
        border: "rgba(249, 115, 22, 0.4)"
    },
    {
        id: 43,
        name: "골밀도 홀딩 쉴드 쥬스",
        emoji: "🥦🍊🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "브로콜리 1/4개, 한라봉 1/2개, 피칸 3알",
        benefitTitle: "🦴 파골 전구세포 신호 차단 및 폐경기 뼈 강도 유지",
        nutrition: "비타민 K1, 구연산 칼슘, 헤스페리딘, 플라보노이드",
        description: "브로콜리 속 식물성 비타민 K1은 골기질 내 뼈 형성을 완성하는 단백질인 오스테오칼신을 정밀 합성하여 칼슘이 뼈 밖으로 새어 나가지 않고 골 구조물에 결착하게 만듭니다. 한라봉의 풍부한 헤스페리딘과 구연산은 칼슘 이온화 및 활성화를 지원해 중장년 및 고령층의 골소실을 완벽히 방어합니다.",
        gradient: "linear-gradient(135deg, rgba(34, 197, 94, 0.18) 0%, rgba(249, 115, 22, 0.18) 100%)",
        border: "rgba(34, 197, 94, 0.4)"
    },
    {
        id: 44,
        name: "위 점막 세라믹 가드",
        emoji: "🍏🥦🥑",
        category: "과일 + 채소",
        ingredients: "풋사과 1/2개, 브로콜리 1/4개, 아보카도 1/2개",
        benefitTitle: "🛡️ 위산 과다 염증 완화 및 장내 수축력 증강",
        nutrition: "우르솔산, 설포라판, 올레오일 단백, 미세 섬유소",
        description: "브로콜리에 농축 탑재된 설포라판과 사과의 우르솔산은 소화기관 장벽의 항산화 효소 군을 자극하여 만성적인 위장 가스 팽만과 위점막 미세 미란성 염증 상처를 치료합니다. 아보카도의 올레산 성분은 장 운동 연동 세포를 부드럽게 코팅하고 윤활 자극하여 편안하고 안전한 배설을 이끌어 냅니다.",
        gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(34, 197, 94, 0.18) 100%)",
        border: "rgba(16, 185, 129, 0.4)"
    },
    {
        id: 45,
        name: "뇌 신경 미엘린 프로텍트",
        emoji: "🫐🍒🥜",
        category: "과일 + 견과류",
        ingredients: "야생 블루베리 한 컵, 체리 6알, 호두 3알",
        benefitTitle: "🧠 뇌 신경 수초 회복 및 연령별 망각 차단",
        nutrition: "안토시아닌-3-루티노사이드, 리놀렌산, 붕소, 인",
        description: "호두에 다량 내재된 인지질 성분과 유기 붕소는 뇌신경 세포를 포장하는 보호막 피막인 '미엘린(Myelin)' 수초의 분해 현상을 완벽 차단하여 뇌 정보 전달 손실과 치매 발현율을 철저히 억제합니다. 블루베리와 체리의 고지방 뇌막 복구 성분들은 기억과 집중력 중추의 활성을 정교히 자극합니다.",
        gradient: "linear-gradient(135deg, rgba(79, 70, 229, 0.18) 0%, rgba(244, 114, 182, 0.18) 100%)",
        border: "rgba(79, 70, 229, 0.4)"
    },
    {
        id: 46,
        name: "심장 관류 혈류 엑셀",
        emoji: "🍅🍊🥑",
        category: "과일 + 채소",
        ingredients: "토마토 1개, 귤 1개, 아보카도 1/2개",
        benefitTitle: "❤️ 관상동맥 탄성 보존 및 혈관 내피 세포 복원",
        nutrition: "라이코펜, 헤스페리딘, 모노엔올산, 레시틴",
        description: "토마토의 붉은 라이코펜 성분과 아보카도의 부드러운 올레익 지방 성분은 혈장 내 유해 유리기 침착을 제거하여 동맥의 고유 탄성인 엘라스틴 구조를 보존합니다. 귤의 모세혈관 수호 성분인 헤스페리딘과 만나 시너지를 내며 관상동맥으로 가는 미세 혈액 공급량을 늘려 심장 쇼크 및 협심증 위험을 차단합니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(249, 115, 22, 0.18) 100%)",
        border: "rgba(239, 68, 68, 0.4)"
    },
    {
        id: 47,
        name: "세포 리셋 에너지 쥬스",
        emoji: "🍌🥝🥛",
        category: "과일 + 요거트",
        ingredients: "바나나 1개, 그린키위 1개, 그릭 요거트 100ml",
        benefitTitle: "🔋 신진대사 효소 고 활성화 및 일상 무기력 소각",
        nutrition: "천연 아미노산, 아미노 요산 억제 칼륨, 비타민 B군",
        description: "요거트 속 가득한 락토프리 천연 유청 유익 단백질은 전신 근세포 재생을 직접 지원합니다. 바나나와 키위 속의 압도적인 천연 칼륨 이온과 비타민 B 복합체 성분들은 우리 몸 세포 하나하나가 에너지를 만들 때 꼭 쓰이는 ATP 에너지 대사 효소를 일깨워 만성적인 권태와 세포 무기력을 완전히 없애줍니다.",
        gradient: "linear-gradient(135deg, rgba(253, 224, 71, 0.18) 0%, rgba(244, 244, 245, 0.18) 100%)",
        border: "rgba(253, 224, 71, 0.4)"
    },
    {
        id: 48,
        name: "진피 장벽 엘라스틴 세이버",
        emoji: "🍓🍌🥜",
        category: "과일 + 견과류",
        ingredients: "딸기 6알, 바나나 1/2개, 아몬드 6알",
        benefitTitle: "✨ 진피 콜라겐 파괴 효소 불활성 및 장벽 탄력 복구",
        nutrition: "엘라그산, 판테놀 원료, 비오틴, 비타민 E",
        description: "딸기의 강력한 황산화제 엘라그산 성분은 자외선 공격으로 진피 내부 콜라겐 단백질을 쪼개 주름을 만드는 유해 활성 효소(MMP-1)의 활동을 완벽하게 차단합니다. 아몬드 속 천연 식물성 천연 오일과 비오틴 비타민은 두텁고 건강한 표피 피부 수분 장벽을 세워 피부 갈라짐과 건조함을 극복합니다.",
        gradient: "linear-gradient(135deg, rgba(244, 63, 94, 0.18) 0%, rgba(251, 191, 36, 0.18) 100%)",
        border: "rgba(244, 63, 94, 0.4)"
    },
    {
        id: 49,
        name: "염증 아웃 설포라판 쉴드",
        emoji: "🥦🥝🥜",
        category: "과일 + 채소 + 견과류",
        ingredients: "브로콜리 1/4개, 키위 1개, 캐슈넛 6알",
        benefitTitle: "🦵 윤활막 면역 불균형 복원 및 관절 염증 경로 억제",
        nutrition: "설포라판, 비타민 C, 칼슘, 마그네슘, 무기 아연",
        description: "브로콜리의 유효 성분인 설포라판은 인체의 만성 관절 염증 경로(NF-kB)를 차단하는 데 탁월한 효과가 있습니다. 키위 속의 강력한 식물 비타민 C와 캐슈넛의 필수 천연 아연은 닳아 없어져 가는 연골 구조의 조밀한 단백 기질을 재조립하여 마디 통증과 염증으로 생기는 관절 붓기를 완화해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(34, 197, 94, 0.18) 0%, rgba(234, 179, 8, 0.18) 100%)",
        border: "rgba(34, 197, 94, 0.4)"
    },
    {
        id: 50,
        name: "신장 정화 수분 플러시",
        emoji: "🍉🍋🥜",
        category: "과일 + 견과류",
        ingredients: "수박 1조각, 레몬 1/4개, 피칸 4알",
        benefitTitle: "💧 이뇨 기능 사구체 보강 및 잔류 소금기 탈수",
        nutrition: "시트룰린, 구연산 칼륨, 토코페롤, 미량 원소",
        description: "수박의 강력 이뇨 촉진 유기 아미노산 '시트룰린' 성분은 전신 혈관계 긴장도를 완충해 줍니다. 레몬의 풍부한 천연 구연산과 만나 소변으로 배설되어야 할 칼슘 이온이 신장에서 결석화되어 굳어지는 것을 원천 억제하며 피칸의 아르기닌과 불포화 에스테르는 신장 사구체 모세혈관 내부 노폐물을 깨끗이 쓸어내립니다.",
        gradient: "linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(234, 179, 8, 0.18) 100%)",
        border: "rgba(239, 68, 68, 0.4)"
    },
    {
        id: 51,
        name: "에이지 케어 텔로미어 실",
        emoji: "🍒🥑🥜",
        category: "과일 + 견과류",
        ingredients: "체리 8알, 아보카도 1/2개, 아몬드 5알",
        benefitTitle: "🧬 수명 유전자 텔로미어 마모 저항 및 피부 수축 복원",
        nutrition: "시아니딘, 글루타치온, 미네랄 셀레늄, 비타민 E",
        description: "체리의 강력 폴리페놀 복합체는 유전 물질의 말단을 보호하는 텔로미어 손상 마모 수치를 대폭 경감시킵니다. 아보카도의 식물성 오일 및 아몬드의 천연 비타민 E와 결합하여 혈액 내 염증인자 농도를 원천 감소시킴으로써 세포 자멸 주기를 늘려 신체를 항상 어리고 건강하게 보수해 줍니다.",
        gradient: "linear-gradient(135deg, rgba(225, 29, 72, 0.18) 0%, rgba(13, 148, 136, 0.18) 100%)",
        border: "rgba(225, 29, 72, 0.4)"
    },
    {
        id: 52,
        name: "인슐린 시그널 복구 쥬스",
        emoji: "🍏🥦🥛",
        category: "과일 + 채소 + 요거트",
        ingredients: "청사과 1/2개, 브로콜리 1/4개, 저지방 요거트 100ml",
        benefitTitle: "🩸 세포막 리셉터 당 유입 촉진 및 전신 혈관 보수",
        nutrition: "우르솔산, 크롬 마그네슘, 식이 섬유 펙틴, 프로바이오틱스",
        description: "청사과의 유기 우르솔산 성분은 전신 근육을 보강하고 인슐린 저항성을 개선하여 식후 세포 내로 포도당이 안정되게 빨려 들아가 대사되게 유도합니다. 브로콜리의 조밀한 무기 마그네슘, 요거트의 단백질은 식후 당 수치의 롤러코스터 혈당 스파이크 현상을 평온하게 다듬어 혈류를 늘 촉촉하고 건강히 유지시킵니다.",
        gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(244, 244, 245, 0.18) 100%)",
        border: "rgba(16, 185, 129, 0.4)"
    }
];

/**
 * ---------------------------------------------------------------------------
 * RECIPE I18N (ko / en / ja — any other language falls back to en)
 * Every human-readable field of every recipe is translated here in full, so
 * no Korean text can leak into the English or Japanese recipe card or the
 * recipe detail modal. Recipe ids match the `recipes` array above.
 * ---------------------------------------------------------------------------
 */

const RECIPE_I18N = {
    en: {
        1: {
            name: "Sparkling Lutein Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "1 carrot, 15 blueberries, 6 peanuts",
            benefitTitle: "👁️ Vision Protection & Dry Eye Prevention",
            nutrition: "Beta-carotene, Anthocyanins, Unsaturated Fats",
            description: "Beta-carotene from carrots is converted into vitamin A in the body, protecting the retina and effectively preventing night blindness. The anthocyanins in blueberries sweep away the free radicals behind eye strain and help hold back vision decline, while the unsaturated fats in peanuts support the tear film so the eyes stay comfortably moist."
        },
        2: {
            name: "Hop-Step Joint Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/4 broccoli, 1 gold kiwi, 6 peanuts",
            benefitTitle: "🦵 Cartilage Support & Arthritis Prevention",
            nutrition: "Sulforaphane, Vitamin C, Calcium, Magnesium",
            description: "Sulforaphane in broccoli suppresses the inflammatory enzymes that erode joint tissue, keeping cartilage firm. The vitamin C in kiwi strongly promotes collagen synthesis, the core building block of cartilage, and the calcium and magnesium in cashews help build dense bone and lower the risk of osteoporosis."
        },
        3: {
            name: "Growing-Strong Carnitine Shake",
            category: "Fruit + Nuts + Yogurt",
            ingredients: "1 banana, 100 ml low-fat plain yogurt, 6 peanuts",
            benefitTitle: "🦴 Bone Density & Muscle Cell Regeneration",
            nutrition: "Potassium, Protein, Calcium, Unsaturated Fats",
            description: "The potassium in bananas helps the body release sodium, which blocks calcium from leaking out of bone into the urine. Vitamin E and unsaturated fats in almonds protect the structures that make up bone, and calcium-rich yogurt works with them to rebuild muscle and bone cells needed for growth."
        },
        4: {
            name: "Firm Vessel Red Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/2 red apple, 1 tomato, 5 peanuts",
            benefitTitle: "❤️ Blood Pressure Control & Vessel Anti-Aging",
            nutrition: "Lycopene, Pectin, Flavonoids, Zinc",
            description: "Lycopene, the pigment that makes tomatoes red, blocks LDL cholesterol from oxidizing and building up in the arteries and helps clean the vessel walls. The soluble fiber pectin in apples binds bile acids and carries them out of the body to ease pressure on blood pressure, while the antioxidants in pecans slow the aging of the endothelial lining."
        },
        5: {
            name: "Smart Brain Guardian",
            category: "Fruit + Nuts",
            ingredients: "1 cup wild blueberries, 1/2 banana, 6 peanuts",
            benefitTitle: "🧠 Brain Activity & Dementia Prevention",
            nutrition: "Anthocyanins, Flavonoids, Lecithin",
            description: "The polyphenols in blueberries speed up signal transmission between nerve cells and give memory a real lift. Lecithin and vitamin E in peanuts cross the blood-brain barrier, protect brain membranes from oxidation and keep intellectual sharpness topped up."
        },
        6: {
            name: "Fatigue-Buster Citric Acid Booster",
            category: "Fruit + Fruit",
            ingredients: "1/2 lemon, 1 orange, 1 kiwi",
            benefitTitle: "🔋 Chronic Fatigue Relief & Lactate Clearance",
            nutrition: "Citric Acid, Vitamin C, Limonene",
            description: "The natural citric acid in lemons and oranges keeps the Krebs cycle (TCA cycle) running briskly, helping the body oxidize and flush lactate, the waste behind muscle ache and fatigue, out through sweat and urine. The dense vitamin C in kiwi replenishes the cells that resist metabolic fatigue."
        },
        7: {
            name: "Comfy Gut Guard Juice",
            category: "Fruit + Veg + Yogurt",
            ingredients: "1/2 green apple, 1/2 avocado, 100 ml probiotic yogurt",
            benefitTitle: "🥬 Gut Flora Growth & Digestion Support",
            nutrition: "Pectin, Oleic Acid, Probiotics, Minerals",
            description: "The tannins and pectin in green apples are ideal food (prebiotics) for beneficial gut bacteria, helping break down harmful substances and keep the stomach moving regularly. Oleic acid, the healthy plant fat in avocado, coats the lining of the digestive tract so rough waste slides out easily."
        },
        8: {
            name: "Radiant Glow Collagen Up",
            category: "Fruit + Nuts",
            ingredients: "6 strawberries, 1/2 banana, 5 peanuts",
            benefitTitle: "✨ Skin Anti-Aging & Collagen Care",
            nutrition: "Ellagic Acid, Vitamin E, Biotin",
            description: "Ellagic acid, the powerful polyphenol in strawberries, suppresses the barrier and cell-membrane damage caused by UVB exposure and firmly defends against wrinkles. Vitamin E, found in high levels in bananas and almonds, blocks oxidative damage from free radicals and leaves skin elastic and radiant."
        },
        9: {
            name: "Full-Power Energizer",
            category: "Fruit + Nuts + Yogurt",
            ingredients: "1/2 peach, 6 peanuts, 150 ml almond milk",
            benefitTitle: "💪 Free Radical Removal & Full-Body Energy",
            nutrition: "Asparagine, Vitamin E, Zinc, Minerals",
            description: "Asparagine, plentiful in peaches, helps the liver recover from fatigue, speeds up the breakdown of acetaldehyde and wards off sluggishness. The quality amino acids in cashews and almond milk drive ATP energy production in every cell, defending against chronic fatigue and cell death and lending steady energy to the day."
        },
        10: {
            name: "Blood Sugar Shield Green Guardian",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/4 broccoli, 1 green kiwi, 5 peanuts",
            benefitTitle: "🩸 Insulin Sensitivity & Steady Blood Sugar",
            nutrition: "Chromium, Magnesium, Soluble Fiber, Sulforaphane",
            description: "Chromium in broccoli supports the way insulin works, raising cell-membrane sensitivity so glucose moves out of the bloodstream and into cells. The low-glycemic fiber in kiwi slows the gut's absorption of carbohydrates and helps prevent sharp blood sugar spikes."
        },
        11: {
            name: "Bloat-Away Rainbow Juice",
            category: "Fruit + Nuts",
            ingredients: "1 banana, 1 slice watermelon, 5 peanuts",
            benefitTitle: "💧 Diuretic Action & Bloat Relief",
            nutrition: "Citrulline, Potassium, Flavonoids",
            description: "Citrulline, the special amino acid abundant in watermelon, drives the ornithine cycle from liver to kidney and has a strong diuretic effect that clears nitrogen waste as harmless urea. Paired with the natural potassium in bananas, it flushes the water trapped between cells through the kidney's filters and eases swelling."
        },
        12: {
            name: "Strong-Frame Calcium King Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/4 broccoli, 1 tangerine, 5 peanuts",
            benefitTitle: "🦴 Bone-Building Cell Activation & Bone Loss Defense",
            nutrition: "Vitamin K, Hesperidin, Calcium, Phosphorus",
            description: "The calcium and minerals in broccoli, helped by vitamin K, stop minerals from leaving the bone structure and help calcium bind directly to the bone matrix. Hesperidin, the citrus flavonoid in tangerines, restrains the bone-resorbing action of osteoclasts and builds healthy bone density."
        },
        13: {
            name: "Gentle Stomach-Sweep Juice",
            category: "Fruit + Veg",
            ingredients: "1/2 apple, 1/4 broccoli, 1 gold kiwi",
            benefitTitle: "🛡️ Stomach Lining Protection & Ulcer Prevention",
            nutrition: "Vitamin U, Carotenoids, Ester Enzymes",
            description: "Vitamin U (methylmethionine sulfonium), found near the skin of broccoli and apples, increases blood flow to the stomach lining, helps heal damage caused by excess acid and prevents it from turning into an ulcer. The actinidin enzyme unique to kiwi eases the digestive load sitting in the stomach and keeps the gut calm."
        },
        14: {
            name: "Youth Return Coenzyme Smoothie",
            category: "Fruit + Nuts",
            ingredients: "10 cherries, 1/2 avocado, 6 peanuts",
            benefitTitle: "🧬 DNA Oxidative Damage Defense",
            nutrition: "Anthocyanins, Glutathione, Vitamin E, Zinc",
            description: "The anthocyanins in cherries neutralize the oxidative radicals that damage the DNA helix and sharply curb the pace of chronic aging. Natural glutathione from avocado and almonds maximizes the activity of the body's glutathione peroxidase system and slows the damage cycle inside cells."
        },
        15: {
            name: "Sodium-Cleaning Pump Smoothie",
            category: "Fruit + Nuts",
            ingredients: "1 banana, 1/2 avocado, 5 peanuts",
            benefitTitle: "🧬 Blood Pressure Balance & Inflammation Defense",
            nutrition: "High Potassium, Unsaturated Oils, Flavonoids",
            description: "Bananas and avocados are among nature's best sources of potassium. Together they accelerate the kidney's sodium-potassium pump, clearing excess salt and water out of the bloodstream. The alpha-tocopherol in pecans repairs corrosion and small injuries in the vessel lining and steadies blood-flow resistance."
        },
        16: {
            name: "Sweet & Tart Mineral Elixir",
            category: "Fruit + Nuts",
            ingredients: "6 strawberries, 1/4 lemon, 5 peanuts",
            benefitTitle: "🩸 Iron Absorption & Anemia Relief",
            nutrition: "Folate, Vitamin C, Copper, Manganese, Magnesium",
            description: "The vitamin C packed into lemons and strawberries reduces hard-to-absorb plant iron into the soluble form the body can take up, lifting absorption in the small intestine by three times or more. The copper and zinc in cashews support the iron core of hemoglobin and address anemia at its root."
        },
        17: {
            name: "Morning Fiber Shake",
            category: "Fruit + Nuts",
            ingredients: "1/2 green apple, 1/2 banana, 5 peanuts",
            benefitTitle: "💩 Regular Bowel Rhythm & Toxin Binding",
            nutrition: "Apple Pectin, Fructooligosaccharides, Dietary Fiber",
            description: "Pectin, the cell-wall fiber in apples, and the resistant starch in bananas absorb water in the colon, adding gentle bulk and stimulating the pressure that starts peristalsis. They also bind harmful bile acids and heavy metals such as lead like a sponge and push them cleanly out of the gut."
        },
        18: {
            name: "Dazzling Avalon Anthocyanin",
            category: "Fruit + Nuts",
            ingredients: "10 red grapes, 8 cherries, 5 peanuts",
            benefitTitle: "👁️ Macular Degeneration Defense & Peripheral Vision",
            nutrition: "Anthocyanin-3-glucoside, Resveratrol",
            description: "Resveratrol, concentrated in grape skins and seeds, improves blood flow inside the retina and defends against the death of oxygen-starved visual cells. The high-dose anthocyanin-3-glucoside in cherries helps restore the retina's conversion of light into nerve signals, raising the macular cells' resistance to degeneration."
        },
        19: {
            name: "Clear-Blue Blood Filter Juice",
            category: "Fruit + Veg",
            ingredients: "1/4 broccoli, 1 vine-ripened tomato, 1/2 avocado",
            benefitTitle: "🩸 Artery Plaque Defense & Clot Prevention",
            nutrition: "Chlorophyll, Saponins, Lycopene, Lutein",
            description: "Natural chlorophyll in broccoli binds fat-soluble waste such as dioxins in the gut and carries it out, while lycopene from tomatoes preserves elastin in the artery wall and keeps it elastic. The plant oils in avocado raise HDL and help prevent plaque from lodging in vessels and rupturing into a clot."
        },
        20: {
            name: "Zinc-Rich Vitality On/Off Juice",
            category: "Fruit + Nuts",
            ingredients: "1/2 banana, 1/2 yellow peach, 3 walnuts",
            benefitTitle: "🧬 Hormone Balance for Men & Women",
            nutrition: "Selenium, Unsaturated Fats, Citric Acid, Trace Minerals",
            description: "The organic amino acids in peaches support glucuronic acid metabolism in the liver and break down fatigue products quickly. Tryptophan from bananas, a raw material for neurotransmitters, helps calm the brain, while the plant selenium and magnesium in walnuts normalize the energy and hormone secretion of growth and sex-hormone cells."
        },
        21: {
            name: "Stomach-Wall Carapace Juice",
            category: "Fruit + Veg + Yogurt",
            ingredients: "1/2 carrot, 1/4 broccoli, 120 ml organic yogurt",
            benefitTitle: "🛡️ H. pylori Defense & Digestive Wall Strength",
            nutrition: "Vitamin U, Carotene, Bifidus Cultures",
            description: "Beta-carotene concentrated in carrots stimulates the production of IgA immune-receptor cells, a core part of immunity in the stomach and intestinal lining, and blocks invading pathogens. Sulforaphane from broccoli and the live cultures in yogurt regulate the inflammatory pathways behind acute and chronic gastritis and reflux esophagitis."
        },
        22: {
            name: "Brain-Boosting Synapse Spark",
            category: "Fruit + Nuts",
            ingredients: "4 strawberries, 8 grapes, 3 pecans",
            benefitTitle: "🧠 Cerebral Microcirculation & Cognitive Support",
            nutrition: "Fisetin, Anthocyanins, Resveratrol, Zinc",
            description: "Fisetin, a natural flavonoid found in strawberries, supports the brain's neural plasticity and helps the aging brain hold onto long-term memory circuits. The polyphenol resveratrol in grapes stabilizes nitric oxide production in the brain's capillaries, maximizing the blood flow and oxygen saturation delivered to the brain."
        },
        23: {
            name: "Osteoarthritis Preventer Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "12 cherries, 1/4 broccoli, 6 cashews",
            benefitTitle: "🦵 Knee Uric Acid Clearance & Pain Relief",
            nutrition: "Cyanidin, Catechins, Sulforaphane, Calcium",
            description: "Cyanidin, the red pigment at the heart of cherries, lowers sudden spikes in uric acid and restrains the painful gout caused when sharp urate crystals lodge in joint cartilage. Anti-inflammatory compounds in broccoli and the zinc in cashews block macrophages in the knee joint capsule from releasing inflammatory proteins (TNF-α)."
        },
        24: {
            name: "Pink Lady Hydration Juice",
            category: "Fruit + Nuts",
            ingredients: "1/2 peach, 1 slice watermelon, 6 almonds",
            benefitTitle: "✨ Dermis Moisture Barrier & Brightening Care",
            nutrition: "Catechins, Pectin, Amino Acids, Omega-3",
            description: "The natural organic acids and vitamin C complex in peaches carefully control the oxidation of tyrosinase, the enzyme that drives melanin production under UV exposure, and support a brighter complexion. The electrolytes and water in watermelon work with the plant fatty-acid barrier from almonds to replenish moisture in the dermis and prevent wrinkles."
        },
        25: {
            name: "Natural Detox Citric Filter",
            category: "Fruit + Fruit + Avocado",
            ingredients: "1/2 lemon, 8 red grapes, 1/2 avocado",
            benefitTitle: "🧪 Liver Phase-II Detox & Bile Flow",
            nutrition: "Citric Acid, Glutathione, Resveratrol",
            description: "The natural citric acid in lemons supports energy metabolism in liver cells. Glutathione, the powerful tripeptide in avocado, acts as a coenzyme in the liver's phase-II conjugation detox pathway, helping clear organic heavy metals and hormone-disrupting toxins smoothly through the kidneys."
        },
        26: {
            name: "Insulin Rescue Green Spectrum",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/2 green apple, 1/4 broccoli, 5 almonds",
            benefitTitle: "🩸 Post-Meal Insulin Buffer & Vessel Protection",
            nutrition: "Chromoglycate, Pectin, Unsaturated Fats, Magnesium",
            description: "The pectin in green apple skin and broccoli's fine fiber structure gel the flow of chyme in the gut, thickening the spread of sugar. That smooths the post-meal glucose absorption curve, cushions the pancreas from an insulin over-release shock and keeps cellular glucose use in good order."
        },
        27: {
            name: "Kidney Vitality Salt Vanisher",
            category: "Fruit + Nuts",
            ingredients: "1/2 orange, 1 slice watermelon, 3 pecans",
            benefitTitle: "💧 Sodium Flush & Glomerular Filtration Support",
            nutrition: "Citrulline, Potassium, Flavonoids, Selenium",
            description: "Citrulline, the signature amino acid in watermelon, releases nitric oxide into the bloodstream and widens the capillaries of the kidney's glomeruli. The mineral potassium in oranges relaxes stiff vessel walls and helps the kidney's filter cells release the excess salt built up in the body."
        },
        28: {
            name: "Solid-Bone Hyper Mix",
            category: "Veg + Nuts + Yogurt",
            ingredients: "1/4 broccoli, 5 cashews, 100 ml low-fat yogurt",
            benefitTitle: "🦴 Osteoclast Suppression & Femur Strength",
            nutrition: "Calcium, Vitamin D, Sulforaphane, Essential Amino Acids",
            description: "The solid calcium and vitamin D in yogurt stimulate the active transport proteins in the small intestine so calcium is fully absorbed into the blood. Sulforaphane in broccoli controls the signals that make osteoclasts — the cells that carve away bone — multiply too fast, firmly holding off the loss of femur and lumbar density in middle age."
        },
        29: {
            name: "Calm Stomach Aloin Shield",
            category: "Fruit + Veg",
            ingredients: "1/2 apple, 1/4 broccoli, 1/2 avocado",
            benefitTitle: "🛡️ Reflux Relief & Chronic Indigestion Care",
            nutrition: "Mucin Substitute, Sulforaphane, Pectin, Oleic Acid",
            description: "Sulforaphane in broccoli has a strong natural antibacterial action that meaningfully suppresses Helicobacter pylori, a factor in stomach cancer. The soluble pectin gel in apples and the smooth unsaturated oils of avocado restore the mucosal lining of the gut, block the erosion caused by refluxing acid and ease gentle gas buildup."
        },
        30: {
            name: "Antioxidant Timeless",
            category: "Fruit + Nuts",
            ingredients: "20 blueberries, 10 cherries, 2 walnuts",
            benefitTitle: "🧬 Mitochondrial Detox & Long-Term Rejuvenation",
            nutrition: "Polyphenols, Anthocyanins, Vitamin E, Coenzyme Q",
            description: "The concentrated catechins and anthocyanins in cherries and blueberries quickly and safely oxidize the free-radical exhaust that daily life and stress leave inside the mitochondria of the brain and liver. Vitamin E from walnuts picks up from there and safely closes out the browning (lipid peroxidation) of cell membranes at the final stage."
        },
        31: {
            name: "Capillary Health Excel",
            category: "Fruit + Avocado",
            ingredients: "1/2 orange, 10 cherries, 1/2 avocado",
            benefitTitle: "👁️ Retinal Microcirculation & Vision Anti-Aging",
            nutrition: "Vitamin P (Rutin), Hesperidin, Glutathione, Copper",
            description: "Hesperidin, the natural vitamin P complex in the inner peel of oranges, regulates capillary permeability, prevents blood leakage and reinforces the cell barrier of the retinal arteries. The active compounds in cherries and the unsaturated plant fats of avocado relax the ocular nerve plexus and greatly improve the fresh oxygen supply reaching the visual cells."
        },
        32: {
            name: "Artery-Cleaning Lyco Avo",
            category: "Fruit + Veg + Nuts",
            ingredients: "1 tomato, 1/2 avocado, 5 almonds",
            benefitTitle: "🩸 Plaque Defense & Clean Blood Flow",
            nutrition: "Lycopene, Monounsaturated Fats, Oleic Acid, Lecithin",
            description: "Eaten together with the natural unsaturated oils of avocado, the dense lycopene in tomatoes becomes up to four times more bioavailable and is emulsified and absorbed far better in the duodenum. That strongly controls oxidized LDL particles in the plasma, clears the floating debris in the blood and fully prevents atherosclerotic plaque from settling."
        },
        33: {
            name: "Brain Neuron Stimulator",
            category: "Fruit + Nuts",
            ingredients: "15 blueberries, 1/2 banana, 3 walnuts",
            benefitTitle: "🧠 Nerve Growth Factor & Memory Boost",
            nutrition: "Anthocyanins, Tryptophan, Alpha-Linolenic Acid, Boron",
            description: "The essential boron and omega-3 oils packed into walnuts lubricate the bridges between brain cells and stimulate the firing rate of synapses, the channels that carry information. Tryptophan from bananas boosts serotonin, the mood regulator, and firmly defends the memory hub of the hippocampus from the cell death that daily stress can cause."
        },
        34: {
            name: "Natural Pain Relief Salicyl Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "8 strawberries, 1/4 broccoli, 6 cashews",
            benefitTitle: "🦵 Nerve Inflammation & Joint Pain Relief",
            nutrition: "Salicylate Derivatives, Vitamin C, Zinc, Quinolinic Acid",
            description: "Methyl salicylate, naturally built into strawberries, works much like aspirin: a gentle natural anti-inflammatory that steadily holds back COX-2, the enzyme behind pain and chronic heat in the body. The anti-inflammatory sulforaphane in broccoli and the trace zinc in cashews calm the movement of inflammatory white blood cells and take the pressure off swollen joints."
        },
        35: {
            name: "UV Defense Melacare",
            category: "Fruit + Nuts",
            ingredients: "10 cherries, 1 slice watermelon, 6 almonds",
            benefitTitle: "✨ Melanin Control & UV Redness Care",
            nutrition: "Ellagic Acid, Citrulline, Alpha-Tocopherol, Vitamin E",
            description: "The high natural citrulline in watermelon thoroughly buffers the oxidative fatigue that UV exposure triggers inside blood vessels and calms redness. Cyanidin from cherries and the active vitamin E oils of almonds defend the lipid barrier of the skin's outer layer and strongly stop melanocytes from overproducing dark pigment and tanning the skin."
        },
        36: {
            name: "Liver Rescue Guardian",
            category: "Fruit + Avocado + Yogurt",
            ingredients: "1/2 green apple, 1/2 avocado, 100 ml homemade yogurt",
            benefitTitle: "🧪 Fatty Liver Defense & Liver Detox",
            nutrition: "Ursolic Acid, Glutathione, Chromium, Lactoferrin",
            description: "Ursolic acid, abundant in green apple peel, triggers brown-fat-like activity and greatly reduces the buildup and deposit of excess triglycerides inside liver cells. The powerful antioxidant glutathione concentrated in avocado and the protein-digesting factors in yogurt improve blood supply and keep the pathways that clear alcohol and environmental chemical toxins running smoothly."
        },
        37: {
            name: "Diabetes Shield Flash Fiber",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/2 carrot, 1/4 broccoli, 2 walnuts",
            benefitTitle: "🩸 Pancreatic Beta-Cell Protection & Pancreas Rest",
            nutrition: "Plant Unsaturated Oils, Fine Cellulose, Carotene",
            description: "The healthy omega-3 in walnuts and the rich carotenoids of carrots and broccoli remove chronic free-radical stress from the pancreatic islet cells, nutritionally preserving normal insulin production and storage. The fine fiber also shields the body with a brief, slow absorption that guards against the sudden sugar surges that raise diabetes risk."
        },
        38: {
            name: "Vessel Waste Magnet Juice",
            category: "Fruit + Veg",
            ingredients: "1/2 green apple, 1 tomato, 1/2 avocado",
            benefitTitle: "🩸 Coronary Plaque Absorption & Clearance",
            nutrition: "Apple Pectin, Lycopene, Monounsaturated Oils, Arginine",
            description: "The pectin unique to green apples stimulates the route that excretes the bad cholesterol behind artery hardening at the end of the small intestine, efficiently lowering its level throughout the blood. Lycopene from tomatoes and the smooth oleic fat of avocado tighten the loosened cells of capillary walls and head off vessel inflammation before it starts."
        },
        39: {
            name: "Joint Lubricant Mucin Smoothie",
            category: "Fruit + Nuts",
            ingredients: "1 banana, 1/2 peach, 5 cashews",
            benefitTitle: "🦵 Knee Joint Fluid & Friction Protection",
            nutrition: "Organic Sulfur Compounds, Potassium, Calcium, Vitamin B6",
            description: "The dense minerals in peaches and the magnesium ions in bananas act as essential coenzymes that refine the structural bonds of bone and cartilage. The magnesium and unsaturated oils in cashews activate the inner membrane of the knee joint cavity, protecting it from the internal friction that wears joints down and gently cushioning pain."
        },
        40: {
            name: "DNA Repair Switch",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/4 broccoli, 10 wild grapes, 2 walnuts",
            benefitTitle: "🧬 Mutation Defense & Cell Damage Protection",
            nutrition: "Sulforaphane, Methylated Folate, Resveratrol, Alpha-Linolenic Acid",
            description: "Sulforaphane in broccoli activates Nrf2, the transcription pathway that serves as the body's detox and antioxidant receptor, waking hundreds of protective genes. Combined with the powerful anthocyanins of wild grapes and the omega-3 of walnuts, it smoothly corrects the single-base errors that occur during DNA replication."
        },
        41: {
            name: "Indigestion Incinerator Juice",
            category: "Fruit + Yogurt",
            ingredients: "1/4 lemon, 1 gold kiwi, 120 ml acidified yogurt",
            benefitTitle: "🥬 Low-Acid Indigestion Relief & Pepsin Activation",
            nutrition: "Natural Citric Acid, Actinidin, Probiotics, Natural Enzymes",
            description: "Actinidin, the potent protein-splitting enzyme in gold kiwi, fully dissolves the heaviness that meat and rich protein leave behind when they sit in the stomach, lifting digestive efficiency in the small intestine. The plentiful citric acid in lemon fine-tunes the stomach's pH balance, wakes the digestive enzyme pepsin and reliably helps trapped gas pass."
        },
        42: {
            name: "Macula Shield Night Armor",
            category: "Fruit + Veg + Avocado",
            ingredients: "1/2 carrot, 10 red grapes, 1/2 avocado",
            benefitTitle: "👁️ Blue-Light Filtering & Photoreceptor Protection",
            nutrition: "Lutein, Beta-carotene, Zeaxanthin, Oleic Unsaturated Fats",
            description: "Eaten with the smooth natural plant fats of avocado, the abundant carotene in carrots is absorbed about six times better. That restores the density of zeaxanthin at the center of the macula, physically and safely filtering the blue light from phones and digital screens and ending retinal fatigue."
        },
        43: {
            name: "Bone Density Holding Shield Juice",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/4 broccoli, 1/2 hallabong mandarin, 3 pecans",
            benefitTitle: "🦴 Osteoclast Signal Block & Post-Menopausal Bone Strength",
            nutrition: "Vitamin K1, Calcium Citrate, Hesperidin, Flavonoids",
            description: "Plant vitamin K1 in broccoli precisely drives osteocalcin, the protein that completes bone formation in the matrix, so calcium binds to the bone structure instead of leaking out. The rich hesperidin and citric acid of hallabong support calcium ionization and activation, fully defending middle-aged and older adults against bone loss."
        },
        44: {
            name: "Stomach Lining Ceramic Guard",
            category: "Fruit + Veg",
            ingredients: "1/2 green apple, 1/4 broccoli, 1/2 avocado",
            benefitTitle: "🛡️ Excess Acid Soothing & Gut Motility",
            nutrition: "Ursolic Acid, Sulforaphane, Oleoyl Protein, Fine Fiber",
            description: "Sulforaphane concentrated in broccoli and the ursolic acid of apples stimulate the antioxidant enzymes of the digestive lining, healing chronic gas bloating and the fine erosive inflammation of the stomach wall. Oleic acid from avocado gently coats and lubricates the cells that move the gut, leading to comfortable and safe digestion."
        },
        45: {
            name: "Brain Myelin Protect",
            category: "Fruit + Nuts",
            ingredients: "1 cup wild blueberries, 6 cherries, 3 walnuts",
            benefitTitle: "🧠 Myelin Recovery & Age-Related Memory Defense",
            nutrition: "Anthocyanin-3-rutinoside, Linolenic Acid, Boron, Phosphorus",
            description: "The phospholipids and organic boron abundant in walnuts completely block the breakdown of myelin, the protective sheath wrapped around nerve cells, firmly restraining the loss of brain signaling and the onset of dementia. The membrane-repairing compounds of blueberries and cherries precisely stimulate the memory and concentration centers."
        },
        46: {
            name: "Heart Perfusion Flow Excel",
            category: "Fruit + Veg",
            ingredients: "1 tomato, 1 tangerine, 1/2 avocado",
            benefitTitle: "❤️ Coronary Elasticity & Endothelial Repair",
            nutrition: "Lycopene, Hesperidin, Monoenoic Acid, Lecithin",
            description: "The red lycopene of tomatoes and the smooth oleic fat of avocado clear harmful free-radical deposits in the plasma and preserve elastin, the artery's own elasticity. Working together with hesperidin, the capillary protector in tangerines, they increase the fine blood supply to the coronary arteries and head off the risk of cardiac shock and angina."
        },
        47: {
            name: "Cell Reset Energy Juice",
            category: "Fruit + Yogurt",
            ingredients: "1 banana, 1 green kiwi, 100 ml Greek yogurt",
            benefitTitle: "🔋 Metabolic Enzyme Boost & Daily Fatigue Relief",
            nutrition: "Natural Amino Acids, Potassium, B Vitamins",
            description: "The lactose-free whey protein packed into yogurt directly supports the regeneration of muscle cells throughout the body. The overwhelming natural potassium and B-vitamin complex of bananas and kiwi wake the ATP metabolic enzymes every cell needs to make energy, completely clearing lingering lethargy and cellular fatigue."
        },
        48: {
            name: "Dermis Barrier Elastin Saver",
            category: "Fruit + Nuts",
            ingredients: "6 strawberries, 1/2 banana, 6 almonds",
            benefitTitle: "✨ Collagen-Breaking Enzyme Control & Elasticity Recovery",
            nutrition: "Ellagic Acid, Panthenol Source, Biotin, Vitamin E",
            description: "The powerful antioxidant ellagic acid in strawberries completely blocks MMP-1, the harmful enzyme that UV exposure uses to split collagen in the dermis and create wrinkles. The natural plant oils and biotin of almonds build a thick, healthy moisture barrier on the surface of the skin and overcome dryness and flaking."
        },
        49: {
            name: "Inflammation-Out Sulforaphane Shield",
            category: "Fruit + Veg + Nuts",
            ingredients: "1/4 broccoli, 1 kiwi, 6 cashews",
            benefitTitle: "🦵 Synovial Immune Balance & Joint Inflammation Control",
            nutrition: "Sulforaphane, Vitamin C, Calcium, Magnesium, Zinc",
            description: "Sulforaphane, the active compound in broccoli, is excellent at blocking the body's chronic joint inflammation pathway (NF-κB). The potent plant vitamin C of kiwi and the essential zinc of cashews rebuild the dense protein matrix of worn cartilage and relieve the joint swelling caused by pain and inflammation."
        },
        50: {
            name: "Kidney Cleanse Hydration Flush",
            category: "Fruit + Nuts",
            ingredients: "1 slice watermelon, 1/4 lemon, 4 pecans",
            benefitTitle: "💧 Diuretic Support & Residual Salt Flush",
            nutrition: "Citrulline, Potassium Citrate, Tocopherol, Trace Elements",
            description: "Citrulline, watermelon's strong natural diuretic amino acid, buffers tension throughout the blood vessels. Together with the plentiful citric acid of lemon it blocks calcium that should leave the body in urine from hardening into kidney stones, while the arginine and unsaturated esters of pecans sweep waste out of the kidney's glomerular capillaries."
        },
        51: {
            name: "Age Care Telomere Seal",
            category: "Fruit + Nuts",
            ingredients: "8 cherries, 1/2 avocado, 5 almonds",
            benefitTitle: "🧬 Telomere Wear Defense & Skin Firmness",
            nutrition: "Cyanidin, Glutathione, Selenium, Vitamin E",
            description: "The powerful polyphenol complex of cherries greatly reduces the wear on telomeres, the protective caps at the ends of our genetic material. Combined with the plant oils of avocado and the natural vitamin E of almonds, it lowers inflammatory markers in the blood at the source and extends the cell life cycle, keeping the body young and healthy."
        },
        52: {
            name: "Insulin Signal Restore Juice",
            category: "Fruit + Veg + Yogurt",
            ingredients: "1/2 green apple, 1/4 broccoli, 100 ml low-fat yogurt",
            benefitTitle: "🩸 Cell Glucose Uptake & Whole-Body Vessel Repair",
            nutrition: "Ursolic Acid, Chromium Magnesium, Pectin Fiber, Probiotics",
            description: "The organic ursolic acid of green apples strengthens muscle throughout the body and improves insulin resistance, guiding glucose steadily into cells after a meal. The fine magnesium of broccoli and the protein of yogurt calm the blood-sugar roller coaster of post-meal spikes and keep blood flow moist and healthy."
        }
    },
    ja: {
        1: {
            name: "キラキラルテインジュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "にんじん1本、ブルーベリー15粒、ピーナッツ6粒",
            benefitTitle: "👁️ 視力保護とドライアイ予防",
            nutrition: "β-カロテン、アントシアニン、不飽和脂肪酸",
            description: "にんじんのβ-カロテンは体内でビタミンAに変わり、網膜の健康を守って夜盲症を効果的に防ぎます。ブルーベリーの豊富なアントシアニンは目の疲れの原因となる活性酸素を取り除いて視力低下を防ぎ、ピーナッツの不飽和脂肪酸はドライアイを防いで目をいつもしっとり保ちます。"
        },
        2: {
            name: "のびのび関節ジュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "ブロッコリー1/4個、ゴールドキウイ1個、ピーナッツ6粒",
            benefitTitle: "🦵 軟骨強化と関節炎予防",
            nutrition: "スルフォラファン、ビタミンC、カルシウム、マグネシウム",
            description: "ブロッコリーのスルフォラファンは関節を壊す炎症酵素の働きを根本から抑え、軟骨を丈夫に守ります。キウイの高いビタミンCは軟骨の主要成分であるコラーゲンの合成を強力に促し、カシューナッツのマグネシウムとカルシウムは骨を高密度に形成して骨粗しょう症の予防に役立ちます。"
        },
        3: {
            name: "すくすくカルニチンシェイク",
            category: "果物 + ナッツ + ヨーグルト",
            ingredients: "バナナ1本、低脂肪プレーンヨーグルト100ml、ピーナッツ6粒",
            benefitTitle: "🦴 骨密度回復と筋細胞の再生",
            nutrition: "カリウム、たんぱく質、カルシウム、不飽和脂肪酸",
            description: "バナナに豊富なカリウムは体内のナトリウムをスムーズに排出し、骨のカルシウムが尿へ抜けるのを効果的に防ぎます。アーモンドのビタミンEと不飽和脂肪酸は骨をつくる成分を守り、高カルシウムのヨーグルトは成長に欠かせない筋肉づくりと骨細胞の再生を後押しします。"
        },
        4: {
            name: "血管タフなレッドジュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "赤りんご1/2個、トマト1個、ピーナッツ5粒",
            benefitTitle: "❤️ 血圧コントロールと血管の老化防止",
            nutrition: "リコピン、ペクチン、フラボノイド、亜鉛",
            description: "トマトを赤くするリコピンは、悪玉LDLコレステロールが酸化して血管にたまるのを全面的に抑え、血管壁をきれいにします。りんごの水溶性食物繊維ペクチンは悪い胆汁酸を吸着して体外へ運び、血圧の上昇をやわらげます。ピーカンの抗酸化成分は血管内皮細胞の老化を根本から防ぎます。"
        },
        5: {
            name: "頭がさえるブレインガーディアン",
            category: "果物 + ナッツ",
            ingredients: "ワイルドブルーベリー1カップ、バナナ1/2本、ピーナッツ6粒",
            benefitTitle: "🧠 脳活動の刺激と認知症予防",
            nutrition: "アントシアニン、フラボノイド、レシチン",
            description: "ブルーベリーのポリフェノールは脳の神経細胞間の信号伝達を速め、記憶力を大きく高めます。ピーナッツに豊富なレシチンとビタミンEは血液脳関門を通って脳膜の酸化を防ぎ、認知症の原因物質を抑えて頭の明晰さを保ちます。"
        },
        6: {
            name: "疲労撃退クエン酸ブースター",
            category: "果物 + 果物",
            ingredients: "レモン1/2個、オレンジ1個、キウイ1個",
            benefitTitle: "🔋 慢性疲労の解消と乳酸の排出",
            nutrition: "クエン酸、ビタミンC、リモネン",
            description: "レモンとオレンジの天然クエン酸は、エネルギー代謝のクエン酸回路（TCA回路）を活発に動かし、筋肉痛や倦怠感の原因となる乳酸を汗や尿として速やかに排出します。キウイの高濃度ビタミンCは新陳代謝の疲労に抵抗する細胞を強力に補います。"
        },
        7: {
            name: "お腹にやさしい腸内ガードジュース",
            category: "果物 + 野菜 + ヨーグルト",
            ingredients: "青りんご1/2個、アボカド1/2個、乳酸菌ヨーグルト100ml",
            benefitTitle: "🥬 腸内善玉菌の増殖と消化促進",
            nutrition: "ペクチン、オレイン酸、プロバイオティクス、ミネラル",
            description: "青りんごのタンニンとペクチンは腸内善玉菌の最高のエサ（プレバイオティクス）となり、腸内の有害物質を分解して胃腸の動きを規則的に整えます。アボカドの植物性不飽和脂肪酸オレイン酸は消化管の粘膜をなめらかにコーティングし、粗い老廃物を腸の外へ押し出します。"
        },
        8: {
            name: "輝くツヤのコラーゲンアップ",
            category: "果物 + ナッツ",
            ingredients: "いちご6粒、バナナ1/2本、ピーナッツ5粒",
            benefitTitle: "✨ 肌の老化防止とコラーゲン維持",
            nutrition: "エラグ酸、ビタミンE、ビオチン",
            description: "いちごの強力な天然ポリフェノール、エラグ酸は紫外線（UVB）によるバリア損傷や細胞膜のダメージを根本から抑え、しわの発生をしっかり防ぎます。バナナとアーモンドに多く含まれるビタミンEは活性酸素の酸化を抑え、弾力のあるなめらかな肌のツヤをつくります。"
        },
        9: {
            name: "元気いっぱいエナジャイザー",
            category: "果物 + ナッツ + ヨーグルト",
            ingredients: "桃1/2個、ピーナッツ6粒、アーモンドミルク150ml",
            benefitTitle: "💪 活性酸素の除去と全身の活力",
            nutrition: "アスパラギン酸、ビタミンE、亜鉛、ミネラル",
            description: "桃に多く含まれる天然アスパラギン酸は肝機能の疲労回復とアセトアルデヒドの代謝を促進し、倦怠感を防ぎます。カシューナッツとアーモンドミルクの良質な必須アミノ酸は、細胞一つひとつのATPエネルギー合成を促して慢性疲労や細胞死を防ぎ、一日中なめらかな活力を満たします。"
        },
        10: {
            name: "血糖値シールドのグリーンガーディアン",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "ブロッコリー1/4個、グリーンキウイ1個、ピーナッツ5粒",
            benefitTitle: "🩸 インスリン感受性の改善と血糖値の安定",
            nutrition: "クロム、マグネシウム、水溶性食物繊維、スルフォラファン",
            description: "ブロッコリーのクロムはインスリンの働きを補い、ブドウ糖が血液中を漂うのではなく細胞内へスムーズに取り込まれるよう、細胞膜の感受性を大きく高めます。キウイの豊富な低GI食物繊維は炭水化物の腸での吸収をゆっくり遅らせ、血糖値が急上昇するショックを防ぎます。"
        },
        11: {
            name: "むくみスッキリ虹色ジュース",
            category: "果物 + ナッツ",
            ingredients: "バナナ1本、スイカ1切れ、ピーナッツ5粒",
            benefitTitle: "💧 利尿作用と体内のむくみ・老廃物の排出",
            nutrition: "シトルリン、カリウム、フラボノイド",
            description: "スイカに多く含まれる特殊なアミノ酸シトルリンは、肝臓から腎臓へつながるオルニチン回路を動かし、細胞内の窒素老廃物を無毒の尿素として排出する強い利尿作用を持ちます。バナナの天然カリウムと合わさって、細胞の間にたまった余分な水分を腎臓のフィルターから押し流し、むくみを解消します。"
        },
        12: {
            name: "骨太カルシウムキングジュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "ブロッコリー1/4個、みかん1個、ピーナッツ5粒",
            benefitTitle: "🦴 骨芽細胞の活性化と年齢別の骨量減少の抑制",
            nutrition: "ビタミンK、ヘスペリジン、カルシウム、リン",
            description: "ブロッコリーの豊富なカルシウムとミネラルは、ビタミンKの働きによって骨構造からミネラルが流出するのを防ぎ、カルシウムを骨基質に直接吸着させます。みかんの柑橘フラボノイド、ヘスペリジンは破骨細胞の骨吸収を抑え、健康な骨密度をしっかり築きます。"
        },
        13: {
            name: "胃をいたわる安心ジュース",
            category: "果物 + 野菜",
            ingredients: "りんご1/2個、ブロッコリー1/4個、ゴールドキウイ1個",
            benefitTitle: "🛡️ 胃粘膜の保護と胃潰瘍の予防",
            nutrition: "ビタミンU、カロテノイド、エステラーゼ酵素",
            description: "ブロッコリーとりんごの皮付近に含まれるビタミンU（メチルメチオニンスルホニウム）は胃粘膜の血流を増やし、胃酸過多による粘膜の傷を早く治し、潰瘍への悪化を防ぎます。キウイ固有のアクチニジンというたんぱく質分解酵素は胃にたまった消化の負担を軽くし、快適な腸の状態を保ちます。"
        },
        14: {
            name: "若さリターン補酵素スムージー",
            category: "果物 + ナッツ",
            ingredients: "チェリー10粒、アボカド1/2個、ピーナッツ6粒",
            benefitTitle: "🧬 細胞の遺伝子を活性酸素の損傷から守る",
            nutrition: "アントシアニン、グルタチオン、ビタミンE、亜鉛",
            description: "チェリーのアントシアニンはDNAのらせん構造を傷つける有害な酸化ラジカルを中和し、慢性老化の進行を大きく抑えます。アボカドとアーモンドの天然グルタチオンは、体内の強力なグルタチオンペルオキシダーゼ酵素系の働きを最大に高め、細胞内の損傷サイクルを大きく遅らせます。"
        },
        15: {
            name: "ナトリウム掃除ポンプスムージー",
            category: "果物 + ナッツ",
            ingredients: "バナナ1本、アボカド1/2個、ピーナッツ5粒",
            benefitTitle: "🧬 血圧の安定化と高血圧を招く炎症の防御",
            nutrition: "高カリウム、不飽和オイル、フラボノイド",
            description: "バナナとアボカドは自然界でも屈指のカリウム供給源です。この組み合わせは腎臓のナトリウム・カリウムポンプを力強く動かし、細胞にたまった余分な塩分と水分を血流の外へ掃き出します。ピーカンのα-トコフェロールは血管内壁の損傷を修復し、血流の抵抗値を安定させます。"
        },
        16: {
            name: "甘酸っぱいミネラルの妙薬",
            category: "果物 + ナッツ",
            ingredients: "いちご6粒、レモン1/4個、ピーナッツ5粒",
            benefitTitle: "🩸 鉄分の吸収促進と貧血の改善",
            nutrition: "葉酸、ビタミンC、銅、マンガン、マグネシウム",
            description: "レモンといちごにたっぷり含まれるビタミンCは、腸で吸収しにくい非ヘム鉄（植物性鉄）を吸収しやすい水溶性の二価鉄へ素早く還元し、小腸での吸収率を3倍以上に高めます。カシューナッツの銅と亜鉛はヘモグロビンの中心核の結合をしっかり支え、貧血を根本から改善します。"
        },
        17: {
            name: "朝をひらくファイバーシェイク",
            category: "果物 + ナッツ",
            ingredients: "青りんご1/2個、バナナ1/2本、ピーナッツ5粒",
            benefitTitle: "💩 排便リズムの安定と腸内毒素の吸着排出",
            nutrition: "アップルペクチン、フラクトオリゴ糖、食物繊維",
            description: "りんごの細胞壁成分ペクチンとバナナのレジスタントスターチは大腸で水分を吸収し、便の量をほどよく増やしてぜん動運動のきっかけとなる圧力を刺激します。腸にたまった有害な胆汁酸や鉛などの重金属をスポンジのように吸着して体外へきれいに押し出し、消化をスムーズにします。"
        },
        18: {
            name: "まばゆいアバロンアントシアニン",
            category: "果物 + ナッツ",
            ingredients: "赤ぶどう10粒、チェリー8粒、ピーナッツ5粒",
            benefitTitle: "👁️ 黄斑変性の抑制と周辺視力の維持",
            nutrition: "アントシアニン-3-グルコシド、レスベラトロール",
            description: "ぶどうの種と皮に豊富なレスベラトロールは目の奥の網膜の血流を細やかに改善し、虚血による視細胞の死をしっかり防ぎます。チェリーの高濃度アントシアニン-3-グルコシドは、光の刺激を視神経の信号に変換する網膜の仕組みを回復させ、黄斑細胞の変性への抵抗力を高めます。"
        },
        19: {
            name: "クリアな血液フィルタージュース",
            category: "果物 + 野菜",
            ingredients: "ブロッコリー1/4個、完熟トマト1個、アボカド1/2個",
            benefitTitle: "🩸 動脈硬化を招くプラークの抑制と心臓血栓の防止",
            nutrition: "クロロフィル、サポニン、リコピン、ルテイン",
            description: "ブロッコリーの天然クロロフィルは腸でダイオキシンなどの脂溶性老廃物を吸着して排出し、トマトのリコピンは動脈壁のエラスチンを保って弾力を維持します。アボカドの植物性オイルはHDLを増やし、血管プラークが血管内に沈着して破裂することで起こる心臓血栓を完全に防ぎます。"
        },
        20: {
            name: "亜鉛たっぷり活力オンオフジュース",
            category: "果物 + ナッツ",
            ingredients: "バナナ1/2本、黄桃1/2個、くるみ3粒",
            benefitTitle: "🧬 男性・女性の細胞ホルモンバランスの回復",
            nutrition: "セレン、不飽和脂肪酸、クエン酸、有機ミネラル",
            description: "桃の有機アミノ酸は肝臓のグルクロン酸代謝を助け、疲労物質を素早く分解します。バナナの神経伝達物質の原料であるトリプトファンは脳を落ち着かせ、くるみに豊富な植物性セレンと必須マグネシウムは、成長ホルモンや性ホルモンを分泌する細胞の活力と分泌のバランスを正常に整えます。"
        },
        21: {
            name: "胃壁カラペースジュース",
            category: "果物 + 野菜 + ヨーグルト",
            ingredients: "にんじん1/2本、ブロッコリー1/4個、有機ヨーグルト120ml",
            benefitTitle: "🛡️ ピロリ菌の増殖抑制と消化壁の強化",
            nutrition: "ビタミンU、カロテン、ビフィズス菌",
            description: "にんじんに凝縮されたβ-カロテンは、胃腸管内の免疫の要であるIgA免疫グロブリン受容体細胞の生成を促し、病原菌の侵入を抑えます。ブロッコリーの胃炎をやわらげるスルフォラファンと、ヨーグルトの豊富な生きた乳酸菌は、慢性・急性胃炎や逆流性食道炎の炎症経路を整えます。"
        },
        22: {
            name: "脳ブーストのシナプススパーク",
            category: "果物 + ナッツ",
            ingredients: "いちご4粒、ぶどう8粒、ピーカン3粒",
            benefitTitle: "🧠 脳血管の微小血流の回復と認知機能の改善",
            nutrition: "フィセチン、アントシアニン、レスベラトロール、亜鉛",
            description: "いちごに見られる天然フラボノイド「フィセチン」は脳の神経可塑性を支え、高齢の脳が長期記憶の回路を保つのを助けます。ぶどうのポリフェノール、レスベラトロールは脳の毛細血管の一酸化窒素の生成を安定させ、脳へ届く血流と酸素飽和度を最大に高めます。"
        },
        23: {
            name: "変形性関節症プリベンタージュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "チェリー12粒、ブロッコリー1/4個、カシューナッツ6粒",
            benefitTitle: "🦵 膝の尿酸結晶の分解と炎症痛の鎮静",
            nutrition: "シアニジン、カテキン、スルフォラファン、カルシウム",
            description: "チェリーの赤い色素の中心であるシアニジンは、体内の急激な尿酸値の上昇を抑え、関節軟骨にとがった尿酸塩の結晶が付着して起こる痛風の痛みを抑えます。ブロッコリーの抗炎症成分とカシューナッツの亜鉛は、膝関節の関節包のマクロファージが炎症性たんぱく質（TNF-α）を放出するのを根本から防ぎます。"
        },
        24: {
            name: "ピンクレディー水分ジュース",
            category: "果物 + ナッツ",
            ingredients: "桃1/2個、スイカ1切れ、アーモンド6粒",
            benefitTitle: "✨ 真皮の水分バリア補強と美白ケア",
            nutrition: "カテキン、ペクチン、アミノ酸、オメガ3",
            description: "桃に豊富な天然の有機酸とビタミンCの複合体は、紫外線でメラニン色素の合成を促すチロシナーゼ酵素の酸化を細やかに抑え、明るい肌に導きます。スイカの豊富な電解質と水分は、アーモンドの植物性脂肪酸のバリアと働き、真皮の水分を補ってしわを防ぎます。"
        },
        25: {
            name: "天然デトックス クエン酸フィルター",
            category: "果物 + 果物 + アボカド",
            ingredients: "レモン1/2個、赤ぶどう8粒、アボカド1/2個",
            benefitTitle: "🧪 肝臓の第2相解毒の活性化と胆汁の排出",
            nutrition: "クエン酸、グルタチオン、レスベラトロール",
            description: "レモンの天然クエン酸は肝細胞のエネルギー代謝を助けます。アボカドの強力なトリペプチド「グルタチオン」は、肝臓の第2相抱合解毒の経路で補酵素として働き、有機重金属や環境ホルモン的な毒素を腎臓のフィルターからスムーズに排出します。"
        },
        26: {
            name: "インスリン救済グリーンスペクトラム",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "青りんご1/2個、ブロッコリー1/4個、アーモンド5粒",
            benefitTitle: "🩸 食後のインスリン過剰分泌の緩和と血管収縮の防止",
            nutrition: "クロモグリケート、ペクチン、不飽和脂肪、マグネシウム",
            description: "青りんごの皮のペクチンとブロッコリーの細かい食物繊維は、腸内の消化物の流れをゲル化して糖の拡散をゆっくりにします。これにより食後のブドウ糖吸収カーブがなめらかになり、膵臓のインスリン過剰分泌のショックをやわらげ、細胞のブドウ糖消費を良好に整えます。"
        },
        27: {
            name: "腎臓活ソルトバニッシャー",
            category: "果物 + ナッツ",
            ingredients: "オレンジ1/2個、スイカ1切れ、ピーカン3粒",
            benefitTitle: "💧 体内のナトリウム排出と糸球体ろ過の補助",
            nutrition: "シトルリン、カリウム、フラボノイド、セレン",
            description: "スイカ固有のアミノ酸シトルリンは血流に一酸化窒素を放出し、腎臓の糸球体毛細血管の内径を広げます。オレンジのミネラル、カリウムは硬くなった血管壁の緊張をゆるめ、たまりすぎた塩分を腎臓のフィルター細胞から血流の外へ排出します。"
        },
        28: {
            name: "骨しっかりハイパーミックス",
            category: "野菜 + ナッツ + ヨーグルト",
            ingredients: "ブロッコリー1/4個、カシューナッツ5粒、低脂肪ヨーグルト100ml",
            benefitTitle: "🦴 破骨細胞の分化抑制と大腿骨の強度維持",
            nutrition: "カルシウム、ビタミンD、スルフォラファン、必須アミノ酸",
            description: "ヨーグルトの固形カルシウムとビタミンDの複合体は、小腸粘膜の能動輸送たんぱく質を刺激してカルシウムを血管内へ完全に吸収させます。ブロッコリーのスルフォラファンは、骨を削る破骨細胞が過剰に分化する信号経路を整え、中高年の大腿骨や腰椎の密度低下をしっかり食い止めます。"
        },
        29: {
            name: "胃の平穏アロインシールド",
            category: "果物 + 野菜",
            ingredients: "りんご1/2個、ブロッコリー1/4個、アボカド1/2個",
            benefitTitle: "🛡️ 逆流性食道炎の予防と慢性消化不良の改善",
            nutrition: "ムチン代替、スルフォラファン、ペクチン、オレイン酸",
            description: "ブロッコリーのスルフォラファンは強い天然の殺菌作用で、胃がんの要因となるヘリコバクター・ピロリ菌の働きを有意に抑えます。りんごの水溶性ペクチンゲルとアボカドのなめらかな不飽和オイルは、腸の上皮粘膜を修復して逆流した胃酸による浸食を防ぎ、腸のガスの張りをやわらげます。"
        },
        30: {
            name: "アンチオキシダント タイムレス",
            category: "果物 + ナッツ",
            ingredients: "ブルーベリー20粒、チェリー10粒、くるみ2粒",
            benefitTitle: "🧬 ミトコンドリア内の毒素除去と長期的な若返り",
            nutrition: "ポリフェノール、アントシアニン、ビタミンE、コエンザイムQ",
            description: "チェリーとブルーベリーの濃縮カテキンとアントシアニンは、日常生活やストレスで脳や肝臓のミトコンドリアにたまる排ガスのような活性酸素を安全に素早く酸化します。くるみの抗酸化物質ビタミンEはそれを受け取り、細胞の脂質膜の褐変変性（脂質過酸化）を最終段階で安全に終わらせます。"
        },
        31: {
            name: "毛細血管ヘルスエクセル",
            category: "果物 + アボカド",
            ingredients: "オレンジ1/2個、チェリー10粒、アボカド1/2個",
            benefitTitle: "👁️ 網膜の微小循環改善と視力の老化予防",
            nutrition: "ビタミンP（ルチン）、ヘスペリジン、グルタチオン、銅",
            description: "オレンジの皮の内側にある天然ビタミンP複合体「ヘスペリジン」は毛細血管の透過性を整え、血液の漏れを防いで網膜動脈の細胞バリアを補強します。チェリーの活性成分とアボカドの不飽和天然脂質は眼の神経叢の緊張をゆるめ、視細胞へ届く新鮮な酸素の量を大きく改善します。"
        },
        32: {
            name: "動脈清掃リコアボ",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "トマト1個、アボカド1/2個、アーモンド5粒",
            benefitTitle: "🩸 プラーク沈着の抑制と血流の浄化",
            nutrition: "リコピン、一価不飽和脂肪酸、オレイン酸、レシチン",
            description: "トマトの高濃度リコピンは、アボカドの天然不飽和オイルと一緒に摂ると体内での利用と十二指腸での乳化吸収率が4倍以上に高まります。これにより血漿中の酸化LDLコレステロールを強力に抑え、血液中の浮遊物をきれいに除去して動脈硬化プラークの沈着を完全に防ぎます。"
        },
        33: {
            name: "ブレインニューロンスティミュレーター",
            category: "果物 + ナッツ",
            ingredients: "ブルーベリー15粒、バナナ1/2本、くるみ3粒",
            benefitTitle: "🧠 神経成長因子の促進と記憶力の強化",
            nutrition: "アントシアニン、トリプトファン、α-リノレン酸、ホウ素",
            description: "くるみに多く含まれる必須のホウ素とオメガ3オイルは、脳細胞の間の橋渡し膜をなめらかにし、情報伝達の通り道であるシナプスの発火を促します。バナナのトリプトファンは気分を整えるセロトニンの生成を促し、日常のストレスで傷つく海馬の記憶中枢の神経細胞が自滅するのをしっかり防ぎます。"
        },
        34: {
            name: "天然鎮痛サリシルジュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "いちご8粒、ブロッコリー1/4個、カシューナッツ6粒",
            benefitTitle: "🦵 末梢神経の炎症抑制と関節痛の緩和",
            nutrition: "サリチル酸誘導体、ビタミンC、亜鉛、キノリン酸",
            description: "いちごに自然に備わるメチルサリチル酸は、体内の痛みや慢性の熱を招く酵素COX-2を穏やかに抑える、アスピリンに似た天然の抗炎症作用を持ちます。ブロッコリーの抗炎症スルフォラファンとカシューナッツの微量亜鉛は炎症性白血球の動きを整え、腫れた関節の圧迫感を楽にします。"
        },
        35: {
            name: "紫外線ディフェンス メラケア",
            category: "果物 + ナッツ",
            ingredients: "チェリー10粒、スイカ1切れ、アーモンド6粒",
            benefitTitle: "✨ メラニンの過剰生成の抑制と紫外線による赤みのケア",
            nutrition: "エラグ酸、シトルリン、α-トコフェロール、ビタミンE",
            description: "スイカの高濃度天然シトルリンは、紫外線の刺激で起きた血管内の酸化疲労をきれいに緩和して赤みを落ち着けます。チェリーのシアニジンとアーモンドの活性ビタミンE脂質は肌の外側の脂質バリアの酸化を防ぎ、メラニン細胞が色素を作りすぎて肌を焼くのを強く抑えます。"
        },
        36: {
            name: "肝機能救済 肝ガーディアン",
            category: "果物 + アボカド + ヨーグルト",
            ingredients: "青りんご1/2個、アボカド1/2個、自家製ヨーグルト100ml",
            benefitTitle: "🧪 脂肪肝を招く中性脂肪の蓄積防御と肝臓の解毒",
            nutrition: "ウルソル酸、グルタチオン、クロム、ラクトフェリン",
            description: "青りんごの皮に多いウルソル酸は褐色脂肪に似た働きを促し、肝細胞内の余分な中性脂肪の蓄積と沈着を大きく減らします。アボカドに凝縮された強力な抗酸化成分グルタチオンとヨーグルトのたんぱく質分解因子は血流を促し、アルコールや環境化学物質の毒素を除く経路をなめらかに掃除します。"
        },
        37: {
            name: "糖尿病シールド 一瞬のファイバー",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "にんじん1/2本、ブロッコリー1/4個、くるみ2粒",
            benefitTitle: "🩸 膵臓β細胞の保護と膵臓の疲労の最小化",
            nutrition: "植物性不飽和オイル、微細セルロース、カロテン",
            description: "くるみの健康なオメガ3と、にんじん・ブロッコリーの豊富なカロテノイドは、膵島細胞の慢性的なフリーラジカルストレスを取り除き、正常なインスリンの合成と保管の環境を栄養学的に守ります。細かい食物繊維は糖の吸収を一瞬だけ遅らせ、血流中の糖が急に跳ね上がる糖尿病のリスクを防ぎます。"
        },
        38: {
            name: "血管老廃物マグネットジュース",
            category: "果物 + 野菜",
            ingredients: "青りんご1/2個、トマト1個、アボカド1/2個",
            benefitTitle: "🩸 冠動脈狭窄を招くプラークの吸着排出",
            nutrition: "アップルペクチン、リコピン、一価不飽和オイル、アルギニン",
            description: "青りんご固有のペクチンは、小腸の末端で動脈硬化を招く悪玉コレステロールの排出経路を刺激し、全身の血中濃度を効率的に下げます。トマトのリコピンとアボカドのなめらかなオレイン酸は、全身の毛細血管壁のゆるんだ細胞を引き締め、血管の炎症を未然に防ぎます。"
        },
        39: {
            name: "関節潤滑ムチンスムージー",
            category: "果物 + ナッツ",
            ingredients: "バナナ1本、桃1/2個、カシューナッツ5粒",
            benefitTitle: "🦵 膝関節の滑液生成と摩擦摩耗の抑制",
            nutrition: "有機硫黄化合物、カリウム、カルシウム、ビタミンB6",
            description: "桃の高密度ミネラルとバナナのマグネシウムイオンは、骨と軟骨の構造結合を高める必須の補酵素として働きます。カシューナッツのマグネシウムと不飽和オイルは膝関節腔の細胞膜を活性化し、関節の摩耗を招く内部の摩擦を防いで痛みをやわらかく緩和します。"
        },
        40: {
            name: "DNAリペアスイッチ",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "ブロッコリー1/4個、山ぶどう10粒、くるみ2粒",
            benefitTitle: "🧬 発がん性の細胞突然変異と細胞損傷の抑制",
            nutrition: "スルフォラファン、メチル化葉酸、レスベラトロール、α-リノレン酸",
            description: "ブロッコリーのスルフォラファンは、体内の解毒・抗酸化受容体であるNrf2転写経路を活性化し、数百の守護遺伝子を目覚めさせます。山ぶどうの強力なアントシアニンとくるみのオメガ3が合わさり、遺伝子複製の際に起こる一瞬の塩基配列の誤りをなめらかに修復します。"
        },
        41: {
            name: "消化不良焼却ジュース",
            category: "果物 + ヨーグルト",
            ingredients: "レモン1/4個、ゴールドキウイ1個、有機酸ヨーグルト120ml",
            benefitTitle: "🥬 低酸による消化不良の改善とペプシンの活性化",
            nutrition: "天然クエン酸、アクチニジン、乳酸菌、天然酵素",
            description: "ゴールドキウイの強力なたんぱく質分解酵素「アクチニジン」は、肉や高脂肪のたんぱく質が胃で固まって起こるもたれを完全に溶かし、小腸での消化効率を高めます。レモンの豊富なクエン酸は胃のpHバランスを細かく整え、消化酵素ペプシンを目覚めさせてガスの排出を確実に促します。"
        },
        42: {
            name: "黄斑シールド ナイトアーマー",
            category: "果物 + 野菜 + アボカド",
            ingredients: "にんじん1/2本、赤ぶどう10粒、アボカド1/2個",
            benefitTitle: "👁️ ブルーライトの遮蔽と視細胞の死の防止",
            nutrition: "ルテイン、β-カロテン、ゼアキサンチン、オレイン酸不飽和脂肪",
            description: "にんじんの豊富なカロテンは、アボカドのなめらかな天然植物性不飽和脂肪と一緒に摂ると体内への吸収量が約6倍に増えます。これにより眼の黄斑中心のゼアキサンチンの密度が回復し、スマートフォンやデジタル機器のブルーライトを物理的に安全に遮って網膜の疲れを終わらせます。"
        },
        43: {
            name: "骨密度ホールディングシールドジュース",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "ブロッコリー1/4個、ハルラボン1/2個、ピーカン3粒",
            benefitTitle: "🦴 破骨前駆細胞の信号遮断と閉経期の骨強度維持",
            nutrition: "ビタミンK1、クエン酸カルシウム、ヘスペリジン、フラボノイド",
            description: "ブロッコリーの植物性ビタミンK1は、骨基質の骨形成を完成させるたんぱく質オステオカルシンを精密に合成し、カルシウムが骨の外へ漏れず骨構造に結合するようにします。ハルラボンの豊富なヘスペリジンとクエン酸はカルシウムのイオン化と活性化を支え、中高年・高齢層の骨量減少を完全に防ぎます。"
        },
        44: {
            name: "胃粘膜セラミックガード",
            category: "果物 + 野菜",
            ingredients: "青りんご1/2個、ブロッコリー1/4個、アボカド1/2個",
            benefitTitle: "🛡️ 胃酸過多の炎症緩和と腸の収縮力の強化",
            nutrition: "ウルソル酸、スルフォラファン、オレオイルたんぱく、微細繊維",
            description: "ブロッコリーに濃縮されたスルフォラファンとりんごのウルソル酸は、消化管のバリアの抗酸化酵素群を刺激し、慢性的な胃のガスの張りと胃粘膜の微細なびらん性炎症を治します。アボカドのオレイン酸は腸のぜん動運動の細胞をなめらかにコーティングして潤し、快適で安全な排便を導きます。"
        },
        45: {
            name: "脳神経ミエリンプロテクト",
            category: "果物 + ナッツ",
            ingredients: "ワイルドブルーベリー1カップ、チェリー6粒、くるみ3粒",
            benefitTitle: "🧠 脳神経の髄鞘回復と年齢による物忘れの防止",
            nutrition: "アントシアニン-3-ルチノシド、リノレン酸、ホウ素、リン",
            description: "くるみに多く含まれるリン脂質と有機ホウ素は、脳神経細胞を包む保護膜「ミエリン」の分解を完全に防ぎ、脳の情報伝達の損失と認知症の発症をしっかり抑えます。ブルーベリーとチェリーの脳膜修復成分は、記憶と集中の中枢の働きを細やかに刺激します。"
        },
        46: {
            name: "心臓灌流血流エクセル",
            category: "果物 + 野菜",
            ingredients: "トマト1個、みかん1個、アボカド1/2個",
            benefitTitle: "❤️ 冠動脈の弾力維持と血管内皮細胞の修復",
            nutrition: "リコピン、ヘスペリジン、モノエノール酸、レシチン",
            description: "トマトの赤いリコピンとアボカドのなめらかなオレイン酸は、血漿中の有害なフリーラジカルの沈着を取り除き、動脈固有の弾力であるエラスチン構造を保ちます。みかんの毛細血管を守るヘスペリジンと相乗して冠動脈への細かい血液供給を増やし、心臓ショックや狭心症のリスクを防ぎます。"
        },
        47: {
            name: "細胞リセットエナジージュース",
            category: "果物 + ヨーグルト",
            ingredients: "バナナ1本、グリーンキウイ1個、ギリシャヨーグルト100ml",
            benefitTitle: "🔋 代謝酵素の活性化と日常の倦怠感の解消",
            nutrition: "天然アミノ酸、カリウム、ビタミンB群",
            description: "ヨーグルトにたっぷりの乳糖フリーの天然ホエイたんぱく質は、全身の筋細胞の再生を直接支えます。バナナとキウイの圧倒的な天然カリウムイオンとビタミンB群は、細胞がエネルギーをつくるのに必要なATP代謝酵素を目覚めさせ、慢性的なだるさと細胞の疲労を完全に取り除きます。"
        },
        48: {
            name: "真皮バリア エラスチンセーバー",
            category: "果物 + ナッツ",
            ingredients: "いちご6粒、バナナ1/2本、アーモンド6粒",
            benefitTitle: "✨ 真皮コラーゲン分解酵素の不活性化とバリア弾力の回復",
            nutrition: "エラグ酸、パンテノール源、ビオチン、ビタミンE",
            description: "いちごの強力な抗酸化物質エラグ酸は、紫外線で真皮のコラーゲンを切断してしわをつくる有害な酵素（MMP-1）の働きを完全に防ぎます。アーモンドの天然植物性オイルとビオチンは、厚く健康な表皮の水分バリアをつくり、肌のかさつきと乾燥を克服します。"
        },
        49: {
            name: "炎症アウト スルフォラファンシールド",
            category: "果物 + 野菜 + ナッツ",
            ingredients: "ブロッコリー1/4個、キウイ1個、カシューナッツ6粒",
            benefitTitle: "🦵 滑膜の免疫バランスの回復と関節炎症経路の抑制",
            nutrition: "スルフォラファン、ビタミンC、カルシウム、マグネシウム、亜鉛",
            description: "ブロッコリーの有効成分スルフォラファンは、体内の慢性的な関節炎症の経路（NF-κB）を抑えるのに優れた効果があります。キウイの強力な植物性ビタミンCとカシューナッツの必須亜鉛は、すり減った軟骨の密なたんぱく質基質を組み直し、痛みと炎症による関節の腫れをやわらげます。"
        },
        50: {
            name: "腎臓浄化 水分フラッシュ",
            category: "果物 + ナッツ",
            ingredients: "スイカ1切れ、レモン1/4個、ピーカン4粒",
            benefitTitle: "💧 利尿機能と糸球体の補強、残留塩分の排出",
            nutrition: "シトルリン、クエン酸カリウム、トコフェロール、微量元素",
            description: "スイカの強い利尿作用を持つ有機アミノ酸「シトルリン」は、全身の血管の緊張をほぐします。レモンの豊富な天然クエン酸と合わさり、尿として排出されるべきカルシウムが腎臓で結石になって固まるのを根本から抑え、ピーカンのアルギニンと不飽和エステルは腎糸球体毛細血管の老廃物をきれいに洗い流します。"
        },
        51: {
            name: "エイジケア テロメアシール",
            category: "果物 + ナッツ",
            ingredients: "チェリー8粒、アボカド1/2個、アーモンド5粒",
            benefitTitle: "🧬 長寿遺伝子テロメアの摩耗抵抗と肌のハリの回復",
            nutrition: "シアニジン、グルタチオン、セレン、ビタミンE",
            description: "チェリーの強力なポリフェノール複合体は、遺伝物質の末端を守るテロメアの損傷・摩耗を大きく軽減します。アボカドの植物性オイルとアーモンドの天然ビタミンEが合わさり、血中の炎症マーカーを根本から減らして細胞の寿命サイクルを延ばし、体をいつまでも若々しく健康に保ちます。"
        },
        52: {
            name: "インスリンシグナル復旧ジュース",
            category: "果物 + 野菜 + ヨーグルト",
            ingredients: "青りんご1/2個、ブロッコリー1/4個、低脂肪ヨーグルト100ml",
            benefitTitle: "🩸 細胞膜レセプターへの糖の取り込み促進と全身血管の補修",
            nutrition: "ウルソル酸、クロムマグネシウム、ペクチン食物繊維、プロバイオティクス",
            description: "青りんごの有機ウルソル酸は全身の筋肉を補強し、インスリン抵抗性を改善して、食後のブドウ糖が細胞内へ安定して取り込まれ代謝されるよう導きます。ブロッコリーの細かいマグネシウムとヨーグルトのたんぱく質は、食後の血糖値の急上昇（血糖スパイク）を穏やかに整え、血流をいつもしっとり健康に保ちます。"
        }
    }
};

/**
 * Modal / card labels. These mirror I18N_DATA in index.html so the recipe
 * detail modal and the data-i18n markup never disagree.
 */
const RECIPE_LABEL_I18N = {
    ko: {
        detail: "상세 정보",
        close: "레시피 닫기",
        ingredients: "🥣 재료 및 배합 비율",
        nutrition: "🧬 핵심 영양 성분",
        confirm: "확인 및 돌아가기"
    },
    en: {
        detail: "Details",
        close: "Close recipe",
        ingredients: "🥣 Ingredients & Ratio",
        nutrition: "🧬 Key Nutrients",
        confirm: "OK & Back"
    },
    ja: {
        detail: "詳細情報",
        close: "レシピを閉じる",
        ingredients: "🥣 材料と配合比率",
        nutrition: "🧬 主な栄養成分",
        confirm: "確認して戻る"
    },
    zh: {
        detail: "详细信息",
        close: "关闭食谱",
        ingredients: "🥣 食材与配比",
        nutrition: "🧬 核心营养成分",
        confirm: "确认并返回"
    }
};

/**
 * Active UI language. The in-app language switcher (settings) stores the
 * choice in localStorage 'orb_guide_lang_v1', which the rest of the game
 * (settings, how-to-play, button labels) also uses. That choice wins over the
 * browser language; zh is supported by the UI but recipe text falls back to en.
 */
window.getOrbLangRaw = function () {
    let saved = null;
    try {
        saved = localStorage.getItem('orb_guide_lang_v1');
    } catch (e) {
        saved = null;
    }
    if (saved) {
        const code = String(saved).split('-')[0].toLowerCase();
        if (code === 'ko' || code === 'ja' || code === 'zh' || code === 'en') return code;
    }
    const nav = String(
        navigator.language || (navigator.languages && navigator.languages[0]) || 'ko'
    ).split('-')[0].toLowerCase();
    return nav === 'ko' || nav === 'ja' || nav === 'zh' ? nav : 'en';
};

// Recipe content language: ko and ja are served natively, everything else reads en.
window.getOrbUiLang = function () {
    const raw = window.getOrbLangRaw();
    return raw === 'ko' || raw === 'ja' ? raw : 'en';
};

window.getRecipeLabels = function (langOverride) {
    const lang = langOverride || window.getOrbLangRaw();
    return RECIPE_LABEL_I18N[lang] || RECIPE_LABEL_I18N.en;
};

window.getTranslatedRecipe = function (r) {
    const lang = window.getOrbUiLang();
    if (lang === 'ko') return r;

    const table = RECIPE_I18N[lang] || RECIPE_I18N.en;
    const t = table[r.id] || RECIPE_I18N.en[r.id] || {};

    return {
        ...r,
        name: t.name || r.name,
        category: t.category || r.category,
        ingredients: t.ingredients || r.ingredients,
        benefitTitle: t.benefitTitle || r.benefitTitle,
        nutrition: t.nutrition || r.nutrition,
        description: t.description || r.description
    };
};

window.RECIPE_I18N = RECIPE_I18N;
window.RECIPE_LABEL_I18N = RECIPE_LABEL_I18N;

// Re-render recipe text after the in-app language switcher changes language.
window.refreshRecipeI18n = function () {
    const stage = (window.game && window.game.stage) || 1;
    if (window.updateRecipeCard) window.updateRecipeCard(stage);
    if (window.__activeRecipeIndex !== null && window.__activeRecipeIndex !== undefined) {
        const overlay = document.getElementById('recipe-detail-overlay');
        if (overlay && overlay.classList.contains('active')) {
            window.showRecipeDetail(window.__activeRecipeIndex);
        }
    }
};

window.hideRecipeCard = function() {
    const card = document.getElementById('recipe-summary-card');
    if (card) {
        card.style.display = 'none';
        card.setAttribute('data-user-closed', 'true');
    }
    const stage = document.getElementById('orb-stage');
    if (stage) {
        stage.style.top = "0px";
        stage.style.height = "100%";
    }
    if (window.activeOrbEngine) {
        window.activeOrbEngine.resizeRenderer();
    }
};

window.showRecipeCard = function() {
    const card = document.getElementById('recipe-summary-card');
    if (card) {
        card.style.display = 'flex';
        card.removeAttribute('data-user-closed');
    }
    const stage = document.getElementById('orb-stage');
    if (stage) {
        stage.style.top = "0px";
        stage.style.height = "100%";
    }
    if (window.activeOrbEngine) {
        window.activeOrbEngine.resizeRenderer();
    }
};

window.updateRecipeCard = function(stage) {
    if (!recipes || recipes.length === 0) return;
    const index = (stage - 1) % recipes.length;
    const rawR = recipes[index];
    const r = window.getTranslatedRecipe(rawR);
    
    const card = document.getElementById('recipe-summary-card');
    if (card) {
        if (!card.hasAttribute('data-user-closed') || card.getAttribute('data-last-stage') !== String(stage)) {
            window.showRecipeCard();
            card.setAttribute('data-last-stage', stage);
        }

        card.classList.add('switching');
        
        setTimeout(() => {
            card.style.background = r.gradient;
            card.style.borderColor = r.border;
            
            const labels = window.getRecipeLabels();
            const labelDetail = labels.detail;
            const labelClose = labels.close;

            // Parse individual emojis and ingredients
            const emojis = Array.from(r.emoji || "");
            const items = (r.ingredients || "").split(/[,、]/).map(item => item.trim()).filter(Boolean);
            const ingredientHtml = items.map((item, i) => {
                const emoji = emojis[i] || '🌱';
                return `
                    <div class="recipe-ingredient-item">
                        <span class="recipe-ingredient-emoji">${emoji}</span>
                        <span class="recipe-ingredient-name">${item}</span>
                    </div>
                `;
            }).join('');

            card.innerHTML = `
                <div class="recipe-card-compact-wrap-vertical">
                    <div class="recipe-card-header-compact">
                        <span class="recipe-card-category-compact">${r.category}</span>
                        <button class="recipe-btn-close-compact" onclick="window.hideRecipeCard()" title="${labelClose}">✕</button>
                    </div>
                    <div class="recipe-card-middle-compact">
                        <h3 class="recipe-card-title-compact">${r.name}</h3>
                        <button class="recipe-btn-detail-compact" onclick="window.showRecipeDetail(${index})">${labelDetail}</button>
                    </div>
                    <div class="recipe-card-benefit-compact">${r.benefitTitle}</div>
                    <div class="recipe-card-ingredients-grid">
                        ${ingredientHtml}
                    </div>
                </div>
            `;
            
            card.classList.remove('switching');
            card.classList.add('switching-in');
            setTimeout(() => card.classList.remove('switching-in'), 300);
            
            card.onclick = null;
        }, 150);
    }
};

window.showRecipeDetail = function(index) {
    const rawR = recipes[index];
    const r = window.getTranslatedRecipe(rawR);
    window.__activeRecipeIndex = index;
    const overlay = document.getElementById('recipe-detail-overlay');
    if (overlay) {
        const modal = overlay.querySelector('.recipe-detail-card');
        if (modal) {
            const bgGradient = r.gradient.replace(/0.15/g, '0.8').replace(/0.18/g, '0.85').replace(/0.2/g, '0.9');
            modal.style.background = bgGradient;
            modal.style.borderColor = r.border;
            modal.style.boxShadow = `0 30px 60px rgba(0,0,0,0.6), 0 0 30px ${r.border}`;
        }
        
        document.getElementById('recipe-detail-emoji').innerText = r.emoji;
        document.getElementById('recipe-detail-title').innerText = r.name;
        document.getElementById('recipe-detail-category').innerText = r.category;
        document.getElementById('recipe-detail-ingredients').innerText = r.ingredients;
        document.getElementById('recipe-detail-nutrition').innerText = r.nutrition;
        document.getElementById('recipe-detail-benefit-title').innerText = r.benefitTitle;
        document.getElementById('recipe-detail-description').innerText = r.description;
        
        const labels = window.getRecipeLabels();
        
        const labelRatio = overlay.querySelector('.recipe-detail-section:nth-child(1) .section-label');
        if (labelRatio) labelRatio.innerText = labels.ingredients;
        
        const labelNutri = overlay.querySelector('.recipe-detail-section:nth-child(2) .section-label');
        if (labelNutri) labelNutri.innerText = labels.nutrition;
        
        const btnConfirm = overlay.querySelector('.recipe-detail-confirm-btn');
        if (btnConfirm) btnConfirm.innerText = labels.confirm;

        overlay.style.display = 'flex';
        overlay.classList.remove('hidden');
        overlay.classList.add('active');
    }
};

window.closeRecipeDetail = function() {
    window.__activeRecipeIndex = null;
    const overlay = document.getElementById('recipe-detail-overlay');
    if (overlay) {
        overlay.classList.add('closing');
        setTimeout(() => {
            overlay.style.display = 'none';
            overlay.classList.remove('active');
            overlay.classList.remove('closing');
            overlay.classList.add('hidden');
        }, 250);
    }
};
