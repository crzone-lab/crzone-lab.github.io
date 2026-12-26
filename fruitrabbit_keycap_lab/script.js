/* script.js — KeycapLab 3D 물리 실험실 (닫힌 3D 키캡 상자 · 스위치 물리 · 타건음 · LED 12구)
 * 꾸미기(3×3 보드)와 연결: window.KeycapLab.setKeycap(canvas, baseColor) 로 상판 텍스처를 받는다.
 * 수정된 기존 결함: 프리셋 버튼 클래스 분리, 틸트 중심 정규화, 스페이스바 좌표,
 * Undo 스냅샷 시점(변경 전 1회), 압축 연출 강도 라벨, FPS 프레임 카운터, LED 색 active(data-color),
 * 닫힌 3D 상자 기하, LED 12구 4면 입체 배치, 모바일 반응형.
 */
(function (global) {
    'use strict';

    // ---------- 1. 세션 상태 (실험실 파라미터) ----------
    const BASELINE_STATE = {
        SpringStrength: 180,
        Damping: 12.0,
        TravelDistance: 4.0,   // mm
        ActuationPoint: 2.0,   // mm
        PressMass: 0.12,       // kg

        EnableCompression: true,
        EnableTilt: true,
        MaximumTiltDegrees: 6.5,
        BounceVisualMultiplier: 1.2,

        AudioEnabled: true,
        AudioMasterVolume: 75,
        PitchMinimum: 1.0,
        BottomOutVolume: 80,

        LEDEnabled: true,
        LEDColor: '#5EE0D1',
        LEDMaximumEmission: 1.5,
        LEDPatternSpeed: 1.2,
        LEDPattern: 'chase'
    };
    let sessionState = Object.assign({}, BASELINE_STATE);

    let undoStack = [];
    let redoStack = [];
    const MAX_UNDO_LIMIT = 30;

    // 물리 상태
    let y = 0.0, v = 0.0, isPressed = false;
    let pressNx = 0, pressNy = 0;   // 누른 지점의 정규화 좌표 [-1..1] (컨테이너 중심 기준)
    let hasTriggeredActuation = false, hasTriggeredBottomOut = false, hasTriggeredRelease = false;
    let audioCtx = null;

    // Undo: 슬라이더 드래그 한 번에 스냅샷 1회만
    let sliderGestureActive = false;

    // ---------- 2. Web Audio 합성 ----------
    function initAudio() {
        if (!audioCtx) {
            try {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                audioCtx = null;
            }
        }
    }
    global.initAudio = initAudio;

    function createNoiseNode() {
        if (!audioCtx) return null;
        const bufferSize = Math.floor(audioCtx.sampleRate * 0.1);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const node = audioCtx.createBufferSource();
        node.buffer = buffer;
        return node;
    }

    function playSynthesizedSound(type, velocity) {
        if (!sessionState.AudioEnabled) return;
        initAudio();
        if (!audioCtx) return;
        if (audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) { /* ignore */ } }

        const vel = velocity || 1.0;
        const masterVol = (sessionState.AudioMasterVolume / 100) * 0.15;
        const pitchMul = sessionState.PitchMinimum;

        const osc = audioCtx.createOscillator();
        const noise = createNoiseNode();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        if (noise) { noise.connect(filter); filter.connect(gain); }
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;

        if (type === 'actuate') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(1400 * pitchMul, now);
            osc.frequency.exponentialRampToValueAtTime(3200 * pitchMul, now + 0.015);
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(2000 * pitchMul, now);
            filter.Q.setValueAtTime(8, now);
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(Math.max(0.0002, masterVol * 0.7 * vel), now + 0.002);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
            osc.start(now); osc.stop(now + 0.025);
            if (noise) { noise.start(now); noise.stop(now + 0.025); }
        } else if (type === 'bottomout') {
            const bottomVol = (sessionState.BottomOutVolume / 100) * masterVol * 1.5;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(95 * pitchMul, now);
            osc.frequency.exponentialRampToValueAtTime(45 * pitchMul, now + 0.04);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(300 * pitchMul, now);
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(Math.max(0.0002, bottomVol * vel), now + 0.004);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
            osc.start(now); osc.stop(now + 0.08);
            if (noise) { noise.start(now); noise.stop(now + 0.08); }
        } else if (type === 'release') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600 * pitchMul, now);
            osc.frequency.exponentialRampToValueAtTime(100 * pitchMul, now + 0.03);
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(800 * pitchMul, now);
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(Math.max(0.0002, masterVol * 0.4 * vel), now + 0.003);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
            osc.start(now); osc.stop(now + 0.05);
            if (noise) { noise.start(now); noise.stop(now + 0.05); }
        }
    }
    global.playSynthesizedSound = playSynthesizedSound;

    // ---------- 3. 스위치 프리셋 ----------
    const PRESETS = {
        linear: { SpringStrength: 130, Damping: 11.5, TravelDistance: 4.0, ActuationPoint: 2.0, PressMass: 0.10, PitchMinimum: 0.90, BottomOutVolume: 85 },
        clicky: { SpringStrength: 220, Damping: 15.0, TravelDistance: 4.0, ActuationPoint: 1.8, PressMass: 0.14, PitchMinimum: 1.30, BottomOutVolume: 60 },
        tactile: { SpringStrength: 180, Damping: 13.0, TravelDistance: 4.0, ActuationPoint: 2.0, PressMass: 0.12, PitchMinimum: 1.05, BottomOutVolume: 75 }
    };

    function applyPreset(presetName) {
        const preset = PRESETS[presetName];
        if (!preset) return;
        pushUndoSnapshot();
        Object.keys(preset).forEach(key => {
            sessionState[key] = preset[key];
            const input = document.getElementById(key);
            if (input) {
                input.value = preset[key];
                updateDisplayValue(key, preset[key]);
                paintSliderTrack(input);
            }
        });
        // 스위치 프리셋 버튼만 갱신 (LED 패턴 버튼은 건드리지 않는다)
        document.querySelectorAll('.switch-preset-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-preset') === presetName);
        });
    }

    // ---------- 4. LED 12구 (아크릴 스커트 4면 입체 배치) ----------
    // 스커트 박스: 112 × 22 × 112 (전/후 z=±56, 좌/우 x=±56) → 둘레를 따라 시계 방향으로 12구
    const BULB_POS = [
        { dx: -34, dy: 0, dz: 56 }, { dx: 0, dy: 0, dz: 56 }, { dx: 34, dy: 0, dz: 56 },
        { dx: 56, dy: 0, dz: 34 }, { dx: 56, dy: 0, dz: 0 }, { dx: 56, dy: 0, dz: -34 },
        { dx: 34, dy: 0, dz: -56 }, { dx: 0, dy: 0, dz: -56 }, { dx: -34, dy: 0, dz: -56 },
        { dx: -56, dy: 0, dz: -34 }, { dx: -56, dy: 0, dz: 0 }, { dx: -56, dy: 0, dz: 34 }
    ];

    function buildLedBulbs() {
        const container = document.getElementById('bulbsContainer');
        if (!container) return;
        container.innerHTML = '';
        BULB_POS.forEach((pos, idx) => {
            const bulb = document.createElement('div');
            bulb.className = 'led-bulb-3d';
            bulb.id = 'led-bulb-' + idx;
            bulb.style.transform = 'translate3d(' + pos.dx + 'px, ' + pos.dy + 'px, ' + pos.dz + 'px)';
            container.appendChild(bulb);
        });
    }

    function hexToRgb(hex) {
        const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : { r: 94, g: 224, b: 209 };
    }

    function updateLedEffects() {
        const diffEl = document.getElementById('ledDiffuser');
        const bulbs = document.querySelectorAll('.led-bulb-3d');
        if (!sessionState.LEDEnabled) {
            bulbs.forEach(bulb => {
                bulb.style.background = 'rgba(255,255,255,0.06)';
                bulb.style.boxShadow = 'none';
            });
            if (diffEl) {
                diffEl.style.setProperty('--ledc', '255, 255, 255');
                diffEl.style.setProperty('--ledi', '0');
            }
            return;
        }

        const speed = sessionState.LEDPatternSpeed;
        const maxEmission = sessionState.LEDMaximumEmission;
        const color = sessionState.LEDColor;
        const time = Date.now() * 0.001 * speed;
        const rgb = hexToRgb(color);

        bulbs.forEach((bulb, idx) => {
            let intensity = 0.0;
            if (sessionState.LEDPattern === 'chase') {
                const wave = Math.sin(time * 5 + idx * (Math.PI / 6));
                intensity = Math.max(0.1, (wave + 1) * 0.5);
            } else if (sessionState.LEDPattern === 'wave') {
                const wave = Math.sin(time * 4 + idx * 0.5);
                intensity = Math.max(0.1, (wave + 1) * 0.5);
            } else if (sessionState.LEDPattern === 'rainbow') {
                const hue = (idx / 12) * 360 + time * 60;
                const dyn = 'hsl(' + (hue % 360) + ', 90%, 65%)';
                bulb.style.background = dyn;
                bulb.style.boxShadow = '0 0 ' + (10 * maxEmission).toFixed(1) + 'px ' + dyn;
                return;
            }
            const e = intensity * maxEmission;
            bulb.style.background = 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + Math.min(1, e + 0.3).toFixed(3) + ')';
            bulb.style.boxShadow = '0 0 ' + (12 * e).toFixed(1) + 'px rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', 1)';
        });

        if (diffEl) {
            let dc = rgb;
            if (sessionState.LEDPattern === 'rainbow') {
                const hue = (time * 60) % 360;
                dc = hslToRgb(hue, 0.9, 0.65);
            }
            diffEl.style.setProperty('--ledc', dc.r + ', ' + dc.g + ', ' + dc.b);
            const glow = Math.min(1, 0.22 + maxEmission * 0.16 + 0.08 * Math.sin(time * 3));
            diffEl.style.setProperty('--ledi', glow.toFixed(3));
        }
    }

    function hslToRgb(h, s, l) {
        h = ((h % 360) + 360) % 360 / 360;
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        return {
            r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
            g: Math.round(hue2rgb(p, q, h) * 255),
            b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
        };
    }

    // ---------- 5. 물리 프레임 ----------
    let lastTime = performance.now();
    let fpsFrames = 0, fpsWindowStart = performance.now();

    function physicsTick(timestamp) {
        const dt = Math.min(0.03, Math.max(0.001, (timestamp - lastTime) * 0.001));
        lastTime = timestamp;

        // FPS: 0.5초 창의 실제 프레임 수
        fpsFrames++;
        if (timestamp - fpsWindowStart >= 500) {
            const fps = fpsFrames * 1000 / (timestamp - fpsWindowStart);
            const lbl = document.getElementById('lblFPS');
            if (lbl) lbl.innerText = fps.toFixed(1);
            fpsFrames = 0;
            fpsWindowStart = timestamp;
        }

        const travel = sessionState.TravelDistance;
        const spring = sessionState.SpringStrength;
        const damping = sessionState.Damping;
        const mass = sessionState.PressMass;
        const targetY = isPressed ? travel : 0.0;

        const a = (spring * (targetY - y) - damping * v) / mass;
        v += a * dt;
        y += v * dt;
        if (y < 0.0) { y = 0.0; v = 0.0; }
        if (y > travel) { y = travel; v = 0.0; }

        const act = sessionState.ActuationPoint;
        const velocityScale = Math.min(2.5, Math.abs(v) / 10.0);

        if (isPressed) {
            if (y >= act && !hasTriggeredActuation) {
                playSynthesizedSound('actuate', velocityScale);
                hasTriggeredActuation = true;
            }
            if (y >= travel * 0.96 && !hasTriggeredBottomOut) {
                playSynthesizedSound('bottomout', velocityScale * 1.2);
                hasTriggeredBottomOut = true;
            }
        } else {
            if (y <= act && !hasTriggeredRelease) hasTriggeredRelease = true;
            if (y <= travel * 0.05 && (hasTriggeredActuation || hasTriggeredBottomOut)) {
                playSynthesizedSound('release', 0.8);
                resetTriggerFlags();
            }
        }

        // 3D 키캡 변위·압축
        const scaleFactor = sessionState.EnableCompression
            ? 1.0 - (y / travel) * 0.06 * sessionState.BounceVisualMultiplier
            : 1.0;
        const displacementPx = -(y / travel) * 15;
        const keycapBody = document.getElementById('keycapBody');
        if (keycapBody) {
            keycapBody.style.transform = 'translate3d(0, ' + displacementPx.toFixed(2) + 'px, 0) scale3d(1, 1, ' + scaleFactor.toFixed(4) + ')';
        }

        // 틸트: 누른 지점을 컨테이너 중심 기준 [-1..1]로 정규화
        let rotX = -25, rotY = -40;
        if (isPressed && sessionState.EnableTilt) {
            const maxTilt = sessionState.MaximumTiltDegrees;
            rotX += pressNy * maxTilt;
            rotY += -pressNx * maxTilt;
        }
        const keycapRoot = document.getElementById('keycapRoot');
        if (keycapRoot) {
            keycapRoot.style.transform = 'rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg) rotateZ(0deg)';
        }

        const lblDisp = document.getElementById('lblDisplacement');
        const lblVel = document.getElementById('lblVelocity');
        if (lblDisp) lblDisp.innerText = y.toFixed(2) + ' mm';
        if (lblVel) lblVel.innerText = (v / 100).toFixed(2) + ' m/s';

        updateLedEffects();
        requestAnimationFrame(physicsTick);
    }

    function resetTriggerFlags() {
        hasTriggeredActuation = false;
        hasTriggeredBottomOut = false;
        hasTriggeredRelease = false;
    }

    // ---------- 6. 입력 (누름/해제) ----------
    function onKeyPress(clientX, clientY) {
        initAudio();
        isPressed = true;
        resetTriggerFlags();
        const container = document.getElementById('keycapContainer');
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const rx = rect.width || 1, ry = rect.height || 1;
        pressNx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rx) * 2 - 1));
        pressNy = Math.max(-1, Math.min(1, ((clientY - rect.top) / ry) * 2 - 1));
    }
    function onKeyRelease() { isPressed = false; }

    // ---------- 7. 파라미터 UI ----------
    function paintSliderTrack(slider) {
        if (!slider) return;
        const min = parseFloat(slider.min), max = parseFloat(slider.max), val = parseFloat(slider.value);
        const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
        let color = 'var(--color-physics)';
        if (slider.classList.contains('animation-slider')) color = 'var(--color-animation)';
        else if (slider.classList.contains('audio-slider')) color = 'var(--color-audio)';
        else if (slider.classList.contains('led-slider')) color = 'var(--color-led)';
        slider.style.background = 'linear-gradient(to right, ' + color + ' ' + pct.toFixed(1) + '%, rgba(245, 242, 234, 0.06) ' + pct.toFixed(1) + '%)';
    }

    function updateDisplayValue(id, val) {
        const display = document.getElementById('val-' + id);
        if (!display) return;
        if (id === 'TravelDistance' || id === 'ActuationPoint') display.innerText = val.toFixed(1) + ' mm';
        else if (id === 'PressMass') display.innerText = val.toFixed(2) + ' kg';
        else if (id === 'Damping') display.innerText = val.toFixed(1);
        else if (id === 'MaximumTiltDegrees') display.innerText = val.toFixed(1) + '°';
        else if (id === 'BounceVisualMultiplier' || id === 'PitchMinimum' || id === 'LEDPatternSpeed' || id === 'LEDMaximumEmission') display.innerText = val.toFixed(1) + 'x';
        else if (id === 'AudioMasterVolume' || id === 'BottomOutVolume') display.innerText = Math.round(val) + '%';
        else display.innerText = val;
    }

    function updateParam(id, val) {
        const numVal = parseFloat(val);
        // 슬라이더 드래그 제스처의 첫 input 에서만 변경 전 스냅샷 1회 push
        if (!sliderGestureActive) {
            pushUndoSnapshot();
            sliderGestureActive = true;
        }
        sessionState[id] = numVal;
        const slider = document.getElementById(id);
        paintSliderTrack(slider);
        updateDisplayValue(id, numVal);
        if (id === 'LEDMaximumEmission' || id === 'LEDPatternSpeed') updateLedEffects();
    }

    function updateToggle(id, isChecked) {
        pushUndoSnapshot();
        sessionState[id] = isChecked;
        if (id === 'LEDEnabled') updateLedEffects();
        if (id === 'AudioEnabled' && isChecked) initAudio();
    }

    function setLedColor(color, element) {
        if (sessionState.LEDColor === color) return;
        pushUndoSnapshot();
        sessionState.LEDColor = color;
        document.querySelectorAll('.color-option').forEach(opt => {
            opt.classList.toggle('active', (opt.getAttribute('data-color') || '').toUpperCase() === color.toUpperCase());
        });
    }

    function setLedPattern(pattern) {
        if (sessionState.LEDPattern === pattern) return;
        pushUndoSnapshot();
        sessionState.LEDPattern = pattern;
        document.querySelectorAll('.led-pattern-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-pattern') === pattern);
        });
    }

    // ---------- 8. Undo / Redo (변경 전 스냅샷) · Baseline ----------
    function pushUndoSnapshot() {
        undoStack.push(JSON.stringify(sessionState));
        if (undoStack.length > MAX_UNDO_LIMIT) undoStack.shift();
        redoStack = [];
        updateHistoryButtons();
    }

    function undo() {
        if (undoStack.length === 0) return;
        redoStack.push(JSON.stringify(sessionState));
        sessionState = JSON.parse(undoStack.pop());
        sliderGestureActive = false;
        applyStateToUI();
        updateHistoryButtons();
    }

    function redo() {
        if (redoStack.length === 0) return;
        undoStack.push(JSON.stringify(sessionState));
        sessionState = JSON.parse(redoStack.pop());
        sliderGestureActive = false;
        applyStateToUI();
        updateHistoryButtons();
    }
    global.undo = undo;
    global.redo = redo;

    function updateHistoryButtons() {
        const u = document.getElementById('btnUndo');
        const r = document.getElementById('btnRedo');
        if (u) u.disabled = undoStack.length === 0;
        if (r) r.disabled = redoStack.length === 0;
    }

    let comparisonBackup = null;
    function compareBaseline(showBaseline) {
        const btn = document.getElementById('btnCompare');
        if (showBaseline) {
            if (comparisonBackup !== null) return;
            comparisonBackup = JSON.stringify(sessionState);
            sessionState = Object.assign({}, BASELINE_STATE);
            applyStateToUI();
            if (btn) btn.classList.add('active');
        } else {
            if (comparisonBackup !== null) {
                sessionState = JSON.parse(comparisonBackup);
                comparisonBackup = null;
                applyStateToUI();
            }
            if (btn) btn.classList.remove('active');
        }
    }

    function applyStateToUI() {
        // 슬라이더
        document.querySelectorAll('input[type="range"][data-param]').forEach(input => {
            const key = input.id;
            if (sessionState[key] === undefined) return;
            input.value = sessionState[key];
            paintSliderTrack(input);
            updateDisplayValue(key, sessionState[key]);
        });
        // 토글
        document.querySelectorAll('input[type="checkbox"][data-toggle]').forEach(input => {
            const key = input.id;
            if (sessionState[key] === undefined) return;
            input.checked = !!sessionState[key];
        });
        // LED 색상 (data-color 비교)
        document.querySelectorAll('.color-option').forEach(opt => {
            const c = (opt.getAttribute('data-color') || '').toUpperCase();
            opt.classList.toggle('active', c === String(sessionState.LEDColor).toUpperCase());
        });
        // LED 패턴
        document.querySelectorAll('.led-pattern-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-pattern') === sessionState.LEDPattern);
        });
        updateLedEffects();
    }

    // ---------- 9. 꾸미기 → 실험실 키캡 연결 ----------
    function applyBodyColors(baseColor) {
        const T = global.KeycapTexture;
        if (!T) return;
        const body = document.getElementById('keycapBody');
        if (!body) return;
        const face = (sel) => body.querySelector(sel);
        const shade = (m, s) => T.shadeColor(baseColor, m, s || 0);
        const set = (el, css) => { if (el) el.style.background = css; };
        set(face('.face-front'), 'linear-gradient(180deg, ' + shade(0.97) + ' 0%, ' + shade(0.82) + ' 100%)');
        set(face('.face-right'), 'linear-gradient(180deg, ' + shade(0.88) + ' 0%, ' + shade(0.72) + ' 100%)');
        set(face('.face-left'), 'linear-gradient(180deg, ' + shade(0.78) + ' 0%, ' + shade(0.62) + ' 100%)');
        set(face('.face-back'), 'linear-gradient(180deg, ' + shade(0.66) + ' 0%, ' + shade(0.52) + ' 100%)');
        set(face('.face-bottom'), shade(0.48));
        const top = document.getElementById('keycapTopFace');
        if (top) top.style.background = shade(0.86);
        const root = document.getElementById('keycapRoot');
        if (root) root.style.setProperty('--kc', baseColor);
    }

    function setKeycap(canvas, baseColor) {
        const topCanvas = document.getElementById('keycapTopCanvas');
        if (topCanvas && canvas) {
            const tctx = topCanvas.getContext('2d');
            tctx.clearRect(0, 0, topCanvas.width, topCanvas.height);
            tctx.drawImage(canvas, 0, 0, topCanvas.width, topCanvas.height);
        }
        if (baseColor) applyBodyColors(baseColor);
    }

    global.KeycapLab = {
        setKeycap: setKeycap,
        applyBodyColors: applyBodyColors,
        playSound: playSynthesizedSound,
        initAudio: initAudio
    };

    // ---------- 10. 초기화 ----------
    function bindLabControls() {
        // 슬라이더
        document.querySelectorAll('input[type="range"][data-param]').forEach(input => {
            input.addEventListener('input', () => updateParam(input.id, input.value));
            input.addEventListener('change', () => { sliderGestureActive = false; });
        });
        // 토글
        document.querySelectorAll('input[type="checkbox"][data-toggle]').forEach(input => {
            input.addEventListener('change', () => updateToggle(input.id, input.checked));
        });
        // 스위치 프리셋
        document.querySelectorAll('.switch-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => applyPreset(btn.getAttribute('data-preset')));
        });
        // LED 패턴
        document.querySelectorAll('.led-pattern-btn').forEach(btn => {
            btn.addEventListener('click', () => setLedPattern(btn.getAttribute('data-pattern')));
        });
        // LED 색
        document.querySelectorAll('.color-option').forEach(opt => {
            opt.addEventListener('click', () => setLedColor(opt.getAttribute('data-color'), opt));
        });
        // Undo / Redo / baseline
        const bu = document.getElementById('btnUndo');
        const br = document.getElementById('btnRedo');
        const bc = document.getElementById('btnCompare');
        if (bu) bu.addEventListener('click', undo);
        if (br) br.addEventListener('click', redo);
        if (bc) {
            bc.addEventListener('pointerdown', (e) => { e.preventDefault(); compareBaseline(true); });
            bc.addEventListener('pointerup', () => compareBaseline(false));
            bc.addEventListener('pointerleave', () => compareBaseline(false));
            bc.addEventListener('pointercancel', () => compareBaseline(false));
        }
        // 3D 키캡 누름 (pointer events: 터치/마우스 공용)
        const container = document.getElementById('keycapContainer');
        if (container) {
            container.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                onKeyPress(e.clientX, e.clientY);
            });
            container.addEventListener('pointerup', onKeyRelease);
            container.addEventListener('pointercancel', onKeyRelease);
            container.addEventListener('pointerleave', onKeyRelease);
        }
        // 스페이스바: 컨테이너 중심 좌표로 누름
        window.addEventListener('keydown', (e) => {
            if (e.code !== 'Space') return;
            const tag = (e.target && e.target.tagName) || '';
            if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'SELECT' || tag === 'TEXTAREA') return;
            e.preventDefault();
            if (!isPressed && container) {
                const rect = container.getBoundingClientRect();
                onKeyPress(rect.left + rect.width / 2, rect.top + rect.height / 2);
            }
        });
        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space') onKeyRelease();
        });
    }

    function init() {
        if (global.KC_I18N) global.KC_I18N.init();
        buildLedBulbs();
        bindLabControls();
        applyStateToUI();
        updateHistoryButtons();
        requestAnimationFrame(physicsTick);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window);
