'use client';

import { useState } from 'react';
import { updateAvailability } from '@/lib/data/availability';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Save, Loader2, Check, Clock, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastContext';

const DAYS = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
];

interface AgendaEditorProps {
    userId: string;
    initialAvailability: any[];
}

export function AgendaEditor({ userId, initialAvailability }: AgendaEditorProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [availability, setAvailability] = useState<any[]>(initialAvailability);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    const toggleDay = (index: number) => {
        const newAvail = [...availability];
        newAvail[index].is_active = !newAvail[index].is_active;
        setAvailability(newAvail);
    };

    const updateTime = (index: number, field: 'start_time' | 'end_time', value: string) => {
        const newAvail = [...availability];
        newAvail[index][field] = value;
        setAvailability(newAvail);
    };

    async function handleSave() {
        setSaving(true);
        setSuccess(false);

        try {
            await updateAvailability(supabase, userId, availability);
            setSuccess(true);
            showToast('Horarios actualizados exitosamente 📅', 'success');
            setTimeout(() => setSuccess(false), 3000);
            router.refresh();
        } catch (error: any) {
            showToast(error.message || 'Error al actualizar horarios', 'error');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <nav className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex items-center gap-4 border-b border-black/5">
                <Link href="/dashboard" className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground text-foreground">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-bold font-serif tracking-tight">Horarios de Trabajo</h1>
            </nav>

            <div className="px-6 py-10 space-y-10">
                <header className="space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold">
                        <CalendarDays size={20} />
                        <span className="text-[11px] font-black uppercase tracking-widest">Agenda Semanal</span>
                    </div>
                    <h2 className="text-2xl font-bold font-serif leading-tight">Define tus tiempos</h2>
                    <p className="text-sm text-muted-foreground">Tus clientes solo podrán agendar en los bloques que marques como activos.</p>
                </header>

                <section className="space-y-4">
                    {availability.map((day, idx) => (
                        <div
                            key={idx}
                            className={cn(
                                "bg-white p-5 rounded-3xl border transition-all duration-300",
                                day.is_active ? "border-primary/20 shadow-sm" : "border-black/5 opacity-60 grayscale-[0.5]"
                            )}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className="font-bold text-sm tracking-tight">{DAYS[day.day_of_week]}</span>
                                <button
                                    onClick={() => toggleDay(idx)}
                                    className={cn(
                                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                        day.is_active ? "bg-primary text-white" : "bg-neutral-100 text-neutral-400"
                                    )}
                                >
                                    {day.is_active ? 'Activo' : 'Cerrado'}
                                </button>
                            </div>

                            {day.is_active && (
                                <div className="flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Inicio</label>
                                        <div className="relative">
                                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                                            <input
                                                type="time"
                                                value={day.start_time}
                                                onChange={(e) => updateTime(idx, 'start_time', e.target.value)}
                                                className="w-full bg-neutral-50 border border-black/5 rounded-xl py-2.5 pl-9 pr-3 text-xs font-bold outline-none focus:border-primary/30"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Fin</label>
                                        <div className="relative">
                                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                                            <input
                                                type="time"
                                                value={day.end_time}
                                                onChange={(e) => updateTime(idx, 'end_time', e.target.value)}
                                                className="w-full bg-neutral-50 border border-black/5 rounded-xl py-2.5 pl-9 pr-3 text-xs font-bold outline-none focus:border-primary/30"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </section>

                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-primary py-5 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                    {saving ? <Loader2 className="animate-spin" size={20} /> : (
                        <div className="flex items-center gap-2">
                            {success ? <Check size={20} /> : <Save size={20} />}
                            <span>{success ? 'Horarios Actualizados' : 'Guardar Agenda'}</span>
                        </div>
                    )}
                </button>
            </div>
        </div>
    );
}
