'use client';

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface OverviewChartProps {
    data: {
        name: string;
        total: number;
        ai: number;
    }[];
}

export function OverviewChart({ data }: OverviewChartProps) {
    return (
        <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{
                        top: 20,
                        right: 0,
                        left: -20,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorAi" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis
                        dataKey="name"
                        stroke="#52525b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                    />
                    <YAxis
                        stroke="#52525b"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#18181b', // bg-zinc-900
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            fontSize: '12px',
                        }}
                        labelStyle={{ color: '#a1a1aa' }} // text-zinc-400
                        itemStyle={{ color: '#fff' }}
                        cursor={{ stroke: '#3f3f46', strokeWidth: 1 }}
                    />
                    <Area
                        type="monotone"
                        dataKey="total"
                        name="Toplam Mesaj"
                        stroke="#3b82f6" // blue-500
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorTotal)"
                    />
                    <Area
                        type="monotone"
                        dataKey="ai"
                        name="AI Yanıtı"
                        stroke="#a855f7" // purple-500
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorAi)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
