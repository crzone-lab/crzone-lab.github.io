export const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

export const normalizeWord = (value = "") => String(value)
  .replace(/[\s^·ㆍ\-_/]/g, "")
  .toLowerCase();
