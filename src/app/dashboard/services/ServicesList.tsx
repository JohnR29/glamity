'use client';

import { useState } from 'react';
import { createService, updateService, deleteService } from '@/lib/data/services';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Plus, Loader2, Trash2, Edit3, X, Check, CreditCard, Clock, Tag } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/ToastContext';

interface ServicesListProps {
    initialServices: any[];
}

export function ServicesList({ initialServices }: ServicesListProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [services, setServices] = useState<any[]>(initialServices);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingService, setEditingService] = useState<any>(null);
    const [processing, setProcessing] = useState(false);
    const router = useRouter();

    async function handleSave(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setProcessing(true);

        try {
            const formData = new FormData(e.currentTarget);
            const serviceData = {
                name: formData.get('name') as string,
                description: formData.get('description') as string,
                price: parseInt(formData.get('price') as string),
                deposit_amount: parseInt(formData.get('deposit_amount') as string),
                duration: parseInt(formData.get('duration') as string),
            };

            if (editingService) {
                const updated = await updateService(supabase, editingService.id, serviceData);
                setServices(services.map(s => s.id === updated.id ? updated : s));
            } else {
                const created = await createService(supabase, serviceData);
                setServices([created, ...services]);
            }
            setIsEditorOpen(false);
            setEditingService(null);
            router.refresh();
        } catch (error: any) {
            showToast(error.message || 'Error al guardar servicio', 'error');
        } finally {
            setProcessing(false);
        }
    }

    async function handleDelete(id: string) {
        if (!window.confirm('¿Estás seguro de eliminar este servicio?')) return;
        try {
            await deleteService(supabase, id);
            setServices(services.filter(s => s.id !== id));
            showToast('Servicio eliminado exitosamente', 'success');
            router.refresh();
        } catch (error: any) {
            showToast(error.message || 'Error al eliminar servicio', 'error');
        }
    }

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <nav className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex items-center justify-between border-b border-black/5">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground text-foreground">
                        <ArrowLeft size={20} />
                    </Link>
                    <h1 className="text-xl font-bold font-serif tracking-tight">Catálogo de Servicios</h1>
                </div>
                <button
                    onClick={() => { setEditingService(null); setIsEditorOpen(true); }}
                    className="p-2.5 rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                >
                    <Plus size={20} />
                </button>
            </nav>

            <div className="px-6 py-8 space-y-6">
                {services.length === 0 ? (
                    <div className="text-center py-20 px-8 bg-white rounded-[40px] border border-dashed border-neutral-200">
                        <div className="h-16 w-16 bg-neutral-50 rounded-3xl flex items-center justify-center mx-auto mb-4 text-neutral-300">
                            <Tag size={32} />
                        </div>
                        <p className="text-sm font-bold text-neutral-400">¿Aún no tienes servicios?</p>
                        <p className="text-xs text-neutral-400 mt-1">Crea tu primer servicio para empezar a recibir citas.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {services.map((service) => (
                            <div key={service.id} className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm group">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-foreground text-sm">{service.name}</h3>
                                        <p className="text-xs text-muted-foreground line-clamp-1">{service.description || 'Sin descripción'}</p>
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => { setEditingService(service); setIsEditorOpen(true); }}
                                            className="p-2 rounded-full hover:bg-neutral-50 text-neutral-400 hover:text-primary transition-all"
                                        >
                                            <Edit3 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(service.id)}
                                            className="p-2 rounded-full hover:bg-red-50 text-neutral-400 hover:text-red-500 transition-all"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 pt-4 border-t border-black/5">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                                        <CreditCard size={14} className="text-primary" />
                                        <span>${service.price.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                        <Clock size={14} />
                                        <span>{service.duration} min</span>
                                    </div>
                                    <div className="ml-auto text-[10px] font-black uppercase tracking-widest text-primary/80">
                                        Abono ${service.deposit_amount.toLocaleString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {isEditorOpen && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsEditorOpen(false)} />
                    <div className="relative w-full max-w-lg bg-white rounded-t-[40px] sm:rounded-[40px] p-8 pb-safe shadow-2xl animate-in slide-in-from-bottom duration-500">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold font-serif tracking-tight">
                                {editingService ? 'Editar Servicio' : 'Nuevo Servicio'}
                            </h2>
                            <button onClick={() => setIsEditorOpen(false)} className="p-2 rounded-full border border-black/5 text-muted-foreground">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Nombre</label>
                                <input name="name" defaultValue={editingService?.name} required className="w-full rounded-2xl border border-black/5 bg-neutral-50 px-5 py-4 text-sm font-bold outline-none focus:ring-4 focus:ring-primary/5 transition-all" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Precio Total ($)</label>
                                    <input name="price" type="number" defaultValue={editingService?.price} required className="w-full rounded-2xl border border-black/5 bg-neutral-50 px-5 py-4 text-sm font-bold outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Abono Inicial ($)</label>
                                    <input name="deposit_amount" type="number" defaultValue={editingService?.deposit_amount || 5000} required className="w-full rounded-2xl border border-black/5 bg-neutral-50 px-5 py-4 text-sm font-bold outline-none" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Duración (Minutos)</label>
                                <select name="duration" defaultValue={editingService?.duration || 60} className="w-full rounded-2xl border border-black/5 bg-neutral-50 px-5 py-4 text-sm font-bold outline-none">
                                    <option value="30">30 min</option>
                                    <option value="60">60 min</option>
                                    <option value="90">90 min</option>
                                    <option value="120">120 min</option>
                                    <option value="150">150 min</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-primary py-5 rounded-full text-white font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-3 transition-all active:scale-95"
                            >
                                {processing ? <Loader2 className="animate-spin" /> : <Check size={20} />}
                                <span>{editingService ? 'Guardar Cambios' : 'Crear Servicio'}</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
