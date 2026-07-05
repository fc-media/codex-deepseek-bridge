#!/usr/bin/env python3
"""
Switch the active DeepSeek model in ~/.codex/config.toml.
Usage: switch_model.py [deepseek-pro|deepseek-flash|openrouter-deepseek-pro|openrouter-deepseek-flash|glm-5.2|glm-5v-turbo|status]
"""
import sys
import re
from pathlib import Path

CONFIG = Path.home() / ".codex" / "config.toml"

MODELS = {
    "deepseek-pro":   "DeepSeek Pro",
    "deepseek-flash": "DeepSeek Flash",
    "openrouter-deepseek-pro":   "DeepSeek Pro via OpenRouter",
    "openrouter-deepseek-flash": "DeepSeek Flash via OpenRouter",
    "glm-5.2":        "GLM-5.2",
    "glm-5v-turbo":   "GLM-5V-Turbo",
    "local-llama3":    "Llama 3.1 8B (local)",
    "local-qwen3-coder": "Qwen3 Coder 30B (local)",
    "local-dscoder-v2": "DeepSeek Coder V2 16B (local)",
    "local-deepseek-r1": "DeepSeek R1 32B (local)",
}

def read():
    return CONFIG.read_text()

def write(content):
    CONFIG.write_text(content)

def current_model(content):
    m = re.search(r'^model\s*=\s*"([^"]+)"', content, re.MULTILINE)
    return m.group(1) if m else "unknown"

def switch(content, slug):
    if slug not in MODELS:
        print(f"Unknown model: {slug}. Choose from: {', '.join(MODELS)}")
        sys.exit(1)
    content = re.sub(r'^model\s*=\s*"[^"]*"', f'model = "{slug}"', content, flags=re.MULTILINE)
    return content

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    content = read()
    if cmd == "status":
        cur = current_model(content)
        print(f"{MODELS.get(cur, cur)} ({cur})")
    else:
        content = switch(content, cmd)
        write(content)
        print(f"✅ Switched to {MODELS.get(cmd, cmd)}. Restart Codex to apply.")
