'use client';

import { useState, useEffect } from 'react';
import { Heart, Star, MapPin, Share2, Calendar } from 'lucide-react';
import { BookingSheet } from '@/components/booking/BookingSheet';
import { cn } from '@/lib/utils';

interface ProfileViewProps {
    profile: any;
    services: any[];
}

export function ProfileView({ profile, services }: ProfileViewProps) {
    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [selectedService, setSelectedService] = useState<any>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleBook = (service: any) => {
        setSelectedService({
            ...service,
            price: `$${service.price.toLocaleString()}`,
            duration: `${service.duration} min`,
            deposit: `$${service.deposit_amount.toLocaleString()}`,
            durationMinutes: service.duration,
            priceNumber: service.price
        });
        setIsBookingOpen(true);
    };

    return (
        <div className={cn(
            "mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20 transition-opacity duration-700",
            mounted ? "opacity-100" : "opacity-0"
        )}>
            {/* Cover & Avatar Header */}
            <div className="relative h-60 w-full overflow-hidden">
                <img src={profile.cover_url || 'https://images.unsplash.com/photo-1621607512214-68297480165e?q=80&w=1470&auto=format&fit=crop'} className="h-full w-full object-cover" alt="Cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex items-end gap-5">
                    <div className="h-24 w-24 rounded-3xl border-4 border-white shadow-lg overflow-hidden shrink-0">
                        <img src={profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.full_name}&background=E11D48&color=fff`} className="h-full w-full object-cover" alt="Avatar" />
                    </div>
                    <div className="pb-1">
                        <h1 className="text-2xl font-bold font-serif text-white tracking-tight">{profile.full_name}</h1>
                        <p className="text-white/80 text-sm font-medium">@{profile.username}</p>
                    </div>
                </div>
            </div>

            <div className="px-6 py-8 space-y-10">
                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-primary font-bold">
                            <Star size={18} fill="currentColor" />
                            <span className="text-lg">4.9</span>
                            <span className="text-muted-foreground font-medium text-sm">(Nueva reseña)</span>
                        </div>
                        <div className="flex gap-2">
                            <button className="p-2 rounded-full border bg-white shadow-sm hover:text-primary transition-all">
                                <Share2 size={18} />
                            </button>
                            <button className="p-2 rounded-full border bg-white shadow-sm hover:text-primary transition-all">
                                <Heart size={18} />
                            </button>
                        </div>
                    </div>

                    {profile.bio && (
                        <p className="text-foreground/80 leading-relaxed text-balance italic font-medium">
                            "{profile.bio}"
                        </p>
                    )}

                    <div className="flex items-center gap-2 text-muted-foreground bg-white p-3 rounded-2xl border border-black/5 shadow-sm">
                        <MapPin size={16} className="text-primary" />
                        <span className="text-xs font-semibold uppercase tracking-widest">{profile.location || 'Chile'}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { label: 'Trabajos', count: 'Pro' },
                            { label: 'Clientas', count: 'New' },
                            { label: 'Abonos', count: '100%' }
                        ].map((stat, idx) => (
                            <div
                                key={stat.label}
                                className="bg-white rounded-2xl border border-black/5 p-4 text-center shadow-soft animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both"
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="text-xl font-bold font-serif text-primary">{stat.count}</div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground pt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold font-serif tracking-tight">Servicios Destacados</h2>
                    </div>

                    <div className="space-y-3">
                        {services.length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-8">No hay servicios disponibles aún.</p>
                        ) : services.map((service) => (
                            <button
                                key={service.id}
                                onClick={() => handleBook(service)}
                                className="w-full text-left group flex items-center justify-between bg-white p-5 rounded-3xl border border-black/5 shadow-sm transition-all hover:border-primary/20 hover:shadow-md active:scale-[0.98]"
                            >
                                <div className="space-y-1">
                                    <h3 className="font-bold text-sm">{service.name}</h3>
                                    <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                                        <span>{service.duration} min</span>
                                        <span className="h-1 w-1 rounded-full bg-primary/30" />
                                        <span className="text-primary/80 font-bold">Abono ${service.deposit_amount.toLocaleString()}</span>
                                    </div>
                                </div>
                                <div className="text-right flex flex-col items-end gap-1">
                                    <span className="font-bold font-serif text-lg">${service.price.toLocaleString()}</span>
                                    <div className="p-2 rounded-full bg-primary/10 text-primary transition-all group-hover:bg-primary group-hover:text-white">
                                        <Calendar size={16} />
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="space-y-6">
                    <h2 className="text-xl font-bold font-serif tracking-tight">Portfolio</h2>
                    <div className="grid grid-cols-2 gap-3">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="aspect-[4/5] rounded-3xl overflow-hidden shadow-soft group relative">
                                <img
                                    src={`https://images.unsplash.com/photo-${1632345033839 + i}-224424754779?q=80&w=400&auto=format&fit=crop`}
                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    alt="Work"
                                />
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <BookingSheet
                isOpen={isBookingOpen}
                onClose={() => setIsBookingOpen(false)}
                professionalId={profile.id}
                service={selectedService}
            />
        </div>
    );
}
