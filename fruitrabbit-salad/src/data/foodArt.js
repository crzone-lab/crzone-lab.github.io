// Crisp Pastel 2D Faceless Vector Food Art for all 34 Ingredients (NO faces, NO rabbits!)
// Automatically falls back to custom PNGs in assets/ingredients/{group}/ing_{id}.png when supplied.

function svgUrl(body, w = 100, h = 100) {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
}

const FOOD_SVGS = {
  // Vegetables (10)
  romaine: svgUrl(`<ellipse cx="36" cy="54" rx="22" ry="34" transform="rotate(-18 36 54)" fill="#A8C66C"/><ellipse cx="64" cy="54" rx="22" ry="34" transform="rotate(18 64 54)" fill="#8DB354"/><ellipse cx="50" cy="48" rx="20" ry="34" fill="#BBD87D"/><path d="M50 22v58M36 30l6 44M64 30l-6 44" stroke="#E8F3CC" stroke-width="4" stroke-linecap="round"/>`),
  cabbage: svgUrl(`<circle cx="50" cy="54" r="36" fill="#CFE2B2"/><circle cx="50" cy="50" r="30" fill="#E4F0D0"/><path d="M28 48c10-14 34-14 44 0M30 60c12-10 28-10 40 0M36 36c8-6 20-6 28 0" fill="none" stroke="#9BB874" stroke-width="4" stroke-linecap="round"/>`),
  spinach: svgUrl(`<ellipse cx="36" cy="56" rx="18" ry="28" transform="rotate(-15 36 56)" fill="#4D7A3C"/><ellipse cx="64" cy="48" rx="18" ry="28" transform="rotate(16 64 48)" fill="#5E8C4A"/><ellipse cx="50" cy="40" rx="18" ry="26" fill="#6DA156"/><path d="M50 32v52M38 56l12 20M62 48l-12 20" stroke="#97C47B" stroke-width="3.5" stroke-linecap="round"/>`),
  broccoli: svgUrl(`<rect x="42" y="54" width="16" height="32" rx="7" fill="#A5C97B"/><circle cx="34" cy="44" r="18" fill="#467334"/><circle cx="66" cy="44" r="18" fill="#4E7B3A"/><circle cx="50" cy="32" r="20" fill="#5D9046"/><circle cx="44" cy="28" r="5" fill="#7AB060"/><circle cx="60" cy="38" r="4" fill="#7AB060"/>`),
  cherry_tomato: svgUrl(`<circle cx="34" cy="64" r="17" fill="#E4595C"/><circle cx="66" cy="62" r="17" fill="#D94448"/><circle cx="50" cy="38" r="18" fill="#F0686B"/><circle cx="44" cy="32" r="4.5" fill="#FFB3B5"/><circle cx="29" cy="58" r="4" fill="#FFB3B5"/><path d="M50 20l-5-7m5 7l6-6m-6 6v-8" stroke="#5E8C4A" stroke-width="3.5" stroke-linecap="round"/>`),
  cucumber: svgUrl(`<circle cx="36" cy="58" r="22" fill="#6EA352"/><circle cx="36" cy="58" r="17" fill="#CFE8B4"/><circle cx="64" cy="44" r="22" fill="#7FB562"/><circle cx="64" cy="44" r="17" fill="#E3F2D0"/><circle cx="64" cy="44" r="6" fill="#B5D692"/><circle cx="36" cy="58" r="5" fill="#A6CB82"/>`),
  carrot: svgUrl(`<path d="M26 76L62 24c5-6 14-2 16 4s1 14-5 19L36 82c-5 4-13-1-10-6z" fill="#F0923C"/><path d="M44 48l10 8M36 60l9 7M53 36l9 7" stroke="#FFD09B" stroke-width="3" stroke-linecap="round"/><path d="M70 26l10-12M74 30l14-4M66 22l2-13" stroke="#5E8C4A" stroke-width="4" stroke-linecap="round"/>`),
  bell_pepper: svgUrl(`<rect x="24" y="26" width="22" height="54" rx="11" fill="#E4595C"/><rect x="52" y="22" width="24" height="58" rx="12" fill="#F7D046"/><rect x="38" y="30" width="22" height="52" rx="11" fill="#F29B38"/><path d="M49 24c0-8 6-10 9-10" fill="none" stroke="#5E8C4A" stroke-width="4.5" stroke-linecap="round"/>`),
  beet: svgUrl(`<circle cx="52" cy="56" r="28" fill="#A83A63"/><circle cx="52" cy="56" r="20" fill="#C94E7A"/><circle cx="52" cy="56" r="12" fill="#A83A63"/><circle cx="52" cy="56" r="5" fill="#E585A6"/><ellipse cx="64" cy="24" rx="10" ry="6" transform="rotate(-30 64 24)" fill="#5E8C4A"/>`),
  avocado: svgUrl(`<ellipse cx="50" cy="52" rx="28" ry="38" fill="#5A8338"/><ellipse cx="50" cy="52" rx="23" ry="33" fill="#C4DE78"/><ellipse cx="50" cy="56" rx="16" ry="22" fill="#E3F0A8"/><circle cx="50" cy="60" r="11" fill="#8C593B"/><circle cx="47" cy="56" r="3" fill="#B5805E"/>`),

  // Fruits (10)
  watermelon: svgUrl(`<path d="M12 64a42 42 0 0 0 76 0L50 18z" fill="#5E9C4A"/><path d="M18 62a35 35 0 0 0 64 0L50 24z" fill="#E6F4D2"/><path d="M22 60a30 30 0 0 0 56 0L50 26z" fill="#F26D6D"/><circle cx="42" cy="52" r="2.8" fill="#3D2618"/><circle cx="56" cy="50" r="2.8" fill="#3D2618"/><circle cx="50" cy="63" r="2.8" fill="#3D2618"/><circle cx="36" cy="64" r="2.5" fill="#3D2618"/><circle cx="64" cy="63" r="2.5" fill="#3D2618"/>`),
  strawberry: svgUrl(`<path d="M50 86C30 82 22 58 26 40c3-12 14-16 24-16s21 4 24 16c4 18-4 42-24 46z" fill="#E4595C"/><path d="M36 26c6 6 22 6 28 0l-6-10-8 5-8-5z" fill="#6BBF59"/><circle cx="40" cy="46" r="2.3" fill="#FFE6A3"/><circle cx="54" cy="42" r="2.3" fill="#FFE6A3"/><circle cx="60" cy="56" r="2.3" fill="#FFE6A3"/><circle cx="46" cy="62" r="2.3" fill="#FFE6A3"/><circle cx="36" cy="60" r="2.3" fill="#FFE6A3"/>`),
  lemon: svgUrl(`<circle cx="50" cy="50" r="34" fill="#F7D046"/><circle cx="50" cy="50" r="28" fill="#FFF7CC"/><circle cx="50" cy="50" r="24" fill="#FCE068"/><path d="M50 26v48M26 50h48M33 33l34 34M67 33L33 67" stroke="#FFF7CC" stroke-width="3.5"/>`),
  kiwi: svgUrl(`<ellipse cx="50" cy="52" rx="32" ry="36" fill="#A17449"/><ellipse cx="50" cy="52" rx="27" ry="31" fill="#9CCB3B"/><ellipse cx="50" cy="52" rx="11" ry="14" fill="#E9F5BE"/><circle cx="50" cy="34" r="2.2" fill="#2F2418"/><circle cx="63" cy="42" r="2.2" fill="#2F2418"/><circle cx="64" cy="58" r="2.2" fill="#2F2418"/><circle cx="50" cy="70" r="2.2" fill="#2F2418"/><circle cx="36" cy="58" r="2.2" fill="#2F2418"/><circle cx="37" cy="42" r="2.2" fill="#2F2418"/>`),
  blueberry: svgUrl(`<circle cx="38" cy="58" r="18" fill="#5D61A3"/><circle cx="64" cy="56" r="18" fill="#6C6FB0"/><circle cx="50" cy="36" r="18" fill="#7D80C4"/><circle cx="44" cy="30" r="4.5" fill="#B8BBF0"/><circle cx="33" cy="52" r="4" fill="#A5A8E3"/><circle cx="50" cy="24" r="4" fill="#464982"/>`),
  orange: svgUrl(`<circle cx="50" cy="50" r="35" fill="#F29B38"/><circle cx="50" cy="50" r="29" fill="#FFF2D6"/><circle cx="50" cy="50" r="25" fill="#FFA842"/><path d="M50 25v50M25 50h50M32 32l36 36M68 32L32 68" stroke="#FFF2D6" stroke-width="3.5"/>`),
  apple: svgUrl(`<path d="M50 30c-16-8-30 6-28 28 2 18 14 28 28 24 14 4 26-6 28-24 2-22-12-36-28-28z" fill="#D9453F"/><path d="M50 34c-11-5-22 5-20 22 1 13 10 21 20 18z" fill="#FFF2D9"/><path d="M50 28c0-9 5-14 10-15" fill="none" stroke="#6E4B32" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="20" rx="8" ry="4.5" transform="rotate(-20 62 20)" fill="#6BBF59"/>`),
  grape: svgUrl(`<circle cx="38" cy="42" r="12" fill="#7A4E9B"/><circle cx="62" cy="42" r="12" fill="#8C5EB0"/><circle cx="50" cy="38" r="12" fill="#9A6BC0"/><circle cx="42" cy="58" r="12" fill="#8C5EB0"/><circle cx="58" cy="58" r="12" fill="#7A4E9B"/><circle cx="50" cy="72" r="12" fill="#9A6BC0"/><path d="M50 26V14m0 0l10 4" fill="none" stroke="#5E8C4A" stroke-width="4" stroke-linecap="round"/>`),
  peach: svgUrl(`<path d="M50 84C26 76 18 54 24 36c6-14 20-16 26-8 6-8 20-6 26 8 6 18-2 40-26 48z" fill="#F2A3A0"/><path d="M50 34c-6 14-6 30 0 46" fill="none" stroke="#DE7A78" stroke-width="3" stroke-linecap="round"/><ellipse cx="62" cy="22" rx="10" ry="5" transform="rotate(-24 62 22)" fill="#6BBF59"/>`),
  pineapple: svgUrl(`<circle cx="50" cy="58" r="28" fill="#F2C238"/><circle cx="50" cy="58" r="10" fill="#FFF3C4"/><path d="M50 30L38 14m12 16V10m0 20l12-16" stroke="#5E8C4A" stroke-width="5" stroke-linecap="round"/><path d="M32 58h36M50 40v36" stroke="#FCE07A" stroke-width="3"/>`),

  // Nuts & Toppings (8)
  almond: svgUrl(`<ellipse cx="38" cy="58" rx="13" ry="22" transform="rotate(-28 38 58)" fill="#C89A6A"/><ellipse cx="62" cy="54" rx="13" ry="22" transform="rotate(24 62 54)" fill="#B58454"/><ellipse cx="50" cy="44" rx="13" ry="22" fill="#D4A676"/><path d="M50 28v32" stroke="#A67446" stroke-width="2.5" stroke-linecap="round"/>`),
  walnut: svgUrl(`<circle cx="38" cy="50" r="20" fill="#A8764A"/><circle cx="62" cy="50" r="20" fill="#B88558"/><path d="M30 44c6-6 12-2 14 6M56 44c6-6 12-2 14 6M32 58c8 4 12-2 14-6M56 58c8 4 12-2 14-6" fill="none" stroke="#E5C59E" stroke-width="3" stroke-linecap="round"/>`),
  cashew: svgUrl(`<path d="M30 42c0-16 24-22 36-8 10 12 6 34-10 40-10 4-18-4-14-12 4-8 10-8 10-14 0-6-8-8-14-2-4 4-8 2-8-4z" fill="#EBD7AF" stroke="#D1B584" stroke-width="3"/>`),
  sunflower: svgUrl(`<ellipse cx="38" cy="56" rx="10" ry="18" transform="rotate(-24 38 56)" fill="#7A7356"/><ellipse cx="62" cy="56" rx="10" ry="18" transform="rotate(24 62 56)" fill="#8C8464"/><ellipse cx="50" cy="44" rx="11" ry="19" fill="#9E9674"/><path d="M50 28v32M45 32v24M55 32v24" stroke="#E8E2CE" stroke-width="2"/>`),
  feta: svgUrl(`<rect x="20" y="44" width="26" height="26" rx="6" fill="#F5F0E1" stroke="#DFD5BC" stroke-width="2.5"/><rect x="50" y="48" width="28" height="26" rx="6" fill="#FAF6EB" stroke="#DFD5BC" stroke-width="2.5"/><rect x="34" y="24" width="28" height="26" rx="6" fill="#FFFFFF" stroke="#E4DAC3" stroke-width="2.5"/>`),
  egg: svgUrl(`<ellipse cx="50" cy="52" rx="28" ry="35" fill="#FFFFFF" stroke="#EAE2D0" stroke-width="3"/><circle cx="50" cy="58" r="15" fill="#F7C948"/><circle cx="45" cy="53" r="4.5" fill="#FFF2A8"/>`),
  crouton: svgUrl(`<rect x="22" y="46" width="26" height="26" rx="6" transform="rotate(-10 35 59)" fill="#D9A05B"/><rect x="50" y="44" width="26" height="26" rx="6" transform="rotate(12 63 57)" fill="#C68B45"/><rect x="36" y="24" width="26" height="26" rx="6" transform="rotate(6 49 37)" fill="#E6B373"/>`),
  quinoa: svgUrl(`<circle cx="36" cy="56" r="10" fill="#EFE6CE"/><circle cx="52" cy="60" r="10" fill="#E3D7B8"/><circle cx="64" cy="52" r="10" fill="#F5EEDB"/><circle cx="44" cy="42" r="10" fill="#F5EEDB"/><circle cx="58" cy="38" r="10" fill="#E8DEC2"/><circle cx="50" cy="50" r="10" fill="#FFF9EA"/>`),

  // Dressings (6)
  olive_oil: svgUrl(`<rect x="38" y="16" width="24" height="12" rx="4" fill="#9E7B4F"/><path d="M40 28h20l10 18v34a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V46z" fill="#D4C24C"/><rect x="36" y="50" width="28" height="22" rx="5" fill="#FFF8DC"/><circle cx="50" cy="61" r="6" fill="#7FA646"/>`),
  balsamic: svgUrl(`<rect x="40" y="14" width="20" height="12" rx="4" fill="#C49A6C"/><path d="M42 26h16l10 20v34a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V46z" fill="#543342"/><rect x="36" y="50" width="28" height="22" rx="5" fill="#F7E8D0"/><circle cx="50" cy="61" r="6" fill="#7A4E9B"/>`),
  lemon_dressing: svgUrl(`<rect x="40" y="14" width="20" height="12" rx="4" fill="#E5C89E"/><path d="M42 26h16l10 20v34a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V46z" fill="#F7D859"/><rect x="36" y="50" width="28" height="22" rx="5" fill="#FFFFFF"/><circle cx="50" cy="61" r="6" fill="#F2C238"/>`),
  sesame: svgUrl(`<rect x="40" y="14" width="20" height="12" rx="4" fill="#A67B51"/><path d="M42 26h16l10 20v34a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V46z" fill="#D9B684"/><rect x="36" y="50" width="28" height="22" rx="5" fill="#FFF8EC"/><circle cx="46" cy="59" r="2.5" fill="#8C6239"/><circle cx="54" cy="63" r="2.5" fill="#8C6239"/><circle cx="52" cy="56" r="2.2" fill="#8C6239"/>`),
  yogurt: svgUrl(`<rect x="38" y="16" width="24" height="12" rx="4" fill="#93C5FD"/><path d="M36 28h28l8 16v36a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8V44z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="3"/><rect x="36" y="50" width="28" height="22" rx="5" fill="#DCEBF7"/><circle cx="50" cy="61" r="6" fill="#60A5FA"/>`),
  honey_mustard: svgUrl(`<rect x="40" y="14" width="20" height="12" rx="4" fill="#D97706"/><path d="M42 26h16l10 20v34a8 8 0 0 1-8 8H40a8 8 0 0 1-8-8V46z" fill="#F5B82E"/><rect x="36" y="50" width="28" height="22" rx="5" fill="#FFFBEB"/><path d="M44 61h12" stroke="#D97706" stroke-width="4" stroke-linecap="round"/>`),
};

const CUSTOM_FOOD_WEBP = {
  // All 10 Veggies
  romaine: 'assets/ingredients/veg/ing_romaine.webp',
  cabbage: 'assets/ingredients/veg/ing_cabbage.webp',
  spinach: 'assets/ingredients/veg/ing_spinach.webp',
  broccoli: 'assets/ingredients/veg/ing_broccoli.webp',
  cherry_tomato: 'assets/ingredients/veg/ing_cherry_tomato.webp',
  cucumber: 'assets/ingredients/veg/ing_cucumber.webp',
  carrot: 'assets/ingredients/veg/ing_carrot.webp',
  bell_pepper: 'assets/ingredients/veg/ing_bell_pepper.webp',
  beet: 'assets/ingredients/veg/ing_beet.webp',
  avocado: 'assets/ingredients/veg/ing_avocado.webp',
  // All 10 Fruits
  watermelon: 'assets/ingredients/fruit/ing_watermelon.webp',
  strawberry: 'assets/ingredients/fruit/ing_strawberry.webp',
  lemon: 'assets/ingredients/fruit/ing_lemon.webp',
  kiwi: 'assets/ingredients/fruit/ing_kiwi.webp',
  blueberry: 'assets/ingredients/fruit/ing_blueberry.webp',
  orange: 'assets/ingredients/fruit/ing_orange.webp',
  apple: 'assets/ingredients/fruit/ing_apple.webp',
  grape: 'assets/ingredients/fruit/ing_grape.webp',
  peach: 'assets/ingredients/fruit/ing_peach.webp',
  pineapple: 'assets/ingredients/fruit/ing_pineapple.webp',
  // All 8 Nuts & Toppings
  almond: 'assets/ingredients/nut/ing_almond.webp',
  walnut: 'assets/ingredients/nut/ing_walnut.webp',
  cashew: 'assets/ingredients/nut/ing_cashew.webp',
  sunflower: 'assets/ingredients/nut/ing_sunflower.webp',
  feta: 'assets/ingredients/nut/ing_feta.webp',
  egg: 'assets/ingredients/nut/ing_egg.webp',
  crouton: 'assets/ingredients/nut/ing_crouton.webp',
  quinoa: 'assets/ingredients/nut/ing_quinoa.webp',
  // All 6 Dressings
  olive_oil: 'assets/ingredients/dressing/ing_olive_oil.webp',
  balsamic: 'assets/ingredients/dressing/ing_balsamic.webp',
  lemon_dressing: 'assets/ingredients/dressing/ing_lemon_dressing.webp',
  sesame: 'assets/ingredients/dressing/ing_sesame.webp',
  yogurt: 'assets/ingredients/dressing/ing_yogurt.webp',
  honey_mustard: 'assets/ingredients/dressing/ing_honey_mustard.webp',
};

export function foodImgUrl(id) {
  return CUSTOM_FOOD_WEBP[id] || FOOD_SVGS[id] || FOOD_SVGS.romaine;
}
