'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { X, CheckCircle2, AlertCircle, Info, Loader2 } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info' | 'loading';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type?: ToastType) => void;
    hideToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const hideToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((message: string, type: ToastType = 'success') => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts((prev) => [...prev, { id, message, type }]);

        if (type !== 'loading') {
            setTimeout(() => {
                hideToast(id);
            }, 3000);
        }
    }, [hideToast]);

    return (
        <ToastContext.Provider value={{ showToast, hideToast }}>
            {children}
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-full max-w-xs px-4">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={cn(
                            "glass-dark p-4 rounded-2xl flex items-center gap-3 shadow-xl animate-in slide-in-from-bottom-5 fade-in duration-300",
                            toast.type === 'success' && "border-green-500/20 bg-green-50/10",
                            toast.type === 'error' && "border-red-500/20 bg-red-50/10",
                            toast.type === 'info' && "border-blue-500/20 bg-blue-50/10",
                            toast.type === 'loading' && "border-primary/20 bg-primary/10"
                        )}
                    >
                        <div className={cn(
                            "p-2 rounded-full",
                            toast.type === 'success' && "bg-green-500/20 text-green-500",
                            toast.type === 'error' && "bg-red-500/20 text-red-500",
                            toast.type === 'info' && "bg-blue-500/20 text-blue-500",
                            toast.type === 'loading' && "bg-primary/20 text-primary"
                        )}>
                            {toast.type === 'success' && <CheckCircle2 size={16} />}
                            {toast.type === 'error' && <AlertCircle size={16} />}
                            {toast.type === 'info' && <Info size={16} />}
                            {toast.type === 'loading' && <Loader2 size={16} className="animate-spin" />}
                        </div>
                        <p className="text-xs font-bold text-foreground flex-1">{toast.message}</p>
                        <button
                            onClick={() => hideToast(toast.id)}
                            className="p-1 rounded-full hover:bg-black/5 text-muted-foreground"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};
