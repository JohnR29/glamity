export async function getServices(supabase: any, professionalId: string) {
    const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('professional_id', professionalId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching services:', error);
        return [];
    }
    return data;
}

export async function createService(supabase: any, service: {
    name: string;
    description?: string;
    price: number;
    deposit_amount: number;
    duration: number;
}) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
        .from('services')
        .insert([
            {
                ...service,
                professional_id: user.id,
            },
        ])
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

export async function updateService(supabase: any, id: string, updates: any) {
    const { data, error } = await supabase
        .from('services')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

export async function deleteService(supabase: any, id: string) {
    const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);

    if (error) {
        throw new Error(error.message);
    }
    return true;
}
