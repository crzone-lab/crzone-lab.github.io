# 🐰 Fruit Rabbit Game Portal (`crzone-lab.github.io`)

어디서나 어떤 PC(Windows · Mac · 브라우저)에서도 바로 클론·수정·배포할 수 있는 **과일토끼 게임 포털 통합 저장소**입니다.  
모든 게임은 별도 빌드 도구(`npm`, `webpack` 등) 없이 **순수 HTML / CSS / JavaScript**로 동작합니다.

---

## 💻 다른 PC에서 바로 수정하고 배포하는 방법

### 방법 1. PC에 내려받아 수정하기 (권장)
1. **저장소 복제 (최초 1회)**:
   ```bash
   git clone https://github.com/crzone-lab/crzone-lab.github.io.git
   cd crzone-lab.github.io
   ```
2. **로컬 테스트 서버 실행** (Python 3만 있으면 OS 무관):
   ```bash
   python -m http.server 8000
   ```
   브라우저에서 `http://localhost:8000/` 접속
3. **수정 후 바로 라이브 반영**:
   ```bash
   git add -A
   git commit -m "Update game"
   git push origin main
   ```
   푸시 후 1~2분 뒤 `https://crzone-lab.github.io/`에 자동 반영됩니다.

### 방법 2. 설치 없이 웹 브라우저에서 바로 수정하기
- GitHub 저장소(`https://github.com/crzone-lab/crzone-lab.github.io`)에 로그인한 뒤 키보드에서 **`.` (마침표)** 또는 URL을 `github.dev/crzone-lab/crzone-lab.github.io`로 열면 **어떤 PC에서도 VS Code 웹 에디터로 즉시 수정·커밋**할 수 있습니다.

---

## 📁 주요 게임 폴더 안내
| 게임 | 폴더 | 설명 |
| --- | --- | --- |
| 🥗 과일토끼 샐러드 대난투 | `fruitrabbit-salad/` | 34종 재료 · 52종 레시피 · 51종 히어로 · 10호점 · 포토존 |
| 🛡️ 과일토끼 카페 디펜스 | `fruitrabbit-defense/` | 51종 타워 · 10지점×6모드 · 랜덤 길 · 포토존 |
| ☕ 과일토끼 머지 카페 | `fruitrabbit-cafe/` | 5×6 머지 · 52종 주스 도감 · 매니저 · 포토존 |
| 🎯 기타 포털 앱 | `FruitRabbit_Cylinder/`, `fruitrabbit orb puzzle/`, `Fruit Rabbit Match/`, `diary/`, `fruirtaro/`, `mockup-studio/`, `fireworks-studio/` 등 | 포털 메인(`index.html`)에서 연결 |
| 📄 개인정보처리방침 | `privacy-policy.html` | Google Play 출시용 공통 개인정보처리방침 |

> ⚠️ **보안 주의**: Google Play 서명 키스토어(`*.jks`) 파일은 `.gitignore`로 차단되어 있으며, 공개 저장소에 절대 올리지 마세요.
