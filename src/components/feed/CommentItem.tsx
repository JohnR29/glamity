'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastContext';

interface CommentItemProps {
    comment: any;
    currentUserId?: string;
}

export function CommentItem({ comment, currentUserId }: CommentItemProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    // Assuming backend returns a field 'is_liked_by_user' or we fetch it. 
    // For now, let's assume we might need to fetch it or it's passed.
    // To simplify for MVP, we'll start with false or require a join.
    // A better approach for list efficiency is fetching "liked" status with the list.
    // For MVP phase 5, let's implement the toggle logic optimistically 
    // but default to false if we don't have the status yet, or fetch it on mount.

    // Actually, to make it robust, we should probably fetch the like status if not present,
    // but doing N fetches is bad. Better to handle it in the main query in CommentSheet if possible.
    // But since we are doing client side mostly:
    // We will do a simple fetch on mount if interaction is needed, OR just allow toggling if we want to be fast.

    // Let's rely on Props modification in CommentSheet later if we want to pre-load 'liked'.
    // For this step, I'll set up the local state.

    const [liked, setLiked] = useState(false); // We'd need to hydrate this
    const [likesCount, setLikesCount] = useState(0); // We'd need to hydrate this

    // TODO: Ideally we pass 'likes_count' and 'user_has_liked' from the parent query.
    // Since we didn't add those computed columns yet, I will simulate it 
    // or we can fetch it. Let's start with basic structure.

    const handleLike = async () => {
        if (!currentUserId) {
            showToast('Inicia sesión para dar me gusta', 'info');
            return;
        }

        const newLiked = !liked;
        setLiked(newLiked);
        setLikesCount(prev => newLiked ? prev + 1 : prev - 1);

        try {
            if (newLiked) {
                await supabase.from('comment_likes').insert({
                    comment_id: comment.id,
                    user_id: currentUserId
                });
            } else {
                await supabase.from('comment_likes').delete().match({
                    comment_id: comment.id,
                    user_id: currentUserId
                });
            }
        } catch (error) {
            console.error('Error liking comment:', error);
            setLiked(!newLiked);
            setLikesCount(prev => !newLiked ? prev + 1 : prev - 1);
        }
    };

    return (
        <div className="flex gap-3 group">
            <div className="h-8 w-8 rounded-full overflow-hidden shrink-0 ring-1 ring-black/5">
                <img
                    src={comment.profile?.avatar_url || `https://ui-avatars.com/api/?name=${comment.profile?.full_name || 'User'}`}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                />
            </div>
            <div className="space-y-1 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                        <span className="text-xs font-bold font-serif">{comment.profile?.username || 'Usuario'}</span>
                        <span className="text-[10px] text-muted-foreground">{new Date(comment.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                    <p className="text-sm text-foreground/90 leading-relaxed bg-white p-3 rounded-2xl rounded-tl-none border border-black/5 shadow-sm inline-block">
                        {comment.content}
                    </p>
                    <button
                        onClick={handleLike}
                        className="group/like flex flex-col items-center gap-0.5 pt-1"
                    >
                        <Heart
                            size={14}
                            className={cn(
                                "transition-all",
                                liked ? "fill-primary text-primary" : "text-muted-foreground group-hover/like:text-primary"
                            )}
                        />
                        {likesCount > 0 && (
                            <span className="text-[10px] text-muted-foreground font-medium">{likesCount}</span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
