export async function getLatestPosts(supabase: any, currentUserId?: string, limit = 20) {
    // 1. Fetch posts with professional info
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            *,
            professional:professional_id (
                full_name,
                username,
                avatar_url
            )
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) return [];

    // 2. Fetch interaction data for these posts
    const postIds = posts.map((p: any) => p.id);
    const { data: interactions } = await supabase
        .from('interactions')
        .select('post_id, user_id, type')
        .in('post_id', postIds)
        .eq('type', 'like');

    // Mapear el post para que coincida con la estructura de la UI
    return posts.map((post: any) => {
        const postInteractions = interactions?.filter((i: any) => i.post_id === post.id) || [];
        return {
            id: post.id,
            imageUrl: post.image_url,
            professional: {
                name: post.professional.full_name,
                username: post.professional.username,
                avatarUrl: post.professional.avatar_url || `https://ui-avatars.com/api/?name=${post.professional.full_name}&background=E11D48&color=fff`,
            },
            likes: postInteractions.length,
            isLiked: currentUserId ? postInteractions.some((i: any) => i.user_id === currentUserId) : false,
            description: post.description,
        };
    });
}

export async function getLikedPosts(supabase: any, currentUserId: string) {
    // 1. Get IDs of posts liked by this user
    const { data: likedInteractions } = await supabase
        .from('interactions')
        .select('post_id')
        .eq('user_id', currentUserId)
        .eq('type', 'like');

    if (!likedInteractions || likedInteractions.length === 0) return [];

    const postIds = likedInteractions.map((i: any) => i.post_id);

    // 2. Fetch those posts with details (reuse logic essentially)
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            *,
            professional:professional_id (
                full_name,
                username,
                avatar_url
            )
        `)
        .in('id', postIds)
        .order('created_at', { ascending: false });

    if (error) return [];

    // 3. Fetch total likes for these posts to show correct count
    const { data: allInteractions } = await supabase
        .from('interactions')
        .select('post_id, user_id, type')
        .in('post_id', postIds)
        .eq('type', 'like');

    // Mapear
    return posts.map((post: any) => {
        const postInteractions = allInteractions?.filter((i: any) => i.post_id === post.id) || [];
        return {
            id: post.id,
            imageUrl: post.image_url,
            professional: {
                name: post.professional.full_name,
                username: post.professional.username,
                avatarUrl: post.professional.avatar_url || `https://ui-avatars.com/api/?name=${post.professional.full_name}&background=E11D48&color=fff`,
            },
            likes: postInteractions.length,
            // Since we are fetching only posts liked by currentUserId, isLiked is always true
            isLiked: true,
            description: post.description,
        };
    });
}
