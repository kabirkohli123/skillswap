import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Review from '@/models/Review';
import { authenticate } from '@/lib/auth';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return NextResponse.json({ error: 'Valid userId query param is required' }, { status: 400 });
        }

        const reviews = await Review.find({ revieweeId: userId })
            .sort({ createdAt: -1 })
            .populate('reviewerId', 'name')
            .exec();

        // Calculate aggregations
        const totalReviews = reviews.length;
        let averageRating = 0;
        if (totalReviews > 0) {
            const sum = reviews.reduce((acc, curr) => acc + curr.rating, 0);
            averageRating = sum / totalReviews;
        }

        const formattedReviews = reviews.map((r: any) => ({
            id: r._id,
            rating: r.rating,
            text: r.text,
            time: r.createdAt,
            reviewerName: r.reviewerId.name,
        }));

        return NextResponse.json({
            averageRating: parseFloat(averageRating.toFixed(1)), // rounding to 1 decimal place e.g 4.8
            totalReviews,
            reviews: formattedReviews,
        });
    } catch (error: any) {
        console.error('Get reviews error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = authenticate(request);
        if (!auth) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { revieweeId, rating, text } = await request.json();

        if (!mongoose.Types.ObjectId.isValid(revieweeId) || !rating || !text) {
            return NextResponse.json({ error: 'Missing or invalid fields' }, { status: 400 });
        }

        if (auth.userId === revieweeId) {
            return NextResponse.json({ error: 'You cannot review yourself' }, { status: 400 });
        }

        await dbConnect();

        // Check if review already exists
        const existing = await Review.findOne({ reviewerId: auth.userId, revieweeId });
        if (existing) {
            return NextResponse.json({ error: 'You have already reviewed this user' }, { status: 400 });
        }

        const review = await Review.create({
            reviewerId: auth.userId,
            revieweeId,
            rating,
            text: text.trim(),
        });

        return NextResponse.json({ review }, { status: 201 });
    } catch (error: any) {
        console.error('Create review error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
