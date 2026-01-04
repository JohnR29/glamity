import { getCurrentUserProfile } from '@/lib/data/profiles';
import { getProfessionalAvailability } from '@/lib/data/availability';
import { redirect } from 'next/navigation';
import { AgendaEditor } from './AgendaEditor';
import { createClient } from '@/lib/supabase/server';

const DAYS = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
];

export default async function DashboardAgendaSettingsPage() {
    const supabase = await createClient();
    const profile = await getCurrentUserProfile(supabase);

    if (!profile) {
        redirect('/login');
    }

    const data = await getProfessionalAvailability(supabase, profile.id);

    // Initialize default if empty
    const initialAvailability = DAYS.map((_, i) => {
        const existing = data.find((d: any) => d.day_of_week === i);
        return existing || {
            day_of_week: i,
            start_time: '09:00',
            end_time: '18:00',
            is_active: i !== 0 && i !== 6
        };
    });

    return <AgendaEditor userId={profile.id} initialAvailability={initialAvailability} />;
}
