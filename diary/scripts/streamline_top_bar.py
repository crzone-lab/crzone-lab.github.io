#!/usr/bin/env python3
"""
Fruit Rabbit Days - Streamline Top Bar & Clean UI
1. Top tab bar: Reduced from 9 tabs to 6 core tabs (Home, Daily, Calendar, Salad, Shop, Settings).
   - Merged '오늘' into '데일리' (tapping Daily always navigates to today's date diary).
   - Removed duplicate '스티커편집' (sticker drawer and direct sticker taps handle this).
   - Removed duplicate '오늘의 질문' (prominently available on Page 1 card).
2. Right floating toolbar: Reduced from 4 wide buttons to 3 compact intuitive buttons:
   - [💬 토끼톡] (Rabbit Chat)
   - [🎨 스티커] (Sticker Drawer)
   - [⋮ 더보기] (More Menu: Font Color 🌈, Postcard 💌)
"""

import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(BASE_DIR, "index.html")

def apply():
    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Add isMoreMenuOpen state and closeAllModals update
    old_close_all = '''      const closeAllModals = () => {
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

    new_close_all = '''      const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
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
        setIsMoreMenuOpen(false);
        setSelectedStickerId(null);
      };'''

    if old_close_all not in content:
        print("❌ Error: old_close_all not found")
        return False
    content = content.replace(old_close_all, new_close_all)

    # 2. Replace the entire top bar (Row 1 tabs & Row 2 toolbar)
    old_top_area = '''                {/* 상단 탭 버튼 바 (포털 홈 복귀 + 탭 1열 정렬 + 상하 출렁임 차단 + 선택 시 칼라/태두리선 강조) */}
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
                </div>

                {/* 다이어리 본체 가죽 바인더 프레임 (가름끈 띠가 온전히 보이도록 overflow-visible) */}
                <div className="relative w-full flex-1 min-h-0 h-full bg-[#4FA698] p-2 md:p-5 pt-10 md:pt-14 pb-2 md:pb-6 rounded-3xl leather-shadow border-4 border-[#32756B] z-10 flex flex-col justify-between overflow-hidden">
                  <div className="absolute inset-1.5 rounded-2xl stitch-border pointer-events-none"></div>



                  {/* 우측 상단: 토끼톡, 폰트컬러(가로), 감성엽서, 스티커존 (선택 시 컬러 & 테두리선 강조) */}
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

    new_top_area = '''                {/* 상단 탭 버튼 바 (핵심 6개 탭으로 슬림화: 홈, 데일리, 캘린더, 감정샐러드, 스티커샵, 설정) */}
                <div 
                  className="w-full flex items-center gap-1.5 overflow-x-auto overflow-y-hidden touch-pan-x px-2 -mb-1 z-[120] no-scrollbar whitespace-nowrap h-10 md:h-11 select-none shrink-0"
                  style={{ overscrollBehaviorX: 'contain', overscrollBehaviorY: 'none', touchAction: 'pan-x', WebkitOverflowScrolling: 'touch' }}
                >
                  {/* 🏠 게임포털 홈으로 이동 버튼 */}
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

                  {/* 📖 데일리 탭 (누르면 오늘 날짜 첫 페이지로 바로 이동하도록 통합) */}
                  {(() => {
                    const isDailyActive = currentTab === 'daily';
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
                            text: '오늘 날짜 다이어리로 이동했습니다!'
                          });
                          setTimeout(() => setRibbonToast(null), 2500);
                        }}
                        title="오늘 날짜 데일리 다이어리"
                        className={`h-8 md:h-9 px-3.5 flex items-center gap-1 text-xs md:text-sm font-black rounded-t-xl whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isDailyActive 
                            ? 'bg-emerald-600 text-white ring-3 ring-amber-300 border-2 border-white shadow-xl scale-105 z-30' 
                            : 'bg-stone-200/90 text-stone-700 border-t-2 border-x-2 border-stone-300 hover:bg-white hover:text-stone-900 opacity-80'
                        }`}
                      >
                        {isDailyActive && <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse"></span>}
                        <span>{t("tab_daily")}</span>
                      </button>
                    );
                  })()}

                  {/* 📑 주요 다이어리 탭들 (캘린더, 감정샐러드, 스티커샵, 설정) */}
                  {[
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
                </div>

                {/* 다이어리 본체 가죽 바인더 프레임 (가름끈 띠가 온전히 보이도록 overflow-visible) */}
                <div className="relative w-full flex-1 min-h-0 h-full bg-[#4FA698] p-2 md:p-5 pt-10 md:pt-14 pb-2 md:pb-6 rounded-3xl leather-shadow border-4 border-[#32756B] z-10 flex flex-col justify-between overflow-hidden">
                  <div className="absolute inset-1.5 rounded-2xl stitch-border pointer-events-none"></div>

                  {/* 우측 상단 슬림 툴바: [💬 토끼톡] | [🎨 스티커] | [⋮ 더보기 (폰트컬러, 엽서)] */}
                  <div className="absolute top-2.5 right-2 md:right-5 z-[120] flex items-center gap-1.5 bg-[#235850]/95 backdrop-blur-md px-2 py-1 md:px-2.5 md:py-1.5 rounded-2xl shadow-xl border border-teal-300/40 text-white">
                    {/* 1. 토끼톡 버튼 (선택 시 ring-3 & border-2 강조) */}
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

                    {/* 2. 스티커존 버튼 (선택 시 ring-3 & border-2 강조) */}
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

                    <div className="h-4 w-px bg-teal-300/40 mx-0.5"></div>

                    {/* 3. [⋮ 더보기] 메뉴 (폰트컬러, 감성엽서 통합) */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          const willOpen = !isMoreMenuOpen;
                          closeAllModals();
                          if (willOpen) {
                            setIsMoreMenuOpen(true);
                            SoundEngine.playPop();
                          }
                        }}
                        title="더보기 (폰트 컬러, 감성 엽서)"
                        className={`w-7 h-7 md:w-8 md:h-8 rounded-xl font-black text-sm md:text-base shadow flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                          isMoreMenuOpen || isFontColorPickerOpen || isInstagramStoryModalOpen
                            ? 'bg-amber-400 text-stone-950 ring-2 ring-amber-300 scale-105 shadow-xl' 
                            : 'bg-stone-800/80 hover:bg-stone-800 text-stone-200 border border-teal-300/40 opacity-90'
                        }`}
                      >
                        <span>⋮</span>
                      </button>

                      {/* 더보기 팝오버 드롭다운 메뉴 */}
                      {isMoreMenuOpen && (
                        <div 
                          className="absolute top-9 right-0 z-50 bg-[#FFFDF8] p-1.5 rounded-2xl shadow-2xl border-2 border-teal-300/90 w-40 text-stone-800 hobonichi-grid animate-in fade-in zoom-in-95 duration-150 space-y-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* 폰트 컬러 변경 버튼 */}
                          <button
                            type="button"
                            onClick={() => {
                              setIsMoreMenuOpen(false);
                              setIsFontColorPickerOpen(true);
                              SoundEngine.playPop();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl hover:bg-amber-50 active:scale-95 text-left text-xs font-bold flex items-center justify-between transition-all cursor-pointer group"
                          >
                            <div className="flex items-center gap-1.5">
                              <span 
                                className="w-3.5 h-3.5 rounded-full border border-stone-400 shadow-2xs inline-block shrink-0" 
                                style={{ backgroundColor: diaryFontColor }}
                              ></span>
                              <span className="text-stone-800 group-hover:text-amber-900 font-black">폰트 컬러</span>
                            </div>
                            <span className="text-[10px] text-stone-400">7색 ›</span>
                          </button>

                          {/* 감성엽서 내보내기 버튼 */}
                          <button
                            type="button"
                            onClick={() => {
                              setIsMoreMenuOpen(false);
                              setIsInstagramStoryModalOpen(true);
                              SoundEngine.playPop();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-xl hover:bg-rose-50 active:scale-95 text-left text-xs font-bold flex items-center justify-between transition-all cursor-pointer group"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm">💌</span>
                              <span className="text-stone-800 group-hover:text-rose-900 font-black">감성 엽서</span>
                            </div>
                            <span className="text-[10px] text-stone-400">제작 ›</span>
                          </button>
                        </div>
                      )}

                      {/* 7가지 무지개 폰트 컬러 선택 팝업 (폰트 컬러 클릭 시 오픈) */}
                      {isFontColorPickerOpen && (
                        <div 
                          className="absolute top-9 right-0 z-50 bg-[#FFFDF8] p-3.5 rounded-2xl shadow-2xl border-2 border-amber-300 w-64 hobonichi-grid text-stone-800 animate-in fade-in zoom-in-95 duration-150"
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
                  </div>'''

    if old_top_area not in content:
        print("❌ Error: old_top_area not found")
        return False
    content = content.replace(old_top_area, new_top_area)

    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        f.write(content)

    print("🎉 Successfully streamlined top bar and toolbar!")
    return True

if __name__ == "__main__":
    if not apply():
        sys.exit(1)
