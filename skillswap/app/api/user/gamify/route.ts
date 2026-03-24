import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { authenticate } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const auth = authenticate(request);
        if (!auth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const user = await User.findById(auth.userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : new Date(0);
        lastActive.setHours(0, 0, 0, 0);

        const diffTime = today.getTime() - lastActive.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let newStreak = user.streakCount || 0;

        if (diffDays === 1) {
            newStreak += 1;
        } else if (diffDays > 1 || diffDays < 0) {
            newStreak = 1;
        } else if (diffDays === 0 && newStreak === 0) {
            newStreak = 1; // First set
        }

        user.streakCount = newStreak;
        user.lastActiveDate = new Date();
        await user.save();

        return NextResponse.json({
            swapScore: user.swapScore,
            streakCount: user.streakCount
        });
    } catch (error: any) {
        console.error('Gamify API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
