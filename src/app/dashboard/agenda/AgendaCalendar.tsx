'use client';

import { useState } from 'react';
import { updateBookingStatus } from '@/lib/data/bookings';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
    Settings
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastContext';

interface AgendaCalendarProps {
    initialBookings: any[];
}

export function AgendaCalendar({ initialBookings }: AgendaCalendarProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [bookings, setBookings] = useState<any[]>(initialBookings);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const router = useRouter();

    const filteredBookings = bookings.filter(b => {
        const bookingDate = new Date(b.start_time);
        return bookingDate.toDateString() === selectedDate.toDateString();
    });

    const changeDate = (days: number) => {
        const nextDate = new Date(selectedDate);
        nextDate.setDate(selectedDate.getDate() + days);
        setSelectedDate(nextDate);
    };

    const handleStatusUpdate = async (id: string, status: 'confirmed' | 'cancelled') => {
        try {
            const updated = await updateBookingStatus(supabase, id, status);
            setBookings(bookings.map(b => b.id === id ? { ...b, status: updated.status } : b));
            showToast(
                status === 'confirmed' ? 'Cita confirmada exitosamente ✅' : 'Cita cancelada',
                status === 'confirmed' ? 'success' : 'info'
            );
            router.refresh();
        } catch (error: any) {
            showToast(error.message || 'Error al actualizar estado de la cita', 'error');
        }
    };

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <nav className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 border-b border-black/5">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="p-2 rounded-full hover:bg-black/5 transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-xl font-bold font-serif tracking-tight">Mi Agenda</h1>
                    </div>
                    <Link href="/dashboard/agenda/settings" className="p-2 rounded-xl bg-neutral-50 border border-black/5 text-muted-foreground hover:text-primary transition-all">
                        <Settings size={20} />
                    </Link>
                </div>

                <div className="flex items-center justify-between bg-white rounded-2xl border border-black/5 p-2 shadow-soft">
                    <button onClick={() => changeDate(-1)} className="p-3 rounded-xl hover:bg-neutral-50 transition-colors">
                        <ChevronLeft size={20} className="text-muted-foreground" />
                    </button>
                    <div className="text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-0.5">
                            {selectedDate.toLocaleDateString('es-ES', { weekday: 'long' })}
                        </p>
                        <p className="font-bold text-sm">
                            {selectedDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
                        </p>
                    </div>
                    <button onClick={() => changeDate(1)} className="p-3 rounded-xl hover:bg-neutral-50 transition-colors">
                        <ChevronRight size={20} className="text-muted-foreground" />
                    </button>
                </div>
            </nav>

            <div className="px-6 py-8 space-y-6">
                <div className="relative space-y-4">
                    {filteredBookings.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-neutral-200">
                            <CalendarIcon size={40} className="mx-auto text-neutral-200 mb-4" />
                            <p className="text-sm font-bold text-neutral-400">No hay citas para hoy</p>
                            <p className="text-[10px] text-neutral-400 mt-1 uppercase tracking-widest font-black">Agenda Disponible</p>
                        </div>
                    ) : filteredBookings.map((booking) => {
                        const startTime = new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        const isPending = booking.status === 'pending';

                        return (
                            <div key={booking.id} className="group relative bg-white p-6 rounded-[32px] border border-black/5 shadow-sm transition-all hover:shadow-md">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl overflow-hidden border border-black/5">
                                            <img src={booking.profiles.avatar_url || `https://ui-avatars.com/api/?name=${booking.profiles.full_name}`} alt="Client" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm tracking-tight">{booking.profiles.full_name}</h3>
                                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{booking.services.name}</p>
                                        </div>
                                    </div>
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                        booking.status === 'confirmed' ? "bg-green-50 text-green-600" :
                                            booking.status === 'pending' ? "bg-amber-50 text-amber-600" :
                                                "bg-neutral-100 text-neutral-500"
                                    )}>
                                        {booking.status}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-black/5">
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-1.5 text-xs font-bold">
                                            <Clock size={14} className="text-primary" />
                                            <span>{startTime}</span>
                                        </div>
                                        <div className="text-[11px] font-medium text-muted-foreground italic">
                                            {booking.services.duration} min
                                        </div>
                                    </div>

                                    {isPending && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleStatusUpdate(booking.id, 'confirmed')}
                                                className="p-2 rounded-xl bg-green-50 text-green-600 hover:bg-green-600 hover:text-white transition-all"
                                            >
                                                <CheckCircle2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(booking.id, 'cancelled')}
                                                className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-all"
                                            >
                                                <XCircle size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-primary/20 rounded-r-full group-hover:bg-primary transition-colors" />
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
