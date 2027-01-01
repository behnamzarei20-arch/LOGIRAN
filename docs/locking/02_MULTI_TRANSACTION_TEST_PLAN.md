# LOGIRAN — طرح تست چندتراکنشی واقعی
نسخه: پیش‌نویس مرجع طراحی — 2027-01-01  
وضعیت: **طرح تست؛ تست‌ها اجرا نشده‌اند مگر با شواهد ثبت‌شده در اجرای بعدی**

## یادداشت منشأ و دقت ارجاعات کد
این سند از جمع‌بندی ممیزی‌های قبلی بازسازی شده است، نه از بازخوانی کامل diff در همین نسخه. نام مسیرها/RPCها و ترتیب‌های گزارش‌شده **بازسازی‌شده / نیازمند تطبیق با diff زنده** هستند و اثبات رفتار فعلی کد نیستند.

## 1) هدف و محیط
اثبات رفتار هم‌زمانی در PostgreSQL با اتصال‌های مستقل؛ تست ترتیبی یا شبیه‌سازی در یک اتصال کافی نیست. محیط هدف PostgreSQL موقت در GitHub Actions، بدون اتصال به Supabase Production است. Harness باید connectionهای مستقل، barrier واقعی و جمع‌آوری لاگ/SQLSTATE داشته باشد.

## 2) تنظیمات زمانی و طبقه‌بندی خطا
مقادیر پیشنهادی اولیه harness که **کالیبره‌نشده** هستند:
- `lock_timeout = '3s'`
- `statement_timeout = '20s'`

SQLSTATEها جداگانه ثبت شوند: `40001` serialization failure؛ `40P01` deadlock؛ `55P03` lock not available/lock timeout؛ `57014` query canceled/statement timeout یا cancellation. Timeout به‌تنهایی موفقیت کنترل هم‌زمانی نیست و علت دقیق باید ثبت شود.

## 3) قرارداد دو فاز مجوز
هر سناریوی چندطرفه باید L-01/L-02 سند اول را پوشش دهد: (۱) membership با کلیدهای یکتای `(user_id, role)` و ترتیب صعودی؛ (۲) پس از پایان کامل آن، profiles با `user_id`های یکتا و ترتیب صعودی؛ (۳) اعتبارسنجی مجدد نقش و وضعیت؛ (۴) Fail-Closed در فقدان/غیرفعال/تعلیق/ابطال؛ (۵) عدم قفل پراکنده در helperها. نوع قفل نهایی باید با diff زنده تطبیق داده شود؛ `EXPLAIN` اثبات قطعی ترتیب قفل نیست.

## 4) سناریوها
| Test ID | ماتریس | سناریو / ترتیب اجرا | نتیجه مورد انتظار | وضعیت |
|---|---|---|---|---|
| CON-01 | LM-01, LM-02, L-01 | A تعلیق profile را آغاز کند؛ B هم‌زمان transition را با barrier اجرا کند | یک ترتیب سریال معتبر؛ پس از تعلیق عملیات جدید رد؛ بدون وضعیت نیمه‌کاره | طراحی‌شده؛ اجرا نشده |
| CON-02 | LM-01, LM-02, L-03 | A عضویت را revoke/deactivate کند؛ B عملیات shipment/cargo را اجرا کند | مجوز ابطال‌شده پذیرفته نشود؛ audit/event با نتیجه سازگار | طراحی‌شده؛ اجرا نشده |
| CON-03A | LM-07, L-03 | چند session مستقل اجرای هم‌زمان `handle_new_user` را روی fixture تازه/فاقد profile یا membership رقابت دهند؛ `ON CONFLICT DO NOTHING`، lookup و درج event/membership با barrier و ثبت نتیجه آزموده شود | فقدان ردیف مجوز ندهد؛ conflict موجب state ناقص/ناسازگار نشود؛ نتیجه هر اجرا و SQLSTATE ثبت شود | باز / اثبات‌نشده |
| CON-03B | LM-01, LM-07, L-03 | دو session مستقل روی `(user_id, role)`؛ حذف و درج مجدد همان کلید در رقابت با lookup مجوز RPC | در هر isolation level ردیف غایب/revoked مجوز ندهد؛ نتیجه و SQLSTATE ثبت شود | باز / اثبات‌نشده |
| CON-04 | LM-03, LM-04, L-01 | `accept_offer` برای صاحب کالا و راننده؛ دو تراکنش با ترتیب actorها معکوس | اجرای قدیمی run `53167387186` روی SHA `0032d7ffce2be6bf0860a995e5e51f1e1265ec9f` و اجرای مرحله B، run `53177387304` روی SHA `3c9f4006dea69c431aaaae59a20330b4bbf4a807`، شواهد محدود در `READ COMMITTED` فراهم کرده‌اند. مرحله B قفل‌گذاری membership و profile دو طرف، اعتبارسنجی مجدد و رقابت‌های L-01/L-02 را آزموده است؛ ترتیب‌های دیگر actorها و پوشش کامل سناریو همچنان بازند | شواهد محدود دو اجرا؛ پوشش کامل CON-04 باز / اثبات‌نشده |
| CON-05 | LM-03, LM-04 | `public.create_offer` legacy در برابر `accept_offer` جدید؛ barrier روی vehicle/cargo | اجرای قدیمی run `53167387186` و اجرای مرحله B run `53177387304` هر دو شواهد محدود هم‌پوشانی در `READ COMMITTED` فراهم کرده‌اند. در اجرای مرحله B، `pg_blocking_pids()` اتصال مسدودکننده مورد انتظار را ثبت کرد؛ PID پذیرش `239` پشت PID ساخت پیشنهاد `231` منتظر ماند. این شواهد نبود همه deadlockها یا مجازبودن هم‌زمان دو writer را اثبات نمی‌کنند | شواهد محدود دو اجرا؛ پوشش کامل CON-05 و single-writer همچنان باز |
| CON-06 | LM-04 | revoke راننده یا صاحب کالا هم‌زمان با `accept_offer` | عملیات پس از ابطال رد شود؛ shipment/offer تکراری یا نیمه‌کاره ایجاد نشود | طراحی‌شده؛ اجرا نشده |
| CON-07 | LM-05 | تغییر active vehicle هم‌زمان با create/accept offer | snapshot و ownership معتبر؛ مطابق سیاست انتخاب وسیله؛ بدون deadlock ناخواسته | طراحی‌شده؛ اجرا نشده |
| CON-08 | LM-06 | revoke/تعلیق مجوز ادمین هم‌زمان با `review_vehicle` | پس از ابطال، review جدید مجاز نباشد؛ SEC-02A پوشش داده شود | باز / اثبات‌نشده |
| CON-09 | LM-08 | trigger/FK/helper ضمنی هم‌زمان با مسیر اصلی؛ جمع‌آوری blocking graph | قفل‌های ضمنی شناسایی و با ترتیب ماتریس سازگار باشند | باز / اثبات‌نشده |

### تست idempotency
| Test ID | ماتریس | سناریو | معیار |
|---|---|---|---|
| IDEM-01 | LM-01, LM-02, LM-05 | دو اتصال مستقل با key و payload یکسان | یک اثر دامنه‌ای؛ replay سازگار؛ بدون اجرای تکراری |
| IDEM-02 | LM-01, LM-02 | key یکسان و payload متفاوت | رد تعارض؛ بدون تغییر دامنه‌ای دوم |
| IDEM-03 | LM-01, LM-02 | شکست پس از ایجاد/تغییر اولیه و پیش از تکمیل | هیچ وضعیت نیمه‌کاره commit نشود؛ atomicity واقعی |
| IDEM-04 | LM-01, LM-02 | بررسی `processing` در صورت تراکنش مستقل | recovery/retry/timeout/مالکیت پردازش تست شود؛ در تراکنش واحد rollback باید آن را نیز برگرداند |

### تست rollback عمدی
| Test ID | ماتریس | سناریو | معیار |
|---|---|---|---|
| ISO-01 | LM-01, LM-02 | تزریق خطا در event/notification پس از تغییرات اصلی | rollback کامل Shipment/Cargo/Offer، idempotency و audit مطابق مرز تراکنش |
| ISO-02 | LM-01, LM-04 | نقض عمدی ownership/permission پس از اخذ قفل | رد عملیات و عدم باقی‌ماندن تغییرات |
| ISO-03 | LM-02 | شکست recovery رکورد `processing` | retry امن، بدون اجرای دوباره یا گیر دائمی |

## 5) ابزار مشاهده و شواهد لازم
- ثبت `pg_stat_activity` و `pg_blocking_pids()` برای blocker/blocked session.
- ثبت connection ID، transaction ID، زمان barrier، query tag، SQLSTATE و زمان انتظار.
- اتصال‌های مستقل واقعی؛ `pg_sleep` به‌تنهایی barrier یا اثبات انتظار نیست.
- بررسی `EXPLAIN` و در صورت نیاز `EXPLAIN (ANALYZE, BUFFERS)` در محیط ایزوله؛ خروجی به‌تنهایی ترتیب واقعی قفل را ثابت نمی‌کند.
- ثبت نسخه PostgreSQL، isolation level، schema/migration baseline و seed data برای هر نتیجه.


## 5-A) نتیجه اجرای محدود CON-04/CON-05 — GitHub Actions run 53167387186

- **اتصال دقیق شواهد:** run `53167387186`، نتیجه موفق سه job، و سطح ایزولیشن `READ COMMITTED` به کد آزموده‌شده در PR #283 با SHA دقیق `0032d7ffce2be6bf0860a995e5e51f1e1265ec9f` متصل‌اند. این SHA مرجع کد اجرای تست است؛ نه SHA یا commit مستندات این شاخه.
- harness دو اتصال مستقل، مسیر legacy `public.create_offer` و مسیر server-side `execute_cargo_operation(accept_offer)` را در PostgreSQL موقت GitHub Actions با barrier کنترل‌شده هم‌پوشان کرد.
- مشاهده‌گر `pg_stat_activity` و `pg_blocking_pids()`، backend مسدودکننده مورد انتظار را ثبت کرد. جلسه A در barrier پس از قفل‌های cargo، driver_profiles و vehicles متوقف بود؛ جلسه B در مسیر پذیرش روی vehicle منتظر ماند و در زمان انتظار قفل‌های RowShareLock روی offers و cargo داشت. پس از آزادشدن barrier هر دو RPC تکمیل شدند.
- در همین اجرای کنترل‌شده هیچ‌یک از SQLSTATEهای `40P01`، `55P03`، `57014` یا `40001` مشاهده نشد.
- این نتیجه فقط یک هم‌پوشانی کنترل‌شده در `READ COMMITTED` را توصیف می‌کند؛ اثبات نبود تمام چرخه‌های deadlock، تضمین ترتیب سراسری همه قفل‌ها، پوشش سطوح isolation دیگر یا تأیید سازگاری Production نیست.
- **تفکیک commitها:** هر commit بعدی در شاخه `docs/concurrency-locking-cutover-drafts` صرفاً ثبت/تحديث مستندات و دفتر وظایف است؛ مستندات جدیدتر، تغییر کد آزموده‌شده یا اجرای مجدد SHA فوق محسوب نمی‌شوند. هیچ کد محصول، Migration، Edge Function، تست اجرایی محصول یا Workflow در این شاخه تغییر نمی‌کند.
- **وضعیت در زمان اجرای قدیمی:** L-01/L-02 برای membership و profile راننده طرف مقابل در `accept_offer` در آن اجرا اثبات نشده بودند. شواهد تکمیلی این سناریوها در بخش 5-B ثبت شده‌اند. ریسک قفل/ابطال مجوز ادمین در `review_vehicle` (LM-06 / CON-08 / SEC-02A) همچنان باز است. CON-03A/CON-03B، `REPEATABLE READ`، `SERIALIZABLE` و شاخه‌های معکوس همچنان باز/آزمون‌نشده‌اند. single-writer و سازگاری Production نیز با این اجرا تعیین تکلیف نمی‌شوند.
- CI موفق، این موارد باز را نمی‌بندد و مجوز Merge، cutover یا تغییر Production نیست.


## 5-B) شواهد مرحله B — GitHub Actions run 53177387304

- **اتصال دقیق شواهد:** run `53177387304` با نتیجه موفق هر سه job (`postgres-migration-test`، `production-baseline-upgrade-test` و `edge-function-contract-tests`) به کد آزموده‌شده با SHA دقیق `3c9f4006dea69c431aaaae59a20330b4bbf4a807` متصل است. این SHA کد آزموده‌شده است؛ نه HEAD مستنداتی PR #283 با SHA `267939e0c82bea1a7f373372422038828f86a8af`.
- **تفکیک سابقه:** اجرای قبلی run `53167387186` روی SHA کد `0032d7ffce2be6bf0860a995e5e51f1e1265ec9f` در بخش 5-A حفظ شده است. این دو اجرا و SHAهای آن‌ها نباید با یکدیگر یا با commitهای مستنداتی خلط شوند.
- **محیط و ایزولیشن:** PostgreSQL موقت GitHub Actions، دو اتصال مستقل و `READ COMMITTED`. این شواهد به سطح ایزولیشن دیگری قابل تعمیم نیستند.
- **هم‌پوشانی CON-04/CON-05:** مسیر legacy `public.create_offer` و مسیر server-side `execute_cargo_operation(accept_offer)` با barrier کنترل‌شده هم‌پوشان شدند. `pg_blocking_pids()`، PID پذیرش `239` پشت PID ساخت پیشنهاد `231` ثبت کرد. قفل‌های relation مورد انتظار مشاهده شدند.
- در هم‌پوشانی کنترل‌شده، SQLSTATEهای `40P01`، `55P03`، `57014` و `40001` رخ ندادند.
- **L-01 — revoke-first:** PID `259` پشت revoke با PID `257` منتظر ماند. پس از commit، پذیرش با `P0001 / DRIVER_ACCOUNT_INACTIVE` رد شد؛ offer و cargo در وضعیت pending/open باقی ماندند و shipment ساخته نشد.
- **L-01 — accept-first:** revoke با PID `267` پشت accept با PID `264` منتظر ماند. پذیرش یک shipment ساخت و revoke بعداً commit شد. وضعیت نهایی: `accepted / assigned / 1 shipment / suspended membership` و SQLSTATE برابر `00000`.
- **L-02 — تغییر driver پس از snapshot:** تغییر `driver_id` پس از snapshot اولیه با `40001 / OFFER_DRIVER_CHANGED_RETRY` رد شد؛ shipment ساخته نشد.
- **Idempotency replay:** replay با SQLSTATE `00000` و `duplicate=true` موفق شد؛ وضعیت نهایی `accepted / assigned / 1 shipment` باقی ماند. این شاهد فقط replay آزموده‌شده را پوشش می‌دهد و تکمیل IDEM-01 تا IDEM-04 نیست.
- **مرز نتیجه:** این اجرا interleavingهای قطعی و محدود در PostgreSQL `READ COMMITTED` را اثبات می‌کند. نبود تمام deadlockها، تمام ترتیب‌های رقابت، صحت `REPEATABLE READ` یا `SERIALIZABLE`، single-writer کامل یا سازگاری Production از آن نتیجه نمی‌شود.
- **موارد باز:** CON-03A/CON-03B، سایر سطوح ایزولیشن، شاخه‌های معکوس و سایر مسیرهای نوشتن، CON-08/SEC-02A، PROD-01/PROD-02 و تصمیم idempotency mapping همچنان باز هستند.
- CI موفق، مجوز Merge، cutover یا تغییر Supabase Production نیست.
## 6) سطح ایزولیشن و delete/re-insert — مشخصات اجرایی CON-03B
**هدف:** ردیف `public.user_role_memberships` با کلید یکتای `(user_id, role)` که RPC برای احراز مجوز به آن متکی است. مقادیر از fixture ایزوله گرفته شوند؛ شناسه Production ممنوع. اگر diff زنده جدول/کلید دیگری نشان داد، پیش از اجرا مشخصات و دلیل تغییر ثبت شود.

**پیش‌شرط:** ردیف فعال هدف، دو اتصال مستقل A و B به PostgreSQL موقت، barrier واقعی و ثبت `application_name`/backend PID. اتصال به Production ممنوع.

**توالی پایه برای هر isolation level با fixture تازه:**
1. A: `BEGIN ISOLATION LEVEL <level>`؛ ردیف را با `SELECT ... FOR UPDATE` قفل کند؛ barrier را اعلام و منتظر بماند.
2. B: تراکنش مستقل را آغاز و RPC/SQL نماینده‌ای را اجرا کند که مجوز را از همان کلید می‌خواند؛ زمان و انتظار ثبت شود.
3. A: ردیف را `DELETE` و همان `(user_id, role)` را با وضعیت `revoked`/غیرفعال دوباره `INSERT` کند؛ اگر حذف فیزیکی ممنوع است، شاخه تغییر وضعیت جداگانه اجرا شود؛ سپس `COMMIT`.
4. B پس از آزادشدن قفل ادامه دهد؛ مجوز مشاهده‌شده، تعداد ردیف‌ها، SQLSTATE و زمان انتظار ثبت و تراکنش commit/rollback شود.
5. شاخه معکوس اجرا شود: B ابتدا snapshot/lookup را آغاز کند و A سپس delete/re-insert را انجام دهد؛ ترتیب statement و barrier در لاگ بماند.

**انتظار هر سطح:**
- `READ COMMITTED`: هر statement snapshot تازه می‌گیرد؛ پس از انتظار، خواندن مجدد باید وضعیت committed جدید را ببیند؛ مجوز revoked پذیرفته نیست. lookup زودهنگام بدون re-check باید race را آشکار کند.
- `REPEATABLE READ`: snapshot تراکنش ثابت است؛ conflict ممکن است `40001` بدهد. قبولی یعنی rollback امن و retry از ابتدا با بررسی مجدد مجوز، یا مهار تصمیم مبتنی بر snapshot کهنه با قفل پایدار. موفقیت با مجوز منسوخ مردود است.
- `SERIALIZABLE`: `40001` قابل‌قبول است، مشروط به rollback کامل و retry محدود/ایمن از ابتدای تراکنش. مجوز revoked یا اثر نیمه‌کاره مردود است.

**SQLSTATE:** `40001` serialization failure؛ `40P01` deadlock؛ `55P03` lock not available/lock timeout؛ `57014` query canceled/statement timeout. سه مورد اخیر به‌خودی‌خود قبولی نیستند و باید علت‌یابی شوند.

**شاخه phantom / کلید غایب:** پس از حذف، در اجرای مستقل B همان کلید را درج کند، درحالی‌که A lookup مجوز را انجام می‌دهد. سازوکار مهار (قید یکتا، قفل والد پایدار، advisory lock پایدار یا SERIALIZABLE همراه retry) باید از شواهد مشخص شود. `FOR UPDATE` روی ردیف غایب قفل ردیف ایجاد نمی‌کند.

**معیار قبولی CON-03B:** هیچ ردیف غایب/revoked مجوز ندهد؛ duplicate ایجاد نشود؛ `40001` با rollback کامل و retry کنترل‌شده مدیریت شود؛ deadlock ناخواسته یا timeout حل‌نشده باقی نماند؛ وضعیت نهایی و blocking graph قابل بازبینی باشد. تا اجرای واقعی **باز / اثبات‌نشده**.

## 6-A) مشخصات اجرایی CON-03A — رقابت `handle_new_user`
این سناریو مستقل از CON-03B است. از fixture تازه با کاربر/کلیدهای تستی استفاده شود که در آغاز ردیف profile و/یا membership موردنیاز را ندارد. حداقل دو session مستقل اجرای هم‌زمان مسیر واقعی `handle_new_user` یا SQL نماینده منطبق با diff زنده را با barrier هماهنگ کنند. ترتیب و نتیجه `INSERT ... ON CONFLICT DO NOTHING`، lookup profile، درج membership و event، تعداد ردیف‌های نهایی، constraint conflictها، SQLSTATEها و وضعیت commit/rollback ثبت شود. شاخه‌های فقدان profile، فقدان membership و رقابت چند insert باید از هم قابل تشخیص باشند.

**معیار قبولی CON-03A:** هیچ lookup ناموفق/ردیف غایب به مجوز معتبر تبدیل نشود؛ profile/membership/event به وضعیت متناقض یا duplicate نامعتبر نرسند؛ رفتار conflict و retry قابل توضیح و قابل بازتولید باشد؛ هیچ موفقیت مبتنی بر فرض وجود ردیف ثبت نشود. اجرای واقعی لازم است؛ تا آن زمان **باز / اثبات‌نشده**.

## 7) معیار قبولی کلی
- صفر `40P01` ناخواسته در سناریوهای عادی.
- هر `55P03` و `57014` علت و query قابل ردیابی داشته باشد؛ timeout غیرمنتظره شکست است.
- مجوز revoke/deactivate شده برای عملیات جدید معتبر نشود.
- duplicate shipment/offer ایجاد نشود و idempotency حفظ شود.
- rollback کامل در failure injection.
- `processing` بلااستفاده باقی نماند؛ recovery/retry در صورت تراکنش مستقل اثبات شود.
- blocking graph و نتیجه هر سناریو ذخیره شود.
- تست اجرا‌نشده یا فاقد بازتولید با برچسب **باز / اثبات‌نشده** بماند.

## 8) پیوند به Production
CON-01 تا CON-03A/03B و IDEM/ISO ↔ PROD-03/PROD-04. CON-04/CON-05 ↔ PROD-01/PROD-02. CON-08 ↔ SEC-02A و PROD-03. هیچ شرط cutover صرفاً با CI سبز تأیید نمی‌شود.
