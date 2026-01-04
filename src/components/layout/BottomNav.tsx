'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Calendar, User, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { icon: Home, label: 'Feed', href: '/' },
    { icon: Search, label: 'Explorar', href: '/explore' },
    { icon: Calendar, label: 'Citas', href: '/bookings' },
    { icon: Heart, label: 'Favoritos', href: '/favorites' },
    { icon: User, label: 'Perfil', href: '/dashboard' },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around glass px-4 py-3 pb-safe-offset-2 md:hidden">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            'relative flex flex-col items-center gap-1.5 transition-all duration-300 active:scale-90',
                            isActive ? 'text-primary' : 'text-muted-foreground/60 hover:text-muted-foreground'
                        )}
                    >
                        <div className={cn(
                            'p-1.5 rounded-xl transition-all',
                            isActive && 'bg-primary/10 shadow-sm'
                        )}>
                            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                        </div>
                        {isActive && (
                            <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-primary animate-in zoom-in duration-300" />
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}
