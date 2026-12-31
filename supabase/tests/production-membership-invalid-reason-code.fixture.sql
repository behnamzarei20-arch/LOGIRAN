-- Negative regression fixture for the membership bridge migration.
-- Runs only in a dedicated disposable PostgreSQL database.
-- The deliberately invalid historical reason_code must survive a rejected upgrade.

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE SCHEMA private;
CREATE OR REPLACE FUNCTION private.reject_append_only_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  RAISE EXCEPTION 'append-only record cannot be changed';
END;
$function$;

CREATE TABLE public.user_role_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('driver','shipper','admin')),
  status text NOT NULL CHECK (status IN ('active','suspended','revoked')),
  granted_by uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE TABLE public.user_role_membership_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL REFERENCES public.user_role_memberships(id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  role text NOT NULL CHECK (role IN ('driver','shipper','admin')),
  action text NOT NULL CHECK (action IN ('requested','activated','suspended','revoked')),
  actor_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  reason_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO auth.users (id)
VALUES ('00000000-0000-0000-0000-0000000000a1');

INSERT INTO public.user_role_memberships (id, user_id, role, status)
VALUES (
  '00000000-0000-0000-0000-0000000000b1',
  '00000000-0000-0000-0000-0000000000a1',
  'driver',
  'active'
);

INSERT INTO public.user_role_membership_events (
  id, membership_id, user_id, role, action, actor_id, reason_code
) VALUES (
  '00000000-0000-0000-0000-0000000000c1',
  '00000000-0000-0000-0000-0000000000b1',
  '00000000-0000-0000-0000-0000000000a1',
  'driver',
  'activated',
  '00000000-0000-0000-0000-0000000000a1',
  repeat('x', 81)
);
