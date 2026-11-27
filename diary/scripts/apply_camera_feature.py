import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add playCameraShutter to SoundEngine
shutter_sound = '''      playCameraShutter() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.frequency.setValueAtTime(800, now);
        osc1.frequency.exponentialRampToValueAtTime(120, now + 0.035);
        gain1.gain.setValueAtTime(0.35, now);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.035);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.04);

        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.frequency.setValueAtTime(650, now + 0.06);
        osc2.frequency.exponentialRampToValueAtTime(100, now + 0.11);
        gain2.gain.setValueAtTime(0.35, now + 0.06);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(now + 0.06);
        osc2.stop(now + 0.12);
      },'''

content = content.replace('      playChime() {', shutter_sound + '\n      playChime() {')
print("SoundEngine playCameraShutter added!")

# 2. Add I18N keys
content = content.replace(
    'settings_rabbit_test_btn: "🔔 알림 & 종소리 테스트",',
    '''settings_rabbit_test_btn: "🔔 알림 & 종소리 테스트",
        photo_modal_title: "📷 오늘의 한 장 남기기",
        photo_modal_desc: "카메라로 바로 사진을 찍거나 앨범에서 선택하세요",
        photo_camera_btn: "📸 카메라로 사진 찍기 (즉시 촬영)",
        photo_live_btn: "🎥 라이브 뷰파인더 카메라",
        photo_gallery_btn: "🖼️ 사진 보관함 / 앨범에서 선택",
        photo_delete_btn: "🗑️ 현재 사진 삭제하기",'''
)

content = content.replace(
    'settings_rabbit_test_btn: "🔔 Test Chime & Alert",',
    '''settings_rabbit_test_btn: "🔔 Test Chime & Alert",
        photo_modal_title: "📷 Today's Photo Memory",
        photo_modal_desc: "Take a photo directly with camera or pick from album",
        photo_camera_btn: "📸 Take Photo with Camera",
        photo_live_btn: "🎥 Live Viewfinder Camera",
        photo_gallery_btn: "🖼️ Choose from Photo Album",
        photo_delete_btn: "🗑️ Delete Current Photo",'''
)

content = content.replace(
    'settings_rabbit_test_btn: "🔔 チャイム＆通知テスト",',
    '''settings_rabbit_test_btn: "🔔 チャイム＆通知テスト",
        photo_modal_title: "📷 今日の一枚を記録",
        photo_modal_desc: "カメラで直接写真を撮るかアルバムから選んでください",
        photo_camera_btn: "📸 カメラで写真を撮る (即時撮影)",
        photo_live_btn: "🎥 ライブビューファインダー",
        photo_gallery_btn: "🖼️ 写真アルバムから選択",
        photo_delete_btn: "🗑️ 現在の写真を削除",'''
)

content = content.replace(
    'settings_rabbit_test_btn: "🔔 测试提示音与通知",',
    '''settings_rabbit_test_btn: "🔔 测试提示音与通知",
        photo_modal_title: "📷 记录今日瞬间",
        photo_modal_desc: "使用相机即时拍照或从相册中选择",
        photo_camera_btn: "📸 使用相机即时拍照",
        photo_live_btn: "🎥 实时取景相机",
        photo_gallery_btn: "🖼️ 从手机相册中选择",
        photo_delete_btn: "🗑️ 删除当前照片",'''
)

content = content.replace(
    'settings_rabbit_test_btn: "🔔 Thử chuông & thông báo",',
    '''settings_rabbit_test_btn: "🔔 Thử chuông & thông báo",
        photo_modal_title: "📷 Lưu lại bức ảnh hôm nay",
        photo_modal_desc: "Chụp ảnh bằng máy ảnh hoặc chọn từ album",
        photo_camera_btn: "📸 Chụp ảnh bằng máy ảnh (Chụp ngay)",
        photo_live_btn: "🎥 Máy ảnh kính ngắm trực tiếp",
        photo_gallery_btn: "🖼️ Chọn từ thư viện ảnh",
        photo_delete_btn: "🗑️ Xóa ảnh hiện tại",'''
)
print("I18N keys added!")

# 3. Add states and handlers in App component
app_state_anchor = "const [isRabbitQuestionModalOpen, setIsRabbitQuestionModalOpen] = useState(false);"
app_state_code = '''const [isRabbitQuestionModalOpen, setIsRabbitQuestionModalOpen] = useState(false);
      
      // 📷 오늘의 한 장 사진 모달 & 카메라 촬영 상태
      const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
      const [isLiveCameraOpen, setIsLiveCameraOpen] = useState(false);
      const [cameraFacingMode, setCameraFacingMode] = useState('user'); // 'user' | 'environment'
      const cameraInputRef = useRef(null);
      const galleryInputRef = useRef(null);
      const videoRef = useRef(null);
      const videoStreamRef = useRef(null);

      // 사진 다이어리 영구 저장 헬퍼
      const savePhotoToDiary = (dataUrl) => {
        setDiaryEntry(prev => {
          const updated = { ...prev, photo: dataUrl };
          setAllDiaryEntries(all => {
            const updatedAll = { ...(all || {}), [prev.date]: updated };
            try { localStorage.setItem('fr_all_diary_entries', JSON.stringify(updatedAll)); } catch(e) {}
            return updatedAll;
          });
          return updated;
        });
      };

      // 파일 업로드 (기기 기본 카메라 또는 갤러리) 핸들러
      const handlePhotoFileChange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            savePhotoToDiary(ev.target.result);
            SoundEngine.playCameraShutter();
            triggerConfetti();
            setIsPhotoModalOpen(false);
          };
          reader.readAsDataURL(file);
        }
        e.target.value = '';
      };

      // 웹캠 / 라이브 뷰파인더 카메라 켜기
      const startLiveCamera = async (facing = 'user') => {
        setIsPhotoModalOpen(false);
        setIsLiveCameraOpen(true);
        setCameraFacingMode(facing);
        try {
          if (videoStreamRef.current) {
            videoStreamRef.current.getTracks().forEach(t => t.stop());
          }
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: facing, width: { ideal: 720 }, height: { ideal: 720 } },
            audio: false
          });
          videoStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        } catch (err) {
          console.warn("Live camera access failed or denied:", err);
          alert("카메라 접근 권한이 없거나 지원되지 않는 환경입니다. 기기 기본 카메라로 촬영해보세요!");
          setIsLiveCameraOpen(false);
          if (cameraInputRef.current) cameraInputRef.current.click();
        }
      };

      const stopLiveCamera = () => {
        if (videoStreamRef.current) {
          videoStreamRef.current.getTracks().forEach(t => t.stop());
          videoStreamRef.current = null;
        }
        setIsLiveCameraOpen(false);
      };

      // 라이브 카메라 찰칵 촬영
      const snapLivePhoto = () => {
        if (!videoRef.current) return;
        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 640;
        const ctx = canvas.getContext('2d');
        if (cameraFacingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        savePhotoToDiary(dataUrl);
        SoundEngine.playCameraShutter();
        triggerConfetti();
        stopLiveCamera();
      };'''

content = content.replace(app_state_anchor, app_state_code)
print("App states and camera handlers added!")

# 4. Replace Polaroid Frame in Page 2
old_polaroid = '''                              <div className="relative mb-3 flex justify-center">
                                <div className="absolute -top-2 w-20 h-4 bg-amber-200/80 -rotate-2 z-20 shadow-sm border-t border-b border-dashed border-amber-300"></div>
                                <div className="bg-white p-2.5 pb-3 rounded shadow-md border border-stone-200 rotate-1 max-w-[230px] text-center">
                                  {diaryEntry.photo ? (
                                    <img src={diaryEntry.photo} alt="Memory" className="w-full h-28 object-cover rounded shadow-inner" />
                                  ) : (
                                    <label className="w-full h-28 bg-stone-50 border-2 border-dashed border-stone-200 rounded flex flex-col items-center justify-center cursor-pointer hover:bg-stone-100 transition-colors">
                                      <span className="text-2xl mb-0.5">📷</span>
                                      <span className="text-[11px] font-bold text-stone-500">오늘의 한 장 추가</span>
                                      <span className="text-[9px] text-stone-400">터치하여 사진 첨부</span>
                                      <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={(e) => {
                                          const file = e.target.files[0];
                                          if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (ev) => {
                                              setDiaryEntry(prev => ({ ...prev, photo: ev.target.result }));
                                              SoundEngine.playPop();
                                              triggerConfetti();
                                            };
                                            reader.readAsDataURL(file);
                                          }
                                        }} 
                                        className="hidden" 
                                      />
                                    </label>
                                  )}
                                  <p className="font-pen text-sm mt-1 transition-colors" style={{ color: diaryFontColor }}>{diaryEntry.dateDisplay} 추억</p>
                                </div>
                              </div>'''

new_polaroid = '''                              {/* 📷 2페이지 폴라로이드 사진 (카메라 촬영 / 앨범 선택 연동) */}
                              <div className="relative mb-3 flex justify-center">
                                <div className="absolute -top-2 w-20 h-4 bg-amber-200/80 -rotate-2 z-20 shadow-sm border-t border-b border-dashed border-amber-300 pointer-events-none"></div>
                                
                                {/* 히든 파일 인풋 (1. 기기 기본 카메라, 2. 앨범/갤러리) */}
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  capture="environment" 
                                  ref={cameraInputRef} 
                                  onChange={handlePhotoFileChange} 
                                  className="hidden" 
                                />
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  ref={galleryInputRef} 
                                  onChange={handlePhotoFileChange} 
                                  className="hidden" 
                                />

                                <div 
                                  onClick={() => {
                                    setIsPhotoModalOpen(true);
                                    SoundEngine.playPop();
                                  }}
                                  className="bg-white p-2.5 pb-3 rounded-2xl shadow-md hover:shadow-lg border border-stone-200 rotate-1 max-w-[240px] text-center cursor-pointer group hover:rotate-0 hover:scale-[1.02] active:scale-95 transition-all select-none"
                                >
                                  {diaryEntry.photo ? (
                                    <div className="relative overflow-hidden rounded-xl shadow-inner">
                                      <img src={diaryEntry.photo} alt="Memory" className="w-full h-32 object-cover" />
                                      <div className="absolute inset-0 bg-stone-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity">
                                        <span className="px-2.5 py-1 bg-white/95 text-stone-800 text-[10px] font-extrabold rounded-full shadow-md">
                                          📷 사진 변경 / 촬영
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="w-full h-32 bg-stone-50 border-2 border-dashed border-amber-300/80 rounded-xl flex flex-col items-center justify-center group-hover:bg-amber-50/60 transition-colors">
                                      <span className="text-3xl mb-1 group-hover:scale-110 transition-transform">📷</span>
                                      <span className="text-xs font-bold text-stone-700">오늘의 한 장 추가</span>
                                      <span className="text-[10px] text-stone-400 mt-0.5">📸 사진 찍기 또는 앨범 선택</span>
                                    </div>
                                  )}
                                  <p className="font-pen text-sm mt-1.5 transition-colors" style={{ color: diaryFontColor }}>{diaryEntry.dateDisplay} 추억</p>
                                </div>
                              </div>'''

content = content.replace(old_polaroid, new_polaroid)
print("Polaroid frame replaced!")

# 5. Add Photo Action Sheet Modal & Live Camera Viewfinder Modal
modals_code = '''
      {/* 📷 오늘의 한 장 사진 모달 (카메라 촬영 / 갤러리 선택) */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-[95] flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-[#FFFDF8] w-full max-w-sm rounded-3xl shadow-2xl border-4 border-amber-300 p-5 flex flex-col hobonichi-grid relative">
            <div className="flex items-center justify-between pb-3 border-b border-amber-200 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📷</span>
                <div>
                  <h3 className="text-base font-black text-stone-800">{t("photo_modal_title")}</h3>
                  <p className="text-[11px] text-stone-500 font-medium">{t("photo_modal_desc")}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPhotoModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 p-1.5 rounded-full hover:bg-stone-100 cursor-pointer transition-colors"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2.5">
              {/* 1. 기기 기본 카메라로 바로 사진 촬영 */}
              <button
                type="button"
                onClick={() => {
                  if (cameraInputRef.current) cameraInputRef.current.click();
                }}
                className="w-full p-3.5 bg-gradient-to-r from-amber-500 via-rose-400 to-pink-500 hover:from-amber-600 hover:to-pink-600 active:scale-98 text-white rounded-2xl font-black text-xs md:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
              >
                <span className="text-xl">📸</span>
                <span>{t("photo_camera_btn")}</span>
              </button>

              {/* 2. 라이브 뷰파인더 웹캠/카메라로 촬영 */}
              <button
                type="button"
                onClick={() => startLiveCamera('user')}
                className="w-full p-3 bg-white hover:bg-amber-50 active:scale-98 border-2 border-amber-300 rounded-2xl font-bold text-xs text-amber-900 flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all"
              >
                <span className="text-xl">🎥</span>
                <span>{t("photo_live_btn")}</span>
              </button>

              {/* 3. 앨범 / 사진 보관함에서 선택 */}
              <button
                type="button"
                onClick={() => {
                  if (galleryInputRef.current) galleryInputRef.current.click();
                }}
                className="w-full p-3 bg-white hover:bg-stone-100 active:scale-98 border-2 border-stone-200 rounded-2xl font-bold text-xs text-stone-700 flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-all"
              >
                <span className="text-xl">🖼️</span>
                <span>{t("photo_gallery_btn")}</span>
              </button>

              {/* 4. 기존 사진 삭제 (사진이 있을 경우에만 노출) */}
              {diaryEntry.photo && (
                <button
                  type="button"
                  onClick={() => {
                    savePhotoToDiary(null);
                    setIsPhotoModalOpen(false);
                    SoundEngine.playPop();
                  }}
                  className="w-full p-2.5 bg-rose-50 hover:bg-rose-100 active:scale-98 border border-rose-200 rounded-2xl font-bold text-xs text-rose-600 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <span>🗑️</span>
                  <span>{t("photo_delete_btn")}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsPhotoModalOpen(false)}
              className="w-full py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-600 font-bold rounded-xl text-xs cursor-pointer transition-all shrink-0"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* 🎥 라이브 뷰파인더 카메라 모달 */}
      {isLiveCameraOpen && (
        <div className="fixed inset-0 bg-stone-900/85 backdrop-blur-md z-[99] flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-[#1C1C1C] w-full max-w-sm rounded-3xl shadow-2xl border-4 border-amber-400 p-5 flex flex-col items-center relative text-white">
            <div className="w-full flex items-center justify-between pb-3 border-b border-stone-800 mb-3">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                <span>📷</span> 라이브 카메라 뷰파인더
              </span>
              <button
                type="button"
                onClick={stopLiveCamera}
                className="text-stone-400 hover:text-white p-1 rounded-full cursor-pointer hover:bg-stone-800 transition-colors"
              >
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {/* 비디오 뷰파인더 화면 */}
            <div className="w-full aspect-square bg-black rounded-2xl overflow-hidden relative border-2 border-stone-700 shadow-inner flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${cameraFacingMode === 'user' ? '-scale-x-100' : ''}`}
              />
              {/* 레트로 카메라 십자선 그리드 오버레이 */}
              <div className="absolute inset-4 border border-white/20 pointer-events-none rounded-xl"></div>
              <div className="absolute w-8 h-8 border-t-2 border-l-2 border-amber-400/80 top-6 left-6 pointer-events-none"></div>
              <div className="absolute w-8 h-8 border-t-2 border-r-2 border-amber-400/80 top-6 right-6 pointer-events-none"></div>
              <div className="absolute w-8 h-8 border-b-2 border-l-2 border-amber-400/80 bottom-6 left-6 pointer-events-none"></div>
              <div className="absolute w-8 h-8 border-b-2 border-r-2 border-amber-400/80 bottom-6 right-6 pointer-events-none"></div>
            </div>

            {/* 카메라 컨트롤 버튼들 */}
            <div className="w-full mt-4 flex items-center justify-around">
              {/* 전면/후면 전환 */}
              <button
                type="button"
                onClick={() => startLiveCamera(cameraFacingMode === 'user' ? 'environment' : 'user')}
                title="전면/후면 카메라 전환"
                className="p-3 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-full border border-stone-600 active:scale-95 transition-all cursor-pointer shadow"
              >
                🔄
              </button>

              {/* 셔터 찰칵 버튼 */}
              <button
                type="button"
                onClick={snapLivePhoto}
                className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 hover:from-amber-300 hover:to-rose-400 p-1.5 shadow-xl active:scale-90 transition-all cursor-pointer flex items-center justify-center ring-4 ring-white/30"
                title="사진 촬영 (찰칵!)"
              >
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center shadow-inner">
                  <span className="text-xl">📸</span>
                </div>
              </button>

              {/* 닫기/취소 */}
              <button
                type="button"
                onClick={stopLiveCamera}
                className="p-3 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-full border border-stone-600 active:scale-95 transition-all cursor-pointer text-xs font-bold shadow"
              >
                취소
              </button>
            </div>
            <p className="text-[11px] text-stone-400 mt-2 font-medium">가운데 셔터 버튼을 누르면 사진이 다이어리에 붙어요 🍓</p>
          </div>
        </div>
      )}
'''

# Insert modals right before the closing tag of the main container or right before rabbit question modal
content = content.replace('{/* 💌 [썸원 벤치마킹] 오늘의 과일토끼 1일 1질문 팝업 모달 */}', modals_code + '\n      {/* 💌 [썸원 벤치마킹] 오늘의 과일토끼 1일 1질문 팝업 모달 */}')
print("Photo modals inserted!")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("index.html camera feature applied successfully!")
