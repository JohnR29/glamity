import { createClient } from '@/lib/supabase/server';
import { getClientBookings } from '@/lib/data/bookings';
import { redirect } from 'next/navigation';
import { Calendar, Clock, ChevronRight, MessageSquareCode } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default async function ClientBookingsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) redirect('/login');

    const bookings = await getClientBookings(supabase, user.id);

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <header className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex flex-col border-b border-black/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mis Citas</p>
                <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight">Historial de Reservas</h1>
            </header>

            <div className="px-6 py-8 space-y-6">
                {bookings.length === 0 ? (
                    <div className="text-center py-20 space-y-4">
                        <div className="h-20 w-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto text-neutral-400">
                            <Calendar size={32} />
                        </div>
                        <p className="text-muted-foreground font-medium">Aún no tienes ninguna cita reservada.</p>
                        <Link href="/" className="inline-block text-primary font-bold uppercase tracking-widest text-xs border-b border-primary pb-1">Explorar Servicios</Link>
                    </div>
                ) : (
                    bookings.map((booking: any) => {
                        const date = new Date(booking.start_time);
                        const isPast = date < new Date();
                        const canReview = isPast && booking.status === 'completed';

                        return (
                            <div key={booking.id} className="bg-white p-5 rounded-[32px] border border-black/5 shadow-sm space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={booking.profiles.avatar_url || `https://ui-avatars.com/api/?name=${booking.profiles.full_name}`}
                                            className="h-10 w-10 rounded-full border border-black/5"
                                            alt="Artistas"
                                        />
                                        <div>
                                            <h3 className="font-bold text-sm tracking-tight">{booking.profiles.full_name}</h3>
                                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{booking.services.name}</p>
                                        </div>
                                    </div>
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                        booking.status === 'confirmed' ? "bg-green-50 text-green-700" :
                                            booking.status === 'pending' ? "bg-amber-50 text-amber-700" :
                                                booking.status === 'completed' ? "bg-blue-50 text-blue-700" :
                                                    "bg-neutral-100 text-neutral-400"
                                    )}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="flex items-center gap-6 py-2 border-y border-neutral-50">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-primary" />
                                        <span className="text-xs font-bold">{date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-primary" />
                                        <span className="text-xs font-bold">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>

                                {canReview ? (
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/bookings/${booking.id}/review`}
                                            className="flex-1 flex items-center justify-between bg-black text-white p-4 rounded-2xl transition-all active:scale-95"
                                        >
                                            <div className="flex items-center gap-2">
                                                <MessageSquareCode size={16} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Reseña</span>
                                            </div>
                                            <ChevronRight size={16} />
                                        </Link>
                                        <Link
                                            href={`/bookings/${booking.id}/chat`}
                                            className="p-4 bg-neutral-100 rounded-2xl text-neutral-600 active:scale-95 transition-all"
                                        >
                                            <MessageSquareCode size={18} />
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/${booking.profiles.username}`}
                                            className="flex-1 flex items-center justify-between bg-neutral-50 text-foreground p-4 rounded-2xl hover:bg-neutral-100 transition-all"
                                        >
                                            <span className="text-[10px] font-black uppercase tracking-widest">Ver Perfil</span>
                                            <ChevronRight size={18} />
                                        </Link>
                                        <Link
                                            href={`/bookings/${booking.id}/chat`}
                                            className="p-4 bg-primary/10 rounded-2xl text-primary active:scale-95 transition-all"
                                        >
                                            <MessageSquareCode size={18} />
                                        </Link>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
