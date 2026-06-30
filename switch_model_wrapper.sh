#!/bin/bash
# Safe model switcher wrapper for SwiftBar integration
SLUG=$1

if [ -z "$SLUG" ]; then
  echo "Usage: switch_model_wrapper.sh [deepseek-pro|deepseek-flash|openrouter-deepseek-pro|openrouter-deepseek-flash|glm-5.2|glm-5v-turbo|openai]"
  exit 1
fi

if [ "$SLUG" = "openai" ]; then
  /usr/bin/python3 /Users/toddwestbury/Documents/AG_Sync/codex-deepseek-bridge/toggle.py off
  osascript -e 'display notification "Switched to OpenAI Native (GPT models). Please restart Codex." with title "Codex Model Switcher"'
else
  /usr/bin/python3 /Users/toddwestbury/Documents/AG_Sync/codex-deepseek-bridge/toggle.py on
  /usr/bin/python3 /Users/toddwestbury/Documents/AG_Sync/codex-deepseek-bridge/switch_model.py "$SLUG"

  # Map slug to readable name
  case "$SLUG" in
    "deepseek-pro") NAME="DeepSeek Pro" ;;
    "deepseek-flash") NAME="DeepSeek Flash" ;;
    "openrouter-deepseek-pro") NAME="DeepSeek Pro via OpenRouter" ;;
    "openrouter-deepseek-flash") NAME="DeepSeek Flash via OpenRouter" ;;
    "glm-5.2") NAME="GLM-5.2" ;;
    "glm-5v-turbo") NAME="GLM-5V-Turbo" ;;
    *) NAME="$SLUG" ;;
  esac

  osascript -e 'display notification "Custom slot is now routed to '$NAME'. Please restart Codex." with title "Codex Model Switcher"'
fi
