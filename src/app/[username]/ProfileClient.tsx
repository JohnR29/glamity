'use client';

import { useState, useEffect } from 'react';
import { EditProfileSheet } from '@/components/profile/EditProfileSheet';
import { Heart, Star, MapPin, Share2, Calendar, PenLine } from 'lucide-react';
import { BookingSheet } from '@/components/booking/BookingSheet';
import { cn } from '@/lib/utils';

interface ProfileViewProps {
    profile: any;
    services: any[];
    portfolio: any[];
    reviews: any[];
    isOwner?: boolean;
}

export function ProfileView({ profile, services, portfolio, reviews, isOwner }: ProfileViewProps) {
    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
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

    // Calculate Rating
    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : 'Nu';

    return (
        <div className={cn(
            "mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20 transition-opacity duration-700",
            mounted ? "opacity-100" : "opacity-0"
        )}>
            {/* Cover & Avatar Header */}
            <div className="relative h-60 w-full overflow-hidden">
                <img src={profile.cover_url || 'https://images.unsplash.com/photo-1621607512214-68297480165e?q=80&w=1470&auto=format&fit=crop'} className="h-full w-full object-cover" alt="Cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

                {/* Edit Button - Only for Owner */}
                {isOwner && (
                    <button
                        onClick={() => setIsEditOpen(true)}
                        className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur-md rounded-full text-white hover:bg-black/60 transition-all z-20"
                    >
                        <PenLine size={18} />
                    </button>
                )}

                <div className="absolute bottom-6 left-6 right-6 flex items-end gap-5">
                    <div className="h-24 w-24 rounded-3xl border-4 border-white shadow-lg overflow-hidden shrink-0 bg-neutral-200">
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
                            <span className="text-lg">{averageRating === 'Nu' ? 'Nuevo' : averageRating}</span>
                            <span className="text-muted-foreground font-medium text-sm">({reviews.length} reseñas)</span>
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

                    {profile.bio ? (
                        <p className="text-foreground/80 leading-relaxed text-balance italic font-medium">
                            "{profile.bio}"
                        </p>
                    ) : isOwner ? (
                        <div onClick={() => setIsEditOpen(true)} className="p-4 border border-dashed border-primary/30 bg-primary/5 rounded-2xl text-center text-sm text-primary font-medium cursor-pointer hover:bg-primary/10 transition-colors">
                            + Añadir biografía
                        </div>
                    ) : null}

                    <div className="flex items-center gap-2 text-muted-foreground bg-white p-3 rounded-2xl border border-black/5 shadow-sm">
                        <MapPin size={16} className="text-primary" />
                        <span className="text-xs font-semibold uppercase tracking-widest">{profile.location || 'Ubicación no disponible'}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        {[
                            { label: 'Especialidad', count: profile.specialties?.[0] || 'General' },
                            { label: 'Experiencia', count: `${profile.years_experience || 0} Años` },
                            { label: 'Clientas', count: '100+' } // Could be real data later
                        ].map((stat, idx) => (
                            <div
                                key={stat.label}
                                className="bg-white rounded-2xl border border-black/5 p-4 text-center shadow-soft animate-in fade-in slide-in-from-bottom-2 duration-700 fill-mode-both"
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="text-sm font-bold font-serif text-primary truncate px-1">{stat.count}</div>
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
                    {portfolio.length === 0 ? (
                        <div className="text-center py-10 bg-white rounded-3xl border border-black/5 border-dashed">
                            <p className="text-sm text-muted-foreground">Aún no hay fotos en el portfolio.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-3">
                            {portfolio.map((item, i) => (
                                <div key={item.id} className="aspect-[4/5] rounded-3xl overflow-hidden shadow-soft group relative">
                                    <img
                                        src={item.image_url}
                                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        alt={item.title || 'Portfolio Item'}
                                    />
                                    {(item.title || item.description) && (
                                        <div className="absolute inset-x-0 bottom-0 bg-black/60 p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                                            <p className="text-white text-xs font-bold">{item.title}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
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
