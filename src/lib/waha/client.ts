export interface WahaSession {
  name: string;
  status: "STOPPED" | "STARTING" | "SCANNING" | "CONNECTED" | "FAILED" | "WORKING" | "SCAN_QR_CODE";
  config?: any;
}

export interface WahaMessageResponse {
  id: string;
  timestamp: number;
}

export class WahaClient {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = process.env.WAHA_BASE_URL || "http://localhost:3000";
    this.apiKey = process.env.WAHA_API_KEY || "";
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");
    if (this.apiKey) {
      headers.set("X-Api-Key", this.apiKey);
    }

    const response = await fetch(url, {
      cache: "no-store",
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`WAHA API Error [${response.status}]: ${errorText || response.statusText}`);
    }

    // Some endpoints return empty or plain text, handle that
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return response.json() as Promise<T>;
    }
    return {} as Promise<T>;
  }

  /**
   * Start a new WhatsApp session
   */
  async createSession(sessionId: string, webhookUrl?: string): Promise<WahaSession> {
    const body: any = {
      name: sessionId,
      start: true,
    };
    if (webhookUrl) {
      body.config = {
        webhooks: [
          {
            url: webhookUrl,
            events: ["message", "session.status"],
          }
        ]
      };
    }
    return this.request<WahaSession>("/api/sessions", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  /**
   * Get QR Code as base64 or png image
   */
  async getQRCode(sessionId: string): Promise<string> {
    const url = `${this.baseUrl}/api/${sessionId}/auth/qr?format=image`;
    const headers: Record<string, string> = {};
    if (this.apiKey) {
      headers["X-Api-Key"] = this.apiKey;
    }

    const response = await fetch(url, { headers });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`WAHA QR Error [${response.status}]: ${errorText || response.statusText}`);
    }

    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    return `data:image/png;base64,${base64}`;
  }

  /**
   * Get detailed status of a session
   */
  async getSessionStatus(sessionId: string): Promise<WahaSession> {
    // WAHA endpoint: GET /api/sessions/{sessionId}
    try {
      return await this.request<WahaSession>(`/api/sessions/${sessionId}`);
    } catch (error) {
      // If session doesn't exist, WAHA might return 404. Map it to STOPPED status.
      return {
        name: sessionId,
        status: "STOPPED",
      };
    }
  }

  /**
   * Stop and delete a session
   */
  async deleteSession(sessionId: string): Promise<void> {
    // WAHA endpoint: DELETE /api/sessions/{sessionId}
    await this.request<void>(`/api/sessions/${sessionId}`, {
      method: "DELETE",
    });
  }

  /**
   * Send text message to a contact
   * to: phone number with country code, e.g. "628123456789@c.us" or "628123456789"
   */
  async sendTextMessage(sessionId: string, to: string, text: string): Promise<WahaMessageResponse> {
    const chatId = to.includes("@") ? to : `${to}@c.us`;
    return this.request<WahaMessageResponse>("/api/sendText", {
      method: "POST",
      body: JSON.stringify({
        session: sessionId,
        chatId: chatId,
        text: text,
      }),
    });
  }

  /**
   * Send image message with caption
   */
  async sendImageMessage(sessionId: string, to: string, imageUrl: string, caption?: string): Promise<WahaMessageResponse> {
    const chatId = to.includes("@") ? to : `${to}@c.us`;
    return this.request<WahaMessageResponse>("/api/sendImage", {
      method: "POST",
      body: JSON.stringify({
        session: sessionId,
        chatId: chatId,
        file: {
          url: imageUrl,
        },
        caption: caption || "",
      }),
    });
  }

  /**
   * Send audio message
   */
  async sendAudioMessage(sessionId: string, to: string, audioUrl: string): Promise<WahaMessageResponse> {
    const chatId = to.includes("@") ? to : `${to}@c.us`;
    // WAHA uses sendVoice or sendAudio. In WAHA v2, sendVoice is for PTT (voice note), sendAudio is for audio files.
    return this.request<WahaMessageResponse>("/api/sendVoice", {
      method: "POST",
      body: JSON.stringify({
        session: sessionId,
        chatId: chatId,
        file: {
          url: audioUrl,
        },
      }),
    });
  }
}
