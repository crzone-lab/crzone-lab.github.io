# 🍊 FRUROBO: JUICE CONVEYOR 《프루로보: 주스 컨베이어》

> 벨트를 타고 내려오는 벌레 로봇 군단을 과일 무기로 갈아 버리고 — 장군을 잡으면 15~20초간 손 놓고 감상하는 **IDLE OVERDRIVE**!

- 장르: 세로 9:16 · 원핸드 · 1판 2~3분 HTML5 하이브리드 캐주얼 디펜스 슈터
- 실행: `https://crzone-lab.github.io/frurobo-juice-conveyor/`
- 기술: 순수 HTML5 Canvas 2D + ES Modules + WebAudio 합성 SFX/BGM (외부 엔진·라이브러리 0)
- 저장: `localStorage` (`frurobo_juice_conveyor_v1` — 코인 · 영구 업그레이드 3종 · 최고 점수 · 클리어 기록 · 언어 · 사운드)

## 조작
- **좌우 드래그**(마우스·터치) 또는 **← → / A D**: 분대 플랫폼 이동 (사격·조준은 자동)
- 게이트(`×2` · `WEAPON` · `EVOLVE` · `TRAP`)가 방어선에 닿는 순간 **플랫폼이 있는 쪽**이 발동
- 상단 **OVERDRIVE 게이지 100%** 또는 **장군 격파** 시 `IDLE OVERDRIVE` 자동 소탕 발동 (입력 잠금, AUTO)
- `ESC` / 우측 상단 버튼: 일시정지 · 탭이 백그라운드로 가면 자동 일시정지

## 콘텐츠
- **프루로보 분대 4종** (수박·딸기·아보카도·파인애플 — `frurobo-core-heroes/art/portraits` 원본을 256px 투명 PNG로 최적화해 사용)
- **벌레 로봇 10종**: 개미 톱니봇 · 무당벌레 실드봇 · 벌 드론 · 풍뎅이 불도저 · 사마귀 커터 · 거미 트랩봇 · 반딧불 폭탄봇 · 메뚜기 점퍼 · 장수풍뎅이 램봇(엘리트) · 전갈 스나이퍼봇 — 모두 Canvas 절차적 드로잉(그라데이션·글로우·애니메이션)
- **장군 로봇 3종**: Stage 1 스태그 제너럴 · Stage 2 헤라클레스 커맨더 · Stage 3 퀸 비 아드미럴 (페이즈 2 패턴 포함)
- **무기 7종 + 진화**: 플라즈마 블래스터 · 관통 레이저 · 시트러스 화염 · 체인 라이트닝 · 딸기 유도 미사일 · 회전 톱날 드론 · 냉동 젤리 캐논
- **스테이지 3종** × 10웨이브 (HP 배율 ×1 / ×1.8 / ×2.8)
- **영구 업그레이드 3종**: 공격력(+8%/Lv) · 주스 코어 HP(+10/Lv) · 오버드라이브 시간(+0.5초/Lv)

## 과일로봇(히어로) 추가하는 법 — 데이터 드리븐
분대·타이틀 로스터는 `js/config.js` 의 `HEROES` 배열 하나만 읽습니다.

1. 투명 PNG를 `assets/heroes/<id>.png` 로 넣기 (256px 권장, 정사각 여백 없음)
2. `js/config.js` 의 `HEROES` 에 **한 줄 추가**:

```js
{ id: 'mango', name: { ko: '망고', en: 'Mango' }, role: 'GUNNER', img: 'assets/heroes/mango.png', color: '#FFB02E', accent: '#7ED957', enabled: true },
```

추가하면 자동으로: 타이틀 **SQUAD 로스터 칩** · 분대 편성(4기 초과 시 2열 대형, 최대 12기) · 사격 머즐/발사체 원점 · 오버드라이브 오라가 모두 반영됩니다.
(`enabled: false` 로 두면 보관만 하고 편성에서 제외됩니다. 히어로별 해금 조건을 붙일 때는 `HEROES` 항목에 플래그를 더하고 타이틀 로스터에서 읽으면 됩니다.)

## 파일 구조
```
frurobo-juice-conveyor/
  index.html          진입점 + 타이틀/업그레이드/일시정지/결과 오버레이
  css/style.css       9:16 꽉 찬 화면, UI 스타일(네온·베벨·그라데이션)
  js/config.js        데이터 테이블: HEROES(★), BUGS 10, GENERALS 3, WEAPONS 7, WAVES 10, STAGES, UPGRADES, i18n
  js/engine.js        localStorage 저장 · WebAudio 합성 SFX/BGM · 입력 · 파티클 풀 · 레이아웃
  js/art.js           공장 배경 프리렌더(벨트·레일·탱크·해치·플랫폼·코어) · 분대 · 게이트 · 무기 아이콘 · HUD · OVERDRIVE 연출
  js/art_bugs.js      벌레 로봇 10종 절차적 렌더러
  js/art_generals.js  장군 로봇 3종 절차적 렌더러
  js/art_fx.js        무기/투사체 VFX (플라즈마탄·레이저·화염·번개·미사일·톱날·젤리·예고선·충격파)
  js/entities.js      Game: 웨이브·스폰·벌레 AI·게이트·장군 패턴·오버드라이브·경제
  js/weapons.js       무기 7종 발사/진화 로직 + 투사체 충돌
  js/main.js          부트스트랩 · 고정 60Hz 루프 · 렌더 파이프라인 · DOM 상태 전환
  assets/heroes/*.png 프루로보 4종 (원본: frurobo-core-heroes/art/portraits)
```

## 로컬 실행
```bash
cd repos/crzone-lab.github.io
python3 -m http.server 8000
# → http://localhost:8000/frurobo-juice-conveyor/
```

## 디버그 훅
콘솔에서 `window.__FRUROBO` 로 `{ G, layout, startRun, toTitle, openPause, save(), Art, audio }` 에 접근할 수 있습니다(예: `__FRUROBO.G.gauge = 100`).
