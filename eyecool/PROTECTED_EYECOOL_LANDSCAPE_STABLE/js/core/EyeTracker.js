/**
 * EyeTracker - MediaPipe FaceMesh wrapper for gaze detection
 */
class EyeTracker {
    constructor(videoElement, options = {}) {
        this.video = videoElement;
        this.active = false;
        this.stream = null;
        this.gazeQuadrant = 'unknown';
        this.lastEAR = 1;
        this.onResults = options.onResults || (() => { });
        this.onSelection = options.onSelection || (() => { });
        this.blinkTimes = [];
        this.faceMesh = null;
    }

    async init() {
        if (typeof FaceMesh === 'undefined') {
            console.error("FaceMesh not found. Check scripts.");
            return;
        }

        this.faceMesh = new FaceMesh({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
        });

        this.faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.faceMesh.onResults((res) => this.processResults(res));
    }

    async start() {
        if (this.stream) return; // already started

        try {
            const constraints = {
                video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;
            this.active = true;

            this.video.onloadedmetadata = () => {
                this.video.play();
                this.processFrame();
            };
        } catch (err) {
            console.error("Manual camera start fail:", err);
            // Fallback for some platforms: try window.Camera if manual fails
            if (window.Camera) {
                const camera = new window.Camera(this.video, {
                    onFrame: async () => { if (this.active && this.faceMesh) await this.faceMesh.send({ image: this.video }); },
                    width: 640, height: 480
                });
                camera.start();
            }
        }
    }

    async processFrame() {
        if (!this.active || !this.faceMesh || !this.stream) return;

        try {
            await this.faceMesh.send({ image: this.video });
        } catch (e) {
            console.warn("Frame processing skip:", e);
        }

        requestAnimationFrame(() => this.processFrame());
    }

    stop() {
        this.active = false;
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
    }

    processResults(results) {
        if (!this.active || !results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
            this.gazeQuadrant = 'unknown';
            this.onResults(this.gazeQuadrant);
            return;
        }

        const face = results.multiFaceLandmarks[0];
        const nose = face[1];
        const leftIris = face[468];
        const rightIris = face[473];

        const eyeMid = { x: (leftIris.x + rightIris.x) / 2, y: (leftIris.y + rightIris.y) / 2 };

        const dx = eyeMid.x - nose.x;
        const dy = eyeMid.y - nose.y;

        const hDeadZone = 0.015;
        const vDeadZone = 0.02;

        if (Math.abs(dx) < hDeadZone && Math.abs(dy) < vDeadZone) {
            this.gazeQuadrant = 'center';
        } else {
            const left = dx < 0;
            const top = dy < 0;
            if (left && top) this.gazeQuadrant = 'tl';
            else if (!left && top) this.gazeQuadrant = 'tr';
            else if (left && !top) this.gazeQuadrant = 'bl';
            else this.gazeQuadrant = 'br';
        }

        // Blink Detection using EAR
        const lidTop = face[159];
        const lidBottom = face[145];
        const lidInner = face[33];
        const lidOuter = face[133];

        const dist = (p1, p2) => Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
        const ear = (dist(lidTop, lidBottom)) / (dist(lidInner, lidOuter));

        if (ear < 0.22 && this.lastEAR >= 0.22) {
            this.handleBlink();
        }
        this.lastEAR = ear;
        this.onResults(this.gazeQuadrant);
    }

    handleBlink() {
        const now = Date.now();
        this.blinkTimes = this.blinkTimes.filter(t => now - t < 1000);
        this.blinkTimes.push(now);

        if (this.blinkTimes.length >= 2) {
            this.blinkTimes = [];
            this.onSelection();
        }
    }
}

window.EyeTracker = EyeTracker;
