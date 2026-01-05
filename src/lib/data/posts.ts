export async function getLatestPosts(supabase: any, currentUserId?: string, limit = 20) {
    // Query optimizada: Una sola llamada con agregaciones y join condicional
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            id,
            image_url,
            description,
            created_at,
            professional:professional_id (
                full_name,
                username,
                avatar_url
            ),
            likes:interactions!left(count),
            user_like:interactions!left(user_id)
        `)
        .eq('interactions.type', 'like')
        .eq('user_like.user_id', currentUserId || '')
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) {
        console.error('Error fetching posts:', error);
        return [];
    }

    // Mapear a la estructura esperada por FeedCard
    return posts.map((post: any) => {
        return {
            id: post.id,
            imageUrl: post.image_url,
            professional: {
                name: post.professional.full_name,
                username: post.professional.username,
                avatarUrl: post.professional.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.professional.full_name)}&background=E11D48&color=fff`,
            },
            likes: post.likes?.[0]?.count || 0,
            isLiked: post.user_like?.length > 0,
            description: post.description,
        };
    });
}

export async function getLikedPosts(supabase: any, currentUserId: string) {
    // Query optimizada: Una sola consulta con join directo
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            id,
            image_url,
            description,
            created_at,
            professional:professional_id (
                full_name,
                username,
                avatar_url
            ),
            likes:interactions!left(count),
            user_interaction:interactions!inner(user_id)
        `)
        .eq('interactions.type', 'like')
        .eq('user_interaction.user_id', currentUserId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching liked posts:', error);
        return [];
    }

    // Mapear a la estructura esperada por FeedCard
    return posts.map((post: any) => {
        return {
            id: post.id,
            imageUrl: post.image_url,
            professional: {
                name: post.professional.full_name,
                username: post.professional.username,
                avatarUrl: post.professional.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(post.professional.full_name)}&background=E11D48&color=fff`,
            },
            likes: post.likes?.[0]?.count || 0,
            isLiked: true, // Siempre true porque estamos en la lista de favoritos
            description: post.description,
        };
    });
}
