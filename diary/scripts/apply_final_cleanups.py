#!/usr/bin/env python3
import os

file_path = "/Users/crzone/.gemini/antigravity/scratch/fruit-rabbit-days/index.html"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. line 6617 부근 hasStarted 초기화 개선 (포털에서 오면 즉시 시작)
old_has_started = """      // 첫 진입 로고 인트로 화면 상태 (로고 & 시작 버튼)
      const [hasStarted, setHasStarted] = useState(() => Boolean(window.__startRequested));"""

new_has_started = """      // 첫 진입 로고 인트로 화면 상태 (포털 진입 시 즉시 다이어리 시작 & 원터치 풀화면)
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

if old_has_started in content:
    content = content.replace(old_has_started, new_has_started, 1)
    print("1. hasStarted initialization updated successfully.")
else:
    print("1. hasStarted initialization NOT found!")

# 2. 플로팅 포털 버튼 useEffect에서 !hasStarted 제거하여 버튼이 사라지지 않게 보장
old_portal_effect = """      // 🎯 모달/스티커 팔레트 열림 시 플로팅 포털 버튼 숨김 처리 (팔레트 헤더 가림 완벽 방지)
      useEffect(() => {
        const portalBtn = document.getElementById('fruitrabbit-diary-portal-btn');
        if (portalBtn) {
          const anyModalOpen = isStickerDrawerOpen || isModalOpen || isScheduleModalOpen || isRabbitQuestionModalOpen || isChatOpen || isInstagramStoryModalOpen || isFortuneModalOpen || !hasStarted;
          portalBtn.style.display = anyModalOpen ? 'none' : 'flex';
        }
      }, [isStickerDrawerOpen, isModalOpen, isScheduleModalOpen, isRabbitQuestionModalOpen, isChatOpen, isInstagramStoryModalOpen, isFortuneModalOpen, hasStarted]);"""

new_portal_effect = """      // 🎯 플로팅 포털 버튼: 항상 유지 (단, 전체화면 팝업 모달이 화면을 완전히 덮을 때만 살짝 숨김)
      useEffect(() => {
        const portalBtn = document.getElementById('fruitrabbit-diary-portal-btn');
        if (portalBtn) {
          const anyModalOpen = isStickerDrawerOpen || isModalOpen || isScheduleModalOpen || isRabbitQuestionModalOpen || isChatOpen || isInstagramStoryModalOpen || isFortuneModalOpen;
          portalBtn.style.display = anyModalOpen ? 'none' : 'flex';
        }
      }, [isStickerDrawerOpen, isModalOpen, isScheduleModalOpen, isRabbitQuestionModalOpen, isChatOpen, isInstagramStoryModalOpen, isFortuneModalOpen]);"""

if old_portal_effect in content:
    content = content.replace(old_portal_effect, new_portal_effect, 1)
    print("2. Portal button effect updated successfully.")
else:
    print("2. Portal button effect NOT found!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("All cleanups saved to index.html!")
