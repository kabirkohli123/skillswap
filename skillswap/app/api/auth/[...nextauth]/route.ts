import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { generateToken } from "@/lib/auth";

const handler = NextAuth({
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_ID as string,
            clientSecret: process.env.GOOGLE_SECRET as string,
        }),
    ],
    secret: process.env.JWT_SECRET || 'secret',
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === 'google') {
                await dbConnect();
                try {
                    let dbUser = await User.findOne({ email: user.email });

                    if (!dbUser) {
                        dbUser = await User.create({
                            email: user.email as string,
                            name: user.name || 'User',
                            avatar: user.image || '',
                            provider: 'google',
                            password: Math.random().toString(36).slice(-15),
                        });
                    }
                    
                    (user as any).dbUserId = dbUser._id.toString();
                    return true;
                } catch (error) {
                    console.error("Error saving user during Google sign-in:", error);
                    return false;
                }
            }
            return true;
        },
        async jwt({ token, user, account }) {
            if (account && user) {
                token.customJwt = generateToken({
                    userId: (user as any).dbUserId,
                    email: user.email as string,
                });
            }
            return token;
        },
        async session({ session, token }) {
            (session as any).customJwt = token.customJwt;
            return session;
        },
    },
});

export { handler as GET, handler as POST };
