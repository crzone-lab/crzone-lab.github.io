#!/usr/bin/env python3
file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

target = """                  {/* 실시간 토끼톡 탭 버튼 (그림 아이콘 없음, 폰트사이즈 확대) */}
                  <button
                    onClick={() => {
                      setIsChatOpen(true);
                      setUnreadChatCount(0);
                      SoundEngine.playPop();
                    }}
                    title="실시간 토끼톡 (채팅)"
                    className="relative px-3 py-2 text-xs md:text-sm font-black text-white rounded-t-xl shadow whitespace-nowrap shrink-0 transition-all bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 active:scale-95 flex items-center gap-1 cursor-pointer ring-2 ring-white/60 translate-y-1 hover:translate-y-0"
                  >
                    <span>{t("tab_chat")}</span>
                    {isChatConnected && (
                      <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" title="연결됨"></span>
                    )}
                    {unreadChatCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full animate-bounce shadow">
                        {unreadChatCount}
                      </span>
                    )}
                  </button>"""

if target in content:
    content = content.replace(target, "", 1)
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print("Ribbon rabbit chat tab removed successfully!")
else:
    print("Target NOT found!")
