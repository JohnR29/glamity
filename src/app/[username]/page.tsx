import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProfileView } from './ProfileClient';
import { Suspense } from 'react';
import { ProfileSkeleton } from '@/components/profile/ProfileSkeleton';

interface ProfilePageProps {
    params: Promise<{
        username: string;
    }>;
}

export default async function ProfilePage({ params }: ProfilePageProps) {
    const { username } = await params;

    return (
        <Suspense fallback={<ProfileSkeleton />}>
            <ProfileLoader username={username} />
        </Suspense>
    );
}

async function ProfileLoader({ username }: { username: string }) {
    const supabase = await createClient();

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

    if (!profile) {
        notFound();
    }

    const { data: services } = await supabase
        .from('services')
        .select('*')
        .eq('professional_id', profile.id);

    return <ProfileView profile={profile} services={services || []} />;
}
