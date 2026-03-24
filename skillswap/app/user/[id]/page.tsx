'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getProfile, getUserById, createSwapRequest, User } from '@/lib/api';
import BottomNav from '@/components/BottomNav';

export default function PublicProfilePage() {
    const router = useRouter();
    const params = useParams();
    const userId = params.id as string;

    const [profileUser, setProfileUser] = useState<User | null>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [swapSent, setSwapSent] = useState(false);

    // Reviews State
    const [averageRating, setAverageRating] = useState<number | null>(null);
    const [totalReviews, setTotalReviews] = useState(0);
    const [reviews, setReviews] = useState<any[]>([]);

    const isOwnProfile = currentUser?.id === userId;

    useEffect(() => {
        const load = async () => {
            try {
                // Fetch the public profile
                const profile = await getUserById(userId);
                setProfileUser(profile);

                // Try to fetch current user (may fail if not logged in)
                try {
                    const me = await getProfile();
                    setCurrentUser(me);
                } catch {
                    // Not logged in — that's OK for a public profile
                }

                // Fetch reviews
                try {
                    const res = await fetch(`/api/reviews?userId=${userId}`);
                    if (res.ok) {
                        const data = await res.json();
                        setAverageRating(data.averageRating);
                        setTotalReviews(data.totalReviews);
                        setReviews(data.reviews);
                    }
                } catch (e) {
                    console.error('Failed to fetch reviews', e);
                }
            } catch (err: any) {
                setError('User not found');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [userId]);

    const handleSwapRequest = async () => {
        try {
            await createSwapRequest(userId);
            setSwapSent(true);
            alert('Swap request sent!');
        } catch (err: any) {
            alert(err.message);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin" />
            </div>
        );
    }

    if (error || !profileUser) {
        return (
            <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-4 px-6">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center"><span className="text-2xl">🔍</span></div>
                <p className="text-gray-900 font-bold text-lg">User not found</p>
                <p className="text-gray-500 text-sm font-medium text-center">This profile doesn't exist or has been removed.</p>
                <Link href="/home" className="bg-gray-900 text-white rounded-full px-6 py-3 text-sm font-semibold mt-2 hover:bg-black transition-colors">Go Home</Link>
                <BottomNav />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-28">
            {/* Top Bar */}
            <div className="px-4 pt-6 pb-2 flex items-center gap-3">
                <button onClick={() => router.back()} className="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors active:scale-[0.95]">
                    <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <span className="text-sm font-semibold text-gray-500">Profile</span>
            </div>

            {/* Avatar + Name */}
            <div className="text-center pt-4 pb-6 px-6 animate-fade-in">
                {profileUser.avatar ? (
                    <img src={profileUser.avatar} alt="avatar" className="w-24 h-24 rounded-full ring-4 ring-white shadow-xl mx-auto mb-4 object-cover" />
                ) : (
                    <img
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profileUser.name)}&background=random&size=160&bold=true&font-size=0.4`}
                        alt="avatar"
                        className="w-24 h-24 rounded-full ring-4 ring-white shadow-xl mx-auto mb-4 object-cover"
                    />
                )}
                <h1 className="text-2xl font-bold text-gray-900">{profileUser.name}</h1>

                {averageRating ? (
                    <div className="mt-2 flex flex-col items-center justify-center">
                        <div className="flex items-center gap-1.5 bg-yellow-50/80 px-4 py-1.5 rounded-full border border-yellow-100">
                            <span className="text-xl font-bold text-gray-900">{averageRating}</span>
                            <div className="flex gap-0.5 text-yellow-400">
                                {[1, 2, 3, 4, 5].map(s => (
                                    <svg key={s} className="w-4 h-4" fill={s <= averageRating ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                ))}
                            </div>
                            <span className="text-xs text-gray-500 font-medium ml-1">({totalReviews})</span>
                        </div>
                    </div>
                ) : null}

                {profileUser.headline && (
                    <p className="text-gray-500 text-sm mt-3 font-medium">{profileUser.headline}</p>
                )}
            </div>

            {/* Bio Card */}
            {profileUser.bio && (
                <div className="bg-white rounded-3xl p-5 mx-6 mb-4 shadow-sm border border-gray-50 animate-slide-up">
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">About</h2>
                    <p className="text-sm text-gray-700 leading-relaxed">{profileUser.bio}</p>
                </div>
            )}

            {/* Background Card */}
            {(profileUser.education || profileUser.experience) && (
                <div className="bg-white rounded-3xl p-5 mx-6 mb-4 shadow-sm border border-gray-50 animate-slide-up">
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Background</h2>
                    {profileUser.education && (
                        <div className="flex items-start gap-3 mb-3">
                            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-500 mb-0.5">Education</p>
                                <p className="text-sm text-gray-900 font-medium">{profileUser.education}</p>
                            </div>
                        </div>
                    )}
                    {profileUser.experience && (
                        <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-500 mb-0.5">Experience</p>
                                <p className="text-sm text-gray-900 font-medium">{profileUser.experience}</p>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Skills Card */}
            <div className="bg-white rounded-3xl p-5 mx-6 mb-4 shadow-sm border border-gray-50 animate-slide-up">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Skills</h2>
                {profileUser.skillsOffered && profileUser.skillsOffered.length > 0 && (
                    <div className="mb-4">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Offers</p>
                        <div className="flex flex-wrap gap-2">
                            {profileUser.skillsOffered.map((skill, i) => (
                                <span key={i} className="bg-emerald-50 text-emerald-700 rounded-full px-3 py-1.5 text-xs font-semibold">{skill}</span>
                            ))}
                        </div>
                    </div>
                )}
                {profileUser.skillsWanted && profileUser.skillsWanted.length > 0 && (
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Wants to Learn</p>
                        <div className="flex flex-wrap gap-2">
                            {profileUser.skillsWanted.map((skill, i) => (
                                <span key={i} className="bg-blue-50 text-blue-700 rounded-full px-3 py-1.5 text-xs font-semibold">{skill}</span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Testimonials Carousel */}
            {reviews.length > 0 && (
                <div className="mb-4 animate-slide-up">
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 mx-6">Reviews & Endorsements</h2>
                    <div className="flex overflow-x-auto gap-4 pb-4 px-6 snap-x hide-scrollbar">
                        {reviews.map((rev) => (
                            <div key={rev.id} className="min-w-[260px] max-w-[280px] bg-white rounded-[24px] p-5 shadow-sm border border-gray-50 snap-center flex-shrink-0 flex flex-col justify-between">
                                <div>
                                    <div className="flex gap-0.5 text-yellow-400 mb-2">
                                        {[...Array(rev.rating)].map((_, i) => (
                                            <svg key={i} className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        ))}
                                    </div>
                                    <p className="text-sm text-gray-600 italic leading-relaxed">"{rev.text}"</p>
                                </div>
                                <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                                    <p className="text-[11px] font-bold text-gray-900">— {rev.reviewerName}</p>
                                    <p className="text-[10px] text-gray-400 font-medium">{new Date(rev.time).toLocaleDateString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Links Card */}
            {(profileUser.githubUrl || profileUser.linkedinUrl) && (
                <div className="bg-white rounded-3xl p-5 mx-6 mb-4 shadow-sm border border-gray-50 animate-slide-up">
                    <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Links</h2>
                    <div className="space-y-3">
                        {profileUser.githubUrl && (
                            <a href={profileUser.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-3 text-sm text-gray-700 font-medium hover:bg-gray-100 transition-colors">
                                <svg className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
                                GitHub Profile
                                <svg className="w-4 h-4 ml-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                            </a>
                        )}
                        {profileUser.linkedinUrl && (
                            <a href={profileUser.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-3 text-sm text-gray-700 font-medium hover:bg-gray-100 transition-colors">
                                <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                                LinkedIn Profile
                                <svg className="w-4 h-4 ml-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                            </a>
                        )}
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            {isOwnProfile ? (
                <div className="px-6 mt-6">
                    <Link href="/profile" className="block w-full bg-gray-900 text-white rounded-full py-4 font-bold text-center hover:bg-black transition-colors text-sm shadow-lg shadow-gray-900/20">
                        Edit Profile
                    </Link>
                </div>
            ) : currentUser ? (
                <div className="px-6 mt-6 space-y-3">
                    <button
                        onClick={handleSwapRequest}
                        disabled={swapSent}
                        className="w-full bg-gray-900 text-white rounded-full py-4 font-bold hover:bg-black transition-all text-sm shadow-lg shadow-gray-900/20 active:scale-[0.98] disabled:opacity-50"
                    >
                        {swapSent ? 'Request Sent ✓' : 'Request Swap'}
                    </button>
                    <Link href="/messages" className="block w-full bg-gray-200 text-gray-900 rounded-full py-4 font-bold text-center hover:bg-gray-300 transition-colors text-sm">
                        Message
                    </Link>
                </div>
            ) : (
                <div className="px-6 mt-6">
                    <Link href="/login" className="block w-full bg-gray-900 text-white rounded-full py-4 font-bold text-center hover:bg-black transition-colors text-sm shadow-lg shadow-gray-900/20">
                        Log in to connect
                    </Link>
                </div>
            )}

            <BottomNav />
        </div>
    );
}
