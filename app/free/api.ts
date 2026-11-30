export async function unlockFreeLink(password: string): Promise<string> {
  const response = await fetch("/api/free", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data: { url?: string; error?: string } = await response.json();
  if (!response.ok || !data.url) throw new Error(data.error ?? "Не удалось получить ссылку");
  return data.url;
}
