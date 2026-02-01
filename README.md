<div align="center">

<pre>
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ██████╗██╗   ██╗████████╗███████╗                                          ║
║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
║  ██║     ██║   ██║   ██║   █████╗                                            ║
║  ██║     ██║   ██║   ██║   ██╔══╝                                            ║
║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
║                                                                               ║
║  Council-based Unified Thinking Engine                                        ║
║  "Swarm Intelligence for Better Decisions"                                    ║
║                                                                               ║
║  Created by: Mustafa Kemal Çıngıl                                            ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
</pre>

<strong>🚀 Multi-Agent AI Decision Support System</strong>

<br/><br/>

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](#)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](#)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](#)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](#)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](#)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

</div>

<br/>

<img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=22&duration=3000&pause=1000&color=FFB347&center=true&vCenter=true&width=800&lines=Swarm+Intelligence+for+Better+Decisions;Multi-Agent+Deliberation+%7C+4-Phase+Protocol;30+Council+Templates+%7C+Web+%7C+CLI+%7C+API" alt="Typing SVG" />

<br/>

---

## ✨ Features

C.U.T.E helps teams make better decisions by having multiple AI agents debate, critique, and synthesize a verdict—like a council. **Example: company SEO.** You might ask: *"Should we prioritize blog content or technical SEO fixes first?"* One agent argues for content (traffic, authority); another for technical (crawlability, Core Web Vitals); a third weighs short-term vs long-term ROI. The swarm then produces a grounded recommendation with confidence scores and action items—e.g. *"Fix technical basics first (2–4 weeks), then ramp content; here’s why and what to measure."* Same idea applies to keyword strategy, link-building vs paid acquisition, or choosing SEO tools. You get multi-perspective analysis instead of a single-model answer.

| Feature | Description |
|--------|-------------|
| 🐝 **4-Phase Swarm Protocol** | Pollination → Buzz → Grounding → Royal Jelly |
| 🏛️ **30 Council Templates** | Startup, Ethics, Investment, Legal, AI Strategy & more |
| 🤖 **Multi-Provider AI** | Google Gemini, Groq, OpenAI, OpenRouter (100+ models) |
| 📡 **Real-time Streaming** | Watch agents think and debate live |
| 🎨 **Modern UI** | Glassmorphism, 2D/3D visualizations, Framer Motion |
| 💻 **CLI & Web** | Full-featured terminal app + React web app |
| 🔌 **REST API** | Express + SSE, PostgreSQL, Redis |

---

## 📸 Preview

**Live 3D council — AI-to-AI communication**  
Watch agents deliberate in real time. The 3D view shows the swarm exchanging ideas across Pollination → Buzz → Grounding → Royal Jelly.

<p align="center">
  <img src="images/3d.gif" alt="3D council animation — AI agents communicating" width="720" />
</p>

| **Home** | **New council** | **Settings** |
|:--------:|:----------------:|:------------:|
| <img src="images/home.png" alt="C.U.T.E Home" width="280" /> | <img src="images/new-council.png" alt="New council" width="280" /> | <img src="images/Settings.png" alt="Settings" width="280" /> |

---

## 🚀 Quick Start

### One-Click (Recommended)

```bash
# Windows
start.bat

# PowerShell
.\start.ps1

# Cross-platform
python start.py
```

### Manual Setup

```bash
# 1. Clone & enter
git clone https://github.com/YOUR_GITHUB_USERNAME/cute.git
cd cute

# 2. Install deps
npm install
cd web && npm install && cd ..

# 3. Environment
cp .env.example .env
# Edit .env — add at least one API key (e.g. Google)

# 4. Run backend
npm run dev

# 5. Run frontend (new terminal)
cd web && npm run dev
```

### Docker

**Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine + Docker Compose). Ensure Docker is running before you start.

**Setup:**

```bash
# 1. Clone & enter
git clone https://github.com/YOUR_GITHUB_USERNAME/cute.git
cd cute

# 2. Environment
cp .env.example .env
# Edit .env — add at least one API key (Google, Groq, etc.)

# 3. Start stack
docker-compose up -d --build
```

- **Frontend:** http://localhost:3000 (serves the app; `/api` is proxied to the backend)
- **Backend (direct):** http://localhost:4000 · **API Docs:** http://localhost:4000/api/docs
- **Health:** http://localhost:4000/api/health

If port `4000` is already in use, set `API_PORT=4001` (or another free port) in `.env` and run `docker-compose up -d` again.

**Optional — dev tools (pgAdmin, Redis Commander):**

```bash
docker-compose --profile dev up -d
```

- pgAdmin: http://localhost:8080 (admin@cute.local / cute_admin_2024)
- Redis Commander: http://localhost:8081

**Useful commands:**

| Command | Description |
|--------|-------------|
| `docker-compose up -d` | Start all services |
| `docker-compose up -d --build` | Rebuild images and start |
| `docker-compose down` | Stop and remove containers |
| `docker-compose logs -f cute-api` | Follow API logs |

---

## 🔑 API Keys

You need **at least one** provider:

| Provider | Get Key | Free Tier |
|----------|---------|-----------|
| 🔍 **Google** | [AI Studio](https://aistudio.google.com/apikey) | ✅ Yes |
| ⚡ **Groq** | [Console](https://console.groq.com/keys) | ✅ Yes |
| 🧠 **OpenAI** | [Platform](https://platform.openai.com/api-keys) | ❌ No |
| 🌐 **OpenRouter** | [OpenRouter](https://openrouter.ai/keys) | ✅ Free models |

---

## 🏛️ Council Templates

### Base Councils

| Template | Description |
|----------|-------------|
| 🏛️ Standard | Balanced analysis, all core personas |
| ⚡ Quick | Fast decisions when time is critical |
| 🎨 Creative | Innovation & brainstorming |
| 🚀 Startup | Product launches, growth strategies |
| 💰 Investment | Financial decision-making |
| 💻 Tech Architecture | System design, stack choices |
| 👥 Hiring | Candidate evaluation |
| 🚨 Crisis Management | Emergency decisions |
| 📱 Product | Features & roadmap |
| 📣 Marketing | Campaign & brand strategy |
| ⚖️ Legal | Contracts & compliance |
| 🔬 Research | Scientific analysis |
| ♟️ Strategy | Long-term planning |
| 🤔 Ethics | Moral decision-making |
| 🎭 Debate | Structured opposing viewpoints |

### Specialized Councils

| Template | Description |
|----------|-------------|
| 📚 Education | Curriculum & learning strategies |
| 🏥 Healthcare | Treatment & patient care |
| 🎮 Gaming | Game development |
| 🌱 Sustainability | Environmental & ESG |
| 🤖 AI Strategy | AI implementation |
| ✍️ Content | Editorial & SEO |
| 🔒 Security | Cybersecurity |
| 🎯 UX Design | User experience |
| 💼 Sales | Pipeline & pricing |
| ⚙️ Operations | Process optimization |
| 🤝 Partnership | Joint ventures & alliances |
| 💡 Innovation | R&D & breakthroughs |
| 🧘 Personal Decision | Life choices & dilemmas |
| 🎉 Event Planning | Event organization |
| 📺 Media & Entertainment | Content production |

---

## 🔄 Swarm Protocol

```
┌─────────────────────────────────────────────────────────────────┐
│  🌸 PHASE A: POLLINATION                                        │
│  ├─ Each agent forms independent opinion                        │
│  └─ No cross-communication                                      │
│                          ↓                                       │
│  🐝 PHASE B: BUZZ                                               │
│  ├─ Agents critique each other                                  │
│  └─ Challenge assumptions                                       │
│                          ↓                                       │
│  🌍 PHASE C: GROUNDING                                          │
│  ├─ Refine positions based on critiques                         │
│  └─ Fact-check with real data                                   │
│                          ↓                                       │
│  👑 PHASE D: ROYAL JELLY                                        │
│  ├─ Moderator synthesizes all positions                         │
│  └─ Final verdict + confidence score                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
cute/
├── README.md                 # This file
├── LICENSE                   # MIT
├── .env.example              # Env template (copy → .env)
├── docker-compose.yml        # Docker setup
├── Dockerfile                # API image
├── images/                   # Screenshots & 3D council GIF (README preview)
│   ├── 3d.gif                # Live AI-to-AI communication (3D view)
│   ├── home.png
│   ├── new-council.png
│   └── Settings.png
│
├── web/                      # React frontend (Vite, Tailwind, 3D)
│   ├── src/
│   └── package.json
│
├── frontend/                 # Alternate frontend build
│   └── ...
│
├── cli/                      # Python CLI (Rich, Click)
│   ├── cute_cli.py
│   └── requirements.txt
│
├── src/                      # Backend API (Node + TypeScript)
│   ├── api/                  # Express routes
│   ├── engine/               # Swarm engine
│   ├── adapters/             # AI providers (Google, Groq, OpenAI, OpenRouter)
│   ├── sessions/
│   ├── templates/
│   └── db/
│
├── start.py                  # Cross-platform launcher
├── start.bat / start.ps1     # Windows launchers
└── package.json              # Backend deps & scripts
```

---

## 🛠️ Tech Stack

| Layer | Stack |
|-------|--------|
| **Backend** | Node.js, TypeScript, Express, PostgreSQL, Redis, SSE |
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Three.js |
| **CLI** | Python 3.10+, Rich, Click |
| **AI** | Google GenAI, Groq, OpenAI, OpenRouter |

---

## 📚 Documentation

| Resource | Description |
|----------|-------------|
| [Web App README](./web/README.md) | Frontend setup & features |
| [CLI README](./cli/README.md) | Terminal interface |
| [API Docs](http://localhost:4000/api/docs) | Interactive API (when backend runs) |

---

## 👨‍💻 Author

**Mustafa Kemal Çıngıl**

---

## 📄 License

MIT License — see [LICENSE](LICENSE). Use freely.

---

<div align="center">

<img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=16&duration=4000&pause=1000&color=FFB347&center=true&vCenter=true&width=550&lines=C.U.T.E+%7C+Swarm+Intelligence+%7C+Better+Decisions;Let+the+swarm+guide+you+%E2%9D%A4%EF%B8%8F" alt="Footer Typing SVG" />

<br/><br/>

**🐝 Let the swarm guide your decisions! 🐝**

</div>
