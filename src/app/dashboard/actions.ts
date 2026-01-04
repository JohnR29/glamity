'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function upgradeToProfessional(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    // Update role in profiles table
    const { error } = await supabase
        .from('profiles')
        .update({ role: 'professional' })
        .eq('id', user.id)

    if (error) {
        console.error('Error upgrading profile:', error)
        return
    }

    // Also update metadata if needed, though RLS relies on profile table usually
    await supabase.auth.updateUser({
        data: { role: 'professional' }
    })

    revalidatePath('/', 'layout')
}
