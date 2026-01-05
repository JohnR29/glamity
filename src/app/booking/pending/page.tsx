import { Suspense } from 'react';
import Link from 'next/link';
import { Clock, AlertCircle, ArrowRight } from 'lucide-react';

/**
 * Página de pago pendiente
 * 
 * El usuario llega aquí cuando:
 * - Pagó con un método que tarda en acreditarse (ej: efectivo, transferencia)
 * - El pago está en proceso de verificación
 */

function PendingContent() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 via-background to-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card de pendiente */}
        <div className="bg-card rounded-3xl shadow-2xl border border-black/5 p-8 animate-in fade-in-50 slide-in-from-bottom-10 duration-500">
          {/* Ícono animado */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-500/20 rounded-full animate-pulse" />
              <div className="relative bg-amber-50 p-4 rounded-full">
                <Clock className="w-16 h-16 text-amber-600 animate-pulse" strokeWidth={2} />
              </div>
            </div>
          </div>

          {/* Título */}
          <h1 className="text-3xl font-bold text-center mb-3 font-serif text-foreground">
            Pago en Proceso
          </h1>

          {/* Descripción */}
          <p className="text-center text-muted-foreground mb-8 leading-relaxed">
            Tu pago está siendo procesado. Te notificaremos cuando se confirme
            y tu reserva quedará activa.
          </p>

          {/* Información importante */}
          <div className="bg-amber-50 rounded-2xl p-5 mb-6 border border-amber-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-foreground mb-2">
                  ¿Qué significa esto?
                </p>
                <p className="text-muted-foreground mb-3">
                  Algunos métodos de pago tardan en acreditarse:
                </p>
                <ul className="space-y-1.5 text-muted-foreground">
                  <li><strong>Efectivo:</strong> Hasta 48 horas</li>
                  <li><strong>Transferencia:</strong> 1-2 días hábiles</li>
                  <li><strong>Débito/Crédito:</strong> Minutos</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-card border border-black/5 rounded-2xl p-5 mb-6">
            <p className="font-semibold text-sm text-foreground mb-4">
              Próximos pasos:
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <div className="text-sm">
                  <p className="font-medium text-foreground">Esperamos confirmación</p>
                  <p className="text-muted-foreground text-xs">Puede tomar hasta 48 horas</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-black/10 text-muted-foreground flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <div className="text-sm">
                  <p className="font-medium text-foreground">Te notificamos por email</p>
                  <p className="text-muted-foreground text-xs">Recibirás un mensaje de confirmación</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-black/10 text-muted-foreground flex items-center justify-center text-xs font-bold">
                  3
                </div>
                <div className="text-sm">
                  <p className="font-medium text-foreground">Tu reserva se activa</p>
                  <p className="text-muted-foreground text-xs">La profesional recibirá la notificación</p>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div className="space-y-3">
            <Link
              href="/bookings"
              className="flex items-center justify-center gap-2 w-full bg-primary text-white rounded-full py-3.5 px-6 font-semibold transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
            >
              Ver Mis Reservas
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/"
              className="flex items-center justify-center gap-2 w-full bg-card border-2 border-black/10 text-foreground rounded-full py-3 px-6 font-medium transition-all duration-300 hover:border-primary/30 hover:bg-primary/5"
            >
              Volver al Inicio
            </Link>
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            Revisa tu email (incluyendo spam) para el comprobante de pago
          </p>
        </div>

        {/* Badge informativo */}
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Reserva creada · Esperando confirmación de pago
        </div>
      </div>
    </main>
  );
}

export default function BookingPendingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    }>
      <PendingContent />
    </Suspense>
  );
}
