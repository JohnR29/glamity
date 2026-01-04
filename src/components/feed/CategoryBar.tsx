'use client';

import { cn } from '@/lib/utils';
import { useState } from 'react';

const CATEGORIES = [
    { id: 'all', label: 'Todo' },
    { id: 'nails', label: 'Uñas' },
    { id: 'lashes', label: 'Pestañas' },
    { id: 'brows', label: 'Cejas' },
    { id: 'makeup', label: 'Maquillaje' },
    { id: 'hair', label: 'Cabello' },
    { id: 'skin', label: 'Piel' },
];

export function CategoryBar() {
    const [active, setActive] = useState('all');

    return (
        <div className="sticky top-[72px] z-30 bg-background/60 backdrop-blur-xl border-b border-black/5 py-4 overflow-x-auto no-scrollbar">
            <div className="flex gap-3 px-6 mx-auto max-w-lg min-w-max">
                {CATEGORIES.map((cat) => {
                    const isActive = active === cat.id;
                    return (
                        <button
                            key={cat.id}
                            onClick={() => setActive(cat.id)}
                            className={cn(
                                "px-5 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all",
                                isActive
                                    ? "bg-primary text-white shadow-lg shadow-primary/20 scale-105"
                                    : "bg-white border border-black/5 text-muted-foreground hover:bg-black/5"
                            )}
                        >
                            {cat.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
