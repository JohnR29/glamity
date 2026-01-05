'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastContext';
import { X, Save, Loader2 } from 'lucide-react';

interface EditProfileSheetProps {
    isOpen: boolean;
    onClose: () => void;
    profile: any;
}

export function EditProfileSheet({ isOpen, onClose, profile }: EditProfileSheetProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        full_name: profile.full_name || '',
        bio: profile.bio || '',
        location: profile.location || '',
        years_experience: profile.years_experience || 0,
        specialties: profile.specialties?.join(', ') || '' // Handle array as comma string
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Process specialties from string to array
            const specialtiesArray = formData.specialties
                .split(',')
                .map((s: string) => s.trim())
                .filter((s: string) => s.length > 0);

            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: formData.full_name,
                    bio: formData.bio,
                    location: formData.location,
                    years_experience: parseInt(formData.years_experience.toString()) || 0,
                    specialties: specialtiesArray
                })
                .eq('id', profile.id);

            if (error) throw error;

            showToast('Perfil actualizado con éxito', 'success');

            // Refresh page to show changes
            window.location.reload();
            // In a more complex app we would use a router.refresh() 
            // or callback to update parent state without reload.

        } catch (error: any) {
            console.error('Error updating profile:', error);
            showToast(`Error: ${error.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
            <div
                className="w-full max-w-lg h-[85dvh] bg-white rounded-t-[32px] flex flex-col shadow-2xl animate-in slide-in-from-bottom overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-black/5 bg-white z-10 shrink-0">
                    <h3 className="font-serif font-bold text-lg">Editar Perfil</h3>
                    <button onClick={onClose} className="p-2 -mr-2 text-neutral-400 hover:text-foreground transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Form Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Nombre Completo</label>
                        <input
                            type="text"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                            placeholder="Tu nombre profesional"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Bio / Sobre ti</label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={4}
                            className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none font-medium"
                            placeholder="Cuenta tu historia, experiencia y pasión..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Ubicación</label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                                placeholder="Ciudad, Comuna"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Años Exp.</label>
                            <input
                                type="number"
                                name="years_experience"
                                value={formData.years_experience}
                                onChange={handleChange}
                                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                                placeholder="Ej: 3"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Especialidades</label>
                        <input
                            type="text"
                            name="specialties"
                            value={formData.specialties}
                            onChange={handleChange}
                            className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                            placeholder="Uñas, Pestañas, Cejas (separado por comas)"
                        />
                        <p className="text-xs text-muted-foreground px-1">Separa tus especialidades con comas.</p>
                    </div>

                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-black/5 bg-neutral-50 shrink-0">
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                        <span>Guardar Cambios</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
