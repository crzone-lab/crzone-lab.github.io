// Pastel 2D Menu Item Renderer:
// L1 = 100% Original Fruit Rabbit PNG (Absolute Rule #1)
// L2~L8 = Crisp, appetizing pastel vector illustrations matching the cafe palette
import { FAMILIES } from '../data/gameData.js';
import { assetRegistry } from './AssetRegistry.js';

const FAMILY_MAP = Object.fromEntries(FAMILIES.map((f) => [f.id, f]));

export function renderItemVisual(item) {
  if (!item) return '';
  if (item.isLuckyGift) {
    const customGift = assetRegistry.getUiArt('ui_lucky_gift');
    if (customGift) {
      return `<div class="item-art lucky-gift-art"><img src="${customGift}" alt="Lucky Gift" class="rabbit-sprite" draggable="false" /></div>`;
    }
    return `
      <div class="item-art lucky-gift-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <circle cx="32" cy="32" r="28" fill="#FFF7D6" stroke="#F5B82E" stroke-width="3"/>
          <rect x="17" y="27" width="30" height="22" rx="5" fill="#F7B9C4"/>
          <rect x="14" y="21" width="36" height="9" rx="4" fill="#FF7E9D"/>
          <rect x="29" y="21" width="6" height="28" fill="#FFE066"/>
          <path d="M32 21 C24 12, 16 18, 25 21 Z" fill="#FFE066"/>
          <path d="M32 21 C40 12, 48 18, 39 21 Z" fill="#FFE066"/>
        </svg>
      </div>`;
  }

  const fam = FAMILY_MAP[item.family] || FAMILIES[0];
  const c = fam.color;
  const soft = fam.bgSoft;
  const acc = fam.accent;

  // L1: Original Fruit Rabbit PNG untouched!
  if (item.tier === 1) {
    return `
      <div class="item-art tier-1-art">
        <img src="${fam.rabbitImg}" alt="${fam.nameEn}" class="rabbit-sprite" draggable="false" />
      </div>`;
  }

  // L2~L8: Drop-in custom PNG/WebP art if provided by user!
  const customMenuSrc = assetRegistry.getMenuItemArt(item.family, item.tier);
  if (customMenuSrc) {
    return `
      <div class="item-art tier-${item.tier}-art">
        <img src="${customMenuSrc}" alt="${fam.nameEn} L${item.tier}" class="rabbit-sprite" draggable="false" />
      </div>`;
  }

  // L2: Sliced Fruit Cup
  if (item.tier === 2) {
    return `
      <div class="item-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <ellipse cx="32" cy="52" rx="18" ry="5" fill="#E8D4B7"/>
          <path d="M16 26 L48 26 L43 52 Q32 56 21 52 Z" fill="#FFFFFF" stroke="#E5C89E" stroke-width="2"/>
          <circle cx="26" cy="24" r="9" fill="${c}"/>
          <circle cx="38" cy="24" r="9" fill="${acc}"/>
          <circle cx="32" cy="18" r="8" fill="${c}"/>
          <ellipse cx="32" cy="28" rx="16" ry="4" fill="${soft}" opacity="0.85"/>
        </svg>
      </div>`;
  }

  // L3: Fresh Juice Glass with Straw
  if (item.tier === 3) {
    return `
      <div class="item-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <line x1="38" y1="8" x2="34" y2="26" stroke="#FF8FA3" stroke-width="4" stroke-linecap="round"/>
          <path d="M19 20 L45 20 L42 53 Q32 57 22 53 Z" fill="#FFFFFF" stroke="#DCEBF7" stroke-width="2.5"/>
          <path d="M21 26 L43 26 L40.5 51 Q32 54 23.5 51 Z" fill="${c}"/>
          <circle cx="44" cy="20" r="7" fill="${acc}" stroke="#FFF9EC" stroke-width="2"/>
          <rect x="24" y="31" width="4" height="14" rx="2" fill="#FFFFFF" opacity="0.45"/>
        </svg>
      </div>`;
  }

  // L4: Fresh Pack Juice Carton
  if (item.tier === 4) {
    return `
      <div class="item-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <rect x="17" y="21" width="30" height="35" rx="6" fill="${soft}" stroke="${c}" stroke-width="2.2"/>
          <polygon points="17,22 32,10 47,22" fill="${c}"/>
          <rect x="22" y="28" width="20" height="18" rx="4" fill="#FFFFFF"/>
          <circle cx="32" cy="37" r="6" fill="${c}"/>
          <circle cx="35" cy="34" r="2.5" fill="${acc}"/>
          <line x1="40" y1="7" x2="36" y2="16" stroke="#C8A46A" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </div>`;
  }

  // L5: Cake / Popsicle Dessert
  if (item.tier === 5) {
    return `
      <div class="item-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <ellipse cx="32" cy="53" rx="23" ry="6" fill="#F5E2C3"/>
          <rect x="14" y="30" width="36" height="22" rx="6" fill="#FFF9EC" stroke="#E5C089" stroke-width="2"/>
          <rect x="14" y="38" width="36" height="6" fill="${c}" opacity="0.85"/>
          <path d="M13 31 Q20 23 26 30 Q32 22 38 30 Q44 23 51 31 Z" fill="#FFFFFF"/>
          <circle cx="32" cy="21" r="7" fill="${c}"/>
          <ellipse cx="36" cy="17" rx="4" ry="2.2" fill="${acc}" transform="rotate(-25 36 17)"/>
        </svg>
      </div>`;
  }

  // L6: Snowy Bingsu Bowl
  if (item.tier === 6) {
    return `
      <div class="item-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <path d="M14 35 Q32 8 50 35 Z" fill="#FFFFFF" stroke="#DCEBF7" stroke-width="2"/>
          <path d="M18 33 Q32 16 46 33 Z" fill="${soft}"/>
          <circle cx="25" cy="29" r="5" fill="${c}"/>
          <circle cx="39" cy="29" r="5" fill="${c}"/>
          <circle cx="32" cy="20" r="6" fill="${acc}"/>
          <path d="M12 34 L52 34 Q49 53 32 54 Q15 53 12 34 Z" fill="${c}"/>
          <ellipse cx="32" cy="54" rx="12" ry="3" fill="#C8A46A"/>
        </svg>
      </div>`;
  }

  // L7: Signature Cafe Tray Set
  if (item.tier === 7) {
    return `
      <div class="item-art tier-7-art">
        <svg viewBox="0 0 64 64" class="item-svg">
          <ellipse cx="32" cy="49" rx="27" ry="9" fill="#C8A46A"/>
          <ellipse cx="32" cy="47" rx="23" ry="6.5" fill="#FDF3DE"/>
          <rect x="14" y="21" width="15" height="24" rx="4" fill="${c}"/>
          <rect x="17" y="14" width="3" height="8" rx="1.5" fill="#FFF"/>
          <rect x="33" y="28" width="19" height="17" rx="5" fill="#FFF9EC" stroke="${c}" stroke-width="2"/>
          <circle cx="42.5" cy="25" r="5.5" fill="${c}"/>
          <polygon points="32,7 34.5,12 40,12.5 35.8,16 37,21 32,18 27,21 28.2,16 24,12.5 29.5,12" fill="#FFD166"/>
        </svg>
      </div>`;
  }

  // L8: Gold Royal Set
  return `
    <div class="item-art tier-8-art">
      <svg viewBox="0 0 64 64" class="item-svg">
        <circle cx="32" cy="34" r="26" fill="#FFF5CC" stroke="#F5B82E" stroke-width="3"/>
        <ellipse cx="32" cy="49" rx="22" ry="7" fill="#F5B82E"/>
        <rect x="17" y="28" width="30" height="18" rx="6" fill="${c}"/>
        <rect x="17" y="34" width="30" height="5" fill="#FFE066"/>
        <polygon points="20,25 24,12 32,20 40,12 44,25" fill="#FFD166" stroke="#E09F1F" stroke-width="1.5"/>
        <circle cx="32" cy="12" r="3" fill="#FF5D8F"/>
      </svg>
    </div>`;
}
