import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/utils/index';
import { handleZodError } from '@/lib/validation';
import { z } from 'zod';
import crypto from 'crypto';

const onboardingSchema = z.object({
    user_id: z.string().uuid("Kullanıcı ID geçersiz."),
    whatsapp_phone_id: z.string().min(5, "Geçersiz WhatsApp Phone ID"),
    whatsapp_access_token: z.string().min(10, "Geçersiz Access Token"),
    whatsapp_business_account_id: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const parseResult = onboardingSchema.safeParse(body);
        if (!parseResult.success) {
            return handleZodError(parseResult.error);
        }

        const { whatsapp_phone_id, whatsapp_access_token, whatsapp_business_account_id, user_id } = parseResult.data;

        // 2. WhatsApp API Testi: Token geçerli mi?
        // Mocking: Eğer gerçek bir entegrasyon olsaydı, WhatsApp Graph API'ye istek atardık.
        // Şimdilik sadece format kontrolü yapıyoruz.
        // Gerçek API çağrısı örneği:
        /*
        try {
            const response = await fetch(`https://graph.facebook.com/v17.0/me?access_token=${whatsapp_access_token}`);
            if (!response.ok) throw new Error('Invalid Token');
        } catch(e) { ... }
        */

        // Geçici güvenlik kontrolü (Basit simülasyon)
        // Zod ile hallettik ama webhook token yapısı simülasyonu kalsın.

        // 3. Veritabanına Kayıt (Upsert Logic)
        const supabase = getSupabaseAdmin();

        // Önce kullanıcının mevcut işletme kaydını kontrol et
        const { data: existingBusiness } = await supabase
            .from('businesses')
            .select('id')
            .eq('user_id', user_id)
            .single();

        if (existingBusiness) {
            // VARSA -> GÜNCELLE
            const { error: updateError } = await supabase
                .from('businesses')
                .update({
                    whatsapp_phone_id,
                    whatsapp_access_token,
                    whatsapp_business_account_id: whatsapp_business_account_id || null,
                    is_whatsapp_connected: true,
                    is_onboarding_completed: true,
                    updated_at: new Date().toISOString()
                })
                .eq('id', existingBusiness.id);

            if (updateError) {
                console.error('Update business error:', updateError);
                throw new Error('Veritabanı güncellenemedi');
            }
        } else {
            // YOKSA -> OLUŞTUR (Trigger çalışmadıysa B PLANI)

            // Kullanıcı bilgilerini al (e-posta vb. için)
            const { data: { user: authUser }, error: userError } = await supabase.auth.admin.getUserById(user_id);

            if (userError || !authUser) {
                throw new Error('Kullanıcı bilgileri bulunamadı, kayıt oluşturulamaz.');
            }

            const { error: insertError } = await supabase
                .from('businesses')
                .insert({
                    user_id: user_id,
                    email: authUser.email || '',
                    name: authUser.user_metadata?.business_name || 'İşletmem',
                    owner_name: authUser.user_metadata?.full_name || 'Kullanıcı',
                    phone: authUser.user_metadata?.phone || '',
                    sector: authUser.user_metadata?.sector || 'Other',

                    // API Bilgileri
                    whatsapp_phone_id,
                    whatsapp_access_token,
                    whatsapp_business_account_id: whatsapp_business_account_id || null,
                    webhook_verify_token: 'mesaja_wt_' + crypto.randomBytes(8).toString('hex'),
                    is_whatsapp_connected: true,
                    is_onboarding_completed: true,

                    // Varsayılanlar
                    monthly_message_count: 0,
                    total_messages_received: 0,
                    total_messages_sent: 0
                });

            if (insertError) {
                console.error('Insert business error:', insertError);
                throw new Error('Yeni işletme kaydı oluşturulamadı: ' + insertError.message);
            }
        }

        return NextResponse.json(successResponse({ success: true }));

    } catch (error: any) {
        console.error('Onboarding API Error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', error.message || 'Sunucu hatası'),
            { status: 500 }
        );
    }
}
