'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProfile, User } from '@/lib/api';
import BottomNav from '@/components/BottomNav';

interface ChatMessage {
    id: string;
    text: string;
    fromMe: boolean;
    time: string;
}

interface InboxContact {
    id: string;
    name: string;
    headline: string;
    avatar?: string;
    skillsOffered: string[];
    lastMessage: {
        text: string;
        time: string;
        read: boolean;
    } | null;
}

export default function MessagesPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    // State for Inbox
    const [inboxContacts, setInboxContacts] = useState<InboxContact[]>([]);

    // State for Active Chat
    const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [messageText, setMessageText] = useState('');

    // State for Rating Modal
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState('');

    const chatEndRef = useRef<HTMLDivElement>(null);

    // Initial load
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/login'); return; }

        const load = async () => {
            try {
                const profile = await getProfile();
                if (!profile.skillsOffered?.length || !profile.skillsWanted?.length) {
                    router.push('/profile?onboarding=true');
                    return;
                }
                setCurrentUser(profile);
                await fetchInbox();
            } catch {
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [router]);

    // Polling data (every 3s)
    useEffect(() => {
        const interval = setInterval(() => {
            if (selectedChatId) {
                fetchMessages(selectedChatId, false); // Fetch without scrolling to bottom if user is reading
            } else {
                fetchInbox();
            }
        }, 3000);
        return () => clearInterval(interval);
    }, [selectedChatId]);

    const fetchInbox = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const res = await fetch('/api/messages', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setInboxContacts(data.inbox);
            }
        } catch (err) {
            console.error('Error fetching inbox:', err);
        }
    };

    const fetchMessages = async (partnerId: string, scroll = true) => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const res = await fetch(`/api/messages?userId=${partnerId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages);
                if (scroll) {
                    setTimeout(() => {
                        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                }
            }
        } catch (err) {
            console.error('Error fetching messages:', err);
        }
    };

    const handleOpenChat = (partnerId: string) => {
        setSelectedChatId(partnerId);
        fetchMessages(partnerId, true);
    };

    const handleSend = async () => {
        if (!messageText.trim() || !selectedChatId) return;

        // Optimistic UI update
        const tempId = `temp-${Date.now()}`;
        const newMsg: ChatMessage = {
            id: tempId,
            text: messageText.trim(),
            fromMe: true,
            time: new Date().toISOString(),
        };
        setMessages(prev => [...prev, newMsg]);
        setMessageText('');

        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

        const token = localStorage.getItem('token');
        try {
            await fetch('/api/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ receiverId: selectedChatId, text: newMsg.text })
            });
            // Fetch to sync correctly
            await fetchMessages(selectedChatId, true);
        } catch (err) {
            console.error('Failed to send message:', err);
            // Remove optimistic message on failure
            setMessages(prev => prev.filter(m => m.id !== tempId));
        }
    };

    const handleSubmitReview = async () => {
        if (rating === 0 || !reviewText.trim() || !selectedChatId) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    revieweeId: selectedChatId,
                    rating,
                    text: reviewText.trim()
                })
            });
            if (res.ok) {
                setShowRatingModal(false);
                setRating(0);
                setReviewText('');
                alert('Review submitted successfully!');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to submit review');
            }
        } catch (err) {
            console.error('Error submitting review:', err);
            alert('An error occurred.');
        }
    };

    const formatInboxTime = (timeStr: string) => {
        const d = new Date(timeStr);
        const now = new Date();
        if (d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
            const h = d.getHours();
            const m = d.getMinutes();
            const ampm = h >= 12 ? 'PM' : 'AM';
            return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${ampm}`;
        }
        return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear().toString().slice(-2)}`;
    };

    const formatChatTime = (timeStr: string) => {
        const d = new Date(timeStr);
        const h = d.getHours();
        const m = d.getMinutes();
        const ampm = h >= 12 ? 'PM' : 'AM';
        return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${ampm}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin" />
            </div>
        );
    }

    // ══════ ACTIVE CHAT VIEW ══════
    if (selectedChatId) {
        const selectedUser = inboxContacts.find(u => u.id === selectedChatId);

        return (
            <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
                {/* Chat Header */}
                <div className="bg-white px-4 pt-6 pb-4 flex items-center gap-3 shadow-sm sticky top-0 z-40 rounded-b-[24px]">
                    <button onClick={() => { setSelectedChatId(null); fetchInbox(); }} className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors active:scale-[0.95]">
                        <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                    </button>

                    {selectedUser && (
                        <>
                            <Link href={`/user/${selectedUser.id}`}>
                                {selectedUser.avatar ? (
                                    <img src={selectedUser.avatar} alt={selectedUser.name} className="w-10 h-10 rounded-full hover:ring-2 hover:ring-gray-200 transition-all object-cover" />
                                ) : (
                                    <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser.name)}&background=random&size=80&bold=true&font-size=0.4`} alt={selectedUser.name} className="w-10 h-10 rounded-full hover:ring-2 hover:ring-gray-200 transition-all object-cover" />
                                )}
                            </Link>
                            <div className="flex-1 min-w-0">
                                <Link href={`/user/${selectedUser.id}`} className="text-sm font-bold text-gray-900 truncate block hover:underline">{selectedUser.name}</Link>
                                <p className="text-[11px] text-emerald-500 font-medium">Online</p>
                            </div>
                            <button onClick={() => setShowRatingModal(true)} className="text-sm font-semibold text-gray-900 bg-gray-100 px-4 py-1.5 rounded-full hover:bg-gray-200 transition-colors shrink-0">
                                Rate Swap
                            </button>
                        </>
                    )}
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                    {messages.length === 0 && selectedUser && (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-2xl">💬</span></div>
                            <p className="text-gray-900 font-bold mb-1">Start the conversation</p>
                            <p className="text-gray-400 text-sm font-medium">Say hello to {selectedUser.name.split(' ')[0]}!</p>
                        </div>
                    )}
                    {messages.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] ${msg.fromMe ? 'bg-gray-900 text-white rounded-[20px] rounded-br-md' : 'bg-gray-100 text-gray-900 rounded-[20px] rounded-bl-md'} px-4 py-3 shadow-sm`}>
                                <p className="text-sm leading-relaxed">{msg.text}</p>
                                <p className={`text-[10px] mt-1.5 ${msg.fromMe ? 'text-gray-400' : 'text-gray-400'} font-medium`}>{formatChatTime(msg.time)}</p>
                            </div>
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Bar (Strictly text-only, no images) */}
                <div className="bg-white px-4 py-3 flex items-center gap-2 border-t border-gray-100 sticky bottom-0 z-40">
                    <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                        className="flex-1 bg-gray-50 rounded-full px-5 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-200 font-medium"
                    />
                    <button onClick={handleSend} disabled={!messageText.trim()} className="w-10 h-10 rounded-full bg-[#1A1A1A] flex items-center justify-center flex-shrink-0 hover:bg-black transition-colors active:scale-[0.95] disabled:opacity-30">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" /></svg>
                    </button>
                </div>

                {/* Rating Modal Overlay */}
                {showRatingModal && selectedUser && (
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="bg-white rounded-3xl p-6 shadow-2xl w-[90%] max-w-sm mx-auto relative animate-slide-up">
                            <button onClick={() => setShowRatingModal(false)} className="absolute top-4 right-4 w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>

                            <div className="text-center mb-6 mt-2">
                                <h3 className="text-xl font-bold text-gray-900 mb-1">Rate this Swap</h3>
                                <p className="text-sm text-gray-500 font-medium">How was your experience with {selectedUser.name.split(' ')[0]}?</p>
                            </div>

                            <div className="flex justify-center gap-2 mb-6">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className={`transition-all hover:scale-110 active:scale-95 ${rating >= star ? 'text-yellow-400' : 'text-gray-200'}`}
                                    >
                                        <svg className="w-10 h-10 drop-shadow-sm" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    </button>
                                ))}
                            </div>

                            <textarea
                                value={reviewText}
                                onChange={(e) => setReviewText(e.target.value)}
                                placeholder="Leave a testimonial for their profile..."
                                rows={3}
                                className="w-full bg-gray-50 rounded-2xl p-4 text-sm text-gray-900 border-none focus:ring-1 focus:ring-gray-200 outline-none resize-none placeholder-gray-400 font-medium transition-all"
                            />

                            <button
                                onClick={handleSubmitReview}
                                disabled={rating === 0 || !reviewText.trim()}
                                className="bg-gray-900 text-white w-full py-3.5 mt-4 rounded-full font-bold text-sm shadow-md shadow-gray-900/10 hover:bg-black transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Submit Rating
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // ══════ INBOX LIST VIEW ══════
    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-28">
            <div className="pt-8 px-6">
                <h1 className="text-[28px] font-bold text-gray-900 leading-tight">Messages</h1>
                <p className="text-gray-400 text-sm mt-1 font-medium">Stay in touch with your swaps</p>
            </div>

            {inboxContacts.length > 0 ? (
                <>
                    <div className="px-6 mt-8 mb-3">
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Inbox</h2>
                    </div>

                    <div className="space-y-2 px-6">
                        {inboxContacts.map((contact, idx) => {
                            const hasMessages = contact.lastMessage != null;
                            const isUnread = hasMessages && !contact.lastMessage?.read && contact.lastMessage?.text;

                            return (
                                <button
                                    key={contact.id}
                                    onClick={() => handleOpenChat(contact.id)}
                                    className="w-full bg-white rounded-[24px] p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-50 flex items-center gap-4 text-left hover:shadow-md transition-shadow active:scale-[0.99] animate-slide-up"
                                    style={{ animationDelay: `${idx * 0.08}s` }}
                                >
                                    <div className="relative flex-shrink-0">
                                        {contact.avatar ? (
                                            <img src={contact.avatar} alt={contact.name} className="w-12 h-12 rounded-full object-cover" />
                                        ) : (
                                            <img
                                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(contact.name)}&background=random&size=96&bold=true&font-size=0.4`}
                                                alt={contact.name}
                                                className="w-12 h-12 rounded-full object-cover"
                                            />
                                        )}
                                        {isUnread && <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-white rounded-full"></div>}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <h3 className={`text-sm truncate ${isUnread ? 'font-black text-gray-900' : 'font-bold text-gray-900'}`}>{contact.name}</h3>
                                            {contact.lastMessage?.time && <span className={`text-[11px] flex-shrink-0 ml-2 ${isUnread ? 'font-bold text-red-500' : 'font-medium text-gray-400'}`}>{formatInboxTime(contact.lastMessage.time)}</span>}
                                        </div>
                                        <p className={`text-xs truncate ${isUnread ? 'font-bold text-gray-900' : hasMessages ? 'text-gray-600' : 'text-gray-400 italic'}`}>
                                            {contact.lastMessage?.text || 'Tap to start chatting!'}
                                        </p>
                                        {contact.headline && (
                                            <p className="text-[10px] text-gray-400 font-medium mt-1 truncate">{contact.headline}</p>
                                        )}
                                    </div>
                                    <svg className="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                                </button>
                            );
                        })}
                    </div>
                </>
            ) : (
                /* Empty State */
                <div className="text-center py-24 px-8">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
                        <span className="text-3xl">💬</span>
                    </div>
                    <p className="text-gray-900 font-bold text-lg mb-2">No active swaps yet</p>
                    <p className="text-gray-400 text-sm font-medium leading-relaxed mb-6">
                        Head over to the <strong className="text-gray-600">People</strong> tab and accept swap requests to start messaging!
                    </p>
                    <Link href="/people" className="bg-gray-900 text-white rounded-full px-8 py-3.5 text-sm font-semibold hover:bg-black transition-colors inline-block shadow-lg shadow-gray-900/20">
                        View People
                    </Link>
                </div>
            )}

            <BottomNav />
        </div>
    );
}
