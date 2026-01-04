export async function getProfile(supabase: any, id: string) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching profile:', error.message, error.details, error.hint);
        return null;
    }
    return data;
}

export async function getProfileByUsername(supabase: any, username: string) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

    if (error) {
        console.error('Error fetching profile by username:', error);
        return null;
    }
    return data;
}

export async function updateProfile(supabase: any, id: string, updates: any) {
    const { data, error } = await supabase
        .from('profiles')
        .update({
            ...updates,
            updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

export async function getCurrentUserProfile(supabase: any) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    return getProfile(supabase, user.id);
}
