# MergeShip 🚀

AI-powered open source contribution platform that connects perfect contributors with projects through intelligent matching and gamified experiences.

## ✨ Features

### For Contributors
- **🎯 Smart Issue Matching** - AI analyzes your GitHub profile to find issues that perfectly match your skills
- **🎮 Gamified Experience** - XP points, achievements, leaderboards, and skill progression
- **👥 Community Groups** - Skill-based micro-communities for support and learning
- **📈 Progress Tracking** - Track your contributions, streaks, and skill development
- **🏆 Achievement System** - Unlock badges and rewards as you contribute

### For Maintainers 
- **🎛️ Command Center** - Centralized dashboard for managing all your repositories
- **🤖 AI-Powered Triage** - Automatic issue categorization, labeling, and assignment
- **👥 Team Management** - Workload balancing and team performance analytics
- **📊 Advanced Analytics** - Insights into project health and contributor success
- **⚡ Bulk Operations** - Manage multiple issues and PRs efficiently

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Supabase
- **Database**: PostgreSQL (Supabase)
- **Authentication**: Supabase Auth with GitHub OAuth
- **GitHub Integration**: GitHub App with webhooks
- **Deployment**: Vercel
- **Styling**: Tailwind CSS with custom components

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- GitHub account
- Supabase account
- Vercel account (for deployment)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/mergeship.git
cd mergeship
npm install
```

### 2. Environment Setup

Copy the environment variables:

```bash
cp .env.example .env.local
```

Fill in your environment variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# GitHub App Configuration
GITHUB_APP_ID=your_github_app_id
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nyour_private_key_here\n-----END RSA PRIVATE KEY-----"
GITHUB_WEBHOOK_SECRET=your_webhook_secret

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
```

### 3. Database Setup 

1. Create a new Supabase project
2. Run the database migration:

```bash
# Using Supabase CLI
supabase db reset

# Or manually run the SQL in supabase/migrations/001_initial_schema.sql
```

### 4. GitHub App Setup

1. Go to GitHub Settings > Developer settings > GitHub Apps
2. Create a new GitHub App with these settings:
   - **Homepage URL**: `https://your-domain.com`
   - **Webhook URL**: `https://your-domain.com/api/webhooks/github`
   - **Webhook Secret**: Generate a random secret
   - **Permissions**: See `lib/github.ts` for required permissions
   - **Events**: issues, pull_request, issue_comment, etc.

3. Generate a private key and add it to your environment variables
4. Install the app on your test repositories

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 📁 Project Structure

```
mergeship/
├── app/                          # Next.js 13+ app directory
│   ├── auth/                     # Authentication pages
│   ├── contributor/              # Contributor dashboard and features
│   ├── maintainer/               # Maintainer dashboard and features
│   ├── api/                      # API routes
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── landing/                  # Landing page components
│   ├── layout/                   # Layout components
│   ├── ui/                       # Reusable UI components
│   └── providers/                # Context providers
├── lib/                          # Utility libraries
│   ├── supabase.ts              # Supabase client
│   ├── github.ts                # GitHub API integration
│   ├── gamification.ts          # XP and achievement system
│   └── utils.ts                 # General utilities
├── types/                        # TypeScript type definitions
├── supabase/                     # Database migrations and config
└── public/                       # Static assets
```

## 🎮 How It Works

### For Contributors

1. **Connect GitHub** - Link your GitHub account for profile analysis
2. **Skill Assessment** - AI analyzes your repositories, languages, and experience
3. **Issue Discovery** - Get personalized recommendations based on your skills
4. **Community Support** - Join skill-based groups for help and collaboration
5. **Gamified Progress** - Earn XP, unlock achievements, and level up

### For Maintainers

1. **Install GitHub App** - Add MergeShip to your repositories
2. **Team Setup** - Invite team members and configure permissions
3. **AI Triage** - Issues are automatically categorized and assigned
4. **Contributor Matching** - Perfect contributors are matched to your issues
5. **Analytics Dashboard** - Track project health and team performance

## 🔧 Key Features Implementation

### AI-Powered Matching
- GitHub profile analysis using repository data, languages, and contribution patterns
- Skill level calculation based on account age, project complexity, and activity
- Issue difficulty assessment using labels, content analysis, and maintainer input

### Gamification System
- XP points for different types of contributions
- Achievement system with unlockable badges
- Streak tracking and bonus multipliers
- Leaderboards and community challenges

### Community Features
- Skill-based micro-communities (max 50 members each)
- Real-time chat and support system
- Mentor matching and buddy system
- Weekly challenges and group goals

### Smart Triage
- Automatic issue labeling based on content analysis
- Priority assignment using urgency indicators
- Team member assignment based on expertise and workload
- Bulk operations for efficient management

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

Make sure to set all environment variables in your deployment platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GITHUB_APP_ID`
- `GITHUB_PRIVATE_KEY`
- `GITHUB_WEBHOOK_SECRET`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`

## 📊 Database Schema

The application uses PostgreSQL with the following main tables:

- **users** - User profiles and gamification data
- **organizations** - GitHub organizations using MergeShip
- **repositories** - Repository information and settings
- **issues** - Issue data with AI analysis
- **pull_requests** - PR tracking and metrics
- **community_groups** - Skill-based community groups
- **achievements** - User achievements and badges
- **xp_transactions** - XP earning history

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- GitHub for providing the excellent API and platform
- Supabase for the amazing backend-as-a-service
- The open source community for inspiration and feedback
- All contributors who help make MergeShip better

## 📞 Support

- 📧 Email: support@mergeship.dev
- 💬 Discord: [Join our community](https://discord.gg/mergeship)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/mergeship/issues)
- 📖 Docs: [Documentation](https://docs.mergeship.dev)

---

Made with ❤️ for the open source community
