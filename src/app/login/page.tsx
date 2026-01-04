import { AuthForm } from '@/components/auth/AuthForm'

export default function LoginPage() {
    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-neutral-50 px-6 py-12">
            {/* Background Mesh Gradients */}
            <div className="absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-primary/10 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] h-[40%] w-[40%] rounded-full bg-accent/20 blur-[120px]" />
            <div className="absolute top-[20%] right-[10%] h-[20%] w-[20%] rounded-full bg-primary/5 blur-[80px]" />

            <div className="relative z-10 w-full flex justify-center animate-in fade-in zoom-in duration-1000">
                <AuthForm />
            </div>
        </main>
    );
}
