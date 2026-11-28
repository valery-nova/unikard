-- UNIKARD — esquema Supabase (PostgreSQL)
-- La autoridad final de emisión vive en el programa Anchor `proofpass_registry`.
-- Las escrituras se hacen desde rutas API del servidor (service role); el cliente
-- solo lee con la anon key bajo políticas RLS de lectura pública.

create extension if not exists "pgcrypto";

-- Perfiles de usuario (identidad = wallet pública)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  wallet text not null unique,
  display_name text not null,
  avatar_url text,
  role text not null default 'student' check (role in ('student', 'issuer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Instituciones emisoras (universidades / organizadores)
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Autorizaciones de emisores por wallet (espejo informativo; la autorización
-- real se valida on-chain en el registry del programa)
create table if not exists public.issuer_authorizations (
  id uuid primary key default gen_random_uuid(),
  wallet text not null,
  institution_id uuid not null references public.institutions(id) on delete cascade,
  role text not null default 'issuer' check (role in ('issuer', 'admin')),
  authorized boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (wallet, institution_id)
);

-- Credenciales: contenido completo off-chain + referencias on-chain
create table if not exists public.credentials (
  id uuid primary key default gen_random_uuid(),
  credential_id text not null unique,
  pda text not null,
  student_wallet text not null,
  issuer_wallet text not null,
  institution_id uuid references public.institutions(id) on delete set null,
  type text not null check (type in ('campus_id', 'hackathon', 'course', 'workshop', 'event')),
  title text not null,
  description text not null default '',
  category text not null default 'general',
  student_name text not null default '',
  major text not null default '',
  enrollment_id text not null default '',
  document jsonb not null,
  content_hash text not null,
  tx_signature text not null,
  status text not null default 'active' check (status in ('active', 'revoked')),
  issued_at timestamptz not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoke_tx_signature text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists credentials_student_wallet_idx on public.credentials (student_wallet);
create index if not exists credentials_issuer_wallet_idx on public.credentials (issuer_wallet);
create index if not exists credentials_status_idx on public.credentials (status);

-- Beneficios / descuentos
create table if not exists public.benefits (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions(id) on delete cascade,
  merchant text not null,
  title text not null,
  description text not null default '',
  discount_type text not null default 'percent' check (discount_type in ('percent', 'fixed')),
  discount_value numeric not null default 0,
  conditions text not null default '',
  category text not null default 'general',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Canjes de beneficios
create table if not exists public.benefit_redemptions (
  id uuid primary key default gen_random_uuid(),
  benefit_id uuid not null references public.benefits(id) on delete cascade,
  credential_id uuid references public.credentials(id) on delete set null,
  student_wallet text not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  redeemed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists benefit_redemptions_student_idx on public.benefit_redemptions (student_wallet);

-- RLS
alter table public.profiles enable row level security;
alter table public.institutions enable row level security;
alter table public.issuer_authorizations enable row level security;
alter table public.credentials enable row level security;
alter table public.benefits enable row level security;
alter table public.benefit_redemptions enable row level security;

-- Lectura pública (verificación abierta y catálogo). Escrituras solo service role.
create policy "public read profiles" on public.profiles for select using (true);
create policy "public read institutions" on public.institutions for select using (true);
create policy "public read issuer_authorizations" on public.issuer_authorizations for select using (true);
create policy "public read credentials" on public.credentials for select using (true);
create policy "public read benefits" on public.benefits for select using (true);
create policy "public read redemptions" on public.benefit_redemptions for select using (true);

-- updated_at automático
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','institutions','issuer_authorizations','credentials','benefits','benefit_redemptions']
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
-- Datos de DEMOSTRACIÓN para UNIKARD (hackathon). Claramente ficticios.

insert into public.institutions (name, slug, description) values
  ('Universidad Demo', 'universidad-demo', 'Institución ficticia para la demo del hackathon Dev3pack.'),
  ('Dev3pack', 'dev3pack', 'Organizador del hackathon Dev3pack.'),
  ('Campus Tech', 'campus-tech', 'Institución ficticia aliada con beneficios para estudiantes.'),
  ('Startup Lab', 'startup-lab', 'Laboratorio de emprendimiento ficticio.')
on conflict (slug) do nothing;

insert into public.benefits (institution_id, merchant, title, description, discount_type, discount_value, conditions, category)
select i.id, v.merchant, v.title, v.description, v.discount_type, v.discount_value, v.conditions, v.category
from public.institutions i
cross join (values
  ('Cafetería Central', 'Café 20% para estudiantes', 'Descuento en bebidas y snacks con carnet UNIKARD vigente.', 'percent', 20, 'Mostrar QR verificado. Válido de lunes a viernes.', 'alimentación'),
  ('Librería Campus', 'Libros 15% de descuento', '15% en libros y material académico.', 'percent', 15, 'No acumulable con otras promociones.', 'educación'),
  ('Gym Campus', 'Membresía 30% primer mes', '30% de descuento en el primer mes de membresía.', 'percent', 30, 'Solo estudiantes con credencial universitaria válida.', 'salud'),
  ('Coworking Hub', 'Día gratis de coworking', 'Un día de coworking gratis por semana.', 'fixed', 100, 'Reservar en mostrador con QR.', 'productividad'),
  ('Tienda Tech', 'Accesorios 10% de descuento', '10% en accesorios de tecnología.', 'percent', 10, 'Excluye lanzamientos.', 'tecnología'),
  ('Cine Universitario', 'Entrada 2x1 los miércoles', 'Dos entradas por el precio de una los miércoles.', 'fixed', 50, 'Presentar credencial estudiantil.', 'entretenimiento')
) as v(merchant, title, description, discount_type, discount_value, conditions, category)
where i.slug = 'universidad-demo'
on conflict do nothing;

-- Permisos para roles de Supabase (anon lee público; service_role escribe)
GRANT SELECT ON public.profiles, public.institutions, public.issuer_authorizations, public.credentials, public.benefits, public.benefit_redemptions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.institutions, public.issuer_authorizations, public.credentials, public.benefits, public.benefit_redemptions TO service_role;
