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

// 흔한 외래어 표기 변형 정규화 (예: 에이젼트 -> 에이전트, 쥬스 -> 주스, 챠트 -> 차트)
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
  const hasForeign = /[A-Za-z]/.test(origins) || FOREIGN_LANG_RE.test(countries) || /(에이아이|에이전트|에이젼트|플러팅|굿즈|리셀|클라우드|알고리즘|챗봇|프롬프트|플랫폼|드론|로봇|스마트|디지털|메타버스|스트리밍|인플루언서|콘텐츠|마케팅|브랜딩|커뮤니티|루틴|멘탈|힐링|번아웃|워케이션|팝업|비건|디톡스|웰니스|스펙|피드백|업데이트|서버|데이터|코딩|앱)/i.test(term);
  const hasHanja = /\p{Script=Han}/u.test(origins) || /한자/.test(countries);
  const isNative = exact.some((item) => item.originCountry === "고유어" || (!item.origin && !item.originCountry));

  if (hasForeign && hasHanja) return { code: "mixed", label: "혼종어", description: "외국어 요소와 한자어 또는 우리말 요소가 함께 확인됩니다." };
  if (hasForeign) return { code: "foreign", label: "외래어", description: "사전의 원어 정보에서 외국어 계통이 확인됩니다." };
  if (hasHanja) return { code: "sino", label: "한자어", description: "사전의 원어 정보에서 한자 계통이 확인됩니다." };
  if (isNative) return { code: "native", label: "고유어(순우리말)", description: "정확 일치 표제어에 별도의 외국어·한자 원어가 표시되지 않습니다." };
  return { code: "general", label: "일반 단어", description: "사전에는 등재되어 있지만 현재 정보만으로 세부 어종을 단정하기 어렵습니다." };
}

// 외래어·신조어 어근 매핑 (복합어 자동 조합용: 예 "에이아이 에이젼트" -> 슬기 + 일꾼/도우미/비서/심부름꾼)
const LOANWORD_ROOTS = [
  { re: /(에이아이|인공지능|\bai\b)/i, role: "mod", label: "인공지능", mods: ["슬기", "스스로", "똑똑", "알아서", "생각"] },
  { re: /(에이전트|에이젼트|agent|대리인|비서|어시스턴트|assistant)/i, role: "head", label: "대리 수행자", heads: ["일꾼", "도우미", "비서", "심부름꾼", "지기"] },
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

// 단일 개념별 맞춤 우리말 5개 제안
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
  { re: /(아이스크림|디저트|음식|먹거리|얼린|과자|음료|달콤|크림)/, concept: "먹거리나 음료, 디저트류를 이르는 말", words: [
    ["얼음단것", "차갑고 달콤하게 즐기는 얼린 간식", "감각적인 순우리말로 특징을 살렸습니다."],
    ["달콤먹거리", "달콤하게 즐기는 간식이나 음식", "쉬운 고유어 ‘달콤’과 ‘먹거리’ 조합입니다."],
    ["입즐거움", "먹을 때 기분 좋게 즐기는 별미", "부드러운 순우리말 창작 표현입니다."],
    ["살살녹이", "입안에서 부드럽게 녹는 먹거리", "의태어 ‘살살’과 ‘녹다’를 결합했습니다."],
    ["별미거리", "색다르게 즐기는 특별한 음식", "우리말 ‘별미’와 ‘거리’를 이었습니다."]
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
  ]}
];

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

  // 1) 공식 다듬은 말 / 비슷한말 우선 반영
  for (const ref of (kterm.officialRefinements || [])) {
    pushCandidate(
      ref.word,
      ref.definition || `‘${term}’을(를) 대신해 쓸 수 있는 우리말 표현`,
      `${ref.glossary || "국립국어원 사전"}에 수록된 다듬은 표현입니다.`
    );
  }

  // 2) 외래어 복합 어근 분석 (예: "에이아이 에이젼트" -> 슬기 + 일꾼/도우미/비서/심부름꾼/지기)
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
    const pairs = [
      [0, 0], [1, 1], [2, 3], [0, 2], [3, 4], [2, 0], [1, 2]
    ];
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
        `외래어 어근(${headItem.label})을 쉬운 순우리말로 다듬었습니다.`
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

  // 3) 단일 개념 패턴 매칭 (플러팅, 굿즈, 리셀, 아이스크림, 컴퓨터 등)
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

  // 각 후보에 대해 로컬 북한어 사전 대조 (0.1ms)
  const nkMatches = await Promise.all(candidates.slice(0, 5).map((c) => isNorthKoreanWordLocal(c.word)));
  const finalCandidates = candidates.slice(0, 5).map((c, idx) => ({
    ...c,
    northKoreanMatch: nkMatches[idx] || null
  }));

  return {
    enabled: true,
    mode: "offline",
    concept: allDefs[0] || synthesizedConcept || "",
    explanations: allDefs.slice(0, 4),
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

  // 1) 전체 단어(표기 변형 포함) 우선 조회
  let decoded = await lookupWordWithVariants(term, meta);
  let matchedByParts = false;

  // 2) 띄어쓰기 복합어인 경우(예: "에이아이 에이젼트") 각 구성 단어를 개별 조회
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
  const wordType = abbreviation
    ? { code: "abbreviation", label: "요즘 줄임말", description: "여러 공개 온라인 사용례에서 반복 확인해 수집·검수한 자료입니다." }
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
