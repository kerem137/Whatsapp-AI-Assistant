/**
 * Mesaja - Forgot Password Page
 * Split Screen Enterprise Design (Matching Login/Register)
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageSquare, ArrowRight, ArrowLeft, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [email, setEmail] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        const supabase = createClient();

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth/reset-password`,
            });

            if (error) {
                throw error;
            }

            setSuccess('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi. Lütfen gelen kutunuzu kontrol edin.');
        } catch (err: any) {
            console.error('Password reset error:', err);
            setError(err.message || 'Şifre sıfırlama bağlantısı gönderilirken bir hata oluştu.');
        } finally {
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

                    <Link href="/auth/login" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors mb-6 group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Giriş Ekranına Dön
                    </Link>

                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Şifremi Unuttum</h1>
                    <p className="text-zinc-400">Hesabınıza kayıtlı e-posta adresini girin, size bir sıfırlama bağlantısı gönderelim.</p>
                </div>

                {success && (
                    <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-sm flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div className="leading-relaxed">{success}</div>
                    </div>
                )}

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div className="leading-relaxed">{error}</div>
                    </div>
                )}

                {!success && (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-zinc-300 ml-1">Kayıtlı E-posta Adresi</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading}
                                className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all disabled:opacity-50"
                                placeholder="ornek@sirket.com"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 mt-4 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-xl transition-all disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2 group shadow-lg shadow-white/5"
                        >
                            {isLoading ? 'Gönderiliyor...' : 'Doğrulama Bağlantısı Gönder'}
                            {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                        </button>
                    </form>
                )}

                <div className="mt-12 pt-6 border-t border-white/5 text-center">
                    <p className="text-xs text-zinc-600">
                        &copy; 2024 Mesaja AI Technologies. Secure Recovery System.
                    </p>
                </div>
            </div>

            {/* Right Side - Visual */}
            <div className="hidden lg:flex relative bg-zinc-900 items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-zinc-900 to-zinc-950" />
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                <div className="relative z-10 max-w-lg text-center p-8">
                    <div className="w-20 h-20 bg-zinc-900 border border-white/10 rounded-2xl mx-auto mb-8 flex items-center justify-center shadow-xl">
                        <ShieldCheck className="w-10 h-10 text-zinc-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-6 leading-tight">Hesabınız Güvende.</h2>
                    <p className="text-lg text-zinc-400 font-light leading-relaxed">
                        Güvenlik protokollerimiz gereği şifrenizi biz bile göremeyiz. Endişelenmeyin, tek tıkla yeni ve güvenli bir şifre oluşturabilirsiniz.
                    </p>
                </div>
            </div>
        </div>
    );
}
