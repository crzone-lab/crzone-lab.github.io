
// ==========================================================================
// 7. 메인 핵심 게임 루프 & 캐릭터 랜덤 팝업 시스템
// ==========================================================================

let startTriggered = false;
function handleGameStart(e) {
  if (startTriggered) return;
  
  if (e) {
    e.stopPropagation();
    if (e.cancelable) {
      e.preventDefault();
    }
  }
  
  startTriggered = true;
  
  if (window.FullScreenManager) window.FullScreenManager.enterFullscreen();
  
  if (game.bgmEnabled && game.sounds.bgm) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    game.sounds.bgm.play().catch(err => {});
  }
  
  dom.startOverlay.style.opacity = '0';
  setTimeout(() => {
    dom.startOverlay.style.display = 'none';
    startCountDown();
  }, 400);
}

dom.btnStart.addEventListener('click', handleGameStart);
dom.btnStart.addEventListener('touchend', handleGameStart, { passive: false });

// 상단 홈(out) 버튼 이벤트 바인딩 (완전 나가기)
const btnOut = document.getElementById('btn-out');
if (btnOut) {
  btnOut.addEventListener('click', () => {
    if (typeof playSyntheticSound === 'function') playSyntheticSound('spawn');
    
    // 1. Flutter 하이브리드 앱 종료 브릿지 호출
    if (window.FlutterStressPop && typeof window.FlutterStressPop.postMessage === 'function') {
      window.FlutterStressPop.postMessage(JSON.stringify({ action: 'exitApp' }));
      return;
    }
    
    // 2. Android Native 래퍼 앱 종료 브릿지 호출
    if (window.AndroidStressPop && typeof window.AndroidStressPop.exitApp === 'function') {
      window.AndroidStressPop.exitApp();
      return;
    }
    
    // 3. 일반 모바일 브라우저 환경 포털 복귀
    endGamePlay();
    window.location.href = '../index.html';
  });
}

// 상단 리셋(reset) 버튼 이벤트 바인딩 (스테이지 1부터 처음으로 리셋)
const btnReset = document.getElementById('btn-reset');
if (btnReset) {
  btnReset.addEventListener('click', () => {
    if (typeof playSyntheticSound === 'function') playSyntheticSound('spawn');
    startStagePlay(1);
  });
}

function startCountDown() {
  dom.readyOverlay.classList.add('show');
  dom.readyText.textContent = getTranslation('ready');
  playSyntheticSound('level_up');
  
  setTimeout(() => {
    dom.readyText.textContent = getTranslation('go');
    playSyntheticSound('spawn');
    
    setTimeout(() => {
      dom.readyOverlay.classList.remove('show');
      startGamePlay();
    }, 800);
  }, 1200);
}

function startStagePlay(stageNum) {
  game.isPlaying = true;
  game.stage = stageNum;
  game.score = 0;
  game.stageProgress = 0;
  game.timeLeft = 60;
  
  // 난이도 설계 (스테이지별 스폰 속도 차등화)
  game.basePopSpeed = Math.max(380, 800 - (stageNum - 1) * 75);
  game.spawnInterval = Math.max(480, 1000 - (stageNum - 1) * 90);
  
  // UI 업데이트
  updateScoreBoard();
  dom.timeDisplayLabel.textContent = getTranslation('time_display').replace('{time}', 60);
  dom.progressBar.style.width = '100%';
  
  if (game.bgmEnabled && game.sounds.bgm) {
    game.sounds.bgm.currentTime = 0;
    game.sounds.bgm.play().catch(e => {});
  }

  // 타이머 정리
  if (game.stageTimerId) {
    clearInterval(game.stageTimerId);
    game.stageTimerId = null;
  }
  if (spawnIntervalId) {
    clearTimeout(spawnIntervalId);
    spawnIntervalId = null;
  }

  // 모든 포털 청소
  holes.forEach(hole => hideCharacter(hole, true));

  runSpawnTimer();
  runStageTimer();
}

function runStageTimer() {
  if (game.stageTimerId) {
    clearInterval(game.stageTimerId);
  }

  game.stageTimerId = setInterval(() => {
    if (!game.isPlaying || game.isPaused) return;

    game.timeLeft--;
    
    // UI 동기화
    dom.timeDisplayLabel.textContent = getTranslation('time_display').replace('{time}', game.timeLeft);
    dom.progressBar.style.width = `${(game.timeLeft / 60) * 100}%`;
    
    if (game.timeLeft <= 0) {
      clearInterval(game.stageTimerId);
      game.stageTimerId = null;
      checkStageResult();
    }
  }, 1000);
}

function checkStageResult() {
  if (spawnIntervalId) {
    clearTimeout(spawnIntervalId);
    spawnIntervalId = null;
  }
  
  holes.forEach(hole => {
    hideCharacter(hole, true);
  });
  
  if (game.sounds.bgm) {
    game.sounds.bgm.pause();
  }

  const targetScore = game.stageTargetScores[game.stage - 1] || 15000;
  
  if (game.score >= targetScore) {
    // 스테이지 클리어!
    playSFX(game.sounds.levelUp, 'level_up');
    
    // 스티커 해제 및 저장
    if (!game.collectedStickers.includes(game.stage)) {
      game.collectedStickers.push(game.stage);
      localStorage.setItem('fr_collected_stickers', JSON.stringify(game.collectedStickers));
    }
    
    // 스티커 보상 획득 모달
    if (window.showStickerRewardModal) {
      window.showStickerRewardModal(game.stage);
    }
  } else {
    // 실패!
    if (typeof playSyntheticSound === 'function') {
      playSyntheticSound('game_over');
    }
    
    if (window.openModal) {
      window.openModal(dom.modalStageFailed);
    }
  }
}

function startGamePlay() {
  startStagePlay(1);
}

function endGamePlay() {
  if (!game.isPlaying) return;
  
  game.isPlaying = false;
  
  // 스테이지 타이머 중지
  if (game.stageTimerId) {
    clearInterval(game.stageTimerId);
    game.stageTimerId = null;
  }
  
  // 스폰 타이머 중지
  if (spawnIntervalId) {
    clearTimeout(spawnIntervalId);
    spawnIntervalId = null;
  }
  
  // 모든 구멍 상태 초기화 및 타이머 정지
  holes.forEach(hole => {
    hideCharacter(hole, true);
  });
  
  // BGM 중지
  if (game.sounds.bgm) {
    game.sounds.bgm.pause();
  }
  
  // 오버레이 복구
  dom.startOverlay.style.display = 'flex';
  dom.startOverlay.offsetHeight; // reflow trigger
  dom.startOverlay.style.opacity = 1;
  startTriggered = false;
}

let spawnIntervalId = null;
function runSpawnTimer() {
  if (!game.isPlaying) return;
  
  // 스테이지별 개별 가속 비율 반영
  const currentSpawnInterval = Math.max(380, game.spawnInterval);
  
  spawnIntervalId = setTimeout(() => {
    triggerRandomSpawn();
    runSpawnTimer();
  }, currentSpawnInterval);
}

function triggerRandomSpawn() {
  if (!game.isPlaying || game.isPaused) return;

  // 동시 겹침 스폰 계산 (STAGE 4: 25%로 2마리, STAGE 5: 45%로 2마리, STAGE 6: 35%로 2마리 / 15%로 3마리)
  let spawnCount = 1;
  const roll = Math.random() * 100;
  
  if (game.stage === 4) {
    if (roll < 25) spawnCount = 2;
  } else if (game.stage === 5) {
    if (roll < 45) spawnCount = 2;
  } else if (game.stage === 6) {
    if (roll < 35) spawnCount = 2;
    else if (roll < 50) spawnCount = 3;
  }
  
  for (let s = 0; s < spawnCount; s++) {
    const availableHoles = holes.filter(h => h.status === 'hidden');
    if (availableHoles.length === 0) break;
    
    let targetHole = availableHoles[Math.floor(Math.random() * availableHoles.length)];
    // 다른 루프 스폰 선점 방지용 상태 조기 고정
    targetHole.status = 'popup';
    
    spawnCharacterInHole(targetHole);
  }
}

function spawnCharacterInHole(targetHole) {
  let animalType;
  if (game.userFaceBalls.length > 0 && targetHole.index < game.userFaceBalls.length) {
    animalType = 'user_face';
  } else {
    animalType = game.animals[Math.floor(Math.random() * game.animals.length)];
  }
  playSFX(game.sounds.spawn, 'spawn');
  
  renderHoleCharacter(targetHole, animalType, 'normal');
  
  targetHole.status = 'popup';
  targetHole.characterDom.classList.add('popup');
  
  // 15% 확률로 조금만 솟아올랐다가 내려가는 페이크(peek) 캐릭터 출현
  const isPeek = (Math.random() < 0.15);
  targetHole.isPeek = isPeek;
  
  if (isPeek) {
    targetHole.characterDom.classList.add('peek-character');
  } else {
    targetHole.characterDom.classList.remove('peek-character');
  }

  // 25% 확률로 아주 빨리 나왔다가 사라지는 초고속 캐릭터 출현
  const isFast = (Math.random() < 0.25);
  targetHole.isFast = isFast;
  
  if (isFast) {
    targetHole.characterDom.classList.add('fast-character');
  } else {
    targetHole.characterDom.classList.remove('fast-character');
  }
  
  let holdTime = Math.max(450, game.basePopSpeed);
  if (isPeek) {
    holdTime = Math.max(280, holdTime * 0.40);
  } else if (isFast) {
    holdTime = Math.max(200, holdTime * 0.35);
  }
  
  if (targetHole.timerId) clearTimeout(targetHole.timerId);
  
  targetHole.timerId = setTimeout(() => {
    if (targetHole.status === 'popup') {
      hideCharacter(targetHole);
    }
  }, holdTime);
}

function hideCharacter(hole, force = false) {
  if (force) {
    if (hole.timerId) {
      clearTimeout(hole.timerId);
      hole.timerId = null;
    }
    if (hole.hideTimeoutId) {
      clearTimeout(hole.hideTimeoutId);
      hole.hideTimeoutId = null;
    }
    hole.status = 'hidden';
    hole.characterDom.classList.remove('popup');
    hole.characterDom.style.backgroundImage = 'none';
    hole.characterDom.innerHTML = '';
    hole.characterDom.classList.remove('fast-character');
    hole.characterDom.classList.remove('peek-character');
    return;
  }

  hole.status = 'hiding';
  hole.characterDom.classList.remove('popup');
  
  if (hole.hideTimeoutId) clearTimeout(hole.hideTimeoutId);
  
  hole.hideTimeoutId = setTimeout(() => {
    if (hole.status === 'hiding') {
      hole.status = 'hidden';
      hole.characterDom.style.backgroundImage = 'none';
      hole.characterDom.innerHTML = '';
      hole.characterDom.classList.remove('fast-character');
      hole.characterDom.classList.remove('peek-character');
    }
  }, 250);
}

function renderHoleCharacter(hole, type, state) {
  const charDom = hole.characterDom;
  charDom.style.backgroundImage = 'none';
  charDom.innerHTML = '';
  
  // 유저의 커스텀 얼굴 혹은 AI 동물을 모두 고화질 Canvas로 드로잉하여 찌그러짐을 예방하고 아트토이로 연출
  const canvas = document.createElement('canvas');
  const width = charDom.clientWidth || 100;
  const height = charDom.clientHeight || 100;
  canvas.width = width * window.devicePixelRatio;
  canvas.height = height * window.devicePixelRatio;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  
  const ctx = canvas.getContext('2d');
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  
  if (type === 'user_face' && game.userFaceBalls.length > 0 && hole.index < game.userFaceBalls.length) {
    const faceImg = game.userFaceImages[hole.index] || game.userFaceBalls[hole.index];
    FilterEngine.drawUserFaceArtToy(ctx, faceImg, state, width, height);
    charDom.appendChild(canvas);
  } else if (game.customAnimalImages && game.customAnimalImages[type] && game.customAnimalImages[type].hasCustom) {
    // 사용자가 에셋 폴더에 등록한 커스텀 이미지로 렌더링
    drawCustomAnimalImage(ctx, type, state, width, height);
    charDom.appendChild(canvas);
  } else {
    // 모든 동물을 무광 3D 벡터 엔진으로 드로잉 (두더지도 완벽 적용되어 격자 배경 & 몸통 완전 소멸!)
    FilterEngine.drawVector3DMatteCharacter(ctx, type, state, width, height);
    charDom.appendChild(canvas);
  }
  
  hole.activeChar = type;
}

// 사용자 정의 캐릭터 PNG 드로잉 헬퍼 (구멍 위치와 완벽 스냅 매칭)
function drawCustomAnimalImage(ctx, type, state, width, height) {
  const custom = game.customAnimalImages[type];
  let img = custom.normal;
  
  if (state === 'hit_dizzy') {
    img = custom.dizzy;
  } else if (state === 'hit_x') {
    img = custom.x;
  } else if (state === 'hit') {
    img = Math.random() < 0.5 ? custom.dizzy : custom.x;
  }
  
  if (!img) return;
  
  ctx.save();
  
  // 구멍 크기에 맞게 가로세로 비율 최적화 및 중앙 하단부 정렬 (사이즈 1.12로 대폭 확대 및 스냅 정합)
  const size = Math.min(width, height) * 1.12;
  const cx = width / 2;
  
  // 기본적으로 90%만 노출되고 10%는 구멍 밑에 가려지도록 중심 Y축 계산 (overlapRatio = 0.10)
  // 악어(c)와 뱀(sn)은 세로로 너무 길거나 솟아오르므로 18%가 가려지도록 미세조정
  let overlapRatio = 0.10;
  if (type === 'c' || type === 'sn') {
    overlapRatio = 0.18;
  }
  
  const cy = height - size / 2 + (size * overlapRatio);
  
  ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
  
  ctx.restore();
}
