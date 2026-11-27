# Mellow Fruit Rabbit Version History

## v11.9.1 - Direct Gallery Entry Release (2026-05-22)
- **Removed Intermediate Login Screen**: Deprecated `#login-screen` from `index.html` as requested by the user, providing a seamless click-and-play user experience.
- **Enabled Direct Template Entry**: Modified `btn-start` and old start controllers in `js/app.js` to immediately log guest users in under '친구' identity and transition directly into the Coloring Book Stage Gallery without asking for names or contact info.

## v11.9.0 - Login Screen Restore & Integration Build (2026-05-22)
- **Restored Missing Login Screen**: Re-engineered `index.html` to restore the `#login-screen` section that was completely missing. The login section matches the exact 3D compact styling (`.login-compact`) set up in `css/style.css`.
- **Re-established DOM Event Bindings**: Fully wired the interactive guest controls (`user-name` artist identity field, optional `user-phone` input, and `btn-login` submit button) to prevent screen blockades and enable smooth transitions into the template gallery.
- **Wired Policy & Data Links**: Re-bound the terms/privacy popups (`login-terms-link`, `login-privacy-link`) and offline registry cleaner (`delete-data-btn`), rendering them active and stable.

## v11.8.0 - PC Layout Fix & Logo Preloader Stability Build (2026-05-22)
- **Resolved PC Screen Collapse**: Corrected the layout collapse on display widths over `480px` by defining an explicit smartphone bezel layout (`96vh` height, dynamic `9:19.5` aspect ratio width) for `#app-container`. The viewport is now perfectly centered on PC displays.
- **Fixed Preloader 404 & Spaced Filenames**: Renamed the raw logo files with spaces (`mellow fruitrabbit logoX.png`) to standardized underscore formats (`mellow_fruitrabbit_logoX.png`). This completely clears the 404 network warnings and console errors on initial load, restoring full rendering stability.
- **Cleaned Up Workspace Assets**: Removed duplicate and redundant backup files (`mellow_master.html`) in the production directories and purged legacy scratch version directories (`mellow-fruit-rabbit-v1` ~ `v31`) to optimize size.
- **Unified Version Strings**: Standardized the system title, stylesheet cache busters, page version tags, and version manifests under build `v11.8.0`.

## v11.7.1 - Final Premium Release (2026-04-22)
- **High-Definition Volumetric Coloring Engine**: Re-engineered core coloring mechanics to support iPad stylus/pencil sensitivity and realistic stroke blending.
- **Universal Mobile Scaling**: Switch board containers to use environment safe-area offsets and custom viewport heights (`--vh` computed dynamically).
- **Draggable Compact Footer**: Redesigned the brush palette and sliders to snap automatically on phablets and smaller devices to save screen estate.

## v11.6.7 - Photo Zone & Navigation Upgrades (2026-03-15)
- **Enhanced Photo Zone**: Restored dual-camera switching functionality, standardizing shutter audio triggers and premium glassmorphism buttons.
- **Local Storage guest session management**: Improved persistent offline saving for guest accounts.

## v1.0.0 - Initial Launch (2025-12-01)
- Core coloring book mechanics, 14 initial fruit rabbit coloring template stages, and interactive offline saving.
