const progress = document.querySelector("#search-progress");
const fill = document.querySelector("#progress-fill");
const label = document.querySelector("#progress-label");
const percent = document.querySelector("#progress-percent");
const steps = [...document.querySelectorAll(".progress-steps span")];
let timers = [];

function update(value, message, activeStep = 0) {
  progress.classList.remove("hidden", "error");
  progress.setAttribute("aria-valuenow", String(value));
  fill.style.width = `${value}%`;
  label.textContent = message;
  percent.textContent = `${value}%`;
  steps.forEach((step, index) => {
    step.classList.toggle("done", index < activeStep);
    step.classList.toggle("active", index === activeStep);
  });
}

export function startProgress() {
  timers.forEach(clearTimeout);
  timers = [];
  update(12, "온용어와 우리말샘을 찾고 있어요", 0);
  timers.push(setTimeout(() => update(38, "사전 결과를 모으고 있어요", 0), 550));
  timers.push(setTimeout(() => update(58, "고유어·한자어·외래어를 구분하고 있어요", 1), 1200));
  timers.push(setTimeout(() => update(76, "필요하면 AI 새말 후보를 준비해요", 2), 2100));
  timers.push(setTimeout(() => update(88, "결과를 알기 쉽게 정리하고 있어요", 3), 4000));
}

export function finishProgress(data) {
  timers.forEach(clearTimeout);
  timers = [];
  update(100, data.aiRequested ? "사전 검색과 새말 제안이 완료됐어요" : "사전 검색이 완료됐어요", 3);
  steps.forEach((step) => { step.classList.add("done"); step.classList.remove("active"); });
  setTimeout(() => progress.classList.add("hidden"), 900);
}

export function failProgress(message) {
  timers.forEach(clearTimeout);
  update(100, `검색 중 오류가 발생했어요: ${message}`, 3);
  progress.classList.add("error");
}
