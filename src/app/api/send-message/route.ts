
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/utils';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { conversation_id, message, business_id } = body;

        // 1. Validasyon
        if (!conversation_id || !message || !business_id) {
            return NextResponse.json(
                errorResponse('VALIDATION_ERROR', 'conversation_id, message ve business_id zorunludur.'),
                { status: 400 }
            );
        }

        const supabase = getSupabaseAdmin();

        // 2. Business Bilgilerini (Token & Phone ID) Çek
        const { data: business, error: busError } = await supabase
            .from('businesses')
            .select('whatsapp_access_token, whatsapp_phone_id')
            .eq('id', business_id)
            .single();

        if (busError || !business) {
            return NextResponse.json(errorResponse('BUSINESS_NOT_FOUND', 'İşletme bulunamadı.'), { status: 404 });
        }

        // Token ve ID kontrolü (DB'de yoksa ENV'e bak)
        const accessToken = business.whatsapp_access_token || process.env.WHATSAPP_ACCESS_TOKEN;
        const phoneId = business.whatsapp_phone_id || process.env.WHATSAPP_PHONE_ID;

        if (!accessToken || !phoneId) {
            return NextResponse.json(errorResponse('MISSING_CREDENTIALS', 'WhatsApp kimlik bilgileri eksik.'), { status: 400 });
        }

        // 3. Müşteri Numarasını Çek
        const { data: conversation, error: convError } = await supabase
            .from('conversations')
            .select('customer_phone')
            .eq('id', conversation_id)
            .single();

        if (convError || !conversation) {
            return NextResponse.json(errorResponse('CONVERSATION_NOT_FOUND', 'Konuşma bulunamadı.'), { status: 404 });
        }

        // 4. WhatsApp API'ye İstek At (Native fetch ile)
        const url = `https://graph.facebook.com/v17.0/${phoneId}/messages`;

        const waResponse = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: conversation.customer_phone,
                type: 'text',
                text: { body: message }
            })
        });

        const waData = await waResponse.json();

        if (!waResponse.ok) {
            console.error('WhatsApp API Error:', waData);
            return NextResponse.json(
                errorResponse('WHATSAPP_API_ERROR', waData.error?.message || 'WhatsApp API hatası'),
                { status: 502 }
            );
        }

        const whatsappMessageId = waData.messages?.[0]?.id || 'unknown';

        // 5. Mesajı Veritabanına Kaydet
        const now = new Date().toISOString();
        const { data: savedMessage, error: saveError } = await supabase
            .from('messages')
            .insert({
                business_id: business_id,
                conversation_id: conversation_id,
                sender_phone: 'business',
                sender_name: 'Yetkili',
                message_text: message,
                message_type: 'text',
                whatsapp_message_id: whatsappMessageId,
                status: 'sent',
                sender_type: 'business', // Frontend'de sağda görünmesi için
                created_at: now,
                requires_human: false,
                human_response: message // Manuel gönderildiğini işaret etmek için opsiyonel
            })
            .select()
            .single();

        if (saveError) {
            console.error('DB Save Error:', saveError);
            // Mesaj gitti ama kaydedilemedi. Kullanıcıya başarı dönelim ama uyarı verelim.
            return NextResponse.json({
                success: true,
                warning: 'Mesaj gönderildi ama veritabanına kaydedilemedi.',
                whatsapp_id: whatsappMessageId
            });
        }

        // Konuşmanın 'last_message_at' sütununu güncelle
        await supabase
            .from('conversations')
            .update({ last_message_at: now, updated_at: now })
            .eq('id', conversation_id);

        return NextResponse.json(successResponse(savedMessage));

    } catch (error: any) {
        console.error('Send Message Key Error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}
