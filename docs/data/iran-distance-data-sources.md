# منابع و انتساب داده‌های مکانی LOGIRAN

## تقسیمات کشوری و فهرست شهرها
- Hameds/IranCountryDivisions, داده‌های ۱۴۰۴، مبتنی بر منبع رسمی تقسیمات کشوری؛ مجوز مخزن MIT.

## مختصات شهرها
- arnpacc/iran-city-coordinates؛ مجوز MIT؛ تطبیق نام و استان و ثبت aliasهای املایی.
- SaliBhdr/typhoon-iran-cities؛ مجوز MIT؛ فایل city_coordinates.csv به city_idهای cities.csv متصل شده و سپس با استان، شهرستان و نام به فهرست ۱۴۰۴ تطبیق داده شده است. مستندات منبع می‌گوید داده مختصات از مجموعه ahmadazizi/iran-cities گرفته شده و این داده‌ها live geocoding نیستند.

## مراکز شهرستان و مختصات
- GeoNames, Iran extract curated on 2026-09-19, distributed in sajaddp/list-of-cities-in-Iran under CC BY 4.0.
- انتساب لازم: “GeoNames, CC BY 4.0; curated county-seat coordinates via sajaddp/list-of-cities-in-Iran (accessed 2026-12-12).”
- برای هویت برخی مراکز، منبع مرجع از بازبینی انسانی و تطبیق با Counties of Iran (CC BY-SA 4.0) و Wikidata (CC0 1.0) استفاده کرده است.

## بنادر و نقاط حمل‌ونقل
- فهرست بنادر تجاری PMO از پروفایل Ports and Maritime Organization در IAPH.
- مختصات و کد نقاط بندری/حمل‌ونقل: UNECE UN/LOCODE, release 2025-1, country list IR.
- انتساب لازم: “UNECE, UN/LOCODE 2025-1, Iran country list.” مختصات UN/LOCODE نقطه مکان ثبت‌شده است و لزوماً ورودی دقیق محوطه بندر نیست.
- ۱۶ رکورد دارای Function=Road terminal و Status=Recognized location (RL) به‌صورت ارجاع به شهر موجود ثبت شده‌اند؛ مختصات و کدها از فهرست رسمی UN/LOCODE گرفته شده‌اند.
- بندر خشک سلفچگان در UN/LOCODE با عملکرد جاده‌ای و مختصات منتشر شده است؛ این نقطه به‌عنوان مرکز منطقه لجستیکی استفاده شده، نه centroid هندسی محدوده.

## محدودیت استفاده
- مختصات GeoNames نقطه‌ای برای مرکز اداری است، نه centroid هندسی و نه ورودی دقیق بندر/شهرک صنعتی.
- کد GPL مخزن sajaddp کپی نشده؛ فقط داده‌های enrichment با مجوز CC BY 4.0 و داده‌های MIT استفاده شده‌اند.
