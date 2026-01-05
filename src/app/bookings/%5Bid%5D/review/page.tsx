'use client';

import { useState, use } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, Loader2, Check } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastContext';

export default function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const supabase = createClient();
    const { showToast } = useToast();
    const router = useRouter();
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // 1. Get booking details to get professional_id
            const { data: booking, error: bookingError } = await supabase
                .from('bookings')
                .select('professional_id')
                .eq('id', id)
                .single();

            if (bookingError) throw bookingError;

            // 2. Insert Review
            const { error: reviewError } = await supabase
                .from('reviews')
                .insert({
                    booking_id: id,
                    client_id: user.id,
                    professional_id: booking.professional_id,
                    rating,
                    comment
                });

            if (reviewError) throw reviewError;

            showToast('Reseña enviada exitosamente ⭐', 'success');
            router.push('/bookings');
        } catch (error: any) {
            showToast(error.message || 'Error al enviar reseña', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <nav className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex items-center gap-4 border-b border-black/5">
                <Link href="/bookings" className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-bold font-serif tracking-tight">Dejar Reseña</h1>
            </nav>

            <div className="px-6 py-12 space-y-12">
                <section className="text-center space-y-4">
                    <h2 className="text-2xl font-bold font-serif">¿Cómo fue tu experiencia?</h2>
                    <p className="text-sm text-muted-foreground px-10">Tu opinión ayuda a otros clientes y ayuda a la profesional a mejorar.</p>
                </section>

                <section className="flex justify-center gap-4">
                    {[1, 2, 3, 4, 5].map((s) => (
                        <button
                            key={s}
                            onClick={() => setRating(s)}
                            className="transition-transform active:scale-90"
                        >
                            <Star
                                size={40}
                                fill={s <= rating ? "#D4AF37" : "none"}
                                className={cn(s <= rating ? "text-[#D4AF37]" : "text-neutral-200")}
                            />
                        </button>
                    ))}
                </section>

                <section className="space-y-2">
                    <label className="block text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Comentario</label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Escribe aquí tu opinión sobre el servicio..."
                        className="w-full bg-white border border-black/5 rounded-[32px] p-6 text-sm outline-none focus:border-primary/20 min-h-[160px] shadow-sm"
                    />
                </section>

                <button
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="w-full bg-black py-5 rounded-full text-white font-bold shadow-xl shadow-black/10 flex items-center justify-center gap-3 active:scale-95 transition-all"
                >
                    {submitting ? <Loader2 className="animate-spin" /> : <Check size={18} />}
                    <span>Enviar Reseña</span>
                </button>
            </div>
        </div>
    );
}
