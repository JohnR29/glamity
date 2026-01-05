'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2, Image as ImageIcon, Check } from 'lucide-react';
import Link from 'next/link';
import { updateProfile } from '@/lib/data/profiles';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastContext';

interface ProfileEditorProps {
    initialProfile: any;
}

export function ProfileEditor({ initialProfile }: ProfileEditorProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [profile, setProfile] = useState(initialProfile);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSaving(true);
        setSuccess(false);

        try {
            const formData = new FormData(e.currentTarget);
            const username = formData.get('username') as string;
            
            // Validar que el username sea único (si cambió)
            if (username !== profile.username) {
                const { data: existingProfile } = await supabase
                    .from('profiles')
                    .select('id')
                    .eq('username', username)
                    .neq('id', profile.id)
                    .maybeSingle();
                
                if (existingProfile) {
                    showToast('Ese nombre de usuario ya está en uso 😕', 'error');
                    setSaving(false);
                    return;
                }
            }
            
            const updates = {
                full_name: formData.get('full_name'),
                username: username,
                bio: formData.get('bio'),
                avatar_url: formData.get('avatar_url'),
            };

            await updateProfile(supabase, profile.id, updates);
            setSuccess(true);
            showToast('Perfil actualizado exitosamente 💅', 'success');
            setTimeout(() => setSuccess(false), 3000);
            router.refresh();
        } catch (error: any) {
            showToast(error.message || 'Error al actualizar perfil', 'error');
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
                <h1 className="text-xl font-bold font-serif tracking-tight">Editar Identidad</h1>
            </nav>

            <form onSubmit={handleSubmit} className="px-6 py-10 space-y-10">

                {/* Avatar Section */}
                <section className="flex flex-col items-center gap-6">
                    <div className="relative group">
                        <div className="h-32 w-32 rounded-[40px] overflow-hidden border-4 border-white shadow-soft relative">
                            <img src={profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.full_name}&background=E11D48&color=fff`} className="h-full w-full object-cover" alt="Avatar" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer">
                                <ImageIcon size={24} />
                            </div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-2xl shadow-lg">
                            <Check size={16} />
                        </div>
                    </div>
                    <div>
                        <input
                            name="avatar_url"
                            defaultValue={profile.avatar_url}
                            placeholder="URL de tu imagen"
                            className="w-full text-center bg-transparent text-[10px] font-bold uppercase tracking-widest text-muted-foreground outline-none border-b border-black/5 pb-1 focus:border-primary/30 transition-all"
                        />
                    </div>
                </section>

                {/* Basic Info */}
                <section className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="full_name">
                            Nombre de Marca / Personal
                        </label>
                        <input
                            id="full_name"
                            name="full_name"
                            type="text"
                            defaultValue={profile.full_name}
                            required
                            className="w-full rounded-2xl border border-black/5 bg-white px-5 py-4 text-sm font-medium outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="username">
                            Nombre de Usuario (@glamity.com/username)
                        </label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            defaultValue={profile.username}
                            required
                            className="w-full rounded-2xl border border-black/5 bg-white px-5 py-4 text-sm font-medium outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="bio">
                            Bio Editorial (Tu sello personal)
                        </label>
                        <textarea
                            id="bio"
                            name="bio"
                            rows={4}
                            defaultValue={profile.bio}
                            className="w-full rounded-2xl border border-black/5 bg-white px-5 py-4 text-sm font-medium outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm resize-none text-balance"
                        />
                    </div>
                </section>

                <button
                    type="submit"
                    disabled={saving}
                    className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-primary py-5 text-sm font-bold text-white shadow-lg shadow-primary/25 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                    {saving ? <Loader2 className="animate-spin" size={20} /> : (
                        <div className="flex items-center gap-2">
                            {success ? <Check size={20} /> : <Save size={20} />}
                            <span>{success ? 'Cambios Guardados' : 'Actualizar Identidad'}</span>
                        </div>
                    )}
                </button>
            </form>
        </div>
    );
}
