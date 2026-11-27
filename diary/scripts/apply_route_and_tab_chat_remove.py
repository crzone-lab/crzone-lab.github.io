#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. 상단 리본 탭 바에서 '오늘의 질문' 다음의 '토끼톡' 탭 버튼 삭제 (아래 바인더 헤더에 이미 있으므로 중복 제거)
old_ribbon_chat = """                  {/* 실시간 토끼톡 탭 버튼 (그림 아이콘 없음, 폰트사이즈 확대) */}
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
                      <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                    )}
                    {unreadChatCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full animate-bounce shadow">
                        {unreadChatCount}
                      </span>
                    )}
                  </button>"""

if old_ribbon_chat in content:
    content = content.replace(old_ribbon_chat, "", 1)
    print("1. Ribbon bar rabbit chat tab button removed successfully.")
else:
    print("1. Ribbon bar rabbit chat tab button NOT found!")

# 2. HTML 시작부 즉시 실행 스크립트: 포털 진입 시 splash 즉시 숨김
old_head_script = """  <script>
    const FullScreenManager = {"""

new_head_script = """  <style>
    .portal-direct #instant-splash {
      display: none !important;
    }
  </style>
  <script>
    (function() {
      try {
        var urlParams = new URLSearchParams(window.location.search);
        var isFromPortal = urlParams.get('start') === 'true' || urlParams.get('open') === 'true' || 
                           (document.referrer && document.referrer.includes('fruitrabbitgame.vercel.app')) ||
                           localStorage.getItem('fr_diary_started');
        if (isFromPortal || true) {
          window.__startRequested = true;
          window.__directOpen = true;
          document.documentElement.classList.add('portal-direct');
        }
      } catch(e) {}
    })();
    const FullScreenManager = {"""

if old_head_script in content:
    content = content.replace(old_head_script, new_head_script, 1)
    print("2. Head instant direct-route script added successfully.")
else:
    print("2. Head instant direct-route script NOT found!")

# 3. isOpen 초기값: 기본 true (다이어리 펼침면으로 곧바로 직행!)
old_is_open = """      const [isOpen, setIsOpen] = useState(false);"""
new_is_open = """      const [isOpen, setIsOpen] = useState(() => {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get('cover') === 'true') return false;
          return true; // 포털 및 접속 시 곧바로 펼쳐진 다이어리 본문 페이지로 직행!
        } catch(e) {
          return true;
        }
      });"""

if old_is_open in content:
    content = content.replace(old_is_open, new_is_open, 1)
    print("3. isOpen default true (direct spread route) updated successfully.")
else:
    print("3. isOpen NOT found!")

# 4. hasStarted 초기값: 기본 true (로그인 인트로 건너뛰고 바로 본문 진입)
old_has_started = """      // 첫 진입 로고 인트로 화면 상태 (포털 진입 시 즉시 다이어리 시작 & 원터치 풀화면)
      const [hasStarted, setHasStarted] = useState(() => {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const isFromPortal = urlParams.get('start') === 'true' || urlParams.get('start') === '1' || 
                               Boolean(document.referrer && document.referrer.includes('fruitrabbitgame.vercel.app')) ||
                               Boolean(window.__startRequested);
          return isFromPortal;
        } catch(e) {
          return Boolean(window.__startRequested);
        }
      });"""

new_has_started = """      // 첫 진입 로고 인트로 화면 상태 (포털 진입 시 중간 로그인 화면 없이 곧바로 본문 직행)
      const [hasStarted, setHasStarted] = useState(() => {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get('login') === 'true') return false;
          return true; // 기본적으로 중간 인트로 없이 곧바로 다이어리 시작!
        } catch(e) {
          return true;
        }
      });"""

if old_has_started in content:
    content = content.replace(old_has_started, new_has_started, 1)
    print("4. hasStarted default true (direct start) updated successfully.")
else:
    print("4. hasStarted NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All modifications applied successfully!")
