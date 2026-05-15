import { generateSystemPrompt } from './prompts';

// 'gemini.ts' dosyasını koruyoruz ama içeriği GROQ (Llama 3) ile değiştiriyoruz.
// Böylece import yollarını değiştirmek zorunda kalmıyoruz.

import { env } from '@/lib/env';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_API_KEY = env.GROQ_API_KEY;
const MODEL_NAME = 'llama-3.3-70b-versatile';

interface AIResponse {
    text: string;
    confidence: number;
}

/**
 * Groq AI (Llama 3) kullanarak yanıt üretir
 */
export async function generateAIResponse(
    userMessage: string,
    businessContext: {
        name: string;
        sector: string;
        description: string;
        instructions: string;
        faqs?: { question: string; answer: string }[];
    },
    config?: {
        temperature?: number;
        model?: string;
    }
): Promise<AIResponse | null> {
    if (!GROQ_API_KEY) {
        console.error('⚠️ GROQ_API_KEY eksik! Lütfen .env.local dosyasına ekleyin.');
        return null;
    }

    try {
        // SSS'leri metne dönüştür
        const faqText = businessContext.faqs && businessContext.faqs.length > 0
            ? `\n\nSıkça Sorulan Sorular ve Cevapları:\n${businessContext.faqs.map(f => `- S: ${f.question}\n  C: ${f.answer}`).join('\n')}`
            : '';

        const specificInfo = `
Sektör: ${businessContext.sector}
İşletme Açıklaması: ${businessContext.description || 'Belirtilmemiş'}
Özel Talimatlar: ${businessContext.instructions || 'Müşteriye nazik ve çözüm odaklı davran.'}
${faqText}
        `.trim();

        const systemPrompt = generateSystemPrompt(businessContext.name, specificInfo);

        // Native fetch ile Groq isteği
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${GROQ_API_KEY}`
            },
            body: JSON.stringify({
                model: config?.model || MODEL_NAME,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                temperature: config?.temperature ?? 0.7,
                max_tokens: 300
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Groq API Error: ${response.status} - ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content || '';

        return {
            text: text.trim(),
            confidence: 0.95
        };

    } catch (error: any) {
        console.error('❌ Groq AI Error:', error.message || error);
        return null;
    }
}
