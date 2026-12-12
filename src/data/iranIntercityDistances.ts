/**
 * LOGIRAN - Approximate Offline Intercity Road-Distance Reference Matrix
 * Stack: React + TypeScript + Vite + Capacitor 7 (Offline-First + OSRM Online Sync)
 * Vehicle-agnostic approximate road distances (km) for 71 major Iranian cities, ports and freight hubs. This is a reference fallback, not an official or exhaustive national dataset.
 */

import { iranDistanceLocations } from './iranDistanceLocations';

export interface IranCity {
  id: string;
  nameFa: string;
  provinceFa: string;
  lat: number;
  lng: number;
  isCapital: boolean;
}

export interface DistanceResult {
  originId: string;
  destinationId: string;
  distanceKm: number;
  source: 'reference_matrix' | 'osrm_live' | 'capacitor_cache';
}

export const IRAN_CITIES: IranCity[] = [
  {
    "id": "tehran",
    "nameFa": "تهران",
    "provinceFa": "تهران",
    "lat": 35.6892,
    "lng": 51.389,
    "isCapital": true
  },
  {
    "id": "mashhad",
    "nameFa": "مشهد",
    "provinceFa": "خراسان رضوی",
    "lat": 36.2605,
    "lng": 59.6168,
    "isCapital": true
  },
  {
    "id": "isfahan",
    "nameFa": "اصفهان",
    "provinceFa": "اصفهان",
    "lat": 32.6546,
    "lng": 51.668,
    "isCapital": true
  },
  {
    "id": "karaj",
    "nameFa": "کرج",
    "provinceFa": "البرز",
    "lat": 35.84,
    "lng": 50.9391,
    "isCapital": true
  },
  {
    "id": "shiraz",
    "nameFa": "شیراز",
    "provinceFa": "فارس",
    "lat": 29.5918,
    "lng": 52.5837,
    "isCapital": true
  },
  {
    "id": "tabriz",
    "nameFa": "تبریز",
    "provinceFa": "آذربایجان شرقی",
    "lat": 38.0962,
    "lng": 46.2738,
    "isCapital": true
  },
  {
    "id": "qom",
    "nameFa": "قم",
    "provinceFa": "قم",
    "lat": 34.6416,
    "lng": 50.8746,
    "isCapital": true
  },
  {
    "id": "ahvaz",
    "nameFa": "اهواز",
    "provinceFa": "خوزستان",
    "lat": 31.3183,
    "lng": 48.6706,
    "isCapital": true
  },
  {
    "id": "kermanshah",
    "nameFa": "کرمانشاه",
    "provinceFa": "کرمانشاه",
    "lat": 34.3142,
    "lng": 47.065,
    "isCapital": true
  },
  {
    "id": "urmia",
    "nameFa": "ارومیه",
    "provinceFa": "آذربایجان غربی",
    "lat": 37.5527,
    "lng": 45.0761,
    "isCapital": true
  },
  {
    "id": "rasht",
    "nameFa": "رشت",
    "provinceFa": "گیلان",
    "lat": 37.2808,
    "lng": 49.5832,
    "isCapital": true
  },
  {
    "id": "zahedan",
    "nameFa": "زاهدان",
    "provinceFa": "سیستان و بلوچستان",
    "lat": 29.4963,
    "lng": 60.8629,
    "isCapital": true
  },
  {
    "id": "hamadan",
    "nameFa": "همدان",
    "provinceFa": "همدان",
    "lat": 34.7989,
    "lng": 48.5146,
    "isCapital": true
  },
  {
    "id": "kerman",
    "nameFa": "کرمان",
    "provinceFa": "کرمان",
    "lat": 30.2839,
    "lng": 57.0834,
    "isCapital": true
  },
  {
    "id": "yazd",
    "nameFa": "یزد",
    "provinceFa": "یزد",
    "lat": 31.8974,
    "lng": 54.3569,
    "isCapital": true
  },
  {
    "id": "ardabil",
    "nameFa": "اردبیل",
    "provinceFa": "اردبیل",
    "lat": 38.2498,
    "lng": 48.2933,
    "isCapital": true
  },
  {
    "id": "bandar-abbas",
    "nameFa": "بندرعباس",
    "provinceFa": "هرمزگان",
    "lat": 27.1865,
    "lng": 56.2808,
    "isCapital": true
  },
  {
    "id": "arak",
    "nameFa": "اراک",
    "provinceFa": "مرکزی",
    "lat": 34.0954,
    "lng": 49.6909,
    "isCapital": true
  },
  {
    "id": "zanjan",
    "nameFa": "زنجان",
    "provinceFa": "زنجان",
    "lat": 36.6736,
    "lng": 48.4787,
    "isCapital": true
  },
  {
    "id": "sanandaj",
    "nameFa": "سنندج",
    "provinceFa": "کردستان",
    "lat": 35.3219,
    "lng": 46.9862,
    "isCapital": true
  },
  {
    "id": "qazvin",
    "nameFa": "قزوین",
    "provinceFa": "قزوین",
    "lat": 36.2688,
    "lng": 50.0041,
    "isCapital": true
  },
  {
    "id": "abyek",
    "nameFa": "آبیک",
    "provinceFa": "قزوین",
    "lat": 36.0408,
    "lng": 50.5306,
    "isCapital": false
  },
  {
    "id": "khorramabad",
    "nameFa": "خرم‌آباد",
    "provinceFa": "لرستان",
    "lat": 33.4878,
    "lng": 48.3558,
    "isCapital": true
  },
  {
    "id": "gorgan",
    "nameFa": "گرگان",
    "provinceFa": "گلستان",
    "lat": 36.8427,
    "lng": 54.4439,
    "isCapital": true
  },
  {
    "id": "sari",
    "nameFa": "ساری",
    "provinceFa": "مازندران",
    "lat": 36.5633,
    "lng": 53.0601,
    "isCapital": true
  },
  {
    "id": "bojnord",
    "nameFa": "بجنورد",
    "provinceFa": "خراسان شمالی",
    "lat": 37.4747,
    "lng": 57.329,
    "isCapital": true
  },
  {
    "id": "bushehr",
    "nameFa": "بوشهر",
    "provinceFa": "بوشهر",
    "lat": 28.9234,
    "lng": 50.8203,
    "isCapital": true
  },
  {
    "id": "birjand",
    "nameFa": "بیرجند",
    "provinceFa": "خراسان جنوبی",
    "lat": 32.8663,
    "lng": 59.2211,
    "isCapital": true
  },
  {
    "id": "ilam",
    "nameFa": "ایلام",
    "provinceFa": "ایلام",
    "lat": 33.6374,
    "lng": 46.4227,
    "isCapital": true
  },
  {
    "id": "shahrekord",
    "nameFa": "شهرکرد",
    "provinceFa": "چهارمحال و بختیاری",
    "lat": 32.3256,
    "lng": 50.8644,
    "isCapital": true
  },
  {
    "id": "semnan",
    "nameFa": "سمنان",
    "provinceFa": "سمنان",
    "lat": 35.5769,
    "lng": 53.392,
    "isCapital": true
  },
  {
    "id": "yasuj",
    "nameFa": "یاسوج",
    "provinceFa": "کهگیلویه و بویراحمد",
    "lat": 30.6682,
    "lng": 51.588,
    "isCapital": true
  },
  {
    "id": "kashan",
    "nameFa": "کاشان",
    "provinceFa": "اصفهان",
    "lat": 33.985,
    "lng": 51.41,
    "isCapital": false
  },
  {
    "id": "saveh",
    "nameFa": "ساوه",
    "provinceFa": "مرکزی",
    "lat": 35.0213,
    "lng": 50.3566,
    "isCapital": false
  },
  {
    "id": "sirjan",
    "nameFa": "سیرجان",
    "provinceFa": "کرمان",
    "lat": 29.4514,
    "lng": 55.6809,
    "isCapital": false
  },
  {
    "id": "rafsanjan",
    "nameFa": "رفسنجان",
    "provinceFa": "کرمان",
    "lat": 30.4067,
    "lng": 55.9939,
    "isCapital": false
  },
  {
    "id": "assaluyeh",
    "nameFa": "عسلویه",
    "provinceFa": "بوشهر",
    "lat": 27.4761,
    "lng": 52.6075,
    "isCapital": false
  },
  {
    "id": "chabahar",
    "nameFa": "چابهار",
    "provinceFa": "سیستان و بلوچستان",
    "lat": 25.2919,
    "lng": 60.643,
    "isCapital": false
  },
  {
    "id": "bandar-imam",
    "nameFa": "بندر امام خمینی",
    "provinceFa": "خوزستان",
    "lat": 30.4272,
    "lng": 49.0761,
    "isCapital": false
  },
  {
    "id": "mahshahr",
    "nameFa": "بندر ماهشهر",
    "provinceFa": "خوزستان",
    "lat": 30.5589,
    "lng": 49.1981,
    "isCapital": false
  },
  {
    "id": "abadan",
    "nameFa": "آبادان",
    "provinceFa": "خوزستان",
    "lat": 30.3392,
    "lng": 48.3043,
    "isCapital": false
  },
  {
    "id": "khorramshahr",
    "nameFa": "خرمشهر",
    "provinceFa": "خوزستان",
    "lat": 30.4397,
    "lng": 48.1664,
    "isCapital": false
  },
  {
    "id": "dezful",
    "nameFa": "دزفول",
    "provinceFa": "خوزستان",
    "lat": 32.3811,
    "lng": 48.4058,
    "isCapital": false
  },
  {
    "id": "andimeshk",
    "nameFa": "اندیمشک",
    "provinceFa": "خوزستان",
    "lat": 32.4539,
    "lng": 48.3522,
    "isCapital": false
  },
  {
    "id": "bandar-anzali",
    "nameFa": "بندر انزلی",
    "provinceFa": "گیلان",
    "lat": 37.4727,
    "lng": 49.4622,
    "isCapital": false
  },
  {
    "id": "astara",
    "nameFa": "آستارا",
    "provinceFa": "گیلان",
    "lat": 38.4291,
    "lng": 48.872,
    "isCapital": false
  },
  {
    "id": "bazargan",
    "nameFa": "بازرگان",
    "provinceFa": "آذربایجان غربی",
    "lat": 39.3917,
    "lng": 44.3822,
    "isCapital": false
  },
  {
    "id": "khoy",
    "nameFa": "خوی",
    "provinceFa": "آذربایجان غربی",
    "lat": 38.5503,
    "lng": 44.9521,
    "isCapital": false
  },
  {
    "id": "maragheh",
    "nameFa": "مراغه",
    "provinceFa": "آذربایجان شرقی",
    "lat": 37.3919,
    "lng": 46.2392,
    "isCapital": false
  },
  {
    "id": "marand",
    "nameFa": "مرند",
    "provinceFa": "آذربایجان شرقی",
    "lat": 38.4329,
    "lng": 45.7749,
    "isCapital": false
  },
  {
    "id": "borujerd",
    "nameFa": "بروجرد",
    "provinceFa": "لرستان",
    "lat": 33.8973,
    "lng": 48.7516,
    "isCapital": false
  },
  {
    "id": "malayer",
    "nameFa": "ملایر",
    "provinceFa": "همدان",
    "lat": 34.2969,
    "lng": 48.8235,
    "isCapital": false
  },
  {
    "id": "shahroud",
    "nameFa": "شاهرود",
    "provinceFa": "سمنان",
    "lat": 36.4182,
    "lng": 54.9763,
    "isCapital": false
  },
  {
    "id": "sabzevar",
    "nameFa": "سبزوار",
    "provinceFa": "خراسان رضوی",
    "lat": 36.2126,
    "lng": 57.6819,
    "isCapital": false
  },
  {
    "id": "neyshabur",
    "nameFa": "نیشابور",
    "provinceFa": "خراسان رضوی",
    "lat": 36.2133,
    "lng": 58.7958,
    "isCapital": false
  },
  {
    "id": "torbat-heydarieh",
    "nameFa": "تربت حیدریه",
    "provinceFa": "خراسان رضوی",
    "lat": 35.274,
    "lng": 59.2195,
    "isCapital": false
  },
  {
    "id": "gonbad-kavus",
    "nameFa": "گنبد کاووس",
    "provinceFa": "گلستان",
    "lat": 37.25,
    "lng": 55.1672,
    "isCapital": false
  },
  {
    "id": "amol",
    "nameFa": "آمل",
    "provinceFa": "مازندران",
    "lat": 36.4696,
    "lng": 52.3507,
    "isCapital": false
  },
  {
    "id": "babol",
    "nameFa": "بابل",
    "provinceFa": "مازندران",
    "lat": 36.5513,
    "lng": 52.679,
    "isCapital": false
  },
  {
    "id": "qaemshahr",
    "nameFa": "قائم‌شهر",
    "provinceFa": "مازندران",
    "lat": 36.4631,
    "lng": 52.8601,
    "isCapital": false
  },
  {
    "id": "mehran",
    "nameFa": "مهران",
    "provinceFa": "ایلام",
    "lat": 33.1222,
    "lng": 46.1646,
    "isCapital": false
  },
  {
    "id": "qasr-shirin",
    "nameFa": "قصر شیرین",
    "provinceFa": "کرمانشاه",
    "lat": 34.5156,
    "lng": 45.5792,
    "isCapital": false
  },
  {
    "id": "marvdasht",
    "nameFa": "مرودشت",
    "provinceFa": "فارس",
    "lat": 29.8742,
    "lng": 52.8025,
    "isCapital": false
  },
  {
    "id": "jahrom",
    "nameFa": "جهرم",
    "provinceFa": "فارس",
    "lat": 28.5,
    "lng": 53.5605,
    "isCapital": false
  },
  {
    "id": "lar",
    "nameFa": "لار",
    "provinceFa": "فارس",
    "lat": 27.6835,
    "lng": 54.3413,
    "isCapital": false
  },
  {
    "id": "najafabad",
    "nameFa": "نجف‌آباد",
    "provinceFa": "اصفهان",
    "lat": 32.6344,
    "lng": 51.3668,
    "isCapital": false
  },
  {
    "id": "shahreza",
    "nameFa": "شهرضا",
    "provinceFa": "اصفهان",
    "lat": 32.0089,
    "lng": 51.8668,
    "isCapital": false
  },
  {
    "id": "ardakan",
    "nameFa": "اردکان",
    "provinceFa": "یزد",
    "lat": 32.31,
    "lng": 54.0175,
    "isCapital": false
  },
  {
    "id": "bam",
    "nameFa": "بم",
    "provinceFa": "کرمان",
    "lat": 29.106,
    "lng": 58.357,
    "isCapital": false
  },
  {
    "id": "jiroft",
    "nameFa": "جیرفت",
    "provinceFa": "کرمان",
    "lat": 28.6781,
    "lng": 57.7406,
    "isCapital": false
  },
  {
    "id": "zabol",
    "nameFa": "زابل",
    "provinceFa": "سیستان و بلوچستان",
    "lat": 31.0287,
    "lng": 61.5012,
    "isCapital": false
  },
  {
    "id": "iranshahr",
    "nameFa": "ایرانشهر",
    "provinceFa": "سیستان و بلوچستان",
    "lat": 27.2025,
    "lng": 60.6848,
    "isCapital": false
  }
];

export const CITY_BY_ID: Record<string, IranCity> = Object.fromEntries(
  IRAN_CITIES.map((city) => [city.id, city])
);

export const CITY_BY_NAME_FA: Record<string, IranCity> = Object.fromEntries(
  IRAN_CITIES.map((city) => [city.nameFa, city])
);

export const INTERCITY_DISTANCE_MATRIX_KM: Record<string, Record<string, number>> = {"tehran": {"tehran": 0, "mashhad": 900, "isfahan": 450, "karaj": 48, "shiraz": 930, "tabriz": 630, "qom": 148, "ahvaz": 820, "kermanshah": 500, "urmia": 780, "rasht": 330, "zahedan": 1560, "hamadan": 320, "kerman": 990, "yazd": 620, "ardabil": 590, "bandar-abbas": 1280, "arak": 290, "zanjan": 330, "sanandaj": 510, "qazvin": 155, "khorramabad": 490, "gorgan": 400, "sari": 270, "bojnord": 720, "bushehr": 1220, "birjand": 1290, "ilam": 680, "shahrekord": 520, "semnan": 225, "yasuj": 780, "kashan": 235, "saveh": 150, "sirjan": 995, "rafsanjan": 900, "assaluyeh": 1140, "chabahar": 1805, "bandar-imam": 775, "mahshahr": 750, "abadan": 820, "khorramshahr": 815, "dezful": 570, "andimeshk": 565, "bandar-anzali": 325, "astara": 470, "bazargan": 920, "khoy": 810, "maragheh": 615, "marand": 725, "borujerd": 390, "malayer": 350, "shahroud": 410, "sabzevar": 705, "neyshabur": 830, "torbat-heydarieh": 880, "gonbad-kavus": 470, "amol": 150, "babol": 185, "qaemshahr": 195, "mehran": 690, "qasr-shirin": 675, "marvdasht": 820, "jahrom": 1025, "lar": 1155, "najafabad": 420, "shahreza": 510, "ardakan": 555, "bam": 1215, "jiroft": 1215, "zabol": 1330, "iranshahr": 1600}, "mashhad": {"tehran": 900, "mashhad": 0, "isfahan": 1150, "karaj": 970, "shiraz": 1225, "tabriz": 1485, "qom": 1005, "ahvaz": 1425, "kermanshah": 1435, "urmia": 1610, "rasht": 1115, "zahedan": 950, "hamadan": 1260, "kerman": 910, "yazd": 900, "ardabil": 1270, "bandar-abbas": 1310, "arak": 1155, "zanjan": 1235, "sanandaj": 1420, "qazvin": 1070, "khorramabad": 1330, "gorgan": 560, "sari": 730, "bojnord": 255, "bushehr": 1435, "birjand": 490, "ilam": 1535, "shahrekord": 1135, "semnan": 700, "yasuj": 1200, "kashan": 975, "saveh": 1050, "sirjan": 1045, "rafsanjan": 910, "assaluyeh": 1460, "chabahar": 1515, "bandar-imam": 1455, "mahshahr": 1435, "abadan": 1535, "khorramshahr": 1540, "dezful": 1385, "andimeshk": 1385, "bandar-anzali": 1130, "astara": 1215, "bazargan": 1710, "khoy": 1635, "maragheh": 1485, "marand": 1545, "borujerd": 1270, "malayer": 1245, "shahroud": 515, "sabzevar": 215, "neyshabur": 90, "torbat-heydarieh": 145, "gonbad-kavus": 510, "amol": 805, "babol": 770, "qaemshahr": 750, "mehran": 1585, "qasr-shirin": 1595, "marvdasht": 1180, "jahrom": 1280, "lar": 1335, "najafabad": 1060, "shahreza": 1060, "ardakan": 840, "bam": 995, "jiroft": 1070, "zabol": 755, "iranshahr": 1255}, "isfahan": {"tehran": 450, "mashhad": 1150, "isfahan": 0, "karaj": 445, "shiraz": 485, "tabriz": 1040, "qom": 295, "ahvaz": 540, "kermanshah": 575, "urmia": 1005, "rasht": 680, "zahedan": 1170, "hamadan": 465, "kerman": 670, "yazd": 320, "ardabil": 860, "bandar-abbas": 960, "arak": 285, "zanjan": 660, "sanandaj": 650, "qazvin": 535, "khorramabad": 400, "gorgan": 655, "sari": 560, "bojnord": 920, "bushehr": 525, "birjand": 875, "ilam": 620, "shahrekord": 105, "semnan": 450, "yasuj": 340, "kashan": 185, "saveh": 360, "sirjan": 650, "rafsanjan": 595, "assaluyeh": 725, "chabahar": 1485, "bandar-imam": 435, "mahshahr": 410, "abadan": 510, "khorramshahr": 510, "dezful": 380, "andimeshk": 385, "bandar-anzali": 710, "astara": 855, "bazargan": 1235, "khoy": 1105, "maragheh": 895, "marand": 1035, "borujerd": 375, "malayer": 400, "shahroud": 640, "sabzevar": 840, "neyshabur": 945, "torbat-heydarieh": 935, "gonbad-kavus": 745, "amol": 530, "babol": 550, "qaemshahr": 540, "mehran": 640, "qasr-shirin": 745, "marvdasht": 405, "jahrom": 615, "lar": 755, "najafabad": 35, "shahreza": 90, "ardakan": 275, "bam": 930, "jiroft": 905, "zabol": 1175, "iranshahr": 1315}, "karaj": {"tehran": 48, "mashhad": 970, "isfahan": 445, "karaj": 0, "shiraz": 880, "tabriz": 600, "qom": 165, "ahvaz": 675, "kermanshah": 485, "urmia": 690, "rasht": 250, "zahedan": 1445, "hamadan": 310, "kerman": 1045, "yazd": 670, "ardabil": 440, "bandar-abbas": 1350, "arak": 280, "zanjan": 295, "sanandaj": 450, "qazvin": 120, "khorramabad": 435, "gorgan": 415, "sari": 255, "bojnord": 740, "bushehr": 955, "birjand": 1030, "ilam": 595, "shahrekord": 485, "semnan": 275, "yasuj": 715, "kashan": 260, "saveh": 130, "sirjan": 1040, "rafsanjan": 950, "assaluyeh": 1170, "chabahar": 1855, "bandar-imam": 775, "mahshahr": 755, "abadan": 815, "khorramshahr": 810, "dezful": 560, "andimeshk": 550, "bandar-anzali": 280, "astara": 425, "bazargan": 865, "khoy": 755, "maragheh": 560, "marand": 670, "borujerd": 365, "malayer": 320, "shahroud": 455, "sabzevar": 755, "neyshabur": 875, "torbat-heydarieh": 930, "gonbad-kavus": 505, "amol": 180, "babol": 215, "qaemshahr": 230, "mehran": 660, "qasr-shirin": 630, "marvdasht": 850, "jahrom": 1055, "lar": 1195, "najafabad": 445, "shahreza": 540, "ardakan": 600, "bam": 1265, "jiroft": 1265, "zabol": 1385, "iranshahr": 1650}, "shiraz": {"tehran": 930, "mashhad": 1225, "isfahan": 485, "karaj": 880, "shiraz": 0, "tabriz": 1375, "qom": 725, "ahvaz": 540, "kermanshah": 915, "urmia": 1395, "rasht": 1115, "zahedan": 995, "hamadan": 860, "kerman": 570, "yazd": 440, "ardabil": 1290, "bandar-abbas": 585, "arak": 705, "zanjan": 1085, "sanandaj": 1025, "qazvin": 970, "khorramabad": 730, "gorgan": 1020, "sari": 965, "bojnord": 1215, "bushehr": 300, "birjand": 905, "ilam": 915, "shahrekord": 430, "semnan": 830, "yasuj": 175, "kashan": 620, "saveh": 790, "sirjan": 370, "rafsanjan": 420, "assaluyeh": 290, "chabahar": 1150, "bandar-imam": 435, "mahshahr": 425, "abadan": 520, "khorramshahr": 540, "dezful": 625, "andimeshk": 635, "bandar-anzali": 1145, "astara": 1290, "bazargan": 1640, "khoy": 1510, "maragheh": 1300, "marand": 1445, "borujerd": 745, "malayer": 785, "shahroud": 980, "sabzevar": 1085, "neyshabur": 1160, "torbat-heydarieh": 1100, "gonbad-kavus": 1095, "amol": 950, "babol": 960, "qaemshahr": 950, "mehran": 900, "qasr-shirin": 1065, "marvdasht": 45, "jahrom": 190, "lar": 340, "najafabad": 445, "shahreza": 345, "ardakan": 410, "bam": 695, "jiroft": 635, "zabol": 1080, "iranshahr": 1035}, "tabriz": {"tehran": 630, "mashhad": 1485, "isfahan": 1040, "karaj": 600, "shiraz": 1375, "tabriz": 0, "qom": 700, "ahvaz": 975, "kermanshah": 585, "urmia": 150, "rasht": 485, "zahedan": 2045, "hamadan": 520, "kerman": 1635, "yazd": 1250, "ardabil": 215, "bandar-abbas": 1900, "arak": 670, "zanjan": 295, "sanandaj": 450, "qazvin": 480, "khorramabad": 675, "gorgan": 910, "sari": 775, "bojnord": 1205, "bushehr": 1370, "birjand": 1620, "ilam": 615, "shahrekord": 950, "semnan": 860, "yasuj": 1190, "kashan": 805, "saveh": 620, "sirjan": 1605, "rafsanjan": 1530, "assaluyeh": 1635, "chabahar": 2435, "bandar-imam": 1105, "mahshahr": 1090, "abadan": 1095, "khorramshahr": 1075, "dezful": 825, "andimeshk": 810, "bandar-anzali": 360, "astara": 285, "bazargan": 270, "khoy": 155, "maragheh": 95, "marand": 70, "borujerd": 640, "malayer": 595, "shahroud": 980, "sabzevar": 1280, "neyshabur": 1400, "torbat-heydarieh": 1480, "gonbad-kavus": 975, "amol": 705, "babol": 735, "qaemshahr": 755, "mehran": 685, "qasr-shirin": 500, "marvdasht": 1355, "jahrom": 1565, "lar": 1710, "najafabad": 945, "shahreza": 1050, "ardakan": 1180, "bam": 1860, "jiroft": 1850, "zabol": 1980, "iranshahr": 2245}, "qom": {"tehran": 148, "mashhad": 1005, "isfahan": 295, "karaj": 165, "shiraz": 725, "tabriz": 700, "qom": 0, "ahvaz": 525, "kermanshah": 435, "urmia": 760, "rasht": 390, "zahedan": 1365, "hamadan": 270, "kerman": 940, "yazd": 550, "ardabil": 575, "bandar-abbas": 1210, "arak": 155, "zanjan": 390, "sanandaj": 450, "qazvin": 245, "khorramabad": 330, "gorgan": 500, "sari": 360, "bojnord": 820, "bushehr": 790, "birjand": 985, "ilam": 525, "shahrekord": 320, "semnan": 310, "yasuj": 555, "kashan": 110, "saveh": 80, "sirjan": 910, "rafsanjan": 835, "assaluyeh": 1010, "chabahar": 1735, "bandar-imam": 620, "mahshahr": 595, "abadan": 665, "khorramshahr": 660, "dezful": 420, "andimeshk": 420, "bandar-anzali": 420, "astara": 565, "bazargan": 970, "khoy": 850, "maragheh": 640, "marand": 770, "borujerd": 265, "malayer": 240, "shahroud": 520, "sabzevar": 795, "neyshabur": 915, "torbat-heydarieh": 945, "gonbad-kavus": 600, "amol": 300, "babol": 330, "qaemshahr": 335, "mehran": 580, "qasr-shirin": 600, "marvdasht": 695, "jahrom": 905, "lar": 1045, "najafabad": 280, "shahreza": 380, "ardakan": 485, "bam": 1160, "jiroft": 1150, "zabol": 1325, "iranshahr": 1545}, "ahvaz": {"tehran": 820, "mashhad": 1425, "isfahan": 540, "karaj": 675, "shiraz": 540, "tabriz": 975, "qom": 525, "ahvaz": 0, "kermanshah": 475, "urmia": 950, "rasht": 830, "zahedan": 1470, "hamadan": 480, "kerman": 1005, "yazd": 670, "ardabil": 955, "bandar-abbas": 1110, "arak": 400, "zanjan": 740, "sanandaj": 585, "qazvin": 700, "khorramabad": 340, "gorgan": 1005, "sari": 880, "bojnord": 1300, "bushehr": 445, "birjand": 1250, "ilam": 415, "shahrekord": 290, "semnan": 800, "yasuj": 355, "kashan": 485, "saveh": 545, "sirjan": 870, "rafsanjan": 875, "assaluyeh": 710, "chabahar": 1675, "bandar-imam": 130, "mahshahr": 120, "abadan": 140, "khorramshahr": 135, "dezful": 150, "andimeshk": 160, "bandar-anzali": 855, "astara": 980, "bazargan": 1215, "khoy": 1080, "maragheh": 880, "marand": 1035, "borujerd": 355, "malayer": 410, "shahroud": 1005, "sabzevar": 1235, "neyshabur": 1340, "torbat-heydarieh": 1330, "gonbad-kavus": 1100, "amol": 825, "babol": 855, "qaemshahr": 855, "mehran": 385, "qasr-shirin": 570, "marvdasht": 530, "jahrom": 700, "lar": 845, "najafabad": 365, "shahreza": 385, "ardakan": 640, "bam": 1195, "jiroft": 1140, "zabol": 1515, "iranshahr": 1550}, "kermanshah": {"tehran": 500, "mashhad": 1435, "isfahan": 575, "karaj": 485, "shiraz": 915, "tabriz": 585, "qom": 435, "ahvaz": 475, "kermanshah": 0, "urmia": 500, "rasht": 495, "zahedan": 1745, "hamadan": 185, "kerman": 1290, "yazd": 905, "ardabil": 560, "bandar-abbas": 1470, "arak": 300, "zanjan": 360, "sanandaj": 140, "qazvin": 425, "khorramabad": 185, "gorgan": 900, "sari": 740, "bojnord": 1225, "bushehr": 865, "birjand": 1410, "ilam": 120, "shahrekord": 515, "semnan": 735, "yasuj": 725, "kashan": 500, "saveh": 385, "sirjan": 1210, "rafsanjan": 1170, "assaluyeh": 1150, "chabahar": 2045, "bandar-imam": 585, "mahshahr": 575, "abadan": 565, "khorramshahr": 550, "dezful": 310, "andimeshk": 295, "bandar-anzali": 510, "astara": 600, "bazargan": 760, "khoy": 630, "maragheh": 435, "marand": 585, "borujerd": 200, "malayer": 200, "shahroud": 935, "sabzevar": 1225, "neyshabur": 1345, "torbat-heydarieh": 1380, "gonbad-kavus": 990, "amol": 665, "babol": 700, "qaemshahr": 715, "mehran": 195, "qasr-shirin": 170, "marvdasht": 905, "jahrom": 1105, "lar": 1255, "najafabad": 545, "shahreza": 640, "ardakan": 845, "bam": 1505, "jiroft": 1475, "zabol": 1735, "iranshahr": 1885}, "urmia": {"tehran": 780, "mashhad": 1610, "isfahan": 1005, "karaj": 690, "shiraz": 1395, "tabriz": 150, "qom": 760, "ahvaz": 950, "kermanshah": 500, "urmia": 0, "rasht": 495, "zahedan": 2125, "hamadan": 540, "kerman": 1700, "yazd": 1310, "ardabil": 365, "bandar-abbas": 1930, "arak": 700, "zanjan": 395, "sanandaj": 375, "qazvin": 570, "khorramabad": 670, "gorgan": 1035, "sari": 890, "bojnord": 1340, "bushehr": 1360, "birjand": 1715, "ilam": 560, "shahrekord": 975, "semnan": 960, "yasuj": 1205, "kashan": 860, "saveh": 685, "sirjan": 1650, "rafsanjan": 1590, "assaluyeh": 1640, "chabahar": 2485, "bandar-imam": 1085, "mahshahr": 1075, "abadan": 1060, "khorramshahr": 1040, "dezful": 805, "andimeshk": 795, "bandar-anzali": 480, "astara": 430, "bazargan": 265, "khoy": 140, "maragheh": 130, "marand": 145, "borujerd": 650, "malayer": 615, "shahroud": 1100, "sabzevar": 1400, "neyshabur": 1525, "torbat-heydarieh": 1600, "gonbad-kavus": 1105, "amol": 815, "babol": 850, "qaemshahr": 870, "mehran": 625, "qasr-shirin": 420, "marvdasht": 1380, "jahrom": 1585, "lar": 1735, "najafabad": 980, "shahreza": 1085, "ardakan": 1240, "bam": 1920, "jiroft": 1905, "zabol": 2070, "iranshahr": 2305}, "rasht": {"tehran": 330, "mashhad": 1115, "isfahan": 680, "karaj": 250, "shiraz": 1115, "tabriz": 485, "qom": 390, "ahvaz": 830, "kermanshah": 495, "urmia": 495, "rasht": 0, "zahedan": 1680, "hamadan": 360, "kerman": 1290, "yazd": 920, "ardabil": 260, "bandar-abbas": 1595, "arak": 440, "zanjan": 150, "sanandaj": 395, "qazvin": 175, "khorramabad": 540, "gorgan": 540, "sari": 330, "bojnord": 850, "bushehr": 1160, "birjand": 1245, "ilam": 615, "shahrekord": 700, "semnan": 485, "yasuj": 940, "kashan": 500, "saveh": 325, "sirjan": 1285, "rafsanjan": 1200, "assaluyeh": 1395, "chabahar": 2100, "bandar-imam": 945, "mahshahr": 930, "abadan": 970, "khorramshahr": 955, "dezful": 690, "andimeshk": 680, "bandar-anzali": 30, "astara": 175, "bazargan": 635, "khoy": 535, "maragheh": 365, "marand": 445, "borujerd": 475, "malayer": 420, "shahroud": 605, "sabzevar": 905, "neyshabur": 1030, "torbat-heydarieh": 1105, "gonbad-kavus": 615, "amol": 325, "babol": 355, "qaemshahr": 380, "mehran": 690, "qasr-shirin": 590, "marvdasht": 1085, "jahrom": 1295, "lar": 1435, "najafabad": 670, "shahreza": 770, "ardakan": 850, "bam": 1515, "jiroft": 1515, "zabol": 1610, "iranshahr": 1895}, "zahedan": {"tehran": 1560, "mashhad": 950, "isfahan": 1170, "karaj": 1445, "shiraz": 995, "tabriz": 2045, "qom": 1365, "ahvaz": 1470, "kermanshah": 1745, "urmia": 2125, "rasht": 1680, "zahedan": 0, "hamadan": 1615, "kerman": 535, "yazd": 840, "ardabil": 1875, "bandar-abbas": 640, "arak": 1455, "zanjan": 1735, "sanandaj": 1800, "qazvin": 1565, "khorramabad": 1570, "gorgan": 1255, "sari": 1325, "bojnord": 1170, "bushehr": 1210, "birjand": 505, "ilam": 1790, "shahrekord": 1245, "semnan": 1205, "yasuj": 1120, "kashan": 1270, "saveh": 1440, "sirjan": 620, "rafsanjan": 595, "assaluyeh": 1040, "chabahar": 580, "bandar-imam": 1415, "mahshahr": 1400, "abadan": 1505, "khorramshahr": 1520, "dezful": 1525, "andimeshk": 1535, "bandar-anzali": 1710, "astara": 1840, "bazargan": 2310, "khoy": 2200, "maragheh": 2000, "marand": 2115, "borujerd": 1545, "malayer": 1555, "shahroud": 1170, "sabzevar": 995, "neyshabur": 955, "torbat-heydarieh": 820, "gonbad-kavus": 1255, "amol": 1375, "babol": 1355, "qaemshahr": 1335, "mehran": 1800, "qasr-shirin": 1915, "marvdasht": 965, "jahrom": 890, "lar": 830, "najafabad": 1200, "shahreza": 1120, "ardakan": 900, "bam": 305, "jiroft": 395, "zabol": 225, "iranshahr": 315}, "hamadan": {"tehran": 320, "mashhad": 1260, "isfahan": 465, "karaj": 310, "shiraz": 860, "tabriz": 520, "qom": 270, "ahvaz": 480, "kermanshah": 185, "urmia": 540, "rasht": 360, "zahedan": 1615, "hamadan": 0, "kerman": 1175, "yazd": 785, "ardabil": 475, "bandar-abbas": 1395, "arak": 175, "zanjan": 260, "sanandaj": 170, "qazvin": 235, "khorramabad": 245, "gorgan": 720, "sari": 565, "bojnord": 1050, "bushehr": 855, "birjand": 1255, "ilam": 285, "shahrekord": 435, "semnan": 560, "yasuj": 670, "kashan": 350, "saveh": 210, "sirjan": 1115, "rafsanjan": 1060, "assaluyeh": 1120, "chabahar": 1950, "bandar-imam": 605, "mahshahr": 590, "abadan": 615, "khorramshahr": 600, "dezful": 335, "andimeshk": 325, "bandar-anzali": 385, "astara": 500, "bazargan": 780, "khoy": 650, "maragheh": 440, "marand": 585, "borujerd": 125, "malayer": 80, "shahroud": 760, "sabzevar": 1045, "neyshabur": 1170, "torbat-heydarieh": 1210, "gonbad-kavus": 815, "amol": 490, "babol": 525, "qaemshahr": 540, "mehran": 355, "qasr-shirin": 335, "marvdasht": 845, "jahrom": 1050, "lar": 1195, "najafabad": 445, "shahreza": 545, "ardakan": 720, "bam": 1390, "jiroft": 1370, "zabol": 1590, "iranshahr": 1775}, "kerman": {"tehran": 990, "mashhad": 910, "isfahan": 670, "karaj": 1045, "shiraz": 570, "tabriz": 1635, "qom": 940, "ahvaz": 1005, "kermanshah": 1290, "urmia": 1700, "rasht": 1290, "zahedan": 535, "hamadan": 1175, "kerman": 0, "yazd": 365, "ardabil": 1485, "bandar-abbas": 485, "arak": 1010, "zanjan": 1325, "sanandaj": 1360, "qazvin": 1160, "khorramabad": 1115, "gorgan": 955, "sari": 980, "bojnord": 990, "bushehr": 775, "birjand": 615, "ilam": 1330, "shahrekord": 785, "semnan": 845, "yasuj": 655, "kashan": 835, "saveh": 1020, "sirjan": 205, "rafsanjan": 130, "assaluyeh": 665, "chabahar": 815, "bandar-imam": 955, "mahshahr": 940, "abadan": 1045, "khorramshahr": 1060, "dezful": 1060, "andimeshk": 1070, "bandar-anzali": 1320, "astara": 1460, "bazargan": 1905, "khoy": 1785, "maragheh": 1580, "marand": 1705, "borujerd": 1095, "malayer": 1110, "shahroud": 880, "sabzevar": 820, "neyshabur": 840, "torbat-heydarieh": 730, "gonbad-kavus": 985, "amol": 1010, "babol": 1000, "qaemshahr": 980, "mehran": 1340, "qasr-shirin": 1460, "marvdasht": 515, "jahrom": 490, "lar": 490, "najafabad": 745, "shahreza": 660, "ardakan": 455, "bam": 225, "jiroft": 235, "zabol": 535, "iranshahr": 610}, "yazd": {"tehran": 620, "mashhad": 900, "isfahan": 320, "karaj": 670, "shiraz": 440, "tabriz": 1250, "qom": 550, "ahvaz": 670, "kermanshah": 905, "urmia": 1310, "rasht": 920, "zahedan": 840, "hamadan": 785, "kerman": 365, "yazd": 0, "ardabil": 1110, "bandar-abbas": 690, "arak": 620, "zanjan": 940, "sanandaj": 970, "qazvin": 780, "khorramabad": 730, "gorgan": 680, "sari": 660, "bojnord": 840, "bushehr": 585, "birjand": 580, "ilam": 950, "shahrekord": 410, "semnan": 520, "yasuj": 370, "kashan": 445, "saveh": 630, "sirjan": 370, "rafsanjan": 280, "assaluyeh": 645, "chabahar": 1185, "bandar-imam": 655, "mahshahr": 635, "abadan": 745, "khorramshahr": 755, "dezful": 700, "andimeshk": 705, "bandar-anzali": 950, "astara": 1090, "bazargan": 1520, "khoy": 1400, "maragheh": 1190, "marand": 1320, "borujerd": 705, "malayer": 720, "shahroud": 625, "sabzevar": 705, "neyshabur": 780, "torbat-heydarieh": 725, "gonbad-kavus": 745, "amol": 670, "babol": 670, "qaemshahr": 650, "mehran": 965, "qasr-shirin": 1075, "marvdasht": 335, "jahrom": 480, "lar": 580, "najafabad": 365, "shahreza": 290, "ardakan": 70, "bam": 610, "jiroft": 600, "zabol": 850, "iranshahr": 995}, "ardabil": {"tehran": 590, "mashhad": 1270, "isfahan": 860, "karaj": 440, "shiraz": 1290, "tabriz": 215, "qom": 575, "ahvaz": 955, "kermanshah": 560, "urmia": 365, "rasht": 260, "zahedan": 1875, "hamadan": 475, "kerman": 1485, "yazd": 1110, "ardabil": 0, "bandar-abbas": 1785, "arak": 595, "zanjan": 220, "sanandaj": 430, "qazvin": 330, "khorramabad": 655, "gorgan": 700, "sari": 570, "bojnord": 990, "bushehr": 1320, "birjand": 1430, "ilam": 670, "shahrekord": 865, "semnan": 670, "yasuj": 1110, "kashan": 685, "saveh": 500, "sirjan": 1480, "rafsanjan": 1390, "assaluyeh": 1565, "chabahar": 2295, "bandar-imam": 1080, "mahshahr": 1065, "abadan": 1090, "khorramshahr": 1075, "dezful": 810, "andimeshk": 800, "bandar-anzali": 165, "astara": 65, "bazargan": 450, "khoy": 365, "maragheh": 255, "marand": 275, "borujerd": 600, "malayer": 550, "shahroud": 775, "sabzevar": 1070, "neyshabur": 1185, "torbat-heydarieh": 1275, "gonbad-kavus": 760, "amol": 510, "babol": 535, "qaemshahr": 560, "mehran": 745, "qasr-shirin": 595, "marvdasht": 1265, "jahrom": 1475, "lar": 1615, "najafabad": 850, "shahreza": 950, "ardakan": 1040, "bam": 1705, "jiroft": 1705, "zabol": 1795, "iranshahr": 2090}, "bandar-abbas": {"tehran": 1280, "mashhad": 1310, "isfahan": 960, "karaj": 1350, "shiraz": 585, "tabriz": 1900, "qom": 1210, "ahvaz": 1110, "kermanshah": 1470, "urmia": 1930, "rasht": 1595, "zahedan": 640, "hamadan": 1395, "kerman": 485, "yazd": 690, "ardabil": 1785, "bandar-abbas": 0, "arak": 1230, "zanjan": 1595, "sanandaj": 1565, "qazvin": 1450, "khorramabad": 1280, "gorgan": 1350, "sari": 1345, "bojnord": 1425, "bushehr": 705, "birjand": 860, "ilam": 1470, "shahrekord": 960, "semnan": 1205, "yasuj": 740, "kashan": 1100, "saveh": 1285, "sirjan": 320, "rafsanjan": 445, "assaluyeh": 450, "chabahar": 600, "bandar-imam": 980, "mahshahr": 975, "abadan": 1055, "khorramshahr": 1080, "dezful": 1185, "andimeshk": 1195, "bandar-anzali": 1625, "astara": 1770, "bazargan": 2165, "khoy": 2040, "maragheh": 1830, "marand": 1970, "borujerd": 1285, "malayer": 1320, "shahroud": 1280, "sabzevar": 1255, "neyshabur": 1280, "torbat-heydarieh": 1170, "gonbad-kavus": 1395, "amol": 1360, "babol": 1360, "qaemshahr": 1340, "mehran": 1455, "qasr-shirin": 1620, "marvdasht": 560, "jahrom": 380, "lar": 245, "najafabad": 955, "shahreza": 850, "ardakan": 755, "bam": 365, "jiroft": 270, "zabol": 820, "iranshahr": 540}, "arak": {"tehran": 290, "mashhad": 1155, "isfahan": 285, "karaj": 280, "shiraz": 705, "tabriz": 670, "qom": 155, "ahvaz": 400, "kermanshah": 300, "urmia": 700, "rasht": 440, "zahedan": 1455, "hamadan": 175, "kerman": 1010, "yazd": 620, "ardabil": 595, "bandar-abbas": 1230, "arak": 0, "zanjan": 380, "sanandaj": 350, "qazvin": 300, "khorramabad": 175, "gorgan": 655, "sari": 510, "bojnord": 975, "bushehr": 725, "birjand": 1110, "ilam": 380, "shahrekord": 280, "semnan": 465, "yasuj": 520, "kashan": 195, "saveh": 150, "sirjan": 950, "rafsanjan": 895, "assaluyeh": 975, "chabahar": 1785, "bandar-imam": 510, "mahshahr": 490, "abadan": 545, "khorramshahr": 535, "dezful": 280, "andimeshk": 275, "bandar-anzali": 465, "astara": 605, "bazargan": 935, "khoy": 810, "maragheh": 595, "marand": 740, "borujerd": 110, "malayer": 105, "shahroud": 675, "sabzevar": 945, "neyshabur": 1065, "torbat-heydarieh": 1090, "gonbad-kavus": 750, "amol": 445, "babol": 475, "qaemshahr": 485, "mehran": 425, "qasr-shirin": 470, "marvdasht": 685, "jahrom": 895, "lar": 1040, "najafabad": 280, "shahreza": 380, "ardakan": 555, "bam": 1230, "jiroft": 1205, "zabol": 1435, "iranshahr": 1610}, "zanjan": {"tehran": 330, "mashhad": 1235, "isfahan": 660, "karaj": 295, "shiraz": 1085, "tabriz": 295, "qom": 390, "ahvaz": 740, "kermanshah": 360, "urmia": 395, "rasht": 150, "zahedan": 1735, "hamadan": 260, "kerman": 1325, "yazd": 940, "ardabil": 220, "bandar-abbas": 1595, "arak": 380, "zanjan": 0, "sanandaj": 250, "qazvin": 175, "khorramabad": 440, "gorgan": 660, "sari": 505, "bojnord": 980, "bushehr": 1100, "birjand": 1325, "ilam": 480, "shahrekord": 660, "semnan": 570, "yasuj": 900, "kashan": 495, "saveh": 310, "sirjan": 1295, "rafsanjan": 1220, "assaluyeh": 1355, "chabahar": 2125, "bandar-imam": 865, "mahshahr": 845, "abadan": 875, "khorramshahr": 860, "dezful": 590, "andimeshk": 580, "bandar-anzali": 155, "astara": 245, "bazargan": 580, "khoy": 465, "maragheh": 265, "marand": 380, "borujerd": 385, "malayer": 330, "shahroud": 720, "sabzevar": 1020, "neyshabur": 1145, "torbat-heydarieh": 1215, "gonbad-kavus": 740, "amol": 430, "babol": 465, "qaemshahr": 485, "mehran": 555, "qasr-shirin": 440, "marvdasht": 1060, "jahrom": 1270, "lar": 1415, "najafabad": 645, "shahreza": 750, "ardakan": 870, "bam": 1545, "jiroft": 1540, "zabol": 1680, "iranshahr": 1930}, "sanandaj": {"tehran": 510, "mashhad": 1420, "isfahan": 650, "karaj": 450, "shiraz": 1025, "tabriz": 450, "qom": 450, "ahvaz": 585, "kermanshah": 140, "urmia": 375, "rasht": 395, "zahedan": 1800, "hamadan": 170, "kerman": 1360, "yazd": 970, "ardabil": 430, "bandar-abbas": 1565, "arak": 350, "zanjan": 250, "sanandaj": 0, "qazvin": 360, "khorramabad": 295, "gorgan": 855, "sari": 700, "bojnord": 1185, "bushehr": 990, "birjand": 1435, "ilam": 240, "shahrekord": 605, "semnan": 720, "yasuj": 835, "kashan": 535, "saveh": 380, "sirjan": 1295, "rafsanjan": 1245, "assaluyeh": 1265, "chabahar": 2130, "bandar-imam": 715, "mahshahr": 705, "abadan": 705, "khorramshahr": 685, "dezful": 435, "andimeshk": 425, "bandar-anzali": 405, "astara": 475, "bazargan": 630, "khoy": 500, "maragheh": 295, "marand": 450, "borujerd": 280, "malayer": 250, "shahroud": 905, "sabzevar": 1200, "neyshabur": 1325, "torbat-heydarieh": 1375, "gonbad-kavus": 945, "amol": 620, "babol": 660, "qaemshahr": 675, "mehran": 315, "qasr-shirin": 195, "marvdasht": 1010, "jahrom": 1215, "lar": 1360, "najafabad": 625, "shahreza": 725, "ardakan": 905, "bam": 1580, "jiroft": 1555, "zabol": 1775, "iranshahr": 1960}, "qazvin": {"tehran": 155, "mashhad": 1070, "isfahan": 535, "karaj": 120, "shiraz": 970, "tabriz": 480, "qom": 245, "ahvaz": 700, "kermanshah": 425, "urmia": 570, "rasht": 175, "zahedan": 1565, "hamadan": 235, "kerman": 1160, "yazd": 780, "ardabil": 330, "bandar-abbas": 1450, "arak": 300, "zanjan": 175, "sanandaj": 360, "qazvin": 0, "khorramabad": 425, "gorgan": 500, "sari": 340, "bojnord": 825, "bushehr": 1015, "birjand": 1145, "ilam": 545, "shahrekord": 550, "semnan": 390, "yasuj": 795, "kashan": 355, "saveh": 175, "sirjan": 1145, "rafsanjan": 1060, "assaluyeh": 1250, "chabahar": 1965, "bandar-imam": 810, "mahshahr": 795, "abadan": 840, "khorramshahr": 830, "dezful": 565, "andimeshk": 560, "bandar-anzali": 175, "astara": 325, "bazargan": 750, "khoy": 635, "maragheh": 445, "marand": 550, "borujerd": 355, "malayer": 305, "shahroud": 555, "sabzevar": 855, "neyshabur": 975, "torbat-heydarieh": 1040, "gonbad-kavus": 585, "amol": 260, "babol": 300, "qaemshahr": 320, "mehran": 615, "qasr-shirin": 555, "marvdasht": 940, "jahrom": 1150, "lar": 1285, "najafabad": 525, "shahreza": 625, "ardakan": 710, "bam": 1385, "jiroft": 1380, "zabol": 1505, "iranshahr": 1765}, "khorramabad": {"tehran": 490, "mashhad": 1330, "isfahan": 400, "karaj": 435, "shiraz": 730, "tabriz": 675, "qom": 330, "ahvaz": 340, "kermanshah": 185, "urmia": 670, "rasht": 540, "zahedan": 1570, "hamadan": 245, "kerman": 1115, "yazd": 730, "ardabil": 655, "bandar-abbas": 1280, "arak": 175, "zanjan": 440, "sanandaj": 295, "qazvin": 425, "khorramabad": 0, "gorgan": 825, "sari": 680, "bojnord": 1145, "bushehr": 695, "birjand": 1255, "ilam": 225, "shahrekord": 330, "semnan": 640, "yasuj": 540, "kashan": 355, "saveh": 310, "sirjan": 1025, "rafsanjan": 990, "assaluyeh": 970, "chabahar": 1855, "bandar-imam": 430, "mahshahr": 415, "abadan": 435, "khorramshahr": 420, "dezful": 155, "andimeshk": 145, "bandar-anzali": 565, "astara": 685, "bazargan": 925, "khoy": 795, "maragheh": 590, "marand": 740, "borujerd": 70, "malayer": 125, "shahroud": 850, "sabzevar": 1120, "neyshabur": 1240, "torbat-heydarieh": 1260, "gonbad-kavus": 925, "amol": 610, "babol": 645, "qaemshahr": 655, "mehran": 255, "qasr-shirin": 350, "marvdasht": 720, "jahrom": 920, "lar": 1070, "najafabad": 365, "shahreza": 455, "ardakan": 675, "bam": 1325, "jiroft": 1290, "zabol": 1570, "iranshahr": 1700}, "gorgan": {"tehran": 400, "mashhad": 560, "isfahan": 655, "karaj": 415, "shiraz": 1020, "tabriz": 910, "qom": 500, "ahvaz": 1005, "kermanshah": 900, "urmia": 1035, "rasht": 540, "zahedan": 1255, "hamadan": 720, "kerman": 955, "yazd": 680, "ardabil": 700, "bandar-abbas": 1350, "arak": 655, "zanjan": 660, "sanandaj": 855, "qazvin": 500, "khorramabad": 825, "gorgan": 0, "sari": 160, "bojnord": 330, "bushehr": 1170, "birjand": 770, "ilam": 1005, "shahrekord": 745, "semnan": 210, "yasuj": 910, "kashan": 520, "saveh": 520, "sirjan": 1030, "rafsanjan": 905, "assaluyeh": 1310, "chabahar": 1750, "bandar-imam": 1080, "mahshahr": 1055, "abadan": 1140, "khorramshahr": 1140, "dezful": 920, "andimeshk": 920, "bandar-anzali": 555, "astara": 645, "bazargan": 1145, "khoy": 1060, "maragheh": 905, "marand": 970, "borujerd": 760, "malayer": 720, "shahroud": 85, "sabzevar": 370, "neyshabur": 490, "torbat-heydarieh": 575, "gonbad-kavus": 95, "amol": 235, "babol": 200, "qaemshahr": 185, "mehran": 1065, "qasr-shirin": 1045, "marvdasht": 980, "jahrom": 1155, "lar": 1265, "najafabad": 675, "shahreza": 730, "ardakan": 625, "bam": 1160, "jiroft": 1190, "zabol": 1135, "iranshahr": 1515}, "sari": {"tehran": 270, "mashhad": 730, "isfahan": 560, "karaj": 255, "shiraz": 965, "tabriz": 775, "qom": 360, "ahvaz": 880, "kermanshah": 740, "urmia": 890, "rasht": 330, "zahedan": 1325, "hamadan": 565, "kerman": 980, "yazd": 660, "ardabil": 570, "bandar-abbas": 1345, "arak": 510, "zanjan": 505, "sanandaj": 700, "qazvin": 340, "khorramabad": 680, "gorgan": 160, "sari": 0, "bojnord": 485, "bushehr": 1085, "birjand": 865, "ilam": 850, "shahrekord": 635, "semnan": 140, "yasuj": 830, "kashan": 400, "saveh": 370, "sirjan": 1025, "rafsanjan": 915, "assaluyeh": 1255, "chabahar": 1795, "bandar-imam": 960, "mahshahr": 940, "abadan": 1015, "khorramshahr": 1015, "dezful": 780, "andimeshk": 780, "bandar-anzali": 415, "astara": 525, "bazargan": 1020, "khoy": 925, "maragheh": 760, "marand": 835, "borujerd": 610, "malayer": 570, "shahroud": 215, "sabzevar": 515, "neyshabur": 640, "torbat-heydarieh": 710, "gonbad-kavus": 250, "amol": 80, "babol": 40, "qaemshahr": 25, "mehran": 915, "qasr-shirin": 885, "marvdasht": 925, "jahrom": 1115, "lar": 1235, "najafabad": 575, "shahreza": 640, "ardakan": 595, "bam": 1195, "jiroft": 1215, "zabol": 1230, "iranshahr": 1570}, "bojnord": {"tehran": 720, "mashhad": 255, "isfahan": 920, "karaj": 740, "shiraz": 1215, "tabriz": 1205, "qom": 820, "ahvaz": 1300, "kermanshah": 1225, "urmia": 1340, "rasht": 850, "zahedan": 1170, "hamadan": 1050, "kerman": 990, "yazd": 840, "ardabil": 990, "bandar-abbas": 1425, "arak": 975, "zanjan": 980, "sanandaj": 1185, "qazvin": 825, "khorramabad": 1145, "gorgan": 330, "sari": 485, "bojnord": 0, "bushehr": 1395, "birjand": 670, "ilam": 1330, "shahrekord": 1020, "semnan": 510, "yasuj": 1145, "kashan": 820, "saveh": 845, "sirjan": 1120, "rafsanjan": 985, "assaluyeh": 1485, "chabahar": 1725, "bandar-imam": 1355, "mahshahr": 1330, "abadan": 1425, "khorramshahr": 1425, "dezful": 1230, "andimeshk": 1225, "bandar-anzali": 860, "astara": 930, "bazargan": 1420, "khoy": 1350, "maragheh": 1215, "marand": 1260, "borujerd": 1080, "malayer": 1045, "shahroud": 295, "sabzevar": 180, "neyshabur": 240, "torbat-heydarieh": 370, "gonbad-kavus": 240, "amol": 565, "babol": 525, "qaemshahr": 510, "mehran": 1390, "qasr-shirin": 1370, "marvdasht": 1170, "jahrom": 1310, "lar": 1395, "najafabad": 945, "shahreza": 975, "ardakan": 805, "bam": 1160, "jiroft": 1215, "zabol": 1010, "iranshahr": 1470}, "bushehr": {"tehran": 1220, "mashhad": 1435, "isfahan": 525, "karaj": 955, "shiraz": 300, "tabriz": 1370, "qom": 790, "ahvaz": 445, "kermanshah": 865, "urmia": 1360, "rasht": 1160, "zahedan": 1210, "hamadan": 855, "kerman": 775, "yazd": 585, "ardabil": 1320, "bandar-abbas": 705, "arak": 725, "zanjan": 1100, "sanandaj": 990, "qazvin": 1015, "khorramabad": 695, "gorgan": 1170, "sari": 1085, "bojnord": 1395, "bushehr": 0, "birjand": 1130, "ilam": 830, "shahrekord": 470, "semnan": 965, "yasuj": 260, "kashan": 700, "saveh": 845, "sirjan": 590, "rafsanjan": 655, "assaluyeh": 295, "chabahar": 1305, "bandar-imam": 295, "mahshahr": 300, "abadan": 360, "khorramshahr": 380, "dezful": 555, "andimeshk": 570, "bandar-anzali": 1190, "astara": 1330, "bazargan": 1620, "khoy": 1485, "maragheh": 1280, "marand": 1435, "borujerd": 730, "malayer": 775, "shahroud": 1140, "sabzevar": 1280, "neyshabur": 1365, "torbat-heydarieh": 1315, "gonbad-kavus": 1255, "amol": 1055, "babol": 1075, "qaemshahr": 1065, "mehran": 800, "qasr-shirin": 985, "marvdasht": 270, "jahrom": 335, "lar": 460, "najafabad": 515, "shahreza": 445, "ardakan": 600, "bam": 910, "jiroft": 835, "zabol": 1310, "iranshahr": 1225}, "birjand": {"tehran": 1290, "mashhad": 490, "isfahan": 875, "karaj": 1030, "shiraz": 905, "tabriz": 1620, "qom": 985, "ahvaz": 1250, "kermanshah": 1410, "urmia": 1715, "rasht": 1245, "zahedan": 505, "hamadan": 1255, "kerman": 615, "yazd": 580, "ardabil": 1430, "bandar-abbas": 860, "arak": 1110, "zanjan": 1325, "sanandaj": 1435, "qazvin": 1145, "khorramabad": 1255, "gorgan": 770, "sari": 865, "bojnord": 670, "bushehr": 1130, "birjand": 0, "ilam": 1480, "shahrekord": 975, "semnan": 760, "yasuj": 945, "kashan": 910, "saveh": 1055, "sirjan": 630, "rafsanjan": 510, "assaluyeh": 1085, "chabahar": 1060, "bandar-imam": 1235, "mahshahr": 1215, "abadan": 1330, "khorramshahr": 1340, "dezful": 1255, "andimeshk": 1260, "bandar-anzali": 1270, "astara": 1390, "bazargan": 1880, "khoy": 1775, "maragheh": 1590, "marand": 1690, "borujerd": 1215, "malayer": 1210, "shahroud": 685, "sabzevar": 495, "neyshabur": 465, "torbat-heydarieh": 330, "gonbad-kavus": 760, "amol": 925, "babol": 900, "qaemshahr": 875, "mehran": 1510, "qasr-shirin": 1580, "marvdasht": 860, "jahrom": 900, "lar": 920, "najafabad": 910, "shahreza": 865, "ardakan": 610, "bam": 530, "jiroft": 605, "zabol": 370, "iranshahr": 800}, "ilam": {"tehran": 680, "mashhad": 1535, "isfahan": 620, "karaj": 595, "shiraz": 915, "tabriz": 615, "qom": 525, "ahvaz": 415, "kermanshah": 120, "urmia": 560, "rasht": 615, "zahedan": 1790, "hamadan": 285, "kerman": 1330, "yazd": 950, "ardabil": 670, "bandar-abbas": 1470, "arak": 380, "zanjan": 480, "sanandaj": 240, "qazvin": 545, "khorramabad": 225, "gorgan": 1005, "sari": 850, "bojnord": 1330, "bushehr": 830, "birjand": 1480, "ilam": 0, "shahrekord": 545, "semnan": 835, "yasuj": 730, "kashan": 575, "saveh": 485, "sirjan": 1230, "rafsanjan": 1205, "assaluyeh": 1120, "chabahar": 2055, "bandar-imam": 540, "mahshahr": 535, "abadan": 505, "khorramshahr": 485, "dezful": 285, "andimeshk": 275, "bandar-anzali": 630, "astara": 715, "bazargan": 825, "khoy": 695, "maragheh": 520, "marand": 665, "borujerd": 270, "malayer": 290, "shahroud": 1040, "sabzevar": 1320, "neyshabur": 1440, "torbat-heydarieh": 1470, "gonbad-kavus": 1100, "amol": 775, "babol": 810, "qaemshahr": 825, "mehran": 75, "qasr-shirin": 155, "marvdasht": 910, "jahrom": 1100, "lar": 1245, "najafabad": 585, "shahreza": 670, "ardakan": 895, "bam": 1535, "jiroft": 1500, "zabol": 1790, "iranshahr": 1910}, "shahrekord": {"tehran": 520, "mashhad": 1135, "isfahan": 105, "karaj": 485, "shiraz": 430, "tabriz": 950, "qom": 320, "ahvaz": 290, "kermanshah": 515, "urmia": 975, "rasht": 700, "zahedan": 1245, "hamadan": 435, "kerman": 785, "yazd": 410, "ardabil": 865, "bandar-abbas": 960, "arak": 280, "zanjan": 660, "sanandaj": 605, "qazvin": 550, "khorramabad": 330, "gorgan": 745, "sari": 635, "bojnord": 1020, "bushehr": 470, "birjand": 975, "ilam": 545, "shahrekord": 0, "semnan": 535, "yasuj": 245, "kashan": 235, "saveh": 375, "sirjan": 695, "rafsanjan": 660, "assaluyeh": 700, "chabahar": 1525, "bandar-imam": 335, "mahshahr": 315, "abadan": 405, "khorramshahr": 410, "dezful": 285, "andimeshk": 295, "bandar-anzali": 725, "astara": 870, "bazargan": 1215, "khoy": 1085, "maragheh": 875, "marand": 1020, "borujerd": 325, "malayer": 360, "shahroud": 735, "sabzevar": 945, "neyshabur": 1050, "torbat-heydarieh": 1040, "gonbad-kavus": 835, "amol": 595, "babol": 620, "qaemshahr": 615, "mehran": 555, "qasr-shirin": 680, "marvdasht": 410, "jahrom": 615, "lar": 765, "najafabad": 70, "shahreza": 125, "ardakan": 365, "bam": 995, "jiroft": 960, "zabol": 1260, "iranshahr": 1370}, "semnan": {"tehran": 225, "mashhad": 700, "isfahan": 450, "karaj": 275, "shiraz": 830, "tabriz": 860, "qom": 310, "ahvaz": 800, "kermanshah": 735, "urmia": 960, "rasht": 485, "zahedan": 1205, "hamadan": 560, "kerman": 845, "yazd": 520, "ardabil": 670, "bandar-abbas": 1205, "arak": 465, "zanjan": 570, "sanandaj": 720, "qazvin": 390, "khorramabad": 640, "gorgan": 210, "sari": 140, "bojnord": 510, "bushehr": 965, "birjand": 760, "ilam": 835, "shahrekord": 535, "semnan": 0, "yasuj": 710, "kashan": 315, "saveh": 350, "sirjan": 885, "rafsanjan": 775, "assaluyeh": 1120, "chabahar": 1660, "bandar-imam": 870, "mahshahr": 845, "abadan": 930, "khorramshahr": 930, "dezful": 720, "andimeshk": 720, "bandar-anzali": 510, "astara": 635, "bazargan": 1115, "khoy": 1015, "maragheh": 830, "marand": 925, "borujerd": 575, "malayer": 545, "shahroud": 210, "sabzevar": 485, "neyshabur": 610, "torbat-heydarieh": 655, "gonbad-kavus": 305, "amol": 170, "babol": 155, "qaemshahr": 135, "mehran": 890, "qasr-shirin": 895, "marvdasht": 790, "jahrom": 975, "lar": 1095, "najafabad": 465, "shahreza": 520, "ardakan": 455, "bam": 1065, "jiroft": 1080, "zabol": 1125, "iranshahr": 1440}, "yasuj": {"tehran": 780, "mashhad": 1200, "isfahan": 340, "karaj": 715, "shiraz": 175, "tabriz": 1190, "qom": 555, "ahvaz": 355, "kermanshah": 725, "urmia": 1205, "rasht": 940, "zahedan": 1120, "hamadan": 670, "kerman": 655, "yazd": 370, "ardabil": 1110, "bandar-abbas": 740, "arak": 520, "zanjan": 900, "sanandaj": 835, "qazvin": 795, "khorramabad": 540, "gorgan": 910, "sari": 830, "bojnord": 1145, "bushehr": 260, "birjand": 945, "ilam": 730, "shahrekord": 245, "semnan": 710, "yasuj": 0, "kashan": 460, "saveh": 615, "sirjan": 515, "rafsanjan": 525, "assaluyeh": 455, "chabahar": 1330, "bandar-imam": 300, "mahshahr": 285, "abadan": 395, "khorramshahr": 405, "dezful": 440, "andimeshk": 455, "bandar-anzali": 970, "astara": 1115, "bazargan": 1450, "khoy": 1320, "maragheh": 1110, "marand": 1255, "borujerd": 555, "malayer": 595, "shahroud": 885, "sabzevar": 1035, "neyshabur": 1125, "torbat-heydarieh": 1085, "gonbad-kavus": 995, "amol": 805, "babol": 820, "qaemshahr": 810, "mehran": 720, "qasr-shirin": 875, "marvdasht": 180, "jahrom": 380, "lar": 530, "najafabad": 270, "shahreza": 190, "ardakan": 365, "bam": 835, "jiroft": 785, "zabol": 1175, "iranshahr": 1195}, "kashan": {"tehran": 235, "mashhad": 975, "isfahan": 185, "karaj": 260, "shiraz": 620, "tabriz": 805, "qom": 110, "ahvaz": 485, "kermanshah": 500, "urmia": 860, "rasht": 500, "zahedan": 1270, "hamadan": 350, "kerman": 835, "yazd": 445, "ardabil": 685, "bandar-abbas": 1100, "arak": 195, "zanjan": 495, "sanandaj": 535, "qazvin": 355, "khorramabad": 355, "gorgan": 520, "sari": 400, "bojnord": 820, "bushehr": 700, "birjand": 910, "ilam": 575, "shahrekord": 235, "semnan": 315, "yasuj": 460, "kashan": 0, "saveh": 185, "sirjan": 800, "rafsanjan": 725, "assaluyeh": 910, "chabahar": 1630, "bandar-imam": 560, "mahshahr": 540, "abadan": 620, "khorramshahr": 620, "dezful": 410, "andimeshk": 410, "bandar-anzali": 530, "astara": 675, "bazargan": 1075, "khoy": 955, "maragheh": 745, "marand": 875, "borujerd": 305, "malayer": 300, "shahroud": 525, "sabzevar": 770, "neyshabur": 890, "torbat-heydarieh": 905, "gonbad-kavus": 615, "amol": 360, "babol": 380, "qaemshahr": 380, "mehran": 615, "qasr-shirin": 670, "marvdasht": 590, "jahrom": 800, "lar": 935, "najafabad": 185, "shahreza": 280, "ardakan": 380, "bam": 1055, "jiroft": 1045, "zabol": 1240, "iranshahr": 1445}, "saveh": {"tehran": 150, "mashhad": 1050, "isfahan": 360, "karaj": 130, "shiraz": 790, "tabriz": 620, "qom": 80, "ahvaz": 545, "kermanshah": 385, "urmia": 685, "rasht": 325, "zahedan": 1440, "hamadan": 210, "kerman": 1020, "yazd": 630, "ardabil": 500, "bandar-abbas": 1285, "arak": 150, "zanjan": 310, "sanandaj": 380, "qazvin": 175, "khorramabad": 310, "gorgan": 520, "sari": 370, "bojnord": 845, "bushehr": 845, "birjand": 1055, "ilam": 485, "shahrekord": 375, "semnan": 350, "yasuj": 615, "kashan": 185, "saveh": 0, "sirjan": 985, "rafsanjan": 910, "assaluyeh": 1075, "chabahar": 1815, "bandar-imam": 650, "mahshahr": 630, "abadan": 690, "khorramshahr": 680, "dezful": 425, "andimeshk": 420, "bandar-anzali": 350, "astara": 500, "bazargan": 890, "khoy": 770, "maragheh": 565, "marand": 690, "borujerd": 240, "malayer": 200, "shahroud": 550, "sabzevar": 835, "neyshabur": 960, "torbat-heydarieh": 1000, "gonbad-kavus": 615, "amol": 300, "babol": 335, "qaemshahr": 345, "mehran": 545, "qasr-shirin": 545, "marvdasht": 765, "jahrom": 975, "lar": 1115, "najafabad": 350, "shahreza": 450, "ardakan": 560, "bam": 1240, "jiroft": 1230, "zabol": 1400, "iranshahr": 1625}, "sirjan": {"tehran": 995, "mashhad": 1045, "isfahan": 650, "karaj": 1040, "shiraz": 370, "tabriz": 1605, "qom": 910, "ahvaz": 870, "kermanshah": 1210, "urmia": 1650, "rasht": 1285, "zahedan": 620, "hamadan": 1115, "kerman": 205, "yazd": 370, "ardabil": 1480, "bandar-abbas": 320, "arak": 950, "zanjan": 1295, "sanandaj": 1295, "qazvin": 1145, "khorramabad": 1025, "gorgan": 1030, "sari": 1025, "bojnord": 1120, "bushehr": 590, "birjand": 630, "ilam": 1230, "shahrekord": 695, "semnan": 885, "yasuj": 515, "kashan": 800, "saveh": 985, "sirjan": 0, "rafsanjan": 135, "assaluyeh": 460, "chabahar": 835, "bandar-imam": 800, "mahshahr": 790, "abadan": 890, "khorramshahr": 910, "dezful": 950, "andimeshk": 960, "bandar-anzali": 1315, "astara": 1460, "bazargan": 1875, "khoy": 1750, "maragheh": 1540, "marand": 1675, "borujerd": 1020, "malayer": 1045, "shahroud": 965, "sabzevar": 960, "neyshabur": 1000, "torbat-heydarieh": 900, "gonbad-kavus": 1075, "amol": 1040, "babol": 1040, "qaemshahr": 1020, "mehran": 1230, "qasr-shirin": 1370, "marvdasht": 350, "jahrom": 285, "lar": 295, "najafabad": 670, "shahreza": 575, "ardakan": 440, "bam": 325, "jiroft": 270, "zabol": 725, "iranshahr": 680}, "rafsanjan": {"tehran": 900, "mashhad": 910, "isfahan": 595, "karaj": 950, "shiraz": 420, "tabriz": 1530, "qom": 835, "ahvaz": 875, "kermanshah": 1170, "urmia": 1590, "rasht": 1200, "zahedan": 595, "hamadan": 1060, "kerman": 130, "yazd": 280, "ardabil": 1390, "bandar-abbas": 445, "arak": 895, "zanjan": 1220, "sanandaj": 1245, "qazvin": 1060, "khorramabad": 990, "gorgan": 905, "sari": 915, "bojnord": 985, "bushehr": 655, "birjand": 510, "ilam": 1205, "shahrekord": 660, "semnan": 775, "yasuj": 525, "kashan": 725, "saveh": 910, "sirjan": 135, "rafsanjan": 0, "assaluyeh": 575, "chabahar": 905, "bandar-imam": 820, "mahshahr": 810, "abadan": 915, "khorramshahr": 930, "dezful": 935, "andimeshk": 940, "bandar-anzali": 1225, "astara": 1370, "bazargan": 1800, "khoy": 1680, "maragheh": 1475, "marand": 1605, "borujerd": 970, "malayer": 990, "shahroud": 835, "sabzevar": 825, "neyshabur": 865, "torbat-heydarieh": 770, "gonbad-kavus": 950, "amol": 935, "babol": 930, "qaemshahr": 910, "mehran": 1210, "qasr-shirin": 1335, "marvdasht": 390, "jahrom": 395, "lar": 425, "najafabad": 625, "shahreza": 535, "ardakan": 350, "bam": 335, "jiroft": 315, "zabol": 660, "iranshahr": 720}, "assaluyeh": {"tehran": 1140, "mashhad": 1460, "isfahan": 725, "karaj": 1170, "shiraz": 290, "tabriz": 1635, "qom": 1010, "ahvaz": 710, "kermanshah": 1150, "urmia": 1640, "rasht": 1395, "zahedan": 1040, "hamadan": 1120, "kerman": 665, "yazd": 645, "ardabil": 1565, "bandar-abbas": 450, "arak": 975, "zanjan": 1355, "sanandaj": 1265, "qazvin": 1250, "khorramabad": 970, "gorgan": 1310, "sari": 1255, "bojnord": 1485, "bushehr": 295, "birjand": 1085, "ilam": 1120, "shahrekord": 700, "semnan": 1120, "yasuj": 455, "kashan": 910, "saveh": 1075, "sirjan": 460, "rafsanjan": 575, "assaluyeh": 0, "chabahar": 1035, "bandar-imam": 590, "mahshahr": 590, "abadan": 650, "khorramshahr": 675, "dezful": 840, "andimeshk": 855, "bandar-anzali": 1425, "astara": 1570, "bazargan": 1895, "khoy": 1765, "maragheh": 1555, "marand": 1705, "borujerd": 995, "malayer": 1040, "shahroud": 1265, "sabzevar": 1345, "neyshabur": 1405, "torbat-heydarieh": 1325, "gonbad-kavus": 1380, "amol": 1240, "babol": 1250, "qaemshahr": 1240, "mehran": 1090, "qasr-shirin": 1275, "marvdasht": 330, "jahrom": 185, "lar": 215, "najafabad": 725, "shahreza": 630, "ardakan": 685, "bam": 735, "jiroft": 645, "zabol": 1175, "iranshahr": 990}, "chabahar": {"tehran": 1805, "mashhad": 1515, "isfahan": 1485, "karaj": 1855, "shiraz": 1150, "tabriz": 2435, "qom": 1735, "ahvaz": 1675, "kermanshah": 2045, "urmia": 2485, "rasht": 2100, "zahedan": 580, "hamadan": 1950, "kerman": 815, "yazd": 1185, "ardabil": 2295, "bandar-abbas": 600, "arak": 1785, "zanjan": 2125, "sanandaj": 2130, "qazvin": 1965, "khorramabad": 1855, "gorgan": 1750, "sari": 1795, "bojnord": 1725, "bushehr": 1305, "birjand": 1060, "ilam": 2055, "shahrekord": 1525, "semnan": 1660, "yasuj": 1330, "kashan": 1630, "saveh": 1815, "sirjan": 835, "rafsanjan": 905, "assaluyeh": 1035, "chabahar": 0, "bandar-imam": 1575, "mahshahr": 1570, "abadan": 1655, "khorramshahr": 1675, "dezful": 1770, "andimeshk": 1780, "bandar-anzali": 2130, "astara": 2270, "bazargan": 2705, "khoy": 2585, "maragheh": 2375, "marand": 2505, "borujerd": 1850, "malayer": 1880, "shahroud": 1675, "sabzevar": 1545, "neyshabur": 1520, "torbat-heydarieh": 1385, "gonbad-kavus": 1770, "amol": 1825, "babol": 1815, "qaemshahr": 1795, "mehran": 2045, "qasr-shirin": 2200, "marvdasht": 1145, "jahrom": 975, "lar": 845, "najafabad": 1510, "shahreza": 1410, "ardakan": 1255, "bam": 595, "jiroft": 585, "zabol": 800, "iranshahr": 265}, "bandar-imam": {"tehran": 775, "mashhad": 1455, "isfahan": 435, "karaj": 775, "shiraz": 435, "tabriz": 1105, "qom": 620, "ahvaz": 130, "kermanshah": 585, "urmia": 1085, "rasht": 945, "zahedan": 1415, "hamadan": 605, "kerman": 955, "yazd": 655, "ardabil": 1080, "bandar-abbas": 980, "arak": 510, "zanjan": 865, "sanandaj": 715, "qazvin": 810, "khorramabad": 430, "gorgan": 1080, "sari": 960, "bojnord": 1355, "bushehr": 295, "birjand": 1235, "ilam": 540, "shahrekord": 335, "semnan": 870, "yasuj": 300, "kashan": 560, "saveh": 650, "sirjan": 800, "rafsanjan": 820, "assaluyeh": 590, "chabahar": 1575, "bandar-imam": 0, "mahshahr": 25, "abadan": 95, "khorramshahr": 110, "dezful": 280, "andimeshk": 290, "bandar-anzali": 970, "astara": 1105, "bazargan": 1345, "khoy": 1215, "maragheh": 1015, "marand": 1165, "borujerd": 480, "malayer": 535, "shahroud": 1070, "sabzevar": 1270, "neyshabur": 1375, "torbat-heydarieh": 1350, "gonbad-kavus": 1170, "amol": 915, "babol": 940, "qaemshahr": 940, "mehran": 505, "qasr-shirin": 695, "marvdasht": 450, "jahrom": 600, "lar": 740, "najafabad": 405, "shahreza": 395, "ardakan": 635, "bam": 1125, "jiroft": 1065, "zabol": 1475, "iranshahr": 1470}, "mahshahr": {"tehran": 750, "mashhad": 1435, "isfahan": 410, "karaj": 755, "shiraz": 425, "tabriz": 1090, "qom": 595, "ahvaz": 120, "kermanshah": 575, "urmia": 1075, "rasht": 930, "zahedan": 1400, "hamadan": 590, "kerman": 940, "yazd": 635, "ardabil": 1065, "bandar-abbas": 975, "arak": 490, "zanjan": 845, "sanandaj": 705, "qazvin": 795, "khorramabad": 415, "gorgan": 1055, "sari": 940, "bojnord": 1330, "bushehr": 300, "birjand": 1215, "ilam": 535, "shahrekord": 315, "semnan": 845, "yasuj": 285, "kashan": 540, "saveh": 630, "sirjan": 790, "rafsanjan": 810, "assaluyeh": 590, "chabahar": 1570, "bandar-imam": 25, "mahshahr": 0, "abadan": 110, "khorramshahr": 125, "dezful": 270, "andimeshk": 280, "bandar-anzali": 955, "astara": 1085, "bazargan": 1335, "khoy": 1200, "maragheh": 1000, "marand": 1155, "borujerd": 465, "malayer": 515, "shahroud": 1045, "sabzevar": 1250, "neyshabur": 1350, "torbat-heydarieh": 1330, "gonbad-kavus": 1145, "amol": 890, "babol": 920, "qaemshahr": 915, "mehran": 500, "qasr-shirin": 690, "marvdasht": 440, "jahrom": 595, "lar": 735, "najafabad": 385, "shahreza": 375, "ardakan": 615, "bam": 1115, "jiroft": 1055, "zabol": 1460, "iranshahr": 1460}, "abadan": {"tehran": 820, "mashhad": 1535, "isfahan": 510, "karaj": 815, "shiraz": 520, "tabriz": 1095, "qom": 665, "ahvaz": 140, "kermanshah": 565, "urmia": 1060, "rasht": 970, "zahedan": 1505, "hamadan": 615, "kerman": 1045, "yazd": 745, "ardabil": 1090, "bandar-abbas": 1055, "arak": 545, "zanjan": 875, "sanandaj": 705, "qazvin": 840, "khorramabad": 435, "gorgan": 1140, "sari": 1015, "bojnord": 1425, "bushehr": 360, "birjand": 1330, "ilam": 505, "shahrekord": 405, "semnan": 930, "yasuj": 395, "kashan": 620, "saveh": 690, "sirjan": 890, "rafsanjan": 915, "assaluyeh": 650, "chabahar": 1655, "bandar-imam": 95, "mahshahr": 110, "abadan": 0, "khorramshahr": 20, "dezful": 280, "andimeshk": 290, "bandar-anzali": 990, "astara": 1115, "bazargan": 1325, "khoy": 1195, "maragheh": 1000, "marand": 1150, "borujerd": 495, "malayer": 550, "shahroud": 1135, "sabzevar": 1350, "neyshabur": 1455, "torbat-heydarieh": 1435, "gonbad-kavus": 1235, "amol": 965, "babol": 995, "qaemshahr": 995, "mehran": 460, "qasr-shirin": 655, "marvdasht": 540, "jahrom": 680, "lar": 815, "najafabad": 480, "shahreza": 480, "ardakan": 725, "bam": 1215, "jiroft": 1155, "zabol": 1565, "iranshahr": 1555}, "khorramshahr": {"tehran": 815, "mashhad": 1540, "isfahan": 510, "karaj": 810, "shiraz": 540, "tabriz": 1075, "qom": 660, "ahvaz": 135, "kermanshah": 550, "urmia": 1040, "rasht": 955, "zahedan": 1520, "hamadan": 600, "kerman": 1060, "yazd": 755, "ardabil": 1075, "bandar-abbas": 1080, "arak": 535, "zanjan": 860, "sanandaj": 685, "qazvin": 830, "khorramabad": 420, "gorgan": 1140, "sari": 1015, "bojnord": 1425, "bushehr": 380, "birjand": 1340, "ilam": 485, "shahrekord": 410, "semnan": 930, "yasuj": 405, "kashan": 620, "saveh": 680, "sirjan": 910, "rafsanjan": 930, "assaluyeh": 675, "chabahar": 1675, "bandar-imam": 110, "mahshahr": 125, "abadan": 20, "khorramshahr": 0, "dezful": 270, "andimeshk": 280, "bandar-anzali": 980, "astara": 1105, "bazargan": 1305, "khoy": 1175, "maragheh": 985, "marand": 1135, "borujerd": 480, "malayer": 535, "shahroud": 1135, "sabzevar": 1355, "neyshabur": 1460, "torbat-heydarieh": 1440, "gonbad-kavus": 1235, "amol": 960, "babol": 990, "qaemshahr": 990, "mehran": 440, "qasr-shirin": 635, "marvdasht": 560, "jahrom": 700, "lar": 835, "najafabad": 485, "shahreza": 485, "ardakan": 735, "bam": 1235, "jiroft": 1175, "zabol": 1580, "iranshahr": 1575}, "dezful": {"tehran": 570, "mashhad": 1385, "isfahan": 380, "karaj": 560, "shiraz": 625, "tabriz": 825, "qom": 420, "ahvaz": 150, "kermanshah": 310, "urmia": 805, "rasht": 690, "zahedan": 1525, "hamadan": 335, "kerman": 1060, "yazd": 700, "ardabil": 810, "bandar-abbas": 1185, "arak": 280, "zanjan": 590, "sanandaj": 435, "qazvin": 565, "khorramabad": 155, "gorgan": 920, "sari": 780, "bojnord": 1230, "bushehr": 555, "birjand": 1255, "ilam": 285, "shahrekord": 285, "semnan": 720, "yasuj": 440, "kashan": 410, "saveh": 425, "sirjan": 950, "rafsanjan": 935, "assaluyeh": 840, "chabahar": 1770, "bandar-imam": 280, "mahshahr": 270, "abadan": 280, "khorramshahr": 270, "dezful": 0, "andimeshk": 15, "bandar-anzali": 710, "astara": 835, "bazargan": 1065, "khoy": 935, "maragheh": 735, "marand": 885, "borujerd": 215, "malayer": 270, "shahroud": 930, "sabzevar": 1180, "neyshabur": 1295, "torbat-heydarieh": 1300, "gonbad-kavus": 1020, "amol": 720, "babol": 755, "qaemshahr": 755, "mehran": 280, "qasr-shirin": 440, "marvdasht": 625, "jahrom": 815, "lar": 960, "najafabad": 345, "shahreza": 405, "ardakan": 655, "bam": 1260, "jiroft": 1220, "zabol": 1545, "iranshahr": 1630}, "andimeshk": {"tehran": 565, "mashhad": 1385, "isfahan": 385, "karaj": 550, "shiraz": 635, "tabriz": 810, "qom": 420, "ahvaz": 160, "kermanshah": 295, "urmia": 795, "rasht": 680, "zahedan": 1535, "hamadan": 325, "kerman": 1070, "yazd": 705, "ardabil": 800, "bandar-abbas": 1195, "arak": 275, "zanjan": 580, "sanandaj": 425, "qazvin": 560, "khorramabad": 145, "gorgan": 920, "sari": 780, "bojnord": 1225, "bushehr": 570, "birjand": 1260, "ilam": 275, "shahrekord": 295, "semnan": 720, "yasuj": 455, "kashan": 410, "saveh": 420, "sirjan": 960, "rafsanjan": 940, "assaluyeh": 855, "chabahar": 1780, "bandar-imam": 290, "mahshahr": 280, "abadan": 290, "khorramshahr": 280, "dezful": 15, "andimeshk": 0, "bandar-anzali": 705, "astara": 825, "bazargan": 1055, "khoy": 925, "maragheh": 720, "marand": 875, "borujerd": 205, "malayer": 260, "shahroud": 930, "sabzevar": 1180, "neyshabur": 1295, "torbat-heydarieh": 1305, "gonbad-kavus": 1015, "amol": 715, "babol": 750, "qaemshahr": 755, "mehran": 270, "qasr-shirin": 425, "marvdasht": 635, "jahrom": 825, "lar": 970, "najafabad": 350, "shahreza": 415, "ardakan": 660, "bam": 1270, "jiroft": 1230, "zabol": 1555, "iranshahr": 1640}, "bandar-anzali": {"tehran": 325, "mashhad": 1130, "isfahan": 710, "karaj": 280, "shiraz": 1145, "tabriz": 360, "qom": 420, "ahvaz": 855, "kermanshah": 510, "urmia": 480, "rasht": 30, "zahedan": 1710, "hamadan": 385, "kerman": 1320, "yazd": 950, "ardabil": 165, "bandar-abbas": 1625, "arak": 465, "zanjan": 155, "sanandaj": 405, "qazvin": 175, "khorramabad": 565, "gorgan": 555, "sari": 415, "bojnord": 860, "bushehr": 1190, "birjand": 1270, "ilam": 630, "shahrekord": 725, "semnan": 510, "yasuj": 970, "kashan": 530, "saveh": 350, "sirjan": 1315, "rafsanjan": 1225, "assaluyeh": 1425, "chabahar": 2130, "bandar-imam": 970, "mahshahr": 955, "abadan": 990, "khorramshahr": 980, "dezful": 710, "andimeshk": 705, "bandar-anzali": 0, "astara": 145, "bazargan": 610, "khoy": 510, "maragheh": 355, "marand": 420, "borujerd": 500, "malayer": 445, "shahroud": 625, "sabzevar": 925, "neyshabur": 1045, "torbat-heydarieh": 1125, "gonbad-kavus": 625, "amol": 345, "babol": 375, "qaemshahr": 400, "mehran": 705, "qasr-shirin": 595, "marvdasht": 1115, "jahrom": 1325, "lar": 1465, "najafabad": 700, "shahreza": 800, "ardakan": 880, "bam": 1540, "jiroft": 1545, "zabol": 1635, "iranshahr": 1925}, "astara": {"tehran": 470, "mashhad": 1215, "isfahan": 855, "karaj": 425, "shiraz": 1290, "tabriz": 285, "qom": 565, "ahvaz": 980, "kermanshah": 600, "urmia": 430, "rasht": 175, "zahedan": 1840, "hamadan": 500, "kerman": 1460, "yazd": 1090, "ardabil": 65, "bandar-abbas": 1770, "arak": 605, "zanjan": 245, "sanandaj": 475, "qazvin": 325, "khorramabad": 685, "gorgan": 645, "sari": 525, "bojnord": 930, "bushehr": 1330, "birjand": 1390, "ilam": 715, "shahrekord": 870, "semnan": 635, "yasuj": 1115, "kashan": 675, "saveh": 500, "sirjan": 1460, "rafsanjan": 1370, "assaluyeh": 1570, "chabahar": 2270, "bandar-imam": 1105, "mahshahr": 1085, "abadan": 1115, "khorramshahr": 1105, "dezful": 835, "andimeshk": 825, "bandar-anzali": 145, "astara": 0, "bazargan": 500, "khoy": 425, "maragheh": 320, "marand": 335, "borujerd": 625, "malayer": 570, "shahroud": 725, "sabzevar": 1015, "neyshabur": 1130, "torbat-heydarieh": 1220, "gonbad-kavus": 705, "amol": 465, "babol": 490, "qaemshahr": 515, "mehran": 790, "qasr-shirin": 650, "marvdasht": 1260, "jahrom": 1470, "lar": 1610, "najafabad": 845, "shahreza": 945, "ardakan": 1025, "bam": 1680, "jiroft": 1685, "zabol": 1755, "iranshahr": 2065}, "bazargan": {"tehran": 920, "mashhad": 1710, "isfahan": 1235, "karaj": 865, "shiraz": 1640, "tabriz": 270, "qom": 970, "ahvaz": 1215, "kermanshah": 760, "urmia": 265, "rasht": 635, "zahedan": 2310, "hamadan": 780, "kerman": 1905, "yazd": 1520, "ardabil": 450, "bandar-abbas": 2165, "arak": 935, "zanjan": 580, "sanandaj": 630, "qazvin": 750, "khorramabad": 925, "gorgan": 1145, "sari": 1020, "bojnord": 1420, "bushehr": 1620, "birjand": 1880, "ilam": 825, "shahrekord": 1215, "semnan": 1115, "yasuj": 1450, "kashan": 1075, "saveh": 890, "sirjan": 1875, "rafsanjan": 1800, "assaluyeh": 1895, "chabahar": 2705, "bandar-imam": 1345, "mahshahr": 1335, "abadan": 1325, "khorramshahr": 1305, "dezful": 1065, "andimeshk": 1055, "bandar-anzali": 610, "astara": 500, "bazargan": 0, "khoy": 130, "maragheh": 340, "marand": 200, "borujerd": 900, "malayer": 855, "shahroud": 1220, "sabzevar": 1510, "neyshabur": 1630, "torbat-heydarieh": 1720, "gonbad-kavus": 1205, "amol": 955, "babol": 985, "qaemshahr": 1005, "mehran": 885, "qasr-shirin": 685, "marvdasht": 1620, "jahrom": 1830, "lar": 1975, "najafabad": 1215, "shahreza": 1315, "ardakan": 1450, "bam": 2130, "jiroft": 2120, "zabol": 2240, "iranshahr": 2515}, "khoy": {"tehran": 810, "mashhad": 1635, "isfahan": 1105, "karaj": 755, "shiraz": 1510, "tabriz": 155, "qom": 850, "ahvaz": 1080, "kermanshah": 630, "urmia": 140, "rasht": 535, "zahedan": 2200, "hamadan": 650, "kerman": 1785, "yazd": 1400, "ardabil": 365, "bandar-abbas": 2040, "arak": 810, "zanjan": 465, "sanandaj": 500, "qazvin": 635, "khorramabad": 795, "gorgan": 1060, "sari": 925, "bojnord": 1350, "bushehr": 1485, "birjand": 1775, "ilam": 695, "shahrekord": 1085, "semnan": 1015, "yasuj": 1320, "kashan": 955, "saveh": 770, "sirjan": 1750, "rafsanjan": 1680, "assaluyeh": 1765, "chabahar": 2585, "bandar-imam": 1215, "mahshahr": 1200, "abadan": 1195, "khorramshahr": 1175, "dezful": 935, "andimeshk": 925, "bandar-anzali": 510, "astara": 425, "bazargan": 130, "khoy": 0, "maragheh": 210, "marand": 90, "borujerd": 770, "malayer": 725, "shahroud": 1135, "sabzevar": 1430, "neyshabur": 1550, "torbat-heydarieh": 1635, "gonbad-kavus": 1125, "amol": 860, "babol": 890, "qaemshahr": 910, "mehran": 760, "qasr-shirin": 560, "marvdasht": 1495, "jahrom": 1700, "lar": 1845, "najafabad": 1085, "shahreza": 1190, "ardakan": 1330, "bam": 2010, "jiroft": 2000, "zabol": 2135, "iranshahr": 2395}, "maragheh": {"tehran": 615, "mashhad": 1485, "isfahan": 895, "karaj": 560, "shiraz": 1300, "tabriz": 95, "qom": 640, "ahvaz": 880, "kermanshah": 435, "urmia": 130, "rasht": 365, "zahedan": 2000, "hamadan": 440, "kerman": 1580, "yazd": 1190, "ardabil": 255, "bandar-abbas": 1830, "arak": 595, "zanjan": 265, "sanandaj": 295, "qazvin": 445, "khorramabad": 590, "gorgan": 905, "sari": 760, "bojnord": 1215, "bushehr": 1280, "birjand": 1590, "ilam": 520, "shahrekord": 875, "semnan": 830, "yasuj": 1110, "kashan": 745, "saveh": 565, "sirjan": 1540, "rafsanjan": 1475, "assaluyeh": 1555, "chabahar": 2375, "bandar-imam": 1015, "mahshahr": 1000, "abadan": 1000, "khorramshahr": 985, "dezful": 735, "andimeshk": 720, "bandar-anzali": 355, "astara": 320, "bazargan": 340, "khoy": 210, "maragheh": 0, "marand": 150, "borujerd": 560, "malayer": 515, "shahroud": 970, "sabzevar": 1275, "neyshabur": 1395, "torbat-heydarieh": 1470, "gonbad-kavus": 980, "amol": 685, "babol": 720, "qaemshahr": 740, "mehran": 590, "qasr-shirin": 405, "marvdasht": 1280, "jahrom": 1490, "lar": 1635, "najafabad": 875, "shahreza": 980, "ardakan": 1125, "bam": 1800, "jiroft": 1790, "zabol": 1945, "iranshahr": 2190}, "marand": {"tehran": 725, "mashhad": 1545, "isfahan": 1035, "karaj": 670, "shiraz": 1445, "tabriz": 70, "qom": 770, "ahvaz": 1035, "kermanshah": 585, "urmia": 145, "rasht": 445, "zahedan": 2115, "hamadan": 585, "kerman": 1705, "yazd": 1320, "ardabil": 275, "bandar-abbas": 1970, "arak": 740, "zanjan": 380, "sanandaj": 450, "qazvin": 550, "khorramabad": 740, "gorgan": 970, "sari": 835, "bojnord": 1260, "bushehr": 1435, "birjand": 1690, "ilam": 665, "shahrekord": 1020, "semnan": 925, "yasuj": 1255, "kashan": 875, "saveh": 690, "sirjan": 1675, "rafsanjan": 1605, "assaluyeh": 1705, "chabahar": 2505, "bandar-imam": 1165, "mahshahr": 1155, "abadan": 1150, "khorramshahr": 1135, "dezful": 885, "andimeshk": 875, "bandar-anzali": 420, "astara": 335, "bazargan": 200, "khoy": 90, "maragheh": 150, "marand": 0, "borujerd": 710, "malayer": 665, "shahroud": 1045, "sabzevar": 1340, "neyshabur": 1460, "torbat-heydarieh": 1545, "gonbad-kavus": 1035, "amol": 770, "babol": 800, "qaemshahr": 820, "mehran": 735, "qasr-shirin": 540, "marvdasht": 1425, "jahrom": 1635, "lar": 1780, "najafabad": 1015, "shahreza": 1120, "ardakan": 1255, "bam": 1930, "jiroft": 1920, "zabol": 2050, "iranshahr": 2315}, "borujerd": {"tehran": 390, "mashhad": 1270, "isfahan": 375, "karaj": 365, "shiraz": 745, "tabriz": 640, "qom": 265, "ahvaz": 355, "kermanshah": 200, "urmia": 650, "rasht": 475, "zahedan": 1545, "hamadan": 125, "kerman": 1095, "yazd": 705, "ardabil": 600, "bandar-abbas": 1285, "arak": 110, "zanjan": 385, "sanandaj": 280, "qazvin": 355, "khorramabad": 70, "gorgan": 760, "sari": 610, "bojnord": 1080, "bushehr": 730, "birjand": 1215, "ilam": 270, "shahrekord": 325, "semnan": 575, "yasuj": 555, "kashan": 305, "saveh": 240, "sirjan": 1020, "rafsanjan": 970, "assaluyeh": 995, "chabahar": 1850, "bandar-imam": 480, "mahshahr": 465, "abadan": 495, "khorramshahr": 480, "dezful": 215, "andimeshk": 205, "bandar-anzali": 500, "astara": 625, "bazargan": 900, "khoy": 770, "maragheh": 560, "marand": 710, "borujerd": 0, "malayer": 55, "shahroud": 785, "sabzevar": 1055, "neyshabur": 1175, "torbat-heydarieh": 1205, "gonbad-kavus": 855, "amol": 540, "babol": 575, "qaemshahr": 585, "mehran": 315, "qasr-shirin": 370, "marvdasht": 730, "jahrom": 935, "lar": 1080, "najafabad": 350, "shahreza": 445, "ardakan": 645, "bam": 1305, "jiroft": 1280, "zabol": 1535, "iranshahr": 1690}, "malayer": {"tehran": 350, "mashhad": 1245, "isfahan": 400, "karaj": 320, "shiraz": 785, "tabriz": 595, "qom": 240, "ahvaz": 410, "kermanshah": 200, "urmia": 615, "rasht": 420, "zahedan": 1555, "hamadan": 80, "kerman": 1110, "yazd": 720, "ardabil": 550, "bandar-abbas": 1320, "arak": 105, "zanjan": 330, "sanandaj": 250, "qazvin": 305, "khorramabad": 125, "gorgan": 720, "sari": 570, "bojnord": 1045, "bushehr": 775, "birjand": 1210, "ilam": 290, "shahrekord": 360, "semnan": 545, "yasuj": 595, "kashan": 300, "saveh": 200, "sirjan": 1045, "rafsanjan": 990, "assaluyeh": 1040, "chabahar": 1880, "bandar-imam": 535, "mahshahr": 515, "abadan": 550, "khorramshahr": 535, "dezful": 270, "andimeshk": 260, "bandar-anzali": 445, "astara": 570, "bazargan": 855, "khoy": 725, "maragheh": 515, "marand": 665, "borujerd": 55, "malayer": 0, "shahroud": 750, "sabzevar": 1030, "neyshabur": 1155, "torbat-heydarieh": 1185, "gonbad-kavus": 820, "amol": 495, "babol": 535, "qaemshahr": 545, "mehran": 345, "qasr-shirin": 370, "marvdasht": 765, "jahrom": 975, "lar": 1120, "najafabad": 370, "shahreza": 470, "ardakan": 660, "bam": 1325, "jiroft": 1305, "zabol": 1540, "iranshahr": 1710}, "shahroud": {"tehran": 410, "mashhad": 515, "isfahan": 640, "karaj": 455, "shiraz": 980, "tabriz": 980, "qom": 520, "ahvaz": 1005, "kermanshah": 935, "urmia": 1100, "rasht": 605, "zahedan": 1170, "hamadan": 760, "kerman": 880, "yazd": 625, "ardabil": 775, "bandar-abbas": 1280, "arak": 675, "zanjan": 720, "sanandaj": 905, "qazvin": 555, "khorramabad": 850, "gorgan": 85, "sari": 215, "bojnord": 295, "bushehr": 1140, "birjand": 685, "ilam": 1040, "shahrekord": 735, "semnan": 210, "yasuj": 885, "kashan": 525, "saveh": 550, "sirjan": 965, "rafsanjan": 835, "assaluyeh": 1265, "chabahar": 1675, "bandar-imam": 1070, "mahshahr": 1045, "abadan": 1135, "khorramshahr": 1135, "dezful": 930, "andimeshk": 930, "bandar-anzali": 625, "astara": 725, "bazargan": 1220, "khoy": 1135, "maragheh": 970, "marand": 1045, "borujerd": 785, "malayer": 750, "shahroud": 0, "sabzevar": 300, "neyshabur": 425, "torbat-heydarieh": 500, "gonbad-kavus": 115, "amol": 290, "babol": 255, "qaemshahr": 235, "mehran": 1095, "qasr-shirin": 1085, "marvdasht": 935, "jahrom": 1105, "lar": 1205, "najafabad": 665, "shahreza": 705, "ardakan": 575, "bam": 1080, "jiroft": 1115, "zabol": 1055, "iranshahr": 1435}, "sabzevar": {"tehran": 705, "mashhad": 215, "isfahan": 840, "karaj": 755, "shiraz": 1085, "tabriz": 1280, "qom": 795, "ahvaz": 1235, "kermanshah": 1225, "urmia": 1400, "rasht": 905, "zahedan": 995, "hamadan": 1045, "kerman": 820, "yazd": 705, "ardabil": 1070, "bandar-abbas": 1255, "arak": 945, "zanjan": 1020, "sanandaj": 1200, "qazvin": 855, "khorramabad": 1120, "gorgan": 370, "sari": 515, "bojnord": 180, "bushehr": 1280, "birjand": 495, "ilam": 1320, "shahrekord": 945, "semnan": 485, "yasuj": 1035, "kashan": 770, "saveh": 835, "sirjan": 960, "rafsanjan": 825, "assaluyeh": 1345, "chabahar": 1545, "bandar-imam": 1270, "mahshahr": 1250, "abadan": 1350, "khorramshahr": 1355, "dezful": 1180, "andimeshk": 1180, "bandar-anzali": 925, "astara": 1015, "bazargan": 1510, "khoy": 1430, "maragheh": 1275, "marand": 1340, "borujerd": 1055, "malayer": 1030, "shahroud": 300, "sabzevar": 0, "neyshabur": 125, "torbat-heydarieh": 215, "gonbad-kavus": 315, "amol": 595, "babol": 555, "qaemshahr": 535, "mehran": 1375, "qasr-shirin": 1380, "marvdasht": 1040, "jahrom": 1165, "lar": 1240, "najafabad": 870, "shahreza": 880, "ardakan": 680, "bam": 985, "jiroft": 1040, "zabol": 840, "iranshahr": 1290}, "neyshabur": {"tehran": 830, "mashhad": 90, "isfahan": 945, "karaj": 875, "shiraz": 1160, "tabriz": 1400, "qom": 915, "ahvaz": 1340, "kermanshah": 1345, "urmia": 1525, "rasht": 1030, "zahedan": 955, "hamadan": 1170, "kerman": 840, "yazd": 780, "ardabil": 1185, "bandar-abbas": 1280, "arak": 1065, "zanjan": 1145, "sanandaj": 1325, "qazvin": 975, "khorramabad": 1240, "gorgan": 490, "sari": 640, "bojnord": 240, "bushehr": 1365, "birjand": 465, "ilam": 1440, "shahrekord": 1050, "semnan": 610, "yasuj": 1125, "kashan": 890, "saveh": 960, "sirjan": 1000, "rafsanjan": 865, "assaluyeh": 1405, "chabahar": 1520, "bandar-imam": 1375, "mahshahr": 1350, "abadan": 1455, "khorramshahr": 1460, "dezful": 1295, "andimeshk": 1295, "bandar-anzali": 1045, "astara": 1130, "bazargan": 1630, "khoy": 1550, "maragheh": 1395, "marand": 1460, "borujerd": 1175, "malayer": 1155, "shahroud": 425, "sabzevar": 125, "neyshabur": 0, "torbat-heydarieh": 140, "gonbad-kavus": 425, "amol": 715, "babol": 680, "qaemshahr": 660, "mehran": 1495, "qasr-shirin": 1505, "marvdasht": 1115, "jahrom": 1225, "lar": 1285, "najafabad": 980, "shahreza": 980, "ardakan": 765, "bam": 980, "jiroft": 1045, "zabol": 780, "iranshahr": 1260}, "torbat-heydarieh": {"tehran": 880, "mashhad": 145, "isfahan": 935, "karaj": 930, "shiraz": 1100, "tabriz": 1480, "qom": 945, "ahvaz": 1330, "kermanshah": 1380, "urmia": 1600, "rasht": 1105, "zahedan": 820, "hamadan": 1210, "kerman": 730, "yazd": 725, "ardabil": 1275, "bandar-abbas": 1170, "arak": 1090, "zanjan": 1215, "sanandaj": 1375, "qazvin": 1040, "khorramabad": 1260, "gorgan": 575, "sari": 710, "bojnord": 370, "bushehr": 1315, "birjand": 330, "ilam": 1470, "shahrekord": 1040, "semnan": 655, "yasuj": 1085, "kashan": 905, "saveh": 1000, "sirjan": 900, "rafsanjan": 770, "assaluyeh": 1325, "chabahar": 1385, "bandar-imam": 1350, "mahshahr": 1330, "abadan": 1435, "khorramshahr": 1440, "dezful": 1300, "andimeshk": 1305, "bandar-anzali": 1125, "astara": 1220, "bazargan": 1720, "khoy": 1635, "maragheh": 1470, "marand": 1545, "borujerd": 1205, "malayer": 1185, "shahroud": 500, "sabzevar": 215, "neyshabur": 140, "torbat-heydarieh": 0, "gonbad-kavus": 525, "amol": 785, "babol": 750, "qaemshahr": 730, "mehran": 1515, "qasr-shirin": 1545, "marvdasht": 1055, "jahrom": 1145, "lar": 1195, "najafabad": 970, "shahreza": 955, "ardakan": 725, "bam": 855, "jiroft": 925, "zabol": 640, "iranshahr": 1125}, "gonbad-kavus": {"tehran": 470, "mashhad": 510, "isfahan": 745, "karaj": 505, "shiraz": 1095, "tabriz": 975, "qom": 600, "ahvaz": 1100, "kermanshah": 990, "urmia": 1105, "rasht": 615, "zahedan": 1255, "hamadan": 815, "kerman": 985, "yazd": 745, "ardabil": 760, "bandar-abbas": 1395, "arak": 750, "zanjan": 740, "sanandaj": 945, "qazvin": 585, "khorramabad": 925, "gorgan": 95, "sari": 250, "bojnord": 240, "bushehr": 1255, "birjand": 760, "ilam": 1100, "shahrekord": 835, "semnan": 305, "yasuj": 995, "kashan": 615, "saveh": 615, "sirjan": 1075, "rafsanjan": 950, "assaluyeh": 1380, "chabahar": 1770, "bandar-imam": 1170, "mahshahr": 1145, "abadan": 1235, "khorramshahr": 1235, "dezful": 1020, "andimeshk": 1015, "bandar-anzali": 625, "astara": 705, "bazargan": 1205, "khoy": 1125, "maragheh": 980, "marand": 1035, "borujerd": 855, "malayer": 820, "shahroud": 115, "sabzevar": 315, "neyshabur": 425, "torbat-heydarieh": 525, "gonbad-kavus": 0, "amol": 330, "babol": 290, "qaemshahr": 275, "mehran": 1160, "qasr-shirin": 1135, "marvdasht": 1055, "jahrom": 1220, "lar": 1325, "najafabad": 770, "shahreza": 815, "ardakan": 695, "bam": 1180, "jiroft": 1220, "zabol": 1120, "iranshahr": 1525}, "amol": {"tehran": 150, "mashhad": 805, "isfahan": 530, "karaj": 180, "shiraz": 950, "tabriz": 705, "qom": 300, "ahvaz": 825, "kermanshah": 665, "urmia": 815, "rasht": 325, "zahedan": 1375, "hamadan": 490, "kerman": 1010, "yazd": 670, "ardabil": 510, "bandar-abbas": 1360, "arak": 445, "zanjan": 430, "sanandaj": 620, "qazvin": 260, "khorramabad": 610, "gorgan": 235, "sari": 80, "bojnord": 565, "bushehr": 1055, "birjand": 925, "ilam": 775, "shahrekord": 595, "semnan": 170, "yasuj": 805, "kashan": 360, "saveh": 300, "sirjan": 1040, "rafsanjan": 935, "assaluyeh": 1240, "chabahar": 1825, "bandar-imam": 915, "mahshahr": 890, "abadan": 965, "khorramshahr": 960, "dezful": 720, "andimeshk": 715, "bandar-anzali": 345, "astara": 465, "bazargan": 955, "khoy": 860, "maragheh": 685, "marand": 770, "borujerd": 540, "malayer": 495, "shahroud": 290, "sabzevar": 595, "neyshabur": 715, "torbat-heydarieh": 785, "gonbad-kavus": 330, "amol": 0, "babol": 40, "qaemshahr": 55, "mehran": 840, "qasr-shirin": 805, "marvdasht": 910, "jahrom": 1110, "lar": 1235, "najafabad": 540, "shahreza": 620, "ardakan": 605, "bam": 1230, "jiroft": 1245, "zabol": 1290, "iranshahr": 1605}, "babol": {"tehran": 185, "mashhad": 770, "isfahan": 550, "karaj": 215, "shiraz": 960, "tabriz": 735, "qom": 330, "ahvaz": 855, "kermanshah": 700, "urmia": 850, "rasht": 355, "zahedan": 1355, "hamadan": 525, "kerman": 1000, "yazd": 670, "ardabil": 535, "bandar-abbas": 1360, "arak": 475, "zanjan": 465, "sanandaj": 660, "qazvin": 300, "khorramabad": 645, "gorgan": 200, "sari": 40, "bojnord": 525, "bushehr": 1075, "birjand": 900, "ilam": 810, "shahrekord": 620, "semnan": 155, "yasuj": 820, "kashan": 380, "saveh": 335, "sirjan": 1040, "rafsanjan": 930, "assaluyeh": 1250, "chabahar": 1815, "bandar-imam": 940, "mahshahr": 920, "abadan": 995, "khorramshahr": 990, "dezful": 755, "andimeshk": 750, "bandar-anzali": 375, "astara": 490, "bazargan": 985, "khoy": 890, "maragheh": 720, "marand": 800, "borujerd": 575, "malayer": 535, "shahroud": 255, "sabzevar": 555, "neyshabur": 680, "torbat-heydarieh": 750, "gonbad-kavus": 290, "amol": 40, "babol": 0, "qaemshahr": 25, "mehran": 875, "qasr-shirin": 845, "marvdasht": 920, "jahrom": 1115, "lar": 1240, "najafabad": 560, "shahreza": 635, "ardakan": 605, "bam": 1220, "jiroft": 1235, "zabol": 1265, "iranshahr": 1590}, "qaemshahr": {"tehran": 195, "mashhad": 750, "isfahan": 540, "karaj": 230, "shiraz": 950, "tabriz": 755, "qom": 335, "ahvaz": 855, "kermanshah": 715, "urmia": 870, "rasht": 380, "zahedan": 1335, "hamadan": 540, "kerman": 980, "yazd": 650, "ardabil": 560, "bandar-abbas": 1340, "arak": 485, "zanjan": 485, "sanandaj": 675, "qazvin": 320, "khorramabad": 655, "gorgan": 185, "sari": 25, "bojnord": 510, "bushehr": 1065, "birjand": 875, "ilam": 825, "shahrekord": 615, "semnan": 135, "yasuj": 810, "kashan": 380, "saveh": 345, "sirjan": 1020, "rafsanjan": 910, "assaluyeh": 1240, "chabahar": 1795, "bandar-imam": 940, "mahshahr": 915, "abadan": 995, "khorramshahr": 990, "dezful": 755, "andimeshk": 755, "bandar-anzali": 400, "astara": 515, "bazargan": 1005, "khoy": 910, "maragheh": 740, "marand": 820, "borujerd": 585, "malayer": 545, "shahroud": 235, "sabzevar": 535, "neyshabur": 660, "torbat-heydarieh": 730, "gonbad-kavus": 275, "amol": 55, "babol": 25, "qaemshahr": 0, "mehran": 885, "qasr-shirin": 860, "marvdasht": 910, "jahrom": 1100, "lar": 1225, "najafabad": 555, "shahreza": 625, "ardakan": 590, "bam": 1195, "jiroft": 1215, "zabol": 1240, "iranshahr": 1570}, "mehran": {"tehran": 690, "mashhad": 1585, "isfahan": 640, "karaj": 660, "shiraz": 900, "tabriz": 685, "qom": 580, "ahvaz": 385, "kermanshah": 195, "urmia": 625, "rasht": 690, "zahedan": 1800, "hamadan": 355, "kerman": 1340, "yazd": 965, "ardabil": 745, "bandar-abbas": 1455, "arak": 425, "zanjan": 555, "sanandaj": 315, "qazvin": 615, "khorramabad": 255, "gorgan": 1065, "sari": 915, "bojnord": 1390, "bushehr": 800, "birjand": 1510, "ilam": 75, "shahrekord": 555, "semnan": 890, "yasuj": 720, "kashan": 615, "saveh": 545, "sirjan": 1230, "rafsanjan": 1210, "assaluyeh": 1090, "chabahar": 2045, "bandar-imam": 505, "mahshahr": 500, "abadan": 460, "khorramshahr": 440, "dezful": 280, "andimeshk": 270, "bandar-anzali": 705, "astara": 790, "bazargan": 885, "khoy": 760, "maragheh": 590, "marand": 735, "borujerd": 315, "malayer": 345, "shahroud": 1095, "sabzevar": 1375, "neyshabur": 1495, "torbat-heydarieh": 1515, "gonbad-kavus": 1160, "amol": 840, "babol": 875, "qaemshahr": 885, "mehran": 0, "qasr-shirin": 205, "marvdasht": 900, "jahrom": 1085, "lar": 1225, "najafabad": 605, "shahreza": 680, "ardakan": 920, "bam": 1540, "jiroft": 1500, "zabol": 1815, "iranshahr": 1910}, "qasr-shirin": {"tehran": 675, "mashhad": 1595, "isfahan": 745, "karaj": 630, "shiraz": 1065, "tabriz": 500, "qom": 600, "ahvaz": 570, "kermanshah": 170, "urmia": 420, "rasht": 590, "zahedan": 1915, "hamadan": 335, "kerman": 1460, "yazd": 1075, "ardabil": 595, "bandar-abbas": 1620, "arak": 470, "zanjan": 440, "sanandaj": 195, "qazvin": 555, "khorramabad": 350, "gorgan": 1045, "sari": 885, "bojnord": 1370, "bushehr": 985, "birjand": 1580, "ilam": 155, "shahrekord": 680, "semnan": 895, "yasuj": 875, "kashan": 670, "saveh": 545, "sirjan": 1370, "rafsanjan": 1335, "assaluyeh": 1275, "chabahar": 2200, "bandar-imam": 695, "mahshahr": 690, "abadan": 655, "khorramshahr": 635, "dezful": 440, "andimeshk": 425, "bandar-anzali": 595, "astara": 650, "bazargan": 685, "khoy": 560, "maragheh": 405, "marand": 540, "borujerd": 370, "malayer": 370, "shahroud": 1085, "sabzevar": 1380, "neyshabur": 1505, "torbat-heydarieh": 1545, "gonbad-kavus": 1135, "amol": 805, "babol": 845, "qaemshahr": 860, "mehran": 205, "qasr-shirin": 0, "marvdasht": 1060, "jahrom": 1250, "lar": 1400, "najafabad": 715, "shahreza": 805, "ardakan": 1015, "bam": 1670, "jiroft": 1640, "zabol": 1905, "iranshahr": 2050}, "marvdasht": {"tehran": 820, "mashhad": 1180, "isfahan": 405, "karaj": 850, "shiraz": 45, "tabriz": 1355, "qom": 695, "ahvaz": 530, "kermanshah": 905, "urmia": 1380, "rasht": 1085, "zahedan": 965, "hamadan": 845, "kerman": 515, "yazd": 335, "ardabil": 1265, "bandar-abbas": 560, "arak": 685, "zanjan": 1060, "sanandaj": 1010, "qazvin": 940, "khorramabad": 720, "gorgan": 980, "sari": 925, "bojnord": 1170, "bushehr": 270, "birjand": 860, "ilam": 910, "shahrekord": 410, "semnan": 790, "yasuj": 180, "kashan": 590, "saveh": 765, "sirjan": 350, "rafsanjan": 390, "assaluyeh": 330, "chabahar": 1145, "bandar-imam": 450, "mahshahr": 440, "abadan": 540, "khorramshahr": 560, "dezful": 625, "andimeshk": 635, "bandar-anzali": 1115, "astara": 1260, "bazargan": 1620, "khoy": 1495, "maragheh": 1280, "marand": 1425, "borujerd": 730, "malayer": 765, "shahroud": 935, "sabzevar": 1040, "neyshabur": 1115, "torbat-heydarieh": 1055, "gonbad-kavus": 1055, "amol": 910, "babol": 920, "qaemshahr": 910, "mehran": 900, "qasr-shirin": 1060, "marvdasht": 0, "jahrom": 210, "lar": 355, "najafabad": 415, "shahreza": 315, "ardakan": 365, "bam": 675, "jiroft": 615, "zabol": 1045, "iranshahr": 1025}, "jahrom": {"tehran": 1025, "mashhad": 1280, "isfahan": 615, "karaj": 1055, "shiraz": 190, "tabriz": 1565, "qom": 905, "ahvaz": 700, "kermanshah": 1105, "urmia": 1585, "rasht": 1295, "zahedan": 890, "hamadan": 1050, "kerman": 490, "yazd": 480, "ardabil": 1475, "bandar-abbas": 380, "arak": 895, "zanjan": 1270, "sanandaj": 1215, "qazvin": 1150, "khorramabad": 920, "gorgan": 1155, "sari": 1115, "bojnord": 1310, "bushehr": 335, "birjand": 900, "ilam": 1100, "shahrekord": 615, "semnan": 975, "yasuj": 380, "kashan": 800, "saveh": 975, "sirjan": 285, "rafsanjan": 395, "assaluyeh": 185, "chabahar": 975, "bandar-imam": 600, "mahshahr": 595, "abadan": 680, "khorramshahr": 700, "dezful": 815, "andimeshk": 825, "bandar-anzali": 1325, "astara": 1470, "bazargan": 1830, "khoy": 1700, "maragheh": 1490, "marand": 1635, "borujerd": 935, "malayer": 975, "shahroud": 1105, "sabzevar": 1165, "neyshabur": 1225, "torbat-heydarieh": 1145, "gonbad-kavus": 1220, "amol": 1110, "babol": 1115, "qaemshahr": 1100, "mehran": 1085, "qasr-shirin": 1250, "marvdasht": 210, "jahrom": 0, "lar": 145, "najafabad": 625, "shahreza": 525, "ardakan": 530, "bam": 585, "jiroft": 505, "zabol": 1010, "iranshahr": 885}, "lar": {"tehran": 1155, "mashhad": 1335, "isfahan": 755, "karaj": 1195, "shiraz": 340, "tabriz": 1710, "qom": 1045, "ahvaz": 845, "kermanshah": 1255, "urmia": 1735, "rasht": 1435, "zahedan": 830, "hamadan": 1195, "kerman": 490, "yazd": 580, "ardabil": 1615, "bandar-abbas": 245, "arak": 1040, "zanjan": 1415, "sanandaj": 1360, "qazvin": 1285, "khorramabad": 1070, "gorgan": 1265, "sari": 1235, "bojnord": 1395, "bushehr": 460, "birjand": 920, "ilam": 1245, "shahrekord": 765, "semnan": 1095, "yasuj": 530, "kashan": 935, "saveh": 1115, "sirjan": 295, "rafsanjan": 425, "assaluyeh": 215, "chabahar": 845, "bandar-imam": 740, "mahshahr": 735, "abadan": 815, "khorramshahr": 835, "dezful": 960, "andimeshk": 970, "bandar-anzali": 1465, "astara": 1610, "bazargan": 1975, "khoy": 1845, "maragheh": 1635, "marand": 1780, "borujerd": 1080, "malayer": 1120, "shahroud": 1205, "sabzevar": 1240, "neyshabur": 1285, "torbat-heydarieh": 1195, "gonbad-kavus": 1325, "amol": 1235, "babol": 1240, "qaemshahr": 1225, "mehran": 1225, "qasr-shirin": 1400, "marvdasht": 355, "jahrom": 145, "lar": 0, "najafabad": 770, "shahreza": 665, "ardakan": 640, "bam": 525, "jiroft": 435, "zabol": 975, "iranshahr": 780}, "najafabad": {"tehran": 420, "mashhad": 1060, "isfahan": 35, "karaj": 445, "shiraz": 445, "tabriz": 945, "qom": 280, "ahvaz": 365, "kermanshah": 545, "urmia": 980, "rasht": 670, "zahedan": 1200, "hamadan": 445, "kerman": 745, "yazd": 365, "ardabil": 850, "bandar-abbas": 955, "arak": 280, "zanjan": 645, "sanandaj": 625, "qazvin": 525, "khorramabad": 365, "gorgan": 675, "sari": 575, "bojnord": 945, "bushehr": 515, "birjand": 910, "ilam": 585, "shahrekord": 70, "semnan": 465, "yasuj": 270, "kashan": 185, "saveh": 350, "sirjan": 670, "rafsanjan": 625, "assaluyeh": 725, "chabahar": 1510, "bandar-imam": 405, "mahshahr": 385, "abadan": 480, "khorramshahr": 485, "dezful": 345, "andimeshk": 350, "bandar-anzali": 700, "astara": 845, "bazargan": 1215, "khoy": 1085, "maragheh": 875, "marand": 1015, "borujerd": 350, "malayer": 370, "shahroud": 665, "sabzevar": 870, "neyshabur": 980, "torbat-heydarieh": 970, "gonbad-kavus": 770, "amol": 540, "babol": 560, "qaemshahr": 555, "mehran": 605, "qasr-shirin": 715, "marvdasht": 415, "jahrom": 625, "lar": 770, "najafabad": 0, "shahreza": 105, "ardakan": 310, "bam": 960, "jiroft": 930, "zabol": 1205, "iranshahr": 1340}, "shahreza": {"tehran": 510, "mashhad": 1060, "isfahan": 90, "karaj": 540, "shiraz": 345, "tabriz": 1050, "qom": 380, "ahvaz": 385, "kermanshah": 640, "urmia": 1085, "rasht": 770, "zahedan": 1120, "hamadan": 545, "kerman": 660, "yazd": 290, "ardabil": 950, "bandar-abbas": 850, "arak": 380, "zanjan": 750, "sanandaj": 725, "qazvin": 625, "khorramabad": 455, "gorgan": 730, "sari": 640, "bojnord": 975, "bushehr": 445, "birjand": 865, "ilam": 670, "shahrekord": 125, "semnan": 520, "yasuj": 190, "kashan": 280, "saveh": 450, "sirjan": 575, "rafsanjan": 535, "assaluyeh": 630, "chabahar": 1410, "bandar-imam": 395, "mahshahr": 375, "abadan": 480, "khorramshahr": 485, "dezful": 405, "andimeshk": 415, "bandar-anzali": 800, "astara": 945, "bazargan": 1315, "khoy": 1190, "maragheh": 980, "marand": 1120, "borujerd": 445, "malayer": 470, "shahroud": 705, "sabzevar": 880, "neyshabur": 980, "torbat-heydarieh": 955, "gonbad-kavus": 815, "amol": 620, "babol": 635, "qaemshahr": 625, "mehran": 680, "qasr-shirin": 805, "marvdasht": 315, "jahrom": 525, "lar": 665, "najafabad": 105, "shahreza": 0, "ardakan": 255, "bam": 870, "jiroft": 835, "zabol": 1140, "iranshahr": 1245}, "ardakan": {"tehran": 555, "mashhad": 840, "isfahan": 275, "karaj": 600, "shiraz": 410, "tabriz": 1180, "qom": 485, "ahvaz": 640, "kermanshah": 845, "urmia": 1240, "rasht": 850, "zahedan": 900, "hamadan": 720, "kerman": 455, "yazd": 70, "ardabil": 1040, "bandar-abbas": 755, "arak": 555, "zanjan": 870, "sanandaj": 905, "qazvin": 710, "khorramabad": 675, "gorgan": 625, "sari": 595, "bojnord": 805, "bushehr": 600, "birjand": 610, "ilam": 895, "shahrekord": 365, "semnan": 455, "yasuj": 365, "kashan": 380, "saveh": 560, "sirjan": 440, "rafsanjan": 350, "assaluyeh": 685, "chabahar": 1255, "bandar-imam": 635, "mahshahr": 615, "abadan": 725, "khorramshahr": 735, "dezful": 655, "andimeshk": 660, "bandar-anzali": 880, "astara": 1025, "bazargan": 1450, "khoy": 1330, "maragheh": 1125, "marand": 1255, "borujerd": 645, "malayer": 660, "shahroud": 575, "sabzevar": 680, "neyshabur": 765, "torbat-heydarieh": 725, "gonbad-kavus": 695, "amol": 605, "babol": 605, "qaemshahr": 590, "mehran": 920, "qasr-shirin": 1015, "marvdasht": 365, "jahrom": 530, "lar": 640, "najafabad": 310, "shahreza": 255, "ardakan": 0, "bam": 680, "jiroft": 670, "zabol": 895, "iranshahr": 1065}, "bam": {"tehran": 1215, "mashhad": 995, "isfahan": 930, "karaj": 1265, "shiraz": 695, "tabriz": 1860, "qom": 1160, "ahvaz": 1195, "kermanshah": 1505, "urmia": 1920, "rasht": 1515, "zahedan": 305, "hamadan": 1390, "kerman": 225, "yazd": 610, "ardabil": 1705, "bandar-abbas": 365, "arak": 1230, "zanjan": 1545, "sanandaj": 1580, "qazvin": 1385, "khorramabad": 1325, "gorgan": 1160, "sari": 1195, "bojnord": 1160, "bushehr": 910, "birjand": 530, "ilam": 1535, "shahrekord": 995, "semnan": 1065, "yasuj": 835, "kashan": 1055, "saveh": 1240, "sirjan": 325, "rafsanjan": 335, "assaluyeh": 735, "chabahar": 595, "bandar-imam": 1125, "mahshahr": 1115, "abadan": 1215, "khorramshahr": 1235, "dezful": 1260, "andimeshk": 1270, "bandar-anzali": 1540, "astara": 1680, "bazargan": 2130, "khoy": 2010, "maragheh": 1800, "marand": 1930, "borujerd": 1305, "malayer": 1325, "shahroud": 1080, "sabzevar": 985, "neyshabur": 980, "torbat-heydarieh": 855, "gonbad-kavus": 1180, "amol": 1230, "babol": 1220, "qaemshahr": 1195, "mehran": 1540, "qasr-shirin": 1670, "marvdasht": 675, "jahrom": 585, "lar": 525, "najafabad": 960, "shahreza": 870, "ardakan": 680, "bam": 0, "jiroft": 95, "zabol": 460, "iranshahr": 385}, "jiroft": {"tehran": 1215, "mashhad": 1070, "isfahan": 905, "karaj": 1265, "shiraz": 635, "tabriz": 1850, "qom": 1150, "ahvaz": 1140, "kermanshah": 1475, "urmia": 1905, "rasht": 1515, "zahedan": 395, "hamadan": 1370, "kerman": 235, "yazd": 600, "ardabil": 1705, "bandar-abbas": 270, "arak": 1205, "zanjan": 1540, "sanandaj": 1555, "qazvin": 1380, "khorramabad": 1290, "gorgan": 1190, "sari": 1215, "bojnord": 1215, "bushehr": 835, "birjand": 605, "ilam": 1500, "shahrekord": 960, "semnan": 1080, "yasuj": 785, "kashan": 1045, "saveh": 1230, "sirjan": 270, "rafsanjan": 315, "assaluyeh": 645, "chabahar": 585, "bandar-imam": 1065, "mahshahr": 1055, "abadan": 1155, "khorramshahr": 1175, "dezful": 1220, "andimeshk": 1230, "bandar-anzali": 1545, "astara": 1685, "bazargan": 2120, "khoy": 2000, "maragheh": 1790, "marand": 1920, "borujerd": 1280, "malayer": 1305, "shahroud": 1115, "sabzevar": 1040, "neyshabur": 1045, "torbat-heydarieh": 925, "gonbad-kavus": 1220, "amol": 1245, "babol": 1235, "qaemshahr": 1215, "mehran": 1500, "qasr-shirin": 1640, "marvdasht": 615, "jahrom": 505, "lar": 435, "najafabad": 930, "shahreza": 835, "ardakan": 670, "bam": 95, "jiroft": 0, "zabol": 555, "iranshahr": 410}, "zabol": {"tehran": 1330, "mashhad": 755, "isfahan": 1175, "karaj": 1385, "shiraz": 1080, "tabriz": 1980, "qom": 1325, "ahvaz": 1515, "kermanshah": 1735, "urmia": 2070, "rasht": 1610, "zahedan": 225, "hamadan": 1590, "kerman": 535, "yazd": 850, "ardabil": 1795, "bandar-abbas": 820, "arak": 1435, "zanjan": 1680, "sanandaj": 1775, "qazvin": 1505, "khorramabad": 1570, "gorgan": 1135, "sari": 1230, "bojnord": 1010, "bushehr": 1310, "birjand": 370, "ilam": 1790, "shahrekord": 1260, "semnan": 1125, "yasuj": 1175, "kashan": 1240, "saveh": 1400, "sirjan": 725, "rafsanjan": 660, "assaluyeh": 1175, "chabahar": 800, "bandar-imam": 1475, "mahshahr": 1460, "abadan": 1565, "khorramshahr": 1580, "dezful": 1545, "andimeshk": 1555, "bandar-anzali": 1635, "astara": 1755, "bazargan": 2240, "khoy": 2135, "maragheh": 1945, "marand": 2050, "borujerd": 1535, "malayer": 1540, "shahroud": 1055, "sabzevar": 840, "neyshabur": 780, "torbat-heydarieh": 640, "gonbad-kavus": 1120, "amol": 1290, "babol": 1265, "qaemshahr": 1240, "mehran": 1815, "qasr-shirin": 1905, "marvdasht": 1045, "jahrom": 1010, "lar": 975, "najafabad": 1205, "shahreza": 1140, "ardakan": 895, "bam": 460, "jiroft": 555, "zabol": 0, "iranshahr": 535}, "iranshahr": {"tehran": 1600, "mashhad": 1255, "isfahan": 1315, "karaj": 1650, "shiraz": 1035, "tabriz": 2245, "qom": 1545, "ahvaz": 1550, "kermanshah": 1885, "urmia": 2305, "rasht": 1895, "zahedan": 315, "hamadan": 1775, "kerman": 610, "yazd": 995, "ardabil": 2090, "bandar-abbas": 540, "arak": 1610, "zanjan": 1930, "sanandaj": 1960, "qazvin": 1765, "khorramabad": 1700, "gorgan": 1515, "sari": 1570, "bojnord": 1470, "bushehr": 1225, "birjand": 800, "ilam": 1910, "shahrekord": 1370, "semnan": 1440, "yasuj": 1195, "kashan": 1445, "saveh": 1625, "sirjan": 680, "rafsanjan": 720, "assaluyeh": 990, "chabahar": 265, "bandar-imam": 1470, "mahshahr": 1460, "abadan": 1555, "khorramshahr": 1575, "dezful": 1630, "andimeshk": 1640, "bandar-anzali": 1925, "astara": 2065, "bazargan": 2515, "khoy": 2395, "maragheh": 2190, "marand": 2315, "borujerd": 1690, "malayer": 1710, "shahroud": 1435, "sabzevar": 1290, "neyshabur": 1260, "torbat-heydarieh": 1125, "gonbad-kavus": 1525, "amol": 1605, "babol": 1590, "qaemshahr": 1570, "mehran": 1910, "qasr-shirin": 2050, "marvdasht": 1025, "jahrom": 885, "lar": 780, "najafabad": 1340, "shahreza": 1245, "ardakan": 1065, "bam": 385, "jiroft": 410, "zabol": 535, "iranshahr": 0}};

const CACHE_PREFIX = 'logiran_route_km_v1_';

/**
 * Resolve a city by ID or Persian name with Persian/Arabic character and spacing normalization.
 */
const normalizeIranCityName = (value: string) => value
  .trim()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[ةۀ]/g, 'ه')
  .replace(/[إأآ]/g, 'ا')
  .replace(/[\u200c\u200f\s]/g, '');
  .replace(/[\u200c\u200f]/g, '')

export function resolveIranCity(query: string): IranCity | undefined {
  const trimmed = query.trim();
  const normalized = normalizeIranCityName(trimmed);
  return CITY_BY_ID[trimmed] ??
    CITY_BY_NAME_FA[trimmed] ??
    IRAN_CITIES.find(city => normalizeIranCityName(city.nameFa) === normalized);
}

// Independently checked route overrides for important freight towns not yet included
// in the complete 71-city matrix. Values are approximate city-centre road distances.
const VERIFIED_ROUTE_OVERRIDES_KM: Record<string, number> = {
  'abyek>hamadan': 301,
  'hamadan>abyek': 301,
};

/** Offline lookup in the 71-city matrix plus explicitly verified additional routes. */
export function getOfflineIntercityDistanceKm(originQuery: string, destinationQuery: string): DistanceResult | null {
  const origin = resolveIranCity(originQuery);
  const destination = resolveIranCity(destinationQuery);
  if (!origin || !destination) return null;
  if (origin.id === destination.id) {
    return { originId: origin.id, destinationId: destination.id, distanceKm: 0, source: 'reference_matrix' };
  }

  const overrideKey = `${origin.id}>${destination.id}`;
  const overrideDistanceKm = VERIFIED_ROUTE_OVERRIDES_KM[overrideKey];
  if (typeof overrideDistanceKm === 'number') {
    return {
      originId: origin.id,
      destinationId: destination.id,
      distanceKm: overrideDistanceKm,
      source: 'reference_matrix',
    };
  }

  const distanceKm = INTERCITY_DISTANCE_MATRIX_KM[origin.id]?.[destination.id];
  if (typeof distanceKm !== 'number') return null;

  return {
    originId: origin.id,
    destinationId: destination.id,
    distanceKm,
    source: 'reference_matrix',
  };
}

/**
 * Capacitor-safe hybrid resolver:
 * 1. Checks local cache
 * 2. Queries live OSRM road routing when online for exact real-time road distance
 * 3. Falls back to the built-in approximate 71-city reference matrix offline
 */
export async function getRealRoadDistanceKm(
  originQuery: string,
  destinationQuery: string,
  options: { useLiveOsrm?: boolean; timeoutMs?: number } = {}
): Promise<DistanceResult | null> {
  const { useLiveOsrm = true, timeoutMs = 4500 } = options;
  const origin = resolveIranCity(originQuery);
  const destination = resolveIranCity(destinationQuery);
  if (!origin || !destination) return null;
  if (origin.id === destination.id) {
    return { originId: origin.id, destinationId: destination.id, distanceKm: 0, source: 'reference_matrix' };
  }

  const cacheKey = `${CACHE_PREFIX}${origin.id}__${destination.id}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsedKm = Number(cached);
      if (!Number.isNaN(parsedKm) && parsedKm > 0) {
        return { originId: origin.id, destinationId: destination.id, distanceKm: parsedKm, source: 'capacitor_cache' };
      }
    }
  } catch {
    // Ignore storage quota/access errors in restricted WebViews
  }

  if (useLiveOsrm && typeof navigator !== 'undefined' && navigator.onLine) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=false`;
      const res = await fetch(url, { signal: controller.signal });
      if (res.ok) {
        const data = await res.json();
        const meters = data?.routes?.[0]?.distance;
        if (typeof meters === 'number' && meters > 0) {
          const km = Math.round(meters / 1000);
          try {
            localStorage.setItem(cacheKey, String(km));
            localStorage.setItem(`${CACHE_PREFIX}${destination.id}__${origin.id}`, String(km));
          } catch {}
          return { originId: origin.id, destinationId: destination.id, distanceKm: km, source: 'osrm_live' };
        }
      }
    } catch {
      // Fall back to offline matrix on network error or timeout
    } finally {
      clearTimeout(timer);
    }
  }

  return getOfflineIntercityDistanceKm(origin.id, destination.id);
}

const DISTANCE_MATRIX_BINARY_URL = new URL('./iranIntercityDistanceMatrix.bin', import.meta.url);
const EXPECTED_DISTANCE_LOCATION_COUNT = 1459;
const EXPECTED_DISTANCE_MATRIX_BYTES =
  (EXPECTED_DISTANCE_LOCATION_COUNT * (EXPECTED_DISTANCE_LOCATION_COUNT - 1) / 2) * 2;
let packedDistanceMatrixPromise: Promise<DataView> | null = null;

const normalizeDistanceLocation = (value: string) => value.trim().normalize('NFKC')
  .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه')
  .replace(/[\\u200c\\u200f\\s]/g, '');
  .replace(/[\u200c\u200f\s]/g, '');
export function resolveIranDistanceLocation(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return undefined;
  const byId = iranDistanceLocations.find((item) => item.id === trimmed);
  if (byId) return byId;

  const parts = trimmed.split(',').map((part) => normalizeDistanceLocation(part));
  if (parts.length > 3 || !parts[0]) return undefined;
  const candidates = iranDistanceLocations.filter((item) => {
    if (normalizeDistanceLocation(item.name) !== parts[0]) return false;
    if (parts.length === 1) return true;
    const county = normalizeDistanceLocation(item.county);
    const province = normalizeDistanceLocation(item.province);
    if (parts.length === 2) return parts[1] === county || parts[1] === province;
    return parts[1] === county && parts[2] === province;
  });
  // Never guess when a city name is shared by multiple administrative locations.
  return candidates.length === 1 ? candidates[0] : undefined;
}

async function loadPackedDistanceMatrix(): Promise<DataView> {
  if (!packedDistanceMatrixPromise) {
    packedDistanceMatrixPromise = (async () => {
      let response: Response | undefined;
      let matrixCache: Cache | undefined;
      try {
        if (typeof caches !== 'undefined') {
          matrixCache = await caches.open('logiran-distance-matrix-v1');
          response = await matrixCache.match(DISTANCE_MATRIX_BINARY_URL.href);
        }
      } catch {
        // Cache storage can be unavailable in restricted WebViews; bundled fetch still works.
        matrixCache = undefined;
      }
      if (!response) {
        response = await fetch(DISTANCE_MATRIX_BINARY_URL, { cache: 'force-cache' });
        if (!response.ok) throw new Error(`Offline distance matrix request failed: ${response.status}`);
        if (matrixCache) {
          try { await matrixCache.put(DISTANCE_MATRIX_BINARY_URL.href, response.clone()); } catch { /* Keep the in-memory matrix usable. */ }
        }
      }
      const buffer = await response.arrayBuffer();
      if (iranDistanceLocations.length !== EXPECTED_DISTANCE_LOCATION_COUNT) {
        throw new Error('Offline distance catalogue version does not match the generated matrix.');
      }
      if (buffer.byteLength !== EXPECTED_DISTANCE_MATRIX_BYTES) {
        if (matrixCache) {
          try { await matrixCache.delete(DISTANCE_MATRIX_BINARY_URL.href); } catch { /* Ignore cache cleanup errors. */ }
        }
        throw new Error('Offline distance matrix has an invalid size.');
      }
      return new DataView(buffer);
    })().catch((error) => {
      // Permit a later retry after a transient first-load/network failure.
      packedDistanceMatrixPromise = null;
      throw error;
    });
  }
  return packedDistanceMatrixPromise;
}

/** Preload and persist the generated matrix for later offline sessions. */
export async function preloadOfflineIntercityDistanceMatrix(): Promise<boolean> {
  try {
    await loadPackedDistanceMatrix();
    return true;
  } catch {
    return false;
  }
}

/** Lookup in the generated, bundled, offline triangular road-distance matrix. */
export async function getGeneratedOfflineIntercityDistanceKm(
  originQuery: string,
  destinationQuery: string
): Promise<number | null> {
  const origin = resolveIranDistanceLocation(originQuery);
  const destination = resolveIranDistanceLocation(destinationQuery);
  if (!origin || !destination) return null;

  const originIndex = iranDistanceLocations.indexOf(origin);
  const destinationIndex = iranDistanceLocations.indexOf(destination);
  if (originIndex === destinationIndex) return 0;

  let matrix: DataView;
  try {
    matrix = await loadPackedDistanceMatrix();
  } catch {
    return null;
  }

  const i = Math.min(originIndex, destinationIndex);
  const j = Math.max(originIndex, destinationIndex);
  const pairIndex = i * (2 * iranDistanceLocations.length - i - 1) / 2 + (j - i - 1);
  return matrix.getUint16(pairIndex * 2, true);
}
