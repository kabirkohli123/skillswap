# SkillSwap

A minimal, production-ready MVP for a mobile-first skill exchange platform. Users can offer skills they have, request skills they want to learn, and connect with matching users to swap knowledge.

## Features

- **Authentication**: Email/password signup and login with JWT
- **User Profiles**: Add skills offered and skills wanted
- **Smart Matching**: Find users whose offered skills match what you want to learn
- **Swap Requests**: Send, receive, accept, or reject skill swap requests
- **Dashboard**: View all matches and manage requests in one place

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcryptjs

## Prerequisites

- Node.js 18+ installed
- MongoDB installed and running locally, or a MongoDB Atlas account

## Setup Instructions

### 1. Install MongoDB (if not already installed)

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Linux:**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**Windows:**
Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)

**Or use MongoDB Atlas (cloud):**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string

### 2. Clone and Install

```bash
# Navigate to the project directory
cd skillswap

# Install dependencies
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/skillswap
JWT_SECRET=your-super-secret-key-change-this-in-production
```

**For MongoDB Atlas**, use your connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/skillswap?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-key-change-this-in-production
```

### 4. Run the Application

```bash
# Development mode
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build for Production

```bash
# Build
npm run build

# Start production server
npm start
```

## Usage Guide

### 1. Sign Up
- Go to `/signup`
- Enter your name, email, and password
- You'll be redirected to the profile page

### 2. Set Up Your Profile
- Add skills you can offer (e.g., "JavaScript", "Guitar", "Photography")
- Add skills you want to learn (e.g., "Python", "Piano", "Cooking")
- Click "Save Profile"

### 3. Find Matches
- Go to the Dashboard
- The "Matches" tab shows users who offer skills you want to learn
- Click "Request Swap" to send a request

### 4. Manage Requests
- **Sent Requests**: View requests you've sent and their status
- **Received Requests**: Accept or reject incoming swap requests

## Project Structure

```
skillswap/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   └── signup/route.ts
│   │   ├── user/
│   │   │   ├── profile/route.ts
│   │   │   └── matches/route.ts
│   │   └── swap-requests/
│   │       ├── create/route.ts
│   │       ├── list/route.ts
│   │       └── update/route.ts
│   ├── dashboard/page.tsx
│   ├── login/page.tsx
│   ├── profile/page.tsx
│   ├── signup/page.tsx
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
├── lib/
│   ├── db.ts
│   ├── auth.ts
│   └── api.ts
├── middleware/
│   └── auth.ts
├── models/
│   ├── User.ts
│   └── SwapRequest.ts
├── .env.local
├── .env.example
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login to existing account

### User Profile
- `GET /api/user/profile` - Get current user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/matches` - Get matching users

### Swap Requests
- `POST /api/swap-requests/create` - Send a swap request
- `GET /api/swap-requests/list` - List all sent and received requests
- `PUT /api/swap-requests/update` - Accept or reject a request

## Database Schema

### Users
```typescript
{
  _id: ObjectId,
  name: string,
  email: string,
  password: string (hashed),
  skillsOffered: string[],
  skillsWanted: string[],
  createdAt: Date,
  updatedAt: Date
}
```

### SwapRequests
```typescript
{
  _id: ObjectId,
  senderId: ObjectId (ref: User),
  receiverId: ObjectId (ref: User),
  status: 'pending' | 'accepted' | 'rejected',
  createdAt: Date,
  updatedAt: Date
}
```

## Security Notes

- Passwords are hashed using bcryptjs
- JWT tokens expire after 7 days
- All API routes except auth are protected with JWT middleware
- Environment variables should never be committed to version control

## Production Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms
- Set `MONGODB_URI` and `JWT_SECRET` in environment variables
- Run `npm run build` and `npm start`

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running: `brew services list` (macOS) or `sudo systemctl status mongodb` (Linux)
- Check if port 27017 is available
- Verify `MONGODB_URI` in `.env.local`

**JWT Error:**
- Make sure `JWT_SECRET` is set in `.env.local`
- Clear localStorage and log in again

**Build Errors:**
- Delete `node_modules` and `.next` folders
- Run `npm install` again
- Run `npm run build`

## Future Enhancements (Not in MVP)

- Real-time chat system
- Email notifications
- User reviews and ratings
- Skill verification
- Video call integration
- Mobile apps (iOS/Android)

## License

MIT
