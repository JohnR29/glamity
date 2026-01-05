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

    // 1. Fetch Basic Profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

    if (!profile) {
        notFound();
    }

    // 2. Fetch Details in Parallel
    const [servicesRes, portfolioRes, reviewsRes] = await Promise.all([
        supabase.from('services').select('*').eq('professional_id', profile.id),
        supabase.from('portfolio_items').select('*').eq('professional_id', profile.id).order('created_at', { ascending: false }),
        supabase.from('reviews').select('*').eq('professional_id', profile.id).order('created_at', { ascending: false })
    ]);

    const services = servicesRes.data || [];
    const portfolio = portfolioRes.data || [];
    const reviews = reviewsRes.data || [];

    const { data: { user: currentUser } } = await supabase.auth.getUser();
    const isOwner = currentUser?.id === profile.id;

    return (
        <ProfileView
            profile={profile}
            services={services}
            portfolio={portfolio}
            reviews={reviews}
            isOwner={isOwner}
        />
    );
}
