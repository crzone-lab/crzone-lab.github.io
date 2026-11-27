/* ==========================================================================
   fruitrabbit stress pop - Advanced 3D Art-Toy & Background Cleaner Engine
   ========================================================================== */

const FilterEngine = {
  
  /**
   * 1. 뿅망치/손 이미지의 격자무늬 및 흰색 배경을 실시간 감지하여 완벽히 투명하게 제거
   * @param {HTMLImageElement} img - 지울 원본 이미지 객체
   * @returns {Promise<string>} - 투명화 처리가 완료된 png DataURL
   */
  cleanImageBackground(img) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imgData.data;
      
      // 픽셀을 전수 조사하여 흰색 박스 또는 투명을 가장한 회색 격자 무늬(바둑판 체크) 제거
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        
        // 1. 완전 흰색 배경 및 미세 흰색 광선 투명화
        const isWhite = (r > 240 && g > 240 && b > 240);
        
        // 2. 투명 격자 배경 무늬로 흔히 쓰이는 밝은 회색 계열 바둑판 무늬 감지
        // 주로 rgb(200~204) 대역과 rgb(255) 대역의 바둑판 무늬
        const isGridGray = (Math.abs(r - g) < 3 && Math.abs(g - b) < 3 && r > 195 && r < 208);
        
        if (isWhite || isGridGray) {
          pixels[i + 3] = 0; // 알파 채널 0 (완전 투명화)
        }
      }
      
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    });
  },

  convertTo3DMatteBall(sourceImg, faceStyle = 'toy') {
    const size = 180; // 캐릭터 얼굴 해상도 규격
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    // [중요]: 배경 색상 검출을 위해 1단계 클리핑 없이 사각형 전체로 먼저 그림
    // [피드백 반영]: 원형 가이드를 r=88%로 대폭 확대함에 따라 0.88 배율 역산 적용
    const drawRadius = (size / 2) / 0.88;
    ctx.drawImage(sourceImg, size / 2 - drawRadius, size / 2 - drawRadius, drawRadius * 2, drawRadius * 2);
    
    const imgData = ctx.getImageData(0, 0, size, size);
    const pixels = imgData.data;

    const R_dome = size / 2;
    const cx = size / 2;
    const cy = size / 2;

    // [유저 요청 사항 반영]: '원본 사진' 선택 시 필터를 일절 적용하지 않고 완벽하게 깨끗한 원본 그대로 게임에 주입
    if (faceStyle === 'original') {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          const dx_dome = x - cx;
          const dy_dome = y - cy;
          const dist = Math.sqrt(dx_dome * dx_dome + dy_dome * dy_dome);
          
          // 원형 크롭 및 미세 소프트 페더링 적용
          if (dist > R_dome) {
            pixels[idx + 3] = 0;
          } else if (dist > R_dome * 0.95) {
            const alphaFactor = (R_dome - dist) / (R_dome * 0.05);
            pixels[idx + 3] = Math.round(pixels[idx + 3] * alphaFactor);
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return canvas.toDataURL('image/png');
    }
    
    // 1단계: 상단 좌/우 모서리 영역 샘플링하여 지배적인 배경 색상 검출
    let bgRSum = 0, bgGSum = 0, bgBSum = 0, bgCount = 0;
    const sampleSize = 20; // 20x20 모서리 영역
    
    // 좌상단 샘플링
    for (let y = 0; y < sampleSize; y++) {
      for (let x = 0; x < sampleSize; x++) {
        const idx = (y * size + x) * 4;
        bgRSum += pixels[idx];
        bgGSum += pixels[idx + 1];
        bgBSum += pixels[idx + 2];
        bgCount++;
      }
    }
    // 우상단 샘플링
    for (let y = 0; y < sampleSize; y++) {
      for (let x = size - sampleSize; x < size; x++) {
        const idx = (y * size + x) * 4;
        bgRSum += pixels[idx];
        bgGSum += pixels[idx + 1];
        bgBSum += pixels[idx + 2];
        bgCount++;
      }
    }
    
    const bgR = bgRSum / bgCount;
    const bgG = bgGSum / bgCount;
    const bgB = bgBSum / bgCount;

    // [고화질 캐리커처 뼈대 추출]: 원본 사진의 선명한 눈, 눈썹, 입술 윤곽선을 위한 흑백 휘도 맵 사전 계산
    const origLuminance = new Float32Array(size * size);
    for (let i = 0; i < pixels.length; i += 4) {
      origLuminance[i / 4] = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    }
    
    // 3x3 가벼운 잡음 제거 필터 (구조적 윤곽선은 고선명 유지)
    const sharpGrayscale = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (y === 0 || y === size - 1 || x === 0 || x === size - 1) {
          sharpGrayscale[y * size + x] = origLuminance[y * size + x];
          continue;
        }
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            sum += origLuminance[(y + ky) * size + (x + kx)];
          }
        }
        sharpGrayscale[y * size + x] = sum / 9;
      }
    }
    
    // 2단계: 양방향(Bilateral) 필터를 응용한 5x5 다회차 다차원 에지 보존 스무딩으로 사출 성형 플라스틱 질감 형성
    const smoothed = new Uint8ClampedArray(pixels.length);
    const tempIn = new Uint8ClampedArray(pixels);
    
    // 2회 스무딩 반복하여 질감을 완전히 고르게 펴줌 (플라스틱/점토 점착 재질 형성)
    for (let pass = 0; pass < 2; pass++) {
      const src = (pass === 0) ? tempIn : smoothed;
      const dest = (pass === 0) ? smoothed : tempIn;
      
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const idx = (y * size + x) * 4;
          
          if (src[idx + 3] === 0) {
            dest[idx] = src[idx];
            dest[idx + 1] = src[idx + 1];
            dest[idx + 2] = src[idx + 2];
            dest[idx + 3] = src[idx + 3];
            continue;
          }
          
          let rSum = 0, gSum = 0, bSum = 0, aSum = 0, count = 0;
          const kRad = 2; // 5x5 영역
          
          for (let ky = -kRad; ky <= kRad; ky++) {
            const ny = y + ky;
            if (ny < 0 || ny >= size) continue;
            
            for (let kx = -kRad; kx <= kRad; kx++) {
              const nx = x + kx;
              if (nx < 0 || nx >= size) continue;
              
              const nidx = (ny * size + nx) * 4;
              
              // 색상 차이 검사 (에지 보존)
              const rDiff = Math.abs(src[nidx] - src[idx]);
              const gDiff = Math.abs(src[nidx + 1] - src[idx + 1]);
              const bDiff = Math.abs(src[nidx + 2] - src[idx + 2]);
              
              // 캐리커처일 때는 조금 더 뭉툭하고 평평하게 밀도록 차이 임계치를 조절
              const diffThresh = (faceStyle === 'caricature') ? 75 : 65;
              if (rDiff + gDiff + bDiff < diffThresh) {
                rSum += src[nidx];
                gSum += src[nidx + 1];
                bSum += src[nidx + 2];
                aSum += src[nidx + 3];
                count++;
              }
            }
          }
          
          dest[idx] = count > 0 ? rSum / count : src[idx];
          dest[idx + 1] = count > 0 ? gSum / count : src[idx + 1];
          dest[idx + 2] = count > 0 ? bSum / count : src[idx + 2];
          dest[idx + 3] = count > 0 ? aSum / count : src[idx + 3];
        }
      }
    }
    
    // 2nd pass에서 dest가 tempIn이므로 tempIn이 최종 결과임.
    const finalSmoothed = tempIn; 
    
    // 3단계: 높이 맵(Heightmap) 생성을 위해 조도(Luminance) 맵 추출 및 가우시안 3x3 스무딩
    const heightMap = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        heightMap[y * size + x] = 0.299 * finalSmoothed[idx] + 0.587 * finalSmoothed[idx + 1] + 0.114 * finalSmoothed[idx + 2];
      }
    }
    
    // 높이 맵 블러링 (3x3 박스 필터)으로 계단 현상 완화
    const blurredHeight = new Float32Array(size * size);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            sum += heightMap[(y + ky) * size + (x + kx)];
          }
        }
        blurredHeight[y * size + x] = sum / 9;
      }
    }
    
    // 4단계: 픽셀별 범프 노멀 맵(Normal Map) 계산, 구형 돔 합성, 그리고 고광택 3D 셰이더 적용
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const idx = (y * size + x) * 4;
        
        // 4.1. 중심에서의 거리 계산
        const dx_dome = x - cx;
        const dy_dome = y - cy;
        const dist = Math.sqrt(dx_dome * dx_dome + dy_dome * dy_dome);
        
        // 4.2. 배경 자동 크로마키 투명화 (인물 마스크 영역 설정)
        // 얼굴 중앙부(55% 이내)는 치아, 흰자위 보호를 위해 무조건 보호
        if (dist > R_dome * 0.5) {
          const r = finalSmoothed[idx];
          const g = finalSmoothed[idx + 1];
          const b = finalSmoothed[idx + 2];
          
          const dR = r - bgR;
          const dG = g - bgG;
          const dB = b - bgB;
          const dColor = Math.sqrt(dR * dR + dG * dG + dB * dB);
          
          const isWhiteBG = (r > 230 && g > 230 && b > 230);
          
          if (dColor < 75 || isWhiteBG) {
            pixels[idx + 3] = 0; // 배경 제거
            continue;
          }
        }
        
        // 원외 영역 아웃라인 투명화 및 외곽 소프트 페더링
        if (dist > R_dome - 2) {
          pixels[idx + 3] = 0;
          continue;
        } else if (dist > R_dome * 0.8) {
          // 외곽부 소프트 페더
          const alphaFactor = (R_dome - dist) / (R_dome * 0.2);
          pixels[idx + 3] = Math.min(pixels[idx + 3], Math.round(255 * alphaFactor));
        }
        
        // 원본 및 부스팅 색감 연산
        let r = finalSmoothed[idx];
        let g = finalSmoothed[idx + 1];
        let b = finalSmoothed[idx + 2];
        
        // 공통: 비비드 팝 토이 색감 튜닝 (saturation 1.3배 부스팅)
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.max(0, Math.min(255, gray + (r - gray) * 1.3));
        g = Math.max(0, Math.min(255, gray + (g - gray) * 1.3));
        b = Math.max(0, Math.min(255, gray + (b - gray) * 1.3));
        
        if (faceStyle === 'caricature') {
          // ==========================================
          // 4-A. 업그레이드된 고선명 2D 캐리커처 필터 로직 (선명한 먹선 + 카툰 셀 셰이딩)
          // ==========================================
          
          // 1) sharpGrayscale(원본 기반 흑백 맵)에서 Sobel 윤곽선 추출 (눈, 코, 입 정밀 감지)
          const gx = (
            -1 * sharpGrayscale[(y-1)*size + (x-1)] + 1 * sharpGrayscale[(y-1)*size + (x+1)] +
            -2 * sharpGrayscale[y*size + (x-1)]     + 2 * sharpGrayscale[y*size + (x+1)] +
            -1 * sharpGrayscale[(y+1)*size + (x-1)] + 1 * sharpGrayscale[(y+1)*size + (x+1)]
          );
          const gy = (
            -1 * sharpGrayscale[(y-1)*size + (x-1)] - 2 * sharpGrayscale[(y-1)*size + x] - 1 * sharpGrayscale[(y-1)*size + (x+1)] +
             1 * sharpGrayscale[(y+1)*size + (x-1)] + 2 * sharpGrayscale[(y+1)*size + x] + 1 * sharpGrayscale[(y+1)*size + (x+1)]
          );
          
          const edgeVal = Math.sqrt(gx * gx + gy * gy);
          
          // 2) 카툰 셀 셰이딩 (4단계 디테일 분할로 명확하고 부드러운 만화톤 형성)
          // 2D 웹툰 질감을 극대화하기 위해 기존 6단계 대신 4단계로 면을 단조롭고 선명하게 나눕니다.
          const celSteps = 4;
          r = Math.floor(r / 256 * celSteps) * (255 / (celSteps - 1));
          g = Math.floor(g / 256 * celSteps) * (255 / (celSteps - 1));
          b = Math.floor(b / 256 * celSteps) * (255 / (celSteps - 1));

          // 추가: 색감 강렬도 1.45배 비비드 보정
          const celGray = 0.299 * r + 0.587 * g + 0.114 * b;
          r = Math.max(0, Math.min(255, celGray + (r - celGray) * 1.45));
          g = Math.max(0, Math.min(255, celGray + (g - celGray) * 1.45));
          b = Math.max(0, Math.min(255, celGray + (b - celGray) * 1.45));
          
          // 3) 선명한 검정 먹선 합성 (눈, 눈썹, 구도선 확보)
          // 엣지 강도가 28을 넘어갈 때부터 검정 잉크 펜으로 따낸 듯한 선을 결합
          const lineThreshold = 28;
          if (edgeVal > lineThreshold) {
            const lineFactor = Math.min(1.0, (edgeVal - lineThreshold) / 12);
            // 잉크 색깔은 아주 어두운 차콜 블랙(rgb 12, 12, 12)으로 부드럽게 믹싱하여 안티앨리어싱 확보
            pixels[idx] = Math.round(r * (1 - lineFactor) + 12 * lineFactor);
            pixels[idx + 1] = Math.round(g * (1 - lineFactor) + 12 * lineFactor);
            pixels[idx + 2] = Math.round(b * (1 - lineFactor) + 12 * lineFactor);
          } else {
            pixels[idx] = Math.round(r);
            pixels[idx + 1] = Math.round(g);
            pixels[idx + 2] = Math.round(b);
          }
          
        } else {
          // ==========================================
          // 4-B. 3D 고광택 아트토이 셰이더 (기존 구현)
          // ==========================================
          const dhdx = (blurredHeight[y * size + (x + 1)] - blurredHeight[y * size + (x - 1)]) / 2.0;
          const dhdy = (blurredHeight[(y + 1) * size + x] - blurredHeight[(y - 1) * size + x]) / 2.0;
          
          const bumpStrength = 0.065;
          let nx_bump = -bumpStrength * dhdx;
          let ny_bump = -bumpStrength * dhdy;
          let nz_bump = 1.0;
          
          const len_bump = Math.sqrt(nx_bump * nx_bump + ny_bump * ny_bump + nz_bump * nz_bump);
          nx_bump /= len_bump;
          ny_bump /= len_bump;
          nz_bump /= len_bump;
          
          const rx = dx_dome / R_dome;
          const ry = dy_dome / R_dome;
          let rz = 0;
          if (rx * rx + ry * ry < 1.0) {
            rz = Math.sqrt(1.0 - rx * rx - ry * ry);
          }
          
          let nx = rx * 0.42 + nx_bump * 0.58;
          let ny = ry * 0.42 + ny_bump * 0.58;
          let nz = rz * 0.42 + nz_bump * 0.58;
          
          const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
          nx /= len;
          ny /= len;
          nz /= len;
          
          const lx = -0.577;
          const ly = -0.577;
          const lz = 0.577;
          
          const dotNL = nx * lx + ny * ly + nz * lz;
          const diffuse = 0.45 + 0.55 * Math.max(0, dotNL);
          
          const hx = -0.325;
          const hy = -0.325;
          const hz = 0.888;
          
          const dotNH = nx * hx + ny * hy + nz * hz;
          const specPower1 = Math.pow(Math.max(0, dotNH), 14);
          const specPower2 = Math.pow(Math.max(0, dotNH), 55);
          
          let shadedR = r * diffuse + 255 * (0.16 * specPower1 + 0.4 * specPower2);
          let shadedG = g * diffuse + 255 * (0.16 * specPower1 + 0.4 * specPower2);
          let shadedB = b * diffuse + 255 * (0.16 * specPower1 + 0.4 * specPower2);
          
          pixels[idx] = Math.max(0, Math.min(255, Math.round(shadedR)));
          pixels[idx + 1] = Math.max(0, Math.min(255, Math.round(shadedG)));
          pixels[idx + 2] = Math.max(0, Math.min(255, Math.round(shadedB)));
        }
      }
    }
    
    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL('image/png');
  },

  /**
   * 3. 고품질 3D 벡터 무광 동물 '얼굴만' 그리기 (몸통 배제, 꽉 차게 80% 노출 최적화)
   */
  drawVector3DMatteCharacter(ctx, type, state, width, height) {
    // [피드백 반영]: 구멍 크기에 완전히 맞추되 귀가 잘리지 않도록 약간의 여유를 둔 0.85 비율 칩 설계
    const size = Math.min(width, height) * 0.85;
    const cx = width / 2;
    // 하단 구멍 테두리에 자연스럽게 매칭되도록 주입
    const cy = height - size / 2 + (size * 0.04);
    const r = size / 2 * 1.05;
    
    ctx.save();
    ctx.translate(cx, cy);
    
    // 바닥면 3D 섀도우
    const shadowGrad = ctx.createRadialGradient(0, r * 0.65, 5, 0, r * 0.65, r * 0.8);
    shadowGrad.addColorStop(0, 'rgba(8, 4, 18, 0.55)');
    shadowGrad.addColorStop(1, 'rgba(8, 4, 18, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.65, r * 0.7, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    let baseColor, bellyColor, accentColor;
    
    // 6종 동물들 몸통을 배제하고 '둥근 얼굴' 자체를 무광 피규어로 그리는 렌더러 분기
    switch (type) {
      case 'snake': // 뱀
        baseColor = '#4ade80'; bellyColor = '#fef08a'; accentColor = '#16a34a';
        this.renderSnakeFace(ctx, r, state, baseColor, bellyColor, accentColor);
        break;
      case 'fox': // 여우
        baseColor = '#fb923c'; bellyColor = '#fff7ed'; accentColor = '#ea580c';
        this.renderFoxFace(ctx, r, state, baseColor, bellyColor, accentColor);
        break;
      case 'croc': // 악어
        baseColor = '#34d399'; bellyColor = '#a7f3d0'; accentColor = '#059669';
        this.renderCrocodileFace(ctx, r, state, baseColor, bellyColor, accentColor);
        break;
      case 'wolf': // 늑대
        baseColor = '#94a3b8'; bellyColor = '#f1f5f9'; accentColor = '#475569';
        this.renderWolfFace(ctx, r, state, baseColor, bellyColor, accentColor);
        break;
      case 'boar': // 멧돼지
        baseColor = '#b45309'; bellyColor = '#fef08a'; accentColor = '#78350f';
        this.renderBoarFace(ctx, r, state, baseColor, bellyColor, accentColor);
        break;
      case 'event': // 이벤트 황금 토끼
        baseColor = '#fbbf24'; bellyColor = '#fffbeb'; accentColor = '#d97706';
        this.renderEventGoldRabbitFace(ctx, r, state, baseColor, bellyColor, accentColor);
        break;
      default: // 기본 두더지
        baseColor = '#a78bfa'; bellyColor = '#ede9fe'; accentColor = '#6d28d9';
        this.renderMoleFace(ctx, r, state, baseColor, bellyColor, accentColor);
    }
    
    ctx.restore();
  },

  // 무광 3D 소프트 셰이더 적용
  apply3DMatteVolume(ctx, cx, cy, R) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    
    // Diffuse 림 섀도우 (보송하고 입체감 넘치는 림 그림자)
    const darkGrad = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R);
    darkGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    darkGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0.18)');
    darkGrad.addColorStop(1, 'rgba(0, 0, 0, 0.58)');
    ctx.fillStyle = darkGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
    ctx.fill();
    
    // 무광 소프트 하이라이트
    const lightGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, 2, cx - R * 0.1, cy - R * 0.1, R * 0.95);
    lightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
    lightGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.08)');
    lightGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = lightGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  },

  isHitState(state) {
    return state === 'hit' || state === 'hit_x' || state === 'hit_dizzy';
  },

  // 눈 그리기 (X_X / 골뱅이)
  draw3DEyes(ctx, lx, ly, rx, ry, size, state) {
    ctx.save();
    
    if (state === 'hit' || state === 'hit_x') {
      ctx.lineWidth = size * 0.065;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1e1b4b';
      
      // 왼쪽 X 눈
      ctx.beginPath();
      ctx.moveTo(lx - size * 0.06, ly - size * 0.06); ctx.lineTo(lx + size * 0.06, ly + size * 0.06);
      ctx.moveTo(lx + size * 0.06, ly - size * 0.06); ctx.lineTo(lx - size * 0.06, ly + size * 0.06);
      ctx.stroke();
      
      // 오른쪽 X 눈
      ctx.beginPath();
      ctx.moveTo(rx - size * 0.06, ry - size * 0.06); ctx.lineTo(rx + size * 0.06, ry + size * 0.06);
      ctx.moveTo(rx + size * 0.06, ry - size * 0.06); ctx.lineTo(rx - size * 0.06, ry + size * 0.06);
      ctx.stroke();
      
    } else if (state === 'hit_dizzy') {
      ctx.lineWidth = size * 0.045;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#1e1b4b';
      
      // 왼쪽 골뱅이 눈 (수학적 아르키메데스 나선형)
      this.drawSpiralEye(ctx, lx, ly, size * 0.06);
      // 오른쪽 골뱅이 눈
      this.drawSpiralEye(ctx, rx, ry, size * 0.06);
      
    } else {
      // 똘망똘망한 눈 + 화이트 하이라이트
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(lx, ly, size * 0.09, 0, Math.PI * 2);
      ctx.arc(rx, ry, size * 0.09, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx - size * 0.025, ly - size * 0.025, size * 0.035, 0, Math.PI * 2);
      ctx.arc(rx - size * 0.025, ry - size * 0.025, size * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
  },

  // 수학적 아르키메데스 나선형(Archimedean Spiral) 골뱅이 눈 그리기
  drawSpiralEye(ctx, x, y, radius) {
    ctx.beginPath();
    for (let theta = 0; theta < Math.PI * 3.5; theta += 0.1) {
      const r = (theta / (Math.PI * 3.5)) * radius;
      const dx = r * Math.cos(theta);
      const dy = r * Math.sin(theta);
      if (theta === 0) ctx.moveTo(x + dx, y + dy);
      else ctx.lineTo(x + dx, y + dy);
    }
    ctx.stroke();
  },

  // 뱀 얼굴 (몸통 제거, 꽉 차는 얼굴)
  renderSnakeFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95; // 구멍에 가득 차는 거대한 얼굴 반경
    
    // 뱀 머리 볼
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 배/턱 부분 노란 배색
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(0, headRad * 0.55, headRad * 0.72, headRad * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 핑크 뺨터치
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.beginPath();
    ctx.arc(-headRad * 0.55, headRad * 0.15, headRad * 0.22, 0, Math.PI * 2);
    ctx.arc(headRad * 0.55, headRad * 0.15, headRad * 0.22, 0, Math.PI * 2);
    ctx.fill();
    
    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.35, -headRad * 0.15, headRad * 0.35, -headRad * 0.15, headRad * 2.2, state);
    
    // 입
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = headRad * 0.065;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (this.isHitState(state)) {
      // 삐죽 아픈 입과 혓바닥
      ctx.arc(0, headRad * 0.2, headRad * 0.28, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.moveTo(-headRad * 0.06, headRad * 0.3);
      ctx.lineTo(0, headRad * 0.55);
      ctx.lineTo(headRad * 0.06, headRad * 0.3);
      ctx.fill();
    } else {
      ctx.arc(0, headRad * 0.18, headRad * 0.35, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
  },

  // 여우 얼굴
  renderFoxFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95;
    
    // [귀 차단 해소 & 대폭 확대]: 밖으로 시원하게 뻗은 여우 귀
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.8, -headRad * 0.1);
    ctx.quadraticCurveTo(-headRad * 0.95, -headRad * 1.05, -headRad * 0.25, -headRad * 0.7);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(headRad * 0.8, -headRad * 0.1);
    ctx.quadraticCurveTo(headRad * 0.95, -headRad * 1.05, headRad * 0.25, -headRad * 0.7);
    ctx.closePath();
    ctx.fill();
    
    // 귀 속 솜털
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.7, -headRad * 0.2);
    ctx.quadraticCurveTo(-headRad * 0.82, -headRad * 0.92, -headRad * 0.32, -headRad * 0.62);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(headRad * 0.7, -headRad * 0.2);
    ctx.quadraticCurveTo(headRad * 0.82, -headRad * 0.92, headRad * 0.32, -headRad * 0.62);
    ctx.closePath();
    ctx.fill();
    
    // 여우 머리 볼
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 하단 뺨 볼륨 솜털
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(-headRad * 0.45, headRad * 0.35, headRad * 0.52, headRad * 0.38, -Math.PI / 6, 0, Math.PI * 2);
    ctx.ellipse(headRad * 0.45, headRad * 0.35, headRad * 0.52, headRad * 0.38, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    
    // 까만 주둥이 코칩
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, headRad * 0.22, headRad * 0.13, headRad * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 볼터치
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.beginPath();
    ctx.arc(-headRad * 0.5, headRad * 0.12, headRad * 0.2, 0, Math.PI * 2);
    ctx.arc(headRad * 0.5, headRad * 0.12, headRad * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.35, -headRad * 0.12, headRad * 0.35, -headRad * 0.12, headRad * 2.2, state);
    
    // 입
    ctx.strokeStyle = '#1e1b4b';
    ctx.lineWidth = headRad * 0.055;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (this.isHitState(state)) {
      ctx.moveTo(-headRad * 0.12, headRad * 0.38);
      ctx.quadraticCurveTo(0, headRad * 0.28, headRad * 0.12, headRad * 0.38);
    } else {
      ctx.moveTo(-headRad * 0.14, headRad * 0.34);
      ctx.quadraticCurveTo(0, headRad * 0.46, headRad * 0.14, headRad * 0.34);
    }
    ctx.stroke();
  },

  // 악어 얼굴
  renderCrocodileFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95;
    
    // 머리 뒤 뾰족 등껍질
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.45, -headRad * 0.72); ctx.lineTo(-headRad * 0.25, -headRad * 1.05); ctx.lineTo(-headRad * 0.05, -headRad * 0.72);
    ctx.moveTo(headRad * 0.05, -headRad * 0.72); ctx.lineTo(headRad * 0.25, -headRad * 1.05); ctx.lineTo(headRad * 0.45, -headRad * 0.72);
    ctx.fill();
    
    // 귀여운 악어 쫑긋 동글귀 (캔버스 내에서 온전히 나타나도록 설계)
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(-headRad * 0.42, -headRad * 0.55, headRad * 0.16, 0, Math.PI * 2);
    ctx.arc(headRad * 0.42, -headRad * 0.55, headRad * 0.16, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(-headRad * 0.42, -headRad * 0.55, headRad * 0.08, 0, Math.PI * 2);
    ctx.arc(headRad * 0.42, -headRad * 0.55, headRad * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // 머리 본체
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 거대한 납작 주둥이 (구멍에 꽉 차게)
    const snoutW = headRad * 0.85;
    const snoutH = headRad * 0.45;
    const snoutGrad = ctx.createRadialGradient(0, headRad * 0.38, 5, 0, headRad * 0.38, snoutW);
    snoutGrad.addColorStop(0, base);
    snoutGrad.addColorStop(1, accent);
    ctx.fillStyle = snoutGrad;
    ctx.beginPath();
    ctx.ellipse(0, headRad * 0.38, snoutW, snoutH, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 악어 흰 이빨
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-snoutW * 0.5, headRad * 0.38); ctx.lineTo(-snoutW * 0.4, headRad * 0.52); ctx.lineTo(-snoutW * 0.3, headRad * 0.38);
    ctx.moveTo(snoutW * 0.3, headRad * 0.38); ctx.lineTo(snoutW * 0.4, headRad * 0.52); ctx.lineTo(snoutW * 0.5, headRad * 0.38);
    ctx.fill();
    
    // 악어 콧구멍 2개
    ctx.fillStyle = '#115e59';
    ctx.beginPath();
    ctx.arc(-headRad * 0.12, headRad * 0.22, headRad * 0.05, 0, Math.PI * 2);
    ctx.arc(headRad * 0.12, headRad * 0.22, headRad * 0.05, 0, Math.PI * 2);
    ctx.fill();
    
    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.38, -headRad * 0.18, headRad * 0.38, -headRad * 0.18, headRad * 2.2, state);
  },

  // 늑대 얼굴
  renderWolfFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95;
    
    // [귀 차단 해소 & 대폭 확대]: 밖으로 쫑긋 솟구친 늑대 귀
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.75, -headRad * 0.1); 
    ctx.lineTo(-headRad * 0.65, -headRad * 1.0); 
    ctx.lineTo(-headRad * 0.2, -headRad * 0.5);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(headRad * 0.75, -headRad * 0.1); 
    ctx.lineTo(headRad * 0.65, -headRad * 1.0); 
    ctx.lineTo(headRad * 0.2, -headRad * 0.5);
    ctx.closePath();
    ctx.fill();
    
    // 귀 속
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.65, -headRad * 0.2); 
    ctx.lineTo(-headRad * 0.55, -headRad * 0.85); 
    ctx.lineTo(-headRad * 0.25, -headRad * 0.5);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(headRad * 0.65, -headRad * 0.2); 
    ctx.lineTo(headRad * 0.55, -headRad * 0.85); 
    ctx.lineTo(headRad * 0.25, -headRad * 0.5);
    ctx.closePath();
    ctx.fill();
    
    // 머리 본체
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 하얀 볼 뺨 털
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.ellipse(-headRad * 0.52, headRad * 0.28, headRad * 0.48, headRad * 0.32, -Math.PI / 8, 0, Math.PI * 2);
    ctx.ellipse(headRad * 0.52, headRad * 0.28, headRad * 0.48, headRad * 0.32, Math.PI / 8, 0, Math.PI * 2);
    ctx.fill();
    
    // 주둥이 칩
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(0, headRad * 0.32, headRad * 0.24, headRad * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 코칩
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(0, headRad * 0.24, headRad * 0.08, 0, Math.PI * 2);
    ctx.fill();
    
    // 송곳니 노출
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    if (this.isHitState(state)) {
      ctx.moveTo(-headRad * 0.1, headRad * 0.42); ctx.lineTo(-headRad * 0.04, headRad * 0.5); ctx.lineTo(0, headRad * 0.42);
    } else {
      ctx.moveTo(-headRad * 0.15, headRad * 0.34); ctx.lineTo(-headRad * 0.1, headRad * 0.44); ctx.lineTo(-headRad * 0.05, headRad * 0.34);
      ctx.moveTo(headRad * 0.05, headRad * 0.34); ctx.lineTo(headRad * 0.1, headRad * 0.44); ctx.lineTo(headRad * 0.15, headRad * 0.34);
    }
    ctx.fill();
    
    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.35, -headRad * 0.12, headRad * 0.35, -headRad * 0.12, headRad * 2.2, state);
  },

  // 멧돼지 얼굴
  renderBoarFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95;
    
    // [귀 차단 해소 & 대폭 확대]: 쫑긋 솟은 귀
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(-headRad * 0.7, -headRad * 0.7, headRad * 0.25, headRad * 0.35, -Math.PI / 6, 0, Math.PI * 2);
    ctx.ellipse(headRad * 0.7, -headRad * 0.7, headRad * 0.25, headRad * 0.35, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    
    // 귀 속
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.ellipse(-headRad * 0.7, -headRad * 0.7, headRad * 0.12, headRad * 0.2, -Math.PI / 6, 0, Math.PI * 2);
    ctx.ellipse(headRad * 0.7, -headRad * 0.7, headRad * 0.12, headRad * 0.2, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    
    // 머리 본체
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 거대 멧돼지 콧구멍 주둥이 (무광)
    const snoutRad = headRad * 0.32;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, headRad * 0.3, snoutRad * 1.25, snoutRad, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 콧구멍 타원
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.arc(-headRad * 0.12, headRad * 0.3, headRad * 0.06, 0, Math.PI * 2);
    ctx.arc(headRad * 0.12, headRad * 0.3, headRad * 0.06, 0, Math.PI * 2);
    ctx.fill();
    
    // 멋진 3D 무광 화이트 상아 돌출
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.3, headRad * 0.35);
    ctx.quadraticCurveTo(-headRad * 0.52, headRad * 0.25, -headRad * 0.46, headRad * 0.05);
    ctx.quadraticCurveTo(-headRad * 0.38, headRad * 0.2, -headRad * 0.22, headRad * 0.35);
    
    ctx.moveTo(headRad * 0.3, headRad * 0.35);
    ctx.quadraticCurveTo(headRad * 0.52, headRad * 0.25, headRad * 0.46, headRad * 0.05);
    ctx.quadraticCurveTo(headRad * 0.38, headRad * 0.2, headRad * 0.22, headRad * 0.35);
    ctx.closePath();
    ctx.fill();
    
    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.35, -headRad * 0.12, headRad * 0.35, -headRad * 0.12, headRad * 2.2, state);
  },

  // 이벤트 골드 토끼 얼굴
  renderEventGoldRabbitFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95;
    
    // [귀 차단 해소 & 대폭 확대]: 풍성하고 거대한 토끼 귀
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.ellipse(-headRad * 0.35, -headRad * 0.9, headRad * 0.22, headRad * 0.65, -Math.PI / 18, 0, Math.PI * 2);
    ctx.ellipse(headRad * 0.35, -headRad * 0.9, headRad * 0.22, headRad * 0.65, Math.PI / 18, 0, Math.PI * 2);
    ctx.fill();
    
    // 귀 안쪽 노랑배색
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(-headRad * 0.35, -headRad * 0.9, headRad * 0.11, headRad * 0.5, -Math.PI / 18, 0, Math.PI * 2);
    ctx.ellipse(headRad * 0.35, -headRad * 0.9, headRad * 0.11, headRad * 0.5, Math.PI / 18, 0, Math.PI * 2);
    ctx.fill();
    
    // 머리 본체
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(0.82, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 뺨터치
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(-headRad * 0.48, headRad * 0.1, headRad * 0.2, 0, Math.PI * 2);
    ctx.arc(headRad * 0.48, headRad * 0.1, headRad * 0.2, 0, Math.PI * 2);
    ctx.fill();
    
    // 입 X
    ctx.strokeStyle = accent;
    ctx.lineWidth = headRad * 0.07;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-headRad * 0.08, headRad * 0.3); ctx.lineTo(headRad * 0.08, headRad * 0.38);
    ctx.moveTo(headRad * 0.08, headRad * 0.3); ctx.lineTo(-headRad * 0.08, headRad * 0.38);
    ctx.stroke();
    
    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.35, -headRad * 0.12, headRad * 0.35, -headRad * 0.12, headRad * 2.2, state);
  },

  // 두더지 얼굴
  renderMoleFace(ctx, R, state, base, belly, accent) {
    const headRad = R * 0.95;
    
    // [귀 차단 해소 & 대폭 확대]: 밖으로 쫑긋 튀어나온 동글동글한 귀
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(-headRad * 0.75, -headRad * 0.75, headRad * 0.35, 0, Math.PI * 2);
    ctx.arc(headRad * 0.75, -headRad * 0.75, headRad * 0.35, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = belly;
    ctx.beginPath();
    ctx.arc(-headRad * 0.75, -headRad * 0.75, headRad * 0.18, 0, Math.PI * 2);
    ctx.arc(headRad * 0.75, -headRad * 0.75, headRad * 0.18, 0, Math.PI * 2);
    ctx.fill();
    
    // 머리 본체
    const headGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, headRad);
    headGrad.addColorStop(0, base);
    headGrad.addColorStop(1, accent);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, 0, headRad, 0, Math.PI * 2);
    ctx.fill();
    this.apply3DMatteVolume(ctx, 0, 0, headRad);
    
    // 둥글고 거대한 핑크 코칩
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(0, headRad * 0.22, headRad * 0.24, headRad * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // 눈과 표정
    this.draw3DEyes(ctx, -headRad * 0.35, -headRad * 0.12, headRad * 0.35, -headRad * 0.12, headRad * 2.2, state);
  },

  // 유저 얼굴 아트토이형 피규어 드로잉 (사용자 요청으로 투명공 입체 효과 및 그림자 100% 완전 배제)
  drawUserFaceArtToy(ctx, imgSource, state, width, height) {
    const size = Math.min(width, height) * 1.05;
    const cx = width / 2;
    const cy = height - size / 2 + (size * 0.04);
    const r = size / 2 * 1.05;
    
    ctx.save();
    ctx.translate(cx, cy);
    
    // [피드백 적용]: 3D 입체 투명공 효과를 유발하던 하단 3D 그림자(shadowGrad) 및 그림자 드로잉 일절 삭제!

    // 2단계: 유저 얼굴 이미지 그리기 (그림넣기 원형 가이드와 100% 동일한 완벽한 원형으로 플랫 크롭 렌더링!)
    ctx.save();
    ctx.beginPath();
    // [피드백 반영]: 게임 내 얼굴 노출도를 높여 시원스러운 만족감을 제공하기 위해 반경 배율을 0.92에서 1.08로 전격 확대!
    const headRadius = r * 1.08; // 17.4% 얼굴 시각 반경 확대 적용
    ctx.arc(0, 0, headRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    
    let drawn = false;
    if (imgSource) {
      if (imgSource instanceof HTMLImageElement) {
        if (imgSource.complete && imgSource.naturalWidth > 0) {
          ctx.drawImage(imgSource, -headRadius, -headRadius, headRadius * 2, headRadius * 2);
          drawn = true;
        }
      } else if (typeof imgSource === 'string') {
        const tempImg = new Image();
        tempImg.src = imgSource;
        if (tempImg.complete && tempImg.naturalWidth > 0) {
          ctx.drawImage(tempImg, -headRadius, -headRadius, headRadius * 2, headRadius * 2);
          drawn = true;
        }
      }
    }
    
    // 만약 로딩이 아직 덜 되었거나 이미지가 깨진 경우, 세련된 플랫 그라데이션으로 대체 폴백
    if (!drawn) {
      ctx.fillStyle = '#a78bfa'; // 안전하고 완전 호환되는 고대비 보랏빛 단색 폴백 컬러로 수정
      ctx.fillRect(-headRadius, -headRadius, headRadius * 2, headRadius * 2);
    }
    ctx.restore();

    // 3단계: 무광 아트토이 3D 입체 림 하이라이트/새딩 효과 적용 (사용자 요청으로 투명공 하이라이트 효과 완전 미적용)
    
    // 4단계: 타격 상태 데코레이션 표정 오버레이 (X_X 눈 - 인물을 가리지 않는 깔끔한 유머 오버레이)
    if (this.isHitState(state)) {
      this.draw3DEyes(ctx, -r * 0.35, -r * 0.12, r * 0.35, -r * 0.12, r * 2.2, state);
    }
    
    // [피드백 적용]: 입체감을 주던 3.5px 두꺼운 블랙 테두리선(stroke) 드로잉 완전 삭제!
    
    ctx.restore();
  },

  // [피드백 반영]: 크롭퍼 모달 내에서 3D 아트토이 / 웹툰 캐리커처 버튼 선택 시 화면에서 필터링된 이미지를 0ms 딜레이로 실시간 보기 구현
  applyRectFilter(sourceImg, faceStyle) {
    if (faceStyle === 'original') {
      return sourceImg;
    }
    
    // 모바일 렌더링 부하 최소화를 위해 캔버스 최대 300px 크기로 다운샘플링하여 실시간 처리 확보
    const sizeMax = 300;
    const w = sourceImg.naturalWidth || sourceImg.width || 300;
    const h = sourceImg.naturalHeight || sourceImg.height || 225;
    
    const scale = Math.min(sizeMax / w, sizeMax / h, 1.0);
    const canvasW = Math.round(w * scale);
    const canvasH = Math.round(h * scale);
    
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(sourceImg, 0, 0, canvasW, canvasH);
    
    const imgData = ctx.getImageData(0, 0, canvasW, canvasH);
    const pixels = imgData.data;
    
    // 지배적인 배경 색상 검출
    let bgRSum = 0, bgGSum = 0, bgBSum = 0, bgCount = 0;
    const sampleSize = Math.min(15, canvasW, canvasH);
    for (let y = 0; y < sampleSize; y++) {
      for (let x = 0; x < sampleSize; x++) {
        const idx = (y * canvasW + x) * 4;
        bgRSum += pixels[idx];
        bgGSum += pixels[idx + 1];
        bgBSum += pixels[idx + 2];
        bgCount++;
      }
    }
    const bgR = bgRSum / bgCount;
    const bgG = bgGSum / bgCount;
    const bgB = bgBSum / bgCount;
    
    // 2단계: 양방향(Bilateral) 필터 스무딩
    const smoothed = new Uint8ClampedArray(pixels.length);
    const tempIn = new Uint8ClampedArray(pixels);
    for (let pass = 0; pass < 2; pass++) {
      const src = (pass === 0) ? tempIn : smoothed;
      const dest = (pass === 0) ? smoothed : tempIn;
      
      for (let y = 0; y < canvasH; y++) {
        for (let x = 0; x < canvasW; x++) {
          const idx = (y * canvasW + x) * 4;
          let rSum = 0, gSum = 0, bSum = 0, aSum = 0, count = 0;
          const kRad = 2;
          
          for (let ky = -kRad; ky <= kRad; ky++) {
            const ny = y + ky;
            if (ny < 0 || ny >= canvasH) continue;
            for (let kx = -kRad; kx <= kRad; kx++) {
              const nx = x + kx;
              if (nx < 0 || nx >= canvasW) continue;
              
              const nidx = (ny * canvasW + nx) * 4;
              const rDiff = Math.abs(src[nidx] - src[idx]);
              const gDiff = Math.abs(src[nidx + 1] - src[idx + 1]);
              const bDiff = Math.abs(src[nidx + 2] - src[idx + 2]);
              
              const diffThresh = (faceStyle === 'caricature') ? 75 : 65;
              if (rDiff + gDiff + bDiff < diffThresh) {
                rSum += src[nidx];
                gSum += src[nidx + 1];
                bSum += src[nidx + 2];
                aSum += src[nidx + 3];
                count++;
              }
            }
          }
          dest[idx] = count > 0 ? rSum / count : src[idx];
          dest[idx + 1] = count > 0 ? gSum / count : src[idx + 1];
          dest[idx + 2] = count > 0 ? bSum / count : src[idx + 2];
          dest[idx + 3] = count > 0 ? aSum / count : src[idx + 3];
        }
      }
    }
    const finalSmoothed = tempIn;
    
    // 캐리커처용 sharpGrayscale 사전 빌드
    const origLuminance = new Float32Array(canvasW * canvasH);
    for (let i = 0; i < pixels.length; i += 4) {
      origLuminance[i / 4] = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    }
    
    const sharpGrayscale = new Float32Array(canvasW * canvasH);
    for (let y = 0; y < canvasH; y++) {
      for (let x = 0; x < canvasW; x++) {
        if (y === 0 || y === canvasH - 1 || x === 0 || x === canvasW - 1) {
          sharpGrayscale[y * canvasW + x] = origLuminance[y * canvasW + x];
          continue;
        }
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            sum += origLuminance[(y + ky) * canvasW + (x + kx)];
          }
        }
        sharpGrayscale[y * canvasW + x] = sum / 9;
      }
    }
    
    for (let y = 1; y < canvasH - 1; y++) {
      for (let x = 1; x < canvasW - 1; x++) {
        const idx = (y * canvasW + x) * 4;
        
        let r = finalSmoothed[idx];
        let g = finalSmoothed[idx + 1];
        let b = finalSmoothed[idx + 2];
        
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.max(0, Math.min(255, gray + (r - gray) * 1.3));
        g = Math.max(0, Math.min(255, gray + (g - gray) * 1.3));
        b = Math.max(0, Math.min(255, gray + (b - gray) * 1.3));
        
        if (faceStyle === 'caricature') {
          const gx = (
            -1 * sharpGrayscale[(y-1)*canvasW + (x-1)] + 1 * sharpGrayscale[(y-1)*canvasW + (x+1)] +
            -2 * sharpGrayscale[y*canvasW + (x-1)]     + 2 * sharpGrayscale[y*canvasW + (x+1)] +
            -1 * sharpGrayscale[(y+1)*canvasW + (x-1)] + 1 * sharpGrayscale[(y+1)*canvasW + (x+1)]
          );
          const gy = (
            -1 * sharpGrayscale[(y-1)*canvasW + (x-1)] - 2 * sharpGrayscale[(y-1)*canvasW + x] - 1 * sharpGrayscale[(y-1)*canvasW + (x+1)] +
             1 * sharpGrayscale[(y+1)*canvasW + (x-1)] + 2 * sharpGrayscale[(y+1)*canvasW + x] + 1 * sharpGrayscale[(y+1)*canvasW + (x+1)]
          );
          const edgeVal = Math.sqrt(gx * gx + gy * gy);
          
          const celSteps = 4;
          r = Math.floor(r / 256 * celSteps) * (255 / (celSteps - 1));
          g = Math.floor(g / 256 * celSteps) * (255 / (celSteps - 1));
          b = Math.floor(b / 256 * celSteps) * (255 / (celSteps - 1));
          
          const celGray = 0.299 * r + 0.587 * g + 0.114 * b;
          r = Math.max(0, Math.min(255, celGray + (r - celGray) * 1.45));
          g = Math.max(0, Math.min(255, celGray + (g - celGray) * 1.45));
          b = Math.max(0, Math.min(255, celGray + (b - celGray) * 1.45));
          
          const lineThreshold = 28;
          if (edgeVal > lineThreshold) {
            const lineFactor = Math.min(1.0, (edgeVal - lineThreshold) / 12);
            pixels[idx] = Math.round(r * (1 - lineFactor) + 12 * lineFactor);
            pixels[idx + 1] = Math.round(g * (1 - lineFactor) + 12 * lineFactor);
            pixels[idx + 2] = Math.round(b * (1 - lineFactor) + 12 * lineFactor);
          } else {
            pixels[idx] = Math.round(r);
            pixels[idx + 1] = Math.round(g);
            pixels[idx + 2] = Math.round(b);
          }
        } else {
          // 'toy' 스타일 (3D 입체 필터 느낌만 간단히 질감 매핑)
          pixels[idx] = Math.round(r);
          pixels[idx + 1] = Math.round(g);
          pixels[idx + 2] = Math.round(b);
        }
      }
    }
    
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  },

  /**
   * 4. 과일토끼 스티커 카드 3D 무광 벡터 드로잉 엔진 (폴백용 초고화질 카드 자동 생성기)
   */
  drawFruitRabbitSticker(ctx, stageNum, width, height) {
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) * 0.38;
    
    ctx.save();
    
    // 1단계: 입체 카드 테두리 및 광원 효과 그리기 (Topaz/Amethyst 그라데이션)
    const cardGrad = ctx.createLinearGradient(0, 0, width, height);
    const colors = [
      ["#fecaca", "#ef4444", "#991b1b"], // Strawberry Red
      ["#e9d5ff", "#8b5cf6", "#4c1d95"], // Grape Purple
      ["#ffedd5", "#f97316", "#9a3412"], // Orange Orange
      ["#d1fae5", "#10b981", "#065f46"], // Watermelon Green
      ["#fce7f3", "#ec4899", "#9d174d"], // Peach Pink
      ["#fef9c3", "#eab308", "#854d0e"]  // Melon Gold
    ];
    
    const themeColors = colors[stageNum - 1] || colors[5];
    
    cardGrad.addColorStop(0, themeColors[0]);
    cardGrad.addColorStop(0.5, themeColors[1]);
    cardGrad.addColorStop(1, themeColors[2]);
    
    // 카드 둥근 원형 배경
    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // 안쪽 은은한 섀도우 링
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.stroke();
    
    // 2단계: 과일토끼 본체 그리기 (동축 축소 렌더러 적용)
    ctx.translate(cx, cy + (r * 0.1));
    const rabbitSize = r * 0.9;
    
    let baseC = themeColors[1];
    let bellyC = '#ffffff';
    let accentC = themeColors[2];
    
    this.renderEventGoldRabbitFace(ctx, rabbitSize, 'normal', baseC, bellyC, accentC);
    
    // 복숭아/딸기 등 고유 과일 데코레이션 추가
    ctx.translate(0, -rabbitSize * 0.45);
    ctx.fillStyle = accentC;
    ctx.beginPath();
    if (stageNum === 1) {
      // 딸기 잎사귀
      ctx.arc(-5, -5, 4, 0, Math.PI * 2);
      ctx.arc(5, -5, 4, 0, Math.PI * 2);
      ctx.arc(0, -9, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageNum === 2) {
      // 포도송이 알맹이
      ctx.arc(-6, -6, 3, 0, Math.PI * 2);
      ctx.arc(0, -6, 3, 0, Math.PI * 2);
      ctx.arc(6, -6, 3, 0, Math.PI * 2);
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.arc(3, -3, 3, 0, Math.PI * 2);
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageNum === 3) {
      // 오렌지 이파리
      ctx.ellipse(0, -5, 6, 3, Math.PI/4, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageNum === 4) {
      // 수박 줄무늬 데코
      ctx.strokeStyle = '#022c22';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-10, -5); ctx.quadraticCurveTo(-5, -2, -10, 2);
      ctx.moveTo(10, -5); ctx.quadraticCurveTo(5, -2, 10, 2);
      ctx.stroke();
    } else if (stageNum === 6) {
      // 황금 왕관 (멜론토끼)
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(-12, -12);
      ctx.lineTo(-4, -6);
      ctx.lineTo(0, -15);
      ctx.lineTo(4, -6);
      ctx.lineTo(12, -12);
      ctx.lineTo(8, -2);
      ctx.closePath();
      ctx.fill();
    }
    
    ctx.restore();
  }
};
