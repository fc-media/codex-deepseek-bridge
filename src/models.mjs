// Codex-facing model slugs. These never change. The upstream DeepSeek model each
// one maps to is configurable (DEEPSEEK_MODEL_PRO / DEEPSEEK_MODEL_FLASH) so a new
// DeepSeek generation is a one-line default change, not a Codex-facing rename.
export const DEFAULT_CODEX_MODEL = "deepseek-pro";
export const UPSTREAM_PRO_DEFAULT = "deepseek-v4-pro";
export const UPSTREAM_FLASH_DEFAULT = "deepseek-v4-flash";
export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
export const OPENROUTER_HTTP_REFERER_DEFAULT = "http://localhost:8787";
export const OPENROUTER_TITLE_DEFAULT = "Codex DeepSeek Bridge";
export const OPENROUTER_PRO_DEFAULT = "deepseek/deepseek-v4-pro";
export const OPENROUTER_FLASH_DEFAULT = "deepseek/deepseek-v4-flash";
export const DEFAULT_UPSTREAM_MODEL = UPSTREAM_PRO_DEFAULT;

// Local model presets for Ollama-hosted models.
// Each maps to an Ollama model tag via resolveUpstreamModels().
export const LOCAL_MODEL_PRESETS = [
  {
    slug: "local-qwen3-coder",
    displayName: "Qwen3 Coder 30B (local)",
    description: "Qwen3 Coder 30B via local Ollama. Agentic coding, 256K context.",
    priority: 7,
    localOllamaModel: "qwen3-coder:30b",
  },
  {
    slug: "local-dscoder-v2",
    displayName: "DeepSeek Coder V2 16B (local)",
    description: "DeepSeek Coder V2 16B via local Ollama. DeepSeek-style, 160K context.",
    priority: 8,
    localOllamaModel: "deepseek-coder-v2:16b",
  },
  {
    slug: "local-deepseek-r1",
    displayName: "DeepSeek R1 32B (local, no tools)",
    description: "DeepSeek R1 32B via local Ollama. Reasoning benchmark only — no tool support.",
    priority: 9,
    localOllamaModel: "deepseek-r1:32b",
  },
  {
    slug: "local-llama3",
    displayName: "Llama 3.1 8B (local test)",
    description: "Llama 3.1 8B via local Ollama. Fast test model.",
    priority: 10,
    localOllamaModel: "llama3.1:8b",
  },
];

export const MODEL_PRESETS = [
  {
    slug: "deepseek-pro",
    displayName: "DeepSeek Pro",
    description: "DeepSeek Pro via the local Codex DeepSeek Bridge.",
    priority: 1,
  },
  {
    slug: "deepseek-flash",
    displayName: "DeepSeek Flash",
    description: "DeepSeek Flash via the local Codex DeepSeek Bridge.",
    priority: 2,
  },
  {
    slug: "openrouter-deepseek-pro",
    displayName: "DeepSeek Pro via OpenRouter",
    description: "DeepSeek Pro routed through OpenRouter.",
    priority: 3,
  },
  {
    slug: "openrouter-deepseek-flash",
    displayName: "DeepSeek Flash via OpenRouter",
    description: "DeepSeek Flash routed through OpenRouter.",
    priority: 4,
  },
  {
    slug: "glm-5.2",
    displayName: "GLM-5.2",
    description: "Zhipu AI GLM-5.2 Model",
    priority: 5,
  },
  {
    slug: "glm-5v-turbo",
    displayName: "GLM-5V-Turbo",
    description: "Zhipu AI Vision Model",
    priority: 6,
  },

  // Local Ollama models
  ...LOCAL_MODEL_PRESETS,
];

const REASONING_EFFORTS = [
  { effort: "none", reasoningEffort: "none", description: "No thinking (fastest)" },
  { effort: "high", reasoningEffort: "high", description: "DeepSeek thinking" },
  { effort: "xhigh", reasoningEffort: "xhigh", description: "DeepSeek maximum thinking" },
];

export function resolveUpstreamModels(env = process.env) {
  return {
    "deepseek-pro": env.DEEPSEEK_MODEL_PRO || UPSTREAM_PRO_DEFAULT,
    "deepseek-flash": env.DEEPSEEK_MODEL_FLASH || UPSTREAM_FLASH_DEFAULT,
    "openrouter-deepseek-pro": env.OPENROUTER_MODEL_PRO || OPENROUTER_PRO_DEFAULT,
    "openrouter-deepseek-flash": env.OPENROUTER_MODEL_FLASH || OPENROUTER_FLASH_DEFAULT,
    "glm-5.2": "glm-5.2",
    "glm-5v-turbo": "glm-5v-turbo",
    // Local Ollama models (slug → Ollama model tag)
    ...Object.fromEntries(LOCAL_MODEL_PRESETS.map((m) => [m.slug, m.localOllamaModel])),
  };
}

export function knownModelIds() {
  return MODEL_PRESETS.map((model) => model.slug);
}

// Fold any requested model (including legacy or dated slugs like deepseek-v4-pro)
// to one of the known Codex-facing slugs so old sessions keep working.
export function foldToKnownSlug(requestedModel) {
  const value = String(requestedModel || DEFAULT_CODEX_MODEL).toLowerCase();
  // Local models: return the slug as-is if it matches a known local slug
  for (const preset of LOCAL_MODEL_PRESETS) {
    if (value === preset.slug || value.includes(preset.slug.replace("local-", ""))) {
      return preset.slug;
    }
  }
  if (value.includes("openrouter") && value.includes("flash")) return "openrouter-deepseek-flash";
  if (value.includes("openrouter")) return "openrouter-deepseek-pro";
  if (value.includes("glm-5v")) return "glm-5v-turbo";
  if (value.includes("glm-5.2")) return "glm-5.2";
  if (value.includes("flash")) {
    return "deepseek-flash";
  }
  if (value.includes("deepseek") && value.includes("pro")) {
    return "deepseek-pro";
  }
  return "deepseek-pro";
}

export function resolveModelRequest(requestedModel, config = {}) {
  const upstreamModels = config.upstreamModels || resolveUpstreamModels();
  const slug = foldToKnownSlug(requestedModel);
  return {
    codexModel: requestedModel || DEFAULT_CODEX_MODEL,
    slug,
    upstreamModel: upstreamModels[slug] || upstreamModels["deepseek-pro"] || UPSTREAM_PRO_DEFAULT,
  };
}

export function catalogModels({ vision = false, includeFlash = true, includeGlm = false, includeOpenRouter = false } = {}) {
  return MODEL_PRESETS
    .filter((model) => includeFlash || !model.slug.includes("flash"))
    .filter((model) => includeOpenRouter || !model.slug.startsWith("openrouter-"))
    .filter((model) => includeGlm || !model.slug.startsWith("glm-"))
    .map((model) => modelCatalogEntry(model, { vision }));
}

function reasoningMetadata(modelSlug) {
  if (modelSlug.startsWith("glm-") || modelSlug.startsWith("local-")) {
    return {
      default_reasoning_level: "none",
      supported_reasoning_levels: [],
      default_reasoning_summary: "auto",
      supports_reasoning_summaries: false,
      defaultReasoningEffort: "none",
      supportedReasoningEfforts: [],
    };
  }

  return {
    default_reasoning_level: "xhigh",
    supported_reasoning_levels: REASONING_EFFORTS.map(({ effort, description }) => ({ effort, description })),
    default_reasoning_summary: "auto",
    supports_reasoning_summaries: true,
    defaultReasoningEffort: "xhigh",
    supportedReasoningEfforts: REASONING_EFFORTS.map(({ reasoningEffort, description }) => ({
      reasoningEffort,
      description,
    })),
  };
}

export function modelCatalogEntry(model, { vision = false } = {}) {
  const inputModalities = vision ? ["text", "image"] : ["text"];
  const routeLabel = model.slug.startsWith("openrouter-") ? "OpenRouter"
    : model.slug.startsWith("glm-") ? "GLM"
    : model.slug.startsWith("local-") ? "Local Ollama"
    : "Direct DeepSeek";
  return {
    model: model.slug,
    slug: model.slug,
    id: model.slug,
    display_name: model.displayName,
    displayName: model.displayName,
    description: model.description,
    route_label: routeLabel,
    routeLabel,
    base_instructions:
      "You are Codex, a coding agent working in the user's local workspace. Help with software tasks end to end: inspect the project before changing it, use tools when useful, keep edits scoped, avoid reverting user changes, verify your work, and report the result clearly.",
    ...reasoningMetadata(model.slug),
    context_window: 1000000,
    max_context_window: 1000000,
    max_output_tokens: 384000,
    effective_context_window_percent: 95,
    shell_type: "shell_command",
    apply_patch_tool_type: "freeform",
    web_search_tool_type: "text",
    supports_parallel_tool_calls: true,
    supports_search_tool: false,
    supports_image_detail_original: vision,
    support_verbosity: false,
    default_verbosity: "low",
    truncation_policy: {
      mode: "tokens",
      limit: 20000,
    },
    input_modalities: inputModalities,
    inputModalities,
    experimental_supported_tools: [],
    additional_speed_tiers: [],
    additionalSpeedTiers: [],
    service_tiers: [],
    serviceTiers: [],
    defaultServiceTier: null,
    availability_nux: null,
    availabilityNux: null,
    upgrade: null,
    upgradeInfo: null,
    model_messages: {
      instructions_template:
        "{{ personality }}\n\nYou are Codex, a coding agent working in the user's local workspace. Help with software tasks end to end: inspect the project before changing it, use tools when useful, keep edits scoped, avoid reverting user changes, verify your work, and report the result clearly.",
      instructions_variables: {
        personality_default: "",
        personality_friendly: "",
        personality_pragmatic: "",
      },
    },
    visibility: "list",
    hidden: false,
    isDefault: model.slug === DEFAULT_CODEX_MODEL,
    supportsPersonality: false,
    supported_in_api: true,
    priority: model.priority,
  };
}
