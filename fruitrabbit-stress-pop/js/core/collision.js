
// ==========================================================================
// 8. 타격 감지 및 쾌감 타격 액션 (Collision & Whack)
// ==========================================================================

holes.forEach(hole => {
  // [초정밀 히트박스 보정]: 구멍 내부 영역 터치 감지
  hole.dom.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    handleHoleWhack(hole, e.clientX, e.clientY);
  });

  hole.dom.addEventListener('touchstart', (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (e.touches.length > 0) {
      handleHoleWhack(hole, e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: false });

  // [오버플로우 뚝배기 타격 특허]: 구멍 경계를 넘어 위로 높게 솟구친 캐릭터 머리/귀를 직접 조준 타격했을 때도 100% 판정되도록 직접 바인딩!
  hole.characterDom.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    handleHoleWhack(hole, e.clientX, e.clientY);
  });

  hole.characterDom.addEventListener('touchstart', (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (e.touches.length > 0) {
      handleHoleWhack(hole, e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: false });
});

// [초강력 타격 보정 시스템]: 클릭/터치 지점에서 가장 가까운 팝업 타겟을 계산하여 자동 조준 타격
function findClosestPopupHole(clientX, clientY) {
  let closestHole = null;
  let minDistance = 999999;
  
  holes.forEach(hole => {
    if (hole.status === 'popup' || hole.status === 'hiding') {
      const rect = hole.characterDom.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      // 약 120px 반경 안의 캐릭터는 빗맞아도 100% 타격 판정
      if (dist < 120 && dist < minDistance) {
        minDistance = dist;
        closestHole = hole;
      }
    }
  });
  
  return closestHole;
}

dom.gameBoard.addEventListener('mousedown', (e) => {
  const clientX = e.clientX;
  const clientY = e.clientY;
  updateCursorPosition(clientX, clientY);
  triggerCursorWhackAnimation();
  
  const targetHole = findClosestPopupHole(clientX, clientY);
  if (targetHole) {
    handleHoleWhack(targetHole, clientX, clientY);
  }
});

dom.gameBoard.addEventListener('touchstart', (e) => {
  if (e.touches.length > 0) {
    const clientX = e.touches[0].clientX;
    const clientY = e.touches[0].clientY;
    updateCursorPosition(clientX, clientY);
    triggerCursorWhackAnimation();
    
    const targetHole = findClosestPopupHole(clientX, clientY);
    if (targetHole) {
      handleHoleWhack(targetHole, clientX, clientY);
    }
  }
}, { passive: true });

let whackAnimInterval = null;
let whackTimeout = null;
let lastWhackTime = 0;
function triggerCursorWhackAnimation() {
  const now = Date.now();
  if (now - lastWhackTime < 150) return; // Prevent double-trigger from touch+mouse
  lastWhackTime = now;

  dom.customCursor.classList.add('whack');
  
  if (whackTimeout) clearTimeout(whackTimeout);
  if (whackAnimInterval) clearInterval(whackAnimInterval);

  const frames = ['assets/hammer-01.png', 'assets/hammer-02.png', 'assets/hammer-03.png', 'assets/hammer-04.png'];
  
  // [망치 타격 애니메이션 고성능 리팩토링]: 
  // 즉각적인 반응을 위해 15ms만에 치켜올리고(hammer-02), 내리치는 중간 동작(hammer-03)을 35ms 노출하여 
  // 타격의 궤적을 뚜렷이 인지하게 한 뒤, 쾅 때리는 순간(hammer-04) 묵직하게 버티도록 시간 차 배치!
  dom.cursorImg.src = frames[1];
  
  whackTimeout = setTimeout(() => {
    dom.cursorImg.src = frames[2];
    
    whackTimeout = setTimeout(() => {
      dom.cursorImg.src = frames[3];
      
      whackTimeout = setTimeout(() => {
        dom.customCursor.classList.remove('whack');
        dom.cursorImg.src = frames[0];
      }, 130); // 쿵 때리고 원위치 복귀 대기 시간
    }, 35); // 내리치는 모습이 눈에 정확히 박히도록 하는 스윙 프레임 노출 시간
  }, 15); // 치켜올리기 속도 (반응 속도)
}

// 화면 전체 진동 효과 (iOS Safari 미지원 물리 햅틱 한계 극복 시각적 임팩트 연출)
function triggerScreenShake() {
  const viewport = document.querySelector('.game-viewport');
  if (!viewport) return;
  viewport.classList.add('shake');
  setTimeout(() => {
    viewport.classList.remove('shake');
  }, 140);
}

function handleHoleWhack(hole, screenX, screenY) {
  if (!game.isPlaying || game.isPaused || (hole.status !== 'popup' && hole.status !== 'hiding')) return;

  hole.status = 'hit';
  clearTimeout(hole.timerId);
  if (hole.hideTimeoutId) {
    clearTimeout(hole.hideTimeoutId);
    hole.hideTimeoutId = null;
  }
  
  // 시각 진동 스크린 셰이크 발동
  triggerScreenShake();
  
  // [동물머리 타격 보정]: 터치한 지점이 어디든 해머가 동물 머리 중앙에 내리치도록 정밀 타겟 스냅!
  const charRect = hole.characterDom.getBoundingClientRect();
  const headX = charRect.left + charRect.width / 2;
  // 캐릭터 컨테이너가 구멍 위로 솟아올랐을 때 머리 부분은 컨테이너 높이(200%)의 위쪽 절반(0%~50%) 중 약 15% 지점에 머리 중심이 위치함
  const headY = charRect.top + charRect.height * 0.15;
  
  updateCursorPosition(headX, headY);
  
  triggerCursorWhackAnimation();
  
  // [터치 좌표 조준점 100% 정밀 보정]: 디바이스 뷰포트 스케일 및 스크롤 오프셋을 포함한 엘리먼트 기준 절대 상대좌표 역산
  const boardRect = dom.gameBoard.getBoundingClientRect();
  
  // 타격 발생 시 이펙트 사방 파티클이 정확히 동물 머리 그 자리에 튀도록 절대값 매핑
  const px = headX - boardRect.left;
  const py = headY - boardRect.top;
  
  const isSpecial = (hole.activeChar === 'event');
  
  // 타격 시 눈이 X인 디자인과 눈이 뱅글뱅글 도는 디자인 중 무작위(Random) 선택
  const hitState = Math.random() < 0.5 ? 'hit_dizzy' : 'hit_x';
  renderHoleCharacter(hole, hole.activeChar, hitState);
  
  spawnParticleExplosion(px, py, isSpecial);
  
  let points = 100;
  if (isSpecial) {
    points = 500;
  }
  
  if (hole.isPeek) {
    points = Math.round(points * 3.0); // 3배 페이크 돌파 보너스!
  } else if (hole.isFast) {
    points = Math.round(points * 2.5); // 2.5배 초고속 격파 보너스!
  }
  
  // [피드백 반영]: 말풍선 랜덤 생성 로직 (초고속/페이크 캐릭터 타격 시 전용 메시지 연출!)
  const speechTexts = game.speechTexts && game.speechTexts.length > 0 ? game.speechTexts : ['악!'];
  let randomText = speechTexts[Math.floor(Math.random() * speechTexts.length)];
  if (hole.isPeek) {
    randomText = getTranslation('pop_fake').replace('{points}', points);
  } else if (hole.isFast) {
    randomText = getTranslation('pop_fast').replace('{points}', points);
  }
  
  const bubble = document.createElement('div');
  bubble.className = 'speech-bubble';
  bubble.textContent = randomText;
  // 말풍선 위치를 절대 좌표로 body에 추가하여 잘림 방지
  bubble.style.left = `${headX}px`;
  bubble.style.top = `${headY - 50}px`;
  document.body.appendChild(bubble);
  setTimeout(() => {
    if (bubble.parentNode) {
      bubble.parentNode.removeChild(bubble);
    }
  }, 800);
  
  if (isSpecial) {
    playSFX(game.sounds.levelUp, 'level_up');
    triggerHaptic('event');
  } else {
    playSFX(game.sounds.hitHammer, 'hit_hammer');
    triggerHaptic('hammer');
  }
  
  game.score += points;
  
  updateScoreBoard();

  // [연쇄 체인 스폰]: 플레이어가 타격 성공 시, 즉각 다른 빈 공간에 연쇄적으로 동물 소환!
  setTimeout(() => {
    if (typeof triggerRandomSpawn === 'function') {
      triggerRandomSpawn();
    }
  }, 50);
  
  setTimeout(() => {
    if (hole.status === 'hit') {
      hideCharacter(hole);
    }
  }, 420);
}

function updateScoreBoard() {
  dom.scoreDisplay.textContent = String(game.score).padStart(4, '0');
  dom.stageDisplay.textContent = game.stage;
  
  if (game.score > game.bestScore) {
    game.bestScore = game.score;
    localStorage.setItem('fr_best_score', game.bestScore);
    dom.bestScoreDisplay.textContent = game.bestScore;
  }
  
  // 미션 목표 점수 바인딩 및 콤마 포맷팅
  const targetScore = game.stageTargetScores[game.stage - 1] || 15000;
  dom.targetScoreDisplay.textContent = String(targetScore).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
