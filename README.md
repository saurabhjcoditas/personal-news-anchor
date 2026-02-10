# 🎙️ Personal News Anchor

An AI-powered newsroom that automatically creates personalized audio news briefings. Select your interests, and the system generates professional broadcast scripts with high-quality audio narration.

## ✨ Features

- **Personalized News Selection** - AI picks stories based on your interests
- **Professional Script Writing** - 3-agent pipeline creates broadcast-quality content
- **Semantic Search** - Find articles by meaning, not just keywords
- **Fact Checking** - Automated verification of claims
- **Audio Generation** - High-quality TTS with multiple voice options
- **Beautiful UI** - Modern React dashboard with audio player

## 🏗️ Architecture

```
User → React Frontend → Express Backend → AI Services → OpenAI API
                                    ↓
                            SQLite Database
                                    ↓
                            Audio Files (MP3)
```

## 🛠️ Tech Stack

- **Frontend:** React (Create React App)
- **Backend:** Node.js + Express
- **Database:** SQLite (dev) / PostgreSQL (production)
- **AI:** Vercel AI SDK + OpenAI (GPT-4, embeddings, TTS)
- **ORM:** Sequelize

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd personal-news-anchor
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env and add your OPENAI_API_KEY
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend**
   ```bash
   cd backend
   npm run dev
   ```
   Backend runs on `http://localhost:3001`

2. **Start the Frontend**
   ```bash
   cd frontend
   npm start
   ```
   Frontend runs on `http://localhost:3000`

3. **Initialize Database** (First time only)
   ```bash
   cd backend
   npm run db:sync
   npm run seed
   ```

## 📖 Documentation

- [Executive Summary](./EXECUTIVE_SUMMARY.md) - High-level overview and business value
- [Development Guide](./DEVELOPMENT_GUIDE.md) - Complete technical documentation
- [Workflow](./WORKFLOW.md) - Detailed application workflows

## 🎯 How It Works

1. **User Onboards:** Selects name, email, and interests
2. **System Ingests Articles:** Stores articles with AI embeddings
3. **User Requests Broadcast:** Clicks "Generate My Broadcast"
4. **AI Pipeline Runs:**
   - Curator selects top 5 stories
   - Fact-checker verifies claims
   - Journalist writes scripts
   - Editor assembles final broadcast
5. **Audio Generated:** TTS converts script to MP3
6. **User Listens:** Plays audio through web interface

**Total Time:** ~30-60 seconds from click to ready-to-play audio

## 📁 Project Structure

```
personal-news-anchor/
├── backend/
│   ├── src/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── agents/          # AI agents
│   │   └── index.js         # Entry point
│   ├── audio/               # Generated audio files (gitignored)
│   ├── data/                # Database files (gitignored)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API services
│   │   └── App.jsx          # Main app
│   └── package.json
├── .gitignore
├── README.md
├── EXECUTIVE_SUMMARY.md
├── DEVELOPMENT_GUIDE.md
└── WORKFLOW.md
```

## 🔐 Environment Variables

### Backend (.env)
```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3001
NODE_ENV=development
```

## 🧪 Development

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run db:sync` - Sync database models
- `npm run seed` - Seed sample articles

### Frontend Scripts
- `npm start` - Start development server
- `npm run build` - Build for production

## 🚧 Future Enhancements

- Real news source integration (NewsAPI, RSS feeds)
- Multi-language support
- Voice cloning for custom voices
- Mobile app (React Native)
- Analytics and listening pattern tracking
- Real-time news updates

## 📝 License

This project is part of a development assignment.

## 👥 Contributing

This is a personal project. For questions or issues, please open an issue in the repository.

---

**Built with ❤️ using AI and modern web technologies**


