# 📸 Standalone & Frozen PhotoZone Integration Guide
**Version: v6.5.0 (Bug-Free Master Spec)**

This directory contains the **frozen, bug-free standalone master codebase** of the Photo Zone engine. You can copy these files into any new or existing game project to immediately enable a robust camera photo-card creation feature.

---

## 🛠️ What We Solved & Where Modifications Were Made

Over multiple iterations, we addressed several critical device-specific and logical bugs. Here is a breakdown of what was modified and why:

### 1. 📐 The "Sticker Squashing & Growth" Bug
- **Location**: `capture()` method.
- **Problem**: In previous versions, when capturing the combined photo, stickers would either stretch, squash, or grow much larger than their placement because the CSS canvas aspect ratio didn't align with the camera feed.
- **Fix**: Implemented **Uniform Aspect Scaling Matrix**.
  ```javascript
  const scale = canvas.width / lRect.width;
  ctx.scale(sc * scale, sc * scale); // Forced square uniform scale
  ```
  Stickers are drawn relative to a `150px` layout center pivot (`-75px, -75px`), completely eliminating squashing.

### 2. 🔲 High-Resolution Square Crop (1080x1080)
- **Location**: `capture()` method.
- **Problem**: Camera feeds come in different aspect ratios (4:3 portrait, 16:9 landscape). This caused output images to look distorted or have large black borders.
- **Fix**: Programmed a **Center-Crop crop algorithm**. It calculates the shortest dimension of the video feed, crops a perfect square from the center, and projects it to a standard high-resolution `1080x1080` canvas.

### 3. 📱 iOS Safari Camera Frozen Track Loop
- **Location**: `startCamera()`, `stopCamera()` and `close()`.
- **Problem**: Opening/closing the camera repeatedly or switching front/back cams on iOS Safari would freeze the hardware stream, leading to a permanent black camera screen.
- **Fix**: Added explicit **Hardware Release Track Destruction**:
  ```javascript
  this.stream.getTracks().forEach(track => {
      track.enabled = false;
      track.stop(); // Force browser release
  });
  ```
  Also added `playsinline` and a fallback touch gesture listener (`tapToPlay`) to bypass Safari's strict auto-play security blocks.

### 4. 🔗 Restoring Game Layouts (`previousLayout`)
- **Location**: `open()` and `close()`.
- **Problem**: Opening the camera screen would hide game screens, but closing it would sometimes leave the game layout broken, showing a blank black screen or overlapping login pages.
- **Fix**: Added **Dynamic Visibility Recording**. It lists all active element IDs before opening, hides them, and restores **exactly those elements** with their correct CSS display properties (`flex` or `block`) upon closing.

---

## 📦 How to Use This in New Games

Follow these 3 simple steps to integrate this Photo Zone in any new game:

### Step 1: Copy the Code
Copy the following files into your new project's asset directory:
- `PhotoZoneManager.js` ➡️ `js/photo-zone.js`
- `photo-zone.css` ➡️ `css/photo-zone.css`

### Step 2: Add HTML Structure
Paste this HTML template inside your main `index.html` file (usually inside the `<body>` element):
```html
<div id="photo-zone-screen" class="hidden">
    <div class="photo-zone-container">
        <!-- Header -->
        <div class="photo-header">
            <span class="photo-title">PHOTO ZONE</span>
            <div class="header-group">
                <button class="header-icon-btn-3d icon-flip"></button>
                <button class="header-icon-btn-3d icon-close"></button>
            </div>
        </div>

        <!-- Live Camera / Render -->
        <div class="camera-wrapper">
            <video id="camera-preview" autoplay playsinline muted></video>
            <div id="sticker-layer"></div>
            <canvas id="photo-render-canvas"></canvas>
        </div>

        <!-- Sticker Shelf Selection -->
        <div class="sticker-shelf">
            <div id="sticker-list" class="sticker-list"></div>
        </div>

        <!-- Capture / Control Buttons -->
        <div class="photo-controls">
            <button class="capture-btn-3d pz-capture-btn"></button>
            <button class="save-btn-3d pz-save-btn hidden">저장하기</button>
            <button class="retake-btn-3d pz-retake-btn hidden">다시찍기</button>
        </div>
    </div>
</div>
```

### Step 3: Initialize in JS
Configure your sticker paths and instantiate the manager:
```javascript
// 1. Declare available stickers
window.PHOTO_ZONE_CONFIG = {
    basePath: './assets/stickers/',
    stickers: [
        { file: 'sticker1.png' },
        { file: 'sticker2.png' },
        { file: 'sticker3.png' }
    ]
};

// 2. Instantiate and bind to a camera icon/button
const photoZone = new PhotoZoneManager(yourGameInstance);

document.getElementById('camera-icon-button').addEventListener('click', () => {
    photoZone.open();
});
```

---

## 🔒 Code-Lock / Protection Notice
To maintain 100% stability, **never modify the core drawing metrics in `capture()` or hardware release methods in `close()`.** If you need custom layouts, restrict changes exclusively to the stylesheet `photo-zone.css`.
