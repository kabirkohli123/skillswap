import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { authenticate } from '@/lib/auth';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    const auth = authenticate(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const currentUser = await User.findById(auth.userId);
    if (!currentUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!currentUser.skillsWanted || currentUser.skillsWanted.length === 0) {
      return NextResponse.json({ matches: [] });
    }

    // Find all users the currentUser already has a swap request with (pending, accepted, rejected)
    const existingSwaps = await mongoose.model('SwapRequest').find({
      $or: [{ senderId: auth.userId }, { receiverId: auth.userId }],
    });

    const excludedUserIds = existingSwaps.map((swap) =>
      swap.senderId.toString() === auth.userId ? swap.receiverId.toString() : swap.senderId.toString()
    );

    // Also exclude the currentUser themself
    excludedUserIds.push(auth.userId);

    const matches = await User.find({
      _id: { $nin: excludedUserIds },
      skillsOffered: { $in: currentUser.skillsWanted },
    }).select('-password');

    const matchedUsers = await Promise.all(matches.map(async (user) => {
      // Calculate average rating for this user
      const reviews = await mongoose.model('Review').find({ revieweeId: user._id });
      let averageRating = 0;
      if (reviews.length > 0) {
        const sum = reviews.reduce((acc: number, curr: any) => acc + curr.rating, 0);
        averageRating = parseFloat((sum / reviews.length).toFixed(1));
      }

      return {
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
        averageRating,
        totalReviews: reviews.length,
      };
    }));

    return NextResponse.json({ matches: matchedUsers });
  } catch (error: any) {
    console.error('Get matches error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
