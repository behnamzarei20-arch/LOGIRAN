# طراحی اجرایی احراز صاحب کالا و درخواست نقش

تاریخ: 2026-12-31  
وضعیت: طراحی فنی برای اجرای مرحله‌ای؛ هنوز Migration یا کد اجرایی این سند ایجاد نشده است.

## هدف و مرز

این بسته فقط دو مانع ورود صاحب کالا را حل می‌کند:
1. احراز هویت کامل صاحب کالا با تصویر پشت و روی کارت ملی و ویدیوی زنده چهره همراه کارت.
2. درخواست و تأیید نقش صاحب کالا و فعال‌سازی عضویت shipper.

احراز هویت راننده در این بسته تغییر نمی‌کند. جریان آگهی و پیشنهاد نیز به Shipment یا عملیات حمل متصل نمی‌شود.

## مدل داده افزایشی

Migration جدید باید با Supabase CLI تولید شود. Migrationهای تاریخی از جمله `20261016090000_manual_identity_verification_mvp.sql` تغییر یا بازنویسی نمی‌شوند.

### `shipper_identity_submissions`
- `id`, `user_id`, `status` با وضعیت‌های `draft | pending | needs_correction | verified | rejected`
- `national_id_fingerprint` با HMAC کلیددار سمت سرور و `national_id_last4`؛ هرگز مقدار خام کد ملی ذخیره نشود.
- `submitted_at`, `reviewed_at`, `reviewed_by`, `reviewer_note`, timestamps.
- حداکثر یک draft/pending/needs_correction برای هر کاربر؛ رکوردهای تاریخی حذف یا overwrite نشوند.

### `shipper_identity_evidence`
- `submission_id`, `evidence_kind`: فقط `national_id_front`, `national_id_back`, `face_video`.
- `object_path`, `content_type`, `size_bytes`, `uploaded_at`.
- unique `(submission_id, evidence_kind)`; path یکتا.
- هیچ بایت فایل یا کد ملی خام در PostgreSQL ذخیره نشود.

### `shipper_identity_events`
- رویداد append-only برای ایجاد draft، submit، درخواست اصلاح، تأیید و رد؛ شامل actor، وضعیت قبل/بعد و زمان.
- هیچ تصویر، کد ملی یا یادداشت حساس در event payload ثبت نشود.

### `shipper_role_requests` و `shipper_role_request_events`
- درخواست مستقل نقش با وضعیت `pending | approved | rejected | cancelled`، actor/time و idempotency key.
- یک درخواست pending برای هر کاربر.
- eventها append-only.
- تأیید فقط وقتی مجاز است که آخرین پرونده KYC صاحب کالا با هر سه مدرک کامل، `verified` باشد.
- فعال‌سازی فقط با درج/به‌روزرسانی server-side در `user_role_memberships` و ثبت `user_role_membership_events` انجام شود؛ client حق write یا self-grant ندارد.

## Storage و امنیت فایل‌ها

- bucket جدید `shipper-identity-evidence` خصوصی، با محدودیت MIME و حجم: تصاویر JPEG/PNG/WebP و ویدیوی MP4/WebM.
- مسیر هر فایل به شکل `<user_id>/<submission_id>/<evidence_kind>.<extension>` و فقط برای صاحب همان حساب قابل upload.
- کاربر فقط فایل‌های خودش را از مسیر احراز‌شده دریافت می‌کند؛ مدیر فقط پس از بررسی مجوز identity می‌تواند از طریق Edge Function لینک کوتاه‌عمر دریافت کند.
- Edge Function قبل از submit باید وجود هر سه object، user/path/submission match، MIME و size را با metadata سرور بررسی کند.
- upload مستقیم با JWT کاربر انجام می‌شود؛ هیچ service key به مرورگر نمی‌رسد.
- ویدیوی ارسال‌شده فقط مدرک قابل بازبینی انسانی است؛ بارگذاری ویدیو به‌تنهایی اثبات liveness یا تشخیص خودکار جعل نیست.

## Edge Function و قرارداد عملیات

یک Edge Function مستقل `shipper-onboarding` با عملیات allowlist شده:
- `status`: وضعیت KYC و درخواست نقش کاربر جاری.
- `create_submission`: ایجاد draft و برگرداندن ID و مسیرهای upload از پیش تعیین‌شده.
- `submit_submission`: اعتبارسنجی فایل‌ها، HMAC کد ملی و تبدیل draft به pending؛ idempotent.
- `request_role`: ثبت درخواست shipper؛ idempotent.
- `admin_queue`: فقط root authority یا staff دارای `identity.read`.
- `admin_file_url`: لینک کوتاه‌عمر فقط برای بازبین مجاز و فقط برای evidence همان submission.
- `admin_review`: فقط root authority یا staff دارای `identity.review`؛ تأیید/رد/درخواست اصلاح با audit event.
- `admin_role_queue` و `admin_role_decision`: صف درخواست‌ها و تصمیم مجاز؛ approval فقط پس از KYC کامل و verified.

تمام درخواست‌ها JWT را با Auth server اعتبارسنجی می‌کنند؛ actor ID از token می‌آید، نه از body. مجوز ادمین از `private.root_authorities` و `private.admin_memberships` خوانده می‌شود؛ `profiles.role`, `public.is_admin()`, localStorage و propهای React منبع اختیار نیستند.

RPCهای حساس باید `SECURITY DEFINER`, `search_path = ''`, محدود به `service_role` و اتمیک باشند. بررسی KYC و فعال‌سازی membership باید در DB هم enforce شوند تا bypass از مسیرهای دیگر ممکن نباشد.

## اتصال UI

### صاحب کالا
- `OwnerRoute` برای حساب فاقد نقش فعال shipper به صفحه onboarding هدایت می‌شود، نه صفحه «عدم دسترسی».
- صفحه واحد onboarding، وضعیت و مراحل را روشن نشان می‌دهد: تکمیل سه مدرک، ارسال برای بررسی، نتیجه بررسی، درخواست نقش و نتیجه تأیید نقش.
- پس از تأیید نقش، `refreshProfile` عضویت server-side را دوباره می‌خواند و برنامه آگهی باز می‌شود.
- حالت Demo فقط برای نمایش UI است و نباید موفقیت KYC یا نقش واقعی نشان دهد.

### پنل ادمین واحد
- `AdminWorkspace` فعلی و مسیر `/admin` در حال حاضر login نمایشی و state محلی دارند و در build میزبانی‌شده غیرفعال‌اند؛ این سازوکار مرز امنیتی نیست.
- همین پنل واحد باید به Auth واقعی و مجوز server-side وصل شود؛ پنل موازی یا route مدیریتی دوم ساخته نمی‌شود.
- صف KYC و درخواست نقش در همان بخش احراز هویت پنل ادغام می‌شود. مدرک خام فقط با لینک کوتاه‌عمر سرور نمایش داده می‌شود.
- هیچ action حساس به role prop، Demo account، localStorage یا وضعیت UI متکی نیست.

## Gate انتشار آگهی

- Edge Function انتشار آگهی باید به جای اعتماد به status قدیمی `identity_verification_submissions.status = verified`، وجود پرونده `shipper_identity_submissions` با `status = verified` و سه evidence کامل را بررسی کند.
- legacy verifiedها و داده‌های قبلی حذف نمی‌شوند؛ صرفاً برای صاحب کالا تا زمان تکمیل جریان جدید مجوز انتشار ایجاد نمی‌کنند.
- role membership فعال shipper نیز همچنان شرط جداگانه است.

## تست‌های الزامی

- Migration chain روی PostgreSQL موقت CI؛ upgrade از snapshot قدیمی.
- رد upload به bucket عمومی/مسیر کاربر دیگر/MIME نامجاز/فایل بیش از حد/مدرک ناقص.
- رد submit بدون هر یک از سه مدرک، رد national ID نامعتبر و جلوگیری از fingerprint تکراری.
- عدم امکان SELECT/INSERT/UPDATE مستقیم توسط کاربر برای submissions/evidence/events/role requests.
- عدم امکان admin queue/review/file URL برای driver، shipper، admin غیرفعال یا staff بدون identity permission.
- موفقیت root و identity staff فعال؛ audit trail append-only.
- رد approval نقش بدون KYC کامل؛ success فقط با KYC verified و role request pending؛ idempotency در درخواست و تصمیم.
- Edge Function typecheck و contract tests؛ TypeScript/ESLint/build؛ تست UI برای مسیرهای pending/needs_correction/verified/rejected.
- هیچ‌یک از این تست‌ها به Supabase Production وصل نمی‌شوند.

## ترتیب اجرا

1. تولید Migration رسمی با `supabase migration new` و نوشتن SQL افزایشی + تست PostgreSQL.
2. Edge Function و contract tests.
3. UI onboarding صاحب کالا و gate server-side آگهی.
4. اتصال امن صف KYC/نقش به پنل واحد و تبدیل route ادمین از Demo به Auth واقعی.
5. اجرای کامل CI و بازبینی امنیتی؛ فقط پس از موفقیت همه تست‌ها، ارائه PR برای بازبینی. هیچ merge یا Production deploy در این بسته خودکار نیست.


## Implementation status — 2026-12-31

The first executable implementation is now present on `work/shipper-onboarding-kyc`:

- Migration: `supabase/migrations/20261231164923_shipper_onboarding_kyc.sql`
- Edge Function: `supabase/functions/shipper-onboarding/index.ts`
- Owner onboarding UI: `src/pages/owner/ShipperOnboardingApp.tsx`
- Secure admin entry and integrated review: `src/pages/admin/AdminAuthRoute.tsx`, `src/pages/admin/AdminShipperIdentityReview.tsx`, and the existing `AdminWorkspace`.
- Disposable database contract tests: `supabase/tests/shipper-onboarding-kyc.test.sql`.

The implementation includes private evidence storage, owner-scoped upload policies, three evidence kinds, Iranian national ID checksum validation, HMAC-only fingerprint storage, storage file-signature checks, rate limits, idempotent onboarding requests, server-side admin authorization, and the v2 cargo-ad publishing gate. Audit event rows remain immutable; foreign-key detachment is allowed only when linked records are erased.

### Explicit limitations before production

1. Configure a stable `SHIPPER_NATIONAL_ID_HMAC_SECRET` in the target Edge Function environment. Do not commit it or put it in client configuration.
2. Integrate an official Shahkar or other valid phone-number-to-national-ID matching provider. The document/video review workflow does not independently establish that the verified mobile number belongs to the national-ID holder.
3. Run end-to-end tests against a real non-production Supabase Auth/Storage environment and a real identity-authorized admin account.
4. Face video is reviewed by a human; no automated liveness detection is claimed.

The implementation has passed disposable PostgreSQL migrations/contracts, Edge Function type-check/contracts, TypeScript, targeted ESLint, and production build in GitHub Actions run 53007846751. This does not prove a live Supabase deployment.

No Supabase Production migration, deploy, secret/config mutation, or data change has been performed. No PR has been merged.
