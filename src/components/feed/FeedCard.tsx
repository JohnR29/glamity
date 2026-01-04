'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastContext';

interface FeedCardProps {
    post: {
        id: string;
        imageUrl: string;
        professional: {
            name: string;
            username: string;
            avatarUrl: string;
        };
        likes: number;
        isLiked?: boolean;
        description: string;
    };
}

import { CommentSheet } from './CommentSheet';

export function FeedCard({ post }: FeedCardProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [liked, setLiked] = useState(post.isLiked || false);
    const [likesCount, setLikesCount] = useState(post.likes);
    const [isCommentsOpen, setIsCommentsOpen] = useState(false);

    const handleLike = async () => {
        // ... (rest of handleLike logic is same)
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            showToast('Inicia sesión para dar me gusta ✨', 'info');
            return;
        }

        const newLikedState = !liked;
        setLiked(newLikedState);
        setLikesCount((prev: number) => newLikedState ? prev + 1 : prev - 1);

        try {
            if (newLikedState) {
                await supabase.from('interactions').insert({
                    post_id: post.id,
                    user_id: user.id,
                    type: 'like'
                });
            } else {
                await supabase.from('interactions').delete().match({
                    post_id: post.id,
                    user_id: user.id,
                    type: 'like'
                });
            }
        } catch (error) {
            console.error('Error toggling like:', error);
            setLiked(!newLikedState);
            setLikesCount((prev: number) => !newLikedState ? prev + 1 : prev - 1);
        }
    };

    return (
        <article className="overflow-hidden bg-white shadow-soft transition-all md:rounded-2xl md:border md:border-black/5">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3">
                <Link href={`/${post.professional.username}`} className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-full ring-2 ring-primary/10 transition-all hover:ring-primary/30">
                        {post.professional.avatarUrl && (
                            <img src={post.professional.avatarUrl} alt={post.professional.name} className="h-full w-full object-cover" />
                        )}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-serif text-sm font-bold tracking-tight text-foreground">{post.professional.name}</span>
                        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">@{post.professional.username}</span>
                    </div>
                </Link>
                <button className="rounded-full p-2 text-muted-foreground/60 transition-colors hover:bg-black/5 hover:text-foreground">
                    <MoreHorizontal size={20} />
                </button>
            </div>

            {/* Image */}
            <div className="relative aspect-[4/5] bg-muted/30 overflow-hidden">
                <img
                    src={post.imageUrl}
                    alt={post.description}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
            </div>

            {/* Actions */}
            <div className="px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-5">
                        <button
                            onClick={handleLike}
                            className={cn(
                                "transition-all duration-300 hover:scale-110 active:scale-90",
                                liked ? "text-primary" : "text-foreground hover:text-primary"
                            )}
                        >
                            <Heart
                                size={24}
                                strokeWidth={2}
                                fill={liked ? "currentColor" : "none"}
                                className={cn(liked && "animate-in zoom-in-75 duration-300")}
                            />
                        </button>
                        <button
                            onClick={() => setIsCommentsOpen(true)}
                            className="transition-all hover:scale-110 active:scale-90 hover:text-primary"
                        >
                            <MessageCircle size={24} strokeWidth={2} />
                        </button>
                        <button
                            onClick={async () => {
                                try {
                                    if (navigator.share) {
                                        await navigator.share({
                                            title: `Post de ${post.professional.name} en Glamity`,
                                            text: post.description,
                                            url: window.location.href
                                        });
                                    } else {
                                        await navigator.clipboard.writeText(window.location.href);
                                        showToast('Enlace copiado al portapapeles 📋', 'success');
                                    }
                                } catch (err) {
                                    console.log('Error sharing:', err);
                                }
                            }}
                            className="transition-all hover:scale-110 active:scale-90 hover:text-primary"
                        >
                            <Share2 size={24} strokeWidth={2} />
                        </button>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-sm font-bold tracking-tight">{likesCount.toLocaleString()}</span>
                        <span className="text-[10px] uppercase tracking-tighter text-muted-foreground">Appreciations</span>
                    </div>
                </div>

                {/* Description */}
                <p className="text-sm leading-relaxed text-foreground/90 text-balance">
                    <span className="font-bold mr-2 text-foreground">@{post.professional.username}</span>
                    {post.description}
                </p>
            </div>

            <CommentSheet
                postId={post.id}
                isOpen={isCommentsOpen}
                onClose={() => setIsCommentsOpen(false)}
            />
        </article>
    );
}
