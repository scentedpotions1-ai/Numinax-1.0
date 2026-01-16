# Implementación del Checkout - Guía Técnica

Esta guía explica la arquitectura y funcionamiento del sistema de checkout implementado en Numinax.

## 📐 Arquitectura

El sistema de checkout consta de varios componentes que trabajan juntos:

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Marketplace │ ───> │     Cart    │ ───> │  Checkout   │
└─────────────┘      └─────────────┘      └─────────────┘
                                                  │
                                                  ▼
                                          ┌─────────────┐
                                          │   Stripe    │
                                          │  Checkout   │
                                          └─────────────┘
                                                  │
                                                  ▼
                                          ┌─────────────┐
                                          │   Webhook   │
                                          └─────────────┘
                                                  │
                                                  ▼
                                          ┌─────────────┐
                                          │  Database   │
                                          │   (Order)   │
                                          └─────────────┘
```

## 🗄️ Base de Datos

### Tablas principales

#### 1. `marketplace_products`
Catálogo de productos disponibles para compra.

```sql
marketplace_products (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  product_type text NOT NULL,  -- 'guide', 'course', 'consultation', 'report', 'other'
  price numeric(10, 2) NOT NULL,
  currency text DEFAULT 'USD',
  stripe_price_id text,         -- Opcional: ID del precio en Stripe
  stripe_product_id text,        -- Opcional: ID del producto en Stripe
  features jsonb,
  rating numeric(2, 1),
  review_count integer,
  is_featured boolean,
  is_active boolean,
  sort_order integer
)
```

#### 2. `cart_items`
Carrito de compras de cada usuario.

```sql
cart_items (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  product_id uuid REFERENCES marketplace_products,
  quantity integer NOT NULL,
  UNIQUE(user_id, product_id)  -- Un producto por usuario
)
```

#### 3. `orders`
Órdenes completadas.

```sql
orders (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  order_number text UNIQUE,
  total_amount numeric(10, 2),
  currency text DEFAULT 'USD',
  status text,  -- 'pending', 'paid', 'failed', 'refunded', 'cancelled'
  stripe_payment_intent_id text,
  stripe_checkout_session_id text UNIQUE,
  stripe_customer_id text,
  items jsonb,              -- Snapshot de los items comprados
  billing_details jsonb,     -- Dirección de facturación
  paid_at timestamptz
)
```

#### 4. `purchases`
Relación entre usuarios y productos comprados.

```sql
purchases (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  order_id uuid REFERENCES orders,
  product_id uuid REFERENCES marketplace_products,
  amount_paid numeric(10, 2),
  access_granted_at timestamptz,
  access_expires_at timestamptz,
  is_active boolean
)
```

## 🔄 Flujo de Checkout

### 1. Usuario agrega productos al carrito

**Archivo:** `app/marketplace/page.tsx`

```typescript
const handleAddToCart = async (product: MarketplaceProduct) => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    router.push('/login')
    return
  }

  await supabase
    .from('cart_items')
    .insert({
      user_id: user.id,
      product_id: product.id,
      quantity: 1,
    })
}
```

### 2. Usuario ve su carrito

**Archivo:** `app/cart/page.tsx`

El carrito carga los items con información del producto:

```typescript
const { data, error } = await supabase
  .from('cart_items')
  .select(`
    id,
    product_id,
    quantity,
    marketplace_products!inner (
      id,
      name,
      description,
      price,
      product_type
    )
  `)
  .eq('user_id', user.id)
```

### 3. Usuario procede al checkout

**Archivo:** `app/checkout/page.tsx`

El usuario completa sus datos de facturación:
- Email
- Nombre completo
- Dirección
- Ciudad, Estado, ZIP
- País

### 4. Crear sesión de Stripe Checkout

**Archivo:** `app/api/checkout/create-session/route.ts`

El backend crea una sesión de Stripe Checkout:

```typescript
// 1. Obtener items del carrito
const { data: cartItems } = await supabase
  .from('cart_items')
  .select(`
    id,
    product_id,
    quantity,
    marketplace_products!inner (
      id,
      name,
      description,
      price,
      stripe_price_id
    )
  `)
  .eq('user_id', user.id)

// 2. Transformar para Stripe
const lineItems = cartItems.map((item) => {
  const product = item.marketplace_products
  
  if (product.stripe_price_id) {
    // Usar precio predefinido en Stripe
    return {
      price: product.stripe_price_id,
      quantity: item.quantity,
    }
  } else {
    // Crear precio on-the-fly
    return {
      price_data: {
        currency: 'usd',
        product_data: {
          name: product.name,
          description: product.description,
        },
        unit_amount: Math.round(product.price * 100), // A centavos
      },
      quantity: item.quantity,
    }
  }
})

// 3. Crear sesión
const session = await stripe.checkout.sessions.create({
  customer_email: user.email,
  line_items: lineItems,
  mode: 'payment',
  success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
  metadata: {
    user_id: user.id,
  },
  billing_address_collection: 'required',
  customer_details: {
    name: billingAddress.fullName,
    email: billingAddress.email,
    address: {
      line1: billingAddress.address,
      city: billingAddress.city,
      state: billingAddress.state,
      postal_code: billingAddress.zipCode,
      country: billingAddress.country === 'United States' ? 'US' : billingAddress.country,
    },
  },
})

// 4. Redirigir al usuario
return { url: session.url }
```

### 5. Usuario completa el pago en Stripe

El usuario es redirigido a Stripe Checkout donde:
- Ingresa información de tarjeta
- Stripe procesa el pago
- Stripe redirige de vuelta a tu app

### 6. Webhook procesa el pago exitoso

**Archivo:** `app/api/webhooks/stripe/route.ts`

Cuando el pago se completa, Stripe envía un webhook:

```typescript
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.user_id
  
  // 1. Obtener items del carrito del usuario
  const { data: cartItems } = await supabase
    .from('cart_items')
    .select(`
      id,
      product_id,
      quantity,
      marketplace_products!inner (
        id,
        name,
        description,
        price,
        product_type
      )
    `)
    .eq('user_id', userId)

  // 2. Crear orden
  const orderNumber = `ORD-${Date.now()}`
  
  const { data: order } = await supabase
    .from('orders')
    .insert({
      user_id: userId,
      order_number: orderNumber,
      total_amount: session.amount_total / 100,
      currency: session.currency,
      status: 'paid',
      stripe_payment_intent_id: session.payment_intent,
      stripe_checkout_session_id: session.id,
      stripe_customer_id: session.customer,
      billing_details: {
        name: session.customer_details?.name,
        email: session.customer_details?.email,
        address: session.customer_details?.address,
      },
      items: orderItems,  // Snapshot de los items
      paid_at: new Date().toISOString(),
    })
    .select()
    .single()

  // 3. Crear registros de compra
  const purchases = orderItems.map((item) => ({
    user_id: userId,
    order_id: order.id,
    product_id: item.product_id,
    amount_paid: item.price * item.quantity,
  }))

  await supabase
    .from('purchases')
    .insert(purchases)

  // 4. Limpiar carrito
  await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)
}
```

### 7. Usuario ve confirmación

**Archivo:** `app/checkout/success/page.tsx`

El usuario es redirigido a la página de éxito donde puede ver:
- Número de orden
- Items comprados
- Total pagado
- Detalles de facturación

## 🔐 Seguridad

### Row Level Security (RLS)

Todas las tablas tienen políticas RLS:

```sql
-- cart_items: Usuarios solo ven su propio carrito
CREATE POLICY "cart_items_select_own"
ON cart_items FOR SELECT
USING (user_id = auth.uid());

-- orders: Usuarios solo ven sus propias órdenes
CREATE POLICY "orders_select_own_or_admin"
ON orders FOR SELECT
USING (
  user_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM profile_roles
    WHERE profile_id = auth.uid()
    AND role IN ('admin', 'practitioner')
  )
);
```

### Verificación de Webhooks

Los webhooks de Stripe se verifican usando el signing secret:

```typescript
const signature = headers.get('stripe-signature')

const event = stripe.webhooks.constructEvent(
  body,
  signature,
  webhookSecret
)
```

Esto asegura que solo Stripe puede disparar los webhooks.

## 🎨 Frontend

### Componentes principales

1. **MarketplacePage** (`app/marketplace/page.tsx`)
   - Lista productos
   - Botón "Add to Cart"

2. **CartPage** (`app/cart/page.tsx`)
   - Lista items en carrito
   - Actualizar cantidades
   - Eliminar items
   - Botón "Proceed to Checkout"

3. **CheckoutPage** (`app/checkout/page.tsx`)
   - Formulario de dirección de facturación
   - Resumen de orden
   - Botón "Place Order"

4. **CheckoutSuccessPage** (`app/checkout/success/page.tsx`)
   - Confirmación de pago
   - Detalles de orden
   - Botones de navegación

## 🔄 Estados de Orden

```typescript
type OrderStatus = 
  | 'pending'    // Orden creada pero no pagada
  | 'paid'       // Pago completado exitosamente
  | 'failed'     // Pago fallido
  | 'refunded'   // Orden reembolsada
  | 'cancelled'  // Orden cancelada
```

## 📊 Funciones útiles

### Obtener total del carrito

```typescript
const { data } = await supabase.rpc('get_cart_total', {
  p_user_id: userId
})
```

### Verificar si usuario compró un producto

```typescript
const { data } = await supabase.rpc('has_purchased_product', {
  p_user_id: userId,
  p_product_id: productId
})
```

## 🧪 Testing

### 1. Agregar productos de prueba

```sql
INSERT INTO marketplace_products (name, description, product_type, price, is_active)
VALUES 
  ('Test Product 1', 'Description 1', 'guide', 9.99, true),
  ('Test Product 2', 'Description 2', 'course', 49.99, true);
```

### 2. Usar tarjetas de prueba de Stripe

- Éxito: `4242 4242 4242 4242`
- Fallo: `4000 0000 0000 9995`

### 3. Verificar webhook

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### 4. Probar flujo completo

```bash
# 1. Agregar al carrito
curl -X POST http://localhost:3000/api/cart/add \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"product_id": "PRODUCT_ID", "quantity": 1}'

# 2. Ver carrito
curl http://localhost:3000/api/cart \
  -H "Authorization: Bearer YOUR_TOKEN"

# 3. Crear sesión de checkout
curl -X POST http://localhost:3000/api/checkout/create-session \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"billingAddress": {...}}'
```

## 📝 Notas importantes

### Precios en Stripe

Stripe trabaja con centavos, por lo que:
- $10.00 = 1000 centavos
- Siempre multiplica por 100: `price * 100`
- Al recibir de Stripe, divide por 100: `amount / 100`

### Metadata

El `metadata.user_id` es crucial:
- Permite identificar al usuario en el webhook
- Sin esto, no se puede crear la orden

### Productos dinámicos vs predefinidos

**Dinámicos (actual):**
```typescript
price_data: {
  currency: 'usd',
  product_data: {
    name: product.name,
    description: product.description,
  },
  unit_amount: Math.round(product.price * 100),
}
```

**Predefinidos:**
```typescript
price: product.stripe_price_id,
```

### NEXT_PUBLIC_APP_URL

Esta variable es importante para:
- URLs de success/cancel en Stripe
- Debe ser:
  - `http://localhost:3000` en desarrollo
  - `https://tu-dominio.com` en producción

## 🚀 Optimizaciones futuras

1. **Cache de productos:**
   - Implementar Redis para cachear productos
   - Reducir queries a Supabase

2. **Carritos abandonados:**
   - Email de recordatorio si no completan compra
   - Stripe Checkout Session expira en 24 horas

3. **Descuentos y cupones:**
   - Stripe soporta cupones
   - Se pueden agregar en `create-session`

4. **Impuestos:**
   - Stripe Tax puede calcular impuestos automáticamente
   - Agregar `automatic_tax: { enabled: true }`

5. **Multiple currency:**
   - Detectar país del usuario
   - Ofrecer precios en su moneda local

## 🐛 Debugging

### Logs útiles

```typescript
// En create-session
console.log('Cart items:', cartItems)
console.log('Line items:', lineItems)
console.log('Session created:', session.id)

// En webhook
console.log('Webhook event:', event.type)
console.log('Session:', session)
console.log('Order created:', order)
```

### Verificar en Stripe Dashboard

1. **Pagos:** Ver todos los pagos procesados
2. **Clientes:** Ver clientes creados
3. **Webhooks:** Ver eventos enviados y respuestas
4. **Logs:** Ver toda la actividad de la API

### Errores comunes

**"Cart is empty"**
- El usuario no tiene items en el carrito
- Verificar que `cart_items` tiene registros

**"Webhook signature verification failed"**
- El `STRIPE_WEBHOOK_SECRET` es incorrecto
- Verificar que coincida con el dashboard

**"Order not created"**
- El webhook no se disparó correctamente
- Verificar que Stripe CLI está corriendo (desarrollo)
- Verificar que el webhook está configurado (producción)

---

¿Tienes preguntas? Consulta la [documentación de Stripe](https://stripe.com/docs) o abre un issue en el repo.
