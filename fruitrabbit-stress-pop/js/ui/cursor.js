
// ==========================================================================
// 5. 모바일/PC 반응형 커스텀 마우스 커서 시스템
// ==========================================================================

function updateCursorPosition(clientX, clientY) {
  if (!dom.customCursor) return;
  
  // 모달이 하나라도 열려 있으면 커스텀 커서 숨김
  if (document.querySelector('.modal-overlay.open')) {
    dom.customCursor.style.display = 'none';
    return;
  }
  
  const rect = dom.gameBoard.getBoundingClientRect();
  const frameRect = dom.deviceFrame.getBoundingClientRect();
  
  // 게임 보드 기준 상대 좌표 (출현 영역 바운더리 체크용)
  const bx = clientX - rect.left;
  const by = clientY - rect.top;
  
  // 디바이스 프레임 기준 상대 좌표 (뿅망치 실제 좌표 대입용)
  // [논리 스케일 오차 보정]: X/Y축 각각의 배율(game.viewportScaleX/Y)로 각각 보정하여 풀화면 스트레칭 시에도 조준점 100% 일치!
  const scaleX = game.viewportScaleX || game.viewportScale || 1.0;
  const scaleY = game.viewportScaleY || game.viewportScale || 1.0;
  const x = (clientX - frameRect.left) / scaleX;
  const y = (clientY - frameRect.top) / scaleY;
  
  if (bx >= 0 && bx <= rect.width && by >= 0 && by <= rect.height) {
    dom.customCursor.style.display = 'block';
    dom.customCursor.style.left = `${x}px`;
    dom.customCursor.style.top = `${y}px`;
  } else {
    dom.customCursor.style.display = 'none';
  }
}

dom.gameBoard.addEventListener('mousemove', (e) => {
  updateCursorPosition(e.clientX, e.clientY);
});

dom.gameBoard.addEventListener('mouseleave', () => {
  dom.customCursor.style.display = 'none';
});

dom.gameBoard.addEventListener('mouseenter', () => {
  dom.customCursor.style.display = 'block';
});

dom.gameBoard.addEventListener('touchmove', (e) => {
  if (e.touches.length > 0) {
    updateCursorPosition(e.touches[0].clientX, e.touches[0].clientY);
  }
}, { passive: true });

// [조준점 초기화 보정]: 사운드 재생 없이 시작 시점에 망치 커서의 위치/오프셋 및 리소스를 즉시 안전하게 세팅
function initTool() {
  game.activeTool = 'hammer';
  if (dom.btnHammer) dom.btnHammer.classList.add('active');
  dom.cursorImg.src = 'assets/hammer-01.png';
  dom.customCursor.classList.add('tool-hammer');
  dom.customCursor.style.transform = 'translate(-40%, -75%)'; 
  dom.cursorImg.style.transformOrigin = 'center center';
}
initTool();
