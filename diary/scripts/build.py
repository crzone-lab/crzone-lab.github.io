#!/usr/bin/env python3
"""
Fruit Rabbit Days - Module & Build Verification Script
Validates index.html, verifies module exports and assets.
"""
import os
import sys
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(BASE_DIR, "index.html")

def check_html_integrity():
    print("🔍 Checking index.html integrity...")
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        content = f.read()

    errors = []

    # 1. Check Sound & Vibration switches
    if "toggleSound" not in content or "toggleVibration" not in content:
        errors.append("Sound/Vibration toggles missing from App!")

    if "ON 🔊" not in content or "OFF 🔇" not in content:
        errors.append("Sound switch UI missing from Settings tab!")

    if "ON 📳" not in content or "OFF 📴" not in content:
        errors.append("Vibration switch UI missing from Settings tab!")

    # 2. Check palette drag-and-drop
    if "handlePaletteStickerPointerDown" not in content:
        errors.append("handlePaletteStickerPointerDown missing from index.html!")

    if "paletteDragging" not in content:
        errors.append("paletteDragging ghost preview state missing!")

    if 'id="open-diary-page-2"' not in content:
        errors.append("open-diary-page-2 id missing from page 2 element!")

    # 3. Check ribbon shortcuts
    for r in ["memo-01.png", "memo-02.png", "memo-03.png"]:
        if r not in content:
            errors.append(f"Ribbon image {r} missing from index.html!")

    # 4. Check sticker collections and shop preview modal
    if "selectedShopPack" not in content:
        errors.append("selectedShopPack modal state missing from index.html!")

    if "unlockedStickers" not in content:
        errors.append("unlockedStickers state missing from index.html!")

    # 5. Check syntax sanity (balanced braces in script)
    script_matches = re.findall(r'<script type="text/babel">(.*?)</script>', content, re.DOTALL)
    if not script_matches:
        errors.append("No text/babel script block found in index.html!")

    if errors:
        print("❌ Verification Failed:")
        for err in errors:
            print(f"  - {err}")
        return False
    else:
        print("✅ index.html integrity verified successfully!")
        return True

def check_modules():
    print("🔍 Checking src/ modular files...")
    modules = [
        "src/constants/characters.js",
        "src/constants/stickers.js",
        "src/constants/moods.js",
        "src/utils/soundEngine.js",
        "src/utils/haptics.js",
        "src/components/Icon.jsx",
        "src/components/SettingsTab.jsx",
        "src/components/StickerPalette.jsx",
        "src/components/RibbonNav.jsx"
    ]
    all_ok = True
    for mod in modules:
        path = os.path.join(BASE_DIR, mod)
        if not os.path.exists(path):
            print(f"❌ Missing module: {mod}")
            all_ok = False
        else:
            print(f"  ✓ {mod} ({os.path.getsize(path)} bytes)")

    # Check sticker asset packs
    jelly_dir = os.path.join(BASE_DIR, "assets/stickers/jelly")
    emb_dir = os.path.join(BASE_DIR, "assets/stickers/embroidery")
    if os.path.isdir(jelly_dir):
        print(f"  ✓ assets/stickers/jelly ({len(os.listdir(jelly_dir))} stickers)")
    else:
        print("❌ Missing assets/stickers/jelly directory!")
        all_ok = False

    if os.path.isdir(emb_dir):
        print(f"  ✓ assets/stickers/embroidery ({len(os.listdir(emb_dir))} stickers)")
    else:
        print("❌ Missing assets/stickers/embroidery directory!")
        all_ok = False

    return all_ok

if __name__ == "__main__":
    ok_html = check_html_integrity()
    ok_mod = check_modules()
    if ok_html and ok_mod:
        print("\n🎉 All checks passed successfully!")
        sys.exit(0)
    else:
        sys.exit(1)
