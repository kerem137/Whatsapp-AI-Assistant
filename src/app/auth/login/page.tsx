/**
 * Mesaja - Login Page
 * Split Screen Enterprise Design
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { MessageSquare, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { login } = useAuth();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    useEffect(() => {
        if (searchParams.get('registered') === 'true') {
            setSuccess('Hesabınız oluşturuldu. Giriş yapabilirsiniz.');
        }
    }, [searchParams]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await login(formData.email, formData.password);

            if (!result.success) {
                setError(result.error || 'Giriş yapılamadı.');
                setIsLoading(false);
                return;
            }

            setSuccess('Giriş başarılı! Yönlendiriliyorsunuz...');
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.message || 'Beklenmeyen bir hata oluştu.');
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen grid lg:grid-cols-2 bg-zinc-950 overflow-hidden">
            {/* Left Side - Form */}
            <div className="flex flex-col justify-center px-8 lg:px-20 xl:px-32 relative">
                {/* Mobile Background Touch */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-cyan-400 lg:hidden" />

                <div className="mb-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-12 group">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                            <MessageSquare className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">Mesaja</span>
                    </Link>

                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Tekrar Hoşgeldiniz</h1>
                    <p className="text-zinc-400">Hesabınıza erişmek için bilgilerinizi girin.</p>
                </div>

                {success && (
                    <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5" />
                        {success}
                    </div>
                )}

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-center gap-3">
                        <ShieldCheck className="w-5 h-5" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-zinc-300 ml-1">E-posta</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            disabled={isLoading}
                            className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50"
                            placeholder="ornek@sirket.com"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between ml-1">
                            <label className="text-sm font-medium text-zinc-300">Şifre</label>
                            <Link href="/auth/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">Şifremi Unuttum</Link>
                        </div>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            disabled={isLoading}
                            className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-12 mt-4 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-xl transition-all disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2 group shadow-lg shadow-white/5"
                    >
                        {isLoading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                        {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                    </button>
                </form>

                <p className="text-center text-sm text-zinc-500 mt-8">
                    Henüz hesabınız yok mu?{' '}
                    <Link href="/auth/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                        Hemen Kayıt Olun
                    </Link>
                </p>

                <div className="mt-12 pt-6 border-t border-white/5 text-center">
                    <p className="text-xs text-zinc-600">
                        &copy; 2024 Mesaja AI Technologies. Secure Login System.
                    </p>
                </div>
            </div>

            {/* Right Side - Visual */}
            <div className="hidden lg:flex relative bg-zinc-900 items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-zinc-900 to-zinc-950" />
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                <div className="relative z-10 max-w-lg text-center p-8">
                    <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-2xl mx-auto mb-8 flex items-center justify-center shadow-2xl shadow-blue-500/30">
                        <MessageSquare className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-6 leading-tight">Müşterilerinize 7/24 <br /> Destek Verin.</h2>
                    <p className="text-xl text-zinc-400 font-light leading-relaxed">
                        "Yapay zeka asistanımız sayesinde satışlarımız %40 arttı ve müşteri memnuniyeti zirveye ulaştı."
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <span className="text-sm font-medium text-zinc-300">TRUSTPILOT 4.9/5</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
