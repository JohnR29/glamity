'use client'

import { useState } from 'react'
import { login, signup } from '@/app/auth/actions'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export function AuthForm() {
    const [mode, setMode] = useState<'login' | 'signup'>('login')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData(event.currentTarget)
        const result = mode === 'login' ? await login(formData) : await signup(formData)

        if (result?.error) {
            setError(result.error)
            setLoading(false)
        }
    }

    return (
        <div className="w-full max-w-sm space-y-10 px-6 py-12 bg-white rounded-3xl shadow-soft border border-neutral-100">
            <div className="space-y-3 text-center">
                <h1 className="text-4xl font-bold tracking-tight text-primary font-serif">Glamity</h1>
                <p className="text-sm text-balance text-muted-foreground font-medium tracking-tight px-4">
                    {mode === 'login'
                        ? 'Bienvenida de nuevo. Introduce tus datos.'
                        : 'Crea tu cuenta editorial hoy mismo.'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {mode === 'signup' && (
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="fullName">
                            Nombre Completo
                        </label>
                        <input
                            id="fullName"
                            name="fullName"
                            type="text"
                            placeholder="Sofia Pérez"
                            required
                            className="w-full rounded-2xl border border-neutral-100 bg-background px-4 py-3.5 text-sm outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm"
                        />
                    </div>
                )}

                <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="email">
                        Correo Electrónico
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="hola@glamity.com"
                        required
                        className="w-full rounded-2xl border border-neutral-100 bg-background px-4 py-3.5 text-sm outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground ml-1" htmlFor="password">
                        Contraseña
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="••••••••"
                        required
                        className="w-full rounded-2xl border border-neutral-100 bg-background px-4 py-3.5 text-sm outline-none transition-all focus:border-primary/50 focus:ring-4 focus:ring-primary/5 shadow-sm"
                    />
                </div>

                {error && (
                    <div className="rounded-xl bg-destructive/10 p-3">
                        <p className="text-xs font-semibold text-destructive text-center leading-tight">{error}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="group relative flex w-full items-center justify-center overflow-hidden rounded-full bg-primary py-4 text-sm font-bold text-primary-foreground shadow-lg transition-all hover:shadow-primary/25 active:scale-[0.98] disabled:opacity-50"
                >
                    <span className="relative z-10">
                        {loading ? <Loader2 className="animate-spin" size={20} /> : mode === 'login' ? 'Iniciar Sesión' : 'Comenzar Ahora'}
                    </span>
                    <div className="absolute inset-0 bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
            </form>

            <div className="text-center pt-2">
                <button
                    onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                    className="text-xs font-bold uppercase tracking-widest text-muted-foreground transition-all hover:text-primary"
                >
                    {mode === 'login'
                        ? '¿Aún no eres parte? Regístrate'
                        : '¿Ya eres miembro? Accede'}
                </button>
            </div>
        </div>
    )
}
