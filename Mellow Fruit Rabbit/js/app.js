/**
 * Mellow Fruit Rabbit - Stable Coloring Engine v3.8.4
 * [STATUS: MOBILE UI TIGHTENED]
 */
class ColoringApp {
    constructor() {
        window.game = this;
        this.canvas = document.getElementById('paint-canvas');
        this.ctx = this.canvas ? this.canvas.getContext('2d', { willReadFrequently: true }) : null;

        this.bgCanvas = document.createElement('canvas');
        this.bgCtx = this.bgCanvas.getContext('2d', { willReadFrequently: true });

        this.currentColor = '#FF0000';
        this.currentTool = 'pencil';
        this.brushSize = 25;
        this.brushOpacity = 1.0;
        this.grainStrength = 0.5;
        this.specialSetting = 0.5;
        this.isDrawing = false;
        this.lineMask = null;
        this.currentStage = null;
        this.activePointers = new Map();
        this.drawingPointerId = null; // Specifically track which pointer is drawing

        // New Zoom & Pan State
        this.zoomScale = 1;
        this.zoomPos = { x: 0, y: 0 };
        this.pinchStartDist = 0;
        this.pinchStartScale = 1;
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        this.panOffset = { x: 0, y: 0 };

        // Multi-Layer & History State
        this.layers = [];
        this.activeLayerIndex = 0;
        this.undoStack = [];
        this.redoStack = [];
        this.maxUndoStack = 40;
        this.isHydrating = false;
        this.watercolorDryDuration = 2000;
        this.watercolorDryTimer = null;

        // Grain & Height Map Engine
        this.paperHeightMap = this.createPaperHeightMap(512);

        // Custom Picker State
        this.pickerHue = 0;
        this.pickerSat = 100;
        this.pickerVal = 100;
        this.renderingDpr = 1.0;
        this.recentColors = [
            '#FF0000', '#FFFF00', '#00FF00', '#0000FF', '#FFFFFF', '#000000'
        ];
        this.paperTypes = ['plain', 'canvas', 'rough', 'emboss', 'emboss2', 'emboss3', 'recycled', 'recycled2', 'parchment', 'linen', 'wood1', 'wood2', 'wood3', 'rice', 'marble', 'marble2', 'postcard', 'blackboard', 'beige'];

        // Fix for mobile viewport height (prevents footer clipping)
        const setVh = () => {
            let vh = (window.visualViewport ? window.visualViewport.height : (window.visualViewport ? window.visualViewport.height : window.innerHeight)) * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        };
        setVh();
        window.addEventListener('resize', setVh);

        this.stages = [
            { id: 1, name: "Funny Rabbit", bg: "f1.png" },
            { id: 2, name: "Avocado Garden", bg: "f2.png" },
            { id: 3, name: "Tropical Mango", bg: "f3.png" },
            { id: 4, name: "Cool Coconut", bg: "f4.png" },
            { id: 5, name: "Prickly Durian", bg: "f5.png" },
            { id: 6, name: "Zesty Orange", bg: "f6.png" },
            { id: 7, name: "Fresh Pineapple", bg: "f7.png" },
            { id: 8, name: "Starfruit", bg: "f8.png" },
            { id: 9, name: "Kiwi", bg: "f9.png" },
            { id: 10, name: "Lemon", bg: "f10.png" },
            { id: 11, name: "Melon", bg: "f11.png" },
            { id: 12, name: "Sweet Berry", bg: "f12.png" },
            { id: 13, name: "Grape Valley", bg: "f13.png" },
            { id: 14, name: "Forest Hunt", bg: "f14.png" }
        ];

        // Fill up to 20 stages with premium placeholders
        for (let i = 15; i <= 20; i++) {
            this.stages.push({ id: i, name: `Art Stage ${i}`, bg: "placeholder" });
        }

        this.init();
    }

    preloadImages(urls) {
        const promises = urls.map(url => {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = resolve;
                img.onerror = resolve;
                img.src = url;
            });
        });
        return Promise.all(promises);
    }

    init() {
        // 1. Setup UI Components first (Pre-init DOM items)
        this.setupEventListeners();
        this.setupPalette();
        this.renderGallery();
        this.updateSpecialLabel();
        this.setupDraggableFooter();

        // Initialize with default layer if on editor screen or when stage is loaded
        if (!this.layers || this.layers.length === 0) {
            this.addLayer("레이어 1", true);
        }

        // 2. Resolve initial screen - Handled by setupEventListeners for pointer compatibility

        this.showScreen('start-screen');

        const paper = localStorage.getItem('mellow-paper') || 'plain';
        this.setPaperType(paper);
    }

    pause() {
        this.isDrawing = false;
        // Stop any active simulations/timers if needed
    }

    resume() {
        // Resume if needed
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
        }
    }

    setupPalette() {
        const container = document.getElementById('palette-list');
        if (!container) return;
        container.innerHTML = '';

        // Standard palette starts with 15 + new ones
        // Phablet optimized: limit to exactly 6 swatches
        this.recentColors.slice(0, 6).forEach(c => {
            const swatch = document.createElement('div');
            swatch.className = 'swatch' + (c.toLowerCase() === this.currentColor.toLowerCase() ? ' active' : '');

            // Single source of truth for color
            swatch.dataset.color = c;

            // Set color in two ways for maximum CSS coverage
            swatch.style.backgroundColor = c;
            swatch.style.setProperty('--swatch-color', c);

            swatch.onpointerdown = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.updatePickerUI(c, false);
            };
            container.appendChild(swatch);
        });
    }

    openColorDialog() {
        const modal = document.getElementById('custom-picker-modal');
        if (!modal) return;

        // Sync state from current color
        const hex = this.currentColor;
        const hsv = this.hexToHsv(hex);
        this.pickerHue = hsv.h;
        this.pickerSat = hsv.s;
        this.pickerVal = hsv.v;

        // Update UI
        const hueSlider = document.getElementById('hue-slider');
        if (hueSlider) hueSlider.value = this.pickerHue;

        modal.classList.remove('hidden');

        // Render after a small delay to ensure visibility for dimensions
        setTimeout(() => this.renderSVCanvas(), 10);
    }

    renderSVCanvas() {
        const canvas = document.getElementById('sv-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        // Ensure accurate rendering dimensions
        const w = canvas.width = canvas.clientWidth;
        const h = canvas.height = canvas.clientHeight;
        if (w === 0 || h === 0) return;

        ctx.clearRect(0, 0, w, h);

        // 1. Base Hue Color
        ctx.fillStyle = `hsl(${this.pickerHue}, 100%, 50%)`;
        ctx.fillRect(0, 0, w, h);

        // 2. Saturation Gradient (White to Transparent)
        const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
        whiteGrad.addColorStop(0, '#FFFFFF');
        whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = whiteGrad;
        ctx.fillRect(0, 0, w, h);

        // 3. Value/Brightness Gradient (Transparent to Black)
        const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
        blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
        blackGrad.addColorStop(1, '#000000');
        ctx.fillStyle = blackGrad;
        ctx.fillRect(0, 0, w, h);

        // 4. Update Cursor Position
        const cursor = document.getElementById('sv-cursor');
        if (cursor) {
            cursor.style.left = `${this.pickerSat}%`;
            cursor.style.top = `${100 - this.pickerVal}%`;
        }

        this.updatePickerPreview();
    }

    updatePickerPreview() {
        const hex = this.hsvToHex(this.pickerHue, this.pickerSat, this.pickerVal);
        const preview = document.getElementById('final-color-preview');
        const label = document.getElementById('hex-label');
        if (preview) preview.style.backgroundColor = hex;
        if (label) label.innerText = hex.toUpperCase();
        this.tempPickerColor = hex;
    }

    hexToHsv(hex) {
        let r = parseInt(hex.slice(1, 3), 16) / 255;
        let g = parseInt(hex.slice(3, 5), 16) / 255;
        let b = parseInt(hex.slice(5, 7), 16) / 255;
        let max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, v = max;
        let d = max - min;
        s = max === 0 ? 0 : d / max;
        if (max === min) h = 0;
        else {
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        return { h: h * 360, s: s * 100, v: v * 100 };
    }

    hsvToHex(h, s, v) {
        s /= 100; v /= 100;
        let i = Math.floor(h / 60) % 6;
        let f = h / 60 - i;
        let p = v * (1 - s);
        let q = v * (1 - f * s);
        let t = v * (1 - (1 - f) * s);
        let r, g, b;
        switch (i) {
            case 0: r = v; g = t; b = p; break;
            case 1: r = q; g = v; b = p; break;
            case 2: r = p; g = v; b = t; break;
            case 3: r = p; g = q; b = v; break;
            case 4: r = t; g = p; b = v; break;
            case 5: r = v; g = p; b = q; break;
        }
        const toHex = x => Math.round(x * 255).toString(16).padStart(2, '0');
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    updatePickerUI(hex, addToRecent = true) {
        if (!hex) return;
        let cleanHex = hex.trim();

        if (cleanHex.startsWith('rgb')) {
            cleanHex = this.rgbToHex(cleanHex);
        }

        if (!cleanHex.startsWith('#')) cleanHex = '#ff5e5e';
        if (cleanHex.length === 4) {
            cleanHex = '#' + cleanHex[1] + cleanHex[1] + cleanHex[2] + cleanHex[2] + cleanHex[3] + cleanHex[3];
        }
        cleanHex = cleanHex.substring(0, 7).toLowerCase();

        this.currentColor = cleanHex;

        if (addToRecent) {
            this.recentColors = this.recentColors.filter(c => c.toLowerCase() !== cleanHex);
            this.recentColors.unshift(cleanHex);
            if (this.recentColors.length > 6) this.recentColors.pop();
            this.setupPalette();
        }

        const native = document.getElementById('native-picker');
        if (native) native.value = cleanHex;

        const wheel = document.getElementById('color-wheel-btn');
        if (wheel) wheel.style.setProperty('--current-color', cleanHex);

        document.querySelectorAll('.swatch').forEach(s => {
            // Read from data attribute for 100% reliability on mobile
            const swatchColor = (s.dataset.color || '').toLowerCase();
            s.classList.toggle('active', swatchColor === cleanHex);
        });
    }

    rgbToHex(rgb) {
        if (!rgb) return '#ff5e5e';
        if (rgb.startsWith('#')) return rgb;
        const result = rgb.match(/\d+/g);
        if (!result || result.length < 3) return '#ff5e5e';
        const hex = (x) => ("0" + parseInt(x).toString(16)).slice(-2);
        return "#" + hex(result[0]) + hex(result[1]) + hex(result[2]);
    }

    hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    }

    setupEventListeners() {
        // App Core
        /** 
         * [INTERACTION ENGINE - COMPATIBILITY FIX]
         * protectBtn: Robustly suppresses browser default behaviors for ALL input types (Finger, Pen, Mouse).
         * Prevents the "html site" popup by killing context menus, selection, and event bubbling.
         */
        const protectBtn = (btn, callback) => {
            if (!btn) return;
            const handler = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                }
                if (callback) callback(e);
                return false;
            };

            // Global suppression for the button element
            btn.oncontextmenu = (e) => { e.preventDefault(); e.stopImmediatePropagation(); return false; };
            btn.onpointerdown = handler;
            btn.onpointerup = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
            btn.onclick = handler;
            btn.ontouchstart = (e) => { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };

            // CSS layer of protection
            btn.style.userSelect = 'none';
            btn.style.webkitUserSelect = 'none';
            btn.style.touchAction = 'none';

            // Prevent child elements from stealing the click
            const children = btn.querySelectorAll('*');
            children.forEach(c => {
                c.style.pointerEvents = 'none';
                c.style.userSelect = 'none';
            });
        };
        /* END INTERACTION ENGINE */

        // start screen
        protectBtn(document.getElementById('btn-start'), () => {
            if (window.FullScreenManager) window.FullScreenManager.toggle();
            this.login('친구', '');
        });
        document.querySelectorAll('.ranking-btn').forEach(btn => protectBtn(btn, () => alert("랭킹 시스템 준비 중입니다.")));
        
        // Photo Zone Binding
        document.querySelectorAll('.photo-btn').forEach(btn => {
            protectBtn(btn, () => { if(window.photoZone) window.photoZone.open(); });
        });

        document.getElementById('delete-data-btn')?.addEventListener('click', () => {
            if (confirm("모든 색칠공부 데이터와 개인정보 삭제를 요청하시겠습니까?")) {
                localStorage.clear();
                alert("데이터가 삭제되었습니다.");
                location.reload();
            }
        });

        // Header Icons - Gallery
        protectBtn(document.getElementById('btn-logout'), () => {
            localStorage.removeItem('mellow-user');
            this.showScreen('start-screen');
        });

        const galleryBack = document.getElementById('btn-back-gallery');
        protectBtn(galleryBack, () => this.showScreen('gallery-screen'));

        // Save
        const saveTrigger = () => this.saveToImage();
        protectBtn(document.getElementById('btn-save'), saveTrigger);
        protectBtn(document.getElementById('btn-save-gallery'), saveTrigger);

        const btnReset = document.getElementById('btn-reset');
        if (btnReset) btnReset.onclick = () => {
            if (confirm('그림을 처음부터 다시 그리시겠습니까?')) {
                this.saveUndoState(); // Allow undoing a reset
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            }
        };

        // Undo
        const undoTrigger = () => this.undo();
        protectBtn(document.getElementById('btn-undo'), undoTrigger);
        protectBtn(document.getElementById('btn-undo-gallery'), undoTrigger);

        // Redo
        protectBtn(document.getElementById('btn-redo'), () => this.redo());

        // Layers
        const popupLayer = document.getElementById('layer-popup');
        protectBtn(document.getElementById('btn-layers'), () => {
            this.renderLayerList();
            popupLayer.classList.remove('hidden');
        });

        protectBtn(document.getElementById('btn-close-layer'), () => popupLayer.classList.add('hidden'));
        protectBtn(document.getElementById('btn-add-layer'), () => this.addLayer(`레이어 ${this.layers.length + 1}`));
        protectBtn(document.getElementById('btn-save-project'), () => this.saveProject());

        const inputLoadProject = document.getElementById('input-load-project');
        if (inputLoadProject) inputLoadProject.onchange = (e) => this.loadProject(e);

        // Editor Tools - ENHANCED FOR PENCIL/STYLUS
        document.querySelectorAll('.tool-btn').forEach(btn => {
            protectBtn(btn, (e) => {
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentTool = btn.dataset.tool;
                this.updateSpecialLabel();

                if (this.currentTool === 'magic') {
                    if (!localStorage.getItem('mellow-magic-hint')) {
                        const modal = document.getElementById('magic-hint-modal');
                        if (modal) modal.classList.remove('hidden');
                    }
                    if (!this.lineMask) {
                        const img = document.getElementById('template-img');
                        if (img) this.refreshLineMask(img);
                    }
                }
            });
        });

        protectBtn(document.getElementById('btn-close-magic-hint'), () => {
            const modal = document.getElementById('magic-hint-modal');
            if (modal) modal.classList.add('hidden');
            localStorage.setItem('mellow-magic-hint', 'seen');
        });

        // Helper to prevent slider track jump - Only allow dragging via thumb
        const protectSlider = (input, updateFn) => {
            if (!input) return;

            let isDraggingThumb = false;

            // Pointer Down: Check if we hit the thumb area
            input.onpointerdown = (e) => {
                const rect = input.getBoundingClientRect();
                const min = parseFloat(input.min || 0);
                const max = parseFloat(input.max || 100);
                const val = parseFloat(input.value);
                const percent = (val - min) / (max - min);

                // Calculate current thumb position in screen pixels (approx)
                const thumbX = percent * rect.width + rect.left;

                // If click is far from thumb (e.g. > 40px), ignore to prevent jump
                if (Math.abs(e.clientX - thumbX) > 40) {
                    e.preventDefault();
                    isDraggingThumb = false;
                    return;
                }
                isDraggingThumb = true;
                input.setPointerCapture(e.pointerId);
            };

            // Pointer Move: Manual update for iPad/Tablet sensitivity
            input.onpointermove = (e) => {
                if (!isDraggingThumb) return;

                const rect = input.getBoundingClientRect();
                const min = parseFloat(input.min || 0);
                const max = parseFloat(input.max || 100);

                let percent = (e.clientX - rect.left) / rect.width;
                percent = Math.max(0, Math.min(1, percent));

                const newValue = Math.round(min + (max - min) * percent);
                input.value = newValue;
                updateFn(newValue);
            };

            input.onpointerup = (e) => {
                isDraggingThumb = false;
                if (input.hasPointerCapture(e.pointerId)) {
                    input.releasePointerCapture(e.pointerId);
                }
            };
        };

        const sizeSlider = document.getElementById('size-slider');
        protectSlider(sizeSlider, (val) => this.brushSize = parseInt(val));

        const opacitySlider = document.getElementById('opacity-slider');
        protectSlider(opacitySlider, (val) => this.brushOpacity = parseInt(val) / 100);

        const grainSlider = document.getElementById('grain-slider');
        protectSlider(grainSlider, (val) => this.grainStrength = parseInt(val) / 100);

        const specialSlider = document.getElementById('special-slider');
        protectSlider(specialSlider, (val) => this.specialSetting = parseInt(val) / 100);

        // Zoom
        const zoomAtCenter = (delta) => {
            const oldScale = this.zoomScale;
            this.zoomScale = Math.max(1, Math.min(this.zoomScale + delta, 5));
            const scaleChange = this.zoomScale / oldScale;

            // Pivot around the VISUAL CENTER of the editor area
            const editor = document.getElementById('editor-area');
            const rect = editor ? editor.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: (window.visualViewport ? window.visualViewport.height : window.innerHeight) };

            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;

            this.panOffset.x = cx - (cx - this.panOffset.x) * scaleChange;
            this.panOffset.y = cy - (cy - this.panOffset.y) * scaleChange;
            this.updateTransform();
        };

        protectBtn(document.getElementById('btn-zoom-in'), () => zoomAtCenter(0.5));
        protectBtn(document.getElementById('btn-zoom-in-gallery'), () => zoomAtCenter(0.5));
        protectBtn(document.getElementById('btn-zoom-out'), () => zoomAtCenter(-0.5));
        protectBtn(document.getElementById('btn-zoom-out-gallery'), () => zoomAtCenter(-0.5));

        const wheel = document.getElementById('color-wheel-btn');
        if (wheel) {
            // Switch to pointerdown for instant picker open on iPad Pencil
            wheel.onpointerdown = (e) => {
                e.preventDefault();
                const rect = wheel.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;
                const dx = e.clientX - cx;
                const dy = e.clientY - cy;
                const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                const hue = (angle + 90 + 360) % 360;

                const hex = this.hslToHex(hue, 100, 50);
                this.updatePickerUI(hex, true);
                this.openColorDialog();
            };
        }

        // --- Custom Picker Listeners ---
        const hueSlider = document.getElementById('hue-slider');
        if (hueSlider) {
            hueSlider.oninput = () => {
                this.pickerHue = hueSlider.value;
                this.renderSVCanvas();
                this.updatePickerPreview();
            };
        }

        const svCanvas = document.getElementById('sv-canvas');
        if (svCanvas) {
            const handleSV = (e) => {
                const rect = svCanvas.getBoundingClientRect();
                const clientX = e.clientX || (e.touches && e.touches[0].clientX);
                const clientY = e.clientY || (e.touches && e.touches[0].clientY);
                let x = (clientX - rect.left) / rect.width;
                let y = (clientY - rect.top) / rect.height;
                x = Math.max(0, Math.min(1, x));
                y = Math.max(0, Math.min(1, y));
                this.pickerSat = x * 100;
                this.pickerVal = (1 - y) * 100;
                this.renderSVCanvas();
                this.updatePickerPreview();
            };
            svCanvas.onpointerdown = (e) => {
                svCanvas.setPointerCapture(e.pointerId);
                handleSV(e);
                svCanvas.onpointermove = handleSV;
            };
            svCanvas.onpointerup = () => svCanvas.onpointermove = null;
        }

        const btnApply = document.getElementById('btn-apply-color');
        if (btnApply) {
            btnApply.onclick = () => {
                this.updatePickerUI(this.tempPickerColor);
                document.getElementById('custom-picker-modal').classList.add('hidden');
            };
        }

        const btnClosePicker = document.getElementById('btn-close-picker');
        if (btnClosePicker) {
            btnClosePicker.onclick = () => {
                document.getElementById('custom-picker-modal').classList.add('hidden');
            };
        }

        // Paper Modal
        const popupPaper = document.getElementById('paper-popup');
        const openPaper = () => popupPaper.classList.remove('hidden');
        protectBtn(document.getElementById('btn-open-paper'), openPaper);
        protectBtn(document.getElementById('btn-open-paper-gallery'), openPaper);
        protectBtn(document.getElementById('btn-close-paper'), () => popupPaper.classList.add('hidden'));

        // Settings Modal
        const popupSettings = document.getElementById('settings-overlay');
        const openSettings = () => popupSettings.classList.remove('hidden');
        protectBtn(document.getElementById('btn-settings-coloring'), openSettings);
        protectBtn(document.getElementById('btn-settings-gallery'), openSettings);
        protectBtn(document.getElementById('btn-close-settings'), () => popupSettings.classList.add('hidden'));

        // New Settings Listeners (Toggle Buttons)
        const toggleSound = document.getElementById('toggle-sound');
        if (toggleSound) toggleSound.onclick = () => {
            toggleSound.classList.toggle('active');
            toggleSound.innerText = toggleSound.classList.contains('active') ? 'Sound: ON' : 'Sound: OFF';
        };

        const toggleVibrate = document.getElementById('toggle-vibrate');
        if (toggleVibrate) toggleVibrate.onclick = () => {
            toggleVibrate.classList.toggle('active');
            toggleVibrate.innerText = toggleVibrate.classList.contains('active') ? 'Vibration: ON' : 'Vibration: OFF';
        };

        // Policy Links (Synced with Fruit Rabbit Puzzle)
        protectBtn(document.getElementById('btn-terms'), () => this.showPolicy('terms'));
        protectBtn(document.getElementById('btn-privacy'), () => this.showPolicy('privacy'));
        protectBtn(document.getElementById('back-to-settings'), () => {
            document.getElementById('policy-content').classList.add('hidden');
        });

        document.querySelectorAll('.paper-opt').forEach(opt => {
            opt.onclick = () => this.setPaperType(opt.dataset.paper);
        });

        // Drawing - Use paper container for robust hits on all layers
        const paper = document.getElementById('paper-layer');
        if (paper) {
            paper.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
        }

        window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
        window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
        window.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
        window.addEventListener('resize', () => this.resizeCanvas());

        // Redirect old login/start calls
        const oldStartBtn = document.getElementById('start-btn');
        if (oldStartBtn) oldStartBtn.onclick = () => this.login('친구', '');
    }

    showPolicy(type) {
        const title = document.getElementById('policy-title');
        const text = document.getElementById('policy-text');
        const content = document.getElementById('policy-content');

        // Default to Korean if not otherwise specified
        const isKo = (document.documentElement.lang === 'ko');

        if (type === 'terms') {
            title.innerText = isKo ? '이용 약관 (Terms of Service)' : "Terms of Service";
            text.innerHTML = isKo ? `
                <div class="policy-section">
                    <h4>제 1 조 (목적)</h4>
                    <p>본 약관은 '멜로우 과일토끼 컬러링'(이하 '앱')의 이용과 관련하여 회사와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.</p>
                    <h4>제 2 조 (용어의 정의)</h4>
                    <p>1. '서비스'란 이용자가 모바일 기기를 통해 이용할 수 있는 컬러링 게임 및 부가 서비스를 의미합니다.</p>
                    <p>2. '이용자'란 본 약관에 따라 서비스를 이용하는 사용자를 의미합니다.</p>
                    <h4>제 3 조 (데이터 저장)</h4>
                    <p>본 앱은 게스트 로그인을 지원하며, 사용자가 작성한 그림 데이터는 이용자의 기기 로컬 저장소(Local Storage)에 저장됩니다. 기기 변경이나 앱 삭제 시 데이터가 소실될 수 있습니다.</p>
                    <h4>제 4 조 (이용자의 의무)</h4>
                    <p>이용자는 관련 법령과 본 약관의 규정 및 서비스 이용 안내를 준수해야 하며, 앱의 데이터 조작이나 비정상적인 이용을 해서는 안 됩니다.</p>
                    <h4>제 5 조 (면책 조항)</h4>
                    <p>회사는 천재지변, 기기 오류, 통신 장애 등으로 인한 서비스 중단에 대해 책임을 지지 않습니다.</p>
                </div>
            ` : `
                <div class="policy-section">
                    <h4>1. Purpose</h4>
                    <p>These terms define the relationship between the Service and the User regarding the use of 'Mellow Fruit Rabbit Coloring'.</p>
                    <h4>2. Service Usage</h4>
                    <p>Users can enjoy coloring various stages and saving their art using the guest login system.</p>
                    <h4>3. Data Integrity</h4>
                    <p>Your artwork and progress are saved locally on your device. Clearing browser cache or deleting the app may result in loss of your heart-made art.</p>
                    <h4>4. Prohibited Conduct</h4>
                    <p>Users shall not attempt to hack, modify, or manipulate app data or interfere with the service structure.</p>
                    <h4>5. Limitation of Liability</h4>
                    <p>The developer is not responsible for data loss due to device hardware failure or accidental deletion by the user.</p>
                </div>
            `;
        } else {
            title.innerText = isKo ? '개인정보 처리방침 (Privacy Policy)' : "Privacy Policy";
            text.innerHTML = isKo ? `
                <div class="policy-section">
                    <h4>1. 수집하는 개인정보 항목</h4>
                    <p>당사는 서비스 제공을 위해 최소한의 정보를 수집합니다: 닉네임(로컬 식별용).</p>
                    <h4>2. 개인정보의 이용 목적</h4>
                    <p>수집된 정보는 앱 내 사용자 경험 개인화 및 고객 문의 대응을 위해서만 사용됩니다. 외부 서버로 전송되지 않습니다.</p>
                    <h4>3. 정보의 보관 및 파기</h4>
                    <p>개인정보는 이용자의 기기에만 저장되며, 앱 삭제 시 함께 파기됩니다.</p>
                    <h4>4. 아동의 개인정보 보호</h4>
                    <p>당사는 만 13세 미만 아동의 개인정보를 고의로 수집하거나 외부로 전송하지 않습니다. 아동의 안전한 이용을 지향합니다.</p>
                    <h4>5. 제3자 제공</h4>
                    <p>당사는 어떠한 경우에도 사용자의 개인정보를 제3자에게 판매하거나 마케팅 목적으로 제공하지 않습니다.</p>
                    <h4>6. 문의처</h4>
                    <p>개인정보 관련 문의: crzone@kakao.com</p>
                </div>
            ` : `
                <div class="policy-section">
                    <h4>1. Information We Collect</h4>
                    <p>We collect minimal information required for local personalization: Your chosen Nickname. No personal identifiers are transmitted.</p>
                    <h4>2. Use of Information</h4>
                    <p>Collected data is used solely within your device to manage your gallery and personalization.</p>
                    <h4>3. Data Security</h4>
                    <p>We implement standard security measures. However, as data is stored locally, its security depends on your device's safety.</p>
                    <h4>4. Children's Privacy</h4>
                    <p>Our app is safe for children. We do not knowingly collect or transmit personal data from children under 13.</p>
                    <h4>5. Third-Party Sharing</h4>
                    <p>We do not sell or share your information with third parties. Your art stays your art.</p>
                    <h4>6. Contact Us</h4>
                    <p>For privacy concerns: crzone@kakao.com</p>
                </div>
            `;
        }
        content.classList.remove('hidden');
    }

    login(name, phone = '') {
        localStorage.setItem('mellow-user', JSON.stringify({ name, phone }));
        const display = document.getElementById('user-display');
        if (display) display.innerText = name;
        this.showScreen('gallery-screen');
    }

    setPaperType(type) {
        this.currentPaper = type;
        const editor = document.getElementById('editor-area');
        if (editor) {
            editor.className = 'editor-container ' + type;
        }
        document.querySelectorAll('.paper-opt').forEach(o => {
            o.classList.toggle('active', o.dataset.paper === type);
        });
        localStorage.setItem('mellow-paper', type);
    }

    renderGallery() {
        const grid = document.getElementById('gallery-grid');
        if (!grid) return;
        grid.innerHTML = '';
        this.stages.forEach(s => {
            const card = document.createElement('div');
            card.className = 'stage-card';

            // Premium Placeholder Logic for 20 stages
            const isPlaceholder = s.bg === 'placeholder';
            // Use ORIGINAL assets for gallery to avoid loading mismatches
            const imgSrc = isPlaceholder ? 'assets/mellow_fruitrabbit_logo2.png' : 'assets/' + s.bg;
            const imgClass = isPlaceholder ? 'placeholder-img' : '';

            card.innerHTML = `
                <div class="stage-img-box">
                    <img src="${imgSrc}" class="${imgClass}" alt="" onerror="this.src='assets/coloring_sample_01.png'">
                </div>
            `;
            card.onclick = () => {
                this.showScreen('coloring-screen');
                // Ensure browser layout is ready before image processing
                setTimeout(() => this.startStage(s, true), 30);
            };
            grid.appendChild(card);
        });
    }

    async startStage(stage, isNew = false) {
        if (!stage) return;
        this.currentStage = stage;

        const lineBox = document.getElementById('line-layer');
        if (!lineBox) return;

        // Ensure editor screen is visible so dimensions are valid
        this.showScreen('coloring-screen');

        let img = document.getElementById('template-img');
        if (!img) {
            img = document.createElement('img');
            img.id = 'template-img';
            lineBox.appendChild(img);
        }

        // Use absolute path for reliability
        img.src = `assets/${stage.bg}`;

        await new Promise(resolve => {
            img.onload = () => {
                this.resizeCanvas(isNew);

                if (isNew) {
                    this.layers = [];
                    this.addLayer("레이어 1", true);
                    this.undoStack = [];
                    this.redoStack = [];
                    this.lineMask = null;
                }

                if (this.currentTool === 'magic') {
                    this.refreshLineMask(img);
                }
                resolve();
            };
            img.onerror = () => {
                console.error("Failed to load stage image:", stage.bg);
                this.resizeCanvas(isNew);
                if (isNew) this.addLayer("레이어 1", true);
                resolve();
            };
            // Support cached images
            if (img.complete) img.onload();
        });
    }

    resizeCanvas(isNewStage = false) {
        if (!this.canvas) return;
        const parent = document.getElementById('paper-layer');
        const img = document.getElementById('template-img');
        if (!parent || !img) return;

        const container = parent.parentElement;
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const contRatio = cw / ch;

        const rawDpr = window.devicePixelRatio || 1;
        const dpr = Math.min(2.0, rawDpr);
        this.renderingDpr = dpr; // Always sync

        const imgW = img.naturalWidth || 800;
        const imgH = img.naturalHeight || 800;
        const imgRatio = imgW / imgH;

        let w, h;
        if (imgRatio > contRatio) {
            w = cw; h = w / imgRatio;
        } else {
            h = ch; w = h * imgRatio;
        }

        parent.style.width = w + 'px';
        parent.style.height = h + 'px';
        parent.style.transformOrigin = '0 0';

        const newW = Math.round(w * dpr);
        const newH = Math.round(h * dpr);

        if (this.canvas.width !== newW || this.canvas.height !== newH) {
            this.canvas.width = newW;
            this.canvas.height = newH;
            this.canvas.style.width = w + 'px';
            this.canvas.style.height = h + 'px';

            this.ctx.setTransform(1, 0, 0, 1, 0, 0);
            this.ctx.scale(dpr, dpr);

            this.layers.forEach(layer => {
                const temp = document.createElement('canvas');
                temp.width = layer.canvas.width;
                temp.height = layer.canvas.height;
                temp.getContext('2d').drawImage(layer.canvas, 0, 0);

                layer.canvas.width = newW;
                layer.canvas.height = newH;
                layer.canvas.style.width = w + 'px';
                layer.canvas.style.height = h + 'px';
                layer.ctx = layer.canvas.getContext('2d', { willReadFrequently: true });
                layer.ctx.setTransform(1, 0, 0, 1, 0, 0);
                layer.ctx.scale(dpr, dpr);

                if (!isNewStage && temp.width > 0) {
                    // Draw temp back using identity transform
                    layer.ctx.save();
                    layer.ctx.setTransform(1, 0, 0, 1, 0, 0);
                    layer.ctx.drawImage(temp, 0, 0, temp.width, temp.height, 0, 0, newW, newH);
                    layer.ctx.restore();
                }
            });

            this.bgCanvas.width = newW;
            this.bgCanvas.height = newH;
            this.bgCtx.setTransform(1, 0, 0, 1, 0, 0);
            this.bgCtx.scale(dpr, dpr);

            this.compositeLayers();
        }
        this.lineMask = null;
        this.resetZoom();
    }

    resetZoom() {
        this.zoomScale = 1;
        this.panOffset = { x: 0, y: 0 };
        this.updateTransform();
    }

    /**
 * [CORE ENGINE - LOCKED]
 * Updates the visual viewport transform.
 */
    updateTransform() {
        const paper = document.getElementById('paper-layer');
        if (paper) {
            paper.style.transformOrigin = '0 0';
            paper.style.transform = `translate(${this.panOffset.x}px, ${this.panOffset.y}px) scale(${this.zoomScale})`;
        }
    }
    /* END LOCKED CORE ENGINE */

    /** 
     * [CORE ENGINE - LOCKED] 
     * Robust Coordinate Mapping: Maps screen viewport coordinates to logical canvas pixels 
     * regardless of CSS transforms, zooming, panning, or DPR.
     */
    getPointerPos(e) {
        const canvas = this.canvas;
        if (!canvas) return { x: 0, y: 0, pressure: 1, tilt: 0, time: performance.now() };

        const rect = canvas.getBoundingClientRect();

        // Get viewport coordinates
        const clientX = e.clientX ?? (e.touches?.[0]?.clientX) ?? 0;
        const clientY = e.clientY ?? (e.touches?.[0]?.clientY) ?? 0;

        // Calculate position as percentage across the VISUAL bounding box
        // This is the only 100% robust way to handle CSS scale() and translate()
        const xPercent = (clientX - rect.left) / rect.width;
        const yPercent = (clientY - rect.top) / rect.height;
        const logicalWidth = canvas.width / this.renderingDpr;
        const logicalHeight = canvas.height / this.renderingDpr;

        // Unified Mapping Formula v3.7.8
        const x = xPercent * logicalWidth;
        const y = yPercent * logicalHeight;

        // Handle pressure and tilt - Optimized for Pencil/Pen Selection
        const nativePressure = (e.pressure !== undefined && e.pressure > 0) ? e.pressure : 0.5;
        const pressure = (e.pointerType === 'mouse' || (e.pointerType === 'touch' && e.pressure === 0.5)) ? 1.0 : nativePressure;
        const altitude = (e.altitudeAngle !== undefined) ? e.altitudeAngle : Math.PI / 2;
        const tilt = Math.max(0, Math.min(1, 1 - altitude / (Math.PI / 2)));

        return { x, y, pressure, tilt, time: performance.now() };
    }
    /* END LOCKED CORE ENGINE */
    // Drawing & Zooming
    handlePointerDown(e) {
        if (e.pointerType === 'touch') e.preventDefault();

        const target = e.currentTarget;
        if (target && target.setPointerCapture) target.setPointerCapture(e.pointerId);
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (this.activePointers.size === 2) {
            // STOP DRAWING IMMEDIATELY to prevent accidental dots during zoom
            this.isDrawing = false;
            if (this.ctx) {
                // Optional: We can't really "undo" the start point easily without reverting state, 
                // but setting isDrawing=false prevents the line from being finished/drawn.
            }

            // Initialize Pinch Zoom Reference
            const pts = Array.from(this.activePointers.values());
            this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            this.lastPinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
            return;
        }

        if (this.activePointers.size === 1) {
            this.lastPinchDist = null;
            this.lastPinchMid = null;
            const pos = this.getPointerPos(e);

            this.saveUndoState();

            if (this.currentTool === 'magic') {
                this.fillArea(pos);
                return;
            }

            if (this.currentTool === 'watercolor') {
                if (this.watercolorDryTimer) {
                    clearTimeout(this.watercolorDryTimer);
                    this.watercolorDryTimer = null;
                }
            } else {
                this.dryWatercolor();
            }

            this.isDrawing = true;
            this.drawingPointerId = e.pointerId;
            this.compositeLayers();
            this.lastPos = pos;
        }
    }

    dryWatercolor() {
        // No-op for simple version
    }

    getBumpMapValue(x, y) {
        const s1 = Math.sin(x * 0.4) * Math.cos(y * 0.4);
        const s2 = Math.sin((x - y) * 0.8) * Math.cos((x + y) * 0.8);
        const val = s1 + s2 * 0.5;
        return (val + 1.5) / 3.0;
    }

    handlePointerMove(e) {
        if (!this.activePointers.has(e.pointerId)) return;
        if (e.pointerType === 'touch') e.preventDefault();
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (this.activePointers.size === 2) {
            const pts = Array.from(this.activePointers.values());
            const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };

            if (this.lastPinchDist > 0) {
                const delta = dist / this.lastPinchDist;
                const newScale = Math.max(1, Math.min(this.zoomScale * delta, 5));
                const scaleChange = newScale / this.zoomScale;

                if (this.lastPinchMid) {
                    // 1. Pan according to midpoint move
                    this.panOffset.x += (mid.x - this.lastPinchMid.x);
                    this.panOffset.y += (mid.y - this.lastPinchMid.y);

                    // 2. Adjust pan to keep midpoint as zoom center (Natural Centered Zoom)
                    this.panOffset.x = mid.x - (mid.x - this.panOffset.x) * scaleChange;
                    this.panOffset.y = mid.y - (mid.y - this.panOffset.y) * scaleChange;
                }

                this.zoomScale = newScale;
                this.updateTransform();
            }
            this.lastPinchDist = dist;
            this.lastPinchMid = mid;
            return;
        }

        if (this.isDrawing && this.activePointers.size === 1 && e.pointerId === this.drawingPointerId) {
            const pos = this.getPointerPos(e);
            const lp = this.lastPos;
            if (!lp) { this.lastPos = pos; return; }

            const dt = Math.max(1, pos.time - lp.time);
            const distance = Math.sqrt(Math.pow(pos.x - lp.x, 2) + Math.pow(pos.y - lp.y, 2));
            pos.speed = (distance / dt) * 16;

            const ctx = this.layers[this.activeLayerIndex].ctx;
            const paperInfo = this.samplePaperHeight(pos.x, pos.y);
            const paperResponse = this.getPaperPigmentResponse(paperInfo, this.currentTool);

            const opts = {
                size: this.brushSize * paperResponse.drag,
                color: this.currentColor,
                opacity: this.brushOpacity * paperResponse.pigment,
                paperSpread: paperResponse.spread
            };

            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            if (this.currentTool === 'eraser') {
                this.drawEraser(ctx, lp, pos, opts);
            } else if (this.currentTool === 'pencil') {
                this.drawPencil(ctx, lp, pos, opts);
            } else if (this.currentTool === 'watercolor') {
                this.drawWatercolor(ctx, lp, pos, opts);
            } else if (this.currentTool === 'oil') {
                this.drawOil(ctx, lp, pos, opts);
            } else if (this.currentTool === 'pastel') {
                this.drawPastel(ctx, lp, pos, opts);
            } else if (this.currentTool === 'maker') {
                this.drawMarker(ctx, lp, pos, opts);
            } else {
                ctx.lineWidth = opts.size;
                ctx.globalAlpha = opts.opacity;
                ctx.strokeStyle = opts.color;
                ctx.beginPath(); ctx.moveTo(lp.x, lp.y); ctx.lineTo(pos.x, pos.y); ctx.stroke();
            }
            ctx.restore();
            this.compositeLayers();
            this.lastPos = pos;
        }
    }

    // --- Media Tools Implementation ---
    drawEraser(ctx, p0, p1, opts) {
        const d = Math.max(1, this.dist(p0, p1));
        const step = Math.max(1, opts.size * 0.12);
        for (let i = 0; i <= d; i += step) {
            const t = i / d;
            const x = this.lerp(p0.x, p1.x, t);
            const y = this.lerp(p0.y, p1.y, t);
            const pressure = this.lerp(p0.pressure, p1.pressure, t);
            ctx.save();
            ctx.globalCompositeOperation = "destination-out";
            ctx.beginPath();
            ctx.arc(x, y, opts.size * (0.36 + pressure * 0.2), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    drawPencil(ctx, p0, p1, opts) {
        const d = Math.max(1, this.dist(p0, p1));
        const step = Math.max(0.6, opts.size * 0.1);
        const rgb = this.hexToRgb(opts.color);
        const realism = this.specialSetting; // Range 0-1

        for (let i = 0; i <= d; i += step) {
            const t = i / d;
            const pressure = this.lerp(p0.pressure, p1.pressure, t);

            // Jitter based on realism
            const jitter = opts.size * 0.15 * realism * (1 - pressure * 0.5);
            const x = this.lerp(p0.x, p1.x, t) + (Math.random() - 0.5) * jitter;
            const y = this.lerp(p0.y, p1.y, t) + (Math.random() - 0.5) * jitter;

            const tilt = this.lerp(p0.tilt, p1.tilt, t);
            // Increased visibility: boosted alpha floor and realism influence
            const alpha = opts.opacity * pressure * (0.15 + realism * 0.15);

            // Radius influenced by grain and realism
            const grainInfluence = (opts.paperSpread || 1) * this.grainStrength;
            const radius = Math.max(0.4, Math.min(opts.size * 0.16, opts.size * 0.06 + pressure * opts.size * 0.1)) * (0.85 + grainInfluence * 0.3);

            ctx.save();
            ctx.globalCompositeOperation = "multiply";
            ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;

            // Draw core lead stroke
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();

            // Graphite particles (Soot) - Refined for v3.6.5
            const shadeCount = Math.floor((3 + pressure * 4 + tilt * 2) * (0.5 + realism * 1.5));
            for (let j = 0; j < shadeCount; j++) {
                const particleSpread = opts.size * (0.12 + tilt * 0.2) * (0.6 + realism * 0.4);
                const dx = (Math.random() - 0.5) * particleSpread;
                const dy = (Math.random() - 0.5) * particleSpread;

                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha * 0.95})`;
                const pSize = Math.random() * (0.6 + realism * 0.6) + 0.15;
                ctx.fillRect(x + dx, y + dy, pSize, pSize * 0.85);
            }
            ctx.restore();
        }
    }

    drawWatercolor(ctx, p0, p1, opts) {
        const d = Math.max(1, this.dist(p0, p1));
        const step = Math.max(2, opts.size * 0.18);
        const bleeding = this.specialSetting; // Range 0-1

        for (let i = 0; i <= d; i += step) {
            const t = i / d;
            const x = this.lerp(p0.x, p1.x, t);
            const y = this.lerp(p0.y, p1.y, t);
            const pressure = this.lerp(p0.pressure, p1.pressure, t);

            // Base size influenced by grain and bleeding
            const grainInfluence = (opts.paperSpread || 1) * this.grainStrength;
            const base = opts.size * (0.35 + pressure * 0.35) * (0.85 + grainInfluence * 0.35) * (1 + bleeding * 0.3);

            const blooms = Math.floor((3 + pressure * 3) * (0.6 + bleeding * 1.4));
            for (let b = 0; b < blooms; b++) {
                const spread = base * (0.55 + Math.random() * 0.65) * (1 + bleeding * 0.4);
                const ox = (Math.random() - 0.5) * base * (0.5 + bleeding * 0.5);
                const oy = (Math.random() - 0.5) * base * (0.5 + bleeding * 0.5);

                ctx.save();
                ctx.globalAlpha = 1;
                ctx.filter = `blur(${spread * (0.12 + bleeding * 0.08)}px)`;
                const rgb = this.hexToRgb(opts.color);
                const alpha = opts.opacity * (0.02 + Math.random() * 0.02) * (1 - bleeding * 0.3);
                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
                ctx.beginPath();
                ctx.arc(x + ox, y + oy, spread, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            ctx.save();
            ctx.globalCompositeOperation = "multiply";
            const gradRadius = base * (1.1 + bleeding * 0.4);
            const grad = ctx.createRadialGradient(x, y, base * 0.1, x, y, gradRadius);
            const rgb = this.hexToRgb(opts.color);
            grad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opts.opacity * 0.07 * (1 - bleeding * 0.2)})`);
            grad.addColorStop(0.5, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opts.opacity * 0.04})`);
            grad.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, y, gradRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    drawOil(ctx, p0, p1, opts) {
        const d = Math.max(1, this.dist(p0, p1));
        const step = Math.max(1.5, opts.size * 0.14);
        const rgb = this.hexToRgb(opts.color);
        for (let i = 0; i <= d; i += step) {
            const t = i / d;
            const x = this.lerp(p0.x, p1.x, t);
            const y = this.lerp(p0.y, p1.y, t);
            const pressure = this.lerp(p0.pressure, p1.pressure, t);
            const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
            const width = opts.size * (0.85 + pressure * 0.35) * (opts.paperSpread || 1);
            const height = width * 0.42;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle + (Math.random() - 0.5) * 0.22);
            ctx.globalCompositeOperation = "source-over";
            const grad = ctx.createLinearGradient(-width * 0.5, 0, width * 0.5, 0);
            grad.addColorStop(0, `rgba(${Math.max(0, rgb.r - 28)}, ${Math.max(0, rgb.g - 28)}, ${Math.max(0, rgb.b - 28)}, ${opts.opacity * 0.5})`);
            grad.addColorStop(0.45, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opts.opacity * 0.95})`);
            grad.addColorStop(0.8, `rgba(${Math.max(0, Math.min(255, rgb.r + 20))}, ${Math.max(0, Math.min(255, rgb.g + 20))}, ${Math.max(0, Math.min(255, rgb.b + 20))}, ${opts.opacity * 0.62})`);
            grad.addColorStop(1, `rgba(${Math.max(0, rgb.r - 10)}, ${Math.max(0, rgb.g - 10)}, ${Math.max(0, rgb.b - 10)}, ${opts.opacity * 0.4})`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(-width / 2, -height / 2, width, height, height / 2);
            else ctx.fillRect(-width / 2, -height / 2, width, height);
            ctx.fill();
            ctx.restore();
        }
    }

    drawPastel(ctx, p0, p1, opts) {
        const d = Math.max(1, this.dist(p0, p1));
        const step = Math.max(1, opts.size * 0.1);
        const rgb = this.hexToRgb(opts.color);
        for (let i = 0; i <= d; i += step) {
            const t = i / d;
            const x = this.lerp(p0.x, p1.x, t);
            const y = this.lerp(p0.y, p1.y, t);
            const pressure = this.lerp(p0.pressure, p1.pressure, t);
            const radius = opts.size * (0.28 + pressure * 0.18) * (opts.paperSpread || 1);
            const grainCount = Math.floor(10 + opts.size * 1.2 + pressure * 12);
            ctx.save();
            ctx.globalCompositeOperation = "multiply";
            for (let g = 0; g < grainCount; g++) {
                const a = Math.random() * Math.PI * 2;
                const r = Math.random() * radius * (1.25 + pressure * 0.4);
                const gx = x + Math.cos(a) * r;
                const gy = y + Math.sin(a) * r;
                ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opts.opacity * (0.025 + Math.random() * 0.05)})`;
                ctx.fillRect(gx, gy, Math.random() * 2.6 + 0.6, Math.random() * 1.8 + 0.4);
            }
            ctx.restore();
        }
    }

    drawMarker(ctx, p0, p1, opts) {
        const d = Math.max(1, this.dist(p0, p1));
        const step = Math.max(0.8, opts.size * 0.08);
        const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        const rgb = this.hexToRgb(opts.color);
        for (let i = 0; i <= d; i += step) {
            const t = i / d;
            const x = this.lerp(p0.x, p1.x, t);
            const y = this.lerp(p0.y, p1.y, t);
            const pressure = this.lerp(p0.pressure, p1.pressure, t);
            const width = opts.size * (0.9 + pressure * 0.25) * (opts.paperSpread || 1);
            const height = width * 0.42;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.globalCompositeOperation = "multiply";
            ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opts.opacity * 0.11})`;
            if (ctx.roundRect) {
                ctx.beginPath(); ctx.roundRect(-width / 2, -height / 2, width, height, height * 0.45); ctx.fill();
            } else {
                ctx.fillRect(-width / 2, -height / 2, width, height);
            }
            ctx.restore();
        }
    }

    // --- Grain Interaction Engine ---
    createPaperHeightMap(size = 512) {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const img = ctx.createImageData(size, size);
        const coarse = new Float32Array(size * size);
        const fine = new Float32Array(size * size);
        for (let i = 0; i < size * size; i++) {
            coarse[i] = Math.random();
            fine[i] = Math.random();
        }
        const blurPass = (src, radius) => {
            const out = new Float32Array(src.length);
            for (let y = 0; y < size; y++) {
                for (let x = 0; x < size; x++) {
                    let sum = 0, count = 0;
                    for (let oy = -radius; oy <= radius; oy++) {
                        for (let ox = -radius; ox <= radius; ox++) {
                            const xx = (x + ox + size) % size;
                            const yy = (y + oy + size) % size;
                            sum += src[yy * size + xx]; count++;
                        }
                    }
                    out[y * size + x] = sum / count;
                }
            }
            return out;
        };
        const coarseBlur = blurPass(coarse, 6);
        const fineBlur = blurPass(fine, 2);
        for (let i = 0; i < size * size; i++) {
            const value = Math.max(0, Math.min(1, coarseBlur[i] * 0.72 + fineBlur[i] * 0.28));
            const h = Math.floor(value * 255);
            img.data[i * 4] = h; img.data[i * 4 + 1] = h; img.data[i * 4 + 2] = h; img.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
        return { canvas, size, data: img.data };
    }

    samplePaperHeight(x, y) {
        const hm = this.paperHeightMap;
        if (!hm) return { height: 0.5, slopeX: 0, slopeY: 0, valley: 0.5, ridge: 0.5 };
        const mapSize = hm.size;
        const wrap = (v) => ((Math.floor(v) % mapSize) + mapSize) % mapSize;
        const sx = wrap(x); const sy = wrap(y);
        const idx = (xx, yy) => (wrap(yy) * mapSize + wrap(xx)) * 4;
        const center = hm.data[idx(sx, sy)] / 255;
        const left = hm.data[idx(sx - 1, sy)] / 255;
        const right = hm.data[idx(sx + 1, sy)] / 255;
        const up = hm.data[idx(sx, sy - 1)] / 255;
        const down = hm.data[idx(sx, sy + 1)] / 255;
        return { height: center, slopeX: right - left, slopeY: down - up, valley: 1 - center, ridge: center };
    }

    getPaperPigmentResponse(heightInfo, tool) {
        const slopeMag = Math.min(1, Math.sqrt(heightInfo.slopeX ** 2 + heightInfo.slopeY ** 2) * 3.2);
        if (tool === 'watercolor') {
            return {
                pigment: Math.max(0.45, Math.min(1.7, 0.72 + heightInfo.valley * 0.7 + slopeMag * 0.18)),
                spread: Math.max(1, Math.min(1.8, 1.05 + heightInfo.valley * 0.45)),
                drag: Math.max(0.65, Math.min(1, 0.9 - heightInfo.ridge * 0.18))
            };
        }
        if (tool === 'pastel' || tool === 'pencil') {
            return {
                pigment: Math.max(0.25, Math.min(1.7, 0.6 + heightInfo.valley * 0.9)),
                spread: Math.max(0.8, Math.min(1.2, 0.9 + slopeMag * 0.12)),
                drag: Math.max(0.68, Math.min(1, 0.95 - heightInfo.ridge * 0.22))
            };
        }
        if (tool === 'marker' || tool === 'maker') {
            return {
                pigment: Math.max(0.75, Math.min(1.2, 0.88 + heightInfo.valley * 0.22)),
                spread: Math.max(1, Math.min(1.15, 1 + heightInfo.valley * 0.08)),
                drag: 1
            };
        }
        if (tool === 'oil') {
            return {
                pigment: Math.max(0.75, Math.min(1.2, 0.9 + heightInfo.ridge * 0.2 - heightInfo.valley * 0.06)),
                spread: Math.max(0.9, Math.min(1.08, 0.95 + heightInfo.ridge * 0.08)),
                drag: Math.max(0.95, Math.min(1.05, 0.98 + heightInfo.ridge * 0.04))
            };
        }
        return { pigment: 1, spread: 1, drag: 1 };
    }

    // --- Helpers ---
    lerp(a, b, t) { return a + (b - a) * t; }
    dist(a, b) { return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2)); }
    hexToRgb(hex) {
        const cleaned = hex.replace("#", "");
        const bigint = parseInt(cleaned.length === 3 ? cleaned.split("").map((c) => c + c).join("") : cleaned, 16);
        return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
    }

    handlePointerUp(e) {
        this.activePointers.delete(e.pointerId);
        if (e.pointerId === this.drawingPointerId) {
            this.lastPinchDist = null;
            this.lastPinchMid = null;
            this.isDrawing = false;
            this.drawingPointerId = null;

            if (this.currentTool === 'watercolor') {
                this.watercolorDryTimer = setTimeout(() => {
                    this.dryWatercolor();
                    this.watercolorDryTimer = null;
                }, this.watercolorDryDuration);
            }
        }
        if (this.activePointers.size < 2) {
            this.pinchStartDist = 0;
        }
    }

    dryWatercolor() {
        // Implementation for drying watercolor (could flatten layers or apply effects)
        this.compositeLayers();
    }

    refreshLineMask(img) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        if (w === 0 || h === 0) return;

        this.bgCanvas.width = w;
        this.bgCanvas.height = h;

        this.bgCtx.save();
        this.bgCtx.setTransform(1, 0, 0, 1, 0, 0);
        this.bgCtx.clearRect(0, 0, w, h);
        this.bgCtx.drawImage(img, 0, 0, w, h);
        this.bgCtx.restore();
        try {
            const imageData = this.bgCtx.getImageData(0, 0, w, h);
            const data32 = new Uint32Array(imageData.data.buffer);
            this.lineMask = new Uint8Array(w * h);

            for (let i = 0; i < data32.length; i++) {
                const pixel = data32[i];
                const r = pixel & 0xFF;
                const g = (pixel >> 8) & 0xFF;
                const b = (pixel >> 16) & 0xFF;
                if (r < 220 || g < 220 || b < 220) {
                    this.lineMask[i] = 1;
                }
            }
        } catch (e) { console.error(e); }
    }

    fillArea(pos) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        const dpr = this.renderingDpr || window.devicePixelRatio || 1;

        // Convert logical POS back to physical TX/TY
        const tx = Math.round(pos.x * dpr);
        const ty = Math.round(pos.y * dpr);

        if (tx < 0 || tx >= w || ty < 0 || ty >= h) return;

        // Dynamic mask verification
        if (!this.lineMask || this.lineMask.length !== w * h) {
            const img = document.getElementById('template-img');
            if (img) this.refreshLineMask(img);
        }

        if (!this.lineMask || this.lineMask[ty * w + tx] === 1) return;

        const mask = this.lineMask;
        for (let i = 0; i < mask.length; i++) if (mask[i] === 2) mask[i] = 0;

        const activeLayer = this.layers[this.activeLayerIndex];
        const imgData = activeLayer.ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const r = parseInt(this.currentColor.slice(1, 3), 16);
        const g = parseInt(this.currentColor.slice(3, 5), 16);
        const b = parseInt(this.currentColor.slice(5, 7), 16);

        const isWall = (x, y) => {
            const pIdx = y * w + x;
            // 1. Template Black Lines (The character outline)
            if (mask[pIdx] === 1) return true;
            // 2. Already filled in this specific 'Magic Brush' session
            if (mask[pIdx] === 2) return true;

            const px = pIdx * 4;
            // 3. [ENHANCED] User-drawn content: Any color with opacity > 100 is a wall.
            // This allows users to block gaps with ANY color (similar to border) and then fill.
            if (data[px + 3] > 100) return true;

            return false;
        };

        if (isWall(tx, ty)) return;

        const stack = [tx, ty];
        while (stack.length > 0) {
            let y = stack.pop(), x = stack.pop();
            let x1 = x;
            while (x1 >= 0 && !isWall(x1, y)) x1--;
            x1++;
            let spanAbove = false, spanBelow = false;
            while (x1 < w && !isWall(x1, y)) {
                const pIdx = y * w + x1;
                data[pIdx * 4] = r; data[pIdx * 4 + 1] = g; data[pIdx * 4 + 2] = b; data[pIdx * 4 + 3] = 255;
                mask[pIdx] = 2;
                if (y > 0) {
                    if (!spanAbove && !isWall(x1, y - 1)) { stack.push(x1, y - 1); spanAbove = true; }
                    else if (spanAbove && isWall(x1, y - 1)) spanAbove = false;
                }
                if (y < h - 1) {
                    if (!spanBelow && !isWall(x1, y + 1)) { stack.push(x1, y + 1); spanBelow = true; }
                    else if (spanBelow && isWall(x1, y + 1)) spanBelow = false;
                }
                x1++;
            }
        }
        activeLayer.ctx.putImageData(imgData, 0, 0);
        this.compositeLayers();
    }

    saveUndoState() {
        if (this.isHydrating) return;
        const snapshot = this.layers.map(layer => ({
            id: layer.id,
            name: layer.name,
            visible: layer.visible,
            opacity: layer.opacity,
            dataUrl: layer.canvas.toDataURL("image/png")
        }));
        this.undoStack.push(snapshot);
        if (this.undoStack.length > this.maxUndoStack) this.undoStack.shift();
        this.redoStack = [];
    }

    async undo() {
        if (this.undoStack.length === 0) return;
        const current = this.layers.map(layer => ({
            id: layer.id,
            name: layer.name,
            visible: layer.visible,
            opacity: layer.opacity,
            dataUrl: layer.canvas.toDataURL("image/png")
        }));
        this.redoStack.push(current);
        const snapshot = this.undoStack.pop();
        await this.restoreSnapshot(snapshot);
    }

    async redo() {
        if (this.redoStack.length === 0) return;
        const current = this.layers.map(layer => ({
            id: layer.id,
            name: layer.name,
            visible: layer.visible,
            opacity: layer.opacity,
            dataUrl: layer.canvas.toDataURL("image/png")
        }));
        this.undoStack.push(current);
        const snapshot = this.redoStack.pop();
        await this.restoreSnapshot(snapshot);
    }

    async restoreSnapshot(snapshot) {
        this.isHydrating = true;
        const newLayers = await Promise.all(snapshot.map(async (saved) => {
            const canvas = document.createElement('canvas');
            canvas.width = this.canvas.width;
            canvas.height = this.canvas.height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            await new Promise(resolve => {
                const img = new Image();
                img.onload = () => { ctx.drawImage(img, 0, 0); resolve(); };
                img.src = saved.dataUrl;
            });
            return {
                id: saved.id || Math.random().toString(36).slice(2),
                name: saved.name,
                visible: saved.visible,
                opacity: saved.opacity,
                canvas: canvas,
                ctx: ctx
            };
        }));
        this.layers = newLayers;
        this.activeLayerIndex = Math.min(this.activeLayerIndex, this.layers.length - 1);
        this.compositeLayers();
        this.renderLayerList();
        this.isHydrating = false;
    }

    addLayer(name, isInitial = false) {
        if (!isInitial) this.saveUndoState();
        const canvas = document.createElement('canvas');
        canvas.width = this.canvas.width;
        canvas.height = this.canvas.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // Ensure initial scale is correct
        const dpr = this.renderingDpr || 1.0;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);

        const layer = {
            id: Math.random().toString(36).slice(2),
            name: name || `레이어 ${this.layers.length + 1}`,
            visible: true,
            opacity: 1,
            canvas: canvas,
            ctx: ctx
        };
        this.layers.push(layer);
        this.activeLayerIndex = this.layers.length - 1;
        this.compositeLayers();
        this.renderLayerList();
    }

    removeLayer(index) {
        if (this.layers.length <= 1) return;
        this.saveUndoState();
        this.layers.splice(index, 1);
        this.activeLayerIndex = Math.max(0, this.activeLayerIndex - 1);
        this.compositeLayers();
        this.renderLayerList();
    }

    duplicateLayer(index) {
        this.saveUndoState();
        const source = this.layers[index];
        const canvas = document.createElement('canvas');
        canvas.width = this.canvas.width;
        canvas.height = this.canvas.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(source.canvas, 0, 0);
        const layer = {
            id: Math.random().toString(36).slice(2),
            name: `${source.name} 복사`,
            visible: true,
            opacity: source.opacity,
            canvas: canvas,
            ctx: ctx
        };
        this.layers.splice(index + 1, 0, layer);
        this.activeLayerIndex = index + 1;
        this.compositeLayers();
        this.renderLayerList();
    }

    moveLayer(index, direction) {
        const target = direction === 'up' ? index + 1 : index - 1;
        if (target < 0 || target >= this.layers.length) return;
        this.saveUndoState();
        [this.layers[index], this.layers[target]] = [this.layers[target], this.layers[index]];
        this.activeLayerIndex = this.activeLayerIndex === index ? target : (this.activeLayerIndex === target ? index : this.activeLayerIndex);
        this.compositeLayers();
        this.renderLayerList();
    }

    /**
     * [CORE ENGINE - LOCKED]
     * Composites all visible layers onto the main render canvas.
     * Uses pixel-perfect blitting to avoid scaling artifacts.
     */
    compositeLayers() {
        if (!this.ctx || !this.canvas) return;
        const w = this.canvas.width;
        const h = this.canvas.height;

        this.ctx.save();
        // Reset transform for direct physical pixel composition
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.clearRect(0, 0, w, h);

        this.layers.forEach(layer => {
            if (layer.visible && layer.canvas) {
                this.ctx.save();
                this.ctx.globalAlpha = layer.opacity;
                // Since layer.canvas.width === this.canvas.width, 
                // this drawImage(canvas, 0, 0) is effectively a memory copy (blit)
                this.ctx.drawImage(layer.canvas, 0, 0);
                this.ctx.restore();
            }
        });
        this.ctx.restore();
    }
    /* END LOCKED CORE ENGINE */

    renderLayerList() {
        const list = document.getElementById('layer-list');
        if (!list) return;
        list.innerHTML = '';
        [...this.layers].reverse().forEach((layer, revIdx) => {
            const index = this.layers.length - 1 - revIdx;
            const active = index === this.activeLayerIndex;
            const item = document.createElement('div');
            item.className = `layer-item ${active ? 'active' : ''}`;
            item.onclick = () => { this.activeLayerIndex = index; this.renderLayerList(); };
            item.innerHTML = `
                <div class="layer-item-header">
                    <button class="layer-visibility-btn" onclick="event.stopPropagation(); window.game.toggleLayerVisibility(${index})">
                        ${layer.visible ? '👁️' : '🕶️'}
                    </button>
                    <input class="layer-item-name" value="${layer.name}" onchange="window.game.renameLayer(${index}, this.value)">
                </div>
                <div class="layer-opacity-control">
                    <div class="layer-opacity-header">
                        <span>Transparency</span>
                        <span>${Math.round(layer.opacity * 100)}%</span>
                    </div>
                    <input type="range" min="0" max="100" value="${layer.opacity * 100}" oninput="window.game.setLayerOpacity(${index}, this.value/100)">
                </div>
                <div class="layer-controls">
                    <button class="layer-ctrl-btn" onclick="event.stopPropagation(); window.game.moveLayer(${index}, 'up')">▲</button>
                    <button class="layer-ctrl-btn" onclick="event.stopPropagation(); window.game.moveLayer(${index}, 'down')">▼</button>
                    <button class="layer-ctrl-btn" onclick="event.stopPropagation(); window.game.duplicateLayer(${index})">📋</button>
                    <button class="layer-ctrl-btn danger" onclick="event.stopPropagation(); window.game.removeLayer(${index})">🗑️</button>
                </div>
            `;
            list.appendChild(item);
        });
    }

    toggleLayerVisibility(index) {
        this.layers[index].visible = !this.layers[index].visible;
        this.compositeLayers();
        this.renderLayerList();
    }

    renameLayer(index, name) {
        this.layers[index].name = name;
        this.renderLayerList();
    }

    setLayerOpacity(index, opacity) {
        this.layers[index].opacity = parseFloat(opacity);
        this.compositeLayers();
        this.renderLayerList();
    }

    saveProject() {
        const payload = {
            appName: "Mellow Coloring Book",
            version: "v3.0.6",
            timestamp: Date.now(),
            stage: this.currentStage,
            canvasSize: { width: this.canvas.width, height: this.canvas.height },
            paperType: this.currentPaperType || 'plain',
            layers: this.layers.map(layer => ({
                id: layer.id,
                name: layer.name,
                visible: layer.visible,
                opacity: layer.opacity,
                dataUrl: layer.canvas.toDataURL("image/png")
            }))
        };
        const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coloring-project-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    async loadProject(event) {
        const file = event.target.files[0];
        if (!file) return;
        try {
            const text = await file.text();
            const json = JSON.parse(text);
            if (json.stage) this.showStage(json.stage);
            if (json.paperType) this.setPaperType(json.paperType);
            await this.restoreSnapshot(json.layers);
            alert("프로젝트를 성공적으로 불러왔습니다!");
        } catch (e) {
            console.error("Project load failed:", e);
            alert("프로젝트 파일을 읽는 중 오류가 발생했습니다.");
        }
    }

    saveToImage() {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = this.canvas.width;
        exportCanvas.height = this.canvas.height;
        const exCtx = exportCanvas.getContext('2d');
        exCtx.fillStyle = '#faf7f1';
        exCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        exCtx.drawImage(this.bgCanvas, 0, 0);
        this.layers.forEach(layer => {
            if (layer.visible) {
                exCtx.save();
                exCtx.globalAlpha = layer.opacity;
                exCtx.drawImage(layer.canvas, 0, 0);
                exCtx.restore();
            }
        });
        const img = document.getElementById('template-img');
        if (img) exCtx.drawImage(img, 0, 0, exportCanvas.width, exportCanvas.height);
        const link = document.createElement('a');
        link.download = `mellow-rabbit-art-${Date.now()}.png`;
        link.href = exportCanvas.toDataURL();
        link.click();
    }

    darkenColor(hex, amount) {
        if (!hex.startsWith('#')) return hex;
        let r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
        r = Math.max(0, Math.floor(r * (1 - amount)));
        g = Math.max(0, Math.floor(g * (1 - amount)));
        b = Math.max(0, Math.floor(b * (1 - amount)));
        const toHex = x => x.toString(16).padStart(2, '0');
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    updateSpecialLabel() {
        const label = document.getElementById('special-label');
        if (!label) return;
        switch (this.currentTool) {
            case 'magic': label.innerText = 'TOLERANCE'; break;
            case 'pencil': label.innerText = 'REALISM'; break;
            case 'watercolor': label.innerText = 'BLEEDING'; break;
            case 'oil': label.innerText = 'THICKNESS'; break;
            case 'pastel': label.innerText = 'ROUGHNESS'; break;
            case 'maker': label.innerText = 'WETNESS'; break;
            default: label.innerText = 'DYNAMICS'; break;
        }
    }
    setupDraggableFooter() {
        const footer = document.querySelector('.tool-footer.phablet');
        if (!footer) return;

        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let startBottom = 0;
        let startLeft = 0;

        const onDown = (e) => {
            // 0. Disable dragging on Mobile Phones (<= 640px)
            if (window.innerWidth <= 640) return;

            // 1. Precise Exclusion: Prevent dragging if hitting icons, buttons, sliders, or swatches
            const isInteractive = e.target.closest('button, input, .swatch, .wheel-trigger, #palette-list, .mini-slider, .icon-btn, .tool-btn');
            if (isInteractive) return;

            isDragging = true;
            footer.classList.add('dragging-active');

            startX = e.clientX;
            startY = e.clientY;

            const computedStyle = window.getComputedStyle(footer);
            startBottom = parseInt(computedStyle.bottom) || 0;

            // Handle horizontal start position (assuming left: 50% + transform)
            // For free movement, we'll switch to absolute pixels
            const rect = footer.getBoundingClientRect();
            startLeft = rect.left;

            footer.setPointerCapture(e.pointerId);
            footer.style.cursor = 'grabbing';
            footer.style.transition = 'none';

            // Switch from translateX(-50%) to direct left control for free movement
            footer.style.left = `${startLeft}px`;
            footer.style.transform = 'none';
        };

        const onMove = (e) => {
            if (!isDragging) return;

            const deltaX = e.clientX - startX;
            const deltaY = startY - e.clientY;

            // Vertical Movement (Bottom)
            let newBottom = startBottom + deltaY;
            const minBottom = -40;
            const maxBottom = (window.visualViewport ? window.visualViewport.height : window.innerHeight) - 100; // Allow reaching the top
            newBottom = Math.max(minBottom, Math.min(newBottom, maxBottom));

            // Horizontal Movement (Left)
            let newLeft = startLeft + deltaX;
            const minLeft = -footer.offsetWidth / 2;
            const maxLeft = window.innerWidth - footer.offsetWidth / 2;
            newLeft = Math.max(minLeft, Math.min(newLeft, maxLeft));

            footer.style.bottom = `${newBottom}px`;
            footer.style.left = `${newLeft}px`;

            localStorage.setItem('mellow-footer-bottom', newBottom);
            localStorage.setItem('mellow-footer-left', newLeft);
        };

        const onUp = (e) => {
            if (!isDragging) return;
            isDragging = false;
            footer.classList.remove('dragging-active');
            footer.style.cursor = 'grab';
            footer.style.transition = 'bottom 0.2s ease-out, left 0.2s ease-out';
            if (footer.releasePointerCapture) {
                footer.releasePointerCapture(e.pointerId);
            }
        };

        footer.onpointerdown = onDown;
        footer.onpointermove = onMove;
        footer.onpointerup = onUp;
        footer.onpointercancel = onUp;

        // Restore saved position
        const savedBottom = localStorage.getItem('mellow-footer-bottom');
        const savedLeft = localStorage.getItem('mellow-footer-left');
        if (savedBottom !== null) {
            footer.style.bottom = `${savedBottom}px`;
        }
        if (savedLeft !== null) {
            footer.style.left = `${savedLeft}px`;
            footer.style.transform = 'none'; // Ensure transform doesn't offset the saved pixel position
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new ColoringApp();
    app.preloadImages([
        'assets/mellow_fruitrabbit_logo1.png',
        'assets/mellow_fruitrabbit_logo2.png'
    ]);
});
