# 💅 Glamity: Marketplace & Community for Beauty Services

**Glamity** es una PWA (Progressive Web App) mobile-first diseñada para profesionalizar y socializar la industria de la belleza (Uñas y Pestañas) en Chile. Combina el poder de una red social visual con una herramienta robusta de gestión de citas y abonos.

## 🌟 Visión del Proyecto
Transformar el descubrimiento de servicios de belleza en una experiencia social, eliminando la fricción del agendamiento manual y protegiendo los ingresos de las profesionales frente a inasistencias.

## 🛠️ Stack Tecnológico
- **Framework:** [Next.js 15](https://nextjs.org/) (App Router).
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/) + [Shadcn/ui](https://ui.shadcn.com/).
- **Backend as a Service:** [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage, Edge Functions).
- **Pagos:** [Mercado Pago Chile](https://www.mercadopago.cl/) (Checkout Pro).
- **Estado Global:** React Context / TanStack Query.
- **Despliegue:** [Vercel](https://vercel.com/).

## 🚀 Funcionalidades Principales (MVP)

### 👩‍🎨 Para la Profesional (Dashboard & Landing)
- **Perfil de Alto Impacto:** Landing page personalizada con portafolio visual, lista de servicios y precios.
- **Gestión de Agenda:** Calendario dinámico con bloqueo de horas y configuración de jornadas.
- **Control de Abonos:** Panel para visualizar pagos de $1.000 CLP (comisión Glamity) y gestión de saldos a favor.
- **Social Management:** Capacidad de subir fotos, moderar comentarios en sus posts y compartir su perfil en redes externas.

### 👩‍💻 Para la Clienta (Exploración & Reserva)
- **Feed Social Georeferenciado:** Muro de inspiración con likes, comentarios y opción de guardar trabajos favoritos.
- **Booking Engine:** Flujo de reserva en 3 pasos (Servicio -> Fecha -> Pago de Abono).
- **Sistema de Reputación:** Reseñas verificadas post-servicio (no eliminables por la profesional para garantizar transparencia).
- **PWA Experience:** Instalación en pantalla de inicio, acceso rápido y notificaciones.

## 💸 Modelo de Negocio
- **Comisión de Gestión:** $1.000 CLP fijos por cada reserva exitosa realizada a través de la plataforma.
- **Política de Abonos:** En caso de cancelación permitida, la profesional gestiona la devolución, quedando la comisión de la plataforma como saldo a favor de la profesional para futuras transacciones.

## 📂 Estructura de Datos (Supabase Schema)
| Tabla | Descripción |
| :--- | :--- |
| `profiles` | Datos de usuario, bio, ubicación y rol (profesional/clienta). |
| `services` | Catálogo de servicios (nombre, duración, precio, abono). |
| `posts` | Fotos de trabajos realizados con metadata social. |
| `interactions` | Registro de likes y comentarios en los posts. |
| `appointments` | Citas agendadas, estados de pago y vinculación con la pasarela. |
| `reviews` | Puntuaciones y comentarios sobre la calidad del servicio. |

## 🛠️ Instalación y Configuración
1. Clonar el repositorio: `git clone https://github.com/tu-usuario/glamity.git`
2. Instalar dependencias: `npm install`
3. Configurar variables de entorno `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `MP_ACCESS_TOKEN` (Clave privada de Mercado Pago)
   - `NEXT_PUBLIC_MP_PUBLIC_KEY` (Clave pública para el Brick de pago)
4. Ejecutar en desarrollo: `npm run dev`

## 🎨 Diseño y Experiencia de Usuario (UI/UX)

### Concepto Visual: "Editorial & Trust"
Glamity utiliza una estética limpia que combina la sofisticación de una revista de moda con la robustez de una herramienta de gestión.

### Sistema de Diseño (Frontend Specs)
- **Tipografía:**
  - *Cuerpo & UI:* `Geist Sans` o `Inter` (para máxima legibilidad en dispositivos móviles).
  - *Títulos:* `Geist Mono` o una Serif elegante para dar un toque "premium" en perfiles de profesionales.
- **Paleta de Colores:**
  - **Primario:** `Rosa Glam (#E11D48)` - Usado para acciones principales (CTA) y estados activos.
  - **Fondo:** `Neutral Light (#FAFAFA)` - Para evitar la fatiga visual.
  - **Superficies:** `Card White (#FFFFFF)` con bordes sutiles `border-slate-200`.
  - **Acentos:** `Gold (#D4AF37)` para insignias de profesionales verificadas.
- **Componentes Core (Shadcn/UI):**
  - **Bottom Sheets:** Para agendamiento y filtros en móvil (UX nativa).
  - **Data Tables:** Con filtros de estado para que la profesional gestione sus pagos.
  - **Cards de Feed:** Aspect ratio 4:5 (optimizado para fotos de uñas/pestañas).

### Flujo de Abono y Comisiones
1. **Configuración:** La profesional define el monto del abono (ej: $10.000 CLP).
2. **Reserva:** La clienta garantiza su cita pagando los $10.000 CLP vía Mercado Pago.
3. **Liquidación:**
   - **Glamity:** Retiene **$1.000 CLP** fijos por el servicio de gestión.
   - **Mercado Pago:** Descuenta su comisión transaccional (~3,19% + IVA por disponibilidad inmediata).
   - **Profesional:** Recibe el remanente de forma instantánea en su cuenta de Mercado Pago.

### Mobile-First Strategy
- Navegación inferior (Tab Bar) para acceso pulgar.
- Interacciones táctiles (Swipe) para galerías de fotos.
- Carga progresiva de imágenes para optimizar datos móviles.

---
Desarrollado con enfoque en escalabilidad, simplicidad y el mercado chileno. 🇨🇱