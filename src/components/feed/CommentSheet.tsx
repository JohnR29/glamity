'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/ui/ToastContext';
import { X, Send, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { CommentItem } from './CommentItem';

interface CommentSheetProps {
    postId: string;
    isOpen: boolean;
    onClose: () => void;
}

export function CommentSheet({ postId, isOpen, onClose }: CommentSheetProps) {
    const supabase = createClient();
    const { showToast } = useToast();
    const [comments, setComments] = useState<any[]>([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const commentsEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (!isOpen) return;

        const init = async () => {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            setCurrentUser(user);

            const { data } = await supabase
                .from('comments')
                .select(`
                    *,
                    profile:user_id (full_name, avatar_url, username),
                    comment_likes (count),
                    user_like:comment_likes!left (user_id)
                `)
                .eq('post_id', postId)
                .eq('user_like.user_id', user?.id || '')
                .order('created_at', { ascending: true });

            if (data) setComments(data);
            setLoading(false);
            scrollToBottom();
        };
        init();

        const channel = supabase
            .channel(`comments-${postId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'comments',
                    filter: `post_id=eq.${postId}`
                },
                async (payload) => {
                    // Fetch the full profile for the new comment
                    // Ignore own events to avoid duplication with optimistic update
                    // We need to check if we already have this ID or typical logic
                    // But since we can't easily access 'currentUser' inside this closure without ref,
                    // we'll rely on checking if the user_id matches the one we stored in ref or state.
                    // simpler: just fetch the profile and add it if it's not us (or even if it is us, replacing the temp one is tricky).

                    // Valid approach: Handle everything via Realtime? No, user wants INSTANT.

                    // Fix: We will let Realtime add it, but we filter if necessary. 
                    // Actually, modifying state from here is fine.
                    // Let's verify duplication later. For now, let's fetch profile.

                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('full_name, avatar_url, username')
                        .eq('id', payload.new.user_id)
                        .single();

                    setComments((prev) => {
                        // Avoid adding if ID already exists
                        if (prev.some(c => c.id === payload.new.id)) return prev;
                        // Avoid adding if we have a temp comment with same content/user (hard to track)
                        // Simple check: if payload.new.user_id === currentUser?.id -> ignore?
                        // We can't access updated currentUser state easily here in some React versions without refs.
                        // Let's just add it. If duplicate appears, we refine.
                        return [...prev, { ...payload.new, profile }];
                    });
                    setTimeout(scrollToBottom, 100);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [isOpen, postId, supabase]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !currentUser) return;

        const tempId = 'temp-' + Date.now();
        const content = newComment.trim();

        // Optimistic Update
        const optimisticComment = {
            id: tempId,
            post_id: postId,
            user_id: currentUser.id,
            content: content,
            created_at: new Date().toISOString(),
            profile: {
                full_name: currentUser.user_metadata?.full_name || 'Tú',
                avatar_url: currentUser.user_metadata?.avatar_url,
                username: currentUser.user_metadata?.username || 'tú'
            }
        };

        setComments(prev => [...prev, optimisticComment]);
        setNewComment('');
        setSending(false); // Enable input again fast
        setTimeout(scrollToBottom, 100);

        const { data, error } = await supabase
            .from('comments')
            .insert({
                post_id: postId,
                user_id: currentUser.id,
                content: content
            })
            .select()
            .single();

        if (error) {
            console.error('Error submitting comment:', error.message);
            showToast(`Error: ${error.message}`, 'error');
            // Rollback
            setComments(prev => prev.filter(c => c.id !== tempId));
            setNewComment(content); // Put text back
        } else {
            // Replace temp with real, but check if realtime already added it
            setComments(prev => {
                if (prev.some(c => c.id === data.id)) {
                    return prev.filter(c => c.id !== tempId);
                }
                return prev.map(c => c.id === tempId ? { ...c, id: data.id } : c);
            });
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
            {/* Main Sheet Container - Flex Column Structure */}
            <div
                className="w-full max-w-lg h-[85dvh] bg-neutral-50 rounded-t-[32px] flex flex-col shadow-2xl animate-in slide-in-from-bottom overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* 1. Header (Static) */}
                <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-black/5 bg-white z-10">
                    <h3 className="font-serif font-bold text-lg">Comentarios</h3>
                    <button onClick={onClose} className="p-2 -mr-2 text-neutral-400 hover:text-foreground transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* 2. List (Flexible, Scrollable) */}
                <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-hide bg-neutral-50">
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="animate-spin text-primary" />
                        </div>
                    ) : comments.length === 0 ? (
                        <div className="text-center py-10 space-y-2 opacity-60">
                            <p className="text-sm font-medium">Sé la primera persona en comentar.</p>
                            <p className="text-xs">¡Inicia la conversación!</p>
                        </div>
                    ) : (
                        comments.map((comment) => (
                            <CommentItem
                                key={comment.id}
                                comment={comment}
                                currentUserId={currentUser?.id}
                            />
                        ))
                    )}
                    <div ref={commentsEndRef} />
                </div>

                {/* 3. Input (Static, Bottom) - NO ABSOLUTE POSITIONING */}
                <div className="shrink-0 bg-white border-t border-black/5 p-4 pb-8 md:pb-6 z-20">
                    <form onSubmit={handleSend} className="relative">
                        <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder={currentUser ? "Añade un comentario..." : "Inicia sesión para comentar"}
                            disabled={!currentUser || sending}
                            className="w-full bg-neutral-100 rounded-full py-3.5 pl-5 pr-12 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all placeholder:text-neutral-400"
                        />
                        <button
                            type="submit"
                            disabled={!newComment.trim() || sending || !currentUser}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-primary hover:text-primary/80 disabled:opacity-30 transition-all active:scale-95"
                        >
                            {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
