#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. CSS: .book-cover-responsive and .book-spread-responsive
old_css = """    /* 반응형 커버 & 다이어리 컨테이너 (모바일 100dvh 세로 가득 채움 + 노치 세이프 + 태블릿 펼침) */
    .book-cover-responsive {
      height: calc(100dvh - max(14px, env(safe-area-inset-top)) - max(10px, env(safe-area-inset-bottom)) - 54px);
      max-height: 860px;
      aspect-ratio: 380 / 670;
      max-width: 96vw;
    }
    @media (min-width: 768px) {
      .book-cover-responsive {
        height: min(calc(100dvh - 70px), 780px);
        aspect-ratio: 420 / 720;
      }
    }

    /* 펼쳐진 다이어리 반응형 높이 & 너비 (모바일 세로 가득 채움 + 하단 빈공간 제거 + 태블릿 양면 펼침) */
    .book-spread-responsive {
      width: 100%;
      height: calc(100dvh - max(14px, env(safe-area-inset-top)) - max(10px, env(safe-area-inset-bottom)) - 42px);
      min-height: 640px;
      max-height: 940px;
      display: flex;
      flex-direction: column;
    }
    @media (min-width: 768px) {
      .book-spread-responsive {
        max-width: min(94vw, 1180px);
        height: min(calc(100dvh - 70px), 820px);
        min-height: 680px;
        max-height: 840px;
      }
    }"""

new_css = """    /* 반응형 커버 컨테이너 (모바일 노치 안전 + 화면 가득 채움) */
    .book-cover-responsive {
      width: 100%;
      max-width: 440px;
      height: 100%;
      flex: 1 1 0%;
      min-height: 0;
      max-height: calc(100dvh - max(50px, calc(env(safe-area-inset-top, 0px) + 10px)) - max(16px, calc(env(safe-area-inset-bottom, 0px) + 8px)) - 54px);
      aspect-ratio: 380 / 640;
      margin: auto;
    }
    @media (min-width: 768px) {
      .book-cover-responsive {
        max-width: 480px;
        height: min(calc(100dvh - 80px), 780px);
        aspect-ratio: 420 / 720;
      }
    }

    /* 펼쳐진 다이어리 반응형 높이 & 너비 (모바일 세로 100% 완전 밀착 + 하단 빈 공간 0px + 노치 회피) */
    .book-spread-responsive {
      width: 100%;
      height: 100% !important;
      flex: 1 1 0% !important;
      min-height: 0 !important;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      margin: 0;
      padding-bottom: max(6px, env(safe-area-inset-bottom, 0px));
    }
    @media (min-width: 768px) {
      .book-spread-responsive {
        max-width: min(94vw, 1180px);
        height: min(calc(100dvh - 70px), 820px) !important;
        flex: initial !important;
        min-height: 680px !important;
        max-height: 840px !important;
        margin: auto;
        padding-bottom: 0;
      }
    }"""

if old_css in content:
    content = content.replace(old_css, new_css, 1)
    print("1. CSS updated successfully.")
else:
    print("1. CSS NOT found!")

# 2. body and portal button and root
old_body = """<body class="w-full min-h-full min-h-[100dvh] flex flex-col items-center justify-center p-0 m-0 bg-[#E6DFCE] overflow-x-hidden">
  <!-- 🎯 Fixed Floating Portal Home Button (Notch Safe) -->
  <div id="fruitrabbit-diary-portal-btn" onclick="window.location.href='https://fruitrabbitgame.vercel.app/index.html'" style="position:fixed !important; top:max(10px, calc(env(safe-area-inset-top, 0px) + 4px)) !important; left:max(10px, calc(env(safe-area-inset-left, 0px) + 6px)) !important; z-index:35 !important; display:flex !important; align-items:center !important; justify-content:center !important; padding:9px 16px !important; border-radius:999px !important; background:rgba(15,23,42,0.94) !important; color:#ffffff !important; font-family:-apple-system, BlinkMacSystemFont, sans-serif !important; border:2px solid #fbbf24 !important; box-shadow:0 4px 18px rgba(0,0,0,0.8), 0 0 12px rgba(251,191,36,0.45) !important; font-size:13px !important; font-weight:900 !important; cursor:pointer !important; -webkit-tap-highlight-color:transparent !important; touch-action:manipulation !important; transform:translateZ(0) !important;">
    <span style="font-size:16px; margin-right:5px; line-height:1;">🏠</span><span style="line-height:1;">포털</span>
  </div>"""

new_body = """<body class="w-full h-full min-h-[100dvh] h-[100dvh] flex flex-col items-center justify-between p-0 m-0 bg-[#E6DFCE] overflow-hidden">
  <!-- 🎯 Fixed Floating Portal Home Button (Notch / Punch-hole Safe: Compact & Above Tabs) -->
  <div id="fruitrabbit-diary-portal-btn" onclick="window.location.href='https://fruitrabbitgame.vercel.app/index.html'" style="position:fixed !important; top:max(8px, calc(env(safe-area-inset-top, 0px) + 2px)) !important; left:max(8px, calc(env(safe-area-inset-left, 0px) + 4px)) !important; z-index:35 !important; display:flex !important; align-items:center !important; justify-content:center !important; padding:6px 12px !important; border-radius:999px !important; background:rgba(15,23,42,0.94) !important; color:#ffffff !important; font-family:-apple-system, BlinkMacSystemFont, sans-serif !important; border:2px solid #fbbf24 !important; box-shadow:0 4px 18px rgba(0,0,0,0.8), 0 0 12px rgba(251,191,36,0.45) !important; font-size:12px !important; font-weight:900 !important; cursor:pointer !important; -webkit-tap-highlight-color:transparent !important; touch-action:manipulation !important; transform:translateZ(0) !important;">
    <span style="font-size:14px; margin-right:4px; line-height:1;">🏠</span><span style="line-height:1;">포털</span>
  </div>"""

if old_body in content:
    content = content.replace(old_body, new_body, 1)
    print("2. body and portal button updated successfully.")
else:
    print("2. body and portal button NOT found!")

# root element
old_root = """  <div id="root" class="w-full min-h-full min-h-[100dvh] flex flex-col items-center justify-start md:justify-center overflow-x-hidden pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]">"""
new_root = """  <div id="root" class="w-full h-full min-h-[100dvh] h-[100dvh] flex flex-col items-center justify-between overflow-hidden p-0 m-0">"""

if old_root in content:
    content = content.replace(old_root, new_root, 1)
    print("3. root updated successfully.")
else:
    print("3. root NOT found!")

# 4. main_wrap around line 7929
old_main = """        <div className={`w-full ${!isOpen ? 'h-[100dvh] overflow-hidden' : 'h-[100dvh] min-h-[100dvh] overflow-hidden md:overflow-auto pt-[max(12px,env(safe-area-inset-top))] pb-[max(10px,env(safe-area-inset-bottom))] md:py-6'} flex flex-col items-center justify-between p-0 m-0`}>"""
new_main = """        <div className={`w-full h-full h-[100dvh] min-h-[100dvh] overflow-hidden flex flex-col items-center justify-between p-0 m-0 pt-[max(50px,calc(env(safe-area-inset-top,0px)+12px))] pb-[max(6px,env(safe-area-inset-bottom,0px))] md:pt-4 md:pb-6`}>"""

if old_main in content:
    content = content.replace(old_main, new_main, 1)
    print("4. main_wrap updated successfully.")
else:
    print("4. main_wrap NOT found!")

# 5. perspective-stage (line ~8063)
old_stage = """          <div className="perspective-stage w-full h-full flex justify-center items-start md:items-center py-0 relative">"""
new_stage = """          <div className="perspective-stage w-full flex-1 min-h-0 h-full flex flex-col justify-between items-center py-0 relative">"""

if old_stage in content:
    content = content.replace(old_stage, new_stage, 1)
    print("5. perspective-stage updated successfully.")
else:
    print("5. perspective-stage NOT found!")

# 6. cover container (line ~8067)
old_cover_cont = """            {!isOpen && (
              <div className="flex flex-col items-center justify-start md:justify-center w-full flex-1 min-h-0 pt-[max(8px,env(safe-area-inset-top))] pb-[max(8px,env(safe-area-inset-bottom))] px-2">"""

new_cover_cont = """            {!isOpen && (
              <div className="flex flex-col items-center justify-between w-full flex-1 min-h-0 h-full pt-1 pb-[max(8px,env(safe-area-inset-bottom,0px))] px-2">"""

if old_cover_cont in content:
    content = content.replace(old_cover_cont, new_cover_cont, 1)
    print("6. cover container updated successfully.")
else:
    print("6. cover container NOT found!")

# 7. spread container (line ~8272)
old_spread_cont = """            {isOpen && (
              <div className="relative flex flex-col items-center w-full book-spread-responsive px-1 md:px-3 flex-1 min-h-0 justify-between">"""

new_spread_cont = """            {isOpen && (
              <div className="relative flex flex-col items-center w-full book-spread-responsive px-1 md:px-3 flex-1 min-h-0 h-full justify-between">"""

if old_spread_cont in content:
    content = content.replace(old_spread_cont, new_spread_cont, 1)
    print("7. spread container updated successfully.")
else:
    print("7. spread container NOT found!")

# 8. binder container (line ~8390)
old_binder = """                {/* 다이어리 본체 가죽 바인더 프레임 (가름끈 띠가 온전히 보이도록 overflow-visible) */}
                <div className="relative w-full flex-1 min-h-0 bg-[#4FA698] p-2 md:p-5 pt-11 md:pt-14 pb-3 md:pb-6 rounded-3xl leather-shadow border-4 border-[#32756B] z-10 flex flex-col justify-between">"""

new_binder = """                {/* 다이어리 본체 가죽 바인더 프레임 (가름끈 띠가 온전히 보이도록 overflow-visible) */}
                <div className="relative w-full flex-1 min-h-0 h-full bg-[#4FA698] p-2 md:p-5 pt-10 md:pt-14 pb-2 md:pb-6 rounded-3xl leather-shadow border-4 border-[#32756B] z-10 flex flex-col justify-between overflow-hidden">"""

if old_binder in content:
    content = content.replace(old_binder, new_binder, 1)
    print("8. binder updated successfully.")
else:
    print("8. binder NOT found!")

# 9. open-diary-spread
old_diary_spread = """                  {/* 다이어리 펼침면 */}
                  <div 
                    id="open-diary-spread"
                    onTouchStart={(e) => handleGestureStart(e.targetTouches[0].clientX, e.target)}
                    onTouchEnd={(e) => handleGestureEnd(e.changedTouches[0].clientX)}
                    onMouseDown={(e) => handleGestureStart(e.clientX, e.target)}
                    onMouseUp={(e) => handleGestureEnd(e.clientX)}
                    className={`relative w-full flex-1 min-h-0 rounded-2xl overflow-visible shadow-xl border border-amber-200/60 flex flex-col justify-between ${activePaperClass}`}
                  >"""

new_diary_spread = """                  {/* 다이어리 펼침면 */}
                  <div 
                    id="open-diary-spread"
                    onTouchStart={(e) => handleGestureStart(e.targetTouches[0].clientX, e.target)}
                    onTouchEnd={(e) => handleGestureEnd(e.changedTouches[0].clientX)}
                    onMouseDown={(e) => handleGestureStart(e.clientX, e.target)}
                    onMouseUp={(e) => handleGestureEnd(e.clientX)}
                    className={`relative w-full flex-1 min-h-0 h-full rounded-2xl overflow-visible shadow-xl border border-amber-200/60 flex flex-col justify-between ${activePaperClass}`}
                  >"""

if old_diary_spread in content:
    content = content.replace(old_diary_spread, new_diary_spread, 1)
    print("9. open-diary-spread updated successfully.")
else:
    print("9. open-diary-spread NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All device-fit fixes saved to index.html!")
