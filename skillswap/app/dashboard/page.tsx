'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProfile, getMatches, getSwapRequests, createSwapRequest, updateSwapRequest, logout, User, SwapRequest } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [matches, setMatches] = useState<User[]>([]);
  const [swapRequests, setSwapRequests] = useState<{ sent: SwapRequest[]; received: SwapRequest[] }>({ sent: [], received: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'matches' | 'sent' | 'received'>('matches');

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
      alert('Swap request sent successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdateRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      await updateSwapRequest(requestId, status);
      await loadData();
      alert(`Request ${status} successfully!`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] relative pb-28">

      {/* Dashboard Header */}
      <div className="relative pt-8">
        <div className="px-6 flex justify-between items-start">
          <div className="flex-1">
            <h1 className="text-[28px] font-bold text-gray-900 leading-tight">
              Hi, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-400 text-sm mt-1 font-medium">Explore the world of skills</p>
          </div>
          {user && (
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=E5E7EB&color=111827&size=96&bold=true`}
              alt="avatar"
              className="w-12 h-12 rounded-full absolute top-8 right-6 shadow-sm border border-gray-100"
            />
          )}
        </div>

        {/* Fake Search Bar */}
        <div className="mx-6 mt-6 bg-white rounded-2xl py-3.5 px-4 shadow-sm border border-gray-100 flex items-center justify-between text-gray-400 text-sm font-medium">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Search skills
          </span>
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </div>
      </div>

      {error && (
        <div className="mx-6 mt-4">
          <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
            <p className="text-sm text-red-600 text-center font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Modern Pill Tabs */}
      <div className="px-6 mt-8 mb-6 flex items-center gap-3 overflow-x-auto select-none no-scrollbar">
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

      {/* Tab Content -> Match Cards */}
      <div className="space-y-6">
        {activeTab === 'matches' && (
          <div className="animate-fade-in">
            {matches.length > 0 ? (
              matches.map((match, idx) => (
                <div key={match.id} className="bg-white rounded-[32px] p-5 mx-6 mb-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>

                  {/* Fake Image Block Header */}
                  <div className="h-32 rounded-[24px] bg-gradient-to-br from-blue-100 to-indigo-50 mb-5 relative overflow-hidden flex items-end p-4">
                    <div className="absolute inset-0 bg-[#041B33]/5 blur-sm mix-blend-overlay"></div>
                    <span className="absolute top-4 right-4 text-2xl opacity-40">⛰️</span>
                    <p className="text-blue-900/60 font-semibold text-xs tracking-wider z-10">{match.headline || match.email}</p>
                  </div>

                  {/* Card Content */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 tracking-tight">{match.name}</h3>

                    {/* Skill Pill Row (Offers) */}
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

                  {/* Action Button */}
                  <div className="flex gap-2 mt-5">
                    {match.githubUrl && (
                      <a href={match.githubUrl} target="_blank" rel="noopener noreferrer" className="w-14 h-[52px] rounded-[20px] bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
                      </a>
                    )}
                    <button
                      onClick={() => handleSwapRequest(match.id)}
                      className="flex-1 w-full bg-[#1A1A1A] text-white rounded-[20px] h-[52px] font-semibold text-sm hover:bg-black transition-colors shadow-lg shadow-black/10 active:scale-[0.98]"
                    >
                      Request Swap
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-16 mx-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🔍</span>
                </div>
                <p className="text-gray-900 font-bold mb-1">No matches found</p>
                <p className="text-gray-500 text-sm font-medium">Update skills to find people.</p>
              </div>
            )}
          </div>
        )}

        {/* Similar updates for Sent/Received requests to match the white card theme */}
        {activeTab === 'sent' && (
          <div className="animate-fade-in">
            {swapRequests.sent.length > 0 ? (
              swapRequests.sent.map((request, idx) => (
                <div key={request.id} className="bg-white rounded-[24px] p-5 mx-6 mb-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-blue-100 to-indigo-50 flex items-center justify-center font-bold text-blue-900 shadow-inner">
                        {request.receiver?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">{request.receiver?.name}</h3>
                        <p className="text-xs text-gray-400 font-medium">Request Sent</p>
                      </div>
                    </div>
                    <span
                      className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider ${request.status === 'pending'
                        ? 'bg-amber-50 text-amber-600'
                        : request.status === 'accepted'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-red-50 text-red-500'
                        }`}
                    >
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
                      <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-emerald-100 to-teal-50 flex items-center justify-center font-bold text-emerald-900 shadow-inner">
                        {request.sender?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-base">{request.sender?.name}</h3>
                        <p className="text-xs text-gray-400 font-medium">Wants to swap</p>
                      </div>
                    </div>
                    <span
                      className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider ${request.status === 'pending'
                        ? 'bg-amber-50 text-amber-600'
                        : request.status === 'accepted'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-red-50 text-red-500'
                        }`}
                    >
                      {request.status}
                    </span>
                  </div>
                  {request.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateRequest(request.id, 'accepted')}
                        className="flex-1 bg-[#1A1A1A] text-white rounded-[16px] py-3 text-sm font-semibold hover:bg-black active:scale-[0.98] transition-all duration-200 shadow-md"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleUpdateRequest(request.id, 'rejected')}
                        className="flex-1 bg-gray-100 text-gray-600 rounded-[16px] py-3 text-sm font-semibold hover:bg-gray-200 active:scale-[0.98] transition-all duration-200"
                      >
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

      {/* Modern Bottom Navigation Bar */}
      <div className="fixed bottom-0 w-full max-w-md bg-white pt-4 pb-6 px-8 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] flex justify-between items-center z-50">
        <Link href="/dashboard" className="flex flex-col items-center gap-1.5 focus:outline-none group">
          <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <span className="text-[10px] font-bold tracking-wide text-gray-900">Home</span>
        </Link>

        <Link href="/profile" className="flex flex-col items-center gap-1.5 focus:outline-none group">
          <div className="w-10 h-10 rounded-2xl bg-transparent flex items-center justify-center group-hover:bg-gray-50 transition-colors">
            <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <span className="text-[10px] font-semibold text-gray-400 group-hover:text-gray-600">Profile</span>
        </Link>

        <button onClick={handleLogout} className="flex flex-col items-center gap-1.5 focus:outline-none group">
          <div className="w-10 h-10 rounded-2xl bg-transparent flex items-center justify-center group-hover:bg-gray-50 transition-colors">
            <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <span className="text-[10px] font-semibold text-gray-400 group-hover:text-gray-600">Logout</span>
        </button>
      </div>

    </div>
  );
}
