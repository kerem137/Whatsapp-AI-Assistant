/**
 * Mesaja - Reset Password Page
 * Split Screen Enterprise Design (Matching Login/Register)
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { MessageSquare, ArrowRight, CheckCircle2, ShieldCheck, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [formData, setFormData] = useState({
        password: '',
        passwordConfirm: '',
    });

    useEffect(() => {
        // Check if user has an active session or a recovery token in the URL hash
        const checkSession = async () => {
            const supabase = createClient();

            // Supabase automatically handles the access_token in the URL hash
            // and creates a session during the OAuth redirect/recovery process.
            const { data: { session }, error } = await supabase.auth.getSession();

            if (error || !session) {
                // Eger session yoksa bu sayfaya direkt erisim yetkisi olmamali
                setError('Şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş. Lütfen tekrar deneyin.');
            }
        };

        checkSession();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.passwordConfirm) {
            setError('Şifreler eşleşmiyor.');
            return;
        }

        if (formData.password.length < 6) {
            setError('Şifre en az 6 karakter olmalıdır.');
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        const supabase = createClient();

        try {
            const { error } = await supabase.auth.updateUser({
                password: formData.password
            });

            if (error) {
                throw error;
            }

            setSuccess('Şifreniz başarıyla güncellendi! Giriş sayfasına yönlendiriliyorsunuz...');

            // 3 saniye sonra login sayfasina yonlendir
            setTimeout(() => {
                router.push('/auth/login');
            }, 3000);

        } catch (err: any) {
            console.error('Password reset finalize error:', err);
            setError(err.message || 'Şifre güncellenirken bir hata oluştu.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="h-screen grid lg:grid-cols-2 bg-zinc-950 overflow-hidden">
            {/* Left Side - Form */}
            <div className="flex flex-col justify-center px-8 lg:px-20 xl:px-32 relative">
                {/* Mobile Background Touch */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-600 to-teal-400 lg:hidden" />

                <div className="mb-10">
                    <Link href="/" className="inline-flex items-center gap-2 mb-12 group">
                        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                            <MessageSquare className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">Mesaja</span>
                    </Link>

                    <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Yeni Şifre Belirleyin</h1>
                    <p className="text-zinc-400">Hesabınız için güçlü ve yeni bir şifre oluşturun.</p>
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
                        <div>
                            <div className="leading-relaxed mb-2">{error}</div>
                            {error.includes('geçersiz veya süresi dolmuş') && (
                                <Link href="/auth/forgot-password" className="inline-block mt-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-lg border border-zinc-700 transition-colors">
                                    Yeni Bağlantı İste
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {!success && !error.includes('geçersiz veya süresi dolmuş') && (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-zinc-300 ml-1">Yeni Şifre</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                                className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all disabled:opacity-50"
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-zinc-300 ml-1">Yeni Şifre (Yeniden)</label>
                            <input
                                type="password"
                                name="passwordConfirm"
                                value={formData.passwordConfirm}
                                onChange={handleChange}
                                required
                                disabled={isLoading}
                                className="w-full h-12 px-4 bg-zinc-900/50 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all disabled:opacity-50"
                                placeholder="••••••••"
                            />
                            <p className="text-xs text-zinc-500 ml-1 mt-2">Şifreniz en az 6 karakterden oluşmalıdır.</p>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 mt-4 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold rounded-xl transition-all disabled:opacity-70 disabled:cursor-wait flex items-center justify-center gap-2 group shadow-lg shadow-white/5"
                        >
                            {isLoading ? 'Güncelleniyor...' : 'Şifremi Kaydet'}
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
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-900/20 via-zinc-900 to-zinc-950" />
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

                <div className="relative z-10 max-w-lg text-center p-8">
                    <div className="w-20 h-20 bg-zinc-900 border border-white/10 rounded-2xl mx-auto mb-8 flex items-center justify-center shadow-xl">
                        <Lock className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-6 leading-tight">Güçlü Bir Şifre Seçin.</h2>
                    <p className="text-lg text-zinc-400 font-light leading-relaxed">
                        Hesabınızın güvenliği bizim için önemli. Lütfen tahmin edilmesi zor, sayı ve harflerden oluşan güçlü bir şifre kullanın.
                    </p>
                </div>
            </div>
        </div>
    );
}
