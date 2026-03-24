import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import SwapRequest from '@/models/SwapRequest';
import User from '@/models/User';
import { authenticate } from '@/middleware/auth';
import { isRateLimited } from '@/lib/rateLimit';
import { sanitizeInput } from '@/lib/sanitize';

export async function POST(request: NextRequest) {
  try {
    if (isRateLimited(request)) {
      return new NextResponse('Too Many Requests', { status: 429 });
    }

    const auth = authenticate(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rawBody = await request.json();
    const { receiverId } = sanitizeInput(rawBody);

    if (!receiverId) {
      return NextResponse.json(
        { error: 'Receiver ID is required' },
        { status: 400 }
      );
    }

    if (receiverId === auth.userId) {
      return NextResponse.json(
        { error: 'Cannot send swap request to yourself' },
        { status: 400 }
      );
    }

    await dbConnect();

    const existingRequest = await SwapRequest.findOne({
      senderId: auth.userId,
      receiverId,
      status: 'pending',
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: 'Swap request already sent' },
        { status: 409 }
      );
    }

    const user = await User.findById(auth.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const now = new Date();
    const lastSwap = user.lastSwapDate ? new Date(user.lastSwapDate) : new Date(0);

    const isNewDay =
      now.getDate() !== lastSwap.getDate() ||
      now.getMonth() !== lastSwap.getMonth() ||
      now.getFullYear() !== lastSwap.getFullYear();

    if (isNewDay) {
      user.dailySwaps = 0;
    }

    if (user.dailySwaps >= 10) {
      return NextResponse.json({ error: 'Daily limit reached. Try again tomorrow.' }, { status: 403 });
    }

    user.dailySwaps += 1;
    user.lastSwapDate = now;
    await user.save();

    const swapRequest = await SwapRequest.create({
      senderId: auth.userId,
      receiverId,
      status: 'pending',
    });

    return NextResponse.json(
      {
        swapRequest: {
          id: swapRequest._id,
          senderId: swapRequest.senderId,
          receiverId: swapRequest.receiverId,
          status: swapRequest.status,
          createdAt: swapRequest.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Create swap request error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
