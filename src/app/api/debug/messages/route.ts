/**
 * DEBUG API - Mesajları ham olarak getir
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');
        const conversationId = searchParams.get('conversationId');

        if (!businessId) {
            return NextResponse.json({ error: 'businessId required' }, { status: 400 });
        }

        const supabase = getSupabaseAdmin();

        // Konuşma bilgisini al
        let customerPhone = null;
        if (conversationId) {
            const { data: conv } = await supabase
                .from('conversations')
                .select('customer_phone')
                .eq('id', conversationId)
                .single();
            customerPhone = conv?.customer_phone;
        }

        // TÜM mesajları çek - filtresiz
        const { data: allMessages, error } = await supabase
            .from('messages')
            .select('id, sender_phone, sender_type, sender_name, message_text, ai_response, conversation_id, recipient_phone, created_at')
            .eq('business_id', businessId)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // Mesajları analiz et
        const analysis = {
            total: allMessages?.length || 0,
            customerPhone,
            conversationId,
            messagesByType: {} as Record<string, number>,
            messageSamples: allMessages?.slice(0, 10).map(m => ({
                id: m.id,
                sender_phone: m.sender_phone,
                sender_type: m.sender_type,
                sender_name: m.sender_name,
                text_preview: (m.message_text || m.ai_response || '').substring(0, 50),
                conversation_id: m.conversation_id,
                recipient_phone: m.recipient_phone,
            }))
        };

        // Tip sayımı
        allMessages?.forEach(m => {
            const type = m.sender_type || `phone:${m.sender_phone?.substring(0, 10)}`;
            analysis.messagesByType[type] = (analysis.messagesByType[type] || 0) + 1;
        });

        return NextResponse.json(analysis);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
