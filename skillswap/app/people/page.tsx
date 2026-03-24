'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProfile, getMatches, getSwapRequests, createSwapRequest, updateSwapRequest, User, SwapRequest } from '@/lib/api';
import BottomNav from '@/components/BottomNav';
import { UserCardSkeleton } from '@/components/Skeletons';
import { toast } from 'react-hot-toast';

export default function PeoplePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [matches, setMatches] = useState<User[]>([]);
    const [swapRequests, setSwapRequests] = useState<{ sent: SwapRequest[]; received: SwapRequest[] }>({ sent: [], received: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<'matches' | 'sent' | 'received'>('matches');

    // Search and Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');
    const filters = ['All', 'Top Rated', 'Newest'];

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }
        loadData();
    }, [router]);

    const loadData = async () => {
        try {
            const [profileData, matchesData, requestsData] = await Promise.all([
                getProfile(),
                getMatches(),
                getSwapRequests(),
            ]);
            // Onboarding check
            if (!profileData.skillsOffered?.length || !profileData.skillsWanted?.length) {
                router.push('/profile?onboarding=true');
                return;
            }
            setUser(profileData);
            setMatches(matchesData);
            setSwapRequests(requestsData);
        } catch (err: any) {
            setError(err.message);
            if (err.message.includes('Unauthorized')) {
                router.push('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSwapRequest = async (receiverId: string) => {
        try {
            await createSwapRequest(receiverId);
            await loadData();
            toast.success('Swap requested!');
        } catch (err: any) {
            toast.error(err.message === 'Daily limit reached. Try again tomorrow.' ? err.message : 'You are out of swaps for today!');
        }
    };

    const handleUpdateRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
        try {
            await updateSwapRequest(requestId, status);
            await loadData();
            toast.success(`Request ${status} successfully!`);
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] relative pb-28">
            {/* Header */}
            <div className="relative pt-8">
                <div className="px-6 flex justify-between items-start">
                    <div className="flex-1">
                        <h1 className="text-[28px] font-bold text-gray-900 leading-tight">People</h1>
                        <p className="text-gray-400 text-sm mt-1 font-medium">Find your perfect skill match</p>
                    </div>
                    {user && (
                        <img
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=E5E7EB&color=111827&size=96&bold=true`}
                            alt="avatar"
                            className="w-12 h-12 rounded-full shadow-sm border border-gray-100"
                        />
                    )}
                </div>
            </div>

            {/* Sticky Search & Filter Container */}
            <div className="sticky top-0 z-40 bg-[#F8F9FA] pt-4 pb-2 px-6">
                {/* Search Input */}
                <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        placeholder="Search skills, names, or headlines..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white border border-gray-100 shadow-sm rounded-2xl py-3 pl-12 pr-4 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all placeholder-gray-400"
                    />
                </div>
            </div>

            {/* Daily Swaps Counter Pill */}
            {user && (
                <div className="mx-6 mb-4 flex justify-between items-center bg-white border border-gray-100 rounded-full px-4 py-2 shadow-sm text-xs font-medium text-gray-500">
                    <span>Daily Swaps</span>
                    <span className={(user.dailySwaps || 0) >= 10 ? 'text-red-500 font-bold' : 'text-gray-900 font-bold'}>
                        {user.dailySwaps || 0} / 10
                    </span>
                </div>
            )}

            {/* Filter Pills */}
            <div className="flex overflow-x-auto gap-2 px-6 pb-4 pt-2 snap-x hide-scrollbar">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`rounded-full px-5 py-2 text-sm font-medium snap-start cursor-pointer transition-colors whitespace-nowrap ${activeFilter === filter
                            ? 'bg-gray-900 text-white shadow-md'
                            : 'bg-white text-gray-500 border border-gray-100 hover:text-gray-900'
                            }`}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            {error && (
                <div className="mx-6 mt-4">
                    <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                        <p className="text-sm text-red-600 text-center font-medium">{error}</p>
                    </div>
                </div>
            )}

            {/* Modern Pill Tabs */}
            <div className="px-6 mt-4 mb-6 flex items-center gap-3 overflow-x-auto select-none no-scrollbar">
                <button
                    onClick={() => setActiveTab('matches')}
                    className={`flex-shrink-0 transition-all duration-300 ${activeTab === 'matches'
                        ? 'bg-[#1A1A1A] text-white rounded-3xl px-6 py-3 text-sm font-semibold shadow-md'
                        : 'text-gray-400 font-medium px-4 py-3 text-sm hover:text-gray-600'
                        }`}
                >
                    Matches ({matches.length})
                </button>
                <button
                    onClick={() => setActiveTab('sent')}
                    className={`flex-shrink-0 transition-all duration-300 ${activeTab === 'sent'
                        ? 'bg-[#1A1A1A] text-white rounded-3xl px-6 py-3 text-sm font-semibold shadow-md'
                        : 'text-gray-400 font-medium px-4 py-3 text-sm hover:text-gray-600'
                        }`}
                >
                    Sent ({swapRequests.sent.length})
                </button>
                <button
                    onClick={() => setActiveTab('received')}
                    className={`flex-shrink-0 transition-all duration-300 ${activeTab === 'received'
                        ? 'bg-[#1A1A1A] text-white rounded-3xl px-6 py-3 text-sm font-semibold shadow-md'
                        : 'text-gray-400 font-medium px-4 py-3 text-sm hover:text-gray-600'
                        }`}
                >
                    Received ({swapRequests.received.length})
                </button>
            </div>

            {/* Tab Content */}
            <div className="space-y-6">
                {activeTab === 'matches' && (
                    <div className="animate-fade-in pb-6">
                        {loading ? (
                            <>
                                <UserCardSkeleton />
                                <UserCardSkeleton />
                                <UserCardSkeleton />
                                <UserCardSkeleton />
                            </>
                        ) : (() => {
                            // Step A: Filter
                            let displayedUsers = matches.filter((u) => {
                                if (!searchQuery) return true;
                                const q = searchQuery.toLowerCase();
                                const nameMatch = u.name?.toLowerCase().includes(q);
                                const headlineMatch = u.headline?.toLowerCase().includes(q);
                                const offersMatch = u.skillsOffered?.some(s => s.toLowerCase().includes(q));
                                const wantsMatch = u.skillsWanted?.some(s => s.toLowerCase().includes(q));
                                return nameMatch || headlineMatch || offersMatch || wantsMatch;
                            });

                            // Step B: Sort
                            displayedUsers.sort((a, b) => {
                                if (activeFilter === 'Top Rated') {
                                    const aRating = a.averageRating || 0;
                                    const bRating = b.averageRating || 0;
                                    return bRating - aRating;
                                } else if (activeFilter === 'Newest') {
                                    // Treat reverse-id or reverse array position as 'Newest' roughly
                                    // Assuming newer users are at the end of the original list or have 'greater' string IDs
                                    const aVal = a.id || '';
                                    const bVal = b.id || '';
                                    return bVal.localeCompare(aVal);
                                }
                                return 0; // 'All' - no sorting change
                            });

                            if (displayedUsers.length === 0) {
                                return (
                                    <p className="text-center text-gray-500 text-sm mt-10 px-6">
                                        No users found matching your search. Try adjusting your keywords!
                                    </p>
                                );
                            }

                            return displayedUsers.map((match, idx) => (
                                <div key={match.id} className="bg-white rounded-[32px] p-5 mx-6 mb-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                                    <div className="h-32 rounded-[24px] bg-gradient-to-br from-blue-100 to-indigo-50 mb-5 relative overflow-hidden flex items-end p-4">
                                        <div className="absolute inset-0 bg-[#041B33]/5 blur-sm mix-blend-overlay"></div>
                                        {match.avatar ? (
                                            <img src={match.avatar} alt={match.name} className="absolute top-4 right-4 w-12 h-12 rounded-full ring-2 ring-white/50 object-cover opacity-90 shadow-sm" />
                                        ) : (
                                            <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(match.name)}&background=E5E7EB&color=111827&size=80&bold=true`} alt="avatar" className="absolute top-4 right-4 w-12 h-12 rounded-full ring-2 ring-white/50 object-cover opacity-90 shadow-sm" />
                                        )}
                                        <p className="text-blue-900/60 font-semibold text-xs tracking-wider z-10">{match.headline || match.email}</p>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <Link href={`/user/${match.id}`} className="text-xl font-bold text-gray-900 tracking-tight hover:underline block">{match.name}</Link>
                                            {match.averageRating ? (
                                                <span className="text-sm font-bold text-gray-900 bg-gray-50 px-2 py-1 rounded-lg flex items-center gap-1">
                                                    ⭐ {match.averageRating} <span className="text-xs text-gray-400">({match.totalReviews})</span>
                                                </span>
                                            ) : null}
                                        </div>
                                        <div className="mt-3">
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1 mb-1.5">Offers</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {match.skillsOffered && match.skillsOffered.length > 0 ? (
                                                    match.skillsOffered.map((skill, sIdx) => (
                                                        <span key={sIdx} className="bg-gray-50 text-gray-600 border border-gray-100 rounded-full px-3 py-1.5 text-xs font-semibold inline-block">
                                                            {skill}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-gray-400 text-xs italic">No skills listed</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-5">
                                        {match.githubUrl && (
                                            <a href={match.githubUrl} target="_blank" rel="noopener noreferrer" className="w-14 h-[52px] rounded-[20px] bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
                                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
                                            </a>
                                        )}
                                        <button
                                            onClick={() => handleSwapRequest(match.id)}
                                            disabled={(user?.dailySwaps || 0) >= 10}
                                            className={`flex-1 w-full rounded-[20px] h-[52px] font-semibold text-sm transition-colors shadow-lg active:scale-[0.98] ${(user?.dailySwaps || 0) >= 10
                                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                                                    : 'bg-[#1A1A1A] text-white hover:bg-black shadow-black/10'
                                                }`}
                                        >
                                            {(user?.dailySwaps || 0) >= 10 ? 'Out of Swaps' : 'Request Swap'}
                                        </button>
                                    </div>
                                </div>
                            ));
                        })()}
                    </div>
                )}

                {activeTab === 'sent' && (
                    <div className="animate-fade-in">
                        {swapRequests.sent.length > 0 ? (
                            swapRequests.sent.map((request, idx) => (
                                <div key={request.id} className="bg-white rounded-[24px] p-5 mx-6 mb-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-blue-100 to-indigo-50 flex items-center justify-center font-bold text-blue-900 shadow-inner overflow-hidden">
                                                {request.receiver?.avatar ? <img src={request.receiver.avatar} alt="avatar" className="w-full h-full object-cover" /> : <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(request.receiver?.name || 'U')}&background=E5E7EB&color=111827&size=80&bold=true`} alt="avatar" className="w-full h-full object-cover" />}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-base">{request.receiver?.name}</h3>
                                                <p className="text-xs text-gray-400 font-medium">Request Sent</p>
                                            </div>
                                        </div>
                                        <span className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider ${request.status === 'pending' ? 'bg-amber-50 text-amber-600' : request.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                                            {request.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-16 mx-6">
                                <p className="text-gray-500 text-sm font-medium">No sent requests</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'received' && (
                    <div className="animate-fade-in">
                        {swapRequests.received.length > 0 ? (
                            swapRequests.received.map((request, idx) => (
                                <div key={request.id} className="bg-white rounded-[24px] p-5 mx-6 mb-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center font-bold text-emerald-900 shadow-inner overflow-hidden">
                                                {request.sender?.avatar ? <img src={request.sender.avatar} alt="avatar" className="w-full h-full object-cover" /> : <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(request.sender?.name || 'U')}&background=E5E7EB&color=111827&size=80&bold=true`} alt="avatar" className="w-full h-full object-cover" />}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-base">{request.sender?.name}</h3>
                                                <p className="text-xs text-gray-400 font-medium">Wants to swap</p>
                                            </div>
                                        </div>
                                        <span className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider ${request.status === 'pending' ? 'bg-amber-50 text-amber-600' : request.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                                            {request.status}
                                        </span>
                                    </div>
                                    {request.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => handleUpdateRequest(request.id, 'accepted')} className="flex-1 bg-[#1A1A1A] text-white rounded-[16px] py-3 text-sm font-semibold hover:bg-black active:scale-[0.98] transition-all duration-200 shadow-md">
                                                Accept
                                            </button>
                                            <button onClick={() => handleUpdateRequest(request.id, 'rejected')} className="flex-1 bg-gray-100 text-gray-600 rounded-[16px] py-3 text-sm font-semibold hover:bg-gray-200 active:scale-[0.98] transition-all duration-200">
                                                Decline
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-16 mx-6">
                                <p className="text-gray-500 text-sm font-medium">No received requests</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <BottomNav />
        </div>
    );
}
