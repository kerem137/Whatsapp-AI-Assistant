'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { OverviewChart } from '@/components/dashboard/overview-chart';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
    Users, MessageSquare, Sparkles, ArrowRight,
    Calendar, BarChart3, Settings, Plus, ArrowUpRight,
    TrendingUp
} from 'lucide-react';

interface DashboardStats {
    totalConversations: number;
    totalMessages: number;
    aiReplies: number;
    chartData?: { name: string; total: number; ai: number }[];
}

interface RecentMessage {
    id: string;
    sender_phone: string;
    message_text: string | null;
    status: string;
    created_at: string;
    sender_type: string;
}

export default function DashboardPage() {
    const supabase = createClient();
    const [loading, setLoading] = useState(true);
    const [businessName, setBusinessName] = useState('İşletme');
    const [currentDate, setCurrentDate] = useState('');

    const [stats, setStats] = useState<DashboardStats>({
        totalConversations: 0,
        totalMessages: 0,
        aiReplies: 0,
        chartData: []
    });
    const [recentActivity, setRecentActivity] = useState<RecentMessage[]>([]);

    useEffect(() => {
        const date = new Date();
        const formatter = new Intl.DateTimeFormat('tr-TR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        setCurrentDate(formatter.format(date));

        async function fetchDashboardData() {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) {
                    setLoading(false);
                    return;
                }

                const { data: business } = await supabase
                    .from('businesses')
                    .select('id, name, owner_name')
                    .eq('user_id', user.id)
                    .single();

                if (business) {
                    setBusinessName(business.name || business.owner_name || 'İşletme');

                    // Parallel Data Fetching for Speed
                    const [statsRes, messagesRes] = await Promise.all([
                        fetch(`/api/dashboard/stats?businessId=${business.id}`),
                        supabase
                            .from('messages')
                            .select('id, sender_phone, message_text, status, created_at, sender_type')
                            .eq('business_id', business.id)
                            .order('created_at', { ascending: false })
                            .limit(5)
                    ]);

                    const statsData = await statsRes.json();
                    if (statsRes.ok && statsData.success) {
                        setStats(statsData.data);
                    }

                    if (messagesRes.data) {
                        setRecentActivity(messagesRes.data);
                    }
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                // Minimum loading shim to prevent flicker
                setTimeout(() => setLoading(false), 300);
            }
        }

        fetchDashboardData();
    }, [supabase]);

    const aiImpactPercentage = stats.totalMessages > 0
        ? Math.round((stats.aiReplies / stats.totalMessages) * 100)
        : 0;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/5">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">
                        Hoş geldin, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">{loading ? '...' : businessName}</span>
                    </h1>
                    <p className="text-zinc-400 mt-2 text-sm max-w-lg">
                        İşletmeniz için güncel durum özeti ve performans metrikleri.
                    </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 animate-pulse">
                        Sistem Çevrimiçi
                    </span>
                    <div className="flex items-center gap-2 text-zinc-400 bg-zinc-900/80 px-4 py-2 rounded-lg border border-white/5 shadow-sm">
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm font-medium">{currentDate}</span>
                    </div>
                </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard
                    title="Toplam Sohbet"
                    value={loading ? undefined : stats.totalConversations}
                    icon={Users}
                    color="blue"
                    trend="Tüm Zamanlar"
                />
                <KpiCard
                    title="Toplam Mesaj"
                    value={loading ? undefined : stats.totalMessages}
                    icon={MessageSquare}
                    color="emerald"
                    trend="Aktif Trafik"
                />
                <KpiCard
                    title="AI Yanıtları"
                    value={loading ? undefined : stats.aiReplies}
                    icon={Sparkles}
                    color="purple"
                    trend={`%${aiImpactPercentage} Otomasyon`}
                    footer="Otonom yanıtlanan mesajlar"
                />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Chart Section */}
                <div className="lg:col-span-2 bg-zinc-900/40 backdrop-blur-sm border border-white/5 rounded-xl p-6 shadow-sm">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-emerald-500" />
                                Haftalık Trafik
                            </h3>
                            <p className="text-sm text-zinc-500">Son 7 günlük mesajlaşma yoğunluğu.</p>
                        </div>
                    </div>
                    <div className="w-full h-[300px]">
                        {loading ? (
                            <Skeleton className="w-full h-full rounded-lg bg-zinc-800/20" />
                        ) : (
                            <OverviewChart data={stats.chartData || []} />
                        )}
                    </div>
                </div>

                {/* Right Column: Tips & Actions */}
                <div className="space-y-6">
                    {/* Pro Tip Card */}
                    <div className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/10 rounded-xl p-6">
                        <h4 className="text-violet-400 font-semibold text-xs uppercase tracking-wider mb-3 flex items-center gap-2">
                            <Sparkles className="w-3 h-3" /> İpucu
                        </h4>
                        <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                            İşletme çalışma saatlerinizi "SSS" bölümüne ekleyerek, mesai dışı gelen sorulara botun otomatik yanıt vermesini sağlayabilirsiniz.
                        </p>
                        <Link href="/dashboard/faqs" className="group w-full py-2.5 bg-violet-500/10 hover:bg-violet-500/20 text-violet-300 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 border border-violet-500/20">
                            SSS'leri Düzenle <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </Link>
                    </div>

                    {/* Quick Stats Mini */}
                    <div className="bg-zinc-900/40 border border-white/5 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-medium text-zinc-400">Sistem Durumu</span>
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-zinc-500">API Latency</span>
                                <span className="text-emerald-400 font-mono">~45ms</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-zinc-500">AI Model</span>
                                <span className="text-zinc-300">Llama 3.3</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activity Section */}
            <div className="bg-zinc-900/40 backdrop-blur-sm border border-white/5 rounded-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between bg-zinc-900/50">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-emerald-500" />
                        Son Mesaj Aktiviteleri
                    </h3>
                    <Link href="/dashboard/messages" className="text-xs font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-1 group">
                        Tüm mesajları gör <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                </div>

                <div className="p-0">
                    {loading ? (
                        <div className="p-4 space-y-3">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-12 w-full bg-zinc-800/30 rounded-lg" />
                            ))}
                        </div>
                    ) : recentActivity.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                            <MessageSquare className="w-10 h-10 mb-3 opacity-20" />
                            <p className="text-sm">Henüz bir aktivite kaydı yok.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-zinc-400">
                                <thead className="bg-white/5 text-xs uppercase text-zinc-500 font-medium">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">Gönderen</th>
                                        <th className="px-6 py-3 font-medium">Mesaj</th>
                                        <th className="px-6 py-3 font-medium">Zaman</th>
                                        <th className="px-6 py-3 font-medium text-right">Durum</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {recentActivity.map((msg) => (
                                        <tr key={msg.id} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-6 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold border transition-colors",
                                                        msg.sender_type === 'ai' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20 group-hover:border-purple-500/40' :
                                                            msg.sender_type === 'business' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                                'bg-zinc-800 text-zinc-400 border-zinc-700'
                                                    )}>
                                                        {msg.sender_type === 'ai' ? 'AI' : (msg.sender_type === 'business' ? 'B' : 'K')}
                                                    </div>
                                                    <span className="text-zinc-200 font-medium text-xs sm:text-sm">
                                                        {msg.sender_type === 'ai' ? 'Asistan' : (msg.sender_type === 'business' ? 'Siz' : msg.sender_phone)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3.5 max-w-xs truncate text-zinc-500 group-hover:text-zinc-400 transition-colors">
                                                {msg.message_text || '(Medya İçeriği)'}
                                            </td>
                                            <td className="px-6 py-3.5 whitespace-nowrap font-mono text-xs text-zinc-600 group-hover:text-zinc-500">
                                                {new Date(msg.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="px-6 py-3.5 text-right">
                                                <StatusBadge status={msg.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// Sub-components for cleaner code
function KpiCard({ title, value, icon: Icon, color, trend, footer }: any) {
    const colors: any = {
        blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
        emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        purple: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    };

    const activeColor = colors[color] || colors.blue;

    return (
        <div className="group bg-zinc-900/40 backdrop-blur-sm border border-white/5 rounded-xl p-6 hover:border-zinc-700/50 hover:bg-zinc-900/60 transition-all duration-300 shadow-sm relative overflow-hidden">
            {/* Background Glow Effect */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full ${color === 'blue' ? 'bg-blue-500/5' : color === 'purple' ? 'bg-purple-500/5' : 'bg-emerald-500/5'} blur-2xl group-hover:scale-150 transition-transform duration-500`}></div>

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={cn("p-2.5 rounded-lg border", activeColor)}>
                    <Icon className="w-5 h-5" />
                </div>
                {trend && (
                    <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-950/50 px-2 py-1 rounded border border-white/5 uppercase tracking-wide">
                        {trend}
                    </span>
                )}
            </div>
            <div className="relative z-10">
                <span className="text-sm text-zinc-400 font-medium block mb-1 group-hover:text-zinc-300 transition-colors">{title}</span>
                <div className="text-3xl font-bold text-white tracking-tight">
                    {value === undefined ? (
                        <Skeleton className="h-9 w-24 bg-zinc-800" />
                    ) : (
                        value.toLocaleString()
                    )}
                </div>
                {footer && <p className="text-xs text-zinc-500 mt-2">{footer}</p>}
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    if (status === 'read') {
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border bg-blue-500/5 text-blue-400 border-blue-500/10">Okundu</span>;
    }
    if (status === 'sent') {
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border bg-emerald-500/5 text-emerald-400 border-emerald-500/10">İletildi</span>;
    }
    return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border bg-zinc-800 text-zinc-400 border-zinc-700">Alındı</span>;
}
