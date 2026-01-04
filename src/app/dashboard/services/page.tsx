import { getCurrentUserProfile } from '@/lib/data/profiles';
import { getServices } from '@/lib/data/services';
import { redirect } from 'next/navigation';
import { ServicesList } from './ServicesList';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardServicesPage() {
    const supabase = await createClient();
    const profile = await getCurrentUserProfile(supabase);

    if (!profile) {
        redirect('/login');
    }

    const services = await getServices(supabase, profile.id);

    return <ServicesList initialServices={services} />;
}
