import { createPreference } from '@/lib/mercadopago/preference';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { bookingId, title, amount } = await request.json();

        if (!bookingId || !amount) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        const preference = await createPreference(bookingId, title || 'Reserva Glamity', amount);

        return NextResponse.json({ initPoint: preference.init_point });
    } catch (error: any) {
        console.error('Checkout error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
