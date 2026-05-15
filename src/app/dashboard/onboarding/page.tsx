'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
    CheckCircle, ChevronRight, Smartphone, Key,
    Send, AlertCircle, Loader2, Quote, Zap, Clock, ShieldCheck
} from 'lucide-react';

import { useAuth } from '@/contexts/AuthContext';

export default function OnboardingPage() {
    const router = useRouter();
    const supabase = createClient();
    const { business, refreshBusiness } = useAuth(); // Refresh business function
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        whatsapp_phone_id: '',
        whatsapp_access_token: '',
        whatsapp_business_account_id: ''
    });
    const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNext = () => {
        if (step === 2) {
            if (!formData.whatsapp_phone_id || !formData.whatsapp_access_token) {
                setError('Lütfen tüm alanları doldurun.');
                return;
            }
        }
        setError(null);
        setStep(step + 1);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        // İsteğe bağlı bir minik toast mesajı gösterilebilir 
    };

    const handleTestConnection = async () => {
        setLoading(true);
        setError(null);
        setTestResult(null);

        try {
            const response = await fetch('/api/onboarding/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    whatsapp_phone_id: formData.whatsapp_phone_id,
                    whatsapp_access_token: formData.whatsapp_access_token,
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                if (result.errors) {
                    // Handle Zod Validation Errors
                    const errMsgs = result.errors.map((e: any) => e.message).join(' ');
                    throw new Error(errMsgs);
                }
                throw new Error(result.error?.message || 'Geçersiz Token veya Bağıntı Koptu.');
            }

            setTestResult({ success: true, message: 'Harika! API bağlantınız onaylandı.' });

        } catch (err: any) {
            setTestResult({ success: false, message: err.message });
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async () => {
        setLoading(true);
        setError(null);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Oturum süresi dolmuş, lütfen tekrar giriş yapın.');

            const response = await fetch('/api/onboarding/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.id,
                    whatsapp_phone_id: formData.whatsapp_phone_id,
                    whatsapp_access_token: formData.whatsapp_access_token,
                    whatsapp_business_account_id: formData.whatsapp_business_account_id
                })
            });

            const result = await response.json();
            if (!result.success) {
                throw new Error(result.error?.message || 'Kaydetme işlemi başarısız oldu.');
            }

            // Context'i güncelle, böylece Layout redirect mantığı (key var mı?) yeni veriyi görür.
            await refreshBusiness();

            router.push('/dashboard');
            router.refresh();

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Beklenmeyen bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0b] flex overflow-hidden">
            {/* SOL TARAFI: Form Alanı */}
            <div className="w-full lg:w-[50%] flex flex-col justify-between p-8 lg:p-12 xl:p-16 relative z-10">
                {/* Logo & Header */}
                <div className="flex items-center gap-2 mb-12">
                    <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
                        <span className="font-bold text-white">M</span>
                    </div>
                    <span className="font-bold text-xl text-white">Mesaja</span>
                </div>

                {/* Main Form Container */}
                <div className="max-w-md w-full mx-auto flex-1 flex flex-col justify-center">

                    {/* Steps Indicator */}
                    <div className="flex items-center gap-2 mb-8 text-[11px] sm:text-xs md:text-sm font-medium text-zinc-500 overflow-x-auto whitespace-nowrap pb-2 scrollbar-none">
                        <span className={step >= 1 ? 'text-emerald-500' : ''}>Başlangıç</span>
                        <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className={step >= 2 ? 'text-emerald-500' : ''}>API Bilgileri</span>
                        <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className={step >= 3 ? 'text-emerald-500' : ''}>Webhook</span>
                        <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className={step >= 4 ? 'text-emerald-500' : ''}>Test & Kayıt</span>
                    </div>

                    {/* Step 1: Hoşgeldin */}
                    {step === 1 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
                            <div>
                                <h1 className="text-3xl font-bold text-white mb-3">WhatsApp Asistanına Hoşgeldin 👋</h1>
                                <p className="text-zinc-400 text-lg">
                                    İşletmeni yapay zeka ile güçlendirmeden önce, Meta (WhatsApp) hesabını bağlamamız gerekiyor.
                                </p>
                            </div>

                            <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex gap-4 items-start">
                                <div className="p-2 bg-emerald-500/10 rounded-lg shrink-0">
                                    <Clock className="w-5 h-5 text-emerald-500" />
                                </div>
                                <div>
                                    <h4 className="text-white font-medium mb-1">2 Dakikalık Kurulum</h4>
                                    <p className="text-sm text-zinc-500">
                                        Telefon numarası ID'si ve Access Token bilgilerine ihtiyacın olacak.
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={handleNext}
                                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-emerald-900/20 flex items-center justify-center gap-2"
                            >
                                Kuruluma Başla
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* Step 2: API Credentials */}
                    {step === 2 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div>
                                <h1 className="text-2xl font-bold text-white mb-2">API Bilgileri 🔑</h1>
                                <p className="text-zinc-400">
                                    Meta Developer panelinden aldığın bilgileri buraya gir.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Phone Number ID</label>
                                    <input
                                        name="whatsapp_phone_id"
                                        value={formData.whatsapp_phone_id}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                                        placeholder="Örn: 10321..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Access Token</label>
                                    <input
                                        name="whatsapp_access_token"
                                        value={formData.whatsapp_access_token}
                                        onChange={handleInputChange}
                                        type="password"
                                        className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                                        placeholder="EAAG..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">Business ID (Opsiyonel)</label>
                                    <input
                                        name="whatsapp_business_account_id"
                                        value={formData.whatsapp_business_account_id}
                                        onChange={handleInputChange}
                                        className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder-zinc-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                                        placeholder="Örn: 102..."
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            <div className="flex gap-4">
                                <button onClick={() => setStep(1)} className="px-6 py-3 text-zinc-400 hover:text-white font-medium transition-colors">
                                    Geri
                                </button>
                                <button
                                    onClick={handleNext}
                                    className="flex-1 py-3 bg-white text-black hover:bg-zinc-200 font-bold rounded-xl transition-colors"
                                >
                                    Devam Et
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Webhook Configuration */}
                    {step === 3 && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                            <div>
                                <h1 className="text-2xl font-bold text-white mb-2">Webhook Kurulumu 🔗</h1>
                                <p className="text-zinc-400 text-sm">
                                    Meta Developer Panelinde uygulamanızın <span className="text-emerald-400 font-semibold">Webhooks</span> ayarlarına gidip aşağıdaki bilgileri tanımlamalısınız.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 bg-zinc-900/80 border border-zinc-700/50 rounded-xl">
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Callback URL</label>
                                        <button onClick={() => copyToClipboard('https://' + window.location.hostname + '/api/webhook')} className="text-xs text-emerald-500 hover:text-emerald-400 font-medium pb-1">Kopyala</button>
                                    </div>
                                    <div className="font-mono text-sm text-zinc-300 break-all p-2 bg-black/40 rounded border border-white/5">
                                        {'https://' + (typeof window !== 'undefined' ? window.location.hostname : 'siteniz.com') + '/api/webhook'}
                                    </div>
                                </div>

                                <div className="p-4 bg-zinc-900/80 border border-zinc-700/50 rounded-xl relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider pl-2">Verify Token (Güvenlik Şifresi)</label>
                                        <button onClick={() => copyToClipboard(business?.webhookVerifyToken || 'Bekleniyor...')} className="text-xs text-emerald-500 hover:text-emerald-400 font-medium pb-1">Kopyala</button>
                                    </div>
                                    <div className="font-mono text-sm text-emerald-400 font-semibold break-all p-2 bg-emerald-500/10 rounded border border-emerald-500/20 ml-2">
                                        {business?.webhookVerifyToken || 'Şifre Bekleniyor...'}
                                    </div>
                                </div>
                                <p className="text-xs text-zinc-500">
                                    * WhatsApp'tan gelen müşteri mesajlarını asistanınızın alabilmesi için bu adım <b>zorunludur.</b> Webhook doğrulandıktan sonra "messages" aboneliğini açmayı unutmayın.
                                </p>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button onClick={() => setStep(2)} className="px-6 py-3 text-zinc-400 hover:text-white font-medium transition-colors">
                                    Geri
                                </button>
                                <button
                                    onClick={handleNext}
                                    className="flex-1 py-3 bg-white text-black hover:bg-zinc-200 font-bold rounded-xl transition-colors"
                                >
                                    Devam Et
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Test & Complete */}
                    {step === 4 && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 text-center">
                            <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <ShieldCheck className="w-10 h-10 text-blue-500" />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold text-white mb-2">Bağlantıyı Doğrula</h1>
                                <p className="text-zinc-400">
                                    Girdiğin bilgilerin çalışıp çalışmadığını kontrol edelim.
                                </p>
                            </div>

                            {testResult && (
                                <div className={`p-4 rounded-xl flex items-center gap-3 text-left
                                    ${testResult.success ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
                                    {testResult.success ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                                    <span className="text-sm font-medium">{testResult.message}</span>
                                </div>
                            )}

                            <div className="space-y-3">
                                {!testResult?.success ? (
                                    <button
                                        onClick={handleTestConnection}
                                        disabled={loading}
                                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                                        Test Et
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleComplete}
                                        disabled={loading}
                                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                                        {loading ? 'Kaydediliyor...' : 'Kaydet ve Tamamla'}
                                    </button>
                                )}
                                <button onClick={() => setStep(3)} className="text-sm text-zinc-500 hover:text-zinc-400 mt-2">
                                    Webhook Ayarlarına Dön
                                </button>
                            </div>

                            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
                        </div>
                    )}

                </div>

                {/* Footer Links */}
                <div className="flex gap-4 text-xs text-zinc-600 mt-8">
                    <a href="#" className="hover:text-zinc-400">Gizlilik Politikası</a>
                    <a href="#" className="hover:text-zinc-400">Yardım Merkezi</a>
                </div>
            </div>

            {/* SAĞ TARAFI: Motivasyon Paneli (Sadece Masaüstü) */}
            <div className="hidden lg:flex w-[50%] bg-zinc-900 relative overflow-hidden flex-col justify-center p-16">
                {/* Background Gradients */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/20 blur-[120px] rounded-full opacity-50 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 blur-[120px] rounded-full opacity-50 pointer-events-none" />

                <div className="relative z-10 max-w-lg">
                    <h2 className="text-4xl font-bold text-white leading-tight mb-6">
                        Müşteri deneyiminizi <br />
                        <span className="text-emerald-400">yapay zeka</span> ile dönüştürün.
                    </h2>

                    <div className="space-y-6 mb-12">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                <Zap className="w-4 h-4 text-emerald-400" />
                            </div>
                            <span className="text-zinc-300">7/24 Anında Yanıt Sistemi</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                                <Quote className="w-4 h-4 text-blue-400" />
                            </div>
                            <span className="text-zinc-300">Doğal Dil İşleme Teknolojisi</span>
                        </div>
                    </div>

                    {/* Testimonial Card */}
                    <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl relative">
                        <Quote className="absolute top-4 left-4 w-6 h-6 text-zinc-600/50" />
                        <p className="text-zinc-300 mb-4 relative z-10">
                            "Mesaja sayesinde müşteri sorularına yetişmek artık dert değil. Satışlarımın %30 arttığını görmek inanılmaz!"
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                                AY
                            </div>
                            <div>
                                <h5 className="text-white font-medium text-sm">Ahmet Yılmaz</h5>
                                <p className="text-xs text-zinc-500">E-Ticaret Yöneticisi</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
