/**
 * WhatsApp AI Assistant - Register API
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { TablesInsert } from '@/lib/db/types';
import { successResponse, errorResponse, validateAndFormatPhone } from '@/lib/utils';
import { z } from 'zod';
import { handleZodError } from '@/lib/validation';
import crypto from 'crypto';

const registerSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi girin'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalı'),
    businessName: z.string().min(2, 'İşletme adı en az 2 karakter olmalı'),
    ownerName: z.string().min(2, 'Ad Soyad en az 2 karakter olmalı'),
    phone: z.string().min(10, 'Geçerli bir telefon numarası girin'),
    sector: z.string().min(2, 'Sektör seçimi zorunlu'),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Zod Validation
        const validationResult = registerSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { email, password, businessName, ownerName, phone, sector } = validationResult.data;

        const formattedPhone = validateAndFormatPhone(phone);
        if (!formattedPhone) {
            return NextResponse.json(
                errorResponse('INVALID_PHONE', 'Geçersiz veya desteklenmeyen formatta telefon numarası'),
                { status: 400 }
            );
        }

        const supabase = getSupabaseAdmin();

        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
        });

        if (authError) {
            console.error('Auth error:', authError);

            if (authError.message.includes('already')) {
                return NextResponse.json(
                    errorResponse('EMAIL_EXISTS', 'Bu e-posta adresi zaten kullanılıyor'),
                    { status: 409 }
                );
            }

            return NextResponse.json(
                errorResponse('AUTH_ERROR', 'Hesap oluşturulamadı'),
                { status: 500 }
            );
        }

        const verifyToken = 'mesaja_wt_' + crypto.randomBytes(8).toString('hex');

        const insertData: TablesInsert<'businesses'> = {
            user_id: authData.user.id,
            name: businessName,
            owner_name: ownerName,
            email,
            phone: formattedPhone,
            sector,
            webhook_verify_token: verifyToken,
        };

        const { data: business, error: businessError } = await supabase
            .from('businesses')
            .insert(insertData)
            .select()
            .single();

        if (businessError) {
            console.error('Business error:', businessError);
            await supabase.auth.admin.deleteUser(authData.user.id);

            return NextResponse.json(
                errorResponse('BUSINESS_ERROR', 'İşletme oluşturulamadı'),
                { status: 500 }
            );
        }

        return NextResponse.json(
            successResponse({
                user: {
                    id: authData.user.id,
                    email: authData.user.email,
                },
                business: {
                    id: business.id,
                    name: business.name,
                },
            }),
            { status: 201 }
        );
    } catch (error) {
        console.error('Register error:', error);
        console.error('Error details:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Sunucu hatası: ' + (error instanceof Error ? error.message : 'Bilinmeyen hata')),
            { status: 500 }
        );
    }
}
