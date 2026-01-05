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
    
    // Hydrate from props - check if comment includes aggregation data
    const initialLikesCount = comment.comment_likes?.[0]?.count || 0;
    const initialLiked = comment.user_like?.length > 0;
    
    const [liked, setLiked] = useState(initialLiked);
    const [likesCount, setLikesCount] = useState(initialLikesCount);

    const handleLike = async () => {
        if (!currentUserId) {
            showToast('Inicia sesión para dar me gusta', 'info');
            return;
        }

        const newLiked = !liked;
        setLiked(newLiked);
        setLikesCount((prev: number) => newLiked ? prev + 1 : prev - 1);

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
            setLikesCount((prev: number) => !newLiked ? prev + 1 : prev - 1);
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
