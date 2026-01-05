import { Suspense } from 'react';
import Link from 'next/link';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

/**
 * Página de error después de un pago fallido en Mercado Pago
 * 
 * El usuario llega aquí cuando:
 * - El pago fue rechazado
 * - Canceló el proceso en MP
 * - Hubo un error técnico
 */

function FailureContent() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-red-50 via-background to-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Card de error */}
        <div className="bg-card rounded-3xl shadow-2xl border border-black/5 p-8 animate-in fade-in-50 slide-in-from-bottom-10 duration-500">
          {/* Ícono de error */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-xl" />
              <div className="relative bg-red-50 p-4 rounded-full">
                <XCircle className="w-16 h-16 text-red-500" strokeWidth={2} />
              </div>
            </div>
          </div>

          {/* Título */}
          <h1 className="text-3xl font-bold text-center mb-3 font-serif text-foreground">
            Pago No Completado
          </h1>

          {/* Descripción */}
          <p className="text-center text-muted-foreground mb-8 leading-relaxed">
            No pudimos procesar tu pago. Esto puede deberse a fondos insuficientes,
            datos incorrectos o cancelación del proceso.
          </p>

          {/* Razones comunes */}
          <div className="bg-red-50 rounded-2xl p-5 mb-6 border border-red-100">
            <p className="font-semibold text-sm text-foreground mb-3">
              Razones comunes:
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Fondos insuficientes en la tarjeta</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Datos de pago incorrectos</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Cancelaste el proceso</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Límite de compras alcanzado</span>
              </li>
            </ul>
          </div>

          {/* Acciones */}
          <div className="space-y-3">
            <button
              onClick={() => window.history.back()}
              className="flex items-center justify-center gap-2 w-full bg-primary text-white rounded-full py-3.5 px-6 font-semibold transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="w-5 h-5" />
              Intentar Nuevamente
            </button>

            <Link
              href="/explore"
              className="flex items-center justify-center gap-2 w-full bg-card border-2 border-black/10 text-foreground rounded-full py-3 px-6 font-medium transition-all duration-300 hover:border-primary/30 hover:bg-primary/5"
            >
              <ArrowLeft className="w-5 h-5" />
              Volver a Explorar
            </Link>
          </div>

          {/* Ayuda */}
          <div className="mt-6 pt-6 border-t border-black/5">
            <p className="text-center text-sm text-muted-foreground mb-2">
              ¿Necesitas ayuda?
            </p>
            <div className="flex justify-center gap-4 text-sm">
              <a 
                href="mailto:hola@glamity.cl" 
                className="text-primary font-medium hover:underline"
              >
                Contáctanos
              </a>
              <span className="text-muted-foreground">•</span>
              <a 
                href="https://wa.me/56912345678" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary font-medium hover:underline"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Nota de seguridad */}
        <p className="text-center text-xs text-muted-foreground mt-6 px-4">
          No se realizó ningún cargo a tu tarjeta. Puedes intentar nuevamente cuando desees.
        </p>
      </div>
    </main>
  );
}

export default function BookingFailurePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    }>
      <FailureContent />
    </Suspense>
  );
}
