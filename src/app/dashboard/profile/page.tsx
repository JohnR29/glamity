import { getCurrentUserProfile } from '@/lib/data/profiles';
import { redirect } from 'next/navigation';
import { ProfileEditor } from './ProfileEditor';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardProfilePage() {
    const supabase = await createClient();
    const profile = await getCurrentUserProfile(supabase);

    if (!profile) {
        redirect('/login');
    }

    return <ProfileEditor initialProfile={profile} />;
}
