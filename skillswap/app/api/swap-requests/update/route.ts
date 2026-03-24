import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import SwapRequest from '@/models/SwapRequest';
import { authenticate } from '@/middleware/auth';

export async function PUT(request: NextRequest) {
  try {
    const auth = authenticate(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { requestId, status } = body;

    if (!requestId || !status) {
      return NextResponse.json(
        { error: 'Request ID and status are required' },
        { status: 400 }
      );
    }

    if (!['accepted', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Status must be either accepted or rejected' },
        { status: 400 }
      );
    }

    await dbConnect();

    const swapRequest = await SwapRequest.findOne({
      _id: requestId,
      receiverId: auth.userId,
      status: 'pending',
    });

    if (!swapRequest) {
      return NextResponse.json(
        { error: 'Swap request not found or already processed' },
        { status: 404 }
      );
    }

    swapRequest.status = status;
    await swapRequest.save();

    return NextResponse.json({
      swapRequest: {
        id: swapRequest._id,
        senderId: swapRequest.senderId,
        receiverId: swapRequest.receiverId,
        status: swapRequest.status,
        updatedAt: swapRequest.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Update swap request error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
