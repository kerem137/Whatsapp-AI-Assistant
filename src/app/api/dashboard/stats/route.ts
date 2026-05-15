
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('business_id') || searchParams.get('businessId');

        if (!businessId) {
            return NextResponse.json(
                errorResponse('MISSING_PARAM', 'business_id is required'),
                { status: 400 }
            );
        }

        const supabase = getSupabaseAdmin();

        // 7 gün öncesini hesapla
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        // Paralel sorgular
        const [conversationsResult, messagesResult, aiRepliesResult, chartDataResult] = await Promise.all([
            // 1. Toplam Konuşmalar
            supabase
                .from('conversations')
                .select('*', { count: 'exact', head: true })
                .eq('business_id', businessId),

            // 2. Toplam Mesajlar
            supabase
                .from('messages')
                .select('*', { count: 'exact', head: true })
                .eq('business_id', businessId),

            // 3. AI Cevapları
            supabase
                .from('messages')
                .select('*', { count: 'exact', head: true })
                .eq('business_id', businessId)
                .eq('sender_type', 'ai'),

            // 4. Grafik Verisi (Son 7 Gün)
            supabase
                .from('messages')
                .select('created_at, sender_type')
                .eq('business_id', businessId)
                .gte('created_at', sevenDaysAgo.toISOString())
        ]);

        // Grafik Verisini İşle
        const rawMessages = chartDataResult.data || [];
        const chartMap = new Map<string, { total: number; ai: number }>();

        // Son 7 günün günlerini hazırla (Boş günler 0 görünsün diye)
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            // Format: "Pzt", "Sal" gibi kısa gün adları
            const dayName = d.toLocaleDateString('tr-TR', { weekday: 'short' });
            chartMap.set(dayName, { total: 0, ai: 0 });
        }

        // Mesajları günlere dağıt
        rawMessages.forEach((msg) => {
            const date = new Date(msg.created_at);
            const dayName = date.toLocaleDateString('tr-TR', { weekday: 'short' });

            if (chartMap.has(dayName)) {
                const dayData = chartMap.get(dayName)!;
                dayData.total += 1;
                if (msg.sender_type === 'ai') {
                    dayData.ai += 1;
                }
            }
        });

        // Map'ten Array'e çevir
        const chartData = Array.from(chartMap.entries()).map(([name, data]) => ({
            name,
            total: data.total,
            ai: data.ai
        }));


        const stats = {
            total_conversations: conversationsResult.count || 0,
            total_messages: messagesResult.count || 0,
            ai_replies: aiRepliesResult.count || 0,
            chartData: chartData
        };

        return NextResponse.json(successResponse(stats));

    } catch (error: any) {
        console.error('Dashboard Stats API Error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', error.message),
            { status: 500 }
        );
    }
}
