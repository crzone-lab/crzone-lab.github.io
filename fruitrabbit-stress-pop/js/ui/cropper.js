
// ==========================================================================
// 16. 3D 얼굴 피규어 대화식 크롭퍼 모달 전용 로직 연동
// ==========================================================================
const cropper = {
  dom: {
    modal: document.getElementById('modal-cropper'),
    viewport: document.getElementById('cropper-viewport'),
    img: document.getElementById('cropper-source-img'),
    slider: document.getElementById('cropper-zoom-slider'),
    btnConfirm: document.getElementById('btn-crop-confirm'),
    btnCancel: document.getElementById('btn-crop-cancel'),
    btnClose: document.getElementById('btn-close-cropper')
  },
  state: {
    imgSrc: '',
    imgWidth: 0,
    imgHeight: 0,
    scale: 1.0,
    x: 0, // 이미지 중심 오프셋 X
    y: 0, // 이미지 중심 오프셋 Y
    isDragging: false,
    startX: 0,
    startY: 0
  }
};

let selectedFaceStyle = 'toy';

// 실시간으로 크롭 이미지의 필터 프리뷰를 반영해주는 스위처 함수
function updateCropperPreview() {
  if (!cropper.state.rawImage) return;
  
  if (selectedFaceStyle === 'toy') {
    if (cropper.state.toyCanvas) {
      cropper.dom.img.src = cropper.state.toyCanvas.toDataURL('image/png');
    }
  } else if (selectedFaceStyle === 'caricature') {
    if (cropper.state.caricatureCanvas) {
      cropper.dom.img.src = cropper.state.caricatureCanvas.toDataURL('image/png');
    }
  } else {
    cropper.dom.img.src = cropper.state.originalSrc;
  }
}

function openCropper(imageSrc) {
  cropper.state.imgSrc = imageSrc;
  cropper.state.isInitialized = false; // 이미지 로딩 시 레이아웃 초기화 허용
  
  // 비동기로 원본 이미지를 로딩하고 토이/캐리커처의 뷰포트용 사각형 프리뷰를 사전 연산 (전환 지연시간 0ms 달성!)
  const rawImg = new Image();
  rawImg.src = imageSrc;
  rawImg.onload = () => {
    cropper.state.rawImage = rawImg;
    cropper.state.imgWidth = rawImg.naturalWidth;
    cropper.state.imgHeight = rawImg.naturalHeight;
    
    // 사각형 프리뷰 필터 연산 적용 (최대 300px 다운샘플링하여 저사양 기기에서도 무지연 연산)
    cropper.state.toyCanvas = FilterEngine.applyRectFilter(rawImg, 'toy');
    cropper.state.caricatureCanvas = FilterEngine.applyRectFilter(rawImg, 'caricature');
    cropper.state.originalSrc = imageSrc;
    
    // 뷰포트 표시 이미지 로딩 트리거 (기본값: 3D 아트토이)
    updateCropperPreview();
  };
  
  // 크롭퍼 상태 리셋
  cropper.state.scale = 1.0;
  cropper.state.x = 0;
  cropper.state.y = 0;
  cropper.dom.slider.value = 1.0;
  
  // 스타일 옵션 리셋 (3D 아트토이 고정 적용)
  selectedFaceStyle = 'toy';
  
  cropper.dom.img.style.transform = `translate(-50%, -50%) translate(0px, 0px) scale(1)`;
  cropper.dom.img.style.left = '50%';
  cropper.dom.img.style.top = '50%';
  
  openModal(cropper.dom.modal);
  playSyntheticSound('spawn');
}

cropper.dom.img.onload = () => {
  // 뷰포트 스위칭으로 src가 바뀔 때 드래그 및 스케일이 리셋되는 피드백 버그 완전 봉쇄!
  if (!cropper.state.isInitialized) {
    cropper.state.isInitialized = true;
    
    cropper.state.imgWidth = cropper.dom.img.naturalWidth;
    cropper.state.imgHeight = cropper.dom.img.naturalHeight;
    
    // 뷰포트 크기에 맞춰 기본 가이드 맞춤 비율 계산
    const vpSize = cropper.dom.viewport.clientWidth || 300;
    const minScale = vpSize / Math.min(cropper.state.imgWidth, cropper.state.imgHeight);
    
    cropper.state.scale = minScale * 1.1; // 기본적으로 약간 여유있게 확대하여 타원 가이드 채움
    cropper.dom.slider.min = (minScale * 0.4).toFixed(2);
    cropper.dom.slider.max = (minScale * 4.0).toFixed(2);
    cropper.dom.slider.value = cropper.state.scale.toFixed(2);
    
    updateCropperTransform();
  }
};

function updateCropperTransform() {
  cropper.dom.img.style.transform = `translate(-50%, -50%) translate(${cropper.state.x}px, ${cropper.state.y}px) scale(${cropper.state.scale})`;
}

// 드래그 앤 패닝 마우스/터치 액션 핸들러
function onDragStart(clientX, clientY) {
  cropper.state.isDragging = true;
  cropper.state.startX = clientX - cropper.state.x;
  cropper.state.startY = clientY - cropper.state.y;
}

function onDragMove(clientX, clientY) {
  if (!cropper.state.isDragging) return;
  cropper.state.x = clientX - cropper.state.startX;
  cropper.state.y = clientY - cropper.state.startY;
  updateCropperTransform();
}

function onDragEnd() {
  cropper.state.isDragging = false;
}

// 마우스 이벤트 바인딩
cropper.dom.viewport.addEventListener('mousedown', (e) => {
  e.preventDefault();
  onDragStart(e.clientX, e.clientY);
});

window.addEventListener('mousemove', (e) => {
  if (cropper.state.isDragging) {
    onDragMove(e.clientX, e.clientY);
  }
});

window.addEventListener('mouseup', () => {
  onDragEnd();
});

// 모바일 터치 이벤트 바인딩 (드래그 패닝 & 2손가락 핀치 줌 완벽 제어 지원)
let cropperBaseDist = null;
let cropperStartScale = 1.0;

cropper.dom.viewport.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    cropper.state.isDragging = false;
    cropperBaseDist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    cropperStartScale = cropper.state.scale;
  } else if (e.touches.length === 1) {
    cropperBaseDist = null;
    onDragStart(e.touches[0].clientX, e.touches[0].clientY);
  }
}, { passive: true });

cropper.dom.viewport.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && cropperBaseDist) {
    const dist = Math.hypot(
      e.touches[0].clientX - e.touches[1].clientX,
      e.touches[0].clientY - e.touches[1].clientY
    );
    const scaleFactor = dist / cropperBaseDist;
    let newScale = cropperStartScale * scaleFactor;
    
    const minVal = parseFloat(cropper.dom.slider.min) || 0.1;
    const maxVal = parseFloat(cropper.dom.slider.max) || 5.0;
    newScale = Math.max(minVal, Math.min(maxVal, newScale));
    
    cropper.state.scale = newScale;
    cropper.dom.slider.value = newScale.toFixed(2);
    updateCropperTransform();
  } else if (e.touches.length === 1 && cropper.state.isDragging) {
    onDragMove(e.touches[0].clientX, e.touches[0].clientY);
  }
}, { passive: true });

cropper.dom.viewport.addEventListener('touchend', () => {
  onDragEnd();
  cropperBaseDist = null;
});

// 마우스 휠 스크롤을 이용한 편리한 줌(Zoom) 기능
cropper.dom.viewport.addEventListener('wheel', (e) => {
  e.preventDefault();
  const zoomStep = 0.04;
  let newScale = cropper.state.scale + (e.deltaY < 0 ? zoomStep : -zoomStep);
  const minVal = parseFloat(cropper.dom.slider.min);
  const maxVal = parseFloat(cropper.dom.slider.max);
  
  newScale = Math.max(minVal, Math.min(maxVal, newScale));
  cropper.state.scale = newScale;
  cropper.dom.slider.value = newScale.toFixed(2);
  updateCropperTransform();
}, { passive: false });

// 슬라이더 바 수동 제어 줌 연동
cropper.dom.slider.addEventListener('input', (e) => {
  cropper.state.scale = parseFloat(e.target.value);
  updateCropperTransform();
});

// 취소 및 모달 은폐
function closeCropper() {
  window.uploadQueue = []; // 대기 큐 초기화
  game.isPickingImage = false; // 이미지 선택 중 상태 해제
  closeModal(cropper.dom.modal);
  playSyntheticSound('spawn');
}

cropper.dom.btnCancel.addEventListener('click', closeCropper);
cropper.dom.btnClose.addEventListener('click', closeCropper);

// 피규어 생성 완료 (오프스크린 캔버스 타원 영역 크롭 드로잉)
cropper.dom.btnConfirm.addEventListener('click', () => {
  const canvas = dom.captureCanvas;
  const size = 200; // 고화질 3D 피규어 볼 해상도
  canvas.width = size;
  canvas.height = size;
  
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  
  const vpSize = cropper.dom.viewport.clientWidth || 300;
  const scaleFactor = size / vpSize;
  
  ctx.save();
  // 1. 캔버스 정중앙 매핑
  ctx.translate(size / 2, size / 2);
  
  // 2. 오프셋 반영 (드래그 오프셋에 뷰포트 배율을 결합하여 정밀도 100.00% 일치 - scale 오차 제거!)
  const tx = cropper.state.x * scaleFactor;
  const ty = cropper.state.y * scaleFactor;
  ctx.translate(tx, ty);
  
  // 3. 사용자의 확대/축소 줌 스케일 및 뷰포트 배율 반영
  const finalScale = cropper.state.scale * scaleFactor;
  ctx.scale(finalScale, finalScale);
  
  // 4. 원본 이미지 크기 드로잉 (원점을 중심으로 대칭 배치하여 음수 오프셋 브라우저 투명 버그 완벽 예방!)
  ctx.drawImage(
    cropper.state.rawImage || cropper.dom.img,
    -cropper.state.imgWidth / 2,
    -cropper.state.imgHeight / 2,
    cropper.state.imgWidth,
    cropper.state.imgHeight
  );
  
  ctx.restore();
  
  closeCropper();
  
  // 최종 3D 셰이딩 무광 필터 파이프라인 전송
  apply3DMatteFilterToCapturedImage(canvas, selectedFaceStyle);
});

// [피드백 반영]: 게임 도중 기기가 대기모드(화면 잠금, 백그라운드 전환 등)로 진입 시 게임 자동 종료 처리 (사진 선택 중인 경우 제외)
document.addEventListener('visibilitychange', () => {
  if (document.hidden || document.visibilityState === 'hidden') {
    if (game.isPlaying && !game.isPickingImage) {
      endGamePlay();
    }
  } else if (document.visibilityState === 'visible') {
    if (game.isPlaying) {
      setTimeout(() => {
        if (Date.now() - (game.pickerOpenedTime || 0) < 2000) {
          return;
        }
        const openModals = document.querySelectorAll('.modal-overlay.open');
        if (openModals.length === 0) {
          game.isPickingImage = false;
          game.isPaused = false;
          if (window.audioCtx && typeof window.audioCtx.resume === 'function') {
            window.audioCtx.resume().catch(e => {});
          }
          if (game.bgmEnabled && game.sounds.bgm) {
            game.sounds.bgm.play().catch(e => {});
          }
        }
      }, 200);
    }
  }
});

