import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import mongoose from 'mongoose';

export async function GET(
    request: NextRequest,
    context: any
) {
    try {
        const { id } = await context.params;

        // Validate MongoDB ObjectId format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        await dbConnect();

        const user = await User.findById(id).select('-password');
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                skillsOffered: user.skillsOffered,
                skillsWanted: user.skillsWanted,
                bio: user.bio || '',
                headline: user.headline || '',
                education: user.education || '',
                experience: user.experience || '',
                githubUrl: user.githubUrl || '',
                linkedinUrl: user.linkedinUrl || '',
                avatar: user.avatar || '',
            },
        });
    } catch (error: any) {
        console.error('Get user by ID error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
