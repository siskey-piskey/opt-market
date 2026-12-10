import catalog from "./catalog.json";

// basePath из next.config.mjs — для путей к public-ассетам (plain <img> его не подставляет)
export const BASE_PATH = "/opt-market";
export const PLACEHOLDER = `${BASE_PATH}/img/placeholder.svg`;

export const groups = catalog.groups;
export const products = catalog.products;

export function photoSrc(p) {
  return p && p.photo ? p.photo : PLACEHOLDER;
}

export function getProduct(id) {
  return products.find((p) => String(p.id) === String(id));
}

export function productsByGroup(slug) {
  return products.filter((p) => Array.isArray(p.groups) && p.groups.includes(slug));
}
