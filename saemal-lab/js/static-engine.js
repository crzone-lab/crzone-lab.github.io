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
  // Fallback if server auto-decompressed gzip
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

export async function isNorthKoreanWordLocal(word) {
  const norm = normalizeWord(word);
  if (!norm) return null;
  try {
    const [meta, bucket] = await Promise.all([loadMeta(), loadBucket(norm)]);
    const list = bucket[norm] || [];
    for (const tuple of list) {
      if (tuple[3] === 2) { // 2 === "북한어"
        return decodeEntry(tuple, meta);
      }
    }
  } catch {}
  return null;
}

function classifyInputLocal(term, ktermResults, openDictResults) {
  const query = normalizeWord(term);
  const exact = [...ktermResults, ...openDictResults].filter((item) => normalizeWord(item.word) === query);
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
  const hasForeign = /[A-Za-z]/.test(origins) || FOREIGN_LANG_RE.test(countries);
  const hasHanja = /\p{Script=Han}/u.test(origins) || /한자/.test(countries);
  const isNative = exact.some((item) => item.originCountry === "고유어" || (!item.origin && !item.originCountry));

  if (hasForeign && hasHanja) return { code: "mixed", label: "혼종어", description: "외국어 요소와 한자어 또는 우리말 요소가 함께 확인됩니다." };
  if (hasForeign) return { code: "foreign", label: "외래어", description: "사전의 원어 정보에서 외국어 계통이 확인됩니다." };
  if (hasHanja) return { code: "sino", label: "한자어", description: "사전의 원어 정보에서 한자 계통이 확인됩니다." };
  if (isNative) return { code: "native", label: "고유어(순우리말)", description: "정확 일치 표제어에 별도의 외국어·한자 원어가 표시되지 않습니다." };
  return { code: "general", label: "일반 단어", description: "사전에는 등재되어 있지만 현재 정보만으로 세부 어종을 단정하기 어렵습니다." };
}

// 오프라인 우리말 5개 제안 엔진 (API 키 없이 사전 뜻풀이·다듬은 말·고유어 어근 조합으로 5개 생성)
const CONCEPT_PATTERNS = [
  { re: /(호감|매력|유혹|끼|설렘|사랑|연애)/, concept: "상대에게 호감을 표현하는 말이나 행동", words: [
    ["호감짓", "마음에 드는 상대에게 은근히 호감을 드러내는 행동", "‘호감’과 행동을 뜻하는 고유어 ‘짓’을 결합한 표현입니다."],
    ["마음눈짓", "말없이 다정한 눈빛이나 태도로 마음을 전하는 일", "부드럽고 직관적인 순우리말 조합입니다."],
    ["다정손짓", "친근하고 설레게 다가가는 태도", "친근한 어감의 고유어 ‘다정’과 ‘손짓’을 엮었습니다."],
    ["끌림말", "상대의 마음을 사로잡으려는 다정한 말", "‘끌림’과 ‘말’로 뜻을 쉽게 전달합니다."],
    ["마음두드림", "상대의 마음에 살며시 노크하듯 다가가는 표현", "우리말 동사 ‘두드리다’에서 온 따뜻한 새말입니다."]
  ]},
  { re: /(상품|물건|기념|제품|굿즈|판매|기획|판매|물품)/, concept: "특정 브랜드나 팬을 위해 만든 기념·기획 물품", words: [
    ["기념물건", "특별한 대상이나 행사를 기리며 소장하는 물품", "누구나 바로 이해할 수 있는 쉬운 우리말입니다."],
    ["모음품", "팬이나 애호가가 하나씩 모으는 기획 물건", "수집의 즐거움을 담은 간결한 표현입니다."],
    ["팬꾸러미", "좋아하는 대상을 담아 만든 소장용 물품", "고유어 ‘꾸러미’로 친근하게 다듬었습니다."],
    ["빛남물건", "특별한 의미를 담아 반짝이게 만든 기획 상품", "우리말 어감을 살린 창작 제안입니다."],
    ["마음담품", "팬심과 추억을 담아 간직하는 물건", "‘마음을 담다’에서 줄여 만든 부드러운 말입니다."]
  ]},
  { re: /(되팔|재판매|중고|거래|리셀|이윤|사서)/, concept: "물건을 사서 다시 되파는 거래 방식", words: [
    ["되팔기", "사 온 물건을 다른 사람에게 다시 파는 일", "가장 직관적인 순우리말 동사형 표현입니다."],
    ["다시팔이", "구한 물건을 웃돈이나 적정가에 다시 파는 거래", "고유어 ‘다시’와 ‘팔이’를 결합했습니다."],
    ["돌려팔기", "한 번 거친 물건을 새 주인에게 넘겨 파는 일", "순환 거래의 뜻을 담은 우리말입니다."],
    ["이어팔기", "기존 소유자가 다음 사람에게 이어 파는 거래", "부드러운 우리말 어근 ‘잇다’를 활용했습니다."],
    ["되넘김", "구입한 물건을 다른 이에게 되넘기는 일", "짧고 입에 붙는 고유어 명사형입니다."]
  ]},
  { re: /(음식|먹|얼린|과자|음료|맛|달콤|크림|요리)/, concept: "먹거리나 음료, 디저트류를 이르는 말", words: [
    ["달콤먹거리", "달콤하게 즐기는 간식이나 음식", "쉬운 고유어 ‘달콤’과 ‘먹거리’ 조합입니다."],
    ["차갑단것", "시원하고 달콤하게 먹는 간식", "감각적인 우리말로 특징을 살렸습니다."],
    ["입즐거움", "먹을 때 기분 좋게 즐기는 별미", "부드러운 순우리말 창작 표현입니다."],
    ["살살녹이", "입안에서 부드럽게 녹는 먹거리", "의태어 ‘살살’과 ‘녹다’를 결합했습니다."],
    ["별미거리", "색다르게 즐기는 특별한 음식", "우리말 ‘별미’와 ‘거리’를 이었습니다."]
  ]},
  { re: /(컴퓨터|전자|디지털|온라인|인터넷|프로그램|소프트웨어|앱|인공지능|스마트|기기|장치|데이터)/, concept: "디지털 기기나 정보 처리 기술 관련 표현", words: [
    ["슬기틀", "복잡한 계산과 일을 똑똑하게 처리하는 기기", "고유어 ‘슬기’와 ‘틀’을 결합한 표현입니다."],
    ["셈틀", "빠르게 셈하고 자료를 다루는 장치", "대표적인 순우리말 다듬은 말 형태입니다."],
    ["누리도구", "인터넷 세상에서 유용하게 쓰는 기능이나 앱", "세상을 뜻하는 고유어 ‘누리’를 활용했습니다."],
    ["알림창", "정보를 정리해 한눈에 보여주는 화면·도구", "직관적이고 발음하기 쉬운 우리말입니다."],
    ["이어망", "사람과 정보를 촘촘히 연결하는 디지털 공간", "‘잇다’와 ‘망’을 결합한 간결한 말입니다."]
  ]},
  { re: /(운동|건강|달리|걷|몸|체력|휴식|힐링|치유)/, concept: "몸과 마음을 돌보거나 가꾸는 활동", words: [
    ["숨고르기", "지친 몸과 마음을 편안히 다독이는 시간", "일상에서 쓰기 좋은 따뜻한 순우리말입니다."],
    ["마음쉼", "복잡한 생각을 내려놓고 쉬는 일", "짧고 기억하기 쉬운 고유어 조합입니다."],
    ["몸가꿈", "건강하게 몸을 단련하고 돌보는 활동", "‘몸’과 ‘가꾸다’를 결합한 표현입니다."],
    ["새힘채움", "휴식이나 운동으로 활력을 되찾는 일", "긍정적인 어감의 순우리말입니다."],
    ["다독임", "스스로의 몸과 마음을 어루만져 회복하는 일", "부드러운 고유어 명사형입니다."]
  ]}
];

const NATIVE_TEMPLATES = [
  (root) => [`${root}말`, `‘${root}’의 뜻을 쉽고 자연스럽게 풀어낸 우리말`, "핵심 뜻을 담은 짧은 명사형 제안입니다."],
  (root) => [`${root}짓`, `‘${root}’과 관련된 행동이나 표현을 이르는 말`, "고유어 접미사 ‘-짓’을 붙여 생동감을 살렸습니다."],
  (root) => [`${root}살이`, `‘${root}’이 일상 속에 스며든 모습이나 방식`, "고유어 ‘살이’를 붙여 친근하게 다듬었습니다."],
  (root) => [`${root}결`, `‘${root}’이 지닌 분위기나 흐름을 나타내는 말`, "우리말 ‘결’을 결합해 부드러운 어감을 주었습니다."],
  (root) => [`${root}모음`, `‘${root}’과 관련된 요소나 쓰임을 아우르는 말`, "누구나 뜻을 짐작하기 쉬운 고유어 조합입니다."],
  (root) => [`새${root}`, `기존의 낯선 표현을 대신할 새로운 우리말`, "접두사 ‘새-’를 더해 산뜻하게 제안했습니다."]
];

function extractKoreanRoot(term, definition) {
  const text = `${definition || ""}`;
  // 뜻풀이에서 의미 있는 2~3글자 한글 명사 후보 추출
  const stop = new Set(["하는", "있는", "없는", "되는", "같은", "따위", "이르는", "말함", "것을", "사람", "경우", "때에", "위해", "대한", "통해", "에서", "으로", "이나", "또는", "그리고", "관련", "사용", "표현", "의미", "상태", "모양", "방식", "정도", "하나", "모든"]);
  const matches = text.match(/[가-힣]{2,3}/g) || [];
  for (const m of matches) {
    if (!stop.has(m) && m !== term) return m;
  }
  return "우리";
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

  // 1) 공식 다듬은 말 / 비슷한말 우선 반영
  for (const ref of (kterm.officialRefinements || [])) {
    pushCandidate(
      ref.word,
      ref.definition || `‘${term}’을(를) 대신해 쓸 수 있는 우리말 표현`,
      `${ref.glossary || "국립국어원 사전"}에 수록된 다듬은 표현입니다.`
    );
  }

  // 2) 뜻풀이 의미 영역 기반 맞춤 고유어 후보
  let matchedConcept = "";
  for (const pat of CONCEPT_PATTERNS) {
    if (pat.re.test(combinedText)) {
      matchedConcept = pat.concept;
      for (const [w, m, r] of pat.words) {
        if (candidates.length >= 5) break;
        pushCandidate(w, m, r);
      }
      if (candidates.length >= 5) break;
    }
  }

  // 3) 부족한 후보 수는 뜻풀이 핵심 어근 기반 고유어 조합으로 채움
  if (candidates.length < 5) {
    const root = extractKoreanRoot(term, allDefs[0] || "");
    for (const make of NATIVE_TEMPLATES) {
      if (candidates.length >= 5) break;
      const [w, m, r] = make(root);
      pushCandidate(w, m, r);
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
    concept: allDefs[0] || matchedConcept || `‘${term}’의 뜻을 살려 로컬 사전 기반으로 만든 우리말 제안입니다.`,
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
  const [meta, refinements, bucket] = await Promise.all([
    loadMeta(),
    loadRefinements(),
    loadBucket(norm)
  ]);

  const rawList = bucket[norm] || [];
  const decoded = rawList.map((tuple) => decodeEntry(tuple, meta));

  const ktermResults = decoded.filter((x) => x.source === "표준국어대사전" || x.source === "한국어기초사전");
  const openDictResults = decoded.filter((x) => x.source === "우리말샘");

  // 표준·기초사전에 정확 일치가 없으면 우리말샘 항목도 kterm 참고에 보강
  const ktermFinal = ktermResults.length ? ktermResults : openDictResults.slice(0, 6);

  const officialRefinements = (refinements[norm] || []).map(([sourceWord, word, definition, glossary]) => ({
    word,
    sourceWord,
    definition,
    glossary
  }));

  const kterm = { enabled: true, mode: "local", results: ktermFinal.slice(0, 10), officialRefinements };
  const openDict = { enabled: true, mode: "local", results: openDictResults.slice(0, 15) };
  const northKorean = openDictResults.filter((x) => x.type === "북한어");

  const abbreviation = findAbbreviation(term);
  const wordType = abbreviation
    ? { code: "abbreviation", label: "요즘 줄임말", description: "여러 공개 온라인 사용례에서 반복 확인해 수집·검수한 자료입니다." }
    : classifyInputLocal(term, ktermFinal, openDictResults);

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
        // Gemini 실패 시에도 오프라인 우리말 5개 제안으로 자동 폴백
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
