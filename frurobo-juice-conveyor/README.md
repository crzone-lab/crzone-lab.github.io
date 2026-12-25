# 🍊 FRUROBO: JUICE CONVEYOR 《프루로보: 주스 컨베이어》 v2.0

> 벨트를 타고 내려오는 벌레 로봇 군단을 과일 무기로 갈아 버리고 — 장군을 잡으면 15~20초간 손 놓고 감상하는 **IDLE OVERDRIVE**!

- 장르: 세로 9:16 · 원핸드 · 1판 2~3분 HTML5 하이브리드 캐주얼 디펜스 슈터
- 실행: `https://crzone-lab.github.io/frurobo-juice-conveyor/`
- 기술: 순수 HTML5 Canvas 2D + ES Modules + WebAudio 합성 SFX/BGM (외부 엔진·라이브러리 0)
- 저장: `localStorage` (`frurobo_juice_conveyor_v1` — 코인 · 영구 업그레이드 3종 · 최고 점수 · 클리어 기록 · 언어 · 사운드 · **선택한 로봇(`hero`)**)

## v2.0 업그레이드 요약
1. **HERO SELECT — 과일로봇 4종 개별 능력 + 1종 선택 출격**
   - 타이틀에서 카드로 1종을 고르면 **그 로봇 1기**로 출격(이전의 4기 동시 출격 제거). 선택은 `localStorage`에 저장됩니다.
   - `×2` 게이트를 통과하면 **선택한 그 로봇만** 분대로 증식(최대 12기, 같은 기체 편대).
   - 인게임 좌하단에 선택 로봇 아이콘 + 패시브 뱃지 상시 표시. KO/EN 전체 지원.
2. **3D 메카닉 토이풍 스프라이트 + 배경 질감 업그레이드**
   - 벌레 로봇 10종과 장군 3종을 탑뷰 3D 렌더 → 배경 제거한 투명 WebP(벌레 256px·장군 384px)로 교체.
   - 히트 시 흰 실루엣+붉은 플래시, 이동 바운스/기울기/날개 떨림, 보스 페이즈 2 오라, 엘리트 골드 림.
   - 컨베이어 금속 롤러·엔드캡, 주스 탱크 기포·광택 스윕·하이라이트, 바닥 접지 그림자 강화.
   - 스프라이트 로드 실패 시 기존 Canvas 절차 드로잉으로 자동 폴백.

## 과일로봇 4종 (v2.0)
| 로봇 | 역할 | 코어 HP | 특징 | 시작 무기 | 패시브 |
|---|---|---|---|---|---|
| 수박 Watermelon | 브레이커·탱커 | 130 | 정면 피해 -15% | 플라즈마 캐논(3갈래) | `×2` 게이트 시 1기 추가 증식 |
| 딸기 Strawberry | 스피드·화력 | 100 | 이동 +25% · 공격 +20% | 화염 방사기 | 오버드라이브 게이지 충전 +25% |
| 아보카도 Avocado | 서포트·레이저 | 115 | 매 웨이브 코어 +8 회복 | 프리즘 레이저(관통) | 벌레 디버프 지속시간 -40% |
| 파인애플 Pineapple | 광역·파밍 | 100 | 코인 획득 +35% | 썬더볼트(체인 라이트닝) | 오버드라이브 지속시간 +3초 |

## 조작
- **좌우 드래그**(마우스·터치) 또는 **← → / A D**: 분대 플랫폼 이동 (사격·조준은 자동)
- 게이트(`×2` · `WEAPON` · `EVOLVE` · `TRAP`)가 방어선에 닿는 순간 **플랫폼이 있는 쪽**이 발동
- 상단 **OVERDRIVE 게이지 100%** 또는 **장군 격파** 시 `IDLE OVERDRIVE` 자동 소탕 발동 (입력 잠금, AUTO)
- `ESC` / 우측 상단 버튼: 일시정지 · 탭이 백그라운드로 가면 자동 일시정지

## 콘텐츠
- **프루로보(히어로) 4종**: 수박·딸기·아보카도·파인애플 — 각자 고유 스탯·시작 무기·패시브 (`frurobo-core-heroes/art/portraits` 원본을 256px 투명 PNG로 최적화)
- **벌레 로봇 10종** (3D 스프라이트): 개미 톱니봇 · 무당벌레 실드봇 · 벌 드론 · 풍뎅이 불도저 · 사마귀 커터 · 거미 트랩봇 · 반딧불 폭탄봇 · 메뚜기 점퍼 · 장수풍뎅이 램봇(엘리트) · 전갈 스나이퍼봇
- **장군 로봇 3종** (3D 스프라이트): Stage 1 스태그 제너럴 · Stage 2 헤라클레스 커맨더 · Stage 3 퀸 비 아드미럴 (페이즈 2 패턴·오라 포함)
- **무기 10종**: 기본 풀 7종(플라즈마 블래스터 · 관통 레이저 · 시트러스 화염 · 체인 라이트닝 · 딸기 유도 미사일 · 회전 톱날 드론 · 냉동 젤리 캐논) + 히어로 시작 전용 3종(플라즈마 캐논 · 프리즘 레이저 · 썬더볼트) — 모두 진화 지원
- **스테이지 3종** × 10웨이브 (HP 배율 ×1 / ×1.8 / ×2.8)
- **영구 업그레이드 3종**: 공격력(+8%/Lv) · 주스 코어 HP(+10/Lv) · 오버드라이브 시간(+0.5초/Lv)

## 과일로봇(히어로) 추가하는 법 — 데이터 드리븐
타이틀 **HERO SELECT 카드**·스탯 시트·시작 무기·분대 편성·인게임 패시브 뱃지·코어 HP는 `js/config.js` 의 `HEROES` 배열 하나만 읽습니다.

1. 투명 PNG를 `assets/heroes/<id>.png` 로 넣기 (256px 권장, 정사각 여백 없음)
2. `js/config.js` 의 `HEROES` 에 **객체 하나 추가**:

```js
{
  id: 'mango', name: { ko: '망고', en: 'Mango' }, role: { ko: '광역 · 화력', en: 'AOE · POWER' }, tag: 'BLASTER',
  img: 'assets/heroes/mango.png', color: '#FFB02E', accent: '#7ED957', enabled: true,
  stats: { coreHP: 100, speed: 1.0, atk: 1.1, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
  startWeapon: 'missile', weaponLabel: { ko: '유도 미사일', en: 'Homing Missile' },
  passive: {}, summary: { ko: '공격 +10%', en: 'ATK +10%' }, perk: { ko: '…', en: '…' }, badge: { ko: 'ATK +10%', en: 'ATK +10%' },
  desc: { ko: '…', en: '…' },
},
```

추가하면 자동으로: 타이틀 HERO SELECT 카드 · 스탯/무기/패시브 시트 · 1기 출격 · `×2` 게이트 분대(최대 12기, 4기 초과 시 2열 대형) · 코어 HP · 시작 무기 슬롯 · 패시브 뱃지 · 어트랙트 쇼케이스가 모두 반영됩니다.
(`enabled: false` 로 두면 보관만 하고 카드에서 제외됩니다. 히어로 전용 시작 무기는 `WEAPONS` 에 `heroOnly: true` 로 추가하고 `kind` 로 기존 로직(bolt·laser·flame·chain·missile·saw·jelly)을 재사용합니다.)

### 벌레·장군 스프라이트 교체하는 법
`assets/bugs/<type>.webp`(256px) · `assets/generals/<id>.webp`(384px) 파일만 바꾸면 됩니다. 파일 경로는 `js/art_sprites.js` 의 `BUG_SPRITE_FILES` · `GENERAL_SPRITE_FILES`. 파일이 없으면 `js/art_bugs.js` · `js/art_generals.js` 의 절차 드로잉 폴백이 그려집니다.

## 파일 구조
```
frurobo-juice-conveyor/
  index.html             진입점 + 타이틀(HERO SELECT)/업그레이드/일시정지/결과 오버레이
  css/style.css          9:16 꽉 찬 화면, UI 스타일(네온·베벨·그라데이션)
  js/config.js           데이터 테이블: HEROES(★), BUGS 10, GENERALS 3, WEAPONS 10, WAVES 10, STAGES, UPGRADES, i18n
  js/engine.js           localStorage 저장 · WebAudio 합성 SFX/BGM · 입력 · 파티클 풀 · 레이아웃
  js/art.js              공장 배경 프리렌더(롤러 벨트·레일·탱크·해치·플랫폼·코어) · 분대 · 히어로 뱃지 · 게이트 · 무기 아이콘 · HUD · OVERDRIVE 연출
  js/art_sprites.js      3D 스프라이트 로더(벌레 10 + 장군 3) + 히트 플래시용 실루엣
  js/art_bugs.js         벌레 로봇 렌더러(스프라이트 우선 · 절차 드로잉 폴백)
  js/art_generals.js     장군 로봇 렌더러(스프라이트 + 페이즈2 오라 · 절차 드로잉 폴백)
  js/art_fx.js           무기/투사체 VFX (플라즈마탄·레이저·화염·번개·미사일·톱날·젤리·예고선·충격파)
  js/entities.js         Game: 웨이브·스폰·벌레 AI·게이트·장군 패턴·오버드라이브·경제·히어로 패시브
  js/weapons.js          무기 발사/진화 로직(kind 기반) + 투사체 충돌
  js/main.js             부트스트랩 · 고정 60Hz 루프 · 렌더 파이프라인 · DOM 상태 전환
  assets/heroes/*.png    프루로보 4종 (원본: frurobo-core-heroes/art/portraits)
  assets/bugs/*.webp     3D 벌레 로봇 10종 (투명, 256px)
  assets/generals/*.webp 3D 장군 로봇 3종 (투명, 384px)
```

## 로컬 실행
```bash
cd repos/crzone-lab.github.io
python3 -m http.server 8000
# → http://localhost:8000/frurobo-juice-conveyor/
```

## 디버그 훅
콘솔에서 `window.__FRUROBO` 로 `{ G, layout, startRun, toTitle, openPause, selectHero, heroById, HEROES, save(), Art, audio }` 에 접근할 수 있습니다(예: `__FRUROBO.selectHero('pineapple')`, `__FRUROBO.G.gauge = 100`).
