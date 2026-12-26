import { normalizeWord } from "./text.js";
import { findAbbreviation } from "./abbreviations-data.js";

const FOREIGN_LANG_RE = /(영어|외래어|프랑스어|독일어|이탈리아어|스페인어|에스파냐어|일본어|러시아어|중국어|라틴어|그리스어|아랍어|네덜란드어|포르투갈어|인도네시아어|힌디어|산스크리트어)/;

let metaCache = null;
let refinementsCache = null;
const bucketCache = new Map();

function fnv1aBucket(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h & 0xff).toString(16).padStart(2, "0");
}

async function fetchGzipJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`사전 조각을 불러오지 못했습니다 (${res.status})`);
  if (typeof DecompressionStream !== "undefined" && res.body) {
    const stream = res.body.pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).json();
  }
  return res.json();
}

async function loadMeta() {
  if (!metaCache) {
    const res = await fetch("./dict/meta.json");
    if (!res.ok) throw new Error("사전 메타 정보를 불러오지 못했습니다.");
    metaCache = await res.json();
  }
  return metaCache;
}

async function loadRefinements() {
  if (!refinementsCache) {
    refinementsCache = await fetchGzipJson("./dict/refinements.json.gz");
  }
  return refinementsCache;
}

async function loadBucket(norm) {
  const hex = fnv1aBucket(norm);
  if (bucketCache.has(hex)) return bucketCache.get(hex);
  const promise = fetchGzipJson(`./dict/${hex}.json.gz`).catch((err) => {
    bucketCache.delete(hex);
    throw err;
  });
  bucketCache.set(hex, promise);
  return promise;
}

function loanwordVariants(word) {
  const base = normalizeWord(word);
  if (!base) return [];
  const variants = new Set([base]);
  const swapped = base
    .replaceAll("젼", "전").replaceAll("졔", "제").replaceAll("쟈", "자").replaceAll("죠", "조").replaceAll("쥬", "주")
    .replaceAll("챠", "차").replaceAll("쳐", "처").replaceAll("쵸", "초").replaceAll("츄", "추")
    .replaceAll("샤", "사").replaceAll("셔", "서").replaceAll("쇼", "소").replaceAll("슈", "수")
    .replaceAll("에이아이", "인공지능").replaceAll("ai", "인공지능");
  variants.add(swapped);
  const swappedKeepAi = base
    .replaceAll("젼", "전").replaceAll("졔", "제").replaceAll("쟈", "자").replaceAll("죠", "조").replaceAll("쥬", "주")
    .replaceAll("챠", "차").replaceAll("쳐", "처").replaceAll("쵸", "초").replaceAll("츄", "추");
  variants.add(swappedKeepAi);
  return [...variants].filter(Boolean);
}

function decodeEntry(tuple, meta) {
  const [word, srcIdx, pos, regIdx, langVal, orig, def] = tuple;
  const source = meta.sources[srcIdx] || "우리말샘";
  const register = meta.registers[regIdx] || "표준어";
  const lang = typeof langVal === "number" ? (meta.languages[langVal] || "") : String(langVal || "");
  return {
    word,
    source,
    pos: pos || "",
    type: register,
    glossary: register,
    origin: orig || "",
    originCountry: lang,
    definition: def || "",
    translation: "",
    related: ""
  };
}

async function lookupWordWithVariants(word, meta) {
  const variants = loanwordVariants(word);
  const found = [];
  const seen = new Set();
  for (const v of variants) {
    const bucket = await loadBucket(v);
    for (const tuple of (bucket[v] || [])) {
      const key = `${tuple[0]}|${tuple[1]}|${tuple[3]}|${tuple[6]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      found.push(decodeEntry(tuple, meta));
    }
    if (found.length) break;
  }
  return found;
}

export async function isNorthKoreanWordLocal(word) {
  const norm = normalizeWord(word);
  if (!norm) return null;
  try {
    const [meta, bucket] = await Promise.all([loadMeta(), loadBucket(norm)]);
    const list = bucket[norm] || [];
    for (const tuple of list) {
      if (tuple[3] === 2) {
        return decodeEntry(tuple, meta);
      }
    }
  } catch {}
  return null;
}

function classifyInputLocal(term, ktermResults, openDictResults, matchedByParts = false) {
  const query = normalizeWord(term);
  const all = [...ktermResults, ...openDictResults];
  const exact = matchedByParts ? all : all.filter((item) => normalizeWord(item.word) === query);
  const northKorean = openDictResults.find((item) => normalizeWord(item.word) === query && item.type === "북한어");
  const hasNonNorthExact = exact.some((item) => item.type !== "북한어" && item.glossary !== "북한어");

  if (northKorean && !hasNonNorthExact) {
    return { code: "north", label: "북한어", description: "우리말샘에서 북한어로 분류된 표제어입니다." };
  }
  if (!exact.length) {
    return { code: "unknown", label: "확인 필요", description: "정확히 일치하는 사전 표제어가 없어 어종을 단정하지 않았습니다." };
  }

  const origins = exact.map((item) => item.origin || "").join(" ");
  const countries = exact.map((item) => item.originCountry || "").join(" ");
  const hasForeign = /[A-Za-z]/.test(origins) || FOREIGN_LANG_RE.test(countries) || /(에이아이|에이전트|에이젼트|스킬|플러팅|굿즈|리셀|클라우드|알고리즘|챗봇|프롬프트|플랫폼|드론|로봇|스마트|디지털|메타버스|스트리밍|인플루언서|콘텐츠|마케팅|브랜딩|커뮤니티|루틴|멘탈|힐링|번아웃|워케이션|팝업|비건|디톡스|웰니스|스펙|피드백|업데이트|서버|데이터|코딩|앱|캐릭터|아이템|퀘스트|미션|디자인|스타일|메뉴|알람|필터)/i.test(term);
  const hasHanja = /\p{Script=Han}/u.test(origins) || /한자/.test(countries);
  const isNative = exact.some((item) => item.originCountry === "고유어" || (!item.origin && !item.originCountry));

  if (hasForeign && hasHanja) return { code: "mixed", label: "혼종어", description: "외국어 요소와 한자어 또는 우리말 요소가 함께 확인됩니다." };
  if (hasForeign) return { code: "foreign", label: "외래어", description: "사전의 원어 정보에서 외국어 계통이 확인됩니다." };
  if (hasHanja) return { code: "sino", label: "한자어", description: "사전의 원어 정보에서 한자 계통이 확인됩니다." };
  if (isNative) return { code: "native", label: "고유어(순우리말)", description: "정확 일치 표제어에 별도의 외국어·한자 원어가 표시되지 않습니다." };
  return { code: "general", label: "일반 단어", description: "사전에는 등재되어 있지만 현재 정보만으로 세부 어종을 단정하기 어렵습니다." };
}

// 최신 AI·IT·개발 용어 오프라인 내장 사전 (뜻풀이 + 맞춤 우리말 5개 제안)
const AI_TECH_GLOSSARY = [
  { keys: ["스킬", "skill", "에이아이스킬", "ai스킬"], label: "AI·게임 기술/능력 모듈", def: "특정 작업이나 역할을 수행할 수 있도록 정리해 둔 능력·기술 꾸러미(AI 에이전트 지침서 또는 게임 캐릭터의 고유 기술).", words: [
    ["재주꾸러미", "필요할 때 꺼내 쓰는 기능·기술 모음", "고유어 ‘재주’와 ‘꾸러미’로 AI 스킬과 게임 스킬 뜻을 모두 담았습니다."],
    ["손재주", "익혀서 능숙하게 발휘하는 실전 기술", "누구나 바로 이해하는 쉬운 순우리말입니다."],
    ["비법서", "특정 일을 잘 해내는 요령을 담아 둔 지침", "AI 에이전트용 스킬 문서의 성격을 살렸습니다."],
    ["알찬솜씨", "실제 상황에서 빛을 발하는 뛰어난 기량", "부드러운 고유어 ‘솜씨’를 활용했습니다."],
    ["힘재주", "결정적 순간에 꺼내 쓰는 특별한 능력", "짧고 입에 잘 붙는 순우리말 조합입니다."]
  ]},
  { keys: ["바이브코딩", "vibecoding", "바이브 코딩"], label: "대화형 AI 코딩", def: "코드를 한 줄씩 직접 짜기보다 AI와 자연어로 대화하며 느낌과 의도를 전달해 프로그램을 만드는 개발 방식.", words: [
    ["느낌짓기", "원하는 분위기와 방향을 말해 프로그램을 짓는 방식", "‘바이브(느낌)’와 ‘짓기’를 결합한 순우리말입니다."],
    ["말짓기코딩", "말로 설명하면 AI가 알아서 짜 주는 개발 방식", "대화 중심 개발의 특징을 직관적으로 담았습니다."],
    ["흐름짜기", "세부 문법보다 전체 흐름을 이끌며 만드는 일", "고유어 ‘흐름’과 ‘짜기’를 엮었습니다."],
    ["뜻전달개발", "개발자의 의도를 말로 전해 결과물을 얻는 방식", "뜻이 한눈에 들어오는 쉬운 우리말입니다."],
    ["어울림짜기", "사람과 AI가 호흡을 맞춰 코드를 완성하는 일", "협업의 느낌을 살린 따뜻한 표현입니다."]
  ]},
  { keys: ["mcp", "엠씨피", "모델컨텍스트프로토콜"], label: "AI 도구 연결 규격", def: "AI 모델이 외부 파일·데이터베이스·웹 서비스 등 다양한 도구와 표준 방식으로 소통하도록 잇는 개방형 연결 규격(Model Context Protocol).", words: [
    ["도구이음길", "AI와 여러 외부 도구를 하나로 연결하는 통로", "‘이음’과 ‘길’로 프로토콜의 역할을 쉽게 풀었습니다."],
    ["만능꽂이", "어떤 도구나 데이터든 AI에 바로 꽂아 쓰는 규격", "USB처럼 통일된 연결 규격의 느낌을 살렸습니다."],
    ["슬기다리", "AI와 바깥세상 도구를 이어 주는 다리", "고유어 ‘슬기’와 ‘다리’의 조합입니다."],
    ["맥락이음틀", "AI가 필요한 맥락과 도구를 주고받는 표준 틀", "Context Protocol의 핵심 뜻을 담았습니다."],
    ["열린연결고리", "누구나 도구를 쉽게 붙일 수 있는 개방형 연결 규격", "확장성과 개방성을 쉬운 말로 표현했습니다."]
  ]},
  { keys: ["rag", "래그", "검색증강생성"], label: "검색 기반 AI 답변 기술", def: "AI가 답하기 전에 외부 문서나 데이터베이스에서 관련 자료를 먼저 찾아 참고한 뒤 정확한 답을 만들어 내는 기술(Retrieval-Augmented Generation).", words: [
    ["찾아쓰기", "자료를 먼저 찾아보고 근거를 바탕으로 답하는 방식", "가장 직관적이고 짧은 순우리말 표현입니다."],
    ["자료덧붙임", "AI 지식에 최신 문서를 덧붙여 답을 높이는 기술", "‘증강(Augmented)’의 뜻을 쉽게 풀었습니다."],
    ["근거찾기답", "추측 대신 실제 문서를 찾아 답을 짓는 방식", "환각을 줄이는 핵심 역할을 드러냅니다."],
    ["뒤져보기풀이", "내부 자료를 꼼꼼히 뒤져 정확한 풀이를 내는 기술", "친근한 우리말 동사 ‘뒤져보다’를 활용했습니다."],
    ["참고지음", "믿을 만한 자료를 참고해 새 글을 지어내는 방식", "고유어 ‘짓다’로 생성의 뜻을 살렸습니다."]
  ]},
  { keys: ["llm", "엘엘엠", "거대언어모델", "대규모언어모델"], label: "초거대 언어 AI 모델", def: "방대한 글 데이터를 학습해 사람의 말을 이해하고 문장·코드·요약을 자연스럽게 생성하는 대규모 인공지능 언어 모델.", words: [
    ["큰말틀", "엄청난 양의 말을 배워 답을 짓는 인공지능 틀", "‘거대 언어 모델’을 3글자 순우리말로 줄였습니다."],
    ["글바다슬기", "바다처럼 넓은 글을 익힌 똑똑한 인공지능", "방대한 학습량과 지능을 시적으로 표현했습니다."],
    ["말글두뇌", "말과 글을 자유롭게 다루는 인공지능 두뇌", "역할이 한눈에 들어오는 쉬운 표현입니다."],
    ["온말짓기틀", "세상의 수많은 말을 배워 새 글을 짓는 체계", "고유어 ‘온(모든)’과 ‘말짓기’를 결합했습니다."],
    ["척척말틀", "무엇을 물어도 자연스럽게 말로 풀어 주는 모델", "친근하고 기억하기 쉬운 우리말 제안입니다."]
  ]},
  { keys: ["토큰", "token"], label: "AI 글자·단어 처리 조각", def: "AI가 문장을 읽고 계산할 때 나누는 최소 글자·단어 조각 단위, 또는 인증을 위해 발급받는 디지털 열쇠.", words: [
    ["말조각", "AI가 문장을 잘게 쪼개 읽는 최소 단위", "텍스트 처리 단위의 뜻을 가장 쉽게 살렸습니다."],
    ["글알갱이", "문장을 이루는 작은 계산 단위 조각", "고유어 ‘알갱이’로 직관적인 이미지를 주었습니다."],
    ["셈조각", "AI 사용량과 비용을 세는 기준 단위", "요금·한도 계산의 의미를 담았습니다."],
    ["글토막", "긴 글을 나누어 처리하는 한 토막", "입에 잘 붙는 순우리말 조합입니다."],
    ["인증표", "권한을 확인받기 위해 건네는 디지털 표식", "보안·인증 토큰의 뜻까지 함께 담았습니다."]
  ]},
  { keys: ["임베딩", "embedding"], label: "의미 숫자 변환", def: "단어나 문장, 이미지의 뜻을 컴퓨터가 비교·검색할 수 있도록 숫자 묶음(좌표)으로 바꾸어 담는 기술.", words: [
    ["뜻숫자화", "말이나 그림의 뜻을 숫자로 바꾸어 담는 일", "핵심 원리를 가장 명쾌하게 표현했습니다."],
    ["의미자리잡기", "비슷한 뜻의 말끼리 가까운 자리에 놓는 기술", "벡터 공간의 원리를 쉽게 풀어냈습니다."],
    ["뜻담기", "단어의 속뜻을 숫자 꾸러미 속에 쏙 담는 일", "‘Embed(끼워 넣다/담다)’의 어감을 살렸습니다."],
    ["의미지도화", "단어들의 거리를 한눈에 계산하도록 지도로 만드는 일", "검색·유사도 비교의 쓰임을 드러냅니다."],
    ["뜻좌표", "말의 의미를 숫자로 찍어 둔 위치 값", "짧고 명확한 우리말 조합입니다."]
  ]},
  { keys: ["파인튜닝", "finetuning", "파인 튜닝", "미세조정"], label: "AI 맞춤 미세 조정", def: "이미 학습된 AI 모델에 특정 분야의 데이터를 추가로 익혀 원하는 목적에 딱 맞게 정밀하게 다듬는 과정.", words: [
    ["결다듬기", "AI를 내 목적에 맞게 세밀하게 다듬는 과정", "고유어 ‘결’과 ‘다듬기’로 정교함을 살렸습니다."],
    ["맞춤길들이기", "범용 AI를 특정 업무에 딱 맞게 길들이는 일", "친근하고 직관적인 순우리말 표현입니다."],
    ["잔손질", "큰 틀은 두고 세부 성능만 꼼꼼히 고치는 작업", "우리말 ‘잔손질’이 미세조정과 완벽히 어울립니다."],
    ["알맞춤학습", "원하는 분야에 알맞게 한 번 더 익히는 과정", "누구나 뜻을 바로 이해할 수 있습니다."],
    ["정밀다듬", "오차를 줄이고 원하는 말투·실력으로 다듬는 일", "짧고 단단한 어감의 우리말 제안입니다."]
  ]},
  { keys: ["할루시네이션", "hallucination", "환각"], label: "AI 거짓 지어내기 현상", def: "AI가 사실이 아닌 내용이나 없는 근거를 마치 진짜인 것처럼 그럴듯하게 지어내어 답하는 현상.", words: [
    ["헛지어냄", "없는 사실을 그럴듯하게 지어내는 현상", "‘거짓 창작’의 뜻을 가장 정확히 담았습니다."],
    ["그럴듯헛말", "말은 매끄럽지만 사실이 아닌 AI의 오류 답변", "일상에서 쓰기 좋은 직관적인 우리말입니다."],
    ["빈소리짓기", "근거 없는 내용을 사실처럼 꾸며내는 일", "고유어 ‘빈소리’와 ‘짓기’를 결합했습니다."],
    ["꾸며냄오류", "모르는 것을 모른다고 하지 않고 꾸며내는 오류", "원인을 쉽게 설명해 주는 표현입니다."],
    ["허깨비답", "실제 없는 정보를 보여 주는 헛된 답변", "전통 고유어 ‘허깨비’로 환각의 느낌을 살렸습니다."]
  ]},
  { keys: ["컨텍스트", "콘텍스트", "context", "컨텍스트윈도우"], label: "AI 대화 맥락·기억 범위", def: "AI가 현재 대화나 작업에서 한꺼번에 읽고 기억하며 참고할 수 있는 앞뒤 문맥과 배경 정보.", words: [
    ["앞뒤결", "말이나 글이 이어지는 앞뒤 흐름과 맥락", "고유어 ‘앞뒤’와 ‘결’로 자연스럽게 풀었습니다."],
    ["기억마당", "AI가 한 번에 펼쳐 두고 기억하는 정보 공간", "컨텍스트 윈도우의 개념을 쉽게 담았습니다."],
    ["흐름바탕", "대화가 자연스럽게 이어지도록 받쳐 주는 배경 정보", "맥락의 역할을 친근하게 표현했습니다."],
    ["맥락창", "AI가 지금 들여다보고 있는 대화 범위", "‘윈도우(창)’의 이미지를 그대로 살렸습니다."],
    ["눈앞기억", "지금 당장 잊지 않고 붙잡고 있는 정보량", "직관적으로 이해되는 순우리말 조합입니다."]
  ]},
  { keys: ["멀티모달", "multimodal"], label: "글·그림·소리 통합 AI", def: "글자뿐만 아니라 사진, 그림, 음성, 영상 등 여러 형태의 정보를 한꺼번에 이해하고 만들어 내는 AI 능력.", words: [
    ["다감각슬기", "보고 듣고 읽는 여러 감각을 함께 쓰는 인공지능", "Multi-modal의 본질을 쉽게 풀어냈습니다."],
    ["온매체이해", "글·그림·소리를 가리지 않고 모두 이해하는 능력", "고유어 ‘온(모든)’을 활용한 표현입니다."],
    ["보고듣기틀", "텍스트를 넘어 시각과 청각까지 다루는 AI 틀", "직관적이고 친근한 순우리말 조합입니다."],
    ["어우름감각", "여러 종류의 데이터를 하나로 어우르는 기술", "고유어 ‘어우르다’의 따뜻한 어감을 살렸습니다."],
    ["만능감각", "글·이미지·영상을 자유롭게 넘나드는 기능", "누구나 단번에 이해할 수 있는 표현입니다."]
  ]},
  { keys: ["워크플로우", "워크플로", "workflow"], label: "자동화 업무 흐름", def: "목표를 이루기 위해 여러 작업과 도구를 순서대로 연결해 자동으로 흘러가게 짜 놓은 일 처리 절차.", words: [
    ["일흐름", "일이 순서대로 자연스럽게 이어지는 흐름", "가장 짧고 직관적인 순우리말 번역입니다."],
    ["일줄기", "시작부터 끝까지 이어진 작업의 큰 줄기", "고유어 ‘줄기’로 체계적인 흐름을 살렸습니다."],
    ["이어일틀", "앞 단계 결과가 다음 단계로 자동 이어지는 틀", "자동화 파이프라인의 성격을 담았습니다."],
    ["작업물길", "일이 막힘없이 흘러가도록 터 놓은 길", "부드럽고 아름다운 우리말 비유입니다."],
    ["차례길", "정해진 순서대로 척척 진행되는 업무 절차", "누구나 쉽게 뜻을 떠올릴 수 있습니다."]
  ]},
  { keys: ["파이프라인", "pipeline"], label: "연속 데이터 처리 통로", def: "데이터를 수집·가공·학습·배포하는 여러 단계를 관처럼 쭉 이어 자동으로 처리하는 시스템 구조.", words: [
    ["이음통로", "작업 단계를 끊김 없이 하나로 잇는 통로", "파이프라인의 구조를 그대로 풀었습니다."],
    ["흐름관", "자료가 단계별로 통과하며 다듬어지는 길", "직관적이고 간결한 우리말 표현입니다."],
    ["줄기길", "입구에서 결과까지 한 번에 이어지는 처리 길", "고유어 ‘줄기’와 ‘길’의 조합입니다."],
    ["거름줄기", "원본 자료가 여러 단계를 거쳐 완성되는 흐름", "가공·정제 과정을 잘 드러냅니다."],
    ["자동잇기", "사람 손 없이 다음 단계로 알아서 넘기는 구조", "자동화의 이점을 쉽게 표현했습니다."]
  ]},
  { keys: ["플러그인", "plugin", "익스텐션", "extension"], label: "추가 기능 확장 꾸러미", def: "기존 프로그램이나 AI 앱에 새로운 기능을 간편하게 꽂아 확장할 수 있는 추가 모듈.", words: [
    ["덧붙임틀", "원래 앱에 새 기능을 가볍게 덧붙이는 도구", "‘플러그인/확장’의 뜻을 정확히 담았습니다."],
    ["끼움기능", "필요할 때 쏙 끼워 쓰는 추가 기능", "고유어 ‘끼우다’로 직관성을 살렸습니다."],
    ["보탬꾸러미", "기본 기능에 편리함을 보태 주는 모듈", "친근하고 부드러운 우리말 제안입니다."],
    ["갈아끼움", "원하는 기능만 골라 붙였다 떼는 확장 도구", "유연한 모듈 구조를 잘 표현합니다."],
    ["날개기능", "기존 프로그램의 능력을 넓혀 주는 추가 기능", "확장성의 이미지를 산뜻하게 살렸습니다."]
  ]},
  { keys: ["샌드박스", "sandbox"], label: "안전 격리 실행 공간", def: "프로그램이나 AI가 바깥 시스템에 피해를 주지 않도록 안전하게 격리된 안에서만 실행하게 하는 보호 공간.", words: [
    ["안전울타리", "바깥에 영향 없이 안심하고 시험하는 격리 공간", "보안·격리의 의미를 가장 쉽게 전달합니다."],
    ["모래놀이터", "마음껏 실험해도 안전한 보호 실행 공간", "Sandbox의 원래 뜻을 살린 친근한 우리말입니다."],
    ["시험마당", "본 시스템과 분리해 안전하게 돌려 보는 공간", "고유어 ‘마당’을 활용한 깔끔한 표현입니다."],
    ["보호상자", "위험이 밖으로 새지 않게 감싸 두는 실행 틀", "격리 환경의 이미지를 직관적으로 담았습니다."],
    ["안심실험터", "코드나 AI를 걱정 없이 테스트하는 독립 공간", "용도가 한눈에 들어오는 우리말입니다."]
  ]},
  { keys: ["api", "에이피아이"], label: "프로그램 연결 창구", def: "서로 다른 프로그램이나 서비스가 정해진 규칙에 따라 데이터와 기능을 주고받을 수 있게 열어 둔 연결 창구.", words: [
    ["이음창구", "프로그램끼리 자료를 주고받는 공식 창구", "API의 역할을 가장 정확하게 설명합니다."],
    ["소통문", "서로 다른 앱이 말을 걸고 답을 받는 문", "짧고 직관적인 순우리말 표현입니다."],
    ["기능다리", "외부 서비스의 기능을 내 앱으로 가져오는 다리", "연동의 의미를 쉽게 풀어냈습니다."],
    ["약속길", "정해진 규칙대로 데이터를 오가게 하는 통로", "인터페이스 규약의 뜻을 살렸습니다."],
    ["열린창구", "누구나 요청을 보내 결과를 받아 가는 창구", "부드럽고 이해하기 쉬운 우리말입니다."]
  ]},
  { keys: ["오픈소스", "opensource", "오픈 소스"], label: "공개 설계·공유 코드", def: "누구나 소스 코드를 자유롭게 보고, 고치고, 나누어 함께 발전시킬 수 있도록 공개한 소프트웨어.", words: [
    ["열린바탕", "누구나 들여다보고 함께 가꾸는 공개 코드", "‘열린(Open)’과 ‘바탕(Source)’의 순우리말 조합입니다."],
    ["함께코드", "여럿이 힘을 모아 키우는 공개 프로그램", "협업 정신을 따뜻하게 담았습니다."],
    ["나눔설계", "설계도를 숨기지 않고 모두에게 나누는 방식", "오픈소스의 철학을 쉽게 풀어냈습니다."],
    ["공개씨앗", "누구나 가져다 새 서비스를 키울 수 있는 코드", "고유어 ‘씨앗’으로 확장 가능성을 살렸습니다."],
    ["두레소프트", "함께 만들고 함께 쓰는 공동체 소프트웨어", "전통 고유어 ‘두레’를 활용한 창작 제안입니다."]
  ]},
  { keys: ["딥러닝", "deeplearning", "머신러닝", "machinelearning"], label: "심층 기계 학습 AI", def: "사람의 뇌 신경망을 본뜬 다층 구조로 컴퓨터가 수많은 데이터에서 스스로 패턴을 찾아 배우는 인공지능 기술.", words: [
    ["깊은배움", "여러 층을 거쳐 스스로 깊이 깨우치는 학습", "‘Deep Learning’의 뜻을 그대로 살린 순우리말입니다."],
    ["스스로익힘", "사람이 일일이 가르치지 않아도 자료로 익히는 기술", "기계 학습의 핵심을 쉽게 담았습니다."],
    ["겹층배움", "여러 겹의 신경망을 통과하며 똑똑해지는 방식", "심층 신경망의 구조를 직관적으로 표현했습니다."],
    ["슬기익힘", "데이터 속에서 규칙을 찾아 지능을 키우는 과정", "고유어 ‘슬기’와 ‘익힘’을 결합했습니다."],
    ["알아채기학습", "수많은 예시에서 숨은 패턴을 스스로 알아채는 기술", "이해하기 쉬운 일상 우리말 표현입니다."]
  ]},
  { keys: ["캐시", "cache"], label: "임시 빠른 저장소", def: "자주 쓰는 자료를 미리 가까운 곳에 임시로 담아 두어 다음번에 훨씬 빠르게 꺼내 쓰게 하는 저장 공간.", words: [
    ["임시주머니", "자주 꺼내 쓰는 자료를 잠시 넣어 두는 곳", "누구나 단번에 이해하는 친근한 비유입니다."],
    ["미리담기", "다음에 빨리 쓰려고 미리 담아 두는 저장 공간", "캐싱의 목적을 직관적으로 살렸습니다."],
    ["빠른보관함", "다시 내려받지 않고 즉시 꺼내는 임시 보관함", "웹·앱 캐시의 쓰임을 쉽게 풀었습니다."],
    ["곁저장", "가장 가까운 곁에 두어 곧바로 꺼내 쓰는 공간", "고유어 ‘곁’으로 빠른 접근 속도를 담았습니다."],
    ["잠깐창고", "속도를 높이기 위해 잠깐 맡겨 두는 자료 창고", "부드럽고 기억하기 쉬운 우리말입니다."]
  ]},
  { keys: ["배포", "디플로이", "deploy", "deployment"], label: "서비스 출시·적용", def: "완성한 프로그램이나 업데이트를 실제 사용자가 쓸 수 있도록 서버나 웹사이트에 올려 적용하는 과정.", words: [
    ["세상내놓기", "만든 앱을 사용자가 바로 쓰게 공개하는 일", "출시·배포의 설렘을 담은 순우리말입니다."],
    ["실전올림", "개발한 코드를 실제 서비스 서버에 올리는 작업", "개발 현장의 뜻을 정확히 살렸습니다."],
    ["펼쳐놓기", "완성된 기능을 모든 사용자 앞에 펼쳐 보이는 일", "Deploy(전개하다)의 원래 어감을 살렸습니다."],
    ["새판올리기", "고친 버전을 실제 사이트에 바로 반영하는 일", "업데이트 배포의 의미를 친근하게 담았습니다."],
    ["열어두기", "준비를 마치고 누구나 접속할 수 있게 여는 일", "쉬운 일상 우리말 표현입니다."]
  ]}
];

function findAiTechGlossary(term) {
  const norm = normalizeWord(term);
  if (!norm) return null;
  for (const item of AI_TECH_GLOSSARY) {
    if (item.keys.some((k) => normalizeWord(k) === norm)) return item;
  }
  return null;
}

// 외래어·신조어 어근 매핑 (단일어 + 복합어 자동 조합)
const LOANWORD_ROOTS = [
  { re: /(에이아이|인공지능|\bai\b)/i, role: "mod", label: "인공지능", mods: ["슬기", "스스로", "똑똑", "알아서", "생각"] },
  { re: /(에이전트|에이젼트|agent|대리인|비서|어시스턴트|assistant)/i, role: "head", label: "대리 수행자", heads: ["일꾼", "도우미", "비서", "심부름꾼", "지기"] },
  { re: /(스킬|skill)/i, role: "head", label: "재주·기술", heads: ["재주", "솜씨", "손재주", "힘기술", "비법"] },
  { re: /(캐릭터|character)/i, role: "head", label: "등장인물·모습", heads: ["얼굴이", "주인공틀", "마스코트이", "분신", "캐릭벗"] },
  { re: /(아이템|item)/i, role: "head", label: "품목·도구", heads: ["쓰임물", "보물품", "갖춤물", "챙김품", "도구물"] },
  { re: /(퀘스트|quest|미션|mission)/i, role: "head", label: "임무·과제", heads: ["해낼일", "맡은일", "도전거리", "길목과제", "풀어낼일"] },
  { re: /(레벨|level)/i, role: "head", label: "수준·단계", heads: ["오름칸", "눈금", "단계결", "높이칸", "실력칸"] },
  { re: /(디자인|design)/i, role: "head", label: "꾸밈·설계", heads: ["꾸밈결", "모양짓기", "맵시틀", "멋내기", "꼴짓기"] },
  { re: /(스타일|style)/i, role: "head", label: "멋·방식", heads: ["맵시", "멋결", "차림결", "분위기결", "자기결"] },
  { re: /(트렌드|trend)/i, role: "head", label: "유행·흐름", heads: ["물결", "새바람", "요즘결", "흐름결", "대세바람"] },
  { re: /(브랜드|brand)/i, role: "head", label: "상표·이름값", heads: ["이름표", "간판결", "얼굴표", "믿음표", "고유이름"] },
  { re: /(메뉴|menu)/i, role: "head", label: "차림·목록", heads: ["차림표", "고름판", "먹거리표", "보여줌표", "골라보기"] },
  { re: /(알람|alarm)/i, role: "head", label: "알림·신호", heads: ["깨움종", "알림울림", "때알림", "신호종", "기별울림"] },
  { re: /(필터|filter)/i, role: "head", label: "거름·보정", heads: ["거름막", "빛거름", "곱게막", "색거름", "맑힘틀"] },
  { re: /(프로젝트|project)/i, role: "head", label: "기획·추진일", heads: ["큰일감", "함께짓기", "모아일", "기획판", "꾸림일"] },
  { re: /(미팅|meeting)/i, role: "head", label: "만남·회의", heads: ["모임자리", "마주앉기", "이야기자리", "의논자리", "만남결"] },
  { re: /(스케줄|schedule)/i, role: "head", label: "일정·계획", heads: ["하루짜임", "때표", "날짜틀", "할일줄", "시간결"] },
  { re: /(리뷰|review)/i, role: "head", label: "후기·평가", heads: ["써본말", "되짚기", "솔직평", "겪음글", "살핌말"] },
  { re: /(매니저|manager)/i, role: "head", label: "관리·돌봄이", heads: ["챙김이", "살림꾼", "이끔이", "돌봄지기", "꾸림꾼"] },
  { re: /(챗봇|chatbot|봇|bot)/i, role: "head", label: "대화 프로그램", heads: ["말벗", "물음지기", "대화도우미", "척척벗", "응답꾼"] },
  { re: /(프롬프트|prompt)/i, role: "head", label: "명령·지시문", heads: ["이끌말", "부탁글", "길잡이말", "주문말", "열쇠글"] },
  { re: /(클라우드|cloud)/i, role: "mod", label: "구름 저장·연산", mods: ["구름", "하늘", "온누리", "띄움", "열린"] },
  { re: /(서버|server)/i, role: "head", label: "중앙 제공 장치", heads: ["모음터", "나눔틀", "심장틀", "큰창고", "길목틀"] },
  { re: /(데이터|data)/i, role: "mod", label: "자료·정보", mods: ["자료", "알맹이", "기록", "정보", "셈"] },
  { re: /(플랫폼|platform)/i, role: "head", label: "기반 공간", heads: ["마당", "터전", "바탕터", "열린장", "모임틀"] },
  { re: /(알고리즘|algorithm)/i, role: "head", label: "처리 절차", heads: ["풀잇길", "셈길", "가름틀", "짜임법", "맞춤길"] },
  { re: /(스트리밍|streaming)/i, role: "head", label: "실시간 전송", heads: ["바로흐름", "실시간보기", "줄줄이보기", "생흐름", "곧바로재생"] },
  { re: /(콘텐츠|컨텐츠|content)/i, role: "head", label: "창작·정보물", heads: ["알맹이", "볼거리", "담김거리", "누리작품", "꾸밈거리"] },
  { re: /(인플루언서|influencer)/i, role: "head", label: "영향력자", heads: ["물결지기", "이끌꾼", "큰울림이", "길잡이별", "마음모으미"] },
  { re: /(마케팅|marketing)/i, role: "head", label: "홍보·판촉", heads: ["알림길", "마음얻기", "널리알림", "장터전략", "팔이길"] },
  { re: /(커뮤니티|community)/i, role: "head", label: "공동체·모임", heads: ["모임터", "어울림방", "두레마당", "사랑방", "함께터"] },
  { re: /(피드백|feedback)/i, role: "head", label: "반응·의견", heads: ["되돌림말", "보탬말", "메아리평", "살핌글", "다듬기견"] },
  { re: /(업데이트|update)/i, role: "head", label: "최신화", heads: ["새단장", "새로고침", "덧입힘", "갈아입기", "한걸음더"] },
  { re: /(스마트|smart)/i, role: "mod", label: "똑똑한", mods: ["똑똑", "슬기", "야무진", "척척", "알찬"] },
  { re: /(디지털|digital)/i, role: "mod", label: "디지털", mods: ["누리", "전자", "빛결", "셈", "온"] },
  { re: /(메타버스|metaverse)/i, role: "head", label: "가상 세계", heads: ["가상누리", "너머세상", "꿈결마당", "다른누리", "열린가상터"] },
  { re: /(드론|drone)/i, role: "head", label: "무인 비행체", heads: ["날틀", "하늘눈", "무인날개", "바람잠자리", "스스로날개"] },
  { re: /(로봇|robot)/i, role: "head", label: "자동 기계", heads: ["쇠일꾼", "자동이", "척척틀", "기계벗", "움직틀"] },
  { re: /(앱|어플|app)/i, role: "head", label: "응용 프로그램", heads: ["손안도구", "누리도구", "작은틀", "쓰임창", "바로도구"] },
  { re: /(루틴|routine)/i, role: "head", label: "일상 습관", heads: ["하루결", "일상틀", "늘하던일", "매일다짐", "삶의결"] },
  { re: /(번아웃|burnout)/i, role: "head", label: "심신 소진", heads: ["마음바닥", "기운다함", "재됨증", "불씨꺼짐", "지침끝"] },
  { re: /(워케이션|workation)/i, role: "head", label: "일과 휴가 병행", heads: ["일쉼여행", "휴가일터", "쉬며일하기", "떠난일터", "바람일터"] },
  { re: /(팝업|popup)/i, role: "mod", label: "반짝 열리는", mods: ["반짝", "깜짝", "잠깐", "스침", "하루"] },
  { re: /(스토어|store|샵|shop)/i, role: "head", label: "가게·매장", heads: ["가게", "장터", "꾸러미집", "모음집", "마당"] }
];

// 단일 개념 및 사전 뜻풀이 의미 영역 기반 맞춤 우리말 제안 (89만 사전의 모든 외래어 커버)
const CONCEPT_PATTERNS = [
  { re: /(플러팅|호감|매력|유혹|설렘|연애)/, concept: "상대에게 호감을 표현하는 말이나 행동", words: [
    ["호감짓", "마음에 드는 상대에게 은근히 호감을 드러내는 행동", "‘호감’과 행동을 뜻하는 고유어 ‘짓’을 결합한 표현입니다."],
    ["마음눈짓", "말없이 다정한 눈빛이나 태도로 마음을 전하는 일", "부드럽고 직관적인 순우리말 조합입니다."],
    ["다정손짓", "친근하고 설레게 다가가는 태도", "친근한 어감의 고유어 ‘다정’과 ‘손짓’을 엮었습니다."],
    ["끌림말", "상대의 마음을 사로잡으려는 다정한 말", "‘끌림’과 ‘말’로 뜻을 쉽게 전달합니다."],
    ["마음두드림", "상대의 마음에 살며시 노크하듯 다가가는 표현", "우리말 동사 ‘두드리다’에서 온 따뜻한 새말입니다."]
  ]},
  { re: /(굿즈|기념품|기획 상품|팬 상품)/, concept: "특정 브랜드나 팬을 위해 만든 기념·기획 물품", words: [
    ["기념물건", "특별한 대상이나 행사를 기리며 소장하는 물품", "누구나 바로 이해할 수 있는 쉬운 우리말입니다."],
    ["모음품", "팬이나 애호가가 하나씩 모으는 기획 물건", "수집의 즐거움을 담은 간결한 표현입니다."],
    ["팬꾸러미", "좋아하는 대상을 담아 만든 소장용 물품", "고유어 ‘꾸러미’로 친근하게 다듬었습니다."],
    ["빛남물건", "특별한 의미를 담아 반짝이게 만든 기획 상품", "우리말 어감을 살린 창작 제안입니다."],
    ["마음담품", "팬심과 추억을 담아 간직하는 물건", "‘마음을 담다’에서 줄여 만든 부드러운 말입니다."]
  ]},
  { re: /(리셀|되팔|재판매)/, concept: "물건을 사서 다시 되파는 거래 방식", words: [
    ["되팔기", "사 온 물건을 다른 사람에게 다시 파는 일", "가장 직관적인 순우리말 동사형 표현입니다."],
    ["다시팔이", "구한 물건을 웃돈이나 적정가에 다시 파는 거래", "고유어 ‘다시’와 ‘팔이’를 결합했습니다."],
    ["돌려팔기", "한 번 거친 물건을 새 주인에게 넘겨 파는 일", "순환 거래의 뜻을 담은 우리말입니다."],
    ["이어팔기", "기존 소유자가 다음 사람에게 이어 파는 거래", "부드러운 우리말 어근 ‘잇다’를 활용했습니다."],
    ["되넘김", "구입한 물건을 다른 이에게 되넘기는 일", "짧고 입에 붙는 고유어 명사형입니다."]
  ]},
  { re: /(재주|능력|솜씨|기량|숙련|특기|기술)/, concept: "익혀서 발휘하는 뛰어난 재주나 기술", words: [
    ["손재주", "익혀서 능숙하게 부리는 재주나 기술", "고유어 ‘손’과 ‘재주’로 뜻을 직관적으로 살렸습니다."],
    ["알찬솜씨", "실전에서 빛을 발하는 뛰어난 기량", "부드럽고 자연스러운 순우리말 ‘솜씨’를 활용했습니다."],
    ["힘재주", "결정적인 순간에 꺼내 쓰는 특별한 능력", "게임·일상 모두에 어울리는 쉬운 우리말입니다."],
    ["몸기술", "몸과 익힘으로 다져진 실전 기술", "누구나 바로 이해할 수 있는 간결한 표현입니다."],
    ["특기결", "자기만의 강점으로 발휘하는 고유한 재주", "‘특기’와 고유어 ‘결’을 결합한 새말입니다."]
  ]},
  { re: /(아이스크림|디저트|음식|먹거리|얼린|과자|음료|달콤|크림|요리|빵|차|커피)/, concept: "먹거리나 음료, 디저트류를 이르는 말", words: [
    ["달콤먹거리", "달콤하게 즐기는 간식이나 음식", "쉬운 고유어 ‘달콤’과 ‘먹거리’ 조합입니다."],
    ["입즐거움", "먹을 때 기분 좋게 즐기는 별미", "부드러운 순우리말 창작 표현입니다."],
    ["별미거리", "색다르게 즐기는 특별한 음식", "우리말 ‘별미’와 ‘거리’를 이었습니다."],
    ["한입거리", "가볍고 맛있게 즐기는 먹거리", "친근하고 입에 잘 붙는 고유어 표현입니다."],
    ["맛꾸러미", "다양한 맛을 담아낸 음식이나 음료", "우리말 ‘맛’과 ‘꾸러미’를 결합했습니다."]
  ]},
  { re: /(컴퓨터|전자 회로|자동 계산기)/, concept: "전자 회로를 이용한 정보 처리·계산 장치", words: [
    ["셈틀", "빠르게 셈하고 자료를 다루는 장치", "대표적인 순우리말 다듬은 말입니다."],
    ["슬기틀", "복잡한 계산과 일을 똑똑하게 처리하는 기기", "고유어 ‘슬기’와 ‘틀’을 결합한 표현입니다."],
    ["알림틀", "정보를 정리해 한눈에 보여주는 기기", "직관적이고 발음하기 쉬운 우리말입니다."],
    ["누리틀", "인터넷과 자료를 다루는 만능 기기", "고유어 ‘누리’와 ‘틀’을 이었습니다."],
    ["척척틀", "무엇이든 빠르게 계산하고 돕는 장치", "친근한 의태어 ‘척척’을 활용했습니다."]
  ]},
  { re: /(힐링|치유|웰니스|디톡스|마인드풀|휴식)/, concept: "지친 몸과 마음을 돌보고 회복하는 일", words: [
    ["숨고르기", "지친 몸과 마음을 편안히 다독이는 시간", "일상에서 쓰기 좋은 따뜻한 순우리말입니다."],
    ["마음쉼", "복잡한 생각을 내려놓고 쉬는 일", "짧고 기억하기 쉬운 고유어 조합입니다."],
    ["다독임", "스스로의 몸과 마음을 어루만져 회복하는 일", "부드러운 고유어 명사형입니다."],
    ["새힘채움", "휴식으로 활력을 되찾는 일", "긍정적인 어감의 순우리말입니다."],
    ["속비움", "쌓인 피로와 걱정을 말끔히 털어내는 일", "고유어 ‘속’과 ‘비우다’를 결합했습니다."]
  ]},
  { re: /(기계|장치|기구|도구|승강|오르내리|운반|세척|씻)/, concept: "생활이나 작업을 돕는 기구·장치", words: [
    ["도움틀", "사람의 수고를 덜어 주는 편리한 장치", "고유어 ‘도움’과 ‘틀’을 결합한 표현입니다."],
    ["일손틀", "반복되는 작업을 대신해 주는 기구", "우리말 ‘일손’을 살려 친근하게 다듬었습니다."],
    ["쓰임틀", "필요한 목적에 맞춰 바로 쓰는 도구", "누구나 뜻을 짐작할 수 있는 순우리말입니다."],
    ["편한틀", "생활을 한결 수월하게 만드는 장치", "부드럽고 쉬운 우리말 조합입니다."],
    ["손쉬움틀", "간단히 다루어 큰 효과를 내는 기구", "고유어 ‘손쉽다’에서 만든 새말입니다."]
  ]},
  { re: /(옷|의복|입는|신발|모자|장신구|천|직물|자수|바느질)/, concept: "몸에 걸치거나 꾸미는 옷·장식·수예", words: [
    ["맵시옷", "멋과 쓰임을 함께 살린 차림이나 꾸밈", "고유어 ‘맵시’를 살린 아름다운 표현입니다."],
    ["꾸밈결", "정성스럽게 수놓거나 다듬은 모양새", "부드러운 우리말 ‘꾸밈’과 ‘결’의 조합입니다."],
    ["차림물", "일상에서 입거나 두르는 물품", "간결하고 직관적인 우리말 표현입니다."],
    ["손꾸밈", "손길로 곱게 만들어 낸 장식이나 작품", "고유어 ‘손’과 ‘꾸밈’을 엮었습니다."],
    ["고운매무새", "단정하고 아름답게 갖춘 겉모습", "전통 고유어 ‘매무새’를 활용한 표현입니다."]
  ]},
  { re: /(공간|장소|건물|가게|방|시설|마당|터)/, concept: "사람이 모이거나 활동하는 공간·장소", words: [
    ["열린터", "누구나 편하게 찾아와 머무는 공간", "고유어 ‘열리다’와 ‘터’를 결합했습니다."],
    ["어울림터", "사람과 이야기가 자연스레 모이는 곳", "따뜻한 어감의 순우리말 공간 이름입니다."],
    ["머뭄방", "잠시 쉬거나 일을 보는 아늑한 공간", "쉬운 고유어 ‘머물다’와 ‘방’을 이었습니다."],
    ["쓰임마당", "목적에 맞게 넓게 활용하는 공간", "우리말 ‘마당’을 살린 친근한 표현입니다."],
    ["누리자리", "새로운 활동이 펼쳐지는 자리", "고유어 ‘누리’와 ‘자리’의 조합입니다."]
  ]}
];

const DEF_STOPWORDS = new Set([
  "주로", "보통", "대개", "매우", "아주", "가장", "다시", "함께", "서로", "모두", "모든", "어떤", "이런", "그런", "저런",
  "하는", "있는", "없는", "되는", "같은", "따위", "따위를", "이르는", "이른다", "말함", "것을", "일을", "사람", "사람이",
  "경우", "때에", "위해", "위하여", "대한", "통해", "통하여", "에서", "으로", "이나", "또는", "그리고", "그러나", "관련",
  "사용", "사용하는", "표현", "의미", "상태", "모양", "모양의", "방식", "정도", "하나", "일정한", "만드는", "쓰는", "지닌",
  "온라인", "게임에서", "말이다", "뜻한다", "가리킨다", "나타내는", "이루는", "가지", "가진", "특정", "여러"
]);

function extractDefinitionKeywords(definitions) {
  const text = definitions.join(" ");
  const matches = text.match(/[가-힣]{2,3}/g) || [];
  const freq = new Map();
  for (const raw of matches) {
    // 간단한 조사 끝글자 제거
    const w = raw.replace(/(은|는|이|가|을|를|의|에|로|과|와|나|도)$/, "");
    if (w.length < 2 || DEF_STOPWORDS.has(raw) || DEF_STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).map(([w]) => w);
}

async function generateOfflineCandidates(term, kterm, openDict) {
  const allDefs = [
    ...(kterm.results || []).map((x) => x.definition),
    ...(openDict.results || []).map((x) => x.definition)
  ].filter(Boolean);
  const combinedText = `${term} ${allDefs.slice(0, 4).join(" ")}`;

  const candidates = [];
  const used = new Set([normalizeWord(term)]);
  const pushCandidate = (word, meaning, reason) => {
    const n = normalizeWord(word);
    if (!n || used.has(n)) return;
    used.add(n);
    candidates.push({ word, meaning, reason });
  };

  // 0) 최신 AI·IT·개발 용어 내장 사전 최우선 매칭 (예: 스킬, 바이브코딩, MCP, RAG, LLM 등)
  const techHit = findAiTechGlossary(term);
  if (techHit) {
    for (const [w, m, r] of techHit.words) {
      if (candidates.length >= 5) break;
      pushCandidate(w, m, r);
    }
  }

  // 1) 공식 다듬은 말 / 비슷한말 우선 반영
  for (const ref of (kterm.officialRefinements || [])) {
    pushCandidate(
      ref.word,
      ref.definition || `‘${term}’을(를) 대신해 쓸 수 있는 우리말 표현`,
      `${ref.glossary || "국립국어원 사전"}에 수록된 다듬은 표현입니다.`
    );
  }

  // 2) 외래어 어근 분석 (복합어 + 단일 외래어)
  const matchedMods = [];
  const matchedHeads = [];
  for (const item of LOANWORD_ROOTS) {
    if (item.re.test(combinedText)) {
      if (item.role === "mod") matchedMods.push(item);
      else matchedHeads.push(item);
    }
  }

  let synthesizedConcept = "";
  if (matchedMods.length && matchedHeads.length) {
    const modItem = matchedMods[0];
    const headItem = matchedHeads[0];
    synthesizedConcept = `${modItem.label} 기능을 바탕으로 움직이는 ${headItem.label}을(를) 뜻하는 말입니다.`;
    const pairs = [[0, 0], [1, 1], [2, 3], [0, 2], [3, 4], [2, 0], [1, 2]];
    for (const [mi, hi] of pairs) {
      if (candidates.length >= 5) break;
      const m = modItem.mods[mi % modItem.mods.length];
      const h = headItem.heads[hi % headItem.heads.length];
      pushCandidate(
        `${m}${h}`,
        `${modItem.label}의 특성을 살려 스스로 돕는 ${headItem.label}`,
        `‘${modItem.label}’(${m})과 ‘${headItem.label}’(${h})의 고유어 어근을 결합한 새말입니다.`
      );
    }
  } else if (matchedHeads.length) {
    const headItem = matchedHeads[0];
    synthesizedConcept = `${headItem.label}을(를) 이르는 외래어 표현입니다.`;
    for (const h of headItem.heads) {
      if (candidates.length >= 5) break;
      pushCandidate(
        h,
        `‘${term}’의 핵심 뜻인 ${headItem.label}을(를) 쉽게 풀어낸 우리말`,
        `외래어 핵심 뜻(${headItem.label})을 쉬운 우리말로 다듬었습니다.`
      );
    }
  } else if (matchedMods.length) {
    const modItem = matchedMods[0];
    synthesizedConcept = `${modItem.label}과(와) 관련된 개념이나 표현입니다.`;
    const suffixes = ["틀", "마당", "도우미", "결", "도구"];
    for (let i = 0; i < 5 && candidates.length < 5; i++) {
      const m = modItem.mods[i % modItem.mods.length];
      const s = suffixes[i % suffixes.length];
      pushCandidate(
        `${m}${s}`,
        `${modItem.label}의 뜻을 쉽게 담은 우리말 표현`,
        `고유어 어근 ‘${m}’과 ‘${s}’를 결합해 만들었습니다.`
      );
    }
  }

  // 3) 사전 뜻풀이 의미 영역 기반 맞춤 우리말 제안
  if (candidates.length < 5) {
    for (const pat of CONCEPT_PATTERNS) {
      if (pat.re.test(combinedText)) {
        if (!synthesizedConcept) synthesizedConcept = pat.concept;
        for (const [w, m, r] of pat.words) {
          if (candidates.length >= 5) break;
          pushCandidate(w, m, r);
        }
        if (candidates.length >= 5) break;
      }
    }
  }

  // 4) 사전에 뜻풀이가 있는데 위 패턴에도 안 걸린 일반 외래어 -> 뜻풀이 핵심 명사로 자연스러운 우리말 조합
  if (candidates.length < 5 && allDefs.length > 0) {
    const keywords = extractDefinitionKeywords(allDefs.slice(0, 3));
    if (keywords.length > 0) {
      const root = keywords[0];
      const templates = [
        [root, `사전 뜻풀이에서 뽑은 ‘${term}’의 핵심 우리말`, `로컬 사전 뜻풀이의 중심 어휘(‘${root}’)를 그대로 살렸습니다.`],
        [`${root}틀`, `‘${root}’의 역할을 하는 도구·체계나 형태`, `핵심 어휘 ‘${root}’에 고유어 ‘틀’을 결합했습니다.`],
        [`${root}결`, `‘${root}’이 지닌 고유한 느낌이나 쓰임`, `핵심 어휘 ‘${root}’에 부드러운 고유어 ‘결’을 더했습니다.`],
        [`${root}거리`, `‘${root}’과 관련된 대상이나 쓸모`, `친근한 고유어 ‘거리’를 붙여 쉽게 풀어냈습니다.`],
        [`새${root}`, `‘${term}’을(를) 대신해 산뜻하게 부르는 우리말`, `접두사 ‘새-’와 뜻풀이 어휘 ‘${root}’를 이었습니다.`]
      ];
      for (const [w, m, r] of templates) {
        if (candidates.length >= 5) break;
        pushCandidate(w, m, r);
      }
    }
  }

  // 각 후보에 대해 로컬 북한어 사전 대조 (0.1ms)
  const nkMatches = await Promise.all(candidates.slice(0, 5).map((c) => isNorthKoreanWordLocal(c.word)));
  const finalCandidates = candidates.slice(0, 5).map((c, idx) => ({
    ...c,
    northKoreanMatch: nkMatches[idx] || null
  }));

  return {
    enabled: true,
    mode: "offline",
    concept: techHit?.def || allDefs[0] || synthesizedConcept || "",
    explanations: techHit ? [techHit.def, ...allDefs.slice(0, 3)] : allDefs.slice(0, 4),
    candidates: finalCandidates
  };
}

async function callGeminiDirect(term, kterm, openDict, apiKey) {
  const references = [
    ...(kterm.results || []).slice(0, 4).map((item) => `${item.word}: ${item.definition || "뜻풀이 없음"}`),
    ...(openDict.results || []).slice(0, 4).map((item) => `${item.word}: ${item.definition || "뜻풀이 없음"}`)
  ].join("\n");

  const prompt = `입력어: ${term}\n사전 참고 내용:\n${references || "관련 사전 결과 없음"}\n\n입력어의 핵심 개념을 파악하고, 그 개념을 자연스럽게 표현할 우리말 새말 후보를 정확히 5개 제안해 주세요.\n입력어가 쓰이는 대표적인 의미나 맥락을 서로 겹치지 않는 쉬운 한국어 설명 6개로도 정리해 주세요.\n가능하면 고유어를 활용하고 외래어와 불필요한 한자어는 피하세요.\n발음하기 쉽고 기억하기 쉬운 서로 다른 후보를 만드세요.`;

  const responseSchema = {
    type: "object",
    properties: {
      concept: { type: "string" },
      explanations: { type: "array", items: { type: "string" } },
      candidates: {
        type: "array",
        items: {
          type: "object",
          properties: { word: { type: "string" }, meaning: { type: "string" }, reason: { type: "string" } },
          required: ["word", "meaning", "reason"]
        }
      }
    },
    required: ["concept", "explanations", "candidates"]
  };

  const models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
  let lastErr = null;
  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: "당신은 한국어 어휘 연구 보조자입니다. 결과는 AI 창작 제안이며 공식어가 아님을 전제로 작업합니다." }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.85, responseMimeType: "application/json", responseSchema }
        })
      });
      if (!res.ok) {
        const detail = await res.text();
        const err = new Error(`Gemini API HTTP ${res.status}`);
        err.status = res.status;
        err.quotaExceeded = res.status === 429 || detail.includes("Quota") || detail.includes("depleted");
        throw err;
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
      const parsed = JSON.parse(text);
      const list = (parsed.candidates || []).slice(0, 5);
      const nkMatches = await Promise.all(list.map((c) => isNorthKoreanWordLocal(c.word)));
      return {
        enabled: true,
        mode: "gemini",
        concept: String(parsed.concept || ""),
        explanations: Array.isArray(parsed.explanations) ? parsed.explanations.slice(0, 6) : [],
        candidates: list.map((c, i) => ({ ...c, northKoreanMatch: nkMatches[i] || null }))
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Gemini API 호출에 실패했습니다.");
}

export async function analyzeTermOffline(term, customGeminiKey = "") {
  const norm = normalizeWord(term);
  const [meta, refinements] = await Promise.all([loadMeta(), loadRefinements()]);

  let decoded = await lookupWordWithVariants(term, meta);
  let matchedByParts = false;

  if (!decoded.length) {
    const parts = term.trim().split(/[\s/\-_]+/).filter((p) => p.length >= 2);
    if (parts.length >= 2) {
      const partResults = await Promise.all(parts.map((p) => lookupWordWithVariants(p, meta)));
      decoded = partResults.flat();
      if (decoded.length) matchedByParts = true;
    }
  }

  const ktermResults = decoded.filter((x) => x.source === "표준국어대사전" || x.source === "한국어기초사전");
  const openDictResults = decoded.filter((x) => x.source === "우리말샘");
  const ktermFinal = ktermResults.length ? ktermResults : openDictResults.slice(0, 6);

  const officialRefinements = (refinements[norm] || []).map(([sourceWord, word, definition, glossary]) => ({
    word,
    sourceWord,
    definition,
    glossary
  }));

  const kterm = { enabled: true, mode: "local", results: ktermFinal.slice(0, 10), officialRefinements };
  const openDict = { enabled: true, mode: "local", results: openDictResults.slice(0, 15) };
  const northKorean = matchedByParts ? [] : openDictResults.filter((x) => x.type === "북한어");

  const abbreviation = findAbbreviation(term);
  const techGlossaryHit = findAiTechGlossary(term);
  const wordType = abbreviation
    ? { code: "abbreviation", label: "요즘 줄임말", description: "여러 공개 온라인 사용례에서 반복 확인해 수집·검수한 자료입니다." }
    : techGlossaryHit
      ? { code: "foreign", label: "외래어 · 최신 AI/IT 용어", description: "최신 AI·IT 내장 용어사전에 수록된 외래어/신조어입니다." }
      : classifyInputLocal(term, ktermFinal, openDictResults, matchedByParts);

  const inputIsForeign = ["foreign", "mixed"].includes(wordType.code);
  const aiRequested = !abbreviation && (inputIsForeign || wordType.code === "unknown");

  let ai = null;
  let aiError = null;
  let quotaExceeded = false;

  if (aiRequested) {
    if (customGeminiKey) {
      try {
        ai = await callGeminiDirect(term, kterm, openDict, customGeminiKey);
      } catch (err) {
        aiError = err.message;
        quotaExceeded = Boolean(err.quotaExceeded);
        ai = await generateOfflineCandidates(term, kterm, openDict);
      }
    } else {
      ai = await generateOfflineCandidates(term, kterm, openDict);
    }
  }

  return {
    mode: "static-offline",
    term,
    kterm,
    openDict,
    abbreviation,
    northKorean,
    wordType,
    inputIsForeign,
    aiRequested,
    ai,
    aiError,
    quotaExceeded,
    notice: "로컬 압축 국어사전(표준국어대사전·우리말샘·한국어기초사전·북한어 89만 건)으로 API 없이 검색했습니다."
  };
}
