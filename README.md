# 🎵 VibeCloud — Music Mood Tracker

<div align="center">

![VibeCloud Banner](https://media.istockphoto.com/id/1488722387/vector/circle-sound-wave-visualization-bar-dotted-music-player-equalizer-radial-audio-signal-or.jpg?s=612x612&w=0&k=20&c=Nn8dBcxtzwj-C3qfd7cRK1kUnCJcq4bmo1T5zjuo8bY=)

**Your mood. Your language. Your music.**

[![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactjs.org/)
[![Firebase](https://img.shields.io/badge/Firebase-10.x-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Spotify API](https://img.shields.io/badge/Spotify-API-1DB954?style=for-the-badge&logo=spotify&logoColor=white)](https://developer.spotify.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[🚀 Live Demo](#) • [📖 Features](#-features) • [🛠 Installation](#-installation) • [🎨 Screenshots](#-screenshots)

</div>

---

## 🌟 What is VibeCloud?

VibeCloud is a **real-time music mood tracker** that matches your emotions to the perfect songs — in your preferred language. Pick a mood, pick a language, and let Spotify serve you the best tracks automatically. No manual playlists. Just pure vibes.

> 🎭 Pick your mood → 🌐 Choose your language → 🎵 Get live Spotify songs → 📖 Track your history

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎭 **8 Mood Categories** | Happy, Sad, Energetic, Chill, Romantic, Angry, Focused, Party |
| 🌐 **3 Languages** | English, Hindi (Bollywood), Kannada (Sandalwood) |
| 🎵 **Live Spotify Integration** | Real-time song fetching via Spotify Web API |
| ▶️ **In-App Player** | 30-second Spotify embed preview — no redirects |
| 🔐 **Google Authentication** | Sign in with Google via Firebase Auth |
| 📖 **Vibe History** | Track all your past mood selections with Firestore |
| 📊 **Mood Stats** | Visual bar chart of your most frequent moods |
| 🗑️ **Delete Vibes** | Remove entries from your personal history |
| 📱 **Fully Responsive** | Works on mobile, tablet, and desktop |
| 🌙 **Glassmorphism UI** | Beautiful dark theme with blur effects |

---

## 🎨 Screenshots

<div align="center">

### 🏠 Home Page
![Home](https://media.istockphoto.com/id/2150999953/photo/cute-female-in-headphones-smiling-and-showing-rock-gesture-while-holding-smartphone-with.jpg?s=612x612&w=0&k=20&c=yVtmZsk_gwL9jyVkDp2n0ZGkjl56rsYfaPPfC87rG-c=)

### 🎭 Mood Selection Dashboard
![Dashboard](https://media.istockphoto.com/id/1329410603/photo/large-group-of-people-at-a-concert-party.jpg?s=612x612&w=0&k=20&c=l6wVs8ljbWD_6c6_Z9QG7vKwrEQvKnYxeyOjA-KmQkk=)

### 🎵 Songs & Embed Player
![Songs](https://media.istockphoto.com/id/1020227856/photo/empty-concert-stage-on-music-festival-instruments-silhouettes.jpg?s=612x612&w=0&k=20&c=p1Fd5SV27zTvumgkeXbFD0xQXDZdg9ooIKw0U1SfZxI=)

### 📖 Vibe History
![History](https://media.istockphoto.com/id/1191407748/photo/dj-mixing-outdoor-at-new-year-party-festival-with-crowd-of-people-in-background-nightlife.jpg?s=612x612&w=0&k=20&c=RkvVXT4TGEJ4QDSRYrwLJu_tOyT6ALVs97l1CnW7RF0=)

</div>

---

## 🗂 Project Structure

```
VibeCloud/
│
├── 📁 public/
│   ├── index.html
│   └── favicon.ico
│
├── 📁 src/
│   │
│   ├── 📁 components/
│   │   ├── Navbar.js          # Navigation with avatar fallback
│   │   ├── Navbar.css         # Glassmorphism nav styles
│   │   └── SongCard.css       # Song card layout styles
│   │
│   ├── 📁 context/
│   │   ├── AuthContext.js     # Google Auth state management
│   │   └── VibeContext.js     # Mood + Songs + History state
│   │
│   ├── 📁 pages/
│   │   ├── Home.js            # Landing / Login page
│   │   ├── Dashboard.js       # Mood picker + Song list + Embed player
│   │   ├── Dashboard.css      # Dashboard glassmorphism styles
│   │   ├── History.js         # Vibe history + Mood stats
│   │   └── History.css        # History page styles
│   │
│   ├── 📁 services/
│   │   └── spotify.js         # Spotify API token + search + fallback
│   │
│   ├── firebase.js            # Firebase config + initialization
│   ├── App.js                 # Custom vanilla JS router
│   ├── App.css                # Global styles
│   └── index.js               # React entry point
│
├── .gitignore
├── package.json
└── README.md
```

---

## 🔄 Application Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER OPENS APP                           │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   HOME PAGE (Login)                             │
│         Google Sign-In via Firebase Authentication              │
└─────────────────────────┬───────────────────────────────────────┘
                          │ ✅ Authenticated
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DASHBOARD                                  │
│                                                                 │
│  1️⃣  SELECT LANGUAGE      2️⃣  SELECT MOOD                      │
│     🇬🇧 English               😊 Happy                          │
│     🇮🇳 Hindi                 😢 Sad                            │
│     🏳️  Kannada               ⚡ Energetic ... etc              │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   SPOTIFY API PIPELINE                          │
│                                                                 │
│  Step 1: getSpotifyToken()  →  Client Credentials OAuth         │
│                                                                 │
│  Step 2: 3 Parallel Searches (random queries + random offset)   │
│          Query 1: "kannada romantic melody"   offset: 12        │
│          Query 2: "cheluvina chittara"        offset: 7         │
│          Query 3: "mungaru male songs"        offset: 3         │
│                                                                 │
│  Step 3: Merge results → Remove duplicates → Shuffle → 12 songs │
│                                                                 │
│  Step 4: If < 6 results → Retry without market restriction      │
│                                                                 │
│  Step 5: If still empty → Guaranteed fallback songs             │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                     SONG LIST DISPLAYED                         │
│                                                                 │
│   🎵 Song Card                                                  │
│   ┌──────────────────────────────────────────────┐             │
│   │ 🖼️ Album Art | Song Name + Artist | ▶️ Play  │             │
│   └──────────────────────────────────────────────┘             │
│                                                                 │
│   ▶️ Click Play → Spotify Embed Player (30s preview)           │
│   🔗 Click Link → Open full song in Spotify                    │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│               FIRESTORE — SAVE VIBE HISTORY                     │
│   { userId, moodId, moodLabel, language, createdAt }            │
└─────────────────────────┬───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   HISTORY PAGE                                  │
│   📊 Mood Stats Bar Chart   |   🕐 Recent Vibes Timeline        │
│   🗑️ Delete any vibe entry                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎵 Spotify API Flow

```
Client Credentials Grant
        │
        ▼
POST /api/token
        │
        ▼
Access Token (cached in sessionStorage for 55 mins)
        │
        ▼
GET /v1/search?q={mood+language}&market=IN&limit=10
  ├── Search 1 (random query + random offset)
  ├── Search 2 (random query + random offset)
  └── Search 3 (random query + random offset)
        │
        ▼
Merge + Deduplicate + Shuffle
        │
        ▼
12 Fresh Songs Every Time 🎵
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vanilla JS (no JSX hooks) |
| **Auth** | Firebase Authentication (Google) |
| **Database** | Firebase Firestore |
| **Music API** | Spotify Web API (Client Credentials) |
| **Styling** | Custom CSS, Glassmorphism, CSS Animations |
| **Routing** | Custom vanilla JS router (`window.__navigate`) |
| **Notifications** | react-hot-toast |

---

## 🚀 Installation

### Prerequisites
- Node.js >= 14
- npm >= 6
- Spotify Developer Account
- Firebase Project

### 1. Clone the repository
```bash
git clone https://github.com/Darshan-paapani06/VibeCloud.git
cd VibeCloud
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Firebase
Create `src/firebase.js`:
```javascript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### 4. Configure Spotify
In `src/services/spotify.js`, add your credentials:
```javascript
const SPOTIFY_CLIENT_ID     = 'your_client_id';
const SPOTIFY_CLIENT_SECRET = 'your_client_secret';
```

### 5. Run the app
```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🎭 Supported Moods

| Emoji | Mood | Search Strategy |
|---|---|---|
| 😊 | **Happy** | Upbeat, feel-good, cheerful songs |
| 😢 | **Sad** | Heartbreak, emotional, melancholy |
| ⚡ | **Energetic** | Workout, pump-up, high energy |
| 😌 | **Chill** | Lo-fi, acoustic, relaxing |
| 💖 | **Romantic** | Love songs, slow dance, ballads |
| 😤 | **Angry** | Hard rock, metal, intense |
| 🎯 | **Focused** | Instrumental, classical, study |
| 🎉 | **Party** | Dance, EDM, club hits |

---

## 🌐 Language Support

| Language | Genre Focus | Example Artists |
|---|---|---|
| 🇬🇧 **English** | Pop, Rock, EDM, Classical | Pharrell, Adele, Ed Sheeran, Queen |
| 🇮🇳 **Hindi** | Bollywood, Sufi, Item | Arijit Singh, AR Rahman, Atif Aslam |
| 🏳️ **Kannada** | Sandalwood, Folk, BGM | Vijay Prakash, Ravi Basrur, Rajkumar |

---

## 🔐 Environment Variables

> ⚠️ Never commit your API keys to GitHub!

Create a `.env` file in the root:
```env
REACT_APP_FIREBASE_API_KEY=your_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_domain
REACT_APP_FIREBASE_PROJECT_ID=your_id
REACT_APP_SPOTIFY_CLIENT_ID=your_id
REACT_APP_SPOTIFY_CLIENT_SECRET=your_secret
```

---

## 📦 Available Scripts

```bash
npm start        # Run development server
npm run build    # Build for production
npm test         # Run tests
```

---

## 🚀 Deployment

### Build for production
```bash
npm run build
```

### Deploy to Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/AmazingFeature`
3. Commit your changes: `git commit -m 'Add AmazingFeature'`
4. Push to the branch: `git push origin feature/AmazingFeature`
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**Darshan Paapani**

[![GitHub](https://img.shields.io/badge/GitHub-Darshan--paapani06-181717?style=for-the-badge&logo=github)](https://github.com/Darshan-paapani06)

---

## 🙏 Acknowledgements

- [Spotify Web API](https://developer.spotify.com/documentation/web-api/) — Music data and embed player
- [Firebase](https://firebase.google.com/) — Authentication and Firestore database
- [React](https://reactjs.org/) — Frontend framework
- [iStockPhoto](https://www.istockphoto.com/) — UI imagery

---

<div align="center">

Made with ❤️ and 🎵 by Darshan Paapani

⭐ **Star this repo if you like it!** ⭐

</div>
