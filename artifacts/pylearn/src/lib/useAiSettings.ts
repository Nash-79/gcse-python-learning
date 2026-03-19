import { useState, useEffect } from "react";

const API_BASE = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, "/").replace(/\/$/, "");

interface AiSettingsResponse {
  hasKey: boolean;
  maskedKey: string;
  model: string;
}

export function useAiSettings() {
  const [settings, setSettings] = useState<AiSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/ai/settings`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json() as AiSettingsResponse;
        setSettings(data);
      }
    } catch {
      setSettings(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    hasAi: !!settings?.hasKey,
    refetch: fetchSettings,
  };
}
