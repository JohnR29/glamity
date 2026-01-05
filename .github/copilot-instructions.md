# 💅 Glamity - Instrucciones de Desarrollo para GitHub Copilot

## 🎯 Visión del Producto
Glamity es "El Instagram de las Nail Artists" - una PWA social-first que combina descubrimiento visual de talento local con reservas instantáneas y abonos obligatorios. **No somos otra app de reservas**, somos una comunidad visual con monetización integrada.

---

## 🏗️ Arquitectura y Stack

### Framework y Versiones
- **Next.js 15** con App Router (Server Components por defecto)
- **React 19** con hooks modernos
- **TypeScript estricto** - NUNCA usar `any`, preferir `unknown` o tipos específicos
- **Tailwind CSS** para estilos (NO usar CSS modules ni styled-components)

### Backend y Servicios
- **Supabase**: Base de datos, autenticación, storage, realtime
- **Mercado Pago Chile**: Única pasarela de pago permitida
- **Vercel**: Deploy automático desde main branch

### Gestión de Estado
- **Server State**: TanStack Query (React Query) para cacheo inteligente
- **Client State**: React Context SOLO cuando sea absolutamente necesario
- **Forms**: Formularios nativos + FormData (evitar librerías pesadas como react-hook-form a menos que el caso lo justifique)

---

## 📁 Convenciones de Carpetas y Archivos

### Estructura de Componentes
```
src/components/
  ├── auth/          # Autenticación y sesión
  ├── booking/       # Sistema de reservas y pagos
  ├── feed/          # Feed social (posts, likes, comentarios)
  ├── layout/        # Bottom nav, headers, shells
  ├── profile/       # Componentes de perfil profesional/cliente
  ├── dashboard/     # Herramientas para profesionales
  └── ui/            # Componentes base reutilizables (Shadcn/UI)
```

### Nomenclatura de Archivos
- **Componentes**: `PascalCase.tsx` (ejemplo: `BookingSheet.tsx`)
- **Server Actions**: `actions.ts` dentro de la carpeta de app route
- **Utilities**: `camelCase.ts` (ejemplo: `availability.ts`)
- **Hooks custom**: `use[Nombre].ts` (ejemplo: `useBooking.ts`)

### Reglas de Componentes
1. **Client Components** (`'use client'`) SOLO cuando:
   - Uses hooks (`useState`, `useEffect`)
   - Manejes eventos (`onClick`, `onChange`)
   - Uses Context (`useToast`, `useAuth`)
   
2. **Server Components** (por defecto) para:
   - Fetch de datos
   - Composición de layouts
   - SEO metadata

3. **Server Actions** para mutaciones (crear, actualizar, eliminar)

---

## 🎨 Sistema de Diseño y UI/UX

### Paleta de Colores (definida en globals.css)
```css
--primary: #E11D48      /* Rosa Glam - CTAs, estados activos */
--gold: #D4AF37         /* Acentos premium, badges verificados */
--background: #FAFAFA   /* Fondo general */
--card: #FFFFFF         /* Superficies elevadas */
--foreground: #0F172A   /* Texto principal */
--muted: #64748B        /* Texto secundario */
```

**NUNCA uses colores hardcodeados** - siempre clases de Tailwind o CSS variables.

### Tipografía
- **Cuerpo y UI**: Font `Outfit` (variable en layout.tsx)
- **Títulos destacados**: Font `Playfair Display` con `font-serif`
- **Jerarquía de tamaños**:
  - H1: `text-3xl md:text-4xl font-bold`
  - H2: `text-2xl md:text-3xl font-semibold`
  - H3: `text-xl font-semibold`
  - Body: `text-sm md:text-base`
  - Caption: `text-xs uppercase tracking-wide`

### Componentes Base (Shadcn/UI)
Todos los componentes UI base están en `src/components/ui/`:
- Usar SIEMPRE estos en lugar de crear custom
- Customizar vía `className` con Tailwind, NO modificar el código base
- Si necesitas variantes, usa `cn()` de `@/lib/utils`

### Animaciones y Transiciones
**TODAS las interacciones deben tener feedback visual:**
```tsx
// Botones
className="transition-all duration-300 hover:scale-105 active:scale-95"

// Cards
className="transition-transform duration-500 hover:scale-[1.02]"

// Apariciones
className="animate-in fade-in-50 duration-300"

// Sheets/Modals
className="animate-in slide-in-from-bottom duration-500"
```

**Timing estándar:**
- Hover: 300ms
- Click/Active: 150ms
- Modal entrada: 500ms
- Modal salida: 300ms

### Imágenes
- **Aspect ratios**:
  - Posts feed: `aspect-[4/5]` (Instagram-style)
  - Avatares: `aspect-square` con `rounded-full`
  - Portfolio grid: `aspect-square`
- **Optimización**: SIEMPRE usar Next.js `<Image>` con `loading="lazy"`
- **Placeholders**: Skeleton components durante carga

### Mobile-First
- **Diseñar primero para 375px** (iPhone SE)
- Breakpoints Tailwind estándar:
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
- **Bottom Navigation** es obligatoria en móvil
- **Touch targets** mínimos: 44x44px

---

## 🔐 Autenticación y Seguridad

### Manejo de Sesión
```typescript
// En Server Components
const supabase = await createClient(); // desde @/lib/supabase/server
const { data: { user } } = await supabase.auth.getUser();

// En Client Components
const supabase = createClient(); // desde @/lib/supabase/client
const { data: { user } } = await supabase.auth.getUser();
```

### Protección de Rutas
- **Middleware**: Usa `src/middleware.ts` para protección global
- **Nunca expongas** claves privadas (`MP_ACCESS_TOKEN`) en client
- **Row Level Security**: Todas las tablas deben tener RLS habilitado

### Validación de Roles
```typescript
if (profile?.role !== 'professional') {
  redirect('/dashboard?upgrade=true');
}
```

---

## 💰 Lógica de Negocio Crítica

### Sistema de Comisiones
```typescript
const GLAMITY_COMMISSION = 1000; // CLP - NUNCA cambiar sin aprobación
const calculateProfessionalPayout = (depositAmount: number) => {
  return depositAmount - GLAMITY_COMMISSION;
};
```

### Flujo de Abonos (CRÍTICO)
1. **Cliente selecciona servicio** → Ve precio total + abono requerido
2. **Cliente reserva** → Paga abono vía Mercado Pago
3. **Webhook confirma pago** → Booking pasa de "pending" a "confirmed"
4. **Profesional recibe** → Abono menos $1.000 CLP en su cuenta MP
5. **Cliente paga resto** → En persona al completar servicio

**NUNCA permitir reservas sin abono confirmado.**

### Estados de Booking
```typescript
type BookingStatus = 
  | 'pending'    // Creado pero pago no confirmado
  | 'confirmed'  // Pago confirmado por webhook
  | 'completed'  // Servicio realizado
  | 'cancelled'  // Cancelado por cualquiera
  | 'no_show';   // Cliente no asistió
```

### Política de Cancelación
- **Profesional puede cancelar**: En cualquier momento (reembolso automático)
- **Cliente puede cancelar**: Hasta 24h antes (reembolso menos comisión Glamity)
- **No-shows**: Abono NO reembolsable, profesional se queda con 100%

---

## 📊 Manejo de Datos (Supabase)

### Queries Eficientes
**SIEMPRE usa select específico, NUNCA `select('*')` en producción:**
```typescript
// ❌ MAL
const { data } = await supabase.from('posts').select('*');

// ✅ BIEN
const { data } = await supabase.from('posts').select(`
  id,
  image_url,
  description,
  created_at,
  profile:user_id (
    full_name,
    username,
    avatar_url
  ),
  likes:interactions!inner(count)
`);
```

### Paginación
**NUNCA cargues más de 20 items sin paginación:**
```typescript
const { data } = await supabase
  .from('posts')
  .select('...')
  .range(page * 20, (page + 1) * 20 - 1)
  .order('created_at', { ascending: false });
```

### Realtime (para notificaciones futuras)
```typescript
const channel = supabase
  .channel('bookings')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'bookings',
    filter: `professional_id=eq.${userId}`
  }, handleNewBooking)
  .subscribe();
```

---

## 💳 Integración Mercado Pago

### Creación de Preferencias
```typescript
import { createPreference } from '@/lib/mercadopago/preference';

const preference = await createPreference(
  bookingId,
  `Abono - ${serviceName}`,
  depositAmount
);

// Redirigir a checkout
window.location.href = preference.init_point;
```

### Webhook (CRÍTICO - Pendiente de implementar)
**Ubicación**: `src/app/api/webhooks/mercadopago/route.ts`

**Flujo obligatorio:**
1. Validar firma de Mercado Pago (seguridad)
2. Consultar estado del pago a la API de MP
3. Si `status === 'approved'`:
   - Actualizar booking a "confirmed"
   - Guardar `payment_id`
   - Enviar notificación a profesional (futuro)

---

## 🎭 UX Patterns Específicos

### Feedback de Usuario
**NUNCA uses `alert()` - SIEMPRE usa el sistema de toasts:**
```typescript
import { useToast } from '@/components/ui/ToastContext';

const { showToast } = useToast();

// Éxito
showToast('Cita reservada exitosamente 🎉', 'success');

// Error
showToast('No se pudo procesar el pago', 'error');

// Info
showToast('Inicia sesión para continuar ✨', 'info');
```

### Loading States
**Cada acción debe tener estado de carga:**
```typescript
const [isLoading, setIsLoading] = useState(false);

const handleSubmit = async () => {
  setIsLoading(true);
  try {
    await performAction();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    setIsLoading(false);
  }
};

// En el botón
<button disabled={isLoading}>
  {isLoading ? (
    <>
      <Loader2 className="animate-spin mr-2" />
      Procesando...
    </>
  ) : (
    'Confirmar'
  )}
</button>
```

### Skeleton Screens
**Usa skeletons en lugar de spinners para listas:**
```typescript
{loading ? (
  <FeedSkeleton count={3} />
) : (
  posts.map(post => <FeedCard key={post.id} post={post} />)
)}
```

---

## 🚨 Reglas de Calidad Obligatorias

### TypeScript
1. **NUNCA usar `any`** - usa `unknown` y type guards
2. **Interfaces para objetos complejos**, types para uniones
3. **Props siempre tipadas** con interface o type
4. **Evita type assertions** (`as`) a menos que sea absolutamente necesario

### Error Handling
```typescript
// ❌ MAL
try {
  await action();
} catch (error) {
  console.error(error);
}

// ✅ BIEN
try {
  await action();
} catch (error) {
  const message = error instanceof Error 
    ? error.message 
    : 'Error desconocido';
  showToast(message, 'error');
  // Opcionalmente: reportar a Sentry
}
```

### Accesibilidad (A11y)
- **Todos los botones** deben tener `aria-label` si no tienen texto visible
- **Imágenes** deben tener `alt` descriptivo
- **Formularios** deben tener `<label>` asociados
- **Contraste** mínimo WCAG AA (4.5:1 para texto normal)

### Performance
- **Lazy load** imágenes y componentes pesados
- **Memoización**: `useMemo` para cálculos costosos, `useCallback` para funciones en props
- **Code splitting**: Dynamic imports para rutas no-críticas
- **Evita re-renders**: Usa React.memo() en componentes de lista

---

## 🧪 Testing (Futuro - Fase 2)

### Prioridades de Testing
1. **Flujo de pago** (checkout → webhook → confirmación)
2. **Autenticación** (login, logout, registro)
3. **Creación de booking** (fecha, hora, servicio)
4. **Feed social** (likes, comentarios)

### Herramientas
- **E2E**: Playwright
- **Unit**: Vitest
- **Visual Regression**: Percy o Chromatic

---

## 📱 PWA Requirements

### Manifest (public/manifest.json)
```json
{
  "name": "Glamity",
  "short_name": "Glamity",
  "theme_color": "#E11D48",
  "background_color": "#FAFAFA",
  "display": "standalone",
  "start_url": "/"
}
```

### Service Worker (Fase 2)
- Cache de assets estáticos
- Offline fallback para páginas clave
- Background sync para acciones pendientes

---

## 🚀 Deploy y CI/CD

### Variables de Entorno (.env.local)
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY= # Solo server-side

# Mercado Pago
MP_ACCESS_TOKEN= # Solo server-side
NEXT_PUBLIC_MP_PUBLIC_KEY=

# App
NEXT_PUBLIC_APP_URL=https://glamity.cl
```

### Checklist Pre-Deploy
- [ ] TypeScript compila sin errores (`npm run build`)
- [ ] ESLint pasa sin warnings críticos
- [ ] Variables de entorno configuradas en Vercel
- [ ] RLS policies activadas en Supabase
- [ ] Webhook URL configurada en Mercado Pago

---

## 🎯 Prioridades de Desarrollo (Roadmap)

### ✅ Fase 1: MVP Viable (Completado ~85%)
- [x] Autenticación y perfiles
- [x] Feed social con likes/comentarios
- [x] Sistema de servicios
- [x] Booking engine (frontend)
- [x] Integración Mercado Pago (checkout)
- [ ] **Webhook de confirmación de pago** ← CRÍTICO
- [ ] Hydratación de likes en comentarios
- [ ] Reemplazar alerts con toasts

### 🔄 Fase 2: Optimización (Siguiente)
- [ ] Notificaciones realtime
- [ ] Compresión de imágenes
- [ ] Paginación en feed
- [ ] Testing E2E crítico
- [ ] Service Worker básico

### 🚀 Fase 3: Growth (Post-lanzamiento)
- [ ] Sistema de chat
- [ ] Analytics integrado
- [ ] Programa de referidos
- [ ] Dark mode
- [ ] Compartir en RRSS mejorado

---

## 💡 Filosofía de Código

1. **Simplicidad > Abstracción prematura**: No crear patrones complejos hasta que sean necesarios
2. **Mobile-first siempre**: Si no funciona en móvil, no sirve
3. **Performance importa**: Cada KB cuenta en conexiones 3G
4. **UX > Funcionalidades**: Mejor 5 features pulidas que 20 a medias
5. **Comunidad primero**: Cada decisión debe fomentar la interacción social

---

## 📚 Recursos de Referencia

- [Next.js 15 Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Mercado Pago API](https://www.mercadopago.cl/developers/es/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Shadcn/UI](https://ui.shadcn.com/)

---

**Última actualización**: Enero 5, 2026
**Versión**: 1.0.0
