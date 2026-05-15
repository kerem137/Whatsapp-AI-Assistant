'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
    Send, Bot, User, Phone, MoreVertical,
    Search, Clock, AlertCircle
} from 'lucide-react';

interface ChatMessage {
    id: string;
    content: string;
    sender: 'customer' | 'ai' | 'admin';
    timestamp: string;
    status: string;
}

interface ConversationItem {
    id: string;
    customer_phone: string;
    customer_name: string | null;
    last_message_at: string;
    is_ai_paused: boolean;
    is_active: boolean;
}

export default function ChatPage() {
    const [conversations, setConversations] = useState<ConversationItem[]>([]);
    const [selectedPhone, setSelectedPhone] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    // Auth & Business
    const [businessId, setBusinessId] = useState<string | null>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const supabase = createClient();

    // 1. İşletme Bilgisini Al
    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from('businesses')
                .select('id')
                .eq('user_id', user.id)
                .single();

            if (data) setBusinessId(data.id);
        };
        init();
    }, [supabase]);

    // 2. Konuşmaları Getir
    useEffect(() => {
        if (!businessId) return;

        const fetchConversations = async () => {
            const res = await fetch(`/api/chat/conversations?businessId=${businessId}`);
            const json = await res.json();
            if (json.success) {
                setConversations(json.data);
                setLoading(false);
            }
        };

        fetchConversations();
        // Polling (Basit çözüm) - Her 10 saniyede bir listeyi yenile
        const interval = setInterval(fetchConversations, 10000);
        return () => clearInterval(interval);

    }, [businessId]);

    // 3. Seçili Konuşmanın Mesajlarını Getir
    const fetchMessages = async (phone: string) => {
        if (!businessId) return;
        const res = await fetch(`/api/chat/${phone}?businessId=${businessId}`);
        const json = await res.json();
        if (json.success) {
            setMessages(json.data);
            scrollToBottom();
        }
    };

    useEffect(() => {
        if (selectedPhone) {
            fetchMessages(selectedPhone);
            // Aktif konuşma için daha sık güncelleme (5sn)
            const interval = setInterval(() => fetchMessages(selectedPhone), 5000);
            return () => clearInterval(interval);
        }
    }, [selectedPhone, businessId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // 4. Mesaj Gönder (Admin)
    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim() || !selectedPhone || !businessId) return;

        setSending(true);
        const tempText = inputText;
        setInputText('');

        try {
            const res = await fetch('/api/chat/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    businessId,
                    customerPhone: selectedPhone,
                    messageText: tempText
                })
            });

            const json = await res.json();
            if (json.success) {
                // Listeyi hemen güncelle
                fetchMessages(selectedPhone);
                // AI Pause durumunu yerel state'de de güncelle
                setConversations(prev => prev.map(c =>
                    c.customer_phone === selectedPhone ? { ...c, is_ai_paused: true } : c
                ));
            } else {
                alert('Mesaj gönderilemedi: ' + json.error?.message);
                setInputText(tempText); // Hata varsa geri koy
            }
        } catch (err) {
            console.error(err);
            setInputText(tempText);
        } finally {
            setSending(false);
        }
    };

    // Tarih formatla
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="flex h-[calc(100vh-6rem)] overflow-hidden rounded-lg border bg-white shadow-sm">

            {/* SOL PANEL: Konuşma Listesi */}
            <div className="w-80 border-r bg-gray-50 flex flex-col">
                <div className="p-4 border-b bg-white">
                    <div className="relative">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Ara..."
                            className="w-full pl-8 pr-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-sm text-gray-500">Yükleniyor...</div>
                    ) : conversations.map(conv => (
                        <div
                            key={conv.id}
                            onClick={() => setSelectedPhone(conv.customer_phone)}
                            className={`p-4 border-b cursor-pointer hover:bg-gray-100 transition-colors ${selectedPhone === conv.customer_phone ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-semibold text-gray-900 truncate">
                                    {conv.customer_name || conv.customer_phone}
                                </h3>
                                <span className="text-xs text-gray-500">
                                    {formatDate(conv.last_message_at)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-sm text-gray-600">
                                <span className='text-xs flex items-center gap-1'>
                                    <Phone className='w-3 h-3' /> {conv.customer_phone}
                                </span>
                                {conv.is_ai_paused && (
                                    <span className="px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-800 text-[10px] font-medium border border-yellow-200">
                                        Bot Kapalı
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SAĞ PANEL: Chat Alanı */}
            <div className="flex-1 flex flex-col bg-[#e5ddd5]"> {/* WhatsApp Wallpaper Color */}

                {selectedPhone ? (
                    <>
                        {/* Header */}
                        <div className="bg-white p-4 border-b flex justify-between items-center shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                    <User className="h-6 w-6 text-indigo-600" />
                                </div>
                                <div>
                                    <h2 className="font-semibold text-gray-900">
                                        {conversations.find(c => c.customer_phone === selectedPhone)?.customer_name || selectedPhone}
                                    </h2>
                                    <p className="text-xs text-gray-500">
                                        {conversations.find(c => c.customer_phone === selectedPhone)?.is_ai_paused
                                            ? '🔴 Manuel Mod (AI Devre Dışı)'
                                            : '🟢 Otomatik Mod (AI Aktif)'}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <button className="p-2 hover:bg-gray-100 rounded-full">
                                    <MoreVertical className="h-5 w-5 text-gray-600" />
                                </button>
                            </div>
                        </div>

                        {/* Mesajlar */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.sender === 'customer' ? 'justify-start' : 'justify-end'}`}
                                >
                                    <div className={`relative max-w-[70%] rounded-lg px-4 py-2 shadow-sm text-sm 
                                        ${msg.sender === 'customer'
                                            ? 'bg-white text-gray-900 rounded-tl-none'
                                            : (msg.sender === 'ai'
                                                ? 'bg-gray-100 text-gray-800 rounded-tr-none border border-gray-200'
                                                : 'bg-[#d9fdd3] text-gray-900 rounded-tr-none')
                                        }`} // Admin mesajları yeşil
                                    >
                                        <p>{msg.content}</p>
                                        <div className="flex items-center justify-end gap-1 mt-1">
                                            {msg.sender === 'ai' && (
                                                <span className="flex items-center gap-0.5 text-[10px] text-gray-500 font-medium uppercase tracking-wider">
                                                    <Bot className="w-3 h-3" /> AI
                                                </span>
                                            )}
                                            <span className="text-[10px] text-gray-400">
                                                {formatDate(msg.timestamp)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className="bg-white p-4 border-t">
                            <form onSubmit={handleSend} className="flex gap-2">
                                <input
                                    type="text"
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    placeholder="Bir mesaj yazın..."
                                    className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50"
                                />
                                <button
                                    type="submit"
                                    disabled={sending || !inputText.trim()}
                                    className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <Send className="h-5 w-5" />
                                </button>
                            </form>
                            <div className="mt-2 text-center">
                                <span className="text-xs text-gray-400 flex items-center justify-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    Cevap yazdığınızda yapay zeka bu konuşma için geçici olarak duraklatılır.
                                </span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                        <div className="bg-gray-100 p-6 rounded-full mb-4">
                            <Bot className="h-16 w-16 text-gray-300" />
                        </div>
                        <p className="text-lg font-medium">Bir konuşma seçin</p>
                        <p className="text-sm">Mesaj geçmişini görüntülemek ve yanıtlamak için soldan bir kişi seçin.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
