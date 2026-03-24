import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import SwapRequest from '@/models/SwapRequest';
import { authenticate } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const auth = authenticate(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const sentRequests = await SwapRequest.find({
      senderId: auth.userId,
    })
      .populate('receiverId', 'name email skillsOffered skillsWanted')
      .sort({ createdAt: -1 });

    const receivedRequests = await SwapRequest.find({
      receiverId: auth.userId,
    })
      .populate('senderId', 'name email skillsOffered skillsWanted')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      sent: sentRequests.map((req) => ({
        id: req._id,
        receiver: req.receiverId,
        status: req.status,
        createdAt: req.createdAt,
      })),
      received: receivedRequests.map((req) => ({
        id: req._id,
        sender: req.senderId,
        status: req.status,
        createdAt: req.createdAt,
      })),
    });
  } catch (error: any) {
    console.error('List swap requests error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
