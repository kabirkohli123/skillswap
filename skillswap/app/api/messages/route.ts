import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Message from '@/models/Message';
import SwapRequest from '@/models/SwapRequest';
import User from '@/models/User';
import { authenticate } from '@/lib/auth';
import mongoose from 'mongoose';
import { isRateLimited } from '@/lib/rateLimit';
import { sanitizeInput } from '@/lib/sanitize';
import { cleanContent } from '@/lib/filter';

export async function GET(request: NextRequest) {
    try {
        const auth = authenticate(request);
        if (!auth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const partnerId = searchParams.get('userId');

        // If no specific userId is passed, return the inbox list (contacts + latest msg)
        if (!partnerId) {
            // Find accepted swap requests where the user is either sender or receiver
            const acceptedSwaps = await SwapRequest.find({
                $or: [{ senderId: auth.userId }, { receiverId: auth.userId }],
                status: 'accepted',
            }).exec();

            // Extract unique contact IDs
            const contactIds = acceptedSwaps.map((swap) =>
                swap.senderId.toString() === auth.userId ? swap.receiverId : swap.senderId
            );

            // Fetch the contact users
            const contacts = await User.find({ _id: { $in: contactIds } })
                .select('name headline skillsOffered avatar')
                .exec();

            // For each contact, fetch the most recent message
            const inbox = await Promise.all(
                contacts.map(async (contact) => {
                    const lastMessage = await Message.findOne({
                        $or: [
                            { senderId: auth.userId, receiverId: contact._id },
                            { senderId: contact._id, receiverId: auth.userId },
                        ],
                    })
                        .sort({ createdAt: -1 })
                        .select('text read createdAt')
                        .exec();

                    return {
                        id: contact._id,
                        name: contact.name,
                        headline: contact.headline,
                        skillsOffered: contact.skillsOffered,
                        avatar: contact.avatar || '',
                        lastMessage: lastMessage
                            ? {
                                text: lastMessage.text,
                                time: lastMessage.createdAt,
                                read: lastMessage.read,
                            }
                            : null,
                    };
                })
            );

            // Sort inbox by most recent message, then contacts without messages
            inbox.sort((a, b) => {
                if (!a.lastMessage && !b.lastMessage) return 0;
                if (!a.lastMessage) return 1;
                if (!b.lastMessage) return -1;
                return b.lastMessage.time.getTime() - a.lastMessage.time.getTime();
            });

            return NextResponse.json({ inbox });
        }

        // If partnerId IS passed, fetch the specific conversation thread
        if (!mongoose.Types.ObjectId.isValid(partnerId)) {
            return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
        }

        const messages = await Message.find({
            $or: [
                { senderId: auth.userId, receiverId: partnerId },
                { senderId: partnerId, receiverId: auth.userId },
            ],
        })
            .sort({ createdAt: 1 })
            .exec();

        // Mark messages received from the partner as read
        await Message.updateMany(
            { senderId: partnerId, receiverId: auth.userId, read: false },
            { $set: { read: true } }
        );

        const formattedMessages = messages.map((msg) => ({
            id: msg._id,
            text: msg.text,
            fromMe: msg.senderId.toString() === auth.userId,
            time: msg.createdAt,
        }));

        return NextResponse.json({ messages: formattedMessages });
    } catch (error: any) {
        console.error('Get messages error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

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
        const sanitizedBody = sanitizeInput(rawBody);
        const text = cleanContent(sanitizedBody.text);
        const receiverId = sanitizedBody.receiverId;

        if (!receiverId || !text || !text.trim()) {
            return NextResponse.json({ error: 'Receiver ID and text are required' }, { status: 400 });
        }

        if (!mongoose.Types.ObjectId.isValid(receiverId)) {
            return NextResponse.json({ error: 'Invalid receiver ID' }, { status: 400 });
        }

        await dbConnect();

        // Verify they have an accepted swap request before allowing messages
        const swapRequest = await SwapRequest.findOne({
            $or: [
                { senderId: auth.userId, receiverId },
                { senderId: receiverId, receiverId: auth.userId },
            ],
            status: 'accepted',
        });

        if (!swapRequest) {
            return NextResponse.json({ error: 'Must have an accepted swap request to message' }, { status: 403 });
        }

        const message = await Message.create({
            senderId: auth.userId,
            receiverId,
            text: text.trim(),
            read: false,
        });

        return NextResponse.json({ message }, { status: 201 });
    } catch (error: any) {
        console.error('Create message error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
