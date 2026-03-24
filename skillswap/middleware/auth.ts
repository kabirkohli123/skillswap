import { NextRequest } from 'next/server';
import { verifyToken, getTokenFromHeaders, JWTPayload } from '@/lib/auth';

export function authenticate(request: NextRequest): JWTPayload | null {
    const authHeader = request.headers.get('authorization');
    const token = getTokenFromHeaders(authHeader);

    if (!token) {
        return null;
    }

    return verifyToken(token);
}
