/** Candidate freight hubs. Null coordinates are intentional until an official gate/site point is verified. */
export type IranFreightHubCandidate = {id:string;name:string;hostCityOrArea:string;province:string;kind:"port"|"free_zone";latitude:null;longitude:null;coordinateStatus:"requires_precise_site_coordinate";source:string};
export const iranFreightHubCandidates: IranFreightHubCandidate[] = [
  {
    "id": "ir-hub-bandar-abbas-port",
    "name": "بندرعباس",
    "hostCityOrArea": "بندرعباس",
    "province": "هرمزگان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-imam-khomeini-port",
    "name": "بندر امام خمینی",
    "hostCityOrArea": "بندر امام خمینی",
    "province": "خوزستان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-bushehr-port",
    "name": "بندر بوشهر",
    "hostCityOrArea": "بوشهر",
    "province": "بوشهر",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-chabahar-port",
    "name": "بندر چابهار",
    "hostCityOrArea": "چابهار",
    "province": "سیستان و بلوچستان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-anzali-port",
    "name": "بندر انزلی",
    "hostCityOrArea": "بندرانزلی",
    "province": "گیلان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-nowshahr-port",
    "name": "بندر نوشهر",
    "hostCityOrArea": "نوشهر",
    "province": "مازندران",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-amirabad-port",
    "name": "بندر امیرآباد",
    "hostCityOrArea": "امیرآباد",
    "province": "مازندران",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-bahonar-port",
    "name": "بندر شهید باهنر",
    "hostCityOrArea": "بندرعباس",
    "province": "هرمزگان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-lengeh-port",
    "name": "بندر لنگه",
    "hostCityOrArea": "بندر لنگه",
    "province": "هرمزگان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-khorramshahr-port",
    "name": "بندر خرمشهر",
    "hostCityOrArea": "خرمشهر",
    "province": "خوزستان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-abadan-port",
    "name": "بندر آبادان",
    "hostCityOrArea": "آبادان",
    "province": "خوزستان",
    "kind": "port",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Ports and Maritime Organization / IAPH"
  },
  {
    "id": "ir-hub-maku-free-zone",
    "name": "منطقه آزاد ماکو",
    "hostCityOrArea": "ماکو",
    "province": "آذربایجان غربی",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  },
  {
    "id": "ir-hub-aras-free-zone",
    "name": "منطقه آزاد ارس",
    "hostCityOrArea": "جلفا",
    "province": "آذربایجان شرقی",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  },
  {
    "id": "ir-hub-anzali-free-zone",
    "name": "منطقه آزاد انزلی",
    "hostCityOrArea": "بندرانزلی",
    "province": "گیلان",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  },
  {
    "id": "ir-hub-arvand-free-zone",
    "name": "منطقه آزاد اروند",
    "hostCityOrArea": "آبادان/خرمشهر",
    "province": "خوزستان",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  },
  {
    "id": "ir-hub-kish-free-zone",
    "name": "منطقه آزاد کیش",
    "hostCityOrArea": "کیش",
    "province": "هرمزگان",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  },
  {
    "id": "ir-hub-qeshm-free-zone",
    "name": "منطقه آزاد قشم",
    "hostCityOrArea": "قشم",
    "province": "هرمزگان",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  },
  {
    "id": "ir-hub-chabahar-free-zone",
    "name": "منطقه آزاد چابهار",
    "hostCityOrArea": "چابهار",
    "province": "سیستان و بلوچستان",
    "kind": "free_zone",
    "latitude": null,
    "longitude": null,
    "coordinateStatus": "requires_precise_site_coordinate",
    "source": "Supreme Council of Free Trade-Industrial and Special Economic Zones"
  }
];
