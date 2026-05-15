import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(request: NextRequest, { params }: { params: { phone: string } }) {
    try {
        const customerPhone = params.phone;
        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');

        if (!businessId || !customerPhone) {
            return NextResponse.json(errorResponse('MISSING_PARAM', 'businessId and phone are required'), { status: 400 });
        }

        const supabase = getSupabaseAdmin();

        // 1. O numaranın tüm mesaj trafiğini getir
        // Gelen mesajlar (customer gönderdi) ve bizim gönderdiklerimiz (admin)
        // Ayrıca, gelen mesajların içinde 'ai_response' varsa onları da göstermemiz gerekecek.
        const { data: rawMessages, error } = await supabase
            .from('messages')
            .select('*')
            .eq('business_id', businessId)
            .or(`sender_phone.eq.${customerPhone},sender_phone.eq.business`)
            .order('created_at', { ascending: true }); // Eskiden yeniye sıralı

        if (error) throw error;

        // 2. Mesajları UI formatına dönüştür (Flattening)
        // Her satırı işle:
        // - Eğer sender_type='admin' ise: Tek bir mesaj balonu (Admin)
        // - Eğer sender_type='customer' ise:
        //    a) Önce Müşteri balonu
        //    b) Sonra (varsa) AI balonu

        const chatMessages = [];

        for (const msg of (rawMessages || [])) {
            // Müşteri ise önce onun mesajını ekle
            if (msg.sender_type === 'customer' || msg.sender_phone === customerPhone) {
                chatMessages.push({
                    id: msg.id,
                    content: msg.message_text || (msg.media_url ? '[Media Dosyası]' : ''),
                    sender: 'customer',
                    timestamp: msg.created_at,
                    status: msg.status
                });

                // Eğer bu mesaja AI cevap verdiyse hemen altına ekle
                if (msg.ai_response) {
                    chatMessages.push({
                        id: `${msg.id}_ai`,
                        content: msg.ai_response,
                        sender: 'ai',
                        timestamp: msg.response_sent_at || msg.created_at, // Yaklaşık zaman
                        status: 'sent'
                    });
                }
            } else {
                // Admin (Bizim gönderdiğimiz)
                chatMessages.push({
                    id: msg.id,
                    content: msg.message_text,
                    sender: 'admin',
                    timestamp: msg.created_at,
                    status: msg.status
                });
            }
        }

        return NextResponse.json(successResponse(chatMessages));

    } catch (error) {
        console.error('Fetch chat history error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', 'Failed to fetch messages'), { status: 500 });
    }
}
