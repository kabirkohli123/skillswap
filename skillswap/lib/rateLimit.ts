import { LRUCache } from 'lru-cache';
import { NextRequest } from 'next/server';

const tokenCache = new LRUCache<string, number>({
    max: 500, // Maximum limit of IP addresses to store simultaneously
    ttl: 60 * 1000, // 1 Minute Memory Loop
});

export function isRateLimited(request: NextRequest): boolean {
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
    const tokenCount = tokenCache.get(ip) || 0;

    if (tokenCount >= 60) {
        return true; // Limit exceeded
    }

    tokenCache.set(ip, tokenCount + 1);
    return false;
}
