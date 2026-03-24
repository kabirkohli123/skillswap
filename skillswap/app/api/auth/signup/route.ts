import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { hashPassword, generateToken } from '@/lib/auth';
import { isRateLimited } from '@/lib/rateLimit';
import { sanitizeInput } from '@/lib/sanitize';

export async function POST(request: NextRequest) {
    try {
        if (isRateLimited(request)) {
            return new NextResponse('Too Many Requests', { status: 429 });
        }

        const rawBody = await request.json();
        const { name, email, password } = sanitizeInput(rawBody);

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: 'Please provide name, email and password' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        await dbConnect();

        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return NextResponse.json(
                { error: 'Email already registered' },
                { status: 400 }
            );
        }

        const hashedPassword = await hashPassword(password);

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            skillsOffered: [],
            skillsWanted: [],
            bio: '',
            headline: '',
            education: '',
            experience: '',
            githubUrl: '',
            linkedinUrl: '',
        });

        const token = generateToken({
            userId: user._id.toString(),
            email: user.email,
        });

        return NextResponse.json({
            message: 'User created successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        }, { status: 201 });
    } catch (error: any) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
