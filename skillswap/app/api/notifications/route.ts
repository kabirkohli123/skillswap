import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Message from '@/models/Message';
import SwapRequest from '@/models/SwapRequest';
import { authenticate } from '@/lib/auth';

export async function GET(request: NextRequest) {
    try {
        const auth = authenticate(request);
        if (!auth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        // Count unread messages where currentUser is the receiver
        const unreadMessagesCount = await Message.countDocuments({
            receiverId: auth.userId,
            read: false,
        });

        // Count pending swap requests where currentUser is the receiver
        const pendingRequestsCount = await SwapRequest.countDocuments({
            receiverId: auth.userId,
            status: 'pending',
        });

        return NextResponse.json({
            unreadMessages: unreadMessagesCount,
            pendingRequests: pendingRequestsCount,
            totalCount: unreadMessagesCount + pendingRequestsCount,
        });
    } catch (error: any) {
        console.error('Get notifications error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
