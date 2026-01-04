import { createClient } from '@/lib/supabase/server';
import { ExploreClient } from './ExploreClient';

export default async function ExplorePage() {
    const supabase = await createClient();

    const { data: professionals } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'professional')
        .limit(10);

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20 px-6">
            <ExploreClient initialProfessionals={professionals || []} />
        </div>
    );
}
