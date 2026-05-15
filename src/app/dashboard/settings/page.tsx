'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
    Save, Building2, BrainCircuit, Smartphone,
    CheckCircle, AlertTriangle, RefreshCw, Zap, Lock,
    Thermometer, Play, X, Send, Bot, User, MessageSquare, Wrench
} from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [isTestModalOpen, setIsTestModalOpen] = useState(false);
    const [isWaTestModalOpen, setIsWaTestModalOpen] = useState(false);
    const [waTestResult, setWaTestResult] = useState<{ success: boolean; data: string } | null>(null);

    // AI Test State
    const [testMessage, setTestMessage] = useState('');
    const [testResponse, setTestResponse] = useState('');
    const [testing, setTesting] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        email: '',
        phone: '',
        ai_instructions: '',
        ai_temperature: 0.7,
        ai_model: 'llama-3.3-70b-versatile', // Default Model
        is_bot_active: true,
        is_whatsapp_connected: false,
    });

    // Veri Çekme
    useEffect(() => {
        async function fetchSettings() {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { data: business, error } = await supabase
                    .from('businesses')
                    .select('*')
                    .eq('user_id', user.id)
                    .single();

                if (error) throw error;

                if (business) {
                    const b = business as any;
                    setFormData({
                        id: b.id,
                        name: b.name || '',
                        email: b.email || user.email || '',
                        phone: b.phone || '',
                        ai_instructions: b.ai_instructions || '',
                        ai_temperature: b.ai_temperature ?? 0.7,
                        ai_model: b.ai_model || 'llama-3.3-70b-versatile',
                        is_bot_active: b.is_bot_active ?? true,
                        is_whatsapp_connected: !!b.whatsapp_access_token
                    });
                }
            } catch (err: any) {
                console.error('Ayarlar yüklenirken hata:', err);
                setMessage({ type: 'error', text: 'Ayarlar yüklenemedi.' });
            } finally {
                setLoading(false);
            }
        }
        fetchSettings();
    }, [supabase]);

    // Supabase Realtime Webhook Test
    useEffect(() => {
        if (!isWaTestModalOpen || !formData.id) return;

        setWaTestResult(null); // Reset

        const channel = supabase
            .channel('realtime_webhook_test')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `business_id=eq.${formData.id}`
            }, (payload) => {
                const newMsg = payload.new as any;
                if (newMsg.sender_type === 'user') {
                    setWaTestResult({
                        success: true,
                        data: newMsg.message_text || '(Medya veya Dosya)'
                    });
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [isWaTestModalOpen, formData.id, supabase]);

    // Kaydetme İşlemi
    const handleSave = async () => {
        setSaving(true);
        setMessage(null);

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) throw new Error('Oturum süresi dolmuş, lütfen giriş yapın.');

            const res = await fetch('/api/businesses/me', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    name: formData.name,
                    ai_instructions: formData.ai_instructions,
                    ai_temperature: formData.ai_temperature,
                    ai_model: formData.ai_model,
                    is_bot_active: formData.is_bot_active,
                })
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                if (data.errors) {
                    const errMsgs = data.errors.map((e: any) => e.message).join(' ');
                    throw new Error(errMsgs);
                }
                throw new Error(data.error?.message || 'Kaydetme işlemi başarısız');
            }

            setMessage({ type: 'success', text: 'Ayarlar başarıyla güncellendi' });
            setTimeout(() => setMessage(null), 3000);

        } catch (err: any) {
            console.error('Kaydetme hatası:', err);
            setMessage({ type: 'error', text: 'Hata: ' + err.message });
        } finally {
            setSaving(false);
        }
    };

    // AI Test İşlemi
    const handleTestAI = async () => {
        if (!testMessage.trim()) return;
        setTesting(true);
        setTestResponse('');

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const res = await fetch('/api/test-ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({
                    message: testMessage,
                    systemPrompt: formData.ai_instructions,
                    temperature: formData.ai_temperature,
                    model: formData.ai_model
                })
            });

            const data = await res.json();
            if (data.success) {
                setTestResponse(data.data.text);
            } else {
                setTestResponse('Hata: ' + (data.error || 'Bilinmeyen hata'));
            }

        } catch (e: any) {
            setTestResponse('Bağlantı hatası: ' + e.message);
        } finally {
            setTesting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-zinc-500">
                <div className="w-6 h-6 border-2 border-zinc-800 border-t-zinc-400 rounded-full animate-spin mb-4" />
                <span className="text-sm font-medium">Ayarlar Yükleniyor...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-200 pb-20 relative">
            {/* Header */}
            <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 mb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-white tracking-tight">Sistem Ayarları</h1>
                        <p className="text-xs text-zinc-500 hidden sm:block">Kurumsal yapılandırma yönetimi</p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsTestModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-600/20 rounded-lg text-sm font-medium transition-all"
                        >
                            <Play className="w-4 h-4" />
                            <span className="hidden sm:inline">Simülasyon</span>
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={`flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-900 rounded-lg text-sm font-medium transition-all ${saving ? 'opacity-70 cursor-wait' : ''}`}
                        >
                            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {saving ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </div>
            </header>

            {/* Notification Toast */}
            {message && (
                <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
                    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-xl backdrop-blur-md ${message.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                        }`}>
                        {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                        <span className="text-sm font-medium">{message.text}</span>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* SOL KOLON */}
                <div className="space-y-6">
                    {/* KART A: İşletme Kimliği */}
                    <div className="bg-zinc-900/50 border border-white/5 rounded-xl overflow-hidden p-6 space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/10"><Building2 className="w-4 h-4 text-blue-500" /></div>
                            <h2 className="text-sm font-semibold text-white">İşletme Kimliği</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wider">Firma Adı</label>
                                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-zinc-700 transition-colors" placeholder="İşletme Adı" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wider">E-posta</label>
                                <div className="relative"><input type="text" value={formData.email} disabled className="w-full px-3 py-2 bg-zinc-950/50 border border-zinc-800/50 rounded-lg text-zinc-500 text-sm cursor-not-allowed" /><Lock className="w-3 h-3 text-zinc-700 absolute right-3 top-2.5" /></div>
                            </div>
                        </div>
                    </div>

                    {/* WhatsApp Status Card */}
                    <div className="bg-zinc-900/50 border border-white/5 rounded-xl overflow-hidden p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/10"><Smartphone className="w-4 h-4 text-emerald-500" /></div>
                            <h2 className="text-sm font-semibold text-white">Bağlantı Durumu</h2>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className={`relative flex h-3 w-3`}><span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${formData.is_whatsapp_connected ? 'bg-emerald-500' : 'bg-red-500'}`}></span><span className={`relative inline-flex rounded-full h-3 w-3 ${formData.is_whatsapp_connected ? 'bg-emerald-500' : 'bg-red-500'}`}></span></div>
                                <span className="text-sm font-medium text-zinc-300">{formData.is_whatsapp_connected ? 'WhatsApp Bağlı' : 'Bağlantı Yok'}</span>
                            </div>

                            {formData.is_whatsapp_connected && (
                                <button
                                    onClick={() => setIsWaTestModalOpen(true)}
                                    className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 rounded text-xs font-medium transition-colors"
                                >
                                    Test Et
                                </button>
                            )}
                        </div>
                        <div className="mt-4 pt-4 border-t border-white/5">
                            <Link href="/dashboard/onboarding" className="flex items-center justify-center gap-2 w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-sm text-white font-medium rounded-lg transition-colors">
                                <Wrench className="w-4 h-4 text-zinc-400" />
                                Kurulum Sihirbazına Git (Webhook & Token)
                            </Link>
                        </div>
                    </div>
                </div>

                {/* SAĞ KOLON: YAPAY ZEKA */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-zinc-900/50 border border-white/5 rounded-xl overflow-hidden flex flex-col h-full">
                        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/10"><BrainCircuit className="w-4 h-4 text-purple-500" /></div>
                                <div><h2 className="text-sm font-semibold text-white">Yapay Zeka Beyni</h2><p className="text-xs text-zinc-500">Model ve prompt ayarları</p></div>
                            </div>
                            <div className="flex items-center gap-3 bg-zinc-950 px-3 py-1.5 rounded-full border border-zinc-800">
                                <span className={`text-xs font-medium ${formData.is_bot_active ? 'text-emerald-500' : 'text-zinc-500'}`}>{formData.is_bot_active ? 'AI Çevrimiçi' : 'AI Duraklatıldı'}</span>
                                <button onClick={() => setFormData({ ...formData, is_bot_active: !formData.is_bot_active })} className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors focus:outline-none ${formData.is_bot_active ? 'bg-emerald-600' : 'bg-zinc-700'}`}><span className={`inline-block h-2.5 w-2.5 transform rounded-full bg-white transition-transform ${formData.is_bot_active ? 'translate-x-4' : 'translate-x-1'}`} /></button>
                            </div>
                        </div>

                        <div className="p-6 flex-1 flex flex-col gap-6">
                            {/* Model Seçimi */}
                            <div>
                                <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">Yapay Zeka Modeli</label>
                                <select
                                    value={formData.ai_model}
                                    onChange={(e) => setFormData({ ...formData, ai_model: e.target.value })}
                                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500/50"
                                >
                                    <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Önerilen)</option>
                                    <option value="llama3-70b-8192">Llama 3 70B</option>
                                    <option value="mixtral-8x7b-32768">Mixtral 8x7B</option>
                                    <option value="gemma-7b-it">Gemma 7B</option>
                                </select>
                            </div>

                            <div className="flex-1">
                                <label className="block text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider flex justify-between"><span>Sistem Talimatı (Prompt)</span></label>
                                <textarea value={formData.ai_instructions} onChange={(e) => setFormData({ ...formData, ai_instructions: e.target.value })} className="w-full h-[300px] p-4 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-300 font-mono text-sm leading-relaxed focus:outline-none focus:border-purple-500/50 resize-none transition-colors" placeholder="// Botunuzun kim olduğunu ve kurallarını buraya tanımlayın..." />
                                <div className="mt-2 flex items-center gap-2"><Zap className="w-3 h-3 text-amber-500" /><p className="text-xs text-zinc-500">İpucu: Fiyatlar ve çalışma saatlerini eklemeyi unutmayın.</p></div>
                            </div>
                        </div>

                        {/* Temperature */}
                        <div className="px-6 py-4 bg-zinc-950/30 border-t border-white/5">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2"><Thermometer className="w-4 h-4 text-zinc-500" /><span className="text-sm font-medium text-zinc-300">Yaratıcılık: {formData.ai_temperature}</span></div>
                            </div>
                            <input type="range" min="0" max="1" step="0.1" value={formData.ai_temperature} onChange={(e) => setFormData({ ...formData, ai_temperature: parseFloat(e.target.value) })} className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500" />
                            <div className="flex justify-between text-[10px] text-zinc-600 mt-2 font-medium uppercase tracking-wide"><span>Robotik (0.0)</span><span>Dengeli (0.5)</span><span>Özgür (1.0)</span></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* WHATSAPP TEST MODAL */}
            {isWaTestModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-950/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-500/10 rounded-lg"><Smartphone className="w-4 h-4 text-emerald-500" /></div>
                                <div><h3 className="font-semibold text-white">Canlı Bağlantı Testi</h3></div>
                            </div>
                            <button onClick={() => setIsWaTestModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-4 h-4 text-zinc-400" /></button>
                        </div>

                        <div className="p-6 flex flex-col items-center justify-center text-center space-y-6">
                            {!waTestResult ? (
                                <>
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse" />
                                        <div className="w-16 h-16 bg-zinc-950 border border-emerald-500/40 rounded-full flex items-center justify-center relative z-10 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                            <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin" />
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-medium text-white mb-2">Sistem Dinleniyor...</h4>
                                        <p className="text-sm text-zinc-400 leading-relaxed">
                                            Kendi WhatsApp numaranızdan asistan numarasına herhangi bir mesaj gönderin (Örn: "Test"). Bu ekran mesaj geldiği anda otomatik olarak onaylanacaktır.
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/40 rounded-full flex items-center justify-center mb-2">
                                        <CheckCircle className="w-8 h-8 text-emerald-500" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-medium text-emerald-400 mb-2">Bağlantı Mükemmel!</h4>
                                        <p className="text-sm text-zinc-400 mb-4">
                                            Sisteminiz Meta App webhook'u üzerinden sorunsuz iletişim kurabiliyor.
                                        </p>
                                        <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg text-left">
                                            <span className="text-xs text-zinc-500 block mb-1 uppercase tracking-wider">Algılanan Mesaj</span>
                                            <span className="text-sm text-zinc-300 font-mono">"{waTestResult.data}"</span>
                                        </div>
                                    </div>
                                    <button onClick={() => setIsWaTestModalOpen(false)} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-medium">
                                        Tamamla
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* AI TEST MODAL */}
            {isTestModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col h-[600px]">
                        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-950/50 rounded-t-2xl">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-500/10 rounded-lg"><Bot className="w-4 h-4 text-indigo-500" /></div>
                                <div><h3 className="font-semibold text-white">AI Simülatörü</h3><p className="text-xs text-zinc-400">Şu anki ayarlarınızla test yapın</p></div>
                            </div>
                            <button onClick={() => setIsTestModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-4 h-4 text-zinc-400" /></button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/30">
                            <div className="flex justify-end"><div className="bg-indigo-600/20 border border-indigo-600/30 text-indigo-100 px-4 py-3 rounded-2xl rounded-tr-sm max-w-[80%] text-sm">Merhaba! Şu anki sistem talimatlarınızla beni test edebilirsiniz.</div></div>
                            {testMessage && <div className="flex justify-end"><div className="bg-zinc-800 text-white px-4 py-3 rounded-2xl rounded-tr-sm max-w-[80%] text-sm">{testMessage}</div></div>}
                            {testing && <div className="flex justify-start"><div className="bg-zinc-900 border border-white/5 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-2 items-center text-zinc-400 text-sm"><RefreshCw className="w-3 h-3 animate-spin" /> Yanıt üretiliyor...</div></div>}
                            {(!testing && testResponse) && <div className="flex justify-start"><div className="bg-[#2A2438] text-[#E0CEFF] border border-[#4B3F6B] px-4 py-3 rounded-2xl rounded-tl-sm max-w-[90%] text-sm whitespace-pre-wrap shadow-lg">{testResponse}</div></div>}
                        </div>

                        <div className="p-4 bg-zinc-950 border-t border-white/5 rounded-b-2xl">
                            <div className="relative">
                                <input
                                    value={testMessage}
                                    onChange={(e) => setTestMessage(e.target.value)}
                                    // onKeyDown ile her tuşta gönderim olmamalı, sadece test butonuna basınca.
                                    // Simülatör olduğu için tek seferlik test daha mantıklı.
                                    placeholder="Bir kullanıcı mesajı yazın..."
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                                <button onClick={handleTestAI} disabled={testing || !testMessage} className="absolute right-2 top-2 p-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                    <Send className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-[10px] text-center text-zinc-600 mt-2">Bu test veritabanına kaydedilmez.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}