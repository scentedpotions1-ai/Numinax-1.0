# 🛒 Sistema de Checkout de Numinax

Sistema completo de marketplace y checkout integrado con Stripe y Supabase.

## 📋 Contenido

- [Vista General](#-vista-general)
- [Características](#-características)
- [Instalación Rápida](#-instalación-rápida)
- [Arquitectura](#-arquitectura)
- [Documentación](#-documentación)
- [FAQ](#-faq)

---

## 🎯 Vista General

Este sistema permite a los usuarios:
1. **Explorar productos** en el marketplace
2. **Agregar al carrito** los productos que deseen
3. **Completar el checkout** con dirección de facturación
4. **Pagar de forma segura** usando Stripe
5. **Recibir confirmación** y acceso a sus compras

### ¿Qué está implementado?

✅ **Base de datos completa:**
- Tabla de productos (`marketplace_products`)
- Carrito de compras (`cart_items`)
- Órdenes completadas (`orders`)
- Compras individuales (`purchases`)

✅ **Frontend completo:**
- Página de marketplace con listado de productos
- Página de carrito con gestión de cantidades
- Página de checkout con formulario de facturación
- Página de éxito con confirmación de orden

✅ **Backend completo:**
- API para crear sesiones de Stripe Checkout
- Webhook para procesar pagos completados
- Row Level Security (RLS) en todas las tablas

✅ **Integración con Stripe:**
- Checkout Sessions para pagos seguros
- Webhooks para sincronización automática
- Soporte para productos dinámicos o predefinidos

---

## ✨ Características

### Para Usuarios

- 🛍️ **Marketplace intuitivo** con productos organizados por categoría
- 🛒 **Carrito persistente** que guarda items entre sesiones
- 💳 **Checkout seguro** con Stripe (líder mundial en pagos)
- 📧 **Confirmación automática** vía email desde Stripe
- 📱 **Responsive** - funciona en móvil, tablet y desktop

### Para Administradores

- 📊 **Dashboard de Stripe** para ver todas las ventas
- 🔔 **Notificaciones automáticas** de nuevas ventas
- 💰 **Reportes financieros** detallados
- 🔄 **Sincronización automática** con la base de datos
- 🛡️ **Seguridad robusta** con RLS y verificación de webhooks

### Técnicas

- ⚡ **Next.js 16** con App Router
- 🔐 **Supabase Auth** para autenticación
- 💳 **Stripe Checkout** para pagos
- 🗄️ **PostgreSQL** con RLS
- 🎨 **Tailwind CSS** para estilos
- 📱 **TypeScript** para type safety

---

## 🚀 Instalación Rápida

### 1. Clonar y instalar dependencias

```bash
cd numinax-nextjs
npm install
```

### 2. Configurar variables de entorno

El archivo `.env` ya está creado. Solo necesitas llenar las variables:

```bash
# Supabase (obtener de https://app.supabase.com)
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key

# Stripe (obtener de https://dashboard.stripe.com/test/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxx
STRIPE_SECRET_KEY=sk_test_xxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Ejecutar migraciones de base de datos

En tu proyecto de Supabase, ejecuta estos archivos SQL en orden:

```bash
# 1. Crear tablas del marketplace y checkout
supabase/migrations/20260114_marketplace_and_checkout.sql

# 2. (Opcional) Insertar productos de ejemplo
supabase/migrations/20260114_sample_products.sql
```

### 4. Configurar webhook de Stripe

**Para desarrollo:**

```bash
# Instalar Stripe CLI
scoop install stripe  # Windows
brew install stripe/stripe-cli/stripe  # Mac

# Iniciar forwarding
stripe login
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copia el webhook secret que aparece y agrégalo al `.env`.

**Para producción:**

Ver [STRIPE_SETUP.md](./docs/STRIPE_SETUP.md) para instrucciones detalladas.

### 5. Iniciar la aplicación

```bash
npm run dev
```

La app estará disponible en `http://localhost:3000`.

### 6. Probar el checkout

1. Ve a `/marketplace`
2. Agrega productos al carrito
3. Ve a `/cart`
4. Click en "Proceed to Checkout"
5. Completa el formulario
6. Usa la tarjeta de prueba: `4242 4242 4242 4242`
7. Completa el pago
8. Verás la confirmación en `/checkout/success`

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                   │
├─────────────────────────────────────────────────────────┤
│  /marketplace  →  /cart  →  /checkout  →  /success     │
└───────────────┬─────────────────────────────┬───────────┘
                │                             │
                ▼                             ▼
    ┌──────────────────┐         ┌──────────────────┐
    │   Supabase DB    │         │  Stripe API      │
    ├──────────────────┤         ├──────────────────┤
    │ • Products       │         │ • Checkout       │
    │ • Cart Items     │         │ • Payments       │
    │ • Orders         │         │ • Customers      │
    │ • Purchases      │         └────────┬─────────┘
    └──────────────────┘                  │
                                          ▼
                              ┌──────────────────┐
                              │ Webhook Handler  │
                              │  /api/webhooks   │
                              └──────────────────┘
```

### Flujo de datos

1. **Usuario navega el marketplace** → Query a `marketplace_products`
2. **Usuario agrega al carrito** → Insert en `cart_items`
3. **Usuario va al checkout** → Query a `cart_items` con JOIN
4. **Usuario completa formulario** → POST a `/api/checkout/create-session`
5. **Backend crea sesión** → Stripe API crea Checkout Session
6. **Usuario redirigido a Stripe** → Stripe hosted checkout page
7. **Usuario paga** → Stripe procesa el pago
8. **Stripe envía webhook** → POST a `/api/webhooks/stripe`
9. **Webhook crea orden** → Insert en `orders` y `purchases`
10. **Usuario redirigido** → `/checkout/success` con confirmación

---

## 📚 Documentación

### Guías principales

- **[STRIPE_SETUP.md](./docs/STRIPE_SETUP.md)** - Configuración completa de Stripe paso a paso
- **[CHECKOUT_IMPLEMENTATION.md](./docs/CHECKOUT_IMPLEMENTATION.md)** - Arquitectura técnica y código

### Archivos clave

```
numinax-nextjs/
├── app/
│   ├── marketplace/page.tsx        # Listado de productos
│   ├── cart/page.tsx               # Carrito de compras
│   ├── checkout/page.tsx           # Formulario de checkout
│   ├── checkout/success/page.tsx   # Confirmación de pago
│   └── api/
│       ├── checkout/
│       │   └── create-session/route.ts  # Crear sesión de Stripe
│       └── webhooks/
│           └── stripe/route.ts     # Procesar pagos completados
├── supabase/
│   └── migrations/
│       ├── 20260114_marketplace_and_checkout.sql  # Schema
│       └── 20260114_sample_products.sql           # Datos de ejemplo
├── lib/
│   ├── stripe.ts                   # Cliente de Stripe
│   └── supabase/                   # Clientes de Supabase
└── .env                            # Variables de entorno
```

---

## 🔐 Seguridad

### Row Level Security (RLS)

Todas las tablas tienen políticas RLS:

- **cart_items:** Usuarios solo ven su propio carrito
- **orders:** Usuarios solo ven sus propias órdenes
- **purchases:** Usuarios solo ven sus propias compras
- **marketplace_products:** Todos pueden ver productos activos

### Verificación de Webhooks

Los webhooks de Stripe se verifican criptográficamente usando el signing secret para asegurar que solo Stripe puede disparar eventos.

### Variables de entorno

Las keys secretas nunca se exponen al cliente:
- ✅ `NEXT_PUBLIC_*` → Seguro en el cliente
- ❌ `STRIPE_SECRET_KEY` → Solo en servidor
- ❌ `STRIPE_WEBHOOK_SECRET` → Solo en servidor

---

## ❓ FAQ

### ¿Necesito una cuenta de Stripe?

Sí, pero es gratis crear una cuenta. Puedes empezar en modo test sin necesidad de activar pagos reales.

### ¿Cuánto cobra Stripe?

Stripe cobra 2.9% + $0.30 por transacción exitosa en USA. No hay costos mensuales ni setup fees.

### ¿Puedo usar mi propio procesador de pagos?

Sí, pero necesitarás adaptar el código. El sistema está diseñado para Stripe pero puedes reemplazarlo con PayPal, Square, etc.

### ¿Los datos de tarjeta pasan por mi servidor?

No. Los datos de tarjeta van directamente a Stripe. Tu servidor nunca ve información sensible de tarjetas.

### ¿Qué pasa si el webhook falla?

Stripe reintenta el webhook automáticamente. También puedes reenviar eventos manualmente desde el dashboard.

### ¿Puedo ofrecer suscripciones?

Sí, ya hay código para suscripciones en `app/api/checkout/subscription/route.ts`. Solo necesitas activarlo.

### ¿Soporta múltiples monedas?

El código actual usa USD, pero Stripe soporta 135+ monedas. Solo necesitas cambiar el parámetro `currency`.

### ¿Cómo agrego cupones de descuento?

Stripe soporta cupones. Puedes crearlos en el dashboard y agregarlos en la sesión de checkout.

### ¿Puedo personalizar el checkout de Stripe?

Stripe Checkout es hosted por Stripe. Para checkout completamente custom, necesitas usar Stripe Elements.

### ¿Los impuestos se calculan automáticamente?

Puedes activar Stripe Tax que calcula impuestos automáticamente según la ubicación. Agrega `automatic_tax: { enabled: true }`.

---

## 🆘 Soporte

### Problemas comunes

**"Cart is empty"**
- Asegúrate de tener productos en tu carrito
- Verifica que el usuario está autenticado

**"Payment system not configured"**
- Verifica que las variables de entorno de Stripe estén configuradas
- Revisa que los keys sean los correctos

**"Webhook signature verification failed"**
- El `STRIPE_WEBHOOK_SECRET` es incorrecto
- Copia el secret correcto del Stripe CLI o dashboard

**"Order not created"**
- El webhook no se ejecutó correctamente
- Verifica que Stripe CLI está corriendo (desarrollo)
- Verifica que el webhook está configurado (producción)

### Recursos

- [Documentación de Stripe](https://stripe.com/docs)
- [Documentación de Supabase](https://supabase.com/docs)
- [Guía de Stripe Checkout](https://stripe.com/docs/payments/checkout)
- [Guía de Webhooks](https://stripe.com/docs/webhooks)

---

## 🎉 ¡Listo!

Tu sistema de checkout está completamente implementado y listo para usar. Solo necesitas:

1. ✅ Configurar las variables de entorno
2. ✅ Ejecutar las migraciones
3. ✅ Configurar el webhook de Stripe
4. ✅ Agregar tus productos
5. ✅ ¡Empezar a vender!

Para más detalles, consulta la documentación completa en la carpeta `docs/`.

**¡Buenas ventas! 💰**
