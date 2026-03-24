import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { authenticate } from '@/lib/auth';
import { sanitizeInput } from '@/lib/sanitize';
import { cleanContent } from '@/lib/filter';

export async function GET(request: NextRequest) {
  try {
    const auth = authenticate(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const user = await User.findById(auth.userId).select('-password');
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
        dailySwaps: user.dailySwaps || 0,
        lastSwapDate: user.lastSwapDate || new Date(0),
      },
    });
  } catch (error: any) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = authenticate(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await request.json();
    const sanitizedBody = sanitizeInput(rawBody);
    const { name, skillsOffered, skillsWanted, bio, headline, education, experience, githubUrl, linkedinUrl, avatar } = sanitizedBody;

    await dbConnect();

    const updateData: any = {};
    if (name) updateData.name = cleanContent(name);
    if (skillsOffered !== undefined) updateData.skillsOffered = skillsOffered.map((s: string) => cleanContent(s));
    if (skillsWanted !== undefined) updateData.skillsWanted = skillsWanted.map((s: string) => cleanContent(s));
    if (bio !== undefined) updateData.bio = cleanContent(bio);
    if (headline !== undefined) updateData.headline = cleanContent(headline);
    if (education !== undefined) updateData.education = cleanContent(education);
    if (experience !== undefined) updateData.experience = cleanContent(experience);
    if (githubUrl !== undefined) updateData.githubUrl = githubUrl;
    if (linkedinUrl !== undefined) updateData.linkedinUrl = linkedinUrl;
    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      auth.userId,
      updateData,
      { new: true }
    ).select('-password');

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
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
