#!/bin/bash
# Safe model switcher wrapper for SwiftBar integration
# Fork-daemonize immediately so SwiftBar's terminal opens and closes instantly.
# Hardened with launchctl key inheritance, bridge restart, and safe notifications.

# --- Fork-daemonize: terminal window closes instantly ---
if [ -z "${DSCB_NO_FORK:-}" ]; then
  export DSCB_NO_FORK=1
  nohup bash "$0" "$@" >/dev/null 2>&1 &
  exit 0
fi

# --- Load OPENROUTER_KEY from launchctl bootstrap context ---
if [ -z "${OPENROUTER_KEY:-}" ]; then
  OPENROUTER_KEY="$(launchctl getenv OPENROUTER_KEY 2>/dev/null || true)"
  export OPENROUTER_KEY
fi

if [ -z "${OPENROUTER_KEY:-}" ] && [ -n "${OPENROUTER_API_KEY:-}" ]; then
  OPENROUTER_KEY="$OPENROUTER_API_KEY"
  export OPENROUTER_KEY
fi

# --- No-arg calls (SwiftBar scheduled refresh) silently exit ---
SLUG=$1
if [ -z "$SLUG" ]; then
  exit 0
fi

# --- OPENROUTER_KEY check for actual route switches ---
if echo "$SLUG" | grep -q '^openrouter-'; then
  if [ -z "${OPENROUTER_KEY:-}" ]; then
    echo "❌ OPENROUTER_KEY is not available to the bridge."
    echo "   Set it with: launchctl setenv OPENROUTER_KEY '<key>'"
    exit 1
  fi
fi

# Diagnostics: show model status in terminal
if [ "$SLUG" = "diagnostics" ]; then
  echo "=== Loaded Models ==="
  ollama ps 2>/dev/null || echo "(ollama not found)"
  echo ""
  echo "=== Ollama Memory ==="
  ps -eo pid,rss,comm | grep ollama | awk '{printf "RSS: %.1f GB\n", $2/1024/1024}'
  echo ""
  echo "=== Override ==="
  cat /tmp/codex-model-override 2>/dev/null || echo "(none - using config model)"
  echo ""
  echo "=== Config Model ==="
  grep "^model " ~/.codex/config.toml | head -1
  exit 0
fi

OVERRIDE_FILE="/tmp/codex-model-override"

if [ "$SLUG" = "openai" ]; then
  # GPT native: remove bridge override and switch provider (still needs restart)
  rm -f "$OVERRIDE_FILE" 2>/dev/null || true
  /usr/bin/python3 /Users/toddwestbury/Documents/AG_Sync/codex-deepseek-bridge/toggle.py off
  osascript -e 'display notification "Switched to GPT native. Restart Codex to apply." with title "Codex Provider"' 2>/dev/null || true
  exit 0
fi

# Bridge-managed model: write override, no restart needed
printf '%s' "$SLUG" > "$OVERRIDE_FILE"

# Map slug to readable name
case "$SLUG" in
  "deepseek-pro") NAME="DeepSeek Pro" ;;
  "deepseek-flash") NAME="DeepSeek Flash" ;;
  "openrouter-deepseek-pro") NAME="DeepSeek Pro via OpenRouter" ;;
  "openrouter-deepseek-flash") NAME="DeepSeek Flash via OpenRouter" ;;
  "glm-5.2") NAME="GLM-5.2" ;;
  "glm-5v-turbo") NAME="GLM-5V-Turbo" ;;
  "local-llama3") NAME="Llama 3.1 8B (local)" ;;
  "local-qwen3-coder") NAME="Qwen3 Coder 30B (local)" ;;
  "local-dscoder-v2") NAME="DeepSeek Coder V2 16B (local)" ;;
  "local-deepseek-r1") NAME="DeepSeek R1 32B (local)" ;;
  *) NAME="$SLUG" ;;
esac

osascript -e "display notification \"Next message uses ${NAME}\" with title \"Codex Model\"" 2>/dev/null || true
exit 0
