# LOGIRAN — یادداشت انطباق Production و طرح Cutover/Rollback
نسخه: پیش‌نویس مرجع طراحی — 2027-01-01  
وضعیت: **یادداشت طراحی؛ inventory و اجرای Production تأیید نشده؛ مجوز تغییر Production نیست**

## 1) هدف و محدودیت
این سند موانع سازگاری و گزینه‌های cutover را ثبت می‌کند. تمام بررسی‌های Production باید خواندنی و مبتنی بر inventory مجاز باشد. این سند هیچ مجوزی برای Migration، deploy، Edge Function، تغییر secret/config/data یا هر mutation در Supabase Production ایجاد نمی‌کند.

## 2-A) وضعیت CI روی SHAهای ثبت‌شده PRها (بررسی خواندنی)
نتایج ثبت‌شده در بررسی قبلی برای SHAهای زیر گزارش شده‌اند. زمان دقیق اجرای هر workflow در شواهد نگهداری‌شده این بسته ثبت نشده است؛ بنابراین زمان زیر به‌عنوان زمان تأیید تازه یا زمان اجرای GitHub Actions جا زده نمی‌شود.

| PR | SHA بررسی‌شده | Workflowهای موفق مشاهده‌شده | تعداد run موفق ثبت‌شده | زمان بررسی دقیق | وضعیت |
|---|---|---|---:|---|---|
| #280 | `dfa9d391c2125049e4efaa059125f2aeb4b4b403` | Validate Supabase migration chain؛ Admin preview quality checks | 2 | در شواهد قبلی ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |
| #281 | `84a882a8d444a576bcad83d16b2bf7ba0153c215` | Validate Supabase migration chain | 1 | در شواهد قبلی ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |
| #278 | `51b0abc389b7a97c1facd6545d6064866408befb` | Admin preview quality checks؛ Validate Supabase migration chain؛ Driver PWA build check؛ Validate isolated admin preview source | 4 | در شواهد قبلی ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |
| #279 | `a05198dc96b9f30f8da7eb80f8087e640ba39a25` | Validate isolated admin preview source؛ Validate Supabase migration chain | 2 | در شواهد قبلی ثبت نشده؛ نیازمند refresh | موفق روی SHA ثبت‌شده؛ باز / اثبات‌نشده برای HEAD فعلی و آمادگی انتشار |

**قید تازگی و دامنه:** این جدول فقط موفقیت workflowهای گزارش‌شده روی SHAهای مشخص‌شده را ثبت می‌کند. HEAD فعلی هر PR و زمان اجرای تازه هنوز تأیید نشده است. برای تکمیل فراداده باید GitHub Actions هر SHA/HEAD دوباره خوانده و timestamp واقعی run ثبت شود. این نتایج concurrency، صحت ترتیب قفل، سازگاری Production یا آمادگی انتشار را اثبات نمی‌کنند.

## 2) وضعیت/موانع گزارش‌شده در بررسی قبلی
موارد زیر از snapshot و بررسی‌های قبلی گزارش شده‌اند و پیش از هر تصمیم انتشار باید با inventory تازه و مجاز تطبیق داده شوند:
- Production در `accept_offer` مستقیماً Shipment را با status `accepted` می‌سازد؛ مدل جدید transition، مسیر `created → accepted` را انتظار دارد.
- مدل idempotency متفاوت گزارش شده:
  - legacy: `public.idempotency_records` با `actor_id`، UUID key، `payload_hash` و response JSONB.
  - جدید: `private.operation_idempotency` با `actor_user_id`، text key، `request_sha256`، entity type/id و stateهای processing/completed.
- private schema/infra جدید در snapshot Production کامل/موجود گزارش نشده است.
- `shipment-operations` در Production deploy نشده و client cutover انجام نشده گزارش شده است.
- `public.transition_shipment` هنوز برای مسیر legacy فعال گزارش شده است.
- `private.root_authorities` و `private.admin_memberships` در snapshot قبلی خالی گزارش شده‌اند.
- lineage و migration history Production با baseline شاخه‌های توسعه یکسان فرض نمی‌شود.

تمام موارد بالا: **نیازمند تأیید با inventory تازه؛ تا آن زمان باز / اثبات‌نشده**.

ارجاعات دقیق به RPCها، statusها، schemaها و ساختارهای Production در این بخش از جمع‌بندی قبلی بازسازی شده‌اند و **بازسازی‌شده / نیازمند تطبیق با diff زنده و inventory خواندنی مجاز** هستند.

## 3) PROD-01 — پل وضعیت legacy
دو گزینه باید مقایسه شوند؛ هیچ‌کدام هنوز انتخاب نشده‌اند:

**گزینه A: پذیرش کنترل‌شده status legacy در transition**
- transition به‌صورت محدود و صریح بتواند وضعیت legacy معتبر را بپذیرد.
- قواعد مجاز، actor، منبع، مهلت و audit مشخص باشند.
- این پل نباید فقدان membership/profile، مجوز منقضی/لغوشده یا وضعیت تعلیق را معتبر کند.
- آزمون upgrade و rollback با داده sanitized در PostgreSQL موقت لازم است.

**گزینه B: هم‌راستاسازی داده در پنجره مهاجرت**
- داده‌های قدیمی در پنجره کنترل‌شده به state model جدید تبدیل شوند.
- mapping، تعداد رکوردهای متأثر، استثناها، idempotency و امکان بازگشت مستند شوند.
- پیش از انتخاب، inventory واقعی و reconciliation قابل تکرار لازم است.
- تبدیل داده نباید با عملیات کاربران هم‌زمان شود مگر single-writer و مرز تراکنش اثبات شده باشد.

انتخاب A یا B **باز / اثبات‌نشده** است تا inventory، آزمون و ارزیابی ریسک هر دو گزینه کامل شود.

## 4) PROD-02 — Single-writer و Feature Flag (Runbook پیشنهادی؛ اجرا نشده)

**کلید پرچم پیشنهادی:** `shipment_write_path` با مقادیر `legacy` یا `new`. این نام صرفاً قرارداد مستندسازی پیشنهادی است؛ وجود چنین flagای در کد/Production ادعا نمی‌شود. پرچم باید server-side و در نقطه routing مورد اعتماد (Edge Function یا gateway تحت کنترل) خوانده شود. کلاینت حق انتخاب مستقیم writer یا دور زدن router را ندارد.

**قانون انحصار:** برای هر نوع عملیات و هر بازه زمانی دقیقاً یک writer فعال باشد. تغییر مقدار flag فقط پس از توقف پذیرش درخواست جدید در مسیر فعلی و تعیین تکلیف درخواست‌های in-flight انجام شود. اگر route یا وضعیت flag قابل‌اعتماد/قابل‌خواندن نیست، رفتار fail-closed است: نوشتن متوقف شود، نه اینکه هر دو مسیر امتحان شوند.

**مراحل cutover پیشنهادی:**
1. **مالک تصمیم:** مسئول فنی انتشار LOGIRAN به‌عنوان DRI؛ تغییر مسیر فقط با تأیید صریح صاحب پروژه و مجوز انتشار جداگانه. نام فرد در این سند تعیین نشده است.
2. **پیش‌بررسی:** ثبت نسخه Edge Function و client، مقدار فعلی flag، writer فعال، تعداد درخواست‌های ورودی/درحال‌پردازش و baseline خطا در بازه پایش. اگر شمارنده/telemetry موجود نیست، cutover متوقف بماند.
3. **Stop admission:** غیرفعال‌کردن پذیرش درخواست‌های نوشتن جدید در writer فعلی از طریق router؛ درخواست‌های خواندنی مستقل‌اند و مشمول این توقف نیستند.
4. **Drain:** تا وقتی تعداد درخواست‌های in-flight مسیر فعلی صفر نشده، route تغییر نکند. سقف انتظار پیشنهادی اولیه 120 ثانیه است؛ این عدد باید با حداکثر زمان واقعی درخواست و timeoutهای سرویس کالیبره شود. اگر پس از سقف، شمارنده صفر نشد، cutover لغو و مسیر قبلی (تنها writer) حفظ شود؛ درخواست‌های باقی‌مانده با idempotency تعیین تکلیف شوند، نه با ارسال کور به writer دوم.
5. **Switch:** پس از drain=0، مقدار flag اتمیک به writer مقصد تغییر کند؛ سپس فقط یک درخواست canary کنترل‌شده با کلید idempotency یکتا ارسال و نتیجه/telemetry بررسی شود. تا موفقیت gate، افزایش ترافیک انجام نشود.
6. **پایش:** حداقل 15 دقیقه پس از canary، نرخ خطا، خطاهای مجوز، duplicate، latency، تعداد in-flight، replay/idempotency و شمار درخواست‌های هر writer پایش شود. بازه 15 دقیقه و آستانه‌ها پیشنهاد اولیه‌اند و باید با SLO واقعی تصویب/کالیبره شوند.

**Success gate پیشنهادی:** صفر خطای مجوز و صفر duplicate؛ صفر درخواست ثبت‌شده روی writer غیرفعال؛ صفر in-flight در writer قبلی؛ تمام canaryها با پاسخ مورد انتظار و یک اثر دامنه‌ای؛ بدون `40P01` ناخواسته؛ نرخ خطا و latency در محدوده SLO مصوب. چون SLO و telemetry واقعی در این پیش‌نویس موجود نیست، این gate هنوز عملیاتی/قابل‌اندازه‌گیری در محیط واقعی محسوب نمی‌شود.

**آستانه توقف:** هر خطای مجوز، duplicate، مشاهده write روی writer غیرفعال، عدم صفرشدن drain، خطای migration/schema یا عبور از SLO مصوب موجب توقف rollout است. در صورت ابهام در وضعیت writer، همه writeها متوقف می‌شوند تا وضعیت single-writer بازیابی شود.

**درخواست‌های در جریان:** هر درخواست باید با actor، idempotency key، payload hash، writer، شروع/پایان و نتیجه قابل ردیابی باشد. درخواست موفق قبل از switch نباید دوباره اجرا شود؛ درخواست نامعلوم باید ابتدا از ledger/idempotency بررسی شود و تا تعیین تکلیف به مسیر دوم ارسال نشود. retry فقط با همان idempotency key و پس از تشخیص قطعی نتیجه مجاز است.

**`public.create_offer`:** مجوز `EXECUTE authenticated` و مسیر مستقیم آن باید پیش از cutover جداگانه تعیین تکلیف شود؛ یا در دوره گذار به‌عنوان تنها writer باقی بماند، یا دسترسی نوشتن آن در تغییر هماهنگ و مجاز به مسیر واحد هدایت شود. وجود این مسیر به‌معنای مجاز بودن دو writer هم‌زمان نیست. تا انتخاب و اثبات مسیر، **باز / اثبات‌نشده**.

## 5) PROD-03 — انطباق مجوز و قرارداد قفل
- ترتیب دو فاز membership سپس profiles، و قاعده helperها در `01_GLOBAL_LOCK_MATRIX.md` باید در مسیرهای Production و bridgeها نیز رعایت شود.
- پس از اخذ قفل، role و active status مجدداً بررسی شود.
- نبود ردیف، عضویت غیرفعال/تعلیق/ابطال/انقضا یا پروفایل نامعتبر باید Fail-Closed باشد.
- bridge/fallback/legacy مجاز نیستند نبود ردیف یا مجوز منقضی/لغوشده را معتبر تلقی کنند.
- قفل ردیفی به‌تنهایی delete/re-insert را مهار نمی‌کند؛ راهکار isolation/unique/stable-key باید پیش از cutover با CON-03 اثبات شود.
- ریسک مجوز ادمین `review_vehicle` به‌عنوان مورد مستقل SEC-02A باقی می‌ماند و نباید در SEC-01C پنهان شود.

## 6) PROD-04 — Idempotency، خطا و in-flight requests
- mapping میان legacy و new idempotency باید بر اساس actor، key، payload hash، entity و نتیجه تعریف شود؛ صرف تبدیل نوع key کافی نیست.
- replay با payload یکسان و reuse با payload متفاوت تست شود.
- تکلیف state `processing`، retry، timeout و recovery روشن شود.
- rollback نباید رکورد نیمه‌کاره یا اثر دامنه‌ای تکراری ایجاد کند.
- قبل از تغییر مسیر، درخواست‌های in-flight باید drain یا به‌شکل امن تکمیل/رد شوند؛ حذف یا تغییر ناگهانی مسیر در حال اجرا ممنوع است.
- خطاهای `40P01`، `55P03` و `57014` در telemetry تفکیک شوند.

## 7) دروازه‌های cutover (طراحی پیشنهادی، اجرا نشده)
1. inventory خواندنی تازه از migration history، schema، RPCها، Edge Functionها، grants، flags و client versions.
2. reconcile اختلاف baseline توسعه و Production؛ فهرست migrationهای موجود/غایب و اثر هر کدام.
3. انتخاب و آزمون پل status legacy (PROD-01).
4. اثبات single-writer در routing و مسیر rollback (PROD-02).
5. تکمیل CON-01 تا CON-09، IDEM-01 تا IDEM-04 و ISO-01 تا ISO-03 در PostgreSQL موقت.
6. آزمون upgrade با snapshot sanitized و داده نماینده؛ تطبیق idempotency و stateها.
7. success gate قابل‌اندازه‌گیری: خطای مجوز صفر، duplicate صفر، وضعیت نامعتبر صفر، تمام درخواست‌های in-flight تعیین تکلیف، telemetry و blocking evidence قابل مشاهده.
8. rollout مرحله‌ای فقط پس از مجوز جداگانه؛ کنترل نرخ خطا و امکان توقف.
9. خاموش‌کردن مسیر legacy فقط پس از اثبات نبود مصرف‌کننده و حفظ single-writer.

CI سبز به‌تنهایی هیچ‌یک از دروازه‌های سازگاری Production را پاس نمی‌کند.

## 8) طرح rollback (Runbook پیشنهادی؛ اجرا نشده)
1. **تصمیم‌گیر:** همان DRI انتشار با تأیید صاحب پروژه؛ در رخداد امنیتی/داده‌ای، توقف write باید طبق runbook مصوب انجام شود. نام فرد و جانشین هنوز تعیین نشده‌اند.
2. **Trigger:** هر خطای مجوز، duplicate، write روی مسیر غیرفعال، شکست canary، drain غیرصفر، ناسازگاری schema/status یا عبور از SLO مصوب. آستانه‌های عددی نهایی به SLO/telemetry واقعی وابسته‌اند و در این پیش‌نویس تصویب نشده‌اند.
3. **Stop admission:** router پذیرش write جدید را متوقف کند؛ writer فعلی همچنان تنها writer ثبت‌شده باقی بماند تا درخواست‌های in-flight تعیین تکلیف شوند.
4. **Drain:** شمار in-flight باید به صفر برسد. سقف پیشنهادی اولیه 120 ثانیه است؛ در صورت عدم تخلیه، writeها در حالت توقف امن بمانند و هیچ writer جایگزینی فعال نشود.
5. **Reconcile:** برای هر درخواست نامعلوم، idempotency key، payload hash و ledger بررسی شود. درخواست موفق دوباره اجرا نشود؛ درخواست نامعلوم تا تعیین نتیجه retry نشود. اثرات داده‌ای فقط با mapping معکوس آزموده‌شده و حفظ audit قابل برگشت‌اند.
6. **Switch back:** پس از drain=0 و reconcile، flag به `legacy` برگردد؛ سپس فقط یک writer فعال شود و یک canary با idempotency key جدید اجرا گردد. اگر legacy از نظر schema/data سازگار نیست، rollback به آن ممنوع است و سیستم باید در حالت توقف امن write بماند.
7. **Verify:** صفر write روی مسیر غیرفعال، صفر duplicate، صفر مجوز نامعتبر، شمار in-flight صفر و telemetry سالم در پنجره پایش ثبت شود. رخداد، زمان، تصمیم‌گیر، flag قبل/بعد، نسخه‌ها و نتیجه reconcile ثبت شوند.

**قید قطعی:** rollback نباید دو writer موازی ایجاد کند. rollback داده‌ای بدون آزمون mapping معکوس مجاز نیست؛ در صورت تردید، توقف امن write بر برگشت کور ترجیح دارد. اعداد 120 ثانیه و 15 دقیقه صرفاً پیشنهاد طراحی‌اند و تا کالیبراسیون و تصویب، معیار عملیاتی Production نیستند.

## 9) ارجاع متقابل و معیار شواهد
- PROD-01/PROD-02 ↔ LM-03/LM-04 و CON-04/CON-05.
- PROD-03 ↔ L-01/L-02/L-03 و CON-01/CON-02/CON-03A/CON-03B/CON-08/CON-09؛ CON-03B در سند دوم کلید هدف، ترتیب دو session، انتظارهای سه سطح ایزولیشن و SQLSTATEهای قابل تفکیک را تعریف می‌کند.
- PROD-04 ↔ IDEM-01 تا IDEM-04 و ISO-01 تا ISO-03.
- هر شرط cutover/rollback باید به تست قابل اجرا و شواهد سازگاری داده متصل باشد.
- موارد فاقد inventory تازه یا بازتولید در PostgreSQL ایزوله با برچسب **باز / اثبات‌نشده** باقی بمانند.

## 10) تصمیم‌های باز
1. انتخاب پل status legacy (A یا B).
2. قرارداد mapping idempotency و migration history.
3. مسیر single-writer برای `public.create_offer`.
4. تأیید نام/محل feature flag، کالیبراسیون drain و telemetry واقعی Edge/client؛ مقادیر و نام‌های پیشنهادی این سند هنوز در محیط واقعی تأیید نشده‌اند.
5. راهکار delete/re-insert و isolation.
6. runbook نهایی با زمان‌بندی، owner، success gate و rollback قابل اجرا.
