import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { handleZodError } from '@/lib/validation';
import { TablesInsert } from '@/lib/db/types';

const messageCreateSchema = z.object({
    businessId: z.string().uuid('Geçerli bir İşletme ID (UUID) gerekli'),
    conversationId: z.string().uuid('Geçerli bir Konuşma ID (UUID) gerekli'),
    message: z.string().min(1, 'Mesaj metni boş olamaz'),
});

export const dynamic = 'force-dynamic';

// GET - Mesajları getir
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const businessId = searchParams.get('businessId');
        const searchCustomerPhone = searchParams.get('customerPhone'); // Değişken adı çakışmasın
        const searchConversationId = searchParams.get('conversationId');

        if (!businessId) {
            return NextResponse.json({ success: false, error: 'Business ID required' }, { status: 400 });
        }

        // --- 1. GÜVENLİK KONTROLÜ ---
        const authHeader = request.headers.get('Authorization');
        if (!authHeader) {
            return NextResponse.json({ success: false, error: 'Unauthorized: No token provided' }, { status: 401 });
        }

        const token = authHeader.replace('Bearer ', '');

        // Kullanıcıyı Doğrula
        const authSupabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { global: { headers: { Authorization: `Bearer ${token}` } } }
        );

        const { data: { user }, error: authError } = await authSupabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized: Invalid token' }, { status: 401 });
        }

        // Admin Client (Veritabanı işlemleri için)
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        // Kullanıcı Business'ın Sahibi mi?
        const { data: business } = await supabase
            .from('businesses')
            .select('user_id')
            .eq('id', businessId)
            .single();

        if (!business || business.user_id !== user.id) {
            return NextResponse.json({ success: false, error: 'Forbidden: You do not own this business' }, { status: 403 });
        }
        // -----------------------------

        // 1. STRATEJİ: Telefon Numarasına Göre Getir
        if (searchCustomerPhone) {
            const { data: convs } = await supabase
                .from('conversations')
                .select('id')
                .eq('business_id', businessId)
                .eq('customer_phone', searchCustomerPhone);

            const conversationIds = convs?.map(c => c.id) || [];

            if (conversationIds.length === 0) {
                return NextResponse.json({ success: true, data: [] });
            }

            const { data: messages, error } = await supabase
                .from('messages')
                .select('*')
                .eq('business_id', businessId)
                .in('conversation_id', conversationIds)
                .order('created_at', { ascending: false })
                .limit(100);

            if (error) throw error;
            return NextResponse.json({ success: true, data: messages || [] });
        }

        // 2. STRATEJİ: Conversation ID'ye Göre Getir
        if (searchConversationId) {
            const { data: messages, error } = await supabase
                .from('messages')
                .select('*')
                .eq('business_id', businessId)
                .eq('conversation_id', searchConversationId)
                .order('created_at', { ascending: false })
                .limit(100);

            if (error) throw error;
            return NextResponse.json({ success: true, data: messages || [] });
        }

        // 3. STRATEJİ: Tüm Mesajlar (Limitli)
        const { data: messages, error } = await supabase
            .from('messages')
            .select('*')
            .eq('business_id', businessId)
            .order('created_at', { ascending: false })
            .limit(100);

        if (error) throw error;

        return NextResponse.json({ success: true, data: messages || [] });

    } catch (error: any) {
        console.error('API Error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// POST - Mesaj Gönder
export async function POST(request: NextRequest) {
    try {
        // --- 1. GÜVENLİK KONTROLÜ (POST için de gerekli!) ---
        const authHeader = request.headers.get('Authorization');
        if (!authHeader) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

        const token = authHeader.replace('Bearer ', '');
        const authSupabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { global: { headers: { Authorization: `Bearer ${token}` } } }
        );
        const { data: { user } } = await authSupabase.auth.getUser();
        if (!user) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        // ----------------------------------------------------

        const body = await request.json();

        // Zod Validation
        const validationResult = messageCreateSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { businessId, conversationId, message } = validationResult.data;

        // Admin Client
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
            return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
        }

        const msgInsert: TablesInsert<'messages'> = {
            business_id: businessId,
            conversation_id: conversationId,
            sender_type: 'business',
            sender_phone: 'business',
            message_type: 'text',
            message_text: message,
            whatsapp_message_id: 'db_' + Date.now(),
            status: 'sent',
        };

        const { data: insertedMsg, error } = await supabase
            .from('messages')
            .insert(msgInsert)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data: insertedMsg });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
