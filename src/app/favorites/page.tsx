import { createClient } from "@/lib/supabase/server";
import { getLikedPosts } from "@/lib/data/posts";
import { FeedCard } from "@/components/feed/FeedCard";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import Link from "next/link";

export default async function FavoritesPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    const posts = await getLikedPosts(supabase, user.id);

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-neutral-50 pb-20">
            <header className="sticky top-0 z-40 bg-background/60 backdrop-blur-xl px-6 py-6 flex flex-col border-b border-black/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Colección</p>
                <h1 className="text-2xl font-bold text-foreground font-serif tracking-tight">Mis Favoritos</h1>
            </header>

            <div className="space-y-8 py-8 px-0 md:px-0">
                {posts.length === 0 ? (
                    <div className="px-6 text-center py-20 bg-white mx-6 rounded-[40px] border border-black/5 mt-4 space-y-4">
                        <div className="h-16 w-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto text-neutral-300">
                            <Heart size={24} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-foreground">Aún no tienes favoritos</p>
                            <p className="text-xs text-muted-foreground mt-1">Dale "Me gusta" a las publicaciones que te inspiren.</p>
                        </div>
                        <Link href="/" className="inline-block mt-4 text-[10px] font-black uppercase tracking-widest text-primary border-b border-primary/20 pb-0.5">
                            Explorar Feed
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-12">
                        {posts.map((post: any) => (
                            <FeedCard key={post.id} post={post} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
