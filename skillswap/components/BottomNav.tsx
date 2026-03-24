'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    {
        label: 'Home',
        href: '/home',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
        ),
    },
    {
        label: 'People',
        href: '/people',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
        ),
    },
    {
        label: 'Chat',
        href: '/messages',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
        ),
    },
    {
        label: 'Profile',
        href: '/profile',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
        ),
    },
];

export default function BottomNav() {
    const pathname = usePathname();
    const [counts, setCounts] = useState({ unreadMessages: 0, pendingRequests: 0 });

    useEffect(() => {
        const fetchNotifications = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;
            try {
                const res = await fetch('/api/notifications', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setCounts({
                        unreadMessages: data.unreadMessages || 0,
                        pendingRequests: data.pendingRequests || 0
                    });
                }
            } catch (err) {
                // Ignore silent errors for background badge polling
            }
        };

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed bottom-0 w-full max-w-md bg-white pt-4 pb-6 px-8 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] flex justify-between items-center z-50">
            {navItems.map((item) => {
                const isActive = pathname === item.href;
                let badgeCount = 0;
                if (item.label === 'People') badgeCount = counts.pendingRequests;
                if (item.label === 'Chat') badgeCount = counts.unreadMessages;

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className="flex flex-col items-center gap-1.5 focus:outline-none group relative"
                    >
                        <div
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors relative ${isActive ? 'bg-gray-50' : 'bg-transparent group-hover:bg-gray-50'
                                }`}
                        >
                            <span className={isActive ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600 transition-colors'}>
                                {item.icon}
                            </span>
                            {badgeCount > 0 && (
                                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-[18px] h-[18px] rounded-full flex items-center justify-center font-bold shadow-sm border-[2px] border-white">
                                    {badgeCount > 9 ? '9+' : badgeCount}
                                </div>
                            )}
                        </div>
                        <span
                            className={`text-[10px] tracking-wide ${isActive ? 'font-bold text-gray-900' : 'font-semibold text-gray-400 group-hover:text-gray-600'
                                }`}
                        >
                            {item.label}
                        </span>
                    </Link>
                );
            })}
        </div>
    );
}
