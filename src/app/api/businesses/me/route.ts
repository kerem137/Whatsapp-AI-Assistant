/**
 * Mesaja - Current User Business API
 * Giriş yapan kullanıcının işletme bilgilerini döndürür
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';
import { handleZodError } from '@/lib/validation';
import { z } from 'zod';

const updateBusinessSchema = z.object({
    name: z.string().min(2, "İşletme adı en az 2 karakter olmalı").optional(),
    ownerName: z.string().optional(),
    phone: z.string().optional(),
    description: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    workingHours: z.any().optional().nullable(),
    ai_instructions: z.string().optional().nullable(),
    ai_temperature: z.number().min(0).max(1).optional(),
    ai_model: z.string().optional(),
    is_bot_active: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
    try {
        // Authorization header'dan token al
        const authHeader = request.headers.get('authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                errorResponse('UNAUTHORIZED', 'Authorization token required'),
                { status: 401 }
            );
        }

        const token = authHeader.replace('Bearer ', '');
        const supabase = getSupabaseAdmin();

        // Token'dan user bilgisini al
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json(
                errorResponse('INVALID_TOKEN', 'Invalid or expired token'),
                { status: 401 }
            );
        }

        // User'ın business'ını bul
        const { data: business, error: bizError } = await supabase
            .from('businesses')
            .select('*')
            .eq('user_id', user.id)
            .single();

        if (bizError || !business) {
            return NextResponse.json(
                errorResponse('NOT_FOUND', 'Business not found for this user'),
                { status: 404 }
            );
        }

        return NextResponse.json(successResponse({
            user: {
                id: user.id,
                email: user.email,
            },
            business: {
                id: business.id,
                name: business.name,
                ownerName: business.owner_name,
                email: business.email,
                phone: business.phone,
                sector: business.sector,
                description: business.description,
                address: business.address,
                workingHours: business.working_hours,
                whatsappConnected: !!business.whatsapp_phone_id,
                whatsappVerified: business.whatsapp_verified,
                webhookVerifyToken: business.webhook_verify_token,
                subscriptionTier: business.subscription_tier,
                subscriptionExpiresAt: business.subscription_expires_at,
                isActive: business.is_active,
                isOnboardingCompleted: business.is_onboarding_completed,
                stats: {
                    totalMessagesReceived: business.total_messages_received,
                    totalMessagesSent: business.total_messages_sent,
                    monthlyMessageCount: business.monthly_message_count,
                },
                createdAt: business.created_at,
            },
        }));
    } catch (error) {
        console.error('Get current business error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Internal server error'),
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                errorResponse('UNAUTHORIZED', 'Authorization token required'),
                { status: 401 }
            );
        }

        const token = authHeader.replace('Bearer ', '');
        const supabase = getSupabaseAdmin();

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);

        if (authError || !user) {
            return NextResponse.json(
                errorResponse('INVALID_TOKEN', 'Invalid or expired token'),
                { status: 401 }
            );
        }

        const body = await request.json();

        const parseResult = updateBusinessSchema.safeParse(body);
        if (!parseResult.success) {
            return handleZodError(parseResult.error);
        }

        const {
            name, ownerName, phone, description, address, workingHours,
            ai_instructions, ai_temperature, ai_model, is_bot_active
        } = parseResult.data;

        const updateData: Record<string, unknown> = {};
        if (name !== undefined) updateData.name = name;
        if (ownerName !== undefined) updateData.owner_name = ownerName;
        if (phone !== undefined) updateData.phone = phone;
        if (description !== undefined) updateData.description = description;
        if (address !== undefined) updateData.address = address;
        if (workingHours !== undefined) updateData.working_hours = workingHours;

        // AI Settings
        if (ai_instructions !== undefined) updateData.ai_instructions = ai_instructions;
        if (ai_temperature !== undefined) updateData.ai_temperature = ai_temperature;
        if (ai_model !== undefined) updateData.ai_model = ai_model;
        if (is_bot_active !== undefined) updateData.is_bot_active = is_bot_active;
        updateData.updated_at = new Date().toISOString();

        const { data: business, error } = await supabase
            .from('businesses')
            .update(updateData)
            .eq('user_id', user.id)
            .select()
            .single();

        if (error) {
            console.error('Update business error:', error);
            return NextResponse.json(
                errorResponse('UPDATE_ERROR', 'Failed to update business'),
                { status: 500 }
            );
        }

        return NextResponse.json(successResponse(business));
    } catch (error) {
        console.error('PUT business error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Internal server error'),
            { status: 500 }
        );
    }
}
