import { Suspense } from 'react';
import Link from 'next/link';
import { CheckCircle2, Calendar, ArrowRight } from 'lucide-react';

/**
 * Página de éxito después del pago en Mercado Pago
 * 
 * El usuario llega aquí cuando:
 * - El pago fue aprobado exitosamente
 * - MP redirige con ?payment_id=xxx&status=approved
 * 
 * Nota: El webhook ya actualizó el booking a 'confirmed'
 */

function SuccessContent() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-gold/5 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card de éxito */}
        <div className="bg-card rounded-3xl shadow-2xl border border-black/5 p-8 animate-in fade-in-50 slide-in-from-bottom-10 duration-500">
          {/* Ícono animado */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
              <div className="relative bg-primary/10 p-4 rounded-full">
                <CheckCircle2 className="w-16 h-16 text-primary" strokeWidth={2} />
              </div>
            </div>
          </div>

          {/* Título */}
          <h1 className="text-3xl font-bold text-center mb-3 font-serif text-foreground">
            ¡Reserva Confirmada!
          </h1>

          {/* Descripción */}
          <p className="text-center text-muted-foreground mb-8 leading-relaxed">
            Tu pago ha sido procesado exitosamente. La profesional recibirá una notificación
            y podrás ver los detalles de tu cita en <span className="font-semibold text-foreground">Mis Reservas</span>.
          </p>

          {/* Información adicional */}
          <div className="bg-primary/5 rounded-2xl p-5 mb-6 border border-primary/10">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold text-foreground mb-1">
                  Próximos pasos
                </p>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Revisa los detalles en tu email</li>
                  <li>• La profesional puede confirmar o ajustar la hora</li>
                  <li>• Recibirás un recordatorio 24h antes</li>
                </ul>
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
            Si tienes algún problema, contáctanos a{' '}
            <a href="mailto:hola@glamity.cl" className="text-primary font-medium hover:underline">
              hola@glamity.cl
            </a>
          </p>
        </div>

        {/* Badge de seguridad */}
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Pago procesado de forma segura por Mercado Pago
        </div>
      </div>
    </main>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
