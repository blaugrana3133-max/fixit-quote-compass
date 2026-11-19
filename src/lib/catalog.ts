// Shared catalog data used by the quote flow and category pages (browser- and server-safe).
export type Category = { slug: string; name: string; brands: string[] };

export const CATEGORIES: Category[] = [
  { slug: "smartphones", name: "Smartphones", brands: ["Apple", "Samsung", "Google", "Xiaomi", "Huawei", "OnePlus", "Oppo", "Autre"] },
  { slug: "iphone", name: "iPhone", brands: ["Apple"] },
  { slug: "samsung", name: "Samsung", brands: ["Samsung"] },
  { slug: "tablettes", name: "Tablettes", brands: ["Apple", "Samsung", "Lenovo", "Huawei", "Autre"] },
  { slug: "ordinateurs-portables", name: "Ordinateurs portables", brands: ["Apple", "HP", "Dell", "Lenovo", "Asus", "Acer", "MSI", "Autre"] },
  { slug: "ordinateurs-fixes", name: "Ordinateurs fixes", brands: ["Apple", "HP", "Dell", "Lenovo", "Montage personnalisé", "Autre"] },
  { slug: "consoles", name: "Consoles de jeux", brands: ["Sony PlayStation", "Microsoft Xbox", "Nintendo", "Autre"] },
  { slug: "televisions", name: "Télévisions", brands: ["Samsung", "LG", "Sony", "Philips", "TCL", "Autre"] },
  { slug: "electromenager", name: "Électroménager", brands: ["Bosch", "Whirlpool", "Samsung", "LG", "Electrolux", "Miele", "Autre"] },
  { slug: "trottinettes-electriques", name: "Trottinettes électriques", brands: ["Xiaomi", "Segway-Ninebot", "Dualtron", "Autre"] },
  { slug: "velos-electriques", name: "Vélos électriques", brands: ["Decathlon", "Moustache", "VanMoof", "Cowboy", "Autre"] },
  { slug: "autres", name: "Autres appareils électroniques", brands: ["Autre"] },
];

export const MODEL_SUGGESTIONS: Record<string, string[]> = {
  Apple: ["iPhone 16 Pro", "iPhone 15", "iPhone 14", "iPhone 13", "iPad Air", "MacBook Air", "MacBook Pro", "iMac"],
  Samsung: ["Galaxy S24", "Galaxy S23", "Galaxy A55", "Galaxy Z Flip", "Galaxy Tab S9"],
  "Sony PlayStation": ["PS5", "PS5 Slim", "PS4", "PS4 Pro"],
  "Microsoft Xbox": ["Xbox Series X", "Xbox Series S", "Xbox One"],
  Nintendo: ["Switch", "Switch OLED", "Switch Lite"],
};

export const ISSUES = [
  "Écran cassé",
  "Batterie défectueuse",
  "Problème de charge",
  "Appareil qui ne s'allume plus",
  "Problème logiciel",
  "Dégâts des eaux",
  "Autre panne",
] as const;
