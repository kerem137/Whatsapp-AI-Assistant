/**
 * Mesaja - Auth Context
 * Kullanıcı oturumu ve işletme bilgilerini yönetir
 */

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface User {
    id: string;
    email: string;
}

interface Business {
    id: string;
    name: string;
    ownerName: string;
    email: string;
    phone: string;
    sector: string;
    description: string | null;
    address: string | null;
    whatsappConnected: boolean;
    whatsappVerified: boolean;
    webhookVerifyToken?: string | null;
    isOnboardingCompleted: boolean;
    subscriptionTier: string;
    stats: {
        totalMessagesReceived: number;
        totalMessagesSent: number;
        monthlyMessageCount: number;
    };
}

interface AuthContextType {
    user: User | null;
    business: Business | null;
    accessToken: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    refreshBusiness: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const supabase = createClient();
    const [user, setUser] = useState<User | null>(null);
    const [business, setBusiness] = useState<Business | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Sayfa yüklendiğinde localStorage'dan session'ı al
    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        const savedUser = localStorage.getItem('user');
        const savedBusiness = localStorage.getItem('business');

        if (token && savedUser) {
            setAccessToken(token);
            setUser(JSON.parse(savedUser));
            if (savedBusiness) {
                setBusiness(JSON.parse(savedBusiness));
            }
            // Güncel bilgileri API'den al
            fetchCurrentBusiness(token);
        }
        setIsLoading(false);
    }, []);

    const fetchCurrentBusiness = async (token: string) => {
        try {
            const response = await fetch('/api/businesses/me', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (data.data) {
                    setUser(data.data.user);
                    setBusiness(data.data.business);
                    localStorage.setItem('user', JSON.stringify(data.data.user));
                    localStorage.setItem('business', JSON.stringify(data.data.business));
                }
            } else if (response.status === 401) {
                // Token geçersiz, logout yap
                logout();
            }
        } catch (error) {
            console.error('Failed to fetch business:', error);
        }
    };

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        try {
            // 1. Supabase ile giriş yap (Client-side)
            // Bu işlem otomatik olarak session cookie'lerini ve localStorage'ı ayarlar.
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                return { success: false, error: 'E-posta veya şifre hatalı' };
            }

            if (data.session) {
                const token = data.session.access_token;
                setAccessToken(token);
                setUser({ id: data.user.id, email: data.user.email! });
                localStorage.setItem('accessToken', token);
                localStorage.setItem('user', JSON.stringify({ id: data.user.id, email: data.user.email }));

                // 2. İşletme bilgilerini çek
                await fetchCurrentBusiness(token);

                // 3. Router refresh ve redirect işlemlerini Context dışında yapmak daha güvenlidir 
                // ama burada state'in güncellenmesini bekleyip return true dönüyoruz.
                return { success: true };
            }

            return { success: false, error: 'Oturum açılamadı' };
        } catch (err: any) {
            console.error('Login error:', err);
            return { success: false, error: err.message || 'Bağlantı hatası' };
        }
    };

    const logout = async () => {
        try {
            await supabase.auth.signOut();
        } catch (error) {
            console.error('Logout error:', error);
        }

        setUser(null);
        setBusiness(null);
        setAccessToken(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        localStorage.removeItem('business');
        localStorage.removeItem('demo_user');

        router.refresh();
        router.replace('/auth/login');
    };

    const refreshBusiness = async () => {
        const token = accessToken || localStorage.getItem('accessToken');
        if (token) {
            await fetchCurrentBusiness(token);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                business,
                accessToken,
                isLoading,
                isAuthenticated: !!user && !!accessToken,
                login,
                logout,
                refreshBusiness,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
