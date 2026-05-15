'use client';

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function OverviewChart({ data }: { data: any[] }) {
    // Veri Yoksa veya Boşsa Placeholder Göster
    if (!data || data.length === 0) {
        return (
            <div className="flex h-64 w-full flex-col items-center justify-center rounded-lg border border-gray-700 border-dashed bg-gray-800/50">
                <svg className="h-10 w-10 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="mt-2 text-sm text-gray-500">Henüz görüntülenecek veri yok</p>
            </div>
        );
    }

    // Grafik Render Et
    return (
        <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
                    <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#9CA3AF', fontSize: 12 }}
                        dy={10}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#9CA3AF', fontSize: 12 }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1F2937',
                            borderRadius: '8px',
                            border: '1px solid #374151',
                            color: '#F3F4F6',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)'
                        }}
                        itemStyle={{ color: '#E5E7EB' }}
                        cursor={{ fill: '#374151', opacity: 0.4 }}
                    />
                    <Bar dataKey="msg" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
