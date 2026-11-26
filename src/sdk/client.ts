/**
 * Shadow Ascension Client Instance
 */
export class ShadowAscensionClient {
  private apiKey?: string;
  private baseUrl: string;

  constructor(config?: { apiKey?: string; baseUrl?: string }) {
    this.apiKey = config?.apiKey;
    this.baseUrl = config?.baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  }

  getEngine() {
    return HunterEngine;
  }

  /**
   * v1.1.0 fix (G-05): the SDK previously called /api/gemini/recovery-plan, an
   * endpoint that never existed on the server. Recovery readiness is a
   * deterministic algorithm — it is computed locally by the HunterEngine
   * and requires no network round-trip at all.
   */
  calculateRecoveryReadiness(input: BioReadinessInput): BioReadinessResult {
    return HunterEngine.calculateReadiness(input);
  }

  /**
   * Reports live System Core status (model, AI availability, rate limits).
   * Servers running the hardened server.ts expose /api/system/status.
   */
  async getSystemStatus(): Promise<{ status: string; model: string; aiConfigured: boolean; [key: string]: unknown }> {
    const res = await fetch(`${this.baseUrl}/api/system/status`);
    if (!res.ok) {
      throw new Error(`System Core unreachable (HTTP ${res.status})`);
    }
    return res.json();
  }
}

export default ShadowAscensionClient;
