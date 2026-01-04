export async function getProfessionalBookings(supabase: any, professionalId: string) {
    const { data, error } = await supabase
        .from('bookings')
        .select(`
      *,
      profiles:client_id (full_name, avatar_url),
      services:service_id (name, price, duration)
    `)
        .eq('professional_id', professionalId)
        .order('start_time', { ascending: true });

    if (error) {
        console.error('Error fetching professional bookings:', error);
        return [];
    }
    return data;
}

export async function getClientBookings(supabase: any, clientId: string) {
    const { data, error } = await supabase
        .from('bookings')
        .select(`
      *,
      profiles:professional_id (full_name, avatar_url, username),
      services:service_id (name, price)
    `)
        .eq('client_id', clientId)
        .order('start_time', { ascending: false });

    if (error) {
        console.error('Error fetching client bookings:', error);
        return [];
    }
    return data;
}

export async function createBooking(supabase: any, booking: {
    professional_id: string;
    service_id: string;
    start_time: string;
    end_time: string;
    total_price: number;
}) {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
        .from('bookings')
        .insert([
            {
                ...booking,
                client_id: user.id,
                status: 'pending'
            },
        ])
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

export async function updateBookingStatus(supabase: any, id: string, updates: any) {
    const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

export async function getAvailableSlots(supabase: any, professionalId: string, date: Date, durationMinutes: number) {
    // 1. Get availability for this day of week
    const dayOfWeek = date.getDay();
    const { data: availability } = await supabase
        .from('availability')
        .select('*')
        .eq('professional_id', professionalId)
        .eq('day_of_week', dayOfWeek)
        .eq('is_active', true)
        .single();

    if (!availability) return [];

    // 2. Get existing bookings for this day
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data: existingBookings } = await supabase
        .from('bookings')
        .select('start_time, end_time')
        .eq('professional_id', professionalId)
        .not('status', 'eq', 'cancelled')
        .gte('start_time', startOfDay.toISOString())
        .lte('start_time', endOfDay.toISOString());

    // 3. Generate 30-min interval starting points within working hours
    const slots: string[] = [];
    const [startH, startM] = availability.start_time.split(':').map(Number);
    const [endH, endM] = availability.end_time.split(':').map(Number);

    let current = new Date(date);
    current.setHours(startH, startM, 0, 0);

    const end = new Date(date);
    end.setHours(endH, endM, 0, 0);

    // If looking at today, don't show past slots
    const now = new Date();

    while (current.getTime() + (durationMinutes * 60000) <= end.getTime()) {
        const slotStart = new Date(current);
        const slotEnd = new Date(current.getTime() + (durationMinutes * 60000));

        if (slotStart > now) {
            // Check overlap with existing bookings
            const isOverlap = existingBookings?.some((b: any) => {
                const bStart = new Date(b.start_time);
                const bEnd = new Date(b.end_time);
                return (slotStart < bEnd && slotEnd > bStart);
            });

            if (!isOverlap) {
                slots.push(slotStart.toISOString());
            }
        }

        current.setMinutes(current.getMinutes() + 30);
    }

    return slots;
}
