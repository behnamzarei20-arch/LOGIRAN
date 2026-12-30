# طراحی مهاجرت افزایشی نقش‌های حساب LOGIRAN (INF-01)

- وضعیت: پیشنهاد معماری برای بازبینی؛ هنوز پیاده‌سازی یا تأیید نهایی نشده است.
- تاریخ: 2026-12-30
- مبنای بررسی: `main` در کامیت `5ff021d944acbfb0d8a0f81d30a8430adbf1af33`
- محدوده: مهاجرت تدریجی نقش‌های `driver` و `shipper` از `profiles.role` به عضویت‌های مستقل، بدون ایجاد منبع دوم اختیار مدیران.
- ایمنی: این سند مجوز اجرای Migration، تغییر Supabase Production، bootstrap مدیر یا Merge کد عملیاتی نیست.

## 1. مسئله و وضعیت فعلی

Migration پایه `20260907222648_create_brah_core_schema.sql` ستون `profiles.role` را به‌عنوان منبع نقش نگه می‌دارد و توابع `public.is_admin()` و `public.get_current_role()` و چندین RLS policy به آن متکی‌اند. Migrationهای بعدی main نیز این ستون را مصرف می‌کنند:

- `20261226100000_create_private_analytics_foundation.sql`: تریگر جلوگیری از ارتقای نقش خودکار کاربر روی `profiles.role`.
- `20261226100200_server_write_boundary.sql`: provisioning پروفایل، ثبت رویداد و عملیات دامنه از نقش legacy استفاده می‌کنند.
- `20261226100400_harden_phone_auth_profile_provisioning.sql`: تابع `handle_new_user()` همچنان `profiles.role` را مقداردهی می‌کند.
- `supabase/functions/_shared/runtime.ts`: نقش را از پروفایل می‌خواند و برای احراز مسیرهای driver/shipper مصرف می‌کند.
- `src/contexts/AuthContext.tsx`: نقش را از پروفایل می‌خواند.

PR #208 این ستون را با بازنویسی Migration تاریخی حذف می‌کند و جدول `public.user_role_memberships` را در همان Migration قدیمی می‌سازد. این برای دیتابیس‌هایی که Migration پایه را قبلاً اجرا کرده‌اند مسیر upgrade ایجاد نمی‌کند. علاوه بر آن، PR #208 نقش `admin` را نیز در جدول عمومی membership می‌پذیرد، درحالی‌که main از قبل مدل خصوصی و جداگانه اختیار مدیران را دارد.

## 2. اصول غیرقابل مذاکره

1. هیچ Migration تاریخی اجراشده‌ای بازنویسی نشود؛ تغییر schema فقط با Migration افزایشی جدید انجام شود.
2. `profiles.role` تا حذف همه مصرف‌کنندگان و اثبات سازگاری نگه داشته شود؛ حذف ستون آخرین مرحله و یک تغییر مستقل باشد.
3. `public.user_role_memberships` فقط نقش‌های `driver` و `shipper` را پوشش دهد.
4. اختیار مدیر فقط از `private.root_authorities` و `private.admin_memberships` بیاید. برای `admin` در جدول عمومی membership رکورد یا مسیر مجوز موازی ایجاد نشود.
5. هر تصمیم RLS/API/RPC در سرور enforce شود؛ پنهان‌کردن UI یا ادعای client-side مجوز محسوب نمی‌شود.
6. backfill باید idempotent باشد و سابقه یا داده موجود را حذف/بازنویسی نکند.
7. تغییرات مرحله‌ای باشند و تا پایان آزمون‌ها هیچ چیزی به Supabase Production اعمال نشود.

## 3. قرارداد داده پیشنهادی

### 3.1 عضویت حساب

جدول پیشنهادی `public.user_role_memberships`:

- `user_id`: ارجاع به `auth.users` و هم‌ترازی با `profiles.id`.
- `role`: فقط `driver` یا `shipper`.
- `status`: `active`، `suspended` یا `revoked`.
- زمان ایجاد/اعطا و شناسه اعطاکننده برای ممیزی.
- قید یکتایی روی `(user_id, role)` تا هر حساب حداکثر یک عضویت از هر نوع داشته باشد.

یک حساب می‌تواند هر دو عضویت driver و shipper را داشته باشد؛ دسترسی هر اپ فقط با عضویت فعال همان نقش تعیین می‌شود. هیچ داده‌ای از `user_metadata` قابل اعتماد برای مجوز نیست.

### 3.2 تاریخچه عضویت

جدول رویداد append-only برای ثبت `requested`، `activated`، `suspended` و `revoked` پیشنهاد می‌شود. تغییر وضعیت با UPDATE رکورد جاری انجام شود، اما رویداد قبلی حذف یا بازنویسی نشود. نوشتن فقط از مسیر RPC/سرور مجاز باشد؛ کاربر نتواند مستقیماً عضویت یا رویداد بسازد یا تغییر دهد.

### 3.3 اختیار مدیران

- نقش `admin` در `user_role_memberships` ممنوع باشد.
- مدیر کل از `private.root_authorities` و مدیران محدود از `private.admin_memberships` و permissionهای تعریف‌شده در `private.has_admin_permission(text)` مجوز بگیرند.
- هیچ `profiles.role='admin'` قدیمی به‌صورت خودکار به root یا staff تبدیل نشود. موارد legacy باید در preflight query جداگانه گزارش و فقط با تصمیم اپراتوری مجاز reconcile شوند.
- تابع قدیمی `public.is_admin()` نباید به‌صورت کلی با «هر عضویت staff» جایگزین شود. هر RLS policy باید permission متناظر و محدودیت دامنه‌ای خودش را داشته باشد؛ در صورت نبود permission مناسب، دسترسی پیش‌فرض رد شود.

## 4. مسیر مهاجرت پیشنهادی

### مرحله A — Migration افزایشی و سازگاری اولیه

1. Migration جدید پس از آخرین Migration فعلی main ایجاد شود؛ هیچ فایل تاریخی تغییر نکند.
2. جدول membership و event، قیدها، indexها، RLS و grantهای حداقلی ایجاد شوند.
3. backfill فقط برای پروفایل‌های دارای `role IN ('driver','shipper')` انجام شود؛ عملیات با `ON CONFLICT` یا الگوی معادل idempotent باشد.
4. پروفایل‌های دارای نقش legacy برابر `admin` فقط در گزارش preflight ظاهر شوند و هیچ authority جدیدی نگیرند.
5. ستون legacy حفظ شود. در این مرحله هنوز نباید فرض شود که همه مصرف‌کنندگان به مدل جدید منتقل شده‌اند.

### مرحله B — انتقال مسیرهای خواندن و نوشتن

1. `handle_new_user()` در Migration افزایشی جدید بازتعریف شود تا پروفایل را بدون اعتماد به `raw_user_meta_data.role` ایجاد کند؛ درخواست عضویت driver/shipper از مسیر مشخص و قابل ممیزی انجام شود.
2. `src/contexts/AuthContext.tsx` عضویت‌های فعال را بخواند و وضعیت حساب فعال را جداگانه کنترل کند.
3. `supabase/functions/_shared/runtime.ts` پس از اعتبارسنجی JWT و وضعیت پروفایل، عضویت فعال موردنیاز را از جدول membership بخواند؛ نقش از profile یا user metadata منبع مجوز نباشد.
4. همه RPCهای دامنه در `20261226100200_server_write_boundary.sql` که actor role را مصرف می‌کنند، به عضویت فعال همان نقش منتقل شوند.
5. هر تابع، trigger و policy قدیمی مبتنی بر `get_current_role()` یا `is_admin()` جداگانه ممیزی و با permission دامنه‌ای جایگزین شود. جایگزینی blanket مجاز نیست.
6. `profiles.role` فقط پس از اثبات نبود هیچ مصرف‌کننده فعال و داشتن تست‌های کامل حذف شود؛ حذف آن در Migration جداگانه و پس از دوره سازگاری انجام شود.

### مرحله C — حذف legacy

حذف ستون `profiles.role`، توابع legacy و triggerهای وابسته فقط در یک مرحله مستقل مجاز است، مشروط به اینکه جست‌وجوی کد، SQL، RLS، Edge Functions، client، تست‌ها و ابزارهای عملیاتی هیچ مصرف‌کننده‌ای را نشان ندهد و هر دو مسیر fresh-install و upgrade موفق باشند.

## 5. ماتریس آزمون پذیرش

| حوزه | آزمون مثبت | آزمون منفی |
|---|---|---|
| Fresh install | اجرای کامل همه Migrationها از دیتابیس خالی | شکست Migration یا نبود constraint/RLS/grant |
| Upgrade | ساخت snapshot با Migrationهای فعلی، ایجاد fixtureهای driver/shipper/admin، سپس اجرای Migration افزایشی | خطای upgrade، از دست‌رفتن داده یا ناسازگاری schema |
| Backfill | driver و shipper legacy به عضویت فعال متناظر منتقل شوند | admin legacy به public membership یا private authority تبدیل نشود |
| Idempotency | اجرای مجدد منطق backfill/seed بدون رکورد تکراری | duplicate یا تغییر ناخواسته وضعیت عضویت |
| Role access | عضویت فعال driver/shipper فقط مسیر مجاز خود را باز کند؛ هر دو عضویت در صورت وجود مستقل باشند | عضویت suspended/revoked یا نبود عضویت رد شود |
| Admin access | root فعال و staff فعال فقط permissionهای تعریف‌شده را داشته باشند | admin legacy بدون reconcile، staff غیرفعال و نقش client نتوانند مجوز بگیرند |
| RLS | خواندن عضویت خود مطابق policy؛ نوشتن فقط از RPC مجاز | anon/authenticated نتوانند مستقیم membership/event را درج یا تغییر دهند |
| Provisioning | ثبت‌نام و ایجاد پروفایل و عضویت در مسیر کنترل‌شده | دست‌کاری `raw_user_meta_data` نتواند نقش یا admin بسازد |
| Edge Function | JWT معتبر + حساب فعال + عضویت فعال نقش موردنیاز | JWT نامعتبر، حساب غیرفعال یا عضویت نامعتبر رد شود |
| Regression | cargo/offer/shipment/identity/notifications/analytics و جستجوی دستی بار همچنان کار کنند | هیچ مسیر مجاور به علت حذف زودهنگام role نشکند |

## 6. تغییر لازم در CI

Workflow فعلی `supabase-migration-check.yml` همه Migrationها را روی PostgreSQL 15 موقت اجرا می‌کند، اما upgrade از snapshot قبلی را آزمایش نمی‌کند. پیش از Merge کد اجرایی باید دو مسیر مستقل در CI وجود داشته باشد:

- **Fresh install:** اجرای کامل زنجیره فعلی به‌علاوه Migration جدید روی دیتابیس خالی.
- **Upgrade:** اجرای زنجیره فعلی تا آخرین Migration قبل از تغییر، ساخت fixtureهای کنترل‌شده و سپس اجرای Migration افزایشی و تست‌های backfill، نقش‌ها، RLS و RPC.

تست‌ها باید با `ON_ERROR_STOP=1` اجرا شوند و هر خطا کل job را fail کند. fixtureها فقط در PostgreSQL موقت CI ساخته شوند؛ هیچ حساب، مدرک یا داده تستی در Production ایجاد نشود.

## 7. دروازه Merge

تا زمانی که همه موارد زیر با شواهد CI و بازبینی کد تأیید نشده‌اند، Merge کد اجرایی ممنوع است:

- Migration افزایشی، بدون تغییر Migration تاریخی.
- backfill idempotent و گزارش legacy admin بدون اعطای خودکار authority.
- حذف کامل اتکاهای authorization به `profiles.role` از SQL، RLS، RPC، Edge Function و client.
- تفکیک کامل driver/shipper از مدل خصوصی admin.
- تست موفق fresh-install و upgrade از snapshot.
- تست مثبت/منفی RLS، membership، provisioning و مسیرهای مجاور.
- عدم تغییر Supabase Production.

**نتیجه فعلی:** این سند طرح پیشنهادی است، نه اعلام تکمیل INF-01. پس از بازبینی طرح، پیاده‌سازی باید در PR کوچک و مبتنی بر main انجام شود؛ PR #208 و زنجیره وابسته آن مبنای Merge قرار نمی‌گیرند.
