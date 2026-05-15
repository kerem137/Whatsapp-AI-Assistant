/**
 * WhatsApp AI Assistant - Businesses API
 * İşletme CRUD işlemleri
 * 
 * Endpoints:
 * GET    /api/businesses?userId=xxx  - İşletme bilgilerini getir
 * POST   /api/businesses             - Yeni işletme oluştur
 * PUT    /api/businesses             - İşletme güncelle
 */

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/db';
import { TablesInsert, TablesUpdate } from '@/lib/db/types';
import { successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';
import { handleZodError } from '@/lib/validation';

const businessCreateSchema = z.object({
    userId: z.string().uuid('Geçerli bir User ID gerekli'),
    name: z.string().min(2, 'İşletme adı en az 2 karakter olmalı'),
    ownerName: z.string().min(2, 'Sahip adı en az 2 karakter olmalı'),
    email: z.string().email('Geçerli bir e-posta adresi girin'),
    phone: z.string().min(10, 'Geçerli bir telefon numarası girin'),
    sector: z.string().min(2, 'Sektör seçimi zorunlu'),
    description: z.string().optional().nullable(),
});

const businessUpdateSchema = z.object({
    id: z.string().uuid('Geçerli bir İşletme ID (UUID) gerekli'),
    name: z.string().min(2, 'İşletme adı en az 2 karakter olmalı').optional(),
    ownerName: z.string().min(2, 'Sahip adı en az 2 karakter olmalı').optional(),
    email: z.string().email('Geçerli bir e-posta adresi girin').optional(),
    phone: z.string().min(10, 'Geçerli bir telefon numarası girin').optional(),
    sector: z.string().min(2, 'Sektör seçimi zorunlu').optional(),
    description: z.string().optional().nullable(),
    workingHours: z.any().optional(), // İleride daha detaylı bir schema eklenebilir
});

type BusinessInsert = TablesInsert<'businesses'>;
type BusinessUpdate = TablesUpdate<'businesses'>;

/**
 * Kullanıcıya ait işletme bilgilerini getirir
 */
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json(
                errorResponse('MISSING_USER_ID', 'User ID is required'),
                { status: 400 }
            );
        }

        const supabase = getSupabaseAdmin();

        const { data: business, error } = await supabase
            .from('businesses')
            .select('*')
            .eq('user_id', userId)
            .single();

        if (error) {
            return NextResponse.json(
                errorResponse('NOT_FOUND', 'Business not found'),
                { status: 404 }
            );
        }

        return NextResponse.json(successResponse(business));
    } catch (error) {
        console.error('GET businesses error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Internal server error'),
            { status: 500 }
        );
    }
}

/**
 * Yeni işletme kaydı oluşturur
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Zod Validation
        const validationResult = businessCreateSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { userId, name, ownerName, email, phone, sector, description } = validationResult.data;

        const supabase = getSupabaseAdmin();

        const { data: existing } = await supabase
            .from('businesses')
            .select('id')
            .eq('user_id', userId)
            .single();

        if (existing) {
            return NextResponse.json(
                errorResponse('ALREADY_EXISTS', 'Business already exists for this user'),
                { status: 409 }
            );
        }

        const insertData: BusinessInsert = {
            user_id: userId,
            name,
            owner_name: ownerName,
            email,
            phone,
            sector,
            description: description || null,
        };

        const { data: business, error } = await supabase
            .from('businesses')
            .insert(insertData)
            .select()
            .single();

        if (error) {
            console.error('Create business error:', error);
            return NextResponse.json(
                errorResponse('CREATE_ERROR', 'Failed to create business'),
                { status: 500 }
            );
        }

        return NextResponse.json(successResponse(business), { status: 201 });
    } catch (error) {
        console.error('POST businesses error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Internal server error'),
            { status: 500 }
        );
    }
}

/**
 * Mevcut işletme bilgilerini günceller
 */
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();

        // Zod Validation
        const validationResult = businessUpdateSchema.safeParse(body);
        if (!validationResult.success) {
            return handleZodError(validationResult.error);
        }

        const { id, name, ownerName, email, phone, sector, description, workingHours } = validationResult.data;

        const supabase = getSupabaseAdmin();

        const updateData: BusinessUpdate = {};

        if (name !== undefined) updateData.name = name;
        if (ownerName !== undefined) updateData.owner_name = ownerName;
        if (email !== undefined) updateData.email = email;
        if (phone !== undefined) updateData.phone = phone;
        if (sector !== undefined) updateData.sector = sector;
        if (description !== undefined) updateData.description = description;
        if (workingHours !== undefined) updateData.working_hours = workingHours;

        const { data: business, error } = await supabase
            .from('businesses')
            .update(updateData)
            .eq('id', id)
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
        console.error('PUT businesses error:', error);
        return NextResponse.json(
            errorResponse('INTERNAL_ERROR', 'Internal server error'),
            { status: 500 }
        );
    }
}
