# UNIKARD

Identidad universitaria verificable: carnet digital, credenciales de logros y beneficios, con pruebas criptográficas en **Solana Devnet** y contenido off-chain en **Supabase**.

> Demo del hackathon Dev3pack. Red de demostración: **Solana Devnet** (sin valor). Los datos de personas e instituciones son de demostración.
>
> **App desplegada:** https://unikard.vercel.app

## Qué hace

- **Carnet digital (Campus ID)** con QR verificable: nombre, universidad, carrera, matrícula y estado.
- **Credenciales verificables**: el emisor guarda on-chain solo un hash SHA-256 del documento + claves públicas + timestamps + flag de revocación. El contenido completo vive en Supabase.
- **Verificación pública** (`/verificar/[id]`): cualquiera escanea el QR o abre el link; la app consulta Solana Devnet, recomputa el hash del documento y compara emisor, expiración y revocación.
- **Panel del emisor**: registra estudiantes, crea la credencial, firma la transacción en su wallet y revoca credenciales.
- **Beneficios**: catálogo con canje asociado a credenciales activas.

## Componentes

| Pieza | Detalle |
|---|---|
| Programa Anchor | `proofpass_registry` |
| Program ID (Devnet) | `8GCPAAy96d9F11FMhdg5pmj2PnzkQjrA39XPmg2BiLC6` |
| Red | Solana Devnet (`https://api.devnet.solana.com`) |
| Frontend | Next.js 16 (App Router) + React 19 + Tailwind v4 + shadcn/ui |
| Backend | Next.js API routes + Supabase (Postgres + RLS) |
| Wallets | Phantom / Solflare (Solana Wallet Adapter) |

## Programa Anchor `proofpass_registry`

Instrucciones:

- `initialize_registry` — crea el registro con la wallet admin (una sola vez).
- `add_issuer` / `remove_issuer` — solo el admin autoriza emisores (máx. 20).
- `issue_credential` — solo un emisor autorizado; recibe wallet del estudiante, hash SHA-256 `[u8;32]` y expiración; crea la cuenta PDA por credencial.
- `revoke_credential` — el emisor dueño o el admin revoca; una credencial revocada no puede volver a emitirse ni aceptarse.

Validaciones: autoridad del registro, pertenencia a la lista de emisores, seeds PDA (`registry`, `credential`), bump, ownership, expiración futura, hash no vacío y no duplicado. **No se guarda información personal ni calificaciones en la blockchain.**

### Pruebas del programa

`tests/proofpass_registry.ts` cubre: inicialización única, control de admin, autorización de emisores, rechazo de emisión por no-emisor, emisión con hash/expiración, duplicados, hash vacío, revocación solo por issuer/admin, doble revocación, revocación por admin y remoción de emisores.

```bash
anchor test   # levanta solana-test-validator y corre mocha/chai (12 pruebas, todas en verde)
```

## Transacciones de ejemplo (Devnet)

| Acción | Firma |
|---|---|
| Deploy del programa | `5hRpNjyyqeU5ewVD72SDHcNVfbuEUHDWEsrLHsgFaQaoVXXCoPcruMv9e2wjvMPRUpv815RFnETEFJ8onaKN3sBU` |
| `initialize_registry` | `5zDQPmsgr7BMR4Lp9pvNvjgUgTG9uGCActcKyyhnkDwgTaPqc5YrdJtyDYzszFbKuqyGrEvVHeLhWZUd5Vdgpodf` |
| `add_issuer` | `4yMVWuKp5yN5JvmFTGNWmDoTnW9hGpr6GRvF21GNxzAaBcHfRfypW833fe6bTDAMsyhfoADub9U1tva3UK65Adn4` |
| **`issue_credential` (ejemplo)** | `2S5AQzuu7uQYJHy4FiCQz13jEMvMp5SekusMdFNEKbywRSuou43E2dtyMAaaLCRhc4YcLaqfe1SfB5A4baazcSCP` |
| Upgrade del programa (validación hash vacío) | `4j6BAqMjBy2hoHad9LgdaQpAjQmdnLKwwdbx2gKdakpzgEh76JGH6zcY1nRrWU92Lu3eBkSufBM8vquLq5NxTPde` |

- Registry PDA: `H4BrBQJrvAYSKRzhuG63TK6hkrc9cCM2JWNDPisVMy5J`
- Credencial de ejemplo: `84dda3d1a9fb44e1a9676efd319de1f1` → ver `/verificar/84dda3d1a9fb44e1a9676efd319de1f1`
- Emisor demo: `5WTCLoSqQEUosnFtHCbs4WUzdj8aSFiZCFu8uCx2FJsB`
- Admin/deployer: `5n2ARqd4LLHfyw7NMJ2x2woQgZuAJ6YbnmGYe5Kipqmf`

## Instalación y ejecución local

Requisitos: Node 22+, Rust, Solana CLI, Anchor CLI 0.32.x.

```bash
npm install
cp .env.example .env.local   # completa los valores
npm run dev
```

Variables de entorno (`.env.local`, nunca subir secretos):

```
NEXT_PUBLIC_PROGRAM_ID=8GCPAAy96d9F11FMhdg5pmj2PnzkQjrA39XPmg2BiLC6
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SUPABASE_URL=https://<tu-proyecto>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key, solo servidor>
```

### Base de datos

Schema completo en `supabase/migrations/20261128000000_init.sql` y datos demo en `supabase/seed.sql` (o el combinado idempotente `supabase/cloud-setup.sql`). Tablas: `profiles`, `institutions`, `issuer_authorizations`, `credentials`, `benefits`, `benefit_redemptions`, todas con RLS de lectura pública y escritura solo vía service role.

### Setup on-chain (Devnet)

```bash
node scripts/devnet-setup.mjs   # inicializa registry, autoriza issuer, emite credencial demo
```

Requiere `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en el entorno. Las claves del admin (`~/.config/solana/id.json`) y del issuer demo (`~/.config/unikard-demo-issuer.json`) no se commitean.

## Arquitectura de confianza

- El frontend **nunca** decide autorización: la wallet del emisor firma la transacción y el programa Anchor valida on-chain que sea un emisor registrado.
- Las rutas API (`/api/credentials`, `/api/credentials/[id]/revoke`) re-verifican antes de escribir en Supabase: hash recomputado del documento canónico, transacción exitosa que invoca al programa, estado de la cuenta PDA (emisor, estudiante, hash, expiración, revocación) y existencia de la institución.
- La verificación pública compara el hash SHA-256 del documento con el almacenado on-chain.

## Estructura

```
app/                  landing, /app (dashboard, carnet, credenciales, beneficios, emitir), /verificar/[id], api/
components/           UI shadcn + wallet-button, bottom-nav, qr-code, status-badge
lib/                  config, types, hash (SHA-256 canónico), solana/ (programa, verify-tx), supabase/, data, verify-client
programs/proofpass_registry/   programa Anchor (Rust)
tests/                pruebas del programa (mocha/chai)
supabase/             migraciones, seed, cloud-setup.sql
scripts/devnet-setup.mjs       setup de Devnet + emisión de ejemplo
```

## Demo (flujo del hackathon)

1. El emisor conecta su wallet autorizada en `/app/emitir`, registra al estudiante, crea la credencial y firma la transacción en Solana Devnet.
2. El servidor verifica la transacción y el estado on-chain, y guarda el contenido en Supabase.
3. El estudiante abre su carnet (`/app/carnet`) con el QR.
4. Cualquier persona escanea el QR o abre `/verificar/[id]`: se consulta Solana Devnet y se muestra autenticidad, vigencia y no-revocación.
5. El emisor revoca una credencial desde el panel y la verificación pública pasa a mostrar "Revocada".
