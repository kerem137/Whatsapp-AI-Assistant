/**
 * WhatsApp AI Assistant - Conversations API
 * SECURED VERSION 🔒
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { successResponse, errorResponse } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');
        const status = searchParams.get('status');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        if (!businessId) {
            return NextResponse.json(errorResponse('MISSING_BUSINESS_ID', 'Business ID is required'), { status: 400 });
        }

        // --- 1. GÜVENLİK KONTROLÜ ---
        const authHeader = request.headers.get('Authorization');
        if (!authHeader) {
            return NextResponse.json(errorResponse('UNAUTHORIZED', 'No token provided'), { status: 401 });
        }

        const token = authHeader.replace('Bearer ', '');
        const authSupabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { global: { headers: { Authorization: `Bearer ${token}` } } }
        );

        const { data: { user }, error: authError } = await authSupabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json(errorResponse('UNAUTHORIZED', 'Invalid token'), { status: 401 });
        }

        // Admin Client (Veritabanı erişimi için)
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        // Sahiplik Kontrolü
        const { data: business } = await supabase
            .from('businesses')
            .select('user_id')
            .eq('id', businessId)
            .single();

        if (!business || business.user_id !== user.id) {
            return NextResponse.json(errorResponse('FORBIDDEN', 'You do not own this business'), { status: 403 });
        }
        // -----------------------------

        let query = supabase
            .from('conversations')
            .select('*')
            .eq('business_id', businessId)
            .order('last_message_at', { ascending: false })
            .range(offset, offset + limit - 1);

        const { data: conversations, error } = await query;

        if (error) {
            console.error('Get conversations error:', error);
            return NextResponse.json(errorResponse('FETCH_ERROR', 'Failed to fetch conversations'), { status: 500 });
        }

        // UNIQUE TELEFON NUMARASI FİLTRESİ (Deduplication)
        // Backend'den duplicate gelse bile burada tekilleştirmek iyi olur.
        // Ama biz zaten Frontend'de yapıyoruz ve Messages API'sinde de hallettik.
        // Yine de clean bir liste dönmek için basit bir map
        const uniqueConversationsMap = new Map();
        conversations?.forEach((conv: any) => {
            const existing = uniqueConversationsMap.get(conv.customer_phone);
            if (!existing || new Date(conv.last_message_at) > new Date(existing.last_message_at)) {
                uniqueConversationsMap.set(conv.customer_phone, conv);
            }
        });
        const uniqueConversations = Array.from(uniqueConversationsMap.values());

        return NextResponse.json(successResponse(uniqueConversations));

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json(errorResponse('INTERNAL_ERROR', error.message), { status: 500 });
    }
}
