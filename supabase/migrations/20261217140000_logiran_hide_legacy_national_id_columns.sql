-- Keep legacy raw national-ID columns unreadable to client roles.
-- Current identity verification stores only a server-generated HMAC and last four digits.
REVOKE SELECT ON TABLE public.driver_profiles, public.shipper_profiles
  FROM anon, authenticated;
REVOKE SELECT (national_id) ON TABLE public.driver_profiles, public.shipper_profiles
  FROM anon, authenticated;

GRANT SELECT (
  id, user_id, license_number, license_expiry, license_image_url,
  verification_status, verification_note, rating, total_ratings,
  total_deliveries, is_online, current_location, created_at, updated_at
) ON TABLE public.driver_profiles TO authenticated;

GRANT SELECT (
  id, user_id, company_name, company_registration_number,
  verification_status, verification_note, rating, total_ratings,
  total_shipments, created_at, updated_at
) ON TABLE public.shipper_profiles TO authenticated;
