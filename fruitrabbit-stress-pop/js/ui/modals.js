
// ==========================================================================
// 9. 설정 및 모달 관리
// ==========================================================================

// [풀스크린 자동 복구 전역 헬퍼]: 모바일 기기(특히 iOS/Android)에서 비정상적으로 깨진 풀스크린 모드를 유저 제스처 시점에 즉각 복원해주는 안전판 함수!
function ensureFullscreenRestored() {
  const doc = window.document;
  const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
  if (!isFS && window.FullScreenManager) {
    window.FullScreenManager.enterFullscreen();
  }
}

function openModal(modal) {
  modal.classList.add('open');
  if (dom.customCursor) {
    dom.customCursor.style.display = 'none';
  }
  if (game.isPlaying) {
    game.isPaused = true;
    if (game.sounds.bgm) game.sounds.bgm.pause();
    if (window.audioCtx && typeof window.audioCtx.suspend === 'function') {
      window.audioCtx.suspend().catch(e => {});
    }
    if (typeof hideCharacter === 'function') {
      holes.forEach(hole => hideCharacter(hole, true));
    }
  }
  
  // 브라우저 뒤로 가기 버튼 감지용 History State 푸시
  history.pushState({ modalId: modal.id }, '');
  
  // 모달 오픈 시 풀스크린 강제 동기화 (전체화면 상태 보존)
  ensureFullscreenRestored();
}

function closeModal(modal) {
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  
  // 프로그램적으로 닫았을 때 스택에 쌓인 모달 상태 제거
  if (history.state && history.state.modalId === modal.id) {
    history.back();
  }
  
  // 열려있는 다른 모달이 없을 경우에만 게임 재개
  const openModals = document.querySelectorAll('.modal-overlay.open');
  if (openModals.length === 0) {
    if (dom.customCursor) {
      dom.customCursor.style.display = 'flex';
    }
    if (game.isPlaying) {
      game.isPaused = false;
      if (window.audioCtx && typeof window.audioCtx.resume === 'function') {
        window.audioCtx.resume().catch(e => {});
      }
      if (game.bgmEnabled && game.sounds.bgm) game.sounds.bgm.play().catch(e => {});
    }
  }
  
  // 모달을 닫고 다시 본 게임 화면으로 들어가는 유저 제스처 타이밍에 풀스크린 강력 강제 복구!
  ensureFullscreenRestored();
}

// 하단 시스템 뒤로가기 버튼 클릭 시 모달창 종료 제어 이벤트 리스너
window.addEventListener('popstate', (e) => {
  const openModals = document.querySelectorAll('.modal-overlay.open');
  if (openModals.length > 0) {
    openModals.forEach(modal => {
      modal.classList.remove('open');
    });
    
    const remainingModals = document.querySelectorAll('.modal-overlay.open');
    if (remainingModals.length === 0) {
      if (dom.customCursor) {
        dom.customCursor.style.display = 'flex';
      }
      if (game.isPlaying) {
        game.isPaused = false;
        if (window.audioCtx && typeof window.audioCtx.resume === 'function') {
          window.audioCtx.resume().catch(err => {});
        }
        if (game.bgmEnabled && game.sounds.bgm) game.sounds.bgm.play().catch(err => {});
      }
    }
  }
});

dom.btnSettings.addEventListener('click', () => {
  dom.toggleSfx.checked = game.sfxEnabled;
  dom.toggleBgm.checked = game.bgmEnabled;
  dom.toggleVibrate.checked = game.vibrateEnabled;
  openModal(dom.modalSettings);
  playSyntheticSound('spawn');
});

dom.btnCloseSettings.addEventListener('click', () => closeModal(dom.modalSettings));

dom.btnSaveSettings.addEventListener('click', () => {
  game.sfxEnabled = dom.toggleSfx.checked;
  game.bgmEnabled = dom.toggleBgm.checked;
  game.vibrateEnabled = dom.toggleVibrate.checked;
  
  closeModal(dom.modalSettings);
  playSyntheticSound('level_up');
  
  if (game.bgmEnabled && game.isPlaying) {
    game.sounds.bgm.play().catch(e => {});
  } else {
    game.sounds.bgm.pause();
  }
});

dom.btnOpenPrivacy.addEventListener('click', () => {
  openModal(dom.modalPrivacy);
  playSyntheticSound('spawn');
});

dom.btnClosePrivacy.addEventListener('click', () => closeModal(dom.modalPrivacy));
dom.btnAgreePrivacy.addEventListener('click', () => {
  closeModal(dom.modalPrivacy);
  playSyntheticSound('spawn');
});

// 오픈소스 라이선스 모달 클릭 연동
dom.btnOpenLicense.addEventListener('click', () => {
  openModal(dom.modalLicense);
  playSyntheticSound('spawn');
});

dom.btnCloseLicense.addEventListener('click', () => closeModal(dom.modalLicense));
dom.btnAgreeLicense.addEventListener('click', () => {
  closeModal(dom.modalLicense);
  playSyntheticSound('spawn');
});

// 성공 모달 확인 버튼 클릭 바인딩 (클릭 시 팝업 닫고 게임 시작 전이면 즉시 플레이 시작!)
dom.btnSuccessOk.addEventListener('click', (e) => {
  e.preventDefault();
  closeModal(dom.modalSuccess);
  
  // [초강력 강제 포즈 상태 해제]: 모달 흐름이 복잡하게 꼬여 게임이 멈추는 현상을 완전 복구/방지
  game.isPaused = false;
  if (game.isPlaying && game.bgmEnabled && game.sounds.bgm) {
    game.sounds.bgm.play().catch(err => {});
  }
  
  // [풀스크린 자동 복구]: 모바일 그림 선택창 호출로 인해 깨진 풀스크린 모드를 유저 터치 이벤트 시점에 강제 복구 가동!
  const doc = window.document;
  const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
  if (!isFS && window.FullScreenManager) {
    window.FullScreenManager.enterFullscreen();
  }
  
  if (dom.startOverlay.style.display !== 'none') {
    startTriggered = true;
    dom.startOverlay.style.opacity = '0';
    setTimeout(() => {
      dom.startOverlay.style.display = 'none';
      startCountDown();
    }, 400);
  }
});

// 말풍선 관리 로직
function saveSpeechTexts() {
  localStorage.setItem('fr_speech_texts', JSON.stringify(game.speechTexts));
}

function renderSpeechList() {
  if (!dom.speechListContainer) return;
  dom.speechListContainer.innerHTML = '';
  
  if (game.speechTexts.length === 0) {
    const emptyMsg = document.createElement('div');
    emptyMsg.className = 'speech-text';
    emptyMsg.style.textAlign = 'center';
    emptyMsg.style.padding = '10px';
    emptyMsg.style.color = 'var(--text-dim)';
    emptyMsg.textContent = getTranslation('no_speech_bubbles');
    dom.speechListContainer.appendChild(emptyMsg);
    return;
  }

  game.speechTexts.forEach((text, index) => {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'speech-item';
    
    const textSpan = document.createElement('span');
    textSpan.className = 'speech-text';
    textSpan.textContent = text;
    
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete-speech';
    delBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>';
    delBtn.addEventListener('click', () => {
      game.speechTexts.splice(index, 1);
      saveSpeechTexts();
      renderSpeechList();
      playSyntheticSound('spawn');
    });
    
    itemDiv.appendChild(textSpan);
    itemDiv.appendChild(delBtn);
    dom.speechListContainer.appendChild(itemDiv);
  });
}

if (dom.btnToolSpeech) {
  dom.btnToolSpeech.addEventListener('click', (e) => {
    e.preventDefault();
    renderSpeechList();
    openModal(dom.modalSpeech);
    playSyntheticSound('spawn');
  });
  dom.btnToolSpeech.addEventListener('touchstart', (e) => {
    e.preventDefault();
    renderSpeechList();
    openModal(dom.modalSpeech);
    playSyntheticSound('spawn');
  }, { passive: false });
}

if (dom.btnCloseSpeech) {
  dom.btnCloseSpeech.addEventListener('click', () => {
    closeModal(dom.modalSpeech);
    playSyntheticSound('spawn');
  });
}

if (dom.btnAddSpeech) {
  dom.btnAddSpeech.addEventListener('click', () => {
    const text = dom.speechInput.value.trim();
    if (text) {
      game.speechTexts.push(text);
      saveSpeechTexts();
      dom.speechInput.value = '';
      renderSpeechList();
      playSyntheticSound('level_up');
    }
  });
}

// [모바일 키보드 가림 보정]: 입력창 포커스 시 모달을 위로 밀어올려 자판에 입력란이 가려지는 문제 완벽 예방
if (dom.speechInput && dom.modalSpeech) {
  dom.speechInput.addEventListener('focus', () => {
    dom.modalSpeech.classList.add('keyboard-active');
  });
  dom.speechInput.addEventListener('blur', () => {
    dom.modalSpeech.classList.remove('keyboard-active');
  });
}

// ==========================================================================
// ⏱️ 스티커북 콜렉션 및 정산 모달 연동 로직
// ==========================================================================

// 스티커 보상 모달 활성화 및 바인딩
window.showStickerRewardModal = function(stageNum) {
  const imgEl = dom.rewardStickerImg;
  const canvasEl = dom.rewardStickerCanvas;
  const nameEl = dom.rewardStickerName;
  
  const stickerNames = [
    getTranslation('sticker_strawberry'),
    getTranslation('sticker_grape'),
    getTranslation('sticker_orange'),
    getTranslation('sticker_watermelon'),
    getTranslation('sticker_peach'),
    getTranslation('sticker_melon')
  ];
  
  nameEl.textContent = getTranslation('sticker_reward_name').replace('{name}', stickerNames[stageNum - 1]);
  
  // 1단계: 사용자 이미지 로딩 시도 (경로 설정)
  imgEl.src = `assets/sticker_${stageNum}.png`;
  imgEl.style.display = 'block';
  canvasEl.style.display = 'none';
  
  imgEl.onload = function() {
    imgEl.style.display = 'block';
    canvasEl.style.display = 'none';
  };
  
  imgEl.onerror = function() {
    // 이미지 로드 실패 시 고전적인 3D 벡터 무광 필터 드로잉 실행
    imgEl.style.display = 'none';
    canvasEl.style.display = 'block';
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    if (window.FilterEngine && typeof FilterEngine.drawFruitRabbitSticker === 'function') {
      FilterEngine.drawFruitRabbitSticker(ctx, stageNum, canvasEl.width, canvasEl.height);
    }
  };
  
  openModal(dom.modalStickerReward);
};

// 스티커북 전체 컬렉션 렌더링
function renderStickerBook() {
  const cards = dom.modalStickerbook.querySelectorAll('.sticker-card');
  const stickerCollectedCount = dom.stickerCollectedCount;
  
  let collectedCount = 0;
  
  const stickerNames = [
    getTranslation('sticker_strawberry'),
    getTranslation('sticker_grape'),
    getTranslation('sticker_orange'),
    getTranslation('sticker_watermelon'),
    getTranslation('sticker_peach'),
    getTranslation('sticker_melon')
  ];

  cards.forEach(card => {
    const stageNum = parseInt(card.getAttribute('data-stage'));
    const isUnlocked = game.collectedStickers.includes(stageNum);
    const canvas = card.querySelector('.sticker-canvas');
    const img = card.querySelector('.sticker-img');
    const desc = card.querySelector('.sticker-card-desc');
    const cardTitle = card.querySelector('.sticker-card-title');
    
    if (cardTitle) {
      cardTitle.textContent = stickerNames[stageNum - 1].replace(/^[^\s]+\s/, '');
    }
    
    if (isUnlocked) {
      card.classList.remove('locked');
      card.classList.add('unlocked');
      collectedCount++;
      
      desc.textContent = getTranslation('sticker_download_hint');
      
      // 스티커 이미지 로딩 시도
      img.src = `assets/sticker_${stageNum}.png`;
      img.style.display = 'block';
      canvas.style.display = 'none';
      
      img.onload = function() {
        img.style.display = 'block';
        canvas.style.display = 'none';
      };
      
      img.onerror = function() {
        img.style.display = 'none';
        canvas.style.display = 'block';
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (window.FilterEngine && typeof FilterEngine.drawFruitRabbitSticker === 'function') {
          FilterEngine.drawFruitRabbitSticker(ctx, stageNum, canvas.width, canvas.height);
        }
      };
      
      // 기기 직접 저장 다운로드 리스너 동적 연동 (중복 바인딩 예방)
      if (!card.hasDownloadListener) {
        card.hasDownloadListener = true;
        card.addEventListener('click', (e) => {
          e.preventDefault();
          if (game.collectedStickers.includes(stageNum)) {
            window.downloadSticker(stageNum);
          }
        });
      }
    } else {
      card.classList.remove('unlocked');
      card.classList.add('locked');
      desc.textContent = getTranslation('sticker_unlock_hint').replace('{stage}', stageNum);
      img.style.display = 'none';
      canvas.style.display = 'none';
    }
  });
  
  stickerCollectedCount.textContent = collectedCount;
}

// 스티커 이미지/Canvas 기기 저장 다운로드
window.downloadSticker = function(stageNum) {
  const img = document.getElementById(`sticker-img-${stageNum}`);
  const canvas = document.getElementById(`sticker-canvas-${stageNum}`);
  
  let downloadUrl = "";
  
  if (img && img.style.display !== 'none' && img.src && !img.src.includes('undefined')) {
    downloadUrl = img.src;
  } else if (canvas) {
    downloadUrl = canvas.toDataURL('image/png');
  }
  
  if (!downloadUrl) return;
  
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = `fruit_rabbit_sticker_stage_${stageNum}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showDownloadToast(stageNum);

  // [다운로드 후 풀스크린 3중 복구]: 다운로드 트리거로 인해 깨지는 풀스크린을 즉시 및 지연 복구하고, 다음 터치 시 자동 스냅백 적용!
  ensureFullscreenRestored();
  setTimeout(() => {
    ensureFullscreenRestored();
  }, 100);
  setTimeout(() => {
    ensureFullscreenRestored();
  }, 500);
  
  const restoreOnNextTouch = () => {
    ensureFullscreenRestored();
    window.removeEventListener('touchstart', restoreOnNextTouch);
    window.removeEventListener('click', restoreOnNextTouch);
  };
  window.addEventListener('touchstart', restoreOnNextTouch, { passive: true });
  window.addEventListener('click', restoreOnNextTouch);
};

// 스티커 다운로드 완료 알림 토스트 (Amethyst/Gold 테두리)
function showDownloadToast(stageNum) {
  const stickerNames = [
    getTranslation('sticker_strawberry'),
    getTranslation('sticker_grape'),
    getTranslation('sticker_orange'),
    getTranslation('sticker_watermelon'),
    getTranslation('sticker_peach'),
    getTranslation('sticker_melon')
  ];
  
  // 기존에 떠있는 토스트 제거
  const oldToast = document.querySelector('.sticker-download-toast');
  if (oldToast && oldToast.parentNode) {
    oldToast.parentNode.removeChild(oldToast);
  }
  
  const toast = document.createElement('div');
  toast.className = 'sticker-download-toast';
  toast.textContent = getTranslation('sticker_download_complete').replace('{name}', stickerNames[stageNum - 1]);
  toast.style.position = 'fixed';
  toast.style.top = '25px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%) scale(1.05)';
  toast.style.background = 'rgba(12, 8, 36, 0.95)';
  toast.style.border = '1.5px solid var(--accent-gold)';
  toast.style.boxShadow = '0 10px 30px rgba(234, 179, 8, 0.45), 0 0 10px rgba(255, 255, 255, 0.2)';
  toast.style.color = '#fff';
  toast.style.fontWeight = 'bold';
  toast.style.fontSize = '12.5px';
  toast.style.zIndex = '99999';
  toast.style.width = 'auto';
  toast.style.maxWidth = '310px';
  toast.style.textAlign = 'center';
  toast.style.padding = '12px 22px';
  toast.style.borderRadius = '16px';
  
  document.body.appendChild(toast);
  
  if (typeof playSFX === 'function' && game.sounds.levelUp) {
    playSFX(game.sounds.levelUp, 'level_up');
  }
  
  setTimeout(() => {
    toast.style.transition = 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(-15px) scale(0.9)';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 400);
  }, 2200);
}

// 이벤트 바인딩
if (dom.btnStickerbook) {
  dom.btnStickerbook.addEventListener('click', (e) => {
    e.preventDefault();
    renderStickerBook();
    openModal(dom.modalStickerbook);
    playSyntheticSound('spawn');
  });
  dom.btnStickerbook.addEventListener('touchstart', (e) => {
    e.preventDefault();
    renderStickerBook();
    openModal(dom.modalStickerbook);
    playSyntheticSound('spawn');
  }, { passive: false });
}

if (dom.btnCloseStickerbook) {
  dom.btnCloseStickerbook.addEventListener('click', () => {
    closeModal(dom.modalStickerbook);
    playSyntheticSound('spawn');
  });
}

if (dom.btnStickerRewardOk) {
  dom.btnStickerRewardOk.addEventListener('click', () => {
    closeModal(dom.modalStickerReward);
    playSyntheticSound('level_up');
    
    const nextStage = game.stage + 1;
    if (nextStage <= 6) {
      if (typeof startStagePlay === 'function') {
        startStagePlay(nextStage);
      }
    } else {
      if (typeof startStagePlay === 'function') {
        startStagePlay(6);
      }
    }
  });
}

if (dom.btnStageFailedRetry) {
  dom.btnStageFailedRetry.addEventListener('click', () => {
    closeModal(dom.modalStageFailed);
    playSyntheticSound('spawn');
    
    if (typeof startStagePlay === 'function') {
      startStagePlay(game.stage);
    }
  });
}

// ==========================================================================
// ⏱️ 모바일 전용 보디 스크롤 락 (Body Scroll Lock) & 풀스크린 유지 엔진
// ==========================================================================
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('touchmove', (e) => {
    // 스크롤이 가능한 영역(.sticker-grid, .modal-body, .speech-list-container) 내부 터치 이동은 허용하되, 그 외 영역 터치는 스크롤 전파 차단
    const scrollable = e.target.closest('.sticker-grid') || e.target.closest('.modal-body') || e.target.closest('.speech-list-container');
    if (!scrollable) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    
    // 만약 스크롤 가능 영역이더라도 스크롤 한계(맨 위/맨 아래)에 도달한 경우 스크롤 이벤트가 body로 전파되어
    // 주소창이 다시 나타나는 '바운스 오버스크롤' 현상을 추가로 완벽히 방어!
    const scrollTop = scrollable.scrollTop;
    const scrollHeight = scrollable.scrollHeight;
    const clientHeight = scrollable.clientHeight;
    const deltaY = e.touches[0].clientY - (scrollable.lastTouchY || e.touches[0].clientY);
    scrollable.lastTouchY = e.touches[0].clientY;
    
    if (deltaY > 0 && scrollTop <= 0) {
      if (e.cancelable) e.preventDefault();
    } else if (deltaY < 0 && scrollTop + clientHeight >= scrollHeight) {
      if (e.cancelable) e.preventDefault();
    }
  }, { passive: false });
  
  overlay.addEventListener('touchstart', (e) => {
    const scrollable = e.target.closest('.sticker-grid') || e.target.closest('.modal-body') || e.target.closest('.speech-list-container');
    if (scrollable) {
      scrollable.lastTouchY = e.touches[0].clientY;
    }
  }, { passive: true });
});
