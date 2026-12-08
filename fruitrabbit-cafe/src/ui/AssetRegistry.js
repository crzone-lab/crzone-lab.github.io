// Drop-in Custom Art Registry
// Supports both Spec naming (item_cut_watermelon, prop_showcase_cake, ui_ic_coin)
// and generic naming (item_watermelon_2, prop_watermelon_juice).

const STATION_PROP_MAP = {
  watermelon_juice: null, // Branch 1 bg already features the illustrated wood counter + glass showcase
  strawberry_cake: null,
  lemonade_bar: 'prop_cup_stack',
  kiwi_bingsu: 'prop_table_round',
  icecream_bar: 'prop_a_board',
  pack_juice: 'prop_cash_register',
  signature_kitchen: 'prop_menu_board',
  gold_salon: 'prop_showcase_cake',
};

class AssetRegistry {
  constructor() {
    this.manifest = { bg: {}, items: {}, props: {}, ui: {}, fx: {}, costume: {}, event: {} };
    this.loaded = false;
  }

  async load() {
    try {
      const res = await fetch('assets/custom_assets.json?v=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        this.manifest = {
          bg: data.bg || {},
          items: data.items || {},
          props: data.props || {},
          ui: data.ui || {},
          fx: data.fx || {},
          costume: data.costume || {},
          event: data.event || {},
        };
      }
    } catch {
      // Fallback gracefully to built-in SVG placeholders
    }
    this.loaded = true;
    return this.manifest;
  }

  getBranchBg(branchId) {
    const key = `bg_branch${branchId + 1}`;
    return this.manifest.bg[key] || this.manifest.bg.bg_branch1 || null;
  }

  getMenuItemArt(familyId, tier) {
    if (tier <= 1) return null;
    const items = this.manifest.items;
    // Direct numeric key first
    if (items[`item_${familyId}_${tier}`]) return items[`item_${familyId}_${tier}`];

    // Dev Spec / Asset Prompt List semantic keys
    if (tier === 2) return items[`item_cut_${familyId}`] || null;
    if (tier === 3) return items[`item_juice_${familyId}`] || null;
    if (tier === 4) return items[`item_pack_${familyId}`] || null;
    if (tier === 5) return items[`item_cake_${familyId}`] || items[`item_bar_${familyId}`] || null;
    if (tier === 6) return items[`item_bingsu_${familyId}`] || null;
    if (tier === 7) return items[`item_signature_${familyId}`] || items.item_tray_signature || null;
    if (tier === 8) return items[`item_gold_${familyId}`] || items.item_tray_gold || null;
    return null;
  }

  getStationPropArt(stationId) {
    const props = this.manifest.props;
    if (props[`prop_${stationId}`]) return props[`prop_${stationId}`];
    const mapped = STATION_PROP_MAP[stationId];
    return (mapped && props[mapped]) || null;
  }

  getProp(key) {
    return this.manifest.props[key] || null;
  }

  getUiArt(name) {
    return this.manifest.ui[name] || null;
  }

  getFxArt(name) {
    return this.manifest.fx[name] || null;
  }

  getCostumeArt(costumeId) {
    return this.manifest.costume[costumeId] || null;
  }

  getEventArt(key) {
    return this.manifest.event[key] || null;
  }
}

export const assetRegistry = new AssetRegistry();
