import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');

        if (!businessId) {
            return NextResponse.json(errorResponse('MISSING_PARAM', 'businessId is required'), { status: 400 });
        }

        const supabase = getSupabaseAdmin();

        // Konuşmaları getir (Son konuşma en üstte)
        const { data: conversations, error } = await supabase
            .from('conversations')
            .select('*')
            .eq('business_id', businessId)
            .order('last_message_at', { ascending: false })
            .limit(50);

        if (error) throw error;

        // Son mesaj önizlemelerini ekleyebiliriz (İsteğe bağlı, UI'da listelemek için)
        // Performans için şimdilik sadece conversation listesi dönüyoruz.
        // İdealde query join ile son mesaj metni de alınmalı.

        return NextResponse.json(successResponse(conversations));

    } catch (error) {
        console.error('Fetch conversations error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', 'Failed to fetch conversations'), { status: 500 });
    }
}
