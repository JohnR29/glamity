import { getCurrentUserProfile } from '@/lib/data/profiles';
import { getProfessionalBookings } from '@/lib/data/bookings';
import { redirect } from 'next/navigation';
import { AgendaCalendar } from './AgendaCalendar';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardAgendaPage() {
    const supabase = await createClient();
    const profile = await getCurrentUserProfile(supabase);

    if (!profile) {
        redirect('/login');
    }

    const bookings = await getProfessionalBookings(supabase, profile.id);

    return <AgendaCalendar initialBookings={bookings} />;
}
