import { client } from '@/lib/mercadopago/preference';
import { Payment } from 'mercadopago';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { updateBookingStatus } from '@/lib/data/bookings';

export async function POST(request: Request) {
    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const dataId = url.searchParams.get('data.id');

    if (type === 'payment' && dataId) {
        try {
            const payment = new Payment(client);
            const paymentData = await payment.get({ id: dataId });

            if (paymentData.status === 'approved') {
                const bookingId = paymentData.external_reference;

                if (bookingId) {
                    const supabase = await createClient();
                    await updateBookingStatus(supabase, bookingId, {
                        status: 'confirmed',
                        deposit_paid: true
                    });
                }
            }
        } catch (error) {
            console.error('Webhook error:', error);
            // We return 200 even on error to stop MP from retrying if it's a code error
        }
    }

    return NextResponse.json({ received: true });
}
