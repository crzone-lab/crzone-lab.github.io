/**
 * Fruit Rabbit Orb Puzzle - v5.5.0 [GOLDEN SUITE - ISOLATED]
 * ─────────────────────────────────────────────────────────────
 * [V150.3 FINAL SPECIFICATIONS - FULL SUCCESS]
 * 1. Visual: Pure Matte Volume (StandardMaterial, Roughness 1.0)
 * 2. HUD: Symmetrical Layout [Home-Reset-Stage] | [Target-Settings-Photo]
 * 3. Gameplay: Target Rabbit Combo x2 + Cinematic 4-Step Jackpot
 * 4. Dynamic: Stage-by-Stage Rabbit Evolution (Fixed Black Blocks)
 * 5. Tech: Stable Canvas Re-draw (Sync Texture Updates)
 * ─────────────────────────────────────────────────────────────
 * WARNING: THIS IS THE FINAL VERIFIED MASTERPIECE. DO NOT OVERWRITE OR MODIFY.
 */

class OrbPuzzleEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.container.innerHTML = '';
        if (window.activeOrbEngine) cancelAnimationFrame(window.activeOrbEngine.animId);
        window.activeOrbEngine = this;

        this.pieces = []; 
        this.materials = new Map();
        this.isDragging = false; 
        this.isDraggingWhole = false;
        this.dragStartPos = new THREE.Vector2(); 
        this.lastDragPos = new THREE.Vector2();
        this.dragStartTime = 0; 
        this.dragVelocity = 0;
        this.spinVelocity = 0; 
        this.spinProgress = 0;

        this.grid = []; 
        this.score = 0; 
        this.level = 1; 
        this.isMatching = false; 
        this.palette = [];
        this.phis = OrbGeometry.generatePhis();
        this.texLoader = new THREE.TextureLoader();
        this.audioCtx = null;

        this.isSound = true;
        this.isVibrate = true;
        this.stage = 1;
        this.stageScoreMax = 600;
        this.targetFruit = null;
        this.jackpotTriggeredThisStage = false;

        this.masterFruitPool = [
            "abocado.png", "apple.png", "banana.png", "berry.png", "blueberry.png", "cherry.png", "coconut.png", "darae.png", 
            "dragon fruit.png", "durian.png", "fig.png", "gold kiwi.png", "grape.png", "grapefruit.png", "guava.png", "hallabong.png", 
            "jackfruit.png", "jujube.png", "kiwi.png", "lemon.png", "lime.png", "longan.png", "loquat.png", "lychee.png", 
            "mango.png", "mangosteen.png", "melon.png", "odi.png", "olive.png", "orange.png", "papaya.png", "passion fruit.png", 
            "peach.png", "pear.png", "persimmon.png", "pineapple.png", "pomegranate.png", "pomero.png", "rambutan.png", "sapodilla.png", 
            "schisandra.png", "snake fruit.png", "strawberry.png", "sugar apple.png", "sweetie.png", "tomoto.png", "watermelon.png", 
            "wax apple.png", "yuzu.png"
        ];
        this.imageCache = {};
        this.canvasCache = new Map(); 

        // [SPHERE ANIMATION STATE]
        this.sphereAnim = { 
            type: null, 
            time: 0, 
            duration: 0, 
            vel: new THREE.Vector3(), 
            pos: new THREE.Vector3(), 
            rot: new THREE.Euler(),
            shudder: 0
        };

        // [PORTAL CRUMBLE STATE]
        this.isCrumbling = false;
        this.crumbleStartTime = 0;
        
        this.KEY_COLORS = {
            banana: "#a1eb04",
            lemon: "#a1eb04",
            blueberry: "#5fcc43",
            durian: "#29cc2a",
            kiwi: "#66c535",
            mangosteen: "#89be36",
            orange: "#66c22d",
            pomegranate: "#6bcc2d",
            strawberry: "#6fc612"
        };
        this.CHROMA_PARAMS = {
            banana: { similarity: 66, softness: 24 },
            lemon: { similarity: 66, softness: 24 },
            blueberry: { similarity: 64, softness: 25 },
            durian: { similarity: 58, softness: 25 },
            kiwi: { similarity: 51, softness: 26 },
            mangosteen: { similarity: 64, softness: 25 },
            orange: { similarity: 64, softness: 25 },
            pomegranate: { similarity: 64, softness: 25 },
            strawberry: { similarity: 46, softness: 22 }
        };

        this.init();
    }

    init() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(35, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.updateCameraDistance();

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setPixelRatio(this.getPixelRatio());
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.outputColorSpace = 'srgb';
        this.renderer.domElement.style.touchAction = 'none';
        this.container.appendChild(this.renderer.domElement);

        this.sphereGroup = new THREE.Group();
        this.scene.add(this.sphereGroup);
        this.raycaster = new THREE.Raycaster();

        this.preLoadAllImages(() => {
            this.setupPalette();
            if (window.orbMonetization && typeof window.orbMonetization.syncPaletteBeforeMaterials === 'function') {
                window.orbMonetization.syncPaletteBeforeMaterials(this);
            }
            this.setupMaterials(); 
            this.createCore(); 
            this.createPieces(); 
            this.setupLights(); 

            // Initialize HTML5 video texture & billboard for chroma key video character reveal
            this.video = document.createElement('video');
            this.video.autoplay = false;
            this.video.loop = true;
            this.video.muted = true;
            this.video.playsInline = true;
            this.video.setAttribute('playsinline', '');
            this.video.setAttribute('webkit-playsinline', '');
            this.video.crossOrigin = 'anonymous';
            this.videoTexture = new THREE.VideoTexture(this.video);
            this.videoTexture.colorSpace = 'srgb';
            
            const vertexShader = `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `;
            const fragmentShader = `
                uniform sampler2D videoTexture;
                uniform vec3 keyColor;
                uniform float similarity;
                uniform float softness;
                uniform float spill;
                uniform float protectBody;
                varying vec2 vUv;

                vec2 rgb2uv(vec3 c) {
                    float y = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
                    return vec2(c.r - y, c.b - y);
                }

                void main() {
                    vec4 color = texture2D(videoTexture, vUv);
                    
                    vec2 pixelUV = rgb2uv(color.rgb);
                    vec2 keyUV = rgb2uv(keyColor);
                    float dist = distance(pixelUV, keyUV);

                    float maxC = max(color.r, max(color.g, color.b));
                    float minC = min(color.r, min(color.g, color.b));
                    float sat = maxC - minC;
                    float satFactor = 1.0;
                    if (protectBody > 0.5 && maxC >= 0.35) {
                        satFactor = smoothstep(0.18, 0.32, sat);
                    }
                    float dynamicSimilarity = similarity * satFactor;
                    float alpha = smoothstep(dynamicSimilarity - softness, dynamicSimilarity, dist);

                    float maxRB = max(color.r, color.b);
                    if (color.g > maxRB) {
                        bool isGreenAsset = (maxRB < 0.35 && color.g > maxRB * 1.35);
                        if (!isGreenAsset) {
                            float spillWeight = smoothstep(0.40, 0.15, dist);
                            color.g = mix(color.g, maxRB, spill * spillWeight);
                        }
                    }
                    gl_FragColor = vec4(color.rgb, color.a * alpha);
                }
            `;
            
            this.billboardMaterial = new THREE.ShaderMaterial({
                vertexShader,
                fragmentShader,
                uniforms: {
                    videoTexture: { value: this.videoTexture },
                    keyColor: { value: new THREE.Color("#00fa00") },
                    similarity: { value: 50 / 250.0 },
                    softness: { value: 25 / 250.0 },
                    spill: { value: 0.85 },
                    protectBody: { value: 0.0 }
                },
                transparent: true,
                side: THREE.DoubleSide,
                depthWrite: false,
                toneMapped: false
            });
            
            const billboardGeom = new THREE.PlaneGeometry(5.4, 5.4);
            this.billboardMesh = new THREE.Mesh(billboardGeom, this.billboardMaterial);
            this.billboardMesh.position.set(0, 0, 0.2);
            this.billboardMesh.scale.set(0.92, 0.92, 1.0);
            this.billboardMesh.visible = true;
            this.scene.add(this.billboardMesh);

            this.selectTargetFruit();
            setTimeout(() => {
                this.setInnerRabbitVideo(this.targetFruit ? this.targetFruit.img : 'strawberry.png');
            }, 250);
            this.setupEvents(); 
            this.animate();
        });
    }

    preLoadAllImages(callback) {
        // Start engine & start screen immediately (0ms delay); load 8 Stage-1 textures asynchronously
        callback();
    }

    loadRemainingAssetsInBackground() {
        // Lazy-loaded on demand per stage via evolvePalette() -> loadCompositeTexture() to save ~10MB bandwidth
    }

    isIOSLayout() {
        return document.documentElement.classList.contains('ios-device');
    }

    isIOSBrowserChromeLayout() {
        return document.documentElement.classList.contains('ios-browser-chrome');
    }

    getPixelRatio() {
        const ratio = window.devicePixelRatio || 1;
        return Math.min(ratio, this.isIOSLayout() ? 2 : 2);
    }

    resizeRenderer() {
        if (!this.renderer || !this.container) return;
        const width = Math.max(1, Math.round(this.container.clientWidth));
        const height = Math.max(1, Math.round(this.container.clientHeight));
        this.renderer.setPixelRatio(this.getPixelRatio());
        this.renderer.setSize(width, height, false);
        this.renderer.domElement.style.width = '100%';
        this.renderer.domElement.style.height = '100%';
        this.updateCameraDistance();
        if (!this.isPaused) this.renderer.render(this.scene, this.camera);
    }

    getSafeZoneMetrics() {
        const isMobile = window.innerWidth <= 480;
        const isIOS = this.isIOSLayout();
        const isIOSBrowserChrome = this.isIOSBrowserChromeLayout();
        const card = document.getElementById('recipe-summary-card');
        const isCardVisible = card && card.style.display !== 'none';
        const topObstruction = isCardVisible ? (isIOS ? 215 : (isMobile ? 225 : 230)) : (isIOS ? 80 : 85);
        const bottomObstruction = isIOS ? (isIOSBrowserChrome ? 42 : 54) : 115;
        const padding = isIOS ? 6 : 20;
        return {
            topObstruction,
            bottomObstruction,
            padding,
            pixelOffsetDiff: bottomObstruction - topObstruction,
            isIOS,
            isIOSBrowserChrome
        };
    }

    getSphereYOffset() {
        if (!this.camera || !this.container) return 0.35;
        const H = Math.max(1, this.container.clientHeight);
        const fovRad = (this.camera.fov * Math.PI) / 180;
        const tanHalfFov = Math.tan(fovRad / 2);
        const { pixelOffsetDiff } = this.getSafeZoneMetrics();
        return (pixelOffsetDiff / H) * this.camera.position.z * tanHalfFov;
    }

    updateCameraDistance() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        const H = this.container.clientHeight;
        const { topObstruction, bottomObstruction, padding, isIOS, isIOSBrowserChrome } = this.getSafeZoneMetrics();
        const T_obs = topObstruction + padding;
        const B_obs = bottomObstruction + padding;
        
        const H_avail = Math.max(100, H - T_obs - B_obs);
        const safeHeightFraction = H_avail / H;

        const fovRad = (this.camera.fov * Math.PI) / 180;
        const tanHalfFov = Math.tan(fovRad / 2);

        // Required Z to fit sphere horizontally (with 15% padding)
        const isTablet = (navigator.userAgent.includes('Macintosh') && 'ontouchend' in document) || (navigator.maxTouchPoints > 1 && !/iPhone|iPod/i.test(navigator.userAgent) && Math.min(window.innerWidth, window.innerHeight) >= 600);
        
        let horizontalFit = 0.85;
        let verticalFit = 0.78;
        
        if (isTablet) {
            horizontalFit = 0.82;
            verticalFit = 0.75;
        }
        
        const zHorizontal = BOARD.sphereRadius / (horizontalFit * aspect * tanHalfFov);
        const zVertical = BOARD.sphereRadius / (verticalFit * safeHeightFraction * tanHalfFov);

        // Select the maximum Z distance to fully fit both horizontal and vertical safety margins
        this.camera.position.z = Math.max(zHorizontal, zVertical);

        this.camera.aspect = aspect; 
        this.camera.updateProjectionMatrix();
    }

    // [UNIVERSAL HAPTIC & VIBRATION ENGINE] Supports Android Vibration API + iOS Taptic Switch & Sub-Bass Physical Acoustic Resonance
    triggerHaptic(type = 'medium', customPattern = null) {
        if (!this.isVibrate) return;

        // 1. Android / Standard W3C Vibration API
        if (window.navigator && typeof window.navigator.vibrate === 'function') {
            try {
                if (customPattern) {
                    window.navigator.vibrate(customPattern);
                } else if (type === 'light') {
                    window.navigator.vibrate(25);
                } else if (type === 'medium') {
                    window.navigator.vibrate([45, 30, 45]);
                } else if (type === 'heavy' || type === 'jackpot') {
                    window.navigator.vibrate([80, 40, 80, 40, 150]);
                }
            } catch (e) {}
        }

        // 2. iOS WebKit Native Taptic Switch Feedback
        try {
            if (!this._iosHapticSwitch) {
                const sw = document.createElement('input');
                sw.type = 'checkbox';
                sw.setAttribute('switch', 'true');
                sw.setAttribute('role', 'switch');
                sw.style.position = 'fixed';
                sw.style.opacity = '0';
                sw.style.pointerEvents = 'none';
                sw.style.zIndex = '-9999';
                sw.style.left = '-9999px';
                document.body.appendChild(sw);
                this._iosHapticSwitch = sw;
            }
            if (this._iosHapticSwitch) {
                this._iosHapticSwitch.checked = !this._iosHapticSwitch.checked;
            }
        } catch (e) {}

        // 3. iOS Sub-Bass Physical Acoustic Resonance (Tactile Speaker Rumble)
        if (this.audioCtx) {
            try {
                if (this.audioCtx.state === 'suspended') {
                    this.audioCtx.resume().catch(() => {});
                }
                const now = this.audioCtx.currentTime;
                const osc = this.audioCtx.createOscillator();
                const gain = this.audioCtx.createGain();

                let freq = 46;
                let duration = 0.08;
                let volume = 0.70;

                if (type === 'light') {
                    freq = 55;
                    duration = 0.045;
                    volume = 0.45;
                } else if (type === 'heavy' || type === 'jackpot') {
                    freq = 36;
                    duration = 0.16;
                    volume = 0.98;
                }

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(18, now + duration);

                gain.gain.setValueAtTime(volume, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

                osc.connect(gain);
                gain.connect(this.audioCtx.destination);

                osc.start(now);
                osc.stop(now + duration + 0.02);
            } catch (e) {}
        }

        // 4. Native iOS App Wrapper Bridge (WKWebView)
        try {
            if (window.webkit && window.webkit.messageHandlers) {
                if (window.webkit.messageHandlers.haptic) {
                    window.webkit.messageHandlers.haptic.postMessage(type);
                } else if (window.webkit.messageHandlers.vibrate) {
                    window.webkit.messageHandlers.vibrate.postMessage(customPattern || type);
                }
            }
        } catch (e) {}
    }

    // [AUDIO] Official V51.0 Sound Profile with Integrated Haptic Triggers
    playSound(type, vol = 1.0) {
        if (!this.isSound) return;
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const now = this.audioCtx.currentTime;
        const o = this.audioCtx.createOscillator(); 
        const g = this.audioCtx.createGain();
        o.connect(g); 
        g.connect(this.audioCtx.destination);
        
        if (type === 'match') { 
            o.type = 'sine'; 
            o.frequency.setValueAtTime(600, now); 
            o.frequency.exponentialRampToValueAtTime(100, now + 0.3); 
            g.gain.setValueAtTime(0.3, now); 
            g.gain.exponentialRampToValueAtTime(0.01, now + 0.3); 
            o.start(); o.stop(now + 0.3); 
            this.triggerHaptic('medium');
        } else if (type === 'move') { 
            o.type = 'square'; o.frequency.setValueAtTime(400, now); 
            g.gain.setValueAtTime(0.005, now); 
            o.start(); o.stop(now + 0.05); 
            this.triggerHaptic('light');
        } else if (type === 'land' || type === 'bounce') { 
            o.type = 'square'; o.frequency.setValueAtTime(300, now); 
            o.frequency.exponentialRampToValueAtTime(80, now + 0.15); 
            g.gain.setValueAtTime(0.26 * vol, now); 
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.15); 
            o.start(); o.stop(now + 0.15); 
            this.triggerHaptic('light');
        } else if (type === 'slide') { 
            o.type = 'triangle'; o.frequency.setValueAtTime(200, now); 
            o.frequency.linearRampToValueAtTime(400, now + 0.1); 
            g.gain.setValueAtTime(0.01, now); 
            o.start(); o.stop(now + 0.1); 
            this.triggerHaptic('light');
        } else if (type === 'reaction_3') {
            o.type = 'sine'; o.frequency.setValueAtTime(200, now);
            o.frequency.exponentialRampToValueAtTime(400, now + 0.2);
            g.gain.setValueAtTime(0.2, now);
            g.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            o.start(); o.stop(now + 0.2);
            this.triggerHaptic('medium');
        } else if (type === 'reaction_4') {
            o.type = 'square'; o.frequency.setValueAtTime(150, now);
            o.frequency.exponentialRampToValueAtTime(300, now + 0.3);
            g.gain.setValueAtTime(0.25, now);
            g.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            o.start(); o.stop(now + 0.3);
            this.triggerHaptic('medium');
        } else if (type === 'reaction_5') {
            o.type = 'sawtooth'; o.frequency.setValueAtTime(100, now);
            o.frequency.exponentialRampToValueAtTime(250, now + 0.4);
            g.gain.setValueAtTime(0.2, now);
            g.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            o.start(); o.stop(now + 0.4);
            this.triggerHaptic('heavy');
        } else if (type === 'reaction_6') {
            o.type = 'triangle'; o.frequency.setValueAtTime(80, now);
            o.frequency.linearRampToValueAtTime(200, now + 0.5);
            g.gain.setValueAtTime(0.3, now);
            g.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            o.start(); o.stop(now + 0.5);
            this.triggerHaptic('heavy');
        } else if (type === 'wall_hit') {
            o.type = 'square'; o.frequency.setValueAtTime(60, now);
            g.gain.setValueAtTime(0.4, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            o.start(); o.stop(now + 0.1);
            this.triggerHaptic('medium');
        } else if (type === 'shudder') {
            o.type = 'sawtooth'; 
            o.frequency.setValueAtTime(45, now);
            o.frequency.linearRampToValueAtTime(30, now + 0.65);
            g.gain.setValueAtTime(0.55, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
            o.start(); o.stop(now + 0.65);
            this.triggerHaptic('heavy');
        } else if (type === 'explode') {
            // Sequential triple-boom explosion sound effect
            const times = [0.0, 0.08, 0.16];
            times.forEach(t => {
                const oExplode = this.audioCtx.createOscillator();
                const gExplode = this.audioCtx.createGain();
                oExplode.connect(gExplode);
                gExplode.connect(this.audioCtx.destination);
                
                oExplode.type = 'sawtooth';
                oExplode.frequency.setValueAtTime(130 - t * 100, now + t);
                oExplode.frequency.exponentialRampToValueAtTime(25, now + t + 0.5);
                
                gExplode.gain.setValueAtTime(0.45, now + t);
                gExplode.gain.exponentialRampToValueAtTime(0.001, now + t + 0.5);
                
                oExplode.start(now + t);
                oExplode.stop(now + t + 0.5);
            });
            
            // Sub bass punch
            const oSub = this.audioCtx.createOscillator();
            const gSub = this.audioCtx.createGain();
            oSub.connect(gSub);
            gSub.connect(this.audioCtx.destination);
            
            oSub.type = 'triangle';
            oSub.frequency.setValueAtTime(55, now);
            oSub.frequency.exponentialRampToValueAtTime(20, now + 0.6);
            
            gSub.gain.setValueAtTime(0.65, now);
            gSub.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            
            oSub.start(); oSub.stop(now + 0.6);
            this.triggerHaptic('heavy', [80, 45, 80, 45, 120]); 
        } else if (type === 'pop') {
            // Rapid block popping sound
            o.type = 'triangle';
            o.frequency.setValueAtTime(140 + Math.random() * 120, now);
            g.gain.setValueAtTime(0.07, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            o.start(); o.stop(now + 0.08);
        } else if (type === 'snap') {
            // Snappy high-frequency click when block fits back into place
            o.type = 'sine';
            o.frequency.setValueAtTime(450 + Math.random() * 250, now);
            o.frequency.exponentialRampToValueAtTime(100, now + 0.04);
            g.gain.setValueAtTime(0.06, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
            o.start(); o.stop(now + 0.04);
        } else if (type === 'char_spin') {
            // mascot character spin music box melody
            if (this.spinGain) {
                try { this.spinGain.disconnect(); } catch (err) {}
            }
            this.spinGain = this.audioCtx.createGain();
            this.spinGain.gain.setValueAtTime(0.24, now);
            this.spinGain.connect(this.audioCtx.destination);
            
            // Sweet music box melody pattern in C-Major pentatonic loops
            const melody = [
                [0.00, 523.25], [0.15, 659.25], [0.30, 783.99], [0.45, 1046.50],
                [0.60, 880.00], [0.75, 783.99], [0.90, 659.25], [1.05, 523.25],
                [1.20, 587.33], [1.35, 659.25], [1.50, 783.99], [1.65, 880.00],
                [1.80, 1046.50], [1.95, 1318.51], [2.10, 1567.98], [2.25, 1318.51],
                [2.40, 1046.50], [2.55, 880.00], [2.70, 783.99], [2.85, 659.25],
                [3.00, 587.33], [3.15, 523.25], [3.30, 659.25], [3.45, 783.99],
                [3.60, 1046.50], [3.75, 1318.51], [3.90, 1567.98], [4.05, 1760.00],
                [4.20, 2093.00], [4.35, 1760.00], [4.50, 1567.98], [4.65, 1318.51]
            ];
            
            melody.forEach(([timeOffset, freq]) => {
                const osc = this.audioCtx.createOscillator();
                const noteGain = this.audioCtx.createGain();
                
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + timeOffset);
                
                noteGain.gain.setValueAtTime(0.0, now + timeOffset);
                noteGain.gain.linearRampToValueAtTime(1.0, now + timeOffset + 0.02);
                noteGain.gain.exponentialRampToValueAtTime(0.001, now + timeOffset + 0.45);
                
                osc.connect(noteGain);
                noteGain.connect(this.spinGain);
                
                osc.start(now + timeOffset);
                osc.stop(now + timeOffset + 0.50);
            });
        } else if (type === 'fade_char_spin') {
            if (this.spinGain) {
                const fadeDur = vol;
                this.spinGain.gain.cancelScheduledValues(now);
                this.spinGain.gain.setValueAtTime(this.spinGain.gain.value || 0.24, now);
                this.spinGain.gain.exponentialRampToValueAtTime(0.001, now + fadeDur);
                const targetGain = this.spinGain;
                setTimeout(() => {
                    try { targetGain.disconnect(); } catch (err) {}
                    if (this.spinGain === targetGain) this.spinGain = null;
                }, fadeDur * 1000 + 100);
            }
        }
    }

    setupPalette() {
        // [v150.2] Static initial set
        this.palette = [
            { id: "fruit_0", color: COLORS[0], img: "apple.png" },
            { id: "fruit_1", color: COLORS[1], img: "banana.png" },
            { id: "fruit_2", color: COLORS[2], img: "cherry.png" },
            { id: "fruit_3", color: COLORS[3], img: "grape.png" },
            { id: "fruit_4", color: COLORS[4], img: "orange.png" },
            { id: "fruit_5", color: COLORS[5], img: "peach.png" },
            { id: "fruit_6", color: COLORS[6], img: "pineapple.png" },
            { id: "fruit_7", color: COLORS[7], img: "strawberry.png" }
        ];
    }

    preloadFruitImages() {
        if (!this.palette) return;
        this.palette.forEach(item => {
            const imgSrc = item && item.img;
            if (imgSrc && !this.imageCache[imgSrc]) {
                const img = new Image();
                img.onload = () => { this.imageCache[imgSrc] = img; };
                img.onerror = () => { console.warn("Preload warning for:", imgSrc); };
                img.src = (window.FRUIT_ASSETS && window.FRUIT_ASSETS[imgSrc]) ? window.FRUIT_ASSETS[imgSrc] : (String(imgSrc).startsWith('data:') ? imgSrc : encodeURI(imgSrc));
            }
        });
    }

    evolvePalette() {
        console.log("♻️ [v150.3] STABLE RE-DRAW INITIATED...");
        const availableIndices = [0, 1, 2, 3, 4, 5, 6].filter(i => !this.palette[i]?.isCustom);
        if (availableIndices.length === 0) {
            console.log("🎨 [CustomCharacterIAP] All 7 custom slots active; keeping custom palette intact.");
            return;
        }
        const idx = availableIndices[Math.floor(Math.random() * availableIndices.length)];
        const oldImg = this.palette[idx].img;
        const current = this.palette.map(p => p.img);
        const unused = this.masterFruitPool.filter(f => !current.includes(f));
        if (unused.length === 0) return;
        const newImg = unused[Math.floor(Math.random() * unused.length)];

        this.palette[idx].img = newImg;

        // Perform stable re-draw on existing canvas
        this.loadCompositeTexture(this.palette[idx].color, newImg, () => {
            const mats = this.materials.get(this.palette[idx].id);
            if (mats && mats[0].map) {
                mats[0].map.needsUpdate = true; // Trigger update on EXISTING texture
                console.log(`✅ [v150.3] RE-DRAWN: ${oldImg} -> ${newImg}`);
            }
            this.healGrid();
        }, this.palette[idx].id);
    }

    setInnerRabbitVideo(fruitImg) {
        if (!this.video || !this.billboardMaterial) return;
        const fName = (fruitImg && !String(fruitImg).startsWith('data:')) ? String(fruitImg).replace('.png', '') : 'strawberry';
        const mapping = {
            blueberry: 'blueberry',
            durian: 'durian',
            kiwi: 'kiwi',
            mangosteen: 'mangosteen',
            orange: 'orange',
            pomegranate: 'pomegranate',
            strawberry: 'strawberry',
            lemon: 'lemon',
            banana: 'lemon'
        };
        const target = mapping[fName] || 'strawberry';
        const targetColor = this.KEY_COLORS[target] || '#00fa00';
        const params = this.CHROMA_PARAMS[target] || { similarity: 60, softness: 25 };

        const hex = targetColor;
        const r = parseInt(hex.slice(1, 3), 16) / 255.0;
        const g = parseInt(hex.slice(3, 5), 16) / 255.0;
        const b = parseInt(hex.slice(5, 7), 16) / 255.0;
        this.billboardMaterial.uniforms.keyColor.value.setRGB(r, g, b);
        this.billboardMaterial.uniforms.similarity.value = params.similarity / 250.0;
        this.billboardMaterial.uniforms.softness.value = params.softness / 250.0;
        this.billboardMaterial.uniforms.spill.value = 0.85;
        this.billboardMaterial.uniforms.protectBody.value = (target === 'lemon' || target === 'strawberry') ? 1.0 : 0.0;

        const targetSrc = `${target}.mp4`;
        if (this._currentRabbitVideo !== targetSrc) {
            this._currentRabbitVideo = targetSrc;
            this.video.src = targetSrc;
            this.video.load();
        }
        if (this.billboardMesh) {
            this.billboardMesh.visible = true;
        }
        this.video.play().catch(() => {});
    }

    selectTargetFruit() {
        this.targetFruit = this.palette[Math.floor(Math.random() * this.palette.length)];
        const imgEl = document.getElementById('target-img');
        if (imgEl) {
            imgEl.style.transform = 'scale(0) rotate(-180deg)';
            setTimeout(() => {
                imgEl.src = (this.targetFruit.isCustom || this.targetFruit.img.startsWith('data:'))
                    ? this.targetFruit.img
                    : encodeURI(this.targetFruit.img);
                imgEl.style.transform = 'scale(1.2) rotate(0deg)';
                setTimeout(() => imgEl.style.transform = 'scale(1)', 300);
            }, 300);
        }
        const nameEl = document.getElementById('target-name-val');
        if (nameEl) {
            const fruitName = this.targetFruit.isCustom
                ? (this.targetFruit.customName || 'MY BLOCK')
                : this.targetFruit.img.replace('.png', '').toUpperCase();
            nameEl.innerText = fruitName;
        }
        if (!this.isCrumbling) {
            this.setInnerRabbitVideo(this.targetFruit ? this.targetFruit.img : 'strawberry.png');
        }
    }

    loadCompositeTexture(color, imgSrc, callback, fruitId = null) {
        let canvas;
        if (fruitId && this.canvasCache.has(fruitId)) {
            canvas = this.canvasCache.get(fruitId);
        } else {
            canvas = document.createElement('canvas');
            canvas.width = canvas.height = 512;
            const initCtx = canvas.getContext('2d');
            initCtx.fillStyle = color;
            initCtx.fillRect(0, 0, 512, 512);
            const initTex = new THREE.CanvasTexture(canvas);
            initTex.colorSpace = 'srgb';
            initTex.needsUpdate = true;
            canvas._threeTex = initTex;
            if (fruitId) this.canvasCache.set(fruitId, canvas);
        }
        if (!canvas._threeTex) {
            const initTex = new THREE.CanvasTexture(canvas);
            initTex.colorSpace = 'srgb';
            initTex.needsUpdate = true;
            canvas._threeTex = initTex;
        }

        // Immediately bind the CanvasTexture synchronously so fMat.map is never null on frame 0
        if (callback) callback(canvas._threeTex);

        const draw = (img) => {
            const ctx = canvas.getContext('2d'); 
            ctx.clearRect(0, 0, 512, 512);
            ctx.fillStyle = color; 
            ctx.fillRect(0, 0, 512, 512);
            if (img && img.width > 0 && img.height > 0) {
                try {
                    const isCustomData = Boolean(imgSrc && String(imgSrc).startsWith('data:'));
                    if (isCustomData) {
                        // Custom photo/character: draw full-bleed 512x512 so it fills the entire rounded cube face
                        ctx.drawImage(img, 0, 0, 512, 512);
                    } else {
                        const box = 480;
                        const scale = Math.min(box / img.width, box / img.height);
                        const dw = img.width * scale;
                        const dh = img.height * scale;
                        const dx = 16 + (box - dw) / 2;
                        const dy = 16 + (box - dh) / 2;
                        ctx.drawImage(img, dx, dy, dw, dh);
                    }
                } catch (e) {
                    console.warn("drawImage failed for", imgSrc, e);
                }
            }
            
            canvas._threeTex.needsUpdate = true;
            const mats = this.materials ? this.materials.get(fruitId) : null;
            if (mats && mats[0]) {
                mats[0].map = canvas._threeTex;
                mats[0].map.needsUpdate = true;
                mats[0].needsUpdate = true;
            }
            if (callback) callback(canvas._threeTex);
        };

        if (this.imageCache[imgSrc] && this.imageCache[imgSrc].width > 0) {
            draw(this.imageCache[imgSrc]);
        } else {
            const img = new Image(); 
            const encodedSrc = (imgSrc && imgSrc.startsWith('data:')) ? imgSrc : encodeURI(imgSrc);
            img.onload = () => {
                this.imageCache[imgSrc] = img;
                draw(img);
            };
            img.onerror = () => {
                console.warn("Image load failed for:", imgSrc, "falling back to strawberry.png");
                if (imgSrc !== "strawberry.png") {
                    const fImg = new Image();
                    fImg.onload = () => {
                        this.imageCache["strawberry.png"] = fImg;
                        draw(fImg);
                    };
                    fImg.src = "strawberry.png";
                } else {
                    draw(null);
                }
            };
            img.src = (window.FRUIT_ASSETS && window.FRUIT_ASSETS[imgSrc]) ? window.FRUIT_ASSETS[imgSrc] : encodedSrc;
        }
    }

    // [VISUAL] Pure Matte Volume Restoration
    setupMaterials() { 
        this.preloadFruitImages();
        this.sharedUniforms = { gridUp: { value: new THREE.Vector3(0, 1, 0) } };
        const onBeforeCompile = (shader) => {
            shader.uniforms.gridUp = this.sharedUniforms.gridUp;
            shader.vertexShader = `uniform vec3 gridUp;\n` + shader.vertexShader;
            shader.vertexShader = shader.vertexShader.replace(
                `#include <begin_vertex>`,
                `#include <begin_vertex>
                vec4 yPos = modelMatrix * vec4(0.0, position.y, 0.0, 1.0);
                vec4 cPos = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
                vec3 yDir = normalize(yPos.xyz);
                vec3 cDir = normalize(cPos.xyz);
                float cos_v = clamp(dot(yDir, gridUp), -1.0, 1.0);
                float cos_c = clamp(dot(cDir, gridUp), -1.0, 1.0);
                float sin_v = sqrt(1.0 - cos_v * cos_v);
                float sin_c = sqrt(1.0 - cos_c * cos_c);
                float taper = sin_v / max(sin_c, 0.0001);
                transformed.x *= taper;
                `
            );
        };
        this.palette.forEach(c => {
            const fMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1.0, metalness: 0 });
            this.loadCompositeTexture(c.color, c.img, (tex) => {
                if (tex) fMat.map = tex;
                if (fMat.map) fMat.map.needsUpdate = true;
                fMat.needsUpdate = true;
            }, c.id);
            const sMat = new THREE.MeshStandardMaterial({ color: c.color, roughness: 1.0, metalness: 0 });
            const bMat = new THREE.MeshStandardMaterial({ color: c.color, roughness: 1.0, metalness: 0 });
            fMat.onBeforeCompile = onBeforeCompile;
            sMat.onBeforeCompile = onBeforeCompile;
            bMat.onBeforeCompile = onBeforeCompile;
            this.materials.set(c.id, [fMat, sMat, bMat]);
        }); 
    }

    // [LIGHTING] High Intensity Masterpiece Lighting
    setupLights() { 
        this.scene.add(new THREE.AmbientLight(0xffffff, 1.4)); 
        const dl = new THREE.DirectionalLight(0xffffff, 1.3); 
        dl.position.set(10, 20, 15); 
        this.scene.add(dl); 
    }

    createCore() { 
        const texImg = (window.FRUIT_ASSETS && window.FRUIT_ASSETS['fruit-bg.png']) ? window.FRUIT_ASSETS['fruit-bg.png'] : 'fruit-bg.png';
        const tex = new THREE.TextureLoader().load(texImg);
        tex.colorSpace = 'srgb';
        // Use THREE.BackSide so the front half of the core sphere is open to the camera,
        // allowing the spinning 3D Rabbit inside (Z=0.2) to be seen whenever front blocks pop or slide!
        const mat = new THREE.MeshBasicMaterial({ map: tex, color: "#666666", side: THREE.BackSide });
        this.coreMesh = new THREE.Mesh(new THREE.SphereGeometry(BOARD.coreRadius - 0.02, 64, 64), mat);
        this.coreMesh.renderOrder = -5;
        this.sphereGroup.add(this.coreMesh); 
        this.particles = []; 
        this.particlePool = new THREE.Group(); 
        this.scene.add(this.particlePool);
    }

    createPieces() {
        const shape = new THREE.Shape(); const size = 1.0, r = BOARD.roundness, s = size / 2 - r;
        shape.moveTo(s, size / 2); shape.absarc(s, s, r, 0, Math.PI / 2, false); shape.absarc(-s, s, r, Math.PI / 2, Math.PI, false); shape.absarc(-s, -s, r, Math.PI, Math.PI * 1.5, false); shape.absarc(s, -s, r, Math.PI * 1.5, Math.PI * 2, false);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: BOARD.cubeD, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 12 }); geo.center();
        const uvAttr = geo.attributes.uv; for (let i = 0; i < uvAttr.count; i++) { uvAttr.setXY(i, uvAttr.getX(i) + 0.5, uvAttr.getY(i) + 0.5); }
        const posAttr = geo.attributes.position, normAttr = geo.attributes.normal, indexAttr = geo.index;
        geo.clearGroups(); const fI = [], sI = [], bI = []; const count = indexAttr ? indexAttr.count : posAttr.count;
        for (let i = 0; i < count; i += 3) {
            const i1 = indexAttr ? indexAttr.getX(i) : i, i2 = indexAttr ? indexAttr.getX(i+1) : i+1, i3 = indexAttr ? indexAttr.getX(i+2) : i+2;
            const z = (posAttr.getZ(i1) + posAttr.getZ(i2) + posAttr.getZ(i3)) / 3, nx = Math.abs(normAttr.getX(i1)), ny = Math.abs(normAttr.getY(i1));
            if (z > 0.245 && nx < 0.05 && ny < 0.05) fI.push(i1, i2, i3); else if (z < -0.2 && nx < 0.05 && ny < 0.05) bI.push(i1, i2, i3); else sI.push(i1, i2, i3);
        }
        geo.setIndex([...fI, ...sI, ...bI]); geo.addGroup(0, fI.length, 0); geo.addGroup(fI.length, sI.length, 1); geo.addGroup(fI.length + sI.length, bI.length, 2);
        const sB = BOARD.coreRadius / BOARD.sphereRadius;
        for (let i = 0; i < posAttr.count; i++) { if (posAttr.getZ(i) < -0.1) { posAttr.setX(i, posAttr.getX(i) * sB); posAttr.setY(i, posAttr.getY(i) * sB); } }
        for (let r = 0; r < BOARD.rows; r++) {
            this.grid[r] = [];
            for (let c = 0; c < BOARD.columns; c++) {
                let type; do { type = this.palette[Math.floor(Math.random() * this.palette.length)]; } while ((c >= 2 && this.grid[r][c-1].type === type.id && this.grid[r][c-2].type === type.id) || (r >= 2 && this.grid[r-1][c].type === type.id && this.grid[r-2][c].type === type.id));
                const piece = { id: `p_${r}_${c}`, type: type.id, mesh: new THREE.Mesh(geo, this.materials.get(type.id)), row: r, col: c, fromRow: r, fromCol: c, toRow: r, toCol: c, animating: false, moveProgress: 0, popScale: 1.0, appearance: 1.0, radialOffset: 0, velocity: 0 };
                this.sphereGroup.add(piece.mesh); this.pieces.push(piece); this.grid[r][c] = piece; this.syncPiece(piece);
            }
        }
    }

    syncPiece(p) {
        const tr = OrbGeometry.getSphereCellTransform(p.row, p.col, this.phis);
        p.mesh.position.copy(tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset)); p.mesh.quaternion.copy(tr.quat);
        const dim = OrbGeometry.getCellDimensions(tr.phi, BOARD.columns);
        const GAP = 0.008;
        const sx = Math.max(0.001, (dim.W - GAP) / 1.12);
        const sy = Math.max(0.001, (dim.H - GAP) / 1.12);
        const fSx = sx * p.popScale * p.appearance; 
        const fSy = sy * p.popScale * p.appearance; 
        p.mesh.scale.set(fSx, fSy, 1.0); p.mesh.visible = p.appearance > 0;
    }

    updateGrid() { 
        for (let r = 0; r < BOARD.rows; r++) this.grid[r].fill(null); 
        this.pieces.forEach(p => { if (p.row >= 0 && p.row < BOARD.rows && p.col >= 0 && p.col < BOARD.columns) this.grid[p.row][p.col] = p; }); 
    }

    // [GAMEPLAY] Satisfying Match Criterion (Z > 1.4)
    checkMatches() {
        if (this.isMatching) return; const matched = new Set();
        const isVisible = (p) => { if (!p) return false; const wp = new THREE.Vector3(); p.mesh.getWorldPosition(wp); return wp.z > 1.4; };
        let maxMatchSize = 0;
        let hasFiveMatch = false;
        for (let r = 0; r < BOARD.rows; r++) { 
            for (let c = 0; c < BOARD.columns; c++) { 
                const p = this.grid[r][c]; if (!p || !isVisible(p)) continue; 
                let run = [p]; for (let k = 1; k < 10; k++) { let nc = (c + k) % BOARD.columns; let np = this.grid[r][nc]; if (np && np.type === p.type) run.push(np); else break; } 
                if (run.length >= 3 && run.every(isVisible)) { 
                    maxMatchSize = Math.max(maxMatchSize, run.length);
                    if (run.length >= 5) hasFiveMatch = true; 
                    run.forEach(p => matched.add(p)); 
                }
            } 
        }
        for (let c = 0; c < BOARD.columns / 2; c++) { 
            const oc = (c + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2, ring = []; 
            for (let r = 0; r < BOARD.rows; r++) ring.push(this.grid[r][c]); for (let r = BOARD.rows - 1; r >= 0; r--) ring.push(this.grid[r][oc]); 
            for (let i = 0; i < rs2; i++) { 
                const p = ring[i]; if (!p || !isVisible(p)) continue; 
                let run = [p]; for (let k = 1; k < 10; k++) { let ni = (i + k) % rs2; let np = ring[ni]; if (np && np.type === p.type) run.push(np); else break; } 
                if (run.length >= 3 && run.every(isVisible)) {
                    maxMatchSize = Math.max(maxMatchSize, run.length);
                    run.forEach(p => matched.add(p)); 
                }
            } 
        }
        if (matched.size > 0) this.handleMatches(matched, hasFiveMatch, maxMatchSize);
    }

    handleMatches(matched, isJackpot = false, maxMatchSize = 3) {
        if (!matched || matched.size === 0) return; this.isMatching = true; 
        
        // Trigger Sphere Reaction
        this.triggerSphereReaction(maxMatchSize);        
        const hasTarget = Array.from(matched).some(p => p.type === this.targetFruit.id);
        let points = matched.size * (hasTarget ? 20 : 10);

        let willTriggerJackpot = false;
        if (isJackpot && !this.jackpotTriggeredThisStage && (this.score + points) >= 300) {
            this.jackpotTriggeredThisStage = true;
            willTriggerJackpot = true;
            points = 60; // 3개 매칭 시(30점)의 2배 적용
            if (hasTarget) points *= 2;
        }

        this.score += points; 

        if (hasTarget && this.isSound) this.playSound('land', 1.2); // Extra sound for target
        
        if (willTriggerJackpot) { 
            const jso = document.getElementById('jackpot-so'); if (jso) { jso.currentTime = 0; jso.play().catch(() => {}); } 
            
            // Get matched fruit img to trigger crumble
            const matchedFruitId = Array.from(matched)[0].type;
            const matchedFruit = this.palette.find(p => p.id === matchedFruitId);
            const fruitImg = matchedFruit ? matchedFruit.img : 'strawberry.png';
            
            setTimeout(() => {
                this.triggerCrumble(fruitImg);
            }, 600);
        }

        document.getElementById('score-val').innerText = String(this.score).padStart(4, '0'); this.playSound('match');
        this.pieces.forEach(p => { p.isPopAnimating = false; p.isMatched = false; }); matched.forEach(p => { p.isMatched = true; p.isPopAnimating = true; p.moveProgress = 0; });
        if (matched.size >= 5) {
            this.triggerHaptic('heavy', [350, 100, 350]); // Very strong
        } else if (matched.size === 4) {
            this.triggerHaptic('medium', [250, 80, 250]); // Stronger
        } else {
            this.triggerHaptic('medium', [180, 80, 180]); // Standard 3-match
        }
        setTimeout(() => { matched.forEach(p => { p.isMatched = true; p.mesh.visible = false; p.isPopAnimating = false; }); this.applyGravity(); this.checkStageClear(); }, 300);
    }

    // [GRAVITY] Waterfall Column Refill System (Fail-Safe & Self-Healing)
    applyGravity() {
        for (let c = 0; c < BOARD.columns; c++) {
            let empty = 0;
            for (let r = BOARD.rows - 1; r >= 0; r--) {
                const p = this.grid[r][c];
                if (p && (p.isMatched || p.isPopAnimating)) { 
                    empty++; 
                    p.row = -100; 
                    p.isMatched = false; 
                    p.isPopAnimating = false; 
                }
                else if (p && empty > 0) { 
                    p.fromRow = p.row; 
                    p.toRow = r + empty; 
                    p.row = p.toRow; 
                    p.moveProgress = 0; 
                    p.animating = true; 
                    p.radialOffset = 0; 
                    p.velocity = 0; 
                    p.fallDelay = 0.16; 
                }
            }
            for (let i = 0; i < empty; i++) {
                let p = this.pieces.find(pc => pc.row === -100);
                if (!p) {
                    p = this.pieces.find(pc => !pc.mesh.visible || pc.row < 0 || pc.row >= BOARD.rows);
                }
                if (!p) {
                    p = this.pieces.find(pc => pc.col === c && pc.row < 0);
                }
                if (!p) continue;

                const t = this.palette[Math.floor(Math.random() * this.palette.length)];
                p.type = t.id; 
                p.mesh.material = this.materials.get(t.id); 
                p.mesh.visible = false; 
                p.col = c; 
                p.fromCol = c; 
                p.toCol = c; 
                p.fromRow = -(i + 1); 
                p.toRow = empty - 1 - i; 
                p.row = p.toRow; 
                p.moveProgress = 0; 
                p.animating = true; 
                p.appearance = 1.0; 
                p.popScale = 1.0; 
                p.radialOffset = 0; 
                p.velocity = 0; 
                p.fallDelay = 0.20 + (i * 0.08); 
            }
        }
        this.updateGrid(); 
        this.playSound('slide'); 
        setTimeout(() => { this.healGrid(); this.isMatching = false; this.checkMatches(); }, 520);
    }

    healGrid() {
        if (!this.grid || !this.materials) return;
        for (let r = 0; r < BOARD.rows; r++) {
            if (!this.grid[r]) this.grid[r] = [];
            for (let c = 0; c < BOARD.columns; c++) {
                let p = this.grid[r][c];
                if (!p || !p.mesh || !p.mesh.visible || p.row !== r || p.col !== c || p.appearance <= 0) {
                    if (!p || !p.mesh) {
                        p = this.pieces.find(pc => pc.row === -100 || !pc.mesh.visible || pc.row < 0);
                        if (p) {
                            p.row = r;
                            p.col = c;
                            this.grid[r][c] = p;
                        }
                    }
                    if (p) {
                        if (!p.type || !this.materials.has(p.type)) {
                            const t = this.palette[Math.floor(Math.random() * this.palette.length)];
                            p.type = t.id;
                        }
                        p.mesh.material = this.materials.get(p.type);
                        p.mesh.visible = true;
                        p.appearance = 1.0;
                        p.popScale = 1.0;
                        p.animating = false;
                        p.radialOffset = 0;
                        p.velocity = 0;
                        this.syncPiece(p);
                    }
                }
            }
        }
    }

    animateInertia(p) {
        const tick = () => { p.velocity = (p.velocity - p.radialOffset * 0.12) * 0.85; p.radialOffset += p.velocity; p.appearance = Math.min(1.0, p.appearance + 0.18); this.syncPiece(p); if (Math.abs(p.radialOffset) < 0.01 && Math.abs(p.velocity) < 0.01 && p.appearance >= 1.0) { p.radialOffset = 0; p.velocity = 0; p.appearance = 1.0; this.syncPiece(p); return; } requestAnimationFrame(tick); }; tick();
    }

    animate() { 
        this.animId = requestAnimationFrame(() => this.animate()); 

        // [DYNAMIC RESIZE DETECTOR] Handle DOM layout shifts (like recipe card show/hide) on next frame
        if (this.container) {
            const currentW = this.container.clientWidth;
            const currentH = this.container.clientHeight;
            if (currentW !== this.lastWidth || currentH !== this.lastHeight) {
                this.lastWidth = currentW;
                this.lastHeight = currentH;
                this.renderer.setSize(currentW, currentH);
                this.updateCameraDistance();
            }
        }

        if (this.isCrumbling) {
            const elapsed = performance.now() - this.crumbleStartTime;
            
            // 1. Bouncing & Shaking phase (0.0s - 1.2s)
            if (elapsed < 1200) {
                const bounceProgress = elapsed / 1200.0;
                const bounceFreq = 4.2; // faster bounce frequency
                const bounceAmp = 0.92; // much higher bouncing amplitude
                
                // Sharp bouncing using power 0.65 for sharp floor contact rebounds (elastic bounce effect)
                const bounceCurve = Math.pow(Math.abs(Math.sin(bounceProgress * Math.PI * bounceFreq)), 0.65);
                
                // Sphere bounces up/down violently, wiggles left/right with increasing frenzy (no decay!)
                const wiggleAmp = 0.03 + 0.18 * bounceProgress; // builds up to 0.21 unit wiggle
                this.sphereAnim.pos.set(
                    (Math.random() - 0.5) * wiggleAmp,
                    bounceCurve * bounceAmp,
                    (Math.random() - 0.5) * wiggleAmp
                );
                
                this.sphereGroup.position.copy(this.sphereAnim.pos);
                this.sphereGroup.position.y += this.getSphereYOffset();
                
                // Roll tilt animation left and right (좌우로 각도를 훨씬 강하게 흔듬)
                const tiltAngle = Math.sin(bounceProgress * Math.PI * 3.5) * 0.35; 
                this.sphereAnim.rot.set(0, 0, tiltAngle);
                this.sphereGroup.rotation.copy(this.sphereAnim.rot);
                
                this.pieces.forEach(p => {
                    if (p.crumble) {
                        // Individual pieces rattle inside, building up to a frenzy right before explosion
                        const jitterAmp = 0.02 + 0.20 * bounceProgress; // builds up to 0.22 unit rattling
                        p.mesh.position.set(
                             p.crumble.startX + (Math.random() - 0.5) * jitterAmp,
                             p.crumble.startY + (Math.random() - 0.5) * jitterAmp,
                             p.crumble.startZ + (Math.random() - 0.5) * jitterAmp
                        );
                    }
                });
            }
            // 2. Collapse & Rise-up phase (2.6s - 13.8s)
            else {
                const SHAKE_PRE_DURATION = 1200;
                const REASSEMBLE_START = 6000;
                const FALL_DURATION = 1100;
                const RISE_DURATION = 800; // Snappy rise
                const GLOBAL_SETTLE_START = 9000; // Extend to 9.0s
                
                // Post-reassembly bounce and wiggle starting at 7300ms (exactly as soon as all pieces are fully assembled)
                if (elapsed >= 7300) {
                    const postProgress = Math.max(0, Math.min(1.0, (elapsed - 7300) / 1700.0));
                    const postDecay = 1.0 - postProgress;
                    const postBounceFreq = 4.2; // Match initial bounce frequency
                    
                    // Snappy power bounce (amplitude matching initial edge)
                    const postBounceCurve = Math.pow(Math.abs(Math.sin(postProgress * Math.PI * postBounceFreq)), 0.65) * 0.92 * postDecay;
                    const postTilt = Math.sin(postProgress * Math.PI * 3.5) * 0.35 * postDecay; // Match initial tilt amplitude
                    
                    // Horizontal wiggling matching initial shake physics
                    const postWiggle = (0.03 + 0.18 * postDecay) * postDecay;
                    this.sphereGroup.position.set(
                        (Math.random() - 0.5) * postWiggle,
                        postBounceCurve + this.getSphereYOffset(),
                        (Math.random() - 0.5) * postWiggle
                    );
                    this.sphereGroup.rotation.set(0, 0, postTilt);
                    
                    // Decaying collision sounds when it hits the bottom (boosted volume)
                    const bounceIdx = Math.floor(postProgress * postBounceFreq);
                    if (bounceIdx > (this.lastSettleBounceIdx || 0)) {
                        this.lastSettleBounceIdx = bounceIdx;
                        this.playSound('bounce', 2.4 * postDecay); // Boosted volume
                    }
                } else {
                    // Keep sphere stationary at (0, 0, 0) during reassembly so blocks can snap in cleanly
                    this.sphereAnim.pos.set(0, 0, 0);
                    this.sphereGroup.position.copy(this.sphereAnim.pos);
                    this.sphereGroup.position.y += this.getSphereYOffset();
                    this.sphereGroup.rotation.set(0, 0, 0);
                }
                
                // Play explosion sound exactly once at the beginning of this phase
                if (!this.hasPlayedExplodeSound) {
                    this.playSound('explode');
                    this.hasPlayedExplodeSound = true;
                }
                
                if (elapsed < REASSEMBLE_START) {
                    // Collapse with hybrid delay sequence
                    const elapsedSinceFall = elapsed - SHAKE_PRE_DURATION;
                    
                    this.pieces.forEach(p => {
                        if (p.crumble) {
                            if (p.crumble.isHidden) {
                                p.crumble.opacity = 0.001;
                                p.mesh.scale.set(0.001, 0.001, 0.001);
                            } else {
                                const pDelay = p.crumble.fallDelay;
                                
                                if (elapsedSinceFall < pDelay) {
                                    // Block hasn't fallen yet, continues to shake/wiggle violently until it pops!
                                    const jitterAmp = 0.22;
                                    p.mesh.position.set(
                                        p.crumble.startX + (Math.random() - 0.5) * jitterAmp,
                                        p.crumble.startY + (Math.random() - 0.5) * jitterAmp,
                                        p.crumble.startZ + (Math.random() - 0.5) * jitterAmp
                                    );
                                    p.mesh.quaternion.copy(p.crumble.startQuat);
                                    p.mesh.scale.set(p.crumble.startScaleX, p.crumble.startScaleY, 1.0);
                                    p.crumble.opacity = 1.0;
                                } else {
                                    // Play pop sound for this block exactly once when it starts falling
                                    if (!p.crumble.hasPlayedPop) {
                                        p.crumble.hasPlayedPop = true;
                                        if (Math.random() < 0.25) {
                                            this.playSound('pop');
                                        }
                                    }
                                    
                                    const progress = Math.max(0, Math.min(1.0, (elapsedSinceFall - pDelay) / FALL_DURATION));
                                    
                                    if (p.crumble.fadeOut) {
                                        // Volcanic explosion: easeOutSeptic (violent fast start, heavy deceleration at end)
                                        const easeOut = 1.0 - Math.pow(1.0 - progress, 6.0);
                                        const volcanoArcY = Math.sin(progress * Math.PI) * 4.2; // shoots up high like a volcano
                                        
                                        const curX = THREE.MathUtils.lerp(p.crumble.startX, p.crumble.targetX, easeOut);
                                        const curY = THREE.MathUtils.lerp(p.crumble.startY, p.crumble.targetY, easeOut) + volcanoArcY;
                                        const curZ = THREE.MathUtils.lerp(p.crumble.startZ, p.crumble.targetZ, easeOut); // targetZ is already far forward past camera
                                        
                                        const targetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.crumble.targetRx, p.crumble.targetRy, p.crumble.targetRz));
                                        const curQuat = p.crumble.startQuat.clone().slerp(targetQuat, progress);
                                        
                                        p.mesh.position.set(curX, curY, curZ);
                                        p.mesh.quaternion.copy(curQuat);
                                        
                                        p.crumble.opacity = Math.max(0.0, 1.0 - progress * 2.5);
                                        const scaleVal = Math.max(0.001, p.crumble.opacity);
                                        p.mesh.scale.set(p.crumble.startScaleX * scaleVal, p.crumble.startScaleY * scaleVal, scaleVal);
                                    } else {
                                        // Play land sound exactly once when it hits the floor
                                        if (progress >= 1.0 && !p.crumble.hasPlayedLand) {
                                            p.crumble.hasPlayedLand = true;
                                            this.playSound('land', 0.22);
                                        }
                                        
                                        // Spill forward to the floor
                                        const easeY = Math.pow(progress, 3);
                                        const easeXZ = 1.0 - Math.pow(1.0 - progress, 3);
                                        
                                        // Massive 3D forward arc trajectory (3.8 units forward)
                                        const forwardArc = Math.sin(progress * Math.PI) * 3.8;
                                        
                                        const curX = THREE.MathUtils.lerp(p.crumble.startX, p.crumble.targetX, easeXZ);
                                        const curY = THREE.MathUtils.lerp(p.crumble.startY, p.crumble.targetY, easeY);
                                        const curZ = THREE.MathUtils.lerp(p.crumble.startZ, p.crumble.targetZ, easeXZ) + forwardArc;
                                        
                                        const targetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.crumble.targetRx, p.crumble.targetRy, p.crumble.targetRz));
                                        const curQuat = p.crumble.startQuat.clone().slerp(targetQuat, progress);
                                        
                                        p.mesh.position.set(curX, curY, curZ);
                                        p.mesh.quaternion.copy(curQuat);
                                        
                                        p.crumble.opacity = 1.0;
                                        p.mesh.scale.set(p.crumble.startScaleX, p.crumble.startScaleY, 1.0);
                                    }
                                }
                            }
                            
                            const mats = Array.isArray(p.mesh.material) ? p.mesh.material : [p.mesh.material];
                            mats.forEach(m => {
                                m.transparent = true;
                                m.depthWrite = p.crumble.opacity >= 0.98;
                                m.opacity = p.crumble.opacity;
                            });
                        }
                    });
                } else if (elapsed < GLOBAL_SETTLE_START) {
                    // Fade out character spin melody over 1.2s when reassembly starts
                    if (!this.hasFadedCharSpin) {
                        this.playSound('fade_char_spin', 1.2);
                        this.hasFadedCharSpin = true;
                    }
                    
                    // Rise up reassembling - reverse paths exactly
                    this.pieces.forEach(p => {
                        if (p.crumble) {
                            if (p.crumble.isHidden) {
                                p.crumble.opacity = 0.001;
                                p.mesh.scale.set(0.001, 0.001, 0.001);
                            } else {
                                // Fast reverse delay matching the row range (6 to 14) and col range (0 to 21)
                                const rFactor = Math.max(0, 14 - p.row);
                                const cFactor = Math.max(0, 21 - p.col);
                                const reverseDelay = rFactor * 45 + cFactor * 10;
                                
                                const riseTime = Math.max(0, elapsed - REASSEMBLE_START - reverseDelay);
                                const pRise = Math.max(0, Math.min(1.0, riseTime / RISE_DURATION));
                                
                                // Play pop sound exactly once when block starts flying back
                                if (pRise > 0 && !p.crumble.hasPlayedRisePop) {
                                    p.crumble.hasPlayedRisePop = true;
                                    if (Math.random() < 0.25) {
                                        this.playSound('pop');
                                    }
                                }
                                // Play high-pitched snap sound exactly once when block successfully snaps back in place
                                if (pRise >= 1.0 && !p.crumble.hasPlayedSnap) {
                                    p.crumble.hasPlayedSnap = true;
                                    this.playSound('snap');
                                }
                                
                                if (pRise === 0) {
                                    p.mesh.position.set(p.crumble.targetX, p.crumble.targetY, p.crumble.targetZ);
                                    const targetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.crumble.targetRx, p.crumble.targetRy, p.crumble.targetRz));
                                    p.mesh.quaternion.copy(targetQuat);
                                    
                                    if (p.crumble.fadeOut) {
                                        p.crumble.opacity = 0.001;
                                        p.mesh.scale.set(0.001, 0.001, 0.001);
                                    } else {
                                        p.crumble.opacity = 1.0;
                                        p.mesh.scale.set(p.crumble.startScaleX, p.crumble.startScaleY, 1.0);
                                    }
                                } else {
                                    if (p.crumble.fadeOut) {
                                        // Volcanic reassembly: easeInSeptic (slow start, extremely fast snap-in at end)
                                        const easeIn = Math.pow(pRise, 6.0);
                                        const volcanoArcY = Math.sin(pRise * Math.PI) * 4.2; // drops down from volcanic height
                                        
                                        const curX = THREE.MathUtils.lerp(p.crumble.targetX, p.crumble.startX, easeIn);
                                        const curY = THREE.MathUtils.lerp(p.crumble.targetY, p.crumble.startY, easeIn) + volcanoArcY;
                                        const curZ = THREE.MathUtils.lerp(p.crumble.targetZ, p.crumble.startZ, easeIn);
                                        
                                        const targetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.crumble.targetRx, p.crumble.targetRy, p.crumble.targetRz));
                                        const curQuat = targetQuat.clone().slerp(p.crumble.startQuat, easeIn);
                                        
                                        p.mesh.position.set(curX, curY, curZ);
                                        p.mesh.quaternion.copy(curQuat);
                                        
                                        p.crumble.opacity = pRise;
                                        p.mesh.scale.set(p.crumble.startScaleX * pRise, p.crumble.startScaleY * pRise, pRise);
                                    } else {
                                        // Rise back from floor in reverse parabolic arc (3.8 units forward)
                                        const easeIn = Math.pow(pRise, 2);
                                        const reverseArc = Math.sin(pRise * Math.PI) * 3.8;
                                        
                                        const curX = THREE.MathUtils.lerp(p.crumble.targetX, p.crumble.startX, easeIn);
                                        const curY = THREE.MathUtils.lerp(p.crumble.targetY, p.crumble.startY, easeIn);
                                        const curZ = THREE.MathUtils.lerp(p.crumble.targetZ, p.crumble.startZ, easeIn) + reverseArc;
                                        
                                        const targetQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(p.crumble.targetRx, p.crumble.targetRy, p.crumble.targetRz));
                                        const curQuat = targetQuat.clone().slerp(p.crumble.startQuat, easeIn);
                                        
                                        p.mesh.position.set(curX, curY, curZ);
                                        p.mesh.quaternion.copy(curQuat);
                                        
                                        p.crumble.opacity = 1.0;
                                        p.mesh.scale.set(p.crumble.startScaleX, p.crumble.startScaleY, 1.0);
                                    }
                                }
                            }
                            
                            const mats = Array.isArray(p.mesh.material) ? p.mesh.material : [p.mesh.material];
                            mats.forEach(m => {
                                m.transparent = true;
                                m.depthWrite = p.crumble.opacity >= 0.98;
                                m.opacity = p.crumble.opacity;
                            });
                        }
                    });
                }
            }
            
            // Sync billboard position to follow sphere Y offset
            if (this.billboardMesh) {
                this.billboardMesh.scale.set(1.0, 1.0, 1.0);
                this.billboardMesh.position.set(this.sphereGroup.position.x, this.getSphereYOffset(), 0.2);
                this.billboardMesh.visible = true;
            }
            
            if (!this.isPaused) this.renderer.render(this.scene, this.camera);
            return;
        }

        this.applyGlobalInertia();
        
        // [NEW] Update Sphere Reaction Animation
        this.updateSphereReaction();
        
        // Apply reaction as absolute offsets since whole-dragging is disabled (and raise the ball block up to utilize space beautifully)
        this.sphereGroup.position.copy(this.sphereAnim.pos);
        this.sphereGroup.position.y += this.getSphereYOffset();
        this.sphereGroup.rotation.set(
            this.sphereAnim.rot.x,
            this.sphereAnim.rot.y,
            this.sphereAnim.rot.z
        );

        // Keep the 3D Rabbit living inside the hollow sphere during normal gameplay!
        if (this.billboardMesh) {
            this.billboardMesh.visible = true;
            this.billboardMesh.scale.set(0.92, 0.92, 1.0);
            this.billboardMesh.position.set(
                this.sphereGroup.position.x,
                this.sphereGroup.position.y,
                0.2
            );
        }

        if (this.sharedUniforms) {
            const up = new THREE.Vector3(0, 1, 0);
            up.applyQuaternion(this.sphereGroup.quaternion).normalize();
            this.sharedUniforms.gridUp.value.copy(up);
        }

        this.pieces.forEach(p => {
            if (p.isPopAnimating) { p.moveProgress = Math.min(1, p.moveProgress + 0.08); const tr = OrbGeometry.getAnimatedTransform(p, this.phis), rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + (3.5 * p.moveProgress)); p.mesh.position.copy(rP); p.mesh.quaternion.copy(tr.quat); const dim = OrbGeometry.getCellDimensions(tr.phi, BOARD.columns); let sc = p.moveProgress < 0.2 ? (1.0 + (0.7 * (p.moveProgress/0.2))) : (1.7 * (1.0-(p.moveProgress-0.2)/0.8)); const GAP = 0.008; const sx = Math.max(0.001, (dim.W - GAP) / 1.12); const sy = Math.max(0.001, (dim.H - GAP) / 1.12); p.mesh.scale.set(sx * Math.max(0.001, sc) * p.appearance, sy * Math.max(0.001, sc) * p.appearance, 0.4); return; }
            if (p.animating && !this.isDragging) { if (p.fallDelay > 0) { p.fallDelay -= 0.016; return; } p.mesh.visible = true; p.moveProgress = Math.min(1, p.moveProgress + 0.22); const tr = OrbGeometry.getAnimatedTransform(p, this.phis), rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset); p.mesh.position.copy(rP); p.mesh.quaternion.copy(tr.quat); const dim = OrbGeometry.getCellDimensions(tr.phi, BOARD.columns); const GAP = 0.008; const sx = Math.max(0.001, (dim.W - GAP) / 1.12); const sy = Math.max(0.001, (dim.H - GAP) / 1.12); p.mesh.scale.set(sx * p.appearance, sy * p.appearance, 1.0); if (p.moveProgress >= 1) { p.animating = false; p.moveProgress = 0; p.fromRow = p.row; p.fromCol = p.col; this.syncPiece(p); if(!this.isDragging) { p.radialOffset = -0.15; p.velocity = 0.3; this.animateInertia(p); this.playSound('bounce', 0.1); } } }
        });
        for (let i = this.particles.length-1; i >= 0; i--) { const p = this.particles[i]; p.life -= 0.04; if (p.life <= 0) { this.particlePool.remove(p.mesh); this.particles.splice(i, 1); } else { p.mesh.position.addScaledVector(p.dir, p.speed); p.mesh.rotation.x += p.rotVel.x; p.mesh.rotation.y += p.rotVel.y; p.mesh.rotation.z += p.rotVel.z; p.mesh.scale.setScalar(Math.max(0.01, p.life)); p.mesh.material.opacity = p.life; } }
        if (!this.isPaused) this.renderer.render(this.scene, this.camera);
    }

    triggerCrumble(fruitImg) {
        if (this.isCrumbling) return;
        this.isCrumbling = true;
        this.crumbleStartTime = performance.now();
        this.isMatching = true; // Block gameplay
        
        // Hide core sphere
        if (this.coreMesh) this.coreMesh.visible = false;
        
        // Find visible pieces closest to the camera (front-facing)
        const visiblePieces = this.pieces.filter(p => {
            const wp = new THREE.Vector3();
            p.mesh.getWorldPosition(wp);
            return wp.z > 0;
        });
        
        // Sort descending by Z position
        visiblePieces.sort((a, b) => {
            const wpA = new THREE.Vector3(), wpB = new THREE.Vector3();
            a.mesh.getWorldPosition(wpA);
            b.mesh.getWorldPosition(wpB);
            return wpB.z - wpA.z;
        });
        
        this.hasPlayedExplodeSound = false; // Reset sound play flag
        this.lastSettleBounceIdx = 0; // Reset settle bounce indices
        
        // Clone materials for independent opacity control
        this.pieces.forEach(p => {
            p.originalMaterials = p.mesh.material;
            if (Array.isArray(p.mesh.material)) {
                p.mesh.material = p.mesh.material.map(m => {
                    const cloned = m.clone();
                    cloned.transparent = true;
                    return cloned;
                });
            } else {
                p.mesh.material = p.mesh.material.clone();
                p.mesh.material.transparent = true;
            }
        });
        
        const landingCount = 14;
        
        // Find visible pieces that are chunky square cubes (row between 6 and 14)
        const visibleCubes = this.pieces.filter(p => {
            const wp = new THREE.Vector3();
            p.mesh.getWorldPosition(wp);
            return wp.z > 0 && p.row >= 6 && p.row <= 14;
        });
        visibleCubes.sort((a, b) => {
            const wpA = new THREE.Vector3(), wpB = new THREE.Vector3();
            a.mesh.getWorldPosition(wpA);
            b.mesh.getWorldPosition(wpB);
            return wpB.z - wpA.z;
        });
        
        const landingIds = new Set(visibleCubes.slice(0, landingCount).map(p => p.id));
        
        // Scatter target positions on the floor to cover the rabbit's feet (x centered, y higher, z closer to billboard at 0.2)
        const floorPositions = [];
        for (let i = 0; i < landingCount; i++) {
            const x = (Math.random() - 0.5) * 2.2;         // centered x from -1.1 to 1.1
            const z = 0.5 + Math.random() * 1.0;           // close in Z (0.5 to 1.5) to physically block rabbit feet
            const y = -2.7 + (Math.random() - 0.5) * 0.15; // y around -2.7 to pile up higher
            floorPositions.push({ x, y, z });
        }
        
        // 2D Relaxation to keep floor targets separated
        const size = 1.08;
        for (let iter = 0; iter < 16; iter++) {
            for (let i = 0; i < landingCount; i++) {
                for (let j = i + 1; j < landingCount; j++) {
                    const dx = floorPositions[i].x - floorPositions[j].x;
                    const dz = floorPositions[i].z - floorPositions[j].z;
                    const dist = Math.sqrt(dx * dx + dz * dz) || 0.01;
                    if (dist < size) {
                        const overlap = size - dist;
                        floorPositions[i].x += (dx / dist) * overlap * 0.5;
                        floorPositions[i].z += (dz / dist) * overlap * 0.5;
                        floorPositions[j].x -= (dx / dist) * overlap * 0.5;
                        floorPositions[j].z -= (dz / dist) * overlap * 0.5;
                    }
                }
            }
        }
        
        // Initialize hybrid crumble animation states with delay calculations
        let landingIdx = 0;
        this.pieces.forEach(p => {
            const wp = new THREE.Vector3();
            p.mesh.getWorldPosition(wp);
            
            // Calculate a top-to-bottom, left-to-right cascade delay (rolling volcano cascade)
            const fallDelay = p.row * 70 + p.col * 20;
            
            // Hide elongated blocks (row < 6 or row > 14) during the entire crumble effect
            const isHidden = (p.row < 6 || p.row > 14);
            
            p.crumble = {
                startX: p.mesh.position.x,
                startY: p.mesh.position.y,
                startZ: p.mesh.position.z,
                startQuat: p.mesh.quaternion.clone(),
                startScaleX: p.mesh.scale.x,
                startScaleY: p.mesh.scale.y,
                hasTarget: true,
                targetX: 0,
                targetY: 0,
                targetZ: 0,
                targetRx: 0,
                targetRy: 0,
                targetRz: 0,
                fadeOut: false,
                opacity: isHidden ? 0.001 : 1.0,
                fallDelay: fallDelay,
                isHidden: isHidden,
                hasPlayedPop: false,
                hasPlayedLand: false
            };
            
            if (!isHidden) {
                if (landingIds.has(p.id) && landingIdx < floorPositions.length) {
                    // Land on the floor (spill forward to cover feet)
                    const spot = floorPositions[landingIdx++];
                    p.crumble.targetX = spot.x;
                    p.crumble.targetY = spot.y;
                    p.crumble.targetZ = spot.z;
                    p.crumble.targetRx = (Math.random() - 0.5) * 0.3;
                    p.crumble.targetRy = (Math.random() > 0.5 ? Math.PI : 0) + (Math.random() - 0.5) * 0.6;
                    p.crumble.targetRz = (Math.random() - 0.5) * 0.3;
                } else {
                    // Explode radially and fly OUT towards the user (Z direction past camera)
                    const dir = wp.clone().normalize();
                    p.crumble.targetX = (Math.random() - 0.5) * 12.0; // spread wide
                    p.crumble.targetY = (Math.random() - 0.5) * 12.0; // spread high
                    p.crumble.targetZ = 8.5 + Math.random() * 3.5;    // fly past the camera at Z=7.5
                    p.crumble.targetRx = (Math.random() - 0.5) * 5.0;
                    p.crumble.targetRy = (Math.random() - 0.5) * 5.0;
                    p.crumble.targetRz = (Math.random() - 0.5) * 5.0;
                    p.crumble.fadeOut = true;
                }
            }
        });
        
        // Set video settings with safe fruit mapping & fallback
        this.setInnerRabbitVideo(fruitImg);
        
        // Delay video play until fall starts (1200ms of shake phase)
        if (this.videoPlayTimer) clearTimeout(this.videoPlayTimer);
        this.videoPlayTimer = setTimeout(() => {
            this.video.play().catch(err => console.log("Video play error:", err));
        }, 1200);
        
        // Play sounds
        this.playSound('shudder');
        this.hasFadedCharSpin = false; // Reset spin music fade state
        if (this.crumbleAudioTimer) clearTimeout(this.crumbleAudioTimer);
        this.crumbleAudioTimer = setTimeout(() => {
            this.playCrumbleSound();
            this.playSound('char_spin'); // Play music box melody while character is active
        }, 1200);
        
        // Settle timer
        if (this.settleTimer) clearTimeout(this.settleTimer);
        this.settleTimer = setTimeout(() => {
            this.resetCrumble();
        }, 9600);
    }

    resetCrumble() {
        this.isCrumbling = false;
        this.isMatching = false;
        this.hasPlayedExplodeSound = false; // Reset explode flag
        if (this.settleTimer) clearTimeout(this.settleTimer);
        if (this.videoPlayTimer) clearTimeout(this.videoPlayTimer);
        if (this.crumbleAudioTimer) clearTimeout(this.crumbleAudioTimer);
        
        if (this.coreMesh) this.coreMesh.visible = true;
        if (this.billboardMesh) {
            this.billboardMesh.visible = true;
            this.billboardMesh.scale.set(0.92, 0.92, 1.0);
        }
        if (this.video && this.video.paused) {
            this.video.play().catch(() => {});
        }
        
        // Reset sphere physics animations to perfectly upright orientation
        if (this.sphereAnim) {
            if (this.sphereAnim.pos) this.sphereAnim.pos.set(0, 0, 0);
            if (this.sphereAnim.rot) this.sphereAnim.rot.set(0, 0, 0);
            if (this.sphereAnim.vel) this.sphereAnim.vel.set(0, 0, 0);
            if (this.sphereAnim.rotSpeed) this.sphereAnim.rotSpeed.set(0, 0, 0);
            this.sphereAnim.type = null;
        }
        if (this.sphereGroup) {
            this.sphereGroup.position.set(0, this.getSphereYOffset(), 0);
            this.sphereGroup.rotation.set(0, 0, 0);
        }
        
        // Restore original materials and resets positions/offsets
        this.pieces.forEach(p => {
            if (p.originalMaterials) {
                p.mesh.material = p.originalMaterials;
                p.originalMaterials = null;
            }
            p.radialOffset = 0;
            p.appearance = 1.0;
            p.popScale = 1.0;
            p.animating = false;
            p.crumble = null;
            this.syncPiece(p);
        });
        this.healGrid();
        
        // Reset Dev Button UI
        const btn = document.getElementById('dev-crumble-btn');
        if (btn) {
            btn.innerText = '💥 무너짐 테스트';
            btn.style.background = 'linear-gradient(to right, #f43f5e, #eab308)';
        }
    }

    playCrumbleSound() {
        if (!this.isSound) return;
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const ctx = this.audioCtx;
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        
        // Continuous 7.3 seconds background rumble (from 1200ms explosion to 8500ms settle transition)
        const duration = 7.3;
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, now);
        filter.frequency.exponentialRampToValueAtTime(10, now + (duration - 0.1));
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (duration - 0.1));
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + duration);
    }

    updateDevChroma() {
        if (!this.billboardMaterial) return;
        
        const hex = document.getElementById('dev-keycolor-picker').value;
        const similarity = parseInt(document.getElementById('dev-similarity-slider').value);
        const softness = parseInt(document.getElementById('dev-softness-slider').value);
        const spill = parseFloat(document.getElementById('dev-spill-slider').value);
        
        // Manual hex parsing to raw RGB floats to completely bypass Three.js sRGB -> Linear conversion
        const r = parseInt(hex.slice(1, 3), 16) / 255.0;
        const g = parseInt(hex.slice(3, 5), 16) / 255.0;
        const b = parseInt(hex.slice(5, 7), 16) / 255.0;
        this.billboardMaterial.uniforms.keyColor.value.setRGB(r, g, b);
        
        this.billboardMaterial.uniforms.similarity.value = similarity / 250.0;
        this.billboardMaterial.uniforms.softness.value = softness / 250.0;
        this.billboardMaterial.uniforms.spill.value = spill;
    }
    
    applyGlobalInertia() {
        if (this.isMatching || this.isDragging || Math.abs(this.spinVelocity) < 0.08) { 
            if (this.spinVelocity !== 0) { 
                this.spinVelocity = 0; 
                this.updateGrid(); 
                this.checkMatches(); 
            } 
            return; 
        }
        this.spinProgress += Math.abs(this.spinVelocity) * 0.09; // Smoother progress
        if (this.spinProgress >= 1.0) {
            const dr = Math.sign(this.spinVelocity);
            const old = this.grid.map(r => [...r]);
            const ri = this.activePiece?.row, ac = this.activePiece?.col;
            if (this.dragMode === 'row' && ri !== undefined) {
                for (let c = 0; c < BOARD.columns; c++) {
                    let p = old[ri][c];
                    let nc = (c + dr + BOARD.columns) % BOARD.columns;
                    this.grid[ri][nc] = p; p.col = nc;
                }
            } else if (this.dragMode === 'col' && ac !== undefined) {
                const oc = (ac + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2;
                for (let r = 0; r < BOARD.rows; r++) {
                    [ac, oc].forEach(c => {
                        let rI = c === ac ? r : (rs2 - 1 - r), nI = (rI + dr + rs2) % rs2, p = old[r][c];
                        if (nI < BOARD.rows) { p.row = nI; p.col = ac; this.grid[nI][ac] = p; }
                        else { p.row = rs2 - 1 - nI; p.col = oc; this.grid[p.row][oc] = p; }
                    });
                }
            }
            this.spinProgress -= 1.0;
            this.playSound('move', 0.04);
        }
        this.pieces.forEach(p => {
            const aC = this.activePiece?.col, oC = (aC + BOARD.columns / 2) % BOARD.columns;
            if ((this.dragMode === 'row' && p.row === this.activePiece?.row) || (this.dragMode === 'col' && (p.col === aC || p.col === oC))) {
                p.animating = true;
                p.moveProgress = this.spinProgress;
            }
        });
        this.spinVelocity *= 0.955; // Reduced friction for better glide
    }

    spawnBurst(pos, color) {
        if (this.particles.length > 600) return; const count = 15;
        const mat = new THREE.MeshBasicMaterial({ color: color, transparent: true }); const geo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
        for(let i=0; i<count; i++) {
            const p = new THREE.Mesh(geo, mat.clone()); p.position.copy(pos); p.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, Math.random()*Math.PI);
            const dir = new THREE.Vector3(Math.random()-0.5, Math.random()-0.5, Math.random()-0.5).normalize();
            this.particles.push({ mesh: p, dir: dir, speed: 0.1 + Math.random() * 0.15, life: 1.0, rotVel: new THREE.Vector3(Math.random()*0.2, Math.random()*0.2, Math.random()*0.2) });
            this.particlePool.add(p);
        }
    }

    showJackpot() { 
        this.isJackpotRunning = true;
        const overlay = document.getElementById('jackpot-overlay'); 
        if (overlay) {
            // Re-trigger CSS animation
            const container = overlay.querySelector('.jackpot-3d-container');
            if (container) {
                container.style.animation = 'none';
                container.offsetHeight; /* trigger reflow */
                container.style.animation = null; 
            }
            overlay.style.display = 'flex'; 
        }
        
        // Premium Fanfare
        const fan = document.getElementById('shutter-so'); // Backup if jackpot-so missing
        const jso = document.getElementById('jackpot-so') || fan;
        if (jso) { jso.currentTime = 0; jso.play().catch(() => {}); }

        for(let i=0; i<8; i++) { 
            setTimeout(() => { 
                const pos = new THREE.Vector3((Math.random()-0.5)*4, (Math.random()-0.5)*4, 3); 
                this.spawnBurst(pos, "#fbbf24"); 
                this.spawnBurst(pos, "#f43f5e"); 
            }, i * 200); 
        } 
        
        // Auto trigger after 1.2s (wait for overlay to fully disappear)
        setTimeout(() => {
            if (overlay) overlay.style.display = 'none'; 
            
            // Give a tiny extra pause for the user to refocus before combo starts
            setTimeout(() => {
                this.runJackpotCombo(); 
            }, 100);
        }, 1200);
    }

    runJackpotCombo() { 
        let count = 0; 
        const sequence = ['row', 'col', 'row', 'col']; // Exactly 2 horizontal, 2 vertical
        const jackpotTask = () => {
            if (count >= 4) {
                const waitAndClear = () => {
                    if (this.isMatching || this.pieces.some(p => p.animating)) {
                        setTimeout(waitAndClear, 200);
                    } else {
                        setTimeout(() => {
                            this.isJackpotRunning = false;
                            this.showStageClear();
                        }, 500);
                    }
                };
                waitAndClear();
                return;
            }

            // Finger Swipe Simulation (Human speed)
            this.dragMode = sequence[count];
            
            // Find the front-center column currently facing the camera
            let frontC = 0;
            let maxZ = -Infinity;
            for (let c = 0; c < BOARD.columns; c++) {
                const p = this.grid[Math.floor(BOARD.rows / 2)][c];
                if (p && p.mesh) {
                    const wp = new THREE.Vector3();
                    p.mesh.getWorldPosition(wp);
                    if (wp.z > maxZ) { maxZ = wp.z; frontC = c; }
                }
            }
            
            // Limit ci to inner columns. Row match uses 4 pieces (frontC-1 to frontC+2).
            // Col match uses 1 column (exactly frontC).
            const ci = this.dragMode === 'row' ? (frontC - 1 + BOARD.columns) % BOARD.columns : frontC;
            
            // Limit ri to inner rows (exclude top 2 and bottom 2).
            // For row match, ri can be 2 to 18.
            // For col match (4 pieces vertically), ri can be 2 to 15.
            const ri = this.dragMode === 'row' 
                ? Math.floor(Math.random() * 17) + 2 
                : Math.floor(Math.random() * 14) + 2;
                
            this.activePiece = this.grid[ri][ci];
            
            // Kinetic Swipe Animation
            let progress = 0;
            const speed = 0.012; // Much slower speed to match a human finger drag visually
            const dir = 1;

            // Pre-calculate target positions to avoid animate() interference
            this.pieces.forEach(p => {
                const aC = ci, oC = (aC + BOARD.columns / 2) % BOARD.columns;
                let m = false;
                if (this.dragMode === 'row' && p.row === ri) {
                    p.fromRow = p.row; p.fromCol = p.col;
                    p.toRow = p.row; p.toCol = (p.col + dir + BOARD.columns) % BOARD.columns;
                    m = true;
                } else if (this.dragMode === 'col' && (p.col === aC || p.col === oC)) {
                    const rs2 = BOARD.rows * 2;
                    let rI = p.col === aC ? p.row : (rs2 - 1 - p.row), nI = (rI + dir + rs2) % rs2;
                    p.fromRow = p.row; p.fromCol = p.col;
                    if (nI < BOARD.rows) { p.toRow = nI; p.toCol = aC; } else { p.toRow = rs2 - 1 - nI; p.toCol = oC; }
                    m = true;
                }
                p.isJackpotMoving = m;
            });

            const swipe = () => {
                progress += speed;
                if (progress >= 1.0) {
                    // Apply Shift
                    const old = this.grid.map(r => [...r]);
                    if (this.dragMode === 'row') {
                        for (let c = 0; c < BOARD.columns; c++) {
                            let p = old[ri][c];
                            let nc = (c + dir + BOARD.columns) % BOARD.columns;
                            this.grid[ri][nc] = p; p.col = nc; p.row = ri;
                        }
                    } else {
                        const ac = ci, oc = (ac + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2;
                        for (let r = 0; r < BOARD.rows; r++) {
                            [ac, oc].forEach(c => {
                                let rI = c === ac ? r : (rs2 - 1 - r), nI = (rI + dir + rs2) % rs2, p = old[r][c];
                                if (nI < BOARD.rows) { p.row = nI; p.col = ac; this.grid[nI][ac] = p; }
                                else { p.row = rs2 - 1 - nI; p.col = oc; this.grid[p.row][oc] = p; }
                            });
                        }
                    }
                    this.updateGrid();
                    
                    // Force a guaranteed 4-match for satisfying visual scoring
                    const tId = this.targetFruit.id;
                    if (this.dragMode === 'row') {
                        for(let k=0; k<4; k++) {
                            const nc = (ci + k) % BOARD.columns;
                            const p = this.grid[ri][nc];
                            if(p) { p.type = tId; p.mesh.material = this.materials.get(tId); }
                        }
                    } else {
                        for(let k=0; k<4; k++) {
                            const nr = (ri + k);
                            if(nr < BOARD.rows) {
                                const p = this.grid[nr][ci];
                                if(p) { p.type = tId; p.mesh.material = this.materials.get(tId); }
                            }
                        }
                    }

                    this.pieces.forEach(p => { 
                        if (p.isJackpotMoving) {
                            p.isJackpotMoving = false;
                            p.animating = true;
                            p.moveProgress = 1.0; 
                        }
                    });
                    
                    this.playSound('move', 0.15);
                    
                    setTimeout(() => {
                        this.checkMatches(); // Trigger the satisfying pop and score!
                        count++;
                        const nextSwipe = () => {
                            if (this.isMatching || this.pieces.some(p => p.animating)) {
                                setTimeout(nextSwipe, 200);
                            } else {
                                setTimeout(jackpotTask, 400); // Brief pause before next finger swipe
                            }
                        };
                        nextSwipe();
                    }, 100);
                } else {
                    // Animate manually so global animate() doesn't speed it up
                    const rFront = BOARD.sphereRadius + (BOARD.cubeD ? BOARD.cubeD / 2 : 0.2);
                    this.pieces.forEach(p => {
                        if (p.isJackpotMoving) {
                            p.moveProgress = progress;
                            const tr = OrbGeometry.getAnimatedTransform(p, this.phis);
                            const rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset);
                            p.mesh.position.copy(rP); p.mesh.quaternion.copy(tr.quat);
                            const dim = OrbGeometry.getCellDimensions(tr.phi, BOARD.columns);
                            const GAP = 0.008;
                            const sx = Math.max(0.001, (dim.W - GAP) / 1.12);
                            const sy = Math.max(0.001, (dim.H - GAP) / 1.12);
                            p.mesh.scale.set(sx * p.appearance, sy * p.appearance, 1.0);
                        }
                    });
                    requestAnimationFrame(swipe);
                }
            };
            swipe();
        };
        jackpotTask();
    }
    triggerSphereReaction(size) {
        this.sphereAnim.time = 0;
        this.sphereAnim.pos.set(0,0,0);
        this.sphereAnim.rot.set(0,0,0);
        this.sphereAnim.shudder = 0;

        if (size === 3) {
            this.sphereAnim.type = '3';
            this.sphereAnim.duration = 1.0;
            this.playSound('reaction_3');
        } else if (size === 4) {
            this.sphereAnim.type = '4';
            this.sphereAnim.duration = 1.3;
            this.playSound('reaction_4');
        } else if (size === 5) {
            this.sphereAnim.type = '5';
            this.sphereAnim.duration = 1.6;
            this.playSound('reaction_5');
        } else if (size >= 6) {
            this.sphereAnim.type = '6';
            this.sphereAnim.duration = 3.5;
            // Random initial velocity for billiard effect
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.12; // Slightly slower speed too
            this.sphereAnim.vel.set(Math.cos(angle) * speed, Math.sin(angle) * speed, 0);
            this.playSound('reaction_6');
        }
    }

    updateSphereReaction() {
        if (!this.sphereAnim.type) return;
        this.sphereAnim.time += 0.016; 
        const t = this.sphereAnim.time;
        const dur = this.sphereAnim.duration;

        if (t >= dur) {
            this.sphereAnim.type = null;
            this.sphereAnim.pos.set(0,0,0);
            this.sphereAnim.rot.set(0,0,0);
            return;
        }

        const p = t / dur;
        const getAsymBounce = (bp) => {
            // Asymmetric: 70% of time going up, 30% falling down
            return bp < 0.7 ? Math.sin((bp / 0.7) * Math.PI / 2) : Math.cos(((bp - 0.7) / 0.3) * Math.PI / 2);
        };

        if (this.sphereAnim.type === '3') {
            const bp = ( (t * 2) / dur ) % 1;
            const bounce = getAsymBounce(bp) * 1.0 * (1 - p);
            this.sphereAnim.pos.y = bounce;
            this.sphereAnim.rot.z = Math.sin(t * Math.PI * 8 / dur) * 0.08 * (1 - p);
        } else if (this.sphereAnim.type === '4') {
            const bp = ( (t * 2) / dur ) % 1;
            const bounce = getAsymBounce(bp) * 1.6 * (1 - p);
            this.sphereAnim.pos.y = bounce;
            this.sphereAnim.rot.x = Math.sin(t * Math.PI * 6 / dur) * 0.15 * (1 - p);
            this.sphereAnim.rot.z = Math.cos(t * Math.PI * 6 / dur) * 0.15 * (1 - p);
        } else if (this.sphereAnim.type === '5') {
            const bp = ( (t * 2) / dur ) % 1;
            const bounce = getAsymBounce(bp) * 2.2 * (1 - p);
            this.sphereAnim.pos.x = bounce * 0.7;
            this.sphereAnim.pos.y = bounce * 0.7;
            this.sphereAnim.rot.y = Math.sin(t * Math.PI * 10 / dur) * 0.2 * (1 - p);
        } else if (this.sphereAnim.type === '6') {
            // Billiard ball effect
            if (t < dur * 0.8) {
                this.sphereAnim.pos.add(this.sphereAnim.vel);
                // Bounds check (approx screen edge)
                const bx = 3.5, by = 5.0;
                if (Math.abs(this.sphereAnim.pos.x) > bx) {
                    this.sphereAnim.pos.x = Math.sign(this.sphereAnim.pos.x) * bx;
                    this.sphereAnim.vel.x *= -1;
                    this.playSound('wall_hit');
                }
                if (Math.abs(this.sphereAnim.pos.y) > by) {
                    this.sphereAnim.pos.y = Math.sign(this.sphereAnim.pos.y) * by;
                    this.sphereAnim.vel.y *= -1;
                    this.playSound('wall_hit');
                }
                // Rolling rotation
                this.sphereAnim.rot.x += this.sphereAnim.vel.y * 0.5;
                this.sphereAnim.rot.y += this.sphereAnim.vel.x * 0.5;
            } else {
                // Final Shudder
                if (this.sphereAnim.shudder === 0) {
                    this.sphereAnim.shudder = 1;
                    this.playSound('shudder');
                }
                const subP = (t - dur * 0.8) / (dur * 0.2);
                const jitter = 0.1 * (1 - subP);
                this.sphereAnim.pos.x = (Math.random() - 0.5) * jitter;
                this.sphereAnim.pos.y = (Math.random() - 0.5) * jitter;
                // Glide back to center
                this.sphereAnim.pos.lerp(new THREE.Vector3(0,0,0), 0.1);
            }
        }
    }

    setupEvents() { 
        const el = this.renderer.domElement; 
        el.addEventListener("pointerdown", e => this.onDown(e)); 
        window.addEventListener("pointermove", e => this.onMove(e)); 
        window.addEventListener("pointerup", () => this.onUp()); 
        window.addEventListener("resize", () => this.resizeRenderer()); 
        window.addEventListener("orientationchange", () => {
            setTimeout(() => this.resizeRenderer(), 80);
            setTimeout(() => this.resizeRenderer(), 420);
        });
        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", () => this.resizeRenderer());
            window.visualViewport.addEventListener("scroll", () => this.resizeRenderer());
        }
        document.getElementById('toggle-sound').addEventListener('click', (e) => { 
            this.isSound = !this.isSound; 
            e.target.innerText = this.isSound ? "ON" : "OFF"; 
            e.target.classList.toggle('active', this.isSound); 
        }); 
        document.getElementById('toggle-vibrate').addEventListener('click', (e) => { 
            this.isVibrate = !this.isVibrate; 
            e.target.innerText = this.isVibrate ? "ON" : "OFF"; 
            e.target.classList.toggle('active', this.isVibrate); 
        }); 
        const resetHandler = () => { 
            this.resetGame(); 
            document.getElementById('settings-overlay').classList.add('hidden'); 
        }; 
        document.getElementById('game-reset-btn').addEventListener('click', resetHandler); 
        document.getElementById('reset-btn-hud').addEventListener('click', resetHandler); 
        document.getElementById('settings-btn-hud').addEventListener('click', () => document.getElementById('settings-overlay').classList.remove('hidden')); 
        document.getElementById('close-settings-btn').addEventListener('click', () => document.getElementById('settings-overlay').classList.add('hidden')); 
        const pBtn = document.getElementById('photo-btn-hud'); 
        if (pBtn) pBtn.addEventListener('click', (e) => { 
            e.preventDefault(); 
            if (window.photoZone) window.photoZone.open(); 
        }); 
    }
    resetGame() {
        if (this.pieces) {
            this.pieces.forEach(p => {
                if (p.mesh) this.sphereGroup.remove(p.mesh);
            });
        }
        this.pieces = [];
        this.grid = [];
        this.score = 0;
        this.stage = 1;
        this.jackpotTriggeredThisStage = false;
        this.isMatching = false;
        this.isCrumbling = false;
        if (this.coreMesh) this.coreMesh.visible = true;
        if (this.billboardMesh) {
            this.billboardMesh.visible = true;
            this.billboardMesh.scale.set(0.92, 0.92, 1.0);
        }
        if (this.videoPlayTimer) clearTimeout(this.videoPlayTimer);
        if (this.crumbleAudioTimer) clearTimeout(this.crumbleAudioTimer);
        if (this.settleTimer) clearTimeout(this.settleTimer);
        
        const scoreEl = document.getElementById('score-val');
        if (scoreEl) scoreEl.innerText = '0000';
        
        const stageEl = document.getElementById('stage-val');
        if (stageEl) stageEl.innerText = '01';
        
        this.setupPalette();
        if (window.orbMonetization) {
            window.orbMonetization.applyCustomPaletteToEngine(this);
        }
        this.createPieces();
        this.selectTargetFruit();
        
        if (window.updateRecipeCard) {
            window.updateRecipeCard(1);
        }
        
        const settingsOverlay = document.getElementById('settings-overlay');
        if (settingsOverlay) settingsOverlay.classList.add('hidden');
    }
    pause() { this.isPaused = true; }
    resume() { this.isPaused = false; }
    onDown(e) { 
        if (e.cancelable) e.preventDefault();
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); 
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume(); 
        if (this.video && this.video.paused) {
            this.video.play().catch(() => {});
        }
        if (this.isMatching || this.pieces.some(p => p.animating)) return; 
        const rect = this.container.getBoundingClientRect(); 
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        this.scene.updateMatrixWorld(true);
        let ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera({ 
            x: ((clientX - rect.left) / rect.width) * 2 - 1, 
            y: ndcY
        }, this.camera); 
        const hits = this.raycaster.intersectObjects(this.pieces.map(p => p.mesh)); 
        if (hits.length > 0) { 
            const clicked = this.pieces.find(pc => pc.mesh === hits[0].object); 
            if(!clicked || !clicked.mesh.visible) return; 
            this.isDragging = true; 
            this.dragMode = null; 
            this.dragStartPos.set(clientX, clientY); 
            this.lastDragPos.copy(this.dragStartPos); 
            this.dragStartTime = Date.now(); 
            this.dragVelocity = 0; 
            this.activePiece = clicked; 
            this.playSound('move'); 
        } else { 
            // this.isDraggingWhole = true; // Locked puzzle movement on desktop
            this.lastDragPos.set(clientX, clientY);
        } 
    }
    onMove(e) {
        if (!this.isDragging || !this.activePiece || this.isMatching) return;
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
        
        const activePhi = this.phis && this.phis[this.activePiece.row] !== undefined ? this.phis[this.activePiece.row] : Math.PI / 2;
        const SENS = this.dragMode === 'row' ? 40 * Math.max(0.35, Math.sin(activePhi)) : 40;
        
        let dist = (this.dragMode === 'row' ? (clientX - this.dragStartPos.x) : (clientY - this.dragStartPos.y));
        if (!this.dragMode) {
            if (Math.abs(clientX - this.dragStartPos.x) > 10 || Math.abs(clientY - this.dragStartPos.y) > 10) {
                this.dragMode = Math.abs(clientX - this.dragStartPos.x) > Math.abs(clientY - this.dragStartPos.y) ? 'row' : 'col';
            }
            return;
        }
        let moveStep = dist / SENS;
        const sS = Math.trunc(moveStep);
        if (sS !== 0) {
            const dr = Math.sign(sS);
            for (let i = 0; i < Math.abs(sS); i++) {
                const old = this.grid.map(r => [...r]);
                if (this.dragMode === 'row') {
                    const ri = this.activePiece.row;
                    for (let c = 0; c < BOARD.columns; c++) {
                        let p = old[ri][c];
                        let nc = (c + dr + BOARD.columns) % BOARD.columns;
                        this.grid[ri][nc] = p;
                        p.col = nc;
                    }
                } else {
                    const ac = this.activePiece.col, oc = (ac + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2;
                    for (let r = 0; r < BOARD.rows; r++) {
                        [ac, oc].forEach(c => {
                            let rI = c === ac ? r : (rs2 - 1 - r), nI = (rI + dr + rs2) % rs2, p = old[r][c];
                            if (nI < BOARD.rows) {
                                p.row = nI;
                                p.col = ac;
                                this.grid[nI][ac] = p;
                            } else {
                                p.row = rs2 - 1 - nI;
                                p.col = oc;
                                this.grid[p.row][oc] = p;
                            }
                        });
                    }
                }
                this.updateGrid();
                this.pieces.forEach(p => {
                    p.fromRow = p.row;
                    p.fromCol = p.col;
                    p.moveProgress = 0;
                });
                this.dragStartPos.x += (this.dragMode === 'row' ? (dr * SENS) : 0);
                this.dragStartPos.y += (this.dragMode === 'col' ? (dr * SENS) : 0);
                this.playSound('move');
            }
            dist = (this.dragMode === 'row' ? (clientX - this.dragStartPos.x) : (clientY - this.dragStartPos.y));
            moveStep = dist / SENS;
        }
        const now = Date.now();
        const dt = now - this.dragStartTime;
        if (dt > 10) {
            const currentDist = (this.dragMode === 'row' ? (clientX - this.lastDragPos.x) : (clientY - this.lastDragPos.y));
            this.dragVelocity = (currentDist / dt) * 16;
            this.lastDragPos.set(clientX, clientY);
            this.dragStartTime = now;
        }
        this.pieces.forEach(p => {
            const aC = this.activePiece.col, oC = (aC + BOARD.columns / 2) % BOARD.columns;
            let m = false;
            const dir = Math.sign(moveStep) || 1;
            if (this.dragMode === 'row' && p.row === this.activePiece.row) {
                p.toCol = (p.col + dir + BOARD.columns) % BOARD.columns;
                p.toRow = p.row;
                m = true;
            } else if (this.dragMode === 'col' && (p.col === aC || p.col === oC)) {
                const rs2 = BOARD.rows * 2;
                let rI = p.col === aC ? p.row : (rs2 - 1 - p.row), nI = (rI + dir + rs2) % rs2;
                if (nI < BOARD.rows) {
                    p.toRow = nI;
                    p.toCol = aC;
                } else {
                    p.toRow = rs2 - 1 - nI;
                    p.toCol = oC;
                }
                m = true;
            }
            if (m) {
                p.isMoving = true;
                p.moveProgress = Math.abs(moveStep % 1);
                p.fromRow = p.row;
                p.fromCol = p.col;
                const tr = OrbGeometry.getAnimatedTransform(p, this.phis);
                const rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset);
                p.mesh.position.copy(rP);
                p.mesh.quaternion.copy(tr.quat);
                const dim = OrbGeometry.getCellDimensions(tr.phi, BOARD.columns);
                const GAP = 0.008;
                const sx = Math.max(0.001, (dim.W - GAP) / 1.12);
                const sy = Math.max(0.001, (dim.H - GAP) / 1.12);
                p.mesh.scale.set(sx * p.appearance, sy * p.appearance, 1.0);
            } else {
                this.syncPiece(p);
            }
        });
    }
    onUp() { 
        if (this.isDraggingWhole) { 
            this.isDraggingWhole = false; 
            return; 
        } 
        if (this.isDragging) { 
            let moved = false; 
            this.pieces.forEach(p => { 
                if (p.isMoving) { 
                    moved = true; 
                    const f = p.moveProgress > 0.5; 
                    p.row = f ? p.toRow : p.fromRow; 
                    p.col = f ? p.toCol : p.fromCol; 
                    p.isMoving = false; 
                    p.animating = true; 
                } 
            }); 
            this.updateGrid(); 
            if (moved) this.playSound('land', 0.1); 
            if (Math.abs(this.dragVelocity) > 4) { 
                this.spinVelocity = this.dragVelocity * 0.20; 
            } else { 
                setTimeout(() => this.checkMatches(), 180); 
            } 
        } 
        this.isDragging = false; 
        this.activePiece = null; 
    }
    checkStageClear() { 
        if (this.isJackpotRunning) return;
        if (this.score >= this.stage * this.stageScoreMax) { 
            this.showStageClear(); 
        } 
    }

    showStageClear() {
        const overlay = document.getElementById('stage-clear-overlay');
        const img = document.getElementById('won-sticker-img');
        if (!overlay || !img) return;

        // Reward 1 sticker based on stage (1-26)
        const stickerNum = (this.stage % 26) + 1;
        const stickerFile = `sticker${stickerNum}.png`;
        
        // [v150.5] ROBUST IMAGE LOAD: Set onload BEFORE src to prevent race conditions
        img.style.opacity = '0';
        
        img.onload = () => {
            img.style.opacity = '1';
            img.style.transform = 'scale(1.2)';
            setTimeout(() => img.style.transform = 'scale(1.15)', 300);
            overlay.classList.remove('hidden');
        };

        img.onerror = () => {
            console.error("Sticker load failed:", stickerFile);
            overlay.classList.remove('hidden'); // Show anyway so user can continue
        };

        img.src = stickerFile + "?t=" + Date.now();

        // Save to localStorage
        let won = JSON.parse(localStorage.getItem('fruit-rabbit-orb-save') || '["sticker1.png"]');
        if (!won.includes(stickerFile)) won.push(stickerFile);
        localStorage.setItem('fruit-rabbit-orb-save', JSON.stringify(won));
        
        document.getElementById('claim-reward-btn').onclick = () => {
            overlay.classList.add('hidden');
            const proceedNextStage = () => {
                this.evolvePalette();
                this.stage++;
                this.jackpotTriggeredThisStage = false;
                document.getElementById('stage-val').innerText = String(this.stage).padStart(2, '0');
                this.selectTargetFruit();
                if (window.updateRecipeCard) {
                    window.updateRecipeCard(this.stage);
                }
            };
            if (window.orbMonetization && typeof window.orbMonetization.showStageTransitionAd === 'function') {
                window.orbMonetization.showStageTransitionAd(proceedNextStage);
            } else {
                proceedNextStage();
            }
        };
    }
}
