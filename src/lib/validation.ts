import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { errorResponse } from './utils';

/**
 * Zod Hatalarını formatlayıp standart API hatasına dönüştüren yardımcı fonksiyon
 */
export function handleZodError(error: ZodError) {
    const errorMessages = error.issues.map((err) => {
        return `${err.path.join('.')}: ${err.message}`;
    });

    return NextResponse.json(
        errorResponse('VALIDATION_ERROR', 'Validation Failed', { details: errorMessages }),
        { status: 400 }
    );
}
