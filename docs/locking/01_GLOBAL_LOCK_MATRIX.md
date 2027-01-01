# LOGIRAN — ماتریس سراسری قفل‌ها
نسخه: پیش‌نویس مرجع طراحی — 2027-01-01  
وضعیت: **پیش‌نویس؛ بازبینی مستقل یکپارچه لازم است؛ مجوز اجرا نیست**

## یادداشت منشأ و دقت ارجاعات کد
این سند از جمع‌بندی ممیزی‌های قبلی بازسازی شده است، نه از بازخوانی کامل diff در همین نسخه. نام مسیرها/RPCها و ترتیب‌های گزارش‌شده **بازسازی‌شده / نیازمند تطبیق با diff زنده** هستند و اثبات رفتار فعلی کد نیستند.

## 1) هدف و مرز
هدف، ثبت ترتیب سراسری قابل‌آزمون برای قفل‌گذاری مسیرهای چندطرفه و پیشگیری از race condition و deadlock است. این سند قرارداد اجرایی نهایی نیست و مجوز تغییر کد، Migration، PR، Merge یا Supabase Production محسوب نمی‌شود.

## 2) قرارداد پیشنهادی قفل‌های مجوز
### قانون L-01 — دو فاز مستقل
برای عملیات چندطرفه از جمله `accept_offer`، کلیدهای یکتای طرف‌های درگیر استخراج شوند:

**فاز ۱ — `user_role_memberships`**
1. کلیدهای یکتای `(user_id, role)` تعیین شوند.
2. ردیف‌های موجود با ترتیب صعودی قطعی `(user_id, role)` قفل شوند.
3. نوع قفل پیشنهادی برای هر ردیف: `FOR UPDATE`؛ نوع نهایی فقط پس از تطبیق با diff زنده و بررسی نیازهای FK/به‌روزرسانی کلید قابل تثبیت است.
4. این فاز باید کاملاً خاتمه یابد؛ سپس فاز دوم آغاز شود.

**فاز ۲ — `profiles`**
1. مجموعه یکتای `user_id`ها تعیین شود.
2. ردیف‌ها با ترتیب صعودی `user_id` قفل شوند.
3. نوع قفل پیشنهادی برای هر ردیف: `FOR UPDATE`؛ نوع نهایی فقط پس از تطبیق با diff زنده قابل تثبیت است.
4. تا پیش از اتمام کامل فاز ۱، هیچ قفل `profiles` گرفته نشود.

**قید نوع قفل:** `FOR UPDATE` در این سند قرارداد پیشنهادی طراحی است، نه ادعای نوع قفل فعلی کد. بررسی diff زنده باید روشن کند آیا `FOR NO KEY UPDATE` از نظر عملیات واقعی و تعامل با FKها کافی/مناسب است یا خیر. تا آن زمان نوع نهایی **باز / نیازمند تطبیق** است.

**نکته پیاده‌سازی:** اتکای صرف به `ORDER BY` در `SELECT ... FOR UPDATE` پیچیده، به‌ویژه همراه JOIN یا subplan، ترتیب واقعی اخذ قفل را اثبات نمی‌کند. اخذ قفل ترتیبی باید صریح باشد (مثلاً پردازش تک‌به‌تک کلیدهای مرتب‌شده در دو مرحله مستقل) و با تست هم‌زمانی واقعی اعتبارسنجی شود. `EXPLAIN` فقط ابزار تشخیص ناهنجاری است، نه اثبات نهایی ترتیب قفل.

### قانون L-02 — توابع داخلی و helperها
- helper/RPC داخلی یا قرارداد را به ارث ببرد و فرض کند قفل‌های لازم قبلاً اخذ شده‌اند، یا دقیقاً همان دو فاز و ترتیب را رعایت کند.
- قفل‌گیری پراکنده یا ترتیب معکوس ممنوع است.
- پس از اخذ قفل‌ها، نقش، عضویت و وضعیت فعال هر دو طرف مجدداً بررسی شود.
- قفل ضمنی ناشی از trigger، FK، تابع تو‌در‌تو یا مسیر legacy باید در ماتریس ثبت و از نظر ترتیب بررسی شود.

### قانون L-03 — Fail-Closed
نبود ردیف membership/profile، عضویت غیرفعال/تعلیق‌شده/لغوشده/منقضی، پروفایل نامعتبر/تعلیق‌شده یا ناتوانی در اخذ/اعتبارسنجی قفل باید عملیات را رد کند. هیچ fallback یا `COALESCE` مجوزدهنده‌ای مجاز نیست.

## 3) ماتریس مسیرها و شواهد
| شناسه | مسیر / منبع | ترتیب یا وضعیت گزارش‌شده قبلی | ریسک / الزام طراحی | تست متناظر | Production |
|---|---|---|---|---|---|
| LM-01 | `execute_shipment_transition` در #280 | profile و membership بدون قفل؛ سپس idempotency، shipment، cargo | اعمال L-01/L-02 و Fail-Closed؛ نوع قفل membership و profile: پیشنهاد `FOR UPDATE`، نیازمند تطبیق diff زنده | CON-01, CON-02, CON-03B | PROD-03, PROD-04 |
| LM-02 | `execute_cargo_operation` | در بعضی مسیرها membership/profile پیش از idempotency؛ مسیرهای داخلی متفاوت | تثبیت ترتیب واحد و ثبت قفل‌های تو‌در‌تو؛ نوع قفل membership و profile: پیشنهاد `FOR UPDATE`، نیازمند تطبیق diff زنده | CON-01, CON-02, IDEM-01 | PROD-03 |
| LM-03 | `public.create_offer` | legacy: idempotency → membership → profile → driver_profile → vehicle → cargo گزارش شد؛ در run `53167387186` جلسه A پس از قفل‌های cargo، driver_profiles و vehicles در barrier متوقف شد | یک هم‌پوشانی کنترل‌شده با `accept_offer` در `READ COMMITTED` و مشاهده blocker از `pg_blocking_pids()`؛ فقط شاهد محدود LM-03/LM-04، نه اثبات نبود deadlock یا مجوز دو writer هم‌زمان؛ single-writer لازم | CON-04, CON-05 | PROD-01, PROD-02 |
| LM-04 | `accept_offer` | offer → cargo → vehicle؛ در اجرای محدود، جلسه B روی vehicle منتظر ماند و RowShareLock روی offers و cargo داشت؛ بررسی profile/membership راننده بدون قفل صریح گزارش شده است | اجرای محدود با blocker مشاهده‌شده در `READ COMMITTED`؛ L-01/L-02 برای membership و profile راننده طرف مقابل هنوز اثبات نشده و باز است؛ سپس ترتیب سراسری منابع کسب‌وکار باید جداگانه بررسی شود | CON-04, CON-05, CON-06 | PROD-01, PROD-03 |
| LM-05 | `set_active_vehicle` | idempotency، membership، profile، driver_profile، vehicle | هم‌راستاسازی ترتیب مجوز و منابع مشترک | CON-07, IDEM-01 | PROD-03 |
| LM-06 | `review_vehicle` | مجوز ادمین عادی؛ profile ادمین و driver_profile و vehicle قفل‌شده گزارش شد؛ قفل صریح membership ادمین در بدنه تابع مشاهده نشده است | ریسک مستقل قفل‌نشدن/ابطال مجوز ادمین همچنان **باز** است؛ LM-06 / CON-08 / SEC-02A در اجرای `53167387186` آزموده/حل نشده‌اند | CON-08 | PROD-03 |
| LM-07 | `handle_new_user` | profile insert با `ON CONFLICT DO NOTHING`؛ خواندن عادی profile؛ membership/event insert | دو شاخه مستقل: رقابت ساخت اولیه/فقدان ردیف/درج مجدد؛ و delete/re-insert عضویت `(user_id, role)` | CON-03A و CON-03B | PROD-03 |
| LM-08 | triggers / FK / nested helpers | inventory کامل قفل‌های ضمنی اثبات نشده | inventory کد و SQL؛ موارد نامعلوم باز / اثبات‌نشده | CON-09 | PROD-03 |

**وضعیت شواهد:** به‌روزرسانی محدود زیر، تنها شاهد اجرای کنترل‌شده برای LM-03/LM-04 است؛ این شاهد جایگزین ممیزی کامل مسیرها نیست. LM-06 و L-01/L-02 راننده همچنان باز/اثبات‌نشده‌اند. سایر ریسک‌ها و سناریوهای فاقد بازتولید زنده نیز **باز / اثبات‌نشده** هستند.

## 4) ترتیب قفل منابع کسب‌وکار
پس از تکمیل دو فاز مجوز، ترتیب منابع دامنه‌ای باید در همه مسیرها یکسان و مستند شود. فهرست زیر فقط موجودیت‌های نیازمند بررسی است، نه ترتیب نهایی مصوب:
`idempotency → driver_profiles → vehicles → cargo → offers → shipments → events/audit/notifications`.
قفل چندردیفی هر جدول باید ترتیب کلید مشخص و یکسان داشته باشد. ترتیب نهایی پس از بررسی RPCها، triggerها، FKها و legacy و سپس تست چندتراکنشی تعیین می‌شود.

## 5) حذف و درج مجدد (phantom / re-insert)
`FOR UPDATE` فقط ردیف موجود را قفل می‌کند و به‌تنهایی درج مجدد ردیف غایب را مهار نمی‌کند. **CON-03B** سناریوی پایه delete/re-insert روی کلید `(user_id, role)` در `user_role_memberships` است؛ دو session مستقل باید حذف/درج مجدد و lookup مجوز را با barrier واقعی اجرا کنند. انتظارهای `READ COMMITTED`، `REPEATABLE READ` و `SERIALIZABLE` در سند دوم آمده است. قید یکتا، قفل والد پایدار، advisory lock با کلید پایدار یا `SERIALIZABLE` همراه retry فقط گزینه ارزیابی‌اند، نه تصمیم مصوب.

**CON-03A — شاخه مستقل `handle_new_user`:** رقابت ساخت اولیه کاربر، نبود ردیف profile و membership در لحظه lookup، `INSERT ... ON CONFLICT DO NOTHING`، خواندن پس از درج/عدم درج، و درج مجدد یا رقابت چند اجرای هم‌زمان `handle_new_user` باید جداگانه آزمایش شود. این شاخه جایگزین CON-03B نیست و نباید با delete/re-insert روی `(user_id, role)` ادغام شود. معیار آن است که فقدان ردیف هیچ‌گاه مجوز تلقی نشود، اجرای هم‌زمان باعث وضعیت ناقص/ناسازگار نشود و رفتار conflict و retry با شواهد ثبت شود.

تا اجرای واقعی و ثبت SQLSTATE/blocking graph، هر دو شاخه **باز / اثبات‌نشده** هستند؛ هیچ isolation level یا راهکاری تضمین‌شده فرض نمی‌شود.

## 6) مراجع متقابل
- L-01/L-02 ↔ `02_MULTI_TRANSACTION_TEST_PLAN.md`: CON-01 تا CON-09.
- L-03 و حذف/درج مجدد ↔ CON-02، CON-03A، CON-03B و CON-09؛ جزئیات سه سطح ایزولیشن در بخش 6 سند دوم؛ شروط Fail-Closed در PROD-03/PROD-04.
- `create_offer` و `accept_offer` ↔ CON-04/CON-05 و PROD-01/PROD-02.
- مجوز ادمین `review_vehicle` ↔ CON-08 و SEC-02A.


### شواهد اجرای کنترل‌شده PR #283 — GitHub Actions run 53167387186

- **اتصال دقیق شواهد:** run `53167387186`، نتیجه موفق سه job، و سطح ایزولیشن `READ COMMITTED` به کد آزموده‌شده در PR #283 با SHA دقیق `0032d7ffce2be6bf0860a995e5e51f1e1265ec9f` متصل‌اند. این SHA مرجع کد اجرای تست است؛ نه SHA یا commit مستندات این شاخه.
- harness دو اتصال مستقل، مسیر legacy `public.create_offer` و مسیر server-side `execute_cargo_operation(accept_offer)` را در PostgreSQL موقت GitHub Actions با barrier کنترل‌شده هم‌پوشان کرد.
- مشاهده‌گر `pg_stat_activity` و `pg_blocking_pids()`، backend مسدودکننده مورد انتظار را ثبت کرد. جلسه A در barrier پس از قفل‌های cargo، driver_profiles و vehicles متوقف بود؛ جلسه B در مسیر پذیرش روی vehicle منتظر ماند و در زمان انتظار قفل‌های RowShareLock روی offers و cargo داشت. پس از آزادشدن barrier هر دو RPC تکمیل شدند.
- در همین اجرای کنترل‌شده هیچ‌یک از SQLSTATEهای `40P01`، `55P03`، `57014` یا `40001` مشاهده نشد.
- این نتیجه فقط یک هم‌پوشانی کنترل‌شده در `READ COMMITTED` را توصیف می‌کند؛ اثبات نبود تمام چرخه‌های deadlock، تضمین ترتیب سراسری همه قفل‌ها، پوشش سطوح isolation دیگر یا تأیید سازگاری Production نیست.
- **تفکیک commitها:** هر commit بعدی در شاخه `docs/concurrency-locking-cutover-drafts` صرفاً ثبت/تحديث مستندات و دفتر وظایف است؛ مستندات جدیدتر، تغییر کد آزموده‌شده یا اجرای مجدد SHA فوق محسوب نمی‌شوند. هیچ کد محصول، Migration، Edge Function، تست اجرایی محصول یا Workflow در این شاخه تغییر نمی‌کند.
- **موارد باز:** L-01/L-02 برای membership و profile راننده طرف مقابل در `accept_offer` اثبات نشده؛ ریسک قفل/ابطال مجوز ادمین در `review_vehicle` (LM-06 / CON-08 / SEC-02A) باز است. CON-03A/CON-03B، `REPEATABLE READ`، `SERIALIZABLE` و شاخه‌های معکوس همچنان باز/آزمون‌نشده‌اند. single-writer و سازگاری Production نیز با این اجرا تعیین تکلیف نمی‌شوند.
- CI موفق، این موارد باز را نمی‌بندد و مجوز Merge، cutover یا تغییر Production نیست.

## 7) موارد باز
1. تصمیم single-writer برای `public.create_offer`.
2. ترتیب نهایی قفل منابع کسب‌وکار و قفل‌های ضمنی.
3. راهکار مهار delete/re-insert و سطح ایزولیشن مناسب.
4. بازتولید واقعی race/deadlock با اتصال‌های مستقل، شامل CON-03A و CON-03B.
5. تکمیل inventory و تأیید هم‌خوانی با آخرین HEADها.


### شواهد مرحله B — GitHub Actions run 53177387304 — 2027-01-01

- **اتصال دقیق شواهد:** اجرای موفق run `53177387304` به کد آزموده‌شده با SHA `3c9f4006dea69c431aaaae59a20330b4bbf4a807` متصل است. این SHA کد آزموده‌شده است؛ HEAD فعلی PR #283 برابر `267939e0c82bea1a7f373372422038828f86a8af` است و commit آن فقط ثبت شواهد در دفتر وظایف بوده، نه تغییر کد آزموده‌شده.
- هر سه job (`postgres-migration-test`، `production-baseline-upgrade-test` و `edge-function-contract-tests`) موفق شدند. اجرای concurrency در PostgreSQL موقت GitHub Actions و سطح ایزولیشن `READ COMMITTED` انجام شد.
- **CON-04/CON-05:** دو نشست legacy `public.create_offer` و server-side `execute_cargo_operation(accept_offer)` هم‌پوشانی کنترل‌شده داشتند؛ `pg_blocking_pids()` blocker مورد انتظار را ثبت کرد (پذیرش PID `239` پشت ساخت پیشنهاد PID `231`). قفل‌های relation مورد انتظار مشاهده شدند و SQLSTATEهای `40P01`، `55P03`، `57014` و `40001` در این هم‌پوشانی رخ ندادند.
- **L-01 revoke-first:** پذیرش PID `259` پشت revoke PID `257` منتظر ماند و پس از commit با `P0001 / DRIVER_ACCOUNT_INACTIVE` رد شد؛ offer/cargo در وضعیت pending/open باقی ماندند و shipment ساخته نشد.
- **L-01 accept-first:** revoke PID `267` پشت accept PID `264` منتظر ماند؛ پذیرش یک shipment ساخت و revoke بعداً commit شد. وضعیت نهایی: `accepted / assigned / 1 shipment / suspended membership` با SQLSTATE `00000`.
- **L-02 تغییر راننده:** تغییر `driver_id` پس از snapshot اولیه با `40001 / OFFER_DRIVER_CHANGED_RETRY` رد شد و shipment ساخته نشد.
- **Idempotency replay:** replay با `duplicate=true` و SQLSTATE `00000` موفق شد؛ وضعیت نهایی `accepted / assigned / 1 shipment` باقی ماند.
- دو اجرای اولیه صرفاً نقص harness داشتند (نام متغیر تکراری SQL و expansion متغیر Bash در dollar-quoted tag)؛ هر دو اصلاح شدند. فقط اجرای نهایی فوق مبنای نتیجه است.
- **محدودیت:** این‌ها interleavingهای قطعی و محدود در `READ COMMITTED` هستند؛ نبود تمام deadlockها، تمام ترتیب‌های رقابت، صحت `REPEATABLE READ`/`SERIALIZABLE` یا سازگاری Production را اثبات نمی‌کنند.
- **موارد باز:** `SEC-02A` همچنان **مسدود / اثبات‌نشده** و `review_vehicle` بدون تغییر است؛ `CON-03A` و `CON-03B`، سایر سطوح ایزولیشن، شاخه‌های معکوس، `PROD-01`، `PROD-02` و تصمیم idempotency mapping باز هستند. این اجرا تصمیم single-writer یا cutover را نیز نهایی نمی‌کند.
- CI موفق، مجوز Merge، cutover یا تغییر Supabase Production نیست.
