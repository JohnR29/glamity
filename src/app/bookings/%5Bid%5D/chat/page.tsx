'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, Send, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/ToastContext';

export default function ChatPage() {
    const { id: bookingId } = useParams();
    const router = useRouter();
    const supabase = createClient();
    const { showToast } = useToast();
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }
            setCurrentUser(user);

            // Fetch initial messages
            const { data } = await supabase
                .from('messages')
                .select('*')
                .eq('booking_id', bookingId)
                .order('created_at', { ascending: true });

            if (data) setMessages(data);
            setLoading(initial => false);
        };
        init();

        // Subscribe to real-time changes
        const channel = supabase
            .channel('schema-db-changes')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `booking_id=eq.${bookingId}`
                },
                (payload) => {
                    setMessages((prev) => [...prev, payload.new]);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [bookingId, supabase, router]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser) return;

        const content = newMessage.trim();
        setNewMessage('');

        const { error } = await supabase
            .from('messages')
            .insert({
                booking_id: bookingId,
                sender_id: currentUser.id,
                content: content
            });

        if (error) {
            showToast('Error al enviar mensaje', 'error');
            setNewMessage(content);
        }
    };

    return (
        <div className="mx-auto max-w-lg min-h-screen bg-white flex flex-col">
            <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl px-6 py-5 flex items-center gap-4 border-b border-black/5">
                <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full hover:bg-neutral-100 transition-colors">
                    <ChevronLeft size={20} />
                </button>
                <div>
                    <h1 className="text-lg font-bold font-serif">Chat de Reserva</h1>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">ID: #{bookingId?.slice(0, 8)}</p>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 no-scrollbar" ref={scrollRef}>
                {loading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="animate-spin text-primary" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-20 opacity-40">
                        <p className="text-sm font-medium">No hay mensajes aún.</p>
                        <p className="text-xs">Escribe algo para comenzar el contacto.</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMine = msg.sender_id === currentUser?.id;
                        return (
                            <div key={msg.id} className={cn(
                                "flex flex-col max-w-[80%]",
                                isMine ? "ml-auto items-end" : "mr-auto items-start"
                            )}>
                                <div className={cn(
                                    "p-4 rounded-3xl text-sm font-medium shadow-sm",
                                    isMine ? "bg-primary text-white rounded-br-none" : "bg-neutral-100 text-foreground rounded-bl-none"
                                )}>
                                    {msg.content}
                                </div>
                                <span className="text-[9px] font-black uppercase tracking-tighter text-muted-foreground mt-2 opacity-50 px-1">
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        );
                    })
                )}
            </div>

            <form onSubmit={handleSend} className="sticky bottom-0 bg-white border-t border-black/5 p-6 pb-safe-offset-6">
                <div className="relative">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Escribe un mensaje..."
                        className="w-full bg-neutral-50 border border-black/5 rounded-full py-4 pl-6 pr-14 text-sm font-medium outline-none focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg shadow-primary/20 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </form>
        </div>
    );
}
