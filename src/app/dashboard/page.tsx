import { getCurrentUserProfile } from '@/lib/data/profiles';
import { getServices } from '@/lib/data/services';
import { redirect } from 'next/navigation';
import {
    Plus,
    Settings,
    ChevronRight,
    Calendar as CalendarIcon,
    User as UserIcon
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Suspense } from 'react';
import DashboardStats from './DashboardStats';
import { DashboardSkeleton } from './DashboardSkeleton';

import { upgradeToProfessional } from './actions';
import { ArrowRight, Sparkles } from 'lucide-react';

export default async function DashboardPage() {
    const supabase = await createClient();
    const profile = await getCurrentUserProfile(supabase);

    if (!profile) {
        redirect('/login');
    }

    if (profile.role !== 'professional') {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6 text-center space-y-8">
                <div className="space-y-4 max-w-sm">
                    <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                        <Sparkles size={32} />
                    </div>
                    <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground">¿Eres Profesional?</h1>
                    <p className="text-muted-foreground font-medium text-balance">
                        Únete a Glamity como artista y empieza a gestionar tu agenda, clientes y pagos en un solo lugar.
                    </p>
                </div>

                <div className="flex flex-col gap-4 w-full max-w-xs">
                    <form action={upgradeToProfessional}>
                        <button
                            type="submit"
                            className="w-full rounded-full bg-black text-white px-8 py-4 font-bold shadow-lg shadow-black/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            <span>Crear Perfil Profesional</span>
                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <Link href="/" className="w-full rounded-full bg-white border border-black/5 px-8 py-4 font-bold text-foreground shadow-sm hover:bg-neutral-50 transition-all">
                        Seguir como Cliente
                    </Link>
                </div>
            </div>
        );
    }

    const services = await getServices(supabase, profile.id);

    // Fetch Today's Bookings for the summary list
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data: todayBookings } = await supabase
        .from('bookings')
        .select('*')
        .eq('professional_id', profile.id)
        .gte('start_time', today.toISOString())
        .neq('status', 'cancelled')
        .order('start_time', { ascending: true });

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <header className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex justify-between items-center border-b border-black/5">
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Admin Workspace</p>
                    <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight">Hola, {profile.full_name?.split(' ')[0]}</h1>
                </div>
                <Link href={`/${profile.username}`} className="h-10 w-10 rounded-full overflow-hidden border border-black/5">
                    <img src={profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.full_name}`} alt="Avatar" />
                </Link>
            </header>

            <div className="px-6 py-8 space-y-10">
                <Suspense fallback={<div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-3xl border border-black/5 animate-pulse" />)}
                </div>}>
                    <DashboardStats professionalId={profile.id} />
                </Suspense>

                <section className="space-y-4">
                    <h2 className="text-lg font-bold font-serif tracking-tight ml-1">Mi Negocio</h2>
                    <div className="grid gap-4">
                        <Link href="/dashboard/profile" className="group flex items-center justify-between bg-white p-5 rounded-3xl border border-black/5 shadow-sm transition-all hover:border-primary/20">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-neutral-50 text-neutral-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                                    <UserIcon size={22} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Editar Perfil</h3>
                                    <p className="text-xs text-muted-foreground">Bio, fotos e identidad</p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-neutral-300" />
                        </Link>

                        <Link href="/dashboard/services" className="group flex items-center justify-between bg-white p-5 rounded-3xl border border-black/5 shadow-sm transition-all hover:border-primary/20">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-neutral-50 text-neutral-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                                    <Plus size={22} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Gestionar Servicios</h3>
                                    <p className="text-xs text-muted-foreground">{services.length} servicios activos</p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-neutral-300" />
                        </Link>

                        <Link href="/dashboard/agenda/settings" className="group flex items-center justify-between bg-white p-5 rounded-3xl border border-black/5 shadow-sm transition-all hover:border-primary/20">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-neutral-50 text-neutral-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                                    <Settings size={22} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Ajustes / Agenda</h3>
                                    <p className="text-xs text-muted-foreground">Disponibilidad y pagos</p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-neutral-300" />
                        </Link>

                        <Link href="/dashboard/portfolio/new" className="group flex items-center justify-between bg-white p-5 rounded-3xl border border-black/5 shadow-sm transition-all hover:border-primary/20">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-neutral-50 text-neutral-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                                    <Plus size={22} className="text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">Nueva Publicación</h3>
                                    <p className="text-xs text-muted-foreground">Sube fotos a tu muro</p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-neutral-300" />
                        </Link>
                    </div>
                </section>

                <section className="space-y-6">
                    <h2 className="text-lg font-bold font-serif tracking-tight ml-1">Citas Próximas</h2>
                    <div className="space-y-3">
                        {(todayBookings?.length || 0) === 0 ? (
                            <div className="bg-white p-10 rounded-[40px] border border-black/5 text-center space-y-3">
                                <div className="h-16 w-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto text-neutral-300">
                                    <CalendarIcon size={24} />
                                </div>
                                <p className="text-sm font-bold text-muted-foreground">No tienes citas para hoy</p>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">¡Un buen momento para subir contenido! 📸</p>
                            </div>
                        ) : (
                            todayBookings?.slice(0, 3).map((booking: any) => (
                                <div key={booking.id} className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-[10px] uppercase">
                                            {booking.client_id ? 'CLI' : 'GUE'}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm">Reserva #{booking.id.slice(0, 4)}</h4>
                                            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">
                                                {new Date(booking.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-[10px] font-bold uppercase tracking-widest">Confirmada</span>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
