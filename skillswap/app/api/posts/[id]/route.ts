import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Post from '@/models/Post';
import User from '@/models/User';
import { authenticate } from '@/lib/auth';
import mongoose from 'mongoose';

export async function PUT(
    request: NextRequest,
    context: any
) {
    try {
        const auth = authenticate(request);
        if (!auth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await context.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
        }

        const body = await request.json();
        const { action, text } = body;

        await dbConnect();

        const post = await Post.findById(id);
        if (!post) {
            return NextResponse.json({ error: 'Post not found' }, { status: 404 });
        }

        if (action === 'like') {
            const likeIndex = post.likes.findIndex((userId) => userId.toString() === auth.userId);
            if (likeIndex > -1) {
                // Unlike
                post.likes.splice(likeIndex, 1);
            } else {
                // Like
                post.likes.push(new mongoose.Types.ObjectId(auth.userId));
                // Award points to the original author
                await User.findByIdAndUpdate(post.userId, { $inc: { swapScore: 5 } });
            }
        } else if (action === 'comment') {
            if (!text || !text.trim()) {
                return NextResponse.json({ error: 'Comment text is required' }, { status: 400 });
            }
            post.comments.push({
                userId: new mongoose.Types.ObjectId(auth.userId),
                text: text.trim(),
                createdAt: new Date(),
            });
        } else {
            return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }

        await post.save();

        return NextResponse.json({ success: true, post });
    } catch (error: any) {
        console.error('Update post error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
