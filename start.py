#!/usr/bin/env python3
"""
╔═══════════════════════════════════════════════════════════════════════════════╗
║  C.U.T.E - Council-based Unified Thinking Engine                              ║
║  Start Script (Cross-platform)                                                ║
║  Created by: Mustafa Kemal Çıngıl                                            ║
╚═══════════════════════════════════════════════════════════════════════════════╝
"""

import subprocess
import sys
import os
import time
import webbrowser
import shutil
from pathlib import Path

# Colors for terminal
class Colors:
    HEADER = '\033[95m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    END = '\033[0m'
    BOLD = '\033[1m'

def print_banner():
    banner = f"""
{Colors.YELLOW}
   ██████╗██╗   ██╗████████╗███████╗
  ██╔════╝██║   ██║╚══██╔══╝██╔════╝
  ██║     ██║   ██║   ██║   █████╗  
  ██║     ██║   ██║   ██║   ██╔══╝  
  ╚██████╗╚██████╔╝   ██║   ███████╗
   ╚═════╝ ╚═════╝    ╚═╝   ╚══════╝
{Colors.END}
  {Colors.CYAN}Council-based Unified Thinking Engine{Colors.END}
  {Colors.BOLD}by Mustafa Kemal Çıngıl{Colors.END}
"""
    print(banner)

def check_env():
    """Check if .env file exists"""
    if not Path('.env').exists():
        print(f"{Colors.YELLOW}[WARNING]{Colors.END} .env file not found!")
        if Path('.env.example').exists():
            shutil.copy('.env.example', '.env')
            print(f"{Colors.GREEN}[INFO]{Colors.END} Created .env from .env.example")
            print(f"{Colors.YELLOW}[ACTION]{Colors.END} Please edit .env with your API keys!")
        return False
    return True

def check_node_modules():
    """Check if node_modules exist"""
    root_modules = Path('node_modules').exists()
    web_modules = Path('web/node_modules').exists()
    
    if not root_modules:
        print(f"{Colors.YELLOW}[INFO]{Colors.END} Installing backend dependencies...")
        subprocess.run(['npm', 'install'], shell=True)
    
    if not web_modules:
        print(f"{Colors.YELLOW}[INFO]{Colors.END} Installing web dependencies...")
        subprocess.run(['npm', 'install'], cwd='web', shell=True)

def start_backend():
    """Start the backend server"""
    print(f"{Colors.BLUE}[1/3]{Colors.END} Starting Backend API Server (Port 4000)...")
    
    if sys.platform == 'win32':
        # Windows: start in new window
        subprocess.Popen(
            'start "C.U.T.E Backend" cmd /k npm run dev',
            shell=True
        )
    else:
        # Unix: start in background
        subprocess.Popen(
            ['npm', 'run', 'dev'],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )

def start_web():
    """Start the web dev server"""
    print(f"{Colors.BLUE}[2/3]{Colors.END} Starting Web Dev Server (Port 3000)...")
    
    web_path = Path('web').absolute()
    
    if sys.platform == 'win32':
        # Windows: start in new window
        subprocess.Popen(
            f'start "C.U.T.E Web" cmd /k "cd /d {web_path} && npm run dev"',
            shell=True
        )
    else:
        # Unix: start in background
        subprocess.Popen(
            ['npm', 'run', 'dev'],
            cwd=web_path,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )

def open_browser():
    """Open the frontend in default browser"""
    print(f"{Colors.BLUE}[3/3]{Colors.END} Opening browser...")
    time.sleep(3)  # Wait for servers to start
    webbrowser.open('http://localhost:3000')

def print_info():
    """Print server information"""
    print(f"""
{Colors.GREEN}═══════════════════════════════════════════════════════════════════════════════{Colors.END}

  {Colors.CYAN}Frontend:{Colors.END}  http://localhost:3000
  {Colors.CYAN}Backend:{Colors.END}   http://localhost:4000
  {Colors.CYAN}Health:{Colors.END}    http://localhost:4000/api/health

{Colors.GREEN}═══════════════════════════════════════════════════════════════════════════════{Colors.END}
""")

def main():
    print_banner()
    
    # Check prerequisites
    check_env()
    check_node_modules()
    
    # Start servers
    start_backend()
    time.sleep(2)  # Wait for backend to initialize
    start_web()
    
    # Print info and open browser
    print_info()
    
    # Ask to open browser
    try:
        response = input(f"{Colors.YELLOW}Open browser? (Y/n): {Colors.END}").strip().lower()
        if response != 'n':
            open_browser()
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}Cancelled.{Colors.END}")

if __name__ == '__main__':
    main()
