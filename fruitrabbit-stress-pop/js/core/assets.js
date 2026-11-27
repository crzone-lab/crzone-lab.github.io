
// ==========================================================================
// 3. 이미지 리소스 배경 투명 클리닝 가동 (Chroma Keying)
// ==========================================================================

function cleanGameAssets() {
  // [CORS 보안 에러 및 로딩 성능 리팩토링]:
  // 프리미엄 PNG 애셋들은 이미 투명화가 완료되어 있으므로, 
  // 무거운 실시간 픽셀 루프 및 CORS 보안 에러(getImageData)를 피하기 위해 원본 경로를 안전하게 즉시 연동합니다!
  game.cleanedAssets.hammer = 'assets/hammer.png';
  
  if (game.activeTool === 'hammer') {
    dom.cursorImg.src = 'assets/hammer-01.png';
  }
  if (dom.btnHammerImg) dom.btnHammerImg.src = 'assets/hammer.png';
}

cleanGameAssets();

// ==========================================================================
// 3-0. 사용자 정의 디자인 동물 캐릭터 3컷 사전 로딩 및 자동 감지 (PNG Auto Detector)
// ==========================================================================
game.customAnimalImages = {};
function loadCustomAnimalImages() {
  const animals = ['ax', 'c', 'cat', 'd', 'f', 'h', 'l', 'm', 'n', 'sn', 't'];
  
  animals.forEach(type => {
    const states = ['normal', 'dizzy', 'x'];
    let loadedCount = 0;
    const tempImages = {};
    
    // 미리 캐싱 기본 구조 설정
    game.customAnimalImages[type] = {
      normal: null,
      dizzy: null,
      x: null,
      hasCustom: false
    };
    
    // 접미사 매핑 정의 (예: mole_normal.png 및 cat-1.png 형태 지원)
    const getSuffixes = (state) => {
      if (state === 'normal') return [`_${state}.png`, '-1.png'];
      if (state === 'dizzy') return [`_${state}.png`, '-2.png'];
      return [`_${state}.png`, '-3.png']; // x
    };
    
    states.forEach(state => {
      const suffixes = getSuffixes(state);
      let triedIndex = 0;
      
      const tryLoadImage = () => {
        if (triedIndex >= suffixes.length) return;
        
        const suffix = suffixes[triedIndex];
        const img = new Image();
        img.src = `assets/${type}${suffix}`;
        
        img.onload = () => {
          tempImages[state] = img;
          loadedCount++;
          if (loadedCount === states.length) {
            game.customAnimalImages[type] = {
              normal: tempImages['normal'],
              dizzy: tempImages['dizzy'],
              x: tempImages['x'],
              hasCustom: true
            };
            console.log(`[Stress Pop] 사용자 디자인 이미지 로드 완료: ${type}`);
          }
        };
        
        img.onerror = () => {
          triedIndex++;
          tryLoadImage();
        };
      };
      
      tryLoadImage();
    });
  });
}

loadCustomAnimalImages();

// ==========================================================================
// 3-1. 동적 화면 비율 최적 배율 계산 및 scale 트랜스폼 적용 (Viewport Scaling)
// ==========================================================================

function resizeGameViewport() {
  const frame = dom.deviceFrame;
  if (!frame) return;
  
  const W = window.innerWidth;
  const H = window.innerHeight;
  
  // [피드백 적용]: 핸드폰(너비 600px 이하 및 세로 모드)에서는 종횡비 왜곡(찌그러짐) 방지를 위해 균일(Uniform) 스케일링을 적용합니다!
  if (W <= 600 && H > W) {
    const scale = W / 450;
    const logicalHeight = H / scale; // Expand logical height to fill screen without letterboxing
    game.viewportScale = scale; // 망치 마우스 오프셋용 기준 스케일
    game.viewportScaleX = scale;
    game.viewportScaleY = scale;
    frame.style.width = '450px';
    frame.style.height = logicalHeight + 'px';
    frame.style.left = '50%';
    frame.style.top = '50%';
    frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
    frame.style.borderRadius = '0';
    frame.style.boxShadow = 'none';
  } else {
    // 450x880 고정 논리 해상도를 전체 화면 높이/너비 중 더 타이트한 비율에 맞춰 동적 scale 축소
    const scale = Math.min(W / 450, H / 880, 1.0);
    game.viewportScale = scale;
    game.viewportScaleX = scale;
    game.viewportScaleY = scale;
    
    frame.style.width = '450px';
    frame.style.height = '880px';
    frame.style.left = '50%';
    frame.style.top = '50%';
    frame.style.borderRadius = '40px';
    frame.style.boxShadow = '0 25px 60px -10px rgba(0, 0, 0, 0.8), 0 0 0 8px rgba(255, 255, 255, 0.08)';
    frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }
}

window.addEventListener('resize', resizeGameViewport);
resizeGameViewport();
