# LOGIRAN — یادداشت انطباق Production و طرح Cutover/Rollback
نسخه: پیش‌نویس مرجع طراحی — 2027-01-01  
وضعیت: **یادداشت طراحی؛ inventory و اجرای Production تأیید نشده؛ مجوز تغییر Production نیست**

## 1) هدف و محدودیت
این سند موانع سازگاری و گزینه‌های cutover را ثبت می‌کند. بررسی Production باید خواندنی و مبتنی بر inventory مجاز باشد. این سند مجوز Migration، deploy، Edge Function، تغییر secret/config/data یا هر mutation در Supabase Production نیست.

## 2-A) وضعیت CI روی SHAهای ثبت‌شده PRها (بررسی خواندنی)
زمان دقیق اجرای workflowها در شواهد قبلی ثبت نشده؛ بنابراین این جدول تأیید تازه یا زمان اجرای GitHub Actions نیست.

| PR | SHA بررسی‌شده | Workflowهای موفق گزارش‌شده | تعداد | زمان بررسی دقیق | وضعیت |
|---|---|---|---:|---|---|
| #280 | `dfa9d391c2125049e4efaa059125f2aeb4b4b403` | Validate Supabase migration chain؛ Admin preview quality checks | 2 | ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |
| #281 | `84a882a8d444a576bcad83d16b2bf7ba0153c215` | Validate Supabase migration chain | 1 | ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |
| #283 | `3c9f4006dea69c431aaaae59a20330b4bbf4a807` (کد آزموده‌شده؛ نه HEAD مستنداتی) | `postgres-migration-test`؛ `production-baseline-upgrade-test`؛ `edge-function-contract-tests` | 3 | run `53177387304`؛ HEAD فعلی PR: `267939e0c82bea1a7f373372422038828f86a8af` | موفق؛ interleavingهای محدود CON-04/CON-05 و L-01/L-02 و replay در `READ COMMITTED`؛ سایر سناریوها، isolationها و آمادگی Production اثبات نشده‌اند |
| #278 | `51b0abc389b7a97c1facd6545d6064866408befb` | Admin preview quality checks؛ Validate Supabase migration chain؛ Driver PWA build check؛ Validate isolated admin preview source | 4 | ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |
| #279 | `a05198dc96b9f30f8da7eb80f8087e640ba39a25` | Validate isolated admin preview source؛ Validate Supabase migration chain | 2 | ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |

این جدول فقط موفقیت گزارش‌شده روی SHAهای مشخص را ثبت می‌کند. HEAD فعلی و زمان اجرای تازه تأیید نشده‌اند. برای تکمیل، GitHub Actions هر SHA/HEAD باید دوباره خوانده و timestamp واقعی ثبت شود. CI concurrency، صحت قفل، سازگاری Production یا آمادگی انتشار را اثبات نمی‌کند.

**تفکیک شواهد PR #283:** run قدیمی `53167387186` به SHA کد `0032d7ffce2be6bf0860a995e5e51f1e1265ec9f` و probe محدود اولیه در `READ COMMITTED` مربوط است. اجرای نهایی مرحله B، run `53177387304`، به SHA کد آزموده‌شده `3c9f4006dea69c431aaaae59a20330b4bbf4a807` متصل است؛ HEAD فعلی PR #283 یعنی `267939e0c82bea1a7f373372422038828f86a8af` فقط ثبت مستنداتی دفتر وظایف است و SHA کد آزموده‌شده نیست. جزئیات و محدودیت‌های اجرای نهایی در بخش شواهد مرحله B آمده است.

## 2) وضعیت/موانع گزارش‌شده قبلی
موارد زیر از snapshot و بررسی قبلی‌اند و پیش از تصمیم انتشار باید با inventory تازه و مجاز تطبیق داده شوند:
- Production در `accept_offer` مستقیماً Shipment با status `accepted` می‌سازد؛ مدل جدید transition مسیر `created → accepted` را انتظار دارد.
- idempotency قدیمی: `public.idempotency_records` با `actor_id`، UUID key، `payload_hash` و response JSONB؛ مدل جدید: `private.operation_idempotency` با `actor_user_id`، text key، `request_sha256`، entity type/id و stateهای processing/completed.
- private schema/infra جدید در snapshot Production کامل/موجود گزارش نشده است.
- `shipment-operations` deploy نشده و client cutover انجام نشده گزارش شده است.
- `public.transition_shipment` برای مسیر legacy فعال گزارش شده است.
- `private.root_authorities` و `private.admin_memberships` در snapshot قبلی خالی گزارش شده‌اند.
- lineage و migration history Production با baseline شاخه‌های توسعه یکسان فرض نمی‌شود.

همه موارد: **نیازمند تأیید با inventory تازه؛ باز / اثبات‌نشده**. ارجاعات دقیق RPC/status/schema از جمع‌بندی قبلی بازسازی شده‌اند و نیازمند تطبیق با diff زنده و inventory خواندنی مجاز هستند.

## 3) PROD-01 — پل وضعیت legacy
دو گزینه مقایسه می‌شوند؛ هیچ‌کدام انتخاب نشده‌اند:

**گزینه A: پذیرش کنترل‌شده status legacy در transition**
- پذیرش محدود و صریح وضعیت legacy معتبر؛ تعیین قواعد، actor، منبع، مهلت و audit.
- پل نباید فقدان membership/profile یا مجوز منقضی/لغوشده/تعلیق را معتبر کند.
- آزمون upgrade و rollback با داده sanitized در PostgreSQL موقت لازم است.

**گزینه B: هم‌راستاسازی داده در پنجره مهاجرت**
- تبدیل داده قدیمی به state model جدید در پنجره کنترل‌شده.
- مستندسازی mapping، تعداد رکوردها، استثناها، idempotency و امکان بازگشت.
- inventory و reconciliation تکرارپذیر لازم است؛ هم‌زمانی با عملیات کاربران فقط با single-writer و مرز تراکنش اثبات‌شده مجاز خواهد بود.

انتخاب A/B **باز / اثبات‌نشده** است.

## 4) PROD-02 — Single-writer و Feature Flag (Runbook پیشنهادی؛ اجرا نشده)
**کلید پیشنهادی:** `shipment_write_path` با مقادیر `legacy` یا `new`. این نام پیشنهادی/تأییدنشده است؛ وجود flag در کد/Production ادعا نمی‌شود. flag باید server-side و در router مورد اعتماد خوانده شود؛ کلاینت حق انتخاب مستقیم writer را ندارد.

**قانون انحصار:** در هر نوع عملیات و هر بازه زمانی دقیقاً یک writer فعال باشد. تغییر flag فقط پس از توقف پذیرش write جدید در مسیر فعلی و تعیین تکلیف in-flightها انجام شود. اگر route/flag قابل‌اعتماد یا قابل‌خواندن نیست، fail-closed: write متوقف شود، نه اینکه هر دو مسیر امتحان شوند.

**مراحل پیشنهادی:**
1. **مالک تصمیم:** DRI انتشار LOGIRAN؛ تغییر مسیر فقط با تأیید صریح صاحب پروژه و مجوز انتشار جداگانه. نام فرد تعیین نشده است.
2. **پیش‌بررسی:** ثبت نسخه Edge Function/client، مقدار flag، writer فعال، تعداد درخواست‌های ورودی/in-flight و baseline خطا. نبود telemetry موجب توقف cutover است.
3. **Stop admission:** توقف پذیرش write جدید در writer فعلی از طریق router؛ readها مستقل‌اند.
4. **Drain:** تا صفرشدن in-flight مسیر فعلی route تغییر نکند. سقف پیشنهادی اولیه `120s` است؛ **پیشنهادی / کالیبره‌نشده** و وابسته به زمان واقعی درخواست و timeout سرویس. اگر شمارنده صفر نشد، cutover لغو و writer قبلی تنها writer باقی بماند؛ درخواست‌های باقی‌مانده با idempotency تعیین تکلیف شوند.
5. **Switch:** پس از drain=0، flag اتمیک به مقصد تغییر کند؛ فقط یک canary کنترل‌شده با idempotency key یکتا ارسال شود. تا عبور gate ترافیک افزایش نیابد.
6. **پایش:** حداقل `15m` پس از canary؛ **پیشنهادی / کالیبره‌نشده** و نیازمند تصویب/کالیبراسیون با SLO و telemetry واقعی. نرخ خطا، مجوز، duplicate، latency، in-flight، replay و شمار درخواست هر writer پایش شود.

**Success gate پیشنهادی:** صفر خطای مجوز و duplicate؛ صفر write روی writer غیرفعال؛ صفر in-flight در writer قبلی؛ canary با یک اثر دامنه‌ای؛ بدون `40P01` ناخواسته؛ خطا و latency در SLO مصوب. تا وقتی SLO/telemetry واقعی موجود نیست، gate عملیاتی/قابل‌اندازه‌گیری نیست.

**آستانه توقف:** هر خطای مجوز، duplicate، write روی writer غیرفعال، drain غیرصفر، خطای migration/schema یا عبور از SLO موجب توقف rollout است. در ابهام writer، همه writeها متوقف شوند.

**In-flight:** actor، idempotency key، payload hash، writer، شروع/پایان و نتیجه قابل ردیابی باشد. درخواست موفق دوباره اجرا نشود؛ درخواست نامعلوم تا بررسی ledger/idempotency به مسیر دوم ارسال نشود. retry فقط با همان key و پس از تشخیص قطعی نتیجه مجاز است.

**`public.create_offer`:** مجوز `EXECUTE authenticated` و مسیر مستقیم باید جداگانه تعیین تکلیف شود: در گذار تنها writer باقی بماند یا دسترسی آن در تغییر هماهنگ و مجاز به مسیر واحد هدایت شود. وجود مسیر مجوز دو writer هم‌زمان نیست. تا انتخاب و اثبات، **باز / اثبات‌نشده**.

## 5) PROD-03 — انطباق مجوز و قرارداد قفل
- ترتیب دو فاز membership سپس profiles و قرارداد helperها در مسیرهای Production/bridge رعایت شود.
- پس از قفل، role و active status مجدداً بررسی شود.
- نبود ردیف، عضویت غیرفعال/تعلیق/ابطال/انقضا یا پروفایل نامعتبر Fail-Closed باشد.
- bridge/fallback/legacy نباید نبود ردیف یا مجوز منقضی/لغوشده را معتبر کند.
- قفل ردیفی به‌تنهایی delete/re-insert را مهار نمی‌کند؛ راهکار isolation/unique/stable-key باید با CON-03A و CON-03B اثبات شود.
- ریسک مجوز ادمین `review_vehicle` به‌عنوان SEC-02A مستقل باقی بماند و در SEC-01C پنهان نشود.

## 6) PROD-04 — Idempotency، خطا و in-flight
- mapping legacy/new بر اساس actor، key، payload hash، entity و نتیجه تعریف شود؛ تبدیل نوع key کافی نیست.
- replay با payload یکسان و reuse با payload متفاوت تست شود.
- state `processing`، retry، timeout و recovery تعیین تکلیف شود.
- rollback رکورد نیمه‌کاره یا اثر دامنه‌ای تکراری ایجاد نکند.
- پیش از تغییر مسیر، in-flightها drain یا امن تکمیل/رد شوند؛ حذف ناگهانی مسیر ممنوع.
- `40P01`، `55P03` و `57014` در telemetry تفکیک شوند.

## 7) دروازه‌های cutover (طراحی پیشنهادی، اجرا نشده)
1. inventory خواندنی تازه migration history، schema، RPCها، Edge Functionها، grants، flags و client versions.
2. reconcile اختلاف baseline توسعه و Production و فهرست migrationهای موجود/غایب.
3. انتخاب و آزمون پل status legacy (PROD-01).
4. اثبات single-writer در routing و rollback (PROD-02).
5. تکمیل CON-01 تا CON-09، IDEM-01 تا IDEM-04 و ISO-01 تا ISO-03 در PostgreSQL موقت؛ CON-03A و CON-03B مستقل اجرا شوند.
6. آزمون upgrade با snapshot sanitized و داده نماینده؛ تطبیق idempotency و stateها.
7. success gate قابل‌اندازه‌گیری: خطای مجوز صفر، duplicate صفر، وضعیت نامعتبر صفر، تعیین تکلیف in-flight و telemetry/blocking evidence قابل مشاهده.
8. rollout مرحله‌ای فقط با مجوز جداگانه و امکان توقف.
9. خاموش‌کردن legacy فقط پس از اثبات نبود مصرف‌کننده و حفظ single-writer.

CI سبز به‌تنهایی هیچ دروازه سازگاری Production را پاس نمی‌کند.

## 8) طرح rollback (Runbook پیشنهادی؛ اجرا نشده)
1. **تصمیم‌گیر:** همان DRI انتشار با تأیید صاحب پروژه؛ در رخداد امنیتی/داده‌ای، توقف write طبق runbook مصوب. نام DRI و جانشین **عمداً خالی/تعیین‌نشده** می‌ماند تا رسماً تعیین شوند.
2. **Trigger:** خطای مجوز، duplicate، write روی مسیر غیرفعال، شکست canary، drain غیرصفر، ناسازگاری schema/status یا عبور از SLO. آستانه‌های عددی نهایی وابسته به SLO/telemetry واقعی و تصویب‌نشده‌اند.
3. **Stop admission:** router write جدید را متوقف کند؛ writer فعلی تنها writer ثبت‌شده باقی بماند تا in-flight تعیین تکلیف شود.
4. **Drain:** in-flight باید صفر شود. سقف پیشنهادی اولیه `120s`، **پیشنهادی / کالیبره‌نشده** است؛ در صورت عدم تخلیه، write در توقف امن بماند و writer جایگزین فعال نشود.
5. **Reconcile:** برای درخواست نامعلوم، key/hash/ledger بررسی شود. موفق دوباره اجرا نشود؛ نامعلوم تا تعیین نتیجه retry نشود. برگشت اثر داده فقط با mapping معکوس آزموده‌شده و حفظ audit.
6. **Switch back:** پس از drain=0 و reconcile، flag به `legacy` برگردد؛ فقط یک writer فعال و یک canary با key جدید اجرا شود. اگر legacy با schema/data سازگار نیست، rollback به آن ممنوع و write در توقف امن باقی بماند.
7. **Verify:** صفر write روی مسیر غیرفعال، duplicate و مجوز نامعتبر؛ in-flight صفر و telemetry سالم ثبت شود. رخداد، زمان، تصمیم‌گیر، flag قبل/بعد، نسخه‌ها و نتیجه reconcile ثبت شوند.

**قید قطعی:** rollback نباید دو writer موازی ایجاد کند. rollback داده‌ای بدون آزمون mapping معکوس ممنوع است؛ در تردید، توقف امن write بر برگشت کور ترجیح دارد. `120s` و `15m` هر دو **پیشنهادی / کالیبره‌نشده** هستند و معیار عملیاتی Production نیستند.

## 9) ارجاع متقابل و معیار شواهد
- PROD-01/PROD-02 ↔ LM-03/LM-04 و CON-04/CON-05.
- PROD-03 ↔ L-01/L-02/L-03 و CON-01/CON-02/CON-03A/CON-03B/CON-08/CON-09.
- PROD-04 ↔ IDEM-01 تا IDEM-04 و ISO-01 تا ISO-03.
- هر شرط cutover/rollback به تست اجرایی و شواهد سازگاری داده متصل باشد.
- بدون inventory تازه یا بازتولید در PostgreSQL ایزوله: **باز / اثبات‌نشده**.

## 10) تصمیم‌های باز
1. انتخاب پل status legacy (A یا B).
2. قرارداد mapping idempotency و migration history.
3. مسیر single-writer برای `public.create_offer`.
4. تأیید نام/محل feature flag، کالیبراسیون drain و telemetry واقعی Edge/client؛ `shipment_write_path` پیشنهادی/تأییدنشده است.
5. راهکار delete/re-insert و isolation.
6. runbook نهایی با زمان‌بندی، DRI، جانشین، success gate و rollback قابل اجرا. DRI و جانشین تا تصمیم رسمی خالی می‌مانند.

این نسخه اخرین فایلی بود که فرستاده بودی در صورت لزوم بروز رسانی و در گیت ثبت کن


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
