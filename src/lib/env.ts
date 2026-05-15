import { z, ZodError } from 'zod';

const envSchema = z.object({
    NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
    NEXT_PUBLIC_SUPABASE_URL: z.string().url('Geçerli bir Supabase URL gerekli'),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase Anon Key gerekli'),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'Supabase Service Role Key gerekli'),
    GROQ_API_KEY: z.string().min(1, 'Groq API Key gerekli'),
    WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string().min(1, 'WhatsApp Webhook Verify Token gerekli'),
});

let env: z.infer<typeof envSchema> = {} as any;

try {
    env = envSchema.parse({
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
        NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
        GROQ_API_KEY: process.env.GROQ_API_KEY,
        WHATSAPP_WEBHOOK_VERIFY_TOKEN: process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
    });
} catch (error) {
    if (error instanceof ZodError) {
        console.error('❌ Ortam değişkenleri doğrulama hatası (Environment Variables):');
        error.issues.forEach((err) => {
            console.error(`  - ${err.path.join('.')}: ${err.message}`);
        });
        if (process.env.NODE_ENV !== 'production') {
            process.exit(1);
        } else {
            env = process.env as any;
        }
    } else {
        env = process.env as any;
    }
}

export { env };
