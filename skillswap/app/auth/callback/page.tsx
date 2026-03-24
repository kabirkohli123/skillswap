'use client';

import { useEffect, useState } from 'react';
import { getSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function AuthCallback() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const authenticate = async () => {
            const session = await getSession();
            if (session) {
                const customJwt = (session as any).customJwt;
                if (customJwt) {
                    localStorage.setItem('token', customJwt);
                    router.push('/home');
                } else {
                    router.push('/login?error=MissingToken');
                }
            } else {
                router.push('/login');
            }
        };
        authenticate();
    }, [router]);

    if (!mounted) return null;

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
            <div className="flex flex-col items-center gap-4 animate-fade-in">
                <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
                <p className="text-gray-500 font-semibold text-sm tracking-wide">Authenticating with Google...</p>
            </div>
        </div>
    );
}
