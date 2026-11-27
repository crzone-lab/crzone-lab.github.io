import re
import os

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update <head>
if 'apple-mobile-web-app-capable' not in content:
    head_meta = """  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <script>
    const FullScreenManager = {
      isFullScreenRequested: false,
      toggle: function() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return;
        const doc = window.document;
        const docEl = doc.documentElement;
        const requestFullScreen = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullScreen || docEl.msRequestFullscreen;
        const isFS = doc.fullscreenElement || doc.mozFullScreenElement || doc.webkitFullscreenElement || doc.msFullscreenElement;
        if (!isFS) {
          this.isFullScreenRequested = true;
          if (requestFullScreen) {
            requestFullScreen.call(docEl).then(() => {
              if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('portrait').catch(() => {});
              }
            }).catch(() => {});
          } else if (docEl.webkitRequestFullscreen) {
            docEl.webkitRequestFullscreen();
          }
        }
      }
    };
    window.addEventListener('touchstart', () => { FullScreenManager.toggle(); }, { once: true, passive: true });
  </script>
"""
    content = content.replace('<title>', head_meta + '  <title>', 1)
    print("✓ Added FullScreenManager and PWA meta tags")

# 2. Update Flag Selector Bar (Bigger Flags)
old_flag_regex = r'\{\/\* 🌐 5개국 다국어 빠른 전환 바.*?\n\s*<div className="flex items-center gap-1\.5 p-1 bg-white\/80.*?<\/div>'
new_flag_jsx = """{/* 🌐 5개국 다국어 빠른 전환 바 (한국어, English, 日本語, 中文, Tiếng Việt) */}
                <div className="flex items-center justify-center gap-2 p-2 bg-white/95 backdrop-blur-md rounded-2xl border-2 border-emerald-300 shadow-md mb-4 w-full max-w-xs">
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => { changeLanguage(lang.code); SoundEngine.playPop(); }}
                      className={`p-2 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                        currentLang === lang.code
                          ? 'bg-emerald-600 text-white shadow-md scale-110 ring-2 ring-emerald-300'
                          : 'text-stone-600 hover:bg-stone-100 hover:scale-105'
                      }`}
                      title={lang.label}
                    >
                      <span className="text-2xl sm:text-3xl leading-none">{lang.flag}</span>
                    </button>
                  ))}
                </div>"""

content, count = re.subn(old_flag_regex, new_flag_jsx, content, flags=re.DOTALL)
print(f"✓ Replaced flag bar (count: {count})")

# 3. Add PhotoZone state and functions into React App component
# Search for isPhotoModalOpen state declaration
pz_state_code = """      // 📸 과일토끼 마스터 포토존 (Orb/Cylinder 동일 사양) State
      const [isPhotoZoneOpen, setIsPhotoZoneOpen] = useState(false);
      const [pzCameraFacing, setPzCameraFacing] = useState('user');
      const [pzPlacedStickers, setPzPlacedStickers] = useState([]);
      const [pzSelectedStickerId, setPzSelectedStickerId] = useState(null);
      const [pzCapturedImage, setPzCapturedImage] = useState(null);
      const pzVideoRef = useRef(null);
      const pzCanvasRef = useRef(null);
      const pzStreamRef = useRef(null);

      const PZ_STICKERS = [
        { id: 'rp01', file: 'assets/rp01.png', name: '레몬 토끼', unlocked: true },
        { id: 'sp01', file: 'assets/sp01.png', name: '딸기 큐트', unlocked: true },
        { id: 'kp01', file: 'assets/kp01.png', name: '키위 파티', unlocked: true },
        { id: 'rp02', file: 'assets/rp02.png', name: '기쁨 토끼', unlocked: false },
        { id: 'rp03', file: 'assets/rp03.png', name: '깜짝 토끼', unlocked: false },
        { id: 'rp04', file: 'assets/rp04.png', name: '윙크 토끼', unlocked: false },
        { id: 'rp05', file: 'assets/rp05.png', name: '사랑 토끼', unlocked: false },
        { id: 'rp06', file: 'assets/rp06.png', name: '부끄 토끼', unlocked: false },
        { id: 'rp07', file: 'assets/rp07.png', name: '신남 토끼', unlocked: false },
        { id: 'rp08', file: 'assets/rp08.png', name: '춤추는 토끼', unlocked: false },
        { id: 'sp02', file: 'assets/sp02.png', name: '기쁨 딸기', unlocked: false },
        { id: 'sp03', file: 'assets/sp03.png', name: '윙크 딸기', unlocked: false },
        { id: 'sp04', file: 'assets/sp04.png', name: '하트 딸기', unlocked: false },
        { id: 'gp01', file: 'assets/gp01.png', name: '포도 토끼', unlocked: false },
        { id: 'gp02', file: 'assets/gp02.png', name: '신남 포도', unlocked: false },
        { id: 'kp02', file: 'assets/kp02.png', name: '기쁨 키위', unlocked: false },
        { id: 'kp03', file: 'assets/kp03.png', name: '윙크 키위', unlocked: false },
        { id: 'kp04', file: 'assets/kp04.png', name: '사랑 키위', unlocked: false },
        { id: 'op01', file: 'assets/op01.png', name: '오렌지 토끼', unlocked: false }
      ];

      const startPhotoZoneCamera = async (facing = 'user') => {
        try {
          if (pzStreamRef.current) {
            pzStreamRef.current.getTracks().forEach(t => t.stop());
          }
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: facing, width: { ideal: 1080 }, height: { ideal: 1080 } },
            audio: false
          });
          pzStreamRef.current = stream;
          if (pzVideoRef.current) {
            pzVideoRef.current.srcObject = stream;
            pzVideoRef.current.play();
          }
        } catch (err) {
          console.warn('PhotoZone camera stream error:', err);
        }
      };

      const stopPhotoZoneCamera = () => {
        if (pzStreamRef.current) {
          pzStreamRef.current.getTracks().forEach(t => t.stop());
          pzStreamRef.current = null;
        }
      };

      useEffect(() => {
        if (isPhotoZoneOpen) {
          startPhotoZoneCamera(pzCameraFacing);
        } else {
          stopPhotoZoneCamera();
          setPzCapturedImage(null);
          setPzPlacedStickers([]);
          setPzSelectedStickerId(null);
        }
      }, [isPhotoZoneOpen, pzCameraFacing]);

      const handlePhotoZoneCameraFlip = () => {
        SoundEngine.playPop();
        try { Haptics.trigger('light'); } catch(e) {}
        setPzCameraFacing(prev => prev === 'user' ? 'environment' : 'user');
      };

      const handlePhotoZoneClose = () => {
        SoundEngine.playPop();
        setIsPhotoZoneOpen(false);
      };

      const handlePzStickerShelfClick = (st) => {
        if (!st.unlocked) {
          SoundEngine.playBuzzer();
          try { Haptics.trigger('warning'); } catch(e) {}
          alert(`🔒 '${st.name}' 스티커는 잠겨있습니다!`);
          return;
        }
        SoundEngine.playPop();
        try { Haptics.trigger('selection'); } catch(e) {}
        const newSt = {
          id: `pz_st_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          src: st.file,
          name: st.name,
          x: 100 + (pzPlacedStickers.length * 15) % 80,
          y: 120 + (pzPlacedStickers.length * 15) % 80,
          scale: 1,
          rotation: 0
        };
        setPzPlacedStickers(prev => [...prev, newSt]);
        setPzSelectedStickerId(newSt.id);
      };

      const handlePzStickerPointerDown = (e, id) => {
        e.stopPropagation();
        setPzSelectedStickerId(id);
        SoundEngine.playPop();
        const startX = e.clientX || (e.touches && e.touches[0].clientX);
        const startY = e.clientY || (e.touches && e.touches[0].clientY);
        const st = pzPlacedStickers.find(s => s.id === id);
        if (!st) return;
        const initialX = st.x;
        const initialY = st.y;

        const onMove = (mv) => {
          const cx = mv.clientX || (mv.touches && mv.touches[0].clientX);
          const cy = mv.clientY || (mv.touches && mv.touches[0].clientY);
          const dx = cx - startX;
          const dy = cy - startY;
          setPzPlacedStickers(prev => prev.map(s => s.id === id ? { ...s, x: initialX + dx, y: initialY + dy } : s));
        };

        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      };

      const handlePzDeleteSticker = (id) => {
        SoundEngine.playPop();
        setPzPlacedStickers(prev => prev.filter(s => s.id !== id));
        if (pzSelectedStickerId === id) setPzSelectedStickerId(null);
      };

      const handlePzCapture = () => {
        if (!pzVideoRef.current) return;
        SoundEngine.playCameraShutter();
        try { Haptics.trigger('heavy'); } catch(e) {}
        const video = pzVideoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 720;
        canvas.height = video.videoHeight || 720;
        const ctx = canvas.getContext('2d');
        if (pzCameraFacing === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setPzCapturedImage(dataUrl);
      };

      const handlePzRetake = () => {
        SoundEngine.playPop();
        setPzCapturedImage(null);
      };

      const handlePzSaveToDiary = () => {
        if (!pzCapturedImage) return;
        SoundEngine.playCameraShutter();
        try { Haptics.trigger('heavy'); } catch(e) {}

        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 720;
        const ctx = canvas.getContext('2d');

        const baseImg = new Image();
        baseImg.crossOrigin = 'anonymous';
        baseImg.onload = () => {
          ctx.drawImage(baseImg, 0, 0, 720, 720);

          let pending = pzPlacedStickers.length;
          if (pending === 0) {
            const finalUrl = canvas.toDataURL('image/jpeg', 0.88);
            savePhotoToDiary(finalUrl);
            triggerConfetti();
            setIsPhotoZoneOpen(false);
            setIsPhotoModalOpen(false);
            return;
          }

          pzPlacedStickers.forEach(st => {
            const stImg = new Image();
            stImg.crossOrigin = 'anonymous';
            stImg.onload = () => {
              ctx.save();
              ctx.drawImage(stImg, (st.x / 360) * 720, (st.y / 360) * 720, 160, 160);
              ctx.restore();
              pending--;
              if (pending === 0) {
                const finalUrl = canvas.toDataURL('image/jpeg', 0.88);
                savePhotoToDiary(finalUrl);
                triggerConfetti();
                setIsPhotoZoneOpen(false);
                setIsPhotoModalOpen(false);
              }
            };
            stImg.onerror = () => {
              pending--;
              if (pending === 0) {
                const finalUrl = canvas.toDataURL('image/jpeg', 0.88);
                savePhotoToDiary(finalUrl);
                triggerConfetti();
                setIsPhotoZoneOpen(false);
                setIsPhotoModalOpen(false);
              }
            };
            stImg.src = st.src;
          });
        };
        baseImg.src = pzCapturedImage;
      };
"""

target_state_anchor = "const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);"
if target_state_anchor in content and "isPhotoZoneOpen" not in content:
    content = content.replace(target_state_anchor, target_state_anchor + "\n" + pz_state_code, 1)
    print("✓ Added PhotoZone state and methods to React component")

# 4. Update Photo Modal Buttons: Delete Webcam button, change "기기 기본 카메라 앱으로 촬영" to "사진찍기"
old_modal_btns = r'\{\/\* 1\. 웹캠 \/ 라이브 카메라로 찰칵.*?\n\s*<button.*?웹캠 \/ 카메라로 바로 사진 찍기.*?<\/button>\s*\{\/\* 2\. 기기 기본 카메라로 촬영.*?<button.*?onClick=\{.*?cameraInputRef.*?\}\s*className=".*?".*?>.*?<span>기기 기본 카메라 앱으로 촬영<\/span>\s*<\/button>'

new_modal_btns = """{/* 1. 과일토끼 포토존으로 사진찍기 */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsPhotoModalOpen(false);
                      setIsPhotoZoneOpen(true);
                      SoundEngine.playPop();
                      try { Haptics.trigger('medium'); } catch(e) {}
                    }}
                    className="w-full p-3.5 bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 active:scale-98 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2.5 shadow-md cursor-pointer transition-all"
                  >
                    <span className="text-xl">📸</span>
                    <span>사진찍기</span>
                  </button>"""

content, count = re.subn(old_modal_btns, new_modal_btns, content, flags=re.DOTALL)
print(f"✓ Replaced photo modal buttons (count: {count})")

# 5. Insert Fruit Rabbit PhotoZone JSX into the DOM render tree
pz_jsx = """
          {/* 📸 과일토끼 마스터 포토존 (Orb / Cylinder Puzzle 동일 사양 및 아이콘) */}
          {isPhotoZoneOpen && (
            <div id="photo-zone-screen" className="fixed inset-0 z-[2000000] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-0 select-none">
              <div className="w-full max-w-[480px] h-[100dvh] flex flex-col bg-white overflow-hidden relative shadow-2xl">
                {/* 포토존 헤더 */}
                <header className="flex justify-between items-center h-16 w-full px-4 bg-white border-b border-rose-100 shrink-0 z-50">
                  <h2 className="text-lg font-black text-rose-500 tracking-tight flex items-center gap-1.5">
                    <span>📸</span> 포토존
                  </h2>
                  <div className="flex items-center gap-2.5">
                    <button
                      id="flip-camera-btn"
                      type="button"
                      onClick={handlePhotoZoneCameraFlip}
                      title="카메라 전환"
                      className="w-10 h-10 bg-white border border-rose-200 rounded-xl flex items-center justify-center shadow-xs active:scale-90 transition-transform bg-center bg-no-repeat cursor-pointer"
                      style={{ backgroundImage: "url('assets/flip-btn.png')", backgroundSize: '65%' }}
                    />
                    <button
                      id="close-photo-btn"
                      type="button"
                      onClick={handlePhotoZoneClose}
                      title="닫기"
                      className="w-10 h-10 bg-white border border-rose-200 rounded-xl flex items-center justify-center shadow-xs active:scale-90 transition-transform bg-center bg-no-repeat cursor-pointer"
                      style={{ backgroundImage: "url('assets/x-btn.png')", backgroundSize: '65%' }}
                    />
                  </div>
                </header>

                {/* 뷰파인더 & 비디오 / 캔버스 / 스티커 레이어 */}
                <div className="flex-1 w-full bg-black relative flex items-center justify-center overflow-hidden">
                  {!pzCapturedImage ? (
                    <video
                      ref={pzVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`w-full h-full object-cover ${pzCameraFacing === 'user' ? '-scale-x-100' : ''}`}
                    />
                  ) : (
                    <img src={pzCapturedImage} className="w-full h-full object-cover" alt="Captured" />
                  )}

                  {/* 스티커 배치 레이어 */}
                  <div
                    id="sticker-layer"
                    className="absolute inset-0 z-20 overflow-hidden"
                    onPointerDown={(e) => { if (e.target.id === 'sticker-layer') setPzSelectedStickerId(null); }}
                  >
                    {pzPlacedStickers.map(st => (
                      <div
                        key={st.id}
                        onPointerDown={(e) => handlePzStickerPointerDown(e, st.id)}
                        className={`absolute cursor-grab active:cursor-grabbing select-none touch-none ${
                          pzSelectedStickerId === st.id ? 'ring-2 ring-rose-400 rounded-xl bg-white/10' : ''
                        }`}
                        style={{
                          left: `${st.x}px`,
                          top: `${st.y}px`,
                          transform: `scale(${st.scale || 1}) rotate(${st.rotation || 0}deg)`,
                          transformOrigin: 'center center'
                        }}
                      >
                        <img src={st.src} alt="Sticker" className="w-20 h-20 object-contain pointer-events-none drop-shadow-md" />
                        {pzSelectedStickerId === st.id && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handlePzDeleteSticker(st.id); }}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center shadow-md cursor-pointer"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <canvas ref={pzCanvasRef} style={{ display: 'none' }} />
                </div>

                {/* 하단 촬영 / 저장 / 다시찍기 컨트롤 */}
                <div className="h-20 w-full bg-white border-t border-rose-100 flex items-center justify-center relative px-4 shrink-0 z-50">
                  {!pzCapturedImage ? (
                    <button
                      id="capture-btn"
                      type="button"
                      onClick={handlePzCapture}
                      className="w-16 h-16 rounded-full bg-white border-4 border-rose-500 shadow-lg active:scale-90 transition-transform flex items-center justify-center cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-full bg-rose-500"></div>
                    </button>
                  ) : (
                    <div className="flex items-center gap-4 w-full justify-center">
                      <button
                        type="button"
                        onClick={handlePzRetake}
                        className="flex-1 max-w-[140px] py-3 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-2xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <span>🔄</span> 다시찍기
                      </button>
                      <button
                        type="button"
                        onClick={handlePzSaveToDiary}
                        className="flex-1 max-w-[160px] py-3 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black rounded-2xl text-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                      >
                        <span>💾</span> 다이어리에 저장
                      </button>
                    </div>
                  )}
                </div>

                {/* 스티커 선반 (3개 활성화, 나머지 잠금) */}
                <div className="h-24 w-full bg-rose-50/70 border-t border-rose-200 flex items-center overflow-x-auto px-3 gap-2.5 shrink-0 z-50 no-scrollbar">
                  {PZ_STICKERS.map(st => (
                    <div
                      key={st.id}
                      onClick={() => handlePzStickerShelfClick(st)}
                      className={`w-16 h-16 min-w-[64px] bg-white border-2 rounded-2xl flex flex-col items-center justify-center relative cursor-pointer shadow-xs transition-all ${
                        st.unlocked ? 'border-rose-300 hover:border-rose-500 active:scale-95' : 'border-stone-200 opacity-40 grayscale cursor-not-allowed'
                      }`}
                    >
                      <img src={st.file} alt={st.name} className="w-10 h-10 object-contain pointer-events-none" />
                      <span className="text-[8px] font-bold text-stone-600 truncate max-w-[56px] mt-0.5">{st.name}</span>
                      {!st.unlocked && (
                        <span className="absolute top-1 right-1 text-[11px] leading-none">🔒</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
"""

# Insert right after isPhotoModalOpen modal
photo_modal_end = "{/* 📷 오늘의 한 장 사진 모달 (카메라 촬영 / 갤러리 선택) */}"
if photo_modal_end in content and "isPhotoZoneOpen &&" not in content:
    content = content.replace(photo_modal_end, pz_jsx + "\n          " + photo_modal_end, 1)
    print("✓ Added PhotoZone modal JSX to DOM")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("🎉 Successfully updated index.html!")
