/**
 * WhatsApp AI Assistant - Database Types
 * Supabase veritabanı tablo tipleri
 *
 * Bu dosya supabase_setup.sql ile birebir senkronize tutulmalıdır.
 * Yeni kolon eklerken hem SQL hem bu dosyayı güncelleyin.
 */

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export interface Database {
    public: {
        Tables: {
            /**
             * İşletmeler tablosu
             */
            businesses: {
                Row: {
                    id: string;
                    created_at: string;
                    updated_at: string;
                    name: string;
                    owner_name: string;
                    email: string;
                    phone: string;
                    whatsapp_phone_id: string | null;
                    whatsapp_access_token: string | null;
                    whatsapp_business_account_id: string | null;
                    webhook_verify_token: string | null;
                    is_whatsapp_connected: boolean;
                    whatsapp_verified: boolean;
                    sector: string;
                    description: string | null;
                    ai_instructions: string | null;
                    working_hours: Json | null;
                    address: string | null;
                    ai_model: string;
                    ai_temperature: number;
                    is_bot_active: boolean;
                    is_active: boolean;
                    is_onboarding_completed: boolean;
                    subscription_tier: string;
                    subscription_expires_at: string | null;
                    total_messages_received: number;
                    total_messages_sent: number;
                    monthly_message_count: number;
                    user_id: string;
                };
                Insert: {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                    name: string;
                    owner_name: string;
                    email: string;
                    phone: string;
                    whatsapp_phone_id?: string | null;
                    whatsapp_access_token?: string | null;
                    whatsapp_business_account_id?: string | null;
                    webhook_verify_token?: string | null;
                    is_whatsapp_connected?: boolean;
                    whatsapp_verified?: boolean;
                    sector: string;
                    description?: string | null;
                    ai_instructions?: string | null;
                    working_hours?: Json | null;
                    address?: string | null;
                    ai_model?: string;
                    ai_temperature?: number;
                    is_bot_active?: boolean;
                    is_active?: boolean;
                    is_onboarding_completed?: boolean;
                    subscription_tier?: string;
                    subscription_expires_at?: string | null;
                    total_messages_received?: number;
                    total_messages_sent?: number;
                    monthly_message_count?: number;
                    user_id: string;
                };
                Update: {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                    name?: string;
                    owner_name?: string;
                    email?: string;
                    phone?: string;
                    whatsapp_phone_id?: string | null;
                    whatsapp_access_token?: string | null;
                    whatsapp_business_account_id?: string | null;
                    webhook_verify_token?: string | null;
                    is_whatsapp_connected?: boolean;
                    whatsapp_verified?: boolean;
                    sector?: string;
                    description?: string | null;
                    ai_instructions?: string | null;
                    working_hours?: Json | null;
                    address?: string | null;
                    ai_model?: string;
                    ai_temperature?: number;
                    is_bot_active?: boolean;
                    is_active?: boolean;
                    is_onboarding_completed?: boolean;
                    subscription_tier?: string;
                    subscription_expires_at?: string | null;
                    total_messages_received?: number;
                    total_messages_sent?: number;
                    monthly_message_count?: number;
                    user_id?: string;
                };
                Relationships: [];
            };

            /**
             * Konuşmalar tablosu
             */
            conversations: {
                Row: {
                    id: string;
                    business_id: string;
                    customer_phone: string;
                    customer_name: string | null;
                    created_at: string;
                    updated_at: string;
                    last_message_at: string;
                    message_count: number;
                    is_active: boolean;
                    is_starred: boolean;
                    is_ai_paused: boolean;
                };
                Insert: {
                    id?: string;
                    business_id: string;
                    customer_phone: string;
                    customer_name?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    last_message_at?: string;
                    message_count?: number;
                    is_active?: boolean;
                    is_starred?: boolean;
                    is_ai_paused?: boolean;
                };
                Update: {
                    id?: string;
                    business_id?: string;
                    customer_phone?: string;
                    customer_name?: string | null;
                    created_at?: string;
                    updated_at?: string;
                    last_message_at?: string;
                    message_count?: number;
                    is_active?: boolean;
                    is_starred?: boolean;
                    is_ai_paused?: boolean;
                };
                Relationships: [
                    {
                        foreignKeyName: "conversations_business_id_fkey";
                        columns: ["business_id"];
                        referencedRelation: "businesses";
                        referencedColumns: ["id"];
                    }
                ];
            };

            /**
             * SSS tablosu
             */
            faqs: {
                Row: {
                    id: string;
                    business_id: string;
                    created_at: string;
                    updated_at: string;
                    question: string;
                    answer: string;
                    keywords: string[];
                    category: string;
                    is_active: boolean;
                    usage_count: number;
                };
                Insert: {
                    id?: string;
                    business_id: string;
                    created_at?: string;
                    updated_at?: string;
                    question: string;
                    answer: string;
                    keywords?: string[];
                    category?: string;
                    is_active?: boolean;
                    usage_count?: number;
                };
                Update: {
                    id?: string;
                    business_id?: string;
                    created_at?: string;
                    updated_at?: string;
                    question?: string;
                    answer?: string;
                    keywords?: string[];
                    category?: string;
                    is_active?: boolean;
                    usage_count?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "faqs_business_id_fkey";
                        columns: ["business_id"];
                        referencedRelation: "businesses";
                        referencedColumns: ["id"];
                    }
                ];
            };

            /**
             * Mesajlar tablosu
             */
            messages: {
                Row: {
                    id: string;
                    business_id: string;
                    conversation_id: string | null;
                    created_at: string;
                    sender_phone: string;
                    sender_name: string | null;
                    recipient_phone: string | null;
                    sender_type: string;
                    message_type: string;
                    message_text: string | null;
                    content: string | null;
                    media_url: string | null;
                    whatsapp_message_id: string;
                    ai_response: string | null;
                    ai_confidence: number | null;
                    response_sent_at: string | null;
                    status: string;
                    requires_human: boolean;
                    human_response: string | null;
                };
                Insert: {
                    id?: string;
                    business_id: string;
                    conversation_id?: string | null;
                    created_at?: string;
                    sender_phone: string;
                    sender_name?: string | null;
                    recipient_phone?: string | null;
                    sender_type?: string;
                    message_type: string;
                    message_text?: string | null;
                    content?: string | null;
                    media_url?: string | null;
                    whatsapp_message_id: string;
                    ai_response?: string | null;
                    ai_confidence?: number | null;
                    response_sent_at?: string | null;
                    status?: string;
                    requires_human?: boolean;
                    human_response?: string | null;
                };
                Update: {
                    id?: string;
                    business_id?: string;
                    conversation_id?: string | null;
                    created_at?: string;
                    sender_phone?: string;
                    sender_name?: string | null;
                    recipient_phone?: string | null;
                    sender_type?: string;
                    message_type?: string;
                    message_text?: string | null;
                    content?: string | null;
                    media_url?: string | null;
                    whatsapp_message_id?: string;
                    ai_response?: string | null;
                    ai_confidence?: number | null;
                    response_sent_at?: string | null;
                    status?: string;
                    requires_human?: boolean;
                    human_response?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "messages_business_id_fkey";
                        columns: ["business_id"];
                        referencedRelation: "businesses";
                        referencedColumns: ["id"];
                    },
                    {
                        foreignKeyName: "messages_conversation_id_fkey";
                        columns: ["conversation_id"];
                        referencedRelation: "conversations";
                        referencedColumns: ["id"];
                    }
                ];
            };
        };

        Views: {
            [_ in never]: never;
        };

        Functions: {
            [_ in never]: never;
        };

        Enums: {
            [_ in never]: never;
        };

        CompositeTypes: {
            [_ in never]: never;
        };
    };
}

/**
 * Tablo satır tipi helper
 * Kullanım: type Business = Tables<'businesses'>
 */
export type Tables<T extends keyof Database['public']['Tables']> =
    Database['public']['Tables'][T]['Row'];

/**
 * Insert tipi helper
 * Kullanım: type NewBusiness = TablesInsert<'businesses'>
 */
export type TablesInsert<T extends keyof Database['public']['Tables']> =
    Database['public']['Tables'][T]['Insert'];

/**
 * Update tipi helper
 * Kullanım: type BusinessUpdate = TablesUpdate<'businesses'>
 */
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
    Database['public']['Tables'][T]['Update'];
