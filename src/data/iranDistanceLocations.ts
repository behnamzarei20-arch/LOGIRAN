/**
 * LOGIRAN offline distance location catalogue — candidate dataset.
 * Administrative records: Hameds/IranCountryDivisions, Iran Statistics Center source year 1404 (MIT).
 * City coordinates: arnpacc/iran-city-coordinates (MIT); unmatched records intentionally remain null.
 * This is not a road-distance matrix. Never derive a road distance from null coordinates.
 * See docs/data/iran-distance-location-audit.md before production use.
 */
export type IranDistanceLocation = { id:string; sourceId:string; name:string; province:string; county:string; latitude:number|null; longitude:number|null; coordinateSource:"arnpacc/iran-city-coordinates"|"unmatched" };
export const iranDistanceLocations: IranDistanceLocation[] = [
  {
    "id": "ir-city-4487",
    "sourceId": "4487",
    "name": "اراک",
    "province": "مرکزی",
    "county": "اراک",
    "latitude": 34.0863,
    "longitude": 49.6894,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4488",
    "sourceId": "4488",
    "name": "داودآباد",
    "province": "مرکزی",
    "county": "اراک",
    "latitude": 34.2922,
    "longitude": 49.8553,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4489",
    "sourceId": "4489",
    "name": "ساروق",
    "province": "مرکزی",
    "county": "اراک",
    "latitude": 34.4082,
    "longitude": 49.5082,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4490",
    "sourceId": "4490",
    "name": "کارچان",
    "province": "مرکزی",
    "county": "اراک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4491",
    "sourceId": "4491",
    "name": "آشتیان",
    "province": "مرکزی",
    "county": "آشتیان",
    "latitude": 34.5217,
    "longitude": 50.0019,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4492",
    "sourceId": "4492",
    "name": "تفرش",
    "province": "مرکزی",
    "county": "تفرش",
    "latitude": 34.6927,
    "longitude": 50.0147,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4493",
    "sourceId": "4493",
    "name": "خمین",
    "province": "مرکزی",
    "county": "خمین",
    "latitude": 33.6447,
    "longitude": 50.0801,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4494",
    "sourceId": "4494",
    "name": "قورچی باشی",
    "province": "مرکزی",
    "county": "خمین",
    "latitude": 33.6749,
    "longitude": 49.8761,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4495",
    "sourceId": "4495",
    "name": "دلیجان",
    "province": "مرکزی",
    "county": "دلیجان",
    "latitude": 33.988,
    "longitude": 50.6863,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4496",
    "sourceId": "4496",
    "name": "نراق",
    "province": "مرکزی",
    "county": "دلیجان",
    "latitude": 34.0096,
    "longitude": 50.8402,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4497",
    "sourceId": "4497",
    "name": "ساوه",
    "province": "مرکزی",
    "county": "ساوه",
    "latitude": 35.0196,
    "longitude": 50.3652,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4498",
    "sourceId": "4498",
    "name": "آوه",
    "province": "مرکزی",
    "county": "ساوه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4499",
    "sourceId": "4499",
    "name": "غرق آباد",
    "province": "مرکزی",
    "county": "ساوه",
    "latitude": 35.1092,
    "longitude": 49.8312,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4500",
    "sourceId": "4500",
    "name": "نوبران",
    "province": "مرکزی",
    "county": "ساوه",
    "latitude": 35.1307,
    "longitude": 49.709,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4501",
    "sourceId": "4501",
    "name": "آستانه",
    "province": "مرکزی",
    "county": "شازند",
    "latitude": 33.8856,
    "longitude": 49.3522,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4502",
    "sourceId": "4502",
    "name": "شازند",
    "province": "مرکزی",
    "county": "شازند",
    "latitude": 33.9293,
    "longitude": 49.407,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4503",
    "sourceId": "4503",
    "name": "هندودر",
    "province": "مرکزی",
    "county": "شازند",
    "latitude": 33.7804,
    "longitude": 49.2308,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4504",
    "sourceId": "4504",
    "name": "توره",
    "province": "مرکزی",
    "county": "شازند",
    "latitude": 34.0445,
    "longitude": 49.2887,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4505",
    "sourceId": "4505",
    "name": "شهباز",
    "province": "مرکزی",
    "county": "شازند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4506",
    "sourceId": "4506",
    "name": "مهاجران",
    "province": "مرکزی",
    "county": "شازند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4507",
    "sourceId": "4507",
    "name": "محلات",
    "province": "مرکزی",
    "county": "محلات",
    "latitude": 33.9061,
    "longitude": 50.4526,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4508",
    "sourceId": "4508",
    "name": "نیمور",
    "province": "مرکزی",
    "county": "محلات",
    "latitude": 33.8393,
    "longitude": 50.4638,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4509",
    "sourceId": "4509",
    "name": "رازقان",
    "province": "مرکزی",
    "county": "زرندیه",
    "latitude": 35.3313,
    "longitude": 49.9556,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4510",
    "sourceId": "4510",
    "name": "مامونیه",
    "province": "مرکزی",
    "county": "زرندیه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4511",
    "sourceId": "4511",
    "name": "خشکرود",
    "province": "مرکزی",
    "county": "زرندیه",
    "latitude": 35.3995,
    "longitude": 50.3346,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4512",
    "sourceId": "4512",
    "name": "پرندک",
    "province": "مرکزی",
    "county": "زرندیه",
    "latitude": 35.3617,
    "longitude": 50.6796,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4513",
    "sourceId": "4513",
    "name": "زاویه",
    "province": "مرکزی",
    "county": "زرندیه",
    "latitude": 35.383,
    "longitude": 50.5644,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4514",
    "sourceId": "4514",
    "name": "کمیجان",
    "province": "مرکزی",
    "county": "کمیجان",
    "latitude": 34.7208,
    "longitude": 49.322,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4515",
    "sourceId": "4515",
    "name": "میلاجرد",
    "province": "مرکزی",
    "county": "کمیجان",
    "latitude": 34.6212,
    "longitude": 49.2048,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4516",
    "sourceId": "4516",
    "name": "جاورسیان",
    "province": "مرکزی",
    "county": "خنداب",
    "latitude": 34.2576,
    "longitude": 49.326,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4517",
    "sourceId": "4517",
    "name": "خنداب",
    "province": "مرکزی",
    "county": "خنداب",
    "latitude": 34.3933,
    "longitude": 49.184,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4518",
    "sourceId": "4518",
    "name": "فرمهین",
    "province": "مرکزی",
    "county": "فراهان",
    "latitude": 34.5044,
    "longitude": 49.6842,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4519",
    "sourceId": "4519",
    "name": "خنجین",
    "province": "مرکزی",
    "county": "فراهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4520",
    "sourceId": "4520",
    "name": "تلخاب",
    "province": "مرکزی",
    "county": "فراهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4521",
    "sourceId": "4521",
    "name": "آستارا",
    "province": "گیلان",
    "county": "آستارا",
    "latitude": 38.4193,
    "longitude": 48.8715,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4522",
    "sourceId": "4522",
    "name": "لوندویل",
    "province": "گیلان",
    "county": "آستارا",
    "latitude": 38.3083,
    "longitude": 48.8675,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4523",
    "sourceId": "4523",
    "name": "کیاشهر",
    "province": "گیلان",
    "county": "آستانه اشرفیه",
    "latitude": 37.4189,
    "longitude": 49.9488,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4524",
    "sourceId": "4524",
    "name": "آستانه اشرفیه",
    "province": "گیلان",
    "county": "آستانه اشرفیه",
    "latitude": 37.2607,
    "longitude": 49.9457,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4525",
    "sourceId": "4525",
    "name": "بندرانزلی",
    "province": "گیلان",
    "county": "بندرانزلی",
    "latitude": 37.4592,
    "longitude": 49.5232,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4526",
    "sourceId": "4526",
    "name": "هشتپر (تالش)",
    "province": "گیلان",
    "county": "طوالش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4527",
    "sourceId": "4527",
    "name": "لیسار",
    "province": "گیلان",
    "county": "طوالش",
    "latitude": 37.959,
    "longitude": 48.9082,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4528",
    "sourceId": "4528",
    "name": "اسالم",
    "province": "گیلان",
    "county": "طوالش",
    "latitude": 37.7206,
    "longitude": 48.9584,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4529",
    "sourceId": "4529",
    "name": "حویق",
    "province": "گیلان",
    "county": "طوالش",
    "latitude": 38.1479,
    "longitude": 48.8946,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4530",
    "sourceId": "4530",
    "name": "چوبر",
    "province": "گیلان",
    "county": "طوالش",
    "latitude": 38.1795,
    "longitude": 48.892,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4531",
    "sourceId": "4531",
    "name": "سنگر",
    "province": "گیلان",
    "county": "رشت",
    "latitude": 37.1798,
    "longitude": 49.6948,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4532",
    "sourceId": "4532",
    "name": "کوچصفهان",
    "province": "گیلان",
    "county": "رشت",
    "latitude": 37.2787,
    "longitude": 49.7721,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4533",
    "sourceId": "4533",
    "name": "لولمان",
    "province": "گیلان",
    "county": "رشت",
    "latitude": 37.2552,
    "longitude": 49.815,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4534",
    "sourceId": "4534",
    "name": "لشت نشاء",
    "province": "گیلان",
    "county": "رشت",
    "latitude": 37.3602,
    "longitude": 49.8623,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4535",
    "sourceId": "4535",
    "name": "پیربازار",
    "province": "گیلان",
    "county": "رشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4536",
    "sourceId": "4536",
    "name": "رشت",
    "province": "گیلان",
    "county": "رشت",
    "latitude": 37.2698,
    "longitude": 49.5895,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4537",
    "sourceId": "4537",
    "name": "خشکبیجار",
    "province": "گیلان",
    "county": "رشت",
    "latitude": 37.3742,
    "longitude": 49.7582,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4538",
    "sourceId": "4538",
    "name": "توتکابن",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.8928,
    "longitude": 49.5277,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4539",
    "sourceId": "4539",
    "name": "جیرنده",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.7021,
    "longitude": 49.7957,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4540",
    "sourceId": "4540",
    "name": "رودبار",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.8219,
    "longitude": 49.4268,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4541",
    "sourceId": "4541",
    "name": "منجیل",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.7448,
    "longitude": 49.4,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4542",
    "sourceId": "4542",
    "name": "رستم آباد",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.8974,
    "longitude": 49.4916,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4543",
    "sourceId": "4543",
    "name": "بره سر",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.7791,
    "longitude": 49.752,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4544",
    "sourceId": "4544",
    "name": "لوشان",
    "province": "گیلان",
    "county": "رودبار",
    "latitude": 36.6279,
    "longitude": 49.5162,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4545",
    "sourceId": "4545",
    "name": "رحیم آباد",
    "province": "گیلان",
    "county": "رودسر",
    "latitude": 37.148,
    "longitude": 50.0266,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4546",
    "sourceId": "4546",
    "name": "رودسر",
    "province": "گیلان",
    "county": "رودسر",
    "latitude": 37.1382,
    "longitude": 50.2928,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4547",
    "sourceId": "4547",
    "name": "چابکسر",
    "province": "گیلان",
    "county": "رودسر",
    "latitude": 36.9743,
    "longitude": 50.5708,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4548",
    "sourceId": "4548",
    "name": "کلاچای",
    "province": "گیلان",
    "county": "رودسر",
    "latitude": 37.0769,
    "longitude": 50.3972,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4549",
    "sourceId": "4549",
    "name": "واجارگاه",
    "province": "گیلان",
    "county": "رودسر",
    "latitude": 37.0383,
    "longitude": 50.4059,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4550",
    "sourceId": "4550",
    "name": "مرجقل",
    "province": "گیلان",
    "county": "صومعه سرا",
    "latitude": 37.2761,
    "longitude": 49.3764,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4551",
    "sourceId": "4551",
    "name": "صومعه سرا",
    "province": "گیلان",
    "county": "صومعه سرا",
    "latitude": 37.3017,
    "longitude": 49.3147,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4552",
    "sourceId": "4552",
    "name": "گوراب زرمیخ",
    "province": "گیلان",
    "county": "صومعه سرا",
    "latitude": 37.3021,
    "longitude": 49.2209,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4553",
    "sourceId": "4553",
    "name": "طاهرگوراب",
    "province": "گیلان",
    "county": "صومعه سرا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4554",
    "sourceId": "4554",
    "name": "ضیابر",
    "province": "گیلان",
    "county": "صومعه سرا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4555",
    "sourceId": "4555",
    "name": "فومن",
    "province": "گیلان",
    "county": "فومن",
    "latitude": 37.2273,
    "longitude": 49.3142,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4556",
    "sourceId": "4556",
    "name": "ماسوله",
    "province": "گیلان",
    "county": "فومن",
    "latitude": 37.1551,
    "longitude": 48.99,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4557",
    "sourceId": "4557",
    "name": "ماکلوان",
    "province": "گیلان",
    "county": "فومن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4558",
    "sourceId": "4558",
    "name": "لنگرود",
    "province": "گیلان",
    "county": "لنگرود",
    "latitude": 37.1956,
    "longitude": 50.153,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4559",
    "sourceId": "4559",
    "name": "چاف و چمخاله",
    "province": "گیلان",
    "county": "لنگرود",
    "latitude": 37.2112,
    "longitude": 50.2112,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4560",
    "sourceId": "4560",
    "name": "اطاقور",
    "province": "گیلان",
    "county": "لنگرود",
    "latitude": 37.11,
    "longitude": 50.1145,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4561",
    "sourceId": "4561",
    "name": "کومله",
    "province": "گیلان",
    "county": "لنگرود",
    "latitude": 37.1524,
    "longitude": 50.1741,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4562",
    "sourceId": "4562",
    "name": "شلمان",
    "province": "گیلان",
    "county": "لنگرود",
    "latitude": 37.1559,
    "longitude": 50.2162,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4563",
    "sourceId": "4563",
    "name": "لاهیجان",
    "province": "گیلان",
    "county": "لاهیجان",
    "latitude": 37.2061,
    "longitude": 50.0029,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4564",
    "sourceId": "4564",
    "name": "رودبنه",
    "province": "گیلان",
    "county": "لاهیجان",
    "latitude": 37.2549,
    "longitude": 50.0039,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4565",
    "sourceId": "4565",
    "name": "احمد سرگوراب",
    "province": "گیلان",
    "county": "شفت",
    "latitude": 37.1352,
    "longitude": 49.3729,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4566",
    "sourceId": "4566",
    "name": "شفت",
    "province": "گیلان",
    "county": "شفت",
    "latitude": 37.1704,
    "longitude": 49.4028,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4567",
    "sourceId": "4567",
    "name": "رانکوه",
    "province": "گیلان",
    "county": "املش",
    "latitude": 37.0509,
    "longitude": 50.2358,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4568",
    "sourceId": "4568",
    "name": "املش",
    "province": "گیلان",
    "county": "املش",
    "latitude": 37.0962,
    "longitude": 50.1844,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4569",
    "sourceId": "4569",
    "name": "پره سر",
    "province": "گیلان",
    "county": "رضوانشهر",
    "latitude": 37.6027,
    "longitude": 49.0657,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4570",
    "sourceId": "4570",
    "name": "رضوانشهر",
    "province": "گیلان",
    "county": "رضوانشهر",
    "latitude": 37.5479,
    "longitude": 49.1396,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4571",
    "sourceId": "4571",
    "name": "دیلمان",
    "province": "گیلان",
    "county": "سیاهکل",
    "latitude": 36.8885,
    "longitude": 49.9067,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4572",
    "sourceId": "4572",
    "name": "سیاهکل",
    "province": "گیلان",
    "county": "سیاهکل",
    "latitude": 37.1522,
    "longitude": 49.8716,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4573",
    "sourceId": "4573",
    "name": "بازار جمعه",
    "province": "گیلان",
    "county": "ماسال",
    "latitude": 37.3612,
    "longitude": 49.1312,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4574",
    "sourceId": "4574",
    "name": "ماسال",
    "province": "گیلان",
    "county": "ماسال",
    "latitude": 37.3641,
    "longitude": 49.1329,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4575",
    "sourceId": "4575",
    "name": "خمام",
    "province": "گیلان",
    "county": "خمام",
    "latitude": 37.3905,
    "longitude": 49.6607,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4576",
    "sourceId": "4576",
    "name": "چوکام",
    "province": "گیلان",
    "county": "خمام",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4577",
    "sourceId": "4577",
    "name": "رینه",
    "province": "مازندران",
    "county": "آمل",
    "latitude": 35.882,
    "longitude": 52.1697,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4578",
    "sourceId": "4578",
    "name": "گزنک",
    "province": "مازندران",
    "county": "آمل",
    "latitude": 35.9038,
    "longitude": 52.2247,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4579",
    "sourceId": "4579",
    "name": "آمل",
    "province": "مازندران",
    "county": "آمل",
    "latitude": 36.4709,
    "longitude": 52.3571,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4580",
    "sourceId": "4580",
    "name": "دابودشت",
    "province": "مازندران",
    "county": "آمل",
    "latitude": 36.4793,
    "longitude": 52.4497,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4581",
    "sourceId": "4581",
    "name": "امامزاده عبدالله",
    "province": "مازندران",
    "county": "آمل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4582",
    "sourceId": "4582",
    "name": "بابکان",
    "province": "مازندران",
    "county": "آمل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4583",
    "sourceId": "4583",
    "name": "خوش رودپی",
    "province": "مازندران",
    "county": "بابل",
    "latitude": 36.3602,
    "longitude": 52.5636,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4584",
    "sourceId": "4584",
    "name": "امیرکلا",
    "province": "مازندران",
    "county": "بابل",
    "latitude": 36.6002,
    "longitude": 52.6626,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4585",
    "sourceId": "4585",
    "name": "بابل",
    "province": "مازندران",
    "county": "بابل",
    "latitude": 36.5453,
    "longitude": 52.6847,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4586",
    "sourceId": "4586",
    "name": "گلوگاه",
    "province": "مازندران",
    "county": "بابل",
    "latitude": 36.3115,
    "longitude": 52.6253,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4587",
    "sourceId": "4587",
    "name": "مرزیکلا",
    "province": "مازندران",
    "county": "بابل",
    "latitude": 36.3636,
    "longitude": 52.7341,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4588",
    "sourceId": "4588",
    "name": "زرگر",
    "province": "مازندران",
    "county": "بابل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4589",
    "sourceId": "4589",
    "name": "گتاب",
    "province": "مازندران",
    "county": "بابل",
    "latitude": 36.4317,
    "longitude": 52.6579,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4590",
    "sourceId": "4590",
    "name": "بهشهر",
    "province": "مازندران",
    "county": "بهشهر",
    "latitude": 36.6913,
    "longitude": 53.5433,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4591",
    "sourceId": "4591",
    "name": "رستمکلا",
    "province": "مازندران",
    "county": "بهشهر",
    "latitude": 36.6872,
    "longitude": 53.4124,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4592",
    "sourceId": "4592",
    "name": "خلیل شهر",
    "province": "مازندران",
    "county": "بهشهر",
    "latitude": 36.7013,
    "longitude": 53.6402,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4593",
    "sourceId": "4593",
    "name": "شیرود",
    "province": "مازندران",
    "county": "تنکابن",
    "latitude": 36.8496,
    "longitude": 50.7909,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4594",
    "sourceId": "4594",
    "name": "تنکابن",
    "province": "مازندران",
    "county": "تنکابن",
    "latitude": 36.8154,
    "longitude": 50.8787,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4595",
    "sourceId": "4595",
    "name": "نشتارود",
    "province": "مازندران",
    "county": "تنکابن",
    "latitude": 36.7486,
    "longitude": 51.0358,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4596",
    "sourceId": "4596",
    "name": "خرم آباد",
    "province": "مازندران",
    "county": "تنکابن",
    "latitude": 36.7814,
    "longitude": 50.8728,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4597",
    "sourceId": "4597",
    "name": "رامسر",
    "province": "مازندران",
    "county": "رامسر",
    "latitude": 36.9226,
    "longitude": 50.6432,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4598",
    "sourceId": "4598",
    "name": "کتالم و سادات شهر",
    "province": "مازندران",
    "county": "رامسر",
    "latitude": 36.8812,
    "longitude": 50.7112,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4599",
    "sourceId": "4599",
    "name": "دالخانی",
    "province": "مازندران",
    "county": "رامسر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4600",
    "sourceId": "4600",
    "name": "کیاسر",
    "province": "مازندران",
    "county": "ساری",
    "latitude": 36.2366,
    "longitude": 53.5413,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4601",
    "sourceId": "4601",
    "name": "فریم",
    "province": "مازندران",
    "county": "ساری",
    "latitude": 36.1758,
    "longitude": 53.2654,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4602",
    "sourceId": "4602",
    "name": "ساری",
    "province": "مازندران",
    "county": "ساری",
    "latitude": 36.5537,
    "longitude": 53.0603,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4603",
    "sourceId": "4603",
    "name": "پایین هولار",
    "province": "مازندران",
    "county": "ساری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4604",
    "sourceId": "4604",
    "name": "اکند",
    "province": "مازندران",
    "county": "ساری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4605",
    "sourceId": "4605",
    "name": "فرح آباد",
    "province": "مازندران",
    "county": "ساری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4606",
    "sourceId": "4606",
    "name": "آلاشت",
    "province": "مازندران",
    "county": "سوادکوه",
    "latitude": 36.0663,
    "longitude": 52.8366,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4607",
    "sourceId": "4607",
    "name": "پل سفید",
    "province": "مازندران",
    "county": "سوادکوه",
    "latitude": 36.117,
    "longitude": 53.0575,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4608",
    "sourceId": "4608",
    "name": "زیرآب",
    "province": "مازندران",
    "county": "سوادکوه",
    "latitude": 36.1797,
    "longitude": 52.977,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4609",
    "sourceId": "4609",
    "name": "قایم شهر",
    "province": "مازندران",
    "county": "قایم شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4610",
    "sourceId": "4610",
    "name": "ارطه",
    "province": "مازندران",
    "county": "قایم شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4611",
    "sourceId": "4611",
    "name": "بلده",
    "province": "مازندران",
    "county": "نور",
    "latitude": 36.2028,
    "longitude": 51.8089,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4612",
    "sourceId": "4612",
    "name": "چمستان",
    "province": "مازندران",
    "county": "نور",
    "latitude": 36.4774,
    "longitude": 52.1167,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4613",
    "sourceId": "4613",
    "name": "نور",
    "province": "مازندران",
    "county": "نور",
    "latitude": 36.5728,
    "longitude": 52.0074,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4614",
    "sourceId": "4614",
    "name": "رویان",
    "province": "مازندران",
    "county": "نور",
    "latitude": 36.5696,
    "longitude": 51.9623,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4615",
    "sourceId": "4615",
    "name": "ایزدشهر",
    "province": "مازندران",
    "county": "نور",
    "latitude": 36.5988,
    "longitude": 52.1352,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4616",
    "sourceId": "4616",
    "name": "پول",
    "province": "مازندران",
    "county": "نوشهر",
    "latitude": 36.3948,
    "longitude": 51.5949,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4617",
    "sourceId": "4617",
    "name": "کجور",
    "province": "مازندران",
    "county": "نوشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4618",
    "sourceId": "4618",
    "name": "نوشهر",
    "province": "مازندران",
    "county": "نوشهر",
    "latitude": 36.6508,
    "longitude": 51.5034,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4619",
    "sourceId": "4619",
    "name": "بابلسر",
    "province": "مازندران",
    "county": "بابلسر",
    "latitude": 36.7009,
    "longitude": 52.6481,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4620",
    "sourceId": "4620",
    "name": "بهنمیر",
    "province": "مازندران",
    "county": "بابلسر",
    "latitude": 36.6703,
    "longitude": 52.7621,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4621",
    "sourceId": "4621",
    "name": "هادی شهر",
    "province": "مازندران",
    "county": "بابلسر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4622",
    "sourceId": "4622",
    "name": "سرخرود",
    "province": "مازندران",
    "county": "محمودآباد",
    "latitude": 36.6713,
    "longitude": 52.4492,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4623",
    "sourceId": "4623",
    "name": "محمودآباد",
    "province": "مازندران",
    "county": "محمودآباد",
    "latitude": 36.5558,
    "longitude": 52.7162,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4624",
    "sourceId": "4624",
    "name": "نکا",
    "province": "مازندران",
    "county": "نکا",
    "latitude": 36.6512,
    "longitude": 53.2965,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4625",
    "sourceId": "4625",
    "name": "چالوس",
    "province": "مازندران",
    "county": "چالوس",
    "latitude": 36.6506,
    "longitude": 51.4224,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4626",
    "sourceId": "4626",
    "name": "هچیرود",
    "province": "مازندران",
    "county": "چالوس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4627",
    "sourceId": "4627",
    "name": "مرزن آباد",
    "province": "مازندران",
    "county": "چالوس",
    "latitude": 36.454,
    "longitude": 51.3006,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4628",
    "sourceId": "4628",
    "name": "کوهی خیل",
    "province": "مازندران",
    "county": "جویبار",
    "latitude": 36.6879,
    "longitude": 52.9118,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4629",
    "sourceId": "4629",
    "name": "جویبار",
    "province": "مازندران",
    "county": "جویبار",
    "latitude": 36.64,
    "longitude": 52.91,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4630",
    "sourceId": "4630",
    "name": "لاریم",
    "province": "مازندران",
    "county": "جویبار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4631",
    "sourceId": "4631",
    "name": "گلوگاه",
    "province": "مازندران",
    "county": "گلوگاه",
    "latitude": 36.3115,
    "longitude": 52.6253,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4632",
    "sourceId": "4632",
    "name": "آستانه سرا",
    "province": "مازندران",
    "county": "فریدونکنار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4633",
    "sourceId": "4633",
    "name": "فریدونکنار",
    "province": "مازندران",
    "county": "فریدونکنار",
    "latitude": 36.6831,
    "longitude": 52.5218,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4634",
    "sourceId": "4634",
    "name": "عباس آباد",
    "province": "مازندران",
    "county": "عباس آباد",
    "latitude": 36.7273,
    "longitude": 51.1072,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4635",
    "sourceId": "4635",
    "name": "سلمان شهر",
    "province": "مازندران",
    "county": "عباس آباد",
    "latitude": 36.7051,
    "longitude": 51.196,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4636",
    "sourceId": "4636",
    "name": "کلارآباد",
    "province": "مازندران",
    "county": "عباس آباد",
    "latitude": 36.6965,
    "longitude": 51.2511,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4637",
    "sourceId": "4637",
    "name": "سورک",
    "province": "مازندران",
    "county": "میاندورود",
    "latitude": 36.5961,
    "longitude": 53.2108,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4638",
    "sourceId": "4638",
    "name": "طبقده",
    "province": "مازندران",
    "county": "میاندورود",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4639",
    "sourceId": "4639",
    "name": "کیاکلا",
    "province": "مازندران",
    "county": "سیمرغ",
    "latitude": 36.5797,
    "longitude": 52.8146,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4640",
    "sourceId": "4640",
    "name": "شیرگاه",
    "province": "مازندران",
    "county": "سوادکوه شمالی",
    "latitude": 36.2995,
    "longitude": 52.8865,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4641",
    "sourceId": "4641",
    "name": "کلاردشت",
    "province": "مازندران",
    "county": "کلاردشت",
    "latitude": 36.5056,
    "longitude": 51.1588,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4642",
    "sourceId": "4642",
    "name": "اهر",
    "province": "آذربایجان شرقی",
    "county": "اهر",
    "latitude": 38.4775,
    "longitude": 47.0662,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4643",
    "sourceId": "4643",
    "name": "تبریز",
    "province": "آذربایجان شرقی",
    "county": "تبریز",
    "latitude": 38.0739,
    "longitude": 46.2979,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4644",
    "sourceId": "4644",
    "name": "سردرود",
    "province": "آذربایجان شرقی",
    "county": "تبریز",
    "latitude": 38.0279,
    "longitude": 46.1474,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4645",
    "sourceId": "4645",
    "name": "اسفهلان",
    "province": "آذربایجان شرقی",
    "county": "تبریز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4646",
    "sourceId": "4646",
    "name": "لاهیجان",
    "province": "آذربایجان شرقی",
    "county": "تبریز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4647",
    "sourceId": "4647",
    "name": "خسروشاه",
    "province": "آذربایجان شرقی",
    "county": "تبریز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4648",
    "sourceId": "4648",
    "name": "باسمنج",
    "province": "آذربایجان شرقی",
    "county": "تبریز",
    "latitude": 37.9956,
    "longitude": 46.4749,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4649",
    "sourceId": "4649",
    "name": "سراب",
    "province": "آذربایجان شرقی",
    "county": "سراب",
    "latitude": 37.9408,
    "longitude": 47.5375,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4650",
    "sourceId": "4650",
    "name": "مهربان",
    "province": "آذربایجان شرقی",
    "county": "سراب",
    "latitude": 38.0807,
    "longitude": 47.1318,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4651",
    "sourceId": "4651",
    "name": "شربیان",
    "province": "آذربایجان شرقی",
    "county": "سراب",
    "latitude": 37.8811,
    "longitude": 47.1008,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4652",
    "sourceId": "4652",
    "name": "دوزدوزان",
    "province": "آذربایجان شرقی",
    "county": "سراب",
    "latitude": 37.949,
    "longitude": 47.1198,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4653",
    "sourceId": "4653",
    "name": "مراغه",
    "province": "آذربایجان شرقی",
    "county": "مراغه",
    "latitude": 37.3913,
    "longitude": 46.2436,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4654",
    "sourceId": "4654",
    "name": "خداجو(خراجو)",
    "province": "آذربایجان شرقی",
    "county": "مراغه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4655",
    "sourceId": "4655",
    "name": "زنوز",
    "province": "آذربایجان شرقی",
    "county": "مرند",
    "latitude": 38.588,
    "longitude": 45.832,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4656",
    "sourceId": "4656",
    "name": "مرند",
    "province": "آذربایجان شرقی",
    "county": "مرند",
    "latitude": 38.4306,
    "longitude": 45.7741,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4657",
    "sourceId": "4657",
    "name": "بناب مرند",
    "province": "آذربایجان شرقی",
    "county": "مرند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4658",
    "sourceId": "4658",
    "name": "یامچی",
    "province": "آذربایجان شرقی",
    "county": "مرند",
    "latitude": 38.5223,
    "longitude": 45.6404,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4659",
    "sourceId": "4659",
    "name": "دیزج حسین بیگ",
    "province": "آذربایجان شرقی",
    "county": "مرند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4660",
    "sourceId": "4660",
    "name": "کشکسرای",
    "province": "آذربایجان شرقی",
    "county": "مرند",
    "latitude": 38.4586,
    "longitude": 45.5673,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4661",
    "sourceId": "4661",
    "name": "آقکند",
    "province": "آذربایجان شرقی",
    "county": "میانه",
    "latitude": 37.2576,
    "longitude": 48.0649,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4662",
    "sourceId": "4662",
    "name": "ترک",
    "province": "آذربایجان شرقی",
    "county": "میانه",
    "latitude": 37.6163,
    "longitude": 47.771,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4663",
    "sourceId": "4663",
    "name": "میانه",
    "province": "آذربایجان شرقی",
    "county": "میانه",
    "latitude": 37.4284,
    "longitude": 47.7058,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4664",
    "sourceId": "4664",
    "name": "اچاچی",
    "province": "آذربایجان شرقی",
    "county": "میانه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4665",
    "sourceId": "4665",
    "name": "هشترود",
    "province": "آذربایجان شرقی",
    "county": "هشترود",
    "latitude": 37.476,
    "longitude": 47.0498,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4666",
    "sourceId": "4666",
    "name": "نظرکهریزی",
    "province": "آذربایجان شرقی",
    "county": "هشترود",
    "latitude": 37.347,
    "longitude": 46.763,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4667",
    "sourceId": "4667",
    "name": "بناب",
    "province": "آذربایجان شرقی",
    "county": "بناب",
    "latitude": 37.3409,
    "longitude": 46.0505,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4668",
    "sourceId": "4668",
    "name": "خوشه مهر",
    "province": "آذربایجان شرقی",
    "county": "بناب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4669",
    "sourceId": "4669",
    "name": "تیکمه داش",
    "province": "آذربایجان شرقی",
    "county": "بستان آباد",
    "latitude": 37.7257,
    "longitude": 46.9376,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4670",
    "sourceId": "4670",
    "name": "کردکندی",
    "province": "آذربایجان شرقی",
    "county": "بستان آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4671",
    "sourceId": "4671",
    "name": "بستان آباد",
    "province": "آذربایجان شرقی",
    "county": "بستان آباد",
    "latitude": 37.8429,
    "longitude": 46.834,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4672",
    "sourceId": "4672",
    "name": "نظرلو",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4673",
    "sourceId": "4673",
    "name": "صوفیان",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.2769,
    "longitude": 45.9814,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4674",
    "sourceId": "4674",
    "name": "خامنه",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1935,
    "longitude": 45.6298,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4675",
    "sourceId": "4675",
    "name": "شبستر",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1784,
    "longitude": 45.7002,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4676",
    "sourceId": "4676",
    "name": "شرفخانه",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1678,
    "longitude": 45.4855,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4677",
    "sourceId": "4677",
    "name": "شندآباد",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1414,
    "longitude": 45.6299,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4678",
    "sourceId": "4678",
    "name": "سیس",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1997,
    "longitude": 45.8124,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4679",
    "sourceId": "4679",
    "name": "وایقان",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1305,
    "longitude": 45.7129,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4680",
    "sourceId": "4680",
    "name": "کوزه کنان",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.1866,
    "longitude": 45.5751,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4681",
    "sourceId": "4681",
    "name": "داریان",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4682",
    "sourceId": "4682",
    "name": "علیشاه",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4683",
    "sourceId": "4683",
    "name": "تسوج",
    "province": "آذربایجان شرقی",
    "county": "شبستر",
    "latitude": 38.3169,
    "longitude": 45.359,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4684",
    "sourceId": "4684",
    "name": "کلیبر",
    "province": "آذربایجان شرقی",
    "county": "کلیبر",
    "latitude": 38.863,
    "longitude": 47.04,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4685",
    "sourceId": "4685",
    "name": "آبش احمد",
    "province": "آذربایجان شرقی",
    "county": "کلیبر",
    "latitude": 39.0432,
    "longitude": 47.317,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4686",
    "sourceId": "4686",
    "name": "خواجه",
    "province": "آذربایجان شرقی",
    "county": "هریس",
    "latitude": 38.1529,
    "longitude": 46.5828,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4687",
    "sourceId": "4687",
    "name": "اربطان",
    "province": "آذربایجان شرقی",
    "county": "هریس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4688",
    "sourceId": "4688",
    "name": "هریس",
    "province": "آذربایجان شرقی",
    "county": "هریس",
    "latitude": 38.2473,
    "longitude": 47.1163,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4689",
    "sourceId": "4689",
    "name": "زرنق",
    "province": "آذربایجان شرقی",
    "county": "هریس",
    "latitude": 38.0923,
    "longitude": 47.0829,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4690",
    "sourceId": "4690",
    "name": "بخشایش",
    "province": "آذربایجان شرقی",
    "county": "هریس",
    "latitude": 38.1316,
    "longitude": 46.9471,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4691",
    "sourceId": "4691",
    "name": "کلوانق",
    "province": "آذربایجان شرقی",
    "county": "هریس",
    "latitude": 38.1035,
    "longitude": 46.9922,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4692",
    "sourceId": "4692",
    "name": "سیه رود",
    "province": "آذربایجان شرقی",
    "county": "جلفا",
    "latitude": 38.8694,
    "longitude": 46.0023,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4693",
    "sourceId": "4693",
    "name": "جلفا",
    "province": "آذربایجان شرقی",
    "county": "جلفا",
    "latitude": 38.9376,
    "longitude": 45.6252,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4694",
    "sourceId": "4694",
    "name": "هادیشهر",
    "province": "آذربایجان شرقی",
    "county": "جلفا",
    "latitude": 38.8417,
    "longitude": 45.6648,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4695",
    "sourceId": "4695",
    "name": "ملکان",
    "province": "آذربایجان شرقی",
    "county": "ملکان",
    "latitude": 37.1432,
    "longitude": 46.1056,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4696",
    "sourceId": "4696",
    "name": "مبارک شهر",
    "province": "آذربایجان شرقی",
    "county": "ملکان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4697",
    "sourceId": "4697",
    "name": "گوگان",
    "province": "آذربایجان شرقی",
    "county": "آذرشهر",
    "latitude": 37.7818,
    "longitude": 45.9038,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4698",
    "sourceId": "4698",
    "name": "تیمورلو",
    "province": "آذربایجان شرقی",
    "county": "آذرشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4699",
    "sourceId": "4699",
    "name": "ممقان",
    "province": "آذربایجان شرقی",
    "county": "آذرشهر",
    "latitude": 37.8443,
    "longitude": 45.973,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4700",
    "sourceId": "4700",
    "name": "آذرشهر",
    "province": "آذربایجان شرقی",
    "county": "آذرشهر",
    "latitude": 37.7577,
    "longitude": 45.9781,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4701",
    "sourceId": "4701",
    "name": "ایلخچی",
    "province": "آذربایجان شرقی",
    "county": "اسکو",
    "latitude": 37.9389,
    "longitude": 45.98,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4702",
    "sourceId": "4702",
    "name": "اسکو",
    "province": "آذربایجان شرقی",
    "county": "اسکو",
    "latitude": 37.9161,
    "longitude": 46.1245,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4703",
    "sourceId": "4703",
    "name": "سهند",
    "province": "آذربایجان شرقی",
    "county": "اسکو",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4704",
    "sourceId": "4704",
    "name": "قره آغاج",
    "province": "آذربایجان شرقی",
    "county": "چاراویماق",
    "latitude": 37.1303,
    "longitude": 46.9768,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4705",
    "sourceId": "4705",
    "name": "خاروانا",
    "province": "آذربایجان شرقی",
    "county": "ورزقان",
    "latitude": 38.6851,
    "longitude": 46.1698,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4706",
    "sourceId": "4706",
    "name": "ورزقان",
    "province": "آذربایجان شرقی",
    "county": "ورزقان",
    "latitude": 38.5088,
    "longitude": 46.6488,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4707",
    "sourceId": "4707",
    "name": "جوان قلعه",
    "province": "آذربایجان شرقی",
    "county": "عجب شیر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4708",
    "sourceId": "4708",
    "name": "عجب شیر",
    "province": "آذربایجان شرقی",
    "county": "عجب شیر",
    "latitude": 37.4771,
    "longitude": 45.8937,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4709",
    "sourceId": "4709",
    "name": "خمارلو",
    "province": "آذربایجان شرقی",
    "county": "خدا آفرین",
    "latitude": 39.1584,
    "longitude": 47.0326,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4710",
    "sourceId": "4710",
    "name": "لاریجان",
    "province": "آذربایجان شرقی",
    "county": "خدا آفرین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4711",
    "sourceId": "4711",
    "name": "عاشقلو",
    "province": "آذربایجان شرقی",
    "county": "خدا آفرین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4712",
    "sourceId": "4712",
    "name": "هوراند",
    "province": "آذربایجان شرقی",
    "county": "هوراند",
    "latitude": 38.8605,
    "longitude": 47.3683,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4713",
    "sourceId": "4713",
    "name": "لیلان",
    "province": "آذربایجان شرقی",
    "county": "لیلان",
    "latitude": 37.0111,
    "longitude": 46.2059,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4714",
    "sourceId": "4714",
    "name": "ترکمانچای",
    "province": "آذربایجان شرقی",
    "county": "ترکمانچای",
    "latitude": 37.5817,
    "longitude": 47.3911,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4715",
    "sourceId": "4715",
    "name": "قوشچی",
    "province": "آذربایجان غربی",
    "county": "ارومیه",
    "latitude": 37.993,
    "longitude": 45.0371,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4716",
    "sourceId": "4716",
    "name": "سیلوانه",
    "province": "آذربایجان غربی",
    "county": "ارومیه",
    "latitude": 37.3879,
    "longitude": 44.7987,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4717",
    "sourceId": "4717",
    "name": "سرو",
    "province": "آذربایجان غربی",
    "county": "ارومیه",
    "latitude": 37.727,
    "longitude": 44.6424,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4718",
    "sourceId": "4718",
    "name": "ارومیه",
    "province": "آذربایجان غربی",
    "county": "ارومیه",
    "latitude": 37.5483,
    "longitude": 45.0667,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4719",
    "sourceId": "4719",
    "name": "نوشین",
    "province": "آذربایجان غربی",
    "county": "ارومیه",
    "latitude": 37.7345,
    "longitude": 45.0511,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4720",
    "sourceId": "4720",
    "name": "پیرانشهر",
    "province": "آذربایجان غربی",
    "county": "پیرانشهر",
    "latitude": 36.7003,
    "longitude": 45.1401,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4721",
    "sourceId": "4721",
    "name": "لاجان",
    "province": "آذربایجان غربی",
    "county": "پیرانشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4722",
    "sourceId": "4722",
    "name": "خوی",
    "province": "آذربایجان غربی",
    "county": "خوی",
    "latitude": 38.5479,
    "longitude": 44.9512,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4723",
    "sourceId": "4723",
    "name": "دیزج دیز",
    "province": "آذربایجان غربی",
    "county": "خوی",
    "latitude": 38.4615,
    "longitude": 45.0252,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4724",
    "sourceId": "4724",
    "name": "زرآباد",
    "province": "آذربایجان غربی",
    "county": "خوی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4725",
    "sourceId": "4725",
    "name": "ایواوغلی",
    "province": "آذربایجان غربی",
    "county": "خوی",
    "latitude": 38.7139,
    "longitude": 45.2066,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4726",
    "sourceId": "4726",
    "name": "قطور",
    "province": "آذربایجان غربی",
    "county": "خوی",
    "latitude": 36.8579,
    "longitude": 46.5436,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4727",
    "sourceId": "4727",
    "name": "فیرورق",
    "province": "آذربایجان غربی",
    "county": "خوی",
    "latitude": 38.5821,
    "longitude": 44.8316,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4728",
    "sourceId": "4728",
    "name": "سردشت",
    "province": "آذربایجان غربی",
    "county": "سردشت",
    "latitude": 36.1553,
    "longitude": 45.48,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4729",
    "sourceId": "4729",
    "name": "ربط",
    "province": "آذربایجان غربی",
    "county": "سردشت",
    "latitude": 36.2092,
    "longitude": 45.5542,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4730",
    "sourceId": "4730",
    "name": "نلاس",
    "province": "آذربایجان غربی",
    "county": "سردشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4731",
    "sourceId": "4731",
    "name": "تازه شهر",
    "province": "آذربایجان غربی",
    "county": "سلماس",
    "latitude": 38.1751,
    "longitude": 44.6915,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4732",
    "sourceId": "4732",
    "name": "سلماس",
    "province": "آذربایجان غربی",
    "county": "سلماس",
    "latitude": 38.1969,
    "longitude": 44.7685,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4733",
    "sourceId": "4733",
    "name": "ماکو",
    "province": "آذربایجان غربی",
    "county": "ماکو",
    "latitude": 39.291,
    "longitude": 44.4521,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4734",
    "sourceId": "4734",
    "name": "بازرگان",
    "province": "آذربایجان غربی",
    "county": "ماکو",
    "latitude": 39.3887,
    "longitude": 44.3877,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4735",
    "sourceId": "4735",
    "name": "خلیفان",
    "province": "آذربایجان غربی",
    "county": "مهاباد",
    "latitude": 36.5076,
    "longitude": 45.7967,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4736",
    "sourceId": "4736",
    "name": "مهاباد",
    "province": "آذربایجان غربی",
    "county": "مهاباد",
    "latitude": 35.6987,
    "longitude": 51.3682,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4737",
    "sourceId": "4737",
    "name": "گوگ تپه",
    "province": "آذربایجان غربی",
    "county": "مهاباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4738",
    "sourceId": "4738",
    "name": "میاندوآب",
    "province": "آذربایجان غربی",
    "county": "میاندوآب",
    "latitude": 36.9696,
    "longitude": 46.0994,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4739",
    "sourceId": "4739",
    "name": "بکتاش",
    "province": "آذربایجان غربی",
    "county": "میاندوآب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4740",
    "sourceId": "4740",
    "name": "نقده",
    "province": "آذربایجان غربی",
    "county": "نقده",
    "latitude": 36.963,
    "longitude": 45.3834,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4741",
    "sourceId": "4741",
    "name": "محمدیار",
    "province": "آذربایجان غربی",
    "county": "نقده",
    "latitude": 36.9842,
    "longitude": 45.5168,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4742",
    "sourceId": "4742",
    "name": "سیمینه",
    "province": "آذربایجان غربی",
    "county": "بوکان",
    "latitude": 36.7303,
    "longitude": 46.1534,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4743",
    "sourceId": "4743",
    "name": "بوکان",
    "province": "آذربایجان غربی",
    "county": "بوکان",
    "latitude": 36.5215,
    "longitude": 46.2112,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4744",
    "sourceId": "4744",
    "name": "شاهین دژ",
    "province": "آذربایجان غربی",
    "county": "شاهین دژ",
    "latitude": 36.6784,
    "longitude": 46.5657,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4745",
    "sourceId": "4745",
    "name": "محمودآباد",
    "province": "آذربایجان غربی",
    "county": "شاهین دژ",
    "latitude": 36.7178,
    "longitude": 46.5244,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4746",
    "sourceId": "4746",
    "name": "کشاورز",
    "province": "آذربایجان غربی",
    "county": "شاهین دژ",
    "latitude": 36.8355,
    "longitude": 46.3574,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4747",
    "sourceId": "4747",
    "name": "تکاب",
    "province": "آذربایجان غربی",
    "county": "تکاب",
    "latitude": 36.4008,
    "longitude": 47.1117,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4748",
    "sourceId": "4748",
    "name": "تخت سلیمان",
    "province": "آذربایجان غربی",
    "county": "تکاب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4749",
    "sourceId": "4749",
    "name": "اشنویه",
    "province": "آذربایجان غربی",
    "county": "اشنویه",
    "latitude": 37.0418,
    "longitude": 45.0983,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4750",
    "sourceId": "4750",
    "name": "نالوس",
    "province": "آذربایجان غربی",
    "county": "اشنویه",
    "latitude": 36.9835,
    "longitude": 45.1432,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4751",
    "sourceId": "4751",
    "name": "آواجیق",
    "province": "آذربایجان غربی",
    "county": "چالدران",
    "latitude": 39.3302,
    "longitude": 44.1539,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4752",
    "sourceId": "4752",
    "name": "سیه چشمه",
    "province": "آذربایجان غربی",
    "county": "چالدران",
    "latitude": 39.0651,
    "longitude": 44.3844,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4753",
    "sourceId": "4753",
    "name": "نازک علیا",
    "province": "آذربایجان غربی",
    "county": "پلدشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4754",
    "sourceId": "4754",
    "name": "پلدشت",
    "province": "آذربایجان غربی",
    "county": "پلدشت",
    "latitude": 39.3493,
    "longitude": 45.0699,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4755",
    "sourceId": "4755",
    "name": "حاجیلار",
    "province": "آذربایجان غربی",
    "county": "چایپاره",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4756",
    "sourceId": "4756",
    "name": "قره ضیاءالدین",
    "province": "آذربایجان غربی",
    "county": "چایپاره",
    "latitude": 38.89,
    "longitude": 45.0282,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4757",
    "sourceId": "4757",
    "name": "مرگنلر",
    "province": "آذربایجان غربی",
    "county": "شوط",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4758",
    "sourceId": "4758",
    "name": "شوط",
    "province": "آذربایجان غربی",
    "county": "شوط",
    "latitude": 39.2179,
    "longitude": 44.7712,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4759",
    "sourceId": "4759",
    "name": "یولاگلدی",
    "province": "آذربایجان غربی",
    "county": "شوط",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4760",
    "sourceId": "4760",
    "name": "چهاربرج",
    "province": "آذربایجان غربی",
    "county": "چهاربرج",
    "latitude": 37.125,
    "longitude": 45.9772,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4761",
    "sourceId": "4761",
    "name": "باروق",
    "province": "آذربایجان غربی",
    "county": "باروق",
    "latitude": 36.9546,
    "longitude": 46.3247,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4762",
    "sourceId": "4762",
    "name": "میرآباد",
    "province": "آذربایجان غربی",
    "county": "میرآباد",
    "latitude": 36.4055,
    "longitude": 45.3719,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4763",
    "sourceId": "4763",
    "name": "حمیل",
    "province": "کرمانشاه",
    "county": "اسلام آبادغرب",
    "latitude": 33.9376,
    "longitude": 46.7737,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4764",
    "sourceId": "4764",
    "name": "اسلام آبادغرب",
    "province": "کرمانشاه",
    "county": "اسلام آبادغرب",
    "latitude": 34.1043,
    "longitude": 46.5203,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4765",
    "sourceId": "4765",
    "name": "هلشی",
    "province": "کرمانشاه",
    "county": "کرمانشاه",
    "latitude": 34.1105,
    "longitude": 47.0895,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4766",
    "sourceId": "4766",
    "name": "کرمانشاه",
    "province": "کرمانشاه",
    "county": "کرمانشاه",
    "latitude": 34.3239,
    "longitude": 47.0736,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4767",
    "sourceId": "4767",
    "name": "رباط",
    "province": "کرمانشاه",
    "county": "کرمانشاه",
    "latitude": 34.2687,
    "longitude": 46.804,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4768",
    "sourceId": "4768",
    "name": "کوزران",
    "province": "کرمانشاه",
    "county": "کرمانشاه",
    "latitude": 34.4965,
    "longitude": 46.599,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4769",
    "sourceId": "4769",
    "name": "قلعه",
    "province": "کرمانشاه",
    "county": "کرمانشاه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4770",
    "sourceId": "4770",
    "name": "باینگان",
    "province": "کرمانشاه",
    "county": "پاوه",
    "latitude": 34.9813,
    "longitude": 46.2709,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4771",
    "sourceId": "4771",
    "name": "بانوره",
    "province": "کرمانشاه",
    "county": "پاوه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4772",
    "sourceId": "4772",
    "name": "پاوه",
    "province": "کرمانشاه",
    "county": "پاوه",
    "latitude": 35.0458,
    "longitude": 46.3622,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4773",
    "sourceId": "4773",
    "name": "نودشه",
    "province": "کرمانشاه",
    "county": "پاوه",
    "latitude": 35.1808,
    "longitude": 46.2544,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4774",
    "sourceId": "4774",
    "name": "نوسود",
    "province": "کرمانشاه",
    "county": "پاوه",
    "latitude": 35.1613,
    "longitude": 46.2042,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4775",
    "sourceId": "4775",
    "name": "سرپل ذهاب",
    "province": "کرمانشاه",
    "county": "سرپل ذهاب",
    "latitude": 34.4608,
    "longitude": 45.8638,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4776",
    "sourceId": "4776",
    "name": "سنقر",
    "province": "کرمانشاه",
    "county": "سنقر",
    "latitude": 34.7832,
    "longitude": 47.5988,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4777",
    "sourceId": "4777",
    "name": "سطر",
    "province": "کرمانشاه",
    "county": "سنقر",
    "latitude": 34.8127,
    "longitude": 47.4613,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4778",
    "sourceId": "4778",
    "name": "سومار",
    "province": "کرمانشاه",
    "county": "قصرشیرین",
    "latitude": 33.8862,
    "longitude": 45.6388,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4779",
    "sourceId": "4779",
    "name": "قصرشیرین",
    "province": "کرمانشاه",
    "county": "قصرشیرین",
    "latitude": 34.5218,
    "longitude": 45.5819,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4780",
    "sourceId": "4780",
    "name": "کنگاور",
    "province": "کرمانشاه",
    "county": "کنگاور",
    "latitude": 34.5052,
    "longitude": 47.9659,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4781",
    "sourceId": "4781",
    "name": "گودین",
    "province": "کرمانشاه",
    "county": "کنگاور",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4782",
    "sourceId": "4782",
    "name": "گیلانغرب",
    "province": "کرمانشاه",
    "county": "گیلانغرب",
    "latitude": 34.1411,
    "longitude": 45.9141,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4783",
    "sourceId": "4783",
    "name": "سرمست",
    "province": "کرمانشاه",
    "county": "گیلانغرب",
    "latitude": 34.0266,
    "longitude": 46.329,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4784",
    "sourceId": "4784",
    "name": "جوانرود",
    "province": "کرمانشاه",
    "county": "جوانرود",
    "latitude": 34.8085,
    "longitude": 46.4931,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4785",
    "sourceId": "4785",
    "name": "شروینه",
    "province": "کرمانشاه",
    "county": "جوانرود",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4786",
    "sourceId": "4786",
    "name": "دینور",
    "province": "کرمانشاه",
    "county": "صحنه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4787",
    "sourceId": "4787",
    "name": "صحنه",
    "province": "کرمانشاه",
    "county": "صحنه",
    "latitude": 34.4812,
    "longitude": 47.6936,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4788",
    "sourceId": "4788",
    "name": "بیستون",
    "province": "کرمانشاه",
    "county": "هرسین",
    "latitude": 34.3996,
    "longitude": 47.4448,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4789",
    "sourceId": "4789",
    "name": "هرسین",
    "province": "کرمانشاه",
    "county": "هرسین",
    "latitude": 34.2691,
    "longitude": 47.5834,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4790",
    "sourceId": "4790",
    "name": "تازه آباد",
    "province": "کرمانشاه",
    "county": "ثلاث باباجانی",
    "latitude": 33.8648,
    "longitude": 46.8181,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4791",
    "sourceId": "4791",
    "name": "ازگله",
    "province": "کرمانشاه",
    "county": "ثلاث باباجانی",
    "latitude": 34.8322,
    "longitude": 45.8425,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4792",
    "sourceId": "4792",
    "name": "میرآباد",
    "province": "کرمانشاه",
    "county": "ثلاث باباجانی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4793",
    "sourceId": "4793",
    "name": "گهواره",
    "province": "کرمانشاه",
    "county": "دالاهو",
    "latitude": 34.3441,
    "longitude": 46.4172,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4794",
    "sourceId": "4794",
    "name": "کرند",
    "province": "کرمانشاه",
    "county": "دالاهو",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4795",
    "sourceId": "4795",
    "name": "ریجاب",
    "province": "کرمانشاه",
    "county": "دالاهو",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4796",
    "sourceId": "4796",
    "name": "شاهو",
    "province": "کرمانشاه",
    "county": "روانسر",
    "latitude": 34.3426,
    "longitude": 47.024,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4797",
    "sourceId": "4797",
    "name": "روانسر",
    "province": "کرمانشاه",
    "county": "روانسر",
    "latitude": 34.7161,
    "longitude": 46.6508,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4798",
    "sourceId": "4798",
    "name": "اروندکنار",
    "province": "خوزستان",
    "county": "آبادان",
    "latitude": 29.9843,
    "longitude": 48.511,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4799",
    "sourceId": "4799",
    "name": "آبادان",
    "province": "خوزستان",
    "county": "آبادان",
    "latitude": 30.3636,
    "longitude": 48.2591,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4800",
    "sourceId": "4800",
    "name": "چویبده",
    "province": "خوزستان",
    "county": "آبادان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4801",
    "sourceId": "4801",
    "name": "حسینیه",
    "province": "خوزستان",
    "county": "اندیمشک",
    "latitude": 32.6827,
    "longitude": 48.2475,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4802",
    "sourceId": "4802",
    "name": "بیدروبه",
    "province": "خوزستان",
    "county": "اندیمشک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4803",
    "sourceId": "4803",
    "name": "اندیمشک",
    "province": "خوزستان",
    "county": "اندیمشک",
    "latitude": 32.4501,
    "longitude": 48.3683,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4804",
    "sourceId": "4804",
    "name": "آزادی",
    "province": "خوزستان",
    "county": "اندیمشک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4805",
    "sourceId": "4805",
    "name": "چم گلک",
    "province": "خوزستان",
    "county": "اندیمشک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4806",
    "sourceId": "4806",
    "name": "اهواز",
    "province": "خوزستان",
    "county": "اهواز",
    "latitude": 31.3231,
    "longitude": 48.6793,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4807",
    "sourceId": "4807",
    "name": "الهایی",
    "province": "خوزستان",
    "county": "اهواز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4808",
    "sourceId": "4808",
    "name": "ایذه",
    "province": "خوزستان",
    "county": "ایذه",
    "latitude": 31.8312,
    "longitude": 49.879,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4809",
    "sourceId": "4809",
    "name": "بندر امام خمینی",
    "province": "خوزستان",
    "county": "بندر ماهشهر",
    "latitude": 30.4362,
    "longitude": 49.0747,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4810",
    "sourceId": "4810",
    "name": "بندر ماهشهر",
    "province": "خوزستان",
    "county": "بندر ماهشهر",
    "latitude": 30.5589,
    "longitude": 49.1781,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4811",
    "sourceId": "4811",
    "name": "چمران",
    "province": "خوزستان",
    "county": "بندر ماهشهر",
    "latitude": 30.708,
    "longitude": 49.1635,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4812",
    "sourceId": "4812",
    "name": "سردشت",
    "province": "خوزستان",
    "county": "بهبهان",
    "latitude": 30.3267,
    "longitude": 50.2208,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4813",
    "sourceId": "4813",
    "name": "بهبهان",
    "province": "خوزستان",
    "county": "بهبهان",
    "latitude": 30.5942,
    "longitude": 50.2434,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4814",
    "sourceId": "4814",
    "name": "منصوریه",
    "province": "خوزستان",
    "county": "بهبهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4815",
    "sourceId": "4815",
    "name": "تشان",
    "province": "خوزستان",
    "county": "بهبهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4816",
    "sourceId": "4816",
    "name": "خرمشهر",
    "province": "خوزستان",
    "county": "خرمشهر",
    "latitude": 30.4333,
    "longitude": 48.178,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4817",
    "sourceId": "4817",
    "name": "مقاومت",
    "province": "خوزستان",
    "county": "خرمشهر",
    "latitude": 31.3712,
    "longitude": 48.6321,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4818",
    "sourceId": "4818",
    "name": "مینوشهر",
    "province": "خوزستان",
    "county": "خرمشهر",
    "latitude": 30.3534,
    "longitude": 48.217,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4819",
    "sourceId": "4819",
    "name": "حمزه",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": 32.3919,
    "longitude": 48.5791,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4820",
    "sourceId": "4820",
    "name": "سالند",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": 32.4968,
    "longitude": 48.8342,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4821",
    "sourceId": "4821",
    "name": "دزفول",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": 32.378,
    "longitude": 48.4032,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4822",
    "sourceId": "4822",
    "name": "شمس آباد",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4823",
    "sourceId": "4823",
    "name": "شهر امام",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4824",
    "sourceId": "4824",
    "name": "صفی آباد",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": 32.2577,
    "longitude": 48.4191,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4825",
    "sourceId": "4825",
    "name": "میانرود",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": 32.1539,
    "longitude": 48.4393,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4826",
    "sourceId": "4826",
    "name": "سیاه منصور",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4827",
    "sourceId": "4827",
    "name": "منتظران",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4828",
    "sourceId": "4828",
    "name": "چغامیش",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": 32.2093,
    "longitude": 48.5463,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4829",
    "sourceId": "4829",
    "name": "جندی شاپور",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4830",
    "sourceId": "4830",
    "name": "شهیون",
    "province": "خوزستان",
    "county": "دزفول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4831",
    "sourceId": "4831",
    "name": "بستان",
    "province": "خوزستان",
    "county": "دشت آزادگان",
    "latitude": 31.7215,
    "longitude": 47.9867,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4832",
    "sourceId": "4832",
    "name": "سوسنگرد",
    "province": "خوزستان",
    "county": "دشت آزادگان",
    "latitude": 31.5566,
    "longitude": 48.1881,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4833",
    "sourceId": "4833",
    "name": "کوت سیدنعیم",
    "province": "خوزستان",
    "county": "دشت آزادگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4834",
    "sourceId": "4834",
    "name": "ابوحمیظه",
    "province": "خوزستان",
    "county": "دشت آزادگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4835",
    "sourceId": "4835",
    "name": "رامهرمز",
    "province": "خوزستان",
    "county": "رامهرمز",
    "latitude": 31.278,
    "longitude": 49.602,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4836",
    "sourceId": "4836",
    "name": "رود زرد ماشین",
    "province": "خوزستان",
    "county": "رامهرمز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4837",
    "sourceId": "4837",
    "name": "سلطان آباد",
    "province": "خوزستان",
    "county": "رامهرمز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4838",
    "sourceId": "4838",
    "name": "باوج",
    "province": "خوزستان",
    "county": "رامهرمز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4839",
    "sourceId": "4839",
    "name": "شادگان",
    "province": "خوزستان",
    "county": "شادگان",
    "latitude": 30.6493,
    "longitude": 48.669,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4840",
    "sourceId": "4840",
    "name": "خنافره",
    "province": "خوزستان",
    "county": "شادگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4841",
    "sourceId": "4841",
    "name": "دارخوین",
    "province": "خوزستان",
    "county": "شادگان",
    "latitude": 30.7417,
    "longitude": 48.4195,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4842",
    "sourceId": "4842",
    "name": "شوشتر",
    "province": "خوزستان",
    "county": "شوشتر",
    "latitude": 32.0492,
    "longitude": 48.8513,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4843",
    "sourceId": "4843",
    "name": "شرافت",
    "province": "خوزستان",
    "county": "شوشتر",
    "latitude": 32.0892,
    "longitude": 48.7685,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4844",
    "sourceId": "4844",
    "name": "سرداران",
    "province": "خوزستان",
    "county": "شوشتر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4845",
    "sourceId": "4845",
    "name": "گوریه",
    "province": "خوزستان",
    "county": "شوشتر",
    "latitude": 31.856,
    "longitude": 48.7564,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4846",
    "sourceId": "4846",
    "name": "عرب حسن",
    "province": "خوزستان",
    "county": "شوشتر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4847",
    "sourceId": "4847",
    "name": "مسجدسلیمان",
    "province": "خوزستان",
    "county": "مسجدسلیمان",
    "latitude": 31.9461,
    "longitude": 49.3013,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4848",
    "sourceId": "4848",
    "name": "گلگیر",
    "province": "خوزستان",
    "county": "مسجدسلیمان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4849",
    "sourceId": "4849",
    "name": "عنبر",
    "province": "خوزستان",
    "county": "مسجدسلیمان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4850",
    "sourceId": "4850",
    "name": "شوش",
    "province": "خوزستان",
    "county": "شوش",
    "latitude": 32.2004,
    "longitude": 48.249,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4851",
    "sourceId": "4851",
    "name": "حر",
    "province": "خوزستان",
    "county": "شوش",
    "latitude": 32.4365,
    "longitude": 48.3582,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4852",
    "sourceId": "4852",
    "name": "فتح المبین",
    "province": "خوزستان",
    "county": "شوش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4853",
    "sourceId": "4853",
    "name": "باغ ملک",
    "province": "خوزستان",
    "county": "باغ ملک",
    "latitude": 31.5247,
    "longitude": 49.8869,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4854",
    "sourceId": "4854",
    "name": "میداود",
    "province": "خوزستان",
    "county": "باغ ملک",
    "latitude": 31.3365,
    "longitude": 49.8818,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4855",
    "sourceId": "4855",
    "name": "قلعه تل",
    "province": "خوزستان",
    "county": "باغ ملک",
    "latitude": 31.6307,
    "longitude": 49.8908,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4856",
    "sourceId": "4856",
    "name": "جایزان",
    "province": "خوزستان",
    "county": "امیدیه",
    "latitude": 30.8752,
    "longitude": 49.8534,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4857",
    "sourceId": "4857",
    "name": "امیدیه",
    "province": "خوزستان",
    "county": "امیدیه",
    "latitude": 30.7569,
    "longitude": 49.7018,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4858",
    "sourceId": "4858",
    "name": "میانکوه",
    "province": "خوزستان",
    "county": "امیدیه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4859",
    "sourceId": "4859",
    "name": "لالی",
    "province": "خوزستان",
    "county": "لالی",
    "latitude": 32.3306,
    "longitude": 49.0944,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4860",
    "sourceId": "4860",
    "name": "تراز",
    "province": "خوزستان",
    "county": "لالی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4861",
    "sourceId": "4861",
    "name": "هندیجان",
    "province": "خوزستان",
    "county": "هندیجان",
    "latitude": 30.2364,
    "longitude": 49.7123,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4862",
    "sourceId": "4862",
    "name": "زهره",
    "province": "خوزستان",
    "county": "هندیجان",
    "latitude": 30.4696,
    "longitude": 49.6841,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4863",
    "sourceId": "4863",
    "name": "رامشیر",
    "province": "خوزستان",
    "county": "رامشیر",
    "latitude": 30.894,
    "longitude": 49.4093,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4864",
    "sourceId": "4864",
    "name": "مشراگه",
    "province": "خوزستان",
    "county": "رامشیر",
    "latitude": 31.0098,
    "longitude": 49.4369,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4865",
    "sourceId": "4865",
    "name": "ترکالکی",
    "province": "خوزستان",
    "county": "گتوند",
    "latitude": 32.2442,
    "longitude": 48.8465,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4866",
    "sourceId": "4866",
    "name": "سماله",
    "province": "خوزستان",
    "county": "گتوند",
    "latitude": 32.1988,
    "longitude": 48.8587,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4867",
    "sourceId": "4867",
    "name": "گتوند",
    "province": "خوزستان",
    "county": "گتوند",
    "latitude": 32.2449,
    "longitude": 48.8126,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4868",
    "sourceId": "4868",
    "name": "صالح شهر",
    "province": "خوزستان",
    "county": "گتوند",
    "latitude": 32.212,
    "longitude": 48.6722,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4869",
    "sourceId": "4869",
    "name": "جنت مکان",
    "province": "خوزستان",
    "county": "گتوند",
    "latitude": 32.1837,
    "longitude": 48.8147,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4870",
    "sourceId": "4870",
    "name": "آبژدان",
    "province": "خوزستان",
    "county": "اندیکا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4871",
    "sourceId": "4871",
    "name": "زاووت",
    "province": "خوزستان",
    "county": "اندیکا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4872",
    "sourceId": "4872",
    "name": "قلعه خواجه",
    "province": "خوزستان",
    "county": "اندیکا",
    "latitude": 32.2056,
    "longitude": 49.4535,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4873",
    "sourceId": "4873",
    "name": "هفتگل",
    "province": "خوزستان",
    "county": "هفتکل",
    "latitude": 31.4594,
    "longitude": 49.5759,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4874",
    "sourceId": "4874",
    "name": "رفیع",
    "province": "خوزستان",
    "county": "هویزه",
    "latitude": 31.5962,
    "longitude": 47.8919,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4875",
    "sourceId": "4875",
    "name": "هویزه",
    "province": "خوزستان",
    "county": "هویزه",
    "latitude": 31.4628,
    "longitude": 48.0756,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4876",
    "sourceId": "4876",
    "name": "ملاثانی",
    "province": "خوزستان",
    "county": "باوی",
    "latitude": 31.5841,
    "longitude": 48.8882,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4877",
    "sourceId": "4877",
    "name": "ویس",
    "province": "خوزستان",
    "county": "باوی",
    "latitude": 31.4855,
    "longitude": 48.8758,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4878",
    "sourceId": "4878",
    "name": "شیبان",
    "province": "خوزستان",
    "county": "باوی",
    "latitude": 31.4066,
    "longitude": 48.7948,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4879",
    "sourceId": "4879",
    "name": "حمیدیه",
    "province": "خوزستان",
    "county": "حمیدیه",
    "latitude": 31.4808,
    "longitude": 48.4354,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4880",
    "sourceId": "4880",
    "name": "آغاجاری",
    "province": "خوزستان",
    "county": "آغاجاری",
    "latitude": 30.6996,
    "longitude": 49.8285,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4881",
    "sourceId": "4881",
    "name": "جولکی",
    "province": "خوزستان",
    "county": "آغاجاری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4882",
    "sourceId": "4882",
    "name": "کوت عبداله",
    "province": "خوزستان",
    "county": "کارون",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4883",
    "sourceId": "4883",
    "name": "الوان",
    "province": "خوزستان",
    "county": "کرخه",
    "latitude": 31.8751,
    "longitude": 48.3389,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4884",
    "sourceId": "4884",
    "name": "شاوور",
    "province": "خوزستان",
    "county": "کرخه",
    "latitude": 32.0564,
    "longitude": 48.3044,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4885",
    "sourceId": "4885",
    "name": "دهدز",
    "province": "خوزستان",
    "county": "دزپارت",
    "latitude": 31.7078,
    "longitude": 50.2885,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4886",
    "sourceId": "4886",
    "name": "صیدون",
    "province": "خوزستان",
    "county": "صیدون",
    "latitude": 31.3674,
    "longitude": 50.0844,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4887",
    "sourceId": "4887",
    "name": "آباده",
    "province": "فارس",
    "county": "آباده",
    "latitude": 31.1627,
    "longitude": 52.649,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4888",
    "sourceId": "4888",
    "name": "ایزدخواست",
    "province": "فارس",
    "county": "آباده",
    "latitude": 31.5158,
    "longitude": 52.1248,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4889",
    "sourceId": "4889",
    "name": "سورمق",
    "province": "فارس",
    "county": "آباده",
    "latitude": 31.0339,
    "longitude": 52.8398,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4890",
    "sourceId": "4890",
    "name": "صغاد",
    "province": "فارس",
    "county": "آباده",
    "latitude": 31.1916,
    "longitude": 52.5156,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4891",
    "sourceId": "4891",
    "name": "بهمن",
    "province": "فارس",
    "county": "آباده",
    "latitude": 31.1952,
    "longitude": 52.4862,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4892",
    "sourceId": "4892",
    "name": "رونیز",
    "province": "فارس",
    "county": "استهبان",
    "latitude": 29.1904,
    "longitude": 53.7674,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4893",
    "sourceId": "4893",
    "name": "استهبان",
    "province": "فارس",
    "county": "استهبان",
    "latitude": 29.1252,
    "longitude": 54.0405,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4894",
    "sourceId": "4894",
    "name": "ایج",
    "province": "فارس",
    "county": "استهبان",
    "latitude": 29.0204,
    "longitude": 54.2477,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4895",
    "sourceId": "4895",
    "name": "دژکرد",
    "province": "فارس",
    "county": "اقلید",
    "latitude": 30.7232,
    "longitude": 51.9549,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4896",
    "sourceId": "4896",
    "name": "سده",
    "province": "فارس",
    "county": "اقلید",
    "latitude": 30.7101,
    "longitude": 52.1742,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4897",
    "sourceId": "4897",
    "name": "اقلید",
    "province": "فارس",
    "county": "اقلید",
    "latitude": 30.8926,
    "longitude": 52.6885,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4898",
    "sourceId": "4898",
    "name": "حسن آباد",
    "province": "فارس",
    "county": "اقلید",
    "latitude": 30.5206,
    "longitude": 52.4553,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4899",
    "sourceId": "4899",
    "name": "دوزه",
    "province": "فارس",
    "county": "جهرم",
    "latitude": 28.7018,
    "longitude": 52.9536,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4900",
    "sourceId": "4900",
    "name": "قطب آباد",
    "province": "فارس",
    "county": "جهرم",
    "latitude": 28.6393,
    "longitude": 53.6378,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4901",
    "sourceId": "4901",
    "name": "جهرم",
    "province": "فارس",
    "county": "جهرم",
    "latitude": 28.5014,
    "longitude": 53.5696,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4902",
    "sourceId": "4902",
    "name": "رستاق",
    "province": "فارس",
    "county": "داراب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4903",
    "sourceId": "4903",
    "name": "داراب",
    "province": "فارس",
    "county": "داراب",
    "latitude": 28.7532,
    "longitude": 54.5481,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4904",
    "sourceId": "4904",
    "name": "فدامی",
    "province": "فارس",
    "county": "داراب",
    "latitude": 28.2155,
    "longitude": 55.1336,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4905",
    "sourceId": "4905",
    "name": "دو برجی",
    "province": "فارس",
    "county": "داراب",
    "latitude": 28.3072,
    "longitude": 55.1924,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4906",
    "sourceId": "4906",
    "name": "جنت شهر",
    "province": "فارس",
    "county": "داراب",
    "latitude": 28.6549,
    "longitude": 54.6838,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4907",
    "sourceId": "4907",
    "name": "پاسخن",
    "province": "فارس",
    "county": "داراب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4908",
    "sourceId": "4908",
    "name": "اردکان",
    "province": "فارس",
    "county": "سپیدان",
    "latitude": 30.2624,
    "longitude": 51.9837,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4909",
    "sourceId": "4909",
    "name": "هماشهر",
    "province": "فارس",
    "county": "سپیدان",
    "latitude": 30.1189,
    "longitude": 52.0865,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4910",
    "sourceId": "4910",
    "name": "شیراز",
    "province": "فارس",
    "county": "شیراز",
    "latitude": 29.606,
    "longitude": 52.5378,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4911",
    "sourceId": "4911",
    "name": "شیراز6",
    "province": "فارس",
    "county": "شیراز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4912",
    "sourceId": "4912",
    "name": "شهر صدرا",
    "province": "فارس",
    "county": "شیراز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4913",
    "sourceId": "4913",
    "name": "داریان",
    "province": "فارس",
    "county": "شیراز",
    "latitude": 29.5601,
    "longitude": 52.9223,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4914",
    "sourceId": "4914",
    "name": "خانه زنیان",
    "province": "فارس",
    "county": "شیراز",
    "latitude": 29.6717,
    "longitude": 52.152,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4915",
    "sourceId": "4915",
    "name": "ششده",
    "province": "فارس",
    "county": "فسا",
    "latitude": 28.9486,
    "longitude": 53.9955,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4916",
    "sourceId": "4916",
    "name": "قره بلاغ",
    "province": "فارس",
    "county": "فسا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4917",
    "sourceId": "4917",
    "name": "زاهدشهر",
    "province": "فارس",
    "county": "فسا",
    "latitude": 28.7484,
    "longitude": 53.8041,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4918",
    "sourceId": "4918",
    "name": "میانشهر",
    "province": "فارس",
    "county": "فسا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4919",
    "sourceId": "4919",
    "name": "فسا",
    "province": "فارس",
    "county": "فسا",
    "latitude": 28.9366,
    "longitude": 53.6511,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4920",
    "sourceId": "4920",
    "name": "نوبندگان",
    "province": "فارس",
    "county": "فسا",
    "latitude": 28.8546,
    "longitude": 53.8259,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4921",
    "sourceId": "4921",
    "name": "فیروزآباد",
    "province": "فارس",
    "county": "فیروزآباد",
    "latitude": 28.8456,
    "longitude": 52.5727,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4922",
    "sourceId": "4922",
    "name": "میمند",
    "province": "فارس",
    "county": "فیروزآباد",
    "latitude": 28.8666,
    "longitude": 52.7485,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4923",
    "sourceId": "4923",
    "name": "بالاده",
    "province": "فارس",
    "county": "کازرون",
    "latitude": 27.4023,
    "longitude": 53.579,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4924",
    "sourceId": "4924",
    "name": "کنارتخته",
    "province": "فارس",
    "county": "کازرون",
    "latitude": 29.5328,
    "longitude": 51.3961,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4925",
    "sourceId": "4925",
    "name": "کازرون",
    "province": "فارس",
    "county": "کازرون",
    "latitude": 29.6203,
    "longitude": 51.6521,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4926",
    "sourceId": "4926",
    "name": "خشت",
    "province": "فارس",
    "county": "کازرون",
    "latitude": 29.5679,
    "longitude": 51.3395,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4927",
    "sourceId": "4927",
    "name": "لار",
    "province": "فارس",
    "county": "لارستان",
    "latitude": 27.6619,
    "longitude": 54.323,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4928",
    "sourceId": "4928",
    "name": "لطیفی",
    "province": "فارس",
    "county": "لارستان",
    "latitude": 27.6901,
    "longitude": 54.3871,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4929",
    "sourceId": "4929",
    "name": "خور",
    "province": "فارس",
    "county": "لارستان",
    "latitude": 27.6459,
    "longitude": 54.3454,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4930",
    "sourceId": "4930",
    "name": "دهکویه",
    "province": "فارس",
    "county": "لارستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4931",
    "sourceId": "4931",
    "name": "بیرم",
    "province": "فارس",
    "county": "لارستان",
    "latitude": 27.4299,
    "longitude": 53.5141,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4932",
    "sourceId": "4932",
    "name": "بنارویه",
    "province": "فارس",
    "county": "لارستان",
    "latitude": 28.0833,
    "longitude": 54.0468,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4933",
    "sourceId": "4933",
    "name": "عماد شهر",
    "province": "فارس",
    "county": "لارستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4934",
    "sourceId": "4934",
    "name": "کامفیروز",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": 30.3223,
    "longitude": 52.1933,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4935",
    "sourceId": "4935",
    "name": "فتح آباد",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4936",
    "sourceId": "4936",
    "name": "مرودشت",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": 29.8763,
    "longitude": 52.8063,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4937",
    "sourceId": "4937",
    "name": "زنگی آباد",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4938",
    "sourceId": "4938",
    "name": "رامجرد",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": 30.0755,
    "longitude": 52.5926,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4939",
    "sourceId": "4939",
    "name": "سیدان",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": 30.0045,
    "longitude": 53.006,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4940",
    "sourceId": "4940",
    "name": "فاروق",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4941",
    "sourceId": "4941",
    "name": "خانیمن",
    "province": "فارس",
    "county": "مرودشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4942",
    "sourceId": "4942",
    "name": "بابامنیر",
    "province": "فارس",
    "county": "ممسنی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4943",
    "sourceId": "4943",
    "name": "نورآباد",
    "province": "فارس",
    "county": "ممسنی",
    "latitude": 30.1154,
    "longitude": 51.523,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4944",
    "sourceId": "4944",
    "name": "خومه زار",
    "province": "فارس",
    "county": "ممسنی",
    "latitude": 30.009,
    "longitude": 51.5738,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4945",
    "sourceId": "4945",
    "name": "مشکان",
    "province": "فارس",
    "county": "نی ریز",
    "latitude": 29.4765,
    "longitude": 54.3343,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4946",
    "sourceId": "4946",
    "name": "نی ریز",
    "province": "فارس",
    "county": "نی ریز",
    "latitude": 29.1732,
    "longitude": 54.566,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4947",
    "sourceId": "4947",
    "name": "قطرویه",
    "province": "فارس",
    "county": "نی ریز",
    "latitude": 29.1461,
    "longitude": 54.7027,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4948",
    "sourceId": "4948",
    "name": "لامرد",
    "province": "فارس",
    "county": "لامرد",
    "latitude": 27.3334,
    "longitude": 53.1816,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4949",
    "sourceId": "4949",
    "name": "اشکنان",
    "province": "فارس",
    "county": "لامرد",
    "latitude": 27.2276,
    "longitude": 53.606,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4950",
    "sourceId": "4950",
    "name": "اهل",
    "province": "فارس",
    "county": "لامرد",
    "latitude": 27.2112,
    "longitude": 53.6588,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4951",
    "sourceId": "4951",
    "name": "علامرودشت",
    "province": "فارس",
    "county": "لامرد",
    "latitude": 27.6248,
    "longitude": 52.9976,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4952",
    "sourceId": "4952",
    "name": "چاه ورز",
    "province": "فارس",
    "county": "لامرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4953",
    "sourceId": "4953",
    "name": "خیرگو",
    "province": "فارس",
    "county": "لامرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4954",
    "sourceId": "4954",
    "name": "بوانات",
    "province": "فارس",
    "county": "بوانات",
    "latitude": 30.4739,
    "longitude": 53.6228,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4955",
    "sourceId": "4955",
    "name": "مزایجان",
    "province": "فارس",
    "county": "بوانات",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4956",
    "sourceId": "4956",
    "name": "ارسنجان",
    "province": "فارس",
    "county": "ارسنجان",
    "latitude": 29.915,
    "longitude": 53.309,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4957",
    "sourceId": "4957",
    "name": "قادرآباد",
    "province": "فارس",
    "county": "خرم بید",
    "latitude": 30.2742,
    "longitude": 53.2687,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4958",
    "sourceId": "4958",
    "name": "صفاشهر",
    "province": "فارس",
    "county": "خرم بید",
    "latitude": 30.6114,
    "longitude": 53.1913,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4959",
    "sourceId": "4959",
    "name": "شهرپیر",
    "province": "فارس",
    "county": "زرین دشت",
    "latitude": 28.2499,
    "longitude": 54.3298,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4960",
    "sourceId": "4960",
    "name": "حاجی آباد",
    "province": "فارس",
    "county": "زرین دشت",
    "latitude": 28.3591,
    "longitude": 54.4207,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4961",
    "sourceId": "4961",
    "name": "دبیران",
    "province": "فارس",
    "county": "زرین دشت",
    "latitude": 28.4064,
    "longitude": 54.1884,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4962",
    "sourceId": "4962",
    "name": "افزر",
    "province": "فارس",
    "county": "قیرو کارزین",
    "latitude": 28.3468,
    "longitude": 52.9665,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4963",
    "sourceId": "4963",
    "name": "قیر",
    "province": "فارس",
    "county": "قیرو کارزین",
    "latitude": 28.4828,
    "longitude": 53.0358,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4964",
    "sourceId": "4964",
    "name": "امام شهر",
    "province": "فارس",
    "county": "قیرو کارزین",
    "latitude": 28.4467,
    "longitude": 53.1529,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4965",
    "sourceId": "4965",
    "name": "مبارک آباد دیز",
    "province": "فارس",
    "county": "قیرو کارزین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4966",
    "sourceId": "4966",
    "name": "کارزین/فتح آباد",
    "province": "فارس",
    "county": "قیرو کارزین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4967",
    "sourceId": "4967",
    "name": "گله دار",
    "province": "فارس",
    "county": "مهر",
    "latitude": 30.3554,
    "longitude": 53.3928,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4968",
    "sourceId": "4968",
    "name": "فال",
    "province": "فارس",
    "county": "مهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4969",
    "sourceId": "4969",
    "name": "مهر",
    "province": "فارس",
    "county": "مهر",
    "latitude": 27.5515,
    "longitude": 52.8821,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4970",
    "sourceId": "4970",
    "name": "وراوی",
    "province": "فارس",
    "county": "مهر",
    "latitude": 27.4669,
    "longitude": 53.0501,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4971",
    "sourceId": "4971",
    "name": "خوزی",
    "province": "فارس",
    "county": "مهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4972",
    "sourceId": "4972",
    "name": "اسیر",
    "province": "فارس",
    "county": "مهر",
    "latitude": 27.7254,
    "longitude": 52.6648,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4973",
    "sourceId": "4973",
    "name": "فراشبند",
    "province": "فارس",
    "county": "فراشبند",
    "latitude": 28.8554,
    "longitude": 52.0946,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4974",
    "sourceId": "4974",
    "name": "نوجین",
    "province": "فارس",
    "county": "فراشبند",
    "latitude": 29.1225,
    "longitude": 52.0151,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4975",
    "sourceId": "4975",
    "name": "دهرم",
    "province": "فارس",
    "county": "فراشبند",
    "latitude": 28.4921,
    "longitude": 52.3037,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4976",
    "sourceId": "4976",
    "name": "سعادت شهر",
    "province": "فارس",
    "county": "پاسارگاد",
    "latitude": 30.0798,
    "longitude": 53.1358,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4977",
    "sourceId": "4977",
    "name": "مادر سلیمان",
    "province": "فارس",
    "county": "پاسارگاد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4978",
    "sourceId": "4978",
    "name": "محمله",
    "province": "فارس",
    "county": "خنج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4979",
    "sourceId": "4979",
    "name": "خنج",
    "province": "فارس",
    "county": "خنج",
    "latitude": 27.8899,
    "longitude": 53.4368,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4980",
    "sourceId": "4980",
    "name": "کوهنجان",
    "province": "فارس",
    "county": "سروستان",
    "latitude": 29.2306,
    "longitude": 52.9562,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4981",
    "sourceId": "4981",
    "name": "سروستان",
    "province": "فارس",
    "county": "سروستان",
    "latitude": 29.2722,
    "longitude": 53.2216,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4982",
    "sourceId": "4982",
    "name": "کوپن",
    "province": "فارس",
    "county": "رستم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4983",
    "sourceId": "4983",
    "name": "مصیری",
    "province": "فارس",
    "county": "رستم",
    "latitude": 30.2433,
    "longitude": 51.5274,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4984",
    "sourceId": "4984",
    "name": "گراش",
    "province": "فارس",
    "county": "گراش",
    "latitude": 27.6702,
    "longitude": 54.1378,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4985",
    "sourceId": "4985",
    "name": "ارد",
    "province": "فارس",
    "county": "گراش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4986",
    "sourceId": "4986",
    "name": "اکبرآباد",
    "province": "فارس",
    "county": "کوار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4987",
    "sourceId": "4987",
    "name": "مظفری",
    "province": "فارس",
    "county": "کوار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4988",
    "sourceId": "4988",
    "name": "کوار",
    "province": "فارس",
    "county": "کوار",
    "latitude": 29.2003,
    "longitude": 52.6926,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4989",
    "sourceId": "4989",
    "name": "طسوج",
    "province": "فارس",
    "county": "کوار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4990",
    "sourceId": "4990",
    "name": "سلطان شهر",
    "province": "فارس",
    "county": "خرامه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4991",
    "sourceId": "4991",
    "name": "خرامه",
    "province": "فارس",
    "county": "خرامه",
    "latitude": 29.4983,
    "longitude": 53.3122,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4992",
    "sourceId": "4992",
    "name": "معزآباد جابری",
    "province": "فارس",
    "county": "خرامه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4993",
    "sourceId": "4993",
    "name": "خیرآباد",
    "province": "فارس",
    "county": "خرامه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4994",
    "sourceId": "4994",
    "name": "زرقان",
    "province": "فارس",
    "county": "زرقان",
    "latitude": 29.7743,
    "longitude": 52.7216,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4995",
    "sourceId": "4995",
    "name": "لپویی",
    "province": "فارس",
    "county": "زرقان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4996",
    "sourceId": "4996",
    "name": "رحمت آباد",
    "province": "فارس",
    "county": "زرقان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-4997",
    "sourceId": "4997",
    "name": "بیضا",
    "province": "فارس",
    "county": "بیضاء",
    "latitude": 30.0084,
    "longitude": 52.3584,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4998",
    "sourceId": "4998",
    "name": "حسامی",
    "province": "فارس",
    "county": "سرچهان",
    "latitude": 29.9694,
    "longitude": 53.8738,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-4999",
    "sourceId": "4999",
    "name": "کره ای",
    "province": "فارس",
    "county": "سرچهان",
    "latitude": 29.5939,
    "longitude": 51.3789,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5000",
    "sourceId": "5000",
    "name": "باغ صفا",
    "province": "فارس",
    "county": "سرچهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5001",
    "sourceId": "5001",
    "name": "توجردی",
    "province": "فارس",
    "county": "سرچهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5002",
    "sourceId": "5002",
    "name": "قایمیه",
    "province": "فارس",
    "county": "کوه چنار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5003",
    "sourceId": "5003",
    "name": "نودان",
    "province": "فارس",
    "county": "کوه چنار",
    "latitude": 29.8019,
    "longitude": 51.6936,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5004",
    "sourceId": "5004",
    "name": "باب انار",
    "province": "فارس",
    "county": "خفر",
    "latitude": 28.967,
    "longitude": 53.2128,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5005",
    "sourceId": "5005",
    "name": "خاوران",
    "province": "فارس",
    "county": "خفر",
    "latitude": 28.9378,
    "longitude": 53.3148,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5006",
    "sourceId": "5006",
    "name": "خواجه جمالی",
    "province": "فارس",
    "county": "بختگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5007",
    "sourceId": "5007",
    "name": "آباده طشک",
    "province": "فارس",
    "county": "بختگان",
    "latitude": 29.8078,
    "longitude": 53.7269,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5008",
    "sourceId": "5008",
    "name": "تم شولی",
    "province": "فارس",
    "county": "بختگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5009",
    "sourceId": "5009",
    "name": "اوز",
    "province": "فارس",
    "county": "اوز",
    "latitude": 27.7625,
    "longitude": 54.0051,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5010",
    "sourceId": "5010",
    "name": "کوره",
    "province": "فارس",
    "county": "اوز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5011",
    "sourceId": "5011",
    "name": "بیدشهر",
    "province": "فارس",
    "county": "اوز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5012",
    "sourceId": "5012",
    "name": "جویم",
    "province": "فارس",
    "county": "جویم",
    "latitude": 28.2599,
    "longitude": 53.9806,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5013",
    "sourceId": "5013",
    "name": "بلغان",
    "province": "فارس",
    "county": "جویم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5014",
    "sourceId": "5014",
    "name": "بافت",
    "province": "کرمان",
    "county": "بافت",
    "latitude": 29.2356,
    "longitude": 56.6059,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5015",
    "sourceId": "5015",
    "name": "بزنجان",
    "province": "کرمان",
    "county": "بافت",
    "latitude": 29.2513,
    "longitude": 56.6995,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5016",
    "sourceId": "5016",
    "name": "کشکوییه",
    "province": "کرمان",
    "county": "بافت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5017",
    "sourceId": "5017",
    "name": "بم",
    "province": "کرمان",
    "county": "بم",
    "latitude": 29.106,
    "longitude": 58.3566,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5018",
    "sourceId": "5018",
    "name": "بروات",
    "province": "کرمان",
    "county": "بم",
    "latitude": 29.0662,
    "longitude": 58.4045,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5019",
    "sourceId": "5019",
    "name": "دهبکری",
    "province": "کرمان",
    "county": "بم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5020",
    "sourceId": "5020",
    "name": "درب بهشت",
    "province": "کرمان",
    "county": "جیرفت",
    "latitude": 29.2332,
    "longitude": 57.3372,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5021",
    "sourceId": "5021",
    "name": "جبالبارز",
    "province": "کرمان",
    "county": "جیرفت",
    "latitude": 28.9071,
    "longitude": 57.8852,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5022",
    "sourceId": "5022",
    "name": "جیرفت",
    "province": "کرمان",
    "county": "جیرفت",
    "latitude": 28.6697,
    "longitude": 57.7373,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5023",
    "sourceId": "5023",
    "name": "علی آباد",
    "province": "کرمان",
    "county": "جیرفت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5024",
    "sourceId": "5024",
    "name": "بلوک",
    "province": "کرمان",
    "county": "جیرفت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5025",
    "sourceId": "5025",
    "name": "رفسنجان",
    "province": "کرمان",
    "county": "رفسنجان",
    "latitude": 30.4022,
    "longitude": 55.9942,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5026",
    "sourceId": "5026",
    "name": "مس سرچشمه",
    "province": "کرمان",
    "county": "رفسنجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5027",
    "sourceId": "5027",
    "name": "کشکوییه",
    "province": "کرمان",
    "county": "رفسنجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5028",
    "sourceId": "5028",
    "name": "بهرمان",
    "province": "کرمان",
    "county": "رفسنجان",
    "latitude": 30.9035,
    "longitude": 55.7289,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5029",
    "sourceId": "5029",
    "name": "جوادیه الهیه",
    "province": "کرمان",
    "county": "رفسنجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5030",
    "sourceId": "5030",
    "name": "صفاییه",
    "province": "کرمان",
    "county": "رفسنجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5031",
    "sourceId": "5031",
    "name": "زرند",
    "province": "کرمان",
    "county": "زرند",
    "latitude": 30.8135,
    "longitude": 56.5672,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5032",
    "sourceId": "5032",
    "name": "خانوک",
    "province": "کرمان",
    "county": "زرند",
    "latitude": 30.7174,
    "longitude": 56.7759,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5033",
    "sourceId": "5033",
    "name": "ریحان",
    "province": "کرمان",
    "county": "زرند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5034",
    "sourceId": "5034",
    "name": "یزدان شهر",
    "province": "کرمان",
    "county": "زرند",
    "latitude": 30.8629,
    "longitude": 56.3616,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5035",
    "sourceId": "5035",
    "name": "سیریز",
    "province": "کرمان",
    "county": "زرند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5036",
    "sourceId": "5036",
    "name": "سیرجان",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": 29.4491,
    "longitude": 55.6724,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5037",
    "sourceId": "5037",
    "name": "نجف شهر",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": 29.3897,
    "longitude": 55.7203,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5038",
    "sourceId": "5038",
    "name": "پاریز",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": 29.8735,
    "longitude": 55.7493,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5039",
    "sourceId": "5039",
    "name": "هماشهر",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": 29.6491,
    "longitude": 55.8198,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5040",
    "sourceId": "5040",
    "name": "خواجو شهر",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5041",
    "sourceId": "5041",
    "name": "زیدآباد",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": 29.6004,
    "longitude": 55.5368,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5042",
    "sourceId": "5042",
    "name": "بلورد",
    "province": "کرمان",
    "county": "سیرجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5043",
    "sourceId": "5043",
    "name": "شهربابک",
    "province": "کرمان",
    "county": "شهربابک",
    "latitude": 30.2624,
    "longitude": 54.9222,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5044",
    "sourceId": "5044",
    "name": "خورسند",
    "province": "کرمان",
    "county": "شهربابک",
    "latitude": 30.1558,
    "longitude": 55.0863,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5045",
    "sourceId": "5045",
    "name": "خاتون آباد",
    "province": "کرمان",
    "county": "شهربابک",
    "latitude": 30.0077,
    "longitude": 55.4205,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5046",
    "sourceId": "5046",
    "name": "جوزم",
    "province": "کرمان",
    "county": "شهربابک",
    "latitude": 30.5168,
    "longitude": 55.0329,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5047",
    "sourceId": "5047",
    "name": "دهج",
    "province": "کرمان",
    "county": "شهربابک",
    "latitude": 30.6908,
    "longitude": 54.8777,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5048",
    "sourceId": "5048",
    "name": "شهداد",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.4196,
    "longitude": 57.7024,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5049",
    "sourceId": "5049",
    "name": "اندوهجرد",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.2315,
    "longitude": 57.7514,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5050",
    "sourceId": "5050",
    "name": "گلباف",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 29.884,
    "longitude": 57.7324,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5051",
    "sourceId": "5051",
    "name": "جوپار",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.0603,
    "longitude": 57.1108,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5052",
    "sourceId": "5052",
    "name": "ماهان",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.0536,
    "longitude": 57.2883,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5053",
    "sourceId": "5053",
    "name": "محی آباد",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.4919,
    "longitude": 55.9598,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5054",
    "sourceId": "5054",
    "name": "کرمان",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.2852,
    "longitude": 57.0648,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5055",
    "sourceId": "5055",
    "name": "باغین",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.1871,
    "longitude": 56.8177,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5056",
    "sourceId": "5056",
    "name": "زنگی آباد",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.4103,
    "longitude": 56.9155,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5057",
    "sourceId": "5057",
    "name": "اختیارآباد",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.3277,
    "longitude": 56.9247,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5058",
    "sourceId": "5058",
    "name": "راین",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 29.5981,
    "longitude": 57.4365,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5059",
    "sourceId": "5059",
    "name": "چترود",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.6012,
    "longitude": 56.9088,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5060",
    "sourceId": "5060",
    "name": "کاظم آباد",
    "province": "کرمان",
    "county": "کرمان",
    "latitude": 30.5674,
    "longitude": 56.8441,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5061",
    "sourceId": "5061",
    "name": "کهنوج",
    "province": "کرمان",
    "county": "کهنوج",
    "latitude": 27.9502,
    "longitude": 57.7026,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5062",
    "sourceId": "5062",
    "name": "ده کهان",
    "province": "کرمان",
    "county": "کهنوج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5063",
    "sourceId": "5063",
    "name": "چاه مرید",
    "province": "کرمان",
    "county": "کهنوج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5064",
    "sourceId": "5064",
    "name": "بردسیر",
    "province": "کرمان",
    "county": "بردسیر",
    "latitude": 29.9284,
    "longitude": 56.5717,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5065",
    "sourceId": "5065",
    "name": "دشتکار",
    "province": "کرمان",
    "county": "بردسیر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5066",
    "sourceId": "5066",
    "name": "لاله زار",
    "province": "کرمان",
    "county": "بردسیر",
    "latitude": 29.4031,
    "longitude": 56.8147,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5067",
    "sourceId": "5067",
    "name": "گلزار",
    "province": "کرمان",
    "county": "بردسیر",
    "latitude": 29.7111,
    "longitude": 57.0373,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5068",
    "sourceId": "5068",
    "name": "نگار",
    "province": "کرمان",
    "county": "بردسیر",
    "latitude": 29.8575,
    "longitude": 56.8004,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5069",
    "sourceId": "5069",
    "name": "هجدک",
    "province": "کرمان",
    "county": "راور",
    "latitude": 30.7594,
    "longitude": 57.004,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5070",
    "sourceId": "5070",
    "name": "راور",
    "province": "کرمان",
    "county": "راور",
    "latitude": 31.2677,
    "longitude": 56.807,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5071",
    "sourceId": "5071",
    "name": "عنبرآباد",
    "province": "کرمان",
    "county": "عنبرآباد",
    "latitude": 28.4779,
    "longitude": 57.8441,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5072",
    "sourceId": "5072",
    "name": "دوساری",
    "province": "کرمان",
    "county": "عنبرآباد",
    "latitude": 28.4292,
    "longitude": 57.9424,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5073",
    "sourceId": "5073",
    "name": "مردهک",
    "province": "کرمان",
    "county": "عنبرآباد",
    "latitude": 28.3517,
    "longitude": 58.1587,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5074",
    "sourceId": "5074",
    "name": "منوجان",
    "province": "کرمان",
    "county": "منوجان",
    "latitude": 27.4015,
    "longitude": 57.495,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5075",
    "sourceId": "5075",
    "name": "نودژ",
    "province": "کرمان",
    "county": "منوجان",
    "latitude": 27.5267,
    "longitude": 57.4575,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5076",
    "sourceId": "5076",
    "name": "کیانشهر",
    "province": "کرمان",
    "county": "کوهبنان",
    "latitude": 31.1555,
    "longitude": 56.3803,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5077",
    "sourceId": "5077",
    "name": "کوهبنان",
    "province": "کرمان",
    "county": "کوهبنان",
    "latitude": 31.4101,
    "longitude": 56.2826,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5078",
    "sourceId": "5078",
    "name": "رودبار",
    "province": "کرمان",
    "county": "رودبارجنوب",
    "latitude": 28.0339,
    "longitude": 57.9921,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5079",
    "sourceId": "5079",
    "name": "چاه دادخدا",
    "province": "کرمان",
    "county": "قلعه گنج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5080",
    "sourceId": "5080",
    "name": "رمشک",
    "province": "کرمان",
    "county": "قلعه گنج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5081",
    "sourceId": "5081",
    "name": "قلعه گنج",
    "province": "کرمان",
    "county": "قلعه گنج",
    "latitude": 27.5239,
    "longitude": 57.8771,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5082",
    "sourceId": "5082",
    "name": "رحمت آباد",
    "province": "کرمان",
    "county": "ریگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5083",
    "sourceId": "5083",
    "name": "عباس آباد سردار",
    "province": "کرمان",
    "county": "ریگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5084",
    "sourceId": "5084",
    "name": "محمدآباد",
    "province": "کرمان",
    "county": "ریگان",
    "latitude": 28.4236,
    "longitude": 56.3368,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5085",
    "sourceId": "5085",
    "name": "رابر",
    "province": "کرمان",
    "county": "رابر",
    "latitude": 29.2908,
    "longitude": 56.9142,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5086",
    "sourceId": "5086",
    "name": "هنزا",
    "province": "کرمان",
    "county": "رابر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5087",
    "sourceId": "5087",
    "name": "فهرج",
    "province": "کرمان",
    "county": "فهرج",
    "latitude": 28.9455,
    "longitude": 58.8845,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5088",
    "sourceId": "5088",
    "name": "دهنو اسلام آباد",
    "province": "کرمان",
    "county": "فهرج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5089",
    "sourceId": "5089",
    "name": "انار",
    "province": "کرمان",
    "county": "انار",
    "latitude": 30.8723,
    "longitude": 55.2716,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5090",
    "sourceId": "5090",
    "name": "امین شهر",
    "province": "کرمان",
    "county": "انار",
    "latitude": 30.842,
    "longitude": 55.3413,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5091",
    "sourceId": "5091",
    "name": "نرماشیر",
    "province": "کرمان",
    "county": "نرماشیر",
    "latitude": 28.9514,
    "longitude": 58.6963,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5092",
    "sourceId": "5092",
    "name": "نظام شهر",
    "province": "کرمان",
    "county": "نرماشیر",
    "latitude": 28.9163,
    "longitude": 58.5497,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5093",
    "sourceId": "5093",
    "name": "فاریاب",
    "province": "کرمان",
    "county": "فاریاب",
    "latitude": 28.0958,
    "longitude": 57.2287,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5094",
    "sourceId": "5094",
    "name": "پاسفید",
    "province": "کرمان",
    "county": "فاریاب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5095",
    "sourceId": "5095",
    "name": "ارزوییه",
    "province": "کرمان",
    "county": "ارزوییه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5096",
    "sourceId": "5096",
    "name": "علی آباد",
    "province": "کرمان",
    "county": "ارزوییه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5097",
    "sourceId": "5097",
    "name": "گنبکی",
    "province": "کرمان",
    "county": "گنبکی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5098",
    "sourceId": "5098",
    "name": "زهکلوت",
    "province": "کرمان",
    "county": "جازموریان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5099",
    "sourceId": "5099",
    "name": "تایباد",
    "province": "خراسان رضوی",
    "county": "تایباد",
    "latitude": 34.7402,
    "longitude": 60.7755,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5100",
    "sourceId": "5100",
    "name": "کاریز",
    "province": "خراسان رضوی",
    "county": "تایباد",
    "latitude": 34.8128,
    "longitude": 60.8242,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5101",
    "sourceId": "5101",
    "name": "مشهد ریزه",
    "province": "خراسان رضوی",
    "county": "تایباد",
    "latitude": 34.7488,
    "longitude": 60.6447,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5102",
    "sourceId": "5102",
    "name": "بایک",
    "province": "خراسان رضوی",
    "county": "تربت حیدریه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5103",
    "sourceId": "5103",
    "name": "کدکن",
    "province": "خراسان رضوی",
    "county": "تربت حیدریه",
    "latitude": 35.5856,
    "longitude": 58.8787,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5104",
    "sourceId": "5104",
    "name": "تربت حیدریه",
    "province": "خراسان رضوی",
    "county": "تربت حیدریه",
    "latitude": 35.2741,
    "longitude": 59.2194,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5105",
    "sourceId": "5105",
    "name": "نسر",
    "province": "خراسان رضوی",
    "county": "تربت حیدریه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5106",
    "sourceId": "5106",
    "name": "رباط سنگ",
    "province": "خراسان رضوی",
    "county": "تربت حیدریه",
    "latitude": 35.5461,
    "longitude": 59.1938,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5107",
    "sourceId": "5107",
    "name": "تربت جام",
    "province": "خراسان رضوی",
    "county": "تربت جام",
    "latitude": 35.2433,
    "longitude": 60.6263,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5108",
    "sourceId": "5108",
    "name": "نصرآباد",
    "province": "خراسان رضوی",
    "county": "تربت جام",
    "latitude": 34.8177,
    "longitude": 59.825,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5109",
    "sourceId": "5109",
    "name": "احمدآباد صولت",
    "province": "خراسان رضوی",
    "county": "تربت جام",
    "latitude": 34.6923,
    "longitude": 60.5235,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5110",
    "sourceId": "5110",
    "name": "نیل شهر",
    "province": "خراسان رضوی",
    "county": "تربت جام",
    "latitude": 35.1225,
    "longitude": 60.7736,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5111",
    "sourceId": "5111",
    "name": "سمیع آباد",
    "province": "خراسان رضوی",
    "county": "تربت جام",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5112",
    "sourceId": "5112",
    "name": "چاپشلو",
    "province": "خراسان رضوی",
    "county": "درگز",
    "latitude": 37.3515,
    "longitude": 59.0775,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5113",
    "sourceId": "5113",
    "name": "لطف آباد",
    "province": "خراسان رضوی",
    "county": "درگز",
    "latitude": 37.5179,
    "longitude": 59.341,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5114",
    "sourceId": "5114",
    "name": "درگز",
    "province": "خراسان رضوی",
    "county": "درگز",
    "latitude": 37.447,
    "longitude": 59.1065,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5115",
    "sourceId": "5115",
    "name": "نوخندان",
    "province": "خراسان رضوی",
    "county": "درگز",
    "latitude": 37.5201,
    "longitude": 58.9893,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5116",
    "sourceId": "5116",
    "name": "روداب",
    "province": "خراسان رضوی",
    "county": "سبزوار",
    "latitude": 36.0214,
    "longitude": 57.3114,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5117",
    "sourceId": "5117",
    "name": "سبزوار",
    "province": "خراسان رضوی",
    "county": "سبزوار",
    "latitude": 36.2134,
    "longitude": 57.6809,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5118",
    "sourceId": "5118",
    "name": "سبزوار1",
    "province": "خراسان رضوی",
    "county": "سبزوار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5119",
    "sourceId": "5119",
    "name": "سبزوار2",
    "province": "خراسان رضوی",
    "county": "سبزوار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5120",
    "sourceId": "5120",
    "name": "باجگیران",
    "province": "خراسان رضوی",
    "county": "قوچان",
    "latitude": 37.6219,
    "longitude": 58.4183,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5121",
    "sourceId": "5121",
    "name": "مزرج",
    "province": "خراسان رضوی",
    "county": "قوچان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5122",
    "sourceId": "5122",
    "name": "قوچان",
    "province": "خراسان رضوی",
    "county": "قوچان",
    "latitude": 37.1061,
    "longitude": 58.5087,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5123",
    "sourceId": "5123",
    "name": "آلماجق",
    "province": "خراسان رضوی",
    "county": "قوچان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5124",
    "sourceId": "5124",
    "name": "شهر کهنه",
    "province": "خراسان رضوی",
    "county": "قوچان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5125",
    "sourceId": "5125",
    "name": "کاشمر",
    "province": "خراسان رضوی",
    "county": "کاشمر",
    "latitude": 35.2447,
    "longitude": 58.4641,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5126",
    "sourceId": "5126",
    "name": "فرگ قلعه",
    "province": "خراسان رضوی",
    "county": "کاشمر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5127",
    "sourceId": "5127",
    "name": "بیدخت",
    "province": "خراسان رضوی",
    "county": "گناباد",
    "latitude": 34.3463,
    "longitude": 58.7573,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5128",
    "sourceId": "5128",
    "name": "گناباد",
    "province": "خراسان رضوی",
    "county": "گناباد",
    "latitude": 34.3528,
    "longitude": 58.6832,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5129",
    "sourceId": "5129",
    "name": "روشناوند",
    "province": "خراسان رضوی",
    "county": "گناباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5130",
    "sourceId": "5130",
    "name": "کاخک",
    "province": "خراسان رضوی",
    "county": "گناباد",
    "latitude": 34.149,
    "longitude": 58.6415,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5131",
    "sourceId": "5131",
    "name": "ملک آباد",
    "province": "خراسان رضوی",
    "county": "مشهد",
    "latitude": 35.9991,
    "longitude": 59.5918,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5132",
    "sourceId": "5132",
    "name": "مشهد",
    "province": "خراسان رضوی",
    "county": "مشهد",
    "latitude": 36.2975,
    "longitude": 59.6059,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5133",
    "sourceId": "5133",
    "name": "مشهد ثامن",
    "province": "خراسان رضوی",
    "county": "مشهد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5134",
    "sourceId": "5134",
    "name": "رضویه",
    "province": "خراسان رضوی",
    "county": "مشهد",
    "latitude": 36.2065,
    "longitude": 59.7698,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5135",
    "sourceId": "5135",
    "name": "چکنه",
    "province": "خراسان رضوی",
    "county": "نیشابور",
    "latitude": 36.818,
    "longitude": 58.5035,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5136",
    "sourceId": "5136",
    "name": "نیشابور",
    "province": "خراسان رضوی",
    "county": "نیشابور",
    "latitude": 36.2106,
    "longitude": 58.7922,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5137",
    "sourceId": "5137",
    "name": "بار",
    "province": "خراسان رضوی",
    "county": "نیشابور",
    "latitude": 36.4897,
    "longitude": 58.7162,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5138",
    "sourceId": "5138",
    "name": "چناران",
    "province": "خراسان رضوی",
    "county": "چناران",
    "latitude": 36.6484,
    "longitude": 59.1185,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5139",
    "sourceId": "5139",
    "name": "رادکان",
    "province": "خراسان رضوی",
    "county": "چناران",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5140",
    "sourceId": "5140",
    "name": "سیدآباد",
    "province": "خراسان رضوی",
    "county": "چناران",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5141",
    "sourceId": "5141",
    "name": "سنگان",
    "province": "خراسان رضوی",
    "county": "خواف",
    "latitude": 34.3995,
    "longitude": 60.2571,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5142",
    "sourceId": "5142",
    "name": "خواف",
    "province": "خراسان رضوی",
    "county": "خواف",
    "latitude": 34.5723,
    "longitude": 60.144,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5143",
    "sourceId": "5143",
    "name": "نشتیفان",
    "province": "خراسان رضوی",
    "county": "خواف",
    "latitude": 34.4337,
    "longitude": 60.1778,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5144",
    "sourceId": "5144",
    "name": "قاسم آباد",
    "province": "خراسان رضوی",
    "county": "خواف",
    "latitude": 34.3584,
    "longitude": 59.8613,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5145",
    "sourceId": "5145",
    "name": "سده",
    "province": "خراسان رضوی",
    "county": "خواف",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5146",
    "sourceId": "5146",
    "name": "سلامی",
    "province": "خراسان رضوی",
    "county": "خواف",
    "latitude": 34.7448,
    "longitude": 59.9786,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5147",
    "sourceId": "5147",
    "name": "مزدآوند",
    "province": "خراسان رضوی",
    "county": "سرخس",
    "latitude": 36.1557,
    "longitude": 60.5292,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5148",
    "sourceId": "5148",
    "name": "سرخس",
    "province": "خراسان رضوی",
    "county": "سرخس",
    "latitude": 36.5399,
    "longitude": 61.1564,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5149",
    "sourceId": "5149",
    "name": "قلندر آباد",
    "province": "خراسان رضوی",
    "county": "فریمان",
    "latitude": 35.5994,
    "longitude": 59.9499,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5150",
    "sourceId": "5150",
    "name": "سفید سنگ",
    "province": "خراسان رضوی",
    "county": "فریمان",
    "latitude": 35.6961,
    "longitude": 60.2668,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5151",
    "sourceId": "5151",
    "name": "فریمان",
    "province": "خراسان رضوی",
    "county": "فریمان",
    "latitude": 35.7012,
    "longitude": 59.8465,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5152",
    "sourceId": "5152",
    "name": "فرهادگرد",
    "province": "خراسان رضوی",
    "county": "فریمان",
    "latitude": 35.7665,
    "longitude": 59.7345,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5153",
    "sourceId": "5153",
    "name": "انابد",
    "province": "خراسان رضوی",
    "county": "بردسکن",
    "latitude": 35.2519,
    "longitude": 57.8097,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5154",
    "sourceId": "5154",
    "name": "بردسکن",
    "province": "خراسان رضوی",
    "county": "بردسکن",
    "latitude": 35.2611,
    "longitude": 57.9685,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5155",
    "sourceId": "5155",
    "name": "شهرآباد",
    "province": "خراسان رضوی",
    "county": "بردسکن",
    "latitude": 35.1491,
    "longitude": 57.9357,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5156",
    "sourceId": "5156",
    "name": "جنگل",
    "province": "خراسان رضوی",
    "county": "رشتخوار",
    "latitude": 34.7033,
    "longitude": 59.2228,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5157",
    "sourceId": "5157",
    "name": "رشتخوار",
    "province": "خراسان رضوی",
    "county": "رشتخوار",
    "latitude": 34.9751,
    "longitude": 59.6246,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5158",
    "sourceId": "5158",
    "name": "چنار",
    "province": "خراسان رضوی",
    "county": "کلات",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5159",
    "sourceId": "5159",
    "name": "شهر زو",
    "province": "خراسان رضوی",
    "county": "کلات",
    "latitude": 36.9812,
    "longitude": 59.5434,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5160",
    "sourceId": "5160",
    "name": "کلات",
    "province": "خراسان رضوی",
    "county": "کلات",
    "latitude": 36.9954,
    "longitude": 59.7642,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5161",
    "sourceId": "5161",
    "name": "حسن آباد",
    "province": "خراسان رضوی",
    "county": "کلات",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5162",
    "sourceId": "5162",
    "name": "کندر",
    "province": "خراسان رضوی",
    "county": "خلیل آباد",
    "latitude": 35.2116,
    "longitude": 58.1508,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5163",
    "sourceId": "5163",
    "name": "خلیل آباد",
    "province": "خراسان رضوی",
    "county": "خلیل آباد",
    "latitude": 35.2523,
    "longitude": 58.2853,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5164",
    "sourceId": "5164",
    "name": "شادمهر",
    "province": "خراسان رضوی",
    "county": "مه ولات",
    "latitude": 35.1716,
    "longitude": 59.0367,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5165",
    "sourceId": "5165",
    "name": "عبدل آباد",
    "province": "خراسان رضوی",
    "county": "مه ولات",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5166",
    "sourceId": "5166",
    "name": "فیض آباد",
    "province": "خراسان رضوی",
    "county": "مه ولات",
    "latitude": 35.0222,
    "longitude": 58.786,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5167",
    "sourceId": "5167",
    "name": "بجستان",
    "province": "خراسان رضوی",
    "county": "بجستان",
    "latitude": 34.5163,
    "longitude": 58.1835,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5168",
    "sourceId": "5168",
    "name": "یونسی",
    "province": "خراسان رضوی",
    "county": "بجستان",
    "latitude": 34.8055,
    "longitude": 58.4373,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5169",
    "sourceId": "5169",
    "name": "طرقبه",
    "province": "خراسان رضوی",
    "county": "طرقبه شاندیز",
    "latitude": 36.3097,
    "longitude": 59.3741,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5170",
    "sourceId": "5170",
    "name": "شاندیز",
    "province": "خراسان رضوی",
    "county": "طرقبه شاندیز",
    "latitude": 36.3959,
    "longitude": 59.2986,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5171",
    "sourceId": "5171",
    "name": "فیروزه",
    "province": "خراسان رضوی",
    "county": "فیروزه",
    "latitude": 36.2864,
    "longitude": 58.5868,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5172",
    "sourceId": "5172",
    "name": "گرماب",
    "province": "خراسان رضوی",
    "county": "فیروزه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5173",
    "sourceId": "5173",
    "name": "همت آباد",
    "province": "خراسان رضوی",
    "county": "فیروزه",
    "latitude": 36.2977,
    "longitude": 58.4637,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5174",
    "sourceId": "5174",
    "name": "جغتای",
    "province": "خراسان رضوی",
    "county": "جغتای",
    "latitude": 36.6388,
    "longitude": 57.0742,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5175",
    "sourceId": "5175",
    "name": "ریواده",
    "province": "خراسان رضوی",
    "county": "جغتای",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5176",
    "sourceId": "5176",
    "name": "دولت آباد",
    "province": "خراسان رضوی",
    "county": "زاوه",
    "latitude": 35.2822,
    "longitude": 59.5197,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5177",
    "sourceId": "5177",
    "name": "چخماق",
    "province": "خراسان رضوی",
    "county": "زاوه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5178",
    "sourceId": "5178",
    "name": "نقاب",
    "province": "خراسان رضوی",
    "county": "جوین",
    "latitude": 36.7105,
    "longitude": 57.4087,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5179",
    "sourceId": "5179",
    "name": "حکم آباد",
    "province": "خراسان رضوی",
    "county": "جوین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5180",
    "sourceId": "5180",
    "name": "باخرز",
    "province": "خراسان رضوی",
    "county": "باخرز",
    "latitude": 34.9942,
    "longitude": 60.3148,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5181",
    "sourceId": "5181",
    "name": "قلعه نو علیا",
    "province": "خراسان رضوی",
    "county": "باخرز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5182",
    "sourceId": "5182",
    "name": "سلطان آباد",
    "province": "خراسان رضوی",
    "county": "خوشاب",
    "latitude": 36.551,
    "longitude": 59.286,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5183",
    "sourceId": "5183",
    "name": "مشکان",
    "province": "خراسان رضوی",
    "county": "خوشاب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5184",
    "sourceId": "5184",
    "name": "نوده انقلاب",
    "province": "خراسان رضوی",
    "county": "خوشاب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5185",
    "sourceId": "5185",
    "name": "داورزن",
    "province": "خراسان رضوی",
    "county": "داورزن",
    "latitude": 36.3513,
    "longitude": 56.8762,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5186",
    "sourceId": "5186",
    "name": "ریوند",
    "province": "خراسان رضوی",
    "county": "داورزن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5187",
    "sourceId": "5187",
    "name": "صالح آباد",
    "province": "خراسان رضوی",
    "county": "صالح آباد",
    "latitude": 35.6872,
    "longitude": 61.0943,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5188",
    "sourceId": "5188",
    "name": "جنت آباد",
    "province": "خراسان رضوی",
    "county": "صالح آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5189",
    "sourceId": "5189",
    "name": "ریوش",
    "province": "خراسان رضوی",
    "county": "کوهسرخ",
    "latitude": 35.4752,
    "longitude": 58.4587,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5190",
    "sourceId": "5190",
    "name": "درود",
    "province": "خراسان رضوی",
    "county": "زبرخان",
    "latitude": 36.1387,
    "longitude": 59.1162,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5191",
    "sourceId": "5191",
    "name": "قدمگاه",
    "province": "خراسان رضوی",
    "county": "زبرخان",
    "latitude": 36.1063,
    "longitude": 59.0597,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5192",
    "sourceId": "5192",
    "name": "خرو",
    "province": "خراسان رضوی",
    "county": "زبرخان",
    "latitude": 35.5109,
    "longitude": 58.2596,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5193",
    "sourceId": "5193",
    "name": "اسحق آباد",
    "province": "خراسان رضوی",
    "county": "زبرخان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5194",
    "sourceId": "5194",
    "name": "ششتمد",
    "province": "خراسان رضوی",
    "county": "ششتمد",
    "latitude": 35.9586,
    "longitude": 57.7668,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5195",
    "sourceId": "5195",
    "name": "شامکان",
    "province": "خراسان رضوی",
    "county": "ششتمد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5196",
    "sourceId": "5196",
    "name": "گلبهار",
    "province": "خراسان رضوی",
    "county": "گلبهار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5197",
    "sourceId": "5197",
    "name": "گلمکان",
    "province": "خراسان رضوی",
    "county": "گلبهار",
    "latitude": 36.4818,
    "longitude": 59.1595,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5198",
    "sourceId": "5198",
    "name": "عشق آباد",
    "province": "خراسان رضوی",
    "county": "میان جلگه",
    "latitude": 36.0434,
    "longitude": 58.683,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5199",
    "sourceId": "5199",
    "name": "اردستان",
    "province": "اصفهان",
    "county": "اردستان",
    "latitude": 33.3798,
    "longitude": 52.3725,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5200",
    "sourceId": "5200",
    "name": "زواره",
    "province": "اصفهان",
    "county": "اردستان",
    "latitude": 33.4469,
    "longitude": 52.4949,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5201",
    "sourceId": "5201",
    "name": "مهاباد",
    "province": "اصفهان",
    "county": "اردستان",
    "latitude": 33.5252,
    "longitude": 52.2133,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5202",
    "sourceId": "5202",
    "name": "اصفهان",
    "province": "اصفهان",
    "county": "اصفهان",
    "latitude": 32.6708,
    "longitude": 51.665,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5203",
    "sourceId": "5203",
    "name": "قهجاورستان",
    "province": "اصفهان",
    "county": "اصفهان",
    "latitude": 32.7041,
    "longitude": 51.833,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5204",
    "sourceId": "5204",
    "name": "بهارستان",
    "province": "اصفهان",
    "county": "اصفهان",
    "latitude": 32.4859,
    "longitude": 51.7785,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5205",
    "sourceId": "5205",
    "name": "زیار",
    "province": "اصفهان",
    "county": "اصفهان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5206",
    "sourceId": "5206",
    "name": "خمینی شهر",
    "province": "اصفهان",
    "county": "خمینی شهر",
    "latitude": 32.6938,
    "longitude": 51.5255,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5207",
    "sourceId": "5207",
    "name": "درچه",
    "province": "اصفهان",
    "county": "خمینی شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5208",
    "sourceId": "5208",
    "name": "کوشک",
    "province": "اصفهان",
    "county": "خمینی شهر",
    "latitude": 32.6392,
    "longitude": 51.5004,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5209",
    "sourceId": "5209",
    "name": "اصغرآباد",
    "province": "اصفهان",
    "county": "خمینی شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5210",
    "sourceId": "5210",
    "name": "ویست",
    "province": "اصفهان",
    "county": "خوانسار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5211",
    "sourceId": "5211",
    "name": "خوانسار",
    "province": "اصفهان",
    "county": "خوانسار",
    "latitude": 33.2269,
    "longitude": 50.3146,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5212",
    "sourceId": "5212",
    "name": "کمه",
    "province": "اصفهان",
    "county": "سمیرم",
    "latitude": 31.0677,
    "longitude": 51.5937,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5213",
    "sourceId": "5213",
    "name": "سمیرم",
    "province": "اصفهان",
    "county": "سمیرم",
    "latitude": 31.4137,
    "longitude": 51.5708,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5214",
    "sourceId": "5214",
    "name": "حنا",
    "province": "اصفهان",
    "county": "سمیرم",
    "latitude": 31.1972,
    "longitude": 51.7245,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5215",
    "sourceId": "5215",
    "name": "ونک",
    "province": "اصفهان",
    "county": "سمیرم",
    "latitude": 31.528,
    "longitude": 51.3237,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5216",
    "sourceId": "5216",
    "name": "بیده",
    "province": "اصفهان",
    "county": "سمیرم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5217",
    "sourceId": "5217",
    "name": "فتح آباد",
    "province": "اصفهان",
    "county": "سمیرم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5218",
    "sourceId": "5218",
    "name": "داران",
    "province": "اصفهان",
    "county": "فریدن",
    "latitude": 32.9866,
    "longitude": 50.4139,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5219",
    "sourceId": "5219",
    "name": "دامنه",
    "province": "اصفهان",
    "county": "فریدن",
    "latitude": 33.0179,
    "longitude": 50.4893,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5220",
    "sourceId": "5220",
    "name": "فریدونشهر",
    "province": "اصفهان",
    "county": "فریدونشهر",
    "latitude": 32.942,
    "longitude": 50.1203,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5221",
    "sourceId": "5221",
    "name": "برف انبار",
    "province": "اصفهان",
    "county": "فریدونشهر",
    "latitude": 33.0023,
    "longitude": 50.1957,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5222",
    "sourceId": "5222",
    "name": "طاد",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5223",
    "sourceId": "5223",
    "name": "پیربکران",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": 32.4683,
    "longitude": 51.5596,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5224",
    "sourceId": "5224",
    "name": "بهاران شهر",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": 32.5155,
    "longitude": 51.5418,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5225",
    "sourceId": "5225",
    "name": "بوستان زر",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5226",
    "sourceId": "5226",
    "name": "فلاورجان",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": 32.5577,
    "longitude": 51.5079,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5227",
    "sourceId": "5227",
    "name": "کلیشاد و سودرجان",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": 32.5647,
    "longitude": 51.5234,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5228",
    "sourceId": "5228",
    "name": "ابریشم",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": 32.5698,
    "longitude": 51.5713,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5229",
    "sourceId": "5229",
    "name": "اشترجان",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5230",
    "sourceId": "5230",
    "name": "مینادشت",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5231",
    "sourceId": "5231",
    "name": "قهدریجان",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": 32.5771,
    "longitude": 51.4539,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5232",
    "sourceId": "5232",
    "name": "زازران",
    "province": "اصفهان",
    "county": "فلاورجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5233",
    "sourceId": "5233",
    "name": "شهرضا",
    "province": "اصفهان",
    "county": "شهرضا",
    "latitude": 32.0116,
    "longitude": 51.8652,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5234",
    "sourceId": "5234",
    "name": "منظریه",
    "province": "اصفهان",
    "county": "شهرضا",
    "latitude": 31.9467,
    "longitude": 51.8715,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5235",
    "sourceId": "5235",
    "name": "قمصر",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": 33.7537,
    "longitude": 51.4326,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5236",
    "sourceId": "5236",
    "name": "جوشقان قالی",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5237",
    "sourceId": "5237",
    "name": "کامو و چوگان",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5238",
    "sourceId": "5238",
    "name": "کاشان",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": 33.9877,
    "longitude": 51.4429,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5239",
    "sourceId": "5239",
    "name": "مشکات",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": 34.1776,
    "longitude": 51.2642,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5240",
    "sourceId": "5240",
    "name": "نیاسر",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": 33.9705,
    "longitude": 51.1458,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5241",
    "sourceId": "5241",
    "name": "برزک",
    "province": "اصفهان",
    "county": "کاشان",
    "latitude": 33.7828,
    "longitude": 51.2253,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5242",
    "sourceId": "5242",
    "name": "گلپایگان",
    "province": "اصفهان",
    "county": "گلپایگان",
    "latitude": 33.4565,
    "longitude": 50.2883,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5243",
    "sourceId": "5243",
    "name": "گوگد",
    "province": "اصفهان",
    "county": "گلپایگان",
    "latitude": 33.4756,
    "longitude": 50.3555,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5244",
    "sourceId": "5244",
    "name": "گلشهر",
    "province": "اصفهان",
    "county": "گلپایگان",
    "latitude": 33.513,
    "longitude": 50.4755,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5245",
    "sourceId": "5245",
    "name": "باغ بهادران",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3762,
    "longitude": 51.189,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5246",
    "sourceId": "5246",
    "name": "چرمهین",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3334,
    "longitude": 51.1898,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5247",
    "sourceId": "5247",
    "name": "چمگردان",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3931,
    "longitude": 51.3389,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5248",
    "sourceId": "5248",
    "name": "زرین شهر",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3887,
    "longitude": 51.3737,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5249",
    "sourceId": "5249",
    "name": "سده لنجان",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3784,
    "longitude": 51.3149,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5250",
    "sourceId": "5250",
    "name": "ورنامخواست",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3589,
    "longitude": 51.3788,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5251",
    "sourceId": "5251",
    "name": "فولادشهر",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.4835,
    "longitude": 51.4173,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5252",
    "sourceId": "5252",
    "name": "زاینده رود",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": 32.3881,
    "longitude": 51.2699,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5253",
    "sourceId": "5253",
    "name": "باغشاد",
    "province": "اصفهان",
    "county": "لنجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5254",
    "sourceId": "5254",
    "name": "انارک",
    "province": "اصفهان",
    "county": "نایین",
    "latitude": 33.3104,
    "longitude": 53.6981,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5255",
    "sourceId": "5255",
    "name": "نایین",
    "province": "اصفهان",
    "county": "نایین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5256",
    "sourceId": "5256",
    "name": "بافران",
    "province": "اصفهان",
    "county": "نایین",
    "latitude": 32.8398,
    "longitude": 53.141,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5257",
    "sourceId": "5257",
    "name": "نجف آباد",
    "province": "اصفهان",
    "county": "نجف آباد",
    "latitude": 32.6351,
    "longitude": 51.3637,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5258",
    "sourceId": "5258",
    "name": "جوزدان",
    "province": "اصفهان",
    "county": "نجف آباد",
    "latitude": 32.5566,
    "longitude": 51.3715,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5259",
    "sourceId": "5259",
    "name": "گلدشت",
    "province": "اصفهان",
    "county": "نجف آباد",
    "latitude": 32.6248,
    "longitude": 51.4392,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5260",
    "sourceId": "5260",
    "name": "کهریزسنگ",
    "province": "اصفهان",
    "county": "نجف آباد",
    "latitude": 32.6288,
    "longitude": 51.4809,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5261",
    "sourceId": "5261",
    "name": "دهق",
    "province": "اصفهان",
    "county": "نجف آباد",
    "latitude": 33.105,
    "longitude": 50.963,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5262",
    "sourceId": "5262",
    "name": "علویجه",
    "province": "اصفهان",
    "county": "نجف آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5263",
    "sourceId": "5263",
    "name": "نطنز",
    "province": "اصفهان",
    "county": "نطنز",
    "latitude": 33.5071,
    "longitude": 51.9136,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5264",
    "sourceId": "5264",
    "name": "طرق رود",
    "province": "اصفهان",
    "county": "نطنز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5265",
    "sourceId": "5265",
    "name": "بادرود",
    "province": "اصفهان",
    "county": "نطنز",
    "latitude": 33.6917,
    "longitude": 52.0077,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5266",
    "sourceId": "5266",
    "name": "خالدآباد",
    "province": "اصفهان",
    "county": "نطنز",
    "latitude": 33.6998,
    "longitude": 51.9883,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5267",
    "sourceId": "5267",
    "name": "میمه",
    "province": "اصفهان",
    "county": "شاهین شهرو میمه",
    "latitude": 33.4467,
    "longitude": 51.1734,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5268",
    "sourceId": "5268",
    "name": "وزوان",
    "province": "اصفهان",
    "county": "شاهین شهرو میمه",
    "latitude": 33.4184,
    "longitude": 51.1847,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5269",
    "sourceId": "5269",
    "name": "لای بید",
    "province": "اصفهان",
    "county": "شاهین شهرو میمه",
    "latitude": 33.4621,
    "longitude": 50.6952,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5270",
    "sourceId": "5270",
    "name": "شاهین شهر",
    "province": "اصفهان",
    "county": "شاهین شهرو میمه",
    "latitude": 32.8556,
    "longitude": 51.5584,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5271",
    "sourceId": "5271",
    "name": "گزبرخوار",
    "province": "اصفهان",
    "county": "شاهین شهرو میمه",
    "latitude": 32.8126,
    "longitude": 51.6212,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5272",
    "sourceId": "5272",
    "name": "گرگاب",
    "province": "اصفهان",
    "county": "شاهین شهرو میمه",
    "latitude": 32.8678,
    "longitude": 51.5981,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5273",
    "sourceId": "5273",
    "name": "مبارکه",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": 32.3424,
    "longitude": 51.5047,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5274",
    "sourceId": "5274",
    "name": "مجلسی",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5275",
    "sourceId": "5275",
    "name": "دیزیچه",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": 32.3829,
    "longitude": 51.5128,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5276",
    "sourceId": "5276",
    "name": "طالخونچه",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": 32.2662,
    "longitude": 51.5639,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5277",
    "sourceId": "5277",
    "name": "کرکوند",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": 32.3461,
    "longitude": 51.4474,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5278",
    "sourceId": "5278",
    "name": "زیباشهر",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": 32.3866,
    "longitude": 51.5679,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5279",
    "sourceId": "5279",
    "name": "ده سرخ",
    "province": "اصفهان",
    "county": "مبارکه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5280",
    "sourceId": "5280",
    "name": "ابوزیدآباد",
    "province": "اصفهان",
    "county": "آران و بیدگل",
    "latitude": 33.9505,
    "longitude": 51.6023,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5281",
    "sourceId": "5281",
    "name": "آران و بیدگل",
    "province": "اصفهان",
    "county": "آران و بیدگل",
    "latitude": 34.057778,
    "longitude": 51.484167,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5282",
    "sourceId": "5282",
    "name": "نوش آباد",
    "province": "اصفهان",
    "county": "آران و بیدگل",
    "latitude": 34.0776,
    "longitude": 51.4339,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5283",
    "sourceId": "5283",
    "name": "سفید شهر",
    "province": "اصفهان",
    "county": "آران و بیدگل",
    "latitude": 34.0125,
    "longitude": 51.4529,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5284",
    "sourceId": "5284",
    "name": "عسگران",
    "province": "اصفهان",
    "county": "تیران وکرون",
    "latitude": 32.8646,
    "longitude": 50.8517,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5285",
    "sourceId": "5285",
    "name": "تیران",
    "province": "اصفهان",
    "county": "تیران وکرون",
    "latitude": 32.7039,
    "longitude": 51.1531,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5286",
    "sourceId": "5286",
    "name": "رضوانشهر",
    "province": "اصفهان",
    "county": "تیران وکرون",
    "latitude": 32.7032,
    "longitude": 51.105,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5287",
    "sourceId": "5287",
    "name": "چادگان",
    "province": "اصفهان",
    "county": "چادگان",
    "latitude": 32.7743,
    "longitude": 50.6236,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5288",
    "sourceId": "5288",
    "name": "رزوه",
    "province": "اصفهان",
    "county": "چادگان",
    "latitude": 32.835,
    "longitude": 50.5674,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5289",
    "sourceId": "5289",
    "name": "دهاقان",
    "province": "اصفهان",
    "county": "دهاقان",
    "latitude": 31.9367,
    "longitude": 51.6471,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5290",
    "sourceId": "5290",
    "name": "گلشن",
    "province": "اصفهان",
    "county": "دهاقان",
    "latitude": 31.9355,
    "longitude": 51.7523,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5291",
    "sourceId": "5291",
    "name": "حبیب آباد",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": 32.8277,
    "longitude": 51.7757,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5292",
    "sourceId": "5292",
    "name": "شاپورآباد",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": 32.8435,
    "longitude": 51.7432,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5293",
    "sourceId": "5293",
    "name": "کمشچه",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": 32.9055,
    "longitude": 51.8093,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5294",
    "sourceId": "5294",
    "name": "خورزوق",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": 32.7823,
    "longitude": 51.6544,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5295",
    "sourceId": "5295",
    "name": "دستگرد",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": 32.8016,
    "longitude": 51.664,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5296",
    "sourceId": "5296",
    "name": "دولت آباد",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": 32.8037,
    "longitude": 51.6963,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5297",
    "sourceId": "5297",
    "name": "سین",
    "province": "اصفهان",
    "county": "برخوار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5298",
    "sourceId": "5298",
    "name": "خور",
    "province": "اصفهان",
    "county": "خور و بیابانک",
    "latitude": 33.7761,
    "longitude": 55.0828,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5299",
    "sourceId": "5299",
    "name": "فرخی",
    "province": "اصفهان",
    "county": "خور و بیابانک",
    "latitude": 33.8449,
    "longitude": 54.9471,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5300",
    "sourceId": "5300",
    "name": "جندق",
    "province": "اصفهان",
    "county": "خور و بیابانک",
    "latitude": 34.0423,
    "longitude": 54.415,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5301",
    "sourceId": "5301",
    "name": "بویین و میاندشت",
    "province": "اصفهان",
    "county": "بویین و میاندشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5302",
    "sourceId": "5302",
    "name": "افوس",
    "province": "اصفهان",
    "county": "بویین و میاندشت",
    "latitude": 33.0241,
    "longitude": 50.093,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5303",
    "sourceId": "5303",
    "name": "کوهپایه",
    "province": "اصفهان",
    "county": "کوهپایه",
    "latitude": 32.7138,
    "longitude": 52.4405,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5304",
    "sourceId": "5304",
    "name": "تودشک",
    "province": "اصفهان",
    "county": "کوهپایه",
    "latitude": 32.7339,
    "longitude": 52.6835,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5305",
    "sourceId": "5305",
    "name": "سجزی",
    "province": "اصفهان",
    "county": "کوهپایه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5306",
    "sourceId": "5306",
    "name": "نیک آباد",
    "province": "اصفهان",
    "county": "جرقویه",
    "latitude": 32.3042,
    "longitude": 52.2032,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5307",
    "sourceId": "5307",
    "name": "محمدآباد",
    "province": "اصفهان",
    "county": "جرقویه",
    "latitude": 32.3251,
    "longitude": 52.111,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5308",
    "sourceId": "5308",
    "name": "نصرآباد",
    "province": "اصفهان",
    "county": "جرقویه",
    "latitude": 32.2792,
    "longitude": 52.06,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5309",
    "sourceId": "5309",
    "name": "حسن اباد",
    "province": "اصفهان",
    "county": "جرقویه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5310",
    "sourceId": "5310",
    "name": "ورزنه",
    "province": "اصفهان",
    "county": "ورزنه",
    "latitude": 33.5425,
    "longitude": 50.5,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5311",
    "sourceId": "5311",
    "name": "هرند",
    "province": "اصفهان",
    "county": "هرند",
    "latitude": 32.5626,
    "longitude": 52.4355,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5312",
    "sourceId": "5312",
    "name": "اژیه",
    "province": "اصفهان",
    "county": "هرند",
    "latitude": 32.4401,
    "longitude": 52.3789,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5313",
    "sourceId": "5313",
    "name": "بزمان",
    "province": "سیستان و بلوچستان",
    "county": "ایرانشهر",
    "latitude": 27.8741,
    "longitude": 60.1834,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5314",
    "sourceId": "5314",
    "name": "ایرانشهر",
    "province": "سیستان و بلوچستان",
    "county": "ایرانشهر",
    "latitude": 27.2025,
    "longitude": 60.6847,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5315",
    "sourceId": "5315",
    "name": "چاه بهار",
    "province": "سیستان و بلوچستان",
    "county": "چاه بهار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5316",
    "sourceId": "5316",
    "name": "پلان",
    "province": "سیستان و بلوچستان",
    "county": "چاه بهار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5317",
    "sourceId": "5317",
    "name": "خاش",
    "province": "سیستان و بلوچستان",
    "county": "خاش",
    "latitude": 28.2211,
    "longitude": 61.2112,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5318",
    "sourceId": "5318",
    "name": "اسماعیل آباد",
    "province": "سیستان و بلوچستان",
    "county": "خاش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5319",
    "sourceId": "5319",
    "name": "ده رییس",
    "province": "سیستان و بلوچستان",
    "county": "خاش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5320",
    "sourceId": "5320",
    "name": "زابل",
    "province": "سیستان و بلوچستان",
    "county": "زابل",
    "latitude": 31.028611,
    "longitude": 61.501111,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5321",
    "sourceId": "5321",
    "name": "بنجار",
    "province": "سیستان و بلوچستان",
    "county": "زابل",
    "latitude": 31.0211,
    "longitude": 61.5642,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5322",
    "sourceId": "5322",
    "name": "زاهدان",
    "province": "سیستان و بلوچستان",
    "county": "زاهدان",
    "latitude": 29.496389,
    "longitude": 60.862778,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5323",
    "sourceId": "5323",
    "name": "نصرت آباد",
    "province": "سیستان و بلوچستان",
    "county": "زاهدان",
    "latitude": 29.8912,
    "longitude": 59.9812,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5324",
    "sourceId": "5324",
    "name": "سرجنگل",
    "province": "سیستان و بلوچستان",
    "county": "زاهدان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5325",
    "sourceId": "5325",
    "name": "سراوان",
    "province": "سیستان و بلوچستان",
    "county": "سراوان",
    "latitude": 27.3733,
    "longitude": 62.3342,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5326",
    "sourceId": "5326",
    "name": "محمدی",
    "province": "سیستان و بلوچستان",
    "county": "سراوان",
    "latitude": 27.3312,
    "longitude": 62.4012,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5327",
    "sourceId": "5327",
    "name": "گشت",
    "province": "سیستان و بلوچستان",
    "county": "سراوان",
    "latitude": 27.7012,
    "longitude": 61.9412,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5328",
    "sourceId": "5328",
    "name": "سیرکان",
    "province": "سیستان و بلوچستان",
    "county": "سراوان",
    "latitude": 27.1412,
    "longitude": 63.1531,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5329",
    "sourceId": "5329",
    "name": "اسفندک",
    "province": "سیستان و بلوچستان",
    "county": "سراوان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5330",
    "sourceId": "5330",
    "name": "بنت",
    "province": "سیستان و بلوچستان",
    "county": "نیک شهر",
    "latitude": 26.2912,
    "longitude": 59.5218,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5331",
    "sourceId": "5331",
    "name": "نیک شهر",
    "province": "سیستان و بلوچستان",
    "county": "نیک شهر",
    "latitude": 26.2245,
    "longitude": 60.2141,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5332",
    "sourceId": "5332",
    "name": "چانف",
    "province": "سیستان و بلوچستان",
    "county": "نیک شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5333",
    "sourceId": "5333",
    "name": "پیشین",
    "province": "سیستان و بلوچستان",
    "county": "راسک",
    "latitude": 26.0834,
    "longitude": 61.7821,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5334",
    "sourceId": "5334",
    "name": "راسک",
    "province": "سیستان و بلوچستان",
    "county": "راسک",
    "latitude": 26.2367,
    "longitude": 61.3989,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5335",
    "sourceId": "5335",
    "name": "پارود",
    "province": "سیستان و بلوچستان",
    "county": "راسک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5336",
    "sourceId": "5336",
    "name": "کنارک",
    "province": "سیستان و بلوچستان",
    "county": "کنارک",
    "latitude": 25.3611,
    "longitude": 60.4012,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5337",
    "sourceId": "5337",
    "name": "جزینک",
    "province": "سیستان و بلوچستان",
    "county": "زهک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5338",
    "sourceId": "5338",
    "name": "زهک",
    "province": "سیستان و بلوچستان",
    "county": "زهک",
    "latitude": 30.8931,
    "longitude": 61.6712,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5339",
    "sourceId": "5339",
    "name": "دوست محمد",
    "province": "سیستان و بلوچستان",
    "county": "هیرمند",
    "latitude": 31.1441,
    "longitude": 61.6811,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5340",
    "sourceId": "5340",
    "name": "قرقری",
    "province": "سیستان و بلوچستان",
    "county": "هیرمند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5341",
    "sourceId": "5341",
    "name": "گلمورتی",
    "province": "سیستان و بلوچستان",
    "county": "دلگان",
    "latitude": 27.4712,
    "longitude": 59.4421,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5342",
    "sourceId": "5342",
    "name": "چگرد",
    "province": "سیستان و بلوچستان",
    "county": "دلگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5343",
    "sourceId": "5343",
    "name": "مهرستان",
    "province": "سیستان و بلوچستان",
    "county": "مهرستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5344",
    "sourceId": "5344",
    "name": "آشار",
    "province": "سیستان و بلوچستان",
    "county": "مهرستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5345",
    "sourceId": "5345",
    "name": "سیب",
    "province": "سیستان و بلوچستان",
    "county": "سیب و سوران",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5346",
    "sourceId": "5346",
    "name": "سوران",
    "province": "سیستان و بلوچستان",
    "county": "سیب و سوران",
    "latitude": 27.2831,
    "longitude": 61.9934,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5347",
    "sourceId": "5347",
    "name": "هیدوچ",
    "province": "سیستان و بلوچستان",
    "county": "سیب و سوران",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5348",
    "sourceId": "5348",
    "name": "ادیمی",
    "province": "سیستان و بلوچستان",
    "county": "نیمروز",
    "latitude": 31.0821,
    "longitude": 61.4312,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5349",
    "sourceId": "5349",
    "name": "محمدآباد",
    "province": "سیستان و بلوچستان",
    "county": "هامون",
    "latitude": 30.9912,
    "longitude": 61.5034,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5350",
    "sourceId": "5350",
    "name": "علی اکبر",
    "province": "سیستان و بلوچستان",
    "county": "هامون",
    "latitude": 30.9321,
    "longitude": 61.4212,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5351",
    "sourceId": "5351",
    "name": "میرجاوه",
    "province": "سیستان و بلوچستان",
    "county": "میرجاوه",
    "latitude": 29.0211,
    "longitude": 61.4531,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5352",
    "sourceId": "5352",
    "name": "لادیز",
    "province": "سیستان و بلوچستان",
    "county": "میرجاوه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5353",
    "sourceId": "5353",
    "name": "ریگ ملک",
    "province": "سیستان و بلوچستان",
    "county": "میرجاوه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5354",
    "sourceId": "5354",
    "name": "قصرقند",
    "province": "سیستان و بلوچستان",
    "county": "قصرقند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5355",
    "sourceId": "5355",
    "name": "ساربوک",
    "province": "سیستان و بلوچستان",
    "county": "قصرقند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5356",
    "sourceId": "5356",
    "name": "فنوج",
    "province": "سیستان و بلوچستان",
    "county": "فنوج",
    "latitude": 26.5789,
    "longitude": 59.6412,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5357",
    "sourceId": "5357",
    "name": "گتیج",
    "province": "سیستان و بلوچستان",
    "county": "فنوج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5358",
    "sourceId": "5358",
    "name": "محمدان",
    "province": "سیستان و بلوچستان",
    "county": "بمپور",
    "latitude": 27.2142,
    "longitude": 60.6211,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5359",
    "sourceId": "5359",
    "name": "بمپور",
    "province": "سیستان و بلوچستان",
    "county": "بمپور",
    "latitude": 27.1945,
    "longitude": 60.4571,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5360",
    "sourceId": "5360",
    "name": "قاسم آباد",
    "province": "سیستان و بلوچستان",
    "county": "بمپور",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5361",
    "sourceId": "5361",
    "name": "نوک آباد",
    "province": "سیستان و بلوچستان",
    "county": "تفتان",
    "latitude": 28.5312,
    "longitude": 61.1211,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5362",
    "sourceId": "5362",
    "name": "بریس",
    "province": "سیستان و بلوچستان",
    "county": "دشتیاری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5363",
    "sourceId": "5363",
    "name": "نگور",
    "province": "سیستان و بلوچستان",
    "county": "دشتیاری",
    "latitude": 25.3912,
    "longitude": 61.1421,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5364",
    "sourceId": "5364",
    "name": "سرباز",
    "province": "سیستان و بلوچستان",
    "county": "سرباز",
    "latitude": 26.6342,
    "longitude": 61.2589,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5365",
    "sourceId": "5365",
    "name": "جالق",
    "province": "سیستان و بلوچستان",
    "county": "گلشن",
    "latitude": 27.6012,
    "longitude": 62.7034,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5366",
    "sourceId": "5366",
    "name": "اسپکه",
    "province": "سیستان و بلوچستان",
    "county": "لاشار",
    "latitude": 26.8345,
    "longitude": 60.1812,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5367",
    "sourceId": "5367",
    "name": "زرآباد",
    "province": "سیستان و بلوچستان",
    "county": "زرآباد",
    "latitude": 25.5114,
    "longitude": 59.3621,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5368",
    "sourceId": "5368",
    "name": "آرمرده",
    "province": "کردستان",
    "county": "بانه",
    "latitude": 35.9318,
    "longitude": 45.7967,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5369",
    "sourceId": "5369",
    "name": "بانه",
    "province": "کردستان",
    "county": "بانه",
    "latitude": 35.9968,
    "longitude": 45.8853,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5370",
    "sourceId": "5370",
    "name": "کانی سور",
    "province": "کردستان",
    "county": "بانه",
    "latitude": 36.0583,
    "longitude": 45.7481,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5371",
    "sourceId": "5371",
    "name": "بویین سفلی",
    "province": "کردستان",
    "county": "بانه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5372",
    "sourceId": "5372",
    "name": "بابارشانی",
    "province": "کردستان",
    "county": "بیجار",
    "latitude": 35.6794,
    "longitude": 47.7985,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5373",
    "sourceId": "5373",
    "name": "پیرتاج",
    "province": "کردستان",
    "county": "بیجار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5374",
    "sourceId": "5374",
    "name": "یاسوکند",
    "province": "کردستان",
    "county": "بیجار",
    "latitude": 36.2844,
    "longitude": 47.7466,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5375",
    "sourceId": "5375",
    "name": "بیجار",
    "province": "کردستان",
    "county": "بیجار",
    "latitude": 35.8721,
    "longitude": 47.6001,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5376",
    "sourceId": "5376",
    "name": "توپ آغاج",
    "province": "کردستان",
    "county": "بیجار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5377",
    "sourceId": "5377",
    "name": "صاحب",
    "province": "کردستان",
    "county": "سقز",
    "latitude": 36.2018,
    "longitude": 46.4611,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5378",
    "sourceId": "5378",
    "name": "سقز",
    "province": "کردستان",
    "county": "سقز",
    "latitude": 36.2427,
    "longitude": 46.2705,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5379",
    "sourceId": "5379",
    "name": "سنته",
    "province": "کردستان",
    "county": "سقز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5380",
    "sourceId": "5380",
    "name": "سنندج",
    "province": "کردستان",
    "county": "سنندج",
    "latitude": 35.3116,
    "longitude": 46.9961,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5381",
    "sourceId": "5381",
    "name": "شویشه",
    "province": "کردستان",
    "county": "سنندج",
    "latitude": 35.3571,
    "longitude": 46.6765,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5382",
    "sourceId": "5382",
    "name": "حسین آباد",
    "province": "کردستان",
    "county": "سنندج",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5383",
    "sourceId": "5383",
    "name": "قروه",
    "province": "کردستان",
    "county": "قروه",
    "latitude": 35.1679,
    "longitude": 47.8009,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5384",
    "sourceId": "5384",
    "name": "سریش آباد",
    "province": "کردستان",
    "county": "قروه",
    "latitude": 35.2478,
    "longitude": 47.7789,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5385",
    "sourceId": "5385",
    "name": "دزج",
    "province": "کردستان",
    "county": "قروه",
    "latitude": 35.0641,
    "longitude": 47.9662,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5386",
    "sourceId": "5386",
    "name": "مالوجه",
    "province": "کردستان",
    "county": "قروه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5387",
    "sourceId": "5387",
    "name": "دلبران",
    "province": "کردستان",
    "county": "قروه",
    "latitude": 35.2447,
    "longitude": 47.987,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5388",
    "sourceId": "5388",
    "name": "برده رشه",
    "province": "کردستان",
    "county": "مریوان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5389",
    "sourceId": "5389",
    "name": "چناره",
    "province": "کردستان",
    "county": "مریوان",
    "latitude": 36.1443,
    "longitude": 46.572,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5390",
    "sourceId": "5390",
    "name": "مریوان",
    "province": "کردستان",
    "county": "مریوان",
    "latitude": 35.5219,
    "longitude": 46.1759,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5391",
    "sourceId": "5391",
    "name": "کانی دینار",
    "province": "کردستان",
    "county": "مریوان",
    "latitude": 35.4644,
    "longitude": 46.2081,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5392",
    "sourceId": "5392",
    "name": "زرینه",
    "province": "کردستان",
    "county": "دیواندره",
    "latitude": 36.0602,
    "longitude": 47.1508,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5393",
    "sourceId": "5393",
    "name": "دیواندره",
    "province": "کردستان",
    "county": "دیواندره",
    "latitude": 35.916,
    "longitude": 47.0193,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5394",
    "sourceId": "5394",
    "name": "هزارکانیان",
    "province": "کردستان",
    "county": "دیواندره",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5395",
    "sourceId": "5395",
    "name": "کامیاران",
    "province": "کردستان",
    "county": "کامیاران",
    "latitude": 34.7974,
    "longitude": 46.9361,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5396",
    "sourceId": "5396",
    "name": "موچش",
    "province": "کردستان",
    "county": "کامیاران",
    "latitude": 35.0575,
    "longitude": 47.1525,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5397",
    "sourceId": "5397",
    "name": "اورامان تخت",
    "province": "کردستان",
    "county": "سروآباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5398",
    "sourceId": "5398",
    "name": "سروآباد",
    "province": "کردستان",
    "county": "سروآباد",
    "latitude": 35.3123,
    "longitude": 46.366,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5399",
    "sourceId": "5399",
    "name": "دهگلان",
    "province": "کردستان",
    "county": "دهگلان",
    "latitude": 35.28,
    "longitude": 47.419,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5400",
    "sourceId": "5400",
    "name": "بلبان آباد",
    "province": "کردستان",
    "county": "دهگلان",
    "latitude": 35.1406,
    "longitude": 47.321,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5401",
    "sourceId": "5401",
    "name": "فرسفج",
    "province": "همدان",
    "county": "تویسرکان",
    "latitude": 34.4866,
    "longitude": 48.286,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5402",
    "sourceId": "5402",
    "name": "تویسرکان",
    "province": "همدان",
    "county": "تویسرکان",
    "latitude": 34.5479,
    "longitude": 48.4478,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5403",
    "sourceId": "5403",
    "name": "سرکان",
    "province": "همدان",
    "county": "تویسرکان",
    "latitude": 34.6022,
    "longitude": 48.4509,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5404",
    "sourceId": "5404",
    "name": "علی آباددمق",
    "province": "همدان",
    "county": "ملایر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5405",
    "sourceId": "5405",
    "name": "ازندریان",
    "province": "همدان",
    "county": "ملایر",
    "latitude": 34.5044,
    "longitude": 48.6909,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5406",
    "sourceId": "5406",
    "name": "جوکار",
    "province": "همدان",
    "county": "ملایر",
    "latitude": 34.4323,
    "longitude": 48.6862,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5407",
    "sourceId": "5407",
    "name": "سامن",
    "province": "همدان",
    "county": "ملایر",
    "latitude": 34.209,
    "longitude": 48.7046,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5408",
    "sourceId": "5408",
    "name": "ملایر",
    "province": "همدان",
    "county": "ملایر",
    "latitude": 34.2923,
    "longitude": 48.8216,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5409",
    "sourceId": "5409",
    "name": "اسلام شهر آق گل",
    "province": "همدان",
    "county": "ملایر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5410",
    "sourceId": "5410",
    "name": "زنگنه",
    "province": "همدان",
    "county": "ملایر",
    "latitude": 34.1553,
    "longitude": 49.0103,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5411",
    "sourceId": "5411",
    "name": "فیروزان",
    "province": "همدان",
    "county": "نهاوند",
    "latitude": 34.3605,
    "longitude": 48.1138,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5412",
    "sourceId": "5412",
    "name": "نهاوند",
    "province": "همدان",
    "county": "نهاوند",
    "latitude": 34.1897,
    "longitude": 48.3716,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5413",
    "sourceId": "5413",
    "name": "برزول",
    "province": "همدان",
    "county": "نهاوند",
    "latitude": 34.2128,
    "longitude": 48.2601,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5414",
    "sourceId": "5414",
    "name": "گیان",
    "province": "همدان",
    "county": "نهاوند",
    "latitude": 34.1772,
    "longitude": 48.2446,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5415",
    "sourceId": "5415",
    "name": "قهاوند",
    "province": "همدان",
    "county": "همدان",
    "latitude": 34.8595,
    "longitude": 49.0033,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5416",
    "sourceId": "5416",
    "name": "مریانج",
    "province": "همدان",
    "county": "همدان",
    "latitude": 34.8306,
    "longitude": 48.4614,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5417",
    "sourceId": "5417",
    "name": "همدان",
    "province": "همدان",
    "county": "همدان",
    "latitude": 34.7993,
    "longitude": 48.5152,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5418",
    "sourceId": "5418",
    "name": "جورقان",
    "province": "همدان",
    "county": "همدان",
    "latitude": 34.8856,
    "longitude": 48.5563,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5419",
    "sourceId": "5419",
    "name": "گل تپه",
    "province": "همدان",
    "county": "کبودرآهنگ",
    "latitude": 35.2197,
    "longitude": 48.2057,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5420",
    "sourceId": "5420",
    "name": "کبودرآهنگ",
    "province": "همدان",
    "county": "کبودرآهنگ",
    "latitude": 35.2084,
    "longitude": 48.7242,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5421",
    "sourceId": "5421",
    "name": "شیرین سو",
    "province": "همدان",
    "county": "کبودرآهنگ",
    "latitude": 35.4926,
    "longitude": 48.4515,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5422",
    "sourceId": "5422",
    "name": "اسدآباد",
    "province": "همدان",
    "county": "اسدآباد",
    "latitude": 34.7826,
    "longitude": 48.1218,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5423",
    "sourceId": "5423",
    "name": "پالیز",
    "province": "همدان",
    "county": "اسدآباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5424",
    "sourceId": "5424",
    "name": "آجین",
    "province": "همدان",
    "county": "اسدآباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5425",
    "sourceId": "5425",
    "name": "لالجین",
    "province": "همدان",
    "county": "بهار",
    "latitude": 34.9746,
    "longitude": 48.4751,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5426",
    "sourceId": "5426",
    "name": "مهاجران",
    "province": "همدان",
    "county": "بهار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5427",
    "sourceId": "5427",
    "name": "بهار",
    "province": "همدان",
    "county": "بهار",
    "latitude": 34.9078,
    "longitude": 48.4394,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5428",
    "sourceId": "5428",
    "name": "صالح آباد",
    "province": "همدان",
    "county": "بهار",
    "latitude": 34.9216,
    "longitude": 48.3431,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5429",
    "sourceId": "5429",
    "name": "دمق",
    "province": "همدان",
    "county": "رزن",
    "latitude": 35.4431,
    "longitude": 48.8235,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5430",
    "sourceId": "5430",
    "name": "رزن",
    "province": "همدان",
    "county": "رزن",
    "latitude": 35.3884,
    "longitude": 49.0345,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5431",
    "sourceId": "5431",
    "name": "فامنین",
    "province": "همدان",
    "county": "فامنین",
    "latitude": 35.1179,
    "longitude": 48.9721,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5432",
    "sourceId": "5432",
    "name": "شاهنجرین",
    "province": "همدان",
    "county": "درگزین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5433",
    "sourceId": "5433",
    "name": "کرفس",
    "province": "همدان",
    "county": "درگزین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5434",
    "sourceId": "5434",
    "name": "قروه درگزین",
    "province": "همدان",
    "county": "درگزین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5435",
    "sourceId": "5435",
    "name": "گندمان",
    "province": "چهارمحال و بختیاری",
    "county": "بروجن",
    "latitude": 31.865,
    "longitude": 51.1538,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5436",
    "sourceId": "5436",
    "name": "بروجن",
    "province": "چهارمحال و بختیاری",
    "county": "بروجن",
    "latitude": 31.9719,
    "longitude": 51.2916,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5437",
    "sourceId": "5437",
    "name": "فرادبنه",
    "province": "چهارمحال و بختیاری",
    "county": "بروجن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5438",
    "sourceId": "5438",
    "name": "سفیددشت",
    "province": "چهارمحال و بختیاری",
    "county": "بروجن",
    "latitude": 32.1715,
    "longitude": 51.2058,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5439",
    "sourceId": "5439",
    "name": "نقنه",
    "province": "چهارمحال و بختیاری",
    "county": "بروجن",
    "latitude": 31.9333,
    "longitude": 51.3259,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5440",
    "sourceId": "5440",
    "name": "بلداجی",
    "province": "چهارمحال و بختیاری",
    "county": "بروجن",
    "latitude": 31.9366,
    "longitude": 51.0513,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5441",
    "sourceId": "5441",
    "name": "شهرکرد",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.3257,
    "longitude": 50.8497,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5442",
    "sourceId": "5442",
    "name": "هفشجان",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.2255,
    "longitude": 50.7945,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5443",
    "sourceId": "5443",
    "name": "کیان",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.2836,
    "longitude": 50.8917,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5444",
    "sourceId": "5444",
    "name": "طاقانک",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.2224,
    "longitude": 50.8393,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5445",
    "sourceId": "5445",
    "name": "نافچ",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.4228,
    "longitude": 50.7897,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5446",
    "sourceId": "5446",
    "name": "سورشجان",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.3164,
    "longitude": 50.6762,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5447",
    "sourceId": "5447",
    "name": "سودجان",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": 32.5216,
    "longitude": 50.4019,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5448",
    "sourceId": "5448",
    "name": "هارونی",
    "province": "چهارمحال و بختیاری",
    "county": "شهرکرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5449",
    "sourceId": "5449",
    "name": "فارسان",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": 32.2549,
    "longitude": 50.5625,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5450",
    "sourceId": "5450",
    "name": "گوجان",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5451",
    "sourceId": "5451",
    "name": "بآباحیدر",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5452",
    "sourceId": "5452",
    "name": "فیل آباد",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5453",
    "sourceId": "5453",
    "name": "جونقان",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": 32.1517,
    "longitude": 50.6856,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5454",
    "sourceId": "5454",
    "name": "پردنجان",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5455",
    "sourceId": "5455",
    "name": "چلیچه",
    "province": "چهارمحال و بختیاری",
    "county": "فارسان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5456",
    "sourceId": "5456",
    "name": "لردگان",
    "province": "چهارمحال و بختیاری",
    "county": "لردگان",
    "latitude": 31.5135,
    "longitude": 50.83,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5457",
    "sourceId": "5457",
    "name": "منج",
    "province": "چهارمحال و بختیاری",
    "county": "لردگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5458",
    "sourceId": "5458",
    "name": "سردشت",
    "province": "چهارمحال و بختیاری",
    "county": "لردگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5459",
    "sourceId": "5459",
    "name": "اردل",
    "province": "چهارمحال و بختیاری",
    "county": "اردل",
    "latitude": 31.9977,
    "longitude": 50.6609,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5460",
    "sourceId": "5460",
    "name": "کاج",
    "province": "چهارمحال و بختیاری",
    "county": "اردل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5461",
    "sourceId": "5461",
    "name": "دشتک",
    "province": "چهارمحال و بختیاری",
    "county": "اردل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5462",
    "sourceId": "5462",
    "name": "سرخون",
    "province": "چهارمحال و بختیاری",
    "county": "اردل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5463",
    "sourceId": "5463",
    "name": "بازفت",
    "province": "چهارمحال و بختیاری",
    "county": "کوهرنگ",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5464",
    "sourceId": "5464",
    "name": "چلگرد",
    "province": "چهارمحال و بختیاری",
    "county": "کوهرنگ",
    "latitude": 32.4683,
    "longitude": 50.1222,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5465",
    "sourceId": "5465",
    "name": "صمصامی",
    "province": "چهارمحال و بختیاری",
    "county": "کوهرنگ",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5466",
    "sourceId": "5466",
    "name": "شلمزار",
    "province": "چهارمحال و بختیاری",
    "county": "کیار",
    "latitude": 32.0465,
    "longitude": 50.8185,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5467",
    "sourceId": "5467",
    "name": "گهرو",
    "province": "چهارمحال و بختیاری",
    "county": "کیار",
    "latitude": 32.0048,
    "longitude": 50.8872,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5468",
    "sourceId": "5468",
    "name": "دستنا",
    "province": "چهارمحال و بختیاری",
    "county": "کیار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5469",
    "sourceId": "5469",
    "name": "ناغان",
    "province": "چهارمحال و بختیاری",
    "county": "کیار",
    "latitude": 31.9345,
    "longitude": 50.7277,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5470",
    "sourceId": "5470",
    "name": "سامان",
    "province": "چهارمحال و بختیاری",
    "county": "سامان",
    "latitude": 32.4529,
    "longitude": 50.9104,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5471",
    "sourceId": "5471",
    "name": "هوره",
    "province": "چهارمحال و بختیاری",
    "county": "سامان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5472",
    "sourceId": "5472",
    "name": "بن",
    "province": "چهارمحال و بختیاری",
    "county": "بن",
    "latitude": 32.5423,
    "longitude": 50.7453,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5473",
    "sourceId": "5473",
    "name": "وردنجان",
    "province": "چهارمحال و بختیاری",
    "county": "بن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5474",
    "sourceId": "5474",
    "name": "یان چشمه",
    "province": "چهارمحال و بختیاری",
    "county": "بن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5475",
    "sourceId": "5475",
    "name": "آلونی",
    "province": "چهارمحال و بختیاری",
    "county": "خانمیرزا",
    "latitude": 31.5528,
    "longitude": 51.0576,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5476",
    "sourceId": "5476",
    "name": "مال خلیفه",
    "province": "چهارمحال و بختیاری",
    "county": "فلارد",
    "latitude": 31.2905,
    "longitude": 51.2605,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5477",
    "sourceId": "5477",
    "name": "فرخ شهر",
    "province": "چهارمحال و بختیاری",
    "county": "فرخ شهر",
    "latitude": 32.2732,
    "longitude": 50.9837,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5478",
    "sourceId": "5478",
    "name": "شول آباد",
    "province": "لرستان",
    "county": "الیگودرز",
    "latitude": 33.1854,
    "longitude": 49.1907,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5479",
    "sourceId": "5479",
    "name": "الیگودرز",
    "province": "لرستان",
    "county": "الیگودرز",
    "latitude": 33.4035,
    "longitude": 49.6922,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5480",
    "sourceId": "5480",
    "name": "تیتکان بزنوید",
    "province": "لرستان",
    "county": "الیگودرز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5481",
    "sourceId": "5481",
    "name": "شاهپوراباد",
    "province": "لرستان",
    "county": "الیگودرز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5482",
    "sourceId": "5482",
    "name": "چمن سلطان",
    "province": "لرستان",
    "county": "الیگودرز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5483",
    "sourceId": "5483",
    "name": "اشترینان",
    "province": "لرستان",
    "county": "بروجرد",
    "latitude": 34.0167,
    "longitude": 48.6426,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5484",
    "sourceId": "5484",
    "name": "ونایی",
    "province": "لرستان",
    "county": "بروجرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5485",
    "sourceId": "5485",
    "name": "بروجرد",
    "province": "لرستان",
    "county": "بروجرد",
    "latitude": 33.8943,
    "longitude": 48.7561,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5486",
    "sourceId": "5486",
    "name": "بروجرد1",
    "province": "لرستان",
    "county": "بروجرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5487",
    "sourceId": "5487",
    "name": "بروجرد2",
    "province": "لرستان",
    "county": "بروجرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5488",
    "sourceId": "5488",
    "name": "سپیددشت",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": 33.2514,
    "longitude": 48.8485,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5489",
    "sourceId": "5489",
    "name": "بیران شهر",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5490",
    "sourceId": "5490",
    "name": "زاغه",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": 33.4999,
    "longitude": 48.706,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5491",
    "sourceId": "5491",
    "name": "خرم آباد",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": 33.4842,
    "longitude": 48.3538,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5492",
    "sourceId": "5492",
    "name": "خرم آباد1",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5493",
    "sourceId": "5493",
    "name": "خرم آباد2",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5494",
    "sourceId": "5494",
    "name": "خرم آباد3",
    "province": "لرستان",
    "county": "خرم آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5495",
    "sourceId": "5495",
    "name": "هفت چشمه",
    "province": "لرستان",
    "county": "دلفان",
    "latitude": 33.8109,
    "longitude": 47.7687,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5496",
    "sourceId": "5496",
    "name": "نورآباد",
    "province": "لرستان",
    "county": "دلفان",
    "latitude": 33.4755,
    "longitude": 48.4033,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5497",
    "sourceId": "5497",
    "name": "برخوردار",
    "province": "لرستان",
    "county": "دلفان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5498",
    "sourceId": "5498",
    "name": "چالانچولان",
    "province": "لرستان",
    "county": "دورود",
    "latitude": 33.6652,
    "longitude": 48.9071,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5499",
    "sourceId": "5499",
    "name": "دورود",
    "province": "لرستان",
    "county": "دورود",
    "latitude": 33.4993,
    "longitude": 49.053,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5500",
    "sourceId": "5500",
    "name": "گراب",
    "province": "لرستان",
    "county": "کوهدشت",
    "latitude": 33.4853,
    "longitude": 48.4897,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5501",
    "sourceId": "5501",
    "name": "کوهدشت",
    "province": "لرستان",
    "county": "کوهدشت",
    "latitude": 33.5338,
    "longitude": 47.6079,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5502",
    "sourceId": "5502",
    "name": "کوهنانی",
    "province": "لرستان",
    "county": "کوهدشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5503",
    "sourceId": "5503",
    "name": "درب گنبد",
    "province": "لرستان",
    "county": "کوهدشت",
    "latitude": 33.6905,
    "longitude": 47.1502,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5504",
    "sourceId": "5504",
    "name": "مومن آباد",
    "province": "لرستان",
    "county": "ازنا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5505",
    "sourceId": "5505",
    "name": "ازنا",
    "province": "لرستان",
    "county": "ازنا",
    "latitude": 33.4568,
    "longitude": 49.4537,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5506",
    "sourceId": "5506",
    "name": "پلدختر",
    "province": "لرستان",
    "county": "پلدختر",
    "latitude": 33.1524,
    "longitude": 47.7117,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5507",
    "sourceId": "5507",
    "name": "سراب حمام",
    "province": "لرستان",
    "county": "پلدختر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5508",
    "sourceId": "5508",
    "name": "فیروزآباد",
    "province": "لرستان",
    "county": "سلسله",
    "latitude": 33.9065,
    "longitude": 48.0896,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5509",
    "sourceId": "5509",
    "name": "الشتر",
    "province": "لرستان",
    "county": "سلسله",
    "latitude": 33.8628,
    "longitude": 48.262,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5510",
    "sourceId": "5510",
    "name": "سراب دوره",
    "province": "لرستان",
    "county": "چگنی",
    "latitude": 33.5637,
    "longitude": 48.0225,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5511",
    "sourceId": "5511",
    "name": "چم پلک",
    "province": "لرستان",
    "county": "چگنی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5512",
    "sourceId": "5512",
    "name": "ویسیان",
    "province": "لرستان",
    "county": "چگنی",
    "latitude": 33.4866,
    "longitude": 48.0304,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5513",
    "sourceId": "5513",
    "name": "سوری",
    "province": "لرستان",
    "county": "رومشکان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5514",
    "sourceId": "5514",
    "name": "چقابل",
    "province": "لرستان",
    "county": "رومشکان",
    "latitude": 33.6663,
    "longitude": 48.5189,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5515",
    "sourceId": "5515",
    "name": "معمولان",
    "province": "لرستان",
    "county": "معمولان",
    "latitude": 33.3797,
    "longitude": 47.9605,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5516",
    "sourceId": "5516",
    "name": "ایلام",
    "province": "ایلام",
    "county": "ایلام",
    "latitude": 33.6379,
    "longitude": 46.4203,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5517",
    "sourceId": "5517",
    "name": "جعفراباد",
    "province": "ایلام",
    "county": "ایلام",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5518",
    "sourceId": "5518",
    "name": "دره شهر",
    "province": "ایلام",
    "county": "دره شهر",
    "latitude": 33.1385,
    "longitude": 47.3754,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5519",
    "sourceId": "5519",
    "name": "ماژین",
    "province": "ایلام",
    "county": "دره شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5520",
    "sourceId": "5520",
    "name": "پهله",
    "province": "ایلام",
    "county": "دهلران",
    "latitude": 33.0119,
    "longitude": 46.8816,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5521",
    "sourceId": "5521",
    "name": "دهلران",
    "province": "ایلام",
    "county": "دهلران",
    "latitude": 32.6915,
    "longitude": 47.2675,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5522",
    "sourceId": "5522",
    "name": "موسیان",
    "province": "ایلام",
    "county": "دهلران",
    "latitude": 32.521,
    "longitude": 47.3767,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5523",
    "sourceId": "5523",
    "name": "میمه",
    "province": "ایلام",
    "county": "دهلران",
    "latitude": 33.228,
    "longitude": 46.9196,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5524",
    "sourceId": "5524",
    "name": "دشت عباس",
    "province": "ایلام",
    "county": "دهلران",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5525",
    "sourceId": "5525",
    "name": "سرابله",
    "province": "ایلام",
    "county": "چرداول",
    "latitude": 33.7676,
    "longitude": 46.5655,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5526",
    "sourceId": "5526",
    "name": "شباب",
    "province": "ایلام",
    "county": "چرداول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5527",
    "sourceId": "5527",
    "name": "بلاوه",
    "province": "ایلام",
    "county": "چرداول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5528",
    "sourceId": "5528",
    "name": "آسمان آباد",
    "province": "ایلام",
    "county": "چرداول",
    "latitude": 33.8619,
    "longitude": 46.4518,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5529",
    "sourceId": "5529",
    "name": "صالح آباد",
    "province": "ایلام",
    "county": "مهران",
    "latitude": 33.4694,
    "longitude": 46.1889,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5530",
    "sourceId": "5530",
    "name": "مهران",
    "province": "ایلام",
    "county": "مهران",
    "latitude": 33.1237,
    "longitude": 46.1667,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5531",
    "sourceId": "5531",
    "name": "مورموری",
    "province": "ایلام",
    "county": "آبدانان",
    "latitude": 32.7255,
    "longitude": 47.6774,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5532",
    "sourceId": "5532",
    "name": "آبدانان",
    "province": "ایلام",
    "county": "آبدانان",
    "latitude": 32.9902,
    "longitude": 47.4222,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5533",
    "sourceId": "5533",
    "name": "سراب باغ",
    "province": "ایلام",
    "county": "آبدانان",
    "latitude": 32.8985,
    "longitude": 47.5729,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5534",
    "sourceId": "5534",
    "name": "زرنه",
    "province": "ایلام",
    "county": "ایوان",
    "latitude": 33.9285,
    "longitude": 46.1826,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5535",
    "sourceId": "5535",
    "name": "ایوان",
    "province": "ایلام",
    "county": "ایوان",
    "latitude": 33.8282,
    "longitude": 46.3096,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5536",
    "sourceId": "5536",
    "name": "ارکواز",
    "province": "ایلام",
    "county": "ملکشاهی",
    "latitude": 33.3847,
    "longitude": 46.5974,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5537",
    "sourceId": "5537",
    "name": "دلگشا",
    "province": "ایلام",
    "county": "ملکشاهی",
    "latitude": 33.4056,
    "longitude": 46.5945,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5538",
    "sourceId": "5538",
    "name": "مهر",
    "province": "ایلام",
    "county": "ملکشاهی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5539",
    "sourceId": "5539",
    "name": "لومار",
    "province": "ایلام",
    "county": "سیروان",
    "latitude": 33.5673,
    "longitude": 46.8146,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5540",
    "sourceId": "5540",
    "name": "بدره",
    "province": "ایلام",
    "county": "بدره",
    "latitude": 33.306,
    "longitude": 47.0386,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5541",
    "sourceId": "5541",
    "name": "چشمه شیرین",
    "province": "ایلام",
    "county": "بدره",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5542",
    "sourceId": "5542",
    "name": "توحید",
    "province": "ایلام",
    "county": "هلیلان",
    "latitude": 33.7281,
    "longitude": 47.0679,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5543",
    "sourceId": "5543",
    "name": "چوار",
    "province": "ایلام",
    "county": "چوار",
    "latitude": 33.6967,
    "longitude": 46.2968,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5544",
    "sourceId": "5544",
    "name": "یاسوج",
    "province": "کهگیلویه و بویراحمد",
    "county": "بویراحمد",
    "latitude": 30.6712,
    "longitude": 51.5912,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5545",
    "sourceId": "5545",
    "name": "گراب سفلی",
    "province": "کهگیلویه و بویراحمد",
    "county": "بویراحمد",
    "latitude": 30.8912,
    "longitude": 50.9312,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5546",
    "sourceId": "5546",
    "name": "چیتاب",
    "province": "کهگیلویه و بویراحمد",
    "county": "بویراحمد",
    "latitude": 30.9312,
    "longitude": 51.3412,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5547",
    "sourceId": "5547",
    "name": "سپیدار",
    "province": "کهگیلویه و بویراحمد",
    "county": "بویراحمد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5548",
    "sourceId": "5548",
    "name": "قلعه رییسی",
    "province": "کهگیلویه و بویراحمد",
    "county": "کهگیلویه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5549",
    "sourceId": "5549",
    "name": "دهدشت",
    "province": "کهگیلویه و بویراحمد",
    "county": "کهگیلویه",
    "latitude": 30.7912,
    "longitude": 50.5612,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5550",
    "sourceId": "5550",
    "name": "دیشموک",
    "province": "کهگیلویه و بویراحمد",
    "county": "کهگیلویه",
    "latitude": 31.1412,
    "longitude": 50.1412,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5551",
    "sourceId": "5551",
    "name": "سوق",
    "province": "کهگیلویه و بویراحمد",
    "county": "کهگیلویه",
    "latitude": 30.8212,
    "longitude": 50.4812,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5552",
    "sourceId": "5552",
    "name": "دوگنبدان",
    "province": "کهگیلویه و بویراحمد",
    "county": "گچساران",
    "latitude": 30.3645,
    "longitude": 50.7912,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5553",
    "sourceId": "5553",
    "name": "پاتاوه",
    "province": "کهگیلویه و بویراحمد",
    "county": "دنا",
    "latitude": 30.9912,
    "longitude": 51.2312,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5554",
    "sourceId": "5554",
    "name": "سی سخت",
    "province": "کهگیلویه و بویراحمد",
    "county": "دنا",
    "latitude": 30.8631,
    "longitude": 51.4423,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5555",
    "sourceId": "5555",
    "name": "سرآسیاب یوسفی",
    "province": "کهگیلویه و بویراحمد",
    "county": "بهمیی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5556",
    "sourceId": "5556",
    "name": "لیکک",
    "province": "کهگیلویه و بویراحمد",
    "county": "بهمیی",
    "latitude": 30.8912,
    "longitude": 50.0912,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5557",
    "sourceId": "5557",
    "name": "قلعه ممبی",
    "province": "کهگیلویه و بویراحمد",
    "county": "بهمیی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5558",
    "sourceId": "5558",
    "name": "چرام",
    "province": "کهگیلویه و بویراحمد",
    "county": "چرام",
    "latitude": 30.7412,
    "longitude": 50.7412,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5559",
    "sourceId": "5559",
    "name": "سرفاریاب",
    "province": "کهگیلویه و بویراحمد",
    "county": "چرام",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5560",
    "sourceId": "5560",
    "name": "باشت",
    "province": "کهگیلویه و بویراحمد",
    "county": "باشت",
    "latitude": 30.3612,
    "longitude": 51.1612,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5561",
    "sourceId": "5561",
    "name": "بوستان",
    "province": "کهگیلویه و بویراحمد",
    "county": "باشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5562",
    "sourceId": "5562",
    "name": "لنده",
    "province": "کهگیلویه و بویراحمد",
    "county": "لنده",
    "latitude": 31.0212,
    "longitude": 50.4612,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5563",
    "sourceId": "5563",
    "name": "مارگون",
    "province": "کهگیلویه و بویراحمد",
    "county": "مارگون",
    "latitude": 31.1512,
    "longitude": 51.2912,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5564",
    "sourceId": "5564",
    "name": "خارک",
    "province": "بوشهر",
    "county": "بوشهر",
    "latitude": 29.2406,
    "longitude": 50.3117,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5565",
    "sourceId": "5565",
    "name": "بوشهر",
    "province": "بوشهر",
    "county": "بوشهر",
    "latitude": 28.9311,
    "longitude": 50.8458,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5566",
    "sourceId": "5566",
    "name": "بوشهر1",
    "province": "بوشهر",
    "county": "بوشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5567",
    "sourceId": "5567",
    "name": "بوشهر2",
    "province": "بوشهر",
    "county": "بوشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5568",
    "sourceId": "5568",
    "name": "عالی شهر",
    "province": "بوشهر",
    "county": "بوشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5569",
    "sourceId": "5569",
    "name": "چغادک",
    "province": "بوشهر",
    "county": "بوشهر",
    "latitude": 28.988,
    "longitude": 51.0358,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5570",
    "sourceId": "5570",
    "name": "دلوار",
    "province": "بوشهر",
    "county": "تنگستان",
    "latitude": 28.7629,
    "longitude": 51.0719,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5571",
    "sourceId": "5571",
    "name": "اهرم",
    "province": "بوشهر",
    "county": "تنگستان",
    "latitude": 28.883,
    "longitude": 51.2742,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5572",
    "sourceId": "5572",
    "name": "آباد",
    "province": "بوشهر",
    "county": "تنگستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5573",
    "sourceId": "5573",
    "name": "سعد آباد",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.3848,
    "longitude": 51.1166,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5574",
    "sourceId": "5574",
    "name": "وحدتیه",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.4831,
    "longitude": 51.237,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5575",
    "sourceId": "5575",
    "name": "شبانکاره",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.4697,
    "longitude": 50.991,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5576",
    "sourceId": "5576",
    "name": "برازجان",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.2661,
    "longitude": 51.2121,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5577",
    "sourceId": "5577",
    "name": "دالکی",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.4307,
    "longitude": 51.2925,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5578",
    "sourceId": "5578",
    "name": "تنگ ارم",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.1545,
    "longitude": 51.5294,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5579",
    "sourceId": "5579",
    "name": "کلمه",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 28.9437,
    "longitude": 51.4582,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5580",
    "sourceId": "5580",
    "name": "بوشکان",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5581",
    "sourceId": "5581",
    "name": "آب پخش",
    "province": "بوشهر",
    "county": "دشتستان",
    "latitude": 29.3485,
    "longitude": 51.0756,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5582",
    "sourceId": "5582",
    "name": "کاکی",
    "province": "بوشهر",
    "county": "دشتی",
    "latitude": 28.3366,
    "longitude": 51.5239,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5583",
    "sourceId": "5583",
    "name": "بادوله",
    "province": "بوشهر",
    "county": "دشتی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5584",
    "sourceId": "5584",
    "name": "خورموج",
    "province": "بوشهر",
    "county": "دشتی",
    "latitude": 28.6543,
    "longitude": 51.3759,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5585",
    "sourceId": "5585",
    "name": "شنبه",
    "province": "بوشهر",
    "county": "دشتی",
    "latitude": 28.3953,
    "longitude": 51.7645,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5586",
    "sourceId": "5586",
    "name": "بردخون",
    "province": "بوشهر",
    "county": "دیر",
    "latitude": 28.0624,
    "longitude": 51.4772,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5587",
    "sourceId": "5587",
    "name": "بندردیر",
    "province": "بوشهر",
    "county": "دیر",
    "latitude": 27.8398,
    "longitude": 51.9378,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5588",
    "sourceId": "5588",
    "name": "بردستان",
    "province": "بوشهر",
    "county": "دیر",
    "latitude": 27.874,
    "longitude": 51.9596,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5589",
    "sourceId": "5589",
    "name": "دوراهک",
    "province": "بوشهر",
    "county": "دیر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5590",
    "sourceId": "5590",
    "name": "آبدان",
    "province": "بوشهر",
    "county": "دیر",
    "latitude": 28.0812,
    "longitude": 51.7703,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5591",
    "sourceId": "5591",
    "name": "بندرکنگان",
    "province": "بوشهر",
    "county": "کنگان",
    "latitude": 27.8341,
    "longitude": 52.0624,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5592",
    "sourceId": "5592",
    "name": "بنک",
    "province": "بوشهر",
    "county": "کنگان",
    "latitude": 27.872,
    "longitude": 52.027,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5593",
    "sourceId": "5593",
    "name": "شیرینو",
    "province": "بوشهر",
    "county": "کنگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5594",
    "sourceId": "5594",
    "name": "سیراف",
    "province": "بوشهر",
    "county": "کنگان",
    "latitude": 27.6649,
    "longitude": 52.348,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5595",
    "sourceId": "5595",
    "name": "بندرریگ",
    "province": "بوشهر",
    "county": "گناوه",
    "latitude": 29.464,
    "longitude": 50.6384,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5596",
    "sourceId": "5596",
    "name": "بندرگناوه",
    "province": "بوشهر",
    "county": "گناوه",
    "latitude": 29.5798,
    "longitude": 50.5173,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5597",
    "sourceId": "5597",
    "name": "امام حسن",
    "province": "بوشهر",
    "county": "دیلم",
    "latitude": 27.4744,
    "longitude": 52.6069,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5598",
    "sourceId": "5598",
    "name": "بندردیلم",
    "province": "بوشهر",
    "county": "دیلم",
    "latitude": 30.0543,
    "longitude": 50.1582,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5599",
    "sourceId": "5599",
    "name": "انارستان",
    "province": "بوشهر",
    "county": "جم",
    "latitude": 28.0322,
    "longitude": 52.065,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5600",
    "sourceId": "5600",
    "name": "ریز",
    "province": "بوشهر",
    "county": "جم",
    "latitude": 28.0517,
    "longitude": 52.0837,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5601",
    "sourceId": "5601",
    "name": "جم",
    "province": "بوشهر",
    "county": "جم",
    "latitude": 27.8263,
    "longitude": 52.3264,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5602",
    "sourceId": "5602",
    "name": "بهارستان",
    "province": "بوشهر",
    "county": "جم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5603",
    "sourceId": "5603",
    "name": "عسلویه",
    "province": "بوشهر",
    "county": "عسلویه",
    "latitude": 27.476,
    "longitude": 52.607,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5604",
    "sourceId": "5604",
    "name": "نخل تقی",
    "province": "بوشهر",
    "county": "عسلویه",
    "latitude": 27.4981,
    "longitude": 52.5839,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5605",
    "sourceId": "5605",
    "name": "بیدخون",
    "province": "بوشهر",
    "county": "عسلویه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5606",
    "sourceId": "5606",
    "name": "چاه مبارک",
    "province": "بوشهر",
    "county": "عسلویه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5607",
    "sourceId": "5607",
    "name": "ابهر",
    "province": "زنجان",
    "county": "ابهر",
    "latitude": 36.1454,
    "longitude": 49.213,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5608",
    "sourceId": "5608",
    "name": "صایین قلعه",
    "province": "زنجان",
    "county": "ابهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5609",
    "sourceId": "5609",
    "name": "هیدج",
    "province": "زنجان",
    "county": "ابهر",
    "latitude": 36.2521,
    "longitude": 49.1303,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5610",
    "sourceId": "5610",
    "name": "گرماب",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": 35.8479,
    "longitude": 48.1962,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5611",
    "sourceId": "5611",
    "name": "زرین رود",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": 35.7565,
    "longitude": 48.4812,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5612",
    "sourceId": "5612",
    "name": "قیدار",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": 36.1227,
    "longitude": 48.5911,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5613",
    "sourceId": "5613",
    "name": "سهرورد",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": 36.0706,
    "longitude": 48.4416,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5614",
    "sourceId": "5614",
    "name": "کرسف",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5615",
    "sourceId": "5615",
    "name": "نوربهار",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5616",
    "sourceId": "5616",
    "name": "سجاس",
    "province": "زنجان",
    "county": "خدابنده",
    "latitude": 36.2403,
    "longitude": 48.5531,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5617",
    "sourceId": "5617",
    "name": "نیک پی",
    "province": "زنجان",
    "county": "زنجان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5618",
    "sourceId": "5618",
    "name": "زنجان",
    "province": "زنجان",
    "county": "زنجان",
    "latitude": 36.67,
    "longitude": 48.4795,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5619",
    "sourceId": "5619",
    "name": "ارمغانخانه",
    "province": "زنجان",
    "county": "زنجان",
    "latitude": 36.9773,
    "longitude": 48.3732,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5620",
    "sourceId": "5620",
    "name": "حلب",
    "province": "زنجان",
    "county": "ایجرود",
    "latitude": 36.2953,
    "longitude": 48.0595,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5621",
    "sourceId": "5621",
    "name": "زرین آباد",
    "province": "زنجان",
    "county": "ایجرود",
    "latitude": 36.4285,
    "longitude": 48.2816,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5622",
    "sourceId": "5622",
    "name": "خرمدره",
    "province": "زنجان",
    "county": "خرمدره",
    "latitude": 36.2035,
    "longitude": 49.1882,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5623",
    "sourceId": "5623",
    "name": "چورزق",
    "province": "زنجان",
    "county": "طارم",
    "latitude": 36.9982,
    "longitude": 48.7776,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5624",
    "sourceId": "5624",
    "name": "آب بر",
    "province": "زنجان",
    "county": "طارم",
    "latitude": 36.9259,
    "longitude": 48.9533,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5625",
    "sourceId": "5625",
    "name": "گیلوان",
    "province": "زنجان",
    "county": "طارم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5626",
    "sourceId": "5626",
    "name": "دندی",
    "province": "زنجان",
    "county": "ماهنشان",
    "latitude": 36.5542,
    "longitude": 47.6208,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5627",
    "sourceId": "5627",
    "name": "ماه نشان",
    "province": "زنجان",
    "county": "ماهنشان",
    "latitude": 36.7457,
    "longitude": 47.6717,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5628",
    "sourceId": "5628",
    "name": "سلطانیه",
    "province": "زنجان",
    "county": "سلطانیه",
    "latitude": 36.4345,
    "longitude": 48.7941,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5629",
    "sourceId": "5629",
    "name": "گوزلدره‌سفلی",
    "province": "زنجان",
    "county": "سلطانیه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5630",
    "sourceId": "5630",
    "name": "امیریه",
    "province": "سمنان",
    "county": "دامغان",
    "latitude": 36.0268,
    "longitude": 54.1406,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5631",
    "sourceId": "5631",
    "name": "دامغان",
    "province": "سمنان",
    "county": "دامغان",
    "latitude": 36.1675,
    "longitude": 54.338,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5632",
    "sourceId": "5632",
    "name": "دیباج",
    "province": "سمنان",
    "county": "دامغان",
    "latitude": 36.4283,
    "longitude": 54.2295,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5633",
    "sourceId": "5633",
    "name": "کلاته",
    "province": "سمنان",
    "county": "دامغان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5634",
    "sourceId": "5634",
    "name": "سمنان",
    "province": "سمنان",
    "county": "سمنان",
    "latitude": 35.5774,
    "longitude": 53.3951,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5635",
    "sourceId": "5635",
    "name": "بسطام",
    "province": "سمنان",
    "county": "شاهرود",
    "latitude": 36.4828,
    "longitude": 55.001,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5636",
    "sourceId": "5636",
    "name": "مجن",
    "province": "سمنان",
    "county": "شاهرود",
    "latitude": 36.4797,
    "longitude": 54.6484,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5637",
    "sourceId": "5637",
    "name": "کلاته خیج",
    "province": "سمنان",
    "county": "شاهرود",
    "latitude": 36.6737,
    "longitude": 55.2969,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5638",
    "sourceId": "5638",
    "name": "بیارجمند",
    "province": "سمنان",
    "county": "شاهرود",
    "latitude": 36.079,
    "longitude": 55.8099,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5639",
    "sourceId": "5639",
    "name": "شاهرود",
    "province": "سمنان",
    "county": "شاهرود",
    "latitude": 36.4195,
    "longitude": 54.965,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5640",
    "sourceId": "5640",
    "name": "رودیان",
    "province": "سمنان",
    "county": "شاهرود",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5641",
    "sourceId": "5641",
    "name": "ایوانکی",
    "province": "سمنان",
    "county": "گرمسار",
    "latitude": 35.3442,
    "longitude": 52.0699,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5642",
    "sourceId": "5642",
    "name": "گرمسار",
    "province": "سمنان",
    "county": "گرمسار",
    "latitude": 35.2221,
    "longitude": 52.3385,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5643",
    "sourceId": "5643",
    "name": "شهمیرزاد",
    "province": "سمنان",
    "county": "مهدی شهر",
    "latitude": 35.7735,
    "longitude": 53.328,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5644",
    "sourceId": "5644",
    "name": "مهدی شهر",
    "province": "سمنان",
    "county": "مهدی شهر",
    "latitude": 35.7108,
    "longitude": 53.3556,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5645",
    "sourceId": "5645",
    "name": "درجزین",
    "province": "سمنان",
    "county": "مهدی شهر",
    "latitude": 35.6539,
    "longitude": 53.338,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5646",
    "sourceId": "5646",
    "name": "آرادان",
    "province": "سمنان",
    "county": "آرادان",
    "latitude": 35.2478,
    "longitude": 52.4928,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5647",
    "sourceId": "5647",
    "name": "کهن آباد",
    "province": "سمنان",
    "county": "آرادان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5648",
    "sourceId": "5648",
    "name": "میامی",
    "province": "سمنان",
    "county": "میامی",
    "latitude": 36.4086,
    "longitude": 55.6546,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5649",
    "sourceId": "5649",
    "name": "رضوان",
    "province": "سمنان",
    "county": "میامی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5650",
    "sourceId": "5650",
    "name": "سرخه",
    "province": "سمنان",
    "county": "سرخه",
    "latitude": 35.4639,
    "longitude": 53.2135,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5651",
    "sourceId": "5651",
    "name": "خرانق",
    "province": "یزد",
    "county": "اردکان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5652",
    "sourceId": "5652",
    "name": "اردکان",
    "province": "یزد",
    "county": "اردکان",
    "latitude": 32.3063,
    "longitude": 54.016,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5653",
    "sourceId": "5653",
    "name": "احمدآباد",
    "province": "یزد",
    "county": "اردکان",
    "latitude": 32.3577,
    "longitude": 53.9922,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5654",
    "sourceId": "5654",
    "name": "عقدا",
    "province": "یزد",
    "county": "اردکان",
    "latitude": 32.44,
    "longitude": 53.6285,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5655",
    "sourceId": "5655",
    "name": "بافق",
    "province": "یزد",
    "county": "بافق",
    "latitude": 31.5997,
    "longitude": 55.3967,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5656",
    "sourceId": "5656",
    "name": "تفت",
    "province": "یزد",
    "county": "تفت",
    "latitude": 31.752,
    "longitude": 54.2174,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5657",
    "sourceId": "5657",
    "name": "نیر",
    "province": "یزد",
    "county": "تفت",
    "latitude": 31.4846,
    "longitude": 54.126,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5658",
    "sourceId": "5658",
    "name": "بخ",
    "province": "یزد",
    "county": "تفت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5659",
    "sourceId": "5659",
    "name": "مهریز",
    "province": "یزد",
    "county": "مهریز",
    "latitude": 31.5842,
    "longitude": 54.4446,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5660",
    "sourceId": "5660",
    "name": "یزد_منطقه تاریخی",
    "province": "یزد",
    "county": "یزد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5661",
    "sourceId": "5661",
    "name": "یزد",
    "province": "یزد",
    "county": "یزد",
    "latitude": 31.9052,
    "longitude": 54.3701,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5662",
    "sourceId": "5662",
    "name": "شاهدیه",
    "province": "یزد",
    "county": "یزد",
    "latitude": 31.9422,
    "longitude": 54.2828,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5663",
    "sourceId": "5663",
    "name": "حمیدیا",
    "province": "یزد",
    "county": "یزد",
    "latitude": 31.8254,
    "longitude": 54.3937,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5664",
    "sourceId": "5664",
    "name": "میبد",
    "province": "یزد",
    "county": "میبد",
    "latitude": 32.2511,
    "longitude": 54.0159,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5665",
    "sourceId": "5665",
    "name": "ندوشن",
    "province": "یزد",
    "county": "میبد",
    "latitude": 32.0282,
    "longitude": 53.5494,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5666",
    "sourceId": "5666",
    "name": "بفروییه",
    "province": "یزد",
    "county": "میبد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5667",
    "sourceId": "5667",
    "name": "مهردشت",
    "province": "یزد",
    "county": "ابرکوه",
    "latitude": 31.0245,
    "longitude": 53.3488,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5668",
    "sourceId": "5668",
    "name": "ابرکوه",
    "province": "یزد",
    "county": "ابرکوه",
    "latitude": 31.1325,
    "longitude": 53.2803,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5669",
    "sourceId": "5669",
    "name": "خضرآباد",
    "province": "یزد",
    "county": "اشکذر",
    "latitude": 31.866,
    "longitude": 53.9524,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5670",
    "sourceId": "5670",
    "name": "اشکذر",
    "province": "یزد",
    "county": "اشکذر",
    "latitude": 32.0005,
    "longitude": 54.2072,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5671",
    "sourceId": "5671",
    "name": "مجومرد",
    "province": "یزد",
    "county": "اشکذر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5672",
    "sourceId": "5672",
    "name": "هرات",
    "province": "یزد",
    "county": "خاتم",
    "latitude": 30.0586,
    "longitude": 54.3674,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5673",
    "sourceId": "5673",
    "name": "بهاباد",
    "province": "یزد",
    "county": "بهاباد",
    "latitude": 31.8768,
    "longitude": 56.0191,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5674",
    "sourceId": "5674",
    "name": "مروست",
    "province": "یزد",
    "county": "مروست",
    "latitude": 30.4774,
    "longitude": 54.2126,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5675",
    "sourceId": "5675",
    "name": "زارچ",
    "province": "یزد",
    "county": "زارچ",
    "latitude": 31.9903,
    "longitude": 54.2354,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5676",
    "sourceId": "5676",
    "name": "تنب بزرگ",
    "province": "هرمزگان",
    "county": "ابوموسی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5677",
    "sourceId": "5677",
    "name": "ابوموسی",
    "province": "هرمزگان",
    "county": "ابوموسی",
    "latitude": 25.8778,
    "longitude": 55.0306,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5678",
    "sourceId": "5678",
    "name": "فین",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": 27.631,
    "longitude": 55.8953,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5679",
    "sourceId": "5679",
    "name": "بندر عباس",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": 27.1842,
    "longitude": 56.2893,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5680",
    "sourceId": "5680",
    "name": "تازیان پایین",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5681",
    "sourceId": "5681",
    "name": "تخت",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": 27.5012,
    "longitude": 56.6362,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5682",
    "sourceId": "5682",
    "name": "قلعه قاضی",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": 27.4456,
    "longitude": 56.545,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5683",
    "sourceId": "5683",
    "name": "هرمز",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": 27.0955,
    "longitude": 56.4527,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5684",
    "sourceId": "5684",
    "name": "شمیل",
    "province": "هرمزگان",
    "county": "بندر عباس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5685",
    "sourceId": "5685",
    "name": "چارک",
    "province": "هرمزگان",
    "county": "بندر لنگه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5686",
    "sourceId": "5686",
    "name": "کیش",
    "province": "هرمزگان",
    "county": "بندر لنگه",
    "latitude": 26.5362,
    "longitude": 53.9743,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5687",
    "sourceId": "5687",
    "name": "کنگ",
    "province": "هرمزگان",
    "county": "بندر لنگه",
    "latitude": 26.5704,
    "longitude": 53.9402,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5688",
    "sourceId": "5688",
    "name": "بندر لنگه",
    "province": "هرمزگان",
    "county": "بندر لنگه",
    "latitude": 26.5813,
    "longitude": 54.6377,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5689",
    "sourceId": "5689",
    "name": "لمزان",
    "province": "هرمزگان",
    "county": "بندر لنگه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5690",
    "sourceId": "5690",
    "name": "سوزا",
    "province": "هرمزگان",
    "county": "قشم",
    "latitude": 26.7776,
    "longitude": 56.0631,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5691",
    "sourceId": "5691",
    "name": "رمکان",
    "province": "هرمزگان",
    "county": "قشم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5692",
    "sourceId": "5692",
    "name": "لافت",
    "province": "هرمزگان",
    "county": "قشم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5693",
    "sourceId": "5693",
    "name": "قشم",
    "province": "هرمزگان",
    "county": "قشم",
    "latitude": 26.7687,
    "longitude": 55.8477,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5694",
    "sourceId": "5694",
    "name": "درگهان",
    "province": "هرمزگان",
    "county": "قشم",
    "latitude": 26.9675,
    "longitude": 56.0778,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5695",
    "sourceId": "5695",
    "name": "طبل",
    "province": "هرمزگان",
    "county": "قشم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5696",
    "sourceId": "5696",
    "name": "سندرک",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": 26.8371,
    "longitude": 57.4254,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5697",
    "sourceId": "5697",
    "name": "میناب",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": 27.1506,
    "longitude": 57.0753,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5698",
    "sourceId": "5698",
    "name": "تیرور",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5699",
    "sourceId": "5699",
    "name": "هشتبندی",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": 27.1581,
    "longitude": 57.4498,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5700",
    "sourceId": "5700",
    "name": "زهوکی",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5701",
    "sourceId": "5701",
    "name": "کرگان",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5702",
    "sourceId": "5702",
    "name": "بند زرک",
    "province": "هرمزگان",
    "county": "میناب",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5703",
    "sourceId": "5703",
    "name": "بندر جاسک",
    "province": "هرمزگان",
    "county": "جاسک",
    "latitude": 25.7884,
    "longitude": 57.7796,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5704",
    "sourceId": "5704",
    "name": "لیردف",
    "province": "هرمزگان",
    "county": "جاسک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5705",
    "sourceId": "5705",
    "name": "زیارتعلی",
    "province": "هرمزگان",
    "county": "رودان",
    "latitude": 27.7415,
    "longitude": 57.2264,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5706",
    "sourceId": "5706",
    "name": "دهبارز",
    "province": "هرمزگان",
    "county": "رودان",
    "latitude": 27.4413,
    "longitude": 57.1909,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5707",
    "sourceId": "5707",
    "name": "بالا شهر",
    "province": "هرمزگان",
    "county": "رودان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5708",
    "sourceId": "5708",
    "name": "بیکاء",
    "province": "هرمزگان",
    "county": "رودان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5709",
    "sourceId": "5709",
    "name": "فارغان",
    "province": "هرمزگان",
    "county": "حاجی آباد",
    "latitude": 28.0078,
    "longitude": 56.2551,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5710",
    "sourceId": "5710",
    "name": "حاجی آباد",
    "province": "هرمزگان",
    "county": "حاجی آباد",
    "latitude": 28.3072,
    "longitude": 55.8985,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5711",
    "sourceId": "5711",
    "name": "سرگز",
    "province": "هرمزگان",
    "county": "حاجی آباد",
    "latitude": 27.9399,
    "longitude": 56.6628,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5712",
    "sourceId": "5712",
    "name": "جناح",
    "province": "هرمزگان",
    "county": "بستک",
    "latitude": 27.0174,
    "longitude": 54.284,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5713",
    "sourceId": "5713",
    "name": "هنگوییه",
    "province": "هرمزگان",
    "county": "بستک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5714",
    "sourceId": "5714",
    "name": "بستک",
    "province": "هرمزگان",
    "county": "بستک",
    "latitude": 27.1977,
    "longitude": 54.3626,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5715",
    "sourceId": "5715",
    "name": "کوهیچ",
    "province": "هرمزگان",
    "county": "بستک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5716",
    "sourceId": "5716",
    "name": "رویدر",
    "province": "هرمزگان",
    "county": "خمیر",
    "latitude": 27.4646,
    "longitude": 55.4191,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5717",
    "sourceId": "5717",
    "name": "خمیر",
    "province": "هرمزگان",
    "county": "خمیر",
    "latitude": 26.9519,
    "longitude": 55.5855,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5718",
    "sourceId": "5718",
    "name": "پل",
    "province": "هرمزگان",
    "county": "خمیر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5719",
    "sourceId": "5719",
    "name": "کهورستان",
    "province": "هرمزگان",
    "county": "خمیر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5720",
    "sourceId": "5720",
    "name": "کوشکنار",
    "province": "هرمزگان",
    "county": "پارسیان",
    "latitude": 27.2526,
    "longitude": 52.8671,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5721",
    "sourceId": "5721",
    "name": "پارسیان",
    "province": "هرمزگان",
    "county": "پارسیان",
    "latitude": 27.2082,
    "longitude": 53.0351,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5722",
    "sourceId": "5722",
    "name": "دشتی",
    "province": "هرمزگان",
    "county": "پارسیان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5723",
    "sourceId": "5723",
    "name": "کوهستک",
    "province": "هرمزگان",
    "county": "سیریک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5724",
    "sourceId": "5724",
    "name": "سیریک",
    "province": "هرمزگان",
    "county": "سیریک",
    "latitude": 26.5177,
    "longitude": 57.1018,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5725",
    "sourceId": "5725",
    "name": "گروک",
    "province": "هرمزگان",
    "county": "سیریک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5726",
    "sourceId": "5726",
    "name": "سردشت",
    "province": "هرمزگان",
    "county": "بشاگرد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5727",
    "sourceId": "5727",
    "name": "گوهران",
    "province": "هرمزگان",
    "county": "بشاگرد",
    "latitude": 26.5969,
    "longitude": 57.8951,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5728",
    "sourceId": "5728",
    "name": "تهران",
    "province": "تهران",
    "county": "تهران",
    "latitude": 35.6893,
    "longitude": 51.3896,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5729",
    "sourceId": "5729",
    "name": "دماوند",
    "province": "تهران",
    "county": "دماوند",
    "latitude": 35.718,
    "longitude": 52.0682,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5730",
    "sourceId": "5730",
    "name": "کیلان",
    "province": "تهران",
    "county": "دماوند",
    "latitude": 35.5505,
    "longitude": 52.1684,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5731",
    "sourceId": "5731",
    "name": "آبسرد",
    "province": "تهران",
    "county": "دماوند",
    "latitude": 35.6232,
    "longitude": 52.1528,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5732",
    "sourceId": "5732",
    "name": "رودهن",
    "province": "تهران",
    "county": "دماوند",
    "latitude": 35.7348,
    "longitude": 51.9064,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5733",
    "sourceId": "5733",
    "name": "آبعلی",
    "province": "تهران",
    "county": "دماوند",
    "latitude": 35.762,
    "longitude": 51.9628,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5734",
    "sourceId": "5734",
    "name": "حسن‌آباد",
    "province": "تهران",
    "county": "ری",
    "latitude": 35.6861,
    "longitude": 51.4102,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5735",
    "sourceId": "5735",
    "name": "باقرشهر",
    "province": "تهران",
    "county": "ری",
    "latitude": 35.5338,
    "longitude": 51.4054,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5736",
    "sourceId": "5736",
    "name": "کهریزک",
    "province": "تهران",
    "county": "ری",
    "latitude": 35.5173,
    "longitude": 51.3619,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5737",
    "sourceId": "5737",
    "name": "ری",
    "province": "تهران",
    "county": "ری",
    "latitude": 35.599,
    "longitude": 51.4358,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5738",
    "sourceId": "5738",
    "name": "قیام‌دشت",
    "province": "تهران",
    "county": "ری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5739",
    "sourceId": "5739",
    "name": "قلعه‌نو",
    "province": "تهران",
    "county": "ری",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5740",
    "sourceId": "5740",
    "name": "فشم",
    "province": "تهران",
    "county": "شمیرانات",
    "latitude": 35.9301,
    "longitude": 51.5264,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5741",
    "sourceId": "5741",
    "name": "تجریش",
    "province": "تهران",
    "county": "شمیرانات",
    "latitude": 35.8049,
    "longitude": 51.441,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5742",
    "sourceId": "5742",
    "name": "شمشک",
    "province": "تهران",
    "county": "شمیرانات",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5743",
    "sourceId": "5743",
    "name": "لواسان",
    "province": "تهران",
    "county": "شمیرانات",
    "latitude": 35.8205,
    "longitude": 51.6321,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5744",
    "sourceId": "5744",
    "name": "جوادآباد",
    "province": "تهران",
    "county": "ورامین",
    "latitude": 35.211,
    "longitude": 51.6725,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5745",
    "sourceId": "5745",
    "name": "ورامین",
    "province": "تهران",
    "county": "ورامین",
    "latitude": 35.3283,
    "longitude": 51.646,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5746",
    "sourceId": "5746",
    "name": "شهریار",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.6589,
    "longitude": 51.0586,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5747",
    "sourceId": "5747",
    "name": "صباشهر",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.5825,
    "longitude": 51.113,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5748",
    "sourceId": "5748",
    "name": "شاهدشهر",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.5735,
    "longitude": 51.0868,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5749",
    "sourceId": "5749",
    "name": "باغستان",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.6356,
    "longitude": 51.1346,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5750",
    "sourceId": "5750",
    "name": "اندیشه",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.7052,
    "longitude": 51.0296,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5751",
    "sourceId": "5751",
    "name": "شهریار1",
    "province": "تهران",
    "county": "شهریار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5752",
    "sourceId": "5752",
    "name": "شهریار2",
    "province": "تهران",
    "county": "شهریار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5753",
    "sourceId": "5753",
    "name": "شهریار3",
    "province": "تهران",
    "county": "شهریار",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5754",
    "sourceId": "5754",
    "name": "وحیدیه",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.6062,
    "longitude": 51.0264,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5755",
    "sourceId": "5755",
    "name": "فردوسیه",
    "province": "تهران",
    "county": "شهریار",
    "latitude": 35.6001,
    "longitude": 51.0628,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5756",
    "sourceId": "5756",
    "name": "چهاردانگه",
    "province": "تهران",
    "county": "اسلامشهر",
    "latitude": 35.6067,
    "longitude": 51.3101,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5757",
    "sourceId": "5757",
    "name": "اسلامشهر",
    "province": "تهران",
    "county": "اسلامشهر",
    "latitude": 35.5479,
    "longitude": 51.2319,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5758",
    "sourceId": "5758",
    "name": "اسلام‌شهر1",
    "province": "تهران",
    "county": "اسلامشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5759",
    "sourceId": "5759",
    "name": "اسلام‌شهر2",
    "province": "تهران",
    "county": "اسلامشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5760",
    "sourceId": "5760",
    "name": "اسلام‌شهر3",
    "province": "تهران",
    "county": "اسلامشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5761",
    "sourceId": "5761",
    "name": "احمدآباد مستوفی",
    "province": "تهران",
    "county": "اسلامشهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5762",
    "sourceId": "5762",
    "name": "رباط‌کریم",
    "province": "تهران",
    "county": "رباط‌کریم",
    "latitude": 35.4806,
    "longitude": 51.0782,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5763",
    "sourceId": "5763",
    "name": "نصیرشهر",
    "province": "تهران",
    "county": "رباط‌کریم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5764",
    "sourceId": "5764",
    "name": "پرند",
    "province": "تهران",
    "county": "رباط‌کریم",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5765",
    "sourceId": "5765",
    "name": "شریف آباد",
    "province": "تهران",
    "county": "پاکدشت",
    "latitude": 35.4225,
    "longitude": 51.7902,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5766",
    "sourceId": "5766",
    "name": "پاکدشت",
    "province": "تهران",
    "county": "پاکدشت",
    "latitude": 35.4785,
    "longitude": 51.6825,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5767",
    "sourceId": "5767",
    "name": "فرون‌آباد",
    "province": "تهران",
    "county": "پاکدشت",
    "latitude": 35.515,
    "longitude": 51.6196,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5768",
    "sourceId": "5768",
    "name": "ارجمند",
    "province": "تهران",
    "county": "فیروزکوه",
    "latitude": 35.8155,
    "longitude": 52.5141,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5769",
    "sourceId": "5769",
    "name": "فیروزکوه",
    "province": "تهران",
    "county": "فیروزکوه",
    "latitude": 35.7557,
    "longitude": 52.7731,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5770",
    "sourceId": "5770",
    "name": "قدس",
    "province": "تهران",
    "county": "قدس",
    "latitude": 35.7204,
    "longitude": 51.1101,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5771",
    "sourceId": "5771",
    "name": "ملارد",
    "province": "تهران",
    "county": "ملارد",
    "latitude": 35.6668,
    "longitude": 50.979,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5772",
    "sourceId": "5772",
    "name": "صفادشت",
    "province": "تهران",
    "county": "ملارد",
    "latitude": 35.6924,
    "longitude": 50.8483,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5773",
    "sourceId": "5773",
    "name": "پیشوا",
    "province": "تهران",
    "county": "پیشوا",
    "latitude": 35.3084,
    "longitude": 51.7189,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5774",
    "sourceId": "5774",
    "name": "جلیل‌آباد",
    "province": "تهران",
    "county": "پیشوا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5775",
    "sourceId": "5775",
    "name": "گلستان",
    "province": "تهران",
    "county": "بهارستان",
    "latitude": 35.5214,
    "longitude": 51.1767,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5776",
    "sourceId": "5776",
    "name": "صالحیه",
    "province": "تهران",
    "county": "بهارستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5777",
    "sourceId": "5777",
    "name": "نسیم شهر",
    "province": "تهران",
    "county": "بهارستان",
    "latitude": 35.5683,
    "longitude": 51.1592,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5778",
    "sourceId": "5778",
    "name": "بومهن",
    "province": "تهران",
    "county": "پردیس",
    "latitude": 35.7285,
    "longitude": 51.8643,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5779",
    "sourceId": "5779",
    "name": "سعیدآباد",
    "province": "تهران",
    "county": "پردیس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5780",
    "sourceId": "5780",
    "name": "خسروآباد",
    "province": "تهران",
    "county": "پردیس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5781",
    "sourceId": "5781",
    "name": "پردیس",
    "province": "تهران",
    "county": "پردیس",
    "latitude": 35.7411,
    "longitude": 51.8155,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5782",
    "sourceId": "5782",
    "name": "قرچک",
    "province": "تهران",
    "county": "قرچک",
    "latitude": 35.4422,
    "longitude": 51.5697,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5783",
    "sourceId": "5783",
    "name": "اردبیل",
    "province": "اردبیل",
    "county": "اردبیل",
    "latitude": 38.2402,
    "longitude": 48.2908,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5784",
    "sourceId": "5784",
    "name": "هیر",
    "province": "اردبیل",
    "county": "اردبیل",
    "latitude": 38.0802,
    "longitude": 48.5065,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5785",
    "sourceId": "5785",
    "name": "آراللو",
    "province": "اردبیل",
    "county": "اردبیل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5786",
    "sourceId": "5786",
    "name": "ثمرین",
    "province": "اردبیل",
    "county": "اردبیل",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5787",
    "sourceId": "5787",
    "name": "بیله سوار",
    "province": "اردبیل",
    "county": "بیله سوار",
    "latitude": 39.3779,
    "longitude": 48.35,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5788",
    "sourceId": "5788",
    "name": "جعفرآباد",
    "province": "اردبیل",
    "county": "بیله سوار",
    "latitude": 39.4357,
    "longitude": 48.0946,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5789",
    "sourceId": "5789",
    "name": "هشتجین",
    "province": "اردبیل",
    "county": "خلخال",
    "latitude": 37.3469,
    "longitude": 48.4854,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5790",
    "sourceId": "5790",
    "name": "کلور",
    "province": "اردبیل",
    "county": "خلخال",
    "latitude": 37.3889,
    "longitude": 48.7222,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5791",
    "sourceId": "5791",
    "name": "خلخال",
    "province": "اردبیل",
    "county": "خلخال",
    "latitude": 37.618889,
    "longitude": 48.525833,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5792",
    "sourceId": "5792",
    "name": "رضی",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": 38.6296,
    "longitude": 48.0957,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5793",
    "sourceId": "5793",
    "name": "مشگین شهر",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": 38.3979,
    "longitude": 47.6765,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5794",
    "sourceId": "5794",
    "name": "النی",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5795",
    "sourceId": "5795",
    "name": "لاهرود",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": 38.5081,
    "longitude": 47.8317,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5796",
    "sourceId": "5796",
    "name": "فخراباد",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5797",
    "sourceId": "5797",
    "name": "مرادلو",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": 38.7466,
    "longitude": 47.7459,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5798",
    "sourceId": "5798",
    "name": "قصابه",
    "province": "اردبیل",
    "county": "مشگین شهر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5799",
    "sourceId": "5799",
    "name": "گرمی",
    "province": "اردبیل",
    "county": "گرمی",
    "latitude": 39.0292,
    "longitude": 48.08,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5800",
    "sourceId": "5800",
    "name": "زهرا",
    "province": "اردبیل",
    "county": "گرمی",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5801",
    "sourceId": "5801",
    "name": "اولتان",
    "province": "اردبیل",
    "county": "پارس آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5802",
    "sourceId": "5802",
    "name": "پارس آباد",
    "province": "اردبیل",
    "county": "پارس آباد",
    "latitude": 39.6462,
    "longitude": 47.9186,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5803",
    "sourceId": "5803",
    "name": "مغان سر",
    "province": "اردبیل",
    "county": "پارس آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5804",
    "sourceId": "5804",
    "name": "اسلام اباد",
    "province": "اردبیل",
    "county": "پارس آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5805",
    "sourceId": "5805",
    "name": "گیوی",
    "province": "اردبیل",
    "county": "کوثر",
    "latitude": 37.6847,
    "longitude": 48.3396,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5806",
    "sourceId": "5806",
    "name": "فیروزآباد",
    "province": "اردبیل",
    "county": "کوثر",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5807",
    "sourceId": "5807",
    "name": "آبی بیگلو",
    "province": "اردبیل",
    "county": "نمین",
    "latitude": 38.2836,
    "longitude": 48.5527,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5808",
    "sourceId": "5808",
    "name": "نمین",
    "province": "اردبیل",
    "county": "نمین",
    "latitude": 38.424,
    "longitude": 48.484,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5809",
    "sourceId": "5809",
    "name": "عنبران",
    "province": "اردبیل",
    "county": "نمین",
    "latitude": 38.49,
    "longitude": 48.4355,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5810",
    "sourceId": "5810",
    "name": "نیر",
    "province": "اردبیل",
    "county": "نیر",
    "latitude": 38.034,
    "longitude": 47.9991,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5811",
    "sourceId": "5811",
    "name": "کوراییم",
    "province": "اردبیل",
    "county": "نیر",
    "latitude": 37.9552,
    "longitude": 48.2356,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5812",
    "sourceId": "5812",
    "name": "سرعین",
    "province": "اردبیل",
    "county": "سرعین",
    "latitude": 38.1494,
    "longitude": 48.0746,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5813",
    "sourceId": "5813",
    "name": "اردیموسی",
    "province": "اردبیل",
    "county": "سرعین",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5814",
    "sourceId": "5814",
    "name": "اصلاندوز",
    "province": "اردبیل",
    "county": "اصلاندوز",
    "latitude": 39.4417,
    "longitude": 47.4102,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5815",
    "sourceId": "5815",
    "name": "بران علیا",
    "province": "اردبیل",
    "county": "اصلاندوز",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5816",
    "sourceId": "5816",
    "name": "تازه کندانگوت",
    "province": "اردبیل",
    "county": "انگوت",
    "latitude": 39.0205,
    "longitude": 47.5114,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5817",
    "sourceId": "5817",
    "name": "زیوه",
    "province": "اردبیل",
    "county": "انگوت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5818",
    "sourceId": "5818",
    "name": "دستجرد",
    "province": "قم",
    "county": "قم",
    "latitude": 34.5504,
    "longitude": 50.2473,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5819",
    "sourceId": "5819",
    "name": "قم",
    "province": "قم",
    "county": "قم",
    "latitude": 34.6423,
    "longitude": 50.8801,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5820",
    "sourceId": "5820",
    "name": "قنوات",
    "province": "قم",
    "county": "قم",
    "latitude": 34.6137,
    "longitude": 51.0246,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5821",
    "sourceId": "5821",
    "name": "سلفچگان",
    "province": "قم",
    "county": "قم",
    "latitude": 34.4784,
    "longitude": 50.4577,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5822",
    "sourceId": "5822",
    "name": "جعفریه",
    "province": "قم",
    "county": "جعفرآباد",
    "latitude": 34.7748,
    "longitude": 50.5164,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5823",
    "sourceId": "5823",
    "name": "قاهان",
    "province": "قم",
    "county": "جعفرآباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5824",
    "sourceId": "5824",
    "name": "کهک",
    "province": "قم",
    "county": "کهک",
    "latitude": 34.393,
    "longitude": 50.8648,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5825",
    "sourceId": "5825",
    "name": "دانسفهان",
    "province": "قزوین",
    "county": "بویین زهرا",
    "latitude": 35.8114,
    "longitude": 49.7421,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5826",
    "sourceId": "5826",
    "name": "شال",
    "province": "قزوین",
    "county": "بویین زهرا",
    "latitude": 35.898,
    "longitude": 49.7701,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5827",
    "sourceId": "5827",
    "name": "بویین زهرا",
    "province": "قزوین",
    "county": "بویین زهرا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5828",
    "sourceId": "5828",
    "name": "سگزآباد",
    "province": "قزوین",
    "county": "بویین زهرا",
    "latitude": 35.7739,
    "longitude": 49.9362,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5829",
    "sourceId": "5829",
    "name": "عصمت آباد",
    "province": "قزوین",
    "county": "بویین زهرا",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5830",
    "sourceId": "5830",
    "name": "ارداق",
    "province": "قزوین",
    "county": "بویین زهرا",
    "latitude": 36.0531,
    "longitude": 49.8249,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5831",
    "sourceId": "5831",
    "name": "اسفرورین",
    "province": "قزوین",
    "county": "تاکستان",
    "latitude": 35.9353,
    "longitude": 49.748,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5832",
    "sourceId": "5832",
    "name": "خرمدشت",
    "province": "قزوین",
    "county": "تاکستان",
    "latitude": 35.9295,
    "longitude": 49.5117,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5833",
    "sourceId": "5833",
    "name": "ضیاآباد",
    "province": "قزوین",
    "county": "تاکستان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5834",
    "sourceId": "5834",
    "name": "تاکستان",
    "province": "قزوین",
    "county": "تاکستان",
    "latitude": 36.0726,
    "longitude": 49.6937,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5835",
    "sourceId": "5835",
    "name": "نرجه",
    "province": "قزوین",
    "county": "تاکستان",
    "latitude": 35.991,
    "longitude": 49.6245,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5836",
    "sourceId": "5836",
    "name": "معلم کلایه",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.4517,
    "longitude": 50.4753,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5837",
    "sourceId": "5837",
    "name": "رازمیان",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.5411,
    "longitude": 50.2117,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5838",
    "sourceId": "5838",
    "name": "سیردان",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.6466,
    "longitude": 49.1917,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5839",
    "sourceId": "5839",
    "name": "قزوین",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.2692,
    "longitude": 50.0058,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5840",
    "sourceId": "5840",
    "name": "اقبالیه",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.2306,
    "longitude": 49.9248,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5841",
    "sourceId": "5841",
    "name": "محمودآبادنمونه",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.2912,
    "longitude": 49.9211,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5842",
    "sourceId": "5842",
    "name": "کوهین",
    "province": "قزوین",
    "county": "قزوین",
    "latitude": 36.3701,
    "longitude": 49.6631,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5843",
    "sourceId": "5843",
    "name": "خاکعلی",
    "province": "قزوین",
    "county": "آبیک",
    "latitude": 36.1285,
    "longitude": 50.1759,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5844",
    "sourceId": "5844",
    "name": "آبیک",
    "province": "قزوین",
    "county": "آبیک",
    "latitude": 36.0417,
    "longitude": 50.5321,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5845",
    "sourceId": "5845",
    "name": "زیاران",
    "province": "قزوین",
    "county": "آبیک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5846",
    "sourceId": "5846",
    "name": "قشلاق",
    "province": "قزوین",
    "county": "آبیک",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5847",
    "sourceId": "5847",
    "name": "شریفیه",
    "province": "قزوین",
    "county": "البرز",
    "latitude": 36.2136,
    "longitude": 50.1532,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5848",
    "sourceId": "5848",
    "name": "محمدیه",
    "province": "قزوین",
    "county": "البرز",
    "latitude": 36.2256,
    "longitude": 50.1878,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5849",
    "sourceId": "5849",
    "name": "بیدستان",
    "province": "قزوین",
    "county": "البرز",
    "latitude": 36.23,
    "longitude": 50.1234,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5850",
    "sourceId": "5850",
    "name": "الوند",
    "province": "قزوین",
    "county": "البرز",
    "latitude": 36.1866,
    "longitude": 50.0641,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5851",
    "sourceId": "5851",
    "name": "آوج",
    "province": "قزوین",
    "county": "آوج",
    "latitude": 35.5787,
    "longitude": 49.2236,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5852",
    "sourceId": "5852",
    "name": "آبگرم",
    "province": "قزوین",
    "county": "آوج",
    "latitude": 35.7573,
    "longitude": 49.2849,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5853",
    "sourceId": "5853",
    "name": "بندرگز",
    "province": "گلستان",
    "county": "بندرگز",
    "latitude": 36.772,
    "longitude": 53.9481,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5854",
    "sourceId": "5854",
    "name": "نوکنده",
    "province": "گلستان",
    "county": "بندرگز",
    "latitude": 36.74,
    "longitude": 53.9095,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5855",
    "sourceId": "5855",
    "name": "بندرترکمن",
    "province": "گلستان",
    "county": "ترکمن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5856",
    "sourceId": "5856",
    "name": "سیجوال",
    "province": "گلستان",
    "county": "ترکمن",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5857",
    "sourceId": "5857",
    "name": "علی آباد",
    "province": "گلستان",
    "county": "علی آباد کتول",
    "latitude": 37.5182,
    "longitude": 57.3384,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5858",
    "sourceId": "5858",
    "name": "مزرعه",
    "province": "گلستان",
    "county": "علی آباد کتول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5859",
    "sourceId": "5859",
    "name": "سنگدوین",
    "province": "گلستان",
    "county": "علی آباد کتول",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5860",
    "sourceId": "5860",
    "name": "فاضل آباد",
    "province": "گلستان",
    "county": "علی آباد کتول",
    "latitude": 37.0592,
    "longitude": 55.2056,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5861",
    "sourceId": "5861",
    "name": "کردکوی",
    "province": "گلستان",
    "county": "کردکوی",
    "latitude": 36.7924,
    "longitude": 54.1127,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5862",
    "sourceId": "5862",
    "name": "گرگان",
    "province": "گلستان",
    "county": "گرگان",
    "latitude": 36.8377,
    "longitude": 54.4394,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5863",
    "sourceId": "5863",
    "name": "جلین",
    "province": "گلستان",
    "county": "گرگان",
    "latitude": 36.8503,
    "longitude": 54.5351,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5864",
    "sourceId": "5864",
    "name": "سرخنکلاته",
    "province": "گلستان",
    "county": "گرگان",
    "latitude": 36.8925,
    "longitude": 54.5691,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5865",
    "sourceId": "5865",
    "name": "قرق",
    "province": "گلستان",
    "county": "گرگان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5866",
    "sourceId": "5866",
    "name": "کرند",
    "province": "گلستان",
    "county": "گنبدکاووس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5867",
    "sourceId": "5867",
    "name": "اینچه برون",
    "province": "گلستان",
    "county": "گنبدکاووس",
    "latitude": 37.4553,
    "longitude": 54.7183,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5868",
    "sourceId": "5868",
    "name": "گنبدکاووس",
    "province": "گلستان",
    "county": "گنبدکاووس",
    "latitude": 37.2493,
    "longitude": 55.1659,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5869",
    "sourceId": "5869",
    "name": "القجر",
    "province": "گلستان",
    "county": "مینودشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5870",
    "sourceId": "5870",
    "name": "مینودشت",
    "province": "گلستان",
    "county": "مینودشت",
    "latitude": 37.2289,
    "longitude": 55.3747,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5871",
    "sourceId": "5871",
    "name": "دوزین",
    "province": "گلستان",
    "county": "مینودشت",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5872",
    "sourceId": "5872",
    "name": "انبار آلوم",
    "province": "گلستان",
    "county": "آق قلا",
    "latitude": 37.1371,
    "longitude": 54.619,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5873",
    "sourceId": "5873",
    "name": "آق قلا",
    "province": "گلستان",
    "county": "آق قلا",
    "latitude": 37.0135,
    "longitude": 54.4577,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5874",
    "sourceId": "5874",
    "name": "کلاله",
    "province": "گلستان",
    "county": "کلاله",
    "latitude": 37.3757,
    "longitude": 55.4933,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5875",
    "sourceId": "5875",
    "name": "فراغی",
    "province": "گلستان",
    "county": "کلاله",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5876",
    "sourceId": "5876",
    "name": "نوده خاندوز",
    "province": "گلستان",
    "county": "آزادشهر",
    "latitude": 37.0764,
    "longitude": 55.2625,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5877",
    "sourceId": "5877",
    "name": "آزادشهر",
    "province": "گلستان",
    "county": "آزادشهر",
    "latitude": 37.0875,
    "longitude": 55.1726,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5878",
    "sourceId": "5878",
    "name": "نگین شهر",
    "province": "گلستان",
    "county": "آزادشهر",
    "latitude": 37.1392,
    "longitude": 55.1639,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5879",
    "sourceId": "5879",
    "name": "خان ببین",
    "province": "گلستان",
    "county": "رامیان",
    "latitude": 37.0125,
    "longitude": 54.9858,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5880",
    "sourceId": "5880",
    "name": "رامیان",
    "province": "گلستان",
    "county": "رامیان",
    "latitude": 37.015,
    "longitude": 55.1424,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5881",
    "sourceId": "5881",
    "name": "دلند",
    "province": "گلستان",
    "county": "رامیان",
    "latitude": 37.0355,
    "longitude": 55.0492,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5882",
    "sourceId": "5882",
    "name": "تاتار علیا",
    "province": "گلستان",
    "county": "رامیان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5883",
    "sourceId": "5883",
    "name": "مراوه",
    "province": "گلستان",
    "county": "مراوه تپه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5884",
    "sourceId": "5884",
    "name": "گلیداغ",
    "province": "گلستان",
    "county": "مراوه تپه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5885",
    "sourceId": "5885",
    "name": "گمیش تپه",
    "province": "گلستان",
    "county": "گمیشان",
    "latitude": 37.0701,
    "longitude": 54.077,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5886",
    "sourceId": "5886",
    "name": "سیمین شهر",
    "province": "گلستان",
    "county": "گمیشان",
    "latitude": 37.0113,
    "longitude": 54.2317,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5887",
    "sourceId": "5887",
    "name": "ینقاق",
    "province": "گلستان",
    "county": "گالیکش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5888",
    "sourceId": "5888",
    "name": "گالیکش",
    "province": "گلستان",
    "county": "گالیکش",
    "latitude": 37.2719,
    "longitude": 55.4325,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5889",
    "sourceId": "5889",
    "name": "صادق آباد",
    "province": "گلستان",
    "county": "گالیکش",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5890",
    "sourceId": "5890",
    "name": "اسفراین",
    "province": "خراسان شمالی",
    "county": "اسفراین",
    "latitude": 37.0751,
    "longitude": 57.5096,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5891",
    "sourceId": "5891",
    "name": "بجنورد",
    "province": "خراسان شمالی",
    "county": "بجنورد",
    "latitude": 37.476,
    "longitude": 57.332,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5892",
    "sourceId": "5892",
    "name": "بجنورد1",
    "province": "خراسان شمالی",
    "county": "بجنورد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5893",
    "sourceId": "5893",
    "name": "بجنورد2",
    "province": "خراسان شمالی",
    "county": "بجنورد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5894",
    "sourceId": "5894",
    "name": "چناران شهر",
    "province": "خراسان شمالی",
    "county": "بجنورد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5895",
    "sourceId": "5895",
    "name": "حصارگرمخان",
    "province": "خراسان شمالی",
    "county": "بجنورد",
    "latitude": 37.5381,
    "longitude": 57.5119,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5896",
    "sourceId": "5896",
    "name": "سنخواست",
    "province": "خراسان شمالی",
    "county": "جاجرم",
    "latitude": 37.0997,
    "longitude": 56.8492,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5897",
    "sourceId": "5897",
    "name": "شوقان",
    "province": "خراسان شمالی",
    "county": "جاجرم",
    "latitude": 37.3419,
    "longitude": 56.8868,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5898",
    "sourceId": "5898",
    "name": "جاجرم",
    "province": "خراسان شمالی",
    "county": "جاجرم",
    "latitude": 36.95,
    "longitude": 56.3793,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5899",
    "sourceId": "5899",
    "name": "لوجلی",
    "province": "خراسان شمالی",
    "county": "شیروان",
    "latitude": 37.6069,
    "longitude": 57.8574,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5900",
    "sourceId": "5900",
    "name": "خانلق",
    "province": "خراسان شمالی",
    "county": "شیروان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5901",
    "sourceId": "5901",
    "name": "شیروان",
    "province": "خراسان شمالی",
    "county": "شیروان",
    "latitude": 37.3964,
    "longitude": 57.9304,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5902",
    "sourceId": "5902",
    "name": "زیارت",
    "province": "خراسان شمالی",
    "county": "شیروان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5903",
    "sourceId": "5903",
    "name": "قوشخانه",
    "province": "خراسان شمالی",
    "county": "شیروان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5904",
    "sourceId": "5904",
    "name": "تیتکانلو",
    "province": "خراسان شمالی",
    "county": "فاروج",
    "latitude": 37.2811,
    "longitude": 58.2885,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5905",
    "sourceId": "5905",
    "name": "فاروج",
    "province": "خراسان شمالی",
    "county": "فاروج",
    "latitude": 37.2317,
    "longitude": 58.2193,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5906",
    "sourceId": "5906",
    "name": "قاضی",
    "province": "خراسان شمالی",
    "county": "سملقان",
    "latitude": 37.8472,
    "longitude": 57.3161,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5907",
    "sourceId": "5907",
    "name": "آوا",
    "province": "خراسان شمالی",
    "county": "سملقان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5908",
    "sourceId": "5908",
    "name": "آشخانه",
    "province": "خراسان شمالی",
    "county": "سملقان",
    "latitude": 37.5604,
    "longitude": 56.923,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5909",
    "sourceId": "5909",
    "name": "ایور",
    "province": "خراسان شمالی",
    "county": "گرمه",
    "latitude": 36.9697,
    "longitude": 56.2592,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5910",
    "sourceId": "5910",
    "name": "گرمه",
    "province": "خراسان شمالی",
    "county": "گرمه",
    "latitude": 36.987,
    "longitude": 56.2889,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5911",
    "sourceId": "5911",
    "name": "درق",
    "province": "خراسان شمالی",
    "county": "گرمه",
    "latitude": 36.9746,
    "longitude": 56.2159,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5912",
    "sourceId": "5912",
    "name": "راز",
    "province": "خراسان شمالی",
    "county": "راز و جرگلان",
    "latitude": 37.9338,
    "longitude": 57.1114,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5913",
    "sourceId": "5913",
    "name": "غلامان",
    "province": "خراسان شمالی",
    "county": "راز و جرگلان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5914",
    "sourceId": "5914",
    "name": "یکه سعود",
    "province": "خراسان شمالی",
    "county": "راز و جرگلان",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5915",
    "sourceId": "5915",
    "name": "صفی آباد",
    "province": "خراسان شمالی",
    "county": "بام و صفی آباد",
    "latitude": 36.6946,
    "longitude": 57.9281,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5916",
    "sourceId": "5916",
    "name": "پیش قلعه",
    "province": "خراسان شمالی",
    "county": "مانه",
    "latitude": 37.6512,
    "longitude": 57.0016,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5917",
    "sourceId": "5917",
    "name": "بیرجند",
    "province": "خراسان جنوبی",
    "county": "بیرجند",
    "latitude": 32.8658,
    "longitude": 59.2214,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5918",
    "sourceId": "5918",
    "name": "بیرجند1",
    "province": "خراسان جنوبی",
    "county": "بیرجند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5919",
    "sourceId": "5919",
    "name": "بیرجند2",
    "province": "خراسان جنوبی",
    "county": "بیرجند",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5920",
    "sourceId": "5920",
    "name": "قهستان",
    "province": "خراسان جنوبی",
    "county": "درمیان",
    "latitude": 33.1495,
    "longitude": 59.7166,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5921",
    "sourceId": "5921",
    "name": "طبس مسینا",
    "province": "خراسان جنوبی",
    "county": "درمیان",
    "latitude": 32.8064,
    "longitude": 60.2222,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5922",
    "sourceId": "5922",
    "name": "گزیک",
    "province": "خراسان جنوبی",
    "county": "درمیان",
    "latitude": 33.0008,
    "longitude": 60.2266,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5923",
    "sourceId": "5923",
    "name": "اسدیه",
    "province": "خراسان جنوبی",
    "county": "درمیان",
    "latitude": 32.9142,
    "longitude": 60.0212,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5924",
    "sourceId": "5924",
    "name": "سربیشه",
    "province": "خراسان جنوبی",
    "county": "سربیشه",
    "latitude": 32.5756,
    "longitude": 59.7971,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5925",
    "sourceId": "5925",
    "name": "مود",
    "province": "خراسان جنوبی",
    "county": "سربیشه",
    "latitude": 32.7064,
    "longitude": 59.5244,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5926",
    "sourceId": "5926",
    "name": "درح",
    "province": "خراسان جنوبی",
    "county": "سربیشه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5927",
    "sourceId": "5927",
    "name": "قاین",
    "province": "خراسان جنوبی",
    "county": "قاینات",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5928",
    "sourceId": "5928",
    "name": "اسفدن",
    "province": "خراسان جنوبی",
    "county": "قاینات",
    "latitude": 33.6446,
    "longitude": 59.7784,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5929",
    "sourceId": "5929",
    "name": "خضری دشت بیاض",
    "province": "خراسان جنوبی",
    "county": "قاینات",
    "latitude": 34.0217,
    "longitude": 58.8141,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5930",
    "sourceId": "5930",
    "name": "نیمبلوک",
    "province": "خراسان جنوبی",
    "county": "قاینات",
    "latitude": 33.9123,
    "longitude": 58.932,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5931",
    "sourceId": "5931",
    "name": "آرین شهر",
    "province": "خراسان جنوبی",
    "county": "قاینات",
    "latitude": 33.3319,
    "longitude": 59.2334,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5932",
    "sourceId": "5932",
    "name": "شوسف",
    "province": "خراسان جنوبی",
    "county": "نهبندان",
    "latitude": 31.8035,
    "longitude": 60.0099,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5933",
    "sourceId": "5933",
    "name": "نهبندان",
    "province": "خراسان جنوبی",
    "county": "نهبندان",
    "latitude": 31.5432,
    "longitude": 60.0349,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5934",
    "sourceId": "5934",
    "name": "سرایان",
    "province": "خراسان جنوبی",
    "county": "سرایان",
    "latitude": 33.8625,
    "longitude": 58.5232,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5935",
    "sourceId": "5935",
    "name": "آیسک",
    "province": "خراسان جنوبی",
    "county": "سرایان",
    "latitude": 33.8863,
    "longitude": 58.3811,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5936",
    "sourceId": "5936",
    "name": "سه قلعه",
    "province": "خراسان جنوبی",
    "county": "سرایان",
    "latitude": 33.6672,
    "longitude": 58.3974,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5937",
    "sourceId": "5937",
    "name": "باغستان",
    "province": "خراسان جنوبی",
    "county": "فردوس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5938",
    "sourceId": "5938",
    "name": "اسلامیه",
    "province": "خراسان جنوبی",
    "county": "فردوس",
    "latitude": 34.0449,
    "longitude": 58.2196,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5939",
    "sourceId": "5939",
    "name": "فردوس",
    "province": "خراسان جنوبی",
    "county": "فردوس",
    "latitude": 34.0188,
    "longitude": 58.1718,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5940",
    "sourceId": "5940",
    "name": "بشرویه",
    "province": "خراسان جنوبی",
    "county": "بشرویه",
    "latitude": 33.8662,
    "longitude": 57.4254,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5941",
    "sourceId": "5941",
    "name": "ارسک",
    "province": "خراسان جنوبی",
    "county": "بشرویه",
    "latitude": 33.7015,
    "longitude": 57.3733,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5942",
    "sourceId": "5942",
    "name": "حاجی آباد",
    "province": "خراسان جنوبی",
    "county": "زیرکوه",
    "latitude": 33.6039,
    "longitude": 59.9923,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5943",
    "sourceId": "5943",
    "name": "زهان",
    "province": "خراسان جنوبی",
    "county": "زیرکوه",
    "latitude": 33.4227,
    "longitude": 59.8126,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5944",
    "sourceId": "5944",
    "name": "آبیز",
    "province": "خراسان جنوبی",
    "county": "زیرکوه",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5945",
    "sourceId": "5945",
    "name": "خوسف",
    "province": "خراسان جنوبی",
    "county": "خوسف",
    "latitude": 32.7797,
    "longitude": 58.8928,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5946",
    "sourceId": "5946",
    "name": "ماژان",
    "province": "خراسان جنوبی",
    "county": "خوسف",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5947",
    "sourceId": "5947",
    "name": "طبس",
    "province": "خراسان جنوبی",
    "county": "طبس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5948",
    "sourceId": "5948",
    "name": "دیهوک",
    "province": "خراسان جنوبی",
    "county": "طبس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5949",
    "sourceId": "5949",
    "name": "عشق آباد",
    "province": "خراسان جنوبی",
    "county": "عشق آباد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5950",
    "sourceId": "5950",
    "name": "کرج",
    "province": "البرز",
    "county": "کرج",
    "latitude": 35.8225,
    "longitude": 50.9905,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5951",
    "sourceId": "5951",
    "name": "ماهدشت",
    "province": "البرز",
    "county": "کرج",
    "latitude": 35.7298,
    "longitude": 50.811,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5952",
    "sourceId": "5952",
    "name": "کمال شهر",
    "province": "البرز",
    "county": "کرج",
    "latitude": 35.8625,
    "longitude": 50.8805,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5953",
    "sourceId": "5953",
    "name": "محمدشهر",
    "province": "البرز",
    "county": "کرج",
    "latitude": 35.7527,
    "longitude": 50.904,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5954",
    "sourceId": "5954",
    "name": "گرمدره",
    "province": "البرز",
    "county": "کرج",
    "latitude": 35.751,
    "longitude": 51.066,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5955",
    "sourceId": "5955",
    "name": "آسارا",
    "province": "البرز",
    "county": "کرج",
    "latitude": 36.0369,
    "longitude": 51.1955,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5956",
    "sourceId": "5956",
    "name": "هشتگرد",
    "province": "البرز",
    "county": "ساوجبلاغ",
    "latitude": 35.9642,
    "longitude": 50.6858,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5957",
    "sourceId": "5957",
    "name": "گلسار",
    "province": "البرز",
    "county": "ساوجبلاغ",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5958",
    "sourceId": "5958",
    "name": "مهستان",
    "province": "البرز",
    "county": "ساوجبلاغ",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5959",
    "sourceId": "5959",
    "name": "کوهسار",
    "province": "البرز",
    "county": "ساوجبلاغ",
    "latitude": 35.9627,
    "longitude": 50.7921,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5960",
    "sourceId": "5960",
    "name": "نظرآباد",
    "province": "البرز",
    "county": "نظرآباد",
    "latitude": 35.9559,
    "longitude": 50.6097,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5961",
    "sourceId": "5961",
    "name": "تنکمان",
    "province": "البرز",
    "county": "نظرآباد",
    "latitude": 35.8907,
    "longitude": 50.6156,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5962",
    "sourceId": "5962",
    "name": "طالقان",
    "province": "البرز",
    "county": "طالقان",
    "latitude": 36.1779,
    "longitude": 50.7655,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5963",
    "sourceId": "5963",
    "name": "اشتهارد",
    "province": "البرز",
    "county": "اشتهارد",
    "latitude": 35.7234,
    "longitude": 50.3671,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5964",
    "sourceId": "5964",
    "name": "پلنگ آباد",
    "province": "البرز",
    "county": "اشتهارد",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5965",
    "sourceId": "5965",
    "name": "فردیس",
    "province": "البرز",
    "county": "فردیس",
    "latitude": null,
    "longitude": null,
    "coordinateSource": "unmatched"
  },
  {
    "id": "ir-city-5966",
    "sourceId": "5966",
    "name": "مشکین‌دشت",
    "province": "البرز",
    "county": "فردیس",
    "latitude": 35.751,
    "longitude": 50.9421,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  },
  {
    "id": "ir-city-5967",
    "sourceId": "5967",
    "name": "چهارباغ",
    "province": "البرز",
    "county": "چهارباغ",
    "latitude": 35.8369,
    "longitude": 50.8509,
    "coordinateSource": "arnpacc/iran-city-coordinates"
  }
];
