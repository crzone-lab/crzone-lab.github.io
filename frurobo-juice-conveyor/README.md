# 🍊 FRUROBO: JUICE CONVEYOR 《프루로보: 주스 컨베이어》 v2.5

> 양쪽엔 거품 나는 골드·루비 주스 탱크, 벨트를 타고 내려오는 벌레 로봇 군단은 최대 4기 정예 소대의 서로 다른 과일 무기로 갈아 버리고 — 장군을 잡으면 15~20초간 손 놓고 감상하는 **IDLE OVERDRIVE**!

- 장르: 세로 9:16 · 원핸드 · 1판 2~3분 HTML5 하이브리드 캐주얼 디펜스 슈터
- 실행: `https://crzone-lab.github.io/frurobo-juice-conveyor/`
- 기술: 순수 HTML5 Canvas 2D + ES Modules + WebAudio 합성 SFX/BGM (외부 엔진·라이브러리 0)
- 저장: `localStorage` (`frurobo_juice_conveyor_v1` — 코인 · 영구 업그레이드 3종 · 최고 점수 · 클리어 기록 · 언어 · 사운드 · **선택한 로봇(`hero`)** · **진동(`vibrate`)**)

## v2.5 개편 요약
1. **진짜 '과일 주스 공장' 비주얼 리디자인**
   - 좌(시트러스 골드)·우(베리 루비) **대형 유리 원통 주스 탱크** 확대(폭 104 · 높이 최대 430) — 찰랑이는 액면 파도 2겹, 활발한 기포 24개, 떠다니는 과일 슬라이스(오렌지·레몬·파인애플 / 딸기·수박 — 웨이브에 따라 교체), 유리 광택 스윕.
   - **주스 파이프·밸브(핸드휠)·압력계(바늘 살짝 움직임)·스테인리스 노즐** — 파이프 유리창 안을 컬러 주스 방울이 흐르고, 노즐에서 방울이 떨어집니다. 코어 챔버로 들어가는 파이프도 같은 스타일.
   - **컨베이어 톤 개선**: 칙칙한 암회색 → 산뜻한 블루그레이 슬랫 + 스테인리스 레인 디바이더/레일 + 크림·옐로우 안전 라인 + 밝은 화살표(이중 셰브런).
   - **착즙 프레스/주스 게이트**: 상단 해치 헤더에 과일·`PRESS`·병 아이콘, 해치 입구에 회전하는 톱니 프레스 롤러 8개, 하단 방어 데크에 주스 드레인 채널.
2. **진동(햅틱) & 손맛**
   - `js/haptics.js` — `navigator.vibrate()` 기반. 미지원/iOS/데스크톱에서는 조용히 무시(절대 throw 안 함).
   - 일반 연사는 진동 없음. 의미 있는 순간만: 동료 합류·무기 진화·POWER UP `[25,30,25]`, 게이트 통과 `[20]`, 엘리트 처치 `[30]`, 장군 등장 `[60,40,80]`, 페이즈 2/격파 `[80,40,120]`, IDLE OVERDRIVE `[40,30,40,30,70]`, 코어/함정 피격 `[45]`.
   - **상단 HUD(일시정지 버튼 왼쪽)에 진동 ON/OFF 토글** · 일시정지 패널에도 토글 · `localStorage` 저장 · 기본 ON.
   - 타격감: 크리티컬(`CRIT!`, 황금 파티클+마이크로 셰이크) · 엘리트/보스/OD 순간 히트스톱·슬로모·셰이크 강화 · **탄피(casing)·주스 스플래시 파티클** 추가.
3. **'복제 과다' 제거 → 다양한 무기의 정예 소대 (최대 4기)**
   - 리더 1기 + **서로 다른 과일로봇 동료 최대 3기**, 깔끔한 1열 대형. 같은 로봇 복제 없음.
   - `×2` 게이트 → **`+ALLY`**(아직 소대에 없는 다음 과일로봇이 자기 고유 무기와 함께 합류, 게이트에 초상화+이름 표시) / `WEAPON` / `EVOLVE` / `POWER UP` / `MISSILE` / `TRAP`.
   - 소대가 4기로 차면 `+ALLY` 게이트는 자동으로 **`POWER UP`**(전원 무기 Lv+1 · 연사 +20%) 또는 **`MISSILE`**(미사일 포드 획득/지원 포격)으로 전환 — 낭비 없음.
   - 각 로봇이 자기 무기를 자기 위치에서 실제로 동시에 발사. 지원 무기는 최대 2개(리더가 발사).
4. **원본 아트 통합 (사용자 제공, AI 재생성 없음 — 배경 제거 + 크롭 + 리사이즈만)**
   - 신규 과일로봇 6종(키위·오렌지·멜론·스타프루트·망고스틴·용과) + 기존 아보카도를 고해상 원본으로 교체 → **로스터 10종**.
   - 3×3 악당/타락 과일 몬스터 시트 → 9종 개별 투명 WebP(`assets/monsters/`)로 추가.

## 과일로봇 10종
| 로봇 | 역할 | 코어 HP | 고유 무기 | 패시브 |
|---|---|---|---|---|
| 수박 Watermelon | 브레이커·탱커 | 130 | 플라즈마 캐논 (굵은 3갈래) | 정면 피해 -15% |
| 딸기 Strawberry | 스피드·화력 | 100 | 화염 방사기 (콘) | 이동 +25% · 공격 +20% · OD 충전 +25% |
| 아보카도 Avocado | 서포트·레이저 | 115 | 프리즘 레이저 (직선 관통) | 매 웨이브 +8 · 디버프 -40% |
| 파인애플 Pineapple | 광역·파밍 | 100 | 썬더볼트 (연쇄 번개) | 코인 +35% · OD 지속 +3초 |
| 키위 Kiwi | 스피드·연사 | 95 | 래피드 머신건 (고속 총알 + 탄피) | 이동 +15% · OD 충전 +5% |
| 오렌지 Orange | 폭격·유도 | 110 | 호밍 미사일 (곡선 유도 + 폭발) | 코인 +15% |
| 멜론 Melon | 서포트·빙결 | 135 | 프리즈 젤리 (빙결·둔화) | 매 웨이브 +6 · 디버프 -30% |
| 스타프루트 Starfruit | 근접·관통 | 105 | 트윈 톱날 (회전 관통) | 이동 +10% · 공격 +5% |
| 망고스틴 Mangosteen | 광역·폭발 | 110 | 보이드 캐논 (광역 폭발) | 공격 +10% |
| 용과 Dragonfruit | 화력·화염 | 100 | 드래곤 브레스 (핑크 더블 화염) | 공격 +10% · OD 충전 +15% |

### 지원 무기 풀 (WEAPON / MISSILE 게이트)
플라즈마 블래스터 · 래피드 머신건 · 관통 레이저 빔 · 호밍 미사일 포드 · 트윈 톱날 · 냉동 슬로우 젤리 캐논 — 각각 Lv2(1.3× 피해·0.82× 간격) → EVOLVE 시 진화 무기.

## 몬스터
- **기계 벌레 10종** (3D 스프라이트): 개미 톱니봇 · 무당벌레 실드봇 · 벌 드론 · 풍뎅이 불도저 · 사마귀 커터 · 거미 트랩봇 · 반딧불 폭탄봇 · 메뚜기 점퍼 · 장수풍뎅이 램봇(엘리트) · 전갈 스나이퍼봇
- **타락 과일·그림자 몬스터 9종** (사용자 3×3 시트 원본 컷아웃, `assets/monsters/`): 악당 무당벌레(방패) · 섀도우 가시 몬스터 · 악당 파인애플(산성탄) · 뿔 애벌레(넉백) · 악당 딸기(산성탄) · 악당 아보카도(방패) · 악당 두리안(방패+넉백) · 얼룩 과일 몬스터(산성탄) · 다크 슬라임(고속)
- **장군 3종**: Stage 1 스태그 제너럴 · Stage 2 헤라클레스 커맨더 · Stage 3 퀸 비 아드미럴 (페이즈 2 패턴·오라)
- **스테이지 3종** × 10웨이브 (HP 배율 ×1 / ×1.8 / ×2.8), 영구 업그레이드 3종

## 조작
- **좌우 드래그**(마우스·터치) 또는 **← → / A D**: 소대 플랫폼 이동 (사격·조준은 자동)
- 게이트(`+ALLY` · `POWER UP` · `WEAPON` · `EVOLVE` · `MISSILE` · `TRAP`)가 방어선에 닿는 순간 **플랫폼이 있는 쪽**이 발동
- 상단 **OVERDRIVE 게이지 100%** 또는 **장군 격파** 시 `IDLE OVERDRIVE` 자동 소탕 발동
- 상단 HUD **📳 ON/OFF** 또는 일시정지 패널 토글: 진동 켜기/끄기 (`localStorage` 저장)
- `ESC` / 우측 상단(⏸) 버튼: 일시정지 · 탭이 백그라운드로 가면 자동 일시정지

## 과일로봇 추가하는 법 — 1줄 + PNG 복사만
1. 투명 PNG를 `assets/heroes/<id>.png` 로 복사 (256px 권장, 여백 최소)
2. `js/config.js` 의 `HEROES` 배열에 객체 하나 추가:

```js
{
  id: 'mango', name: { ko: '망고', en: 'Mango' }, role: { ko: '광역 · 화력', en: 'AOE · POWER' }, tag: 'BLASTER',
  sprite: 'assets/heroes/mango.png', color: '#FFB02E', accent: '#7ED957', enabled: true,
  weapon: 'void', weaponLabel: { ko: '보이드 캐논', en: 'Void Cannon' },
  stats: { coreHP: 100, speed: 1.0, atk: 1.1, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
  passive: { atk: 0.1 },
  summary: { ko: '공격 +10%', en: 'ATK +10%' },
  perk: { ko: '모든 무기 공격 +10%', en: 'All weapon damage +10%' },
  badge: { ko: 'ATK +10%', en: 'ATK +10%' },
  desc: { ko: '…', en: '…' },
},
```

그러면 자동으로: 타이틀 HERO SELECT 그리드(10종 5×2 미니 카드) · **`+ALLY` 동료 합류 풀** · 소대 1열 대형 · 하단 무기 바 · 스탯/패시브 뱃지 · 어트랙트 데모에 편입됩니다.
(`enabled: false` → 데이터는 두고 선택/합류에서 제외. 새 고유 무기는 `WEAPONS` 에 추가하고 기존 `kind` — bolt · rapid · laser · flame · chain · missile · saw · jelly — 중 하나를 재사용하면 됩니다. `startWeapon`/`img` 옛 키도 별칭으로 계속 동작.)

### 스프라이트 교체
- 벌레: `assets/bugs/<type>.webp` · 장군: `assets/generals/<id>.webp` · 몬스터: `assets/monsters/<id>.webp` (경로는 `js/art_sprites.js` 의 `BUG_SPRITE_FILES` / `GENERAL_SPRITE_FILES`).
- 파일이 없으면 절차 드로잉 폴백(몬스터는 일반 원형 폴백).

## 파일 구조
```
frurobo-juice-conveyor/
  index.html             진입점 + 타이틀(HERO SELECT 10종)/업그레이드/일시정지/결과 + HUD 진동 토글
  css/style.css          9:16 꽉 찬 화면, 5×2 미니 카드 그리드, 햅틱 토글 스타일
  js/haptics.js          navigator.vibrate() 햅틱 모듈 (HAPTIC_PATTERNS · 안전 무시)
  js/config.js           데이터 테이블: HEROES 10(★), BUGS 10+몬스터 9, GENERALS 3, WEAPONS, WAVES, STAGES, UPGRADES, i18n
  js/engine.js           localStorage 저장 · WebAudio 합성 SFX/BGM · 입력 · 파티클(탄피 포함) · 레이아웃
  js/art.js              주스 공장 배경(탱크·파이프·밸브·압력계·노즐·프레스 해치) · 정예 소대 · 게이트 · 무기 아이콘 · HUD · OVERDRIVE
  js/art_sprites.js      스프라이트 로더(벌레 10 + 몬스터 9 + 장군 3) + 히트 플래시용 실루엣
  js/art_bugs.js         벌레/몬스터 렌더러(스프라이트 우선 · 절차/원형 폴백)
  js/art_generals.js     장군 렌더러
  js/art_fx.js           무기/투사체 VFX (플라즈마·총알·레이저·화염(핑크 드래곤)·번개·미사일·톱날·젤리·예고선·충격파)
  js/entities.js         Game: 웨이브·스폰·벌레 AI·게이트(+ALLY→POWER UP/MISSILE 전환)·장군·오버드라이브·크리티컬·햅틱 트리거
  js/weapons.js          소대 로봇별 고유 무기 발사 + 지원 무기 + 투사체/폭발
  js/main.js             부트스트랩 · 60Hz 루프 · 렌더 파이프라인 · DOM 상태 전환 · 진동 토글
  assets/heroes/*.png    프루로보 10종 (원본 컷아웃 256px)
  assets/bugs/*.webp     3D 벌레 로봇 10종
  assets/monsters/*.webp 타락 과일·그림자 몬스터 9종 (3×3 시트 컷아웃 256px)
  assets/generals/*.webp 3D 장군 로봇 3종
```

## 로컬 실행
```bash
cd repos/crzone-lab.github.io
python3 -m http.server 8000
# → http://localhost:8000/frurobo-juice-conveyor/
```

## 디버그 훅
콘솔에서 `window.__FRUROBO` 로 `{ G, layout, startRun, toTitle, openPause, selectHero, heroById, HEROES, save(), Art, audio, haptics, HAPTIC_PATTERNS, toggleHaptic }` 에 접근할 수 있습니다.
예: `__FRUROBO.selectHero('kiwi')`, `__FRUROBO.G.addAlly('orange')`, `__FRUROBO.G.gauge = 100`, `__FRUROBO.haptics.history`.
