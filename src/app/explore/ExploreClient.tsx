'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Loader2, Sparkles, Wand2, Scissors, TrendingUp, ChevronRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn, getDistance } from '@/lib/utils';
import Link from 'next/link';
import { useToast } from '@/components/ui/ToastContext';

export function ExploreClient({ initialProfessionals }: { initialProfessionals: any[] }) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
    const [professionals, setProfessionals] = useState(initialProfessionals);
    const [loadingLocation, setLoadingLocation] = useState(false);

    const handleSearch = async (val: string) => {
        setSearch(val);
        if (val.length > 2) {
            // Search in profiles AND join with services to search there too
            const { data } = await supabase
                .from('profiles')
                .select(`
                    *,
                    services!inner (name)
                `)
                .eq('role', 'professional')
                .or(`full_name.ilike.%${val}%, services.name.ilike.%${val}%`);

            if (data) setProfessionals(data);
        } else if (val === '') {
            setProfessionals(initialProfessionals);
        }
    };

    const getUserLocation = () => {
        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setLocation(userLoc);
                setLoadingLocation(false);

                // Sort by distance
                const sorted = [...professionals].sort((a, b) => {
                    if (!a.latitude || !a.longitude) return 1;
                    if (!b.latitude || !b.longitude) return -1;
                    const distA = getDistance(userLoc.lat, userLoc.lng, a.latitude, a.longitude);
                    const distB = getDistance(userLoc.lat, userLoc.lng, b.latitude, b.longitude);
                    return distA - distB;
                });
                setProfessionals(sorted);
            },
            () => {
                setLoadingLocation(false);
                showToast('No se pudo obtener tu ubicación', 'error');
            }
        );
    };

    return (
        <div className="space-y-10">
            {/* Search Header */}
            <div className="sticky top-0 z-40 bg-neutral-50/80 backdrop-blur-xl -mx-6 px-6 py-5 border-b border-black/5">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="¿Qué servicio buscas hoy?"
                        className="w-full bg-white border border-black/5 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-medium outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all shadow-sm"
                    />
                </div>
            </div>

            {/* Editorial Greeting */}
            <section>
                <h2 className="text-3xl font-bold font-serif tracking-tight text-foreground leading-tight">
                    Descubre lo mejor de <br />
                    <span className="text-primary">Chile</span>
                </h2>
                <button
                    onClick={getUserLocation}
                    disabled={loadingLocation}
                    className="flex items-center gap-1.5 mt-2 text-muted-foreground font-medium text-xs uppercase tracking-widest hover:text-primary transition-colors"
                >
                    {loadingLocation ? <Loader2 size={14} className="animate-spin" /> : <MapPin size={14} className="text-primary" />}
                    <span>{location ? 'Busqueda por cercanía activa' : 'Chile, Santiago Centro'}</span>
                </button>
            </section>

            {/* Professionals List */}
            <section className="space-y-6">
                <h3 className="text-lg font-bold font-serif">Profesionales Recomendados</h3>
                <div className="space-y-4">
                    {professionals.length === 0 ? (
                        <p className="text-center py-10 text-muted-foreground">No encontramos profesionales con esa búsqueda.</p>
                    ) : (
                        professionals.map((prof) => (
                            <Link
                                key={prof.id}
                                href={`/${prof.username}`}
                                className="flex items-center gap-5 bg-white p-4 rounded-3xl border border-black/5 shadow-soft group hover:border-primary/20 transition-all"
                            >
                                <img
                                    src={prof.avatar_url || `https://ui-avatars.com/api/?name=${prof.full_name}`}
                                    className="h-16 w-16 rounded-2xl object-cover border border-black/5"
                                    alt={prof.full_name}
                                />
                                <div className="flex-1">
                                    <h4 className="font-bold text-sm tracking-tight">{prof.full_name}</h4>
                                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">@{prof.username}</p>
                                    {location && prof.latitude && (
                                        <p className="text-[9px] text-primary font-black mt-1 uppercase tracking-tighter">
                                            A {getDistance(location.lat, location.lng, prof.latitude, prof.longitude).toFixed(1)} km de ti
                                        </p>
                                    )}
                                </div>
                                <div className="h-10 w-10 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-300 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                    <ChevronRight size={18} />
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}
