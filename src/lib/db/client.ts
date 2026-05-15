/**
 * WhatsApp AI Assistant - Supabase Client
 * Veritabanı bağlantısı ve client yönetimi
 * 
 * İki farklı client mevcuttur:
 * - getSupabaseClient(): Frontend için (RLS aktif)
 * - getSupabaseAdmin(): Backend/API için (RLS bypass)
 * 
 * Backend'de her zaman getSupabaseAdmin() kullanın.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Client-side instance
let clientInstance: SupabaseClient<Database> | null = null;

/**
 * Frontend için Supabase client
 * RLS kurallarına tabidir
 */
export function getSupabaseClient(): SupabaseClient<Database> {
    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error(
            'Missing Supabase environment variables. ' +
            'Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
        );
    }

    if (!clientInstance) {
        clientInstance = createClient<Database>(supabaseUrl, supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
            },
        });
    }

    return clientInstance;
}

// Server-side instance
let serverInstance: SupabaseClient<Database> | null = null;

/**
 * Backend/API için admin Supabase client
 * RLS bypass eder, sadece sunucu tarafında kullanın
 */
export function getSupabaseAdmin(): SupabaseClient<Database> {
    if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error(
            'Missing Supabase admin environment variables. ' +
            'Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
        );
    }

    if (!serverInstance) {
        serverInstance = createClient<Database>(supabaseUrl, supabaseServiceKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });
    }

    return serverInstance;
}

/**
 * Supabase hata mesajını güvenli şekilde çıkarır
 */
export function getSupabaseErrorMessage(error: unknown): string {
    if (error && typeof error === 'object' && 'message' in error) {
        return (error as { message: string }).message;
    }
    return 'Veritabanı hatası oluştu';
}

/**
 * Veritabanı bağlantısını test eder
 */
export async function testConnection(): Promise<boolean> {
    try {
        const supabase = getSupabaseClient();
        const { error } = await supabase.from('businesses').select('count').limit(1);
        return !error;
    } catch {
        return false;
    }
}
