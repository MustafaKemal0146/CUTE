#!/usr/bin/env python3
"""
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ██████╗██╗   ██╗████████╗███████╗                                          ║
║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
║  ██║     ██║   ██║   ██║   █████╗                                            ║
║  ██║     ██║   ██║   ██║   ██╔══╝                                            ║
║  ╚██████╗╚██████╔╝   ██║   ███████╗                                          ║
║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝                                          ║
║                                                                               ║
║  Council-based Unified Thinking Engine - CLI Version                          ║
║  "Swarm Intelligence for Better Decisions"                                    ║
║                                                                               ║
║  Created by: Mustafa Kemal Çıngıl                                            ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
"""

import os
import sys
import json
import time
import click
import requests
import questionary
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.progress import Progress, SpinnerColumn, TextColumn
from rich.live import Live
from rich.markdown import Markdown
from rich.text import Text
from rich.layout import Layout
from rich.box import ROUNDED, DOUBLE
from dotenv import load_dotenv
import pyfiglet
from yaspin import yaspin
from yaspin.spinners import Spinners
from tabulate import tabulate
import httpx

# Load environment variables
load_dotenv()

# Initialize Rich console
console = Console()

# API Base URL
API_BASE = os.getenv("CUTE_API_URL", "http://localhost:4000/api")

# Colors
HONEY = "#f59e0b"
PURPLE = "#a855f7"
GREEN = "#22c55e"
RED = "#ef4444"
BLUE = "#3b82f6"

# ═══════════════════════════════════════════════════════════════════════════════
# ASCII Art & Branding
# ═══════════════════════════════════════════════════════════════════════════════

LOGO = """
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║   ██████╗██╗   ██╗████████╗███████╗     🐝                                   ║
║  ██╔════╝██║   ██║╚══██╔══╝██╔════╝                                          ║
║  ██║     ██║   ██║   ██║   █████╗       Council-based                        ║
║  ██║     ██║   ██║   ██║   ██╔══╝       Unified                              ║
║  ╚██████╗╚██████╔╝   ██║   ███████╗     Thinking                             ║
║   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝     Engine                               ║
║                                                                               ║
║  "Swarm Intelligence for Better Decisions"                                    ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
"""

MINI_LOGO = "🐝 C.U.T.E Engine"

# ═══════════════════════════════════════════════════════════════════════════════
# Templates
# ═══════════════════════════════════════════════════════════════════════════════

TEMPLATES = {
    "standard_council": {"name": "🏛️ Standard Council", "desc": "Balanced analysis with all core personas", "agents": 4},
    "quick_council": {"name": "⚡ Quick Council", "desc": "Fast decisions when time is critical", "agents": 3},
    "creative_council": {"name": "🎨 Creative Council", "desc": "Innovation and brainstorming", "agents": 3},
    "startup_council": {"name": "🚀 Startup Council", "desc": "Product launches and growth strategies", "agents": 4},
    "investment_council": {"name": "💰 Investment Council", "desc": "Financial decision-making", "agents": 4},
    "tech_council": {"name": "💻 Tech Architecture", "desc": "System design and stack choices", "agents": 4},
    "crisis_council": {"name": "🚨 Crisis Management", "desc": "Emergency decision-making", "agents": 4},
    "product_council": {"name": "📱 Product Council", "desc": "Features and roadmap decisions", "agents": 4},
    "strategy_council": {"name": "♟️ Strategy Council", "desc": "Long-term planning", "agents": 4},
    "ethics_council": {"name": "🤔 Ethics Council", "desc": "Moral decision-making", "agents": 4},
    "ai_council": {"name": "🤖 AI Strategy", "desc": "AI implementation decisions", "agents": 4},
    "security_council": {"name": "🔒 Security Council", "desc": "Cybersecurity decisions", "agents": 4},
}

# ═══════════════════════════════════════════════════════════════════════════════
# Utility Functions
# ═══════════════════════════════════════════════════════════════════════════════

def print_logo():
    """Print the C.U.T.E logo"""
    console.print(LOGO, style=f"bold {HONEY}")

def print_header(text: str, emoji: str = "🐝"):
    """Print a styled header"""
    console.print()
    console.print(Panel(f"{emoji} {text}", style=f"bold {HONEY}", box=ROUNDED))
    console.print()

def print_success(text: str):
    """Print success message"""
    console.print(f"✅ {text}", style=f"bold {GREEN}")

def print_error(text: str):
    """Print error message"""
    console.print(f"❌ {text}", style=f"bold {RED}")

def print_warning(text: str):
    """Print warning message"""
    console.print(f"⚠️ {text}", style=f"bold {HONEY}")

def print_info(text: str):
    """Print info message"""
    console.print(f"ℹ️ {text}", style=f"bold {BLUE}")

def api_request(method: str, endpoint: str, data: dict = None) -> dict:
    """Make API request"""
    url = f"{API_BASE}{endpoint}"
    try:
        if method == "GET":
            response = requests.get(url, timeout=30)
        elif method == "POST":
            response = requests.post(url, json=data, timeout=60)
        elif method == "DELETE":
            response = requests.delete(url, timeout=30)
        else:
            raise ValueError(f"Unknown method: {method}")
        
        return response.json()
    except requests.exceptions.ConnectionError:
        return {"success": False, "error": {"message": "Cannot connect to API server. Is it running?"}}
    except Exception as e:
        return {"success": False, "error": {"message": str(e)}}


# ═══════════════════════════════════════════════════════════════════════════════
# CLI Commands
# ═══════════════════════════════════════════════════════════════════════════════

@click.group()
@click.version_option(version="1.0.0", prog_name="C.U.T.E CLI")
def cli():
    """🐝 C.U.T.E - Council-based Unified Thinking Engine CLI"""
    pass


@cli.command()
def banner():
    """Display the C.U.T.E banner"""
    print_logo()


@cli.command()
def health():
    """Check API server health status"""
    print_header("Health Check", "❤️")
    
    with yaspin(Spinners.dots, text="Checking server health...") as spinner:
        result = api_request("GET", "/health")
        
        if result.get("success"):
            spinner.ok("✅")
            data = result["data"]
            
            # Create status table
            table = Table(title="🐝 C.U.T.E Engine Status", box=ROUNDED)
            table.add_column("Service", style="cyan")
            table.add_column("Status", style="green")
            
            table.add_row("Server", f"✅ {data.get('status', 'unknown')}")
            table.add_row("Version", data.get("version", "unknown"))
            
            services = data.get("services", {})
            for service, status in services.items():
                icon = "✅" if status in ["connected", "configured"] else "❌"
                table.add_row(service.capitalize(), f"{icon} {status}")
            
            table.add_row("Active Sessions", str(data.get("activeSessions", 0)))
            table.add_row("Total Sessions", str(data.get("totalSessions", 0)))
            
            console.print(table)
        else:
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Unknown error"))


@cli.command()
def templates():
    """List available council templates"""
    print_header("Council Templates", "📋")
    
    # Create table
    table = Table(title="Available Templates", box=ROUNDED)
    table.add_column("#", style="dim")
    table.add_column("Template", style="cyan bold")
    table.add_column("Description", style="white")
    table.add_column("Agents", style="green", justify="center")
    
    for i, (tid, info) in enumerate(TEMPLATES.items(), 1):
        table.add_row(str(i), info["name"], info["desc"], str(info["agents"]))
    
    console.print(table)
    console.print()
    print_info(f"Total: {len(TEMPLATES)} templates available")


@cli.command()
def status():
    """Check API keys configuration status"""
    print_header("API Keys Status", "🔑")
    
    with yaspin(Spinners.dots, text="Checking API keys...") as spinner:
        result = api_request("GET", "/settings/api-keys")
        
        if result.get("success"):
            spinner.ok("✅")
            data = result["data"]
            configured = data.get("configured", {})
            
            table = Table(title="API Keys Configuration", box=ROUNDED)
            table.add_column("Provider", style="cyan")
            table.add_column("Status", justify="center")
            table.add_column("Key", style="dim")
            
            providers = [
                ("Google", "google", "🔍"),
                ("Groq", "groq", "⚡"),
                ("OpenAI", "openai", "🧠"),
                ("OpenRouter", "openrouter", "🌐"),
            ]
            
            for name, key, icon in providers:
                is_configured = configured.get(key, False)
                status_icon = "✅ Active" if is_configured else "❌ Not Set"
                masked = data.get("keys", {}).get(key, "")
                table.add_row(f"{icon} {name}", status_icon, masked or "-")
            
            console.print(table)
            
            # Summary
            count = sum(1 for v in configured.values() if v)
            if count == 0:
                print_warning("No API keys configured. Run 'cute config' to add keys.")
            elif count < 4:
                print_info(f"{count}/4 providers configured. You can add more with 'cute config'.")
            else:
                print_success("All providers configured!")
        else:
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Unknown error"))


@cli.command()
def config():
    """Configure API keys interactively"""
    print_header("API Configuration", "⚙️")
    
    providers = [
        ("groq", "Groq", "⚡", "console.groq.com/keys"),
        ("google", "Google", "🔍", "aistudio.google.com/apikey"),
        ("openai", "OpenAI", "🧠", "platform.openai.com/api-keys"),
        ("openrouter", "OpenRouter", "🌐", "openrouter.ai/keys"),
    ]
    
    # Select provider
    choices = [f"{icon} {name} ({url})" for _, name, icon, url in providers]
    choices.append("🔙 Back to menu")
    
    selected = questionary.select(
        "Select provider to configure:",
        choices=choices,
        style=questionary.Style([
            ('highlighted', 'fg:yellow bold'),
            ('selected', 'fg:green'),
        ])
    ).ask()
    
    if selected == "🔙 Back to menu" or selected is None:
        return
    
    # Get provider key
    idx = choices.index(selected)
    provider_key, provider_name, _, _ = providers[idx]
    
    # Get API key
    api_key = questionary.password(
        f"Enter {provider_name} API key:",
    ).ask()
    
    if not api_key:
        print_warning("No key entered. Cancelled.")
        return
    
    # Save key
    with yaspin(Spinners.dots, text=f"Saving {provider_name} API key...") as spinner:
        result = api_request("POST", "/settings/api-keys", {provider_key: api_key})
        
        if result.get("success"):
            spinner.ok("✅")
            print_success(f"{provider_name} API key saved successfully!")
        else:
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Failed to save key"))


@cli.command()
def sessions():
    """List recent council sessions"""
    print_header("Session History", "📜")
    
    with yaspin(Spinners.dots, text="Fetching sessions...") as spinner:
        result = api_request("GET", "/sessions")
        
        if result.get("success"):
            spinner.ok("✅")
            data = result.get("data", [])
            
            if not data:
                print_info("No sessions found. Start a new council with 'cute council'")
                return
            
            table = Table(title="Recent Sessions", box=ROUNDED)
            table.add_column("#", style="dim")
            table.add_column("ID", style="cyan")
            table.add_column("Template", style="yellow")
            table.add_column("Problem", style="white", max_width=40)
            table.add_column("Status", justify="center")
            table.add_column("Created", style="dim")
            
            for i, session in enumerate(data[:10], 1):
                status_icon = "✅" if session.get("status") == "completed" else "⏳"
                problem = session.get("problem", "")[:40]
                if len(session.get("problem", "")) > 40:
                    problem += "..."
                
                table.add_row(
                    str(i),
                    session.get("id", "")[:8],
                    session.get("templateId", "unknown"),
                    problem,
                    f"{status_icon} {session.get('status', 'unknown')}",
                    session.get("createdAt", "")[:10]
                )
            
            console.print(table)
            console.print()
            print_info(f"Showing {min(len(data), 10)} of {len(data)} sessions")
        else:
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Unknown error"))


@cli.command()
@click.argument("session_id")
def view(session_id: str):
    """View a specific session's verdict"""
    print_header(f"Session: {session_id[:8]}...", "🔍")
    
    with yaspin(Spinners.dots, text="Fetching session...") as spinner:
        result = api_request("GET", f"/sessions/{session_id}")
        
        if result.get("success"):
            spinner.ok("✅")
            session = result.get("data", {})
            
            # Session info
            console.print(Panel(
                f"[bold cyan]Template:[/] {session.get('templateId', 'unknown')}\n"
                f"[bold cyan]Status:[/] {session.get('status', 'unknown')}\n"
                f"[bold cyan]Created:[/] {session.get('createdAt', 'unknown')}",
                title="📋 Session Info",
                box=ROUNDED
            ))
            
            # Problem
            console.print(Panel(
                session.get("problem", "No problem specified"),
                title="❓ Problem",
                box=ROUNDED
            ))
            
            # Verdict
            verdict = session.get("verdict")
            if verdict:
                console.print(Panel(
                    Markdown(verdict.get("summary", "No summary available")),
                    title="⚖️ Final Verdict",
                    box=DOUBLE,
                    style=f"bold {HONEY}"
                ))
                
                # Confidence
                confidence = verdict.get("confidence", 0)
                bar = "█" * int(confidence / 10) + "░" * (10 - int(confidence / 10))
                console.print(f"\n[bold]Confidence:[/] [{HONEY}]{bar}[/] {confidence}%\n")
                
                # Recommendations
                recommendations = verdict.get("recommendations", [])
                if recommendations:
                    console.print("[bold cyan]📌 Recommendations:[/]")
                    for i, rec in enumerate(recommendations, 1):
                        console.print(f"  {i}. {rec}")
            else:
                print_warning("No verdict available yet")
        else:
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Unknown error"))


@cli.command()
@click.option("--template", "-t", help="Template ID to use")
@click.option("--problem", "-p", help="Problem statement")
def run(template: str, problem: str):
    """Run a council session with arguments (non-interactive)"""
    print_header("Quick Council Run", "🚀")
    
    # Validate inputs
    if not template:
        print_error("Template is required. Use --template or -t")
        print_info(f"Available templates: {', '.join(TEMPLATES.keys())}")
        return
    
    if template not in TEMPLATES:
        print_error(f"Unknown template: {template}")
        print_info(f"Available templates: {', '.join(TEMPLATES.keys())}")
        return
    
    if not problem:
        print_error("Problem is required. Use --problem or -p")
        return
    
    # Show config
    template_info = TEMPLATES[template]
    console.print(Panel(
        f"[bold cyan]Template:[/] {template_info['name']}\n"
        f"[bold cyan]Agents:[/] {template_info['agents']}\n"
        f"[bold cyan]Problem:[/] {problem[:100]}{'...' if len(problem) > 100 else ''}",
        title="🐝 Council Configuration",
        box=ROUNDED
    ))
    
    # Start session
    _run_council_session(template, problem)


@cli.command()
def council():
    """Start an interactive council session"""
    print_logo()
    print_header("Interactive Council Session", "🐝")
    
    # Step 1: Select template
    console.print("[bold cyan]Step 1:[/] Select a council template\n")
    
    template_choices = [f"{info['name']} - {info['desc']}" for info in TEMPLATES.values()]
    template_choices.append("🔙 Cancel")
    
    selected = questionary.select(
        "Choose template:",
        choices=template_choices,
        style=questionary.Style([
            ('highlighted', 'fg:yellow bold'),
            ('selected', 'fg:green'),
        ])
    ).ask()
    
    if selected == "🔙 Cancel" or selected is None:
        print_info("Session cancelled")
        return
    
    # Get template ID
    template_idx = template_choices.index(selected)
    template_id = list(TEMPLATES.keys())[template_idx]
    template_info = TEMPLATES[template_id]
    
    console.print(f"\n✅ Selected: [bold yellow]{template_info['name']}[/]\n")
    
    # Step 2: Enter problem
    console.print("[bold cyan]Step 2:[/] Describe your problem or decision\n")
    
    problem = questionary.text(
        "Enter your problem:",
        multiline=True,
        instruction="(Press Enter twice to submit)",
        style=questionary.Style([
            ('answer', 'fg:yellow'),
        ])
    ).ask()
    
    if not problem or not problem.strip():
        print_warning("No problem entered. Session cancelled.")
        return
    
    console.print(f"\n✅ Problem recorded ({len(problem)} characters)\n")
    
    # Step 3: Confirm
    console.print("[bold cyan]Step 3:[/] Confirm and start\n")
    
    console.print(Panel(
        f"[bold cyan]Template:[/] {template_info['name']}\n"
        f"[bold cyan]Agents:[/] {template_info['agents']} AI advisors\n"
        f"[bold cyan]Problem:[/] {problem[:200]}{'...' if len(problem) > 200 else ''}",
        title="📋 Session Summary",
        box=ROUNDED
    ))
    
    confirm = questionary.confirm(
        "Start council session?",
        default=True
    ).ask()
    
    if not confirm:
        print_info("Session cancelled")
        return
    
    # Run the session
    _run_council_session(template_id, problem)


def _run_council_session(template_id: str, problem: str):
    """Run a council session with SSE streaming"""
    console.print()
    print_header("Council in Session", "⚖️")
    
    # Create session
    with yaspin(Spinners.dots, text="Creating session...") as spinner:
        result = api_request("POST", "/sessions", {
            "templateId": template_id,
            "problem": problem
        })
        
        if not result.get("success"):
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Failed to create session"))
            return
        
        spinner.ok("✅")
        session_id = result["data"]["id"]
        console.print(f"Session ID: [cyan]{session_id}[/]\n")
    
    # Stream the session
    _stream_session(session_id)


def _stream_session(session_id: str):
    """Stream session events using SSE"""
    url = f"{API_BASE}/sessions/{session_id}/stream"
    
    current_phase = None
    current_agent = None
    agent_responses = {}
    
    try:
        with httpx.Client(timeout=None) as client:
            with client.stream("GET", url) as response:
                console.print("[bold green]🔴 Live streaming council deliberation...[/]\n")
                
                buffer = ""
                for chunk in response.iter_text():
                    buffer += chunk
                    
                    while "\n\n" in buffer:
                        event_str, buffer = buffer.split("\n\n", 1)
                        
                        if not event_str.strip():
                            continue
                        
                        # Parse SSE event
                        event_type = None
                        event_data = None
                        
                        for line in event_str.split("\n"):
                            if line.startswith("event:"):
                                event_type = line[6:].strip()
                            elif line.startswith("data:"):
                                try:
                                    event_data = json.loads(line[5:].strip())
                                except json.JSONDecodeError:
                                    continue
                        
                        if not event_type or not event_data:
                            continue
                        
                        # Handle events
                        if event_type == "phase":
                            phase = event_data.get("phase", "")
                            phase_names = {
                                "deliberation": "🗣️ Deliberation Phase",
                                "synthesis": "🔄 Synthesis Phase",
                                "verdict": "⚖️ Final Verdict"
                            }
                            phase_name = phase_names.get(phase, phase)
                            
                            if phase != current_phase:
                                current_phase = phase
                                console.print(f"\n[bold yellow]{'═' * 60}[/]")
                                console.print(f"[bold yellow]{phase_name}[/]")
                                console.print(f"[bold yellow]{'═' * 60}[/]\n")
                        
                        elif event_type == "agent_start":
                            agent_name = event_data.get("agentName", "Agent")
                            agent_role = event_data.get("role", "")
                            current_agent = agent_name
                            agent_responses[agent_name] = ""
                            
                            console.print(Panel(
                                f"[bold]{agent_name}[/] - {agent_role}",
                                style="cyan",
                                box=ROUNDED
                            ))
                        
                        elif event_type == "agent_token":
                            token = event_data.get("token", "")
                            if current_agent:
                                agent_responses[current_agent] += token
                                console.print(token, end="")
                        
                        elif event_type == "agent_complete":
                            console.print("\n")
                        
                        elif event_type == "verdict":
                            verdict = event_data.get("verdict", {})
                            
                            console.print(f"\n[bold yellow]{'═' * 60}[/]")
                            console.print("[bold yellow]⚖️ FINAL VERDICT[/]")
                            console.print(f"[bold yellow]{'═' * 60}[/]\n")
                            
                            # Summary
                            console.print(Panel(
                                Markdown(verdict.get("summary", "No summary")),
                                title="📋 Summary",
                                box=DOUBLE,
                                style=f"bold {HONEY}"
                            ))
                            
                            # Confidence
                            confidence = verdict.get("confidence", 0)
                            bar = "█" * int(confidence / 10) + "░" * (10 - int(confidence / 10))
                            console.print(f"\n[bold]Confidence:[/] [{HONEY}]{bar}[/] {confidence}%\n")
                            
                            # Recommendations
                            recommendations = verdict.get("recommendations", [])
                            if recommendations:
                                console.print("[bold cyan]📌 Recommendations:[/]")
                                for i, rec in enumerate(recommendations, 1):
                                    console.print(f"  {i}. {rec}")
                            
                            # Action items
                            action_items = verdict.get("actionItems", [])
                            if action_items:
                                console.print("\n[bold green]✅ Action Items:[/]")
                                for i, item in enumerate(action_items, 1):
                                    console.print(f"  {i}. {item}")
                            
                            # Risks
                            risks = verdict.get("risks", [])
                            if risks:
                                console.print(f"\n[bold {RED}]⚠️ Risks:[/]")
                                for i, risk in enumerate(risks, 1):
                                    console.print(f"  {i}. {risk}")
                        
                        elif event_type == "complete":
                            console.print(f"\n[bold green]{'═' * 60}[/]")
                            console.print("[bold green]✅ Council session completed![/]")
                            console.print(f"[bold green]{'═' * 60}[/]\n")
                            return
                        
                        elif event_type == "error":
                            error_msg = event_data.get("message", "Unknown error")
                            print_error(f"Session error: {error_msg}")
                            return
    
    except httpx.ConnectError:
        print_error("Cannot connect to API server. Is it running?")
    except KeyboardInterrupt:
        print_warning("\nSession interrupted by user")
    except Exception as e:
        print_error(f"Stream error: {str(e)}")


@cli.command()
@click.argument("session_id")
def delete(session_id: str):
    """Delete a session"""
    print_header(f"Delete Session: {session_id[:8]}...", "🗑️")
    
    confirm = questionary.confirm(
        f"Are you sure you want to delete session {session_id[:8]}...?",
        default=False
    ).ask()
    
    if not confirm:
        print_info("Cancelled")
        return
    
    with yaspin(Spinners.dots, text="Deleting session...") as spinner:
        result = api_request("DELETE", f"/sessions/{session_id}")
        
        if result.get("success"):
            spinner.ok("✅")
            print_success("Session deleted successfully")
        else:
            spinner.fail("❌")
            print_error(result.get("error", {}).get("message", "Failed to delete session"))


@cli.command()
def interactive():
    """Start interactive menu mode"""
    while True:
        print_logo()
        
        choices = [
            "🐝 Start New Council Session",
            "📜 View Session History",
            "📋 List Templates",
            "🔑 Check API Keys Status",
            "⚙️ Configure API Keys",
            "❤️ Health Check",
            "🚪 Exit"
        ]
        
        selected = questionary.select(
            "What would you like to do?",
            choices=choices,
            style=questionary.Style([
                ('highlighted', 'fg:yellow bold'),
                ('selected', 'fg:green'),
            ])
        ).ask()
        
        if selected is None or selected == "🚪 Exit":
            console.print("\n[bold yellow]👋 Goodbye! May your decisions be wise.[/]\n")
            break
        elif selected == "🐝 Start New Council Session":
            council.callback()
        elif selected == "📜 View Session History":
            sessions.callback()
        elif selected == "📋 List Templates":
            templates.callback()
        elif selected == "🔑 Check API Keys Status":
            status.callback()
        elif selected == "⚙️ Configure API Keys":
            config.callback()
        elif selected == "❤️ Health Check":
            health.callback()
        
        console.print("\n[dim]Press Enter to continue...[/]")
        input()
        console.clear()


# ═══════════════════════════════════════════════════════════════════════════════
# Main Entry Point
# ═══════════════════════════════════════════════════════════════════════════════

def main():
    """Main entry point"""
    # Enable Windows ANSI colors
    if sys.platform == "win32":
        os.system("")
    
    # Run CLI
    cli()


if __name__ == "__main__":
    main()
