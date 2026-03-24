'use client';

interface SwapScoreCardProps {
    swapScore: number;
    streakCount: number;
}

export default function SwapScoreCard({ swapScore, streakCount }: SwapScoreCardProps) {
    // Determine Tier based on score
    let tier = 'Novice Swapper';
    let nextTierLimit = 100;
    let prevTierLimit = 0;

    if (swapScore >= 500) {
        tier = 'Pro Master';
        nextTierLimit = 1000; // Arbitrary next cap for progress bar
        prevTierLimit = 500;
    } else if (swapScore >= 100) {
        tier = 'Active Mentor';
        nextTierLimit = 500;
        prevTierLimit = 100;
    }

    // Calculate progress percentage
    const progress = Math.min(
        100,
        Math.max(0, ((swapScore - prevTierLimit) / (nextTierLimit - prevTierLimit)) * 100)
    );

    return (
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-[32px] p-6 shadow-lg mb-6 mx-6 mt-6 relative overflow-hidden">
            {/* Background Accent Lines */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white/10 blur-2xl"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-black/10 blur-xl"></div>

            <div className="relative z-10">
                {/* Top Row: Tier & Streak */}
                <div className="flex justify-between items-center">
                    <span className="bg-white/20 text-white px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-sm border border-white/10 shadow-sm">
                        {tier}
                    </span>
                    <span className="bg-black/20 text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm border border-black/5">
                        <span className="text-sm">🔥</span> {streakCount} Day{streakCount !== 1 ? 's' : ''} Streak
                    </span>
                </div>

                {/* Middle Row: Total Score */}
                <div className="mt-8 text-center drop-shadow-md">
                    <div className="text-5xl font-extrabold tracking-tight">{swapScore}</div>
                    <div className="text-white/80 text-sm font-medium mt-1 uppercase tracking-widest pl-1">Total Swap Points</div>
                </div>

                {/* Bottom Row: Progress Bar */}
                <div className="mt-8">
                    <div className="flex justify-between text-[10px] font-bold text-white/70 uppercase tracking-widest mb-2 px-1">
                        <span>Lvl Progress</span>
                        <span>{swapScore} / {nextTierLimit}</span>
                    </div>
                    <div className="w-full bg-black/20 rounded-full h-2 shadow-inner overflow-hidden relative">
                        <div
                            className="bg-white rounded-full h-full transition-all duration-1000 ease-out relative"
                            style={{ width: `${progress}%` }}
                        >
                            {/* Subtle shine on the progress bar */}
                            <div className="absolute top-0 right-0 bottom-0 w-10 bg-gradient-to-r from-transparent to-white/50 blur-[2px]"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
