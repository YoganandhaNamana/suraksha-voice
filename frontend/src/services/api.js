export async function analyzeMessage(payload) {
  let response;
  try {
    response = await fetch("/api/v1/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("The local analysis service is unavailable. Start the project with docker compose up and retry.");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof result?.detail === "string" ? result.detail : "The message could not be analyzed.";
    throw new Error(detail);
  }
  return result;
}

