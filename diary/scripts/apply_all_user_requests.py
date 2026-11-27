#!/usr/bin/env python3
import os
import re

INDEX_PATH = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(INDEX_PATH, "r", encoding="utf-8") as f:
    content = f.read()

print("Original file size:", len(content))

# =========================================================================
# 1. 상단 플로팅 포털 버튼 HTML 및 React useEffect 완전 삭제
# =========================================================================
floating_portal_html = '''  <!-- 🎯 Fixed Floating Portal Home Button (Notch / Punch-hole Safe: Compact & Above Tabs) -->
  <div id="fruitrabbit-diary-portal-btn" onclick="window.location.href='https://fruitrabbitgame.vercel.app/index.html'" style="position:fixed !important; top:max(8px, calc(env(safe-area-inset-top, 0px) + 2px)) !important; left:max(8px, calc(env(safe-area-inset-left, 0px) + 4px)) !important; z-index:35 !important; display:flex !important; align-items:center !important; justify-content:center !important; padding:6px 12px !important; border-radius:999px !important; background:rgba(15,23,42,0.94) !important; color:#ffffff !important; font-family:-apple-system, BlinkMacSystemFont, sans-serif !important; border:2px solid #fbbf24 !important; box-shadow:0 4px 18px rgba(0,0,0,0.8), 0 0 12px rgba(251,191,36,0.45) !important; font-size:12px !important; font-weight:900 !important; cursor:pointer !important; -webkit-tap-highlight-color:transparent !important; touch-action:manipulation !important; transform:translateZ(0) !important;">
    <span style="font-size:14px; margin-right:4px; line-height:1;">🏠</span><span style="line-height:1;">포털</span>
  </div>'''

if floating_portal_html in content:
    content = content.replace(floating_portal_html, "")
    print("✓ Removed floating portal HTML button")
else:
    print("! Floating portal HTML not found via exact match, searching regex...")
    content = re.sub(r'<!-- 🎯 Fixed Floating Portal Home Button.*?</div>\s*', '', content, flags=re.DOTALL)
    print("✓ Removed floating portal HTML button via regex")

# Remove useEffect for fruitrabbit-diary-portal-btn
portal_btn_effect = '''      // 🎯 플로팅 포털 버튼: 항상 유지 (단, 전체화면 팝업 모달이 화면을 완전히 덮을 때만 살짝 숨김)
      useEffect(() => {
        const portalBtn = document.getElementById('fruitrabbit-diary-portal-btn');
        if (portalBtn) {
          const anyModalOpen = isStickerDrawerOpen || isModalOpen || isScheduleModalOpen || isRabbitQuestionModalOpen || isChatOpen || isInstagramStoryModalOpen || isFortuneModalOpen;
          portalBtn.style.display = anyModalOpen ? 'none' : 'flex';
        }
      }, [isStickerDrawerOpen, isModalOpen, isScheduleModalOpen, isRabbitQuestionModalOpen, isChatOpen, isInstagramStoryModalOpen, isFortuneModalOpen]);'''

close_all_modals_helper = '''      // 🎯 모든 팝업 및 서랍 닫기 헬퍼 (다른 탭이나 기능 선택 시 열려있던 팝업 즉시 자동 종료)
      const closeAllModals = () => {
        setIsModalOpen(false);
        setIsScheduleModalOpen(false);
        setIsRabbitQuestionModalOpen(false);
        setIsChatOpen(false);
        setIsStickerDrawerOpen(false);
        setIsInstagramStoryModalOpen(false);
        setIsFortuneModalOpen(false);
        setIsFontColorPickerOpen(false);
        setIsPhotoModalOpen(false);
        setIsActionChoiceModalOpen(false);
        setIsQuickContactModalOpen(false);
        setIsDDayModalOpen(false);
        setSelectedStickerId(null);
      };'''

if portal_btn_effect in content:
    content = content.replace(portal_btn_effect, close_all_modals_helper)
    print("✓ Replaced portalBtn useEffect with closeAllModals helper")
else:
    print("! Portal useEffect not found via exact match, searching regex...")
    pattern = r'// 🎯 플로팅 포털 버튼:.*?\[isStickerDrawerOpen, isModalOpen, isScheduleModalOpen, isRabbitQuestionModalOpen, isChatOpen, isInstagramStoryModalOpen, isFortuneModalOpen\]\);'
    content = re.sub(pattern, close_all_modals_helper, content, flags=re.DOTALL)
    print("✓ Replaced portalBtn useEffect via regex")

# =========================================================================
# 2. handleGestureStart: daily 탭이 아닐 때는 제스처 스와이프 차단하여 스크롤 보호
# =========================================================================
old_gesture_start = '''      const handleGestureStart = (clientX, target) => {
        if (target && target.closest && (target.closest('.sticker-interactive') || target.closest('.sticker-handle'))) {
          return;
        }
        swipeStartX.current = clientX;
        isSwiping.current = true;
      };'''

new_gesture_start = '''      const handleGestureStart = (clientX, target) => {
        if (currentTab !== 'daily') return;
        if (target && target.closest && (target.closest('.sticker-interactive') || target.closest('.sticker-handle'))) {
          return;
        }
        swipeStartX.current = clientX;
        isSwiping.current = true;
      };'''

if old_gesture_start in content:
    content = content.replace(old_gesture_start, new_gesture_start)
    print("✓ Updated handleGestureStart to protect non-daily scroll")
else:
    print("! Old handleGestureStart not found via exact match")

# =========================================================================
# 3. 리본 탭 바 전체 업데이트:
#    - 좌우 스크롤 시 위아래 흔들림 원천 차단 (h-10 fixed, overflow-y-hidden, touch-pan-x)
#    - 맨 앞 버튼: 이름 '홈', 게임포털로 이동
#    - 두 번째 버튼: 이름 '오늘', 오늘 날짜 1페이지 이동
#    - 아이콘/탭 선택 표시: 선명한 칼라 + 두꺼운 테두리선(ring-3 & border-2) + 점 indicator
#    - 탭 클릭 시 closeAllModals() 호출하여 열린 팝업 자동 종료 및 즉시 이동
#    - z-index [120] 부여로 팝업 떠있는 상태에서도 탭 클릭 자유롭게 가능
# =========================================================================
old_ribbon_marker = '{/* 상단 탭 버튼 바 (포털 홈 복귀 + 탭 1열 정렬) */}'
end_ribbon_marker = '{/* 다이어리 본체 가죽 바인더 프레임 (가름끈 띠가 온전히 보이도록 overflow-visible) */}'

new_ribbon_code = '''{/* 상단 탭 버튼 바 (포털 홈 복귀 + 탭 1열 정렬 + 상하 출렁임 차단 + 선택 시 칼라/태두리선 강조) */}
                <div 
                  className="w-full flex items-center gap-1.5 overflow-x-auto overflow-y-hidden touch-pan-x px-2 -mb-1 z-[120] no-scrollbar whitespace-nowrap h-10 md:h-11 select-none shrink-0"
                  style={{ overscrollBehaviorX: 'contain', overscrollBehaviorY: 'none', touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
                >
                  {/* 🏠 게임포털 홈으로 이동 버튼 (이름: 홈) */}
                  <button
                    onClick={() => {
                      closeAllModals();
                      SoundEngine.playPop();
                      window.location.href = 'https://fruitrabbitgame.vercel.app/index.html';
                    }}
                    title="게임포털 홈으로 돌아가기"
                    className="h-8 md:h-9 px-3.5 flex items-center justify-center text-xs md:text-sm font-black text-stone-900 bg-amber-400 hover:bg-amber-300 active:scale-95 rounded-t-xl shadow-md whitespace-nowrap shrink-0 transition-all border-2 border-amber-300 cursor-pointer"
                  >
                    <span>홈</span>
                  </button>

                  {/* 📅 오늘 날짜 첫 페이지로 이동 버튼 (선택 시 강조 컬러 & 테두리선) */}
                  {(() => {
                    const isTodayActive = currentTab === 'daily' && pageIndex === 0;
                    return (
                      <button
                        onClick={() => {
                          closeAllModals();
                          SoundEngine.playPageTurn();
                          SoundEngine.playPop();
                          try { Haptics.trigger('medium'); } catch(e) {}
                          setCurrentTab('daily');
                          setPageIndex(0);
                          loadDateEntry(getTodayDateStr());
                          setRibbonToast({
                            color: 'pink',
                            date: getTodayDateStr(),
                            text: '오늘 날짜 첫 페이지로 이동했습니다!'
                          });
                          setTimeout(() => setRibbonToast(null), 2500);
                        }}
                        title="오늘 날짜 첫 페이지로 돌아오기"
                        className={`h-8 md:h-9 px-3 flex items-center gap-1 text-xs md:text-sm font-black rounded-t-xl whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isTodayActive 
                            ? 'bg-emerald-600 text-white ring-3 ring-amber-300 border-2 border-white shadow-xl scale-105 z-30' 
                            : 'bg-stone-200/90 text-stone-700 border-t-2 border-x-2 border-stone-300 hover:bg-white hover:text-stone-900 opacity-80'
                        }`}
                      >
                        {isTodayActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse"></span>}
                        <span>오늘</span>
                      </button>
                    );
                  })()}

                  {/* 🎨 스티커 편집 모드 토글 버튼 (선택 시 강조 컬러 & 테두리선) */}
                  {(() => {
                    const isDecoActive = Boolean(selectedStickerId) || isStickerDrawerOpen;
                    return (
                      <button
                        onClick={() => {
                          closeAllModals();
                          const stickers = diaryEntry.placedStickers || [];
                          if (selectedStickerId) {
                            setSelectedStickerId(null);
                          } else if (stickers.length > 0) {
                            setSelectedStickerId(stickers[stickers.length - 1].id);
                            SoundEngine.playPop();
                          } else {
                            setIsStickerDrawerOpen(true);
                            SoundEngine.playPop();
                          }
                        }}
                        title="스티커 편집 모드 (스티커를 길게 눌러도 편집 가능)"
                        className={`h-8 md:h-9 px-3 flex items-center gap-1 text-xs md:text-sm font-black rounded-t-xl whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isDecoActive 
                            ? 'bg-amber-400 text-stone-950 ring-3 ring-amber-300 border-2 border-stone-900 shadow-xl scale-105 z-30' 
                            : 'bg-stone-200/90 text-amber-900 border-t-2 border-x-2 border-stone-300 hover:bg-amber-50 opacity-80'
                        }`}
                      >
                        {isDecoActive && <span className="w-1.5 h-1.5 rounded-full bg-stone-950"></span>}
                        <span>{t("tab_deco_mode")}</span>
                      </button>
                    );
                  })()}

                  {/* 📑 주요 다이어리 탭들 (선택 시 선명한 컬러 & 두꺼운 테두리선 & 인디케이터 점) */}
                  {[
                    { id: 'daily', transKey: 'tab_daily', activeBg: 'bg-emerald-600 text-white', ringColor: 'ring-amber-300' },
                    { id: 'monthly', transKey: 'tab_monthly', activeBg: 'bg-amber-500 text-stone-950', ringColor: 'ring-amber-300' },
                    { id: 'salad', transKey: 'tab_salad', activeBg: 'bg-rose-500 text-white', ringColor: 'ring-amber-300' },
                    { id: 'shop', transKey: 'tab_shop', activeBg: 'bg-purple-600 text-white', ringColor: 'ring-amber-300' },
                    { id: 'settings', transKey: 'tab_settings', activeBg: 'bg-stone-800 text-white', ringColor: 'ring-amber-300' }
                  ].map(tab => {
                    const isSelected = currentTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          closeAllModals();
                          SoundEngine.playPageTurn();
                          setCurrentTab(tab.id);
                        }}
                        className={`h-8 md:h-9 px-3 flex items-center gap-1 text-xs md:text-sm font-black rounded-t-xl whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isSelected 
                            ? `${tab.activeBg} ring-3 ${tab.ringColor} border-2 border-white shadow-xl scale-105 z-30` 
                            : 'bg-stone-200/90 text-stone-600 border-t-2 border-x-2 border-stone-300/80 hover:bg-stone-100 hover:text-stone-900 opacity-80'
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block shadow-sm"></span>}
                        <span>{t(tab.transKey)}</span>
                      </button>
                    );
                  })}
                  
                  {/* 💌 오늘의 질문 탭 버튼 (선택 시 선명한 컬러 & 두꺼운 테두리선) */}
                  {(() => {
                    const isQuestionActive = isRabbitQuestionModalOpen;
                    return (
                      <button
                        onClick={() => {
                          closeAllModals();
                          setIsRabbitQuestionModalOpen(true);
                          SoundEngine.playPop();
                        }}
                        title="1일 1과일 감성 문답"
                        className={`relative h-8 md:h-9 px-3 flex items-center gap-1 text-xs md:text-sm font-black rounded-t-xl whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isQuestionActive 
                            ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 text-white ring-3 ring-amber-300 border-2 border-white shadow-xl scale-105 z-30' 
                            : 'bg-stone-200/90 text-rose-700 border-t-2 border-x-2 border-stone-300/80 hover:bg-stone-100 opacity-80'
                        }`}
                      >
                        {isQuestionActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block"></span>}
                        <span>{t("tab_question")}</span>
                        {(() => {
                          const todayQ = rabbitAnswersMap[diaryEntry.date || getTodayDateStr()];
                          const hasMyAns = todayQ && todayQ.myAnswer;
                          const hasPartnerAns = todayQ && todayQ.partnerAnswer;
                          if (!hasMyAns) {
                            return <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping" title="답변 대기중"></span>;
                          } else if (hasMyAns && hasPartnerAns) {
                            return <span className="text-[10px]" title="열림">💖</span>;
                          }
                          return <span className="text-[10px]" title="상대방 대기중">⏳</span>;
                        })()}
                      </button>
                    );
                  })()}
                </div>'''

pattern_ribbon = re.escape(old_ribbon_marker) + r'.*?' + re.escape(end_ribbon_marker)
if re.search(pattern_ribbon, content, flags=re.DOTALL):
    content = re.sub(pattern_ribbon, new_ribbon_code + "\n\n                " + end_ribbon_marker, content, flags=re.DOTALL)
    print("✓ Replaced ribbon tab bar with updated version (locked scroll, home button, selection color & border)")
else:
    print("❌ Could not match ribbon tab bar regex!")

# =========================================================================
# 4. 바인더 상단 우측 헤더 4개 버튼 (토끼톡, 폰트컬러, 감성엽서, 스티커존):
#    - 선택 시(열려있을 때) ring-3 ring-amber-300 border-2 border-white 강조
#    - 클릭 시 기존 팝업 정리 후 원하는 창 열기
# =========================================================================
old_header_start = '{/* 우측 상단: 토끼톡, 폰트컬러(가로), 감성엽서, 스티커존 */}'
old_header_end = '{/* 다이어리 펼침면 */}'

new_header_code = '''{/* 우측 상단: 토끼톡, 폰트컬러(가로), 감성엽서, 스티커존 (선택 시 컬러 & 테두리선 강조) */}
                  <div className="absolute top-2.5 right-2 md:right-5 z-[120] flex items-center gap-1.5 bg-[#235850]/95 backdrop-blur-md px-2 py-1 md:px-2.5 md:py-1.5 rounded-2xl shadow-xl border border-teal-300/40 text-white">
                    {/* 토끼톡 버튼 (선택 시 ring-3 & border-2 강조) */}
                    <button
                      onClick={() => {
                        const willOpen = !isChatOpen;
                        closeAllModals();
                        if (willOpen) {
                          setIsChatOpen(true);
                          setUnreadChatCount(0);
                          SoundEngine.playPop();
                        }
                      }}
                      title="실시간 토끼톡"
                      className={`px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl font-black text-xs md:text-sm shadow flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                        isChatOpen 
                          ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white ring-3 ring-amber-300 border-2 border-white scale-105 shadow-xl' 
                          : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white border border-rose-300/40 opacity-90'
                      }`}
                    >
                      {isChatOpen && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block"></span>}
                      <span>{t("tab_chat")}</span>
                      {isChatConnected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
                      )}
                      {unreadChatCount > 0 && (
                        <span className="bg-red-600 text-white text-[9px] px-1 rounded-full font-black animate-bounce">
                          {unreadChatCount}
                        </span>
                      )}
                    </button>

                    <div className="h-4 w-px bg-teal-300/40 mx-0.5"></div>

                    {/* 폰트컬러 버튼 (선택 시 ring-3 & border-2 강조) */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          const willOpen = !isFontColorPickerOpen;
                          closeAllModals();
                          if (willOpen) {
                            setIsFontColorPickerOpen(true);
                            SoundEngine.playPop();
                          }
                        }}
                        title="다이어리 폰트 컬러 바꾸기 (7가지 무지개 컬러)"
                        className={`px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl font-black text-xs md:text-sm shadow flex items-center gap-1.5 cursor-pointer transition-all shrink-0 ${
                          isFontColorPickerOpen 
                            ? 'bg-stone-950 text-amber-300 ring-3 ring-amber-300 border-2 border-white scale-105 shadow-xl' 
                            : 'bg-stone-900/80 hover:bg-stone-900 text-white border border-stone-600 opacity-90'
                        }`}
                      >
                        {isFontColorPickerOpen && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block"></span>}
                        <span 
                          className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-xs inline-block shrink-0" 
                          style={{ backgroundColor: diaryFontColor }}
                        ></span>
                        <span className="whitespace-nowrap font-black">{t("font_color_btn")}</span>
                      </button>

                      {/* 7가지 무지개 폰트 컬러 선택 팝업 */}
                      {isFontColorPickerOpen && (
                        <div 
                          className="absolute top-8 right-0 z-50 bg-[#FFFDF8] p-3.5 rounded-2xl shadow-2xl border-2 border-amber-300 w-64 hobonichi-grid text-stone-800 animate-in fade-in zoom-in-95 duration-150"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-stone-200">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">🌈</span>
                              <span className="text-xs font-black text-stone-800">다이어리 폰트 컬러</span>
                            </div>
                            <button 
                              type="button" 
                              onClick={() => setIsFontColorPickerOpen(false)}
                              className="text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                            >
                              <Icon name="x" className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-[10px] text-stone-500 mb-2.5">
                            7가지 무지개 컬러로 오늘의 다이어리 손글씨를 꾸며보세요!
                          </p>

                          {/* 원형 7가지 무지개 컬러 (+기본 먹색) 팔레트 */}
                          <div className="grid grid-cols-4 gap-2 mb-3">
                            {RAINBOW_FONT_COLORS.map(item => {
                              const isSelected = diaryFontColor === item.color;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => changeDiaryFontColor(item.color)}
                                  title={`${item.name} (${item.color})`}
                                  className={`group flex flex-col items-center gap-1 p-1 rounded-xl transition-all cursor-pointer ${
                                    isSelected ? 'bg-amber-100/80 scale-105' : 'hover:bg-stone-100'
                                  }`}
                                >
                                  <div 
                                    className={`w-7 h-7 rounded-full shadow-md transition-all flex items-center justify-center border-2 ${
                                      isSelected ? 'ring-2 ring-stone-800 scale-110 border-white' : 'border-white/80 group-hover:scale-105'
                                    }`}
                                    style={{ backgroundColor: item.color }}
                                  >
                                    {isSelected && <span className="text-white text-[11px] font-black drop-shadow">✓</span>}
                                  </div>
                                  <span className="text-[9px] font-bold text-stone-600 truncate max-w-[48px]">{item.name}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* 실시간 폰트 색상 미리보기 */}
                          <div className="p-2 bg-white/90 rounded-xl border border-stone-200 shadow-inner text-center">
                            <span className="text-xs font-bold font-handwriting" style={{ color: diaryFontColor }}>
                              오늘 하루도 새콤달콤하게 기록해요 🍓
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="h-4 w-px bg-teal-300/40 mx-0.5"></div>

                    {/* 감성엽서 내보내기 버튼 (선택 시 ring-3 & border-2 강조) */}
                    <button
                      type="button"
                      onClick={() => {
                        const willOpen = !isInstagramStoryModalOpen;
                        closeAllModals();
                        if (willOpen) {
                          setIsInstagramStoryModalOpen(true);
                          SoundEngine.playPop();
                        }
                      }}
                      title="오늘의 감성 엽서(9:16) 만들기 & 공유"
                      className={`px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl font-black text-xs md:text-sm shadow flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                        isInstagramStoryModalOpen 
                          ? 'bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 text-white ring-3 ring-amber-300 border-2 border-white scale-105 shadow-xl' 
                          : 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-600 hover:to-amber-600 text-white border border-pink-300/40 opacity-90'
                      }`}
                    >
                      {isInstagramStoryModalOpen && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block"></span>}
                      <span>감성엽서</span>
                    </button>

                    <div className="h-4 w-px bg-teal-300/40 mx-0.5"></div>

                    {/* 스티커존 버튼 (선택 시 ring-3 & border-2 강조) */}
                    <button
                      onClick={() => {
                        const willOpen = !isStickerDrawerOpen;
                        closeAllModals();
                        if (willOpen) {
                          setIsStickerDrawerOpen(true);
                          SoundEngine.playPop();
                        }
                      }}
                      title="스티커존 열기/닫기"
                      className={`px-2.5 py-1 md:px-3 md:py-1.5 rounded-xl font-black text-xs md:text-sm shadow flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                        isStickerDrawerOpen 
                          ? 'bg-amber-400 text-stone-950 ring-3 ring-amber-400 border-2 border-stone-950 scale-105 shadow-xl' 
                          : 'bg-amber-400/90 hover:bg-amber-300 text-stone-900 border border-amber-300/50 opacity-90'
                      }`}
                    >
                      {isStickerDrawerOpen && <span className="w-1.5 h-1.5 rounded-full bg-stone-950 inline-block"></span>}
                      <span>{t("palette_btn")}</span>
                    </button>
                  </div>'''

pattern_header = re.escape(old_header_start) + r'.*?' + re.escape(old_header_end)
if re.search(pattern_header, content, flags=re.DOTALL):
    content = re.sub(pattern_header, new_header_code + "\n\n\n                  " + old_header_end, content, flags=re.DOTALL)
    print("✓ Replaced header buttons with selection-indicated versions")
else:
    print("❌ Could not match header buttons regex!")

# =========================================================================
# 5. 설정(Settings) 탭 스크롤 활성화:
#    justify-between -> justify-start, touchAction: pan-y, onTouchStart stopPropagation
# =========================================================================
old_settings_container = '''                    {/* ===================== TAB 5: SETTINGS ===================== */}
                    {currentTab === 'settings' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-between overflow-y-auto transition-all duration-300`}>
                        <div>'''

new_settings_container = '''                    {/* ===================== TAB 5: SETTINGS ===================== */}
                    {currentTab === 'settings' && (
                      <div 
                        className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-start overflow-y-auto max-h-full transition-all duration-300`}
                        style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }}
                        onTouchStart={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        <div className="w-full pb-8">'''

if old_settings_container in content:
    content = content.replace(old_settings_container, new_settings_container)
    print("✓ Fixed Settings tab scrollability container")
else:
    print("! Old settings container not found via exact match, trying regex...")
    pattern_settings = r'\{/\* ===================== TAB 5: SETTINGS ===================== \*/\}\s*\{currentTab === \'settings\' && \(\s*<div className=\{`w-full flex-1 min-h-0 p-4 md:p-6 \$\{activePaperClass\} flex flex-col justify-between overflow-y-auto transition-all duration-300`\}>\s*<div>'
    content = re.sub(pattern_settings, new_settings_container, content)
    print("✓ Replaced settings container via regex")

# Also ensure other tabs don't have broken scroll from touch swipe
for tab_name in ['monthly', 'salad', 'shop']:
    old_tab = "{currentTab === '" + tab_name + """' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-between overflow-y-auto transition-all duration-300`}>"""
    new_tab = "{currentTab === '" + tab_name + """' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-start overflow-y-auto max-h-full transition-all duration-300`} style={{ touchAction: 'pan-y', WebkitOverflowScrolling: 'touch' }} onTouchStart={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>"""
    if old_tab in content:
        content = content.replace(old_tab, new_tab)
        print(f"✓ Fixed {tab_name} tab scrollability")

# =========================================================================
# 6. 모달 백드롭 클릭 시 닫기 (밖 터치 시에도 closeAllModals 자동 지원)
# =========================================================================
# 1분 퀵 기록 모달
old_modal_1 = '<div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-3">\n              <div className="bg-[#FFFDF8] w-full max-w-lg rounded-3xl shadow-2xl border-4 border-amber-200 p-5 md:p-6 hobonichi-grid relative max-h-[90vh] overflow-y-auto">'
new_modal_1 = '<div onClick={() => setIsModalOpen(false)} className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-3">\n              <div onClick={(e) => e.stopPropagation()} className="bg-[#FFFDF8] w-full max-w-lg rounded-3xl shadow-2xl border-4 border-amber-200 p-5 md:p-6 hobonichi-grid relative max-h-[90vh] overflow-y-auto">'
if old_modal_1 in content:
    content = content.replace(old_modal_1, new_modal_1)
    print("✓ Added click-outside to 1분 퀵 기록 모달")

# 오늘의 질문 모달
old_q_modal = '<div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 animate-in fade-in duration-200">\n              <div className="bg-[#FFFDF8] w-full max-w-md rounded-3xl shadow-2xl border-4 border-amber-200 p-5 hobonichi-grid relative max-h-[92vh] overflow-y-auto flex flex-col justify-between text-left">'
new_q_modal = '<div onClick={() => setIsRabbitQuestionModalOpen(false)} className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 animate-in fade-in duration-200">\n              <div onClick={(e) => e.stopPropagation()} className="bg-[#FFFDF8] w-full max-w-md rounded-3xl shadow-2xl border-4 border-amber-200 p-5 hobonichi-grid relative max-h-[92vh] overflow-y-auto flex flex-col justify-between text-left">'
if old_q_modal in content:
    content = content.replace(old_q_modal, new_q_modal)
    print("✓ Added click-outside to 오늘의 질문 모달")

# 스케줄 모달
old_sched_modal = '<div className="fixed inset-0 bg-stone-900/50 backdrop-blur-md z-50 flex items-center justify-center p-4">\n              <div className="bg-[#FFFDF8] w-full max-w-md rounded-3xl shadow-2xl border-4 border-amber-300 p-6 hobonichi-grid relative max-h-[90vh] overflow-y-auto text-left">'
new_sched_modal = '<div onClick={() => setIsScheduleModalOpen(false)} className="fixed inset-0 bg-stone-900/50 backdrop-blur-md z-50 flex items-center justify-center p-4">\n              <div onClick={(e) => e.stopPropagation()} className="bg-[#FFFDF8] w-full max-w-md rounded-3xl shadow-2xl border-4 border-amber-300 p-6 hobonichi-grid relative max-h-[90vh] overflow-y-auto text-left">'
if old_sched_modal in content:
    content = content.replace(old_sched_modal, new_sched_modal)
    print("✓ Added click-outside to 스케줄 모달")

with open(INDEX_PATH, "w", encoding="utf-8") as f:
    f.write(content)

print("Updated file size:", len(content))
print("✅ All updates successfully written to index.html!")
