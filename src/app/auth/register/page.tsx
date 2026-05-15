/**
 * Mesaja - Register Page
 * Split Screen Enterprise Design
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { MessageSquare, ArrowRight, ArrowLeft, CheckCircle2, Building2, User, Phone, Lock } from 'lucide-react';

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [step, setStep] = useState(1);

    // Form State
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        passwordConfirm: '',
        businessName: '',
        ownerName: '',
        phone: '',
        sector: '',
    });

    const sectors = [
        { value: 'ecommerce', label: 'E-Ticaret' },
        { value: 'retail', label: 'Perakende' },
        { value: 'food', label: 'Yiyecek ve İçecek' },
        { value: 'health', label: 'Sağlık & Medikal' },
        { value: 'service', label: 'Hizmet Sektörü' },
        { value: 'education', label: 'Eğitim & Danışmanlık' },
        { value: 'other', label: 'Diğer' },
    ];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleStep1 = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.passwordConfirm) {
            setError('Şifreler eşleşmiyor');
            return;
        }
        if (formData.password.length < 6) {
            setError('Şifre en az 6 karakter olmalı');
            return;
        }
        setStep(2);
    };

    const handleStep2 = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const supabase = createClient();
        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email: formData.email,
                password: formData.password,
                options: {
                    data: {
                        businessName: formData.businessName,
                        contactPerson: formData.ownerName,
                        phone: formData.phone,
                        sector: formData.sector
                    }
                }
            });

            if (signUpError) throw signUpError;

            if (data.session) {
                router.refresh();
                router.push('/dashboard/onboarding');
            } else {
                setError('Hesap oluşturuldu! Lütfen e-postanızı onaylayın.');
            }
        } catch (err: any) {
            console.error('Registration error:', err);
            setError(err.message || 'Kayıt sırasında bir hata oluştu.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen grid lg:grid-cols-2 bg-zinc-950 overflow-hidden">
            {/* Left Side - Form */}
            <div className="flex flex-col justify-center px-8 lg:px-20 xl:px-32 relative overflow-y-auto">
                {/* Mobile Background Touch */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-600 to-teal-400 lg:hidden" />

                <div className="py-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-10 group">
                        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                            <MessageSquare className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">Mesaja</span>
                    </Link>

                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Hesap Oluştur</h1>
                    <p className="text-zinc-400 mb-8">14 gün boyunca tüm özellikleri ücretsiz deneyin.</p>

                    {/* Progress Indicator */}
                    <div className="flex items-center gap-2 mb-8">
                        <div className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
                        <div className={`h-1.5 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3 animate-pulse">
                            <ArrowRight className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    {step === 1 ? (
                        <form onSubmit={handleStep1} className="space-y-5 animate-in slide-in-from-right-4 fade-in duration-300">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-zinc-300 ml-1">İş E-postası</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                    placeholder="ornek@sirket.com"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-zinc-300 ml-1">Şifre</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                        placeholder="••••••"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-sm font-medium text-zinc-300 ml-1">Tekrar</label>
                                    <input
                                        type="password"
                                        name="passwordConfirm"
                                        value={formData.passwordConfirm}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                        placeholder="••••••"
                                    />
                                </div>
                            </div>
                            <p className="text-xs text-zinc-500 ml-1">En az 6 karakterli güçlü bir şifre seçin.</p>

                            <button
                                type="submit"
                                className="w-full h-12 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 group shadow-lg shadow-white/5"
                            >
                                Devam Et
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleStep2} className="space-y-5 animate-in slide-in-from-right-4 fade-in duration-300">
                            <div className="space-y-1.5">
                                <div className="flex items-center gap-2 mb-1">
                                    <Building2 className="w-4 h-4 text-zinc-400" />
                                    <label className="text-sm font-medium text-zinc-300">İşletme Adı</label>
                                </div>
                                <input
                                    type="text"
                                    name="businessName"
                                    value={formData.businessName}
                                    onChange={handleChange}
                                    required
                                    className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                    placeholder="Örn: Atlas Cafe"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 mb-1">
                                        <User className="w-4 h-4 text-zinc-400" />
                                        <label className="text-sm font-medium text-zinc-300">Yetkili</label>
                                    </div>
                                    <input
                                        type="text"
                                        name="ownerName"
                                        value={formData.ownerName}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                        placeholder="Ad Soyad"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Phone className="w-4 h-4 text-zinc-400" />
                                        <label className="text-sm font-medium text-zinc-300">Telefon</label>
                                    </div>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                        className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                        placeholder="05XX..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-zinc-300 ml-1">Sektör</label>
                                <select
                                    name="sector"
                                    value={formData.sector}
                                    onChange={handleChange}
                                    required
                                    className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all appearance-none"
                                >
                                    <option value="" className="bg-zinc-900">Sektör Seçiniz</option>
                                    {sectors.map(sector => (
                                        <option key={sector.value} value={sector.value} className="bg-zinc-900">
                                            {sector.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="w-1/3 h-12 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-medium rounded-xl transition-colors text-sm"
                                >
                                    Geri
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-70 disabled:cursor-wait"
                                >
                                    {isLoading ? 'Hesap Oluşturuluyor...' : 'Kaydı Tamamla'}
                                </button>
                            </div>
                        </form>
                    )}

                    <p className="text-center text-sm text-zinc-500 mt-8">
                        Zaten hesabınız var mı?{' '}
                        <Link href="/auth/login" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
                            Giriş Yapın
                        </Link>
                    </p>
                </div>
            </div>

            {/* Right Side - Visual */}
            <div className="hidden lg:flex relative bg-zinc-900 items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-900/20 via-zinc-900 to-zinc-950" />
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>

                <div className="relative z-10 max-w-lg">
                    <div className="bg-zinc-950/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-full bg-zinc-800 border border-white/5" />
                            <div className="space-y-2">
                                <div className="h-2 w-32 bg-zinc-800 rounded-full" />
                                <div className="h-2 w-20 bg-zinc-800 rounded-full" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-start">
                                <div className="bg-zinc-800 rounded-2xl rounded-tl-none px-4 py-3 max-w-[80%] text-sm text-zinc-400">
                                    Merhaba, siparişim ne zaman kargoya verilir?
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <div className="bg-emerald-600 rounded-2xl rounded-tr-none px-4 py-3 max-w-[80%] text-sm text-white shadow-lg shadow-emerald-900/20">
                                    Siparişiniz yarın kargoya verilecektir. Takip numaranız SMS ile iletildi! ✨
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between text-xs text-zinc-500">
                            <span>Otomatik Yanıt Sistemi</span>
                            <span className="text-emerald-500 font-medium">Aktif ●</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
