import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { WhatsAppClient } from '@/lib/whatsapp';
import { successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';
import { TablesInsert, TablesUpdate } from '@/lib/db/types';

const sendSchema = z.object({
    businessId: z.string(),
    customerPhone: z.string(),
    messageText: z.string().min(1),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const validation = sendSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(errorResponse('VALIDATION_ERROR', 'Invalid data', validation.error), { status: 400 });
        }

        const { businessId, customerPhone, messageText } = validation.data;
        const supabase = getSupabaseAdmin();

        // 1. İşletmenin tokenını al
        const { data: business } = await supabase
            .from('businesses')
            .select('whatsapp_phone_id, whatsapp_access_token')
            .eq('id', businessId)
            .single();

        if (!business?.whatsapp_phone_id || !business?.whatsapp_access_token) {
            return NextResponse.json(errorResponse('WHATSAPP_CONFIG_ERROR', 'Business not connected to WhatsApp'), { status: 400 });
        }

        // 2. Mesajı WhatsApp'a gönder
        const whatsapp = new WhatsAppClient(business.whatsapp_phone_id, business.whatsapp_access_token);
        const messageId = await whatsapp.sendTextMessage(customerPhone, messageText);

        // 3. Mesajı Veritabanına Kaydet (Admin olarak)
        const msgInsert: TablesInsert<'messages'> = {
            business_id: businessId,
            sender_phone: 'business', // Özel işaret
            sender_name: 'Admin',
            message_type: 'text',
            message_text: messageText,
            whatsapp_message_id: messageId,
            sender_type: 'admin', // Yeni alan
            status: 'sent',
            created_at: new Date().toISOString()
        };

        const { error: insertError } = await supabase
            .from('messages')
            .insert(msgInsert);

        if (insertError) throw insertError;

        // 4. Konuşmayı Güncelle ve AI'yı Durdur
        const convUpdate: TablesUpdate<'conversations'> = {
            last_message_at: new Date().toISOString(),
            is_ai_paused: true // ÖNEMLİ: Admin yazınca AI susmalı
        };

        await supabase
            .from('conversations')
            .update(convUpdate)
            .eq('business_id', businessId)
            .eq('customer_phone', customerPhone);

        return NextResponse.json(successResponse({ messageId }));

    } catch (error) {
        console.error('Send chat error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', 'Failed to send message'), { status: 500 });
    }
}
