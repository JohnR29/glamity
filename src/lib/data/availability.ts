export async function getProfessionalAvailability(supabase: any, professionalId: string) {
    const { data, error } = await supabase
        .from('availability')
        .select('*')
        .eq('professional_id', professionalId)
        .order('day_of_week', { ascending: true });

    if (error) {
        console.error('Error fetching availability:', error);
        return [];
    }
    return data;
}

export async function updateAvailability(supabase: any, professionalId: string, availabilityData: {
    day_of_week: number;
    start_time: string;
    end_time: string;
    is_active: boolean;
}[]) {
    // Upsert multiple days at once
    const { data, error } = await supabase
        .from('availability')
        .upsert(
            availabilityData.map(day => ({
                ...day,
                professional_id: professionalId,
            })),
            { onConflict: 'professional_id, day_of_week' }
        )
        .select();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

export async function getActiveWorkingDays(supabase: any, professionalId: string) {
    const { data, error } = await supabase
        .from('availability')
        .select('*')
        .eq('professional_id', professionalId)
        .eq('is_active', true);

    if (error) {
        console.error('Error fetching active working days:', error);
        return [];
    }
    return data;
}
