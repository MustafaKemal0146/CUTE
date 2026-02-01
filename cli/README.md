# 🐝 C.U.T.E CLI

```
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ██████╗██╗   ██╗████████╗███████╗     💻                                   ║
║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
║  ██║     ██║   ██║   ██║   █████╗       Command Line                         ║
║  ██║     ██║   ██║   ██║   ██╔══╝       Interface                            ║
║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
║                                                                               ║
║  "Swarm Intelligence from your Terminal"                                      ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
```

Beautiful terminal interface for C.U.T.E - Council-based Unified Thinking Engine.

---

## 📋 Requirements

- Python 3.10+
- C.U.T.E Backend running on `http://localhost:4000`

---

## 🚀 Installation

### Option 1: Quick Install

```bash
cd cli
pip install -r requirements.txt
```

### Option 2: Virtual Environment (Recommended)

```bash
cd cli

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

---

## 💻 Usage

### Start the CLI

```bash
# Make sure you're in the cli/ directory
cd cli

# Run the CLI
python cute_cli.py --help
```

### Available Commands

```bash
# Display the C.U.T.E banner
python cute_cli.py banner

# Check API server health
python cute_cli.py health

# List available council templates
python cute_cli.py templates

# Check API keys configuration
python cute_cli.py status

# Configure API keys interactively
python cute_cli.py config

# Start a new council session (interactive)
python cute_cli.py council

# List session history
python cute_cli.py sessions

# View a specific session
python cute_cli.py view <session_id>

# Delete a session
python cute_cli.py delete <session_id>

# Run a council with arguments
python cute_cli.py run --template standard_council --problem "Should we expand to Europe?"

# Start interactive menu mode
python cute_cli.py interactive
```

---

## 📖 Command Reference

### `banner`
Display the beautiful C.U.T.E ASCII art banner.

```bash
python cute_cli.py banner
```

### `health`
Check if the API server is running and view service status.

```bash
python cute_cli.py health
```

Output:
```
╭──────────────────────────────────────╮
│ 🐝 C.U.T.E Engine Status             │
├──────────────────────────────────────┤
│ Server      │ ✅ healthy             │
│ Version     │ 1.0.0                  │
│ Database    │ ✅ connected           │
│ Redis       │ ✅ connected           │
│ Sessions    │ 5 active               │
╰──────────────────────────────────────╯
```

### `templates`
List all 30 available council templates.

```bash
python cute_cli.py templates
```

### `status`
Check which API keys are configured.

```bash
python cute_cli.py status
```

Output:
```
╭──────────────────────────────────────╮
│ API Keys Configuration               │
├──────────────────────────────────────┤
│ 🔍 Google     │ ✅ Active            │
│ ⚡ Groq       │ ✅ Active            │
│ 🧠 OpenAI    │ ❌ Not Set           │
│ 🌐 OpenRouter │ ❌ Not Set           │
╰──────────────────────────────────────╯
```

### `config`
Interactively configure API keys.

```bash
python cute_cli.py config
```

### `council`
Start an interactive council session.

```bash
python cute_cli.py council
```

This will:
1. Show available templates
2. Let you select a template
3. Ask for your problem/question
4. Start the council session
5. Stream agent responses in real-time
6. Display the final verdict

### `sessions`
View session history.

```bash
python cute_cli.py sessions
```

### `run`
Run a council session with command-line arguments.

```bash
python cute_cli.py run \
  --template startup_council \
  --problem "Should we pivot from B2C to B2B?"
```

Options:
- `--template, -t`: Template ID (e.g., `standard_council`)
- `--problem, -p`: Problem statement

### `view`
View a specific session's verdict.

```bash
python cute_cli.py view abc123
```

### `delete`
Delete a session.

```bash
python cute_cli.py delete abc123
```

### `interactive`
Start interactive menu mode for easy navigation.

```bash
python cute_cli.py interactive
```

This opens a menu-driven interface where you can:
- Start new council sessions
- View session history
- List templates
- Check API status
- Configure API keys
- Run health checks

---

## 🎨 Features

- **Rich Terminal UI**: Beautiful tables, panels, and progress indicators
- **Real-time Streaming**: Watch agents think and respond live
- **Interactive Menus**: Easy navigation with arrow keys
- **Color-coded Output**: Different colors for different agents and phases
- **Spinner Animations**: Visual feedback during API calls

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `cli/` directory:

```env
# API Server URL (default: http://localhost:4000/api)
CUTE_API_URL=http://localhost:4000/api
```

### Custom API URL

```bash
# Set custom API URL
export CUTE_API_URL=http://your-server:4000/api
python cute_cli.py health
```

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| `rich` | Beautiful terminal formatting |
| `click` | CLI framework |
| `questionary` | Interactive prompts |
| `yaspin` | Spinner animations |
| `httpx` | HTTP client with SSE support |
| `pyfiglet` | ASCII art text |
| `tabulate` | Table formatting |
| `python-dotenv` | Environment variables |

---

## 🐛 Troubleshooting

### "Cannot connect to API server"

Make sure the backend is running:
```bash
# From project root
npm run dev
```

### "No API keys configured"

Configure at least one API key:
```bash
python cute_cli.py config
```

### Module not found errors

Install dependencies:
```bash
pip install -r requirements.txt
```

---

## 👨‍💻 Author

**Mustafa Kemal Çıngıl**

---

## 📄 License

MIT License
