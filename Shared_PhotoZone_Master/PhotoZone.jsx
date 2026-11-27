import React, { useRef, useEffect } from "react";
import "./PhotoZone.css";

/**
 * [v6.4.2] REUSABLE MASTER PHOTOZONE COMPONENT
 * - Fully resolves front camera (selfie) initialization failures across iOS/Android
 * - Prevents User Gesture Context loss on secure browsers by employing immediate non-delayed fallbacks
 * - Features symmetric mirroring for front camera and automatic track cleanup to avoid hardware lockups
 */
const PhotoZone = ({ initialSticker, onClose }) => {
  const containerRef = useRef(null);
  const managerRef = useRef(null);

  useEffect(() => {
    class PhotoZoneManager {
      constructor(container, onCloseCb, initialSticker) {
        this.dom = {
          container,
          video: container.querySelector('#camera-preview'),
          layer: container.querySelector('#sticker-layer'),
          canvas: container.querySelector('#photo-render-canvas'),
          captureBtn: container.querySelector('.pz-capture-btn'),
          saveBtn: container.querySelector('.pz-save-btn'),
          retakeBtn: container.querySelector('.pz-retake-btn'),
          closeBtn: container.querySelector('.icon-close'),
          flipBtn: container.querySelector('.icon-flip')
        };
        this.onCloseCb = onCloseCb;
        this.initialSticker = initialSticker;
        this.stream = null;
        this.facingMode = 'user';
        this.isMirror = true;
        this.isCapturing = false;
        this.shutter = new Audio("./assets/camera_shutter.mp3");

        this.init();
      }

      init() {
        const bind = (btn, fn) => {
          if (!btn) return;
          const h = (e) => { 
            e.preventDefault(); 
            e.stopPropagation();
            fn(e); 
          };
          btn.addEventListener('pointerdown', h, { passive: false });
        };

        bind(this.dom.closeBtn, () => { this.stopCamera(); this.onCloseCb(); });
        bind(this.dom.flipBtn, () => this.switchCamera());
        bind(this.dom.captureBtn, () => this.capture());
        bind(this.dom.retakeBtn, () => this.reset());
        bind(this.dom.saveBtn, () => this.save());
        this.dom.layer.onpointerdown = (e) => { if(e.target === this.dom.layer) this.deselectAll(); };

        // Initialize UI display states
        this.dom.saveBtn.style.display = 'none';
        this.dom.retakeBtn.style.display = 'none';
        this.dom.captureBtn.style.display = 'block';
        this.dom.flipBtn.style.display = 'block';

        this.startCamera();
        this.renderStickers();

        // Automatically place initial sticker if provided
        if (this.initialSticker) {
          let url = this.initialSticker;
          if (!url.startsWith('./') && !url.startsWith('/') && !url.startsWith('http')) {
            url = `./${url}`;
          }
          this.addSticker(url);
        }
      }

      async stopCamera() {
        if (this.stream) {
          this.stream.getTracks().forEach(t => { t.stop(); t.enabled = false; });
          this.stream = null;
        }
        if (this.dom.video) { 
          this.dom.video.srcObject = null; 
          this.dom.video.pause(); 
        }
        if (this._interactHandler) {
          window.removeEventListener('pointerdown', this._interactHandler, { once: true, capture: true });
          window.removeEventListener('touchstart', this._interactHandler, { once: true, capture: true });
          this._interactHandler = null;
        }
      }

      async startCamera() {
        try {
          await this.stopCamera();
          // Hardware reset gap for mobile stability
          await new Promise(r => setTimeout(r, 400));
          
          const constraints = {
            video: {
              facingMode: this.facingMode,
              width: { ideal: 1280 },
              height: { ideal: 720 }
            },
            audio: false
          };

          console.log("PhotoZone: Activating camera with constraints", constraints);
          let s;
          try {
            s = await navigator.mediaDevices.getUserMedia(constraints);
          } catch (firstError) {
            console.warn("PhotoZone: High-res constraint failed, trying basic compatibility parameters:", firstError);
            // If ideal 16:9 profile fails, retry IMMEDIATELY without delay to keep interaction context
            s = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: this.facingMode },
              audio: false
            });
          }

          if (!s) throw new Error("Hardware Unavailable");
          
          this.stream = s;
          if (this.dom.video) {
            const video = this.dom.video;
            video.srcObject = s;
            video.autoplay = true;
            video.muted = true;
            video.playsInline = true;
            
            // Mirror image when using front camera (user)
            this.isMirror = (this.facingMode === 'user' || (typeof this.facingMode === 'object' && this.facingMode.facingMode === 'user'));
            video.style.transform = this.isMirror ? 'scaleX(-1)' : 'scaleX(1)';
            
            const attemptPlay = async () => {
              try {
                await video.play();
                console.log("PhotoZone: Camera playback active");
              } catch (err) {
                console.warn("PhotoZone: Autoplay blocked, waiting for interaction", err);
                const interactHandler = () => {
                  console.log("PhotoZone: User interaction - playing video");
                  video.play().catch(e => console.error("Play failed on touch:", e));
                };
                this._interactHandler = interactHandler;
                window.addEventListener('pointerdown', interactHandler, { once: true, capture: true });
                window.addEventListener('touchstart', interactHandler, { once: true, capture: true });
              }
            };

            if (video.readyState >= 2) {
              attemptPlay();
            } else {
              video.onloadedmetadata = attemptPlay;
            }
          }
        } catch(e) { 
            console.error("Camera failed to start:", e);
        }
      }

      async switchCamera() {
        this.stopCamera();
        await new Promise(r => setTimeout(r, 300));
        this.facingMode = (this.facingMode === 'user' || (typeof this.facingMode === 'object' && this.facingMode.facingMode === 'user')) ? 'environment' : 'user';
        await this.startCamera();
      }

      renderStickers() {
        const list = this.dom.container.querySelector('.sticker-list');
        list.innerHTML = '';
        const stickers = window.PHOTO_ZONE_CONFIG?.stickers || [
            { id: 's2', file: 'stage_2.png' }, { id: 's3', file: 'stage_3.png' }, { id: 's4', file: 'stage_4.png' },
            { id: 's5', file: 'stage_5.png' }, { id: 's6', file: 'stage_6.png' }
        ];
        stickers.forEach(s => {
          const item = document.createElement('div');
          item.className = 'sticker-item';
          item.innerHTML = `<img src="./assets/stickers/${s.file}" />`;
          item.onclick = () => this.addSticker(`./assets/stickers/${s.file}`);
          list.appendChild(item);
        });
      }

      addSticker(url) {
        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${url}')`;
        s.dataset.file = url; // Directly store clean asset URL to bypass parser failures
        s.dataset.scale = "1.0"; s.dataset.rotation = "0";

        // Center calculation
        const lRect = this.dom.layer.getBoundingClientRect();
        const w = lRect.width || 390;
        const h = lRect.height || 500;
        s.style.left = (w / 2 - 75) + "px";
        s.style.top = (h / 2 - 75) + "px";

        const del = document.createElement('button'); del.className = 'sticker-trash-btn'; del.innerHTML = '✕';
        del.onclick = (e) => { e.stopPropagation(); s.remove(); };
        const rsz = document.createElement('button'); rsz.className = 'sticker-transform-btn'; rsz.innerHTML = '📐';
        rsz.onpointerdown = (e) => { e.stopPropagation(); this.initTransform(s, e); };
        
        s.appendChild(del); s.appendChild(rsz);
        s.onpointerdown = (e) => { e.stopPropagation(); this.initDrag(s, e); };
        this.deselectAll();
        this.dom.layer.appendChild(s);
      }

      initDrag(el, e) {
        this.deselectAll(); el.classList.add('selected');
        const sx = parseFloat(el.style.left), sy = parseFloat(el.style.top), mx = e.clientX, my = e.clientY;
        const mv = (me) => { el.style.left = (sx + (me.clientX - mx)) + "px"; el.style.top = (sy + (me.clientY - my)) + "px"; };
        const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); };
        document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
      }

      initTransform(el, e) {
        this.deselectAll(); el.classList.add('selected');
        const rect = el.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        const sa = Math.atan2(e.clientY - cy, e.clientX - cx), sd = Math.hypot(e.clientX - cx, e.clientY - cy);
        const sr = parseFloat(el.dataset.rotation || 0), ss = parseFloat(el.dataset.scale || 1.0);
        const mv = (me) => {
          const ca = Math.atan2(me.clientY - cy, me.clientX - cx), cd = Math.hypot(me.clientX - cx, me.clientY - cy);
          el.dataset.rotation = sr + (ca - sa) * (180 / Math.PI); el.dataset.scale = Math.max(0.3, (cd / sd) * ss);
          el.style.transform = `rotate(${el.dataset.rotation}deg) scale(${el.dataset.scale})`;
        };
        const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); };
        document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
      }

      deselectAll() { this.dom.container.querySelectorAll('.placed-sticker').forEach(s => s.classList.remove('selected')); }

      async capture() {
        if (this.isCapturing) return;
        this.isCapturing = true;
        try { this.shutter.currentTime = 0; this.shutter.play().catch(()=>{}); } catch(e){}
        this.deselectAll();

        const v = this.dom.video, c = this.dom.canvas, ctx = c.getContext('2d');
        const lRect = this.dom.layer.getBoundingClientRect();
        const layerWidth = lRect.width || 390;
        const layerHeight = lRect.height || 500;
        c.width = 1080; c.height = Math.round(1080 * (layerHeight / layerWidth));
        
        if (v.videoWidth) {
            const vR = v.videoWidth / v.videoHeight, cR = c.width / c.height;
            let sx, sy, sw, sh;
            if (vR > cR) { sh = v.videoHeight; sw = sh * cR; sx = (v.videoWidth - sw)/2; sy = 0; }
            else { sw = v.videoWidth; sh = sw / cR; sx = 0; sy = (v.videoHeight - sh)/2; }

            ctx.save();
            if (this.facingMode === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
            ctx.drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
            ctx.restore();
        } else {
            // Draw background if camera failed
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, c.width, c.height);
        }

        const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
        const scale = c.width / layerWidth;
        for (const s of stickers) {
          const fileUrl = s.dataset.file || window.getComputedStyle(s).backgroundImage.replace(/^url\(['"]?/, '').replace(/['"]?\)$/, '');
          const img = new Image(); 
          img.src = fileUrl;
          await new Promise(r => { img.onload = r; img.onerror = r; });
          const sc = parseFloat(s.dataset.scale || 1.0), rot = parseFloat(s.dataset.rotation || 0);
          ctx.save();
          ctx.translate((parseFloat(s.style.left) + 75) * scale, (parseFloat(s.style.top) + 75) * scale);
          ctx.rotate(rot * Math.PI / 180);
          ctx.drawImage(img, -75 * scale * sc, -75 * scale * sc, 150 * scale * sc, 150 * scale * sc);
          ctx.restore();
        }

        v.style.display = 'none'; this.dom.layer.style.display = 'none'; c.style.display = 'block';
        
        // Show Save/Retake and hide Capture/Flip in DOM
        this.dom.saveBtn.style.display = 'block';
        this.dom.retakeBtn.style.display = 'block';
        this.dom.captureBtn.style.display = 'none';
        this.dom.flipBtn.style.display = 'none';

        this.isCapturing = false;
      }

      reset() {
        this.dom.layer.innerHTML = ''; this.dom.layer.style.display = 'block';
        this.dom.video.style.display = 'block'; this.dom.canvas.style.display = 'none';

        // Revert buttons display states
        this.dom.saveBtn.style.display = 'none';
        this.dom.retakeBtn.style.display = 'none';
        this.dom.captureBtn.style.display = 'block';
        this.dom.flipBtn.style.display = 'block';
      }

      save() {
        const a = document.createElement('a'); a.download = `Photo_${Date.now()}.png`;
        a.href = this.dom.canvas.toDataURL(); a.click();
      }
    }

    managerRef.current = new PhotoZoneManager(containerRef.current, onClose, initialSticker);
    return () => {
      if (managerRef.current) {
        managerRef.current.stopCamera();
        if (managerRef.current._interactHandler) {
          window.removeEventListener('pointerdown', managerRef.current._interactHandler, { once: true, capture: true });
          window.removeEventListener('touchstart', managerRef.current._interactHandler, { once: true, capture: true });
        }
      }
    };
  }, [initialSticker]); // Re-initialize if initialSticker changes

  return (
    <div id="photo-zone-screen" className="active" ref={containerRef}>
      <div className="photo-zone-container">
        <div className="photo-header">
          <div></div>
          <div className="header-group">
            <button className="pz-header-btn icon-flip"></button>
            <button className="pz-header-btn icon-close"></button>
          </div>
        </div>
        <div className="camera-wrapper">
          <video id="camera-preview" autoPlay playsInline muted></video>
          <div id="sticker-layer"></div>
          <canvas id="photo-render-canvas" style={{display:'none'}}></canvas>
        </div>
        <div className="photo-controls">
          <button className="pz-save-btn">💾 저장</button>
          <button className="pz-capture-btn"></button>
          <button className="pz-retake-btn">🔄 다시</button>
        </div>
        <div className="sticker-shelf">
          <div className="sticker-list"></div>
        </div>
      </div>
    </div>
  );
};

export default PhotoZone;
