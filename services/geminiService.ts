import { PetMeasurements, ProjectState } from "../types";

const AI_PROXY_URL = "https://apps-backend-659234514529.us-west1.run.app/api/ai/generate";
const AUTH_KEYS = ["aegis_paws_proxy_auth", "insulation_pro_proxy_auth"];

function getAuthHeader(): string | null {
  try {
    for (const k of AUTH_KEYS) {
      const v = localStorage.getItem(k);
      if (v) return v;
    }
    const user = window.prompt("Cloud Run proxy username:");
    if (!user) return null;
    const pass = window.prompt("Cloud Run proxy password:") || "";
    const bytes = new TextEncoder().encode(`${user.trim()}:${pass}`);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    const token = `Basic ${btoa(bin)}`;
    localStorage.setItem(AUTH_KEYS[0], token);
    return token;
  } catch {
    return null;
  }
}

function extractText(raw: unknown): string {
  if (typeof raw === "string") return raw;
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    const candidate = obj.text ?? obj.result ?? obj.response ?? obj.output;
    if (typeof candidate === "string") return candidate;
    return JSON.stringify(obj);
  }
  return "";
}

function parseJsonResponse(raw: unknown): any {
  const txt = extractText(raw)
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(txt || "{}");
}

async function callAiProxy(payload: {
  model: string;
  prompt: string;
  systemInstruction: string;
  imageBase64?: string;
  mimeType?: string;
}) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const auth = getAuthHeader();
  if (auth) headers["Authorization"] = auth;

  const res = await fetch(AI_PROXY_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });

  if (res.status === 401 || res.status === 403) {
    localStorage.removeItem(AUTH_KEYS[0]);
    throw new Error("Proxy authentication rejected (401/403).");
  }
  if (!res.ok) {
    throw new Error(`Proxy error (${res.status}): ${(await res.text()).slice(0, 140)}`);
  }

  const ct = res.headers.get("content-type") || "";
  return ct.includes("application/json") ? await res.json() : await res.text();
}

export const analyzePetPhoto = async (base64Image: string, measurements: Partial<PetMeasurements>) => {
  try {
    const raw = await callAiProxy({
      model: "gemini-2.5-flash",
      systemInstruction:
        'Return ONLY valid JSON with keys {"summary": string, "nodes": {"nose":{"x":number,"y":number},"head":{"x":number,"y":number},"neck_base":{"x":number,"y":number},"withers":{"x":number,"y":number},"elbow":{"x":number,"y":number},"chest_deep":{"x":number,"y":number},"flank_tuck":{"x":number,"y":number},"stifle":{"x":number,"y":number},"hock":{"x":number,"y":number},"rump":{"x":number,"y":number},"tail_base":{"x":number,"y":number}}}. No markdown fences.',
      prompt: `BIOMETRIC SCAN: Extract the anatomical skeleton of this pet in profile view.
Known measurements: ${JSON.stringify(measurements || {})}.
Translate the silhouette into a node-based coordinate system mapped to a 1000x1000 grid where (0,0) is roughly the center of the thorax and the pet faces left (negative X).
Return a JSON object containing 'summary' (technical assessment) and 'nodes' (x,y for head, nose, neck_base, withers, elbow, chest_deep, flank_tuck, stifle, hock, rump, tail_base).`,
      imageBase64: base64Image.split(",")[1] || base64Image,
      mimeType: "image/jpeg",
    });
    return parseJsonResponse(raw);
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return {
      summary: "VISION_FAILURE: ANALYSIS_UNAVAILABLE. PROCEED WITH MANUAL CALIBRATION.",
      nodes: null,
    };
  }
};

export const generateFabricationAdvice = async (project: ProjectState) => {
  try {
    const raw = await callAiProxy({
      model: "gemini-2.5-flash",
      systemInstruction: "You are an expert sheet-metal armor fabricator. Reply with concise technical shop advice.",
      prompt: `Provide expert sheet-metal fabrication advice for the following pet armor project:
Pet: ${project.petName} (${project.measurements.species})
Armor Style: ${project.style}
Metal Gauge: ${project.gauge}
Active Component: ${project.activePartId}
Focus on specialized tooling: rotary bead dies for fluting, shrinking vs stretching techniques for dome parts, and articulating joints. Keep it technical and concise.`,
    });
    return extractText(raw).trim();
  } catch (error) {
    console.error("Fabrication advice error:", error);
    return "FAB_ADVICE_OFFLINE: Ensure consistent hem width and verify bend radius against material grain.";
  }
};
