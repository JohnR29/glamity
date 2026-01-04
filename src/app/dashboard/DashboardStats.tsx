import { TrendingUp, Calendar as CalendarIcon, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/server';

interface DashboardStatsProps {
    professionalId: string;
}

export default async function DashboardStats({ professionalId }: DashboardStatsProps) {
    const supabase = await createClient();

    // Fetch Real Stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const { data: todayBookings } = await supabase
        .from('bookings')
        .select('id')
        .eq('professional_id', professionalId)
        .gte('start_time', today.toISOString())
        .neq('status', 'cancelled');

    const { data: monthBookings } = await supabase
        .from('bookings')
        .select('total_price')
        .eq('professional_id', professionalId)
        .gte('start_time', firstDayOfMonth.toISOString())
        .eq('status', 'confirmed'); // Only count confirmed/paid for revenue

    const { data: reviews } = await supabase
        .from('reviews')
        .select('rating')
        .eq('professional_id', professionalId);

    const revenue = monthBookings?.reduce((acc: number, b: any) => acc + b.total_price, 0) || 0;
    const avgRating = reviews && reviews.length > 0
        ? (reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';

    const stats = [
        { label: 'Citas Hoy', count: (todayBookings?.length || 0).toString(), icon: CalendarIcon, color: 'text-primary' },
        { label: 'Ingresos Mes', count: `$${(revenue / 1000).toFixed(0)}k`, icon: TrendingUp, color: 'text-green-600' },
        { label: 'Rating', count: avgRating, icon: Star, color: 'text-accent' },
    ];

    return (
        <section className="grid grid-cols-3 gap-4">
            {stats.map((stat) => (
                <div key={stat.label} className="bg-white rounded-3xl border border-black/5 p-4 text-center shadow-soft">
                    <stat.icon size={20} className={cn("mx-auto mb-2", stat.color)} />
                    <div className="text-xl font-bold font-serif">{stat.count}</div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground pt-1">{stat.label}</div>
                </div>
            ))}
        </section>
    );
}
