const colors = [
  ["#f3a6bd", "#aa6178"], ["#cbb0e2", "#846a9d"], ["#f1abc0", "#aa6478"],
  ["#d2b6e5", "#8b719f"], ["#f0a4b8", "#a95d72"], ["#d9b9e2", "#92759c"],
  ["#c9e8e7", "#759e9d"], ["#f5d6b0", "#ad8860"], ["#c6d2ee", "#7684a8"]
];
const palette = ["#f3a6bd", "#cbb0e2", "#c9e8e7", "#f5d6b0", "#c6d2ee", "#f4efe1"];

const grid = document.querySelector("#keyGrid");
const scoreView = document.querySelector("#score");
const comboView = document.querySelector("#combo");
const judgementView = document.querySelector("#judgement");
const startButton = document.querySelector("#startButton");
const startLabel = document.querySelector("#startLabel");
const keyDeck = document.querySelector(".key-deck");
const scoreCard = document.querySelector(".bottom-score-card");
const phoneShell = document.querySelector(".phone-shell");
const settingsToggle = document.querySelector("#settingsToggle");
const photoZoneToggle = document.querySelector("#photoZoneToggle");
const menuToggle = document.querySelector("#menuToggle");
const gameResetButton = document.querySelector("#gameResetButton");
const freeModeButton = document.querySelector("#freeModeButton");
const rhythmModeButton = document.querySelector("#rhythmModeButton");
const memoryModeButton = document.querySelector("#memoryModeButton");
const numberModeButton = document.querySelector("#numberModeButton");
const memoryActions = document.querySelector("#memoryActions");
const memoryLevelClock = document.querySelector("#memoryLevelClock");
const memoryTotalClock = document.querySelector("#memoryTotalClock");
const memoryStartButton = document.querySelector("#memoryStartButton");
const numberActions = document.querySelector("#numberActions");
const numberTarget = document.querySelector("#numberTarget");
const numberTime = document.querySelector("#numberTime");
const numberStartButton = document.querySelector("#numberStartButton");
const heroEyebrow = document.querySelector("#heroEyebrow");
const heroTitle = document.querySelector("#heroTitle");
const feedbackPanel = document.querySelector("#feedbackPanel");
const audioToggle = document.querySelector("#audioToggle");
const panelAudioToggle = document.querySelector("#panelAudioToggle");
const ledToggle = document.querySelector("#ledToggle");
const hapticToggle = document.querySelector("#hapticToggle");
const soundEditorTitle = document.querySelector("#soundEditorTitle");
const soundModeSelect = document.querySelector("#soundModeSelect");
const customSoundInput = document.querySelector("#customSoundInput");
const customSoundName = document.querySelector("#customSoundName");
const colorSwatches = document.querySelector("#colorSwatches");
const colorKeyGrid = document.querySelector("#colorKeyGrid");
const customColor = document.querySelector("#customColor");
const applyAllColor = document.querySelector("#applyAllColor");
const colorTargetLabel = document.querySelector("#colorTargetLabel");
const colorCategory = document.querySelector("#colorCategory");
const characterCategory = document.querySelector("#characterCategory");
const layoutCategory = document.querySelector("#layoutCategory");
const colorPanel = document.querySelector("#colorPanel");
const characterPanel = document.querySelector("#characterPanel");
const layoutPanel = document.querySelector("#layoutPanel");
const optionDone = document.querySelector("#optionDone");
const finishPbt = document.querySelector("#finishPbt");
const finishGloss = document.querySelector("#finishGloss");
const t = (key, vars) => window.FRTE_I18N?.t(key, vars) || key;
const artRoot = "./assets/art/";
const fixedRabbits = new Map([
  [0, "watermelon.png"],
  [2, "strawberry.png"],
  [8, "kiwi.png"]
]);
const randomRabbits = [
  "banana.png", "berry.png", "blueberry.png", "cherry.png", "coconut.png", "dragon fruit.png",
  "grape.png", "grapefruit.png", "gold kiwi.png", "lemon.png", "lime.png", "mango.png",
  "melon.png", "orange.png", "peach.png", "pear.png", "pineapple.png", "pomegranate.png",
  "yuzu.png", "hallabong.png", "passion fruit.png", "dragon fruit.png", "mangosteen.png"
];
const crossSlots = new Set([1, 3, 4, 5, 7]);
const customSlots = new Set();
// Per-key state (single source of truth for render / swap / persistence)
const keyArt = Array(9).fill("");        // built-in rabbit filename (under the custom art)
const keyCustom = Array(9).fill(null);   // custom image dataURL or null
// How the custom image fills the keycap face:
//   "full"   → photo / original-image mode: full-bleed across the whole top face (perspective mapped)
//   "cutout" → background removed: die-cut sticker with the original contain fit + margins
const keyCustomMode = Array(9).fill(null);
const keyColors = Array(9).fill("");     // keycap color hex
let materialFinish = "pbt";
let lastDieCutChoice = null;             // null = auto (on for cutouts, off for photos)

let running = false;
let currentMode = "free";
let memorySequence = [];
let memoryInputIndex = 0;
let memoryShowing = false;
let memoryActive = false;
let memoryTimer = 0;
let memoryClockTimer = 0;
let memoryStartTime = 0;
let memoryElapsed = 0;
let memoryLevelElapsed = 0;
let memoryStartCueTimer = 0;
let numberActive = false;
let numberTimer = 0;
let numberDeadline = 0;
let numberCorrectCount = 0;
let numberRequiredCount = 1;
let numberRoundLocked = false;
let numberSelectedKeys = [];

// Image Cropper & Select Option Modal Global State
let activeCropKeyIndex = -1;
let photoTargetKeyIndex = -1;
let activeFileInput = null;
let cropImage = new Image();
let cropSourceKind = "file";
let webcamStream = null;
let cameraFacingMode = "user";
let cameraZoom = 1;
// Orb v7 auto-cutout cropper state
let cropAnalysis = null;     // result of analyzeImageForCutout()
let cropBgCutout = false;    // true = [배경 지우기], false = [원본 그대로]
let cropTolerance = 24;
let cropUserScale = 1;       // 0.5 .. 2.8
let cropOffsetX = 0;
let cropOffsetY = 0;
let cropRotationDeg = 0;
let cropDieCut = false;
let cropCutState = null;     // { canvas, crop } for solid_bg / manual cutout
let cropLockedCrop = null;   // crop rect fixed at first cutout so the slider does not jump
let cropCutBuiltFor = -1;
let cropHasImage = false;
let cropRenderRaf = 0;

const cropModal = document.querySelector("#cropModal");
let cropCanvas = document.querySelector("#cropCanvas");
let cropCtx = cropCanvas.getContext("2d", { willReadFrequently: true });
const cropZoom = document.querySelector("#cropZoom");
const cropScaleInput = document.querySelector("#cropScale");
const cropRotate = document.querySelector("#cropRotate");
const cropCenter = document.querySelector("#cropCenter");
const cropCancel = document.querySelector("#cropCancel");
const cropApply = document.querySelector("#cropApply");
const cutoutBadge = document.querySelector("#cutoutBadge");
const cutoutHint = document.querySelector("#cutoutHint");
const cropControls = document.querySelector("#cropControls");
const bgCutoutBtn = document.querySelector("#bgCutoutBtn");
const bgOriginalBtn = document.querySelector("#bgOriginalBtn");
const tolRow = document.querySelector("#tolRow");
const tolSlider = document.querySelector("#tolSlider");
const tolValue = document.querySelector("#tolValue");
const dieCutToggle = document.querySelector("#dieCutToggle");
const cameraZoomRow = document.querySelector("#cameraZoomRow");
const actionSelectModal = document.querySelector("#actionSelectModal");
const btnChooseCamera = document.querySelector("#btnChooseCamera");
const btnChooseFolder = document.querySelector("#btnChooseFolder");
const btnSelectCancel = document.querySelector("#btnSelectCancel");
const webcamVideo = document.querySelector("#webcamVideo");
const btnToggleCamera = document.querySelector("#btnToggleCamera");
const btnSwitchCamera = document.querySelector("#btnSwitchCamera");
const btnCapturePhoto = document.querySelector("#btnCapturePhoto");
let score = 0;
let combo = 0;
let target = -1;
let previousTarget = -1;
let previousTargetExpiresAt = 0;
let beatTimer = 0;
let rhythmStep = 0;
const RHYTHM_BEAT_MS = 700;
const RHYTHM_TOUCH_GRACE_MS = 220;
let audioContext = null;
let soundEnabled = true;
const cameraShutterAudio = new Audio("./assets/camera_shutter.mp3");
cameraShutterAudio.preload = "auto";
let lastPressSoundStyle = -1;
const keySoundModes = Array(9).fill("random");
const customKeySounds = new Map();
const heldHapticTimers = new Map();
let ledEnabled = true;
let hapticEnabled = true;
let selectedKeyIndex = 0;
let selectedColor = colors[0][0];
let moveSource = null;
let layoutDragGhost = null;
const mobileStartScreen = document.querySelector("#mobileStartScreen");
const enterGameButton = document.querySelector("#enterGameButton");
function openImageFileInCropper(file, sourceKind, scaleBoost = 1) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = event => {
    cropSourceKind = sourceKind;
    cropImage = new Image();
    cropImage.onload = () => {
      if (sourceKind === "camera") stopWebcam();
      cropModal.style.display = "flex";
      beginCropSession(cropImage);
    };
    cropImage.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

colors.forEach(([color, dark], index) => {
  const key = document.createElement("div");
  key.className = "key";
  key.style.setProperty("--key", color);
  key.style.setProperty("--dark", dark);
  key.setAttribute("role", "button");
  key.setAttribute("tabindex", "0");
  key.setAttribute("aria-label", `${t("key")} ${index + 1}`);
  if (crossSlots.has(index)) key.classList.add("cross-slot");
  const rabbit = fixedRabbits.get(index) || randomRabbit(index);
  keyArt[index] = rabbit;
  keyColors[index] = color;
  const rabbitSource = artRoot + encodeURIComponent(rabbit).replaceAll("%2F", "/");
  key.innerHTML = `
    <span class="led-module" aria-hidden="true"></span>
    <span class="target-cue" aria-hidden="true"></span>
    <img class="rabbit-art" src="${rabbitSource}" alt="FruitRabbit">
    <span class="custom-art-layer" aria-hidden="true"></span>
    <span class="number-badge" aria-hidden="true">${index + 1}</span>
    <span class="character-move-outline" aria-hidden="true"></span>
    <label class="art-upload" title="${t("chooseImage")}">
      <input type="file" accept="image/*" aria-label="${t("chooseImage")} ${index + 1}">
    </label>`;
  const rabbitImage = key.querySelector(".rabbit-art");
  rabbitImage.addEventListener("load", () => {
    window.FRTE3D?.setCharacterImage(index, rabbitImage);
  });
  if (rabbitImage.complete && rabbitImage.naturalWidth > 0) {
    window.FRTE3D?.setCharacterImage(index, rabbitImage);
  }
  const input = key.querySelector("input");
  input.addEventListener("pointerdown", event => event.stopPropagation());
  input.addEventListener("click", event => event.stopPropagation());
  input.addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;
    activeCropKeyIndex = index;
    photoTargetKeyIndex = -1;
    openImageFileInCropper(file, "file");
  });
  key.draggable = true;
  key.addEventListener("dragstart", event => {
    if (!grid.classList.contains("layout-mode")) {
      event.preventDefault();
      return;
    }
    moveSource = key;
    key.classList.add("move-source");
    event.dataTransfer.effectAllowed = "move";
  });
  key.addEventListener("dragover", event => {
    if (!moveSource || moveSource === key) return;
    event.preventDefault();
    key.classList.add("drag-over");
  });
  key.addEventListener("dragleave", () => key.classList.remove("drag-over"));
  key.addEventListener("drop", event => {
    event.preventDefault();
    key.classList.remove("drag-over");
    if (moveSource && moveSource !== key) swapKeyAppearance(moveSource, key);
    clearMoveSelection();
  });
  key.addEventListener("dragend", clearMoveSelection);
  key.addEventListener("pointerdown", event => {
    if (grid.classList.contains("character-mode")) {
      activeCropKeyIndex = index;
      activeFileInput = input;
      actionSelectModal.style.display = "flex";
      event.preventDefault();
      return;
    }
    if (grid.classList.contains("layout-mode")) {
      return;
    }
    key.setPointerCapture(event.pointerId);
    selectKey(index);
    press(index, key);
  });
  key.addEventListener("click", () => {
    if (grid.classList.contains("layout-mode")) chooseMoveKey(key);
  });
  key.addEventListener("pointerup", event => releaseKey(index, key, event.pointerId));
  key.addEventListener("pointercancel", event => releaseKey(index, key, event.pointerId));
  key.addEventListener("lostpointercapture", () => {
    key.classList.remove("pressed");
    window.FRTE3D?.setPressed(index, false);
  });
  grid.appendChild(key);
  if (rabbitImage.complete && rabbitImage.naturalWidth > 0) {
    window.FRTE3D?.setCharacterImage(index, rabbitImage);
  }
});

[...grid.children].forEach((key, index) => {
  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "color-key-preview";
  preview.setAttribute("aria-label", `${t("chooseColor")} ${index + 1}`);
  preview.innerHTML = `<canvas width="180" height="180" aria-hidden="true"></canvas><img class="color-preview-art" alt="">`;
  preview.addEventListener("click", () => selectKey(index));
  preview.addEventListener("dblclick", event => {
    event.preventDefault();
    openColorPickerForPreview(index);
  });
  colorKeyGrid.appendChild(preview);
});
syncColorKeyPreviews();

palette.forEach(color => {
  const swatch = document.createElement("button");
  swatch.className = "color-swatch";
  swatch.style.background = color;
  swatch.setAttribute("aria-label", `${t("colorLabel")} ${color}`);
  swatch.addEventListener("click", () => applyColorToSelected(color));
  colorSwatches.appendChild(swatch);
});

function darkerColor(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  const red = Math.max(0, ((value >> 16) & 255) - 72);
  const green = Math.max(0, ((value >> 8) & 255) - 72);
  const blue = Math.max(0, (value & 255) - 72);
  return `rgb(${red}, ${green}, ${blue})`;
}

function selectKey(index) {
  selectedKeyIndex = index;
  [...grid.children].forEach((key, keyIndex) => key.classList.toggle("selected", keyIndex === index && colorPanel.classList.contains("open")));
  [...colorKeyGrid.children].forEach((preview, keyIndex) => preview.classList.toggle("selected", keyIndex === index));
  colorTargetLabel.textContent = `${t("keyColor")} ${index + 1}`;
  syncSoundEditor();
}

function syncSoundEditor() {
  if (!soundEditorTitle || !soundModeSelect || !customSoundName) return;
  soundEditorTitle.textContent = t("soundKeyTitle", { n: selectedKeyIndex + 1 });
  soundModeSelect.value = keySoundModes[selectedKeyIndex];
  const registeredSound = customKeySounds.get(selectedKeyIndex);
  customSoundName.textContent = registeredSound ? registeredSound.name : t("noSoundFile");
}

function syncColorKeyPreviews() {
  [...colorKeyGrid.children].forEach((preview, index) => {
    const key = grid.children[index];
    if (!key) return;
    preview.style.setProperty("--preview-color", key.style.getPropertyValue("--key"));
    const previewArt = preview.querySelector(".color-preview-art");
    const keyArt = key.querySelector(".rabbit-art");
    if (previewArt && keyArt) previewArt.src = keyArt.src;
  });
  requestAnimationFrame(() => requestAnimationFrame(renderColorKeyPreviews));
}

function renderColorKeyPreviews() {
  const source = document.querySelector("#key3DCanvas");
  if (!source || !source.width || !source.height) return;
  const sourceRect = source.getBoundingClientRect();
  if (!sourceRect.width || !sourceRect.height) return;
  const scaleX = source.width / sourceRect.width;
  const scaleY = source.height / sourceRect.height;
  [...colorKeyGrid.children].forEach((preview, index) => {
    const key = grid.children[index];
    const target = preview.querySelector("canvas");
    if (!key || !target) return;
    const keyRect = key.getBoundingClientRect();
    const padX = keyRect.width * 0.12;
    const padY = keyRect.height * 0.12;
    const sx = Math.max(0, (keyRect.left - sourceRect.left - padX) * scaleX);
    const sy = Math.max(0, (keyRect.top - sourceRect.top - padY) * scaleY);
    const sw = Math.min(source.width - sx, (keyRect.width + padX * 2) * scaleX);
    const sh = Math.min(source.height - sy, (keyRect.height + padY * 2) * scaleY);
    const context = target.getContext("2d");
    context.clearRect(0, 0, target.width, target.height);
    context.drawImage(source, sx, sy, sw, sh, 0, 0, target.width, target.height);
  });
}

function openColorPickerForPreview(index) {
  selectKey(index);
  colorPanel.classList.add("editor-open");
  try {
    if (typeof customColor.showPicker === "function") {
      customColor.showPicker();
      return;
    }
  } catch (_error) {
    // Fall back to a regular input click when showPicker is unavailable.
  }
  customColor.click();
}

function applyKeyColorVisual(index, color) {
  const key = grid.children[index];
  if (!key) return;
  key.style.setProperty("--key", color);
  key.style.setProperty("--dark", darkerColor(color));
  window.FRTE3D?.setColor(index, color);
}

function applyKeyColor(key, color) {
  const index = [...grid.children].indexOf(key);
  if (index < 0) return;
  keyColors[index] = color;
  applyKeyColorVisual(index, color);
  syncColorKeyPreviews();
  saveState();
}

function applyColorToSelected(color) {
  selectedColor = color;
  applyKeyColor(grid.children[selectedKeyIndex], color);
  customColor.value = color;
}

customColor.addEventListener("input", event => applyColorToSelected(event.target.value));
applyAllColor.addEventListener("click", () => {
  [...grid.children].forEach(key => applyKeyColor(key, selectedColor));
});

function applyFinish(finish) {
  materialFinish = finish === "gloss" ? "gloss" : "pbt";
  finishPbt?.classList.toggle("active", materialFinish === "pbt");
  finishGloss?.classList.toggle("active", materialFinish === "gloss");
  phoneShell.classList.toggle("finish-gloss", materialFinish === "gloss");
  window.FRTE3D?.setFinish?.(materialFinish);
}

finishPbt?.addEventListener("click", () => { applyFinish("pbt"); saveState(); });
finishGloss?.addEventListener("click", () => { applyFinish("gloss"); saveState(); });

function chooseMoveKey(key) {
  if (!moveSource) {
    moveSource = key;
    key.classList.add("move-source");
    return;
  }
  if (moveSource !== key) swapKeyAppearance(moveSource, key);
  clearMoveSelection();
}

// Renders one key from its state (art / custom image / color). Also used by swap & restore.
function renderKeyAppearance(index) {
  const key = grid.children[index];
  if (!key) return;
  const image = key.querySelector(".rabbit-art");
  const layer = key.querySelector(".custom-art-layer");
  const color = keyColors[index] || colors[index][0];
  applyKeyColorVisual(index, color);
  const custom = keyCustom[index];
  if (layer) layer.style.transform = "";
  if (custom) {
    if (layer) layer.style.backgroundImage = `url("${custom}")`;
    if (image && image.getAttribute("src") !== custom) image.src = custom;
    key.classList.add("custom-art");
    key.classList.toggle("custom-fullbleed", keyCustomMode[index] === "full");
    customSlots.add(index);
  } else {
    if (layer) layer.style.backgroundImage = "";
    key.classList.remove("custom-art", "custom-fullbleed");
    customSlots.delete(index);
    const filename = keyArt[index] || fixedRabbits.get(index) || randomRabbits[0];
    const source = artRoot + encodeURIComponent(filename).replaceAll("%2F", "/");
    if (image && image.getAttribute("src") !== source) image.src = source;
  }
  const currentImage = key.querySelector(".rabbit-art");
  if (currentImage) window.FRTE3D?.setCharacter(index, currentImage.src);
}

function swapKeyAppearance(first, second) {
  const firstIndex = [...grid.children].indexOf(first);
  const secondIndex = [...grid.children].indexOf(second);
  if (firstIndex < 0 || secondIndex < 0 || firstIndex === secondIndex) return;
  [keyArt[firstIndex], keyArt[secondIndex]] = [keyArt[secondIndex], keyArt[firstIndex]];
  [keyCustom[firstIndex], keyCustom[secondIndex]] = [keyCustom[secondIndex], keyCustom[firstIndex]];
  [keyCustomMode[firstIndex], keyCustomMode[secondIndex]] = [keyCustomMode[secondIndex], keyCustomMode[firstIndex]];
  [keyColors[firstIndex], keyColors[secondIndex]] = [keyColors[secondIndex], keyColors[firstIndex]];
  renderKeyAppearance(firstIndex);
  renderKeyAppearance(secondIndex);
  syncColorKeyPreviews();
  saveState();
}

function clearMoveSelection() {
  [...grid.children].forEach(key => key.classList.remove("move-source", "drag-over"));
  moveSource = null;
}

function beginLayoutDrag(key, event) {
  endLayoutDrag();
  layoutDragGhost = key.querySelector(".rabbit-art").cloneNode();
  layoutDragGhost.className = "layout-drag-ghost";
  document.body.appendChild(layoutDragGhost);
  updateLayoutDrag(event);
}

function updateLayoutDrag(event) {
  if (!layoutDragGhost) return;
  layoutDragGhost.style.left = event.clientX + "px";
  layoutDragGhost.style.top = event.clientY + "px";
}

function endLayoutDrag() {
  if (!layoutDragGhost) return;
  layoutDragGhost.remove();
  layoutDragGhost = null;
}

function openCategory(button, panel, modeClass) {
  const shouldOpen = !button.classList.contains("active");
  if (shouldOpen && running) {
    stopRhythmPlayback();
    setMode("free");
  }
  if (shouldOpen && numberActive) {
    stopNumberGame();
    setMode("free");
  }
  [colorCategory, characterCategory, layoutCategory].forEach(item => item.classList.remove("active"));
  [colorPanel, characterPanel, layoutPanel].forEach(item => item.classList.remove("open"));
  colorPanel.classList.remove("editor-open");
  grid.classList.remove("option-mode", "character-mode", "layout-mode");
  keyDeck.classList.remove("option-active");
  clearMoveSelection();
  if (!shouldOpen) return;
  button.classList.add("active");
  panel.classList.add("open");
  grid.classList.add("option-mode");
  keyDeck.classList.add("option-active");
  if (modeClass) grid.classList.add(modeClass);
  selectKey(selectedKeyIndex);
}

function closeOptions() {
  [colorCategory, characterCategory, layoutCategory].forEach(item => item.classList.remove("active"));
  [colorPanel, characterPanel, layoutPanel].forEach(item => item.classList.remove("open"));
  grid.classList.remove("option-mode", "character-mode", "layout-mode");
  keyDeck.classList.remove("option-active");
  clearMoveSelection();
}

optionDone.addEventListener("click", () => {
  closeOptions();
  requestAppFullscreen();
});

colorCategory.addEventListener("click", () => openCategory(colorCategory, colorPanel, ""));
characterCategory.addEventListener("click", () => openCategory(characterCategory, characterPanel, "character-mode"));
layoutCategory.addEventListener("click", () => openCategory(layoutCategory, layoutPanel, "layout-mode"));

function releaseKey(index, key, pointerId) {
  stopHeldHaptic(index);
  key.classList.remove("pressed");
  window.FRTE3D?.setPressed(index, false);
  playKeySound(false, index);
  triggerHaptic([3, 5, 7]);
  if (Number.isInteger(pointerId) && key.hasPointerCapture(pointerId)) {
    key.releasePointerCapture(pointerId);
  }
}

function releaseAllPressedKeys(pointerId) {
  [...grid.children].forEach((key, index) => {
    if (key.classList.contains("pressed")) {
      releaseKey(index, key, pointerId);
    } else {
      window.FRTE3D?.setPressed(index, false);
    }
  });
  stopAllHeldHaptics();
}

window.addEventListener("pointercancel", event => releaseAllPressedKeys(event.pointerId));
window.addEventListener("blur", () => {
  releaseAllPressedKeys();
  if (running) {
    stopRhythmPlayback();
    setMode("free");
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    releaseAllPressedKeys();
    if (running) {
      stopRhythmPlayback();
      setMode("free");
    }
  }
});

function playKeySound(isPress, keyIndex = 0, useSemitone = false) {
  if (!soundEnabled) return;
  const soundMode = keySoundModes[keyIndex] || "random";
  if (isPress && soundMode === "custom" && playCustomKeySound(keyIndex)) return;
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return;

  audioContext ||= new AudioContextType();
  if (audioContext.state === "suspended") audioContext.resume();

  const now = audioContext.currentTime;
  const scale = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33];
  const semitoneRatio = useSemitone ? Math.pow(2, 1 / 12) : 1;
  const baseFrequency = scale[Math.max(0, Math.min(scale.length - 1, keyIndex))] * semitoneRatio;

  if (!isPress) {
    playSynthVoice(baseFrequency * 0.72, "triangle", now, 0.052, 0.07, 1250);
    playSynthVoice(baseFrequency * 1.5, "sine", now + 0.018, 0.032, 0.052, 2600);
    playSynthVoice(620 + keyIndex * 18, "square", now + 0.026, 0.022, 0.028, 1350);
    return;
  }

  let style = soundMode === "fart" ? 4 : soundMode === "default" ? 0 : Math.floor(Math.random() * 5);
  if (soundMode === "random" && style === lastPressSoundStyle) style = (style + 1 + Math.floor(Math.random() * 4)) % 5;
  lastPressSoundStyle = style;
  const pitchVariation = 1 + (Math.random() - 0.5) * 0.012;
  const frequency = baseFrequency * pitchVariation;

  if (style === 4) {
    playFartSound(now, keyIndex);
    return;
  }

  playSynthVoice(980 + Math.random() * 180, "square", now, 0.025, 0.018, 1650);

  if (style === 0) {
    playSynthVoice(frequency, "triangle", now, 0.16, 0.14, 1900);
    playSynthVoice(frequency * 2, "sine", now, 0.055, 0.07, 3200);
  } else if (style === 1) {
    playSynthVoice(frequency, "sine", now, 0.12, 0.32, 4200);
    playSynthVoice(frequency * 2.01, "sine", now + 0.012, 0.05, 0.23, 5200);
  } else if (style === 2) {
    playSynthVoice(frequency, "square", now, 0.075, 0.075, 1450);
    playSynthVoice(frequency * 1.5, "triangle", now + 0.018, 0.065, 0.09, 2300);
  } else {
    playSynthVoice(frequency, "sawtooth", now, 0.07, 0.095, 1100);
    playSynthVoice(frequency * 2, "triangle", now + 0.028, 0.055, 0.075, 2600);
    playSynthVoice(frequency * 3, "sine", now + 0.052, 0.035, 0.06, 3900);
  }

  playSynthVoice(760 + Math.random() * 220, "square", now, 0.035, 0.035, 1800);
  playSynthVoice(74 + keyIndex * 2, "triangle", now + 0.032, 0.115, 0.055, 520);
  playSynthVoice(frequency * 0.5, "sine", now + 0.038, 0.055, 0.075, 760);
}

function playSynthVoice(frequency, type, startTime, volume, duration, filterFrequency) {
  const oscillator = audioContext.createOscillator();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(filterFrequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.01);
}

function playRhythmBacking(step) {
  if (!soundEnabled) return;
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return;
  audioContext ||= new AudioContextType();
  if (audioContext.state === "suspended") audioContext.resume();

  const now = audioContext.currentTime;
  const bassLine = [130.81, 130.81, 164.81, 196.00, 146.83, 146.83, 174.61, 220.00];
  const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46];
  const chordRoots = [261.63, 329.63, 293.66, 349.23];
  const bass = bassLine[step % bassLine.length];
  const lead = melody[step % melody.length];
  const chord = chordRoots[Math.floor(step / 2) % chordRoots.length];

  playSynthVoice(bass, "triangle", now, 0.105, 0.30, 720);
  playSynthVoice(lead, "square", now + 0.025, 0.032, 0.13, 2600);
  playSynthVoice(lead * 2, "sine", now + 0.035, 0.018, 0.11, 4300);
  if (step % 2 === 0) {
    playSynthVoice(chord, "sine", now, 0.034, 0.38, 2100);
    playSynthVoice(chord * 1.25, "sine", now + 0.008, 0.026, 0.36, 2300);
    playSynthVoice(chord * 1.5, "sine", now + 0.014, 0.023, 0.34, 2500);
  }
  playSynthVoice(step % 4 === 0 ? 72 : 1180, step % 4 === 0 ? "sine" : "square", now, step % 4 === 0 ? 0.15 : 0.018, step % 4 === 0 ? 0.16 : 0.045, step % 4 === 0 ? 380 : 3400);
}

function playFartSound(startTime, keyIndex) {
  const duration = 0.22 + Math.random() * 0.16;
  const oscillator = audioContext.createOscillator();
  const oscillatorFilter = audioContext.createBiquadFilter();
  const oscillatorGain = audioContext.createGain();
  const noiseBuffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  const noise = audioContext.createBufferSource();
  const noiseFilter = audioContext.createBiquadFilter();
  const noiseGain = audioContext.createGain();
  const startFrequency = 105 + keyIndex * 3 + Math.random() * 24;

  for (let index = 0; index < noiseData.length; index += 1) {
    const envelope = 1 - index / noiseData.length;
    noiseData[index] = (Math.random() * 2 - 1) * envelope;
  }

  oscillator.type = "sawtooth";
  oscillator.frequency.setValueAtTime(startFrequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(42 + Math.random() * 12, startTime + duration);
  oscillatorFilter.type = "lowpass";
  oscillatorFilter.frequency.setValueAtTime(430, startTime);
  oscillatorFilter.frequency.exponentialRampToValueAtTime(150, startTime + duration);
  oscillatorGain.gain.setValueAtTime(0.0001, startTime);
  oscillatorGain.gain.exponentialRampToValueAtTime(0.16, startTime + 0.012);
  oscillatorGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  noise.buffer = noiseBuffer;
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.setValueAtTime(135 + Math.random() * 45, startTime);
  noiseFilter.Q.setValueAtTime(0.7, startTime);
  noiseGain.gain.setValueAtTime(0.0001, startTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.11, startTime + 0.01);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(oscillatorFilter);
  oscillatorFilter.connect(oscillatorGain);
  oscillatorGain.connect(audioContext.destination);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.01);
  noise.start(startTime);
  noise.stop(startTime + duration + 0.01);
}

function playCustomKeySound(keyIndex) {
  const registeredSound = customKeySounds.get(keyIndex);
  if (!registeredSound) return false;
  const audio = new Audio(registeredSound.url);
  audio.volume = 0.78;
  audio.play().catch(() => {});
  return true;
}

function triggerHaptic(duration) {
  if (hapticEnabled && "vibrate" in navigator) navigator.vibrate(duration);
}

function startHeldHaptic(keyIndex) {
  if (!hapticEnabled || !("vibrate" in navigator) || heldHapticTimers.has(keyIndex)) return;
  navigator.vibrate(44);
  heldHapticTimers.set(keyIndex, setInterval(() => {
    if (hapticEnabled) navigator.vibrate(44);
  }, 66));
}

function stopHeldHaptic(keyIndex) {
  const timer = heldHapticTimers.get(keyIndex);
  if (timer) clearInterval(timer);
  heldHapticTimers.delete(keyIndex);
  if (!heldHapticTimers.size && "vibrate" in navigator) navigator.vibrate(0);
}

function stopAllHeldHaptics() {
  heldHapticTimers.forEach(timer => clearInterval(timer));
  heldHapticTimers.clear();
  if ("vibrate" in navigator) navigator.vibrate(0);
}

function setFeature(button, enabled) {
  button.classList.toggle("active", enabled);
  button.setAttribute("aria-pressed", String(enabled));
}

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  setFeature(audioToggle, enabled);
  setFeature(panelAudioToggle, enabled);
  audioToggle.setAttribute("aria-label", enabled ? t("soundOn") : t("soundOff"));
  saveState();
}

settingsToggle.addEventListener("click", () => {
  if (running) {
    stopRhythmPlayback();
    setMode("free");
  }
  if (numberActive) {
    stopNumberGame();
    setMode("free");
  }
  const isOpen = feedbackPanel.classList.toggle("open");
  settingsToggle.setAttribute("aria-expanded", String(isOpen));
  selectKey(selectedKeyIndex);
  requestAppFullscreen();
});

document.addEventListener("pointerdown", event => {
  if (!feedbackPanel.classList.contains("open")) return;
  if (settingsToggle.contains(event.target) || feedbackPanel.contains(event.target)) return;
  feedbackPanel.classList.remove("open");
  settingsToggle.setAttribute("aria-expanded", "false");
});

document.addEventListener("pointerdown", () => {
  if (mobileStartScreen.classList.contains("hidden")) requestAppFullscreen();
}, { capture: true });

menuToggle?.addEventListener("click", () => {
  feedbackPanel.classList.remove("open");
  settingsToggle.setAttribute("aria-expanded", "false");
  stopMemoryGame();
  stopNumberGame();
  if (running) startButton.click();
  setMode("free");
  mobileStartScreen.classList.remove("hidden");
});

gameResetButton?.addEventListener("click", () => {
  releaseAllPressedKeys();
  if (currentMode === "memory") {
    stopMemoryGame();
    setMode("memory");
    prepareMemoryGame();
    return;
  }
  if (currentMode === "number") {
    stopNumberGame();
    setMode("number");
    prepareNumberGame();
    return;
  }
  if (running) startButton.click();
  score = 0;
  combo = 0;
  renderScore();
  judgementView.textContent = t("ready");
  judgementView.style.color = "#ffd765";
});

function setMode(mode) {
  const isRhythm = mode === "rhythm";
  const isMemory = mode === "memory";
  const isNumber = mode === "number";
  if (!isRhythm && running) stopRhythmPlayback();
  currentMode = mode;
  phoneShell.classList.toggle("memory-view", isMemory);
  phoneShell.classList.toggle("number-view", isNumber);
  phoneShell.classList.toggle("game-status-top", mode !== "free");
  if (mode === "free") keyDeck.after(scoreCard);
  else keyDeck.before(scoreCard);
  freeModeButton.classList.toggle("active", mode === "free");
  rhythmModeButton.classList.toggle("active", isRhythm);
  memoryModeButton.classList.toggle("active", isMemory);
  numberModeButton.classList.toggle("active", isNumber);
  freeModeButton.setAttribute("aria-pressed", String(mode === "free"));
  rhythmModeButton.setAttribute("aria-pressed", String(isRhythm));
  memoryModeButton.setAttribute("aria-pressed", String(isMemory));
  numberModeButton.setAttribute("aria-pressed", String(isNumber));
  memoryActions.hidden = !isMemory;
  numberActions.hidden = !isNumber;
  document.querySelector(".rhythm-only-message").hidden = !isRhythm;
  heroEyebrow.textContent = isNumber ? "FRUIT NUMBER CHALLENGE" : "RHYTHM TOUCH DEMO";
  heroTitle.innerHTML = isNumber ? "Make the <em>Number Pop!</em>" : "Touch the <em>Fruit Beat!</em>";
}

function stopRhythmPlayback() {
  running = false;
  clearTimeout(beatTimer);
  beatTimer = 0;
  rhythmStep = 0;
  clearTarget();
  startLabel.textContent = t("start");
  judgementView.textContent = t("ready");
  if (audioContext?.state === "running") audioContext.suspend().catch(() => {});
}

freeModeButton.addEventListener("click", () => {
  stopMemoryGame();
  stopNumberGame();
  if (running) startButton.click();
  setMode("free");
});

rhythmModeButton.addEventListener("click", () => {
  stopMemoryGame();
  stopNumberGame();
  if (!running) startButton.click();
  setMode("rhythm");
});

memoryModeButton.addEventListener("click", () => {
  if (running) startButton.click();
  stopMemoryGame();
  stopNumberGame();
  setMode("memory");
  prepareMemoryGame();
});

numberModeButton.addEventListener("click", () => {
  stopMemoryGame();
  stopNumberGame();
  if (running) startButton.click();
  setMode("number");
  prepareNumberGame();
});

memoryStartButton.addEventListener("click", startMemoryGame);
numberStartButton.addEventListener("click", startNumberGame);

function prepareNumberGame() {
  score = 0;
  combo = 0;
  numberCorrectCount = 0;
  numberTarget.textContent = "--";
  numberTime.textContent = "60";
  numberStartButton.hidden = false;
  numberStartButton.disabled = false;
  numberStartButton.textContent = t("startAgain");
  clearNumberSelection();
  renderScore();
  judgementView.style.color = "#b8ff70";
  judgementView.textContent = t("numberReady");
}

function startNumberGame() {
  stopNumberGame();
  score = 0;
  combo = 0;
  numberCorrectCount = 0;
  numberActive = true;
  numberDeadline = performance.now() + 60000;
  numberStartButton.hidden = true;
  renderScore();
  beginNumberRound();
  updateNumberTimer();
  numberTimer = setInterval(updateNumberTimer, 100);
}

function stopNumberGame() {
  clearInterval(numberTimer);
  numberTimer = 0;
  numberActive = false;
  numberRoundLocked = false;
  numberSelectedKeys = [];
  [...grid.children].forEach(key => key.classList.remove("number-selected", "number-correct", "number-wrong"));
}

function updateNumberTimer() {
  if (!numberActive) return;
  const remaining = Math.max(0, numberDeadline - performance.now());
  numberTime.textContent = String(Math.ceil(remaining / 1000));
  if (remaining > 0) return;
  stopNumberGame();
  numberTarget.textContent = "--";
  numberStartButton.hidden = false;
  numberStartButton.textContent = t("startAgain");
  judgementView.style.color = "#ffe36e";
  judgementView.textContent = t("numberTimeUp", { score });
}

function shuffledNumberValues() {
  const values = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let index = values.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [values[index], values[randomIndex]] = [values[randomIndex], values[index]];
  }
  return values;
}

function beginNumberRound() {
  if (!numberActive || currentMode !== "number") return;
  clearNumberSelection();
  numberRoundLocked = false;
  numberRequiredCount = numberCorrectCount < 4 ? 1 : (numberCorrectCount < 10 ? 2 : 3);
  const values = shuffledNumberValues();
  [...grid.children].forEach((key, index) => {
    key.dataset.numberValue = String(values[index]);
    key.querySelector(".number-badge").textContent = String(values[index]);
  });
  const targetIndices = shuffledNumberValues().slice(0, numberRequiredCount).map(value => value - 1);
  const targetValue = targetIndices.reduce((sum, index) => sum + values[index], 0);
  numberTarget.textContent = String(targetValue);
  const level = numberRequiredCount;
  judgementView.style.color = "#b8ff70";
  judgementView.textContent = level === 1 ? t("numberFind") : t("numberSum", { n: level });
}

function clearNumberSelection() {
  numberSelectedKeys = [];
  [...grid.children].forEach(key => key.classList.remove("number-selected", "number-correct", "number-wrong"));
}

function handleNumberInput(index) {
  if (!numberActive || numberRoundLocked || numberSelectedKeys.includes(index)) return;
  const key = grid.children[index];
  numberSelectedKeys.push(index);
  key.classList.add("number-selected");
  const selectedValues = numberSelectedKeys.map(keyIndex => Number(grid.children[keyIndex].dataset.numberValue));
  judgementView.textContent = selectedValues.join(" + ");
  if (numberSelectedKeys.length < numberRequiredCount) return;

  numberRoundLocked = true;
  const selectedTotal = selectedValues.reduce((sum, value) => sum + value, 0);
  const isCorrect = selectedTotal === Number(numberTarget.textContent);
  numberSelectedKeys.forEach(keyIndex => grid.children[keyIndex].classList.add(isCorrect ? "number-correct" : "number-wrong"));
  if (isCorrect) {
    combo += 1;
    score += numberRequiredCount * 100 + Math.min(combo, 10) * 20;
    numberCorrectCount += 1;
    judgementView.style.color = "#b8ff70";
    judgementView.textContent = `POP! +${numberRequiredCount * 100 + Math.min(combo, 10) * 20}`;
    triggerHaptic([20, 25, 35]);
  } else {
    combo = 0;
    judgementView.style.color = "#ff6b91";
    judgementView.textContent = t("numberTryAgain", { sum: selectedTotal });
    triggerHaptic([45, 30, 70]);
  }
  renderScore();
  setTimeout(() => {
    if (!numberActive || currentMode !== "number") return;
    if (isCorrect) beginNumberRound();
    else {
      clearNumberSelection();
      numberRoundLocked = false;
      judgementView.style.color = "#b8ff70";
      judgementView.textContent = numberRequiredCount === 1 ? t("numberFind") : t("numberSum", { n: numberRequiredCount });
    }
  }, isCorrect ? 420 : 520);
}

function prepareMemoryGame() {
  score = 0;
  combo = 0;
  renderScore();
  memoryLevelClock.textContent = "00:00.00";
  memoryTotalClock.textContent = "00:00.00";
  memoryStartButton.hidden = false;
  memoryStartButton.disabled = false;
  memoryStartButton.textContent = `▶ ${t("start")}`;
  judgementView.style.color = "#ffe36e";
  judgementView.textContent = t("memoryReady");
}

function stopMemoryGame() {
  clearTimeout(memoryTimer);
  clearTimeout(memoryStartCueTimer);
  clearInterval(memoryClockTimer);
  memoryActive = false;
  memoryShowing = false;
  memorySequence = [];
  memoryInputIndex = 0;
  memoryStartTime = 0;
  memoryElapsed = 0;
  memoryLevelElapsed = 0;
  clearTarget();
}

function startMemoryGame() {
  score = 0;
  combo = 0;
  memorySequence = [];
  memoryActive = true;
  memoryElapsed = 0;
  memoryLevelElapsed = 0;
  memoryStartTime = 0;
  memoryLevelClock.textContent = "00:00.00";
  memoryTotalClock.textContent = "00:00.00";
  memoryStartButton.hidden = true;
  memoryStartButton.disabled = false;
  renderScore();
  judgementView.style.color = "#ffe36e";
  judgementView.textContent = t("memoryReady");
  memoryTimer = setTimeout(beginMemoryLevel, 650);
}

function updateMemoryClock() {
  const activeElapsed = memoryStartTime > 0 ? performance.now() - memoryStartTime : 0;
  memoryLevelClock.textContent = formatMemoryTime(memoryLevelElapsed + activeElapsed);
  memoryTotalClock.textContent = formatMemoryTime(memoryElapsed + activeElapsed);
}

function formatMemoryTime(value) {
  const elapsed = Math.max(0, value);
  const minutes = Math.floor(elapsed / 60000);
  const seconds = Math.floor(elapsed / 1000) % 60;
  const centiseconds = Math.floor(elapsed / 10) % 100;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(centiseconds).padStart(2, "0")}`;
}

function startMemoryTurnTimer() {
  clearInterval(memoryClockTimer);
  memoryStartTime = performance.now();
  memoryClockTimer = setInterval(updateMemoryClock, 31);
  memoryStartButton.textContent = "▶ START!";
  memoryStartButton.disabled = true;
  memoryStartButton.hidden = false;
  clearTimeout(memoryStartCueTimer);
  memoryStartCueTimer = setTimeout(() => {
    if (memoryActive && !memoryShowing) memoryStartButton.hidden = true;
  }, 650);
}

function pauseMemoryTurnTimer() {
  if (memoryStartTime > 0) {
    const turnElapsed = performance.now() - memoryStartTime;
    memoryElapsed += turnElapsed;
    memoryLevelElapsed += turnElapsed;
  }
  memoryStartTime = 0;
  clearInterval(memoryClockTimer);
  updateMemoryClock();
}

function beginMemoryLevel() {
  if (!memoryActive || currentMode !== "memory") return;
  memoryLevelElapsed = 0;
  memoryLevelClock.textContent = "00:00.00";
  memorySequence.push(Math.floor(Math.random() * 9));
  memoryInputIndex = 0;
  memoryShowing = true;
  combo = memorySequence.length;
  renderScore();
  judgementView.textContent = t("memoryWatch", { n: memorySequence.length });
  judgementView.style.color = "#ffe36e";
  playMemoryStep(0);
}

function playMemoryStep(stepIndex) {
  if (!memoryActive || currentMode !== "memory") return;
  if (stepIndex >= memorySequence.length) {
    memoryShowing = false;
    judgementView.textContent = t("memoryTurn", { n: memorySequence.length });
    judgementView.style.color = "#67f4ff";
    startMemoryTurnTimer();
    return;
  }
  const keyIndex = memorySequence[stepIndex];
  const showDuration = Math.max(260, 520 - memorySequence.length * 24);
  clearTarget();
  target = keyIndex;
  grid.children[keyIndex].classList.add("target");
  window.FRTE3D?.setLedTarget(keyIndex, true);
  playKeySound(true, keyIndex, false);
  memoryTimer = setTimeout(() => {
    clearTarget();
    memoryTimer = setTimeout(() => playMemoryStep(stepIndex + 1), 150);
  }, showDuration);
}

function handleMemoryInput(index) {
  if (memoryShowing) return;
  if (index !== memorySequence[memoryInputIndex]) {
    pauseMemoryTurnTimer();
    memoryInputIndex = 0;
    judgementView.textContent = t("memoryMiss");
    judgementView.style.color = "#ff5b8f";
    triggerHaptic([35, 30, 70]);
    memoryShowing = true;
    memoryTimer = setTimeout(() => playMemoryStep(0), 750);
    return;
  }
  memoryInputIndex += 1;
  score += 100 * memorySequence.length;
  judgementView.textContent = `${memoryInputIndex} / ${memorySequence.length}`;
  judgementView.style.color = "#67f4ff";
  renderScore();
  if (memoryInputIndex < memorySequence.length) return;
  pauseMemoryTurnTimer();
  if (memorySequence.length >= 9) {
    memoryActive = false;
    updateMemoryClock();
    memoryStartButton.hidden = false;
    memoryStartButton.disabled = false;
    memoryStartButton.textContent = t("memoryAgain");
    judgementView.textContent = t("memoryComplete");
    judgementView.style.color = "#ffe36e";
    triggerHaptic([20, 30, 20, 30, 80]);
    return;
  }
  memoryShowing = true;
  judgementView.textContent = t("memoryClear", { n: memorySequence.length });
  judgementView.style.color = "#ffe36e";
  memoryTimer = setTimeout(beginMemoryLevel, 850);
}

audioToggle.addEventListener("click", () => setSoundEnabled(!soundEnabled));
panelAudioToggle.addEventListener("click", () => setSoundEnabled(!soundEnabled));
soundModeSelect?.addEventListener("change", event => {
  keySoundModes[selectedKeyIndex] = event.target.value;
  syncSoundEditor();
  saveState();
});
customSoundInput?.addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const slotIndex = selectedKeyIndex;
  const previousSound = customKeySounds.get(slotIndex);
  if (previousSound && previousSound.url && previousSound.url.startsWith("blob:")) URL.revokeObjectURL(previousSound.url);
  customKeySounds.set(slotIndex, { name: file.name, url: URL.createObjectURL(file) });
  keySoundModes[slotIndex] = "custom";
  event.target.value = "";
  syncSoundEditor();
  // Small sound files are also kept in localStorage so the choice survives a reload.
  if (file.size <= 700 * 1024) {
    const soundReader = new FileReader();
    soundReader.onload = () => {
      const stored = savedCustomSoundData();
      stored[slotIndex] = { name: file.name, dataUrl: soundReader.result };
      writeCustomSoundData(stored);
    };
    soundReader.readAsDataURL(file);
  }
  saveState();
});
ledToggle.addEventListener("click", () => {
  ledEnabled = !ledEnabled;
  setFeature(ledToggle, ledEnabled);
  keyDeck.classList.toggle("led-off", !ledEnabled);
  window.FRTE3D?.setLedEnabled(ledEnabled);
  saveState();
});
hapticToggle.addEventListener("click", () => {
  hapticEnabled = !hapticEnabled;
  setFeature(hapticToggle, hapticEnabled);
  if (!hapticEnabled) stopAllHeldHaptics();
  if (hapticEnabled) triggerHaptic(18);
  saveState();
});

function randomRabbit(excludeIndex = -1) {
  const current = [...grid.querySelectorAll(".rabbit-art")].map(image => decodeURIComponent(image.src.split("/").pop()));
  const candidates = randomRabbits.filter(name => !current.includes(name));
  const source = candidates.length ? candidates : randomRabbits;
  return source[Math.floor(Math.random() * source.length)];
}

function rotateOneRabbit() {
  const replaceable = [...Array(9).keys()].filter(index => !fixedRabbits.has(index) && !keyCustom[index]);
  if (!replaceable.length) return;
  const index = replaceable[Math.floor(Math.random() * replaceable.length)];
  const key = grid.children[index];
  key.classList.add("swapping");
  setTimeout(() => {
    keyArt[index] = randomRabbit(index);
    renderKeyAppearance(index);
    key.classList.remove("swapping");
    saveState();
  }, 170);
}

function requestAppFullscreen() {
  const isMobileTouch = window.matchMedia("(pointer: coarse)").matches
    && Math.min(window.screen.width, window.screen.height) <= 820;
  if (!isMobileTouch) return;
  const target = document.documentElement;
  const request = target.requestFullscreen || target.webkitRequestFullscreen;
  if (request && !document.fullscreenElement && !document.webkitFullscreenElement) {
    Promise.resolve(request.call(target)).catch(() => {});
  }
  window.scrollTo(0, 1);
}

function dismissStartScreen(event) {
  if (event) {
    try { event.preventDefault(); event.stopPropagation(); } catch (_) {}
  }
  try {
    requestAppFullscreen();
  } catch (_) {}
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  if (mobileStartScreen) {
    mobileStartScreen.classList.add("hidden");
    setTimeout(() => {
      mobileStartScreen.style.display = "none";
    }, 250);
  }
  setMode("free");
}

enterGameButton?.addEventListener("click", dismissStartScreen);
enterGameButton?.addEventListener("pointerdown", dismissStartScreen);

document.querySelectorAll(".privacy-link").forEach(link => {
  link.addEventListener("click", e => {
    const url = link.href || "https://fruitrabbitgame.vercel.app/privacy.html";
    try {
      if (window.Capacitor?.Plugins?.Browser) {
        e.preventDefault();
        window.Capacitor.Plugins.Browser.open({ url });
      }
    } catch (_) {}
  });
});

function press(index, key) {
  key.classList.add("pressed");
  window.FRTE3D?.setPressed(index, true);
  const simultaneousPress = grid.querySelectorAll(".key.pressed").length > 1;
  playKeySound(true, index, simultaneousPress);
  startHeldHaptic(index);
  if (currentMode === "memory" && memoryActive) {
    handleMemoryInput(index);
    return;
  }
  if (currentMode === "number" && numberActive) {
    handleNumberInput(index);
    return;
  }
  if (!running) return;
  const hitCurrentTarget = index === target;
  const hitRecentTarget = index === previousTarget && performance.now() <= previousTargetExpiresAt;
  if (hitCurrentTarget || hitRecentTarget) {
    score += 100;
    combo += 1;
    judgementView.textContent = combo > 5 ? t("perfect") : t("great");
    judgementView.style.color = "#67f4ff";
    if (hitCurrentTarget) clearTarget();
    previousTarget = -1;
    previousTargetExpiresAt = 0;
  } else {
    combo = 0;
    judgementView.textContent = t("miss");
    judgementView.style.color = "#ff5b8f";
  }
  renderScore();
}

function renderScore() {
  scoreView.textContent = String(score).padStart(6, "0");
  comboView.textContent = combo;
}

function clearTarget() {
  if (target >= 0) {
    grid.children[target].classList.remove("target");
    window.FRTE3D?.setLedTarget(target, false);
  }
  target = -1;
}

function scheduleBeat(delay = RHYTHM_BEAT_MS) {
  clearTimeout(beatTimer);
  beatTimer = setTimeout(function rhythmTick() {
    if (!running) return;
    if (target >= 0) {
      previousTarget = target;
      previousTargetExpiresAt = performance.now() + RHYTHM_TOUCH_GRACE_MS;
      combo = 0;
      judgementView.textContent = t("miss");
      judgementView.style.color = "#ff5b8f";
      renderScore();
    }
    clearTarget();
    playRhythmBacking(rhythmStep);
    target = Math.floor(Math.random() * 9);
    grid.children[target].classList.add("target");
    window.FRTE3D?.setLedTarget(target, true);
    rhythmStep = (rhythmStep + 1) % 32;
    beatTimer = setTimeout(rhythmTick, RHYTHM_BEAT_MS);
  }, delay);
}

startButton.addEventListener("click", () => {
  running = !running;
  if (running) {
    setMode("rhythm");
    score = 0;
    combo = 0;
    renderScore();
    startLabel.textContent = t("stop");
    judgementView.textContent = `${t("ready")}!`;
    judgementView.style.color = "#ffd765";
    rhythmStep = 0;
    scheduleBeat(320);
  } else {
    stopRhythmPlayback();
    setMode("free");
  }
});

// ============================================================================
// Orb v7 auto-cutout engine + cropper + Keycap face mask (ported to KeycapLab)
//   3-way auto detection: transparent (trim only) / solid_bg (border-median
//   flood-fill + 1px smoothstep feather) / photo (no cutout, original image)
// ============================================================================
const CROP_SIZE = 512;
const CROP_ANALYSIS_MAX = 256;
const CROP_AUTO_SIM_T = 38;
const CROP_SUPERELLIPSE_N = 4.6;
const CROP_DIECUT_RADIUS = 12;
// Full-bleed photo/keycap texture outline must match the ACTUAL outer contour of the keycap
// bevel in three-render.js (top-wall crease at y = 1.12): half = (0.98 + 0.24) * 0.87 and
// corner radius ratio = (0.52 + 0.24) / (0.98 + 0.24). Zero margin remains on all four sides
// and all four corners, without spilling over the vertical keycap wall.
const CROP_FULLBLEED_CORNER_RATIO = 0.76 / 1.22;

cropCanvas.width = CROP_SIZE;
cropCanvas.height = CROP_SIZE;

let cropWorkCanvas = document.createElement("canvas");
let cropWorkCtx = null;
let cropSilCanvas = document.createElement("canvas");
let cropSilCtx = null;

function createCropScratchCanvases() {
  cropWorkCanvas = document.createElement("canvas");
  cropWorkCanvas.width = CROP_SIZE;
  cropWorkCanvas.height = CROP_SIZE;
  cropWorkCtx = cropWorkCanvas.getContext("2d", { willReadFrequently: true });
  cropSilCanvas = document.createElement("canvas");
  cropSilCanvas.width = CROP_SIZE;
  cropSilCanvas.height = CROP_SIZE;
  cropSilCtx = cropSilCanvas.getContext("2d", { willReadFrequently: true });
}
createCropScratchCanvases();

function makeScaledCanvas(sourceImg, maxSide) {
  const sw = sourceImg.width || sourceImg.naturalWidth || 256;
  const sh = sourceImg.height || sourceImg.naturalHeight || 256;
  const sc = Math.min(1, maxSide / Math.max(sw, sh, 1));
  const w = Math.max(1, Math.round(sw * sc));
  const h = Math.max(1, Math.round(sh * sc));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.getContext("2d", { willReadFrequently: true }).drawImage(sourceImg, 0, 0, w, h);
  return { canvas: c, w, h, scale: sc };
}

function rgbDist(r1, g1, b1, r2, g2, b2) {
  return Math.max(Math.abs(r1 - r2), Math.abs(g1 - g2), Math.abs(b1 - b2));
}

// Draws the source into a side-capped canvas and reads its pixels. Some mobile WebViews (and
// headless test browsers) occasionally drop a canvas frame right after heavy GPU work, which
// would make the analysis see an empty picture — retry a few times before trusting the read.
function readScaledPixels(sourceImg, maxSide) {
  let last = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const wk = makeScaledCanvas(sourceImg, maxSide);
    let pixels = null;
    try {
      pixels = wk.canvas.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, wk.w, wk.h).data;
    } catch (_error) {
      pixels = null;
    }
    last = { wk, pixels };
    if (!pixels) continue;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 8) return last;
    }
  }
  return last;
}

function analyzeImageForCutout(sourceImg) {
  const sw = sourceImg.width || sourceImg.naturalWidth || 256;
  const sh = sourceImg.height || sourceImg.naturalHeight || 256;

  // ---- pass 1: small analysis canvas (border colour / alpha statistics) ----
  const analysisRead = readScaledPixels(sourceImg, CROP_ANALYSIS_MAX);
  const an = analysisRead.wk;
  const aw = an.w;
  const ah = an.h;
  const data = analysisRead.pixels;
  if (!data) {
    return {
      sourceImg, origW: sw, origH: sh, autoType: "photo", hasTransparency: false,
      bg: { r: 255, g: 255, b: 255 }, bgColors: [{ r: 255, g: 255, b: 255 }],
      cutoutPlan: { mode: "single", backgrounds: [{ r: 255, g: 255, b: 255 }], bg: { r: 255, g: 255, b: 255 } },
      defaultTolerance: 32,
      trimmedCanvas: null, trimmedW: sw, trimmedH: sh,
      workCanvas: null, workData: null, workW: 0, workH: 0
    };
  }

  const idx = (x, y) => (y * aw + x) * 4;
  const band = Math.max(2, Math.round(Math.min(aw, ah) * 0.04));
  const inBand = (x, y) => (x < band || y < band || x >= aw - band || y >= ah - band);

  // ---- transparency along the outer edge ----
  let bandTotal = 0;
  let bandTransparent = 0;
  let totalTransparent = 0;
  for (let y = 0; y < ah; y += 1) {
    for (let x = 0; x < aw; x += 1) {
      const alpha = data[idx(x, y) + 3];
      if (alpha < 128) {
        totalTransparent += 1;
        if (inBand(x, y)) bandTransparent += 1;
      }
      if (inBand(x, y)) bandTotal += 1;
    }
  }
  const edgeTransRatio = bandTotal ? bandTransparent / bandTotal : 0;
  const totalTransRatio = totalTransparent / (aw * ah);
  const cornerAlpha = [
    data[idx(0, 0) + 3], data[idx(aw - 1, 0) + 3],
    data[idx(0, ah - 1) + 3], data[idx(aw - 1, ah - 1) + 3]
  ];
  const allCornersTransparent = cornerAlpha.every(alpha => alpha < 128);

  // ---- border colour statistics (opaque pixels of the outer ring) ----
  const brS = [];
  const bgS = [];
  const bbS = [];
  for (let y = 0; y < ah; y += 2) {
    for (let x = 0; x < aw; x += 2) {
      if (!inBand(x, y)) continue;
      const p = idx(x, y);
      if (data[p + 3] < 128) continue;
      brS.push(data[p]);
      bgS.push(data[p + 1]);
      bbS.push(data[p + 2]);
    }
  }
  const nS = brS.length;
  const median = arr => {
    const sorted = arr.slice().sort((p, q) => p - q);
    return sorted[sorted.length >> 1];
  };
  let br = 255;
  let bgc = 255;
  let bb = 255;
  let rmsStd = 0;
  if (nS > 0) {
    br = median(brS);
    bgc = median(bgS);
    bb = median(bbS);
    let vr = 0;
    let vg = 0;
    let vb = 0;
    for (let i = 0; i < nS; i += 1) {
      vr += (brS[i] - br) * (brS[i] - br);
      vg += (bgS[i] - bgc) * (bgS[i] - bgc);
      vb += (bbS[i] - bb) * (bbS[i] - bb);
    }
    const stdR = Math.sqrt(vr / nS);
    const stdG = Math.sqrt(vg / nS);
    const stdB = Math.sqrt(vb / nS);
    rmsStd = Math.sqrt((stdR * stdR + stdG * stdG + stdB * stdB) / 3);
  }
  let similar = 0;
  for (let i = 0; i < nS; i += 1) {
    if (rgbDist(brS[i], bgS[i], bbS[i], br, bgc, bb) <= CROP_AUTO_SIM_T) similar += 1;
  }
  const simRatio = nS ? similar / nS : 0;
  let bgColors = [{ r: br, g: bgc, b: bb }];
  let twoColorOk = false;
  let twoColorRms = 0;

  // ---- optional second background colour -------------------------------------
  // Orb v7 uses the single median border colour. A clean TWO-TONE background (e.g. a pastel
  // tile with white rounded corners) leaves that median between the two colours, so we also
  // accept a second dominant border colour — only when the ring is still clean (≥85% within
  // 38 of one of the two colours and 90th-percentile residual ≤ 40). Busy photos stay photo.
  if (nS > 30 && simRatio < 0.78) {
    const buckets = new Map();
    for (let i = 0; i < nS; i += 1) {
      const key = `${brS[i] >> 4},${bgS[i] >> 4},${bbS[i] >> 4}`;
      buckets.set(key, (buckets.get(key) || 0) + 1);
    }
    const dominant = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2)
      .filter(entry => entry[1] >= nS * 0.15).map(entry => entry[0]);
    if (dominant.length === 2) {
      const centers = dominant.map(targetKey => {
        const rs = [];
        const gs = [];
        const bs = [];
        for (let i = 0; i < nS; i += 1) {
          const key = `${brS[i] >> 4},${bgS[i] >> 4},${bbS[i] >> 4}`;
          if (key !== targetKey) continue;
          rs.push(brS[i]);
          gs.push(bgS[i]);
          bs.push(bbS[i]);
        }
        return { r: median(rs), g: median(gs), b: median(bs) };
      });
      const residuals = new Array(nS);
      let anySimilar = 0;
      for (let i = 0; i < nS; i += 1) {
        let best = 255;
        for (const center of centers) {
          const dist = rgbDist(brS[i], bgS[i], bbS[i], center.r, center.g, center.b);
          if (dist < best) best = dist;
        }
        residuals[i] = best;
        if (best <= CROP_AUTO_SIM_T) anySimilar += 1;
      }
      residuals.sort((a, b) => a - b);
      const p90 = residuals[Math.floor(residuals.length * 0.9)] || 255;
      if (anySimilar / nS >= 0.85 && p90 <= 40) {
        bgColors = centers;
        twoColorOk = true;
        twoColorRms = residuals[Math.floor(residuals.length * 0.5)] * 3;
      }
    }
  }
  const minBgDist = (red, green, blue) => {
    let best = 255;
    for (const center of bgColors) {
      const dist = rgbDist(red, green, blue, center.r, center.g, center.b);
      if (dist < best) best = dist;
    }
    return best;
  };

  // all four corner patches must match one of the border colours (busy / colourful corners → photo)
  let cornerOk = true;
  const cornerMeans = [];
  if (nS > 0) {
    const patch = Math.max(3, Math.round(Math.min(aw, ah) * 0.05));
    const corners = [[0, 0], [aw - patch, 0], [0, ah - patch], [aw - patch, ah - patch]];
    for (const cpos of corners) {
      let cr = 0;
      let cg = 0;
      let cb = 0;
      let cc = 0;
      for (let y = cpos[1]; y < cpos[1] + patch; y += 1) {
        for (let x = cpos[0]; x < cpos[0] + patch; x += 1) {
          const p = idx(x, y);
          if (data[p + 3] < 128) continue;
          cr += data[p];
          cg += data[p + 1];
          cb += data[p + 2];
          cc += 1;
        }
      }
      if (!cc || minBgDist(cr / cc, cg / cc, cb / cc) > 46) {
        cornerOk = false;
        break;
      }
      cornerMeans.push({ r: cr / cc, g: cg / cc, b: cb / cc });
    }
  }

  // Two-tone CARD background: when all four corner patches agree on ONE of the two colours,
  // that colour is the outer corner colour and the other is the inner card colour. Stage 1
  // will remove only the outer corner colour, Stage 2 only the inner card colour (the outer
  // colour is never in the Stage-2 background list). Generic: no colour is hardcoded.
  let cardPlan = null;
  if (twoColorOk && cornerMeans.length === 4) {
    const votes = [0, 0];
    for (const mean of cornerMeans) {
      const d0 = rgbDist(mean.r, mean.g, mean.b, bgColors[0].r, bgColors[0].g, bgColors[0].b);
      const d1 = rgbDist(mean.r, mean.g, mean.b, bgColors[1].r, bgColors[1].g, bgColors[1].b);
      votes[d0 <= d1 ? 0 : 1] += 1;
    }
    const outerIdx = votes[0] === 4 ? 0 : (votes[1] === 4 ? 1 : -1);
    if (outerIdx >= 0) {
      const outerColor = bgColors[outerIdx];
      const innerColor = bgColors[1 - outerIdx];
      if (rgbDist(outerColor.r, outerColor.g, outerColor.b, innerColor.r, innerColor.g, innerColor.b) > 40) {
        cardPlan = { mode: "card", outer: outerColor, inner: innerColor };
      }
    }
  }

  // how much of the inside differs from the border colour (is there a subject?)
  let inTotal = 0;
  let inDiff = 0;
  const inner = band + 1;
  for (let y = inner; y < ah - inner; y += 2) {
    for (let x = inner; x < aw - inner; x += 2) {
      const p = idx(x, y);
      if (data[p + 3] < 128) continue;
      inTotal += 1;
      if (minBgDist(data[p], data[p + 1], data[p + 2]) > CROP_AUTO_SIM_T + 10) inDiff += 1;
    }
  }
  const coverage = inTotal ? inDiff / inTotal : 0;

  // default sensitivity from border noise (slider starts here). Kept low on clean
  // backgrounds so near-white face / eye whites inside a thin outline are not eaten.
  const defaultTolerance = Math.max(10, Math.min(24, Math.round(10 + (twoColorOk ? twoColorRms : rmsStd) * 2.5 + (simRatio < 0.95 ? 4 : 0))));
  const startTolerance = twoColorOk ? Math.max(defaultTolerance, 24) : defaultTolerance;

  // ---- classify ----
  let autoType = "photo";
  if (edgeTransRatio >= 0.15 || (allCornersTransparent && totalTransRatio >= 0.15)) {
    autoType = "transparent";
  } else if (nS > 30 && ((simRatio >= 0.78 && rmsStd <= 24) || twoColorOk) && cornerOk && coverage >= 0.03 && coverage <= 0.97) {
    autoType = "solid_bg";
  }
  const cutoutPlan = (autoType === "solid_bg" && cardPlan)
    ? cardPlan
    : { mode: "single", backgrounds: bgColors, bg: bgColors[0] };

  // ---- transparent PNG: trim empty margins only (never erases pixels) ----
  if (autoType === "transparent") {
    const trimRead = readScaledPixels(sourceImg, 512);
    const wk = trimRead.wk;
    const wd = trimRead.pixels || new Uint8ClampedArray(wk.w * wk.h * 4);
    let minX = wk.w;
    let minY = wk.h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < wk.h; y += 1) {
      for (let x = 0; x < wk.w; x += 1) {
        if (wd[(y * wk.w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    let trimmedCanvas = null;
    let trimmedW = sw;
    let trimmedH = sh;
    if (maxX >= minX && maxY >= minY) {
      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      if (cw > 8 && ch > 8) {
        trimmedCanvas = document.createElement("canvas");
        trimmedCanvas.width = cw;
        trimmedCanvas.height = ch;
        trimmedCanvas.getContext("2d", { willReadFrequently: true }).drawImage(wk.canvas, minX, minY, cw, ch, 0, 0, cw, ch);
        trimmedW = cw;
        trimmedH = ch;
      }
    }
    return {
      sourceImg, origW: sw, origH: sh, autoType, hasTransparency: true,
      bg: bgColors[0], bgColors, cutoutPlan, defaultTolerance: startTolerance,
      trimmedCanvas, trimmedW, trimmedH,
      workCanvas: null, workData: null, workW: 0, workH: 0
    };
  }

  // ---- solid_bg / photo: keep a 512-cap working copy for flood-fill cutout ----
  const workRead = readScaledPixels(sourceImg, 512);
  const wk = workRead.wk;
  const workData = workRead.pixels;
  return {
    sourceImg, origW: sw, origH: sh, autoType, hasTransparency: false,
    bg: bgColors[0], bgColors, cutoutPlan, defaultTolerance: startTolerance,
    trimmedCanvas: null, trimmedW: sw, trimmedH: sh,
    workCanvas: wk.canvas, workData, workW: wk.w, workH: wk.h
  };
}

// ============================================================================
// Generic outline-protected cutout engine
//   Shared by every character/background type (reusable as-is in Orb / Cylinder).
//   • single_bg: border-connected BFS over background-coloured pixels.
//   • card (two-tone): Stage 1 removes ONLY the outer corner colour; Stage 2 removes ONLY
//     the inner card colour and NEVER includes the outer corner colour in its background
//     list. Works for any colours (no hardcoded pink/white).
//   • Both modes build a high-contrast foreground barrier, close it by a 2-px disk so a
//     1–2 px gap in a hand-drawn outline cannot leak BFS into white face/fur, then flood
//     only from the outside border. Neutral-light interior pixels are also protected in
//     card mode when the card colour is chromatic.
//   Returns Uint8Array mask (1 = background).
// ============================================================================
const CUTOUT_OUTLINE_CLOSE_RADIUS = 2;
const CUTOUT_NEUTRAL_LIGHT_MAX_CHROMA = 32;
const CUTOUT_NEUTRAL_LIGHT_MIN_MIN = 190;
const CUTOUT_DARK_MAX_CHANNEL = 95;

function isNeutralLightRGB(red, green, blue) {
  const mx = Math.max(red, green, blue);
  const mn = Math.min(red, green, blue);
  return (mx - mn) <= CUTOUT_NEUTRAL_LIGHT_MAX_CHROMA && mn >= CUTOUT_NEUTRAL_LIGHT_MIN_MIN;
}

function isNeutralLightColor(color) {
  return !!color && isNeutralLightRGB(color.r, color.g, color.b);
}

function normalizeCutoutPlan(spec, fallbackColors) {
  if (spec && spec.mode === "card" && spec.outer && spec.inner) return spec;
  if (spec && spec.mode === "single" && Array.isArray(spec.backgrounds)) return spec;
  if (Array.isArray(spec)) return { mode: "single", backgrounds: spec, bg: spec[0] };
  if (spec && typeof spec.r === "number") return { mode: "single", backgrounds: [spec], bg: spec };
  const list = fallbackColors || [];
  return { mode: "single", backgrounds: list, bg: list[0] };
}

function cutoutFeatherColors(plan) {
  if (plan.mode === "card") return [plan.inner];
  return plan.backgrounds && plan.backgrounds.length ? plan.backgrounds : [plan.bg];
}

function borderSeedPixels(w, h) {
  const seeds = [];
  for (let x = 0; x < w; x += 1) {
    seeds.push(x);
    seeds.push((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y += 1) {
    seeds.push(y * w);
    seeds.push(y * w + (w - 1));
  }
  return seeds;
}

function morphDilateMask(src, w, h, radius) {
  const dst = new Uint8Array(w * h);
  if (radius <= 0) { dst.set(src); return dst; }
  const r2 = radius * radius;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (!src[y * w + x]) continue;
      const y0 = Math.max(0, y - radius);
      const y1 = Math.min(h - 1, y + radius);
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      for (let yy = y0; yy <= y1; yy += 1) {
        const dy = yy - y;
        const row = yy * w;
        for (let xx = x0; xx <= x1; xx += 1) {
          const dx = xx - x;
          if (dx * dx + dy * dy <= r2) dst[row + xx] = 1;
        }
      }
    }
  }
  return dst;
}

function morphErodeMask(src, w, h, radius) {
  const total = w * h;
  const inverted = new Uint8Array(total);
  for (let i = 0; i < total; i += 1) inverted[i] = src[i] ? 0 : 1;
  const dilated = morphDilateMask(inverted, w, h, radius);
  for (let i = 0; i < total; i += 1) dilated[i] = dilated[i] ? 0 : 1;
  return dilated;
}

function closeOutlineMask(src, w, h, radius) {
  if (radius <= 0) return src.slice();
  return morphErodeMask(morphDilateMask(src, w, h, radius), w, h, radius);
}

// 4-connected flood fill. Seeds are accepted even if `blocked` marks them (they sit right on
// an already-removed border); every further step must be an accepted, unblocked pixel.
function floodMaskFromSeeds(accept, w, h, seeds, blocked) {
  const total = w * h;
  const mask = new Uint8Array(total);
  const stack = new Int32Array(total);
  let sp = 0;
  for (let i = 0; i < seeds.length; i += 1) {
    const p = seeds[i];
    if (p < 0 || p >= total || mask[p] || !accept[p]) continue;
    mask[p] = 1;
    stack[sp] = p;
    sp += 1;
  }
  while (sp > 0) {
    sp -= 1;
    const p = stack[sp];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) {
      const q = p - 1;
      if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
    }
    if (x < w - 1) {
      const q = p + 1;
      if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
    }
    if (y > 0) {
      const q = p - w;
      if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
    }
    if (y < h - 1) {
      const q = p + w;
      if (!mask[q] && accept[q] && !(blocked && blocked[q])) { mask[q] = 1; stack[sp] = q; sp += 1; }
    }
  }
  return mask;
}

// Stage 1 (card mode): remove ONLY the outer corner colour. A pixel that is closer to the
// card colour than to the outer colour is never accepted — even at a high tolerance slider.
function computeCardOuterMask(workData, w, h, plan, tolerance) {
  const total = w * h;
  const accept = new Uint8Array(total);
  const outer = plan.outer;
  const inner = plan.inner;
  for (let p = 0; p < total; p += 1) {
    const o = p * 4;
    if (workData[o + 3] < 24) { accept[p] = 1; continue; }
    const dOuter = rgbDist(workData[o], workData[o + 1], workData[o + 2], outer.r, outer.g, outer.b);
    if (dOuter > tolerance) continue;
    const dInner = rgbDist(workData[o], workData[o + 1], workData[o + 2], inner.r, inner.g, inner.b);
    if (dInner > dOuter + 8) accept[p] = 1;
  }
  return floodMaskFromSeeds(accept, w, h, borderSeedPixels(w, h));
}

// Stage 2 (card mode): remove ONLY the inner card colour, starting at the border and the
// Stage-1 boundary. Outer corner colour is explicitly excluded; neutral-light interior pixels
// (white fur / white face / eyes) are protected when the card colour itself is chromatic, and
// the foreground barrier is morphologically closed to seal small gaps in a hand-drawn outline.
function computeCardInnerMask(workData, w, h, plan, tolerance, stage1) {
  const total = w * h;
  const outer = plan.outer;
  const inner = plan.inner;
  const protectLight = !isNeutralLightColor(inner);
  const innerIsDark = Math.max(inner.r, inner.g, inner.b) < 110;
  const barrierT = Math.max(tolerance + 8, 24);
  const rimBlendLimit = Math.max(tolerance + 40, 72);
  const accept = new Uint8Array(total);
  const barrier = new Uint8Array(total);
  // 1-px rim of the Stage-1 outer corner mask: anti-aliased blend pixels between the outer
  // corner colour and the card colour belong to the background, not the character. Without
  // this they would stay as tiny foreground speckles (which the die-cut stamp turns into
  // dotted white circles around the card outline).
  const stage1Rim = new Uint8Array(total);
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      const p = row + x;
      if (!stage1[p]) continue;
      for (let dy = -1; dy <= 1; dy += 1) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const xx = x + dx;
          if (xx < 0 || xx >= w || (dx === 0 && dy === 0)) continue;
          const q = yy * w + xx;
          if (!stage1[q]) stage1Rim[q] = 1;
        }
      }
    }
  }
  for (let p = 0; p < total; p += 1) {
    if (stage1[p]) continue;
    const o = p * 4;
    if (workData[o + 3] < 24) { accept[p] = 1; continue; }
    const r = workData[o];
    const g = workData[o + 1];
    const b = workData[o + 2];
    const dInner = rgbDist(r, g, b, inner.r, inner.g, inner.b);
    const dOuter = rgbDist(r, g, b, outer.r, outer.g, outer.b);
    const neutralLight = isNeutralLightRGB(r, g, b);
    const darkInk = !innerIsDark && Math.max(r, g, b) < CUTOUT_DARK_MAX_CHANNEL;
    if (stage1Rim[p] && !darkInk && Math.min(dInner, dOuter) <= rimBlendLimit) {
      accept[p] = 1;
      continue;
    }
    if (dInner <= tolerance && dOuter > dInner + 8 && !(protectLight && neutralLight) && !darkInk) {
      accept[p] = 1;
    } else if (dInner > barrierT || (protectLight && neutralLight) || darkInk) {
      barrier[p] = 1;
    }
  }
  const closed = closeOutlineMask(barrier, w, h, CUTOUT_OUTLINE_CLOSE_RADIUS);
  const seeds = borderSeedPixels(w, h);
  // Stage-2 starts along the Stage-1 boundary as well as the image border.
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      const p = row + x;
      if (!stage1[p]) continue;
      if (x > 0) seeds.push(p - 1);
      if (x < w - 1) seeds.push(p + 1);
      if (y > 0) seeds.push(p - w);
      if (y < h - 1) seeds.push(p + w);
    }
  }
  return floodMaskFromSeeds(accept, w, h, seeds, closed);
}

function computeSingleBgCutoutMask(workData, w, h, bgList, tolerance) {
  const total = w * h;
  const accept = new Uint8Array(total);
  const barrier = new Uint8Array(total);
  const barrierT = Math.max(tolerance + 8, 24);
  for (let p = 0; p < total; p += 1) {
    const o = p * 4;
    if (workData[o + 3] < 24) { accept[p] = 1; continue; }
    const dist = minColorDist(workData[o], workData[o + 1], workData[o + 2], bgList);
    if (dist <= tolerance) accept[p] = 1;
    else if (dist > barrierT) barrier[p] = 1;
  }
  const closed = closeOutlineMask(barrier, w, h, CUTOUT_OUTLINE_CLOSE_RADIUS);
  return floodMaskFromSeeds(accept, w, h, borderSeedPixels(w, h), closed);
}

function computeCutoutMask(workData, w, h, spec, tolerance) {
  const plan = normalizeCutoutPlan(spec);
  if (plan.mode === "card" && plan.outer && plan.inner) {
    const stage1 = computeCardOuterMask(workData, w, h, plan, tolerance);
    const stage2 = computeCardInnerMask(workData, w, h, plan, tolerance, stage1);
    const mask = new Uint8Array(w * h);
    for (let p = 0; p < mask.length; p += 1) mask[p] = (stage1[p] || stage2[p]) ? 1 : 0;
    return mask;
  }
  const bgList = plan.backgrounds && plan.backgrounds.length ? plan.backgrounds : [plan.bg];
  return computeSingleBgCutoutMask(workData, w, h, bgList, tolerance);
}

function minColorDist(red, green, blue, bgList) {
  let best = 255;
  for (const center of bgList) {
    const dist = rgbDist(red, green, blue, center.r, center.g, center.b);
    if (dist < best) best = dist;
  }
  return best;
}

// Writes the cutout (alpha = 0 for the removed background) onto `outCanvas`. Feather is a
// gentle 1-px outer anti-alias ring only: it never makes a kept pixel fully transparent and
// never touches any interior pixel, so white fur inside an outline stays at alpha 255.
function drawCutoutCanvas(workData, w, h, bg, tolerance, mask, outCanvas) {
  outCanvas.width = w;
  outCanvas.height = h;
  const out = new ImageData(new Uint8ClampedArray(workData), w, h);
  const d = out.data;
  const bgList = Array.isArray(bg) ? bg : [bg];
  const feather = Math.max(6, Math.min(12, Math.round(tolerance * 0.5)));
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      const p = row + x;
      const o = p * 4;
      if (mask[p]) {
        d[o + 3] = 0;
        continue;
      }
      const touches = (x > 0 && mask[p - 1]) || (x < w - 1 && mask[p + 1])
        || (y > 0 && mask[p - w]) || (y < h - 1 && mask[p + w]);
      if (!touches) continue;
      const dist = minColorDist(d[o], d[o + 1], d[o + 2], bgList);
      if (dist > tolerance && dist < tolerance + feather) {
        const t = Math.max(0, Math.min(1, (dist - tolerance) / feather));
        const a = Math.round(110 + 145 * t * t * (3 - 2 * t));
        if (a < d[o + 3]) d[o + 3] = a;
      }
    }
  }
  outCanvas.getContext("2d", { willReadFrequently: true }).putImageData(out, 0, 0);
}

// Bounding box of the kept (non-background) pixels, with a tiny breathing padding.
function computeContentBounds(mask, w, h) {
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      if (mask[row + x]) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return { x: 0, y: 0, w, h };
  const pad = Math.max(2, Math.round(Math.min(w, h) * 0.015));
  const x0 = Math.max(0, minX - pad);
  const y0 = Math.max(0, minY - pad);
  const x1 = Math.min(w - 1, maxX + pad);
  const y1 = Math.min(h - 1, maxY + pad);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// Rounded rectangle with the same quadratic-corner construction as the Three.js keycap
// ExtrudeGeometry (roundedShape): the full-bleed texture maps 1:1 onto the outer bevel
// contour, so its corners reach the keycap corners without sticking out.
function drawCropFullBleedFacePath(ctx, x, y, w, h) {
  const r = Math.min(w, h) * 0.5 * CROP_FULLBLEED_CORNER_RATIO;
  const left = x;
  const top = y;
  const right = x + w;
  const bottom = y + h;
  ctx.beginPath();
  ctx.moveTo(left + r, top);
  ctx.lineTo(right - r, top);
  ctx.quadraticCurveTo(right, top, right, top + r);
  ctx.lineTo(right, bottom - r);
  ctx.quadraticCurveTo(right, bottom, right - r, bottom);
  ctx.lineTo(left + r, bottom);
  ctx.quadraticCurveTo(left, bottom, left, bottom - r);
  ctx.lineTo(left, top + r);
  ctx.quadraticCurveTo(left, top, left + r, top);
  ctx.closePath();
}

// Keycap top-face outline: superellipse |x/a|^n + |y/b|^n = 1 (same n = 4.6 as Orb v7).
// Used for BOTH the live preview and the exported 512×512 texture so they match exactly.
function drawCropFacePath(ctx, x, y, w, h, n = CROP_SUPERELLIPSE_N, segments = 40) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = w / 2;
  const ry = h / 2;
  ctx.beginPath();
  for (let i = 0; i < segments; i += 1) {
    const t = (i / segments) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const px = cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const py = cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function countKeptPixels(mask) {
  let kept = 0;
  for (let index = 0; index < mask.length; index += 1) {
    if (!mask[index]) kept += 1;
  }
  return kept;
}

function rebuildCropCutout() {
  if (!cropAnalysis) { cropCutState = null; return; }
  if (cropAnalysis.autoType === "transparent") { cropCutState = null; cropCutBuiltFor = cropTolerance; return; }
  if (!cropAnalysis.workData) { cropCutState = null; return; }
  const cutoutPlan = normalizeCutoutPlan(
    cropAnalysis.cutoutPlan || cropAnalysis.bgColors || cropAnalysis.bg,
    cropAnalysis.bgColors || [cropAnalysis.bg]
  );
  const featherColors = cutoutFeatherColors(cutoutPlan);
  let w = cropAnalysis.workW;
  let h = cropAnalysis.workH;
  let mask = computeCutoutMask(cropAnalysis.workData, w, h, cutoutPlan, cropTolerance);
  if (countKeptPixels(mask) === 0) {
    // Guard: a dropped canvas frame can make the working copy look empty (everything classified
    // as background). Redraw the working copy from the source and retry once.
    const reread = readScaledPixels(cropAnalysis.sourceImg, 512);
    if (reread.pixels) {
      cropAnalysis.workCanvas = reread.wk.canvas;
      cropAnalysis.workData = reread.pixels;
      cropAnalysis.workW = reread.wk.w;
      cropAnalysis.workH = reread.wk.h;
      w = reread.wk.w;
      h = reread.wk.h;
      mask = computeCutoutMask(cropAnalysis.workData, w, h, cutoutPlan, cropTolerance);
    }
  }
  const c = cropCutState && cropCutState.canvas ? cropCutState.canvas : document.createElement("canvas");
  drawCutoutCanvas(cropAnalysis.workData, w, h, featherColors, cropTolerance, mask, c);
  if (!cropLockedCrop) cropLockedCrop = computeContentBounds(mask, w, h);
  cropCutState = { canvas: c, crop: cropLockedCrop };
  cropCutBuiltFor = cropTolerance;
}

function drawCropContent(ctx) {
  if (!cropAnalysis) return;
  const W = CROP_SIZE;
  const H = CROP_SIZE;
  const cutout = cropBgCutout && cropAnalysis.autoType !== "photo";
  let sCanvas = null;
  let sx = 0;
  let sy = 0;
  let sW = 1;
  let sH = 1;
  if (cutout) {
    if (cropAnalysis.autoType === "transparent") {
      if (cropAnalysis.trimmedCanvas) {
        sCanvas = cropAnalysis.trimmedCanvas;
        sW = cropAnalysis.trimmedW;
        sH = cropAnalysis.trimmedH;
      } else {
        sCanvas = cropAnalysis.sourceImg;
        sW = cropAnalysis.origW;
        sH = cropAnalysis.origH;
      }
    } else if (cropCutState && cropCutState.canvas) {
      sCanvas = cropCutState.canvas;
      const crop = cropCutState.crop;
      sx = crop.x;
      sy = crop.y;
      sW = crop.w;
      sH = crop.h;
    }
    if (!sCanvas) return;
  } else {
    sCanvas = cropAnalysis.sourceImg;
    sW = cropAnalysis.origW;
    sH = cropAnalysis.origH;
  }

  const rot90 = (((cropRotationDeg % 180) + 180) % 180) === 90;
  const fitW = rot90 ? sH : sW;
  const fitH = rot90 ? sW : sH;
  // cutout → contain (whole subject visible) · original/photo → cover (fills the keycap face)
  const baseFit = cutout
    ? Math.min(496 / fitW, 496 / fitH)
    : Math.max(W / fitW, H / fitH);
  const shrink = cropDieCut ? (W - 2 * CROP_DIECUT_RADIUS) / W : 1;
  const drawW = sW * baseFit * cropUserScale;
  const drawH = sH * baseFit * cropUserScale;

  ctx.save();
  ctx.translate(W / 2 + cropOffsetX, H / 2 + cropOffsetY);
  ctx.rotate((cropRotationDeg * Math.PI) / 180);
  ctx.scale(shrink, shrink);
  ctx.drawImage(sCanvas, sx, sy, sW, sH, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

// Preview (forExport=false) draws the current keycap colour behind the artwork so the
// user sees the final look. Export (forExport=true) keeps that area transparent and only
// bakes the artwork (+ optional white die-cut border) clipped to the keycap superellipse.
function composeCropTexture(targetCtx, forExport) {
  const W = CROP_SIZE;
  const H = CROP_SIZE;
  targetCtx.clearRect(0, 0, W, H);
  if (!cropAnalysis) return;
  const cutoutLook = cropBgCutout && cropAnalysis.autoType !== "photo";
  const fullBleedFace = !cutoutLook && !cropDieCut;

  cropWorkCtx.clearRect(0, 0, W, H);
  cropWorkCtx.save();
  if (fullBleedFace) drawCropFullBleedFacePath(cropWorkCtx, 0, 0, W, H);
  else drawCropFacePath(cropWorkCtx, 0, 0, W, H, CROP_SUPERELLIPSE_N, 40);
  cropWorkCtx.clip();
  drawCropContent(cropWorkCtx);
  cropWorkCtx.restore();

  targetCtx.save();
  if (fullBleedFace) drawCropFullBleedFacePath(targetCtx, 0, 0, W, H);
  else drawCropFacePath(targetCtx, 0, 0, W, H, CROP_SUPERELLIPSE_N, 40);
  targetCtx.clip();

  if (!forExport) {
    const keyElement = grid.children[getTargetKeyIndex()];
    let keyColor = keyColors[getTargetKeyIndex()] || colors[0][0];
    if (keyElement) {
      const computedColor = getComputedStyle(keyElement).getPropertyValue("--key").trim();
      if (computedColor) keyColor = computedColor;
    }
    targetCtx.fillStyle = keyColor;
    targetCtx.fillRect(0, 0, W, H);
  }

  if (cropDieCut) {
    // White die-cut border: dilate the artwork silhouette by a few pixels and place it behind.
    cropSilCtx.clearRect(0, 0, W, H);
    cropSilCtx.globalCompositeOperation = "source-over";
    cropSilCtx.drawImage(cropWorkCanvas, 0, 0);
    cropSilCtx.globalCompositeOperation = "source-in";
    cropSilCtx.fillStyle = "#ffffff";
    cropSilCtx.fillRect(0, 0, W, H);
    cropSilCtx.globalCompositeOperation = "source-over";
    const radius = CROP_DIECUT_RADIUS;
    targetCtx.drawImage(cropSilCanvas, 0, 0);
    const stamps = 28;
    for (let i = 0; i < stamps; i += 1) {
      const angle = (i / stamps) * Math.PI * 2;
      targetCtx.drawImage(cropSilCanvas, Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
  }

  targetCtx.drawImage(cropWorkCanvas, 0, 0);
  targetCtx.restore();
}

let cropPreviewRetryTimer = 0;
let cropPreviewRetryCount = 0;
let cropPreviewRecreated = false;

function previewCanvasHasPixels() {
  try {
    return cropCtx.getImageData(CROP_SIZE / 2, 96, 1, 1).data[3] > 8;
  } catch (_error) {
    return true;
  }
}

function composeCropPreview() {
  if (!cropHasImage) return;
  try {
    composeCropTexture(cropCtx, false);
  } catch (error) {
    console.warn("KeycapLab preview draw failed", error);
  }
  if (previewCanvasHasPixels()) {
    cropPreviewRetryCount = 0;
    return;
  }
  // Transient canvas-frame guard: draw again on the next frames instead of leaving it blank.
  // If the canvas context died (e.g. a lost 2D context on a low-memory phone), swap in a fresh
  // canvas element once and draw again.
  if (cropPreviewRetryCount < 4) {
    cropPreviewRetryCount += 1;
    clearTimeout(cropPreviewRetryTimer);
    cropPreviewRetryTimer = setTimeout(() => {
      if (!cropHasImage) return;
      if (cropPreviewRetryCount === 2) recreateCropCanvas();
      composeCropPreview();
    }, 140);
  } else if (!cropPreviewRecreated) {
    cropPreviewRecreated = true;
    recreateCropCanvas();
    composeCropPreview();
  }
}

function scheduleCropRender() {
  if (cropRenderRaf) return;
  cropRenderRaf = requestAnimationFrame(() => {
    cropRenderRaf = 0;
    if (cropHasImage) composeCropPreview();
  });
}

function updateCutoutUI() {
  if (!cropAnalysis) return;
  const type = cropAnalysis.autoType;
  const badgeKey = type === "transparent" ? "badgeTransparent" : type === "solid_bg" ? "badgeRemoved" : "badgePhoto";
  const hintKey = type === "transparent" ? "hintTransparent" : type === "solid_bg" ? "hintRemoved" : "hintPhoto";
  cutoutBadge.textContent = t(badgeKey);
  cutoutBadge.hidden = false;
  cutoutHint.textContent = t(hintKey);
  cutoutHint.hidden = false;
  cropModal.dataset.autoType = type;
  bgCutoutBtn.classList.toggle("active", cropBgCutout);
  bgOriginalBtn.classList.toggle("active", !cropBgCutout);
  bgCutoutBtn.setAttribute("aria-pressed", String(cropBgCutout));
  bgOriginalBtn.setAttribute("aria-pressed", String(!cropBgCutout));
  tolRow.style.display = cropBgCutout && type !== "transparent" ? "flex" : "none";
  cropControls.hidden = false;
  cameraZoomRow.style.display = "none";
}

function setCameraLiveUI(live) {
  if (live) {
    cutoutBadge.hidden = true;
    cutoutHint.hidden = true;
    cropControls.hidden = true;
    cameraZoomRow.style.display = "flex";
    if (!cropHasImage) cropCtx.clearRect(0, 0, CROP_SIZE, CROP_SIZE);
  } else {
    cameraZoomRow.style.display = "none";
    if (cropHasImage && cropAnalysis) updateCutoutUI();
    else {
      cropControls.hidden = true;
      cutoutBadge.hidden = true;
      cutoutHint.hidden = true;
    }
  }
}

function resetCropSession() {
  cropHasImage = false;
  cropPreviewRetryCount = 0;
  clearTimeout(cropPreviewRetryTimer);
  cropAnalysis = null;
  cropCutState = null;
  cropLockedCrop = null;
  cropCutBuiltFor = -1;
  cropBgCutout = false;
  cropUserScale = 1;
  cropOffsetX = 0;
  cropOffsetY = 0;
  cropRotationDeg = 0;
  cropCtx.clearRect(0, 0, CROP_SIZE, CROP_SIZE);
  cutoutBadge.hidden = true;
  cutoutHint.hidden = true;
  cropControls.hidden = true;
  cropScaleInput.value = "1";
}

function beginCropSession(img) {
  cropAnalysis = analyzeImageForCutout(img);
  cropBgCutout = cropAnalysis.autoType !== "photo";
  cropTolerance = cropAnalysis.defaultTolerance || 24;
  cropUserScale = 1;
  cropOffsetX = 0;
  cropOffsetY = 0;
  cropRotationDeg = 0;
  cropCutState = null;
  cropLockedCrop = null;
  cropCutBuiltFor = -1;
  cropDieCut = lastDieCutChoice !== null ? !!lastDieCutChoice : cropAnalysis.autoType !== "photo";
  cropHasImage = true;
  if (cropBgCutout && cropAnalysis.autoType !== "transparent") rebuildCropCutout();
  else cropCutBuiltFor = cropTolerance;
  tolSlider.value = String(cropTolerance);
  tolValue.textContent = String(cropTolerance);
  cropScaleInput.value = "1";
  dieCutToggle.checked = cropDieCut;
  updateCutoutUI();
  cropPreviewRetryCount = 0;
  cropPreviewRecreated = false;
  composeCropPreview();
}

// ---- crop canvas interactions: drag, pinch zoom, rotate, center ----
let cropDragging = false;
let cropLastPointerX = 0;
let cropLastPointerY = 0;
let cropPinchStartDist = 0;
let cropPinchStartScale = 1;
let cropTolRaf = 0;

function cropCanvasScaleFactor() {
  const rect = cropCanvas.getBoundingClientRect();
  return rect.width > 0 ? CROP_SIZE / rect.width : 1;
}

function cropStartDrag(clientX, clientY) {
  if (!cropHasImage || webcamStream) return;
  cropDragging = true;
  cropLastPointerX = clientX;
  cropLastPointerY = clientY;
}

function cropMoveDrag(clientX, clientY) {
  if (!cropDragging || !cropHasImage) return;
  const factor = cropCanvasScaleFactor();
  cropOffsetX = Math.max(-CROP_SIZE, Math.min(CROP_SIZE, cropOffsetX + (clientX - cropLastPointerX) * factor));
  cropOffsetY = Math.max(-CROP_SIZE, Math.min(CROP_SIZE, cropOffsetY + (clientY - cropLastPointerY) * factor));
  cropLastPointerX = clientX;
  cropLastPointerY = clientY;
  scheduleCropRender();
}

function cropEndDrag() {
  cropDragging = false;
}

const cropTouchDistance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

function bindCropCanvasEvents(canvas) {
  canvas.addEventListener("contextlost", event => { event.preventDefault(); });
  canvas.addEventListener("contextrestored", () => { if (cropHasImage) composeCropPreview(); });
  canvas.addEventListener("mousedown", event => cropStartDrag(event.clientX, event.clientY));
  canvas.addEventListener("touchstart", event => {
    if (event.touches.length === 1) {
      cropStartDrag(event.touches[0].clientX, event.touches[0].clientY);
    } else if (event.touches.length === 2) {
      cropDragging = false;
      cropPinchStartDist = cropTouchDistance(event.touches);
      cropPinchStartScale = cropUserScale;
    }
  }, { passive: true });
  canvas.addEventListener("touchmove", event => {
    if (event.touches.length === 1) {
      cropMoveDrag(event.touches[0].clientX, event.touches[0].clientY);
    } else if (event.touches.length === 2 && cropPinchStartDist > 0) {
      const dist = cropTouchDistance(event.touches);
      if (dist > 0) {
        cropUserScale = Math.max(0.5, Math.min(2.8, cropPinchStartScale * (dist / cropPinchStartDist)));
        cropScaleInput.value = cropUserScale.toFixed(2);
        scheduleCropRender();
      }
    }
  }, { passive: true });
  canvas.addEventListener("touchend", event => {
    if (!event.touches || event.touches.length === 0) {
      cropEndDrag();
      cropPinchStartDist = 0;
    } else if (event.touches.length === 1) {
      cropDragging = false;
      cropPinchStartDist = 0;
    }
  });
  canvas.addEventListener("touchcancel", () => {
    cropEndDrag();
    cropPinchStartDist = 0;
  });
}

// Redraws the analysis + cutout working canvases from the source image and plain pixel data,
// which survive a lost 2D canvas context.
function refreshCropWorkingCanvases() {
  createCropScratchCanvases();
  if (!cropAnalysis || !cropAnalysis.sourceImg) return;
  cropAnalysis = analyzeImageForCutout(cropAnalysis.sourceImg);
  cropCutState = null;
  if (cropBgCutout && cropAnalysis.autoType !== "transparent") {
    rebuildCropCutout();
  }
}

function recreateCropCanvas() {
  const fresh = document.createElement("canvas");
  fresh.id = "cropCanvas";
  fresh.width = CROP_SIZE;
  fresh.height = CROP_SIZE;
  cropCanvas.replaceWith(fresh);
  cropCanvas = fresh;
  cropCtx = cropCanvas.getContext("2d", { willReadFrequently: true });
  bindCropCanvasEvents(cropCanvas);
  refreshCropWorkingCanvases();
}

window.addEventListener("mousemove", event => cropMoveDrag(event.clientX, event.clientY));
window.addEventListener("mouseup", cropEndDrag);
bindCropCanvasEvents(cropCanvas);

cropScaleInput.addEventListener("input", event => {
  const value = parseFloat(event.target.value);
  if (!Number.isFinite(value)) return;
  cropUserScale = Math.max(0.5, Math.min(2.8, value));
  scheduleCropRender();
});

cropRotate.addEventListener("click", () => {
  cropRotationDeg = (cropRotationDeg + 90) % 360;
  scheduleCropRender();
});

cropCenter.addEventListener("click", () => {
  cropUserScale = 1;
  cropOffsetX = 0;
  cropOffsetY = 0;
  cropRotationDeg = 0;
  cropScaleInput.value = "1";
  scheduleCropRender();
});

tolSlider.addEventListener("input", () => {
  const value = parseInt(tolSlider.value, 10);
  if (!Number.isNaN(value)) cropTolerance = value;
  tolValue.textContent = String(cropTolerance);
  if (cropTolRaf) return;
  cropTolRaf = requestAnimationFrame(() => {
    cropTolRaf = 0;
    if (cropAnalysis && cropBgCutout && cropAnalysis.autoType !== "transparent" && cropCutBuiltFor !== cropTolerance) {
      rebuildCropCutout();
    }
    if (cropHasImage) composeCropPreview();
  });
});

bgCutoutBtn.addEventListener("click", () => {
  if (cropBgCutout) return;
  cropBgCutout = true;
  if (cropAnalysis && cropAnalysis.autoType !== "transparent" && !cropCutState) rebuildCropCutout();
  updateCutoutUI();
  scheduleCropRender();
});

bgOriginalBtn.addEventListener("click", () => {
  if (!cropBgCutout) return;
  cropBgCutout = false;
  updateCutoutUI();
  scheduleCropRender();
});

dieCutToggle.addEventListener("change", () => {
  cropDieCut = dieCutToggle.checked;
  lastDieCutChoice = cropDieCut;
  saveState();
  scheduleCropRender();
});

// Camera zoom (live camera preview only)
cropZoom.addEventListener("input", event => {
  if (!webcamStream) return;
  cameraZoom = parseFloat(event.target.value) || 1;
  webcamVideo.style.transform = `scale(${cameraZoom})`;
});

// Stop camera tracks
function stopWebcam() {
  if (webcamStream) {
    webcamStream.getTracks().forEach(track => track.stop());
    webcamStream = null;
  }
  webcamVideo.srcObject = null;
  webcamVideo.style.display = "none";
  webcamVideo.style.transform = "scale(1)";
  btnToggleCamera.textContent = t("cameraOn");
  btnSwitchCamera.style.display = "none";
  btnCapturePhoto.style.display = "none";
}

async function startWebcam() {
  try {
    const constraints = {
      video: { facingMode: { ideal: cameraFacingMode }, width: { ideal: 1280 }, height: { ideal: 1280 } }
    };
    webcamStream = await navigator.mediaDevices.getUserMedia(constraints);
    webcamVideo.srcObject = webcamStream;
    webcamVideo.style.display = "block";
    cameraZoom = 1;
    webcamVideo.style.transformOrigin = "center";
    webcamVideo.style.transform = "scale(1)";
    cropZoom.value = "1";
    btnToggleCamera.textContent = t("cameraOff");
    btnSwitchCamera.style.display = "block";
    btnCapturePhoto.style.display = "block";
    setCameraLiveUI(true);
  } catch (err) {
    alert(t("cameraError"));
    console.error(err);
    setCameraLiveUI(false);
  }
}

btnToggleCamera.addEventListener("click", async () => {
  if (webcamStream) {
    stopWebcam();
    setCameraLiveUI(false);
    return;
  }
  await startWebcam();
});

btnSwitchCamera.addEventListener("click", async () => {
  cameraFacingMode = cameraFacingMode === "user" ? "environment" : "user";
  stopWebcam();
  await startWebcam();
});

// Capture Photo click
btnCapturePhoto.addEventListener("click", () => {
  if (!webcamStream || webcamVideo.readyState < 2) return;
  if (activeCropKeyIndex < 0) activeCropKeyIndex = selectedKeyIndex;
  photoTargetKeyIndex = activeCropKeyIndex;

  if (soundEnabled) {
    cameraShutterAudio.currentTime = 0;
    cameraShutterAudio.play().catch(() => {});
  }

  // Draw the current video frame (full square preview) into a temp canvas
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = CROP_SIZE;
  tempCanvas.height = CROP_SIZE;
  const tempCtx = tempCanvas.getContext("2d");
  const videoWidth = webcamVideo.videoWidth;
  const videoHeight = webcamVideo.videoHeight;
  const sourceSize = Math.min(videoWidth, videoHeight) / cameraZoom;
  const sourceX = (videoWidth - sourceSize) / 2;
  const sourceY = (videoHeight - sourceSize) / 2;
  if (cameraFacingMode === "user") {
    tempCtx.translate(tempCanvas.width, 0);
    tempCtx.scale(-1, 1);
  }
  tempCtx.drawImage(
    webcamVideo,
    sourceX, sourceY, sourceSize, sourceSize,
    0, 0, tempCanvas.width, tempCanvas.height
  );

  tempCanvas.toBlob(blob => {
    if (!blob) return;
    openImageFileInCropper(blob, "camera");
  }, "image/png");
});

function getTargetKeyIndex() {
  if (photoTargetKeyIndex >= 0) return photoTargetKeyIndex;
  if (activeCropKeyIndex >= 0) return activeCropKeyIndex;
  return selectedKeyIndex;
}

function applyCustomImageToKey(targetKeyIndex, imageDataUrl, customMode) {
  const key = grid.children[targetKeyIndex];
  if (!key || !imageDataUrl) return;
  keyCustom[targetKeyIndex] = imageDataUrl;
  keyCustomMode[targetKeyIndex] = customMode === "full" ? "full" : "cutout";
  renderKeyAppearance(targetKeyIndex);
  selectKey(targetKeyIndex);
  syncColorKeyPreviews();
  saveState();
}

function closeCropEditor() {
  cropApplying = false;
  cropApply.disabled = false;
  photoTargetKeyIndex = -1;
  activeCropKeyIndex = -1;
  activeFileInput = null;
  cropModal.classList.remove("native-capture");
  cropModal.style.display = "none";
  resetCropSession();
  requestAppFullscreen();
}

cropCancel.addEventListener("click", () => {
  cropApplying = false;
  stopWebcam();
  closeCropEditor();
});

function exportCanvasHasContent(ctx) {
  try {
    const pixels = ctx.getImageData(0, 0, CROP_SIZE, CROP_SIZE).data;
    let count = 0;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 8) {
        count += 1;
        if (count > 400) return true;
      }
    }
    return false;
  } catch (_error) {
    return true;
  }
}

// Never save an empty keycap image: if the cutout compose keeps failing, fall back to the
// original picture cover-fitted to the keycap face.
function drawCropFallbackOriginal(ctx) {
  const W = CROP_SIZE;
  const H = CROP_SIZE;
  ctx.clearRect(0, 0, W, H);
  if (!cropAnalysis) return;
  ctx.save();
  drawCropFacePath(ctx, 0, 0, W, H, CROP_SUPERELLIPSE_N, 40);
  ctx.clip();
  const fit = Math.max(W / cropAnalysis.origW, H / cropAnalysis.origH);
  const drawW = cropAnalysis.origW * fit;
  const drawH = cropAnalysis.origH * fit;
  try {
    ctx.drawImage(cropAnalysis.sourceImg, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
  } catch (_error) { /* ignore */ }
  ctx.restore();
}

let cropApplying = false;

function finishCroppingWithGuard(attempt) {
  if (!cropHasImage || !cropAnalysis) {
    cropApplying = false;
    closeCropEditor();
    return;
  }
  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = CROP_SIZE;
  exportCanvas.height = CROP_SIZE;
  const exportCtx = exportCanvas.getContext("2d", { willReadFrequently: true });
  composeCropTexture(exportCtx, true);
  if (!exportCanvasHasContent(exportCtx)) {
    // A dropped canvas frame can empty the compose — wait a moment and rebuild before giving up.
    if (attempt < 6) {
      setTimeout(() => {
        if (!cropApplying || !cropHasImage || !cropAnalysis) return;
        if (attempt >= 1) {
          // Rebuild the working canvases from the source image / plain pixel data.
          refreshCropWorkingCanvases();
        }
        finishCroppingWithGuard(attempt + 1);
      }, 140);
      return;
    }
    drawCropFallbackOriginal(exportCtx);
  }
  const targetIndex = getTargetKeyIndex();
  let dataUrl = exportCanvas.toDataURL("image/webp", 0.9);
  if (!dataUrl || !dataUrl.startsWith("data:image/webp")) {
    dataUrl = exportCanvas.toDataURL("image/png");
  }
  // Same condition as drawCropContent(): the cutout sticker look (contain + die-cut) is used
  // only when the background was actually removed. Photo / original-image mode (and any
  // photo without a die-cut border) is full-bleed over the entire keycap top face.
  const cutoutLook = cropBgCutout && cropAnalysis.autoType !== "photo";
  const customMode = (!cutoutLook && !cropDieCut) ? "full" : "cutout";
  applyCustomImageToKey(targetIndex, dataUrl, customMode);
  cropApplying = false;
  closeCropEditor();
}

cropApply.addEventListener("click", () => {
  if (cropApplying) return;
  if (!cropHasImage || !cropAnalysis) {
    stopWebcam();
    closeCropEditor();
    return;
  }
  stopWebcam();
  cropApplying = true;
  cropApply.disabled = true;
  finishCroppingWithGuard(0);
});

// Action Select Modal Event Listeners
btnChooseCamera.addEventListener("click", () => {
  actionSelectModal.style.display = "none";
  resetCropSession();
  cropModal.style.display = "flex";
  startWebcam();
});

// Top-bar Orb-standard photo icon → FruitRabbit PhotoZone (same as the other games).
// Keycap photo capture stays in the bottom "이미지 교체" (Replace Image) mode, which offers
// the camera and the photo library inside the crop editor.
photoZoneToggle?.addEventListener("click", () => {
  if (running) {
    stopRhythmPlayback();
    setMode("free");
  }
  feedbackPanel.classList.remove("open");
  settingsToggle.setAttribute("aria-expanded", "false");
  if (window.KeycapPhotoZone) window.KeycapPhotoZone.open();
});

btnChooseFolder.addEventListener("click", () => {
  actionSelectModal.style.display = "none";
  if (activeFileInput) activeFileInput.click();
});

btnSelectCancel.addEventListener("click", () => {
  actionSelectModal.style.display = "none";
  photoTargetKeyIndex = -1;
  activeCropKeyIndex = -1;
  activeFileInput = null;
});

// 3D Raycast click/touch delegation
window.FRTE_APP = {
  handle3DPointerDown(index, event) {
    const key = grid.children[index];
    if (!key) return;

    if (grid.classList.contains("character-mode")) {
      selectKey(index);
      activeCropKeyIndex = index;
      photoTargetKeyIndex = index;
      activeFileInput = key.querySelector("input");
      actionSelectModal.style.display = "flex";
      return;
    }
    if (grid.classList.contains("layout-mode")) {
      chooseMoveKey(key);
      beginLayoutDrag(key, event);
      return;
    }

    // Rhythm key press behavior
    key.classList.add("pressed");
    selectKey(index);
    press(index, key);
    window.FRTE3D?.setPressed(index, true);
  },
  handle3DPointerUp(event) {
    endLayoutDrag();
    releaseAllPressedKeys(event.pointerId);
  },
  handle3DPointerMove(event) {
    updateLayoutDrag(event);
  },
  handle3DLayoutDrop(fromIndex, toIndex) {
    if (!grid.classList.contains("layout-mode") || fromIndex === toIndex) return;
    const first = grid.children[fromIndex];
    const second = grid.children[toIndex];
    if (first && second) swapKeyAppearance(first, second);
    clearMoveSelection();
  }
};

// Hardware back button modal close handler for Capacitor
document.addEventListener("backbutton", () => {
  const cropModalElement = document.getElementById("cropModal");
  if (cropModalElement && cropModalElement.style.display !== "none" && window.getComputedStyle(cropModalElement).display !== "none") {
    document.getElementById("cropCancel")?.click();
    return;
  }
  const actionModal = document.getElementById("actionSelectModal");
  if (actionModal && actionModal.style.display !== "none" && window.getComputedStyle(actionModal).display !== "none") {
    document.getElementById("btnSelectCancel")?.click();
    return;
  }
  const feedback = document.getElementById("feedbackPanel");
  if (feedback && (feedback.classList.contains("active") || feedback.style.display === "flex")) {
    document.getElementById("settingsToggle")?.click();
    return;
  }
});

// ============================================================================
// localStorage persistence: custom images (WebP 0.9), keycap colors, feedback
// settings, finish, die-cut preference and language (i18n.js) survive reload.
// ============================================================================
const STATE_STORAGE_KEY = "keycaplab_state_v1";
const SOUND_STORAGE_KEY = "keycaplab_custom_sounds_v1";
let statePersistenceReady = false;
let stateSaveTimer = 0;

function savedCustomSoundData() {
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_error) {
    return {};
  }
}

function writeCustomSoundData(data) {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify(data));
  } catch (_error) {
    // Quota exceeded — sound file keeps playing from its blob URL for this session.
  }
}

function writeStateNow() {
  const payload = {
    v: 1,
    art: keyArt.slice(),
    custom: keyCustom.slice(),
    customMode: keyCustomMode.slice(),
    colors: keyColors.slice(),
    sound: soundEnabled,
    led: ledEnabled,
    haptic: hapticEnabled,
    soundModes: keySoundModes.slice(),
    finish: materialFinish,
    dieCut: lastDieCutChoice
  };
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(payload));
  } catch (_error) {
    // Storage quota: keep everything except the heavy custom images.
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({ ...payload, custom: Array(9).fill(null), customMode: Array(9).fill(null) }));
    } catch (_error2) { /* ignore */ }
  }
}

function saveState() {
  if (!statePersistenceReady) return;
  clearTimeout(stateSaveTimer);
  stateSaveTimer = setTimeout(writeStateNow, 80);
}

function restoreState() {
  let parsed = null;
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (raw) parsed = JSON.parse(raw);
  } catch (_error) {
    parsed = null;
  }
  if (parsed && typeof parsed === "object") {
    for (let index = 0; index < 9; index += 1) {
      if (Array.isArray(parsed.art) && typeof parsed.art[index] === "string" && parsed.art[index]) keyArt[index] = parsed.art[index];
      if (Array.isArray(parsed.custom)) {
        const item = parsed.custom[index];
        keyCustom[index] = typeof item === "string" && item.startsWith("data:image") ? item : null;
      }
      if (Array.isArray(parsed.customMode) && (parsed.customMode[index] === "full" || parsed.customMode[index] === "cutout")) {
        keyCustomMode[index] = keyCustom[index] ? parsed.customMode[index] : null;
      } else {
        // Older saves had no mode flag: keep the previous die-cut cutout look.
        keyCustomMode[index] = keyCustom[index] ? "cutout" : null;
      }
      if (Array.isArray(parsed.colors) && typeof parsed.colors[index] === "string" && parsed.colors[index]) keyColors[index] = parsed.colors[index];
      if (Array.isArray(parsed.soundModes) && typeof parsed.soundModes[index] === "string") keySoundModes[index] = parsed.soundModes[index];
    }
    if (typeof parsed.sound === "boolean") {
      soundEnabled = parsed.sound;
      setFeature(audioToggle, soundEnabled);
      setFeature(panelAudioToggle, soundEnabled);
      audioToggle.setAttribute("aria-label", soundEnabled ? t("soundOn") : t("soundOff"));
    }
    if (typeof parsed.led === "boolean") {
      ledEnabled = parsed.led;
      setFeature(ledToggle, ledEnabled);
      keyDeck.classList.toggle("led-off", !ledEnabled);
      window.FRTE3D?.setLedEnabled(ledEnabled);
    }
    if (typeof parsed.haptic === "boolean") {
      hapticEnabled = parsed.haptic;
      setFeature(hapticToggle, hapticEnabled);
    }
    if (typeof parsed.finish === "string") applyFinish(parsed.finish);
    lastDieCutChoice = typeof parsed.dieCut === "boolean" ? parsed.dieCut : null;
  }
  const storedSounds = savedCustomSoundData();
  Object.keys(storedSounds).forEach(key => {
    const slot = Number(key);
    const item = storedSounds[key];
    if (!Number.isInteger(slot) || slot < 0 || slot > 8 || !item || typeof item.dataUrl !== "string") return;
    customKeySounds.set(slot, { name: item.name || "sound", url: item.dataUrl });
  });
  for (let index = 0; index < 9; index += 1) renderKeyAppearance(index);
  syncColorKeyPreviews();
  selectKey(selectedKeyIndex);
  statePersistenceReady = true;
}

function flushState() {
  if (!statePersistenceReady) return;
  clearTimeout(stateSaveTimer);
  writeStateNow();
}

window.addEventListener("pagehide", flushState);
window.addEventListener("beforeunload", flushState);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flushState();
});

restoreState();
