/**
 * Mesaja - Modern Dashboard Layout
 * Premium UI/UX, Smooth Transitions, Lucide Icons
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
    LayoutDashboard,
    MessageSquare,
    ShieldQuestion,
    Settings,
    Menu,
    X,
    LogOut,
    Sparkles,
    ChevronDown,
    Zap
} from 'lucide-react';

// Navigation Items with Icons
const navigation = [
    { name: 'Genel Bakış', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Mesajlar', href: '/dashboard/messages', icon: MessageSquare },
    { name: 'Otomatik Yanıtlar (SSS)', href: '/dashboard/faqs', icon: ShieldQuestion },
    { name: 'Ayarlar', href: '/dashboard/settings', icon: Settings },
];

const planNames: Record<string, string> = {
    'free': 'Ücretsiz',
    'starter': 'Başlangıç',
    'pro': 'Professional',
    'enterprise': 'Enterprise',
};

const planLimits: Record<string, number> = {
    'free': 100,
    'starter': 1000,
    'pro': 10000,
    'enterprise': 999999,
};

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Hooks
    const pathname = usePathname();
    const router = useRouter();
    const { business, user, logout } = useAuth();

    // State
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [isChecking, setIsChecking] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);

    // Auth Check
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const supabase = createClient();
                const { data: { user }, error } = await supabase.auth.getUser();
                if (error || !user) {
                    router.replace('/auth/login');
                } else {
                    setIsAuthorized(true);
                }
            } catch {
                router.replace('/auth/login');
            } finally {
                setIsChecking(false);
            }
        };
        checkAuth();
    }, [router]);

    // Onboarding Enforcer
    useEffect(() => {
        if (isAuthorized && business) {
            const biz = business as any;
            const isOnboarding = pathname?.startsWith('/dashboard/onboarding');
            const isSetupComplete = biz.whatsappConnected && biz.isOnboardingCompleted;

            if (!isSetupComplete && !isOnboarding) {
                router.replace('/dashboard/onboarding');
            }
        }
    }, [isAuthorized, business, pathname, router]);

    // Derived State
    const tier = business?.subscriptionTier || 'free';
    const used = business?.stats?.monthlyMessageCount || 0;
    const limit = planLimits[tier] || 100;
    const percentUsed = Math.min(Math.round((used / limit) * 100), 100);
    const ownerInitial = (business?.ownerName || 'U').charAt(0).toUpperCase();

    // Loading State
    if (isChecking) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <div className="text-muted-foreground text-sm animate-pulse">Yükleniyor...</div>
                </div>
            </div>
        );
    }

    if (!isAuthorized) return null;

    if (pathname?.startsWith('/dashboard/onboarding')) {
        return <>{children}</>;
    }

    return (
        <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
            {/* Mobile Sidebar Backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden animate-in fade-in duration-200"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed top-0 left-0 z-50 h-full w-64 bg-background/95 backdrop-blur-xl border-r border-border transition-transform duration-300 ease-in-out lg:translate-x-0",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Logo Area */}
                <div className="h-16 flex items-center px-6 border-b border-zinc-800/60">
                    <div className="flex items-center gap-2 text-emerald-500">
                        <Zap className="w-6 h-6 fill-current" />
                        <span className="text-lg font-bold text-white tracking-tight">Mesaja</span>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="p-4 space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                                    isActive
                                        ? "bg-emerald-500/10 text-emerald-500"
                                        : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                                )}
                            >
                                <item.icon className={cn("w-5 h-5", isActive ? "text-emerald-500" : "text-zinc-500 group-hover:text-zinc-300")} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom Stats Card */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-zinc-800/60 bg-zinc-900/50">
                    <div className="p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-zinc-400">Aylık Kota</span>
                            <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded",
                                percentUsed > 90 ? "bg-red-500/20 text-red-500" : "bg-emerald-500/20 text-emerald-500"
                            )}>
                                {planNames[tier]}
                            </span>
                        </div>
                        <div className="flex items-end justify-between text-xs text-zinc-500 mb-2">
                            <span>{used.toLocaleString()}</span>
                            <span>{limit.toLocaleString()}</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                                className={cn("h-full rounded-full transition-all duration-500",
                                    percentUsed > 90 ? "bg-red-500" :
                                        percentUsed > 70 ? "bg-amber-500" : "bg-emerald-500"
                                )}
                                style={{ width: `${percentUsed}%` }}
                            />
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content Wrapper */}
            <div className="lg:pl-64 flex flex-col min-h-screen transition-all duration-300">
                {/* Header */}
                <header className="h-16 sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-zinc-800/60 px-4 sm:px-6 flex items-center justify-between">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="lg:hidden p-2 -ml-2 text-zinc-400 hover:text-white transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <div className="flex items-center gap-2 lg:hidden">
                        <Zap className="w-5 h-5 text-emerald-500" />
                        <span className="font-semibold text-white">Mesaja</span>
                    </div>

                    <div className="hidden lg:block">
                        {/* Breadcrumb or Page Title can go here */}
                    </div>

                    {/* User Menu */}
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 transition-all group"
                            >
                                <div className="w-7 h-7 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-emerald-500/20">
                                    {ownerInitial}
                                </div>
                                <div className="hidden md:flex flex-col items-start mr-1">
                                    <span className="text-xs font-semibold text-zinc-200 leading-none">{business?.ownerName}</span>
                                    <span className="text-[10px] text-zinc-500 leading-none mt-1">{business?.name}</span>
                                </div>
                                <ChevronDown className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                            </button>

                            {/* Dropdown */}
                            {showUserMenu && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                                    <div className="absolute right-0 top-full mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 py-1 animate-in fade-in zoom-in-95 duration-100">
                                        <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                                            <p className="text-sm font-medium text-white truncate">{business?.ownerName}</p>
                                            <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
                                        </div>

                                        <Link
                                            href="/dashboard/settings"
                                            onClick={() => setShowUserMenu(false)}
                                            className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors mx-1 rounded-lg"
                                        >
                                            <Settings className="w-4 h-4" />
                                            Ayarlar
                                        </Link>

                                        <button
                                            onClick={() => {
                                                setShowUserMenu(false);
                                                logout();
                                            }}
                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors mx-1 rounded-lg mt-1"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Çıkış Yap
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
                    {children}
                </main>
            </div>
        </div>
    );
}
