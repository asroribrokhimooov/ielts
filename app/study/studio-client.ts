export async function studioRequest<T>(action: string, payload?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/studio/${action}`, payload
    ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal }
    : { signal });
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<T>;
}

export type StudioEvent = (kind: "essay" | "speaking", detail: string) => void;
