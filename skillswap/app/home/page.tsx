'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProfile, User } from '@/lib/api';
import BottomNav from '@/components/BottomNav';
import { PostSkeleton } from '@/components/Skeletons';
import { toast } from 'react-hot-toast';

interface Comment {
    id: string;
    userName: string;
    text: string;
}

interface Post {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    text: string;
    tag: string;
    time: string;
    likesCount: number;
    hasLiked: boolean;
    comments: Comment[];
    showCommentInput?: boolean;
}

export default function HomePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [postText, setPostText] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [commentTexts, setCommentTexts] = useState<Record<string, string>>({});

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/login'); return; }

        const load = async () => {
            try {
                const [profileRes, postsRes] = await Promise.all([
                    getProfile(),
                    fetch('/api/posts', { headers: { Authorization: `Bearer ${token}` } })
                ]);

                if (!profileRes.skillsOffered?.length || !profileRes.skillsWanted?.length) {
                    router.push('/profile?onboarding=true');
                    return;
                }
                setUser(profileRes);

                const postsData = await postsRes.json();
                if (postsRes.ok) {
                    setPosts(postsData.posts.map((p: any) => ({ ...p, showCommentInput: false })));
                }
            } catch { router.push('/login'); }
            finally { setLoading(false); }
        };
        load();
    }, [router]);

    const handlePost = async () => {
        if (!postText.trim()) return;
        const token = localStorage.getItem('token');

        try {
            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ text: postText.trim() })
            });

            if (res.ok) {
                // Reload all posts to assure consistency and get populated user data
                const postsRes = await fetch('/api/posts', { headers: { Authorization: `Bearer ${token}` } });
                const postsData = await postsRes.json();
                setPosts(postsData.posts.map((p: any) => ({ ...p, showCommentInput: false })));
                setPostText('');
                if (textareaRef.current) textareaRef.current.style.height = 'auto';
            }
        } catch (err) {
            console.error('Error posting:', err);
        }
    };

    const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setPostText(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
    };

    const handleLike = async (postId: string) => {
        const token = localStorage.getItem('token');
        const postToLike = posts.find(p => p.id === postId);
        const willLike = postToLike ? !postToLike.hasLiked : false;

        // Optimistic UI update
        setPosts((prev) => prev.map((p) =>
            p.id === postId ? { ...p, hasLiked: !p.hasLiked, likesCount: p.hasLiked ? Math.max(0, p.likesCount - 1) : p.likesCount + 1 } : p
        ));

        if (willLike) {
            toast.success('Post liked!');
        }

        try {
            await fetch(`/api/posts/${postId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ action: 'like' })
            });
        } catch {
            // Revert on error
            setPosts((prev) => prev.map((p) =>
                p.id === postId ? { ...p, hasLiked: !p.hasLiked, likesCount: p.hasLiked ? Math.max(0, p.likesCount - 1) : p.likesCount + 1 } : p
            ));
        }
    };

    const toggleCommentInput = (postId: string) => {
        setPosts((prev) => prev.map((p) =>
            p.id === postId ? { ...p, showCommentInput: !p.showCommentInput } : p
        ));
    };

    const handleAddComment = async (postId: string) => {
        const text = commentTexts[postId]?.trim();
        if (!text) return;
        const token = localStorage.getItem('token');

        try {
            const res = await fetch(`/api/posts/${postId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ action: 'comment', text })
            });

            if (res.ok) {
                // Reload posts to get the populated comment username
                const postsRes = await fetch('/api/posts', { headers: { Authorization: `Bearer ${token}` } });
                const postsData = await postsRes.json();
                setPosts(postsData.posts.map((p: any) => ({ ...p, showCommentInput: p.id === postId ? true : false })));
                setCommentTexts((prev) => ({ ...prev, [postId]: '' }));
            }
        } catch (err) {
            console.error('Error adding comment:', err);
        }
    };

    const handleShare = useCallback(async (post: Post) => {
        const shareData = {
            title: 'SkillSwap',
            text: post.text,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                toast.success('Link copied!');
            }
        } catch {
            // User cancelled share dialog
        }
    }, []);

    const formatTime = (timeStr: string) => {
        const d = new Date(timeStr);
        const now = new Date();
        const diffMs = now.getTime() - d.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    return (
        <div className="min-h-screen bg-[#F8F9FA] pb-28">
            {/* Header */}
            <div className="relative pt-8">
                <div className="px-6 flex justify-between items-start">
                    <div className="flex-1">
                        <h1 className="text-[28px] font-bold text-gray-900 leading-tight">Hi, {user?.name?.split(' ')[0]} 👋</h1>
                        <p className="text-gray-400 text-sm mt-1 font-medium">What's on your mind?</p>
                    </div>
                    {user && <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=E5E7EB&color=111827&size=96&bold=true`} alt="avatar" className="w-12 h-12 rounded-full shadow-sm border border-gray-100" />}
                </div>
            </div>

            {/* Create Post Card */}
            <div className="bg-white rounded-[32px] p-5 mx-6 mt-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-50">
                <div className="flex gap-3">
                    {user && <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=E5E7EB&color=111827&size=80&bold=true`} alt="avatar" className="w-9 h-9 rounded-full flex-shrink-0 mt-0.5" />}
                    <textarea ref={textareaRef} value={postText} onChange={handleTextareaChange} placeholder="What do you want to share or swap?" rows={2} className="w-full bg-gray-50 rounded-2xl p-4 text-sm text-gray-900 border-none focus:ring-1 focus:ring-gray-200 outline-none resize-none placeholder-gray-400 font-medium transition-all" />
                </div>
                <div className="flex items-center text-right mt-4 ml-12">
                    <div className="flex-1"></div>
                    <button onClick={handlePost} disabled={!postText.trim()} className="bg-[#1A1A1A] text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-black transition-all active:scale-[0.97] disabled:opacity-30 disabled:cursor-not-allowed shadow-sm">Post</button>
                </div>
            </div>

            {/* Feed */}
            <div className="px-6 mt-8 mb-4 flex items-center justify-between">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Feed</h2>
                <span className="text-xs text-gray-300 font-medium">Latest</span>
            </div>

            <div className="space-y-5">
                {loading ? (
                    <>
                        <PostSkeleton />
                        <PostSkeleton />
                        <PostSkeleton />
                    </>
                ) : posts.length === 0 ? (
                    <div className="text-center py-10">
                        <p className="text-gray-500 font-medium text-sm">No posts yet. Be the first to share!</p>
                    </div>
                ) : (
                    posts.map((post) => (
                        <div key={post.id} className="bg-white rounded-[28px] p-5 mx-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-50 animate-fade-in">
                            {/* Header — clickable avatar + name link to public profile */}
                            <div className="flex items-center gap-3 mb-3">
                                <Link href={`/user/${post.userId}`}>
                                    <img src={post.userAvatar} alt={post.userName} className="w-10 h-10 rounded-full hover:ring-2 hover:ring-gray-200 transition-all" />
                                </Link>
                                <div className="flex-1 min-w-0">
                                    <Link href={`/user/${post.userId}`} className="text-sm font-bold text-gray-900 truncate block hover:underline">{post.userName}</Link>
                                    <p className="text-[11px] text-gray-400 font-medium">{formatTime(post.time)}</p>
                                </div>
                            </div>

                            <p className="text-sm text-gray-700 leading-relaxed">{post.text}</p>

                            {/* Action Bar */}
                            <div className="flex gap-6 mt-4 border-t border-gray-50 pt-3">
                                <button onClick={() => handleLike(post.id)} className={`flex items-center gap-1.5 transition-colors active:scale-[0.92] ${post.hasLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
                                    <svg className="w-[18px] h-[18px]" fill={post.hasLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                                    <span className="text-xs font-semibold">{post.likesCount}</span>
                                </button>
                                <button onClick={() => toggleCommentInput(post.id)} className="flex items-center gap-1.5 text-gray-400 hover:text-blue-500 transition-colors">
                                    <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                    <span className="text-xs font-semibold">{post.comments.length}</span>
                                </button>
                                <button onClick={() => handleShare(post)} className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors ml-auto">
                                    <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                    <span className="text-xs font-semibold">Share</span>
                                </button>
                            </div>

                            {/* Comments */}
                            {post.comments.length > 0 && (
                                <div className="mt-3 space-y-2">
                                    {post.comments.map((c) => (
                                        <div key={c.id} className="bg-gray-50 rounded-2xl px-4 py-2.5 flex gap-2 items-start">
                                            <span className="text-xs font-bold text-gray-700 flex-shrink-0">{c.userName}</span>
                                            <span className="text-xs text-gray-600 leading-relaxed">{c.text}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Comment Input */}
                            {post.showCommentInput && (
                                <div className="mt-3 flex gap-2 animate-fade-in">
                                    <input type="text" value={commentTexts[post.id] || ''} onChange={(e) => setCommentTexts((prev) => ({ ...prev, [post.id]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)} placeholder="Write a comment..." className="flex-1 bg-gray-50 rounded-full px-4 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-200 font-medium" />
                                    <button onClick={() => handleAddComment(post.id)} className="bg-[#1A1A1A] text-white rounded-full px-4 py-2 text-xs font-semibold hover:bg-black active:scale-[0.95] transition-all">Send</button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            <BottomNav />
        </div >
    );
}
