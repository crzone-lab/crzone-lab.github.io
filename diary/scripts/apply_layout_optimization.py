#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. line 7929 부근 최상위 컨테이너
old_main = """        <div className={`w-full ${!isOpen ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh] py-2 md:py-6'} flex flex-col items-center justify-start md:justify-center p-0 m-0`}>"""
new_main = """        <div className={`w-full ${!isOpen ? 'h-[100dvh] overflow-hidden' : 'h-[100dvh] min-h-[100dvh] overflow-hidden md:overflow-auto pt-[max(12px,env(safe-area-inset-top))] pb-[max(10px,env(safe-area-inset-bottom))] md:py-6'} flex flex-col items-center justify-between p-0 m-0`}>"""

if old_main in content:
    content = content.replace(old_main, new_main, 1)
    print("1. main_wrap updated successfully.")
else:
    print("1. main_wrap NOT found!")

# 2. open-diary-spread 컨테이너
old_spread = """                  {/* 다이어리 펼침면 */}
                  <div 
                    id="open-diary-spread"
                    onTouchStart={(e) => handleGestureStart(e.targetTouches[0].clientX, e.target)}
                    onTouchEnd={(e) => handleGestureEnd(e.changedTouches[0].clientX)}
                    onMouseDown={(e) => handleGestureStart(e.clientX, e.target)}
                    onMouseUp={(e) => handleGestureEnd(e.clientX)}
                    className={`relative w-full rounded-2xl overflow-visible shadow-xl border border-amber-200/60 ${activePaperClass}`}
                    style={{ minHeight: '600px' }}
                  >"""

new_spread = """                  {/* 다이어리 펼침면 */}
                  <div 
                    id="open-diary-spread"
                    onTouchStart={(e) => handleGestureStart(e.targetTouches[0].clientX, e.target)}
                    onTouchEnd={(e) => handleGestureEnd(e.changedTouches[0].clientX)}
                    onMouseDown={(e) => handleGestureStart(e.clientX, e.target)}
                    onMouseUp={(e) => handleGestureEnd(e.clientX)}
                    className={`relative w-full flex-1 min-h-0 rounded-2xl overflow-visible shadow-xl border border-amber-200/60 flex flex-col justify-between ${activePaperClass}`}
                  >"""

if old_spread in content:
    content = content.replace(old_spread, new_spread, 1)
    print("2. open-diary-spread updated successfully.")
else:
    print("2. open-diary-spread NOT found!")

# 3. Daily Tab outer & inner
old_daily = """                    {/* ===================== TAB 1: DAILY ===================== */}
                    {currentTab === 'daily' && (
                      <div className="relative w-full rounded-2xl overflow-hidden">
                        <div 
                          className={`flex w-full md:w-auto transition-transform duration-300 ease-out min-h-[600px] md:min-h-[660px] md:${activePaperClass}`}
                          style={{
                            transform: window.innerWidth < 768 ? `translateX(-${pageIndex * 100}%)` : 'none'
                          }}
                        >
                          {/* 1페이지 (md:flex-1 md:min-w-0으로 우측 오버플로우/화살표 잘림 완벽 방지) */}
                          <div className={`w-full md:flex-1 md:min-w-0 shrink-0 p-4 md:p-6 ${activePaperClass} md:!bg-none md:!bg-transparent flex flex-col justify-between book-page-layers-left relative transition-all duration-300`}>"""

new_daily = """                    {/* ===================== TAB 1: DAILY ===================== */}
                    {currentTab === 'daily' && (
                      <div className="relative w-full flex-1 min-h-0 rounded-2xl overflow-hidden flex flex-col">
                        <div 
                          className={`flex w-full md:w-auto h-full flex-1 min-h-0 transition-transform duration-300 ease-out md:${activePaperClass}`}
                          style={{
                            transform: window.innerWidth < 768 ? `translateX(-${pageIndex * 100}%)` : 'none'
                          }}
                        >
                          {/* 1페이지 (md:flex-1 md:min-w-0으로 우측 오버플로우/화살표 잘림 완벽 방지) */}
                          <div className={`w-full md:flex-1 md:min-w-0 shrink-0 p-4 md:p-6 ${activePaperClass} md:!bg-none md:!bg-transparent flex flex-col justify-between book-page-layers-left relative transition-all duration-300 overflow-y-auto`}>"""

if old_daily in content:
    content = content.replace(old_daily, new_daily, 1)
    print("3. Daily tab updated successfully.")
else:
    print("3. Daily tab NOT found!")

# 4. Page 2 container
old_page2 = """                          {/* 2페이지 (md:flex-1 md:min-w-0으로 우측 오버플로우/화살표 잘림 완벽 방지) */}
                          <div id="open-diary-page-2" className={`w-full md:flex-1 md:min-w-0 shrink-0 p-4 md:p-6 ${activePaperClass} md:!bg-none md:!bg-transparent flex flex-col justify-between book-page-layers-right relative transition-all duration-300`}>"""

new_page2 = """                          {/* 2페이지 (md:flex-1 md:min-w-0으로 우측 오버플로우/화살표 잘림 완벽 방지) */}
                          <div id="open-diary-page-2" className={`w-full md:flex-1 md:min-w-0 shrink-0 p-4 md:p-6 ${activePaperClass} md:!bg-none md:!bg-transparent flex flex-col justify-between book-page-layers-right relative transition-all duration-300 overflow-y-auto`}>"""

if old_page2 in content:
    content = content.replace(old_page2, new_page2, 1)
    print("4. Page 2 updated successfully.")
else:
    print("4. Page 2 NOT found!")

# 5. Monthly, Salad, Shop, Settings 탭들
old_monthly = """                    {/* ===================== TAB 2: MONTHLY (날짜 클릭 시 약속 & 알람 등록) ===================== */}
                    {currentTab === 'monthly' && (
                      <div className={`w-full p-4 md:p-6 ${activePaperClass} flex flex-col justify-between transition-all duration-300`}>"""

new_monthly = """                    {/* ===================== TAB 2: MONTHLY (날짜 클릭 시 약속 & 알람 등록) ===================== */}
                    {currentTab === 'monthly' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-between overflow-y-auto transition-all duration-300`}>"""

if old_monthly in content:
    content = content.replace(old_monthly, new_monthly, 1)
    print("5. Monthly tab updated successfully.")
else:
    print("5. Monthly tab NOT found!")

old_salad = """                    {/* ===================== TAB 3: EMOTION FRUIT SALAD ===================== */}
                    {currentTab === 'salad' && (
                      <div className={`w-full p-4 md:p-6 ${activePaperClass} flex flex-col justify-between transition-all duration-300`}>"""

new_salad = """                    {/* ===================== TAB 3: EMOTION FRUIT SALAD ===================== */}
                    {currentTab === 'salad' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-between overflow-y-auto transition-all duration-300`}>"""

if old_salad in content:
    content = content.replace(old_salad, new_salad, 1)
    print("6. Salad tab updated successfully.")
else:
    print("6. Salad tab NOT found!")

old_shop = """                    {/* ===================== TAB 4: SHOP ===================== */}
                    {currentTab === 'shop' && (
                      <div className={`w-full p-4 md:p-6 ${activePaperClass} flex flex-col justify-between transition-all duration-300`}>"""

new_shop = """                    {/* ===================== TAB 4: SHOP ===================== */}
                    {currentTab === 'shop' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-between overflow-y-auto transition-all duration-300`}>"""

if old_shop in content:
    content = content.replace(old_shop, new_shop, 1)
    print("7. Shop tab updated successfully.")
else:
    print("7. Shop tab NOT found!")

old_settings = """                    {/* ===================== TAB 5: SETTINGS ===================== */}
                    {currentTab === 'settings' && (
                      <div className={`w-full p-4 md:p-6 ${activePaperClass} flex flex-col justify-between transition-all duration-300`}>"""

new_settings = """                    {/* ===================== TAB 5: SETTINGS ===================== */}
                    {currentTab === 'settings' && (
                      <div className={`w-full flex-1 min-h-0 p-4 md:p-6 ${activePaperClass} flex flex-col justify-between overflow-y-auto transition-all duration-300`}>"""

if old_settings in content:
    content = content.replace(old_settings, new_settings, 1)
    print("8. Settings tab updated successfully.")
else:
    print("8. Settings tab NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All layout optimizations saved to index.html!")
