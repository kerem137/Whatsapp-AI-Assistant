/**
 * Messages Page - ULTIMATE STABLE VERSION + POLLING FALLBACK
 * Mimari: Phone-Based Aggregation
 * Realtime + 3s Polling (Garanti Updates)
 */

'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Send, RefreshCw, Phone, Sparkles, User, Building, Pause, Play, Check, CheckCheck, Clock } from 'lucide-react';

// TİPLER
interface Message {
    id: string;
    conversation_id?: string;
    sender_phone: string;
    sender_type: string;
    message_text: string;
    created_at: string;
    status?: string;
    ai_confidence?: number;
}

interface Conversation {
    id: string; // En güncel ID
    customer_phone: string; // UNIQ KEY
    customer_name: string | null;
    last_message_at: string;
    ai_paused?: boolean;
}

export default function MessagesPage() {
    const { accessToken } = useAuth();
    const supabase = createClient();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // STATE
    const [conversationsMap, setConversationsMap] = useState<Record<string, Conversation>>({});
    const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [businessId, setBusinessId] = useState<string | null>(null);
    const [isLive, setIsLive] = useState(true);

    // Derived State select
    const selectedConv = useMemo(() =>
        selectedPhone ? conversationsMap[selectedPhone] : null,
        [conversationsMap, selectedPhone]);

    const sortedConversations = useMemo(() => {
        return Object.values(conversationsMap).sort((a, b) =>
            new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime()
        );
    }, [conversationsMap]);

    // Scroll
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Refs
    const selectedPhoneRef = useRef<string | null>(null);
    const conversationsMapRef = useRef<Record<string, Conversation>>({});

    useEffect(() => {
        selectedPhoneRef.current = selectedPhone;
        conversationsMapRef.current = conversationsMap;
    }, [selectedPhone, conversationsMap]);

    // 1. INIT
    useEffect(() => {
        async function init() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { setLoading(false); return; }
            const { data: biz } = await supabase
                .from('businesses').select('id').eq('user_id', user.id).single();
            if (biz) {
                setBusinessId(biz.id);
                loadConversations(biz.id);
            }
            setLoading(false);
        }
        init();
    }, []);

    // 2. POLLING (FALLBACK ÇÖZÜM)
    // Realtime çalışmasa bile her 3 saniyede bir güncelleme alır.
    useEffect(() => {
        if (!businessId) return;

        // Conversations polling (5 sn)
        const convInterval = setInterval(() => {
            if (document.hidden) return;
            loadConversationsSilent(businessId);
        }, 5000);

        // Messages polling (1 sn) - Sadece sohbet açıksa
        const msgInterval = setInterval(() => {
            if (document.hidden) return;
            if (selectedPhoneRef.current) {
                loadMessagesSilent(selectedPhoneRef.current);
            }
        }, 1000);

        return () => {
            clearInterval(convInterval);
            clearInterval(msgInterval);
        };
    }, [businessId]); // selectedPhone dependency değil, ref kullanıyoruz

    // 3. REALTIME ENGINE (Hala aktif, eğer çalışırsa anında update sağlar)
    useEffect(() => {
        if (!businessId || !isLive) return;
        console.log('🔌 Connecting to Realtime Engine...');

        const channel = supabase
            .channel('messages-realtime-engine')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `business_id=eq.${businessId}` }, async (payload) => {
                const newMsg = payload.new as Message;

                // Polling zaten çalışıyor ama Realtime gelirse anında ekle (UX için)
                const currentSelectedPhone = selectedPhoneRef.current;
                const clean = (p: string) => p?.replace(/\D/g, '').slice(-10);

                let shouldAdd = false;
                if (newMsg.sender_type === 'user' && newMsg.sender_phone && currentSelectedPhone) {
                    if (clean(newMsg.sender_phone) === clean(currentSelectedPhone)) shouldAdd = true;
                }
                else if (newMsg.conversation_id && currentSelectedPhone) {
                    const { data: conv } = await supabase.from('conversations').select('customer_phone').eq('id', newMsg.conversation_id).single();
                    if (conv && conv.customer_phone === currentSelectedPhone) shouldAdd = true;
                }

                if (shouldAdd) {
                    setMessages(prev => {
                        if (prev.some(m => m.id === newMsg.id)) return prev;
                        return [newMsg, ...prev];
                    });
                }

                // Realtime gelince listeyi de anında güncelle
                loadConversationsSilent(businessId);
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [businessId, isLive]);

    // --- DATA FETCHERS ---

    // Load Conversations
    async function loadConversations(bizId: string) {
        setRefreshing(true);
        await loadConversationsSilent(bizId);
        setRefreshing(false);
    }

    async function loadConversationsSilent(bizId: string) {
        try {
            const res = await fetch(`/api/conversations?businessId=${bizId}`, { headers: { 'Authorization': `Bearer ${accessToken}` } });
            const data = await res.json();
            const convs = data.data || [];

            setConversationsMap(prev => {
                const newMap = { ...prev };
                let hasChange = false;

                convs.forEach((c: any) => {
                    const old = newMap[c.customer_phone];
                    // Eğer yeni conversation varsa veya last_message_at güncellendiyse güncelle
                    if (!old || new Date(c.last_message_at) > new Date(old.last_message_at)) {
                        newMap[c.customer_phone] = c;
                        hasChange = true;
                    }
                });

                return hasChange ? newMap : prev;
            });
        } catch (e) { console.error(e); }
    }

    // Load Messages
    const handleSelectConversation = (phone: string) => {
        setSelectedPhone(phone);
        loadMessages(phone);
    };

    const loadMessages = useCallback(async (phone: string) => {
        if (!businessId) return;
        setRefreshing(true);
        await loadMessagesSilent(phone);
        setRefreshing(false);
    }, [businessId, accessToken]);

    // Silent Message Loader (State'i koruyarak update eder)
    async function loadMessagesSilent(phone: string) {
        if (!businessId) return;
        try {
            const res = await fetch(`/api/messages?businessId=${businessId}&customerPhone=${encodeURIComponent(phone)}`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const data = await res.json();
            const fetchedMsgs = data.data || [];

            setMessages(prev => {
                // Sadece yeni veya değişmiş mesajları kontrol et (Performans ve Scroll jump engelleme)
                if (fetchedMsgs.length === 0) return prev;
                if (prev.length === 0) return fetchedMsgs;

                const newestFetched = fetchedMsgs[0];
                const newestPrev = prev[0];

                // Eğer en yeni mesaj bizdekinden farklıysa, listeyi güncelle
                if (newestFetched.id !== newestPrev.id || fetchedMsgs.length !== prev.length) {
                    return fetchedMsgs;
                }
                return prev;
            });
        } catch (e) { console.error(e); }
    }

    // Send Message
    async function handleSend() {
        if (!newMessage.trim() || !selectedConv || !businessId) return;
        setSending(true);
        try {
            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
                body: JSON.stringify({ businessId, conversationId: selectedConv.id, message: newMessage })
            });
            const data = await res.json();
            if (data.success) {
                const sentMsg = data.data;
                setMessages(prev => [sentMsg, ...prev]);
                setNewMessage('');
                // Anında update
                loadConversationsSilent(businessId);
            } else { alert('Hata: ' + (data.error?.message || 'Mesaj gönderilemedi')); }
        } catch (err) { alert('Gönderim hatası'); } finally { setSending(false); }
    }

    // Toggle AI
    async function toggleAIPause() {
        if (!selectedConv || !businessId) return;
        const newStatus = !selectedConv.ai_paused;
        const updatedConv = { ...selectedConv, ai_paused: newStatus };
        setConversationsMap(prev => ({ ...prev, [selectedConv.customer_phone]: updatedConv }));
        try {
            await fetch(`/api/conversations/${selectedConv.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
                body: JSON.stringify({ is_paused: newStatus })
            });
        } catch (err) {
            // Revert
            loadConversationsSilent(businessId); // Revert to server state
        }
    }

    // Format time
    function formatTime(dateStr: string) { try { return new Date(dateStr).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; } }

    if (loading) {
        return (
            <div className="h-[calc(100vh-8rem)] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-6rem)] flex bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
            {/* LISTE */}
            <div className="w-80 sm:w-96 bg-zinc-900/50 border-r border-white/5 flex flex-col backdrop-blur-xl">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight">Mesajlar</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="relative flex h-2 w-2">
                                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isLive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                <span className={`relative inline-flex rounded-full h-2 w-2 ${isLive ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                            </span>
                            <span className="text-[10px] uppercase tracking-wider font-medium text-zinc-500">{isLive ? 'Canlı' : 'Offline'}</span>
                        </div>
                    </div>
                    <button onClick={() => businessId && loadConversations(businessId)} className="p-2 hover:bg-white/10 rounded-lg text-zinc-400">
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {sortedConversations.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-zinc-500 opacity-60">
                            <div className="text-4xl mb-2">📭</div><div className="text-xs">Mesaj kutusu boş</div>
                        </div>
                    ) : (
                        sortedConversations.map(conv => (
                            <div key={conv.customer_phone} onClick={() => handleSelectConversation(conv.customer_phone)} className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/5 ${selectedPhone === conv.customer_phone ? 'bg-white/10 border-l-2 border-l-emerald-500' : ''}`}>
                                <div className="flex items-center gap-3">
                                    <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                                        {(conv.customer_name || conv.customer_phone).slice(0, 2).toUpperCase()}
                                        {conv.ai_paused && (<div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full p-0.5 border-2 border-zinc-900"><Pause className="w-2 h-2 text-black fill-current" /></div>)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-0.5">
                                            <h3 className={`text-sm font-medium truncate ${selectedPhone === conv.customer_phone ? 'text-white' : 'text-zinc-300'}`}>{conv.customer_name || conv.customer_phone}</h3>
                                            <span className="text-[10px] text-zinc-500">{formatTime(conv.last_message_at)}</span>
                                        </div>
                                        <div className="text-xs text-zinc-500 truncate">{conv.customer_phone}</div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* CHAT */}
            <div className="flex-1 flex flex-col bg-zinc-950 relative">
                {selectedConv ? (
                    <>
                        {/* Header */}
                        <div className="h-16 px-6 flex items-center justify-between border-b border-white/5 bg-zinc-900/30 backdrop-blur-md">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">{(selectedConv.customer_name || selectedConv.customer_phone).slice(0, 2).toUpperCase()}</div>
                                <div>
                                    <div className="text-sm font-bold text-white">{selectedConv.customer_name || selectedConv.customer_phone}</div>
                                    <div className="text-xs text-zinc-400 font-mono">{selectedConv.customer_phone}</div>
                                </div>
                            </div>
                            <button onClick={toggleAIPause} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${selectedConv.ai_paused ? 'bg-zinc-800 text-amber-500 ring-1 ring-amber-500/50 hover:bg-zinc-700' : 'bg-zinc-800 text-emerald-500 ring-1 ring-emerald-500/50 hover:bg-zinc-700'}`}>
                                {selectedConv.ai_paused ? <><Pause className="w-3 h-3 fill-current" /><span>AI Duraklatıldı</span></> : <><Sparkles className="w-3 h-3 fill-current" /><span>AI Aktif</span></>}
                            </button>
                        </div>
                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[url('/chat-pattern-dark.png')] bg-repeat bg-fixed">
                            {messages.length === 0 ? (
                                <div className="h-full flex items-center justify-center"><div className="bg-zinc-900/80 px-6 py-4 rounded-xl border border-white/5 text-center"><span className="text-2xl block mb-2">👋</span><p className="text-zinc-400 text-sm">Sohbet başlangıcı</p></div></div>
                            ) : (
                                [...messages].reverse().map((msg, i) => {
                                    const isUser = msg.sender_type === 'user';
                                    const isAI = msg.sender_type === 'ai';
                                    const isBusiness = msg.sender_type === 'business';
                                    return (
                                        <div key={msg.id || i} className={`flex w-full ${isUser ? 'justify-start' : 'justify-end'} animate-in fade-in slide-in-from-bottom-1 duration-200`}>
                                            <div className={`max-w-[75%] flex flex-col ${isUser ? 'items-start' : 'items-end'}`}>
                                                <div className={`relative px-4 py-2.5 rounded-2xl shadow-sm leading-relaxed text-sm whitespace-pre-wrap ${isUser ? 'bg-zinc-800 text-zinc-100 rounded-tl-sm' : isAI ? 'bg-[#2A2438] text-[#E0CEFF] border border-[#4B3F6B] rounded-tr-sm' : 'bg-[#005C4B] text-white rounded-tr-sm'}`}>
                                                    {isAI && <div className="flex items-center gap-1 mb-1 text-[10px] font-bold text-indigo-400 uppercase tracking-wider"><Sparkles className="w-3 h-3" /> AI Asistan</div>}
                                                    {isBusiness && <div className="flex items-center gap-1 mb-1 text-[10px] font-bold text-emerald-200 uppercase tracking-wider"><User className="w-3 h-3" /> Destek</div>}
                                                    {msg.message_text}
                                                    <div className={`text-[9px] mt-1 flex items-center gap-1 opacity-60 ${isUser ? 'justify-start' : 'justify-end'}`}>{formatTime(msg.created_at)}{!isUser && <CheckCheck className="w-3 h-3" />}</div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        {/* Input */}
                        <div className="p-3 bg-zinc-900 border-t border-white/5">
                            <div className="relative flex items-center gap-2 max-w-4xl mx-auto">
                                <input value={newMessage} onChange={e => setNewMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()} placeholder={selectedConv.ai_paused ? "Yanıt yazın (AI kapalı)..." : "Yanıt yazın (AI aktif)..."} disabled={sending} className={`w-full bg-zinc-950/50 border rounded-xl px-4 py-3.5 pr-20 text-sm text-white focus:outline-none focus:ring-1 transition-all ${selectedConv.ai_paused ? 'border-amber-900/30 focus:border-amber-500/50 focus:ring-amber-500/20' : 'border-zinc-800 focus:border-indigo-500/50 focus:ring-indigo-500/20'}`} />
                                <button onClick={handleSend} disabled={!newMessage.trim() || sending} className={`absolute right-1.5 p-2 rounded-lg transition-all ${!newMessage.trim() ? 'text-zinc-600 bg-transparent' : 'text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg'}`}>{sending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}</button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center p-8 text-zinc-500"><div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mb-4 border border-white/5 shadow-2xl rotate-6"><span className="text-4xl">💬</span></div><h2 className="text-xl font-bold text-white mb-2">Hoş Geldiniz</h2><p className="text-sm">Mesajlaşmaya başlamak için soldan bir sohbet seçin.</p></div>
                )}
            </div>
        </div>
    );
}
