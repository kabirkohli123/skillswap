'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getProfile, updateProfile, logout, User } from '@/lib/api';
import BottomNav from '@/components/BottomNav';
import SwapScoreCard from '@/components/SwapScoreCard';
import { toast } from 'react-hot-toast';

interface UserPost {
  id: string;
  text: string;
  image: string | null;
  time: string;
  likes: number;
  hasLiked: boolean;
  comments: number;
}

const dummyPosts: UserPost[] = [
  {
    id: 'up-1',
    text: 'Just finished my first full-stack swap session! Taught JavaScript and learned Figma basics. This community is amazing! 🚀',
    image: null,
    time: '2 days ago',
    likes: 18,
    hasLiked: false,
    comments: 5,
  },
  {
    id: 'up-2',
    text: 'Looking for someone to trade Data Science knowledge for my UI/UX skills. Hit me up if interested!',
    image: null,
    time: '5 days ago',
    likes: 31,
    hasLiked: false,
    comments: 12,
  },
  {
    id: 'up-3',
    text: 'Best tip for effective skill swaps: Start with a 15-minute intro session before committing to weekly meetings. Saves both parties so much time!',
    image: null,
    time: '1 week ago',
    likes: 56,
    hasLiked: false,
    comments: 8,
  },
];

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOnboarding = searchParams.get('onboarding') === 'true';

  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [avatar, setAvatar] = useState('');

  // Reviews State
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [reviews, setReviews] = useState<any[]>([]);

  // Gamification State
  const [swapScore, setSwapScore] = useState(0);
  const [streakCount, setStreakCount] = useState(0);

  const [skillsOffered, setSkillsOffered] = useState<string[]>([]);
  const [skillsWanted, setSkillsWanted] = useState<string[]>([]);
  const [newSkillOffered, setNewSkillOffered] = useState('');
  const [newSkillWanted, setNewSkillWanted] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'posts'>('details');
  const [myPosts, setMyPosts] = useState<UserPost[]>(dummyPosts);

  const isProfileComplete = skillsOffered.length > 0 && skillsWanted.length > 0;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/login'); return; }
    loadProfile();
  }, [router]);

  const loadProfile = async () => {
    try {
      const profileData = await getProfile();
      setUser(profileData);
      setName(profileData.name);
      setHeadline(profileData.headline || '');
      setBio(profileData.bio || '');
      setEducation(profileData.education || '');
      setExperience(profileData.experience || '');
      setGithubUrl(profileData.githubUrl || '');
      setLinkedinUrl(profileData.linkedinUrl || '');
      setAvatar(profileData.avatar || '');

      // Fetch user's reviews
      if (profileData.id) {
        try {
          const res = await fetch(`/api/reviews?userId=${profileData.id}`);
          if (res.ok) {
            const data = await res.json();
            setAverageRating(data.averageRating);
            setTotalReviews(data.totalReviews);
            setReviews(data.reviews);
          }
        } catch (e) {
          console.error('Failed to fetch profile reviews', e);
        }

        // Fetch user gamify stats silently
        try {
          const token = localStorage.getItem('token');
          const resGame = await fetch(`/api/user/gamify`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (resGame.ok) {
            const dataGame = await resGame.json();
            setSwapScore(dataGame.swapScore || 0);
            setStreakCount(dataGame.streakCount || 0);
          }
        } catch (e) {
          console.error('Failed to fetch gamify stats', e);
        }
      }
      setSkillsOffered(profileData.skillsOffered || []);
      setSkillsWanted(profileData.skillsWanted || []);
    } catch (err: any) {
      setError(err.message);
      if (err.message.includes('Unauthorized')) router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkillOffered = () => {
    if (newSkillOffered.trim() && !skillsOffered.includes(newSkillOffered.trim())) {
      setSkillsOffered([...skillsOffered, newSkillOffered.trim()]);
      setNewSkillOffered('');
    }
  };
  const handleRemoveSkillOffered = (skill: string) => setSkillsOffered(skillsOffered.filter((s) => s !== skill));

  const handleAddSkillWanted = () => {
    if (newSkillWanted.trim() && !skillsWanted.includes(newSkillWanted.trim())) {
      setSkillsWanted([...skillsWanted, newSkillWanted.trim()]);
      setNewSkillWanted('');
    }
  };
  const handleRemoveSkillWanted = (skill: string) => setSkillsWanted(skillsWanted.filter((s) => s !== skill));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateProfile({ name, skillsOffered, skillsWanted, bio, headline, education, experience, githubUrl, linkedinUrl, avatar });
      toast.success('Profile Saved!');
      setSuccess('Profile updated successfully!');
      setTimeout(() => router.push('/home'), 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Compress logic: Alert if image exceeds MongoDB limits
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB for aggressive compression.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setAvatar(reader.result as string);
      toast.success('Image attached! Tap Save Profile to upload.', { duration: 4000 });
    };
    reader.onerror = () => {
      toast.error('Failed to encode image to base64');
    };
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      router.push('/login');
    }
  };

  const handlePostLike = (postId: string) => {
    setMyPosts((prev) => prev.map((p) =>
      p.id === postId ? { ...p, hasLiked: !p.hasLiked, likes: p.hasLiked ? p.likes - 1 : p.likes + 1 } : p
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin" />
        <p className="text-gray-400 text-sm font-medium">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-28">
      {/* Header with Avatar */}
      <div className="pt-14 pb-4 px-6 text-center animate-fade-in relative">
        <label htmlFor="avatar-upload" className="cursor-pointer relative inline-block group mb-4">
          <img
            src={avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Profile')}&background=E5E7EB&color=111827&size=128&bold=true`}
            alt="avatar"
            className="w-24 h-24 rounded-full ring-4 ring-white shadow-lg mx-auto object-cover transition-opacity group-hover:opacity-80"
          />
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </div>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </label>
        <h1 className="text-2xl font-bold text-gray-900">{user?.name || 'Profile'}</h1>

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

        {headline && <p className="text-gray-500 text-sm mt-3 font-medium">{headline}</p>}
        {!headline && <p className="text-gray-400 text-sm mt-3">Customize your professional info</p>}
      </div>

      {/* Gamification Engine: Swap Score & Streaks */}
      {!isOnboarding && (
        <SwapScoreCard swapScore={swapScore} streakCount={streakCount} />
      )}

      {/* Onboarding Banner */}
      {isOnboarding && (
        <div className="mx-6 mb-4 animate-slide-up">
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex items-center gap-3">
            <span className="text-xl">👋</span>
            <p className="text-sm text-amber-700 font-medium">Please complete your profile to continue. Add at least one skill you offer and one you want to learn.</p>
          </div>
        </div>
      )}

      {/* Tab Toggle */}
      {!isOnboarding && (
        <div className="flex bg-gray-100 rounded-full p-1 mx-6 mb-6">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${activeTab === 'details' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Details
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${activeTab === 'posts' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Posts
          </button>
        </div>
      )}

      {/* Alerts */}
      <div className="px-6">
        {error && <div className="bg-red-50 p-4 rounded-2xl border border-red-100 mb-4 animate-slide-up"><p className="text-sm text-red-600 text-center">{error}</p></div>}
        {success && <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 mb-4 animate-slide-up"><p className="text-sm text-emerald-600 text-center">{success}</p></div>}
      </div>

      {/* ═══════════ Details View ═══════════ */}
      {(activeTab === 'details' || isOnboarding) && (
        <form onSubmit={handleSubmit} className="px-6 animate-slide-up space-y-4">
          {/* Card 1: About You */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">About You</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name</label>
                <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 focus:outline-none transition-all duration-300" required />
              </div>
              <div>
                <label htmlFor="headline" className="block text-xs font-semibold text-gray-500 mb-1.5">Headline</label>
                <input id="headline" type="text" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g., Software Engineer | Data Enthusiast" className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
              </div>
              <div>
                <label htmlFor="bio" className="block text-xs font-semibold text-gray-500 mb-1.5">Bio</label>
                <textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell others about yourself..." rows={3} className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300 resize-none" />
              </div>
            </div>
          </div>

          {/* Card 2: Background */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Background</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="education" className="block text-xs font-semibold text-gray-500 mb-1.5">Education</label>
                <input id="education" type="text" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="e.g., B.Tech in Automation and Robotics" className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
              </div>
              <div>
                <label htmlFor="experience" className="block text-xs font-semibold text-gray-500 mb-1.5">Experience</label>
                <input id="experience" type="text" value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g., Interned at tech startups" className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
              </div>
            </div>
          </div>

          {/* Card 3: Skills */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Skills</h2>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Skills I Offer</label>
                <div className="flex gap-2 mb-3">
                  <input type="text" value={newSkillOffered} onChange={(e) => setNewSkillOffered(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkillOffered())} placeholder="e.g., JavaScript, Guitar" className="flex-1 rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
                  <button type="button" onClick={handleAddSkillOffered} className="px-5 py-3 bg-gray-900 text-white rounded-2xl text-sm font-medium hover:bg-gray-800 active:scale-[0.97] transition-all duration-200">+</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skillsOffered.map((skill, index) => (
                    <span key={index} className="bg-emerald-50 text-emerald-700 rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5">
                      {skill}
                      <button type="button" onClick={() => handleRemoveSkillOffered(skill)} className="text-emerald-400 hover:text-emerald-700 transition-colors text-sm leading-none">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Skills I Want to Learn</label>
                <div className="flex gap-2 mb-3">
                  <input type="text" value={newSkillWanted} onChange={(e) => setNewSkillWanted(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkillWanted())} placeholder="e.g., Python, Piano" className="flex-1 rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
                  <button type="button" onClick={handleAddSkillWanted} className="px-5 py-3 bg-gray-900 text-white rounded-2xl text-sm font-medium hover:bg-gray-800 active:scale-[0.97] transition-all duration-200">+</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skillsWanted.map((skill, index) => (
                    <span key={index} className="bg-blue-50 text-blue-700 rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5">
                      {skill}
                      <button type="button" onClick={() => handleRemoveSkillWanted(skill)} className="text-blue-400 hover:text-blue-700 transition-colors text-sm leading-none">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Links */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Links</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="githubUrl" className="block text-xs font-semibold text-gray-500 mb-1.5">GitHub URL</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" /></svg>
                  </span>
                  <input id="githubUrl" type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/username" className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 pl-10 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
                </div>
              </div>
              <div>
                <label htmlFor="linkedinUrl" className="block text-xs font-semibold text-gray-500 mb-1.5">LinkedIn URL</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
                  </span>
                  <input id="linkedinUrl" type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} placeholder="https://linkedin.com/in/username" className="w-full rounded-2xl bg-gray-50 border border-transparent focus:border-gray-900 focus:bg-white p-4 pl-10 text-sm text-gray-900 placeholder-gray-300 focus:outline-none transition-all duration-300" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 5: Testimonials Carousel */}
          {reviews.length > 0 && !isOnboarding && (
            <div className="mb-4 animate-slide-up bg-white rounded-3xl p-6 shadow-sm border border-gray-50">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Reviews & Endorsements</h2>
              <div className="flex overflow-x-auto gap-4 pb-2 snap-x hide-scrollbar">
                {reviews.map((rev) => (
                  <div key={rev.id} className="min-w-[240px] max-w-[260px] bg-gray-50/50 rounded-[20px] p-4 border border-gray-100 snap-center flex-shrink-0 flex flex-col justify-between">
                    <div>
                      <div className="flex gap-0.5 text-yellow-400 mb-2">
                        {[...Array(rev.rating)].map((_, i) => (
                          <svg key={i} className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <p className="text-[13px] text-gray-600 italic leading-relaxed">"{rev.text}"</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between">
                      <p className="text-[11px] font-bold text-gray-900">— {rev.reviewerName}</p>
                      <p className="text-[10px] text-gray-400 font-medium">{new Date(rev.time).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Button */}
          <button type="submit" disabled={saving} className="w-full bg-gray-900 text-white rounded-full py-4 font-bold hover:bg-gray-800 focus:outline-none disabled:opacity-50 active:scale-[0.98] transition-all duration-200 text-sm shadow-lg shadow-gray-900/20">
            {saving ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                Saving…
              </span>
            ) : 'Save Profile'}
          </button>

          {/* Logout Button */}
          <button type="button" onClick={handleLogout} className="w-full bg-red-50 text-red-600 rounded-full py-4 mt-4 font-bold text-center hover:bg-red-100 active:scale-[0.98] transition-all duration-200 text-sm">
            Log Out
          </button>
        </form>
      )}

      {/* ═══════════ Posts View ═══════════ */}
      {activeTab === 'posts' && !isOnboarding && (
        <div className="space-y-5 animate-slide-up">
          {myPosts.length > 0 ? (
            myPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-[28px] p-5 mx-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-50">
                {/* Post Header */}
                <div className="flex items-center gap-3 mb-3">
                  {user && <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=80&bold=true&font-size=0.4`} alt="avatar" className="w-10 h-10 rounded-full" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{user?.name}</p>
                    <p className="text-[11px] text-gray-400 font-medium">{post.time}</p>
                  </div>
                </div>

                {post.text && <p className="text-sm text-gray-700 leading-relaxed">{post.text}</p>}
                {post.image && <img src={post.image} alt="Post" className="w-full h-48 object-cover rounded-[20px] mt-3" />}

                {/* Action Bar */}
                <div className="flex gap-6 mt-4 border-t border-gray-50 pt-3">
                  <button onClick={() => handlePostLike(post.id)} className={`flex items-center gap-1.5 transition-colors active:scale-[0.92] ${post.hasLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
                    <svg className="w-[18px] h-[18px]" fill={post.hasLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                    <span className="text-xs font-semibold">{post.likes}</span>
                  </button>
                  <button className="flex items-center gap-1.5 text-gray-400 hover:text-blue-500 transition-colors">
                    <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                    <span className="text-xs font-semibold">{post.comments}</span>
                  </button>
                  <button className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors ml-auto">
                    <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    <span className="text-xs font-semibold">Share</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 mx-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><span className="text-2xl">✍️</span></div>
              <p className="text-gray-900 font-bold mb-1">No posts yet</p>
              <p className="text-gray-500 text-sm font-medium">Share your first thought on the Home feed!</p>
            </div>
          )}
        </div>
      )}

      {isProfileComplete && !isOnboarding && <BottomNav />}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="animate-pulse bg-gray-200 h-10 w-full rounded-xl"></div>}>
      <ProfileContent />
    </Suspense>
  );
}
