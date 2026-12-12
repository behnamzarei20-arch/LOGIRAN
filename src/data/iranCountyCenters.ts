/** County seats resolved from 1404 county/city hierarchy. Unresolved seats are deliberately null. */
export type IranCountyCenter = {id:string;countySourceId:string;countyName:string;province:string;centerCityId:string|null;centerCityName:string|null;status:"matched_existing_city"|"needs_official_center_resolution"};
export const iranCountyCenters: IranCountyCenter[] = [
  {
    "id": "ir-county-00-01",
    "countySourceId": "33",
    "countyName": "اراک",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-01-1101",
    "centerCityName": "اراک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-02",
    "countySourceId": "34",
    "countyName": "آشتیان",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-02-1103",
    "centerCityName": "آشتیان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-03",
    "countySourceId": "35",
    "countyName": "تفرش",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-03-1104",
    "centerCityName": "تفرش",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-04",
    "countySourceId": "36",
    "countyName": "خمین",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-04-1105",
    "centerCityName": "خمین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-05",
    "countySourceId": "37",
    "countyName": "دلیجان",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-05-1106",
    "centerCityName": "دلیجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-06",
    "countySourceId": "38",
    "countyName": "ساوه",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-06-1110",
    "centerCityName": "ساوه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-07",
    "countySourceId": "39",
    "countyName": "شازند",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-07-1113",
    "centerCityName": "شازند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-09",
    "countySourceId": "40",
    "countyName": "محلات",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-09-1115",
    "centerCityName": "محلات",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-10",
    "countySourceId": "41",
    "countyName": "زرندیه",
    "province": "مرکزی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-00-11",
    "countySourceId": "42",
    "countyName": "کمیجان",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-11-1102",
    "centerCityName": "کمیجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-12",
    "countySourceId": "43",
    "countyName": "خنداب",
    "province": "مرکزی",
    "centerCityId": "ir-city-00-12-2304",
    "centerCityName": "خنداب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-00-13",
    "countySourceId": "44",
    "countyName": "فراهان",
    "province": "مرکزی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-01-01",
    "countySourceId": "45",
    "countyName": "آستارا",
    "province": "گیلان",
    "centerCityId": "ir-city-01-01-1117",
    "centerCityName": "آستارا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-02",
    "countySourceId": "46",
    "countyName": "آستانه اشرفیه",
    "province": "گیلان",
    "centerCityId": "ir-city-01-02-1119",
    "centerCityName": "آستانه اشرفیه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-03",
    "countySourceId": "47",
    "countyName": "بندرانزلی",
    "province": "گیلان",
    "centerCityId": "ir-city-01-03-1120",
    "centerCityName": "بندرانزلی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-04",
    "countySourceId": "48",
    "countyName": "طوالش",
    "province": "گیلان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-01-05",
    "countySourceId": "49",
    "countyName": "رشت",
    "province": "گیلان",
    "centerCityId": "ir-city-01-05-1129",
    "centerCityName": "رشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-06",
    "countySourceId": "50",
    "countyName": "رودبار",
    "province": "گیلان",
    "centerCityId": "ir-city-01-06-1132",
    "centerCityName": "رودبار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-07",
    "countySourceId": "51",
    "countyName": "رودسر",
    "province": "گیلان",
    "centerCityId": "ir-city-01-07-1137",
    "centerCityName": "رودسر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-08",
    "countySourceId": "52",
    "countyName": "صومعه سرا",
    "province": "گیلان",
    "centerCityId": "ir-city-01-08-1140",
    "centerCityName": "صومعه سرا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-09",
    "countySourceId": "53",
    "countyName": "فومن",
    "province": "گیلان",
    "centerCityId": "ir-city-01-09-1142",
    "centerCityName": "فومن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-10",
    "countySourceId": "54",
    "countyName": "لنگرود",
    "province": "گیلان",
    "centerCityId": "ir-city-01-10-1145",
    "centerCityName": "لنگرود",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-11",
    "countySourceId": "55",
    "countyName": "لاهیجان",
    "province": "گیلان",
    "centerCityId": "ir-city-01-11-1147",
    "centerCityName": "لاهیجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-12",
    "countySourceId": "56",
    "countyName": "شفت",
    "province": "گیلان",
    "centerCityId": "ir-city-01-12-1141",
    "centerCityName": "شفت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-13",
    "countySourceId": "57",
    "countyName": "املش",
    "province": "گیلان",
    "centerCityId": "ir-city-01-13-1134",
    "centerCityName": "املش",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-14",
    "countySourceId": "58",
    "countyName": "رضوانشهر",
    "province": "گیلان",
    "centerCityId": "ir-city-01-14-1122",
    "centerCityName": "رضوانشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-15",
    "countySourceId": "59",
    "countyName": "سیاهکل",
    "province": "گیلان",
    "centerCityId": "ir-city-01-15-1146",
    "centerCityName": "سیاهکل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-16",
    "countySourceId": "60",
    "countyName": "ماسال",
    "province": "گیلان",
    "centerCityId": "ir-city-01-16-1123",
    "centerCityName": "ماسال",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-01-17",
    "countySourceId": "61",
    "countyName": "خمام",
    "province": "گیلان",
    "centerCityId": "ir-city-01-17-1126",
    "centerCityName": "خمام",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-01",
    "countySourceId": "62",
    "countyName": "آمل",
    "province": "مازندران",
    "centerCityId": "ir-city-02-01-1149",
    "centerCityName": "آمل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-02",
    "countySourceId": "63",
    "countyName": "بابل",
    "province": "مازندران",
    "centerCityId": "ir-city-02-02-1154",
    "centerCityName": "بابل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-04",
    "countySourceId": "64",
    "countyName": "بهشهر",
    "province": "مازندران",
    "centerCityId": "ir-city-02-04-1158",
    "centerCityName": "بهشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-05",
    "countySourceId": "65",
    "countyName": "تنکابن",
    "province": "مازندران",
    "centerCityId": "ir-city-02-05-1161",
    "centerCityName": "تنکابن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-06",
    "countySourceId": "66",
    "countyName": "رامسر",
    "province": "مازندران",
    "centerCityId": "ir-city-02-06-1167",
    "centerCityName": "رامسر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-07",
    "countySourceId": "67",
    "countyName": "ساری",
    "province": "مازندران",
    "centerCityId": "ir-city-02-07-1169",
    "centerCityName": "ساری",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-08",
    "countySourceId": "68",
    "countyName": "سوادکوه",
    "province": "مازندران",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-02-10",
    "countySourceId": "69",
    "countyName": "قایم شهر",
    "province": "مازندران",
    "centerCityId": "ir-city-02-10-1176",
    "centerCityName": "قایم شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-14",
    "countySourceId": "70",
    "countyName": "نور",
    "province": "مازندران",
    "centerCityId": "ir-city-02-14-1189",
    "centerCityName": "نور",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-15",
    "countySourceId": "71",
    "countyName": "نوشهر",
    "province": "مازندران",
    "centerCityId": "ir-city-02-15-1194",
    "centerCityName": "نوشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-16",
    "countySourceId": "72",
    "countyName": "بابلسر",
    "province": "مازندران",
    "centerCityId": "ir-city-02-16-1151",
    "centerCityName": "بابلسر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-18",
    "countySourceId": "73",
    "countyName": "محمودآباد",
    "province": "مازندران",
    "centerCityId": "ir-city-02-18-1150",
    "centerCityName": "محمودآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-19",
    "countySourceId": "74",
    "countyName": "نکا",
    "province": "مازندران",
    "centerCityId": "ir-city-02-19-1160",
    "centerCityName": "نکا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-20",
    "countySourceId": "75",
    "countyName": "چالوس",
    "province": "مازندران",
    "centerCityId": "ir-city-02-20-1190",
    "centerCityName": "چالوس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-21",
    "countySourceId": "76",
    "countyName": "جویبار",
    "province": "مازندران",
    "centerCityId": "ir-city-02-21-1175",
    "centerCityName": "جویبار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-22",
    "countySourceId": "77",
    "countyName": "گلوگاه",
    "province": "مازندران",
    "centerCityId": "ir-city-02-22-1157",
    "centerCityName": "گلوگاه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-23",
    "countySourceId": "78",
    "countyName": "فریدونکنار",
    "province": "مازندران",
    "centerCityId": "ir-city-02-23-1152",
    "centerCityName": "فریدونکنار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-24",
    "countySourceId": "79",
    "countyName": "عباس آباد",
    "province": "مازندران",
    "centerCityId": "ir-city-02-24-1164",
    "centerCityName": "عباس آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-02-25",
    "countySourceId": "80",
    "countyName": "میاندورود",
    "province": "مازندران",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-02-26",
    "countySourceId": "81",
    "countyName": "سیمرغ",
    "province": "مازندران",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-02-27",
    "countySourceId": "82",
    "countyName": "سوادکوه شمالی",
    "province": "مازندران",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-02-28",
    "countySourceId": "83",
    "countyName": "کلاردشت",
    "province": "مازندران",
    "centerCityId": "ir-city-02-28-1191",
    "centerCityName": "کلاردشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-02",
    "countySourceId": "84",
    "countyName": "اهر",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-02-1200",
    "centerCityName": "اهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-03",
    "countySourceId": "85",
    "countyName": "تبریز",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-03-1214",
    "centerCityName": "تبریز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-05",
    "countySourceId": "86",
    "countyName": "سراب",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-05-1220",
    "centerCityName": "سراب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-06",
    "countySourceId": "87",
    "countyName": "مراغه",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-06-1223",
    "centerCityName": "مراغه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-07",
    "countySourceId": "88",
    "countyName": "مرند",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-07-1228",
    "centerCityName": "مرند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-10",
    "countySourceId": "89",
    "countyName": "میانه",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-10-1233",
    "centerCityName": "میانه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-11",
    "countySourceId": "90",
    "countyName": "هشترود",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-11-1234",
    "centerCityName": "هشترود",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-12",
    "countySourceId": "91",
    "countyName": "بناب",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-12-1221",
    "centerCityName": "بناب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-13",
    "countySourceId": "92",
    "countyName": "بستان آباد",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-13-1207",
    "centerCityName": "بستان آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-14",
    "countySourceId": "93",
    "countyName": "شبستر",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-14-1210",
    "centerCityName": "شبستر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-15",
    "countySourceId": "94",
    "countyName": "کلیبر",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-15-1199",
    "centerCityName": "کلیبر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-16",
    "countySourceId": "95",
    "countyName": "هریس",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-16-1217",
    "centerCityName": "هریس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-19",
    "countySourceId": "96",
    "countyName": "جلفا",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-19-1225",
    "centerCityName": "جلفا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-20",
    "countySourceId": "97",
    "countyName": "ملکان",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-20-1224",
    "centerCityName": "ملکان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-21",
    "countySourceId": "98",
    "countyName": "آذرشهر",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-21-1201",
    "centerCityName": "آذرشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-22",
    "countySourceId": "99",
    "countyName": "اسکو",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-22-1204",
    "centerCityName": "اسکو",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-23",
    "countySourceId": "100",
    "countyName": "چاراویماق",
    "province": "آذربایجان شرقی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-03-24",
    "countySourceId": "101",
    "countyName": "ورزقان",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-24-2142",
    "centerCityName": "ورزقان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-25",
    "countySourceId": "102",
    "countyName": "عجب شیر",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-25-1222",
    "centerCityName": "عجب شیر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-26",
    "countySourceId": "103",
    "countyName": "خدا آفرین",
    "province": "آذربایجان شرقی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-03-27",
    "countySourceId": "104",
    "countyName": "هوراند",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-27-2294",
    "centerCityName": "هوراند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-28",
    "countySourceId": "105",
    "countyName": "لیلان",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-28-2296",
    "centerCityName": "لیلان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-03-29",
    "countySourceId": "106",
    "countyName": "ترکمانچای",
    "province": "آذربایجان شرقی",
    "centerCityId": "ir-city-03-29-2144",
    "centerCityName": "ترکمانچای",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-01",
    "countySourceId": "107",
    "countyName": "ارومیه",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-01-1235",
    "centerCityName": "ارومیه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-02",
    "countySourceId": "108",
    "countyName": "پیرانشهر",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-02-1236",
    "centerCityName": "پیرانشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-03",
    "countySourceId": "109",
    "countyName": "خوی",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-03-1238",
    "centerCityName": "خوی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-04",
    "countySourceId": "110",
    "countyName": "سردشت",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-04-1240",
    "centerCityName": "سردشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-05",
    "countySourceId": "111",
    "countyName": "سلماس",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-05-1242",
    "centerCityName": "سلماس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-06",
    "countySourceId": "112",
    "countyName": "ماکو",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-06-1246",
    "centerCityName": "ماکو",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-07",
    "countySourceId": "113",
    "countyName": "مهاباد",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-07-1248",
    "centerCityName": "مهاباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-08",
    "countySourceId": "114",
    "countyName": "میاندوآب",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-08-1251",
    "centerCityName": "میاندوآب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-09",
    "countySourceId": "115",
    "countyName": "نقده",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-09-1254",
    "centerCityName": "نقده",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-10",
    "countySourceId": "116",
    "countyName": "بوکان",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-10-1247",
    "centerCityName": "بوکان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-11",
    "countySourceId": "117",
    "countyName": "شاهین دژ",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-11-1250",
    "centerCityName": "شاهین دژ",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-12",
    "countySourceId": "118",
    "countyName": "تکاب",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-12-1249",
    "centerCityName": "تکاب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-13",
    "countySourceId": "119",
    "countyName": "اشنویه",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-13-1252",
    "centerCityName": "اشنویه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-14",
    "countySourceId": "120",
    "countyName": "چالدران",
    "province": "آذربایجان غربی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-04-15",
    "countySourceId": "121",
    "countyName": "پلدشت",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-15-1243",
    "centerCityName": "پلدشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-16",
    "countySourceId": "122",
    "countyName": "چایپاره",
    "province": "آذربایجان غربی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-04-17",
    "countySourceId": "123",
    "countyName": "شوط",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-17-1244",
    "centerCityName": "شوط",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-18",
    "countySourceId": "124",
    "countyName": "چهاربرج",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-18-2232",
    "centerCityName": "چهاربرج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-19",
    "countySourceId": "125",
    "countyName": "باروق",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-19-2592",
    "centerCityName": "باروق",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-04-20",
    "countySourceId": "126",
    "countyName": "میرآباد",
    "province": "آذربایجان غربی",
    "centerCityId": "ir-city-04-20-2406",
    "centerCityName": "میرآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-01",
    "countySourceId": "127",
    "countyName": "اسلام آبادغرب",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-01-1256",
    "centerCityName": "اسلام آبادغرب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-02",
    "countySourceId": "128",
    "countyName": "کرمانشاه",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-02-1258",
    "centerCityName": "کرمانشاه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-03",
    "countySourceId": "129",
    "countyName": "پاوه",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-03-1261",
    "centerCityName": "پاوه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-04",
    "countySourceId": "130",
    "countyName": "سرپل ذهاب",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-04-1264",
    "centerCityName": "سرپل ذهاب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-05",
    "countySourceId": "131",
    "countyName": "سنقر",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-05-1265",
    "centerCityName": "سنقر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-06",
    "countySourceId": "132",
    "countyName": "قصرشیرین",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-06-1266",
    "centerCityName": "قصرشیرین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-07",
    "countySourceId": "133",
    "countyName": "کنگاور",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-07-1267",
    "centerCityName": "کنگاور",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-08",
    "countySourceId": "134",
    "countyName": "گیلانغرب",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-08-1268",
    "centerCityName": "گیلانغرب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-09",
    "countySourceId": "135",
    "countyName": "جوانرود",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-09-1260",
    "centerCityName": "جوانرود",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-10",
    "countySourceId": "136",
    "countyName": "صحنه",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-10-1257",
    "centerCityName": "صحنه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-11",
    "countySourceId": "137",
    "countyName": "هرسین",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-11-1259",
    "centerCityName": "هرسین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-05-12",
    "countySourceId": "138",
    "countyName": "ثلاث باباجانی",
    "province": "کرمانشاه",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-05-13",
    "countySourceId": "139",
    "countyName": "دالاهو",
    "province": "کرمانشاه",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-05-14",
    "countySourceId": "140",
    "countyName": "روانسر",
    "province": "کرمانشاه",
    "centerCityId": "ir-city-05-14-2102",
    "centerCityName": "روانسر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-01",
    "countySourceId": "141",
    "countyName": "آبادان",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-01-1270",
    "centerCityName": "آبادان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-02",
    "countySourceId": "142",
    "countyName": "اندیمشک",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-02-1271",
    "centerCityName": "اندیمشک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-03",
    "countySourceId": "143",
    "countyName": "اهواز",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-03-1272",
    "centerCityName": "اهواز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-04",
    "countySourceId": "144",
    "countyName": "ایذه",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-04-1274",
    "centerCityName": "ایذه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-05",
    "countySourceId": "145",
    "countyName": "بندر ماهشهر",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-05-1276",
    "centerCityName": "بندر ماهشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-06",
    "countySourceId": "146",
    "countyName": "بهبهان",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-06-1279",
    "centerCityName": "بهبهان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-07",
    "countySourceId": "147",
    "countyName": "خرمشهر",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-07-1280",
    "centerCityName": "خرمشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-08",
    "countySourceId": "148",
    "countyName": "دزفول",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-08-1282",
    "centerCityName": "دزفول",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-09",
    "countySourceId": "149",
    "countyName": "دشت آزادگان",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-10",
    "countySourceId": "150",
    "countyName": "رامهرمز",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-10-1287",
    "centerCityName": "رامهرمز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-11",
    "countySourceId": "151",
    "countyName": "شادگان",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-11-1288",
    "centerCityName": "شادگان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-12",
    "countySourceId": "152",
    "countyName": "شوشتر",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-12-1290",
    "centerCityName": "شوشتر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-13",
    "countySourceId": "153",
    "countyName": "مسجدسلیمان",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-13-1291",
    "centerCityName": "مسجدسلیمان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-14",
    "countySourceId": "154",
    "countyName": "شوش",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-14-1281",
    "centerCityName": "شوش",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-15",
    "countySourceId": "155",
    "countyName": "باغ ملک",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-15-1273",
    "centerCityName": "باغ ملک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-16",
    "countySourceId": "156",
    "countyName": "امیدیه",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-16-2111",
    "centerCityName": "امیدیه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-17",
    "countySourceId": "157",
    "countyName": "لالی",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-17-2104",
    "centerCityName": "لالی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-18",
    "countySourceId": "158",
    "countyName": "هندیجان",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-18-1277",
    "centerCityName": "هندیجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-19",
    "countySourceId": "159",
    "countyName": "رامشیر",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-19-1286",
    "centerCityName": "رامشیر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-20",
    "countySourceId": "160",
    "countyName": "گتوند",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-20-1289",
    "centerCityName": "گتوند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-21",
    "countySourceId": "161",
    "countyName": "اندیکا",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-22",
    "countySourceId": "162",
    "countyName": "هفتکل",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-23",
    "countySourceId": "163",
    "countyName": "هویزه",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-23-1285",
    "centerCityName": "هویزه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-24",
    "countySourceId": "164",
    "countyName": "باوی",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-25",
    "countySourceId": "165",
    "countyName": "حمیدیه",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-25-2105",
    "centerCityName": "حمیدیه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-26",
    "countySourceId": "166",
    "countyName": "آغاجاری",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-26-1278",
    "centerCityName": "آغاجاری",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-06-27",
    "countySourceId": "167",
    "countyName": "کارون",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-28",
    "countySourceId": "168",
    "countyName": "کرخه",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-29",
    "countySourceId": "169",
    "countyName": "دزپارت",
    "province": "خوزستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-06-30",
    "countySourceId": "170",
    "countyName": "صیدون",
    "province": "خوزستان",
    "centerCityId": "ir-city-06-30-2596",
    "centerCityName": "صیدون",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-01",
    "countySourceId": "171",
    "countyName": "آباده",
    "province": "فارس",
    "centerCityId": "ir-city-07-01-1296",
    "centerCityName": "آباده",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-02",
    "countySourceId": "172",
    "countyName": "استهبان",
    "province": "فارس",
    "centerCityId": "ir-city-07-02-1298",
    "centerCityName": "استهبان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-03",
    "countySourceId": "173",
    "countyName": "اقلید",
    "province": "فارس",
    "centerCityId": "ir-city-07-03-1299",
    "centerCityName": "اقلید",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-04",
    "countySourceId": "174",
    "countyName": "جهرم",
    "province": "فارس",
    "centerCityId": "ir-city-07-04-1301",
    "centerCityName": "جهرم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-05",
    "countySourceId": "175",
    "countyName": "داراب",
    "province": "فارس",
    "centerCityId": "ir-city-07-05-1303",
    "centerCityName": "داراب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-06",
    "countySourceId": "176",
    "countyName": "سپیدان",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-07",
    "countySourceId": "177",
    "countyName": "شیراز",
    "province": "فارس",
    "centerCityId": "ir-city-07-07-1309",
    "centerCityName": "شیراز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-08",
    "countySourceId": "178",
    "countyName": "فسا",
    "province": "فارس",
    "centerCityId": "ir-city-07-08-1310",
    "centerCityName": "فسا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-09",
    "countySourceId": "179",
    "countyName": "فیروزآباد",
    "province": "فارس",
    "centerCityId": "ir-city-07-09-1313",
    "centerCityName": "فیروزآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-10",
    "countySourceId": "180",
    "countyName": "کازرون",
    "province": "فارس",
    "centerCityId": "ir-city-07-10-1315",
    "centerCityName": "کازرون",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-11",
    "countySourceId": "181",
    "countyName": "لارستان",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-12",
    "countySourceId": "182",
    "countyName": "مرودشت",
    "province": "فارس",
    "centerCityId": "ir-city-07-12-1324",
    "centerCityName": "مرودشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-13",
    "countySourceId": "183",
    "countyName": "ممسنی",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-14",
    "countySourceId": "184",
    "countyName": "نی ریز",
    "province": "فارس",
    "centerCityId": "ir-city-07-14-1326",
    "centerCityName": "نی ریز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-15",
    "countySourceId": "185",
    "countyName": "لامرد",
    "province": "فارس",
    "centerCityId": "ir-city-07-15-1318",
    "centerCityName": "لامرد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-16",
    "countySourceId": "186",
    "countyName": "بوانات",
    "province": "فارس",
    "centerCityId": "ir-city-07-16-1295",
    "centerCityName": "بوانات",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-17",
    "countySourceId": "187",
    "countyName": "ارسنجان",
    "province": "فارس",
    "centerCityId": "ir-city-07-17-1321",
    "centerCityName": "ارسنجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-18",
    "countySourceId": "188",
    "countyName": "خرم بید",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-19",
    "countySourceId": "189",
    "countyName": "زرین دشت",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-20",
    "countySourceId": "190",
    "countyName": "قیرو کارزین",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-21",
    "countySourceId": "191",
    "countyName": "مهر",
    "province": "فارس",
    "centerCityId": "ir-city-07-21-2211",
    "centerCityName": "مهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-22",
    "countySourceId": "192",
    "countyName": "فراشبند",
    "province": "فارس",
    "centerCityId": "ir-city-07-22-1311",
    "centerCityName": "فراشبند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-23",
    "countySourceId": "193",
    "countyName": "پاسارگاد",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-24",
    "countySourceId": "194",
    "countyName": "خنج",
    "province": "فارس",
    "centerCityId": "ir-city-07-24-1317",
    "centerCityName": "خنج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-25",
    "countySourceId": "195",
    "countyName": "سروستان",
    "province": "فارس",
    "centerCityId": "ir-city-07-25-1306",
    "centerCityName": "سروستان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-26",
    "countySourceId": "196",
    "countyName": "رستم",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-27",
    "countySourceId": "197",
    "countyName": "گراش",
    "province": "فارس",
    "centerCityId": "ir-city-07-27-1319",
    "centerCityName": "گراش",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-28",
    "countySourceId": "198",
    "countyName": "کوار",
    "province": "فارس",
    "centerCityId": "ir-city-07-28-1307",
    "centerCityName": "کوار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-29",
    "countySourceId": "199",
    "countyName": "خرامه",
    "province": "فارس",
    "centerCityId": "ir-city-07-29-1308",
    "centerCityName": "خرامه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-30",
    "countySourceId": "200",
    "countyName": "زرقان",
    "province": "فارس",
    "centerCityId": "ir-city-07-30-1305",
    "centerCityName": "زرقان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-31",
    "countySourceId": "201",
    "countyName": "بیضاء",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-32",
    "countySourceId": "202",
    "countyName": "سرچهان",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-33",
    "countySourceId": "203",
    "countyName": "کوه چنار",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-34",
    "countySourceId": "204",
    "countyName": "خفر",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-35",
    "countySourceId": "205",
    "countyName": "بختگان",
    "province": "فارس",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-07-36",
    "countySourceId": "206",
    "countyName": "اوز",
    "province": "فارس",
    "centerCityId": "ir-city-07-36-1316",
    "centerCityName": "اوز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-07-37",
    "countySourceId": "207",
    "countyName": "جویم",
    "province": "فارس",
    "centerCityId": "ir-city-07-37-2183",
    "centerCityName": "جویم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-01",
    "countySourceId": "208",
    "countyName": "بافت",
    "province": "کرمان",
    "centerCityId": "ir-city-08-01-1328",
    "centerCityName": "بافت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-02",
    "countySourceId": "209",
    "countyName": "بم",
    "province": "کرمان",
    "centerCityId": "ir-city-08-02-1330",
    "centerCityName": "بم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-03",
    "countySourceId": "210",
    "countyName": "جیرفت",
    "province": "کرمان",
    "centerCityId": "ir-city-08-03-1332",
    "centerCityName": "جیرفت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-04",
    "countySourceId": "211",
    "countyName": "رفسنجان",
    "province": "کرمان",
    "centerCityId": "ir-city-08-04-1335",
    "centerCityName": "رفسنجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-05",
    "countySourceId": "212",
    "countyName": "زرند",
    "province": "کرمان",
    "centerCityId": "ir-city-08-05-1337",
    "centerCityName": "زرند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-06",
    "countySourceId": "213",
    "countyName": "سیرجان",
    "province": "کرمان",
    "centerCityId": "ir-city-08-06-1338",
    "centerCityName": "سیرجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-07",
    "countySourceId": "214",
    "countyName": "شهربابک",
    "province": "کرمان",
    "centerCityId": "ir-city-08-07-1339",
    "centerCityName": "شهربابک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-08",
    "countySourceId": "215",
    "countyName": "کرمان",
    "province": "کرمان",
    "centerCityId": "ir-city-08-08-1346",
    "centerCityName": "کرمان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-09",
    "countySourceId": "216",
    "countyName": "کهنوج",
    "province": "کرمان",
    "centerCityId": "ir-city-08-09-1347",
    "centerCityName": "کهنوج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-10",
    "countySourceId": "217",
    "countyName": "بردسیر",
    "province": "کرمان",
    "centerCityId": "ir-city-08-10-1348",
    "centerCityName": "بردسیر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-11",
    "countySourceId": "218",
    "countyName": "راور",
    "province": "کرمان",
    "centerCityId": "ir-city-08-11-1340",
    "centerCityName": "راور",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-12",
    "countySourceId": "219",
    "countyName": "عنبرآباد",
    "province": "کرمان",
    "centerCityId": "ir-city-08-12-1333",
    "centerCityName": "عنبرآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-13",
    "countySourceId": "220",
    "countyName": "منوجان",
    "province": "کرمان",
    "centerCityId": "ir-city-08-13-2240",
    "centerCityName": "منوجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-14",
    "countySourceId": "221",
    "countyName": "کوهبنان",
    "province": "کرمان",
    "centerCityId": "ir-city-08-14-1336",
    "centerCityName": "کوهبنان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-15",
    "countySourceId": "222",
    "countyName": "رودبارجنوب",
    "province": "کرمان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-08-16",
    "countySourceId": "223",
    "countyName": "قلعه گنج",
    "province": "کرمان",
    "centerCityId": "ir-city-08-16-2176",
    "centerCityName": "قلعه گنج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-17",
    "countySourceId": "224",
    "countyName": "ریگان",
    "province": "کرمان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-08-18",
    "countySourceId": "225",
    "countyName": "رابر",
    "province": "کرمان",
    "centerCityId": "ir-city-08-18-1327",
    "centerCityName": "رابر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-19",
    "countySourceId": "226",
    "countyName": "فهرج",
    "province": "کرمان",
    "centerCityId": "ir-city-08-19-2317",
    "centerCityName": "فهرج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-20",
    "countySourceId": "227",
    "countyName": "انار",
    "province": "کرمان",
    "centerCityId": "ir-city-08-20-1334",
    "centerCityName": "انار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-21",
    "countySourceId": "228",
    "countyName": "نرماشیر",
    "province": "کرمان",
    "centerCityId": "ir-city-08-21-2338",
    "centerCityName": "نرماشیر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-22",
    "countySourceId": "229",
    "countyName": "فاریاب",
    "province": "کرمان",
    "centerCityId": "ir-city-08-22-2429",
    "centerCityName": "فاریاب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-23",
    "countySourceId": "230",
    "countyName": "ارزوییه",
    "province": "کرمان",
    "centerCityId": "ir-city-08-23-2315",
    "centerCityName": "ارزوییه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-24",
    "countySourceId": "231",
    "countyName": "گنبکی",
    "province": "کرمان",
    "centerCityId": "ir-city-08-24-2822",
    "centerCityName": "گنبکی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-08-25",
    "countySourceId": "232",
    "countyName": "جازموریان",
    "province": "کرمان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-04",
    "countySourceId": "233",
    "countyName": "تایباد",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-04-1357",
    "centerCityName": "تایباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-05",
    "countySourceId": "234",
    "countyName": "تربت حیدریه",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-05-1361",
    "centerCityName": "تربت حیدریه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-06",
    "countySourceId": "235",
    "countyName": "تربت جام",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-06-1363",
    "centerCityName": "تربت جام",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-07",
    "countySourceId": "236",
    "countyName": "درگز",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-07-1365",
    "centerCityName": "درگز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-08",
    "countySourceId": "237",
    "countyName": "سبزوار",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-08-1367",
    "centerCityName": "سبزوار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-13",
    "countySourceId": "238",
    "countyName": "قوچان",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-13-1378",
    "centerCityName": "قوچان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-14",
    "countySourceId": "239",
    "countyName": "کاشمر",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-14-1381",
    "centerCityName": "کاشمر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-15",
    "countySourceId": "240",
    "countyName": "گناباد",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-15-1385",
    "centerCityName": "گناباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-16",
    "countySourceId": "241",
    "countyName": "مشهد",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-16-1392",
    "centerCityName": "مشهد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-17",
    "countySourceId": "242",
    "countyName": "نیشابور",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-17-1394",
    "centerCityName": "نیشابور",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-18",
    "countySourceId": "243",
    "countyName": "چناران",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-18-1386",
    "centerCityName": "چناران",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-19",
    "countySourceId": "244",
    "countyName": "خواف",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-19-1358",
    "centerCityName": "خواف",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-20",
    "countySourceId": "245",
    "countyName": "سرخس",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-20-1387",
    "centerCityName": "سرخس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-22",
    "countySourceId": "246",
    "countyName": "فریمان",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-22-1390",
    "centerCityName": "فریمان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-23",
    "countySourceId": "247",
    "countyName": "بردسکن",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-23-1379",
    "centerCityName": "بردسکن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-27",
    "countySourceId": "248",
    "countyName": "رشتخوار",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-27-1359",
    "centerCityName": "رشتخوار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-28",
    "countySourceId": "249",
    "countyName": "کلات",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-28-1391",
    "centerCityName": "کلات",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-29",
    "countySourceId": "250",
    "countyName": "خلیل آباد",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-29-1380",
    "centerCityName": "خلیل آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-30",
    "countySourceId": "251",
    "countyName": "مه ولات",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-31",
    "countySourceId": "252",
    "countyName": "بجستان",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-31-1382",
    "centerCityName": "بجستان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-32",
    "countySourceId": "253",
    "countyName": "طرقبه شاندیز",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-33",
    "countySourceId": "254",
    "countyName": "فیروزه",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-33-2220",
    "centerCityName": "فیروزه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-34",
    "countySourceId": "255",
    "countyName": "جغتای",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-34-1596",
    "centerCityName": "جغتای",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-35",
    "countySourceId": "256",
    "countyName": "زاوه",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-36",
    "countySourceId": "257",
    "countyName": "جوین",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-37",
    "countySourceId": "258",
    "countyName": "باخرز",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-37-2134",
    "centerCityName": "باخرز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-38",
    "countySourceId": "259",
    "countyName": "خوشاب",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-39",
    "countySourceId": "260",
    "countyName": "داورزن",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-39-2244",
    "centerCityName": "داورزن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-40",
    "countySourceId": "261",
    "countyName": "صالح آباد",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-40-1362",
    "centerCityName": "صالح آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-41",
    "countySourceId": "262",
    "countyName": "کوهسرخ",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-42",
    "countySourceId": "263",
    "countyName": "زبرخان",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-09-43",
    "countySourceId": "264",
    "countyName": "ششتمد",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-43-2344",
    "centerCityName": "ششتمد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-44",
    "countySourceId": "265",
    "countyName": "گلبهار",
    "province": "خراسان رضوی",
    "centerCityId": "ir-city-09-44-2854",
    "centerCityName": "گلبهار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-09-45",
    "countySourceId": "266",
    "countyName": "میان جلگه",
    "province": "خراسان رضوی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-01",
    "countySourceId": "267",
    "countyName": "اردستان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-01-1395",
    "centerCityName": "اردستان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-02",
    "countySourceId": "268",
    "countyName": "اصفهان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-02-1406",
    "centerCityName": "اصفهان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-03",
    "countySourceId": "269",
    "countyName": "خمینی شهر",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-03-1410",
    "centerCityName": "خمینی شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-04",
    "countySourceId": "270",
    "countyName": "خوانسار",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-04-1413",
    "centerCityName": "خوانسار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-05",
    "countySourceId": "271",
    "countyName": "سمیرم",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-05-1414",
    "centerCityName": "سمیرم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-06",
    "countySourceId": "272",
    "countyName": "فریدن",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-07",
    "countySourceId": "273",
    "countyName": "فریدونشهر",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-07-1418",
    "centerCityName": "فریدونشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-08",
    "countySourceId": "274",
    "countyName": "فلاورجان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-08-1419",
    "centerCityName": "فلاورجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-09",
    "countySourceId": "275",
    "countyName": "شهرضا",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-09-1422",
    "centerCityName": "شهرضا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-10",
    "countySourceId": "276",
    "countyName": "کاشان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-10-1425",
    "centerCityName": "کاشان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-11",
    "countySourceId": "277",
    "countyName": "گلپایگان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-11-1426",
    "centerCityName": "گلپایگان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-12",
    "countySourceId": "278",
    "countyName": "لنجان",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-13",
    "countySourceId": "279",
    "countyName": "نایین",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-13-1435",
    "centerCityName": "نایین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-14",
    "countySourceId": "280",
    "countyName": "نجف آباد",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-14-1440",
    "centerCityName": "نجف آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-15",
    "countySourceId": "281",
    "countyName": "نطنز",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-15-1442",
    "centerCityName": "نطنز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-16",
    "countySourceId": "282",
    "countyName": "شاهین شهرو میمه",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-17",
    "countySourceId": "283",
    "countyName": "مبارکه",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-17-1428",
    "centerCityName": "مبارکه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-18",
    "countySourceId": "284",
    "countyName": "آران و بیدگل",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-18-1423",
    "centerCityName": "آران و بیدگل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-19",
    "countySourceId": "285",
    "countyName": "تیران وکرون",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-20",
    "countySourceId": "286",
    "countyName": "چادگان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-20-1415",
    "centerCityName": "چادگان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-21",
    "countySourceId": "287",
    "countyName": "دهاقان",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-21-1421",
    "centerCityName": "دهاقان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-22",
    "countySourceId": "288",
    "countyName": "برخوار",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-23",
    "countySourceId": "289",
    "countyName": "خور و بیابانک",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-24",
    "countySourceId": "290",
    "countyName": "بویین و میاندشت",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-24-1416",
    "centerCityName": "بویین و میاندشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-25",
    "countySourceId": "291",
    "countyName": "کوهپایه",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-25-1403",
    "centerCityName": "کوهپایه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-26",
    "countySourceId": "292",
    "countyName": "جرقویه",
    "province": "اصفهان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-10-27",
    "countySourceId": "293",
    "countyName": "ورزنه",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-27-1404",
    "centerCityName": "ورزنه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-10-28",
    "countySourceId": "294",
    "countyName": "هرند",
    "province": "اصفهان",
    "centerCityId": "ir-city-10-28-1405",
    "centerCityName": "هرند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-01",
    "countySourceId": "295",
    "countyName": "ایرانشهر",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-01-1443",
    "centerCityName": "ایرانشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-02",
    "countySourceId": "296",
    "countyName": "چاه بهار",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-02-1446",
    "centerCityName": "چاه بهار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-03",
    "countySourceId": "297",
    "countyName": "خاش",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-03-1449",
    "centerCityName": "خاش",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-04",
    "countySourceId": "298",
    "countyName": "زابل",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-04-1450",
    "centerCityName": "زابل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-05",
    "countySourceId": "299",
    "countyName": "زاهدان",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-05-1451",
    "centerCityName": "زاهدان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-06",
    "countySourceId": "300",
    "countyName": "سراوان",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-06-1453",
    "centerCityName": "سراوان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-07",
    "countySourceId": "301",
    "countyName": "نیک شهر",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-07-1448",
    "centerCityName": "نیک شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-08",
    "countySourceId": "302",
    "countyName": "راسک",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-08-2461",
    "centerCityName": "راسک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-09",
    "countySourceId": "303",
    "countyName": "کنارک",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-09-1447",
    "centerCityName": "کنارک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-10",
    "countySourceId": "304",
    "countyName": "زهک",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-10-2173",
    "centerCityName": "زهک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-11",
    "countySourceId": "305",
    "countyName": "هیرمند",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-12",
    "countySourceId": "306",
    "countyName": "دلگان",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-13",
    "countySourceId": "307",
    "countyName": "مهرستان",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-13-2355",
    "centerCityName": "مهرستان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-14",
    "countySourceId": "308",
    "countyName": "سیب و سوران",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-15",
    "countySourceId": "309",
    "countyName": "نیمروز",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-16",
    "countySourceId": "310",
    "countyName": "هامون",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-17",
    "countySourceId": "311",
    "countyName": "میرجاوه",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-17-1452",
    "centerCityName": "میرجاوه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-18",
    "countySourceId": "312",
    "countyName": "قصرقند",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-18-1445",
    "centerCityName": "قصرقند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-19",
    "countySourceId": "313",
    "countyName": "فنوج",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-19-2175",
    "centerCityName": "فنوج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-20",
    "countySourceId": "314",
    "countyName": "بمپور",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-20-2172",
    "centerCityName": "بمپور",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-21",
    "countySourceId": "315",
    "countyName": "تفتان",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-22",
    "countySourceId": "316",
    "countyName": "دشتیاری",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-23",
    "countySourceId": "317",
    "countyName": "سرباز",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-23-2499",
    "centerCityName": "سرباز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-11-24",
    "countySourceId": "318",
    "countyName": "گلشن",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-25",
    "countySourceId": "319",
    "countyName": "لاشار",
    "province": "سیستان و بلوچستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-11-26",
    "countySourceId": "320",
    "countyName": "زرآباد",
    "province": "سیستان و بلوچستان",
    "centerCityId": "ir-city-11-26-2739",
    "centerCityName": "زرآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-01",
    "countySourceId": "321",
    "countyName": "بانه",
    "province": "کردستان",
    "centerCityId": "ir-city-12-01-1454",
    "centerCityName": "بانه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-02",
    "countySourceId": "322",
    "countyName": "بیجار",
    "province": "کردستان",
    "centerCityId": "ir-city-12-02-1455",
    "centerCityName": "بیجار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-03",
    "countySourceId": "323",
    "countyName": "سقز",
    "province": "کردستان",
    "centerCityId": "ir-city-12-03-1456",
    "centerCityName": "سقز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-04",
    "countySourceId": "324",
    "countyName": "سنندج",
    "province": "کردستان",
    "centerCityId": "ir-city-12-04-1458",
    "centerCityName": "سنندج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-05",
    "countySourceId": "325",
    "countyName": "قروه",
    "province": "کردستان",
    "centerCityId": "ir-city-12-05-1462",
    "centerCityName": "قروه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-06",
    "countySourceId": "326",
    "countyName": "مریوان",
    "province": "کردستان",
    "centerCityId": "ir-city-12-06-1463",
    "centerCityName": "مریوان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-07",
    "countySourceId": "327",
    "countyName": "دیواندره",
    "province": "کردستان",
    "centerCityId": "ir-city-12-07-1459",
    "centerCityName": "دیواندره",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-08",
    "countySourceId": "328",
    "countyName": "کامیاران",
    "province": "کردستان",
    "centerCityId": "ir-city-12-08-1457",
    "centerCityName": "کامیاران",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-09",
    "countySourceId": "329",
    "countyName": "سروآباد",
    "province": "کردستان",
    "centerCityId": "ir-city-12-09-2205",
    "centerCityName": "سروآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-12-10",
    "countySourceId": "330",
    "countyName": "دهگلان",
    "province": "کردستان",
    "centerCityId": "ir-city-12-10-1460",
    "centerCityName": "دهگلان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-01",
    "countySourceId": "331",
    "countyName": "تویسرکان",
    "province": "همدان",
    "centerCityId": "ir-city-13-01-1464",
    "centerCityName": "تویسرکان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-02",
    "countySourceId": "332",
    "countyName": "ملایر",
    "province": "همدان",
    "centerCityId": "ir-city-13-02-1467",
    "centerCityName": "ملایر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-03",
    "countySourceId": "333",
    "countyName": "نهاوند",
    "province": "همدان",
    "centerCityId": "ir-city-13-03-1468",
    "centerCityName": "نهاوند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-04",
    "countySourceId": "334",
    "countyName": "همدان",
    "province": "همدان",
    "centerCityId": "ir-city-13-04-1475",
    "centerCityName": "همدان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-05",
    "countySourceId": "335",
    "countyName": "کبودرآهنگ",
    "province": "همدان",
    "centerCityId": "ir-city-13-05-1473",
    "centerCityName": "کبودرآهنگ",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-06",
    "countySourceId": "336",
    "countyName": "اسدآباد",
    "province": "همدان",
    "centerCityId": "ir-city-13-06-1469",
    "centerCityName": "اسدآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-07",
    "countySourceId": "337",
    "countyName": "بهار",
    "province": "همدان",
    "centerCityId": "ir-city-13-07-1471",
    "centerCityName": "بهار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-08",
    "countySourceId": "338",
    "countyName": "رزن",
    "province": "همدان",
    "centerCityId": "ir-city-13-08-2171",
    "centerCityName": "رزن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-09",
    "countySourceId": "339",
    "countyName": "فامنین",
    "province": "همدان",
    "centerCityId": "ir-city-13-09-2192",
    "centerCityName": "فامنین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-13-10",
    "countySourceId": "340",
    "countyName": "درگزین",
    "province": "همدان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-14-01",
    "countySourceId": "341",
    "countyName": "بروجن",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-01-1478",
    "centerCityName": "بروجن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-02",
    "countySourceId": "342",
    "countyName": "شهرکرد",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-02-1482",
    "centerCityName": "شهرکرد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-03",
    "countySourceId": "343",
    "countyName": "فارسان",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-03-1486",
    "centerCityName": "فارسان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-04",
    "countySourceId": "344",
    "countyName": "لردگان",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-04-1487",
    "centerCityName": "لردگان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-05",
    "countySourceId": "345",
    "countyName": "اردل",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-05-1476",
    "centerCityName": "اردل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-06",
    "countySourceId": "346",
    "countyName": "کوهرنگ",
    "province": "چهارمحال و بختیاری",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-14-07",
    "countySourceId": "347",
    "countyName": "کیار",
    "province": "چهارمحال و بختیاری",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-14-08",
    "countySourceId": "348",
    "countyName": "سامان",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-08-1481",
    "centerCityName": "سامان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-09",
    "countySourceId": "349",
    "countyName": "بن",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-09-1480",
    "centerCityName": "بن",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-14-10",
    "countySourceId": "350",
    "countyName": "خانمیرزا",
    "province": "چهارمحال و بختیاری",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-14-11",
    "countySourceId": "351",
    "countyName": "فلارد",
    "province": "چهارمحال و بختیاری",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-14-12",
    "countySourceId": "352",
    "countyName": "فرخ شهر",
    "province": "چهارمحال و بختیاری",
    "centerCityId": "ir-city-14-12-1483",
    "centerCityName": "فرخ شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-01",
    "countySourceId": "353",
    "countyName": "الیگودرز",
    "province": "لرستان",
    "centerCityId": "ir-city-15-01-1489",
    "centerCityName": "الیگودرز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-02",
    "countySourceId": "354",
    "countyName": "بروجرد",
    "province": "لرستان",
    "centerCityId": "ir-city-15-02-1492",
    "centerCityName": "بروجرد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-03",
    "countySourceId": "355",
    "countyName": "خرم آباد",
    "province": "لرستان",
    "centerCityId": "ir-city-15-03-1496",
    "centerCityName": "خرم آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-04",
    "countySourceId": "356",
    "countyName": "دلفان",
    "province": "لرستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-15-05",
    "countySourceId": "357",
    "countyName": "دورود",
    "province": "لرستان",
    "centerCityId": "ir-city-15-05-1491",
    "centerCityName": "دورود",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-06",
    "countySourceId": "358",
    "countyName": "کوهدشت",
    "province": "لرستان",
    "centerCityId": "ir-city-15-06-1495",
    "centerCityName": "کوهدشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-07",
    "countySourceId": "359",
    "countyName": "ازنا",
    "province": "لرستان",
    "centerCityId": "ir-city-15-07-1488",
    "centerCityName": "ازنا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-08",
    "countySourceId": "360",
    "countyName": "پلدختر",
    "province": "لرستان",
    "centerCityId": "ir-city-15-08-1497",
    "centerCityName": "پلدختر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-15-09",
    "countySourceId": "361",
    "countyName": "سلسله",
    "province": "لرستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-15-10",
    "countySourceId": "362",
    "countyName": "چگنی",
    "province": "لرستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-15-11",
    "countySourceId": "363",
    "countyName": "رومشکان",
    "province": "لرستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-15-12",
    "countySourceId": "364",
    "countyName": "معمولان",
    "province": "لرستان",
    "centerCityId": "ir-city-15-12-2366",
    "centerCityName": "معمولان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-01",
    "countySourceId": "365",
    "countyName": "ایلام",
    "province": "ایلام",
    "centerCityId": "ir-city-16-01-1500",
    "centerCityName": "ایلام",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-02",
    "countySourceId": "366",
    "countyName": "دره شهر",
    "province": "ایلام",
    "centerCityId": "ir-city-16-02-1503",
    "centerCityName": "دره شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-03",
    "countySourceId": "367",
    "countyName": "دهلران",
    "province": "ایلام",
    "centerCityId": "ir-city-16-03-1505",
    "centerCityName": "دهلران",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-04",
    "countySourceId": "368",
    "countyName": "چرداول",
    "province": "ایلام",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-16-05",
    "countySourceId": "369",
    "countyName": "مهران",
    "province": "ایلام",
    "centerCityId": "ir-city-16-05-1510",
    "centerCityName": "مهران",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-06",
    "countySourceId": "370",
    "countyName": "آبدانان",
    "province": "ایلام",
    "centerCityId": "ir-city-16-06-1501",
    "centerCityName": "آبدانان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-07",
    "countySourceId": "371",
    "countyName": "ایوان",
    "province": "ایلام",
    "centerCityId": "ir-city-16-07-1498",
    "centerCityName": "ایوان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-08",
    "countySourceId": "372",
    "countyName": "ملکشاهی",
    "province": "ایلام",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-16-09",
    "countySourceId": "373",
    "countyName": "سیروان",
    "province": "ایلام",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-16-10",
    "countySourceId": "374",
    "countyName": "بدره",
    "province": "ایلام",
    "centerCityId": "ir-city-16-10-1502",
    "centerCityName": "بدره",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-16-11",
    "countySourceId": "375",
    "countyName": "هلیلان",
    "province": "ایلام",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-16-12",
    "countySourceId": "376",
    "countyName": "چوار",
    "province": "ایلام",
    "centerCityId": "ir-city-16-12-1499",
    "centerCityName": "چوار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-17-01",
    "countySourceId": "377",
    "countyName": "بویراحمد",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-17-02",
    "countySourceId": "378",
    "countyName": "کهگیلویه",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-17-03",
    "countySourceId": "379",
    "countyName": "گچساران",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-17-04",
    "countySourceId": "380",
    "countyName": "دنا",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-17-05",
    "countySourceId": "381",
    "countyName": "بهمیی",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-17-06",
    "countySourceId": "382",
    "countyName": "چرام",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": "ir-city-17-06-1513",
    "centerCityName": "چرام",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-17-07",
    "countySourceId": "383",
    "countyName": "باشت",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": "ir-city-17-07-2130",
    "centerCityName": "باشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-17-08",
    "countySourceId": "384",
    "countyName": "لنده",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": "ir-city-17-08-2129",
    "centerCityName": "لنده",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-17-09",
    "countySourceId": "385",
    "countyName": "مارگون",
    "province": "کهگیلویه و بویراحمد",
    "centerCityId": "ir-city-17-09-2477",
    "centerCityName": "مارگون",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-18-01",
    "countySourceId": "386",
    "countyName": "بوشهر",
    "province": "بوشهر",
    "centerCityId": "ir-city-18-01-1517",
    "centerCityName": "بوشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-18-02",
    "countySourceId": "387",
    "countyName": "تنگستان",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-03",
    "countySourceId": "388",
    "countyName": "دشتستان",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-04",
    "countySourceId": "389",
    "countyName": "دشتی",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-05",
    "countySourceId": "390",
    "countyName": "دیر",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-06",
    "countySourceId": "391",
    "countyName": "کنگان",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-07",
    "countySourceId": "392",
    "countyName": "گناوه",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-08",
    "countySourceId": "393",
    "countyName": "دیلم",
    "province": "بوشهر",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-18-09",
    "countySourceId": "394",
    "countyName": "جم",
    "province": "بوشهر",
    "centerCityId": "ir-city-18-09-2259",
    "centerCityName": "جم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-18-10",
    "countySourceId": "395",
    "countyName": "عسلویه",
    "province": "بوشهر",
    "centerCityId": "ir-city-18-10-2621",
    "centerCityName": "عسلویه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-19-01",
    "countySourceId": "396",
    "countyName": "ابهر",
    "province": "زنجان",
    "centerCityId": "ir-city-19-01-1528",
    "centerCityName": "ابهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-19-03",
    "countySourceId": "397",
    "countyName": "خدابنده",
    "province": "زنجان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-19-04",
    "countySourceId": "398",
    "countyName": "زنجان",
    "province": "زنجان",
    "centerCityId": "ir-city-19-04-1534",
    "centerCityName": "زنجان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-19-06",
    "countySourceId": "399",
    "countyName": "ایجرود",
    "province": "زنجان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-19-07",
    "countySourceId": "400",
    "countyName": "خرمدره",
    "province": "زنجان",
    "centerCityId": "ir-city-19-07-1529",
    "centerCityName": "خرمدره",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-19-08",
    "countySourceId": "401",
    "countyName": "طارم",
    "province": "زنجان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-19-09",
    "countySourceId": "402",
    "countyName": "ماهنشان",
    "province": "زنجان",
    "centerCityId": "ir-city-19-09-2207",
    "centerCityName": "ماه نشان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-19-10",
    "countySourceId": "403",
    "countyName": "سلطانیه",
    "province": "زنجان",
    "centerCityId": "ir-city-19-10-1527",
    "centerCityName": "سلطانیه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-01",
    "countySourceId": "404",
    "countyName": "دامغان",
    "province": "سمنان",
    "centerCityId": "ir-city-20-01-1540",
    "centerCityName": "دامغان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-02",
    "countySourceId": "405",
    "countyName": "سمنان",
    "province": "سمنان",
    "centerCityId": "ir-city-20-02-1542",
    "centerCityName": "سمنان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-03",
    "countySourceId": "406",
    "countyName": "شاهرود",
    "province": "سمنان",
    "centerCityId": "ir-city-20-03-1547",
    "centerCityName": "شاهرود",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-04",
    "countySourceId": "407",
    "countyName": "گرمسار",
    "province": "سمنان",
    "centerCityId": "ir-city-20-04-1550",
    "centerCityName": "گرمسار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-05",
    "countySourceId": "408",
    "countyName": "مهدی شهر",
    "province": "سمنان",
    "centerCityId": "ir-city-20-05-1544",
    "centerCityName": "مهدی شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-06",
    "countySourceId": "409",
    "countyName": "آرادان",
    "province": "سمنان",
    "centerCityId": "ir-city-20-06-1549",
    "centerCityName": "آرادان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-07",
    "countySourceId": "410",
    "countyName": "میامی",
    "province": "سمنان",
    "centerCityId": "ir-city-20-07-2162",
    "centerCityName": "میامی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-20-08",
    "countySourceId": "411",
    "countyName": "سرخه",
    "province": "سمنان",
    "centerCityId": "ir-city-20-08-1541",
    "centerCityName": "سرخه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-01",
    "countySourceId": "412",
    "countyName": "اردکان",
    "province": "یزد",
    "centerCityId": "ir-city-21-01-1551",
    "centerCityName": "اردکان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-02",
    "countySourceId": "413",
    "countyName": "بافق",
    "province": "یزد",
    "centerCityId": "ir-city-21-02-1554",
    "centerCityName": "بافق",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-03",
    "countySourceId": "414",
    "countyName": "تفت",
    "province": "یزد",
    "centerCityId": "ir-city-21-03-1555",
    "centerCityName": "تفت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-04",
    "countySourceId": "415",
    "countyName": "مهریز",
    "province": "یزد",
    "centerCityId": "ir-city-21-04-1558",
    "centerCityName": "مهریز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-05",
    "countySourceId": "416",
    "countyName": "یزد",
    "province": "یزد",
    "centerCityId": "ir-city-21-05-1562",
    "centerCityName": "یزد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-06",
    "countySourceId": "417",
    "countyName": "میبد",
    "province": "یزد",
    "centerCityId": "ir-city-21-06-1552",
    "centerCityName": "میبد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-07",
    "countySourceId": "418",
    "countyName": "ابرکوه",
    "province": "یزد",
    "centerCityId": "ir-city-21-07-1293",
    "centerCityName": "ابرکوه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-08",
    "countySourceId": "419",
    "countyName": "اشکذر",
    "province": "یزد",
    "centerCityId": "ir-city-21-08-1560",
    "centerCityName": "اشکذر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-09",
    "countySourceId": "420",
    "countyName": "خاتم",
    "province": "یزد",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-21-11",
    "countySourceId": "421",
    "countyName": "بهاباد",
    "province": "یزد",
    "centerCityId": "ir-city-21-11-1553",
    "centerCityName": "بهاباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-12",
    "countySourceId": "422",
    "countyName": "مروست",
    "province": "یزد",
    "centerCityId": "ir-city-21-12-1557",
    "centerCityName": "مروست",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-21-13",
    "countySourceId": "423",
    "countyName": "زارچ",
    "province": "یزد",
    "centerCityId": "ir-city-21-13-1561",
    "centerCityName": "زارچ",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-01",
    "countySourceId": "424",
    "countyName": "ابوموسی",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-01-1563",
    "centerCityName": "ابوموسی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-02",
    "countySourceId": "425",
    "countyName": "بندر عباس",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-02-1567",
    "centerCityName": "بندر عباس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-03",
    "countySourceId": "426",
    "countyName": "بندر لنگه",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-03-1571",
    "centerCityName": "بندر لنگه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-04",
    "countySourceId": "427",
    "countyName": "قشم",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-04-1573",
    "centerCityName": "قشم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-05",
    "countySourceId": "428",
    "countyName": "میناب",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-05-1575",
    "centerCityName": "میناب",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-06",
    "countySourceId": "429",
    "countyName": "جاسک",
    "province": "هرمزگان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-22-07",
    "countySourceId": "430",
    "countyName": "رودان",
    "province": "هرمزگان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-22-08",
    "countySourceId": "431",
    "countyName": "حاجی آباد",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-08-1566",
    "centerCityName": "حاجی آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-09",
    "countySourceId": "432",
    "countyName": "بستک",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-09-1568",
    "centerCityName": "بستک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-10",
    "countySourceId": "433",
    "countyName": "خمیر",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-10-1564",
    "centerCityName": "خمیر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-11",
    "countySourceId": "434",
    "countyName": "پارسیان",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-11-1569",
    "centerCityName": "پارسیان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-12",
    "countySourceId": "435",
    "countyName": "سیریک",
    "province": "هرمزگان",
    "centerCityId": "ir-city-22-12-2267",
    "centerCityName": "سیریک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-22-13",
    "countySourceId": "436",
    "countyName": "بشاگرد",
    "province": "هرمزگان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-23-01",
    "countySourceId": "437",
    "countyName": "تهران",
    "province": "تهران",
    "centerCityId": "ir-city-23-01-1576",
    "centerCityName": "تهران",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-02",
    "countySourceId": "438",
    "countyName": "دماوند",
    "province": "تهران",
    "centerCityId": "ir-city-23-02-1578",
    "centerCityName": "دماوند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-03",
    "countySourceId": "439",
    "countyName": "ری",
    "province": "تهران",
    "centerCityId": "ir-city-23-03-2115",
    "centerCityName": "ری",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-04",
    "countySourceId": "440",
    "countyName": "شمیرانات",
    "province": "تهران",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-23-06",
    "countySourceId": "441",
    "countyName": "ورامین",
    "province": "تهران",
    "centerCityId": "ir-city-23-06-1594",
    "centerCityName": "ورامین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-09",
    "countySourceId": "442",
    "countyName": "شهریار",
    "province": "تهران",
    "centerCityId": "ir-city-23-09-1588",
    "centerCityName": "شهریار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-10",
    "countySourceId": "443",
    "countyName": "اسلامشهر",
    "province": "تهران",
    "centerCityId": "ir-city-23-10-1581",
    "centerCityName": "اسلامشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-12",
    "countySourceId": "444",
    "countyName": "رباط‌کریم",
    "province": "تهران",
    "centerCityId": "ir-city-23-12-1585",
    "centerCityName": "رباط‌کریم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-13",
    "countySourceId": "445",
    "countyName": "پاکدشت",
    "province": "تهران",
    "centerCityId": "ir-city-23-13-2120",
    "centerCityName": "پاکدشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-14",
    "countySourceId": "446",
    "countyName": "فیروزکوه",
    "province": "تهران",
    "centerCityId": "ir-city-23-14-1577",
    "centerCityName": "فیروزکوه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-16",
    "countySourceId": "447",
    "countyName": "قدس",
    "province": "تهران",
    "centerCityId": "ir-city-23-16-2116",
    "centerCityName": "قدس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-17",
    "countySourceId": "448",
    "countyName": "ملارد",
    "province": "تهران",
    "centerCityId": "ir-city-23-17-2217",
    "centerCityName": "ملارد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-18",
    "countySourceId": "449",
    "countyName": "پیشوا",
    "province": "تهران",
    "centerCityId": "ir-city-23-18-1592",
    "centerCityName": "پیشوا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-19",
    "countySourceId": "450",
    "countyName": "بهارستان",
    "province": "تهران",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-23-20",
    "countySourceId": "451",
    "countyName": "پردیس",
    "province": "تهران",
    "centerCityId": "ir-city-23-20-2628",
    "centerCityName": "پردیس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-23-21",
    "countySourceId": "452",
    "countyName": "قرچک",
    "province": "تهران",
    "centerCityId": "ir-city-23-21-1593",
    "centerCityName": "قرچک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-01",
    "countySourceId": "453",
    "countyName": "اردبیل",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-01-1195",
    "centerCityName": "اردبیل",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-02",
    "countySourceId": "454",
    "countyName": "بیله سوار",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-02-1230",
    "centerCityName": "بیله سوار",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-03",
    "countySourceId": "455",
    "countyName": "خلخال",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-03-1219",
    "centerCityName": "خلخال",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-04",
    "countySourceId": "456",
    "countyName": "مشگین شهر",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-04-1229",
    "centerCityName": "مشگین شهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-05",
    "countySourceId": "457",
    "countyName": "گرمی",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-05-1232",
    "centerCityName": "گرمی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-06",
    "countySourceId": "458",
    "countyName": "پارس آباد",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-06-1231",
    "centerCityName": "پارس آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-07",
    "countySourceId": "459",
    "countyName": "کوثر",
    "province": "اردبیل",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-24-08",
    "countySourceId": "460",
    "countyName": "نمین",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-08-1197",
    "centerCityName": "نمین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-09",
    "countySourceId": "461",
    "countyName": "نیر",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-09-1198",
    "centerCityName": "نیر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-10",
    "countySourceId": "462",
    "countyName": "سرعین",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-10-1196",
    "centerCityName": "سرعین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-11",
    "countySourceId": "463",
    "countyName": "اصلاندوز",
    "province": "اردبیل",
    "centerCityId": "ir-city-24-11-2166",
    "centerCityName": "اصلاندوز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-24-12",
    "countySourceId": "464",
    "countyName": "انگوت",
    "province": "اردبیل",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-25-01",
    "countySourceId": "465",
    "countyName": "قم",
    "province": "قم",
    "centerCityId": "ir-city-25-01-1114",
    "centerCityName": "قم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-25-02",
    "countySourceId": "466",
    "countyName": "جعفرآباد",
    "province": "قم",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-25-03",
    "countySourceId": "467",
    "countyName": "کهک",
    "province": "قم",
    "centerCityId": "ir-city-25-03-2275",
    "centerCityName": "کهک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-26-01",
    "countySourceId": "468",
    "countyName": "بویین زهرا",
    "province": "قزوین",
    "centerCityId": "ir-city-26-01-1537",
    "centerCityName": "بویین زهرا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-26-02",
    "countySourceId": "469",
    "countyName": "تاکستان",
    "province": "قزوین",
    "centerCityId": "ir-city-26-02-1532",
    "centerCityName": "تاکستان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-26-03",
    "countySourceId": "470",
    "countyName": "قزوین",
    "province": "قزوین",
    "centerCityId": "ir-city-26-03-1595",
    "centerCityName": "قزوین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-26-04",
    "countySourceId": "471",
    "countyName": "آبیک",
    "province": "قزوین",
    "centerCityId": "ir-city-26-04-1535",
    "centerCityName": "آبیک",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-26-05",
    "countySourceId": "472",
    "countyName": "البرز",
    "province": "قزوین",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-26-06",
    "countySourceId": "473",
    "countyName": "آوج",
    "province": "قزوین",
    "centerCityId": "ir-city-26-06-1536",
    "centerCityName": "آوج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-01",
    "countySourceId": "474",
    "countyName": "بندرگز",
    "province": "گلستان",
    "centerCityId": "ir-city-27-01-1178",
    "centerCityName": "بندرگز",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-02",
    "countySourceId": "475",
    "countyName": "ترکمن",
    "province": "گلستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-27-03",
    "countySourceId": "476",
    "countyName": "علی آباد کتول",
    "province": "گلستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-27-04",
    "countySourceId": "477",
    "countyName": "کردکوی",
    "province": "گلستان",
    "centerCityId": "ir-city-27-04-1179",
    "centerCityName": "کردکوی",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-05",
    "countySourceId": "478",
    "countyName": "گرگان",
    "province": "گلستان",
    "centerCityId": "ir-city-27-05-1181",
    "centerCityName": "گرگان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-06",
    "countySourceId": "479",
    "countyName": "گنبدکاووس",
    "province": "گلستان",
    "centerCityId": "ir-city-27-06-1186",
    "centerCityName": "گنبدکاووس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-07",
    "countySourceId": "480",
    "countyName": "مینودشت",
    "province": "گلستان",
    "centerCityId": "ir-city-27-07-1188",
    "centerCityName": "مینودشت",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-08",
    "countySourceId": "481",
    "countyName": "آق قلا",
    "province": "گلستان",
    "centerCityId": "ir-city-27-08-1180",
    "centerCityName": "آق قلا",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-09",
    "countySourceId": "482",
    "countyName": "کلاله",
    "province": "گلستان",
    "centerCityId": "ir-city-27-09-1185",
    "centerCityName": "کلاله",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-10",
    "countySourceId": "483",
    "countyName": "آزادشهر",
    "province": "گلستان",
    "centerCityId": "ir-city-27-10-1182",
    "centerCityName": "آزادشهر",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-11",
    "countySourceId": "484",
    "countyName": "رامیان",
    "province": "گلستان",
    "centerCityId": "ir-city-27-11-1184",
    "centerCityName": "رامیان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-27-12",
    "countySourceId": "485",
    "countyName": "مراوه تپه",
    "province": "گلستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-27-13",
    "countySourceId": "486",
    "countyName": "گمیشان",
    "province": "گلستان",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-27-14",
    "countySourceId": "487",
    "countyName": "گالیکش",
    "province": "گلستان",
    "centerCityId": "ir-city-27-14-1187",
    "centerCityName": "گالیکش",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-01",
    "countySourceId": "488",
    "countyName": "اسفراین",
    "province": "خراسان شمالی",
    "centerCityId": "ir-city-28-01-1349",
    "centerCityName": "اسفراین",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-02",
    "countySourceId": "489",
    "countyName": "بجنورد",
    "province": "خراسان شمالی",
    "centerCityId": "ir-city-28-02-1353",
    "centerCityName": "بجنورد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-03",
    "countySourceId": "490",
    "countyName": "جاجرم",
    "province": "خراسان شمالی",
    "centerCityId": "ir-city-28-03-1350",
    "centerCityName": "جاجرم",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-04",
    "countySourceId": "491",
    "countyName": "شیروان",
    "province": "خراسان شمالی",
    "centerCityId": "ir-city-28-04-1368",
    "centerCityName": "شیروان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-05",
    "countySourceId": "492",
    "countyName": "فاروج",
    "province": "خراسان شمالی",
    "centerCityId": "ir-city-28-05-1377",
    "centerCityName": "فاروج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-06",
    "countySourceId": "493",
    "countyName": "سملقان",
    "province": "خراسان شمالی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-28-07",
    "countySourceId": "494",
    "countyName": "گرمه",
    "province": "خراسان شمالی",
    "centerCityId": "ir-city-28-07-2054",
    "centerCityName": "گرمه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-28-08",
    "countySourceId": "495",
    "countyName": "راز و جرگلان",
    "province": "خراسان شمالی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-28-09",
    "countySourceId": "496",
    "countyName": "بام و صفی آباد",
    "province": "خراسان شمالی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-28-10",
    "countySourceId": "497",
    "countyName": "مانه",
    "province": "خراسان شمالی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-29-01",
    "countySourceId": "498",
    "countyName": "بیرجند",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-01-1355",
    "centerCityName": "بیرجند",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-02",
    "countySourceId": "499",
    "countyName": "درمیان",
    "province": "خراسان جنوبی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-29-03",
    "countySourceId": "500",
    "countyName": "سربیشه",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-03-1354",
    "centerCityName": "سربیشه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-04",
    "countySourceId": "501",
    "countyName": "قاینات",
    "province": "خراسان جنوبی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-29-05",
    "countySourceId": "502",
    "countyName": "نهبندان",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-05-1356",
    "centerCityName": "نهبندان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-06",
    "countySourceId": "503",
    "countyName": "سرایان",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-06-1371",
    "centerCityName": "سرایان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-07",
    "countySourceId": "504",
    "countyName": "فردوس",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-07-1373",
    "centerCityName": "فردوس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-08",
    "countySourceId": "505",
    "countyName": "بشرویه",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-08-1370",
    "centerCityName": "بشرویه",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-09",
    "countySourceId": "506",
    "countyName": "زیرکوه",
    "province": "خراسان جنوبی",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-29-10",
    "countySourceId": "507",
    "countyName": "خوسف",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-10-2242",
    "centerCityName": "خوسف",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-11",
    "countySourceId": "508",
    "countyName": "طبس",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-11-1369",
    "centerCityName": "طبس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-29-12",
    "countySourceId": "509",
    "countyName": "عشق آباد",
    "province": "خراسان جنوبی",
    "centerCityId": "ir-city-29-12-2345",
    "centerCityName": "عشق آباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-30-01",
    "countySourceId": "510",
    "countyName": "کرج",
    "province": "البرز",
    "centerCityId": "ir-city-30-01-1590",
    "centerCityName": "کرج",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-30-02",
    "countySourceId": "511",
    "countyName": "ساوجبلاغ",
    "province": "البرز",
    "centerCityId": null,
    "centerCityName": null,
    "status": "needs_official_center_resolution"
  },
  {
    "id": "ir-county-30-03",
    "countySourceId": "512",
    "countyName": "نظرآباد",
    "province": "البرز",
    "centerCityId": "ir-city-30-03-1586",
    "centerCityName": "نظرآباد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-30-04",
    "countySourceId": "513",
    "countyName": "طالقان",
    "province": "البرز",
    "centerCityId": "ir-city-30-04-2169",
    "centerCityName": "طالقان",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-30-05",
    "countySourceId": "514",
    "countyName": "اشتهارد",
    "province": "البرز",
    "centerCityId": "ir-city-30-05-1584",
    "centerCityName": "اشتهارد",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-30-06",
    "countySourceId": "515",
    "countyName": "فردیس",
    "province": "البرز",
    "centerCityId": "ir-city-30-06-2282",
    "centerCityName": "فردیس",
    "status": "matched_existing_city"
  },
  {
    "id": "ir-county-30-07",
    "countySourceId": "516",
    "countyName": "چهارباغ",
    "province": "البرز",
    "centerCityId": "ir-city-30-07-2631",
    "centerCityName": "چهارباغ",
    "status": "matched_existing_city"
  }
];
