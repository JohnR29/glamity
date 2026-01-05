'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Camera, Loader2, Check } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/ToastContext';

export default function NewPostPage() {
    const supabase = createClient();
    const { showToast } = useToast();
    const router = useRouter();
    const [uploading, setUploading] = useState(false);
    const [description, setDescription] = useState('');
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleUpload = async () => {
        if (!image) return;
        setUploading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // 1. Upload to Supabase Storage
            const fileExt = image.name.split('.').pop();
            const fileName = `${user.id}/${Date.now()}.${fileExt}`;
            const { data: storageData, error: storageError } = await supabase.storage
                .from('portfolio')
                .upload(fileName, image);

            if (storageError) throw storageError;

            const { data: { publicUrl } } = supabase.storage
                .from('portfolio')
                .getPublicUrl(fileName);

            // 2. Create post in Database
            const { error: dbError } = await supabase
                .from('posts')
                .insert([
                    {
                        professional_id: user.id,
                        image_url: publicUrl,
                        description: description
                    }
                ]);

            if (dbError) throw dbError;

            showToast('Publicación creada exitosamente 🎉', 'success');
            router.push('/dashboard');
        } catch (error: any) {
            showToast(error.message || 'Error al crear publicación', 'error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <nav className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex items-center gap-4 border-b border-black/5">
                <Link href="/dashboard" className="p-2 rounded-full hover:bg-black/5 transition-colors text-muted-foreground">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-xl font-bold font-serif tracking-tight">Nueva Publicación</h1>
            </nav>

            <div className="px-6 py-10 space-y-8">
                <div className="space-y-4">
                    <label className="block text-sm font-bold text-foreground">Foto del trabajo</label>
                    <div
                        onClick={() => document.getElementById('image-upload')?.click()}
                        className="aspect-[4/5] w-full rounded-[40px] border-2 border-dashed border-neutral-200 bg-white flex flex-col items-center justify-center cursor-pointer overflow-hidden group hover:border-primary/20 transition-all"
                    >
                        {preview ? (
                            <img src={preview} className="h-full w-full object-cover" alt="Preview" />
                        ) : (
                            <>
                                <div className="p-5 rounded-full bg-neutral-50 text-neutral-400 group-hover:text-primary transition-colors">
                                    <Camera size={32} />
                                </div>
                                <p className="mt-4 text-xs font-bold text-muted-foreground uppercase tracking-widest">Click para subir foto</p>
                            </>
                        )}
                        <input
                            id="image-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageChange}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-bold text-foreground">Comentario (Opcional)</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe tu trabajo..."
                        className="w-full bg-white border border-black/5 rounded-3xl p-5 text-sm outline-none focus:border-primary/20 min-h-[120px] shadow-sm"
                    />
                </div>

                <button
                    disabled={!image || uploading}
                    onClick={handleUpload}
                    className="w-full bg-primary py-5 rounded-full text-white font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                    {uploading ? <Loader2 className="animate-spin" /> : <Check size={18} />}
                    <span>Publicar en mi Muro</span>
                </button>
            </div>
        </div>
    );
}
