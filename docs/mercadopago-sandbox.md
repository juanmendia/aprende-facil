# Guía de Mercado Pago Checkout Pro (Sandbox y Producción)

Esta guía explica cómo configurar **Mercado Pago Checkout Pro** en Aprende Fácil, probar todo en Sandbox sin mover plata real y dejar listo el cobro automático con transferencia bancaria como alternativa manual.

## 1. Variables de entorno

Las credenciales se cargan **solo en el panel de Vercel** (Production y/o Preview), nunca en el repositorio:

- `MP_ACCESS_TOKEN`: Access Token de tu aplicación en Mercado Pago (empieza con `TEST-` en Sandbox y `APP_USR-` en Producción). **Solo servidor.** Si está vacío o no existe, la opción de Mercado Pago no aparece en el checkout y todo sigue funcionando solo con transferencia.
- `MP_PUBLIC_KEY`: Public Key de la misma aplicación (opcional hoy porque Checkout Pro redirige a Mercado Pago, útil si más adelante se usa el SDK en frontend).
- `MP_WEBHOOK_SECRET`: Clave secreta del webhook configurada en el panel de Mercado Pago, usada para validar la firma HMAC-SHA256 (`x-signature`) de `/api/mp/webhook`. **Solo servidor.** Es opcional: si no está cargada, se aceptan las notificaciones IPN (`?topic=payment&id=...`) y webhook (`?type=payment&data.id=...`) enviadas a la `notification_url` de cada preferencia. En ambos modos, el pago se verifica siempre consultando la API de Mercado Pago con `MP_ACCESS_TOKEN`.
- `NEXT_PUBLIC_APP_URL`: URL pública de la app (por ejemplo `https://aprende-facil.com.ar`). Se usa para armar `notification_url`, `back_urls` y los links directos en el mail de acceso.

## 2. Plazo de acreditación elegido (panel de Mercado Pago)

Juan eligió **acreditación a 10 días** (**4,39 % + IVA** en La Pampa, referencia Ayuda de Mercado Pago **33399**, vigente desde el **6/3/2026**).

- Esto **se configura directamente en el panel de Mercado Pago**, en **Tu negocio → Costos y cuotas** (plazo de liberación del dinero para Checkout Pro).
- **No requiere ningún cambio en el código** de Aprende Fácil.

## 3. Cómo crear credenciales de prueba (Sandbox)

1. Entrá a [Mercado Pago Developers](https://www.mercadopago.com.ar/developers/panel/app) con la cuenta dueña.
2. Creá una aplicación nueva (o abrí la existente de **Aprende Fácil**), eligiendo **Pagos online → Checkout Pro**.
3. En el menú izquierdo, abrí **Credenciales de prueba**:
   - Copiá el **Access Token** (`TEST-...`) → `MP_ACCESS_TOKEN`.
   - Copiá la **Public Key** (`TEST-...`) → `MP_PUBLIC_KEY`.

## 4. Cómo crear usuarios de prueba

Para probar Checkout Pro sin errores de «no podés pagarte a vos mismo», necesitás **dos usuarios de prueba** (vendedor y comprador):

1. En el panel de Developers, entrá a **Cuentas de prueba** (Test accounts).
2. Creá una cuenta **Vendedor** (país Argentina) y una cuenta **Comprador** (país Argentina).
3. Para probar un pago en Sandbox:
   - Abrí una ventana de incógnito del navegador.
   - Cuando Checkout Pro pida iniciar sesión o pagar como invitado, usá el correo del **Comprador de prueba** (nunca el correo del vendedor ni el de tu cuenta real).

## 5. Tarjetas de prueba (Argentina)

Usá los números de tarjeta de prueba oficiales de Mercado Pago Developers (por ejemplo Visa o Mastercard de prueba) con cualquier fecha futura y código de seguridad de 3 dígitos (`123`). El **nombre del titular** determina el resultado:

| Titular | Resultado | Qué debe pasar en Aprende Fácil |
|---|---|---|
| `APRO` | Pago aprobado | El webhook acredita la orden, genera/reutiliza el código, manda el mail y `/checkout/orden` muestra **«Pago aprobado: te mandamos el código a tu correo»**. |
| `CONT` | Pago pendiente (en revisión) | `/checkout/orden` muestra **«Pago pendiente»** y **no** habilita los temas. |
| `OTHE` | Pago rechazado (error general) | `/checkout/orden` muestra **«Pago rechazado»** con **«Intentar de nuevo»** y la alternativa por transferencia, y **no** habilita los temas. |

También podés probar medios en efectivo de prueba (Pago Fácil / Rapipago) para validar el estado **«Pago pendiente»**.

## 6. Cómo registrar el webhook y copiar el secreto

1. En tu aplicación dentro de Mercado Pago Developers, abrí **Webhooks** (en modo prueba para Sandbox y en modo producción cuando salgas a producción).
2. Cargá la URL de notificaciones:
   - Producción: `https://aprende-facil.com.ar/api/mp/webhook`
   - Preview / pruebas: `https://<tu-preview>.vercel.app/api/mp/webhook`
3. Seleccioná el evento **Pagos** (`payment`).
4. Guardá la configuración y copiá la **Clave secreta** generada por Mercado Pago.
5. Cargala en Vercel como `MP_WEBHOOK_SECRET` y redesplegá.

> **Seguridad:** `/api/mp/webhook` verifica la firma `x-signature` (HMAC-SHA256 sobre `id:<data.id>;request-id:<x-request-id>;ts:<ts>;`) en tiempo constante, rechaza firmas inválidas con `401`, vuelve a consultar `GET /v1/payments/{id}` con `MP_ACCESS_TOKEN` y solo acredita si `status === "approved"`, `currency_id === "ARS"`, `external_reference` coincide con la orden y `transaction_amount` coincide exacto con el monto guardado en el servidor. El redirect de vuelta **nunca** acredita el pago.

## 7. Pasos de verificación para Auditoría (en Preview o Sandbox)

1. **Sin `MP_ACCESS_TOKEN`:** verificar que en `/checkout` NO aparece el botón de Mercado Pago y que el flujo de transferencia funciona exactamente igual que antes.
2. **Con credenciales de prueba cargadas:**
   - Elegir 1 o más temas aprobados en el catálogo, ir a `/checkout` y confirmar que aparece **«Resumen de tu compra»** con nombres legibles (sin códigos internos) y el total.
   - Confirmar que **«Pagar con Mercado Pago»** es el botón principal y **«Pagar por transferencia (aprobación manual)»** el secundario.
3. **Pago aprobado (`APRO`):**
   - Completar el pago en Checkout Pro con usuario comprador de prueba y titular `APRO`.
   - Verificar que al volver a `/checkout/orden` aparece **«Pago aprobado: te mandamos el código a tu correo»**.
   - Verificar en `/dueno` que la orden figura en **«Órdenes con Mercado Pago»** como **«Pagada con Mercado Pago (automático)»** con el `payment_id` y **sin** botón de aprobar.
   - Ingresar con el correo y el código de acceso; verificar que en 2 toques o menos (Ingresar → tablero → **«Estudiar el tema»**) se lee **«Explicación del tema»** ya abierta, arriba de **«Practicá»**.
4. **Pago pendiente (`CONT` o efectivo):**
   - Verificar que `/checkout/orden` muestra **«Pago pendiente»** explicando Pago Fácil / Rapipago y que la cuenta **no** tiene acceso al tema.
5. **Pago rechazado (`OTHE`):**
   - Verificar que `/checkout/orden` muestra **«Pago rechazado»**, **«Intentar de nuevo»** y **«Pagar por transferencia»**, y que la cuenta **no** tiene acceso al tema.
6. **Alternativa por transferencia:**
   - Crear una orden eligiendo **«Pagar por transferencia (aprobación manual)»**, verificar que en `/checkout/orden` el monto aparece **una sola vez**, y que la orden sigue apareciendo en `/dueno` bajo **«Órdenes pendientes (transferencia)»** con botón **«Aprobar orden»**.

## Visibilidad del botón en producción

El botón «Pagar con Mercado Pago» se muestra al público solo si `MP_PUBLIC_CHECKOUT=true` en Vercel (se activa con las credenciales reales y el OK de Juan). Mientras tanto, para probar en producción con credenciales de prueba, abrí `https://aprende-facil.com.ar/checkout?mp=prueba` (deja la cookie `af_mp_prueba=1` por 24 h; `?mp=off` la borra). El webhook funciona igual en los dos casos.

## Opciones de pago en la pantalla de la orden

Al elegir **«Pagar con Mercado Pago»** en el checkout se crea la orden y su preferencia, y se abre `/checkout/orden`. Esa pantalla muestra los temas, el total, el botón principal **«Pagar con Mercado Pago»** y un código QR del mismo `init_point`. El QR se genera en el servidor con la librería `qrcode`, sin servicios externos. En pantallas de 768 px o más se ve al lado del botón; en el celular queda plegado en **«Pagar desde otro dispositivo (QR)»**, debajo del botón.

El enlace se guarda en `orders.mp_init_point` (migración `migrations/012_mercadopago_init_point.sql`) para reutilizar la preferencia al recargar. Las órdenes anteriores recuperan el enlace consultando su preferencia existente. Si falta el enlace, la pantalla permite reintentar sobre la misma orden. La acreditación sigue dependiendo exclusivamente de la confirmación de Mercado Pago; la pantalla consulta el estado cada pocos segundos durante hasta 30 minutos y al volver a la pestaña.
