/**
 * WhatsApp Webhook - TEMİZ VERSİYON
 * Sadece çalışan, basit kod
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { env } from '@/lib/env';
import { checkRateLimit } from '@/lib/utils/index';

// GET - Webhook doğrulama
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const mode = searchParams.get('hub.mode');
    const token = searchParams.get('hub.verify_token');
    const challenge = searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token) {
        const supabase = getSupabaseAdmin();
        const { data: business } = await supabase
            .from('businesses')
            .select('id')
            .eq('webhook_verify_token', token)
            .single();

        if (business) {
            console.log('✅ Webhook verified dynamically for business:', business.id);
            return new NextResponse(challenge, { status: 200 });
        } else {
            // Fallback for global env var if someone is using the old master token
            const verifyToken = env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
            if (token === verifyToken && verifyToken) {
                console.log('✅ Webhook verified with env fallback');
                return new NextResponse(challenge, { status: 200 });
            }
        }
    }

    console.warn('❌ Webhook verification failed for token:', token);
    return new NextResponse('Forbidden', { status: 403 });
}

// POST - Mesaj işleme
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        console.log('📨 Webhook received');

        // WhatsApp mesajını parse et
        const entry = body.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;
        const messages = value?.messages;

        if (!messages || messages.length === 0) {
            return NextResponse.json({ status: 'no messages' });
        }

        const message = messages[0];
        const from = message.from; // Müşteri telefon numarası
        const textBody = message.text?.body || '';
        const phoneNumberId = value.metadata?.phone_number_id;
        const senderName = value.contacts?.[0]?.profile?.name || null;

        // --- RATE LIMITING (Spam Koruması) ---
        // Her kullanıcı (telefon numarası) dakikada en fazla 15 mesaj gönderebilsin
        const rateLimit = checkRateLimit(`wa_${from}`, 15, 60000);
        if (!rateLimit.allowed) {
            console.warn(`⚠️ Rate limit exceeded for phone: ${from}`);
            // 200 dönmeli ki WA tekrar tekrar gönderip sistemi yormasın
            return NextResponse.json({ status: 'rate_limited' }, { status: 200 });
        }

        console.log(`📱 Message from ${from}: ${textBody}`);

        const supabase = getSupabaseAdmin();

        // 1. İşletmeyi bul
        const { data: business } = await supabase
            .from('businesses')
            .select('*')
            .eq('whatsapp_phone_id', phoneNumberId)
            .single();

        if (!business) {
            console.error('❌ Business not found for phone:', phoneNumberId);
            return NextResponse.json({ status: 'business not found' });
        }

        // 2. Konuşmayı bul veya oluştur
        let conversationId: string | undefined;
        let isAiPaused = false;

        // Önce var olanı bulmaya çalış (limit 1 ile duplicate olsa bile patlamaz)
        const { data: existingConvs } = await supabase
            .from('conversations')
            .select('id, is_ai_paused, message_count')
            .eq('business_id', business.id)
            .eq('customer_phone', from)
            .limit(1);

        const existingConv = existingConvs?.[0];

        if (existingConv) {
            conversationId = existingConv.id;
            isAiPaused = existingConv.is_ai_paused || false;

            // Güncelle
            if (conversationId) {
                await supabase
                    .from('conversations')
                    .update({
                        last_message_at: new Date().toISOString(),
                        message_count: existingConv.message_count + 1 || 1
                    })
                    .eq('id', conversationId);
            }
        } else {
            // Yeni konuşma oluştur
            const { data: newConv, error: convError } = await supabase
                .from('conversations')
                .insert({
                    business_id: business.id,
                    customer_phone: from,
                    last_message_at: new Date().toISOString(),
                })
                .select()
                .single();

            if (convError) {
                console.error('❌ Conversation create error:', convError);
            }
            conversationId = newConv?.id;
        }

        // conversation oluşturulamadıysa mesajları kaydetme
        if (!conversationId) {
            console.error('❌ Conversation could not be created');
            return NextResponse.json({ status: 'conversation error' });
        }

        // 3. KULLANICI MESAJINI KAYDET
        const { error: userMsgError } = await supabase
            .from('messages')
            .insert({
                business_id: business.id,
                conversation_id: conversationId,
                sender_phone: from,
                sender_type: 'user',
                message_text: textBody,
                message_type: 'text',
                whatsapp_message_id: message.id,
                status: 'received',
                created_at: new Date().toISOString(),
            });

        if (userMsgError) {
            console.error('❌ User message save error:', userMsgError);
        } else {
            console.log('✅ User message saved');
        }

        // AI DURAKLATILMIŞSA BURADA DUR
        if (isAiPaused) {
            console.log('⏸️ AI paused for this conversation. Skipping response.');
            return NextResponse.json({ status: 'success', info: 'ai_paused' });
        }

        // 4. AI YANITI OLUŞTUR (Groq/Llama 3 Entegrasyonu)
        let aiResponse = '';
        try {
            const { generateAIResponse } = await import('@/lib/ai');
            const result = await generateAIResponse(
                textBody,
                {
                    name: business.name,
                    sector: business.sector,
                    description: business.description || '',
                    instructions: business.ai_instructions || '',
                    faqs: [] // İleride FAQ entegrasyonu yapılabilir
                },
                {
                    temperature: business.ai_temperature ?? 0.7,
                    model: business.ai_model || 'llama-3.3-70b-versatile'
                }
            );
            aiResponse = result?.text || 'Merhaba! Size nasıl yardımcı olabilirim?';
        } catch (aiErr) {
            console.error('AI Error:', aiErr);
            aiResponse = 'Merhaba! Şu anda size yardımcı olamıyorum. Lütfen daha sonra tekrar deneyin.';
        }

        // 5. AI YANITINI KAYDET
        const { error: aiMsgError } = await supabase
            .from('messages')
            .insert({
                business_id: business.id,
                conversation_id: conversationId,
                sender_phone: 'ai',
                sender_type: 'ai',
                message_text: aiResponse,
                message_type: 'text',
                whatsapp_message_id: 'ai_' + Date.now(),
                status: 'sent',
                created_at: new Date().toISOString(),
            });

        if (aiMsgError) {
            console.error('❌ AI message save error:', aiMsgError);
        } else {
            console.log('✅ AI message saved');
        }

        // 6. WhatsApp'a gönder
        try {
            // Token'ı SADECE veritabanından al - her kullanıcının kendi token'ı var
            const accessToken = business.whatsapp_access_token;
            const phoneId = business.whatsapp_phone_id;

            if (!accessToken || !phoneId) {
                console.error('❌ WhatsApp credentials not found in database! Token:', !!accessToken, 'PhoneId:', !!phoneId);
                return NextResponse.json({ status: 'missing credentials' });
            }

            console.log(`📤 Sending to WhatsApp: phoneId=${phoneId}, to=${from}, tokenLength=${accessToken.length}`);

            const waResponse = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    messaging_product: 'whatsapp',
                    to: from,
                    type: 'text',
                    text: { body: aiResponse },
                }),
            });

            const waResult = await waResponse.json();
            console.log('📤 WhatsApp API Response:', JSON.stringify(waResult));

            if (waResult.error) {
                console.error('❌ WhatsApp API Error:', waResult.error);
            } else {
                console.log('✅ WhatsApp message sent');
            }
        } catch (sendErr) {
            console.error('❌ WhatsApp send error:', sendErr);
        }

        return NextResponse.json({ status: 'success' });

    } catch (error) {
        console.error('Webhook error:', error);
        return NextResponse.json({ status: 'error' }, { status: 200 }); // WhatsApp için 200 dönmeli
    }
}
