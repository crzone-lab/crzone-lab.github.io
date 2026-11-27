# Fruit Rabbit Tetris Version History

## v7.2.0 - PC Layout Fix & Logo Preloader Stability Build (2026-05-22)
- **Resolved PC Screen Collapse**: Corrected the layout collapse on display widths over `480px` by defining an explicit height (`96vh`) and computing dynamic width based on the `9:19.5` aspect ratio. The game shell now renders with perfect aesthetic geometry on PC.
- **Fixed preloader 404 network warnings**: Removed the invalid `assets/fruitrabbit_puzzle_logo.png` from the initialization preloading list, using only the valid and beautifully resolved `assets/fruitrabbitlogo02.png` asset.
- **Cleaned Up Game Assets**: Removed redundant legacy source code directories (`legacy_code/`) and duplicate image files (`pomero 복사.png`) to optimize production size.
- **Brought Version Parity**: Standardized all engine, interface title, and metadata files under the unified `v7.2.0` version.

## v7.1.0 - Unified Premium Stability Build (2026-04-22)
- **Major Rendering Overhaul**: Implemented high-end 3D effects for all character blocks, including bevel highlights, soft shadows, and glossy reflections.
- **Sticker Unlock & Reward System**: Introduced a progression-based sticker system. Players now unlock new stickers in the Photo Zone by clearing levels, accompanied by a premium reward overlay.
- **Mobile Layout Perfection**: 
    - Optimized the grid to 8 columns and 14 rows to ensure blocks fill the width while stopping exactly above the mobile controls.
    - Switched to `100dvh` units and removed all maximum width constraints for a truly "full-width" experience on all mobile devices.
- **Intelligent Fullscreen**: Integrated fullscreen triggers into the start sequence and refined the return-to-game logic from the Photo Zone.
- **UI Refinement**: Removed redundant HUD elements (Next preview) to maximize vertical play space.

## v40.40 - Stable Release: UI Architecture Refactor (2026-03-19)
- **CSS Architecture Refactor**: Extracted complex inline styles into the global `style.css` using dedicated classes (`.login-card-unified`, `.start-logo-standard`).
- **Standardized 200px Logo**: Formally established the 200px logo width as the standard for Tetris to ensure aesthetic consistency with the Fruit Rabbit puzzle suite.
- **Improved Maintainability**: Simplified `index.html` structure by removing redundant style attributes and consolidating the visibility guard.
- **Production-Ready Polish**: Verified synchronized loading and pixel-perfect centering for the unified start card.

## v40.37 - Logo Fine-Tuning & Layout Optimization (2026-03-19)
- **Precise Logo Scaling**: Further reduced the Tetris logo to 200px to perfectly match the compact UI style of the Fruit Rabbit suite.
- **Enhanced Card Attachment**: Narrowed the gap between the logo and nickname input for a seamless "Unified Card" experience.
- **Cache-Busting Update**: Updated version parameters to v40.37 for all assets.

## v40.36 - Logo Size Standardization (2026-03-19)
- **Standardized Logo Scale**: Resized the high-res Tetris logo from 320px to 240px to match the established visual hierarchy of other Fruit Rabbit puzzle games.
- **Compact UI Refinement**: Further reduced margins between the logo and the nickname input box for a tighter, more "attached" appearance as requested.
- **Aesthetic Consistency**: Balanced the font sizes and button dimensions to maintain a professional, unified look across the login screen.

## v40.35 - Unified Login Card & Cache Buster (2026-03-19)
- **Unified Login Design**: Attached the high-res logo and the nickname input box into a single cohesive card structure as requested, improving visual focus.
- **Cache-Buster Implementation**: Added version query strings (`?v=40.35`) to the logo source to bypass aggressive browser caching and ensure the latest asset is always displayed.
- **Enhanced Visibility Guard**: Refined the loading logic to ensure the entire unified login card (logo, input, and buttons) reveals only after the 1MB logo is fully ready, preventing any split-second layout jumps.

## v40.34 - High-Res Logo & Visibility Guard (2026-03-19)
- **High-Resolution Branding**: Integrated the premium high-resolution Tetris logo (`tetrislogo.png`) for a more polished and professional look.
- **Visibility Guard Implementation**: Added a JavaScript-based visibility guard that keeps the Start screen invisible until the large logo image is fully loaded. This eliminates the "UI first, Logo later" pop-in effect.
- **Synchronized First Paint**: Ensured all elements (background, nickname input, buttons, and logo) render simultaneously, providing a rock-solid first impression identical to other top-tier games.

## v40.33 - Critical Logo & Visibility Correction (2026-03-19)
- **Corrected Start Logo**: Replaced the incorrect 'Puzzle' logo with the dedicated 'FruitRabbit TETRIS' logo (`fruitrabbitlogo02.png`).
- **Strict Layout Layering**: Forced the Start screen to `z-index: 9999` and added solid background protection to prevent in-game elements from bleeding through.
- **Controls Visibility Guard**: Enhanced `updateControlsVisibility` to ensure mobile buttons are completely hidden (`display: none`) when the Start screen is active.
- **Instant Assets Preloading**: Updated HTML headers to preload the new Tetris logo, ensuring zero-delay rendering on start-up.

## v40.32 - Top-Level Screen Refactoring (2026-03-19)
- **Independent Screen Structure**: Migrated the Start screen from a child overlay to a top-level independent screen sibling. This mirrors the stable architecture of Match Puzzle and ensures the logo and UI are initialized in a completely clean environment.
- **Synchronized Page Toggling**: Implemented explicit screen-swapping logic between 'Start' and 'Game' states. This prevents any layout ghosting or sequential pop-in effects after assets are loaded.
- **Robust Layout Stability**: Standardized CSS `.screen` states (display: flex/none) to ensure rock-solid visibility management across all mobile devices.

## v40.31 - Logo Instant Display & Layout Lock (2026-03-19)
- **Eliminated Layout Shift**: Assigned fixed dimensions to the start logo in CSS, preventing other elements (like the title) from shifting when the logo loads.
- **Logo HTML Preloading**: Added `<link rel="preload">` in the HTML head to ensure the logo is requested first, making it appear instantly alongside the background.
- **Removed Entry Animation**: Fully removed the fading entry animation from the start overlay to ensure a rock-solid, non-sequential start-up experience.

## v40.30 - Unified Start & Layout Refactor (2026-03-18)
- **Unified Start Screen**: Merged the redundant Login screen into the Start screen. Users can now enter their nickname and start the game with a single click, resolving the "screen appears twice" issue.
- **"No Gap" Layout Refactor**: Applied the new standard layout across the game. Removed all top/bottom safe-area paddings and margins to force the game to fill the entire screen, sticking to the system edges.
- **Optimized Board Scaling**: Recalculated available height (totalH - header - hud - controls) to maximize the Tetris board size while maintaining perfect alignment with mobile controls.
- **Cleaned Up Logic**: Removed the legacy `login-screen` overlay and simplified the start-up sequence in `js/game.js`.

## v35.0 - Character Block Redesign (2026-03-08)
- **User-Designed Character Blocks**: Replaced all core pieces with high-quality rounded character assets provided by the user.
- **Round-Box Integration**: Confirmed that the rounded background is now part of the asset images themselves, allowing for raw image rendering without programmatic box borders.
- **Cleanup of Redundant Assets**: Removed all legacy (non-rounded) character files and normalized the character pool.
- **Improved pieces mapping**: Ensured the fixed pieces (I, J, L, O, S, T, Z) correctly point to the premium rounded redesigns.

## v34.0 - Master Stable Release (2026-03-05)
- **Ultimate Mobile Stability**: Resolved long-standing issues with Android/iOS layout shifting on app re-entry.
- **Android VisualViewport Support**: Added specialized handling for Android Chrome's address bar shifts.
- **Top Icon Positioning**: Restored original compact top-aligned icons while maintaining safe-area support.
- **Footer Refinement**: Removed large backgrounds below icons, providing a clean transparent aesthetic while preventing block-icon overlap.
- **Final Refactoring**: Cleaned up event listeners and layout logic for long-term maintenance.

## v33.0-overlap-fix (2026-03-05)
- **Natural Layout Flow**: Reverted mobile controls to relative positioning within the flex flow. This naturally seats the board above the icons, preventing any overlap while keeping the background transparent as requested.
- **Accurate Margin**: Recalculated board boundaries to align perfectly with the invisible control row.

## v32.0-notch-support (2026-03-05)
- **Safe Area Support**: Added `env(safe-area-inset-top)` to the top header to prevent icons from being cut off by the camera notch or status bar on high-resolution phones.
- **Dynamic Header**: Adjusted header height to be flexible based on the device's safe area.

## v28.0-stable-rollback (2026-03-05)
- **Full Layout Rollback**: Completely removed the experimental "Absolute Lock" and "Settle Loop" systems that were failing on app re-entry.
- **Restored v19.3 Logic**: Returned to the last known stable layout configurations:
    - Board aligned to `center` (not flush bottom).
    - Mobile controls restored to `70px` height with standard safe-area padding.
    - Simple, standard `resize` listeners without complex loops.
- **Simplified JS**: Removed the manual subtraction of header/footer heights, reverting to `getBoundingClientRect()` which proved more stable in earlier builds.

## v27.0-bulletproof-reentry (2026-03-05)
- **Bulletproof dvh Calculation**: Switched from `window.innerHeight` to `appContainer.offsetHeight` for board size calculations. This ensures the layout always respects the CSS `100dvh` locking, even when the browser address bar shifts.
- **Settle Loop System**: Implemented an intensive re-calculation loop (settle loop) that triggers 5 times over 1 second when the app is focused or made visible. This overcomes mobile browser delays in reporting correct dimensions after app re-entry.
- **Enhanced Listeners**: Added `pageshow` and `focus` event listeners to catch every possible way a user can return to the game.

## v26.0-absolute-lock (2026-03-05)
- **Absolute Height Calculation**: Overhauled the layout engine to calculate board size by manually subtracting UI elements from window height. This prevents "shifting" or "disappearing" icons on all mobile devices.
- **Visibility Sync**: Added a listener to force layout re-calculation when the app is re-entered from the background.
- **Ultra-Slim UI**: Reduced mobile controls height to 55px to maximize play area and ensure compatibility with small screens.
- **Short Gap Restored**: Maintained the flush connection between the board and controls.

## v22.0-ultra-stable (2026-03-05)
- **Ultra-Stable Character Rendering**: Completely overhauled the block drawing logic to be ultra-resilient, ensuring characters appear even if the browser has slight delays in reporting image status.
- **Mobile Layout Lockdown**: Removed all dynamic safety-area paddings that caused the bottom icons to disappear on some phones. Locked the controls to a fixed 70px height.
- **Path Normalization**: Optimized the image mapping system to handle all premium assets with maximum compatibility.

## v20.1-ui-polish (2026-03-05)
- **UI Refinement**: Increased the font size of the rotation icon (`↻`) in mobile controls to make it more prominent and easier to see.
- **Layout Integrity**: Ensured the button background box remains the same size to maintain layout consistency.

## v1.9.3-layout-fix (2026-03-05)
- **Bottom Gap Elimination**: Adjusted the game board layout to sit flush with the bottom mobile controls, maximizing playing space.
- **Robust Image Loading**: Improved the character rendering logic to be more permissive, ensuring character images appear even during slow initial loads on mobile.
- **Code Cleanup**: Removed duplicate definitions and optimized the animation loop.

## v1.8.0-blind-mode (2026-03-05)
- **Preview-Free Gameplay**: 
  - Completely removed the 'Next' block preview logic to increase difficulty and suspense.
  - Disabled the 'Ghost Piece' (landing shadow) as per user request to allow for a pure, skill-based experience.
  - No information about future blocks or exact landing positions is now shown to the player.

## v1.7.0-sharp-square (2026-03-05)
- **Sharp Square Block Design**: 
  - Removed all rounded corner (clipping) logic from game blocks.
  - Blocks now render as perfect squares to showcase the newly uploaded premium assets exactly as they are.
  - Optimized rendering performance by simplified block drawing logic.

## v1.6.0-premium (2026-03-05)
- **Premium 3D Character Asset Launch**: 
  - Integrated the new 3D-style fruit rabbit characters into all game modules.
  - Refined the character pool to precisely match the updated asset filenames (lowercase normalization).
  - Added new characters like **'lemon'** and others to the pool for even more variety.
  - Verified that Strawberry, Yuzu, and Kiwi remain as the core fixed characters.

## v1.5.0-mega-pool (2026-03-05)
- **Massive Character Expansion**: 
  - Expanded the `CHARACTER_POOL` to over 60 different fruit rabbit variations.
  - The game now dynamically cycles through a massive variety of characters as you progress through stages.
  - Prepared the system for the upcoming premium character redesign (matching the new 3D-style rabbit design).

## v1.4.1-final (2026-03-05) - *DROP BUTTON FIXED*
- **Critical Control Fix**:
  - **DROP Button Recovery**: Fixed the missing event listener for the Hard Drop button in mobile controls. It now functions correctly on all devices.
- **Stable Deployment**:
  - Confirmed all Stage 10+ features and layout stability from v1.4.0.
  - Project structure remains clean and organized.

## v1.4.0-ultimate (2026-03-05) - *FINAL STABLE BUILD*
- **Stage 10+ Recovery & Features**:
  - **Puzzle Mode Enabled**: Stage 10+ now correctly triggers the Drag-and-Drop Puzzle mode.
  - **Character Cycling System**: Implemented dynamic sprite swapping for non-fixed pieces (I, S, T, Z) per stage (Apple, Grape -> Mango, Pineapple, etc.).
  - **Fixed Characters**: **Strawberry (O)**, **Yuzu (J)**, and **Kiwi (L)** remain constant across all stages as per user request.
  - **Stage Intro UI**: Restored full-screen intro overlays for stage transitions (Stages 1, 2, 5, 10).
- **Core Stability**:
  - Maintained all v1.3.0 layout fixes (Bottom icons visibility, Canvas scaling).
  - Cleaned up image asset paths in `js/game.js` and `index.html` to point to `assets/`.

## v1.3.0-stable (2026-03-05) - *CURRENT BEST VERSION*
- **Final Layout Stability**:
  - **Fixed Mobile Overlap**: Bottom icons now have `z-index: 1000` and `70px` fixed height to prevent them from vanishing or being covered.
  - **Corrected Block Descent**: Fixed canvas scaling logic in `js/game.js` that caused blocks to go below the visible area.
  - **Compact Top HUD**: Unified STAGE/SCORE/LINES/LEVEL into a single row with minimal vertical spacing for a larger game field.
- **Project Organization**:
  - Moved ALL image assets into an `assets/` directory for a clean root structure.
  - Updated all internal paths in `index.html` and `js/game.js`.
  - Confirmed and verified on multiple mobile resolutions.

## v1.2-major (2026-03-05)
- **Massive Stage Upgrade**:
  - **Stage 1**: Classic Tetris with **Dynamic Combo System** (Floating "COMBO X" effects).
  - **Stage 2**: Added **Gem-encrusted blocks** with shimmering overlays for bonus points.
  - **Stage 3+**: Introduced **Drag-and-Drop Puzzle Mode** (Block Blast style).
- **Core Improvements**:
  - Implemented `PuzzleEngine` inside the monolithic script.
  - Added interaction logic for tray-to-board piece placement.
  - Enhanced visual performance of floating effects.

## v1.1-organized (2026-03-05)
- **Features**: 
  - Added **Flip (뒤집기)** function.
  - Enlarged control symbols for better visibility.
- **Design**:
  - Swapped header and start screen logos to **fruitrabbitlogo02.png**.
- **Organization**:
  - Moved monolithic logic into `js/game.js`.
  - Moved legacy/redundant modular files to `legacy_code/`.
  - Kept extra fruit assets for future game variety extensions.

## v1.0 (2026-03-04)
- Initial release with standard Tetris mechanics and fruit-themed blocks.
