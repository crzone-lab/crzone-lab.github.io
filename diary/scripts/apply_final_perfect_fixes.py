#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. 상단 바인더 좌측 로고 (수박토끼 + 후르티데이 다이어리) 완전 삭제!
old_binder_logo = """                  {/* 좌측 상단: 브랜드 타이틀 (수박토끼 + 후르티데이 다이어리) */}
                  <div className="absolute top-2.5 md:top-3 left-3 md:left-6 z-30 flex items-center gap-1.5 md:gap-2 text-white/95 text-xs font-bold pointer-events-none">
                    <img src="./assets/stickers/fr-01.png" alt="수박토끼" className="w-6 h-6 md:w-7 md:h-7 object-contain drop-shadow" />
                    <span className="tracking-tight font-black text-xs md:text-sm drop-shadow truncate max-w-[160px] md:max-w-none">{t("app_title")}</span>
                  </div>"""

if old_binder_logo in content:
    content = content.replace(old_binder_logo, "", 1)
    print("1. Binder top-left logo removed successfully.")
else:
    print("1. Binder top-left logo NOT found!")

# 2. 하단 1페이지 다꾸·일기 버튼 삭제 -> 원형 다음 화살표(>)로 교체 및 바로가기 띠와 겹치지 않게 위로 올림
old_page1_bottom = """                            <div className="mt-4 pt-3 flex items-center justify-between text-[11px] text-stone-500 relative z-10">
                              {/* 하단 좌측 원형 화살표 버튼: 하루 전 날짜로 이동 */}
                              <button
                                type="button"
                                onClick={goToPrevDate}
                                title="하루 전 날짜 (어제)로 이동"
                                className="w-8 h-8 rounded-full bg-white hover:bg-teal-500 text-stone-700 hover:text-white border-2 border-teal-400/80 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                              >
                                <Icon name="chevron-left" className="w-4 h-4" />
                              </button>



                              {/* 모바일 화면에서 2페이지(일기·다꾸)로 넘기는 버튼 */}
                              <button
                                type="button"
                                onClick={goToNextPage}
                                title="다음 페이지 (일기·다꾸) 보기"
                                className="md:hidden px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-500 text-teal-800 hover:text-white border border-teal-300 shadow-sm flex items-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold text-[11px]"
                              >
                                <span>다꾸·일기</span>
                                <Icon name="chevron-right" className="w-3.5 h-3.5" />
                              </button>
                              <span className="hidden md:inline-block w-8"></span>
                            </div>"""

new_page1_bottom = """                            <div className="mt-3 pt-2 mb-6 pb-2 flex items-center justify-between text-[11px] text-stone-500 relative z-20">
                              {/* 하단 좌측 원형 화살표 버튼: 하루 전 날짜로 이동 */}
                              <button
                                type="button"
                                onClick={goToPrevDate}
                                title="하루 전 날짜 (어제)로 이동"
                                className="w-8 h-8 rounded-full bg-white hover:bg-teal-500 text-stone-700 hover:text-white border-2 border-teal-400/80 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                              >
                                <Icon name="chevron-left" className="w-4 h-4" />
                              </button>

                              {/* 하단 우측 원형 화살표 버튼: 다음 페이지(다꾸·일기)로 이동 (위로 띄워 책갈피 띠와 겹침 완벽 차단) */}
                              <button
                                type="button"
                                onClick={window.innerWidth < 768 ? goToNextPage : goToNextDate}
                                title="다음 페이지 (다꾸·일기) 보기"
                                className="w-8 h-8 rounded-full bg-white hover:bg-teal-500 text-stone-700 hover:text-white border-2 border-teal-400/80 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                              >
                                <Icon name="chevron-right" className="w-4 h-4" />
                              </button>
                            </div>"""

if old_page1_bottom in content:
    content = content.replace(old_page1_bottom, new_page1_bottom, 1)
    print("2. Page 1 bottom arrows updated successfully.")
else:
    print("2. Page 1 bottom arrows NOT found!")

# 3. 하단 2페이지 화살표도 위로 올려 책갈피 띠와 겹치지 않게 처리
old_page2_bottom = """                            <div className="mt-3 pt-1 flex items-center justify-between text-[11px] text-stone-500 relative z-10">
                              {/* 모바일 화면에서 1페이지(일정)로 되돌아가는 버튼 */}
                              <button
                                type="button"
                                onClick={goToPrevPage}
                                title="이전 페이지 (일정·기록) 보기"
                                className="md:hidden px-2.5 py-1 rounded-full bg-teal-50 hover:bg-teal-500 text-teal-800 hover:text-white border border-teal-300 shadow-sm flex items-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer font-bold text-[11px]"
                              >
                                <Icon name="chevron-left" className="w-3.5 h-3.5" />
                                <span>일정·기록</span>
                              </button>
                              <span className="hidden md:inline-block w-8"></span>



                              {/* 하단 우측 원형 화살표 버튼: 다음날 날짜로 이동 (잘림 방지 mr-2 shrink-0 적용) */}
                              <button
                                type="button"
                                onClick={goToNextDate}
                                title="다음날 날짜 (내일)로 이동"
                                className="w-8 h-8 rounded-full bg-white hover:bg-teal-500 text-stone-700 hover:text-white border-2 border-teal-400/80 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer mr-2 shrink-0"
                              >
                                <Icon name="chevron-right" className="w-4 h-4" />
                              </button>
                            </div>"""

new_page2_bottom = """                            <div className="mt-3 pt-1 mb-6 pb-2 flex items-center justify-between text-[11px] text-stone-500 relative z-20">
                              {/* 모바일 화면에서 1페이지(일정)로 되돌아가는 원형 화살표 버튼 */}
                              <button
                                type="button"
                                onClick={window.innerWidth < 768 ? goToPrevPage : goToPrevDate}
                                title="이전 페이지 (일정·기록) 보기"
                                className="w-8 h-8 rounded-full bg-white hover:bg-teal-500 text-stone-700 hover:text-white border-2 border-teal-400/80 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer"
                              >
                                <Icon name="chevron-left" className="w-4 h-4" />
                              </button>

                              {/* 하단 우측 원형 화살표 버튼: 다음날 날짜로 이동 */}
                              <button
                                type="button"
                                onClick={goToNextDate}
                                title="다음날 날짜 (내일)로 이동"
                                className="w-8 h-8 rounded-full bg-white hover:bg-teal-500 text-stone-700 hover:text-white border-2 border-teal-400/80 shadow-md flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer mr-2 shrink-0"
                              >
                                <Icon name="chevron-right" className="w-4 h-4" />
                              </button>
                            </div>"""

if old_page2_bottom in content:
    content = content.replace(old_page2_bottom, new_page2_bottom, 1)
    print("3. Page 2 bottom arrows updated successfully.")
else:
    print("3. Page 2 bottom arrows NOT found!")

# 4. 상단 리본 탭 바 맨 왼쪽에 '포털' 버튼 추가!
old_ribbon_start = """                {/* 상단 탭 버튼 바 (커버 닫기 버튼 삭제 및 가로 1열 정렬) */}
                <div className="w-full flex items-end gap-1.5 overflow-x-auto px-2 -mb-1 z-20 no-scrollbar whitespace-nowrap">
                  {/* 처음으로(오늘 날짜 첫 페이지로 돌아오기) 버튼 (그림 아이콘 삭제, 폰트사이즈 확대) */}"""

new_ribbon_start = """                {/* 상단 탭 버튼 바 (포털 홈 복귀 + 탭 1열 정렬) */}
                <div className="w-full flex items-end gap-1.5 overflow-x-auto px-2 -mb-1 z-20 no-scrollbar whitespace-nowrap">
                  {/* 🏠 포털 홈으로 돌아가기 버튼 (리본 탭 맨 앞) */}
                  <button
                    onClick={() => {
                      SoundEngine.playPop();
                      window.location.href = 'https://fruitrabbitgame.vercel.app/index.html';
                    }}
                    title="게임포털 홈으로 돌아가기"
                    className="px-3.5 py-2 text-xs md:text-sm font-black text-stone-900 bg-amber-400 hover:bg-amber-300 active:scale-95 rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all border-t border-x border-amber-300 cursor-pointer"
                  >
                    <span>포털</span>
                  </button>

                  {/* 처음으로(오늘 날짜 첫 페이지로 돌아오기) 버튼 (그림 아이콘 삭제, 폰트사이즈 확대) */}"""

if old_ribbon_start in content:
    content = content.replace(old_ribbon_start, new_ribbon_start, 1)
    print("4. Ribbon bar '포털' button added successfully.")
else:
    print("4. Ribbon bar '포털' button NOT found!")

# 5. 커버 화면 상단 바: 포털, 커버편집, 다이어리 펼치기 (그림 아이콘 삭제, 텍스트 전용)
old_cover_top = """                {/* 상단 힌트 바 (문구: 🎨 커버 편집) */}
                <div className="flex items-center gap-2 mb-1.5 z-20 shrink-0">
                  <button
                    onClick={() => {
                      setHasStarted(false);
                      setIsOpen(false);
                      setPageIndex(0);
                      SoundEngine.playPageTurn();
                    }}
                    title="로고 첫 페이지로 이동"
                    className="p-1.5 bg-white hover:bg-stone-100 text-stone-700 rounded-full border border-stone-300 shadow-sm text-xs font-bold flex items-center gap-1 active:scale-95 transition-all"
                  >
                    <Icon name="home" className="w-3.5 h-3.5 text-stone-600" />
                  </button>
                  <button
                    onClick={() => {
                      setIsStickerDrawerOpen(true);
                      if (coverStickers.length > 0 && !selectedCoverStickerId) {
                        setSelectedCoverStickerId(coverStickers[0].id);
                      }
                      SoundEngine.playPop();
                    }}
                    className="px-3.5 py-1.5 bg-white hover:bg-amber-50 active:scale-95 text-amber-900 rounded-full border border-amber-300 shadow-sm text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Icon name="palette" className="w-3.5 h-3.5 text-amber-600" />
                    <span>🎨 {t("cover_edit_btn")}</span>
                  </button>
                  <button
                    onClick={toggleBook}
                    className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 active:scale-95 text-white rounded-full shadow-sm text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Icon name="book-open" className="w-3.5 h-3.5" />
                    <span>📖 다이어리 펼치기</span>
                  </button>
                </div>"""

new_cover_top = """                {/* 상단 힌트 바 (포털, 커버편집, 다이어리 펼치기 - 그림 아이콘 없음, 글자 확대) */}
                <div className="flex items-center gap-2 mb-1.5 z-20 shrink-0">
                  <button
                    onClick={() => window.location.href = 'https://fruitrabbitgame.vercel.app/index.html'}
                    title="게임포털 홈으로 돌아가기"
                    className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-stone-900 rounded-full shadow-sm text-xs md:text-sm font-black flex items-center shrink-0 cursor-pointer active:scale-95 transition-all"
                  >
                    <span>포털</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsStickerDrawerOpen(true);
                      if (coverStickers.length > 0 && !selectedCoverStickerId) {
                        setSelectedCoverStickerId(coverStickers[0].id);
                      }
                      SoundEngine.playPop();
                    }}
                    title="커버 스티커 편집"
                    className="px-3.5 py-1.5 bg-white hover:bg-amber-50 active:scale-95 text-amber-900 rounded-full border border-amber-300 shadow-sm text-xs md:text-sm font-black flex items-center shrink-0 cursor-pointer transition-all"
                  >
                    <span>커버편집</span>
                  </button>
                  <button
                    onClick={toggleBook}
                    title="다이어리 펼치기"
                    className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 active:scale-95 text-white rounded-full shadow-sm text-xs md:text-sm font-black flex items-center shrink-0 cursor-pointer transition-all"
                  >
                    <span>다이어리 펼치기</span>
                  </button>
                </div>"""

if old_cover_top in content:
    content = content.replace(old_cover_top, new_cover_top, 1)
    print("5. Cover top bar updated successfully.")
else:
    print("5. Cover top bar NOT found!")

# 6. 커버 화면 하단 바(커버편집, 기본복원, 비우기, 다이어리펼치기) 전체 삭제!
old_cover_bottom = """                    <div className="flex items-center justify-between px-3 py-1.5 bg-[#3B8F81] rounded-xl border border-teal-300/40 shadow-inner mt-2">
                      <div className="flex items-center gap-1.5">
                        <button 
                          onClick={() => {
                            setIsStickerDrawerOpen(true);
                            if (coverStickers.length > 0 && !selectedCoverStickerId) {
                              setSelectedCoverStickerId(coverStickers[0].id);
                            }
                            SoundEngine.playPop();
                          }}
                          className="text-white text-xs font-bold hover:underline flex items-center gap-1 cursor-pointer mr-1"
                        >
                          <Icon name="palette" className="w-3.5 h-3.5 text-amber-300" />
                          <span>🎨 {t("cover_edit_btn")}</span>
                        </button>
                        <button
                          onClick={() => {
                            setCoverStickers(DEFAULT_COVER_STICKERS);
                            setSelectedCoverStickerId(null);
                            SoundEngine.playPop();
                          }}
                          title="과일토끼 & 과일 & 말풍선 기본 커버 디자인 복원"
                          className="text-[10px] text-teal-100 hover:text-white bg-teal-800/50 hover:bg-teal-700/60 px-2 py-0.5 rounded cursor-pointer transition-colors"
                        >
                          기본 복원
                        </button>
                        <button
                          onClick={() => {
                            setCoverStickers([]);
                            setSelectedCoverStickerId(null);
                            SoundEngine.playPop();
                          }}
                          title="커버 스티커 전체 비우기"
                          className="text-[10px] text-rose-200 hover:text-white bg-rose-900/40 hover:bg-rose-800/60 px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                        >
                          비우기
                        </button>
                      </div>
                      <button 
                        onClick={toggleBook}
                        className="text-xs bg-amber-400 hover:bg-amber-300 text-stone-900 font-extrabold px-3 py-1 rounded-lg flex items-center gap-1 shadow cursor-pointer transition-transform active:scale-95"
                      >
                        <span>{t("open_diary_btn")}</span>
                        <Icon name="arrow-right" className="w-3.5 h-3.5" />
                      </button>
                    </div>"""

if old_cover_bottom in content:
    content = content.replace(old_cover_bottom, "", 1)
    print("6. Cover bottom bar removed completely.")
else:
    print("6. Cover bottom bar NOT found!")

# 7. 포털에서 진입 시 즉시 다이어리 시작 & 원터치 풀화면 보장
old_init_splash = """    window.__startRequested = false;
    window.__quickAction = null;"""

new_init_splash = """    try {
      const urlParams = new URLSearchParams(window.location.search);
      const isFromPortal = urlParams.get('start') === 'true' || urlParams.get('start') === '1' || document.referrer.includes('fruitrabbitgame.vercel.app');
      window.__startRequested = isFromPortal || false;
    } catch(e) {
      window.__startRequested = false;
    }
    window.__quickAction = null;"""

if old_init_splash in content:
    content = content.replace(old_init_splash, new_init_splash, 1)
    print("7. Instant portal direct-start check added.")
else:
    print("7. Instant portal direct-start check NOT found!")

# React state hasStarted initialization
old_has_started = """      const [hasStarted, setHasStarted] = useState(() => {
        try {
          return !!window.__startRequested;
        } catch(e) {
          return false;
        }
      });"""

new_has_started = """      const [hasStarted, setHasStarted] = useState(() => {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const isFromPortal = urlParams.get('start') === 'true' || urlParams.get('start') === '1' || document.referrer.includes('fruitrabbitgame.vercel.app');
          return isFromPortal || !!window.__startRequested;
        } catch(e) {
          return !!window.__startRequested;
        }
      });"""

if old_has_started in content:
    content = content.replace(old_has_started, new_has_started, 1)
    print("8. React hasStarted direct check updated.")
else:
    print("8. React hasStarted direct check NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All requested modifications successfully saved!")
