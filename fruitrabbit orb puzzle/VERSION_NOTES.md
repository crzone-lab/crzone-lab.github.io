# Fruit Rabbit Orb Puzzle v150.4 [ULTIMATE STABLE MASTERPIECE]

## 🌟 Final Recovery Point established: 2026-04-21

Current codebase is the absolute benchmark for stability and premium features.

### ✅ Core Features (Masterpiece Specs)
- **HUD Symmetry**: [Home-Reset-Stage] (Left) | [Target-Settings-Photo] (Right).
- **Icon Sizing**: All HUD icons enlarged to 30px for premium feel and usability.
- **Target Combo**: Random target rabbit per stage with x2 score and special audio trigger.
- **Jackpot Cinematic**: 5-match triggers automatic 4-step finger-swipe sequence with high scores.
- **Rabbit Evolution**: One random rabbit (excluding Strawberry) is replaced with a new one at each stage clear.
- **Stable Canvas Re-draw**: Fixed the critical "Black Block" issue by reusing canvases and updating texture maps synchronously.

### 🛡️ Protection Status
- **Engine Logic**: `OrbEngine-V51-FINAL-SUCCESS.js` is protected.
- **Strawberry Rabbit**: Permanent at `index 7`, NEVER replaced during evolution.
- **Palette**: Evolution happens ONLY in `evolvePalette()` via existing material Map updates.

### 🚀 v150.4 Updates (2026-05-03)
- **PhotoZone v11.0.8 Standard**:
    - **Sticker Recovery**: Restored full 26-sticker shelf (`sticker1.png` - `sticker26.png`).
    - **Robust Scaling**: Fixed "Sticker Growth" bug using unified aspect-ratio scaling logic.
    - **Navigation Persistence**: Guaranteed return to active `orb-stage` upon closing PhotoZone.
    - **Camera Stability**: Enhanced dual-camera switching with forced track termination.

### ⚠️ Recovery Guide
If any visual regressions (black blocks, layout shifts) occur, revert to this v150.4 state immediately.

### 🚀 v150.5 Updates (2026-07-15)
- **Unified HUD Layout**: Stacked score (`SCORE`) display in 2 lines matching the Stage layout.
- **Dynamic 3D Start Screen**:
    - Removed solid background cards, floating CSS balls, and static globe preview images.
    - Set start screen to a premium semi-transparent blurred overlay, making the real rotating 3D background globe fully visible.
    - Swapped title sizes: made brand `FRUIT RABBIT` small and `ORB PUZZLE` the massive main italic title.
- **Instant Speed Optimization**:
    - Refactored image preloader to immediately cache only the 8 critical fruits needed for initial gameplay.
    - Game board background now renders instantly in milliseconds on boot.
    - The remaining 41 fruits are loaded asynchronously in the background.
- **Perfect iOS Notch & Spacing Safety**:
    - Fixed Dynamic Island notch overlap in iOS WKWebView wrapper using targeted `65px` safety padding for HUD.
    - Shifted Three.js canvas container up by `35px` via CSS translate transform, balancing the screen space while keeping touch/click coordinates 100% pixel-perfect.
