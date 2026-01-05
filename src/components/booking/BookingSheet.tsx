'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Clock, CreditCard, ShieldCheck, ChevronRight, Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAvailableSlots, createBooking } from '@/lib/data/bookings';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastContext';

interface BookingSheetProps {
    isOpen: boolean;
    onClose: () => void;
    professionalId?: string;
    service: {
        id: string;
        name: string;
        price: string;
        duration: string;
        deposit: string;
        durationMinutes?: number;
        priceNumber?: number;
    } | null;
}

export function BookingSheet({ isOpen, onClose, professionalId, service }: BookingSheetProps) {
    const supabase = createClient();
    const [isVisible, setIsVisible] = useState(false);
    const [step, setStep] = useState(1); // 1: Select Date, 2: Select Slot, 3: Confirmation
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [isReserving, setIsReserving] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsVisible(true);
            setStep(1);
            setBookingSuccess(false);
            setSelectedSlot(null);
            document.body.style.overflow = 'hidden';
        } else {
            const timer = setTimeout(() => setIsVisible(false), 300);
            document.body.style.overflow = 'unset';
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && professionalId && service?.durationMinutes && step === 2) {
            async function fetchSlots() {
                setLoadingSlots(true);
                const slots = await getAvailableSlots(supabase, professionalId!, selectedDate, service!.durationMinutes!);
                setAvailableSlots(slots);
                setLoadingSlots(false);
            }
            fetchSlots();
        }
    }, [isOpen, professionalId, service, selectedDate, step, supabase]);

    const { showToast } = useToast();

    // 🚧 MODO DESARROLLO: Skip Mercado Pago temporalmente
    // TODO: Activar pagos cuando MP funcione en producción
    const DEV_MODE_SKIP_PAYMENT = true;

    const handleBooking = async () => {
        if (!selectedSlot || !professionalId || !service) return;

        setIsReserving(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Por favor inicia sesión para reservar');

            showToast('Creando reserva...', 'loading');

            const startTime = new Date(selectedSlot);
            const endTime = new Date(startTime.getTime() + (service.durationMinutes! * 60000));

            const booking = await createBooking(supabase, {
                professional_id: professionalId,
                service_id: service.id,
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString(),
                total_price: service.priceNumber || 0
            });

            if (DEV_MODE_SKIP_PAYMENT) {
                // Modo desarrollo: Confirmar automáticamente sin pago
                await updateBookingStatus(supabase, booking.id, {
                    status: 'confirmed',
                    deposit_paid: false,
                    payment_id: `dev-skip-${booking.id.slice(0, 8)}`
                });

                showToast('¡Reserva confirmada! 🎉 (Modo desarrollo - sin pago)', 'success');
                setBookingSuccess(true);
                
                // Cerrar después de 2 segundos
                setTimeout(() => {
                    onClose();
                }, 2000);
                return;
            }

            // Flujo normal con Mercado Pago (desactivado temporalmente)
            showToast('Generando link de pago...', 'loading');

            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    bookingId: booking.id,
                    title: `Abono: ${service.name}`,
                    amount: parseInt(service.deposit.replace(/[^0-9]/g, ''))
                })
            });

            const { initPoint, error } = await response.json();
            if (error) throw new Error(error);

            showToast('Redirigiendo a Mercado Pago...', 'success');

            setTimeout(() => {
                window.location.href = initPoint;
            }, 1000);

        } catch (error: any) {
            showToast(error.message, 'error');
        } finally {
            setIsReserving(false);
        }
    };

    if (!isVisible || !service) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center px-0 sm:px-6">
            {/* Backdrop */}
            <div
                className={cn(
                    "absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300",
                    isOpen ? "opacity-100" : "opacity-0"
                )}
                onClick={onClose}
            />

            {/* Sheet */}
            <div
                className={cn(
                    "relative w-full max-w-lg bg-white rounded-t-[40px] shadow-2xl transition-transform duration-500 ease-out transform px-6 pb-safe-offset-8 pt-10 sm:rounded-[40px] sm:mb-12 max-h-[90vh] overflow-y-auto",
                    isOpen ? "translate-y-0" : "translate-y-full"
                )}
            >
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-neutral-200 rounded-full" />

                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 rounded-full hover:bg-neutral-100 text-neutral-400 transition-colors"
                >
                    <X size={20} />
                </button>

                {bookingSuccess ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-6 text-center animate-in zoom-in duration-500">
                        <div className="h-20 w-20 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                            <Check size={40} strokeWidth={3} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold font-serif">¡Cita Reservada!</h2>
                            <p className="text-muted-foreground mt-2 px-6">Hemos enviado una notificación al profesional. Puedes ver los detalles en tu perfil.</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Service Summary Header */}
                        <section className="space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary">Estás agendando:</p>
                            <h2 className="text-2xl font-bold font-serif tracking-tight">{service.name}</h2>
                            <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
                                <div className="flex items-center gap-1.5">
                                    <Clock size={16} className="text-primary" />
                                    <span>{service.duration}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <CreditCard size={16} className="text-primary" />
                                    <span>Total {service.price}</span>
                                </div>
                            </div>
                        </section>

                        {/* Step Content */}
                        {step === 1 && (
                            <section className="space-y-6 animate-in slide-in-from-right duration-300">
                                <h3 className="text-lg font-bold font-serif">Paso 1: ¿Cuándo?</h3>
                                <div className="grid grid-cols-4 gap-3">
                                    {[0, 1, 2, 3, 4, 5, 6, 7].map((days) => {
                                        const d = new Date();
                                        d.setDate(d.getDate() + days);
                                        const isSelected = selectedDate.toDateString() === d.toDateString();
                                        return (
                                            <button
                                                key={days}
                                                onClick={() => setSelectedDate(d)}
                                                className={cn(
                                                    "flex flex-col items-center py-4 rounded-3xl border transition-all",
                                                    isSelected ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-110" : "bg-neutral-50 border-black/5 text-muted-foreground"
                                                )}
                                            >
                                                <span className="text-[9px] font-black uppercase tracking-widest mb-1">{d.toLocaleDateString('es-ES', { weekday: 'short' })}</span>
                                                <span className="text-sm font-bold">{d.getDate()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    onClick={() => setStep(2)}
                                    className="w-full bg-primary py-5 rounded-full text-white font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-3"
                                >
                                    Continuar a horas
                                    <ChevronRight size={18} />
                                </button>
                            </section>
                        )}

                        {step === 2 && (
                            <section className="space-y-6 animate-in slide-in-from-right duration-300">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-bold font-serif">Paso 2: Bloque horario</h3>
                                    <button onClick={() => setStep(1)} className="text-xs font-bold text-primary uppercase">Cambiardía</button>
                                </div>

                                {loadingSlots ? (
                                    <div className="flex justify-center py-10">
                                        <Loader2 className="animate-spin text-primary" />
                                    </div>
                                ) : availableSlots.length === 0 ? (
                                    <div className="text-center py-10 px-6 bg-red-50 rounded-3xl text-red-600">
                                        <p className="text-sm font-bold">No hay horas disponibles</p>
                                        <p className="text-xs mt-1">Prueba con otro día</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-3 gap-3 max-h-[240px] overflow-y-auto no-scrollbar py-2">
                                        {availableSlots.map((slot) => {
                                            const time = new Date(slot).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                            const isSelected = selectedSlot === slot;
                                            return (
                                                <button
                                                    key={slot}
                                                    onClick={() => setSelectedSlot(slot)}
                                                    className={cn(
                                                        "py-3 px-2 rounded-2xl border transition-all text-xs font-bold",
                                                        isSelected ? "bg-black text-white border-black scale-105" : "bg-white border-black/5 text-foreground"
                                                    )}
                                                >
                                                    {time}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                <button
                                    disabled={!selectedSlot || isReserving}
                                    onClick={() => setStep(3)}
                                    className="w-full bg-primary py-5 rounded-full text-white font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50"
                                >
                                    Resumen final
                                    <ChevronRight size={18} />
                                </button>
                            </section>
                        )}

                        {step === 3 && selectedSlot && (
                            <section className="space-y-8 animate-in slide-in-from-right duration-300">
                                <h3 className="text-lg font-bold font-serif text-center">Resumen de tu Visita</h3>
                                <div className="bg-neutral-50 rounded-[32px] p-8 border border-black/5 space-y-6">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground font-medium">Fecha</span>
                                        <span className="font-bold">{new Date(selectedSlot).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground font-medium">Hora</span>
                                        <span className="font-bold">{new Date(selectedSlot).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-muted-foreground font-medium">Abono Inicial</span>
                                        <span className="font-bold text-primary">{service.deposit}</span>
                                    </div>
                                    <p className="text-[10px] text-muted-foreground italic text-center pt-4 border-t border-black/5">
                                        * El abono se descontará del saldo total el día de la cita.
                                    </p>
                                </div>

                                <button
                                    disabled={isReserving}
                                    onClick={handleBooking}
                                    className="w-full bg-primary py-5 rounded-full text-white font-bold shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 active:scale-95 transition-all"
                                >
                                    {isReserving ? <Loader2 className="animate-spin" /> : <ShieldCheck size={18} />}
                                    <span>Confirmar y Reservar</span>
                                </button>
                            </section>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
