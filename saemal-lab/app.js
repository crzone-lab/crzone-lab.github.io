import { escapeHtml as esc, normalizeWord } from "./js/text.js";
import { failProgress, finishProgress, startProgress } from "./js/progress.js";
import { initAbbreviationBrowser } from "./js/abbreviation-browser.js";
import { analyzeTermOffline } from "./js/static-engine.js?v=20261226-1";

const $ = (s) => document.querySelector(s);
const splashEl = $("#app-splash");
const splashStartEl = $("#splash-start");
const settingsToggleEl = $("#settings-toggle");
const settingsPanelEl = $("#settings-panel");
const fontSizeRangeEl = $("#font-size-range");
const fontSizeValueEl = $("#font-size-value");
const openKeyDialogBtnEl = $("#open-key-dialog-btn");
const currentKeyBadgeEl = $("#current-key-badge");
const keyDialogEl = $("#gemini-key-dialog");
const keyCloseEl = $("#gemini-key-close");
const keyFormEl = $("#gemini-key-form");
const keyInputEl = $("#gemini-key-input");
const keyMsgEl = $("#gemini-key-message");
const keyQuotaAlertEl = $("#gemini-key-quota-alert");
const keyRemoveBtnEl = $("#gemini-key-remove");
const keyToggleVisEl = $("#gemini-key-toggle-vis");
const termEl = $("#term");
const go = $("#go");
const statusEl = $("#status");
const resultEl = $("#result");
const baseFontSizes = new WeakMap();
let currentFontScale = 100;

function getStoredGeminiKey() {
  try { return localStorage.getItem("saemal_gemini_api_key") || ""; } catch { return ""; }
}

function setStoredGeminiKey(key) {
  try {
    if (key) localStorage.setItem("saemal_gemini_api_key", key);
    else localStorage.removeItem("saemal_gemini_api_key");
  } catch {}
  updateKeyBadge();
}

function updateKeyBadge() {
  const key = getStoredGeminiKey();
  if (currentKeyBadgeEl) {
    if (key) {
      currentKeyBadgeEl.textContent = "개인 키 적용됨";
      currentKeyBadgeEl.classList.add("custom");
    } else {
      currentKeyBadgeEl.textContent = "오프라인 모드";
      currentKeyBadgeEl.classList.remove("custom");
    }
  }
}
updateKeyBadge();

function openGeminiKeyDialog(isQuotaAlert = false) {
  if (!keyDialogEl) return;
  const currentKey = getStoredGeminiKey();
  if (keyInputEl) keyInputEl.value = currentKey;
  if (keyMsgEl) {
    keyMsgEl.textContent = "";
    keyMsgEl.className = "suggest-message";
  }
  if (keyQuotaAlertEl) {
    if (isQuotaAlert) keyQuotaAlertEl.classList.remove("hidden");
    else keyQuotaAlertEl.classList.add("hidden");
  }
  if (keyRemoveBtnEl) keyRemoveBtnEl.hidden = !currentKey;
  if (settingsPanelEl) {
    settingsPanelEl.hidden = true;
    settingsToggleEl?.setAttribute("aria-expanded", "false");
  }
  if (!keyDialogEl.open) keyDialogEl.showModal();
}

function closeGeminiKeyDialog() {
  if (keyDialogEl?.open) keyDialogEl.close();
}

keyToggleVisEl?.addEventListener("click", () => {
  if (!keyInputEl) return;
  if (keyInputEl.type === "password") {
    keyInputEl.type = "text";
    keyToggleVisEl.textContent = "🙈";
  } else {
    keyInputEl.type = "password";
    keyToggleVisEl.textContent = "👁️";
  }
});

keyFormEl?.addEventListener("submit", (e) => {
  e.preventDefault();
  const inputKey = keyInputEl?.value?.trim() || "";
  if (!inputKey) {
    if (keyMsgEl) {
      keyMsgEl.textContent = "API 키를 입력해주세요.";
      keyMsgEl.style.color = "#c54f7b";
    }
    return;
  }
  setStoredGeminiKey(inputKey);
  if (keyMsgEl) {
    keyMsgEl.textContent = "API 키가 성공적으로 저장되었습니다!";
    keyMsgEl.style.color = "#4f7654";
  }
  setTimeout(() => {
    closeGeminiKeyDialog();
    if (termEl?.value?.trim()) analyze();
  }, 400);
});

keyRemoveBtnEl?.addEventListener("click", () => {
  setStoredGeminiKey("");
  if (keyInputEl) keyInputEl.value = "";
  if (keyRemoveBtnEl) keyRemoveBtnEl.hidden = true;
  if (keyMsgEl) {
    keyMsgEl.textContent = "등록된 키가 삭제되었습니다. 오프라인 추천 모드를 사용합니다.";
    keyMsgEl.style.color = "#7a7167";
  }
});

keyCloseEl?.addEventListener("click", closeGeminiKeyDialog);
openKeyDialogBtnEl?.addEventListener("click", () => openGeminiKeyDialog(false));
keyDialogEl?.addEventListener("click", (e) => {
  if (e.target === keyDialogEl) closeGeminiKeyDialog();
});

function applyFontScale(percent) {
  currentFontScale = Number(percent) || 100;
  document.querySelectorAll(".page-shell *, .abbreviation-dialog *").forEach((element) => {
    if (!baseFontSizes.has(element)) baseFontSizes.set(element, parseFloat(getComputedStyle(element).fontSize));
    const baseSize = baseFontSizes.get(element);
    if (Number.isFinite(baseSize)) element.style.fontSize = `${baseSize * currentFontScale / 100}px`;
  });
  if (fontSizeValueEl) fontSizeValueEl.value = `${currentFontScale}%`;
  if (fontSizeRangeEl) fontSizeRangeEl.value = String(currentFontScale);
}

try { currentFontScale = Number(localStorage.getItem("saemal-font-size")) || 100; } catch {}
applyFontScale(currentFontScale);

settingsToggleEl?.addEventListener("click", () => {
  const opening = settingsPanelEl.hidden;
  settingsPanelEl.hidden = !opening;
  settingsToggleEl.setAttribute("aria-expanded", String(opening));
});

fontSizeRangeEl?.addEventListener("input", (event) => {
  applyFontScale(event.target.value);
  try { localStorage.setItem("saemal-font-size", String(currentFontScale)); } catch {}
});

document.addEventListener("click", (event) => {
  if (settingsPanelEl?.hidden || event.target.closest(".settings-wrap")) return;
  settingsPanelEl.hidden = true;
  settingsToggleEl?.setAttribute("aria-expanded", "false");
});

function closeSplash() {
  if (!splashEl || splashEl.classList.contains("closing")) return;
  splashEl.classList.add("closing");
  document.body.classList.remove("splash-active");
  setTimeout(() => splashEl.remove(), 520);
}

if (splashEl) {
  document.body.classList.add("splash-active");
  splashStartEl?.addEventListener("click", closeSplash);
}

initAbbreviationBrowser({ escapeHtml: esc, refreshFonts: () => applyFontScale(currentFontScale) });

function ktermHtml(data = {}) {
  if (!data.enabled) return `<div class="source-state">로컬 국어사전 데이터가 준비되지 않았습니다.</div>`;
  if (data.error) return `<div class="source-state error">국어사전 조회 오류: ${esc(data.error)}</div>`;
  if (!data.results?.length) return `<div class="source-state">표준·기초사전 검색 결과가 없습니다.</div>`;
  const rows = data.results.slice(0, 3);
  return `
    <div class="source-list">
      ${rows.map((x) => `
        <div class="source-item">
          <div class="result-line"><b>${esc(x.word)}</b>${x.pos ? `<span>${esc(x.pos)}</span>` : ""}</div>
          ${x.definition ? `<p class="clamp">${esc(x.definition)}</p>` : ""}
        </div>
      `).join("")}
      ${data.results.length > rows.length ? `<div class="more-count">그 밖의 결과 ${data.results.length - rows.length}건</div>` : ""}
    </div>
  `;
}

function openDictHtml(data = {}) {
  if (!data.enabled) return `<div class="source-state">로컬 우리말샘 데이터가 준비되지 않았습니다.</div>`;
  if (data.error) return `<div class="source-state error">우리말샘 조회 오류: ${esc(data.error)}</div>`;
  if (!data.results?.length) return `<div class="source-state">우리말샘 검색 결과가 없습니다.</div>`;
  const rows = data.results.slice(0, 3);
  return `<div class="source-list">${rows.map((x) => `
    <div class="source-item">
      <div class="result-line"><b>${esc(x.word)}</b>${x.pos ? `<span>${esc(x.pos)}</span>` : ""}</div>
      ${x.definition ? `<p class="clamp">${esc(x.definition)}</p>` : ""}
    </div>`).join("")}
    ${data.results.length > rows.length ? `<div class="more-count">그 밖의 결과 ${data.results.length - rows.length}건</div>` : ""}
  </div>`;
}

function renderDictionaries(data) {
  const ktermCount = data.kterm?.results?.length || 0;
  const openDictCount = data.openDict?.results?.length || 0;
  const refinements = data.kterm?.officialRefinements || [];
  const hasKorean = refinements.length > 0;
  const northKorean = data.northKorean || [];
  const abbreviation = data.abbreviation;
  const aiCandidates = data.ai?.candidates || [];
  const isGeminiMode = data.ai?.mode === "gemini";
  const exactKterm = data.kterm?.results?.find((x) => normalizeWord(x.word) === normalizeWord(data.term));
  const exactOpenDict = data.openDict?.results?.find((x) => normalizeWord(x.word) === normalizeWord(data.term));
  const basicDescription = abbreviation?.meaning
    || (isGeminiMode || data.wordType?.label?.includes("AI/IT") ? data.ai?.concept : "")
    || refinements[0]?.definition
    || exactKterm?.definition
    || exactOpenDict?.definition
    || data.ai?.concept
    || "사전에서 이 말의 간단한 뜻풀이를 확인하지 못했습니다.";
  const extraDescriptions = [
    ...(data.ai?.explanations || []),
    ...(data.kterm?.results || []).filter((x) => normalizeWord(x.word) === normalizeWord(data.term)).map((x) => x.definition),
    ...(data.openDict?.results || []).filter((x) => normalizeWord(x.word) === normalizeWord(data.term)).map((x) => x.definition)
  ].filter((text, index, all) => text && text !== basicDescription && all.indexOf(text) === index).slice(0, 8);
  const firstDescriptions = extraDescriptions.slice(0, 3);
  const deeperDescriptions = extraDescriptions.slice(3);

  resultEl.innerHTML = `
    <article class="card">
      <div class="result-topline">
        <span class="badge ${abbreviation ? "abbreviation" : "official"}">${abbreviation ? "요즘 줄임말 + 로컬 사전" : "로컬 사전 통합 검색"}</span>
        <span class="total-count">참고 결과 ${ktermCount + openDictCount}건</span>
      </div>
      <div class="word-title-row">
        <h2>“${esc(data.term)}”</h2>
        <span class="word-type ${esc(data.wordType?.code || "unknown")}" title="${esc(data.wordType?.description || "")}">${esc(data.wordType?.label || "확인 필요")}</span>
      </div>

      <section class="word-explanation">
        <span>기본 뜻</span>
        <p>${esc(basicDescription)}</p>
        <small>${abbreviation ? "여러 온라인 사용례를 확인한 수집·검수 자료" : isGeminiMode ? "Gemini가 사전 검색 내용을 참고해 정리한 개념" : "로컬 국어사전(89만 건)에서 가져온 뜻풀이"}</small>
        ${firstDescriptions.length ? `
          <details class="word-more">
            <summary><span class="more-open">더보기 ＋</span><span class="more-close">접기 －</span></summary>
            <div class="word-more-content">
              ${firstDescriptions.map((text, i) => `<div><i>${i + 1}</i><p>${esc(text)}</p></div>`).join("")}
              ${deeperDescriptions.length ? `
                <details class="word-more-deeper">
                  <summary><span class="deeper-open">설명 더보기 ＋</span><span class="deeper-close">설명 접기 －</span></summary>
                  <div class="deeper-content">
                    ${deeperDescriptions.map((text, i) => `<div><i>${i + 4}</i><p>${esc(text)}</p></div>`).join("")}
                  </div>
                </details>
              ` : ""}
            </div>
          </details>
        ` : ""}
      </section>

      ${abbreviation ? `
        <section class="abbreviation-block">
          <div class="block-title"><span>요즘 줄임말</span><small>${esc(abbreviation.status)}</small></div>
          <div class="abbreviation-full"><b>${esc(abbreviation.short)}</b><span>→</span><strong>${esc(abbreviation.full)}</strong></div>
          <p>${esc(abbreviation.meaning)}</p>
          <dl>
            <div><dt>분야</dt><dd>${esc(abbreviation.category)}</dd></div>
            <div><dt>사용 예</dt><dd>${esc(abbreviation.example)}</dd></div>
            <div><dt>사용 안내</dt><dd>${esc(abbreviation.caution)}</dd></div>
          </dl>
          <small class="abbreviation-note">줄임말은 빠르게 변하므로 공개 자료와 실제 사용례를 확인해 계속 추가·수정합니다.</small>
        </section>
      ` : ""}

      ${northKorean.length ? `
        <section class="north-korean-block">
          <div class="block-title"><span>북한말 자료</span><small>우리말샘 로컬 사전</small></div>
          ${northKorean.slice(0, 5).map((item) => `
            <div class="north-korean-word">
              <div><b>${esc(item.word)}</b><span>북한어</span>${item.pos ? `<em>${esc(item.pos)}</em>` : ""}</div>
              <p>${esc(item.definition || "뜻풀이가 없습니다.")}</p>
            </div>
          `).join("")}
          <small class="north-note">우리말샘의 북한어 분류 자료(71,254건 내장)이며, 현재 북한의 최신 쓰임과 차이가 있을 수 있습니다.</small>
        </section>
      ` : ""}

      ${hasKorean ? `
        <section class="answer-block">
          <div class="block-title"><span>추천 우리말</span><small>국립국어원 로컬 사전</small></div>
          ${refinements.slice(0, 3).map((x) => `
            <div class="answer-word"><b>${esc(x.word)}</b><p>${esc(x.definition || "관련 다듬은 말 자료")}</p>${x.sourceWord ? `<small>‘${esc(x.sourceWord)}’의 다듬은 말 · ${esc(x.glossary || "국립국어원")}</small>` : ""}</div>
          `).join("")}
        </section>
      ` : ""}

      ${data.aiRequested ? `
        <section class="ai-proposal">
          <div class="ai-heading"><span class="ai-spark">✦</span><div><small>${isGeminiMode ? "Gemini AI 제안" : "오프라인 사전 조합 제안"}</small><h3>새 우리말을 제안해요</h3></div></div>
          ${aiCandidates.length ? `
            <div class="generated-words">
              ${aiCandidates.map((x, i) => `
                <article><div><i>${i + 1}</i><b>${esc(x.word)}</b>${x.northKoreanMatch ? `<span class="north-match">북한말에도 등재됨</span>` : `<span class="created-match">${isGeminiMode ? "AI 창작어" : "우리말 제안"}</span>`}</div><p>${esc(x.meaning)}</p><small>${esc(x.reason)}</small>${x.northKoreanMatch ? `<small class="north-match-detail">우리말샘 북한어 뜻: ${esc(x.northKoreanMatch.definition)}</small>` : ""}</article>
              `).join("")}
            </div>
          ` : `
            <p>사전에 아직 등재되지 않은 새로운 표현이에요. 개인 Gemini API 키를 등록하면 어떤 신조어든 AI가 알맞은 우리말 5개를 창작해 드립니다.</p>
          `}
          ${!isGeminiMode ? `
            <div style="text-align:center;margin-top:12px;">
              <button type="button" class="settings-action-btn" data-action="open-key-dialog">✨ 개인 Gemini 키로 더 창의적인 AI 새말 받기 (선택)</button>
            </div>
          ` : ""}
          <div class="ai-caution">새말 제안은 공식 표준어가 아니며, 창작 참고용 표현입니다.</div>
        </section>
      ` : ""}

      <details class="dictionary-details">
        <summary>사전 검색 결과 간단히 보기</summary>
        <section class="dictionary-section compact">
          <div class="source-heading"><div><span class="source-logo kterm">표</span><div><b>표준·기초사전</b><small>국립국어원 로컬 사전</small></div></div><em>${ktermCount}건</em></div>
          ${ktermHtml(data.kterm)}
        </section>
        <section class="dictionary-section compact">
          <div class="source-heading"><div><span class="source-logo open">우</span><div><b>우리말샘</b><small>개방 사전 · 북한어 포함 (로컬)</small></div></div><em>${openDictCount}건</em></div>
          ${openDictHtml(data.openDict)}
        </section>
      </details>

      <div class="notice">모든 사전·북한말 검색은 외부 API 없이 기기에서 바로 조회됩니다.</div>
    </article>
  `;

  resultEl.querySelectorAll('[data-action="open-key-dialog"]').forEach((btn) => {
    btn.addEventListener("click", () => openGeminiKeyDialog(false));
  });

  applyFontScale(currentFontScale);
}

async function analyze() {
  const term = termEl.value.trim();
  if (!term) {
    termEl.focus();
    return;
  }

  go.disabled = true;
  resultEl.innerHTML = "";
  statusEl.classList.add("hidden");
  startProgress();

  try {
    const customKey = getStoredGeminiKey();
    const data = await analyzeTermOffline(term, customKey);
    statusEl.classList.add("hidden");
    finishProgress(data);
    renderDictionaries(data);
  } catch (e) {
    failProgress(e.message || "검색 중 오류가 발생했습니다.");
  } finally {
    go.disabled = false;
  }
}

go.addEventListener("click", analyze);
termEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") analyze();
});

document.querySelectorAll("[data-term]").forEach((button) => {
  button.addEventListener("click", () => {
    termEl.value = button.dataset.term;
    termEl.focus();
  });
});
