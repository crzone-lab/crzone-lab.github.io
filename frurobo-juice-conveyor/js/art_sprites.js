// ============================================================================
//  art_sprites.js — pre-rendered 3D toy-mecha sprite atlas (bugs + generals)
//  Every sprite is a transparent WebP cut out from a top-down 3D render.
//  When a sprite is missing, art_bugs.js / art_generals.js fall back to the
//  procedural canvas drawings.
// ============================================================================

export const BUG_SPRITE_FILES = {
  ant: 'assets/bugs/ant.webp',
  ladybug: 'assets/bugs/ladybug.webp',
  bee: 'assets/bugs/bee.webp',
  beetle: 'assets/bugs/beetle.webp',
  mantis: 'assets/bugs/mantis.webp',
  spider: 'assets/bugs/spider.webp',
  firefly: 'assets/bugs/firefly.webp',
  locust: 'assets/bugs/locust.webp',
  ram: 'assets/bugs/ram.webp',
  scorpion: 'assets/bugs/scorpion.webp',
  // corrupted fruit & shadow monsters (3×3 evil sheet, original art cut-outs)
  ladyevil: 'assets/monsters/ladyevil.webp',
  thorn: 'assets/monsters/thorn.webp',
  pineevil: 'assets/monsters/pineevil.webp',
  hornworm: 'assets/monsters/hornworm.webp',
  straw_evil: 'assets/monsters/straw_evil.webp',
  avocado_evil: 'assets/monsters/avocado_evil.webp',
  durian_evil: 'assets/monsters/durian_evil.webp',
  blotfruit: 'assets/monsters/blotfruit.webp',
  darkslime: 'assets/monsters/darkslime.webp',
};

export const GENERAL_SPRITE_FILES = {
  stag: 'assets/generals/stag.webp',
  hercules: 'assets/generals/hercules.webp',
  queen: 'assets/generals/queen.webp',
};

export const bugSprites = {};
export const generalSprites = {};
const bugSilhouettes = {};
const generalSilhouettes = {};

// white silhouette of the sprite (used for hit flashes)
function makeSilhouette(img, tint = '#FFFFFF') {
  try {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = tint; x.fillRect(0, 0, c.width, c.height);
    return c;
  } catch (e) { return null; }
}

function loadInto(map, sils, files) {
  return Promise.all(Object.entries(files).map(([key, src]) => new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      map[key] = im;
      const s = makeSilhouette(im, '#FFFFFF'); if (s) sils[key] = s;
      res(true);
    };
    im.onerror = () => res(false);
    im.src = src;
  })));
}

export function loadSprites() {
  return Promise.all([
    loadInto(bugSprites, bugSilhouettes, BUG_SPRITE_FILES),
    loadInto(generalSprites, generalSilhouettes, GENERAL_SPRITE_FILES),
  ]);
}

export function getBugSprite(type) {
  const im = bugSprites[type];
  return im && im.complete && im.naturalWidth ? im : null;
}
export function getBugSilhouette(type) { return bugSilhouettes[type] || null; }
export function getGeneralSprite(id) {
  const im = generalSprites[id];
  return im && im.complete && im.naturalWidth ? im : null;
}
export function getGeneralSilhouette(id) { return generalSilhouettes[id] || null; }
