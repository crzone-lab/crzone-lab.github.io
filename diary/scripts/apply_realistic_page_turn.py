import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update CSS
old_css = '''    /* ========================================================
       초고속 60fps/120fps 부드러운 GPU 가속 종이 책장 넘김 애니메이션
       - filter: drop-shadow 완전 제거 (데스크톱/아이패드 멈칫거림/렉 원천 차단)
       - translate3d 및 will-change 기반 하드웨어 가속
       - 자연스럽고 매끄러운 곡선: cubic-bezier(0.25, 1, 0.5, 1)
       ======================================================== */
    .page-flip-stage {
      perspective: 2000px;
      perspective-origin: center center;
      transform-style: preserve-3d;
      will-change: transform;
    }

    .flip-sheet-forward {
      position: absolute;
      top: 0;
      right: 0;
      width: 50%;
      height: 100%;
      transform-origin: left center;
      transform-style: preserve-3d;
      animation: smoothFlipForward 0.35s cubic-bezier(0.25, 1, 0.5, 1) forwards;
      z-index: 45;
      pointer-events: none;
      will-change: transform, opacity;
      backface-visibility: hidden;
    }

    .flip-sheet-backward {
      position: absolute;
      top: 0;
      left: 0;
      width: 50%;
      height: 100%;
      transform-origin: right center;
      transform-style: preserve-3d;
      animation: smoothFlipBackward 0.35s cubic-bezier(0.25, 1, 0.5, 1) forwards;
      z-index: 45;
      pointer-events: none;
      will-change: transform, opacity;
      backface-visibility: hidden;
    }

    @keyframes smoothFlipForward {
      0% {
        transform: translate3d(0, 0, 0) rotateY(0deg);
        box-shadow: -4px 0 12px rgba(0, 0, 0, 0.12);
        opacity: 1;
      }
      50% {
        box-shadow: -14px 0 20px rgba(0, 0, 0, 0.22);
      }
      100% {
        transform: translate3d(0, 0, 0) rotateY(-180deg);
        box-shadow: 0 0 0 rgba(0, 0, 0, 0);
        opacity: 0;
      }
    }

    @keyframes smoothFlipBackward {
      0% {
        transform: translate3d(0, 0, 0) rotateY(-180deg);
        box-shadow: 14px 0 20px rgba(0, 0, 0, 0.22);
        opacity: 0;
      }
      50% {
        box-shadow: 4px 0 12px rgba(0, 0, 0, 0.12);
      }
      100% {
        transform: translate3d(0, 0, 0) rotateY(0deg);
        box-shadow: 0 0 0 rgba(0, 0, 0, 0);
        opacity: 1;
      }
    }

    .flip-curl-sheen {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        to right,
        rgba(0, 0, 0, 0.25) 0%,
        rgba(255, 255, 255, 0.5) 35%,
        rgba(255, 255, 255, 0.85) 50%,
        rgba(0, 0, 0, 0.2) 75%,
        rgba(0, 0, 0, 0.02) 100%
      );
      mix-blend-mode: overlay;
      pointer-events: none;
    }'''

new_css = '''    /* ========================================================
       실제 책 종이 넘김 3D 애니메이션 (Real Book Page Turn - 0.85s 천천히)
       - 양면 3D 180도 회전 (앞면 -> 뒷면으로 자연스럽게 넘어감)
       - 실제 종이 곡면 휨 (skewY & 3D curl 효과)
       - 실시간으로 이동하는 부드러운 종이 반사광과 깊은 그림자
       ======================================================== */
    .page-flip-stage {
      perspective: 2500px;
      perspective-origin: center center;
      transform-style: preserve-3d;
      will-change: transform;
    }

    .flip-sheet-forward {
      position: absolute;
      top: 0;
      right: 0;
      width: 100%;
      height: 100%;
      transform-origin: left center;
      transform-style: preserve-3d;
      animation: realBookFlipForward 0.85s cubic-bezier(0.33, 1, 0.68, 1) forwards;
      z-index: 45;
      pointer-events: none;
      will-change: transform;
    }
    @media (min-width: 768px) {
      .flip-sheet-forward {
        width: 50%;
      }
    }

    .flip-sheet-backward {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      transform-origin: right center;
      transform-style: preserve-3d;
      animation: realBookFlipBackward 0.85s cubic-bezier(0.33, 1, 0.68, 1) forwards;
      z-index: 45;
      pointer-events: none;
      will-change: transform;
    }
    @media (min-width: 768px) {
      .flip-sheet-backward {
        width: 50%;
      }
    }

    /* 앞면 (0도) */
    .flip-face-front {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      transform: rotateY(0deg);
      z-index: 2;
    }

    /* 뒷면 (180도) */
    .flip-face-back {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      transform: rotateY(180deg);
      z-index: 1;
    }

    /* 오른쪽에서 왼쪽으로 실제 책장 넘기기 (Forward) */
    @keyframes realBookFlipForward {
      0% {
        transform: translate3d(0, 0, 0) rotateY(0deg) skewY(0deg);
        filter: drop-shadow(-2px 0 6px rgba(0, 0, 0, 0.1));
      }
      25% {
        transform: translate3d(0, -6px, 12px) rotateY(-40deg) skewY(-3deg);
        filter: drop-shadow(-10px 8px 18px rgba(0, 0, 0, 0.25));
      }
      50% {
        transform: translate3d(0, -10px, 24px) rotateY(-90deg) skewY(0deg);
        filter: drop-shadow(-20px 14px 28px rgba(0, 0, 0, 0.3));
      }
      75% {
        transform: translate3d(0, -4px, 12px) rotateY(-140deg) skewY(2.5deg);
        filter: drop-shadow(10px 8px 18px rgba(0, 0, 0, 0.22));
      }
      100% {
        transform: translate3d(0, 0, 0) rotateY(-180deg) skewY(0deg);
        filter: drop-shadow(2px 0 6px rgba(0, 0, 0, 0.08));
      }
    }

    /* 왼쪽에서 오른쪽으로 실제 책장 넘기기 (Backward) */
    @keyframes realBookFlipBackward {
      0% {
        transform: translate3d(0, 0, 0) rotateY(0deg) skewY(0deg);
        filter: drop-shadow(2px 0 6px rgba(0, 0, 0, 0.1));
      }
      25% {
        transform: translate3d(0, -6px, 12px) rotateY(40deg) skewY(3deg);
        filter: drop-shadow(10px 8px 18px rgba(0, 0, 0, 0.25));
      }
      50% {
        transform: translate3d(0, -10px, 24px) rotateY(90deg) skewY(0deg);
        filter: drop-shadow(20px 14px 28px rgba(0, 0, 0, 0.3));
      }
      75% {
        transform: translate3d(0, -4px, 12px) rotateY(140deg) skewY(-2.5deg);
        filter: drop-shadow(-10px 8px 18px rgba(0, 0, 0, 0.22));
      }
      100% {
        transform: translate3d(0, 0, 0) rotateY(180deg) skewY(0deg);
        filter: drop-shadow(-2px 0 6px rgba(0, 0, 0, 0.08));
      }
    }

    /* 책장 넘길 때 종이 곡면에 번지는 실시간 빛 반사 및 그림자 (Sheen & Shadow) */
    .flip-curl-sheen-front {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        105deg,
        rgba(0, 0, 0, 0.18) 0%,
        rgba(255, 255, 255, 0) 30%,
        rgba(255, 255, 255, 0.7) 60%,
        rgba(0, 0, 0, 0.15) 100%
      );
      mix-blend-mode: overlay;
      pointer-events: none;
      animation: sheenSweepFront 0.85s ease-in-out forwards;
    }

    .flip-curl-sheen-back {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        -105deg,
        rgba(0, 0, 0, 0.18) 0%,
        rgba(255, 255, 255, 0) 30%,
        rgba(255, 255, 255, 0.7) 60%,
        rgba(0, 0, 0, 0.15) 100%
      );
      mix-blend-mode: overlay;
      pointer-events: none;
      animation: sheenSweepBack 0.85s ease-in-out forwards;
    }

    @keyframes sheenSweepFront {
      0% { opacity: 0.2; }
      50% { opacity: 0.8; }
      100% { opacity: 0; }
    }

    @keyframes sheenSweepBack {
      0% { opacity: 0; }
      50% { opacity: 0.8; }
      100% { opacity: 0.2; }
    }

    /* 책 넘김 시 바닥면에 비치는 움직이는 부드러운 그림자 */
    .flip-ground-shadow-next {
      animation: groundShadowNext 0.85s cubic-bezier(0.33, 1, 0.68, 1) forwards;
    }
    .flip-ground-shadow-prev {
      animation: groundShadowPrev 0.85s cubic-bezier(0.33, 1, 0.68, 1) forwards;
    }

    @keyframes groundShadowNext {
      0% { background: rgba(0,0,0,0); }
      50% { background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 70%); }
      100% { background: rgba(0,0,0,0); }
    }

    @keyframes groundShadowPrev {
      0% { background: rgba(0,0,0,0); }
      50% { background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 70%); }
      100% { background: rgba(0,0,0,0); }
    }'''

content = content.replace(old_css, new_css)
print("CSS replaced!")

# 2. Update SoundEngine.playPageTurn in index.html
old_sound = '''      playPageTurn() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.16;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1000, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.16);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
      },'''

new_sound = '''      playPageTurn() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const dur = 0.75; // 천천히 넘어가는 리얼 종이 넘김 ASMR
        const bufferSize = Math.floor(this.ctx.sampleRate * dur);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          const t = i / this.ctx.sampleRate;
          const env = Math.sin(Math.PI * (t / dur)) * Math.exp(-t * 1.6);
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(400, now + dur);
        filter.Q.setValueAtTime(1.8, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.005, now + dur);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
      },'''

content = content.replace(old_sound, new_sound)
print("SoundEngine updated!")

# 3. Update goToPrevDate & goToNextDate timings
old_nav = '''      // 하루 전 날짜 페이지로 이동 (어제) + 부드러운 60fps 종이 넘김
      const goToPrevDate = () => {
        if (flippingState) return;
        try {
          SoundEngine.playPageTurn();
          try { Haptics.trigger('light'); } catch(e) {}
          const curDate = (diaryEntry && diaryEntry.date) || getTodayDateStr();
          const target = getAdjacentDateStr(curDate, -1);
          setFlippingState({ dir: 'prev', fromDate: curDate, toDate: target });

          // 150ms 90도 회전 시점에 부드럽게 교체
          setTimeout(() => {
            loadDateEntry(target);
          }, 150);

          setTimeout(() => {
            setFlippingState(null);
          }, 350);
        } catch (e) {
          console.error("goToPrevDate error:", e);
        }
      };

      // 다음날 날짜 페이지로 이동 (내일) + 부드러운 60fps 종이 넘김
      const goToNextDate = () => {
        if (flippingState) return;
        try {
          SoundEngine.playPageTurn();
          try { Haptics.trigger('light'); } catch(e) {}
          const curDate = (diaryEntry && diaryEntry.date) || getTodayDateStr();
          const target = getAdjacentDateStr(curDate, 1);
          setFlippingState({ dir: 'next', fromDate: curDate, toDate: target });

          setTimeout(() => {
            loadDateEntry(target);
          }, 150);

          setTimeout(() => {
            setFlippingState(null);
          }, 350);
        } catch (e) {
          console.error("goToNextDate error:", e);
        }
      };'''

new_nav = '''      // 하루 전 날짜 페이지로 이동 (어제) + 실제 책 종이 넘김 (0.85s 천천히)
      const goToPrevDate = () => {
        if (flippingState) return;
        try {
          SoundEngine.playPageTurn();
          try { Haptics.trigger('light'); } catch(e) {}
          const curDate = (diaryEntry && diaryEntry.date) || getTodayDateStr();
          const target = getAdjacentDateStr(curDate, -1);
          setFlippingState({ dir: 'prev', fromDate: curDate, toDate: target });

          // 420ms 90도 수직 정점 시점에 부드럽게 바닥 페이지 데이터 교체
          setTimeout(() => {
            loadDateEntry(target);
          }, 420);

          setTimeout(() => {
            setFlippingState(null);
          }, 850);
        } catch (e) {
          console.error("goToPrevDate error:", e);
        }
      };

      // 다음날 날짜 페이지로 이동 (내일) + 실제 책 종이 넘김 (0.85s 천천히)
      const goToNextDate = () => {
        if (flippingState) return;
        try {
          SoundEngine.playPageTurn();
          try { Haptics.trigger('light'); } catch(e) {}
          const curDate = (diaryEntry && diaryEntry.date) || getTodayDateStr();
          const target = getAdjacentDateStr(curDate, 1);
          setFlippingState({ dir: 'next', fromDate: curDate, toDate: target });

          // 420ms 90도 수직 정점 시점에 부드럽게 바닥 페이지 데이터 교체
          setTimeout(() => {
            loadDateEntry(target);
          }, 420);

          setTimeout(() => {
            setFlippingState(null);
          }, 850);
        } catch (e) {
          console.error("goToNextDate error:", e);
        }
      };'''

content = content.replace(old_nav, new_nav)
print("Navigation timings updated!")

# 4. Update JSX of flippingState to double-sided realistic paper sheet
old_jsx = '''                    {/* 부드러운 60fps GPU 가속 종이 책장 넘김 시트 */}
                    {flippingState && (
                      <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden page-flip-stage rounded-2xl">
                        {flippingState.dir === 'next' ? (
                          <div className="flip-sheet-forward h-full">
                            <div className={`w-full h-full ${activePaperClass} border-l border-stone-300/60 relative overflow-hidden flex flex-col justify-between p-5 opacity-95 shadow-lg`}>
                              <div className="flip-curl-sheen"></div>
                              <div className="text-xs font-mono font-bold text-stone-400">{flippingState.fromDate}</div>
                              <div className="h-4"></div>
                            </div>
                          </div>
                        ) : (
                          <div className="flip-sheet-backward h-full">
                            <div className={`w-full h-full ${activePaperClass} border-r border-stone-300/60 relative overflow-hidden flex flex-col justify-between p-5 opacity-95 shadow-lg`}>
                              <div className="flip-curl-sheen"></div>
                              <div className="text-xs font-mono font-bold text-stone-400">{flippingState.toDate}</div>
                              <div className="h-4"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}'''

new_jsx = '''                    {/* 실제 책 종이 넘김 3D 시트 (양면 3D 회전 + 실시간 곡면 반사광) */}
                    {flippingState && (
                      <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden page-flip-stage rounded-2xl">
                        {/* 바닥 그림자 (넘어갈 때 바닥 페이지에 드리워지는 입체 음영) */}
                        <div className={`absolute inset-0 z-30 pointer-events-none ${flippingState.dir === 'next' ? 'flip-ground-shadow-next' : 'flip-ground-shadow-prev'}`} />
                        
                        {flippingState.dir === 'next' ? (
                          <div className="flip-sheet-forward h-full">
                            {/* 앞면: 현재 넘겨지는 페이지 (우측 페이지) */}
                            <div className={`flip-face-front w-full h-full ${activePaperClass} border-l border-stone-300/70 relative overflow-hidden flex flex-col justify-between p-5 shadow-2xl`}>
                              <div className="flip-curl-sheen-front"></div>
                              <div className="flex items-center justify-between text-xs font-bold text-stone-400">
                                <span>📖 {flippingState.fromDate}</span>
                                <span>🍓 Fruity Days</span>
                              </div>
                              <div className="flex-1 flex flex-col items-center justify-center opacity-30 select-none">
                                <span className="text-4xl mb-2">📄</span>
                                <span className="text-xs text-stone-500 font-bold">다음 날짜로 책장 넘기는 중...</span>
                              </div>
                              <div className="h-4 border-b border-stone-200/50"></div>
                            </div>
                            
                            {/* 뒷면: 넘겨진 후 왼쪽에 안착하는 새 페이지 배면 */}
                            <div className={`flip-face-back w-full h-full ${activePaperClass} border-r border-stone-300/70 relative overflow-hidden flex flex-col justify-between p-5 shadow-2xl`}>
                              <div className="flip-curl-sheen-back"></div>
                              <div className="flex items-center justify-between text-xs font-bold text-stone-400">
                                <span>🍓 Fruity Days</span>
                                <span>📖 {flippingState.toDate}</span>
                              </div>
                              <div className="flex-1 flex flex-col items-center justify-center opacity-30 select-none">
                                <span className="text-4xl mb-2">✨</span>
                                <span className="text-xs text-stone-500 font-bold">새로운 하루</span>
                              </div>
                              <div className="h-4 border-b border-stone-200/50"></div>
                            </div>
                          </div>
                        ) : (
                          <div className="flip-sheet-backward h-full">
                            {/* 앞면: 현재 넘겨지는 페이지 (좌측 페이지) */}
                            <div className={`flip-face-front w-full h-full ${activePaperClass} border-r border-stone-300/70 relative overflow-hidden flex flex-col justify-between p-5 shadow-2xl`}>
                              <div className="flip-curl-sheen-front"></div>
                              <div className="flex items-center justify-between text-xs font-bold text-stone-400">
                                <span>📖 {flippingState.fromDate}</span>
                                <span>🍓 Fruity Days</span>
                              </div>
                              <div className="flex-1 flex flex-col items-center justify-center opacity-30 select-none">
                                <span className="text-4xl mb-2">📄</span>
                                <span className="text-xs text-stone-500 font-bold">이전 날짜로 책장 넘기는 중...</span>
                              </div>
                              <div className="h-4 border-b border-stone-200/50"></div>
                            </div>
                            
                            {/* 뒷면: 넘겨진 후 오른쪽에 안착하는 새 페이지 배면 */}
                            <div className={`flip-face-back w-full h-full ${activePaperClass} border-l border-stone-300/70 relative overflow-hidden flex flex-col justify-between p-5 shadow-2xl`}>
                              <div className="flip-curl-sheen-back"></div>
                              <div className="flex items-center justify-between text-xs font-bold text-stone-400">
                                <span>🍓 Fruity Days</span>
                                <span>📖 {flippingState.toDate}</span>
                              </div>
                              <div className="flex-1 flex flex-col items-center justify-center opacity-30 select-none">
                                <span className="text-4xl mb-2">✨</span>
                                <span className="text-xs text-stone-500 font-bold">기억된 하루</span>
                              </div>
                              <div className="h-4 border-b border-stone-200/50"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}'''

content = content.replace(old_jsx, new_jsx)
print("JSX replaced!")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("index.html completely updated with realistic slow page turning!")
