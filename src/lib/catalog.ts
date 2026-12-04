// Enrichissement transversal du catalogue avec les marques documentées par famille.
import { BRANDS_BY_CATEGORY } from './brand-parts-catalog';
export { buildBrandDirectory, buildPartFamilies, getBrandProfile, getPartFamily, BRAND_RESEARCH_SOURCES } from './brand-parts-catalog';
export type { BrandProfile, PartFamily } from './brand-parts-catalog';

// Shared device catalog used by quote submission and repair category discovery.
// Keep slugs stable: they are serialized in quote drafts and repair requests.
export type Category = { slug: string; name: string; brands: string[]; keywords?: string[] };

const GENERAL_BRANDS = ["Apple", "Samsung", "Sony", "LG", "Xiaomi", "Huawei", "Google", "Lenovo", "Asus", "Acer", "HP", "Dell", "Philips", "Bosch", "Dyson", "Autre"];
const MOBILITY_BRANDS = ["Xiaomi", "Segway-Ninebot", "Dualtron", "Decathlon", "Moustache", "Cowboy", "Specialized", "Bosch", "Autre"];
const HOME_BRANDS = ["Bosch", "Whirlpool", "Samsung", "LG", "Electrolux", "Miele", "Dyson", "Rowenta", "Philips", "De'Longhi", "Krups", "Vorwerk", "Autre"];

export const CATEGORIES: Category[] = [
  { slug: "smartphones", name: "Smartphones et téléphones portables", brands: ["Apple", "Samsung", "Google", "Xiaomi", "Huawei", "OnePlus", "Oppo", "Motorola", "Autre"], keywords: ["mobile", "téléphone", "iphone", "android"] },
  { slug: "iphone", name: "iPhone", brands: ["Apple"], keywords: ["smartphone apple"] },
  { slug: "samsung", name: "Smartphones Samsung", brands: ["Samsung"], keywords: ["galaxy android"] },
  { slug: "tablettes", name: "Tablettes tactiles", brands: ["Apple", "Samsung", "Lenovo", "Huawei", "Microsoft", "Autre"], keywords: ["ipad", "tablette android"] },
  { slug: "wearables", name: "Montres et bracelets connectés", brands: GENERAL_BRANDS, keywords: ["smartwatch", "montre connectée", "bracelet connecté", "fitness tracker", "wearable"] },
  { slug: "liseuses", name: "Liseuses électroniques", brands: ["Amazon Kindle", "Kobo", "PocketBook", "Bookeen", "Autre"], keywords: ["liseuse", "ebook", "e-reader"] },
  { slug: "audio-portable", name: "Casques et écouteurs sans fil", brands: GENERAL_BRANDS, keywords: ["bluetooth", "airpods", "écouteurs", "casque audio", "oreillettes"] },
  { slug: "televisions", name: "Télévisions et Smart TV", brands: ["Samsung", "LG", "Sony", "Philips", "TCL", "Hisense", "Autre"], keywords: ["tv", "oled", "qled", "led"] },
  { slug: "video-projection", name: "Vidéoprojecteurs", brands: GENERAL_BRANDS, keywords: ["projecteur vidéo", "beamer", "vidéoprojecteur"] },
  { slug: "audio-domestique", name: "Audio, Hi-Fi et enceintes", brands: GENERAL_BRANDS, keywords: ["barre de son", "enceinte connectée", "enceinte bluetooth", "chaîne hifi", "platine vinyle", "amplificateur", "home cinéma"] },
  { slug: "lecteurs-video", name: "Lecteurs Blu-ray et DVD", brands: ["Sony", "Panasonic", "LG", "Samsung", "Philips", "Autre"], keywords: ["blu-ray", "dvd", "lecteur disque"] },
  { slug: "photo-video-drones", name: "Photo, vidéo, caméras et drones", brands: ["Canon", "Nikon", "Sony", "Fujifilm", "Panasonic", "GoPro", "DJI", "Autre"], keywords: ["appareil photo numérique", "caméscope", "action cam", "gopro", "drone", "camera"] },
  { slug: "ordinateurs-portables", name: "Ordinateurs portables", brands: ["Apple", "HP", "Dell", "Lenovo", "Asus", "Acer", "MSI", "Microsoft", "Autre"], keywords: ["ordinateur portable", "laptop", "macbook", "notebook", "pc portable"] },
  { slug: "ordinateurs-fixes", name: "Ordinateurs de bureau et PC fixes", brands: ["Apple", "HP", "Dell", "Lenovo", "Asus", "Acer", "Montage personnalisé", "Autre"], keywords: ["pc fixe", "ordinateur bureau", "tour", "station de travail"] },
  { slug: "moniteurs", name: "Moniteurs et écrans informatiques", brands: GENERAL_BRANDS, keywords: ["écran pc", "moniteur", "display", "dalle"] },
  { slug: "nas-serveurs", name: "Serveurs domestiques et NAS", brands: ["Synology", "QNAP", "Western Digital", "Asustor", "TrueNAS", "Autre"], keywords: ["nas", "serveur domestique", "stockage réseau"] },
  { slug: "imprimantes-scanners", name: "Imprimantes et scanners", brands: ["HP", "Canon", "Epson", "Brother", "Lexmark", "Autre"], keywords: ["imprimante", "scanner", "multifonction"] },
  { slug: "stockage-externe", name: "Disques durs externes et SSD", brands: ["Samsung", "SanDisk", "Western Digital", "Seagate", "Crucial", "Kingston", "Autre"], keywords: ["disque dur externe", "ssd externe", "clé usb", "stockage"] },
  { slug: "reseau-internet", name: "Routeurs, box Internet et Wi-Fi", brands: ["Free", "Orange", "SFR", "Bouygues", "TP-Link", "Netgear", "Asus", "Ubiquiti", "Autre"], keywords: ["routeur", "box internet", "wifi", "modem", "mesh"] },
  { slug: "consoles", name: "Consoles de jeux vidéo", brands: ["Sony PlayStation", "Microsoft Xbox", "Nintendo", "Valve Steam Deck", "Autre"], keywords: ["console fixe", "console portable", "playstation", "xbox", "switch", "steam deck"] },
  { slug: "vr-ar", name: "Casques de réalité virtuelle et augmentée", brands: ["Meta", "Sony", "HTC Vive", "Apple", "Pico", "Autre"], keywords: ["vr", "ar", "réalité virtuelle", "réalité augmentée", "vision pro", "quest"] },
  { slug: "electromenager-cuisine", name: "Électroménager de cuisine", brands: HOME_BRANDS, keywords: ["thermomix", "robot cuiseur", "air fryer", "friteuse sans huile", "machine à café automatique", "blender", "micro-ondes", "four encastrable"] },
  { slug: "electromenager-entretien", name: "Entretien et confort de la maison", brands: HOME_BRANDS, keywords: ["aspirateur robot", "robot aspirateur", "aspirateur balai sans fil", "purificateur d'air", "déshumidificateur", "climatiseur mobile", "ventilateur connecté", "centrale vapeur", "fer à repasser"] },
  { slug: "domotique", name: "Maison intelligente et domotique", brands: GENERAL_BRANDS, keywords: ["thermostat connecté", "serrure connectée", "caméra de surveillance", "sonnette vidéo", "ampoule connectée", "éclairage connecté", "prise connectée", "alarme domotique", "maison intelligente"] },
  { slug: "soin-personnel", name: "Appareils de soin personnel", brands: ["Philips", "Braun", "Oral-B", "Panasonic", "Babyliss", "Dyson", "Remington", "Autre"], keywords: ["brosse à dents électrique", "rasoir", "tondeuse électrique", "épilateur", "sèche-cheveux", "lisseur", "boucleur"] },
  { slug: "appareils-sante", name: "Appareils électroniques de santé", brands: ["Omron", "Withings", "Braun", "Beurer", "iHealth", "Autre"], keywords: ["tensiomètre", "thermomètre médical sans contact", "balance connectée", "pèse-personne connecté"] },
  { slug: "jardin-electrique", name: "Équipements électriques de jardin", brands: ["Bosch", "Gardena", "Stihl", "Husqvarna", "Worx", "Ryobi", "Autre"], keywords: ["tondeuse électrique", "robot tondeuse", "taille-haie sans fil", "jardin"] },
  { slug: "outillage-electroportatif", name: "Outillage électroportatif sans fil", brands: ["Bosch", "Makita", "DeWalt", "Milwaukee", "Metabo", "Ryobi", "Autre"], keywords: ["perceuse", "visseuse", "perceuse-visseuse", "outil sans fil"] },
  { slug: "nettoyeurs-haute-pression", name: "Nettoyeurs haute pression", brands: ["Kärcher", "Nilfisk", "Bosch", "Stihl", "Autre"], keywords: ["karcher", "nettoyeur pression", "haute pression"] },
  { slug: "instruments-electroniques", name: "Instruments de musique électroniques", brands: ["Yamaha", "Roland", "Korg", "Arturia", "Alesis", "Autre"], keywords: ["synthétiseur", "batterie électronique", "clavier numérique", "instrument électronique"] },
  { slug: "trottinettes-electriques", name: "Trottinettes électriques", brands: MOBILITY_BRANDS, keywords: ["scooter électrique léger", "trottinette"] },
  { slug: "velos-electriques", name: "Vélos à assistance électrique (VAE)", brands: MOBILITY_BRANDS, keywords: ["vae", "vélo électrique", "ebike", "batterie vélo"] },
  { slug: "mobilite-personnelle", name: "Gyropodes, hoverboards, monoroues et skateboards électriques", brands: MOBILITY_BRANDS, keywords: ["segway", "gyropode", "hoverboard", "monoroue", "e-unicycle", "gyroroue", "skateboard électrique", "longboard électrique"] },
  { slug: "vehicules-electriques", name: "Voitures, motos, quads et karts électriques ou hybrides", brands: ["Tesla", "Renault", "Peugeot", "Citroën", "BMW", "Volkswagen", "Yamaha", "Zero Motorcycles", "Autre"], keywords: ["voiture électrique", "voiture hybride", "moto électrique", "quad électrique", "kart électrique", "véhicule électrique"] },
  { slug: "electromenager", name: "Gros électroménager", brands: HOME_BRANDS, keywords: ["lave-linge", "lave-vaisselle", "réfrigérateur", "congélateur", "sèche-linge", "cuisson"] },
  { slug: "autres", name: "Autres appareils électroniques", brands: ["Autre"], keywords: ["appareil non répertorié"] },
];

for (const category of CATEGORIES) {
  const additions = BRANDS_BY_CATEGORY[category.slug] ?? [];
  category.brands = [...new Set([...category.brands, ...additions])].sort((a, b) => a.localeCompare(b, 'fr'));
}

export const MODEL_SUGGESTIONS: Record<string, string[]> = {
  Apple: ["iPhone 16 Pro", "iPhone 15", "iPhone 14", "iPhone 13", "iPad Air", "MacBook Air", "MacBook Pro", "iMac"],
  Samsung: ["Galaxy S24", "Galaxy S23", "Galaxy A55", "Galaxy Z Flip", "Galaxy Tab S9"],
  "Sony PlayStation": ["PS5", "PS5 Slim", "PS4", "PS4 Pro"],
  "Microsoft Xbox": ["Xbox Series X", "Xbox Series S", "Xbox One"],
  Nintendo: ["Switch", "Switch OLED", "Switch Lite"],
};

export const ISSUES = [
  "Écran cassé", "Batterie défectueuse", "Problème de charge", "Appareil qui ne s'allume plus",
  "Problème logiciel", "Dégâts des eaux", "Autre panne",
] as const;
