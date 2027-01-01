# Aprende Fácil

Apoyo escolar online para primaria y secundaria en Argentina. Matemática, Inglés y Lengua y Literatura, años canónicos 7 a 12. Pago único por tema, vigencia fija de 15 días, sin suscripción.

El catálogo tiene 24 jurisdicciones y los temas publicados de Matemática, Inglés y Lengua y Literatura. Las familias entran con correo y contraseña. Cada cuenta admite como máximo 2 dispositivos. El alumno se vincula con un código o QR generado por el adulto.

Un tema solo se puede comprar si su ID figura en `src/data/approved-topics.json`, dentro de `revisado_aprobado`. Mientras esa lista esté vacía, Matemática e Inglés se ven en el catálogo como Próximamente. Materia completa de un año solo se habilita cuando todos los temas de esa materia y año están aprobados. Los tres temas modelo de Matemática están escritos a mano en `src/content/`.

## Desarrollo local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sin `DATABASE_URL`, el desarrollo local usa PGlite en `.pglite/`. Ese modo no se usa en Vercel ni en producción.

## Desplegar en Supabase y Vercel

1. Creá un proyecto en [Supabase](https://supabase.com).
2. En el SQL Editor, pegá y ejecutá `supabase/schema.sql`. También podés correr `npm run db:migrate` con `DATABASE_URL` apuntando a la conexión directa de Supabase, puerto 5432.
3. Si querés guardar las fotos fuera de la base, creá un bucket privado llamado `exam-photos`. Si no lo creás, la app guarda el binario sanitizado en PostgreSQL.
4. En Supabase, copiá la URL del proyecto, la service role key y la cadena de conexión de Postgres.
5. Importá este repositorio en [Vercel](https://vercel.com).
6. En Vercel, cargá estas variables de entorno:
   - `DATABASE_URL`: conexión de Postgres de Supabase. El cliente activa SSL cuando el host es remoto.
   - `SESSION_SECRET`: valor largo y aleatorio. Es obligatorio en producción.
   - `OWNER_EMAIL`: correo del dueño.
   - `OWNER_INITIAL_PASSWORD`: contraseña inicial del dueño. En el primer ingreso se guarda el hash y después se puede cambiar desde el panel.
   - `NEXT_PUBLIC_APP_URL`: URL pública de la app en Vercel.
   - `RESEND_API_KEY` y `EMAIL_FROM` para mandar el link de «olvidé mi contraseña» por correo. Si el envío falla, el pedido queda en `/dueno` para reenviarlo. El link del dueño no se muestra en `/dueno`.
   - `PREVIAS_ACCESS_UNTIL`: fecha `YYYY-MM-DD` en hora argentina. Mientras esa fecha no haya pasado, las compras y habilitaciones de la temporada de materias pendientes / Escuela de Verano vencen ese día a las 23:59:59, salvo que compra + 15 días sea posterior.
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `SUPABASE_STORAGE_BUCKET` si usás el bucket. El bucket por defecto es `exam-photos`.
   - `MP_ACCESS_TOKEN`, `MP_PUBLIC_KEY` y `MP_WEBHOOK_SECRET` para cobrar automáticamente con Mercado Pago Checkout Pro. Si `MP_ACCESS_TOKEN` no está cargado, la opción de Mercado Pago no se muestra y queda solo transferencia con aprobación manual. Ver guía completa en `docs/mercadopago-sandbox.md`.
   - `AI_API_KEY` y `AI_API_URL` solo si conectás el servicio de pistas.
7. Desplegá. El build de Vercel usa `npm run build`.
8. Verificá:
   - `/` muestra el catálogo.
   - `/ingresar` permite crear una cuenta familiar con correo y contraseña.
   - El dueño entra en Acceso Dueño con `OWNER_EMAIL` y su contraseña.
   - Un tercer dispositivo de la misma familia queda bloqueado.
   - El checkout deja la orden pendiente hasta la confirmación del pago o una cortesía del dueño.

## Variables

Todas las variables están listadas en `.env.example` con valores ficticios. No subas archivos `.env` reales.

`PREVIAS_ACCESS_UNTIL` indica hasta qué día, en hora de Argentina, dura el acceso de la temporada de materias pendientes / Escuela de Verano. Con `2027-02-28`, una compra o cortesía vence el 28/2/2027 a las 23:59:59. Si la variable no está, está vacía o esa fecha ya pasó, se mantiene la vigencia de 15 días. Si compra + 15 días cae después de esa fecha, se usa el plazo más largo. Sumar temas de la misma materia no extiende el vencimiento ya fijado.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm test
npm run validate:content
npm run db:migrate
```
