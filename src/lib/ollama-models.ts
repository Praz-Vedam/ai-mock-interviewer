const REQUIRED_MODELS = {
  CHAT: "qwen3:8b",
  VISION: "qwen2.5vl:3b",
};

interface ModelStatus {
  model: string;
  installed: boolean;
  available: boolean;
}

interface OllamaStatus {
  running: boolean;
  models: Record<string, ModelStatus>;
  allReady: boolean;
}

async function getOllamaBaseUrl(): Promise<string | null> {
  const url = process.env.OLLAMA_BASE_URL;
  return url ? url.replace(/\/$/, "") : null;
}

async function checkOllamaRunning(): Promise<boolean> {
  const baseUrl = await getOllamaBaseUrl();
  if (!baseUrl) return false;

  try {
    const res = await fetch(`${baseUrl}/api/tags`, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

async function getInstalledModels(): Promise<string[]> {
  const baseUrl = await getOllamaBaseUrl();
  if (!baseUrl) return [];

  try {
    const res = await fetch(`${baseUrl}/api/tags`);
    if (!res.ok) return [];

    const data = (await res.json()) as {
      models?: Array<{ name?: string }>;
    };
    return (
      data.models?.map((m) => m.name ?? "").filter(Boolean) ?? []
    );
  } catch {
    return [];
  }
}

function normalizeModelName(model: string): string {
  return model.split(":")[0];
}

async function checkModelStatus(model: string): Promise<ModelStatus> {
  const installed = await getInstalledModels();
  const normalized = normalizeModelName(model);
  const exists = installed.some(
    (m) => normalizeModelName(m) === normalized
  );

  return {
    model,
    installed: exists,
    available: exists,
  };
}

export async function checkOllamaHealth(): Promise<OllamaStatus> {
  const running = await checkOllamaRunning();

  if (!running) {
    return {
      running: false,
      models: {
        [REQUIRED_MODELS.CHAT]: {
          model: REQUIRED_MODELS.CHAT,
          installed: false,
          available: false,
        },
        [REQUIRED_MODELS.VISION]: {
          model: REQUIRED_MODELS.VISION,
          installed: false,
          available: false,
        },
      },
      allReady: false,
    };
  }

  const chatStatus = await checkModelStatus(REQUIRED_MODELS.CHAT);
  const visionStatus = await checkModelStatus(REQUIRED_MODELS.VISION);

  return {
    running,
    models: {
      [REQUIRED_MODELS.CHAT]: chatStatus,
      [REQUIRED_MODELS.VISION]: visionStatus,
    },
    allReady: chatStatus.available && visionStatus.available,
  };
}

export function getRequiredModels() {
  return REQUIRED_MODELS;
}

export async function initializeOllamaModels(): Promise<{
  success: boolean;
  message: string;
  status?: OllamaStatus;
}> {
  const status = await checkOllamaHealth();

  if (!status.running) {
    return {
      success: false,
      message: "Ollama is not running. Start it with: ollama serve",
      status,
    };
  }

  const missing = Object.values(status.models)
    .filter((m) => !m.available)
    .map((m) => m.model);

  if (missing.length > 0) {
    return {
      success: false,
      message: `Missing models: ${missing.join(", ")}. Pull them with: ollama pull <model>`,
      status,
    };
  }

  return {
    success: true,
    message: "All Ollama models ready",
    status,
  };
}
