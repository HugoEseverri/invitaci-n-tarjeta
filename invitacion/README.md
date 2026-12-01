# Mis XV · Invitación digital

Invitación web para un cumpleaños de 15 con confirmación de asistencia (RSVP) y panel de administración de invitados.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Supabase · EmailJS

## Funcionalidades

- **Apertura de sobre animada**: sello de lacre, solapa en 3D y la tarjeta que sale del sobre.
- **Tarjeta responsive**: el fondo es una imagen y todo el texto es HTML real, escalado con *container query units* (`cqw`) para verse igual en cualquier pantalla. El nombre aparece "escrito a mano".
- **Cuenta regresiva** con dígitos animados (sin dependencias externas y sin errores de hidratación).
- **Formulario RSVP** con validación en vivo, selectores animados y campo condicional de restricciones alimentarias.
- **Pantalla de agradecimiento** personalizada con confeti.
- **Panel admin** (`/admin`): métricas animadas, tasa de asistencia, búsqueda (ignora tildes), filtros, borrado con confirmación y exportación a CSV.
- **Modo demo**: funciona sin backend guardando las respuestas en `localStorage`, con invitados de ejemplo.

## Cómo correrlo

```bash
npm install
npm run dev
```

Abrí http://localhost:3000. Copiá `.env.example` a `.env.local` y completá las variables si querés usar Supabase y EmailJS; con `NEXT_PUBLIC_DEMO_MODE=true` (o sin credenciales) corre en modo demo.

| Ruta | Descripción |
| --- | --- |
| `/` | Sobre + invitación |
| `/formulario` | Confirmación de asistencia |
| `/enviado` | Agradecimiento |
| `/admin` | Panel de invitados (en demo, cualquier credencial funciona) |

## Tips para grabar la demo

- El sobre se muestra una vez por sesión; usá el botón **Ver apertura** (abajo a la izquierda) para repetirlo.
- En el panel, **Reiniciar demo** restaura los invitados de ejemplo.
- La fecha del evento se calcula como el próximo 22 de agosto para que la cuenta regresiva siempre tenga sentido; se puede fijar con `NEXT_PUBLIC_EVENT_DATE`.

## Estructura

```
src/
├─ app/                 páginas (/, /formulario, /enviado, /admin)
├─ components/          Envelope, InvitationCard, Countdown, Petals, GuestList
└─ lib/
   ├─ event.ts          datos del evento (nombre, fecha, lugar)
   ├─ rsvp.ts           acceso a datos: Supabase o localStorage (demo) + email
   └─ supabaseClient.ts
```

### Tabla en Supabase

`respuestas`: `id` (int8, PK), `nombre_apellido` (text), `email` (text), `asistira` (bool), `restricciones` (text, nullable), `created_at` (timestamptz).
