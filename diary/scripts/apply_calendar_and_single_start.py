#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. 먼슬리 -> 캘린더 수정
content = content.replace('tab_monthly: "먼슬리",', 'tab_monthly: "캘린더",')
content = content.replace('tab_monthly: "Monthly",', 'tab_monthly: "Calendar",')
content = content.replace('tab_monthly: "マンスリー",', 'tab_monthly: "カレンダー",')
content = content.replace('tab_monthly: "月计划",', 'tab_monthly: "日历",')
content = content.replace('tab_monthly: "Hàng tháng",', 'tab_monthly: "Lịch",')
print("1. tab_monthly renamed to 캘린더/Calendar.")

# 2. handleSplashStart 함수에 FullScreenManager.enter() 즉시 실행 추가
old_handle_splash = """    function handleSplashStart(btn) {
      window.__startRequested = true;
      if (btn) {
        btn.style.transform = 'scale(0.96)';
        btn.style.opacity = '0.9';
        btn.innerHTML = '<span>🐰 다이어리 여는 중... ✨</span>';
      }"""

new_handle_splash = """    function handleSplashStart(btn) {
      window.__startRequested = true;
      try { FullScreenManager.enter(); } catch(e) {}
      var splashEl = document.getElementById('instant-splash');
      if (splashEl) {
        splashEl.style.opacity = '0';
        splashEl.style.transition = 'opacity 0.25s ease-out';
        setTimeout(function() { splashEl.style.display = 'none'; }, 260);
      }
      if (btn) {
        btn.style.transform = 'scale(0.96)';
        btn.style.opacity = '0.9';
        btn.innerHTML = '<span>🐰 다이어리 여는 중... ✨</span>';
      }"""

if old_handle_splash in content:
    content = content.replace(old_handle_splash, new_handle_splash, 1)
    print("2. handleSplashStart full-screen & single-splash transition updated.")
else:
    print("2. handleSplashStart NOT found!")

# 3. head의 direct script 정리 (시작페이지는 나오게 하되, 2중 표시만 방지)
old_head_script = """  <style>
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

new_head_script = """  <script>
    const FullScreenManager = {"""

if old_head_script in content:
    content = content.replace(old_head_script, new_head_script, 1)
    print("3. Head script restored so start page appears cleanly once.")
else:
    print("3. Head script NOT found!")

# 4. window.__startRequested 초기화
old_init_splash = """    try {
      const urlParams = new URLSearchParams(window.location.search);
      const isFromPortal = urlParams.get('start') === 'true' || urlParams.get('start') === '1' || document.referrer.includes('fruitrabbitgame.vercel.app');
      window.__startRequested = isFromPortal || false;
    } catch(e) {
      window.__startRequested = false;
    }
    window.__quickAction = null;"""

new_init_splash = """    window.__startRequested = false;
    window.__quickAction = null;"""

if old_init_splash in content:
    content = content.replace(old_init_splash, new_init_splash, 1)
    print("4. window.__startRequested initialized cleanly to false.")
else:
    print("4. window.__startRequested NOT found!")

# 5. hasStarted React state: window.__startRequested에 따름
old_has_started = """      // 첫 진입 로고 인트로 화면 상태 (포털 진입 시 중간 로그인 화면 없이 곧바로 본문 직행)
      const [hasStarted, setHasStarted] = useState(() => {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get('login') === 'true') return false;
          return true; // 기본적으로 중간 인트로 없이 곧바로 다이어리 시작!
        } catch(e) {
          return true;
        }
      });"""

new_has_started = """      // 첫 진입 로고 인트로 화면 상태 (시작하기 버튼 1회 클릭 시 즉시 본문 직행, 2중 인트로 완전 차단)
      const [hasStarted, setHasStarted] = useState(() => Boolean(window.__startRequested));"""

if old_has_started in content:
    content = content.replace(old_has_started, new_has_started, 1)
    print("5. hasStarted React state updated.")
else:
    print("5. hasStarted React state NOT found!")

# 6. isOpen: true (시작하기 누르면 커버에서 또 누를 필요 없이 곧바로 펼쳐진 다이어리 본문으로 직행!)
old_is_open = """      const [isOpen, setIsOpen] = useState(() => {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get('cover') === 'true') return false;
          return true; // 포털 및 접속 시 곧바로 펼쳐진 다이어리 본문 페이지로 직행!
        } catch(e) {
          return true;
        }
      });"""

new_is_open = """      // 시작하기를 누르면 커버를 한 번 더 누르는 번거로움 없이 곧바로 펼쳐진 다이어리 본문으로 직행!
      const [isOpen, setIsOpen] = useState(true);"""

if old_is_open in content:
    content = content.replace(old_is_open, new_is_open, 1)
    print("6. isOpen set to true by default.")
else:
    print("6. isOpen NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All modifications saved successfully!")
