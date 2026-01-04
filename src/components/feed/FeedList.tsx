import { createClient } from "@/lib/supabase/server";
import { getLatestPosts } from "@/lib/data/posts";
import { FeedCard } from "@/components/feed/FeedCard";

export default async function FeedList() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const posts = await getLatestPosts(supabase, user?.id);

    return (
        <div className="space-y-12 py-8 px-0 md:px-0">
            {posts.length === 0 ? (
                <div className="px-6 text-center py-20">
                    <p className="text-muted-foreground font-medium">No hay publicaciones nuevas todavía.</p>
                </div>
            ) : (
                posts.map((post: any) => (
                    <FeedCard key={post.id} post={post} />
                ))
            )}
        </div>
    );
}
