import { client } from '@/lib/mercadopago/preference';
import { Payment } from 'mercadopago';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { updateBookingStatus } from '@/lib/data/bookings';

/**
 * Webhook de Mercado Pago para confirmar pagos de abonos
 * 
 * Flujo:
 * 1. MP envía notificación cuando cambia estado del pago
 * 2. Consultamos el pago a la API de MP para verificar su estado
 * 3. Si está aprobado, actualizamos el booking a 'confirmed'
 * 4. Guardamos payment_id para auditoría y posibles reembolsos
 * 
 * Documentación: https://www.mercadopago.cl/developers/es/docs/your-integrations/notifications/webhooks
 */
export async function POST(request: Request) {
    try {
        const url = new URL(request.url);
        const type = url.searchParams.get('type');
        const dataId = url.searchParams.get('data.id');

        // Log para debugging (remover en producción después de validar)
        console.log('[MP Webhook] Recibido:', { type, dataId });

        // Validar que sea una notificación de pago
        if (type !== 'payment' || !dataId) {
            console.log('[MP Webhook] Tipo de notificación no procesada:', type);
            return NextResponse.json({ received: true });
        }

        // Consultar el pago a la API de Mercado Pago
        const payment = new Payment(client);
        const paymentData = await payment.get({ id: dataId });

        console.log('[MP Webhook] Estado del pago:', {
            id: paymentData.id,
            status: paymentData.status,
            external_reference: paymentData.external_reference,
            transaction_amount: paymentData.transaction_amount
        });

        // Solo procesar pagos aprobados
        if (paymentData.status === 'approved') {
            const bookingId = paymentData.external_reference;

            if (!bookingId) {
                console.error('[MP Webhook] No se encontró external_reference (booking_id)');
                return NextResponse.json({ error: 'Missing external_reference' }, { status: 400 });
            }

            // Actualizar el booking en Supabase
            const supabase = await createClient();
            
            try {
                const updatedBooking = await updateBookingStatus(supabase, bookingId, {
                    status: 'confirmed',
                    deposit_paid: true,
                    payment_id: String(paymentData.id)
                });

                console.log('[MP Webhook] Booking actualizado exitosamente:', {
                    bookingId,
                    paymentId: paymentData.id,
                    status: 'confirmed'
                });

                // TODO (Fase 2): Enviar notificación push a la profesional
                // TODO (Fase 2): Enviar email de confirmación al cliente

                return NextResponse.json({ 
                    received: true, 
                    booking_updated: true,
                    booking_id: bookingId 
                });

            } catch (dbError) {
                console.error('[MP Webhook] Error actualizando booking:', dbError);
                
                // Retornamos 500 para que MP reintente
                return NextResponse.json({ 
                    error: 'Database error',
                    message: dbError instanceof Error ? dbError.message : 'Unknown error'
                }, { status: 500 });
            }
        }

        // Si el pago fue rechazado o está pendiente
        if (paymentData.status === 'rejected' || paymentData.status === 'cancelled') {
            console.log('[MP Webhook] Pago rechazado/cancelado:', {
                id: paymentData.id,
                status: paymentData.status,
                status_detail: paymentData.status_detail
            });

            // Opcionalmente actualizar el booking a cancelled
            const bookingId = paymentData.external_reference;
            if (bookingId) {
                const supabase = await createClient();
                await updateBookingStatus(supabase, bookingId, {
                    status: 'cancelled',
                    deposit_paid: false
                });
            }
        }

        return NextResponse.json({ received: true });

    } catch (error) {
        console.error('[MP Webhook] Error general:', error);
        
        // Retornamos 500 para que MP reintente la notificación
        return NextResponse.json({ 
            error: 'Webhook processing failed',
            message: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}

/**
 * GET endpoint para verificar que el webhook está activo
 * Útil para debugging y health checks
 */
export async function GET() {
    return NextResponse.json({ 
        status: 'active',
        webhook: 'mercadopago',
        timestamp: new Date().toISOString()
    });
}
