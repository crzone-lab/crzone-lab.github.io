
// ==========================================================================
// 10. 웹캠 스트림 및 이미지 크롭 업로드 연동
// ==========================================================================

let mediaStreamObj = null;
let useFacingMode = 'user';

// 실시간 웹캠 핀치 투 줌 글로벌 상태 변수
let webcamZoom = 1.0;
let startWebcamZoom = 1.0;
let webcamBaseDistance = null;
const minWebcamZoom = 1.0;
const maxWebcamZoom = 4.0;

dom.btnCamera.addEventListener('click', () => {
  game.isPickingImage = true;
  game.pickerOpenedTime = Date.now();
  openModal(dom.modalCamera);
  playSyntheticSound('spawn');
  startWebcamStream();
});

if (dom.btnGallery && dom.galleryInput) {

  dom.btnGallery.addEventListener('click', () => {
    game.isPickingImage = true;
    game.isPaused = true;
    game.pickerOpenedTime = Date.now();
    if (game.sounds.bgm) game.sounds.bgm.pause();
    if (window.audioCtx && typeof window.audioCtx.suspend === 'function') {
      window.audioCtx.suspend().catch(e => {});
    }
    if (typeof hideCharacter === 'function') {
      holes.forEach(hole => hideCharacter(hole, true));
    }

    // Flutter
    if (window.FlutterStressPop &&
        typeof window.FlutterStressPop.postMessage === 'function') {

      window.FlutterStressPop.postMessage(
        JSON.stringify({ action: 'openGallery' })
      );

      return;
    }

    // Android Native
    if (window.AndroidStressPop &&
        typeof window.AndroidStressPop.openNativeGallery === 'function') {

      window.AndroidStressPop.openNativeGallery();

      return;
    }

    // 일반 모바일 브라우저
    dom.galleryInput.value = '';
    
    // 약간의 딜레이 추가
    setTimeout(() => {
      dom.galleryInput.click();
    }, 100);
  });

  // 파일 선택 완료
  dom.galleryInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files).slice(0, 6);
    if (files.length === 0) {
      game.isPickingImage = false;
      game.isPaused = false;
      if (game.bgmEnabled && game.sounds.bgm) game.sounds.bgm.play().catch(e=>{});
      return;
    }

    for (let i = 0; i < files.length; i++) {
      if (!files[i].type.startsWith('image/')) {
        alert(getTranslation('err_only_images'));
        game.isPickingImage = false;
        game.isPaused = false;
        if (game.bgmEnabled && game.sounds.bgm) game.sounds.bgm.play().catch(e=>{});
        return;
      }
    }

    game.userFaceBalls = [];
    game.userFaceImages = [];
    
    window.uploadQueue = files;
    const firstFile = window.uploadQueue.shift();
    openCropperFromFile(firstFile);
  });
}

function openCropperFromFile(file) {
  const reader = new FileReader();
  reader.onload = (event) => {
    openCropper(event.target.result);
  };
  reader.readAsDataURL(file);
}

dom.btnCloseCamera.addEventListener('click', () => {
  stopWebcamStream();
  game.isPickingImage = false;
  closeModal(dom.modalCamera);
  playSyntheticSound('spawn');
});

async function startWebcamStream() {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert(getTranslation('err_camera_denied'));
      game.isPickingImage = false;
      closeModal(dom.modalCamera);
      return;
    }

    if (mediaStreamObj) {
      stopWebcamStream();
    }
    
    // 웹캠 줌 리셋
    webcamZoom = 1.0;
    dom.videoStream.style.transform = 'scale(1)';
    
    const constraints = {
      video: {
        facingMode: useFacingMode,
        width: { ideal: 640 },
        height: { ideal: 480 }
      },
      audio: false
    };
    
    try {
      mediaStreamObj = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (innerErr) {
      console.warn("기본 해상도 카메라 획득 실패, 단순화된 fallback 조건으로 재시도합니다.", innerErr);
      // 초간단 비디오 조건으로 강제 재시도 (OverconstrainedError/해상도 제약 충돌 완전 회피)
      mediaStreamObj = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: useFacingMode },
        audio: false
      });
    }
    
    dom.videoStream.srcObject = mediaStreamObj;
  } catch (e) {
    console.error("웹캠 오류: ", e);
    alert(getTranslation('err_camera_denied'));
    game.isPickingImage = false;
    closeModal(dom.modalCamera);
  }
}

function stopWebcamStream() {
  if (mediaStreamObj) {
    mediaStreamObj.getTracks().forEach(track => track.stop());
    mediaStreamObj = null;
    dom.videoStream.srcObject = null;
  }
}

dom.btnSwitchCamera.addEventListener('click', () => {
  useFacingMode = (useFacingMode === 'user') ? 'environment' : 'user';
  startWebcamStream();
  playSyntheticSound('spawn');
});

// 실시간 웹캠 핀치 투 줌 터치 제스처 리스너 연동
const cameraStreamWrapper = document.querySelector('.camera-stream-wrapper');
if (cameraStreamWrapper) {
  cameraStreamWrapper.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      webcamBaseDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      startWebcamZoom = webcamZoom;
    }
  }, { passive: true });

  cameraStreamWrapper.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && webcamBaseDistance) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const zoomScale = dist / webcamBaseDistance;
      webcamZoom = Math.max(minWebcamZoom, Math.min(maxWebcamZoom, startWebcamZoom * zoomScale));
      dom.videoStream.style.transform = `scale(${webcamZoom})`;
    }
  }, { passive: true });

  cameraStreamWrapper.addEventListener('touchend', () => {
    webcamBaseDistance = null;
  });
}

dom.btnCapture.addEventListener('click', () => {
  if (!dom.videoStream.srcObject) return;
  
  const video = dom.videoStream;
  
  // [원형 가이드 100% 매칭 캡처 엔진]:
  // 화면상의 .camera-stream-wrapper는 aspect-ratio: 4/3 이고 video는 object-fit: cover 입니다.
  // 사용자가 가이드 서클 안에서 조준해 보았던 부분만 4:3 비율로 정밀 크롭하여 캡처 캔버스에 그립니다!
  const videoW = video.videoWidth;
  const videoH = video.videoHeight;
  const videoAspect = videoW / videoH;
  const targetAspect = 4 / 3;
  
  let cropWidth = videoW;
  let cropHeight = videoH;
  let cropX = 0;
  let cropY = 0;
  
  if (videoAspect > targetAspect) {
    // 비디오가 4:3보다 더 와이드한 경우 (가로 레터박싱 크롭)
    cropHeight = videoH;
    cropWidth = videoH * targetAspect;
    cropX = (videoW - cropWidth) / 2;
    cropY = 0;
  } else {
    // 비디오가 4:3보다 더 종횡이 긴 경우 (세로 필러박싱 크롭)
    cropWidth = videoW;
    cropHeight = videoW / targetAspect;
    cropX = 0;
    cropY = (videoH - cropHeight) / 2;
  }
  
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = cropWidth;
  tempCanvas.height = cropHeight;
  const tempCtx = tempCanvas.getContext('2d');
  
  // 좌우 반전 고려하여 캡처 드로잉 (실제 카메라는 거울 모드로 좌우가 바뀌어 보임)
  tempCtx.save();
  tempCtx.translate(cropWidth, 0);
  tempCtx.scale(-1, 1);
  
  // 핀치 투 줌 배율(webcamZoom)을 반영하여 중앙 조준 영역 드로잉
  if (webcamZoom > 1.0) {
    const sw = cropWidth / webcamZoom;
    const sh = cropHeight / webcamZoom;
    const sx = cropX + (cropWidth - sw) / 2;
    const sy = cropY + (cropHeight - sh) / 2;
    tempCtx.drawImage(video, sx, sy, sw, sh, 0, 0, cropWidth, cropHeight);
  } else {
    tempCtx.drawImage(video, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
  }
  
  tempCtx.restore();
  
  stopWebcamStream();
  closeModal(dom.modalCamera);
  
  // [원형 가이드 100% 매칭 캡처 엔진]: 가이드 원 크기에 맞춰 180x180 영역으로 무필터 즉각 크롭 적용!
  const faceSize = 180;
  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = faceSize;
  finalCanvas.height = faceSize;
  const finalCtx = finalCanvas.getContext('2d');
  
  const S = tempCanvas.height * 0.8;
  const sx = tempCanvas.width / 2 - S / 2;
  const sy = tempCanvas.height / 2 - S / 2;
  
  finalCtx.drawImage(tempCanvas, sx, sy, S, S, 0, 0, faceSize, faceSize);
  
  // 카메라 촬영 시 이전 리스트 초기화
  game.userFaceBalls = [];
  game.userFaceImages = [];
  window.uploadQueue = [];
  
  apply3DMatteFilterToCapturedImage(finalCanvas, 'original');
});

if (dom.btnUploadInCamera && dom.cameraUploadInput) {
  dom.btnUploadInCamera.addEventListener('click', () => {
    game.isPickingImage = true;
    game.isPaused = true;
    game.pickerOpenedTime = Date.now();
    if (game.sounds.bgm) game.sounds.bgm.pause();
    if (window.audioCtx && typeof window.audioCtx.suspend === 'function') {
      window.audioCtx.suspend().catch(e => {});
    }
    if (typeof hideCharacter === 'function') {
      holes.forEach(hole => hideCharacter(hole, true));
    }

    // Flutter
    if (window.FlutterStressPop &&
        typeof window.FlutterStressPop.postMessage === 'function') {
      window.FlutterStressPop.postMessage(
        JSON.stringify({ action: 'openGallery' })
      );
      return;
    }

    // Android Native
    if (window.AndroidStressPop &&
        typeof window.AndroidStressPop.openNativeGallery === 'function') {
      window.AndroidStressPop.openNativeGallery();
      return;
    }

    // 일반 모바일 브라우저
    dom.cameraUploadInput.value = '';
    
    // 약간의 딜레이 추가
    setTimeout(() => {
      dom.cameraUploadInput.click();
    }, 100);
  });

  // 파일 선택 완료
  dom.cameraUploadInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files).slice(0, 6);
    if (files.length === 0) {
      game.isPickingImage = false;
      game.isPaused = false;
      if (game.bgmEnabled && game.sounds.bgm) game.sounds.bgm.play().catch(e=>{});
      return;
    }

    for (let i = 0; i < files.length; i++) {
      if (!files[i].type.startsWith('image/')) {
        alert(getTranslation('err_only_images'));
        game.isPickingImage = false;
        game.isPaused = false;
        if (game.bgmEnabled && game.sounds.bgm) game.sounds.bgm.play().catch(e=>{});
        return;
      }
    }

    game.userFaceBalls = [];
    game.userFaceImages = [];
    
    stopWebcamStream();
    closeModal(dom.modalCamera);
    
    window.uploadQueue = files;
    const firstFile = window.uploadQueue.shift();
    openCropperFromFile(firstFile);
  });
}

// [피드백 반영]: 고품질 3D 필터를 완전히 해제하고 사용자가 올린 원본 그림 그대로 똑같이 게임에 즉시 적용하도록 다이렉트 패치
function apply3DMatteFilterToCapturedImage(cropCanvas, faceStyle) {
  try {
    const processedBallDataURL = cropCanvas.toDataURL('image/png');
    
    const imgObj = new Image();
    imgObj.src = processedBallDataURL;
    
    game.userFaceBalls.push(processedBallDataURL);
    game.userFaceImages.push(imgObj);
    
    playSyntheticSound('level_up');
    triggerHaptic('event');
    
    if (window.uploadQueue && window.uploadQueue.length > 0) {
      const nextFile = window.uploadQueue.shift();
      setTimeout(() => {
        openCropperFromFile(nextFile);
      }, 300);
    } else {
      game.isPickingImage = false; // Reset picking image flag when complete!
      // 성공 모달 팝업 가동! (확인 누르면 즉시 플레이 돌입)
      openModal(dom.modalSuccess);
    }
    
  } catch (e) {
    console.error("3D 변환 오류: ", e);
    alert(getTranslation('err_image_processing'));
    game.isPickingImage = false;
  }
}

// [하이브리드 네이티브 갤러리 수신 콜백]:
// Flutter 나 Android 네이티브 앱 단에서 로컬 갤러리를 직접 실행하여 이미지를 골랐을 때,
// 해당 이미지 데이터를 Base64 DataURL 형태로 웹뷰 of 본 콜백 함수로 전송해 줍니다.
window.onNativeImagePicked = function(base64Data) {
  if (!base64Data) return;
  // 크로퍼 모달을 오픈하여 유저가 원형 가이드라인에 얼굴을 정렬할 수 있도록 안내!
  openCropper(base64Data);
};

// 포커스 복귀 시 유저가 파일 탐색기나 갤러리를 선택하지 않고 취소하고 나갔을 때 복구하는 안전 리스너 (사용자 터치 제스처 및 포커스 감지 시 복구)
const resumeOnReturn = () => {
  if (Date.now() - (game.pickerOpenedTime || 0) < 2000) {
    return;
  }
  if (document.hidden || document.visibilityState === 'hidden') {
    return;
  }
  const openModals = document.querySelectorAll('.modal-overlay.open');
  if (game.isPickingImage && openModals.length === 0 && dom.modalCamera && !dom.modalCamera.classList.contains('open')) {
    game.isPickingImage = false;
    game.isPaused = false;
    if (window.audioCtx && typeof window.audioCtx.resume === 'function') {
      window.audioCtx.resume().catch(e => {});
    }
    if (game.isPlaying && game.bgmEnabled && game.sounds.bgm) {
      game.sounds.bgm.play().catch(e => {});
    }
  }
};

window.addEventListener('focus', () => {
  setTimeout(resumeOnReturn, 200);
});
window.addEventListener('touchstart', resumeOnReturn, { passive: true });
window.addEventListener('mousedown', resumeOnReturn);
