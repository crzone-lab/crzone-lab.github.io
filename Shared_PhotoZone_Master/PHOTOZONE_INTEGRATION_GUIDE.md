# 📸 PHOTOZONE INTEGRATION GUIDE

이 패키지는 3일간의 실시간 기기 정밀 테스트를 통해 **아이폰 iOS Safari 및 안드로이드 Chrome 환경에서 전면(셀카) 및 후면(듀얼) 카메라가 100% 정상 작동하도록 안정화한 마스터 버전**입니다.

앞으로 새로운 게임이나 기존 게임들에 포토존을 이식할 때는 이 폴더(`Shared_PhotoZone_Master`)의 소스코드를 그대로 가져다 쓰시면 아무런 연쇄 오류 없이 바로 완벽하게 작동합니다.

---

## 📂 파일 구성
* **[PhotoZone.jsx](file:///Users/crzone/Desktop/fruitrabbit_workspace/Shared_PhotoZone_Master/PhotoZone.jsx)**: 카메라 제어 및 스티커 드래그, 회전, 크기 조절, 사진 캡처 및 저장 기능이 통합된 마스터 React 컴포넌트.
* **[PhotoZone.css](file:///Users/crzone/Desktop/fruitrabbit_workspace/Shared_PhotoZone_Master/PhotoZone.css)**: 반응형 레이아웃 및 50px 규격 최적화 아이콘 스타일시트.

---

## ⚡ 10초 쾌속 이식 가이드

### 1단계: 파일 복사
새로운 게임 개발 프로젝트의 컴포넌트 폴더(`src/components/`)로 이 두 파일을 복사해 넣습니다:
- `Shared_PhotoZone_Master/PhotoZone.jsx` ➡️ `src/components/PhotoZone.jsx`
- `Shared_PhotoZone_Master/PhotoZone.css` ➡️ `src/components/PhotoZone.css`

---

### 2단계: App.jsx에서 컴포넌트 장착
새 게임의 메인 파일(`src/App.jsx`)에서 다음과 같이 상태값 및 컴포넌트를 이식합니다.

#### 1. Import 선언하기
```javascript
import PhotoZone from "./components/PhotoZone";
```

#### 2. 상태(State) 선언하기
```javascript
const [showPhotoZone, setShowPhotoZone] = useState(false);
const [photoZoneSticker, setPhotoZoneSticker] = useState(null);
```

#### 3. 글로벌 트리거 및 이식하기
```javascript
// HUD 등 게임 외부 버튼에서 열 수 있게 전역 바인딩 (선택사항)
useEffect(() => {
  window.photoZone = {
    open: (stickerUrl) => {
      setPhotoZoneSticker(stickerUrl);
      setShowPhotoZone(true);
    }
  };
  return () => {
    delete window.photoZone;
  };
}, []);
```

#### 4. 컴포넌트 렌더링 추가하기 (JSX 하단)
```javascript
{showPhotoZone && (
  <PhotoZone 
    initialSticker={photoZoneSticker} 
    onClose={() => {
      setShowPhotoZone(false);
      setPhotoZoneSticker(null);
      // 필요 시 게임 일시정지 해제 함수 호출
    }} 
  />
)}
```

---

## 💡 모바일 100% 호환 보장 원리 (핵심 리액트 노하우)

1. **사용자 제스처 컨텍스트 유실 방지**:
   - iOS Safari 등 모바일 브라우저는 보안 상 비동기 대기(`setTimeout`) 이후 호출되는 `getUserMedia`를 강제 차단합니다. 
   - 이 템플릿은 해상도 요청 실패 시 대기 시간 없이 **동기식으로 즉시 기본 카메라 옵션으로 재시도**하므로 사용자 제스처 컨텍스트가 훼손되지 않아 **셀카 카메라가 항시 작동**합니다.

2. **완벽한 메모리 & 기기 락(Lock) 차단**:
   - 리액트 생명주기 중 컴포넌트가 꺼지거나 교체될 때 `useEffect` cleanup 블록에서 등록되어 있던 모든 터치 핸들러(`_interactHandler`)와 스트림 트랙을 **물리적으로 완전히 소멸(destroy)**시켜 하드웨어가 꼬이거나 다른 브라우저 세션을 방해하지 않습니다.

3. **자동 반응형 스케일 및 미러링 완벽 매칭**:
   - 전면 카메라(`user`) 상태일 때는 실시간 비디오 및 캡처 이미지를 거울 모드로 자연스럽게 미러링하며, 후면 듀얼 카메라일 때는 원래 해상도로 매핑하여 이질감 없는 정밀 스티커 합성 기능을 선사합니다.
