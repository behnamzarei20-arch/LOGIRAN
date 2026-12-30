# LOGIRAN phone authentication

## Runtime modes

- Real authentication is implemented but remains gated off in hosted builds until the Production profile-provisioning migration and SMS provider are separately approved. Enable it with `VITE_AUTH_ENABLED=true` only after that work is complete. It requires the public Supabase project URL and publishable/legacy anon key:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY` (preferred) or `VITE_SUPABASE_ANON_KEY` (legacy-compatible)
- The local-only Demo adapter is opt-in with `VITE_AUTH_MODE=demo`. It uses localStorage and the test code `123456`; it does not create a Supabase session and must never be enabled in production.
- The GitHub Pages and Android workflows forward the matching GitHub repository variable/secret values to Vite at build time; `VITE_AUTH_ENABLED` defaults to `false`. No service-role key or other privileged secret may be added to Vite client environment variables.

## Phone OTP setup

Enable the Phone provider in the Supabase Auth dashboard and configure an SMS provider before expecting real messages. The app accepts Iranian mobile numbers in `09xxxxxxxxx` format and sends them to Supabase Auth in E.164 format (`+989xxxxxxxxx`). Supabase issues a six-digit SMS OTP; the client verifies it with the `sms` OTP type.

Configure Auth rate limits and CAPTCHA before opening public signup. SMS delivery and provider charges are controlled by the Supabase project configuration, not by this repository.

## Profile and role provisioning

The source-controlled migration `20261226100400_harden_phone_auth_profile_provisioning.sql` updates the Auth user trigger:
- New public signups default to the driver role for the driver app.
- A shipper role is accepted only from server-managed `raw_app_meta_data`, never client-editable `raw_user_meta_data`.
- Administrative roles are not provisioned by public signup.
- Profile insertion is idempotent and uses the Auth user's phone field.
- The incremental INF-01 stage B1 migration also creates the matching driver/shipper membership and append-only provisioning event atomically; active membership is the server authorization source while `profiles.role` remains a compatibility mirror.

The migration is part of the repository only. It has not been applied to Supabase Production. Apply it only after a separate production review and explicit authorization. Do not set `VITE_AUTH_ENABLED=true` before that migration and SMS provider configuration are complete.
