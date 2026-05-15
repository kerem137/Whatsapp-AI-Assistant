import { NextRequest, NextResponse } from 'next/server';
import { errorResponse, successResponse } from '@/lib/utils/index';
import { handleZodError } from '@/lib/validation';
import { z } from 'zod';

const testSchema = z.object({
    whatsapp_phone_id: z.string().min(5, "Geçersiz WhatsApp Phone ID"),
    whatsapp_access_token: z.string().min(10, "Geçersiz Access Token")
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const parseResult = testSchema.safeParse(body);
        if (!parseResult.success) {
            return handleZodError(parseResult.error);
        }

        const { whatsapp_phone_id, whatsapp_access_token } = parseResult.data;

        // Gerçek WhatsApp Graph API Testi (Facebook Graph API)
        const url = `https://graph.facebook.com/v17.0/${whatsapp_phone_id}?access_token=${whatsapp_access_token}`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("WhatsApp API Test Error:", data.error);
            return NextResponse.json(
                errorResponse('INVALID_CREDENTIALS', `WhatsApp Doğrulama Hatası: ${data.error.message || 'Bilgiler hatalı veya süresi dolmuş.'}`),
                { status: 400 }
            );
        }

        return NextResponse.json(successResponse({ success: true, message: "Bağlantı Başarılı" }));

    } catch (error: any) {
        console.error('Onboarding Test API Error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', error.message || 'Sunucu bağlantı hatası'),
            { status: 500 }
        );
    }
}
