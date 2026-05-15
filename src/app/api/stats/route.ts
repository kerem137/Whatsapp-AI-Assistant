/**
 * WhatsApp AI Assistant - Stats API
 * SECURED VERSION 🔒
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { successResponse, errorResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// --- AUTH HELPER ---
async function authenticate(request: NextRequest) {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) return null;
    const token = authHeader.replace('Bearer ', '');
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { global: { headers: { Authorization: `Bearer ${token}` } } }
    );
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
}

// ADMIN Client
function getAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

export async function GET(request: NextRequest) {
    try {
        const user = await authenticate(request);
        if (!user) return NextResponse.json(errorResponse('UNAUTHORIZED', 'Invalid token'), { status: 401 });

        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');

        if (!businessId) return NextResponse.json(errorResponse('MISSING_BUSINESS_ID', 'Business ID is required'), { status: 400 });

        const supabase = getAdminClient();

        // 1. Ownership Check
        const { data: businessData } = await supabase
            .from('businesses')
            .select('*') // Tüm bilgileri alıyoruz çünkü subscription vs lazım
            .eq('id', businessId)
            .single();

        if (!businessData || businessData.user_id !== user.id) {
            return NextResponse.json(errorResponse('FORBIDDEN', 'Access denied'), { status: 403 });
        }

        const business = businessData;

        // 30 Günlük Veri Analizi
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Optimization: Sadece gerekli kolonları çek
        const { data: messagesData } = await supabase
            .from('messages')
            .select('status, ai_confidence')
            .eq('business_id', businessId)
            .gte('created_at', thirtyDaysAgo.toISOString());

        const messages = messagesData || [];
        const totalMessages = messages.length;

        // JS tarafında hesaplama (SQL ile de yapılabilir ama bu seviyede JS daha esnek)
        const respondedMessages = messages.filter(m => m.status === 'responded');
        const escalatedMessages = messages.filter(m => m.status === 'escalated'); // veya 'failed'

        const autoResponseRate = totalMessages > 0
            ? Math.round((respondedMessages.length / totalMessages) * 100)
            : 0;

        const avgConfidence = respondedMessages.length > 0
            ? Math.round(
                respondedMessages.reduce((sum, m) => sum + (m.ai_confidence || 0), 0) /
                respondedMessages.length * 100
            )
            : 0;

        // Top FAQs
        const { data: topFaqs } = await supabase
            .from('faqs')
            .select('question, usage_count')
            .eq('business_id', businessId)
            .order('usage_count', { ascending: false })
            .limit(5);

        // Recent Conversations
        const { data: recentConversations } = await supabase
            .from('conversations')
            .select('*')
            .eq('business_id', businessId)
            .order('last_message_at', { ascending: false })
            .limit(10);

        return NextResponse.json(
            successResponse({
                overview: {
                    totalMessages: business.total_messages_received || 0,
                    monthlyMessages: business.monthly_message_count || 0,
                    autoResponseRate,
                    avgConfidence,
                    escalatedCount: escalatedMessages.length,
                },
                usage: {
                    used: business.monthly_message_count || 0,
                    limit: getMessageLimit(business.subscription_tier || 'free'),
                    percentUsed: Math.round(
                        ((business.monthly_message_count || 0) /
                            getMessageLimit(business.subscription_tier || 'free')) * 100
                    ),
                },
                topFaqs: topFaqs || [],
                recentConversations: recentConversations || [],
                whatsappConnected: !!business.whatsapp_phone_id,
            })
        );
    } catch (error: any) {
        console.error('Stats error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}

function getMessageLimit(tier: string): number {
    const limits: Record<string, number> = {
        'free': 100,
        'starter': 1000,
        'pro': 10000,
        'enterprise': 999999,
    };
    return limits[tier] || 100;
}
