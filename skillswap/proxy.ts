import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    // 1. NEVER block NextAuth routes. NextAuth handles its own security!
    // This fixes the broken Google Login button.
    if (pathname.startsWith('/api/auth')) {
        return NextResponse.next();
    }

    // 2. Protect your custom API routes (Posts, Swaps, Messages)
    if (pathname.startsWith('/api/')) {
        const origin = request.headers.get('origin');

        // Vercel automatically sets process.env.VERCEL to '1' in production
        const isVercel = process.env.VERCEL === '1';

        // If it's a completely unknown origin outside of Vercel or localhost, block it.
        if (origin && !isVercel && origin !== 'http://localhost:3000') {
            // Notice we are returning valid JSON here to fix the "Unexpected token F" error!
            return new NextResponse(JSON.stringify({ error: 'Forbidden' }), {
                status: 403,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/api/:path*',
};