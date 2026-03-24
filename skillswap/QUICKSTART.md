# SkillSwap - Quick Start Guide

Get SkillSwap running locally in under 5 minutes!

## Option 1: Local MongoDB (Fastest)

### Step 1: Install MongoDB
**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Linux:**
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

**Windows:**
Download from [mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)

### Step 2: Setup and Run
```bash
cd skillswap
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Option 2: MongoDB Atlas (No Local Install)

### Step 1: Get MongoDB Connection String
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create FREE account
3. Create FREE cluster (takes 3-5 min)
4. Click "Connect" → "Connect your application"
5. Copy connection string

### Step 2: Setup and Run
```bash
cd skillswap
npm install
cp .env.example .env.local
```

Edit `.env.local`:
```env
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/skillswap?retryWrites=true&w=majority
JWT_SECRET=your-random-secret-key-123456789
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Using the App

### 1. Sign Up
- Click "Sign up"
- Enter name, email, password
- Click "Sign up"

### 2. Add Your Skills
- Add skills you can offer (e.g., "JavaScript", "Guitar")
- Add skills you want to learn (e.g., "Python", "Piano")
- Click "Save Profile"

### 3. Find Matches
- Go to Dashboard
- See users who offer what you want to learn
- Click "Request Swap" to connect

### 4. Manage Requests
- View sent requests in "Sent Requests" tab
- Accept/reject incoming requests in "Received Requests" tab

## Troubleshooting

**Can't connect to MongoDB?**
```bash
# Check if MongoDB is running
brew services list  # macOS
sudo systemctl status mongodb  # Linux
```

**Port 3000 already in use?**
```bash
# Use different port
PORT=3001 npm run dev
```

**Module not found errors?**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Test Users (After Setup)

Create 2 test accounts to see matching in action:

**User 1:**
- Email: alice@test.com
- Skills Offered: JavaScript, Guitar
- Skills Wanted: Python, Piano

**User 2:**
- Email: bob@test.com
- Skills Offered: Python, Piano
- Skills Wanted: JavaScript, Guitar

They will match perfectly!

## Production Build

```bash
npm run build
npm start
```

## Next Steps

- Read [README.md](README.md) for full documentation
- Read [DEPLOYMENT.md](DEPLOYMENT.md) for deployment guides
- Customize styling in `app/globals.css`
- Add more features!

## Support

Issues? Check:
1. MongoDB is running
2. `.env.local` has correct values
3. Dependencies installed: `npm install`
4. Node version 18+: `node --version`

Need help? Create an issue on GitHub!
