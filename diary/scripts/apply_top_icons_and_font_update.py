#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. i18n 번역 문구 수정 (이모지 및 접두사 정리)
# 한국어
content = content.replace('tab_daily: "📖 데일리",', 'tab_daily: "데일리",')
content = content.replace('tab_monthly: "🗓️ 먼슬리",', 'tab_monthly: "먼슬리",')
content = content.replace('tab_salad: "🥗 감정 샐러드",', 'tab_salad: "감정 샐러드",')
content = content.replace('tab_shop: "🛍️ 스티커샵",', 'tab_shop: "스티커샵",')
content = content.replace('tab_settings: "⚙️ 설정",', 'tab_settings: "설정",')
content = content.replace('tab_question: "💌 오늘의 질문",', 'tab_question: "오늘의 질문",')
content = content.replace('tab_chat: "💬 1:1 토끼톡",', 'tab_chat: "토끼톡",')
content = content.replace('palette_btn: "스티커 팔레트 열기",', 'palette_btn: "스티커존",')
content = content.replace('font_color_btn: "폰트 컬러",', 'font_color_btn: "폰트컬러",')

# 영어
content = content.replace('tab_daily: "📖 Daily",', 'tab_daily: "Daily",')
content = content.replace('tab_monthly: "🗓️ Monthly",', 'tab_monthly: "Monthly",')
content = content.replace('tab_salad: "🥗 Mood Salad",', 'tab_salad: "Mood Salad",')
content = content.replace('tab_shop: "🛍️ Sticker Shop",', 'tab_shop: "Sticker Shop",')
content = content.replace('tab_settings: "⚙️ Settings",', 'tab_settings: "Settings",')
content = content.replace('tab_question: "💌 Daily Q&A",', 'tab_question: "Daily Q&A",')
content = content.replace('tab_chat: "💬 Rabbit Talk",', 'tab_chat: "Rabbit Talk",')
content = content.replace('palette_btn: "Open Sticker Palette",', 'palette_btn: "Sticker Zone",')
content = content.replace('font_color_btn: "Font Color",', 'font_color_btn: "Font Color",')

# 일본어
content = content.replace('tab_daily: "📖 デイリー",', 'tab_daily: "デイリー",')
content = content.replace('tab_monthly: "🗓️ マンスリー",', 'tab_monthly: "マンスリー",')
content = content.replace('tab_salad: "🥗 感情サラダ",', 'tab_salad: "感情サラダ",')
content = content.replace('tab_shop: "🛍️ シールショップ",', 'tab_shop: "シールショップ",')
content = content.replace('tab_settings: "⚙️ 設定",', 'tab_settings: "設定",')
content = content.replace('tab_question: "💌 今日の質問",', 'tab_question: "今日の質問",')
content = content.replace('tab_chat: "💬 うさぎトーク",', 'tab_chat: "うさぎトーク",')
content = content.replace('palette_btn: "シールパレットを開く",', 'palette_btn: "ステッカーゾーン",')
content = content.replace('font_color_btn: "文字色",', 'font_color_btn: "文字色",')

# 중국어
content = content.replace('tab_daily: "📖 日计划",', 'tab_daily: "日计划",')
content = content.replace('tab_monthly: "🗓️ 月计划",', 'tab_monthly: "月计划",')
content = content.replace('tab_salad: "🥗 心情沙拉",', 'tab_salad: "心情沙拉",')
content = content.replace('tab_shop: "🛍️ 贴纸小店",', 'tab_shop: "贴纸小店",')
content = content.replace('tab_settings: "⚙️ 设置",', 'tab_settings: "设置",')
content = content.replace('tab_question: "💌 今日问答",', 'tab_question: "今日问答",')
content = content.replace('tab_chat: "💬 兔子畅聊",', 'tab_chat: "兔子畅聊",')
content = content.replace('palette_btn: "展开贴纸抽屉",', 'palette_btn: "贴纸专区",')
content = content.replace('font_color_btn: "文字颜色",', 'font_color_btn: "文字颜色",')

# 베트남어
content = content.replace('tab_daily: "📖 Hàng ngày",', 'tab_daily: "Hàng ngày",')
content = content.replace('tab_monthly: "🗓️ Hàng tháng",', 'tab_monthly: "Hàng tháng",')
content = content.replace('tab_salad: "🥗 Salad cảm xúc",', 'tab_salad: "Salad cảm xúc",')
content = content.replace('tab_shop: "🛍️ Cửa hàng sticker",', 'tab_shop: "Cửa hàng sticker",')
content = content.replace('tab_settings: "⚙️ Cài đặt",', 'tab_settings: "Cài đặt",')
content = content.replace('tab_question: "💌 Câu hỏi hôm nay",', 'tab_question: "Câu hỏi hôm nay",')
content = content.replace('tab_chat: "💬 Thỏ Trò Chuyện",', 'tab_chat: "Thỏ Trò Chuyện",')
content = content.replace('palette_btn: "Mở bảng Sticker",', 'palette_btn: "Khu Sticker",')
content = content.replace('font_color_btn: "Màu chữ",', 'font_color_btn: "Màu chữ",')

print("1. i18n strings updated successfully.")

# 2. 상단 리본 탭 바에서 그림 아이콘 제거 및 폰트 사이즈 키우기
old_ribbon_bar = """                  {/* 처음으로(오늘 날짜 첫 페이지로 돌아오기) 버튼 */}
                  <button
                    onClick={() => {
                      SoundEngine.playPageTurn();
                      SoundEngine.playPop();
                      try { Haptics.trigger('medium'); } catch(e) {}
                      setCurrentTab('daily');
                      setPageIndex(0);
                      loadDateEntry(getTodayDateStr());
                      setRibbonToast({
                        color: 'pink',
                        date: getTodayDateStr(),
                        text: `📅 오늘 날짜 첫 페이지로 이동했습니다!`
                      });
                      setTimeout(() => setRibbonToast(null), 2500);
                    }}
                    title="오늘 날짜 첫 페이지로 돌아오기"
                    className="px-2.5 py-2 text-xs font-bold text-stone-700 bg-white/95 hover:bg-stone-100 active:scale-95 rounded-t-xl shadow flex items-center gap-1 shrink-0 border-t border-x border-stone-300 cursor-pointer"
                  >
                    <Icon name="home" className="w-3.5 h-3.5 text-stone-600" />
                    <span className="hidden sm:inline">{t("tab_home")}</span>
                  </button>

                  {/* 스티커 편집 모드 토글 버튼 */}
                  <button
                    onClick={() => {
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
                    className={`px-3 py-2 text-xs font-bold rounded-t-xl shadow whitespace-nowrap transition-all border-t border-x border-amber-300 flex items-center gap-1.5 shrink-0 cursor-pointer ${
                      selectedStickerId ? 'bg-amber-400 text-stone-900 ring-2 ring-amber-200' : 'bg-white/95 hover:bg-amber-50 text-amber-900'
                    }`}
                  >
                    <Icon name="palette" className="w-3.5 h-3.5 text-amber-700" />
                    <span>{t("tab_deco_mode")}</span>
                  </button>

                  {/* 주요 다이어리 탭들 */}
                  {[
                    { id: 'daily', transKey: 'tab_daily', color: 'bg-emerald-500' },
                    { id: 'monthly', transKey: 'tab_monthly', color: 'bg-amber-500' },
                    { id: 'salad', transKey: 'tab_salad', color: 'bg-rose-500' },
                    { id: 'shop', transKey: 'tab_shop', color: 'bg-purple-500' },
                    { id: 'settings', transKey: 'tab_settings', color: 'bg-stone-500' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        SoundEngine.playPageTurn();
                        setCurrentTab(tab.id);
                      }}
                      className={`px-3.5 py-2 text-xs font-bold text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all ${tab.color} ${
                        currentTab === tab.id ? 'translate-y-0 opacity-100 ring-2 ring-white/60' : 'translate-y-1 opacity-80 hover:opacity-100'
                      }`}
                    >
                      {t(tab.transKey)}
                    </button>
                  ))}
                  
                  {/* 썸원 벤치마킹: 💌 오늘의 질문 탭 버튼 */}
                  <button
                    onClick={() => {
                      setIsRabbitQuestionModalOpen(true);
                      SoundEngine.playPop();
                    }}
                    title="1일 1과일 감성 문답 (둘 다 답하면 공개!)"
                    className="relative px-3.5 py-2 text-xs font-bold text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all bg-gradient-to-r from-amber-500 via-rose-400 to-pink-500 hover:from-amber-600 hover:to-pink-600 active:scale-95 flex items-center gap-1.5 cursor-pointer ring-2 ring-white/60 translate-y-1 hover:translate-y-0"
                  >
                    <span>{t("tab_question")}</span>"""

new_ribbon_bar = """                  {/* 처음으로(오늘 날짜 첫 페이지로 돌아오기) 버튼 (그림 아이콘 삭제, 폰트사이즈 확대) */}
                  <button
                    onClick={() => {
                      SoundEngine.playPageTurn();
                      SoundEngine.playPop();
                      try { Haptics.trigger('medium'); } catch(e) {}
                      setCurrentTab('daily');
                      setPageIndex(0);
                      loadDateEntry(getTodayDateStr());
                      setRibbonToast({
                        color: 'pink',
                        date: getTodayDateStr(),
                        text: `오늘 날짜 첫 페이지로 이동했습니다!`
                      });
                      setTimeout(() => setRibbonToast(null), 2500);
                    }}
                    title="오늘 날짜 첫 페이지로 돌아오기"
                    className="px-2.5 py-2 text-xs md:text-sm font-black text-stone-700 bg-white/95 hover:bg-stone-100 active:scale-95 rounded-t-xl shadow flex items-center shrink-0 border-t border-x border-stone-300 cursor-pointer"
                  >
                    <span>{t("tab_home")}</span>
                  </button>

                  {/* 스티커 편집 모드 토글 버튼 (그림 아이콘 삭제, 폰트사이즈 확대) */}
                  <button
                    onClick={() => {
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
                    className={`px-3 py-2 text-xs md:text-sm font-black rounded-t-xl shadow whitespace-nowrap transition-all border-t border-x border-amber-300 flex items-center shrink-0 cursor-pointer ${
                      selectedStickerId ? 'bg-amber-400 text-stone-900 ring-2 ring-amber-200' : 'bg-white/95 hover:bg-amber-50 text-amber-900'
                    }`}
                  >
                    <span>{t("tab_deco_mode")}</span>
                  </button>

                  {/* 주요 다이어리 탭들 (그림 아이콘 없음, 폰트사이즈 확대) */}
                  {[
                    { id: 'daily', transKey: 'tab_daily', color: 'bg-emerald-500' },
                    { id: 'monthly', transKey: 'tab_monthly', color: 'bg-amber-500' },
                    { id: 'salad', transKey: 'tab_salad', color: 'bg-rose-500' },
                    { id: 'shop', transKey: 'tab_shop', color: 'bg-purple-500' },
                    { id: 'settings', transKey: 'tab_settings', color: 'bg-stone-500' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        SoundEngine.playPageTurn();
                        setCurrentTab(tab.id);
                      }}
                      className={`px-3 py-2 text-xs md:text-sm font-black text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all ${tab.color} ${
                        currentTab === tab.id ? 'translate-y-0 opacity-100 ring-2 ring-white/60' : 'translate-y-1 opacity-80 hover:opacity-100'
                      }`}
                    >
                      {t(tab.transKey)}
                    </button>
                  ))}
                  
                  {/* 오늘의 질문 탭 버튼 (그림 아이콘 없음, 폰트사이즈 확대) */}
                  <button
                    onClick={() => {
                      setIsRabbitQuestionModalOpen(true);
                      SoundEngine.playPop();
                    }}
                    title="1일 1과일 감성 문답"
                    className="relative px-3 py-2 text-xs md:text-sm font-black text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all bg-gradient-to-r from-amber-500 via-rose-400 to-pink-500 hover:from-amber-600 hover:to-pink-600 active:scale-95 flex items-center gap-1 cursor-pointer ring-2 ring-white/60 translate-y-1 hover:translate-y-0"
                  >
                    <span>{t("tab_question")}</span>"""

if old_ribbon_bar in content:
    content = content.replace(old_ribbon_bar, new_ribbon_bar, 1)
    print("2. Ribbon bar buttons updated successfully.")
else:
    print("2. Ribbon bar buttons NOT found!")

# 3. 토끼톡 리본 탭 클래스 폰트 크기 확대
old_chat_tab = """                  {/* 비트윈 벤치마킹: 1:1 토끼톡 탭 버튼 */}
                  <button
                    onClick={() => {
                      setIsChatOpen(true);
                      setUnreadChatCount(0);
                      SoundEngine.playPop();
                    }}
                    title="1:1 실시간 토끼톡 (P2P 채팅)"
                    className="relative px-3.5 py-2 text-xs font-bold text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 active:scale-95 flex items-center gap-1.5 cursor-pointer ring-2 ring-white/60 translate-y-1 hover:translate-y-0"
                  >"""

new_chat_tab = """                  {/* 실시간 토끼톡 탭 버튼 (그림 아이콘 없음, 폰트사이즈 확대) */}
                  <button
                    onClick={() => {
                      setIsChatOpen(true);
                      setUnreadChatCount(0);
                      SoundEngine.playPop();
                    }}
                    title="실시간 토끼톡 (채팅)"
                    className="relative px-3 py-2 text-xs md:text-sm font-black text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 active:scale-95 flex items-center gap-1 cursor-pointer ring-2 ring-white/60 translate-y-1 hover:translate-y-0"
                  >"""

if old_chat_tab in content:
    content = content.replace(old_chat_tab, new_chat_tab, 1)
    print("3. Chat ribbon tab updated successfully.")
else:
    print("3. Chat ribbon tab NOT found!")

# 4. 바인더 상단 우측 버튼 바: 토끼톡, 폰트컬러, 감성엽서, 스티커존
old_header_btns = """                  {/* 우측 상단: 1:1 토끼톡, 폰트 컬러(무지개 7색), 스티커 팔레트 열기 */}
                  <div className="absolute top-2.5 right-2 md:right-5 z-40 flex items-center gap-1.5 bg-[#235850]/95 backdrop-blur-md px-2 py-1 md:px-2.5 md:py-1.5 rounded-2xl shadow-xl border border-teal-300/40 text-white">
                    {/* 1:1 실시간 토끼톡 버튼 */}
                    <button
                      onClick={() => {
                        setIsChatOpen(true);
                        setUnreadChatCount(0);
                        SoundEngine.playPop();
                      }}
                      title="1:1 실시간 토끼톡 (P2P 채팅)"
                      className="px-2 py-0.5 md:px-2.5 md:py-1 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 active:scale-95 text-white rounded-xl font-black text-[10px] md:text-xs shadow flex items-center gap-1 cursor-pointer transition-transform shrink-0"
                    >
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

                    {/* 폰트 칼라 바꾸기 버튼 (스티커 팔레트 열기 바로 왼쪽!) */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          setIsFontColorPickerOpen(prev => !prev);
                          SoundEngine.playPop();
                        }}
                        title="다이어리 폰트 컬러 바꾸기 (7가지 무지개 컬러)"
                        className="px-2 py-0.5 md:px-2.5 md:py-1 bg-stone-900/80 hover:bg-stone-900 active:scale-95 text-white rounded-xl font-bold text-[10px] md:text-xs shadow flex items-center gap-1.5 cursor-pointer transition-transform shrink-0 border border-stone-600"
                      >
                        <span 
                          className="w-3 h-3 rounded-full border border-white/80 shadow-xs inline-block shrink-0" 
                          style={{ backgroundColor: diaryFontColor }}
                        ></span>
                        <span>🎨 {t("font_color_btn")}</span>
                      </button>"""

new_header_btns = """                  {/* 우측 상단: 토끼톡, 폰트컬러(가로), 감성엽서, 스티커존 */}
                  <div className="absolute top-2.5 right-2 md:right-5 z-40 flex items-center gap-1.5 bg-[#235850]/95 backdrop-blur-md px-2 py-1 md:px-2.5 md:py-1.5 rounded-2xl shadow-xl border border-teal-300/40 text-white">
                    {/* 토끼톡 버튼 (그림 아이콘 없음, 폰트사이즈 확대) */}
                    <button
                      onClick={() => {
                        setIsChatOpen(true);
                        setUnreadChatCount(0);
                        SoundEngine.playPop();
                      }}
                      title="실시간 토끼톡"
                      className="px-2.5 py-1 md:px-3 md:py-1.5 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 active:scale-95 text-white rounded-xl font-black text-xs md:text-sm shadow flex items-center gap-1 cursor-pointer transition-transform shrink-0"
                    >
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

                    {/* 폰트컬러 버튼 (가로로 폰트컬러, 그림 아이콘 삭제, 폰트사이즈 확대) */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          setIsFontColorPickerOpen(prev => !prev);
                          SoundEngine.playPop();
                        }}
                        title="다이어리 폰트 컬러 바꾸기 (7가지 무지개 컬러)"
                        className="px-2.5 py-1 md:px-3 md:py-1.5 bg-stone-900/80 hover:bg-stone-900 active:scale-95 text-white rounded-xl font-black text-xs md:text-sm shadow flex items-center gap-1.5 cursor-pointer transition-transform shrink-0 border border-stone-600"
                      >
                        <span 
                          className="w-3.5 h-3.5 rounded-full border border-white/80 shadow-xs inline-block shrink-0" 
                          style={{ backgroundColor: diaryFontColor }}
                        ></span>
                        <span className="whitespace-nowrap font-black">{t("font_color_btn")}</span>
                      </button>"""

if old_header_btns in content:
    content = content.replace(old_header_btns, new_header_btns, 1)
    print("4. Header buttons (토끼톡, 폰트컬러) updated successfully.")
else:
    print("4. Header buttons (토끼톡, 폰트컬러) NOT found!")

# 5. 감성엽서와 스티커존 버튼
old_postcard_sticker = """                    {/* 💌 감성 엽서 (9:16) 내보내기 버튼 */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsInstagramStoryModalOpen(true);
                        SoundEngine.playPop();
                      }}
                      title="오늘의 감성 엽서(9:16) 만들기 & 공유"
                      className="px-2 py-0.5 md:px-2.5 md:py-1 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-600 hover:to-amber-600 active:scale-95 text-white rounded-xl font-black text-[10px] md:text-xs shadow flex items-center gap-1 cursor-pointer transition-transform shrink-0"
                    >
                      <span>💌 감성 엽서</span>
                    </button>

                    <div className="h-4 w-px bg-teal-300/40 mx-0.5"></div>

                    {/* 스티커 팔레트 열기 버튼 */}
                    <button
                      onClick={() => {
                        setIsStickerDrawerOpen(prev => !prev);
                        SoundEngine.playPop();
                      }}
                      title="스티커 팔레트 열기/닫기"
                      className="px-2 py-0.5 md:px-2.5 md:py-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-900 rounded-xl font-black text-[10px] md:text-xs shadow flex items-center gap-1 cursor-pointer transition-transform shrink-0"
                    >
                      <Icon name="sparkles" className="w-3 h-3 md:w-3.5 md:h-3.5 text-stone-900" />
                      <span>{t("palette_btn")}</span>
                    </button>"""

new_postcard_sticker = """                    {/* 감성엽서 내보내기 버튼 (그림 아이콘 삭제, 폰트사이즈 확대) */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsInstagramStoryModalOpen(true);
                        SoundEngine.playPop();
                      }}
                      title="오늘의 감성 엽서(9:16) 만들기 & 공유"
                      className="px-2.5 py-1 md:px-3 md:py-1.5 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-600 hover:to-amber-600 active:scale-95 text-white rounded-xl font-black text-xs md:text-sm shadow flex items-center cursor-pointer transition-transform shrink-0"
                    >
                      <span>감성엽서</span>
                    </button>

                    <div className="h-4 w-px bg-teal-300/40 mx-0.5"></div>

                    {/* 스티커존 버튼 (그림 아이콘 삭제, 폰트사이즈 확대) */}
                    <button
                      onClick={() => {
                        setIsStickerDrawerOpen(prev => !prev);
                        SoundEngine.playPop();
                      }}
                      title="스티커존 열기/닫기"
                      className="px-2.5 py-1 md:px-3 md:py-1.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-stone-900 rounded-xl font-black text-xs md:text-sm shadow flex items-center cursor-pointer transition-transform shrink-0"
                    >
                      <span>{t("palette_btn")}</span>
                    </button>"""

if old_postcard_sticker in content:
    content = content.replace(old_postcard_sticker, new_postcard_sticker, 1)
    print("5. Postcard and Sticker zone buttons updated successfully.")
else:
    print("5. Postcard and Sticker zone buttons NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All top icons and font updates saved to index.html!")
