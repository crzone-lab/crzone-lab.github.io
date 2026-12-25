import { abbreviations } from "./abbreviations-data.js";

const INITIALS = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ", "기타"];
const CHOSEONG = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

function firstInitial(word = "") {
  const code = word.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return "기타";
  const initial = CHOSEONG[Math.floor(code / 588)];
  return { "ㄲ": "ㄱ", "ㄸ": "ㄷ", "ㅃ": "ㅂ", "ㅆ": "ㅅ", "ㅉ": "ㅈ" }[initial] || initial;
}

export function initAbbreviationBrowser({ escapeHtml, refreshFonts }) {
  const toggle = document.querySelector("#abbreviation-browser-toggle");
  const browser = document.querySelector("#abbreviation-browser");
  const filters = document.querySelector("#initial-filters");
  const count = document.querySelector("#abbreviation-list-count");
  const list = document.querySelector("#abbreviation-list");
  const dialog = document.querySelector("#abbreviation-dialog");
  const dialogClose = document.querySelector("#abbreviation-dialog-close");
  const suggestDialog = document.querySelector("#abbreviation-suggest-dialog");
  const suggestClose = document.querySelector("#abbreviation-suggest-close");
  const suggestForm = document.querySelector("#abbreviation-suggest-form");
  const suggestMessage = document.querySelector("#abbreviation-suggest-message");
  let words = [];
  let selectedInitial = "전체";

  function renderFilters() {
    filters.innerHTML = ["전체", ...INITIALS].map((initial) => `
      <button type="button" data-initial="${initial}" class="${initial === selectedInitial ? "active" : ""}" aria-pressed="${initial === selectedInitial}">${initial}</button>
    `).join("") + `<button type="button" data-suggest-open class="abbreviation-suggest-open">＋ 줄임말 추가</button>`;
  }

  function renderWords() {
    const visible = words
      .filter((item) => selectedInitial === "전체" || firstInitial(item.short) === selectedInitial)
      .sort((a, b) => a.short.localeCompare(b.short, "ko"));
    count.textContent = selectedInitial === "전체" ? `전체 ${visible.length}개` : `${selectedInitial}으로 시작하는 줄임말 ${visible.length}개`;
    list.innerHTML = visible.length ? visible.map((item) => `
      <button type="button" data-word="${escapeHtml(item.short)}"><b>${escapeHtml(item.short)}</b><span>${escapeHtml(item.full)}</span></button>
    `).join("") : `<p class="empty-list">등록된 줄임말이 없습니다.</p>`;
    refreshFonts();
  }

  function showWord(item) {
    document.querySelector("#abbreviation-dialog-category").textContent = item.category;
    document.querySelector("#abbreviation-dialog-title").textContent = item.short;
    document.querySelector("#abbreviation-dialog-full").textContent = item.full;
    document.querySelector("#abbreviation-dialog-meaning").textContent = item.meaning;
    document.querySelector("#abbreviation-dialog-example").textContent = item.example;
    document.querySelector("#abbreviation-dialog-caution").textContent = item.caution;
    dialog.showModal();
  }

  function loadWords() {
    if (words.length) return;
    words = abbreviations || [];
    renderFilters();
    renderWords();
  }

  function openBrowser() {
    browser.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.querySelector("b").textContent = "−";
    loadWords();
    browser.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeBrowser() {
    browser.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector("b").textContent = "＋";
  }

  toggle?.addEventListener("click", () => browser.hidden ? openBrowser() : closeBrowser());
  filters?.addEventListener("click", (event) => {
    if (event.target.closest("[data-suggest-open]")) {
      suggestMessage.textContent = "";
      suggestDialog.showModal();
      return;
    }
    const button = event.target.closest("[data-initial]");
    if (!button) return;
    selectedInitial = button.dataset.initial;
    renderFilters();
    renderWords();
  });
  list?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-word]");
    if (!button) return;
    const item = words.find((word) => word.short === button.dataset.word);
    if (item) showWord(item);
  });
  dialogClose?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  suggestClose?.addEventListener("click", () => suggestDialog.close());
  suggestDialog?.addEventListener("click", (event) => { if (event.target === suggestDialog) suggestDialog.close(); });
  suggestForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(suggestForm);
    const suggestion = Object.fromEntries(formData.entries());
    suggestion.savedAt = new Date().toISOString();
    try {
      const stored = JSON.parse(localStorage.getItem("saemal-abbreviation-suggestions") || "[]");
      stored.push(suggestion);
      localStorage.setItem("saemal-abbreviation-suggestions", JSON.stringify(stored));
      suggestMessage.textContent = "신청서를 이 기기에 임시 저장했어요.";
      suggestForm.reset();
    } catch {
      suggestMessage.textContent = "임시 저장하지 못했어요. 브라우저 저장 설정을 확인해 주세요.";
    }
  });
}
