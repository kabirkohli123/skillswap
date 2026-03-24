# Deployment Guide for SkillSwap

## Quick Deploy to Vercel (Recommended)

### Prerequisites
- GitHub account
- Vercel account (free tier available)
- MongoDB Atlas account (free tier available)

### Steps

1. **Set up MongoDB Atlas**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a free cluster
   - Click "Connect" and choose "Connect your application"
   - Copy your connection string (looks like `mongodb+srv://username:password@cluster.mongodb.net/`)
   - Add `/skillswap?retryWrites=true&w=majority` to the end

2. **Push to GitHub**
   ```bash
   cd skillswap
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/skillswap.git
   git push -u origin main
   ```

3. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Configure environment variables:
     - `MONGODB_URI`: Your MongoDB Atlas connection string
     - `JWT_SECRET`: A random secure string (generate with `openssl rand -base64 32`)
   - Click "Deploy"

4. **Done!**
   Your app will be live at `https://your-project-name.vercel.app`

## Alternative: Deploy to Railway

1. **Set up MongoDB Atlas** (same as above)

2. **Deploy to Railway**
   - Go to [railway.app](https://railway.app)
   - Create new project from GitHub repo
   - Add environment variables:
     - `MONGODB_URI`
     - `JWT_SECRET`
   - Deploy

## Alternative: Deploy to Heroku

1. **Install Heroku CLI**
   ```bash
   brew install heroku/brew/heroku  # macOS
   ```

2. **Deploy**
   ```bash
   heroku login
   heroku create skillswap-app
   heroku config:set MONGODB_URI="your-mongodb-uri"
   heroku config:set JWT_SECRET="your-secret-key"
   git push heroku main
   ```

## Alternative: VPS/Self-Hosted

### Requirements
- Ubuntu/Debian server
- Node.js 18+
- MongoDB or MongoDB Atlas
- Nginx (optional, for reverse proxy)
- PM2 (process manager)

### Setup

1. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Install MongoDB (optional, if hosting DB)**
   ```bash
   sudo apt-get install -y mongodb
   sudo systemctl start mongodb
   sudo systemctl enable mongodb
   ```

3. **Clone and setup**
   ```bash
   git clone https://github.com/YOUR_USERNAME/skillswap.git
   cd skillswap
   npm install
   npm run build
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env.local
   nano .env.local  # Edit with your values
   ```

5. **Install PM2**
   ```bash
   sudo npm install -g pm2
   ```

6. **Start the app**
   ```bash
   pm2 start npm --name "skillswap" -- start
   pm2 save
   pm2 startup
   ```

7. **Setup Nginx (optional)**
   ```bash
   sudo apt-get install -y nginx
   sudo nano /etc/nginx/sites-available/skillswap
   ```

   Add this configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   Enable and restart:
   ```bash
   sudo ln -s /etc/nginx/sites-available/skillswap /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

8. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## Environment Variables

Required for all deployments:

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens (use strong random string)

## Security Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Use MongoDB Atlas or secure MongoDB instance
- [ ] Enable HTTPS/SSL
- [ ] Set up proper CORS if needed
- [ ] Configure rate limiting (optional)
- [ ] Set up monitoring and logging
- [ ] Regular backups of database
- [ ] Keep dependencies updated

## Monitoring

### Vercel
- Built-in analytics and monitoring
- View logs in dashboard

### Self-hosted with PM2
```bash
pm2 logs skillswap
pm2 monit
pm2 status
```

## Troubleshooting

**Build fails on deployment:**
- Check Node.js version (18+ required)
- Verify all environment variables are set
- Check deployment logs

**Database connection errors:**
- Verify MONGODB_URI is correct
- Check network access in MongoDB Atlas
- Ensure database user has correct permissions

**App crashes after deployment:**
- Check logs: `pm2 logs skillswap` or Vercel dashboard
- Verify all dependencies are installed
- Check Node.js version compatibility

## Scaling

For high traffic:
- Use MongoDB replica sets
- Enable caching (Redis)
- Use CDN for static assets
- Horizontal scaling with load balancer
- Database indexing optimization
