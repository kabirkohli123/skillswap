import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Post from '@/models/Post';
import User from '@/models/User';
import { authenticate } from '@/lib/auth';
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

        // Fetch posts, populate user details and comments user details
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate('userId', 'name avatar')
            .populate('comments.userId', 'name avatar')
            .exec();

        // Format for frontend
        const formattedPosts = posts.map((post) => ({
            id: post._id,
            userId: post.userId._id,
            userName: (post.userId as any).name,
            userAvatar: (post.userId as any).avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent((post.userId as any).name)}&background=E5E7EB&color=111827&size=80&bold=true`,
            text: post.text,
            tag: '', // Future feature
            time: post.createdAt, // We'll let the frontend format timeAgo
            likesCount: post.likes.length,
            hasLiked: post.likes.includes(auth.userId as any),
            comments: post.comments.map((c: any) => ({
                id: c._id,
                userName: c.userId.name,
                userAvatar: c.userId.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.userId.name)}&background=E5E7EB&color=111827&size=80&bold=true`,
                text: c.text,
            })),
        }));

        return NextResponse.json({ posts: formattedPosts });
    } catch (error: any) {
        console.error('Get posts error:', error);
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

        if (!text || !text.trim()) {
            return NextResponse.json({ error: 'Post text is required' }, { status: 400 });
        }

        await dbConnect();

        const post = await Post.create({
            userId: auth.userId,
            text: text.trim(),
            likes: [],
            comments: [],
        });

        // Award SwapScore points (+10)
        await User.findByIdAndUpdate(auth.userId, { $inc: { swapScore: 10 } });

        return NextResponse.json({ post }, { status: 201 });
    } catch (error: any) {
        console.error('Create post error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
